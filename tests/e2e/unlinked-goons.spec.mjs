/**
 * Two unlinked tokens of one sidebar NPC take damage and statuses SEPARATELY — TODO 260, live.
 *
 * Seen in play 2026-10-24: a synthetic token actor has the SAME id as its sidebar actor, so a card that
 * carried `actorId` and a button that did `game.actors.get(actorId)` wounded the sidebar NPC — and with it
 * every unlinked copy. Cards now carry `actorRef` (the token actor's uuid) and buttons read `actorFrom`.
 *
 * The goons belong to Player3 (so the defender's prompts land on a seat the suite holds, never on whoever
 * holds Gamemaster); Player2's PC shoots Goon Alpha through the whole ranged exchange, and Player3 presses
 * the card's own Assign button. Then Mark prone and Mark stunned are pressed on cards naming Alpha by the
 * ref a flow writes. Alpha changes; Bravo, the sidebar NPC and the PC do not.
 */
import { test, expect } from './fixtures.mjs';
import {
  fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll,
  CHAT_LOG, clickNewestChatButton, setNewestChatField,
} from './foundry.mjs';

const SHOOTER = '__TEST Goon Shooter';
const GOON    = '__TEST Goon';
const ALPHA   = '__TEST Goon Alpha';
const BRAVO   = '__TEST Goon Bravo';

const attrs = b => ({ attributes: {
  body: { base: b }, quickness: { base: 4 }, strength: { base: 3 },
  charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 5 } } });

const dlg = (page, titleRe) => page.locator('.application.dialog, dialog[open]')
  .filter({ has: page.locator('.window-title', { hasText: titleRe }) }).first();

/** Wounds and statuses of the sidebar NPC and each token's own actor. */
const goonState = page => page.evaluate(({ g, a, b }) => {
  const side = game.actors.getName(g);
  const tok = n => canvas.scene.tokens.find(t => t.name === n)?.actor;
  const s = x => x ? { phys: x.system.wounds?.physical?.value ?? 0, stun: x.system.wounds?.stun?.value ?? 0,
    prone: x.statuses?.has('prone') ?? false, stunned: x.statuses?.has('sr3e-stunned') ?? false } : null;
  return { sidebar: s(side), alpha: s(tok(a)), bravo: s(tok(b)) };
}, { g: GOON, a: ALPHA, b: BRAVO });

