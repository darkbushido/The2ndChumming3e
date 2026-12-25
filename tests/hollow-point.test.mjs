/** Hollow point rounds · Cannon Companion p.38 (the maintainer asked for them 2026-12-24). */
import { readFileSync, readdirSync } from 'node:fs';
import { readSource } from './helpers/source.mjs';
import { HollowPoint } from '../scripts/data/hollow-point.mjs';
import { AmmoStock } from '../scripts/data/ammo-stock.mjs';
import { WeaponDescriptions } from '../scripts/data/weapon-descriptions.mjs';
import { SR3E } from '../scripts/config.js';

export const name = 'hollow-point';

export async function run(t) {
  const on = (power, ballistic, impact, isVehicle) => { const r = HollowPoint.resolve({ power, ballistic, impact, isVehicle }); return [r.power, r.ballistic, r.impact]; };
  t.is('the attack gets +1 Power', SR3E.ammoTypes.hollowPoint?.powerMod, 1);
  t.eq('unarmoured: +3 in all, so two more on the +1', on(7, 0, 0), [9, 0, 0]);
  t.eq('armoured: Ballistic and Impact together, no more Power', on(7, 5, 3), [7, 8, 8]);
  t.eq('Impact alone is armour', on(7, 0, 2), [7, 2, 2]);
  t.eq('a vehicle keeps its Armor, counted once', on(4, 3, 3, true), [4, 3, 3]);
  t.is('the generator\'s clip is hollow point', AmmoStock.fromName('35-Rnd Clip (Hollow Point)')?.ammoType, 'hollowPoint');

  const src = readSource('scripts/documents/SR3EActor.js');
  t.ok('the soak card asks for it, vehicle or not', /HollowPoint\.resolve\(\{ power: stagedPower, ballistic, impact, isVehicle: this\.type === 'vehicle' \}\)/.test(src));
  t.ok('…and the raised Power reaches the card, the Roll to Resist payload and the batch row', /const \{ stagedPower, resistName, body/.test(src)
    && /const \{ resistAttr, stagedPower, ballistic/.test(src) && /incoming: `\$\{s\.stagedPower\}/.test(src));

  /* ── Clips already owned ── */
  const describe = i => WeaponDescriptions.fixItem(i)?.['system.description'];
  const old = { type: 'ammunition', name: '35-Rnd Clip (Hollow Point)', system: { ammoType: 'regular', countedIn: 'reloads', roundsPerReload: 35, loadMechanism: 'c', bookPage: 'cc.38',
    notes: '<p>Mine.</p><p>Hollow Point rounds — a type this system does not model; its rules are the GM\'s (cc.38).</p>', description: '<p>Its special effect is not a type this system models, so the GM applies it by hand.</p>' } };
  const fix = HollowPoint.fixItem(old, describe);
  t.eq('an owned clip becomes hollow point and keeps the GM\'s own note', [fix['system.ammoType'], fix['system.notes']], ['hollowPoint', '<p>Mine.</p>']);
  t.ok('…its generated description says it is automated', /Automated: the \+1 Power/.test(fix['system.description']) && !/by hand/.test(fix['system.description']));
  t.is('once', HollowPoint.fixItem({ ...old, system: { ...old.system, ammoType: 'hollowPoint' } }, describe), null);
  t.is('a type the GM chose stays', HollowPoint.fixItem({ ...old, system: { ...old.system, ammoType: 'apds' } }, describe), null);
  t.is('a plain clip stays', HollowPoint.fixItem({ ...old, name: '35-Rnd Clip (Regular)' }, describe), null);
  t.ok('a GM\'s own description is not touched', !('system.description' in HollowPoint.fixItem({ ...old, system: { ...old.system, description: '<p>Loot.</p>' } }, describe)));

  const dir = new URL('../packs-src/sr3e-cc-ammunition/', import.meta.url);
  const shipped = readdirSync(dir).filter(f => /hollow-point/.test(f)).map(f => JSON.parse(readFileSync(new URL(f, dir), 'utf8')).doc);
  t.ok('all 25 shipped rounds are the type, and none leaves it to the GM', shipped.length === 25
    && shipped.every(d => d.system.ammoType === 'hollowPoint' && !/does not model|by hand|Not one of the types/.test(d.system.notes + d.system.description)));
}
