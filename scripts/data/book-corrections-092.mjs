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
 *
 * Three optional keys widen a row: `gate` (`{ field: value }` under `system` — every entry must still hold, for a row that
 * tells apart documents of one name, such as the Ranger-X Bow's STR Min levels); and, for TEXT fields, `op: 'append'`
 * (`add`: the paragraph is added once — skipped when the text already holds it) and `op: 'replace'` (`find` → `with`,
 * skipped when `find` is absent). A text op only ADDS or substitutes inside what is there, so a GM's own words survive.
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

/**
 * Formula and placeholder rows (the maintainer's ruling, 0.9.2 rules check): the book prints a PRICE BY FORMULA, or
 * "Restricted", where a number field can hold only a figure — so Cost stays 0 and the formula goes into the description, in
 * our own words, with the page. The generator's gear rows read this table (`docFor`), so a regeneration keeps it.
 */
export const FORMULA_NOTES = {
  'Scanner — Finger/Thumbprint (per Rating)': '<p><strong>Price:</strong> by formula, not a flat figure — Rating × 200¥ (Matrix p.169). Pick the Rating as the item\'s Level and the price follows.</p>',
  'Scanner — Palmprint (per Rating)': '<p><strong>Price:</strong> by formula, not a flat figure — Rating × 300¥ (Matrix p.169). Pick the Rating as the item\'s Level and the price follows.</p>',
  'Scanner — Retinal (per Rating)': '<p><strong>Price:</strong> by formula, not a flat figure — Rating × 1,000¥ (Matrix p.169). Pick the Rating as the item\'s Level and the price follows.</p>',
  'Signal Locator — Simlink (per Rating)': '<p><strong>Price:</strong> by formula, not a flat figure — 25,000¥ plus 5,000¥ for each point of Rating (Matrix p.169). Pick the Rating as the item\'s Level and the price follows.</p>',
  'Vid-link Transmitter (per Rating)': '<p><strong>Price:</strong> by formula, not a flat figure — Rating × 2,000¥ (Matrix p.169). Pick the Rating as the item\'s Level and the price follows.</p>',
  'Credstick Reader Rating 6+': '<p><strong>Price:</strong> the book prints Restricted for both the cost and the Availability (Matrix p.169), so there is no figure to store; Cost is left at 0 and the GM sets the price.</p>',
  'SIN CredStick Checker Rating 6-7': '<p><strong>Price:</strong> the book prints Restricted for both the cost and the Availability (SR3 p.287), so there is no figure to store; Cost is left at 0 and the GM sets the price.</p>',
  'SIN CredStick Checker Rating 8-9': '<p><strong>Price:</strong> the book prints Restricted for both the cost and the Availability (SR3 p.287), so there is no figure to store; Cost is left at 0 and the GM sets the price.</p>',
};

/** The cost note the builder wrote before this ruling, for the rows that had one — what an owned copy holds to be replaced. */
const OLD_COST_NOTES = {
  'Scanner — Finger/Thumbprint (per Rating)': '<p>Cost Rating×200¥ — by rating; set the cost for the rating bought.</p>',
  'Scanner — Palmprint (per Rating)': '<p>Cost Rating×300¥ — by rating; set the cost for the rating bought.</p>',
  'Scanner — Retinal (per Rating)': '<p>Cost Rating×1000¥ — by rating; set the cost for the rating bought.</p>',
  'Signal Locator — Simlink (per Rating)': '<p>Cost 25000+(Rating×5000)¥ — by rating; set the cost for the rating bought.</p>',
  'Vid-link Transmitter (per Rating)': '<p>Cost Rating×2000¥ — by rating; set the cost for the rating bought.</p>',
};

/** Hand-kept cyberware whose price is a formula (the pack stores 0). Name → the note. */
export const WARE_FORMULA_NOTES = {
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map(r => [`Skillwires [${r}] MP ->`,
    '<p><strong>Price:</strong> by formula, not a flat figure — the largest total MP of the skill chips the wires will run × the highest chip Rating × 500¥ (SR3 p.302). Type the total MP in the box above Cost and the price follows.</p>'])),
  'Memory (Varies)': '<p><strong>Price and Essence:</strong> by formula, not flat figures — Essence is the Mp ÷ 300 and the price is Mp × 150¥ (SR3 p.298). Type the Mp in the box above Cost and both follow.</p>',
  'Builtin Device': '<p><strong>Price:</strong> by formula — four times the normal price of the device built in (SR3 p.303). Availability, Street Index and Legality are the device\'s and vary. Type the device\'s price in the box above Cost and this price follows.</p>',
};

