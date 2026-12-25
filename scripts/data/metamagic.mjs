/**
 * What each metamagic technique DOES · *Magic in the Shadows pp.70-79* (TODO 379). Pure — no Foundry.
 *
 * TODO 228 records which techniques an initiate knows; this is their arithmetic. Every technique also has a stated
 * note (`NOTES`) shown on the Magic tab. **Offer, never apply.** Anchoring is `anchoring.mjs` (TODO 392), Possessing `possessing.mjs` (TODO 393);
 * the extras of TODO 394 (great forms, tattoo quickening, barrier test, Sacrificing, masking wards and coverage) are at the foot of this file.
 */
const int = n => (Number.isFinite(Number(n)) ? Math.trunc(Number(n)) : 0);
const nat = n => Math.max(0, int(n));

/** The known technique entries: `system.metamagic` items are `{ key, grade, via, area? }`. */
export const knownEntries = list => (Array.isArray(list) ? list : []).map(k => (typeof k === 'string' ? { key: k } : k)).filter(Boolean);
export const knows = (list, key) => knownEntries(list).some(e => e.key === key);

/* ── Stated notes, shown on the Magic tab (paraphrased) ──────────────────── */
export const NOTES = {
  anchoring:  { page: '70-72', text: 'Stores a spell in an anchor focus, triggered later (with a detection spell if you like). Sorcery test vs the Force to link; the Drain of the spell is owed when it goes off. Built: the Foci block\'s anchors (TODO 392).' },
  centering:  { page: '72-74', text: 'A creative skill plus the Centering skill (never higher than the creative one). A Free Action before the magic test; one of: +1 success per 2 (needs astral perception), +1 Drain success per 2, or −1 TN modifier per 2. Adepts apply it to mundane skills.' },
  cleansing:  { page: '74', text: 'Removes a temporary background count (no more than your grade) after its cause is gone: Sorcery vs count × 2, each 2 successes −1, then Willpower vs (count)D Drain. 2 × count Complex Actions.' },
  divining:   { page: '74-75', text: 'Divining skill (never above the fortune-telling skill) vs a TN by how specific the question is. The GM rolls. Uses per week = your grade; the same subject again is +2 TN each time.' },
  invoking:   { page: '75-76', text: 'Conjurers only. After an ordinary summoning, a second Conjuring test (TN Force × 2 − grade) makes a great form, with a second Drain test at that Force. Great form bonuses (pp.106-107) are the GM\'s.' },
  masking:    { page: '76-77', text: 'Shows a mundane or non-initiate aura. An observer rolls Magic vs your Magic and needs successes equal to the grade difference (1 if none). Deliberate masking rolls 2 × grade dice vs your Magic; each 2 cancel one of theirs.' },
  possessing: { page: '76-77', text: 'While projecting, beat a target in astral combat with Stun only and take the body for up to grade hours. Built: ✋ Possess… on the Magic tab (TODO 393).' },
  quickening: { page: '77-78', text: 'Makes a sustained spell permanent: cast and resist Drain, Sorcery + grade vs the dice used to cast, hold for the base time ÷ successes, pay Karma (Force, up to twice), resist Drain again. Karma paid is the Force to dispel it. Tattoo quickening is a separate technique (below).' },
  reflecting: { page: '78-79', text: 'Allocate Sorcery and Spell Pool like Spell Defense; roll vs the spell\'s Force. Beat the caster\'s successes and the spell rebounds at the same Force, your net successes as its casting dice.' },
  shielding:  { page: '79', text: 'Allocate Sorcery and Spell Pool; protect up to grade subjects. Each adds those dice to Spell Resistance until your next Action, and spells at them are +1 TN per die (at most your grade). Initiates stack.' },
  sacrificing:{ page: '133-134', text: 'Learned only from a group that knows it. Wounding a helpless donor lowers effective Force for Drain. Blood spirits need it. 🩸 Sacrifice… on the Magic tab works out the effective Force.' },
  psychometry:{ book: 'SotA2063', page: '49-51', text: 'Touch a thing, place or person while astrally perceiving and roll Aura Reading against a target set by the age of the impression, to learn what was left on it. The GM judges what is learned; no button.' },
  tattoo:     { page: '78', text: 'A separate technique (Enchanting and Tattooing skills): quicken a spell into a tattoo on the wearer. Inks need radicals (1 unit per 2 Force); the tattoo is Force² × 100 cm² and takes Force² days; dispel Force is twice the Karma spent.' },
};

