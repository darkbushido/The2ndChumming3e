---
paths:
  - "tests/melee-*.test.mjs"
  - "tests/full-defense.test.mjs"
  - "tests/charging.test.mjs"
  - "tests/martial-arts.test.mjs"
  - "tests/corner-tn.test.mjs"
  - "tests/e2e/melee-*.spec.mjs"
  - "tests/e2e/astral-two-corner.spec.mjs"
---
# Melee combat

### Melee combat flow  · *SR3 p.121-123*
1. Attacker clicks a melee weapon; target dialog. Not adjacent (`SR3EItem._tokensAdjacent`) → **warn and
   proceed**. Reach affects the TN only.
2. Defender auto-uses their equipped melee weapon → an unarmed/cyber item → bare hands (STR M).
   **Reach never gates participation** (SR3 p.122 step 2).
3. Either side lacking the skill defaults — **on their own client**.
4. Called shot (attacker only).
5. **The GM sets BOTH TNs** — `sr3e.melee.negotiate` → `SR3EItem._promptGMMeleeWindow`.
6. Two-corner boxing card; the last submission resolves (see *Two-corner cards* in CLAUDE.md). The NPC
   corner's Submit is violet (`sr-corner-npc`, TODO 246) so the GM doesn't roll the player's side by mistake.
   The Full Defense dodge and the Result's resist buttons are one-sided (only the defender / loser), so they
   keep their colours.
7. Most successes wins; **a tie goes to the attacker** (below). The winner's code stages up by net
   successes; the loser gets Resist Damage → the soak flow.

#### The GM's melee TN window
- **Multiple targets** (SR3 p.122, +2 per additional target struck this phase): prefilled from the attacker's
  `system.targetsThisPhase` (shared with the fire dialog); each attack records its target. With no window
  (NPC vs NPC) the flow adds the +2s itself.
- Melee resolves **two** TNs and most SR3 p.123 rows move both oppositely, so `sumMeleeModifiers` returns an
  `{atk, def}` **pair of deltas** — never absolutes (the bases already carry reach, defaulting, called shot).
- Opens per `gmApprovesTN` via `SR3EQuery.gmWindowOpens`. Default `player`: opens **whenever a player's
  character is on either side**; skips only NPC vs NPC (TODO 94). ⚠ "A player's character" =
  `SR3EQuery.isPlayerCharacter` (assigned or **explicit** Owner), never `hasPlayerOwner` (default ownership
  would make every goon a PC). `adjudicated` is the only reliable signal a GM looked (TODO 50).
- **Prone** (SR3 p.123 *"Opponent prone –2"* — the bonus goes to the one STANDING; TODO 245): `rollMeleeAttack` reads
  each fighter's core `prone` status (`MeleeProne.isProne`, `scripts/data/melee-prone.mjs` — actor **or token**:
  an unlinked token keeps its own) and carries `atkProne`/`defProne`; the window **preselects** "who is DOWN"
  (`MeleeProne.side`, with **both** — each has a prone opponent, −2/−2) and shows a 🔻 hint. Never locked. With no
  window the flow applies `MeleeProne.deltas` itself, like the +2s above, and the boxing card says so
  (`ctx.autoProne` → `MeleeProne.cardNote`; null when the window opened — the maintainer, 2026-10-23).
