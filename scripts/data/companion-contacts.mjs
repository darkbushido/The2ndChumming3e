/**
 * The Shadowrun Companion's contact and enemy rules · *SRComp pp.59-72* (TODO 431). Pure — no Foundry.
 *
 * Citation form: **`SRComp p.NN`** (book code `comp`; the PDF has no text layer, PDF page = printed page + 1).
 * Everything below is paraphrased from the printed pages, read from page images 2026-12-17.
 *
 * **What the book says**
 *  - p.60, Contact Upkeep: a yearly cost by Level — Level 1 500¥, Level 2 3,000¥, Level 3 7,000¥. Upkeep is two parts:
 *    roleplaying (the GM judges it) and the nuyen, paid over a game year as drinks, dinners, favours or a credstick; the
 *    GM values favours (the example halves a Level 2's cost because the runner dates the contact's sister). A contact's
 *    Level DROPS if the yearly cost is not spent or the GM finds the roleplaying neglected; a Level 2 or 3 that dropped
 *    can be won back by the Karma rule. A Level 1 that is not maintained: the GM picks any or all of — the runner never
 *    hears from it again (and loses its Friends of a Friend), it becomes the runner's enemy, or the runner earns the
 *    Bad Reputation Flaw. A runner who loses ALL contacts this way gets the Hung Out to Dry and Bad Reputation Flaws, and
 *    every enemy's Priority rises by 1.
 *  - p.60, Improving Contact Levels: usually through roleplaying; optionally by spending Karma equal to **twice the NEW
 *    Level** (Level 1→2 costs 4, 2→3 costs 6), one Level at a time, **with the GM's approval** (a Level 3 needs a close
 *    friendship the story supports).
 *  - pp.62-63, Friends of a Friend: every contact starts with a Level 1, 2 and 3 FOF; **fixers and Mr. Johnsons know two
 *    at each Level**. Table (TN modifier / cost-time multiplier / Wrong Party modifier): Level 1 +6, ×3, −2; Level 2 +4, ×2,
 *    −1; Level 3 +2, "see text" (the GM may reduce or waive the fee, and sets the time), 0; **each FOF after the first** +2,
 *    "see text", −2; "asking around" —, —, −3. Dice bonuses from the primary contact's Level apply to FOF meetings too.
 *    Fee = the usual contact fee (SR3 p.254) × the multiplier; the waiting time (p.63) is the item's Availability (SR3
 *    p.272) × the multiplier (2D6 days when there is no Availability), cut by 1 day per Etiquette success or per extra
 *    10% of the fee paid.
 *  - p.63, The Walls Have Ears: every time a contact or FOF is used, the GM rolls a Wrong Party Test — **one die per
 *    person involved** (characters, FOFs and the contacts who introduced them), base TN **6** (the GM may raise it for
 *    careful targets or lower it for careless runners), plus the FOF Wrong Party modifiers. **Successes are cumulative
 *    across one line of inquiry**; the Wrong Party Table gives the consequence (1-4, 5-8, 9-12, 13+).
 *  - p.64: a club or organisation contact reaches **ceil(2D6 / 2)** people before a knowledgeable FOF.
 *  - p.65, International contacts: ceil(2D6 / 2) people likewise; the International Contacts Table's modifiers go on
 *    the FOF Etiquette Test; every extra 10% of the total fee paid lowers the TN by 1 (minimum 2). Shadowland is a
 *    Level 2 contact (never improved), searched with Etiquette (Matrix) at **−2 TN**; 3D6 days by line command, 1D6 days
 *    by tortoise, 2D6 hours by cyberdeck, 2D6 hours for a registered knowbot (p.66).
 *  - p.67, Contact Knowledge: the GM rolls Etiquette or Intelligence for the contact against a TN from the Contact
 *    Knowledge Table (2 / 4 / 6 / 8-11 / 12-13 / 14+), **−2** in the contact's specialty, **−3** for a fixer or Mr. Johnson;
 *    the contact's Level does not change it. A failure means the contact does not know it (and may bluff).
 *  - pp.67-68, Spilling the Beans: optionally a Negotiation Success Contest of the runner against the contact, with the
 *    Contact Success Contest Table's modifiers (all cumulative, never below 2).
 *  - pp.68-72, Enemies: the GM sets an Enemy Rating from the runner's Resources; the rating buys Characteristic Points
 *    that the GM spreads over Power, Motivation and Knowledge (0-6 each). Ratings rise and fall in play.
 *
 * ⚠ **Book inconsistency, kept as printed:** p.63's worked example calls Tony "a Level 2 FOF" but applies −2 — the Level 1
 *   row — and p.62 gives him as Level 1. The TABLE is followed.
 * ⚠ **Warn, never refuse; offer, never apply.** Every number here is a suggestion the GM can overwrite; nothing drops a
 *   Level, charges Karma or rolls by itself.
 */
