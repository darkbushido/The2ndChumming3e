/**
 * Core-book corrections of the 0.9.2 rules check: the packs carry the book's figures, and the world migration corrects an
 * owned copy that still holds the old shipped one — leaving a GM's own number, and idempotent.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { BookCorrections092, LEVEL_ROWS } from '../scripts/data/book-corrections-092.mjs';
import { penalty } from '../scripts/data/clip-conceal.mjs';

export const name = 'book-corrections-092';

const PACKS = new URL('../packs-src/', import.meta.url);

function allDocs() {
  const out = [];
  for (const p of readdirSync(PACKS)) {
    const dir = new URL(`${p}/`, PACKS);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter(x => x.endsWith('.json'))) {
      try { const d = JSON.parse(readFileSync(new URL(f, dir), 'utf8')).doc; if (d?.name) out.push(d); } catch { /* not a document */ }
    }
  }
  return out;
}

/** A copy of a shipped document as the OLD packs had it: the table's `from` values written back in. */
function oldCopy(rows) {
  const doc = { name: rows[0].name, type: rows[0].type, system: {} };
  for (const r of rows) {
    let o = doc.system;
    const keys = r.field.split('.');
    for (const k of keys.slice(0, -1)) o = o[k] ??= {};
    o[keys.at(-1)] = r.from;
  }
  return doc;
}

