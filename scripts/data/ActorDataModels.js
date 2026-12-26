const {
  StringField, NumberField, BooleanField,
  SchemaField, ArrayField, HTMLField, ObjectField,
} = foundry.data.fields;

/**
 * Attribute Boost state, per boostable Physical Attribute · *SR3 p.168-169*
 *
 * The power is ACTIVATED, not passive: a Magic Test grants `level` points for `turns`
 * Combat Turns, and when it lapses the adept owes a Drain Resistance Test.
 *
 * ⚠ **Deliberately NOT a `bonus*` field on the item.** That is the channel every other
 * adept power uses, and using it here would make the boost permanent, always-on, untested
 * and undrained — and would stack with the cyberware the power is expressly incompatible
 * with (p.169). Getting this wrong is the entire content of TODO 63.
 *
 * `turns` counts DOWN once per Combat Turn. 0 means inactive; the drain fires on the
 * transition to 0, not on every tick.
 */
function attributeBoostField() {
  const one = () => new SchemaField({
    level: new NumberField({ integer: true, initial: 0, min: 0 }),
    turns: new NumberField({ integer: true, initial: 0, min: 0 }),
  });
  return new SchemaField({ body: one(), quickness: one(), strength: one() });
}

/**
 * Spells the character is sustaining · *SR3 p.178*
 *
 * > "Characters sustaining spells have a +2 target modifier per sustained spell applied to all
 * > tests, including Drain Resistance Tests (but not normal Damage Resistance Tests). You can
 * > simultaneously sustain a number of spells equal to your Sorcery rating."
 *
 * One entry per spell held. `focus` marks one held by a sustaining focus (or a spirit), which the
 * character is NOT concentrating on, so it costs no TN — the GM's call, a tick on the Magic tab.
 * `id` is the entry's own key (a spell can be sustained twice, on two targets).
 */
function sustainedSpellsField() {
  return new ArrayField(new SchemaField({
    id:          new StringField({ required: true, initial: '' }),
    name:        new StringField({ initial: '' }),
    force:       new NumberField({ integer: true, initial: 1, min: 0 }),
    spellItemId: new StringField({ initial: '' }),
    target:      new StringField({ initial: '' }),
    focus:       new BooleanField({ initial: false }),
    quickened:   new NumberField({ integer: true, initial: 0, min: 0 }),   // Karma paid (MitS p.77, TODO 379)
    quickenedTattoo: new BooleanField({ initial: false }),                  // a tattoo: dispel Force is twice the Karma (MitS p.78, TODO 394)
    castCentering: new NumberField({ integer: true, initial: 0, min: 0 }),  // Centering-against-Drain successes rolled at the cast, for the second Drain test (MitS p.78, TODO 394)
    spiritHeld:  new StringField({ initial: '' }),   // held by an elemental's Spell Sustaining service (SR3 p.187, TODO 369)
  }), { initial: () => [] });
}

/* Geasa on ADEPT POWERS (MitS p.33, TODO 380): a power points at one by `system.geasId`; rules in
 * data/adept-geasa.mjs. `source`: 'voluntary' (25 % off) | 'loss' | 'ordeal'. */
function powerGeasaField() {
  return new ArrayField(new SchemaField({
    id:     new StringField({ required: true, initial: '' }),
    kind:   new StringField({ initial: 'other' }),
    note:   new StringField({ initial: '' }),
    broken: new BooleanField({ initial: false }),
    source: new StringField({ initial: 'voluntary' }),
    givenUp: new BooleanField({ initial: false }),   // chosen to obey no more, for good (MitS p.33, TODO 396)
  }), { initial: () => [] });
}

/* Giving up a geas (MitS p.33, TODO 396) and the magician adept's Magical Power (MitS pp.22-24, TODO 397); rules in
 * data/geas-surrender.mjs and data/magical-power.mjs. Spread into the character and the NPC. */
function geasSurrenderFields() {
  return {
    geasClosed:        new BooleanField({ initial: false }),   // gave up a geas: no more geasa, no more initiating
    geasaGivenUp:      new ArrayField(new SchemaField({
      id:     new StringField({ initial: '' }),
      kind:   new StringField({ initial: 'other' }),
      note:   new StringField({ initial: '' }),
      scope:  new StringField({ initial: 'adept' }),           // 'magician' (all at once) | 'adept' (one)
      powers: new ArrayField(new StringField({ initial: '' }), { initial: () => [] }),
      when:   new StringField({ initial: '' }),
    }), { initial: () => [] }),
    magicalPowerLost:  new BooleanField({ initial: false }),   // Magic loss took Magical Power to 0 (MitS p.22)
    powerFocusMagic:   new NumberField({ integer: true, initial: 0, min: 0 }),   // bonded power focus Force, Magical Skills only
  };
}

/**
 * Geasa, metamagic and the initiation record · MitS pp.31-34, 57-79 (TODO 228). One entry per geas
 * (`broken` is the player's own tick), per technique known, per grade taken.
 */
