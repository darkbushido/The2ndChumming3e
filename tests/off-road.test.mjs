/**
 * Off-road Handling and Speed — `scripts/data/off-road.mjs` · TODO 227.
 * SR3 p.130 (two Handling ratings; off-road is anything unpaved), p.131 (Speed Rating halved unless off-road suspension).
 *
 * ⚠ Calls go through `OffRoad.x(…)`, never a destructured copy, so the mutants can bite.
 */
import { readFileSync } from 'node:fs';
import { OffRoad } from '../scripts/data/off-road.mjs';

export const name = 'off-road';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

const veh = ({ type = 'car', off = true, set = '', items = [], road = 4, rough = 6, speed = 101 } = {}) => ({
  items, system: { vehicleType: type, offRoad: off, offRoadSpeed: set,
    attributes: { handling: { base: road, value: road }, handlingOffRoad: { base: rough, value: rough }, speed: { base: speed, value: speed } } } });
const susp = { type: 'vehiclemod', name: 'Off-Road Suspension (Vehicle) [2]' };

export async function run(t) {
  t.eq('ground types only', ['car', 'motorcycle', 'military', 'drone', 'hovercraft', 'boat', 'helicopter', 'fixedwing']
    .map(type => OffRoad.applies(veh({ type }))), [true, true, true, true, false, false, false, false]);
  t.eq('off-road picks the second Handling (p.130)', [OffRoad.handling(veh()), OffRoad.handling(veh({ off: false }))], [6, 4]);
  t.is('a stale flag on an aircraft changes nothing', OffRoad.handling(veh({ type: 'helicopter' })), 4);
  t.is('a blank off-road Handling falls back to the road one', OffRoad.handling(veh({ rough: 0 })), 4);
  t.eq('Speed Rating halves, rounded down (p.131)', [OffRoad.speedRating(veh()), OffRoad.speedRating(veh({ off: false }))], [50, 101]);
  t.is('off-road suspension keeps full Speed (p.131)', OffRoad.speedRating(veh({ items: [susp] })), 101);
  t.eq('the tickbox overrides the mod both ways', [OffRoad.speedRating(veh({ set: 'full' })), OffRoad.speedRating(veh({ set: 'halved', items: [susp] }))], [101, 50]);
  t.eq('only the change is saved', [OffRoad.changes(veh({ off: false }), false, false), OffRoad.changes(veh({ off: false }), true, false),
    OffRoad.changes(veh(), true, true), OffRoad.changes(veh(), false, false)],
    [{}, { 'system.offRoad': true }, { 'system.offRoadSpeed': 'full' }, { 'system.offRoad': false }]);
  t.eq('rough terrain only hints, and not once ticked', [OffRoad.hintTerrain(veh({ off: false }), 'tight'),
    OffRoad.hintTerrain(veh({ off: false }), 'open'), OffRoad.hintTerrain(veh(), 'tight')], [true, false, false]);

  /* ── Source-level ─────────────────────────────────────────────────────────── */
  const model = read('scripts/data/ActorDataModels.js');
  t.ok('the choice is stored on the vehicle', /offRoad:\s+new BooleanField/.test(model) && /offRoadSpeed: new StringField/.test(model));
  const sheet = read('scripts/sheets/SR3EVehicleSheet.js');
  t.ok('the Driving / Crash / Collision dialog reads OffRoad and saves the choice',
    sheet.includes('OffRoad.handling(actor) + defTnMod') && sheet.includes('OffRoad.speedRating(actor)')
    && sheet.includes('drv-offroad') && sheet.includes('drv-keepspeed') && sheet.includes('SR3EVehicleSheet.saveOffRoad(actor, result.offRoad)'));
  t.ok('the Stats tab edits off-road Handling and the choice', sheet.includes("_stat('handlingOffRoad'") && sheet.includes('name="system.offRoad"'));
  const chase = read('scripts/SR3EVehicleChase.js');
  t.ok('the Chase Scene reads OffRoad and has a per-participant tickbox',
    chase.includes('OffRoad.handling(vehicle)') && chase.includes('OffRoad.speedRating(vehicle)') && chase.includes('p-${pid}-offroad'));
}
