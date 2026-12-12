/** Zoé armour: spelling, one pack entry each, and owned copies · CC p.49. */
import { readdirSync, readFileSync } from 'node:fs';
import { ZoeArmor, MOVED_IDS } from '../scripts/data/zoe-armor.mjs';
import { ArmorArt } from '../scripts/data/armor-art.mjs';
import { normName } from '../tools/build-default-gear.mjs';

export const name = 'zoe-armor';

export async function run(t) {
  const dir = new URL('../packs-src/sr3e-cc-armor/', import.meta.url);
  const docs = readdirSync(dir).map(f => JSON.parse(readFileSync(new URL(f, dir), 'utf8')).doc);
  const zoe = docs.filter(d => /^Zo/.test(d.name));
  t.eq('five Zoé pieces, one entry each, on the kept ids', zoe.map(d => d._id).sort(), Object.values(MOVED_IDS).sort());
  t.ok('all spelled Zoé', zoe.every(d => d.name.startsWith('Zoé ')));
  t.ok('no U+FFFD in the pack', !docs.some(d => JSON.stringify(d).includes('\uFFFD')));
  t.ok('each has its picture', zoe.every(d => ArmorArt.pictureOf(d.name)));
  t.is('the gear generator sees upstream "Zoe" as already shipped', normName('Zoé "Futura" Blazer'), normName('Zoe "Futura" Blazer'));

  const pack = 'Compendium.The2ndChumming3e.sr3e-cc-armor.Item.';
  for (const old of ['Zoe', 'Zo\uFFFD']) {
    t.eq(`an owned ${old} copy is renamed`, ZoeArmor.fixItem({ type: 'armor', name: `${old} "Futura" Blazer`, system: { legality: 'Legal' } }),
      { name: 'Zoé "Futura" Blazer' });
  }
  t.eq('a deleted source, a dead picture and a blank legality follow',
    ZoeArmor.fixItem({ type: 'armor', name: 'My suit', img: 'systems/The2ndChumming3e/styles/armor/zo-futura-blazer.webp',
      _stats: { compendiumSource: `${pack}e19c10af8e377feb` }, system: {} }),
    { img: 'systems/The2ndChumming3e/styles/armor/zoe-futura-blazer.webp', '_stats.compendiumSource': `${pack}sr3e-armor-0133`, 'system.legality': 'Legal' });
  t.eq('idempotent', ZoeArmor.fixItem({ type: 'armor', name: 'Zoé "Futura" Blazer', system: { legality: 'Legal' } }), null);
  t.eq('other items are left alone', ZoeArmor.fixItem({ type: 'gear', name: 'Zoe "Futura" Blazer' }), null);
}