/* ── Centering · pp.72-74 ────────────────────────────────────────────────── */
export const Centering = {
  PAGE: 'MitS pp.72-74',
  USES: {
    success:  { label: 'For success (+1 per 2)' },
    drain:    { label: 'Against Drain (+1 resistance success per 2)' },
    penalty:  { label: 'Against penalties (−1 TN per 2)' },
  },

  /** Adept skill areas (p.74); Athletics and Stealth come with the technique. */
  AREAS: [
    { key: 'build-repair', label: 'Build and Repair' },
    { key: 'melee',        label: 'Melee Combat' },
    { key: 'ranged',       label: 'Ranged Combat' },
    { key: 'knowledge',    label: 'Knowledge' },
    { key: 'language',     label: 'Language' },
    { key: 'social',       label: 'Social' },
    { key: 'technical',    label: 'Technical' },
    { key: 'vehicle',      label: 'Vehicle' },
  ],

  /** Centering successes are halved: every 2 give 1 (p.73). */
  half(successes) { return Math.floor(nat(successes) / 2); },

  /** Extra successes on the magic (or skill) test; none if that test rolled none (p.73). */
  successBonus(centering, testSuccesses) { return nat(testSuccesses) > 0 ? Centering.half(centering) : 0; },

  /** Extra Drain resistance successes; none if the resistance test rolled none (p.73). */
  drainBonus(centering, drainSuccesses) { return nat(drainSuccesses) > 0 ? Centering.half(centering) : 0; },

  /** The Centering test's TN against penalties: the modified TN minus grade, never under 2 (p.73). */
  penaltyTN(testTN, grade) { return Math.max(2, int(testTN) - nat(grade)); },

  /** TN taken off: half the successes, never past the modifiers themselves (p.73). */
  penaltyReduction(centering, modifiers) { return Math.min(Centering.half(centering), nat(modifiers)); },

  /** Dice: the Centering rating plus an active centering focus (its Force, never above the rating; p.45). */
  dice(rating, focusForce = 0) { return nat(rating) + Math.min(nat(focusForce), nat(rating)); },

  /** An Open Test: half the Centering dice, rounded up, added to the test (p.74). */
  openTestBonus(rating) { return Math.ceil(nat(rating) / 2); },

  /**
   * An adept may center against the Drain of ANY use of a power, Attribute Boost included (p.74) — even for an area of
   * skill he has not learned, since it is Drain and not a skill. He must know the technique (any entry of it).
   */
  adeptCentersDrain(known) { return knownEntries(known).some(e => e.key === 'centering'); },

  /**
   * Adepts apply centering to mundane skills, so a success-centering needs no astral perception; on an OPEN Test he simply
   * adds half his Centering dice, rounded up, to the pool — nothing is rolled for it (p.74). A focus's dice ride the rating.
   */
  adeptOpenTestPool(skillPool, centeringRating) { return nat(skillPool) + Centering.openTestBonus(centeringRating); },

  /** The Centering skill may never exceed the creative skill (p.72). */
  cappedByCreative(centeringRating, creativeRating) { return nat(centeringRating) > nat(creativeRating); },

  /**
   * Does an adept's centering cover this skill? Athletics and Stealth always; the rest only for the areas learned
   * (entries `{ key:'centering', area }`, `area` = a key above or `special:<skill name>`).
   */
  adeptCovers(known, { name = '', category = '' } = {}) {
    const entries = knownEntries(known).filter(e => e.key === 'centering');
    if (!entries.length) return false;
    const skill = String(name).trim().toLowerCase();
    if (skill === 'athletics' || skill === 'stealth') return true;
    const cat = String(category).toLowerCase();
    const melee = /unarmed|edged|club|pole ?arm|whip|cyber.?implant|^ma:|martial/.test(skill) || cat === 'martial arts';
    const inArea = area => {
      if (area.startsWith('special:')) return skill === area.slice(8).trim().toLowerCase();
      if (area === 'build-repair') return cat === 'build/repair skills';
      if (area === 'melee') return (cat === 'combat skills' || cat === 'martial arts') && melee;
      if (area === 'ranged') return cat === 'combat skills' && !melee;
      if (area === 'knowledge') return /knowledge|interests|system familiarity|program design/.test(cat);
      if (area === 'language') return cat === 'language';
      if (area === 'social') return cat === 'social skills';
      if (area === 'technical') return cat === 'technical skills' || cat === 'matrix skills';
      if (area === 'vehicle') return cat === 'vehicle skills';
      return false;
    };
    return entries.some(e => e.area && inArea(String(e.area)));
  },

  /** Areas an adept can still learn (each later grade may add one, p.74). Specials are typed, so always open. */
  openAreas(known) {
    const have = new Set(knownEntries(known).filter(e => e.key === 'centering').map(e => e.area).filter(Boolean));
    return Centering.AREAS.filter(a => !have.has(a.key));
  },
};

