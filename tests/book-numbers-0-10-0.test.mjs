/**
 * The 0.10.0 printed numbers (`scripts/data/book-numbers-0-10-0.mjs`): the packs carry the figure on the page, and the
 * world migration corrects an owned copy that still holds the old shipped one, leaving a GM's own.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { BookNumbers0100, generated } from '../scripts/data/book-numbers-0-10-0.mjs';
import { PAGE_ROWS } from '../scripts/data/book-pages-0-10-0.mjs';
import { VmDescriptions } from '../scripts/data/vehicle-matrix-descriptions.mjs';
import { WareDescriptions } from '../scripts/data/ware-descriptions.mjs';
import { describeSpell } from '../scripts/data/spell-descriptions.mjs';
import { MOD_RATING_TABLE } from '../scripts/data/mod-rating-table.mjs';

export const name = 'book-numbers-0-10-0';

const PACKS = new URL('../packs-src/', import.meta.url);

/** What the printed page says, one line per document: [pack, name, { field under system: value }]. */
const PRINTED = [
  // Matrix Defragged v2 p.35
  ['sr3e-mdf-cyberdecks', 'Fuchi CDT-1000', { 'attributes.memory.total': 1500 }],
  ['sr3e-mdf-cyberdecks', 'Allegiance Alpha', { 'attributes.response.value': 0 }],
  ['sr3e-mdf-cyberdecks', 'Sony CTY-360', { 'attributes.firewall.value': 0, 'attributes.response.value': 1, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Fuchi Cyber-4', { 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Fuchi Cyber-6', { 'attributes.response.value': 2, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Fuchi Cyber-7', { 'availability': '6/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Allegiance Sigma', { 'attributes.response.value': 0 }],
  ['sr3e-mdf-cyberdecks', 'Sony CTY-360-D', { 'attributes.response.value': 1, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Novatech Hyperdeck-6', { 'attributes.response.value': 1, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'CMT Avatar', { 'attributes.response.value': 1, 'availability': '6/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Renraku Kraftwerk-8', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Transys Highlander', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Novatech Slimcase-10', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Fairlight Excalibur', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Sony Emperor', { 'attributes.response.value': 1 }],
  ['sr3e-mdf-cyberdecks', 'Renraku Sensei', { 'attributes.response.value': 1 }],
  ['sr3e-mdf-cyberdecks', 'Novatech Airware', { 'attributes.response.value': 1, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Erika Elite', { 'attributes.response.value': 1 }],
  ['sr3e-mdf-cyberdecks', 'Hermes Ikon', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Transys Avalon', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Fairlight Caliban', { 'attributes.response.value': 3 }],
  ['sr3e-mdf-cyberdecks', 'Hermes Chariot', { 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Novatech Navigator', { 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Renraku Tsurugi', { 'attributes.response.value': 2, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Sony CTY-720', { 'attributes.response.value': 2, 'availability': '6/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Shiawase Cyber-X', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Fairlight Excalibur II', { 'attributes.memory.total': 6000, 'attributes.response.value': 3 }],
  ['sr3e-mdf-cyberdecks', 'Spinrad Falcon', { 'attributes.response.value': 0 }],
  ['sr3e-mdf-cyberdecks', 'MCT-360', { 'attributes.response.value': 1 }],
  ['sr3e-mdf-cyberdecks', 'Renraku Kitsune', { 'attributes.response.value': 1, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Shiawase Cyber-6', { 'attributes.memory.total': 1500, 'attributes.response.value': 2, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Fairlight Excalibur III', { 'attributes.response.value': 3, 'availability': '4/7 days' }],
  // Rigger 3 Revised
  ['sr3e-r3-vehicles', 'USS New Hampshire Attack Sub', { 'bookPage': 'r3.188', 'attributes.speed.value': 50, 'attributes.accel.value': 4, 'attributes.sig.value': 7, 'attributes.autonav.value': 4, 'streetIndex': 0 }],   // p.188
  ['sr3e-r3-vehicles', 'KM Triton Class Submarine', { 'attributes.speed.value': 30, 'attributes.accel.value': 1, 'attributes.sig.value': 5, 'attributes.autonav.value': 3 }],   // p.189
  ['sr3e-r3-vehicles', 'Saeder-Krupp D.J. Locker', { 'attributes.sig.value': 8, 'attributes.autonav.value': 2 }],   // p.189
  ['sr3e-r3-vehicles', 'Vulkan Delphin RQ7(standard)', { 'attributes.sig.value': 8, 'attributes.autonav.value': 2 }],   // p.189
  ['sr3e-r3-vehicles', 'Vulkan Delphin RQ7(patrol)', { 'attributes.sig.value': 7, 'attributes.autonav.value': 2 }],   // p.189
  ['sr3e-r3-vehicles', 'KS Vaneyev Class Patrol Sub', { 'attributes.speed.value': 45, 'attributes.accel.value': 3, 'attributes.sig.value': 6, 'attributes.autonav.value': 3, 'streetIndex': 0 }],   // p.190
  ['sr3e-r3-vehicles', 'DocWagon SRT Ambulance', { 'cost': 341200 }],   // p.171
  ['sr3e-r3-vehicles', 'V-W Superkombi III(Pickup)', { 'attributes.cargo.value': 4 }],   // p.172
  ['sr3e-r3-vehicles', 'Hughes Airstar', { 'streetIndex': 2 }],   // p.184
  ['sr3e-r3-vehicles', 'Doc Wagon CRT Air Unit', { 'attributes.cargo.value': 25 }],   // p.185
  ['sr3e-r3-vehicles', 'N-C Bergen(tractor)', { 'availability': '-' }],   // p.193
  ['sr3e-r3-vehicles', 'CSS Stuart Class Corvette', { 'streetIndex': 0 }],   // p.187
  ['sr3e-r3-vehicles', 'MF Akihito-Class Supercarrier', { 'streetIndex': 0 }],   // p.187
  ['sr3e-r3-vehicles', 'Shiawase Aohana-Class Frigate', { 'streetIndex': 0 }],   // p.187
  // Rigger 3 Revised
  ['sr3e-r3-drones', 'Ferret RPD-VI Perimeter Drone', { 'availability': '2/24 hrs', 'streetIndex': 1 }],   // p.173
  ['sr3e-r3-drones', 'FMC TADS Salamander', { 'availability': '8/8 days' }],   // p.173
  ['sr3e-r3-drones', 'GM-Nissan Spotter', { 'attributes.handling.value': 4, 'attributes.handlingOffRoad.value': 4 }],   // p.176
  // Cannon Companion p.22
  ['sr3e-cc-firearms', 'HK G38 Carbine', { 'concealability': '3', 'ammunition': '30(c)' }],
  ['sr3e-cc-firearms', 'HK G38 LMG', { 'concealability': '-', 'ammunition': '30(c)' }],
  ['sr3e-cc-firearms', 'Steyr AUG-CSL Carbine', { 'concealability': '3', 'ammunition': '40(c)' }],
  ['sr3e-cc-firearms', 'Steyr AUG-CSL SMG', { 'concealability': '5', 'ammunition': '40(c)' }],
  ['sr3e-cc-firearms', 'Steyr AUG-CSL LMG', { 'concealability': '-', 'ammunition': '40(c)' }],
  // Cannon Companion p.41
  ['sr3e-cc-projectiles', 'IPE Concussion Grenade', { 'concealability': '5' }],
  ['sr3e-cc-projectiles', 'IPE Defensive AP Grenade', { 'concealability': '5' }],
  ['sr3e-cc-projectiles', 'IPE Defensive HE Grenade', { 'concealability': '5' }],
  ['sr3e-cc-projectiles', 'IPE Offensive AP Grenade', { 'concealability': '5' }],
  ['sr3e-cc-projectiles', 'IPE Offensive HE Grenade', { 'concealability': '5' }],
  // Cannon Companion p.43
  ['sr3e-cc-ammunition', 'Smoke (IR) Mortar Round', { 'streetIndex': '2' }],
  // Cannon Companion p.54
  ['sr3e-cc-gear', 'Master Component', { 'bookPage': 'cc.54', 'availability': '12/1mth' }],
  // Cannon Companion pp.46-51
  ['sr3e-cc-armor', 'Heavy Military Armor', { 'availability': '28/2mth' }],
  ['sr3e-cc-armor', 'Armante "Dallas" Jacket', { 'concealability': '12', 'weight': 1.5 }],
  ['sr3e-cc-armor', 'Armante "London Fog" Chairman', { 'concealability': '11' }],
  ['sr3e-cc-armor', 'Armante "London Fog" Merlin', { 'concealability': '12' }],
  ['sr3e-cc-armor', 'Victory "Industrious" Jumpsuit', { 'cost': 400 }],
  ['sr3e-cc-armor', 'Victory "Industrious" Hardhat', { 'cost': 25 }],
  ['sr3e-cc-armor', 'Victory "Wild Hunt" Fatigues', { 'availability': '4/24hrs' }],
  ['sr3e-cc-armor', 'Massaging Liners - Accessory', { 'availability': '+2/+1wk' }],
  // SR3 p.292
  ['sr3e-sr3-gear', 'Tridlink Adapter', { 'streetIndex': '1' }],
  // Matrix p.169
  ['sr3e-mat-gear', 'Audio Speakers', { 'availability': '2/12 hrs' }],
  ['sr3e-mat-gear', 'Casing (Higher Barrier rating)', { 'streetIndex': '2' }],
  ['sr3e-mat-gear', 'Display Screen', { 'streetIndex': '1' }],
  ['sr3e-mat-gear', 'Off-Line Storage (per Mp)', { 'streetIndex': '1' }],
  ['sr3e-mat-gear', 'Power Cord', { 'cost': 150 }],
  // Man and Machine
  ['sr3e-mm-cyberware', 'Eye, Optiscan Link', { 'cost': 2500, 'legalCode': '3P-N' }],   // p.14-15
  ['sr3e-mm-cyberware', 'Eye, Optiscan Receiver', { 'legalCode': '3P-N' }],   // p.15
  ['sr3e-mm-cyberware', 'Eye, Tool Laser', { 'availability': '8/1 week' }],   // p.15
  ['sr3e-mm-cyberware', 'Eyes, Light Systems', { 'legalCode': 'Legal' }],   // p.15
  ['sr3e-mm-cyberware', 'Eyes, L BrightLight', { 'essenceCost': 0.2, 'cost': 2200 }],   // p.15
  ['sr3e-mm-cyberware', 'Eyes, L Superflash', { 'cost': 500 }],   // p.15
  ['sr3e-mm-cyberware', 'Internal GPS', { 'availability': '5/6 days' }],   // p.17
  ['sr3e-mm-cyberware', 'Interal Voice Mask', { 'legalCode': '6P-Q' }],   // p.19
  ['sr3e-mm-cyberware', 'Data Compactor', { 'cost': 9500 }],   // p.20
  ['sr3e-mm-cyberware', 'Data Filter', { 'legalCode': 'Legal' }],   // p.20
  ['sr3e-mm-cyberware', 'Invoked Memory Stim', { 'availability': '10/2 months' }],   // p.21
  ['sr3e-mm-cyberware', 'Chipjack, Multi-slot 2', { 'streetIndex': 0.9 }],   // p.22
  ['sr3e-mm-cyberware', 'Chipjack, Multi-slot 4', { 'streetIndex': 0.9 }],   // p.22
  ['sr3e-mm-cyberware', 'BattleTac FDDM', { 'legalCode': '5P-R' }],   // p.25
  ['sr3e-mm-cyberware', 'BattleTac IVIS', { 'legalCode': '5P-R' }],   // p.25
  ['sr3e-mm-cyberware', 'Bone Lace, Kevlar', { 'legalCode': '6P-N' }],   // p.27
  ['sr3e-mm-cyberware', 'Cyberfins', { 'legalCode': '3P-N' }],   // p.28
  ['sr3e-mm-cyberware', 'Flex Hands', { 'cost': 8000 }],   // p.29
  ['sr3e-mm-cyberware', 'Range Finder', { 'streetIndex': 1.5 }],   // p.33
  ['sr3e-mm-cyberware', 'Range Finder (SmrtLnk)', { 'streetIndex': 1.5 }],   // p.33
  ['sr3e-mm-cyberware', 'Smartlink Processor', { 'streetIndex': 1.5 }],   // p.33
  ['sr3e-mm-cyberware', 'Smartlink Processor II', { 'streetIndex': 2 }],   // p.33
  ['sr3e-mm-cyberware', 'CyberSquirt(CYB)', { 'essenceCost': 0.4 }],   // p.43
  ['sr3e-mm-cyberware', 'Nanite Facilitator', { 'availability': '10/1 month' }],   // p.91
  ['sr3e-mm-cyberware', 'Nanite Hive', { 'availability': '18/2 months', 'legalCode': '4P-R' }],   // p.91
  ['sr3e-mm-cyberware', 'Nano-biomonitor, Guardian', { 'legalCode': '4P-R' }],   // p.91
  // Magic in the Shadows pp.141-168
  ['sr3e-mits-spells', 'Nightvision', { 'drain': '+1(L)', 'target': '6(V)' }],   // p.141 and 166
  ['sr3e-mits-spells', 'Intoxication', { 'target': 'B(R)' }],   // p.166
  ['sr3e-mits-spells', 'Flame Aura', { 'range': 'LOS' }],   // p.168
  ['sr3e-mits-spells', 'Glue', { 'range': 'LOS' }],   // p.168
];

const docs = new Map();
function load(pack, docName) {
  if (!docs.has(pack)) {
    const dir = new URL(`${pack}/`, PACKS);
    docs.set(pack, readdirSync(dir).map(f => JSON.parse(readFileSync(new URL(f, dir), 'utf8')).doc));
  }
  return docs.get(pack).find(d => d.name === docName);
}
const at = (o, path) => path.split('.').reduce((v, k) => v?.[k], o);
const put = (o, path, value) => {
  const keys = path.split('.');
  const last = keys.pop();
  keys.reduce((v, k) => (v[k] ??= {}), o)[last] = value;
};

/** The shipped document as the OLD packs had it: the table's `from` values written back in. */
function oldCopy(doc) {
  const copy = structuredClone(doc);
  for (const r of BookNumbers0100.ROWS.filter(x => x.name === doc.name && x.type === doc.type && !x.level)) put(copy.system, r.field, r.from);
  return copy;
}
/** The copy with an update delta applied, as Foundry would. */
function applied(doc, delta) {
  const copy = structuredClone(doc);
  for (const [key, value] of Object.entries(delta ?? {})) put(copy, key, value);
  return copy;
}

export async function run(t) {
  const { ROWS } = BookNumbers0100;
  const fixDoc = doc => BookNumbers0100.fixDoc(doc);
  t.eq('no row changes nothing', ROWS.filter(r => String(r.from) === String(r.to)).map(r => `${r.name}.${r.field}`), []);
  t.eq('every row is pinned by a page or a deck era', ROWS.filter(r => !r.bookPage && !r.gate).map(r => r.name), []);

  // Every corrected page is in the packs, and an owned copy with the old one is moved to it.
  const every = readdirSync(PACKS).flatMap(p => { try { return readdirSync(new URL(`${p}/`, PACKS)).map(f => JSON.parse(readFileSync(new URL(`${p}/${f}`, PACKS), 'utf8')).doc); } catch { return []; } });
  t.ok('the page table is loaded', PAGE_ROWS.length > 100);
  t.eq('no shipped document still has the wrong page', PAGE_ROWS.filter(r => !every.some(d => d?.name === r.name && d.type === r.type && d.system.bookPage === r.to)).map(r => r.name), []);
  t.eq('an owned copy with the old page is moved to the printed one', PAGE_ROWS.filter(r => fixDoc({ name: r.name, type: r.type, system: { bookPage: r.from, attributes: {} } })?.['system.bookPage'] !== r.to).map(r => r.name), []);

  const wrong = [], unfixed = [], again = [], overwritten = [];
  let rewritten = 0;
  for (const [pack, docName, want] of PRINTED) {
    const doc = load(pack, docName);
    if (!doc) { wrong.push(`${pack} ${docName} is missing`); continue; }
    for (const [field, value] of Object.entries(want)) {
      if (at(doc.system, field) !== value) wrong.push(`${docName}.${field} is ${at(doc.system, field)}, printed ${value}`);
    }
    const old = oldCopy(doc);
    // …carrying the text the old pack generated for those figures.
    const newText = generated(doc);
    generated(old).forEach(([field, text], i) => {
      if (newText[i]?.[1] && text && old.system[field]?.includes(newText[i][1])) {
        old.system[field] = old.system[field].replace(newText[i][1], () => text);
        if (text !== newText[i][1]) rewritten++;
      }
    });
    const delta = fixDoc(old);
    const fixed = applied(old, delta);
    for (const [field, value] of Object.entries(want)) {
      if (String(at(fixed.system, field)) !== String(value)) unfixed.push(`${docName}.${field}`);
    }
    for (const field of ['description', 'notes']) {
      if (fixed.system[field] !== doc.system[field]) unfixed.push(`${docName}: generated ${field}`);
    }
    if (fixDoc(fixed) || fixDoc(doc)) again.push(docName);
    // A GM's own figure in every corrected field: nothing moves.
    const mine = structuredClone(old);
    for (const r of ROWS.filter(x => x.name === docName && x.type === doc.type && !x.level)) put(mine.system, r.field, typeof r.from === 'number' ? 777.5 : 'mine');
    if (fixDoc(mine)) overwritten.push(docName);
  }
  t.ok('many of the old documents carried text quoting an old figure', rewritten > 50);
  t.eq('the packs carry the printed figures', wrong, []);
  t.eq('an owned copy of the old document ends up as the shipped one now is, text included', unfixed, []);
  t.eq('a second run, and a fresh copy, change nothing', again, []);
  t.eq('a figure the GM typed is left alone', overwritten, []);
  t.eq('every row has a pinned figure', ROWS.filter(r => !PAGE_ROWS.includes(r) && !PRINTED.some(([, n, w]) => n === r.name && (r.field.replace(/\.base$/, '.value') in w || r.field in w))).map(r => `${r.name}.${r.field}`), []);

  // Text: rebuilt where it is still the pack's own, kept where it was edited.
  const deck = load('sr3e-mdf-cyberdecks', 'Sony CTY-360');
  const oldDeck = oldCopy(deck);
  oldDeck.system.notes = `my deck\n${VmDescriptions.noteFor(VmDescriptions.entryOf(oldDeck))}`;
  const deckNotes = fixDoc(oldDeck)['system.notes'];
  t.is('a deck note is rebuilt and the GM\'s own words stay', deckNotes, `my deck\n${VmDescriptions.noteFor(VmDescriptions.entryOf(deck))}`);
  const edited = oldCopy(deck);
  edited.system.notes = 'Response 0, as I like it';
  t.ok('an edited note is not touched', !('system.notes' in fixDoc(edited)));
  const spell = load('sr3e-mits-spells', 'Nightvision');
  const oldSpell = oldCopy(spell);
  oldSpell.system.description = describeSpell(oldSpell);
  t.is('a generated spell description is rebuilt', fixDoc(oldSpell)['system.description'], describeSpell(spell));
  const squirt = load('sr3e-mm-cyberware', 'CyberSquirt(CYB)');
  const oldSquirt = oldCopy(squirt);
  oldSquirt.system.description = WareDescriptions.noteFor(oldSquirt);
  t.is('an implant note quoting Essence is rebuilt', fixDoc(oldSquirt)['system.description'], WareDescriptions.noteFor(squirt));

  // Pins: another page, another type and a rated copy's name.
  const gps = { name: 'Internal GPS', type: 'cyberware', system: { availability: '6/8 days', bookPage: 'mm.17' } };
  t.eq('the row fires on its page', fixDoc(gps), { 'system.availability': '5/6 days' });
  t.is('not on another page', fixDoc({ ...gps, system: { ...gps.system, bookPage: 'sr3.1' } }), null);
  t.is('not on another type', fixDoc({ ...gps, type: 'gear' }), null);
  t.eq('a rated copy is matched by its family name', fixDoc({ name: 'Data Compactor [1]', type: 'cyberware', system: { cost: 9000, rating: 1, bookPage: 'mm.22' } }),
    { 'system.cost': 9500 });
  t.is('…and its level 2 price is not level 1\'s', fixDoc({ name: 'Data Compactor [2]', type: 'cyberware', system: { cost: 19000, rating: 2, bookPage: 'mm.22' } }), null);
  t.eq('a level 3 copy gets the printed level 3 price', fixDoc({ name: 'Data Compactor [3]', type: 'cyberware', system: { cost: 28000, rating: 3, bookPage: 'mm.22' } }),
    { 'system.cost': 28500 });
  t.is('…which the level table offers too', MOD_RATING_TABLE['cyberware|Data Compactor'][3].cost, 28500);
  t.is('the level table offers the printed level 1 price', MOD_RATING_TABLE['cyberware|Data Compactor'][1].cost, 9500);

  const mig = readFileSync(new URL('../scripts/SR3EMigrations.js', import.meta.url), 'utf8');
  t.ok('the 0.10.0 migration runs it on items and actors',
    /version: '0\.10\.0'[\s\S]{0,1400}fixItem: item => BookNumbers0100\.fixDoc\(item\),\s*fixActor: actor => BookNumbers0100\.fixDoc\(actor\)/.test(mig));
}
