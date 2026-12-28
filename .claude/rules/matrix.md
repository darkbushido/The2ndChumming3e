---
paths:
  - "scripts/sheets/SR3EHostSheet*.js"
  - "scripts/sheets/SR3EICSheet*.js"
  - "scripts/sheets/SR3EAgentSheet.js"
  - "tools/build-odm-packs.mjs"
  - "rawdata/ODM-*"
  - "rawdata/MDF-*"
  - "tests/matrix-defragged.test.mjs"
  - "tests/odm-packs.test.mjs"
  - "tests/e2e/cybercombat.spec.mjs"
  - "tests/e2e/orthodox-matrix.spec.mjs"
  - "audit/matrix-defragged-audit.md"
  - "scripts/SR3EDataSearch.js"
  - "scripts/data/data-search.mjs"
  - "tests/data-search.test.mjs"
---
# The Matrix — two rulesets

## Two-track Matrix system
World setting **`matrixRuleset`** (**full restart**, `requiresReload: true`; `renderSettingsConfig` injects a
red warning).

| Setting value | Ruleset | Sheet classes registered |
|---------------|---------|--------------------------|
| `'defragged'` (default) | **Matrix Defragged v2** | `SR3EHostSheet`, `SR3EICSheet` |
| `'orthodox'`  | **Orthodox SR3** (core book Ch. 8) | `SR3EHostSheetOrthodox`, `SR3EICSheetOrthodox` |

Character sheet Matrix tab:
- **Defragged** — Hacking Pool from the equipped cyberdeck item, node tracking, Overwatch.
- **Orthodox** — `system.orthodoxDeck.*`, Loaded Programs (memory tracking), 10-box Matrix Condition Monitor,
  Cyberdeck and Program pickers (every pack declaring those types, via `SR3EItem._documentsOfType`).

**Orthodox fields** (`CharacterData`/`NpcData`):
- `system.orthodoxDeck.{ mccp, activeMemory, storageMemory, hardening, responseIncrease, ioPeed }` —
  ⚠ the MPCP field is named **`mccp`**. Hacking Pool = `⌊(INT + MPCP) / 3⌋` (SR3 p.207) — derived once, see below.
- `system.orthodoxRunState.{ hostId, hostName, securityCode, securityValue, securityTally, personaBod, personaEvasion, personaMasking, personaSensor }`
- `system.orthodoxMatrixCM.value` (0–10; crash at 10 → dumpshock)

⚠ **The Hacking Pool is ONE derived value that follows the world's `matrixRuleset`** (TODO 275, `scripts/data/hacking-pool.mjs`,
`HackingPool.figure`): Orthodox → ⌊(INT + MPCP) ÷ 3⌋ (SR3 p.207); Defragged → INT + ⌊MPCP ÷ 3⌋ (MDF p.11). The equipped deck
item's MPCP feeds it; an **Orthodox** decker with no deck item falls back to `system.orthodoxDeck.mccp`; no deck → `null`.
Every consumer reads `d.availableHackingPool ?? 0` / `d.hackingPool` — there is no separate `orthodoxHackingPool` any more
(`tests/hacking-pool.test.mjs` fails if one returns). Changing the setting restarts Foundry, so the derivation never flips mid-session.

### Orthodox cybercombat · SR3 pp.221-227 (TODO 388)
Rules in `data/orthodox-cybercombat.mjs`. **No evasion roll**: the icon that is hit makes a Damage Resistance Test (persona Bod; IC
the Security Value) against Power − Armor (− Hardening, black IC only), and the two totals stage the level by 2s either way (SR3 p.226).
TN by the TARGET's status: the decker's attack reads **Legitimate** (deployed IC), IC's reads Intruding. Power = program rating; an
Attack utility's level is in its name, IC's is the IC table. Hacking Pool on the Bod test, capped at Bod (maintainer, 2026-12-14).
Armor's 1-point loss (SR3 p.222) is a button. Black IC's test on the decker still starts from the attack's own successes (SR3 p.230).
⚠ Defragged's cybercombat is MDF's and shares none of this.

**The icon rules (TODO 403, SR3 pp.226-227).** Every icon has a Condition Monitor and it modifies the icon's own tests: Light +1, Moderate +2,
Serious +3 (`cmPenalty`, the standard monitor of SR3 p.125 — not MDF's table); it applies to the decker's attack, System Test and maneuvers and to
IC's attack and maneuvers, never to the Damage Resistance Test. An IC icon's boxes live on `system.orthodoxMatrixCM` (IC data model; the
decker's result card offers a GM click to assign them; 10 crashes it — no dump shock, but a crashed IC raises the tally, SR3 p.212). **Simsense
overload**: white or gray IC damaging a persona offers the decker a Willpower Test (2/3/5 by L/M/S, wound modifier, no Hacking Pool); a failure
offers one Stun box (a Light wound). Deadly crashes the icon and tests nothing; black IC and a decker's own utilities cause none.
**Orthodox cybercombat attacks and maneuvers are Simple Actions** (SR3 p.224, SR3 p.226): ledger `orthoCybercombat` / `orthoManeuver`, not MDF's Complex.

**Maneuvers and the other offensive utilities (TODO 405, SR3 pp.221-225)** — `data/orthodox-maneuvers.mjs`, Foundry side `scripts/SR3EOrthoCyber.js`.
Evade Detection / Parry Attack / Position Attack: an Opposed Test, Evasion vs the other icon's Sensor (IC: the host's Security Value); Cloak lowers
the maneuverer's TN, Lock-On the other's; Hacking Pool may be added. The card OFFERS to record the bonus on the icon
(`flags.The2ndChumming3e.cyberStance`: parry / position / evading); the next attack's dialog pre-fills it (editable) and spends it. Parry survives the
opponent's position attack and ends when either icon evades; a position attack that the OPPOSING icon wins gives them the bonus. The decker's ⚔ Cybercombat
dialog also targets another decker's persona (the icia card, `postOrthoICAttackCard`) and offers **Black Hammer** / **Killjoy** (the decker's own
lethal / non-lethal black IC, SR3 p.221; level from the IC Damage Table) and **Slow** (proactive IC only: Security Value vs Slow Rating, 1 action per 2 net).
**Slow is an Opposed Test** (SR3 p.222, p.39): Slow Rating dice vs TN Security Value (plus the decker's wounds, Condition Monitor and
recorded bonus), Security Value dice vs TN Slow Rating, minimum 2 (`OrthodoxManeuvers.slowTest`).

