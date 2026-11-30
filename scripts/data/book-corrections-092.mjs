/**
 * Core-book corrections to shipped gear · 0.9.2 rules check (TODO 121, `audit/rules-check-0.9.2.md`).
 *
 * The packs were corrected against the PDFs (the builder's `BOOK_FIXES` in `tools/build-default-gear.mjs` for the generated
 * documents, direct edits for the hand-kept ones) and Foundry EMBEDS items rather than linking them — an owned copy keeps
 * the old figure. This pure table says what each shipped document used to hold and what the book prints, one row per
 * changed field: `{ name, type, field, from, to }` (`bookPage` optionally pins the copy; `field` is a path under
 * `system`, or `name` for a rename, which is matched on the OLD name). Pure — the 0.9.2 migration and the tests share it.
 *
 * ⚠ **`fixItem` OVERWRITES, and argues for it:** a row only fires when the document's name and type match AND its current
 * value is EXACTLY the figure this system shipped (`from`). That value is by construction not a choice anyone made — it is
 * the old default, wrong against the book — while a GM who retyped it to anything else keeps their number. The change is
 * idempotent: `to` is never `from`, so a second run finds nothing. The accepted cost: a GM who deliberately typed the
 * very figure we shipped (say a Whip's weight .5) has it corrected to the book's. Vehicles and drones are actors; the same
 * table serves them through the migration's `fixActor`.
 */
import { penalty } from './clip-conceal.mjs';

/**
 * An AV clip's price by SR3 p.281's rule: 200 per 10 rounds (20 a round) plus 5 for the clip. The clips of 32 rounds and up
 * were priced below it (the 60-round clip 1,085, 120 low); the maintainer ruled they follow the formula (0.9.2 rules check).
 */
export const avClipCost = rounds => Number(rounds) * 20 + 5;

