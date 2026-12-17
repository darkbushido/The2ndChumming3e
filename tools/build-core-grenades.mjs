#!/usr/bin/env node
/**
 * Ship the SR3 core book's grenades in `sr3e-sr3-projectiles` — TODO 144.
 *
 *   node tools/build-core-grenades.mjs           write packs-src/sr3e-sr3-projectiles/*.json
 *   node tools/build-core-grenades.mjs --check   exit 1 if any file differs — changes nothing
 *
 * Source: **SR3 core rulebook, p.283, the Explosives Table** — "Grenades". Every row below is the
 * printed row, and the tests (`tests/core-grenades.test.mjs`) hold the same quotation:
 *
 *   Grenade Type            Conceal Damage      Blast  Weight Avail.        Cost St.Index Legal
 *   Offensive (HE or AP)    6       10S         –1/m   .25    4/4 days      30¥  2        3–J
 *   Defensive (HE or AP)    6       10S         –1/.5m .25    4/4 days      30¥  2        3–J
 *   Concussion              6       12M (Stun)  –1/m   .25    5/4 days      30¥  2        3–J
 *   Gas (Neuro-Stun VII)    5       Special     —      .25    8/4 days      60¥  2        3–J
 *   Smoke                   6       —           —      .25    3/24 hrs      30¥  2        5–J
 *   Smoke (IR)              6       —           —      .25    4/48 hrs      40¥  2        5–J
 *   Flash-Pak               12      Special     —      .2     3/36 hrs      250¥ 1        Legal
 *   Mini-grenade            8       by grenade  by grenade .1  +2/by grenade x2   +1       by grenade
 *
 * ⚠ "(HE or AP)" is ONE printed row, so each of Offensive and Defensive ships twice with identical
 *   numbers; the two differ only in the damage rules (p.119: "Determine damage from AP grenades
 *   according to the flechette rules (p. 116)"), which the notes state.
 * ⚠ The Mini-grenade row is a MODIFIER — "by grenade" — so it ships applied to each grenade a launcher
 *   can fire, as `ammunition` in `sr3e-sr3-ammunition` (TODO 163): Conceal 8, Weight .1, Availability +2,
 *   Cost ×2, Street Index +1; Damage, Blast and Legality the grenade's (`MiniGrenade.fromGrenade`). The
 *   Flash-Pak has none: it is a pak, not a grenade. Each mini-grenade is stated for the launcher class
 *   (`gunClass: 'GrLn'`), is loose rounds of one (the price is per grenade), and carries its grenade's
 *   `blast` / `flechette` / area, which the launcher reads from the round it was loaded with.
 * ⚠ `legal` is a boolean and the book prints a code ("3–J"); the code goes in the notes and `legal`
 *   is false for everything but the row printed "Legal".
 * ⚠ Ids are DERIVED from the name, so a re-run reuses the same keys and never orphans a document.
 *   Only files this tool owns (flagged `flags.The2ndChumming3e.generatedBy`) are ever rewritten or removed.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { WeaponDescriptions } from '../scripts/data/weapon-descriptions.mjs';
import { MiniGrenade } from '../scripts/data/mini-grenade.mjs';
import { defaultImage } from '../scripts/data/item-icons.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR  = join(root, 'packs-src', 'sr3e-sr3-projectiles');
const AMMO_DIR = join(root, 'packs-src', 'sr3e-sr3-ammunition');
const CC_AMMO_DIR = join(root, 'packs-src', 'sr3e-cc-ammunition');   // TODO 365: the named rounds, CC p.28
const CHECK = process.argv.includes('--check');

/** 16 hex chars derived from a string — stable across runs (same function as patch-johnson-stats). */
function idFor(text) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    h1 = Math.imul(h1 ^ text.charCodeAt(i), 16777619) >>> 0;
    h2 = Math.imul(h2 + text.charCodeAt(i), 2246822519) >>> 0;
  }
  return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).slice(0, 16);
}

