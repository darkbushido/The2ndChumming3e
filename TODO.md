# TODO

Durable backing store for the work list. Same principle as `audit/combat-audit.md`:
**this file is the progress**, not a cache. The in-session task list is ephemeral —
update this file when items change, and rebuild the task list from here.

Every file:line citation below was verified against the code at time of writing
(2026-08-04 onward; branches `Shadowfork` then `socket-combat`). Verify before
relying on any of them.

**Numbers are stable identifiers, not an order.** They are referenced from other
entries here, from ~30 commit messages and from CLAUDE.md, so they are never
reassigned. **This file holds only open work.** When an item is finished, put ✅ in its
heading with the commit that closed it and run `npm run todo:archive`: it moves to
[TODO-DONE.md](TODO-DONE.md) with its number, links to it are rewritten, and the Contents
table below is regenerated — do not edit the table by hand. Grouping is by *kind of work*
(the `###` headings); a new item goes under its group.

## Where 0.10.0 stands — 2026-12-02

**0.10.0 is the Matrix release; 0.9.2 was never released and ships inside it.** Merged on `main`: the
Matrix Defragged host run ([#120](TODO-DONE.md#120)), IC damage ([#292](TODO-DONE.md#292)), Black IC and
Overwatch ([#128](TODO-DONE.md#128)), the Defragged host map ([#307](#307) phase 1), the deck designer and
programming calculator ([#322](TODO-DONE.md#322), [#323](TODO-DONE.md#323)), visible threat
([#321](TODO-DONE.md#321)), the record-sheet Condition Monitor ([#324](TODO-DONE.md#324)), token vision
([#325](TODO-DONE.md#325)), and the hacking guide.

**Merged since the audit:** drones from a deck ([#231](TODO-DONE.md#231)), Legwork ([#268](TODO-DONE.md#268)), one primary
drone ([#237](TODO-DONE.md#237)). **Before the release:** the 0.10.0 rules check (TODO 121), release notes for the new
features, TODO 316's ✅, and the live checks left in [#93](TODO-DONE.md#93).

**From 0.6:** [#47](TODO-DONE.md#47) · [#48](TODO-DONE.md#48) · [#49](TODO-DONE.md#49) · [#18](TODO-DONE.md#18) · [#124](TODO-DONE.md#124) · [#127](TODO-DONE.md#127) are done (#49's live pass is [#376](#376)). Still open: [#7](#7) — the
ranged e2e spec (fire mode → recoil → dodge → soak), being written now.

## Contents

**91 open.** 320 done — see [TODO-DONE.md](TODO-DONE.md).

| Group | Open |
|---|---|
| 🔴 Confirmed bugs, still open | [217](#217) Ploder's Karma Pool is 9 after only 34 Karma<br>[294](#294) Little Black Book contacts' alphaware ships as Standard grade — *LBB pp.40-67*<br>[350](#350) The action-ledger spec loses charges at random after the six-branch merge, and Player2 throws an `'in'` error (provisional number)<br>[351](#351) e2e specs leave a started combat behind when a run is killed (provisional number)<br>[353](#353) Picking a level drops a gear item's "At the table" note (provisional number) |
| 📕 Rules not implemented | [196](#196) Healing takes time — record the result, apply it when the time has passed<br>[209](#209) Barrier Ratings on map walls, and blasts that open ½-metre holes<br>[219](#219) Magic in the Shadows: the Good Karma uses<br>[232](#232) The Karma award table<br>[233](#233) Rockets and missiles<br>[236](#236) Magic Loss checks for the other triggers<br>[238](#238) Spells on vehicles: Body and half Armor on the Object Resistance<br>[239](#239) Shock Glove charges<br>[269](#269) Go over contacts — SR3's Level 1-3 against the system's Loyalty and Connection<br>[282](#282) Vehicle weapons fire with no recoil<br>[308](#308) Side-firing fixed mounts: recoil onto Handling and a Crash Test<br>[312](#312) Insect spirits — what the first cut leaves out (MitS p.127-137)<br>[315](#315) Blood spirits — summon them (MitS p.133-134)<br>[343](#343) Drug rules — the book-vs-book questions for the maintainer (provisional number)<br>[357](#357) Invisible against SR3's senses — thermographic, astral, ultrasound (provisional number)<br>[365](#365) Rockets and missiles: what TODO 233 did not cover (provisional number)<br>[367](#367) Weapon damage beyond the gas vent — remainder of [#278](TODO-DONE.md#278) (provisional number)<br>[368](#368) Gyros not modelled, and #18's last live steps — remainder of [#18](TODO-DONE.md#18) (provisional number)<br>[369](#369) Foci, ritual sorcery and conjuring extras — remainder of [#176](TODO-DONE.md#176) (provisional number)<br>[389](#389) Magical groups: finding one, resources and dues, patrons — remainder of 378 (provisional number)<br>[390](#390) Movement modifiers outside the ranged window — remainder of #373 (provisional number)<br>[391](#391) Credstick grades limit what a stick can pay — remainder of #374 (provisional number)<br>[392](#392) Anchoring and anchor foci — split from 379 (provisional number)<br>[393](#393) Possessing — split from 379 (provisional number)<br>[394](#394) Metamagic extras — remainder of 379 (provisional number)<br>[396](#396) Giving up a geas for good (provisional number) — remainder of [#380](TODO-DONE.md#380)<br>[397](#397) The magician adept's Magical Power (provisional number) — remainder of [#380](TODO-DONE.md#380)<br>[399](#399) The thesis ordeal's formula test — remainder of 381 (provisional number)<br>[400](#400) Learning a metamagic technique by astral quest — remainder of 381 (provisional number)<br>[401](#401) Learning spells: what #382 left — the live pass and two bonuses (provisional number) — remainder of [#382](TODO-DONE.md#382)<br>[403](#403) Orthodox cybercombat: the icon rules 388 did not apply — remainder of #388 (provisional number)<br>[404](#404) Orthodox IC that does not fight like killer IC — found in 388 (provisional number)<br>[405](#405) Orthodox cybercombat: maneuvers and the other offensive utilities — found in 388 (provisional number)<br>[406](#406) A spell against a vehicle: the cast TN and area spells are not p.150's (provisional number) — found building [#386](TODO-DONE.md#386)<br>[407](#407) An elemental spell against a vehicle is not reduced (provisional number) — found building [#386](TODO-DONE.md#386)<br>[408](#408) A mana spell on an astral barrier or focus is not resisted with its Force (provisional number) — found building [#386](TODO-DONE.md#386)<br>[520](#520) The Sling Shot rolls Throwing Weapons; the book lists it with the projectile weapons (provisional number)<br>[521](#521) A fallen wall takes its Barrier Rating off a vehicle's already-halved blast Power (provisional number) |
| 🪄 Spells & drugs | [311](#311) Magic-circle and lodge tiles for summoning and other magical work<br>[387](#387) Calendar drives astral projection and sunrise/sunset — remainder of [#371](TODO-DONE.md#371) (provisional number) |
| 🖥 Matrix | [307](#307) A visual host map — Defragged first, then Orthodox |
| ✨ Features & UI | [105](#105) Tie vehicle passengers to the Rideable module<br>[204](#204) Chunky Salsa ignores the map — asks the GM to draw walls the scene already has<br>[256](#256) Show which cyberware goes inside a cyberlimb<br>[262](#262) Meet the contact — a name and a face for a Little Black Book archetype<br>[300](#300) Weapon designer as a shop — chips, picture cards, misfits, per-model art (follow-up to TODO 298)<br>[302](#302) 🖨 Print a character sheet<br>[303](#303) Export a character to Nullsheen JSON<br>[313](#313) Knockdown "driven back" — a one-click move that does not turn the token (SR3 p.124)<br>[355](#355) 🖨 Print sheet as the book's Character Record Sheet — a filled, editable PDF (reworks [#302](#302))<br>[358](#358) 🏁 Chase tracker: a range-band strip (provisional number)<br>[360](#360) Gunsmithing in play — designer, sheet and FCU (remainder of [#279](TODO-DONE.md#279)) |
| 🧪 Live checks | [328](#328) Walk #267's step 3 from Player2's seat<br>[334](#334) Sample characters: the steps the e2e spec does not reach — remainder of [#274](TODO-DONE.md#274)<br>[337](#337) Vehicle mods: drones, and the steps a spec cannot reach — remainder of [#265](TODO-DONE.md#265)<br>[338](#338) Vehicle Designer: the steps the e2e spec does not reach — remainder of [#287](TODO-DONE.md#287)<br>[349](#349) Vehicle Designer: the two maintainer-eye steps — remainder of [#297](TODO-DONE.md#297) (provisional number)<br>[366](#366) Walk the mod items live, and the combo imaging scope — remainder of [#259](TODO-DONE.md#259), [#266](TODO-DONE.md#266), [#276](TODO-DONE.md#276) (provisional number)<br>[376](#376) TODO 49's live pass — Foundry was not running when it was built (provisional number)<br>[385](#385) TODO 370's live pass — Foundry was not used when it was built (provisional number)<br>[398](#398) TODO 375's live pass — the Cannon Companion two-weapon rules in a live client (provisional number)<br>[402](#402) TODO 383/384's live pass — Foundry was not used when they were built (provisional number) — remainder of [#383](TODO-DONE.md#383), [#384](TODO-DONE.md#384)<br>[409](#409) TODO 386's live pass — Foundry was not used when it was built (provisional number) |
| 🎨 Art & icons | [184](#184) Adept powers: a meditating figure with an aura<br>[332](#332) Weapon icons: vehicle weapons by mount — remainder of [#182](TODO-DONE.md#182)<br>[361](#361) Ammunition tips: re-approve the icon baseline and judge the colours — remainder of [#331](TODO-DONE.md#331) (provisional number)<br>[362](#362) Armour pictures: pick keepers and look at them live — remainder of [#306](TODO-DONE.md#306) |
| 📦 Content gaps | [9](#9) Re-add the archived fan books and conversions<br>[19](#19) Convert the SR3 GM Screen into a compendium — as data, not page images<br>[83](#83) Mr Johnson's Little Black Book<br>[91](#91) Core gear that ships nowhere — eight item types with zero documents<br>[92](#92) Repeat the gear audit for the other default-on books<br>[117](#117) Every shipped document must carry a book and page<br>[187](#187) Gear descriptions — paraphrased from the books<br>[240](#240) Pack clean-up: truncated vehicle names, aircraft typed as cars<br>[286](#286) Pack data no book in the library can verify<br>[326](#326) Split or retype the Little Black Book's 12 compound gear stubs<br>[359](#359) Three France vehicle mods are not described (provisional number) — remainder of [#320](TODO-DONE.md#320) |
| 🔧 Tooling & infrastructure | [7](#7) Expand test coverage for combat, initiative and pools<br>[121](#121) Check the code's rules against *sr3-guides* on every version bump<br>[295](#295) `patch-johnson-stats.mjs --check` churns the checkout's LevelDB<br>[327](#327) Import one real generator export per metatype |
| 🧹 Housekeeping | [6](#6) Open upstream bugs and PRs for the pushed non-Shadowfork branches<br>[85](#85) Review `devdrawdiy/sr3e` for functionality we lack<br>[130](#130) Store implant names plainly, with the rating only in the field<br>[344](#344) The one-off GM tool that clears what sidebar NPCs collected — keep, ship, or drop? (provisional number) |
| 📌 Notes & parked | combat-audit questions · known drift · ODM/MDF |

### 🔴 Confirmed bugs, still open

## 217. Ploder's Karma Pool is 9 after only 34 Karma — **reported on prod, 2026-10-11**

**Group:** 🔴 Confirmed bugs, still open · **Systems:** karma

Observed: Ploder shows **Karma Pool 9** having been awarded **34 Karma** in total. Expected (SR3 p.244:
*"each character starts with 1 Karma Pool"*, plus every twentieth point, tenth for humans):
**4** if human (1 + 3), **2** otherwise (1 + 1). Not investigated yet. Check Ploder's 📒 Ledger
for where the pool points came from (awards, manual edits, import, a refresh that adds instead of
resetting) and their `totalKarma` and metatype. This is a bug fix, so it goes on `main`.

**Partly fixed, `3d218466`:** the character importer was a likely source. It never set Total Karma, so
the system's next award re-crossed the pool threshold from 0 and granted points again; it also took
Good Karma without spending and brought burned pool back. Fixed for new imports. **Still open:**
confirm Ploder's actual cause from their 📒 Ledger and `totalKarma`, and set their numbers by hand;
existing imports keep their old figures. On prod, delete the world's "Import … character" macro so
the system recreates it with the fix.

## 294. Little Black Book contacts' alphaware ships as Standard grade — *LBB pp.40-67* — **found 2026-11-08 (TODO 84)**

**Group:** 🔴 Confirmed bugs, still open · **Systems:** packs, cyberware

The Mercenary's book cyberware is all alphaware ("Cyberware (all Alphaware):"); the Corp Bodyguard's and SWAT Team
Member's books say alphaware too. The contacts pack ships them as Standard grade, so Essence and cost read wrong.
TODO 84 did not audit grade. Check each against the page, fix `packs-src` and the generator, and migrate copies in
worlds (exact old grade only).

<a id="295"></a>

## 350. The action-ledger spec loses charges at random after the six-branch merge, and Player2 throws an `'in'` error (provisional number) — **found in the TODO 340 fixes round, 2026-12-04**

**Group:** 🔴 Confirmed bugs, still open · **Systems:** e2e, initiative

Every test in `tests/e2e/action-ledger.spec.mjs` passed at `18cf7d8e`. At `9357af11` and `00fbbbde` (main `c58b7125` plus the TODO 340 fix) three of the eight tests failed in each run, and a different three each time. Every failure was the same: the ledger recorded no charge (Simple or Complex = 0), and once a Manabolt was charged to the Mark instead of the Shooter.
In the same runs Player2's page threw `Cannot use 'in' operator to search for 'turn' in undefined` several times. The `updateCombat` hooks in `scripts/sr3e.js` (`'turn' in changed`) are the candidates, but nothing in 08ce8569..c58b7125 touches them.
Next: run the spec at `c58b7125` itself, capture Player2's stack, and if main fails too, bisect the merged branches.

**Found (live, 2026-12-04):** main `c58b7125` without the 340 fix fails the same way (4 of 8), so this is not the 340 fix.
- The `'in'` error is Foundry core's own: `CombatTracker._onRender` (foundry.mjs:139662) runs `"turn" in data` on a `renderData.find(...)` that finds nothing. That happens when the combat being updated is not the one this client views.
- The same view mismatch drops charges: `SR3EActionLedger.activeFor` looked only at `game.combat`, so a player viewing another combat had their actions silently uncharged.
- Fix on `claude/fix-reload-340`: with no combat given, `activeFor` tries every started combat, the viewed one first. Unit test in `action-economy`; mutant `ledger-only-viewed-combat`.
- The leftover in the world now is combat `3OwBCAfZoJ9b0FeM` on "Low garage / chop shop · seed 1 · zone C": active, started, two Unknown Combatants, created 2026-12-04 00:46 local. It came from this spec's `--last-failed` rerun, which was force-killed, so its `afterAll` never deleted the combat. It did not exist during the first failing run, which must have met a different leftover (unconfirmed). Left in place for the maintainer; cleanup is [#351](#351).
- Live at `3d2f1d5f`, with that leftover still in the world: all 8 tests pass (16 min). Foundry's tracker `'in'` error still prints, which is harmless.

## 351. e2e specs leave a started combat behind when a run is killed (provisional number) — **found in the TODO 350 slot, 2026-12-04**

**Group:** 🔴 Confirmed bugs, still open · **Systems:** e2e

`action-ledger.spec.mjs` and `end-turn.spec.mjs` create an active, started combat and delete it only in `afterAll`. A killed or timed-out run leaves the combat behind. Its combatants point at swept `__TEST` actors, and it becomes every client's `game.combat`. Before #350's fix this silently swallowed later runs' charges.
Leftover now: `3OwBCAfZoJ9b0FeM` (see #350). Fix: each spec's `beforeAll` deletes combats whose combatants are all missing or `__TEST` actors, and creates its own combat with `active: true` so the next spec doesn't inherit someone else's view. Then delete the leftover.

## 353. Picking a level drops a gear item's "At the table" note (provisional number) — **found in the TODO 310 live check, 2026-12-04**

**Group:** 🔴 Confirmed bugs, still open · **Systems:** gear

On a world **Virt Instr Gen.**, the sheet's Level dropdown (Level 7) set the right price but the description lost its
`sr3e-gear-note` ("At the table / In this system"). `ModRatings.ratingChange` replaces the description with the table row and
calls `ModDescriptions.keepNote`, which carries only the `sr3e-mod-note` div (`NOTE_RE`, `scripts/data/mod-descriptions.mjs:20`)
— not `sr3e-gear-note` (nor, likely, `sr3e-ware-note`). Every rated gear item whose levels carry a description is affected
(🛒 Buy gear's `withLevel` too). Wanted: keepNote keeps any of the three notes; a unit test and a mutant. Not new with 310.

### 📕 Rules not implemented

## 196. Healing takes time — record the result, apply it when the time has passed — **requested 2026-09-27**

**Group:** 📕 Rules not implemented · **Systems:** drugs-healing

Today guided healing (`SR3EHealing`) can be done all at once: the
roll gives a healing time and the wound can be lowered straight away. Handy, but the GM needs a way
to say *"this is the result, and it lands when that much time has gone by"* — the heal is pending
until time passes. Pairs with [#190](TODO-DONE.md#190) (a month going by). This is a feature, so it goes on a branch.

## 209. Barrier Ratings on map walls, and blasts that open ½-metre holes — **requested 2026-10-11**

**Group:** 📕 Rules not implemented · **Systems:** ranged, damage

Map walls stop a grenade today (`SR3EActor._wallBetween`, TODO 149), but they have no Barrier
Rating. The 🧱 "wall fell" dialog asks the GM for one each time, and nothing changes the wall
afterwards. Wanted:

- **A Barrier Rating per wall.** Store it in a system flag on the WallDocument
  (`flags.The2ndChumming3e.barrierRating`, plus the material), with a field added to Foundry's wall
  config dialog through its render hook. Add a bulk set: select walls, pick a material from the
  Barrier Rating Table (SR3 p.124, `SR3E.barrierRatings`). Add a scene default for walls nobody set.
- **Read it, don't ask.** The 🧱 "wall fell" dialog (`handleBlastWallFell`) and Chunky Salsa
  ([#204](#204)) take the rating from the wall that blocked the blast. It stays editable in the
  dialog.
- **Apply the Barrier Effect Table (SR3 p.124) to the wall, by GM click.** Offer, never apply: the
  card offers the result and the GM clicks.
  - Power ≥ ½ the rating: the wall is damaged. Write rating − 1 back to the wall.
  - Power > the rating: for every increment of ½ the rating by which Power exceeds it, open a
    **½-metre hole** and reduce the rating by 1. Make the hole by **splitting the wall segment**
    around the impact point (the collision point `_wallBetween` returns) into two walls with a
    gap. Don't delete or disable the whole wall. Several increments widen the one hole.
  - Make it reversible: record the original segment on the new walls' flags so the GM can restore it.
- Wall writes are GM-only; the 🧱 button already is.
- Put the pure parts in `scripts/data/`: the effect-table outcome (holes, new rating), and the
  segment split (impact point, hole width in scene units, clamping at the wall's ends, a wall
  shorter than the hole). Unit-test them and add mutants; the live split goes in a Foundry
  checklist step.
- **Ask the maintainer:** whether doors and windows take a rating; what happens when the hole
  reaches a wall's end or a wall is shorter than ½ m; and whether a hole lets later blasts and
  line of sight through (it should, as walls are just gone there).

Related: [#204](#204) (Chunky Salsa reads map walls) and "chunky-salsa wall strength" in
[#176](TODO-DONE.md#176). This is a feature, so it goes on a branch.

**Shooting a barrier — added 2026-10-18 from the 0.7.0 rules check** (`rules/weapons.md#94`, `#95`, `#97`).
The weapon flow has no barrier target at all; the only barrier code is the GM's 🧱 Barrier Damage calculator
(`_openBarrierDamageCalculator`, `sr3e.js`) and the grenade wall button. When a gun can target a barrier, the
ammunition rules apply (SR3 p.116): **APDS** halves the Barrier Rating; **explosive / EX-explosive** make the
attack TN twice the Barrier Rating and the barrier takes damage as at half its rating; **flechette** doubles
the Barrier Rating.

## 219. Magic in the Shadows: the Good Karma uses — **requested 2026-10-11, from the Karma audit**

**Group:** 📕 Rules not implemented · **Systems:** karma, magic

The audit of 2026-10-11 (branch `feature/karma-uses`, [#220](TODO-DONE.md#220)) built the core book's Good Karma
uses: Power Points (p.168), learning spells (p.180), bonding foci (p.190). Magic in the Shadows adds
many more, none of them modelled. Each needs its rule checked in the MitS PDF and cited by printed
page (the page numbers below are PDF pages, found by a text search, not yet verified):

- **Initiation**: the Karma cost by grade, reduced by ordeals and by a magical group (PDF ~59-64).
  `initiateGrade` already exists on characters and NPCs.
- **Magical groups**: 3 Karma to join (PDF ~66).
- **Quickening** and **anchoring** spells: Karma to make them permanent (PDF ~37, ~71-73, ~78-79).
- **Foci beyond the core table**: enchanted first bonding, anchoring foci, shielding foci (4 × Force)
  (PDF ~43-46).
- **Spirits**: watchers (Karma per week), binding by paying Karma equal to Force (PDF ~89, ~99-101),
  ally spirits (the ally formula and its Karma cost, PDF ~108-113), and Good Karma given to free
  spirits (PDF ~115-121).

They belong in the Spend Karma calculator's **Magic** section beside the core ones, with
`ledgerRevert` so the GM's ↺ ([#212](TODO-DONE.md#212)) can undo them. Pure costs go in
`scripts/data/karma-uses.mjs` (`GoodKarma`). This is a feature, so it goes on a branch.

## 232. The Karma award table — **found in the 0.7.0 rules check, 2026-10-18**

**Group:** 📕 Rules not implemented · **Systems:** karma

**SR3 p.244:** team Karma (survival, success, danger) and individual awards (good roleplaying, guts, smarts,
motivation, right place / right time, surprise, humour and drama), with the 12-point ceiling for one run. Today the
GM types a number into Award Karma / Session Rewards (rules check `rules/karma.md#13-22`). Wanted: the table as
tick-boxes that total a suggestion the GM can edit. Also not modelled from the same page: Good Karma is spent
**between adventures** with training time (p.244-245, `#25`), the Open Test Karma re-roll
(`KarmaPool.openTestRerollCost` exists, nothing calls it, p.246 `#71`), and Karma Pool committed to extended
actions (p.248, `#74`).

## 233. Rockets and missiles — **found in the 0.7.0 rules check, 2026-10-18**

**Group:** 📕 Rules not implemented · **Systems:** ranged, gear

**SR3 pp.279-281:** anti-personnel, anti-vehicle and high-explosive rockets and missiles (16D, blast −1/.5 m,
−8/m, −1/m), missile Intelligence as targeting circuitry. None ship in the SR3 packs, and the launcher flow has no
rocket/missile path (rules check `rules/weapons.md#101-109`). Wanted: the items, and the attack using the blast
rules the grenade flow already has, with missile Intelligence added.

**Built, waiting on the pack build** (2026-12-08): `scripts/data/rocket.mjs`, the attack flow and the six items in
`packs-src/`. Left: `npm run packs:build` with Foundry closed, then TESTING.md §127. Remainders are [#365](#365).

## 236. Magic Loss checks for the other triggers — **found in the 0.7.0 rules check, 2026-10-19**

**Group:** 📕 Rules not implemented · **Systems:** magic, adepts

The Magic Loss check itself is right (2D6 at or under Magic, a 2 always loses — SR3 p.160, `MagicLoss.lost`), but
only the healing flow (a Deadly wound, an Awakened patient treated without the +2) calls for it. The book also calls
for it on **drug abuse**, **disruption in astral combat** (SR3 p.175, "must immediately check for Magic Loss"),
and **straying from a totem's path** (rules check `magic/physical-adepts.md#15`). Today the banishing card and the
drug text only say "check for Magic Loss". Wanted: each of those offers the check as a button, never rolled for the
player.

## 238. Spells on vehicles: Body and half Armor on the Object Resistance — **found in the 0.7.0 rules check, 2026-10-19**

**Group:** 📕 Rules not implemented · **Systems:** magic, vehicles

**SR3 p.182-183:** a spell cast on a vehicle adds the vehicle's **Body** and **half its Armor** to the Object
Resistance target number. The Object Resistance Table is in (`SpellTarget`, 0.7.0) and the card states the Body and
Armor, but they are not added (rules check `magic/spellcasting.md#51`). Wanted: added to the TN, shown in the breakdown,
GM-editable.

## 239. Shock Glove charges — **found in the 0.7.0 rules check, 2026-10-19**

**Group:** 📕 Rules not implemented · **Systems:** melee, gear

**SR3 p.276:** the glove *"can be discharged 8 times"* and then recharges for an hour; the M&M Shock Hand recharges
after 12 uses (M&M p.42). The stun and the extra 7S Stun are in (0.7.0); the charges are only stated (rules check
`rules/weapons.md#143`). Wanted: a charge count on the item that a hit spends, with a warning (never a refusal) at 0.

## 269. Go over contacts — SR3's Level 1-3 against the system's Loyalty and Connection — **requested 2026-10-25**

**Group:** 📕 Rules not implemented · **Systems:** karma

Found building [#268](TODO-DONE.md#268)'s Legwork tool. SR3 rates a contact by **Level** — 1 standard contact, 2 buddy, 3 friend
for life *(SR3 p.255-256)* — and the level is what the rules read: Level 2 gives the runner **+1 die** on Etiquette
Tests for information, Level 3 **+2** *(p.256)*, and the Opposed Intelligence (6) / Willpower (5) / Willpower (6)
Tests for what the contact remembers or refuses to tell about the runner are by level too. The system's `contact`
item stores **Loyalty and Connection, 1-6** (`ContactData`), which are not SR3 fields at all — there is no Level
anywhere. To settle with the maintainer:
- **How Level relates to Loyalty / Connection** — a stored Level field, a Level derived from Loyalty, or Loyalty and
  Connection retired (a migration for existing contacts either way).
- **Which rating drives the bonus dice.** The book has one number (Level); Loyalty is the obvious analogue, but
  Connection (how much the contact can find out) is a different question the book answers with the contact's
  archetype and the GM's judgement *(p.255, Appropriate Contact Restrictions)*.
- **Not every contact is an actor.** Most are bare items with no stats; only those linked to a Little Black Book
  archetype (`archetypeUuid`, [#83](#83)) or met as an NPC (`npcUuid`, [#262](#262)) have Charisma,
  Intelligence and Etiquette. The legwork fee *(C × I × 50 ÷ successes, p.254)* and the contact's own
  ear-to-the-ground Etiquette Test need them — so the GM types them for a bare contact. Whether contacts should
  always carry (or point at) stats may need to change.

⚠ **The stopgap until then:** the Legwork dialog lets the GM pick the Level (1/2/3), defaulted from Loyalty capped at
3 (`Legwork.levelFromLoyalty`, `scripts/data/legwork.mjs`) — the maintainer's call, 2026-10-25.

## 282. Vehicle weapons fire with no recoil — **found 2026-10-27**

**Group:** 📕 Rules not implemented · **Systems:** ranged, vehicles

Building weapon mounts (TODO 234): a firearm on a vehicle fires through the personal fire dialog and now takes its mount's recoil
(fixed and turret halve, pintle RC 2, ring RC 6 — R3R pp.136-140). A **vehicle weapon** (autocannon, railgun, vehicle laser…)
fires through `SR3EItem.rollVehicleWeapon`, which has no fire-mode step and no recoil at all, so a burst from a turret autocannon
costs nothing. **Wanted:** read R3R's vehicle-weapon firing rules (modes, recoil, gunnery-recoil adjusters p.137) and give that
roll the same recoil, mount and all. The maintainer chose to keep it out of the mounts slice (2026-10-27).

## 308. Side-firing fixed mounts: recoil onto Handling and a Crash Test — **found in the 0.9.0 rules check, 2026-11-19**

**Group:** 📕 Rules not implemented · **Systems:** vehicles, ranged

SR3 p.307: a fixed mount fires in a fixed arc; a **side-firing** fixed mount adds its recoil to the
vehicle's **Handling** and forces a **Crash Test**. Since 0.9.0 (TODO 234) a fixed mount halves recoil and an
external fixed mount takes 1 off Signature, but there is no side-firing concept: no arc on the mount, so
nothing adds recoil to Handling or offers the Crash Test. Ledger unit `rules/vehicles.md#67` (`diverges`).
Shape: an arc on the fixed mount (forward / back / side); firing a side mount posts the Handling penalty and
**offers** the Crash Test (offer, never apply). Pure rule in `scripts/data/`, unit test and mutant.
Related: vehicle-weapon recoil, [#282](#282).

## 312. Insect spirits — what the first cut leaves out (MitS p.127-137) — **requested 2026-11-19, provisional**

**Group:** 📕 Rules not implemented · **Systems:** magic

0.9.1 summons **true-form and flesh-form** workers, soldiers, males and females (`scripts/data/insect-spirits.mjs`,
MitS p.128-129, 136-137) by the ordinary Conjuring Test and Drain; insect totems are on the totem list; the GM, and insect
shamans, see the types. A flesh-form rolls the host's Willpower against the spirit's Force and reads the Transformation Table
(p.128); nothing is done to the host — the card says it dies and the GM decides. Left out:

- **The Body pair's meaning is unconfirmed:** the maintainer's tentative reading is *true-form / flesh-form*; but p.128 makes
  flesh Body host-based and says flesh-forms have **no natural armour** (so true-forms may have it — the second value may
  be armour after all). Decided 2026-11-20: the prose wins; `FLESH_BODY_TABLE` is stored, unused.
- **(superseded by the above) Confirm two table cells' meaning** (table re-read against the text-layer PDF 2026-11-20 — every number matches, and
  Fly/Firefly Quickness is F+1, fixed): the Body column's "/y" half (read as natural armour, **not applied**; flesh-forms
  have none, p.128) and the Reaction multiplier (stored as the table says, `Fx2`; INIT is Reaction + 10).
- **Flesh-form leftovers:** Queens/Mothers and the Female Mantid (always a flesh-form, host-based, p.137) are not offered
  one; no-host-chosen uses host stats 3 (edit the sheet); animal/paracritter hosts read the same Attributes; the spirit is
  created at once, not after the Force-week incubation; the host actor is not changed or removed.
- **Queens and Mothers** (p.128, 130-132): initiate with invoking, great-form rules, Mother Drain Force +50 %, 10-day
  incubation, Spirit Energy, Summoning/Compulsion/Share Minds/Animal Control powers; Female Mantid rules (p.131).
- **Hive and nest limits** (p.129-132): Potency x 10 spirits, total Force Magic x Potency x 5, Queen's daily Force points.
- **Incubation** (Force weeks in a host; 10 days for Mosquito/Roach), Karma Pools (true-form 2), the standard spirit
  powers for true-forms, and the Insect Potency track on the shaman.
- **Free insect spirits** (p.132) and aura masking for good merges.

## 315. Blood spirits — summon them (MitS p.133-134) — **requested 2026-11-20, provisional**

**Group:** 📕 Rules not implemented · **Systems:** magic

**Audit 2026-12-02:** Built (32d533f3, b3c31c3d). Live check left: TESTING "Blood spirits".

0.9.1 summons a **Blood Spirit** (`scripts/data/blood-spirits.mjs`, MitS p.134) by the ordinary Conjuring Test and Drain:
the p.134 stat line (Reaction through the override), powers and weakness, the red neon icon. Anyone may pick it; a
conjurer with no item or note naming *Sacrificing* gets a warning, never a refusal. The ritual hours, the sacrifice's death
and the Blood Spirit Table's Force caps, the Force x 100 m leash and the 1-Essence-a-day upkeep are stated on the dialog and
the ✅ card — nothing is applied. Live steps: TESTING.md, *Blood spirits*. Left out:

- **Great form** (an initiate or dragon sacrifice + invoking, MitS p.106-107, 134) — not offered.
- **No Force cap is checked** against the sacrifice — the dialog states the table; the GM rules. No victim picker.
- **Sacrificing is not a field** (metamagics are free text) — detected by an item name or the notes.
- **Essence upkeep and Essence Drain** are not tracked on the spirit; free blood spirits not modelled.

## 343. Drug rules — the book-vs-book questions for the maintainer (provisional number) — **split from #124, 2026-12-03**

**Group:** 📕 Rules not implemented · **Systems:** drugs-healing

[#124](TODO-DONE.md#124)'s build is walked live (`tests/e2e/drugs.spec.mjs`); these calls it made where M&M pp.108-123
disagree with itself or are silent remain the maintainer's. Each is implemented as stated; a ruling either confirms it
or becomes a fix.

> **For the maintainer — the book disagrees with itself or is silent:**
> 1. **Voluntary withdrawal's example vs its rule (p.110).** The rule drops the rating 1 per two
>    days *to the base*; the example gives Twitch (13, base 4) *"26 days (2 x 13)"*. The rule is
>    implemented (18 days); the forced example (14 − 4 = 10) agrees with it.
> 2. **Kicking with two addictions (p.109).** "+4 if both" names one Addiction Rating; Jazz has two
>    (4M/5P). The higher is used; the card's TN is editable.
> 3. **Withdrawal's "+2 to all his target numbers" (p.110)** is given sustaining's scope — every test
>    but Damage Resistance. The book does not say whether the soak takes it.
> 4. **Drug pain resistance with the adept power** takes the larger, not the sum (unstated).
>
> **Ruled 2026-12-06 (maintainer): 1–4 confirmed as implemented.** 5–7 still await a ruling.
> 5. **Cram's crash, "Moderate Stun damage for an equivalent duration" (p.122)**, is modelled as a
>    Moderate wound's modifier that ends with the crash, not boxes ticked on the track.
> 6. **Addiction tests take no wound or sustaining modifier** — the TN is the rating p.108 names.
> 7. **Pack corrections made from the book** (reported by `tools/fix-mm-drugs.mjs`): Kamikaze 4P → 5P
>    (the M&M item carried SR2's rating), CS Speed/Vector un-swapped, nine availabilities that were
>    another column's value, Novocoke → Novacoke.

## 357. Invisible against SR3's senses — thermographic, astral, ultrasound (provisional number) — **the maintainer, 2026-12-04**

**Group:** 📕 Rules not implemented · **Systems:** magic

Foundry's core Invisible status hides a token from everyone without a "see invisible" detection mode. SR3's Invisibility
(mana) fools living sight but not astral perception; Improved Invisibility (physical) also fools technological sensors;
ultrasound and thermographic interact per spell. Verify each against the PDFs (SR3 spell entries and the Perception rules),
then make the token-senses detection modes (TODO 299 / `TokenSenses`) see through Invisible exactly as the book says.

## 365. Rockets and missiles: what TODO 233 did not cover (provisional number)

**Group:** 📕 Rules not implemented · **Systems:** ranged, gear

- The Cannon Companion and SOTA2064 launchers that name their own projectile (Arbelast II, Ballista, M79B1 LAW,
  Briefcase Rocket, CC pp.28, SOTA pp.34-35) have no such items; they can load the core six or take a typed code.
  Disposable ones print a capacity of "1" with no loading mechanism.
- Vehicle-mounted missiles keep the vehicle weapon flow.
- Maintainer: should speed loaders and belts be tied to one weapon like clips (SR3 p.281 says "clips")? And what
  counts as an AV projectile's "miss" (p.280) — today the card flags only a roll with no successes.

<a id="362"></a>

## 367. Weapon damage beyond the gas vent — remainder of [#278](TODO-DONE.md#278) (provisional number) — **filed 2026-12-08**

**Group:** 📕 Rules not implemented · **Systems:** gear, ranged

Only a failed gas-vent removal damages a gun today (`needsRepair`, part `barrel`). Nothing else does: dropping it, a called shot at the
weapon, an explosion. **The maintainer's call** whether and how — then the book's rules for each (SR3 called shots p.114-115; CC).

## 368. Gyros not modelled, and #18's last live steps — remainder of [#18](TODO-DONE.md#18) (provisional number) — **filed 2026-12-08**

**Group:** 📕 Rules not implemented · **Systems:** ranged, gear

- M&M's **Cyberarm Gyromount** (cyberware, its own rules) and **vehicle gyro gear** — not modelled.
- Live: `packs:install` + full restart after merge (Foundry closed), and the shotgun-shot smartlink row (TESTING §40, TODO 57's boxes).

## 369. Foci, ritual sorcery and conjuring extras — remainder of [#176](TODO-DONE.md#176) (provisional number)

**Group:** 📕 Rules not implemented · **Systems:** magic

Ritual sorcery (MitS pp.34-37); spell, spirit, power and sustaining foci as items with rating effects (today only
a `focus` flag on sustained spells, `isFocus` on melee weapons and the bonding Karma prices); elemental services
(Aid Sorcery, Aid Study, Spell Sustaining, Physical, Remote); conjuring library, circle and materials. Features, on a branch.

## 389. Magical groups: finding one, resources and dues, patrons — remainder of 378 (provisional number)

**Group:** 📕 Rules not implemented · **Systems:** magic, karma

TODO 378 built joining, founding, leaving, strictures and the stricture test. Left, **MitS pp.64-66:** finding a group
(60 days, Etiquette (Magical), TN 12 − Magic, −1 per Awakened/talismonger/fixer contact, days ÷ successes, p.65);
group resource levels (Street to Luxury: library/lodge ratings, ritual-material discounts) and monthly dues = lifestyle
cost ÷ members, billed monthly (the group record only has a typed dues figure and a free-text resources note); patrons;
and the random group tables (size, restrictions, strictures by group type, resources, pp.66).

## 390. Movement modifiers outside the ranged window — remainder of #373 (provisional number) — **filed 2026-12-12**

**Group:** 📕 Rules not implemented · **Systems:** ranged, melee, initiative

TODO 373 shows the movement rates and ticks the attack window's rows from the declaration. Left: p.108's +1 walking /
+4 running (+2 / +6 on rough or difficult ground) on other tests and in the melee window; interception; applying the
Athletics (Running) Quickness bonus (p.108, named in the sheet tooltip only).

## 391. Credstick grades limit what a stick can pay — remainder of #374 (provisional number)

**Group:** 📕 Rules not implemented · **Systems:** gear

SR3 p.239, the Credstick Table: standard 5,000¥, silver 20,000¥, gold 200,000¥, platinum 1,000,000¥, ebony unlimited. The system keeps
one nuyen figure and no notion of which stick pays. Wanted, if the maintainer wants it: a warning when a payment exceeds the best
stick carried. Deferred at TODO 374's scoping, 2026-12-12.

## 392. Anchoring and anchor foci — split from 379 (provisional number) — **filed 2026-12-12**

**Group:** 📕 Rules not implemented · **Systems:** magic

**MitS pp.70-72, p.45:** store a spell (with an optional detection-spell trigger) in an anchor focus: Linking test (Sorcery + Spell
Pool, TN = Force, +2 on a retry), Linking Drain, stored dice rolled when triggered, the owner resisting that Drain then; anchors are
dual-natured and attackable. ⚠ The First Bonding table (p.45) and pp.71-72 disagree on the Karma (2×/5× F against 1×/3× F).
Only a stated note exists now.

## 393. Possessing — split from 379 (provisional number) — **filed 2026-12-12**

**Group:** 📕 Rules not implemented · **Systems:** magic

**MitS pp.76-77:** while projecting, beat an astrally active target dealing only Stun and take the body for up to grade hours, with the
host's Physical attributes. Only a stated note exists now.

## 394. Metamagic extras — remainder of 379 (provisional number) — **filed 2026-12-12**

**Group:** 📕 Rules not implemented · **Systems:** magic

Built by 379 without these (MitS): adept Centering against Attribute Boost Drain and the Open Test half-dice (p.74); centering and
shielding foci as items (p.45); great form spirit bonuses and watcher/ally exclusions (pp.106-107); tattoo quickening (p.78) and
the barrier test on a quickened spell (p.83); Sacrificing (pp.133-134) as a technique; masking wards (p.89) and masking shown on
assensing results; applying the casting's Centering successes to quickening's second Drain test (p.78); the 379 live pass (TESTING §138 — Foundry was not used when it was built).

## 396. Giving up a geas for good (provisional number) — remainder of [#380](TODO-DONE.md#380)

**Group:** 📕 Rules not implemented · **Systems:** adepts, magic

**MitS p.33:** a character may choose to stop obeying their lost-Magic geasa (a magician all at once, an adept a geas
at a time, voluntary ones never). The Magic or powers are gone for good, and they can never take another geas or
initiate again. Today ✕ only deletes the record. Wanted: a button that records it and warns on a later initiation or
new geas.

## 397. The magician adept's Magical Power (provisional number) — remainder of [#380](TODO-DONE.md#380)

**Group:** 📕 Rules not implemented · **Systems:** adepts, magic

**MitS pp.22, 24:** Magical Power's level is the magician adept's effective Magic for Sorcery and Conjuring; Magic
losses come off it first (at 0, Magical Skills are lost for good); a geas on it, broken, bars every Magical Skill
(the sheet only notes this); a power focus adds Magic for Magical Skills only. None of the effective-Magic part is
modelled (MitS p.23 has no text layer — read it as a page image).

## 399. The thesis ordeal's formula test — remainder of 381 (provisional number) — **filed 2026-12-13**

**Group:** 📕 Rules not implemented · **Systems:** magic

**MitS p.61:** a thesis is a spell formula of Rating 6, written with the character's highest Active Magical Skill in a
base 30 days (spell design, p.47 on). TODO 381 rolls the other initiation tests; this one needs the design test.

## 400. Learning a metamagic technique by astral quest — remainder of 381 (provisional number) — **filed 2026-12-13**

**Group:** 📕 Rules not implemented · **Systems:** magic

**MitS p.70:** the Quest Rating equals the techniques already known (the book adds "minimum Target Number of 2"), the
quest takes that many days, and success teaches the technique (a failure counts like any learning test, p.69). The
quest itself (p.92) stays at the table; offer the rating and days and record the result. `Initiation.questRating`
returns at least 1, not 2 — check which the book means when this is built.

## 401. Learning spells: what #382 left — the live pass and two bonuses (provisional number) — remainder of [#382](TODO-DONE.md#382)

**Group:** 📕 Rules not implemented · **Systems:** magic

TESTING.md §145 has not been walked (Foundry was not used; needs a full restart). SR3 p.180 also allows totem
modifiers (shaman) and an elemental's **Aid Study** (mage, +Force dice for one service, p.187) on the learning test,
and Karma Pool works on any test (p.246); the roll offers none of them — only the Instruction dice field.

## 403. Orthodox cybercombat: the icon rules 388 did not apply — remainder of #388 (provisional number)

**Group:** 📕 Rules not implemented · **Systems:** matrix

**SR3 pp.226-227.** Simsense overload: when white or gray IC damages the icon, the decker makes a Willpower Test (TN 2/3/5 by L/M/S)
or takes a box of Stun. A damaged icon's Condition Monitor modifiers apply to its own tests (the attack TN ignores
`orthodoxMatrixCM`). Damage to an IC icon is stated on the card but recorded nowhere: Orthodox IC has no Condition Monitor.

## 404. Orthodox IC that does not fight like killer IC — found in 388 (provisional number)

**Group:** 📕 Rules not implemented · **Systems:** matrix

**SR3 pp.227-229.** ⚔ Roll Attack treats every Orthodox IC but tar as dealing IC damage. Crippler and ripper lower a persona
attribute by an opposed test instead; blaster and sparky add an MPCP test when they crash the icon (sparky also wounds the decker);
probe and scramble do not attack at all.

## 405. Orthodox cybercombat: maneuvers and the other offensive utilities — found in 388 (provisional number)

**Group:** 📕 Rules not implemented · **Systems:** matrix

**SR3 pp.221-225.** Parry attack, position attack and evade detection have no flow (the GM edits the TN or Power). Black Hammer and
Killjoy (on the decker, as black IC) and Slow (on proactive IC) are not offered by the attack dialog.

## 406. A spell against a vehicle: the cast TN and area spells are not p.150's (provisional number) — found building [#386](TODO-DONE.md#386) — **filed 2026-12-14**

**Group:** 📕 Rules not implemented · **Systems:** magic, vehicles

**SR3 p.150:** the TN is **8 + Body + ½ Armor** (round down; elemental manipulations use the ranged base 4). The cast uses the Object
Resistance row alone (default 8). An area spell also affects a vehicle, its passengers and cargo; `_actorsInRadius` leaves vehicles out.
Mana spells do nothing to vehicles (today only the damage line warns).

## 407. An elemental spell against a vehicle is not reduced (provisional number) — found building [#386](TODO-DONE.md#386) — **filed 2026-12-14**

**Group:** 📕 Rules not implemented · **Systems:** magic, vehicles

**SR3 p.150:** a normal weapon against the vehicle — Damage Level down one, Power halved and then less Armor, no effect at or under Armor.
The spell's dodge/soak path does none of it. ⚠ The same page says vehicles get no Damage Resistance Test against spells, and p.149 gives
one against weapons — which applies to an elemental is the maintainer's call.

## 408. A mana spell on an astral barrier or focus is not resisted with its Force (provisional number) — found building [#386](TODO-DONE.md#386) — **filed 2026-12-14**

**Group:** 📕 Rules not implemented · **Systems:** magic

**SR3 p.176:** the object resists with its Force; Deadly destroys it, L/M/S take 1 Force, recovered after an undamaged Combat Turn. A
ward targeted by a spell today gets the ordinary Resist card on an attribute it does not have. A focus cannot be targeted at all, so
its bonder cannot defend it either; circles and lodges are not modelled as barriers (MitS p.83 warnings read wards only).

## 520. The Sling Shot rolls Throwing Weapons; the book lists it with the projectile weapons (provisional number) — **found in TODO 363**

**Group:** 📕 Rules not implemented · **Systems:** ranged, gear

CC p.13 prints the Slingshot (and the Sling Launcher) in the **Projectile Weapons** table, and SR3 gives that skill to
muscle-powered projectile weapons. The pack's `SH` code and `skill` field make it Throwing Weapons. The slingshot uses
the shuriken's range, so moving it to `SL` would change its range bands. The maintainer's to confirm; a pack change needs a
world migration.

## 521. A fallen wall takes its Barrier Rating off a vehicle's already-halved blast Power (provisional number) — **found in TODO 364**

**Group:** 📕 Rules not implemented · **Systems:** ranged, vehicles

The 🧱 "the wall fell" button works from each target's code after the vehicle reduction, so a vehicle resists
Power ÷ 2 − rating. Reducing for the wall first and then for the vehicle gives (Power − rating) ÷ 2. The book (SR3 p.119,
p.149) does not say which comes first. Rockets did this before grenades did. The maintainer's ruling.

### 🪄 Spells & drugs

## 311. Magic-circle and lodge tiles for summoning and other magical work — **requested 2026-11-19**

**Group:** 🪄 Spells & drugs · **Systems:** magic, art

The maintainer's map project (`foundry-maps-shadowrun`, `module/generated-maps/maps/magic/`) has top-down tiles:
elemental, fire, meander and lodge-ring circles at 2–3 m in brass, chalk, ochre, stone and marble, each with a
**mundane** and an **astral** version (`macros/build-magic-placeables.js` places them). He uses them on maps as
mystic clues: where something was summoned, a ritual site.

Bring them into the system: when a conjurer summons (`SR3ESpiritSummoning`) or builds a hermetic circle or
medicine lodge, **offer** (never apply) to drop the matching tile at the conjurer's token, mundane or astral to
match what the viewer perceives. A tile left on the scene is the astral signature a later Assensing can find.
Open questions for the maintainer: ship the art in the system or depend on the maps module; which circle per
tradition and spirit type; whether the astral version follows the astral-signature fade.

**Rulings (maintainer, 2026-12-14):** ship it **in the system**. The maps module is only extras for the maintainer's own game.
The art must be **SVG**. The maps project's art is raster: 702 `.webp` files across 38 floor designs (aztec, druidic, geometry,
greek, hermetic, native), 2 size/material variants each, each with a mundane, an astral and a thumb file. So the system needs
**new SVGs drawn for the floor designs**. Material is a colour, not a separate file; the astral version is a glow treatment of
the same SVG. **Drop the wall images** (the `-wall-` files, 468 of the 702). Still open for the worker to ask: which circle
goes with which tradition and spirit type, and whether the astral version follows the astral-signature fade.

## 387. Calendar drives astral projection and sunrise/sunset — remainder of [#371](TODO-DONE.md#371) (provisional number)

**Group:** 🪄 Spells & drugs · **Systems:** magic

The world date (TODO 318) merged beside TODO 371, which counts hours projected with a button and sends nature
spirits away with a GM tool. Advancing the calendar could offer both: add the hours to anyone projecting, and offer
the 🌅 list when 06:00 or 18:00 is passed (or a GM-set sunrise). Offer, never apply.

### 🖥 Matrix

## 307. A visual host map — Defragged first, then Orthodox — **requested 2026-11-19**

**Group:** 🖥 Matrix · **Systems:** matrix

**Request (maintainer):** something like the Mage Tower HoloSuite hacking screen, so a hack is
*seen*, not only read off the host sheet and chat cards. **Defragged first, then Orthodox.**

**Not a minigame.** The HoloSuite assessment (`audit/hacking-module-assessment.md`, branch
`claude/hacking-module-assessment-628159`) found its timed puzzles decide outcomes by play. Here the
dice decide everything; the map **shows** state and **offers** the existing buttons — it never
resolves anything itself (design ethos: offer, never apply). Relates to [#120](TODO-DONE.md#120).

**Phase 1 — Defragged (≈ half a day read-only, ≈ 1 day with clicks).** An ApplicationV2 window per
host (opened from the host sheet, and offerable to players), drawn as SVG:
- the host and its IC as icons, deployed vs stocked, each IC's rating and state;
- the Overwatch / Security Threshold track filling, and the alert state;
- which deckers are logged on (`activeHostId`), with their user mode;
- live — re-renders on `updateActor` for the host, its IC and the logged-on deckers.
- Clicks (second step): an IC opens its sheet or offers its existing attack button; nothing new rolls.

**Phase 2 — Orthodox.** Same window on the Orthodox host: the Trigger Step ladder
(`triggerSteps`, Passive / Active / Shutdown marks) with the security tally rising through it, and
the IC each step deploys. ⚠ The generated Orthodox decker's `activeHostId` is empty (seen live
2026-11-19) — settle how an Orthodox decker is tied to a host before drawing them on it.
**Ruled 2026-12-06 (maintainer):** the existing logon / Access action sets the decker's `activeHostId`, as Defragged does — no new UI.

**Later, separate item if wanted:** a node-by-node system map (Orthodox `currentMatrixNode` is a bare
field) is new rules work — a data model, migration and PDF check — not part of this.

> **Phase 1 built (2026-11-30, branch `claude/defragged-host-run-f1c54a`, with TODO 120):** `data/host-map.mjs` (pure, 25 tests,
> 2 mutants) and `scripts/SR3EHostMap.js`; 🗺 Map / 📢 Show map on the host sheet; clicks open an IC's sheet or (GM) its attack
> dialog; live on `updateActor`. TESTING §104. Walked live 2026-12-01. **Phase 2 (Orthodox) is still open.**

**Tests:** the layout as a pure module under `scripts/data/` (host + IC + deckers → drawable model),
unit-tested and mutated; a source check that the window hooks re-render and never calls a roll; a
TESTING.md section per phase, checked live.

### ✨ Features & UI

## 105. Tie vehicle passengers to the Rideable module — **requested during the TODO 93 run, 2026-09-13**

**Group:** ✨ Features & UI · **Systems:** vehicles

**Request, not started.** The maintainer plays with the **Rideable** module (tokens riding other
tokens) and wants it tied to the vehicle passenger roster from TODO 74 when it is installed:
*"it would be nice to tie these together if it's installed (passengers in the car bit)."*

**Shape:**
- **Optional, never required.** Declare it under `relationships.recommends` in `system.json` (not
  `requires` — a required module that stops being updated strands the system), and guard every
  use with `game.modules.get('<id>')?.active`. Without it, the roster on the vehicle sheet works
  exactly as now. (Confirm the module's exact id from its `module.json`.)
- **Read, don't fight.** When a token rides a vehicle's token, its actor is aboard. Two places
  that could use it: (a) the 💥 Crash dialog and the Chase Scene pre-fill the aboard list from
  who is riding the vehicle's token; (b) optionally, keep `VehicleData.passengerActorIds` in step
  when riders mount or dismount. (a) is read-only and the safer first step.
- **The driver:** decide whether the first rider, or a rider flagged as pilot, fills
  `driverActorId` — or leave the driver to the sheet.

**First step:** read Rideable's source for how it records riders — a documented API, or token
flags — and which hooks fire on mount/dismount. It is **not installed on the dev machine**
(`%LOCALAPPDATA%/FoundryVTT/Data/modules`), so install it or read it from its repository first.
Pin the tested version range in the `recommends` entry's `compatibility`.

Related: TODO 104 (vehicle art and top-down tokens) — riders sit on the token, so its footprint
matters there too.

<a id="106"></a>

## 204. Chunky Salsa ignores the map — asks the GM to draw walls the scene already has — **reported in play, 2026-10-11**

**Group:** ✨ Features & UI · **Systems:** ranged, damage

A grenade thrown in a confined space opens the Chunky Salsa tool, which then asks the GM to draw the
walls even though the scene has them. The cause: `_openChunkySalsaCalculator` (`scripts/sr3e.js`)
is a standalone sketchpad that never reads the canvas.
- **Walls start empty** (`const walls = []`); the only way to add one is clicking on its own
  420×420 canvas (25 px/m). It never reads the scene's wall documents.
- **Actors are placed in a ring 3 m from the centre**, not at their token positions, so they have
  to be dragged into place too.
- **The blast centre is not where the grenade landed.** The grenade flow
  (`SR3EActor._postWaveCard`, the `state.aoeChunky` branch) passes only `power`, `level`,
  `actorIds`, `returnOnly` and `falloff`. It does not pass the scatter point, the token positions
  or the walls, even though it knows them.

Wanted: when opened from a grenade on a scene, seed the tool from the canvas. Use the scatter
point as the centre, put the actors at their token offsets in metres, and pre-fill the scene walls
within the blast radius. All of it stays draggable and deletable (the stats stay editable, per the
ethos). Opened from the sidebar with no grenade, it keeps working as today. Put the
scene-to-metres conversion and the wall clipping in a pure module under `scripts/data/` so they can
be tested. Decide with the maintainer which wall types count (doors, windows, terrain walls).
Related: "chunky-salsa wall strength" in [#176](TODO-DONE.md#176). The tool has walls but no barrier ratings.

## 256. Show which cyberware goes inside a cyberlimb — **requested 2026-10-23**

**Group:** ✨ Features & UI · **Systems:** cyberware

**Audit 2026-12-02:** The 2026-11-07 "still open" is done: the built-in price is in the purchase dialog (`modded-buy.mjs` `CyberCapacity.builtInCost`, `tests/modded-buy.test.mjs`) and #255's corrections reach owned copies (0.8.0 migration, `SR3EMigrations.js` `ModBookFixes.fixItem`). Live check left: TESTING.md cyberlimb section.

82 `Cyberlimb Mods` entries share a name with the ordinary implant (`Smartlink II` at .25 and at .5), and
nothing in the compendium, on the item or on the sheet says which is which. The maintainer chose all four
markings, and a book-dependent price for built-in gear. A feature, on branch `feature/cyberlimb-mods-marked`.

- **Rename** to `<name> (Cyberlimb) [N]` (the suffix before the rating, so TODO 130's later `[N]` strip leaves a
  clean name), after moving any name-keyed reader to a stem (`CyberWeapons.weaponName`, `CYBERWARE_NAMES`,
  `item-icons.mjs`, the Johnson alias tools).
- **A "Built into a cyberlimb" folder** in `sr3e-sr3-cyberware`, `sr3e-mm-cyberware` and `sr3e-cc-cyberware`.
- **A first line in the description** citing SR3 p.303 and M&M pp.35–36.
- **A 🦾 chip on the actor sheet's cyberware row**, read from the category, so owned copies show it at once.
- **Built-in gear price** (the 14 comm units, memory chips and pocket secretary): SR3 p.303 prices a built-in
  device at **4 × normal cost**; M&M pp.35–36 gives capacity units and no multiplier. The maintainer: ×4 when
  *Man & Machine* is off, the normal price when it is on (`optionalRuleAllowed('mm')`), in the purchase dialog.
- **Migration 0.8.0**: [#255](TODO-DONE.md#255)'s corrections onto owned copies (only while a field still holds the old
  value), the rename (only an untouched name), the flag and the description line. Three populations.

**Status 2026-10-27:** branch `feature/cyberlimb-mods-marked` was never started. [#276](TODO-DONE.md#276)'s cyberlimb slice built what the
markings are for — a limb holds its built-ins (`system.installed`, ECU capacity, `scripts/data/cyber-capacity.mjs`) and shows
their built-in price **on the limb**, ×4 with Man & Machine off (`CyberCapacity.builtInCost`, the ruling above). **Still to
build:** all four markings (the rename, the folders, the description line, the 🦾 chip), the price in the purchase dialog, and
the migration (now 0.9.0 or later — 0.8.0 has shipped).

**Status 2026-11-07** (mods ruling Q22, [#276](TODO-DONE.md#276)): the maintainer chose only the cheap parts — the 🦾 chip and the description
line are built (shown from the category, so no migration). **Dropped:** the rename and the folders. **Still open:** the built-in
price in the purchase dialog (now [#283](TODO-DONE.md#283)'s one dialog) and [#255](TODO-DONE.md#255)'s corrections onto owned copies.

## 262. Meet the contact — a name and a face for a Little Black Book archetype — **requested 2026-10-24**

**Group:** ✨ Features & UI · **Systems:** art

**Audit 2026-12-02:** Built (db2cfcf3; fixes from play 546c109c). Live check left: TESTING "Meet the contact".

The maintainer wants the 62 Mr. Johnson's Little Black Book archetypes ([#83](#83)) turned into people: a
real-world name with a chance of a street name, and a portrait from his private portrait module. Decisions, 2026-10-24:
**the GM creates, players see the result on their contact**; **names: real-world plus a chance of a street name**;
archetypes with no matching portrait job **fall back to the nearest one for now** and switch when the portraits exist;
**the book's metatype is an example, not a rule** — the GM can change it in the dialog (stats stay the book's; warn).

⚠ **The system must work with no portrait module and never names one.** Any active module whose manifest carries
`flags.The2ndChumming3e.portraits = { index, schema: 1 }` is a source (`scripts/data/portraits.mjs`; contract in
`.claude/rules/portraits.md`). No module → names still work, the face grid is hidden.

⚠ **Offer, never apply.** Nothing assigns a portrait on its own; a picture someone chose is never replaced.

**Built (branch `feature/meet-the-contact`):**
- `scripts/data/portraits.mjs` — discovery, index validation, best-match-first candidates (exact → variant → any
  metatype → same group → same metatype), gender text, stock-picture test. Pure.
- `scripts/data/names.mjs` — heritage-matched real-world names (first and last from the same sub-pool), elven given
  names for some elves, street names by job group. Pure, seedable.
- `tests/portraits.test.mjs`.
- `scripts/SR3EMeetContact.js` — the dialog (DialogV2.wait, wired per dialog) and the only writes: the NPC through
  `sr3e.actor.create`, whose new `set` is a whitelist (img, token art, metatype, gender, ethnicity); then the contact's
  `npcUuid`, name and — only when stock — picture. 🎲 on the Contacts tab (GM only), the face on the row for everyone.
- `contact.npcUuid` — new field: **full Foundry restart**.
- Live check: TESTING.md, *Meet the contact*.

## 300. Weapon designer as a shop — chips, picture cards, misfits, per-model art (follow-up to TODO 298)

**Group:** ✨ Features & UI · **Systems:** gear, art

The maintainer, 2026-11-12 (grill, notes `weapon-designer-shop-grill.md`): the web weapon designer gets the Vehicle
Designer's (TODO 297) selection and art. Chips by skill group, firearms **and melee** (vehicle weapons stay with vehicles);
cards with a one-liner, key stats and page (`scripts/data/weapon-catalog.mjs`); mount shelves with drawn icons; accessories
that don't fit hidden behind a switch, dashed with an amber reason, still addable. Art: a picture per model from the
maintainer's ComfyUI (`tools/weapon-art-prompts.mjs` → `tools/key-art.py` → `styles/weapons/`, listed in
`scripts/data/weapon-art.mjs` `PICTURES`); until then the group's silhouette. An imported design's item uses its picture.
Tests: `tests/weapon-designer-shop.test.mjs`; live: TESTING.md §87.
- [ ] Run the ComfyUI batch and key it (the maintainer's GPU).

## 302. 🖨 Print a character sheet — **requested 2026-11-17**

**Group:** ✨ Features & UI · **Systems:** tooling

**Audit 2026-12-02:** Built (58513992). Live check left: TESTING §88.

The maintainer: *"we may want the ability to export character sheets."* Settled in a grilling session
(2026-11-17): a **printable sheet**, not a data format — Foundry's core *Export Data* / *Import Data* on
the actor's sidebar menu already round-trips the whole actor as JSON.
- A **🖨 Print sheet** control in the actor sheet's window header, for **owners** (players their PCs,
  the GM everyone). Opens the sheet in a new window with the browser's print dialog (paper or Save as
  PDF); a blocked popup downloads the `.html` instead.
- Our own compact two-column layout (not the book's sheet art), flowing onto further pages.
- Contents: attributes (augmented value with base), derived stats and pools, condition tracks, Karma
  **totals only**, nuyen and reputation, magic, skills by type with specialisations, weapons, armour,
  cyber/bioware, gear, spells, adept powers, contacts, and a stat block per **linked vehicle/drone** the
  user can see. No Karma ledger, biography or notes.
- Pure module `scripts/data/print-sheet.mjs`; `tests/print-sheet.test.mjs`; TESTING.md §71.

## 303. Export a character to Nullsheen JSON — **requested 2026-11-17**

**Group:** ✨ Features & UI · **Systems:** tooling

Split from [#302](#302). Today the Nullsheen importer (`scripts/macros/import-sr3-character.js`) is
one-way and keeps no copy of the pasted JSON. Nullsheen publishes no schema, so an export means
inverting the importer's mappings and testing by round-tripping a real Nullsheen file through both.
Foundry-side state (wounds, ledger, edited items, mods) has no obvious home there — decide what is
carried before building. A feature, so it goes on a branch.

## 313. Knockdown "driven back" — a one-click move that does not turn the token (SR3 p.124) — **requested 2026-11-19**

**Group:** ✨ Features & UI · **Systems:** damage, melee

**Audit 2026-12-02:** Built (efbd9d67 — its subject says "TODO 311"). Live check left: TESTING "Knockdown push-back".

A Knockdown Test with some successes but below the threshold says the target is "driven back about a metre",
but dragging the token to do it also turns it (Foundry and modules such as About Face face the move).
Built on `claude/pushback-move-384343`: the result card's **↩ Move <name> back 1 m** (owner or GM, one-shot, not an
Open-steps step) and a Token HUD **Step 1 m** open one dialog — direction (directly away from the attacker, or eight
compass points) and a distance in scene units — and write **x/y only**, never `rotation`
(`scripts/SR3ETokenNudge.js`, geometry in `scripts/data/token-nudge.mjs`, GM verb `sr3e.token.nudge`).
Still to check live: TESTING.md → *Knockdown push-back*. About Face has no standard suppress option; the update
carries `sr3eNudge: true` for any module that wants to skip it.

## 355. 🖨 Print sheet as the book's Character Record Sheet — a filled, editable PDF (reworks [#302](#302)) — **requested 2026-12-03**

**Group:** ✨ Features & UI · **Systems:** tooling

The 🖨 header control used to open our own two-column HTML page, which looks nothing like the book's sheet. It now builds the
two-page Character Record Sheet (SR3 p.335-336) as a PDF with AcroForm fields, fills them from the actor and opens it in a new tab;
a blocked popup downloads it.

- **Layout and field mapping:** `scripts/data/record-sheet.mjs` (pure, one spec for both). **PDF:** `scripts/data/record-sheet-pdf.mjs`
  with pdf-lib 1.17.1 (MIT) vendored at `scripts/lib/pdf-lib/`, loaded only on click.
- **Copyright — the maintainer chose option (b), 2026-12-03:** our own vector drawing of the sheet's panels and rows only. No
  logo, art, book font or extracted page, and no bring-your-own-PDF path.
- Tests: `tests/record-sheet.test.mjs`, 3 mutants, `tests/e2e/record-sheet.spec.mjs`, TESTING §88.
- Open: the live run of the e2e spec and §88.

<a id="359"></a>

## 358. 🏁 Chase tracker: a range-band strip (provisional number) — **the maintainer, 2026-12-07**

**Group:** ✨ Features & UI · **Systems:** vehicles, chat-cards

Show a chase visually inside the existing chase tracker (`SR3EVehicleChase.js`), not as tokens on the canvas: one lane per
vehicle with its token picture, the range band between each pursuer and its quarry, vehicle damage and who holds the lead.
Display only — it reads what the tracker already holds; the GM still decides every outcome. Before building, check the SR3
chase rules (Rigger 3 / core vehicle combat) for how range is tracked and quote the page. Feature: own branch, after 0.10.0.

## 360. Gunsmithing in play — designer, sheet and FCU (remainder of [#279](TODO-DONE.md#279)) — **filed 2026-12-07, provisional**

**Group:** ✨ Features & UI · **Systems:** gear, ranged

`Gunsmithing` (`scripts/data/gunsmithing.mjs`) is rules only. Open: (1) a "design from a frame" path in the web weapon designer that
builds an item (design options, built-in mods, DPV × 5); (2) the gun's sheet shows FCU used/left and warns per `ItemMods` install (a
stock gun's FCU is not printed — the maintainer's call: map its category to a frame, or a field); (3) installing a mod with no listed
item prices DP × 8 and offers the install test (B/R skill vs TN, base ÷ successes, contact rates); (4) replace the gas-vent figures in
`ModRemoval.PERMANENT` with `MODIFICATIONS`; (5) the internal smartgun's DP (frame DPV / ×1.5) vs #276's price; (6) the CC p.78 worked
example (585 DP → 2,925¥) as a fixture — the current test builds its own 585 DP gun. Check: Sawed-Off weight "+1" and Shock/Hip
Pads' weights as printed (p.83).

### 🧪 Live checks

## 328. Walk #267's step 3 from Player2's seat — **found in the TODO audit, 2026-12-02**

**Group:** 🧪 Live checks · **Systems:** e2e

Remainder of [#267](TODO-DONE.md#267) (Karma for NPCs, the Pool in Resources, undoing an award, the Hand of God), closed
on c28cd56c's live walk. Not walked: step 3 from **Player2's** seat — a character's Bio → Resources shows "Karma Pool L / S"
read-only, and the award summary is read-only and unnamed for a player. TESTING §71's two open boxes.
**Live 2026-12-03** (`tests/e2e/karma-seat.spec.mjs`): from Player2's seat the Bio → Resources "Karma Pool L / S" is read-only and unnamed and a typed value never reaches the actor, → Attributes switches tabs, an NPC shows its Pool without Good/Total Karma; `force()` leaves a burned Pool alone (§71 box ticked). **Left:** §71's by-eye box — the NPC's Resources row layout.

## 334. Sample characters: the steps the e2e spec does not reach — remainder of [#274](TODO-DONE.md#274)

**Group:** 🧪 Live checks · **Systems:** e2e, packs

TESTING §75's open boxes: the riggers' **rigged** Reaction and Control Pool (fixed by [#346](TODO-DONE.md#346); the live pack check is §75's 0.10.0 step);
one sample's weapons **rolling** in a real combat (the count-down and ↻ Reload from spare rounds are walked by
`tests/e2e/core-archetypes.spec.mjs`); and the pack count — it now holds **20** (non-book entries such as
"Parasecurity Expert Elf" with Karma Pool 4 and no token sight); decide whether they belong in this pack.
The book inconsistencies listed under #274 are still the maintainer's.

## 337. Vehicle mods: drones, and the steps a spec cannot reach — remainder of [#265](TODO-DONE.md#265)

**Group:** 🧪 Live checks · **Systems:** vehicles, e2e

- **Drones:** R3R's drone customisation, not yet built (265's open part).
- **Still by hand, TESTING §78:** the chips turning amber, the row tooltips with the printed text, and the unread mod's amber "?".
- **Still by hand, TESTING §78b and §78c, "Rolls use it":** soak on the modded vehicle (armour 8), a vehicle sensor test (5 dice),
  a drone's initiative (Pilot 3), a chase test's Speed/Handling TN, a sensor test against its Signature, and a collision's
  Acceleration. The spec checks the prepared figures every roll reads through `vehicleStat`; it does not roll.

## 338. Vehicle Designer: the steps the e2e spec does not reach — remainder of [#287](TODO-DONE.md#287)

**Group:** 🧪 Live checks · **Systems:** vehicles, e2e

TESTING §80: a mod with no design figure (Cannon Companion / SOTA) showing ⚠ and 0 points, then typed; the 0.9.0 migration's
"55 per level" Design Cost on an owned Nitrous. TESTING §82: the re-save offer with **Pintle Mount** added in the designer; the
one-entry-per-mod list after `packs:install` and Amphibious Package's levels; the Amphibious migration.

## 349. Vehicle Designer: the two maintainer-eye steps — remainder of [#297](TODO-DONE.md#297) (provisional number)

**Group:** 🧪 Live checks · **Systems:** vehicles

TESTING §86 has two open boxes that no spec can judge:
- **Pictures:** the coloured picture on every chassis card, the towed step and the result bar. Check its fringe, ground
  shadow and tail lights.
- **Rideable seats:** with the Rideable module on, a placed vehicle's token takes as many riders as its Seating, and the
  module refuses the next one. `vehicle-shop.spec.mjs` checks the seat flags only while the module is active.

## 366. Walk the mod items live, and the combo imaging scope — remainder of [#259](TODO-DONE.md#259), [#266](TODO-DONE.md#266), [#276](TODO-DONE.md#276) (provisional number) — **filed 2026-12-08**

**Group:** 🧪 Live checks · **Systems:** gear, ranged

- #266's 🧪 list (TODO-DONE #266, 9 steps — full restart).
- #276: TESTING §77h–§77o, the APDS half, the Delta eye, Player2 opening a GM-only item's mod read-only.
- #259: after `packs:install`, a shipped Silencer's sheet shows Mount "Barrel" in its field; an Imaging Scope's reads "Top/Under".
- **Combo imaging scope** (Q11, ruled 2026-11-07: one item, its price the sum of its modes, one top mount) — no document ships to price;
  needs the CC p.82 mode prices read first.

## 376. TODO 49's live pass — Foundry was not running when it was built (provisional number) — **filed 2026-12-09**

**Group:** 🧪 Live checks · **Systems:** ranged, melee, e2e

Unit tests, source checks and mutants are green; no live client was available. Walk TESTING §40's new steps (two guns, recoil both ways,
Quick Draw two, matched blades, Equip = in hand) and run `tests/e2e/action-ledger.spec.mjs` and `accessories.spec.mjs`. Needs the
0.10.0 migration to have run (a world already on it: re-run through the GM's Migrate button). Add a Playwright step for Fire both.

## 385. TODO 370's live pass — Foundry was not used when it was built (provisional number) — **filed 2026-12-12**

**Group:** 🧪 Live checks · **Systems:** magic

Unit tests, source checks and mutants are green. Walk TESTING §134 (needs a full Foundry restart: `spellDefenseSubjects`).
After 230 merges, check a detection spell inside 🔮 Cast several still pays the +2 Drain.

## 398. TODO 375's live pass — the Cannon Companion two-weapon rules in a live client (provisional number) — **filed 2026-12-14**

**Group:** 🧪 Live checks · **Systems:** ranged, melee

Unit tests, source checks and mutants are green; the branch was not live in Foundry. After the merge: a full restart and
`packs:install` (new actor field `ambidexterity`, four Off-Hand skills), then walk TESTING §143.

## 402. TODO 383/384's live pass — Foundry was not used when they were built (provisional number) — remainder of [#383](TODO-DONE.md#383), [#384](TODO-DONE.md#384)

**Group:** 🧪 Live checks · **Systems:** magic

Unit tests, source checks and mutants only. Walk the TESTING.md step *Extended Sense and non-damaging spell results*
(needs a full Foundry restart: `extendedSense`, `senseLOS`).

## 409. TODO 386's live pass — Foundry was not used when it was built (provisional number) — **filed 2026-12-14**

**Group:** 🧪 Live checks · **Systems:** magic, vehicles

Unit tests, source checks and mutants are green. Walk TESTING §148.

### 🎨 Art & icons

## 184. Adept powers: a meditating figure with an aura

**Group:** 🎨 Art & icons · **Systems:** adepts, art

Suggested: a Shadowplan-style monk meditating, radiating an aura. The current art "doesn't make sense".
Consider a tint or glyph per power group (physical, combat, perception, mental) so a list is scannable.

## 332. Weapon icons: vehicle weapons by mount — remainder of [#182](TODO-DONE.md#182)

**Group:** 🎨 Art & icons · **Systems:** art, vehicles

- **Built (2026-12-04, design settled with the maintainer):** the mount is DERIVED from `system.mountId` (TODO 234) — no new
  field, packs unchanged. Firearms and vehicle weapons linked to a mount show their icon with a fixed / pintle / ring / turret
  badge and a "kind · mount" caption (`item-icons.mjs` `mountKindOf`, 100+ drawn variants); an active-GM item hook re-picks stock
  pictures on link, unlink and mount delete; a 0.10.0 migration badges existing links. **Still open (TESTING §122):** the player-seat link
  (`tests/e2e/mount-badge-player.spec.mjs`, written but **not run** — the preflight found the Gamemaster tab stale) and the
  maintainer's eye on the badge look.
- The live owned-copy steps (TESTING §42) are walked by `tests/e2e/item-icons.spec.mjs` (the 0.6.2 migration on an owned
  Katana and a chosen picture; a drop through the sheet's `_onDropDocument`).

## 361. Ammunition tips: re-approve the icon baseline and judge the colours — remainder of [#331](TODO-DONE.md#331) (provisional number)

**Group:** 🎨 Art & icons · **Systems:** art, e2e

TESTING §124. The e2e baseline `weapon-and-ammo-icons` still shows the old tint: after the merge, run
`tests/e2e/item-icons.spec.mjs` and re-approve it. The brown of `shot` is faint against the orange case at list size.

<a id="363"></a>

## 362. Armour pictures: pick keepers and look at them live — remainder of [#306](TODO-DONE.md#306)

**Group:** 🎨 Art & icons · **Systems:** art

All 103 shipped armour models have a picture (`styles/armor/`, Flux dev, 2026-12-07). Left for the maintainer:
- [ ] Judge the pictures; re-roll any with `tools/comfy-run.mjs --only <slug>` (steps in `tools/armor-art-prompts.mjs`).
  Weakest: the three "Clothing" sets (folded stacks or an empty outfit), Massaging Liners, Plastic Restraint Melters,
  the Electro riot shield, Diving Armor (very dark on the dark card).
- [ ] Live pass: TESTING.md, *Armour pictures — TODO 306*.

### 📦 Content gaps

## 9. Re-add the archived fan books and conversions

**Group:** 📦 Content gaps · **Systems:** books, packs

`archive/non-sr3-content/` — 1,703 docs, one JSON per **original** pack, each entry
`{ _key, bucket, doc }`. Its README was rewritten in `6ed41b8` and is now accurate; read it
before starting.

| Bucket | Docs | Status |
|---|---:|---|
| `fan` | 1,219 | un-restored (ray 658 · cb1-4 369 · cp 114 · nagee 44 · pw 18 · bjf 9 · adh 2 · cus 1) |
| `sr2` | 441 | **435 already restored**; 6 orphaned (`cs` 3, `gm2` 1, `r2` 1, blank 1) |
| `sr2-fan` | 41 | un-restored (NERPS: ShadowLore) |
| `unknown` | 2 | corrupt `bookPage`, needs hand classification |

⚠ **Files still hold everything, including what now ships. Re-importing blind duplicates.**

Per book restored: a pack per content type (`packs/sr3e-<code>-<type>`), a `system.json`
declaration with `flags.The2ndChumming3e.book`, and a `SOURCE_BOOKS` entry in `config.js`.
Missing flag ⇒ permanently visible (fail-visible by design). `tss` is the working precedent
(fan: true, enabled: false, nine packs).

Codes come from the `BookPage` prefix in the generator's gear data, **not** its `Books.json`
(which has no codes). Two snags: generator uses `sta2` where `SOURCE_BOOKS` uses `sota2`;
`n/sl` has a slash needing sanitising for a pack name.

Chromebooks (`cb1`-`cb4`) and Cyberpunk 2020 (`cp`) are fan *conversions*, not official SR2 —
they stay archived.

## 19. Convert the SR3 GM Screen into a compendium — as data, not page images

**Group:** 📦 Content gaps · **Systems:** packs

Put the reference tables a GM needs at the table into a Foundry compendium, **rebuilt as real
content — no embedded page scans.** Journal pages with proper HTML tables: searchable, linkable
by `@UUID`, enrichable, themable with the system's CSS custom properties, and legible on any
screen size. A screenshot of a PDF page is none of those things.

**Source the content from the Core Rules, not the GM Screen.** `Shadowrun 3e - GM Screen.pdf`
(kept at the PDF library root, deliberately — it holds the rules a GM needs to run) has **no text
layer**, so nothing can be extracted from it. But the screen is only a *curated selection* of core
rulebook tables, and `Shadowrun 3e - Core Rules {FAN25000}.pdf` **does** have a clean text layer.
So:

1. Read the GM Screen visually to determine **which** tables belong on it.
2. Pull each table's **content** from the Core Rules text layer via `pdftotext -layout`
   (crop per column, `-x -y -W -H`; mediabox ~616×795pt; **book page = PDF page − 2**).

That avoids OCR entirely and gives accurate figures rather than best-guess character recognition.

⚠ **Do not duplicate what `config.js` already owns.** Several of these tables are already encoded —
`SR3E.rangeTN`, `SR3E.weaponRanges`, `SR3E.ammoTypes`, and `SR3E.electronicWarfare.degradationTiers`,
with `SR3E_RANGED_MODIFIERS` / `SR3E_VISIBILITY_TABLE` arriving in socket Stage 3
([#2](TODO-DONE.md#2-rebuild-combat-on-sockets-with-player-initiated-flow)). A journal table that silently
disagrees with the code is worse than no journal table. Either generate the journal **from** the
config constants, or cross-check every figure against them and note the single source of truth.

Pack should be system content (**no** `flags.The2ndChumming3e.book`, like `sr3e-skills`) so no book
toggle can hide the GM's reference material — and remember a new pack in `system.json` needs a full
Foundry restart, not an F5.

## 83. Mr Johnson's Little Black Book

**Group:** 📦 Content gaps · **Systems:** packs, books

**Raised 2026-09-01, and named as the next thing to work on.**

`sr3e-mr-johnsons-contacts` is one of exactly **three system packs** — the packs with no `book`
flag, which no source-book toggle can hide (the other two are `sr3e-skills` and
`sr3e-example-characters`). So the content ships to every table by design.

⚠ **Inventory the pack before designing anything.** What it holds, what item type those
documents are, and which fields are populated determines whether this is a UI on top of
existing data or a data job first.

⚠ **Establish what "set up" means here** — the request as recorded is a direction, not a spec.
Worth settling before building: is this a GM-facing directory of Johnsons and their jobs, a
player-facing contact list, or the run-generation surface a Johnson implies?

⚠ **Sequencing with [#82](TODO-DONE.md#82).** Both are about contacts. If gear-buying is going to read
contact type and level, the contact data model wants to be settled once, by whichever of these
lands first, rather than twice.

---

### Inventory, 2026-09-01

**62 actors**, all type `character`, carrying **1,152 embedded items** between them — 741
skills, 270 gear, 67 spells, 36 cyberware, 30 armor, 5 adept powers, 3 bioware. Averaging ~19
each, from *Metroplex Guardsman* (7) to *Talislegger* (34). They are **archetypes, not named
individuals**: Bookie, Fence, Shark Lawyer, Yakuza Elder, Troll Street Dealer.

Attributes fully populated on all 62; **9 are Awakened**; 3 carry a Reaction dice bonus.
Metatypes: 25 human, 11 each elf/ork/dwarf, 4 troll. **0/62 have a biography, an image or a
folder** — every one is `mystery-man.svg`.

⚠ The pack ships `PLAYER: OBSERVER`, so **players can already browse all 62 stat blocks**, gear
and cyberware included. Fine for a contact directory; worth revisiting if their capabilities
should be hidden.

⚠ **The book is much broader than the pack.** Stat blocks are only p.36-67; p.5-35 is run
structure — Types of Johnsons, Negotiation and Payment, Legwork, Contacts, Getting Paid,
Reputation, Downtime. None of that is represented anywhere.

### What landed — 0.4.5.11

**All the structured data was trapped in `notes` as prose**, one shape across all 62:

> `Mr. Johnson's Little Black Book, p.53. PR 3. Karma Pool 6.`

So a Karma Pool the system **has a field for** was never written to it, and **Professional
Rating** — a real SR3 NPC stat — had nowhere to go at all.

1. **`professionalRating`** added to `CharacterData` and `NpcData`.
2. **`scripts/data/johnson-notes.mjs`** — `parseJohnsonNotes` / `isJohnsonNote`, pure and
   **Foundry-free**, because three consumers need it and only one runs inside Foundry.
3. **`tools/patch-johnson-contacts.mjs`** — patched all **62**, idempotent, Foundry closed.
4. **Migration `0.4.5.11`** via `fixActor`, because *Foundry embeds and does not link*: anyone
   who already dragged one of these into a world holds a stale copy a pack fix never reaches.
5. **`contact.archetypeUuid`** joins the two halves — a contact item can now point at a statted
   archetype, with a 📖 to open the stat block. The free-text `archetype` is kept and is filled
   only when blank.

⚠ **Two records were incomplete AND THE BOOK HAS BOTH.** *Metroplex Guardsman* shipped with a
page and nothing else, *Dock Worker* with no Karma Pool. Read back off the PDF, where the stat
block puts PR as the ninth attribute column and the Pool under *"Dice Pools: Combat X, Karma Y"*:
Guardsman **PR 3, Karma Pool 2**; Dock Worker **Karma Pool 2**. The tool completes the note as
well as the fields, so the pack no longer disagrees with itself.

⚠ **The parser makes every field independently optional, and that is what caught them.** A
parser requiring all three would have silently skipped both — and "60 of 62 patched" is the kind
of number nobody questions.

⚠ **`isJohnsonNote` is the gate, not parseability.** The parser will find a "Karma Pool 6" in
anyone's notes; only the citation makes it this book's data.

⚠ **The migration's Karma Pool rule is a judgement call, documented at the call site.** It fills
at 0 (the pre-0.4.5.7 default) and 1 (the current one) but never above — several contacts
legitimately have a Pool of 1, so 1 cannot be distinguished from a GM's choice. Above 1 can only
be a chosen value.

### The generator explains all of it — 2026-09-01

**The pack is built by `scripts/macros/populate-mr-johnsons-contacts.js`**, which this repo has
had all along (all 27 `populate-*` macros are present and match upstream bar two we modified).
Reading it settles what the inventory could only infer:

⚠ **The data was STRUCTURED the whole time.** Each contact is declared
`baseActor('Yakuza Elder', 53, { metatype: 'human', pr: 3, karma: 10, … })` and a `cite(page,
pr, karma)` helper *stringifies* it into the note. The prose parsed above is a rendering of
real arguments — not a transcription somebody typed.

⚠ **The Karma Pool gap is a `??` default-parameter bug**, and it is worth remembering:

```js
karmaPool = 0,                        // ← the default
karmaPool: karmaPool ?? karma ?? 0,   // ← 0 is NOT nullish, so karma NEVER reaches the field
```

Every one of the 62 shipped with an empty Karma Pool while its own note stated the number.
`null` is the default now.

⚠ **PR had nowhere to go, and the generator says so in its header** — *"has no equivalent
system field; it's recorded verbatim in notes"*. It writes `professionalRating` now.

⚠ **Both files had to be fixed.** The macro so a re-populate does not reintroduce the bugs, and
the pack because re-running the macro rebuilds all 62 inside Foundry — far bigger than
correcting records in place.

⚠ It also calls PR the *"Professional/Connection Rating"*, which is a live question for
[#82](TODO-DONE.md#82): if PR is a connection rating, it and `contact.connection` may be the same number.

<a id="84"></a>

## 91. Core gear that ships nowhere — eight item types with zero documents

**Group:** 📦 Content gaps · **Systems:** packs, gear

> ✅ **Gear, ammunition (arrows and bolts included) and medical — DONE 2026-09-14** on branch
> `feature/default-books-gear`, for **every default-on book**, not just core: 2,926 documents in 25
> packs, generated by `tools/build-default-gear.mjs` from vendored generator data, pinned by
> `tests/default-gear.test.mjs`. Full account: `audit/default-books-gear-audit.md`. This also
> answers [#12](TODO-DONE.md#12-write-a-committed-pack-rebuild-script-and-vendor-its-sources) for this content —
> a committed builder over committed sources — and [#23](TODO-DONE.md#23)'s missing ammunition.
>
> **Still open from this entry:** core **grenades** (weapons — out of scope by the maintainer's
> ruling, 2026-09-14) and the `thrown` · `contact` · `quality` · `complex_form` · `summoning`
> types. **For the maintainer:** the four decisions in §6 of the audit (synthesised combinations,
> truncated SR2 names, a stat audit, books upstream lacks).

**Found by `audit/sr3-core-gear-audit.md` (2026-09-02),** which started from [#86](TODO-DONE.md#86)'s
flash-pak and asked whether that was one gap or a class. It is a class.

`system.json` declares 22 Item types. **Eight have zero documents across all 82 packs**:
`ammunition` · `gear` · `thrown` · `medical` · `contact` · `quality` · `complex_form` ·
`summoning`. No book in the system ships a gear, ammunition or electronics pack — every pack is
one of `adept-powers · armor · bioware · cyberware · drones · drugs · firearms · melee ·
projectiles · spells · vehicle-mods · vehicle-weapons · vehicles`.

### ⚠ `ammunition` — **already tracked as [#23](TODO-DONE.md#23), a month before this audit**

⚠ **This audit REDISCOVERED [#23](TODO-DONE.md#23) and first wrote it up as new.** That entry dates from
**2026-08-05** and was *found in play*, which is a better warrant than a sweep. It is also more
complete: it inventories every piece of the implementation, records that this is **not a
regression** (the old monolithic packs on `main` had no ammunition either, the archive holds
zero, and there is no source data in `rawdata/` or upstream), and it names a blocker this audit
missed — **[#12](TODO-DONE.md#12-write-a-committed-pack-rebuild-script-and-vendor-its-sources), because the
populate macros were retired and there is currently no supported way to build a pack at all.**

**Read [#23](TODO-DONE.md#23) for the ammunition work.** Only the items below are new here.

⚠ **This is a PACK gap, not a book gap and not a rules gap** — three layers, and only the third
is empty. The **books** print ammunition in full (SR3 core p.279; Cannon Companion devotes a
chapter to it). The **rules** are implemented. What does not exist is a **compendium document a
player can drag onto a sheet**, and a search by name under every item type confirms it did not
merely ship mis-typed.

`SR3E.ammoTypes` carries the real rules — APDS halving ballistic, flechette's
`max(Impact × 2, Ballistic)`, gel's −2 Power and Stun, explosive/EX Power bonuses, tracer — beside
`loadMechanism` matching, stockpile-and-magazine tracking, `SR3EItem.reload()` and a `trackAmmo`
world setting gating all of it. **Not one ammunition item ships in any pack.** `SR3EItem.reload()`
filters `actor.items` for `type === 'ammunition'`, finds none, warns *"No compatible ammo in
stock"* and stops — so with `trackAmmo` on **every firearm in the system is unreloadable** until
a GM hand-authors the items.

**What this audit adds to [#23](TODO-DONE.md#23):**
- **Arrows and bolts are the same gap.** The nocked-ammo flow matches them by `arrow`/`bolt`
  loading mechanism and the book prints both rows; neither ships, so a bow can never be re-nocked.
  [#23](TODO-DONE.md#23) lists the 8 firearm types and does not mention these.
- **Confirmed it did not merely ship MIS-TYPED.** Searched by name under every item type: 31
  hits, none of them ammunition — weapons named for the round they fire (`9mm Flechette SMG`,
  `Flechette Gun`), a French vehicle decoy (`Lure Ammo AM-56`), and spells.

⚠ **Arrows and bolts are the same story** — the nocked-ammo flow matches them by `arrow`/`bolt`
loading mechanism, and the book prints both rows. Neither ships, so a bow can never be re-nocked
with `trackAmmo` on.

### ⚠ The `sr3` pack has no grenades, and core-only is the DEFAULT configuration

**Reported in play 2026-09-11:** *"grenades are all showing the second edition version. I don't see any 3rd edition grenades."* — exactly this gap, seen at the table.

The AoE flow is fully built — cursor-aimed blast point, scatter, epicentre relocation, per-target
falloff, Chunky Salsa. Grenades do ship (15 in `sr3e-sr2-projectiles`, 6 in
`sr3e-cc-projectiles`, typed `projectile`/`GR`, which `SR3E.thrownCategories` accepts) —
**but none in `sr3e-sr3-projectiles`**. A table with only the core book enabled has nothing to
throw.

### ⚠ Weapon accessories are mechanically live and entirely absent · *SR3 p.281*

The system already models the effects — `recoilMod`, actor `recoilCompensation`, smartlink −2 TN,
laser sight −1. None of the items exist: silencer, sound suppresser, smartgun (internal and
external), smart goggles, laser sight, gas vent II/III, shock pads, tripod, bipod, imaging scopes,
ultrasound sight/goggles, spare clips.

### The rest — roughly 120-130 items

**Reported in play 2026-09-11:** *"I can't find a medkit in the compendium."* — the `medical` type ships zero documents; Medkit, slap patches and the trauma patch are all in the Biotech & medical section above.

Electronics (p.288) · Communications (p.290) · Surveillance & countermeasures (p.292) ·
Security devices (p.293) · Survival gear (p.295) · Biotech & medical (p.304) ·
Skillsofts & chips (p.296). Of ~200 names extracted, 42 already ship somewhere — armor rows,
the cyberdecks in `sr3e-mdf-cyberdecks`, a few cyberware entries.

### Order of work

⚠ **Nothing here can start until [#12](TODO-DONE.md#12-write-a-committed-pack-rebuild-script-and-vendor-its-sources)
is resolved.** The populate macros were retired and the per-book routing exists nowhere in git, so
**the repo cannot currently build a pack at all** — and [#23](TODO-DONE.md#23) already names itself as the
first task to actually need that decision. An earlier draft of this entry recommended
"ammunition first, it is only nine rows"; nine rows you have no committed way to build is not a
starting point. **#12 is the starting point.**

After that: **ammunition** ([#23](TODO-DONE.md#23) — finished mechanics sitting idle, and it unblocks
`trackAmmo` for every firearm and bow already shipped), then core grenades, then accessories (the
next-most mechanical), then the bulk gear.

⚠ **A new pack per kind, per book** (`sr3e-sr3-ammo`, `sr3e-sr3-gear`, …), following the existing
one-pack-per-book-per-type layout, and each **must declare its `book` flag** or the source-book
filter cannot hide it. Adding a pack requires a **full Foundry restart**, not F5.

⚠ **`sr3e-sr3-drones` and `sr3e-sr3-vehicles` are NOT empty** — 6 and 23 documents. They are
**Actor** packs, so a sweep counting only `!items!` keys reports zero. That mistake was made and
caught during this audit; do not re-file it.

<a id="92"></a>

## 92. Repeat the gear audit for the other default-on books

**Group:** 📦 Content gaps · **Systems:** packs, gear, books

> ✅ **Non-weapon gear: coverage DONE 2026-09-14** — `audit/default-books-gear-audit.md`. Every
> default-on book's gear, ammunition, medical, drugs and armour is now in a pack; names were
> spot-checked against the PDFs for core, CC, M&M and MitS. **Still open:** the row-by-row STAT diff
> below for those packs, and weapons/cyberware/bioware/vehicles (out of that change's scope).
>
> ⚠ **"Fourteen other books" was wrong** — **eleven** are on by default besides core (`config.js`):
> `cc` `mm` `mits` `r3` `matrix-defragged` and `sr2` `ct` `ssc` `st` `fof` `pna`. `sota`, `sota2`,
> `tal` and `twl` are OFF; the table below still lists them because it predates the correction.

[#91](#91) and `audit/sr3-core-gear-audit.md` cover **`sr3` only**. Fourteen other books are
**on by default** and none has been checked against its printed tables.

| Book | Ships | Not yet audited |
|---|---|---|
| `sr2` | armor · cyberware · firearms · melee · projectiles · vehicle-mods · vehicle-weapons | gear, ammo, electronics |
| `mm` | armor · bioware · cyberware · drugs · firearms · melee | gear, medical |
| `cc` | armor · cyberware · firearms · melee · projectiles | **accessories — CC is the weapons book** |
| `r3` | drones · vehicle-mods · vehicle-weapons · vehicles | rigger gear |
| `mits` | adept-powers · spells | foci, magical gear |
| `sota` / `sota2` | bioware · drugs · vehicles / +adept-powers · armor · drones · firearms · spells · vehicle-mods | gear |
| `twl` | armor · spells · vehicle-mods · vehicle-weapons · vehicles | gear |
| `ct` · `fof` · `pna` · `ssc` · `st` · `tal` | 1-2 packs each | everything else |

### How to run one — the method that worked, and its four traps

1. `pdftotext -layout -f N -l N` the table pages. **Weapon tables extract cleanly**; two-column
   prose pages need per-column cropping (`-x 0 -W 308`, then `-x 308 -W 320`; mediabox ~616×795pt).
2. Dump the pack's own rows and diff **name, then every stat column**.
3. Report; never auto-apply.

⚠ **Count `!actors!` as well as `!items!`.** Drone and vehicle packs are Actor packs.

⚠ **A repeated name is not necessarily a duplicate.** Bows, crossbows and slings ship one record
per Strength-Minimum, all sharing a name.

⚠ **The first weapon in each table section loses its own row** to the section header in a
`-layout` dump — its name and its numbers land on different lines. Check every section's first
entry by hand.

⚠ **Names are abbreviated in the packs** ([#87](TODO-DONE.md#87)), so match on a stem and confirm by stat.
`Muscle Replacement` ships as `Muscle Replac. [1..4]`.

**Do `cc` first.** Cannon Companion is the weapons-and-gear book, it is on by default, and it is
where the accessories [#91](#91) wants most likely already exist in print.

<a id="93"></a>

## 117. Every shipped document must carry a book and page — **requested 2026-09-13**

**Group:** 📦 Content gaps · **Systems:** packs, books

**Request (maintainer):** all gear we ship needs a book and page number. The field is
`system.bookPage`, in the upstream generator's `code.page` form (`sr3.303`, `mm.025`; several
sources comma-separated, `sr3.312,r3.172`, is fine).

**Audit of the repo's packs, 2026-09-13** (a copy of `packs/`, so Foundry's open databases were not
touched): **3,322 documents; 934 lack a usable book/page.**

| Gap | Count | Where |
|---|---:|---|
| No `bookPage` at all | **620** | `sr3e-skills` 438 · `sr3e-mr-johnsons-contacts` 62 · the five `sr3e-mdf-*` packs 116 (cyberdecks 39, programs 30, IC 20, agents 17, hosts 10) · `sr3e-example-characters` 4 |
| Placeholder page `???` | **314** | `sr3e-sr2-firearms` 176 · `-armor` 60 · `-melee` 40 · `-vehicle-mods` 17 · `-projectiles` 10 · `-vehicle-weapons` 10 · `sr3e-mm-drugs` 1 (Kamikaze) |
| Two sources cited | 48 | `sr3e-sr3-vehicles`/`-vehicle-mods`/`-drones`, two SR2 grenades — **valid**, not a gap |

Every other document (2,340) has a clean `code.page`.

**The schema is part of the gap.** `GearData`, `CyberdeckData`, `ProgramData`, `ComplexFormData`,
`QualityData`, `SkillData`, `SummoningData` and `ContactData` have **no `bookPage` field**, so an
item of those types cannot carry one even when someone types it (a TypeDataModel drops undeclared
keys — the lesson of TODO 59). No gear ships today (TODO 91), which is why it did not show up in the
count; it would have the moment it did.

**What it takes:**
1. Add `bookPage` to the types above (**data-model change** → full restart).
2. Fill the placeholders and gaps from the PDF library, which has a text layer for these books:
   SR2 core for the 314 `sr2.???` (the SR2 core PDF is in the library), Mr. Johnson's Little Black
   Book for the 62 contacts, the core rules for skills. The Matrix Defragged packs **can now be
   sourced**: *Shadowrun 3e - The Matrix Defragged v2.pdf* was added to the library on 2026-09-13,
   with a text layer — see [#119](TODO-DONE.md#119).
3. Make it a rule the tooling enforces: `tools/check-packs.mjs` to report any document with an empty
   or `???` `bookPage` (information for now, a fault once the backlog is cleared), so new content
   cannot ship without one.
4. Show it: the item sheet's `bookPage` should read as *"SR3 p.303"*, not the raw code.

⚠ Pack edits need Foundry **closed** and must be run twice (repo + `--install`) — CLAUDE.md,
*Editing an existing pack*.

**Re-surveyed 2026-09-21. The backlog is 200, and every one of them is BLOCKED — this is not
grind-it-out work, and the entry above was wrong about why.**

| Group | Count | Status |
|---|---:|---|
| SR2 gear, `sr2.???` | **154** | 🟡 **Unblocked 2026-09-21** — see below. |
| Matrix Defragged agents (17), hosts (10), Hermes Ikon (1) | **28** | ⛔ Authored for this system — no book to cite. |
| `sr3e-skills` | **18** | ⛔ 15 Area Knowledge examples + 3 whose upstream source is `sr3.XXX`. |

**UNBLOCKED 2026-09-21 — the maintainer has an SR2 library, and there is now a way to read it.**
It lives at `C:\Users\lance\Documents\Shadowrun 2nd Edition PDFs` (35 files) and is almost all
image-only, so `pdftotext` returns nothing. **`tools/ocr-pdf.ps1`** reads them using
`Windows.Data.Pdf` + `Windows.Media.Ocr`, both built into Windows — no install, nothing added to
the repo, ~2 seconds a page. It rebuilds table layout from the OCR word boxes, so stat rows survive:

    Beretta Model 70   SMG      BF/FA     35(c)   6M   3.75   900%      <- 900¥
    Heckler & Koch     SMG   5  SA/BF/FA  20(c)   6M   3.25   850Y      <- 850¥

⚠ **Seven of the 35 already have a text layer** (Grimoire, Magic, Blackhand's Street Weapons, DMZ,
Running Gear, Companion — Beyond the Shadows, NAGNA). Try `pdftotext -layout` first: it is exact
and instant. The rest need OCR.

⚠ **AND THE ITEMS ARE NOT ALL FROM SR2 CORE — this is the new finding.** The names in
`sr3e-sr2-melee` are *Bear-Knife*, *Cane Sword*, *Decapitator battleaxe*, *Gasher battleaxe*,
*Mjolnir warhammer*, *Kendachi Mononaginata*, *Mersch MX-23 Stunlance* … none of which is in SR2
core's Equipment Table (printed p.254, verified by OCR; the Sourcebook Updates table on p.278 is
the other one). They are **Street Samurai Catalog** and similar. So the work is not "read one book",
it is **identify the real source book per item, then cite it** — and several of those documents are
in the wrong pack as well, which is the "names a different book from their pack" case `check-packs`
already reports.

⚠⚠ **AND THEN THE REAL FINDING: the "SR2" packs are mostly FAN CONTENT.** Counting what the
documents that *do* carry a page actually cite:

| Pack | Docs | Missing | What the rest cite |
|---|---:|---:|---|
| `sr3e-sr2-firearms` | 176 | 53 | **`pw` 115**, `ssc` 7, `fof` 1 |
| `sr3e-sr2-armor` | 76 | 49 | `sr2` 23, `fof` 2, `ssc` 1, `pw` 1 |
| `sr3e-sr2-melee` | 40 | 32 | `fof` 3, `pw` 3, `sr2` 1, `ssc` 1 |

**`pw` is a FAN code** — it is one of the eight in `archive/non-sr3-content/`'s `fan` bucket
(ray · cb1-4 · cp · nagee · **pw** · bjf · adh). So 115 of the 176 "SR2 core" firearms are fan
material sitting in a shipping pack, which is the case `check-packs` already reports as *"names a
different book from their pack"* — quantified here for the first time.

⚠ **CORRECTION, same day — the search above was INCOMPLETE and its conclusion was too strong.**
What was actually searched: SR2 core's Equipment Tables (printed pp.254 and 278, read by OCR), the
**Street Samurai Catalog** (all 118 pages OCR'd — 0 of 31 melee names) and **Blackhand's Street
Weapons** (text layer — 5 of 27, and Blackhand's is itself fan, no FASA code). From that I wrote
that the items "are not in the official books". **That does not follow**, because three obvious
candidates were sitting in the same folder unread:

- **Fields of Fire `{FASA7114}`** — SR2's *weapons and combat* sourcebook, and the book code
  `fof` that three of these very documents already cite. This is the first place to look.
- **Street Samurai Catalog (Revised) `{FASA7104a}`** — a second, larger edition; only the
  original `{FASA7104}` was read.
- **Cybertechnology `{FASA7119}`** (`ct`).

So the honest state is: **not yet found, not "not there"**. Do the three above before drawing any
conclusion about fan origin for a given item.

⚠ **What does NOT depend on that search, and stands:** the `pw` counts in the table above. 115 of
176 firearms in a pack named for SR2 core cite a fan code, and that is a fact about the packs
rather than about any book.

**So this is a question for the maintainer before it is work at all:**
1. Should fan content ship in a pack named for SR2 core? The system's stated principle is that it
   *"ships no sourcebook content it cannot turn off"*, and the fan material was meant to be parked
   in `archive/non-sr3-content/` (1,219 documents already are).
2. If it stays, it needs its own book code and pack so the toggle can reach it — at which point the
   page citation is the fan document's, not an SR2 one.
3. Only what is genuinely FASA content is a page-hunting job, and that looks like a **small
   minority** of the 154.

⚠ **Do not "fill in" these pages from an SR2 book.** Most of these items are not in one, so any
page written against them would be a fabricated citation — worse than the blank, because the next
person trusts it.

⚠ **The printed-page offset for SR2 core is PDF − 26** (PDF 260 = printed 234), established from
the footers. Every book needs its own; do not assume.

⚠ **What OCR is good for, measured.** Page numbers, availability codes (`3/72 hrs`, `Always`),
Street Index, damage codes, ammo and fire modes all come through. **Prices do not** — `¥` reads as
`Y`, `%` or worse, and heavily stylised books (*Shadowtech*) mangle body text. Treat it as a
research aid and verify anything that changes a die roll, as the standing rule requires.

⚠ **THE SR2 CORE PDF IS NOT IN THE LIBRARY.** This entry used to say *"SR2 core for the 314
`sr2.???` (the SR2 core PDF is in the library)"*. It is not: the library holds SR3 books only
(core, CC, M&M, MitS, R3, Matrix, MDF, Critters, New Seattle, Mr. Johnson's) plus `Supplements/`,
where almost every file is marked `[no-text]` and extracts nothing — `Shadowtech`, `Shadowrun
Companion` and `Virtual Realities 2.0` among them. So the 154 SR2 weapons, armour, melee, vehicle
mods and projectiles **cannot be sourced from what is here**. Someone has to supply the book, or
the maintainer rules on what to cite.

⚠ **The MDF agents and hosts are not in the Matrix Defragged book at all.** Every one of the 17
agent names (Bloodhound, Warhound, Watchdog, Keystroke, Slowburn …) and all 10 hosts (*Ares Arms —
Retail Storefront*, *Aztechnology — Tenochtitlan Research Subnet* …) was searched for in the PDF
and appears **nowhere**; the agent rawdata (`rawdata/MDF-program-agents.json`) holds *abilities*
(Analyze, Armor, Attack …), not these. They are example content written for this system. They
therefore need a **convention**, not a citation — a way to say "original content, no book" that the
sheet and `check-packs` both understand — and that is the maintainer's call, not a page to hunt.

⚠ **Area Knowledge entries have no page of their own.** 15 of the 18 skills are Seattle districts
(Auburn, Bellevue, Redmond, Puyallup, Tacoma, Council Island, the Seattle Sewers …) — examples of
the Area Knowledge *category*, which the SR3 core index does not list as an entry: the string
"Area Knowledge" does not occur in the book. The nearest real citation is **ABOUT KNOWLEDGE SKILLS,
SR3 p.89** (verified: printed p.89 = PDF p.91), which is where a GM actually looks the rules up.
Using it for all 15 is defensible but it is a **decision about what a citation means**, so it is
left for the maintainer rather than taken here.
⚠ The other three — **Artisan, Forgery, Performance** — are not in the SR3 core PDF either, and
the upstream data itself records their source as the placeholder **`sr3.XXX`**. They are probably
Shadowrun Companion, which is in `Supplements/` as `[no-text]`.

⚠ **Folders are not documents.** A first pass counted 10 more "gaps" in
`sr3e-mr-johnsons-contacts` that are the Little Black Book's chapter names (*By Any Means
Necessary*, *Crime, Inc: The Underworld* …) stored under `!folders!`. They carry no `system` and
cannot hold a page. `tests/book-page.test.mjs` already filters to `!items!` / `!actors!` and is
right to; any new survey must do the same or it will report phantom work.

### The corpus exists now — and it does NOT close this item (2026-09-21)

All **92 books** are OCR'd to text at `C:\Users\lance\Documents\SR-OCR` (8,534 pages, 71 MB,
`2e/` and `3e/` with a `log.txt`). ⚠ **Deliberately outside the repo** — whole-book text is a
copyright surface and must not be committed. Built with `tools/ocr-pdf.ps1`.

**It still does not fill the gap, and here is the evidence, so nobody repeats the attempt.**

**1. The `???` is UPSTREAM'S OWN PLACEHOLDER. Nothing was lost in our import.** Of the 196 names
missing a page, only **61** appear in `rawdata/` with a `BookPage` field at all, and of those
entries **99 are `sr2.???` / `sr3.XXX` / `cp.???`** against **10** with a real page. The
generator never knew these pages either.

**2. Even upstream's ten "real" pages do not survive checking.** Six documents, and most disagree
with themselves — *Bio-Injector* is both `cp.29` and `pw.18`, *Ring Mount* both `fof.46` and
`r3.129`, *Secondary Controls* both `r3.118` and `sr2.264`. The one unambiguous case,
*Convertible Top* → `sr2.264`, was checked against the book: the offset is right (PDF 290 =
printed 264, from the footers) and **the item is not on that page**.

**3. Searching the corpus by name does not work.** Three passes, each tighter than the last:

| Pass | Rule | Result |
|---|---|---|
| 1 | every 4+ char token somewhere on the page | 126/200 — top hits were *adventure modules* |
| 2 | tokens within a 60-char window; common words need a gear-table page | 95/200 — still adventures, and **all 18** Seattle Area Knowledge "skills" matched prose |
| 3 | distinctive name only, on a gear-table page | 42 "strong" — and eyeballing them, mostly still wrong: *Blackout* matched a power cut, *Phoenix* the city, *Ares Scorpion* a "nova scorpion" |

The cause is structural: these names are ordinary English words (*Devil*, *Lance*, *Flail*,
*Morning Star*, *Battle Vest*) scattered through 8,534 pages of prose. Search cannot tell a table
entry from a mention, and a loose match **invents a citation**, which is the one outcome worse than
a blank.

⚠ **So this is not a data-recovery task and should stop being treated as one.** It is a
**provenance decision** for the maintainer, of the kind already framed above: 115 of 176 "SR2 core"
firearms cite the fan code `pw`, *Arasaka Jetsetter Briefcase* is `cp.???` (Cyberpunk 2020), and
the pages were never recorded by anyone. Either the content earns its own book code and pack so the
toggle can reach it, or it belongs in `archive/non-sr3-content/` with the rest of the fan
material — and either way almost none of it gets an SR2 page number.

**What the corpus IS good for**, and why it was still worth building: targeted lookups where a
human knows what they are looking for (it answered the SR2 core offset and the Equipment Table
pages in minutes), and **[#121](#121)**, checking the code's rules against the books each release.

### ✅ The fan content is out of the shipping packs (2026-09-21)

The maintainer's call: *"move the fan content to archive and give it its own code, it's not in
scope for anything I want to do right now."* Done — **121 documents citing `pw`** moved to
`archive/non-sr3-content/` by `tools/archive-fan-content.mjs`, bucketed `pw` so they are
restorable per book. `sr3e-sr2-firearms` goes from 176 documents to 61, and **no shipped document
cites a fan code any more** (`tests/fan-content.test.mjs` ratchets it).

⚠ **The 200 unknowns did NOT move.** A blank or `???` page is *unknown*, not fan — moving those
would be a guess dressed as a cleanup. So the missing-page backlog is **unchanged at 200**; what
changed is that the packs no longer mix fan content in with the official books.

⚠ **`pw` is deliberately NOT in `SOURCE_BOOKS`**: a code with no pack behind it renders an empty
checkbox. If it is ever restored, it needs its own pack and a registry entry in the same commit.

**So steps 1, 3 and 4 of the original plan are DONE** (the schema carries `bookPage` on every type,
`check-packs` reports gaps, the sheet renders *"SR3 p.303"*), and step 2 is what remains. It needs
one of: the SR2 book, a ruling on the Area Knowledge citation, and a convention for authored
content. Until then the ceiling in `tests/book-page.test.mjs` stays at 200 — it is not slipping,
it is at the floor of what is reachable.

**Progress:** `GearData` gained `bookPage` (with `rating`, `availability`, `streetIndex`) in 0.5.2
— [#118](TODO-DONE.md#118) — and the character importer now keeps the export's `BookPage` for plain gear.

### 2026-09-13 — built on `feature/book-pages`: 934 → 200 missing

All four steps done; **734 documents** given a page (repo and install), **200** left.
1. **Schema** — `bookPage` on Skill, Quality, Summoning, ComplexForm, Program, Cyberdeck and Contact
   items and on Character, NPC, IC, Agent and Host actors (data-model change → full restart).
2. **Filled** by `tools/fill-book-pages.mjs` from `tools/data/book-pages.json` — every entry carries
   its name and *why*, so the sourcing can be reviewed line by line:
   - **Skills** 420/438: 316 from the upstream generator's own `source`; knowledge, language and
     B/R skills the core book describes only as a category get that category's section (Knowledge
     p.90, Language p.91, Build/Repair p.85 — each read in the PDF); Program Design Matrix p.25;
     Hacking / Cybercombat / Programming *Matrix Defragged* p.11.
   - **Contacts** 62/62 from their notes' own citation (`lbb.53`); the **example characters** 4/4
     from the Little Black Book's contents page (lbb.38-40). New code **`lbb`**.
   - **Matrix Defragged** 88/116 from the PDF (printed page = PDF page): decks p.35, programs
     pp.28-32, IC entries pp.40-44, passive IC p.25.
   - **SR2 `???`** 160/314 from the upstream SR2 data by name.
3. **`npm run packs:check`** now reports missing pages and pages naming another book (information,
   not yet a fault). **`tests/book-page.test.mjs`** ratchets the shipped count: 200, may only fall.
4. **Shown** as *"SR3 p.303"* under the raw code on every item sheet (`scripts/data/book-page.mjs`,
   `BookPage.format`) — including the seven layouts that never had the field — and on the actor Bio tab.

⚠ **Correction:** step 2 above says *"the SR2 core PDF is in the library"*. **It is not** — 32 SR3
books, no SR2 core. That is why 154 SR2 placeholders stay `???`.

**Still missing (200), and why:**
| | Count | Needs |
|---|---:|---|
| SR2 packs `???` | 154 | the SR2 core PDF (84 are "unknown" even upstream) |
| `sr3e-mdf-agents` | 17 | not in the book — this project's own (commit `6e06863`) |
| `sr3e-mdf-hosts` | 10 | not in the book — "example hosts added" (`b2d8c3e`) |
| Area Knowledge skills | 15 | no page in SR3 core; upstream `sr3.XXX` |
| Artisan, Performance, Forgery | 3 | not in SR3 core; upstream `sr3.XXX` |
| Hermes Ikon | 1 | not in *Matrix Defragged*'s deck table |

**Decision needed — misfiled content** (now visible because it has a page): `packs:check` lists
**141** documents whose page names a different book from their pack. **121 are fan content (`pw`)
and 1 `cp`** sitting in the SR2 core packs, i.e. shipping un-toggleable fan material, which the
archive policy says belongs in `archive/non-sr3-content/`; **21** are SSC, Fields of Fire and
Rigger 2 items in SR2 core packs (SSC and FoF have packs of their own; Rigger 2 has no code); and
**Kamikaze** (`sr3e-mm-drugs`) is SR2. Moving them is a content decision, not a page fix.

What the system writes for content it made itself (the 27 MDF agents and hosts) is also open — a
`sr3e` provenance code, or an exemption in `check-packs`.

<a id="118"></a>

## 187. Gear descriptions — paraphrased from the books

**Group:** 📦 Content gaps · **Systems:** packs, gear

Gear items have thin or missing descriptions. The books are in the maintainer's library
(`Shadowrun 3rd Edition PDFs`, real text layer; `pdftotext -layout`). **Paraphrase, never copy** — the
text is copyrighted; write each in our own words, with the book code and printed page already on the item
(`system.bookPage`). Work in batches by pack/book; a generator (`tools/build-default-gear.mjs`) or a
patch tool goes through `packs-src` (CLAUDE.md, *Compendium packs*) and needs a migration only if owned
copies should be filled (fill blanks, never overwrite). Related: [#91](#91), [#92](#92), [#117](#117).

## 240. Pack clean-up: truncated vehicle names, aircraft typed as cars — **found 2026-10-18**

**Group:** 📦 Content gaps · **Systems:** packs, vehicles

Found while adding stall speeds: three Rigger 3 vehicles are named just **"A"** (r3.192), **"P"** (r3.176) and
**"Lockheed"** (r3.178), and three aircraft are typed **car** (the Lockheed C-260 Transport, "Lockheed", "A"). Read
the R3 rows for the full names and types, fix the pack (`packs-src/sr3e-r3-vehicles/`) and its source data, with a
migration that renames owned copies still carrying the short names.

**Also found 2026-10-24 (TODO 257):** the **N-C Bergen (tractor)** and **(trailer)** (r3.192) are a road train typed
**fixedwing**, and the **Vulkan Electronaut** is a minisub typed **ship**. Check both against the R3 rows.

## 286. Pack data no book in the library can verify — **surveyed 2026-10-27**

**Group:** 📦 Content gaps · **Systems:** packs, books

While filling each gun's printed Recoil Compensation (TODO 280, on `claude/quirky-mayer-32wuvg`), the TSS guns were ruled out of
scope because their book isn't in the library, and the maintainer said: *"i'm very tempted to do some house
cleaning on the data and get rid of anything i cant verify"*. This item sizes it. **Nothing is removed yet.**

**Method.** Every `system.bookPage` in `packs-src/**` (top-level documents **and** every embedded item in the
actor packs), read through `BookPage.codes` (so `sta2` → `sota2`), mapped against
`C:\Users\lance\Documents\Github\Shadowrun 3rd Edition PDFs` and `Supplements/`.

### The codes, against the library

| Code | Book | In the library? | Docs (packs + `sr3e-skills`) |
|---|---|---|---:|
| `sr3` `cc` `mm` `mits` `sota2` `lbb` `mat` `matrix-defragged` | Core · Cannon Companion · M&M · MitS · SOTA 2064 · LBB · Matrix · MDF v2 | ✅ text layer | — |
| `r3` | Rigger 3 | ✅ as **Rigger 3 Revised** (spot check: Plutocrat `r3.184`, HSCT `r3.178` sit 3-4 pages on in R3R's PDF — consistent, not a different book) | — |
| `fof` | Fields of Fire (SR2) | only co-cited with `sr3` (5 docs) — verifiable through `sr3` | — |
| `sota` | State of the Art 2063 | ⚠ `[no-text]` — OCR in `SR-OCR/3e/Supplements/` | 40 + 9 skills |
| `twl` | Target: Wastelands | ⚠ `[no-text]` — OCR exists | 19 + 3 skills |
| `ssg` | Sprawl Survival Guide | ⚠ `[no-text]` — OCR exists | 11 |
| `tal` | Target: Awakened Lands | ⚠ `[no-text]` — OCR exists | 3 |
| **`tss`** | The Shadowrun Supplemental (fan, `fan: true`) | ❌ **not in library** | **130 + 28 skills** |
| **`fra`** | France Sourcebook | ❌ **not in library** (FAM 95, EXOCET, VAUBAN are in no OCR'd book, Shadows of Europe included) | **7** |
| **`ger`** | Germany Sourcebook | ❌ **not in library** (Zeiss is *named* in SoE/SOTA 2063/Dragons, but not these entries) | **2** |

So the `[no-text]` books are verifiable (OCR, never committed) and are **not** in this clean-up. The
unverifiable set is exactly **`tss` `fra` `ger`: 167 documents, 14 packs.**

### Per pack

| Pack | Docs |
|---|---:|
| `sr3e-tss-spells` | 40 |
| `sr3e-tss-vehicles` | 33 |
| `sr3e-tss-firearms` | 32 |
| `sr3e-tss-adept-powers` | 9 |
| `sr3e-tss-cyberware` | 9 |
| `sr3e-tss-bioware` · `-drones` · `-melee` | 2 each |
| `sr3e-tss-armor` | 1 |
| `sr3e-fra-vehicle-mods` · `-vehicle-weapons` · `-cyberware` · `-firearms` | 3 · 2 · 1 · 1 |
| `sr3e-ger-cyberware` | 2 |
| `sr3e-skills` (system pack) — `tss` knowledge skills: Accounting, Acting, Current Affairs, Forensics, Law, Pharmacology, Stockbroking, … (some names twice) | 28 |

### What references them

- **Embedded copies: none.** No item embedded in `sr3e-mr-johnsons-contacts` (1,324) or
  `sr3e-example-characters` (80) cites `tss`/`fra`/`ger`. A few contact skills share a *name* with a `tss` skill
  (Law ×7, Navigation, Acting, Forensics, Pharmacology…) — generic knowledge skills, not links; they stay.
- **`system.json`** — the 14 book pack declarations. **`scripts/config.js`** — `SOURCE_BOOKS` entries `fra`, `ger`,
  `tss` (all off by default; `tss` `fan: true`) and a comment naming Ruthenium Skin Implants (tss).
- **`scripts/data/mod-rating-table.mjs`** — rows keyed `sr3e-fra-vehicle-mods`, `-vehicle-weapons`,
  `sr3e-ger-cyberware`, `sr3e-tss-cyberware`. **`scripts/data/book-page.mjs`** — labels only (harmless to keep).
- **`tests/shock-stun.test.mjs:92`** asserts the TSS Yamaha Pulsar (`sr3e-tss-firearms/.sr3e-firearm-0650`) is a
  shock weapon. No other test names these packs; `tests/source-books.test.mjs` derives from the manifest.
- **`tools/data/book-pages.json`** (28 `tss.` pages) · **`tools/data/collapsed-mods.json`** (7) ·
  `tools/patch-pack-bonuses.mjs` comment. No generator emits these packs (no `generatedBy`; `build-default-gear`
  covers default-on books only). Upstream rows stay in `rawdata/SRCG-SR3-*.json` regardless.
- **Legality** (`scripts/data/legality*.mjs`, on `claude/quirky-mayer-32wuvg` and `feature/mods`, not `main`) — no
  mention.
- **Docs:** `.claude/rules/source-books.md` (packs-per-book line, off-by-default row), `.claude/rules/adept-powers.md`
  and `audit/adept-powers-audit.md` (*117 powers … `tss` 9*), `audit/rules-check-0.6.0.md` (record — leave),
  [#9](#9) (cites `tss` as the restore precedent), and **#281** on `claude/quirky-mayer-32wuvg` (TSS/France RC
  unread — moot if they go).
- **Worlds:** Foundry embeds, so characters already holding a TSS item keep it whatever happens to the pack.

### Options

1. **Archive like SR2** (`archive/<name>/`, sources + exact `system.json` declarations + restore README, as
   [#158](TODO-DONE.md#158) did) — out of `system.json`, `packs/`, `packs-src/`; the 28 skills move out of
   `sr3e-skills` into the same archive; `SOURCE_BOOKS` entries go (or stay as empty checkboxes, like `pw`);
   mod-rating rows, the shock-stun assertion, the tool data and the docs follow. Reversible if the books turn up.
2. **Drop** — the same edits without the archive; git history is the only copy (and `rawdata/` still holds the
   upstream rows, so a regeneration could bring them back).
3. **Keep, flagged** — leave them shipping (off by default already), mark each document unverifiable (a flag the
   item sheet shows) and exclude them from rules work (RC fill, audits) explicitly.

Each option also needs `npm run packs:build`, `packs:install` (Foundry closed), a `packs:check:repo`, and the
install's stale copies removed — and is a **feature-branch** change, not a fix.

**Maintainer's decision (2026-10-27): option 1 — archive, like SR2** — and the 28 `tss` skills in
`sr3e-skills` go the same way as the packs. To do on a feature branch.

## 326. Split or retype the Little Black Book's 12 compound gear stubs — **found closing #86, 2026-12-02**

**Group:** 📦 Content gaps · **Systems:** packs, gear

[#86](TODO-DONE.md#86) left these in `sr3e-mr-johnsons-contacts`: one item naming several things. Split the
real gear into pack items (Goggles, CMT Avatar), and leave category placeholders as plain GM notes.

- Antiquities and Oddities Dealer — `Metamagic [Initiate Grade 3]: Divining, Masking, Shielding`
- Corporate Security Guard — `Goggles (low-light, thermographic)`; `Light Security Armor [helmeted 7/6, unhelmeted 6/4]`
- Cult Member — `Cult Regalia (clothes, badges of membership, etc.)`
- Gunsmith — `Firearms Accessories (scopes, barrels, etc.)`
- Hermetic Academic — `Metamagic [Initiate Grade 2]: Centering (Incantations), Psychometry`
- Lorekeeper — `Metamagic [Initiate Grade 2]: Centering (Ancient Languages), Masking`; `Various Magical Scrolls, Tomes and Writings`
- Trid Pirate — `CMT Avatar (with vidlink display, electronics tools)`

(`Bone Lace, Plastic` and `Spur, Retractable` are single pack names, not lists.) A pack change needs a world
migration too (`.claude/rules/packs-and-migrations.md`).

## 359. Three France vehicle mods are not described (provisional number) — remainder of [#320](TODO-DONE.md#320)

**Group:** 📦 Content gaps · **Systems:** packs, vehicles

Lure Ammo AM-56, VAUBAN Missile A.T. and VAUBAN Vehicle A.T. cite FRA p.141. The France sourcebook is not in the
maintainer's library, so their note says it was not checked. Needs the book (or the maintainer's ruling on the text), then
`MOD_DESCRIPTIONS`, `node tools/fill-mod-descriptions.mjs`, `npm run packs:build`.

<a id="361"></a>

### 🔧 Tooling & infrastructure

## 7. Expand test coverage for combat, initiative and pools

**Group:** 🔧 Tooling & infrastructure · **Systems:** e2e, ranged

**Audit 2026-12-02:** The ranged e2e now exists (`tests/e2e/ranged.spec.mjs`, 8409e75f) but never exercises recoil: fire mode → recoil → dodge → soak is still uncovered end to end.

Existing: `tests/{combat-rules,damage-codes,initiative,skill-bonus,source-books,targeting}.test.mjs`,
run via `tests/run.mjs` with the `tests/helpers/foundry.mjs` stub. Read before adding.

Gaps — every one was a real defect the audit found by hand and no test caught:

- **Pool refresh at the round boundary.** Combat/Spell/Astral/Hacking were refreshed only in
  `endCombat`, staying spent across rounds. Fixed `30bab18`.
- **Recoil reset at all three phase boundaries** (pass, new round, end of combat). Fixed `802c99b`.
- **Full Defense ending at a turn boundary** rather than at end of combat. Fixed `30bab18`.
- **Combat Pool derivation** — ⌊(QUI+INT+WIL)/2⌋, wound mod folded in, available = derived −
  spent floored at 0, spending accumulates rather than overwrites.
- **Spell Pool** ⌊(INT+WIL+MAG)/3⌋ and null-for-non-Awakened.

Common thread: state that used to reset because every round called `endCombat()`, orphaned
when rounds became continuous. `audit/combat-audit.md:338-356` lists the full eight-item
reset block; `tempMagicLoss` is the one whose correct lifetime was never established.

### ✅ The e2e layer now exists — 16 unit suites (~380 assertions) + 12 Playwright tests

`npm run test:e2e` drives two real clients plus a GM. It covers what unit tests structurally
**cannot**: behaviour that only exists when two people look at the same card. Every one of the
defects in [#24](TODO-DONE.md#24)'s table was invisible to a fully green `npm test`.

Three harness facts worth knowing before writing another spec — each cost a wrong diagnosis:

- **Foundry serves from its data directory, not the repo.** `scripts/` `styles/` `lang/` are
  NTFS junctions back to the checkout; the preflight byte-compares what is served and refuses
  to run on drift. A whole run once passed against the *previous session's* code.
- **A stale GM CLIENT breaks GM-routed fixes invisibly.** Every authoritative write runs on
  `game.users.activeGM` — usually a human tab open for hours, already holding the old module.
  The caller just sees a number that stays 0. `game.sr3e.loadedAt` + the `sr3e.debug.loadedAt`
  query let the preflight name whose tab to reload. The janitor is an *assistant* GM and so is
  **not** `activeGM`: with the Gamemaster logged in, writes land in their browser.
- **Specs must ARRANGE determinism, not tolerate randomness.** The spellcasting spec depended
  on a cast succeeding — 6 Sorcery dice at TN 5 fail outright ~9% of the time, and a failed
  cast posts no resist button, so it died on a missing selector about one run in twelve. It had
  been reported green repeatedly before the full suite happened to lose the coin toss.

**Closed 2026-09-21 for the unit half — `tests/pools.test.mjs`.** Of the gaps listed above, the
pool derivations and the reset boundaries were covered; what was NOT covered, anywhere, was
**`endCombat` itself**. `tests/initiative.test.mjs` pins `_endOfTurnReset` and `startCombat`, and
nothing pinned the two clears that belong to the end of a FIGHT rather than a turn: Spell Defense,
and **`tempMagicLoss` — the flag this entry calls "the one whose correct lifetime was never
established"**. It is established now, and verified by deleting the clear and watching the suite
fail. The new suite also pins ⌊(QUI+INT+WIL)/2⌋ and ⌊(INT+WIL+MAG)/3⌋ directly (they were asserted
only incidentally, inside an adept-power test), the floor at 0 on a spent pool, and Spell Pool
being **null** rather than 0 for a mundane.

⚠ It also asserts the two end-of-fight clears are **NOT** in the per-turn reset. Moving
`clearSpellDefense` there would look like tidying and would erase a mage's declaration the moment
the round ticked over — Spell Defense is committed for a whole Combat Turn.

### Still open: the ranged flow end-to-end

⚠ No e2e coverage for **fire mode → recoil → dodge → soak**, the most-played path in the system and
the one with the most moving parts. It is e2e rather than unit work because the dodge declaration
and the soak card live on a different client from the attack. Left open deliberately: writing that
spec needs a running Foundry to verify against, and a spec that has never been run green is worse
than no spec.

## 121. Check the code's rules against *sr3-guides* on every version bump — **requested 2026-09-14**

**Group:** 🔧 Tooling & infrastructure · **Systems:** tooling, books

**Request (maintainer):** a repeatable task that makes sure our interpretation of the rules in code
matches the rules as explained in `guides/` (sr3-guides, moved into this repo by [#127](TODO-DONE.md#127)) — and it is **part of every
release**: run it on each version bump. **The first run waits until the 0.6 branches (100, 117, and
119) are merged back to `main`** (the maintainer, 2026-09-14: not before).

**What sr3-guides is:** the maintainer's own GitHub Pages site (Jekyll, its own repo), *SR3 Table
Reference*. Every rule on it cites a book and printed page; `{: .fixed }` boxes record corrections to
the Gemini gists it began from, `{: .house }` boxes mark house rules (not in any book). Pages today:
`rules/` combat, grenades, healing, reloading · `street/` cyberware grades, gear and fencing, SINs ·
`magic/` awakened primer · `hiring/` (house rates). `sources.md` holds its abbreviations and method.

**The check, each release:**
1. For each guide page, list its cited rules (a rule + *(BOOK p.N)*), skipping `.house` boxes.
2. Find where the system implements each — CLAUDE.md's section, the pure function, its test.
3. Compare. **Agree** → record it and move on. **Any difference at all** — the code and the guide
   disagree on a number, a reading, a page, or one covers something the other does not — is
   **never settled by picking a side**.
4. ⚠ **The PDFs are the source** (the maintainer, 2026-09-14). Neither the code nor the guide is the
   authority; the book is (`C:\Users\lance\Documents\Shadowrun 3rd Edition PDFs`, real text layer).
   Every difference is **verified against the PDF** — quote the book's sentence and its printed page
   — and/or **brought to the maintainer**. Report each one as: the rule, what the code does, what
   the guide says, what the PDF says (quoted, with page), and which side is wrong. Bring it to the
   maintainer when the PDF does not settle it (ambiguous wording, two passages disagreeing, a book
   not in the library, a `.house` rule the code implements) — do not decide those alone.
5. Record the run: date, version, guide commit, one line per rule with its outcome and the PDF
   quote for every difference, in `audit/guides-crosscheck.md` (created by the first run), so the
   next run diffs against it and only re-reads what changed.
6. A verified divergence in the code becomes a TODO (bug on `main`) before the release goes out; one
   in the guide is reported to the maintainer, whose site it is.

**Make it repeatable:** a `tools/guides-crosscheck.mjs` that extracts the cited rules from the guide
pages into a checklist (rule text, citation, page, `.house`/`.fixed` excluded) and diffs it against
the last run's record — the comparison itself is a reading task, so the tool's job is to make sure
nothing is skipped and nothing unchanged is re-done. Then a step in the release checklist (CLAUDE.md,
*Versions and branches*).

Known overlaps to expect on the first run: reloading (TODO 114, SR3 p.280), healing (TODO 115),
grenades (the Grenade Range Table, SR3 p.119), cyberware grades (TODO 86, M&M p.45), combat (the
ranged sequence, dodge, staging).

<a id="122"></a>

## 295. `patch-johnson-stats.mjs --check` churns the checkout's LevelDB — **found 2026-11-08 (TODO 84)**

**Group:** 🔧 Tooling & infrastructure · **Systems:** tooling, packs

Even with `--check`, `tools/patch-johnson-stats.mjs` opens `packs/sr3e-mr-johnsons-contacts` directly, which rewrites its
log and MANIFEST. Read through `tools/lib/pack-copy.mjs` instead (the packs-and-migrations rule) and add it to
`tests/pack-churn.test.mjs`.

## 327. Import one real generator export per metatype — **left from #93, 2026-12-02**

**Group:** 🔧 Tooling & infrastructure · **Systems:** tooling, packs

[#93](TODO-DONE.md#93)'s last check. The importer is unit-tested on a troll fixture re-imported as each metatype
(`importer.test.mjs`); what's left is one real export each of an elf, a dwarf and an ork, compared with the
generator's own sheet, and a human import showing no racial notification. Needs export files from the generator.

### 🧹 Housekeeping

## 6. Open upstream bugs and PRs for the pushed non-Shadowfork branches

**Group:** 🧹 Housekeeping · **Systems:** tooling

Target **upstream** (`williamdiffey/The2ndChumming3e`), not origin (`darkbushido/…`).
`origin/main` is level with `upstream/main`, so each PR is a clean diff.
All four are already merged into Shadowfork locally.

| Branch | Ahead | Content |
|---|---|---|
| `origin/player-combat` | 1 | `0c45bc5` dodge declaration → defending player |
| `origin/initiative-rounds` | 4 | `5985910` initiative as explicit action queue + `tests/initiative.test.mjs` |
| `origin/skill-bonus-dice` | 4 | `7190d20` skill bonus dice on every roll path + `tests/skill-bonus.test.mjs` |
| `origin/spell-self-target` | 4 | `74d0ab4` spells castable on caster + `tests/targeting.test.mjs` |

The three 4-commit branches each carry the same `6962d2c` test-harness commit merged from
the `tests` branch — upstream sees it three times unless it lands once first. Consider
landing the harness alone, then rebasing the rest.

`player-combat` and arguably `spell-self-target` are defect fixes — open a bug describing
the broken behaviour and reference it from the PR. `gh` defaults to origin; confirm the
target repo on every command.

## 85. Review `devdrawdiy/sr3e` for functionality we lack

**Group:** 🧹 Housekeeping · **Systems:** tooling

**Raised 2026-09-01.** <https://github.com/devdrawdiy/sr3e> — an independent Shadowrun 3rd
Edition Foundry system. Read it to find **functionality we are missing**, and write that up.

⚠ **NO CODE MOVES FROM THAT REPO. The maintainer's instruction, 2026-09-01.** The deliverable
is a documented list of capability gaps — features, flows, rules coverage — not a port, not a
patch, not a "borrowed" helper. If something there is worth having, it gets designed and built
here from the rules.

⚠ **A different project, not our upstream.** Ours forked from `williamdiffey/The2ndChumming3e`
(still the `upstream` remote). This is a separate lineage, so expect different data shapes,
different Foundry-version assumptions and different rules interpretations — a disagreement is
as likely to be *their* reading as a gap in ours. Note which, when writing it up.

Worth looking for specifically, since these are our known holes: a gear-acquisition flow
([#82](TODO-DONE.md#82)), an action economy ([#48](TODO-DONE.md#48)), a karma/nuyen ledger ([#79](TODO-DONE.md#79)), character
generation, and anything covering the run structure in Mr Johnson's Little Black Book p.5-35
([#83](#83)).

### Still open

- ✅ **Foldered by the book's own sections, 2026-09-01** — `tools/folder-johnson-contacts.mjs`.
  Ten folders, all 62 filed, both pack copies, `packs:check` clean.

  ⚠ **How v14 stores compendium folders was VERIFIED against the installed build**, not guessed:
  `dist/database/backend/compendium-folder.mjs` gives the folder class `collectionName =
  "folders"` and `sublevel = this._db.sublevels.folders`, so they are ordinary records under a
  **`!folders!<id>`** key in the same LevelDB, and a document joins one via its own `folder`
  field. A folder's **`type` must equal the pack's document type** (`Actor` here) or Foundry
  throws on load.

  ⚠ **Folder ids are derived from the section name, not random.** A random id would create a
  second duplicate set on every run and orphan the first — tedious to clean out of a LevelDB.

  ⚠ **The pack's names and the book's headings do not always match.** The book prints
  "CORPORATE SECURITY" and "GHOUL"; the pack has "Corporate Security Guard" and "Ghoul (Human
  Ghoul)". A heading that PREFIXES the pack name is accepted — one-directional and anchored at
  the start, because a loose substring match would file "Corp Decker" and "Corp Scientist"
  under whatever heading contained "Corp".

  Sections, in printed order: Who Watches the Watchmen? · The Show Must Go On · By Any Means
  Necessary · Here Come the Suits · Down and Dirty · Crime, Inc: The Underworld · Sinless in
  Seattle · Workin' the Mojo · To Serve and Protect · Essential Services: Workers.

- **The 62 still have no images.** A directory of `mystery-man.svg` is a poor browse.
  AI-generated token/portrait art is being looked into — **not a today problem** (noted
  2026-09-01). Whatever generates them, the pack write is the same shape as
  `tools/patch-johnson-contacts.mjs`: set `img` and `prototypeToken.texture.src`, both copies
  of the pack, Foundry closed.
- **`NpcData` has no karma fields at all** — no `karma`, `totalKarma` or `karmaPool`. An NPC
  needing a Karma Pool must be a `character`, which is exactly what these 62 are.
- **Nothing yet consumes `professionalRating`.** It is *displayed* — an editable field in the
  Bio tab's Personal Information block, and a read-only gold **PR n** badge in the sheet header
  when it is set — but no roll or flow reads it.
  ⚠ **Two places, one input.** The badge is deliberately read-only: a second element carrying
  `name="system.professionalRating"` would give the form two fields with the same name, which
  makes `FormDataExtended` return an array and silently breaks the save. Same trap as Recoil
  Compensation, which is shown on two tabs and carries the `name` on only one.
  ⚠ The field shows when PR > 0 **or** the viewer is a GM — both conditions are needed, not
  alternatives: hiding at 0 keeps a meaningless "PR 0" off every player's sheet, and hiding it
  from the GM would leave no way to set it in the first place.
- **The run-structure half of the book** (p.5-35) is untouched, and is probably what "the little
  black book" most evokes.

<a id="86"></a>

## 130. Store implant names plainly, with the rating only in the field

**Group:** 🧹 Housekeeping · **Systems:** cyberware, packs

> **Note (2026-10-24):** the rename itself is now done by [#261](TODO-DONE.md#261) on `feature/cyberlimb-mods-marked` — every rated
> item is ONE pack document with the level in its rating, and the 0.8.0 migration renames owned copies. What is left
> here is the maintainer's call (not archived, not marked done): confirm the name-keyed lookups listed below
> (`SRCG_BONUSES`, the `config.js` registries, the healing regexes) behave on plain names in play.

Raised 2026-09-21 as the remainder of [#122](TODO-DONE.md#122), which made the **field** authoritative but left
every shipped name as `Wired Reflexes [2]`. The maintainer's original ask has two halves; this is the
second: *"is there a way to get the name 'Wired Reflexes' with a rating '2' to display as 'Wired
Reflexes [2]'"* — yes, `displayName(item)` already does it, and it now covers cyberware and bioware.
So the machinery is in place and this is the rename itself.

**Why it was not done with #122:** the rename is the risky half, and none of the risk is in the
rename. Before a single name changes, every **name-keyed** lookup has to be found and moved to a stem
or to `srcgName` (the upstream identity field cyberware already carries):

- `SRCG_BONUSES` — keyed **with brackets**, and `tests/cyberware-names.test.mjs` shows 43 entries
  already renamed once; a second rename without it silently drops every bonus on those implants.
- the registries in `config.js` — `triggeredAugmentations`, `quicknessNotForReaction`,
  `reactionExclusive`, `augmentationSkillDice`. CLAUDE.md already warns these must match a **stem**,
  never a full name, and the move-by-wire note records getting this wrong once.
- migrations that match by name, and the healing `EQUIPMENT` regexes.
- **compendium pickers**: add `system.rating` to `CONFIG.Item.compendiumIndexFields` and append
  ` [N]` where entries are drawn, or the picker shows five identical *Wired Reflexes*.
- `displayName` at every sheet row and chat card that prints these names.

Then the rename itself: the packs (derived ids, repo **and** `--install`), and a migration for the
embedded copies in worlds already in play — Foundry embeds items, so a pack rename reaches nobody
who already owns one.

⚠ **A rename is not reversible by a fill-blanks migration**, which is what every other migration
here is. Worth a plan and the maintainer's go-ahead before starting, not a drive-by.

## 344. The one-off GM tool that clears what sidebar NPCs collected — keep, ship, or drop? (provisional number) — **split from #260, 2026-12-03**

**Group:** 🧹 Housekeeping · **Systems:** tooling

Before [#260](TODO-DONE.md#260)'s fix, wounds and statuses given to an unlinked token landed on its sidebar NPC, so
every new token dragged out carries them. `SR3ENpcReset.js` (66efba26, `tests/npc-reset.test.mjs`) clears them. The
maintainer's call: whether it ships as a GM tool, how it is reached, and whether to run it once on the play world.


**Ruled 2026-12-06 (maintainer): run it once on the play world, then drop it** — the bug cannot recur after #260, so nothing ships. As GM, click **🧹 Reset shared NPCs** in the GM tools (`sr3e.js`, `sr3e-npc-reset-btn`). Then remove that button, `scripts/SR3ENpcReset.js` and `tests/npc-reset.test.mjs`, and close this item.

### 📌 Notes & parked

### Split off from the e2e walks, 2026-12-03
