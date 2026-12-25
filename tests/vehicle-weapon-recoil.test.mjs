/**
 * Vehicle weapon recoil and the side-firing fixed mount — `scripts/data/vehicle-weapon-recoil.mjs` · TODO 282, TODO 308.
 *
 * SR3 p.151 (mount compensation, halving), p.153 (recoil table), p.307 (side-firing fixed mounts, water cannon);
 * R3R p.88 (lasers no recoil), p.136 (side-facing mount: recoil onto Handling, hovercraft x2, watercraft x3),
 * p.137 (gunnery recoil adjuster), p.142 (vehicle gyro).
 *
 * ⚠ Calls go through `VehicleWeaponRecoil.x(…)`, never a destructured copy, so the mutants can bite.
 */
import { readFileSync } from 'node:fs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
import { VehicleWeaponRecoil } from '../scripts/data/vehicle-weapon-recoil.mjs';
import { VehicleMounts } from '../scripts/data/vehicle-mounts.mjs';
import { readSource } from './helpers/source.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { SR3EItem } = await import('../scripts/documents/SR3EItem.js');

export const name = 'vehicle-weapon-recoil';

const vw = (n, weaponType, mode) => ({ name: n, type: 'vehicleweapon', system: { weaponType, mode } });
const mod = (id, n, system = {}) => ({ id, name: n, type: 'vehiclemod', system });

