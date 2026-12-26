/**
 * Data searches — the Search Test · *Matrix pp.129-131* (TODO 441). Pure — no Foundry.
 *
 * Numbers and paraphrase only; the PDF is the authority (PDF page = printed + 1). The Search Test Table is on
 * p.131; it does not extract as text, so it was read from a rendered page.
 *
 *  - p.129: the test is Computer (Search Operations). A search has an AREA (one named database or archive, or the
 *    general Matrix) and a TYPE (simple, standard, detailed). A single host you are inside is a Locate File
 *    operation instead. A database that is not public and that you have no contact for needs another way in.
 *  - p.130: no Hacking Pool; half Intelligence (round up) searches at once, +1 TN for each extra one. Extra
 *    successes either add information or cut the time, each one only one of the two; time cut = base time
 *    divided by the number of extra successes spent on it. Base costs are hourly and apply to the general Matrix
 *    only. Wrong Party Test: 1D6 for a specific search, 3D6 for a general one, TN 6, TN 10 when the searcher
 *    keeps a low profile (+2 on the Search Test).
 *  - p.131: the table's target numbers, base times, costs and modifiers, and eleven sample databases.
 *  - The Wrong Party Table and how successes add up are Shadowrun Companion pp.63-64 (the Matrix book sends the
 *    reader there); that test already exists (`companion-contacts.mjs`, `SR3EContactRules`) and is reused.
 *
 * **Readings chosen where the page is open** (the maintainer can overrule any):
 *  1. The extra successes are the successes past the first. One spent on time divides by 1 and saves nothing,
 *     as the book's divide-by rule reads.
 *  2. "+1 per grid" for a search needing more than one grid: +N for N grids (N ≥ 2), 0 for one grid.
 *  3. Time multipliers do not stack: Response Increase 1 or less ×2, terminal mode ×2, Tortoise ×3 — the largest
 *     applies. Terminal mode's +2 TN is its own tick.
 *  4. A day is 24 hours for the hourly fee (the book gives no working day). The amount is editable when paid.
 *  5. The data haven +2D6 on the Wrong Party Test is printed for Etiquette searches through such contacts
 *     (p.129), so it is a tick that starts off.
 *  6. Half days are kept (1D6 ÷ 2 days), nothing is rounded but the nuyen.
 *
 * The rules do not depend on the Matrix ruleset (skill, Intelligence, contacts, the interface in use), so the
 * window is offered in both. Legwork's core-book "Search the Matrix" (SR3 pp.254-255) stays as it was.
 */

export const PAGE = 'Matrix pp.129-131';

export const TYPES = {
  simple:   { label: 'Simple',   tn: 4, dice: 1, divisor: 1, unit: 'hours', perHour: 0,
    finds: 'readily public: addresses, commcodes, published articles, licences, property, schedules, listings' },
  standard: { label: 'Standard', tn: 5, dice: 2, divisor: 1, unit: 'hours', perHour: 10,
    finds: 'personal details and SIN, credit reports, permits, corporate profiles, vehicle and phone records' },
  detailed: { label: 'Detailed', tn: 8, dice: 1, divisor: 2, unit: 'days', perHour: 25,
    finds: 'a full dossier: history, criminal and medical records, private blueprints, hidden holdings' },
};

export const SPECIFIC = 'specific';
export const GENERAL  = 'general';

/** The sample databases and their search modifiers · p.131-132. */
export const DATABASES = [
  { key: 'fec',       name: 'Federal Election Commission',                       mod: -1 },
  { key: 'dmv',       name: 'State Department of Motor Vehicles',                mod:  1 },
  { key: 'doc',       name: 'County Department of Corrections',                  mod:  3 },
  { key: 'permits',   name: 'City Building Permits',                             mod:  0 },
  { key: 'intelxs',   name: 'Intel-XS (consumer records)',                       mod: -1 },
  { key: 'newsnet',   name: 'NewsNet Morgue',                                    mod:  2 },
  { key: 'lonestar',  name: 'Lone Star Criminal Archives',                       mod:  1 },
  { key: 'memory',    name: 'Memory Well (public postings)',                     mod:  2 },
  { key: 'dnb',       name: "Dun & Bradstreet's Index",                          mod:  0 },
  { key: 'nanonet',   name: 'Nanonet Journal Archives',                          mod: -1 },
  { key: 'thaum',     name: 'Business Thaumaturgy Datanet Archives',             mod:  1 },
];

/** What the successes spent on information are worth · p.131 (paraphrased). */
const RESULTS = [
  'Nothing.',
  'General information: not quite it, but a lead for another search.',
  'The basic data wanted.',
  'More detail, perhaps with a new lead.',
  'The full details, and another lead or two.',
  'Everything wanted, and some things not asked for.',
];

const int = v => Math.trunc(Number(v) || 0);
const typeOf = key => TYPES[key] ?? TYPES.simple;

