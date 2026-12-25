/**
 * Good Karma and spirits · *Magic in the Shadows* (TODO 219). Pure — no Foundry.
 *
 * What a magician pays in Good Karma for a spirit, and what a free spirit does with the Good Karma it is given.
 * (Initiation p.58, joining a magical group p.65, quickening p.77-78, bonding foci pp.45, 71, 169, learning a spell
 * SR3 p.180 and the Karma Pool are already built — see `data/initiation.mjs`, `data/magic-group.mjs`,
 * `data/metamagic.mjs`, `data/anchoring.mjs`, `data/foci-stack.mjs`, `data/karma-uses.mjs`. This file holds the rest.)
 *
 *   WATCHERS · MitS p.100   "paying Karma equal to its life span in weeks or expending the same number of units of ritual
 *                            materials at a cost of 1,000 nuyen per unit" — any mix of the two. Force at most half the
 *                            conjurer's Magic (rounded up); "Watcher spirits can only ever have 1 Karma Point."
 *   GUARD ELEMENTALS · MitS pp.88, 98   "paying Good Karma equal to its Force" binds an elemental to a site for one year
 *                            and one day; it then no longer counts against the Charisma limit.
 *   SERVITEUR · MitS p.104  "A player character must pay a flat fee of 10 Karma to become a serviteur."
 *   ALLIES · MitS pp.108-113   the Designing an Ally tables (forms, Force, Attributes, skills, powers, spells, Karma Pool),
 *                            the ally formula (complexity = Karma / 5) and the ritual of change.
 *   FREE SPIRITS · MitS pp.114, 116, 118   Good Karma is a GIFT: a magician gives it 1:1, an aspected magician or adept 2:1,
 *                            a mundane 3:1; the spirit spends it on Spirit Energy, Force, skills, spells and Karma Pool.
 *
 * ⚠ Offer, never apply: every figure here is a price or a plan; the caller charges what the player confirms.
 */

const int = v => Math.trunc(Number(v) || 0);
const nat = v => Math.max(0, int(v));
const sum = (from, to, perStep) => { let t = 0; for (let n = nat(from); n < nat(to); n++) t += perStep(n); return t; };

/* ── Watchers (MitS p.100) ───────────────────────────────────────────────────────────────────── */

export const Watchers = {
  PAGE: 'MitS p.100',
  /** 1,000 nuyen of ritual materials stands in for one week. */
  UNIT_NUYEN: 1000,
  /** "Watcher spirits can only ever have 1 Karma Point." */
  MAX_KARMA_POOL: 1,

  /** The highest Force a watcher may be given: Magic ÷ 2, rounded up. */
  maxForce: magic => Math.ceil(nat(magic) / 2),

  /** How many watchers a conjurer can keep at once: his Charisma. */
  maxCount: charisma => nat(charisma),

  /**
   * A watcher that lasts `weeks` weeks: each week is paid in Karma OR in a unit of ritual materials, in any mix
   * ("3 units and 2 Karma" for 5 weeks). `units` is what the conjurer has to spend; units beyond the weeks are not used.
   * @returns {{ weeks, units, karma, nuyen, surplus }}
   */
  lifeSpanPayment({ weeks = 0, units = 0 } = {}) {
    const w = nat(weeks), u = Math.min(nat(units), w);
    return { weeks: w, units: u, karma: w - u, nuyen: u * Watchers.UNIT_NUYEN, surplus: Math.max(0, nat(units) - w) };
  },
};

/* ── Guard elementals (MitS pp.88, 98) ───────────────────────────────────────────────────────── */

export const GuardSpirits = {
  PAGE: 'MitS p.98',
  /** "It will guard its site for one year and one day." */
  DAYS_GUARDED: 366,

  /** Good Karma to bind an elemental to a site: equal to its Force. */
  karma: force => nat(force),

  /** A disrupted guard "will return to their guard post in 28 days minus their Force" (never under a day — p.98's 24-hour floor). */
  returnDays: force => Math.max(1, 28 - nat(force)),
};

/* ── Serviteurs (MitS p.104) ─────────────────────────────────────────────────────────────────── */

export const Serviteur = {
  PAGE: 'MitS p.104',
  FEE: 10,
};

/* ── Allies (MitS pp.108-113) ────────────────────────────────────────────────────────────────── */

