/**
 * Insect shamans, hives and nests, Queens and Mothers, free insect spirits, the Mosquito's feeding and the Mantid's cycle
 * · MitS pp.127-135 (TODO 312). The Insect Spirit Table and the flesh-form rules are `insect-spirits.mjs`.
 *
 * ⚠ Offer, never apply. Every limit here is a number the card states and a warning the dialog shows; the GM can always
 * override. Nothing is refused.
 *
 * Pure — no Foundry. Every function is a static on `InsectHive`, so a mutant can replace it.
 */

const nat = n => Math.max(0, Math.trunc(Number(n) || 0));

/** What each insect spirit power does, in short — MitS p.132-133 (paraphrased). The rest are the standard critter powers. */
export const POWER_TEXT = {
  'Animal Control': 'A Queen/Mother sends swarms of ordinary insects of her kind to scout (through their senses) or attack in a mass. Complex, LOS, sustained (MitS p.132).',
  'Aura Masking': 'As a free spirit\'s aura masking (p.117), but tested with the Queen\'s/Mother\'s Spirit Energy; with no Queen yet, the summoning shaman\'s initiate grade (MitS p.132).',
  'Compulsion': 'Pheromones that compel anyone who smells them within Force metres: an Opposed Test, her Force against the target\'s Willpower, and each net success controls one of his actions, at once (MitS p.132-133). Complex, LOS, sustained.',
  'Share Minds': 'Every spirit she controls shares a two-way telepathic bond with her: a message either way is a Free Action, she can see and hear through one subject at a time. Subjects reach each other only through her (MitS p.133).',
  'Skill': 'A worker has one Build/Repair or other non-magical skill, chosen by the summoner, at a rating equal to its Force (MitS p.133).',
  'Summoning': 'Queens and Mothers bring other insect spirits into the world by these rules (MitS p.133).',
};

