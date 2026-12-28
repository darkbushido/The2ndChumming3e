/**
 * Gunfight details — range bands and one thrown knife (LIVE-CHECKS.md §55), an explosive round's misfire (§57), the
 * Roomsweeper's shotgun rules (§65), the integral Recoil Compensation box (§67) and Full Defense declaring once (§43).
 * SR3 pp.110-111, 115-119, 276-279.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ATK = '__TEST Shooter', DEF = '__TEST Target';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const flat = s => s.replace(/\s+/g, ' ').trim();
const pack = (page, name) => page.evaluate(async n => { for (const p of game.packs.filter(x => x.metadata.type === 'Item' && /sr3e-sr3/.test(x.collection))) {
  const e = (await p.getIndex()).find(i => i.name === n); if (e) { const o = (await p.getDocument(e._id)).toObject(); return { name: o.name, type: o.type, system: o.system }; } } return null; }, name);
/** The next faces the player's attack roll shows. */
const forceFaces = (page, faces) => page.evaluate(f => { window.__faces = [...f]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, faces);

test.describe('gunfight details', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [];
  const was = ['always', true, 1];   // the test world's own settings
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    player2.page.setDefaultTimeout(20_000); gm.setDefaultTimeout(20_000);
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    await gm.evaluate(async s => { await game.settings.set(s, 'gmApprovesTN', 'off'); await game.settings.set(s, 'trackAmmo', true); }, SYSTEM);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    await player2.page.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; }).catch(() => {});
    await closeDialogs(player2.page, player3.page, janitor.page);
    await janitor.page.evaluate(async ({ s, w }) => { await game.settings.set(s, 'gmApprovesTN', w[0]); await game.settings.set(s, 'trackAmmo', w[1]); await canvas.scene.update({ 'grid.distance': w[2] }); }, { s: SYSTEM, w: was });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });
  const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 2 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 3 } };
  const skill = (name, rating = 6) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'quickness' } });
  /** The shooter (Player2) one square from the target: a square's metres are the distance between them. */
  const make = async (gm, items, { skills = ['Pistols', 'Projectile Weapons', 'Throwing Weapons', 'Gunnery', 'Heavy Weapons', 'Launch Weapons'], rating = 6, target = {} } = {}) => {
    created.push((await createTestActor(gm, { name: ATK, ownerUserName: 'Player2', system: { attributes }, x: 1500, y: 1700, items: [...skills.map(s => skill(s, rating)), ...items.map(g => ({ ...g, system: { ...g.system, ready: true } }))] })).id);
    created.push((await createTestActor(gm, { name: DEF, type: 'npc', system: { attributes }, x: 1600, y: 1700, ...target })).id);
  };
  const metres = async (gm, page, d) => { await gm.evaluate(d => canvas.scene.update({ 'grid.distance': d }), d); for (const p of [gm, page]) await expect.poll(() => p.evaluate(() => canvas.ready && canvas.scene.grid.distance), { timeout: 20_000 }).toBe(d); await page.waitForTimeout(500); };
  /** Fire: through the target list (and a fire mode, if the gun asks) to the Weapon Roll Options window. */
  const aim = async (page, gun, { mode = null } = {}) => {
    await fireAndForget(page, `await game.actors.getName('${ATK}').items.getName(${JSON.stringify(gun)}).rollWeapon();`);
    await selectTarget(page, DEF).catch(async e => { throw new Error(`${gun}: ${await page.evaluate(() => JSON.stringify([[...document.querySelectorAll('.application.dialog')].map(d => d.innerText.slice(0, 400)), [...document.querySelectorAll('#notifications li')].map(d => d.innerText)]))} ${e.message.slice(0, 80)}`); });
    const fire = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first(), o = titled(page, /^Weapon Roll Options$/i);
    let asked = '';
    await expect.poll(async () => (await fire.isVisible()) || (await o.isVisible()), { timeout: 20_000 }).toBe(true);
    if (await fire.isVisible()) { asked = flat(await fire.innerText()); if (mode) await fire.locator(`input[name="sr-fire-mode"][value="${mode}"]`).check(); await fire.locator('footer button').first().click(); await o.waitFor({ state: 'visible' }); }
    return { o, asked, code: await o.locator('#sr-dmg, #sr-damage').first().inputValue(), text: flat(await o.innerText()), band: await o.locator('#sr-range option:checked').innerText().catch(() => '') };
  };
  const band = async (page, gun) => { const r = await aim(page, gun); await closeDialogs(page); return r.band.replace(/ .*/, ''); };

  test('a bow, a crossbow, a knife and an assault cannon at a measured range (SR3 pp.110-111)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const bow = await pack(gm, 'Standard Bow'), mcb = await pack(gm, 'Medium Crossbow'), hcb = await pack(gm, 'Heavy Crossbow'), knife = await pack(gm, 'Throwing Knife'), can = await pack(gm, 'Vigorous Assault Cannon');
    const loaded = { loadedRounds: 20, loadedAmmoType: 'regular' };
    await make(gm, [{ ...bow, system: { ...bow.system, ...loaded, strMin: 5 } }, { ...mcb, system: { ...mcb.system, ...loaded, strMin: 4 } }, { ...hcb, system: { ...hcb.system, ...loaded, strMin: 0 } }, { ...can, system: { ...can.system, ...loaded } }]);
    // One knife and the ten-pack, as a player's sheet gets them: created on the actor from the compendium's own data.
    const ten = await pack(gm, '10 Throwing Knifes');
    const got = await gm.evaluate(async ({ n, items }) => { const made = await game.actors.getName(n).createEmbeddedDocuments('Item', items); const one = made.find(i => i.name === 'Throwing Knife'); await one.update({ 'system.ready': true, 'system.readiedCount': 1 }); return [one, made.find(i => i !== one)].map(i => [i.system.quantity, i.system.cost]); }, { n: ATK, items: [knife, ten] });
    expect(got, 'one to throw, not none; ten at 20¥').toEqual([[1, 20], [10, 20]]);
    const at = async (d, want) => { await metres(gm, page, d); const got = {}; for (const g of Object.keys(want)) got[g] = await band(page, g); expect(got, `${d} m`).toEqual(want); };
    await at(3, { 'Standard Bow': 'Short', 'Throwing Knife': 'Medium' });
    await at(12, { 'Medium Crossbow': 'Short', 'Heavy Crossbow': 'Short' });
    await at(40, { 'Standard Bow': 'Medium', 'Medium Crossbow': 'Medium' });
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.attributes.strength.base': 9 }), ATK);
    await at(40, { 'Standard Bow': 'Medium' });
    await at(3, { 'Throwing Knife': 'Short' });
    await at(80, { 'Vigorous Assault Cannon': 'Short' });
    await at(250, { 'Vigorous Assault Cannon': 'Medium' });
  });

  test('every die a 1 with explosive rounds: the shooter resists their own gun (SR3 p.116)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page, P = 'Ares Predator';
    const gun = await pack(gm, P);
    await make(gm, [{ ...gun, system: { ...gun.system, loadedRounds: 10, loadedAmmoType: 'explosive' } }], { skills: ['Pistols'], rating: 1 });
    const shoot = async () => { await clearChatAll(gm); const { o } = await aim(page, P, { mode: 'SA' }); await forceFaces(page, Array(12).fill(1));
      await o.getByRole('button', { name: /confirm|roll/i }).first().click();
      await page.locator(`${CHAT_LOG} .message`, { hasText: /Successes: 0/ }).last().waitFor(); await page.waitForTimeout(1200); await page.evaluate(() => { window.__faces = []; }); };
    await shoot();
    await expect(page.locator(CHAT_LOG)).toContainText(/explosive round MISFIRES/);
    const b = page.locator(`${CHAT_LOG} .sr-soak-btn`).last();
    await expect(b).toHaveText(new RegExp(`${ATK}: Resist the misfire \\(9M, no Combat Pool\\)`));
    await b.evaluate(e => e.click());
    const soak = page.locator(`${CHAT_LOG} .message`, { hasText: /Explosive round misfired: no Combat Pool dice/ }).last();
    await soak.waitFor();
    expect(flat(await soak.innerText()), 'the shooter resists 9M').toMatch(/__TEST Shooter.*9M/);
    expect(await soak.locator('input[name*="pool" i], input[id*="pool" i], input[class*="pool" i]').count(), 'no Combat Pool to add').toBe(0);
    await closeDialogs(page);
    expect(await gm.evaluate(n => game.actors.getName(n).system.wounds.physical.value, ATK), 'nothing applied').toBe(0);
    await gm.evaluate(({ n, P }) => game.actors.getName(n).items.getName(P).update({ 'system.loadedAmmoType': 'regular' }), { n: ATK, P });
    await page.waitForTimeout(500);
    await shoot();
    expect(await page.locator(CHAT_LOG).innerText()).not.toMatch(/MISFIRE/i);
    expect(await page.locator(`${CHAT_LOG} .sr-soak-btn`).count()).toBe(0);
  });

  test('the Roomsweeper: shot by default, rounds or shot in the reload, and the Shotguns skill (SR3 pp.117, 277-278)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page, R = 'Rmngton Roomsweeper ShG';
    const gun = await pack(gm, R), box = (name, ammoType, gunClass) => ({ name, type: 'ammunition', system: { ammoType, gunClass, rounds: 20, loadMechanism: gun.system.loadMechanism ?? 'm' } });
    await make(gm, [gun, await pack(gm, 'Ares Predator'), box('Pistol Rounds', 'regular', 'HPist'), box('Shot Shells', 'shot', 'ShtG'), box('Rifle Rounds', 'regular', 'SpRf'), box('Pistol Gel', 'gel', 'HPist'), box('Pistol APDS', 'apds', 'HPist')], { skills: ['Pistols', 'Shotguns'] });
    await gm.evaluate(n => game.actors.getName(n).items.find(i => i.name === 'Shotguns').update({ 'system.rating': 3 }), ATK);
    const ticked = async name => { await page.evaluate(({ n, name }) => game.actors.getName(n).items.getName(name).sheet.render({ force: true }), { n: ATK, name }); await page.waitForTimeout(700); return page.evaluate(({ n, name }) => { const s = game.actors.getName(n).items.getName(name).sheet, r = s.element.querySelector('[name="system.shotgunRules"]')?.checked ?? null; s.close(); return r; }, { n: ATK, name }); };
    expect([await ticked(R), await ticked('Ares Predator')]).toEqual([true, false]);
    await metres(gm, page, 12);
    const state = () => page.evaluate(({ n, R }) => { const s = game.actors.getName(n).items.getName(R).system; return [s.loadedAmmoType, s.loadedRounds]; }, { n: ATK, R });
    const reload = async want => { await fireAndForget(page, `await game.actors.getName('${ATK}').items.getName('${R}').reload();`); const d = page.locator('.application.dialog').filter({ has: page.locator('#reload-select') }).last(); await d.waitFor({ state: 'visible' });
      const opts = await d.locator('#reload-select option').evaluateAll(l => l.map(o => [o.value, o.textContent])); await d.locator('#reload-select').selectOption(opts.find(o => o[1].includes(want))[0]);
      await d.locator('footer button, .form-footer button').first().click(); await d.waitFor({ state: 'hidden' }); return opts.map(o => o[1]).join('|'); };
    const offered = await reload('Shot Shells');
    expect(offered).toMatch(/Pistol Rounds/); expect(offered).toMatch(/Shot Shells/); expect(offered).not.toMatch(/Rifle|Gel|APDS/);
    await expect.poll(async () => (await state())[0]).toBe('shot');
    let r = await aim(page, R, { mode: 'SA' });
    expect(r.asked).toMatch(/2× uncompensated recoil in Burst Fire/); expect(r.asked).toMatch(/choke/i);
    expect(r.band, 'a heavy pistol at 12 m').toMatch(/^Medium/);
    expect(r.text, 'at 12 m the shot has spread twice').toMatch(/Shot spread −2/);
    expect(r.code, '9S less one Power a spread').toMatch(/^7S/);
    await closeDialogs(page);
    await reload('Pistol Rounds');
    await expect.poll(async () => (await state())[0]).toBe('regular');
    r = await aim(page, R, { mode: 'SA' });
    expect(r.asked).toMatch(/Slugs loaded — no spread/);
    expect(r.code).toMatch(/^9M/);
    await r.o.getByRole('button', { name: /confirm|roll/i }).first().click();
    const card = page.locator(`${CHAT_LOG} .message`, { hasText: /Successes:/ }).last(); await card.waitFor();
    expect(flat(await card.innerText()), 'the Shotguns 3, not the Pistols 6').toMatch(/Shotguns/);
    expect(flat(await card.innerText())).toMatch(/9M/);
  });

  test('the integral Recoil Compensation is its own box (SR3 pp.276-279)', async ({ janitor }) => {
    const gm = janitor.page;
    await make(gm, [await pack(gm, 'Heckler & Koch HK227'), await pack(gm, 'Ultimax MMG'), await pack(gm, 'Ares Predator')]);
    const read = name => gm.evaluate(async ({ n, name }) => { const s = game.actors.getName(n).items.getName(name).sheet; await s.render({ force: true }); await new Promise(r => setTimeout(r, 700)); const q = k => s.element.querySelector(`[name="system.${k}"]`)?.value ?? null; const o = [q('recoilMod'), q('recoilModIntegral')]; await s.close(); return o; }, { n: ATK, name });
    expect(await read('Heckler & Koch HK227')).toEqual(['2', '3']);
    expect((await read('Ultimax MMG'))[1]).toBe('6');
    expect((await read('Ares Predator'))[1]).toBe('');
  });

  test('Full Defense answers a shot by itself, once (TODO 221)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, P = 'Ares Predator';
    const gun = await pack(gm, P);
    await make(gm, [{ ...gun, system: { ...gun.system, loadedRounds: 10, loadedAmmoType: 'regular' } }], { rating: 12, target: { type: 'character', ownerUserName: 'Player3' } });
    await player3.page.evaluate(n => game.actors.getName(n).update({ 'system.fullDefense': true, 'system.fullDefensePool': 3 }), DEF);
    await metres(gm, page, 3);
    const { o } = await aim(page, P, { mode: 'SA' });
    await forceFaces(page, [5, 5, 5, 5, 4, 4, 2, 2, 2, 3, 3, 3]);
    await o.getByRole('button', { name: /confirm|roll/i }).first().click();
    const n = re => gm.evaluate(re => game.messages.filter(m => new RegExp(re).test(m.content.replace(/<[^>]+>/g, ' '))).length, re);
    await expect.poll(() => n('Full Defense \\(3 dice auto-committed\\)'), { timeout: 30_000 }).toBe(1);
    await gm.waitForTimeout(4000);
    expect(await n('Full Defense \\(3 dice auto-committed\\)')).toBe(1);
    expect(await n('dodges'), 'one dodge card').toBe(1);
    expect(await gm.evaluate(n => { const s = game.actors.getName(n).system; return [s.combatPoolSpent, s.fullDefense]; }, DEF)).toEqual([3, false]);
    expect(await gm.locator(`${CHAT_LOG} .sr-soak-btn`).count()).toBeLessThanOrEqual(1);
    const before = await gm.evaluate(() => game.messages.size), b = gm.locator(`${CHAT_LOG} .sr-dodge-declare-btn`).first();
    await b.evaluate(e => e.click());
    await gm.waitForTimeout(2500);
    expect(await gm.evaluate(() => game.messages.size), 'a second click posts nothing').toBe(before);
    expect(await gm.evaluate(n => game.actors.getName(n).system.combatPoolSpent, DEF)).toBe(3);
  });
});