/** The rows the pack diff of this release produced, written out. */
const FIELD_ROWS = [
  { name: 'Narcoject', type: 'drug', field: 'speed', from: 'Immediate', to: 'End of that Combat Turn' },
  { name: 'Micro Flares', type: 'ammunition', field: 'damage', from: '6M', to: '4M' },
  { name: 'Camo Full Suit (Desert)', type: 'armor', field: 'ballistic', from: 5, to: 3 },
  { name: 'Camo Full Suit (Desert)', type: 'armor', field: 'impact', from: 3, to: 1 },
  { name: 'Camo Full Suit (Desert)', type: 'armor', field: 'weight', from: 2, to: 1.5 },
  { name: 'Camo Full Suit (Desert)', type: 'armor', field: 'availability', from: '5/36hrs', to: '4/36hrs' },
  { name: 'Camo Full Suit (Desert)', type: 'armor', field: 'cost', from: 1200, to: 800 },
  { name: 'Camo Full Suit (Snow)', type: 'armor', field: 'ballistic', from: 5, to: 3 },
  { name: 'Camo Full Suit (Snow)', type: 'armor', field: 'impact', from: 3, to: 1 },
  { name: 'Camo Full Suit (Snow)', type: 'armor', field: 'weight', from: 2, to: 1.5 },
  { name: 'Camo Full Suit (Snow)', type: 'armor', field: 'availability', from: '5/36hrs', to: '4/36hrs' },
  { name: 'Camo Full Suit (Snow)', type: 'armor', field: 'cost', from: 1200, to: 800 },
  { name: 'Camo Full Suit (Urban)', type: 'armor', field: 'ballistic', from: 5, to: 3 },
  { name: 'Camo Full Suit (Urban)', type: 'armor', field: 'impact', from: 3, to: 1 },
  { name: 'Camo Full Suit (Urban)', type: 'armor', field: 'weight', from: 2, to: 1.5 },
  { name: 'Camo Full Suit (Urban)', type: 'armor', field: 'availability', from: '5/36hrs', to: '4/36hrs' },
  { name: 'Camo Full Suit (Urban)', type: 'armor', field: 'cost', from: 1200, to: 800 },
  { name: 'Camo Full Suit (Winter Woods)', type: 'armor', field: 'ballistic', from: 5, to: 3 },
  { name: 'Camo Full Suit (Winter Woods)', type: 'armor', field: 'impact', from: 3, to: 1 },
  { name: 'Camo Full Suit (Winter Woods)', type: 'armor', field: 'weight', from: 2, to: 1.5 },
  { name: 'Camo Full Suit (Winter Woods)', type: 'armor', field: 'availability', from: '5/36hrs', to: '4/36hrs' },
  { name: 'Camo Full Suit (Winter Woods)', type: 'armor', field: 'cost', from: 1200, to: 800 },
  { name: 'Camo Full Suit (Woods)', type: 'armor', field: 'ballistic', from: 5, to: 3 },
  { name: 'Camo Full Suit (Woods)', type: 'armor', field: 'impact', from: 3, to: 1 },
  { name: 'Camo Full Suit (Woods)', type: 'armor', field: 'weight', from: 2, to: 1.5 },
  { name: 'Camo Full Suit (Woods)', type: 'armor', field: 'availability', from: '5/36hrs', to: '4/36hrs' },
  { name: 'Camo Full Suit (Woods)', type: 'armor', field: 'cost', from: 1200, to: 800 },
  { name: 'Camo Jacket (Desert)', type: 'armor', field: 'ballistic', from: 3, to: 5 },
  { name: 'Camo Jacket (Desert)', type: 'armor', field: 'impact', from: 1, to: 3 },
  { name: 'Camo Jacket (Desert)', type: 'armor', field: 'weight', from: 1.5, to: 2 },
  { name: 'Camo Jacket (Desert)', type: 'armor', field: 'availability', from: '4/36hrs', to: '5/36hrs' },
  { name: 'Camo Jacket (Desert)', type: 'armor', field: 'cost', from: 800, to: 1200 },
  { name: 'Camo Jacket (Snow)', type: 'armor', field: 'ballistic', from: 3, to: 5 },
  { name: 'Camo Jacket (Snow)', type: 'armor', field: 'impact', from: 1, to: 3 },
  { name: 'Camo Jacket (Snow)', type: 'armor', field: 'weight', from: 1.5, to: 2 },
  { name: 'Camo Jacket (Snow)', type: 'armor', field: 'availability', from: '4/36hrs', to: '5/36hrs' },
  { name: 'Camo Jacket (Snow)', type: 'armor', field: 'cost', from: 800, to: 1200 },
  { name: 'Camo Jacket (Urban)', type: 'armor', field: 'ballistic', from: 3, to: 5 },
  { name: 'Camo Jacket (Urban)', type: 'armor', field: 'impact', from: 1, to: 3 },
  { name: 'Camo Jacket (Urban)', type: 'armor', field: 'weight', from: 1.5, to: 2 },
  { name: 'Camo Jacket (Urban)', type: 'armor', field: 'availability', from: '4/36hrs', to: '5/36hrs' },
  { name: 'Camo Jacket (Urban)', type: 'armor', field: 'cost', from: 800, to: 1200 },
  { name: 'Camo Jacket (Winter Woods)', type: 'armor', field: 'ballistic', from: 3, to: 5 },
  { name: 'Camo Jacket (Winter Woods)', type: 'armor', field: 'impact', from: 1, to: 3 },
  { name: 'Camo Jacket (Winter Woods)', type: 'armor', field: 'weight', from: 1.5, to: 2 },
  { name: 'Camo Jacket (Winter Woods)', type: 'armor', field: 'availability', from: '4/36hrs', to: '5/36hrs' },
  { name: 'Camo Jacket (Winter Woods)', type: 'armor', field: 'cost', from: 800, to: 1200 },
  { name: 'Camo Jacket (Woods)', type: 'armor', field: 'ballistic', from: 3, to: 5 },
  { name: 'Camo Jacket (Woods)', type: 'armor', field: 'impact', from: 1, to: 3 },
  { name: 'Camo Jacket (Woods)', type: 'armor', field: 'weight', from: 1.5, to: 2 },
  { name: 'Camo Jacket (Woods)', type: 'armor', field: 'availability', from: '4/36hrs', to: '5/36hrs' },
  { name: 'Camo Jacket (Woods)', type: 'armor', field: 'cost', from: 800, to: 1200 },
  { name: 'Riot Shield, Small', type: 'armor', field: 'availability', from: '8/14hrs', to: '8/14days' },
  { name: 'Datajack', type: 'cyberware', field: 'availability', from: '0/0', to: 'Always' },
  { name: 'Fingertip Compartment (Cyberlimb)', type: 'cyberware', field: 'bookPage', from: 'sr3.301', to: 'sr3.302' },
  { name: 'Fingertip Compartment', type: 'cyberware', field: 'bookPage', from: 'sr3.303', to: 'sr3.302' },
  { name: 'SimLink Simrig', type: 'cyberware', field: 'streetIndex', from: 2, to: 1.5 },
  { name: 'Simrig Base Cyber', type: 'cyberware', field: 'streetIndex', from: 2, to: 1 },
  { name: 'Simrig FullX Cyber', type: 'cyberware', field: 'streetIndex', from: 2, to: 3 },
  { name: 'Skillwires [7] MP 147', type: 'cyberware', field: 'cost', from: 700000, to: 514500 },
  { name: 'Skillwires [7] MP 294', type: 'cyberware', field: 'cost', from: 1400000, to: 1029000 },
  { name: 'Smartlink (Cyberlimb)', type: 'cyberware', field: 'bookPage', from: 'sr3.302', to: 'sr3.303' },
  { name: 'Smartlink (Internal)', type: 'cyberware', field: 'bookPage', from: 'sr3.302', to: 'sr3.303' },
  { name: 'Tooth Compartment (breakable)', type: 'cyberware', field: 'bookPage', from: 'sr3.301', to: 'sr3.298' },
  { name: 'Tooth Compartment (storage)', type: 'cyberware', field: 'legalCode', from: '10P-Q', to: 'Legal' },
  { name: 'Tooth Compartment (storage)', type: 'cyberware', field: 'bookPage', from: 'sr3.301', to: 'sr3.298' },
  { name: 'Voice Modulator, Second Pattern', type: 'cyberware', field: 'legalCode', from: 'Legal', to: '3-Q' },
  { name: 'Cyberspace Designs Dalmatian', type: 'vehicle', field: 'bookPage', from: 'sr3.312,r3.177', to: 'sr3.312,r3.178' },
  { name: 'Gaz-Niki GNRD-71 BIS Snooper', type: 'vehicle', field: 'bookPage', from: 'sr3.312,r3.172', to: 'sr3.312,r3.174' },
  { name: 'GM-Nissan Doberman', type: 'vehicle', field: 'bookPage', from: 'sr3.311,r3.173', to: 'sr3.311,r3.174' },
  { name: 'MCT-Nissan Roto-Drone', type: 'vehicle', field: 'bookPage', from: 'sr3.312,r3.176', to: 'sr3.312,r3.177' },
  { name: 'Average Baseline ACT Recording', type: 'gear', field: 'cost', from: 3, to: 2 },
  { name: 'Average Baseline ACT Recording', type: 'gear', field: 'bookPage', from: 'sr3.285', to: 'sr3.286' },
  { name: 'Average Baseline Dir-X Rec.', type: 'gear', field: 'bookPage', from: 'sr3.285', to: 'sr3.286' },
  { name: 'Average Full-X ACT Recording', type: 'gear', field: 'bookPage', from: 'sr3.285', to: 'sr3.286' },
  { name: 'Average Full-X Dir-X Recording', type: 'gear', field: 'bookPage', from: 'sr3.285', to: 'sr3.286' },
  { name: 'Containment Manacles', type: 'gear', field: 'concealability', from: '5', to: '-' },
  { name: 'Containment Manacles', type: 'gear', field: 'weight', from: 0, to: 5 },
  { name: 'Data Encryption System', type: 'gear', field: 'weight', from: 6, to: 1 },
  { name: 'Dataline Scanner', type: 'gear', field: 'weight', from: 6, to: 1 },
  { name: 'KnowSoft Gen.', type: 'gear', field: 'cost', from: 300, to: 450 },
  { name: 'KnowSoft Gen.', type: 'gear', field: 'availability', from: '4/4days', to: '5/4days' },
  { name: 'KnowSoft Spec.', type: 'gear', field: 'cost', from: 200, to: 300 },
  { name: 'KnowSoft Spec.', type: 'gear', field: 'availability', from: '4/4days', to: '5/4days' },
  { name: 'Music - Disk/Chip', type: 'gear', field: 'bookPage', from: 'sr3.285', to: 'sr3.286' },
  { name: 'Music - Playback Unit', type: 'gear', field: 'bookPage', from: 'sr3.285', to: 'sr3.286' },
  { name: 'Music - Quad Speakers', type: 'gear', field: 'bookPage', from: 'sr3.285', to: 'sr3.286' },
  { name: 'Novatech Sandman Sim Deck', type: 'gear', field: 'bookPage', from: 'sr3.285', to: 'sr3.286' },
  { name: 'Optical Memory Chip', type: 'gear', field: 'cost', from: 250, to: 25 },
  { name: 'PANICBUTTON Hook-Up', type: 'gear', field: 'concealability', from: '-', to: '10' },
  { name: 'PANICBUTTON Hook-Up', type: 'gear', field: 'availability', from: 'Call Lone Star', to: 'Always' },
  { name: 'Remote Control Deck', type: 'gear', field: 'concealability', from: '3', to: '-' },
  { name: 'Remote Control Deck', type: 'gear', field: 'weight', from: 4, to: 3 },
  { name: 'Signal Repeater', type: 'gear', field: 'concealability', from: '3', to: '-' },
  { name: 'Sony Beautiful Dreamer Sim Dec', type: 'gear', field: 'bookPage', from: 'sr3.285', to: 'sr3.286' },
  { name: 'Spare Clip', type: 'gear', field: 'weight', from: 0, to: 0.75 },
  { name: 'Spare Clip', type: 'gear', field: 'availability', from: '.75', to: '2/24hrs' },
  { name: 'Table Top PC', type: 'gear', field: 'concealability', from: '4', to: '3' },
  { name: 'Telecom', type: 'gear', field: 'bookPage', from: 'sr3.286', to: 'sr3.287' },
  { name: 'Video Disk', type: 'gear', field: 'bookPage', from: 'sr3.285', to: 'sr3.286' },
  { name: 'Video Playback Unit', type: 'gear', field: 'bookPage', from: 'sr3.285', to: 'sr3.286' },
  { name: 'Video Screen', type: 'gear', field: 'bookPage', from: 'sr3.285', to: 'sr3.286' },
  { name: 'Vidlink Transmitter', type: 'gear', field: 'weight', from: 1, to: 0.5 },
  { name: 'Forearm Snap Blades', type: 'melee', field: 'reach', from: '-', to: '0' },
  { name: 'Shock Glove', type: 'melee', field: 'reach', from: '-', to: '0' },
  { name: 'Survival Knife', type: 'melee', field: 'reach', from: '-', to: '0' },
  { name: 'Whip', type: 'melee', field: 'weight', from: '.5', to: '1' },
  { name: 'Whip', type: 'melee', field: 'availability', from: '5/24hrs', to: '4/48hrs' },
  { name: 'Pintle Mount (Vehicle)', type: 'vehiclemod', field: 'availability', from: '1/?', to: '4/96hrs' },
  { name: 'Rem-Contr. Intr. Bod (Vehicle)', type: 'vehiclemod', field: 'availability', from: '4/72hrs', to: '4/7days' },
  { name: 'Ares Citymaster', type: 'vehicle', field: 'bookPage', from: 'sr3.310,r3.169', to: 'sr3.310,r3.170' },
  { name: 'Northrup Wasp PRC-42B', type: 'vehicle', field: 'bookPage', from: 'sr3.311,r3.183', to: 'sr3.311,r3.184' },
  // The Wasp's Load: SR3 p.311 prints 68, Rigger 3 p.184 prints 72. The maintainer chose Rigger 3's 72 over the core book's
  // (0.9.2 rules check; the 0.7.0 pack corrections had gone the other way). The stat is stored as value and base.
  { name: 'Northrup Wasp PRC-42B', type: 'vehicle', field: 'attributes.load.base', from: 68, to: 72 },
  { name: 'Northrup Wasp PRC-42B', type: 'vehicle', field: 'attributes.load.value', from: 68, to: 72 },
  // SR3 p.296 prints Concealability 12 for Knowsoft and the Optical Memory Chip (blank before); a rated family is one document.
  { name: 'KnowSoft Gen.', type: 'gear', field: 'concealability', from: '', to: '12' },
  { name: 'KnowSoft Spec.', type: 'gear', field: 'concealability', from: '', to: '12' },
  { name: 'Optical Memory Chip', type: 'gear', field: 'concealability', from: '', to: '12' },
];

