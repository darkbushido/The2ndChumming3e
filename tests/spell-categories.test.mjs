/** The Manipulation subtypes by name (`SpellCategories`) agree with every spell pack, both ways. */
import { readFileSync, readdirSync } from 'node:fs';
import { SpellCategories } from '../scripts/data/spell-categories.mjs';
export const name = 'spell-categories';
export async function run(t) {
  const root = new URL('../packs-src/', import.meta.url);
  const packs = [];
  for (const d of readdirSync(root).filter(x => /spells$/.test(x))) {
    for (const f of readdirSync(new URL(`${d}/`, root))) {
      const doc = JSON.parse(readFileSync(new URL(`${d}/${f}`, root), 'utf8')).doc;
      if (doc?.type === 'spell') packs.push(doc);
    }
  }
  const plain = ['Combat', 'Detection', 'Health', 'Illusion'];
  t.ok('the packs were read', packs.length > 200);
  t.eq('every subtype spell in the packs is in the list, with that category',
    packs.filter(s => !plain.includes(s.system.category) && SpellCategories.byName(s.name) !== s.system.category).map(s => s.name), []);
  t.eq('no Combat, Detection, Health or Illusion spell is', packs.filter(s => plain.includes(s.system.category) && SpellCategories.byName(s.name)).map(s => s.name), []);
  t.is('a learned Force in the name does not hide it', SpellCategories.byName('Fireball (F5)'), 'Elemental');
  t.is('the letter decides the four plain categories', SpellCategories.fromExport('H', 'Armor'), 'Health');
  t.is('an unknown spell goes by its letter', SpellCategories.fromExport('E', 'My Own Bolt'), 'Elemental');
}
