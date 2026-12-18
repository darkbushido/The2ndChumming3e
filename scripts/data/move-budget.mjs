/**
 * The walk/run ruler's arithmetic — TODO 429. Pure: no Foundry.
 *
 * The maintainer's model (2026-12-17): movement is declared ONCE for the whole Combat Turn and is a budget for the whole
 * round, not for each activation; running still modifies every test in every pass (that half is `Movement.testMod`).
 *
 * - SR3 p.108: a character's Walking Rate is Quickness in metres per Combat Turn, the Running Rate is Quickness times the
 *   race's running modifier (`Movement.rates`).
 * - SR3 p.132: a vehicle's Speed Rating is its maximum safe speed in metres per Combat Turn, and it may exceed it by up to
 *   1.5 times, "but doing so increases the difficulty" of most Success Tests. So a vehicle's green is its Speed and its
 *   yellow is 1.5 x Speed; it has no walk/run declaration.
 *
 * The ruler only COLOURS and offers; it never blocks a move and never changes a declaration by itself.
 */
import { Movement } from './movement.mjs';

export const PAGE = 'SR3 p.108';
export const VEHICLE_PAGE = 'SR3 p.132';
/** A vehicle may exceed its Speed Rating by up to this many times (p.132). */
export const VEHICLE_EXCEED = 1.5;

/** Ruler colours (hex numbers for PIXI). */
export const COLOURS = Object.freeze({ walk: 0x3fae5a, run: 0xe0b93a, over: 0xd24545 });
/** The same, as CSS, for labels. */
export const CSS = Object.freeze({ walk: '#3fae5a', run: '#e0b93a', over: '#d24545' });

const num = n => Math.max(0, Number(n) || 0);

export const MoveBudget = {
  PAGE, VEHICLE_PAGE, VEHICLE_EXCEED, COLOURS, CSS,

  /**
   * The two thresholds, in metres for the whole Combat Turn.
   * @param {{vehicle?:boolean, quickness?:number, metatype?:string, speed?:number}} p
   * @returns {{walk:number, run:number, vehicle:boolean}}  `run` is the outer limit (a vehicle's 1.5 x Speed)
   */
  rates({ vehicle = false, quickness = 0, metatype = '', speed = 0 } = {}) {
    if (vehicle) {
      const s = num(speed);
      return { walk: s, run: Math.floor(s * VEHICLE_EXCEED), vehicle: true };
    }
    return { ...Movement.rates(quickness, metatype), vehicle: false };
  },

  /**
   * Which band a total distance for the round falls in. 'none' = has not moved. A rate of 0 makes any move 'over'.
   * @returns {'none'|'walk'|'run'|'over'}
   */
  band(distance, rates) {
    const d = num(distance);
    if (d <= 0) return 'none';
    if (d <= num(rates?.walk)) return 'walk';
    if (d <= num(rates?.run)) return 'run';
    return 'over';
  },

  /** The ruler colour for a distance: green, yellow or red. A move of 0 is green. */
  colour(distance, rates) {
    const b = MoveBudget.band(distance, rates);
    return COLOURS[b === 'none' ? 'walk' : b];
  },

  /** Metres left in the round at each rate, never below 0. */
  remaining(moved, rates) {
    const m = num(moved);
    return { walk: Math.max(0, num(rates?.walk) - m), run: Math.max(0, num(rates?.run) - m) };
  },

  /**
   * What to OFFER (never apply) once the round's movement is known.
   *  - declared walking, moved past the walking rate but within the running rate  -> offer running;
   *  - nothing declared (or Stationary), and the token moved at all                -> offer to declare what it did.
   * Running already: nothing to offer. Past the running rate: nothing (the ruler is red; the GM rules).
   * Vehicles are never offered a declaration.
   * @returns {{to:'walk'|'run', why:string}|null}
   */
  offer(mode, distance, rates) {
    if (rates?.vehicle) return null;
    const b = MoveBudget.band(distance, rates);
    if (b === 'none') return null;
    const m = mode ?? '';
    if (m === 'walk' && b === 'run') return { to: 'run', why: 'moved past the walking rate' };
    if ((m === '' || m === 'still') && (b === 'walk' || b === 'run' || b === 'over')) {
      return { to: b === 'walk' ? 'walk' : 'run', why: m === '' ? 'moved with no declaration' : 'declared stationary but moved' };
    }
    if (m === 'walk' && b === 'over') return { to: 'run', why: 'moved past the walking rate' };
    return null;
  },

  /** Does a first activation with this declaration deserve the "how are you moving?" prompt? */
  needsPrompt(mode, { vehicle = false, asked = false } = {}) {
    return !vehicle && !asked && !(mode ?? '');
  },

  /** One-line words for a label: "14 m — running (walk 6, run 18)". */
  describe(distance, rates) {
    const d = Math.round(num(distance) * 10) / 10;
    const b = MoveBudget.band(distance, rates);
    const name = { none: 'not moved', walk: rates?.vehicle ? 'within Speed' : 'walking', run: rates?.vehicle ? 'past Speed' : 'running', over: 'beyond the limit' }[b];
    return `${d} m — ${name} (${rates?.vehicle ? 'Speed' : 'walk'} ${num(rates?.walk)}, ${rates?.vehicle ? 'max' : 'run'} ${num(rates?.run)})`;
  },
};
