---
paths:
  - "scripts/data/gunsmithing.mjs"
  - "tests/gunsmithing.test.mjs"
  - "tests/gunsmithing-play.test.mjs"
  - "scripts/SR3ECombatModifiers.js"
  - "scripts/data/shotgun.mjs"
  - "scripts/data/ammo-stock.mjs"
  - "scripts/data/phase-targets.mjs"
  - "scripts/data/blast.mjs"
  - "scripts/data/blast-batch.mjs"
  - "tests/blast-batch.test.mjs"
  - "tests/net-staging.test.mjs"
  - "tests/flechette-weapons.test.mjs"
  - "tests/grenade-skill.test.mjs"
  - "tests/vehicle-targets.test.mjs"
  - "scripts/data/weapon-accessories.mjs"
  - "tests/combat-modifiers.test.mjs"
  - "tests/dodge-resolution.test.mjs"
  - "tests/shotgun.test.mjs"
  - "tests/fire-modes.test.mjs"
  - "scripts/data/vehicle-weapon-recoil.mjs"
  - "tests/vehicle-weapon-recoil.test.mjs"
  - "tests/ammo-stock.test.mjs"
  - "tests/armor-layering.test.mjs"
  - "tests/implant-armor.test.mjs"
  - "tests/phase-targets.test.mjs"
  - "tests/targeting.test.mjs"
  - "tests/vision.test.mjs"
  - "tests/aoe-throw-tn.test.mjs"
  - "tests/attack-negotiate.test.mjs"
  - "tests/soak-payload.test.mjs"
  - "tests/tables.test.mjs"
  - "tests/e2e/ranged.spec.mjs"
---
# Ranged combat, firearms, ammunition, range, grenades

### Ranged combat flow  · *SR3 p.109-114*
1. Attacker clicks a weapon; target dialog (single actor).
2. (Firearms) loaded ammo type read from the weapon — no per-shot picker. Explosive/EX/Gel mods applied now.
3. (Firearms) fire-mode dialog: SS/SA/BF/FA, recoil preview, editable compensation.
4. Roll options: damage code, editable **range** dropdown (auto-measured), TN breakdown (recoil, wound,
   multi-target, tracer note). **TN is read-only whenever a GM window will open** (`gmApprovesTN`).
