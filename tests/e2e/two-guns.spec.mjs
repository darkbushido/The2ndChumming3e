/**
 * Two guns in one action, across real clients — LIVE-CHECKS.md §40 (TODO 49) and §143 (TODO 375).
 *
 * Player2 fires, Player3 is shot at, the janitor (mcp-api) is the GM. Each shot is read off the GM's target number window
 * (the recoil and the second-firearm row) and the action ledger off the combatant flag.
 */
import { test, expect } from './fixtures.mjs';
import { MOD_EFFECTS } from '../../scripts/data/mod-effects.mjs';
import {
  fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, SYSTEM,
} from './foundry.mjs';

const SHOOTER = '__TEST Pair Shooter';
const MARK = '__TEST Pair Mark';

const gun = (name, extra = {}) => ({ name, type: 'firearm', system: { damage: '4M', category: 'HPist', mode: 'SA/BF', ammunition: '15(c)',
  concealability: 5, loadedAmmoType: 'regular', loadedRounds: 15, ready: true, ...extra } });

const dlg = (page, titleRe) => page.locator('.application.dialog, dialog[open]')
  .filter({ has: page.locator('.window-title', { hasText: titleRe }) }).first();

test.describe('two guns, one action (TODO 49 / 375)', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], combatId = null, books = null;

  const setBook = (page, on) => page.evaluate(async ({ sys, on }) => {
    const key = 'allowedBooks';
    const was = foundry.utils.deepClone(game.settings.get(sys, key));
    await game.settings.set(sys, key, { ...was, cc: on });
    return { key, was };
  }, { sys: SYSTEM, on });

  test.beforeEach(async ({ janitor }) => {
    await clearChatAll(janitor.page);
    await sweepTestActors(janitor.page);
    const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 6 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 5 } };
    const s = await createTestActor(janitor.page, { name: SHOOTER, ownerUserName: 'Player2', system: { attributes }, x: 1500, y: 2300,
      items: [{ name: 'Pistols', type: 'skill', system: { rating: 6, linkedAttribute: 'quickness' } }, gun('Gun L'), gun('Gun R')] });
    const m = await createTestActor(janitor.page, { name: MARK, ownerUserName: 'Player3', system: { attributes }, items: [], x: 1600, y: 2300 });
    created = [s.id, m.id];
    combatId = await janitor.page.evaluate(async ({ s, m }) => {
      const scene = game.scenes.active;
      // New weapons arrive put away (TODO 135).
      const a = game.actors.get(s.id);
      await a.updateEmbeddedDocuments('Item', a.items.filter(i => i.type === 'firearm').map(i => ({ _id: i.id, 'system.ready': true })));
      const c = await Combat.create({ scene: scene.id, active: true });
      await c.createEmbeddedDocuments('Combatant', [
        { actorId: s.id, tokenId: s.tokenId, sceneId: scene.id, initiative: 15 },
        { actorId: m.id, tokenId: m.tokenId, sceneId: scene.id, initiative: 9 },
      ]);
      await c.startCombat();
      return c.id;
    }, { s, m });
  });

  test.afterEach(async ({ janitor, player2, player3 }) => {
    await closeDialogs(player2.page, player3.page, janitor.page);
    await janitor.page.evaluate(async () => { const sc = game.scenes.active; if (sc.grid.distance !== 1) await sc.update({ 'grid.distance': 1 }); });
    await janitor.page.evaluate(id => game.combats.get(id)?.delete(), combatId).catch(() => {});
    if (books) await janitor.page.evaluate(({ sys, b }) => game.settings.set(sys, b.key, b.was), { sys: SYSTEM, b: books });
    books = null;
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
    await clearChatAll(janitor.page);
  });

  const gear = (page, changes) => page.evaluate(async ({ n, changes }) => {
    const a = game.actors.getName(n);
    await a.updateEmbeddedDocuments('Item', Object.entries(changes).map(([name, c]) => ({ _id: a.items.getName(name).id, ...c })));
    await a.update({ 'system.roundsFiredThisPhase': 0 });
  }, { n: SHOOTER, changes });

  const log = page => page.evaluate(id => game.sr3e.SR3EActionLedger.ledgerOf(game.combats.get(id).combatant).log
    .map(e => ({ action: e.action, label: e.what })), combatId);

  /** One gun's half of the action: its target, the GM's window (returned as read), the roll, no dodge. */
  async function resolveShot({ player2, player3, janitor }) {
    const w = dlg(janitor.page, /^GM — /);
    await w.waitFor({ state: 'visible', timeout: 30_000 });
    const seen = { text: (await w.innerText()).replace(/\s+/g, ' '), title: await w.locator('.window-title').innerText(),
      second: await w.locator('.sr-gm-mod[data-key="secondFirearm"]').isChecked(),
      row: (await w.locator('label', { has: w.page().locator('.sr-gm-mod[data-key="secondFirearm"]') }).first().innerText()).replace(/\s+/g, ' ') };
    await w.locator('#sr-gm-tn').fill('2');
    await w.getByRole('button', { name: /set target number/i }).click();
    const opts = dlg(player2.page, /Weapon Roll Options/i);
    await opts.waitFor({ state: 'visible', timeout: 30_000 });
    seen.range = await opts.locator('#sr-range option:checked').innerText();
    seen.opts = (await opts.innerText()).replace(/\s+/g, ' ');
    await opts.locator('#sr-pool').fill('0');
    await opts.getByRole('button', { name: /confirm|roll/i }).first().click();
    const decl = dlg(player3.page, /Declare Response/i);
    await decl.waitFor({ state: 'visible', timeout: 30_000 });
    await decl.locator('input[name="dodge-choice"][value="none"]').check();
    await decl.getByRole('button', { name: /^confirm$/i }).click();
    await expect(decl).toBeHidden({ timeout: 15_000 });
    return seen;
  }

  async function fire(ctx, { mode, other, both = true }) {
    const page = ctx.player2.page;
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName('Gun L').rollWeapon();`);
    await selectTarget(page, MARK);
    const fm = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first();
    await fm.waitFor({ state: 'visible', timeout: 20_000 });
    await fm.locator(`input[name="sr-fire-mode"][value="${mode}"]`).check();
    const seen = { ticked: await fm.locator('#sr-pair').isChecked(), modes: await fm.locator('#sr-pair-mode option').allInnerTexts() };
    if (both) { if (other) await fm.locator('#sr-pair-mode').selectOption(other); } else await fm.locator('#sr-pair').uncheck();
    await fm.locator('footer button').first().click();
    const shots = [await resolveShot(ctx)];
    if (both && seen.modes.length) { await selectTarget(page, MARK); shots.push(await resolveShot(ctx)); }
    return { ...seen, shots };
  }

  test('SA + SA is one Simple Action and two tests at +2; one gun alone is one of each', async ({ player2, player3, janitor }) => {
    const ctx = { player2, player3, janitor };
    books = await setBook(janitor.page, false);
    const r = await fire(ctx, { mode: 'SA', other: 'SA' });
    expect(r.ticked, 'Fire both arrives ticked').toBe(true);
    expect(r.modes, 'no full auto without the Cannon Companion').not.toContain('FA');
    expect(r.shots.map(s => s.second), 'second firearm pre-ticked on both').toEqual([true, true]);
    for (const s of r.shots) expect(s.row).toMatch(/\+2/);
    await expect.poll(async () => (await log(janitor.page)).length, { timeout: 15_000 }).toBe(1);
    expect((await log(janitor.page))[0].label).toMatch(/Gun L \(SA\) \+ Gun R \(SA\)/);

    const one = await fire(ctx, { mode: 'SA', both: false });
    expect(one.shots).toHaveLength(1);
    await expect.poll(async () => (await log(janitor.page)).length, { timeout: 15_000 }).toBe(2);
  });

  test('uncompensated recoil crosses over, also on a nearly empty clip (SR3 p.112, p.115)', async ({ player2, player3, janitor }) => {
    const ctx = { player2, player3, janitor };
    books = await setBook(janitor.page, false);
    const recoil = s => Number((`${s.text} ${s.opts}`.match(/Recoil \+(\d+)/i) ?? [])[1] ?? 0);
    let r = await fire(ctx, { mode: 'BF', other: 'BF' });
    expect(r.shots.map(recoil), 'own +3, the other\'s +3, on each gun').toEqual([6, 6]);

    const was = await janitor.page.evaluate(async sys => { const w = game.settings.get(sys, 'trackAmmo'); await game.settings.set(sys, 'trackAmmo', true); return w; }, SYSTEM);
    try {
      await gear(player2.page, { 'Gun L': { 'system.loadedRounds': 2 }, 'Gun R': { 'system.loadedRounds': 15 } });
      r = await fire(ctx, { mode: 'BF', other: 'BF' });
      expect(r.shots.map(recoil), 'the short first burst: +2 and +3, on each gun').toEqual([5, 5]);
      await gear(player2.page, { 'Gun L': { 'system.loadedRounds': 15 }, 'Gun R': { 'system.loadedRounds': 2 } });
      r = await fire(ctx, { mode: 'BF', other: 'BF' });
      expect(r.shots.map(recoil), 'the short second burst, the first gun\'s rounds counted once').toEqual([5, 5]);
    } finally { await janitor.page.evaluate(({ sys, w }) => game.settings.set(sys, 'trackAmmo', w), { sys: SYSTEM, w: was }); }
  });

  test('two full-auto guns: refused by the core rules, one Complex Action with the Cannon Companion (p.94)', async ({ player2, player3, janitor }) => {
    const ctx = { player2, player3, janitor };
    await gear(player2.page, { 'Gun L': { 'system.mode': 'SA/BF/FA' }, 'Gun R': { 'system.mode': 'SA/BF/FA' } });
    books = await setBook(janitor.page, false);
    let r = await fire(ctx, { mode: 'FA' });
    expect(r.modes, 'full auto cannot be paired').toEqual([]);
    expect(r.shots).toHaveLength(1);
    await setBook(janitor.page, true);
    await gear(player2.page, {});
    r = await fire(ctx, { mode: 'FA' });
    expect(r.modes).toEqual(['FA']);
    expect(r.shots).toHaveLength(2);
    await expect.poll(async () => (await log(janitor.page)).at(-1).label, { timeout: 15_000 }).toMatch(/Gun L \(FA\) \+ Gun R \(FA\)/);
    expect((await log(janitor.page)).at(-1).action).toMatch(/auto/i);
  });

  test('SA beside a full-auto gun offers no full auto; two guns withdraw the scope (CC p.94)', async ({ player2, player3, janitor }) => {
    const ctx = { player2, player3, janitor }, page = player2.page;
    books = await setBook(janitor.page, true);
    await gear(page, { 'Gun L': { 'system.mode': 'SA/BF/FA' }, 'Gun R': { 'system.mode': 'SA/BF/FA' } });
    await page.evaluate(({ n, eyes }) => game.actors.getName(n).createEmbeddedDocuments('Item', [eyes]), { n: SHOOTER,
      eyes: { name: 'Eyes, Vision Magnification, Electronic', type: 'cyberware', system: { rating: 1, modifiers: MOD_EFFECTS['cyberware|Eyes, Vision Magnification, Electronic'] } } });
    // Heavy pistol bands 5 / 20 / 40 / 60 m: the mark at Long.
    // The test scene is 23 m wide, so its squares count 10 m for this shot.
    await janitor.page.evaluate(async ({ s, m }) => {
      const sc = game.scenes.active, t = n => sc.tokens.find(x => x.name === n);
      await sc.update({ 'grid.distance': 10 });
      await sc.updateEmbeddedDocuments('Token', [{ _id: t(s).id, x: 500, y: 500 }, { _id: t(m).id, x: 500, y: 800 }], { animate: false, teleport: true });
    }, { s: SHOOTER, m: MARK });
    await expect.poll(() => page.evaluate(([s, m]) => { const c = n => canvas.tokens.placeables.find(t => t.name === n); return Math.round(game.sr3e.SR3EItem._measureDistance(c(s), c(m))); }, [SHOOTER, MARK]), { timeout: 30_000 }).toBe(30);   // the token glides there on this client
    const r = await fire(ctx, { mode: 'SA', other: 'SA' });
    expect(r.modes).toContain('BF');
    expect(r.modes, 'full auto pairs only with full auto').not.toContain('FA');
    expect(r.shots[0].range).toMatch(/^Long/);
    expect(r.shots[0].opts).toMatch(/no magnification with a gun in each hand/);
    const one = await fire(ctx, { mode: 'SA', both: false });
    expect(one.shots[0].range, 'one gun: a step nearer').toMatch(/^Medium/);
    expect(one.shots[0].opts).toMatch(/magnification 1/);
  });

  test('drawing two guns at once: one Quick Draw, two tests at TN 6 (p.107)', async ({ player2, janitor }) => {
    await gear(player2.page, { 'Gun L': { 'system.ready': false }, 'Gun R': { 'system.ready': false } });
    await fireAndForget(player2.page, `await game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName('Gun L').rollWeapon();`);
    const d = dlg(player2.page, /is not ready/i);
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    await d.locator('#sr-qd-both').check();
    await d.getByRole('button', { name: /quick draw/i }).click();
    await expect.poll(async () => (await log(janitor.page)).map(e => e.action), { timeout: 15_000 }).toEqual(['quickDraw']);
    const cards = () => player2.page.evaluate(() => game.messages.contents.map(m => m.content).filter(c => /successe?s? vs 6 —|success vs 6 —/.test(c)).length);
    await expect.poll(cards, { timeout: 20_000 }).toBe(2);
    const state = await player2.page.evaluate(n => {
      const a = game.actors.getName(n);
      return a.items.filter(i => i.type === 'firearm').map(g => {
        const c = game.messages.contents.find(m => m.content.includes(`Quick Draw ${g.name}</div>`) && /vs 6 —/.test(m.content))?.content ?? '';
        return { ready: g.system.ready, drawn: /drawn\. Fire it now/.test(c), button: /sr-quickdraw-fire-btn/.test(c) };
      });
    }, SHOOTER);
    for (const s of state) expect([s.ready, s.button], 'only a gun that cleared is in hand and may fire').toEqual([s.drawn, s.drawn]);
  });

  test('Ambidexterity trims the second-firearm modifier, the first gun first (CC p.96)', async ({ player2, player3, janitor }) => {
    test.slow();
    const ctx = { player2, player3, janitor };
    books = await setBook(janitor.page, true);
    const at = async n => {
      await janitor.page.evaluate(async ({ s, n, sys }) => {
        const { AmbidexterityMigration: M } = await import(`/systems/${sys}/scripts/data/ambidexterity-migration.mjs`);
        const a = game.actors.getName(s);
        await a.deleteEmbeddedDocuments('Item', a.items.filter(i => i.type === 'edgeflaw').map(i => i.id));
        await a.createEmbeddedDocuments('Item', [M.edgeData(n)]);      // the Edge is where the points live
      }, { s: SHOOTER, n, sys: SYSTEM });
      return (await fire(ctx, { mode: 'SA', other: 'SA' })).shots;
    };
    const mods = rows => rows.map(r => Number(r.match(/[+−-]?\d+/)[0].replace('−', '-')));
    const got = {};
    for (const n of [2, 4, 6, 8]) { const shots = await at(n); got[n] = mods(shots.map(s => s.row)); expect(shots[0].text, 'the GM is told why').toContain('Ambidexterity applied'); }
    expect(got).toEqual({ 2: [1, 2], 4: [1, 1], 6: [0, 1], 8: [0, 0] });
  });
});
