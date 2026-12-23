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

/** Metres in one scene distance unit, by the unit text a scene may carry. Unrecognised text (or none) = 1: one unit is a metre. */
const UNIT_METRES = [
  [/^(m|mt|mts|meters?|metres?)$/i, 1],
  [/^(cm|centimeters?|centimetres?)$/i, 0.01],
  [/^(km|kilometers?|kilometres?)$/i, 1000],
  [/^(ft|feet|foot|')$/i, 0.3048],
  [/^(in|inch|inches|")$/i, 0.0254],
  [/^(yd|yds|yards?)$/i, 0.9144],
  [/^(mi|miles?)$/i, 1609.344],
];

export const MoveBudget = {
  PAGE, VEHICLE_PAGE, VEHICLE_EXCEED, COLOURS, CSS,

  /** Metres in one scene distance unit (`canvas.grid.units`). Rates are in metres, so measured distance is converted first. */
  unitMetres(units) {
    const u = String(units ?? '').trim();
    return UNIT_METRES.find(([re]) => re.test(u))?.[1] ?? 1;
  },

  /** A distance measured in the scene's units, in metres. */
  toMetres(distance, units) {
    return num(distance) * MoveBudget.unitMetres(units);
  },

  /**
   * "Already asked this Combat Turn" memory, kept on the combatant flag so a reload does not ask again. The flag is
   * `{ round, keys: [] }`; a flag from another round counts as empty, so it can never leak into the next Combat Turn.
   */
  asked(flag, round, key) {
    return flag?.round === round && Array.isArray(flag.keys) && flag.keys.includes(key);
  },

  /** The flag value after recording `key` for `round`. */
  mark(flag, round, key) {
    const keys = flag?.round === round && Array.isArray(flag.keys) ? flag.keys : [];
    return { round, keys: keys.includes(key) ? [...keys] : [...keys, key] };
  },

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
   * How far a token has moved this Combat Turn, in scene units, from the operation the `moveToken` hook is given. ⚠ Core's `history` is the
   * path BEFORE this movement; what was just moved is `passed`. Reading the history alone made every offer one move late (found 2026-12-23).
   */
  roundDistance(movement) { return num(movement?.history?.distance) + num(movement?.passed?.distance); },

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