5. **GM's TN window** (`_promptGMAttackWindow`): SR3 p.112 checkboxes summed live into an editable TN (shown
   clamped at 2). Rows grouped Target / Attacker / Conditions / Gear via each `SR3E_RANGED_MODIFIERS`
   entry's `group`, consumed by `mvpModifierGroups()`. Gear rows are the system's **guesses**
   (`guessGearModifiers`), captioned as such. Empty groups dropped; ⚠ unknown/missing `group` falls into a
   trailing **Other** bucket, never vanishes (`tests/combat-modifiers.test.mjs`).
   - **GM situational modifier** (Conditions): a signed number. ⚠ `value: true`, so `sumModifiers` reads it
     **before** its falsy guard (it may be negative or 0). Number only; cards carry static wording.
     ⚠ Melee's version carries a **side** (`atk`/`def`/`both`); unknown side → attacker.
   - **Visibility** (SR3 p.112): **two dropdowns** — condition × vision in use — via
     `visibilityModifier(condition, visionKey)`. Two axes, five valid states. ⚠ The slash reads
     **cybernetic first, natural second** (SR3 p.111): cyber vision is the worse. Low-Light ≠ Thermographic.
     ⚠ The `visibility` row is `mod: null, value: true` — **0 is a real answer** (thermo in Mist).
   - **Vision pre-selected** (TODO 36): `bestVisionKey(detectVision(attacker), condition)`; follows the
     condition until the GM touches the dropdown (programmatic `.value =` fires no `change`). Melee has one
     vision dropdown **per fighter** (`visibilityVisionAtk`/`Def`, fallback `visibilityVision`).
   - **The map decides first** (TODO 325): `ctx.sight` (`SR3ESenses.attackSight` — each token's `sight.visionMode`, the light
     on the target's square) → `preVisionKey(v, cond, mode)`: the token's mode wins (natural column if the character has a
     natural source, else cyber; ultrasound/astral → Normal + a GM's-call note); no token → `bestVisionKey`. The condition
     starts at `lightCondition` (dark → Full Darkness, dim → Partial Light; nothing on a scene with token vision off), or the worse of it and smoke (`preCondition`).
   - **👁 Vision reminder** (TODO 99, `detectVision`/`visionReminder` in `SR3ECombatModifiers.js`).
     ⚠ Replaced eyes lose racial vision (SR3 p.299) — only an actual replacement item or **Cat's Eyes** counts.
     ⚠ **Cat's Eyes are NATURAL** (M&M p.64). ⚠ Thermosense Organs are not vision (M&M p.75).
     ⚠ **Goggles and helmets are CYBERNETIC/ELECTRONIC** (the maintainer, 2026-10-27): vision a worn armour item or
     carried gear passes up through its installed mods (`ItemMods.actorTotals`, TODO 276) lands in `cyber`.
6. Attacker allocates Combat Pool — that dialog is the 🎲 Roll trigger. Attack rolls (interactive).
7. On the final wave the **defender declares a defence knowing the attack's successes**; dodge TN 4.
8. Dodge result via `SR3EActor.dodgeOutcome` (below). A failed dodge's successes join the target's total.
9. Soak card: editable Body pool, TN (Power − armour), armour type dropdown (ballistic; impact for melee).
   APDS/Flechette applied from the carried `ammoType` (editable, gold note).
10. Soak roll: the attacker's successes against the target's total (soak + carried dodge), 2 per level either way
    from the **base** code (`netStagedDamage`, SR3 p.113); below L = fully soaked. **The GM applies damage manually.**

#### ⚠ The defender declares AFTER the attack roll — RAW (SR3 p.113 steps 3-5)
The book's order: attacker's Success Test → *then* the target decides to dodge (Liam/Snot example). The
choice is dodge-vs-soak: pool spent dodging is gone from the soak. **Never prompt the defender before the roll.**
- `sr3e.attack.negotiate` handles **only** the GM's TN window and writes nothing. No negotiate/commit
  two-phase, no pending registry.
- `SR3EActor.handleDodgeDeclare` (`.sr-dodge-declare-btn`): relays `sr3e.dodge.declare` to the defender's
  decider with `attackSuccesses`, spends pool through the GM, rolls the dodge — or goes to the soak card on 0.
- Full Defense is read (`_fullDefenseDice`) but only consumed there.

#### ⚠ Resolving the Dodge Test  · *SR3 p.113*
> "If the number of successes obtained on the Dodge Test are **more than** the Attacker achieved … the attack
> is completely dodged … **Even if you don't dodge completely, the successes still count and are added to the
> Damage Resistance Successes**."
1. **A tie is a HIT** (strict *more than* / *exceeds*).
2. **A failed dodge's successes carry** into the soak (`carriedSuccesses` on the payload; the soak card shows
   the parts, `5 hits (3 soak + 2 dodge)`).
3. **The damage stages by the NET of the two totals** (SR3 p.113, TODO 165): *"one Damage Level for every two
   successes the attacker rolls over the target's total"*, and down for the target's surplus; equal = base.
   `SR3EActor.netStagedDamage(base, attack, target)`; the soak payload carries `net: { attackHits, basePower,
   baseLevel }` (ranged, grenade, vehicle, elemental spell — **not melee**, which nets on SR3 p.122 then soaks).
   ⚠ Never stage up and down separately (floor(A/2) − floor(D/2) is wrong). The attack card's staged code is only
   an "if unresisted" preview. Worked: 3 hits on 9M, dodge 2 (hits, carried), Body 3 → 5 vs 3 → **9L**.
Both in `SR3EActor.dodgeOutcome(dodgeHits, attackHits)` → `{cleanMiss, carried}`
(`tests/dodge-resolution.test.mjs`, including the tie — never relax to `>=`).

#### The Dodge Test target number  · *SR3 p.113*
`SR3EActor.dodgeTN({ burstRounds, shotgunSpread, woundMod })` (+ `dodgeTNParts()` for the shown breakdown):
base **4**, **+1 per 3 rounds** (BF/FA), **+1 per shotgun spread**, **+ the defender's wound modifier**
(worked in the book). The dodge path bypasses `rollPool`, so it adds the wound itself.
- ⚠ **`woundMod` is NEGATIVE and is SUBTRACTED** (mutant covers adding it).
- ⚠ **Burst rounds = rounds aimed at THIS target**, not `roundsExpended` (walking waste excluded).
The declaration dialog shows the TN and breakdown.

#### Armour on the soak
- **Worn + implant** — `SR3EActor.armorRatings(actor)`, the one answer for soak, Falling Damage and the
  Body+armour picker (TODO 75). Implant armour (`SR3EActor.implantArmor`) is **cumulative**: Bone Lacing
  (SR3 p.300), Ceramic/Kevlar lacing (M&M p.27), Dermal Sheath (M&M p.28), Orthoskin (M&M p.68).
  ⚠ Read from the item's **`mods`** (`+1IMP`, `+1BAL`); nullable `bonusImpact`/`bonusBallistic` override
  (`null` = from mods, a number incl. 0 wins). ⚠ `IMP`/`BAL` are deliberately not in `SRCG_BONUSES`.
  ⚠ Plastic Bone Lacing gives **no** armour (SR3 p.303 table). ⚠ Encumbrance reads worn armour only.
- **Layering — SR3 p.285** (TODO 112). Worn = item `worn` flag (`SR3EActor.wornArmorItems`; legacy
  `system.equippedArmor` still counts; stored items never). `SR3EActor.layeredArmor`: **best piece + half the
  next** per type, a third body piece adds nothing; **helmets and shields add in full**
  (`SR3E.armorAccessories`).
  ⚠ **Armour costs Combat Pool dice, not Quickness**: −1 die per 2 full points over Quickness, off the
  full ratings, **rounded up** (Twitch, 3 over, loses 2). Never lower Quickness itself.
  **Outfits** (CC pp.45-46, 0.10.0): pieces of one (c) line are FIRST added and rounded down into one piece (`ArmorOutfits.combine`,
  `scripts/data/armor-outfits.mjs`; `system.outfit`, else the name), then layered with the rest. Ratings may be fractions; totals never are.
  **Layering** (2+ body pieces) adds +(worn Ballistic − Quickness) TN to Quickness tests and linked skills
  (`derived.armorQuicknessTN`); coat + helmet is not layering. Movement reduction not modelled.
- **Armour with mods** (TODO 276, `scripts/data/armor-mods.mjs`; the maintainer's rulings 2026-10-27). Every armour reader
  goes through `ArmorMods`: `ratings` (gel packs on unarmoured clothing → 1/1), `poolRatings` (gel → 50% higher, round down,
  **Combat Pool only** — `layeredArmor` reads `poolBallistic`/`poolImpact`), `concealability`/`weight`/`cost`/`availability`.
  **Hardened** (`system.hardened`, CC p.51 military armour, or gel packs): the soak card ANNOUNCES "Deflected (hardened)" when
  the Power before any burst bonus (`hardenedPower`, now carried for people too) ≤ the worn hardened rating, half vs APDS / AV —
  the same `VehicleArmor.deflects`; nothing applied. Gel packs +2 Knockdown TN. The mods' Power reductions (fire, cold,
  electricity, contact chemicals, CC pp.52-53) are a note for the GM on every soak card. Warnings, never refusals: caps (one ≤
  max(B,I), all ≤ B+I; clothing 2/2; gel outside), hosts off CC p.52's list, gel restrictions, nothing layers with hardened.

### Firearms — fire modes, recoil  · *SR3 pp.111, 115-116*
**Fire modes** (`SR3EItem._promptFireMode`, weapon `mode` e.g. "SA/BF/FA"):
- SS: no recoil accumulation; warns if already fired this phase.
- SA: +1 round to the phase counter; cumulative recoil.
- BF: Power +3, level +1; recoil +3/+6/+9 per burst.
- FA: 3–10 rounds; Power +rounds, level +⌊rounds/3⌋.

**Recoil** (`SR3EItem.recoilTN`, pure) = `max(0, (roundsBefore + ownRounds) − totalComp) × mult`.
- ⚠ **BF and FA count their OWN rounds; SS/SA don't** (SR3 p.115) — theirs penalise the next shot.
- ⚠ **Comp comes off BEFORE the multiplier** — MMG, 10 rounds, 6 comp = (10−6)×2 = **+8**.
  All three worked examples in `tests/fire-modes.test.mjs`.
- `totalComp = actor.system.recoilCompensation + weapon RC` (both editable in the fire dialog,
  persisted; actor comp on the Cyber tab). Weapon RC = `IntegralRC.totalComp`: the gun's own figure (plain or
  bracketed) **plus its installed mods' `rc`** (TODO 276). ⚠ A typed total is stored back through `IntegralRC.baseFor`
  — without the mods' part — or a gas vent would be baked into the base and count twice. Heavy weapons (LMG/MMG/HMG/MinG) double; shotguns double in
  **BF only** (SR3 p.111). `roundsFiredThisPhase` resets each phase (`SR3EActor.resetRecoil`).

