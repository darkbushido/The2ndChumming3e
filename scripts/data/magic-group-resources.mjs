/**
 * Magical groups: finding one, resources and dues, patrons, and the random group tables ·
 * *Magic in the Shadows pp.64-66* (TODO 389). Pure — no Foundry. The record itself is `magic-group.mjs`.
 *
 * ⚠ Offer, never apply: nothing here rolls, bills or charges. The Foundry side offers each result for the GM's Confirm.
 *
 * Readings the book leaves open (chosen here, listed for the maintainer):
 * - Days ÷ successes rounds UP (not printed).
 * - A stricture rolled "Always" on the generation table is part of the group however many the D6 allowed.
 * - Resource level, dues and patron are the GM's to overrule: a typed dues figure beats the computed one.
 */
import { LIFESTYLES } from './upkeep.mjs';
import { Calendar } from './calendar.mjs';

const int = n => (Number.isFinite(Number(n)) ? Math.trunc(Number(n)) : 0);
const arr = a => (Array.isArray(a) ? a : []);
const cost = key => LIFESTYLES.find(l => l.level.toLowerCase() === key)?.cost ?? 0;

/** Finding a group · p.64-65. */
export const GroupFinding = {
  PAGE: 'MitS p.64-65',
  BASE_DAYS: 60,
  /** "If the character knows the name of a group … cut the base time for the search down to 30 days" (p.65). */
  KNOWN_DAYS: 30,

  /**
   * Etiquette (Magical) Test TN: 12 less Magic (an Awakened character only — a mundane one gets no such modifier),
   * less 1 per Awakened, talismonger or Awakened-dealing fixer contact. Never under 2 (SR3's floor).
   */
  tn({ magic = 0, contacts = 0 } = {}) {
    const m = Math.max(0, int(magic));
    return Math.max(2, 12 - m - Math.max(0, int(contacts)));
  },

  /** Days the search takes: the base time ÷ successes (rounded up); no successes wastes the base time for nothing. */
  search(successes, { known = false } = {}) {
    const base = known ? GroupFinding.KNOWN_DAYS : GroupFinding.BASE_DAYS;
    const n = Math.max(0, int(successes));
    return n > 0 ? { found: true, days: Math.ceil(base / n), base } : { found: false, days: base, base };
  },

  text(res) {
    return res.found
      ? `A group is found after <b>${res.days} day${res.days === 1 ? '' : 's'}</b> of leads and legwork (base ${res.base}). The GM builds one, or rolls it on the Magical Group tables.`
      : `No group turns up — <b>${res.days} days wasted</b> for no result. There is no penalty for trying again.`;
  },
};

