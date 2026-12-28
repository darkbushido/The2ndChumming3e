/** Gyros — LIVE-CHECKS.md §197: the Cyberarm Gyromount (M&M pp.36-37), vehicle gyro-stabilization (R3 p.142), and a smartlinked shotgun (§40). Player2 fires, the GM sets the TN. */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const GUN = '__TEST Gyro Gunner', MARK = '__TEST Mark', CAR = '__TEST Gun Truck';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const flat = s => s.replace(/\s+/g, ' ').trim();
const st = v => ({ base: v, value: v });

test.describe('gyros', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page; for (const p of [gm, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 6 }, intelligence: { base: 5 }, willpower: { base: 5 } };
    const sk = n => ({ name: n, type: 'skill', system: { rating: 6, linkedAttribute: 'quickness', category: 'Combat skills' } });
    const gun = (name, category, o = {}) => ({ name, type: 'firearm', system: { category, damage: '8M', mode: 'SA', ammunition: '30(c)', ready: true, ...o } });
    for (const o of [
      { name: GUN, ownerUserName: 'Player2', x: 1400, y: 1700, system: { attributes }, items: [sk('Assault Rifles'), sk('Heavy Weapons'), sk('Shotguns'), gun('Test Rifle', 'AsRf'), gun('Test MMG', 'MMG'), gun('Test Shotgun', 'ShtG', { smartgun: true })] },
      { name: MARK, x: 1700, y: 1700, system: { attributes, combatPoolSpent: 20 } },
      { name: CAR, type: 'vehicle', ownerUserName: 'Player2', x: 1300, y: 1900, system: { vehicleType: 'car', attributes: { handling: st(4), handlingOffRoad: st(6), speed: st(100), accel: st(6), body: st(4), armor: st(0), sig: st(4), pilot: st(4), sensor: st(2) } } }]) created.push((await createTestActor(gm, o)).id);
    await gm.evaluate(n => { const a = game.actors.getName(n); return a.updateEmbeddedDocuments('Item', a.items.filter(i => i.type === 'firearm').map(i => ({ _id: i.id, 'system.ready': true, 'system.loadedRounds': 30 }))); }, GUN);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(player2.page, janitor.page); await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });
  /** A compendium entry by the start of its name. */
  const give = (gm, who, wants) => gm.evaluate(async ({ who, wants }) => { const out = [];
    for (const w of wants) { let hit = null; for (const p of game.packs.filter(x => x.metadata.type === 'Item')) { const e = [...await p.getIndex()].find(i => i.name.startsWith(w.name)); if (e) { hit = (await p.getDocument(e._id)).toObject(); break; } }
      if (!hit) throw new Error(`no ${w.name}`); delete hit._id; if (w.rating) hit.system.rating = w.rating; out.push(hit); }
    const made = await game.actors.getName(who).createEmbeddedDocuments('Item', out);   // not always in the order asked
    return wants.map(w => made.splice(made.findIndex(i => i.name.startsWith(w.name)), 1)[0].id); }, { who, wants });

  test('the Cyberarm Gyromount: in the arm, off recoil and movement, up to a light machine gun, never the harness\'s costs (M&M pp.36-37)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const costs = () => gm.evaluate(n => { const a = game.actors.getName(n), R = game.sr3e.SR3EActor; a.prepareDerivedData(); return { pool: a.system.derived.combatPool, armor: R.armorRatings(a).gyro, melee: R.gyroMeleeTN(a), rating: R.gyroRating(a) }; }, GUN);
    const bare = await costs(); expect(bare.rating).toBe(0);
    /** Fire with `fired` rounds behind it this phase; stop at the GM's window and read it. */
    const pull = async (gun, fired = 1) => {
      await closeDialogs(page, gm); await gm.evaluate(({ n, f }) => game.actors.getName(n).update({ 'system.roundsFiredThisPhase': f }), { n: GUN, f: fired }); await page.waitForFunction(({ n, f }) => game.actors.getName(n).system.roundsFiredThisPhase === f, { n: GUN, f: fired });
      await fireAndForget(page, `await game.actors.getName('${GUN}').items.getName('${gun}').rollWeapon();`); await selectTarget(page, MARK);
      const w = titled(gm, /^GM — /), seen = [];
      await expect.poll(async () => { if (await w.isVisible()) return true; const d = page.locator('.application.dialog, dialog[open]').last();
        if (await d.count()) { seen.push(flat(await d.innerText().catch(() => ''))); await d.locator('button[data-action="confirm"], button[data-action="roll"], button.default, button[autofocus]').last().evaluate(e => e.click(), null, { timeout: 1500 }).catch(() => {}); } return false; }, { timeout: 40_000, intervals: [600] }).toBe(true);
      const box = w.locator('#sr-gm-gyro'), has = await box.count() > 0; return { w, box, has, left: has ? Number(await box.inputValue()) : 0, text: `${seen.join(' | ')} || ${flat(await w.innerText())}` };
    };

    const [arm] = await give(gm, GUN, [{ name: 'Obvious Cyberarm' }]), [loose] = await give(gm, GUN, [{ name: 'Cyberarm Gyromount' }]);
    let s = await pull('Test Rifle'); console.log('LOOSE', s.text.slice(-900)); expect(s.has).toBe(false); expect(s.text).toMatch(/works only while it is installed in a cyberarm/);
    await closeDialogs(page, gm);
    await gm.evaluate(async ({ n, arm, loose }) => { const { ItemMods } = await import('/systems/The2ndChumming3e/scripts/data/item-mods.mjs'); const a = game.actors.getName(n), host = a.items.get(arm), m = a.items.get(loose).toObject();
      await host.update({ 'system.installed': ItemMods.install(host.system.installed, m, () => foundry.utils.randomID()) }); await a.items.get(loose).delete(); }, { n: GUN, arm, loose });
    expect(await costs(), 'the arm brings none of the harness\'s costs').toEqual({ ...bare, rating: 3 });

    s = await pull('Test Rifle'); console.log('ARM', s.text.slice(-900)); expect(s.text).toMatch(/Gyro −1 of recoil \(up to [23] off movement too\)/); expect(s.left).toBe(3); expect(s.text).toMatch(/Gyro 3 — off movement/);
    const tn = Number(await s.w.locator('#sr-gm-tn').inputValue()); await s.w.locator('.sr-gm-mod[data-key="atkRunning"]').check(); await expect(s.w.locator('#sr-gm-tn'), 'running is +4, the gyro takes 3').toHaveValue(String(tn + 1));
    s = await pull('Test MMG'); console.log('MMG', s.text.slice(-700)); expect(s.has).toBe(false); expect(s.text).toMatch(/holds a weapon up to a light machine gun — not counted/);

    const [harness] = await give(gm, GUN, [{ name: 'Gyro Mount (Weapon)' }]); s = await pull('Test Rifle'); expect(s.left).toBe(5); expect(s.text).toMatch(/the higher counts \(5\)/);
    await gm.evaluate(({ n, h }) => game.actors.getName(n).items.get(h).delete(), { n: GUN, h: harness });
    await gm.evaluate(({ n, a, k }) => game.actors.getName(n).items.get(a).setFlag(k, 'stored', true), { n: GUN, a: arm, k: SYSTEM }); s = await pull('Test Rifle'); expect(s.has, 'the arm is in Storage').toBe(false);
  });

  test('a smartlinked shotgun: −1 with shot, −2 with slugs (TODO 57)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(n => game.actors.getName(n).createEmbeddedDocuments('Item', [{ name: 'Smartlink', type: 'cyberware', system: {} }]), GUN);
    for (const [ammo, want] of [['shot', { smartlink: false, smartlinkShot: true }], ['slug', { smartlink: true, smartlinkShot: false }]]) {
      await gm.evaluate(({ n, ammo }) => game.actors.getName(n).items.getName('Test Shotgun').update({ 'system.loadedAmmoType': ammo === 'shot' ? 'shot' : 'regular' }), { n: GUN, ammo });
      await closeDialogs(page, gm); await fireAndForget(page, `await game.actors.getName('${GUN}').items.getName('Test Shotgun').rollWeapon();`); await selectTarget(page, MARK);
      const w = titled(gm, /^GM — /); let said = '';
      await expect.poll(async () => { if (await w.isVisible()) return true; const d = page.locator('.application.dialog, dialog[open]').last(); if (await d.count()) { said += flat(await d.innerText().catch(() => '')) + ' | '; const sel = d.locator('select').filter({ has: page.locator('option', { hasText: /shot|slug/i }) }).first(); if (await sel.count()) said += await sel.evaluate(e => [...e.options].map(o => o.value).join());
        await d.locator('button[data-action="confirm"], button[data-action="roll"], button.default, button[autofocus]').last().evaluate(e => e.click(), null, { timeout: 1500 }).catch(() => {}); } return false; }, { timeout: 40_000, intervals: [600] }).toBe(true);
      const got = {}; for (const k of Object.keys(want)) got[k] = await w.locator(`.sr-gm-mod[data-key="${k}"]`).isChecked(); console.log('SHOTGUN', ammo, JSON.stringify(got), said.slice(0, 700)); expect(got, ammo).toEqual(want);
    }
  });

  test('vehicle gyro-stabilization: Handling over Body, the most is Body × 2, not with an adjuster, only on a turret (R3 p.142)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const [gyro, turret, pintle] = await give(gm, CAR, [{ name: 'Vehicle Gyro-Stabilization', rating: 4 }, { name: 'Small Turret (Vehicle)' }, { name: 'Pintle Mount' }]);
    const rate = r => gm.evaluate(({ n, g, r }) => game.actors.getName(n).items.get(g).update({ 'system.rating': r }), { n: CAR, g: gyro, r });
    const sheet = async () => { await gm.evaluate(async n => { const v = game.actors.getName(n); await v.sheet.render({ force: true }); }, CAR); await gm.waitForTimeout(700);
      return gm.evaluate(async n => { const { vehicleStat } = await import('/systems/The2ndChumming3e/scripts/data/vehicle-mods.mjs').catch(() => ({})); const v = game.actors.getName(n), e = v.sheet.element; return { on: vehicleStat?.(v, 'handling'), off: vehicleStat?.(v, 'handlingOffRoad'), text: e.textContent.replace(/\s+/g, ' ') + [...e.querySelectorAll('[title]')].map(x => x.title).join(' ') }; }, CAR); };
    let s = await sheet(); expect([s.on, s.off]).toEqual([4, 6]); expect(s.text).not.toMatch(/most is Body/);
    await rate(6); s = await sheet(); expect([s.on, s.off]).toEqual([6, 8]); expect(s.text).toMatch(/gyro-stabilization 6 over Body 4/);
    await rate(9); s = await sheet(); expect(s.text).toMatch(/the most is Body x 2 = 8/);
    const [adj] = await give(gm, CAR, [{ name: 'Gunnery Recoil Adjuster', rating: 1 }]); s = await sheet(); expect(s.text).toMatch(/not compatible with a gunnery recoil adjuster/);
    await gm.evaluate(({ n, a }) => game.actors.getName(n).items.get(a).delete(), { n: CAR, a: adj }); await rate(4);
    await gm.evaluate(n => game.actors.getName(n).createEmbeddedDocuments('Item', [{ name: 'Truck MMG', type: 'vehicleweapon', system: {} }]).catch(() => null), CAR);
    const types = await gm.evaluate(n => game.actors.getName(n).items.map(i => `${i.type}:${i.name}`), CAR); console.log('CARGO', types.join());
    const gun = (await give(gm, CAR, [{ name: 'Ares Vengeance Minigun' }]))[0];
    const pull = async m => { await closeDialogs(page); await gm.evaluate(({ n, g, m }) => game.actors.getName(n).items.get(g).update({ 'system.mountId': m }), { n: CAR, g: gun, m }); await page.waitForFunction(({ n, g, m }) => game.actors.getName(n).items.get(g).system.mountId === m, { n: CAR, g: gun, m });
      await fireAndForget(page, `await game.actors.getName('${CAR}').items.get('${gun}').rollVehicleWeapon();`); await selectTarget(page, MARK); const d = titled(page, /Fire Mode & Recoil/); await d.waitFor(); return { text: flat(await d.innerText()), comp: await d.locator('#vfm-comp').inputValue() }; };
    let d = await pull(turret); console.log('TURRET', d.text.slice(0, 700)); expect(d.comp).toBe('4'); expect(d.text).toMatch(/gyro-stabilisation 4/); expect(d.text).toMatch(/fixed mounts and turrets.*mechanical legs/);
    d = await pull(pintle); console.log('PINTLE', d.text.slice(0, 500)); expect(d.comp).toBe('2'); expect(d.text).toMatch(/only on a fixed mount or turret — not counted/); await closeDialogs(page);
    await gm.evaluate(({ n, g }) => game.actors.getName(n).items.get(g).delete(), { n: CAR, g: gyro }); await give(gm, CAR, [{ name: 'Bike Gyro-Stabilization Gear' }]);
    s = await sheet(); expect([s.on, s.off]).toEqual([4, 6]); d = await pull(turret); expect(d.comp).toBe('0'); expect(d.text).not.toMatch(/gyro-stabilisation \d/);
  });
});