const AP = '<p>AP grenades are offensive or defensive grenades with high fragmentation; they are specifically designed to damage unarmored people. Determine damage from AP grenades according to the flechette rules (SR3 p.116, p.119).</p>';
const MINI = '<p>Also comes as a mini-grenade for a grenade launcher (SR3 p.283): same effects, weight .1, and it does not arm until it has travelled five metres. The mini-grenade ships in the ammunition pack.</p>';

/** The printed rows. `note` is the book's own explanation of the type. */
const ROWS = [
  { name: 'Offensive HE Grenade', conceal: '6', damage: '10S', blast: '-1/m',   weight: 0.25, avail: '4/4 days', cost: 30, index: '2', legality: '3-J', legal: false, note: MINI },
  { name: 'Offensive AP Grenade', conceal: '6', damage: '10S', blast: '-1/m',   weight: 0.25, avail: '4/4 days', cost: 30, index: '2', legality: '3-J', legal: false, note: AP, flechette: true },
  { name: 'Defensive HE Grenade', conceal: '6', damage: '10S', blast: '-1/.5m', weight: 0.25, avail: '4/4 days', cost: 30, index: '2', legality: '3-J', legal: false, note: MINI },
  { name: 'Defensive AP Grenade', conceal: '6', damage: '10S', blast: '-1/.5m', weight: 0.25, avail: '4/4 days', cost: 30, index: '2', legality: '3-J', legal: false, note: AP, flechette: true },
  { name: 'Concussion Grenade',   conceal: '6', damage: '12M Stun', blast: '-1/m', weight: 0.25, avail: '5/4 days', cost: 30, index: '2', legality: '3-J', legal: false,
    note: '<p>The book prints the Damage Code as "12M (Stun)".</p>' },
  { name: 'Gas Grenade (Neuro-Stun VIII)', conceal: '5', damage: 'Special', blast: '', weight: 0.25, avail: '8/4 days', cost: 60, index: '2', legality: '3-J', legal: false,
    areaRadius: 10, areaEffect: 'A cloud of stun gas: everything within 10 m is exposed, for 2 Combat Turns (less in windy areas, at the gamemaster\'s discretion).',
    note: '<p>Instead of exploding, these cylindrical grenades release a cloud of stun gas — commonly Neuro-Stun VIII (see p.250), although they may be filled with other chemicals. The gas cloud affects everything within a 10-metre radius, and lasts for 2 Combat Turns (less in windy areas, at the gamemaster\'s discretion).</p><p>The p.283 Explosives Table row prints "Neuro-Stun VII"; the book\'s text and the toxin entry (p.250) are VIII, so this item is named VIII (the maintainer\'s ruling, 2026-10-17).</p>' },
  { name: 'Smoke Grenade',        conceal: '6', damage: '--', blast: '', weight: 0.25, avail: '3/24 hrs', cost: 30, index: '2', legality: '5-J', legal: false,
    areaRadius: 10, areaEffect: 'A smoke cloud 20 m across for 2 Combat Turns (less in windy areas): it obscures vision — apply the visibility modifiers (SR3 p.112).',
    note: '<p>Releases a cloud of smoke that fills an area 20 metres in diameter, lasting for 2 Combat Turns (less in windy areas). Smoke obscures vision, applying visibility modifiers to relevant tests.</p>' },
  { name: 'Smoke (IR) Grenade',   conceal: '6', damage: '--', blast: '', weight: 0.25, avail: '4/48 hrs', cost: 40, index: '2', legality: '5-J', legal: false,
    areaRadius: 10, areaEffect: 'An infra-red smoke cloud 20 m across for 2 Combat Turns: hot particles obscure thermographic vision as well as normal sight.',
    note: '<p>Infra-red smoke contains hot particles that obscure thermographic vision. Otherwise as a smoke grenade.</p>' },
  { name: 'Flash-Pak',            conceal: '12', damage: 'Special', blast: '', weight: 0.2, avail: '3/36 hrs', cost: 250, index: '1', legality: 'Legal', legal: true,
    areaEffect: 'Anyone facing it takes +4 to target numbers (+2 with flare compensation); it negates poor or no lighting modifiers but adds its own +2 from the strobing.',
    note: '<p>The size of a pack of cigarettes, this unit contains four quartz-halogen micro-flashes designed to fire in random strobe sequences to disorient, distract and blind opponents. Anyone facing a flash-pak receives a +4 target number modifier (+2 if the target has flare compensation). The pak also negates modifiers from poor or no lighting, but imposes its own +2 modifier because of the strobing flashes.</p>' },
];

