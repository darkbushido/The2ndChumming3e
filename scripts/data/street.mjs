/**
 * The street — getting caught, papers, permits, fencing, scanners, removal · *SR3 pp.237-239, 273-274* and
 * *M&M pp.45, 147* (TODO 374). Pure — no Foundry. Scope ruled by the maintainer 2026-12-12.
 *
 * ⚠ **Warn, never refuse; offer, never apply.** These functions return numbers and what the book says; nothing here
 * deducts a nuyen, arrests anyone or stops a purchase. The flows are in `scripts/SR3EStreet.js`.
 */
import { Legality } from './legality.mjs';

const num = n => (Number.isFinite(Number(n)) ? Number(n) : 0);
const whole = n => Math.max(0, Math.floor(num(n)));
const money = n => Math.round(num(n));

/* ── Getting caught · SR3 p.273-274 ─────────────────────────────────────────── */

export const OFFENCES = [
  { key: 'possession', label: 'Possession' },
  { key: 'transport',  label: 'Transport' },
  { key: 'threat',     label: 'Threat' },
  { key: 'use',        label: 'Use' },
  { key: 'intent',     label: 'Intent' },
];

/**
 * Local Fines and Punishment (Seattle) · p.274. Each cell is `[fine ¥, jail]` in the order of `OFFENCES`;
 * the categories L-Z print only Possession. `jail` is months (null = none printed).
 */
export const FINES = {
  A: { name: 'Small Blade',           cells: [[100], [500], [1000], [2000, 2], [5000, 6]] },
  B: { name: 'Large Blade',           cells: [[200], [800], [2000], [5000, 4], [10000, 8]] },
  C: { name: 'Blunt Weapon',          cells: [[150], [650], [1500], [3000, 3], [7000, 8]] },
  D: { name: 'Projectile',            cells: [[300], [1000], [2000], [3000, 4], [5000, 8]] },
  E: { name: 'Pistol',                cells: [[500], [1500], [5000], [10000, 12], [10000, 24]] },
  F: { name: 'Rifle',                 cells: [[1000], [3000], [8000], [8000, 18], [8000, 36]] },
  G: { name: 'Automatic Weapon',      cells: [[5000], [10000], [10000, 6], [10000, 24], [10000, 48]] },
  H: { name: 'Heavy Weapon',          cells: [[10000], [20000], [20000, 12], [20000, 48], [20000, 120]] },
  J: { name: 'Explosives',            cells: [[10000], [40000], [40000, 12], [40000, 48], [40000, 120]] },
  K: { name: 'Military Weapon',       cells: [[10000, 6], [10000, 12], [10000, 24], [10000, 96], [10000, 240]] },
  L: { name: 'Military Armor',        cells: [[1200]] },
  M: { name: 'Military Ammunition',   cells: [[3000]] },
  N: { name: 'Class A Cyberware',     cells: [[5000, 36]] },
  Q: { name: 'Class B Cyberware',     cells: [[15000]] },
  R: { name: 'Class C Cyberware',     cells: [[15000, 36]] },
  S: { name: 'Class D Matrix',        cells: [[8000, 24]] },
  T: { name: 'Class E Magic',         cells: [[10000, 12]] },
  U: { name: 'Class A Equipment',     cells: [[2000]] },
  V: { name: 'Class B Equipment',     cells: [[4000]] },
  W: { name: 'Class C Equipment',     cells: [[8000, 24]] },
  X: { name: 'Class A Controlled',    cells: [[500, 1]] },
  Y: { name: 'Class B Controlled',    cells: [[2000, 1]] },
  Z: { name: 'Class C Controlled',    cells: [], federal: true },
};

/** Months as the table prints them: "2 mths", "1 yr", "18 mths". */
export function jailText(months) {
  if (!months) return '';
  if (months % 12 === 0) return `${months / 12} yr${months === 12 ? '' : 's'}`;
  return `${months} mth${months === 1 ? '' : 's'}`;
}