export const AllyKarma = {
  PAGE: 'MitS pp.110-112',
  SENSE_LINK: 5,
  PHYSICAL: ['body', 'quickness', 'strength'],

  /** The first form is free, each additional one is 1 Karma. `forms` is the total number of forms (0 for an inhabiting ally). */
  formsCost: forms => Math.max(0, nat(forms) - 1),

  /** Raising Force one step costs 5 × the CURRENT Force; the first point is the creator's Magic Point. 1→4 = 5 × (1+2+3) = 30. */
  forceCost: (from, to) => sum(from, to, f => 5 * f),

  /** Raising a physical Attribute one step costs its current rating: 4→7 = 4+5+6 = 15. Mental Attributes cannot be changed. */
  attributeCost: (from, to) => sum(from, to, a => a),

  /** Initial skills: 1 Karma per Active Skill point, 0.5 per Knowledge point. */
  initialSkillCost: ({ active = 0, knowledge = 0 } = {}) => nat(active) + nat(knowledge) / 2,

  /** Raising a skill one step costs its current rating (active and knowledge alike): 3→4 = 3. */
  skillRaiseCost: (from, to) => sum(from, to, r => r),

  /** Additional initial spells cost Karma equal to the spell's Force (the first, random one is free). */
  spellsCost: forces => (Array.isArray(forces) ? forces : []).reduce((s, f) => s + nat(f), 0),

  /** "An ally spirit may not have a Karma Pool greater than twice its Force." */
  poolCap: force => 2 * nat(force),

  /** Karma Pool added beyond the free first point comes out of the summoner's own Karma Pool, one for one — not Good Karma. */
  poolPointsPaid: pool => Math.max(0, nat(pool) - 1),

  /** "Complexity equals the Karma cost of the ally divided by 5. Round fractions off to the nearest whole number." */
  complexity: karma => Math.round(nat(karma) / 5),

  /**
   * The design of a new ally. Physical Attributes start at the Force; `physical` holds the ratings the player wants
   * (a key left out stays at Force). Nothing here is refused: a Karma Pool over the cap, a skill the master lacks and the
   * rest are reported in `warnings`.
   */
  design({ force = 1, forms = 1, physical = {}, skills = {}, senseLink = false, spells = [], karmaPool = 1 } = {}) {
    const f = Math.max(1, nat(force));
    const lines = [];
    const add = (label, karma) => { if (karma) lines.push({ label, karma }); };
    add('Forms', AllyKarma.formsCost(forms));
    add(`Force 1 → ${f}`, AllyKarma.forceCost(1, f));
    for (const key of AllyKarma.PHYSICAL) {
      const want = nat(physical[key] ?? f);
      add(`${key[0].toUpperCase()}${key.slice(1)} ${f} → ${want}`, want > f ? AllyKarma.attributeCost(f, want) : 0);
    }
    add('Skills', AllyKarma.initialSkillCost(skills));
    add('Sense link', senseLink ? AllyKarma.SENSE_LINK : 0);
    add('Additional spells', AllyKarma.spellsCost(spells));
    // Fractional Knowledge Skill points round UP when paid — the book prints ".5 Karma" and no rounding rule.
    const karma = Math.ceil(lines.reduce((s, l) => s + l.karma, 0));
    const warnings = [];
    if (nat(karmaPool) > AllyKarma.poolCap(f)) warnings.push(`Karma Pool ${nat(karmaPool)} is over twice the Force (${AllyKarma.poolCap(f)}).`);
    const complexity = AllyKarma.complexity(karma);
    return {
      karma, lines, complexity, formulaTN: AllyKarma.testTN(complexity), baseDays: 2 * complexity,
      poolPoints: AllyKarma.poolPointsPaid(karmaPool), magicPoint: 1, warnings,
    };
  },

  /** No Success Test has a target number under 2 (SR3 p.38): a small ally's complexity can be 0 or 1. */
  testTN: n => Math.max(2, nat(n)),

  /**
   * The ally formula (MitS p.111): a Conjuring Test against the complexity; the base time is twice the complexity in days,
   * divided by the successes — twice the base time if there are none. Every day spent away costs two more days.
   */
  formulaDays({ complexity = 0, successes = 0 } = {}) {
    const base = 2 * nat(complexity);
    const s = nat(successes);
    return s > 0 ? Math.ceil(base / s) : 2 * base;
  },
  /** Days of work left after being called away: what was left, plus two for every day away (book: 8 left + 4 away × 2 = 16). */
  formulaDaysAfterAbsence: ({ total = 0, worked = 0, away = 0 } = {}) => Math.max(0, nat(total) - nat(worked)) + 2 * nat(away),

  /** The ritual of summoning (p.111-112): materials Force × 1,000 nuyen, a base time of Force days divided by the successes. */
  summoningRitual({ force = 1, successes = 0 } = {}) {
    const f = Math.max(1, nat(force)), s = nat(successes);
    const days = s > 0 ? Math.ceil(f / s) : f;
    return {
      days, fails: s === 0, materialsNuyen: f * 1000, tn: AllyKarma.testTN(f),
      // "(Force + cumulative days)L Stun damage using Willpower", every day, cumulative.
      drainCodes: Array.from({ length: days }, (_, i) => f + i + 1),
    };
  },

  /**
   * A ritual of change (p.112): the Karma for what it adds. `raise` is `{ forceTo, attributes: [{from,to}], skills: [{from,to}],
   * forms, senseLink, spells: [Force…], poolAdded }`. The Conjuring Test's target number is the Force plus the points added;
   * raising Force makes it the Force raised to.
   */
  change({ force = 1, forceTo = null, attributes = [], skills = [], forms = 0, senseLink = false, spells = [], poolAdded = 0 } = {}) {
    const f = Math.max(1, nat(force));
    const to = forceTo != null && nat(forceTo) > f ? nat(forceTo) : f;
    const attr = (attributes ?? []).reduce((s, a) => s + AllyKarma.attributeCost(a.from, a.to), 0);
    const skl = (skills ?? []).reduce((s, a) => s + AllyKarma.skillRaiseCost(a.from, a.to), 0);
    const attrPoints = (attributes ?? []).reduce((s, a) => s + Math.max(0, nat(a.to) - nat(a.from)), 0);
    const sklPoints = (skills ?? []).reduce((s, a) => s + Math.max(0, nat(a.to) - nat(a.from)), 0);
    const points = (to - f) + attrPoints + sklPoints + nat(forms) + nat(poolAdded);
    const karma = AllyKarma.forceCost(f, to) + attr + skl + nat(forms) + (senseLink ? AllyKarma.SENSE_LINK : 0) + AllyKarma.spellsCost(spells);
    return {
      karma, points, poolPoints: nat(poolAdded),
      tn: AllyKarma.testTN(to > f ? to : f + points),
      days: to,   // "All the requirements and ratings used for the ritual of summoning apply" — Force days, divided by successes
      materialsNuyen: to * 1000,
    };
  },
};

