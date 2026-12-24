/**
 * Learning spells and starting Spell Points · SR3 p.180, p.305, pp.55 & 60 — TODO 229. **Pure — no Foundry.**
 *
 * LEARNING (p.180): from a teacher (about 1,000¥ × Force) or a formula of your tradition (p.305: L/M/S/D =
 * Force × 50/100/500/1,000¥). A shaman needs a lodge, a mage a Sorcery library, of rating ≥ the Force.
 * A Sorcery Test at TN 2 × Force (Magic Background complementary) takes Force ÷ successes days (min 1);
 * no successes wastes Force days and costs no Karma. Instruction: each 2 successes add 1 die.
 * SPELL POINTS (pp.55, 60): 25 full / 35 aspected / none for adepts; 1 per Force; bonding a focus 1 per
 * Karma; a spirit its Force + 2 per service; extra points 25,000¥ each, 50 in all; nothing above Force 6,
 * no more than 6 spirits or 6 services.
 * STUDY DICE (p.180, TODO 401): a shaman takes TOTEM modifiers on the test; a mage may add an elemental's Aid Study
 * (p.187) if it is one for the spell's category; Karma Pool works on any test (p.246). Offered, never forced.
 */
import { Conjuring } from './conjuring-extras.mjs';
export const TEACHER_NUYEN_PER_FORCE = 1000;
export const FORMULA_NUYEN_PER_FORCE = { L: 50, M: 100, S: 500, D: 1000 };
export const FORMULA_DAYS = { L: 1, M: 2, S: 3, D: 7 };      // availability: Force / 24 hrs, 48, 72, 7 days
export const POINTS_PER_EXTRA_NUYEN = 25000;
export const POINT_CAP = 50;
export const FORCE_CAP = 6;
export const SPIRIT_CAP = 6;
export const SERVICE_CAP = 6;
export const SPELL_POINTS = { full: 25, aspected: 35, adept: 0, perMagicalPower: 6 };
const ASPECTED = ['Conjurer', 'Sorcerer', 'Elementalist', 'Shamanist', 'Wu Fa'];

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
  /** The suggested nuyen for `how` ('teacher' or 'formula'); 0 when nothing is being bought. */
  price: (how, level, force) => (how === 'formula' ? SpellLearning.formulaCost(level, force)
    : how === 'teacher' ? SpellLearning.teacherCost(force) : 0),
  /** A complementary skill (p.97): every 2 of its successes add 1, only if the main test scored at all. */
  complementary(successes, extra) {
    const s = n(successes);
    return s > 0 ? s + Math.floor(n(extra) / 2) : 0;
  },
  /**
   * Is there a lodge or Sorcery library of the Force's rating on the sheet (p.180)? A warning only.
   * `items` are `{ name, rating }`; a shaman needs a lodge, a mage a Sorcery library, an unset tradition either.
   */
  placeCheck(items, tradition, force) {
    const need = SpellLearning.requiredRating(force);
    const shaman = /sham/i.test(String(tradition ?? '')), mage = /hermet/i.test(String(tradition ?? ''));
    const lodge = x => /lodge/i.test(x.name);
    const library = x => /librar/i.test(x.name) && !/conjur|enchant|transponder/i.test(x.name);
    const fits = x => (shaman ? lodge(x) : mage ? library(x) : lodge(x) || library(x));
    const best = Math.max(0, ...(items ?? []).filter(fits).map(x => n(x.rating)));
    const what = shaman ? 'shamanic lodge' : mage ? 'Sorcery library' : 'lodge or Sorcery library';
    return best >= need
      ? { ok: true, best, need, text: `${what}: rating ${best} on the sheet, ${need} needed (p.180).` }
      : { ok: false, best, need, text: `⚠ Needs a ${what} of rating ${need}${best ? `; the sheet has ${best}` : '; none on the sheet'} (p.180).` };
  },
  /** The dice of the Sorcery Test: the skill, Instruction, Aid Study (mage), totem modifiers (shaman, signed) and Karma Pool dice. */
  studyDice({ sorcery = 0, instr = 0, aid = 0, totem = 0, karma = 0 } = {}) {
    return Math.max(0, Math.trunc(Number(sorcery) || 0) + n(instr) + n(aid) + Math.trunc(Number(totem) || 0) + n(karma));
  },
  /**
   * Warnings about the bonus dice, said and never refused: Aid Study is a mage's and must be an elemental of the
   * spell's category (p.180, p.187); totem modifiers are a shaman's. `element` '' = not recorded, so unchecked.
   */
  bonusWarnings({ tradition = '', aid = 0, element = '', category = '', totem = 0 } = {}) {
    const shaman = /sham/i.test(String(tradition)), out = [];
    if (n(aid) > 0 && shaman) out.push('Aid Study is for a mage (SR3 p.180) — a shaman takes totem modifiers instead.');
    if (n(aid) > 0 && element && category && !Conjuring.aids(element, category)) out.push(`A ${element} elemental does not aid ${category} spells (SR3 p.187).`);
    if (Math.trunc(Number(totem) || 0) !== 0 && !shaman) out.push('Totem modifiers are a shaman’s (SR3 p.180).');
    return out;
  },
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
  /** Free points by the actor's Magic Type name; a magician adept has 6 per level of Magical Power (MitS p.22). */
  allowance(magicType, magicalPower = 0) {
    if (magicType === 'Full Magician') return SPELL_POINTS.full;
    if (ASPECTED.includes(magicType)) return SPELL_POINTS.aspected;
    return SPELL_POINTS.adept + (magicType === 'Adept' ? SPELL_POINTS.perMagicalPower * n(magicalPower) : 0);
  },
  /** Free plus purchased, held to the cap of 50 (a warning, never a refusal — see `warnings`). */
  total(magicType, bought = 0, magicalPower = 0) { return SpellPoints.allowance(magicType, magicalPower) + n(bought); },
  /** 1 point per Force; a limit taken off the cost (p.60 examples) comes off. */
  spellCost: (force, limitOff = 0) => Math.max(0, n(force) - n(limitOff)),
  /** Bonding a focus: 1 point per Karma of its bonding cost. */
  focusCost: bondingKarma => n(bondingKarma),
  /** A starting spirit: its Force + 2 per service owed. */
  spiritCost: (force, services) => n(force) + 2 * n(services),
  /**
   * The whole creation tally (pp.54-60). `spells` are `{ force, limitOff }`, `foci` `{ cost, force }` (bonding
   * Karma), `spirits` `{ force, services }`. A focus of unknown cost counts as nothing.
   */
  tally({ magicType = '', magicalPower = 0, bought = 0, spells = [], foci = [], spirits = [] } = {}) {
    const sum = list => list.reduce((t, x) => t + x, 0);
    const spellPts = sum(spells.map(s => SpellPoints.spellCost(s.force, s.limitOff)));
    const fociPts = sum(foci.map(f => SpellPoints.focusCost(f.cost)));
    const spiritPts = sum(spirits.map(s => SpellPoints.spiritCost(s.force, s.services)));
    const spent = spellPts + fociPts + spiritPts;
    const warnings = SpellPoints.warnings({ magicType, magicalPower, bought, spent, spirits,
      forces: [...spells.map(s => s.force), ...foci.map(f => f.force)] });
    return { spells: spellPts, foci: fociPts, spirits: spiritPts, spent, total: SpellPoints.total(magicType, bought, magicalPower), warnings };
  },
  /** Nuyen for `bought` extra points. */
  nuyenFor: bought => n(bought) * POINTS_PER_EXTRA_NUYEN,
  /** Warnings only: over the allowance, over 50 in all, or a Force above 6. */
  warnings({ magicType = '', magicalPower = 0, bought = 0, spent = 0, forces = [], spirits = [] } = {}) {
    const out = [], free = SpellPoints.allowance(magicType, magicalPower), total = free + n(bought);
    if (n(bought) && free === 0) out.push('Only full and aspected magicians may buy Spell Points.');
    if (total > POINT_CAP) out.push(`Free plus bought Spell Points (${total}) pass the creation cap of ${POINT_CAP}.`);
    if (n(spent) > total) out.push(`Spent ${n(spent)} of ${total} Spell Points.`);
    if ((spirits ?? []).length > SPIRIT_CAP) out.push(`No more than ${SPIRIT_CAP} spirits may be bought at creation.`);
    if ((spirits ?? []).some(s => n(s.services) > SERVICE_CAP)) out.push(`No starting spirit may owe more than ${SERVICE_CAP} services.`);
    if ([...(forces ?? []), ...(spirits ?? []).map(s => s.force)].some(f => n(f) > FORCE_CAP)) out.push(`No spell, focus or spirit may start above Force ${FORCE_CAP}.`);
    return out;
  },
};
