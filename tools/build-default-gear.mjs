/**
 * Build the default-on books' non-weapon, non-cyberware gear into per-book packs · TODO 91/92.
 *
 * Requested 2026-09-14: *"audit the non weapon, non cyberware/bioware gear in the shipped packs and
 * make sure everything in the default books are included."* Until this, eight declared item types
 * shipped **no documents at all** (TODO 91) — gear, ammunition and medical among them — so a table
 * could not drag a medkit, a clip of APDS or a bug scanner off a compendium.
 *
 * Reads the VENDORED generator data (`rawdata/SRCG-SR3-Gear.json`, `rawdata/SRCG-SR2-Gear.json` —
 * see `rawdata/SRCG-README.md`) and writes, per default-on book:
 *
 * | Upstream category | Item type | Pack |
 * |---|---|---|
 * | surveillance, vision, electronics, lifestyle extras, chips, credsticks, explosives, magical, accessories, "stuff with ratings" | `gear` | `sr3e-<book>-gear` |
 * | Biotech | `medical` | `sr3e-<book>-medical` |
 * | Ammunition — `N-Rnd Clip (Type)` → one pre-filled clip; `… Rnds` → a box of 10 | `ammunition` | `sr3e-<book>-ammunition` |
 * | Drugs, Chemicals, Toxins | `drug` | the book's drugs pack |
 * | Clothing and Armor | `armor` | the book's armor pack |
 *
 * ⚠ **SR3 books from the SR3 file, SR2 books from the SR2 file.** The SR3 file repeats SR2 rows with
 * `sr2.???` pages; the SR2 file has the real ones.
 * ⚠ **Only what the book does not already ship.** A name the book's pack of that type already holds
 * is skipped — the shipped armor and drugs keep their own data.
 * ⚠ **Out of scope** (the maintainer): weapons, grenades, cyberware, bioware (and nanoware), vehicles
 * and vehicle gear. Counted in the report, never written.
 * ⚠ **Owned documents only.** Everything written carries `flags.The2ndChumming3e.generatedBy`, and a
 * re-run replaces exactly those — ids are derived (`idFor`), so nothing is orphaned or duplicated.
 * ⚠ **Foundry must be CLOSED** for `--install`; run it plain for the repo, then `--install`.
 *
 *   node tools/build-default-gear.mjs --report   # what would be written, per book — writes nothing
 *   node tools/build-default-gear.mjs            # write the repo packs + system.json
 *   node tools/build-default-gear.mjs --install  # write the install's packs + system.json
 */
import { ClassicLevel } from 'classic-level';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { copyPacks } from './lib/pack-copy.mjs';
import { readSourceDir, writeSourceDir, rebuildPack } from './lib/pack-source.mjs';
import { AmmoStock } from '../scripts/data/ammo-stock.mjs';
// A prepacked clip's Concealability takes SR3 p.281's footnote (the maintainer's 0.9.2 ruling).
import { clipConceal, penalty as clipPenalty } from '../scripts/data/clip-conceal.mjs';
import { avClipCost, FORMULA_NOTES } from '../scripts/data/book-corrections-092.mjs';
import { VirtualInstructor } from '../scripts/data/virtual-instructor.mjs';
// Belted ammunition adds rounds/100 to the Availability — SR3 p.281's second footnote (the maintainer's 0.9.2 ruling).
import { beltAvailability, beltRounds, looseName } from '../scripts/data/belt-availability.mjs';
import { PLAYABLE_EDITIONS, SOURCE_BOOKS } from '../scripts/config.js';
// The system's own rating reader — the name, then GEAR_RATINGS — so a generated item agrees with
// `itemRating`, migration 0.5.2 and `tools/patch-name-ratings.mjs`, which would otherwise fill it later.
import { knownRating, ratingFromName } from '../scripts/data/item-rating.mjs';
import { defaultImage } from '../scripts/data/item-icons.mjs';
import { ModRatings } from '../scripts/data/mod-ratings.mjs';
import { RatedFamilies } from '../scripts/data/rated-families.mjs';
import { ModFor } from '../scripts/data/mod-for.mjs';
import { replaceFamilies } from './lib/collapsed-mods.mjs';
import { fillLegality } from './lib/legality-fill.mjs';
import { ModEffects } from '../scripts/data/mod-effects.mjs';
import { ItemMods } from '../scripts/data/item-mods.mjs';
import { PAGE_ROWS } from '../scripts/data/book-pages-0-10-0.mjs';
import { WeaponDescriptions } from '../scripts/data/weapon-descriptions.mjs';
import { ModDescriptions } from '../scripts/data/mod-descriptions.mjs';

/**
 * Rated families whose levels two books print, so upstream files them in two packs — collapsed into ONE document in
 * `into` (the maintainer, 2026-10-27). The other book's level stays in the level table with its own `bookPage`, and
 * `ModRatings.levelsFor` offers it only while that book is on.
 *   - **Gas Vent** — I-III SR3 p.282 (sr3e-sr3-gear), IV Cannon Companion p.35 (sr3e-cc-gear). The level is the RC.
 */
export const CROSS_PACK_FAMILIES = [
  { key: 'weapon|Gas Vent', into: 'sr3e-sr3-gear', from: 'sr3e-cc-gear' },
];
import { setPath } from '../scripts/data/cyberlimb-mods.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..');
export const GENERATOR = 'build-default-gear';

/** Default-on books per edition — `SOURCE_BOOKS` with `enabled: true` (asserted by a test). */
export const EDITION_BOOKS = {
  SR3: ['sr3', 'cc', 'mm', 'mits', 'r3', 'comp', 'mat', 'matrix-defragged'],
  SR2: ['sr2', 'ct', 'ssc', 'st', 'fof', 'pna'],
};
const SOURCES = [
  { edition: 'SR3', file: 'rawdata/SRCG-SR3-Gear.json' },
  { edition: 'SR2', file: 'rawdata/SRCG-SR2-Gear.json' },
];

/**
 * Book text the generator's data does not carry, by item name (TODO 160). The Explosives Table, SR3 p.283,
 * prints a Blast and a Legal column the upstream rows lack. The Blast is what the Power of the blast loses
 * per metre: *"The Damage Code is (Rating)D per kilogram … The Power of the blast is reduced by the base
 * rating per meter."*  Multiple kilos: (Rating x √kilograms)D.
 */
export const BOOK_TEXT = {
  'Commercial Explosive B': '<p>SR3 p.283 — Blast –3/m. Damage Code (Rating)D per kilogram. Legality 4P–J.</p>',
  'Plastic Compound IV':    '<p>SR3 p.283 — Blast –6/m. Damage Code (Rating)D per kilogram. Legality 4–J.</p>',
  'Plastic Compound XII':   '<p>SR3 p.283 — Blast –12/m. Damage Code (Rating)D per kilogram. Legality 3–J.</p>',
  'Radio Detonator':        '<p>SR3 p.283 — Legality 6–J. Flux Rating 1.</p>',
  'Timer':                  '<p>SR3 p.283 — Legality 6–J. Runs from 2 seconds to 2 hours.</p>',
};

/** Upstream category → item type. Anything absent is out of scope (weapons, vehicles, …). */
export const CATEGORY_TYPE = {
  'Ammunition': 'ammunition', 'Firearms Accessories': 'gear', 'Clothing and Armor': 'armor',
  'S+S Vision Enhancers': 'gear', 'Surveillance and Security': 'gear', 'SOTA Gear': 'gear',
  'Biotech': 'medical', 'Lifestyle Extras': 'gear', 'Ritual Sorcery Materials': 'gear',
  'Magical Equipment': 'gear', 'Chips': 'gear', 'Stuff With Ratings': 'gear', 'Drugs': 'drug',
  'Chemicals': 'drug', 'Toxins': 'drug', 'Credstick': 'gear', 'Miscellaneous Components': 'gear',
  'Explosives': 'gear',
};
const PACK_SUFFIX = { gear: 'gear', medical: 'medical', ammunition: 'ammunition', drug: 'drugs', armor: 'armor' };
const FOLDER = { gear: 'Gear', medical: 'Medical', ammunition: 'Ammunition', drug: 'Drugs & Toxins', armor: 'Armor' };


