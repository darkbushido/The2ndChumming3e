/**
 * Orthodox IC options — Matrix pp.83-86 (TODO 441). Pure. Matrix Defragged uses none of this.
 *
 * - **Armor** (p.85): the Power of any attack against the IC is 2 lower; 4 against an area utility (p.83).
 * - **Shield** (p.86): +2 to every test to hit it. A penetration utility ignores it; a chaser utility takes +4 (p.83).
 * - **Shift** (p.86): +2 to every test to hit it. A chaser utility ignores it; a penetration utility takes +4 (pp.84-85).
 *   Shield and shift are incompatible (p.85), as are penetration and chaser on one utility (pp.83, 85).
 * - **Expert offense / defense** (p.86): rating 1-3, incompatible with each other. Each point of offense is +1 die on the
 *   IC's Attack Tests and −1 die on its Damage Resistance Tests; defense is the reverse.
 * - **Cascading** (pp.85-86), proactive IC only: a missed Attack Test adds 1 to the Security Value dice for later attacks;
 *   a hit that is fully resisted or neutralised adds 1 to the IC's Rating. Both add up, each to the Cascading IC Table's maximum.
 * - **Trap** (pp.86-87): destroyed (crashed) in cybercombat, the IC triggers the IC linked to it, which at once pursues the icon
 *   that did it; neutralised without being destroyed, it triggers nothing. Only the triggering IC needs the option.
 * - **Party cluster** (p.86): IC grouped on one trigger step, their Ratings together at most Security Value × 2. Each attacks at
 *   +1 TN per other piece; the intruder's TN to hit any of them is + the number of pieces, except with an area utility. Both
 *   stay after one is crashed, so the number is stored, not counted. Members, grouping and activation are the GM's.
 *
 * Nothing here refuses: an illegal combination is applied as ticked and warned about.
 */

const whole = n => Math.max(0, Math.floor(Number(n) || 0));
const signed = n => (n < 0 ? `−${-n}` : `+${n}`);

export const MAX_EXPERT = 3;

/** Cascading IC Table (p.86): the most each track may rise → `percent` of its original value or `least`, whichever is higher. */
export const CASCADE_TABLE = Object.freeze({
  Blue:   { percent: 0,   least: 1 },
  Green:  { percent: 25,  least: 2 },
  Orange: { percent: 50,  least: 3 },
  Red:    { percent: 100, least: 4 },
});

