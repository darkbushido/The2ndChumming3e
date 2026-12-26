---
paths:
  - "scripts/documents/SR3ECombat.js"
  - "scripts/SR3EActionLedger.js"
  - "scripts/SR3EVehicleChase.js"
  - "scripts/sheets/SR3EVehicleSheet.js"
  - "scripts/data/action-economy.mjs"
  - "scripts/data/ready-weapon.mjs"
  - "scripts/data/hands.mjs"
  - "scripts/data/weapon-accessories.mjs"
  - "scripts/data/quick-strike.mjs"
  - "scripts/data/rigging.mjs"
  - "scripts/data/collisions.mjs"
  - "scripts/SR3ECollision.js"
  - "tests/collisions.test.mjs"
  - "tests/rigging.test.mjs"
  - "tests/initiative.test.mjs"
  - "tests/action-economy.test.mjs"
  - "tests/ready-weapon.test.mjs"
  - "tests/hands.test.mjs"
  - "tests/gyro.test.mjs"
  - "tests/gm-tools.test.mjs"
---
# Initiative, action economy, GM tools, vehicles and chases

### Initiative  · *SR3 p.103-104*
Two modes (game setting):
- **SR3**: pass-based. Everyone acts once per pass in init order; −10 after each pass; repeat until all ≤ 0.
- **SR2**: flat queue of every slot (init, init−10, …) sorted descending.
Both end the round and prompt the GM to re-roll.

- **Shift-click** any initiative button (sheet bolt, tracker d20) → physical-dice dialog for typing the result.
- **Removing a combatant mid-round** (TODO 251, `scripts/data/round-queue.mjs`): a `deleteCombatant` hook (active
  GM) prunes its slots from the stored queue, holding position; if it was acting, the next one acts now.
  `nextTurn` prunes too, as a backstop. ⚠ Stale slots made the next combatant act twice and gave the top row extra turns.
- ⚠ **`turn` is a row number, and three things used to put it on the wrong fighter** (simulated play, 2026-12-23): core stamps every
  combatant update with the acting row at SEND time and applies it on arrival (`SR3ECombatant` drops the stamp unless the update re-sorts
  the rows, `data/combatant-order.mjs`); `_applySlot` must look its row up after its own write; and `rollInitiative` sets
  `rollingInitiative` so the `updateCombatant` hook does not rebuild the queue once per score.
- **A score edited, or a latecomer rolled, mid-round keeps everyone's turn** (`RoundQueue.hold`): acted stays acted, the one acting still
  acts, the rest follow in the new order; a pass that is over is over. ⚠ The index alone used to be held (a fighter went twice, another
  lost a turn), and one latecomer's roll restarted the round (up to 0.9.1). While the first slot is up, the highest simply goes first.
- **Ties** (SR3 p.102, `data/initiative-ties.mjs`): first-pass Score (the `initiative` they tie on), adjusted Reaction, unaugmented
  Reaction (natural Quickness + Intelligence, halved, rounded down), then 1D6 re-rolled while tied.
- **The defeated get no turns** (TODO 252): `buildRoundQueue` and `_assignTieBreaks` skip `isDefeated` (a full
  track sets it, `updateActor` in sr3e.js), and the round's whole-combat re-roll skips them. They stay on the
  tracker; healed, they act again from the next round. Knocked out mid-round, they keep that round's slots.
- **A player's End Turn runs on the GM** (TODO 241): core lets a player write only `round`/`turn`/`combatants`
  on a Combat, and `nextTurn` writes queue flags — so a non-GM `nextTurn` asks `sr3e.combat.nextTurn`, which
  checks the requester owns the acting combatant and that it is still the one they saw acting.
- **Pre-start lock**: before `combat.started` the tracker's per-combatant roll icons are dimmed and
  `pointer-events:none`; initiative is rolled only through "Begin Encounter".