/* ── Pure helpers (tested) ────────────────────────────────────────────────────────────────── */

// Upstream spelling slips, each checked against the book's own text (2026-09-14): CC prints
// "Grapple Gun" and "Liquid Breathing Apparatus"; M&M "Hospital", "Witch's Moss" and "Novacoke".
// M&M also prints "Neuro-stun" (p.121) and "CS/Tear Gas" (p.118) — upstream's Toxins table spells
// them "Neurostun" and "CS", which slipped past the already-shipped check and shipped each drug twice.
const NAME_FIXES = [[/\bHosptial\b/g, 'Hospital'], [/\bApparartus\b/g, 'Apparatus'], [/\bGrappel\b/g, 'Grapple'], [/\bDiplay\b/g, 'Display'],
  [/\bWitchs Moss\b/g, "Witch's Moss"], [/\bNovocoke\b/g, 'Novacoke'], [/\bNeurostun\b/g, 'Neuro-stun'], [/^CS$/, 'CS/Tear Gas'],
  // Cannon Companion p.81 prints "Extended Clip" (DP +2/round added, x 8 = 16 nuyen); upstream truncated the cell to
  // "Extended Clip (". normName drops the stray "(", so the id derived from it is unchanged (owned copies keep their link).
  [/^Extended Clip \($/, 'Extended Clip']];
/** The generator's "specify" (`->`) and credstick (`>>`) markers off a name, spaces tidied, slips fixed. */
export const cleanName = s => NAME_FIXES.reduce((n, [re, to]) => n.replace(re, to),
  String(s ?? '').replace(/\s*(->|>>)\s*$/, '').replace(/\s+/g, ' ').trim());
export const normName  = s => cleanName(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** The book a `BookPage` names first (`sr2.281,fof.51` → `sr2`); `sta2` is the registry's `sota2`. */
/**
 * The name an upstream document is compared by against what a book's packs already ship (TODO 266). The shipped mods carry
 * their tag ("Respirator (Armor)", "Signal Locator (Armor)" — one document for all ten levels), so the upstream row is
 * tagged the same way first, and a tagged row's LEVEL is dropped ("+Signal Locator 3" is the shipped "Signal Locator
 * (Armor)"). ⚠ Only for a tagged mod: the gear "Signal Locator" is a different item from the armour option, and a plain
 * name is still compared exactly as before.
 */
export function shippedKey(doc) {
  const probe = structuredClone(doc);
  ModFor.apply(probe);
  const name = probe.system?.modFor ? (ModRatings.splitName(probe.name)?.stem ?? probe.name) : probe.name;
  return normName(name);
}

export function bookOf(bookPage) {
  const code = String(bookPage ?? '').split(/[.,]/)[0].trim().toLowerCase();
  return code === 'sta2' ? 'sota2' : code;
}

/** A number out of a table cell: `"1,000"` → 1000, `".85"` → 0.85, `"-"` → 0; `"25-2500"` → 25. */
export function cellNumber(v) {
  const m = /-?\d[\d,]*\.?\d*|\.\d+/.exec(String(v ?? '').replace(/,(?=\d{3})/g, ''));
  return m ? Number(m[0].replace(/,/g, '')) : 0;
}

/** Deterministic 16-character id — a re-run reuses it (see patch-johnson-stats.mjs). */
export function idFor(text) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    h1 = Math.imul(h1 ^ text.charCodeAt(i), 16777619) >>> 0;
    h2 = Math.imul(h2 + text.charCodeAt(i), 2246822519) >>> 0;
  }
  return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).slice(0, 16);
}

/**
 * An ammunition type from a loose-round name — the book's OWN names only ("APDS Rnds", "AV Assault
 * Cannon Rnds"); null for anything else. A word match was too loose: "Anti-Personnel Flechette" is
 * a minigrenade and "High Explosive AP" an SR2 round, and neither follows the SR3 rules for its word.
 */
export function ammoTypeFromWords(name) {
  const m = /^(regular|apds|explosive|ex explosive|flechette|gel|tracer|av|hollow point)\b(?: assault cannon)? (?:rnds|rounds|belt)\b/i.exec(cleanName(name));
  return m ? { regular: 'regular', apds: 'apds', explosive: 'explosive', 'ex explosive': 'exExplosive',
    flechette: 'flechette', gel: 'gel', tracer: 'tracer', av: 'antiVehicle', 'hollow point': 'hollowPoint' }[m[1].toLowerCase()] : null;
}

const extras = (r, skip) => Object.entries(r)
  .filter(([k, v]) => !skip.includes(k) && !['Name', 'BookPage', 'attributes', 'entries'].includes(k) && v !== '' && v !== '-' && typeof v !== 'object')
  .map(([k, v]) => `<strong>${k.replace(/:$/, '')}:</strong> ${v}`).join('<br>');

/** One upstream row → the document to write, or null when out of scope, with its picture (item-icons.mjs). Pure. */
export function docFor(row, category, edition) {
  const doc = rowDoc(row, category, edition);
  if (doc) doc.img = defaultImage(doc);
  return doc;
}

