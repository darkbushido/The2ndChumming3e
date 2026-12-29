/**
 * Core-book corrections of the 0.9.2 rules check: the packs carry the book's figures, and the world migration corrects an
 * owned copy that still holds the old shipped one — leaving a GM's own number, and idempotent.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { BookCorrections092, LEVEL_ROWS, avClipCost, FORMULA_NOTES, WARE_FORMULA_NOTES, CYBER_MELEE, CYBER_MELEE_NOTE, RANGER_NOTE, ATTACK_NOTE } from '../scripts/data/book-corrections-092.mjs';
import { ModRatings } from '../scripts/data/mod-ratings.mjs';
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
  t.eq('no row changes nothing', ROWS.filter(r => !r.op && String(r.from) === String(r.to)).map(r => `${r.name}.${r.field}`), []);

  // ── The packs: every row's document now carries the book's figure, and none still carries the old one.
  const docs = allDocs();
  const missing = [], stale = [];
  const renamed = new Map(ROWS.filter(r => r.field === 'name').map(r => [r.from, r.to]));   // a row on the old name is read on the new one
  // A rated family is ONE pack document (its lowest level); the other levels live in the level table the builder writes.
  const levels = JSON.parse(readFileSync(new URL('../tools/data/collapsed-mods.json', import.meta.url), 'utf8')).families;
  const table = n => Object.values(Object.entries(levels).find(([k]) => k === `gear|${n}`)?.[1]?.levels ?? {});
  t.eq('every other level of a rated family is corrected in the level table',
    LEVEL_ROWS.filter(r => !table(r.name).some(l => l.cost === r.to)).map(r => `${r.name} → ${r.to}`), []);
  // (Its Availability is "3/72 hrs", Level 1's, since 0.10.0 — checked below with the scanner's levels.)
  const nowLevel = r => r.name === 'Scanner — Retinal (per Rating)' && r.field === 'availability';
  for (const r of ROWS.filter(x => !LEVEL_ROWS.includes(x) && !x.op && !x.gate && !nowLevel(x))) {
    const named = docs.filter(d => d.type === r.type && d.name === (r.field === 'name' ? r.to : (renamed.get(r.name) ?? r.name)));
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
    { 'system.bookPage': 'sr3.311,r3.184', 'system.attributes.load.base': 72, 'system.attributes.load.value': 72 });
  t.eq('a rated copy at another level is corrected (KnowSoft Gen. 3: 2,700 → 4,050)', BookCorrections092.fixItem(
    { name: 'KnowSoft Gen.', type: 'gear', system: { cost: 2700, availability: '4/4days' } }), { 'system.availability': '5/4days', 'system.cost': 4050 });

  // ── The maintainer's four rulings.
  // 1. Hi-C clips are Cannon Companion p.38's: in the CC pack, none left in the core one.
  const hiCNames = d => d.type === 'ammunition' && /^\d+-Rnd Clip \(Hi-C\)$/.test(d.name);
  const inPack = pack => readdirSync(new URL(`${pack}/`, PACKS)).map(f => JSON.parse(readFileSync(new URL(`${pack}/${f}`, PACKS), 'utf8')).doc).filter(hiCNames);
  t.eq('no Hi-C clip is left in the core ammunition pack', inPack('sr3e-sr3-ammunition').length, 0);
  t.eq('24 Hi-C clips are in the CC pack, cited cc.38', inPack('sr3e-cc-ammunition').filter(d => d.system.bookPage === 'cc.38').length, 24);
  const hicOld = { name: '20-Rnd Clip (Hi-C)', type: 'ammunition', system: { concealability: '7', bookPage: 'sr3.281',
    notes: "<p>Hi-C rounds — a type this system does not model; its rules are the GM's (sr3.281).</p>" } };
  const hicFix = BookCorrections092.fixItem(hicOld);
  t.eq('an owned Hi-C clip takes the CC page and note', [hicFix?.['system.bookPage'], hicFix?.['system.notes']],
    ['cc.38', "<p>Hi-C rounds — a type this system does not model; its rules are the GM's (cc.38).</p>"]);
  t.eq('a Hi-C clip a GM re-paged is left on its page', BookCorrections092.fixItem({ ...hicOld, system: { ...hicOld.system, bookPage: 'my.1' } })?.['system.bookPage'], undefined);
  t.eq('an already-moved Hi-C clip is left alone (idempotent)', BookCorrections092.fixItem({ ...hicOld, system: { concealability: '8', bookPage: 'cc.38', notes: '' } }), null);

  // 2. AV clips of 32+ rounds follow SR3 p.281: 20 a round + 5.
  t.eq('the formula: 10 rounds 205, 60 rounds 1,205', [avClipCost(10), avClipCost(60)], [205, 1205]);
  const avPacks = readdirSync(new URL('sr3e-cc-ammunition/', PACKS)).map(f => JSON.parse(readFileSync(new URL(`sr3e-cc-ammunition/${f}`, PACKS), 'utf8')).doc).filter(d => /^\d+-Rnd Clip \(AV\)$/.test(d.name));
  t.eq('every AV clip in the pack is priced by the formula', avPacks.filter(d => d.system.cost !== avClipCost(/^\d+/.exec(d.name)[0])).map(d => d.name), []);
  t.eq('an owned 60-round AV clip at the shipped price is repriced', BookCorrections092.fixItem({ name: '60-Rnd Clip (AV)', type: 'ammunition', system: { cost: 1085, bookPage: 'cc.38' } }), { 'system.cost': 1205 });
  t.eq('a GM-priced AV clip is left alone', BookCorrections092.fixItem({ name: '60-Rnd Clip (AV)', type: 'ammunition', system: { cost: 999, bookPage: 'cc.38' } }), null);
  t.eq('a 30-round AV clip (already on the formula) is not touched', BookCorrections092.fixItem({ name: '30-Rnd Clip (AV)', type: 'ammunition', system: { cost: 605, bookPage: 'cc.38' } }), null);

  // 3. Knowsoft and the Optical Memory Chip: Concealability 12 (SR3 p.296), filling only a blank.
  for (const n of ['KnowSoft Gen.', 'KnowSoft Spec.', 'Optical Memory Chip']) {
    const pk = docs.find(d => d.name === n && d.type === 'gear');
    t.eq(`${n} is Concealability 12 in the pack`, pk?.system.concealability, '12');
    t.eq(`a blank ${n} is filled with 12`, BookCorrections092.fixItem({ name: n, type: 'gear', system: { concealability: '' } })?.['system.concealability'], '12');
    t.eq(`a ${n} with a GM's figure is left`, BookCorrections092.fixItem({ name: n, type: 'gear', system: { concealability: '6' } }), null);
  }

  // 4. Northrup Wasp Load 72 (Rigger 3 p.184, the maintainer's ruling over SR3 p.311's 68).
  const wasp = JSON.parse(readFileSync(new URL('sr3e-sr3-vehicles/northrup-wasp-prc-42b.sr3e-vehicle-0156.json', PACKS), 'utf8')).doc;
  t.eq('the Wasp pack document carries Load 72', wasp.system.attributes.load, { value: 72, base: 72 });
  const w68 = { name: 'Northrup Wasp PRC-42B', type: 'vehicle', system: { bookPage: 'sr3.311,r3.184', attributes: { load: { value: 68, base: 68 } } } };
  t.eq('an owned Wasp at 68 goes to 72', BookCorrections092.fixItem(w68), { 'system.attributes.load.base': 72, 'system.attributes.load.value': 72 });
  t.eq('an owned Wasp a GM set to 80 is left', BookCorrections092.fixItem({ ...w68, system: { ...w68.system, attributes: { load: { value: 80, base: 80 } } } }), null);
  t.eq('a Wasp already at 72 is left (idempotent)', BookCorrections092.fixItem({ ...w68, system: { ...w68.system, attributes: { load: { value: 72, base: 72 } } } }), null);

  // ── The second pass of rulings: formula rows, cyberlimb mods, turrets, kits, Ranger-X, MDF, TAL, Narcoject.
  const find = (type, n) => docs.filter(d => d.type === type && d.name === n);
  const sys = (type, n) => find(type, n).map(d => d.system);
  t.eq('Narcoject cites the price row and the rules page', sys('drug', 'Narcoject')[0].bookPage, 'mm.158,mm.119');
  t.eq('Narcoject: an owned copy takes both pages', BookCorrections092.fixItem({ name: 'Narcoject', type: 'drug', system: { bookPage: 'mm.119' } }), { 'system.bookPage': 'mm.158,mm.119' });
  // Formula / Restricted rows: Cost stays 0, the formula is in the description (own words, with the page).
  for (const [n, note] of Object.entries(FORMULA_NOTES)) {
    const d = find('gear', n);
    // Since 0.10.0 a price by Rating is a Level (the pack carries Level 1's figure); only a "Restricted" one is still 0.
    const byLevel = note.includes("the item's Level");
    t.ok(`${n}: pack has ${byLevel ? "Level 1's price" : 'Cost 0'} and the formula note`,
      d.length > 0 && d.every(x => (byLevel ? x.system.cost === ModRatings.levelsOf(x)?.[1]?.cost && x.system.cost > 0 : x.system.cost === 0) && x.system.description.includes(note)));
  }
  for (const [n, note] of Object.entries(WARE_FORMULA_NOTES)) {
    const d = find('cyberware', n);
    t.ok(`${n}: pack has Cost 0 and the formula note`, d.length > 0 && d.every(x => x.system.cost === 0 && x.system.description.includes(note)));
  }
  t.eq('the retinal scanner is (Rating+2)/72 hrs: 3 at Level 1, 8 at Level 6', [1, 6].map(l => ModRatings.levelsOf(find('gear', 'Scanner — Retinal (per Rating)')[0])[l].availability), ['3/72 hrs', '8/72 hrs']);
  t.eq('an owned retinal scanner at the shipped (Rating+1)/72 hrs is corrected',
    BookCorrections092.fixItem({ name: 'Scanner — Retinal (per Rating)', type: 'gear', system: { availability: '(Rating+1)/72 hrs' } }), { 'system.availability': '(Rating+2)/72 hrs' });
  const oldScan = '<p>Cost Rating×200¥ — by rating; set the cost for the rating bought.</p><p><strong>Legal:</strong> Legal</p>';
  const scanName = 'Scanner — Finger/Thumbprint (per Rating)';
  const newScan = BookCorrections092.fixItem({ name: scanName, type: 'gear', system: { description: oldScan } })?.['system.description'];
  t.ok('an owned scanner\'s generic cost note is replaced by the formula note, the rest kept', newScan?.includes(FORMULA_NOTES[scanName]) && newScan.endsWith('<p><strong>Legal:</strong> Legal</p>'));
  t.eq('…and a second run changes nothing', BookCorrections092.fixItem({ name: scanName, type: 'gear', system: { description: newScan } }), null);
  const gm = BookCorrections092.fixItem({ name: 'Builtin Device', type: 'cyberware', system: { description: 'my own text' } });
  t.eq('a note is appended after a GM\'s own text, never replacing it', gm?.['system.description'], `my own text${WARE_FORMULA_NOTES['Builtin Device']}`);
  t.eq('a note already there is not added again (idempotent)', BookCorrections092.fixItem({ name: 'Builtin Device', type: 'cyberware', system: { description: gm?.['system.description'] ?? '' } }), null);
  // Cyber-melee weapons carry the implant's price (the maintainer, 2026-12-29), and say to buy the implant.
  for (const n of CYBER_MELEE) {
    const d = find('melee', n);
    t.ok(`${n}: priced, with the note`, d.length > 0 && d.every(x => x.system.cost > 0 && x.system.availability && x.system.description.includes(CYBER_MELEE_NOTE)));
  }
  // Cyberlimb mods to the M&M table.
  const want = [['CyGun Dartgun(CYB)', 'streetIndex', 2], ['CyGun Dartgun(CYB) (Cyberlimb)', 'streetIndex', 2], ['CyGun Taser(Tasr)(CYB) (Cyberlimb)', 'streetIndex', 1.5],
    ['Orientation System', 'streetIndex', 1.5], ['Orientation System (Cyberlimb)', 'streetIndex', 1.5], ['Integrity enhancement', 'streetIndex', 1.5],
    ['Retractable Climbing Claws (Cyberlimb)', 'legalCode', '6P-N'], ['Retractable Climbing Claws(CYB) 1', 'legalCode', '6P-N'],
    ['Tactical Sense Program', 'legalCode', '6P-R'], ['Tactical Sense Program (Cyberlimb)', 'legalCode', '6P-R'],
    ['Venom Sack(CYB)', 'legalCode', '4P-Q'], ['Venom Sack (Cyberlimb)', 'legalCode', '4P-Q'], ['Personal Comm Unit (Cyberlimb)', 'legalCode', '8-W'],
    ['+External Clip Port(CYB)', 'legalCode', 'As gun'], ['External Clip Port (Cyberlimb)', 'legalCode', 'As gun'],
    ['Pocket Secretary (Basic) (Cyberlimb)', 'cost', 2000], ['Pair Kid Stealth Legs', 'bookPage', 'mm.155']];
  t.eq('the cyberlimb mods carry the book\'s figures', want.filter(([n, f, v]) => !sys('cyberware', n).length || sys('cyberware', n).some(x => x[f] !== v)).map(r => r[0]), []);
  t.eq('an owned limb mod at the shipped figure is corrected; a GM figure is left',
    [BookCorrections092.fixItem({ name: 'Tactical Sense Program', type: 'cyberware', system: { legalCode: '2P-R' } }), BookCorrections092.fixItem({ name: 'Tactical Sense Program', type: 'cyberware', system: { legalCode: '3-R' } })],
    [{ 'system.legalCode': '6P-R' }, null]);
  const nano = sys('bioware', 'Nano Bioware Regenerator->')[0];
  t.eq('Nano Bioware Regenerator is 10/2 weeks, SI 2', [nano.availability, nano.streetIndex], ['10/2 weeks', 2]);
  // Turrets and kits (R3 pp.136-141).
  const cf = n => sys('vehiclemod', n)[0]?.cfCost;
  t.eq('turret CF: Large 72 (AA 73), Extra-large 144 (AA 145), Remote Large 36 (AA 37), Remote Extra-large 72',
    [cf('Large Turret (Vehicle)'), cf('Large Turret(Anti-Air) (Vehicle)'), cf('Extra-large Turret (Vehicle)'), cf('Extra-large Turret(Anti-Air) (Vehicle)'),
      cf('Remote Large Turret (Vehicle)'), cf('Remote Large Turret(Anti-Air) (Vehicle)'), cf('Remote Ex-Large Turret (Vehicle)')], ['72', '73', '144', '145', '36', '37', '72']);
  t.eq('Remote Extra-large Load 35,000 kg', sys('vehiclemod', 'Remote Ex-Large Turret (Vehicle)')[0].load, '35000kg');
  t.eq('Mini and Small turrets keep R3 p.141\'s 7/8', [cf('Mini-Turret (Vehicle)'), cf('Small Turret (Vehicle)')], ['7', '8']);
  t.ok('the Extra-larget typo is gone from the packs', !docs.some(d => /Extra-larget/.test(d.name)));
  t.eq('an owned misspelt turret is renamed and re-CF\'d', BookCorrections092.fixItem({ name: 'Extra-larget Turret (Vehicle)', type: 'vehiclemod', system: { cfCost: '72' } }),
    { 'system.cfCost': '144', name: 'Extra-large Turret (Vehicle)' });
  const kits = docs.filter(d => d.type === 'vehiclemod' && /(Customization Kit|Cust\. ?Kit) \(Vehicle\)$/.test(d.name));
  t.eq('nine kits', kits.length, 9);
  t.eq('every kit is 12 hrs/Weapon B/R(4)', kits.filter(k => k.system.installTime !== '12 hrs/Weapon B/R(4)').map(k => k.name), []);
  t.eq('MMG/HMG/Assault Cannon kits are 16/14days, SI 2.5', kits.filter(k => /^(MMG|HMG|Assault)/.test(k.name)).filter(k => k.system.availability !== '16/14days' || String(k.system.streetIndex) !== '2.5').map(k => k.name), []);
  t.eq('an owned kit at the shipped 24 hrs is corrected', BookCorrections092.fixItem({ name: 'LMG Customization Kit (Vehicle)', type: 'vehiclemod', system: { installTime: '24 hrs/Vehicle B/R(4)' } }), { 'system.installTime': '12 hrs/Weapon B/R(4)' });
  // Ranger-X Bow (CC p.13): one document per STR Min, each the book's row worked out.
  const rx = sys('projectile', 'Ranger-X Bow');
  t.eq('Ranger-X: every STR Min document is Concealability 2, 5/36hrs, SI 2, 5P-D', rx.filter(x => x.concealability !== '2' || x.availability !== '5/36hrs' || String(x.streetIndex) !== '2' || x.legality !== '5P-D').length, 0);
  t.eq('Pair Kid Stealth Legs: SI 2; an owned copy at 1 is corrected', [sys('cyberware', 'Pair Kid Stealth Legs')[0].streetIndex,
    BookCorrections092.fixItem({ name: 'Pair Kid Stealth Legs', type: 'cyberware', system: { streetIndex: 1, bookPage: 'mm.155' } })], [2, { 'system.streetIndex': 2 }]);
  t.eq('Retinal scanner: SI 3; an owned copy at 2 is corrected', [String(sys('gear', 'Scanner — Retinal (per Rating)')[0].streetIndex),
    BookCorrections092.fixItem({ name: 'Scanner — Retinal (per Rating)', type: 'gear', system: { streetIndex: '2', availability: '(Rating+2)/72 hrs' } })], ['3', { 'system.streetIndex': 3 }]);
  t.eq('the Large and Extra-large turrets cite R3 p.141; an owned copy at p.139 is corrected',
    [['Large Turret (Vehicle)', 'Large Turret(Anti-Air) (Vehicle)', 'Extra-large Turret (Vehicle)', 'Extra-large Turret(Anti-Air) (Vehicle)'].map(n => sys('vehiclemod', n)[0].bookPage),
      BookCorrections092.fixItem({ name: 'Large Turret (Vehicle)', type: 'vehiclemod', system: { bookPage: 'r3.139' } })],
    [Array(4).fill('r3.141'), { 'system.bookPage': 'r3.141' }]);
  t.eq('Ranger-X: damage is STR Min + 4 and the price 120 x STR Min', rx.filter(x => x.damage !== `${x.strMin + 4}M` || x.cost !== 120 * x.strMin).length, 0);
  t.eq('Ranger-X: STR Min 2 to 12, one each', rx.map(x => x.strMin).sort((a, b) => a - b), [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  t.ok('Ranger-X: each carries the book-row note', rx.every(x => x.description.includes(RANGER_NOTE)));
  t.eq('Ranger-X: the STR Min 3 bow (7M, 360) shipped as STR Min 2 and is fixed; the STR Min 2 bow is not',
    [BookCorrections092.fixItem({ name: 'Ranger-X Bow', type: 'projectile', system: { strMin: 2, damage: '7M', cost: 360, concealability: '3', availability: '5/36hrs', description: '' } })?.['system.strMin'],
      BookCorrections092.fixItem({ name: 'Ranger-X Bow', type: 'projectile', system: { strMin: 2, damage: '6M', cost: 240, concealability: '2', availability: '5/36hrs', description: '' } })?.['system.strMin']], [3, undefined]);
  // Matrix Defragged programs and Target: Awakened Lands compounds.
  t.eq('MDF Encrypt, Exploit, Redirect are on p.31', ['Encrypt', 'Exploit', 'Redirect'].map(n => sys('program', n).find(x => /^matrix-defragged/.test(x.bookPage))?.bookPage), Array(3).fill('matrix-defragged.31'));
  t.eq('MDF Attack is eight programs, each at its printed multiplier (p.30)',
    docs.filter(d => d.type === 'program' && /^Attack — /.test(d.name)).map(d => `${d.name.slice(9)} ${d.system.multiplier}`).sort(),
    ['Black Hammer 20', 'Blackout 10', 'Deadly Overload 5', 'Killjoy 15', 'Light Overload 2', 'Moderate Overload 3', 'Nosebleed 5', 'Severe Overload 4']);
  t.eq('an owned unlevelled Attack still learns that its multiplier varies', BookCorrections092.fixItem({ name: 'Attack', type: 'program', system: { bookPage: 'matrix-defragged.30', description: 'x' } }), { 'system.description': `x${ATTACK_NOTE}` });
  t.eq('an Orthodox program of the same name is left alone', BookCorrections092.fixItem({ name: 'Attack', type: 'program', system: { bookPage: 'sr3.220', description: '<p>x</p>' } }), null);
  t.eq('TAL vectors', ['Altyerre', 'Kuman-Nhepa', "Wudu'aku"].map(n => sys('drug', n)[0].vector), ['Contact', 'Ingestion', 'Ingestion']);
  t.eq('a blank TAL vector is filled; a GM\'s is left', [BookCorrections092.fixItem({ name: 'Altyerre', type: 'drug', system: { vector: '' } }), BookCorrections092.fixItem({ name: 'Altyerre', type: 'drug', system: { vector: 'Injection' } })],
    [{ 'system.vector': 'Contact' }, null]);
  t.ok('the Dataline XMT Tap is out of the shipping packs and parked under archive/sr2', !docs.some(d => d.name === 'Dataline XMT Tap')
    && existsSync(new URL('../archive/sr2/packs-src/sr3e-sr2-gear/dataline-xmt-tap.448861690a69f91d.json', import.meta.url)));

  const mig = readFileSync(new URL('../scripts/SR3EMigrations.js', import.meta.url), 'utf8');
  t.ok('the 0.10.0 migration runs BookCorrections092 on items and actors',
    /version: '0\.10\.0'[\s\S]{0,1800}fixItem: item => BookCorrections092\.fixItem\(item\),\s*fixActor: actor => BookCorrections092\.fixItem\(actor\)/.test(mig));
  t.ok('it comes after the clip migration', mig.indexOf('ClipConceal.fixItem(item)') < mig.indexOf('BookCorrections092.fixItem(item)'));
}