export const Fines = {
  /** The category letter of a Legality Code: "8P-V" → "V", "(8-Force)P-T" → "T". '' when the code has none. */
  category(code) {
    if (Legality.classify(code).status !== 'restricted') return '';
    const m = /-\s*([A-Z])[A-Z]*\s*$/i.exec(String(code ?? '').trim().replace(/[–—]/g, '-'));
    const c = m?.[1]?.toUpperCase() ?? '';
    return FINES[c] ? c : '';
  },

  /**
   * The restriction level: the number before the category. `null` for a formula like "(8-Force)P-T" — the GM fills it.
   */
  level(code) {
    const m = /^\s*(\d+)\s*P?\s*-/i.exec(String(code ?? ''));
    return m ? Number(m[1]) : null;
  },

  /**
   * The officer's target number · p.273 — *"low enforcement … up to +3 … high enforcement … as much as −3, to a
   * minimum of 2"*. `area` is that signed modifier, clamped to ±3.
   */
  officerTN(level, area = 0) {
    const a = Math.max(-3, Math.min(3, Math.trunc(num(area))));
    return Math.max(2, whole(level) + a);
  },

  /** What the officer's successes mean · p.273. */
  outcome(successes) {
    const s = whole(successes);
    if (s === 0) return { key: 'nothing', text: 'The officer notices nothing wrong.' };
    if (s === 1) return { key: 'aware', text: 'The officer is aware, but will not try to arrest. A warning is possible.' };
    return { key: 'presses', text: 'The officer presses the issue: asks for a permit, or tries to arrest.' };
  },

  /** `{ fine, jail, text }` for a category and offence, or null when the table prints nothing there. */
  lookup(category, offence = 'possession') {
    const row = FINES[category];
    if (!row) return null;
    if (row.federal) return { fine: null, jail: null, text: 'A federal matter — the table prints no figure' };
    const i = Math.max(0, OFFENCES.findIndex(o => o.key === offence));
    const cell = row.cells[i];
    if (!cell) return null;
    const [fine, months] = cell;
    const jail = jailText(months);
    return { fine, jail: months ?? 0, text: `${fine.toLocaleString('en-US')}¥${jail ? ` / ${jail}` : ''}` };
  },
};

/* ── SINs, fake IDs · SR3 pp.238-239 ────────────────────────────────────────── */

export const SIN_STATUS = [
  { key: '',         label: 'Not recorded' },
  { key: 'real',     label: 'A real SIN' },
  { key: 'criminal', label: 'A criminal SIN' },
  { key: 'sinless',  label: 'SINless' },
];

/** The verification system a permit application with a fake ID must beat · p.274. */
export const PERMIT_VERIFY_RATING = 6;

export const Identity = {
  /** The rating of a forged credstick item: `system.rating`, else the "[4]" in its name. 0 when not one. */
  fakeRating(item) {
    if (!/forged\s+credstick|fake\s+(id|sin)/i.test(String(item?.name ?? ''))) return 0;
    const named = /\[\s*(\d+)\s*\]/.exec(String(item.name))?.[1];
    return whole(named ?? item.system?.rating);
  },

  /** The forged IDs an actor carries, best first: `[{ id, name, rating }]`. A stored one is in the stash. */
  fakeIds(items = []) {
    return [...items]
      .filter(i => i.flags?.The2ndChumming3e?.stored !== true)
      .map(i => ({ id: i.id, name: i.name, rating: Identity.fakeRating(i) }))
      .filter(i => i.rating > 0)
      .sort((a, b) => b.rating - a.rating);
  },

  /**
   * The Opposed Test's verdict · p.239 — *"The side achieving the most successes wins. If both sides achieve the
   * same number of successes, the verifying system instructs the operator to further 'interrogate'"*.
   */
  verify(stickHits, systemHits) {
    const net = whole(stickHits) - whole(systemHits);
    if (net > 0) return { key: 'accepted', net, text: 'The ID is accepted.' };
    if (net < 0) return { key: 'rejected', net, text: 'The system rejects the ID.' };
    return { key: 'interrogate', net: 0, text: 'A tie: the operator questions the bearer about the history. One wrong answer and the ID is rejected.' };
  },
};