/** Resource levels, dues and patrons · p.64, p.66. Rated like lifestyles (SR3 p.240). */
export const GroupResources = {
  PAGE: 'MitS p.64, p.66',

  /** Library/lodge rating and ritual-material discount per level (p.64). `rating: [dice, sides, plus]`. */
  LEVELS: [
    { key: 'street',   label: 'Street',   rating: null,       discount: 0,  patron: 0, hint: 'No material resources; members chip in whenever the group must pay for something.' },
    { key: 'squatter', label: 'Squatter', rating: null,       discount: 0,  patron: 0, hint: 'A cheap headquarters, probably in the Barrens: a private place for ritual work. Members bring their own gear.' },
    { key: 'low',      label: 'Low',      rating: [1, 3, 3],  discount: 0,  patron: 1, hint: 'Rented headquarters and simple working tools (library/lodge 1D3+3).' },
    { key: 'middle',   label: 'Middle',   rating: [1, 6, 3],  discount: 10, patron: 1, hint: 'A nice space and decent tools (library/lodge 1D6+3); ritual materials at 10% off.' },
    { key: 'high',     label: 'High',     rating: [1, 6, 6],  discount: 25, patron: 2, hint: 'A major headquarters, lesser offices or Middle lodging for members; excellent facilities (1D6+6); materials 25% off.' },
    { key: 'luxury',   label: 'Luxury',   rating: [2, 6, 6],  discount: 50, patron: 4, hint: 'A spacious estate; superb facilities like a major corp or university (2D6+6); materials 50% off.' },
  ],

  level(key) { return GroupResources.LEVELS.find(l => l.key === key) ?? null; },
  label(key) { return GroupResources.level(key)?.label ?? ''; },

  /** The lifestyle's monthly cost in nuyen (SR3 p.240 — the same table the upkeep rows use). */
  cost(key) { return GroupResources.level(key) ? cost(key) : 0; },

  /**
   * One member's monthly dues: the level's cost ÷ the group's membership (rounded up to a whole nuyen).
   * The book's example: High (10,000¥) with 10 members is 1,000¥ each.
   */
  shareOf(key, members) { return Math.ceil(GroupResources.cost(key) / Math.max(1, int(members))); },

  /**
   * What a member pays: a typed figure (`dues` > 0) always wins; else nothing when a patron picks up the tab
   * ("dues … low or nonexistent", p.64); else the level's share. Not set → 0.
   */
  duesOf(group, members) {
    const typed = Math.max(0, int(group?.dues));
    if (typed > 0) return typed;
    if (group?.patron?.on && group.patron.pays) return 0;
    return GroupResources.shareOf(group?.level, members);
  },

  /** "1D6+3" for a level's library/lodge rating; '' for Street and Squatter. */
  ratingText(key) {
    const r = GroupResources.level(key)?.rating;
    return r ? `${r[0]}D${r[1]}+${r[2]}` : '';
  },

  /** A rolled rating (`roll(sides)` → 1..sides), or null where the group has no library or lodge. */
  rollRating(key, roll) {
    const r = GroupResources.level(key)?.rating;
    return r ? Array.from({ length: r[0] }, () => roll(r[1])).reduce((a, b) => a + b, r[2]) : null;
  },

  /** Ritual materials after the group's discount (rounded up to a whole nuyen). */
  ritualPrice(price, key) {
    const off = GroupResources.level(key)?.discount ?? 0;
    return Math.ceil(Math.max(0, Number(price) || 0) * (100 - off) / 100);
  },

  /** The line on the group card. */
  summary(group, members) {
    const l = GroupResources.level(group?.level);
    if (!l) return '';
    const dues = GroupResources.duesOf(group, members);
    return `${l.label} resources${GroupResources.ratingText(l.key) ? ` · library/lodge ${GroupResources.ratingText(l.key)}` : ''}`
      + `${l.discount ? ` · materials −${l.discount}%` : ''} · dues ${dues.toLocaleString('en-US')}¥${group?.dues > 0 ? ' (set by hand)' : ''}`;
  },

  /* ── Patrons (p.64) ─────────────────────────────────────────────────────── */

  PATRON_KINDS: [
    { key: 'corporation', label: 'Corporation', hint: 'Often Luxury resources, for the members\' full-time services; strictures of loyalty to the corp.' },
    { key: 'government',  label: 'Government',  hint: 'For the good the members do (NAN shamanic lodges) — or covert work (Tir Tairngire\'s Paladins, FBI or CIA mages).' },
    { key: 'policlub',    label: 'Policlub',    hint: 'Several policlubs keep magical groups, even ones that publicly oppose magic.' },
    { key: 'other',       label: 'Other',       hint: 'Any individual or organization that backs the group for its magical help.' },
  ],

  /** The highest D6 that gives the level a patron on the Resource table (p.66): Low/Middle 1, High 1-2, Luxury 1-4. */
  patronMax(key) { return GroupResources.level(key)?.patron ?? 0; },
  hasPatron(key, d6) { return int(d6) >= 1 && int(d6) <= GroupResources.patronMax(key); },

  /** The Resource table's 2D6 → level. */
  levelFor(r) {
    const n = int(r);
    return n <= 2 ? 'street' : n <= 4 ? 'squatter' : n <= 6 ? 'low' : n <= 8 ? 'middle' : n <= 11 ? 'high' : 'luxury';
  },

  /** A patron record (stored on the group); a missing field reads as empty. */
  normalizePatron(p) {
    const kind = GroupResources.PATRON_KINDS.some(k => k.key === p?.kind) ? p.kind : 'other';
    return { on: !!p?.on, name: String(p?.name ?? ''), kind, pays: p?.pays === undefined ? true : !!p.pays, services: String(p?.services ?? '') };
  },

  patronText(group) {
    const p = group?.patron;
    if (!p?.on) return '';
    return `Patron: ${p.name || GroupResources.PATRON_KINDS.find(k => k.key === p.kind)?.label}${p.pays ? ' (picks up the resources)' : ''}${p.services ? ` — owed: ${p.services}` : ''}`;
  },
};

