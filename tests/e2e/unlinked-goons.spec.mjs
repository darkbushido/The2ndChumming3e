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
  CHAT_LOG, clickNewestChatButton, setNewestChatField, answerDialog, newestCardId, setCardField, clickCardButton,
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


/** Force the faces `_rollWave` rolls on this page (karma-walks.spec.mjs's trick); `unforce` puts Math.random back. */
const forceFaces = (page, faces) => page.evaluate(f => {
  window.__sr3eForced = [...f];
  if (!window.__sr3eRandom) {
    window.__sr3eRandom = Math.random;
    Math.random = function () {
      if (window.__sr3eForced?.length && (new Error().stack ?? '').includes('_rollWave')) {
        return (window.__sr3eForced.shift() - 1) / 6 + 0.01;
      }
      return window.__sr3eRandom.call(Math);
    };
  }
}, faces);
const unforce = page => page.evaluate(() => {
  if (window.__sr3eRandom) { Math.random = window.__sr3eRandom; delete window.__sr3eRandom; }
  delete window.__sr3eForced;
}).catch(() => {});

/** Alpha took something (either track); Bravo and the sidebar NPC took nothing. */
const onlyAlpha = async (page, what) => {
  await expect.poll(async () => { const a = (await goonState(page)).alpha; return a.phys + a.stun; },
    { timeout: 20_000, message: `${what}: Alpha is hurt` }).toBeGreaterThan(0);
  const st = await goonState(page);
  expect(st.bravo, `${what}: Bravo is untouched`).toEqual({ phys: 0, stun: 0, prone: false, stunned: false });
  expect(st.sidebar, `${what}: the sidebar NPC is untouched`).toEqual({ phys: 0, stun: 0, prone: false, stunned: false });
};
/** The newest `sel` button's payload ref (what `_payloadActorId` resolves). */
const newestRef = (page, sel, key = 'targetActorId') => page.evaluate(({ s, k }) => {
  const b = [...document.querySelectorAll(`#chat ${s}`)].at(-1);
  const p = JSON.parse(b?.dataset.payload ?? '{}');
  return p[k] ?? p.actorId ?? '';
}, { s: sel, k: key });

