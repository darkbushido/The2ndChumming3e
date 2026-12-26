/**
 * What an astral fighter rolls · SR3 p.173-176, p.191. Pure.
 */
export class AstralCombat {
  /**
   * The physical Attribute's stand-in · SR3 p.173: a PROJECTING character (or a spirit in astral form,
   * `astralMode === 'astral'`) has Charisma for Strength; a dual being keeps Strength (p.174).
   */
  static strengthAttr(astralMode = '') {
    return astralMode === 'astral' ? 'charisma' : 'strength';
  }

  /**
   * The actor a weapon focus's STR code is read against · SR3 p.191: in astral combat the focus's Power
   * uses Charisma instead of Strength. A dual being reads its own Strength.
   */
  static focusReader(actor, astralMode = '') {
    if (astralMode !== 'astral') return actor;
    const cha = Math.max(1, actor?.system?.attributes?.charisma?.base ?? 1);
    return { system: { attributes: { strength: { value: cha } } } };
  }

  /**
   * Which skill (or Force) is rolled · SR3 p.174: armed skill with a weapon focus, Unarmed Combat
   * without, or Sorcery in place of either; a spirit in astral form rolls its Force.
   * `weapon` is `{ skillName, skillDice, isDefault }` or null; `unarmed` / `sorcery` are
   * `{ name, dice }` or null. Returns `{ skillName, skillDice, isDefault }`.
   */
  static skill({ spiritForce = null, astralForm = false, weapon = null, unarmed = null, sorcery = null, defaultDice = 1 } = {}) {
    const force = Number(spiritForce) || 0;
    if (astralForm && force > 0) return { skillName: 'Force', skillDice: force, isDefault: false };
    const own = weapon
      ? (weapon.isDefault ? null : { name: weapon.skillName, dice: weapon.skillDice })
      : unarmed;
    if (sorcery && (!own || sorcery.dice > own.dice)) return { skillName: sorcery.name, skillDice: sorcery.dice, isDefault: false };
    if (own) return { skillName: own.name, skillDice: own.dice, isDefault: false };
    if (weapon) return { skillName: weapon.skillName, skillDice: weapon.skillDice, isDefault: true };
    return { skillName: 'Unarmed Combat (defaulting)', skillDice: Math.max(1, Number(defaultDice) || 1), isDefault: true };
  }
}