/** A grenade is a thrown projectile: the drawn grenade icon (scripts/data/item-icons.mjs). */
const IMG = defaultImage({ type: 'projectile', name: 'Grenade', system: { category: 'GR' } });
/** A mini-grenade is ammunition: the drawn icon (scripts/data/item-icons.mjs). */
const MINI_IMG = defaultImage({ type: 'ammunition', system: { loadMechanism: 'm' } });

/** Every grenade row but the Flash-Pak comes as a mini-grenade. */
const hasMini = row => row.name !== 'Flash-Pak';

/** "Offensive HE Grenade" → "Offensive HE Mini-grenade"; "Smoke (IR) Grenade" → "Smoke (IR) Mini-grenade". */
const miniName = name => /Grenade/.test(name) ? name.replace('Grenade', 'Mini-grenade') : `${name} Mini-grenade`;

function buildMiniDoc(row) {
  const name = miniName(row.name);
  const id   = idFor(`sr3e-sr3-ammunition|core-mini-grenade|${name}`);
  const m    = MiniGrenade.fromGrenade(row);
  const blastLine = m.blast ? `Blast ${m.blast.replace('-', '–')}.` : 'No blast.';
  const notes = `<p>A mini-grenade for a grenade launcher (SR3 p.283): the ${row.name}'s effects, fired rather than thrown. `
    + `It does not arm until it has travelled about five metres (SR3 p.118).</p>`
    + (row.flechette ? AP : '')
    + `<p>SR3 p.283, the Mini-grenade row applied to the ${row.name} row: Conceal 8, Weight .1, Availability ${row.avail} +2, `
    + `Cost ${row.cost}¥ ×2, Street Index ${row.index} +1. Legality ${m.legality}. ${blastLine}</p>`;
  return {
    _key: `!items!${id}`,
    doc: {
      _id: id,
      name,
      type: 'ammunition',
      system: {
        concealability: m.conceal,
        damage: m.damage,
        ammoType: 'regular',
        loadMechanism: 'm',
        countedIn: 'rounds',
        gunClass: MiniGrenade.LAUNCHER_CLASS,
        rounds: 1,
        reloads: 0,
        roundsPerReload: 0,
        weight: m.weight,
        availability: m.avail,
        cost: m.cost,
        streetIndex: m.index,
        legality: m.legality,   // as printed, SR3 p.283 (2026-10-25)
        bookPage: 'sr3.283',
        notes,
        blast: m.blast,
        ...(row.flechette ? { flechette: true } : {}),
        ...(row.areaRadius ? { areaRadius: row.areaRadius } : {}),
        ...(row.areaEffect ? { areaEffect: row.areaEffect } : {}),
      },
      effects: [],
      flags: { The2ndChumming3e: { generatedBy: 'build-core-grenades' } },
      img: MINI_IMG,
    },
    embedded: {},
  };
}