function rowDoc(row, category, edition) {
  // Arrows and bolts are AMMUNITION the generator files under "Bow and crossbow" — the nocked-ammo
  // flow matches them by the `arrow` / `bolt` mechanism (TODO 91). The bows themselves stay out.
  const missile = category === 'Bow and crossbow' && /\b(arrows?|bolts?)\s*$/i.exec(cleanName(row.Name));
  const type0 = missile ? 'ammunition' : CATEGORY_TYPE[category];
  if (!type0) return null;
  const name = cleanName(row.Name);
  if (!name) return null;
  const book = bookOf(row.BookPage);
  if (!EDITION_BOOKS[edition].includes(book)) return null;
  const type = type0 === 'ammunition' && /^spare clip/i.test(name) ? 'gear' : type0;
  const base = {
    _id: idFor(`${GENERATOR}|${book}|${type}|${normName(name)}`), name: BOOK_RENAMES[name] ?? name, type, img: null,
    effects: [], folder: null, flags: { The2ndChumming3e: { generatedBy: GENERATOR, upstreamCategory: category } },
  };
  // `cost` is an INTEGER field on every item type but ammunition — a fractional book price (".5") would fail
  // validation on import, so it is rounded and the book's figure kept in the notes.
  // A price by formula ("Rating×200", "25000+(Rating×5000)") has no single number: cost 0, formula in the notes.
  const byFormula = /rating/i.test(String(row.Cost ?? ''));
  const rawCost = byFormula ? 0 : cellNumber(row.Cost), cost = Math.round(rawCost), bookPage = String(row.BookPage ?? '');
  const common = { availability: String(row.Availability ?? ''), streetIndex: String(row['Street Index'] ?? ''), bookPage };
  const costNote = byFormula ? `<p>Cost ${row.Cost}¥ — by rating; set the cost for the rating bought.</p>`
    : /\d\s*-\s*\d/.test(String(row.Cost ?? '')) ? `<p>Cost ${row.Cost}¥ (a range — the book's).</p>`
    : rawCost !== cost ? `<p>Cost ${row.Cost}¥ in the book.</p>` : '';

  if (type === 'gear') {
    const ratingCol = /^\d+$/.test(String(row.Rating ?? '')) ? Number(row.Rating) : null;
    // ⚠ **A BRACKETED name beats the Rating column.** Upstream's column carries at least one typo
    // — "Maglock Passkey [9]" is listed at Rating 8 — and the name is corroborated by the cost,
    // which SR3 p.294 gives as 10,000¥ x Rating (this row: 90,000¥). Taking the column blindly
    // shipped a Rating 9 passkey that read as 8.
    // ⚠ **Only a BRACKET, not `knownRating`.** The wider lookup also consults GEAR_RATINGS, which
    // is a name table we generate; preferring that would silently re-rate SR2's Gas Vent II/III,
    // where the column and the table genuinely disagree and the book has not been checked. A
    // bracket is the item's own statement of its rating — a generated table is not.
    const named = ratingFromName(name);
    const rating = named ?? (ratingCol && ratingCol > 0 ? ratingCol : null) ?? knownRating(name);
    const more = extras(row, ['Concealability', 'Rating', 'Weight', 'Availability', 'Cost', 'Street Index']);
    return { ...base, book, system: { quantity: 1, category, concealability: String(row.Concealability ?? ''), rating: rating ?? null,
      cost, weight: cellNumber(row.Weight), ...common, description: `${FORMULA_NOTES[name] ?? costNote}${more ? `<p>${more}</p>` : ''}${book === 'sr3' ? (BOOK_TEXT[name] ?? '') : ''}` } };
  }
  if (type === 'medical') {
    const rating = String(row.Rating ?? '').trim();
    return { ...base, book, system: { category, rating: rating && rating !== '-' ? rating : String(knownRating(name) ?? ''),
      weight: String(row.Weight ?? ''), cost, ...common, notes: costNote } };
  }
  if (type === 'drug') {
    const more = extras(row, ['Addiction', 'Tolerance', 'Edge', 'Speed', 'Vector', 'Availability', 'Cost', 'Street Index', 'Damage']);
    // Edge and Damage are separate fields (TODO 124) — they used to share the legacy `effect`.
    return { ...base, book, system: { category: category === 'Drugs' ? '' : category, addiction: String(row.Addiction ?? ''),
      tolerance: String(row.Tolerance ?? ''), edge: String(row.Edge ?? ''), damage: String(row.Damage ?? ''), speed: String(row.Speed ?? ''),
      vector: String(row.Vector ?? ''), cost, ...common, notes: `${costNote}${more ? `<p>${more}</p>` : ''}` } };
  }
  if (type === 'armor') {
    return { ...base, book, system: { concealability: String(row.Concealability ?? ''), ballistic: cellNumber(row.Ballistic),
      impact: cellNumber(row.Impact), weight: cellNumber(row.Weight), cost, ...common, notes: costNote } };
  }
  // Ammunition — the loading mechanism is the clip's (`c`); a GM changes it for a cylinder or tube.
  const clip = /^(\d+)\s*-?\s*rnd\s+clip\s*\(([^)]*)\)?/i.exec(name);
  const damage = String(row.Damage ?? '');
  if (missile) {
    // "10 Bolts" is ten at the listed price; a bare "Arrows" row is the book's price for ONE (SR3 p.276).
    const n = Number(/^(\d+)\s/.exec(name)?.[1] ?? 1);
    return { ...base, book, system: { concealability: String(row.Concealability ?? ''), damage, ammoType: 'regular',
      loadMechanism: /bolt/i.test(missile[1]) ? 'bolt' : 'arrow', countedIn: 'rounds', rounds: n, reloads: 0, roundsPerReload: 0,
      // Per arrow/bolt (TODO 126): "10 Bolts" lists the bundle, and one "Bolts" row is 0.05 — the same figure.
      weight: Math.round(cellNumber(row.Weight) / n * 100000) / 100000, cost, ...common, notes: costNote } };
  }
  if (clip) {
    const ammoType = AmmoStock.typeFromLabel(clip[2]);
    const note = ammoType ? '' : `<p>${clip[2].trim()} rounds — a type this system does not model; its rules are the GM's (${bookPage}).</p>`;
    // The `clipConceal` flag tells the 0.9.2 migration this copy is already corrected (scripts/data/clip-conceal.mjs).
    const flagged = clipPenalty(clip[1]) > 0
      ? { flags: { The2ndChumming3e: { ...base.flags.The2ndChumming3e, clipConceal: true } } } : {};
    return { ...base, ...flagged, book, system: { concealability: clipConceal(row.Concealability, Number(clip[1])), damage, ammoType: ammoType ?? 'regular',
      loadMechanism: 'c', countedIn: 'reloads', reloads: 1, roundsPerReload: Number(clip[1]), rounds: 0,
      weight: cellNumber(row.Weight), cost, ...common, notes: note } };
  }
  // Loose rounds. The core table is "Ammunition, Per 10 Shots" (SR3 p.281) and the generator divides
  // it down to ONE round (APDS 7¥ = 70¥ per 10), so a bare "… Rnds" row becomes a box of 10 at the
  // book's per-10 price. A row naming its count ("(10)", "Belt (100)") is that many; anything else —
  // a dart, a tracker round, Big D — is one, at the listed price.
  const count = /\((\d+)\)/.exec(name);
  const perRound = !count && !byFormula && /\b(rnds|rounds)\s*$/i.test(name);
  const rounds = count ? Number(count[1]) : perRound ? 10 : 1;
  const ammoType = ammoTypeFromWords(name);
  return { ...base, book, system: { concealability: String(row.Concealability ?? ''), damage, ammoType: ammoType ?? 'regular',
    loadMechanism: 'c', countedIn: 'rounds', rounds, reloads: 0, roundsPerReload: 0,
    // ⚠ Ammunition weight is PER ROUND (TODO 126) — rounds get spent, so a per-box figure would have
    // the stock weigh the same with one round left. The generator lists it per round already; a row that
    // names its count ("10 Bolts", "Belt (100)") lists the package, so that is divided down.
    weight: Math.round(cellNumber(row.Weight) / (count ? rounds : 1) * 100000) / 100000,
    cost: perRound ? Math.round(rawCost * rounds) : rawCost, ...common,   // ammunition keeps a fraction: one round of a 25¥ box of ten is 2.5¥
    notes: `${perRound ? `<p>A box of ${rounds}. The generator lists these per round (${row.Cost}¥ each); the book prices ammunition per 10 shots.</p>` : ''}`
      + costNote
      + `${ammoType ? '' : '<p>Not one of the types this system models, or a combination of them — its rules are the GM\'s.</p>'}`
      + '<p>Loading mechanism set to clip (c); change it for a cylinder, tube or belt.</p>' } };
}

/* ── The build ────────────────────────────────────────────────────────────────────────────── */

/**
 * SR3 p.282's Firearm Accessories table lists the Low-Light and the Thermographic imaging scope as TWO items
 * (Top mount, Concealability -2, 3/36 hrs, 1,500¥, Street Index .8). Upstream has one untyped "Imaging Scope"
 * row at those figures, which cannot say which kind it is (rules check 0.7.0, rules/weapons.md #223, #225).
 * It becomes the two book items. No book prints a fixed-price combined scope: the core rules (p.280) and the
 * Cannon Companion (p.34) both say a combo is built by adding the components' costs. The magnification
 * scopes (Rating 1-3) are untouched.
 */
export function splitImagingScopes(rows) {
  return rows.flatMap(({ row, category }) => {
    const untyped = row.Name === 'Imaging Scope' && String(row.Rating ?? '').trim() === '-' && row.BookPage === 'sr3.282';
    return untyped
      ? ['Low-Light', 'Thermographic'].map(kind => ({ row: { ...row, Name: `Imaging Scope, ${kind}` }, category }))
      : [{ row, category }];
  });
}

/**
 * Firearm accessories the upstream data gets wrong, each checked against the book (TODO 258,
 * `audit/weapon-mods-audit.md`). Matched on the upstream Name and BookPage; `set` replaces cells (a `Source`
 * cell becomes a line of the description); `drop: true` removes the row.
 */
