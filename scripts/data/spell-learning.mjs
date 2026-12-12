/**
 * Learning spells and starting Spell Points · SR3 p.180, p.305, pp.55 & 60 — TODO 229. **Pure — no Foundry.**
 *
 * LEARNING (p.180): from a teacher (about 1,000¥ × Force) or a formula of your tradition (p.305: L/M/S/D =
 * Force × 50/100/500/1,000¥). A shaman needs a lodge, a mage a Sorcery library, of rating ≥ the Force.
 * A Sorcery Test at TN 2 × Force (Magic Background complementary) takes Force ÷ successes days (min 1);
 * no successes wastes Force days and costs no Karma. Instruction: each 2 successes add 1 die.
 * SPELL POINTS (pp.55, 60): 25 full / 35 aspected / none for adepts; 1 per Force; bonding a focus 1 per
 * Karma; a spirit its Force + 2 per service; extra points 25,000¥ each, 50 in all; nothing above Force 6.
 */
export const TEACHER_NUYEN_PER_FORCE = 1000;
export const FORMULA_NUYEN_PER_FORCE = { L: 50, M: 100, S: 500, D: 1000 };
export const FORMULA_DAYS = { L: 1, M: 2, S: 3, D: 7 };      // availability: Force / 24 hrs, 48, 72, 7 days
export const POINTS_PER_EXTRA_NUYEN = 25000;
export const POINT_CAP = 50;
export const FORCE_CAP = 6;
export const SPELL_POINTS = { full: 25, aspected: 35, adept: 0 };
const ASPECTED = ['Conjurer', 'Sorcerer', 'Elementalist', 'Shamanist'];

const n = v => Math.max(0, Math.floor(Number(v) || 0));
const lv = l => String(l ?? '').toUpperCase();

export const SpellLearning = {
  /** The Sorcery Test TN to learn a spell at `force`. */
  tn: force => 2 * n(force),
  /** Typical teacher's fee (living expenses extra). */
  teacherCost: force => TEACHER_NUYEN_PER_FORCE * n(force),
  /** Formula price by the spell's (highest applicable) Drain Level; 0 for an unknown level. */
  formulaCost: (level, force) => (FORMULA_NUYEN_PER_FORCE[lv(level)] ?? 0) * n(force),
  /** Formula availability as "Force/N days" text, or '' for an unknown level. */
  formulaAvailability(level, force) {
    const d = FORMULA_DAYS[lv(level)];
    return d ? `${n(force)}/${d === 1 ? '24 hrs' : d === 7 ? '7 days' : `${d * 24} hrs`}` : '';
  },
  /** Lodge (shaman) or Sorcery library (mage) rating the Force needs. */
  requiredRating: force => n(force),
  /** Dice added to the student by the teacher's Instruction Test: 1 per 2 successes. */
  instructionDice: successes => Math.floor(n(successes) / 2),
  /** Days of study: Force ÷ successes, rounded up, at least 1; a failed test wastes Force days. */
  days(force, successes) {
    const f = n(force), s = n(successes);
    return s > 0 ? Math.max(1, Math.ceil(f / s)) : f;
  },
  /** The outcome of the test: learned (Karma is owed) or wasted days. */
  outcome(force, successes) {
    const s = n(successes);
    return { learned: s > 0, days: SpellLearning.days(force, s), karmaOwed: s > 0 };
  },
};

export const SpellPoints = {
  /** Free points by the actor's Magic Type name ('Full Magician', an aspected type, 'Adept', or other). */
  allowance(magicType) {
    if (magicType === 'Full Magician') return SPELL_POINTS.full;
    if (ASPECTED.includes(magicType)) return SPELL_POINTS.aspected;
    return SPELL_POINTS.adept;
  },
  /** Free plus purchased, held to the cap of 50 (a warning, never a refusal — see `warnings`). */
  total(magicType, bought = 0) { return SpellPoints.allowance(magicType) + n(bought); },
  /** 1 point per Force; a limit taken off the cost (p.60 examples) comes off. */
  spellCost: (force, limitOff = 0) => Math.max(0, n(force) - n(limitOff)),
  /** Bonding a focus: 1 point per Karma of its bonding cost. */
  focusCost: bondingKarma => n(bondingKarma),
  /** A starting spirit: its Force + 2 per service owed. */
  spiritCost: (force, services) => n(force) + 2 * n(services),
  /** Nuyen for `bought` extra points. */
  nuyenFor: bought => n(bought) * POINTS_PER_EXTRA_NUYEN,
  /** Warnings only: over the allowance, over 50 in all, or a Force above 6. */
  warnings({ magicType = '', bought = 0, spent = 0, forces = [] } = {}) {
    const out = [], free = SpellPoints.allowance(magicType), total = free + n(bought);
    if (n(bought) && free === 0) out.push('Only full and aspected magicians may buy Spell Points.');
    if (total > POINT_CAP) out.push(`Free plus bought Spell Points (${total}) pass the creation cap of ${POINT_CAP}.`);
    if (n(spent) > total) out.push(`Spent ${n(spent)} of ${total} Spell Points.`);
    if ((forces ?? []).some(f => n(f) > FORCE_CAP)) out.push(`No spell, focus or spirit may start above Force ${FORCE_CAP}.`);
    return out;
  },
};