function buildDoc(row) {
  const id = idFor(`sr3e-sr3-projectiles|core-grenade|${row.name}`);
  const blastLine = row.blast ? `Blast ${row.blast.replace('-', '–')}.` : 'No blast.';
  const notes = `${row.note}<p>SR3 p.283 — Legality ${row.legality}. ${blastLine}</p>`;
  return {
    _key: `!items!${id}`,
    doc: {
      _id: id,
      name: row.name,
      type: 'projectile',
      system: {
        category: 'GR',
        skill: 'Throwing Weapons',
        attribute: 'strength',
        concealability: row.conceal,
        strMin: 0,
        damage: row.damage,
        weight: String(row.weight).replace(/^0\./, '.'),
        availability: row.avail,
        cost: row.cost,
        streetIndex: row.index,
        legal: row.legal,
        legality: row.legality,   // as printed, SR3 p.283 (2026-10-25)
        bookPage: 'sr3.283',
        notes,
        isAoE: true,
        blast: row.blast,
        ...(row.areaRadius ? { areaRadius: row.areaRadius } : {}),
        ...(row.areaEffect ? { areaEffect: row.areaEffect } : {}),   // no-damage area grenades (TODO 155)
        ...(row.flechette ? { flechette: true } : {}),   // AP: the flechette rules, SR3 p.119 (TODO 156)
        hands: 1,
      },
      effects: [],
      flags: { The2ndChumming3e: { generatedBy: 'build-core-grenades' } },
      img: IMG,
    },
    embedded: {},
  };
}

const fillWeapon = doc => { const d = WeaponDescriptions.fixItem(doc); if (d) doc.system.description = d['system.description']; return doc; };
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fileNameFor = doc => `${slug(doc.doc.name)}.${doc.doc._id}.json`;

/**
 * Rockets and missiles — SR3 p.281, the Ammunition table (TODO 233). One item per row: the warhead and the
 * projectile are sold as one. AP uses the flechette rules (p.120); AV carries the anti-vehicle type.
 *
 *                    Int  Damage  Blast    Weight  Availability  Cost    St.Index  Legal
 *   Rockets   AP     NA   16D     -1/.5m   2       8/14 days     1,000¥  2         1-K
 *             AV     NA   16D     -8/m     3       8/14 days     2,000¥  2         1-K
 *             HE     NA   16D     -1/m     2       8/14 days     1,500¥  2         1-K
 *   Missiles  AP     3    16D     -1/.5m   2.25    12/14 days    2,500¥  3         1-K
 *             AV     4    16D     -8/m     3.25    12/14 days    5,000¥  3         1-K
 *             HE     3    16D     -1/m     2.25    12/14 days    3,750¥  3         1-K
 */
const ROCKET_ROWS = [
  { name: 'Anti-Personnel Rocket',  warhead: 'ap', intelligence: null, blast: '-1/.5m', weight: 2,    avail: '8/14 days',  cost: 1000, index: '2' },
  { name: 'Anti-Vehicle Rocket',    warhead: 'av', intelligence: null, blast: '-8/m',   weight: 3,    avail: '8/14 days',  cost: 2000, index: '2' },
  { name: 'High-Explosive Rocket',  warhead: 'he', intelligence: null, blast: '-1/m',   weight: 2,    avail: '8/14 days',  cost: 1500, index: '2' },
  { name: 'Anti-Personnel Missile', warhead: 'ap', intelligence: 3,    blast: '-1/.5m', weight: 2.25, avail: '12/14 days', cost: 2500, index: '3' },
  { name: 'Anti-Vehicle Missile',   warhead: 'av', intelligence: 4,    blast: '-8/m',   weight: 3.25, avail: '12/14 days', cost: 5000, index: '3' },
  { name: 'High-Explosive Missile', warhead: 'he', intelligence: 3,    blast: '-1/m',   weight: 2.25, avail: '12/14 days', cost: 3750, index: '3' },
];

const WARHEAD_NOTE = {
  ap: 'High-explosive and fragmentation warhead (SR3 p.280): damage follows the flechette rules (p.116, p.120).',
  av: 'Pierces a vehicle\'s armour — armour counts at half and the vehicle gets no Power or Level reduction (p.149); halves a Barrier Rating (p.120). Does not explode if it misses (p.280).',
  he: 'General destruction (SR3 p.280). Against a vehicle: half Power and a Level down, like a grenade (p.149).',
};