⚠ **The Orthodox IC-attack dialog configures ONE side** — `rollOrthodoxICAttack` names the decker and sets the
IC's dice/TN/Power. The decker's Bod, Armor and `sr-icia-def-hp` live in **their** corner; the spend happens in
`handleOrthodoxICAttackRoll` from what they submitted (`tests/e2e/orthodox-matrix.spec.mjs`).

**Orthodox packs — `sr3e-sr3-odm-cyberdecks` · `sr3e-sr3-odm-programs`**, built by
`node tools/build-odm-packs.mjs` (`--install` with Foundry closed, then `npm run sync:install -- --force`)
from ODM-\* rawdata, **core book only**: 8 stock decks (SR3 p.207, SR3 p.304) and 22 core utilities (SR3 pp.220-222).
Other rawdata rows (`cp`, `cd.130`, `mat`, Erosion variants) stay in rawdata. The tool **refuses to write** if
a row disagrees with the book; `tests/odm-packs.test.mjs` diffs the packs.
- ⚠ Tagged `flags.The2ndChumming3e.matrixRuleset: 'orthodox'` (read by `SR3ESourceBooks.rulesetAllows` in
  `packAllowed`); `sr3e-mdf-cyberdecks`/`-programs` are tagged `'defragged'`. IC, agents, hosts untagged.
  Presentation only, fails visible.
- Program items keep extra fields in `modules[0]` with `_odmType: 'orthodox'`.

