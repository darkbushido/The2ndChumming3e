/**
 * Orthodox (SR3 core) cybercombat maneuvers, and Slow — SR3 pp.224-225, p.222 · TODO 405. Pure.
 *
 * - A maneuver is a Simple Action and an **Opposed Test**: the maneuvering icon's Evasion against the opposing icon's
 *   Sensor. IC substitutes the host's Security Value for either attribute. A **Cloak** utility lowers the maneuvering icon's
 *   target number; **Lock-On** lowers the opposing icon's. Hacking Pool may be added (p.224).
 * - **Evade Detection:** net successes are the turns the icon stays hidden. IC re-detects it in that many turns, shortened by
 *   1 for each point added to its security tally meanwhile (p.225).
 * - **Parry Attack:** a win raises the TN of attacks against the icon by the net successes, until the opposing icon's next
 *   attack; kept through the opponent's position attack; lost when either icon evades detection (p.225).
 * - **Position Attack:** a win lets the icon lower the TN of its next attack, or raise its Power, by the net successes;
 *   if the OPPOSING icon wins, that icon gets the bonus (p.225).
 * - **Slow** (p.222): Security Value against the Slow Rating; each 2 net successes costs the IC 1 action; proactive IC only.
 */

export const MANEUVERS = {
  evade:    { label: 'Evade Detection', page: 'SR3 p.225' },
  parry:    { label: 'Parry Attack',    page: 'SR3 p.225' },
  position: { label: 'Position Attack', page: 'SR3 p.225' },
};

const whole = n => Math.max(0, Math.floor(Number(n) || 0));
const tn = n => Math.max(2, Math.round(Number(n) || 0));

/** The best working utility of a name loaded (Cloak, Lock-On) → its rating, 0 if none. `match` is a RegExp on the name. */
export function utilityRating(items, match) {
  return Math.max(0, ...[...(items ?? [])]
    .filter(i => i.type === 'program' && match.test(i.name ?? '') && !i.system?.tarState)
    .map(i => whole(i.system?.rating)));
}

export const OrthodoxManeuvers = {
  MANEUVERS,
  CLOAK: /^\s*cloak\b/i,
  LOCK_ON: /^\s*lock[\s-]*on\b/i,

  /**
   * The two sides of the Opposed Test. `mover` = { evasion, cloak, cm }, `other` = { sensor, lockOn, cm }; `cm` is each icon's
   * own Condition Monitor modifier on its test. → { atkDice, atkTN, defDice, defTN }.
   */
  sides(mover, other) {
    const ev = whole(mover?.evasion), se = whole(other?.sensor);
    return {
      atkDice: ev,
      atkTN:   tn(se - whole(mover?.cloak) + whole(mover?.cm)),
      defDice: se,
      defTN:   tn(ev - whole(other?.lockOn) + whole(other?.cm)),
    };
  },

  /**
   * Who won. The maneuvering icon needs MORE successes (none at all always fails); a tie fails. → { winner, net } where
   * `winner` is 'mover' | 'other' | 'none'. The opposing icon only "wins" for position attack's benefit.
   */
  outcome(atkHits, defHits) {
    const a = whole(atkHits), d = whole(defHits);
    if (a > d) return { winner: 'mover', net: a - d };
    if (d > a) return { winner: 'other', net: d - a };
    return { winner: 'none', net: 0 };
  },

  /** Turns an icon stays hidden from IC: net successes less 1 per tally point added meanwhile (p.225). */
  evadeTurns(net, tallyAdded = 0) {
    return Math.max(0, whole(net) - whole(tallyAdded));
  },

  /* ── The bonus an icon carries until its next attack: `{ parry, position }` ── */
  EMPTY: { parry: null, position: null, evadingTurns: 0 },

  stance(s) {
    return { parry: s?.parry ?? null, position: s?.position ?? null, evadingTurns: whole(s?.evadingTurns) };
  },

  /** A parry that was won: attacks against this icon by `against` (blank = anyone) take +net TN. */
  withParry(s, net, against = '') {
    return { ...OrthodoxManeuvers.stance(s), parry: { net: whole(net), against: String(against ?? '') } };
  },

  /** A position bonus (either icon's): `mode` 'tn' lowers the next attack's TN, 'power' raises its Power. */
  withPosition(s, mode, net) {
    return { ...OrthodoxManeuvers.stance(s), position: { mode: mode === 'power' ? 'power' : 'tn', net: whole(net) } };
  },

  /** An icon evading detection. Either icon's success ends every parry bonus (p.225): call for BOTH stances. */
  afterEvade(s, { evader = false, turns = 0 } = {}) {
    return { ...OrthodoxManeuvers.stance(s), parry: null, evadingTurns: evader ? whole(turns) : 0 };
  },

  /** The TN added to an attack against a parrying icon (`attackerRef` is who attacks). */
  parryTN(targetStance, attackerRef = '') {
    const p = targetStance?.parry;
    if (!p) return 0;
    return !p.against || !attackerRef || p.against === attackerRef ? whole(p.net) : 0;
  },

  /** What an icon's own position bonus does to its next attack: `{ tn: -n | 0, power: +n | 0 }`. */
  positionEffect(s) {
    const p = s?.position;
    if (!p) return { tn: 0, power: 0 };
    return p.mode === 'power' ? { tn: 0, power: whole(p.net) } : { tn: -whole(p.net), power: 0 };
  },

  /** After an attack: the attacker's position bonus is spent, and the target's parry bonus is (p.225). */
  afterAttack(attackerStance, targetStance, attackerRef = '') {
    const spent = OrthodoxManeuvers.parryTN(targetStance, attackerRef) > 0;
    return {
      attacker: { ...OrthodoxManeuvers.stance(attackerStance), position: null },
      target:   spent ? { ...OrthodoxManeuvers.stance(targetStance), parry: null } : OrthodoxManeuvers.stance(targetStance),
    };
  },

  /* ── Slow (SR3 p.222) ── */

  /**
   * Slow's Opposed Test (SR3 p.222; SR3 p.39): each side rolls its own Rating against a TN equal to the other's, never under 2 —
   * the Slow Rating's dice against the Security Value, the Security Value's dice against the Slow Rating. `mods` is what the
   * decker's own tests carry (wounds, Condition Monitor, recorded bonus).
   */
  slowTest({ rating, securityValue, mods = 0 }) {
    const sv = whole(securityValue), r = whole(rating);
    return { deckerDice: Math.max(1, r), deckerTN: Math.max(2, sv + (Number(mods) || 0)), icDice: Math.max(1, sv), icTN: Math.max(2, r) };
  },

  /** Reactive IC is not vulnerable to Slow. */
  slowWorks(proactive) {
    return proactive !== false;
  },

  /** → { lost, net } — the IC loses 1 action per 2 net successes, only if the Slow wins. */
  slowOutcome(slowHits, icHits) {
    const net = whole(slowHits) - whole(icHits);
    return net > 0 ? { net, lost: Math.floor(net / 2) } : { net: 0, lost: 0 };
  },
};
