/**
 * Orthodox IC options — Matrix pp.83-86 (TODO 441). Pure. Matrix Defragged uses none of this.
 *
 * - **Armor** (p.85): the Power of any attack against the IC is 2 lower; 4 against an area utility (p.83).
 * - **Shield** (p.86): +2 to every test to hit it. A penetration utility ignores it; a chaser utility takes +4 (p.83).
 * - **Shift** (p.86): +2 to every test to hit it. A chaser utility ignores it; a penetration utility takes +4 (pp.84-85).
 *   Shield and shift are incompatible (p.85), as are penetration and chaser on one utility (pp.83, 85).
 * - **Expert offense / defense** (p.86): rating 1-3, incompatible with each other. Each point of offense is +1 die on the
 *   IC's Attack Tests and −1 die on its Damage Resistance Tests; defense is the reverse.
 *
 * Nothing here refuses: an illegal combination is applied as ticked and warned about.
 */

const whole = n => Math.max(0, Math.floor(Number(n) || 0));
const signed = n => (n < 0 ? `−${-n}` : `+${n}`);

export const MAX_EXPERT = 3;

export const OrthodoxICOptions = {
  MAX_EXPERT,

  /** An IC's options from its system data; a document saved before they existed reads as none. */
  read(sys) {
    const o = sys?.orthodoxOptions ?? {};
    return {
      armor: !!o.armor, shield: !!o.shield, shift: !!o.shift,
      expertOffense: whole(o.expertOffense), expertDefense: whole(o.expertDefense),
    };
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

  /** The decker's extra target number to hit this IC → `{ mod, lines }`. */
  toHit(o, { penetration = false, chaser = false } = {}) {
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
    const hit = OrthodoxICOptions.toHit(o, { penetration, chaser });
    const armor = OrthodoxICOptions.armor(o, { area });
    const res = OrthodoxICOptions.resistance(o, securityValue);
    const lines = [...hit.lines, ...(armor ? [`Armor −${armor} Power${area ? ' (area utility)' : ''}`] : []), ...res.lines];
    return { tn: hit.mod, armor, dice: res.dice, lines, warnings: OrthodoxICOptions.warnings(o, { penetration, chaser }) };
  },

  /** Everything an IC's own attack window pre-fills: `{ dice, rating, tn, lines, warnings }`. */
  attacking(sys, { securityValue } = {}) {
    const o = OrthodoxICOptions.read(sys);
    const atk = OrthodoxICOptions.attack(o, securityValue);
    return { dice: atk.dice, rating: Math.max(1, whole(sys?.rating) || 1), tn: 0, lines: atk.lines, warnings: OrthodoxICOptions.warnings(o) };
  },
};