function geasaField() {
  return new ArrayField(new SchemaField({
    id:     new StringField({ required: true, initial: '' }),
    kind:   new StringField({ initial: 'other' }),
    note:   new StringField({ initial: '' }),
    broken: new BooleanField({ initial: false }),
    source: new StringField({ initial: 'loss' }),   // 'loss' | 'ordeal' (an ordeal geas can never be removed)
  }), { initial: () => [] });
}
function metamagicField() {
  return new ArrayField(new SchemaField({
    key:   new StringField({ required: true, initial: '' }),
    grade: new NumberField({ integer: true, initial: 0, min: 0 }),
    via:   new StringField({ initial: '' }),
    area:  new StringField({ initial: '' }),   // adept centering skill area (MitS p.74, TODO 379)
  }), { initial: () => [] });
}
/** Possessing (MitS pp.76-77, TODO 393; rules in data/possessing.mjs): who the possessor rides, since when (world seconds), the Stun held for the host. */
function possessionField() {
  return new SchemaField({
    active:     new BooleanField({ initial: false }),
    hostRef:    new StringField({ initial: '' }),
    hostName:   new StringField({ initial: '' }),
    willing:    new BooleanField({ initial: false }),
    unconscious: new BooleanField({ initial: false }),
    startedAt:  new NumberField({ integer: true, initial: 0 }),
    hours:      new NumberField({ integer: true, initial: 0, min: 0 }),
    stunHeld:   new NumberField({ integer: true, initial: 0, min: 0 }),
    warned:     new BooleanField({ initial: false }),
  });
}
/** Failed tries at learning a metamagic technique · MitS p.69 (TODO 381): none again until a new grade, three is final. */
function metamagicAttemptsField() {
  return new ArrayField(new SchemaField({
    key:      new StringField({ required: true, initial: '' }),
    failures: new NumberField({ integer: true, initial: 0, min: 0 }),
    grade:    new NumberField({ integer: true, initial: 0, min: 0 }),   // the grade held at the last failure
    never:    new BooleanField({ initial: false }),
  }), { initial: () => [] });
}
/** The thesis ordeal's formula once written · MitS p.61 (TODO 399): days of work and the skill it was written with. */
function thesisField() {
  return new SchemaField({
    written:   new BooleanField({ initial: false }),
    days:      new NumberField({ integer: true, initial: 0, min: 0 }),
    successes: new NumberField({ integer: true, initial: 0, min: 0 }),
    skill:     new StringField({ initial: '' }),
  });
}
function initiationLogField() {
  return new ArrayField(new SchemaField({
    grade:  new NumberField({ integer: true, initial: 1, min: 0 }),
    option: new StringField({ initial: '' }),
    ordeal: new StringField({ initial: '' }),
    group:  new BooleanField({ initial: false }),
    cost:   new NumberField({ integer: true, initial: 0, min: 0 }),
    note:   new StringField({ initial: '' }),
    groupId:   new StringField({ initial: '' }),     // which magical group (TODO 378)
    oathSworn: new BooleanField({ initial: false }),   // the oath bound at this initiation
  }), { initial: () => [] });
}
/** Strictures broken, settled at the next initiation with that group · MitS p.62 (TODO 378). */
function strictureBreachesField() {
  return new ArrayField(new SchemaField({
    id:        new StringField({ required: true, initial: '' }),
    groupId:   new StringField({ initial: '' }),
    stricture: new StringField({ initial: '' }),
    note:      new StringField({ initial: '' }),
  }), { initial: () => [] });
}

/** Basic persisted attribute: base, value, mod, force */
function _attr(base = 3) {
  return new SchemaField({
    base:  new NumberField({ required: true, integer: true, initial: base, min: 0, nullable: false }),
    value: new NumberField({ required: true, integer: true, initial: base, min: 0, nullable: false }),
    mod:   new NumberField({ required: true, integer: true, initial: 0, nullable: false }),
    force: new NumberField({ required: true, integer: true, initial: 0, min: 0, nullable: false }),
  });
}

/** Vehicle attribute: base + value only (no mod) */
function _vAttr(base = 0) {
  return new SchemaField({
    value: new NumberField({ integer: true, initial: base, min: 0 }),
    base:  new NumberField({ integer: true, initial: base, min: 0 }),
  });
}

/** Shared pool fields used by both character and npc */
function _pools() {
  return {
    combatPoolSpent:         new NumberField({ integer: true, initial: 0, min: 0 }),
    combatPoolMod:           new NumberField({ integer: true, initial: 0 }),
    // TODO 373: Control Pool used this Combat Turn (SR3 p.44), the movement declared (p.108) and a dual-natured
    // being, which does not take the +2 for perceiving (p.260).
    controlPoolSpent:        new NumberField({ integer: true, initial: 0, min: 0 }),
    movementMode:            new StringField({ initial: '' }),
    dualNatured:             new BooleanField({ initial: false }),
    spellPoolSpent:          new NumberField({ integer: true, initial: 0, min: 0 }),
    spellPoolMod:            new NumberField({ integer: true, initial: 0 }),
    astralPoolSpent:         new NumberField({ integer: true, initial: 0, min: 0 }),
    astralPoolMod:           new NumberField({ integer: true, initial: 0 }),
    // The INITIATE Astral Pool (MitS p.58): grade dice, a different pool from the core Astral Combat Pool above.
    initiatePoolSpent:       new NumberField({ integer: true, initial: 0, min: 0 }),
    initiatePoolMod:         new NumberField({ integer: true, initial: 0 }),
    hackingPoolSpent:        new NumberField({ integer: true, initial: 0, min: 0 }),
    spellDefensePool:        new NumberField({ integer: true, initial: 0, min: 0 }),
    spellDefenseSorceryDice: new NumberField({ integer: true, initial: 0, min: 0 }),
    // Who the mage is protecting this Combat Turn (actorRef strings), SR3 p.183 — TODO 370.
    spellDefenseSubjects:    new ArrayField(new StringField()),
    // Shielding and reflecting dice declared beside Spell Defense (MitS pp.78-79, TODO 379).
    shieldingDice:           new NumberField({ integer: true, initial: 0, min: 0 }),
    shieldingSubjects:       new ArrayField(new StringField()),
    reflectingPool:          new NumberField({ integer: true, initial: 0, min: 0 }),
    fullDefense:             new BooleanField({ initial: false }),
    fullDefensePool:         new NumberField({ integer: true, initial: 0, min: 0 }),
    recoilCompensation:      new NumberField({ integer: true, initial: 0, min: 0 }),
    roundsFiredThisPhase:    new NumberField({ integer: true, initial: 0, min: 0 }),
    // Who was shot at this Combat Phase, in order (TODO 56.2): { phase: 'round|turn', targets: [{ key, tokenId }] }.
    // Prefills the fire dialog's target ordinal and walking-fire metres; scripts/data/phase-targets.mjs.
    targetsThisPhase:        new ObjectField(),
    // Take Aim held across Combat Phases (SR3 p.107, TODO 341): { points, weaponId, phase }; scripts/data/take-aim.mjs.
    aim:                     new ObjectField(),
    stimBonus:               new NumberField({ integer: true, initial: 0, min: 0 }),
  };
}

/** Rigger electronic-warfare deck stats (character / npc) */
function _ew() {
  return new SchemaField({
    deckRating:     new NumberField({ integer: true, initial: 0, min: 0 }), // remote-control deck rating
    fluxRating:     new NumberField({ integer: true, initial: 0, min: 0 }), // deck Flux
    protocolModule: new NumberField({ integer: true, initial: 0, min: 0 }), // protocol-emulation module
    // Remote-control network range (TODO 231, SR3 p.136-137): the GM's ticks for the Situational Range
    // Modifiers and the ECCM rating in use (0 = read an owned Remote Control ECCM item).
    range: new SchemaField({
      elevation:  new BooleanField({ initial: false }),
      storm:      new BooleanField({ initial: false }),
      encryption: new BooleanField({ initial: false }),
      humid:      new BooleanField({ initial: false }),
      urban:      new BooleanField({ initial: false }),
      eccm:       new NumberField({ integer: true, initial: 0, min: 0 }),
    }),
    // BattleTac IVIS Pool — shared by a drone group; refreshes each Combat Turn (max), expires on task end.
    ivisPool: new SchemaField({
      value: new NumberField({ integer: true, initial: 0, min: 0 }),
      max:   new NumberField({ integer: true, initial: 0, min: 0 }),
    }),
  });
}

