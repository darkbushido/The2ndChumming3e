/**
 * Nullsheen's names for magic types, vehicle categories and Karma-log entries, both ways · TODO 303. Pure — no Foundry.
 *
 * The importer macro (`scripts/macros/import-sr3-character.js`) reads these, and `nullsheen-export.mjs` writes them, so
 * the two cannot drift. Every name below is taken from the generator's own bundle
 * (character-generator.nullsheen.com, `assets/index-*.js`), not guessed:
 *
 *  - **Magic.** The character carries `magicalChoice` — `"Full Magician"`, `"Physical Adept"`, `"Aspected"`, or the
 *    Magic-Mage-Priority forms (`"Human Shamanist"`, `"Metahuman Sorcerer"`, `"Human Full Magician"` …) — and
 *    `magicalTradition`, an object whose `name` is the tradition: `Mage` / `Shaman` / `Psionicist` … for a full magician,
 *    `Shamanist` / `Conjurer` / `Elementalist` / `Sorcerer` / `WuFa` for an aspected one (a Wu Fa's stem rides as an extra `stem` key). A shaman's totem is `magicalTotem`.
 *    The generator sets `magical: true` for every awakened choice, an adept included.
 *  - **Vehicles** carry a `Category` (`"Motorcycles"`, `"Boats"` …).
 *  - **The log** holds `{ Type: 'addKarma' | 'addNuyen', Date: <ms>, Amount: '<string>', Notes }`, nothing else.
 */

import { VehicleTypes } from './vehicle-types.mjs';

const str = v => (v == null ? '' : String(v));
const int = (v, d = 0) => { const n = parseInt(v); return Number.isFinite(n) ? n : d; };

/* ── Magic ────────────────────────────────────────────────────────────────────────────────────── */

/** Our aspected Magic Types (`SR3E.magicTypes`) — Nullsheen files each under `magicalChoice: "Aspected"` with the type as the tradition's name. */
export const ASPECTED_TYPES = Object.freeze(['Conjurer', 'Sorcerer', 'Elementalist', 'Shamanist', 'Wu Fa']);
/** The generator's name for the Wu Fa aspected tradition; the importer also takes 'Wu Fa' and 'Wufa'. */
const WU_FA_NAME = 'WuFa';
/** The generator's tradition names → our Tradition (`SR3E.magicTraditions`). Anything else it lists is looked up in `TRADITION_BASE`. */
export const TRADITION_IN = Object.freeze({ mage: 'Hermetic', hermetic: 'Hermetic', shaman: 'Shamanic', shamanic: 'Shamanic', somatic: 'Somatic' });
export const TRADITION_OUT = Object.freeze({ Hermetic: 'Mage', Shamanic: 'Shaman' });
/**
 * The generator's other full-magician traditions → the base tradition its source book gives (`SR3E.magicTraditions`) and the page.
 * ⚠ A tradition is kept by NAME in `magicTraditionName` (the Tradition select only holds Hermetic / Shamanic / Somatic). `base: ''`
 * is a tradition the book does not settle, so the select stays blank rather than guess: Black Magic, Druid Magic and Witchcraft are
 * "hermetic or shamanic" depending on the practitioner (MitS pp.24-26), Wujen use "both hermetic and shamanic elements"
 * (MitS p.17), and a Psionicist is "a form of full magician" with no tradition (MitS p.27).
 */
