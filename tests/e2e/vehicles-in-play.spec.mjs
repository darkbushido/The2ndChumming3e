/**
 * Vehicles at the table — LIVE-CHECKS.md §190 (their guns' recoil, SR3 p.153), §218 (the chase strip, pp.140-142), §51 (a pedestrian rammed in a chase, p.148),
 * §221 (a dizzy passenger), §226 (the right driving skill, pp.88-89), and Drone Comprehension (p.157). Player2 drives; the GM runs the chase.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const VENT = '__TEST Wheelman', FARE = '__TEST Fare', WALKER = '__TEST Walker', CAR = '__TEST Getaway', COP = '__TEST Cruiser', COP2 = '__TEST Cruiser Two', BIKE = '__TEST Bike', DRONE = '__TEST Drone';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const flat = s => s.replace(/\s+/g, ' ').trim();
const st = v => ({ base: v, value: v });
const stats = (o = {}) => ({ handling: st(3), handlingOffRoad: st(5), speed: st(120), accel: st(10), body: st(4), armor: st(0), sig: st(4), pilot: st(0), autonav: st(0), sensor: st(0), ...o });

test.describe('vehicles in play', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], id = {};
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page; for (const p of [gm, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, gm); await sweepTestActors(gm); await clearChatAll(gm); created = []; id = {};
    const attributes = { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 4 }, charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 4 } };
    const sk = (name, rating) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'reaction', category: 'Active' } });
    const mk = async o => { const a = await createTestActor(gm, o); created.push(a.id); id[o.name] = a.id; return a; };
    await mk({ name: VENT, ownerUserName: 'Player2', withToken: false, system: { attributes }, items: [sk('Bike', 4), sk('Card Games', 5), sk('Car B/R', 6)] });
    await mk({ name: FARE, type: 'npc', withToken: false, system: { attributes } });
    await mk({ name: WALKER, type: 'npc', x: 1700, y: 1700, system: { attributes } });
    for (const [name, vehicleType, driver, a, tok] of [[CAR, 'car', VENT, {}, true], [COP, 'car', FARE, {}, false], [COP2, 'car', FARE, {}, false], [BIKE, 'motorcycle', VENT, {}, false], [DRONE, 'drone', null, { pilot: st(4) }, false]])
      await mk({ name, type: 'vehicle', ownerUserName: 'Player2', withToken: tok, x: 1300, y: 1700, system: { vehicleType, driverActorId: driver ? id[driver] : '', attributes: stats(a) } });
  });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page; await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance?.close()).catch(() => {});
    for (const p of [gm, player2.page]) await p.evaluate(() => { if (window.__random) { Math.random = window.__random; delete window.__random; } }).catch(() => {});
    await closeDialogs(player2.page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const fives = page => page.evaluate(() => { window.__random = Math.random; Math.random = function () { return (new Error().stack ?? '').includes('_rollWave') ? 0.7 : window.__random.call(Math); }; });

  test('the driving skill is the vehicle\'s own; a drone understands with its Pilot Rating (SR3 pp.88-89, 157)', async ({ player2 }) => {
    const page = player2.page, V = '/systems/The2ndChumming3e/scripts/sheets/SR3EVehicleSheet.js';
    const run = (fn, name) => fireAndForget(page, `const { SR3EVehicleSheet } = await import('${V}'); await SR3EVehicleSheet.${fn}(game.actors.getName('${name}'));`);
    await run('runDrivingTest', BIKE); let d = titled(page, /Driving Test/); await d.waitFor(); let t = flat(await d.innerText()); console.log('BIKE', t.slice(0, 400)); expect(t).toMatch(/Bike 4/); await closeDialogs(page);
    await run('runDrivingTest', CAR); d = titled(page, /Defaulting/); await d.waitFor(); t = flat(await d.innerText()); console.log('CAR', t.slice(0, 400)); expect(t).toMatch(/has no vehicle skill/); await closeDialogs(page);
    await run('runDroneComprehension', DRONE); d = titled(page, /Drone Comprehension/); await d.waitFor(); await expect(d.locator('#dc-pool')).toHaveValue('4');
    await d.locator('#dc-secondary').check(); await expect(d.locator('#dc-tn-out')).toHaveText('6'); await d.getByRole('button', { name: /^roll/i }).click();
    const m = page.locator(`${CHAT_LOG} .message`, { hasText: /Drone Comprehension/ }).last(); await m.waitFor(); expect(flat(await m.innerText())).toMatch(/4 dice vs TN 6/);
  });

  test('the chase strip follows speed, distance and damage; a pedestrian rammed; a dizzy passenger (SR3 pp.140-148; SRComp p.25)', async ({ janitor }) => {
    const gm = janitor.page;
    await gm.evaluate(async f => { const { EdgesFlaws } = await import('/systems/The2ndChumming3e/scripts/data/edges-flaws.mjs'); const a = game.actors.getName(f); const i = await game.sr3e.SR3EEdgesFlaws.add(a, EdgesFlaws.entry('simsense-vertigo')); await i.update({ 'system.active': true }); }, FARE);
    await gm.evaluate(async ({ car, cop, cop2, vent, fare }) => { const c = game.sr3e.SR3EVehicleChase.open(); c._participants.length = 0; for (const [v, d] of [[car, vent], [cop, ''], [cop2, '']]) { c._addParticipant(); Object.assign(c._participants.at(-1), { vehicleActorId: v, driverActorId: d }); }
      c._participants[0].passengerActorIds = [fare]; await c.render({ force: true }); }, { car: id[CAR], cop: id[COP], cop2: id[COP2], vent: id[VENT], fare: id[FARE] });
    await gm.locator('#chase-strip').waitFor(); await gm.waitForTimeout(500);
    const pid = await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance._participants.map(p => p.id));
    const type = async (i, what, v) => { await gm.locator(`#p-${pid[i]}-${what}`).fill(String(v)); await gm.waitForTimeout(200); };
    const lane = async i => { const l = gm.locator(`#chase-strip .chase-strip-lane[data-pid="${pid[i]}"]`); return { text: flat(await l.locator('.chase-strip-info').innerText()), cls: await l.getAttribute('class'), gap: await l.locator('.chase-strip-gap').getAttribute('class').catch(() => ''), fill: await l.locator('.chase-strip-dmgbar i').evaluate(e => parseFloat(e.style.width)) }; };
    await gm.locator(`#p-${pid[0]}-quarry`).check(); await gm.waitForTimeout(500);
    for (const [i, s, d] of [[0, 120, 0], [1, 180, 300], [2, 60, 100]]) { await type(i, 'speed', s); if (i) await type(i, 'distance', d); }
    expect((await lane(1)).text).toMatch(/300 m behind · closing 50 m\/turn/); expect((await lane(2)).text).toMatch(/100 m behind · opening 50 m\/turn/);
    const chat = await gm.evaluate(() => game.messages.size); await type(2, 'speed', 120); expect((await lane(2)).text).toMatch(/holding/); expect(await gm.evaluate(() => game.messages.size), 'the strip posts nothing').toBe(chat);
    await gm.locator('#chase-next-turn').click(); await expect.poll(async () => (await lane(1)).text).toMatch(/250 m behind/); expect((await lane(2)).text).toMatch(/100 m behind/);
    await type(1, 'distance', 5); let l = await lane(1); expect(l.text).toMatch(/in ramming reach/); expect(l.gap).toMatch(/gap-ram/); await type(1, 'distance', 10); expect((await lane(1)).text).not.toMatch(/ramming reach/);
    const hurt = async (v, re) => { await gm.evaluate(async ({ n, v }) => { await game.actors.getName(n).update({ 'system.damage.value': v }); await game.sr3e.SR3EVehicleChase.instance.render(); }, { n: COP, v }); await gm.waitForTimeout(500); l = await lane(1); console.log('HURT', v, JSON.stringify(l)); expect(l.text).toMatch(re); return l; };
    const light = await hurt(1, /Light/i), serious = await hurt(6, /Serious/i); await hurt(9, /Serious/i); await hurt(10, /DESTROYED/); await hurt(6, /Serious/i);
    expect(await gm.evaluate(async n => { const v = game.actors.getName(n); await v.update({ 'system.attributes.body.base': 2, 'system.damage.value': 3 }); await game.sr3e.SR3EActor._applyDamageBoxes({ uuid: v.uuid, kind: 'vehicle', boxes: 6 }); return v.system.damage.value; }, COP2), 'Body 2, Moderate then Serious: nine boxes, not four').toBe(9); expect(serious.cls).not.toBe(light.cls); expect(serious.fill).toBeGreaterThan(light.fill);
    const [strip, first] = await Promise.all([gm.locator('#chase-strip').boundingBox(), gm.locator(`#p-${pid[0]}-vehicle`).boundingBox()]); expect(strip.y).toBeLessThan(first.y);

    const init = async () => { await clearChatAll(gm); await gm.locator(`#p-${pid[0]}-roll-init`).evaluate(e => e.click()); await expect.poll(() => gm.locator(`${CHAT_LOG} .chase-init-row`).count()).toBe(2); return gm.locator(`${CHAT_LOG} .chase-init-row`).allInnerTexts(); };
    let rows = (await init()).map(flat); console.log('INIT', JSON.stringify(rows)); expect(rows[0]).not.toMatch(/Vertigo/); expect(rows[1]).toMatch(/Simsense Vertigo/);
    await gm.evaluate(n => game.actors.getName(n).items.find(i => i.type === 'edgeflaw').update({ 'system.active': false }), FARE); rows = await init(); expect(rows.join()).not.toMatch(/Vertigo/);

    await clearChatAll(gm); await fives(gm); await gm.locator('#chase-action-ram').evaluate(e => e.click()); const d = titled(gm, /^Ramming/); await d.waitFor();
    await d.locator('#act-ped').selectOption({ label: WALKER }); expect(flat(await d.innerText())).toMatch(/house rule/i); await d.locator('#act-pool').fill('4'); await d.locator('#act-tn').fill('4'); await d.getByRole('button', { name: /^roll/i }).click();
    const card = gm.locator(`${CHAT_LOG} .message`, { hasText: WALKER }).last(); await card.waitFor(); await gm.waitForTimeout(800); const t = flat(await gm.locator(CHAT_LOG).innerText()); console.log('RAM', t.slice(0, 900)); expect(t).toMatch(/Walker/); expect(t).toMatch(/1[05][SM]|\d+[LMSD]/);
  });

  test('the rolls read a modded figure: soak, sensors, a drone\'s Initiative, the chase, a collision (TODO 337, §78b-c; R3R pp.131-137)', async ({ janitor }) => {
    const gm = janitor.page;
    await gm.evaluate(async ({ car, drone }) => {
      const get = async (name, rating) => { for (const p of game.packs.filter(x => /(r3|sr3)-vehicle-mods$/.test(x.collection))) { const e = (await p.getIndex()).find(i => i.name.startsWith(name)); if (e) { const o = (await p.getDocument(e._id)).toObject(); o.system.rating = rating; return { name: o.name, type: o.type, system: o.system }; } } throw new Error(name); };
      const c = game.actors.getName(car), d = game.actors.getName(drone);
      await c.update({ 'system.attributes.armor.base': 2, 'system.attributes.sensor.base': 2 }); await d.update({ 'system.attributes.pilot.base': 1 });
      await c.createEmbeddedDocuments('Item', [await get('Vehicle Armor', 6), await get('Sensors', 5), await get('Turbocharging', 2)]); await d.createEmbeddedDocuments('Item', [await get('Advanced Drone Pilot', 3)]);
    }, { car: CAR, drone: DRONE });
    // A 14S hit from the soak button: Armor 2 + 6 off the Power.
    await gm.evaluate(({ car, by }) => game.actors.getName(car)._postSoakCard({ targetActorId: game.actors.getName(car).id, attackerActorId: by, stagedPower: 14, stagedLevel: 'S', isStun: false, rawDamage: '14S' }), { car: CAR, by: id[WALKER] });
    const soak = gm.locator(`${CHAT_LOG} .message`, { hasText: CAR }).last(); await soak.waitFor(); const said = `${flat(await soak.innerText())} FIELDS ${(await soak.locator('input').evaluateAll(l => l.map(i => `${i.className}=${i.value}`))).join(' ')}`; console.log('SOAK', said.slice(0, 900)); expect(said).toMatch(/armou?r[^.]{0,40}\b8\b/i);

    await clearChatAll(gm); await fireAndForget(gm, `await game.actors.getName('${DRONE}').rollInitiative({});`); const ini = gm.locator(`${CHAT_LOG} .message`, { hasText: DRONE }).last(); await ini.waitFor(); const it = flat(await ini.innerText()); console.log('DRONEINIT', it.slice(0, 400)); expect(it).toMatch(/Pilot[^0-9]{0,12}3/i);
    await fireAndForget(gm, `const { SR3EDroneNetwork } = await import('/systems/The2ndChumming3e/scripts/SR3EDroneNetwork.js'); await SR3EDroneNetwork.sensorTest(game.actors.getName('${CAR}'), 'active');`);
    let d = titled(gm, /Active Sensor Test/); await d.waitFor(); expect(flat(await d.innerText())).toMatch(/ 5 dice/); await closeDialogs(gm);

    await gm.evaluate(async ({ car, cop, vent, fare }) => { const c = game.sr3e.SR3EVehicleChase.open(); c._participants.length = 0; for (const [v, dr] of [[cop, fare], [car, vent]]) { c._addParticipant(); Object.assign(c._participants.at(-1), { vehicleActorId: v, driverActorId: dr }); } await c.render({ force: true }); }, { car: id[CAR], cop: id[COP], vent: id[VENT], fare: id[FARE] });
    await gm.locator('#chase-action-relocate').waitFor(); const pid = await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance._participants.map(p => p.id));
    await gm.locator('#chase-action-relocate').evaluate(e => e.click()); d = titled(gm, /Relocating/); await d.waitFor();
    await d.locator('#act-participant').selectOption(pid[0]); await d.locator('#act-opponent').selectOption(pid[1]); await expect(d.locator('#act-tn'), 'Signature 4, less 2 for the turbocharger').toHaveValue('2');
    await d.locator('#act-participant').selectOption(pid[1]); await expect(d.locator('#act-pool'), 'its own Sensors 5').toHaveValue('5'); await closeDialogs(gm);
    await gm.locator('#chase-action-ram').evaluate(e => e.click()); d = titled(gm, /^Ramming/); await d.waitFor(); await d.locator('#act-participant').selectOption(pid[1]); await expect(d.locator('#act-ih'), 'Handling 3, +1 for the armour').toHaveText('4'); await closeDialogs(gm);
    expect(await gm.evaluate(async n => { const { SR3ECollision } = await import('/systems/The2ndChumming3e/scripts/SR3ECollision.js'); return SR3ECollision.context({ kind: 'barrier', how: 'accident', vehicle: game.actors.getName(n), speedMct: 60 }).accel; }, CAR), 'Acceleration 10 + 2').toBe(12);
  });

  test('a vehicle\'s gun: the turret halves, a second burst adds up, unlinked it doubles, a pintle and an adjuster; lasers do not ask (SR3 p.153; R3R pp.88, 137, 140)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(async n => { const v = game.actors.getName(n), get = async (packs, name) => { for (const p of game.packs.filter(x => packs.some(k => x.collection.endsWith(k)))) { const e = (await p.getIndex()).find(i => i.name.startsWith(name)); if (e) { const o = (await p.getDocument(e._id)).toObject(); return { name: o.name, type: o.type, system: o.system }; } } throw new Error(name); };
      const mods = ['r3-vehicle-mods', 'sr3-vehicle-mods'], guns = ['r3-vehicle-weapons', 'sr3-vehicle-weapons'];
      await v.createEmbeddedDocuments('Item', [await get(mods, 'Small Turret'), await get(mods, 'Pintle Mount'), await get(guns, 'Ares Vengeance Minigun'), await get(guns, 'Ares Firelance'), await get(guns, 'Water Cannon'), await get(guns, 'Ares Vaporizer')]); }, CAR);
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.controlMode': '', 'system.attributes.pilot.base': 6 }), CAR);
    const mount = m => gm.evaluate(({ n, m }) => { const v = game.actors.getName(n); return v.items.find(i => i.name.startsWith('Ares Vengeance')).update({ 'system.mountId': m ? v.items.find(i => i.name.startsWith(m)).id : '' }); }, { n: CAR, m });
    const fired = () => gm.evaluate(n => game.actors.getName(n).system.roundsFiredThisPhase ?? 0, CAR);
    const pull = async gun => { await page.waitForTimeout(600); await fireAndForget(page, `const w = game.actors.getName('${CAR}').items.find(i => i.name.startsWith('${gun}')); await w.rollVehicleWeapon();`); await selectTarget(page, WALKER);
      const mode = titled(page, /Fire Mode & Recoil/), opts = titled(page, /Attack Options/); await expect.poll(async () => (await mode.isVisible()) || (await opts.isVisible()), { timeout: 20_000 }).toBe(true); return { mode, opts, asked: await mode.isVisible() }; };
    await mount('Small Turret'); let { mode, opts, asked } = await pull('Ares Vengeance'); expect(asked).toBe(true); let t = flat(await mode.innerText()); console.log('TURRET', t.slice(0, 400)); expect(t).toMatch(/recoil halved before compensation, no heavy-weapon doubling/); expect(t).not.toMatch(/Heavy weapon: 2×/);
    const out = () => mode.locator('#vfm-out').innerText(); await mode.locator('#vfm-mode').selectOption('FA'); expect(await out()).toMatch(/\+5 /); await mode.locator('#vfm-comp').fill('2'); expect(await out()).toMatch(/\+3 /);
    await mode.getByRole('button', { name: /^cancel/i }).click(); await page.waitForTimeout(700); expect(await opts.isVisible()).toBe(false); expect(await fired(), 'cancelled: nothing spent').toBe(0);

    ({ mode, opts } = await pull('Ares Vengeance')); await mode.locator('#vfm-mode').selectOption('FA'); await mode.getByRole('button', { name: /^fire/i }).click(); await opts.waitFor(); console.log('OPTS', flat(await opts.innerText()).slice(0, 400));
    const tn = Number(await opts.locator('#vw-sig').inputValue()); await opts.locator('footer button').first().click();
    const shot = page.locator(`${CHAT_LOG} .message`, { hasText: /Ares Vengeance Minigun/ }).last(); await shot.waitFor(); t = flat(await shot.innerText()); console.log('SHOT', tn, t.slice(0, 400)); expect(t).toMatch(/\(recoil \+5\)/); expect(t).toMatch(/\[19D\]/); await expect.poll(fired).toBe(10);
    ({ mode } = await pull('Ares Vengeance')); expect(flat(await mode.innerText())).toMatch(/already fired this phase/); await expect(mode.locator('#vfm-before')).toHaveValue('10'); await mode.locator('#vfm-mode').selectOption('FA'); expect(await out()).toMatch(/\+10 /); await mode.locator('#vfm-before').fill('0'); expect(await out()).toMatch(/\+5 /); await closeDialogs(page);
    expect(await gm.evaluate(async n => { const c = await Combat.create({ scene: canvas.scene.id }); try { await c.createEmbeddedDocuments('Combatant', [{ actorId: game.actors.getName(n).id }]); await c._resetRecoil(); } finally { await c.delete(); } return true; }, VENT)).toBe(true);
    await expect.poll(fired, 'a new phase for its driver clears the car').toBe(0);

    await mount(''); ({ mode } = await pull('Ares Vengeance')); expect(flat(await mode.innerText())).toMatch(/Heavy weapon: 2×/); await mode.locator('#vfm-mode').selectOption('FA'); expect(await out()).toMatch(/\+20 /); await closeDialogs(page);
    await mount('Pintle Mount'); ({ mode } = await pull('Ares Vengeance')); await expect(mode.locator('#vfm-comp')).toHaveValue('2'); expect(flat(await mode.innerText())).not.toMatch(/recoil halved/); await closeDialogs(page);
    await gm.evaluate(async n => { const v = game.actors.getName(n); for (const p of game.packs.filter(x => /vehicle-mods$/.test(x.collection))) { const e = (await p.getIndex()).find(i => /^Gunnery Recoil Adjuster/.test(i.name)); if (e) { const o = (await p.getDocument(e._id)).toObject(); o.system.rating = 2; await v.createEmbeddedDocuments('Item', [{ name: o.name, type: o.type, system: o.system }]); return; } } throw new Error('no adjuster'); }, CAR);
    ({ mode } = await pull('Ares Vengeance')); t = flat(await mode.innerText()); console.log('ADJ', t.slice(0, 500)); await expect(mode.locator('#vfm-comp')).toHaveValue('2'); expect(t).toMatch(/⚠[^⚠]*[Aa]djuster/); await closeDialogs(page);
    await mount('Small Turret'); ({ mode } = await pull('Ares Vengeance')); await expect(mode.locator('#vfm-comp')).toHaveValue('2'); expect(flat(await mode.innerText())).toMatch(/Adjuster/i); await closeDialogs(page);
    for (const g of ['Ares Firelance', 'Water Cannon', 'Ares Vaporizer']) { ({ asked } = await pull(g)); expect(asked, g).toBe(false); await closeDialogs(page); }
  });
});
