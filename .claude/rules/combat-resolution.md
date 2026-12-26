---
paths:
  - "tests/knockdown.test.mjs"
  - "tests/damage-codes.test.mjs"
  - "tests/pools.test.mjs"
  - "tests/pool-spend.test.mjs"
  - "tests/wound-modifiers.test.mjs"
  - "tests/combat-rules.test.mjs"
  - "tests/net-staging.test.mjs"
  - "tests/overflow-death.test.mjs"
  - "tests/surprise.test.mjs"
  - "scripts/data/surprise.mjs"
  - "scripts/SR3ESurprise.js"
---
# Knockdown, called shots, damage staging, Combat Pool

### Damage staging  · *SR3 p.113-114*
Power + Level (L/M/S/D) + optional Stun. Each 2 **net** successes = one stage — the attacker's successes against
the target's total, from the base code (`SR3EActor.netStagedDamage`, SR3 p.113; see ranged rules). Stun → stun track, else physical. **The GM applies damage manually.**
⚠ **Past Deadly, SR3 gives TWO answers, both RAW, scoped on purpose** — `SR3EItem.stageDamage(base, net, { meleeRules })`:
- **General (default)**: surplus is **discarded** (SR3 p.113). 9M + 6 successes = **9D**. (Power is the soak
  TN, so a phantom point would hurt twice.)
- **Melee (`meleeRules: true`)**: every 2 more successes +1 Power (SR3 p.122 step 4). Same roll = **10D**.
- **Astral counts as melee** (SR3 p.174). Matrix and contested do not.
- ⚠ One implementation only — no inline staging loops (`tests/damage-codes.test.mjs`).

### Called shots  · *SR3 p.114*
All single-target weapons except AoE — firearms **except FA**, bows, thrown, melee. Declared before the
roll: **+4 TN**. Two exclusive options (Take Aim is its own rule, ranged only — initiative-and-vehicles.md):
- **Stage up**: base level +1 (cap D).
- **Specific sub-target** on a vehicle-sized+ target; the GM adjudicates.
- **Ranged**: in `_promptWeaponRollOptions` (`#sr-called`, `#sr-aim`, sub-target), folded live into the TN;
  stage-up rewrites `damageCode` **before** vehicle Power/2. `rollWeapon` passes `calledShotAllowed = mode !== 'FA'`.
- **Melee**: `SR3EItem._promptCalledShot(actor)` after defaulting; `tnMod` into `atkTN`; `calledShot`/
  `calledShotTarget` in ctx; `handleMeleeRoll` stages up **only when the attacker wins**.
- Not wired: vehicle weapons, spells.

### Knockdown  · *SR3 p.124, p.116*
A third stage after the soak: `.sr-knockdown-btn` (gated `_isDecider`), not offered when fully soaked.
Body test; `SR3EActor.knockdownOutcome` / `knockdownTN`.

| Wound taken | Successes to stay standing |
|---|---|
| Light | 2 |
| Moderate | 3 |
| Serious | 4 |
| **Deadly** | **no test — always knocked down** |

0 successes → **prone**; below threshold → driven back ~1 m; else standing.
⚠ **The driven-back step is a nudge, offered from the card, never automatic** (TODO 313): `SR3ETokenNudge.move` writes only x/y
and stops at the first movement-blocking wall that is not an open door (`TokenNudge.wallHit` / `stopAtWall`, pure), snapping back to
a whole square and warning. SR3 p.124: a target that cannot step back (a wall) fights at +2 to target numbers until it can move —
**offered** (maintainer 2026-12-20): a push stopped by a wall posts a card with **+2 TN, can't step back** (owner or GM, one-shot); the click sets the actor flag `cornered`, `rollPool` adds +2 (not on soak/resist rolls) and the token's next move clears it (`TokenNudge.corneredMod` / `movesAway`, `SR3ETokenNudge.offerCornered`).
- ⚠ Deadly **skips** the test (NA, not 5). ⚠ Zero is specifically prone (staggering needs `successes > 0`).
- ⚠ **TN**: ranged = ⌊attack **Power** ÷ 2⌋ (armour ignored); melee = the opponent's **Strength attribute**;
  gel rounds = the **full** Power (SR3 p.116).
