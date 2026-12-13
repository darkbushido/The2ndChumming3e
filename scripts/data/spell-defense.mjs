/**
 * Spell Defense: who is protected, and how far · SR3 p.183 (TODO 370).
 *
 * > "Only subjects on the same plane as the magician—astral or physical—and within a distance equal to the
 * > caster's Magic Attribute x 100 meters, can be protected. A character can protect a maximum number of
 * > subjects equal to their Sorcery Skill Rating."
 *
 * The maintainer's rulings (TODO 370): a mage who is not protecting the target (or is out of range / on another
 * plane) is still offered, marked with the reason; defense successes come off only the protected targets' counts.
 */
export const SpellDefense = {
  maxSubjects(sorceryRating) {
    return Math.max(0, Math.floor(Number(sorceryRating) || 0));
  },

  /** Metres a subject may be from the magician. */
  range(magic) {
    return Math.max(0, Math.floor(Number(magic) || 0)) * 100;
  },

  /** `system.astralMode` → the planes the character is on. Perceiving ('dual') is on both. */
  planes(astralMode) {
    if (astralMode === 'astral') return ['astral'];
    if (astralMode === 'dual') return ['physical', 'astral'];
    return ['physical'];
  },

  samePlane(a, b) {
    const other = SpellDefense.planes(b);
    return SpellDefense.planes(a).some(p => other.includes(p));
  },

  /** Why this subject cannot be protected by this mage, as short strings ([] = fine). An unknown distance passes. */
  problems({ magic, distance = null, mode = '', subjectMode = '' }) {
    const out = [];
    if (!SpellDefense.samePlane(mode, subjectMode)) out.push('other plane');
    const max = SpellDefense.range(magic);
    if (distance !== null && distance > max) out.push(`${Math.round(distance)} m, limit ${max} m`);
    return out;
  },

  /** The targets this mage is protecting. */
  covered(subjects, targetIds) {
    const set = new Set(subjects ?? []);
    return (targetIds ?? []).filter(id => set.has(id));
  },

  /**
   * Take a Spell Defense roll off the protected targets. A mage protecting none of them was allowed anyway
   * (the warned button), so it comes off every target, as one dice pool against the spell.
   */
  reduce(reductions, { subjects, targetIds, successes }) {
    const mine = SpellDefense.covered(subjects, targetIds);
    const next = { ...(reductions ?? {}) };
    for (const id of (mine.length ? mine : targetIds ?? [])) next[id] = (next[id] ?? 0) + successes;
    return next;
  },

  /** The caster's successes left against one target. */
  left(hits, reductions, id) {
    return Math.max(0, (hits ?? 0) - (reductions?.[id] ?? 0));
  },
};