export const TRADITION_BASE = Object.freeze({
  'Aboriginal Magic':  { base: 'Shamanic', page: 'MitS p.24' },
  'Aztec Magic':       { base: 'Shamanic', page: 'MitS p.24' },
  'Black Magic':       { base: '',         page: 'MitS p.24' },
  'Chaos Magic':       { base: 'Hermetic', page: 'MitS p.24' },
  'Christian Magic':   { base: 'Hermetic', page: 'MitS p.24' },
  'Druid Magic':       { base: '',         page: 'MitS p.25' },
  'Egyptian Magic':    { base: 'Shamanic', page: 'MitS p.25' },
  'Gypsy Magic':       { base: 'Shamanic', page: 'MitS p.25' },
  "Hawai'ian Magic":   { base: 'Shamanic', page: 'MitS p.25' },
  'Hindu Magic':       { base: 'Shamanic', page: 'MitS p.25' },
  'Islamic Magic':     { base: 'Hermetic', page: 'MitS p.25' },
  'Norse Magic':       { base: 'Shamanic', page: 'MitS p.26' },
  'Qabbalistic Magic': { base: 'Hermetic', page: 'MitS p.26' },
  'Rastafarian Magic': { base: 'Shamanic', page: 'MitS p.26' },
  'Shinto Magic':      { base: 'Shamanic', page: 'MitS p.26' },
  'Witchcraft':        { base: '',         page: 'MitS p.26' },
  'Voodoo':            { base: 'Shamanic', page: 'MitS p.19' },
  'Elemental Mage':    { base: 'Hermetic', page: 'MitS p.17' },
  'Wujen':             { base: '',         page: 'MitS p.17' },
  'Psionicist':        { base: '',         page: 'MitS p.27' },
});
const BASE_KEYS = Object.freeze(Object.fromEntries(Object.keys(TRADITION_BASE).map(k => [k.toLowerCase(), k])));
/** A type with a tradition fixed by its definition (MitS p.22: a Shamanist is a shaman, an Elementalist a mage). */
const FIXED_TRADITION = Object.freeze({ Shamanist: 'Shamanic', Elementalist: 'Hermetic' });
const ELEMENTS = Object.freeze(['Earth', 'Air', 'Fire', 'Water']);
const STEMS = Object.freeze(['Wood', 'Fire', 'Earth', 'Metal', 'Water']);