/* ── Shielding · p.79 ────────────────────────────────────────────────────── */
export const Shielding = {
  PAGE: 'MitS p.79',
  /** Subjects protected: no more than the grade. */
  maxSubjects(grade) { return nat(grade); },

  /**
   * What one subject gets from its shielders (`[{ dice, grade }]`): every die adds to Spell Resistance; each
   * shielder raises the TN by their dice up to their own grade, and shielders stack (maintainer's ruling,
   * TODO 379: the cap is per initiate).
   */
  onSubject(shielders) {
    const list = Array.isArray(shielders) ? shielders : [];
    return {
      dice: list.reduce((n, s) => n + nat(s.dice), 0),
      tn:   list.reduce((n, s) => n + Math.min(nat(s.dice), nat(s.grade)), 0),
    };
  },
};

/* ── Reflecting · pp.78-79 ───────────────────────────────────────────────── */
export const Reflecting = {
  PAGE: 'MitS pp.78-79',
  /** The spell goes back only when the reflecting successes BEAT the caster's; net successes cast it. */
  outcome(reflectSuccesses, casterSuccesses) {
    const net = nat(reflectSuccesses) - nat(casterSuccesses);
    return { rebound: net > 0, net: Math.max(0, net), left: Math.max(0, nat(casterSuccesses) - nat(reflectSuccesses)) };
  },
};

/* ── Quickening · pp.77-78 ───────────────────────────────────────────────── */
export const Quickening = {
  PAGE: 'MitS pp.77-78',
  /** Base time in Combat Turns by Drain Level (SR3 p.178). */
  BASE_TURNS: Object.freeze({ L: 5, M: 10, S: 15, D: 20 }),
  /** Sorcery + grade dice (p.78). */
  dice(sorcery, grade) { return nat(sorcery) + nat(grade); },
  /** TN: the number of dice used on the Sorcery Test that cast the spell (p.78). */
  tn(castDice) { return Math.max(2, nat(castDice)); },

  /** How long to hold it: base ÷ successes (down, at least 1); no success doubles it; all 1s ends the spell. */
  holdTurns(level, successes, allOnes = false) {
    if (allOnes) return null;
    const base = Quickening.BASE_TURNS[String(level).toUpperCase()] ?? Quickening.BASE_TURNS.M;
    return nat(successes) > 0 ? Math.max(1, Math.floor(base / nat(successes))) : base * 2;
  },

  /** The Force to dispel a quickened spell: the Karma paid; twice that if it is a TATTOO (pp.77-78). */
  dispelForce(karma, tattoo = false) { return nat(karma) * (tattoo ? 2 : 1); },

  /**
   * A quickened spell carried (by a non-projecting character or an item) through an astral barrier on the physical plane
   * (p.83): an Opposed Test of the total Karma spent against the barrier's Force. The spell wins only with MORE successes
   * (a tie goes to the barrier and destroys it); the barrier's creator knows a spell passed. `karma` here is the total Karma.
   */
  barrier(spellSuccesses, barrierSuccesses) {
    const passes = nat(spellSuccesses) > nat(barrierSuccesses);
    return { passes, destroyed: !passes, creatorKnows: passes };
  },
  /** Both sides roll their rating in dice against the other's rating as the TN (SR3's Opposed Test). */
  barrierTN: rating => Math.max(2, nat(rating)),

  /**
   * The second Drain test (p.78): Centering successes from the Centering test AGAINST DRAIN made when first casting the
   * spell may instead be applied here; no new Centering test is made. Carried on the sustained entry.
   */
  secondDrainCentering(castCentering) { return nat(castCentering); },

  /** Karma: the Force at least, twice the Force at most for the whole payment (maintainer's ruling, TODO 379). */
  karmaRange(force) { const f = Math.max(1, nat(force)); return { min: f, max: f * 2 }; },
  clampKarma(force, karma) {
    const { min, max } = Quickening.karmaRange(force);
    return Math.min(max, Math.max(min, nat(karma)));
  },
};