/** Shared wound track */
function _wounds() {
  return new SchemaField({
    stun: new SchemaField({
      value: new NumberField({ integer: true, initial: 0, min: 0 }),
      max:   new NumberField({ integer: true, initial: 10 }),
    }),
    physical: new SchemaField({
      value: new NumberField({ integer: true, initial: 0, min: 0 }),
      max:   new NumberField({ integer: true, initial: 10 }),
    }),
    overflow: new SchemaField({
      value: new NumberField({ integer: true, initial: 0, min: 0 }),
    }),
  });
}

// ── Character ─────────────────────────────────────────────────────────────────

export class CharacterData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      bookPage:     new StringField({ initial: '' }),   // TODO 117 — every shipped document carries a book and page
      biography:               new HTMLField({ initial: '', required: false }),
      notes:                   new HTMLField({ initial: '', required: false }),
      metatype:                new StringField({ initial: 'human' }),
      attributeBoost:          attributeBoostField(),
      // Triggered cyber/bioware, keyed by ITEM ID — see SR3E.triggeredAugmentations.
      // ⚠ An ObjectField because the keys are item ids, which a SchemaField cannot declare.
      augmentations:           new ObjectField(),
      // Drug use, keyed by `DrugRules.drugKey(name)` — doses, Addiction, Tolerance, withdrawal,
      // what is running (M&M pp.108-110, TODO 124). See scripts/data/drug-rules.mjs.
      substances:              new ObjectField(),
      // The Essence hole left by removed cyberware — M&M p.150's Essence Slot option (TODO 53). ONE pooled
      // number (the maintainer: "they just have an essence hole"), filled down by implants fitted into it.
      // ⚠ A RECORD, never a refund: removal leaves `essence.lost` alone (M&M p.147).
      essenceHole:             new NumberField({ initial: 0, min: 0 }),
      // The karma / nuyen ledger · TODO 79. Append-only for players; every entry is derived from
      // the WRITE in SR3EActor._preUpdate, so no call site can forget to record one.
      // { when, kind: 'karma'|'total'|'nuyen'|'pool'|'poolSpent', delta, from, to, reason, by } — scripts/data/ledger.mjs.
      ledger:                  new ArrayField(new ObjectField(), { initial: () => [] }),
      // 💴 Upkeep · TODO 190 — lifestyles (monthly, SR3 p.239-240) and DocWagon (yearly, p.303), dated on the
      // world calendar (TODO 318). `paidUntil` is a core worldTime in seconds. Rules: scripts/data/upkeep.mjs.
      // 🪪 The character's SIN · SR3 p.238 (TODO 374): '' not recorded, 'real', 'criminal' or 'sinless'. A hint for
      // permits — never a gate. Options in scripts/data/street.mjs.
      sin:                     new StringField({ initial: '' }),
      // 📄 Permits held · SR3 pp.273-274: [{ name, type: 'possess'|'transport' }], matched to items by name.
      permits:                 new ArrayField(new ObjectField(), { initial: () => [] }),
      // 👤 Enemies · SRComp pp.68-72 (TODO 431): [{ id, name, rating 0-6, power, motivation, knowledge 0-6, notes }].
      // Rules in scripts/data/companion-contacts.mjs. The GM may change any number at any time.
      enemies:                 new ArrayField(new ObjectField(), { initial: () => [] }),
      upkeep:                  new ArrayField(new SchemaField({
        id:        new StringField({ initial: '' }),
        kind:      new StringField({ initial: 'other', choices: ['lifestyle', 'docwagon', 'other'] }),
        level:     new StringField({ initial: '' }),
        name:      new StringField({ initial: '' }),
        cost:      new NumberField({ integer: true, initial: 0, min: 0 }),
        period:    new StringField({ initial: 'month', choices: ['month', 'year'] }),
        paidUntil: new NumberField({ initial: 0 }),
        missed:    new NumberField({ integer: true, initial: 0, min: 0 }),
      }), { initial: () => [] }),
      // Attribute Stress · M&M pp.124-131 (TODO 109), keyed by attribute name ({ body: 3, … }).
      // ⚠ An ObjectField because only the attributes that have taken Stress appear.
      attributeStress:         new ObjectField(),
      // TLE-x from a move-by-wire system · M&M p.60 (TODO 110): { has, surgeries }. Brain surgery
      // corrects it twice at most. Every effect is situational, so nothing reads this on a roll —
      // the sheet states it and the GM applies it. See scripts/data/move-by-wire.mjs.
      tlex:                    new ObjectField(),
      // Cybermancy · M&M pp.50-59 (TODO 111): { is, cds, treatments, cancer }. ⚠ A cyberzombie is the
      // ONE case where Essence may sit at or below 0 — see SR3EActor.essenceValue and essenceState.
      cybermancy:              new ObjectField(),
      // Hands beyond the two everyone has — extra cyber-limbs (TODO 49; SR3 core has no rule, the GM sets it).
      extraHands:              new NumberField({ integer: true, initial: 0, min: 0 }),
      // ⚠ Migration-only (0.10.0): the old sheet field `ambidexterity` (CC p.96) is gone — Ambidexterity is an `edgeflaw` item now.
      // A world's old value is carried here by `migrateData` so the 0.10.0 migration can make the Edge from it, then clears it.
      legacyAmbidexterity:     new NumberField({ integer: true, initial: 0, min: 0, max: 8 }),
      // How Edges and Flaws were bought: 'priority' (sum to zero) or 'build' (Build Points) — SRComp p.16, TODO 432.
      edgeFlawMode:            new StringField({ initial: 'priority' }),
      sustainedSpells:         sustainedSpellsField(),
      gender:                 new StringField({ initial: '' }),
      age:                     new StringField({ initial: '' }),
      height:                  new StringField({ initial: '' }),
      weight:                  new StringField({ initial: '' }),
      ethnicity:               new StringField({ initial: '' }),
      reputation:              new NumberField({ integer: true, initial: 0, min: 0 }),
      notoriety:               new NumberField({ integer: true, initial: 0, min: 0 }),
      streetCred:              new NumberField({ integer: true, initial: 0, min: 0 }),
      nuyen:                   new NumberField({ integer: true, initial: 0, min: 0 }),
      karma:                   new NumberField({ integer: true, initial: 0 }),
      totalKarma:              new NumberField({ integer: true, initial: 0 }),
      // ⚠ SR3 p.244: "each character starts with 1 Karma Pool". This was 0 until
      // 2026-08-31; migration 0.4.5.7 corrects actors already in play. See TODO 80.
      karmaPool:               new NumberField({ integer: true, initial: 1, min: 0 }),
      /* Karma Pool SPENT since the GM's last refresh · SR3 p.246. `karmaPool` is the pool's size
       * (awards raise it, burning lowers it); spending raises this and a refresh zeroes it, as with
       * Combat Pool. Before 2026-10-11 a spend lowered `karmaPool` itself, so a spent point never came
       * back. Rules: scripts/data/karma-uses.mjs (KarmaPool). */
      karmaPoolSpent:          new NumberField({ integer: true, initial: 0, min: 0 }),
      /* Karma Pool committed to extended actions · SR3 p.248 (TODO 232): [{ id, label, points }]. While one is open the
       * pool is held back from a refresh. Rules: scripts/data/karma-uses.mjs (KarmaPool.commit / complete / refreshHold). */
      karmaPoolCommitments:    new ArrayField(new ObjectField(), { initial: () => [] }),
      /* The Hand of God has been used · SR3 p.248: "A character may use the Hand of God only once, ever."
       * Rules: scripts/data/hand-of-god.mjs. TODO 267. */
      handOfGodUsed:           new BooleanField({ initial: false }),
      /* Adept Power Points bought with Good Karma in play, on top of Magic · SR3 p.168: "adepts may
       * purchase additional Power Points at a cost of 20 Good Karma Points per Power Point". */
      powerPointsBought:       new NumberField({ integer: true, initial: 0, min: 0 }),
      // A magician adept who took a technique instead of a Power Point at initiation · MitS p.24 (TODO 380).
      powerPointsForgone:      new NumberField({ integer: true, initial: 0, min: 0 }),
      spellPointsBought:       new NumberField({ integer: true, initial: 0, min: 0 }),
      /* Spirits bought with Spell Points at creation (SR3 pp.55, 60, TODO 382) — the tally only, no actor. */
      startingSpirits:         new ArrayField(new SchemaField({
        force:    new NumberField({ integer: true, initial: 1, min: 1 }),
        services: new NumberField({ integer: true, initial: 1, min: 0 }),
      })),
      /* Professional Rating · SR3 NPC stat, and the reason TODO 83 exists: all 62 actors in
       * `sr3e-mr-johnsons-contacts` carry theirs as PROSE in `notes` because there was no
       * field to put it in. 0 = not an archetype / not stated. */
      professionalRating:      new NumberField({ integer: true, initial: 0, min: 0 }),
      hackingBonus:            new NumberField({ integer: true, initial: 0 }),
      initiativeDiceBonus:     new NumberField({ integer: true, initial: 0, min: 0 }),
      equippedArmor:           new StringField({ initial: '' }),
      equippedMelee:           new StringField({ initial: '' }),
      activeVCRItemId:         new StringField({ initial: '' }),
      equippedCyberdeck:       new StringField({ initial: '' }),
      matrixUserMode:          new StringField({ initial: '' }),
      activeHostId:            new StringField({ initial: '' }),
      currentMatrixNode:       new StringField({ initial: '' }),
      matrixMarks:             new ArrayField(new StringField(), { initial: () => [] }),
      linkLocked:              new BooleanField({ initial: false }),
      astralMode:              new StringField({ initial: '' }),
      astralHours:             new NumberField({ integer: true, initial: 0, min: 0 }),   // whole hours projected, SR3 p.173 (TODO 371)
      astralSince:      new NumberField({ integer: true, initial: null, nullable: true }),   // world time the projection began (TODO 387)
      domain:                  new StringField({ initial: '' }),   // a shaman's current domain, SR3 p.184
      // A dual being's natural armour — a critter's Armor power. Reduces astral damage's Power (SR3 p.175, TODO 177).
      naturalArmor:            new NumberField({ integer: true, initial: 0, min: 0 }),
      magicTradition:          new StringField({ initial: '' }),
      magicType:               new StringField({ initial: '' }),
      magicTotem:              new StringField({ initial: '' }),
      magicElement:            new StringField({ initial: '' }),
      magicStem:               new StringField({ initial: '' }),   // a Wu Fa's wuxing stem, MitS p.19
      magicTraditionName:      new StringField({ initial: '' }),   // the tradition as named (Aztec Magic, Voodoo …) when it is more than Hermetic/Shamanic
      initiateGrade:           new NumberField({ integer: true, initial: 0, min: 0 }),
      geasa: geasaField(),
      powerGeasa: powerGeasaField(),
      ...geasSurrenderFields(),
      metamagic: metamagicField(),
      possession: possessionField(),
      metamagicAttempts: metamagicAttemptsField(),
      initiationLog: initiationLogField(),
      thesis: thesisField(),
      insectPotency: new NumberField({ integer: true, initial: 0, min: 0 }),   // an insect shaman's Potency (MitS p.127-128, TODO 312)
      strictureBreaches: strictureBreachesField(),
      signatureFailures: new NumberField({ integer: true, initial: 0, min: 0 }),
      ..._pools(),
      attributes: new SchemaField({
        body:         _attr(3),
        quickness:    _attr(3),
        strength:     _attr(3),
        charisma:     _attr(3),
        intelligence: _attr(3),
        willpower:    _attr(3),
        essence: new SchemaField({
          // `value` is DERIVED (base − lost) and rewritten every prepareDerivedData.
          // Never persist a meaningful number here; write `lost` instead.
          value: new NumberField({ initial: 6, nullable: false }),
          base:  new NumberField({ initial: 6, nullable: false }),
          // Essence loss is PERMANENT (M&M p.147) — removing the cyberware does not
          // refund it.
          //
          // ⚠ NULLABLE, and the null is load-bearing: `null` means "never recorded", so
          // the value is derived from installed cyberware instead (which is how actors
          // saved before this field existed stay correct without a migration script). Any
          // NUMBER — including 0 — is an authoritative statement and overrides the
          // hardware. That is what makes a GM correction stick.
          lost:  new NumberField({ initial: null, min: 0, nullable: true }),
          force: new NumberField({ initial: 0, min: 0 }),
        }),
        magic: new SchemaField({
          value: new NumberField({ integer: true, initial: 0, min: 0 }),
          base:  new NumberField({ integer: true, initial: 0, min: 0 }),
          mod:   new NumberField({ integer: true, initial: 0 }),
          force: new NumberField({ integer: true, initial: 0, min: 0 }),
        }),
        reaction: new SchemaField({
          value:         new NumberField({ integer: true, initial: 3, min: 0 }),
          base:          new NumberField({ integer: true, initial: 3, min: 0 }),
          reactionBonus: new NumberField({ integer: true, initial: 0 }),
          diceBonus:     new NumberField({ integer: true, initial: 0 }),
          override:      new BooleanField({ initial: false }),
          force:         new NumberField({ integer: true, initial: 0, min: 0 }),
        }),
      }),
      wounds:         _wounds(),
      ew:             _ew(),
      // ── Orthodox SR3 matrix decker fields ─────────────────────────────
      // Only surfaced when matrixRuleset === 'orthodox'. Stored directly on
      // the actor so the GM can edit them inline without opening an item sheet.
      orthodoxDeck: new SchemaField({
        deckModel:       new StringField({ initial: '' }),
        mccp:            new NumberField({ integer: true, initial: 0, min: 0 }),
        bod:             new NumberField({ integer: true, initial: 0, min: 0 }),
        evasion:         new NumberField({ integer: true, initial: 0, min: 0 }),
        masking:         new NumberField({ integer: true, initial: 0, min: 0 }),
        sensor:          new NumberField({ integer: true, initial: 0, min: 0 }),
        hardening:       new NumberField({ integer: true, initial: 0, min: 0 }),
        activeMemory:    new NumberField({ integer: true, initial: 0, min: 0 }),
        storageMemory:   new NumberField({ integer: true, initial: 0, min: 0 }),
        ioSpeed:         new NumberField({ integer: true, initial: 0, min: 0 }),
        responseIncrease: new NumberField({ integer: true, initial: 0, min: 0 }),
        sleazeRating:    new NumberField({ integer: true, initial: 0, min: 0 }),
        // The interface ticks (Matrix pp.18-21, data/orthodox-asist.mjs). null = follow what the actor owns.
        pureDNI:         new BooleanField({ initial: false }),
        realityFilter:   new BooleanField({ required: false, nullable: true, initial: null }),
        filterBorrowed:  new BooleanField({ initial: false }),
        trodes:          new BooleanField({ required: false, nullable: true, initial: null }),
        iccm:            new BooleanField({ required: false, nullable: true, initial: null }),
        noRas:           new BooleanField({ initial: false }),
      }),
      orthodoxRunState: new SchemaField({
        securityTally:   new NumberField({ integer: true, initial: 0, min: 0 }),
        alertLevel:      new StringField({ initial: 'none' }),  // none | passive | active
        currentHostId:   new StringField({ initial: '' }),
      }),
      orthodoxMatrixCM: new SchemaField({
        value: new NumberField({ integer: true, initial: 0, min: 0, max: 10 }),
      }),
    };
  }

  /** Carry the retired `ambidexterity` field to `legacyAmbidexterity` so the 0.10.0 migration can make the Edge (the model drops undeclared keys). */
  static migrateData(source) {
    if (source && Number(source.ambidexterity) > 0 && !(Number(source.legacyAmbidexterity) > 0)) source.legacyAmbidexterity = source.ambidexterity;
    return super.migrateData(source);
  }
}