export const OrthodoxICOptions = {
  MAX_EXPERT,

  /** An IC's options from its system data; a document saved before they existed reads as none. */
  read(sys) {
    const o = sys?.orthodoxOptions ?? {};
    return {
      armor: !!o.armor, shield: !!o.shield, shift: !!o.shift,
      expertOffense: whole(o.expertOffense), expertDefense: whole(o.expertDefense),
      cascading: !!o.cascading,
      trapLinks: [...(o.trapLinks ?? [])].filter(Boolean),
      partySize: whole(o.partySize),
    };
  },

  /** How far a cascading IC has climbed `{ dice, rating }`; nothing for IC that does not cascade. */
  cascaded(sys) {
    const on = !!sys?.orthodoxOptions?.cascading;
    return { dice: on ? whole(sys.orthodoxCascade?.dice) : 0, rating: on ? whole(sys.orthodoxCascade?.rating) : 0 };
  },

  /** The most a track may rise from `original` on a host of this code; null off the table (the GM rules). Fractions drop. */
  cascadeCap(code, original) {
    const row = CASCADE_TABLE[code];
    return row ? Math.max(row.least, Math.floor(whole(original) * row.percent / 100)) : null;
  },

  /** What an attack's result raises: 'dice' on a miss, 'rating' on a hit that did nothing, else null. */
  cascadeTrigger({ attackHits, neutralised = false }) {
    if (!whole(attackHits)) return 'dice';
    return neutralised ? 'rating' : null;
  },

  /** One step of a track → `{ from, to, cap, atMax, original }`. `original` is the Security Value or the IC's own Rating. */
  cascadeStep(sys, { code, securityValue, track }) {
    const original = track === 'dice' ? whole(securityValue) : whole(sys?.rating);
    const from = OrthodoxICOptions.cascaded(sys)[track];
    const cap = OrthodoxICOptions.cascadeCap(code, original);
    const atMax = cap !== null && from >= cap;
    return { from, to: atMax ? from : from + 1, cap, atMax, original };
  },

  /** What the book does not allow, as lines to show. */
  warnings(o, { penetration = false, chaser = false } = {}) {
    const out = [];
    if (o.shield && o.shift) out.push('Shield and shift are incompatible (Matrix p.85): both are applied as ticked.');
    if (o.expertOffense && o.expertDefense) out.push('Expert offense and expert defense are incompatible (Matrix p.86): both are applied.');
    if (o.expertOffense > MAX_EXPERT || o.expertDefense > MAX_EXPERT) out.push(`An expert rating is at most ${MAX_EXPERT} (Matrix p.86).`);
    if (penetration && chaser) out.push('Penetration and chaser cannot be on the same utility (Matrix pp.83, 85).');
    return out;
  },

  /** The pieces in the party cluster; under 2 is no cluster. */
  cluster(o) {
    return o.partySize >= 2 ? o.partySize : 0;
  },

  /** What a party IC adds to the TN of its own attacks: +1 per other piece. */
  partyAttackTN(o) {
    return Math.max(0, OrthodoxICOptions.cluster(o) - 1);
  },

  /** The decker's extra target number to hit this IC → `{ mod, lines }`. */
  toHit(o, { penetration = false, chaser = false, area = false } = {}) {
    let mod = 0;
    const lines = [];
    if (o.shield) {
      const n = penetration ? 0 : chaser ? 4 : 2;
      mod += n;
      lines.push(n ? `Shield ${signed(n)} TN${chaser ? ' (chaser utility)' : ''}` : 'Shield: defeated by penetration');
    }
    if (o.shift) {
      const n = chaser ? 0 : penetration ? 4 : 2;
      mod += n;
      lines.push(n ? `Shift ${signed(n)} TN${penetration ? ' (penetration utility)' : ''}` : 'Shift: defeated by chaser');
    }
    const party = OrthodoxICOptions.cluster(o);
    if (party) {
      mod += area ? 0 : party;
      lines.push(area ? 'Party cluster: defeated by area utility' : `Party cluster of ${party} ${signed(party)} TN`);
    }
    return { mod, lines };
  },

  /** How much Armor takes off the Power of an attack on this IC. */
  armor(o, { area = false } = {}) {
    return o.armor ? (area ? 4 : 2) : 0;
  },

  /** The IC's Damage Resistance Test dice from the host's Security Value → `{ dice, lines }`. Never below 1. */
  resistance(o, securityValue) {
    const lines = [];
    if (o.expertDefense) lines.push(`Expert defense +${o.expertDefense} ${o.expertDefense === 1 ? 'die' : 'dice'}`);
    if (o.expertOffense) lines.push(`Expert offense −${o.expertOffense} ${o.expertOffense === 1 ? 'die' : 'dice'}`);
    return { dice: Math.max(1, whole(securityValue) + o.expertDefense - o.expertOffense), lines };
  },

  /** The IC's Attack Test dice from the host's Security Value → `{ dice, lines }`. Never below 1. */
  attack(o, securityValue) {
    const lines = [];
    if (o.expertOffense) lines.push(`Expert offense +${o.expertOffense} attack ${o.expertOffense === 1 ? 'die' : 'dice'}`);
    if (o.expertDefense) lines.push(`Expert defense −${o.expertDefense} attack ${o.expertDefense === 1 ? 'die' : 'dice'}`);
    return { dice: Math.max(1, whole(securityValue) + o.expertOffense - o.expertDefense), lines };
  },

  /**
   * Everything the decker's attack window and card show for one IC: `{ tn, armor, dice, lines, warnings }` — `tn` is added to
   * the attack TN, `armor` comes off the Power on the IC's test, `dice` is that test's pool.
   */
  defending(sys, { securityValue, penetration = false, chaser = false, area = false } = {}) {
    const o = OrthodoxICOptions.read(sys);
    const hit = OrthodoxICOptions.toHit(o, { penetration, chaser, area });
    const armor = OrthodoxICOptions.armor(o, { area });
    const res = OrthodoxICOptions.resistance(o, securityValue);
    const lines = [...hit.lines, ...(armor ? [`Armor −${armor} Power${area ? ' (area utility)' : ''}`] : []), ...res.lines];
    return { tn: hit.mod, armor, dice: res.dice, lines, warnings: OrthodoxICOptions.warnings(o, { penetration, chaser }) };
  },

  /** Everything an IC's own attack window pre-fills: `{ dice, rating, tn, lines, warnings }`. */
  attacking(sys, { securityValue } = {}) {
    const o = OrthodoxICOptions.read(sys);
    const atk = OrthodoxICOptions.attack(o, securityValue);
    const up = OrthodoxICOptions.cascaded(sys);
    const lines = [...atk.lines, ...(up.dice ? [`Cascading +${up.dice} attack ${up.dice === 1 ? 'die' : 'dice'}`] : []),
      ...(up.rating ? [`Cascading +${up.rating} Rating`] : [])];
    const party = OrthodoxICOptions.partyAttackTN(o);
    if (party) lines.push(`Party cluster of ${o.partySize} +${party} TN`);
    const warnings = OrthodoxICOptions.warnings(o);
    if (o.cascading && sys?.orthodoxProactive === false) warnings.push('Only proactive IC cascades (Matrix p.85).');
    return { dice: atk.dice + up.dice, rating: Math.max(1, whole(sys?.rating) || 1) + up.rating, tn: party, lines, warnings };
  },
};
