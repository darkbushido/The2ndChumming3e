/**
 * Shock Glove and Shock Hand charges · TODO 239. Pure: no Foundry.
 *
 * Shadowrun, Third Edition (printed pages; PDF page = printed + 2):
 *   - **SR3 p.276** — the Shock Glove "can be discharged 8 times before requiring a 1-hour recharge". Its damage is (STR-1)M Stun,
 *     plus an extra 7S Stun the capacitors deliver on a hit (SR3 p.275; p.124 for shock weapons).
 *   - **Man & Machine p.42** — the Shock Hand (a cyberware weapon, 8S Stun) "must be recharged after 12 uses"; the book gives no recharge time.
 *
 * What a charge is (the most book-faithful reading, TODO 239): the capacitors discharge when a blow lands — "when triggered by impact" (SR3
 * p.275) — so a hit that delivers the shock is one use. A charged weapon delivers it. One out of charge delivers none: the glove's extra
 * 7S Stun is not posted (the fist's own (STR-1)M still is), and a Shock Hand says it is spent. Never a refusal: the GM can deliver it
 * anyway, edit the count, or refill it at any time. Spending is OFFERED on the card, never done to anyone.
 *
 * An item with no capacity (an ordinary baton, an item a GM never set) is not tracked and nothing here touches it.
 *
 * Fields on the melee item (`MeleeData`): `chargeMax` (0 = by name), `chargesLeft` (null = full), `rechargeAt` (world time, seconds,
 * when a started recharge is done; 0 = none), `rechargeMinutes` (0 = by name).
 */

export const PAGES = { glove: 'SR3 p.276', hand: 'M&M p.42', shock: 'SR3 p.124' };

/** What the books print, found by name. `recharge` is seconds; the Shock Hand's book gives none. */
export const KNOWN = [
  { re: /\bshock gloves?\b/i, max: 8, recharge: 3600, page: PAGES.glove, what: 'discharges' },
  { re: /\bshock hand\b/i, max: 12, recharge: 0, page: PAGES.hand, what: 'uses' },
];

/** The sentences that said "by hand" before the charges were counted (TODO 239): [shipped text, what it says now]. */
export const TEXT_FIXES = [
  ['By hand: counting discharges.', 'Charges: a charged glove delivers the extra and the card offers to spend one; a spent glove delivers none (the GM can deliver it anyway) and takes an hour to recharge.'],
  ['By hand: counting uses.', 'Charges: it holds 12 uses; the card offers to spend one on a hit and warns when it is spent.'],
  ['Eight discharges, then a 1-hour recharge (p.276) - not tracked.', 'Eight discharges, then a 1-hour recharge (p.276) - counted on the item (Charges): a hit that delivers the shock can spend one, and a spent glove delivers no extra.'],
];

const int = v => { const n = Math.trunc(Number(v)); return Number.isFinite(n) ? n : 0; };
const known = item => (item?.type === 'melee' ? KNOWN.find(k => k.re.test(String(item?.name ?? ''))) ?? null : null);