export const ACCESSORY_FIXES = [
  // CC prices its customisations in Design Points: nuyen = DP × 8 (p.80). The barrel is DP +8 (p.83).
  { name: 'Sawed-Off Shotgun Barrel', page: 'cc.83', set: { Cost: '64', Source: 'Design Points +8 × 8 (Cannon Companion p.80, p.83).' } },
  { name: 'Rangefinder', page: 'cc.33', set: { Mount: 'Top', Weight: '1' } },
  // CC p.33: the standard quick-draw holster weighs 1 (the concealable one stays .1). Both weights confirmed by the maintainer, 2026-12-29.
  { name: 'Quick Draw Holster (Stand.)', page: 'cc.33', set: { Weight: '1' } },
  // SR3 p.281: smart goggles "may be built into a helmet or, for double the nuyen, rigged as mirrored sunglasses".
  { name: 'Smart Shades I', page: 'sr3.282', set: { BookPage: 'sr3.281',
    Source: 'Smart goggles rigged as mirrored sunglasses, at double the nuyen (SR3 p.281); 8,000¥ with the +1,000¥ low-light or infrared option, doubled.' } },
  { name: 'Smart Shades II', page: 'mm.32', set: {
    Source: "Man & Machine p.32's Smart Goggles at double the nuyen, as sunglasses (SR3 p.281). Derived; not printed." } },
  { name: 'Ultrasound Shades', page: 'sr3.282', set: {
    Source: 'SR3 p.282 prices only Ultrasound Goggles (1,100¥) and says they may be built into sunglasses; double, as for smart goggles (p.281). Derived; not printed.' } },
  { name: 'Gas Vent I', page: 'sr3.282', set: {
    Source: 'Not printed in SR3, which has Gas-vent II and III (p.281-282); source not found (SR2?).' } },
  // The SR2 Fields of Fire p.93 low-power laser sight, twice. The maintainer chose the SR3 Cannon Companion's
  // version: a customisation at Design Points +100 × 8 = 800¥, top or underbarrel (p.80, p.82).
  { name: 'Laser Sight (Low Power)', page: 'sr3.282', set: { Name: 'Laser Sight, Low-Power', BookPage: 'cc.82', Cost: '800', Mount: 'Top/Under',
    Availability: '', 'Street Index': '', Source: 'A Cannon Companion customisation: Design Points +100 × 8 (p.80, p.82). No Street Index (p.80).' } },
  { name: 'Low Power Laser Sight', page: 'sr3.282,fof.60', drop: true },
  // Pruned by the maintainer (2026-10-27) — "if it doesn't have a page you can verify, prune it": not in any book of the library.
  { name: 'Shades', page: 'sr3.XXX', drop: true }, { name: 'Shades - Low Light', page: 'sr3.XXX', drop: true },
  { name: 'Shades - Thermographic', page: 'sr3.XXX', drop: true }, { name: 'Shades - Low Light + Thermographic', page: 'sr3.XXX', drop: true },
  { name: 'Insulated Gloves', page: 'sr3.XXX', drop: true }, { name: 'Autotanner', page: 'sr3.240', drop: true },
  { name: 'Fuchi RealSense Kosmos XXV', page: 'sr3.290', drop: true },
  // M&M's "Witch" is Witch's Moss (a magical reagent in sr3e-mm-drugs); this row is an empty duplicate.
  { name: 'Witch', page: 'mm.123', drop: true },
];

/**
 * Upstream armour-option rows the hand-kept armour packs already carry as ONE document each, or that the maintainer
 * removed against the book (TODO 266, 2026-10-24). Dropped here — never left to ship as a generated twin:
 *   - "+Transceiver Rtg. 1-10" (SR3 p.284, Cannon Companion p.51): ONE "Helmet/Wrist Transceiver (Armor)" in the Cannon
 *     Companion pack, rated 1-10 at 250 nuyen x Rating ("Helmet or Wrist Transceiver (250¥ x Rating)", cc p.51); the
 *     SR3 pack has none (SR3 prints a flat "Helmet or Wrist Transceiver (2,500¥)").
 *   - "+Low-light Vision" (sr3.284): not in SR3 p.284's Helmet Vision Enhancement list; Cannon Companion p.51 only.
 *   - "+Elec. Vis. Mag 38", "+Optical Vis. Mag 38" (sr3.284): typo rows duplicating Magnification 3.
 *   - "+Electric Vision Mag 3", "+Optical Vision Mag 3" (cc.51): the same items as the "Electronic Magnification (Armor)" /
 *     "Optical Magnification (Armor)" documents (magnification is their rating, 3).
 */
export const DROPPED_ARMOR_ROWS = [
  { re: /^\+Transceiver Rtg\. \d+$/, pages: ['sr3.284', 'cc.51'] },
  { re: /^\+Low-light Vision$/, pages: ['sr3.284'] },
  { re: /^\+(?:Elec\. |Optical )Vis\. Mag 38$/, pages: ['sr3.284'] },
  { re: /^\+(?:Electric|Optical) Vision Mag 3$/, pages: ['cc.51'] },
  { re: /^\+Therm Vision$/, pages: ['cc.51'] },
  // Cut-off names carrying the "Sleeping Tiger" Vest's and the "Grand Dame" Gown's figures, which ship under their own names (CC p.49).
  { re: /^V-Island "Sleeping Tiger" (?:Jack|Slac)$/, pages: ['cc.49'] },
];

/**
 * Finished documents corrected against the printed tables (0.10.0 rules check, 2026-12-27) — `pack|name` as the document ships. `set`
 * writes fields, `name` renames (the id stays the upstream name's, so an owned copy keeps its link), `install` adds the installation
 * test CC pp.80-83 prints. The same figures for owned copies are in `scripts/data/book-numbers-0-10-0.mjs`; `tests/default-gear.test.mjs`
 * compares what this builds with what ships.
 */
export const PRINTED_FIXES = {
  'sr3e-cc-ammunition|Tracker Rnds (AOD)': { set: { rating: 1, cost: 200, availability: '1/1wk' } },
  'sr3e-cc-ammunition|Tracker Rnds (Standard)': { set: { rating: 1, cost: 300, availability: '1/1wk' } },
  'sr3e-cc-ammunition|Big D (Cost 200¥)': { set: { rounds: 10, weight: 0.1 } },
  'sr3e-cc-ammunition|Net Rnds (Normal)': { set: { weight: 0.5, cost: 150 } },
  'sr3e-cc-ammunition|Net Rnds (Large)': { set: { weight: 0.75, cost: 300 } },
  'sr3e-cc-ammunition|Speargun Spears': { set: { concealability: '3', weight: 1, cost: 50 } },
  'sr3e-cc-ammunition|Anti-Personnel Mine': { set: { cost: 0 } },
  'sr3e-sr3-gear|Broadcast Decryption': { set: { availability: '' } },
  'sr3e-sr3-gear|ECCM [1] (base, free)': { set: { availability: '' } },
  'sr3e-mm-ammunition|Dart, Empty': { set: { weight: 0.015 } },
  'sr3e-mm-ammunition|Dart, Atropine': { set: { damage: '7D', weight: 0.015 } },
  'sr3e-mm-ammunition|Dart, Cyanide': { set: { weight: 0.015 } },
  'sr3e-mm-ammunition|Dart, Hyper': { set: { weight: 0.015 } },
  'sr3e-mm-ammunition|Dart, Insecticide': { set: { weight: 0.015 } },
  'sr3e-mm-ammunition|Dart, MAO': { set: { damage: '12L Stun', weight: 0.015, bookPage: 'mm.120' } },
  'sr3e-cc-gear|Custom Finish (Weapon)': { set: { availability: '' }, install: '4/24 hours' },
  'sr3e-cc-gear|Embossing (Weapon)': { set: { availability: '' }, install: '4/12 hours' },
  'sr3e-cc-gear|Secondary Weapon (trap) (Weapon)': { set: { availability: '' }, install: '8/48 hours' },
  'sr3e-cc-gear|Voice Activation (Weapon)': { set: { availability: '' }, install: '6/24 hours' },
  'sr3e-cc-gear|Extended Clip (Weapon)': { set: { availability: '' }, install: '3/8 hours' },
  'sr3e-cc-gear|Full-Auto (Weapon)': { set: { availability: '' }, install: '9/72 hours' },
  'sr3e-cc-gear|Personalized Grip (Weapon)': { set: { availability: '' }, install: '5/24 hours' },
  'sr3e-cc-gear|Remove Safety (Weapon)': { set: { availability: '' }, install: '5/18 hours' },
  'sr3e-cc-gear|Remove Trigger (Weapon)': { set: { availability: '' }, install: '5/24 hours' },
  'sr3e-cc-gear|Sawed-Off Shotgun Barrel (Weapon)': { set: { availability: '' }, install: '3/2 hours' },
  'sr3e-cc-gear|Safe Target System (Gun Mod.) (Weapon)': { set: { rating: 1, cost: 1000, availability: '1/48hrs' } },
  'sr3e-cc-gear|Safe Target System (Beacon) (Weapon)': { set: { rating: 1, cost: 200, availability: '1/48hrs' } },
  'sr3e-cc-gear|Gel Packs (See Rules) (Armor)': { set: { cost: 0, weight: 0 } },
  'sr3e-mm-gear|Monowire (per meter)': { set: { bookPage: 'mm.96' } },
  'sr3e-mm-gear|Nanoscanner': { set: { bookPage: 'mm.96' } },
  'sr3e-mm-gear|Savior Adv. Medkit': { set: { bookPage: 'mm.96' } },
  'sr3e-mm-gear|Supplies 21': { name: 'Savior Supplies' },
  'sr3e-mm-medical|Dikote TM (100 cm^3)': { name: 'Dikote TM (100 cm^2)' },
  'sr3e-mits-gear|Biofiber Nutrient Solution per meter': { name: 'Biofiber Nutrient Solution per square meter' },
  'sr3e-sr3-drugs|Green Ring 3': { set: { damage: '8S', bookPage: 'mm.119' } },
  'sr3e-sr3-drugs|Green Ring 8': { set: { damage: '10S', bookPage: 'mm.119' } },
  'sr3e-sr3-drugs|Arsenic': { set: { vector: 'Ingestion', bookPage: 'mm.118' } },
  'sr3e-mat-gear|Scanner — Finger/Thumbprint (per Rating)': { set: { rating: 1, cost: 200, availability: '1/72 hrs' } },
  'sr3e-mat-gear|Scanner — Palmprint (per Rating)': { set: { rating: 1, cost: 300, availability: '2/72 hrs' } },
  'sr3e-mat-gear|Scanner — Retinal (per Rating)': { set: { rating: 1, cost: 1000, availability: '3/72 hrs' } },
  'sr3e-mat-gear|Signal Locator — Simlink (per Rating)': { set: { rating: 1, cost: 30000 } },
  'sr3e-mat-gear|Vid-link Transmitter (per Rating)': { set: { rating: 1, cost: 2000 } },
};

