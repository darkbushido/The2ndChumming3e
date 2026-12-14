/**
 * The tests around initiation · *Magic in the Shadows pp.58-61, pp.69-70* — TODO 381. Pure — no Foundry.
 * Costs, options and ordeals are `initiation.mjs`; this is what gets ROLLED and what a result means.
 *
 *  - Meditation ordeal (p.61): Charisma vs Strength, Intelligence vs Quickness, Willpower vs Body; each takes
 *    grade × 4 days ÷ successes; unless all three succeed the cycle starts over; +2 TN on a Squatter or Street
 *    lifestyle, except in the wilderness with Wilderness Survival 4+.
 *  - Astral quest, preparing after a failure (p.60): Willpower vs the grade; 10 days ÷ successes.
 *  - Astral signature (p.58): Magic vs 6 + the new grade, only Karma adds dice, 2+ successes.
 *  - Learning from an initiate (pp.69-70): Magic vs 8 − the teacher's grade; 14 days ÷ successes. A free spirit
 *    teaches the same way with Spirit Energy for grade, and wants at least that much Karma (double for Invoking).
 *  - A failed learning test (p.69): retry only after a new grade; the third failure, or all 1s, is final.
 *
 * The book gives no time for a test with no successes; `taskDays` returns null and nothing invents one.
 */
import { Initiation } from './initiation.mjs';

const int = n => (Number.isFinite(Number(n)) ? Math.trunc(Number(n)) : 0);
const nat = n => Math.max(0, int(n));

export const InitiationTests = {
  MEDITATION: [
    { key: 'charisma',     vs: 'strength',  label: 'Charisma vs Strength' },
    { key: 'intelligence', vs: 'quickness', label: 'Intelligence vs Quickness' },
    { key: 'willpower',    vs: 'body',      label: 'Willpower vs Body' },
  ],

  /** Divide a base time by the successes, rounded up; null with none. */
  taskDays(base, successes) { return nat(successes) > 0 ? Math.ceil(nat(base) / nat(successes)) : null; },

  /** Each meditation test's base time: the desired grade × 4 days (p.61). */
  meditationBase(grade) { return Math.max(1, int(grade)) * 4; },

  /**
   * Is the +2 lifestyle penalty on? Only when the character tracks a lifestyle and every one of them is Squatter
   * or Street; the wilderness exception (Wilderness Survival 4+) takes it off (p.61).
   */
  poorLifestyle(upkeepRows, wilderness = false) {
    if (wilderness) return false;
    const levels = (upkeepRows ?? []).filter(r => r?.kind === 'lifestyle').map(r => String(r.level ?? '').toLowerCase());
    return levels.length > 0 && levels.every(l => l === 'street' || l === 'squatter');
  },

  /** A meditation test's TN: the other Attribute, +2 on a poor lifestyle, plus any modifier; never under 2. */
  meditationTN(versus, { poor = false, mod = 0 } = {}) { return Math.max(2, int(versus) + (poor ? 2 : 0) + int(mod)); },

  /**
   * The whole cycle. `results` = successes of the three tests in `MEDITATION` order. All three must succeed,
   * else the cycle starts over (p.61).
   */
  meditation(grade, results) {
    const base = InitiationTests.meditationBase(grade);
    const days = InitiationTests.MEDITATION.map((_, i) => InitiationTests.taskDays(base, results?.[i]));
    const passed = days.every(d => d !== null);
    return { base, days, passed, total: passed ? days.reduce((a, b) => a + b, 0) : null };
  },

  /** Preparing to retry a failed astral quest: Willpower vs the desired grade, 10 days ÷ successes (p.60). */
  prepTN(grade, mod = 0) { return Math.max(2, Math.max(1, int(grade)) + int(mod)); },
  prepDays(successes) { return InitiationTests.taskDays(10, successes); },

  /** A free spirit's least price in Karma: its Spirit Energy, doubled for Invoking (p.70). */
  spiritKarma(energy, techniqueKey = '') { return nat(energy) * (String(techniqueKey).split(':')[0] === 'invoking' ? 2 : 1); },

  /** The attempt record for one technique, or a blank one. */
  attempt(records, key) {
    const r = (records ?? []).find(a => a?.key === key);
    return { key, failures: nat(r?.failures), grade: nat(r?.grade), never: !!r?.never };
  },

  /** Why this attempt is against the book, or '' — a warning, never a refusal (p.69). */
  attemptWarning(records, key, currentGrade) {
    const a = InitiationTests.attempt(records, key);
    if (a.never) return 'This technique can never be learned (three failures, or a test of all 1s — MitS p.69).';
    if (a.failures > 0 && nat(currentGrade) <= a.grade) return 'A failed test: not again until a new grade (MitS p.69).';
    return '';
  },

  /** The records after a failed learning test at `grade`. */
  recordFailure(records, key, grade, allOnes = false) {
    const prior = InitiationTests.attempt(records, key);
    const out = Initiation.failure(prior.failures, allOnes);
    return [...(records ?? []).filter(a => a?.key !== key),
      { key, failures: out.failures, grade: nat(grade), never: prior.never || out.never }];
  },

  /** The records once the technique is learned. */
  clear(records, key) { return (records ?? []).filter(a => a?.key !== key); },
};
