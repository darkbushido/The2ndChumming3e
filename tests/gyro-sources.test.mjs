/**
 * Which gyro a shooter has — the Cyberarm Gyromount, the harness, and a vehicle's gyro-stabilisation · TODO 368.
 *
 * SR3 p.113 / p.280 (the harness), M&M pp.36-37 (the Cyberarm Gyromount: "works like a standard gyromount and provides 3 points of
 * recoil reduction", any weapon up to a light machine gun, only in a full cyberarm or articulated arm), R3 p.142 (vehicle gyroscopic
 * stabilisers: +1 Handling per point of the total over Body, Body x 2 at most, not with a gunnery recoil adjuster, fixed mounts and
 * turrets only), R3 p.129 (the bike's balancing gear is a different thing).
 *
 * ⚠ Calls go through `Gyro.x(…)` / `SR3EActor.x(…)` / `VehicleMods.x(…)` so the mutants can bite.
 */
import { readSource } from './helpers/source.mjs';
import { readFileSync } from 'node:fs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');
const { Gyro, CYBERARM_RATING } = await import('../scripts/data/gyro.mjs');
const { VehicleMods } = await import('../scripts/data/vehicle-mods.mjs');
const { VehicleWeaponRecoil } = await import('../scripts/data/vehicle-weapon-recoil.mjs');
const { MOD_RATING_TABLE } = await import('../scripts/data/mod-rating-table.mjs');
const { readSourceDir } = await import('../tools/lib/pack-source.mjs');

export const name = 'gyro-sources';
const read = rel => readSource(rel);