**Short bursts** (`SR3EItem.resolveBurst`, SR3 p.115): 3+ rounds normal; **2 rounds = +2 Power, level
unchanged, +2 recoil**; **1 round = single-shot mode**. Only with `trackAmmo`; `rollWeapon` recomputes recoil
after checking the clip.

**Per-phase caps** (`SR3EItem.phaseFireWarning`): SS 1 · SA 2 · BF 2 bursts · FA 10 rounds. A proxy from
`roundsFiredThisPhase`; warns, never blocks.

**Walking fire** (`SR3EItem.roundsExpended`, SR3 p.116), FA only: 1 round wasted per metre between targets,
smartguns none (`SR3EItem.walkingWaste`; the dialog's Smartgun tick is pre-set from `smartgun`).
`roundsExpended = rounds + roundsWasted` feeds the phase cap, recoil and magazine. ⚠ **Not damage** —
`fireModeDamage` uses `rounds`. ⚠ Each burst ≥ 3, so three targets a metre apart = 11 rounds (illegal without a smartgun).

**Multiple targets** (`SR3EItem.multiTargetTN`, SR3 p.111): **+2 per additional target that Combat Phase, in
EVERY fire mode** — ⚠ not a full-auto rule (only the example is FA). Counts targets, not shots. The dialog
prefills the ordinal and walking metres from `system.targetsThisPhase` (TODO 56.2, `phase-targets.mjs`,
keyed `round|turn`; `resetRecoil` writes the full empty record, never `{}` — ObjectField updates merge;
snapshotted for ↺). ⚠ `multiTarget` has no `mvp` flag, so only the fire dialog supplies it.

### Shotgun shot, choke and spread  · *SR3 p.117* — TODO 57
`scripts/data/shotgun.mjs`. Ammo type `shot`: flechette rules on the gun's code, shotguns only. Choke 2-10
set in the fire dialog, remembered as `system.choke` (blank = 5). Width `ceil(d / choke)` (≥ 1); each
**spread** (width − 1) is −1 Power, −1 attacker TN, +1 Dodge TN; Power 0 = ineffective. No distance →
the typed spreads stand in.

```
SR3 p.117 — SHOTGUN SPREAD EXAMPLE, choke 3  (each # row is 1 m of width; it widens ½ m each side)

              0 m        3 m        6 m        9 m
               |          |          |##########|
               |          |##########|##########|
   [gun] >=====|##########|##########|##########|
               |          |##########|##########|
               |          |          |##########|

   width           1 m        2 m        3 m
   spreads          0          1          2
   Power            —         −1         −2
   attacker TN      —         −1         −2      ← easier to hit…
   target Dodge TN  —         +1         +2      ← …and harder to dodge, but less damage
```
- ⚠ The Dodge modifier counts **spreads, not width** — SR3 p.113's "per meter of spread" is the maintainer's to confirm.
- Smartlink is worth **−1** with shot (`smartlinkShot`); nothing from goggles or laser sights.
- Not modelled (stated on the card): the cone as a template (everyone inside is a target), +1 Damage
  Resistance die per other target in front.

### Ammunition  · *SR3 p.280, p.116*
- **Stockpile**: ammo items are a reservoir (`ammoType`, `loadMechanism`, count). Type rules live in
  `SR3E.ammoTypes`, not on the item.
- **Ammo Reloading Table** (TODO 114), all in `scripts/data/ammo-stock.mjs` (`AmmoStock`, on `game.sr3e`):

  | Mechanism | Stock | Reloading | Takes |
  |---|---|---|---|
  | clip `c`, drum `d`, cylinder `cy`, belt `belt` | **either** — the item's `countedIn` | a **reload** is swapped; **the old one's rounds are lost** | clip: 2 Simple; speed loader, belt: 1 Complex |
  | | | or **loose rounds** by hand, topping up | 1 Complex per (Quickness) rounds — **(Quickness × 2) into a belt** (TODO 173) |
  | internal magazine `m`, break action `b`, `sb`, `internal`, arrow, bolt | **rounds** only | topped up | 1 Complex per (Quickness) rounds; **2** for break action |

  `reloads` of `roundsPerReload` each (0 = fills the gun). ⚠ **A reload is used up whole.** ⚠ **Round by
  round never loses a round** — a different type loaded by hand unloads the old rounds back to loose stock
  or a new *"… rounds (unloaded)"* item (`SR3EItem._returnRounds`). ⚠ Action cost shown, never enforced.
  ⚠ Never from storage. ⏏ **Unload** (`SR3EItem.unload`, TODO 134) empties a firearm into loose stock the same
  way (Remove Clip, one Simple, for `c`/`d` — `AmmoStock.unloadActions`); returned rounds never go into an item
  whose NAME is a reload still counted in rounds (TODO 133). The sheet's Load cell reads `AmmoStock.loadLabel`:
  **loose rounds show `loose`**, never their default `c`. ⚠ The importer reads `N-Rnd Clip (Type)` as reloads fitted to the character's gun
  (`mechanismFor`).
- **Stacks and storage** (TODO 113): moving a stack >1 asks how many; splits and merges into an identical
  stack (`SR3EActor.stackKey`, strict). Pure rule `SR3EActor.planStackMove`.
- **Magazine**: `loadedAmmoType` + `loadedRounds`; size parsed from capacity (`15(c)` → 15). ↻ Reload
  (`SR3EItem.reload`) prompts compatible stock (`AmmoStock.fits`: ⚠ **loose rounds fit any firearm OF THEIR
  CLASS** — SR3 p.279, TODO 173: `system.gunClass` on ammunition is a Weapon Range Table category
  (`AmmoStock.gunClass` folds MaPist/MPist → LPist, VHP → HPist, Carb/LCarb → AsRf); **blank = not stated**, fits
  anything, and the first gun to load from it stamps its class; a reload only its mechanism; arrows/bolts only
  their bow/crossbow; a flechette weapon takes nothing else) and applies `AmmoStock.reloadPlan`,
  reporting losses and cost (`reloadActions`). `trackAmmo` off → only sets the type.
- ⚠ **A spare clip belongs to one weapon** · SR3 p.281 (TODO 203, `AmmoStock.weaponFits`): a `c`/`d` stock counted in
  reloads carries `system.forWeapon`, the weapon **model** (its name, so two of a model share). Blank = not assigned:
  fits until loaded, and the first gun to load it (or 🛒 Buy ammo, or `NpcAmmo`) records it (`clipStamp`). Editable as
  *Clip for* on the item; a renamed gun takes its clips (`renamedClips`). Loose rounds, speed loaders and belts are
  not clips. No migration: existing clips are blank. Mutant `spare-clip-fits-any-gun`.
- **🛒 Buy ammo from the gun** (TODO 271, `scripts/data/ammo-shop.mjs`): a button on a firearm's (or nocking bow's)
  sheet opens 🛒 Buy gear with `forWeapon` — the list is only what `reload()` would load (`AmmoStock.fits`,
  `weaponAcceptsAmmoType`, a launcher's mini-grenades) **plus, for shopping, a clip of the gun's magazine size**
  (SR3 p.281: clips are not interchangeable). ⚠ The packs file weapon-specific munitions (Assault Cannon shells, darts,
  mortar rounds, mines, gyrojets…) as classless loose rounds, so `AmmoShop.WEAPON_SPECIFIC` offers them only to a gun
  whose name says it is that weapon. The box bought is **stamped with the gun's class** (`AmmoShop.stamp`, fill
  blanks). Mutants `ammo-shop-*`.