export const NullsheenMagic = {
  ASPECTED_TYPES, TRADITION_IN, TRADITION_OUT, TRADITION_BASE,

  /** The tradition's name from a string or `{ name }` — and false/null/'' as ''. */
  traditionName(t) { return typeof t === 'string' ? t.trim() : str(t?.name).trim(); },

  /** `Mage` → `Hermetic`, `Shaman` → `Shamanic`, `Aztec Magic` → `Shamanic` (MitS p.24); a name no book places is ''. */
  traditionIn(name) {
    const n = str(name).trim();
    const own = TRADITION_IN[n.toLowerCase()];
    if (own) return own;
    const key = BASE_KEYS[n.toLowerCase()];
    return key ? TRADITION_BASE[key].base : '';
  },

  /** The generator's name for a tradition beyond Mage / Shaman, in the generator's spelling; '' for Mage, Shaman, None or a name it does not list. */
  traditionNameOf(name) { return BASE_KEYS[str(name).trim().toLowerCase()] ?? ''; },

  /**
   * The Foundry fields for a Nullsheen character: `{ magicType, magicTradition, magicTotem, magicElement, warnings }`, or `null`
   * for a mundane. `magic` is the Magic attribute — Nullsheen writes `magical: true` for a character whose Magic is 0.
   *
   * ⚠ Every name is matched the way the generator spells it, then by the old `magical` / `adept` flags (older exports).
   */
  fromNullsheen(cj, magic) {
    if (!(int(magic) > 0)) return null;
    const warnings = [];
    const choice = str(cj?.magicalChoice).trim();
    const tradName = NullsheenMagic.traditionName(cj?.magicalTradition);
    const totem = NullsheenMagic.traditionName(cj?.magicalTotem);
    let magicType = '';
    if (/physical adept/i.test(choice)) magicType = 'Adept';
    else if (/shamanist/i.test(choice)) magicType = 'Shamanist';
    else if (/sorcerer/i.test(choice)) magicType = 'Sorcerer';
    else if (/aspected/i.test(choice)) {
      const hit = ASPECTED_TYPES.find(t => t.toLowerCase() === tradName.toLowerCase());
      if (hit) magicType = hit;
      else if (/^wu\s*fa$/i.test(tradName)) magicType = 'Wu Fa';
      else warnings.push(`Aspected magician with ${tradName ? `an unknown tradition "${tradName}"` : 'no tradition'}; the Magic Type is left blank.`);
    } else if (/full magician/i.test(choice)) magicType = 'Full Magician';
    else if (cj?.adept && !cj?.magical) magicType = 'Adept';
    else if (cj?.magical) magicType = 'Full Magician';
    else if (cj?.adept) magicType = 'Adept';
    else return null;

    let magicTradition = '';
    let magicTraditionName = '';
    if (magicType === 'Adept') {
      magicTradition = '';
      if (/magician/i.test(tradName)) warnings.push('A magician adept follows a shamanic or hermetic tradition (MitS p.22); the generator has no field for it — pick it on the Magic tab.');
    }
    else if (FIXED_TRADITION[magicType]) magicTradition = FIXED_TRADITION[magicType];
    else if (magicType === 'Full Magician') {
      magicTradition = NullsheenMagic.traditionIn(tradName);
      magicTraditionName = NullsheenMagic.traditionNameOf(tradName);
      if (tradName && !magicTradition && !magicTraditionName && !/^none$/i.test(tradName)) {
        warnings.push(`The tradition "${tradName}" is not one the generator lists; the Tradition is left blank.`);
        magicTraditionName = tradName;
      }
    }
    else {
      // A Conjurer, Sorcerer or Wu Fa may be of either tradition (SR3E.magicTypes); the generator has no field for it.
      const extra = NullsheenMagic.traditionIn(cj?.magicalTradition?.tradition);
      magicTradition = extra || (totem ? 'Shamanic' : '');
    }
    const el = str(cj?.magicalTradition?.element).trim();
    const magicElement = magicType === 'Elementalist' ? (ELEMENTS.find(e => e.toLowerCase() === el.toLowerCase()) ?? '') : '';
    const stem = str(cj?.magicalTradition?.stem).trim();
    const magicStem = magicType === 'Wu Fa' ? (STEMS.find(e => e.toLowerCase() === stem.toLowerCase()) ?? '') : '';
    if (magicType === 'Wu Fa' && !magicStem) warnings.push('Wu Fa has no stem in the file; pick the wuxing stem on the Magic tab (MitS p.19).');
    return { magicType, magicTradition, magicTraditionName, magicTotem: totem, magicElement, magicStem, warnings };
  },

  /**
   * Our magic fields → Nullsheen's: `{ magical, adept, magicalChoice, magicalTradition, magicalTotem }`.
   * A Full Magician's tradition is written as the generator names it (`Mage` / `Shaman`); an aspected type is the tradition's NAME under
   * `magicalChoice: "Aspected"`. A Conjurer or Sorcerer's Tradition and an Elementalist's element have no Nullsheen field, so they ride as
   * extra keys on the tradition object (`tradition`, `element`) — the generator ignores them, the importer reads them back.
   */
  toNullsheen(system) {
    const type = str(system?.magicType).trim();
    const tradition = str(system?.magicTradition).trim();
    const totem = str(system?.magicTotem).trim();
    const none = { magical: false, adept: false, magicalChoice: 'None', magicalTradition: false, magicalTotem: false };
    if (!type || type === 'None') return none;
    const totemObj = totem ? { name: totem } : false;
    if (type === 'Adept') return { ...none, adept: true, magicalChoice: 'Physical Adept' };
    if (ASPECTED_TYPES.includes(type)) {
      const obj = { name: type === 'Wu Fa' ? WU_FA_NAME : type };
      if (type === 'Conjurer' || type === 'Sorcerer' || type === 'Wu Fa') { if (tradition) obj.tradition = TRADITION_OUT[tradition] ?? tradition; }
      if (type === 'Elementalist' && str(system?.magicElement).trim()) obj.element = str(system.magicElement).trim();
      if (type === 'Wu Fa' && str(system?.magicStem).trim()) obj.stem = str(system.magicStem).trim();
      return { magical: true, adept: false, magicalChoice: 'Aspected', magicalTradition: obj, magicalTotem: totemObj };
    }
    // 'Full Magician' — and the old importer's 'Full', or any unlisted type, which stays a full magician as before.
    // A named tradition (Aztec Magic …) goes out as its name only while its book base still matches the Tradition select; else Mage / Shaman.
    const named = str(system?.magicTraditionName).trim();
    const key = NullsheenMagic.traditionNameOf(named);
    const keep = key && (TRADITION_BASE[key].base === tradition);
    const tradName = keep ? key : (tradition ? (TRADITION_OUT[tradition] ?? tradition) : '');
    return { magical: true, adept: false, magicalChoice: 'Full Magician',
      magicalTradition: tradName ? { name: tradName } : false, magicalTotem: totemObj };
  },
};

