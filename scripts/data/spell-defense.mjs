/**
 * Spell Defense: who is protected, and how far · SR3 p.183 (TODO 370).
 *
 * > "Only subjects on the same plane as the magician—astral or physical—and within a distance equal to the
 * > caster's Magic Attribute x 100 meters, can be protected. A character can protect a maximum number of
 * > subjects equal to their Sorcery Skill Rating."
 *
 * The maintainer's rulings (TODO 370): a mage who is not protecting the target (or is out of range / on another
 * plane) is still offered, marked with the reason; defense successes come off only the protected targets' counts.
 *
 * TODO 386:
 * - A ward's creator may add Spell Defense dice to defend it "no matter where he is" (SR3 p.176) — no range,
 *   plane or barrier warning then (the maintainer: the specific rule beats MitS p.83).
 * - "Ranged critter powers, spell defense, shielding and any other use of a Magical Skill will not work through a
 *   barrier" (MitS p.83). The maintainer: warn when the straight line from mage to subject crosses a ward's edge.
 *   A ward's creator is unaffected by it (SR3 p.174), and a ward is not a barrier to defending itself.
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

  /**
   * Does the straight line `from` → `to` cross the edge of a circular ward? Points and radius share one unit
   * (canvas pixels). Both inside never crosses; both outside crosses when the line passes through the circle.
   */
  crossesWard(from, to, center, radius) {
    if (!(radius > 0)) return false;
    const inside = p => Math.hypot(p.x - center.x, p.y - center.y) < radius;
    const a = inside(from), b = inside(to);
    if (a || b) return a !== b;
    const dx = to.x - from.x, dy = to.y - from.y;
    const len2 = dx * dx + dy * dy;
    const k = len2 ? Math.max(0, Math.min(1, ((center.x - from.x) * dx + (center.y - from.y) * dy) / len2)) : 0;
    return inside({ x: from.x + k * dx, y: from.y + k * dy });
  },

  /**
   * MitS p.83: is there a ward between them? `wards` = `{ ref, creatorRef, center, radius }`. The mage's own
   * wards never block (SR3 p.174), and neither does the ward being defended.
   */
  throughBarrier({ from, to, wards, mageRef, subjectRef }) {
    if (!from || !to) return false;
    return (wards ?? []).some(w => w.creatorRef !== mageRef && w.ref !== subjectRef
      && SpellDefense.crossesWard(from, to, w.center, w.radius));
  },

  /**
   * Why this subject cannot be protected by this mage, as short strings ([] = fine). An unknown distance passes.
   * `isWard` — a ward is dual-natured (MitS p.83), so any plane reaches it; `ownWard` — the mage made it (p.176).
   */
  problems({ magic, distance = null, mode = '', subjectMode = '', isWard = false, ownWard = false, throughBarrier = false }) {
    if (ownWard) return [];
    const out = [];
    if (!isWard && !SpellDefense.samePlane(mode, subjectMode)) out.push('other plane');
    const max = SpellDefense.range(magic);
    if (distance !== null && distance > max) out.push(`${Math.round(distance)} m, limit ${max} m`);
    if (throughBarrier) out.push('through a barrier');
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
