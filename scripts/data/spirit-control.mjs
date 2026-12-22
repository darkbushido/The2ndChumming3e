/**
 * Contesting control of a spirit · *SR3 p.189, "Controlling"* (TODO 425). Pure — no Foundry.
 *
 * Two magicians with Conjuring contest a spirit. Only a shaman can try for a nature spirit, only a mage for an elemental.
 * The challenger declares it as an Exclusive Complex Action; the spirit's current controller may resist whether or not they
 * have an action, or are even there. BOTH make a Conjuring Test against a target number equal to the spirit's Force; the
 * controller (the summoner) ADDS Charisma dice; totem modifiers and spirit foci dice may be added. Then:
 *  - the controller has more successes → nothing changes; the challenger makes a Drain Resistance Test as if summoning it;
 *  - the challenger has more → they take control (one service per net success) and BOTH make Drain Resistance Tests;
 *  - neither rolls a success → both check for Drain, and the spirit is uncontrolled (an elemental) or vanishes (a nature spirit).
 *
 * The book does not say what a tie with successes does. Here it is read as "the controller has not been beaten": nothing
 * changes and the card says the book is silent — the GM decides, and can run another contest.
 */

import { ElementSpirits } from './element-spirits.mjs';
import { WuFa } from './wu-fa.mjs';

const int = v => Math.trunc(Number(v) || 0);

export const SpiritControl = {
  /** Both Conjuring Tests are against the spirit's Force (at least 2, the system's TN floor). */
  tn: force => Math.max(2, int(force)),

  /**
   * Whose Conjuring Test is it? The controller adds Charisma ("the summoner of the spirit also adds Charisma dice").
   * `focusDice` is what a spirit/power focus adds (asked at the roll, never added unseen).
   */
  pool({ conjuring = 0, charisma = 0, focusDice = 0, isController = false } = {}) {
    return Math.max(0, int(conjuring)) + (isController ? Math.max(0, int(charisma)) : 0) + Math.max(0, int(focusDice));
  },

  /** "Only a shaman can try to control a nature spirit; only a mage can try to control an elemental." Said, never refused. */
  mayControl(spiritType, tradition, sys = null, typeKey = '') {
    // "Only a magician who can summon spirits of the elements can attempt to control one" (MitS p.105); a wu fa only their stem's.
    if (spiritType === 'element') {
      if (!ElementSpirits.canConjure(sys)) return { ok: false, why: 'only a magician who can summon spirits of the elements can try to control one (MitS p.105)' };
      const stem = WuFa.spiritWarning(sys, 'element', typeKey);
      return stem ? { ok: false, why: stem } : { ok: true, why: '' };
    }
    const t = String(tradition ?? '').toLowerCase();
    if (!t) return { ok: true, why: '' };
    const shaman = /shaman/.test(t), mage = /mage|hermetic/.test(t);
    if (spiritType === 'elemental' && !mage) return { ok: false, why: 'only a mage can try to control an elemental (SR3 p.189)' };
    if (spiritType === 'nature' && !shaman) return { ok: false, why: 'only a shaman can try to control a nature spirit (SR3 p.189)' };
    return { ok: true, why: '' };
  },

  /**
   * The contest's result. `hits` = `{ challenger, controller }` successes.
   * @returns {{ kind:'held'|'taken'|'neither'|'tie', services:number, challengerDrain:boolean, controllerDrain:boolean, fate:''|'uncontrolled'|'vanishes' }}
   */
  resolve({ challenger = 0, controller = 0 } = {}, spiritType = 'elemental') {
    const c = Math.max(0, int(challenger)), k = Math.max(0, int(controller));
    if (c === 0 && k === 0) {
      return { kind: 'neither', services: 0, challengerDrain: true, controllerDrain: true, fate: spiritType === 'elemental' ? 'uncontrolled' : 'vanishes' };
    }
    if (k > c) return { kind: 'held', services: 0, challengerDrain: true, controllerDrain: false, fate: '' };
    if (c > k) return { kind: 'taken', services: c - k, challengerDrain: true, controllerDrain: true, fate: '' };
    return { kind: 'tie', services: 0, challengerDrain: false, controllerDrain: false, fate: '' };
  },

  /** The card line for a result. */
  note(r, { challenger = 'The challenger', controller = 'the controller', spirit = 'the spirit' } = {}) {
    switch (r.kind) {
      case 'held': return `${controller} keeps control of ${spirit}. ${challenger} makes a Drain Resistance Test as if summoning it (SR3 p.189).`;
      case 'taken': return `${challenger} takes control of ${spirit} — ${r.services} service${r.services === 1 ? '' : 's'} (one per net success). Both ${challenger} and ${controller} make Drain Resistance Tests (SR3 p.189).`;
      case 'neither': return `Neither side rolled a success: both check for Drain, and ${spirit} ${r.fate === 'uncontrolled' ? 'becomes uncontrolled' : 'vanishes'} (SR3 p.189).`;
      default: return `A tie: the book is silent (SR3 p.189) — ${controller} has not been beaten, so nothing changes unless the GM rules otherwise.`;
    }
  },
};