/* ── Vehicles ─────────────────────────────────────────────────────────────────────────────────── */

/** The generator's vehicle `Category` → our `vehicleType`. */
export const CATEGORY_TYPE = Object.freeze({
  'Motorcycles': 'motorcycle', 'Boats': 'boat', 'Ships': 'ship', 'Submarines': 'submarine', 'Hovercraft': 'hovercraft',
  'Fixed-Wing Aircraft': 'fixedwing', 'Military Aircraft & LAVs': 'aircraft', 'Rotorcraft & VTOL': 'helicopter',
  'Airships': 'airship', 'Semiballistic & Suborbital': 'fixedwing',
  'Trucks & Buses': 'truck', 'Vans & Pickups': 'van',
  'Cars & Sedans': 'car', 'Limousines': 'car', 'Sports Cars': 'car', 'Subcompacts & Economy Cars': 'car',
  'Military Ground Vehicles': 'military', 'Off-Road & Utility': 'car', 'Other': 'other',
});
/** One generator Category per type, for export. */
export const TYPE_CATEGORY = Object.freeze({
  car: 'Cars & Sedans', motorcycle: 'Motorcycles', truck: 'Trucks & Buses', van: 'Vans & Pickups', boat: 'Boats', ship: 'Ships',
  submarine: 'Submarines', military: 'Military Ground Vehicles', helicopter: 'Rotorcraft & VTOL', fixedwing: 'Fixed-Wing Aircraft',
  airship: 'Airships', hovercraft: 'Hovercraft', aircraft: 'Military Aircraft & LAVs', other: 'Other',
});

export const NullsheenVehicles = {
  CATEGORY_TYPE, TYPE_CATEGORY,

  /** Our type for a Nullsheen row: a drone from the `drones` array; else the Category; else a seat count ending in `m` is a bike. */
  typeOf(row, isDrone) {
    if (isDrone) return 'drone';
    const cat = CATEGORY_TYPE[str(row?.Category).trim()];
    if (cat) return cat;
    return /m$/i.test(str(row?.Seating ?? row?.seating).trim()) ? 'motorcycle' : 'car';
  },

  /** The Category to write for a type (a drone has none). */
  categoryOf(type) { return TYPE_CATEGORY[VehicleTypes.norm(type)] ?? 'Other'; },

  /** The vehicles in `actors` that `driver` is the driver of — the link lives on the vehicle (`system.driverActorId`). */
  linked(actors, driver, isLive = () => true) {
    const id = str(driver?.id);
    if (!id) return [];
    return [...(actors ?? [])].filter(a => a?.type === 'vehicle' && str(a.system?.driverActorId) === id && isLive(a));
  },
};

/* ── The Karma / nuyen log ────────────────────────────────────────────────────────────────────── */

const LOG_KINDS = Object.freeze({ addKarma: 'total', addNuyen: 'nuyen' });
const KIND_LOG = Object.freeze({ total: 'addKarma', nuyen: 'addNuyen' });
export const CARRIED_OVER = 'Carried over from Foundry (before this log)';