export async function run(t) {
  const { ROWS, valueAt } = BookCorrections092;
  t.ok('the table is not empty', ROWS.length > 200);
  t.eq('no row changes nothing', ROWS.filter(r => String(r.from) === String(r.to)).map(r => `${r.name}.${r.field}`), []);

  // ── The packs: every row's document now carries the book's figure, and none still carries the old one.
  const docs = allDocs();
  const missing = [], stale = [];
  // A rated family is ONE pack document (its lowest level); the other levels live in the level table the builder writes.
  const levels = JSON.parse(readFileSync(new URL('../tools/data/collapsed-mods.json', import.meta.url), 'utf8')).families;
  const table = n => Object.values(Object.entries(levels).find(([k]) => k === `gear|${n}`)?.[1]?.levels ?? {});
  t.eq('every other level of a rated family is corrected in the level table',
    LEVEL_ROWS.filter(r => !table(r.name).some(l => l.cost === r.to)).map(r => `${r.name} → ${r.to}`), []);
  for (const r of ROWS.filter(x => !LEVEL_ROWS.includes(x))) {
    const named = docs.filter(d => d.type === r.type && d.name === (r.field === 'name' ? r.to : r.name));
    if (!named.some(d => String(valueAt(d, r.field)) === String(r.to))) missing.push(`${r.name}.${r.field} → ${r.to}`);
    if (r.field !== 'name' && named.some(d => String(valueAt(d, r.field)) === String(r.from))) stale.push(`${r.name}.${r.field} still ${r.from}`);
  }
  t.eq('every row\'s pack document carries the corrected figure', missing, []);
  t.eq('no pack document still carries a corrected figure', stale, []);
  t.ok('the old Cybercam name is gone from the packs', !docs.some(d => d.name === 'Sony CB500 Cybercam'));

  // A prepacked Hi-C clip is 9 per 10, less SR3 p.281's footnote for the extra rounds.
  const hiC = docs.filter(d => d.type === 'ammunition' && /^\d+-Rnd Clip \(Hi-C\)$/.test(d.name));
  t.ok('the packs carry the Hi-C clips', hiC.length >= 24);
  t.eq('each Hi-C clip is 9 less the footnote', hiC.filter(d => d.system.concealability !== String(9 - penalty(/^\d+/.exec(d.name)[0]))).map(d => d.name), []);

  // ── The migration function.
  const camo = ROWS.filter(r => r.name === 'Camo Jacket (Desert)');
  const old = oldCopy(camo);
  const delta = BookCorrections092.fixItem(old);
  t.eq('an old Camo Jacket is corrected to the book (5/3/2, 5/36 hrs, 1,200)', delta,
    { 'system.ballistic': 5, 'system.impact': 3, 'system.weight': 2, 'system.availability': '5/36hrs', 'system.cost': 1200 });
  const after = structuredClone(old);
  for (const [k, v] of Object.entries(delta ?? {})) after.system[k.replace('system.', '')] = v;
  t.eq('a second run changes nothing (idempotent)', BookCorrections092.fixItem(after), null);

  const edited = structuredClone(old); edited.system.cost = 999;
  const partial = BookCorrections092.fixItem(edited);
  t.ok('a GM-edited figure is left alone', partial && !('system.cost' in partial));
  t.eq('…while the figures the GM did not touch are still corrected', Object.keys(partial ?? {}).sort(),
    ['system.availability', 'system.ballistic', 'system.impact', 'system.weight']);

  t.eq('a different type with the same name is left', BookCorrections092.fixItem({ ...old, type: 'gear' }), null);
  t.eq('a different name is left', BookCorrections092.fixItem({ ...old, name: 'My Camo Jacket' }), null);

  const whip = { name: 'Whip', type: 'melee', system: { weight: '.5', availability: '5/24hrs' } };
  t.eq('a gear item called Whip (not a melee weapon) is left', BookCorrections092.fixItem({ ...whip, type: 'gear' }), null);
  t.eq('an old Whip is 1 kg, 4/48 hrs', BookCorrections092.fixItem(whip), { 'system.weight': '1', 'system.availability': '4/48hrs' });

  const rename = BookCorrections092.fixItem({ name: 'Sony CB500 Cybercam', type: 'gear', system: {} });
  t.eq('the Cybercam is renamed to the CB5000 on its OLD name', rename, { name: 'Sony CB5000 Cybercam' });
  t.eq('the renamed copy is not renamed again', BookCorrections092.fixItem({ name: 'Sony CB5000 Cybercam', type: 'gear', system: {} }), null);

  // A clip migrates from what the 0.9.2 clip migration leaves.
  t.eq('a 20-round Hi-C clip goes 7 → 8 (9 less 1)', BookCorrections092.fixItem({ name: '20-Rnd Clip (Hi-C)', type: 'ammunition', system: { concealability: '7' } }), { 'system.concealability': '8' });
  t.eq('a 10-round Hi-C clip goes 8 → 9', BookCorrections092.fixItem({ name: '10-Rnd Clip (Hi-C)', type: 'ammunition', system: { concealability: '8' } }), { 'system.concealability': '9' });
  t.eq('a vehicle/drone actor copy is corrected the same way (Rigger 3 page)', BookCorrections092.fixItem(
    { name: 'Northrup Wasp PRC-42B', type: 'vehicle', system: { bookPage: 'sr3.311,r3.183', attributes: { load: { value: 68, base: 68 } } } }),
    { 'system.bookPage': 'sr3.311,r3.184' });
  t.eq('a rated copy at another level is corrected (KnowSoft Gen. 3: 2,700 → 4,050)', BookCorrections092.fixItem(
    { name: 'KnowSoft Gen.', type: 'gear', system: { cost: 2700, availability: '4/4days' } }), { 'system.availability': '5/4days', 'system.cost': 4050 });

  const mig = readFileSync(new URL('../scripts/SR3EMigrations.js', import.meta.url), 'utf8');
  t.ok('the 0.9.2 migration runs BookCorrections092 on items and actors',
    /version: '0\.9\.2'[\s\S]{0,1800}fixItem: item => BookCorrections092\.fixItem\(item\),\s*fixActor: actor => BookCorrections092\.fixItem\(actor\)/.test(mig));
  t.ok('it comes after the clip migration', mig.indexOf('ClipConceal.fixItem(item)') < mig.indexOf('BookCorrections092.fixItem(item)'));
}
