/**
 * Permanent spells · SR3 p.178 — TODO 229 (carried from #176). **Pure — no Foundry.**
 *
 * A spell must be sustained for a base time by its Drain Level (L 5 / M 10 / S 15 / D 20 Combat Turns)
 * before it becomes permanent; the caster may allocate Sorcery successes to divide that time, and the
 * successes so spent do not count toward the spell's effect. If the caster stops early the spell lapses.
 */
export const BASE_TURNS = { L: 5, M: 10, S: 15, D: 20 };

/** The Drain Level letter at the end of a Drain Code such as "(F÷2)M" or "(DL+1)"; '' when there is none. */
export function levelOf(drainStr) {
  const m = /([LMSD])\s*$/.exec(String(drainStr ?? '').trim().toUpperCase());
  return m ? m[1] : '';
}

/** Base Combat Turns for a Drain Level (an unknown level reads as Light, as Healing always did). */
export function baseTurns(level) { return BASE_TURNS[String(level ?? '').toUpperCase()] ?? BASE_TURNS.L; }

/** Is the spell's duration Permanent? */
export function isPermanent(duration) { return /^\s*(permanent|p)\s*$/i.test(String(duration ?? '')); }

/** Turns to sustain with `allocated` successes put to time (none: the full base time), rounded up, at least 1. */
export function turns(level, allocated = 0) {
  const base = baseTurns(level);
  const a = Math.max(0, Math.floor(Number(allocated) || 0));
  return a > 0 ? Math.max(1, Math.ceil(base / a)) : base;
}

/** Successes left for the effect once `setAside` of them went to time (p.178). */
export function effectHits(hits, setAside = 0) {
  const clean = v => Math.max(0, Math.floor(Number(v) || 0));
  return Math.max(0, clean(hits) - clean(setAside));
}

/** A one-line note for a cast card: the base time and what a success buys. */
export function note(level) {
  const lv = String(level ?? '').toUpperCase();
  const base = baseTurns(lv);
  return `Permanent after ${base} Combat Turns sustained (${lv ? `${lv} Drain` : 'Drain Level unknown, read as L'}); each success you set aside divides that time but adds nothing to the effect (SR3 p.178).`;
}

export const PermanentSpell = { BASE_TURNS, levelOf, baseTurns, isPermanent, turns, effectHits, note };