### Matrix contacts · Matrix pp.126-129 (TODO 441)
`data/matrix-contacts.mjs`, in the Legwork window: Etiquette (Matrix), the GM's social modifier (Matrix p.126, no physical-world modifiers online),
data haven contact −2 TN and +2D6 Wrong Party (Matrix pp.128-129; Shadowland's −2 is the same bonus, once). The eight statted contacts are generated
into `sr3e-mr-johnsons-contacts` (folder *Matrix Contacts*) by `node tools/build-matrix-contacts.mjs` from `tools/data/matrix-contacts.mjs`.

### Orthodox worms · Matrix pp.92-94 (TODO 441)
`data/orthodox-worms.mjs` (the six kinds, infest / infection / removal tests, the Glitch Table of Matrix p.82, the spawnworm's drain) and
`SR3EOrthoWorms.js` (the 🪱 window). Records are flags `orthoWorms` on the decker and on a host; a deathworm's TN is added by the
System Test, cybercombat, maneuver and resistance code. A worm's own tests are the GM's and whispered. Not built: writing worms (programming).

## Matrix rules (Matrix Defragged v2)
Audited page by page — TODO 119, `audit/matrix-defragged-audit.md`; `tests/matrix-defragged.test.mjs` pins it.

### System Rating
Every Matrix device has one (1–12+): hosts set by the GM, cyberdecks = MPCP, others = Device Rating. It is
the TN for actions against a host or its assets.

### Security Tiers
Colour (flavour) + **Security Threshold**. A hack needs successes **≥ Threshold**, or it fails and
**Overwatch +1**. Cyberdecks take their tier from Firewall.

| Tier | Threshold | Colour | Description |
|------|-----------|--------|-------------|
| Ivory | 0 | Cream | No security. Toys and minor Matrix devices. |
| Blue | 1 | Blue | Low security. Public access: bus tickets, libraries. |
| Green | 2 | Green | Standard. Shops, petty outfits, public Matrix. |
| Orange | 3 | Orange | Challenging. Mid-size corps, corp offices. |
| Red | 4 | Red | Threatening. Classified info; agencies will kill to protect. |
| Black | 5 | Black | Dangerous. Top military/corporate/government SOTA. |
| Ultraviolet | 6 | Purple | Deadly. The Sixth World's greatest secrets. |

### Hacking Pool
`Intelligence + ⌊MPCP / 3⌋` (MDF p.11), always paired with the appropriate skill. Only under this ruleset — Orthodox uses SR3 p.207's formula (above).

### User modes  · *MDF p.10, p.27*
| Mode | Initiative | Biofeedback | Dumpshock |
|------|-----------|-------------|-----------|
| Tortoise (TRM) | **meat world** | Immune (Orthodox too, SR3 p.208: `OrthodoxMode.isShockImmune`; black IC hits the icon only) | — |
| AR | **meat world** | Immune | — |
| VR-Cold | **meat world** | Stun overflow | Stun |
| VR-Hot | Matrix (Response) | Physical | Physical |

- ⚠ **Only VR-Hot uses Matrix Initiative.** TRM/AR/VR-Cold use their own meat-world dice (wired reflexes
  included), no Response.
- Tortoise: +2 TN to all Matrix actions. VR-Cold: overflow past the stun track → physical.
- **Dumpshock is SERIOUS**, Power = the System Rating of the grid/host that dumped the user (MDF p.27).
- ⚠ **Tortoise and AR users are IMMUNE; VR-Cold takes it on Stun, VR-Hot on Physical; everyone takes +2 to all TNs for 10 minutes**
  (MDF p.27). `data/dump-shock.mjs` (`DumpShock.defragged`) and one card, `SR3EActor._postDefraggedDumpshock`, used by the manual button,
  Convergence and a crash. Before 2026-11 every non-VR-Hot user was offered Stun damage and the +2 was never mentioned.
- ⚠ **A crash offers Dumpshock** (MDF p.26: 10 boxes of Overload "crashes, dumping its user"): hooks in `sr3e.js` (`preUpdate`/`update`
  on the cyberdeck item for Defragged, on the actor's `orthodoxMatrixCM` for Orthodox, active GM only) fire only on the save that FILLS
  the monitor (`DumpShock.crossedFull`; the previous value rides `options`). The Orthodox IC-damage card posts its own and passes
  `{ sr3eCrashCard: true }` so it is not announced twice.
- **Every dump shock is resisted with Willpower and no armour** — the maintainer's rulings, 2026-09-27/28
  (TODO 201): SR3 p.227 and MDF p.27 name no attribute; SR3 p.156 says Willpower for riggers. Payloads
  carry `resistAttr: 'willpower'`, `noArmor: true`.
- ⚠ **Orthodox user modes follow the same VR-Hot-only rule** (maintainer, 2026-11-07): the Orthodox Matrix tab has a user-mode
  selector (`system.matrixUserMode`), and Orthodox Matrix Initiative (Response ×2) applies only in VR-Hot. Before this any logged-in
  decker got it. Existing deckers: the 0.9.0 migration (`data/orthodox-mode.mjs`, `OrthodoxMode.migrationDelta`) sets VR-Hot **only** for a
  character/NPC with deck stats, logged on to a host, with NO mode saved (the maintainer, 2026-11-19) — a chosen mode is never touched. The Orthodox
  Log On dialog now asks for the mode (default: the current one, else VR-Hot) and Log Off clears it, as Defragged's does.
- ⚠ **Orthodox is different** (TODO 202, `SR3EActor.orthoDumpShock`): SR3 p.227 — always **Stun**, Power =
  Security Value, level by Security Code from the **Dump Shock Damage Levels** table (SR3 p.226: Blue L, Green M,
  Orange S, Red D). **Not the IC table** beside it (`_orthoICDmgLevel`: Blue/Green M, Orange/Red S).
- **Riggers** (TODO 198/199, `scripts/data/rigger-shock.mjs`): dump shock (RC deck + 4)S or 5S Stun + disorientation
  (SR3 p.156); rigger damage 6M/6S Physical, no pools, when a VCR vehicle reaches Serious/Destroyed (SR3 p.145).

### Matrix actions are Complex · MDF p.8
The decker flows (`rollNodePrompt`, `rollHackingAction`, `rollCybercombat` and the Orthodox System Test / Cybercombat) call
`SR3EActionLedger.begin` then `charge(…, 'matrixAction')` — one Complex per phase, over-spend flagged ⚠, never refused.
The character sheet's Matrix tab already lists the current node's prompts with a **Use** button (the maintainer's "actions panel").

### Hacking procedure
1. Declare a node prompt (e.g. Duplicate/Download on DS).
2. Hacking vs System Rating; need ≥ Security Threshold successes, else fail + Overwatch +1.
3. Resolve (some prompts need a second roll).

### Overwatch / Convergence  · *MDF p.22-23*
- 10 boxes, on the host's **Security Sheaf**.
- Triggers: *"Failing a test using the Hacking skill"* and *"Crashing an icon without Suppressing it"*.
  The crash trigger is a GM-only **💥 crashed** button on the IC wound card (`handleIconCrashClick`, pure rules in
  `data/overwatch-crash.mjs`): +1 Overwatch, or degrade Suppression by 1 instead (MDF p.26).
- ⚠ **The sheaf has ten rows: TS 1-9 and Convergence** (MDF p.23-24, "10 Trigger Steps, with the final step resulting in Convergence").
  `data/sheaf-steps.mjs`: a new host is seeded with `defaultSteps()`, the host sheet shows the tenth as **C** (gold), and the 0.9.0
  migration (`convergenceDelta`) appends it to a nine-row host or relabels an untouched "TS 10" — fill blanks only.
- Box 10 = **Convergence**: "any or all" of — dumped with Dumpshock, the user's meta-data to the Grid Overwatch Division, a security
  team at their jackpoint (MDF p.24). `_postConvergenceCard` whispers that list to the GM and posts the Dumpshock card (offered, never applied).

### Cybercombat  · *MDF p.26*
1. **Attack**: Cybercombat + Hacking Pool *"against a base target number 4, modified as appropriate"* —
   not the target's System Rating.
2. **Defend**: Cybercombat + Hacking Pool, base TN 4.
3. **Compare** net successes. ⚠ *"Ties are resolved in favor of the defender"* — the card posts 🤝 Tie, no
   damage (whether the defender should deal base damage is the maintainer's to settle).
4. +1 Damage Level per 2 net; past Deadly, +1 Power per 2 (as melee).
5. **Resist**: the target's **System Rating (or MPCP)** vs TN = Power − Security Threshold/Firewall (armour). Not Body.
- ⚠ **Charge both corners**, through the pool helpers (`spendHackingPool` → `sr3e.pool.spend`), and roll what
  they return.

- ⚠ **Only an Attack utility does damage, at the level it was bought at** (MDF pp.29-30, `data/attack-utility.mjs`): Overload x2 L,
  x3 M, x4 S (printed "Severe"), x5 D; Biofeedback Nosebleed L x5, Blackout M x10, Killjoy S x15, Black Hammer D x20. Read from
  the name and multiplier (x5 is decided by the name). Unstated (the shipped Attack is multiplier 0) → the dialogs ask, Light
  assumed. A decker or agent with none keeps (MPCP)L / (Rating)L. A Biofeedback utility takes the IC's Biofeedback path
  (`atkBiofeedback` / `defBiofeedback`); against IC or an agent the card says there is no user.

### IC / Agents
- **Firewall** = the Security Threshold of the host the IC is running on (else stocked on); an agent's is its operator's deck
  Firewall, else its host's (MDF p.36).
- **Every icon has ten Matrix CM boxes** and its own penalty on top of TN 4 (MDF pp.12, 26; `MdfRules.iconTN`).
- An agent attacks with its own Attack utility, else (Rating)L; a shared deck utility takes over only when it is at least
  as good in rating and level (`AttackUtility.forAgent`, MDF pp.36-37).
- Putting an IC or agent on a host copies the host's tier to it (`MdfRules.deployTier`, MDF p.36).
- Hacking rolls the **Hacking** skill, else the Default Table (Computer, MDF p.11). Only Hacking failures and crashes add
  Overwatch (MDF p.23) — a missed Attack program adds none.
- IC initiative by tier (`_prepareIC`): Ivory Rating + 0d6 · Blue +1d6 · Green +2d6 · Orange +3d6 ·
  Red/Black/Ultraviolet +4d6.
- Grading, **from the stat blocks (MDF pp.40-44, read from the page images)**: **White** (ARis ×3, Authenticator ×7,
  Crippler ×4, Gemini ×6, Looper ×10, Mr. Medkit ×6, Scrambler ×5, Tracker ×11), **Gray** (Blaster ×7, Dataworm ×10,
  Hydra ×12, Killer ×8, Tar Baby ×9), **Black** (Ripper ×6, Sparky ×26). ⚠ This list used to put Crippler, Gemini and
  Tracker in Gray, Killer in Black and Sparky in Gray — wrong against the book; fixed in the pack 2026-11.
- **An attack starts at TN 4** (MDF p.26, `AttackUtility.baseTN`); a host Alert's +2 is for Hacking tests only (MDF p.25). Other programs start at 6.
- ⚠ **IC damage = the stat block's Attack utility, as Overload** (TODO 292, `scripts/data/ic-damage.mjs`, `IcDamage`): every agent is
  `(Rating)L Overload` except Crippler M and Killer S (MDF pp.40-44). Overload goes on the Matrix Condition Monitor (p.26) — the
  cybercombat card labels it **Overload**, never Stun/Physical. **Ripper** (Nosebleed L) and **Sparky** (Killjoy S) also carry
  `biofeedbackDamage`: the IC's attack dialog offers it; a hit lands on the user's own track by mode (VR-Hot Physical, VR-Cold Stun,
  Tortoise/AR immune, MDF p.26-27), resisted with **Willpower, no armour** (the maintainer, 2026-11-30; the book names no roll).
  Biofeedback Filtering is named, never applied. The pack once carried "6S Stun"-style codes; the **0.10.0 migration** fixes a copy
  only while it still holds the exact shipped string. ⚠ The maintainer: **always match the MDF book**.
- ⚠ **IC Memory = Rating² × Final Multiplier** (PROGRAM SIZE TABLE, MDF p.33; "the Final Multiplier … can be used to
  determine the agent's Mp Size", MDF p.40). Rating 6 Blaster = 36 × 7 = 252 Mp. Passive IC (MDF p.25): Alert and System Sweep a
  flat 100 Mp (max 2 each), Barrier/Encryption ×3, Databomb ×4. One table in `scripts/data/ic-memory.mjs`
  (`AGENT_IC`, `PASSIVE_IC`, `icMemory`); `tests/ic-memory.test.mjs` pins the `sr3e-mdf-ic` pack to it. The pack
  once carried 10–30 Mp per agent (hand-authored), which made a Rating 6 host (3000 Mp) look like it held ~100 IC.
  ⚠ Existing world IC copies kept the old numbers (a pack fix does not reach embedded copies): the **0.9.0 migration**
  (`scripts/data/ic-book-fixes.mjs`, `IcBookFixes`) corrects an IC's Mp and grading, and a host's stocked rows and
  `memoryUsed`, only while they still equal the exact old shipped value — an edited one is kept.
- IC act on their own initiative (`ic` actors in the tracker).

### The host run · TODO 120 (Defragged only)
The GM's **▶ Start host run** (host sheet header) sets `flags.The2ndChumming3e.hostRun = { hostId }` on the current combat and adds
the host's deckers (`activeHostId`, **any** user mode) and deployed IC; **■ End run** clears the flag only. Rules: `data/host-run.mjs`
(pure, `HostRun`); Foundry side: `scripts/SR3EHostRun.js`. On each Matrix icon's turn the active GM posts a **run card** (deckers: to
their owners and the GM; IC: GM-only, replacing the plain "IC acts" card) — clicks start the existing flows (node prompt, Hacking
action, cybercombat, the IC's attack), plus the run's own:
- **Move** to an ADJACENT node (pathways, either way): Complex, no test — the book gives none (MDF p.8), the maintainer's ruling;
  ⚠ when unmarked (Access Node, MDF p.16) or the pathway is blocked. Warned, never refused.
- **Logon to System** (Computer vs System Rating) / **Terminate Session** (Computer vs 4, Willpower vs 10 if Link-Locked) — MDF p.15,
  p.17, via `rollThen` → `hostRunTest`. Success OFFERS Enter (to the I/O node) / Leave; a failed log off OFFERS Dumpshock (MDF p.27).
- An IC's stat-block abilities (`IcDamage.BOOK`) post their name and test for the GM to resolve.
- A second action in a pass or one out of turn warns (`HostRun.actionWarnings`, plus the ledger's Complex charge, MDF p.8).
- ⚠ The Sheaf card's three buttons are one ⏳ step owed by the GM (`oneOf` in `open-steps.mjs`). A failed Hacking test still adds
  Overwatch at the roll, as before (the hack dialog's checkbox) — not a separate step.
- The Sheaf card **offers the triggered IC's Initiative offset** (−10 × phases past, MDF p.23) in an editable field the activate
  button reads (TODO 128); the host sheet's Memory section shows the **stocking summary** (Mp used vs Memory, Gray/Black without
  Mainframe Support — reported, never enforced, MDF p.24).

### The visual host map · TODO 307 (phase 1, Defragged)
🗺 **Map** on the host sheet header (and 📢 **Show map**, a chat card anyone can open): `scripts/SR3EHostMap.js`, one ApplicationV2
window per host, drawn as SVG from `HostMap.build` (`data/host-map.mjs`, pure) — nodes and pathways at the host sheet's coordinates,
deployed IC on their node, stocked IC listed, deckers with their mode, the Overwatch track (box 10 Convergence), the alert state. It
**shows and offers, never resolves**: IC → its sheet; GM ⚔ → that IC's own attack dialog. Redraws on `updateActor` (host, IC, deckers —
and a decker whose `activeHostId` just changed). Not a minigame (TODO 120 ruling 2). Phase 2 (Orthodox) is still open.

### Orthodox Black IC · SR3 p.230 (TODO 128)
`Black IC (Lethal)` / `Black IC (Non-lethal)` on the Orthodox IC sheet (`data/orthodox-black-ic.mjs`). It attacks as killer IC (the IC
damage table); a hit adds the decker's OWN Resistance Test — Body and Physical (lethal) or Willpower and Stun/Mental (non-lethal), Power
less **Hardening**, no Hacking Pool — beside the icon's Matrix CM assign. The card states the jack-out rule: Complex Action, Willpower
(IC Rating) Test, one more IC attack first; +2 Rating with the icon down. Offered, never applied.

### Orthodox Hacking Pool limits · SR3 p.44 (TODO 372)
- **Cap per test = the base dice of that test** (`HackingPool.cap`): System Test → Computer rating; IC-attack defence → the skill
  rating it rolls (0 without it); cybercombat attack → the **utility rating**, no skill is rolled (the maintainer, 2026-12-12).
- **Tortoise (`TRM`) has no pool** (`HackingPool.blockedBy`; only a cyberdeck user has one) — the derived pool is `null` and
  `derived.hackingPoolBlocked` says why.
- **VR-Cold and AR have none either** — only a hot ASIST interface gives a Hacking Pool (Matrix p.26). No mode saved keeps the pool.
- Never in Body/Willpower resistance vs gray or black IC, never for Etiquette (Matrix): true because no resistance card or skill
  roll offers it (`tests/hacking-pool.test.mjs`). ⚠ Defragged's pool rules are separate; neither limit applies there.

### Orthodox Tar IC · SR3 p.228-230 (TODO 372)
`Tar Baby` / `Tar Pit` on the Orthodox IC sheet (`data/orthodox-tar-ic.mjs`, Foundry side `scripts/SR3ETarIC.js`). Reactive: the GM
clicks ⚔ Roll Attack when the decker uses a utility of the IC's type (`orthodoxTarTarget`); armor and sleaze are passive (warned).
**Opposed Test**, each Rating in dice against the other; the IC must win (a tie holds). Tar Baby: both crash, Swap Memory reloads.
Tar Pit: then a **Tar Pit Test** vs MPCP + Hardening — the book names no dice; **IC Rating** (maintainer, 2026-12-12); 1+ success
corrupts every copy. The program's `system.tarState` ('crashed'/'corrupted') is set only by the card's button and cleared by ↻ Reload.
⚠ Not in `ic-damage.mjs` / `ic-memory.mjs`: those are the MDF stat blocks, and MDF has its own Tar Baby and no Tar Pit.

### Orthodox IC that does not fight like killer IC · TODO 404
Rules `data/orthodox-ic.mjs` (`OrthodoxIC`), Foundry side `scripts/SR3EOrthoIC.js`; the IC sheet's ⚔ Roll Attack dispatches by type
(`OrthodoxIC.kind`), and only killer, blaster, sparky and black IC reach the cybercombat attack dialog. Cards announce and offer: a tally, an
attribute, the MPCP, a trace flag are written only on a click (`sr-orthoic-apply-btn`, the decker's owner or GM; the IC's own tests are GM-only).
- **Probe** (SR3 p.228, reactive): a Probe Test — Rating vs the decker's Detection Factor ⌈(Masking + Sleaze) ÷ 2⌉ — each System Test; every success
  goes on the tally. The System Test result whispers the GM a reminder when a probe is deployed on the host.
- **Scramble** (SR3 p.228, reactive): when a decrypt fails, Rating vs the decker's Computer skill; 1 success destroys the data, none suppresses the code.
- **Crippler / Ripper** (SR3 p.227, p.229): no damage and no resistance test. A Success Contest, the host's Attack Test (Security Value, Intruding TN +
  the IC's monitor) vs the decker's attribute at TN = the IC's Rating; the attribute drops 1 per 2 NET successes (1 net does nothing); Armor and Hardening
  do not help. A crippler stops at 1; a ripper may reach 0 and then tests against the MPCP. Acid Bod · binder Evasion · jammer Sensor · marker Masking
  (`orthodoxIcAttribute`, or the type's name). The result OFFERS the lower attribute on `orthodoxDeck.<attr>`. Hacking Pool on the attribute test, capped at
  the attribute dice — a ruling by analogy with the Bod test (maintainer, 2026-12-14); confirm.
- **MPCP shots** (SR3 pp.228-230): blaster crashing the icon, ripper at 0, sparky crashing the persona, black IC when the decker dies — Rating vs MPCP
  (sparky MPCP + 2), Hardening raises the TN, Armor none, MPCP −1 per 2 successes. Black IC shoots at DOUBLE its Rating and a destroyed MPCP wipes the
  download; a decker's own Black Hammer/Killjoy does not (SR3 p.221). Sparky also jolts (Rating)M staged by the test's successes, Hardening off the Power
  (Stun, resisted with Body as the book's example does — see the report's question).
- **Black IC keeps the connection** when its icon goes down (SR3 p.230): the crash card says so, the IC's Rating counts +2 (the attack dialog pre-fills it),
  and dump shock waits for the jack-out. Lethal black IC acts as non-lethal against a cold ASIST (VR-Cold, Matrix p.109).
- **Trace** (Matrix pp.104-105): a hunt-cycle Attack Test (+1 TN per Redirect Datatrail success); the intruder tests Evasion vs the Rating; 1 net success locks
  on — location cycle = ⌊(10 + jackpoint Trace Modifier + Camo) ÷ net⌋ turns. The card offers `flags.The2ndChumming3e.traced`: proactive IC then attack at
  −1 TN and every System Test tally increase carries +1. A new Log On / Log Off clears it.
- **The Matrix book's new IC** (TODO 430, Matrix pp.103-109; all in `data/orthodox-ic.mjs`, flows in `SR3EOrthoIC.js`; the `Data Bomb`, `Pavlov`, `Scout`,
  `Cerebropathic Black IC`, `Psychotropic Black IC` types are on the sheet — the Orthodox IC has no pack):
  - **Data bomb / Pavlov** (Matrix pp.103-104): reactive, on a file or remote device; set off by a successful System Test to access it (or by attacking it in
    cybercombat, hit or miss), never by the tally. ⚔ asks what happened (accessed / attacked / defused). (Rating)D — Pavlov (Rating)M — damage with no Attack Test,
    Armor off the Power; the decker's own **🛡 Bod** click stages it down 1 per 2 successes, then the usual Matrix CM assign button. A data bomb crashes: its Rating
    on the tally (button; the decker may suppress it, +1 if traced). Pavlov stays armed, adds nothing, and needs MORE than ⌊Rating ÷ 2⌋ System Test successes or
    the access fails (no blast). Defusing (passcode / Disarm Data Bomb, Matrix p.98) does nothing and is not a crash. Only one bomb per icon (not enforced).
  - **Scout** (Matrix p.104): ⚔ offers a Probe Test (as probe IC), a **probing Attack Test** (Security Value dice; no damage, successes add dice up to its Rating) or a normal
    attack. The recorded bonus (`flags.The2ndChumming3e.scoutDice`, cleared on Log On/Off) pre-fills the next IC attack dialog's dice and is spent by it.
  - **Cerebropathic** (Matrix p.107) and **psychotropic** (Matrix p.108) are NON-lethal black IC variants (`OrthodoxBlackIC.kind` → nonlethal; the icon-down rules apply).
    Cerebropathic: when it knocks the decker out, the parting shot is at the brain instead of the MPCP — 2 × Rating vs the higher of Willpower and Intelligence, 1
    Stress Point per success (cold ASIST immune, ICCM filter half), each point placed on 1D6 (1-3 Int, 4 Will, 5-6 implant); buttons add the attribute Stress
    (`attributeStress`) or a random cyberware/bioware item's `stress` — chosen among the implants ticked **neurological** (`system.neurological`, `data/neuro-implants.mjs`, M&M p.8/p.38/p.71: wired to the brain or nerves; cultured bioware; not armour, lacing, filters, cyberlimb mods but the DNI), falling back to every implant WITH a warning when none is ticked; the GM edits the box on the item sheet, and the 0.10.0 migration ticks owned copies by name (sets only, never clears). Psychotropic: each hit offers the victim a Willpower Test vs Rating + Damage Level (+1 L … +4 D),
    −2 cold; a failure lists the four effects (cyberphobia, Judas, frenzy, positive conditioning), the detection and cure rules (Matrix p.109), and the GM-only
    **⚖ Offer the matching Edge or Flaw** (Phobia / Compulsive / Impulsive, via `SR3EEdgesFlaws.add`, origin `play`). Offered, never applied.
    **Scorched** (SRComp p.29, TODO 435): a decker with that Flaw is NOT offered the Willpower Test (`OrthodoxIC.psychoTestOffered`); the card says so, offers the Flaw button and a GM-only **🧠 Roll the Willpower Test anyway**
    (`pl.test: 'willGM'`), `psychoImplantedFor` implants whatever that roll gives, and `psychoCare` drops the monthly shrug-off (`monthlyTN: null`).
  - `sr-orthoic-cond-btn` carries `pl.test`: `bomb` and `will` are the decker's (`_isDeciderId`), `brain`, `flaw` and `willGM` the GM's.

### Orthodox host shutdown · Matrix p.112 (TODO 441)
Rules `data/orthodox-shutdown.mjs`, Foundry side `scripts/SR3EOrthoHost.js` (host side of the Orthodox Matrix). State is the host's `shutdown` flag
(`total, warnAt, elapsed, warned, down, aware`). The sheet's Shutdown alert or **Start shutdown** opens the window: ⌈Security Value ÷ 2⌉ dice added =
Combat Turns, 1D6 ÷ 2 (rounded up) = the warning turn. The GM ends each turn (card or sheet; the button carries the turn, so a stale one does nothing):
each unaware decker's Sensor vs the turns left (+ icon Condition Monitor, floor 2) in secret, then **Tell** is offered; the warning is whispered to
the deckers' owners; at the end each decker gets **Dump** (`_postOrthoDumpshock`, then log off). Cancel clears the flag and leaves the alert.

### Orthodox random paydata · Matrix p.50 (TODO 441)
`data/orthodox-paydata.mjs` (points and Mp per point by Security Code, 1D6 file defences, Worm Table Matrix p.116, 5,000¥ a point, 1 lost per unsold day);
**💰 Paydata…** on the Orthodox host sheet, kept in the host's `paydata` flag. The printed Blue defence row skips a 4 (read as scramble, marked `*`).

### Orthodox random sheaf, Nasty Surprises, step prompt · Matrix pp.113-116 (TODO 441)
`data/orthodox-sheaf-tables.mjs` (the Matrix book's tables; `orthodox-sheaf.mjs` stays the core book's ladder for the generator), **🎲 Random sheaf…** and
**☠ Nasty Surprise** on the host sheet. Rows are `{tally, event}` text — nothing creates IC actors. Readings are listed in the module header. ⚠ The IC
Rating Table's "4 or lower" column is mostly lost in the p.116 scan: 4 and 7 come from page 64 of Virtual Realities 2.0 (same table). Ultraviolet and grids are out.
**Passing a step:** `updateActor` on `orthodoxRunState.securityTally` (active GM) whispers the steps passed, with buttons for the alert (host and each
logged-on decker — the decker's `alertLevel` is what raises System Test TNs) and the shutdown.
### Orthodox IC options · TODO 441 — *Matrix pp.83-87*
Rules `data/orthodox-ic-options.mjs` (`OrthodoxICOptions`); data `system.orthodoxOptions` / `system.orthodoxCascade` on the IC; the Orthodox IC sheet edits them.
Changes show as named lines and pre-fill editable fields. Illegal pairs (shield + shift, both experts, penetration + chaser) are applied and warned.
- **Armor** Power −2 on the IC's Damage Resistance Test (−4 vs an area utility). **Shield** / **Shift** +2 TN to hit: penetration beats shield (shift +4), chaser beats shift (shield +4).
- **Expert offense / defense** 1-3: ±1 die on the IC's Attack Tests and the opposite on its Damage Resistance Tests (floor 1 die, our reading).
- **Cascading** (proactive): miss → +1 attack dice; hit resisted or neutralised → +1 Rating; each capped by the Cascading IC Table (Blue +1, Green 25% or 2,
  Orange 50% or 3, Red 100% or 4, higher; fractions drop — our reading). GM-only offer button on the result cards (cybercombat, crippler/ripper, trace).
- **Trap** (`trapLinks`): crashed by a hit or by the GM filling the monitor → whispered GM offer to deploy the linked IC.
- **Party cluster** (`partySize`): IC attacks at +1 TN per other piece; TN to hit +pieces (not area). Grouping, the SV × 2 Rating limit and activation are stated, not enforced.
- Not built: IC **sensitive** and **optimization**, design ratings. Slow gets no option modifiers (it is an Opposed Test, not a test to hit).

### Matrix generator · TODO 128
Two GM buttons in the Actors directory — **🎲 Generate Host** and **🎲 Test Scenario** (`scripts/SR3EMatrixGenerator.js`,
rules in `scripts/data/matrix-generator.mjs`, `tests/matrix-generator*.test.mjs`). A dialog shows rolled, editable numbers with
a 🎲 Re-roll; nothing is created until Create. **Orthodox:** Security Value and the five subsystems from the Host Rating
Table (SR3 p.205; Blue Easy, Green/Orange Average, Red Hard is a suggestion only — the book gives no pairing). **Defragged:**
rating, tier and Memory (rating × 500, MDF p.24), and a proposed IC set from `AGENT_IC` that fits the Memory; Gray/Black IC
raise a Mainframe Support warning and the generator never ticks it. Play hosts leave IC unassigned to Trigger Steps; the
scenario spreads them over TS 1… and adds a VR-Hot decker logged in (Defragged: deck + Hacking; Orthodox: deck stats +
`orthodoxRunState`). Everything generated carries `flags.The2ndChumming3e.generated`. **Orthodox play hosts** get IC and Trigger Steps from `data/orthodox-sheaf.mjs` (SR3 p.211-212): steps add 1D6 ÷ 2 (rounded up) + Blue +4 / Green +3 /
Orange +2 / Red +1; no alert runs reactive IC (Probe, Scramble, Tar Baby), passive alert (the 3rd step) proactive white/gray (Crippler, Ripper,
Blaster, Killer), active alert (the 5th) Killer/Blaster/Sparky. Counts per code and the type lists are a starting point (the book fixes neither);
IC Rating ramps from Security Value − 2 up to the Security Value (the maintainer, 2026-11-19). Black IC is a type on the sheet (above) but the generator does not place it.

### Orthodox decker interface · Matrix pp.18-21, p.26, p.109 (TODO 441)
Rules `data/orthodox-asist.mjs` (`OrthodoxAsist`), Foundry side `scripts/SR3EOrthoAsist.js`, `tests/orthodox-asist.test.mjs`. Orthodox only.
Ticks on `system.orthodoxDeck.{pureDNI, realityFilter, filterBorrowed, trodes, iccm, noRas}`; `realityFilter`, `trodes` and `iccm` are
`null` until saved and follow an item's name (`toggleAsist` writes the flipped figure).
- **Initiative is VR-Hot only** (the maintainer's ruling). The book gives pure DNI, the filter and trodes to cold ASIST too: not applied.
- Pure DNI: Intelligence as Reaction, +2 and +1D6. Filter: +2 and +1D6, MPCP −1 (Hacking Pool, persona limits); someone else's: no bonus, +2 TN
  on Matrix tests. Trodes: the whole Matrix Reaction halved (round down, min 1), at most 2D6. Response adds its usual +2 and +1D6.
- **RAS** (Matrix p.19): VR = +8 physical and Perception; `noRas` = +8 Perception, +4 all else. Pre-filled and named in the roll windows, ranged, melee,
  throws; never on Damage Resistance. "Physical" = Body, Quickness, Strength, Reaction and their skills. Vehicle flows are not touched.
- **ICCM**: black IC (both kinds) and sparky offer Body AND Willpower resistance (player keeps the better); jack-out TN −2. No help against
  psychotropic effects. **Jack out** (SR3 p.230): the black IC card's button, Willpower vs Rating (+2 icon down), Hacking Pool allowed (Matrix p.26).
- Not built: −1D6 Initiative while talking to the physical world (SR3 p.223), sculpted systems against a filter (Matrix p.42), switching delays.

### Matrix Condition Monitor
- 10 boxes, click-to-toggle; *"When an icon achieves 10 boxes of Overload Damage, it crashes"* (MDF p.26).
- **Penalties: +1 TN from box 1, +2 from box 3, +3 from box 6, +4 at box 10** — MDF p.12's table, read from
  the page image in the 0.6.3 rules check (`MdfRules.matrixCMPenalty`). Until 0.6.3 the code used 3/6/8.
- **Hacking Pool is Intelligence + ⌊MPCP ÷ 3⌋** under Defragged (MDF p.11, `MdfRules.hackingPool`) — ⚠ Orthodox uses
  SR3 p.207's ⌊(INT + MPCP) ÷ 3⌋; `HackingPool.forRuleset` picks (TODO 275).
- Not yet a separate track on the host sheet.

### Sys/Sec modifiers  · *MDF p.15*
| Condition | Modifier |
|-----------|---------|
| Hardlined via a datajack or trodes | −2 |
| Operating in a Tortoise Terminal | +2 |
| Maintaining real-time communication with meat world associates | +1 |
| Circumstantial — Matrix noise, jamming, wound modifiers | ±1-4 |

Only Tortoise +2 is applied (`MdfRules.tortoisePenalty`; MDF p.10 extends it to cybercombat); the rest go in the dialog's TN by hand.

### Host sheet (`SR3EHostSheet.js`)
- Changing `securityTierName` fills `securityTierColor` and `securityTierThreshold`.
- Overwatch track: 10 boxes (green→amber→red→gold), box 10 = Convergence (gold border).
- Default topology: SAN (top) → SPU (centre) → SN (left) / DS (right) / CPU (bottom); I/O (upper right) off SAN.
- Shapes: SAN rectangle, SPU hexagon, DS square, **SN circle**, CPU doubleHexagon, I/O triangle.

### 💻 Deck designer and 📀 programming calculator · TODO 322 / 323 — *MDF p.13, p.33, p.37; Matrix pp.78-79*
Rules `scripts/data/deck-design.mjs` (`DeckDesign`, `ProgramDesign`), window `scripts/SR3EDeckDesigner.js`, web tabs
`scripts/data/deck-designer-view.mjs`. Defragged only so far (the maintainer, 2026-11-24).
- ⚠ **MDF has no build-from-parts rules** — the designer PRICES a deck: MPCP (R²×8 Mp) × 300¥ + Firewall (R²×8 Mp) × 200¥ +
  Response L1 12,000 / L2 60,000 / L3 300,000¥ (MDF p.33). Reproduces the Fuchi CDT-1000's 35,200¥. Limits (MDF p.13) warn only.
  Memory above MPCP × 500 has no book price — the GM types one. The card's ✅ / 🎁 are the GM's; nothing is written before.
- **Agents** (MDF p.37): multiplier 1 + 1 per skillsoft + each utility's multiplier; TN = rating; 30 days ÷ successes.
- ⚠ **Utilities borrow the Matrix sourcebook's test** (MDF gives none): TN = rating, Mp days ÷ successes, plan −1/success, no
  plan +2, double memory −2, mainframe Blue −1 … Red −4, floor 2 — flagged on every card. Rolled through `rollThen`.

## Data searches — the Search Test · *Matrix pp.129-131* (TODO 441)

🔎 **Data search** on the sheet's Matrix tab, **both rulesets** (nothing in it depends on the ruleset: skill,
Intelligence, contacts and the interface used). Legwork's core-book *Search the Matrix* (SR3 p.254) is separate and
stays. Rules: `scripts/data/data-search.mjs`; window and card: `scripts/SR3EDataSearch.js`.

- Computer (Search Operations), no Hacking Pool. Simple 4 / 1D6 h / free · Standard 5 / 2D6 h / 10¥ h ·
  Detailed 8 / 1D6÷2 days / 25¥ h. Table Matrix p.131 is an image — render it, don't trust text extraction.
- Specific database (11 samples) or general Matrix; fees are general only. Half INT searches at once, +1 each extra.
- Frame/agent help is a typed number (frames are not built).
- Readings (the page is open): extra = successes − 1, divide time by the number spent (one saves nothing); grids
  +N for N ≥ 2; time multipliers do not stack (RI ≤1 ×2, terminal ×2, Tortoise ×3); a day = 24 h for fees.
- ⚠ **Offer, never apply**: nuyen moves only on 💴 (owner or GM, confirmed, claimed on the message).
- 👂 is the Companion's Wrong Party Test (`SR3EContactRules`), with the Matrix book's dice: 1D6 specific, 3D6 general, +2D6 via a
  data haven contact (Matrix p.129); TN 6, or 10 at a low profile.
