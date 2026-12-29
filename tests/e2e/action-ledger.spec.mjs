/**
 * The action ledger, Ready Weapon and hands — LIVE-CHECKS.md §40, TODOs 47 / 48 / 49, across real clients.
 *
 * Player2's shooter is the active combatant; Player3's mark is in the same combat but not acting; the
 * janitor (mcp-api) is the GM. Every assertion reads the combatant flag (`flags.The2ndChumming3e.actions`)
 * or actor/item data — the pips are checked once, from a player's seat, because they are only a
 * rendering of that flag.
 *
 * ⚠ Charges are fire-and-forget GM writes (`sr3e.action.charge`), so every ledger read is a poll.
 * ⚠ TNs stay ≤ 6 (GM TN 2, SS weapons, Reaction 4 Quick Draw) so no 💥 wave ever waits on a click.
 */
import { test, expect } from './fixtures.mjs';
import {
  fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll,
  answerDialog, answerDialogIfPresent, clickNewestChatButton, setNewestChatField, closeDialogs, CHAT_LOG,
} from './foundry.mjs';

const SHOOTER = '__TEST Ledger Shooter';   // Player2, acting
const MARK    = '__TEST Ledger Mark';      // Player3, in the combat, not acting

const attrs = {
  attributes: {
    body: { base: 5 }, quickness: { base: 6 }, strength: { base: 4 },
    charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 5 },
  },
};

const gun = (name, extra = {}) => ({
  name, type: 'firearm',
  system: { damage: '4M', category: 'HPist', mode: 'SS', ammunition: '15(c)', concealability: 5,
            loadedAmmoType: 'regular', loadedRounds: 15, ready: true, ...extra },
});

const shooterItems = [
  { name: 'Pistols', type: 'skill', system: { rating: 6, linkedAttribute: 'quickness' } },
  { name: 'Assault Rifles', type: 'skill', system: { rating: 4, linkedAttribute: 'quickness' } },
  { name: 'Stealth', type: 'skill', system: { rating: 3, linkedAttribute: 'quickness' } },
  gun('Pistol A'),
  gun('Pistol Holstered', { ready: false }),
  gun('Pistol FA', { mode: 'FA' }),
  gun('Test Rifle', { category: 'AsRf', concealability: 2, ready: false }),
  { name: 'Test Sword', type: 'melee', system: { damage: '(STR+2)M', category: 'EDG', reach: 1 } },
  gun('Pistol SA', { mode: 'SA' }),
  { name: 'Unarmed Combat', type: 'skill', system: { rating: 4, linkedAttribute: 'strength' } },
  { name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } },
  { name: 'Manabolt', type: 'spell', system: { category: 'Combat', type: 'Mana', target: 'W',
    drain: '(DL+1)', range: 'LOS', duration: 'Instant' } },
  // Reload stock (TODO 48's reload row): a clip for the pistols, a box of loose rounds, arrows for the bow.
  { name: 'Test Clips', type: 'ammunition', system: { ammoType: 'regular', loadMechanism: 'c', countedIn: 'reloads',
    reloads: 3, roundsPerReload: 15 } },
  { name: 'Test Rounds', type: 'ammunition', system: { ammoType: 'regular', loadMechanism: 'c', countedIn: 'rounds', rounds: 50 } },
  { name: 'Test Arrows', type: 'ammunition', system: { ammoType: 'regular', loadMechanism: 'arrow', countedIn: 'rounds', rounds: 10 } },
];
const shooterAttrs = { attributes: { ...attrs.attributes, magic: { base: 6 } } };

const dlg = (page, titleRe) => page.locator('.application.dialog, dialog[open]')
  .filter({ has: page.locator('.window-title', { hasText: titleRe }) }).first();

/** This phase's ledger of the acting combatant, read on `page`. */
const ledger = (page, combatId) => page.evaluate(id => {
  const c = game.combats.get(id);
  const l = game.sr3e.SR3EActionLedger.ledgerOf(c?.combatant);
  return { simple: l.simple, complex: l.complex, free: l.free, log: l.log.map(e => ({ action: e.action, over: !!e.over })) };
}, combatId);

const markLedger = (page, combatId, name) => page.evaluate(({ id, n }) => {
  const c = game.combats.get(id);
  const cbt = c?.combatants.find(x => x.name === n);
  const stored = cbt?.getFlag('The2ndChumming3e', 'actions');
  return stored ? (stored.log?.length ?? 0) : 0;
}, { id: combatId, n: name });

const item = (page, actor, name) => page.evaluate(({ a, n }) => {
  const it = game.actors.getName(a)?.items.getName(n);
  return it ? { ready: it.system.ready, loadedRounds: it.system.loadedRounds } : null;
}, { a: actor, n: name });

/**
 * Take the fire-mode dialog as ONE gun. The shooter holds several pistols, and since TODO 49 "Fire both" arrives
 * ticked: the second gun then opens its own Select Target dialog, which nothing here answers.
 */
async function confirmOneGun(fm) {
  const pair = fm.locator('#sr-pair');
  if (await pair.count()) await pair.uncheck();
  await fm.locator('footer button').first().click();
}

/**
 * One shot at the mark, through the real three-client flow: target → (fire mode) → GM TN window →
 * roll options → roll; the mark declares no dodge.
 */
