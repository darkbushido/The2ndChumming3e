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

## Where 0.6 stands — 2026-09-26

**0.6.0 and 0.6.1 are released** (tags `v0.6.0`, `v0.6.1`; guides on `gh-pages`). The 0.6 work order
(the action economy, #18, then easiest first) is built and shipped; its record is in
[TODO-DONE.md](TODO-DONE.md) and the git history. What it left open:

| # | Item | Waiting on |
|---|---|---|
| [47](#47) · [48](#48) · [49](#49) · [18](#18) · [124](#124) | Ready Weapon, the action ledger, hands, weapon accessories, drug rules | the live check in TESTING.md §40 — they stay open until it is walked. Remainders inside them: Take Aim across phases (#48), two-gun Quick Draw and dual-wield billing (#47/#49) |
| [7](#7) | More test coverage for combat, initiative and pools | nice to have |
| [127](#127) | Tagged releases | the maintainer's last steps: hand the players the guides URL, archive the old `sr3-guides` repo |

**0.6.2 is released** (tag `v0.6.2`). **Next is 0.6.3, bug fixes on `main`:** every confirmed bug is fixed as of
2026-09-28. That covers #137, #151, #161, #177 and #198–#202, on `fix/rigger-dumpshock` and awaiting release.
164 and 176 are feature work and sit under *Rules not implemented*.

## Contents

**109 open.** 210 done — see [TODO-DONE.md](TODO-DONE.md).

| Group | Open |
|---|---|
| 🔵 In progress | [93](#93) 🧪 Test in Foundry — everything on branch `fix/racial-mods` |
| 📕 Rules not implemented | [47](#47) Ready Weapon is unmodelled — you can attack with a weapon you never drew<br>[48](#48) The GM hand-charges every action — most of them are knowable<br>[49](#49) Nothing models hands — what is held, and how many can be held<br>[176](#176) Rules check 0.6.1 — Rules the guides state that the code does not implement<br>[203](#203) Spare clips belong to one weapon<br>[226](#226) Pain Resistance against pain itself<br>[227](#227) Off-road Handling and Speed<br>[228](#228) Initiation, metamagic, geasa and magical groups<br>[229](#229) Learning spells, and starting Spell Points<br>[230](#230) Detection spells: range and results<br>[231](#231) Drones from a deck: actions, subscriber lists, range, sensors<br>[232](#232) The Karma award table<br>[233](#233) Rockets and missiles<br>[236](#236) Magic Loss checks for the other triggers<br>[237](#237) One primary drone, and firing only from it<br>[238](#238) Spells on vehicles: Body and half Armor on the Object Resistance<br>[239](#239) Shock Glove charges<br>[240](#240) Pack clean-up: truncated vehicle names, aircraft typed as cars<br>[265](#265) Mods that attach to vehicles and drones<br>[266](#266) Every mod says what it is a mod FOR; the armour options become one document each<br>[276](#276) Mods installed inside the item they modify — weapons first<br>[278](#278) Weapon damage — a destroyed barrel's repair, and the barrel extension's price<br>[279](#279) Cannon Companion gunsmithing — firearm design and customisation<br>[282](#282) Vehicle weapons fire with no recoil<br>[287](#287) Vehicle and drone design — a chassis and Design Points (R3R) |
| 🪄 Spells & drugs | [124](#124) Drug rules — addiction, tolerance and effects<br>[297](#297) The Vehicle Designer as a shop — a wizard with cards, art and a mod shelf<br>[311](#311) Magic-circle and lodge tiles for summoning and other magical work<br>[312](#312) Insect spirits — what the first cut leaves out (MitS p.127-137) |
| 🖥 Matrix | [120](#120) A Matrix Defragged adapter for HoloSuite Hacking (fork)<br>[128](#128) Overwatch's crash trigger, Suppression, and the Security Sheaf's Trigger Steps<br>[130](#130) Store implant names plainly, with the rating only in the field<br>[178](#178) Ammunition: tip colour by ammo type, and magazine art by weapon class<br>[179](#179) Armour: a drawn icon per garment — and armour mods look wrong<br>[180](#180) Drugs: drawn icons in the same style<br>[181](#181) Firearms: one icon per weapon class<br>[182](#182) Melee, projectile, thrown and vehicle weapons: icons by weapon kind<br>[183](#183) Vehicles and drones: an icon that shows class, movement and seats<br>[184](#184) Adept powers: a meditating figure with an aura<br>[185](#185) Bioware and cyberware: an icon that shows what the implant is<br>[186](#186) Spells: a mystic circle, colour-coded to what the spell does<br>[187](#187) Gear descriptions — paraphrased from the books<br>[188](#188) Rated equipment: rethink "each item × the number of ratings"<br>[257](#257) Top-down token art for every vehicle and drone<br>[292](#292) The Killer, Sparky and Ripper IC: damage and notes follow the old gradings<br>[307](#307) A visual host map — Defragged first, then Orthodox<br>[308](#308) Side-firing fixed mounts: recoil onto Handling and a Crash Test |
| 📦 Content gaps | [9](#9) Re-add the archived fan books and conversions<br>[11](#11) Restore the sr3e-macros pack (and the character importer's delivery)<br>[19](#19) Convert the SR3 GM Screen into a compendium — as data, not page images<br>[83](#83) Mr Johnson's Little Black Book<br>[85](#85) Review `devdrawdiy/sr3e` for functionality we lack<br>[86](#86) The Little Black Book contacts' cyberware does nothing<br>[91](#91) Core gear that ships nowhere — eight item types with zero documents<br>[92](#92) Repeat the gear audit for the other default-on books<br>[104](#104) Art for the vehicles<br>[117](#117) Every shipped document must carry a book and page<br>[125](#125) Evaluate shadowrun2e.com as a source for 2nd-edition gear |
| 🔧 Tooling & infrastructure | [7](#7) Expand test coverage for combat, initiative and pools<br>[18](#18) Structured gear data for weapon-accessory TN modifiers<br>[105](#105) Tie vehicle passengers to the Rideable module<br>[121](#121) Check the code's rules against *sr3-guides* on every version bump<br>[127](#127) Tagged releases, with the guides versioned beside them<br>[293](#293) Find text-layer misreads in the PDFs whose text layer is OCR — re-read formulas and figures from the page image<br>[294](#294) Little Black Book contacts' alphaware ships as Standard grade — *LBB pp.40-67*<br>[295](#295) `patch-johnson-stats.mjs --check` churns the checkout's LevelDB<br>[298](#298) Web gear designer on GitHub Pages — weapons first, imports into Foundry<br>[300](#300) Weapon designer as a shop — chips, picture cards, misfits, per-model art (follow-up to TODO 298) |
| 🧹 Housekeeping | [6](#6) Open upstream bugs and PRs for the pushed non-Shadowfork branches<br>[286](#286) Pack data no book in the library can verify |
| 🗂 Unsorted | [190](#190) DocWagon and lifestyle expire — track the date and let a month go by<br>[196](#196) Healing takes time — record the result, apply it when the time has passed<br>[204](#204) Chunky Salsa ignores the map — asks the GM to draw walls the scene already has<br>[209](#209) Barrier Ratings on map walls, and blasts that open ½-metre holes<br>[212](#212) GM undo for a Karma spend<br>[216](#216) Adding Karma Pool to a roll didn't add any dice<br>[217](#217) Ploder's Karma Pool is 9 after only 34 Karma<br>[219](#219) Magic in the Shadows: the Good Karma uses<br>[220](#220) 🧪 Test in Foundry — everything on branch `feature/karma-uses`<br>[256](#256) Show which cyberware goes inside a cyberlimb<br>[259](#259) Show where each weapon mod mounts<br>[260](#260) Unlinked NPC tokens share wounds and statuses through their sidebar actor<br>[262](#262) Meet the contact — a name and a face for a Little Black Book archetype<br>[267](#267) Karma for NPCs, the Pool in Resources, undoing an award, the Hand of God<br>[268](#268) Legwork — a GM tool for asking contacts and searching the Matrix<br>[269](#269) Go over contacts — SR3's Level 1-3 against the system's Loyalty and Connection<br>[270](#270) NPCs start with loaded guns and 3–6 reloads when ammunition is tracked<br>[271](#271) 🛒 Buy ammo from the gun<br>[272](#272) Metatype Shift — Meet the contact restates the stats for the chosen race<br>[273](#273) Race-agnostic generic NPCs<br>[274](#274) The core rulebook's sample characters as an Actor pack<br>[275](#275) The derived Hacking Pool follows the world's Matrix ruleset<br>[289](#289) A rules digest and lookup — load the rules in fewer tokens<br>[299](#299) Token senses — low-light, thermographic, ultrasound, astral sight<br>[302](#302) 🖨 Print a character sheet<br>[303](#303) Export a character to Nullsheen JSON<br>[304](#304) 👁 Perception Test button on the character sheet<br>[305](#305) 🛡 Armour tab on the web gear designer<br>[306](#306) 🛡 Per-model armour art, as the weapons, vehicles and drones have<br>[309](#309) Train first — an optional learning roll in Spend Karma (SR3 p.245, p.95)<br>[310](#310) Virtual Instructor chips priced by the formula, not flat (SR3 p.296, p.95)<br>[313](#313) Knockdown "driven back" — a one-click move that does not turn the token (SR3 p.124)<br>[314](#314) One Characters compendium — the example characters merged in, role folders<br>[315](#315) Blood spirits — summon them (MitS p.133-134)<br>[316](#316) Guide page: sample characters from every SR3 book<br>[317](#317) 🛒 Buy gear — a smoother flow, beside Perception<br>[318](#318) 📅 A GM-controlled in-game calendar — healing waits and gear delivery<br>[319](#319) 🛒 Forged Credstick [4] asked ¥1,000 — the level's price was not taken |
| 📌 Notes & parked | combat-audit questions · known drift · ODM/MDF |

### 🔵 In progress

## 93. 🧪 Test in Foundry — everything on branch `fix/racial-mods`

**Status 2026-09-13:** first pass done by the maintainer; most of the second pass walked by the
agent in the Browser pane and Playwright (see each line). Still open: a real non-troll export,
ramming passengers with a staged-down soak (dice-dependent; unit-tested), an adept troll's
Attribute Boost (no such actor in the test world). Unit tests 43/43, mutants 69/69, e2e 19/19.

**Simulated combat (e2e, `npx playwright test`) — ✅ 18/18 passed, 2026-09-13 (8.7 min)**, run by
the agent with nobody else connected (Player2 attacking, Player3 defending, mcp-api as GM): ranged,
melee, astral, contested ×2, spellcasting, cybercombat ×2, MIJI ×2, Orthodox Matrix ×3, essence ×2,
migrations ×3. A first attempt earlier that morning showed 5 failures (astral, contested ×2,
cybercombat ×2), each dying in 3 ms–7 s — before the clients had joined, so not a code fault; the
run was stopped for a reboot and all five passed afterwards, alone and in the full run. The branch started as the racial-
modifier fix reported in play (a troll allocated B5 Q5 S4 C2 I3 W2 imported at those numbers
instead of B10 Q4 S8 C0 I1 W2) and grew to cover TODO 36, 73, 74, 75, 94, 96, 98 and 99.

### Before testing

1. ⚠ **Restart Foundry fully** (not F5) — TODO 75 added two item fields (`bonusImpact`,
   `bonusBallistic`) and TODO 74 a vehicle field (`passengerActorIds`); data-model changes are
   not hot-reloaded.
2. **Delete the "Import Nullsheen 3e Character json" macro, then reload.** The system copies it
   into a world once and never refreshes it; it is recreated from the fixed file on next load.
3. Only if a server installs from this branch: `npm run manifest:branch` and commit.

### First pass — what only Foundry can catch

These exercise new data fields, rewired dialogs and new chat buttons — the parts the unit tests
cannot reach. If time is short, do these.

- [x] **Import the reported troll** — Body `10 + 1 (11)` ✅ (2026-09-13). Quickness 4 shown as
      **4 − 1**: armour encumbrance, expected, but unexplained on the sheet → [#100](TODO-DONE.md#100).
      Strength 8, Charisma 0, Intelligence 1, Willpower 2, Magic 0, Reaction 2 ✅.
      ⚠ **Essence: imported 5.12 (correct); ↺ moved it to 5.29** — the import counts the alpha
      grade twice → [#101](TODO-DONE.md#101).
      Body 10, Quickness 4, Strength 8, Charisma 0, Intelligence 1,
      Willpower 2; a notification listing the modifiers, and a **permanent** warning that
      Charisma is below 1. Attributes tab: Body reads `10 + 1 (11)` (*Troll dermal armor*).
- [x] ✅ **Every attribute roll** — dropdown follows the attribute (troll: Strength 8, Body 11),
      2026-09-13. Dwarf checkbox not yet seen (no dwarf to hand). ⚠ After the run: dermal armor's
      *"works against any attack… does not aid in healing"* is **SR3 p.283**, not p.281 as cited in
      `config.js` (`racialDermalArmor`), CLAUDE.md and this file — ✅ corrected 2026-09-13.
      Original step: **Every attribute roll** (any character, not just a dwarf): click an attribute's roll icon,
      change the dropdown to another attribute → the pool follows it. The dropdown was rewired.
      On a **dwarf**, Body shows an **unticked** *Resisting disease or toxin: +2* box; tick → +2,
      switch off Body → it greys out.
- [x] ✅ **🎲 Success Test** — passes, 2026-09-13. Charisma 0 rolled as 3 / 1 dice → [#102](TODO-DONE.md#102), fixed.
- [x] ✅ Charisma block red, its roll shows 0 dice, Magic 0 not red (2026-09-13); Essence colour → [#103](TODO-DONE.md#103). **After reloading for #102:** the troll's **Charisma** block is **red** with ⚠, and its roll
      dialog shows **0** dice (rolling says *dice pool is 0*); Magic 0 shows 0 but is **not** red.
      Original step: **🎲 Success Test** (Attributes tab): type "Climb the fence", 6 dice, TN 4 → the card is
      titled *Climb the fence* and counts successes.
- [x] ✅ **GM window (TODO 94)** — 2026-09-13: Troll Street Dealer (NPC) shot New Runner (PC) → window
      opened ✅. Troll Street Dealer shot a SWAT Team Member (NPC vs NPC) → **window also opened**,
      where the default should skip it. Maintainer is fine with it. Not investigated — first check
      whether the setting is on *Always*, or either NPC has an explicit player Owner; if neither,
      it is a bug in `SR3EQuery.isPlayerCharacter`/`gmWindowOpens`.
      Original step: **GM window (TODO 94):** as the GM, attack a **player's** character → the modifier window
      opens. GM NPC against GM NPC → it does not. (Setting: *GM sets the Target Number* on its
      default, *Whenever a player's character is involved*.)
- [x] ✅ **Implant armour** — 2026-09-13: block shows, total B 3 / I 2; Impact override 0 → drops, cleared → back to B 3 / I 2 (the nullable field clears to empty, not 0). Original step: **Implant armour:** Armor Vest (2B/1I) + *Bone Lace, Titanium*. Armor tab → an *Implant
      Armour* block, total **B 3 / I 2**; shoot them → the soak card uses 3 Ballistic and names
      the lacing. On the lacing's sheet, type **0** in *Implant Armour → Impact* → the total drops
      to I 1; **clear the box** → back to 2. (Clearing must store "empty", not 0.)
- [x] ✅ **💥 Crash** — 2026-09-13: the damage flow works, and Cancel on the passenger dialog leaves
      the button usable. ⚠ **Layout bug (fix after the run):** in the Crash dialog the *Speed at
      impact (km/h)* label wraps onto a second line while *Power* and *Level* do not, so the three
      input boxes sit at different heights. ✅ Fixed 2026-09-13: label shortened to *Speed (km/h)*
      (full wording in its tooltip) and the row bottom-aligned.
      Original step: **💥 Crash:** vehicle sheet → add two passengers under Pilot → 💥 Crash → 50 km/h reads
      *42 m per Combat Turn → 5M*, everyone aboard ticked → **Post crash damage** → roll the
      vehicle soak → resist buttons for driver and passengers. Click one: a dialog with Body,
      Impact armour and *Seat belt*; Cancel leaves the button working; roll → *Assign Wound*
      names that passenger.
- [x] ✅ **Failed Driving Test** → a *💥 Crash* button on the card (2026-09-13). A successful one shows none — not yet seen.
- [x] ✅ **Troll Reach** — the melee card reads *Reach 2 (troll +1)* (2026-09-13). The Weapons tab shows
      the club's own Reach 1 — expected (natural Reach is the character's, not the weapon's); a
      combined display is a TODO 100 candidate. Reach is a TN modifier only (SR3 p.121), not a
      distance — a target 2 m away gets the adjacency warning. ✅ Melee GM window shows two vision
      dropdowns, one per fighter (2026-09-13). **First pass complete.**
      Original step: **Melee GM window, troll with a club vs unarmed human:** the troll's corner reads *Reach 2
      (troll +1)*; the GM window has **two** vision dropdowns, the troll's on *Thermographic
      (natural)*; Full Darkness → *visibility halves to +2 / +8*.

### Second pass

- [ ] Import an elf, dwarf or ork and compare with the generator's own sheet; import a human →
      no racial notification. *Covered by unit tests since 2026-09-13* (`importer.test.mjs` runs
      the real macro: the troll allocation re-imported as Dwarf/Elf/Ork/Troll with `raceBonuses`
      stripped matches the p.56 table; Human gets no notification; an unknown race warns). Still
      worth one real export per metatype, since the fixture is a troll's.
- [x] ✅ Mr. Johnson's *Dock Worker* (troll) shows Body **10 (11)** — agent live check, 2026-09-13,
      read from the pack document (base 10, value 11).
- [x] ✅ 2026-09-13: a temporary *Computer 4* (category *Matrix skills*) renders under **Active
      Skills** (Browser pane, on Ploder, removed after), and in `player-sheet.spec.mjs` the karma
      dialog prices Computer 4 → 5 at INT 4 at **10** — active ×2; as knowledge it would be 7.
      Original step:
      A decker's **Computer / Hacking / Cybercombat** now sit in the **Active** skills section,
      and the karma dialog prices raising them at the active rate.
- [x] ✅ Both halves, 2026-09-13. GM (Browser pane, throwaway character): *hobgoblin* shows as
      **hobgoblin (unrecognised)** in a working dropdown; editing another field keeps it. Player
      (`tests/e2e/player-sheet.spec.mjs`, Player2's own client): the dropdown is **disabled**, carries
      **no field name** (so the form cannot submit it), and shows *hobgoblin (unrecognised)*.
      Original step:
      **Species:** a player sees a greyed dropdown they cannot change; the GM gets a working one,
      and a stored "Hobgoblin" shows as *(unrecognised)* and survives editing another field.
- [ ] Unarmed troll vs human with a club: no reach election (1 vs 1). *Unit-covered*
      (`racial.test.mjs`: difference 0), and the card renders the election only when
      `reachDiff > 0`; not run live.
- [x] ✅ **Flechette** — agent live check, 2026-09-13 (`_postSoakCard` with `ammoType: 'flechette'`,
      armour briefly unequipped, restored after): Troll Street Dealer stays **8M** with *no level
      increase: dermal armor negates it (troll dermal armor)*; SWAT Team Member (ork) raised to
      **8S**. Dermal Plating / Orthoskin halves not run live (unit-tested in `racial.test.mjs`,
      `implant-armor.test.mjs`). Original step:
      **Flechette** at an unarmoured troll, and at an unarmoured human with Dermal Plating → *no
      level increase: dermal armor negates it*; the same shot at a plain unarmoured human raises
      the level. A human with only *Orthoskin[3]* → *Flechette vs armour — effective armour 4*.
- [~] ✅ Troll half — agent live check, 2026-09-13 (`_promptGMAttackWindow` opened directly for Troll
      Street Dealer): opens on **Thermographic (natural)** with *👁 Troll Street Dealer (troll):
      Thermographic (natural)*; Thermal Smoke → **Normal**; condition cleared → back to
      Thermographic; Low-Light picked by hand, then Thermal Smoke → **stays Low-Light**. The elf
      with replacement eyes not run live (unit-tested in `vision.test.mjs`). Original step:
      **Ranged vision:** the troll shoots (as a player) → the vision dropdown opens on
      *Thermographic (natural)* with a 👁 line; pick Thermal Smoke → it switches to Normal; pick
      one by hand → it stays. An elf with `Eyes, Cyber Replacement` + `Eyes, Low-Light` →
      *Low-Light (cybernetic) … racial low-light lost*.
- [x] ✅ **Crash Test** — agent live check, 2026-09-13: crash-mode dialog titled *Crash Test — Toyota
      Elite*; with the pool set to 1 and TN 30 it rolled 0 successes and posted *💥 CRASH! … Impact
      at 50 km/h (42.0 m per Combat Turn) → 5M Physical* with the vehicle soak button. Soak rolled 1
      hit (5M unchanged) → driver and both passengers offered **5M before belt and armour**. Messages
      deleted; nothing written to the vehicle. Original step:
      **Crash Test** from the 💥 dialog → the Driving Test dialog titled *Crash Test*; 0 successes
      posts the crash.
- [ ] **Ramming passengers:** if the rammed vehicle's soak staged the damage down, the passengers'
      buttons show the lower level; if it soaked it all, no buttons and a note saying so.
- [x] ✅ **Chase Scene** — agent live check, 2026-09-13: + Add Vehicle, pick Toyota Elite → Bruce Lee
      and SWAT Team Member listed, matching the vehicle's roster. Original step:
      **Chase Scene:** pick the vehicle for a participant → its passengers are already listed.
- [x] ✅ **TODO 101** — Essence working as expected after re-import (maintainer, 2026-09-13). Original step: **TODO 101, re-import:** delete the import macro, reload, re-import the troll → Essence **5.12**;
      press **↺** → it **stays 5.12** (was 5.29). The CyGun Shotgun's sheet shows 0.88 (base 1.1), Alpha.
- [x] ✅ **TODO 108** — agent live check, 2026-09-13: the election keeps *+2 to their TN* through a
      blur and a re-render, and resolution rolled TN 5 / TN 6 (both +2). See [#108](TODO-DONE.md#108).
- [x] ✅ **TODO 107** — vehicles can be removed with the ✕ (maintainer, 2026-09-13).
- [x] ✅ **TODO 106** — agent live check, 2026-09-13: Ploder given a temporary VCR rating 2, Toyota
      Elite → Driving Test offers *Using VCR (−2 TN, SR3 p.134)* (was −4); crash mode is titled
      *Crash Test*, has *Terrain (Crash Test)* Open −1 / Normal 0 / Restricted +2 / Tight +4, a
      *Vehicle speed (SR3 p.148)* row (+0/+1/+2/+4) and **no** VCR row. VCR removed after.
      Original step: **TODO 106:** Driving Test *Using VCR* reads **−(VCR Rating)**; the 💥 Crash Test dialog shows
      *Terrain (Crash Test)* (+2/+4) and a *Vehicle speed* row, no VCR row.
- [x] ✅ **Session Rewards / Chunky Salsa** — agent live check, 2026-09-13. Session Rewards: 4 rows,
      0 ticked, *All* ticks all 4; Award with nobody ticked (5 karma typed) warns *no characters
      were ticked* and no karma changes. Chunky Salsa from the sidebar: 4 rows, 0 ticked; Post with
      nobody ticked warns, posts nothing. Opened as the grenade flow does (`actorIds`, `returnOnly`)
      → its actor **ticked**. Original step:
      **Session Rewards / Chunky Salsa** open with nobody ticked; *All* ticks everyone; awarding
      with nobody ticked warns. A grenade in a confined space still opens Chunky Salsa with the
      caught actors ticked.
- [ ] Attribute Boost on an adept troll (if one is to hand) — the dermal +1 must not block it.

### Known, not fixed here

- Characters **already imported** before this branch keep their human-rated attributes. There
  is no way to tell an allocation from a finished rating after the fact, so there is no
  migration: re-import, or add the Racial Modifications Table (SR3 p.56) by hand.
- Dermal armor must not count for healing (p.283). There is no healing flow yet; the one
  planned in [#76](TODO-DONE.md#76) reads `body.base`, which never carries the dermal point. A Body roll
  from the sheet does include it.
- Implant armour ([#75](TODO-DONE.md#75)) ignores M&M p.33's reduction for characters with three or more cyber
  replacements, and cyberlimb body plating — the GM adjusts via the item's override boxes.
- Vision is detected by item NAME ([#99](TODO-DONE.md#99), [#36](TODO-DONE.md#36)) — the [#18](#18) gap — so it is a
  pre-selection the GM can change, never a locked value. Worn goggles are not detected.

<a id="94"></a>

### 📕 Rules not implemented

## 47. Ready Weapon is unmodelled — you can attack with a weapon you never drew

> **Built 2026-09-15 on `feature/action-economy`** (0.6; not merged). `ready` on every weapon (initial
> true, so nothing already on a sheet stops fighting); a ✋ toggle on each weapon row (readying charges
> Ready Weapon, putting away is free); firing or swinging an unready weapon offers **Ready**, **Quick
> Draw** (Concealability 4+ firearms: Reaction (4), +2 unholstered, one success draws and fires in one
> Simple Action, a card's 🎯 Fire) or **Attack anyway** — never refuses. Rules: `scripts/data/ready-weapon.mjs`.
> **Still open here:** quick-drawing two guns at once (+2 each) waits on #49's hands; readying a batch
> of throwing weapons is shown in the tooltip (½ Quickness) but the stack is one item. TESTING.md §40.

**Reported 2026-08-11:** *"you shouldn't be able to attack with a weapon you don't have equipped."*
Correct, and RAW says so outright. Core **p.107**, Simple Actions:

> "A character may ready a weapon by spending a **Simple Action**. The weapon may be a firearm,
> melee weapon, throwing weapon, ranged weapon, or mounted or vehicular weapon. Readying entails
> drawing a firearm from a holster, drawing a throwing or melee weapon from a sheath, picking up
> any kind of weapon, nocking an arrow in a bow or crossbow, or generally preparing any kind of
> weapon for use. **A weapon must be ready before it can be used.**"

So *ready* is a **Simple Action**, and it is a precondition, not a formality.

### ⚠ A hard block would be wrong — Quick Draw is RAW's answer to "I haven't drawn it yet"

Also **p.107**: a pistol-sized weapon (Concealability 4 or greater) can be drawn **and fired** in a
single **Quick Draw** action, gated on a **Reaction (4) Test** — 1 success clears the weapon, **+2**
to the test if it is not in a proper holster, and a further **+2 each** when quick-drawing two
weapons. "Not ready" is therefore a legal state to attack from, at a price. Refusing the attack
outright would delete a rule rather than enforce one, and it would also take the GM's ability to
wave things through — see the minimal-guardrails ethos in CLAUDE.md, and [#44](TODO-DONE.md#44), where the same
question about melee range was settled as **warn, do not block**.

### What the system models today

**Only bows and crossbows are right.** `_usesNockedAmmo` gives them a magazine of one that Reload
nocks and firing spends, which is exactly the book's own wording for them — Fire Weapon requires a
bow *"previously made ready using the Simple Action of Ready Weapon"*.

**Melee has the field but not the gate.** `system.equippedMelee` exists and `_getEquippedMelee`
reads it, but nothing stops `rollMelee` on an unequipped weapon; the field only decides which weapon
*defends*.

**Firearms and thrown have no concept of ready at all.** A holstered pistol fires identically to one
already in hand.

⚠ **Confirmed from the sheet, 2026-08-11:** *"I see a way to equip a melee weapon, but I don't see a
way to equip a firearm."* Correct, and it is an asymmetry in two places at once:

- **Data model** (`ActorDataModels.js:97-100`, `:179-181`) declares `equippedArmor`,
  `equippedMelee` and `equippedCyberdeck` — and **no `equippedFirearm`**. The pattern is established
  for three other slots; guns are the omission.
- **Sheet**: melee rows render `_meleeControls` (fist icon, `equipMelee`); firearm rows render
  `_itemControls(w.id, true, 'rollWeapon', …)` (`SR3EActorSheet.js:976`), which has **no equip
  affordance at all**.

So this is visible as a UI inconsistency *before* any action economy exists, and a player noticing
"why can I equip my sword but not my gun" is noticing the same hole this task is about. Fixing #47
means adding the field and the control, not just the check.

### Sequencing — blocked by [#46](TODO-DONE.md#46), and not merely inconvenienced by it

While the `equipMelee` control is invisible, **nothing can be equipped**. Enforcing readiness on top
of that would not gate melee, it would abolish it. #46 first, always.

### Shape

- A `ready` boolean on weapon items, defaulting **true** for anything already in an actor's hands at
  migration time — a world full of characters who suddenly cannot fight is a worse bug than the one
  being fixed.
- `rollWeapon` / `rollMeleeAttack` warn when firing something unready, offering **Ready** (Simple
  Action) or, for Concealability ≥ 4, **Quick Draw** with its Reaction (4) Test.
- The Action Tracker already models Simple vs Complex per turn, so Ready has somewhere to charge to.
- Throwing weapons ready in **batches**: one action readies ½ Quickness (round down) of them.

## 48. The GM hand-charges every action — most of them are knowable

> **Built 2026-09-15 on `feature/action-economy`** (0.6; not merged). See CLAUDE.md → *Action Tracker /
> the action ledger*: combatant-flag ledger, self-charging flows, pips for everyone, and the GM's
> ↺ undo that also puts back what the action spent (ammo, pool dice, recoil) and deletes its cards
> (the maintainer, 2026-09-15). **Still open here:** Take Aim as cross-phase state (below); dual
> wield billing one Simple for two guns waits on #49. Live check: TESTING.md §40.

**Asked 2026-08-11:** *"right now the GM decides if a player does a simple or complex action. Some of
these should auto apply. Is that possible?"* **Yes**, and for most combat actions the answer is not
even ambiguous — SR3 states the cost per action, and the system already knows which action was taken
because it is the thing that opened the dialog.

### What exists (`sr3e.js:1596-1645`, `_actionTracker` at `:1966`)

Three buttons on the active combatant's card: **Complex** (advances the turn), **Simple** (toggles,
marking one of the two used), **Simple** (advances the turn). State is
`const _actionTracker = new Map()` — **module-scoped, in-memory, on the GM's client only**, cleared
by the `updateCombat` hook on any turn or round change.

### ⚠ The blocker is the same one as [#42](TODO-DONE.md#42), not the rules

A player rolling on their own client cannot charge an action, because the ledger is a `Map` in the
GM's browser. Two consequences, and the second is the real one:

1. The write has to travel — but that path exists: `SR3EQuery.asGM`, the same route pool spending
   already takes.
2. **The `Map` is the wrong home.** In-memory GM-local state cannot be shown to the player whose
   turn it is, and dies on reload. This wants a **combatant flag** — GM-written, synced to every
   client, survives refresh. Doing #42 and this against one shared-state design is much cheaper
   than doing them twice.

### The mapping is unambiguous (core **p.107-108**)

| System entry point | Action | Cost |
|---|---|---|
| `rollWeapon` (firearm — **SS / SA / BF**) | Fire Weapon | **Simple** |
| `rollWeapon` (firearm — **FA**) | Fire Automatic Weapon (**p.108**) | **Complex** |
| `rollWeapon` (thrown) | Throw Weapon | **Simple** |
| `reload()` — clip weapons | Insert Clip | **Simple** |
| `reload()` — non-clip weapons | Reload Firearm (**p.108**) | **Complex** |
| Ready / nock ([#47](#47)) | Ready Weapon | **Simple** |
| Quick Draw ([#47](#47)) | Quick Draw | **Simple** |
| Take Aim (already in the called-shot dialog as −1 TN/point) | Take Aim | **Simple** each |
| `rollMeleeAttack` | Melee/Unarmed Attack (**p.108**) | **Complex** |
| `rollSpell` | Cast Spell | **Complex** |
| `rollVehicleWeapon` | Fire Mounted or Vehicle Weapon (**p.108**) | **Complex** |
| Summoning (`SR3ESpiritSummoning`) | Summon Nature Spirit (**p.108**) | **Complex** |
| `rollSkill`, Drone Comprehension, Driving Test | Use Skill (**p.108**) | **Complex** |

⚠ **Fire mode decides the action type, so the charge cannot be read off "an attack happened".**
Full auto is a *different entry* in the book (Fire Automatic Weapon, Complex) from the one covering
SS/SA/BF (Fire Weapon, Simple). The system already knows the mode — `_promptFireMode` returns it —
so this is a lookup, not a judgement, but a naive "attack = Simple" would let a full-auto burst cost
half what it should.

⚠ **Two guns are still ONE Simple Action.** p.107: *"If a character has one weapon in each hand, he
may fire once with each weapon by expending one Simple Action"* (Using a Second Firearm, p.112). A
per-`rollWeapon` charge would bill twice.

### ⚠ Take Aim is not an action here — it is a number the player promises they earned

**Raised 2026-08-11:** *"right now there isn't an aim action, we just trust that it was counted when
choosing an attack action."* Exactly right, and aiming is the worst case for that trust because RAW
makes it fragile in three ways the TN field cannot express.

What the system has (`SR3EItem.js:1952`): a `#sr-aim` number input folded into the TN as −1 per
point. **The cap is already correct** — `_maxAim` is ½ base skill or specialisation rounded down,
cited to p.107 and enforced on confirm. What is missing is everything else:

**1. No action is spent.** Each Take Aim is a Simple Action; three points of aim is three Simple
Actions, i.e. more than one Combat Phase's worth. Nothing charges them.

**2. Aim is STATEFUL ACROSS TURNS, and the dialog is not.** p.107: *"Take Aim actions may be
extended over multiple Combat Phases and Initiative Passes, even from Combat Turn to Combat Turn."*
So aim points are a property of the *character over time*, not of the attack dialog — they need to
live on the actor and be spent by the shot, which is a bigger change than charging an action.

**3. Two invalidation rules, neither modelled, and both easy to violate by accident:**

> "Take Aim actions are cumulative, but **the benefits are lost if the character takes any other kind
> of action, including a Free Action** at any time."

> "Characters who are aiming over multiple Combat Phases **may not use dice pool dice for any reason**
> without losing the [benefit]."

The second is the sharper one: a player who aims across phases and then spends **Combat Pool** on the
shot — which the attack dialog offers them, unprompted, every time — has silently lost the aim they
paid for. Nothing warns.

Also note Take Aim requires a **ready** weapon, tying it to [#47](#47).

This may deserve its own entry once #47 and the ledger exist; it is recorded here because it is the
same trust-the-player gap, and because the cross-turn state has to live wherever the action ledger
lives.

### ⚠ What must NEVER be auto-charged

**Everything reactive.** Dodge, Full Defense, Damage Resistance and Spell Resistance are not the
defender's action and cost them nothing from their own phase — charging them would silently halve
every defender's turn. Initiative is not an action either. The rule of thumb: **charge the actor who
opened the dialog, never the one answering it.**

### ⚠ Auto-MARK, do not auto-ADVANCE

The current Complex and second-Simple buttons both call `combat.nextTurn()`. Auto-charging must not
inherit that: a player's roll silently ending their own turn — before they have readied, aimed, or
taken their second Simple — is a far worse failure than under-counting. Mark the action as spent,
leave `nextTurn()` on the GM's click.

Two rules that make the count non-trivial and argue the same way: **SS weapons may be fired only
once per Combat Phase** (already warned in `_promptFireMode`), while SA can legitimately fire twice
as two Simple Actions.

### Players must be able to SEE what they have spent

**Requested 2026-08-11:** *"it would also be nice if the player were able to see some kind of
indicator that they have used a simple action or both of them."*

Today they cannot see anything. The whole block is behind
`if (game.user.isGM && combat?.started && combat.combatant)` (`sr3e.js:1586`) — not just the
buttons, the entire tracker. A player has no way to know whether they have one Simple left, and
under [#47](#47) and auto-charging they will be spending them on things (readying, aiming) that are
easy to lose track of.

**This falls out of the combatant-flag ledger almost for free.** Combatant flags sync to every
client, so once the state stops being a GM-local `Map` the only work left is rendering it
unprivileged. The change is therefore to **split display from control**, not to duplicate the
widget: read-only pips for everyone, buttons only for the GM.

- **Pips, not buttons** — ○○ / ●○ / ●● for the two Simples, and a single wider pip for the Complex,
  greyed once a Simple is spent (it is already mutually exclusive in the current logic).
- **On the active combatant's row**, since the ledger is cleared on every turn change and means
  nothing for anyone else.
- **Visible to all players, not just the owner.** Action economy is public at a physical table —
  everyone can see you fire twice. Hiding it from the rest of the table would be a house rule, and
  a confusing one during a melee where two players are trading.
- The GM keeps the three clickable buttons in the same slot, so nothing is lost.

### On the ethos

CLAUDE.md's *"no automation of outcomes"* is about damage and narrative — the GM clicks wound boxes.
Action economy is **bookkeeping**, not an outcome, so tracking it does not cross that line. But
*"all stats are manually editable"* still applies: every auto-charge must be reversible by the GM
with one click, and the existing three buttons stay as the manual path.

### Seen in play, 2026-10-23

Melee attacks did not mark the attacker's action on the initiative tracker. **Re-checked live the same day, after
the tracker fixes (#251, #242):** a melee attack by the acting combatant marks one Complex. A charge is recorded only
for the tracker's *acting* combatant (`SR3EActionLedger.activeFor`), and before #251 a removed combatant's leftover
slot pointed the tracker at the wrong row — the likely cause. Watch for it in the next session.

## 49. Nothing models hands — what is held, and how many can be held

> **Built 2026-09-15 on `feature/action-economy`** (0.6; not merged). `hands` on every weapon (0-2,
> blank = the category default — the maintainer's decision), filled into all 517 shipped weapons by
> `tools/fill-weapon-hands.mjs`; `extraHands` on the actor (the GM's box). "In hand" = readied (#47):
> the Weapons tab says what is held and warns when it is more than the hands. **p.112's second gun is a
> guess in the GM's TN window** — the row now renders (it had no `mvp` flag), pre-ticked when a second
> ready pistol/SMG-class gun is in hand, withdrawing the smartlink / goggles / laser guesses. Rules:
> `scripts/data/hands.mjs`. TESTING.md §40.
> **Still open here:** firing both guns for ONE Simple Action (each shot is charged; the GM ↺s one),
> uncompensated recoil crossing to the other gun, matched hand razors/spurs +½ Strength (p.121), quick-
> drawing two (+2 each), and folding `equippedMelee` into the hand slots.

**Requested 2026-08-11:** *"a person has two hands (unless there is a cyberware option to add more)
and you can have two one-handed weapons equipped or a two-handed weapon equipped."* Nothing in the
system tracks this. `equippedMelee` is a single `StringField`, there is no `equippedFirearm` at all
([#47](#47)), and no weapon knows whether it needs one hand or two.

### ⚠ SR3 does not model hands — it models a WHITELIST, and the difference matters

The instinct "two hands, so two one-handed weapons" is a reasonable abstraction, but it is **not**
what the book says. **p.112**, Using a Second Firearm:

> "Characters can use two **pistol- or SMG-class weapons**, one in each hand. Doing so, however,
> imposes a **+2 target modifier to each weapon** and **negates any target number reductions from
> smartlinks, smart goggles or laser sights**. Additionally, **any uncompensated recoil modifiers
> applicable to one weapon also apply to the other weapon**."

So the constraint is the weapon *class*, not the hand count. A troll has two hands and still may not
dual-wield assault rifles. Building this as a pure hand-slot system would quietly permit that — the
class whitelist has to be a separate gate, not an emergent property of having two free slots.

### What the book gives us, and what the system has

| Rule | Source | State |
|---|---|---|
| Dual wield restricted to **pistol/SMG class** | p.112 | ❌ nothing checks |
| **+2 TN to each weapon** | p.112 | ⚠ exists as a GM checkbox only — `secondFirearm`, `SR3ECombatModifiers.js:57` |
| **Negates smartlink / smart goggles / laser sight** reductions | p.112 | ❌ |
| **Uncompensated recoil crosses over** to the other weapon | p.112 | ❌ |
| Firing both = **one Simple Action** | p.107 | ❌ — noted in [#48](#48) so it is not double-billed |
| Quick-drawing two = **+2 each** to the Reaction (4) Test | p.107 | ❌ — deferred, see below |
| Matched hand razors/spurs (one per hand) add **+½ Strength** to Power | p.121 | ❌ |

That last row is the one that shows hands are already load-bearing elsewhere: the book's own example
has Logan's paired spurs take 6M to **9M** purely because he has one in each arm. Any hand model has
to reach cyberware, not just carried weapons.

**The smartlink negation is blocked by [#18](#18).** Smartlink and laser sights are currently
*guessed* from free-text gear (`guessGearModifiers`), so there is no reliable flag to negate. This
row cannot be done properly until accessories are structured data.

### Shape

- **Hand count is a derived actor field, not the constant 2.** The request explicitly anticipates
  cyberware changing it, and core has no extra-limb rules — so it must be data-driven from the start
  rather than hardcoded and later unpicked. Default 2.
- **Slots supersede `equippedMelee`/`equippedFirearm`** rather than sitting beside them, or the two
  will disagree. Fold this together with #47 rather than shipping a second equip concept.
- ⚠ **There is no two-handed flag in SR3, and deriving one is a judgement call, not a lookup.**
  Rifles, shotguns, LMG-and-heavier, pole arms and bows are all obviously two-handed, but the book
  never says so in a table — it only ever states the *positive* case for pistols and SMGs. Adding a
  `hands` field to the weapon model is honest; inferring it from `category` is a guess that will be
  wrong at the edges (a heavy pistol fired two-handed, a one-handed crossbow).
- **Quick Draw is explicitly out of scope** — *"we will need some way for someone to quick draw a
  one-handed weapon if the need arises but that's a problem for another day."* It is specified in
  #47 (p.107, Reaction (4) Test, +2 unholstered, +2 each for two weapons); do not build it here.

**Seen in play, 2026-10-23:** grenades that were only carried counted as being in hand — an old sheet's
pre-Ready-Weapon default; fixed by the 0.8.0 migration, [#254](TODO-DONE.md#254).

## 176. Rules check 0.6.1 — Rules the guides state that the code does not implement

The full list is in `audit/rules-check-0.6.1.md` (167 units, "Real rules the code does not implement"). Grouped:

- **Magic:** ritual sorcery (MitS pp.34-37); spell, spirit, power and sustaining foci; elemental services and
  library / circle / materials; the Object Resistance Table; several spells in one action (+2 Drain each); the
  Spell Pool cap (no more than Sorcery dice) and Hacking Pool cap; Spell Defense subjects and range; limited
  spells (fetish / exclusive); permanent-spell base time in the Sorcery flow; willing targets; detection spells
  rolled by the GM; touch-range spells; astral projection as an Exclusive Complex Action, 1 Essence per hour,
  astral movement; nature-spirit domain and sunrise/sunset; missing spirit types (Hearth, Prairie, Mist, Storm,
  Lake, Sea).
- **Matrix:** black IC (lethal / non-lethal, Hardening, jack-out), Tar Pit IC, tortoise immunity, cold / hot ASIST,
  Hacking Pool restrictions.
- **Combat:** movement rates, the Change Position test, Shift Perception, laser-sight range and weather, ~~rigger
  damage (6M / 6S)~~ (done: [#199](TODO-DONE.md#199)), grenade timing (next Combat Phase), minigrenade arming, chunky-salsa wall strength, the optional
  grenade damage rule, crossbow Strength Minimum.
- **Street:** Legality Codes and the Local Fines table, permits, SINs and credsticks, fake IDs, fencing,
  Concealability searches, weapon and cyberware scanners, belt / extra-round ammunition price adjustments,
  matching cyberware grades, removal Stress, betaware unavailable to starting characters.

- **Remainders from the 0.6.1 fixes (2026-09-24):** vehicles adapted for rigger control (SR3 p.134, from #167);
  a rigger's Control Pool dodge against Handling and Control Pool dice on a vehicle's Damage Resistance Test
  (p.149, from #168); spare clips that fit one gun only (p.281, from #173).

Each needs its own item if the maintainer wants it built; several (SINs, fencing, permits, credsticks) are a small
feature set on their own. They are features, so they are built on branches, not in a 0.6.x bug-fix release.

## 203. Spare clips belong to one weapon — **found in the 0.6.3 rules check, 2026-09-28**

**SR3 p.281:** spare clips *"hold the maximum rounds available for the weapon, and are not interchangeable
from weapon to weapon even within the same class."* The system lets a reload (clip, drum, belt) go into any
gun that takes its mechanism (`AmmoStock.fits`, `scripts/data/ammo-stock.mjs`), and TODO 173 shares loose
rounds across a gun class. The 0.6.3 rules check flagged it (`rules/reloading.md#34`).

**The maintainer, 2026-09-28:** a house rule for now, marked as one in the code and the rules file. They want
it fixed properly.

Wanted: a clip is bought for, and keyed to, one weapon (the gun on the sheet, or its exact model). Reloading
offers only that weapon's clips, and a clip's capacity is its weapon's. Loose rounds stay shared by class
(p.279). This needs an item link and the purchase and reload flows, so it's a feature and goes on a branch,
with a migration for existing clips (unkeyed clips fit anything until they're assigned).

## 226. Pain Resistance against pain itself — **found in the 0.7.0 rules check, 2026-10-18**

**SR3 p.170:** besides offsetting wound modifiers, *"The level is subtracted from your target numbers to resist
pain"*: torture, a painful disease, interrogation. The system reads `painResistance` only for the wound lookup
(rules check `magic/physical-adepts.md#74`). Wanted: the level offered as a TN reduction on a test the GM marks
as resisting pain (a roll-dialog row, or a GM tool), stated, never applied without a click. **The maintainer,
2026-10-18:** not needed now.

## 227. Off-road Handling and Speed — **found in the 0.7.0 rules check, 2026-10-18**

**SR3 p.130:** most ground vehicles have two Handling ratings, the second used *"in off-road terrain"*, and a
ground vehicle off-road also halves its Speed. The packs carry `handlingOffRoad`, but every Driving Test, chase
action and Crash Test reads `handling.base` (rules check `rules/vehicles.md#7`). Wanted: an on/off-road choice on
the Driving Test, the Crash Test and the Chase Scene (per participant), which picks the Handling and halves Speed.
**The maintainer, 2026-10-18:** may be a bigger issue (the chase's terrain rows, the Collision tool, drones) — a
feature, on a branch.

## 228. Initiation, metamagic, geasa and magical groups — **found in the 0.7.0 rules check, 2026-10-18**

The system stores `initiateGrade` and nothing else of *Magic in the Shadows* pp.30-33 and 57-79 (rules check
`magic/initiation.md`: 79 units not implemented). TODO 219 covers the Good Karma costs; this is the mechanics:
- **Grades** (MitS p.58): +1 Magic per grade (or shed a geas instead), metaplane access for full magicians,
  altering an astral signature (Magic Test against 6 + …).
- **The Karma cost** (MitS p.58): base 5 + the new grade, × 3 self / × 2.5 self with an ordeal / × 2 group /
  × 1.5 group with an ordeal — shared with #219.
- **Ordeals** (MitS pp.58-61): astral quest, asceticism, deed, familiar, geas, meditation, oath, thesis.
- **Magical groups and strictures** (MitS pp.61-65): joining (3 Karma + dues), founding, leaving (Magic loss
  check), strictures and breaking them.
- **Metamagic** (MitS pp.69-79): learning (one technique per grade, teacher / astral quest / free spirit), and
  each technique — anchoring, centering (the two-skill rules, MitS pp.72-74), cleansing, divining, invoking,
  masking, possessing, quickening, reflecting, shielding.
- **Geasa** (MitS pp.30-33): take one on a lost Magic point, at most unaugmented Willpower, break one and lose all.
A feature, on a branch; the initiate's Astral Pool and Astral Reaction bonus are being fixed separately (0.7.0).

**Seen in play, 2026-10-23:** an adept can spend Karma on a power point without initiating. The maintainer:
that purchase should follow the *Magic in the Shadows* rules for it. Not investigated yet (page to find in MitS).

## 229. Learning spells, and starting Spell Points — **found in the 0.7.0 rules check, 2026-10-18**

Rules check `magic/spells.md`: the system charges the Karma (Force) to learn a spell but models nothing else.
- **Learning** (SR3 p.180): a teacher (≈ 1,000¥ × Force) or a formula of your tradition; a lodge or Sorcery
  library; a Sorcery Test (Magic Background complementary); days = Force ÷ successes; failure wastes Force days.
- **Formula prices** (SR3 p.305): L/M/S/D Drain → Force × 50 / 100 / 500 / 1,000¥, availability Force/24 hrs …
- **Spell Points at creation** (SR3 pp.54-55, p.60): 25 for a full magician (aspected per the table), 1 per Force,
  bonding foci at 1 per Karma, extra points at 25,000¥ each up to 50, nothing above Force 6.
- **Permanent spells** (SR3 p.178): the base time to sustain by Drain Level (L 5 / M 10 / S 15 / D 20 Turns,
  ÷ successes allocated) — the table exists only in `SR3EHealing.js`; the cast flow doesn't offer it.

## 230. Detection spells: range and results — **found in the 0.7.0 rules check, 2026-10-18**

**SR3 p.192:** a detection sense reaches **Force × Magic** metres, and the successes read off the Detection
Spell Results table (1 general knowledge … 4 accurate and detailed). The target-number table (in sight 4, out of
sight 6, another plane 10, + Force behind an astral barrier) is being fixed in 0.7.0 with the spell TNs; the range
and the results table are not modelled (rules check `magic/spells.md#68`, `#88-92`).

## 231. Drones from a deck: actions, subscriber lists, range, sensors — **found in the 0.7.0 rules check, 2026-10-18**

Rules check `rules/drones.md`: 46 units not implemented.
- **Subscriber lists and affiliation** (SR3 p.156): twice the deck's rating in drones; affiliate/disaffiliate is a
  Simple Action.
- **The rigger's deck actions** (SR3 pp.156-157): the Free / Simple / Complex list (sensors, arm a weapon, status
  report, jump in, issue a command — a Complex Action, to one drone or a group).
- **Range** (SR3 pp.136-138): the Flux-to-range table (`config.js` `fluxRange`, read by nothing) and the Situational
  Range Modifiers (elevation +4, ECCM −rating÷2, storm −2, encryption −0.5, humid −0.5, urban −1).
- **The Difficulty Number Table** (SR3 p.92) for drone tests and Passive/Active Sensor Tests (SR3 p.136): today the
  GM types the TN.
- **Gear**: rigger adaptation as a requirement (SR3 p.306) and the core Remote Control ECCM (Rating × 7,500 /
  15,000 / 35,000¥, Rating 10 500,000¥ — SR3 p.306; only M&M's cranial ECCM ships).

## 232. The Karma award table — **found in the 0.7.0 rules check, 2026-10-18**

**SR3 p.244:** team Karma (survival, success, danger) and individual awards (good roleplaying, guts, smarts,
motivation, right place / right time, surprise, humour and drama), with the 12-point ceiling for one run. Today the
GM types a number into Award Karma / Session Rewards (rules check `rules/karma.md#13-22`). Wanted: the table as
tick-boxes that total a suggestion the GM can edit. Also not modelled from the same page: Good Karma is spent
**between adventures** with training time (p.244-245, `#25`), the Open Test Karma re-roll
(`KarmaPool.openTestRerollCost` exists, nothing calls it, p.246 `#71`), and Karma Pool committed to extended
actions (p.248, `#74`).

## 233. Rockets and missiles — **found in the 0.7.0 rules check, 2026-10-18**

**SR3 pp.279-281:** anti-personnel, anti-vehicle and high-explosive rockets and missiles (16D, blast −1/.5 m,
−8/m, −1/m), missile Intelligence as targeting circuitry. None ship in the SR3 packs, and the launcher flow has no
rocket/missile path (rules check `rules/weapons.md#101-109`). Wanted: the items, and the attack using the blast
rules the grenade flow already has, with missile Intelligence added.

## 236. Magic Loss checks for the other triggers — **found in the 0.7.0 rules check, 2026-10-19**

The Magic Loss check itself is right (2D6 at or under Magic, a 2 always loses — SR3 p.160, `MagicLoss.lost`), but
only the healing flow (a Deadly wound, an Awakened patient treated without the +2) calls for it. The book also calls
for it on **drug abuse**, **disruption in astral combat** (SR3 p.175, "must immediately check for Magic Loss"),
and **straying from a totem's path** (rules check `magic/physical-adepts.md#15`). Today the banishing card and the
drug text only say "check for Magic Loss". Wanted: each of those offers the check as a button, never rolled for the
player.

## 237. One primary drone, and firing only from it — **found in the 0.7.0 rules check, 2026-10-19**

**SR3 p.154:** a rigger operates only one drone in primary mode; **p.157:** *"Riggers operating through a cybernetic
link can use their Combat Pool dice only with the primary drone"*, and only the primary fires its weapons. VCR is
exclusive on the actor sheet's path, but the vehicle sheet's VCR button doesn't enforce it, and a secondary drone's
weapon roll isn't flagged (rules check `rules/drones.md#12`, `#66`). Warn, never refuse.

## 238. Spells on vehicles: Body and half Armor on the Object Resistance — **found in the 0.7.0 rules check, 2026-10-19**

**SR3 p.182-183:** a spell cast on a vehicle adds the vehicle's **Body** and **half its Armor** to the Object
Resistance target number. The Object Resistance Table is in (`SpellTarget`, 0.7.0) and the card states the Body and
Armor, but they are not added (rules check `magic/spellcasting.md#51`). Wanted: added to the TN, shown in the breakdown,
GM-editable.

## 239. Shock Glove charges — **found in the 0.7.0 rules check, 2026-10-19**

**SR3 p.276:** the glove *"can be discharged 8 times"* and then recharges for an hour; the M&M Shock Hand recharges
after 12 uses (M&M p.42). The stun and the extra 7S Stun are in (0.7.0); the charges are only stated (rules check
`rules/weapons.md#143`). Wanted: a charge count on the item that a hit spends, with a warning (never a refusal) at 0.

## 240. Pack clean-up: truncated vehicle names, aircraft typed as cars — **found 2026-10-18**

Found while adding stall speeds: three Rigger 3 vehicles are named just **"A"** (r3.192), **"P"** (r3.176) and
**"Lockheed"** (r3.178), and three aircraft are typed **car** (the Lockheed C-260 Transport, "Lockheed", "A"). Read
the R3 rows for the full names and types, fix the pack (`packs-src/sr3e-r3-vehicles/`) and its source data, with a
migration that renames owned copies still carrying the short names.

**Also found 2026-10-24 (TODO 257):** the **N-C Bergen (tractor)** and **(trailer)** (r3.192) are a road train typed
**fixedwing**, and the **Vulkan Electronaut** is a minisub typed **ship**. Check both against the R3 rows.

## 265. Mods that attach to vehicles and drones — **requested 2026-09-28**

This uses the [#263](TODO-DONE.md#263) mechanism for vehicle and drone customisation from Rigger 3 Revised. The book's
design and customisation rules are to be read and cited before any code. It is the largest of the
three and is built last.

**Read (2026-10-27):** R3R *Vehicle Customization* (printed pp.122-150; PDF page = printed + 2). Each modification lists its
Parts Cost, Availability, equipment, base time / skill test, max rating, **CF Consumed** and **Load Reduction** (p.124); the
packs carry them as `vehiclemod` `cfCost` / `load`. Weapon mounts p.135-136 ([#234](TODO-DONE.md#234)).

**Decided (the maintainer, 2026-10-27):**
- **Customization only** — modifying an existing vehicle or drone. R3R's *Vehicle Design* (a chassis and Design Points) is
  not in this item; it would be its own.
- **Slices, in order:** the CF / Load budget → weapon mounts ([#234](TODO-DONE.md#234)) → what the mods change (`modifiers` onto the vehicle's
  numbers).
- **A weapon LINKS to its mount** (a `mountId` on the weapon item, the mount a `vehiclemod`), not stored inside it — vehicle
  weapons roll from their own document. A vehicle is already the container (TODO 276's "inside the host" is for items).

**Built — weapon mounts (2026-10-27):** [#234](TODO-DONE.md#234).

**Built — what the mods change (2026-10-27):** `scripts/data/vehicle-mods.mjs` (`tests/vehicle-mods.test.mjs`; mutants
`vehicle-rated-mod-adds`, `vehicle-ablative-past-body`, `vehicle-armor-handling-rounds-up`, `vehicle-stat-reads-stale-value`).
The maintainer's rulings, 2026-10-27: **the mods apply** (the rolls read the effective figure) and the typed figure stays the
vehicle's own, editable; a **rated system gives the higher** of the vehicle's rating and the mod's. Vehicle Armor and Concealed
Armor +1 a point, +1 Handling (on- and off-road) per full 6 added (R3R pp.131-132; the two together warned); Ablative +2 a level,
the Armor raised no higher than Body (p.131); Advanced Drone Pilot, Autonav, Sensors, ECM, ECCM (pp.127, 143-147). Prepared into
`attributes.X.value` / `derived.ew` by `_prepareVehicle`, never saved; every reader goes through `vehicleStat` (source-level test).
The Stats tab shows "→ N" beside the typed figure; the Mods tab lists what changed and why. TESTING.md §78b.
- **Fixed in passing:** the budget's Cargo / Load and the mounts' Body read the stored `attributes.X.value`, which no input updates —
  a GM's edit of Cargo was ignored. They read `base` now.
- **Added to the packs (2026-10-27, the maintainer: "Drive by wire is on page r3.129 … Turbocharging … r3.126 … Signature …
  134"):** `tools/add-r3r-vehicle-mods.mjs` writes nine R3R documents the upstream data lacked (sr3e-vehiclemod-0300…0308):
  Drive-by-Wire, Improved Suspension, Improved Control Surfaces, Off-Road Suspension (p.129-130), Turbocharging/Superconductive
  Drive (p.126), Active Thermal Masking, Noisemaker Dispenser, Radar-Absorbent Materials (p.134), Thermal Baffles (p.135).
  What they change is in `vehicle-mods.mjs` (Handling, Speed, Acceleration, Signature, Load — every reader through
  `vehicleStat`); levels past the book's maximum, drive-by-wire with suspension / control surfaces, turbocharged aircraft and
  masking past the engine customization are warned. Mutants `vehicle-mount-signature-shown-only`, `vehicle-dbw-split-rounds-down`.
  The maintainer's rulings, 2026-10-27:
  - **Signature applies** — mods and the weapon mounts' standing −1s alike ("I was wrong, External fixed mounts reduce the
    vehicle's Signature by 1 (SR3 p.307)"). Active masking (while it runs) and the noisemaker (once released) are notes.
  - **Prices are worked out on install** (`VehicleMods.price`; `preCreateItem` fills a blank cost when one lands on a vehicle,
    and the item sheet shows the price at its level). Not priced, the GM's: a vehicle with no cost, off-road suspension on a
    transport / tractor (the type field cannot tell them from cars), thermal baffles on a type the table does not name (drones).
  - **Drive-by-wire's +10% is an editable split on the mod** (`system.dbwSplit`, new field — full restart), taken **after every
    other change** ("takes place after applying all design options", p.129) and **rounded to the nearest, .5 up**; its Handling
    −1 is **on- and off-road** ("yes it effects both").
  - **All nine are Legal** (R3R prints none; `legality-table.mjs`, the maintainer's ruling).
  - ⚠ **Read as, not ruled:** a turbocharged Speed is warned past 1.5 × the vehicle's own.
  - Thermal baffles count 3 CF and Body × 50 kg a level in the budget (`PER_POINT`); the noisemaker's 16 CF / 150 kg count, each
    noisemaker's share is warned for the GM.
- **Not a number:** CMCs (ignore damage boxes), Nitrous (dice on Accelerating), APPS, crash cages, roll bars,
  Smart Armor's activation roll, ECD / ED (no vehicle field), Power Amplifier (Flux), State of the Art's Enhanced Sensors (unread).

**Built — the CF / Load budget (2026-10-27):** `scripts/data/vehicle-budget.mjs` (`tests/vehicle-budget.test.mjs`; mutants
`vehicle-armor-load-once`, `vehicle-unread-as-zero`, `vehicle-seats-include-driver`). The vehicle's Mods tab shows **CF used /
Cargo** and **Load used / Load** (amber when over) and warns, never refuses (R3R p.124: "no vehicle can exceed its Cargo or Load").
Over Cargo, the warning offers the passenger room: 1.5 CF a passenger seat, rounded down, at +1 Power to crash damage. Each row
shows its CF / Load as counted, the printed text in the tooltip. Read: numbers, "Nkg", a bare number as kg, "Body*Nkg",
"Nkg x Body", "Body^2*Nkg", "N*Armor" (Smart Armor: 3 CF per point of the vehicle's Armor, p.133); "Nkg+Weapon" counts the N and
reminds the GM the weapon weighs extra (p.136). **Per Armor point** (p.131-132, not in the pack fields): Vehicle Armor's Load,
Concealed Armor's CF and Load (`PER_POINT`). Unread and named "not counted": the missile mounts' "weight of the missiles" and
FRA's VAUBAN "Upgrade". TESTING.md §78.
- ⚠ **Read as:** "passenger seats" = `seating` − 1 (the driver's seat is not a passenger's). Not ruled — say if `seating`
  already excludes the driver.
- **Pack data, noticed:** Concealed Armor's `cfCost` is "3" — the customization figure, per point (p.132; design is 2 per point).

## 266. Every mod says what it is a mod FOR; the armour options become one document each — **requested 2026-10-24**

Built on `feature/mod-for` (not merged). The maintainer: the same level fix for the armour options #261 missed (their level is a
BARE trailing number), and every mod names what it attaches to — the truth [#263](TODO-DONE.md#263)'s attach logic will warn on.

**Settled by the maintainer 2026-10-24 (fix commits on main):** ONE "Helmet/Wrist Transceiver (Armor)" (the Cannon Companion's, cc.51, still levelled); the SR3 Transceiver, "Low-light Vision" (CC only) and the two "Mag 38" typos deleted from sr3e-sr3-armor; magnification is a RATING ("Electronic/Optical Magnification (Armor)", rating 3) and the Cannon Companion's duplicates deleted; the truncated "Extended Clip (" is "Extended Clip (Weapon)". Owned copies by the 0.8.0 migration (`scripts/data/name-fixes.mjs`); generator drops: `DROPPED_ARMOR_ROWS`. ONE Thermographic: "Thermo Vision (Armor)" (sr3e-armor-0176, 700¥) — the generated "Therm Vision" is deleted ("there can be only one and it will be Thermo Vision").

**Built:**
- **Bare-number families collapse** like #261's: `+Signal Locator 1…10`, `+Tracking Signal 1…10`, `+Transceiver Rtg. 1…10` (SR3 and
  Cannon Companion armour packs), Cannon Companion's `Personal Comm Unit 1…10` (Cyberlimb Mod), Mythic's `Ritual Sorcery Materials - Combat
  Force 1…10` and the stray `Thermal Dampening Rat[8]MAX` (folded in as level 8). Only the families NAMED in `BARE_LEVELS`
  (`scripts/data/mod-ratings.mjs`) are levels — "Optical Vis. Mag 3" is magnification (SR3 p.284), "Smart Goggles 1" a model.
- **Armour is a rated kind** (`armor|Signal Locator`): `ArmorData` gained a nullable `rating`, the sheet a Level dropdown.
- **`system.modFor`** (`''` | armor | weapon | cyberlimb | vehicle) on gear, cyberware, armour and vehicle mods; the pack name ends in the tag
  ("Chemical Seal (Armor)", owned copy "Chemical Seal (Armor) [4]"). Rule: `scripts/data/mod-for.mjs`. One helper,
  `ModRatings.baseName`, is the key every name-keyed lookup uses (level table, families, GEAR_RATINGS, the Johnson import tools).
- **0.8.0 migration** (the #261 entry, extended) tags owned copies, fills `modFor` only while blank, and renames "+Signal Locator 7" to
  "Signal Locator (Armor) [7]".
- Item sheet shows "Mod for: Armor" (an editable select).

**For the maintainer — book findings (SR3 p.284, printed):** Signal Locator 1000¥ x Rating and Tracking Signal 100¥ x Rating match the packs.
⚠ **Transceiver:** the book prints "Helmet or Wrist Transceiver (2,500¥)" — a flat price, no Rating; the packs carry Rtg. 1-10 at 250¥ x Rating
(level 10 = 2,500¥). Left as shipped (the table keeps the packs' levels). `+Low-light Vision` (700¥) is not on p.284's list. Two typo documents
"+Elec./Optical Vis. Mag 38" (sr3-armor) duplicate Magnification 3.

**🧪 Test in Foundry** (full restart — data models gained a field)
1. The armour compendium has ONE "Signal Locator (Armor)"; its Level dropdown offers 1-10 (cost 1,000¥ x level); the same for Tracking Signal and Transceiver.
2. Buy "Chemical Seal (Armor)" at level 4 from 🛒: the owned copy reads "Chemical Seal (Armor) [4]"; changing its level keeps "(Armor)".
3. Migration: an owned 0.7.0 "+Signal Locator 7" on a character becomes "Signal Locator (Armor) [7]" with Mod for: Armor and Level 7 (check a world item and an unlinked token's copy too).
4. A vehicle mod's sheet shows "Mod for: Vehicle"; a Firearms Accessory shows Weapon; a Cyberlimb Mod Cyberlimb.
5. The Cannon Companion armour compendium shows "Helmet/Wrist Transceiver (Armor)" (cc.51) with its Level dropdown (1-10, 250¥ x level); sr3e-sr3-armor has no transceiver, no "Low-light Vision" and nothing named "Mag 3x".
6. Migration: an owned "Transceiver (Armor) [5]" (or the 0.7.0 "+Transceiver Rtg. 5") becomes "Helmet/Wrist Transceiver (Armor) [5]", level 5; one linked to the deleted SR3 document links to the Cannon Companion one.
7. "Electronic Magnification (Armor)" and "Optical Magnification (Armor)" (both armour packs) show Level 3, at 900¥ and 1,200¥; an owned "Elec. Vis. Mag 3" / "Optical Vis. Mag 38" becomes "Electronic Magnification (Armor) [3]" / "Optical Magnification (Armor) [3]".
8. The Cannon Companion armour compendium shows ONE "Thermo Vision (Armor)" (700¥) and no "Therm Vision"; an owned "+Therm Vision" / "Therm Vision (Armor)" is renamed to it.
9. The Cannon Companion gear compendium shows "Extended Clip (Weapon)" (cc.81, 16¥); an owned "Extended Clip ( (Weapon)" is renamed to it.

## 276. Mods installed inside the item they modify — weapons first — **requested 2026-10-27**

**The maintainer, 2026-10-27:** "we need a better system for applying weapon mods … it would be nice if the modable systems
had some way of showing what mods were installed and having their attributes affected by them. This could expand from
weapons to cyberware, vehicles and drones." Then: "if we were adding a bag I wouldn't want a list in gear of what's in the
bag, I'd want to open the bag to see what's in there", and "a cybereye with thermal vision [should] add the thermal vision
attribute to the cybereye, which would then add it to the actor". Branch `claude/quirky-mayer-32wuvg`, off `feature/mods`.

**⚠ Supersedes [#263](TODO-DONE.md#263)'s "a mod is its own item, owned by the actor and pointing at its parent".** A mod lives INSIDE its
host instead, so it travels with it — another actor, an unlinked token, a sidebar item, a compendium entry — and a deleted
host takes its mods with it. #263-#265 keep their rules (armour caps, gel packs, vehicle CF); they build on this.

**Decided (design):**
- **Storage.** A host keeps its mods as full item data in `system.installed` (an array; each entry keeps its `_id`). Not
  documents. ⚠ Not `system.mods` — cyberware's `mods` is the upstream bonus string. Hosts: firearm, melee, armour,
  cyberware (`ItemMods.HOST_TYPES`).
- **Effects are data on the item.** `system.modifiers`, `[{ target, value }]`, from a fixed vocabulary (`ItemMods.TARGETS`):
  each target says how values combine (`add`; `max` — the highest counts, the "no stacking" ruling for magnification;
  `any` — on/off) and whether it climbs to the actor. Editable on every item's sheet (the Changes section), so a houseruled
  mod needs no code.
- **mod → host → actor.** A host's effective value is its own modifiers plus its mods' (`ItemMods.effective`, 3 levels deep).
  The actor gets the `toActor` targets from items that pass them up (`ItemMods.passesToActor`): installed cyberware and
  bioware always, armour only while worn, gear while carried, never anything in Storage, **never a weapon** (the attack asks
  the gun it fires). Nothing computed is saved; the base fields stay editable.
- **Warn, never refuse.** A mod for something else (`modFor`, [#266](#266)), or a weapon mount already taken (SR3 p.280,
  one accessory each on top, barrel, underbarrel; the mount read from `system.mount`, else the description, [#259](#259)).

**Built (first slice):** `scripts/data/item-mods.mjs` (pure, `tests/item-mods.test.mjs`); `scripts/SR3EItemMods.js` (install
— from the same actor it MOVES, from anywhere else it copies; ⏏ take out to the inventory; 🗑 delete; ✎ open the mod's
sheet on a temporary item whose `update` writes back into the host); the item sheet's **Installed mods** section (mount,
changes, drop zone, the effective summary) and **Changes** section; a mod dropped on a host's row on the character sheet
installs into it (only a mod — tagged or carrying changes — so dragging a gun over a gun still sorts); a 🔧N chip on
firearm, melee, armour and cyberware rows. Targets wired: **RC** (the fire dialog adds installed RC to the gun's own figure,
plain or bracketed; a typed total is stored back without it — `IntegralRC.totalComp` / `baseFor`), **smartgun** and **laser
sight** (`WeaponAccessories.flag`: an installed mod switches it on), **low-light** and **thermographic** vision
(`detectVision` reads `ItemMods.actorTotals`: "Cybereyes (Thermographic Vision)").

**Built (armour slice, 2026-10-27)** — the maintainer's rulings of 2026-10-27 applied; `scripts/data/armor-mods.mjs` (pure,
`tests/armor-mods.test.mjs`, mutants `gel-packs-add-five-times`, `rated-mod-availability-per-point`, `gel-packs-count-toward-caps`,
`hardened-ignores-armor-piercing`):
- **Armour with mods** — Concealability, weight, cost, Availability, Street Index from the mods' own figures (the level table
  holds Insulation's −1 per 2 points and +.5 kg a point, CC p.53); shown under Installed mods ("With mods: …") and used by the
  Concealment view and encumbrance. A rated mod's Availability applies **once per mod**; **Gel Packs ×5 the armour's own price in
  all, Availability TN ×2 / time ×4**, Concealability halved (round down), weight +25%, outside the caps.
- **Protections** — `resistChemical` / `resistFire` / `resistCold` / `resistElectric` (Power − per point) and `thermalMasking`
  (max +8): the targets of the six CC armour modifications (per rating point, `perRating`). Listed under "Currently Worn" and as a
  note on every soak card for the GM to apply to the right kind of attack — never applied.
- **Hardened armour** — `system.hardened` (the CC military armour and helmet, CC p.51) or gel packs (unarmoured clothing 1/1). The
  soak card ANNOUNCES "Deflected (hardened)" when the Power before any burst bonus does not exceed the worn hardened rating; at
  half vs APDS / anti-vehicle. Personal targets now carry `hardenedPower` like vehicles (`VehicleArmor.deflects`, one comparison).
- **Gel packs elsewhere** — Combat Pool penalty reads the ratings 50% higher (round down, `poolBallistic`/`poolImpact` in
  `layeredArmor`); +2 Knockdown TN.
- **Warnings, never refusals** — host off CC p.52's list (SecureTech, helmet, shield, forearm guards); an SR3 p.284 helmet option on
  anything but a helmet or security/military armour; one mod over the higher rating, all over B + I (clothing 2 / 2); Thermal
  Dampening over +8; two gel sets; gel on form-fitting, diving or hardened armour; a hardened or gel body piece layered with another
  body piece (a helmet or shield is not layering, SR3 p.285).
- **Pack data** — `scripts/data/mod-effects.mjs` (`MOD_EFFECTS`, `HARDENED_ARMOR`): the RC accessories (gas vents, shock pads,
  fore grip, hip pad, underbarrel weight, stock — their rating is the RC), external smartguns, laser sights, the six armour
  modifications, helmet Thermo / Low-light vision; military armour hardened. `tools/fill-mod-effects.mjs` for the hand-kept packs,
  `tools/build-default-gear.mjs` for the generated ones, the 0.9.0 migration for owned copies — fill blanks only.

**Built (2026-10-27, the maintainer's rulings):**
- **ONE Gas Vent** — "Gas Vent (Weapon)", Level 1-4 (250 / 450 / 700 / 1,000¥), RC = its level (`perRating`). The roman numeral
  is a level for the named stem only (`ROMAN_LEVELS` in `mod-ratings.mjs`; Ares Predator II, Smartlink II, Plastic Compound IV …
  are models). I-III (sr3e-sr3-gear) and IV (sr3e-cc-gear) collapse in the gear builder across packs (`CROSS_PACK_FAMILIES`);
  the kept document is level I's id; COLLAPSED_SOURCES repoints II/III and IV (across packs); the 0.9.0 migration renames owned
  copies ("Gas Vent II (Weapon)" → "Gas Vent (Weapon) [2]"). **Level 4 is offered only while the Cannon Companion is on**
  (`ModRatings.levelsFor` hides a level whose row cites only switched-off books — item sheet and 🛒; a vent already at 4 keeps
  it). Sweep for other roman-numeral rated families: none (`tests/gas-vent.test.mjs`).
- **No stock on a rifle** (above) — refused at install, with the reason.
- **The 🔧 chip's tooltip** (reported live): Foundry's `data-tooltip` listing mount · mod — what it changes, then the totals.

**Built — magnification (2026-10-27):** `magnification` (`max`) and `scripts/data/magnification.mjs` (`tests/magnification.test.mjs`,
mutants `magnification-stacks`, `magnification-past-short`): the attack pre-sets the Range dropdown to the band shifted toward Short
by the best device in use — the gun's Imaging Scope (its level), a worn helmet's Electronic / Optical Magnification 3, cybereyes'
Vision Magnification — never below Short, never stacked (TODO 235's ruling); the dialog names the device, the GM can change the band.
Pack data for all five (the 0.9.0 migration fills owned copies). ⚠ No shift for a target beyond Extreme (it is off the table, not a
band) — the maintainer, 2026-10-27: *"I dont like your rule on extreme but lets run with it. for now"*; **kept as is** (mods ruling Q12,
2026-11-07). Imaging scope + smartlink (SR3 p.280) is still an open question below.

**Still open in this item:**
1. ~~Magnification~~ — built (above).
2. ~~Bipod / tripod~~ — built 2026-10-27, then moved by the maintainer's ruling the same day: *"that should be in the GM difficulty
   screen. if they player isnt stationary they really shouldn't get the benefit of a pod."* A change marked `whenDeployed` never
   counts in `ItemMods.effective`; `ItemMods.pods(gun)` lists the gun's pods (Bipod RC 2, Tripod RC 6 — their rating, SR3 p.282)
   and the GM's TN window offers each as "set up — shooter stationary" (tripod: prone or seated). Ticked, its RC goes on this
   shot's compensation BEFORE the heavy doubling (`SR3EItem.podSaving`: an MMG's 10-round burst, tripod 6 → +20 becomes +8) and
   the saving comes off the TN. Nothing remembered between shots. Mutant `bipod-counts-without-the-gm`. ⚠ Only where the GM window
   opens (`gmApprovesTN`): an attack that skips it gets no pod. The gun's own printed bracketed RC (folding stock, integral tripod)
   is the GM window's "integral accessories" row since 2026-11-07 (item 8 below).
3. ~~The free-text `accessories`~~ — built 2026-10-27 (step b), the maintainer's rulings of that day: each accessory the text
   clearly names becomes an installed mod flagged `integral` (`scripts/data/integral-mods.mjs`, `tests/integral-mods.test.mjs`).
   **Shown, never counted** — it takes its mount and shows in the 🔧 list, tagged "integral", its change in brackets, but
   `ItemMods.effective` / `pods` skip it (the printed RC, bracketed RC and flags already include it); two printed on one mount
   share it unwarned (the Ranger Arms SM-3's gas vent and silencer). ⏏ takes the flag off (an ordinary mod again) and ⏏ / 🗑
   warn that the printed figures still include it — the GM edits. **Packs and owned copies**: `tools/fill-integral-mods.mjs`
   filled 87 shipped guns (129 accessories, archetypes' and contacts' guns included); the 0.9.0 migration fills owned copies —
   blanks only (`integralDone` marks a gun filled once). **The text is untouched.** **Clear matches only**: laser sights,
   smartlinks (internal, no mount), gas vents I-III, stocks, silencer / suppressor, scopes, bipod, tripod, shock pads, fore
   grip, hip brace, gyro mount; launchers, designators, the heavy barrel and every "either / or" stay text. Mutants
   `integral-accessory-counted-twice`, `integral-tripod-offered-as-pod`, `integral-mount-clash-warned`, `integral-filled-twice`,
   `integral-greedy-match`. TESTING.md §77i. ⚠ Packs rebuilt: `npm run packs:install` with Foundry CLOSED.
4. ~~**Weapon mounts by weapon class**~~ — built 2026-11-07 (the open questions below, Q4-Q7). With it, [#235](TODO-DONE.md#235)'s compatibility list (SR3 pp.276-277, rules check `#194`): revolvers take no
   silencer or sound suppressor.
5. ~~Cyberlimbs~~ — built (above; its remainders listed there). **Vehicles and
   drones** ([#265](#265); their mods stay items on the vehicle actor, which is the container; weapon mounts [#234](TODO-DONE.md#234) are hosts).
6. Not modelled from the armour rules: Thermal Dampening's Perception / Signature effect and its fade over time (shown only); the
   SR3 p.284 Respirator / Chemical Seal (12,000¥) options' effects; injection-vector darts against hardened armour (CC p.51).
7. ✔ **Decided by the maintainer, 2026-10-27:** goggles' and a helmet's vision count on the Visibility Table's
   CYBERNETIC/ELECTRONIC column (SR3 p.111), with cybereyes — "goggles should count with the cybernetic/electronic vision
   side". `detectVision` puts every `toActor` vision from an item in `cyber`; `tests/vision.test.mjs` pins a worn helmet there.
8. **From [#235](TODO-DONE.md#235) (closed 2026-10-27):** ✔ a gun's printed bracketed RC (folding stock, integral tripod) — ruled
   2026-11-07 (Q13): *"Move bracketed RC to GM's TN window"*. Built: the fire dialog counts the plain figure and only names the
   bracket; the GM's TN window offers "Integral accessories … in use" beside the pods, worth the bracket less the plain RC
   (`IntegralRC.extra` / `podEntry` — "2(3)" adds 1, "(6)" adds 6), applied like a pod before the heavy doubling. The old
   `integralInUse` field is left on the gun, unread. Mutant `integral-rc-whole-bracket`, TESTING.md §77m. Combo scopes: Q11 below.

**Built — the cyberlimb slice (2026-10-27):** `scripts/data/cyber-capacity.mjs` (`tests/cyber-capacity.test.mjs`, mutants
`eye-mods-never-free`, `cyber-capacity-ignores-grade`, `dni-does-not-stack`):
- **Capacity hosts** — a cyberlimb holds ECU (M&M p.37 table by limb, obvious / synthetic, a Pair is two; `system.capacity`
  overrides); an eye / ear replacement holds `.5` Essence of mods free (SR3 p.299; its existing `capacity`). Each built-in
  device takes its ECU — a new `system.ecu` on cyberware, blank = the M&M p.36 table (`ECU_TABLE`), unknown = warned. The item
  sheet shows "Holds" / "Takes (ECU)" with the book's figure as placeholder, and the host's mods section "Holds N / M ECU".
- **Grade** — capacity × the grade's Essence factor and a mod's ECU × its own (the ruling below), so a matched host holds as many
  mods; a mod of another grade than its host is warned.
- **Built-in implants reach the character** — `CyberCapacity.flatten` (the items, then each host's installed cyberware/bioware):
  Essence (`installedEssenceCost` + `nestedEssence`: a limb's built-ins at their own reduced figure, an eye's only over .5),
  attribute / Reaction / Initiative / skill bonuses, implant armour, dermal armour, the Attribute Boost warning, vision names.
- **Price** — a device (gear) built into a limb shows its built-in price on the limb: ×4 with Man & Machine off, +50% stacking with
  a direct neural interface in the limb (`builtInCost`). Shown, not charged.
- **Built-ins read everywhere else too (step a, 2026-10-27):** the cyber-weapon list (a spur or cybergun built into an arm is
  offered and armed, its entry linked by the path id `"<limb>.<mod>"`; installing, removing or deleting re-arms through the
  `updateItem` hook and drops orphaned entries, `CyberWeapons.missingFor` / `orphans`), Stress (a built-in is listed as
  "X (in limb)" and its Stress written into the limb, `CyberCapacity.locate` / `patched`), the cybersystem slots (a limb's
  built-ins at their own Essence; an eye's options only over .5, on the eye's entry), the Concealment view, the four VCR finders
  (`CyberCapacity.findVcr`) and healing's dermal armour. A stored limb's built-ins read as stored.
- **Triggered augmentations: not applicable.** Adrenal Pump, Pain Editor and the like are bioware organs — never cyberlimb mods —
  so nothing built in can trigger. A GM who installs one into a limb anyway gets no trigger for it.
- ⚠ Re-arming makes a fresh weapon entry: a GM's edits to a built-in's old entry are lost when the limb's mods change.
  ✔ **Accepted for now** (Q17, 2026-11-07) — carrying the edits over is more code than it is worth today.
- ✔ **Removing a limb with built-ins** (Q14) → answered by the free-Essence ruling below: built-ins that fit the limb's capacity cost
  no Essence, so they add nothing to the hole — only the limb's own graded Essence does (seen live 2026-10-27: an arm 1.0 holding a
  datajack .2 and plating .5 left a 1.0 hole — correct). M&M p.147 (PDF 149): "Cyberware that is removed does not restore the
  character's lost Essence." (The earlier "M&M p.150" was a wrong page.)

**Cyberlimb rulings (the maintainer, 2026-10-27)** — for the cyberlimb slice:
- **Synthetic limbs:** SR3 p.303's +50% on "any modification" does NOT apply to built-in devices.
- **Direct neural interface:** its +50% (SR3 p.303) DOES stack on a built-in device's ×4 price.
- ✔ **Grade** (Q15) → ruled 2026-11-07: **the book's figures for limbs.** A limb's capacity is cut 10% alpha, 20% beta, 25% delta,
  to the nearest .25 ECU (M&M p.36: reduce "equipment capacity units available in a limb by 10 percent for alphaware…"), so a
  10-ECU arm holds 9 / 8 / 7.5. `CyberCapacity.ECU_GRADE` / `capacity`; `ecuOf` (a mod's size) stays ungraded. Eyes and ears keep the
  2026-10-27 ruling (*"a deltaware eye can fix the same number of mods as a normal grade eye"*): their .5 takes the grade's Essence
  multiplier. Mutant `limb-capacity-by-essence-factor`, TESTING.md §77n.
- ✔ **Prices in M&M pp.36-39** (Q16) → read 2026-11-07: the packs already hold the book's figures (Cyberskates 1,000¥ / 2,500¥; DNI
  adaptation 4,500¥, .1 Essence, .25 ECU); `tests/cyber-capacity.test.mjs` now pins them and DNI's +50% on a built-in.
- ✔ **Free Essence for mods** → ruled 2026-11-07: *"for cyberware, they all should have some "free essence" for mods. if the
  installed mods fit in that then they are cleanly included. if they have put more mods then fit thats additional essence loss."*
  Already how it works: a limb's ECU capacity (M&M p.35, "Most additional equipment can be installed in cyberlimbs without Essence
  cost") and an eye's or ear's .5 (SR3 p.299). ✔ **Follow-up ruled 2026-11-07** (*"Printed Essence; others none"*): a mod past the
  capacity costs **its own printed Essence**, GM-editable; only limbs, skulls, torsos (`LIMB_ECU`), eyes and ears get free capacity,
  any other host only through a typed `system.capacity`. Matches the code: `nestedEssence` counts each built-in at its own Essence
  field, an over-capacity install warns (`installWarnings`), and `kind()` gives no other host capacity. ⚠ M&M p.35 (PDF 37) adds:
  equipment that interfaces "with other, non-cyber parts of the body … does cost additional Essence" (the asterisked rows of the
  Equipment Capacity Cost Table) — so the 11 `Cyberlimb Mods` entries with a printed Essence above 0 still cost it inside a limb that
  has room, as the book prints. ✔ Ruled 2026-11-07: *"Keep the book's Essence"* — nothing to zero.

**Open questions — for the maintainer, before the weapon / vehicle / cyberlimb slices merge** (each is a warning or an editable
value today; none settled by picking a side):
- ✔ **Mounts by weapon class** (Q4, Q5) → ruled 2026-11-07: warn on all five, a top-or-under item on a pistol goes on top. SR3 p.276:
  pistols "can mount one barrel- and one top-mounting" accessory; "Revolvers cannot use silencers or sound suppressers"; "Hold-out
  pistols cannot mount any accessories"; p.277: "SMGs cannot use silencers, but can use sound suppressers"; "Shotguns cannot mount
  silencers or sound suppressers". `WeaponAccessories.classWarnings` (a revolver is "(cy)" in its Ammunition, p.276; pistols are
  LPist/MPist/HPist/VHP — machine pistols are SMG-class). `tests/weapon-class-mods.test.mjs`, mutant `weapon-class-rules-unwarned`,
  TESTING.md §77l.
- ✔ **Sport rifles and shotguns** → ruled 2026-11-07: *"SR3 is right Remington 750 and 950 should not take them. so warn."* SR3
  p.278: "Neither weapon can take underbarrel-mounted accessories"; p.279, the Defiance T-250: "It has no underbarrel mount." So a mod
  that would go underbarrel on any of the three warns, never refuses (`WeaponAccessories.noUnderbarrel` / `installWarnings`); a
  top-or-under one goes on top. The ruling also says, in general: *"if SR3 and CC are at odds, CC will usually win"* — here SR3's
  per-gun line wins over CC p.75's frames. `tests/laser-smartlink.test.mjs`, mutant `remington-underbarrel-unwarned`, TESTING.md §77k.
- ✔ **Imaging scopes and the rangefinder** (Q3) → ruled 2026-11-07: **Top or Under** (CC p.82, "Mount: Top or under", over SR3
  p.280's "may only be top-mounted"). `ItemMods.mountsOf` gives every imaging scope and rangefinder Top/Under whatever its text
  says (a typed `system.mount` still wins); Top is tried first. Mutant `imaging-scope-top-only`.
- ✔ **Gas vents removable?** → ruled 2026-10-27: not removable, or removal costs something — its own item, [#277](TODO-DONE.md#277).
- ✔ **Gas Vent level 1 (250¥)** — ruled 2026-10-27: *"cost for gas vent 1, leave it at 250"*. (The weapon-mods audit found only
  II and III printed in SR3; level 1 keeps that note in its description.)
- ✔ **Internal smartgun price** (Q10) → ruled 2026-11-07: *"if its listed as an included accessory its assumed to be included in the
  price. the other places you listed are clearly for after market or new design. if they are adding a smartlink-1 the price goes up by
  100% if they are adding a smartlink-2 the price goes up by 150%"*. Built: `WeaponAccessories.internalSmartgunCost` — an internal
  smartgun installed into a gun with its own Cost blank is priced at 100% (smartlink-1, SR3 p.281 "doubles the weapon's cost if
  installed after manufacturing") or 150% (smartlink-2, M&M p.32 "x150%") of the gun's cost; an `integral` one never. CC p.81's
  Design Points are for gunsmithing ([#279](#279)). The two items ship since Q22 (below): "Smartgun, internal (Weapon)" in the SR3
  gear pack and "Smartlink-2 Modification, Internal (Weapon)" in the M&M one, 0¥ and Mount Internal. Mutant `smartlink-2-internal-at-100`.
- ✔ **Laser sight with a smartlink** → ruled 2026-11-07: *"ok, go with the warn option but you shouldn't be able to apply both"*
  (SR3 p.281: "Laser sights may not be used with a smartlink system"). Installing one beside the other warns
  (`WeaponAccessories.installWarnings`); the GM's TN window unticks the other row (`exclusiveGear`); the guess offers only the
  smart row; `sumModifiers` counts only the better. `tests/laser-smartlink.test.mjs`, mutant `laser-with-smartlink-unwarned`,
  TESTING.md §77k.
- ✔ **Imaging scope with a smartlink** (Q2) → ruled 2026-11-07: **warn on install**, either way round (SR3 p.280: imaging scopes "may
  not be used with smartlink systems"). `WeaponAccessories.installWarnings`; `tests/weapon-class-mods.test.mjs`.
- ✔ **Stocks on rifles** → ruled 2026-10-27: *"you should not be able to install a stock on a rifle since it has one by default"* —
  REFUSED (`ItemMods.blocked`, the one refusal; rifles = the Rifles-skill categories). **Shotguns** (Q8) → ruled 2026-11-07: *"the
  book is clear 'Rifles and shotguns may not have this modification'"* (CC p.83, Stocks) — refused too. Mutant `shotgun-stock-allowed`.
- ✔ **Fore grip** (Q7) → ruled 2026-11-07: **warn** outside SMGs, assault rifles and shotguns (CC p.34: it "can only be used on
  submachine guns, assault rifles and shotguns"). `WeaponAccessories.classWarnings`.
- ✔ **Two integral accessories on one mount** (Q9) → ruled 2026-11-07: **keep it, no warning** — the gun as printed (SR3 p.280:
  "Integral accessories take up mount locations").
- ✔ **Combo imaging scopes** (Q11) → ruled 2026-11-07: **one item, its price the sum of its modes**, taking the one top mount (CC p.82:
  the types "may be combined into one scope"). Not built yet — there is no combo scope document to price.
- ✔ **Armour rules shown, not applied** (Q18) → ruled 2026-11-07: **keep them as reminders on the card**; the GM applies them (Thermal
  Dampening's Perception / Signature and its fade, CC pp.51-53; SR3 p.284's Respirator and Chemical Seal; injection darts against
  hardened armour).
- ✔ **Turbocharging's Speed cap** (Q19) → ruled 2026-11-07: **keep the warning** (R3R p.126: "Multiply the vehicle's Speed by 1.5";
  one level is always allowed).
- ✔ **Passenger seats** (Q20) → ruled 2026-11-07: **`seating` includes the driver**, so passengers = seating − 1 (R3R p.124) — how
  the Cargo warning already reads it (mutant `vehicle-seats-include-driver`).
- ✔ **Scope of [#283](TODO-DONE.md#283)** (Q21) → ruled 2026-11-07: **one dialog for every host type** (gun, armour, cyberware, vehicle) on the
  shared `ItemMods` price. Recorded on #283; not built.
- ✔ **The markings of [#256](#256) / [#259](#259)** (Q22) → ruled 2026-11-07: **only the cheap, high-value parts** — no renames, no
  pack folders (a rename changes generated ids and needs a migration). Built (`scripts/data/mod-markings.mjs`, read from the item's
  own data, so owned copies show them without a migration):
  - a **🦾 chip** on a cyberware row built into a cyberlimb (`ModFor.of` → cyberlimb), and a **mount chip** ("Top/Under", "Barrel",
    "Internal") on a weapon-mod gear row — `SR3EActorSheet.markChip`;
  - **a first line** on the item sheet (`_markingLine`) — "Built into a cyberlimb … (SR3 p.303; M&M pp.35–36)" or the mount
    with SR3 p.280's "Only one accessory can be attached to a particular mount". Shown, not written into the description;
  - a real **`mount` field** on `GearData` (`ItemMods.mountsOf` read it, but the model dropped it), editable on a weapon mod's sheet,
    blank reading the description's "Mount:" line;
  - **"Smartgun, internal (Weapon)"** (SR3 p.282, `sr3e-sr3-gear`) and **"Smartlink-2 Modification, Internal (Weapon)"** (M&M p.32,
    `sr3e-mm-gear`) — hand-added (the gear builder keeps them), 0¥, priced from the gun at install (Q10).
  `tests/mod-markings.test.mjs`, mutant `cyberlimb-mod-unmarked`, TESTING.md §77o. ⚠ **Full restart** (`GearData` gained a field).

**Walked live, 2026-10-27** (§77, §77b-§77g, as mcp-api with a canvas, and Player2 for the owner's moves). Fixed on the way:
- A Level picked on an INSTALLED mod kept the old price — the ✎ sheet's form submit followed with the stale cost and the temporary
  item applied it blindly; its `update` now applies only what differs from the saved mod, as Foundry diffs a real document.
- A worn helmet passed nothing to the actor — `ItemMods.passesToActor` read `system.worn`, which nothing writes; worn is the `worn`
  flag (or the legacy `equippedArmor`). The unit fixtures used the same wrong field, so they passed. Mutant `worn-armour-read-from-system`.
- An implant MOVED into a limb (or ⏏ out) went through the delete / create hooks as a removal / install: an Essence hole was
  recorded. Both moves carry `sr3eModMove`, and the Essence hooks skip it.
- A second accessory on a taken mount showed "—" / "No weapon mount"; now "⚠ Barrel", naming what holds it (`assignMounts` `wants` / `heldBy`).
- The gunsmith dialog still said "the vent stays" on a failure; "grade in a Alpha"; `armor-mods.test.mjs` read `packs-src` through
  `URL.pathname`, which fails on Windows (it had been the second failing suite).
Not walked: the APDS half (unit-tested), the Delta eye, Player2 opening a GM-only item's mod read-only, the 🛒 Level list with CC off.
✔ **Ruled (the maintainer, 2026-10-27): no refund.** Eye options already charged as loose items keep their Essence in `essence.lost`
when moved into the eye; the GM lowers `lost` by hand. Options installed into the eye straight from the compendium are never charged.
**Pack data:** the Cannon Companion's "Stock (Rigid (Weapon)" — upstream `rawdata/SRCG-SR3-Gear.json` has "Stock (Rigid"; a `NAME_FIXES`
entry in `tools/build-default-gear.mjs` (and owned copies) when the packs are next rebuilt.
**Implant weapon moved into a limb (seen in step 1):** it got a new id and lost its weapon entry — fixed in step a (re-armed
from inside the limb, linked by the path id).

**🧪 Test in Foundry** — TESTING.md §77 (full restart: data models gained fields).

## 278. Weapon damage — a destroyed barrel's repair, and the barrel extension's price — **requested 2026-10-27**

The maintainer, after [#277](TODO-DONE.md#277): *"we haven't done anything with weapon damage. I'd rule that it would cost the same as
a barrel extension."* Today a failed gas-vent removal marks the gun `needsRepair` (part `barrel`); ✔ Repaired on its sheet asks the
cost and posts it, nothing deducted.

**Interim ruling (the maintainer, 2026-10-27):** *"for now assume its 50% the cost of the gun"* — `REPAIR.barrel.share` 0.5,
`ModRemoval.repairCost(gun)`, pre-filled (editable) in the ✔ Repaired dialog; mutant `barrel-repair-full-price`. Replaced when
CC's gunsmithing is built, [#279](#279).

**Open:** the barrel extension's price. It is a Cannon Companion design option (Barrel Extension/Reduction, ±10% ranges, CC
pp.74-78), priced in Design Points — the figure (and whether it is per frame, CC's "Available Design Options by Frame" table pp.76-77)
was not read into the repo. Read it from the book, put it in `REPAIR.barrel.cost` (`scripts/data/mod-removal.mjs`) — or a per-frame
function if the DP depends on the frame — and the ✔ Repaired dialog pre-fills it. Customisation price = DP × 8 (CC p.80).
**Wider (not started):** nothing else damages a weapon yet (dropping, called shots at a weapon, explosions) — the maintainer's call
whether and how.

## 279. Cannon Companion gunsmithing — firearm design and customisation — **requested 2026-10-27**

The maintainer: *"add a TODO to implement CCs Gunsmithing. for now assume its 50% the cost of the gun"* (the interim price is the
barrel repair's, [#278](#278)).

**What the book has** (Cannon Companion pp.74-84 — read the pages before building; nothing here is verified against them):
- **Two paths.** DESIGN — a gun built from a base frame: its Design Point Value (frame + options + modifications) × a mark-up = nuyen
  (CC p.78). CUSTOMISATION — modifying a stock gun: each modification costs DP × 8 nuyen, no Street Index (CC p.80); a modification
  that is also a listed accessory (SR3 p.280, CC p.32) uses that item's price and Availability instead (CC p.79).
- **Frames** (CC p.75): base DPV, base FCU (Firearm Construction Units — internal space), the mounts each frame has (hold-out none,
  pistols barrel + top, SMG and up barrel + top + under). The "Available Design Options by Frame" table (pp.76-77) was not read.
- **Design options** (CC pp.74-78; design time only, not removable): Barrel Extension/Reduction (±10% ranges), Bullpup, Ceramic
  Components, Heavy Barrel, Improved Concealability, Improved FCU, Increased Power, Recoil Compensation and others.
- **Modifications** (CC pp.80-84): each with its B/R skill, install TN / base hours, mount, tools, weight, FCU and DP — the gas vent
  among them (Weapon B/R 5 / 24 h). FCU must be left for each; one item per mount; "(r)" FCU only when permanently built in.
- **The work** (CC p.79): an install test with the B/R skill, base time ÷ successes; a gunsmith contact 100/50/25¥ an hour by Level;
  a parts search when the modification is not a listed item (Availability TN, time).

**What it would replace / feed:** the gas-vent removal test's numbers ([#277](TODO-DONE.md#277), `ModRemoval.PERMANENT`), the barrel
repair price ([#278](#278)), the mount table per weapon class ([#276](#276) open questions), the internal smartgun price (#276),
and an FCU capacity rule for `ItemMods` beside the armour caps. Mods already live inside the gun (`system.installed`), so a
customisation is an installed mod with a DP price and an FCU cost.

## 282. Vehicle weapons fire with no recoil — **found 2026-10-27**

Building weapon mounts (TODO 234): a firearm on a vehicle fires through the personal fire dialog and now takes its mount's recoil
(fixed and turret halve, pintle RC 2, ring RC 6 — R3R pp.136-140). A **vehicle weapon** (autocannon, railgun, vehicle laser…)
fires through `SR3EItem.rollVehicleWeapon`, which has no fire-mode step and no recoil at all, so a burst from a turret autocannon
costs nothing. **Wanted:** read R3R's vehicle-weapon firing rules (modes, recoil, gunnery-recoil adjusters p.137) and give that
roll the same recoil, mount and all. The maintainer chose to keep it out of the mounts slice (2026-10-27).

## 287. Vehicle and drone design — a chassis and Design Points (R3R) — **requested 2026-11-07**

[#265](#265) built **customization** (mods on an existing vehicle) and left R3R's *Vehicle Design* out on purpose. This is
that: build a vehicle or drone from scratch. Branch `claude/vehicle-design-1c2fa2`.

**Read (2026-11-07):** R3R *Vehicle Design*, printed pp.102-121 (PDF page = printed + 2, checked against the page footers);
tables at the back — Power Plant Table pp.194-201, Chassis Table pp.202-205 (drones p.204, submarines p.205). The tables are images with a broken text layer:
read them from rendered pages (`pdftoppm`), never from `pdftotext`.
- **Five steps** (p.104): select a chassis → a power plant → design options → vehicle modifications → final cost.
- **Chassis** (p.104-109, table p.202): Body (fixed, "cannot be improved nor reduced"), start/max CF, Handling, Armor,
  Autonav/Pilot, Sensor, Seating, Entry Points, **Design Points**, **Mark-Up Factor**, standard features. Ten categories
  (bike, boat, car, fixed-wing, hovercraft, rotor, ship, sub, vectored thrust, special); drone chassis (crawler, UAV,
  skimmer…) come with remote-control interface and rigger adaptation as standard (p.104). Lowering a rating or removing
  doors/seats never lowers the cost — except a removed seat frees its CF and Load (p.104).
- **Power plant** (p.109-111, table p.194): per chassis × plant, starting and maximum Speed, Accel, Load, Economy, plus
  Signature, fuel, and its own Design Points. A chassis not listed under a plant cannot use it. Speed and Load start at
  the minimum (p.110).
- **Design options** (p.111, 114-121) — manufacturer only, "not available to shadow mechanics": functional improvements
  (Accel +1 = 25 pts — the OCR reads "2.5", the page and the examples say 25; Speed +1 = 2 pts, Handling −1 = 25 pts down to half the chassis figure rounded up, Economy 5 pts per
  5%, Cargo 1 pt per +0.2 CF, Load 1 pt per 10 kg (per 1 kg at Body 0), Signature (levels)⁴ × 200, entry points, fuel
  tank, depth — p.115-116), enhancements (smart materials 100 pts, raising the maxima 15% and Street Index +1, p.118;
  hybrid, auxiliary engine, STOL/VSTOL, removed manual controls, setup/breakdown, structural agility…, p.116-119),
  facilities and robot options (p.119-121). Each may consume CF and Load; "No vehicle can carry more design options than
  its CF or Load rating allows" (p.111).
- **Vehicle modifications during design** (p.112) use each mod's *Vehicle Design Point Cost*, not its nuyen price — the
  #265 `vehiclemod` items; their CF / Load come off the vehicle as in `vehicle-budget.mjs`.
- **Final cost** (p.113): Design Point Value × Mark-Up Factor (GM may add 1-3 for prototypes / one-offs) × 100 = nuyen.
  Street Index from a class table (standard 1, luxury 2, security 2, military 3+, +0.5 / +1 speciality). **Availability =
  cost ÷ 20,000, rounded up; the same figure is the base time in days**, minimum 2/24; +4 luxury, +6 security, +10
  military; over 30 is out of the players' reach. There is **no design skill test** in the chapter — the "time" is the
  build/acquire time from the Availability. GM approval of a design: p.121.
- Worked examples (Light Strike Vehicle, Brickyard Beauty, p.109-114) are the test fixtures: 169 pts × 0.40 × 100 =
  6,760¥, SI 2 → 13,520¥; 1,402 pts × 1.5 → 210,300¥.

**Decided (the maintainer, 2026-11-07):**
- **First slice: the tables + the calculator** (steps 1-2 below, functional improvements included), tested on the book's
  worked examples. No UI yet.
- **All chassis together** — drones are chassis rows, one table, one calculator.
- **Compute, GM edits** — every number computed and warned on; every total, the vehicle class, Street Index and the
  Mark-Up extra are editable.
- **Its own window, anyone may open it** — Create goes through `sr3e.actor.create` so the player owns the vehicle; the GM
  approves at the table (p.121).

**Plan:**
1. **Tables, pure** — `scripts/data/vehicle-design-tables.mjs`: the Chassis Table and Power Plant Table as data (numbers
   only, with page), keyed by chassis id; `tests/vehicle-design.test.mjs` spot-checks rows against the printed page.
2. **Rules, pure** — `scripts/data/vehicle-design.mjs`: `VehicleDesign.evaluate(design)` → stats, Design Point Value, CF /
   Load used against the maxima, cost, Street Index, Availability / days, and a list of **warnings** (over a maximum, a plant
   the chassis cannot use, over CF or Load) — warn, never refuse. A design is plain data:
   `{ chassis, plant, options: [{ id, level }], mods: [itemRef], markUpExtra, vehicleClass }`. Unit tests on the two worked
   examples; mutants for the cost formula, the Handling floor and the Availability rounding.
3. **Design options catalogue** — functional improvements first (they are all numbers), then enhancements, facilities and
   robot options as data rows with their CF / Load / cost formulas; anything not a number is a note for the GM.
4. **The designer UI** — its own ApplicationV2 window that anyone may open (ruled above): pick chassis and plant, add
   options and mods (their Design Point cost from the `vehiclemod` items), the running totals and warnings beside it, every
   total editable.
5. **Make the vehicle** — the finished design becomes a `vehicle` actor through `sr3e.actor.create` (a blank vehicle with the
   computed stats, the mods embedded as `vehiclemod` items, the design kept under `flags.sr3e.design` so it can be reopened),
   so a player gets OWNER. All figures stay editable on the sheet afterwards.

**Built — slice 1, the tables and the calculator (2026-11-07):**
- `scripts/data/vehicle-design-tables.mjs`: all 116 chassis (vehicles and drones, with Body, CF, Handling, Armor,
  Autonav/Pilot, Sensor, Seating, Entry Points, Design Points, Mark-Up, a short feature tag, submarine Depth) and all 331
  Power Plant rows across the ten plants, each with its printed page. Cells keep the printed formulas ('5xB',
  '50-(5xB)', aircraft 'stall/Speed', submarine 'surface/submerged'). Only the unpowered chassis (trailers, barge, rail cars)
  have no plant.
- `scripts/data/vehicle-design.mjs`: `VehicleDesign.evaluate(design)` covers chassis, plant, the functional improvements,
  smart materials, removed seats (`freed`), options and mods (each with its Design Points, CF and Load, as GM-entered rows
  for now), the final cost, Street Index, price and Availability. Warns and never refuses. Formulas are read by a small
  parser, not `eval`.
- `tests/vehicle-design.test.mjs` has 52 assertions, both worked examples among them. Mutants:
  `design-handling-floor-rounds-down`, `design-availability-rounds-down`, `design-smart-max-truncates`,
  `design-cell-strips-formula-bracket`, `design-load-ignores-body0`.
- No UI in this slice, so there is nothing to check in Foundry yet.

**Ruled (the maintainer, 2026-11-07, via the questions session):**
- **Availability:** "a day is 24hrs, the base is 2/24hours so a 2/2 days should be 2/48hrs. you cannot mod it lower then
  2/24hrs." — the minimum is 2/24 hrs; the time is ⌈cost ÷ 20,000⌉ days, never under 24 hours.
- **Class modifiers** are applied as p.113 states (the examples' omission is a book error).
- **Mods' design cost:** "Add designCost field now" — a data-model field, the packs filled, a migration for owned copies.
- **Design options:** typed rows (name, points, CF, Load) now; the catalogue as data is **slice 3**.
- **The design lives on the vehicle** (`flags.The2ndChumming3e.design`); re-saving **offers** the changed stats (old → new,
  each ticked) rather than writing over hand edits.
- **Entry points:** the Actors directory header, a macro, and the vehicle sheet's Design button.
- **Smart materials' raised maxima round to the nearest, .5 up** (the example: 270 → 311) — Q4, as built.
- **The tables keep the printed figures**; the discrepancies stay listed in `NOTES` — Q5, as built.

**Built — slice 2, design costs and the designer window (2026-11-07):**
- `vehiclemod` gains `designCost` / `designCf` / `designLoad` (strings as printed: "55 per level", "Chassis x 0.25",
  "Rating 1: 100, 2: 200…"). `scripts/data/design-costs.mjs` holds 113 rows transcribed from R3R pp.126-155 (by name and
  book page); `tools/fill-design-costs.mjs` filled the packs (114 documents); the 0.9.0 migration fills owned copies'
  blanks. `DesignCosts.points` reads a figure; anything it cannot read (Noisemaker's "16+8/noisemaker", Active Thermal
  Masking) is left for the GM. Non-R3R mods (fra, sota2, twl) have no design figures — typed in the window.
- `scripts/data/vehicle-design-actor.mjs` — design result → vehicle fields, the re-save offer (`changes` / `accepted`), a
  mod priced by its design figures. `scripts/SR3EVehicleDesigner.js` — the window. Entry points: 🛠 Design a vehicle
  (Actors directory header), the "SR3E Vehicle Designer" world macro, 🛠 Design on the vehicle sheet.
- Tests: `tests/design-costs.test.mjs`, `tests/vehicle-design-actor.test.mjs`; mutant `design-cost-per-level-ignored`.
  Live check: TESTING.md §80.
- Not yet: picked mods are not embedded as items on the created vehicle (the design lists them; drop them on the sheet) —
  part of slice 3 with the catalogue.

**Ruled (the maintainer, 2026-11-08) — slice 3:**
- **Option effects:** "Apply the permanent ones" — Hybrid Engine, Fin Drive, Removed Manual Controls and Setup/Breakdown change
  the design's figures; Hydrofoil (engaged), Structural Agility and the robot options are notes.
- **Mods on the vehicle:** "Offer new ones, never remove" — Create embeds every picked mod; a re-save offers the missing ones, ticked.
- **Inputs:** an input per row; the book's suggestion fills a "GM's discretion" figure and stays editable.

**Built — slice 3, the design options catalogue and mods on the vehicle (2026-11-08):**
- `scripts/data/design-options.mjs`: 28 options from R3R pp.115-121 (functional improvements that need an input, the design
  enhancements, facilities, robot options), each with its Design Points, CF and Load formulas, restriction warnings and a note.
  `VehicleDesign.priceOptions` prices them in `evaluate`; a figure typed on the row overrides the computed one; typed rows still work.
  Effects: Hybrid (Accel −2, Signature +1, Economy ×2), Fin Drive (Speed / Accel ×1.25 rounded down, SI +1, Availability +4),
  Removed Manual Controls (+2 CF, +10 kg), Setup/Breakdown (CF maximum halved).
- `VehicleDesign.bodyOf`: a ship's or submarine's Hull rating ('5H') now reads as its Body — slice 1 read it as 0.
- `VehicleDesignActor.missingMods` / `modItemData`; the window's `_embedMods` copies the compendium mod at the design's level.
- Tests: `tests/design-options.test.mjs`, more in `tests/vehicle-design-actor.test.mjs`; mutants `design-option-override-ignored`,
  `design-option-effects-dropped`, `design-mods-counted-once`. Live check: TESTING.md §82.

**For the maintainer — book findings (R3R, printed pages; the code follows the itemised rule):**
- **Brickyard Beauty** (pp.111-114): its steps add to **1,377** points (897 + 480 for the mods); the book prints 1,401, then
  multiplies 1,402. With the 900¥ tires, 210,300¥ + 900¥ is 211,200¥; the book prints 214,950¥.
- **Light Strike Vehicle** (pp.112-113): the mods are totalled as "11 Design Points" but the running total adds 21
  (148 → 169, which is right: 0 + 10 + 10 + 1). Its Load ends at 45 in the stat block, but 40 + 30 − 15 is 55.
- **Availability class modifiers are not applied in either example.** The LSV is ruled security-grade (+6) but prints
  "2/2 days"; the Brickyard is ruled luxury (+4) but prints "11/11 days". The code applies the p.113 modifiers as written.
- **Hull Factor** (Ducted Waterjet, EMD drive, Flight Deck, Depth, Auxiliary Engine; pp.115-119) is defined on p.114 as
  100 × Hull² — the PDF's text layer garbles it; the maintainer supplied the reading, 2026-11-08. "Body or Hull Factor"
  formulas use Body for a vehicle without a Hull rating.
- **Fin Drive's +25%** (p.117) gives no rounding; the maintainer ruled **round to the nearest** (2026-11-08).
- **Tables:** Sports Car gasoline fuel is 40 liters in the example (p.111) but 60 in the table (p.198). The battery
  Attack Submarine's People Space is +236,350 (p.196) where every other row prints +236,250. The fuel-cell Medium
  Hovercraft has no starting Acceleration (p.197). The ATV chassis is 595 Design Points (p.202), against 50-338 for the
  other bikes. The tables keep the printed figures; `NOTES` in the module lists them.

### 🪄 Spells & drugs

## 124. Drug rules — addiction, tolerance and effects — **built 2026-09-15 on `feature/drug-rules`**

> **Built** (0.6 feature, not yet merged). See CLAUDE.md → *Drugs*. Addiction, tolerance, Edge,
> fixes, the monthly test, kicking, withdrawal/forced/recovery and relapse (M&M pp.108-110); effects
> and crashes for the drugs whose text gives numbers (pp.117-123); a standing TN that rides with
> sustaining everywhere; the M&M drug pack rebuilt as one item per drug. Live check: TESTING.md §39.
>
> **For the maintainer — the book disagrees with itself or is silent:**
> 1. **Voluntary withdrawal's example vs its rule (p.110).** The rule drops the rating 1 per two
>    days *to the base*; the example gives Twitch (13, base 4) *"26 days (2 x 13)"*. The rule is
>    implemented (18 days); the forced example (14 − 4 = 10) agrees with it.
> 2. **Kicking with two addictions (p.109).** "+4 if both" names one Addiction Rating; Jazz has two
>    (4M/5P). The higher is used; the card's TN is editable.
> 3. **Withdrawal's "+2 to all his target numbers" (p.110)** is given sustaining's scope — every test
>    but Damage Resistance. The book does not say whether the soak takes it.
> 4. **Drug pain resistance with the adept power** takes the larger, not the sum (unstated).
> 5. **Cram's crash, "Moderate Stun damage for an equivalent duration" (p.122)**, is modelled as a
>    Moderate wound's modifier that ends with the crash, not boxes ticked on the track.
> 6. **Addiction tests take no wound or sustaining modifier** — the TN is the rating p.108 names.
> 7. **Pack corrections made from the book** (reported by `tools/fix-mm-drugs.mjs`): Kamikaze 4P → 5P
>    (the M&M item carried SR2's rating), CS Speed/Vector un-swapped, nine availabilities that were
>    another column's value, Novocoke → Novacoke.

**Request (maintainer):** *"add … another for drug implementation."*

**Today:** `drug` is a **reference-only** item type (`DrugData`: category, addiction, tolerance,
effect, speed, vector, availability, cost, street index, notes). 48 drugs ship in four packs
(`sr3e-mm-drugs` 40 · `sr3e-st-drugs` 3 · `sr3e-tal-drugs` 3 · `sr3e-sota-drugs` 2), plus the
default-book gear branch's `sr3e-sr2-drugs` / `sr3e-sr3-drugs` and M&M's merged listings. The actor
sheet lists drugs; **nothing rolls or applies anything.**

**What the books define — audit first, quoting each page:**
- **Effects** with game numbers, e.g. M&M: Kamikaze (+1 Quickness, +2 Strength, +1 Willpower, +1D6
  Initiative, p.119), Zen (+1 Willpower, −2 Reaction, p.122), Deepweed (+1 Willpower, p.123), Laés
  (a Body (6) Test against memory loss); SR3 core's toxins and compounds.
- **Onset (Speed), duration, and the crash** after it wears off.
- **Addiction and Tolerance** — the Addiction ratings (`2M`, `4M+3P`, `5M/5P` — Mental/Physical)
  and the tests they drive.
- **Toxin resistance** — already partly modelled: the `toxin` situational bonus (Body Control,
  Nephritic Screen, a dwarf's +2) on the attribute-roll dialog (TODO 98).

**Shape it would take** (a feature — a branch, the minor version): a "💊 Take" action on a drug item
that applies its effects as a timed boost (the Adrenal Pump's `augmentations` pattern: rolled
duration, counted down on the round hook, a crash card on expiry), a resistance/addiction roll card
in the healing helper's style, and the effects as data on the item rather than parsed from prose.
Effects offered and applied only on a click — nothing automatic, per the design ethos.

## 297. The Vehicle Designer as a shop — a wizard with cards, art and a mod shelf — **requested 2026-11-08**

The maintainer, on the slice-3 designer: *"its flexible and does everything i asked for but it isn't hitting the mark. Can we
make this more of a shopping workflow?"* — chassis picked from cards with simple art, then the power plant the same way,
only the design options that apply, the mods as "a visual shopping situation" with icons and what each does, the results
kept at the top. Branch `claude/vehicle-designer-shop` (follows #287).

**Ruled (the maintainer, 2026-11-08):**
- **Wizard, one step a screen** — Chassis → Power plant → Design options → Mods → Price, under a pinned result bar; any
  step's tab jumps back. A stored design (🛠 Design on a vehicle) reopens on step 5.
- **Simple drawn silhouettes** — original inline SVG per chassis type and plant (`scripts/data/designer-art.mjs`).
- **Hide what doesn't fit, with a "show all" switch** — for design options AND mods; the reason shows in amber when shown.
- **Our own one-liners** for every vehicle mod (`scripts/data/mod-catalog.mjs`), never book text; the card cites the page.
- **Mod shop:** icon shelf tabs (Engine, Control, Armour, Signature, Weapon mounts, Electronics, Crew & cabin, Special),
  cards, a search across shelves, and a cart with level and points per mod.
- **Chassis:** type chips (Vehicles / Drones), then cards with Body, Armor, Handling, CF, seats and Design Points.

**Calls made while building — for the maintainer to confirm:**
- **Flight Deck — ruled (the maintainer, 2026-11-08):** "Technically you can have a flight deck on a bike … its just really
  stupid but possible." It follows the book's limit (R3R p.119): aircraft of Body under half the vehicle's Body (ships: Hull
  × 10). It is hidden only when no aircraft chassis is that small (a Body 0 vehicle).
- **Living Amenities, Work Shop, Facility — ruled (the maintainer, 2026-11-08):** hidden by their CF, not by type: their
  smallest CF (168, 52, 200) is over the chassis' maximum + 2 (no bike holds more than ~17), and the card says so.
- Mod fit rules come from each entry's printed restriction (R3R pp.126-155): sidecars and bike gyros on bikes, suspension on
  wheeled ground vehicles, control surfaces on watercraft, nitrous on gasoline/diesel, Smart Armor at Body 4+, and so on.

## 311. Magic-circle and lodge tiles for summoning and other magical work — **requested 2026-11-19**

The maintainer's map project (`foundry-maps-shadowrun`, `module/generated-maps/maps/magic/`) has top-down tiles:
elemental, fire, meander and lodge-ring circles at 2–3 m in brass, chalk, ochre, stone and marble, each with a
**mundane** and an **astral** version (`macros/build-magic-placeables.js` places them). He uses them on maps as
mystic clues: where something was summoned, a ritual site.

Bring them into the system: when a conjurer summons (`SR3ESpiritSummoning`) or builds a hermetic circle or
medicine lodge, **offer** (never apply) to drop the matching tile at the conjurer's token, mundane or astral to
match what the viewer perceives. A tile left on the scene is the astral signature a later Assensing can find.
Open questions for the maintainer: ship the art in the system or depend on the maps module; which circle per
tradition and spirit type; whether the astral version follows the astral-signature fade.

## 312. Insect spirits — what the first cut leaves out (MitS p.127-137) — **requested 2026-11-19, provisional**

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

### 🖥 Matrix

## 120. A Matrix Defragged adapter for HoloSuite Hacking (fork) — **requested 2026-09-13**

**Request (maintainer):** work on a possible fork of
[Thuurvdv/HoloSuite](https://github.com/Thuurvdv/HoloSuite) — specifically `holosuite-hacking` —
to work with Matrix Defragged.

**What it is** (read 2026-09-13): a Foundry module in a multi-module repo, `holosuite-hacking`
v1.2.0, Foundry **12–14 verified**, requires `holosuite-core`, built with Vite (`src/` →
`dist/main.js`). The GM launches a hacking challenge; the player accepts, rolls a skill check, then
plays a timed puzzle whose difficulty scales with the roll. Native roll integration for D&D 5e, PF2e,
SF2e, CoC7 and Cyberpunk RED; any other system falls back to custom dice or chat rolling. A public
API — `configureHack()` / `runConfiguredHack()` — stores portable skill identifiers.

**License:** `holosuite-hacking` is **GPL-3.0** — a fork may be published, and must stay GPL-3.0
with modification notices. ⚠ The repo is **three-tier**: some modules are LGPL-3.0, some **PolyForm
Noncommercial** (no redistribution); check `holosuite-core`'s own license before forking it too.

**Shape to decide first:** (a) a fork adding a *Matrix Defragged* adapter next to the five native
ones, or (b) no fork — a small bridge in this system that calls its public API. (b) avoids carrying
a GPL fork and survives upstream updates; (a) is needed only if the adapter contract cannot express
Defragged's rolls. Defragged-specific parts to map: the Hacking Pool, the Security Threshold (fail →
Overwatch +1 — `SR3EHostSheet`'s track), System Rating as TN, and node prompts as the challenge.
Depends on [#119](TODO-DONE.md#119) for which rules are right.

**Maintainer rulings, 2026-11-22** (on `audit/hacking-module-assessment.md`):
1. **Built-in only** — no fork and no HoloSuite wrapper. A turn-based host run in the system (one Matrix
   action per Initiative pass, on the two-corner cards and the ⏳ open-steps panel), after [#128](#128).
2. Minigame results, if one is ever used: **cosmetic only** — the GM clicks the real result.
3. **Defragged first**; Orthodox keeps today's flow until its own pass.
4. **No dependency** on `holosuite-core`, not even an optional one.

**Design, grilled with the maintainer 2026-11-24** (branch `claude/defragged-host-run-f1c54a`):
- **Run mode** — a `hostRun` flag on the current Combat (hostId), started/ended by the GM from the host sheet
  (▶ Start host run / ■ End run). On each Matrix icon's turn (a decker logged on to that host, **any** user mode;
  a deployed IC) a run card opens. The GM still advances; a second or out-of-turn action warns ⚠, never refuses.
- **Decker actions:** node prompts + Hacking (Threshold → Overwatch), cybercombat, **Move** to an adjacent node
  (Complex, no test — MDF gives none, p.8; ⚠ when unmarked, Access Node p.16), **Log On / Log Off** as the book's
  tests (Logon to System, Computer vs System Rating, p.15/17; Terminate Session, Computer vs 4, or Willpower vs 10 if
  Link-Locked, p.17) — success offers Enter/Leave, a failed log off offers Dumpshock (p.27).
- **IC actions:** ⚔ Attack (two-corner cybercombat), each listed ability posted for the GM, Move.
- Hacking Pool shown on the card; refresh unchanged. Overwatch and Sheaf activation become ⏳ GM steps.
- TODO 128's remainder closes here: the triggered-IC offset on the Sheaf card, stocking summary on the host sheet.
- Defragged only; Orthodox unchanged.

**Scope added 2026-11-24 (maintainer, via the coordinator)** — same branch, each item in its own commits citing its number,
built in this order: **TODO 275** (close — merged in `f12ae543`), **TODO 292** (every MDF IC's damage and notes, one IC at a
time with the maintainer), the **host run** with TODO 128's remainder **including the Orthodox Black IC type**, then
**TODO 307** phase 1 (Defragged host map). **TODO 231** (rigger drones from a deck) also goes in 0.10.0, in its own session
and branch. TODO 268 stays out.

<a id="121"></a>

## 128. Overwatch's crash trigger, Suppression, and the Security Sheaf's Trigger Steps

Raised 2026-09-16 as the remainder of [#119](TODO-DONE.md#119), all three from *The Matrix Defragged v2*.

**1. Overwatch has two triggers; we implement one** (MDF p.22):

> "Overwatch is tracked on the Security Sheaf of the grid or host system in which a decker prompts an
> action leading to any of the following conditions: **Failing a test using the Hacking skill** ·
> **Crashing an icon without Suppressing it**."

`SR3EActor._incrementOverwatch` is called from the two failed-test paths and nowhere else, so crashing
an icon in cybercombat is currently free.

**2. The Suppression utility is the way out of it** (MDF p.26):

> "Deckers who crash an icon while running Suppression in an active utility slot, may degrade 1 point
> of the utility's rating, to avoid accruing Overwatch when their actions result in the crash of an
> enemy icon."

It is in the book's program list and in the MDF program pack; no code reads it. Note the cost — the
utility **degrades by a point**, so this is a choice, not a free pass.

**3. The Security Sheaf is more than a 10-box track** (MDF p.22-23): ten **Trigger Steps**, each able
to hold IC that the host deploys when Overwatch reaches it — *"Triggered IC activate (rolling into
initiative) at the top of the next Combat Phase (-10 from an IC's Initiative for each phase that has
already transpired)"*. The book prints a worked sheaf (System Sweep, Authenticator-(4), Alert,
Barrier-(6) + Tracker-(4), Killer-(6), Data Worm-(6), Convergence). The host sheet has the track and
the Convergence box, and nothing to stock.

⚠ **Stocking is bounded by memory** — *"so long as the total Mp size of the assigned resources are
less than the host's available Memory (generally System Rating x500Mp)"*, and Gray/Black IC need the
Mainframe Support module. Any implementation should report that, not enforce it.

> **Progress (2026-11-07, branch `claude/hacking-module-assessment-628159`):** parts 1 and 2 are built — the IC
> wound card offers a GM-only **💥 crashed** button; its dialog names the host and decker and applies +1 Overwatch,
> or degrades Suppression by 1 instead (`scripts/data/overwatch-crash.mjs`). Part 3: the sheaf's stocking, activation and combatants already existed (host sheet, `sheaf-activate-btn`); the
> prompt now also reports the −10-per-elapsed-phase Initiative offset and the Memory / Gray-Black limits
> (`scripts/data/sheaf-rules.mjs`, MDF p.23-24). Still open: applying the offset to the combatant's initiative
> (waits on the maintainer's ruling), a tenth step row for Convergence, stocking summary on the host sheet.
> Decided with [the hacking-module assessment](audit/hacking-module-assessment.md): the Matrix turn flow is built natively.

> **IC Memory (2026-11-08):** the sheaf's Mp limit reads `memoryRequired` from IC, and the `sr3e-mdf-ic` agents carried 10–30 Mp
> (and five wrong gradings). The book's rule is **Rating² × Final Multiplier** (MDF p.33, pp.40-44); the pack and `matrix.md`
> are corrected, `tests/ic-memory.test.mjs` pins them, and migration 0.9.0 (`ic-book-fixes.mjs`) fixes IC and hosts already
> in worlds — table in [the audit](audit/matrix-defragged-audit.md). The Killer / Sparky / Ripper damage and notes are
> [#292](#292).
>
> **Matrix generator (2026-11-08, built, not yet run live):** the Actors-directory buttons and dialog are in. **Live check**
> (mcp-api, Defragged then Orthodox world): (1) click 🎲 Generate Host — the dialog shows rolled numbers; changing the rating
> moves the tier and IC count; Re-roll changes them; Cancel creates nothing. (2) Create — a host appears with the default
> map, the right tier colour, Memory = rating × 500, and stocked IC whose Mp sum is `memoryUsed`. (3) 🎲 Test Scenario — a
> host, IC in Trigger Steps 1…n, and a decker in VR-Hot listed in the host's Active Users with a Hacking Pool. (4) Orthodox
> world: the dialog shows code/difficulty/SV/subsystems; Create writes them; the scenario adds a Probe and a logged-in
> decker. (5) Delete the generated actors (flag `generated`). The active GM's tab must be reloaded first. **Open:** Orthodox
> IC proposals, and the 10-row sheaf with Convergence.
>
> **The three gaps (2026-11-19, branch `claude/matrix-gaps-0-9-0`):** built — Orthodox play hosts get IC and Trigger Steps
> (`orthodox-sheaf.mjs`, SR3 p.211-212; the maintainer chose the ramped rating, the alert ladder and rolling the steps); the Defragged
> sheaf has ten rows with Convergence as the tenth (`sheaf-steps.mjs`, MDF p.23-24, migration 0.9.0); a crash offers Dumpshock on both
> rulesets (`dump-shock.mjs`, MDF p.26-27), and Tortoise/AR users are now immune as the book says. 18 mutants (crash, sheaf, Dumpshock,
> Orthodox sheaf); live steps in TESTING.md §18. **Still open:** Black IC (the Orthodox IC sheet has no Black type), a stocking summary on
> the host sheet, and applying the sheaf's −10/phase offset automatically (the maintainer chose "offer on the card").

**Shape:** the crash trigger and Suppression are small and self-contained — do them first. The sheaf
is a host-sheet feature (a list of steps, each with IC and a rating) and is worth its own pass.

## 130. Store implant names plainly, with the rating only in the field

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

## 178. Ammunition: tip colour by ammo type, and magazine art by weapon class

**Wanted:** the bullet tip colour tells the type at a glance — regular, flechette, gel, APDS, explosive,
hollow point, EX, etc. (one colour key, listed in the item sheet or the guides). And a magazine/clip must
look like it belongs to its gun: pistol, SMG, rifle, shotgun, machine gun.
**Built, uncommitted (2026-09-26):** nine type colours (`AMMO_TYPE_COLOR`, 80 tinted variants) and clip art by size
(`CLIP_ROUND_BY_SIZE` — only where every gun taking that size is one kind; display only, NOT `gunClass`, which is a
rules field). Still open: **the live check** — after `packs:install` a Gel 16-Rnd Clip shows the blue pistol
magazine — and the tip-only colouring (today the whole glowing part changes).
**Note:** `ROUND_OF_CLASS` already picks a per-class magazine and loose-round icon (SR3 p.279) — check
after `packs:install` what is actually showing before drawing more; the type tint is new.

## 179. Armour: a drawn icon per garment — and armour mods look wrong

**Wanted:** icons for jacket, vest, pants, full suit, long coat, helmet, shield and so on, in the gear
style. The current armour art "looks bad".
**Reported, unverified:** *"I don't think we are handling armor mods correctly."* Nothing diagnosed yet —
walk armour with mods (Ballistic/Impact stacking, Concealability, mod slots, how a mod appears on the
sheet and in the item list) against the book and log what differs, each with its printed page.

## 180. Drugs: drawn icons in the same style

Same treatment as gear and medical — by kind (inhalant, injectable, pill, patch, chem…).

## 181. Firearms: one icon per weapon class

Holdout / light / medium / heavy / very heavy pistol, machine pistol, SMG, carbine, assault rifle, sport
rifle, sniper, shotgun, LMG/MMG/HMG, minigun, grenade launcher. Keyed by the weapon `category` code
(CLAUDE.md, *Weapon category codes*) so an icon reads at list size, where all firearms now share one image.
**Built, uncommitted (2026-09-26):** 19 silhouettes in `tools/build-item-icons.mjs` (`FIREARM_ICONS`), mapped by
`FIREARM_ICON_OF`. The maintainer judged the first pass "not happy, but it'll work for now" — redraw is still
open (weakest: medium/heavy MG box, light MG, laser rifle, sniper stock).
⚠ **Original drawings only.** The maintainer supplied Freepik/macrovector silhouette sheets as a look
reference (2026-09-26). Their free licence needs attribution and forbids including the image in "any online
or offline archive or database" — our repo is public and ships each icon as its own file — so they are a
guide to gun anatomy, never traced or committed. Mock-up drawn in the scratchpad; grips lean BACK (bottom
behind the top), the maintainer's correction to the first pass.

## 182. Melee, projectile, thrown and vehicle weapons: icons by weapon kind

Same as #181 for the other weapon types: edged, club, pole arm, whip, unarmed/cyber; bow, crossbow, sling;
throwing knife, grenade; vehicle weapons by mount and kind (gun, cannon, missile, launcher).

**Built, uncommitted (2026-09-26):** 21 original icons in `tools/build-item-icons.mjs` (`WEAPON_ICONS`), picked in
`item-icons.mjs`: melee by category (edged, club, pole arm, whip/flail, unarmed, cyber claws; "other" read by name —
chainsaw, pipe, staff…), projectiles (bow, crossbow, sling, throwing knife, shuriken, grenade, caltrops, net) and
vehicle weapons by `weaponType` (mounted gun, cannon, missile, launcher, laser, mechanical arm). 167 pack documents
re-pointed; the 0.6.2 pictures migration reaches owned copies with no new entry (it calls `restockImage`); the grenade
generator uses the grenade icon. Foundry step: TESTING.md §42.
Still open: **the live check** (§42, after `packs:install`), and **vehicle weapons "by mount"** — the data has no
mount field (`VehicleWeaponData` carries `weaponType` only), so today the icon follows the kind, not the mount.

## 183. Vehicles and drones: an icon that shows class, movement and seats

Wanted: a drone's icon follows its **movement type** (rotor, fixed-wing, tracked, wheeled, walker, boat…);
a vehicle's shows its **class** (bike, car, van, truck, helicopter, boat, VTOL…) and its **number of
seats**, readable from the icon. Supersedes the "portrait per vehicle" idea in [#104](#104) for the list
icon; #104 stays for full art. Seats and class already exist as data — derive the icon from them.

## 184. Adept powers: a meditating figure with an aura

Suggested: a Shadowplan-style monk meditating, radiating an aura. The current art "doesn't make sense".
Consider a tint or glyph per power group (physical, combat, perception, mental) so a list is scannable.

## 185. Bioware and cyberware: an icon that shows what the implant is

Keep the style, but show the thing: **muscle** → a cluster of muscle fibres; an **organ** → a stylised
organ (liver, kidney, lung, heart…); cyberware by location and function (eye, ear, arm, leg, skull,
datajack, spine…). Both types are "bland" today.

## 186. Spells: a mystic circle, colour-coded to what the spell does

Suggested: a mystic circle per spell, its colour by category (Combat, Detection, Health, Illusion,
Manipulation), with a glyph for the sub-kind if it reads. Uses `spell.category` and `type`.

## 187. Gear descriptions — paraphrased from the books

Gear items have thin or missing descriptions. The books are in the maintainer's library
(`Shadowrun 3rd Edition PDFs`, real text layer; `pdftotext -layout`). **Paraphrase, never copy** — the
text is copyrighted; write each in our own words, with the book code and printed page already on the item
(`system.bookPage`). Work in batches by pack/book; a generator (`tools/build-default-gear.mjs`) or a
patch tool goes through `packs-src` (CLAUDE.md, *Compendium packs*) and needs a migration only if owned
copies should be filled (fill blanks, never overwrite). Related: [#91](#91), [#92](#92), [#117](#117).

## 188. Rated equipment: rethink "each item × the number of ratings" — **for the next release**

Much equipment has a rating, and the system currently shows/costs each item × its rating. The maintainer
wants this rethought before the next release. Not diagnosed yet: settle first *what the book says*
(SR3 gear tables list Cost and Weight per Rating on some items, a flat figure on others — cite each), then
where the multiplication happens (`itemRating()`, the buy flow, encumbrance, the ledger) and where it is
shown. Design question for the maintainer before any code.

## 257. Top-down token art for every vehicle and drone — **requested 2026-10-24, branch `claude/inspiring-wright-vggxfj`**

The token half of [#104](#104): original, code-drawn art that can ship in the public packs (the private
table's map art is licensed and never can). **Built:** `tools/build-vehicle-art.mjs` draws 60 parameterised
archetypes (cars, vans, bikes, military, boats, ships, subs, hovercraft, airships, helicopters, planes,
drones — `ARCHETYPES`) as SVG, top-down, front facing **south**
(rotation 0), transparent, in centimetres so the viewBox is the footprint. Every actor of every
`sr3e-*-vehicles` and `sr3e-*-drones` pack — 263 in all — is mapped
by name in the reviewed `tools/data/vehicle-archetypes.json`; its paint is the archetype palette's pick by a
hash of the name (Lone Star and DocWagon have liveries). The tool writes `styles/textures/vehicles/<archetype>-<paint>.svg`
and sets `img`, `prototypeToken.texture.src` and `prototypeToken.width/height` (metres = 1 m squares) in
`packs-src`. Contact sheet: `audit/vehicle-art-contact-sheet.png` (`--sheet`). `tests/vehicle-art.test.mjs`
fails on an unmapped entry, a missing or drifted SVG, an orphan, or a token size off Foundry's ½ step.

- **Owned copies:** the **0.8.0 migration** gives owned VEHICLES the art (`scripts/data/vehicle-art.mjs`,
  reading the generated `scripts/data/vehicle-art-map.mjs`) — picture and prototype token while still stock,
  size only while still 1 × 1. Drones are not migrated (the maintainer, 2026-10-24: *"for vehicals yes"*).
  ⚠ `tests/migrations.test.mjs` fails ("0.8.0 is not newer than 0.7.0") until the 0.8.0 release bumps
  `system.json` — the same as the 0.7.0 migration did before its release.
- Misfiled entries ([#240](#240)) are mapped to what they ARE: "A" and "Lockheed" → `airliner`, the
  Lockheed C-260 → `transport` (all typed car); the N-C Bergen tractor and trailer → `truck` / `trailer`
  (typed fixedwing); the Vulkan Electronaut → `minisub` (typed ship).
- Ships are their real size (the Akihito carrier is 75 × 330 squares); big hulls get a coarser texture
  (4096 px cap) and a thicker outline.

**🧪 Test in Foundry** (Foundry restarted after `npm run packs:install`)
1. Drag a sedan, a bus, a sport bike, a tank and a rotor drone from the packs onto a 1 m grid scene: each
   token is its real size (sedan 2 × 5 squares, bus 2.5 × 12, rotor drone 1 × 1) and the art fills it.
2. At rotation 0 every token's nose (head lamps, gun, camera) points **down** the screen; rotating the
   token turns the art with it.
3. The actor sheet's portrait and the compendium list show the same art, with no broken-image icon on
   a Linux server (case-exact paths).
4. A crawler and a micro drone (½ × ½ m) are still legible at the scene's default zoom.
6. Migration: in a world stamped 0.7.0 holding a vehicle dragged in before this branch (old texture,
   1 × 1 token) and a drone, reload as GM after the 0.8.0 bump: the vehicle gets the drawn picture and
   its real token size; the drone keeps its old picture; a vehicle with a chosen picture is untouched.
5. A helicopter, a speedboat and the supercarrier: the carrier token loads (texture ≤ 4096 px) and
   reads at a zoomed-out view; rotor discs are see-through.

## 292. The Killer, Sparky and Ripper IC: damage and notes follow the old gradings

Found 2026-11-08 matching `sr3e-mdf-ic` against MDF pp.40-44 (see [#128](#128)). The grading and Mp are corrected; the
**damage and notes text were authored from the old gradings** and were left alone, because the damage model is the
maintainer's to settle:

- **Killer** — the pack says Black, "lethal biofeedback… physical damage in hot-sim VR", `6S`. The stat block (p.42) is **Gray**,
  Final Multiplier ×8, with Utilities `Armor-(Rating), Attack [(Rating)S Overload]` and no Biofeedback.
- **Sparky** — the pack says Gray, `6S Stun`. The stat block (p.44) is **Black**, ×26, with `Attack-[(Rating)L Overload],
  Attack:Killjoy-[(Rating)S Biofeedback], Lock-On-(Rating)`.
- **Ripper** — Black as the pack has it (p.43, ×6), but `6D` does not follow from `Attack-[(Rating)L Overload],
  Attack:Nosebleed-[(Rating)L Biofeedback]`.

Every IC's `damage` should be re-read from its own stat block the same way (the Overload / Biofeedback split and which
track each hits, MDF p.26), with the notes text rewritten to match. Take it to the maintainer one IC at a time, with the page.

## 307. A visual host map — Defragged first, then Orthodox — **requested 2026-11-19**

**Request (maintainer):** something like the Mage Tower HoloSuite hacking screen, so a hack is
*seen*, not only read off the host sheet and chat cards. **Defragged first, then Orthodox.**

**Not a minigame.** The HoloSuite assessment (`audit/hacking-module-assessment.md`, branch
`claude/hacking-module-assessment-628159`) found its timed puzzles decide outcomes by play. Here the
dice decide everything; the map **shows** state and **offers** the existing buttons — it never
resolves anything itself (design ethos: offer, never apply). Relates to [#120](#120).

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

**Later, separate item if wanted:** a node-by-node system map (Orthodox `currentMatrixNode` is a bare
field) is new rules work — a data model, migration and PDF check — not part of this.

**Tests:** the layout as a pure module under `scripts/data/` (host + IC + deckers → drawable model),
unit-tested and mutated; a source check that the window hooks re-render and never calls a roll; a
TESTING.md section per phase, checked live.

## 308. Side-firing fixed mounts: recoil onto Handling and a Crash Test — **found in the 0.9.0 rules check, 2026-11-19**

SR3 p.307: a fixed mount fires in a fixed arc; a **side-firing** fixed mount adds its recoil to the
vehicle's **Handling** and forces a **Crash Test**. Since 0.9.0 (TODO 234) a fixed mount halves recoil and an
external fixed mount takes 1 off Signature, but there is no side-firing concept: no arc on the mount, so
nothing adds recoil to Handling or offers the Crash Test. Ledger unit `rules/vehicles.md#67` (`diverges`).
Shape: an arc on the fixed mount (forward / back / side); firing a side mount posts the Handling penalty and
**offers** the Crash Test (offer, never apply). Pure rule in `scripts/data/`, unit test and mutant.
Related: vehicle-weapon recoil, [#282](#282).

### 🎨 Art & icons

Reported by the maintainer 2026-09-26, after `ee1035f8` (drawn icons for gear, ammunition, medical) and
`33647180` (Matrix). Gear icons were judged good; **the style to match is those** — Shadowplan-style,
drawn by `tools/build-item-icons.mjs`, picked by `scripts/data/item-icons.mjs`, applied to the packs by
`tools/apply-item-icons.mjs`, and to owned items by a migration (Foundry embeds items — every new icon
family needs its own migration entry, numbered by the release it ships in, plus `packs:install`).
Each family below also needs: the mapping in `item-icons.mjs`, a test that every named icon is drawn
(`tests/item-icons.test.mjs`), and a step in the Foundry checklist.
⚠ Today only gear, ammunition, medical, programs, decks and Matrix actors are drawn; **every other type
still shows one painted texture per type** (`TYPE_ART`) — that is why all firearms look alike. No
per-weapon-class art was ever drawn.

### 📦 Content gaps

## 9. Re-add the archived fan books and conversions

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

## 11. Restore the sr3e-macros pack (and the character importer's delivery)

> ⚠ **Checked 2026-09-14 — lower stakes than this entry says.** The pack only ever listed ONE macro
> (the Nullsheen importer, `populate-macros.js`), and the install's leftover `sr3e-macros` holds **0**
> documents (as do both `sr3e-odm-*`). The importer is **not** undelivered: the `ready` hook in
> `scripts/sr3e.js` creates it in the GM's macro library on first load, with the Chrome Threat
> Generator and two populate macros. Restoring the pack would only add a compendium copy.
> **Update (TODO 1):** `populate-macros.js` is deleted, and the two populate macros are no longer
> created. If a compendium copy is ever wanted, add `sr3e-macros` to `packs-src/` — not a macro.

**Never archived.** `f457d3c` dropped `medical`, `odm-cyberdecks`, `odm-programs` and
`macros` together because each **shipped empty**, waiting on a populate macro never run.
Verified: no Macro-type documents in `archive/non-sr3-content/`; the pack tree at
`f457d3c^` held only LevelDB scaffolding. Nothing to restore *from* — re-declare and
re-populate.

1. Declare `sr3e-macros` in `system.json` (type `Macro`, **no** book flag — system content
   like `sr3e-skills`). Fold under Reference.
2. **Full Foundry restart** — manifest changes are not hot-reloaded.
3. Run `scripts/macros/populate-macros.js`.

**This is a regression, not a tidy-up.** `populate-macros.js` registers exactly one macro —
*"Import Nullsheen 3e Character json"* → `import-sr3-character.js` — so the character
importer currently has **no delivery mechanism to users**, despite being one of only three
macros in the repo that still works. The macro body is fetched from the served system path
at run time, so nothing is duplicated into the pack.

**Related:** `sr3e-medical` was dropped in the same commit for the same reason — same
three-step fix. That makes `populate-medical.js` blocked-not-dead in §1, not deletable.
`sr3e-odm-*` are the third and fourth cases, already tracked.

**Open:** raised as "the macros from Mr. Johnson's Little Black Book", but no MJLBB-specific
macros were found. `sr3e-mr-johnsons-contacts` still ships and is unaffected.

## 19. Convert the SR3 GM Screen into a compendium — as data, not page images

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

---

## 83. Mr Johnson's Little Black Book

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

## 85. Review `devdrawdiy/sr3e` for functionality we lack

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
([#82](TODO-DONE.md#82)), an action economy ([#48](#48)), a karma/nuyen ledger ([#79](TODO-DONE.md#79)), character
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

## 86. The Little Black Book contacts' cyberware does nothing

**Found 2026-09-01, going through [#84](TODO-DONE.md#84) record by record.** Every implant a contact owns is
consolidated into **one item that is a name and an Essence cost**, with every bonus field at
zero. Corp Bodyguard's reads, in full:

```
"Cybereyes (Display Link, Flare Compensation, Low Light), Muscle Replacement 1,
 Reaction Enhancers 2, Wired Reflexes 2 w/Reflex Trigger"
 essenceCost=4.24  bonusQui=0  bonusStr=0  bonusRea=0  bonusInitDice=0
```

So she is missing **+1 Quickness, +1 Strength, +6 Reaction and +2D6 Initiative**. The generator's
header describes the workaround — cyberware *"consolidated onto a single item … sized so the
derived Essence matches the book's printed E column exactly"* — and it does hit 1.76. It just
leaves the character weaker than the book everywhere else.

### The engine is fine. This is content.

⚠ **Everything needed already works**, which is what makes this worth doing rather than
designing: `CyberwareData` carries `bonusBod/Qui/Str/Cha/Int/Wil/Rea/InitDice`,
`_prepareCharacter` applies them (`attr.value = base + cyberBonus + adeptBonus`), `bonusRea` and
`bonusInitDice` reach the Reaction derivation, and Essence already sums `essenceCost` across
installed items.

⚠ **Wired and Boosted Reflexes already ship CORRECTLY** in `sr3e-sr3-cyberware` — `Wired
Reflexes [1] rea=2 d6=1`, `[2] rea=4 d6=2`, `[3] rea=6 d6=3`, exactly SR3's +2 Reaction and +1D6
per level. Only the *generator's* `wired()` helper is wrong (see below).

### Four gaps, and the third needs a decision before anything starts

**1 — ~~Muscle Replacement and Reaction Enhancers are in no pack at all.~~ ✅ FALSE — they ship,
and correctly.** Corrected 2026-09-01 after the maintainer questioned the claim.

```
Muscle Replac. [1..4]    ess 1/2/3/4   qui +N  str +N    mods "+NQCK,+NSTR,"
Reaction Enhance [1..6]  ess 0.3 × N   rea +N            mods "+NRCT,"
```

Both are in `sr3e-sr3-cyberware` with every bonus field populated, matching SR3 exactly —
*"Add the rating of the muscle replacement to Strength and Quickness"* and *"each increases the
user's Reaction Attribute by 1"*.

⚠ **The search was wrong, not the pack.** It was anchored on the BOOK'S spelling —
`/^muscle replacement/i`, `/^reaction enhancer/i` — and the pack ABBREVIATES: `Muscle Replac.`
and `Reaction Enhance`. A prefix search on `muscle` or `reaction` finds both at once. Any future
"is this implant missing?" question should search a stem, never a full name.

⚠ **Everything Corp Bodyguard needs already exists**: `Eyes, Cyber Replacement` + `Eyes, Disp
Link` + `Eyes, Flare Comp` + `Eyes, Low-Light`, `Muscle Replac. [1]`, `Reaction Enhance [2]`,
`Wired Reflexes [2]`, `Reflex Trig`. Their standard Essence sums to the 5.3 that × .8 gives the
shipped 4.24 — so the conversion is assembly from existing parts, not authoring.

⚠ **`Muscle Augmentation` is a DIFFERENT implant** (M&M bioware, +Strength only) and is not a
substitute.

⚠ **Reaction Enhancers are the stated EXCEPTION to non-stacking.** Wired and Boosted Reflexes do
not combine with each other, and the adept's Improved Reflexes combines with neither
([#64](TODO-DONE.md#64)) — but the enhancer's own entry says outright that it stacks. Do not "fix" a
character who has both.

**2 — 🔴 `SR3E.quicknessNotForReaction` lists only move-by-wire.** Muscle Replacement carries
the identical carve-out in identical words — *"this change does not affect Reaction"* — so
without a second entry every user gains Reaction they are not entitled to. One line in
`config.js`; the [#4](TODO-DONE.md#4) machinery does the rest.

⚠ **This is now the ONLY live defect on this item**, and it is worse than it looked: the shipped
`Muscle Replac.` items really do grant `+N` Quickness, so the bug is reachable today by anyone
who drags one onto a character — it does not wait for the conversion.

**3 — ✅ GRADE MULTIPLIER IMPLEMENTED 2026-09-01.** `SR3EActor.gradedEssenceCost` applies the
M&M p.45 table before `installedEssenceCost` sums, so pack items can carry the book's own
STANDARD costs and `grade` does the work. Rounded up per item to 2dp; unknown grades cost full
Essence; bioware never reaches it. `tests/essence.test.mjs` + 2 mutants. **The remaining
blocker on this item is gap 4, the conversion itself.**

⚠ **KEEP `CyberwareData.grade`. Maintainer's instruction, 2026-09-01.** It is not dead weight
even while unread: a player looting a dead opponent's chrome needs to know whether it is
standard, alpha or beta — that changes what it is worth and what it costs in Essence to fit.
**So this wants a way to REPORT the grade, not just a multiplier**, and any future salvage flow
is its first real consumer.

⚠ **The book DOES state the grade** — on the `Cyberware:` line, in four different formats across
the 62: `Cyberware:` (31, standard), `Cyberware (all Alphaware):`, `Cyberware (All Alphaware):`,
`Cyberware [alphaware]:`, and `Cyberware (all betware):` — the last a typo for betaware. So the
data is there to parse; only 4 of 62 are non-standard.

⚠ **SR3 p.296:** *"reduce the Essence Cost of the cyberware by 20 percent (round up) and
multiply the Cost of the item by 2."* Core carries standard and alpha only; beta and delta are
M&M. The generator's author already applied it — Corp Bodyguard's stub is `4.24`, exactly
`5.3 × 0.8`.

 `_installedCyberwareCost` sums
`essenceCost` raw; there is no Alphaware/Betaware/Deltaware multiplier anywhere in `config.js`
or `SR3EActor`. Corp Bodyguard's implants
are *"all Alphaware"*, so splitting her stub into real items pulled from `sr3e-sr3-cyberware` —
which carry STANDARD costs — would land her Essence at 6 − 5.3 = 0.7 instead of the printed
1.76. Two ways, and the first is preferred:

  - **implement the multiplier** in the Essence derivation. ~5 lines, it is RAW, it makes
    `grade` mean something system-wide rather than only here, and pack items can then carry the
    book's own standard costs. It touches the Essence derivation, which is load-bearing and
    carefully documented ([#5](TODO-DONE.md#5)), but the change is additive and testable;
  - store pre-discounted `essenceCost` per item and leave grade as a label — no engine change,
    but the number on the item then disagrees with the book's printed cost for that implant,
    and salvage would have to un-discount it to say what the part is worth.

**4 — ✅ The conversion — FIRST PASS DONE 2026-09-03 (`tools/import-johnson-gear.mjs`).**

**37 stubs converted across 22 of the 62 contacts**, exact-name matches only. A Corporate
Security Guard's `Browning Max-Power` is now a `firearm` carrying `9M / SA / HPist` instead of an
inert `gear` stub with no damage code — **the GM can roll it**. `gear` fell 270 → 233; firearm
0 → 19, melee 0 → 9, armor 30 → 37, cyberdeck 0 → 2. Each converted item carries a real
`_stats.compendiumSource`, which is what "does their gear link back to the compendium" asked for.

⚠ **NOT blocked on [#12](TODO-DONE.md#12-write-a-committed-pack-rebuild-script-and-vendor-its-sources)**, as
was assumed. #12 blocks *creating new packs*; this patches embedded documents inside a pack that
already exists, exactly as the skills pass did.

⚠ **Exact matches only — the stem tier is deliberately absent**, for the `Club Drugs of
Choice` → `Club` and `Flash-pak` → `Flash` reasons above.

⚠ **Three target types are refused by design**, each for a different reason:
- **`skill`** — a live false match: the *Mercenary* carries a `gear` "Desert Wars" **and** a
  knowledge skill "Desert Wars 4". Converting would duplicate it.
- **`cyberware`/`bioware`** — Essence is permanent and the book prints it. Seven stub names match
  cyberware with an Essence cost (`Radio` 0.75, `Biomonitor` 0.3, `Datajack` 0.2), but the Taxi
  Driver's radio is on the book's **Gear** line, not its **Cyberware** line. Converting would
  charge Essence the printed figure excludes, contradicting [#84](TODO-DONE.md#84).
- **`spell`/`adeptpower`** — nothing on a gear line is either.

⚠ **Two faults were made on the first run and caught by diffing the two pack copies.** Both are
now guarded in the tool, and both are the kind nothing else would have surfaced:
1. **The index must read the REPO's packs even when writing the install's.** The install carries
   22 unshipped pre-split packs; indexing them converted `Switchblade` in one copy only, and
   stamped `compendiumSource` UUIDs naming `sr3e-firearms` — **dead links for every user but
   this machine**.
2. **Keep the CONTACT's name, not the pack's.** Taking the pack's name turned
   `Light Security Armor [helmeted 7/6, unhelmeted 6/4]` into plain `Light Security Armor`,
   colliding with the 7/6 entry already on that sheet — two identical names, helmeted
   indistinguishable from unhelmeted.

**173 gear stubs still unmatched**, in the four buckets below. Original analysis follows.

**4a — ✅ SECOND PASS DONE 2026-09-14 (on `feature/default-books-gear`, with TODO 91's packs).**
**13 more converted** — `gear`/`medical` are now allowed targets: Survival Kit ×2, Binoculars,
Jackstopper, Wrist Phone, Gunsmith Shop, BTL-modified Simdeck, low-light/thermo Goggles, and five
medkits. Rules added to the tool, each pinned by `tests/johnson-gear-import.test.mjs`:
- **SR2 packs are never targets** — the Little Black Book is an SR3 book.
- **The contact's own rating wins** (`Medkit [Rating 5]` → M&M's *Medkit Rating 5*, rating 5); a
  bracket's words count as part of the name.
- **One reviewed alias**: plain `Medkit` → *Basic Medkit* (the pack's name for SR3 p.304's medkit).
- **Rated variants without a rating are reported, not guessed.**
- The index reads through a copy (a `--check` had churned 582 pack files), and a converted item's
  `compendiumSource` makes a second run a no-op (gear → gear keeps the type).

**For the maintainer:**
1. ✅ **The three `Helmet`s — RESOLVED 2026-09-14** (the maintainer: "use the security helmet").
   `tools/relink-johnson-helmets.mjs` links them to the SR3 *Security Helmet* (p.284), **all three at
   2/1** — the maintainer's ruling. The Freedom Fighter prints 2/1 (p.46; the first pass had flattened
   it to 1/1); Highway Patrol and SWAT Team Member print 1/1 (p.62), but **no SR3 helmet is 1/1**
   (Security Helmet +1/+2, CC's Rapid Transit +0/+2 and Military +2/+3; every 1/1 helmet is SR2). ⚠ Actors a world already
   imported keep their old embedded copy — Foundry embeds, it does not link.
2. **Rated variants with no rating on the contact's line**: *Micro-transceiver* (Ork Nation Organizer,
   Earnest Muckraker) and *Micro-recorder* (Earnest Muckraker) — the SR3 packs ship ratings 1-10.
3. **160 distinct stubs still unmatched** — compound lists, categories (*Club Drugs of Choice*), and
   gear no pack carries (*Flash-pak*). These need a human reading each line, per the rules above.
4. The install's 13 new links point at TODO 91's packs, which reach the install with its
   `build-default-gear --install` step.

**4b — The remainder: REPLACE THE STUBS WITH REAL IMPORTS.**

⚠ **Nothing links, so there is no link to fix.** Checked 2026-09-01: of the **1,152 embedded
items** across the 62 contacts, **zero** carry `_stats.compendiumSource` or
`flags.core.sourceId`. Every one was fabricated inline by the generator's own `skill()` /
`gear()` / `cyberware()` helpers. A stub is not a mis-pointed reference to a pack entry — it is
a different shape entirely, so the job is **delete the stub, create from the pack entry**, not
re-point anything.

That is more work than relinking and a better outcome: an item created from a compendium entry
arrives carrying `compendiumSource`, its `bookPage` citation ([#87](TODO-DONE.md#87)), its
`cyberwareCategory`, `cost`, `availability`, `legalCode` — and, for cyberware, the bonus fields
that make it *do* something.

⚠ **THE PROBLEM IS WIDER THAN CYBERWARE.** The same is true of every embedded type:

| Type | Count | Linked | State |
|---|---:|---:|---|
| skill | 741 | 0 | **fine as-is** — skills are per-character ratings, not pack references |
| gear | 270 | 0 | generic `gear()` entries; no stats |
| spell | 67 | 0 | name + Force in the name; no drain, range or target |
| cyberware | 36 | 0 | one consolidated stub per contact, all bonuses 0 |
| armor | 30 | 0 | ballistic/impact only where the book bracketed them |
| adeptpower | 5 | 0 | inert, like every adept power was before [#59](TODO-DONE.md#59) |
| bioware | 3 | 0 | as cyberware |

⚠ **The generator says so itself**, and it was a reasonable call at the time: *"Most Gear-line
items (weapons, vehicles, electronics) are recorded as generic `gear()` entries rather than
statted firearm/melee/armor items, since the book doesn't give damage codes for them and
fabricating SR3 canon stats risked errors."* So a contact's **Ares Predator is a name with no
damage code** — it cannot be fired. Importing the real `sr3e-sr3-firearms` entry fixes that
without fabricating anything, because the stats come from the book's own gear tables rather
than from this book.

⚠ **The 741 skills must be LEFT ALONE.** A skill is a rating on that character, not a reference
to a shared object; they are correctly inline and correctly formed (checked: 0 malformed).
"Relink everything" would be wrong here.

### Shape of the work

1. Parse each stub's name — they are lists (*"Cybereyes (Display Link, Flare Compensation, Low
   Light), Muscle Replacement 1, Reaction Enhancers 2, Wired Reflexes 2 w/Reflex Trigger"*).
2. Match each part to a pack entry. ⚠ **Search a STEM, never a full name** — the packs
   abbreviate (`Muscle Replac.`, `Reaction Enhance`), which is [#87](TODO-DONE.md#87) and which already
   produced one false "these do not exist" finding.
3. Create the real items, delete the stub, and let the grade multiplier ([#86](#86) gap 3, now
   implemented) put Essence back where the book has it.
4. **Report, do not auto-apply** — same discipline as [#84](TODO-DONE.md#84). A name that matches nothing
   must be listed, not guessed at.

⚠ **Verify against the printed Essence.** Corp Bodyguard's parts sum to **5.3** standard, and
`5.3 × .8` alphaware is the **4.24** her stub already carries — so the total is a checkable
invariant per contact, not a leap of faith. Any contact whose parts do not reconcile has a
part that was matched wrong.

⚠ **Some stub names are malformed and cannot be parsed blindly.** At least one has unbalanced
brackets — *"Bone Lacing (Plastic), Cybereyes (Thermographic, Flare Compensation, Muscle
Replacement 2, Smartlink 2, Wired Reflexes 2)"* — where the closing bracket sits after
`Wired Reflexes 2` rather than after the eye mods, so a naive split on commas-outside-brackets
yields one item instead of five. These are the records the report must surface for a human.

⚠ **Still the largest piece of [#86](#86), and it is NOT "matching and importing".** That was
this entry's own claim and it was measured on 2026-09-01 against every shipped pack. It is wrong.

**411 non-skill embedded items, 319 distinct name+type pairs.** Indexing all 2,075 distinct item
names across the other 81 packs and matching by normalised name:

| | |
|---|---:|
| exact name match in a pack | **92** |
| stem match (one name is a prefix of the other) | 35 |
| **no match at all** | **192** |

So **60% of the stubs name nothing that ships**, and a mechanical pass would silently drop them.

⚠ **AND THE STEM MATCHES ARE DANGEROUS — a naive conversion is worse than doing nothing.**
Verified by hand:
- **`Club Drugs of Choice` → `Club` (`sr3e-sr3-melee`).** Club Hopper, p.43 — the book's gear
  line ends *"autograph book, club drugs of choice"*. It is **`Drugs, Type: Club`**, so the right
  answer is the `drug` item type; the stem match would hand the contact a bludgeon instead.
- **`Flash-pak` → the spell `Flash` (`sr3e-mits-spells`).** Corp Bodyguard, p.48. A flash-pak is
  ordinary SR3 core gear (p.288: four quartz-halogen micro-flashes, **+4 TN to anyone facing it**,
  +2 with flare compensation, and it negates poor-lighting modifiers at the cost of its own +2).
  The stem rule matched it to a spell purely because `flash pak` begins with `flash`.

⚠ **In BOTH cases the correct answer is "nothing in the packs fits", and the matcher returned a
confident wrong one by a different mechanism each time** — which is the argument against
automating the stem tier at all, not an argument for two more special cases.
- **`Pocket Secretary` → `Pocket Secretary (Basic)`, typed `cyberware`.** It appears on **15
  contacts**, the single most common stub, and a pocket secretary is a handheld. Whether that is
  a mis-typed pack entry or a genuine headware variant has to be read, not guessed.

⚠ **49 of the matches would CHANGE THE DOCUMENT TYPE**, which is the useful half: everything
in the generator is typed `gear`, so `Browning Max-Power` and `Ares Crusader` are gear rather than
`firearm`, `Stun Baton` rather than `melee`. **That is why a contact cannot fire a gun** — more
directly than the cyberware complaint this entry opens with.

⚠ **[#87](TODO-DONE.md#87) blocks part of this.** `Predator 2` matches nothing; the packs ship
`Ares Predator`, `Ares Predator II` and `Ares Predator III`. The abbreviation problem runs in both
directions and an exact-name pass cannot see through it.

⚠ **Some unmatched stubs name a CATEGORY, not an item**, and no amount of matching will fix
them. `Club Drugs of Choice` is the clearest: it says *what kind* of drug, for the GM to fill in.
Nothing suitable ships either — the four drug packs hold 48 entries, categorised Pharmaceutical
Compounds (26), Stimulants (9), Magical Compounds (7) and one each of Depressants, Hallucinogens
and Narcotics; **there are no Designer Drugs at all**. These convert to a correctly-**typed**
placeholder, which is still a real gain over a `gear` stub: a `drug` document reaches the drug
fields and the GM knows what to replace it with.

⚠ **A stub can also be real gear the system simply does not carry.** The flash-pak above is in
the core rulebook with a mechanical effect, and ships in **no** pack — the only Flash-pak entries
anywhere are two cybereye variants in `sr3e-ct-cyberware`, which are a different item. Authoring
these is a fourth bucket, separate from matching.

⚠ **Many unmatched stubs are LISTS, not items** — `Cybereyes (Opticam), Data Compactor 2,
Datajack, Headware Memory [300 Mp], Headware Radio` is one document holding five implants. These
have to be split before anything can match them.

**So the order of work is: [#87](TODO-DONE.md#87) first (names), then split the compound stubs, then the 49
type corrections, then match — with every stem match read by a human.** The 92 exact matches are
the only part safe to automate.

**The 192 unmatched split four ways**, and only the first is an import at all:

| Bucket | Fix |
|---|---|
| named item, wrong/abbreviated name | [#87](TODO-DONE.md#87), then match |
| compound list in one stub | split, then match |
| names a **category** (`Club Drugs of Choice`) | correct the **type**, leave as a GM placeholder |
| real gear the packs do not carry (`Flash-pak`) | author the pack entry |

### ✅ Also found here — `wired()` in the generator was wrong — **FIXED 2026-09-01**

```js
function wired(n)   { return { reactionBonus: n, diceBonus: n }; }
```

SR3 p.300: *"Each level adds **+2** to the user's Reaction and gives +1D6 Initiative die."* So
this delivered **half** the Reaction, under a comment claiming "real SR3 formulas".

**The book proves it on the one record that uses this.** Gunsmith (p.58) prints
`B4 Q4 S4 I4 W4 C3 E3`, **`R 4 (6)`** and **`INIT: 6 + 2D6`**. Unaugmented Reaction is
(4 + 4) / 2 = 4, so the printed augmented 6 is **+2**, and the second die is **+1**. Wired
Reflexes 1 exactly.

Fixed to `reactionBonus: n * 2`, and `patch-johnson-stats.mjs` now carries reflex bonuses into the
packs — **1 record changed, 61 already correct**, in both copies. `tools/lib/johnson-generator.mjs`
reads the `wired()` / `boosted()` **call** rather than a literal, since the numbers are computed by
those helpers and would otherwise have to be kept in step by hand.

⚠ `boosted(n)` returning `reactionBonus: 0` is **right** — Boosted Reflexes give initiative dice
and (at higher levels) some Reaction, and the shipped pack items carry the real numbers.

<a id="87"></a>

## 91. Core gear that ships nowhere — eight item types with zero documents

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

**Found by `audit/sr3-core-gear-audit.md` (2026-09-02),** which started from [#86](#86)'s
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

## 104. Art for the vehicles — **requested during the TODO 93 run, 2026-09-13**

**Request, not started.** The maintainer: *"we need some art for the different vehicles. something
generated matching the style from the books when available."*

Vehicle and drone actors currently carry no art of their own. Wanted: a portrait per vehicle,
generated, in keeping with the look of the sourcebooks' vehicle illustrations.

**To settle before starting:**
- **Which vehicles** — the `sr3`, `r3`, `sota`, `sota2`, `twl`, `tss`, `ssg`, `fra`, `sr2` vehicle and
  drone packs. Count them first (Actor packs — key `!actors!`, see CLAUDE.md), then decide whether
  every entry gets art or one image per chassis type.
- **Original art only.** "Matching the style" should mean the setting's look — era, silhouettes,
  palette — not copying or tracing the books' illustrations, which are FASA/Catalyst's.
- **Where the files live and what they cost the download** — they ship with the system, so check
  total size and format (WebP), and add the `img` paths through the pack tooling (Foundry closed,
  both pack copies — CLAUDE.md, *Compendium population*), which is blocked on TODO 12 for new
  content but not for editing an existing document's `img`.
- **Tokens — decided 2026-09-13: separate top-down tokens.** Each vehicle gets two images: a
  portrait (the actor `img`) and a **top-down** token (`prototypeToken.texture.src`), drawn to
  the vehicle's footprint so it reads on the grid. Vehicle footprints differ a lot (a bike vs a
  bus), so the token also needs a sensible grid width/height per chassis.

<a id="105"></a>

## 117. Every shipped document must carry a book and page — **requested 2026-09-13**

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

## 125. Evaluate shadowrun2e.com as a source for 2nd-edition gear — **requested 2026-09-15**

**Request (maintainer):** *"evaluate https://www.shadowrun2e.com/index.html for gear. incase we need
something from 2nd edition"*

**What 2nd edition gear the system has today:**
- **The default-on SR2 books** are `sr2` (core), `ct`, `ssc`, `st`, `fof` and `pna`. Their gear is
  generated from the vendored upstream `rawdata/SRCG-SR2-Gear.json` by `tools/build-default-gear.mjs`
  (TODO 91/92). The hand-restored SR2 packs come from the `sr2` archive bucket.
- **No SR2 book is in the PDF library**, so SR2 stats cannot be verified the way the SR3 ones are.
  SR2's Kamikaze (4P, `sr2.246`) came in through upstream, for example.

**Evaluate:**
1. **Coverage.** Which SR2 books and gear categories does the site hold that upstream's
   `SRCG-SR2-Gear.json` lacks, or has blank (Edge, Fix Factor, Speed, Vector — upstream's SR2 drugs
   carry only Addiction and Tolerance)?
2. **Reliability.** Does each entry cite a book and page? Spot-check it against any SR2 stats we can
   verify: SR3's conversions and the M&M rows that restate SR2 items.
3. **Use it as a reference, not a source to copy.** It is a fan site reproducing book data. Use it to
   find gaps and page numbers; ship only what can be attributed to a book and page, per TODO 117.
   Check its terms before scraping anything.
4. **The outcome:** a list of candidate additions per book, each with its page, for the maintainer to
   approve. Nothing is added to the packs without that approval.

### 🔧 Tooling & infrastructure

## 7. Expand test coverage for combat, initiative and pools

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

## 18. Structured gear data for weapon-accessory TN modifiers

> **Built 2026-09-15 on `feature/action-economy`** (0.6; not merged).
> - **Weapon side:** `smartgun` / `laserSight` on `FirearmData` (nullable; blank reads the text). The
>   shipped packs store them — `tools/fill-weapon-accessories.mjs`, 343 firearms: 59 smartguns, 56 laser
>   sights. One reader, `WeaponAccessories` (`scripts/data/weapon-accessories.mjs`), which reads the text
>   per item. The old `/laser/` guess ticked the Ballista's *Laser Designator* and the Sonic Beam Rifle's
>   battery note as laser sights (mutant `laser-read-over-whole-text`).
> - **Gyro (p.113, p.282):** a worn *Gyro Mount* gear item (not stored). Its rating (standard 5, deluxe 6)
>   comes off recoil first in the fire flow (`SR3EActor.gyroOnRecoil`). What is left offsets the Attacker
>   movement rows the GM ticks (`gyroOffset`). It also gives +1 impact and ballistic armour and +4 to the
>   wearer's melee TNs, and halves the Combat Pool (rounded down).
> - **RULED by the maintainer, 2026-09-15:**
>   - The books mix gyros up with recoil compensators. **Ordinary recoil compensation affects recoil
>     only. A gyro affects both, its full rating on each.**
>   - Cannon Companion p.34 words its Max-Gyro that way: *"provides 7 points of recoil compensation and
>     reduces movement modifiers by 7."*
>   - So recoil never uses up the movement offset, and difficult-terrain running alone is +6.
>   - The GM window's *Gyro N — off movement* is pre-filled with the full rating and stays editable.
>   - The shared-allowance reading it replaced is kept as a mutant (`gyro-shared-allowance`).
> - TESTING.md §40.
> - **Not modelled:**
>   - The actor side still reads item names (smartlink cyberware, smart goggles). That is the pair
>     condition, and the names are reliable.
>   - M&M's *Cyberarm Gyromount* (cyberware; its own rules).
>   - Vehicle gyro gear.

Four SR3 p.112 modifiers depend on gear the system **cannot currently detect** — verified 2026-08-05:

| Modifier | Mod | Why it can't be detected |
|---|---|---|
| Smartlink (with smartgun) | −2 | 'Smartgun Link' exists as cyberware in a populate macro, but nothing reads it |
| Smart goggles (with smartgun) | −1 | no vision-gear flag anywhere |
| Laser sight | −1 | **zero** references in `scripts/` |
| Gyro stabilization | *varies* | **zero** references in `scripts/` |

Root cause: `accessories` on a firearm is a free-text `StringField`
([ItemDataModels.js:119](scripts/data/ItemDataModels.js)) — there is nothing structured to query.
**Same underlying gap as [#8](TODO-DONE.md#8-ship-cyberwarebioware-with-their-bonuses-pre-filled)**: gear carries
descriptive text, not mechanical data. Worth doing these together.

**This is the follow-up to a deliberate shortcut, not a missing feature.** Socket Stage 3 ships these
as checkboxes the GM window **pre-ticks by guessing** — name-matching the actor's cyberware and
substring-matching the weapon's `accessories` string, always GM-overridable. That works and is
shipping; this task replaces the guess with real data, at which point the pre-tick becomes correct
rather than probable.

Two rules constraints any implementation has to respect (both from core p.112):

1. **Smartlink and smart goggles are PAIR conditions, not character properties.** Both read *"with a
   properly equipped smart-weapon"*. A character with smartlink cyberware firing an unmodified pistol
   gets **nothing** — a naive `actor.items.find(smartlink)` check will wrongly hand out −2. Needs a
   smartgun flag on the *weapon* as well as the vision/cyber side.
2. **Gyro stabilization is not a flat modifier, and it is not only about recoil.** It cannot be
   modelled as a number beside the others; it needs a control at fire time and has to interact with
   the existing recoil maths rather than sit next to it. Detail verified against the book
   2026-08-10 — see the sub-section below, which is bigger than this line implies.

### Gyro stabilization — the full picture *(core p.112 and p.280)*

**It cancels MOVEMENT, not just recoil.** Easy to remember as a recoil accessory and miss the other
half. p.112, under *Attacker Running*: *"Movement modifiers can be counteracted by gyro-stabilization
systems."* Those are exactly the rows now grouped under **Attacker** in the GM window
([#29](TODO-DONE.md#29)) — Attacker running **+4**, running difficult **+6**, walking **+1**, walking difficult
**+2**. So gyro has to reach the GM's TN window, not merely the fire dialog's recoil maths.

**Ratings are concrete:** standard **5**, deluxe **6** (p.280) — so `gyroRating` is a real number
with known defaults, not a guess.

⚠ **RAW ambiguity, do not resolve it silently.** The two passages disagree on wording:
- p.112 table: *"Reduces recoil **or** movement modifier"* → reads as a per-shot choice.
- p.280 gear entry: *"neutralizes recoil **and** movement modifiers up to its rating"* → reads as
  one rating-capped allowance covering both.

Whether the rating is a shared pool or applies in full to each is genuinely unclear. Surface it as a
GM-adjustable control rather than hard-coding either reading.

⚠ **The drawbacks are severe and are modelled nowhere.** Implementing only the upside would hand out
a large benefit for free. From p.280, all of it currently missing:
- **+4 to the wearer's target numbers in melee combat**
- **only half their Combat Pool dice** — interacts with every pool path this branch touched
- +1 impact **and** ballistic armour; **not concealable**
- 5 minutes to don; one Complex Action to quick-release; two Complex Actions to attach or remove
  the weapon

**It also bundles smart goggles.** *"Standard military systems also include smart goggles with a
protected cable connection"*, and mounted smartguns still feed through palm induction links — so
gyro detection and constraint 1 above are not independent.

Suggested shape: `smartgunLink` / `laserSight` (booleans) and `gyroRating` (number) on the firearm
model; a vision-gear flag reachable from the actor for goggles; keep `accessories` as the human-readable
description. Then delete the guessing in `SR3ECombatModifiers` and read the fields.

See [audit/socket-combat-plan.md](audit/socket-combat-plan.md) — "Maintainer decisions — 2026-08-05".

## 105. Tie vehicle passengers to the Rideable module — **requested during the TODO 93 run, 2026-09-13**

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

## 121. Check the code's rules against *sr3-guides* on every version bump — **requested 2026-09-14**

**Request (maintainer):** a repeatable task that makes sure our interpretation of the rules in code
matches the rules as explained in `guides/` (sr3-guides, moved into this repo by [#127](#127)) — and it is **part of every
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

## 127. Tagged releases, with the guides versioned beside them — **requested 2026-09-15, in 0.6**

**Request (maintainer):** move *sr3-guides* into this repo; each release updates the guides to match
how the system handles the rules; build a release zip; let people install a specific version.

**Built on `feature/release-pipeline`:**
- `guides/` — the whole sr3-guides repo, imported with its history (`git subtree add`). Its own
  CLAUDE.md, TODO.md and link checker came with it. Its Pages workflow was dropped: a workflow only
  runs from the repo root.
- `.github/workflows/release.yml`, on a `v*.*.*` tag: `tools/release.mjs` stages an **include list**
  (`system.json scripts styles lang packs LICENSE README.md`) with system.json stamped to the release
  — `download` pinned to the tag, `manifest` at `releases/latest` so updates are still offered — and
  refuses if the tag and `system.json`'s version disagree. A GitHub Release gets `system.json`,
  `system.zip` and `guides.zip`; the guides are built twice (`v0.6.0/`, frozen, and `latest/`) onto
  the **gh-pages** branch, indexed by `tools/guides-versions.mjs` (`versions/`, root → `latest/`).
- The committed system.json keeps naming a branch (`manifest:branch` is unchanged, now on the shared
  `tools/lib/manifest-urls.mjs`). `tests/release.test.mjs`.

**Still to do, at the 0.6 release (the maintainer's):**
1. Settings → Pages → Source: **Deploy from a branch**, `gh-pages`, `/ (root)` — after the first tag
   creates the branch (the setting cannot name a branch that does not exist yet; saving it publishes
   what is there).
2. Bump `system.json` to 0.6.0, merge, push, then `git tag v0.6.0` and `git push origin v0.6.0`.
3. Hand the players the new guides URL (`darkbushido.github.io/The2ndChumming3e/`); archive the old
   `sr3-guides` repo. No redirect (the maintainer).
4. Future guide edits happen in `guides/` here — the old repo takes no more commits.

<a id="123"></a>

## 293. Find text-layer misreads in the PDFs whose text layer is OCR — re-read formulas and figures from the page image — **requested 2026-11-08**

The maintainer found the R3R text layer badly garbled. On p.114 (PDF 116), Hull Factor = 100 × Hull² comes out as
"Hull rActOr … ( 100 x Hull!)". Watch for "!" in place of a superscript, letter swaps, and "Z" for 2.

Done so far (branch `claude/ocr-text-layers-6b2b32`):
- **Survey:** of the books with a text layer, only R3R scores BAD (the table is in local `SR-OCR/text-layer-survey.md`).
- **OCR:** R3R printed pp.100-210 at 300 dpi with Tesseract (local `SR-OCR/R3R/`).
- **Audit:** `audit/text-layer-check.md` lists every R3R design figure re-verified from the image. Hull Factor and Fin Drive
  rounding are fixed on `claude/vehicle-design-3` (TODO 287); everything else on pp.115-121 and the pp.194-205 tables matches.

Still open: R3R pages the code cites outside pp.100-210, and checking `vehicle-mods.mjs` / the `sr3e-r3-vehicle-mods` pack
against the images. The other books stay on `pdftotext` unless a check finds misreads there.

<a id="294"></a>

## 294. Little Black Book contacts' alphaware ships as Standard grade — *LBB pp.40-67* — **found 2026-11-08 (TODO 84)**

The Mercenary's book cyberware is all alphaware ("Cyberware (all Alphaware):"); the Corp Bodyguard's and SWAT Team
Member's books say alphaware too. The contacts pack ships them as Standard grade, so Essence and cost read wrong.
TODO 84 did not audit grade. Check each against the page, fix `packs-src` and the generator, and migrate copies in
worlds (exact old grade only).

<a id="295"></a>

## 295. `patch-johnson-stats.mjs --check` churns the checkout's LevelDB — **found 2026-11-08 (TODO 84)**

Even with `--check`, `tools/patch-johnson-stats.mjs` opens `packs/sr3e-mr-johnsons-contacts` directly, which rewrites its
log and MANIFEST. Read through `tools/lib/pack-copy.mjs` instead (the packs-and-migrations rule) and add it to
`tests/pack-churn.test.mjs`.

## 298. Web gear designer on GitHub Pages — weapons first, imports into Foundry

Agreed design (2026-11-11): [docs/web-designer-proposal.md](docs/web-designer-proposal.md). A stateless page at
`/designer/vX.Y.Z/` sharing the pure `scripts/data/` rule modules with the in-Foundry designer (TODO 297).
Public data is stats + book/page only (never SR-OCR). A design travels as a compressed link or JSON of pack ids +
choices; Foundry imports it through a paste dialog or a macro, recomputes, warns on any mismatch, and imports anyway.
v1 = weapons (mods, mounts, integral items, ammo); vehicles, then cyberware/decks, follow as their own items.

**Built (weapons v1):** `npm run designer:build` / `npm run designer:serve` (http://localhost:5178); 📥 Import design in the
Items directory and the "SR3E Import Gear Design" macro. Unit-tested (`tests/designer.test.mjs`, mutant `design-claims-trusted`).
**Vehicles (2026-11-12, on top of TODO 297's branch, merged in):** the page's Vehicle tab — chassis, power plant,
functional improvements, design options, R3R mods at their levels, class and mark-up — priced by the same `VehicleDesign`
the 🛠 Vehicle Designer runs. Importing one opens that designer filled in, on its summary; its Create makes the vehicle
(`sr3e.actor.create`). A hand-typed option figure in a link is ignored (mutant `vehicle-link-trusted`).
**The Foundry look (2026-11-12, the maintainer: "the multi step graphic design we used in foundry"):** the 🛠 Vehicle
Designer's markup and wiring moved to `scripts/data/vehicle-designer-view.mjs`, which the window AND the page render — the
same five steps. Weapons get a wizard in the same style (`weapon-designer-view.mjs`: gun-type chips, gun cards, accessory
shelves by mount, ammo, price). **Modify a book vehicle** ("Book stats + aftermarket mods"): the Vehicle tab's second mode
picks one of the packs' 263 vehicles and adds R3R mods at their printed price, levels, CF and Load — no Design Points; a
mod printed with no price is priced from that vehicle (`VehicleMods.price`, as on install), the stats shown with the mods
applied (`VehicleMods.effective`). `GearDesign.assembleBookVehicle`; `book-vehicle-view.mjs`; mutant
`book-vehicle-mod-unpriced`. Weapons have no "modify from the book" extra: SR3 prints no rules for designing a gun (the
maintainer: skip it).
🧪 **Still to check in a live Foundry (vehicles):** paste a vehicle link → the preview shows chassis, DP and price → Import
opens the designer at its summary with the same DP → Create, as a player, gives an owned vehicle with its mods.
🧪 **Still to check (book vehicle):** paste a "Modify a book vehicle" link → the preview names the vehicle, its mods and the
recomputed price → Import, as a player, copies the vehicle (owned, not a template) with the mods on it at the page's prices,
and the sheet's stats match the page's (Armor, Speed…).
🧪 **Still to check in a live Foundry (weapons):** paste a designer link → preview shows the weapon, its mods and warnings → Import
onto a character puts the gun (mods inside, ✎ opens them) and one ammo stockpile on the sheet; a GM's world-item import;
a player with no character sees the warning.

## 300. Weapon designer as a shop — chips, picture cards, misfits, per-model art (follow-up to TODO 298)

The maintainer, 2026-11-12 (grill, notes `weapon-designer-shop-grill.md`): the web weapon designer gets the Vehicle
Designer's (TODO 297) selection and art. Chips by skill group, firearms **and melee** (vehicle weapons stay with vehicles);
cards with a one-liner, key stats and page (`scripts/data/weapon-catalog.mjs`); mount shelves with drawn icons; accessories
that don't fit hidden behind a switch, dashed with an amber reason, still addable. Art: a picture per model from the
maintainer's ComfyUI (`tools/weapon-art-prompts.mjs` → `tools/key-art.py` → `styles/weapons/`, listed in
`scripts/data/weapon-art.mjs` `PICTURES`); until then the group's silhouette. An imported design's item uses its picture.
Tests: `tests/weapon-designer-shop.test.mjs`; live: TESTING.md §87.
- [ ] Run the ComfyUI batch and key it (the maintainer's GPU).

### 🧹 Housekeeping

## 6. Open upstream bugs and PRs for the pushed non-Shadowfork branches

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

## 286. Pack data no book in the library can verify — **surveyed 2026-10-27**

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

### 🗂 Unsorted

## 190. DocWagon and lifestyle expire — track the date and let a month go by — **requested 2026-09-27**

A DocWagon contract and a lifestyle are paid by the month (or year). Nothing records when either
runs out. Wanted: an expiry date on each, and a way to handle a month passing (show what is due,
offer the charge through the 📒 Ledger — offer, never apply). Check the book first for the payment
periods. This is a feature, so it goes on a branch.

## 196. Healing takes time — record the result, apply it when the time has passed — **requested 2026-09-27**

Today guided healing (`SR3EHealing`) can be done all at once: the
roll gives a healing time and the wound can be lowered straight away. Handy, but the GM needs a way
to say *"this is the result, and it lands when that much time has gone by"* — the heal is pending
until time passes. Pairs with [#190](#190) (a month going by). This is a feature, so it goes on a branch.

## 204. Chunky Salsa ignores the map — asks the GM to draw walls the scene already has — **reported in play, 2026-10-11**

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
Related: "chunky-salsa wall strength" in [#176](#176). The tool has walls but no barrier ratings.

## 209. Barrier Ratings on map walls, and blasts that open ½-metre holes — **requested 2026-10-11**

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
[#176](#176). This is a feature, so it goes on a branch.

**Shooting a barrier — added 2026-10-18 from the 0.7.0 rules check** (`rules/weapons.md#94`, `#95`, `#97`).
The weapon flow has no barrier target at all; the only barrier code is the GM's 🧱 Barrier Damage calculator
(`_openBarrierDamageCalculator`, `sr3e.js`) and the grenade wall button. When a gun can target a barrier, the
ammunition rules apply (SR3 p.116): **APDS** halves the Barrier Rating; **explosive / EX-explosive** make the
attack TN twice the Barrier Rating and the barrier takes damage as at half its rating; **flechette** doubles
the Barrier Rating.

## 212. GM undo for a Karma spend — **requested in play, 2026-10-11**

Observed: a GM has no way to undo a character spending Karma (raising a skill or attribute, etc.).
Today the GM fixes it by hand: put the Karma back and lower the stat on the sheet. Wanted: a GM ↺ on
a Karma spend in the 📒 Ledger ([#79](TODO-DONE.md#79)) that puts back the Karma **and** reverts what
it bought, recorded in the ledger as a reversal (not deleted). It should follow the action tracker's
↺ pattern (`SR3EActionLedger.openUndo`): list what will change, every row untickable. Not
investigated beyond confirming there's no undo today. This is a feature, so it goes on a branch.

## 216. Adding Karma Pool to a roll didn't add any dice — **reported in play, 2026-10-11**

Observed: ticking Karma Pool for a roll ("Use Karma Pool (N available)" in the roll options) rolled no
extra dice. RAW does allow it. SR3 p.246, *Buying Additional Dice*: *"A player may spend 1 point of
Karma to buy an additional die for use in a test, up to a maximum of however many skill, Attribute
or rating dice he is currently using (not including dice from other pools)"*, at an incremental cost
(1, then 2 more, then 3 more…). The other p.246 uses (re-roll failures, avoid a disaster,
buy successes) are separate. Not investigated yet. Reproduce first, note which roll it was, and check
what the checkbox is meant to do. This is a bug fix, so it goes on `main`.

## 217. Ploder's Karma Pool is 9 after only 34 Karma — **reported on prod, 2026-10-11**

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

## 219. Magic in the Shadows: the Good Karma uses — **requested 2026-10-11, from the Karma audit**

The audit of 2026-10-11 (branch `feature/karma-uses`, [#220](#220)) built the core book's Good Karma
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
`ledgerRevert` so the GM's ↺ ([#212](#212)) can undo them. Pure costs go in
`scripts/data/karma-uses.mjs` (`GoodKarma`). This is a feature, so it goes on a branch.

## 220. 🧪 Test in Foundry — everything on branch `feature/karma-uses`

The Karma audit, built 2026-10-11: [#216](#216) (Karma Pool on rolls), [#212](#212) (GM undo for a
Karma spend), and the core book's missing Good Karma uses. Unit tests and mutants cover the rules
(`tests/karma-uses.test.mjs`); these are the parts only a live client can show.

**Status 2026-10-11 — merged to `main`; walked by the agent in the test world (mcp-api) and by
`tests/e2e/karma.spec.mjs` (Player2 rolls, Player3 watches, a GM undoes) — 3/3 passed.**
✅ walked: 1, 2, 3 (attribute dialog; the firearm cap is source-tested only), 4 (re-roll ×2, buy, Done on
a plain roll and on a weapon roll → the dodge card), 5, 6 (greyed for another player, spent after a
reload), 7, 8, 9, 10, 11 (weapon focus), 13 (Power Point and focus undo). Found and fixed on the way:
a weapon focus was never offered (no rating → no Force; now asked), and the undo rows read
"system → {…}" (Foundry expands dotted keys in update options; now flattened).
**Still to walk:** a re-rolled 6 at TN 7+ going through 💥 and back; a held grenade drawing ONE marker;
the ⏳ panel row; a gear "Power Focus (Rating 2)"; the amber "over N"; undoing "Learned <new skill>".

**Before testing**
1. Reload every client (F5) — the two new character fields, `karmaPoolSpent` and `powerPointsBought`,
   saved after a reload in the test world.

**Karma Pool (SR3 p.246-248)**
1. Attributes tab: Karma Pool shows **left / size**. Typing in "left" spends; typing in "size" sets the size.
2. ↺ Reset All Pools does **not** touch Karma Pool. As GM, **🍀 Refresh** on the sheet gives back what was
   spent; **🍀 Refresh Karma Pools** (GM tools) does it for ticked PCs, nobody ticked to start.
3. Any roll dialog (attribute, skill, firearm, grenade): the 🍀 row shows. **Buy 2 extra dice**: the card
   rolls 2 more dice, the label says (+2 🍀), and 3 is spent. On a firearm with Combat Pool, the cap
   ignores the Combat Pool dice.
4. **Hold the roll for Karma**: the roll stops on a 🍀 card. **Re-roll** re-rolls only the failures
   (1 spent); a second re-roll costs 2. A re-rolled 6 at TN 7+ needs its 💥 first, then comes back to the
   🍀 card. **Buy successes** adds 🍀 dice and burns (the size drops). **✔ Done** then resolves as
   normal: a firearm attack goes on to its dodge; a grenade scatters and draws ONE blast marker.
5. A Rule of One roll held for Karma offers only **Avoid the disaster**, and then resolves as a failure.
6. The 🍀 buttons are greyed for everyone but the roller (and the GM); after one click the card's
   buttons are spent on every client and after a reload. The ⏳ panel lists a held roll until decided.
7. **Hooper-Nelson**: at TN 14, burning 4 rolls at TN 10; at TN 9, burning 3 warns and rolls at TN 8.
8. The 📒 Ledger shows "Pool spent" for spends and "Karma Pool" for burns.

**Good Karma (Spend Karma…)**
9. An adept sees **Power Point** (20). After buying, the Adept Powers header shows "(1 bought)" and the
   total rises.
10. A magician sees each spell: choose a Force and a limit; Karma = Force − limit; the spell's Force is set.
11. A gear "Power Focus (Rating 2)" offers **Bond** at 10; a melee weapon flagged Focus? offers
    "Force ? — asked next", and at Reach 2, Force 2 costs (3 + 2) × 2 = 10. A bonded focus is not offered again.
12. A specialisation over twice its base shows an amber "over N".
13. As GM, each purchase's ledger line has a **↺**. It lists the refund and every change, each
    untickable; undoing refunds as a new "↺ Undid: …" line, marks the old one "(undone)", and puts the
    stat back. Undo "Learned <new skill>": the skill item is removed. Players see no ↺.

## 256. Show which cyberware goes inside a cyberlimb — **requested 2026-10-23**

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

**Status 2026-10-27:** branch `feature/cyberlimb-mods-marked` was never started. [#276](#276)'s cyberlimb slice built what the
markings are for — a limb holds its built-ins (`system.installed`, ECU capacity, `scripts/data/cyber-capacity.mjs`) and shows
their built-in price **on the limb**, ×4 with Man & Machine off (`CyberCapacity.builtInCost`, the ruling above). **Still to
build:** all four markings (the rename, the folders, the description line, the 🦾 chip), the price in the purchase dialog, and
the migration (now 0.9.0 or later — 0.8.0 has shipped).

**Status 2026-11-07** (mods ruling Q22, [#276](#276)): the maintainer chose only the cheap parts — the 🦾 chip and the description
line are built (shown from the category, so no migration). **Dropped:** the rename and the folders. **Still open:** the built-in
price in the purchase dialog (now [#283](TODO-DONE.md#283)'s one dialog) and [#255](TODO-DONE.md#255)'s corrections onto owned copies.

## 259. Show where each weapon mod mounts — **requested 2026-10-23**

The maintainer, after [#256](#256): "we should also do something similar for weapon mods". Decided 2026-10-23
(`audit/weapon-mods-audit.md`): a **`mount` field** on gear (Top / Under / Barrel / Top-Under / Internal / none),
filled from the book's Mount column, **and** the same four markings as #256 — the book's variant names
(Gyro Mount, Standard / Deluxe; Max-Gyro; Imaging Scope, Magnification 1-3; Smartgun, external; Smartlink-2
Modification, External; the truncated "Extended Clip (", "Shock Pads (RC", "Stock (Rigid"), pack folders by
mount, a description line, a mount chip on the sheet. Add **Smartgun, internal** (SR3 p.282, +100% of the gun)
and **Smartlink-2 Modification, Internal** (M&M p.32, ×150%) at 0¥ with the rule in the text.
⚠ The builder derives a generated item's id from its name and book, so a rename changes the id; the 0.8.0
migration maps the old ids. Same branch as #256.

**Status 2026-10-27:** [#276](#276) reads a mod's mount from the description's "Mount:" line (`ItemMods.mountsOf`), warns on a
taken mount and shows mount · mod in the 🔧 chip's tooltip, so mounts work without the field. ⚠ `ItemMods.mountsOf` reads
`system.mount` first, but no gear model declares it (TypeDataModels drop it) — the field is still to add. **Still to build:** the
`mount` field and its fill, the variant names, the folders, the description line, a mount chip on the gear row, Smartgun,
internal and Smartlink-2 Modification, Internal (whose price is #276's open question).

**Status 2026-11-07** (mods ruling Q22, [#276](#276)): built — the `mount` field on `GearData`, the mount chip, the description line,
and the two internal smartgun items (priced per Q10). **Dropped:** the variant renames and the folders by mount. **Still open:**
filling `mount` into the packs from the book's column (today the description's "Mount:" line carries it, which `mountsOf` reads).

## 260. Unlinked NPC tokens share wounds and statuses through their sidebar actor — **reported in play, 2026-10-24**

Observed (the maintainer): "Mark prone should only do the token on the map. That explains why when I drag an actor
onto the map it has previous statuses applied." **Reproduced in `test-shadowrun`:** two unlinked tokens of one NPC;
assigning 3 wounds to Goon A through the card's path left the sidebar NPC, Goon A **and Goon B** at 3; Mark prone
made all three prone. Through Goon A's own token uuid, only Goon A changed.
**Cause:** card payloads carry `actorId`, and a synthetic token actor has the SAME id as its sidebar actor, so
`game.actors.get(actorId)` / `SR3EQuery.resolve(actorId)` reach the sidebar actor, whose data every unlinked token
inherits. Affects at least: Assign the wound (soak result), Mark prone (Knockdown, failed charge), Mark stunned
(shock), Knockdown's target; likely more (~60 `actorId:` payloads in SR3EActor.js). A bug fix, on `main`.

**Fixed in 216fe433 (2026-10-24), not yet walked live** (Foundry was down): `actorRef`/`actorFrom`
(`scripts/data/actor-ref.mjs`), 94 payload writers, every `game.actors.get` read, token-per-row target dialogs,
spell AoE dedupe, the auto-defeated hook. Tests `actor-ref` (ratchet), `targeting`; 2 mutants.
**Still to do before closing:** (1) the live check — two unlinked goons; ranged, melee, grenade and spell damage plus
Mark prone / Mark stunned land on one goon only; a PC is unchanged; (2) the maintainer's call on a one-off GM tool to
clear wounds and statuses that sidebar NPCs already collected this way (offered, not built).

## 262. Meet the contact — a name and a face for a Little Black Book archetype — **requested 2026-10-24**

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

## 267. Karma for NPCs, the Pool in Resources, undoing an award, the Hand of God — **requested 2026-10-25, from the Karma audit**

The Karma audit of 2026-10-25 (fixes on `main`, `4c9159b9`/`408de246`) found four things the maintainer then asked for;
built on branch `feature/karma-npc-hand-of-god`. Rules: `.claude/rules/karma-and-economy.md`.

- **NPCs have a Karma Pool** — SR3 p.248: *"NPCs use dice pools just like player characters… Karma Pool is the
  equalizer for many critters and NPCs"*. `NpcData.karmaPool`/`karmaPoolSpent` (initial 0, the GM sets it); no Good or
  Total Karma. **NPC tokens come in unlinked** (the maintainer chose this over per-token burn records): `npc` and the
  Little Black Book contacts, so a burned point stays on the token and the sheet stays the book's stat block.
  Refresh Karma Pools lists the scene's NPC tokens. ⚠ Actors created before keep their link.
- **Karma Pool in Bio → Resources** — read-only "left / size" beside Good and Total Karma, → Attributes link.
- **GM ↺ for an award** — Award Karma and Session Rewards record what they added on the Total Karma line; the ↺ takes
  those amounts back off the current values.
- **✋ Hand of God** (SR3 p.248, optional) — burn all Good Karma and the whole Pool, once ever; warned, never refused.

Tests: `tests/karma-npc-hog.test.mjs`. ⚠ **Two new persisted fields (`NpcData.karmaPool`/`karmaPoolSpent`,
`CharacterData.handOfGodUsed`) — FULL Foundry restart before the live check.**

**Status 2026-10-25 — walked by the agent in the test world after a full restart (mcp-api, active GM, branch code):
all five steps passed; actors, tokens, cards and the Troll Street Dealer restored afterwards.** Step 2 burned and spent
through `burnKarmaPool`/`spendKarmaPool` on token A (what the 🍀 card's buttons call) and checked that the card's
`actorFrom(actorRef(…))` resolves to token A; the warnings in step 5 were seen and cancelled, not burned through.
**Not walked:** step 3 from Player2's seat (the summary is read-only and unnamed for everyone, GM included).
Two cosmetic points from the walk, fixed after it and seen live: "→ Attributes" no longer wraps away from the Karma
Pool box (one inline-flex item), and the Hand of God ↺ says "undo the Hand of God" (`Ledger.undoKind`).

**Live checklist** (test world; restart Foundry first):
1. A new NPC: its prototype token has Link Actor Data **off**; Attributes shows Karma Pool 0 / 0 and a roll dialog has
   no 🍀 row. As GM type a size of 3 → the roll dialog offers 🍀. A Little Black Book contact dragged from the pack: its
   prototype is unlinked too, and its Pool is the book's.
2. Place two tokens of that NPC. On token A, roll with **Buy successes** (burn 1): token A's Pool is 2 / 2, token B and
   the sidebar sheet still 3 / 3. Spend 1 on token A, then 🍀 **Refresh Karma Pools** lists both tokens under
   "NPCs on this scene"; refresh A → 2 / 2 (the burn stays).
3. A character's Bio → Resources: "Karma Pool L / S" read-only (also as Player2), → Attributes switches tabs. An NPC
   shows it too, without Good/Total Karma.
4. Award Karma 25 to a non-human at Total 0: the 📒 Total Karma line has a ↺ (GM only). Spend some Good Karma, then ↺:
   the rows show Good Karma −24 (amber if it goes below 0), Total −25, Pool −1; confirm → a "↺ Undid award" line, the
   original marked (undone). Session Rewards with nuyen: the ↺ also takes the nuyen back (stops at 0).
5. ✋ Hand of God… on a player's character with Good Karma 12, Pool 7 (2 spent): the dialog says what burns, Cancel is the
   default; Burn → Good Karma 0, Pool 0 / 0, Total unchanged, a gold chat card, the button reads "(used)". A second use,
   a Pool of 0, or an NPC-owned character each show an amber ⚠ but still go through. The GM's ↺ on the Good Karma line
   puts back 12 and the Pool 7 with 2 spent, and clears "(used)".

## 268. Legwork — a GM tool for asking contacts and searching the Matrix — **requested 2026-10-25**

The maintainer, after a player asked how to resolve asking a Loyalty 1 / Connection 1 street-shaman contact about a
magical mystery (the player guide page `guides/street/contacts.md`, branch `fix/contacts-legwork-guide`): build SR3
legwork into the system. Rules *(SR3 p.253-256, checked against the PDF 2026-10-25)*: Etiquette (Street or
Corporate) vs TN 4 or the success table's, cumulative tiers, fee C × I × 50 ÷ successes, ear to the ground at +2 TN
reporting in 2D6 hours, a rushed meet +2 TN, Matrix searches with Etiquette (Matrix), no Hacking Pool, 2D6 hours,
ceil(Intelligence ÷ 2) at once, Level 2/3 contacts +1/+2 dice.

**Built (branch `feature/legwork`, with the guide page from `fix/contacts-legwork-guide`):**
- `scripts/data/legwork.mjs` — fee, TNs, level dice, searches, Etiquette dice and specialisation, revealed tiers,
  a table's TN. Pure. `tests/legwork.test.mjs`; 4 mutants.
- `scripts/SR3ELegwork.js` — 🔎 Legwork on the Rollable Tables tab (GM only): runner, contact, mode, specialisation,
  Level (the GM's pick — [#269](#269)), TN, rushed, success table, the contact's Charisma / Intelligence from its NPC
  or archetype. Rolls through `rollThen` → `FOLLOW_UPS.legwork`; the card (GM-only by default) shows the successes,
  every table row reached, the fee and the 2D6 hours.
- `sr3e-legwork-tables` — a RollTable pack (GM Only folder) with a template success table, rows 1 / 2 / 3+; the TN
  lives in its description. Built by `tools/build-legwork-tables.mjs`. ⚠ **Not yet `packs:install`ed** (Foundry
  must be closed, and the live install follows the main checkout).
- Guide: `guides/street/contacts.md`, *Legwork in The 2nd Chumming*.
- Live check: TESTING.md, *Legwork*.

## 269. Go over contacts — SR3's Level 1-3 against the system's Loyalty and Connection — **requested 2026-10-25**

Found building [#268](#268)'s Legwork tool. SR3 rates a contact by **Level** — 1 standard contact, 2 buddy, 3 friend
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

## 270. NPCs start with loaded guns and 3–6 reloads when ammunition is tracked — **requested in play, 2026-10-25**

The maintainer: *"if track ammo is on, NPCs should start with loaded weapons and 3-6 reloads"*. Mr. Johnson's
Little Black Book stat blocks carry guns (19 in 16 actors) and no ammunition, so with `trackAmmo` on every contact met
in play had an empty gun. Built on `feature/npc-loaded-guns`: `NpcAmmo.plan` (`scripts/data/npc-ammo.mjs`, pure,
`tests/npc-ammo.test.mjs`, three mutants) and a `createActor` hook in `sr3e.js` — on the creating client, once, when a
character/NPC becomes a world actor: each empty firearm loaded with regular rounds, plus 3–6 reloads stamped with the
gun's class. An actor already carrying ammunition, a grenade launcher and a gun with no magazine size are left alone.
Close when merged and checked live (TESTING.md, *NPC loaded guns*).
- Not covered: NPCs already in a world, and actors made while `trackAmmo` was off — a GM tool, if wanted, is a new item.

## 271. 🛒 Buy ammo from the gun — **requested 2026-10-25**

The maintainer: *"its difficult to buy the right ammo, there should be a way on the guns description to buy its
specific ammo"* — and the box bought that way stamped with the gun's class (*"yes stamp it"*). The SR3 ammunition pack
alone is 197 documents, one per clip size and type, so a search for a pistol's ammo drowned.

**Built (branch `feature/buy-ammo-from-gun`):**
- `scripts/data/ammo-shop.mjs` (pure): `AmmoShop.fits` — `reload()`'s own rule plus the magazine size for a clip, and
  `WEAPON_SPECIFIC` for the munitions the packs file as classless rounds; `stamp` (fill blanks); `describe`.
- 🛒 Buy ammo on the firearm / nocking-bow sheet → `SR3EPurchase.open(actor, null, { forWeapon })`: the list shows at
  once, typing narrows it; the class rides to 💴 on both the store and the contact path.
- `tests/ammo-shop.test.mjs`, mutants `ammo-shop-*`; live check TESTING.md §73.
- Not done: the packs still carry no class on the weapon-specific munitions — stating one per box would let
  `reload()` refuse them for the wrong gun too.

## 272. Metatype Shift — Meet the contact restates the stats for the chosen race — **requested 2026-10-25**

The book's metatype was an example but the stat block stayed the book's race. Rule (the maintainer, 2026-10-25):
subtract the book race's modifiers, add the new race's (Racial Modifications Table, SR3 p.56), cap at the racial
maximum (p.245), never below 1; Essence and skills unchanged; metavariants out of scope.

**Built (branch `claude/metatype-shift-c4c21d`):** `scripts/data/metatype-shift.mjs` (pure), applied by
`SR3EMeetContact` after the NPC is created; the amber line says what was adjusted. `tests/metatype-shift.test.mjs`.
Troll dermal armour, troll Reach and racial vision already follow `system.metatype`. **Not modelled:** a dwarf's
+2 Body against disease and toxins (p.56, TODO 98). Live check: TESTING.md §74.

## 273. Race-agnostic generic NPCs — **requested 2026-10-25**

An archetype marked *Generic* (Actor Directory → right-click → Make Generic NPC…, or
`game.sr3e.SR3EGenericNpc.create({ archetypeUuid })`) rolls a race from its mix (Seattle mix by default, or a custom
one, stored in `flags.The2ndChumming3e.genericNpc`) for every UNLINKED token created, shifts that token's actor
delta (TODO 272) and, with a portrait source active, picks a face of that race and the archetype's job. The sidebar
actor stays the template and a live actor (TODO 260).

**Built (same branch):** `scripts/data/generic-npc.mjs` (pure), `scripts/SR3EGenericNpc.js`, a synchronous
`preCreateToken` hook and a `ready` warm-up of the portrait index in `sr3e.js`. `tests/generic-npc.test.mjs`.
Live check: TESTING.md §74.

## 274. The core rulebook's sample characters as an Actor pack — **requested 2026-10-25**

The maintainer wants the SR3 core rulebook's runner archetypes as stat blocks, beside the Little Black Book's 62 contacts
([#83](#83)), for his GM macros that build NPCs from compendium archetypes. (Provisional number: the coordinator reserved
275; the branch uses the next free one so `tests/todo-archive.test.mjs` stays green — renumber at merge.)

**Built (branch `claude/core-archetypes-5e8e30`, Foundry not yet run):**
- Pack `sr3e-sr3-archetypes` — **16** characters, not 15: the book prints sixteen (*"sixteen pre-generated Sample
  Characters"*, SR3 p.64), the sixteenth being the **Weapons Specialist** (p.80). A book-gated Actor pack (`book: sr3`).
- Data `tools/data/core-archetypes.mjs`, builder `tools/build-core-archetypes.mjs` (generated — never hand-edit the
  pack source), suite `tests/core-archetypes.test.mjs`, Foundry steps in TESTING.md, *Core archetypes*.
- ⚠ **Attributes are the book's natural rating**; cyberware, adept powers and a troll's hide add the parenthesised
  figure themselves. Race is the book's own, never converted (SR3 p.56 is a rule on top).
- Gear and weapons come from the record sheets (pp.326-329); firearms are loaded, spare ammunition follows.

**Not representable / book inconsistencies — for the maintainer** (see the suite's `KNOWN`):
- Essence is entered as printed. 14 of 16 reproduce from the shipped cyberware costs exactly; **Street Samurai** (book
  .08 above ours) and **Drone Rigger** (.04) do not, and the book's own worked example (p.62) calls the Covert Ops
  Specialist's cybereyes mods "free" at .64 against a stated .5 threshold.
- **Street Samurai Strength 5 (7)** prints +2 for Strength Enhancement 3 in two cyberarms; the shipped item gives +3.
- Read/Write is a separate language skill per language (no system field); "(NA)" markers are dropped.
- Vehicles, drones and programs are listed as gear / notes, not linked actors or items.
- Pack gaps: no cyberears replacement item (made from the p.299 table row), no *Increase Reaction* spell (made blank).

## 275. The derived Hacking Pool follows the world's Matrix ruleset — **requested 2026-10-26**

Live check 2026-10-26: `system.derived.hackingPool` always used Defragged's INT + ⌊MPCP÷3⌋ (MDF p.11) for an equipped deck,
and SR3 core's ⌊(INT+MPCP)÷3⌋ (**SR3 p.207**) only through the `orthodoxDeck` fields — so the Combat Decker sample showed
**7** where the core book gives **4**. The maintainer's decision: follow the world's Matrix ruleset setting.
**Built on branch `claude/jolly-allen-bb4fcd`** (a feature; not yet merged): `scripts/data/hacking-pool.mjs`
(`HackingPool.core / forRuleset / mpcpFor / figure`); the actor derives one pool; `orthodoxHackingPool` is gone and every
consumer reads `availableHackingPool`; tests `hacking-pool`, 3 mutants; TESTING §76 and §75 corrected.

## 289. A rules digest and lookup — load the rules in fewer tokens — **requested 2026-11-07**

The maintainer: *"we may want to add a better read on the rules, something that takes fewer tokens for when
we build a new feature"*. Built on `feature/rules-digest`:

- **`.claude/rules-digest.md`** — generated by `tools/rules-digest.mjs --write` (`npm run rules:digest`): one
  line per section of every `.claude/rules/*.md` — heading, cited pages (book code, or `?` where the rules file
  names no book), the modules/tests it names; a 12-char hash per source file. Sections with no citation are
  marked *not audited*.
- **`npm run rules -- <topic>`** prints only the matching sections (rules files and `CLAUDE.md`, heading
  matches first, 6 max) with 📖 the PDF and page — SR3 core as PDF page = printed + 2; other books by printed
  page, offset marked unverified (never guessed).
- **`/rules` skill** (`.claude/skills/rules/SKILL.md`); one pointer line in `CLAUDE.md`.
- **No drift:** `tests/rules-digest.test.mjs` fails unless the committed digest equals a fresh build, so any
  edited rules file, heading or cited page fails until regenerated; it also caps the digest at 15% of the rules.
- Copies no rulebook text; reads only this repo's rules files; never `SR-OCR/`.

**Token estimate (≈4 chars/token).** Before: a feature touching `SR3EActor.js`/`sr3e.js` (which touch every
subsystem) meant `CLAUDE.md` 42 KB (~10.5k, always loaded) plus the rules files it reads — typically 3–5 files,
~45–75 KB (~11–19k), up to all 14 at 159 KB (~40k). After: the digest is ~12 KB (~3k) plus one lookup per
section touched (~0.3–1.5k each), i.e. ~4–6k instead of ~11–40k on top of `CLAUDE.md`: **roughly 3–8× fewer
rules tokens**. `CLAUDE.md` itself is unchanged (it is auto-loaded); slimming it is a separate decision.

Design settled by the maintainer 2026-11-07: generated digest + lookup, a one-line CLAUDE.md pointer, a `/rules` skill.
Round 2 (2026-11-07): drift is guarded by the test only (no hook); the `?` citations stay until a follow-up
names each book, checking every page against its PDF; slimming `CLAUDE.md` is its own TODO and branch, with the
maintainer approving the cuts. Both follow-ups take numbers from the coordinator.
Open: the 128 `?` citations (pages with no book code in the rules files) could be
given their book in the rules files themselves.

## 299. Token senses — low-light, thermographic, ultrasound, astral sight — **requested 2026-11-11**

Branch `claude/vision-modes-astral-29eb54`. Foundry v14 vision modes (how the map looks) and detection modes (which
tokens are seen) for the SR3 senses. Design settled with the maintainer in two grilling rounds (2026-11-11):
rules in `scripts/data/token-senses.mjs`, Foundry side `scripts/SR3ESenses.js`, tests `tests/token-senses.test.mjs`.

- **Sources**: metatype (SR3 p.56), cyberware/bioware (`detectVision`, replaced eyes lose racial vision, p.299), adept
  Improved Sense, and **worn** vision gear (👓 on the Gear tab — carried goggles give nothing). Default thermo > low-light
  > normal; the 👁 Token HUD dialog picks among what the character has.
- **Low-light**: dim → bright, colour kept, true darkness stays dark (p.112 Full Darkness +8/+8).
- **Thermographic**: ignores light; walls block, and so do walls flagged **Glass** in the wall config (house rule — the book is silent).
- **Ultrasound** (M&M p.20): ignores light and invisibility, walls block by their SOUND setting; **50 m house range** (no book gives one), editable.
- **Astral** (SR3 pp.172-173): grey, light-blind; auras glow; hover shows Awakened/mundane only. Perceiving keeps ordinary
  walls; projecting sees and moves through walls except **Ward** walls (wall config, Force = visual penalty, a reminder).
  Astral-only tokens (projecting, spirits marked `sr3e-astral`) are hidden from mundane sight. Dual-natured critters
  (GM tick in the 👁 dialog) always perceive. `astralMode` switches vision automatically and back.

### 🧪 Test in Foundry — needs a live client
- [ ] Elf token in a dim-lit room sees colour as if bright; in a room with no light at all sees nothing.
- [ ] Troll token sees a mundane NPC in darkness with an orange outline; a wall flagged Glass hides the NPC, an unflagged glass wall does not.
- [ ] Human with Eyes, Ultrasound sees an NPC marked Invisible within 50 m, through a curtain (sound off), not through a wall with sound set.
- [ ] Goggles on the Gear tab: 👓 on → the token gains the mode; off → it goes back.
- [ ] Mage set to Dual: map turns grey and light-blind, the mage still stops at walls, living tokens glow gold, a drone does not; hovering shows "Aura: Awakened/mundane".
- [ ] Mage set to Astral: sees past ordinary walls, stops at a wall with Ward Force > 0 (purple line), can drag the token through walls; Player2's mundane token cannot see the projecting mage, the GM can.
- [ ] Clearing astralMode puts the token back on its mundane mode.
- [ ] Dual-natured tick (GM) adds the Dual-Natured status and astral sight; unticking removes them.
- [ ] Wall config shows the SR3 senses fieldset; Glass and Ward Force save.
- [ ] Ultrasound token: a grey, colourless sonar view of walls and surfaces out to 50 m, fading with distance; sound walls bound it.
- [ ] Dual Natured stays in step three ways — the sheet button, the 👁 tick and the Token HUD status — and switching it off throws nothing.
- [ ] Tile Config → SR3 Astral → Magical aura: "Visible to all" glows only for an astral viewer; "Astral only" is hidden from Player2's mundane token, seen glowing by an astral viewer; the GM sees both glowing.

## 302. 🖨 Print a character sheet — **requested 2026-11-17**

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

Split from [#302](#302). Today the Nullsheen importer (`scripts/macros/import-sr3-character.js`) is
one-way and keeps no copy of the pasted JSON. Nullsheen publishes no schema, so an export means
inverting the importer's mappings and testing by round-tripping a real Nullsheen file through both.
Foundry-side state (wounds, ledger, edited items, mods) has no obvious home there — decide what is
carried before building. A feature, so it goes on a branch.

## 304. 👁 Perception Test button on the character sheet — **requested 2026-11-17**

Branch `todo-304-perception`. Under 🩹 Healing on the Attributes tab: Intelligence dice (plus Enhanced Perception,
SR3 p.169) against TN 4, the Perception Test Modifiers Table and the Visibility Table with the character's own eyes
pre-selected (SR3 p.231-232, p.111). Every number editable; the target number field is the GM's override. The result card
reads the Perception Success Table (p.232) and decides nothing. Rules `scripts/data/perception.mjs` (also `groupDice`,
p.231, for the planned GM "request a skill check" tool); dialog `scripts/SR3EPerception.js`; tests
`tests/perception.test.mjs`; Foundry checklist TESTING.md §87.

## 305. 🛡 Armour tab on the web gear designer — **requested 2026-11-19**

Branch `claude/designer-armor-tab-29af84`. Pick armour (four chips), a mods shop (CC modifications + SR3 p.284 helmet
options, one of each, levels in the cart), a price step; `GearDesign.assembleArmor` (armor-mods.mjs) prices it, and
📥 Import design puts it on a character (mods inside, not worn) or in the world. Tests: `tests/armor-designer.test.mjs`.
- [ ] Live check in Foundry (TESTING.md checklist 94) and a preview of the page.

## 306. 🛡 Per-model armour art, as the weapons, vehicles and drones have — **requested 2026-11-19**

The maintainer, 2026-11-19: "get better art for the armor like we did for weapons, vehicals and drones". The Armour tab
(TODO 305) shows one generic silhouette per garment kind (`icons/armor-jacket.svg`, vest, …). Follow TODO 300's
pipeline: a prompt list per armour model (`tools/weapon-art-prompts.mjs` is the pattern) → the maintainer's ComfyUI →
`tools/key-art.py` (no white halo) → `styles/armor/`, listed in a `PICTURES` map like `scripts/data/weapon-art.mjs`, with
`CREDITS.md`. Until a model has a picture, keep the kind's silhouette. An imported armour design's item takes its picture.
- [ ] Prompt list for every armour model in the shipped packs (reference photos where one exists).
- [ ] Run the ComfyUI batch and key it (the maintainer's GPU); the maintainer picks keepers.
- [ ] Wire `PICTURES` into the designer's armour cards and into armour import; source-level test.

## 309. Train first — an optional learning roll in Spend Karma (SR3 p.245, p.95) — **requested 2026-11-19**

Decided with the maintainer, 2026-11-19 (0.9.0 rules check, ledger units `rules/instruction.md#7`, `#9`):
**wanted, in 0.9.0, as an optional "Train first…" button** in the Spend Karma dialog — never a gate.
- SR3 p.245: training "can be made into a short and simple mechanic, such as requiring a Skill Test using the
  skill … The target number for such a test would be twice the Skill Rating" sought.
- SR3 p.95: an instructor needs the skill at 3+ and at least the rating sought; "Teaching requires an
  Instruction (4) Test. For every two successes … the student receives an additional die".

**Shadowrun Companion instructor fees folded in (maintainer, 2026-11-19):** a world setting `trainingRule`
chooses **Core** (default) or **Shadowrun Companion** (printed pp.48-50): training time = Karma × 7 (Active) /
× 15 (Knowledge, Language) days ÷ the successes of a test against new rating + 2; an instructor adds +1 success
per 2 Instruction successes (Charisma (8) without the skill); a lesson with no successes on either side fails
(a day's pay, +1.5 days); −1 TN for a new skill with an instructor; a virtual instructor makes no Instruction
Test. Fees from the Suggested Instructor Fees Table (p.50), editable, offered as a 💴 button that debits nuyen
after a confirm. Each mode follows its own book.

Built on `claude/awesome-chaum-3f5285` (core) and `claude/training-companion` (Companion): `scripts/data/training.mjs` (pure), `scripts/SR3ETraining.js`.
Rolls and reports; Karma is spent separately afterwards. Instructor shortfalls warn. Still to check live:
the button on a skill row; an instructor's bonus (core: dice, Companion: successes); the warning for an
under-rated teacher; with the Companion rule, the days and the 💴 Pay button debiting nuyen.

## 310. Virtual Instructor chips priced by the formula, not flat (SR3 p.296, p.95) — **requested 2026-11-19**

The 0.9.0 rules check (ledger unit `rules/instruction.md#24`, verdict *diverges*) found the two pack items
(`packs-src/sr3e-sr3-gear/virt-instr-gen.6eb8a46819080ba8.json` 600¥, `virt-instr-spec.5f5a3b1fe50cf0a7.json`
500¥, Availability `2/72hrs`) flat-priced. SR3 p.296 prices a Virtual Instructor Chip at **Mp × 100¥**,
Availability **ratings total/72 hrs**, Street Index 1; SR3 p.95: size = skill rating + Instruction rating on the
Program Size Table (p.223), multiplier 3; restricted skills double the Street Index and take Availability 10+.

Maintainer's decision, 2026-11-19: **a TODO, not a 0.9.0 fix.** Wanted: rated items priced by a pure module in
`scripts/data/` (program size → Mp → ¥ and Availability), the pack change, and a migration in the release it ships.

## 313. Knockdown "driven back" — a one-click move that does not turn the token (SR3 p.124) — **requested 2026-11-19**

A Knockdown Test with some successes but below the threshold says the target is "driven back about a metre",
but dragging the token to do it also turns it (Foundry and modules such as About Face face the move).
Built on `claude/pushback-move-384343`: the result card's **↩ Move <name> back 1 m** (owner or GM, one-shot, not an
Open-steps step) and a Token HUD **Step 1 m** open one dialog — direction (directly away from the attacker, or eight
compass points) and a distance in scene units — and write **x/y only**, never `rotation`
(`scripts/SR3ETokenNudge.js`, geometry in `scripts/data/token-nudge.mjs`, GM verb `sr3e.token.nudge`).
Still to check live: TESTING.md → *Knockdown push-back*. About Face has no standard suppress option; the update
carries `sr3eNudge: true` for any module that wants to skip it.

## 314. One Characters compendium — the example characters merged in, role folders — **requested 2026-11-19**

`sr3e-example-characters` (4 opposition NPCs) was folded into `sr3e-sr3-archetypes`, relabelled "Characters", with six
role folders (Street Fighters · Magic · Matrix & Tech · Riggers · Face & Legwork · Opposition (GM)). Ships in 0.9.1; a
0.9.1 migration re-points world actors' `_stats.compendiumSource`. Open: the Opposition NPCs now sit under the core book's
`book: sr3` gate (the old pack had none) — acceptable, but say so if a GM ever hides the core book; and
`rawdata`/audit ledgers still name the old pack (history, left as is).

## 315. Blood spirits — summon them (MitS p.133-134) — **requested 2026-11-20, provisional**

0.9.1 summons a **Blood Spirit** (`scripts/data/blood-spirits.mjs`, MitS p.134) by the ordinary Conjuring Test and Drain:
the p.134 stat line (Reaction through the override), powers and weakness, the red neon icon. Anyone may pick it; a
conjurer with no item or note naming *Sacrificing* gets a warning, never a refusal. The ritual hours, the sacrifice's death
and the Blood Spirit Table's Force caps, the Force x 100 m leash and the 1-Essence-a-day upkeep are stated on the dialog and
the ✅ card — nothing is applied. Live steps: TESTING.md, *Blood spirits*. Left out:

- **Great form** (an initiate or dragon sacrifice + invoking, MitS p.106-107, 134) — not offered.
- **No Force cap is checked** against the sacrifice — the dialog states the table; the GM rules. No victim picker.
- **Sacrificing is not a field** (metamagics are free text) — detected by an item name or the notes.
- **Essence upkeep and Essence Drain** are not tracked on the spirit; free blood spirits not modelled.

## 316. Guide page: sample characters from every SR3 book — **requested 2026-11-22**

A `guides/` page listing every archetype and sample character printed in the 3rd-edition books, by book. Maintainer's
choices (2026-11-22): **stat blocks transcribed, plus a one-line summary in our own words** — never the narrative text or
quotes; **every 3e book** in the library, scans included; built on `feature/sample-characters`. Each entry cites book and
printed page and is checked against the PDF, not against `sr3e-sr3-archetypes`.

## 317. 🛒 Buy gear — a smoother flow, beside Perception — **requested 2026-11-22 (game session), feature → 0.10.0**

Reported at the table: the flow is awkward. Wanted: the **🛒 Buy gear** button up beside the Perception button (not on
the Bio tab), and a flow where the **player never has to know whether the item is legal** — the system picks store vs
contact from the item's Legality Code (it already defaults that way, `SR3EPurchase`; the player still sees and has to
reason about the choice). Feature, so a branch — not in the 0.9.2 patch (the maintainer, 2026-11-23).

## 318. 📅 A GM-controlled in-game calendar — healing waits and gear delivery — **requested 2026-11-22 (game session), feature → 0.10.0**

Reported at the table: a healing card says the patient cannot roll for "2-20 days", and an order says "delivery in 24
hours" — nobody tracks when those come due. Wanted: a world date/time the GM advances, and every wait (⏳ recoveries,
📦 orders — `pendingWaits`, TODO 288, which today has "no world clock — the GM judges the time") stamped with its due
date, so the cards and 📦 Orders window say **how many days are left** before the next healing roll or the delivery.
Goes with [#190](#190) (DocWagon / lifestyle expiry needs the same clock). Feature, so a branch (the maintainer, 2026-11-23).

## 319. 🛒 Forged Credstick [4] asked ¥1,000 — the level's price was not taken — **reported 2026-11-22 (game session), bug, needs a live repro**

The card read *"Asking ¥1,000 (Forged Credstick [4] ¥1,000 × Street Index 1)"*; SR3 p.239 (Creating A Credstick Table)
prices Rating 4 at Rating × Rating × 1,000¥ = **¥16,000**. The level table already has it (`gear|Forged Credstick`,
1-13), and every dialog path read in code applies a level's row (search and drop through `GearSearch.atLevel`, the
Level dropdown's change handler) — a node simulation of search → Level 4 gives ¥16,000. So the stale price comes from
a click order not yet found. Next: reproduce in the test world (search, ➕ cart, level change in different orders) and
pin it with a Playwright step. Fixed alongside in 0.9.2: the card now says **half is paid up front** (SR3 p.239,
`Purchasing.advanceDue`). Also seen: the pack entry's Legality is "Legal" — a forgery; see [#317](#317).

## Open questions carried from the combat audit

`audit/combat-audit.md` — all five dimensions done, every defect fixed and merged. Three
things it explicitly did not resolve:

- Whether Full Defense is *complete* against the rules (`:311`) — "worth its own pass"
- `tempMagicLoss` — the one `endCombat` reset whose correct lifetime was never established (`:352`)
- Delayed actions and mid-round joins (`:371`) — no delay mechanism; an actor added mid-round
  gets no slot until the next round. Called a design question, not a rules defect.

### ✅ RESOLVED — the TN floor of 2 *is* enforced everywhere. No bug.

**Audited 2026-08-05: all 20 `_rollWave` call sites (the only function that rolls dice) and all 34
`rollPool` calls. Every roll path clamps.** The concern below was unfounded.

`rollPool` `SR3EActor.js:1826-1828` · cybercombat `:472-473` · melee `:3598-3599` · astral
`:5436-5437` · contested `:6157-6158` · drain `:4729` · spell resist `:5628` ·
soak `:3942/:1368/:1408` · hacking `:910` · node `:1028` · orthodox silent resolver `:6293` ·
`SR3EWard._resolveRoll:280` · `SR3EMIJI._resolveRoll:47` · dodge is a fixed TN 4.

Both open questions answered:

1. **Ranged path** — yes. `rollWeapon` returns through `actor.rollPool(...)` at five sites, and
   `rollPool` clamps unconditionally.
2. **TN reducers** — yes. Melee bakes reach, defaulting *and* called shot into a single clamp at
   `SR3EItem.js:249`. The VCR's `−2 × rating` is a dropdown feeding a field clamped on read.

**One real consequence, carried into socket Stage 3.** On card-based rolls the clamp is applied at
**read** time, so an input can hold a sub-2 value while the roll uses 2. Nothing displays that way
today (melee also clamps on write), but the GM TN window sums checkboxes into a live field and the
MVP set reaches −4 against a base of 4 — it would render "TN 0" and roll at 2. Recorded as a Stage 3
requirement in [audit/socket-combat-plan.md](audit/socket-combat-plan.md) → "The GM window MUST clamp
its DISPLAYED target number at 2".

<details><summary>Original question, as opened</summary>

**"No target number can ever be less than 2" is a CORE rule**, not a Quick Start simplification.
It appears twice in the core rulebook — once in the general mechanics section and again in the
ranged-combat modifiers text — plus a third "treat a result less than 2 as 2" in the
recoil/movement compensation rules.

The codebase clearly knows this: there are ~15 `Math.max(2, …)` clamps in `SR3EActor.js` (cybercombat
attack/defence TNs `:472-473`, hacking `:910`, node `:1028`, soak `:1368/:1408/:3942`, `rollPool`
`:1827-1828`, melee boxing `:3598-3599`, drain `:4009`, spell resist `:4542`). **But they are applied
per-site, not centrally.**

What I had not yet checked when we stopped:

1. Does the **ranged** attack path clamp? `rollWeapon` bakes range, recoil, called shot and the
   defaulting modifier into `tn` — no clamp observed at the point the TN is finalised.
2. Do the **TN reducers** clamp? Melee is `4 − reach`, the VCR is `−2 × rating` on driving tests,
   and aimed shot is `−1 per Simple Action`. Each can independently push below 2.

**Why it matters for socket Stage 3:** the GM window's checkboxes make stacking negatives trivial —
Target stationary −1, Aimed shot −1, Smartlink −2 is four points off, taking a base TN of 4 to **0**.
Whatever the answer, the GM window must clamp its computed TN at 2, and if the floor turns out to be
missing centrally it is a live rules bug independent of the socket work.

Resume by finishing the grep for TN-reducing sites and checking `rollWeapon`'s final `tn`.

</details>

## Other known drift

- CLAUDE.md "What is NOT yet implemented" (`:1016`) is stale: Full Defense is largely wired
  and now clears at the turn boundary (`30bab18`); vehicle sheets exist.
- `sr3e-odm-cyberdecks` / `sr3e-odm-programs` are undeclared and their directories are gone.
  Blocks all Orthodox Matrix work. Populate macros survive.
- Code TODOs: `SR3EICSheetOrthodox.js:70` (drag-drop host link),
  `SR3EHostSheetOrthodox.js` — notes enrichment and IC-assignment drag-drop, now at the top of
  the **surviving** `_onRender` (was `:83`, in the dead twin deleted by [#25](TODO-DONE.md#25)). ⚠ Add that
  work **above** the `if (!table) return;` guard, or it will not run on a host with no trigger
  table.
- The Matrix sourcebook (`mat`) is deliberately unregistered because nothing existed to carry
  it — but the generator has **112 `mat` gear entries**, so that condition is now met.
  Not yet a task.

## Parked for a longer discussion: ODM-* and MDF-*

Flagged 2026-08-04 as needing a proper design conversation, not a task yet. State as
established this session, so the discussion starts warm:

**Three distinct Matrix things — conflating them is the easy mistake.**

| | What | Source |
|---|---|---|
| `sr3` | Core rulebook Ch. 8 — "Orthodox" | `rawdata/ODM-*` |
| `mat` | The Matrix sourcebook | **unregistered**; 112 gear entries exist in the generator |
| `matrix-defragged` | Community ruleset | `rawdata/MDF-*` |

**Mutually exclusive at runtime** via the `matrixRuleset` world setting (`'defragged'`
default / `'orthodox'`), which needs a full restart. It swaps sheet classes —
`SR3EHostSheet`/`SR3EICSheet` vs `SR3EHostSheetOrthodox`/`SR3EICSheetOrthodox` — and changes
how the character sheet's Matrix tab renders. `SR3EAgentSheet` is MDF-only.

**Asymmetry is the thing to discuss:**

- **MDF ships and works.** 5 packs (`sr3e-mdf-{agents,cyberdecks,hosts,ic,programs}`), book
  code `matrix-defragged`, enabled by default.
- **ODM is unshippable.** `sr3e-odm-cyberdecks` / `sr3e-odm-programs` are undeclared and
  their directories are gone. Every Orthodox picker has nothing to read. Its populate macros
  survive and read **local `rawdata/`**, so they are self-contained and would work the moment
  the packs are re-declared — unlike the v2 macros, they need no network and no book routing.
- `rawdata/MDF-*` (5 files) have **0** references from `scripts/`; `ODM-Cyberdeck.json` and
  `ODM-Programs.json` have 1 each (their populate macros).

**Questions worth settling:** is Orthodox actually wanted, or is MDF the only supported path?
If wanted, does it become a book-flagged pack pair like everything else, or stay a
ruleset-switched special case? And does `mat` get registered now that content exists to carry
it (CLAUDE.md documents the decision not to, on the grounds nothing existed — that condition
no longer holds).

---

<a id="56"></a>

### 📌 Notes & parked

### 📌 Notes & parked

### 📌 Notes & parked