import { Calendar } from './calendar.mjs';

export const PAGE = 'SRComp pp.59-72';
const int = v => Math.trunc(Number(v) || 0);
const clampLevel = l => Math.min(3, Math.max(1, int(l) || 1));

/* ── Upkeep, dropping, raising · pp.60 ─────────────────────────────────────────────────────────────────────────── */

export const UPKEEP_TABLE = Object.freeze({ 1: 500, 2: 3000, 3: 7000 });

export const ContactUpkeep = {
  /** The yearly cost at a Level · p.60 (the Contact Upkeep Table). */
  cost(level) {
    return UPKEEP_TABLE[clampLevel(level)];
  },

  /** The year's cost: the GM's own figure when typed (the book lets the GM value favours), else the table. */
  due(sys) {
    const own = int(sys?.upkeepCost);
    return own > 0 ? own : ContactUpkeep.cost(sys?.level);
  },

  /** The game year a world time falls in (the world calendar, `Calendar`). */
  yearOf(worldTime) {
    return Calendar.toDate(worldTime).getUTCFullYear();
  },

  /**
   * Where a contact's upkeep stands · p.60. `year` of the record is the year `spent` counts; older than this year means
   * it is closed. A year with less than the cost spent — or a year skipped — is **lapsed**: the book's Level drop.
   * Tracking starts when a first payment is recorded (`upkeepYear` 0 = never tracked, never lapsed).
   */
  status(sys, worldTime) {
    const year = ContactUpkeep.yearOf(worldTime);
    const level = clampLevel(sys?.level);
    const due = ContactUpkeep.due(sys);
    const recYear = int(sys?.upkeepYear);
    const spentRaw = Math.max(0, int(sys?.upkeepSpent));
    const spent = recYear === year ? spentRaw : 0;
    let lapsedYears = 0;
    if (recYear > 0 && recYear < year) lapsedYears = (year - 1 - recYear) + (spentRaw < due ? 1 : 0);
    const remaining = Math.max(0, due - spent);
    const warnings = [];
    if (lapsedYears > 0) warnings.push(`${lapsedYears} year${lapsedYears === 1 ? '' : 's'} of upkeep ${lapsedYears === 1 ? 'was' : 'were'} not paid in full — the GM may drop this contact a Level (${PAGE.replace('pp.59-72', 'p.60')}).`);
    return { year, level, due, spent, remaining, paid: remaining === 0, tracked: recYear > 0 || spentRaw > 0, lapsedYears, warnings };
  },

  /**
   * The update for paying `amount` toward this year's upkeep (a payment, or the value of a favour). A new year starts a
   * fresh tally; the log keeps every entry. Returns the `system.*` delta.
   */
  pay(sys, amount, worldTime, note = '') {
    const year = ContactUpkeep.yearOf(worldTime);
    const a = Math.max(0, int(amount));
    const carry = int(sys?.upkeepYear) === year ? Math.max(0, int(sys?.upkeepSpent)) : 0;
    const log = Array.isArray(sys?.upkeepLog) ? sys.upkeepLog.map(e => ({ ...e })) : [];
    log.push({ when: int(worldTime), year, amount: a, note: String(note ?? '') });
    return { 'system.upkeepYear': year, 'system.upkeepSpent': carry + a, 'system.upkeepLog': log };
  },

  /** The Level a dropped contact falls to · p.60. A Level 1 contact does not drop — it is lost (`lost`). */
  drop(level) {
    const l = clampLevel(level);
    return l > 1 ? { level: l - 1, lost: false } : { level: 1, lost: true };
  },

  /** What the book offers the GM when a Level 1 contact is lost · p.60 — any one or all three. */
  LOST_OPTIONS: Object.freeze([
    'The runner never hears from the contact again, and cannot use it or its contacts for information (Friends of a Friend).',
    'The contact becomes the runner\'s enemy (see Enemies, SRComp p.68).',
    'The runner earns the Bad Reputation Flaw (SRComp p.25).',
  ]),

  /** Losing every contact · p.60: Hung Out to Dry and Bad Reputation, and every enemy's Priority +1. */
  ALL_LOST: 'A runner who loses ALL contacts to neglect receives the Hung Out to Dry and Bad Reputation Flaws (SRComp pp.27, 25), and the Priority of every enemy rises by 1 (SRComp p.60).',
};