// ── NPC ───────────────────────────────────────────────────────────────────────

export class NpcData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      bookPage:     new StringField({ initial: '' }),   // TODO 117 — every shipped document carries a book and page
      metatype:         new StringField({ initial: 'human' }),
      attributeBoost:   attributeBoostField(),
      augmentations:    new ObjectField(),
      substances:       new ObjectField(),   // drug use — see CharacterData (TODO 124)
      essenceHole:      new NumberField({ initial: 0, min: 0 }),   // TODO 53 — see CharacterData
      // The karma / nuyen ledger · TODO 79. Append-only for players; every entry is derived from
      // the WRITE in SR3EActor._preUpdate, so no call site can forget to record one.
      // { when, kind: 'nuyen'|'pool'|'poolSpent' (no Good/Total Karma on an NPC, TODO 83), delta, from, to, reason, by }.
      ledger:                  new ArrayField(new ObjectField(), { initial: () => [] }),
      attributeStress:  new ObjectField(),   // TODO 109 — see CharacterData
      tlex:             new ObjectField(),   // TODO 110 — see CharacterData
      cybermancy:       new ObjectField(),   // TODO 111 — see CharacterData
      extraHands:       new NumberField({ integer: true, initial: 0, min: 0 }),   // TODO 49
      legacyAmbidexterity: new NumberField({ integer: true, initial: 0, min: 0, max: 8 }),   // migration-only — see CharacterData
      edgeFlawMode:     new StringField({ initial: 'priority' }),   // TODO 432 — see CharacterData
      sustainedSpells:  sustainedSpellsField(),
      nuyen:           new NumberField({ integer: true, initial: 0, min: 0 }),
      /* Karma Pool · SR3 p.248: "NPCs use dice pools just like player characters… Karma Pool is the
       * equalizer for many critters and NPCs and should equal the average of the characters' Karma
       * Pool, adjusted for the threat level". The GM SETS it — an NPC earns nothing, so there is no
       * Good or Total Karma here (TODO 83). 0 = none given: nothing is offered on a roll. Spent and
       * burned exactly as a character's (scripts/data/karma-uses.mjs); NPC tokens are unlinked
       * (data/token-link.mjs), so a burn lands on the token on the map, not on this sheet. TODO 267. */
      karmaPool:        new NumberField({ integer: true, initial: 0, min: 0 }),
      karmaPoolSpent:   new NumberField({ integer: true, initial: 0, min: 0 }),
      professionalRating: new NumberField({ integer: true, initial: 0, min: 0 }),
      notes:            new HTMLField({ initial: '', required: false }),
      equippedMelee:    new StringField({ initial: '' }),
      activeVCRItemId:  new StringField({ initial: '' }),
      equippedCyberdeck: new StringField({ initial: '' }),
      matrixUserMode:   new StringField({ initial: '' }),
      activeHostId:     new StringField({ initial: '' }),
      currentMatrixNode: new StringField({ initial: '' }),
      matrixMarks:      new ArrayField(new StringField(), { initial: () => [] }),
      linkLocked:       new BooleanField({ initial: false }),
      astralMode:       new StringField({ initial: '' }),
      astralHours:      new NumberField({ integer: true, initial: 0, min: 0 }),   // whole hours projected, SR3 p.173 (TODO 371)
      astralSince:      new NumberField({ integer: true, initial: null, nullable: true }),   // world time the projection began (TODO 387)
      domain:           new StringField({ initial: '' }),   // a shaman's current domain, SR3 p.184
      naturalArmor:     new NumberField({ integer: true, initial: 0, min: 0 }),   // SR3 p.175, TODO 177
      magicTradition:   new StringField({ initial: '' }),
      magicType:        new StringField({ initial: '' }),
      magicTotem:       new StringField({ initial: '' }),
      magicElement:     new StringField({ initial: '' }),
      magicStem:        new StringField({ initial: '' }),
      magicTraditionName: new StringField({ initial: '' }),
      initiateGrade:    new NumberField({ integer: true, initial: 0, min: 0 }),
      geasa: geasaField(),
      powerGeasa: powerGeasaField(),
      ...geasSurrenderFields(),
      metamagic: metamagicField(),
      possession: possessionField(),
      metamagicAttempts: metamagicAttemptsField(),
      initiationLog: initiationLogField(),
      thesis: thesisField(),
      insectPotency: new NumberField({ integer: true, initial: 0, min: 0 }),   // an insect shaman's Potency (MitS p.127-128, TODO 312)
      strictureBreaches: strictureBreachesField(),
      signatureFailures: new NumberField({ integer: true, initial: 0, min: 0 }),
      ..._pools(),
      attributes: new SchemaField({
        body:         _attr(3),
        quickness:    _attr(3),
        strength:     _attr(3),
        charisma:     _attr(3),
        intelligence: _attr(3),
        willpower:    _attr(3),
        essence: new SchemaField({
          value: new NumberField({ initial: 6 }),
          base:  new NumberField({ initial: 6 }),
          lost:  new NumberField({ initial: null, min: 0, nullable: true }),   // see CharacterData
          force: new NumberField({ initial: 0, min: 0 }),
        }),
        magic: new SchemaField({
          value: new NumberField({ integer: true, initial: 0, min: 0 }),
          base:  new NumberField({ integer: true, initial: 0, min: 0 }),
          force: new NumberField({ integer: true, initial: 0, min: 0 }),
        }),
        reaction: new SchemaField({
          value: new NumberField({ integer: true, initial: 3, min: 0 }),
          base:  new NumberField({ integer: true, initial: 3, min: 0 }),
          bonus: new NumberField({ integer: true, initial: 0 }),
          force: new NumberField({ integer: true, initial: 0, min: 0 }),
          override: new BooleanField({ initial: false }),   // a summoned spirit keeps its book Reaction (NatureSpirits.attributeData)
        }),
      }),
      wounds:         _wounds(),
      ew:             _ew(),
      orthodoxDeck: new SchemaField({
        deckModel:       new StringField({ initial: '' }),
        mccp:            new NumberField({ integer: true, initial: 0, min: 0 }),
        bod:             new NumberField({ integer: true, initial: 0, min: 0 }),
        evasion:         new NumberField({ integer: true, initial: 0, min: 0 }),
        masking:         new NumberField({ integer: true, initial: 0, min: 0 }),
        sensor:          new NumberField({ integer: true, initial: 0, min: 0 }),
        hardening:       new NumberField({ integer: true, initial: 0, min: 0 }),
        activeMemory:    new NumberField({ integer: true, initial: 0, min: 0 }),
        storageMemory:   new NumberField({ integer: true, initial: 0, min: 0 }),
        ioSpeed:         new NumberField({ integer: true, initial: 0, min: 0 }),
        responseIncrease: new NumberField({ integer: true, initial: 0, min: 0 }),
        sleazeRating:    new NumberField({ integer: true, initial: 0, min: 0 }),
        // The interface ticks (Matrix pp.18-21, data/orthodox-asist.mjs). null = follow what the actor owns.
        pureDNI:         new BooleanField({ initial: false }),
        realityFilter:   new BooleanField({ required: false, nullable: true, initial: null }),
        filterBorrowed:  new BooleanField({ initial: false }),
        trodes:          new BooleanField({ required: false, nullable: true, initial: null }),
        iccm:            new BooleanField({ required: false, nullable: true, initial: null }),
        noRas:           new BooleanField({ initial: false }),
      }),
      orthodoxRunState: new SchemaField({
        securityTally:   new NumberField({ integer: true, initial: 0, min: 0 }),
        alertLevel:      new StringField({ initial: 'none' }),
        currentHostId:   new StringField({ initial: '' }),
      }),
      orthodoxMatrixCM: new SchemaField({
        value: new NumberField({ integer: true, initial: 0, min: 0, max: 10 }),
      }),
    };
  }

  /** Carry the retired `ambidexterity` field to `legacyAmbidexterity` so the 0.10.0 migration can make the Edge (the model drops undeclared keys). */
  static migrateData(source) {
    if (source && Number(source.ambidexterity) > 0 && !(Number(source.legacyAmbidexterity) > 0)) source.legacyAmbidexterity = source.ambidexterity;
    return super.migrateData(source);
  }
}