export async function run(t) {
  const V = VehicleWeaponRecoil;

  /* ── Which weapons recoil (R3R p.88, SR3 p.307) ───────────────────────────── */
  t.eq('an HMG on full auto recoils and is heavy', [V.profile(vw('Ares HMG', 'HMG', 'FA')).recoils, V.profile(vw('Ares HMG', 'HMG', 'FA')).heavy], [true, true]);
  t.eq('an autocannon (SS/FA) recoils and is heavy (an assault cannon or larger)', [V.profile(vw('Vermicide', 'Autocannon', 'SS/FA')).recoils, V.profile(vw('Vermicide', 'Autocannon', 'SS/FA')).heavy], [true, true]);
  t.eq('a vehicle laser has no recoil — R3R p.88', V.profile(vw('Firelance', 'LASER', 'SA/BF')).recoils, false);
  t.eq('the water cannon suffers no recoil penalty — SR3 p.307', V.profile(vw('Water Cannon', 'Water Cannon', 'FA')).recoils, false);
  t.eq('a single-shot railgun has nothing to accumulate', V.profile(vw('Light Railgun', 'Railgun', 'SS')).recoils, false);
  t.eq('a mechanical tentacle is not a gun', V.profile(vw('Tentacle', 'Mechanical Tentacle', 'SA')).recoils, false);
  t.eq('a semi-auto naval gun recoils and is heavy', [V.profile(vw('Light Naval Gun', 'Light Naval Gun', 'SA')).recoils, V.profile(vw('Light Naval Gun', 'Light Naval Gun', 'SA')).heavy], [true, true]);
  t.eq('modes are read in book order', V.modes(vw('x', 'HMG', 'FA/SS')), ['SS', 'FA']);

  /* ── The recoil figure (SR3 p.153) ────────────────────────────────────────── */
  t.is('SS adds nothing', V.recoilTN({ mode: 'SS', roundsBefore: 0, comp: 0 }), 0);
  t.is('SA: +1 for the second shot', V.recoilTN({ mode: 'SA', roundsBefore: 1 }), 1);
  t.is('BF: +3 per burst, 6 on the second', [V.recoilTN({ mode: 'BF', roundsBefore: 0 }), V.recoilTN({ mode: 'BF', roundsBefore: 3 })].join(), '3,6');
  t.is('FA: +1 per round fired', V.recoilTN({ mode: 'FA', roundsThisShot: 10 }), 10);
  t.is('an unmounted heavy weapon doubles the uncompensated recoil: 10 rounds, comp 4 -> (10-4) x 2', V.recoilTN({ mode: 'FA', roundsThisShot: 10, comp: 4, heavy: true }), 12);
  t.is('a fixed mount or turret halves first, rounded down, and cancels the double: 10 rounds, comp 2 -> 5-2', V.recoilTN({ mode: 'FA', roundsThisShot: 10, comp: 2, heavy: true, halve: true }), 3);
  t.is('…11 rounds halve to 5, not 6', V.recoilTN({ mode: 'FA', roundsThisShot: 11, comp: 0, halve: true }), 5);
  t.is('compensation never takes recoil below 0', V.recoilTN({ mode: 'BF', comp: 9 }), 0);
  t.eq('rounds fired: SA 1, BF 3, FA the rounds, SS 0', [V.roundsFor('SA'), V.roundsFor('BF'), V.roundsFor('FA', 7), V.roundsFor('SS')], [1, 3, 7, 0]);

  // The vehicle figure and the firearm's agree on every mode, rounds, compensation, heavy and halve.
  const grid = [];
  for (const mode of ['SS', 'SA', 'BF', 'FA']) for (const before of [0, 1, 4, 9]) for (const comp of [0, 2, 6]) for (const heavy of [false, true]) for (const halve of [false, true]) {
    const a = V.recoilTN({ mode, roundsBefore: before, roundsThisShot: 8, comp, heavy, halve });
    const b = SR3EItem.recoilTN({ mode, roundsBefore: before, roundsThisShot: 8, totalComp: comp, isHeavy: heavy, halve });
    if (a !== b) grid.push({ mode, before, comp, heavy, halve, a, b });
  }
  t.eq('…identical to the firearm recoil (SR3EItem.recoilTN) across the whole grid', grid, []);

  /* ── Compensation: mounts, adjuster, gyro (R3R pp.137, 142; SR3 p.151) ─────── */
  const fixed = { halve: true, rc: 0 };
  const pintle = { halve: false, rc: 2 };
  t.is('a pintle mount adds its 2 points (R3R p.138)', V.compensation({ mount: pintle }).rc, 2);
  t.is('a ring mount adds 6 (R3R p.139)', V.compensation({ mount: { halve: false, rc: 6 } }).rc, 6);
  t.is('a recoil adjuster of 3 on a fixed mount gives 3', V.compensation({ mount: fixed, adjuster: 3 }).rc, 3);
  t.is('…a gyro of 2 on a turret gives 2', V.compensation({ mount: fixed, gyro: 2 }).rc, 2);
  const noMount = V.compensation({ mount: null, adjuster: 3, gyro: 2 });
  t.eq('an adjuster or gyro on no mount, or a pintle, is not counted and says so', [noMount.rc, noMount.warnings.length], [0, 1]);
  t.is('…nor on a pintle (it does not halve)', V.compensation({ mount: pintle, adjuster: 3 }).rc, 2);
  const both = V.compensation({ mount: fixed, adjuster: 2, gyro: 2 });
  t.eq('adjuster and gyro together are warned (R3R p.137) and counted as typed', [both.rc, both.warnings.length], [4, 1]);
  t.is('the vehicle\'s own compensation adds', V.compensation({ mount: fixed, vehicleRc: 1 }).rc, 1);
  t.is('adjuster levels on the vehicle add up; an unrated one is level 1',
    V.adjusterRating([mod('a', 'Gunnery Recoil Adjuster (Vehicle)', { rating: 2 }), mod('b', 'Gunnery Recoil Adjuster (Vehicle)', {}), mod('c', 'ECM (Vehicle)', { rating: 5 })]), 3);
  t.is('a vehicle gyro is read by rating; the bike\'s balancing gear is not it',
    V.gyroRating([mod('g', 'Vehicle Gyro-Stabilization', { rating: 3 }), mod('b', 'Bike Gyro-Stabilization Gear (Vehicle)', { rating: 4 })]), 3);

  /* ── Side-firing fixed mounts (TODO 308) ──────────────────────────────────── */
  const fixedMount = arc => VehicleMounts.mountOf([mod('hp', 'External Hardpoint (Vehicle)', { arc })], { system: { mountId: 'hp' } });
  t.eq('only a fixed mount set to side is side-firing', [V.isSideFiring(fixedMount('side')), V.isSideFiring(fixedMount('forward')), V.isSideFiring(fixedMount('')), V.isSideFiring(fixedMount('rear'))], [true, false, false, false]);
  t.is('a side-set turret is not (only fixed mounts have an arc, SR3 p.307)',
    V.isSideFiring(VehicleMounts.mountOf([mod('tu', 'Small Turret (Vehicle)', { arc: 'side' })], { system: { mountId: 'tu' } })), false);
  const side = V.sideFire({ mount: fixedMount('side'), recoil: 3, handling: 4, vehicleType: 'car' });
  t.eq('recoil 3 on Handling 4: the driver tests against 7', [side.added, side.against], [3, 7]);
  t.eq('hovercraft double the recoil, watercraft triple it (R3R p.136)',
    [V.sideFire({ mount: fixedMount('side'), recoil: 3, handling: 4, vehicleType: 'hovercraft' }).against, V.sideFire({ mount: fixedMount('side'), recoil: 3, handling: 4, vehicleType: 'boat' }).against], [10, 13]);
  t.is('a forward mount posts nothing', V.sideFire({ mount: fixedMount('forward'), recoil: 3, handling: 4 }), null);
  t.is('a side shot with no recoil still calls the Crash Test (adds 0)', V.sideFire({ mount: fixedMount('side'), recoil: 0, handling: 4 }).added, 0);
  t.ok('the card says Driving Test against the raised Handling, and a failure crashes', /Driving Test against 7/.test(side.note) && /crash/.test(side.note));

  /* ── Wiring (source-level) ────────────────────────────────────────────────── */
  const item = readSource('scripts/documents/SR3EItem.js');
  const body = item.slice(item.indexOf('async rollVehicleWeapon'), item.indexOf('static async _promptVehicleFireMode'));
  t.ok('rollVehicleWeapon asks the fire mode when the weapon recoils', /VehicleWeaponRecoil\.profile\(this\)/.test(body) && /_promptVehicleFireMode\(this/.test(body));
  t.ok('…adds the recoil to the target number', /pilotPerceive \+ vFire\.recoilTN/.test(body));
  t.ok('…commits the rounds to the phase counter', /roundsFiredThisPhase.*vRounds/.test(body));
  const models = readSource('scripts/data/ActorDataModels.js'), vd = models.slice(models.indexOf('export class VehicleData'));
  t.eq('…which the vehicle\'s own model declares, or Foundry drops the write', ['roundsFiredThisPhase', 'targetsThisPhase', 'recoilCompensation'].filter(f => !new RegExp(`\\n {6}${f}:`).test(vd)), []);
  t.ok('…and a new Combat Phase clears it for a vehicle a combatant drives', /_resetRecoil\(\{[\s\S]{0,400}type === 'vehicle'[\s\S]{0,300}driverActorId/.test(readSource('scripts/documents/SR3ECombat.js')));
  t.ok('…posts the side-firing card', /_postSideFireCard\(actor, vmount, vFire\.recoilTN\)/.test(body));
  const card = item.slice(item.indexOf('static async _postSideFireCard'), item.indexOf('static async _promptVehicleWeaponRollOptions'));
  t.ok('the side card OFFERS the Crash Test as a button and rolls nothing', /sr-crash-open-btn/.test(card) && !/runCrash|rollPool|runDrivingTest/.test(card));
  t.ok('the side card also OFFERS the Driving Test at the raised Handling', /sr-side-drive-btn/.test(card) && /Driving Test vs Handling \$\{side\.against\}/.test(card));
  const sr3e = readSource('scripts/sr3e.js');
  const drive = sr3e.slice(sr3e.indexOf("querySelectorAll('.sr-side-drive-btn')"), sr3e.indexOf("querySelectorAll('.sr-side-drive-btn')") + 900);
  t.ok('the Driving Test button rolls, so exactly one user decides (_isDeciderId) and it is one-shot guarded', /_isDeciderId\(btn\.dataset\.deciderId\)/.test(drive) && /_claimBtn\(btn, mid, 'sidedrive', i\)/.test(drive));
  t.ok('…and runs the Driving Test with the side-firing figure', /runDrivingTest\(vehicle, null, \{ sideFire:/.test(drive));
  const sheet = readSource('scripts/sheets/SR3EVehicleSheet.js');
  t.ok('the Driving Test adds the recoil to Handling, and keeps it when the road surface changes',
    /const handling = OffRoad\.handling\(actor\) \+ defTnMod \+ sideAdd/.test(sheet) && /OffRoad\.handling\(actor, offEl\.value === '1'\) \+ defTnMod \+ sideAdd/.test(sheet));
  t.ok('…and a failed Driving Test still offers the Crash Test (not rolled for them)', /crashOnFailVehicleId: actor\.id/.test(sheet));
  t.ok('the data model carries a mount arc', /arc:\s+new StringField/.test(readFileSync(new URL('../scripts/data/ItemDataModels.js', import.meta.url), 'utf8')));
  t.ok('the sheet has an arc picker wired', /sr-arc-pick/.test(readFileSync(new URL('../scripts/sheets/SR3EVehicleSheet.js', import.meta.url), 'utf8')));
}