const CLIP_SIZES = [4, 5, 6, 7, 8, 10, 11, 12, 14, 15, 16, 18, 20, 24, 25, 28, 30, 32, 35, 38, 40, 42, 50, 60];
const HIC_NOTE = page => `<p>Hi-C rounds — a type this system does not model; its rules are the GM's (${page}).</p>`;
const CAPSULE_NOTE = page => `<p>Capsule rounds — a type this system does not model; its rules are the GM's (${page}).</p>`;

/**
 * Cannon Companion p.38 holds the ammunition table, not p.37 (an illustration): the AV and Capsule clips. Hi-C Plastic Rounds
 * are Concealability 9 per 10 (CC p.38), not 8: a clip of n rounds is 9 less SR3 p.281's footnote (`ClipConceal.penalty`) — the
 * "from" is 8 less it, which is what the 0.9.2 clip migration (earlier in the list) leaves on an owned copy.
 */
const AV_REPRICED = [[32, 625], [35, 685], [38, 745], [40, 785], [42, 825], [50, 985], [60, 1085]];
const CLIP_ROWS = CLIP_SIZES.flatMap(n => [
  // Hi-C Plastic Rounds are Cannon Companion p.38's, so the clips moved from the core ammunition pack to the CC one.
  { name: `${n}-Rnd Clip (Hi-C)`, type: 'ammunition', field: 'bookPage', from: 'sr3.281', to: 'cc.38' },
  { name: `${n}-Rnd Clip (Hi-C)`, type: 'ammunition', field: 'notes', from: HIC_NOTE('sr3.281'), to: HIC_NOTE('cc.38') },
  { name: `${n}-Rnd Clip (AV)`, type: 'ammunition', field: 'bookPage', from: 'cc.37', to: 'cc.38' },
  { name: `${n}-Rnd Clip (Capsule)`, type: 'ammunition', field: 'bookPage', from: 'cc.37', to: 'cc.38' },
  { name: `${n}-Rnd Clip (Capsule)`, type: 'ammunition', field: 'notes', from: CAPSULE_NOTE('cc.37'), to: CAPSULE_NOTE('cc.38') },
  { name: `${n}-Rnd Clip (Hi-C)`, type: 'ammunition', field: 'concealability', from: String(8 - penalty(n)), to: String(9 - penalty(n)) },
]);