// ── IC (Intrusion Countermeasure) ─────────────────────────────────────────────

export class ICData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      bookPage:     new StringField({ initial: '' }),   // TODO 117 — every shipped document carries a book and page
      icType:           new StringField({ initial: 'Scrambler' }),
      grading:          new StringField({ initial: 'White' }),   // 'White' | 'Gray' | 'Black'
      rating:           new NumberField({ integer: true, initial: 1, min: 1 }),
      systemRating:     new NumberField({ integer: true, initial: 6, min: 1 }),  // host's System Rating — TN for attacks, pool for IC soak
      memoryRequired:   new NumberField({ integer: true, initial: 0, min: 0 }),
      damage:           new StringField({ initial: '' }),   // the Attack utility: (Rating)<level> Overload — MDF pp.40-44 (TODO 292)
      biofeedbackDamage: new StringField({ initial: '' }),  // Ripper's Nosebleed / Sparky's Killjoy: (Rating)<level> Biofeedback — MDF p.26, pp.43-44
      hostSecurityTier: new StringField({ initial: 'Green' }),   // used to derive initiativeDice
      activeHostId:     new StringField({ initial: '' }),
      currentMatrixNode: new StringField({ initial: '' }),
      deployed:         new BooleanField({ initial: false }),
      notes:            new HTMLField({ initial: '', required: false }),
      woundValue:       new NumberField({ integer: true, initial: 0, min: 0 }),
      // ── Orthodox SR3 matrix fields ─────────────────────────────────────────
      // Only used when game setting matrixRuleset === 'orthodox'.
      // Initiative = Rating + Nd6 where N is 1/2/3/4 for Blue/Green/Orange/Red host.
      // Attack pool and damage resistance both use the host's Security Value (SR3 p.223).
      orthodoxIcType:   new StringField({ initial: 'Probe' }),
      orthodoxProactive: new BooleanField({ initial: true }),
      // The utility type a Tar Baby / Tar Pit was set to (SR3 p.228, TODO 372); '' = not set.
      orthodoxTarTarget: new StringField({ initial: '' }),
      // The icon attribute a crippler or ripper attacks (SR3 p.227, TODO 404); '' = read it from the IC's type, else ask.
      orthodoxIcAttribute: new StringField({ initial: '' }),
      // IC options, Matrix pp.85-86 (TODO 441, data/orthodox-ic-options.mjs). Old documents read as none.
      orthodoxOptions: new SchemaField({
        armor:  new BooleanField({ initial: false }),
        shield: new BooleanField({ initial: false }),
        shift:  new BooleanField({ initial: false }),
        expertOffense: new NumberField({ integer: true, initial: 0, min: 0 }),
        expertDefense: new NumberField({ integer: true, initial: 0, min: 0 }),
        cascading: new BooleanField({ initial: false }),
        // Trap IC (Matrix pp.86-87): the IC (actor refs) it triggers when it is crashed.
        trapLinks: new ArrayField(new StringField()),
        // Party cluster (Matrix p.86): how many IC programs the cluster was built with; 0 = none.
        partySize: new NumberField({ integer: true, initial: 0, min: 0 }),
      }),
      // How far a cascading IC has climbed (Matrix p.85): extra attack dice and extra Rating. The GM's to clear.
      orthodoxCascade: new SchemaField({
        dice:   new NumberField({ integer: true, initial: 0, min: 0 }),
        rating: new NumberField({ integer: true, initial: 0, min: 0 }),
      }),
      // The IC icon's Condition Monitor (SR3 p.226, TODO 403): one damage track, 10 boxes crash it.
      orthodoxMatrixCM: new SchemaField({
        value: new NumberField({ integer: true, initial: 0, min: 0, max: 10 }),
      }),
    };
  }
}

