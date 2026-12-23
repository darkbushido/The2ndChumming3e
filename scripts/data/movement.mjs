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
 * - p.108 Interception: a character who passes within a metre of an opponent without attacking gives the opponent a free
 *   melee attack at TN 4 (Combat Skill if a weapon is ready, else Unarmed), the passer taken as in Full Defense (p.123);
 *   damage taken stops the move.
 *
 * The declaration is offered to the attack window as ticked rows; the GM decides.
 *
 * TODO 390 takes p.108's "any tests attempted while running" past the ranged window: the melee window (each fighter's own
 * Target Number), spellcasting with no window, the sheet's skill and attribute rolls, Athletics (Running) and Interception.
 * The melee table (p.123) prints no movement row of its own; p.108's general rule is what applies.
 */

export const PAGE = 'SR3 p.108';
export const POSITION_PAGE = 'SR3 p.106';
export const STAND_TN = 2;
export const INTERCEPT_TN = 4;

/** p.108: [ordinary ground, rough or difficult ground] per mode. */
const TEST_MOD = Object.freeze({ walk: [1, 2], run: [4, 6] });

/** '' = nothing declared. */
export const MOVE_MODES = Object.freeze({ '': '— not declared —', still: 'Stationary', walk: 'Walking', run: 'Running' });

const whole = n => Math.max(0, Math.floor(Number(n) || 0));

export const Movement = {
  PAGE, POSITION_PAGE, STAND_TN, INTERCEPT_TN, MOVE_MODES,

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


  /* ── Movement on any test · p.108 (TODO 390) ─────────────────────────────── */

  /** The Target Number modifier a mover takes on a Success Test: walking +1 (+2 rough), running +4 (+6 difficult). */
  testMod(mode, rough = false) {
    const row = TEST_MOD[mode];
    return row ? row[rough === true ? 1 : 0] : 0;
  },

  /** What rough or difficult ground adds beyond the ordinary figure: +1 walking, +2 running. */
  roughExtra(mode) {
    return Movement.testMod(mode, true) - Movement.testMod(mode, false);
  },

  /** A character's own movement modifier from the declaration, and the words for it. */
  declared(system) {
    const mode = system?.movementMode ?? '';
    const mod = Movement.testMod(mode);
    return { mode, mod, note: mod ? `${mode === 'run' ? 'Running' : 'Walking'} +${mod} (SR3 p.108; +${Movement.testMod(mode, true)} on rough or difficult ground — edit the TN)` : '' };
  },

  /**
   * The melee window's movement row: each fighter's own modifier from the mode ticked for them, plus the rough-ground
   * extra when the ground is rough. Deltas on each fighter's own Target Number (they do not move the opponent's).
   * @returns {{atk:number, def:number}}
   */
  meleeDeltas({ atk = '', def = '', rough = false } = {}) {
    return { atk: Movement.testMod(atk, rough), def: Movement.testMod(def, rough) };
  },

  /**
   * What the melee window adds to an INTERCEPTOR's target number · SR3 p.108: Reach, movement and the attacker's own condition are the only
   * modifiers, and Reach and wounds are already in the base. So: their movement, and whatever the GM typed on purpose — never the light,
   * friends in the melee, superior position, a prone opponent or a further target.
   */
  interceptorDelta({ move = '', rough = false, situational = 0 } = {}) {
    return Movement.testMod(move, rough) + (Math.trunc(Number(situational)) || 0);
  },

  /** The same, as words — for the card when no window opened. */
  meleeNote({ atk = '', def = '', rough = false } = {}, atkName = 'Attacker', defName = 'Defender') {
    const d = Movement.meleeDeltas({ atk, def, rough });
    const part = (n, mode, mod) => (mod ? `${n} ${mode === 'run' ? 'running' : 'walking'} +${mod}` : '');
    const parts = [part(atkName, atk, d.atk), part(defName, def, d.def)].filter(Boolean);
    return parts.length ? `${parts.join(', ')} (SR3 p.108${rough ? ', rough ground' : ''})` : '';
  },

  /**
   * Athletics (Running) as a Complex Action · p.108: each success against TN 4 adds 1 to the character's effective
   * Quickness for that Combat Phase. Returns the rates with the boost and what one Initiative Pass allows.
   */
  sprint({ successes = 0, quickness = 0, metatype = '', passes = 1 } = {}) {
    const boost = whole(successes);
    const q = whole(quickness) + boost;
    const rates = Movement.rates(q, metatype);
    return { boost, quickness: q, ...rates, perPassWalk: Movement.perPass(rates.walk, passes), perPassRun: Movement.perPass(rates.run, passes) };
  },
  SPRINT_TN: 4,

  /**
   * Interception · p.108: the free attack an opponent gets on a character who moves within one metre and passes by.
   * @param {boolean} weaponReady  does the interceptor have a weapon ready?
   */
  interception(weaponReady) {
    return {
      tn: INTERCEPT_TN,
      skill: weaponReady ? 'melee' : 'unarmed',
      defenderFullDefense: true,
      free: true,
      note: 'Interception (SR3 p.108): a free melee attack at TN 4 — only Reach, movement and condition modify it — against a character taken as in Full Defense. Damage taken stops the move.',
    };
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