/** Apply PRINTED_FIXES to one finished document of a pack, in place. */
export function applyPrinted(pack, doc) {
  const fix = PRINTED_FIXES[`${pack}|${doc.name}`];
  if (!fix) return doc;
  Object.assign(doc.system, fix.set ?? {});
  if (fix.name) doc.name = fix.name;
  if (fix.install) doc.system.description = doc.system.description.replace('</p>', `<br><strong>Installation (TN/base time):</strong> ${fix.install}</p>`);
  // A price by Rating is the Level's now, so the generic "set the cost" line would send the reader the wrong way.
  if (fix.set?.rating) for (const f of ['description', 'notes']) {
    if (typeof doc.system[f] === 'string') doc.system[f] = doc.system[f].replace(/<p>Cost [^<]* — by rating; set the cost for the rating bought\.<\/p>/, '');
  }
  return doc;
}

/** The upstream rows without DROPPED_ARMOR_ROWS. Pure. */
export const dropArmorRows = rows => rows.filter(({ row }) => !DROPPED_ARMOR_ROWS.some(d => d.re.test(row.Name) && d.pages.includes(row.BookPage)));

/** Apply ACCESSORY_FIXES to the upstream rows. Pure. */
export function fixAccessories(rows) {
  return rows.flatMap(({ row, category }) => {
    const fix = ACCESSORY_FIXES.find(f => f.name === row.Name && f.page === row.BookPage);
    if (!fix) return [{ row, category }];
    return fix.drop ? [] : [{ row: { ...row, ...fix.set }, category }];
  });
}

/**
 * Upstream rows that differ from the CORE BOOK's printed figures, each read against the PDF (0.9.2 rules check,
 * `audit/rules-check-0.9.2.md`; the ledger section is in each comment). Matched on the upstream `Name` (a string, or a
 * RegExp over the whole name — a rated family is one row per level) and `BookPage`; `set` replaces cells (or is a function of the row). The world migration that corrects owned copies is
 * `scripts/data/book-corrections-092.mjs` — keep the two in step (`tests/book-corrections-092.test.mjs`).
 */
export const BOOK_FIXES = [
  // 0.10.0 numbers read on the printed page (`scripts/data/book-numbers-0-10-0.mjs` carries the same figures for owned copies).
  { name: 'Tridlink Adapter', page: 'sr3.292', set: { 'Street Index': '1' } },                  // SR3 p.292
  { name: 'Smoke (IR) Mortar Round', page: 'cc.43', set: { 'Street Index': '2' } },             // CC p.43
  { name: 'Master Component', page: 'cc.55', set: { Availability: '12/1mth', BookPage: 'cc.54' } }, // CC p.54
  // Miscellaneous Component Table, Matrix p.169 (upstream files it under sr3.302; retagged below).
  { name: 'Audio Speakers', page: 'sr3.302', set: { Availability: '2/12 hrs' } },
  { name: 'Casing (Higher Barrier rating)', page: 'sr3.302', set: { 'Street Index': '2' } },
  { name: 'Display Screen', page: 'sr3.302', set: { 'Street Index': '1' } },
  { name: 'Off-Line Storage (per Mp)', page: 'sr3.302', set: { 'Street Index': '1' } },
  { name: 'Power Cord', page: 'sr3.302', set: { Cost: '150' } },
  // CC p.38 holds the ammunition table (p.36 the rules text, p.37 a full-page illustration): the AV and Capsule rows (ammunition.md).
  { name: /^\d+-Rnd Clip \(Capsule\)$/, page: 'cc.37', set: { BookPage: 'cc.38' } },
  // SR3 p.281's rule for AV rounds is 200 per 10 plus 5 for the clip: 20 a round + 5 (the 10-round clip is 205). Upstream
  // priced the clips of 32 rounds and up below it (a 60-round clip 1,085 where the rule gives 1,205). The maintainer's
  // ruling (0.9.2 rules check): reprice from the formula. Smaller clips already agree with it and keep upstream's figure.
  { name: /^\d+-Rnd Clip \(AV\)$/, page: 'cc.37', set: row => {
    const n = Number(/^\d+/.exec(row.Name)[0]);
    return n >= 32 ? { BookPage: 'cc.38', Cost: String(avClipCost(n)) } : { BookPage: 'cc.38' };
  } },
  // Hi-C Plastic Rounds are Cannon Companion p.38's, not SR3 p.281's (upstream filed the clips under the core book): the
  // maintainer's ruling moves them to the CC ammunition pack (the derived id includes the book, so the ids change) and gives
  // them Concealability 9 per 10 (upstream had 8). Clips of 20+ rounds then take SR3 p.281's footnote through clipConceal()
  // (scripts/data/clip-conceal.mjs).
  { name: /^\d+-Rnd Clip \(Hi-C\)$/, page: 'sr3.281', set: { Concealability: '9', BookPage: 'cc.38' } },
  // SR3 p.294 text: a micro flare does 4M (the Survival Gear table, p.295, gives the price).
  { name: 'Micro Flares', page: 'sr3.295', set: { Damage: '4M' } },
  // Entertainment table, SR3 p.286 (p.285 has the prose only); the baseline ACT recording is 2 a minute (Full-X is 3 x that).
  { name: 'Average Baseline ACT Recording', page: 'sr3.285', set: { Cost: '2', BookPage: 'sr3.286' } },
  ...['Average Baseline Dir-X Rec.', 'Average Full-X ACT Recording', 'Average Full-X Dir-X Recording', 'Music - Disk/Chip',
    'Music - Playback Unit', 'Music - Quad Speakers', 'Novatech Sandman Sim Deck', 'Sony Beautiful Dreamer Sim Dec', 'Video Disk',
    'Video Playback Unit', 'Video Screen'].map(name => ({ name, page: 'sr3.285', set: { BookPage: 'sr3.286' } })),
  // Telecom's row is on SR3 p.287, beside the Table Top (p.286 holds the entertainment table).
  { name: /^Telecom \(\d+Mp\)$/, page: 'sr3.286', set: { BookPage: 'sr3.287' } },
  // SR3 p.294: Containment Manacles are Concealability -, weight 5 (upstream crossed the two columns).
  { name: 'Containment Manacles', page: 'sr3.294', set: { Concealability: '-', Weight: '5' } },
  // SR3 p.292 Surveillance Countermeasures: both weigh 1.
  { name: /^Data Encryption System Lv \[\d+\]$/, page: 'sr3.292', set: { Weight: '1' } },
  { name: /^Dataline Scanner Lv \[\d+\]$/, page: 'sr3.292', set: { Weight: '1' } },
  // SR3 p.296 prints Concealability 12 on the Knowsoft and Optical Memory Chip rows (upstream left it blank).
  // SR3 p.296: Knowsoft is 5/4 days and Mp x 150 (upstream had the Datasoft figures); a 3 Mp chip is 450, a 2 Mp one 300.
  { name: /^KnowSoft (?:Gen|Spec)\.\[\d+\]->$/, page: 'sr3.296', set: row => ({ Availability: '5/4days', Cost: String(Number(row.Memory) * 150), Concealability: '12' }) },
  // SR3 p.296: Optical Memory Chip is Mp x .5, so the 50 Mp chip is 25.
  { name: /^Optical Memory Chip \d+MP$/, page: 'sr3.296', set: row => ({ Cost: String(Number(row.Memory) * 0.5), Concealability: '12' }) },
  // SR3 p.95 + p.223 + p.296 (TODO 310): a Virtual Instructor chip is sized on the SUM of its skill and Instruction ratings,
  // multiplier 3, and costs Mp x 100. Upstream sized the two ratings apart and added them (Inst4Lev7 at 195 Mp, not 363).
  { name: /^Virt Instr (?:Gen\.|Spec) Inst\d+Lev\d+->$/, page: 'sr3.296', set: row => {
    const v = VirtualInstructor.forLevel(Number(row.Rating));
    return { Memory: String(v.mp), Cost: String(v.cost), Availability: v.availability, 'Street Index': v.streetIndex };
  } },
  // SR3 p.294: PANICBUTTON Hook-Up is Concealability 10, Always.
  { name: 'PANICBUTTON Hook-Up', page: 'sr3.294', set: { Concealability: '10', Availability: 'Always' } },
  // SR3 p.306: the Remote Control Deck weighs 3 and has no Concealability.
  { name: /^Remote Control Deck Rating \[\d+\]$/, page: 'sr3.306', set: { Weight: '3', Concealability: '-' } },
  // SR3 p.290: the Signal Repeater has no Concealability.
  { name: /^Signal Repeater \[\d+\]$/, page: 'sr3.290', set: { Concealability: '-' } },
  // SR3 p.282: Spare Clips weigh .75 and are 2/24 hrs (upstream put the Street Index in Availability).
  { name: 'Spare Clip', page: 'sr3.282', set: { Weight: '.75', Availability: '2/24hrs' } },
  // SR3 p.287: the Table Top is Concealability 3.
  { name: /^Table Top PC \(\d+Mp\)$/, page: 'sr3.287', set: { Concealability: '3' } },
  // SR3 p.290: the Vidlink Transmitter weighs .5.
  { name: /^Vidlink Transmitter\[\d+\]$/, page: 'sr3.290', set: { Weight: '.5' } },
  // SR3 p.250: Narcoject takes effect at the End of that Combat Turn. Its price row is M&M p.158 and its rules M&M p.119
  // (the maintainer cites both: the price page first).
  { name: 'Narcoject', page: 'mm.119', set: { Speed: 'End of that Combat Turn', BookPage: 'mm.158,mm.119' } },
  // Matrix p.169: a retinal scanner is (Rating + 2)/72 hrs (upstream had + 1), Street Index 3.
  { name: 'Scanner — Retinal (per Rating)', page: 'sr3.302', set: { Availability: '(Rating+2)/72 hrs', 'Street Index': '3' } },
  // The Dataline XMT Tap is not in SR3 (p.292 has only the Dataline Tap); it is a Shadowrun 2nd Edition item, parked in
  // archive/sr2/ (the maintainer's 0.9.2 ruling) — so the builder must not write it again.
  { name: /^Dataline XMT Tap Lv \[\d+\]$/, page: 'sr3.292', drop: true },
];