- **Firing** decrements `loadedRounds` when tracking (warns when empty).
- **NPCs start loaded** (TODO 270): with `trackAmmo` on, a character/NPC created as a world actor gets each empty
  firearm filled with regular rounds and 3–6 reloads of its own class (`NpcAmmo.plan`, `createActor` hook). ⚠ An actor
  already carrying ammunition is never touched; launchers are skipped (they load a grenade item).
- **Type rules**: Explosive +1 / EX +2 Power; Gel −2 Power + Stun; Shot (above). APDS halves ballistic. Hollow point (CC p.38, `data/hollow-point.mjs`): +1 Power, +3 in all vs
  the unarmoured, Ballistic + Impact together vs armour; a vehicle's Armor counts once.
  Flechette: unarmoured → level +1; armoured → **`max(Impact × 2, Ballistic)`** (`SR3EActor.flechetteArmor`).
  ⚠ **Double IMPACT only** (SR3 p.116). ⚠ *"Dermal armor negates the Damage Level increase"* —
  `SR3EActor.flechetteRaisesLevel` via `dermalArmorSources`: troll hide, Dermal Plating, Dermal Sheath
  (`SR3E.dermalArmorImplants`). ⚠ Orthoskin is not dermal armour.
  **A weapon or grenade can carry the flechette rules itself** (TODO 156): the `flechette` checkbox on
  firearm/projectile/thrown, or `(f)` after its Damage Code (SR3 p.116). `SR3EItem.flechetteAmmo`: `(f)` →
  `flechette-coded` (level already in the code, armour rule only); a ticked plain code (core AP grenades, SR3 p.119) →
  `flechette`. ⚠ **A flechette weapon takes NO other ammunition** (`SR3EItem.weaponAcceptsAmmoType`, TODO 161).
  ⚠ **Dermal armour drops an `(f)` code one level** (`SR3EActor.flechetteCodedDrop`, TODO 161 — the maintainer,
  2026-09-28): the code carries the increase, dermal armour negates it. **Dermal only** — worn armour alone
  leaves an `(f)` code as it is.
  **AV rounds against non-vehicles use the APDS rules** (CC p.36, `Apds.avActsAsApds`); an AV rocket or grenade blast is marked `areaBlast` and
  left alone (SR3 p.280: an explosion, not a round).
  Anti-Vehicle sets `weaponOpts.avMunition` (bypasses vehicle Power/2; the vehicle's soak card halves its armour
  instead, SR3 p.149). Tracer: FA only, raises Level not Power, TN bonus is a manual note.
- **Shooting a vehicle** — `SR3EItem.vehicleTargetDamage` (SR3 p.149, TODO 168): Power ÷ 2 **round down**, level −1,
  **Light has no effect**. **Sensor-enhanced gunnery** adds ⌊Sensor ÷ 2⌋ **dice** against the target's Signature
  (SR3 p.152) — never a TN reduction.
- **Mechanisms** `SR3E.ammoLoadMechanisms`, parsed by `SR3EItem._parseLoadMechanism`. ⚠ **`b` = BREAK
  ACTION, `m` = INTERNAL magazine** (SR3 p.280); belt feed is `belt`.
- ⚠ **Weight is PER ROUND** (per reload for a clip) — TODO 126.
- **`trackAmmo`** (world setting) gates all counting — **on** for new worlds. ⚠ Pre-0.6 worlds that never set
  it stay **off** via `SR3EMigrations.DEFAULT_CHANGES` (Foundry stores only set values). Any other changed
  setting default goes there too.
- **Bows & crossbows** (`projectile`, `SR3E.nockedAmmoByCategory`, `SR3EItem._usesNockedAmmo`): a magazine
  of 1; bows ↔ `arrow`, crossbows ↔ `bolt` (from the category: `_weaponLoadMechanism`/`_weaponMagazineSize`).
  Reload nocks one; firing spends it. Nocked column + ↻ only with `trackAmmo`. Slings never deplete.
- **Thrown/grenades** (`SR3EItem._isConsumable` → `ThrownWeapons.isConsumed`, `scripts/data/thrown-weapons.mjs`): `quantity` −1 per use
  (`_consumeThrown`) when tracking. ⚠ **A sling is never used up** (TODO 363): the Sling Shot shares the shuriken's `SH` code (it uses
  its range, CC p.13), so the name decides. The same name gives it **Projectile Weapons** (`ThrownWeapons.skillCode`,
  TODO 411); `SH` is only its range bands.
- **Empty = inoperable** (tracking on): `rollWeapon` bails; the roll icon is faded/struck
  (`rollDisabled`, `SR3EActorSheet._weaponOutOfAmmo`); Reload stays active.
- **Vehicle-mounted weapons** keep their own AV checkbox in the 🚗 dialog; no clip/reload.

### Vehicle weapon recoil and the side-firing fixed mount  · *SR3 pp.151, 153, 307* — TODO 282, TODO 308
`rollVehicleWeapon` asks a fire-mode dialog (`SR3EItem._promptVehicleFireMode`) when the weapon recoils; rules in
`scripts/data/vehicle-weapon-recoil.mjs` (`VehicleWeaponRecoil`), a pure twin of `SR3EItem.recoilTN` (a test diffs the two).
- **Same table as a firearm** (SR3 p.153): SA +1 on the second shot, BF +3 per burst, FA +1 per round, heavy weapons 2 × uncompensated.
  BF and FA also stage the damage code (`fireModeDamage`). The rounds go on the vehicle's `roundsFiredThisPhase`.