export const InsectHive = {
  POWER_TEXT,

  /** The short rule for a power, by name — "Animal Control (Ants)" reads "Animal Control". '' for a standard critter power. */
  powerText: name => POWER_TEXT[String(name ?? '').replace(/\s*\(.*\)\s*$/, '')] ?? '',

  // ---- Insect Potency · p.127-128 --------------------------------------------------------------------------------------
  /** A new insect shaman's Potency: 1D6 ÷ 2, round down (p.128). */
  startingPotency: d6 => Math.floor(Math.max(1, Math.min(6, Math.trunc(Number(d6) || 1))) / 2),

  // ---- Hive: before the Queen · p.129 ---------------------------------------------------------------------------------
  /**
   * Before the Queen arrives, the shaman may control (Potency x 10) true-form workers and soldiers, whose total Force is at most
   * (Magic x Potency x 5). Flesh-forms of either type do not count (p.129).
   */
  hiveBeforeQueen: ({ potency, magic }) => ({ maxSpirits: nat(potency) * 10, maxForce: nat(magic) * nat(potency) * 5 }),

  /** The true-form workers and soldiers of a list of spirits `{ form, caste, force }` — the ones the pre-Queen limits count (p.129). */
  counted: spirits => (spirits ?? []).filter(s => s.form !== 'flesh' && (s.caste === 'worker' || s.caste === 'soldier')),

  /** The usage against the pre-Queen limits. */
  usage(spirits) {
    const c = InsectHive.counted(spirits);
    return { count: c.length, force: c.reduce((n, s) => n + nat(s.force), 0) };
  },

  // ---- Hive: with the Queen · p.130 ----------------------------------------------------------------------------------
  /** A Queen's daily summoning points with her shaman: her Force + Spirit Energy + the shaman's Magic + Potency (p.130). */
  queenDailyPoints: ({ queenForce, spiritEnergy = 0, magic, potency }) => nat(queenForce) + nat(spiritEnergy) + nat(magic) + nat(potency),

  /** What a spirit costs against the day's points: a soldier twice its Force, a worker its Force (p.130). Others, their Force. */
  summonCost: (caste, force) => (caste === 'soldier' ? 2 : 1) * nat(force),

  /** True-form soldiers a hive may hold: Queen's Force x the shaman's Charisma; workers: Queen's Force x the shaman's Willpower x 10 (p.130). */
  hiveCaps: ({ queenForce, charisma, willpower }) => ({ soldiers: nat(queenForce) * nat(charisma), workers: nat(queenForce) * nat(willpower) * 10 }),

  /** The Queen's price for a point of Force or Spirit Energy: 2 points of the shaman's Potency (p.130). */
  potencyPrice: points => 2 * nat(points),

  /** What a Queen's Spirit Energy lends the shaman's Potency: any of it, but it cannot also bolster her own Force (p.130). */
  potencyLent: ({ spiritEnergy, lent }) => Math.min(nat(spiritEnergy), nat(lent)),

  // ---- Solitary nests · p.132 ----------------------------------------------------------------------------------------
  /** Without a Mother, a solitary shaman controls (Magic + Willpower) x Potency spirits of either sex (p.132). */
  nestWithoutMother: ({ magic, willpower, potency }) => (nat(magic) + nat(willpower)) * nat(potency),

  /** A Mother invests host bodies each day up to her Force + Spirit Energy in total Force, at most her own Force in one spirit (p.132). */
  motherDaily: ({ force, spiritEnergy = 0 }) => ({ totalForce: nat(force) + nat(spiritEnergy), perSpirit: nat(force) }),

  /** Producing another Mother takes twice the birthing Mother's Force in days, at the same Force; nothing else that time (p.132). */
  motherBirth: ({ force }) => ({ days: 2 * nat(force), force: nat(force) }),

  /** Male Mantids a shaman controls: one female and as many males as her Magic (p.131; "her" read as the shaman, who is the subject). */
  mantidShaman: ({ magic }) => ({ females: 1, males: nat(magic) }),

  // ---- Warnings in the summon dialog · all warn, none refuses -------------------------------------------------------
  /**
   * What is wrong with this summoning, in words. `existing` is the shaman's spirits `{ form, caste, force }`; `queen` the shaman's
   * Queen (or the solitary Mother) `{ force, spiritEnergy }` if she is already here.
   */
  summonWarnings({ colony, type, caste, form = 'true', force, potency = 0, magic = 0, willpower = 0, charisma = 0, existing = [], queen = null, knowsInvoking = true }) {
    const out = [];
    const f = nat(force);
    if ((caste === 'queen' || caste === 'mother' || (type === 'mantid' && caste === 'female')) && !knowsInvoking) {
      out.push('A Queen, Mother or female Mantid is summoned as a great form: only an initiate who knows Invoking can (MitS p.128, 131).');
    }
    if (caste === 'queen' && existing.some(s => s.caste === 'queen')) out.push('A shaman can only summon one Queen (MitS p.130).');
    if (type === 'mantid' && caste === 'female' && existing.some(s => s.type === 'mantid' && s.caste === 'female')) out.push('A Mantid shaman controls only one female (MitS p.131).');
    if (type === 'mantid' && caste === 'male') {
      const males = existing.filter(s => s.type === 'mantid' && s.caste === 'male').length;
      if (males >= nat(magic)) out.push(`A Mantid shaman controls at most Magic (${nat(magic)}) males (MitS p.131).`);
    }
    if (colony === 'hive' && (caste === 'worker' || caste === 'soldier') && form !== 'flesh' && !queen) {
      const lim = InsectHive.hiveBeforeQueen({ potency, magic });
      const u = InsectHive.usage(existing);
      if (u.count + 1 > lim.maxSpirits) out.push(`Before the Queen, a shaman controls at most Potency x 10 = ${lim.maxSpirits} true-form workers and soldiers (${u.count} now; MitS p.129).`);
      if (u.force + f > lim.maxForce) out.push(`Their total Force is capped at Magic x Potency x 5 = ${lim.maxForce} (${u.force} now, ${u.force + f} with this one; MitS p.129).`);
    }
    if (colony === 'hive' && queen && (caste === 'worker' || caste === 'soldier') && form !== 'flesh') {
      const caps = InsectHive.hiveCaps({ queenForce: queen.force, charisma, willpower });
      const same = existing.filter(s => s.caste === caste && s.form !== 'flesh').length;
      const cap = caste === 'soldier' ? caps.soldiers : caps.workers;
      if (same + 1 > cap) out.push(`A hive holds at most ${cap} true-form ${caste}s (${caste === 'soldier' ? 'Queen\'s Force x Charisma' : 'Queen\'s Force x Willpower x 10'}; MitS p.130).`);
    }
    if (colony === 'solitary' && (caste === 'male' || caste === 'female') && type !== 'mantid' && !queen) {
      const cap = InsectHive.nestWithoutMother({ magic, willpower, potency });
      const n = existing.filter(s => (s.caste === 'male' || s.caste === 'female')).length;
      if (n + 1 > cap) out.push(`With no Mother, a shaman controls at most (Magic + Willpower) x Potency = ${cap} spirits (${n} now); a Mother is needed for more (MitS p.132).`);
    }
    if (colony === 'solitary' && queen && (caste === 'male' || caste === 'female') && f > nat(queen.force)) {
      out.push(`A Mother invests at most her own Force (${nat(queen.force)}) in one spirit (MitS p.132).`);
    }
    return out;
  },

  // ---- The Queen or Mother falls · p.130-132 -----------------------------------------------------------------------
  /** If the Queen is banished or destroyed: the shaman is mundane for good and takes Mental Flaws worth her Spirit Energy in points (p.130). */
  queenLost: ({ spiritEnergy = 0 } = {}) => ({ shamanMundane: true, mentalFlawPoints: nat(spiritEnergy), hiveDestroyed: true }),

  /** If she is only disrupted, the shaman loses the Potency her Spirit Energy lent, and the spirits it paid for, until she returns (p.130). */
  queenDisrupted: ({ lent = 0 } = {}) => ({ potencyLost: nat(lent) }),

  /**
   * A spirit's chance to go free when its Queen/Mother dies (p.132): a Force Test at twice (Force + Spirit Energy); a good merge at
   * Force + Spirit Energy. ⚠ "twice the Queen's/Mother's Force plus Spirit Energy" is read as twice the SUM — it makes the good merge's
   * target number exactly half, as the sentence contrasts them.
   */
  freeTest({ spiritForce, queenForce, queenEnergy = 0, goodMerge = false }) {
    const sum = nat(queenForce) + nat(queenEnergy);
    return { dice: nat(spiritForce), tn: Math.max(2, goodMerge ? sum : 2 * sum) };
  },

  /** What a free insect spirit gains at once: 1D3 free spirit powers and 1 point of Spirit Energy (p.132). `d3` is the roll, 1 to 3. */
  freeGains: d3 => ({ powers: Math.max(1, Math.min(3, Math.trunc(Number(d3) || 1))), spiritEnergy: 1 }),

  /** A free insect spirit cannot summon or produce other insect spirits as a Queen can (p.132). */
  freeKeepsSummoning: () => false,

  /** Feeding on spirits: 1 Karma for every 4 Force drained, round down (p.132). */
  feedKarma: forceDrained => Math.floor(nat(forceDrained) / 4),

  /** The aura-masking rating of a merged spirit: the Queen's Spirit Energy, or — before she arrives — the shaman's initiate grade (p.132). */
  maskingRating: ({ queenEnergy = null, shamanGrade = 0 }) => (queenEnergy === null || queenEnergy === undefined ? nat(shamanGrade) : nat(queenEnergy)),

  // ---- Compulsion · p.132-133 --------------------------------------------------------------------------------------
  /** The Opposed Test: her Force against the target's Willpower, each at the other's rating as the target number; reach = Force metres. */
  compulsionTest: ({ force, willpower }) => ({ dice: nat(force), tn: Math.max(2, nat(willpower)), targetDice: nat(willpower), targetTN: Math.max(2, nat(force)), rangeMetres: nat(force) }),
  /** Actions she controls: the net successes (p.133). */
  compulsionActions: (hits, resisted) => Math.max(0, nat(hits) - nat(resisted)),

  // ---- Mosquito feeding · p.131 ------------------------------------------------------------------------------------
  /**
   * After a first attack pierces the target, the next action is an Opposed Test: the Mosquito's Force against the target's
   * UNAUGMENTED Body; each net success is one box of damage (blood drawn). It sucks until the victim dies and does nothing else;
   * the victim breaks away by winning an Opposed Strength Test (p.131).
   */
  mosquitoSuck: ({ force, body }) => ({ dice: nat(force), tn: Math.max(2, nat(body)), targetDice: nat(body), targetTN: Math.max(2, nat(force)) }),
  mosquitoBoxes: (hits, resisted) => Math.max(0, nat(hits) - nat(resisted)),

  // ---- The female Mantid's cycle · p.131 ---------------------------------------------------------------------------
  /** She can make new spirits every 2D6 weeks (p.131). */
  mantidIntervalWeeks: (a, b) => nat(a) + nat(b),

  /**
   * Merging and consuming males: she takes up to Force + Spirit Energy in total Force; a male she cannot finish keeps the Force left,
   * and is the first she eats next time; each merging takes the male's Force in hours (p.131). `males` are Force ratings in order.
   * Returns `{ capacity, consumed, left: [Force left per male], hours, invest }` — `invest` is twice the Force consumed.
   */
  mantidConsume({ force, spiritEnergy = 0, males = [] }) {
    const capacity = nat(force) + nat(spiritEnergy);
    let room = capacity, hours = 0;
    const left = [];
    for (const m of males.map(nat)) {
      const take = Math.min(room, m);
      room -= take;
      if (take > 0) hours += m;
      left.push(m - take);
    }
    const consumed = capacity - room;
    return { capacity, consumed, left, hours, invest: 2 * consumed };
  },

  /** Investing a new Mantid costs her Force points: 1 per point for a male, 2 per point for a female; 1 hour per point of Force (p.131). */
  mantidInvestCost: (sex, newForce) => (sex === 'female' ? 2 : 1) * nat(newForce),
  mantidInvestHours: newForce => nat(newForce),

  /** Male Mantids always invest as true-forms, the female always as a flesh-form in a host of her own sex (p.131). */
  mantidForm: sex => (sex === 'female' ? 'flesh' : 'true'),

  /** Another female only if the shaman allows it, while he controls her (p.131). A female may also eat other insect spirits in place of males. */
  mantidMayMakeFemale: ({ shamanAllows = false, free = false }) => !!shamanAllows || !!free,
};