async function shoot({ atk, def, gm }, weapon, { readyChoice = null, fa = false } = {}) {
  if (!atk.page.__sr3eErrLog) {   // surface a throw inside rollWeapon in the failure output
    atk.page.__sr3eErrLog = true;
    atk.page.on('pageerror', e => console.log(`[Player2 pageerror] ${e.message}
${e.stack}`));
    atk.page.on('console', m => { if (m.type() === 'error') console.log(`[Player2 console] ${m.text()}`); });
  }
  if (!readyChoice) {
    // Not a ready-prompt step: make sure the gun is in hand (new weapons arrive put away, TODO 135,
    // and the fixture's after-create readying was seen not to stick every time).
    await atk.page.evaluate(async ({ a, w }) => {
      const it = game.actors.getName(a).items.getName(w);
      if (!it.system.ready) await it.update({ 'system.ready': true });
    }, { a: SHOOTER, w: weapon });
    await expect.poll(async () => (await item(atk.page, SHOOTER, weapon)).ready, { timeout: 10_000 }).toBe(true);
  }
  await fireAndForget(atk.page, `
    const a = game.actors.getName(${JSON.stringify(SHOOTER)});
    await a.items.getName(${JSON.stringify(weapon)}).rollWeapon();
  `);
  if (readyChoice) {
    const r = dlg(atk.page, /is not ready/i);
    await r.waitFor({ state: 'visible', timeout: 20_000 });
    await r.getByRole('button', { name: readyChoice }).click();
  }
  await selectTarget(atk.page, MARK).catch(async e => {
    const open = await atk.page.evaluate(() => [...document.querySelectorAll('.application')]
      .filter(a => a.offsetParent).map(a => a.querySelector('.window-title')?.textContent?.trim() ?? a.className));
    const ready = await atk.page.evaluate(({ a, w }) => game.actors.getName(a)?.items.getName(w)?.system.ready, { a: SHOOTER, w: weapon });
    throw new Error(`${e.message}
Player2's open windows: ${JSON.stringify(open)}; ${weapon} ready=${ready}`);
  });
  const fm = atk.page.locator('.application.dialog').filter({ has: atk.page.locator('input[name="sr-fire-mode"]') }).first();
  const w = dlg(gm.page, /^GM — /);
  if (fa) {
    await fm.waitFor({ state: 'visible', timeout: 20_000 });
    await fm.locator('input[name="sr-fire-mode"][value="FA"]').check();
    await confirmOneGun(fm);
  } else {
    // A gun with more than one mode (or an SA gun) may ask for the mode first: take its default.
    const first = await Promise.race([
      fm.waitFor({ state: 'visible', timeout: 30_000 }).then(() => 'mode'),
      w.waitFor({ state: 'visible', timeout: 30_000 }).then(() => 'gm'),
    ]);
    if (first === 'mode') await confirmOneGun(fm);
  }
  await w.waitFor({ state: 'visible', timeout: 30_000 });
  await w.locator('#sr-gm-tn').fill('2');
  await w.getByRole('button', { name: /set target number/i }).click();
  const opts = dlg(atk.page, /Weapon Roll Options/i);
  await opts.waitFor({ state: 'visible', timeout: 30_000 });
  const optsText = (await opts.innerText()).replace(/\s+/g, ' ');
  await opts.locator('#sr-pool').fill('0');
  await opts.getByRole('button', { name: /confirm|roll/i }).first().click();
  // The mark's declaration auto-opens on Player3; answer it with no dodge so nothing waits.
  const decl = dlg(def.page, /Declare Response/i);
  await decl.waitFor({ state: 'visible', timeout: 30_000 });
  await decl.locator('input[name="dodge-choice"][value="none"]').check();
  await decl.getByRole('button', { name: /^confirm$/i }).click();
  return optsText;
}

