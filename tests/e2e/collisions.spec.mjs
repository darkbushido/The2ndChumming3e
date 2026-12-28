/**
 * 💥 Collision — a car and a pedestrian, another car, a barrier (LIVE-CHECKS.md §51). SR3 pp.124, 142-143, 147-148.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const CAR = '__TEST Sedan', VAN = '__TEST Van', DRIVER = '__TEST Wheelman', RIDER = '__TEST Rider', PED = '__TEST Walker';
const flat = s => s.replace(/\s+/g, ' ').trim();
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const forceFaces = (page, faces) => page.evaluate(f => { window.__faces = [...f]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, faces);
const card = (page, text) => page.locator(`${CHAT_LOG} .message`, { hasText: text }).last();
const press = loc => loc.evaluate(e => e.click());

test.describe('collisions', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page, player3.page]) p.setDefaultTimeout(20_000);
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 4 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 5 } };
    const make = async o => { const a = await createTestActor(gm, { system: { attributes }, ...o }); created.push(a.id); return a.id; };
    const driver = await make({ name: DRIVER, ownerUserName: 'Player2', withToken: false, items: [{ name: 'Car', type: 'skill', system: { rating: 5, linkedAttribute: 'reaction' } }] });
    const rider = await make({ name: RIDER, type: 'npc', withToken: false });
    await make({ name: PED, ownerUserName: 'Player3', x: 1500, y: 1700, items: [{ name: 'Test Vest', type: 'armor', system: { ballistic: 4, impact: 3 } }] });
    const st = v => ({ base: v, value: v });
    const car = (body, driverActorId = '', passengerActorIds = []) => ({ vehicleType: 'car', driverActorId, passengerActorIds, attributes: { handling: st(3), speed: st(200), accel: st(14), body: st(body), armor: st(0) } });
    await make({ name: CAR, type: 'vehicle', withToken: false, system: car(3, driver, [rider]) });
    await make({ name: VAN, type: 'vehicle', withToken: false, system: car(5) });
    await gm.evaluate(n => game.actors.getName(n).items.getName('Test Vest').setFlag('The2ndChumming3e', 'worn', true), PED);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    for (const p of [janitor.page, player2.page, player3.page]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; game.sr3e.SR3EVehicleChase.instance?.close(); }).catch(() => {});
    await closeDialogs(player2.page, player3.page, janitor.page);
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });
  /** The 💥 Collision window from the car's sheet button's own call, filled in. */
  const window_ = async (gm, { kmh, how = 'accident', kind = 'pedestrian', okmh = null, dodge = true, material = null, power = '', level = '' }) => {
    await fireAndForget(gm, `await game.sr3e.SR3ECollision.open({ vehicle: game.actors.getName('${CAR}') });`);
    const d = titled(gm, /💥 Collision/); await d.waitFor();
    await d.locator('#cl-kmh').fill(String(kmh));
    await d.locator(`input[name="cl-how"][value="${how}"]`).check(); await d.locator(`input[name="cl-kind"][value="${kind}"]`).check();
    if (kind === 'pedestrian') { await d.locator('#cl-ped').selectOption({ label: PED }); await d.locator('#cl-dodge').setChecked(dodge); await d.locator('#cl-ppower').fill(power); await d.locator('#cl-plevel').selectOption(level); }
    if (kind === 'vehicle') { await d.locator('#cl-other').selectOption({ label: VAN }); await d.locator('#cl-okmh').fill(String(okmh)); }
    if (kind === 'barrier') await d.locator('#cl-material').selectOption({ label: material });
    return d;
  };
  const post = async (gm, o) => { await clearChatAll(gm); const d = await window_(gm, o); const preview = await d.locator('#cl-preview').innerText(); await press(d.getByRole('button', { name: /Post the collision now/ })); const c = card(gm, 'Collision —'); await c.waitFor(); return { preview, said: flat(await c.innerText()) }; };
  /** Roll the driver's test from the window, with these faces. */
  const rollTest = async (gm, d, title, faces) => {
    await press(d.getByRole('button', { name: /Roll the test/ }));
    const t = titled(gm, title); await t.waitFor(); const text = flat(await t.innerText()), tn = await t.locator('#drv-tn').inputValue();
    await forceFaces(gm, faces); await press(t.getByRole('button', { name: /^roll$/i })); return { text, tn };
  };

  test('an accident: brake, the GM sets the speed, the pedestrian dodges, resists with Impact and may be knocked down (SR3 pp.142, 148)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, ped = player3.page;
    let d = await window_(gm, { kmh: 120 });
    await expect(d.locator('#cl-preview')).toContainText('100 m/turn → pedestrian 10D'); await expect(d.locator('#cl-preview')).toContainText('vehicle 10M');
    expect(flat(await d.locator('#cl-aboard').innerText())).toMatch(/Wheelman \(Driver\).*Rider \(Passenger\)/);
    let t = await rollTest(gm, d, /Braking Test — /, [2, 2, 2, 2, 5]);
    expect(t.tn).toBe('3'); expect(t.text).toMatch(/Terrain \(Braking table\)/i); expect(t.text).toMatch(/exceeds its Speed Rating/i); expect(t.text).toMatch(/Other modifiers/i);
    let b = card(gm, 'Braking —'); await b.waitFor();
    expect(flat(await b.innerText())).toMatch(/1 success against TN 3 → speed drops by Acceleration 14 × 1 = 14 m\/turn.*120 km\/h → 103 km\/h/);
    expect(await b.locator('.sr-crash-open-btn').count()).toBe(0);
    const go = p => p.locator(`${CHAT_LOG} .sr-collision-resolve-btn`).last();
    await expect(go(player2.page)).toBeDisabled(); await expect(go(gm)).toBeEnabled();
    const owed = () => gm.evaluate(() => game.sr3e.SR3EOpenSteps.openSteps().map(r => r.step.label));
    expect(await owed()).toContain('Resolve the collision');
    await expect(b.locator('.sr-coll-speed')).toHaveValue('103');
    await b.locator('.sr-coll-speed').evaluate(e => { e.value = '60'; }); await press(go(gm));
    const c = card(gm, 'Collision —'); await c.waitFor();
    const said = flat(await c.innerText());
    expect(said).toMatch(/at 60 km\/h \(50\.0 m per Combat Turn\)/); expect(said).toMatch(/Walker: 5S Physical/); expect(said).toMatch(/Sedan: 5L Physical/); expect(said).toMatch(/HOUSE RULE — the book gives/); expect(said).toMatch(/against 1 hit/);
    await expect.poll(owed).not.toContain('Resolve the collision');
    await expect(player2.page.locator(`${CHAT_LOG} .sr-dodge-declare-btn`).last()).toBeDisabled();
    const decl = titled(ped, /Declare Response/i); if (!(await decl.isVisible())) await press(ped.locator(`${CHAT_LOG} .sr-dodge-declare-btn`).last());
    await decl.waitFor(); await decl.locator('#dodge-dice').fill('3'); await forceFaces(ped, [5, 2, 2]); await press(decl.getByRole('button', { name: /^confirm$/i }));
    await expect(ped.locator(`${CHAT_LOG} .sr-dodge-result`).last()).toContainText(/Dodge Failed/);
    await press(ped.locator(`${CHAT_LOG} .sr-soak-btn`).last());
    const soak = ped.locator(`${CHAT_LOG} .sr-soak-armor-type`).last(); await soak.waitFor({ state: 'attached' });
    expect([await soak.inputValue(), await soak.locator('option:checked').innerText()]).toEqual(['impact', 'Impact (3)']);
    await expect(ped.locator(`${CHAT_LOG} .sr-soak-tn`).last(), '5 less Impact 3').toHaveValue('2');
    expect(await ped.locator(`${CHAT_LOG} .sr-soak-roll-btn`).last().evaluate(e => JSON.parse(e.dataset.payload).carriedSuccesses), 'the dodge\'s hit counts').toBe(1);
    await forceFaces(ped, [1, 1, 1, 1, 3]); await press(ped.locator(`${CHAT_LOG} .sr-soak-roll-btn`).last());
    const kd = ped.locator(`${CHAT_LOG} .sr-knockdown-btn`).last(); await kd.waitFor({ state: 'attached' });
    expect(await ped.locator(`${CHAT_LOG} .sr-assign-damage-btn`).count()).toBeGreaterThan(0);
    expect(await owed()).toContain('Knockdown test');
    await press(kd); const k = titled(ped, /Knockdown Test/); await k.waitFor(); await expect(k.locator('#kd-tn'), 'half of 5, down').toHaveValue('2');
    await press(k.getByRole('button', { name: /Roll Body/ })); await expect.poll(owed).not.toContain('Knockdown test');
    expect(await gm.evaluate(n => game.actors.getName(n).system.wounds.physical.value, PED), 'nothing applied').toBe(0);

    // Two hits clear a car; five braking successes are too hard a stop.
    await clearChatAll(gm); d = await window_(gm, { kmh: 120 }); await rollTest(gm, d, /Braking Test — /, [5, 5, 5, 5, 5]);
    b = card(gm, 'Braking —'); await b.waitFor(); await expect(b).toContainText(/more than Acceleration × 4 \(56\)/); expect(await b.locator('.sr-crash-open-btn').count()).toBe(1);
    await press(go(gm)); await decl.waitFor(); await decl.locator('#dodge-dice').fill('3'); await forceFaces(ped, [5, 5, 2]); await press(decl.getByRole('button', { name: /^confirm$/i }));
    await expect(ped.locator(`${CHAT_LOG} .sr-dodge-result`).last()).toContainText(/Dodge Successful/);
  });

  test('the table for a pedestrian, the GM\'s own figure, no dodge, and a ram that misses (SR3 pp.143, 148)', async ({ janitor, player3 }) => {
    const gm = janitor.page;
    let r = await post(gm, { kmh: 20 });
    expect(r.said).toMatch(/Walker: 2M Physical/); expect(r.said).toMatch(/Sedan takes no damage/); expect(await gm.locator(`${CHAT_LOG} .sr-ram-vehicle-soak-btn`).count()).toBe(0);
    await closeDialogs(player3.page);
    r = await post(gm, { kmh: 300, dodge: false });
    expect(r.preview).toMatch(/past Deadly/); expect(r.said).toMatch(/Walker: 37D Physical/); expect(r.said).toMatch(/past Deadly/); expect(r.said).not.toMatch(/HOUSE RULE/);
    expect([await gm.locator(`${CHAT_LOG} .sr-soak-btn`).count() > 0, await gm.locator(`${CHAT_LOG} .sr-dodge-declare-btn`).count()]).toEqual([true, 0]);
    r = await post(gm, { kmh: 60, power: '9', level: 'D' });
    expect(r.said).toMatch(/Walker: 9D Physical/); expect(r.said).toMatch(/set by the GM; the rule gives 5S/); await closeDialogs(player3.page);
    r = await post(gm, { kmh: 60, how: 'ram' }); expect(r.said).toMatch(/Posted without a Ramming Test/); await closeDialogs(player3.page);

    await clearChatAll(gm); let t = await rollTest(gm, await window_(gm, { kmh: 60, how: 'ram' }), /Ramming Test — /, [2, 2, 2, 2, 2]);
    expect(t.text).toMatch(/Terrain \(Ramming table\)/i);
    await expect(card(gm, 'Ramming —')).toContainText(/the ram misses/); expect(await gm.locator(`${CHAT_LOG} .sr-dodge-declare-btn`).count()).toBe(0);
    await clearChatAll(gm); await rollTest(gm, await window_(gm, { kmh: 60, how: 'ram' }), /Ramming Test — /, [5, 5, 5, 2, 2]);
    await expect(card(gm, 'Ramming —')).toContainText(/Walker:\s*5S/); await expect(card(gm, 'Ramming —')).toContainText(/against 3 Ramming Test successes/);
  });

  test('car against car: both resist, the ram spares the rammer, and those aboard take what the car took (SR3 pp.143, 147)', async ({ janitor }) => {
    const gm = janitor.page;
    const d = await window_(gm, { kmh: 180, kind: 'vehicle', okmh: 360 });
    await expect(d.locator('#cl-osoak'), 'the van\'s own Body').toHaveValue('5');
    const names = () => d.locator('#cl-other option').allInnerTexts();
    expect(await names()).not.toContain(CAR);
    await d.locator('#cl-vehicle').selectOption({ label: VAN }); expect(await names()).toContain(CAR); expect(await names()).not.toContain(VAN);
    await d.locator('#cl-other').selectOption({ label: CAR }); await expect(d.locator('#cl-osoak')).toHaveValue('3');
    await closeDialogs(gm);
    let r = await post(gm, { kmh: 180, kind: 'vehicle', okmh: 360 });
    expect(r.said).toMatch(/Accident, not a ram: neither vehicle's Power is reduced/); expect(r.said).toMatch(/Sedan: Soak Damage \(15S, TN 15\)/); expect(r.said).toMatch(/Van: Soak Damage \(15S, TN 15\)/);
    await forceFaces(gm, [2, 2, 2]); await press(gm.locator(`${CHAT_LOG} .sr-ram-vehicle-soak-btn`).first());
    const res = card(gm, 'Vehicle Soak'); await res.waitFor(); const said = flat(await res.innerText());
    expect(said).toMatch(/Sedan: took damage — Crash Test/); expect(said).toMatch(/Wheelman \(Driver\): Resist Damage \(15S/); expect(said).toMatch(/Rider/);
    r = await post(gm, { kmh: 60, kind: 'vehicle', okmh: -60 }); expect(r.said, 'head-on').toMatch(/Speed difference: 120 km\/h/);
    // Power 2 at 24 km/h: two successes a level, soaked clean, so nobody aboard is hurt.
    r = await post(gm, { kmh: 24, kind: 'vehicle', okmh: 0 }); await forceFaces(gm, [5, 5, 5]); await press(gm.locator(`${CHAT_LOG} .sr-ram-vehicle-soak-btn`).first());
    await expect(card(gm, 'Vehicle Soak')).toContainText(/completely soaked/); await expect(card(gm, 'Vehicle Soak')).toContainText(/no one aboard does either/);
    expect(await gm.locator(`${CHAT_LOG} .sr-ram-passenger-resist-btn`).count()).toBe(0);
    await clearChatAll(gm); await rollTest(gm, await window_(gm, { kmh: 180, kind: 'vehicle', okmh: 360, how: 'ram' }), /Ramming Test — /, [5, 5, 5, 5, 5]);
    const ram = card(gm, 'Ramming —'); await expect(ram).toContainText(/Sedan: Soak Damage \(2S, TN 2\)/); await expect(ram).toContainText(/Van: Soak Damage \(15S, TN 15\)/);
  });

  test('a wall stops the car, glass does not, and a belt means no damage through it (SR3 p.148)', async ({ janitor, player2 }) => {
    const gm = janitor.page;
    const names = await gm.evaluate(() => game.sr3e.SR3E.barrierRatings.map(b => `${b.name} (BR ${b.br})`));
    const heavy = names.find(n => /BR 16\)/.test(n)), glass = names.find(n => /BR 2\)/.test(n));
    let r = await post(gm, { kmh: 360, kind: 'barrier', material: heavy });
    expect(r.preview).toMatch(/300 ≤ 320: the vehicle stops/); expect(r.said).toMatch(/× 20 = 320 m\/turn.*no faster, so it stops/); expect(r.said).toMatch(/CRASH!.*30D Physical/);
    r = await post(gm, { kmh: 120, kind: 'barrier', material: glass });
    expect(r.said).toMatch(/faster, so the barrier collapses.*carries on through at 72 km\/h \(60\.0 m\/turn\), having lost 40 m\/turn/); expect(r.said).toMatch(/2M Physical/);
    await expect(player2.page.locator(`${CHAT_LOG} .sr-collision-barrier-btn`).last()).toBeDisabled();
    await press(gm.locator(`${CHAT_LOG} .sr-collision-barrier-btn`).last());
    await expect(titled(gm, /barrier/i)).toBeVisible(); await closeDialogs(gm);
    await forceFaces(gm, [1, 1, 1]); await press(gm.locator(`${CHAT_LOG} .sr-ram-vehicle-soak-btn`).last());
    const seat = player2.page.locator(`${CHAT_LOG} .sr-ram-passenger-resist-btn`).first(); await seat.waitFor({ state: 'attached' });
    await press(seat); const q = titled(player2.page, /Resist Collision Damage/); await q.waitFor();
    expect(flat(await q.innerText())).toMatch(/none through a barrier/); await expect(q.locator('#cp-out')).toContainText('2L');
    await q.locator('#cp-belt').check(); await expect(q.locator('#cp-out')).toContainText('no damage');
  });

  test('the ways in, no driver, and Cancel (SR3 pp.143, 148)', async ({ janitor }) => {
    const gm = janitor.page, d = titled(gm, /💥 Collision/);
    await gm.evaluate(n => game.actors.getName(n).sheet.render({ force: true }), CAR); await gm.waitForTimeout(800);
    const sheet = a => gm.evaluate(({ n, a }) => game.actors.getName(n).sheet.element.querySelector(`[data-action="${a}"]`).click(), { n: CAR, a });
    await sheet('collision'); await d.waitFor(); expect(await d.locator('#cl-vehicle option:checked').innerText()).toBe(CAR);
    const lists = await d.evaluate(e => [...e.querySelectorAll('#cl-ped option, #cl-vehicle option')].map(o => o.value));
    expect(await gm.evaluate(l => l.filter(i => !game.sr3e.isLiveActor(game.actors.get(i))).length, lists), 'no templates').toBe(0);
    await press(d.getByRole('button', { name: /^Cancel$/ })); await gm.waitForTimeout(600); expect(await gm.evaluate(() => game.messages.size)).toBe(0);
    await sheet('crash'); const cr = titled(gm, /Crash — /); await cr.waitFor(); await cr.locator('#cr-kmh').fill('90'); await press(cr.getByRole('button', { name: /Hit a pedestrian/ }));
    await d.waitFor(); await expect(d.locator('#cl-kmh')).toHaveValue('90'); await expect(d.locator('input[name="cl-kind"][value="pedestrian"]')).toBeChecked(); await closeDialogs(gm);
    await gm.evaluate(n => game.actors.getName(n).sheet.close(), CAR);

    await gm.evaluate(() => { game.sr3e.SR3EVehicleChase.open(); });
    const chase = fn => gm.evaluate(fn, [CAR, VAN]);
    await expect.poll(() => chase(() => !!game.sr3e.SR3EVehicleChase.instance?.element?.querySelector('#chase-add-vehicle'))).toBe(true);
    for (const [i, n, v] of [[0, CAR, '108'], [1, VAN, '60']]) {
      await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance.element.querySelector('#chase-add-vehicle').click());
      await expect.poll(() => gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance.element.querySelectorAll('select[id^="p-"][id$="-vehicle"]').length)).toBe(i + 1);
      await gm.evaluate(({ i, n }) => { const s = game.sr3e.SR3EVehicleChase.instance.element.querySelectorAll('select[id^="p-"][id$="-vehicle"]')[i]; s.value = [...s.options].find(o => o.textContent.includes(n)).value; s.dispatchEvent(new Event('change', { bubbles: true })); }, { i, n });
      await gm.waitForTimeout(600);
      await gm.evaluate(({ i, v }) => { const s = game.sr3e.SR3EVehicleChase.instance.element.querySelectorAll('[id^="p-"][id$="-speed"]')[i]; s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); }, { i, v });
    }
    await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance.element.querySelector('#chase-action-collision').click()); await d.waitFor();
    expect([await d.locator('#cl-vehicle option:checked').innerText(), await d.locator('#cl-kmh').inputValue()]).toEqual([CAR, '108']);
    await d.locator('input[name="cl-kind"][value="vehicle"]').check(); await d.locator('#cl-other').selectOption({ label: VAN });
    await expect(d.locator('#cl-okmh'), 'the van\'s chase speed').toHaveValue('60');
    await closeDialogs(gm); await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance?.close());

    await gm.evaluate(n => game.actors.getName(n).update({ 'system.driverActorId': '' }), CAR);
    await gm.evaluate(() => { window.__w = []; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(m); return o.call(this, m, ...r); }; });
    const w = await window_(gm, { kmh: 60, dodge: false }); await press(w.getByRole('button', { name: /Roll the test/ }));
    await card(gm, 'Collision —').waitFor(); expect((await gm.evaluate(() => window.__w)).join()).toMatch(/no driver aboard/);
  });
});