function buildRocketDoc(row) {
  const id = idFor(`sr3e-sr3-ammunition|core-rocket|${row.name}`);
  const guided = row.intelligence > 0;
  const notes = `<p>${WARHEAD_NOTE[row.warhead]}</p>`
    + (guided
      ? `<p>A guided missile, Intelligence ${row.intelligence}: that many extra dice while its targeting circuits are used, and that many metres off the scatter (SR3 p.120).</p>`
      : '<p>An unguided rocket (SR3 p.120).</p>')
    + `<p>SR3 p.281: 16D, Blast ${row.blast.replace('-', '–')}, scatter 2D6 m less 1 m per success (p.120). Legality 1-K.</p>`;
  const doc = {
    _id: id,
    name: row.name,
    type: 'ammunition',
    system: {
      damage: '16D',
      ammoType: row.warhead === 'av' ? 'antiVehicle' : 'regular',
      loadMechanism: 'b',   // the core launcher is break action, 4(b) (p.279); loose rounds load any mechanism
      countedIn: 'rounds',
      gunClass: 'MisLn',
      rounds: 1,
      reloads: 0,
      roundsPerReload: 0,
      weight: row.weight,
      availability: row.avail,
      cost: row.cost,
      streetIndex: row.index,
      legality: '1-K',
      bookPage: 'sr3.281',
      notes,
      blast: row.blast,
      ...(row.warhead === 'ap' ? { flechette: true } : {}),
      ...(guided ? { intelligence: row.intelligence } : {}),
    },
    effects: [],
    flags: { The2ndChumming3e: { generatedBy: 'build-core-grenades' } },
  };
  doc.img = defaultImage(doc);
  return { _key: `!items!${id}`, doc, embedded: {} };
}

/**
 * The rounds the Cannon Companion's specialized launchers name — CC p.28, the second table (TODO 365). Printed
 * rows; `Rocket.fitsLauncher` keeps each to its own launcher (`specialFor`). Legal "1-J" is as printed.
 *
 *                       Int  Damage    Blast    Scatter  Weight Availability  Cost    SI
 *   Arbelast II MAW     NA   15D (HE)  -1/.5m   2D6 + 2  2.5    8/48 hrs      900¥    2
 *   Ballista MK I       NA   14D (AV)  -7/m     2D6      2.75   12/21 days    1,000¥  4
 *   Ballista MK II      6    14D (AV)  -7/m     2D6      2.75   14/28 days    2,000¥  4
 *   Ballista MK III     5    14D (AV)  -7/m     2D6      2.75   18/28 days    2,500¥  4
 *   Great Dragon ATGM   4    20D (AV)  -5/m     2D6      3      8/48 hrs      1,000¥  2
 *   M79B1 LAW           NA   12D (HE)  -1/.5m   2D6 + 2  2.5    6/36 hrs      750¥    2
 *   Vogeljäger Missile  5    14D (AV)  -2/m     2D6      17     18/28 days    5,000¥  4
 *
 * ⚠ The Vogeljäger "is less effective against ground-based targets, receiving a +4 target number modifier and
 * inflicting only 8D damage (AV), reduced by -2 per half meter" — the SAME missile and price, so it ships twice: the
 * anti-air profile (the printed row) and the ground one. ⚠ The Briefcase Rocket (SotA2064 p.34) "uses the same
 * statistics as the M79B1 LAW rocket", so that round names both launchers.
 */