/* ── Masking · pp.76-77 ──────────────────────────────────────────────────── */
export const Masking = {
  PAGE: 'MitS pp.76-77',
  /** Successes an observer needs: the grade difference, at least 1. */
  needed(targetGrade, viewerGrade) { return Math.max(1, nat(targetGrade) - nat(viewerGrade)); },
  /** Deliberate masking: 2 × grade dice vs TN own Magic; every 2 successes cancel 1 viewer success. */
  deliberateDice(grade) { return nat(grade) * 2; },
  pierced({ viewer, deliberate = 0, targetGrade, viewerGrade }) {
    const left = Math.max(0, nat(viewer) - Math.floor(nat(deliberate) / 2));
    const need = Masking.needed(targetGrade, viewerGrade);
    return { left, need, pierced: left >= need };
  },
};

Masking.coverage = ({ grade = 0, fociForce = 0, spellForce = 0, deliberateSuccesses = null, deliberateTN = null } = {}) => {
  const total = nat(fociForce) + nat(spellForce);
  const free = nat(grade);
  if (total <= free) return { total, free, hidden: true, needsDeliberate: false, tn: null };
  const tn = deliberateTN ?? total;
  const hidden = deliberateSuccesses != null && nat(deliberateSuccesses) > 0;
  return { total, free, hidden, needsDeliberate: true, tn: Math.max(2, nat(tn)) };
};

/* ── Cleansing · p.74 ────────────────────────────────────────────────────── */
export const Cleansing = {
  PAGE: 'MitS p.74',
  tn(count) { return Math.max(2, nat(count) * 2); },
  reduced(successes, count) { return Math.min(nat(count), Math.floor(nat(successes) / 2)); },
  actions(count) { return nat(count) * 2; },
  /** Drain: (count)D. */
  drain(count) { return { tn: Math.max(2, nat(count)), level: 'D' }; },
  overGrade(count, grade) { return nat(count) > nat(grade); },
};

/* ── Divining · pp.74-75 ─────────────────────────────────────────────────── */
export const Divining = {
  PAGE: 'MitS pp.74-75',
  QUESTIONS: [
    { key: 'vvague',   label: 'Very vague',    tn: 4 },
    { key: 'vague',    label: 'Vague',         tn: 5 },
    { key: 'general',  label: 'General',       tn: 6 },
    { key: 'specific', label: 'Specific',      tn: 8 },
    { key: 'vspecific',label: 'Very specific', tn: 10 },
  ],
  tn(key, repeats = 0) {
    const q = Divining.QUESTIONS.find(x => x.key === key) ?? Divining.QUESTIONS[2];
    return q.tn + 2 * nat(repeats);
  },
  result(successes, allOnes = false) {
    if (allOnes) return 'Misleading — the signs point the wrong way.';
    const s = nat(successes);
    if (s === 0) return 'Nothing useful.';
    if (s <= 2) return 'Cryptic.';
    if (s <= 4) return 'Mildly helpful.';
    return 'About the detail asked for.';
  },
  /** Divinations a week = grade (p.75); the Divining skill is capped by the fortune-telling skill. */
  perWeek(grade) { return nat(grade); },
};

/* ── Invoking · pp.75-76 ─────────────────────────────────────────────────── */
export const Invoking = {
  PAGE: 'MitS pp.75-76',
  /** The great form's Force for the second test and its Drain: Force × 2 − grade, never under 2. */
  force(force, grade) { return Math.max(2, nat(force) * 2 - nat(grade)); },
};

