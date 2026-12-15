/**
 * A mana spell against an astral object — a barrier (a ward) or a focus · SR3 p.176. Pure — no Foundry.
 *
 * > "If an astral object is targeted with a mana spell, either on the astral or physical plane, it resists using
 * > Force for the Damage Resistance Test. The creator of the barrier or the bonder of the focus may add Spell
 * > Defense dice to help defend it, no matter where he is. If the object takes Deadly damage, it is destroyed.
 * > Otherwise, each level of damage (L, M, S) reduces the Force by one, which the object recovers in one Combat
 * > Turn as long as it suffers no further damage."
 *
 * So: the dice are the object's Force (not an attribute it does not have); what is left after the test decides —
 * Deadly destroys it, Light, Moderate and Serious each take 1 Force, and nothing else changes. Offered, never applied.
 */
export const AstralObject = {
  /** Which targets resist with Force: a ward (an astral barrier) — and a focus, once it can be targeted. */
  isObject(targetType) { return targetType === 'ward' || targetType === 'focus'; },

  /** Does this spell, cast at this target, use the p.176 rule? A mana COMBAT spell on an astral object. */
  resistsWithForce({ targetType, spellType, isCombatSpell }) {
    return AstralObject.isObject(targetType) && /mana/i.test(String(spellType ?? '')) && !!isCombatSpell;
  },

  /** The object's dice for the Damage Resistance Test: its Force (at least 1, the system's floor for a roll). */
  dice(force) { return Math.max(1, Math.floor(Number(force) || 0)); },

  /**
   * What the damage that got through does. `level` is the staged Level left after the test (null/'' = none).
   * @returns {{destroyed:boolean, forceLoss:number}} — Deadly destroys (the whole Force), L/M/S take one.
   */
  outcome(level, force) {
    const f = Math.max(0, Math.floor(Number(force) || 0));
    if (level === 'D') return { destroyed: true, forceLoss: f };
    if (level === 'L' || level === 'M' || level === 'S') return { destroyed: false, forceLoss: Math.min(1, f) };
    return { destroyed: false, forceLoss: 0 };
  },

  /** The card line for the outcome. */
  note(level, force, name = 'The object') {
    const o = AstralObject.outcome(level, force);
    if (o.destroyed) return `💀 ${name} takes Deadly damage — destroyed (SR3 p.176). A focus loses its enchantment; a temporary ward is gone.`;
    if (o.forceLoss) return `${name}: Force −1 (SR3 p.176) — it recovers in one Combat Turn with no further damage.`;
    return `${name} holds — no damage gets through (SR3 p.176).`;
  },
};