const NAMED_ROCKET_ROWS = [
  { name: 'Arbelast II MAW Rocket', warhead: 'he', launcher: 'Arbelast II MAW', damage: '15D', intelligence: null, blast: '-1/.5m', scatterBonus: 2, weight: 2.5, avail: '8/48 hrs', cost: 900, index: '2',
    note: 'A heavier rocket and warhead than the LAW\'s, treated as a high-explosive rocket (CC p.28).' },
  { name: 'Ballista Mk I Rocket', warhead: 'av', launcher: 'Ballista Mis. Launcher', damage: '14D', intelligence: null, blast: '-7/m', weight: 2.75, avail: '12/21 days', cost: 1000, index: '4',
    note: 'An armor-piercing rocket for the Ballista, fired direct or indirect (CC p.28).' },
  { name: 'Ballista Mk II Missile', warhead: 'av', launcher: 'Ballista Mis. Launcher', damage: '14D', intelligence: 6, blast: '-7/m', weight: 2.75, avail: '14/28 days', cost: 2000, index: '4',
    note: 'An armor-piercing, semi-smart missile for the Ballista, direct fire only (CC p.28).' },
  { name: 'Ballista Mk III Missile', warhead: 'av', launcher: 'Ballista Mis. Launcher', damage: '14D', intelligence: 5, blast: '-7/m', weight: 2.75, avail: '18/28 days', cost: 2500, index: '4', designator: true,
    note: 'An armor-piercing, laser-tracking missile for the Ballista, direct or indirect. It must be directed by a laser, microwave or radar designator — choose which when buying it (CC p.28).' },
  { name: 'Great Dragon ATGM Missile', warhead: 'av', launcher: 'Great Dragon ATGM', damage: '20D', intelligence: 4, blast: '-5/m', weight: 3, avail: '8/48 hrs', cost: 1000, index: '2',
    note: 'An anti-tank guided missile (CC p.28).' },
  { name: 'M79B1 LAW Rocket', warhead: 'he', launcher: 'M79B1 LAW, Briefcase Rocket', damage: '12D', intelligence: null, blast: '-1/.5m', scatterBonus: 2, weight: 2.5, avail: '6/36 hrs', cost: 750, index: '2',
    note: 'The light anti-armor rocket, considered high-explosive (CC p.28). The Briefcase Rocket\'s round uses these statistics (SotA2064 p.34).' },
  { name: 'Vogeljager Missile (anti-air)', warhead: 'av', launcher: 'Vogeljager Man Portable', damage: '14D', intelligence: 5, blast: '-2/m', weight: 17, avail: '18/28 days', cost: 5000, index: '4',
    note: 'Extremely effective against airborne targets (CC p.28). Against a target on the ground use the ground profile of this missile.' },
  { name: 'Vogeljager Missile (ground target)', warhead: 'av', launcher: 'Vogeljager Man Portable', damage: '8D', intelligence: 5, blast: '-2/.5m', targetMod: 4, weight: 17, avail: '18/28 days', cost: 5000, index: '4',
    note: 'The Vogeljager Missile fired at a target on the ground: +4 to the target number, only 8D (AV), reduced by 2 per half metre (CC p.28). The same missile and price as the anti-air profile — load whichever the shot needs.' },
];

