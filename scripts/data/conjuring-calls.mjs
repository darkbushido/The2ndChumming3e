/**
 * Conjuring in time · *SR3 pp.186-188* (TODO 421): the hours of the summoning ritual and an interrupted one, calling a bound
 * spirit and sending it on stand-by, the extra service a day present costs, and an elemental whose master falls.
 * ⚠ Offer, never apply: every figure here is shown on a card; the GM's clock and the GM's word decide. Pure.
 */
import { Conjuring } from './conjuring-extras.mjs';

const num = v => Number(v) || 0;
const nat = v => Math.max(0, Math.trunc(num(v)));

/** The Force (6) Test an uncontrolled elemental makes: Force dice, target number 6 (p.186). */
export const UNCONTROLLED_TN = 6;

export const ConjuringCalls = {
  UNCONTROLLED_TN,

  /**
   * The summoning ritual: Force hours, an Exclusive Action, the Conjuring Test made at the END; interrupted, it fails by
   * itself and the summoner still resists Drain (p.186). `hoursDone` = hours worked so far.
   */
  ritual({ force, hoursDone = 0, interrupted = false } = {}) {
    const total = Conjuring.summonHours(force), done = Math.min(total, nat(hoursDone));
    const complete = !interrupted && done >= total;
    return {
      hours: total, hoursLeft: Math.max(0, total - done), complete,
      testNow: complete,                 // the Conjuring Test only after the last hour
      fails: !!interrupted,              // an interrupted ritual fails automatically …
      drain: true,                       // … and the Drain Resistance Test is owed either way
    };
  },

  /**
   * Calling a spirit it owes services to. An elemental: an Exclusive Complex Action, and several of one element may come
   * together on the same action (p.187). A nature spirit placed on stand-by: a Simple Action, not Exclusive (p.186), and only
   * while the shaman is in its domain.
   */
  call: kind => (kind === 'nature'
    ? { cost: 'simple', exclusive: false, action: 'callNatureSpirit', label: 'Call a nature spirit on stand-by', page: 'SR3 p.186' }
    : { cost: 'complex', exclusive: true, action: 'callElemental', label: 'Call a bound elemental', page: 'SR3 p.187' }),

  /** More than one elemental may answer one call if they are all of one element (p.187). */
  callTogether: elements => {
    const list = (elements ?? []).map(e => String(e ?? '').toLowerCase()).filter(Boolean);
    return list.length > 0 && list.length === (elements ?? []).length && new Set(list).size === 1;
  },

  /** Hours between two world-clock readings in seconds; never negative. */
  hoursBetween: (fromSeconds, toSeconds) => Math.max(0, (num(toSeconds) - num(fromSeconds)) / 3600),

  /** Extra services owed for the time an elemental stood present (every full 24 hours, even on another service, p.187), less those already charged. */
  idleDue: (hoursPresent, alreadyCharged = 0) => Math.max(0, Conjuring.idleServices(hoursPresent) - nat(alreadyCharged)),

  /** Services left after the idle charge; never below 0. */
  afterIdle: (services, due) => Math.max(0, nat(services) - nat(due)),

  /**
   * An elemental is uncontrolled when its master is killed or knocked unconscious while it is present, or the summoning's Drain
   * does that to them (pp.186-187). A spirit on stand-by is not present.
   */
  uncontrolled: ({ present = false, masterDown = false } = {}) => !!present && !!masterDown,

  /** The test it makes: its Force in dice against 6. One success: it sees its chance and flees. */
  uncontrolledTest: force => ({ dice: nat(force), tn: UNCONTROLLED_TN }),

  /** No success: it attacks its former master; if they are dead, it rampages through the nearest living beings until killed, banished or controlled (p.186). */
  uncontrolledOutcome: (successes, masterDead = false) => (nat(successes) >= 1 ? 'flees' : masterDead ? 'rampage' : 'attacks'),

  /** An elemental that vanished at Force 0 (Aid Sorcery, Spell Sustaining) is called again with another Exclusive Complex Action and returns at full Force (p.187). */
  recall: ({ vanished = false, force = 0 } = {}) => ({ needsCall: !!vanished, action: 'callElemental', force: nat(force) }),

  /* ── TODO 641: the radius, a bound sustaining spirit, nature spirits, the Charisma limit ────────────────────── */

  /** A called elemental stays within the radius; forced out, any services it still owes are cancelled (p.187). Remote Service and stand-by are exempt. */
  withinRadius: (distanceM, radiusM, { remote = false } = {}) => !!remote || num(distanceM) <= nat(radiusM),

  /** Days (fractional) since a spirit was bound to a spell, from the world clock in seconds. */
  daysBetween: (fromSeconds, toSeconds) => Math.max(0, (num(toSeconds) - num(fromSeconds)) / 86400),

  /** A bound sustaining spirit loses a point of Force each day or part of one, for good; at 0 it is consumed and the spell ends (p.187). */
  bound: ({ force, days }) => {
    const left = Math.max(0, nat(force) - Math.ceil(Math.max(0, num(days))));
    return { force: left, lost: nat(force) - left, consumed: left <= 0, spellEnds: left <= 0 };
  },

  /** A nature spirit's service is one of its powers: continual use is one service, each changed parameter another, a fight one however many foes (p.186). */
  natureCost: (changedParameters = 0) => 1 + nat(changedParameters),
  /** Only an elemental present for 24 hours uses up a further service (p.186); a nature spirit does not. */
  idleApplies: kind => kind === 'elemental',

  /** A mage at the Charisma limit who conjures another releases one of the bound ones — which simply departs (p.187). */
  mustRelease: (bound, charisma) => nat(bound) >= nat(charisma),

  /** When a Remote Service is done the elemental is free of its bond and vanishes (p.187). */
  remoteDone: () => ({ free: true, vanishes: true, services: 0 }),
};