test.describe('unlinked goons keep their own wounds and statuses (TODO 260)', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [];

  test.beforeEach(async ({ janitor }) => {
    await clearChatAll(janitor.page);
    await sweepTestActors(janitor.page);
    const shooterSys = attrs(5);
    shooterSys.attributes.magic = { base: 6 };
    const s = await createTestActor(janitor.page, { name: SHOOTER, ownerUserName: 'Player2', system: shooterSys,
      items: [
        { name: 'Pistols', type: 'skill', system: { rating: 6, linkedAttribute: 'quickness' } },
        { name: 'Unarmed Combat', type: 'skill', system: { rating: 8, linkedAttribute: 'strength' } },
        { name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } },
        { name: 'Manabolt', type: 'spell', system: { category: 'Combat', type: 'Mana', target: 'W',
          drain: '(DL+1)', range: 'LOS', duration: 'Instant' } },
        { name: 'Test Pistol', type: 'firearm', system: { damage: '6S', category: 'HPist', mode: 'SS',
          ammunition: '15(c)', loadedAmmoType: 'regular', loadedRounds: 15, ready: true } },
      ], x: 1500, y: 2300 });
    const g = await createTestActor(janitor.page, { name: GOON, type: 'npc', ownerUserName: 'Player3',
      system: attrs(1), withToken: false,
      items: [{ name: 'Unarmed Combat', type: 'skill', system: { rating: 1, linkedAttribute: 'strength' } }] });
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

  test.afterEach(async ({ janitor, player2, player3 }) => {
    for (const p of [janitor.page, player2.page, player3.page]) await unforce(p);
    await janitor.page.evaluate(async () => {
      const before = window.__goonRegions;
      delete window.__goonRegions;
      const doomed = before ? game.scenes.active?.regions?.filter(r => !before.includes(r.id)).map(r => r.id) ?? [] : [];
      if (doomed.length) await game.scenes.active.deleteEmbeddedDocuments('Region', doomed);
      for (const app of foundry.applications.instances.values()) if (app.constructor.name === 'DialogV2') app.close();
    }).catch(() => {});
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

    // No dodge → the Resist Damage roll card comes straight up (no 🛡 Resist step first).
    await player3.page.locator(`${CHAT_LOG} .sr-soak-roll-btn`).last().waitFor({ timeout: 30_000 });
    // The resistance card names the TOKEN — the payload is Alpha's uuid, not the shared actor id.
    const ref = await player3.page.evaluate(() => {
      const b = [...document.querySelectorAll('#chat .sr-soak-roll-btn')].at(-1);
      const p = JSON.parse(b.dataset.payload ?? '{}');
      return p.actorId ?? '';   // what _payloadActorId resolves first
    });
    expect(ref, 'the card must carry the token actor’s uuid').toMatch(/Token\./);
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

  test('melee: a lost exchange wounds Goon Alpha only', async ({ player2, player3, janitor }) => {
    test.slow();
    await fireAndForget(player2.page, `
      const I = game.sr3e.SR3EItem; const a = game.actors.getName(${JSON.stringify(SHOOTER)});
      await I.rollMeleeAttack(a, I._unarmedWeapon(a));`);
    await selectTarget(player2.page, ALPHA);
    await answerDialog(player2.page, /Called Shot/i, /confirm/i);
    const w = dlg(janitor.page, /^GM — /);
    await w.waitFor({ state: 'visible', timeout: 30_000 });
    await w.locator('#gmm-atk-tn').fill('4');
    await w.locator('#gmm-def-tn').fill('4');
    // Every die a 5 at TN 4: the attacker's 8 hits beat the goon's 1, whoever's client resolves.
    for (const p of [player2.page, player3.page, janitor.page]) await forceFaces(p, Array(40).fill(5));
    await w.getByRole('button', { name: /set target numbers/i }).click();

    const msgId = await newestCardId(player2.page, 'melee');
    const card = `${CHAT_LOG} .message[data-message-id="${msgId}"] [data-twocorner="melee"]`;
    await player2.page.locator(card).waitFor({ timeout: 20_000 });
    await player3.page.locator(card).waitFor({ timeout: 20_000 });
    await setCardField(player2.page, card, 'sr-melee-atk-pool', 0);
    await clickCardButton(player2.page, card, '.sr-corner-submit-btn[data-role="attacker"]');
    await setCardField(player3.page, card, 'sr-melee-def-pool', 0);
    await clickCardButton(player3.page, card, '.sr-corner-submit-btn[data-role="defender"]');

    await player3.page.locator(`${CHAT_LOG} .sr-soak-btn`).last().waitFor({ timeout: 30_000 });
    for (const p of [player2.page, player3.page, janitor.page]) await unforce(p);
    expect(await newestRef(player3.page, '.sr-soak-btn'), 'the melee result names the TOKEN').toMatch(/Token\./);
    await clickNewestChatButton(player3.page, '.sr-soak-btn');
    await player3.page.locator(`${CHAT_LOG} .sr-soak-roll-btn`).last().waitFor({ timeout: 30_000 });
    await setNewestChatField(player3.page, 'sr-soak-body', 1);
    await setNewestChatField(player3.page, 'sr-soak-cp', 0);
    await forceFaces(player3.page, [2]);
    await clickNewestChatButton(player3.page, '.sr-soak-roll-btn');
    await player3.page.locator(`${CHAT_LOG} .sr-assign-damage-btn`).last().waitFor({ timeout: 30_000 });
    await clickNewestChatButton(player3.page, '.sr-assign-damage-btn');
    await onlyAlpha(janitor.page, 'melee');
  });

  test('grenade: a blast on Goon Alpha (Bravo out of range) wounds Alpha only', async ({ player3, janitor }) => {
    test.slow();
    const gm = janitor.page, p3 = player3.page;
    // Bravo well out of the blast. Moving a token here is refused (the world's movement rules), so the token is
    // re-made out of range: the same unlinked actor, the same name, an empty delta like the original's.
    const moved = await gm.evaluate(async b => { const t = canvas.scene.tokens.find(x => x.name === b);
      window.__goonRegions = canvas.scene.regions.map(r => r.id);
      const to = t.x + 1600;   // to the right: the map's left edge is closer than the blast
      const data = t.toObject(); delete data._id; data.x = to;
      await t.delete();
      await canvas.scene.createEmbeddedDocuments('Token', [data]);
      return to; }, BRAVO);
    await expect.poll(() => gm.evaluate(b => canvas.scene.tokens.find(x => x.name === b)?.x, BRAVO),
      { message: 'Bravo out of the blast', timeout: 15_000 }).toBe(moved);
    await forceFaces(gm, [5, 5, 5]);   // TN 4, three hits, nothing to explode
    await fireAndForget(gm, `const t = canvas.scene.tokens.find(x => x.name === ${JSON.stringify(ALPHA)}).object;
      const c = { x: t.center.x, y: t.center.y };
      await game.actors.getName(${JSON.stringify(SHOOTER)}).rollPool(3, 4, '__TEST goon grenade', {
        skipWoundMod: true, skipSustainMod: true, isWeaponRoll: true, isAoE: true,
        aoeCenter: c, aoeRadius: 10, aoeThrowerCenter: { x: c.x - 300, y: c.y }, rawDamage: '10S',
        damageBase: { power: 10, level: 'S', isStun: false } });`);
    // The goons are Player3's, so each caught one gets its OWN 🛡 Resist button (TODO 249), not the GM batch.
    const btns = () => p3.evaluate(() => {
      const card = [...document.querySelectorAll('#chat .message')].filter(m => m.textContent.includes('__TEST goon grenade')).at(-1);
      return card ? [...card.querySelectorAll('.sr-soak-btn')].map(b => ({ text: b.textContent, ref: JSON.parse(b.dataset.payload).targetActorId })) : null;
    });
    await expect.poll(btns, { timeout: 30_000 }).not.toBeNull();
    await unforce(gm);
    const list = await btns();
    expect(list.some(b => b.text.includes(BRAVO)), 'Bravo is not caught').toBe(false);
    const alpha = list.find(b => b.text.includes(ALPHA));
    expect(alpha, 'Alpha is caught').toBeTruthy();
    expect(alpha.ref, 'by its token uuid').toMatch(/Token\./);
    await p3.evaluate(a => { const card = [...document.querySelectorAll('#chat .message')].filter(m => m.textContent.includes('__TEST goon grenade')).at(-1);
      [...card.querySelectorAll('.sr-soak-btn')].find(b => b.textContent.includes(a)).click(); }, ALPHA);
    await p3.locator(`${CHAT_LOG} .sr-soak-roll-btn`).last().waitFor({ timeout: 30_000 });
    await setNewestChatField(p3, 'sr-soak-body', 1);
    await setNewestChatField(p3, 'sr-soak-cp', 0);
    await forceFaces(p3, [2]);
    await clickNewestChatButton(p3, '.sr-soak-roll-btn');
    await p3.locator(`${CHAT_LOG} .sr-assign-damage-btn`).last().waitFor({ timeout: 30_000 });
    await clickNewestChatButton(p3, '.sr-assign-damage-btn');
    await onlyAlpha(gm, 'grenade');
  });

  test('spell: a Manabolt at Goon Alpha wounds Alpha only', async ({ player2, player3, janitor }) => {
    test.slow();
    await fireAndForget(player2.page, `
      await game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName('Manabolt').rollSpell();`);
    await answerDialog(player2.page, /Cast Manabolt/i, /^next$/i);
    await selectTarget(player2.page, ALPHA);
    const willing = dlg(player2.page, /willing targets\?/i);
    await willing.waitFor({ state: 'visible', timeout: 20_000 });
    await willing.getByRole('button', { name: /^cast$/i }).click();
    const w = dlg(janitor.page, /^GM — /);
    await w.waitFor({ state: 'visible', timeout: 30_000 });
    await w.locator('#sr-gm-tn').fill('2');
    await w.getByRole('button', { name: /set target number/i }).click();
    await answerDialog(player2.page, /Spell Pool/i, /confirm/i);

    await player3.page.locator(`${CHAT_LOG} .sr-spell-soak-btn`).last().waitFor({ timeout: 30_000 });
    expect(await newestRef(player3.page, '.sr-spell-soak-btn'), 'the spell card names the TOKEN').toMatch(/Token\./);
    await clickNewestChatButton(player3.page, '.sr-spell-soak-btn');
    await player3.page.locator(`${CHAT_LOG} .sr-spell-resist-roll-btn`).last().waitFor({ timeout: 30_000 });
    await setNewestChatField(player3.page, 'sr-soak-pool', 1);
    await forceFaces(player3.page, [2]);
    await clickNewestChatButton(player3.page, '.sr-spell-resist-roll-btn');
    await player3.page.locator(`${CHAT_LOG} .sr-assign-damage-btn`).last().waitFor({ timeout: 30_000 });
    await clickNewestChatButton(player3.page, '.sr-assign-damage-btn');
    await onlyAlpha(janitor.page, 'spell');
  });
});