export const DataSearch = {
  type: typeOf,

  /** Searches at once · p.130: half Intelligence, rounded up. */
  maxSearches(intelligence) {
    return Math.max(0, Math.ceil(int(intelligence) / 2));
  },

  /** The knowledge skill's modifier · p.131: rating 3-5 −1, 6+ −2. */
  knowledgeMod(rating) {
    const r = int(rating);
    return r >= 6 ? -2 : r >= 3 ? -1 : 0;
  },

  databaseMod(key) {
    return DATABASES.find(d => d.key === key)?.mod ?? 0;
  },

  /**
   * The Search Test's target number · p.130-131, with what made it. `frameHelp` is the whole frame or agent
   * reduction, typed by hand (frames are not built). `wounds` and `standing` are the system's usual penalties.
   * @returns {{tn:number, parts:{label:string, mod:number}[]}}
   */
  targetNumber(o = {}) {
    const area = o.area === SPECIFIC ? SPECIFIC : GENERAL;
    const base = typeOf(o.type).tn;
    const parts = [];
    const add = (label, mod) => { if (mod) parts.push({ label, mod }); };
    add('knowledge skill', DataSearch.knowledgeMod(o.knowledge));
    add('low profile', o.lowProfile ? 2 : 0);
    add('more than one search', Math.max(0, int(o.searches) - 1));
    add('terminal mode', o.terminal ? 2 : 0);
    add('cold ASIST', o.coldAsist ? 1 : 0);
    add('Matrix Initiative +4D6 or higher', o.fastInit ? -1 : 0);
    if (area === SPECIFIC) {
      add('database search modifier', int(o.dbMod));
      add('browse utility 6+', o.browse ? -1 : 0);
    } else {
      add('database or data haven contact', o.contact ? -2 : 0);
      add('Etiquette (Matrix) 5+', o.etiquette ? -1 : 0);
      add('grids', int(o.grids) > 1 ? int(o.grids) : 0);
    }
    add('frame or agent', -Math.max(0, int(o.frameHelp)));
    add('wounds', Math.max(0, int(o.wounds)));
    add('sustaining and other standing penalties', Math.max(0, int(o.standing)));
    add('gamemaster modifier', int(o.other));
    return { tn: Math.max(2, parts.reduce((t, p) => t + p.mod, base)), parts };
  },

  /** The largest time multiplier in force · p.130-131. */
  timeMultiplier({ lowResponse = false, terminal = false, tortoise = false } = {}) {
    return tortoise ? 3 : (lowResponse || terminal) ? 2 : 1;
  },

  /** "1D6 hours", "2D6 hours", "1D6 ÷ 2 days" — the book's base time, with the multiplier. */
  baseTimeText(typeKey, multiplier = 1) {
    const t = typeOf(typeKey);
    return `${t.dice}D6${t.divisor > 1 ? ` ÷ ${t.divisor}` : ''} ${t.unit}${multiplier > 1 ? ` × ${multiplier}` : ''}`;
  },

  /** The base time once the dice are rolled, in the type's unit. `rolled` is the dice total. */
  baseTime(typeKey, rolled, multiplier = 1) {
    const t = typeOf(typeKey);
    return Math.max(0, int(rolled)) / t.divisor * Math.max(1, int(multiplier));
  },

  /** Successes past the first · p.130. */
  extraSuccesses(successes) {
    return Math.max(0, int(successes) - 1);
  },

  /** The time after `spent` extra successes go into it · p.130: divided by that number. */
  reducedTime(time, spent) {
    return Number(time) / Math.max(1, int(spent));
  },

  /** What the successes left for information are worth · p.131. */
  resultText(successes) {
    return RESULTS[Math.max(0, Math.min(5, int(successes)))];
  },

  /**
   * Every way of spending the extra successes that differs: none on time, then 2 or more (1 saves nothing).
   * `level` is the successes left to read on the results table.
   */
  splits(successes, time) {
    const s = Math.max(0, int(successes));
    const out = [{ spent: 0, time: Number(time), level: s }];
    for (let k = 2; k <= DataSearch.extraSuccesses(s); k++) out.push({ spent: k, time: DataSearch.reducedTime(time, k), level: s - k });
    return out;
  },

  hours(time, unit) {
    return unit === 'days' ? Number(time) * 24 : Number(time);
  },

  /** "3.5 hours", "1.5 days (36 hours)". */
  timeText(time, unit) {
    const n = v => Number(Number(v).toFixed(2)).toString();
    const word = (v, u) => `${n(v)} ${Number(v) === 1 ? u.slice(0, -1) : u}`;
    return unit === 'days' ? `${word(time, 'days')} (${word(DataSearch.hours(time, unit), 'hours')})` : word(time, 'hours');
  },

  /** The fees · p.130: hourly, on general Matrix searches only. */
  cost(typeKey, area, time) {
    if (area === SPECIFIC) return 0;
    const t = typeOf(typeKey);
    return Math.round(t.perHour * DataSearch.hours(time, t.unit));
  },

  /** Wrong Party dice · p.130, +2 through a data haven contact · p.129. */
  wrongPartyDice(area, haven = false) {
    return (area === SPECIFIC ? 1 : 3) + (haven ? 2 : 0);
  },

  wrongPartyTN(lowProfile) {
    return lowProfile ? 10 : 6;
  },

};