/** Apply BOOK_FIXES to the upstream rows. Pure. */
export function fixBookRows(rows) {
  return rows.flatMap(({ row, category }) => {
    const fix = BOOK_FIXES.find(f => row.BookPage === f.page && (typeof f.name === 'string' ? f.name === row.Name : f.name.test(row.Name)));
    if (fix?.drop) return [];
    return fix ? [{ row: { ...row, ...(typeof fix.set === 'function' ? fix.set(row) : fix.set) }, category }] : [{ row, category }];
  });
}

/**
 * The book's NAME where upstream misprints it and the id must stay: the id is derived from the upstream name, so an
 * owned copy keeps its link. SR3 p.292 prints "Sony CB5000 Cybercam" (0.9.2 rules check, general-gear.md #245).
 */
export const BOOK_RENAMES = { 'Sony CB500 Cybercam': 'Sony CB5000 Cybercam' };

/**
 * The Matrix book's Miscellaneous Component Table (Matrix p.169), filed upstream under core `sr3.302` (the bodyware page).
 * The maintainer's ruling (2026-10-27): the Matrix book is a default book, and Matrix Defragged points to this table (pp.167-169).
 * The cyberware rows that share the bogus page (hand blade, razors, spur) are not Matrix gear. Pure.
 */
export const MATRIX_COMPONENT_PAGE = 'mat.169';
export const retagMatrixComponents = rows => rows.map(({ row, category }) =>
  row.BookPage === 'sr3.302' && !/(hand blade|h\.?\s*razor|razors?|spur)/i.test(row.Name)
    ? { row: { ...row, BookPage: MATRIX_COMPONENT_PAGE }, category } : { row, category });

function rowsByCategory(file) {
  const data = JSON.parse(readFileSync(join(REPO, file), 'utf8'));
  const out = [];
  for (const [category, v] of Object.entries(data)) {
    const walk = o => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') {
      if (typeof o.Name === 'string') out.push({ row: o, category });
      for (const x of Object.values(o)) if (x && typeof x === 'object') walk(x); } };
    walk(v);
  }
  return retagMatrixComponents(dropArmorRows(fixBookRows(fixAccessories(splitImagingScopes(out)))));
}

const VARIANT_FIELDS = ['Rating', 'Cost', 'Weight', 'Concealability', 'Damage', 'Ballistic', 'Impact', 'Availability'];
/** A cell's value with the generator's three spellings of "nothing" (`-`, `''`, absent) made one. */
const cell = v => { const s = String(v ?? '').trim(); return /^(-|—|n\/?a)$/i.test(s) ? '' : s; };
const rowSignature = r => JSON.stringify(Object.entries(r)
  .filter(([k, v]) => k !== 'Name' && k !== 'BookPage' && cell(v) !== '').map(([k, v]) => [k, cell(v)]).sort());

/**
 * Rows sharing a book, type and name. Exact repeats (the generator lists some items under two
 * headings, or once with its `->` marker) collapse to one; rows that really differ — Gyro Mount
 * at Rating 5 and 6, Big D by the round and by the box — are ALL kept, told apart by the first
 * field whose values are all different. Returns `[{ row, variant }]`; `variant` is `''` for a
 * lone row, else e.g. `'Rating 5'` / `'Cost 200¥'` / `'variant 2'`. Pure.
 */
export function variantsOf(rows) {
  const unique = [];
  for (const r of rows) if (!unique.some(u => rowSignature(u) === rowSignature(r))) unique.push(r);
  if (unique.length === 1) return [{ row: unique[0], variant: '' }];
  const fields = [...VARIANT_FIELDS, ...new Set(unique.flatMap(Object.keys))].filter(f => f !== 'Name' && f !== 'BookPage');
  const field = fields.find(f => new Set(unique.map(r => cell(r[f]))).size === unique.length);
  return unique.map((row, i) => ({ row,
    variant: !field ? `variant ${i + 1}`
      : !cell(row[field]) ? `no ${field.replace(/:$/, '').toLowerCase()}`
      : `${field.replace(/:$/, '')} ${cell(row[field])}${field === 'Cost' ? '¥' : ''}` }));
}

/**
 * One drug the book prints in two TABLES — M&M gives ACTH's addiction and tolerance under Drugs and
 * its speed and vector under Chemicals — is one item, not two variants. Each cell comes from the
 * first table that fills it; a cell the tables disagree on is kept, with its page, as "Also listed".
 * Pure.
 */
