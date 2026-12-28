/** The chase window's Vehicle Points rows (SR3 p.140) — scripts/data/chase-vehicles.mjs and its wiring. */
import { CHASE_VEHICLES, ChaseVehicles } from '../scripts/data/chase-vehicles.mjs';
import { readSource as read } from './helpers/source.mjs';

export const name = 'chase-vehicles';

export async function run(t) {
  const book = { car: 0, fighter_jet: 20, heavy_truck: -5, helicopter: 5, hovercraft: 2, hsct: -15, large_airplane: -5, lav: 10,
    limousine: -3, lta: -10, motorcycle: 5, racing_boat: 5, semiballistic: -25, small_airplane: 0, small_motorboat: 0,
    sports_car: 3, tracked: -3, tractor_trailer: -7, train: -10, ultralight: 10, yacht: -10 };
  t.eq('every row of the Vehicle Points Table, at the page\'s value',
    Object.fromEntries(CHASE_VEHICLES.map(v => [v.key, v.score]).sort()), Object.fromEntries(Object.entries(book).sort()));
  t.eq('a boat starts as a small motorboat, not a car; ships and submarines as a yacht',
    ['boat', 'ship', 'submarine'].map(x => ChaseVehicles.defaultKey(x)), ['small_motorboat', 'yacht', 'yacht']);
  t.eq('an older "bike", a blank type and an unknown one', ['bike', '', 'zeppelin-ish'].map(x => ChaseVehicles.defaultKey(x)), ['motorcycle', 'car', 'car']);
  t.ok('every default is a row that exists',
    ['car', 'motorcycle', 'truck', 'van', 'military', 'drone', 'boat', 'ship', 'submarine', 'hovercraft', 'helicopter', 'fixedwing', 'airship', 'aircraft', 'other']
      .every(x => CHASE_VEHICLES.some(v => v.key === ChaseVehicles.defaultKey(x))));
  t.ok('every row names a driving skill to look for', CHASE_VEHICLES.every(v => v.skills.length));

  const chase = read('scripts/SR3EVehicleChase.js');
  t.ok('the chase windows give speeds in metres a turn, never "km/ct" (SR3 p.147)', !/km\/ct/.test(chase));
  t.ok('the chase window takes its rows, scores, default and skills from the module',
    chase.includes('CHASE_VEHICLES.map(vt =>') && chase.includes('ChaseVehicles.score(p.chaseVehicleType)')
    && chase.includes('ChaseVehicles.defaultKey(vActor.system.vehicleType)') && chase.includes('ChaseVehicles.skills(p.chaseVehicleType)'));
}
