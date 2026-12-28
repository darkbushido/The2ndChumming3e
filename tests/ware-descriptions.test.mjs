/**
 * Cyberware, bioware, drugs and medical gear each say what they do at the table and in this system (the maintainer,
 * 2026-11-24: descriptions on all gear, 0.9.2).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { WareDescriptions, WARE_TYPES } from '../scripts/data/ware-descriptions.mjs';

export const name = 'ware-descriptions';

const PACKS = new URL('../packs-src/', import.meta.url);
const WARE = ['sr3e-sr3-cyberware', 'sr3e-mm-cyberware', 'sr3e-tss-cyberware', 'sr3e-mm-bioware', 'sr3e-sota-bioware',
  'sr3e-sr3-drugs', 'sr3e-mm-drugs', 'sr3e-tal-drugs', 'sr3e-sr3-medical', 'sr3e-mm-medical'];
const items = () => {
  const out = [];
  for (const pack of WARE) for (const f of readdirSync(new URL(`${pack}/`, PACKS)).filter(x => x.endsWith('.json'))) {
    const d = JSON.parse(readFileSync(new URL(`${pack}/${f}`, PACKS), 'utf8')).doc;
    if (d?.system) out.push({ pack, d });
  }
  return out;
};

export async function run(t) {
  const all = items();
  t.ok('the ten ware packs carry their items', all.length >= 500);
  t.eq('every item has an "at the table" sentence', all.filter(({ d }) => !WareDescriptions.effectOf(d)).map(({ pack, d }) => `${pack}: ${d.name}`), []);
  t.eq('every item carries the note in packs-src (node tools/fill-ware-descriptions.mjs)',
    all.filter(({ d }) => !WareDescriptions.hasNote(WareDescriptions.textOf(d))).map(({ pack, d }) => `${pack}: ${d.name}`), []);
  t.eq('no note is stale', all.filter(({ d }) => WareDescriptions.withNote(d) !== WareDescriptions.textOf(d)).map(({ d }) => d.name), []);
  t.eq('every note cites a book page', all.filter(({ d }) => !/<em>\(/.test(WareDescriptions.textOf(d))).map(({ d }) => d.name), []);
  t.eq('every note says what the system automates', all.filter(({ d }) => !/Automated:/.test(WareDescriptions.textOf(d))).map(({ d }) => d.name), []);

  // Medical items and drugs have no `description` in their data model, only `notes`. A note written to `description` is dropped, so
  // the 0.10.0 migration rewrote it on every run (the migrations e2e spec, 2026-12-14) and nobody ever saw it.
  t.eq('a medical item keeps its note in notes', WareDescriptions.fieldOf({ type: 'medical' }), 'notes');
  t.eq('…so does a drug', WareDescriptions.fieldOf({ type: 'drug' }), 'notes');
  t.eq('…ware keeps description', WareDescriptions.fieldOf({ type: 'cyberware' }), 'description');
  t.eq('no shipped medical item or drug carries a dead description key',
    all.filter(({ d }) => ['medical', 'drug'].includes(d.type) && 'description' in d.system).map(({ d }) => d.name), []);
  // …and in general: the field each type's note is written to is one its data model declares.
  const models = readFileSync(new URL('../scripts/data/ItemDataModels.js', import.meta.url), 'utf8').split(/\nexport class /);
  const declares = (type, field) => new RegExp(`^\\s{6}${field}:`, 'm').test(models.find(m => m.toLowerCase().startsWith(`${type}data `)) ?? '');
  t.eq('the note goes to a field the data model has', WARE_TYPES.filter(type => !declares(type, WareDescriptions.fieldOf({ type }))), []);
  const patch = { type: 'medical', name: 'Trauma Patch', system: { category: 'Biotech', bookPage: 'sr3.304', notes: '' } };
  const delta = WareDescriptions.fillDelta(patch);
  t.eq('the migration writes a medical note to notes', Object.keys(delta ?? {}), ['system.notes']);
  t.is('…and once written, a second run writes nothing', WareDescriptions.fillDelta({ ...patch, system: { ...patch.system, notes: delta['system.notes'] } }), null);

  // The existing text is kept, above the note.
  const bone = { type: 'cyberware', name: 'Bone Lace, Plastic', system: { cyberwareCategory: 'Bodyware', essenceCost: 0.5, mods: '+1BOD,', bookPage: 'sr3.302', grade: 'Standard', description: 'Unarmed = (STR+2)M Stun, +1BOD' } };
  const out = WareDescriptions.withNote(bone);
  t.ok('the curator\'s line stays first', out.startsWith('Unarmed = (STR+2)M Stun, +1BOD\n'));
  t.ok('Mods the system parses are stated (+1 Body)', /\+1 Body/.test(out));
  t.ok('the page is the item\'s own', /SR3 p\.302/.test(out));
  t.ok('withNote is idempotent', WareDescriptions.withNote({ ...bone, system: { ...bone.system, description: out } }) === out);

  // A drug's record: Jazz shows its DRUG_EFFECTS numbers.
  const jazz = { type: 'drug', name: 'Jazz', system: { category: 'Stimulants', addiction: '4M/5P', tolerance: '2', bookPage: 'mm.119', notes: '' } };
  t.ok('Jazz states +2 Quickness and an extra Initiative die', /\+2 Quickness, \+1 Initiative dice/.test(WareDescriptions.withNote(jazz)));
  t.ok('a pump is a triggered augmentation', /triggered augmentation/.test(WareDescriptions.withNote({ type: 'bioware', name: 'Adrenal Pump [1](trig)', system: { biowareCategory: 'Standard', bioIndex: 1.25, bookPage: 'mm.064', description: '' } })));

  // Migration: fills once, never over a note, ignores other types.
  t.ok('fillDelta fills a blank owned copy', !!WareDescriptions.fillDelta(jazz));
  const noted = { ...jazz, system: { ...jazz.system, notes: WareDescriptions.withNote(jazz) } };
  t.is('fillDelta leaves a noted copy alone', WareDescriptions.fillDelta(noted), null);
  t.is('fillDelta ignores a gear item', WareDescriptions.fillDelta({ type: 'gear', name: 'Medkit', system: { description: '' } }), null);
  const gm = { ...jazz, system: { ...jazz.system, notes: 'GM: my house rule' } };
  t.ok('fillDelta appends after a GM\'s text', !!WareDescriptions.fillDelta(gm)?.['system.notes']?.startsWith('GM: my house rule\n'));
}