export const ContactRaise = {
  /** Karma to raise a contact from `level` to the next: twice the NEW level · p.60. Null at Level 3 (the top). */
  cost(level) {
    const l = clampLevel(level);
    return l >= 3 ? null : 2 * (l + 1);
  },

  /**
   * A raise, assessed. One Level only (the book: "not more than 1 level"); the GM approves every one, and a Level 3
   * wants a close friendship the story shows. `karma` is the runner's Good Karma. Never refuses — it reports.
   */
  assess({ level, karma = 0 } = {}) {
    const from = clampLevel(level);
    const cost = ContactRaise.cost(from);
    if (cost == null) return { ok: false, from, to: null, cost: null, short: false, warnings: ['Level 3 is the highest a contact goes (SRComp p.60).'] };
    const to = from + 1;
    const short = int(karma) < cost;
    const warnings = [];
    if (short) warnings.push(`That costs ${cost} Karma and only ${Math.max(0, int(karma))} is available — the GM's call.`);
    if (to === 3) warnings.push('A Level 3 contact is a friend for life: it should rest on a close, friendly relationship, not an occasional meeting (SRComp p.60).');
    return { ok: true, from, to, cost, short, needsGmApproval: true, warnings };
  },
};

/* ── Friends of a Friend · pp.62-63 ────────────────────────────────────────────────────────────────────────────── */

export const FOF_TABLE = Object.freeze({
  1: Object.freeze({ tn: 6, multiplier: 3,    wrongParty: -2 }),
  2: Object.freeze({ tn: 4, multiplier: 2,    wrongParty: -1 }),
  3: Object.freeze({ tn: 2, multiplier: null, wrongParty: 0 }),   // multiplier: "see text" — the GM
});
export const FOF_AFTER_FIRST = Object.freeze({ tn: 2, wrongParty: -2 });
export const ASKING_AROUND_WRONG_PARTY = -3;