export const NullsheenLog = {
  LOG_KINDS, KIND_LOG, CARRIED_OVER,

  /**
   * Nullsheen log entries → Foundry ledger entries (`scripts/data/ledger.mjs`): an addKarma is a Total Karma line, an addNuyen a Nuyen
   * line. `from`/`to` run backwards from where the totals ended (`ends` = `{ total, nuyen }`), so the last line lands on today's figure.
   * A zero amount is not an entry (Ledger.diff's rule), and the ledger keeps its newest `max` lines.
   */
  toLedger(log, ends = {}, { max = 500, now = Date.now() } = {}) {
    const rows = (Array.isArray(log) ? log : []).filter(l => LOG_KINDS[l?.Type]).map(l => ({
      kind: LOG_KINDS[l.Type], delta: Number.parseFloat(l.Amount) || 0,
      when: Number.isFinite(Number(l.Date)) && Number(l.Date) > 0 ? Number(l.Date) : now, reason: str(l.Notes).slice(0, 200),
    })).filter(r => r.delta !== 0);
    const run = { total: int(ends.total), nuyen: int(ends.nuyen) };
    for (const kind of Object.keys(run)) run[kind] -= rows.filter(r => r.kind === kind).reduce((s, r) => s + r.delta, 0);
    const out = rows.map(r => {
      const from = run[r.kind]; run[r.kind] += r.delta;
      return { when: r.when, kind: r.kind, delta: r.delta, from, to: run[r.kind], reason: r.reason, by: '' };
    });
    return out.slice(-max);
  },

  /**
   * Ledger entries → Nullsheen log entries, and what the totals need to stay exact. Only Total Karma and Nuyen lines have a Nullsheen
   * home (Good Karma, the Pool, who made the entry, from/to and any ↺ record do not).
   *
   * ⚠ The importer sums the addKarma amounts to Total Karma, so when the ledger does not reach `totalKarma` (a trimmed or hand-set history, or
   * none) one leading "carried over" entry makes the difference. Nuyen needs no such entry: the generator's own sum is `cash`, and the rest of
   * the purse rides as `chargenCash` — `money` returns the three purse fields.
   */
  fromLedger(ledger, { totalKarma = 0, nuyen = 0, now = Date.now() } = {}) {
    const rows = (Array.isArray(ledger) ? ledger : []).filter(e => KIND_LOG[e?.kind] && Number(e.delta) !== 0);
    const entry = (type, e) => ({ Type: type, Date: int(e.when), Amount: String(Number(e.delta)), Notes: str(e.reason) });
    const karma = rows.filter(e => e.kind === 'total').map(e => entry('addKarma', e));
    const cash = rows.filter(e => e.kind === 'nuyen').map(e => entry('addNuyen', e));
    const ordered = rows.map(e => entry(KIND_LOG[e.kind], e));   // the log keeps the ledger's order
    const gap = int(totalKarma) - karma.reduce((s, e) => s + Number(e.Amount), 0);
    const first = rows.length ? Math.min(...rows.map(e => int(e.when))) : now;
    // Always at least one addKarma, so the importer reads a log (an empty log makes it re-derive Total Karma from Good Karma and the Pool).
    if (gap !== 0 || !karma.length) ordered.unshift({ Type: 'addKarma', Date: first, Amount: String(gap), Notes: gap === 0 ? '' : CARRIED_OVER });
    const earned = cash.reduce((s, e) => s + Number(e.Amount), 0);
    const left = int(nuyen) - earned;
    // The importer reads the purse as max(0, chargenCash − cashSpent) + cash, so a purse SMALLER than the log's net earnings cannot be split
    // this way; it goes out whole as `cash` (the log then sums to more than `cash`, which Nullsheen accepts).
    return {
      log: ordered,
      money: cash.length && left >= 0
        ? { chargenCash: left, cashSpent: 0, cash: earned }
        : { chargenCash: 0, cashSpent: 0, cash: Math.max(0, int(nuyen)) },
    };
  },
};