- **Mount** (SR3 p.151; R3 pp.136-140 for the mount kinds, `VehicleMounts.recoilFor`): a fixed mount or turret halves the recoil, rounded down,
  BEFORE compensation, and cancels the heavy double; a pintle gives RC 2, a ring RC 6.
- **Vehicle gyro-stabilization** (R3 p.142, TODO 368): a rated vehicle mod, **Vehicle Gyro-Stabilization (Vehicle)** (rating 1-12; parts cost 1,000¥ a level,
  Load rating + 24 kg, 15 design points a level, CF 1). `VehicleMods` (`kind: 'gyro'`) adds **+1 Handling per point of the total over Body**, on-road and
  off-road, and warns past Body x 2 and beside a Gunnery Recoil Adjuster (`Gyro.vehicle`, `scripts/data/gyro.mjs`); the recoil half is the weapon's (below).
  The movement half is only for a vehicle on mechanical legs: stated in the fire dialog, never applied.
- **Gunnery Recoil Adjuster** (R3 p.137): each level −1 recoil, **fixed mounts and turrets only**; **vehicle gyro** (R3 p.142)
  likewise, read from a vehicle mod named `…gyro-stabilization…` by its `rating` (the Bike gear is not it). Both at once: warned,
  counted. The dialog's compensation box is editable.
- **No recoil**: lasers (R3 p.88), the water cannon (SR3 p.307), mechanical tentacles; SS-only weapons have nothing to accumulate.
  Heavy = MG types, autocannon, any cannon or naval gun.
- **Side-firing fixed mount** (SR3 p.307, R3 p.136): a fixed mount's `system.arc` on the `vehiclemod` (forward · rear · side,
  picked on the Mods tab). Firing a **side** one posts a card adding the shot's recoil to Handling (**×2 hovercraft, ×3 boat**)
  and **offers** a **Driving Test** at the raised Handling (`.sr-side-drive-btn`, R3 p.136; the decider is the driver's, as it
  rolls) — the Driving Test dialog carries the added recoil and keeps it when the road surface changes. A failed test offers
  the existing 💥 Crash Test (`crashOnFailVehicleId`); nothing is rolled or applied on its own. Turrets, pintles and rings have no arc.
- **Maintainer's rulings, 2026-12-17** (TODO 282, 308): Handling takes the **final** recoil, after compensation; the Driving Test
  button comes first and the Crash Test follows a failure; the wider heavy-weapon list (MG types, autocannon, any cannon) stays;
  a recoil adjuster and a gyro are summed across the vehicle; BF/FA damage staging applies to vehicle weapons; the vehicle gyro is
  read from a mod's name (`…gyro-stabilization…`, not the Bike gear).

### Grenade timing, arming and the optional damage rule  · *SR3 p.118-119, p.282* — TODO 373
`scripts/data/grenade-timing.mjs`. Every thrown or launched grenade (smoke and gas too, not rockets) is **held**: the
throw scatters and marks, and the card carries the GM's **💥 Detonate** button (`.sr-detonate-btn`, a ⏳ step).
Targets are read at detonation (`SR3EActor._resolveBlast`). Set to explode on impact (p.282), or outside a fight:
at once. A launched mini-grenade under 5 m did not arm (no soak cards; GM override), unless the launcher's
`miniSafetyOff`. World setting `optionalGrenadeDamage` (off): half Power, rounded up, against TN 4 stages the
level instead of the throw's successes; scatter still uses the throw.

### Laser sight limits  · *SR3 p.112*
The −1 stays ticked past 50 m or in mist, smoke, fog or rain, with a warning line (`data/laser-sight.mjs`).

### Range  · *SR3 p.111*
Every band and multiplier is pinned in `tests/tables.test.mjs`. Single-target `rollWeapon` path only.
- **Distance**: `SR3EItem._measureDistance(aToken, tToken)` via `canvas.grid.measurePath` (metres).
  Attacker = `actor.getActiveTokens()[0]`; target = the single canvas target, else the chosen actor's first
  token. `SR3EItem._acquireCanvasTarget()` skips the actor dialog, else `_promptTarget`.
- **Bands**: `SR3EItem._getRangeBands(actor)` → `rangeOverride` ("5/15/30/50") → `SR3E.weaponRanges[category]`
  → `SR3E.weaponRangeMultipliers[category]` × effective STR.
- **Classify**: `SR3EItem._rangeBandForDistance` → `{idx,label,tnMod,beyond}`; `SR3E.rangeTN` = `[0,1,2,5]`
  (4/5/6/9). Beyond Extreme warns, still allows.
  ⚠ **GRENADES use `SR3E.grenadeRangeTN` = `[0,1,4,5]`** (SR3 p.119 heads 4/5/8/9; Long is 8).
- Range is **not** pre-baked into `extraTNMod`; it's passed as `rangeInfo` to `_promptWeaponRollOptions`
  as an editable dropdown recomputing the TN live. The TN field is authoritative on confirm.

### Attacking from the canvas
Both paths fire ready weapons via `_sr3eReadyWeapons` (loaded firearms, equipped melee, thrown with
quantity, nocked bows, slings, and damaging spells for Awakened actors):
- **Token HUD** (`renderTokenHUD`): 🎯 on owned tokens → `_sr3eQuickAttack(actor)` → `_sr3eFireWeapon`
  dispatching `rollMelee`/`rollWeapon`/`rollSpell`. Works for all players.
- **Hotbar drag** (`hotbarDrop`, draggable `.weapon-section .item-row`): a "Fire: <weapon>" script macro.
  ⚠ Script macros need script-macro permission (off for base Players).

### AoE / grenade flow — scatter first  · *SR3 p.119*
Requires a scene.
1. **Nominate** — `_placeBlastTemplate`: a **PIXI.Graphics circle** on `canvas.interface` following the
   cursor (left-click detonates, right-click/Esc cancels). Records `aoeCenter` + thrower centre.
   ⚠ No MeasuredTemplate (deprecated in v14, merged into Region).
2. **Roll options** — `_promptWeaponRollOptionsAoE(rawDamage, actor, {throwDistance})`: grenade type
   (Standard/Aero/Launcher), damage code, auto range TN (`SR3E.grenadeTypes[type].rangeMult × STR` or
   `rangeFixed`), Confined Space. No targets here.