export const FriendsOfAFriend = {
  /** True for a fixer or a Mr. Johnson (by archetype/name) — they know two contacts per Level · p.62. */
  isFixerOrJohnson(text) {
    return /\b(fixer|johnson)\b/i.test(String(text ?? ''));
  },

  /** FOFs known at each of Levels 1-3: one, or two for a fixer or Mr. Johnson · p.62 (and "at least six" for a fixer, p.65). */
  perLevel(archetype) {
    return FriendsOfAFriend.isFixerOrJohnson(archetype) ? 2 : 1;
  },

  /** All the FOFs a contact knows: 3, or 6 for a fixer or Mr. Johnson. */
  total(archetype) {
    return 3 * FriendsOfAFriend.perLevel(archetype);
  },

  /** One FOF's row of the table, or null. */
  row(level) {
    return FOF_TABLE[clampLevel(level)];
  },

  /**
   * Reaching someone through `levels` (the FOF Levels in order, first the contact's own FOF, then that FOF's FOF…) · p.62-63.
   * `tn` and `wrongParty` add up, the second FOF onward each adding the "after the first" row too. `multiplier` is the
   * product of the numeric ones; `gmDecides` is set when a Level 3 FOF is in the chain (the book leaves its multiplier to
   * the GM — it may be reduced or waived), and the GM may raise it for a long chain.
   */
  chain(levels, { askingAround = false } = {}) {
    const list = (levels ?? []).map(l => int(l)).filter(l => l >= 1).map(clampLevel);
    let tn = 0, wp = 0, multiplier = 1, gmDecides = false;
    list.forEach((l, i) => {
      const r = FriendsOfAFriend.row(l);
      tn += r.tn; wp += r.wrongParty;
      if (r.multiplier == null) gmDecides = true; else multiplier *= r.multiplier;
      if (i > 0) { tn += FOF_AFTER_FIRST.tn; wp += FOF_AFTER_FIRST.wrongParty; gmDecides = true; }
    });
    if (askingAround) wp += ASKING_AROUND_WRONG_PARTY;
    return { count: list.length, levels: list, tn, wrongParty: wp, multiplier: list.length ? multiplier : 1, gmDecides };
  },

  /** The FOF's fee: the contact fee times the multiplier, rounded to the nearest nuyen; null when the GM decides or no fee. */
  fee(baseFee, chain) {
    if (baseFee == null || !chain?.count || chain.gmDecides) return null;
    return Math.round(Number(baseFee) * chain.multiplier);
  },

  /** Days cut from the FOF's waiting period · p.63: one per Etiquette success, or per extra 10% of the fee paid. */
  daysSaved(successesSpent, extraTenths) {
    return Math.max(0, int(successesSpent)) + Math.max(0, int(extraTenths));
  },

  /** People reached before a knowledgeable FOF in a club, organisation or abroad · p.64-65: ceil(2D6 / 2). */
  peopleToReach(twoD6) {
    return Math.max(1, Math.ceil(int(twoD6) / 2));
  },
};

/* ── The Walls Have Ears · pp.63-64 ────────────────────────────────────────────────────────────────────────────── */

export const WRONG_PARTY_BASE_TN = 6;

export const WRONG_PARTY_TABLE = Object.freeze([
  { low: 1,  high: 4,    summary: 'Word is out that you or your team is on a job: enemies listen for something to use, other runners watch for a chance to horn in, corporate flunkies at every level ask their contacts to pinpoint your target.' },
  { low: 5,  high: 8,    summary: 'Somebody used the wrong words to the wrong people: the street knows what you are up to. Competition, enemies and every potential target have a theory, but not the particulars. Work fast and you stay ahead.' },
  { low: 9,  high: 12,   summary: 'Inevitable: an outside party jeopardises the run. Your competition works on screwing it up the most dramatic way; your target is almost sure you are coming. You knew this would happen and have a plan covering the bases.' },
  { low: 13, high: null, summary: 'A disinformation campaign of epic proportions: only the colour of your underwear is not on the streets. You face the best your target, enemies and competition have; hope Plan B gets you out with minimal bloodshed.' },
]);

export const WrongParty = {
  /** One die per person involved — characters, FOFs and the contacts who introduced them · p.63. */
  dice(people) {
    return Math.max(1, int(people));
  },

  /**
   * People in an inquiry: the runners asking, the contact, each FOF in the chain (an introducing contact counts as one
   * of those), and anyone else the GM adds · p.63-64. `runners` counts the characters at the table.
   */
  people({ runners = 1, contact = true, fofs = 0, extra = 0 } = {}) {
    return Math.max(1, int(runners)) + (contact ? 1 : 0) + Math.max(0, int(fofs)) + Math.max(0, int(extra));
  },

  /** The TN: base 6 (GM-adjustable) plus the FOF Wrong Party modifiers (negative), never below 2 · p.63. */
  targetNumber({ base = WRONG_PARTY_BASE_TN, fofModifier = 0, other = 0 } = {}) {
    return Math.max(2, (int(base) || WRONG_PARTY_BASE_TN) + int(fofModifier) + int(other));
  },

  /** The Wrong Party Table row for the CUMULATIVE successes of one line of inquiry · p.64, or null for none. */
  consequence(cumulative) {
    const s = int(cumulative);
    if (s < 1) return null;
    return WRONG_PARTY_TABLE.find(r => s >= r.low && (r.high == null || s <= r.high)) ?? null;
  },
};

