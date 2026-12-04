/**
 * 📅 The world calendar · TODO 318
 *
 * Pure rules — no Foundry. The clock IS Foundry core `game.time.worldTime` (seconds), read as an SR3 date:
 * worldTime 0 is 1 January 2060, 00:00 (SR3 core is set around 2060). The GM sets the campaign's real date
 * once with 📅 Set date. Settled with the maintainer 2026-12-04:
 *  - core worldTime, so calendar modules and core time controls move the same clock;
 *  - GM tools 📅 with +1 hour / +1 day / +1 week / +1 month and Set date;
 *  - every wait placed In session (TODO 288's toggle, kept) is stamped `dueAt` from the time the card rolled
 *    (a range stamps its long end); cards and 📦 Orders say how many days are left;
 *  - advancing offers a ticked list of what came due — never applied without the GM's Confirm.
 */

export const EPOCH_MS = Date.UTC(2060, 0, 1);
export const HOUR = 3600;
export const DAY = 86400;

/** Seconds per unit word, for the duration strings cards print ("19 days", "3 days 4 hours", "45 seconds"). */
const UNIT = {
  second: 1, minute: 60, hour: HOUR, hr: HOUR, day: DAY, week: 7 * DAY,
  month: 30 * DAY, year: 365 * DAY, 'combat turn': 3,   // SR3 p.39: a Combat Turn is roughly three seconds
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);

export const Calendar = {
  /** The steps on the 📅 tool, in order. `month` is a calendar month, not 30 days. */
  STEPS: Object.freeze([
    { id: 'hour', label: '+1 hour' }, { id: 'day', label: '+1 day' },
    { id: 'week', label: '+1 week' }, { id: 'month', label: '+1 month' },
  ]),

  /** worldTime → a UTC Date. */
  toDate(worldTime) { return new Date(EPOCH_MS + num(worldTime) * 1000); },

  /** A Date (or 'YYYY-MM-DD' / 'YYYY-MM-DDTHH:MM') → worldTime seconds. NaN for a bad string. */
  fromDate(d) {
    if (typeof d === 'string') {
      const m = d.trim().match(/^(-?\d{1,6})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2}))?$/);
      if (!m) return NaN;
      d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0)));
    }
    return Math.round((d.getTime() - EPOCH_MS) / 1000);
  },

  /** "14 Mar 2061" — and with `time`, "14 Mar 2061, 09:00". */
  format(worldTime, { time = false } = {}) {
    const d = Calendar.toDate(worldTime);
    const day = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
    if (!time) return day;
    const p = n => String(n).padStart(2, '0');
    return `${day}, ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
  },

  /** 'YYYY-MM-DDTHH:MM' for the Set date input. */
  isoInput(worldTime) { return Calendar.toDate(worldTime).toISOString().slice(0, 16); },

  /**
   * worldTime moved on by `n` of `unit` (hour/day/week/month/year). A month or year is a CALENDAR one:
   * 31 Jan + 1 month is the last day of February, not 2 or 3 March.
   */
  add(worldTime, unit, n = 1) {
    const k = Math.trunc(num(n));
    if (unit === 'month' || unit === 'year') {
      const d = Calendar.toDate(worldTime);
      const months = unit === 'year' ? 12 * k : k;
      const day = d.getUTCDate();
      d.setUTCDate(1);
      d.setUTCMonth(d.getUTCMonth() + months);
      const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
      d.setUTCDate(Math.min(day, last));
      return Calendar.fromDate(d);
    }
    return num(worldTime) + k * (UNIT[unit] ?? 0);
  },

  /**
   * A printed duration → seconds, or null when nothing in it is a time.
   * "19 days", "9.5 hours", "3 days 4 hours", "40 Combat Turns (2 minutes)" (the first reading wins).
   * ⚠ A RANGE ("2 – 20 days", "1 day – 3 days") gives its LONG end — the maintainer, 2026-12-04.
   */
  parseDuration(text) {
    const s = String(text ?? '').toLowerCase().replace(/\(.*?\)/g, ' ');
    if (!s.trim()) return null;
    // A range: split on the dash and take the larger side (a bare number borrows the other side's unit).
    const parts = s.split(/\s*[–—-]\s*|\s+to\s+/).filter(p => p.trim());
    if (parts.length === 2) {
      const unitOf = p => p.match(/[a-z].*$/)?.[0] ?? '';
      const a = /[a-z]/.test(parts[0]) ? parts[0] : `${parts[0]} ${unitOf(parts[1])}`;
      const vals = [a, parts[1]].map(p => Calendar.parseDuration(p)).filter(v => v !== null);
      return vals.length ? Math.max(...vals) : null;
    }
    let total = 0, found = false;
    for (const m of s.matchAll(/(\d+(?:\.\d+)?)\s*(combat turns?|seconds?|minutes?|hours?|hrs?|days?|weeks?|months?|years?)/g)) {
      const unit = m[2].replace(/s$/, '');
      total += num(m[1]) * (UNIT[unit] ?? 0);
      found = true;
    }
    return found ? Math.round(total) : null;
  },

  /**
   * Stamp a wait: `startedAt` now, `dueAt` now + the duration. A duration that reads as nothing
   * leaves `dueAt` null — the wait still works, it just can't count down.
   */
  stamp(wait, now, duration) {
    const secs = typeof duration === 'number' ? duration : Calendar.parseDuration(duration);
    return { ...wait, startedAt: num(now), dueAt: secs === null || secs === undefined ? null : num(now) + secs };
  },

  /** Whole days left until `dueAt`, rounded UP (a wait due in 3 hours has 1 day left). 0 once due. */
  daysLeft(dueAt, now) {
    if (dueAt === null || dueAt === undefined || !Number.isFinite(Number(dueAt))) return null;
    return Math.max(0, Math.ceil((num(dueAt) - num(now)) / DAY));
  },

  isDue(dueAt, now) {
    return dueAt !== null && dueAt !== undefined && Number.isFinite(Number(dueAt)) && num(dueAt) <= num(now);
  },

  /** "due 14 Mar 2061 · 3 days left" / "due now" / '' when unstamped. */
  dueLabel(dueAt, now) {
    const left = Calendar.daysLeft(dueAt, now);
    if (left === null) return '';
    if (Calendar.isDue(dueAt, now)) return `due ${Calendar.format(dueAt)} · ✅ due now`;
    return `due ${Calendar.format(dueAt)} · ${left} day${left === 1 ? '' : 's'} left`;
  },

  /** What in `pendingWaits` has come due at `now`: { orders, recoveries }. Unstamped waits are never due. */
  dueWaits(state, now) {
    const due = x => Calendar.isDue(x?.dueAt, now);
    return {
      orders: (state?.orders ?? []).filter(due),
      recoveries: (state?.recoveries ?? []).filter(due),
    };
  },
};
