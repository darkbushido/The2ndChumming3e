/**
 * The calendar drives astral projection and sunrise/sunset · SR3 p.173 (hours away), p.186 (nature spirits vanish at
 * sunrise and sunset "regardless of whether the sun is actually visible"). TODO 387. Pure — no Foundry.
 *
 * ⚠ Offer, never apply: advancing the world clock only works out what the GM could be OFFERED — hours to add to
 * anyone projecting, and the 🌅 list when a sunrise or sunset was passed. The times are the GM's
 * (world settings `sunriseHour` / `sunsetHour`, default 06:00 and 18:00; an hour may be fractional, 5.5 = 05:30).
 */
import { HOUR, DAY } from './calendar.mjs';

const num = v => (Number.isFinite(Number(v)) ? Number(v) : NaN);

export const DayNight = {
  DEFAULTS: Object.freeze({ sunrise: 6, sunset: 18 }),

  /** The settings as clean hours in [0, 24); anything unreadable falls back to the default, and two equal times to it too. */
  hours(sunrise, sunset) {
    const fix = (v, d) => { const n = num(v); return Number.isFinite(n) && n >= 0 && n < 24 ? n : d; };
    const rise = fix(sunrise, DayNight.DEFAULTS.sunrise), set = fix(sunset, DayNight.DEFAULTS.sunset);
    return rise === set ? { ...DayNight.DEFAULTS } : { sunrise: rise, sunset: set };
  },

  /** "06:00" / "17:30" for an hour figure. */
  clock(hour) {
    const mins = Math.round((num(hour) || 0) * 60) % 1440;
    const p = n => String(n).padStart(2, '0');
    return `${p(Math.floor(mins / 60))}:${p(mins % 60)}`;
  },

  /**
   * Every sunrise / sunset in (from, to]: `{ sunrise: { count, last }, sunset: { count, last }, any, lastKind, lastAt }`.
   * Counted by arithmetic, so a Set date years ahead costs nothing. Moving the clock back passes none.
   */
  crossings(from, to, times = {}) {
    const a = num(from), b = num(to);
    const { sunrise, sunset } = DayNight.hours(times.sunrise, times.sunset);
    const one = hour => {
      if (!(b > a)) return { count: 0, last: null };
      const off = Math.round(hour * HOUR);
      // The instants are off + k·DAY. The first one after `a`, the last one at or before `b`.
      const kFirst = Math.floor((a - off) / DAY) + 1, kLast = Math.floor((b - off) / DAY);
      return kLast < kFirst ? { count: 0, last: null } : { count: kLast - kFirst + 1, last: off + kLast * DAY };
    };
    const rise = one(sunrise), set = one(sunset);
    const lastAt = Math.max(rise.last ?? -Infinity, set.last ?? -Infinity);
    return {
      sunrise: rise, sunset: set,
      any: rise.count + set.count > 0,
      lastKind: rise.count + set.count === 0 ? null : ((rise.last ?? -Infinity) >= (set.last ?? -Infinity) ? 'sunrise' : 'sunset'),
      lastAt: Number.isFinite(lastAt) ? lastAt : null,
    };
  },

  /** A line for the offer: "sunset (18:00)" or "3 sunrises and 2 sunsets". */
  crossingText(c) {
    if (!c?.any) return '';
    const part = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
    if (c.sunrise.count + c.sunset.count === 1) return c.sunrise.count ? 'a sunrise' : 'a sunset';
    return [c.sunrise.count && part(c.sunrise.count, 'sunrise'), c.sunset.count && part(c.sunset.count, 'sunset')].filter(Boolean).join(' and ');
  },

  /** Is the sun up at this world time? (the GM's sunrise and sunset; a sunset before the sunrise reads as the night shift) */
  isDaylight(worldTime, times = {}) {
    const { sunrise, sunset } = DayNight.hours(times.sunrise, times.sunset);
    const h = (((num(worldTime) || 0) % DAY) + DAY) % DAY / HOUR;
    return sunrise < sunset ? h >= sunrise && h < sunset : h >= sunrise || h < sunset;
  },

  /** Whole hours that passed between two world times (a part hour is not an hour — SR3 p.173). */
  wholeHours(from, to) {
    return Math.max(0, Math.floor(((num(to) || 0) - (num(from) || 0)) / HOUR));
  },
};