test.describe('the action ledger, Ready Weapon and hands (TODO 47/48/49)', () => {
  test.describe.configure({ timeout: 420_000 });

  let created = [];
  let combatId = null;

  let tracked = null;   // the world's own `trackAmmo`: these tests count rounds, so it is on for each of them
  test.beforeEach(async ({ janitor }) => {
    await clearChatAll(janitor.page);
    await sweepTestActors(janitor.page);
    tracked = await janitor.page.evaluate(async s => { const was = game.settings.get(s, 'trackAmmo'); await game.settings.set(s, 'trackAmmo', true); return was; }, 'The2ndChumming3e');
    const s = await createTestActor(janitor.page, { name: SHOOTER, ownerUserName: 'Player2', system: shooterAttrs,
      items: shooterItems, x: 1500, y: 2300 });
    // Unarmed Combat so an unarmed attack on the mark asks Player3 no defaulting question.
    const m = await createTestActor(janitor.page, { name: MARK, ownerUserName: 'Player3', system: attrs,
      items: [{ name: 'Unarmed Combat', type: 'skill', system: { rating: 3, linkedAttribute: 'strength' } }], x: 1600, y: 2300 });
    created = [s.id, m.id];
    combatId = await janitor.page.evaluate(async ({ s, m }) => {
      const scene = game.scenes.active;
      const c = await Combat.create({ scene: scene.id, active: true });
      await c.createEmbeddedDocuments('Combatant', [
        { actorId: s.id, tokenId: s.tokenId, sceneId: scene.id, initiative: 15 },
        { actorId: m.id, tokenId: m.tokenId, sceneId: scene.id, initiative: 9 },
      ]);
      await c.startCombat();
      await c._applySlot(c.flags.The2ndChumming3e.queue, 0);
      return c.id;
    }, { s, m });
  });

  test.afterEach(async ({ janitor, player2, player3 }) => {
    await closeDialogs(player2.page, player3.page, janitor.page);
    if (tracked !== null) await janitor.page.evaluate(({ s, v }) => game.settings.set(s, 'trackAmmo', v), { s: 'The2ndChumming3e', v: tracked });
    await janitor.page.evaluate(id => game.combats.get(id)?.delete(), combatId).catch(() => {});
    await deleteActors(janitor.page, created);
    created = [];
    await sweepTestActors(janitor.page);
    await clearChatAll(janitor.page);
  });

  test('shots, readying and skills charge the acting combatant; reactions and bystanders charge nothing; ↺ puts it back',
    async ({ player2, player3, janitor }) => {
    const ctx = { atk: player2, def: player3, gm: janitor };
    const acting = () => janitor.page.evaluate(id => game.combats.get(id)?.combatant?.name, combatId);
    await expect.poll(acting, { timeout: 20_000 }).toBe(SHOOTER);

    // ── Pips for every user; the GM alone gets the buttons ───────────────────────
    for (const p of [player2.page, player3.page]) {
      await p.evaluate(() => ui.combat.render(true));
      await expect(p.locator('#combat .sr3e-action-tracker .sr3e-pip.complex').first()).toBeAttached({ timeout: 15_000 });
      await expect(p.locator('#combat .sr3e-action-tracker .sr3e-pip.simple')).toHaveCount(2);
      await expect(p.locator('#combat .sr3e-action-tracker .sr3e-pip.free')).toHaveCount(1);
      expect(await p.locator('#combat .sr3e-act-buttons').count(), 'a player must not get the GM buttons').toBe(0);
    }
    await janitor.page.evaluate(() => ui.combat.render(true));
    await expect(janitor.page.locator('#combat .sr3e-act-buttons button')).toHaveCount(4);

    // ── A bystander rolling a skill charges nobody ──────────────────────────────
    await player3.page.evaluate(async () => {
      const a = game.actors.getName('__TEST Ledger Mark');
      const [sk] = await a.createEmbeddedDocuments('Item', [{ name: 'Athletics', type: 'skill', system: { rating: 2, linkedAttribute: 'body' } }]);
      await sk.rollSkill(4, { pool: 2 });
    });
    await player3.page.waitForTimeout(1500);
    expect((await ledger(janitor.page, combatId)).log, 'a bystander\'s roll must not charge the acting combatant').toEqual([]);
    expect(await markLedger(janitor.page, combatId, MARK)).toBe(0);

    // ── SS #1 → one Simple; the mark's no-dodge charges the mark nothing ────────
    const before = await item(player2.page, SHOOTER, 'Pistol A');
    await shoot(ctx, 'Pistol A');
    await expect.poll(async () => (await ledger(janitor.page, combatId)).simple, { timeout: 25_000 }).toBe(1);
    expect(await markLedger(janitor.page, combatId, MARK), 'the dodge is reactive — nothing on the defender').toBe(0);
    expect((await ledger(janitor.page, combatId)).log[0].action).toBe('fireWeapon');
    expect(await acting(), 'auto-mark, never auto-advance').toBe(SHOOTER);

    // ── ↺: the snapshot puts back the round, and frees the pip ───────────────────
    const afterShot = await item(player2.page, SHOOTER, 'Pistol A');
    expect(afterShot.loadedRounds).toBe(before.loadedRounds - 1);
    await fireAndForget(janitor.page, `
      const c = game.combats.get(${JSON.stringify(combatId)});
      await game.sr3e.SR3EActionLedger.openUndo(c.combatant);
    `);
    const undo = dlg(janitor.page, /^Undo an action/);
    await undo.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(undo.locator('.sr3e-undo-val')).not.toHaveCount(0);
    await expect(undo).toContainText(/loadedRounds/);
    await expect(undo).toContainText(/roundsFiredThisPhase|targetsThisPhase/);
    expect(await undo.locator('.sr3e-undo-card').count(), 'the shot\'s cards are listed for deletion').toBeGreaterThan(0);
    const cardsBefore = await janitor.page.evaluate(() => game.messages.size);
    await undo.getByRole('button', { name: /undo/i }).click();
    await expect.poll(async () => (await ledger(janitor.page, combatId)).simple, { timeout: 15_000 }).toBe(0);
    await expect.poll(async () => (await item(player2.page, SHOOTER, 'Pistol A')).loadedRounds).toBe(before.loadedRounds);
    expect(await janitor.page.evaluate(() => game.messages.size)).toBeLessThan(cardsBefore);

    // ── Untick one row → that value is left alone ───────────────────────────────
    await shoot(ctx, 'Pistol A');
    await expect.poll(async () => (await ledger(janitor.page, combatId)).simple, { timeout: 25_000 }).toBe(1);
    await fireAndForget(janitor.page, `
      const c = game.combats.get(${JSON.stringify(combatId)});
      await game.sr3e.SR3EActionLedger.openUndo(c.combatant);
    `);
    await undo.waitFor({ state: 'visible', timeout: 15_000 });
    await undo.locator('.sr3e-undo-row', { hasText: 'loadedRounds' }).locator('input').uncheck();
    await undo.getByRole('button', { name: /undo/i }).click();
    await expect.poll(async () => (await ledger(janitor.page, combatId)).simple, { timeout: 15_000 }).toBe(0);
    expect((await item(player2.page, SHOOTER, 'Pistol A')).loadedRounds, 'unticked — left spent').toBe(before.loadedRounds - 1);

    // ── SS, SS, SS → two Simples, then ⚠ over; the turn stays; Simple 2 lit (TODO 141) ──
    await shoot(ctx, 'Pistol A');
    await shoot(ctx, 'Pistol A');
    await expect.poll(async () => (await ledger(janitor.page, combatId)).simple, { timeout: 25_000 }).toBe(2);
    await janitor.page.evaluate(() => ui.combat.render(true));
    await expect(janitor.page.locator('#combat .sr3e-act-simple2.used')).toHaveCount(1);
    await shoot(ctx, 'Pistol A');
    await expect.poll(async () => (await ledger(janitor.page, combatId)).simple, { timeout: 25_000 }).toBe(3);
    expect((await ledger(janitor.page, combatId)).log.at(-1).over, 'recorded, flagged, not refused').toBe(true);
    await player2.page.evaluate(() => ui.combat.render(true));
    await expect(player2.page.locator('#combat .sr3e-pip-over')).toHaveCount(1);
    expect(await acting()).toBe(SHOOTER);

    // ── Full auto → Complex; a skill → Complex; melee → Complex ─────────────────
    await shoot(ctx, 'Pistol FA', { fa: true });
    await expect.poll(async () => (await ledger(janitor.page, combatId)).complex, { timeout: 25_000 }).toBe(1);
    expect((await ledger(janitor.page, combatId)).log.at(-1).action).toBe('fireAutomatic');
    await player2.page.evaluate(async () => {
      await game.actors.getName('__TEST Ledger Shooter').items.getName('Stealth').rollSkill(4, { pool: 3 });
    });
    await expect.poll(async () => (await ledger(janitor.page, combatId)).complex, { timeout: 25_000 }).toBe(2);
    expect((await ledger(janitor.page, combatId)).log.at(-1).action).toBe('useSkill');

    // ── F5 keeps the pips (a combatant flag) ────────────────────────────────────
    await player3.page.reload();
    await player3.page.waitForFunction(() => window.game?.ready === true, null, { timeout: 60_000 });
    await expect.poll(async () => (await ledger(player3.page, combatId)).complex, { timeout: 20_000 }).toBe(2);

    // ── The next combatant's phase starts empty ─────────────────────────────────
    await janitor.page.evaluate(id => game.combats.get(id).nextTurn(), combatId);
    await expect.poll(acting, { timeout: 20_000 }).toBe(MARK);
    expect((await ledger(janitor.page, combatId)).log).toEqual([]);
  });

  test('Ready Weapon: ✋, the not-ready prompt, Quick Draw, and the hands line (TODO 47/49)',
    async ({ player2, player3, janitor }) => {
    const ctx = { atk: player2, def: player3, gm: janitor };
    await expect.poll(() => janitor.page.evaluate(id => game.combats.get(id)?.combatant?.name, combatId),
      { timeout: 20_000 }).toBe(SHOOTER);

    // ── Fire a put-away pistol → Ready / Quick Draw / Attack anyway; ✋ Ready → two pips ──
    await shoot(ctx, 'Pistol Holstered', { readyChoice: /ready it/i });
    await expect.poll(async () => (await ledger(janitor.page, combatId)).simple, { timeout: 25_000 }).toBe(2);
    expect((await ledger(janitor.page, combatId)).log.map(e => e.action)).toEqual(['readyWeapon', 'fireWeapon']);
    expect((await item(player2.page, SHOOTER, 'Pistol Holstered')).ready).toBe(true);

    // ── TODO 152: ↺ defaults to the shot and HAS a snapshot (rounds to put back) ──
    await fireAndForget(janitor.page, `
      const c = game.combats.get(${JSON.stringify(combatId)});
      await game.sr3e.SR3EActionLedger.openUndo(c.combatant);
    `);
    const undo = dlg(janitor.page, /^Undo an action/);
    await undo.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(undo.locator('.sr3e-undo-pick option:checked')).toContainText(/Pistol Holstered/);
    await expect(undo).not.toContainText(/No snapshot/);
    await expect(undo).toContainText(/loadedRounds/);
    await undo.getByRole('button', { name: /cancel/i }).click();

    // ── A rifle (Concealability < 4) offers no Quick Draw; a sword neither; fists never ask ──
    for (const [name, call] of [['Test Rifle', 'rollWeapon'], ['Test Sword', 'rollMelee']]) {
      await player2.page.evaluate(async n => {
        await game.actors.getName('__TEST Ledger Shooter').items.getName(n).update({ 'system.ready': false });
      }, name);
      await fireAndForget(player2.page, `
        await game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName(${JSON.stringify(name)}).${call}();
      `);
      const r = dlg(player2.page, /is not ready/i);
      await r.waitFor({ state: 'visible', timeout: 20_000 });
      await expect(r.getByRole('button', { name: /attack anyway/i })).toBeVisible();
      expect(await r.getByRole('button', { name: /quick draw/i }).count(), `${name} must not offer Quick Draw`).toBe(0);
      await r.getByRole('button', { name: /cancel/i }).click();
    }

    // ── Quick Draw: Reaction vs 4 (holstered), 6 unholstered; the card's outcome is honest ──
    await player2.page.evaluate(async () => {
      await game.actors.getName('__TEST Ledger Shooter').items.getName('Pistol Holstered').update({ 'system.ready': false });
    });
    await janitor.page.evaluate(() => ChatMessage.deleteDocuments(game.messages.map(m => m.id)));
    await fireAndForget(player2.page, `
      await game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName('Pistol Holstered').rollWeapon();
    `);
    const qd = dlg(player2.page, /is not ready/i);
    await qd.waitFor({ state: 'visible', timeout: 20_000 });
    await expect(qd.locator('#sr-qd-holster')).toBeChecked();
    await qd.getByRole('button', { name: /quick draw/i }).click();
    await expect.poll(() => player2.page.evaluate(() =>
      game.messages.contents.some(m => /Quick Draw Pistol Holstered<\/div>/.test(m.content) && /vs 4/.test(m.content))),
      { timeout: 30_000 }).toBe(true);
    const outcome = await player2.page.evaluate(() => {
      const m = game.messages.contents.findLast(x => /Quick Draw Pistol Holstered<\/div>/.test(x.content));
      return { fire: m.content.includes('sr-quickdraw-fire-btn'), drawn: /drawn\. Fire it now/.test(m.content),
               fumbled: /cannot be fired this Combat Phase/.test(m.content) };
    });
    expect(outcome.fire === outcome.drawn && outcome.drawn !== outcome.fumbled, JSON.stringify(outcome)).toBe(true);
    expect((await ledger(janitor.page, combatId)).log.at(-1).action).toBe('quickDraw');
    expect((await item(player2.page, SHOOTER, 'Pistol Holstered')).ready).toBe(outcome.drawn);

    // Unholstered → TN 6.
    await player2.page.evaluate(async () => {
      await game.actors.getName('__TEST Ledger Shooter').items.getName('Pistol Holstered').update({ 'system.ready': false });
    });
    await fireAndForget(player2.page, `
      await game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName('Pistol Holstered').rollWeapon();
    `);
    await qd.waitFor({ state: 'visible', timeout: 20_000 });
    await qd.locator('#sr-qd-holster').uncheck();
    await qd.getByRole('button', { name: /quick draw/i }).click();
    await expect.poll(() => player2.page.evaluate(() =>
      game.messages.contents.some(m => /Quick Draw Pistol Holstered: Reaction \(6\)|vs 6/.test(m.content))),
      { timeout: 30_000 }).toBe(true);

    // ── ✋ on the sheet: put away (grey, free), ready (green, a Simple) ──────────
    await janitor.page.evaluate(id => game.combats.get(id).nextTurn(), combatId);
    await janitor.page.evaluate(async id => {   // back to the shooter on a fresh phase
      const c = game.combats.get(id); await c._applySlot(c.flags.The2ndChumming3e.queue, 0);
    }, combatId);
    await player2.page.evaluate(async () => {
      const a = game.actors.getName('__TEST Ledger Shooter');
      await a.updateEmbeddedDocuments('Item', a.items.filter(i => ['firearm', 'melee'].includes(i.type))
        .map(i => ({ _id: i.id, 'system.ready': false })));
      a.sheet.render(true);   // not awaited: a render promise outlives the evaluate and gets GC'd
    });
    const sheet = player2.page.locator('.application.sheet.actor, .application.sheet:has([data-tab="weapons"])').filter({ hasText: SHOOTER }).first();
    await sheet.waitFor({ state: 'visible', timeout: 20_000 });
    await player2.page.evaluate(async () => { const s = game.actors.getName('__TEST Ledger Shooter').sheet; s._activeTab = 'weapons'; s.render(true); });
    const logBefore = (await ledger(janitor.page, combatId)).log.length;
    const toggle = async name => {
      const id = await player2.page.evaluate(n => game.actors.getName('__TEST Ledger Shooter').items.getName(n).id, name);
      await sheet.locator(`.sr-ready-toggle[data-item-id="${id}"]`).first().click();
    };
    await expect(sheet).toContainText(/In hand: 0 of 2 hands/);
    await toggle('Pistol A');
    await expect.poll(async () => (await item(player2.page, SHOOTER, 'Pistol A')).ready).toBe(true);
    await expect.poll(async () => (await ledger(janitor.page, combatId)).log.length, { timeout: 15_000 }).toBe(logBefore + 1);
    expect((await ledger(janitor.page, combatId)).log.at(-1).action).toBe('readyWeapon');
    await toggle('Pistol A');
    await expect.poll(async () => (await item(player2.page, SHOOTER, 'Pistol A')).ready).toBe(false);
    await player2.page.waitForTimeout(1000);
    expect((await ledger(janitor.page, combatId)).log.length, 'putting away is free').toBe(logBefore + 1);

    // ── Hands: a rifle and a pistol → over (amber), extraHands 1 → clears ───────
    await toggle('Test Rifle');
    await toggle('Pistol A');
    await expect(sheet).toContainText(/In hand: 3 of 2 hands.*more than the character has/);
    await janitor.page.evaluate(() => game.actors.getName('__TEST Ledger Shooter').update({ 'system.extraHands': 1 }));
    await expect(sheet).toContainText(/In hand: 3 of 3 hands/);
    await expect(sheet).not.toContainText(/more than the character has/);
    expect(await player2.page.evaluate(() => {
      const a = game.actors.getName('__TEST Ledger Shooter');
      return [game.sr3e.Hands.handsFor(a.items.getName('Test Rifle')), game.sr3e.Hands.handsFor(a.items.getName('Pistol A'))];
    })).toEqual([2, 1]);
    await player2.page.evaluate(() => game.actors.getName('__TEST Ledger Shooter').sheet.close());
  });
  // ── TESTING §40 boxes the first walk left (2026-12-03, e2e-ledger) ────────────────────────────

  /**
   * Back to the shooter on a fresh, empty phase. The new round asks the shooter (Sorcery) to declare Spell Defense
   * on Player2; close that once it lands, or it sits over the dialogs that follow.
   */
  const freshPhase = async (page, player) => {
    await page.evaluate(async ({ id, name }) => {
    // A new ROUND: the phase key is round + slot, so going back to slot 0 of the same round is the same phase.
    // nextRound re-rolls initiative, so slot 0 can be the mark — point the tracker at the SHOOTER's first slot.
    const c = game.combats.get(id);
    await c.nextRound();
    const queue = c.flags.The2ndChumming3e.queue;
    const idx = queue.findIndex(s => c.combatants.get(s.id)?.name === name);
    await c._applySlot(queue, Math.max(0, idx));
    }, { id: combatId, name: SHOOTER });
    await dlg(player, /Declare Spell Defense/i).waitFor({ state: 'visible', timeout: 15_000 });
    await closeDialogs(player);
  };

  test('melee and a spell are Complex; fists never ask; soak and spell resistance charge nobody (TODO 48)',
    async ({ player2, player3, janitor }) => {
    const ctx = { atk: player2, def: player3, gm: janitor };
    await expect.poll(() => janitor.page.evaluate(id => game.combats.get(id)?.combatant?.name, combatId),
      { timeout: 20_000 }).toBe(SHOOTER);

    // ── Unarmed: no "is not ready" dialog, one Complex (meleeAttack) ─────────────
    await fireAndForget(player2.page, `
      const I = game.sr3e.SR3EItem;
      const a = game.actors.getName(${JSON.stringify(SHOOTER)});
      await I.rollMeleeAttack(a, I._unarmedWeapon(a));
    `);
    await selectTarget(player2.page, MARK);
    const mw = dlg(janitor.page, /^GM — /);
    const cs = dlg(player2.page, /Called Shot/i);
    const nr = dlg(player2.page, /is not ready/i);
    const first = await Promise.race([
      cs.waitFor({ state: 'visible', timeout: 30_000 }).then(() => 'called'),
      nr.waitFor({ state: 'visible', timeout: 30_000 }).then(() => 'notReady'),
      mw.waitFor({ state: 'visible', timeout: 30_000 }).then(() => 'gm'),
    ]).catch(async () => {
      const open = await player2.page.evaluate(() => [...document.querySelectorAll('.application')]
        .filter(a => a.offsetParent).map(a => a.querySelector('.window-title')?.textContent?.trim() ?? a.className));
      throw new Error(`unarmed attack: no Called Shot / GM window. Player2's open windows: ${JSON.stringify(open)}`);
    });
    expect(first, 'fists never ask').not.toBe('notReady');
    if (first === 'called') await cs.getByRole('button', { name: /confirm/i }).click();
    await mw.waitFor({ state: 'visible', timeout: 30_000 });
    await mw.getByRole('button', { name: /set target numbers/i }).click();
    await expect.poll(async () => (await ledger(janitor.page, combatId)).complex, { timeout: 25_000 }).toBe(1);
    expect((await ledger(janitor.page, combatId)).log.at(-1).action).toBe('meleeAttack');
    expect(await markLedger(janitor.page, combatId, MARK), 'the defender\'s corner is reactive').toBe(0);

    // ── A spell: Complex (castSpell); the mark's Spell Resistance charges nobody ──
    await freshPhase(janitor.page, player2.page);
    await fireAndForget(player2.page, `
      const a = game.actors.getName(${JSON.stringify(SHOOTER)});
      await a.items.getName('Manabolt').rollSpell();
    `);
    await answerDialog(player2.page, /Cast Manabolt/i, /^next$/i);
    await selectTarget(player2.page, MARK);
    await answerDialog(player2.page, /willing targets\?/i, /^cast$/i);
    // TN 2: six dice at the Willpower's 5 fail the cast about one run in eleven, and a failed cast has nothing to resist.
    const spellTN = dlg(janitor.page, /^GM — /).locator('#sr-gm-tn');
    await spellTN.waitFor({ timeout: 30_000 });
    await spellTN.fill('2');
    await answerDialog(janitor.page, /^GM — /, /set target number/i, 30_000);
    await answerDialog(player2.page, /Spell Pool/i, /confirm/i);
    await expect.poll(async () => (await ledger(janitor.page, combatId)).complex, { timeout: 25_000 }).toBe(1).catch(async e => {
      const diag = await janitor.page.evaluate(id => {
        const c = game.combats.get(id);
        return { acting: c.combatant?.name, round: c.round, turn: c.turn, slot: c.flags?.The2ndChumming3e?.queueIndex,
          log: game.sr3e.SR3EActionLedger.ledgerOf(c.combatant).log,
          lastCard: game.messages.contents.at(-1)?.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 300) };
      }, combatId);
      throw new Error(`${e.message}
spell diag: ${JSON.stringify(diag)}`);
    });
    expect((await ledger(janitor.page, combatId)).log.at(-1).action).toBe('castSpell');
    const afterCast = (await ledger(janitor.page, combatId)).log.length;
    await player3.page.locator(`${CHAT_LOG} .sr-spell-soak-btn`).last().waitFor({ timeout: 20_000 });
    await clickNewestChatButton(player3.page, '.sr-spell-soak-btn');
    await player3.page.locator(`${CHAT_LOG} .sr-spell-resist-roll-btn`).last().waitFor({ timeout: 20_000 });
    const resistCards = await player3.page.evaluate(() => game.messages.size);
    await clickNewestChatButton(player3.page, '.sr-spell-resist-roll-btn');
    await answerDialogIfPresent([player3.page], /resist|spell pool|dice/i, /confirm|roll/i);
    await expect.poll(() => player3.page.evaluate(() => game.messages.size), { timeout: 25_000 }).toBeGreaterThan(resistCards);
    await player3.page.waitForTimeout(1500);
    expect((await ledger(janitor.page, combatId)).log.length, 'spell resistance charges the caster nothing').toBe(afterCast);
    expect(await markLedger(janitor.page, combatId, MARK), 'nor the target').toBe(0);

    // ── A shot, then the mark's Damage Resistance (soak): nobody is charged ─────
    await freshPhase(janitor.page, player2.page);
    await shoot(ctx, 'Pistol A');
    await expect.poll(async () => (await ledger(janitor.page, combatId)).simple, { timeout: 25_000 }).toBe(1);
    const afterShot = (await ledger(janitor.page, combatId)).log.length;
    // A declined dodge posts the roll-to-resist card directly (no Resist Damage hop).
    await player3.page.locator(`${CHAT_LOG} .sr-soak-roll-btn`).last().waitFor({ timeout: 30_000 });
    const soakCards = await player3.page.evaluate(() => game.messages.size);
    await setNewestChatField(player3.page, 'sr-soak-body', 5);
    await setNewestChatField(player3.page, 'sr-soak-cp', 0);
    await clickNewestChatButton(player3.page, '.sr-soak-roll-btn');
    await expect.poll(() => player3.page.evaluate(() => game.messages.size), { timeout: 25_000 }).toBeGreaterThan(soakCards);
    await player3.page.waitForTimeout(1500);
    expect((await ledger(janitor.page, combatId)).log.length, 'the soak charges the shooter nothing').toBe(afterShot);
    expect(await markLedger(janitor.page, combatId, MARK), 'and the soaker nothing').toBe(0);
  });

  test('reloading: a clip swap is two Simples (and ↺ has a snapshot), loose rounds a Complex each, an arrow one Simple (TODO 48/152)',
    async ({ player2, janitor }) => {
    await expect.poll(() => janitor.page.evaluate(id => game.combats.get(id)?.combatant?.name, combatId),
      { timeout: 20_000 }).toBe(SHOOTER);
    const SYS = 'The2ndChumming3e';
    const trackWas = await janitor.page.evaluate(s => game.settings.get(s, 'trackAmmo'), SYS);
    await janitor.page.evaluate(s => game.settings.set(s, 'trackAmmo', true), SYS);
    try {
      // The bow comes from the shipped pack, so its mechanism is what the packs store.
      await janitor.page.evaluate(async n => {
        const p = game.packs.get('The2ndChumming3e.sr3e-sr3-projectiles');
        const e = (await p.getIndex()).find(x => x.name === 'Standard Bow');
        const o = (await p.getDocument(e._id)).toObject(); delete o._id;
        const a = game.actors.getName(n);
        const [bow] = await a.createEmbeddedDocuments('Item', [o]);
        await bow.update({ 'system.ready': true, 'system.loadedRounds': 0 });
        await a.items.getName('Pistol A').update({ 'system.loadedRounds': 5 });
        await a.items.getName('Pistol SA').update({ 'system.loadedRounds': 5 });
      }, SHOOTER);

      const reload = async (weapon, ammo, want = null) => {
        await fireAndForget(player2.page, `
          await game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName(${JSON.stringify(weapon)}).reload();
        `);
        const d = dlg(player2.page, new RegExp(`${weapon} — Reload`));
        await d.waitFor({ state: 'visible', timeout: 20_000 });
        const id = await player2.page.evaluate(({ a, n }) => game.actors.getName(a).items.getName(n).id, { a: SHOOTER, n: ammo });
        await d.locator('#reload-select').selectOption(id);
        if (want != null) await d.locator('#reload-rounds').fill(String(want));
        await d.getByRole('button', { name: /^reload$/i }).click();
      };

      // ── Clip swap → Remove Clip + Insert Clip, both Simples ─────────────────────
      await reload('Pistol A', 'Test Clips');
      await expect.poll(async () => (await ledger(janitor.page, combatId)).simple, { timeout: 25_000 }).toBe(2);
      expect((await ledger(janitor.page, combatId)).log.map(e => e.action)).toEqual(['removeClip', 'insertClip']);
      expect((await item(player2.page, SHOOTER, 'Pistol A')).loadedRounds).toBe(15);

      // TODO 152 after a clip swap: ↺ defaults to the last action and has a snapshot.
      await fireAndForget(janitor.page, `
        const c = game.combats.get(${JSON.stringify(combatId)});
        await game.sr3e.SR3EActionLedger.openUndo(c.combatant);
      `);
      const undo = dlg(janitor.page, /^Undo an action/);
      await undo.waitFor({ state: 'visible', timeout: 15_000 });
      await expect(undo).not.toContainText(/No snapshot/);
      await expect(undo).toContainText(/loadedRounds/);
      await undo.getByRole('button', { name: /cancel/i }).click();

      // ── Loose rounds: Quickness 6 a Complex — 7 rounds is two ──────────────────
      await freshPhase(janitor.page, player2.page);
      await reload('Pistol SA', 'Test Rounds', 7);
      await expect.poll(async () => (await ledger(janitor.page, combatId)).log.length, { timeout: 25_000 }).toBe(2);
      expect((await ledger(janitor.page, combatId)).log.map(e => e.action)).toEqual(['reloadFirearm', 'reloadFirearm']);
      expect((await item(player2.page, SHOOTER, 'Pistol SA')).loadedRounds).toBe(12);

      // ── Nocking an arrow: Ready Weapon, one Simple ──────────────────────────────
      await freshPhase(janitor.page, player2.page);
      await reload('Standard Bow', 'Test Arrows');
      await expect.poll(async () => (await ledger(janitor.page, combatId)).simple, { timeout: 25_000 }).toBe(1);
      expect((await ledger(janitor.page, combatId)).log.map(e => e.action)).toEqual(['readyWeapon']);

    } finally {
      await janitor.page.evaluate(({ s, v }) => game.settings.set(s, 'trackAmmo', v), { s: SYS, v: trackWas });
    }
  });

  // TODO 340 (found by this walk): with ammunition tracking OFF — this world's setting — reload() used to
  // return before it charged anything.
  test('a clip swap with ammunition tracking OFF still charges two Simples (TODO 340)',
    async ({ player2, janitor }) => {
    await expect.poll(() => janitor.page.evaluate(id => game.combats.get(id)?.combatant?.name, combatId),
      { timeout: 20_000 }).toBe(SHOOTER);
    const SYS = 'The2ndChumming3e';
    const trackWas = await janitor.page.evaluate(s => game.settings.get(s, 'trackAmmo'), SYS);
    await janitor.page.evaluate(s => game.settings.set(s, 'trackAmmo', false), SYS);
    try {
      await player2.page.evaluate(n => game.actors.getName(n).items.getName('Pistol A').update({ 'system.loadedRounds': 5 }), SHOOTER);
      await fireAndForget(player2.page, `
        await game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName('Pistol A').reload();
      `);
      const d = dlg(player2.page, /Pistol A — Reload/);
      await d.waitFor({ state: 'visible', timeout: 20_000 });
      const id = await player2.page.evaluate(n => game.actors.getName(n).items.getName('Test Clips').id, SHOOTER);
      await d.locator('#reload-select').selectOption(id);
      await d.getByRole('button', { name: /^reload$/i }).click();
      await expect.poll(async () => (await item(player2.page, SHOOTER, 'Pistol A')).loadedRounds, { timeout: 15_000 }).toBe(15);
      await expect.poll(async () => (await ledger(janitor.page, combatId)).simple, { timeout: 10_000 }).toBe(2);
    } finally {
      await janitor.page.evaluate(({ s, v }) => game.settings.set(s, 'trackAmmo', v), { s: SYS, v: trackWas });
    }
  });

  test('Quick Draw: a success\'s 🎯 Fire shoots without a second charge; a failure offers no Fire (TODO 47)',
    async ({ player2, player3, janitor }) => {
    await expect.poll(() => janitor.page.evaluate(id => game.combats.get(id)?.combatant?.name, combatId),
      { timeout: 20_000 }).toBe(SHOOTER);
    const force = faces => player2.page.evaluate(f => {
      window.__sr3eForced = [...f];
      if (!window.__sr3eRandom) {
        window.__sr3eRandom = Math.random;
        Math.random = function () {
          if (window.__sr3eForced?.length && (new Error().stack ?? '').includes('_rollWave')) return (window.__sr3eForced.shift() - 1) / 6 + 0.01;
          return window.__sr3eRandom.call(Math);
        };
      }
    }, faces);
    const unforce = () => player2.page.evaluate(() => {
      if (window.__sr3eRandom) { Math.random = window.__sr3eRandom; delete window.__sr3eRandom; }
      delete window.__sr3eForced;
    }).catch(() => {});
    const quickDraw = async () => {
      await player2.page.evaluate(() => game.actors.getName('__TEST Ledger Shooter').items.getName('Pistol Holstered').update({ 'system.ready': false }));
      await fireAndForget(player2.page, `
        await game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName('Pistol Holstered').rollWeapon();
      `);
      const qd = dlg(player2.page, /is not ready/i);
      await qd.waitFor({ state: 'visible', timeout: 20_000 });
      await qd.getByRole('button', { name: /quick draw/i }).click();
    };
    try {
      // ── Every die a 5 → drawn; 🎯 Fire attacks, and the ledger keeps ONE action ──
      const reaction = await player2.page.evaluate(() => game.actors.getName('__TEST Ledger Shooter').system.attributes.reaction.value);
      await force(Array(reaction).fill(5));
      await quickDraw();
      await player2.page.locator(`${CHAT_LOG} .sr-quickdraw-fire-btn`).last().waitFor({ timeout: 30_000 });
      await unforce();
      expect((await ledger(janitor.page, combatId)).log.map(e => e.action)).toEqual(['quickDraw']);
      expect((await item(player2.page, SHOOTER, 'Pistol Holstered')).ready).toBe(true);
      const rounds = (await item(player2.page, SHOOTER, 'Pistol Holstered')).loadedRounds;
      await clickNewestChatButton(player2.page, '.sr-quickdraw-fire-btn');
      await selectTarget(player2.page, MARK);
      const fm = player2.page.locator('.application.dialog').filter({ has: player2.page.locator('input[name="sr-fire-mode"]') }).first();
      const w = dlg(janitor.page, /^GM — /);
      if (await Promise.race([fm.waitFor({ state: 'visible', timeout: 30_000 }).then(() => 1), w.waitFor({ state: 'visible', timeout: 30_000 }).then(() => 0)]))
        await confirmOneGun(fm);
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
      await expect.poll(async () => (await item(player2.page, SHOOTER, 'Pistol Holstered')).loadedRounds, { timeout: 25_000 }).toBe(rounds - 1);
      await player2.page.waitForTimeout(1500);
      expect((await ledger(janitor.page, combatId)).log.map(e => e.action), 'the drawn shot is the same Simple Action').toEqual(['quickDraw']);

      // ── Every die a 1 → fumbled: no Fire button, still holstered ────────────────
      await freshPhase(janitor.page, player2.page);
      const before = await player2.page.evaluate(() => game.messages.size);
      await force(Array(reaction).fill(1));
      await quickDraw();
      await expect.poll(() => player2.page.evaluate(() => game.messages.contents.findLast(m => /Quick Draw Pistol Holstered<\/div>/.test(m.content))?.content ?? ''),
        { timeout: 30_000 }).toMatch(/cannot be fired this Combat Phase/);
      expect(await player2.page.evaluate(n => game.messages.contents.slice(n).some(m => m.content.includes('sr-quickdraw-fire-btn')), before)).toBe(false);
      expect((await item(player2.page, SHOOTER, 'Pistol Holstered')).ready).toBe(false);
    } finally { await unforce(); }
  });

  test('a worn gyro takes the second SA shot\'s recoil, and the card says so (TODO 18)',
    async ({ player2, player3, janitor }) => {
    const ctx = { atk: player2, def: player3, gm: janitor };
    await expect.poll(() => janitor.page.evaluate(id => game.combats.get(id)?.combatant?.name, combatId),
      { timeout: 20_000 }).toBe(SHOOTER);
    await janitor.page.evaluate(async n => {
      const doc = await game.packs.get('The2ndChumming3e.sr3e-sr3-gear').getDocument('1cd8f276561a6eda');
      const o = doc.toObject(); delete o._id;
      await game.actors.getName(n).createEmbeddedDocuments('Item', [o]);
    }, SHOOTER);
    await expect.poll(() => player2.page.evaluate(n => game.sr3e.SR3EActor.gyroRating(game.actors.getName(n)), SHOOTER)).toBe(5);
    // The breakdown is in the shooter's Weapon Roll Options dialog (and the GM window's base note).
    const first = await shoot(ctx, 'Pistol SA');
    expect(first, 'the first shot has no recoil to take').not.toMatch(/Gyro −/);
    const second = await shoot(ctx, 'Pistol SA');
    await expect.poll(async () => (await ledger(janitor.page, combatId)).simple, { timeout: 25_000 }).toBe(2);
    expect(second).toMatch(/Gyro −1 of recoil \(up to 5 off movement too\)/);
  });

  test('nothing arrives in hand: dragged-in weapons are put away; a cyber-implant weapon and a vehicle gun are not (TODO 135/136)',
    async ({ player2, janitor }) => {
    // Player2 drops the shipped pack entries onto a fresh character (the sheet's drop is core
    // ActorSheetV2's embedded create — the same `preCreateItem` the purchase flow's add goes through).
    const NEW = '__TEST Ledger Newbie';
    const n = await createTestActor(janitor.page, { name: NEW, ownerUserName: 'Player2', system: attrs, items: [], withToken: false });
    const v = await createTestActor(janitor.page, { name: '__TEST Ledger Van', type: 'vehicle', withToken: false });
    created.push(n.id, v.id);
    const got = await player2.page.evaluate(async ({ a }) => {
      const pick = async (pack, re) => {
        const p = game.packs.get(`The2ndChumming3e.${pack}`);
        const e = (await p.getIndex()).find(x => re.test(x.name));
        const o = (await p.getDocument(e._id)).toObject(); delete o._id; return o;
      };
      const act = game.actors.getName(a);
      await act.createEmbeddedDocuments('Item', [
        await pick('sr3e-sr3-firearms', /^Ares Predator$/),
        await pick('sr3e-sr3-melee', /^Katana$/),
        await pick('sr3e-sr3-projectiles', /grenade/i),
        { name: 'Test Spur', type: 'melee', system: { damage: '(STR)M', category: 'CYB' } },
      ]);
      return act.items.filter(i => ['firearm', 'melee', 'projectile', 'thrown'].includes(i.type))
        .map(i => ({ name: i.name, ready: game.sr3e.ReadyWeapon.isReady(i), raw: i.system.ready }));
    }, { a: NEW });
    expect(got.length).toBe(4);
    for (const g of got) {
      if (g.name === 'Test Spur') expect(g.ready, 'a cyber-implant weapon stays ready').toBe(true);
      else expect(g.ready, `${g.name} must arrive put away`).toBe(false);
    }
    const vehGun = await janitor.page.evaluate(async id => {
      const [w] = await game.actors.get(id).createEmbeddedDocuments('Item', [{ name: 'Test Mount', type: 'firearm',
        system: { damage: '6S', category: 'LMG', mode: 'FA' } }]);
      return w.system.ready;
    }, v.id);
    expect(vehGun, 'a vehicle\'s mounted gun is unaffected').not.toBe(false);
    await player2.page.evaluate(n => { const s = game.actors.getName(n).sheet; s._activeTab = 'weapons'; s.render(true); }, NEW);
    const sheet = player2.page.locator('.application.sheet').filter({ hasText: NEW }).first();
    await sheet.waitFor({ state: 'visible', timeout: 20_000 });
    await expect(sheet).toContainText(/In hand: 0 of 2 hands/);
    await player2.page.evaluate(n => game.actors.getName(n).sheet.close(), NEW);
  });
});
