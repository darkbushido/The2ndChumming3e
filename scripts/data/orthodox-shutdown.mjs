/**
 * Orthodox host shutdown — Matrix sourcebook p.112 · TODO 441. Pure: no Foundry.
 *
 * Paraphrase of the page: when a decker's security tally reaches the host's shutdown threshold, the gamemaster rolls
 * (Security Value ÷ 2, rounded up) dice and ADDS them: that many Combat Turns the sequence lasts. 1D6 ÷ 2 gives the
 * final warning turn (how many turns remain when every user is told). At the end of each Combat Turn, each user not yet
 * aware gets a secret Sensor Test against the number of turns remaining; success tells that user a shutdown is running,
 * not when. At the end of the last turn the host is down: everyone still on it is dumped and takes dump shock, running
 * programs crash and ongoing and monitored operations end.
 *
 * Readings where the page is silent: 1D6 ÷ 2 rounds UP (as the trigger-step table on p.115 needs); a target number
 * below 2 is 2 (SR3 p.38); the icon's Condition Monitor raises the Sensor Test's target number like any test the icon
 * makes (SR3 p.226-227); a shutdown no longer than the warning roll warns at once.
 */

const d6 = rng => 1 + Math.floor(rng() * 6);

/** The turns the sequence lasts: ⌈Security Value ÷ 2⌉ dice, added (not a success test, nothing explodes). */
export function rollTotal(securityValue, rng = Math.random) {
  const dice = Math.max(1, Math.ceil((Number(securityValue) || 0) / 2));
  const rolls = Array.from({ length: dice }, () => d6(rng));
  return { dice, rolls, total: rolls.reduce((a, b) => a + b, 0) };
}

/** The final warning turn: 1D6 ÷ 2, rounded up (1-3). */
export function rollWarning(rng = Math.random) {
  return Math.ceil(d6(rng) / 2);
}

/** A fresh sequence, as stored in the host's `shutdown` flag. */
export function start({ total, warnAt }) {
  const t = Math.max(1, Math.round(Number(total) || 1));
  const w = Math.max(0, Math.round(Number(warnAt) || 0));
  return { total: t, warnAt: w, elapsed: 0, warned: t <= w, down: false, aware: [] };
}

export const remaining = state => Math.max(0, state.total - state.elapsed);

/**
 * The end of one Combat Turn. `event`:
 *   'down'    — the last turn ended: the host shuts down
 *   'warning' — the final warning turn has been reached: every user is told (no more tests)
 *   'tests'   — unaware users test against `tn` turns remaining
 *   'quiet'   — the warning is already out; nothing to roll
 */
export function endTurn(state) {
  if (!state || state.down) return { state, event: 'quiet', remaining: 0 };
  const next = { ...state, elapsed: state.elapsed + 1 };
  const left = OrthodoxShutdown.remaining(next);
  if (left <= 0) return { state: { ...next, down: true }, event: 'down', remaining: 0 };
  if (next.warned) return { state: next, event: 'quiet', remaining: left };
  if (left <= next.warnAt) return { state: { ...next, warned: true }, event: 'warning', remaining: left };
  return { state: next, event: 'tests', remaining: left };
}

/** The Sensor Test's target number: the turns remaining plus the icon's Condition Monitor penalty, never below 2. */
export function testTN(turnsRemaining, cmPenalty = 0) {
  return Math.max(2, turnsRemaining + cmPenalty);
}

/** A secret success test, sixes rolled again and added (SR3 p.38). */
export function sensorTest(dice, tn, rng = Math.random) {
  const totals = Array.from({ length: Math.max(0, Math.round(Number(dice) || 0)) }, () => {
    let face = d6(rng), total = face;
    while (face === 6 && total < tn) { face = d6(rng); total += face; }
    return total;
  });
  return { dice: totals, successes: totals.filter(v => v >= tn).length };
}

/** The users who still need a test: every ref not already aware. */
export const unaware = (state, refs) => refs.filter(r => !(state.aware ?? []).includes(r));

export const addAware = (state, refs) => ({ ...state, aware: [...new Set([...(state.aware ?? []), ...refs])] });

/** Exported as one object so the mutant harness can reinstate known-wrong rules (tests/mutants.mjs). */
export const OrthodoxShutdown = { rollTotal, rollWarning, start, remaining, endTurn, testTN, sensorTest, unaware, addAware };
