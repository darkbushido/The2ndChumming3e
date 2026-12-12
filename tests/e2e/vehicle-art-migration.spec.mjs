/**
 * The 0.8.0 vehicle-art migration, walked against a real world — TODO 333 (step 6 of TODO 257).
 *
 * The step as written needs a world stamped 0.7.0, reloaded after the bump. ⚠ **This spec never touches the
 * stored system version:** it builds the "dragged in before the art" copies by hand (the old type texture,
 * a 1 × 1 prototype token) and runs that one migration entry through `SR3EMigrations._applyToActor`, the same
 * call `_apply` makes for every world actor when the stored version is older. So what is exercised is the real
 * write path (`actor.update` of the delta), on real documents, without re-stamping anything.
 *
 * `VehicleArt.fixActor` matches by NAME, so the actors carry real pack names (not the `__TEST` prefix); they are
 * deleted by id in `finally`, and any left by a killed run are found by the flag below and removed first.
 *
 * Unit side: `tests/vehicle-art.test.mjs` (every branch of `VehicleArt.fixActor`).
 */
import { test, expect } from './fixtures.mjs';

const OLD_VEHICLE = 'systems/The2ndChumming3e/styles/textures/vehicles-default.webp';
const OLD_DRONE = 'systems/The2ndChumming3e/styles/textures/drone-default.webp';
const CHOSEN = 'icons/svg/cowled.svg';
const FLAG = 'e2eVehicleArtMigration';

/** [key, name, vehicleType, img, token texture] — the copies a GM dragged in before 0.8.0. */
const COPIES = [
  ['vehicle', 'Ford Americar', 'car', OLD_VEHICLE, OLD_VEHICLE],
  ['drone', 'GM-Nissan Doberman', 'drone', OLD_DRONE, OLD_DRONE],
  ['chosen', 'Honda-GM 3220', 'car', CHOSEN, CHOSEN],
];

async function sweep(page) {
  return page.evaluate(async f => {
    const ids = game.actors.filter(a => a.getFlag('The2ndChumming3e', f)).map(a => a.id);
    if (ids.length) await Actor.deleteDocuments(ids);
    return ids.length;
  }, FLAG);
}

test.describe('0.8.0 migration: vehicle token art for owned vehicles (TODO 333)', () => {
  test('old vehicle gets picture and size; drone and chosen picture untouched; second run idempotent', async ({ janitor }) => {
    const page = janitor.page;
    await sweep(page);
    let ids = {};
    try {
      // Build the pre-0.8.0 copies. Created, then forced back to the old texture and 1 × 1 — a create hook may
      // dress a new vehicle, and the point is the state an OLD world holds.
      ids = await page.evaluate(async ({ COPIES, FLAG }) => {
        const out = {};
        for (const [key, name, vehicleType, img, src] of COPIES) {
          const a = await Actor.create({ name, type: 'vehicle', system: { vehicleType },
            flags: { The2ndChumming3e: { [FLAG]: true } } });
          await a.update({ img, 'prototypeToken.texture.src': src, 'prototypeToken.width': 1, 'prototypeToken.height': 1 });
          out[key] = a.id;
        }
        return out;
      }, { COPIES, FLAG });

      const read = () => page.evaluate(ids => Object.fromEntries(Object.entries(ids).map(([k, id]) => {
        const a = game.actors.get(id);
        return [k, { img: a.img, src: a.prototypeToken.texture.src, w: a.prototypeToken.width, h: a.prototypeToken.height }];
      })), ids);

      const before = await read();
      expect(before.vehicle).toEqual({ img: OLD_VEHICLE, src: OLD_VEHICLE, w: 1, h: 1 });
      expect(before.drone).toEqual({ img: OLD_DRONE, src: OLD_DRONE, w: 1, h: 1 });
      expect(before.chosen).toEqual({ img: CHOSEN, src: CHOSEN, w: 1, h: 1 });

      // Run the 0.8.0 vehicle-art entry exactly as `_apply` does for each world actor.
      const run = () => page.evaluate(async ids => {
        const M = game.sr3e.SR3EMigrations;
        const m = M._migrations.find(x => x.version === '0.8.0' && /vehicle token art/i.test(x.label));
        if (!m) throw new Error('0.8.0 vehicle-art migration entry not found');
        let n = 0;
        for (const id of Object.values(ids)) { const a = game.actors.get(id); n += await M._applyToActor(m, a, a.name); }
        return n;
      }, ids);

      expect(await run(), 'only the old vehicle is written').toBe(1);
      const after = await read();
      expect(after.vehicle.img).toMatch(/^systems\/The2ndChumming3e\/styles\/textures\/vehicles\//);
      expect(after.vehicle.src).toBe(after.vehicle.img);
      expect([after.vehicle.w, after.vehicle.h], 'the Americar is 2 × 5 squares').toEqual([2, 5]);
      expect(after.drone, 'drones keep their picture (vehicles only)').toEqual(before.drone);
      expect(after.chosen, 'a chosen picture is untouched').toEqual(before.chosen);
      // The served file exists (case-exact path).
      expect(await page.evaluate(async s => (await fetch(s, { method: 'HEAD' })).status, after.vehicle.img)).toBe(200);

      expect(await run(), 'a second run changes nothing').toBe(0);
      expect(await read()).toEqual(after);
    } finally {
      await page.evaluate(async ids => {
        const live = Object.values(ids).filter(id => game.actors.get(id));
        if (live.length) await Actor.deleteDocuments(live);
      }, ids);
      await sweep(page);
    }
  });
});
