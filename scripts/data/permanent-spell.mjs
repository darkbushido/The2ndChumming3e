/**
 * Permanent spells · SR3 p.178 — TODO 229 (carried from #176). **Pure — no Foundry.**
 *
 * A spell must be sustained for a base time by its Drain Level (L 5 / M 10 / S 15 / D 20 Combat Turns)
 * before it becomes permanent; the caster may allocate Sorcery successes to divide that time, and the
 * successes so spent do not count toward the spell's effect. If the caster stops early the spell lapses.
 */
export const BASE_TURNS = { L: 5, M: 10, S: 15, D: 20 };

/**
 * The Drain Level of a Drain Code: "+1(M)" or "(F÷2)M" names it; "-1(DL)" takes `damageLevel` (the patient's wound for Heal and Treat,
 * SR3 p.194; the poison's or the disease's for Antidote and Cure Disease, p.193), moved by any "DL+1". '' when it is not known.
 */
export function levelOf(drainStr, damageLevel = '') {
  const s = String(drainStr ?? '').trim().toUpperCase();
  const fixed = /(?<![A-Z])([LMSD])\s*\)?$/.exec(s);
  if (fixed) return fixed[1];
  const dl = /DL\s*([+-]\d+)?\s*\)?$/.exec(s), i = 'LMSD'.indexOf(String(damageLevel ?? '').toUpperCase() || '?');
  return dl && i >= 0 ? 'LMSD'[Math.max(0, Math.min(3, i + (Number(dl[1]) || 0)))] : '';
}

/**
 * What sets the Drain Level of a spell that does no damage but drains by a Damage Level, or null when the code has a level of its own.
 * `track` is the patient's Condition Monitor that answers it; none means the caster has to say.
 */
export function drainLevelSource(drainStr, category = '') {
  const s = String(drainStr ?? '').toUpperCase();
  if (!/DL/.test(s)) return null;
  if (/TOX/.test(s)) return { track: null, what: 'the poison’s Damage Level' };
  if (/DIS/.test(s)) return { track: null, what: 'the disease’s Damage Level' };
  if (/SDL/.test(s)) return { track: 'stun', what: 'the patient’s Stun wound level' };
  return /^\s*health/i.test(String(category ?? '')) ? { track: 'physical', what: 'the patient’s wound level' } : { track: null, what: 'the Damage Level' };
}

/** Treat becomes permanent in half the time, rounded down (SR3 p.194). */
export const isTreat = name => /^\s*treat\b/i.test(String(name ?? ''));

/** Base Combat Turns for a Drain Level (an unknown level reads as Light, as Healing always did). */
export function baseTurns(level) { return BASE_TURNS[String(level ?? '').toUpperCase()] ?? BASE_TURNS.L; }

/** Is the spell's duration Permanent? */
export function isPermanent(duration) { return /^\s*(permanent|p)\s*$/i.test(String(duration ?? '')); }

/** Turns to sustain with `allocated` successes put to time (none: the full base time), rounded up, at least 1. */
export function turns(level, allocated = 0, { treat = false } = {}) {
  const base = baseTurns(level);
  const a = Math.max(0, Math.floor(Number(allocated) || 0));
  const n = a > 0 ? Math.ceil(base / a) : base;
  return Math.max(1, treat ? Math.floor(n / 2) : n);
}

/** Successes left for the effect once `setAside` of them went to time (p.178). */
export function effectHits(hits, setAside = 0) {
  const clean = v => Math.max(0, Math.floor(Number(v) || 0));
  return Math.max(0, clean(hits) - clean(setAside));
}

/** A one-line note for a cast card: the base time and what a success buys. */
export function note(level, { treat = false } = {}) {
  const lv = String(level ?? '').toUpperCase();
  const base = turns(lv, 0, { treat });
  return `Permanent after ${base} Combat Turns sustained (${lv ? `${lv} Drain` : 'Drain Level unknown, read as L'}${treat ? ', half the time for Treat, p.194' : ''}); each success you set aside divides that time but adds nothing to the effect (SR3 p.178).`;
}

export const PermanentSpell = { BASE_TURNS, levelOf, drainLevelSource, isTreat, baseTurns, isPermanent, turns, effectHits, note };
