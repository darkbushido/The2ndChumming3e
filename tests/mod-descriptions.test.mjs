/**
 * Every weapon accessory and vehicle mod says what it does at the table and in this system · TODO 320 (the maintainer,
 * 2026-11-24: "the weapon and vehicle modifications don't have decent descriptions as to what they do in the system").
 */
import { readFileSync, readdirSync } from 'node:fs';
import { ModDescriptions, MOD_DESCRIPTIONS } from '../scripts/data/mod-descriptions.mjs';
import { ModRatings } from '../scripts/data/mod-ratings.mjs';
import { ItemMods } from '../scripts/data/item-mods.mjs';

export const name = 'mod-descriptions';

const PACKS = new URL('../packs-src/', import.meta.url);
const mods = () => {
  const out = [];
  for (const pack of readdirSync(PACKS)) for (const f of readdirSync(new URL(`${pack}/`, PACKS)).filter(x => x.endsWith('.json'))) {
    const j = JSON.parse(readFileSync(new URL(`${pack}/${f}`, PACKS), 'utf8'));
    const d = j.doc;
    if (d?.system && (d.type === 'vehiclemod' || (d.system.modFor === 'weapon' && d.type !== 'firearm'))) out.push({ pack, d });
  }
  return out;
};

export async function run(t) {
  const all = mods();
  t.ok('the packs carry the weapon accessories and vehicle mods', all.length >= 180);
  const missing = all.filter(({ d }) => !ModDescriptions.entryOf(d)).map(({ d }) => d.name);
  t.eq('every one has a description entry', missing, []);
  const noNote = all.filter(({ d }) => !ModDescriptions.hasNote(d.system.description)).map(({ pack, d }) => `${pack}: ${d.name}`);
  t.eq('every one carries the note in packs-src (node tools/fill-mod-descriptions.mjs)', noNote, []);
  const stale = all.filter(({ d }) => ModDescriptions.withNote(d) !== d.system.description).map(({ d }) => d.name);
  t.eq('no note is stale against the table', stale, []);

  for (const [k, v] of Object.entries(MOD_DESCRIPTIONS)) {
    if (!/^(SR3|CC|M&M|R3R|TWL|SOTA64|FRA) pp?\.\d/.test(v.book)) t.ok(`${k} cites a book and printed page`, false);
    if (!v.does || !/Automated:/.test(v.sys)) t.ok(`${k} says what it does and what the system automates`, false);
  }

  // The Mount: line is still read after the note is added (ItemMods.mountsOf reads the description).
  const vent = { type: 'gear', name: 'Laser Sight (Weapon)', system: { modFor: 'weapon', description: '<p><strong>Mount:</strong> Top/Under</p>' } };
  const withNote = { ...vent, system: { description: ModDescriptions.withNote(vent) } };
  t.eq('the Mount: line survives the note', ItemMods.mountsOf(withNote), ItemMods.mountsOf(vent));
  t.ok('withNote is idempotent', ModDescriptions.withNote(withNote) === withNote.system.description);

  // Migration: fills once, never over a note already there.
  t.ok('fillDelta fills a blank owned copy', !!ModDescriptions.fillDelta({ type: 'vehiclemod', name: 'Crash Cages (Vehicle)', system: { description: '' } }));
  t.is('fillDelta leaves a noted copy alone', ModDescriptions.fillDelta(withNote), null);
  t.is('fillDelta ignores an unknown item', ModDescriptions.fillDelta({ type: 'gear', name: 'Medkit', system: { description: '' } }), null);
  t.is('fillDelta ignores a firearm of a mod\'s name', ModDescriptions.fillDelta({ type: 'firearm', name: 'Silencer', system: {} }), null);
  t.is('fillDelta ignores the plain SR3 Grapple Gun (not a weapon mod)', ModDescriptions.fillDelta({ type: 'gear', name: 'Grapple Gun', system: { description: '' } }), null);

  // A Level change replaces the description; the note rides across.
  const gv = { type: 'gear', name: 'Gas Vent (Weapon)', system: { category: 'Firearms Accessories', modFor: 'weapon', rating: 2, description: '' } };
  gv.system.description = ModDescriptions.withNote(gv);
  const d = ModRatings.ratingChange(gv, 3);
  t.ok('a Gas Vent level change sets the level\'s text', /Barrel/.test(d['system.description'] ?? ''));
  t.ok('…and keeps the note', ModDescriptions.hasNote(d['system.description']));

  // R3R p.154, checked against the page image: a sidecar costs Economy too, and its cargo space is not added for you.
  for (const [size, h, cf] of [['Small', 1, 6], ['Medium', 1, 8], ['Large', 2, 12]]) {
    const v = MOD_DESCRIPTIONS[`vehiclemod|${size} Sidecar`];
    t.ok(`${size} Sidecar: Handling +${h}, ${cf} CF, Speed −15, Economy −10% (R3R p.154)`,
      v.does.includes(`Handling +${h}, ${cf} CF, Speed −15, Economy −10%`));
    t.ok(`${size} Sidecar: Economy and cargo space are by hand`, /By hand:.*Economy.*cargo space/.test(v.sys));
  }

  // Book-checked figures the PDFs settled (R3R p.126 image: ×2.5, 20 charges).
  t.ok('Nitrous: 2.5× and 20 charges (R3R p.126)', /2\.5×/.test(MOD_DESCRIPTIONS['vehiclemod|Nitrous Oxide Injectors'].does)
    && /20 charges/.test(MOD_DESCRIPTIONS['vehiclemod|Nitrous Oxide Injectors'].does));
}