- **Interception** (SR3 p.108): the interceptor's TN 4 takes only Reach, movement and their own condition, so with `interception` set `sumMeleeModifiers`
  gives the attacker `Movement.interceptorDelta` (movement plus the GM's typed number) and nothing else; the passer's side is an ordinary defence.
- ⚠ **Visibility halves in melee** (SR3 p.123: half, round down, except Full Darkness) — `meleeVisibilityModifier`.

#### ⚠ Reach is a DIFFERENTIAL, and applying it is the fighter's CHOICE  · *SR3 p.121*
- **The difference** between reaches; equal reach cancels (two staves both roll vs 4).
- The longer-reach fighter chooses: −N on their own TN, or +N on the opponent's. The election lives in the
  **holder's own corner** (`sr-melee-atk-reach` / `sr-melee-def-reach`), never the GM window.
- Electing "onto the opponent" raises **both** TNs by N (the holder gives back the posted bonus).
- ⚠ **At the TN floor of 2 the branches differ — RAW.** A bonus below 2 is lost; pushed onto the opponent it isn't.
- Trolls: natural Reach 1, cumulative (`SR3EActor.meleeReach` adds `SR3E.racialReach` **per fighter before
  the difference** — troll vs troll still cancels).

### The melee tie goes to the ATTACKER  · *SR3 p.122*
*"A tie goes in favor of the attacker."* Net 0 → base Damage Level, defender resists (`SR3EActor.meleeOutcome`).
⚠ The staging gate is unconditional, **not** `net > 0` — that would post no soak button and delete the attack.

### Full Defense  · *SR3 p.123-124*
A melee posture (SR3 p.108 Interception forces it). `SR3EActor.fullDefenseOutcome` (pure) →
`{blocked, net, cleanMiss, remaining, dealsDamage}`.
1. **Skill test, pool-free**: `handleMeleeRoll` **zeroes** (not rejects) the defender's Combat Pool — it's reserved.
2. Defender with **more** successes → blocked (a tie is not).
3. Else `.sr-fd-dodge-btn` → `handleFullDefenseDodge`: Combat Pool dice only, at the defender's melee TN.
4. **The defender deals no damage**, ever.
- ⚠ **This dodge SUBTRACTS from the attacker's net before staging** (SR3 p.124); the ordinary dodge *adds* to the
  soak (SR3 p.113). Keep `dodgeOutcome` and `fullDefenseOutcome` separate (`tests/full-defense.test.mjs`).
- ⚠ Ranged Full Defense is a deliberate system **extension**, not RAW.

### Charging Attack  · *Cannon Companion p.86* — the source-book rule gate
A checkbox in the attacker's called-shot dialog, shown only when `cc` is enabled.
⚠ **`SR3ESourceBooks.optionalRuleAllowed(code)` is the precedent**: optional rules ride the per-book toggle,
never a second settings list.

| | |
|---|---|
| Charge lands | **+1 Power** (`chargingPowerBonus`) — not a TN |
| Charge fails, no damage | **Quickness (5) Test or prone** |
| Charge fails, damage taken | **+2 to the charger's Knockdown TN — INSTEAD** |

- ⚠ **"Instead" is exclusive** — `SR3EActor.chargingFailure`, with a mutant.
- Fails means **the defender wins or dodges**: a Full Defense block or clean miss costs the Quickness (5) Test too, and a charge
  that gets through its dodge keeps the +1 Power (`_chargeFailedHtml`; both were missing up to 0.9.1).
- ⚠ Movement continuity (2+ m across passes) is **declared**, not measured.

### A weapon's extra Damage Code — the Shock Glove  · *SR3 p.275-276, p.124*
`system.extraDamage` ("7S Stun") is a second code delivered with the first (`scripts/data/extra-damage.mjs`); the
fist stays `(STR-1)M Stun` in `damage`. The melee Result posts a **second Resist button** for it (`shock: true`):
staged by the **same net successes**, resisted separately, **Impact armour at half, rounded down** (SR3 p.124).
⚠ Two codes with
different Power and Level cannot share one Damage Resistance Test.

### Shock Glove and Shock Hand charges  · *SR3 p.276, M&M p.42* · `scripts/data/shock-charges.mjs` · TODO 239
The glove "can be discharged 8 times before requiring a 1-hour recharge" (SR3 p.276); the Shock Hand "must be recharged after 12 uses"
(M&M p.42, no time printed). Counted on the melee item: `chargeMax` (0 = by name: glove 8, hand 12), `chargesLeft` (null = full),
`rechargeAt` (world-time seconds, 0 = none), `rechargeMinutes` (0 = by name: glove 60, hand instant). **A hit that delivers the shock is one use.**
- A charged weapon delivers it and the melee card **offers** ⚡ Spend a charge (`.sr-shock-charge-btn`, owner or GM, one-shot) — never spent for you.
- ⚠ A **spent** glove delivers **no extra** (the fist's (STR-1)M stays): the card says so and the GM alone gets ⚡ Deliver anyway
  (`.sr-shock-override-btn`). A spent Shock Hand's code is its whole damage, so it still posts, with the warning. Never a refusal.
- Recharge: the item sheet's ⚡ Recharge starts the glove's hour against `game.time.worldTime` (full again when the clock passes it, no click);
  the hand is full at once. **Refill now** and the three fields are the GM's override. Owned copies keep working by name; the 0.10.0
  migration replaces only the shipped "counting by hand" sentences (`ShockCharges.fixItem`).

### Shock weapons stun the target  · *SR3 p.124-125* · `scripts/data/shock-stun.mjs`
*"A successful hit by a stun weapon stuns the target for a number of Combat Turns equal to the Power of the
attack, minus one-half (round down) any impact armor worn, and also minus the successes generated from a Body or
Willpower Test (whichever is greater) made against a Target Number 4 … an additional +2 target modifier to all
tests for as long as it lasts."* Stun batons, tasers (category `Tasr` always; `system.shock` on melee/firearm
otherwise) and the Shock Glove (whose shock is its **extra** code — the fist is not one).
- ⚠ **Which Power:** the shock code's Power **as printed** (7 glove, 6 baton, 10 Super Shock), after a GM edit —
  not the staged Power. `ShockStun.duration({power, impact, successes})`, never below 0.
- The **soak card** (`_postSoakCard`) finds a shock hit two ways: the glove's extra payload names its `shockCode`;
  any other attack names `weaponItemId` and `ShockStun.mainCode` reads the weapon. A shock hit is also resisted with
  **Impact at half** (baton and taser too, not only the glove's extra), and the card offers `.sr-shock-stun-btn`
  (target's `_isDeciderId`, a ⏳ step) → `rollPool` (greater of Body/Willpower, TN 4) → `FOLLOW_UPS.shockStun` →
  result card with `.sr-shock-stun-mark-btn` (`_mineId`). **Nothing is applied until Mark is clicked.**
- The condition: status `sr3e-stunned` + flag `stunTurns`; `SR3EActor.stunnedTN` is part of `standingTN` and a
  `stunned:` term of `dodgeTN`. `SR3ECombat._countDownStun` (from `_newRound` only) counts down; `endCombat` clears;
  removing the icon clears the count (`deleteActiveEffect`); ticking it on by hand stuns with no count.
- ⚠ **A character ALREADY stunned soaks at +2** (SR3 p.124 "all tests"; the maintainer, 2026-10-18): `ShockStun.soakTN`
  in `_postSoakCard` reads `isStunned` when the card is built, so the hit that causes the stun is soaked without it.
  Sustaining and drug penalties still stay off the Damage Resistance Test. The M&M Shock Hand (M&M p.42) is a shock weapon.
