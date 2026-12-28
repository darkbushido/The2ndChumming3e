---
paths:
  - "scripts/documents/SR3ESpiritSummoning.js"
  - "scripts/data/spirit-karma.mjs"
  - "scripts/data/wu-fa.mjs"
  - "scripts/data/element-spirits.mjs"
  - "tests/element-spirits.test.mjs"
  - "scripts/data/magic-type-fix.mjs"
  - "scripts/SR3ESpiritKarma.js"
  - "scripts/documents/SR3EWard.js"
  - "scripts/sheets/SR3EWardSheet.js"
  - "scripts/data/sustaining.mjs"
  - "scripts/data/day-night.mjs"
  - "scripts/data/magic-group-resources.mjs"
  - "tests/day-night.test.mjs"
  - "tests/magic-group-resources.test.mjs"
  - "tests/sustained-spells.test.mjs"
  - "tests/spell-defense.test.mjs"
  - "tests/elemental-spells.test.mjs"
  - "tests/spirit-flags.test.mjs"
  - "tests/magic-attribute.test.mjs"
  - "tests/astral-soak.test.mjs"
  - "tests/astral-barrier.test.mjs"
  - "scripts/data/astral-barrier.mjs"
  - "tests/spell-damage.test.mjs"
  - "tests/e2e/spellcasting.spec.mjs"
  - "tests/e2e/astral-two-corner.spec.mjs"
  - "scripts/SR3EFoci.js"
  - "scripts/SR3ERitual.js"
  - "scripts/SR3EConjuring.js"
  - "tests/foci-defense.test.mjs"
  - "tests/focus-target.test.mjs"
  - "scripts/data/foci.mjs"
  - "scripts/data/foci-stack.mjs"
  - "scripts/data/spirit-control.mjs"
  - "scripts/data/rigger-projection.mjs"
  - "scripts/SR3EControl.js"
  - "scripts/SR3EAstralDomains.js"
  - "tests/foci-stack.test.mjs"
  - "tests/rigger-projection.test.mjs"
  - "scripts/data/ritual-sorcery.mjs"
  - "scripts/data/conjuring-extras.mjs"
  - "scripts/data/conjuring-calls.mjs"
  - "tests/conjuring-calls.test.mjs"
---
# Magic — astral state, sustaining, Spell Pool, spellcasting, conjuring

### Astral state  · *SR3 p.41, p.62*
`system.astralMode`, toggled on the Magic tab (one at a time; clicking the active one clears it):
`''` none · `'physical'` (grey badge) · `'dual'` (amber "Dual Nat.") · `'astral'` (purple; **INT + grade + 20 + 1d6** initiative — an initiate's grade is added to Astral Reaction, MitS p.58).

**Astral sight on the canvas** · *SR3 pp.172-173* (TODO 299) — `scripts/data/token-senses.mjs` (pure), `scripts/SR3ESenses.js`.
`astralMode` `'dual'` = perceiving, `'astral'` = projecting; the GM's `dualNatured` actor flag = always perceiving. Either
switches the token to the `sr3eAstral` vision mode (grey, light-blind) and `sr3eAstralSight` detection (auras glow).
⚠ **Perceiving keeps ordinary walls** (the body is still there); **projecting** is stopped only by walls flagged as a
ward (`flags.The2ndChumming3e.ward` = Force) — done in a subclassed **sight polygon** (`polygonSense`), so map and
detection agree. Projecting tokens drag through walls. ⚠ Astral-only tokens (projecting, or carrying `sr3e-astral`)
are refused by the guarded core `lightPerception`/`basicSight`. An aura shows **Awakened/mundane only** — the rest of
the Assensing Table stays a roll. Ward Force is a reminder, never applied.

**Circles and lodges as astral barriers** · *SR3 p.166-167, p.174; MitS p.83* (TODO 433; `scripts/data/astral-barrier.mjs`, `tests/astral-barrier.test.mjs`, `SR3EMagicPlaces.register`).
The astral tile of a circle or lodge shows only to the GM and to a viewer controlling a token that is perceiving or projecting (`astralMode`, the
dual-natured flag, `sr3e-astral`/`sr3e-dual`): a per-client `tile.mesh.visible` refresh on tile draw, control, `astralMode` and status changes — the
document is never written (`SR3ESenses._tileAura` defers to it). **Book:** a lodge is an astral barrier once activated, a hermetic circle only while used
to do magic; Force = rating; it blocks astral movement, the maker passes and may let others through, anyone else must beat it in astral combat (p.174);
MitS p.83's quick way is a Charisma Test vs the Force — successes of half the Force (round down) pass, some but fewer drop perception/project, none disrupts.
**Model:** an intact barrier (`broken` = none; a circle's `active: false` = not in use, GM toggle on the 🗺 list) crossed by an astral/dual token's move
(`preMoveToken`/`moveToken`, origin → waypoints → destination) **warns and offers** Press through (`rollThen` follow-up `astralBarrier`, says the outcome,
applies nothing) / Let it pass / Go back. ⚠ Never a mundane token, never the maker or `allowed` refs. The world setting `astralBarrierBlock` (**off by default**)
refuses a PLAYER's move only; the GM is never blocked.

**Astral damage resistance** · *SR3 p.174-175* (TODO 132) — `SR3EActor.astralResistPool`: only `'astral'` is an
astral being (**Willpower**, or a spirit's **Force**, no Combat Pool); every other mode, including none, is a
dual being in astral combat (**Body + Combat Pool**, SR3 p.174). TN is `astralSoakTN` (Power − Mystic Armor).
**Astral attack side** · *SR3 p.174, p.176* — `SR3EActor.astralAttackPool`: only `'astral'` adds the **Astral Combat Pool**;
every other mode (dual, physical, none) is a dual being and adds the **Combat Pool**; each corner carries its `poolKind`
and the resolver charges that pool. `SR3EActor.astralDamageCode` is the Astral Damage Codes Table: a spirit **(Force)M**;
an astral being **(Charisma)M**, armed **the focus's own code with Charisma for Strength** (SR3 p.191, `AstralCombat.focusReader`
- a (STR+3)M sword is (CHA+3)M); any other dual being **(Strength)M** (effective Strength) or, armed, the weapon's own
code. `rollAstralCombat`'s `_getAstralInfo` uses it for both corners; the card's damage field stays editable. ⚠ Never
default a dual being to Charisma.
**Astral skill and result** · *SR3 p.173-174* - `scripts/data/astral-combat.mjs`: armed (weapon focus) or Unarmed Combat,
**or Sorcery in place of either**; a spirit in astral form rolls **Force**; a projector defaults on **Charisma** (it stands
in for Strength). Melee rules apply to the result: **a tie goes to the attacker** at base damage (`meleeOutcome`).

**Two astral pools — never confuse them.** The **Astral Combat Pool** (SR3 p.174, `derived.astralPool`, `astralPoolSpent`):
⌊(INT+CHA+WIL)/2⌋, every Awakened actor, spent in astral combat. The **Initiate Astral Pool** (MitS p.58,
`scripts/data/initiate-astral.mjs`, `derived.initiatePool`, `initiatePoolSpent`/`initiatePoolMod`): **grade** dice, initiates only
(null otherwise), usable on any astral-plane test except Magical Skill Tests — offered in each astral-combat corner
(`sr-astral-*-ipool`), on Assensing, and on the attribute/skill roll dialogs while dual/projecting
(`SR3EActor.initiateRollRow`, charged once in `rollPool` via `options.initiatePoolDice`). Spent through
`spendInitiatePool` → `sr3e.pool.spend` (`pool: 'initiate'`); refreshed in `_endOfTurnReset` and Reset All Pools.
`tests/initiate-astral.test.mjs`.

**Astral projection** · *SR3 pp.172-174* (TODO 371) — `scripts/data/astral-projection.mjs` (pure), `scripts/SR3EAstralDomains.js`.
Any change of `astralMode` into or out of `'astral'` charges an Exclusive Complex Action (`astralProjection`) and posts a
card (movement: Int × 4 m, or Magic km a turn). Hours away are `system.astralHours` (+1 h / −1 h on the Magic tab,
cleared on return): the **body** loses 1 Essence an hour and dies at 0, back at 1 a minute. ⚠ The Essence Attribute is
never written — the astral form keeps full Essence and Magic. Nothing is applied; spirits are left out.
**The clock offers the hours** (TODO 387, `scripts/data/day-night.mjs`, `tests/day-night.test.mjs`): going astral stamps `system.astralSince` (world time; null on return).
When the world clock moves forward — the 📅 tool (`SR3ECalendar.setTime`, after its due list) or core time controls / a calendar module (`updateWorldTime`,
active GM only, skipped while the tool is moving it) — `SR3EAstralDomains.offerClock` offers every projector `AstralProjection.hoursToAdd` (whole hours since the stamp
less the hours already counted, so part hours carry and typed hours are never doubled; no stamp = the whole hours of the advance) and, if `DayNight.crossings` passed a
sunrise or sunset, the 🌅 list of nature spirits. ⚠ Offer, never apply: one ticked Confirm / Leave dialog; the hours box is editable. Sunrise/sunset are world settings
`sunriseHour` (6) and `sunsetHour` (18); 🌅 tool and the offer share `departSpirits`.

**Nature-spirit domains** · *SR3 pp.184, 186* (TODO 371) — `scripts/data/spirit-domains.mjs` (pure). A shaman's
`system.domain` (Magic tab) picks the summon dialog's default and drives its warnings (wrong domain, second spirit of a
domain, conjuring while projecting — warned, never refused). Changing it posts a card with **Cancel remaining
services** (sets 0, keeps the spirit: a service already asked for is finished — the maintainer). Sunrise and sunset:
GM tool 🌅 lists nature spirits and spirits of the elements (MitS p.105) and removes the ticked ones. Great form (MitS p.107) is not modelled.
`tests/astral-domains.test.mjs`.

### Sustained spells  · *SR3 p.178, p.180, p.183*
> "+2 target modifier per sustained spell applied to all tests, including Drain Resistance Tests (but not
> normal Damage Resistance Tests). You can simultaneously sustain a number of spells equal to your Sorcery rating." — SR3 p.178