// ── Programming Agent ─────────────────────────────────────────────────────────

export class AgentData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      bookPage:     new StringField({ initial: '' }),   // TODO 117 — every shipped document carries a book and page
      rating:           new NumberField({ integer: true, initial: 1, min: 1 }),
      graded:           new BooleanField({ initial: false }),
      hostSecurityTier: new StringField({ initial: 'Green' }),
      operatorActorId:  new StringField({ initial: '' }),
      activeHostId:     new StringField({ initial: '' }),
      additionalSkills: new ArrayField(new ObjectField(), { initial: () => [] }),
      utilities:        new ArrayField(new ObjectField(), { initial: () => [] }),
      specialAbilities: new ArrayField(new ObjectField(), { initial: () => [] }),
      woundValue:       new NumberField({ integer: true, initial: 0, min: 0 }),
      notes:            new HTMLField({ initial: '', required: false }),
    };
  }
}

// ── DataHost ──────────────────────────────────────────────────────────────────

export class HostData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      bookPage:     new StringField({ initial: '' }),   // TODO 117 — every shipped document carries a book and page
      systemRating:          new NumberField({ integer: true, initial: 6, min: 1, max: 12 }),
      securityTierName:      new StringField({ initial: 'Green' }),
      securityTierThreshold: new NumberField({ integer: true, initial: 2, min: 0 }),
      securityTierColor:     new StringField({ initial: '#00AA00' }),
      mainframeSupport:      new BooleanField({ initial: false }),
      memoryTotal:           new NumberField({ integer: true, initial: 3000, min: 0 }),
      memoryUsed:            new NumberField({ integer: true, initial: 0, min: 0 }),
      overwatchCurrent:      new NumberField({ integer: true, initial: 0, min: 0, max: 10 }),
      alertCount:            new NumberField({ integer: true, initial: 0, min: 0, max: 2 }),
      notes:                 new HTMLField({ initial: '', required: false }),
      // {id,name,type,abbreviation,iconShape,accessLevel,x,y,description,barrierProtected,barrierRating,markedBy[],prompts[]}
      nodes:       new ArrayField(new ObjectField()),
      // {id,fromId,toId,blocked,blockedBy}
      pathways:    new ArrayField(new ObjectField()),
      // {id,name,connectedNodeId,accessLevel,requiresPasscode,physicalLocation}
      ioPorts:     new ArrayField(new ObjectField()),
      // {step,label,triggered,ic[],description}
      triggerSteps: new ArrayField(new ObjectField()),
      // {actorId,name,memoryRequired}
      stockedIC:   new ArrayField(new ObjectField()),
      // {actorId,name,iconType,currentNodeId,hidden,linkLocked,marks[],marksFalsified}
      activeUsers: new ArrayField(new ObjectField()),
      // {actorId,name,iconType,currentNodeId,hidden,role}
      activeAgents: new ArrayField(new ObjectField()),
      // ── Orthodox SR3 matrix fields ─────────────────────────────────────────
      // Only used when game setting matrixRuleset === 'orthodox'.
      // Defragged fields above are unused in orthodox mode (left in place).
      orthodoxSecurityCode:  new StringField({ initial: 'Green' }), // Blue/Green/Orange/Red/Black
      orthodoxAlertLevel:    new StringField({ initial: 'passive' }), // passive | active | shutdown
      // Security Value — dice pool for IC attack tests and IC damage resistance tests (SR3 p.223)
      orthodoxSecurityValue: new NumberField({ integer: true, initial: 0, min: 0 }),
      // Each subsystem rated independently (0 = subsystem not present on this host)
      orthodoxSubsystems: new SchemaField({
        access:  new NumberField({ integer: true, initial: 0, min: 0 }),
        files:   new NumberField({ integer: true, initial: 0, min: 0 }),
        control: new NumberField({ integer: true, initial: 0, min: 0 }),
        index:   new NumberField({ integer: true, initial: 0, min: 0 }),
        slave:   new NumberField({ integer: true, initial: 0, min: 0 }),
      }),
      // {actorId, name, icType, rating, alertRequired}
      orthodoxActiveIC: new ArrayField(new ObjectField()),
    };
  }
}