/* ── What a contact knows · p.67 ───────────────────────────────────────────────────────────────────────────────── */

export const KNOWLEDGE_TABLE = Object.freeze([
  { key: 'general',  tn: 2,  label: 'General information' },
  { key: 'details',  tn: 4,  label: 'More details' },
  { key: 'more',     tn: 6,  label: 'Even more details' },
  { key: 'specific', tn: 8,  label: 'Specific names, places and really cool things (8-11)' },
  { key: 'notyet',   tn: 12, label: 'Information not yet on the streets (12-13)' },
  { key: 'beyond',   tn: 14, label: 'Information beyond the realm of the streets (14+)' },
]);

export const ContactKnowledge = {
  /** The contact's TN: the row's, −2 in its specialty, −3 for a fixer or Mr. Johnson; the contact's Level changes nothing · p.67. */
  targetNumber(key, { specialty = false, fixerOrJohnson = false } = {}) {
    const row = KNOWLEDGE_TABLE.find(r => r.key === key);
    if (!row) return null;
    return Math.max(2, row.tn - (specialty ? 2 : 0) - (fixerOrJohnson ? 3 : 0));
  },

  /** The table with this contact's modifiers applied, as `[{ label, tn }]`, for a card. */
  rows(opts = {}) {
    return KNOWLEDGE_TABLE.map(r => ({ key: r.key, label: r.label, tn: ContactKnowledge.targetNumber(r.key, opts) }));
  },
};

/* ── Spilling the Beans · pp.67-68 ─────────────────────────────────────────────────────────────────────────────── */

/** The Contact Success Contest Table's fixed rows: key → modifier. All are cumulative · p.68. */
export const CONTEST_ROWS = Object.freeze({
  essenceBelow1: { mod: -2, label: 'Runner\'s Essence below 1' },
  suspicious:    { mod: -2, label: 'Contact is suspicious' },
  beneficial:    { mod: +2, label: 'Planned actions beneficial to the contact' },
  pleasurable:   { mod: +1, label: 'Planned actions pleasurable to the contact' },
  annoying:      { mod: -1, label: 'Planned actions annoying to the contact' },
  harmful:       { mod: -2, label: 'Planned actions harmful to the contact' },
  disastrous:    { mod: -3, label: 'Planned actions disastrous to the contact' },
  owedToRunner:  { mod: +1, label: 'Contact owes the runner a debt' },
  owedByRunner:  { mod: -1, label: 'Runner owes the contact a debt' },
  hostile:       { mod: -3, label: 'Contact is hostile' },
  enemy:         { mod: -4, label: 'Contact is an enemy (secret or known)' },
  cultureMild:   { mod: -1, label: 'Mild cultural differences (UCAS to CAS)' },
  cultureModerate: { mod: -2, label: 'Moderate cultural differences (UCAS to NAN)' },
  cultureDramatic: { mod: -3, label: 'Dramatic cultural differences (UCAS to Japan)' },
  cultureExtreme:  { mod: -4, label: 'Extreme cultural differences (UCAS to insect spirit or AI)' },
});