`system.sustainedSpells` — `[{ id, name, force, spellItemId, target, focus }]`. Rule in
`scripts/data/sustaining.mjs`; `SR3EActor.sustainingTN(actor)` reads it. (`SR3EActor.standingTN` =
sustaining + drugs is what "all tests" sites add — see drugs.)

| Where | How |
|---|---|
| `rollPool` | added unless `skipSustainMod` — **its own opt-out**, not `skipWoundMod` |
| Ranged roll options · sheet attribute/skill dialogs | pre-applied in the TN beside the wound, then `skipSustainMod` |
| Melee (GM window base TNs) · astral · both dodge prompts | beside `woundTN`, each fighter's own |
| Contested · cybercombat · Orthodox · MIJI/EW · knockdown · vehicle weapons | beside `woundTN` — ⚠ **also on defences SR3 p.125 spares the wound** (cybercombat defender, IC defence, Missile Parry) |
| Drain Resistance | yes — a spell's own Drain counts what was held **at casting** (`spellContext.sustainTN`), never itself |
| Damage Resistance (soak) | **never** |
| Spell Resistance Test | **yes** (the maintainer's ruling: SR3 p.178 over SR3 p.183). Wounds still skip it |

- ⚠ **One modifier, stated three times** (SR3 p.178, p.180, p.183) — never +4 on Drain.
- ⚠ A **focus**-held spell costs nothing and doesn't count against the limit. The limit is shown, never enforced.
- Start: **🔒 Sustain** on the cast card (`_mine`) for a Sustained/Permanent spell that took effect, or
  *+ Sustain a spell* on the Magic tab — **never automatic**. Stop: ✕.
- **Taking damage** (`preUpdateActor` on the changing client): a card with 🎲 **Keep** per
  concentration-held spell, Sorcery vs Force + injury modifiers via `rollPool`. Nothing drops by itself.
- **Durations in plain words** (0.9.2, played 2026-11-22 — a Heal read as a one-shot, dropped early, healed nothing):
  `SpellDuration.durationExplain` (`data/sustaining.mjs`) on the cast card under 🔒 Sustain and on the spell sheet.
  Permanent = held for the base time by Drain Level, L 5 / M 10 / S 15 / D 20 turns, ÷ successes on time, Treat halved
  (SR3 p.178, p.194); dropped early, the effect is gone. `(DL)` codes (Heal, Treat) name the wound-level table instead.
  Guide: `guides/magic/spellcasting.md#permanent-spells`. Mutant `permanent-spell-reads-as-one-shot`.
- **Drain Level of a "(DL)" spell that does no damage** (SR3 pp.193-194): Heal, Treat and Resist Pain take the patient's wound level
  from the sheet (`PermanentSpell.drainLevelSource`; Light when unhurt), Awaken the Stun wound; Antidote, Cure Disease and Detox ask.
  The Force window has the picker; `sc.drainLevel` carries it to the Drain card and the hold time. Never leave it null: the parser falls back to S.
- **Successes on time** (TODO 382): a Permanent cast card offers **⏳ Set aside successes** first, and the Resist
  buttons follow it carrying only what is left for the effect (`_offersSetAside`, both button sites). Turns round **up**
  (the maintainer). Not modelled: Exclusive actions forcing a drop; **counting** a Permanent spell's turns.
- **Learning** (SR3 p.180, TODO 229/382, `SR3ESpellLearning.js`): Sorcery Test, then Magic Background as a complementary
  skill (SR3 p.97), then a card button charges the Karma. Nuyen is shown, never deducted; a missing lodge/library warns.
- **Study dice** (SR3 p.180, p.187, p.246, TODO 401; `SpellLearning.studyDice`/`bonusWarnings`, `data/totem-spell-dice.mjs` `TotemSpellDice`): the learning Sorcery Test adds a shaman's **totem
  modifier** (read from the totem's prose in `magicTotemData` for the spell's category and offered as an editable field — "resisting" and "during combat" clauses are not this test; a
  "shaman's choice" clause is flagged), a mage's **Aid Study** (the box is filled by the service; the spirit's element is stored and a wrong-category elemental is warned) and **Karma Pool** dice.
  All warn, none refuse. Spell Design (MitS p.48) uses the same totem and Aid Study rules.
- **Spell Points panel** (SR3 pp.54-60): spells, bonded foci (untick = `notSpellPoints`) and typed `startingSpirits`; warns only.

### Spell Pool  · *SR3 p.43*
⌊(INT + WIL + MAG) / 3⌋ (effective Magic); `spellPoolSpent`, manual `spellPoolMod`; null/hidden when Magic = 0.
Sheet shows available / total.

