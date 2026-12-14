/**
 * A combat spell hitting a vehicle · SR3 p.150 (TODO 386). Pure.
 *
 * A vehicle gets no Damage Resistance Test: the damage is staged from the successes left after Spell Defense,
 * whose dice serve as that test. Mana spells do not affect vehicles, and a combat spell whose Force the vehicle's
 * Armor Rating equals or exceeds has no effect. Warned, never refused — the damage is still offered.
 */
export const VehicleSpell = {
  /** Does this hit take the damage path? Combat spells only; elemental ones are ranged attacks already. */
  damages({ targetType, isCombatSpell }) {
    return targetType === 'vehicle' && !!isCombatSpell;
  },

  warnings({ spellType, force, armor }) {
    const out = [];
    if (/mana/i.test(String(spellType ?? ''))) out.push('mana spells do not affect vehicles (SR3 p.150)');
    const a = Number(armor) || 0;
    if (a >= (Number(force) || 0)) out.push(`Armor ${a} is at least Force ${force}: no effect (SR3 p.150)`);
    return out;
  },
};
