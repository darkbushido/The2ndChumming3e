/**
 * Every piece of general gear and armour in the core, Cannon Companion and M&M packs says what it does at the table and in
 * this system · TODO NNN (the maintainer, 2026-11-24: descriptions on all gear, shipping in 0.9.2).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { GearDescriptions, entryOf, armourFamily, citation } from '../scripts/data/gear-descriptions.mjs';

export const name = 'gear-descriptions';

const PACKS = new URL('../packs-src/', import.meta.url);
const COVERED = ['sr3e-sr3-armor', 'sr3e-cc-armor', 'sr3e-sr3-gear', 'sr3e-cc-gear', 'sr3e-mm-gear'];
const items = pack => readdirSync(new URL(`${pack}/`, PACKS)).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(readFileSync(new URL(`${pack}/${f}`, PACKS), 'utf8')))
  .filter(j => /^!items!/.test(j._key)).map(j => j.doc);

export async function run(t) {
  for (const pack of COVERED) {
    const all = items(pack).filter(d => d?.system && d.system.modFor !== 'weapon');
    t.ok(`${pack} has items`, all.length > 0);
    const field = d => (d.type === 'armor' ? 'notes' : 'description');
    const bare = all.filter(d => !GearDescriptions.hasNote(d.system[field(d)])).map(d => d.name);
    t.eq(`${pack}: every item carries the note (node tools/write-gear-descriptions.mjs)`, bare, []);
    const noCite = all.filter(d => !citation(d.system.bookPage)).map(d => d.name);
    t.eq(`${pack}: every note cites a book and printed page`, noCite, []);
  }

  // Armour text is built from the item's own numbers, so it never disagrees with the sheet.
  const jacket = { type: 'armor', name: 'Armor Jacket', system: { ballistic: 5, impact: 3, concealability: '4', bookPage: 'sr3.284' } };
  const text = GearDescriptions.withNote(jacket);
  t.ok('armour note states its Ballistic and Impact', /Ballistic 5 \/ Impact 3/.test(text));
  t.ok('armour note cites the page', /SR3 p\.284/.test(text));
  t.eq('clothing with no protection is clothing', armourFamily({ name: 'Fine Clothing', system: { ballistic: 0, impact: 0 } }), 'clothing');
  t.eq('a shield is a shield', armourFamily({ name: 'Riot Shield, Large', system: { ballistic: 2, impact: 3 } }), 'shield');
  t.ok('hardened armour says so', /hardened/.test(GearDescriptions.withNote({ type: 'armor', name: 'Light Military Armor', system: { ballistic: 7, impact: 6, hardened: true, bookPage: 'cc.51' } })));

  // Fill, never overwrite; idempotent; weapon accessories are left to mod-descriptions.
  const kept = { type: 'gear', name: 'Binoculars', system: { description: 'GM text', bookPage: 'sr3.290' } };
  const d = GearDescriptions.fillDelta(kept);
  t.ok('an existing description is kept above the note', d['system.description'].startsWith('GM text\n'));
  t.eq('a note already there is left alone', GearDescriptions.fillDelta({ ...kept, system: { ...kept.system, description: d['system.description'] } }), null);
  t.eq('armour goes in notes, not description', Object.keys(GearDescriptions.fillDelta(jacket)), ['system.notes']);
  t.eq('a weapon accessory is not ours', entryOf({ type: 'gear', name: 'Laser Sight (Weapon)', system: { modFor: 'weapon', bookPage: 'sr3.282' } }), null);
  t.eq('a GM\'s own gear (no book page) is untouched', entryOf({ type: 'gear', name: 'My Widget', system: {} }), null);
  t.eq('shipped Matrix gear keeps its own text', entryOf({ type: 'gear', name: 'Battery Pack', system: { bookPage: 'mat.169' } }), null);
  t.eq('an unmatched, already-described item gets no generic note', GearDescriptions.fillDelta({ type: 'gear', name: 'Mystery', system: { description: 'x', bookPage: 'sr3.1' } }), null);
}