/* ── Great forms · pp.75, 106-107 (TODO 394) ─────────────────────────────── */
export const GreatForm = {
  PAGE: 'MitS pp.75, 106-107',

  /** Spirits with NO great form (p.75): watchers, allies, ancestor spirits. Keys and words are matched. */
  EXCLUDED: Object.freeze(['watcher', 'ally', 'ancestor']),
  excluded(...names) {
    const hay = names.map(n => String(n ?? '').toLowerCase()).join(' ');
    return GreatForm.EXCLUDED.find(w => hay.includes(w)) ?? null;
  },

  /** Points the summoner has to spend on the physical bonus: grade ÷ 2, rounded down (p.107). */
  points: grade => Math.floor(nat(grade) / 2),

  /** The Great Form Physical Bonus Table (p.107): what one increase costs in points. */
  TABLE: Object.freeze({ armor: { label: 'Armor +1', cost: 1 }, body: { label: 'Body +1', cost: 1 }, reach: { label: 'Reach +1', cost: 2 } }),

  /** An allocation `{ armor, body, reach }` (increases): points spent, points left, and whether it fits. */
  allocate(grade, wanted = {}) {
    const have = GreatForm.points(grade);
    const spent = Object.entries(GreatForm.TABLE).reduce((n, [k, d]) => n + nat(wanted[k]) * d.cost, 0);
    return { have, spent, left: have - spent, ok: spent <= have };
  },

  /** The bonus as words, for the card. */
  describeBonus(wanted = {}) {
    const bits = Object.entries(GreatForm.TABLE).filter(([k]) => nat(wanted[k]) > 0).map(([k, d]) => `${d.label.replace('+1', `+${nat(wanted[k])}`)}`);
    return bits.length ? bits.join(', ') : 'no physical bonus';
  },

  /**
   * What a great form adds, by the kind of spirit (pp.106-107) — stated for the GM to mark on the spirit, never applied.
   * `category` is the SPIRIT_TYPES category (elemental · nature · element · blood · insect), where `element` is a spirit of the
   * elements; `cls` is a nature spirit's CLASS (`SPIRIT_TYPES[key].spiritClass`: man, land, sky, waters), never its environment
   * (Forest, Home): the book gives storm to spirits of the land, sea and sky and divination to spirits of man (p.107).
   */
  perks({ category = '', force = 1, cls = '' } = {}) {
    const F = nat(force), out = [];
    const cat = String(category).toLowerCase();
    if (['elemental', 'nature', 'blood'].includes(cat)) out.push(`uses its powers on ${F} targets at once (Force)`);
    if (cat === 'blood') out.push('is not held to the range of sentient beings', 'gains the engulf power (a water engulf, SR3 p.263)');
    if (cat === 'elemental') {
      out.push(`engulf can be an area attack, radius ${F} m, and may spare friends`,
        'in physical form, showy effects in line of sight (fire ignites, water bursts pipes, air makes Difficult Ground, earth tremors)');
    }
    if (cat === 'element') {
      out.push('crosses domain lines as a great nature spirit does, and counts as one bound spirit toward the Charisma limit',
        'has the storm power (p.99) and cleansing (as the metamagic, its Essence in place of Sorcery)');
    }
    if (cat === 'nature') {
      out.push('crosses domain lines and does not count toward one spirit per domain; the limit is Charisma bound spirits');
      if (['land', 'sky', 'waters'].includes(cls)) out.push('has the storm power (p.99)');
      if (cls === 'man') out.push('has divination (p.99) for questions about its domain');
    }
    return out;
  },
  /** Great loa (p.107): possess astrally active beings as well as houngans and serviteurs, for as long as they like; immunity to normal weapons while possessing; one more power by type. */
  LOA: 'Great loa possess any astrally active being (not just houngans and serviteurs), for as long as they want; the host takes the loa\'s visage over the whole body; immunity to normal weapons while possessing; plus one power by type (Loa Spirit Powers, p.103).',
};

