/** Off-road Handling and Speed in every vehicle window — LIVE-CHECKS.md §131 (SR3 pp.130-131). */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const CAR = '__TEST Rover', DRIVER = '__TEST Wheelman';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();

test.describe('off-road', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [];
  test.beforeEach(async ({ janitor }) => {
    const gm = janitor.page;
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    const driver = (await createTestActor(gm, { name: DRIVER, ownerUserName: 'Player2', withToken: false, system: { attributes: { quickness: { base: 5 }, intelligence: { base: 5 } } },
      items: [{ name: 'Car', type: 'skill', system: { rating: 5, linkedAttribute: 'reaction' } }] })).id;
    const st = v => ({ base: v, value: v });
    const car = (await createTestActor(gm, { name: CAR, type: 'vehicle', withToken: false,
      system: { vehicleType: 'car', driverActorId: driver, attributes: { handling: st(3), handlingOffRoad: st(5), speed: st(100), accel: st(8), body: st(3), armor: st(0) } } })).id;
    created.push(driver, car);
    await gm.evaluate(n => game.actors.getName(n).update({ 'ownership.default': 1 }), CAR);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    for (const p of [janitor.page, player2.page]) await p.evaluate(() => game.sr3e.SR3EVehicleChase.instance?.close()).catch(() => {});
    await closeDialogs(player2.page, janitor.page);
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });
  const car = page => page.evaluate(n => { const s = game.actors.getName(n).system; return [s.offRoad, s.offRoadSpeed]; }, CAR);
  const press = (page, action) => page.evaluate(({ n, a }) => game.actors.getName(n).sheet.element.querySelector(`[data-action="${a}"]`).click(), { n: CAR, a: action });
  const show = page => page.evaluate(async n => { await game.actors.getName(n).sheet.render({ force: true }); }, CAR);

  test('the sheet, the Driving Test, the Crash Test and a collision all read it (SR3 pp.130-131)', async ({ janitor }) => {
    const gm = janitor.page;
    await show(gm);
    const field = name => gm.evaluate(({ n, name }) => { const e = game.actors.getName(n).sheet.element.querySelector(`[name="${name}"]`); return e && [...(e.options ?? [])].map(o => o.textContent); }, { n: CAR, name });
    expect(await field('system.offRoad')).toEqual([]);
    expect(await field('system.offRoadSpeed')).toEqual(['Auto (half)', 'Full Speed', 'Half Speed']);

    await press(gm, 'drivingTest');
    let d = titled(gm, /^\s*Driving Test — /);
    await d.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(d.locator('#drv-tn')).toHaveValue('3');
    await d.locator('#drv-terrain').selectOption({ index: 3 });
    await expect(d.locator('#drv-offhint')).toBeVisible();
    await expect(d.locator('#drv-offroad'), 'asked, not ticked').toHaveValue('0');
    await d.locator('#drv-offroad').selectOption('1');
    await expect(d.locator('#drv-tn')).toHaveValue('5');
    await expect(d.locator('#drv-handling')).toHaveText('5');
    await expect(d.locator('#drv-offhint')).toBeHidden();
    await d.getByRole('button', { name: /^roll$/i }).click();
    await expect.poll(() => car(gm), { timeout: 15_000 }).toEqual([true, '']);
    await press(gm, 'drivingTest');
    await d.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(d.locator('#drv-offroad')).toHaveValue('1');
    await expect(d.locator('#drv-tn')).toHaveValue('5');
    await closeDialogs(gm);

    await press(gm, 'crash');
    const cr = titled(gm, /Crash — /);
    await cr.waitFor({ state: 'visible', timeout: 15_000 });
    await cr.getByRole('button', { name: /crash test/i }).click();
    d = titled(gm, /^\s*Crash Test — /);
    await d.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(d.locator('#drv-offroad')).toHaveValue('1');
    await expect(d.locator('#drv-tn')).toHaveValue('5');
    await closeDialogs(gm);

    await gm.evaluate(n => game.actors.getName(n).update({ 'system.offRoad': false }), CAR);
    for (const [how, re] of [['ram', /^\s*Ramming Test — /], ['accident', /^\s*Braking Test — /]]) {
      await press(gm, 'collision');
      const c = titled(gm, /💥 Collision/);
      await c.waitFor({ state: 'visible', timeout: 15_000 });
      await c.locator('#cl-kmh').fill('108');       // 90 metres a Combat Turn
      await c.locator(`input[name="cl-how"][value="${how}"]`).evaluate(e => e.click());
      await c.locator('input[name="cl-kind"][value="barrier"]').evaluate(e => e.click());
      await c.getByRole('button', { name: /roll the test/i }).click();
      d = titled(gm, re);
      await d.waitFor({ state: 'visible', timeout: 15_000 });
      await expect(d.locator('#drv-cexceed')).toHaveValue('0');
      await d.locator('#drv-offroad').selectOption('1');
      await expect(d.locator('#drv-cexceed')).toHaveValue('1');
      await expect(d.locator('#drv-speedrt')).toHaveText('50');
      await d.locator('#drv-keepspeed').check();
      await expect(d.locator('#drv-cexceed')).toHaveValue('0');
      await expect(d.locator('#drv-speedrt')).toHaveText('100');
      await closeDialogs(gm);
    }
    // A suspension keeps the Speed Rating by itself; a boat has no roads.
    await gm.evaluate(n => game.actors.getName(n).createEmbeddedDocuments('Item', [{ name: 'Off-Road Suspension', type: 'vehiclemod', system: { installed: true } }]), CAR);
    await show(gm);
    expect((await field('system.offRoadSpeed'))[0]).toBe('Auto (full)');
    await press(gm, 'drivingTest');
    d = titled(gm, /^\s*Driving Test — /);
    await d.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(d.locator('#drv-keepspeed')).toBeChecked();
    await closeDialogs(gm);
    for (const type of ['boat', 'helicopter']) {
      await gm.evaluate(({ n, type }) => game.actors.getName(n).update({ 'system.vehicleType': type }), { n: CAR, type });
      await show(gm);
      await expect.poll(() => field('system.offRoad'), { message: type }).toBeNull();
    }
  });

  test('the Chase Scene: a tickbox on the vehicle, the hint, and a player who does not own it (SR3 pp.130-131)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const chase = async p => {
      await p.evaluate(() => { game.sr3e.SR3EVehicleChase.open(); });
      await expect.poll(() => p.evaluate(() => !!game.sr3e.SR3EVehicleChase.instance?.element?.querySelector('#chase-add-vehicle')), { timeout: 15_000 }).toBe(true);
      await p.evaluate(() => game.sr3e.SR3EVehicleChase.instance.element.querySelector('#chase-add-vehicle').click());
      await expect.poll(() => p.evaluate(() => !!game.sr3e.SR3EVehicleChase.instance.element.querySelector('select[id^="p-"][id$="-vehicle"]'))).toBe(true);
      await p.evaluate(n => { const s = game.sr3e.SR3EVehicleChase.instance.element.querySelector('select[id^="p-"][id$="-vehicle"]');
        s.value = [...s.options].find(o => o.textContent.includes(n))?.value ?? ''; s.dispatchEvent(new Event('change', { bubbles: true })); }, CAR);
      await expect.poll(() => p.evaluate(() => !!game.sr3e.SR3EVehicleChase.instance.element.querySelector('[id$="-offroad"]')), { timeout: 10_000 }).toBe(true);
    };
    const inChase = p => p.evaluate(() => { const c = game.sr3e.SR3EVehicleChase.instance, i = c._getParticipantInfo(c._participants[0].id);
      return { handling: i.handling, speed: i.maxSpeedKmct, typed: c._participants[0].speed, hint: !c.element.querySelector('[id$="-offhint"]').hidden, box: c.element.querySelector('[id$="-offroad"]').checked }; });
    await chase(gm);
    await gm.evaluate(() => { const e = game.sr3e.SR3EVehicleChase.instance.element, s = e.querySelector('[id^="p-"][id$="-speed"]'); s.value = '108'; s.dispatchEvent(new Event('input', { bubbles: true }));
      const t = e.querySelector('#chase-terrain'); t.value = 'restricted'; t.dispatchEvent(new Event('change', { bubbles: true })); });
    await expect.poll(() => inChase(gm)).toEqual({ handling: 3, speed: 100, typed: 90, hint: true, box: false });
    await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance.element.querySelector('[id$="-offroad"]').click());
    await expect.poll(() => inChase(gm), { timeout: 15_000 }).toEqual({ handling: 5, speed: 50, typed: 90, hint: false, box: true });
    expect(await car(gm)).toEqual([true, '']);

    expect(await page.evaluate(n => game.actors.getName(n).isOwner, CAR)).toBe(false);
    await chase(page);
    expect((await inChase(page)).box).toBe(true);
    await page.evaluate(() => game.sr3e.SR3EVehicleChase.instance.element.querySelector('[id$="-offroad"]').click());
    await expect.poll(() => car(gm), { timeout: 15_000, message: 'saved through the GM' }).toEqual([false, '']);
  });
});