export const ContactContest = {
  /**
   * The modifier on the contact's side of the contest · pp.67-68: the chosen rows, the contact's Level (L1 0, L2 +1, L3 +2),
   * −1 per Level between an FOF and the primary contact, −1 per point of Language Rating below 5, +1 per 10% paid above the
   * normal fee, and a runner's Essence (below 1: −2; below 0: Essence − 2 with the fraction dropped; in an interrogation a negative Essence instead helps by its absolute value + 2). The p.68 note's rounding is read as dropping the fraction.
   * Racism is the GM's own number (`racism`). The TN is never below 2.
   */
  modifier({ keys = [], level = 1, fofLevelsBelow = 0, language = null, extraFeeTenths = 0, essence = null, interrogation = false, racism = 0 } = {}) {
    const parts = [];
    for (const k of keys) { const r = CONTEST_ROWS[k]; if (r) parts.push({ label: r.label, mod: r.mod }); }
    const l = clampLevel(level);
    if (l > 1) parts.push({ label: `Level ${l} contact`, mod: l - 1 });
    if (int(fofLevelsBelow) > 0) parts.push({ label: 'FOF levels below the primary contact', mod: -int(fofLevelsBelow) });
    if (language != null && int(language) < 5) parts.push({ label: 'Language barrier', mod: -(5 - int(language)) });
    if (int(extraFeeTenths) > 0) parts.push({ label: 'Nuyen above the normal fee', mod: int(extraFeeTenths) });
    if (essence != null && Number.isFinite(Number(essence))) {
      const e = Number(essence);
      if (e < 0) {
        // Below 0 (cybermancy): essence − 2, the fraction dropped; in an interrogation it helps the runner by |essence| + 2.
        const mod = interrogation ? Math.trunc(Math.abs(e) + 2) : Math.trunc(e - 2);
        parts.push({ label: interrogation ? 'Negative Essence in an interrogation' : 'Essence below 0', mod });
      } else if (e < 1) parts.push({ label: CONTEST_ROWS.essenceBelow1.label, mod: CONTEST_ROWS.essenceBelow1.mod });
    }
    if (int(racism) !== 0) parts.push({ label: 'Racist attitudes (GM)', mod: int(racism) });
    return { total: parts.reduce((s, p) => s + p.mod, 0), parts };
  },

  /** The contact's TN for the contest: the base plus the modifier, never below 2 · p.68. */
  targetNumber(base, modifier) {
    return Math.max(2, int(base) + int(modifier));
  },
};

/* ── International contacts and Shadowland · pp.65-66 ──────────────────────────────────────────────────────────── */

export const INTERNATIONAL_ROWS = Object.freeze({
  internationalGroup: { mod: -2, label: 'Contact belongs to an international group' },
  outOfFavor:         { mod: +2, label: 'Contact is out of favor with the locals' },
  customs:            { mod: -2, label: 'Contact is a customs agent or border patrol' },
  lawEnforcement:     { mod: -1, label: 'Contact is in law enforcement' },
  mainFixer:          { mod: -1, label: 'The main contact is a fixer' },
  travel2weeks:       { mod: -1, label: 'More than 2 weeks to arrange travel' },
  travel2months:      { mod: -2, label: 'More than 2 months to arrange travel' },
  travel1year:        { mod: -3, label: 'More than 1 year to arrange travel' },
  travel72h:          { mod: +1, label: 'Less than 72 hours to arrange travel' },
  travel24h:          { mod: +2, label: 'Less than 24 hours to arrange travel' },
  travel6h:           { mod: +4, label: 'Less than 6 hours to arrange travel' },
  smuggleA:           { mod: +1, label: 'Smuggling Class A (paralegal) equipment' },
  smuggleB:           { mod: +3, label: 'Smuggling Class B (security) equipment' },
  smuggleC:           { mod: +5, label: 'Smuggling Class C (military) equipment' },
});