/* ── Permits · SR3 pp.273-274 ───────────────────────────────────────────────── */

export const PERMIT_TYPES = [
  { key: 'possess',   label: 'Possess',                 share: 0.05 },
  { key: 'transport', label: 'Possess and transport',   share: 0.10 },
];

/** *"Apply a −2 modifier to the Availability of an item when a character possesses an appropriate permit."* p.274 */
export const PERMIT_AVAILABILITY_MOD = -2;

export const Permits = {
  PAGE: 'SR3 pp.273-274',

  /**
   * May this character apply? ⚠ A hint, not a gate — every `warnings` entry is stated and the GM decides.
   * @returns {{ available: boolean, warnings: string[] }} `available`: the code itself carries a P
   */
  eligibility(code, sin = '') {
    const k = Legality.classify(code);
    const warnings = [];
    if (k.status !== 'restricted') warnings.push(k.status === 'legal' ? 'This item is Legal — it needs no permit.' : 'No permit rule for this code — the GM decides.');
    else if (!k.permit) warnings.push(`Legality ${k.code} has no P: no permit is issued (p.273).`);
    if (sin === 'criminal') warnings.push('Permits are not available to criminal SINs (p.274).');
    if (sin === 'sinless') warnings.push('Permits are not available to the SINless (p.274) — only with a fake ID that beats Rating 6 verification.');
    if (sin === '') warnings.push('This character’s SIN is not recorded — a permit needs a valid one (p.273).');
    return { available: k.status === 'restricted' && k.permit, warnings };
  },

  /** The Etiquette target number · p.274 — Availability + 2. */
  testTN(availabilityTN) {
    return Math.max(2, whole(availabilityTN) + 2);
  },

  /** The fee · p.274. */
  price(cost, type = 'possess') {
    const share = PERMIT_TYPES.find(t => t.key === type)?.share ?? PERMIT_TYPES[0].share;
    return money(num(cost) * share);
  },

  /** The time · p.274 — the item's base time ÷ successes. null on no successes. */
  time(baseTime, successes) {
    const s = whole(successes);
    return s > 0 ? num(baseTime) / s : null;
  },

  /** The name a permit and an item are matched by: without a level "[4]", case and space blind. */
  key(name) {
    return String(name ?? '').replace(/\s*\[\d+\]\s*$/, '').trim().toLowerCase();
  },

  /** The permit on `permits` for this item name, or null. A `transport` one covers possession. */
  find(permits = [], name, type = 'possess') {
    const k = Permits.key(name);
    const mine = (permits ?? []).filter(p => Permits.key(p?.name) === k);
    if (type === 'transport') return mine.find(p => p.type === 'transport') ?? null;
    return mine.find(p => p.type === 'transport') ?? mine[0] ?? null;
  },

  /** The permit list with this one recorded — one row per item name, `transport` never downgraded. */
  add(permits = [], name, type = 'possess') {
    const k = Permits.key(name);
    const had = Permits.find(permits, name);
    const best = had?.type === 'transport' ? 'transport' : type;
    return [...(permits ?? []).filter(p => Permits.key(p?.name) !== k), { name: String(name).trim(), type: best }];
  },

  /** The Availability TN for a buyer holding a permit · p.274, floored at 2. */
  streetTN(availabilityTN, held) {
    return held ? Math.max(2, whole(availabilityTN) + PERMIT_AVAILABILITY_MOD) : whole(availabilityTN);
  },
};

/* ── Fencing · SR3 pp.237-238 ───────────────────────────────────────────────── */

export const FENCE_BASE_TN = 4;