// ── Ward (astral barrier, SR3 Core p.174 / MitS p.88-89) ──────────────────────

export class WardData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      force:          new NumberField({ integer: true, initial: 4, min: 0 }),     // derived: maxForce - damage
      maxForce:       new NumberField({ integer: true, initial: 4, min: 1 }),     // Force at creation — also the box-track size
      damage:         new NumberField({ integer: true, initial: 0, min: 0 }),     // boxes filled
      wardType:       new StringField({ initial: 'standard' }),                   // standard | alarm | polarized | masking
      isPermanent:    new BooleanField({ initial: false }),
      weeksRemaining: new NumberField({ integer: true, initial: 0, min: 0 }),      // ignored when isPermanent
      areaRadius:     new NumberField({ initial: 5, min: 0 }),                     // metres, for the boundary marker
      creatorActorId: new StringField({ initial: '' }),
      regionId:       new StringField({ initial: '' }),                           // boundary marker — Region id
      markerId:       new StringField({ initial: '' }),                           // boundary marker — local PIXI fallback id
      sceneId:        new StringField({ initial: '' }),
      notes:          new HTMLField({ initial: '', required: false }),
    };
  }
}

// ── Vehicle ───────────────────────────────────────────────────────────────────

export class VehicleData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      vehicleType:  new StringField({ initial: 'car' }),
      driverActorId: new StringField({ initial: '' }),
      /* Who else is aboard — TODO 74. Before this the only passenger list lived on a Chase Scene
       * participant, which exists only while a chase is open, so a crash outside a chase had no
       * way to know who was in the car. The driver is `driverActorId`, never repeated here.
       * `seating` is for display only; nothing caps this list. */
      passengerActorIds: new ArrayField(new StringField()),
      controlMode:   new StringField({ initial: '' }),
      /* Drones from a deck (TODO 231, SR3 p.156, p.306). `riggerAdapted` null = by type (drones are adapted).
       * `affiliatedAt` = "combatId|round" of the Combat Turn it was affiliated in ('' outside combat). */
      riggerAdapted: new BooleanField({ initial: null, nullable: true }),
      network: new SchemaField({
        subscribed:    new BooleanField({ initial: false }),
        affiliated:    new BooleanField({ initial: false }),
        affiliatedAt:  new StringField({ initial: '' }),
        sensorsOn:     new BooleanField({ initial: true }),
        ecmOn:         new BooleanField({ initial: false }),
        armedWeaponId: new StringField({ initial: '' }),
      }),
      seating:      new NumberField({ integer: true, initial: 4, min: 0 }),
      /* An aircraft's stall speed, m/turn — SR3 p.132: fixed-wing aircraft have two Speed Ratings, "the higher
       * number is its maximum safe speed [`attributes.speed`]; the lower represents the aircraft's stall speed".
       * 0 = none. Guard reads with `?? 0` (StallSpeed.of). */
      stallSpeed:   new NumberField({ integer: true, initial: 0, min: 0 }),
      /* Off-road (TODO 227, SR3 p.130-131): driving on anything unpaved — second Handling rating, half Speed.
       * `offRoadSpeed`: '' reads an installed Off-Road Suspension mod; 'full' / 'halved' override. */
      offRoad:      new BooleanField({ initial: false }),
      offRoadSpeed: new StringField({ initial: '' }),
      entryPoints:  new StringField({ initial: '' }),
      cost:         new NumberField({ integer: true, initial: 0, min: 0 }),
      streetIndex:  new NumberField({ initial: 0, min: 0 }),
      availability: new StringField({ initial: '' }),
      bookPage:     new StringField({ initial: '' }),
      notes:        new HTMLField({ initial: '', required: false }),
      damage: new SchemaField({
        value: new NumberField({ integer: true, initial: 0, min: 0 }),
      }),
      /* What its guns read and write, as a character's do (SR3 p.153): undeclared, every write was dropped and a second burst in
       * the same phase carried no recoil from the first (found live 2026-12-25). */
      recoilCompensation:   new NumberField({ integer: true, initial: 0, min: 0 }),
      roundsFiredThisPhase: new NumberField({ integer: true, initial: 0, min: 0 }),
      targetsThisPhase:     new ObjectField(),
      attributes: new SchemaField({
        handling:        _vAttr(3),
        handlingOffRoad: _vAttr(3),
        speed:           _vAttr(0),
        accel:    _vAttr(0),
        body:     _vAttr(4),
        armor:    _vAttr(0),
        sig:      _vAttr(3),
        autonav:  _vAttr(0),
        pilot:    _vAttr(3),
        sensor:   _vAttr(3),
        cargo:    _vAttr(0),
        load:     _vAttr(0),
      }),
      // ── Electronic Warfare (network hub) ──
      ew: new SchemaField({
        ecm:        new NumberField({ integer: true, initial: 0, min: 0 }),
        eccm:       new NumberField({ integer: true, initial: 0, min: 0 }),
        fluxRating: new NumberField({ integer: true, initial: 0, min: 0 }), // vehicle's own transmitters
        footprint:  new NumberField({ integer: true, initial: 0, min: 0 }), // manual override; derived shown live
      }),
      // 3-channel Signal Monitor — 10 boxes each, degradation accumulates from MIJI
      signalMonitor: new SchemaField({
        command:  new NumberField({ integer: true, initial: 0, min: 0, max: 10 }),
        simsense: new NumberField({ integer: true, initial: 0, min: 0, max: 10 }),
        system:   new NumberField({ integer: true, initial: 0, min: 0, max: 10 }),
      }),
      // Infiltration state: which intruder has breached this network, and how far
      infiltration: new SchemaField({
        intruderActorId: new StringField({ initial: '' }),
        turnsRemaining:  new NumberField({ integer: true, initial: 0, min: 0 }), // counts down from 10
        intrusionFactor: new NumberField({ integer: true, initial: 0, min: 0 }),
        command:  new BooleanField({ initial: false }),   // breached channels
        simsense: new BooleanField({ initial: false }),
        system:   new BooleanField({ initial: false }),
      }),
    };
  }
}