### Spellcasting flow
1. Cast → Force dialog, **capped at the spell's learned `force`** (SR3 p.178; ⚠ null = not recorded, caps
   nothing; clamp on read, not just `max=`). Note if Force > Magic. **Combat and Elemental**
   (`SR3EItem.spellChoosesDamageLevel`) add a **Damage Level** dropdown (default the item's, else M), driving
   both the target's damage and the Drain level. **AoE** = Range contains `(A)` (no separate flag): base radius
   Magic metres, widened +1 m / narrowed −1 m per 2 by **withheld Sorcery dice** (not rolled) —
   `SR3EItem.spellAreaRadius`, SR3 p.181 (TODO 171).
2. Targeting — **Single**: target dialog. **AoE**: `_placeBlastTemplate` → `_actorsInRadius` auto-picks every
   live actor, vehicles included, **including the caster** (*"friend and foe alike (including the caster)"*, SR3 p.181; no
   scatter/falloff), then `VehicleSpell.areaTargets` sorts out vehicles (SR3 p.150, below); purple Region marker (`_drawBlastArea`) with
   🧹. Off-canvas → `_promptTargetsMulti`. Empty area still casts (Drain applies).
3. Spell Pool dialog — ⚠ **capped at the Sorcery dice rolled** (after the Spellcasting spec and withheld area dice):
   *"No more Spell Pool dice can be added to the test than the Sorcery dice allocated"* (SR3 p.182). `SpellPoolCap`
   (`scripts/data/spell-pool-cap.mjs`, TODO 123); mutant `spell-pool-uncapped-on-sorcery`.
4. **Cast**: Sorcery + Spell Pool vs **the spell's Target attribute** on the target —
   `SR3EItem._parseSpellTarget` (the single parser for cast TN and resist; the rule is `SpellTarget.resolve`,
   `scripts/data/spell-target.mjs`): `W` `B` `I` `Q`; `F` = Force as TN; number = fixed TN; blank → Mana=Willpower,
   Physical=Body. The book's formula/table codes (rules check 0.7.0): `10-E` = 10 − Essence (Heal, Treat, Decrease);
   `DT` = the Detection table 4/6/10 (+ Force behind an astral barrier, SR3 p.192); `OR` = the Object Resistance Table
   3/5/8/10 (SR3 p.182; a **vehicle** has its own, below); `TOX`/`DP` = the toxin Strength / disease Power (asked);
   `ATT`/`REA` = the target's rating in the Attribute raised / Reaction; `4+MIN` = 4 + minutes (asked); Fling's
   "See text" = the ranged base TN by range band. `_promptSpellTNInputs` asks after targeting and carries a GM adjustment;
   the card states the source. An unreadable code falls back and says the GM is to check. `(R)/(T)/(RC)/(V)` suffixes stripped. ⚠ **Several targets: one roll, each against its own TN** (SR3 p.182) — dice roll at the **hardest** TN
   and `SR3EActor.hitsAgainst` counts them per target; a target the dice didn't reach gets no Resist button;
   Spell Defense reduces each count.
5. Final wave: 0 successes → fails, Drain still posted. Else each target gets **Resist Spell**
   (`SR3EActor._spellResistButton`, caster's successes + base damage; not pre-staged); caster gets
   **Resist Drain**. Damage track: **Physical unless a stun spell** (`SR3EItem.spellDealsStun`, SR3 p.191, TODO 169). The card shows the TN's source (`spellContext.tnSource`) and the cast's staging. Anyone
   with Spell Defense → a **Counterspelling** card first (`_postSpellResistOrDoneCard`).
6. **Resist Spell** (`_postSpellSoakCard` → `handleSpellResistRoll`): the Target attribute only, no pool, vs
   **TN = Force**. Net = caster − resister (`isSpellResist` in `_postWaveCard`): ≤ 0 no effect, else
   `stageDamage(base, net)` → **Assign Damage**. **No separate soak.**
7. **Drain**, Willpower — `SR3EItem.parseDrainFormula(drainStr, force, damageLevel)`:
   - **TN** = ⌊Force/2⌋ + the modifier **outside** the brackets (½F implicit).
   - **Level** = nominated level + the modifier **inside** (`(DL+1)`/`(+1)` = +1; `(DL)`/`()` = 0; `(DL-1)` = −1).
     Manaball `(DL+1)`, F6, Serious → **3D**. Legacy explicit `F` formulas (`(F/2+1)S`) are the TN.
     Past Deadly, the surplus adds Power (SR3 p.191, TODO 170).
   - **Physical if Force > Magic** (effective `SR3EActor.magicAttribute`, not Sorcery) **or astrally
     projecting** (SR3 p.183) — `SR3EActor.drainIsPhysical(force, attr, { astral })`; astral half is casting only.
   - ⚠ Resisted with **effective** Willpower (Charisma for conjuring) — `SR3EActor.drainResistRating`.
   - ⚠ **Sorcery Rule of One: +2 Drain TN** (SR3 p.182), carried as `castGlitch`, added in `_postDrainCard`,
     **cumulative** with sustaining. The Detection-spell "GM lies" consequence is the GM's.

- **Limited spells** (SR3 p.180-181, TODO 223; `scripts/data/spell-limits.mjs`, `SpellLimits`): a fetish (−1) or
  exclusive (−2) limit is taken off **either** the Force for Drain **or** the Karma cost to learn — chosen when
  learned, recorded as `system.limitFetish` / `system.limitExclusive` (`''`/`'drain'`/`'learning'`). ⚠ A limit
  off Drain lowers the Force **before** the Force-versus-Magic Stun/Physical test and before the Drain Modifier
  (`drainForce`, carried as `spellContext.drainForce`); the spell's own Force (damage, resistance TN) is untouched.
  Cast warns (fetish touching the caster; Exclusive Action, SR3 p.160), never refuses. Mutants
  `limited-spell-drains-at-full-force`, `limit-off-the-cost-also-cuts-drain`.

**Elemental Manipulation** · *SR3 p.183, p.196*: dodged like ranged attacks. `_spellResistButton` checks
`sc.isElemental` (`SR3EItem.isElementalSpell(category)`) and posts the **ranged `.sr-dodge-declare-btn`**
(staged by the caster's successes); dodge, carry and soak are the gunshot's. The soak halves **Impact** only — not a vehicle's Armor (below) —
(`SR3EActor.elementalImpact`, round down) — ⚠ Mystic Armor is halved with it. ⚠ **Every target in an area
elemental spell dodges** (the maintainer; MITS p.56). ⚠ `_soakButtonHtml` lists its fields — `elemental` is
one. Secondary effects stated, never applied.
**Clout** · *SR3 p.197* (the maintainer, 2026-11-08, TODO 123): *"does stun damage. It is targeted as a normal Ranged
Attack … Impact armor protects"* — Fling's path (`sc.isClout`, `scripts/data/clout.mjs`): Damage Level chosen at cast
(its Drain is "(Damage Level)"), Power = Force, dodge, then Body + Combat Pool vs **full Impact**; `spellDealsStun` reads
it as Stun. Spell data audited against the books: `audit/spells-audit.md`; categories are the book's Manipulation
subtypes (`Control` / `Elemental` / `Telekinetic` / `Transformation`).

**Fling** · *SR3 p.197* (maintainer, 0.7.0): *"Treat the Sorcery Test as a normal Ranged Combat Test"* — a ranged attack like the Elemental spells: `_spellResistButton` sends it down the same `.sr-dodge-declare-btn` path (`sc.isFling`), but **Impact is not halved** (not elemental) and there is no Spell Resistance Test. ⚠ **A flung object is resisted on IMPACT armour**, not Ballistic (`useImpact`; the maintainer, 2026-10-18: "it's not like shooting a gun"). Damage = a thrown weapon's own code at Strength = Force, else the caster's entry (the GM's call); range bands = the weapon's multipliers × Force. `scripts/data/fling.mjs`, `tests/fling.test.mjs`.
- **Cover and visibility** (SR3 p.182–183, TODO 131; every spell since 0.6.2): the cast opens the ranged GM
  window through `sr3e.spell.negotiate` (same `gmApprovesTN` rule) after targets, **before the Spell Pool**.
  Rows are `spellModifierGroups()` — no Gear; an **elemental area** cast also drops Target (SR3 p.182: behind a
  wall still gets cooked), so its visibility is the caster's view of the centre. Any other area spell keeps
  Target: it affects only targets the caster can see. ⚠ Range is never a row (*"regardless of range"*);
  ⚠ **touch and personal ranges never ask** (SR3 p.183, `SR3EItem.spellTakesGMWindow(range)`). The GM's difference moves
  `tn` and every `targetTNs` entry alike; wounds and sustaining stay `rollPool`'s.

**Spells on vehicles** · *SR3 p.150* (TODO 238, 406, 407; `scripts/data/vehicle-spell.mjs`, `tests/spell-gaps.test.mjs`).
- **Cast TN** = Object Resistance **8 + Body + ½ Armor** (round down, mods included) for any code that reads the target
  (`W B I Q`, blank, `OR`, `10-E`, `ATT`, `REA`); Force ≥ half of it, rounded down (SR3 p.182, warned). A fixed number stays
  as printed: an **elemental manipulation is a Ranged Attack at its usual 4**, no Body or Armor (the maintainer, 2026-12-14).
- **Mana spells do nothing to a vehicle** — warned on a single target; an area mana spell drops vehicles from its targets
  (and says so), and reaches nobody through them.
- **Area physical spells** take the vehicle **and everyone aboard** (`areaTargets`: driver + passengers, not a drone's or a
  subscribed vehicle's driver). Cargo and any cover for those inside are the GM's, said on the card.
- **Elemental against a vehicle** is a normal weapon (the maintainer's ruling: the weapon path in full): `elementalHit`
  (the blast's `Rocket.targetCode`) halves Power and drops a Level before staging — Light has no effect — then full
  Armor (⚠ **not** halved as against a person; `halvesImpact`), hardened deflection, and the vehicle's Damage
  Resistance Test on the ordinary soak card (SR3 p.149).

**Spell Defense: vehicles and wards** (TODO 386). A vehicle can be a subject, and the defense dice are its only
resistance (SR3 p.150): a **Combat** spell on a vehicle skips the Resist card — `_vehicleSpellHit` stages the net
successes and offers Assign Damage (`scripts/data/vehicle-spell.mjs`, ⚠ Armor ≥ Force, ⚠ mana spell; warned, never
withheld). A ward's creator defends it from anywhere (p.176 — no range, plane or barrier warning; the maintainer:
that beats MitS p.83). Otherwise a ward crossing the straight line mage → subject warns "through a barrier" (MitS
p.83, `SpellDefense.crossesWard`; also on shielding rows); its creator is unaffected (p.174). Circles, lodges and
foci are not modelled as barriers or subjects.

**A mana spell on an astral object** · *SR3 p.176* (TODO 408; `scripts/data/astral-object.mjs`). A mana **Combat** spell at a
ward does not get the Resist Spell card (no attribute to resist on): `_spellResistButton` offers the ward's own Resist button,
its **Force** dice against the **spell's Force** (`handleWardResistClick`, `astralSpell`). The creator's Spell Defense dice
come off the successes first, as for any subject. What is left decides — **Deadly destroys it** (Assign takes the whole
remaining Force); **Light, Moderate and Serious each take 1 Force**, back after a Combat Turn with no further damage (the
GM clears the ward's Damage — nothing automatic). Offered through Assign Damage, never applied. Physical spells are unchanged.
⚠ A **focus** cannot be targeted yet (leftover filed: it needs bonded-foci tracking, TODO 369) and circles and lodges are
not barriers in the model.

**Fling and Clout against a vehicle** (TODO 416, the maintainer's ruling 2026-12-15): both are ranged attacks (p.197) and take
the elemental vehicle path above — `VehicleSpell.takesWeaponPath` → `elementalHit`: Power halved, Level down one, a Light one
no effect, full Armor, the vehicle's Damage Resistance Test. **Clout's Stun lands as Physical** on the vehicle's one track.

**Magic Loss checks** (SR3 p.160, TODO 236; `scripts/data/magic-loss.mjs`). `MagicLoss.lost` is the rule (a 2 always loses).
Every trigger the book names offers the check as a **🎲 button — the player's roll, never rolled for them** (`.sr-magicloss-btn`,
`MagicLoss.buttonHtml`; the handler in `sr3e.js` shares the group-oath one): **disrupted in astral combat** (p.176 — the
banishing card when the banisher's Magic reaches 0), **drug abuse** (p.160; M&M p.109's monthly test at Body 1, Awakened only),
**stimpatch overuse** (MitS p.31: a Magic Test against the total ratings over 24 h, no successes → the check) and **straying
from the totem's path** (SR3 p.163, the GM's call). The Magic tab's 🎲 *Magic Loss check…* posts a card for any of them.
**Noticed automatically** (TODO 424): **Deadly Stun to an astral form** (SR3 p.176 — `MagicLoss.disrupts`, a projector only; a dual
being keeps its body, a spirit has no Magic) offers the check on the damage card — the astral Resist result (`payload.astral`) and a
spell's Resist result (`MagicLoss.disruptionOffer`); the Magic tab's 🧪 **Stimpatch day…** rolls the Magic Test against the total
ratings (`MagicLoss.stimpatchDay`, MitS **p.31** — the old cites said MitS p.30; follow-up `stimpatchDay` → `SR3EInitiation.stimpatchRolled`)
and offers the check on no successes; an **astral quest** disrupted by Stun that knocks the questor out or Deadly Physical (**MitS p.93**,
`MagicLoss.questDisrupts`) is the `quest` trigger on the Magic tab's list (quest damage itself is not modelled). ⚠ **A rigger projecting
while jacked in has no Magic Loss check in the book** (MitS p.31: a Willpower (10) Test to project, then control of the interface is
lost) — nothing is offered; the leftover is filed.

**A spell at someone inside a vehicle** (SR3 pp.149-150, TODO 417; `VehicleSpell.vehicleOf` / `sightOutcome` / `coverNote`): on a
single-target cast every spell but an element-based manipulation needs the caster's **direct line of sight** — the cast asks
(`SR3EItem._askVehicleSight`): clear, a limited sight line (**+4 Partial Cover** on the cast TN, ahead of the GM's window), or hidden
(**warned, never refused**). A **mana spell has no effect on a jacked-in rigger** (VCR driver, not a drone's) the caster cannot see —
said in the question and the warning. An **area spell** that reaches people aboard states the cover on the card and in the GM's TN
window (`VehicleSpell.areaNotes(area, { statsOf })`): the higher of Body and Armor off the Power, Level unchanged, half Combat Pool to
dodge and resist, a jacked-in rigger +3 and no dodge (p.149) — a **note the GM edits, never applied**.

**Several spells in one action** (SR3 p.181, TODO 370; `scripts/data/multi-cast.mjs`, `SR3EItem.castSeveral`, Magic tab
🔮 *Cast several*): a planner splits the Sorcery dice (≥1 each, at most Sorcery-rating spells — warned, never refused);
each spell then runs through `rollSpell` with `options.multi` (one action charge, sustaining read once). **+2 Drain TN
per extra spell on every spell's Drain** (`spellContext.multiDrain`); every Drain button is built by `_spellDrainPayload`.

**Spell Defense subjects** (SR3 p.183, TODO 370; `scripts/data/spell-defense.mjs`): the declaration ticks who is
protected (≤ Sorcery rating, same plane, within Magic × 100 m), editable from 🛡 *Spell Defense* on the Magic tab
(dice only once per turn). The block button is offered for every mage with dice, ⚠ marked when not protecting a
target / out of range / other plane (maintainer), and successes come off **only the protected targets** (maintainer;
`spellContext.defenseReductions`). A mage protecting none who blocks anyway takes it off every target.

⚠ **`rollPool` copies its options into the roll's state by hand, in two lists** (physical and rolled dice). `isSpellDefenseRoll` was on neither, so
up to 0.9.1 the dice were spent and no spell was ever reduced. `tests/explosion-carry.test.mjs` now checks every option a caller passes.

**Spell Defense is declared per mage, on that mage's client.** `rollInitiative()` ends with
`SR3EActor.promptSpellDefenseDeclaration(combatants)`: one `sr3e.spelldefense.declare` per Sorcery-capable
actor to `SR3EQuery.deciderFor(actor)`; the handler opens `promptSpellDefenseFor`, commits
(`commitSpellDefense` → `sr3e.actor.set`, `spendSpellPool` → `sr3e.pool.spend`) and posts a summary.
- ⚠ **Deliberately NOT awaited as a set** — round start must never block on an AFK mage. No `await Promise.all`.
- ⚠ Never go back to one shared card where the GM commits everyone's Spell Pool.
- `tests/spell-defense.test.mjs`.

### Conjuring  (`SR3ESpiritSummoning.js`)
- ⚠ **Creating, dismissing and warding run on the GM's client** (`sr3e.spirit.summon`, `sr3e.spirit.dismiss`, `sr3e.ward.place`): a base Player may neither
  create nor delete an Actor. The maker's explicit owners own the result (`GrantedOwnership`); each verb refuses a requester who does not own the mage.
- **Banishing** writes the spirit's Force with `SR3EQuery.setActor` (an owner directly, anyone else through the GM — use it for any result on an actor the
  roller may not own). An insect spirit's Force is doubled for the contest only (MitS p.128): `InsectSpirits.banished` saves the real Force and keeps the odd point in `banishLeft`.
1. `openSummonDialog`: spirit type, Force, **hold-back dice** (0 … Conjuring−1, for the Drain). Live preview of
   Drain level and Stun/Physical.
2. **Conjuring Test** (`rollPool`, `isConjuringRoll`): Conjuring − held back vs **TN = Force**; each success =
   one service; 0 → no spirit.
3. **Drain — always, even on failure**: level from Force vs Charisma (`_conjuringDrainLevel`: ≤½C L, ≤C M,
   ≤1.5C S, else D), TN = Force, resisted with **Charisma + held-back dice** (`_postDrainCard`,
   `resistAttr:'charisma'`, `bonusDice`). Physical if Force > Magic.
4. `confirmSummoning` creates the spirit with *successes* services; added to the tracker **only if a combat is
   already started** — summoning never starts combat.

- **Detection spells** (SR3 pp.182, 191-192, TODO 230; `scripts/data/detection-spells.mjs`, `scripts/SR3EDetection.js`):
  every one but **Combat Sense** takes a **sense cast** — the subject who gets the sense (default the caster), then what
  is detected; range **Force × Magic** m (listed, never refused). *"The gamemaster, not the player, rolls the dice"*:
  **The GM rolls secretly** (ticked) sends it to the active GM (`sr3e.spell.detect`), who picks the targets there (the
  caster's screen never lists hidden tokens), and the dice and every unwilling target's Willpower roll to the end,
  whispered. **📣 Reveal** posts the GM's words only; on all ones it starts empty (the GM lies). Unticked, the normal
  cards run and a resisted target reads the **Results table** (1-4), never damage. Spell Pool is spent on the GM side;
  the Drain card still shows the glitch's +2. No Karma on a secret roll. Newcomers to a sustained area sense are
  compared by hand against the same dice. Mutants `detection-*`.
- **Extended Sense and line of sight** (MitS p.140, TODO 383): learned into the spell (`system.extendedSense`, `senseLOS`, ticks
  on the spell sheet), Drain Level +1 each (`DetectionSpells.drain`; past Deadly +2 Power), range ×10. Offered on **any** Detection
  spell but Combat Sense (p.140 over p.56's "area-sense" — the maintainer); the line-of-sight tick only on a touch range, and it
  brings the cover/visibility window back.
- **No damage, a stated result** (SR3 p.183, TODO 384; `scripts/data/spell-result.mjs`): only Combat, Elemental, Clout and Fling stage
  damage. Any other resisted spell states net successes, its Threshold (control: half Willpower; Ignite, Petrify, Cripple Limb,
  Shapechange, Transform: half Body) and `SPELL_TEXT`'s successes line; nothing is applied, no wound button.
- **Willing targets** (SR3 p.183, TODO 191; `scripts/data/willing-target.mjs`): *"Living targets may always make a Spell Resistance
  Test against spells, unless the target of the spell is willing."* Every spell except **Elemental** (a Damage Resistance Test) asks,
  after targeting, which targets are willing (`SR3EItem._promptWillingTargets`). **Buffs** (Health, Illusion, Manipulation,
  Detection, Transformation) tick self, a same-owner / party / friendly-token actor by default; a **Combat** spell (maintainer's
  0.7.0 ruling) ticks **nobody** — only a deliberate tick. A ticked target gets a line stating the effect from
  `_spellResistButton` instead of a Resist Spell button (`spellContext.willingTargetIds`). A **vehicle** is not living and never
  gets a Resist button. ⚠ The Sorcery Test still rolls at the targeted Attribute — the book gives a willing subject no lower TN.
  Touch on a willing subject needs no Unarmed Combat Test (SR3 p.178).

### Initiation, geasa, metamagic  · *MitS pp.30-34, 57-79* (TODO 228)
Rules `scripts/data/initiation.mjs` (`Initiation`) and `scripts/data/geasa.mjs` (`Geasa`), pure; UI `scripts/SR3EInitiation.js`
(the Magic-tab block, the ✦ Initiate and ⬇ Lose-a-point dialogs). Fields on character and NPC: `geasa`, `metamagic`,
`initiationLog`, `signatureFailures` (beside `initiateGrade`). `tests/initiation.test.mjs`, ten mutants.
- ⚠ **Cost** = (5 + new grade) × 3 / 2.5 / 2 / 1.5, **rounded down** (MitS p.58); an ordeal is −0.5 on the multiplier.
- ⚠ **Essence caps Magic at floor(Essence − bio/2) + the initiate grade** (`Initiation.magicFromEssence`; SR3 p.160, MitS p.58):
  each grade's point sits on top, so an initiate's Magic passes 6 and an adept's Power Points follow it.
- ⚠ **Geasa model**: `magic.base` is what is left after losses; while **every** geas is kept, effective Magic
  (`magic.value`) is base + one per geas (`Geasa.magicBonus`, in `prepareDerivedData`). A broken geas (the player's tick)
  drops the bonus and adds **+1 TN per geas** to Magical Skill Tests — `rollPool` reads `Geasa.skillTN` for spell,
  conjuring and `magicalSkill` rolls (`rollSkill` flags the category). Astral combat/assensing never (MitS p.33).
- Shedding at initiation raises the base by one and drops the geas (no new Magic); an **ordeal geas** sits on the new point
  (base unchanged, geas added) and can never be removed (MitS p.61). Learning rules and the adept limit (Centering, Divining,
  Masking only) are `Initiation.canLearn`.
- **Magical groups** (TODO 378, MitS pp.62-65): rules `scripts/data/magic-group.mjs` (`MagicGroups`), window and tests
  `scripts/SR3EMagicGroups.js`. A group is one record in world setting `magicGroups` (GM writes only; members by `actorRef`,
  plus `others` with no sheet); broken strictures live on the member (`system.strictureBreaches`) so a player can record one.
  Join TN = size − grade + 2 per ungeased lost point, halved (rounded up, not printed) on the retry; link TN 12 with the
  modifiers of MitS p.65. A group initiation needs a **linked** group; a failed stricture test (TN 2 × grade sought, one success per
  violation) stops it with **nothing spent** (maintainer's ruling). Sacrifice is pre-ticked −1 on Award Karma and Session
  Rewards. Leaving a sworn group posts a Magic loss check button. ⚠ Offer, never apply.
  **Finding, resources, dues, patrons, random groups** (TODO 389, MitS pp.64-66; rules `scripts/data/magic-group-resources.mjs`: `GroupFinding`, `GroupResources`,
  `GroupDues`, `GroupGenerator`; `tests/magic-group-resources.test.mjs`): 🔎 Find a group — TN 12 − Magic (Awakened only) − 1 per useful contact (min 2), Etiquette (Magical)
  dice, 60 days ÷ successes (**rounded up** — not printed), none wastes 60, 30-day base if a name or member is known; the GM reads the successes into the box
  and a card is posted, nothing saved. A group has a resource `level` (Street…Luxury, costs from `upkeep.mjs` `LIFESTYLES`), library/lodge rating, ritual-material
  discount (10/25/50%), `patron` {on, name, kind, pays, services} and `duesDueAt`. Dues = typed `dues` (> 0, GM override) else 0 under a paying patron else level cost ÷
  total members (rounded up; High with 10 = 1,000¥). Joining charges `duesOf` and stamps the first bill date a month on; the calendar offer (`SR3ECalendar.offerDue`
  → `SR3EMagicGroups.dueDues` / `billDues`) lists each member with a sheet, charges the ticked through the ledger and moves the date on a calendar month per bill
  (months missed are added up, max 12; unticked members are waived). 🎲 Random group rolls the MitS p.66 tables for a type the GM chooses and opens the result in Edit
  unsaved. ⚠ An **Always** stricture on the table is part of the group and counts toward the D6 limit; a "two limitations" restriction draws two at random.
  The pre-generated groups of MitS p.67 ff. are not built.
- **Metamagic techniques** (TODO 379, MitS pp.70-79): rules `scripts/data/metamagic.mjs` (`Centering`, `Shielding`,
  `Reflecting`, `Quickening`, `Masking`, `Cleansing`, `Divining`, `Invoking`, stated `NOTES`), UI `scripts/SR3EMetamagic.js`.
  ⚠ **Centering** is rolled FIRST (`rollCentered` → follow-up `centered`): magicians center Magical Skill tests (spell,
  conjure, skills); adepts only their areas (`adeptCovers`; an area is a `metamagic` entry `{key:'centering', area}`).
  Bonus rides as `centeringBonus` (explosion carry), Drain centering as `centeringDrain` on the Drain payload.
  Whoever holds declared dice is listed by `holders` (`actor-ref.mjs`): an NPC with unlinked tokens on the scene counts as its tokens, never also as the sidebar actor.
  ⚠ **Shielding** and **reflecting** dice are declared in the Spell Defense dialog (`shieldingDice`/`shieldingSubjects`,
  `reflectingPool`), cleared with it; shielding +TN is capped **per initiate** then stacked (maintainer's ruling).
  Shielding dice join the Resist Spell card **and** an elemental spell's Damage Resistance Test (`_soakSetup`, MitS p.79).
  A reflected spell (`spellContext.reflected`) owes no Drain and offers no Sustain. A quickened entry
  (`sustainedSpells[].quickened` = Karma) costs no TN; Karma Force to **twice Force total** (maintainer's ruling).
- **Anchoring and anchor foci** (TODO 392, MitS pp.70-73, 45, 169; `scripts/data/anchoring.mjs` `Anchoring`, UI `scripts/SR3EAnchoring.js`, tests `tests/anchoring.test.mjs`).
  An anchor is a **focus item** (`focusKind` `anchorexp` / `anchorre`; `FOCUS_BONDING` rows are before `expendable`, whose regex would catch the name) that adds no dice;
  its stored spell is `system.anchor` `{ spellName, spellId, force, dice, detection, trigger, drainStr, duration, triggered }` (`Foci.read` → `.anchor`). The Foci block's row has
  🔗 Link · ⚡ Trigger · ⏹ Turn off · ⚔ Astral defeat. **Linking** (`link`): the cast only NOTES its dice (Sorcery + Spell Pool + foci), no Drain; then the Linking Test — Sorcery and Pool
  left, TN = the spell's Force (+ the owner's wound/sustain shift), **+2 on the one immediate retry** (a dialog asks the dice left; giving up counts as the second failure) — follow-up `anchorLink`.
  Success writes the anchor and posts the **Linking Drain** button: no detection spell → Power = anchor Force ÷ 2 (round down), Moderate; with one → ITS drain code, + half the anchor Force
  on the Power, **+2 Levels** (`linkingDrain`). Two failures → both Drains (the spell's and the Linking's); all 1s → the anchor is destroyed. Spell Pool is paid on the GRANT. **Trigger**: the owner is the
  caster (`spellContext.attackerActorId`) and rolls the NOTED dice (`skipWoundMod`), so the ordinary spell card offers the owner's Drain; the Sustain offer comes pre-ticked "held by a focus"
  (`sc.anchor`). Expendable burns out when turned off, reusable must be re-linked; turning it off before it went off still owes the Drain. Defeated in astral combat: instant spells go off, others are
  lost; killed: the enchantment is gone. Bonded anchors: `Anchoring.bondedPrice` (× 5, +2 hours Availability, ×2 Street Index, + 1,000¥ per Force of linked spells — the "× Force" is read as
  the linked spells' Force). ⚠ **RULING QUESTION: bonding Karma.** The First Bonding table (MitS p.45) prints 2 × / 5 × Force; the same page's text, the MitS p.71 examples and the MitS p.169 gear table say 1 × / 3 ×.
  1 × / 3 × is built (`TABLE_KARMA` keeps the other). ⚠ A mundane can only use a prepared anchor from the GM's / owner's sheet — the system has no "holder" actor.
- **Possessing** (TODO 393, MitS pp.76-77; `data/possessing.mjs`, `scripts/SR3EPossession.js`, `system.possession`). 🫥 Possess… posts the attempt (the astral combat, **Stun only**, is played on the astral card) with
  every problem as a warning; the **take-the-body** button reads the Stun boxes typed on the card, writes `system.possession` (`hostRef`, `startedAt` world seconds, `hours` = grade, `stunHeld`) and states
  the attributes (host's Body/Quickness/Strength; own Int/Wil/Cha/Magic; Reaction from host Q + own I), +2 TN unless willing, Drain Physical on the astral form, hours. **Leaving** posts the held Stun as a button
  and, for a willing host, its Drain (Magic + grade, D, Stun, Willpower). `updateWorldTime` (active GM) posts one "out of time" card (`checkClock`). Nothing is applied.
- **The 394 extras** (MitS; `metamagic.mjs` `GreatForm`, `TattooQuickening`, `Sacrificing`, `MaskingWard`, `Masking.coverage`, `Quickening.barrier`, `Centering.adeptCentersDrain`/`adeptOpenTestPool`; `tests/metamagic-extras.test.mjs`).
  An **adept** who knows Centering is offered it on a lapsed Attribute Boost's Drain (`sr-center-power-btn` on a card — never a dialog on the GM's client); 🎲 Open Test… adds half the Centering dice rounded up (MitS p.74).
  **Invoking** asks for the physical bonus first (grade ÷ 2 points: Armor +1 / Body +1 cost 1, Reach +1 costs 2; MitS p.107) and posts the type's perks (`GreatForm.perks`); watchers, allies and ancestors get no button (MitS p.75).
  **Tattoo quickening** is its own technique (`tattoo`): 🖋 rolls the Enchanting (Alchemy) test (TN = radicals, 1 per 2 Force) and the Tattooing (4) test; the Quicken window's "a tattoo" tick makes the dispel Force twice the
  Karma (`quickenedTattoo`). **Barrier test** (🚧 on a quickened row): an opposed pair, Karma vs the barrier Force, a tie goes to the barrier (`quickbarrier`). **Sacrificing** (technique `sacrificing`, group-only) — 🩸 gives the
  effective Force (boxes + half a killed donor's Essence) and a Drain button at that Force. The cast's Centering-against-Drain successes ride on the sustained entry (`castCentering`) into quickening's second Drain test.
  **Masking wards** (MitS p.89) are a mode of 👁 See through masking… (Magic vs the ward's Force, successes ≥ grade difference, lowest creator grade); the masking card states which foci/spells (beyond grade in Force) still show; assensing cards
  offer 🎭 to see through a mask. Not rebuilt: centering/shielding foci (419).
- **Initiation tests** (TODO 381, MitS pp.58-61, 69-70): rules `scripts/data/initiation-tests.mjs` (`InitiationTests`),
  window and result cards `scripts/SR3EInitiationTests.js` (🎲 Initiation tests… on the Magic tab), follow-up
  `initiationTest` (every roll through `rollThen`; the three meditation tests chain). Meditation: Cha vs Str, Int vs Qui,
  Wil vs Bod, each grade × 4 days ÷ successes, all three or the cycle starts over, +2 on Street/Squatter. Quest retry:
  Willpower vs grade, 10 days ÷ successes. Signature: Magic vs 6 + grade, only Karma dice, 2+. Learning: Magic vs
  8 − teacher grade (free spirit: Spirit Energy), 14 days ÷ successes; fee grade × 1,000¥ a day. Failures are kept in
  `system.metamagicAttempts` (none again until a new grade; third or all 1s is final — warned, never refused). Zero
  successes print **no time** — never invent one. ⚠ A result only posts a card; Record and Pay are its buttons (one claim
  each). ✦ Initiate's technique list has *Not yet* so the test records it.
  **By astral quest** (TODO 400, MitS p.70, p.92): a teacher choice that rolls nothing — the Quest Rating is the techniques already known (0 for a first;
  `Initiation.questRating`), the quest's TN is that rating but **at least 2** (`questTN`), and it takes that many days (`questDays`, one day shown at rating 0 —
  the book gives none; ruling question). The card offers success (records the technique, `via: 'quest'`), failure (counts like any learning test) and all-1s (never).
  **Thesis** (TODO 399, MitS p.61, pp.47-48; `data/spell-design.mjs` `SpellDesign`): a 🎲 Initiation tests entry. A Rating 6 formula, written with the highest *Active
  Magical Skill* (Sorcery, Conjuring, Enchanting, Centering, Divining, Masking — never a Knowledge skill) over a base 30 days ÷ successes; the Design Test is skill (+1 die per
  2 the library/lodge is above it, capped by a lower one) vs TN 2×6 − Magic (no Drain modifier); a mage's Aid Study / a shaman's totem dice are one typed field. No success: abandoned
  after 15 days. **Record the thesis** writes `system.thesis` (`written, days, successes, skill`; character and NPC). Copies and the lost Magic point on destroying every one are the table's.
### Foci, ritual sorcery, conjuring extras  · *SR3 pp.166-167, 184-191, SR3 p.305; MitS pp.34-38, p.169* (TODO 369)
- **Foci are gear items** (`scripts/data/foci.mjs` `Foci`, UI `scripts/SR3EFoci.js`). `system.focusKind` (else read from the name),
  `focusForce` (else rating / name), `focusFor` (spell, category, spirit type), `focusActive`, `focusSpent`; **bonded** stays the item flag the Spend
  Karma window sets (a melee weapon focus keeps `isFocus`/`focusActive`). ⚠ A focus works only **bonded AND active**; the INT limit is shown, never enforced.
  Dice (SR3 p.190): specific = its spell's Sorcery+Drain; category = Sorcery/Drain/Spell Defense/Dispelling of its category (Manipulation covers the subtypes);
  spirit = Conjuring+Drain of its type; power = Sorcery/Conjuring/Drain/Spell Defense; expendable = one category, Sorcery OR Drain, used up. Spent dice are
  `system.focusSpent`, refreshed in `_endOfTurnReset` (never an expendable). Asked for in `SR3EFoci.promptDice` at the Sorcery cast, the Drain roll
  (`handleDrainRollClick`) and the summon; a secret GM roll skips it. **Power focus Magic** feeds `drainIsPhysical({focusMagic})` and the spirit ceiling for a plain mage; a magician adept's bonded power foci go into `powerFocusMagic` (typed number = GM override, TODO 418)
  (twice Magic) — NOT the Magic attribute (that is the magician adept's Magical Power, TODO 397). Sustaining focus: warned on the *focus* tick
  (`Foci.sustainCheck`: bonded, active, its named spell, Force ≥ the spell's).
- **Foci in Spell Defense, Dispelling, banishing; the MitS foci; focus addiction** · *SR3 p.190; MitS pp.44-46* (TODO 419; `tests/foci-defense.test.mjs`). The dice are
  asked for at the roll with `SR3EFoci.promptDice`, never added unseen: **Spell Defense** (`handleSpellDefenseRoll`, not Reflecting) — category or power focus (never a specific spell focus);
  **Dispelling** (`rollDispel`, its dialog gained a *Spell category* menu) — a category focus only, **not** a power focus; **banishing** (`rollBanish`) — a spirit focus of that type or a power focus, as a
  Conjuring Test (`spiritTypeKey` flag, `SR3ESpiritSummoning.TYPES`). The spirit focus also serves the **controlling contest** (TODO 425, below). MitS foci are new kinds
  `spelldefense` / `shielding` / `centering` (bond 3 / 4 / 3 × Force; priced by MitS p.169: 75,000¥ / 95,000¥ / 75,000¥ × Force): a spell defense or shielding focus adds its Force **capped at the whole
  Spell Pool** (`SR3EActor.spellPoolTotal`), a centering focus **capped at the Centering skill** and pre-fills the Centering dialog's focus box — the cap is `test.cap` in `Foci.eligible`.
  **Focus addiction** (optional, `Foci.addiction`): working foci Force > 2 × Magic → a Magic Test at half the total (round down), button on the Foci block (`SR3EFoci.addictionTest`); a failure
  offers the Magic Loss card (`MagicLoss` trigger `foci`) — never rolled for the player. Anchoring is built (TODO 392).
- **Stacked foci, weapon foci vs an astral object, the controlling contest** · *MitS pp.44-45; SR3 pp.176, 189-190* (TODO 425; `tests/foci-stack.test.mjs`).
  **Stacked** (`scripts/data/foci-stack.mjs` `FociStack`; MitS printed pp.44-45 — the TODO's "46-47" was off): the item keeps its own `focusKind`/`focusForce`/`focusFor`
  and `system.focusStack` `[{kind, force, for, spent, bonded}]` holds the other purposes; `Foci.readAll` expands it into facets (id `<item>#n`, `stack` n, shared active/damage;
  `itemId`). ⚠ **"Cannot be used until completely bonded"**: every facet's `bonded` is true only when ALL are (`ownBonded` = its own tick, set on the Foci block —
  `SR3EFoci.setBonded(…, stack)`). One item is ONE active focus (`activeCount`) and ONE spell target (`targetable` ignores `stack > 0`; a stacked focus resists with its highest Force, TODO 427). Book figures for the enchanter, shown on the item sheet, never charged: formula TN = **sum** of Forces, base time = **sum** of days
  (Focus Design Table), **Enchanting TN = highest base TN + half the others (sum halved, round down — the book is silent on the rounding) + average Force (round down)**,
  first bonding = **highest First Bonding Table cost × total Force**, re-bonding = each function's standard cost separately. Worked example (power 2 / combat spell 3): 5, 90 days, 13, 35, 19.
  **Astral objects attacked in astral combat** · *SR3 p.176* (TODO 428, `AstralObject.attackDice/contest/destroyTN`, `SR3EWard.attackObject/objectResult/rollDestroy`, `SR3EFoci.attack`): an Opposed Test, the attacker's **Charisma** (a spirit's Force; **+1 die per 2 weapon-focus Force, round down**, `Foci.weaponAstralDice`) at TN = the object's Force against the object's Force at TN = the attacker's rating — no pools but Karma (the old Sorcery-dice attack is gone). The winner's net comes off the loser: offered buttons (ward → Assign Damage boxes; focus → `sr3e-focus-strike-btn {reduce}`, `Foci.reduced`; attacker → `sr-object-backlash-btn`, `tempMagicLoss` / a spirit's Force); at Force 0 a Charisma Test vs **twice the original Force** (`sr-object-destroy-btn`, follow-up `astralObjectDestroy`), one success destroys. A **stacked focus** is attacked, and resists a spell, with its **highest** Force (`Foci.resistForce`, `stackMax` on its facets; the maintainer, 2026-12-15, TODO 427). **Weapon focus Force**: the Force box is blank = the focus's own (a melee weapon focus has `system.focusForce`, edited on its item sheet; it also adds its Force to the combat skill in `_buildMeleePoolInfo`, SR3 p.191 — `Foci.weaponSkillDice`). **Controlling** · *SR3 p.189*
  (`scripts/data/spirit-control.mjs` `SpiritControl`, `scripts/SR3EControl.js`, Magic tab 🌀 **Control a Spirit**): one `rollOpposedPair('spirit-control')`, both Conjuring vs TN = the
  spirit's Force, the **controller adds Charisma**, spirit/power focus dice asked on each side (the controller's only when the clicker owns them). Result card: controller ahead →
  one Drain button (challenger, "as if summoning"); challenger ahead → both Drain buttons + **🌀 Hand over** (one service per NET success, GM-routed `sr3e.actor.set`);
  neither succeeds → both Drain buttons, "uncontrolled" (elemental) / "vanishes" (nature); a tie with successes — **the book is silent**, read as "nothing changes". Never applied;
  only a mage may try for an elemental, a shaman for a nature spirit — warned, never refused. Uncontrolled elementals (taking one by a banishing-style test) are TODO 421.
- **Projecting while jacked in** · *MitS p.31* (TODO 426; `scripts/data/rigger-projection.mjs`, `SR3EAstralDomains._jackedCard`): `preUpdateActor` sees `astralMode` become `'astral'`
  while `matrixUserMode` is VR-* or the actor is the VCR driver of a vehicle (`VehicleSpell.isJackedRigger`) → a card offers the **Willpower (10) Test** (button, the player's own roll via
  `rollThen`, follow-up `riggerProjection`). ⚠ **No Magic Loss check** (the book names none; the maintainer, 2026-12-15). The book's order is test → projection → **the rigger loses control
  of the interface** (so the loss follows a SUCCESS); TODO 426's ruling worded it "on a failure" — `RiggerProjection.INTERFACE_LOST_ON` is the one switch, set to the book, the maintainer chose the book (2026-12-15).
  A jacked-in rigger casting or assensing is **warned** (`SR3EAstralDomains.warnInterface`, MitS p.31) — never refused. Each purpose of a stacked focus is bonded in the Spend Karma window as `focus:<id>:fn<n>`.
- **A mana combat spell cast AT a bonded focus** · *SR3 p.176* (TODO 423; `tests/focus-target.test.mjs`). `_promptTarget({foci:true, out})` lists a row per bonded, undestroyed focus
  (`SR3EFoci.targetRows`, id `focus|owner|item`); the pick returns the **bonder** as the target and the focus on `spellContext.focusTarget`. A focus is an **object**: the cast TN is the Object
  Resistance Table (`SpellTarget` type `focus` → kind `object`, the GM adjusts) — ⚠ the book gives no TN for a focus, so this is a ruling to confirm. Only the bonder defends it, from
  anywhere (`_spellDefenders`, `coversFocus`). `_spellResistButton` posts `sr3e-focus-resist-btn` → `SR3EFoci.handleResistClick`: Force dice vs the spell's Force, no wound/sustain modifier,
  through the ward soak path (`wardSoakContext.focus`). The result is a **button** (`sr3e-focus-strike-btn`, GM or bonder): Deadly destroys the enchantment (`focusDestroyed`, deactivates it), L/M/S
  each take 1 Force (`focusForceLoss`, `focusHurtAt`; `Foci.struck`), recovered in `refreshFoci` once a later Combat Turn begins (`Foci.toRecover`). Never written by the roll.
- **Ritual sorcery** (`data/ritual-sorcery.mjs`, `SR3ERitual.js`, Magic tab 🕯): state rides in each card's button payload; every test is `rollThen`
  (`ritualStep`); the leader's injury only; a focus adds its dice once; the Sorcery Test's Spell Pool is capped at the Ritual Pool dice (SR3 p.182), a leader who used any has none for Drain (MitS p.38), all ones adds +2 to Drain, a Damage Level is asked for Combat and DL spells only; Drain per member through `_postDrainCard` with the pool share; withdrawing takes the
  member's Sorcery off the pool and an empty pool aborts. The spotter adds no dice; elemental manipulation cannot be a ritual. TNs: Sending 6/6/8/8 (+2 fast, −1 area),
  Linking 5/7/9/11 (−2 astrally active, + barrier Force, + concealing Essence).
  **TODO 420:** the Sorcery card's 🎯 button runs MitS p.38's Spell Resistance and Spell Effect — `RitualSorcery.resistContext` builds the cast's spell context and the leader's targets
  get the ordinary Resist Spell buttons (`_spellResistButtons`); willing ticks as in a cast; a Combat spell's Damage Level is chosen at the start and also feeds Drain. **One elemental's Aid Sorcery
  joins the Ritual Pool** at the start (`SR3EConjuring.promptRitualAid`, from any member, only its element's category, each die −1 Force). 🔒 *Hold* spends leftover dice on a sustained entry
  (Magic × dice hours, no TN cost); *The ritual is broken…* aborts on the leader falling or the spotter lost/outlasted (`RitualSorcery.aborts`).
  **TODO 640:** a typed *totem / patron / Path* TN and dice (`RitualSorcery.adjust` — the system holds no totem numbers); the **leader** centers for successes (`ritualCentered`, the bonus rides as `centerS`) and **every member** for Drain
  (`centeringDrain`); shielding already acts through the Resist cards, a **reflected** ritual spell hits `sc.ritualTeam`; *Quicken* opens the ordinary window on the held entry (the leader pays); 🌗 sets the team dual-natured and the
  spotter projecting (`ritualPrevMode` flag restores); the sending's noticing and an astral observer are Perception rolls (`ritualNoticed`); a lodge of another totem warns; allies' Spell Defense card comes before the Resist cards,
  and a ritual's Drain is only the members' buttons (`sc.ritual`). Tracking a sending to its source is the Astral Tracking rules, stated on the card.
- **Conjuring extras** (`data/conjuring-extras.mjs`, `SR3EConjuring.js`): the summon dialog states library, circle and materials (warned); a **Spirits and places** block
  on the Magic tab lists spirits (flags `conjurerRef`) with a Services window — Aid Sorcery (flag `aidSorcery` on the recipient, offered at the Sorcery cast),
  Aid Study (spell flag `aidStudy`, a box in Learn a spell), Spell Sustaining (`sustainedSpells[].spiritHeld`), Physical, Remote, hand-over. ⚠ A service never
  deletes the spirit. Lodge/library/circle are gear items named for them with a rating.
  **Conjuring in time** (SR3 pp.186-188, TODO 421; `data/conjuring-calls.mjs` `ConjuringCalls`): the summon dialog asks whether an elemental's ritual (Force hours, test at the END) *ran* or *was
  interrupted* — an interrupted one fails by itself, owes the Drain and says the materials are the GM's call (`SR3EConjuring.interrupted`). A summoned elemental is **present** (`present`,
  `calledAt` flags); the Spirits list has **Stand by** (counts the hours from the world clock, editable; one extra service per full 24 h is *offered* as a button), **Call** (Exclusive Complex Action
  for an elemental, `callElemental`; Simple for a nature spirit; states the (WIL+CHA+MAG)×10 m radius) and **Uncontrolled** (Force (6) Test through `rollThen`, follow-up `conjUncontrolled`: one success
  flees, none attacks, master dead rampages). The GM's wound hook offers that test once per fall (`masterDownOffered`) for every **present** elemental. Aid Sorcery at Force 0 flags the spirit `vanished`; the dice given are kept on the spirit (`aidSpent`), so its next service has only what is left, until it vanishes and is called again (p.187).
  **TODO 641:** **Radius** measures token distance and offers to cancel services (never applies); **Bound days** counts a bound sustaining spirit's days from the world clock (`ConjuringCalls.bound`) and offers its Force loss, consuming it
  and dropping the spell at 0; a nature spirit's service is its power (`natureCost`: one plus one per changed parameter); **Task done** ends a Remote Service; a summoning past the Charisma limit offers **Release** buttons;
  every service charges a Simple `commandSpirit`. ⚠ **Open ruling:** the book does not say whether an interrupted ritual's materials are spent — the card leaves it to the GM.
- **Circle and lodge tiles** (SR3 pp.166-167, p.172, p.186; TODO 311; `data/magic-places.mjs` `MagicPlaces`, `data/magic-circle-art.mjs`, `SR3EMagicPlaces.js`, `tests/magic-places.test.mjs`, 11 mutants `place-*`).
  A hermetic circle or shamanic lodge is a **Tile** (flag `magicPlace`: kind, design, plane, rating, element, totem, material, metres, makerRef, placedAt, broken) — a mundane tile, an astral one (the same drawing with a glow, untinted) or both, the astral one on top.
  Six SVG designs in `styles/magic-places/` (fire, water, air, earth, meander = a circle for no element, lodge ring); **material is a colour** (`texture.tint`: chalk, brass, ochre, stone, marble), never a separate file. ⚠ The SVGs are build output of `node tools/build-circle-art.mjs`; the test fails when one drifts.
  Size: a circle at least its rating in metres across, a lodge at least 3 × 3 m (a typed larger size stands). A circle is **round** (`inside`), a lodge its whole square.
  Read by: the summon dialog (`ownedFor` feeds `Conjuring.preparation`, so a drawn fire circle of rating ≥ Force satisfies an elemental summoning; the dialog also names who else stands inside), the ritual window and `SR3ERitual.placeOf`
  (the higher of the sheet's item and the drawn place). Warnings, never refusals: rating below the Force, a circle for another element, narrower than its rating, a lodge of another totem or under 3 m, a broken pattern (GM's Break/Mend).
  Offered, never applied: after a summoning with no matching circle underfoot (🗺 button on a card, the shared `sr-conj-btn` — one-shot, owner-gated), from the Magic tab (**🗺 Draw a circle or lodge on the scene**) and after adding a circle or lodge item. Placing goes through the GM verb `sr3e.tile.place` (a base Player cannot create a Tile; whitelisted to `magicPlace` tiles, max 4, requester must own the actor).
  The GM's **🗺 Places on the scene** lists tiles: Show/Hide, Break/Mend, Delete.
  ⚠ **Astral signature does not fade** for a circle or lodge — the book says they always keep their owner's (SR3 p.172), so the astral tile stays until deleted; `signature()` gives a summoning that left no circle Force hours.
  ⚠ **Not modelled:** circles and lodges as astral barriers a token cannot pass (the barrier is stated on the dialog line only); a tile does not appear only to astral viewers — the astral tile is an ordinary visible tile unless the GM hides it.
- Giving up a geas and the magician adept's Magical Power (TODO 396, 397): see `adept-powers.md`. Spell Pool, Drain's Physical test and conjuring read `SR3EActor.skillMagic`, not `magicAttribute`.
- Not built (TODO 392-395): see their items.

### Invisibility against every sense  · *SR3 p.195, p.111, p.282; M&M p.18, p.75, p.79* (TODO 357)
`scripts/data/invisibility.mjs` (`SENSE_SEES`, `senseSees`, `blindFireAgainst`, `viewerFacts`) + `token-senses.mjs` + `SR3ESenses.js`.
The spell hides a token via core `invisible` (+ `sr3e-improved-invisible` for Improved). Who sees through it:
- **Living eyes** (natural, low-light, natural thermo, Improved Sense): neither spell. **Technological sight** (drones,
  cameras, Cybereyes, cyber/worn thermographic): Invisibility only (the maintainer, 2026-11-18). **Ultrasound** vision
  (M&M p.18, an outline; magic cannot target it, other actions +4), **astral perception** (the aura, p.195) and a
  **Thermosense Organ** (M&M p.79 — "not vision-based"; own detection mode `sr3eThermosense`, 10 m, M&M p.75): both spells.
- **Blind Fire** (p.111, p.195 "unable to see or otherwise sense"): the ranged TN window pre-ticks it for an invisible
  target — +8; **+4** when ultrasound shows it (cyber ultrasound or an Ultrasound Sight on the gun halves invisibility
  modifiers, p.282, round up); none for technological sight (plain) or astral perception. Thermosense alone stays +8 (M&M p.75).
  `ctx.sight.invisible` from `SR3ESenses.invisibleTo`; the offered figure rides `data-tn` → `state.blindFireTN` →
  `BlindFireRow.figure`. ⚠ The Blind Fire row is now an `mvp` row; spell windows (`opts.groups`) do not pre-tick it.
- **Melee** (the maintainer, 2026-12-16): the melee TN window has a **Blind fire** row, one figure per fighter, filled at half
  value rounded down (SR3 p.123): +4, +2 through ultrasound, 0 for astral / technological sight. `ctx.sight.invisible` is the
  attacker looking at the defender, `invisibleRev` the defender looking at the attacker. Typed numbers; GM overrides.
- **Silence vs ultrasound** (M&M p.18; the maintainer): `sr3e-silenced` (+ `sr3e-silenced-physical`) from a sustained
  Silence (SR3 p.196 — physical) or **Mana Silence** (the maintainer's ruling; core prints no mana kind, matched by name).
  Physical fools every ultrasound; mana only ultrasound bought with Essence (cyberware/bioware — `mundaneSenses`
  `ultrasoundEssence`; worn goggles and the gun's Ultrasound Sight are `ultrasoundTech`). Silenced tokens drop off
  `SR3EUltrasound`, and `viewerFacts` stops counting that ultrasound for Blind Fire. Improved Invisibility does NOT fool
  ultrasound (ruled). Silence does not hide from thermosense or astral.
- ⚠ Citations: ultrasound vision is M&M **p.18** (older notes said page 20). Not modelled:
  the observer's Resistance Test (p.195). GM overrides everything.

### Insect spirits and shamans · *MitS pp.127-137* (TODO 312)
Table and flesh-form rules `scripts/data/insect-spirits.mjs` (`InsectSpirits`); hive, nest, Queen, free spirits, Mosquito, Mantid
`scripts/data/insect-hive.mjs` (`InsectHive`); UI `scripts/SR3EInsectHive.js`; summon dialog in `SR3ESpiritSummoning.js`. Tests
`insect-spirits`, `insect-hive` (23 mutants). LIVE-CHECKS.md §180.
- **The table** has every row of MitS pp.136-137: workers, soldiers, males, females, **Queens** (Ant, Termite, Wasp, Fly), **Mothers** (Beetle, Cicada,
  Firefly, Mosquito, Roach), the Firefly's shared Male/Female row and the **female Mantid**. The Body column's second number is stored (`FLESH_BODY_TABLE`)
  and **not applied** (the maintainer 2026-11-20: the MitS p.128 prose wins; flesh Body follows the host).
- **A spirit's physical attack** (SR3 pp.264-268; `scripts/data/spirit-attack.mjs` `SpiritAttack`): **Reaction** dice plus Combat Pool, never the Default table, with the printed
  Damage Code and Reach (the `attack` flag). A combat skill the GM gave it wins. Air elementals and wind spirits have powers only: warned, not refused.
- **Forms:** Queens/Mothers always true-form (MitS p.128, 132); the female Mantid always flesh (MitS p.131), on the host's Attribute + Force with Reaction "normal",
  movement x4, no Transformation Table, aura masking and the host's memories. `formsAvailable`, `needsInvoking` (Queen, Mother, female Mantid: great-form Invoking, MitS p.128 —
  warned in the dialog; the existing ✦ Invoke button does the second test).
- **Drain / time:** a Mother's Drain is worked at Force + 50 % rounded up (`drainForce`; level, Stun/Physical and TN, MitS p.132). Incubation: Force weeks; **10 days** for
  a Mosquito, a Roach or any Mother (`incubation`). Karma Pool: flesh 1, true 2, **Queen/Mother 4** (`karmaPool(..., { great })`). The spirit is created at once; flags
  `incubation` / `incubatingUntil` record when the host is done — held back by the GM, not by the system.
- **Hive and nest limits** (`InsectHive.summonWarnings`, said in the dialog, never refused): before a Queen Potency x 10 true-form workers/soldiers, total Force Magic x Potency x 5, flesh-forms
  not counted (MitS p.129); with a Queen soldiers ≤ her Force x Charisma, workers ≤ her Force x Willpower x 10, daily points Force + Spirit Energy + Magic + Potency (soldier counts double), 2 Potency
  per point she asks (MitS p.130); solitary (Magic + Willpower) x Potency without a Mother, a Mother's Force + SE a day, ≤ her Force per spirit, another Mother 2 x Force days (p.132);
  a Mantid shaman one female and Magic males ("her Magic" read as the shaman's, p.131). `system.insectPotency` (character/npc, Magic tab); Spirit Energy is a spirit flag, set in the hive tool.
- **The Queen falls** (`SR3EInsectHive.queenFalls`): shaman mundane, Mental Flaws = her SE in points (p.130); each hive spirit rolls the free test (2 × Force + SE, the maintainer's ruling 2026-12-16; good merge Force + SE) and a
  passing one gets a GM-only button (free: 1D3 powers, SE 1, no summoning, p.132). Nothing is deleted. Also the Mosquito's feeding (Force vs unaugmented Body, a box per net success, p.131) and the
  Mantid's cycle (Force + SE of males eaten, invest twice that, male 1 / female 2 points per Force, 1 hour per point, 2D6 weeks, p.131).
  per point she asks (MitS p.130); solitary (Magic + Willpower) x Potency without a Mother, a Mother's Force + SE a day, ≤ her Force per spirit, another Mother 2 x Force days (MitS p.132);
  a Mantid shaman one female and Magic males ("her Magic" read as the shaman's, MitS p.131). `system.insectPotency` (character/npc, Magic tab); Spirit Energy is a spirit flag, set in the hive tool.
- **The Queen falls** (`SR3EInsectHive.queenFalls`): shaman mundane, Mental Flaws = her SE in points (MitS p.130); each hive spirit rolls the free test (2 × Force + SE, the maintainer's ruling 2026-12-16; good merge Force + SE) and a
  passing one gets a GM-only button (free: 1D3 powers, SE 1, no summoning, MitS p.132). Nothing is deleted. Also the Mosquito's feeding (Force vs unaugmented Body, a box per net success, MitS p.131) and the
  Mantid's cycle (Force + SE of males eaten, invest twice that, male 1 / female 2 points per Force, 1 hour per point, 2D6 weeks, MitS p.131).
- **Powers:** `InsectHive.powerText` states Animal Control, Aura Masking, Compulsion, Share Minds, Skill, Summoning on the card; a **worker's skill** is chosen at the summon and created as a skill item at rating Force.
- ⚠ **Ruling questions** (built the book-faithful way, flagged): (1) RULED 2026-12-16: the free test is 2 × Force + SE, not twice the sum; (2) the female Mantid's Karma Pool 4 ("use the Queen rules");
  (3) "a number of males equal to her Magic" read as the shaman's Magic; (4) male Mantids "always invest as true-forms" applies to the female's investing, not to a shaman's summons; (5) the Body column's second half.

### Good Karma and spirits · *MitS pp.44-45, 88, 98, 100, 104, 108-116* (TODO 219)
Pure rules `scripts/data/spirit-karma.mjs` (`Watchers`, `GuardSpirits`, `Serviteur`, `AllyKarma`, `FreeSpiritKarma`) and `FirstBonding` in `data/foci-stack.mjs`;
the windows are `SR3ESpiritKarma` (rows in Spend Karma → Magic; the full list is under *Spending* in `karma-and-economy.md`). Offer, never apply: nothing creates a
spirit or an ally actor, the card says what the table must now do.
- **Watchers** (MitS p.100): Force ≤ Magic ÷ 2 rounded up; as many as Charisma; Karma = life span in weeks, or 1,000¥ units, or a mix; they only ever have 1 Karma Point.
- **Guard elementals** (MitS pp.88, 98): Karma = Force, a year and a day (366 days), then it "no longer counts against the mage's Charisma limit" (`guard` flag, `boundCount`
  skips it); disrupted, it returns in 28 − Force days. The ↺ refunds the Karma AND clears the flag on the spirit's actor: the purchase's `ledgerRevert.others` (see `karma-and-economy.md`).
- **Serviteur** (MitS p.104): flat 10 Karma, flag `serviteur` (the loa possession flow does not yet read it).
- **Allies** (MitS pp.108-115): costs per design — forms (first free, +1 each), Force (5 × the current Force a step, the first point is 1 Magic), physical Attributes (the current
  rating a step; mental ones fixed), skills (1 / ½ at creation, the current rating a step later), sense link 5, extra spells = Force, Karma Pool 1 free then the master's own Pool
  (cap 2 × Force). Formula: Conjuring Test vs complexity (Karma ÷ 5, nearest whole), 2 × complexity days ÷ successes (none: double), +2 days per day away. Ritual of summoning:
  Force days ÷ successes, Force × 1,000¥, Drain (Force + cumulative days)L Stun a day. Ritual of change: Conjuring TN = Force + points added (or the Force raised to).
- **Free spirits** (MitS pp.114-118): Good Karma is given — magician 1:1, aspected/adept 2:1, mundane 3:1; a Conjuring Test at Force + SE (+2 for another) once per payment improves the ratio by 1.
  The spirit's balance is the flag `spiritKarma`. It buys Spirit Energy (the new value, ≤ Force), Force (3 × new Force + 1 SE; short Karma converts SE 1:1), Karma Pool (10, GM's option),
  skills and spells (usual prices). **Teaching** metamagic: at least its Spirit Energy in Karma, Invoking double (`teachingMinimum`, a price to bargain from).
- **First bonding** (MitS pp.44-45): see `karma-and-economy.md`. ⚠ The anchoring rows keep the 1 × / 3 × ruling (the table prints 2 × / 5 ×).
- ⚠ **Ruling questions** (built the book-faithful way, flagged): (1) fractional Karma — a Knowledge skill point costs ½, the design total is rounded UP when paid;
  (2) a Force raise of a free spirit changes its `force` flag only — its Attributes and powers are the GM's to raise; (3) radicals reduce a first bonding only with units = Force, as for the Enchanting Test.

## Wu Fa and the generator's traditions (TODO 303 follow-ups, 2026-12-21)
- **Wu Fa** (MitS p.19) is an aspected Magic Type (`SR3E.magicTypes`, perceives astrally, Hermetic or Shamanic, 35 spell points, 2:1 donor) with a **Stem** (`system.magicStem`: Wood, Fire, Earth, Metal, Water),
  the way an Elementalist has an element. Rules in `scripts/data/wu-fa.mjs` (`WuFa`): the stem owns one spell category (wood detection, fire combat, earth health, metal manipulation, water illusion) and
  conjures only that stem's spirit of the elements (MitS p.19: wood manitou, metal sylph; fire salamander, earth gnome, water undine by MitS p.105). A wujen cannot summon or control elementals (MitS p.18).
  ⚠ Warn, never refuse: `rollSpell` warns outside the stem and the Summon Spirit dialog shows an amber line for any spirit but the stem's own (compared by type key, not category).
  The Magic tab shows the Stem select for the type and a notes card.
- **Spirits of the elements** (MitS pp.105-106; `scripts/data/element-spirits.mjs` `ElementSpirits`, `tests/element-spirits.test.mjs`): `SPIRIT_TYPES` category `element`, their own group in Summon Spirit. Stat lines, attack,
  powers (the manitou's Engulf is (Force)S Stun), weakness (none for the manitou) and domains as printed; astral Initiative F + 20. Summoned as nature spirits are (SR3 p.186): no materials, ritual or circle, a Complex Action, services = successes.
  - A created spirit has flag `spiritType: 'nature'` (called / stood by / serviced / never counted against Charisma as a bound elemental) and `spiritCategory: 'element'` (its icon, its control rule); it departs at sunrise and sunset.
  - **Domains** (`SpiritDomains`): Wood, Flames, Ground, Winds, Waves, natural in origin, radius Force x 10 m (stated, not measured). Line of sight is enough to summon (no wrong-domain warning); one per domain; summoning one leaves other domains and summoning any other spirit leaves its domain (warned).
  - **Who** (`canConjure` / `summonerWarning`, MitS pp.16, 19, 105): wuxing followers, Path of the Bard and Righ (by tradition name), shamans who learned one type (noted); others are warned. Control (`SpiritControl.mayControl`) needs the same, a Wu Fa only their stem's; banishing is the standard rule; an uncontrolled one vanishes.
  - **Great form** (MitS p.107): `GreatForm.perks` states cross-domain, one bound spirit toward Charisma, storm and cleansing. Wujen are offered a circle, not a lodge, to mark the site (MitS p.18).
  - Not modelled: a shaman's one learned type and the loss of spirits of man; a wujen's other limits (no spirits of land, sky or waters); portraits (they use the `spirit-element` icon).
- **Tradition name** (`system.magicTraditionName`): the Tradition select holds only Hermetic / Shamanic / Somatic, so a named tradition (Aztec Magic, Voodoo …) is kept as text beside it.
- **Nullsheen mapping** (`nullsheen-map.mjs`): `WuFa` ⇄ Wu Fa with the stem as an extra `stem` key on the tradition object. `TRADITION_BASE` gives each generator tradition its book base: Shamanic —
  Aboriginal, Aztec (MitS p.24), Egyptian, Gypsy, Hawai'ian, Hindu (MitS p.25), Norse, Rastafarian, Shinto (MitS p.26), Voodoo (MitS p.19); Hermetic — Chaos, Christian (MitS p.24), Islamic (MitS p.25), Qabbalistic (MitS p.26), Elemental Mage (MitS p.17);
  **left blank because the book gives none:** Black Magic (MitS p.24), Druid Magic (MitS p.25), Witchcraft (MitS p.26) are hermetic or shamanic by practitioner, Wujen use both (MitS p.17), a Psionicist has no tradition (MitS p.27).
  An exported name goes out only while its base still matches the Tradition select, else Mage / Shaman.
- **0.10.0 migration** `MagicTypeFix` (`scripts/data/magic-type-fix.mjs`): the old importer's Magic Type `Full` becomes `Full Magician` — the exact value only; characters, NPCs and unlinked tokens; idempotent.