export function mergeListings(rows) {
  const merged = { ...rows[0] };
  const also = [];
  for (const r of rows.slice(1)) {
    for (const [k, v] of Object.entries(r)) {
      if (k === 'Name' || k === 'BookPage' || !cell(v)) continue;
      if (!cell(merged[k])) merged[k] = v;
      else if (cell(merged[k]).replace(/\s+/g, '') !== cell(v).replace(/\s+/g, '')) also.push(`${k} ${cell(v)} (${r.BookPage})`);
    }
  }
  if (also.length) merged['Also listed'] = also.join('; ');
  return merged;
}

/** Every document to write, grouped by pack, plus what was skipped and why. */
export async function plan(manifest, shippedNames) {
  const packFor = (book, type) => {
    const hit = manifest.packs.find(p => p.flags?.The2ndChumming3e?.book === book && (p.flags?.The2ndChumming3e?.itemTypes ?? []).includes(type));
    return hit?.name ?? `sr3e-${book === 'matrix-defragged' ? 'mdf' : book}-${PACK_SUFFIX[type]}`;
  };
  const byPack = new Map();
  const report = { written: {}, alreadyShipped: {}, shippedAsOtherType: [], repeatedUpstream: {}, variants: [], outOfScope: {} };
  const bump = (m, k) => { m[k] = (m[k] ?? 0) + 1; };
  const groups = new Map();                    // book|type|name → { rows, category, edition }
  for (const { edition, file } of SOURCES) {
    // ⚠ SR2 is parked (config.js PLAYABLE_EDITIONS, archive/sr2/): its packs are not built while it does not ship.
    if (!PLAYABLE_EDITIONS.includes(edition)) continue;
    for (const { row, category } of rowsByCategory(file)) {
      const book = bookOf(row.BookPage);
      if (!EDITION_BOOKS[edition].includes(book)) continue;
      const doc = docFor(row, category, edition);
      if (!doc) { bump(report.outOfScope, `${book} · ${category}`); continue; }
      const key = `${book}|${doc.type}|${normName(doc.name)}`;
      const g = groups.get(key) ?? groups.set(key, { rows: [], edition }).get(key);
      g.rows.push({ row, category });
    }
  }
  for (const [key, { rows, edition }] of groups) {
    if (key.split('|')[1] === 'drug' && rows.length > 1) {
      const merged = mergeListings(rows.map(r => r.row));
      rows.splice(0, rows.length, { row: merged, category: rows[0].category }, ...Array(rows.length - 1).fill({ row: merged, category: rows[0].category }));
    }
    const variants = variantsOf(rows.map(r => r.row));
    report.repeatedUpstream[key.split('|').slice(0, 2).join(' ')] ??= 0;
    report.repeatedUpstream[key.split('|').slice(0, 2).join(' ')] += rows.length - variants.length;
    for (const { row, variant } of variants) {
      const category = rows.find(r => r.row === row).category;
      const doc = docFor(row, category, edition);
      const pack = packFor(doc.book, doc.type);
      // Already in this book as ANY gear-like type — Respirator is armour, Shadowtech's Doom a drug.
      // Cyberware is not gear-like: an implanted subvocal mic and a strap-on one are two items.
      const shippedAs = manifest.packs.filter(p => p.flags?.The2ndChumming3e?.book === doc.book
        && (p.flags?.The2ndChumming3e?.itemTypes ?? []).some(t => t in PACK_SUFFIX) && shippedNames.get(p.name)?.has(shippedKey(doc)));
      if (shippedAs.length) {
        bump(report.alreadyShipped, `${doc.book} ${doc.type}`);
        if (!shippedAs.some(p => p.name === pack)) report.shippedAsOtherType.push(`${doc.book} ${doc.type}: ${doc.name} — in ${shippedAs.map(p => p.name).join(', ')}`);
        continue;
      }
      if (variant) {
        // A gear rating is shown by the rating column (`displayName` → "Gyro Mount [5]"); anything
        // else says what tells the rows apart, in the name, so the compendium lists both.
        // The unrated row of a rated family ("Imaging Scope" beside Imaging Scope [1]-[3]) keeps the plain name.
        const ratingOnly = doc.type === 'gear' && ((/^Rating \d+$/.test(variant) && doc.system.rating != null) || variant === 'no rating');
        if (!ratingOnly) doc.name = `${doc.name} (${variant})`;
        doc._id = idFor(`${GENERATOR}|${key}|${variant}`);
        report.variants.push(`${doc.book} ${doc.type}: ${doc.name}${ratingOnly ? ` [${doc.system.rating}]` : ''}`);
      }
      // A rated item's level is its rating, not part of its name (TODO 261): "STS (Beacon) Rating [3]" ships
      // as "STS (Beacon)", rating 3 — and, below, the whole family as ONE document. ⚠ AFTER the id is
      // derived — it stays the one computed from the upstream name, so a copy someone already owns keeps its link.
      // Every mod says what it is a mod FOR (TODO 266): `system.modFor` set and the name tagged ("Chemical Seal (Armor)",
      // "Gas Vent IV (Weapon)"; the level, if the name still has one, stays after the tag). FIRST — an armour option is
      // known by its leading "+", which the tag takes off. Same rule as the hand-kept packs (`ModFor.apply`).
      ModFor.apply(doc);
      const split = ModRatings.kindOf(doc) ? ModRatings.splitName(doc.name) : null;
      if (split) {
        doc.name = split.stem;
        // ⚠ The NAME's level wins over the upstream Rating column: every "SkillSoft Jukebox 108MP N pts" row carries
        //   Rating 1, so trusting the column put the whole family at level 1 (2026-10-25). The level in the name is
        //   what tells a family's rows apart.
        doc.system.rating = doc.type === 'medical' ? String(split.rating) : split.rating;
      }
      const { book, ...clean } = doc;
      (byPack.get(pack) ?? byPack.set(pack, { book, type: doc.type, docs: [] }).get(pack)).docs.push(clean);
      bump(report.written, `${book} ${doc.type}`);
    }
  }
  for (const [k, v] of Object.entries(report.repeatedUpstream)) if (!v) delete report.repeatedUpstream[k];
  // Every rated family becomes ONE document (TODO 261) — here, so a regeneration never brings the levels back.
  // The kept document is the lowest level's, with the id this builder derived for it; the rest of the family's
  // numbers go to tools/data/collapsed-mods.json, which the level table is built from.
  const families = [];
  report.collapsed = {};
  // A family printed across TWO books (CROSS_PACK_FAMILIES): its other book's levels join the family's pack before the
  // collapse, and are recorded below as removed from their own pack (so a copy linked to one is repointed).
  const movedFrom = new Map();
  for (const x of CROSS_PACK_FAMILIES) {
    const from = byPack.get(x.from), into = byPack.get(x.into);
    if (!from || !into) continue;
    const go = from.docs.filter(d => ModRatings.keyOf(d) === x.key);
    from.docs = from.docs.filter(d => !go.includes(d));
    into.docs.push(...go);
    for (const d of go) movedFrom.set(d._id, x.from);
  }
  for (const [pack, g] of byPack) {
    const entries = new Map(g.docs.map(d => [`!items!${d._id}`, d]));
    const before = entries.size;
    for (const f of RatedFamilies.collapseEntries(entries)) {
      const away = f.deleted.filter(id => movedFrom.has(id));
      families.push({ ...f, deleted: f.deleted.filter(id => !movedFrom.has(id)), pack, by: GENERATOR });
      for (const other of new Set(away.map(id => movedFrom.get(id)))) {
        families.push({ key: f.key, pack: other, by: GENERATOR, keep: f.keep, keepPack: pack, levels: {}, removed: true,
          deleted: away.filter(id => movedFrom.get(id) === other) });
      }
    }
    if (entries.size !== before) {
      report.collapsed[pack] = before - entries.size;
      g.docs = [...entries.values()];
    }
  }
  // Before the generated descriptions below, which quote the figures.
  for (const [pack, g] of byPack) for (const d of g.docs) applyPrinted(pack, d);
  // Belted ammunition: the loose rounds' Availability plus rounds/100 (SR3 p.281's footnote, the maintainer's 0.9.2 ruling).
  // The base is the sibling "… Rnds" document of the same pack; the `beltAvail` flag tells the migration the copy is done.
  for (const [, g] of byPack) for (const d of g.docs) {
    const loose = looseName(d.name);
    if (d.type !== 'ammunition' || !loose) continue;
    const base = g.docs.find(x => x.type === 'ammunition' && x.name === loose)?.system.availability;
    if (!base) continue;
    d.system.availability = beltAvailability(base, beltRounds(d.name));
    d.flags = { ...d.flags, The2ndChumming3e: { ...d.flags.The2ndChumming3e, beltAvail: true } };
  }
  // The books' Legality Codes (2026-10-25, `scripts/data/legality-table.mjs`) — here, so a regeneration keeps them.
  for (const [pack, g] of byPack) for (const d of g.docs) fillLegality(pack, d);
  // What the mods change (TODO 276, `scripts/data/mod-effects.mjs`) — here too, for the same reason. Fills blanks.
  for (const [, g] of byPack) for (const d of g.docs) {
    // The book page the row is really on, where upstream cites another (0.10.0 rules check).
    const paged = PAGE_ROWS.find(r => r.name === d.name && r.type === d.type && r.from === d.system?.bookPage);
    if (paged) d.system.bookPage = paged.to;
    const delta = ModEffects.fillDelta(d);
    if (delta) for (const [path, value] of Object.entries(delta)) setPath(d, path, value);
    // The book's Mount column into the `mount` field (TODO 259) — blanks only, after the description is written below.
    // What each weapon accessory does at the table and in this system (TODO 320).
    if (d.system && 'description' in d.system) d.system.description = ModDescriptions.withNote(d);
    // What each weapon, round and grenade is and does (0.9.2): fills a blank description only.
    const w = WeaponDescriptions.fixItem(d);
    if (w) d.system.description = w['system.description'];
    const mount = ItemMods.mountFill(d);
    if (mount) d.system.mount = mount;
  }
  report.written = {};
  for (const [, g] of byPack) for (const d of g.docs) bump(report.written, `${g.book} ${d.type}`);
  return { byPack, report, families };
}