/**
 * Rated families are one document each; an owned copy at another level holds that level's figure. Knowsoft is Mp x 150 where
 * the pack had Mp x 100 (Gen. Mp = 3 x rating squared, Spec. 2 x): level 1 is in FIELD_ROWS, the rest here. The Optical
 * Memory Chip is Mp x .5: the 100 Mp level (the 50 Mp one is in FIELD_ROWS).
 */
/** AV clips of 32+ rounds: the shipped price → the formula's (`avClipCost`). */
const AV_ROWS = AV_REPRICED.map(([n, from]) => ({ name: `${n}-Rnd Clip (AV)`, type: 'ammunition', field: 'cost', from, to: avClipCost(n) }));

export const LEVEL_ROWS = [
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap(r => [
    { name: 'KnowSoft Gen.', type: 'gear', field: 'cost', from: 300 * r * r, to: 450 * r * r },
    { name: 'KnowSoft Spec.', type: 'gear', field: 'cost', from: 200 * r * r, to: 300 * r * r },
  ]),
  { name: 'Optical Memory Chip', type: 'gear', field: 'cost', from: 500, to: 50 },
];

/** Sony's Cybercam is the CB5000 (SR3 p.292); the id is unchanged, so the copy's link to the pack entry survives. */
const RENAME_ROWS = [{ name: 'Sony CB500 Cybercam', type: 'gear', field: 'name', from: 'Sony CB500 Cybercam', to: 'Sony CB5000 Cybercam' }];

