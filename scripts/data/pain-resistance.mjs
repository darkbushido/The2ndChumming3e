/**
 * Pain Resistance against pain itself · *SR3 p.170* (TODO 226). Pure — no Foundry.
 *
 * > "Pain Resistance also allows you to resist pain from torture, magic, illness and so on. The level is
 * > subtracted from your target numbers to resist pain, such as a Body or Willpower Test against the
 * > symptoms of a painful disease, interrogation, torture, and so on."
 *
 * - ⚠ **Offered, never applied.** Nothing can tell a Body Test against a painful disease from any other
 *   Body Test, so the roller ticks a box on the roll dialog (the toxin-dice pattern, TODO 98).
 * - Only **Body** and **Willpower** tests are named, so the box is enabled for those two attributes.
 * - ⚠ This is separate from the wound-modifier offset (`SR3EActor.painAdjustedBoxes`) — the same level, a
 *   different use; neither feeds the other.
 * - The book states no floor. The maintainer chose (2026-12-09) to clamp at the general minimum TN of 2,
 *   and the dialog states the clamped result.
 */
export const PainResistance = {
  /** The attributes the book names for a test against pain. */
  ATTRIBUTES: ['body', 'willpower'],

  MIN_TN: 2,

  /** Does the offer apply to a roll on this attribute? */
  applies(attr) {
    return PainResistance.ATTRIBUTES.includes(String(attr ?? '').toLowerCase());
  },

  /** The level as a non-negative whole number. */
  level(n) {
    return Math.max(0, Math.trunc(Number(n) || 0));
  },

  /**
   * The TN with the level subtracted, clamped at 2, plus what was really taken off.
   * @returns {{ tn:number, delta:number }} `delta` ≤ 0 — the change the box applies.
   */
  reduce(tn, level) {
    const t = Math.trunc(Number(tn) || 0), lvl = PainResistance.level(level);
    const next = Math.max(PainResistance.MIN_TN, t - lvl);
    return { tn: Math.min(t, next), delta: Math.min(0, next - t) };
  },

  /** The checkbox text. */
  label(level) {
    return `Resisting pain: −${PainResistance.level(level)} TN (Pain Resistance, SR3 p.170)`;
  },
};
