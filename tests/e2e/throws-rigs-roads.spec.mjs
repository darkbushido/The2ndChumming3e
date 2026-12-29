/**
 * Throws, a chase and a drive - LIVE-CHECKS.md §33 (a wounded thrower's TN, SR3 p.112), the ShtG switch (a gun fired with it unticked), a Smartgun moved onto a gun (p.281),
 * the VCR in the chase row and one Control Pool for gunnery, driving, Driver Points and a ram (pp.44, 143-149), the Sling Shot's bands (CC p.13), Automatic Token Rotation.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ATK = '__TEST Gunner', DEF = '__TEST Mark', CAR = '__TEST Road Car';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const st = v => ({ base: v, value: v });
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'quickness', category: 'Active' } });
const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 3 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 6 } };

test.describe('throws, rigs and roads', () => {
  test.describe.configure({ timeout: 120_000 });
  let created = [], gm, page, id = {}, was, marks = [];
  test.beforeEach(async ({ janitor, player2 }) => {
    gm = janitor.page; page = player2.page; for (const p of [gm, page]) p.setDefaultTimeout(10_000); await closeDialogs(page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = []; id = {}; marks = await gm.evaluate(() => canvas.scene.regions.map(r => r.id));
    was = await gm.evaluate(async s => { const w = [game.settings.get(s, 'gmApprovesTN'), game.settings.get(s, 'trackAmmo')]; await game.settings.set(s, 'gmApprovesTN', 'off'); await game.settings.set(s, 'trackAmmo', false); return w; }, SYSTEM);
  });
  test.afterEach(async () => {
    await gm.evaluate(had => canvas.scene.deleteEmbeddedDocuments('Region', canvas.scene.regions.filter(r => !had.includes(r.id)).map(r => r.id)), marks);   // the blast marker it left
    await dice(null); await closeDialogs(page, gm); await gm.evaluate(async ({ s, w }) => { await game.settings.set(s, 'gmApprovesTN', w[0]); await game.settings.set(s, 'trackAmmo', w[1]); }, { s: SYSTEM, w: was });
    if (created.length) await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const dice = face => Promise.all([gm, page].map(p => p.evaluate(f => { const A = game.sr3e.SR3EActor.prototype; globalThis.__trueWave ??= A._rollWave; A._rollWave = f ? function (...a) { const r = Math.random; Math.random = () => (f - 0.5) / 6; try { return globalThis.__trueWave.apply(this, a); } finally { Math.random = r; } } : globalThis.__trueWave; }, face)));
  const mk = async o => { const a = await createTestActor(gm, { withToken: false, ...o }); created.push(a.id); id[o.name] = a.id; return a.id; };
  const mark = (o = {}) => mk({ name: DEF, type: 'npc', withToken: true, x: 1700, y: 1700, system: { attributes }, ...o });
  /** Pack documents by pack suffix and name, as plain item data. */
  const pack = (packs, name) => gm.evaluate(async ({ packs, name }) => { for (const s of packs) { const p = game.packs.get(`The2ndChumming3e.${s}`), e = p && [...await p.getIndex()].find(i => i.name === name); if (e) { const o = (await p.getDocument(e._id)).toObject(); return { name: o.name, type: o.type, system: o.system }; } } throw new Error(`no ${name}`); }, { packs, name });
  const FA = ['sr3e-sr3-firearms', 'sr3e-cc-firearms'];
  const readied = g => ({ ...g, system: { ...g.system, loadedAmmoType: 'regular', loadedRounds: 30 } });
  const shooter = async (items, skills = ['Pistols', 'Submachine Guns', 'Assault Rifles', 'Heavy Weapons', 'Shotguns', 'Gunnery']) => { await mk({ name: ATK, ownerUserName: 'Player2', withToken: true, x: 1500, y: 1700, system: { attributes }, items: [...skills.map(s => sk(s, 6)), ...items] });
    await gm.evaluate(i => { const a = game.actors.get(i); return a.updateEmbeddedDocuments('Item', a.items.filter(x => x.type === 'firearm').map(x => ({ _id: x.id, 'system.ready': true }))); }, id[ATK]); await page.waitForFunction(i => game.actors.get(i)?.items.filter(x => x.type === 'firearm').every(x => x.system.ready), id[ATK]); };
  const fireDlg = () => page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first();
  const pull = async name => { await fireAndForget(page, `await game.actors.get('${id[ATK]}').items.find(i => i.name.startsWith(${JSON.stringify(name)})).rollWeapon();`); await selectTarget(page, DEF); const d = fireDlg(); await d.waitFor(); return d; };
  const text = async (p, re) => { const m = p.locator(`${CHAT_LOG} .message`, { hasText: re }).last(); await m.waitFor({ state: 'attached' }); return flat(await m.innerText()); };

  const closeMove = () => page.evaluate(() => { for (const w of document.querySelectorAll('.application.dialog')) if (/Movement this Combat Turn/.test(w.querySelector('.window-title')?.textContent ?? '')) w.querySelector('button[data-action="skip"]')?.click(); });

  test('a wounded thrower: the window has the wound once and the card rolls at that TN (SR3 pp.112, 118)', async () => {
    const wounded = { attributes, wounds: { physical: { value: 3 } } };
    await mk({ name: ATK, ownerUserName: 'Player2', withToken: true, x: 1500, y: 1700, system: wounded, items: [sk('Throwing Weapons', 6), { name: 'Test Grenade', type: 'thrown', system: { damage: '10S', isAoE: true, quantity: 5, blast: '-1/m' } }] }); await mark({ x: 1900 });
    const [mod, tok] = await gm.evaluate(async ({ i, d }) => { const a = game.actors.get(i); await a.items.getName('Test Grenade').update({ 'system.ready': true }); return [Math.abs(a.system.woundMod ?? 0), canvas.tokens.placeables.find(t => t.document.actorId === d).id]; }, { i: id[ATK], d: id[DEF] }); expect(mod, 'Moderate').toBe(2);
    await page.waitForFunction(i => game.actors.get(i)?.items.getName('Test Grenade')?.system.ready, id[ATK]);
    await page.evaluate(async t => { for (const w of foundry.applications.instances.values()) if (w.constructor.name === 'UserConfig') await w.close(); const c = canvas.tokens.get(t).center; await canvas.animatePan({ x: c.x, y: c.y, scale: 0.6, duration: 0 }); }, tok);
    await dice(5); await fireAndForget(page, `await game.actors.get('${id[ATK]}').items.getName('Test Grenade').rollWeapon();`); await page.waitForTimeout(1500);
    const at = await page.evaluate(t => canvas.clientCoordinatesFromCanvas(canvas.tokens.get(t).center), tok), d = box(page, /AoE Weapon Roll Options/i);
    for (let k = 0; k < 4 && !(await d.isVisible()); k++) { await closeMove(); await page.waitForTimeout(600); await page.mouse.move(at.x + 5, at.y + 5, { steps: 4 }); await page.mouse.move(at.x, at.y, { steps: 4 }); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(1500); }
    await d.waitFor(); const said = flat(await d.innerText()), note = await d.locator('#sr-range-note').innerText(), tn = Number(await d.locator('#sr-tn').inputValue()); console.log('ZTHROW', tn, note, said.slice(0, 500));
    const band = Number(note.match(/→ TN (\d+)/)[1]); expect(tn).toBe(band); expect(said.match(/[Ww]ound/g) ?? []).toHaveLength(1);
    const range = { Short: 4, Medium: 5, Long: 8, Extreme: 9 }[note.match(/Range: (\w+)/)[1]]; expect(tn, 'the range and one +2').toBe(range + 2);
    await press(d.getByRole('button', { name: /roll to throw/i })); const cp = box(page, /Combat Pool/i), done = page.locator(`${CHAT_LOG} .message`, { hasText: /Test Grenade/ });
    for (let k = 0; k < 60 && !(await done.count()); k++) { if (await cp.isVisible()) await press(cp.locator('footer button').first()).catch(() => {}); await page.waitForTimeout(250); }
    const c = await text(page, /Test Grenade/); console.log('ZCARD', c.slice(0, 500)); expect(c).toMatch(new RegExp(`TN ${tn}\\b`));
  });

  test('a shotgun with the flechette switch unticked still fires; a Sling Shot shows the shuriken\'s bands (CC p.13, SR3 p.111)', async () => {
    const shot = await gm.evaluate(async () => { for (const p of game.packs.filter(p => p.documentName === 'Item' && /firearms$/.test(p.collection))) { const e = [...await p.getIndex()].find(i => /^Remington 990/.test(i.name)); if (e) { const o = (await p.getDocument(e._id)).toObject(); return { name: o.name, type: o.type, system: o.system }; } } throw new Error('no shotgun'); });
    const thrown = await gm.evaluate(async () => { const out = []; for (const re of [/^Sling Shot/, /^Shuriken/]) { let hit; for (const p of game.packs.filter(p => p.documentName === 'Item')) { const e = [...await p.getIndex()].find(i => re.test(i.name)); if (e) { const o = (await p.getDocument(e._id)).toObject(); hit = { name: o.name, type: o.type, system: o.system }; break; } } out.push(hit); } return out; });
    shot.system.flechette = false; await shooter([readied(shot), ...thrown], ['Shotguns', 'Projectile Weapons', 'Throwing Weapons']); await mark({ x: 1700 }); await gm.evaluate(i => { const a = game.actors.get(i); return a.updateEmbeddedDocuments('Item', a.items.filter(x => ['projectile', 'thrown'].includes(x.type)).map(x => ({ _id: x.id, 'system.ready': true, 'system.quantity': 5 }))); }, id[ATK]);
    await dice(5); const f = await pull('Remington'); await press(f.locator('footer button').first()); const o = box(page, /Weapon Roll Options/); await o.waitFor(); console.log('ZSHTG', flat(await o.innerText()).slice(0, 400)); expect(await o.locator('#sr-range option').count()).toBe(4); await press(o.getByRole('button', { name: /confirm|roll/i }).first()); const c = await text(gm, /Remington/); console.log('ZSHTGCARD', c.slice(0, 400)); expect(c).toMatch(/\d+ dice/); await closeDialogs(page, gm);
    const seen = {}; const far = async m => { await gm.evaluate(async ({ d, x }) => { const t = canvas.tokens.placeables.find(t => t.document.actorId === d); await t.document.update({ x }, { animate: false }); }, { d: id[DEF], x: 1500 + m * 100 }); await page.waitForFunction(({ d, x }) => canvas.tokens.placeables.find(t => t.document.actorId === d)?.document.x === x, { d: id[DEF], x: 1500 + m * 100 }); };
    // Strength 3: Short to 3 m, Medium to 6, Long to 15, Extreme to 21.
    for (const [n, m, band] of [['Sling Shot', 2, '0'], ['Sling Shot', 5, '1'], ['Sling Shot', 10, '2'], ['Sling Shot', 18, '3'], ['Shuriken', 10, '2']]) { await far(m); await gm.evaluate(i => { const a = game.actors.get(i); return a.updateEmbeddedDocuments('Item', a.items.filter(x => ['projectile', 'thrown'].includes(x.type)).map(x => ({ _id: x.id, 'system.ready': true }))); }, id[ATK]); await clearChatAll(gm); await fireAndForget(page, `await game.actors.get('${id[ATK]}').items.find(i => i.name.startsWith('${n}')).rollWeapon();`); await selectTarget(page, DEF); const w = box(page, /Weapon Roll Options/); await w.waitFor(); seen[n] = { at: flat(await w.innerText()).match(/measured \d+m/)?.[0], bands: (await w.locator('#sr-range option').allInnerTexts()).map(flat), text: flat(await w.innerText()).slice(0, 500), on: await w.locator('#sr-range').inputValue() }; expect(seen[n].on, `${n} at ${m} m`).toBe(band); console.log('ZBAND', n, m, seen[n].at, seen[n].on); await press(w.getByRole('button', { name: /confirm|roll/i }).first()); seen[n].card = (await text(gm, new RegExp(n))).slice(0, 300); await closeDialogs(page, gm); }
    console.log('ZSLING', JSON.stringify(seen)); expect(seen['Sling Shot'].bands).toEqual(seen.Shuriken.bands); expect(seen['Sling Shot'].card).toMatch(/Projectile Weapons 6/); expect(seen.Shuriken.card).toMatch(/Throwing Weapons 6/);
  });

  test('a Smartgun system dragged from the inventory onto a gun ticks the fire window\'s Smartgun box (SR3 pp.116, 281)', async () => {
    const gun = await pack(FA, 'Uzi III'), smart = await gm.evaluate(async () => { for (const p of game.packs.filter(p => p.documentName === 'Item')) { const e = [...await p.getIndex()].find(i => /^Smartgun, internal/.test(i.name)); if (e) { const o = (await p.getDocument(e._id)).toObject(); return { name: 'Smartgun, external', type: o.type, system: { ...o.system, mount: 'Under' } }; } } throw new Error('no smartgun'); });
    gun.system.smartgun = false; gun.system.laserSight = false; gun.system.mode = 'SA/BF/FA'; await shooter([readied(gun), smart]); await mark(); const box0 = async () => { const d = await pull('Uzi'); await press(d.locator('input[name="sr-fire-mode"][value="FA"]')); const on = await d.locator('#fa-smartgun').isChecked(); await closeDialogs(page); return on; }; expect(await box0()).toBe(false);
    await page.evaluate(async i => { const a = game.actors.get(i); await a.sheet.render({ force: true }); const g = a.items.find(x => x.type === 'firearm'), m = a.items.find(x => /^Smartgun/.test(x.name)), r = a.sheet.element.querySelector(`.tab[data-tab="weapons"] [data-item-id="${g.id}"]`), dt = new DataTransfer(); dt.setData('text/plain', JSON.stringify(m.toDragData())); r.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); }, id[ATK]);
    const loose = () => page.evaluate(i => game.actors.get(i).items.filter(x => /^Smartgun/.test(x.name)).length, id[ATK]); for (let k = 0; k < 20 && await loose(); k++) { const q = page.locator('.application.dialog').last(); if (await q.isVisible()) { console.log('ZASK', flat(await q.innerText()).slice(0, 300)); await press(q.locator('footer button').first()); } await page.waitForTimeout(300); } expect(await loose(), 'moved, not copied').toBe(0);
    await page.evaluate(i => game.actors.get(i).sheet.close(), id[ATK]); expect(await box0(), 'ticked from the installed system').toBe(true);
  });

  test('a rig in a skull fills the chase row; gunnery, driving, Driver Points and a ram spend one Control Pool (SR3 pp.44, 143-149)', async () => {
    const CY = ['sr3e-sr3-cyberware', 'sr3e-mm-cyberware'], parts = [await pack(CY, 'Obvious Cyberskull'), await pack(CY, 'Vehicle Control Rig')]; parts[1].system.rating = 2; const laser = await gm.evaluate(async () => { const p = game.packs.find(x => /r3-vehicle-weapons$/.test(x.collection)), e = [...await p.getIndex()].find(x => /^Ares Firelance/.test(x.name)), o = (await p.getDocument(e._id)).toObject(); return { name: o.name, type: o.type, system: o.system }; });
    await mk({ name: ATK, ownerUserName: 'Player2', system: { attributes }, items: [sk('Car', 5), sk('Gunnery', 5), ...parts] }); await mark(); await mk({ name: CAR, type: 'vehicle', ownerUserName: 'Player2', withToken: true, x: 1300, y: 1700, system: { vehicleType: 'car', controlMode: 'vcr', driverActorId: id[ATK], attributes: { handling: st(4), speed: st(60), accel: st(6), body: st(3), armor: st(0), pilot: st(3), sensor: st(2) } }, items: [laser] });
    await page.evaluate(async i => { const a = game.actors.get(i), of = re => a.items.find(x => x.type === 'cyberware' && re.test(x.name)); await game.sr3e.SR3EItemMods.install(of(/Cyberskull/), of(/Control Rig/)); }, id[ATK]);
    const left = () => gm.evaluate(i => game.actors.get(i).system.derived.availableControlPool, id[ATK]), full = await gm.evaluate(i => game.actors.get(i).system.derived.controlPool, id[ATK]); expect(await gm.evaluate(i => game.actors.get(i).items.filter(x => /Control Rig/.test(x.name)).length, id[ATK])).toBe(0); expect(full).toBeGreaterThan(8); expect(await left()).toBe(full);
    // The chase window's own driver picker finds the rig.
    const pid = await gm.evaluate(async v => { const c = game.sr3e.SR3EVehicleChase.open(); c._participants.length = 0; c._addParticipant(); Object.assign(c._participants[0], { vehicleActorId: v, chaseVehicleType: 'car' }); await c.render({ force: true }); return c._participants[0].id; }, id[CAR]);
    await gm.locator(`#p-${pid}-driver`).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, id[ATK]); await expect(gm.locator(`#p-${pid}-vcr-rating`)).toHaveValue('2'); await expect(gm.locator(`#p-${pid}-vcr-active`)).toBeChecked(); await expect(gm.locator(`#p-${pid}-ctrl-lbl`)).toHaveText('Control Pool (max 5)');
    const log = []; await dice(2); await gm.locator(`#p-${pid}-control`).evaluate(e => { e.value = 2; }); await press(gm.locator(`#p-${pid}-roll-driver`)); await expect.poll(left, 'Driver Points').toBe(full - 2); log.push(await left()); await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance.close());
    await fireAndForget(page, `const { SR3EVehicleSheet } = await import('/systems/The2ndChumming3e/scripts/sheets/SR3EVehicleSheet.js'); await SR3EVehicleSheet.runDrivingTest(game.actors.get('${id[CAR]}'));`); const d = box(page, /Driving Test/); await d.waitFor(); console.log('ZDRIVE', flat(await d.innerText()).slice(0, 400)); expect(flat(await d.innerText())).toMatch(new RegExp(`Control Pool ${full - 2} of ${full} left`));
    await d.locator('#drv-rigger').selectOption('-2'); await press(d.locator('footer button').first()); await expect.poll(left, 'the Driving Test').toBeLessThan(full - 2); log.push(await left());
    const before = await left(); await fireAndForget(page, `await game.actors.get('${id[CAR]}').items.contents[0].rollVehicleWeapon();`); await selectTarget(page, DEF); const w = box(page, /Attack Options/); await w.waitFor(); const max = Number(await w.locator('#vw-fc').getAttribute('max')); expect(max).toBe(Math.min(5, before)); if (before > 1) { await w.locator('#vw-fc').fill('1'); await press(w.locator('footer button').first()); await expect.poll(left, 'gunnery').toBe(before - 1); } log.push(await left());
    // A ram's soak button: Body 3 and all the dice still wished for, cut to what is left.
    const rest = await left(); await clearChatAll(gm); await page.evaluate(() => ui.notifications.clear()); await fireAndForget(page, `const b = document.createElement('button'); b.dataset.payload = JSON.stringify({ vehicleActorId: '${id[CAR]}', driverActorId: '${id[ATK]}', vehicleName: '${CAR}', soakPool: 3 + 9, power: 4, level: 'M' }); await game.sr3e.SR3EActor.handleRamVehicleSoak(b);`);
    const c = await text(page, /Vehicle Soak/); console.log('ZRAM', full, log, rest, c.slice(0, 300)); await expect.poll(left, 'the ram').toBe(0); expect(c).toMatch(new RegExp(`${3 + rest} dice`));
  });

  test('with Automatic Token Rotation on, a car leads with its front in all four directions (Foundry core)', async () => {
    const KEY = 'tokenAutoRotate', on = await gm.evaluate(k => game.settings.get('core', k), KEY); await gm.evaluate(k => game.settings.set('core', k, true), KEY);
    try {
      await mk({ name: CAR, type: 'vehicle', withToken: true, x: 1500, y: 1700, system: { vehicleType: 'car', attributes: { handling: st(4), speed: st(60), accel: st(6), body: st(3), armor: st(0) } } }); const r = {};
      for (const [k, dx, dy] of [['down', 0, 1], ['right', 1, 0], ['up', 0, -1], ['left', -1, 0]]) { r[k] = await gm.evaluate(async ({ i, dx, dy }) => { const t = canvas.tokens.placeables.find(p => p.document.actorId === i); t.control({ releaseOthers: true }); await canvas.tokens.moveMany({ dx, dy, rotate: false }); await new Promise(r => setTimeout(r, 1200)); return { rot: ((t.document.rotation % 360) + 360) % 360, locked: t.document.lockRotation }; }, { i: id[CAR], dx, dy }); }
      console.log('ZROT', JSON.stringify(r)); expect(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.rot]))).toEqual({ down: 0, left: 90, up: 180, right: 270 }); expect(r.down.locked).toBe(false);
    } finally { await gm.evaluate(({ k, on }) => game.settings.set('core', k, on), { k: KEY, on }); }
  });
});