/** Monthly dues, billed from the world calendar (TODO 318) · p.64. */
export const GroupDues = {
  /** Whole monthly bill dates that have passed (a bill date of `dueAt`, then each month after), capped at a year of arrears. */
  monthsDue(dueAt, now) {
    if (dueAt === null || dueAt === undefined || !Number.isFinite(Number(dueAt))) return 0;
    let n = 0;
    while (n < 12 && Calendar.add(Number(dueAt), 'month', n) <= Number(now)) n++;
    return n;
  },

  /** The next bill date once `months` bills are settled. */
  advance(dueAt, months) { return Calendar.add(Number(dueAt), 'month', Math.max(0, int(months))); },

  /** What the calendar could bill now: `{ months, each }` or null when nothing is due (no date, or dues of 0). */
  bill(group, members, now) {
    const months = GroupDues.monthsDue(group?.duesDueAt, now);
    const each = GroupResources.duesOf(group, members);
    return months > 0 && each > 0 ? { months, each, total: months * each } : null;
  },

  /** A first bill date one month on, for a group whose dues have not started. */
  start(now) { return Calendar.add(Number(now) || 0, 'month', 1); },
};

/** The Magical Group Generation Tables · p.66. Dice are injected: `roll(sides)` → 1..sides. */
export const GroupGenerator = {
  PAGE: 'MitS p.66',

  /** 2D6 → how many members (formula + range as printed). */
  SIZE: [
    { max: 3,  dice: [1, 3], plus: 1,  mult: 1, text: '2-4 (1D3+1)' },
    { max: 5,  dice: [1, 6], plus: 1,  mult: 1, text: '2-7 (1D6+1)' },
    { max: 8,  dice: [1, 6], plus: 7,  mult: 1, text: '8-13 (1D6+7)' },
    { max: 11, dice: [2, 6], plus: 10, mult: 1, text: '12-22 (2D6+10)' },
    { max: 12, dice: [2, 6], plus: 0,  mult: 5, text: '10-60 (2D6×5)' },
  ],

  sizeRow(r) { return GroupGenerator.SIZE.find(s => int(r) <= s.max) ?? GroupGenerator.SIZE[4]; },
  rollSize(r, roll) {
    const s = GroupGenerator.sizeRow(r);
    const sum = Array.from({ length: s.dice[0] }, () => roll(s.dice[1])).reduce((a, b) => a + b, 0);
    return (sum + s.plus) * s.mult;
  },

  RESTRICTIONS: [
    { key: 'biological', label: 'Biological limitation', hint: 'A member must be a specific race or gender.' },
    { key: 'moral',      label: 'Religious/moral limitation', hint: 'A member must subscribe to a specific religion or moral code (political activist groups included).' },
    { key: 'tradition',  label: 'Magical tradition', hint: 'Limited to a specific tradition, broad (hermetic) or narrow (Snake shaman only).' },
    { key: 'social',     label: 'Social limitation', hint: 'Members keep a specific lifestyle — a culture, or working for a given corp.' },
  ],

  /** 2D6 → restriction keys: 2 none; 3-4 biological; 5-6 religious/moral; 7-8 tradition; 9-10 social; 11-12 two (GM's choice — two drawn at random). */
  restrictions(r, roll) {
    const n = int(r);
    if (n <= 2) return [];
    if (n <= 4) return ['biological'];
    if (n <= 6) return ['moral'];
    if (n <= 8) return ['tradition'];
    if (n <= 10) return ['social'];
    const keys = GroupGenerator.RESTRICTIONS.map(k => k.key);
    const first = keys.splice(roll(keys.length) - 1, 1)[0];
    return [first, keys[roll(keys.length) - 1]];
  },

  /** The Strictures Table: highest D6 that gives the group the stricture, per type (6 = "Always"). */
  STRICTURES: {
    attendance: { initiatory: 2, dedicated: 4, conspiratorial: 3 },
    belief:     { initiatory: 1, dedicated: 6, conspiratorial: 5 },
    deed:       { initiatory: 3, dedicated: 4, conspiratorial: 4 },
    membership: { initiatory: 2, dedicated: 5, conspiratorial: 4 },
    ritual:     { initiatory: 3, dedicated: 5, conspiratorial: 5 },
    fraternity: { initiatory: 4, dedicated: 4, conspiratorial: 5 },
    geas:       { initiatory: 5, dedicated: 3, conspiratorial: 3 },
    limited:    { initiatory: 1, dedicated: 5, conspiratorial: 2 },
    link:       { initiatory: 2, dedicated: 5, conspiratorial: 5 },
    oath:       { initiatory: 2, dedicated: 5, conspiratorial: 6 },
    obedience:  { initiatory: 1, dedicated: 4, conspiratorial: 5 },
    sacrifice:  { initiatory: 5, dedicated: 4, conspiratorial: 4 },
    secrecy:    { initiatory: 2, dedicated: 3, conspiratorial: 5 },
  },

  /** Does a D6 give the group this stricture? "Always" (6) always does. */
  has(key, type, d6) {
    const max = GroupGenerator.STRICTURES[key]?.[type] ?? 0;
    return max >= 6 || (int(d6) >= 1 && int(d6) <= max);
  },

  /**
   * The strictures of a randomly made group of `type`: D6 for the most there can be, that many drawn at random
   * (an "Always" stricture is drawn first, and counts), then a D6 each against the table.
   */
  rollStrictures(type, roll) {
    const table = GroupGenerator.STRICTURES;
    const always = Object.keys(table).filter(k => (table[k][type] ?? 0) >= 6);
    const pool = Object.keys(table).filter(k => !always.includes(k));
    const slots = Math.max(roll(6), always.length);
    const drawn = [];
    while (always.length + drawn.length < slots && pool.length) drawn.push(pool.splice(roll(pool.length) - 1, 1)[0]);
    const kept = drawn.filter(k => GroupGenerator.has(k, type, roll(6)));
    return { max: slots, strictures: [...always, ...kept], drawn: [...always, ...drawn] };
  },

  /** A whole group at random (the GM only chooses the type): size, restrictions, strictures, resources and patron. */
  generate(type, roll2d6, roll) {
    const t = ['initiatory', 'dedicated', 'conspiratorial'].includes(type) ? type : 'initiatory';
    const sizeRoll = roll2d6(), restrictRoll = roll2d6(), resourceRoll = roll2d6();
    const level = GroupResources.levelFor(resourceRoll);
    const patronRoll = GroupResources.patronMax(level) ? roll(6) : 0;
    const s = GroupGenerator.rollStrictures(t, roll);
    return {
      type: t,
      size: GroupGenerator.rollSize(sizeRoll, roll),
      sizeRoll, sizeText: GroupGenerator.sizeRow(sizeRoll).text,
      restrictRoll, restrictions: GroupGenerator.restrictions(restrictRoll, roll),
      strictures: s.strictures, maxStrictures: s.max,
      resourceRoll, level, patronRoll, patron: GroupResources.hasPatron(level, patronRoll),
    };
  },

  /** The notes a generated group carries: what was rolled, so the GM can overrule it. */
  notes(g) {
    const names = g.restrictions.map(k => GroupGenerator.RESTRICTIONS.find(r => r.key === k)?.label).filter(Boolean);
    return `Rolled (MitS p.66): size ${g.sizeText} → ${g.size}; restrictions: ${names.join(' and ') || 'none'}; `
      + `resources ${GroupResources.label(g.level)}${GroupResources.patronMax(g.level) ? `, patron D6 ${g.patronRoll} (${g.patron ? 'yes' : 'none'})` : ''}.`;
  },
};
