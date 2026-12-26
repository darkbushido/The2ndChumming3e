/**
 * A materialized spirit's physical attack · SR3 pp.264-268, MitS pp.105-106, 136-137. Pure — no Foundry.
 *
 * - Materialized spirits attack physically with their **Reaction** (p.264; the statistics key, p.265: Reaction is "used for physical
 *   attacks by the being"). They have no Unarmed Combat skill to roll and none to default from. They do get a Combat Pool (p.266).
 * - The Damage Code and any Reach are the printed "Attacks" line: `(F-2)M`, `(F+4)S, +1 Reach`, `(F)S Stun`, `(STR)M`.
 * - Air elementals ("As powers") and wind spirits have no physical attack at all, only powers.
 *
 * A spirit the GM has given a combat skill rolls that skill as anyone does.
 */
const FLAG = 'The2ndChumming3e';
const flag = (actor, key) => actor?.getFlag?.(FLAG, key) ?? actor?.flags?.[FLAG]?.[key];

export const SpiritAttack = {
  PAGE: 'SR3 p.265',

  isSpirit(actor) { return !!flag(actor, 'isSpirit'); },

  /** The printed line → `{ damage, reach }`, or null when it gives no physical attack. A (STR) code is left for the damage parser. */
  parse(printed, force = 0) {
    const m = /^\s*\(\s*(F|STR)\s*([+\-\u2013]\s*\d+)?\s*\)\s*([LMSD])(\s*Stun)?/i.exec(String(printed ?? ''));
    if (!m) return null;
    const mod   = Number(String(m[2] ?? '0').replace(/\s/g, '').replace('\u2013', '-')) || 0;
    const power = m[1].toUpperCase() === 'F' ? String(Math.max(0, (Number(force) || 0) + mod))
      : `(STR${mod ? (mod > 0 ? `+${mod}` : mod) : ''})`;
    const reach = /([+\-]\d+)\s*Reach/i.exec(printed);
    return { damage: `${power}${m[3].toUpperCase()}${m[4] ? ' Stun' : ''}`, reach: reach ? Number(reach[1]) : 0 };
  },

  /** This spirit's own attack → `{ damage, reach, powersOnly }`, or null for anyone who is not a spirit (or has no printed line). */
  of(actor) {
    if (!SpiritAttack.isSpirit(actor)) return null;
    const printed = flag(actor, 'attack');
    if (!printed) return null;
    const hit = SpiritAttack.parse(printed, flag(actor, 'force'));
    if (!hit || flag(actor, 'spiritTypeKey') === 'wind_spirit') return { damage: null, reach: 0, powersOnly: true };
    return { ...hit, powersOnly: false };
  },

  /** The dice of its physical attack: its Reaction. Null for anyone who is not a spirit. */
  dice(actor) {
    if (!SpiritAttack.isSpirit(actor)) return null;
    const r = actor.system?.attributes?.reaction;
    return Math.max(1, Number(r?.value ?? r?.base) || 0);
  },
};