3. **Throw** (`rollPool`) carries `aoeCenter / aoeRadius / aoeThrowerCenter / grenadeType / aoeChunky`.
4. **Resolution** (`_postWaveCard`, the `state.isAoE && state.aoeCenter` branch, **before** the
   `successes===0` check — a grenade always detonates): scatter `scatterDice`d6 − `successes × scatterReduction`
   along the throw axis (dir 1 over, 4 short); re-detects every token in range **including the thrower**;
   marker = **Region** (`visibility: ALWAYS`), fallback a local PIXI circle (`game.sr3e._blastMarkers`); 🧹
   Clear removes either. Per-target Power = base − distance × the grenade's own falloff (`system.blast`,
   `scripts/data/blast.mjs`, resisted on **Impact** armour, p.119: Offensive −1/m, Defensive −1/.5 m, SR3 p.119, TODO 150; blank = −1/m), or the Chunky Salsa GUI
   (`game.sr3e.openChunkySalsa({...returnOnly})`) when confined. A soak button per caught PC or vehicle; NPCs batch (below).
- **Vehicles in a blast** (TODO 233, 364): every blast — grenade, mini-grenade, rocket — is half Power and a Level down against a
  vehicle unless anti-vehicle (`Rocket.targetCode`). SR3 p.149 names only the Damage Level for grenades; SR3 p.150
  treats high explosives as normal weapons, Power halved too. A code left at Light is named on the card as no effect.
- ⚠ **The throw's successes STAGE THE LEVEL** (SR3 p.119): each soak nets the two (`netStagedDamage`); the grenade
  card's staged level is a preview. ⚠ **POWER is never staged** (it's also the soak TN).
