/**
 * What is used up when it is used — a sling is not (TODO 363, CC p.13).
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ThrownWeapons } from '../scripts/data/thrown-weapons.mjs';
import { SR3E } from '../scripts/config.js';
import { readSourceDir } from '../tools/lib/pack-source.mjs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
installGame({ sr3e: { SR3E } });
const { SR3EItem } = await import('../scripts/documents/SR3EItem.js');

export const name = 'thrown-weapons';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(ROOT, p), 'utf8');

export async function run(t) {
  const used = (type, nm, category) => ThrownWeapons.isConsumed({ type, name: nm, system: { category } }, SR3E.thrownCategories);
  t.ok('a shuriken is thrown away', used('projectile', 'Shuriken', 'SH'));
  t.ok('a thrown knife is', used('thrown', 'Knife', 'TK'));
  t.ok('a Sling Shot is not, though it shares the shuriken code', !used('projectile', 'Sling Shot', 'SH'));
  t.ok('…nor "Slingshot", nor the imported name', !used('projectile', 'Slingshot', 'SH') && !used('projectile', 'Sling Shot (for 3 STR)(SH)', 'SH'));
  t.ok('a bow is not', !used('projectile', 'Bow', 'Bow'));
  t.ok('a sling stone is', used('projectile', 'Sling Stones', 'other'));

  // Every sling the packs ship is kept in the hand.
  const slings = [...readSourceDir(join(ROOT, 'packs-src', 'sr3e-cc-projectiles')).values()].filter(d => /sling/i.test(d.name));
  t.ok('the packs ship slings', slings.length > 1);
  t.is('none is consumed', slings.filter(d => ThrownWeapons.isConsumed(d, SR3E.thrownCategories)).map(d => d.name).join(), '');

  t.ok('the item asks', /_isConsumable\(\) \{\s*return ThrownWeapons\.isConsumed\(this,/.test(read('scripts/documents/SR3EItem.js')));
  t.ok('the canvas attack list asks', /const consumable = ThrownWeapons\.isConsumed\(i,/.test(read('scripts/sr3e.js')));
  t.is('both sheet lists keep a sling with the bows', read('scripts/sheets/SR3EActorSheet.js').match(/ThrownWeapons\.isSling\(i\)/g)?.length, 2);

  // TODO 411 (CC p.13): a sling is a projectile weapon; `SH` is only its range.
  const rolls = item => SR3EItem.prototype._getWeaponSkill.call({ ...item, _getWeaponCode: () => item.system.category });
  t.eq('every shipped sling rolls Projectile Weapons', slings.map(rolls).filter(x => x !== 'Projectile Weapons'), []);
  t.is('a shuriken still rolls Throwing Weapons', rolls({ type: 'projectile', name: 'Shuriken', system: { category: 'SH' } }), 'Throwing Weapons');
  const shots = slings.filter(d => d.name === 'Sling Shot');
  t.eq('the pack says so', shots.filter(d => d.system.skill !== 'Projectile Weapons' || !d.system.description.includes('(Projectile Weapons)')).map(d => d._id), []);
  t.eq('…and keeps the shuriken range', shots.filter(d => d.system.category !== 'SH').map(d => d._id), []);

  const owned = (name, description) => ({ type: 'projectile', name, system: { category: 'SH', description } });
  const stale = '<p>My note.</p><p>Roll it from the sheet (Throwing Weapons): range.</p>';
  t.is('the migration moves only the old sentence', ThrownWeapons.fixItem(owned('Sling Shot', stale))?.['system.description'],
    '<p>My note.</p><p>Roll it from the sheet (Projectile Weapons): range.</p>');
  t.is('…once', ThrownWeapons.fixItem(owned('Sling Shot', stale.replace('Throwing', 'Projectile'))), null);
  t.is('…leaves a GM\'s own text', ThrownWeapons.fixItem(owned('Sling Shot', '<p>House rule.</p>')), null);
  t.is('…and a shuriken', ThrownWeapons.fixItem(owned('Shuriken', stale)), null);
  t.ok('the migration runs it', /fixItem: item => ThrownWeapons\.fixItem\(item\)/.test(read('scripts/SR3EMigrations.js')));
}