export async function run(t) {
  const A = SR3EActor;
  const gear = (n, rating = null, flags) => ({ type: 'gear', name: n, system: { rating }, flags: flags ?? {} });
  const arm = (installed = [], extra = {}) => ({ id: 'arm1', _id: 'arm1', type: 'cyberware', name: 'Cyberarm (Obvious)', flags: {},
    system: { cyberwareCategory: 'Cyberlimbs', installed }, ...extra });
  const gyromount = (extra = {}) => ({ _id: 'gm1', type: 'cyberware', name: 'Cyberarm Gyromount (Cyberlimb)', flags: {}, system: { cyberwareCategory: 'Cyberlimb Mods', rating: null, ...extra } });
  const actor = items => ({ type: 'character', items, system: {} });
  const gun = category => ({ name: 'Test gun', type: 'firearm', system: { category } });

  /* ── The Cyberarm Gyromount (M&M p.36) ─────────────────────────────────────── */
  t.ok('the pack\'s name is a Cyberarm Gyromount', Gyro.isCyberarm(gyromount()));
  t.ok('…a gyro harness is not', !Gyro.isCyberarm(gear('Gyro Mount (Weapon)')));
  t.ok('…and cyberware with another name is not', !Gyro.isCyberarm({ type: 'cyberware', name: 'Cyberarm (Obvious)' }));
  t.is('its printed rating is 3 recoil reduction', CYBERARM_RATING, 3);
  t.is('an unrated gyromount is a 3', Gyro.cyberarmRating(gyromount()), 3);
  t.is('…a rating a GM stored wins', Gyro.cyberarmRating(gyromount({ rating: 4 })), 4);

  const installed = actor([arm([gyromount()])]);
  const g = A.gyroFor(installed, gun('AsRf'));
  t.eq('built into a cyberarm it is a gyro of 3', [g.rating, g.source], [3, 'cyberarm']);
  t.is('…no weapon given: no size check, still 3', A.gyroRating(installed), 3);
  t.is('a loose one, not installed in a limb, counts for nothing', A.gyroRating(actor([gyromount()])), 0);
  t.ok('…and says why', A.gyroFor(actor([gyromount()]), gun('AsRf')).warnings.some(w => /installed in a cyberarm/.test(w)));
  const stored = actor([arm([gyromount()], { flags: { The2ndChumming3e: { stored: true } } })]);
  t.is('a cyberarm in Storage gives no gyro', A.gyroRating(stored), 0);

  t.is('an LMG is the biggest it holds (M&M p.36)', A.gyroFor(installed, gun('LMG')).rating, 3);
  for (const c of ['MMG', 'HMG', 'MinG', 'ACan', 'MisLn']) t.is(`…a ${c} is too big: no gyro, warned`, [A.gyroFor(installed, gun(c)).rating, A.gyroFor(installed, gun(c)).warnings.length].join('/'), '0/1');
  t.eq('a pistol, SMG, shotgun and sniper rifle are all held', ['HPist', 'SMG', 'ShtG', 'Snip'].map(c => A.gyroFor(installed, gun(c)).rating), [3, 3, 3, 3]);
  t.ok('a gyromount in something that is not an arm is counted, with a warning',
    (r => r.rating === 3 && r.warnings.some(w => /full cyberarm or an articulated arm/.test(w)))(A.gyroFor(actor([arm([gyromount()], { name: 'Cyberleg (Obvious)' })]), gun('AsRf'))));
  t.is('…an articulated arm needs no warning', A.gyroFor(actor([arm([gyromount()], { name: 'Articulated Arm' })]), gun('AsRf')).warnings.length, 0);

  /* ── Both at once: the higher, never the sum ───────────────────────────────── */
  const both = actor([gear('Gyro Mount (Weapon)', 5), arm([gyromount()])]);
  const b = A.gyroFor(both, gun('AsRf'));
  t.eq('a harness 5 and a cyberarm 3: the higher counts, warned', [b.rating, b.source, b.warnings.length], [5, 'harness', 1]);
  t.is('…a deluxe-less cyberarm of 4 against a harness 3 is the 4', Gyro.pick({ harness: gear('Gyro', 3), harnessRating: 3, cyberarms: [{ ...gyromount({ rating: 4 }), builtIn: true }] }).rating, 4);
  t.is('…never 5 + 3', b.rating === 8, false);
  t.is('with a heavy gun the harness alone remains', A.gyroFor(both, gun('HMG')).rating, 5);
  t.eq('the harness\'s costs come only from a harness: a cyberarm alone has none', [A.gyroMeleeTN(installed), A.armorRatings(installed).gyro], [0, 0]);
  t.is('…and a harness still has its +4', A.gyroMeleeTN(actor([gear('Gyro Mount (Weapon)', 5)])), 4);
  t.is('the harness\'s rating is unchanged: deluxe 6, unrated 5, none 0',
    [A.gyroRating(actor([gear('Gyro Mount', 6)])), A.gyroRating(actor([gear('Gyro Mount')])), A.gyroRating(actor([]))].join(','), '6,5,0');
  t.eq('the full rating still goes to recoil AND movement for the cyberarm too (the maintainer\'s ruling)', A.gyroOnRecoil(3, 2), { recoil: 0, used: 2, left: 3 });

  /* ── Vehicle gyro-stabilisation · R3 p.142 ─────────────────────────────────── */
  t.is('+1 Handling per point of the total over Body', Gyro.handlingPenalty(7, 4), 3);
  t.is('…none at or under Body', [Gyro.handlingPenalty(4, 4), Gyro.handlingPenalty(2, 4)].join(','), '0,0');
  t.is('the most is Body x 2', Gyro.maxLevel(5), 10);
  const v = Gyro.vehicle({ rating: 11, body: 5, adjuster: 1 });
  t.eq('over Body x 2 and beside an adjuster: both warned', [v.over, v.warnings.length, v.penalty], [true, 2, 6]);
  t.ok('…and the notes say fixed mounts and turrets, and the walker\'s movement', v.notes.some(n => /fixed mounts and turrets/.test(n) && /mechanical legs/.test(n)));
  t.eq('no gyro, nothing said', [Gyro.vehicle({ rating: 0, body: 5 }).warnings.length, Gyro.vehicle({ rating: 0, body: 5 }).notes.length], [0, 0]);

  const car = (body = 4) => ({ system: { ew: { ecm: 0, eccm: 0 }, attributes: Object.fromEntries(Object.entries({ body, armor: 2, handling: 4, handlingOffRoad: 5, speed: 100, accel: 10, sig: 4, load: 500, cargo: 10, pilot: 1, autonav: 1, sensor: 2 }).map(([k, x]) => [k, { base: x, value: x }])) } });
  const mod = (n, rating = null) => ({ name: n, type: 'vehiclemod', system: { rating } });
  const fx = (veh, items) => VehicleMods.effective(veh, items);
  t.is('a gyro at or under Body does not touch Handling', fx(car(4), [mod('Vehicle Gyro-Stabilization (Vehicle)', 4)]).stats.handling.value, 4);
  const six = fx(car(4), [mod('Vehicle Gyro-Stabilization (Vehicle)', 6)]);
  t.eq('…6 on Body 4: +2 Handling, on- and off-road', [six.stats.handling.value, six.stats.handlingOffRoad.value], [6, 7]);
  const two = fx(car(4), [mod('Vehicle Gyro-Stabilization (Vehicle)', 3), mod('Vehicle Gyro-Stabilization (Vehicle)', 3)]);
  t.is('…the total is what counts: 3 + 3 on Body 4', two.stats.handling.value, 6);
  t.ok('…the effect names the mod (EFFECTS), the bike\'s balancing gear has none',
    VehicleMods.effectOf(mod('Vehicle Gyro-Stabilization (Vehicle)', 1))?.kind === 'gyro' && VehicleMods.effectOf(mod('Bike Gyro-Stabilization Gear (Vehicle)')) === null);
  t.is('the bike gear changes no Handling', fx(car(4), [mod('Bike Gyro-Stabilization Gear (Vehicle)', 9)]).stats.handling.value, 4);
  t.ok('9 on Body 4 is over Body x 2 = 8: warned', fx(car(4), [mod('Vehicle Gyro-Stabilization (Vehicle)', 9)]).warnings.some(w => /Body x 2 = 8/.test(w)));
  t.ok('beside a gunnery recoil adjuster: warned on the vehicle too',
    fx(car(4), [mod('Vehicle Gyro-Stabilization (Vehicle)', 2), mod('Gunnery Recoil Adjuster (Vehicle)', 1)]).warnings.some(w => /not compatible with a gunnery recoil adjuster/.test(w)));
  t.is('the recoil half reads the same rating (VehicleWeaponRecoil)', Gyro.vehicleRating([mod('Vehicle Gyro-Stabilization (Vehicle)', 5)]), VehicleWeaponRecoil.gyroRating([mod('Vehicle Gyro-Stabilization (Vehicle)', 5)]));

  /* ── The gear the item said was missing ────────────────────────────────────── */
  const dir = 'packs-src/sr3e-r3-vehicle-mods';
  const docs = [...readSourceDir(new URL(`../${dir}`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')).values()];
  const pack = docs.find(d => d.name === 'Vehicle Gyro-Stabilization (Vehicle)');
  t.ok('the pack carries it, with the R3 p.142 customization figures', !!pack && pack.system.cost === 1000 && /8\/72/.test(pack.system.availability) && pack.system.cfCost === '1' && pack.system.bookPage === 'r3.142');
  t.eq('…each level costs 1,000 and weighs rating + 24 kg', [1, 4, 12].map(l => [MOD_RATING_TABLE['vehicle|Vehicle Gyro-Stabilization'][l].cost, MOD_RATING_TABLE['vehicle|Vehicle Gyro-Stabilization'][l].load]),
    [[1000, '25kg'], [4000, '28kg'], [12000, '36kg']]);
  t.ok('…and design points 15 a level, CF 1', pack.system.designCost === '15 per level' && pack.system.designCf === '1');
  t.is('the item is the one the recoil reader finds', VehicleWeaponRecoil.gyroRating([{ ...pack, type: 'vehiclemod', system: { ...pack.system, rating: 3 } }]), 3);

  /* ── The wiring, source-level ──────────────────────────────────────────────── */
  const item = read('scripts/documents/SR3EItem.js');
  t.ok('rollWeapon asks the actor which gyro fits THIS weapon', /gyroFor\(actor, this\)/.test(item) && /gyroOnRecoil\(gyroSource\.rating/.test(item));
  t.ok('…its warnings reach the TN breakdown', /for \(const w of gyroSource\.warnings\)\s+tnBreakdownParts\.push/.test(item));
  t.ok('the vehicle weapon dialog states the gyro notes', /vComp\.notes = Gyro\.vehicle\(/.test(item) && /comp\.notes \?\? \[\]/.test(item));
  t.ok('the cyberarm is read from installed, unstored cyberware (flatten + passesToActor)',
    /CyberCapacity\.flatten\(actor\?\.items \?\? \[\]\)\]\.filter\(i => Gyro\.isCyberarm\(i\) && ItemMods\.passesToActor\(i\)\)/.test(read('scripts/documents/SR3EActor.js')));
}
