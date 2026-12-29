/**
 * Vehicle tokens and the Rideable module (LIVE-CHECKS.md, "Rideable seats"): a placed vehicle is rideable and takes as many riders as its
 * Seating; a token with Rideable settings of its own keeps them. Skipped where the module is not on. Rideable's Mount button on the Token HUD
 * is OFF by default in Rideable itself (its setting "MountButtonPosition"), which is why none was found on 2026-12-04.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, clearChatAll } from './foundry.mjs';

const CAR = '__TEST Seat Car';

test.describe('Rideable seats', () => {
  test.describe.configure({ timeout: 120_000 });
  let created = [];
  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); created = []; });
  test.afterEach(async ({ janitor }) => {
    await janitor.page.evaluate(async () => { const was = window.__ridePos; if (was !== undefined) await game.settings.set('Rideable', 'MountButtonPosition', was); });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  test('a four-seat car takes four, the fifth is refused; its own settings are kept; the HUD button', async ({ janitor }) => {
    const gm = janitor.page;
    test.skip(!(await gm.evaluate(() => !!game.modules.get('Rideable')?.active)), 'the Rideable module is not on in this world');
    const car = await createTestActor(gm, { name: CAR, type: 'vehicle', withToken: false, system: { vehicleType: 'car', seating: 4, attributes: { body: { base: 3, value: 3 } } } });
    created.push(car.id);
    const riders = [];
    for (let i = 1; i <= 5; i++) { const a = await createTestActor(gm, { name: `__TEST Rider ${i}`, x: 1400 + 100 * i, y: 1600 }); created.push(a.id); riders.push(a.tokenId); }
    // Placed as a drag places it: from the actor, through preCreateToken.
    const [id, own] = await gm.evaluate(async id => { const a = game.actors.get(id), t = async over => (await canvas.scene.createEmbeddedDocuments('Token', [(await a.getTokenDocument({ x: 1600, y: 1700, ...over })).toObject()]))[0].id;
      return [await t({}), await t({ x: 2000, y: 2000, flags: { Rideable: { issetRideableFlag: true, MaxRiderFlag: 2 } } })]; }, car.id);
    const flags = t => gm.evaluate(t => canvas.scene.tokens.get(t).flags.Rideable, t);
    expect(await flags(id)).toMatchObject({ issetRideableFlag: true, MaxRiderFlag: 4 });
    expect((await flags(own)).MaxRiderFlag, 'its own settings stay').toBe(2);
    const aboard = () => gm.evaluate(t => (canvas.scene.tokens.get(t).flags.Rideable.RidersFlag ?? []).length, id);
    for (const [i, r] of riders.entries()) {
      await gm.evaluate(({ r, id }) => { const s = canvas.scene.tokens; game.Rideable.Mount([s.get(r)], s.get(id)); }, { r, id });
      await gm.waitForTimeout(900);
      expect(await aboard(), `after rider ${i + 1}`).toBe(Math.min(i + 1, 4));
    }
    const button = () => gm.evaluate(async id => { const t = canvas.tokens.get(id); t.control({ releaseOthers: true }); await canvas.tokens.hud.bind(t); await new Promise(r => setTimeout(r, 500));
      const n = canvas.tokens.hud.element.querySelectorAll('[data-action="mount"]').length; await canvas.tokens.hud.close(); return n; }, id);
    const seen = [];
    await gm.evaluate(() => { window.__ridePos = game.settings.get('Rideable', 'MountButtonPosition'); });
    for (const p of ['none', 'left']) { await gm.evaluate(p => game.settings.set('Rideable', 'MountButtonPosition', p), p); seen.push(await button()); }
    console.log('ZRIDE', JSON.stringify(await gm.evaluate(() => [window.__ridePos, game.settings.get('Rideable', 'MountButtonDefaultPosition')])), JSON.stringify(seen));
    expect(seen).toEqual([0, 1]);
  });
});