export const ROWS = [...FIELD_ROWS, ...CLIP_ROWS, ...AV_ROWS, ...LEVEL_ROWS, ...RENAME_ROWS];

const BY_NAME = new Map();
for (const r of ROWS) (BY_NAME.get(r.name) ?? BY_NAME.set(r.name, []).get(r.name)).push(r);

/** A document's value at a row's field: `name`, or a dotted path under `system`. */
export function valueAt(doc, field) {
  if (field === 'name') return doc?.name;
  return field.split('.').reduce((o, k) => (o == null ? undefined : o[k]), doc?.system);
}

/** The update that corrects an owned copy (item or vehicle/drone actor), or null. Overwrites — argued above. */
export function fixItem(doc) {
  const rows = BY_NAME.get(doc?.name);
  if (!rows) return null;
  const out = {};
  for (const r of rows) {
    if (r.type !== doc.type) continue;
    if (r.bookPage && String(doc.system?.bookPage ?? '') !== r.bookPage) continue;
    const cur = valueAt(doc, r.field);
    if (cur === undefined || cur === null || String(cur) !== String(r.from)) continue;
    out[r.field === 'name' ? 'name' : `system.${r.field}`] = r.to;
  }
  return Object.keys(out).length ? out : null;
}

export const BookCorrections092 = { ROWS, valueAt, fixItem };
