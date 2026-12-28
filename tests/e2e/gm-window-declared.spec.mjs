/**
 * What the GM's target number window says about a shot — LIVE-CHECKS.md §138 (TODO 373): declared movement, a perceiving magician's +2
 * and a laser sight that is out of reach or smothered (SR3 pp.107, 108, 112, 172, 260).
 */
import { test, expect } from './fixtures.mjs';
import { SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const SHOOTER = '__TEST Window Shooter', MARK = '__TEST Window Mark';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();

test.describe('the GM window: what was declared', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], combatId = null, gmWas = null;

  test.beforeEach(async ({ janitor }) => {
    const gm = janitor.page;
    await clearChatAll(gm); await sweepTestActors(gm);
    gmWas = await gm.evaluate(async sys => { const w = game.settings.get(sys, 'gmApprovesTN'); await game.settings.set(sys, 'gmApprovesTN', 'always'); return w; }, SYSTEM);
    const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 5 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 5 }, magic: { base: 6 } };
    const s = await createTestActor(gm, { name: SHOOTER, ownerUserName: 'Player2', system: { attributes, metatype: 'Dwarf', magicType: 'Full Magician' }, x: 1500, y: 2300, items: [
      { name: 'Rifles', type: 'skill', system: { rating: 5, linkedAttribute: 'quickness' } }, { name: 'Stealth', type: 'skill', system: { rating: 4, linkedAttribute: 'quickness' } },
      { name: 'Sorcery', type: 'skill', system: { rating: 5, linkedAttribute: 'willpower' } },
      { name: 'Test Rifle', type: 'firearm', system: { damage: '7S', category: 'SptR', mode: 'SA', ammunition: '15(c)', loadedAmmoType: 'regular', loadedRounds: 15, ready: true, laserSight: true } }] });
    const m = await createTestActor(gm, { name: MARK, ownerUserName: 'Player3', system: { attributes: { ...attributes, magic: { base: 0 } } }, items: [], x: 1600, y: 2300 });
    created = [s.id, m.id];
    combatId = await gm.evaluate(async ({ s, m }) => {
      const sceneId = game.scenes.active.id, a = game.actors.get(s.id);
      await a.items.getName('Test Rifle').update({ 'system.ready': true });
      const c = await Combat.create({ scene: sceneId, active: true });
      await c.createEmbeddedDocuments('Combatant', [{ actorId: s.id, tokenId: s.tokenId, sceneId, initiative: 9 }, { actorId: m.id, tokenId: m.tokenId, sceneId, initiative: 5 }]);
      await c.startCombat(); return c.id;
    }, { s, m });
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    await closeDialogs(player2.page, player3.page, janitor.page);
    await janitor.page.evaluate(async () => { const sc = game.scenes.active; if (sc.grid.distance !== 1) await sc.update({ 'grid.distance': 1 }); });
    await janitor.page.evaluate(async ({ sys, w, id }) => { await game.combats.get(id)?.delete(); await game.settings.set(sys, 'gmApprovesTN', w); }, { sys: SYSTEM, w: gmWas, id: combatId });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  const set = (page, n, changes) => page.evaluate(({ n, changes }) => game.actors.getName(n).update(changes), { n, changes });
  /** Fire up to the GM's window. */
  const shoot = async (player2, janitor) => {
    await fireAndForget(player2.page, `await game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName('Test Rifle').rollWeapon();`);
    await selectTarget(player2.page, MARK);
    const fm = player2.page.locator('.application.dialog').filter({ has: player2.page.locator('input[name="sr-fire-mode"]') }).first();
    const w = titled(janitor.page, /^GM — /);
    await expect(async () => {
      if (await fm.isVisible()) await fm.locator('footer button').first().click();
      expect(await w.isVisible()).toBe(true);
    }).toPass({ timeout: 30_000, intervals: [500] });
    return w;
  };
  const row = (w, key) => w.locator('.sr-gm-modrow', { has: w.page().locator(`.sr-gm-mod[data-key="${key}"]`) }).first();

  test('running and stationary arrive ticked, marked declared; the next turn clears them (SR3 p.108)', async ({ janitor, player2 }) => {
    const gm = janitor.page;
    const rates = await player2.page.evaluate(async n => { const s = game.actors.getName(n).sheet; await s.render({ force: true }); await new Promise(r => setTimeout(r, 300));
      return s.element.querySelector('.sr-movement .derived-value').textContent; }, SHOOTER);
    expect(rates, 'a dwarf runs at ×2').toMatch(/^6 \/ 12 m/);
    await set(player2.page, SHOOTER, { 'system.movementMode': 'run' });
    await set(gm, MARK, { 'system.movementMode': 'still' });
    const w = await shoot(player2, janitor);
    for (const k of ['atkRunning', 'targetStill']) {
      await expect(w.locator(`.sr-gm-mod[data-key="${k}"]`), k).toBeChecked();
      await expect(row(w, k)).toContainText('declared');
    }
    await expect(w.locator('.sr-gm-mod[data-key="atkRunningDiff"]')).not.toBeChecked();
    expect(await w.locator('#sr-gm-tn').inputValue(), '4 + 4 running − 1 stationary − 1 laser').toBe('6');
    await closeDialogs(gm, player2.page);
    const round = () => gm.evaluate(id => game.combats.get(id).round, combatId);
    for (let i = 0; i < 6 && await round() < 2; i++) { await gm.evaluate(id => game.combats.get(id).nextTurn(), combatId); await gm.waitForTimeout(500); }
    expect(await round()).toBe(2);
    await expect.poll(() => gm.evaluate(([a, b]) => [game.actors.getName(a).system.movementMode, game.actors.getName(b).system.movementMode], [SHOOTER, MARK]), { timeout: 15_000 }).toEqual(['', '']);
  });

  test('a laser sight past 50 m, or in heavy smoke, stays ticked with a warning (SR3 p.112)', async ({ janitor, player2 }) => {
    const gm = janitor.page;
    let w = await shoot(player2, janitor);
    const tick = w.locator('.sr-gm-mod[data-key="laserSight"]'), note = w.locator('.sr-gm-laser-note');
    await expect(tick).toBeChecked();
    await expect(note).toHaveText('');
    await w.locator('.sr-gm-vis-cond').selectOption('Heavy Smoke/Fog/Rain');
    await expect(note).toContainText('Heavy Smoke/Fog/Rain counteracts a laser sight');
    await expect(tick).toBeChecked();
    await closeDialogs(gm, player2.page);
    // The test scene is 23 m wide, so its squares count 10 m for this shot.
    await gm.evaluate(async ({ s, m }) => {
      const sc = game.scenes.active, t = n => sc.tokens.find(x => x.name === n);
      await sc.update({ 'grid.distance': 10 });
      await sc.updateEmbeddedDocuments('Token', [{ _id: t(s).id, x: 500, y: 500 }, { _id: t(m).id, x: 500, y: 1100 }], { animate: false, teleport: true });
    }, { s: SHOOTER, m: MARK });
    const page = player2.page;
    await expect.poll(() => page.evaluate(([s, m]) => { const c = n => canvas.tokens.placeables.find(t => t.name === n); return Math.round(game.sr3e.SR3EItem._measureDistance(c(s), c(m))); }, [SHOOTER, MARK]), { timeout: 30_000 }).toBe(60);   // the token glides there on this client
    await clearChatAll(gm);
    w = await shoot(player2, janitor);
    await expect(w.locator('.sr-gm-laser-note')).toContainText(/reaches only 50 m \(target at 60 m/);
    await expect(w.locator('.sr-gm-mod[data-key="laserSight"]')).toBeChecked();
  });

  test('perceiving astrally: a Simple Action, +2 on mundane tests, none on magic or for a born dual being (SR3 pp.107, 172, 260)', async ({ janitor, player2 }) => {
    const page = player2.page;
    const onSheet = async sel => { await page.evaluate(async ({ n, sel }) => { const s = game.actors.getName(n).sheet; s._activeTab = 'magic'; await s.render({ force: true });
      await new Promise(r => setTimeout(r, 300)); s.element.querySelector(sel).click(); }, { n: SHOOTER, sel }); };
    const ledger = () => janitor.page.evaluate(id => game.sr3e.SR3EActionLedger.ledgerOf(game.combats.get(id).combatant).log.map(e => e.action), combatId);
    const skillTN = async name => {
      await fireAndForget(page, `const s = game.actors.getName(${JSON.stringify(SHOOTER)}).sheet; await s.render({ force: true }); await new Promise(r => setTimeout(r, 300));
        const id = game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName(${JSON.stringify(name)}).id;
        s.element.querySelector('[data-action="rollSkill"][data-item-id="' + id + '"], [data-item-id="' + id + '"] [data-action="rollSkill"]').click();`);
      const box = page.locator('#sr-tn').last();
      await box.waitFor({ state: 'visible', timeout: 15_000 });
      const v = Number(await box.inputValue()); await closeDialogs(page); return v;
    };
    expect([await skillTN('Stealth'), await skillTN('Sorcery')]).toEqual([4, 4]);
    await onSheet('[data-action="setAstralMode"][data-mode="dual"]');
    await expect.poll(ledger, { timeout: 15_000 }).toEqual(['shiftPerception']);
    expect([await skillTN('Stealth'), await skillTN('Sorcery')], 'Stealth +2, Sorcery none').toEqual([6, 4]);
    let w = await shoot(player2, janitor);
    const plain = Number(await w.locator('#sr-gm-tn').inputValue());
    await closeDialogs(janitor.page, page);
    await onSheet('input[name="system.dualNatured"]');
    await expect.poll(() => page.evaluate(n => game.actors.getName(n).system.dualNatured, SHOOTER), { timeout: 15_000 }).toBe(true);
    expect(await skillTN('Stealth')).toBe(4);
    await clearChatAll(janitor.page);
    w = await shoot(player2, janitor);
    expect(plain - Number(await w.locator('#sr-gm-tn').inputValue()), 'the shot was +2').toBe(2);
  });
});