- ⚠ **Walls** (TODO 149, `SR3EActor._wallBetween` — movement-wall `testCollision`, so an open door isn't a wall):
  a grenade aimed behind a wall drops **just short of it**; one scattering into a wall stops there (`Blast.stopShort`,
  ¼ m on the thrower's side). A token with a wall between it and the blast is **not caught**; the card lists it with
  the Power reaching the wall and gives the GM **🧱 the wall fell** (`sr-blast-wall-btn`), which asks the Barrier
  Rating and posts resist cards at **Power − Barrier Rating** (SR3 p.119); ⚠ a vehicle then halves what is left,
  **(Power − Barrier) ÷ 2** (`Rocket.behindWall`, the maintainer, 2026-12-14, TODO 412). Whether it falls (Power vs **twice** the
  rating, SR3 p.124) is the GM's; tooltip and dialog show both SR3 p.124 tables (`SR3EActor.barrierTablesHtml`, from
  `SR3E.barrierRatings`/`barrierEffects`, shared with Barrier Damage). ⚠ The marker still draws its full circle.
- ⚠ **Barrier Ratings on map walls · TODO 209** (`scripts/data/wall-barrier.mjs`, Foundry side `scripts/SR3EWallBarrier.js`).
  A wall carries `flags.The2ndChumming3e.barrierRating` / `barrierMaterial` / `barrierDoor` — edited in Foundry's wall config
  (`renderWallConfig`), in bulk by the 🧱 Wall Barriers GM tool (selected walls + a scene default for unset walls).
  The 🧱 "wall fell" dialog **reads** the rating of the wall that stopped the blast (still editable) and the card carries the
  blast's Power AT the wall; the Barrier Damage tool reads the one selected wall. ⚠ **Offer, never apply**: the card prints what the
  Barrier Effect Table says (SR3 p.124: ≥ ½ the adjusted rating → rating −1; over it → a ½ m hole and −1 per half-rating
  increment) and a GM-only **🧱 apply to the wall** button writes it. A hole **splits the segment** around the impact point (the
  gap clamped at the wall's ends; a wall no longer than the hole is opened whole, kept but made non-blocking), each piece recording the original,
  so **↩ restore the wall** puts it back. A regular door that falls to half its rating (security: 0) is set open (SR3 p.125).
  **Shooting a barrier** (the tool's ranged kind): the rating is doubled (SR3 p.125) and ammunition changes it — **APDS halves** (round
  down), **flechette / shot double**, **explosive / EX** make the attack TN twice the rating while the barrier takes damage as at half
  (SR3 p.116); firing at someone behind it: +8 Blind Fire unless transparent, Power − armour − adjusted rating, stops cold
  if the rating exceeds the Power (SR3 p.124).
  SR3 p.119's optional half-Power roll is not implemented.
- **NPCs in one go** (TODO 249, `scripts/data/blast-batch.mjs`): `BlastBatch.split` — player characters
  (`SR3EQuery.isPlayerCharacter`, never `hasPlayerOwner`), ordinary vehicles and **player-side drones** keep their own
  `sr-soak-btn`; every other character/npc and every **GM-side drone** (`BlastBatch.isDrone`: `system.vehicleType ===
  'drone'`; player-side = the drone is a PC's OR its rigger `system.driverActorId` is — the maintainer, 2026-10-24) is
  covered by ONE GM-only `sr-blast-npc-btn` (a ⏳ step, `recordsItself`). `handleBlastBatch`: a dialog row per target
  pre-filled by `_soakSetup` (the soak card's own reader — armour, hardened-armour note, TN, pool; shared, never
  copied), all editable, **Combat Pool defaults to 0** (charged after the roll); untick → its own soak card.
  ONE summary card (`_blastBatchHtml`, record in `flags.blastBatch`); each row staged by `_soakResultHtml` (the soak
  wave card's own, `netStagedDamage` with the throw's successes) with 🩸 Assign / 💥 Knockdown — nothing applied.
  A vehicle/drone result (`isVehicle` on the roll payload) assigns to its Condition Monitor (`vehicleActorId`), no
  Knockdown. ⚠ Explosions stay clicks: the card's GM 💥 (`sr-blast-batch-explode-btn`, claimed per wave) rolls every
  row's next wave via `_nextWave` — the only later-wave roll — and updates the card in place. The step is recorded
  after the dialog, with `data.separate` (sent to their own cards) and `data.rolled`.
- **The marker clears itself** (TODO 250): the grenade card carries `flags.blast` `{key, role:'grenade', regionId,
  markerId, individualIds, batchIds}`; its soak cards `{key, role:'soak', actorId}`; the soak roll's **final** wave
  `{role:'soakResult'}` (`blastKey` rides the roll payload through every 💥); the batch card `{role:'batch'}`. On a
  blast card being posted or its `acted`/`blastBatch` changing, `SR3EActor.autoClearBlast` asks `BlastBatch.resolved`
  — ⚠ **no early clear**: an individual is done only when its final soak result is posted (every 💥 rolled) or a step
  of it was ✕'d; the batch only when no row has a pending 6 and its `separate` targets are done, or it was ✕'d. Then
  the active GM deletes the Region; a client holding a PIXI fallback destroys it. 🧹 Clear stays.
  Not tracked: a blast that caught no one, clouds (TODO 164), **spell AoE** (cleared by hand — a sustained area
  spell's marker still means something), and **targets behind a wall**: the marker is only visual, so it may clear
  before a 🧱 "the wall fell" target resists, and that button keeps working afterwards (the maintainer, 2026-10-24).
- `_openChunkySalsaCalculator(opts)` posts soak cards itself unless `returnOnly`.
- ⚠ **Chunky Salsa reads the map · TODO 204** (`scripts/data/chunky-salsa.mjs`, `ChunkySalsa`; SR3 p.119 "Blast against Barriers" and
  "Blast in a Confined Space"). Opened by a grenade on a scene, `_postWaveCard` passes `opts.scene = { centre, pxPerMetre, targets:[{ref, at}] }`:
  the blast centre is where it landed, each caught token stands at its offset in metres (rows keyed by `actorRef`, so two unlinked goons stay two),
  and `SR3EWallBarrier.blastWalls` supplies the movement walls that are not an open door (so a wall the 🧱 flow opened, a door set open or a
  hole cannot reflect) with `SR3EWallBarrier.rating`; `ChunkySalsa.seed` clips them to the blast's reach (`Power ÷ falloff`), drops any the blast has
  run out before, sorts nearest first (24 at most). Per wall: **holds** (reflects) or **falls** — suggested by the Barrier Effect Table at the Power
  that reaches the wall against TWICE the rating (`holdsAt`: falls only on a **breach**; damage-only holds; no rating holds, flagged ⚠). The dialog
  lists each wall with an editable BR and a holds/falls select; the GM's flip is kept (`overridden`) when a rating or the Power changes. A fallen
  wall reflects nothing and takes its original rating off a wave that passed through it (`waves`). Waves are COMBINED per actor (6 + 2 = 8).
  Sidebar-opened (no `scene`) = the old blank sketch. ⚠ Open question for the maintainer: the book gives no binary "falls" — the breach reading is a
  choice. Rebound geometry is the old tool's (`2W`, `2W − D`, `2W + D`), now classified by the wall's nearest point, not its midpoint.
- **Shared blast marker**: `SR3EActor._drawBlastArea(center, radiusM, {name,color})` → `{regionId, markerId}`
  and `SR3EActor._clearBlastButton(...)` — used by grenades and **spell AoE** (purple; no scatter or falloff,
  `SR3EItem._actorsInRadius` picks targets at cast; each resists at full Force).

### The Sling Launcher  · *CC p.13, SR3 p.119* — TODO 413
`scripts/data/sling-launcher.mjs` (`SlingLauncher`, pure). A projectile on the `SL` code (or named for it) always takes the
**area path** (`rollWeapon` — `isAoE` is forced), because *"its payload scatters in the same way"* as an aerodynamic grenade.
- **Range**: only the `aerodynamic` Grenade Range Table row is offered (SR3 p.119: Short ×3, Medium ×5, Long ×20, Extreme ×30
  of Strength), at the **lowest Strength of those holding it**. Scatter is that row's 2D6 less 4 m per success.
- **Two anchors** (`_promptSlingSetup`, asked before the template is placed): two characters hold the ends while a third
  draws — **+1 target number** (`SlingLauncher.tnMod`, added to the pre-applied modifiers) and **+1 scatter die**
  (`aoeScatterDice`, carried through every 💥 and read in `_postWaveCard`). Their Strengths are typed; each must meet the
  Strength Minimum 5 — said, never refused.
- **Payload**: a grenade the character carries (its Damage Code, blast and area, and one is used up), or any object under a
  kilogram — a typed Damage Code, or none: it just lands, marks 1 m, and its effect is the GM's (damage is "Per object").
- The skill stays Projectile Weapons (TODO 411); the Sling Shot keeps the shuriken's `SH` bands and is not this item.

### Damage to a weapon  · *SR3 p.114, p.119, p.124-125; CC p.86* — TODO 367
`scripts/data/weapon-damage.mjs` (`WeaponDamage`, pure), `scripts/SR3EWeaponDamage.js`. ⚠ **The books print no rule for
damaging a weapon** (searched SR3 and the Cannon Companion). The weapon is read as a small barrier, with the rules the books
do give, and **the GM clicks** — nothing is applied.
- **Rating**: the Barrier Rating Table's Heavy Material, **6** (SR3 p.124), or Average Material, **4**, for a non-metal weapon —
  bows, crossbows, slings, clubs, whips, staves (`WeaponDamage.defaultFor`; the maintainer, 2026-12-17) — editable per weapon; each damaging hit lowers it
  (the Barrier Effect Table, `Barrier.effect`). Power is read against **twice** the rating for a ranged shot, a melee blow or
  a blast (SR3 p.119, p.125); a drop at the normal rating.
- **Out of action** at half the starting rating or less — the regular-door rule (SR3 p.125) by analogy — marks `needsRepair`
  (part `frame`, 50% of the weapon's cost, the barrel's ruling carried over); a hit that does nothing never marks.
  ✔ Repaired clears both flags. Lesser damage shows as a ⚠ chip and the item sheet's banner.
- **Dropped** does nothing by itself: a disarmed weapon "lands at his feet, but no damage is inflicted" (CC p.86) — a Power
  is only the GM's own ruling.
- **Offers**: a ranged or melee **called shot** whose component names a weapon (`WeaponDamage.mentionsWeapon`; SR3 p.114 leaves
  it to the GM whether a spot is accessible) and a **blast** (every character caught, with the Power that reached them) post
  a GM-only 🔫 button; 🧰 tools carry 🔫 Weapon Damage. `options.calledWeapon` rides every explosion.

### Rockets and missiles  · *SR3 p.111, p.120, p.149, p.280-281* — TODO 233
`scripts/data/rocket.mjs` (`Rocket`, pure). A `MisLn` launcher fires the AoE flow above with the rocket / missile
**item** it was loaded with (six, from `tools/build-core-grenades.mjs`; `intelligence` set = a missile).
- Scatter **2D6 − 1 m per success − missile Intelligence**; range 150/450/1200/3000 on **4/5/6/9** (not the grenade
  row); under 20 m warned.
- A missile's targeting circuits add **Intelligence dice** (ticked, editable). At a vehicle inside the template the TN
  can be its **Signature** (+2 city), replacing range.
- A vehicle caught: **AV** keeps Power and Level and its soak halves armour; **HE/AP** are halved and a Level down
  (p.149). The anti-vehicle type goes to vehicles only. **AP** carries the flechette rules.
- 🧱 Wall fell: AV meets **half** the Barrier Rating, AP **double** (p.120, p.116); a vehicle halves what
  gets through, after the wall (TODO 412).
- Said on the card, never enforced: arrival on Phase 1 of the last Initiative Pass; an AV round with no successes
  does not explode if it misses (p.280) — the GM's call.
- **Named launchers and rounds** (TODO 365 · CC p.27-28, SOTA2 p.34, `Rocket`): a launcher on `Rocket.SPECIALIZED`
  (Arbelast II MAW, Ballista, Great Dragon, M79B1 LAW, Vogeljager, Briefcase Rocket) takes only a round whose `specialFor`
  names it; a generic one (IWS, Lasher, Spike) takes only rounds with none (`Rocket.fitsLauncher`, in reload and 🛒). The
  eight CC rounds live in `sr3e-cc-ammunition` (generator `tools/build-core-grenades.mjs`); the LAW round also names the
  Briefcase Rocket (same statistics). The Vogeljager's ground use is its own profile (8D, −2/.5 m, `targetMod` +4).
  `scatterBonus` is the "2D6 + 2" (carried as `aoeScatterBonus`); `designator` is the Mk III's card note.
- **Disposable** launchers (M79B1 LAW, Spike, Briefcase Rocket, or "One use ONLY" in accessories) get the `spent` flag when
  fired; firing or loading one asks, never refuses (`SR3EItem._confirmSpent`). The Briefcase Rocket's range bands are half
  (`Rocket.rangeBands`); its minimum range is halved too (10 m, `Rocket.minRange`; maintainer 2026-12-16). **Launch exhaust** (1 m x 12 m, 12M, −1/m; LAW and Briefcase 10 m, 10M)
  is a card line only. The Great Dragon and Vogeljager launchers were `GATGM`/`VJMP` (no rocket flow, "Firearms" skill) —
  recategorised to `MisLn` by `WeaponCategoryFixes` + a 0.10.0 migration.
- ⚠ Not modelled: a Ballista magazine **mixing** round types (the launcher holds one loaded type); vehicle-mounted missiles keep
  the vehicle weapon flow.

### Clouds — smoke, gas, flash  · *SR3 p.283, p.250, p.112* — TODO 164
`scripts/data/area-effect.mjs` (`kind`, `look`, wind `shiftExpiry`, `gasToxin`, `flashMods`) and
`scripts/data/area-shape.mjs` (`clipCircle`, `contains`) — pure. A grenade with no Damage Code leaves a **Region**
(`flags.areaKind`, `baseName`, `expiresRound`, `decorDrawingId`) plus a **pattern-filled Drawing** textured by
`styles/regions/<kind>.svg` — ⚠ Foundry v14 Regions carry no texture. A `deleteRegion` hook (active GM) removes the Drawing
however the Region ends.
- ⚠ **Clipped to walls**: `SR3EActor._wallSegments` (movement walls, not open doors) → `AreaShape.clipCircle` (visibility
  polygon); no wall in reach → the plain circle. "In the area" still uses `_wallBetween`.
- **Wind**: GM-only `.sr-wind-btn` (−1 / +1 Combat Turn) → `SR3EActor.shiftCloud`; none left deletes the cloud.
- **Smoke row offered** to the ranged and spell TN windows (`SR3EActor.smokeOffer` → `ctx.smoke`, preselected in
  `_promptGMAttackWindow`): Heavy Smoke/Fog/Rain; infra-red → Thermal Smoke; the viewer's worst row. Ordinary smoke = Heavy Smoke/Fog/Rain is confirmed
  (maintainer, 2026-10-17); the offer stays editable.
- **Gas**: one `postGasExposureCard` per token in the cloud, `.sr-gas-resist-btn` → Body soak card, `noArmor`. The grenade is
  **Neuro-Stun VIII** (SR3 p.250, p.283 text; the SR3 p.283 table row prints VII — maintainer ruled VIII, 2026-10-17). A copy still
  named VII (older world) is noted on the card; no migration.
- **Flash-Pak**: GM-only `.sr-flash-btn` tick list → `postFlashCard` (+4, +2 with flare compensation, +2 strobe). Both new
  owed buttons are in `STEP_BUTTONS`.

### Gunsmithing — designing a gun and customising one  · *CC pp.74-84* — TODOs 279, 360
Pure rules in `scripts/data/gunsmithing.mjs` (`Gunsmithing`); tests `tests/gunsmithing.test.mjs` (rules, incl. the CC p.78 Thunderer
worked example as a fixture) and `tests/gunsmithing-play.test.mjs` (designer, sheet, install glue).
- **Two prices.** A DESIGN is total DPV × 5 (CC p.78; Availability and Street Index are the GM's). A mod put into an existing gun is
  DP × 8, no Street Index (CC p.80); a mod that is a listed accessory keeps its own price and Availability (CC p.79).
- **FCU** (CC pp.74, 80). A gun's base is its `system.fcu` field, else its category's frame (`FRAME_OF_CATEGORY`; a medium pistol or
  carbine has no twin, so the sheet asks). `Gunsmithing.gunFcu` reads each installed mod by name or by `flags.The2ndChumming3e.gunsmith`;
  a "(r)" mod counts only when permanently built in (`gunsmith.permanent`); an integral mod is the gun as printed and is skipped.
  ⚠ Using **all** of it is allowed — the Thunderer "used up all 2.5" and then added a foregrip; the rule (`fcuOverrun`) is used > base.
  The gun's sheet and the actor-sheet chip show used / left; over is a warning, never a refusal.
- **Installing** (`SR3EItemMods.install`): `Gunsmithing.installWarnings` (FCU left, frame lists, the kit's +1 TN on a sawed-off barrel);
  an item with no price that the table lists is priced DP × 8 (`unlistedPrice`) — never over the internal smartgun, which a stock gun
  prices from the gun itself (mods ruling Q10, SR3 p.281; CC's DPV figure is the design price). Then the **install test** is offered
  (`offerInstallTest` → `modInstall` follow-up → `installRolled`): B/R skill vs the table's TN, base hours ÷ successes (CC p.79),
  two skills = two tests (CC p.80), contact rates 100/50/25¥. Nothing is deducted; a failure's loss is the GM's (the book prints none).
- **Designer** (`GearDesign.normaliseFrame` / `assembleFrame`, `WeaponDesignerView.frameHtml`): a link carries frame, options and mods
  as keys only; `Gunsmithing.buildItem` makes the firearm (built-in mods installed as `integral` + `gunsmith`-tagged, price DPV × 5).
  Full-Auto and the Sawed-Off Barrel cannot be built into a design (CC p.78) — warned. The gas vent's removal test reads
  `MODIFICATIONS.gasVent` (one source).
- Checked against the page images (CC p.83): Sawed-Off weight **+1 is as printed**; shock pads 2.5 kg, hip pads 2 kg.
