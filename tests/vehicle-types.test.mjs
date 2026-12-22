/**
 * One list of vehicle types (scripts/data/vehicle-types.mjs) for the sheet, the chase, the driving skill, the designer and Nullsheen.
 * Found live 2026-12-22: the vehicle sheet had no option for the pack's motorcycle, helicopter, fixedwing … so any edit on it saved
 * the vehicle as a car, and those types found no driving skill.
 * ⚠ Calls go through `VehicleTypes.x(…)`, never a destructured copy, so the mutants can bite.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { readSource } from './helpers/source.mjs';
import { VehicleTypes, TYPES } from '../scripts/data/vehicle-types.mjs';
import { Rigging } from '../scripts/data/rigging.mjs';
import { VehicleWeaponRecoil } from '../scripts/data/vehicle-weapon-recoil.mjs';
import { TYPE_FOR } from '../scripts/data/vehicle-design-actor.mjs';
import { CATEGORY_TYPE, TYPE_CATEGORY } from '../scripts/data/nullsheen-map.mjs';

export const name = 'vehicle-types';

const PACKS = new URL('../packs-src/', import.meta.url);
const packTypes = () => [...new Set(readdirSync(PACKS).filter(p => /vehicles|drones/.test(p)).flatMap(p => readdirSync(new URL(`${p}/`, PACKS))
  .filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(new URL(`${p}/${f}`, PACKS), 'utf8')).doc?.system?.vehicleType).filter(Boolean)))].sort();

export async function run(t) {
  const known = TYPES.map(([v]) => v), chosen = type => VehicleTypes.options(type).filter(([, , on]) => on).map(([v]) => v);
  const pack = packTypes();
  t.ok('the packs were read', pack.length >= 10);

  /* ── The sheet's select ── */
  t.eq('every type the packs ship is on the list', pack.filter(p => !known.includes(p)), []);
  t.eq('a select shows the stored type, for every pack type (an edit used to save a motorcycle as a car)', pack.map(chosen), pack.map(p => [p]));
  t.eq('…an old `bike` shows as a motorcycle, a blank one as a car', [chosen('bike'), chosen('')], [['motorcycle'], ['car']]);
  t.eq('…and a type nobody listed keeps its own option', chosen('zeppelin'), ['zeppelin']);
  const sheet = readSource('scripts/sheets/SR3EVehicleSheet.js');
  t.ok('the vehicle sheet builds its select from the list', /VehicleTypes\.options\(sys\.vehicleType\)/.test(sheet) && !/\['bike', 'Motorcycle'\]/.test(sheet));

  /* ── Every other writer uses a listed type ── */
  t.eq('the designer and the Nullsheen importer write listed types', [...Object.values(TYPE_FOR), ...Object.values(CATEGORY_TYPE)].filter(v => !known.includes(v)), []);
  t.eq('every type but a drone has a Nullsheen Category', known.filter(v => v !== 'drone' && !TYPE_CATEGORY[v]), []);

  /* ── The driving skill ── */
  const drivenBy = skill => known.filter(v => VehicleTypes.drives(v, skill));
  t.ok('a Bike skill drives a motorcycle', VehicleTypes.drives('motorcycle', 'Bike') && VehicleTypes.drives('bike', 'Bike'));
  t.eq('each vehicle skill in the pack drives its own kind', ['Rotor Aircraft', 'Fixed-Wing Aircraft', 'LTA Aircraft', 'Ship', 'Submarine', 'Motorboat', 'Hovercraft']
    .map((s, i) => VehicleTypes.drives(['helicopter', 'fixedwing', 'airship', 'ship', 'submarine', 'boat', 'hovercraft'][i], s)), Array(7).fill(true));
  t.eq('…every pack type but none left without a skill', pack.filter(p => !['Car', 'Bike', 'Rotor Aircraft', 'Fixed-Wing Aircraft', 'LTA Aircraft', 'Ship', 'Submarine', 'Motorboat', 'Hovercraft', 'Drone']
    .some(s => VehicleTypes.drives(p, s))), []);
  t.eq('whole words only: Card Games, Leadership and Carromeleg drive nothing', ['Gambling Card Games', 'Leadership', 'MA:Carromeleg'].flatMap(drivenBy), []);
  t.eq('a Build/Repair skill drives nothing', ['Car B/R', 'Rotor Aircraft B/R'].flatMap(drivenBy), []);
  const items = [{ type: 'skill', name: 'Gambling Card Games', system: { rating: 1 } }, { type: 'skill', name: 'Car B/R', system: { rating: 2 } },
    { type: 'skill', name: 'Car', system: { rating: 5 } }, { type: 'skill', name: 'Rotor Aircraft', system: { rating: 4 } }];
  t.eq('the Control Pool cap reads the right skill (SR3 p.44)', [Rigging.drivingSkillDice(items, 'car'), Rigging.drivingSkillDice(items, 'helicopter'), Rigging.drivingSkillDice(items, 'motorcycle')], [5, 4, 0]);
  t.ok('the Driving Test matches the same way', /VehicleTypes\.drives\(vType, skill\.system\.skillName \|\| skill\.name\)/.test(sheet));

  /* ── The chase and weapon recoil ── */
  const chase = readSource('scripts/SR3EVehicleChase.js');
  t.ok('the chase reads the shared name', /ACTOR_TYPE_DEFAULT\[VehicleTypes\.norm\(vActor\.system\.vehicleType\)\]/.test(chase));
  const map = /const ACTOR_TYPE_DEFAULT = \{([^}]*)\}/.exec(chase)?.[1] ?? '';
  t.eq('…and has a default for every type', known.filter(v => !new RegExp(`\\b${v}:`).test(map)), []);
  t.eq('all watercraft triple recoil on Handling, not only boats (R3R p.136)', ['boat', 'ship', 'submarine', 'hovercraft', 'car'].map(v => VehicleWeaponRecoil.handlingFactor(v)), [3, 3, 3, 2, 1]);
}