/** The Finding a Fence Table · p.238. */
export const FENCE_MODS = [
  { key: 'contact',  label: 'Using a regular contact',                    mod: -1 },
  { key: 'standard', label: 'Disposing of standard gear',                 mod: -1 },
  { key: 'hitech',   label: 'Disposing of hi-tech or other important loot', mod: 1 },
  { key: 'hot',      label: 'Disposing of hot loot',                      mod: 3 },
  { key: 'police',   label: 'Being sought by the police',                 mod: 1 },
  { key: 'corp',     label: 'Being sought by a corp or organized crime',  mod: 2 },
  { key: 'magic',    label: 'Magical loot (foci, spell formulae and so on)', mod: 2 },
];

export const FENCE_PRICE = { base: 30, step: 5, floor: 10, ceiling: 50 };

export const Fencing = {
  PAGE: 'SR3 pp.237-238',

  targetNumber(keys = []) {
    const mod = FENCE_MODS.filter(m => keys.includes(m.key)).reduce((a, m) => a + m.mod, 0);
    return Math.max(2, FENCE_BASE_TN + mod);
  },

  /** A team rolls the average Etiquette (Street), rounded down, plus one die per member; alone, their own skill. */
  teamDice(skills = []) {
    const list = skills.map(whole);
    if (list.length <= 1) return list[0] ?? 0;
    return Math.floor(list.reduce((a, b) => a + b, 0) / list.length) + list.length;
  },

  /**
   * Split the successes · p.237. 10 days base, one off per success spent on time (minimum 1); the rest finance the
   * fence. Successes past the 9 that reach 1 day stay with the bankroll.
   */
  split(successes, onTime = 0) {
    const s = whole(successes);
    const time = Math.min(s, whole(onTime), 9);
    return { time, bank: s - time, days: 10 - time };
  },

  /** The most the fence brings · p.237 — 2D6 × 100,000¥, × the successes spent on the bankroll. */
  bankroll(twoD6, bankSuccesses) {
    return whole(twoD6) * 100000 * whole(bankSuccesses);
  },

  /** The price share in percent · p.238 — 30, ±5 per net success, never under 10 or over 50. `net` is the team's. */
  percent(net) {
    return Math.max(FENCE_PRICE.floor, Math.min(FENCE_PRICE.ceiling, FENCE_PRICE.base + Math.trunc(num(net)) * FENCE_PRICE.step));
  },

  /** What the fence pays for loot listed at `value` — capped by the bankroll when there is one. */
  offer(value, net, bankroll = null) {
    const full = money(num(value) * Fencing.percent(net) / 100);
    const cap = bankroll === null || bankroll === undefined ? full : Math.min(full, whole(bankroll));
    return { percent: Fencing.percent(net), full, price: cap, short: cap < full };
  },

  /** Loot value: list cost × quantity. */
  value(lines = []) {
    return lines.reduce((a, l) => a + money(num(l.cost) * Math.max(1, whole(l.quantity) || 1)), 0);
  },
};

/* ── Scanners · SR3 p.237 ───────────────────────────────────────────────────── */

export const SCANNER_PAGE = 'SR3 p.237';

