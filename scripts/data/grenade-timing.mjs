/**
 * When a grenade goes off, whether a mini-grenade armed, and the optional damage rule · SR3 p.118-119, p.282 — TODO 373.
 * Pure: no Foundry.
 *
 * - p.118: *"All grenades go off in the next Combat Phase of the character making the grenade attack. If the
 *   character has no more Combat Phases in that Combat Turn, the grenade will detonate at the end of the next
 *   Initiative Pass. If the grenade is launched in the last Initiative Pass of a Combat Turn, the grenade will
 *   detonate at the end of that Combat Turn."*
 * - p.282: a hand grenade may be set to explode on impact.
 * - p.118: a mini-grenade arms after about five metres and does not detonate if it hits something first, unless
 *   the safety is disabled (Electronics B/R (6), five minutes).
 * - p.119, optional: the GM rolls half the grenade's Power (rounded up) against Target Number 4 and those
 *   successes stage the Damage Level.
 */
import { MiniGrenade } from './mini-grenade.mjs';

export const PAGE = 'SR3 p.118';
export const OPTIONAL_PAGE = 'SR3 p.119';
export const OPTIONAL_TN = 4;

const whole = n => Math.max(0, Math.floor(Number(n) || 0));

export const GrenadeTiming = {
  PAGE, OPTIONAL_PAGE, OPTIONAL_TN,

  /**
   * When it goes off.
   * @param {object} p
   * @param {Array<{id:string, pass:number, score:number}>} p.queue  the fight's stored slots
   * @param {number} p.index      the acting slot
   * @param {string|null} p.thrower  the thrower's combatant id
   * @param {boolean} p.impact    set to explode on impact
   * @returns {{hold:boolean, text:string}} `hold` false = resolve now.
   */
  when({ queue = [], index = 0, thrower = null, impact = false } = {}) {
    if (impact) return { hold: false, text: 'Set to explode on impact (p.282)' };
    const cur = queue?.[index];
    if (!cur || !thrower) return { hold: false, text: '' };   // no fight, or not in it: resolve now
    const next = queue.slice(index + 1).find(s => s.id === thrower);
    if (next) return { hold: true, text: `Detonates on the thrower’s next Combat Phase — Initiative Pass ${next.pass}, Initiative ${next.score} (p.118)` };
    const last = queue.reduce((m, s) => Math.max(m, whole(s.pass)), 0);
    if (whole(cur.pass) >= last) return { hold: true, text: 'Detonates at the end of this Combat Turn (p.118)' };
    return { hold: true, text: `Detonates at the end of Initiative Pass ${cur.pass + 1} (p.118)` };
  },

  /** Did a launched mini-grenade arm? Anything else always goes off. */
  armed({ launcher = false, safetyOff = false, metres = null } = {}) {
    return !launcher || safetyOff || MiniGrenade.arms(metres);
  },

  /** Dice for the optional rule: half the Power, rounded up. */
  optionalDice(power) {
    return Math.ceil(whole(power) / 2);
  },

  /** The throw's successes, or the optional rule's own when it was rolled (null = not used). */
  stagingHits(throwHits, optionalHits = null) {
    return optionalHits == null ? whole(throwHits) : whole(optionalHits);
  },
};