function buildNamedRocketDoc(row) {
  const id = idFor(`sr3e-cc-ammunition|named-rocket|${row.name}`);
  const guided = row.intelligence > 0;
  const kind = row.warhead === 'av' ? 'anti-vehicular (AV): divide all Barrier Ratings and vehicle armor by 2 (CC p.28)' : 'high-explosive (CC p.28)';
  const notes = `<p>${row.note}</p><p>Fits only ${row.launcher.split(', ').join(' and ')} (CC p.28: a specialized launcher takes no other round). ${kind[0].toUpperCase()}${kind.slice(1)}.</p>`
    + (guided ? `<p>A guided missile, Intelligence ${row.intelligence}: that many extra dice while its targeting circuits are used, and that many metres off the scatter (SR3 p.120).</p>` : '')
    + `<p>CC p.28: ${row.damage}, Blast ${row.blast.replace('-', '–')}, scatter 2D6${row.scatterBonus ? ` + ${row.scatterBonus}` : ''} m less 1 m per success (SR3 p.120). Legality 1-J.</p>`;
  const doc = {
    _id: id,
    name: row.name,
    type: 'ammunition',
    system: {
      damage: row.damage,
      ammoType: row.warhead === 'av' ? 'antiVehicle' : 'regular',
      loadMechanism: 'b',
      countedIn: 'rounds',
      gunClass: 'MisLn',
      forWeapon: '',
      specialFor: row.launcher,
      rounds: 1,
      reloads: 0,
      roundsPerReload: 0,
      weight: row.weight,
      availability: row.avail,
      cost: row.cost,
      streetIndex: row.index,
      legality: '1-J',
      bookPage: 'cc.28',
      notes,
      blast: row.blast,
      ...(guided ? { intelligence: row.intelligence } : {}),
      ...(row.scatterBonus ? { scatterBonus: row.scatterBonus } : {}),
      ...(row.targetMod ? { targetMod: row.targetMod } : {}),
      ...(row.designator ? { designator: true } : {}),
    },
    effects: [],
    flags: { The2ndChumming3e: { generatedBy: 'build-core-grenades' } },
  };
  doc.img = defaultImage(doc);
  return { _key: `!items!${id}`, doc, embedded: {} };
}

/** The pieces, on an object so a test (and a mutant) can reach them. */
export const CoreGrenades = {
  ROWS, ROCKET_ROWS, NAMED_ROCKET_ROWS, hasMini, fileNameFor,
  buildNamedRocketDoc: (...a) => { const d = buildNamedRocketDoc(...a); fillWeapon(d.doc); return d; },
  buildRocketDoc: (...a) => { const d = buildRocketDoc(...a); fillWeapon(d.doc); return d; },
  buildDoc: (...a) => { const d = buildDoc(...a); fillWeapon(d.doc); return d; },
  buildMiniDoc: (...a) => { const d = buildMiniDoc(...a); fillWeapon(d.doc); return d; },
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const files = docs => new Map(docs.map(d => [CoreGrenades.fileNameFor(d), JSON.stringify((fillWeapon(d.doc), d), null, 2) + '\n']));
  const packs = [
    [DIR,      files(CoreGrenades.ROWS.map(CoreGrenades.buildDoc))],
    [AMMO_DIR, files([...CoreGrenades.ROWS.filter(CoreGrenades.hasMini).map(CoreGrenades.buildMiniDoc),
                      ...CoreGrenades.ROCKET_ROWS.map(CoreGrenades.buildRocketDoc)])],
    [CC_AMMO_DIR, files(CoreGrenades.NAMED_ROCKET_ROWS.map(CoreGrenades.buildNamedRocketDoc))],
  ];
  let dirty = 0;
  for (const [dir, want] of packs) {
    for (const [file, text] of want) {
      const p = join(dir, file);
      const have = existsSync(p) ? readFileSync(p, 'utf8').replace(/\r\n/g, '\n') : null;
      if (have !== text) { dirty++; console.log(`${CHECK ? 'differs' : 'write'}  ${file}`); if (!CHECK) writeFileSync(p, text); }
    }
    // Remove only files this tool wrote earlier and no longer wants.
    for (const f of readdirSync(dir).filter(f => f.endsWith('.json') && !want.has(f))) {
      if (JSON.parse(readFileSync(join(dir, f), 'utf8')).doc?.flags?.The2ndChumming3e?.generatedBy !== 'build-core-grenades') continue;
      dirty++; console.log(`${CHECK ? 'stale' : 'remove'}  ${f}`); if (!CHECK) unlinkSync(join(dir, f));
    }
  }
  console.log(dirty ? (CHECK ? `${dirty} file(s) out of date.` : `${dirty} file(s) written.`) : 'Up to date.');
  process.exit(CHECK && dirty ? 1 : 0);
}