/* ── Tattoo quickening · p.78 (TODO 394) ─────────────────────────────────── */
export const TattooQuickening = {
  PAGE: 'MitS pp.78-79',
  /** Radicals for the inks: 1 unit per 2 Force Points (round up) (p.78). */
  radicals: force => Math.ceil(nat(force) / 2),
  /** The Enchanting (Alchemy) Test mixes the ink: TN = the units, at least 2; base time 10 days (p.78). */
  alchemyTN: force => Math.max(2, TattooQuickening.radicals(force)),
  ALCHEMY_DAYS: 10,
  /** The smallest tattoo: Force² × 100 square centimetres. */
  minArea: force => nat(force) * nat(force) * 100,
  /** The base time to draw it: Force² days; the Tattooing (4) Test divides it; no success doubles it; all 1s ruins it. */
  TATTOOING_TN: 4,
  baseDays: force => nat(force) * nat(force),
  days(force, successes, allOnes = false, base = TattooQuickening.baseDays(force)) {
    if (allOnes) return null;
    return nat(successes) > 0 ? Math.max(1, Math.floor(base / nat(successes))) : base * 2;
  },
  /** Effective Force to dispel: twice the Karma paid (p.78). */
  dispelForce: karma => nat(karma) * 2,
};

/* ── Sacrificing · pp.133-134 (TODO 394) ─────────────────────────────────── */
export const Sacrificing = {
  PAGE: 'MitS pp.133-134',
  /** The melee test to wound the donor is a Melee Combat test at TN 2, part of the casting's Complex Action. */
  MELEE_TN: 2,
  /** Each box of Physical damage on the donor lowers the effective Force for Drain; a killed donor lowers it by half their Essence more (round down). */
  reduction({ boxes = 0, killed = false, essence = 0 } = {}) {
    return nat(boxes) + (killed ? Math.floor(Math.max(0, Number(essence) || 0) / 2) : 0);
  },
  /** Does this Drain Code turn on the Damage Level chosen at the cast (a combat spell's "(DL+1)")? Then it must be asked. */
  asksLevel: code => /DL|DAMAGE/i.test(String(code ?? '')),
  /** The Force the Drain is worked out at — never below 1; the Sorcery and Spell Resistance Tests keep the real Force. */
  effectiveForce(force, opts = {}) { return Math.max(1, nat(force) - Sacrificing.reduction(opts)); },
  /** Never learned by a self-initiate; a group that already knows it must teach it (p.133). */
  learnWarnings({ selfInitiate = false, group = true } = {}) {
    const out = [];
    if (selfInitiate) out.push('a self-initiate can never learn Sacrificing (p.133)');
    else if (!group) out.push('Sacrificing cannot be learned without a group that knows it (p.133)');
    return out;
  },
  /** Only sentient creatures may be donors; a spirit only if it inhabits a living body (p.134). */
  donorProblems({ sentient = true, spirit = false, inhabitsBody = false } = {}) {
    const out = [];
    if (!sentient) out.push('only sentient creatures can be donors (p.134)');
    if (spirit && !inhabitsBody) out.push('a spirit cannot be a donor unless it inhabits a living body (p.134)');
    return out;
  },
};

/* ── Masking wards · p.89 (TODO 394) ─────────────────────────────────────── */
export const MaskingWard = {
  PAGE: 'MitS p.89',
  /** A ward masks only a magical effect of its own Force or less. */
  masks: (wardForce, effectForce) => nat(effectForce) <= nat(wardForce),
  /** Seeing it: a Magic Test against the ward's Force; successes must equal or beat the grade difference (creator − viewer); lowest creator grade when several made it. */
  needed(creatorGrades, viewerGrade) {
    const list = (Array.isArray(creatorGrades) ? creatorGrades : [creatorGrades]).map(nat);
    const grade = list.length ? Math.min(...list) : 0;
    return Math.max(1, grade - nat(viewerGrade));
  },
  tn: wardForce => Math.max(2, nat(wardForce)),
  seen: (successes, needed) => nat(successes) >= nat(needed) && nat(successes) > 0,
  /** Only an initiate (or a spirit with aura masking) can even try; unseen it still blocks, cannot be targeted by spells or fooled by a synchronized aura. */
  CAN_TRY: 'an initiate or a spirit with aura masking',
};