/* ── Free spirits and Good Karma (MitS pp.114, 116, 118) ─────────────────────────────────────── */

export const FreeSpiritKarma = {
  PAGE: 'MitS p.116',
  /** Good Karma the donor pays per point the spirit receives. */
  RATIOS: { magician: 1, aspected: 2, adept: 2, mundane: 3 },
  /** Karma Pool for a free spirit costs 10 Good Karma a point — at the gamemaster's discretion. */
  POOL_COST: 10,

  /** Which kind of donor a character is, from the Magic Type's name (`SR3E.magicTypes`). No type: a mundane, whatever the Magic. */
  donorKind(magicType) {
    const t = String(magicType ?? '').trim();
    if (t === 'Full Magician') return 'magician';
    if (t === 'Adept') return 'adept';
    if (['Conjurer', 'Sorcerer', 'Elementalist', 'Shamanist', 'Wu Fa'].includes(t)) return 'aspected';
    return 'mundane';
  },

  ratioFor: kind => FreeSpiritKarma.RATIOS[kind] ?? 3,

  /** The Conjuring ritual improves the ratio by 1 (never below 1:1). It may be tried once per payment. */
  improvedRatio: (ratio, succeeded) => (succeeded ? Math.max(1, nat(ratio) - 1) : nat(ratio)),

  /** The ritual's target number: the spirit's Force + Spirit Energy; +2 when performed for someone else. */
  ritualTN: ({ force = 0, spiritEnergy = 0, onBehalf = false } = {}) => nat(force) + nat(spiritEnergy) + (onBehalf ? 2 : 0),

  /** What the donor pays to give the spirit `gift` points of Good Karma. */
  cost: (gift, ratio) => nat(gift) * Math.max(1, nat(ratio)),
  /** What a spirit receives when the donor pays `spent` (the book rounds the ratio down; leftover points are not wasted by the caller's choice). */
  received: (spent, ratio) => Math.floor(nat(spent) / Math.max(1, nat(ratio))),

  /** Spirit Energy: the new value in Good Karma; it can never exceed the Force. */
  spiritEnergyCost: current => nat(current) + 1,
  canRaiseSpiritEnergy: ({ force, spiritEnergy }) => nat(spiritEnergy) + 1 <= nat(force),

  /**
   * Raising Force by 1: 3 × the new Force in Good Karma and ONE point of Spirit Energy. Short of Karma, the spirit may
   * convert Spirit Energy to Good Karma 1:1 — the sacrificed point still has to be left over.
   * Book: Force 5, SE 3 → Force 6 costs 18 and SE 2; with only 16, two SE are converted (and the sacrificed one is the third).
   */
  raiseForce({ force = 1, spiritEnergy = 0, karma = 0 } = {}) {
    const cost = 3 * (nat(force) + 1);
    const short = Math.max(0, cost - nat(karma));
    const seNeeded = short + 1;   // converted + the one sacrificed
    const ok = nat(spiritEnergy) >= seNeeded;
    return {
      cost, short, convert: short, ok,
      forceAfter: nat(force) + 1,
      spiritEnergyAfter: Math.max(0, nat(spiritEnergy) - seNeeded),
      karmaAfter: Math.max(0, nat(karma) - cost) + 0,
      karmaSpent: Math.min(cost, nat(karma)),
    };
  },

  /** Learning a spell: the usual Karma, equal to the Force (SR3 p.180) — the spirit needs no tools or teacher, only the time. */
  spellCost: force => nat(force),

  /** Karma Pool: 10 per point. */
  poolCost: points => nat(points) * FreeSpiritKarma.POOL_COST,

  /** A free spirit teaching a metamagical technique: "a minimum Karma cost equal to their Spirit Energy"; Invoking is double. */
  teachingMinimum: (spiritEnergy, technique = '') => nat(spiritEnergy) * (/invok/i.test(String(technique)) ? 2 : 1),
};
