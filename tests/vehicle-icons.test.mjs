/**
 * Drone icons and the vehicle class badge · TODO 183 — `scripts/data/vehicle-icons.mjs` (`VehicleIcons`). Ruled by the
 * maintainer 2026-12-04: drones only take the icon as their picture (movement read from chassis art + name); vehicles
 * keep their model art and show a class-and-seats badge on the sheet.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VehicleIcons, DRONE_MOVES, VEHICLE_CLASSES } from '../scripts/data/vehicle-icons.mjs';
import { restockActorImage, allIconNames, ICON_DIR } from '../scripts/data/item-icons.mjs';
import { VEHICLE_ICONS, OUT } from '../tools/build-item-icons.mjs';

export const name = 'vehicle-icons';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const I = n => `${ICON_DIR}/${n}.svg`;
const ART = f => `systems/The2ndChumming3e/styles/textures/vehicles/${f}.svg`;
const drone = (name, img, token = null) => ({ type: 'vehicle', name, img, system: { vehicleType: 'drone' }, prototypeToken: token ? { texture: { src: token } } : undefined });

export async function run(t) {
  const cases = [
    ['MCT-Nissan Roto-Drone', 'helidrone-bone', 'rotor'], ['GM-Nissan Spotter', 'ductfan-bone', 'rotor'],
    ['Aztech Liebre RPV', 'fixedwing-graphite', 'fixedwing'], ['Sikorsky-Bell Microskimmer I', 'micro-bone', 'hover'],
    ['Ares Sentinel', 'ground-bone', 'wheeled'], ['Steel Lynx Ground Combat Drone', 'combat-rover-fieldgrey', 'wheeled'],
    ['IWS DLK MK 6', 'tracked-drone-orange', 'tracked'], ['Renraku Arachnoid Mini-drone', 'crawler-orange', 'walker'],
    ['Mitsuhama Butlerbot', 'anthro-matte', 'anthro'], ['Ares Arms Sentry II', 'sentry-fieldgrey', 'sentry'],
  ];
  for (const [n, art, want] of cases) t.is(`drone "${n}" (${art})`, VehicleIcons.droneMovement(drone(n, ART(art))), want);
  t.is('the token\'s chassis art wins once the picture is an icon', VehicleIcons.droneMovement(drone('X', I('drone-wheeled'), ART('helidrone-bone'))), 'rotor');
  t.is('a drone already on its icon keeps it (no flip on re-run)', VehicleIcons.droneMovement(drone('Aquatic Thing', I('drone-tracked'))), 'tracked');
  t.is('no art: the name — a boat', VehicleIcons.droneMovement(drone('Marine Patrol Drone', '')), 'boat');
  t.is('no art: the name — a VTOL', VehicleIcons.droneMovement(drone('Generic Surv. Drone VTOL', '')), 'rotor');
  t.is('nothing to go on: wheeled', VehicleIcons.droneMovement(drone('Zzz', '')), 'wheeled');

  const car = { type: 'vehicle', name: 'Ford Americar', img: ART('models/ford-americar'), system: { vehicleType: 'car', seating: 4 } };
  t.is('a vehicle keeps its art: no icon', VehicleIcons.iconOf(car), null);
  t.eq('…and gets a class-and-seats badge', VehicleIcons.badge(car), { icon: I('vehicle-car'), label: 'car', seats: 4 });
  t.eq('a helicopter\'s badge', VehicleIcons.badge({ type: 'vehicle', system: { vehicleType: 'helicopter', seating: 11 } }), { icon: I('vehicle-helicopter'), label: 'helicopter', seats: 11 });
  t.is('an unknown class reads as a car', VehicleIcons.badge({ type: 'vehicle', system: { vehicleType: 'zeppelin-ish', seating: 2 } }).label, 'car');
  t.is('a drone has no badge', VehicleIcons.badge(drone('X', '')), null);
  t.is('restockActorImage leaves a vehicle alone', restockActorImage(car), null);

  const stems = VehicleIcons.allNames();
  t.is('9 drone movements + 10 vehicle classes', stems.length, DRONE_MOVES.length + VEHICLE_CLASSES.length);
  t.ok('every icon is in allIconNames', stems.every(n => allIconNames().includes(n)));
  t.eq('every icon is drawn', stems.filter(n => !VEHICLE_ICONS[n]), []);
  t.eq('every icon is on disk', stems.filter(n => !existsSync(join(OUT, `${n}.svg`))), []);

  // Packs: every shipped drone on its movement icon, token still the chassis art; every vehicle untouched.
  const off = [], moves = new Set(), vehiclesOnIcons = [];
  for (const pack of readdirSync(join(ROOT, 'packs-src'))) for (const f of readdirSync(join(ROOT, 'packs-src', pack))) {
    const j = JSON.parse(readFileSync(join(ROOT, 'packs-src', pack, f), 'utf8'));
    const d = j.doc;
    if (d?.type !== 'vehicle' || !j._key.startsWith('!actors!')) continue;
    if (d.system?.vehicleType !== 'drone') { if (String(d.img).startsWith(`${ICON_DIR}/`)) vehiclesOnIcons.push(d.name); continue; }
    moves.add(VehicleIcons.droneMovement(d));
    if (VehicleIcons.fixActor(d)) off.push(`${pack}: ${d.name} ${d.img}`);
    if (String(d.prototypeToken?.texture?.src ?? '').startsWith(`${ICON_DIR}/`)) off.push(`${pack}: ${d.name} token is an icon`);
  }
  t.eq('every shipped drone shows its movement icon, its token the chassis art (run tools/apply-item-icons.mjs)', off.slice(0, 10), []);
  t.eq('no shipped vehicle was given an icon', vehiclesOnIcons, []);
  t.ok('the shipped drones use most movements', moves.size >= 7);

  t.eq('migration: a drone on its chassis art moves to its icon', VehicleIcons.fixActor(drone('X', ART('helidrone-bone'))), { img: I('drone-rotor') });
  t.eq('…on the old drone texture too (via its name)', VehicleIcons.fixActor(drone('Roto VTOL', 'systems/The2ndChumming3e/styles/textures/drone-default.webp')), { img: I('drone-rotor') });
  t.is('…a picture someone chose is kept', VehicleIcons.fixActor(drone('X', 'worlds/test/my-drone.webp')), null);
  t.is('…a per-model picture is kept', VehicleIcons.fixActor(drone('X', ART('models/some-drone'))), null);
  t.is('…idempotent', VehicleIcons.fixActor(drone('X', I('drone-rotor'), ART('helidrone-bone'))), null);
  t.is('…vehicles untouched', VehicleIcons.fixActor({ ...car, img: '' }), null);
  const mig = readFileSync(join(ROOT, 'scripts', 'SR3EMigrations.js'), 'utf8');
  t.ok('a 0.10.0 migration runs VehicleIcons.fixActor', /version: '0\.10\.0',[\s\S]{0,900}fixActor: actor => VehicleIcons\.fixActor\(actor\)/.test(mig));
  const sheet = readFileSync(join(ROOT, 'scripts', 'sheets', 'SR3EVehicleSheet.js'), 'utf8');
  t.ok('the vehicle sheet shows the badge under the portrait', /_classBadge\(actor\)/.test(sheet) && /VehicleIcons\.badge\(actor\)/.test(sheet));
}
