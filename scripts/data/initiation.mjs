/**
 * Initiation · *Magic in the Shadows pp.57-61, pp.69-70*. Pure — no Foundry.
 *
 * Only the Awakened (full magicians, aspected magicians, adepts) initiate (p.57). Each grade costs Good Karma —
 * **base = 5 + the grade sought**, × 3 alone, × 2.5 alone with an ordeal, × 2 in a magical group, × 1.5 in a group with
 * an ordeal, **rounded down** (p.58). An ordeal lowers the multiplier by 0.5.
 *
 * Each initiation takes ONE of three options (p.58): +1 Magic and a metamagic technique · +1 Magic and an attempt to
 * alter the astral signature · shed a geas (no new Magic). Magic may pass 6. Adepts gain a Power Point per Magic point
 * (their total follows Magic). No maximum grade is printed; the GM decides when (p.58) — warned, never refused.
 *
 * ⚠ The astral signature: a Magic Test, TN **6 + the new grade**, no dice but Karma, **at least 2 successes**; each
 * failure adds +1 to later attempts (p.58).
 */
const int = n => (Number.isFinite(Number(n)) ? Math.trunc(Number(n)) : 0);

export const Initiation = {
  PAGE: 'MitS p.58',

  /** The three options a grade offers (p.58). `magic` is the Magic gained. */
  OPTIONS: [
    { key: 'technique', label: 'Learn a metamagic technique', magic: 1, net: 1 },
    { key: 'signature', label: 'Alter your astral signature', magic: 1, net: 1 },
    // Shedding raises the BASE by one (the point the geas offset becomes real) and drops the geas: no new Magic (p.58).
    { key: 'geas',      label: 'Shed a geas (no new Magic)',  magic: 1, net: 0 },
  ],

  /** A magician adept takes EITHER a Power Point or a technique (MitS p.24, TODO 380). */
  POWER_POINT_OPTION: { key: 'powerPoint', label: 'Gain an extra Power Point (magician adept)', magic: 1, net: 1 },

  optionsFor(kind) {
    return kind === 'magicianAdept' ? [Initiation.POWER_POINT_OPTION, ...Initiation.OPTIONS] : Initiation.OPTIONS;
  },

  option(key) { return [...Initiation.OPTIONS, Initiation.POWER_POINT_OPTION].find(o => o.key === key) ?? null; },

  /**
   * Power Points a grade takes away: a magician adept who learns a technique forgoes the point that grade's Magic
   * would give (p.24). ⚠ Magic still rises — the maintainer's ruling; the book doesn't say.
   */
  powerPointsForgone(kind, option) { return kind === 'magicianAdept' && option === 'technique' ? 1 : 0; },

  /**
   * Magic as Essence leaves it. Essence caps the Magic a character was BORN with (SR3 p.160); each grade's point is on
   * top and "can increase above 6 in this manner" (MitS p.58) — so the cap rises by the grade.
   */
  magicFromEssence(base, effective, grade = 0) {
    return Math.min(int(base), Math.floor(Math.max(0, Number(effective) || 0)) + Math.max(0, int(grade)));
  },

  /** Base cost: 5 + the grade sought (p.58). */
  baseCost(newGrade) { return 5 + Math.max(1, int(newGrade)); },

  /** The multiplier for the type of initiation (p.58 Initiation Cost Table). */
  multiplier({ group = false, ordeal = false } = {}) {
    const base = group ? 2 : 3;
    return ordeal ? base - 0.5 : base;
  },

  /** Good Karma for initiating to `newGrade`, rounded down (p.58). */
  cost(newGrade, opts = {}) {
    return Math.floor(Initiation.baseCost(newGrade) * Initiation.multiplier(opts));
  },

  /** The ordeals (pp.58-61): what each asks, and whether the system can act on it. */
  ORDEALS: [
    { key: 'quest',     label: 'Astral quest', hint: 'A quest on the metaplanes rated twice the grade (p.60); you must be able to project. After a failure, Willpower vs the grade: 10 days ÷ successes.' },
    { key: 'asceticism',label: 'Asceticism',   hint: 'Permanently give up 1 point of a Physical Attribute (unaugmented, not at 1) and 1 of its racial limit (p.60). A different Attribute each time.', effect: 'asceticism' },
    { key: 'deed',      label: 'Deed',         hint: 'A task fitting the path; you give up that run’s Karma award. May be done ahead, for the next initiation only (p.61).' },
    { key: 'familiar',  label: 'Familiar',     hint: 'Summon an ally spirit whose Karma cost is at least the initiation’s (p.61). Banished or lost, you check for Magic loss. Magicians who can summon allies only.' },
    { key: 'geas',      label: 'Geas',         hint: 'Take a geas on the new Magic point (an adept’s new Power Point). It can never be removed (p.61).', effect: 'geas' },
    { key: 'meditation',label: 'Meditation',   hint: 'Three tests: Charisma vs Strength, Intelligence vs Quickness, Willpower vs Body — each grade × 4 days ÷ successes. +2 TN on a Squatter or Street lifestyle (p.61).' },
    { key: 'oath',      label: 'Oath',         hint: 'Swear to a magical group’s rules. Group members only; only the first oath counts, never repeated (p.61).', groupOnly: true },
    { key: 'thesis',    label: 'Thesis',       hint: 'Write a formula of all your magic: Rating 6, 30 days. Copies are a material link; all destroyed, you lose a Magic point (p.61).' },
  ],

  ordeal(key) { return Initiation.ORDEALS.find(o => o.key === key) ?? null; },

  /** The ordeals open to a type of character; a familiar needs the ability to summon allies, an oath a group. */
  ordealsFor({ group = false } = {}) {
    return Initiation.ORDEALS.filter(o => group || !o.groupOnly);
  },

  /** Is this actor Awakened enough to initiate? Magic base above 0 (p.57). */
  canInitiate(magicBase) { return int(magicBase) > 0; },

  /**
   * What an initiation writes to the actor. Never decides for anyone — the dialog asks, this adds up.
   * @returns {{ geasOrdeal:boolean, grade:number, magic:number, cost:number, karma:number, afterKarma:number, short:boolean }}
   */
  plan({ grade = 0, magicBase = 0, karma = 0, option = 'technique', group = false, ordeal = false, ordealKey = '' }) {
    const newGrade = int(grade) + 1;
    const cost = Initiation.cost(newGrade, { group, ordeal });
    // A geas taken as the ordeal sits ON the new Magic point (p.61): the base stays, the geas puts the point back
    // while it is kept — so the point is not written to the base. Not combinable with shedding a geas.
    const geasOrdeal = ordealKey === 'geas' && option !== 'geas';
    const gain = (Initiation.option(option)?.magic ?? 0) - (geasOrdeal ? 1 : 0);
    return {
      geasOrdeal,
      grade: newGrade,
      magic: int(magicBase) + gain,
      cost,
      karma: int(karma),
      afterKarma: int(karma) - cost,
      short: int(karma) < cost,
    };
  },

  /** The signature test's target number: 6 + the new grade + 1 per earlier failure (p.58). */
  signatureTN(newGrade, failures = 0) { return 6 + Math.max(1, int(newGrade)) + Math.max(0, int(failures)); },

  /** Two or more successes alter it (p.58). */
  signatureChanged(successes) { return int(successes) >= 2; },

  /* ── Metamagic (pp.69-70) ─────────────────────────────────────────────── */

  /** Techniques, their page, and who may learn them. `needsSorcery` bars conjurers and adepts. */
  TECHNIQUES: [
    { key: 'anchoring',  label: 'Anchoring',  page: 70 },
    { key: 'centering',  label: 'Centering',  page: 72, adept: true },
    { key: 'cleansing',  label: 'Cleansing',  page: 74 },
    { key: 'divining',   label: 'Divining',   page: 74, adept: true },
    { key: 'invoking',   label: 'Invoking',   page: 75 },
    { key: 'masking',    label: 'Masking',    page: 76, adept: true },
    { key: 'possessing', label: 'Possessing', page: 76 },
    { key: 'quickening', label: 'Quickening', page: 77, needsSorcery: true },
    { key: 'reflecting', label: 'Reflecting', page: 78 },
    { key: 'shielding',  label: 'Shielding',  page: 79, needsSorcery: true },
    // TODO 394: Tattoo Magic is a separate technique (MitS p.78); Sacrificing needs a group that knows it (pp.133-134).
    { key: 'tattoo',     label: 'Tattoo quickening', page: 78, needsSorcery: true },
    { key: 'sacrificing', label: 'Sacrificing', page: 133, groupOnly: true },
  ],

  /**
   * Techniques from other books that a sheet can record but this system does not teach: not offered by the learn
   * dialog. Psychometry is *State of the Art 2063* p.49 (TODO 326: the Little Black Book's Hermetic Academic has it).
   */
  RECORD_ONLY: [
    { key: 'psychometry', label: 'Psychometry', book: 'SotA2063', page: 49 },
  ],

  technique(key) { return [...Initiation.TECHNIQUES, ...Initiation.RECORD_ONLY].find(t => t.key === key) ?? null; },

  /**
   * May this kind of character learn it? Adepts only Centering, Divining, Masking; Quickening and Shielding need
   * Sorcery (conjurers can't). A magician adept may learn any (p.24). `kind`: 'magician' | 'magicianAdept' | 'adept' | 'conjurer'.
   */
  canLearn(key, kind = 'magician') {
    const t = Initiation.technique(key);
    if (!t) return false;
    if (kind === 'adept') return !!t.adept;
    if (kind === 'conjurer') return !t.needsSorcery;
    return true;
  },

  /** Techniques learnable now: the type allows it and it isn't known. */
  available(known, kind = 'magician') {
    const have = new Set((Array.isArray(known) ? known : []).map(k => k?.key ?? k));
    return Initiation.TECHNIQUES.filter(t => !have.has(t.key) && Initiation.canLearn(t.key, kind));
  },

  /** Teacher test target: 8 − the teacher's grade, never under 2 (p.69). */
  teachTN(teacherGrade) { return Math.max(2, 8 - Math.max(0, int(teacherGrade))); },

  /** Days to learn from a teacher: 14 ÷ successes, rounded up; null with no success (p.69). */
  teachDays(successes) { return int(successes) > 0 ? Math.ceil(14 / int(successes)) : null; },

  /** An outside teacher's fee: grade × 1,000¥ a day (p.69); groups teach free. */
  teachFee(teacherGrade, days, { group = false } = {}) {
    return group ? 0 : Math.max(0, int(teacherGrade)) * 1000 * Math.max(0, int(days));
  },

  /**
   * Learning a technique by astral quest (MitS p.70): the Quest Rating IS the number of techniques already known
   * (a first technique is rating 0); the quest's target number is that rating but never under 2; and the quest takes
   * a number of days equal to the rating. The book gives no time for a rating of 0, so a day is the least shown
   * (a quest is never instant); the GM can change it.
   */
  questRating(knownCount) { return Math.max(0, int(knownCount)); },
  questTN(knownCount, mod = 0) { return Math.max(2, Initiation.questRating(knownCount) + int(mod)); },
  questDays(knownCount) { return Math.max(1, Initiation.questRating(knownCount)); },

  /**
   * After a failed attempt (p.69): 1st failure → retry only at the next grade, besides that grade's technique;
   * 2nd → wait for the next grade again; 3rd → never; all dice 1s → never.
   */
  failure(priorFailures, allOnes = false) {
    const n = Math.max(0, int(priorFailures)) + 1;
    return { failures: n, never: !!allOnes || n >= 3 };
  },
};