/** The cyber-melee weapons carry their implant's printed price (SR3 p.302; M&M pp.17, 32, 42-43) — the maintainer, 2026-12-29, over the 0.9.2 ruling of 0¥. */
export const CYBER_MELEE_NOTE = '<p><strong>Price:</strong> the implant\'s printed price. Buy it as the implant, which brings this weapon entry with it.</p>';
export const CYBER_MELEE = ['H.Razor', 'Hand Razors', 'Razors(CYB)  1', 'Hand Blade', 'Spur', 'Fangs', 'Horn Implants', 'Oral Dart', 'Oral Gun', 'Oral Slasher',
  'Retract. Climbing Claws', 'Shock Hand', 'Venom Sack'];

/** The Ranger-X Bow's book row (Cannon Companion p.13): the per-STR documents are that formula worked out at each STR Min. */
export const RANGER_NOTE = '<p><strong>Book row</strong> (CC p.13): STR Min 2+, damage (STR Min + 4)M, price 120¥ × STR Min. This document is the bow at the STR Min shown; its damage and price are that formula worked out.</p>';

/** An owned Attack that states no version (MDF p.30): what the multiplier is. The compendium lists the eight versions instead of one Attack at 0. */
export const ATTACK_NOTE = '<p><strong>Multiplier:</strong> it varies with the overload — ×2 Light, ×3 Moderate, ×4 Severe, ×5 Deadly (Matrix Defragged p.30); the compendium has each version as its own program.</p>';

const CYBERLIMB_LEGAL = [
  ['Retractable Climbing Claws (Cyberlimb)', '3-N', '6P-N'], ['Retractable Climbing Claws(CYB) 1', 'Legal', '6P-N'],
  ['Tactical Sense Program', '2P-R', '6P-R'], ['Tactical Sense Program (Cyberlimb)', '2P-R', '6P-R'],
  ['Venom Sack(CYB)', '3-N', '4P-Q'], ['Venom Sack (Cyberlimb)', '3-N', '4P-Q'],
  ['Personal Comm Unit (Cyberlimb)', 'Legal', '8-W'],
  // The upstream cell was cut to "As Gu"; the book prints "As gun" (M&M p.155).
  ['+External Clip Port(CYB)', 'As Gu', 'As gun'], ['External Clip Port (Cyberlimb)', 'As Gu', 'As gun'],
];
const TURRET_CF = [
  ['Large Turret (Vehicle)', '36', '72'], ['Large Turret(Anti-Air) (Vehicle)', '37', '73'],
  ['Extra-larget Turret (Vehicle)', '72', '144'], ['Extra-large Turret(Anti-Air) (Vehicle)', '73', '145'],
  ['Remote Large Turret (Vehicle)', '60', '36'], ['Remote Large Turret(Anti-Air) (Vehicle)', '61', '37'],
  ['Remote Ex-Large Turret (Vehicle)', '120', '72'],
];
const KITS = ['Pistol Customization Kit', 'Submachinegun Cust. Kit', 'Rifle Customization Kit', 'Shotgun Customization Kit',
  'Grenade Launcher Cust.Kit', 'LMG Customization Kit', 'MMG Customization Kit', 'HMG Customization Kit', 'Assault Cannon Cust. Kit'].map(n => `${n} (Vehicle)`);