export const Scanners = {
  /** A MAD rolls its Rating against the weapon's Concealability; **any** success sets it off. */
  weaponTN(concealability) {
    return Math.max(2, whole(concealability));
  },

  /**
   * A cyberware scanner: TN 3 for typical cyberware, 6 for alphaware. ⚠ The book gives nothing for beta or delta —
   * they open on the alphaware figure and say so.
   * @returns {{ tn: number, printed: boolean }}
   */
  cyberTN(grade) {
    const g = String(grade ?? '').toLowerCase().replace(/\bused\b/g, '').trim();
    if (/^beta/.test(g) || /^delta/.test(g)) return { tn: 6, printed: false };
    if (/^alpha/.test(g)) return { tn: 6, printed: true };
    return { tn: 3, printed: true };
  },

  /**
   * One scanner roll: `rating` dice against `tn`, a 6 rolling again and adding (the Rule of Six). `die` returns 1-6.
   * @returns {number} successes
   */
  roll(rating, tn, die) {
    let hits = 0;
    for (let i = 0; i < whole(rating); i++) {
      let r = die(), total = r;
      while (r === 6 && total < tn) { r = die(); total += r; }
      if (total >= tn) hits++;
    }
    return hits;
  },

  /**
   * What a sweep tests. `mad`: every carried weapon (rows of `Concealment.rows`), TN its Concealability; one with no
   * rating is listed with `tn: null`. `cyber`: every implant, TN by grade — internal ones included.
   */
  targets(type, rows = [], implants = []) {
    if (type === 'mad') {
      return rows.filter(r => r.kind === 'weapon')
        .map(r => ({ name: r.name, tn: r.conceal == null ? null : Scanners.weaponTN(r.conceal), printed: true }));
    }
    return implants.filter(i => i.type === 'cyberware' && i.flags?.The2ndChumming3e?.stored !== true)
      .map(i => ({ name: i.name, ...Scanners.cyberTN(i.system?.grade) }));
  },

  /** What a scanner's successes tell · p.237 — more name the implant's purpose and rating. */
  read(successes) {
    const s = whole(successes);
    if (s === 0) return 'Nothing detected.';
    return s === 1 ? 'Something is detected.' : `Detected — ${s} successes: its purpose and rating are clearer the more there are.`;
  },
};

/* ── Cyberware: removal and grades · M&M pp.45, 147 ─────────────────────────── */

export const BETA_NOTE = 'Betaware is not available to starting characters (M&M p.45); a starting character takes basic or alpha (SR3 p.61).';
export const DELTA_NOTE = 'Deltaware is not on the street, and not for starting characters (M&M p.45; SR3 p.61).';

/** The chargen note for a grade, or ''. ⚠ A note only — the system does not know who is new. */
export function gradeNote(grade) {
  const g = String(grade ?? '').toLowerCase();
  if (/\bbeta/.test(g)) return BETA_NOTE;
  if (/\bdelta/.test(g)) return DELTA_NOTE;
  return '';
}

/** A grade as the matching rule sees it: "Used" modifies a grade, it is not one. */
export const gradeKey = grade => {
  const g = String(grade ?? '').toLowerCase().replace(/\bused\b/g, '').trim();
  if (/^alpha/.test(g)) return 'alpha';
  if (/^beta/.test(g)) return 'beta';
  if (/^delta/.test(g)) return 'delta';
  return 'basic';
};

/** Loose smartlink elements — "the various elements of a smartlink system" (M&M p.45). Built into a limb they need not match. */
const SMARTLINK = /smart\s*(link|gun)/i;
const IN_LIMB = /\((internal|cyberlimb)\)/i;

/**
 * The warning for separately bought smartlink parts of different grades, or ''. `items` are the actor's own items —
 * the built-ins of a limb are not here, which is the book's exception.
 */
export function mismatchedParts(items = []) {
  const parts = [...items].filter(i => i.type === 'cyberware' && i.flags?.The2ndChumming3e?.stored !== true
    && SMARTLINK.test(i.name) && !IN_LIMB.test(i.name));
  if (parts.length < 2 || new Set(parts.map(p => gradeKey(p.system?.grade))).size < 2) return '';
  return `Smartlink parts of different grades (${parts.map(p => `${p.name}: ${p.system?.grade || 'Standard'}`).join(', ')}) — `
    + 'separately bought parts of one system must be the same grade (M&M p.45).';
}

export const Removal = {
  PAGE: 'M&M p.147',

  /** The salvage item a successful removal leaves in the stash — the implant, its Stress and its list price. */
  salvage(item, stress) {
    return {
      name: `Salvaged: ${item.name}`,
      type: 'gear',
      system: {
        quantity: 1,
        category: 'Salvaged cyberware',
        cost: money(item.system?.cost),
        legality: String(item.system?.legalCode ?? item.system?.legality ?? ''),
      },
      flags: { The2ndChumming3e: { stored: true, salvaged: { name: item.name, grade: item.system?.grade || 'Standard', stress: whole(stress) } } },
    };
  },
};