export const ShockCharges = {
  PAGES, KNOWN,

  /** The charges it holds when full: the item's own `chargeMax`, else the book's for a glove or hand, else 0 (not tracked). */
  capacity(item) {
    const own = int(item?.system?.chargeMax);
    return own > 0 ? own : (known(item)?.max ?? 0);
  },

  /** Is this item counted? */
  tracked(item) {
    return ShockCharges.capacity(item) > 0;
  },

  /** Seconds a recharge takes: the item's own minutes, else the book's (the glove's hour), else 0 = instant. */
  rechargeSeconds(item) {
    const own = int(item?.system?.rechargeMinutes);
    return own > 0 ? own * 60 : (known(item)?.recharge ?? 0);
  },

  /** Seconds left before a started recharge is done, at world time `now` (0 = none running). */
  remaining(item, now = 0) {
    const at = Number(item?.system?.rechargeAt) || 0;
    return at > int(now) ? Math.ceil(at - int(now)) : 0;
  },

  /** Is it on the charger? */
  recharging(item, now = 0) {
    return ShockCharges.remaining(item, now) > 0;
  },

  /**
   * The charges it has now: `null` when not tracked; 0 while it is recharging; the full capacity once a started recharge is done or
   * when nothing was ever spent; else what the item stores, kept within 0 and the capacity.
   */
  left(item, now = 0) {
    const max = ShockCharges.capacity(item);
    if (max <= 0) return null;
    if (ShockCharges.recharging(item, now)) return 0;
    if ((Number(item?.system?.rechargeAt) || 0) > 0) return max;   // the recharge finished
    const stored = item?.system?.chargesLeft;
    if (stored === null || stored === undefined || stored === '') return max;
    return Math.min(max, Math.max(0, int(stored)));
  },

  /** Everything a card or sheet shows: `{ tracked, max, left, empty, recharging, remaining, what, page, line }`. */
  state(item, now = 0) {
    const k = known(item);
    const max = ShockCharges.capacity(item);
    if (max <= 0) return { tracked: false, max: 0, left: null, empty: false, recharging: false, remaining: 0, what: 'charges', page: '', line: '' };
    const left = ShockCharges.left(item, now);
    const remaining = ShockCharges.remaining(item, now);
    const what = k?.what ?? 'charges';
    const page = k?.page ?? '';
    const line = remaining > 0
      ? `recharging — ${ShockCharges.duration(remaining)} to go (${page || 'GM'})`
      : left === 0 ? `out of charge — ${ShockCharges.rechargeSeconds(item) ? `a ${ShockCharges.duration(ShockCharges.rechargeSeconds(item))} recharge` : 'recharge it'}${page ? ` (${page})` : ''}`
      : `${left} of ${max} ${what} left`;
    return { tracked: true, max, left, empty: left === 0, recharging: remaining > 0, remaining, what, page, line };
  },

  /** "1 hour", "45 minutes", "20 seconds" — whole units, rounded up. */
  duration(seconds) {
    const s = Math.max(0, Math.ceil(Number(seconds) || 0));
    if (s >= 3600 && s % 3600 === 0) return `${s / 3600} hour${s === 3600 ? '' : 's'}`;
    if (s >= 60) return `${Math.ceil(s / 60)} minute${Math.ceil(s / 60) === 1 ? '' : 's'}`;
    return `${s} second${s === 1 ? '' : 's'}`;
  },

  /**
   * Does a hit with this weapon deliver its shock? `{ delivers, tracked, state, warning }`. An untracked weapon always does. A spent one
   * does not — and `warning` says why, for the card; the GM can override.
   */
  delivers(item, now = 0) {
    const state = ShockCharges.state(item, now);
    if (!state.tracked) return { delivers: true, tracked: false, state, warning: '' };
    if (state.empty) {
      return { delivers: false, tracked: true, state,
        warning: `${item?.name ?? 'The weapon'} is ${state.line} — by the book this hit delivers no shock; the GM decides.` };
    }
    return { delivers: true, tracked: true, state, warning: '' };
  },

  /**
   * The update that spends `n` charges (default 1): `{ left, update }` — never below 0, and a finished recharge is cleared first.
   * `update` is `{}` when the weapon is not tracked or already spent (nothing to take).
   */
  spend(item, now = 0, n = 1) {
    const left = ShockCharges.left(item, now);
    if (left === null || left <= 0) return { left: left ?? null, update: {} };
    const next = Math.max(0, left - Math.max(1, int(n)));
    return { left: next, update: { 'system.chargesLeft': next, 'system.rechargeAt': 0 } };
  },

  /**
   * Start recharging: a weapon with a printed time (the glove's hour) is empty until `now` + that time; one with none (the Shock Hand)
   * is full at once. `{ instant, until, update }`.
   */
  recharge(item, now = 0) {
    const secs = ShockCharges.rechargeSeconds(item);
    if (secs > 0) return { instant: false, until: int(now) + secs, update: { 'system.chargesLeft': 0, 'system.rechargeAt': int(now) + secs } };
    return { instant: true, until: int(now), update: { 'system.chargesLeft': null, 'system.rechargeAt': 0 } };
  },

  /** The GM's override: full now, whatever the clock says. */
  refill() {
    return { 'system.chargesLeft': null, 'system.rechargeAt': 0 };
  },

  /** The line under a hit on the melee card, or '' for a weapon not counted. `afterSpend` = the count if the offered charge is spent. */
  cardLine(item, now = 0) {
    const s = ShockCharges.state(item, now);
    if (!s.tracked) return '';
    if (s.empty) return `⚡ ${item?.name ?? 'Weapon'}: ${s.line}.`;
    return `⚡ ${item?.name ?? 'Weapon'}: ${s.left} of ${s.max} ${s.what} left${s.page ? ` (${s.page})` : ''} — this hit uses one.`;
  },

  /**
   * The owned-copy migration (0.10.0): the shipped Shock Glove and Shock Hand said the charges were counted by hand. Only that stale
   * sentence is replaced, in the description or the notes of a melee item of that name — a GM's own words are kept. Idempotent.
   * @returns {object|null} `{ 'system.description'?, 'system.notes'? }` or null.
   */
  fixItem(item) {
    if (item?.type !== 'melee' || !known(item)) return null;
    const out = {};
    for (const field of ['description', 'notes']) {
      const text = item?.system?.[field];
      if (typeof text !== 'string') continue;
      let next = text;
      for (const [from, to] of TEXT_FIXES) if (next.includes(from)) next = next.replace(from, to);
      if (next !== text) out[`system.${field}`] = next;
    }
    return Object.keys(out).length ? out : null;
  },
};