/** The 0.9.2 rulings after the first pack diff: Narcoject's pages, cyberlimb mods, turrets, kits, Ranger-X, notes (see each). */
const RULING_ROWS = [
  // Narcoject: the price row is M&M p.158, the rules text M&M p.119 (the maintainer cites both).
  { name: 'Narcoject', type: 'drug', field: 'bookPage', from: 'mm.119', to: 'mm.158,mm.119' },
  // Cyberlimb mods to the M&M table (pp.152-156): Street Index and legality.
  { name: 'CyGun Dartgun(CYB)', type: 'cyberware', field: 'streetIndex', from: 1.5, to: 2 },
  { name: 'CyGun Dartgun(CYB) (Cyberlimb)', type: 'cyberware', field: 'streetIndex', from: 1.5, to: 2 },
  { name: 'CyGun Taser(Tasr)(CYB) (Cyberlimb)', type: 'cyberware', field: 'streetIndex', from: 2, to: 1.5 },
  { name: 'Orientation System', type: 'cyberware', field: 'streetIndex', from: 2.5, to: 1.5 },
  { name: 'Orientation System (Cyberlimb)', type: 'cyberware', field: 'streetIndex', from: 2.5, to: 1.5 },
  { name: 'Integrity enhancement', type: 'cyberware', field: 'streetIndex', from: 1, to: 1.5 },
  { name: 'Retractable Climbing Claws(CYB) 1', type: 'cyberware', field: 'streetIndex', from: 1, to: 1.5 },
  ...CYBERLIMB_LEGAL.map(([name, from, to]) => ({ name, type: 'cyberware', field: 'legalCode', from, to })),
  { name: 'Pocket Secretary (Basic) (Cyberlimb)', type: 'cyberware', field: 'cost', from: 3000, to: 2000 },
  { name: 'Pair Kid Stealth Legs', type: 'cyberware', field: 'bookPage', from: 'sr3.303', to: 'mm.155' },
  { name: 'Pair Kid Stealth Legs', type: 'cyberware', field: 'streetIndex', from: 1, to: 2 },
  { name: 'Nano Bioware Regenerator->', type: 'bioware', field: 'availability', from: '8/2 weeks', to: '10/2 weeks' },
  // Retinal scanner: (Rating + 2)/72 hrs (Matrix p.169).
  { name: 'Scanner — Retinal (per Rating)', type: 'gear', field: 'availability', from: '(Rating+1)/72 hrs', to: '(Rating+2)/72 hrs' },
  { name: 'Scanner — Retinal (per Rating)', type: 'gear', field: 'streetIndex', from: 2, to: 3 },
  // Formula / Restricted placeholders: the book's formula in the description (own words, with the page).
  ...Object.entries(FORMULA_NOTES).map(([name, add]) => OLD_COST_NOTES[name]
    ? { name, type: 'gear', field: 'description', op: 'replace', find: OLD_COST_NOTES[name], with: add }
    : { name, type: 'gear', field: 'description', op: 'append', add }),
  ...Object.entries(WARE_FORMULA_NOTES).map(([name, add]) => ({ name, type: 'cyberware', field: 'description', op: 'append', add })),
  ...CYBER_MELEE.map(name => ({ name, type: 'melee', field: 'description', op: 'append', add: CYBER_MELEE_NOTE })),
  // Turrets (R3 p.139-141): customization CF; the remote extra-large turret's Load is 35,000 kg; "Extra-larget" is a typo.
  ...TURRET_CF.map(([name, from, to]) => ({ name, type: 'vehiclemod', field: 'cfCost', from, to })),
  // The Large and Extra-large turret figures are on R3 p.141, not p.139.
  ...['Large Turret (Vehicle)', 'Large Turret(Anti-Air) (Vehicle)', 'Extra-larget Turret (Vehicle)', 'Extra-large Turret(Anti-Air) (Vehicle)']
    .map(name => ({ name, type: 'vehiclemod', field: 'bookPage', from: 'r3.139', to: 'r3.141' })),
  { name: 'Remote Ex-Large Turret (Vehicle)', type: 'vehiclemod', field: 'load', from: '75000kg', to: '35000kg' },
  { name: 'Extra-larget Turret (Vehicle)', type: 'vehiclemod', field: 'name', from: 'Extra-larget Turret (Vehicle)', to: 'Extra-large Turret (Vehicle)' },
  // Vehicle weapon customization kits (R3 p.136): a 12-hour base time with an appropriate Weapon B/R (4) test.
  ...KITS.map(name => ({ name, type: 'vehiclemod', field: 'installTime', from: '24 hrs/Vehicle B/R(4)', to: '12 hrs/Weapon B/R(4)' })),
  ...['MMG Customization Kit', 'HMG Customization Kit', 'Assault Cannon Cust. Kit'].map(n => ({ name: `${n} (Vehicle)`, type: 'vehiclemod', field: 'availability', from: '6/42hrs', to: '16/14days' })),
  // Ranger-X Bow (CC p.13): Concealability 2 (Availability stays 5/36 hrs, the book's figure; 4/36 is the arrows row); the STR Min 3 bow was stored as STR Min 2 (and Concealability 3).
  { name: 'Ranger-X Bow', type: 'projectile', field: 'concealability', from: '3', to: '2' },
  { name: 'Ranger-X Bow', type: 'projectile', field: 'strMin', gate: { damage: '7M', cost: 360 }, from: 2, to: 3 },
  { name: 'Ranger-X Bow', type: 'projectile', field: 'description', op: 'replace', gate: { damage: '7M' }, find: 'Damage 7M; Concealability 3.', with: 'Damage 7M; Concealability 2.' },
  { name: 'Ranger-X Bow', type: 'projectile', field: 'description', op: 'append', add: RANGER_NOTE },
  // Matrix Defragged: Encrypt, Exploit and Redirect are on p.31; Attack's multiplier varies (p.30).
  { name: 'Encrypt', type: 'program', field: 'bookPage', from: 'matrix-defragged.30', to: 'matrix-defragged.31' },
  { name: 'Exploit', type: 'program', field: 'bookPage', from: 'matrix-defragged.29', to: 'matrix-defragged.31' },
  { name: 'Redirect', type: 'program', field: 'bookPage', from: 'matrix-defragged.29', to: 'matrix-defragged.31' },
  { name: 'Encrypt', type: 'program', field: 'description', op: 'replace', find: '(Matrix Defragged p.30)', with: '(Matrix Defragged p.31)' },
  { name: 'Exploit', type: 'program', field: 'description', op: 'replace', find: '(Matrix Defragged p.29)', with: '(Matrix Defragged p.31)' },
  { name: 'Redirect', type: 'program', field: 'description', op: 'replace', find: '(Matrix Defragged p.29)', with: '(Matrix Defragged p.31)' },
  { name: 'Attack', type: 'program', field: 'description', op: 'append', bookPage: 'matrix-defragged.30', add: ATTACK_NOTE },
  // Target: Awakened Lands p.109 gives each compound its Vector (blank before; a blank is filled, a GM's entry is left).
  { name: 'Altyerre', type: 'drug', field: 'vector', from: '', to: 'Contact' },
  { name: 'Kuman-Nhepa', type: 'drug', field: 'vector', from: '', to: 'Ingestion' },
  { name: "Wudu'aku", type: 'drug', field: 'vector', from: '', to: 'Ingestion' },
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

export const ROWS = [...FIELD_ROWS, ...RULING_ROWS, ...CLIP_ROWS, ...AV_ROWS, ...LEVEL_ROWS, ...RENAME_ROWS];

const BY_NAME = new Map();
for (const r of ROWS) (BY_NAME.get(r.name) ?? BY_NAME.set(r.name, []).get(r.name)).push(r);

/** A document's value at a row's field: `name`, or a dotted path under `system`. */
export function valueAt(doc, field) {
  if (field === 'name') return doc?.name;
  return field.split('.').reduce((o, k) => (o == null ? undefined : o[k]), doc?.system);
}

/** The update that corrects an owned copy (item or vehicle/drone actor), or null. Overwrites — argued above. */
export function fixItem(doc) {
  return applyRows(BY_NAME, doc);
}

/** The row matcher, over any table indexed by document name (also the 0.10.0 numbers table). */
export function applyRows(byName, doc) {
  const rows = byName.get(doc?.name);
  if (!rows) return null;
  const out = {};
  for (const r of rows) {
    if (r.type !== doc.type) continue;
    if (r.bookPage && String(doc.system?.bookPage ?? '') !== r.bookPage) continue;
    if (r.gate && Object.entries(r.gate).some(([k, v]) => String(valueAt(doc, k)) !== String(v))) continue;
    const key = r.field === 'name' ? 'name' : `system.${r.field}`;
    const cur = valueAt(doc, r.field);
    if (r.op) {
      // A text op works on what is there now (a row earlier in the table may already have changed it this pass).
      const text = out[key] ?? cur;
      if (typeof text !== 'string') continue;
      if (r.op === 'append' && !text.includes(r.add)) out[key] = text + r.add;
      else if (r.op === 'replace' && text.includes(r.find) && !text.includes(r.with)) out[key] = text.replace(r.find, r.with);
      continue;
    }
    if (cur === undefined || cur === null || String(cur) !== String(r.from)) continue;
    out[key] = r.to;
  }
  return Object.keys(out).length ? out : null;
}

export const BookCorrections092 = { ROWS, valueAt, fixItem };
