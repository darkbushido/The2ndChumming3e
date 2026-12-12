/**
 * Perceiving astrally · SR3 p.107, p.171-172, p.260 — TODO 373. Pure: no Foundry.
 *
 * - p.107: a Simple Action shifts perception to or from astral space (projection is Complex, p.107).
 * - p.172: whenever a perceiver does *"a completely mundane, non-magical task"* they suffer +2.
 * - p.260: dual-natured critters perceive all the time and do not take the +2.
 *
 * The system's mode `'dual'` covers both a perceiving magician and a dual-natured being; `system.dualNatured`
 * marks the latter. Astral projection (`'astral'`) is not perception.
 */

export const PAGE = 'SR3 p.172';
export const PERCEIVE_TN = 2;

/** Magic skills are not mundane tasks. */
const MAGIC_SKILL = /sorcery|conjur|assens|aura|astral|enchant|centering|banish|spellcasting/i;

export const AstralPerception = {
  PAGE, PERCEIVE_TN,

  isPerceiving(system) {
    return system?.astralMode === 'dual' && system?.dualNatured !== true;
  },

  /** The +2 (or 0) on a mundane test. */
  mundaneTN(system) {
    return AstralPerception.isPerceiving(system) ? PERCEIVE_TN : 0;
  },

  isMagicSkill(name) {
    return MAGIC_SKILL.test(String(name ?? ''));
  },

  /** The +2 for a skill roll, none for a magic skill. */
  skillTN(system, skillName) {
    return AstralPerception.isMagicSkill(skillName) ? 0 : AstralPerception.mundaneTN(system);
  },

  note(system) {
    return AstralPerception.isPerceiving(system) ? `Perceiving astrally +${PERCEIVE_TN} (p.172)` : '';
  },

  /** Is switching from `before` to `after` a shift of perception (a Simple Action)? */
  shiftsPerception(before, after) {
    const seesAstral = m => m === 'dual';
    return seesAstral(before) !== seesAstral(after) && before !== 'astral' && after !== 'astral';
  },
};
