/**
 * Every pack weapon, melee weapon, projectile, round and vehicle weapon says what it is and what the system does with it
 * (0.9.2, TODO NNN — the maintainer, 2026-11-24: descriptions on ALL gear).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { WeaponDescriptions } from '../scripts/data/weapon-descriptions.mjs';
import { WEAPON_EFFECTS } from '../scripts/data/weapon-effects.mjs';

export const name = 'weapon-descriptions';

const PACKS = new URL('../packs-src/', import.meta.url);
const LIST = ['sr3e-sr3-firearms', 'sr3e-cc-firearms', 'sr3e-tss-firearms', 'sr3e-sota2-firearms', 'sr3e-sr3-melee', 'sr3e-cc-melee',
  'sr3e-mm-melee', 'sr3e-sr3-projectiles', 'sr3e-cc-projectiles', 'sr3e-sr3-ammunition', 'sr3e-cc-ammunition', 'sr3e-mm-ammunition',
  'sr3e-r3-vehicle-weapons', 'sr3e-twl-vehicle-weapons'];
const load = pack => readdirSync(new URL(`${pack}/`, PACKS)).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(readFileSync(new URL(`${pack}/${f}`, PACKS), 'utf8')).doc).filter(d => d?.system);

export async function run(t) {
  const all = LIST.flatMap(p => load(p).map(d => ({ pack: p, d })));
  t.ok('the packs carry the items', all.length >= 700);
  t.eq('every item has an entry', all.filter(({ d }) => !WeaponDescriptions.entryOf(d)).map(({ d }) => d.name), []);
  t.eq('every item carries the note in packs-src (node tools/write-weapon-descriptions.mjs)',
    all.filter(({ d }) => !WeaponDescriptions.hasNote(d.system.description)).map(({ pack, d }) => `${pack}: ${d.name}`), []);
  t.eq('no pack note is stale against the builder',
    all.filter(({ d }) => WeaponDescriptions.noteFor(WeaponDescriptions.entryOf(d)) !== d.system.description).map(({ d }) => d.name), []);

  for (const { d } of all) {
    const e = WeaponDescriptions.entryOf(d);
    if (!/(SR3|CC|TSS|SotA2063|SotA2064|M&M|R3R|TWL) pp?\.\d/.test(e.book)) t.ok(`${d.name} cites a book and printed page`, false);
    if (!/Automated:|By hand:|GM|Counted as a stock item/.test(e.sys)) t.ok(`${d.name} says what the system does`, false);
  }
  t.eq('every effect table key names a real pack item',
    Object.keys(WEAPON_EFFECTS).filter(k => !all.some(({ d }) => `${d.type}|${d.name}` === k)), []);
  t.eq('every effect cites a printed page', Object.entries(WEAPON_EFFECTS).filter(([, v]) => !/\bp+\.\d/.test(v.book)).map(([k]) => k), []);

  // Migration: fills a blank, never a GM's own text, never a homebrew item.
  const gun = all.find(({ d }) => d.type === 'firearm').d;
  t.ok('fixItem fills a blank known item', !!WeaponDescriptions.fixItem({ ...gun, system: { ...gun.system, description: '' } }));
  t.is('fixItem leaves a GM\'s text alone', WeaponDescriptions.fixItem({ ...gun, system: { ...gun.system, description: '<p>My house rule.</p>' } }), null);
  t.is('fixItem is idempotent', WeaponDescriptions.fixItem({ ...gun, system: { ...gun.system, description: WeaponDescriptions.noteFor(WeaponDescriptions.entryOf(gun)) } }), null);
  t.is('fixItem skips a homebrew item (no book page)', WeaponDescriptions.fixItem({ ...gun, system: { ...gun.system, bookPage: '', description: '' } }), null);
  t.is('fixItem ignores other item types', WeaponDescriptions.fixItem({ type: 'gear', name: 'Medkit', system: { bookPage: 'sr3.1', description: '' } }), null);

  // Book-checked figures (SR3 p.116 ammunition).
  const ammo = type => WeaponDescriptions.entryOf({ type: 'ammunition', name: 'x', system: { bookPage: 'sr3.281', ammoType: type, countedIn: 'reloads', roundsPerReload: 10, loadMechanism: 'c' } });
  t.ok('explosive: +1 Power', /Power by 1\b/.test(ammo('explosive').does));
  t.ok('EX explosive: +2 Power', /Power by 2\b/.test(ammo('exExplosive').does));
  t.ok('gel: −2 Power and Stun', /2 off the Power/.test(ammo('gel').does) && /Stun/.test(ammo('gel').does));
  t.ok('APDS halves Ballistic', /halve/.test(ammo('apds').does));

  // The field must EXIST on the data model, or Foundry drops it on import and on every migration write — the 0.9.2
  // migration then re-wrote the same 14 owned weapons on every run (e2e migrations.spec "a second run is a no-op").
  const models = readFileSync(new URL('../scripts/data/ItemDataModels.js', import.meta.url), 'utf8');
  const sheet = readFileSync(new URL('../scripts/sheets/SR3EItemSheet.js', import.meta.url), 'utf8');
  const CLASS = { firearm: 'FirearmData', melee: 'MeleeData', projectile: 'ProjectileData', ammunition: 'AmmunitionData',
    vehicleweapon: 'VehicleWeaponData' };
  t.eq('every described type is mapped to its model', Object.keys(CLASS).sort(), [...WeaponDescriptions.TYPES].sort());
  for (const [type, cls] of Object.entries(CLASS)) {
    const body = models.slice(models.indexOf(`class ${cls} `)).split(/\n}\n/)[0];
    t.ok(`${cls} declares system.description`, /\n\s*description:\s*new HTMLField/.test(body));
    const c = sheet.slice(sheet.indexOf(`case '${type}'`)).split(/\n\s*case '/)[0];
    t.ok(`the ${type} sheet shows the description`, c.includes('this._description(s.description)'));
  }
}
