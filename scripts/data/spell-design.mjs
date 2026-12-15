/**
 * Designing a spell formula, and the thesis ordeal · *MitS p.47-48 (Spell Formulas, Design), p.61 (Thesis)* — TODO 399.
 * **Pure — no Foundry.** Warn, never refuse: every limit here is said, never enforced.
 *
 * DESIGN TEST (p.48): the designer's skill (Spell Design Knowledge Skill, or Sorcery / Magic Background by default at
 * +2 TN) rolled at TN 2 × the spell's Force + the spell's Drain target modifiers − the designer's Magic. A library
 * (mage) or lodge (shaman) rated above the skill adds 1 die per 2 points; one rated below it caps the skill ("a
 * craftsman is only as good as his tools"). A mage may add an elemental's Aid Study (its Force in dice); a shaman
 * takes totem modifiers. Base time by the highest applicable Drain Level (L 6 / M 18 / S 36 / D 60 days) ÷ successes;
 * a failed test is abandoned after half the base time. Translating a formula between traditions is +2 TN; raising
 * a formula's Force is −2 TN and half the base time.
 *
 * THESIS (p.61): a formula of Rating 6 written with the character's highest Active Magical Skill over a base 30 days,
 * "in the same way as a spell formula" — so the same test, with no Drain modifier (a thesis is no spell).
 */
const int = v => (Number.isFinite(Number(v)) ? Math.trunc(Number(v)) : 0);
const nat = v => Math.max(0, int(v));

/** The Active Magical Skills (SR3 p.82 / MitS pp.39, 72-74): the ones a thesis may be written with. */
export const ACTIVE_MAGICAL_SKILLS = ['Sorcery', 'Conjuring', 'Enchanting', 'Centering', 'Divining', 'Masking'];

export const THESIS = { rating: 6, baseDays: 30 };
export const BASE_DAYS = { L: 6, M: 18, S: 36, D: 60 };

export const SpellDesign = {
  THESIS, BASE_DAYS,

  /** Is this skill name one of the Active Magical Skills? */
  isMagicalSkill: name => ACTIVE_MAGICAL_SKILLS.some(s => s.toLowerCase() === String(name ?? '').trim().toLowerCase()),

  /** Of `{ name, rating }` skills, the Active Magical ones, best first (ties keep their order). */
  magicalSkills(skills) {
    return (skills ?? []).filter(s => SpellDesign.isMagicalSkill(s?.name) && nat(s.rating) > 0)
      .map((s, i) => ({ name: s.name, rating: nat(s.rating), i }))
      .sort((a, b) => b.rating - a.rating || a.i - b.i)
      .map(({ name, rating }) => ({ name, rating }));
  },
  /** The highest Active Magical Skill, or null (p.61). */
  highestSkill: skills => SpellDesign.magicalSkills(skills)[0] ?? null,

  /** Base days for a Drain Level ('L'/'M'/'S'/'D'; a Drain Code 'S' is read the same). null for an unknown level. */
  baseDays: level => BASE_DAYS[String(level ?? '').trim().toUpperCase()] ?? null,

  /** The skill actually used: a library or lodge rated lower caps it; none on the sheet (null) leaves it be. */
  usableSkill(skill, place) { return place == null ? nat(skill) : Math.min(nat(skill), nat(place)); },

  /** The highest Force that can be designed: the lower of the skill and the library or lodge (p.48). */
  forceLimit(skill, place) { return SpellDesign.usableSkill(skill, place); },

  /** 1 extra die for every 2 points the library or lodge is above the skill (p.48). */
  placeDice(skill, place) { return place == null ? 0 : Math.max(0, Math.floor((nat(place) - nat(skill)) / 2)); },

  /**
   * The dice of the Design Test: the usable skill, the library bonus, an elemental's Aid Study (mage), a totem's
   * modifier (shaman, may be negative) and any Karma Pool dice. Never below 0.
   */
  dice({ skill = 0, place = null, aid = 0, totem = 0, karma = 0 } = {}) {
    return Math.max(0, SpellDesign.usableSkill(skill, place) + SpellDesign.placeDice(skill, place) + nat(aid) + int(totem) + nat(karma));
  },

  /**
   * The Design Test's target number (p.48): 2 × Force + Drain target modifiers − Magic; +2 defaulting to Sorcery or
   * Magic Background, +2 translating a formula to the other tradition, −2 raising a formula's Force; never under 2.
   */
  tn({ force = 0, drainMod = 0, magic = 0, defaulting = false, translating = false, upgrading = false, mod = 0 } = {}) {
    return Math.max(2, 2 * nat(force) + int(drainMod) - nat(magic) + (defaulting ? 2 : 0) + (translating ? 2 : 0) - (upgrading ? 2 : 0) + int(mod));
  },

  /** Base time, halved (rounded up) to raise a formula's Force. */
  baseTime(base, { upgrading = false } = {}) { return upgrading ? Math.ceil(nat(base) / 2) : nat(base); },

  /** Days of work: the base ÷ successes, rounded up; null with none (the design fails). */
  days(base, successes) { return nat(successes) > 0 ? Math.ceil(nat(base) / nat(successes)) : null; },

  /** A failed test: the design is abandoned after half the base time has gone (p.48), rounded up. */
  abandonDays: base => Math.ceil(nat(base) / 2),

  /** Warnings against the book for a design at `force` — said, never refused. */
  warnings({ force = 0, skill = 0, place = null, defaulting = false } = {}) {
    const out = [];
    if (place == null) out.push('No lodge or Sorcery library on the sheet: the book needs one rated at least as high as the skill (MitS p.48).');
    else if (nat(place) < nat(skill)) out.push(`The ${nat(place)}-rated lodge or library caps the skill at ${nat(place)} (MitS p.48).`);
    if (nat(force) > SpellDesign.forceLimit(skill, place)) out.push(`Force ${nat(force)} is above the ${SpellDesign.forceLimit(skill, place)} the skill and place allow (MitS p.48).`);
    if (defaulting) out.push('Defaulting to Sorcery or Magic Background: +2 TN (MitS p.48).');
    return out;
  },

  /** The thesis as a design problem (p.61): Force 6, base 30 days, no Drain modifier. `skill`/`place` as above. */
  thesis({ skill = 0, place = null, magic = 0, aid = 0, totem = 0, karma = 0, mod = 0 } = {}) {
    const force = THESIS.rating;
    return {
      force, base: THESIS.baseDays,
      dice: SpellDesign.dice({ skill, place, aid, totem, karma }),
      tn: SpellDesign.tn({ force, magic, mod }),
      warnings: SpellDesign.warnings({ force, skill, place }),
    };
  },

  /** What a finished thesis test means: days of work, or an abandoned attempt. */
  thesisOutcome(successes) {
    const days = SpellDesign.days(THESIS.baseDays, successes);
    return days === null
      ? { written: false, days: null, abandonDays: SpellDesign.abandonDays(THESIS.baseDays) }
      : { written: true, days, abandonDays: 0 };
  },
};
