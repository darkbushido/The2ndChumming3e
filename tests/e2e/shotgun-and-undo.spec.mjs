/**
 * Shot, its choke and spread (SR3 p.117, TODO 57), the GM's ↺ on a second target (TODO 56.2) and on an action that broke an aim (TODO 341). LIVE-CHECKS.md §40, §125.
 * Player2 shoots, the GM answers. 100 pixels are 1 m on the test scene.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ATK = '__TEST Gunner', NEAR = '__TEST Fifteen', FAR = '__TEST Twenty', GUN = 'Test Shotgun';
const flat = s => s.replace(/\s+/g, ' ').trim();
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();

test.describe('shot, and the undo', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], combatId = null;
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 6 }, intelligence: { base: 6 }, willpower: { base: 5 } };
    const ammo = (name, ammoType) => ({ name, type: 'ammunition', system: { ammoType, loadMechanism: 'c', countedIn: 'reloads', reloads: 3, roundsPerReload: 10 } });
    const made = [];
    for (const o of [
      { name: ATK, ownerUserName: 'Player2', x: 200, y: 1700, system: { attributes }, items: [ammo('Shot clip', 'shot'), ammo('Slug clip', 'regular'), { name: 'Shotguns', type: 'skill', system: { rating: 6, linkedAttribute: 'quickness', category: 'Combat Skills' } },
        { name: 'Smartlink', type: 'cyberware', system: { essenceCost: 0.5 } },
        { name: GUN, type: 'firearm', system: { category: 'ShtG', damage: '6S', mode: 'SA', ammunition: '10(c)', ready: true } }] },
      { name: NEAR, type: 'npc', x: 1700, y: 1700, system: { attributes } }, { name: FAR, type: 'npc', x: 2200, y: 1700, system: { attributes } }]) made.push(await createTestActor(gm, o));
    created = made.map(m => m.id);
    combatId = await gm.evaluate(async l => { const scene = game.scenes.active, c = await Combat.create({ scene: scene.id, active: true });
      await c.createEmbeddedDocuments('Combatant', l.map((x, i) => ({ actorId: x.id, tokenId: x.tokenId, sceneId: scene.id, initiative: 25 - i * 9 }))); await c.startCombat(); return c.id; }, made);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page; await closeDialogs(player2.page, gm);
    if (combatId) await gm.evaluate(id => game.combats.get(id)?.delete(), combatId);
    combatId = null; await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  const load = async (page, name, type) => {
    await page.evaluate(({ n, g }) => game.actors.getName(n).items.getName(g).update({ 'system.loadedRounds': 0 }), { n: ATK, g: GUN });
    await fireAndForget(page, `await game.actors.getName('${ATK}').items.getName('${GUN}').reload();`);
    const r = page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('#reload-select') }).last(); await r.waitFor();
    await r.locator('#reload-select').evaluate((s, name) => { s.value = [...s.options].find(o => o.text.includes(name)).value; s.dispatchEvent(new Event('change', { bubbles: true })); }, name);
    await r.locator('button').filter({ hasText: /reload/i }).last().evaluate(e => e.click());
    await page.waitForFunction(({ n, g, type }) => { const s = game.actors.getName(n).items.getName(g).system; return s.loadedRounds === 10 && s.loadedAmmoType === type; }, { n: ATK, g: GUN, type });
  };
  const modes = async (page, who) => { await fireAndForget(page, `await game.actors.getName('${ATK}').items.getName('${GUN}').rollWeapon();`); await selectTarget(page, who);
    const fm = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first(); await fm.waitFor(); return fm; };
  /** The GM's window, read and set to `tn`; the shooter's window, read and rolled; and the dodge window, read and declined. */
  const through = async (page, gm, fm, tn = 2) => {
    await fm.locator('footer button').first().click();
    const w = titled(gm, /^GM — /); await w.waitFor({ timeout: 30_000 });
    const out = { gm: flat(await w.innerText()), ticks: await w.locator('.sr-gm-mod:checked').evaluateAll(l => l.map(x => x.dataset.key)) };
    await w.locator('#sr-gm-tn').fill(String(tn)); await w.getByRole('button', { name: /set target number/i }).click();
    const o = titled(page, /Weapon Roll Options/i); await o.waitFor(); out.opts = flat(await o.innerText()); out.fields = await o.locator('input').evaluateAll(l => l.map(x => `${x.id}=${x.value}`).join(' '));
    await o.locator('#sr-pool').fill('0').catch(() => {}); await o.getByRole('button', { name: /confirm|roll/i }).first().click();
    const say = titled(gm, /Declare Response/i); await say.waitFor({ timeout: 30_000 }); out.dodge = flat(await say.innerText()); out.dodgeFields = await say.locator('input, select').evaluateAll(l => l.map(x => `${x.id || x.name}=${x.value}`).join(' '));
    await say.locator('input[name="dodge-choice"][value="none"]').check(); await say.getByRole('button', { name: /^confirm$/i }).click();
    await page.waitForTimeout(1200); return out;
  };
  const phase = (page, k) => page.evaluate(({ n, k }) => foundry.utils.getProperty(game.actors.getName(n).system, k), { n: ATK, k });
  const undo = async gm => { await gm.evaluate(async () => { await ui.combat.render(true); }); await gm.locator('#combat .sr3e-act-undo').first().evaluate(e => e.click()); const u = titled(gm, /^Undo an action/); await u.waitFor(); return u; };

  test('shot at 15 and 20 m, the choke remembered, slugs, and a smartlink worth −1 (SR3 p.117)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await page.evaluate(({ n, g }) => game.actors.getName(n).items.getName(g).update({ 'system.smartgun': true, 'system.accessories': 'Smartgun' }), { n: ATK, g: GUN });
    await load(page, 'Shot clip', 'shot');
    let fm = await modes(page, NEAR); await expect(fm.locator('#sr-shot-choke')).toHaveValue('5');
    const a = await through(page, gm, fm); console.log('SHOT', JSON.stringify(a).slice(0, 2400));
    const said = `${a.gm} ${a.opts}`;
    expect(said).toMatch(/Shot spread −2 \(choke 5, 3 m wide/);
    expect(a.dodge).toMatch(/attacking you with 4S.*Dodge target number: 6 \(4 \+2 shot spread\)/);
    expect(a.ticks).toContain('smartlinkShot'); expect(a.ticks).not.toContain('smartlink');

    fm = await modes(page, NEAR); await fm.locator('#sr-shot-choke').fill('4'); await closeDialogs(page);
    fm = await modes(page, FAR); await fm.locator('#sr-shot-choke').fill('2');
    await page.evaluate(() => { window.__w = []; const w = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(String(m)); return w.call(this, m, ...r); }; });
    await fm.locator('footer button').first().click();
    await expect.poll(() => page.evaluate(() => window.__w.join('|'))).toMatch(/at choke 2 the shot has spread 9 times.*ineffective/);
    fm = await modes(page, NEAR); await expect(fm.locator('#sr-shot-choke'), 'remembered on the gun').toHaveValue('2'); await closeDialogs(page);

    await load(page, 'Slug clip', 'regular');
    fm = await modes(page, NEAR); expect(await fm.locator('#sr-shot-choke').count()).toBe(0); expect(flat(await fm.innerText())).toMatch(/Slugs loaded — no spread/);
    const b = await through(page, gm, fm); expect(`${b.gm} ${b.opts}`).not.toMatch(/Shot spread/); expect(b.ticks).toContain('smartlink');
  });

  test('the GM\'s ↺: the second target, and an aim a reload broke; a Complex ends the turn (SR3 pp.105, 107)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await load(page, 'Slug clip', 'regular');
    await gm.evaluate(id => { const c = game.combats.get(id).combatant; return c.unsetFlag('The2ndChumming3e', 'actions'); }, combatId);
    await through(page, gm, await modes(page, NEAR)); await through(page, gm, await modes(page, FAR));
    const targets = () => page.evaluate(n => game.actors.getName(n).system.targetsThisPhase?.targets?.length ?? 0, ATK);
    const two = await phase(page, 'targetsThisPhase'); console.log('TARGETS', JSON.stringify(two));
    let u = await undo(gm); const list = flat(await u.innerText()); console.log('UNDO', list.slice(0, 500));
    expect(list).toMatch(/targetsThisPhase: 2 targets shot at → 1 target shot at/);
    await u.locator('button[data-action="undo"]').click(); await u.waitFor({ state: 'hidden' }); await page.waitForTimeout(800);
    const fm = await modes(page, FAR); expect(flat(await fm.innerText())).toMatch(/Already shot at this phase: 1 target /); await closeDialogs(page);
    expect(typeof await targets()).toBe('number');

    // Aim, then reload: the aim goes; the ↺ of the reload offers it back.
    await gm.evaluate(id => game.combats.get(id).combatant.unsetFlag('The2ndChumming3e', 'actions'), combatId);
    await page.evaluate(({ n, g }) => { const a = game.actors.getName(n); a.sheet._activeTab = 'combat'; return a.sheet.render({ force: true }).then(() => a.sheet.element.querySelector(`[data-action="takeAim"][data-item-id="${a.items.getName(g).id}"]`).click()); }, { n: ATK, g: GUN });
    await expect.poll(() => phase(page, 'aim.points')).toBe(1);
    await load(page, 'Slug clip', 'regular'); await expect.poll(() => phase(page, 'aim.points'), 'gone').toBe(0);
    u = await undo(gm); const back = flat(await u.innerText()); console.log('UNDO-AIM', back.slice(0, 500)); expect(back).toMatch(/aim: .*→/);
    await u.locator('button[data-action="undo"]').click(); await expect.poll(() => phase(page, 'aim.points'), 'put back').toBe(1);

    // A Complex ends the turn.
    await gm.evaluate(id => game.combats.get(id).combatant.unsetFlag('The2ndChumming3e', 'actions'), combatId); await gm.evaluate(() => ui.combat.render(true)); await gm.waitForTimeout(500);
    const who = () => gm.evaluate(id => game.combats.get(id).combatant.name, combatId); expect(await who()).toBe(ATK);
    await gm.locator('#combat .sr3e-act-complex').first().evaluate(e => e.click()); await expect.poll(who).toBe(NEAR);
  });
});