**Initiative formulas by mode:**
- Default: `Reaction + woundMod` + `initiativeDice`d6 (wired reflexes apply)
- TRM / AR / VR-Cold: meat-world initiative, own dice (MDF p.10 — see matrix rules); Response does NOT apply
- VR-Hot: `reaction.base + woundMod + Response×2` + `(1 + Response)`d6 (no cyber bonuses)
- Astral Projection: `Intelligence + 20` + 1d6 — **plus the initiate's grade** (Astral Reaction bonus, MitS p.58; `InitiateAstral.initiativeBase`)
- Physical / Dual Natured: default
- **Edges and Flaws on the score** (TODO 436; a vehicle's roll from its rigger and the chase window's `_rollInitiative` carry Simsense Vertigo too, through `EdgesFlaws.initiativeModOf(items)`, the maintainer 2026-12-21): Simsense Vertigo -1 while Active (SRComp p.25), added to `base` and shown on the card; Combat Paralysis's first-roll minimum (every die a 1, SRComp p.22) is offered in a confirm when `firstOfCombat` (`EdgesFlaws.initiativeMod` / `paralysisMinimum`).

**Vehicle initiative** (`system.vcrMode`, `system.controlledBy`):
- VCR (jumped in): rigger's `reaction.base + 2 × vcrLevel + woundMod` + `(1 + vcrLevel)`d6 —
  `Rigging.vcrReaction` / `vcrInitiativeDice`, SR3 p.301 (*"Each level adds +2 to the user's Reaction and +1D6
  Initiative dice"*); wired reflexes and magic don't apply (SR3 p.140). ⚠ **+2, not +1**, on every path incl. the
  chase (TODO 167). ⚠ There is no verified flat "−2 TN per VCR level on skill tests" (TODO 106).
- RCD (remote, the **captain's chair**): a rigger **with a VCR** keeps the VCR Initiative above, minus no
  drone's Simsense jam; without one (a datajack and a deck), `Reaction + woundMod` + `initiativeDice`d6 —
  SR3 p.154, *"Even though he is in captain's chair mode, Rigger X receives his usual Initiative bonus"*.
- Auto (no pilot): `Pilot rating` + 2d6

**Drones from a deck · SR3 p.154** (`Rigging.droneTestRoller` / `usesVcrInitiative`). VCR = jumped into the
**primary** drone (one per character, as VCR is exclusive): the rigger's skills, Combat and Control Pool.
**RCD = secondary drone / captain's chair: the drone rolls its own Pilot Rating, no pools** — vehicle gunnery
(`rollVehicleWeapon`) and the Driving/Crash Test (`runDrivingTest`, rolled on the vehicle, Pilot standing in
for Reaction on the speed row). A hand-picked driver (the GM tool) still drives. ⚠ RCD rolled the rigger's
Gunnery and vehicle skill until 2026-10-12.
- **The network** (TODO 231, `data/drone-network.mjs` + `SR3EDroneNetwork.js`, panel on the rigger's Vehicles tab):
  subscriber list **2 × deck**, affiliated **≤ deck** (SR3 p.156), on `vehicle.system.network.{subscribed,affiliated,
  affiliatedAt}`; a drone affiliated this Combat Turn, unaffiliated, unadapted (`riggerAdapted`, SR3 p.306) or firing a
  weapon other than `armedWeaponId` gets a ⚠ notification — never a refusal. Deck actions charge the ledger at their SR3
  pp.156-157 cost. Range: RC deck Flux 2 + ticked Situational Range Modifiers − ECCM ÷ 2, **down to the nearest half**,
  read off the Flux Range Table (10+ = (2 × Flux) + 10 km; a half reads the lower row) — SR3 p.137. Command =
  Comprehension Test, Pilot vs the Difficulty Number Table (SR3 p.92, p.157); Passive Sensor = Pilot, Active = Sensor (SR3 p.136).
- VCR is exclusive: activating it sets the rigger's other linked vehicles to Auto (editable after).

### Action economy — the action ledger  · *SR3 pp.105-108* — TODO 48
Rules: `scripts/data/action-economy.mjs` (`ActionEconomy`, `ACTIONS` with a page each). Storage/UI:
`scripts/SR3EActionLedger.js`. A **combatant flag** keyed `round|turn` (needs no clearing), written by
the GM via **`sr3e.action.charge`**.
- A phase holds **two Simple or one Complex, plus one Free**. Over-spending is flagged ⚠, **never refused**.
- **Flows charge themselves** (`SR3EActionLedger.charge`, only in that actor's phase): firearm by fire
  mode (SS/SA/BF Simple, FA Complex), Throw Weapon, melee (attacker only), spells, vehicle weapons,
  skills, nature-spirit summoning, reloads per the Ammo Reloading Table.
  ⚠ **Nothing reactive is charged** (dodge, soak, resistance, initiative). ⚠ **Auto-mark, never
  auto-advance**: only the GM's Complex / second Simple ends a turn (advancing would also put the phase
  out of ↺'s reach). The second-Simple button lights up once two Simples are taken (TODO 141).
- Pips for everyone on the active row; GM buttons: Complex (ends turn), Simple (toggle), Simple (ends turn), **↺ Undo**.
- ⚠ **Undo restores what the action SPENT.** Each flow calls `SR3EActionLedger.begin(actor)` first (before
  any dialog) to snapshot pool spent, recoil count, Karma Pool, every weapon/ammo item's rounds and
  quantity. ⚠ **Every charge of the flow carries that snapshot** (TODO 152, `ActionEconomy.pendingSnap`,
  keyed to the phase) — Ready + Fire, Remove + Insert Clip charge twice, and ↺ defaults to the last entry.
  So anything that charges must `begin` first (the sheet's ✋ does). ↺ lists every changed value and every card posted since, each untickable, then restores,
  deletes and frees the slot.
- **Ready Weapon** (TODO 47, SR3 p.107): `system.ready` on firearm/melee/projectile/thrown (initial true),
  rules in `ready-weapon.mjs`. ✋ toggles it (readying charges a Simple). `SR3EItem._ensureReady` at the top
  of `rollWeapon`/`rollMeleeAttack`: Ready / Quick Draw (Concealability 4+ firearms, Reaction (4) +2
  unholstered via `rollThen` → `_quickDrawRolled` → 🎯 Fire card → `rollWeapon({ quickDrawn: true })`,
  uncharged) / Attack anyway. ⚠ Warns, never refuses. Fists and cyber-melee are always ready.
  ⚠ **New weapons arrive put away** (TODO 135/136): the field's initial stays true for old sheets, but a
  `preCreateItem` hook sets `ready: false` on any weapon created on a character/NPC (`putAwayOnCreate`;
  not body weapons, `hands: 0` cyberguns or vehicles) and takes new armour off (`worn: false`).
- **Throwing knives and shuriken ready in batches** (TODO 342, SR3 p.107): `system.readiedCount` — ✋ or the
  not-ready dialog adds ½ Quickness (Shift-click ✋ for more), a throw takes one, 0 = not ready. Null = a stack
  readied before counting, left as it was. ⚠ `ReadyWeapon.readiesInBatches` excludes the Sling Shot (code `SH`).
- **Take Aim** (TODO 341, SR3 p.107): `system.aim` `{ points, weaponId, phase }`, rules in `take-aim.mjs`; 🎯 on a
  ranged weapon's row (Shift-click drops it). Cap ½ skill **or specialisation**; ranged only, never melee.
  - Ends on: any other charge (`SR3EActionLedger.charge`; not an out-of-phase roll in a fight), putting a weapon
    away, the shot that uses it, the fight ending. The GM's own tracker buttons leave it alone.
  - Past its first phase, any dice pool spent loses it (`preUpdateActor` in sr3e.js); the shot dialog drops the
    bonus when Combat Pool is added, with a "keep it anyway" tick. Karma Pool is not a dice pool.
  - Points typed on the dialog beyond those held are charged as Take Aim actions with the shot.
- **Hands** (TODO 49, SR3 p.112): `system.hands` (0-2, blank = `Hands.defaultHands(type, category)`; packs
  store it via `tools/fill-weapon-hands.mjs`), `system.extraHands` on actors. In hand = ready.
  ⚠ **SR3 p.112 is a class whitelist** — only pistol/SMG classes dual-wield (`DUAL_WIELD_CATEGORIES`).
  `guessGearModifiers` guesses `secondFirearm` (+2) and withdraws smartlink/goggles/laser (*"negates"*).
- **Two weapons, the optional rules** (TODO 375, *CC pp.94-96*; only with the `cc` book on) — `data/two-weapon.mjs`:
  - **Ambidexterity** (`system.ambidexterity`, 0-8, the GM's box beside extra hands): each 2 points remove 1 from the two
    guns' +2s, **alternating** first/second (the maintainer's split; the book's example is 6 → +0, +1). 6+ needs no
    Off-Hand skill in melee. ⚠ CC p.94's GM off-hand penalty (+1 to +4) is not modelled (situational box).
  - **Two guns** (CC p.94): same action type only (`Hands.pairModes`), so FA pairs with FA as **one Complex** (the maintainer;
    the book gives no cost), and **no magnification at all** shifts the range (`withdrawsMagnification` — scope, cybereyes,
    helmet). No rangefinder TN is modelled, so there is nothing else to withdraw. Walking-fire waste is the first gun's only.
  - **Two-weapon melee** (CC p.96): **attacker only** (the text names the Attack Test; the maintainer). The second weapon is
    picked in the called-shot dialog from those in hand; the table is matched by name (`isPrimaryListed` /
    `isSecondaryListed`, warns only; "no larger than the primary" is the table's call). Dice = primary + half the
    `Off-Hand <skill>` (half its bonus dice); without it **half Quickness replaces that half only**, +4 TN (not stacked on a
    defaulting primary), no Combat Pool. Else Combat Pool is capped at the primary skill's rating. Damage and Reach are
    the primary's. **Off-hand dice or the SR3 p.121 matched-blade Power, never both** (the maintainer).
  - ⚠ The four Off-Hand skills (CC p.105) contain their base skill's name: every weapon-skill lookup must skip
    `TwoWeapon.isOffHandSkill`.
  - *Quick Draw Holster* (CC p.33) is just a proper holster — the Quick Draw dialog's existing tick.
- **Accessories and the gyro** (TODO 18, SR3 p.113, p.282):
  - `smartgun`/`laserSight` on firearms (nullable; blank reads `accessories`), via `WeaponAccessories.flag`;
    packs store them (`tools/fill-weapon-accessories.mjs`). ⚠ Read per item — a designator or laser weapon is not a laser sight.
  - Worn *Gyro Mount* gear: `SR3EActor.gyroMount` / `gyroRating`.
  - ⚠ **Full rating on EACH of recoil and movement** (the maintainer's ruling, CC p.34). `gyroOnRecoil`
    in `rollWeapon`; the rating goes to the GM window as `gyroLeft`, where `gyroOffset` takes it off the
    ticked movement rows. Mutant `gyro-shared-allowance` guards against SR3 p.113's shared allowance.
  - ⚠ **Which gyro** (TODO 368): `SR3EActor.gyroFor(actor, weapon)` → `Gyro.pick` (`scripts/data/gyro.mjs`): the worn harness **or** an installed
    **Cyberarm Gyromount** (M&M p.36: rating 3, built into a cyberarm — loose counts for nothing — any weapon up to an LMG, so MMG/HMG/MinG/ACan/MisLn
    are not held), **the higher, never the sum** (warned). The cyberarm gives the same full rating to recoil and to movement (the ruling above,
    "works like a standard gyromount") but none of the harness's costs. The SR3 harness text is on **SR3 p.280**; the prices on p.282.
  - Costs: +1/+1 armour in `armorRatings`, +4 melee TN (`gyroMeleeTN`), half Combat Pool
    (`derived.combatPoolBeforeGyro` keeps the full figure).

### GM tools — Rollable Tables sidebar
Chase Scene, Driving Test, Session Rewards, 🍀 Refresh Karma Pools, Chunky Salsa, Barrier Damage, Falling Damage,
Escape Artist live on the Rollable Tables tab (`renderRollTableDirectory`). Chase and Driving Test are for all; the
rest GM-only. **Barrier Damage** (SR3 p.119, p.124-125) — rules in `scripts/data/barrier.mjs` (`Barrier`): six attack
kinds with their multiplier (blast, firearm/ranged, melee, combat spell ×2; Demolitions, elemental ×1). ⚠ Melee is ×2
for every weapon — SR3 p.124-125's blunt-normal / edged-double split is *Firing Through*, not breaking a barrier (the
maintainer, 2026-10-25). A door kind (regular / security ×2 material) puts **opens / holds** on the card: regular at
half its undamaged rating, security at 0. Power past the adjusted rating but short of one increment loses 1 BR, not 0.
Only a blast carries Power on past a fallen barrier. Driving Test from there (`SR3EVehicleSheet.promptVehicleDrivingTest` → `runDrivingTest`)
asks for vehicle + driver.

⚠ **Multi-actor lists start UNTICKED** (TODO 96) — Session Rewards (with **All**) and Chunky Salsa,
except Chunky Salsa opened by the grenade flow with `opts.actorIds` (the actors the blast caught).

**🎲 Success Test** (TODO 73): character sheet, any pool vs any TN, via `_promptRollOptions`' `custom`
mode and `rollPool`, never `Roll.create`.

### Driving Test  · *SR3 p.134* — `runDrivingTest`
Base TN = vehicle **Handling**; TN dropdowns: unfamiliar +1, stress, size +2/+3, weather +2/+4, terrain
−1/0/+1/+3, combat +2, datajack −1, **VCR −VCR Rating**. ⚠ **Not ×2** (SR3 p.134, worked SR3 p.135); the ×2
belongs to the vehicle-combat tables (SR3 pp.141-146).
Pool (auto, editable): Vehicle Skill **+ Autonav (out of combat only)**; a jacked-in rigger ("Using VCR")
adds Control Pool dice **instead of** Autonav — `min(Control Pool, Vehicle Skill)`. Recomputed live. No skill → Default dialog.

**Control Pool — SR3 p.44** (TODO 167, `scripts/data/rigging.mjs`, `derived.controlPool`): **Reaction (unaugmented)
+ 2 × VCR**, **0 without a VCR**; one test takes at most its skill dice. ⚠ **The pool is not the skill** — the
skill is the per-test cap (SR3 p.44, p.134, p.147); unrigged drivers get none (SR3 p.141). "Adapted for rigger control"
(SR3 p.306) is a vehicle tick (TODO 231).
1 success = manoeuvre succeeds; 0 → GM calls a Crash Test.

**Vehicle damage** is ten boxes whatever the Body (SR3 p.145, p.149): Light 1, Moderate 3, Serious 6, Destroyed 10 — `data/vehicle-damage.mjs`, the only place it is decided. There is no "disabled" step in the book. A vehicle's `roundsFiredThisPhase` clears with its driver's combat phase (`SR3ECombat._resetRecoil`).

**💥 Crash** (TODO 74) — `SR3EVehicleSheet.runCrash(vehicle)`, from the Stats tab, the Vehicle Tools HUD
menu, and a 💥 on a failed Driving Test (`crashOnFailVehicleId`). Speed asked in km/h, converted by
`SR3EActor.crashDamageFromKmh` (÷ 1.2 → m/turn). The Crash Test **is** `runDrivingTest` in crash mode
(SR3 p.147), using the **Crash Test Modifiers Table** (SR3 p.148): vehicle damage, terrain −1/0/+2/+4, speed vs
driver Reaction (`SR3EActor.crashSpeedModifier`), no VCR row; a rigger adds Control Pool dice (up to the
skill). ⚠ One damage builder, `_buildCrashDamageHtml` (GM's Power/Level as ctx overrides).
Occupants come from **`VehicleData.passengerActorIds`** (the Chase Scene seeds from it). **Occupants**
(SR3 p.147, crash and ramming) resist the Power the vehicle faced at the level it *actually took* — nobody
rolls if it took none — after asking for **impact armour** (−Power; prefilled from `armorRatings`) and a
**seat belt** (−1 level): `SR3EActor.collisionPassengerDamage`, pinned to the book's cops, 15S → **12M at TN 12**.

### Chase quarry & auto-distance  (`SR3EVehicleChase.js`)
Exactly one participant is the **Quarry** (checkbox; its distance is 0, box faded). Other distances are
relative: **positive = behind, negative = ahead**. `speed` is metres/Combat Turn (km/h ÷ 1.2); on
`_nextTurn` each pursuer gets `newDist = oldDist − (pursuerSpeed − quarrySpeed)` and the card reports
closing/opening. No quarry → the card says distances weren't updated. State is in-memory (`isQuarry`).

**🏁 Range-band strip (TODO 358)** — display only, above the participants in the chase window (`_buildStrip`, `_refreshStrip`; pure
layout in `scripts/data/chase-strip.mjs`). SR3 has **no named range bands**: the GM sets starting distances in metres (SR3 p.140, Vehicle
Combat step 1) and recalculates them from the new speeds each turn (SR3 p.140 step 7; the worked turn on SR3 p.142 closes 31 m on 300 m); Rigger 3 Revised adds
no chase range rules. So the strip shows one lane per vehicle (token picture, metres behind/ahead of the quarry, closing/opening, damage bar), marks
the **ramming reach** (distance LESS than the vehicle's Acceleration Rating, SR3 p.142) and puts 👑 on the front-most vehicle (none when two share
the front). No quarry → nothing is relative, no strip layout. It reads the tracker's state and writes nothing.

### 💥 Collision — a person, a vehicle or a barrier  · *SR3 p.142-148* — TODO 189
`SR3ECollision.open` (`scripts/SR3ECollision.js`) from the vehicle sheet, the Vehicle Tools HUD menu, the Chase
Scene (💥 Collision; its Ramming dialog also takes a **pedestrian** target) and the 💥 Crash tool (🧍 Hit a
pedestrian…). Rules: `scripts/data/collisions.mjs` (pure) — **`SR3EActor.crashDamage` stays the one Impact Damage
Levels Table** and is handed in as `table`; `ramCollision` delegates to it.
- **Pedestrian (SR3 p.148):** Power = speed ÷ 10 (rounded up); the pedestrian takes the table's level **one stage higher**
  (past Destroyed: Power **+ half, rounded down**); the vehicle one stage **lower** (1-20 m/turn → none). Worked: 60 m/turn → 6S.
  The pedestrian resists with the ordinary `.sr-soak-btn` card (`useImpact`, Combat Pool allowed). **Knockdown is offered** after the resistance (`Collisions.pedestrianSoakFlags`): the core rule, *SR3 p.124* ("Characters struck in ranged or melee combat may be knocked back or possibly down by the blow… Against ranged attacks, the target is equal to one-half the Power of the attack, rounding down"), applied to the collision's Power — the book gives none specific to collisions (ruled 2026-10-17, TODO 189). It is the shared `.sr-knockdown-btn`, so it is a ⏳ step.
- **Vehicle (SR3 p.143, p.147):** speed difference ÷ 10 up; level from the table. A **ram** reduces only the rammer's Power
  (Body × successes, floor 2); an **accident** reduces nobody's (maintainer, 2026-10-17); the card is the existing
  Ramming card (`_buildRamDamageHtml`, `ctx.accident`). A pedestrian ram gives the vehicle **no** reduction either.
- **Barrier (SR3 p.148):** speed ≤ BR × 20 → it stops (the existing crash card); above → it collapses, the car loses
  BR × 20, Power = BR, level read off the **loss**. Occupants (`collisionPassengerDamage({ breakthrough })`): belted
  → nothing, unbelted → one level lower. The Barrier Damage tool is offered (`.sr-collision-barrier-btn`), never run.
- **Accident = Braking Test first (SR3 p.142):** `Collisions.braking` (speed − Acceleration × successes; more than
  Acceleration × 4 → Crash Test). It is a `rollPool` `followUp` (`FOLLOW_UPS.collisionBraking`) that posts a card with
  an editable speed; the **GM's** `.sr-collision-resolve-btn` (a ⏳ step the GM owes) posts the collision. No
  stopping-distance rule is invented.
- ⚠ **The pedestrian dodge is a HOUSE RULE** (the book has none) and the card says so: an optional Dodge Test against
  the Ramming Test's successes, or against an assumed 1 hit for an accident (`Collisions.dodgeToBeat`, GM-editable);
  the GM unticks the box to skip it. It rides the ordinary `.sr-dodge-declare-btn` flow, so a tie goes to the vehicle.
- A vehicle that takes damage is offered a **Crash Test** (`offerCrash`, SR3 p.143/p.147) on its soak result.

### Off-road · *SR3 p.130-131* — TODO 227 (`scripts/data/off-road.mjs`)
Off-road is anything unpaved: the second Handling rating applies and a ground vehicle's Speed Rating halves (rounded
down; the book gives no rounding) unless it has off-road suspension. Saved on the vehicle (`system.offRoad`,
`system.offRoadSpeed` '' auto from the installed mod / 'full' / 'halved'); set on the Stats tab, in the Driving, Crash
and Collision dialogs, or per participant in the Chase Scene. Car, motorcycle, military and drone only (maintainer,
2026-12-09). Terrain never ticks it — Restricted / Tight only hints. A typed current speed is never halved.
⚠ Read Handling and the Speed Rating through `OffRoad`, not `vehicleStat`.

### Movement, position and perception  · *SR3 p.106-108, p.172* — TODO 373
`data/movement.mjs`: walk = Quickness, run = ×3 (dwarf ×2), per pass rounded up. `system.movementMode` ticks the GM
window's movement rows and clears each Combat Turn. Stand up / Go prone (sheet, token HUD) charges a Simple Action;
a wounded character standing up rolls Willpower (2) and is offered the clear. `data/astral-perception.mjs`: shifting
to or from `dual` charges Simple; perceiving is +2 on weapon, driving and non-magic skill tests, never spells, none
with `system.dualNatured`.

#### The walk/run ruler  · *SR3 p.108, p.132* — TODO 429
The maintainer's model: movement is **declared once per Combat Turn** (`system.movementMode`, cleared by `_endOfTurnReset`)
and its distance is a **budget for the whole round**, shared across a token's activations; running still modifies every
test in every pass (`Movement.testMod`). `data/move-budget.mjs` is the arithmetic (`rates`, `band`, `colour`, `remaining`,
`offer`, `needsPrompt`); `SR3EMoveRuler.js` is the Foundry side:
- **Ruler**: `SR3ETokenRuler` (`CONFIG.Token.rulerClass`, a `TokenRuler` subclass) colours segments, grid squares and
  waypoint dots by `waypoint.measurement.distance` — already cumulative **including the token's movement history**.
  **green** ≤ walking rate (Quickness), **yellow** ≤ running rate (Quickness x the race's modifier), **red** beyond. The label
  gains "walk n · run n". A vehicle token: green ≤ Speed, yellow ≤ 1.5 x Speed (p.132), red beyond; no declaration.
- ⚠ **History is the budget.** Core clears every token's history at each combatant's turn start
  (`_clearMovementHistoryOnStartTurn`); `SR3ECombat` overrides it to keep it while the setting is on and clears it in
  `_endOfTurnReset` with the rest of the Combat Turn upkeep.
- **Offers, never forced**: after a move (`moveToken`, the mover's own client) a declared walker past the walking rate is
  offered running; nothing-declared/stationary movers are offered a declaration; the first activation of a Combat Turn
  prompts the token's `deciderFor` user (Skip is final for the turn). ⚠ "Already asked" is the **combatant flag `moveAsked`**
  (`{round, keys}`, `MoveBudget.asked/mark`), so a reload does not ask again; `_endOfTurnReset` clears it. Declare also from a
  **combat tracker row** select and a **Token HUD** button, both guarded against double insertion, owners only.
- ⚠ **Distances are scene units**: `waypoint.measurement.distance` and `movement.history.distance` are converted to **metres**
  with `MoveBudget.toMetres(d, canvas.scene.grid.units)` (ft, yd, km, mi, cm, in, m) before meeting a rate; unknown unit text
  counts one unit as a metre. The label shows metres.
- **Never blocks a move** (no `preMoveToken`). GM world setting `moveRuler` (default on) turns it all off.
- Not modelled: a Sprint's phase Quickness boost, off-road halving of a vehicle's Speed, the per-pass share (p.108: "divided
  evenly between Initiative Passes") — the whole-round total is the maintainer's design.

#### Movement on every test, Athletics (Running), Interception  · *SR3 p.108* — TODO 390
SR3 p.108: walking is **+1** (+2 on rough ground), running **+4** (+6 on difficult ground) *"to any tests attempted while
running"*. The melee table (SR3 p.123) prints no movement row, so this general rule is what applies there. `Movement.testMod`
is the one figure; every flow reads the **declared** `system.movementMode`, **pre-applied and editable, never forced**:
- **Melee window**: a `movement` row — a mode select per fighter (preselected from each one's declaration) and one *rough
  ground* tick; `sumMeleeModifiers` takes `moveAtk` / `moveDef` / `moveRough` and each fighter's own TN moves (`Movement.meleeDeltas`).
  With no window the flow applies the declaration itself and the card says so (`autoMoveNote`).
- **Spellcasting**: the GM window already ticks the caster's rows; a cast the window did not adjudicate (touch, personal, window
  skipped) takes `Movement.declared` itself. ⚠ Never both — `_windowAdjudicated` guards the double count.
- **Sheet rolls**: the skill and attribute dialogs start their TN with the declared movement.
- ⚠ Dodge Tests are not given the modifier (the ranged target-running +2 is the book's figure for a moving target; the melee
  defender's own row covers a moving defender). Open ruling, in the TODO 390 report.
- **Athletics (Running)** (🏃 Sprint, Complex / Use Skill): each success against TN 4 adds 1 Quickness for that Combat Phase;
  `Movement.sprint` states the new walk/run and per-pass figures on a card. **Stated, never written** (defaulting: Body, +4).
- **Interception** (🛑 Intercept): `rollMeleeAttack(actor, weapon, { intercept: true })` — a **free** melee attack (no action
  charged, no called shot) at TN 4, the ready weapon else Unarmed; Full Defense for the passer is **offered** in a confirm.
  The card carries the *damage stops the move* line; nothing moves a token.

### The rigger's Control Pool  · *SR3 p.44, p.149* — TODO 373
Spent like Combat Pool (`controlPoolSpent`, `spendControlPool`), refreshed each Combat Turn (a chase turn outside a
combat). Gunnery, Driving/Crash Tests, chase Driver Points, ram soaks, vehicle soaks and the vehicle's dodge all
spend it. A dodge needs `controlMode: 'vcr'` and a driver (`SR3EActor.vehicleRigger`): TN = Handling with Driving
and Dodge modifiers (`Rigging.vehicleDodge`), dice capped at the Driving Skill; the rigger decides and rolls.
