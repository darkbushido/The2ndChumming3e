/**
 * A vehicle's mods against its Cargo and Load — TODO 265, in a live world (TESTING §78).
 *
 * A mod dragged onto a vehicle's Mods tab is an embedded `vehiclemod`; the tab's header and warnings are
 * `VehicleBudget.summary(vehicle, mods)` over the prepared vehicle. This drives the same: a pack Ares Roadmaster copied as
 * a test vehicle (Player2 owns it), mods added from the packs, the summary read in Player2's client.
 */
import { test, expect } from './fixtures.mjs';
import { deleteActors, sweepTestActors } from './foundry.mjs';
import { SYS, packRef } from './mods.mjs';

const CAR = '__TEST Roadmaster';
const VEHICLES = ['sr3e-sr3-vehicles', 'sr3e-r3-vehicles'];
const VMODS = ['sr3e-r3-vehicle-mods', 'sr3e-sr3-vehicle-mods'];

/** The Mods tab's budget for the test vehicle, as Player2 sees it. */
const budget = page => page.evaluate(async ({ SYS, n }) => {
  const { VehicleBudget } = await import(`${SYS}vehicle-budget.mjs`);
  const v = game.actors.getName(n);
  const s = VehicleBudget.summary(v, v.items.filter(i => i.type === 'vehiclemod'));
  return { cf: s.cf, load: s.load, unread: s.unread, warnings: s.warnings, rows: s.rows.map(r => ({ name: r.name, cf: r.cf, load: r.load })) };
}, { SYS, n: CAR });

async function addMod(page, ref, rating = null) {
  await page.evaluate(async ({ n, u, rating }) => {
    const d = (await fromUuid(u)).toObject();
    if (rating != null) d.system.rating = rating;
    await game.actors.getName(n).createEmbeddedDocuments('Item', [d]);
  }, { n: CAR, u: ref.uuid, rating });
}

test.describe('vehicle mods against Cargo and Load (TODO 265, §78)', () => {
  let id = null;

  test.beforeEach(async ({ janitor }) => {
    await sweepTestActors(janitor.page);
    const rm = await packRef(janitor.page, VEHICLES, 'Ares Roadmaster');
    id = await janitor.page.evaluate(async ({ u, n }) => {
      const d = (await fromUuid(u)).toObject();
      delete d._stats;
      d.name = n;
      d.ownership = { default: 0, [game.users.getName('Player2').id]: 3 };
      d.items = [];
      const a = await Actor.create(d);
      await a.unsetFlag('The2ndChumming3e', 'isTemplate');
      return a.id;
    }, { u: rm.uuid, n: CAR });
  });

  test.afterEach(async ({ janitor }) => {
    await deleteActors(janitor.page, [id]);
    await sweepTestActors(janitor.page);
  });

  test('the CF / Load budget: counted, per point, over (warned, never blocked), unread, mount reminder', async ({ player2, janitor }) => {
    const p = player2.page;
    await expect.poll(() => p.evaluate(n => !!game.actors.getName(n)?.isOwner, CAR)).toBe(true);
    let b = await budget(p);
    expect([b.cf.used, b.cf.of, b.load.used, b.load.of], 'an empty Roadmaster: CF 0 / 80, Load 0 / 2000').toEqual([0, 80, 0, 2000]);

    const ref = n => packRef(p, VMODS, n);
    await addMod(p, await ref('ECM (Vehicle)'));
    await addMod(p, await ref('Crash Cages (Vehicle)'));
    b = await budget(p);
    expect([b.cf.used, b.load.used], 'ECM + Crash Cages: CF 3, Load 30').toEqual([3, 30]);

    // Per point (R3R p.131-132): Vehicle Armor 3 → Body² × 5 a point; Concealed Armor 2 → 6 CF.
    await addMod(p, await ref('Vehicle Armor (Vehicle)'), 3);
    b = await budget(p);
    expect(b.rows.find(r => r.name.startsWith('Vehicle Armor')).load).toBe(375);
    await addMod(p, await ref('Concealed Armor (Vehicle)'), 2);
    b = await budget(p);
    expect(b.rows.find(r => r.name.startsWith('Concealed Armor')).cf).toBe(6);

    // Over: Cargo 2 → warned with the passenger room (seating 3 → 2 seats → 3 CF); Load 20 → warned. Nothing refused.
    await p.evaluate(n => game.actors.getName(n).update({ 'system.attributes.cargo.base': 2, 'system.attributes.load.base': 20 }), CAR);
    b = await budget(p);
    expect(b.cf.over).toBeGreaterThan(0);
    expect(b.warnings.join('\n')).toMatch(/over \(R3R p\.124: no vehicle can exceed its Cargo\)\. Scraping passenger room gives up to 3 CF/);
    expect(b.warnings.join('\n')).toMatch(/kg over \(R3R p\.124\)/);

    // Unread, and the weapon-mount reminder.
    await addMod(p, await ref('Internal Missile Mount (Vehicle)'));
    await addMod(p, await ref('External Hardpoint (Vehicle)'));
    b = await budget(p);
    expect(b.unread).toContain('Internal Missile Mount (Vehicle)');
    expect(b.rows.find(r => r.name.startsWith('External Hardpoint')).load).toBe(10);
    expect(b.warnings.join('\n')).toMatch(/A weapon mount's Load leaves out the weapon on it/);

    // A drone (seating 0): over Cargo offers no passenger room.
    await janitor.page.evaluate(n => game.actors.getName(n).update({ 'system.seating': 0 }), CAR);
    await expect.poll(async () => (await budget(p)).cf.scrape).toBe(0);
    expect((await budget(p)).warnings.join('\n')).not.toMatch(/Scraping passenger room/);
  });
});