export const InternationalContacts = {
  /** The International Contacts Table's modifier on the FOF's Etiquette Test · p.65; the enemies' ratings add (`enemyRatings`). */
  modifier({ keys = [], enemyRatings = [], racism = 0 } = {}) {
    const parts = [];
    for (const k of keys) { const r = INTERNATIONAL_ROWS[k]; if (r) parts.push({ label: r.label, mod: r.mod }); }
    const e = (enemyRatings ?? []).reduce((s, r) => s + Math.max(0, int(r)), 0);
    if (e) parts.push({ label: 'The runner has enemies looking for them (their Ratings)', mod: e });
    if (int(racism)) parts.push({ label: 'Racism of the FOF (GM)', mod: int(racism) });
    return { total: parts.reduce((s, p) => s + p.mod, 0), parts };
  },

  /** Paying extra · p.65: each additional 10% of the total fee lowers the TN by 1, to a minimum of 2. */
  tnWithExtraFee(tn, extraTenths) {
    return Math.max(2, int(tn) - Math.max(0, int(extraTenths)));
  },
};

export const SHADOWLAND = Object.freeze({
  level: 2,
  canImprove: false,
  matrixTnModifier: -2,
  searchTime: Object.freeze({ lineCommand: '3D6 days', tortoise: '1D6 days', cyberdeck: '2D6 hours', knobot: '2D6 hours' }),
  page: 'SRComp pp.65-66',
});

/* ── Enemies · pp.68-72 ────────────────────────────────────────────────────────────────────────────────────────── */

/** The Enemy Rating Table · p.69: starting resources (Standard Priority / Point-Based) → Rating → Characteristic Points. */
export const ENEMY_TABLE = Object.freeze([
  { rating: 0, priority: 'E', resources: 5000,    points: 0 },
  { rating: 1, priority: 'D', resources: 20000,   points: 4 },
  { rating: 2, priority: 'C', resources: 90000,   points: 6 },
  { rating: 3, priority: 'B', resources: 200000,  points: 8 },
  { rating: 4, priority: 'A', resources: 400000,  points: 11 },
  { rating: 5, priority: '',  resources: 650000,  points: 14 },
  { rating: 6, priority: '',  resources: 1000000, points: 17 },
]);

export const ENEMY_MEANING = Object.freeze({
  0: 'A clean slate — nobody in particular is after you.',
  1: 'A personal grudge: a ganger you humiliated.',
  2: 'You butted heads with their friends too.',
  3: 'Gangers with new toys from their corporate friends.',
  4: 'Bounty hunters sent by a corporation.',
  5: 'A corporation wants its property back and will not be gentle.',
  6: 'Someone powerful whose loved one or project you ruined.',
});

export const ENEMY_CHARACTERISTICS = Object.freeze({
  power:      { label: 'Power',      low: 'little means to hurt (1-2)', mid: 'could have you hurt or hire it done (3-4)', high: 'any way it pleases (5-6)' },
  motivation: { label: 'Motivation', low: 'teach you a lesson (1-2)',   mid: 'beat you to within a centimetre of your life (3-4)', high: 'cross continents for revenge (5-6)' },
  knowledge:  { label: 'Knowledge',  low: 'no idea where you are (1-2)', mid: 'knows your city, waits for a move (3-4)', high: 'round-the-clock surveillance (5-6)' },
});