- ⚠ The book is ambiguous on which wound level; the threshold defaults from **this attack**, editable,
  with the target's current level shown.
- **🔻 Mark prone** (gated `_mine`). Not modelled: +2 TN for a staggered character who can't step back (stated).

### Combat Pool  · *SR3 p.43; refresh SR3 p.104*
- ⌊(QUI + INT + WIL) / 2⌋ + wound modifier; `combatPoolSpent` tracks use; available = derived − spent.
- **The figure and its explanation come from one place** (TODO 213, `scripts/data/combat-pool.mjs`): base + manual
  modifier + Combat Sense (SR3 p.169) − armour (SR3 p.285, floored at 0), then **halved, rounded down, by a worn gyro**
  (SR3 p.282). `prepareDerivedData` takes `CombatPool.figure()` and records `derived.combatPoolBreakdown` (+ the
  older `combatPoolBeforeGyro`); the sheet shows it as the Combat Pool tooltip and a "5 halved by gyro · Gyro
  Mount" / "N lost to armour" note. A new Combat Pool term goes into `figure()` AND `breakdown()`.
- **Refreshed every Combat Turn** (= a Foundry round) by `SR3ECombat._endOfTurnReset()` — combat, spell,
  astral, hacking pools together, plus recoil and Full Defense. *"Unused pool dice do not carry over."*
  ⚠ Never per-pass or per-combat.
- **Three call sites**: `_newRound()` (rounds 2+), `startCombat()` (round 1 — SR3 p.104 step 1), and Begin
  Encounter in `sr3e.js` **before** `rollInitiative()` — ⚠ load-bearing: Spell Defense dialogs cap their
  input at `availableSpellPool` as read when built (`tests/initiative.test.mjs`).
- Every write is **dirty-checked** (each fires `updateActor`).
- `endCombat()` asks core's "End this combat?" itself, and only on Yes runs the same reset **silently**, then clears Spell Defense (`clearSpellDefense`). ⚠ Not `tempMagicLoss`: 1 point an hour (SR3 p.189), given back by the sheet's ↺.
  ⚠ Don't add a "Refresh pools?" prompt back — round 1 refreshes anyway.

### Surprise  · *SR3 p.109* — TODO 440
`scripts/data/surprise.mjs` (pure) · `scripts/SR3ESurprise.js`. Everyone tests Reaction vs TN 4 (−2 for an ambusher who delayed). You act against
an opponent only with **more** successes than he rolled; the same or fewer: no action that affects or counters him, and **no Combat Pool to
defend against him**. Unrelated things (drop prone, ready a weapon) stay open. **Completely surprised** = every opponent rolled **more**
(a tie is not): no actions at all, Free Actions included. The limits cover the character's **current or next action**. IC, hosts, agents and
wards cannot be surprised.
- **Remembered**: the sheet's ⚡ Surprise roll carries `followUp: surpriseRecord` (final successes, after 💥) → `sr3e.surprise.record` (GM; owner only)
  → combat flag `surprise` `{round, people:[{cid, successes, side, by, complete, done}]}`, `cid` = combatant id. A character not in `game.combat` is told
  it is not remembered. Sides come from the token's disposition (friendly A, hostile B, neutral/secret none); only those who rolled are compared.
- **Ends**: `nextTurn` marks the one whose turn ends `done` (result kept, warnings stop); the record only counts for its own Combat Turn
  (`Surprise.current`; round 0 counts as 1), so nothing has to clear it.
- **Shown**: one card per Combat Turn, rewritten (no buttons; hidden combatants unnamed), a tracker tag, and the GM's tracker **⚡ Surprise** window
  (side, successes, "action passed", a hand-set "surprised by" list, Clear) → `sr3e.surprise.set` (GM only).
- ⚠ **Warns, never refuses**: ranged (on picking the target and on the roll screen), grenade (completely surprised only — no target yet), melee
  (both notes on the boxing card), spells, vehicle weapons; dodge, rigger dodge, Full Defense dodge and the two Damage Resistance cards for the
  defender. The NPC blast batch dialog and Matrix flows say nothing. Not modelled: the Cobra shaman's +1.
- Readings (the page is silent): a tie is not complete surprise; an untested opponent surprises nobody; the limits end with that action even if
  the Combat Turn goes on, and never cross into the next one.

