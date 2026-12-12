/**
 * Movement rates, the movement declaration and Change Position · SR3 p.106, p.108 — TODO 373. Pure: no Foundry.
 *
 * - p.108: the Walking Rate is Quickness in metres per Combat Turn; the Running Rate is Quickness × the race's
 *   running modifier (Human, Elf, Ork, Troll ×3; Dwarf ×2).
 * - p.108: a turn's movement is divided evenly between its Initiative Passes, rounded up. Moving at all means
 *   moving at the declared mode, and a pass spent still uses up its share.
 * - p.108: walking is +1 to any test (+2 rough ground), running +4 (+6 difficult ground).
 * - p.113: the target running is +2; a stationary target is −1. Nothing for a walking target.
 * - p.108: Athletics (Running) as a Complex Action: each success against TN 4 adds 1 Quickness for that phase.
 * - p.106: standing up or lying down is a Simple Action. A wounded character standing up needs Willpower (2),
 *   plus injury modifiers. Going down needs no test.
 *
 * The declaration is offered to the attack window as ticked rows; the GM decides.
 */

export const PAGE = 'SR3 p.108';
export const POSITION_PAGE = 'SR3 p.106';
export const STAND_TN = 2;

/** '' = nothing declared. */
export const MOVE_MODES = Object.freeze({ '': '— not declared —', still: 'Stationary', walk: 'Walking', run: 'Running' });

const whole = n => Math.max(0, Math.floor(Number(n) || 0));

export const Movement = {
  PAGE, POSITION_PAGE, STAND_TN, MOVE_MODES,

  /** The Running Table · p.108. Only the dwarf is slower; anything unrecognised is ×3. */
  runMultiplier(metatype) {
    return /dwarf|gnome|menehune|koborokuru/i.test(String(metatype ?? '')) ? 2 : 3;
  },

  /** Metres per Combat Turn. */
  rates(quickness, metatype) {
    const q = whole(quickness);
    return { walk: q, run: q * Movement.runMultiplier(metatype) };
  },

  /** The most one Initiative Pass may take · p.108 ("rounding up"). */
  perPass(rate, passes) {
    return Math.ceil(whole(rate) / Math.max(1, whole(passes)));
  },

  /** How many Initiative Passes the turn has, from the stored queue (0 = no fight running). */
  passCount(queue = []) {
    return (queue ?? []).reduce((max, s) => Math.max(max, whole(s?.pass)), 0);
  },

  /**
   * The attack-window rows the two declarations tick.
   * @param {string} atkMode  attacker's declaration
   * @param {string} tgtMode  target's declaration
   * @returns {{atkWalking:boolean, atkRunning:boolean, targetRunning:boolean, targetStill:boolean}}
   */
  attackRows(atkMode, tgtMode) {
    return {
      atkWalking:    atkMode === 'walk',
      atkRunning:    atkMode === 'run',
      targetRunning: tgtMode === 'run',
      targetStill:   tgtMode === 'still',
    };
  },

  /** The same, as a TN figure and words — for a flow with no GM window (NPC against NPC). */
  attackDelta(atkMode, tgtMode) {
    const r = Movement.attackRows(atkMode, tgtMode);
    const parts = [];
    if (r.atkWalking)    parts.push({ mod: 1,  note: 'Walking +1' });
    if (r.atkRunning)    parts.push({ mod: 4,  note: 'Running +4' });
    if (r.targetRunning) parts.push({ mod: 2,  note: 'Target running +2' });
    if (r.targetStill)   parts.push({ mod: -1, note: 'Target stationary −1' });
    return { mod: parts.reduce((a, p) => a + p.mod, 0), note: parts.map(p => p.note).join(', ') };
  },

  /** Wounded = any box on either Condition Monitor · p.106. */
  isWounded(system) {
    return whole(system?.wounds?.physical?.value) > 0 || whole(system?.wounds?.stun?.value) > 0;
  },

  /**
   * What changing position asks for.
   * @param {boolean} prone  is the character down now?
   * @returns {{standing:boolean, test:boolean, tn:number}} `standing` = this is standing up.
   */
  positionChange(prone, system) {
    const standing = prone === true;
    return { standing, test: standing && Movement.isWounded(system), tn: STAND_TN };
  },
};