export const Enemies = {
  /** The Enemy Rating a character's Resources earn · p.69: by Priority letter, else by the nuyen amount (highest row reached). */
  ratingFor({ priority = '', resources = null } = {}) {
    const p = String(priority ?? '').trim().toUpperCase();
    if (p) { const r = ENEMY_TABLE.find(x => x.priority === p); if (r) return r.rating; }
    if (resources == null) return null;
    const n = Number(resources) || 0;
    let best = 0;
    for (const r of ENEMY_TABLE) if (n >= r.resources) best = r.rating;
    return best;
  },

  /** Characteristic Points a Rating buys · p.69 (0-6). */
  points(rating) {
    const r = ENEMY_TABLE.find(x => x.rating === Math.min(6, Math.max(0, int(rating))));
    return r.points;
  },

  /**
   * An enemy's three characteristics against the points its Rating buys · p.69. Each is 0-6. Over the points or an
   * out-of-range value is a note, never a block — the GM may adjust ratings freely (p.70).
   */
  check({ rating = 0, power = 0, motivation = 0, knowledge = 0 } = {}) {
    const pts = Enemies.points(rating);
    const used = [power, motivation, knowledge].reduce((s, v) => s + Math.max(0, int(v)), 0);
    const warnings = [];
    if (used > pts) warnings.push(`Power + Motivation + Knowledge is ${used}, but Rating ${int(rating)} buys ${pts} Characteristic Points (SRComp p.69).`);
    if (used < pts) warnings.push(`${pts - used} Characteristic Point${pts - used === 1 ? '' : 's'} unspent (SRComp p.69).`);
    for (const [k, v] of [['Power', power], ['Motivation', motivation], ['Knowledge', knowledge]]) {
      if (int(v) < 0 || int(v) > 6) warnings.push(`${k} runs 0-6 (SRComp p.69).`);
    }
    return { points: pts, used, left: pts - used, warnings };
  },

  /** How a characteristic reads · p.69-70 (0 = idle, 1-2 low, 3-4 moderate, 5-6 high). */
  band(value) {
    const v = int(value);
    return v <= 0 ? 'none' : v <= 2 ? 'low' : v <= 4 ? 'mid' : 'high';
  },

  /** The standing line for a sheet: "Rating 2 — Power 1 · Motivation 4 · Knowledge 1". */
  summary(e) {
    return `Rating ${int(e?.rating)} — Power ${int(e?.power)} · Motivation ${int(e?.motivation)} · Knowledge ${int(e?.knowledge)}`;
  },

  /** A lost contact's Priority rise · p.60: every enemy's Rating goes up by 1 (to 6). Returns the new list; the GM decides to apply it. */
  raiseAll(list) {
    return (list ?? []).map(e => ({ ...e, rating: Math.min(6, int(e.rating) + 1) }));
  },
};

/* ── The Legwork card's Companion extras · pp.62-67 ─────────────────────────────────────────────────────────────── */

export const LegworkCompanion = {
  /**
   * Everything the Companion adds to one Legwork test, from the dialog's choices. Pure; the dialog and the card both read it.
   * - `fofLevels` — the FOF chain (`[]` = the contact itself); `askingAround` — the contact's ear-to-the-ground (WP −3).
   * - `runners` + `extraPeople` — who is involved for the Wrong Party dice (with the contact and each FOF).
   * - `international` — the FOF is abroad: `intlKeys`, `enemyRatings`, `extraFeeTenths` apply to the test (p.65).
   * - `shadowland` — a Matrix search through Shadowland: −2 TN (p.66).
   * - `contestKeys`/… — the Spilling the Beans modifier for the CONTACT's contest, reported, never added to the runner's TN.
   * `tn` is the modifier to ADD to the runner's TN (FOF + international − extra fee, Shadowland); the caller adds it to the base.
   */
  plan({ fofLevels = [], askingAround = false, runners = 1, extraPeople = 0, hasContact = true, international = false,
         intlKeys = [], enemyRatings = [], extraFeeTenths = 0, shadowland = false, wrongPartyBase = WRONG_PARTY_BASE_TN,
         contest = null, archetype = '', specialty = false } = {}) {
    const chain = FriendsOfAFriend.chain(fofLevels, { askingAround });
    const intl = international ? InternationalContacts.modifier({ keys: intlKeys, enemyRatings }) : { total: 0, parts: [] };
    const tenths = international ? Math.max(0, int(extraFeeTenths)) : 0;
    const tnMod = chain.tn + intl.total - tenths + (shadowland ? SHADOWLAND.matrixTnModifier : 0);
    const people = WrongParty.people({ runners, contact: hasContact, fofs: chain.count, extra: extraPeople });
    const fixer = FriendsOfAFriend.isFixerOrJohnson(archetype);
    return {
      chain, intl, tenths, tnMod,
      people,
      wrongParty: { dice: WrongParty.dice(people), tn: WrongParty.targetNumber({ base: wrongPartyBase, fofModifier: chain.wrongParty }) },
      knowledge: ContactKnowledge.rows({ specialty, fixerOrJohnson: fixer }),
      contest: contest ? ContactContest.modifier(contest) : null,
      fixer,
    };
  },
};