/** Add the packs (with their book flag) and their sidebar folders to system.json. */
export function declarePacks(manifest, byPack) {
  const bookLabel = book => manifest.packs.find(p => p.flags?.The2ndChumming3e?.book === book)?.label ?? SOURCE_BOOKS[book]?.label ?? book;
  const wg = manifest.packFolders.find(f => f.name === 'Weapons & Gear');
  for (const [name, { book, type }] of byPack) {
    if (!manifest.packs.some(p => p.name === name)) {
      manifest.packs.push({ name, label: bookLabel(book), path: `packs/${name}`, type: 'Item', system: 'The2ndChumming3e',
        ownership: { PLAYER: 'OBSERVER', ASSISTANT: 'OWNER' }, flags: { The2ndChumming3e: { itemTypes: [type], book } } });
    }
    let folder = wg.folders.find(f => f.name === FOLDER[type]);
    if (!folder) { folder = { name: FOLDER[type], sorting: 'a', packs: [] }; wg.folders.push(folder); }
    if (!folder.packs.includes(name)) { folder.packs.push(name); folder.packs.sort(); }
  }
  return manifest;
}

/** Pack name → the normalised names it ships that this tool did NOT write. `dir` must be a COPY. */
export async function shippedNamesIn(dir, manifest) {
  const shippedNames = new Map();
  for (const p of manifest.packs) {
    if (!existsSync(join(dir, p.name))) continue;
    const db = new ClassicLevel(join(dir, p.name), { valueEncoding: 'json' }); await db.open();
    const names = new Set();
    for await (const [k, d] of db.iterator()) {
      if (/^!items!/.test(k) && d?.name && d?.flags?.The2ndChumming3e?.generatedBy !== GENERATOR) {
        names.add(normName(d.name));
        // An armour OPTION without a level ("Respirator (Armor)") is still, to the book's gear table, "Respirator" — the
        // shipped "+Respirator" it replaced was matched by that name, so the gear row stays skipped (TODO 266). A levelled
        // one ("Signal Locator (Armor)") is not: the gear "Signal Locator" is a different item.
        if (d.type === 'armor' && !(Number(d.system?.rating) > 0)) names.add(normName(ModRatings.untagged(d.name)));
      }
    }
    await db.close(); shippedNames.set(p.name, names);
  }
  return shippedNames;
}

async function main() {
  const REPORT = process.argv.includes('--report');
  const ROOT = process.argv.includes('--install')
    ? (process.env.SR3E_INSTALL ?? join(process.env.LOCALAPPDATA ?? '', 'FoundryVTT', 'Data', 'systems', 'The2ndChumming3e'))
    : REPO;
  const manifestPath = join(ROOT, 'system.json');
  const text = readFileSync(manifestPath, 'utf8');
  const manifest = JSON.parse(text);
  if (JSON.stringify(manifest, null, 2) + '\n' !== text) {
    console.error(`${manifestPath} is not canonical JSON (JSON.stringify(…, 2)) — refusing to rewrite it.`);
    process.exit(2);
  }

  // What each declared pack already holds — read from a COPY of the repo (no churn).
  const copy = copyPacks(join(REPO, 'packs'));
  let shippedNames;
  try { shippedNames = await shippedNamesIn(copy.dir, manifest); } finally { copy.cleanup(); }

  const { byPack, report, families } = await plan(manifest, shippedNames);
  const total = Object.values(report.written).reduce((a, b) => a + b, 0);
  console.log(`${total} documents into ${byPack.size} packs.`);
  for (const [k, v] of Object.entries(report)) console.log(`  ${k}:`, Array.isArray(v) ? `${v.length}\n    ${v.join('\n    ')}` : JSON.stringify(Object.fromEntries(Object.entries(v).sort())));
  if (REPORT) return;

  /* The REPO: write the documents into `packs-src/` (the source of truth, TODO 12), then rebuild only
   * the packs whose content actually changed — the old path rewrote all 25 packs' LevelDB files on
   * every run, content-identical, which is what made the 2026-09-14 merges painful. */
  if (ROOT === REPO) {
    let rebuilt = 0;
    for (const [name, { docs }] of byPack) {
      const srcDir  = join(REPO, 'packs-src', name);
      const entries = existsSync(srcDir) ? readSourceDir(srcDir) : new Map();
      const want = new Map(docs.map(d => [`!items!${d._id}`, d]));
      for (const [k, d] of [...entries]) {                    // drop our own documents no longer produced
        if (/^!items!/.test(k) && d?.flags?.The2ndChumming3e?.generatedBy === GENERATOR && !want.has(k)) entries.delete(k);
      }
      for (const [k, d] of want) entries.set(k, d);
      writeSourceDir(srcDir, entries);
      if (await rebuildPack(REPO, name)) { rebuilt++; console.log(`  rebuilt ${name}: ${docs.length}`); }
    }
    console.log(`  ${rebuilt} of ${byPack.size} packs changed`);
    replaceFamilies(GENERATOR, families);
    console.log(`  ${families.length} rated families recorded in tools/data/collapsed-mods.json`);
    writeFileSync(manifestPath, JSON.stringify(declarePacks(manifest, byPack), null, 2) + '\n');
    console.log(`declared in ${manifestPath}`);
    return;
  }

  // The INSTALL: written directly, as before — a one-way copy (Foundry CLOSED).
  for (const [name, { docs }] of byPack) {
    const db = new ClassicLevel(join(ROOT, 'packs', name), { valueEncoding: 'json' });
    try { await db.open(); } catch (err) { console.error(`${name}: could not open — close Foundry.\n${err.message}`); process.exit(2); }
    const want = new Map(docs.map(d => [`!items!${d._id}`, d]));
    for await (const [k, d] of db.iterator()) {            // drop our own documents no longer produced
      if (/^!items!/.test(k) && d?.flags?.The2ndChumming3e?.generatedBy === GENERATOR && !want.has(k)) await db.del(k);
    }
    for (const [k, d] of want) await db.put(k, d);
    await db.close();
    console.log(`  wrote ${name}: ${docs.length}`);
  }
  writeFileSync(manifestPath, JSON.stringify(declarePacks(manifest, byPack), null, 2) + '\n');
  console.log(`declared in ${manifestPath}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