test.describe('unlinked goons keep their own wounds and statuses (TODO 260)', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [];

  test.beforeEach(async ({ janitor }) => {
    await clearChatAll(janitor.page);
    await sweepTestActors(janitor.page);
    const s = await createTestActor(janitor.page, { name: SHOOTER, ownerUserName: 'Player2', system: attrs(5),
      items: [
        { name: 'Pistols', type: 'skill', system: { rating: 6, linkedAttribute: 'quickness' } },
        { name: 'Test Pistol', type: 'firearm', system: { damage: '6S', category: 'HPist', mode: 'SS',
          ammunition: '15(c)', loadedAmmoType: 'regular', loadedRounds: 15, ready: true } },
      ], x: 1500, y: 2300 });
    const g = await createTestActor(janitor.page, { name: GOON, type: 'npc', ownerUserName: 'Player3',
      system: attrs(1), withToken: false });
    created = [s.id, g.id];
    const linked = await janitor.page.evaluate(async ({ id, a, b }) => {
      const actor = game.actors.get(id);
      const tokens = [];
      for (const [name, x] of [[a, 1600], [b, 1700]]) {
        const proto = await actor.getTokenDocument({ x, y: 2300, name, actorLink: false });
        tokens.push(proto.toObject());
      }
      const made = await game.scenes.active.createEmbeddedDocuments('Token', tokens);
      return made.map(t => t.actorLink);
    }, { id: g.id, a: ALPHA, b: BRAVO });
    expect(linked, 'both goon tokens must be unlinked').toEqual([false, false]);
  });

  test.afterEach(async ({ janitor }) => {
    await deleteActors(janitor.page, created);
    created = [];
    await sweepTestActors(janitor.page);
    await clearChatAll(janitor.page);
  });

  test('a ranged wound, Mark prone and Mark stunned land on Goon Alpha only', async ({ player2, player3, janitor }) => {
    expect(await goonState(janitor.page)).toEqual({
      sidebar: { phys: 0, stun: 0, prone: false, stunned: false },
      alpha:   { phys: 0, stun: 0, prone: false, stunned: false },
      bravo:   { phys: 0, stun: 0, prone: false, stunned: false } });

    // ── Ranged: Player2 shoots ALPHA (picked by its token's name) ────────────────
    await fireAndForget(player2.page, `
      await game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName('Test Pistol').rollWeapon();
    `);
    await selectTarget(player2.page, ALPHA);
    const w = dlg(janitor.page, /^GM — /);
    await w.waitFor({ state: 'visible', timeout: 30_000 });
    await w.locator('#sr-gm-tn').fill('2');
    await w.getByRole('button', { name: /set target number/i }).click();
    const opts = dlg(player2.page, /Weapon Roll Options/i);
    await opts.waitFor({ state: 'visible', timeout: 30_000 });
    await opts.locator('#sr-pool').fill('0');
    await opts.getByRole('button', { name: /confirm|roll/i }).first().click();

    const decl = dlg(player3.page, /Declare Response/i);
    await decl.waitFor({ state: 'visible', timeout: 30_000 });
    await decl.locator('input[name="dodge-choice"][value="none"]').check();
    await decl.getByRole('button', { name: /^confirm$/i }).click();

    await player3.page.locator(`${CHAT_LOG} .sr-soak-btn`).last().waitFor({ timeout: 30_000 });
    // The resistance card names the TOKEN — the payload is Alpha's uuid, not the shared actor id.
    const ref = await player3.page.evaluate(() => {
      const b = [...document.querySelectorAll('#chat .sr-soak-btn')].at(-1);
      const p = JSON.parse(b.dataset.payload ?? '{}');
      return p.targetActorId ?? p.actorId ?? '';
    });
    expect(ref, 'the card must carry the token actor\'s uuid').toMatch(/Token\./);
    await clickNewestChatButton(player3.page, '.sr-soak-btn');
    await player3.page.locator(`${CHAT_LOG} .sr-soak-roll-btn`).last().waitFor({ timeout: 30_000 });
    await setNewestChatField(player3.page, 'sr-soak-body', 1);
    await setNewestChatField(player3.page, 'sr-soak-cp', 0);
    await clickNewestChatButton(player3.page, '.sr-soak-roll-btn');

    const assign = `${CHAT_LOG} .sr-assign-damage-btn`;
    await player3.page.locator(assign).last().waitFor({ timeout: 30_000 });
    await clickNewestChatButton(player3.page, '.sr-assign-damage-btn');
    await expect.poll(async () => (await goonState(janitor.page)).alpha.phys, { timeout: 20_000 }).toBeGreaterThan(0);
    let st = await goonState(janitor.page);
    expect(st.bravo.phys, 'Bravo must not share Alpha\'s wound').toBe(0);
    expect(st.sidebar.phys, 'the sidebar NPC must not collect it').toBe(0);

    // ── Mark prone / Mark stunned: cards naming Alpha by the ref a flow writes ───
    const alphaRef = await janitor.page.evaluate(a =>
      game.sr3e.ActorRef.of(canvas.scene.tokens.find(x => x.name === a).actor), ALPHA);
    expect(alphaRef).toBe(ref);
    await janitor.page.evaluate(async r => {
      const pay = JSON.stringify({ actorId: r }).replace(/'/g, '&#39;');
      await ChatMessage.create({ content: `<div class="sr-roll-card">
        <button type="button" class="sr-prone-btn" data-payload='${pay}'>Mark prone</button></div>` });
    }, ref);
    await player3.page.locator(`${CHAT_LOG} .sr-prone-btn`).last().waitFor({ timeout: 15_000 });
    await expect(player2.page.locator(`${CHAT_LOG} .sr-prone-btn`).last(),
      'the shooter may not mark the goon prone').toBeDisabled();
    await clickNewestChatButton(player3.page, '.sr-prone-btn');
    await expect.poll(async () => (await goonState(janitor.page)).alpha.prone, { timeout: 15_000 }).toBe(true);

    await janitor.page.evaluate(async r => {
      const pay = JSON.stringify({ actorId: r, turns: 2 }).replace(/'/g, '&#39;');
      await ChatMessage.create({ content: `<div class="sr-roll-card">
        <button type="button" class="sr-shock-stun-mark-btn" data-payload='${pay}'>Mark stunned</button></div>` });
    }, ref);
    await player3.page.locator(`${CHAT_LOG} .sr-shock-stun-mark-btn`).last().waitFor({ timeout: 15_000 });
    await clickNewestChatButton(player3.page, '.sr-shock-stun-mark-btn');
    await expect.poll(async () => (await goonState(janitor.page)).alpha.stunned, { timeout: 15_000 }).toBe(true);

    st = await goonState(janitor.page);
    expect(st.bravo, 'Bravo is untouched').toEqual({ phys: 0, stun: 0, prone: false, stunned: false });
    expect(st.sidebar, 'the sidebar NPC is untouched').toEqual({ phys: 0, stun: 0, prone: false, stunned: false });

    // ── A PC (linked) is unchanged by any of it ─────────────────────────────────
    const pc = await janitor.page.evaluate(n => {
      const a = game.actors.getName(n);
      return { phys: a.system.wounds.physical.value, stun: a.system.wounds.stun.value, statuses: [...a.statuses] };
    }, SHOOTER);
    expect(pc).toEqual({ phys: 0, stun: 0, statuses: [] });
  });
});
