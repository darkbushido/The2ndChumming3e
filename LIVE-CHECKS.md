# Live checks — the agent's own list

**These are the agent's to do, not the maintainer's** (their rule, 2026-12-28). What needs them is in [`TESTING.md`](TESTING.md), and nothing else goes there.
- If a check can be a test, write the test (`tests/e2e/*.spec.mjs`) and tick the box with the date and the spec.
- An open box is work still to do; *left:* says which part. A judgement of taste, the maintainer's own world, or a file only they have moves to `TESTING.md`.
- Section numbers (§) are permanent: code, specs and commits cite them. An older "TESTING §NN" means the section here.

Verify each feature by checking the **in → out** numbers against what the chat card shows.

## Automated coverage — read this before walking anything by hand

Two suites, and they cover different things. Neither replaces the other.

```bash
npm test          # 16 suites, ~380 assertions. No browser, no server, seconds.
npm run test:e2e  # 20 tests / 12 files, two real clients + a GM. Needs Foundry running.
npm run test:mutate  # proves the unit suites can FAIL. Seconds, no browser.
```

### `npm run test:mutate` — because a green suite proves nothing on its own

A passing test is only evidence if you know it would have gone red had the rule been wrong,
and twice in one session that did not hold here. Two ways a test quietly stops testing:

- **Vacuous arrangement** — the setup neutered the assertion. A decker with no cyberdeck has
  a `null` Hacking Pool, `?? 0` turns every field into 0, and every "charged correctly"
  assertion passes against zeros.
- **Non-discriminating fixture** — the old and new rules agree on the numbers chosen. Had the
  complementary-dice test used Flux 4 against skill 6, capped and uncapped both give 4.

`tests/mutants.mjs` holds **bugs this project actually shipped**. Each is reinstated in turn
and its suite must go **red**:

| Mutant | The bug it restores |
|---|---|
| `complementary-capped` | `min(Flux, skill)` — a cap in neither book |
| `recoil-fa-ignores-own-rounds` | full auto counting only prior rounds |
| `recoil-double-before-compensating` | doubling heavy recoil before compensation |
| `essence-high-water-mark` | `max(lost, installed)` — blocks a GM correction |
| `dodge-tie-goes-to-defender` | `>=` instead of `>` |
| `glitch-sr4-threshold` | `ones > pool/2` — SR4's rule, not SR3's |
| `stage-power-past-deadly` | melee staging applied outside melee |

⚠ **Read it the right way round: a suite FAILING is the pass condition.** Output says
"killed" and "SURVIVED", never "passed". A **survivor means the TEST is wrong**, not the code
— that rule is not actually covered.

**Add a mutant whenever you fix a rules bug.** It costs four lines and turns the fix into a
permanent tripwire.

⚠ It cannot cover the **e2e** specs — mutating live Foundry code is slow and awkward. There
the discipline stays manual: run a new spec against the OLD behaviour, confirm it fails, and
record the observed value in the comment ("Before the fix this read 5.8").

### ⚠ The e2e suite tests whatever Foundry is SERVING, not what you just wrote

Foundry serves from its own data directory. On this machine `scripts/`, `styles/` and `lang/`
under `%LOCALAPPDATA%\FoundryVTT\Data\systems\The2ndChumming3e` are **NTFS junctions** back to
this checkout, so a save is live in the next page load — no build, no copy step.

A junction is not in the repo and is easily lost: a system reinstall, a fresh clone, another
machine. When it is lost, **nothing announces it** — the suite just starts testing the data
directory's copy, and a full run passed against the previous session's code exactly once
before this note existed. `preflight()` in `tests/e2e/fixtures.mjs` now byte-compares the two
executable scripts before joining and refuses to run on a mismatch, printing the re-link
command. To recreate it by hand (no elevation needed):

```bash
cmd //c mklink //J "$LOCALAPPDATA\\FoundryVTT\\Data\\systems\\The2ndChumming3e\\scripts" "$PWD\\scripts"
```

**Do not junction the whole system directory.** `packs/` holds live LevelDB that Foundry
compacts and rewrites while running, and the install also carries 22 pre-split packs the repo
does not — pointing it at the committed copy would swap real compendium data.

**`npm test`** covers the rules: staging, Rule of One, dodge resolution, defaulting tiers,
corner TN, combat and melee modifiers, initiative, source books. If a section below restates
one of those, trust the suite over a manual walk — the manual "- passed" markers are what let
an SR4 glitch rule sit here wrongly for months.

**`npm run test:e2e`** covers what unit tests structurally cannot: behaviour that only exists
when two people are looking at the same card. §6 melee, §11 spellcasting's permission split,
§16 astral, §35 MIJI, plus contested, cybercombat and the three Orthodox Matrix cards — all
eight two-corner cards are now driven by two real clients. The bug that motivated it —
submitted values silently dropped, so resolution used whichever client happened to resolve —
was invisible to a green `npm test`, as were every one of the defects these specs then found:
an opponent's dice chosen by the initiator, a defender's Hacking Pool never charged, an
Orthodox decker offered no pool at all, and the GM spending a player's pool for them.

⚠ **A stale GM browser makes correct fixes look broken.** Foundry runs every authoritative
write on `game.users.activeGM`, so a tab left open from before your edit executes the OLD
code on everyone's behalf — the caller just sees a wrong number. The preflight now compares
that client's `sr3e.debug.loadedAt` against the files and refuses to run, naming whose tab to
reload. If a pool assertion fails for no reason you can see, this is why.

Note the janitor account is an *assistant* GM, which is **not** `activeGM` — so while the real
Gamemaster is logged in, the writes happen in their browser. Either reload that tab, or log
out and run:

```bash
FOUNDRY_JANITOR=Gamemaster npm run test:e2e
```

⚠ **Neither judges whether anything is USABLE.** Layout, legibility, whether a read-only
corner looks disabled, whether a dialog makes sense — those need a human, and the sections
below are still the checklist for them.

⚠ **`- passed` markers below are historical.** They record a build nobody can identify now.
Treat a section as verified only if it says AUTOMATED, or if you have just walked it.

### Agent-driven live checks — the Browser pane (no maintainer needed)

Added 2026-09-13, because this method was **lost once to a context compaction**: the next
session concluded it could not test in Foundry and asked the maintainer to do it. It can. Most
of the manual checklist below — and a branch's Foundry checklist (e.g. TODO 93) — can be walked
by the agent in the in-app **Browser pane** (`mcp__Claude_Browser__*`), driving `game.sr3e.*`
with `javascript_tool` exactly the way `tests/e2e/foundry.mjs` does.

| | |
|---|---|
| Server | `http://localhost:30000` — the maintainer's Foundry desktop app (v14) |
| World | **`test-shadowrun`** — the ONLY world on this machine, and a **test world, not a campaign** (New Runner, Troll Street Dealer, SWAT Team Member, Bruce Lee… are test actors). Changing it is fine in a development session; clean up afterwards. |
| Users | **Gamemaster** (the maintainer's seat — usually connected), **Player2**, **Player3**, **mcp-api** (Assistant GM, for automation). **All passwordless.** |

**1 — Is a world up?** Navigate the pane to `http://localhost:30000`. If it shows the setup screen:

```js
await fetch('/setup', { method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ action: 'launchWorld', world: 'test-shadowrun' }) }).then(r => r.text());
```

**2 — Join.** On `/join` (the form is built by JS — wait until `select[name="userid" i]` exists):

```js
const sel = document.querySelector('select[name="userid" i]');
sel.value = [...sel.options].find(o => o.textContent.trim() === 'mcp-api').value;
sel.dispatchEvent(new Event('change', { bubbles: true }));
[...document.querySelectorAll('button')].find(b => /join game/i.test(b.textContent)).click();
```

Then wait for `game.ready`. Navigating to `/join` again logs out (to switch user).
⚠ **One session per user** — the maintainer is usually on Gamemaster, so join as **mcp-api** (GM
rights) or **Player2/Player3** (a player's view). Never try to take a connected seat.
⚠ **Never type a password.** These accounts have none. If one ever gets a password, stop and ask.

**3 — Drive the API, read state from `game`.** The rules from `tests/e2e/foundry.mjs` apply:
drive `game.sr3e.*` rather than the WebGL canvas; **do not await a flow that opens a dialog**
(fire it, then find `.application.dialog` in the DOM, fill it and click its button); scope chat
selectors to `#chat` (every message renders twice); assert on `game.*` / `game.messages`; use a
`computer` screenshot only for visual questions (colour, layout, a blank dropdown). Delete the
chat messages and documents you created and restore fields you changed.

**4 — Stale code.** Scripts are junctioned (above), so F5 in the pane loads your edit — but
authoritative writes run on **`game.users.activeGM`**, usually the maintainer's tab. Compare its
`sr3e.debug.loadedAt` with the files' mtime; if it is older, GM-routed results are from old code.
Say so in the results rather than reporting a false failure.

**What still needs a human (or Playwright):** a **full Foundry restart** after a data-model
change (the agent cannot restart the desktop app); anything behind a password. Two clients at
once — a GM plus players, i.e. **simulated combat** — is the next section, and the agent runs it.

### Simulated combat — GM + two players, by the agent (Playwright)

⚠ **A slow or "hung" spec is usually the map.** The headless browser draws the canvas in software, over a second a frame with three
clients. A spec that reads no pixels should set `canvas.stage.renderable = false` on each page (and `true` in its teardown), as
`tests/e2e/magic-places.spec.mjs` does: one test went from over two minutes to ten seconds.

Added 2026-09-13 for the same reason as the section above: it had been done in several sessions
and the *how* was not written down anywhere a fresh session would look. **"Simulate a combat" =
run the e2e suite.** Each spec opens one real Chromium context per user and plays a full exchange
with each person deciding their own part:

| Client | Seat | Plays |
|---|---|---|
| `player2` | **Player2** | the attacker (owns the attacking PC) |
| `player3` | **Player3** | the defender (owns the target PC) |
| `janitor` | **mcp-api** (Assistant GM), or `FOUNDRY_JANITOR=Gamemaster` | the GM: TN window, resolve-now, cleanup |

**Before running — who may be connected.** Foundry refuses a second session for a connected user.
Check `Invoke-RestMethod http://localhost:30000/api/status` → `users` is the connected count.
- **The Browser pane must NOT be holding mcp-api** (or Player2/3). Close it or navigate it to `/join`
  first — the pane from the section above is the usual culprit.
- If the maintainer is on **Gamemaster**, their tab is `activeGM` and runs every authoritative
  write; the preflight refuses to start if that tab is older than the working tree ("reload
  Gamemaster's tab"). With **nobody** connected, the Playwright mcp-api client becomes activeGM
  on fresh code — the simplest case, and how the 2026-09-13 run was done.

```bash
npx playwright test                                   # every spec, ~18 tests, a few minutes
npx playwright test tests/e2e/ranged.spec.mjs         # one exchange
npx playwright test --headed tests/e2e/melee-two-corner.spec.mjs   # watch the three windows
# On Windows the canvas is drawn on the graphics card (about six times faster); set E2E_GPU=0 to turn that off.
```

From the agent: run it with `run_in_background`, redirecting output to a scratchpad file
(`$env:FORCE_COLOR='0'; npx playwright test *> ...\e2e-run.txt` in PowerShell), and read the
file when notified — the list reporter prints one line per test, and the error details only at
the END of the run (a run you stop early shows bare `x` lines). A failure leaves a trace
(`test-results/…/trace.zip`, open with `npx playwright show-trace`). A full run took **8.7 min**
for 18 tests on 2026-09-13, all passing.

⚠ **A test that fails in milliseconds failed in the fixture, not in play** — the three clients
never joined (a seat still held, Foundry not ready). Re-run that spec alone before touching code;
on 2026-09-13 five such failures all passed after a reboot.

**What one run plays out** (`tests/e2e/*.spec.mjs`):

| Spec | The combat |
|---|---|
| `ranged` | attacker fires → **GM sets the TN** in the modifier window → attacker rolls → **defender declares a dodge after seeing the hits** → soak; each pays their own Combat Pool |
| `melee-two-corner` | boxing card, each fighter submits their own corner, the last submission resolves |
| `astral-two-corner` | the same between two mages |
| `contested` | each side picks its own pool source; the GM can resolve with a side outstanding |
| `spellcasting` | caster and target each roll only their own half |
| `cybercombat`, `orthodox-matrix` | decker vs IC; both sides charged for the Hacking Pool they submit |
| `miji` | rigger vs rigger; an unmanned drone's corner falls to the GM |
| `player-sheet` | the sheet from **Player2's** seat: Species locked, Essence warning colours as the GM changes it, a Matrix skill priced as active in the karma dialog |
| `healing` | **Player2's** medic treats **Player3's** character: picked as patient, Dice/TN read-only to the player and the GM's saved numbers rolled, the time box on the result, and *Lower* pressed by the medic with the GM making the write (`sr3e.heal.apply`). ⚠ Needs a GM tab loaded after this change — see *stale GM*. **Passed 2026-09-13** (1.5 min). ⚠ The `foundryvtt` MCP connector can hold the mcp-api seat — if the janitor cannot join, check the join page for who is connected |
| `essence`, `migrations` | GM-only checks that ride the same harness |

**To simulate something the specs do not cover**, write a new spec rather than driving three
tabs by hand: copy `ranged.spec.mjs`, keep its `arrangeActor` / `createTestActor` setup and its
teardown, and use the helpers in `tests/e2e/foundry.mjs` — `fireAndForget` (never await a flow
that opens a dialog), `selectTarget` (the target dialog pre-selects the FIRST actor — always
pick by name), `answerDialog` / `answerDialogIfPresent`, `newestCardId` + `cardIn` (scope every
card by message id; stale cards exist), `clickNewestChatButton` (dispatch in-page, never
`locator.click()` on a card). Tests **mutate the world**: arrange, then put back
(`resetPools`, `deleteActors`, `sweepTestActors('__TEST')`).

⚠ The Browser pane (one user) and Playwright (three users) cannot both hold mcp-api — do the
pane checks first, release the seat, then run the suite, or the reverse.

**MCP servers** (`foundry-mcp` / `foundryvtt`, with the `foundry-mcp-bridge` module) have been
used to read world state. They are optional and often disconnected; their credentials live in the
MCP configuration (`~/.claude.json`), **never in this repository**.

**Record results** in the branch's Foundry checklist (TODO 93 on `fix/racial-mods`): tick each
step with the date and what was seen; log a new failure as its own TODO, observation only.

⚠ **Opening a LevelDB rewrites its log and MANIFEST files, even to read.** Foundry opens the
*install's* copy, not the checkout's; the churn in `packs/` came from our own tests and checks, which
now read a temporary copy (`tools/lib/pack-copy.mjs`, enforced by `tests/pack-churn.test.mjs`).
If `git status` ever shows pack files you did not mean to change, the content is almost certainly
identical — verify, then `git checkout -- packs && git clean -f packs`.

---

## 1. Dice / Rule of Six - passed

### Basic roll
**Setup:** Any attribute or skill roll.
- Roll **4 dice vs TN 4** → expect 0–4 successes; any die showing 4, 5, or 6 is a success. - Passed

### Explosion - passed
- Any die showing **6** → an explosion button appears.
- Click it → all dice roll again. If the running total ≥ TN it's a success, button disappears. - Passed 
- If running total < TN and the new roll is 6 again → button reappears, keep exploding. - Passed

### Rule of One - **RETEST REQUIRED**

⚠ **The two tests that used to live here asserted SR4's glitch rule and have been removed.**
They passed against behaviour that was wrong: a "glitch" on *more than half* the pool showing 1s,
and a "critical glitch" tier on top of it. SR3 has neither. Both were fixed in code (TODO 32), so
these cases must be re-run against the correct rule.

**The rule** (SR3 p.38): *"If ALL the dice rolled for a test come up 1s, it means that the
character has made a disastrous mistake."* One sweep, no second tier — a sweep is already an
automatic zero-success failure, so a "critical" tier could only relabel the same event. What
follows is GM adjudication: *"The gamemaster determines whatever tone is appropriate."*

- **In:** 4 ones out of 6 dice → **Out:** *no* Rule of One warning. Just a poor roll.
- **In:** 3 dice, all showing 1 → **Out:** Rule of One warning shown.
- **In:** 1 die showing 1 → **Out:** warning shown (a pool of one that comes up 1 is all of it).
- **In:** 5 dice, four 1s and one success → **Out:** no warning, and the success still counts.

⚠ The 4-of-6 case is the one that matters — it is what the old rule flagged, and at 3 dice the
half-pool threshold fires roughly **twenty times** more often than RAW. Covered by
`tests/rule-of-one.test.mjs`, but confirm the chat card agrees.
---
Reporting of 1s omitted with Physical dice mode - triggers nothing, GM convenience only, unnessesary work for the player to report in system

## 2. Wound Modifier - Passed

Each track (stun and physical) contributes its own modifier — both sum to give the total wound mod.

| Boxes filled (per track) | Wound level | Mod per track |
|---|---|---|
| 0 | — | 0 |
| 1–2 | Light | −1 |
| 3–5 | Moderate | −2 |
| 6–9 | Serious | −3 |
| 10 | Deadly | *unconscious* |
- Passed

**Effect:** wound mod is a TN penalty applied to all rolls, and reduces initiative base.
**Example:** 3 stun boxes → TN +2 on all rolls, initiative −2.

**Unconscious:** When either track reaches 10 boxes, the Wound Mod field displays `unconscious` instead of a number.

-Passed 

**adding/removing wounds updates overflow automatically. - passed

**Tests:**
- Fill **1 stun box** → wound mod reads **−1**.
- Fill **3 stun boxes** on a character with Combat Pool 5 → Combat Pool reads **3**.
- Fill **6 physical boxes** → wound mod from physical track is **−3**.
- Fill **10 stun boxes** → Wound Mod field reads `unconscious`.

- TN modifier passed
- Initiative modifier passed
---

## 3. Derived Pools - Passed

### Combat Pool - passed
Formula: `⌊(QUI + INT + WIL) / 2⌋ + modifier`

| QUI | INT | WIL | Expected Pool |
|---|---|---|---|
| 4 | 3 | 3 | 5 |
| 6 | 5 | 4 | 7 |
| 3 | 2 | 2 | 3 |


### Spell Pool (Awakened only) - passed
Formula: `⌊(INT + WIL + MAG) / 3⌋`

| INT | WIL | MAG | Expected Pool |
|---|---|---|---|
| 5 | 4 | 6 | 5 |
| 4 | 3 | 4 | 3 |

- Non-Awakened actors (MAG 0): field should be **hidden**.


### Astral Pool (Awakened only) - passed
Formula: `⌊(INT + CHA + WIL) / 2⌋`

| INT | CHA | WIL | Expected Pool |
|---|---|---|---|
| 6 | 4 | 5 | 7 |
| 4 | 3 | 3 | 5 |


### Hacking Pool - passed
Formula: `⌊(INT + MPCP) / 3⌋` where MPCP comes from the equipped cyberdeck. Hidden if no cyberdeck is equipped.

| INT | MPCP | Expected Pool |
|---|---|---|
| 6 | 6 | 4 |
| 5 | 8 | 4 |
| 4 | 0 | 1 |
---

## 4. Initiative - Passed

- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* **Tie order** (SR3 p.102): two combatants with the same score and the same Reaction, one of them augmented (lower natural Quickness/Intelligence) → the other acts first with no tie-break card; equal on both → the 1D6 card appears.

### Physical (default) - passed
Formula: `REA + woundMod` base + `initiativeDice d6` (wired reflexes add to REA and grant extra dice)
**In:** REA 4, no wounds, no cyber → **Out:** rolls `4 + 1d6`, result 5–10.

### Astral Projection - passed
Formula: `INT + 20` base + `1d6`
**In:** INT 5 → **Out:** rolls `25 + 1d6`, result 26–31.

### Matrix TRM / AR / VR-Cold - passed
Formula: `REA + woundMod` base + `1d6` (wired reflexes apply to REA; dice **forced to 1** regardless of cyber; Response does NOT apply)

**In:** REA 5 (includes wired reflex bonus), no wounds → base `5`, dice `1d6` → result 6–11.

### Matrix VR-Hot - passed
Formula: `(reaction.base + woundMod + Response×2)` base + `(1 + Response)d6` (wired reflexes **excluded** from base; Response replaces them)

**In:** base REA 4 (no cyber), Response 3 → base `4 + 6 = 10`, dice `4d6` → result 14–34.


### VCR (Vehicle — jumped-in rigger) - passed
Formula: `Rigger REA + VCR level + woundMod` base + `(1 + VCR)d6`

**In:** REA 5, VCR 2 → base `7`, dice `3d6` → result 10–25.

### RCD (Vehicle — remote control) - failed - passed
Formula, rigger **without** a VCR: `Rigger REA + woundMod` base + `1d6`

**In:** REA 5 → **Out:** `5 + 1d6`, result 6–11.

### RCD with a VCR — the captain's chair (SR3 p.154) - not yet tested
A rigger with a VCR keeps the VCR Initiative when running a drone in RCD: base REA 5, VCR 2 → base `9`,
`3d6`, and the card says "Captain's chair (RCD)". With that drone in RCD, its **vehicle weapon** attack
and its **Driving Test** roll the drone's **Pilot Rating**, with no Control Pool row, and the Driving
Test card is posted by the drone, not the rigger. Switch the drone to **VCR**: both go back to the
rigger's Gunnery / vehicle skill plus Control Pool.

### Auto / Pilot (Vehicle — no rigger) - passed
Formula: `Pilot rating` base + `2d6`

**In:** Pilot 4 → **Out:** `4 + 2d6`, result 6–16.

### Shift-click (physical dice mode) - passed but not all situations tested
Any initiative button → shift-click → dialog asks for result → enter manually, posts card with that value.

### SR3 pass mode - passed
After everyone acts: all initiatives drop by 10. Combatants with initiative ≤ 0 are done. Continue until none left, then GM prompted to re-roll.

### SR2 flat queue mode - passed
Full action list built upfront (init, init−10, init−20 …). Walk top to bottom.

### Pre-start initiative lock
Before **Begin Encounter**, the per-combatant init roll icons are dimmed and unclickable (incl. shift-click) — initiative is rolled only via the Begin Encounter dialog. After combat starts they work again.
- **In:** add combatants, don't start → clicking a bolt does nothing. Begin Encounter (auto-roll) → inits set. After start → bolt rolls/re-rolls normally.

### Action Tracker (GM, active combatant card)
On the active combatant's card: **Complex** (full width) + two **Simple** buttons.
- **In:** click **Complex** → advances to next actor (like the arrow).
- **In:** click first **Simple** → Complex greys out, first Simple highlights; click it again → undo (Complex re-enabled).
- **In:** click second **Simple** → advances to next actor.
- State resets when the turn/round changes (also via the normal arrow).

---

## Armour pictures — TODO 306

All 103 shipped models have a picture (batch of 2026-12-07).
- [x] *(live 2026-12-28, `tests/e2e/designer-armor.spec.mjs`; every picture looked at on a dark ground)* Web designer → 🛡 Armour: every card shows its
  picture, with no white halo; the pinned bar shows the same one.
- [x] *(live 2026-12-28, the same spec)* Foundry: an armour design imported under a new name, with a mod, keeps its model's picture on the item and
  its own sheet. The character sheet's rows show no picture for any item.

## Insect spirits — TODO 312 (branch `claude/insect-spirits-d6ed61`) — needs a live pass
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`)* Give a shaman the **Wasp** totem (Magic tab) and Conjuring ≥ 4. Summon → the dialog lists *Insect Spirits (true-form)*. Pick **Wasp Spirit — Female**, Force 4, Summon: Conjuring card (TN 4) and Drain card post. Confirm → NPC **Wasp Spirit — Female F4**: Body 5, Quickness 8, Strength 8, Cha/Int/Wil/Ess/Mag 4, Reaction 8; powers Enhanced Senses (Smell), Materialization, Paralyzing Touch, Venom + the two weaknesses; image is the neon insect icon (MitS p.137). An **Ant soldier** F4 reads B5 Q8 S8 R8 (MitS p.136).
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`)* **Flesh-form:** pick **Ant Spirit — Soldier**: an *Insect form* picker appears. Choose Flesh-form, a **Host body** (say Body 5 / Quickness 4 / Strength 3, Willpower 3), Force 4, Summon, Confirm. The chat card shows the host's Willpower roll vs TN 4 against the spirit's Force roll vs TN 3, the net successes, the Transformation Table line (MitS p.128), incubation 4 weeks and "does not survive". The NPC is **Ant Spirit — Soldier (flesh) F4**: Body 9 Quickness 8 Strength 7, mental 4, Reaction 6, Karma Pool 1, powers without Materialization, weakness Reduced Senses only. A net of 0 gives the **true-form** instead. A **Worker** reads host − 1 each (4/3/2). The host actor is untouched. With a Queen/Mother ticked, the host's TN is 6.
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`)* As GM with a **Bear** shaman: the insect group shows; picking one shows the amber "not an insect shaman" warning and still lets you Summon. As a **Player** with a Bear shaman the group is absent.

## Deck designer and programming calculator — TODO 322 / 323 (branch `claude/deck-designer-0d0995`) — needs a live pass

World on **Matrix Defragged**. Automated: `tests/deck-design.test.mjs` (prices, limits, TN, time, agents, the web link),
`tests/deck-designer-source.test.mjs` (dialog wiring, GM gating, entry points); four `deck-*`/`program-*`/`agent-*` mutants.

1. **Actors directory** shows 💻 Design a deck and 📀 Write a program (once each after re-renders).
2. 💻 → MPCP 3, Firewall 1, Response 1 → the table totals **¥35,200** (the Fuchi CDT-1000). Firewall 2 → an amber
   "over ⌊MPCP ÷ 2⌋" line, the price still shown. MPCP 4 moves Memory to 2000 unless you typed your own.
3. Pick a character in **For**, Post to chat → the card shows ✅ Charge & create and 🎁 Create free. As a **player** both
   are dimmed ("The GM approves this."). As **GM** ✅ → nuyen drops by the total, the 📒 ledger reads "Built …", a cyberdeck
   item with MPCP/Firewall/Response/Memory appears; the other button is now dead. Reload — still dead.
4. Matrix tab → 💻 Design a deck… / 📀 Write a program… open with that character picked.
5. 📀 Utility Attack S (×4), rating 6 → 144 Mp, TN 6, 144 days. Tick No plan → TN 8. 🎲 Roll → a dice card (6s
   explode only by 💥 click at TN ≥ 7), then a 📀 card with "written in N days" and 📀 Create … (GM only) → a program
   item, 144 Mp, rating 6. 0 successes → the ❌ line and no Create button.
6. Agent, rating 4, Hacking + Gunnery + Analyze → ×6, 96 Mp, TN 4, 30 days.
7. **Web designer** (`npm run designer:build && npm run designer:serve`, http://localhost:5178): 💻 Deck and 📀 Program tabs,
   same numbers; 🔗 Copy link → Items sidebar 📥 Import design → paste → Import opens the Foundry window with those choices.

## Blood spirits — TODO 315 (branch `claude/blood-spirits-247240`) — needs a live pass
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* Any conjurer, Summon → the dialog lists *Blood Spirits*. Pick **Blood Spirit**, Force 4: a 🩸 line states the 4-hour ritual, the sacrifice killed at its end and the Force caps (MitS p.134). As a **Player** whose conjurer has no item or note naming *Sacrificing*, an amber warning shows and Summon still works; add an item named "Metamagic: Sacrificing" and the warning is gone. As GM: no warning.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Summon, Confirm → NPC **Blood Spirit F4**: Body 5, Quickness 6, Strength 2, Cha/Int/Wil/Ess/Mag 4, **Reaction 5** (not (Q+I)/2); powers Essence Drain, Fear, Guard, Materialization, Noxious Breath + Weakness: Essence Loss; image the red neon blood-drop icon. The ✅ card repeats the cost and the leash (400 m) and upkeep. Nothing is done to any other actor.
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* In a started combat, the summoned spirit enters at astral Initiative 25 + 1D6.

## Meet the contact — TODO 262 (`feature/meet-the-contact`)

Needs a **full Foundry restart** (new `contact.npcUuid` field). With a portrait module active and without one:
- [x] GM: a contact linked to a Little Black Book archetype shows 🎲 on the Contacts tab; a player does not see it. · agent (mcp-api + Player2, Browser pane), 2026-12-04
- [x] 🎲 opens the dialog: the book's metatype preselected, a face grid best match first, a name that fits the face. · agent (mcp-api + Player2, Browser pane), 2026-12-04 (Dock Worker: troll preselected, exact dock-worker faces first)
- [x] Changing the metatype shows the amber "stats stay the book's …" line; 🎲 Seattle mix mostly rolls human. · agent (mcp-api + Player2, Browser pane), 2026-12-04 — the line now reads "Stats are adjusted from the book's troll to dwarf (SR3 p.56): …" (Metatype Shift, TODO 272); 40 Seattle rolls: 24 human
- [x] Clicking a face rerolls the name (until the name is typed over); 🎲 beside the name rerolls it alone. · agent (mcp-api + Player2, Browser pane), 2026-12-04
- [x] Cancel / Esc writes nothing. Create NPC makes a world actor with that name, picture, token art, metatype, gender. · agent (mcp-api + Player2, Browser pane), 2026-12-04
- [x] The contact shows the face and new name to its player; clicking the face opens the NPC only for those who may see it. · agent (mcp-api + Player2, Browser pane), 2026-12-04 (Player2 sees face + name, no 🎲; the click only names the NPC — no permission)
- [x] A contact whose picture someone chose keeps it (the name still changes only if "Show on the contact" is ticked). · agent (mcp-api + Player2, Browser pane), 2026-12-04
- [x] *(live 2026-12-28, `tests/e2e/dark-smoke-and-faces.spec.mjs`)* No portrait module active: no grid, the note says so, names still work, the NPC keeps the archetype's picture.

**Fixes from play, 2026-10-25** (`claude/fix-meet-the-contact-1bc711`; packs need `npm run packs:install`, Foundry closed):
- [x] Create NPC from a pack archetype (e.g. Dock Worker): the world actor AND its prototype token carry the rolled name, not "Dock Worker". · agent (mcp-api + Player2, Browser pane), 2026-12-04
- [x] Pick a metatype with few portraits (e.g. dwarf): the grid shows only that metatype (and its variants) — never another race. · agent (mcp-api + Player2, Browser pane), 2026-12-04 (dwarf: dwarf only)
- [x] Contacts tab → Link Archetype: the list shows ~16 rows (360px tall), not one collapsed row. · agent (mcp-api + Player2, Browser pane), 2026-12-04 (16 rows, 360px)
- [x] Drag a Mr. Johnson's contact onto a scene: the token has vision on and wears the dynamic ring. · agent (mcp-api + Player2, Browser pane), 2026-12-04 (token from the met NPC's prototype: sight on, ring on)
- [x] Create a brand-new actor (any type) from the sidebar: its prototype token has vision on. · agent (mcp-api + Player2, Browser pane), 2026-12-04 (vehicle)
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* 0.9.0 migration (after the bump; or `game.sr3e.SR3EMigrations.force()`): a world character/NPC whose prototype token was blind now sees; a token already placed on a scene with vision off stays off; vehicles unchanged.

## 108. 🔎 Legwork — TODO 268 (SR3 p.253-256) — ✅ walked live 2026-12-02 on main f94d4d90 (coordinator)

New pack `sr3e-legwork-tables` and a `system.json` change: with Foundry **closed**, `npm run packs:install` and copy
`system.json` into the install (or `npm run sync:install`), then a **full restart**. Rules and the card are unit-tested
(`legwork`, `legwork-tool`); this is what only a client shows.
- [x] Compendium sidebar → *Reference → GM Only* shows **GM: Legwork Success Tables**; a player does not see it.
- [x] Import *Legwork success table (template)* into the world; its sheet shows rows 1 / 2 / 3+ (ranges 1-1, 2-2, 3-30)
      and the description's *Target Number: 4*. Change it to 5.
- [x] Rollable Tables tab (GM): **🔎 Legwork** sits after Escape Artist; a player has no button.
- [x] The dialog: runner list has no templates, scene tokens first; the contact list is that runner's contacts. Changing
      runner refills it. Level starts at the contact's Loyalty (capped at 3), and the note shows Loyalty/Connection.
- [x] A contact linked to a Little Black Book archetype fills Charisma and Intelligence "From … (archetype)"; one met as
      an NPC fills them from the NPC; a bare contact leaves them blank with the "links to no stat block" note.
      ⚠ *Not walked live (2026-12-02): an NPC fill (`npcUuid`) — the same loop as the archetype fill, which passed. Tick when seen.*
- [x] *(live 2026-12-25, `tests/e2e/contact-upkeep.spec.mjs`)* Specialisation starts on Street (or Corporate) for asking, Matrix for a search; Dice = Etiquette (+spec) + Level
      dice and follows every change; typing Dice by hand sticks until runner / contact / mode / spec / level changes.
      ⚠ *Not walked live (2026-12-02): no test-world runner has Etiquette specialisations; the rest of this line (Level dice, hand-typed Dice) passed.*
- [x] Picking the imported table sets TN 5; Rushed adds +2 (ask only, the row hides otherwise); a wounded runner's TN
      readout includes the wounds; Ear to the ground shows +2 and the contact's dice (amber prompt with no stats).
- [x] Roll at TN ≤ 6: the card posts at once, whispered to the GM (untick → public): successes, the dice, every table
      row up to the successes, the fee (C × I × 50 ÷ successes). Esc / Cancel rolls nothing.
- [x] Roll at TN 7+ until a 6 comes up: a 💥 wave card appears and the legwork card waits for the last explosion.
- [x] Ear to the ground with a success: "reports back in N hours"; with none: "hears nothing". Matrix: base time in
      hours, "No Hacking Pool", the search limit (half Intelligence, rounded up), no fee.
- [x] A row with a secret block: shown on a GM-only card, hidden on a public one.

## NPC loaded guns — TODO 270 (`feature/npc-loaded-guns`)

With `trackAmmo` ON:
- [x] Meet the contact (or drag) a Little Black Book archetype with a gun (SWAT Team Member, Mercenary): every gun shows a full magazine of Regular, and one ammunition item per gun with 3–6 reloads (a shotgun/sniper rifle: loose rounds), named for the gun. — ✅ 2026-12-03, `tests/e2e/npcs.spec.mjs`
- [x] ↻ Reload on that gun offers its own stock; a rifle's stock is not offered to the pistol. — ✅ 2026-12-03, `tests/e2e/npcs.spec.mjs`
- [x] The NPC can fire straight away (no "out of ammo"). — ✅ 2026-12-03, `tests/e2e/npcs.spec.mjs (loaded to a full magazine; no shot fired)`
- [x] Deploying a copy of that actor gives it nothing extra (it already carries ammunition). — ✅ 2026-12-03, `tests/e2e/npcs.spec.mjs`
- [x] The example characters pack (already has ammunition) is unchanged on import. — ✅ 2026-12-03, `tests/e2e/npcs.spec.mjs`
✅ 2026-12-03, `tests/e2e/npcs.spec.mjs` — With `trackAmmo` OFF: the same NPC is created with no ammunition and its guns unchanged.

## Open combat steps — TODO 147 (`feature/open-steps`)

**Checked live by the agent, 2026-09-24** (mcp-api, then with the maintainer's Gamemaster seat also on):
a card with a soak and a Drain button gets the gold "Waiting on you" edge and line, the chat tab shows
**2**, and the tracker's ⏳ panel lists both. Clicking *Resist Drain* recorded the step, greyed the
button and the Drain card's roll button became the next row. Once both steps were taken the card folded
to its header; the header opens and re-folds it. The GM's ✕ records "dismissed by the GM". Clicking a row
switches to chat and flashes the card. Deleting the messages clears the panel and the badge.

**Still to walk — needs two clients (Playwright, or a person):**
- [x] *(live 2026-12-24, `tests/e2e/everyday-combat.spec.mjs`; as Player3)* As **Player2**, a card waiting on Player2's character: gold edge, "Waiting on you", badge on
      Player2's chat tab — and **no** highlight on the GM's screen for that card.
- [x] *(live 2026-12-24, `tests/e2e/everyday-combat.spec.mjs`; as Player3)* The panel on Player2's screen says "you" on their row and the GM's name on the others; no ✕.
- [x] *(live 2026-12-24, `tests/e2e/everyday-combat.spec.mjs`; as Player3, and on the GM's screen too)* Player2 takes the step: the row disappears on **both** screens.
- [x] *(live 2026-12-24, `tests/e2e/everyday-combat.spec.mjs`; on the player's client)* Reload (F5) on either client: finished cards stay folded and done buttons stay greyed.
- [x] *(live 2026-12-28, `tests/e2e/pistols-and-cards.spec.mjs`)* Configure Settings → *Collapse finished combat cards* off: finished cards stay open.

## Gear ratings in the field — TODO 118 (0.5.2) — needs a live pass

Data-model change (gear's `rating` is nullable): **full Foundry restart** first.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* A new gear item named *Medkit* (no bracket) → its sheet's Rating box shows **3**, and the gear tab reads *Medkit [3]*.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* *Medkit [6]* created by hand → Rating 6; the gear tab reads *Medkit [6]* (not doubled).
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Clearing the Rating box on a gear item → blank stays blank (no rating); healing no longer finds a rating on it.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* *Stabilization Unit* → 2; the healing Stabilize form pre-ticks it.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* `game.sr3e.SR3EMigrations.force()` on a world gear item with rating 0 and a name with none → rating becomes blank (null).
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Cyberware is unchanged: *Wired Reflexes [2]* dragged from the pack still gives its bonus and shows no suffix.

## Book and page — TODO 117 (`feature/book-pages`)

Data-model change: **full Foundry restart** first. **Walked by the agent 2026-09-14** (Browser pane, mcp-api, after a restart on a local branch merging main + both 0.6 features):
- [x] Compendium sheets show the Book / Page box with the citation beneath: *Physics* SR3 p.90 · *Analyze* Matrix Defragged p.30 · *Fuchi Cyber-6* Matrix Defragged p.35 · *Wired Reflexes [1]* SR3 p.302 — one box each.
- [x] A quality (a layout that never had the field) gets the box; typing `sr3.312,r3.172` saves and shows *SR3 p.312 · R3 p.172*.
- [x] A Little Black Book contact's Bio tab (as GM): `lbb.59` with *Little Black Book p.59*.
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* …as a player, shown only when set.
- [x] A skill added to a character from the pack keeps `sr3.90`.
- ⚠ Looking pack entries up by name in the install can land on its **null-`_id` duplicate** (install drift, `npm run packs:fix`) — filter `x._id`.

---

## Default-book gear — TODO 91/92, branch `feature/default-books-gear` — needs a live pass

First, **with Foundry closed**: `node tools/build-default-gear.mjs --install` (writes the install's
packs and `system.json`), then `npm run packs:check`. New packs and a data-model change (gear
`category` / `concealability`) → **full restart**.
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* The Compendium sidebar shows *Weapons & Gear → Gear / Ammunition / Medical* folders, one pack per book, labelled with the book's name.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Configure Source Books → untick Cannon Companion → `sr3e-cc-gear` and `sr3e-cc-ammunition` disappear; re-tick → back.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Drag *Medkit* (Shadowrun 3rd → Medical) onto a character → the 🩹 Healing flow finds it.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Drag *15-Rnd Clip (APDS)* onto a character with an Ares Predator, tracking on → ↻ Reload offers it as one reload of 15, and the gun loads 15 APDS.
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* Drag *APDS Rnds* → it is 10 rounds at 70¥; reloading a break-action or internal-magazine gun from it tops up round by round.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Drag *Arrows* onto a bow-user → ↻ Reload on the bow nocks one.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Open *Gyro Mount* (SR3 gear) → two entries, reading *Gyro Mount [5]* and *[6]*; the sheet shows Category *Firearms Accessories*, the Rating field filled. *(One entry since TODO 261: its Level picks 5 or 6.)*
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Open *ACTH* (Man & Machine drugs) → one item carrying tolerance **and** vector, with *Also listed* in its notes. *(The later pack has nothing left to list twice.)*
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Nothing already shipped was duplicated — search *Armor Jacket* in Shadowrun 3rd: one result.

---

## Pickers honour the source books (`tests/pack-reads.test.mjs`) — needs a live pass

Reported 2026-11-09: the Vehicle Designer offered VAUBAN mods from the France Sourcebook, which is off.
Configure Source Books → untick one book that ships gear, one with vehicles and one with an archetype, then:
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* its packs vanish from the Compendium sidebar.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* 🛒 Buy gear: search finds none of its items; dragging one in still fills in, with the "switched off" warning.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* An item sheet's *Pick from compendium* lists none of its entries.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Character sheet → add a vehicle: its vehicles are not in the compendium groups.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Character sheet → link an archetype: its archetypes are not listed. *(No switchable book ships one; the vehicle list stands for the actor packs.)*
- [x] *(live 2026-12-28, `tests/e2e/vehicle-shop.spec.mjs`: the France Sourcebook's VAUBAN is listed only with the book on)* Vehicle Designer mod shop (once `claude/vehicle-designer-shop` lands): none of its mods.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Re-tick the book → everything comes back, no reload.

## Dialog wiring — TODO 20 (0.5.2) — needs a live pass

Eighteen dialogs moved from the global `renderDialogV2` hook to their own `render` option. For
each, open it and change the one control that recomputes something; the live value must follow.
Then open the same dialog **twice at once** where that is possible — both copies must work.
- [x] Defaulting — **two open at once**, each followed only its own dropdown (Quickness 4 / Strength 5 → Willpower 6 / Body 2). 2026-09-13.
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* Vehicle weapon, Gunnery shot type (a degraded channel): Sig TN follows the shot type.
- [x] Grenade roll options: at 60 m, Standard / Aerodynamic / Launcher → TN 9 / 8 / 5. 2026-09-13.
- [x] Called shot: "Specific sub-target" shows the sub-target row. 2026-09-13.
- [x] Fire Mode: FA shows its section; the recoil preview follows rounds and compensation. 2026-09-13.
- [x] *(live 2026-12-28, `tests/e2e/astral-pool-and-objects.spec.mjs`)* Ward attack: the window asks who attacks and their weapon focus's Force (the Sorcery / Spirit row this box named went with TODO 428, SR3 p.176).
- [x] *(live 2026-12-28, `tests/e2e/orthodox-last.spec.mjs`)* Browse Orthodox Cyberdecks, Browse Orthodox Programs (Orthodox ruleset). *(Browse Skills 419 → 4 on "pistol", the compendium picker 132 → 18 on "ares" ✓ 2026-09-13)*
- [x] Drone Comprehension: the TN readout follows TN. 2026-09-13.
- [x] Chunky Salsa (the canvas draws), Barrier Damage, Falling Damage, Escape Artist (each readout recomputes). 2026-09-13.
- [x] *(live 2026-12-28, `tests/e2e/ew-and-typed-odds.spec.mjs`)* MIJI Infiltration allocation counter; IVIS split counter. *(IVIS setup TN readout ✓ 2026-09-13)*

---

## Attribute hover explanations — TODO 100 (`feature/modifier-tooltips`)

**Walked by the agent 2026-09-14** (Browser pane, mcp-api) on a troll with Muscle Replac. [2], a running Adrenal Pump [1], a Pain Editor and Wired Reflexes [1]:
- [x] Quickness: green **2** hovers *+2 Muscle Replac. [2]*; amber **1** hovers the pump *— 3 Combat Turns left (M&M p.63)*; the total reads **(7)**, the real value, and hovers Base 4 + both.
- [x] Body's dermal armor chip reads *Troll dermal armor (SR3 p.56)*, total (4).
- [x] Pain Editor: amber **− 1** on Intelligence, total (3).
- [x] Initiative dice chip names *Wired Reflexes [1]*.
- [x] Reaction hovers *(Quickness 4 + Intelligence 4) ÷ 2 = 4*, Wired Reflexes +2, the pump +2, and Muscle Replacement's Quickness as *does not count toward Reaction (M&M p.60)*. ⚠ Found live: it first printed the FINAL Quickness 7 / Intelligence 3, which did not add up — fixed with `derived.reactionInputs`.
- [x] *(live 2026-12-25, `tests/e2e/adept-play.spec.mjs`)* An adept with Improved Physical Attribute 3: the gold chip names the power *and its level*.
- [x] *(live 2026-12-25, `tests/e2e/adept-play.spec.mjs`)* An active Attribute Boost shows as an amber chip with its turns left.
- [x] *(live 2026-12-25, `tests/e2e/adept-play.spec.mjs`)* Wired Reflexes and Improved Reflexes both: the dropped one listed as *not applied (SR3 p.169)* (unit-tested).
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* Layered armour: the Quickness *+N TN* chip names the pieces worn.

---

## 5. Ranged Combat — **PARTLY AUTOMATED** (`npm run test:e2e`)

Full flow: click weapon → target dialog → **GM's TN window** → roll options (TN, range,
called shot, Combat Pool) → attack roll → **defender declares** → dodge roll → Resist Damage
→ soak card → soak roll → assign damage button.

⚠ **That order was wrong here until 2026-08-13.** This section used to read "target dialog →
dodge declaration → attack roll", which is the pre-fix sequence. SR3 resolves the Dodge Test
at step 4, *after* counting the attacker's successes at step 3 — the defender must see the
hits before choosing between dodging and saving the pool for the Damage Resistance Test. The
code was fixed 2026-08-05; this file kept describing the old flow for another week.

### ✅ Covered by `tests/e2e/ranged.spec.mjs` — three clients

- **The GM's TN window opens on the GM and NOT on the attacker**, and the attacker's own TN
  field is read-only once a GM has adjudicated. The negative is the valuable half: a GM
  testing alone passes every gate themselves.
- **The declaration comes AFTER the roll and comes TO the defender.** The card states the
  incoming hits; the declare button auto-clicks on the decider's client, so the dialog opens
  on the defender and never on the attacker, whose button is refused outright.
- **Each side pays its own pool** — attacker for attack dice, defender for dodge dice and
  again for soak dice, on three separate spends across two actors.
- **`.sr-soak-btn` vs `.sr-soak-roll-btn`** carry deliberately different gates: the first only
  posts a card onward (`_mine`, any owner), the second rolls (`_isDecider`, exactly one).

⚠ **Not covered, still needs a human:** fire modes beyond SS (BF/FA recoil accumulation),
ammunition types and depletion, called shots, range-band TN changes, and grenade/AoE scatter.
The spec deliberately holds every TN at or below 6 so no die can explode — real play does not.

### drag and drop weapon sections - passed
Move preferred weapon types to the top of the weapons tab - passed


### Attack dice - passed 
**In:** Pistols skill 5, TN 4 → **Out:** 5 dice chat card vs TN 4.

### Firing modes - passed

| Mode | Rounds | Power mod | Level mod |
|---|---|---|---|
| SS | 0 (no recoil) | 0 | 0 | - warns if fired more than once in a phase
| SA | 1 | 0 | 0 | - 
| BF | 3 | +3 | +1 stage |
| FA (3 rds) | 3 | +3 | +1 stage |
| FA (6 rds) | 6 | +6 | +2 stages |
| FA (9 rds) | 9 | +9 | +3 stages |

**BF example:** Weapon `9M` → BF → damage becomes `12S`.

### Recoil (SA / BF / FA) - passed
`totalComp = actor recoilCompensation (Cyber tab) + weapon recoilMod ("Recoil Comp" on the item)`
Both are editable inline in the fire-mode dialog and persist on confirm.

- **SS/SA/FA cumulative:** `max(0, roundsBeforeThisShot − totalComp) × heavyMult`. **In:** fired 3 rounds previously, totalComp 2 → TN penalty **+1**.
- **BF stacks:** `max(0, (roundsBeforeThisShot + 3) − totalComp) × heavyMult` — **+3 first burst, +6 second** (BF counts its own 3 rounds). **In:** totalComp 0, first burst → **+3**; fire a second burst (roundsBefore now 3) → **+6**.
- **Heavy weapons** (LMG/MMG/HMG/MinG) double the uncompensated recoil.
- **Shotgun in Burst Fire** doubles uncompensated recoil (SR3 p.111) — NEW 2026-07-07, verify:
  - **In:** shotgun (ShtG) with SA/BF modes, no compensation, first shot of the phase → fire-mode
    dialog shows BF recoil preview **+6** (not +3); SA preview stays +0/+1. A second BF burst in
    the same phase previews **+12**. The dialog shows an amber "⚠ Shotgun: 2× uncompensated
    recoil in Burst Fire" note.
  - **In:** same shotgun with total comp 3 → BF preview +0 first burst ((3+0−3)×2), +6 second.
  - **In:** non-shotgun SA/BF weapon (e.g. SMG) → BF preview still +3 (unchanged).
- `roundsFiredThisPhase` resets at the start of each combat phase (and via the ↺ Reset button).

### FA multi-target TN penalty - passed

| Target number | TN penalty |
|---|---|
| 1st | 0 |
| 2nd | +2 |
| 3rd | +4 |
| 4th | +6 |
| 5th+ | +8 |

### Ammunition — stockpile / magazine model - passed

World setting **Track Ammunition** (Configure Settings → System) gates all counting (off by default).

**Stockpile (gear/ammo tabs):** ammo items are a reservoir. Each has Ammo Type, Loading Mechanism (c/m/cy/b/d/sb/internal), and its stock — loose rounds or reloads. The tab shows Type / Load / Stock

**Magazine (weapons tab):** each firearm shows its capacity, a loaded badge (type + `loaded/magSize` when tracking), and a ↻ **Reload** button. Magazine size is parsed from the gun's capacity string (`15(c)` → 15).

**Reload:** ↻ → prompts compatible stockpiles (matched by loading mechanism; with rounds, when tracking on) → loads up to magazine size, subtracts from the stockpile, **discards any rounds left in the old mag** (full swap). Tracking off → only sets the loaded type, no stock math.

**Firing** uses whatever is loaded — no per-shot picker. When tracking on, the magazine decrements (1 SS/SA, 3 BF, N FA + walking-fire waste) and warns (never blocks) when empty.

**Rounds or reloads — the Ammo Reloading Table (TODO 114, 0.5.2).** Tracking on. **Walked by the agent 2026-09-13**, Browser pane as mcp-api:
- [x] Migration via `force()`: *7-round cy reload ×6* (0 rounds) on an actor with a `7(cy)` revolver → 6 reloads of 7, `cy`; *10-Rnd Clip (Explosive) ×2* → 2 reloads of 10, Explosive; a *Box* of 42 untouched.
- [x] Ammo tab reads **6 reloads of 7**; the reload dialog offers "6 reloads of 7", shows *In the gun now: 3/7*; after the swap: 7/7, **3 unfired rounds lost**, one speed loader used, *Complex Action to use a speed loader (SR3 p.280)*.
- [x] A 10-round clip into an 8(c) gun loads 8, names the mismatch, uses the whole clip.
- [x] Loose rounds into an 8(c) gun holding 2: the dialog asks how many (default 6 = full, *2 Complex Actions* at Quickness 4); 3 chosen → 5/8, *1 Complex Action to insert 3 rounds into the clip*, box 34 → 31.
- [x] Item sheet: clip ammo offers *Loose rounds / Pre-filled clips*; internal-magazine (`m`) shells show Rounds only, even with `countedIn: reloads` stored.
- [x] Storage: a stack of 5 reloads asks "of 5"; storing 2 leaves 3 out, 2 stored — and the **stored stack is no longer offered** by the reload dialog (it was; fixed).
- [x] Round by round never loses a round (2026-09-14): a 6(m) shotgun holding 4 regular, loaded with gel shells → 6 gel, and the 4 regular **unloaded** into a new *Regular rounds (unloaded)* item; loading regular back → the 3 gel shells returned to the existing gel item (6 → 9).
- [x] *(live 2026-12-28, `tests/e2e/nullsheen-import.spec.mjs`)* Import the troll fixture in a live world (covered end-to-end by `tests/importer.test.mjs`).

**Loading-mechanism filter:** a clip-fed gun (`(c)`) only offers clip-mechanism ammo on reload. **In:** gun `15(c)`, stockpiles of clip-APDS and belt-FMJ → only clip-APDS is offered.

**Type effects (applied automatically from the loaded type):**

| Type | Effect | When |
|---|---|---|
| Regular | none | — |
| Explosive | Power +1 | attack |
| EX Explosive | Power +2 | attack |
| Gel | Power −2, damage → Stun | attack |
| APDS | target ballistic halved (round down) | soak card |
| Flechette | unarmoured → level +1; armoured → effective armour ×2 (incl. vehicle) | soak card |
| Tracer | FA-only; tracer rounds raise Level not Power (5M ×10 rds → 12D); −1 TN/3 rds shown as a manual note | attack |
| Anti-Vehicle | bypasses the vehicle Power÷2 reduction | attack |

**Examples:**
- Explosive on `5M` → `6M`. EX on `5M` → `7M`.
- Gel on `9M` → `7M Stun`.
- APDS vs ballistic 6 → soak card shows ballistic **3**, gold note "APDS — ballistic armour halved".
- Flechette vs unarmoured target → soak card incoming level raised one (e.g. `9M` → `9S`). Vs armour 5 → effective armour **10**.
- Tracer FA 10 rounds on `5M` → `12D` (not 15D), gold-noted tracer TN bonus.
- Anti-Vehicle vs vehicle → no Power÷2 applied (no manual checkbox needed on character firearms).

**Vehicle-mounted weapons** keep their own AV-munition checkbox in the 🚗 dialog (no clip system).

### Bows & crossbows — nocked arrows / bolts

Bows and crossbows draw from the same **Ammunition** stockpile as guns, but hold **one** nocked round (capacity 1). Loading mechanism: **bows ↔ Arrow, crossbows ↔ Bolt** (auto-matched by weapon category; slings never deplete). No special arrow/bolt types yet (always Regular). Gated by **Track Ammunition** like firearms.

**Setup:** Add an Ammunition item, set Loading Mechanism = **Arrow** (or **Bolt**), Stock = e.g. 10. Add a Bow (or LCB/MCB/HCB crossbow) on the Projectiles section.

- **Projectiles section (tracking on):** shows a **Nocked** column (Arrow/Bolt when loaded, red "empty" when not) + ↻ Reload. Tracking off → no Nocked column, fires freely (old behaviour).
- **Reload:** ↻ on the bow → offers only **Arrow** stock (crossbow → only **Bolt**). Loads 1, stock 10 → **9**, Nocked shows "Arrow". **In:** bow with arrow stock 10 → reload → stock 9, nocked Arrow.
- **Fire:** looses the nocked round → `loadedRounds` 1 → 0, info "no arrow nocked — reload". **In:** fire the bow → Nocked shows red "empty", dice icon faded.
- **Empty = inoperable:** with no arrow nocked (tracking on), the dice icon is disabled and `rollWeapon` warns "has no arrow nocked — reload"; ↻ stays active. **In:** empty bow → click dice → warning, no roll.
- **Mechanism filter:** a bow offers only Arrow stock, never Bolt (and vice-versa). **In:** actor with both Arrow and Bolt stock, fire a crossbow → reload lists only Bolt.
- **Slings (SL) & uncategorised:** never deplete — no Nocked column entry, always operable.
- **Tracking off:** bows/crossbows fire freely with no counting (reload only sets the type, which is always Regular).
- **Canvas picker:** a bow with no nocked round (tracking on) is **not** listed as ready; nock one → it appears.

### Empty weapons are inoperable (tracking on) - passed
When **Track Ammunition** is on, an empty weapon's dice icon is faded and cannot be rolled; the Reload button stays active.
- **In:** firearm with `loadedRounds 0` → dice icon disabled; clicking does nothing; ↻ Reload still works. After reload → dice icon active.
- **In:** thrown weapon with quantity 0 → dice icon disabled.
- **In:** bow/crossbow with no nocked round → dice icon disabled; ↻ Reload still works.
- Tracking **off** → all weapons always operable (no fading).

### Range (firearms, bows/crossbows, thrown) - passed
Needs both combatants as tokens on a scene whose grid distance is in **metres**.
- **Auto-measure:** target a token (T tool), fire → roll dialog shows a **Range** dropdown pre-set to the measured band, with "measured Nm". TN pre-fills to base + range mod (Short +0 / Medium +1 / Long +2 / Extreme +5).
  - **In:** firearm vs target 37m, Assault Rifle (`50/150/350/550`) → Short, TN 4. At 200m → Long, TN 6. At 600m → "beyond Extreme" warning, TN 9.
- **Override:** change the dropdown → TN recomputes live; or edit the TN field directly. **In:** auto says Long (TN 6); GM picks Medium → TN becomes 5.
- **Strength-scaled (bows/thrown):** bands = STR × multiplier. **In:** STR 5 Bow (`1/10/30/60`) → bands 5/50/150/300m; target 40m → Medium.
- **Per-weapon override:** item sheet "Range Override" = "5/15/30/50" wins over the category table.
- **No tokens / no scale:** no dropdown; set TN manually (unchanged behaviour).

### Attacking from the canvas - passed
- **Token HUD:** select an owned token → 🎯 button → weapon picker lists *ready* weapons (firearm w/ ammo, equipped melee, thrown w/ qty, bow/crossbow w/ nocked round, slings) → fires the normal flow. One ready weapon → fires immediately. **In:** runner with loaded pistol + equipped sword → picker shows both.
- **Hotbar drag:** drag a weapon row from the sheet to the hotbar → "Fire: \<weapon\>" macro created → click fires it. ⚠ Script macros only run for users granted script-macro permission; the Token HUD works for everyone.


### Dodge - **RETEST REQUIRED (ordering and tie rule both changed)**

⚠ The version here asserted two things that are wrong, and it passed against both.

**Ordering.** The defender now declares **after** seeing the attack's successes (SR3 p.112 step 4;
the book's own worked example has Snot decide only once Liam has rolled 5). The prompt opens on the
**defender's** client, not the attacker's. Committing blind was not a simplification — it deleted
the dodge-vs-soak trade the rule exists to create, since pool spent dodging is gone from the
Damage Resistance Test.

**Ties.** A clean miss requires dodge successes to **exceed** the attack's — *"more than"*,
*"exceeds"*, both strict. Equal successes is a **hit**. The old `≥` is the single most likely thing
to get "helpfully" relaxed back.

**Failed dodges are not wasted.** Their successes carry into the soak and stage damage down at the
usual 2-per-level. Staging *up* is unaffected: dodge hits never cancel attack hits.

- **In:** attack 3 hits, dodge 2 → **Out:** hit. Soak card shows the 2 carried, e.g. `5 hits
  (3 soak + 2 dodge)`.
- **In:** attack 3 hits, dodge 3 → **Out:** **hit** (tie goes to the attacker), 3 carried to soak.
- **In:** attack 3 hits, dodge 4 → **Out:** clean miss.

Pinned by `tests/dodge-resolution.test.mjs`, including the tie.

### Soak card — Body and Combat Pool are separate fields
The card offers **Body dice** (free) and **Combat Pool** (charged, capped at what is available).
When the pool is empty it says so in amber rather than silently offering nothing — which is the
p.113 trade made visible, since a defender who burned pool dodging arrives here with less.
- **In:** spend 2 pool on the soak → **Out:** that actor's Combat Pool drops by 2 on the sheet.
- **In:** dodge with all your pool, fail, then soak → **Out:** soak card shows **0 left**.

### Soak TN - passed
Formula: `max(2, Damage Power − Armor)`

| Power | Armor (Ballistic) | Soak TN |
|---|---|---|
| 9 | 5 | 4 |
| 6 | 0 | 6 |
| 4 | 8 | 2 (min) |

### Damage staging (after soak) - passed
Every 2 soak hits = 1 stage down (D→S→M→L). Below L = fully soaked.

**In:** `9S` damage, 4 soak hits → staged down 2 → `9L`. 6 soak hits → `9L` → fully soaked.

### Assign Damage button - passed
After soak resolves → **🩸 Assign \<Level\> \<Stun/Physical\> Wound to [Name]** button (e.g. "Assign Serious Stun Wound to Dave Decker"). The **Power number is dropped** (it doesn't change wound severity — only the level does), and "Wound" is used instead of "damage" for clarity. Click → wound track updates (boxes from L/M/S/D = 1/3/6/10), button disables. This wording is shared across **all** combat cards (ranged, melee, spell, drain, matrix/IC, vehicle).

Boxes applied per level:
| Level | Boxes |
|---|---|
| L | 1 |
| M | 3 |
| S | 6 |
| D | 10 |

---

## 6. Melee Combat - **AUTOMATED** (`npm run test:e2e`)

Click melee weapon → target dialog → two-corner card appears for both sides simultaneously.

### ✅ Covered by `tests/e2e/melee-two-corner.spec.mjs`

Two real clients — Player2 attacking, Player3 defending — driving actual browsers against a
running Foundry. Player-vs-player rather than GM-vs-NPC on purpose: the GM is the decider for
every actor and sees every corner unlocked, so a GM-side test **cannot** exercise the thing
that was broken.

What it asserts, so this section need not be walked by hand:

- Each player's own Submit is enabled and the opponent's is disabled — checked on **both**
  clients, since "my button works" is only half the guarantee.
- Each player sees the other's inputs `readonly`.
- One submission does **not** resolve: the ledger records the attacker, the defender's slot
  stays empty, and the progress strip appears **on the other client**.
- The last submission resolves.
- **Each side is charged exactly what that side submitted** — attacker 2 pool, defender 0.
  This is the assertion the suite exists for: under the bug found in play, both corners came
  from whichever client happened to resolve.

⚠ **Still walk this by hand for anything the assertions do not describe** — layout, whether
the read-only corner *looks* disabled, whether the strip is legible. Automation proves the
values are right; it says nothing about whether the card is usable.

### ⚠ There is no longer a shared "Roll!" button — retest every card that had one

This applies to **all eight** two-corner cards: melee, astral, contested, both cybercombat
rulesets, MIJI, and the Orthodox System Test / IC Attack. Anything below that says *"GM clicks
Roll!"* or *"both sides editable"* describes the old behaviour.

**What to verify, with two clients logged in (a GM and a player):**

- Each side sees **its own corner editable** and the **opponent's read-only** and dimmed, with a
  tooltip explaining why. The GM sees *both* unlocked — that is intended, since the GM is the
  decider for every actor and must be able to submit an NPC's corner.
- Each side gets its **own Submit button**; the other side's is disabled for you.
- A progress strip appears after the first submission — `✓ <name> · waiting for <other>` — and it
  appears **on every client**, not just the one that clicked.
- **The last submission resolves the exchange.** Neither side can roll for both.
- Your submitted numbers are the ones used: put pool dice in your corner and confirm that actor —
  and only that actor — is charged for them.
- The GM's **Resolve now** override resolves with card defaults for anyone outstanding.

⚠ **Verified in play for melee only** (2026-08-12, GM + Player2). The other seven share the
mechanism but have not been exercised live — and the bug found during that session (submitted
values silently dropped, resolution falling back to the clicking client's DOM) was invisible to
the test suite, so a green `npm test` is not evidence here.

### Adjacency (warn only)
Melee reaches **adjacent squares only**. If both attacker and target are tokens on a scene and the target isn't in an adjacent square, a warning posts ("…Nm away — out of reach for a melee attack") but the attack **still proceeds**. Reach affects TN, not range.
- **In:** attacker and target on neighbouring squares → no warning. Target several squares away → warning, boxing card still appears. Off a scene / no tokens → no warning.

### TN formula
`4 − own reach + woundMod`

**In:** Attacker reach 1 → TN `4 − 1 = 3`. Reach 0 → TN 4.

### Defender auto-selects weapon
1. Equipped melee item (equippedMelee field)
2. First unarmed/cyber item found
3. Bare hands: STR + M damage

⚠ **That fall-through is silent, and it caused a two-day misdiagnosis.** A character carrying a
pole arm who never pressed **Equip** defends bare-handed at reach 0, and the only place it used to
surface was mid-combat as an unexpected defaulting prompt. Two things now make it visible — verify
both:

- The Melee section of the sheet states **"Defends with: X (Reach N)"**, turning **amber** with a
  prompt to press Equip when armed melee weapons are owned but none is equipped. A character with
  no melee weapons at all stays quiet — that one is simply correct.
- The defaulting prompt names **the weapon and the skill it needs**, e.g. *"Bare Hands needs
  Unarmed Combat / Martial Arts, which X does not have"*. It reads the requirement from the same
  lookup that failed, so the wording cannot drift from the rule.
- **In:** actor owns a Katana, nothing equipped → sheet shows amber "Defends with: Bare Hands";
  incoming melee prompts *"Bare Hands needs…"*, not *"has no Unarmed Combat"*.
- **In:** actor owns cyber spurs, nothing equipped → **quiet** (spurs are a real answer).

### Net hits → staging
Winner hits − loser hits = net successes → stage up base damage.

**In:** Attacker 3 hits, defender 1 hit → net 2 → base weapon `6M` stages up 1 → `6S`.

### Loser soak
Loser gets Resist Damage button → soak card for their Body dice vs TN power − armor. Same soak/assign flow as ranged.

---

## 7. Unarmed Combat - passed

A built-in **Unarmed Combat** entry is always available — it's not a real item (uneditable).
- **Where:** top of the Weapons tab's **Cyber & Unarmed** section (a row with a dice icon), and in the canvas Token-HUD attack picker.
- **Damage:** `(STR)M Stun`. **In:** STR 4 → `4M Stun`.
- **Pool / skill choice:** Unarmed Combat and Martial Arts (`MA:`-prefixed, e.g. `MA:Karate`) skills are interchangeable — use the **highest-rated** among them; if none exist, the **interactive Default dialog** opens (see §9).
- Runs the normal melee flow (target → adjacency warn → boxing card → soak).
- **In:** `Unarmed Combat 4` only → boxing card uses **Unarmed Combat 4**, TN 4.
- **In:** `Unarmed Combat 4` and `MA:Karate 6` → boxing card uses **MA:Karate 6** (highest), TN 4, **not** defaulting.
- **In:** no Unarmed Combat and no MA skill → Default dialog pops; choose Attribute → Strength 4 → boxing card shows **STR 4 dice, TN 8 (4+4), Pool max 0**. Choosing Skill/Spec uses ½ rating, +2/+3 TN, pool allowed.
- **In:** both attacker and defender lack a skill → **both** get the dialog (attacker first, then defender).
- **In:** Token HUD attack picker lists "Unarmed Combat" alongside ready weapons → choosing it runs the unarmed attack.
- The defender's bare-hands fallback is also `(STR)M Stun` (aligned).

---

## 8. AoE / Grenades (RAW scatter-first) - passed 

Needs a scene with tokens. Flow: **nominate** the blast point (drag the template, Confirm) → **roll to throw** → scatter **relocates** the blast → re-detect who's caught → soak.
- **In:** throw a grenade, place the template, set grenade type → throw TN auto-fills from the Grenade Range Table for that type (Standard/Aero = STR-scaled, Launcher = fixed); changing the type updates the TN.
- **In:** roll the throw. Scatter = (1d6 standard / 2d6 aero / 3d6 launcher) − **2m per success** (4m aero/launcher). The chat reports direction (relative to throw: 1 overthrow … 4 short) + distance; a result template appears where it landed.
- **In:** **0 successes → grenade does NOT vanish** — it scatters the full rolled distance, lands somewhere, and hits whoever's in range there (possibly no one, possibly the thrower).
- **In:** scatter carries the blast onto a bystander / the thrower → they get a soak card; the nominated target may be missed entirely. (This is intended — grenades are deadly.)
- Per-target power = base damage − distance from the (scattered) epicentre. Damage is **not** staged up by successes.
- **Confined Space (Chunky Salsa):** tick the box → after the throw + scatter, the Chunky Salsa GUI opens seeded with whoever was caught; draw walls / drag positions → it returns each target's code into the soak cards.

### The thrower's wounds — FIXED 2026-09-14 (0.5.2)
The throw rolls with `skipWoundMod` (the single-target path's convention: the roll-options TN
already holds the wound), but the grenade dialog built its TN as 4 + range alone, so a wounded
thrower never paid the wound modifier (SR3 p.126). Layered armour (p.285) was missing the same way.
`SR3EItem.throwPreTN` now feeds the dialog; `tests/aoe-throw-tn.test.mjs` + the
`grenade-throw-ignores-wounds` mutant.
**Walked by the agent 2026-09-14** (mcp-api, the dialog opened directly — the pane draws no canvas):
a Moderate wound at 12 m starts at **TN 6** (4 + 2, Short), says *"Wound +2 (pre-applied)"*, and keeps
the +2 when the grenade type changes.
- [x] *(live 2026-12-28, `tests/e2e/throws-rigs-roads.spec.mjs`)* A real throw on a drawn canvas by a wounded character: the dialog's TN includes the wound, and the throw card rolls at that TN (not +2 again).

### Blast power at distance - passed
`Power at target = weapon power − distance in metres` (from the scattered epicentre).

**In:** Grenade power 12, target 4m from where it landed → effective power **8**.

### Blast power at distance
`Power at target = weapon power − distance in metres`

**In:** Grenade power 12, target 4m away → effective power **8**.

Multiple walls/reflections: additional power penalty applied per path. All wave hits on a target are summed.

Each target gets their own Resist Damage button → soak flow runs per-target.

### Thrown-weapon quantity (tracking on) - passed
Thrown weapons / grenades (`thrown` type, or `projectile` with a thrown category) carry a **Quantity** and are decremented 1 per throw. Bows/crossbows are never consumed. The weapons-tab thrown section shows `×qty` (amber ≤2, red at 0).

- **In:** grenade quantity 3 → throw it → quantity **2**, card resolves as normal.
- **In:** quantity 1 → throw → quantity **0**, "last one" warning, dice icon now disabled.


---

## 9. Skill Rolls

### With skill rating
Pool = skill rating (wound mod adds to TN, not pool)

**In:** Pistols 5, no wounds → 5 dice.

### Specialisation bonus - passed 
Pool = skill rating + 2 (when spec applies)

**In:** Pistols 5, specialisation "Ares Predator", firing an Ares Predator → **7 dice**.

### Defaulting (no skill) — interactive SR3 Default Table - passed
When a roll has **no appropriate skill**, a dialog pops asking how to default. Three tiers:

| Default to | TN modifier | Dice pool | Pool dice |
|---|---|---|---|
| Specialization | +3 | ½ underlying skill **base** rating (round down) | allowed |
| Skill | +2 | ½ chosen skill rating (round down) | allowed |
| Attribute | +4 | full attribute value | **not allowed** |

- The conditional dropdown lists **all** the actor's active skills / specialisations (the GM judges
  relevance) and every attribute. Live preview shows resulting dice / TN mod / pool-allowed.
- **Cancel** aborts the whole action.

**In:** untrained skill → roll → choose **Attribute → Intelligence 4** → pool **4**, TN +4, no pool
dice. Roll label includes `Defaulting → Intelligence 4, TN +4 (no pool)`.
**In:** choose **Skill → Pistols 5** → pool **2** (⌊5/2⌋), TN +2, may add combat pool.
**In:** choose **Specialization → Pistols (Ares) base 5** → pool **2** (⌊5/2⌋), TN +3, may add pool.
- [x] *(live 2026-12-28, `tests/e2e/pistols-and-cards.spec.mjs`)* A character with Pistols B/R above Pistols in the skill list fires a pistol: the card names Pistols. With only Pistols B/R, this dialog opens.

---

## 10. Attribute Rolls - passed

Click attribute die on Bio/Attributes tab → rolls pool equal to attribute value vs chosen TN.

**In:** Body 5, TN 4 → 5 dice chat card.

---

## 11. Spellcasting — **PARTLY AUTOMATED** (`npm run test:e2e`)

### ✅ Who may click what — `tests/e2e/spellcasting.spec.mjs`

The result card carries buttons belonging to **two different people**, and the spec proves
each is refused to the other across two real clients:

| Button | Belongs to | Asserted refused to |
|---|---|---|
| **Resist Spell** (`.sr-spell-soak-btn`) | the target's owner | the **caster** |
| **Resist Drain** (`.sr-drain-btn`) | the caster's owner | the **target** |

⚠ **This cannot be checked from one seat.** The GM passes both gates, and a lone player sees
only their own half and would report it working. The negative assertions are the guarantee —
and they are what silently regresses when a gate is loosened for an unrelated complaint,
which is how [#27]'s original defect survived so long.

It also asserts Spell Pool is charged to the caster and that the target spends nothing.

**Still walk by hand:** the rules maths below — Force, drain codes, staging, the resist
attribute — plus anything about how the cards read.

Combat spells are a single **opposed (resisted) test** — like melee, not like a ranged attack + soak.
Full flow: Cast → Force **+ Damage Level** dialog → Target selection (**no dodge**) → Magic Pool allocation → **Sorcery vs TN = the spell's Target attribute** (e.g. target Willpower) → per-target **Resist Spell** (that same attribute vs **TN = Force**) → **net stages the damage** → Assign Damage. Caster also gets a Drain button. **There is NO soak step after the resist.**

### Force + Damage Level dialog
Spells have **no damage code** — power = Force, and the level is chosen at cast. For a **Combat-category** spell the cast dialog shows a **Damage level** dropdown (Light/Moderate/Serious/Deadly, default Moderate). The chosen level sets the base damage `(Force)(level)` for the target **and** the caster's drain level. Non-Combat spells (Heal, Detect…) show no dropdown.

**In:** Manabolt (Combat) → dropdown defaults **Moderate**; pick **Serious** → base `(F)S`, drain level S. The spell item sheet has **no Damage Code field**, and a spell is only flagged "incomplete" if its **Drain** is blank.

### Damage track follows spell Type (Mana = Stun, Physical = Physical)
The target's damage track is **not** read from the Damage text — it's the spell `Type`: **Mana → Stun**, **Physical → Physical**. (Drain track is separate: Stun, or Physical if Force > Magic.)

**In:** Manaball (Type Mana) `5S`, net 5 → **6D Stun**. A Physical spell at the same numbers → **6D Physical**.

### Sorcery pool
Skill rating + committed magic pool dice.

**In:** Sorcery 5, 2 magic pool committed → **7 dice**.

### Cast result card shows TN source + staging
The caster's result card reads: **"🔮 &lt;Spell&gt; (&lt;base&gt;) cast — N successes vs TN X (Target's Attribute)"** then **"N hits stages up ×K. base → staged"** (the cast's own staging, K = ⌊hits/2⌋; the target's resistance then reduces it via net).

**In:** Manaball (5M) vs Dave Decker, 4 hits, TN 3 → "🔮 Manaball (5M) cast — 4 successes vs TN 3 (Dave Decker's Willpower)" / "4 hits stages up ×2. 5M → 5D". With 1 hit → "1 hit — no stage up. 5M".

### Cast TN = the spell's Target attribute (NOT Force)
The caster rolls Sorcery vs **TN = the target's attribute named in the spell's Target field**. Codes: `W`→Willpower, `B`→Body, `I`→Intelligence, `Q`→Quickness, `F`→Force, or a fixed number. The **Force** is the TN for the *resistance* roll, not the cast.

**In:** Manaball (Target W), target Willpower 2 → cast **TN 2**. Same spell vs Willpower 5 → cast TN 5.

### Target-code parsing (suffixes stripped, no errors)
Any `(R)/(T)/(RC)/(V)/(DT)` suffix is descriptive — it's stripped before parsing, so the base code drives both the cast TN and the resist attribute. `OR`/blank/unknown → Mana=Willpower, Physical=Body.

**In:** Target `W(R)` → Willpower (same as `W`). `B(T)` → Body. `I` → Intelligence. `Q` → Quickness. `4(V)` → fixed TN **4** (resist defaults to Willpower). `F` → cast TN = Force. None of these throw or fall back wrongly.

### Force vs Magic (drain Stun/Physical)
- Force ≤ **Magic attribute** → drain is **Stun**.
- Force > **Magic attribute** → drain is **Physical** (warning shown in Force dialog). SR3 RAW — Magic, not Sorcery.

**In:** Magic 5, Force 5 → Stun. Magic 5, Force 6 → Physical. (Sorcery rating is irrelevant here.)

### Drain TN from the drain code
The spell's **Drain** code sets the resist TN: `F`→Force, then the math is evaluated (min 2). Include a level letter (L/M/S/D) or it defaults to S.

**In:** drain `(F/2+1)M`, Force 4 → TN `4/2+1 = 3`, level M. Drain `(F/2)S`, Force 6 → TN 3, level S.

### Resist Spell = opposed, net stages the damage (NO soak)
Target rolls the **same attribute named in the spell's Target field** (the resist reuses the same parser as the cast, so it always matches — W→Willpower, B→Body, I→Intelligence, Q→Quickness) — **attribute only, no pool** — vs **TN = Force**. **Net = caster successes − resister successes**:
- net ≤ 0 → **"Spell resisted — no effect"** (no Assign button).
- net ≥ 1 → base damage (Power = Force, the spell's level) staged up by net (every 2 net = +1 level) → **Assign Damage** button. No further soak card.

### Worked example (Manaball, Target W, Force 6)
Caster Sorcery 4 / Willpower 4; target Street Sam Willpower 2; base level Moderate (M).
1. **Cast:** Sorcery 4 vs **TN = target Willpower 2** → say **3 successes**.
2. **Resist:** target Willpower **2** dice vs **TN = Force 6** → say **1 success**.
3. **Net = 3 − 1 = 2** → +1 stage → **M → Serious (S)** → **Assign Serious Stun Wound** (Mana spell; no armour, no soak).
4. **Drain:** (Damage Level +1 = S), Drain Power = Force÷2 = **3** → caster Willpower 4 vs TN 3 stages it down (unchanged step — works as before).

### 0 successes (cast)
Spell fails — no Resist buttons — but the Drain button still appears.

### Area spells (AoE) — canvas template + auto-detect

Set the spell's **Range** to an `(A)` value (`LOS (A)` or `Touch (A)`) — there is **no AoE checkbox**; the `(A)` in the Range code is what makes it area-effect. On cast:
- The **Force dialog** also shows an **Area radius (m)** input, defaulting to the caster's **Magic** attribute (editable).
- Then a purple circle follows the cursor → **left-click** places it, **right-click/Esc** cancels.
- **Every live actor inside the radius (except the caster & vehicles) is auto-targeted** — no checkbox list. **No scatter, no falloff**: each caught target resists at full Force (normal per-target staging).
- A purple **Region** area marker is drawn for **all players**; the result card has a 🧹 **Clear** button (warning-free).
- Empty area → casts anyway, drain still applies.
- **Off a scene** → falls back to the old manual checkbox target list.

**In:** Magic 6 caster, AoE spell → Force dialog radius pre-fills **6**; place over 3 tokens → 3 Resist Spell buttons + 1 Drain button + purple area marker + Clear button.
**In:** place over empty ground → "no targets in the 6m area — casting anyway", only the Drain button + marker.

### Casting from the canvas (🎯 Token-HUD)

Combat/damaging spells (those with a damage code) on an **Awakened** actor appear in the 🎯 attack picker alongside weapons; choosing one runs the normal cast flow. Utility/health spells (no damage code) and mundane actors are excluded.

**In:** mage with Manabolt `8M` + a pistol → 🎯 picker lists both; pick Manabolt → Force dialog opens. **In:** mage with only Heal (no damage) → 🎯 does not list it.

---

## 12. Drain

After spellcasting, Resist Drain button on caster.

### Drain code = two modifiers; ½F and the damage level are the implicit base
- **Power → resist TN** = ⌊Force/2⌋ + the **number outside the brackets** (½F is implicit; default +0).
- **Level** = the cast **Damage Level** + the **number inside the brackets** (`(+1)` or `(DL+1)`/`(Damage Level +1)` = +1 stage; `(DL)`/`()` = +0; `(DL-1)` = −1).

| Drain code | Force | cast level | TN | Drain level |
|---|---|---|---|---|
| `(DL+1)` | 6 | S | 3 | **D** (S +1) |
| `(DL+1)` | 6 | M | 3 | **S** (M +1) |
| `(DL)` | 6 | M | 3 | M |
| `(DL-1)` | 6 | S | 3 | M |
| `+1` (power mod) | 6 | S | **4** (½F+1) | S |
| `+1(+1)` | 6 | S | 4 | D |
| `(F/2+1)S` (legacy F-formula) | 6 | M | 4 | M |
| `(F/2)S` (Heal, non-damaging) | 6 | — | 3 | S |

**In:** Manaball drain `(DL+1)`, cast at **Force 6 Serious** → **3D** (TN ⌊6/2⌋=3, level Serious+1=Deadly), resisted with Willpower — **Stun** (or Physical if Force > Magic). No more "Could not parse drain formula" error.

Pool: Willpower + committed Magic Pool dice.

### Drain staging from resist hits
Every 2 hits = 1 stage down (S→M→M→L→fully resisted).

### Assign Drain button
**⚡ Assign \<Level\> \<Stun/Physical\> Wound to [Caster]** → applies boxes to correct track, disables.

### Sustained spells — `feature/sustained-spells` (0.6.0) · SR3 p.178

*"+2 target modifier per sustained spell applied to all tests, including Drain Resistance Tests (but
not normal Damage Resistance Tests)"*, up to the Sorcery rating. `tests/sustained-spells.test.mjs` (53
assertions) + two mutants. ⚠ **Data-model change** — `system.sustainedSpells` on characters and NPCs;
the live world picked it up on reload, but restart Foundry fully if an actor shows no field.

**Walked by the agent 2026-09-14** (mcp-api, a disposable `__TEST Sustainer`, Sorcery 4, deleted
after): two spells held, one ticked *focus* → **+2** (the focus costs nothing), the token shows
*Sustaining*; the Magic tab lists both with *1 / 4 (Sorcery) · +2 TN*; a 4-die roll at TN 4 went at
**6**, labelled *(sustaining +2)*; adding 2 Stun posted *took damage while sustaining* with **one** 🎲
Keep (the focus-held spell is not tested); 🔒 on a cast card added a third (+4); a Force 6 `(F/2)` Drain
card pre-filled **TN 7** (3 + 4, said on the card); dropping all cleared the status.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; its own Drain in `magic.spec.mjs`)* Cast a Sustained spell (Armor) for real → the result card offers **🔒 Sustain**; an Instant one (Manabolt) does not; the Resist Drain that follows is NOT raised by the spell just sustained.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Player-seat: a player sees 🔒 and 🎲 Keep enabled for their own caster, disabled on someone else's.
- [x] *(live 2026-12-24, `tests/e2e/spells-in-fights.spec.mjs`, the melee window; 2026-12-25, `tests/e2e/burst-soak.spec.mjs`, the dodge prompt and the soak card)* Sustaining one spell: the melee GM window shows *"… sustaining +2"*, a dodge prompt's TN includes it, and a **soak card's TN does not** change.
- [x] *(live 2026-12-24, `tests/e2e/spells-in-fights.spec.mjs`; the card shows Force with a 🔒 note, the roll adds the +2)* A target sustaining one spell resists a combat spell → the resist card's TN is Force **+2** (the maintainer's ruling, 2026-09-14).
- [x] *(live 2026-12-28, `tests/e2e/ew-and-typed-odds.spec.mjs`)* A decker sustaining one spell: cybercombat corner +2 whether attacking or defending; a rigger's MIJI corner and EW tests +2.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; the notification, not the Magic tab's amber line)* Sustain more than the Sorcery rating → an amber warning on the Magic tab and a notification; nothing is refused.

---

## 13. Dispelling

Roll Sorcery (+ Dispelling spec bonus if applicable) + optional spell pool vs TN = Force of target spell.

**In:** Sorcery 5, spec bonus, Force 6 → **7 dice vs TN 6**.

Each 2 net hits over defender's Sorcery roll = 1 stage of Force reduction (not yet fully wired into effects, but roll + drain resolve).

Dispeller resists drain as normal.

---

## 14. Conjuring / Summoning

SR3 RAW. Summon dialog (Magic tab): pick spirit + Force + **Hold back dice** (0…Conjuring−1, saved for the Drain Resist). The dialog previews the drain level (Force-vs-Charisma) and Stun/Physical, with a totem/foci reminder.

### Step 2 — Conjuring Test (straight success test)
Pool = **Conjuring skill − held-back**, TN = **Force**. **Each success = one service** (no spirit-resistance roll). 0 successes → "Conjuring failed — no spirit appears (Drain still applies)".

**In:** Conjuring 6, hold back 2, Force 4 → roll **4 dice vs TN 4**. 3 successes → **3 services**, "Confirm Summoning" button (creates the spirit, adds to combat).

### Step 3 — Drain Resistance
Always, even on failure. **Level from the Force-vs-Charisma table** (F ≤ ½C Light, ≤ C Moderate, ≤ 1.5C Serious, else Deadly). **TN = Force.** Pool = **Charisma + held-back dice** (no Willpower; totem/foci added by GM via the editable field). **Physical if Force > Magic, else Stun.**

**In:** Force 4 vs Charisma 4 → Moderate; held back 2 → drain pool = Charisma 4 + 2 = 6, TN 4. Force 4 vs Magic 5 → **Stun**. Force 7 vs Charisma 4 → Deadly.

### Step 4 — Result
"✅ ... successfully summoned a \<Spirit\> (Force F). It is bound for X services."

---

## 15. Assensing

Intelligence roll vs TN (entered in dialog).

**In:** INT 5, TN 4 → 5 dice vs TN 4.

Aura Reading complementary roll button appears on result card — rolls Assensing skill after first Assensing roll.

---

## 16. Astral Combat — **AUTOMATED** (`npm run test:e2e`)

Both combatants must be in astral space or dual-natured. Each side submits its own corner on the astral card; the last submission resolves. See the ⚠ note in §6.

### ✅ Covered by `tests/e2e/astral-two-corner.spec.mjs`

Two real clients, two purpose-built mages (created and deleted by the spec, so no existing
character is touched). Same assertions as §6's melee spec — own corner editable, opponent's
read-only, one submission does not resolve, the last one does — plus the one that is specific
to astral: it must charge the **Astral** pool, not Combat. A card wired to the wrong helper
would still resolve and still look right on screen.

### Attack / defence dice
Sorcery skill (+ 2 if Astral Combat spec), or **defaulting** (interactive — see §9, linked attribute = Willpower).

**In:** Sorcery 5, no spec → **5 dice**, TN 4. No Sorcery → the Default dialog opens; **both sides**
are prompted (attacker first, defender second) when both lack Sorcery. Choosing Attribute → WIL 4
gives **4 dice**, TN **8** (4 + 4), astral pool **0**.

### TN: 4 (both sides)

### Damage
Unarmed: Charisma + M Stun
Armed (focus): Charisma + weapon focus damage code

**In:** CHA 4 → bare astral damage `4M Stun`.

### Net hits → staging
Same as physical melee — every 2 net hits = +1 stage.

### Soak
Loser rolls Willpower vs TN = winner's Charisma.

**In:** Winner CHA 5 → soak TN **5**.

---

## 17. Astral Modes (Awakened characters only)

Set on the Magic tab. Only one active at a time; clicking active button deactivates.

| Mode | Badge in tracker | Initiative formula |
|---|---|---|
| Physical Plane | Grey "Physical" | Normal |
| Dual Natured | Amber "Dual Nat." | Normal |
| Astral Projection | Purple "Astral" | INT + 20 + 1d6 |

- Clicking Astral Projection on a character with INT 5 → initiative card shows base **25 + 1d6**.

---

## 18. Matrix

### Orthodox packs, shown by ruleset — `feature/orthodox-packs` · 2026-09-14
`sr3e-sr3-odm-cyberdecks` (8 decks, SR3 p.207/304) and `sr3e-sr3-odm-programs` (22 utilities,
pp.220-222), built by `tools/build-odm-packs.mjs` and shown only under the Orthodox Matrix ruleset;
the Defragged decks and programs only under Defragged. `tests/odm-packs.test.mjs`,
`tests/source-books.test.mjs`. Written to the install and the manifest synced on 2026-09-14 —
**restart Foundry fully** before walking these.
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* Matrix Ruleset = Defragged → the Compendium sidebar's Matrix → Cyberdecks folder shows only the Defragged pack; Orthodox packs absent.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* Switch to Orthodox (reload) → the folder shows *Cyberdecks (Orthodox)* and *Programs (Orthodox)*, not the Defragged ones.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* Orthodox, a decker's Matrix tab → pick a cyberdeck → the 8 stock decks; pick Fairlight Excalibur → MPCP 12, Hardening 6, 3000/5000 Mp, I/O 600, Response 3 fill in.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* Orthodox → add a program → the 22 utilities, Attack at four levels; Track shows multiplier 8.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* Open *Fairlight Excalibur* from the pack → the Book / Page box reads *SR3 p.207 · SR3 p.304*; *Track* reads *SR3 p.221*.

### The ten-row sheaf, Dumpshock on a crash, Orthodox IC on play hosts — TODO 128 · `claude/matrix-gaps-0-9-0` · 2026-11-19
Unit and source-level cover: `tests/sheaf-steps`, `dump-shock`, `orthodox-sheaf`, `matrix-gaps-wiring`; 18 mutants. These need a
live pass (join as **mcp-api**; the active GM's tab must be reloaded; a Defragged and an Orthodox world — Orthodox needs the
setting changed and a full restart).

**Ten-row sheaf (Defragged · MDF p.23-24)**
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* A host with no sheaf → Security Sheaf tab → *Add Default Security Sheaf (9 steps + Convergence)* → ten rows; the tenth reads **C**, has a gold edge and the Convergence text (dumped + Dumpshock, Overwatch Division, security team).
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`; the generator called, not its window)* 🎲 Generate Host (Defragged) → its sheaf already has the ten rows.
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* An existing host with nine rows (or an untouched *TS 10*) → after a reload (migration 0.9.0) → the tenth row is Convergence; a host whose tenth row you had typed in keeps your text; a second reload changes nothing.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`; from nine, by one failed test)* Fill the host's Overwatch to 10 (failed Hacking tests, or the 💥 crashed button ten times) → a GM-only whispered Convergence card lists the three options, then a public **Convergence Dumpshock** card for the decker.

**Dumpshock (MDF p.26-27)**
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* A decker in **VR-Hot**, linked to a host of System Rating 7 → fill their cyberdeck's Matrix Condition Monitor to 10 → one card, *Persona crashed — Dumpshock*: **7S Physical**, a Resist (Willpower) button, and the "+2 to all target numbers for 10 minutes" line. Resist rolls; no damage is applied by itself.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* Same in **VR-Cold** → **Stun**. In **Tortoise** or **AR** → the card says the user is immune and offers no roll (the +2 line remains).
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`; the monitor set, not clicked)* Untick a box and tick it again to 10 → a new crash card; clicking a box that is already full, or saving with the monitor at 10, posts nothing.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* A decker with no host linked → Power reads 6 and the card says so.
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* The manual ⚡ Dumpshock button on a Tortoise decker → immune, not Stun (this was wrong before).
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* **Orthodox world:** fill a decker's Matrix Condition Monitor to 10 by hand → one Orthodox dump shock card (Stun, Power = the host's Security Value, level by code). Assign IC damage that fills it → still exactly **one** crash card (the IC handler's own).

**Orthodox play hosts (SR3 p.211-212)**
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* 🎲 Generate Host (Orthodox) → code/difficulty/Security Value/subsystems as before; Create → the host sheet lists IC (Green: 5 — two no-alert Probe/Scramble/Tar Baby, two on Passive alert, one on Active alert) and Trigger Steps (tally and event) with *Passive Alert* on the third and *Active Alert* on the fifth step; no IC deployed.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Each IC actor exists, rated from the Security Value − 2 up to the Security Value, reactive ones with *proactive* unticked.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* A Blue host → 3 IC, no active alert; a Red host → 7 IC, three on active. Tallies climb by 5-7 (Blue) … 2-4 (Red).
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* 🎲 Test Scenario (Orthodox) → the first IC is deployed and the decker is logged in, VR-Hot.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Delete the generated actors afterwards (flag `generated`).
### Orthodox user mode and the Orthodox IC attack card — `claude/orthodox-matrix-fix` · 2026-11-19
Unit and source-level cover: `tests/orthodox-mode`; 6 mutants. **Neither the Orthodox User mode selector nor the IC attack card was ever
exercised live** — these steps are the first pass. Orthodox needs the world on `matrixRuleset` 'orthodox' and a full restart; join as
**mcp-api** (GM) and **Player2** (a decker); reload the active GM's tab first.

**User mode selector and Log On / Log Off (MDF p.10)**
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* A decker's Orthodox Matrix tab → *Current Run* shows **User mode** with none / Tortoise / AR / VR-Cold / VR-Hot; picking VR-Hot saves and survives a re-render.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* 📡 *Set Host* → the Log On dialog has a **User mode** picker, defaulting to VR-Hot (or the mode already set); Log On → the host is linked, the mode is set, and the token shows the VR status for VR-Cold/VR-Hot.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* ✕ *Log Off* → host cleared **and** the mode back to none, the VR icon gone.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Roll initiative: **VR-Hot** → card says *Orthodox Matrix Init* (REA base + Response ×2, 1 + Response dice); **VR-Cold**, **Tortoise**, **AR**, or none → the decker's own initiative.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* Same decker, Orthodox: **VR-Cold**, then **AR**: no Hacking Pool, and the Matrix tab says *only a hot ASIST interface gives one (Matrix p.26)*. **VR-Hot** brings it back.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* **Migration** (0.9.0, needs the release bump or `game.sr3e.SR3EMigrations.force()`): an Orthodox decker with deck stats, logged on, no mode → VR-Hot after the reload; one with Tortoise saved keeps it; one between runs (no host) gets nothing; running it again changes nothing.

**Orthodox IC attack card (SR3 p.212, p.222-224)**
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* A host with Security Value 6 (Green) and an IC with `activeHostId` set; a decker logged on to that host. On the IC's sheet (or the combat tracker card) → attack → the setup dialog lists the deckers **on that host** first, shows IC attack pool = Security Value d6, TN by code (Blue 6 · Green 5 · Orange 4 · Red 3), base damage = rating + level (Blue/Green M, Orange/Red S).
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* Post Card → a two-corner card: the IC corner is the GM's, the decker corner is the decker's. The decker's dice are seeded from their Cybercombat rating and a *Hack pool* box (starts 0, max = available pool). The GM cannot edit the decker's half.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Both Submit → one Resolve; the decker's Hacking Pool is spent only by what the **decker** submitted (check the pool before and after).
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* Result card: hits vs hits, ties and fewer go to the decker (*evades*); a win stages up 1 per 2 net successes → *Assign N boxes to the decker's Matrix CM*; clicking it fills the monitor.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Fill the monitor to 10 through that button → one *Cyberdeck Crashed* card with Orthodox dump shock (Stun, Power = Security Value, level by code); on a world with the gaps branch merged, still exactly **one** crash card.
- [x] *(settled by TODO 388: the icon does roll Damage Resistance, §147)* Open question to settle against SR3 pp.222-224: the card goes from hits straight to boxes with **no damage-resistance test for the decker** — check the book and whether one is owed.

### Orthodox Hacking Pool limits and tar IC — TODO 372 · `claude/cranky-ptolemy-43adeb` · 2026-12-12
Unit and source-level cover: `tests/hacking-pool`, `orthodox-tar-ic`; 5 mutants. **Not yet walked live.** Needs a **full Foundry
restart** (two new data fields) and an Orthodox world; join as **mcp-api** (GM) and **Player2** (a decker); reload the active GM's tab.

**Hacking Pool (SR3 p.44)**
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* A decker with INT 6, MPCP 8 (pool 4) and Computer 2 → 💻 System Test: the pool field reads *0-2* with the "Capped at 2" line; typing 4 spends 2.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* ⚔ Cybercombat: utility rating 1 → the pool field's ceiling is 1; raise the rating to 3 → ceiling 3. Typing more than the rating spends only the rating, with a notice.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* IC attack card: the decker's corner offers no more Hack pool dice than their Cybercombat rating (0 without the skill), and charges no more than that.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* User mode **Tortoise** → the Matrix tab says why there is no Hacking Pool, the pool reads 0 and every dialog offers 0. Back to VR-Hot → the pool returns, spent dice still spent.

**Tar Baby and Tar Pit (SR3 p.228-230)**
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* IC sheet → type **Tar Baby** → a *Targets utility type* picker appears; set *operational*. Killer → no picker.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* ⚔ Roll Attack → the dialog lists the decker's rated utilities, operational ones first, others and Armor / Sleaze marked ⚠. No damage anywhere.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* IC wins → *crashes* card: Player2 (and the GM) can click *Mark … crashed*; Loaded Programs shows ⚠ crashed and ↻ Reload, which clears it. The GM's *undeploy* button removes the IC from the cybercombat target list; Player2 cannot click it.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Utility wins (or ties) → *holds* card; only the GM sees the whispered Sensor Test line.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* **Tar Pit**, IC wins → a *Tar Pit Test (GM)* button, also in the ⏳ panel; it rolls IC Rating dice vs MPCP + Hardening. 0 successes → *Mark crashed*; 1+ → *Mark corrupted*, which marks **every** program of that name.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* ↻ Reload on a corrupted program while still logged on → a warning, and it still reloads.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* A TN of 7+ on either side → the ⏳ explosions card waits for both 💥 before the result posts.

### User modes (Matrix tab)

| Mode | Initiative formula | Notes |
|---|---|---|
| Tortoise (TRM) | REA + woundMod + 1d6 | +2 TN to all Matrix actions; wired reflexes apply |
| AR | REA + woundMod + 1d6 | Wired reflexes apply |
| VR-Cold | REA + woundMod + 1d6 | Wired reflexes apply; dumpshock = Stun |
| VR-Hot | (REA_base + woundMod + Response×2) + (1+Response)d6 | Wired reflexes excluded; Response replaces them; dumpshock = Physical |

### Hacking pool
Formula: `⌊(INT + MPCP) / 3⌋` — displayed on sheet when cyberdeck is equipped.

| INT | MPCP | Expected Pool |
|---|---|---|
| 6 | 6 | 4 |
| 5 | 9 | 4 |

### IC wound track
IC soak roll result → **💉 Assign \<Level\> Matrix Wound to [IC name]** button → updates IC `system.woundValue`.

IC and agent wound max = 10 boxes (Matrix Defragged). Hitting max = destroyed.

---

## 19. Matrix Combat — Cybercombat (Decker attacks IC/Agent)

**Prerequisites:** Decker must be connected to a host (User Mode button → host selection dialog). IC must be deployed from a host sheet. Both must share the same `activeHostId`.

Flow: Cybercombat button on decker sheet → **target dialog** (lists all actors on same host) → **two-corner card** posts → each side submits its own corner, last submission resolves → both wave cards posted → result card. See the ⚠ note in §6.

### Boxing card layout

Both attacker (Decker) and defender (IC/Agent) shown side-by-side. Each corner is editable **only by that side** (the GM sees both) and has:
- **Skill** dice (pre-filled from skill rating; if no Cybercombat skill, the **interactive Default dialog** opens first — see §9 — and pre-fills the chosen pool)
- **Pool** (hacking pool, 0 to available; 0 for IC/Agent side; **0** when defaulting to an attribute)
- **TN** (pre-filled 4, + MCM penalty for decker, + the chosen default TN modifier)
- **Damage** code (editable text)

Firewall and soak pool shown read-only in each corner for reference.

### TN is always 4

**In:** Decker cybercombat skill 5, TN pre-filled **4** → **Out:** boxing card shows 4 in TN field.

### Decker damage code

| Condition | Damage code |
|---|---|
| Has an Attack utility (by name; Browse, Decrypt etc. never) | `${currentRating or rating}` + the level it was bought at |
| No such program (fallback) | `${deck.MPCP}L` |

**In:** "Attack" with Multiplier 4 and Rating 5 → damage `5S` pre-filled. No attack utility, MPCP 8 → damage `8L`.

### Attack utilities do damage at the level bought (MDF pp.29-30)
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* Drag the pack's **Attack** (Multiplier 0) onto a decker, rating 6. ⚔ Cybercombat: the dialog asks for the Damage Level (Light preselected) and says why; pick Serious → the card's damage reads `6S`.
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* A decker with only Browse or Decrypt attacks with `(MPCP)L`; rolling Browse from the Matrix tab shows successes only, no IC target.
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* A program named **Black Hammer**: the card's hit reads Biofeedback and offers the Willpower soak (VR-Hot Physical, VR-Cold Stun, AR immune); against IC it says there is no user.
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* Roll an Attack program from the sheet with a host Alert up: the window starts at **TN 4** (plus your own deck damage), and the Alert adds nothing.
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* An agent whose operator has an Attack utility uses it, with the same level question on the agent's ⚔.
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* A program rolled from a utility slot keeps its multiplier (x3 reads Moderate).

### MCM penalty pre-applied to decker TN

| MCM boxes | TN penalty |
|---|---|
| 0 | 0 |
| 1–2 | +1 |
| 3–5 | +2 |
| 6–9 | +3 |
| 10 | +4 |

**In:** 6 deck damage boxes → decker corner TN pre-filled **7** (4+3).

### Tri-state outcome (result card after the exchange resolves)

**Attacker (decker) more hits:**
- Net hits staged into decker's damage code
- **Out:** IC/Agent gets **💻 IC Name: Resist Matrix Damage (Rating N)** button
- Soak TN = `max(2, Power − IC Firewall)` where IC Firewall = host's Security Threshold

**Defender (IC/Agent) more hits:**
- Net hits staged into defender's damage code
- **Out:** Decker gets **🛡 Decker Name: Resist Matrix Damage (MPCP N)** button
- Soak TN = `max(2, Power − Decker Firewall)` where Decker Firewall = own deck's Firewall attribute

**Tie:**
- **Out:** "Tie! X vs X — no damage dealt."

### Net hit staging

| damage code | Net hits | Staged result |
|---|---|---|
| 6S | 0 net | 6S (unchanged) |
| 6S | 2 net | 6D |
| 6L | 4 net | 6S |

### Soak pool — IC soaks with IC Rating (not System Rating)

**In:** IC Rating 5, soak TN 4 (Power 6, host threshold 2) → **Out:** soak card pre-filled pool **5**, TN **4**.

### Soak pool — Decker soaks with MPCP

**In:** Decker MPCP 8, soak TN 3 (Power 5, Firewall 2) → **Out:** soak card pre-filled pool **8**, TN **3**.

### Hacking pool

Decker allocates hacking pool dice in their own corner's Pool field. Spent when the exchange resolves.

**In:** Hacking pool 4, enter 2 in Pool field → pool reads **2** after roll.

---

## 20. Matrix Combat — IC/Agent attacks Decker

**Prerequisites:** IC must be deployed from the host sheet (sets `deployed: true` and `activeHostId`). Agent must be added to the host's Active Agents (sets `activeHostId`). Decker must be connected to the same host. Target list = all actors sharing the same `activeHostId`.

Flow: IC/Agent Attack button → **target dialog** (host-based list) → **two-corner card** posts → each side submits its own corner, last submission resolves → result card. See the ⚠ note in §6.

### Boxing card — IC/Agent side

- Skill = IC/Agent `rating` dice, TN 4
- Hacking Pool = 0 (IC/agents don't have hacking pool)
- Damage = IC's `system.damage` field, else its stat block's code (`(Rating)L` for an unknown type)

### IC damage code

| IC has `system.damage` set | Damage used |
|---|---|
| Yes (e.g. `6M`) | `6M` |
| No | the stat block's level at the IC's Rating, else `(Rating)L` (e.g. Killer 5 → `5S`, ARis 5 → `5L`) |

### Agent attack flow (auto-selects best program)

Agent's Attack button → target dialog → boxing card. The agent attacks with its own Attack utility, else (Rating)L; a shared deck utility takes over only when it is at least as good in rating and level. Damage code pre-filled in the boxing card and editable by GM.

**In:** Agent with operator whose deck has "Attack" (Rating 4) → boxing card damage pre-filled `4S`. GM can edit before rolling.

### IC deployment flow

Host sheet → Security Sheaf tab → Trigger Step → **⚔ Deploy** button (or Stocked IC → **⚔ Deploy to Encounter**) → IC added to combat + `deployed: true` + `activeHostId` set → IC now appears in matrix target lists.

IC sheet shows **⚔ Deployed** badge and host name. **✕ Clear** button resets deployment for reuse.

**In:** Agent with no Attack programs on operator's deck → dialog skipped, damage falls back to `${agentRating}L`.

**In:** Agent with no operator linked → damage falls back to `${agentRating}L`.

### Boxing card — Decker side (defender)

- Skill = decker's Cybercombat (or the interactive Default dialog — see §9 — when no skill)
- Hacking Pool = available hacking pool (0 to max; **0** when defaulting to an attribute)
- TN = 4 + MCM penalty + chosen default TN modifier
- Damage = decker's own attack program or MPCP-L (for counter-attack)

### Firewall reference

| Side | Firewall source (soak TN reduction) |
|---|---|
| IC | Host's Security Threshold |
| Agent | Operator's cyberdeck Firewall, else the host's Security Threshold |
| Decker | Own cyberdeck Firewall attribute |

### Tri-state outcome (same result card as §19)

- Attacker (IC/Agent) more hits → decker soaks with MPCP
- Defender (decker) more hits → IC/agent soaks (IC: System Rating; agent: Rating)
- Tie → no damage

---

## 21. Matrix Combat — Program Degradation (Agents)

### Setup

- Operator actor with cyberdeck equipped
- Deck has an Attack program with `degradable: true`, `rating: 3`, `currentRating: 0` (initial — means "use base rating")
- Agent actor with `operatorActorId` set to operator

### Effective rating rule

| `currentRating` | Effective rating used |
|---|---|
| 0 (never degraded) | `rating` (base) |
| > 0 | `currentRating` |

### On each use — decrement

After agent attack roll resolves (regardless of hit count):
- If program is Degradable, `currentRating` decrements by 1
- Amber chat card: **💻 Program Degraded — [Name]: Rating 3 → 2 (on [Operator]'s deck)**
- Both decker and agents using the same deck now see effective rating **2**

**In:** Attack (Degradable, Rating 3, currentRating 0) used → **Out:** currentRating set to **2**, degradation card posted.

### Use sequence

| Use # | currentRating before | Effective rating | currentRating after |
|---|---|---|---|
| 1st | 0 | 3 | 2 |
| 2nd | 2 | 2 | 1 |
| 3rd | 1 | 1 | crash |

### Crash at Rating 1

When effective rating = 1 and the program is used:
- Program item **deleted** from operator's items
- Red chat card: **💻 Program Crash — [Name]: Rating 1 degraded to 0, removed from [Operator]'s deck**
- Program no longer appears in Attack Utility dialog for any agent

**In:** Attack (Degradable, currentRating 1) used → **Out:** item deleted, crash card posted, agent attack falls back to `${agentRating}L` on next attack.

---

## 22. Matrix — Firewall as Armor (Summary)

| Actor type | Firewall source | Soak pool |
|---|---|---|
| Decker (character/NPC) | Own cyberdeck `firewall.base` | MPCP (`mpcp.base`) |
| IC | Host's `securityTierThreshold` (IC lives on a host) | IC `systemRating` |
| Agent | Operator's cyberdeck `firewall.base` (agent lives on a deck) | Agent `rating` |

Soak TN = `max(2, stagedPower − Firewall)`.

**In:** Staged power 8, Firewall 3 → TN **5**. Staged power 4, Firewall 6 → TN **2** (min).

---

## 23. Matrix — Hacking Action (3-step threshold check)

Flow: Hacking Action button → host / TN / threshold / pool dialog → roll → threshold check.

**Defaulting:** with no Hacking/Computer skill the **interactive Default dialog** (see §9) opens
before the action dialog; the chosen pool / TN modifier / pool-allowed are then baked into the
dialog. Applies to the Hacking Action, node-prompt, and program-roll dialogs alike.

### Security Tiers

| Tier | Threshold | Description |
|---|---|---|
| Ivory | 0 | No security |
| Blue | 1 | Low security |
| Green | 2 | Standard |
| Orange | 3 | Challenging |
| Red | 4 | Threatening |
| Black | 5 | Dangerous |
| Ultraviolet | 6 | Deadly |

### Threshold check

- successes ≥ Security Threshold → action proceeds (chat card shows success)
- successes < Security Threshold → action fails + Overwatch +1

**In:** Hacking 5, TN 6, threshold 2. Roll 3 successes → threshold met, action proceeds. Roll 1 success → fail, Overwatch increments.

### Overwatch track

Each failed threshold check increments the host's `system.overwatchCurrent`.

**In:** Overwatch at 3, fail → reads **4**. At 9, fail → reads **10** and Convergence triggers.

### Convergence

Overwatch 10 → red **⚠ CONVERGENCE** card posts:
- Dumpshock attack on decker: Power = host System Rating
- Damage type: Stun (VR-Cold) or Physical (VR-Hot)
- Soak card posted with Body dice

**In:** Host System Rating 8, decker in VR-Hot → Convergence posts `8M Physical`, Body soak card.

---

## 24. Matrix — Dumpshock

Manual trigger via dumpshock button (or auto from Convergence).

| Decker mode | Damage type |
|---|---|
| VR-Cold | Stun |
| VR-Hot | Physical |

Power = host System Rating (selected in dialog or set automatically from Convergence).

**In:** System Rating 6, VR-Cold → `6M Stun` soak card. VR-Hot → `6M Physical` soak card.

Soak: Body dice vs TN = Power (no armor reduction for dumpshock).

---

## 25. Vehicles

### Damage track
All vehicles have a fixed **10-box** damage track regardless of Body. DESTROYED badge appears when all 10 are filled.

**In:** Vehicle with Body 2 → track still shows **10 boxes**.

### Vehicle initiative
Confirm the correct formula fires based on `vcrMode` / `controlledBy` fields on the vehicle actor.

| Mode | Expected formula |
|---|---|
| VCR (jumped-in) | Rigger REA + VCR level, (1+VCR)d6 |
| RCD (remote) | Rigger REA, 1d6 — or the VCR formula when the rigger has a VCR (captain's chair, SR3 p.154) |
| Auto (no pilot) | Pilot rating, 2d6 |

### Mode sync — actor sheet and vehicle sheet must agree
Mode is stored on the vehicle actor (`system.vcrMode`, `system.controlledBy`). Both sheets read from and write to the same data.

- Set VCR on the actor sheet vehicle tab → open vehicle sheet → VCR button is highlighted.
- Set RCD on the vehicle sheet → switch back to actor sheet → RCD button is highlighted.
- Activating VCR on one vehicle in a multi-vehicle list → all other vehicles switch to RCD automatically.
- Entering VR-Cold or VR-Hot on the actor → any vehicle in VCR mode drops to RCD automatically.

### Link Existing
`+ Link Existing` dialog only shows in-world vehicle actors. Compendium-imported templates (isTemplate flag) must **not** appear.

### Create & Link
`+ Create & Link` dialog has a **Source** dropdown:
- First option "-- Create blank --" → shows name input → creates a new blank vehicle actor.
- Subsequent options are compendium entries (sr3e-vehicles, sr3e-drones, etc.) grouped by pack → creates a world actor from that entry with isTemplate cleared.

In both cases the new actor is linked to the rigger and opens its sheet.

### Vehicle soak TN
Formula: `Damage Power` (no armor reduction for vehicles).

**In:** Power 9 → soak TN **9**.

### Assign Damage (vehicle)
**🩸 Assign \<Level\> Wound to [VehicleName]** → updates `system.damage.value`. Capped at **10**.

### Vehicle targeting TN
Formula: `max(2, Signature − Sensor rating)` (or − VCR level if jumped in).

**In:** Target Sig 4, Sensor 2 → TN **2**. Sig 4, Sensor 6 → TN **2** (min).

### Chase vehicle rows (SR3 p.140)

- [x] *(live 2026-12-28, `tests/e2e/pistols-and-cards.spec.mjs`)* Add a boat actor to a chase: its type starts on Small Motorboat (0); a ship on Yacht (-10). The list has Racing Boat, Semiballistic -25, Small Airplane, Ultra-light, Tracked Vehicle, Tractor Trailer and Train/Monorail, and picking one changes the Maneuver Score.

### Chase — quarry & auto-distance
Open **🚗 Chase Scene** (Rollable Tables tab). Add 2+ participants with vehicles + speeds.
- Tick **Quarry** on one → its Distance box fades/locks (distance 0) and the checkbox clears on any
  other vehicle (exactly one quarry).
- Set quarry Speed 250 km/h, a pursuer Speed 275 km/h, pursuer Distance 350 → **Next Turn** →
  pursuer closes by the speed difference; chat card reports e.g. "… → Xm behind (closing)".
- Quarry faster than a pursuer → that pursuer's distance grows (opening); distance passing 0 → flips
  to "Xm ahead". No quarry set → card notes distances weren't auto-updated.

| Check | Expected |
|---|---|
| Tick Quarry on B while A is quarry | A unticks; only B is quarry |
| Quarry box | faded/disabled, distance 0 |
| Pursuer faster, Next Turn | distance decreases (closing), reported on card |
| Quarry faster, Next Turn | distance increases (opening) |
| Sign convention | + = behind, − = ahead |

---

## 26. Pool Refresh

### Combat pool
End combat → GM prompted "Refresh all combat pools?" → Yes clears `combatPoolSpent` on all combatants.

Mid-combat: manually via actor sheet Reset Pools button.

### Pool spending during combat
- Dodge: chosen dice deducted immediately from available combat pool.
- Attack: chosen dice deducted.
- Available = Derived pool − spent. Should never go below 0.

**Test:** Combat pool 5, spend 3 on attack → available reads **2**. Try spending 4 more → capped at **2** actually spent.

---

## 27. Damage Overflow

Physical track full (10 boxes) → additional physical damage goes to overflow. Overflow track visible on character sheet. - Passed

Stun track full → overflow goes to physical track. - Passed

When overflow matches or exceeds body attribute show 'dead' - Passed
---

## Foundry integrations (tokens / statuses / enrichers)

### Token wound bars
Newly-created character/npc tokens show Physical (bar1) and Stun (bar2) as bars that **fill as damage rises**, visible to owners on hover.
- **In:** create a new character, drop a token → hover shows two bars. Tick 3 physical boxes → physical bar ~30% filled. (Existing pre-update actors need their prototype token bars set manually.)

### Status icons
- **Auto-synced:** toggling Astral Projection / Dual-Natured (magic tab), VR-Cold/Hot (matrix tab), or Full Defense sets the matching token status icon automatically; clearing removes it. **In:** set Astral → token shows the aura icon; switch to Physical → icon gone.
- **Manual:** the token HUD status palette includes Sustaining a Spell, Full Defense, Dumpshocked (GM toggles).

### Auto-defeated
- **In:** fill a combatant's physical or stun track → in combat, the combatant is marked **defeated** (skull in tracker) and the token gets the unconscious icon. Heal below full → defeated clears.
- **In:** physical full AND overflow ≥ Body → token shows the **dead** overlay.

### Text enrichers (Biography / Notes)
The Bio tab shows Background/Notes as read-only **enriched** text — `@UUID[...]` links and inline `[[/r ...]]` rolls render and are clickable. Click **✎ Edit** to reveal the textarea; saving re-renders back to enriched.
- **In:** put `@UUID[Actor.xxx]{Mr. J}` in Background → displays as a clickable link, not raw text.

---

## GM tools — Rollable Tables tab
Chase Scene, Driving Test, Threat Clocks, Session Rewards, Chunky Salsa, Barrier Damage, Falling Damage and Escape Artist buttons now live on the **Rollable Tables** sidebar tab (not the combat tracker). Chase Scene, Driving Test & Threat Clocks show for all players; the rest are GM-only.
- **In:** open Rollable Tables tab → buttons appear below the header. **Driving Test** → prompts for vehicle + driver, then the usual driving-test dialog. Same dialog opens from each vehicle sheet's Driving Test button.

### Threat Clocks
- **In:** GM clicks **🕐 Threat Clocks** → **+ Add Clock** → a new 6-segment clock appears (default
  color cycles through a small palette). Click wedge 3 → fills to 3/6; click **+** → 4/6; click **−**
  → 3/6. Edit the name field, change Segments to 8 (box re-renders an 8-wedge dial, fill clamps to
  the new max), pick a color, tick **Visible to players**.
- **In:** a player opens the same **🕐 Threat Clocks** button → sees only the one clock marked
  visible, read-only (no wedge clicks, no +/− steppers), showing "4 / 8". A second hidden clock the
  GM also created does not appear in the player's view at all.
- **In:** with two clients open (GM + player), GM clicks a wedge → the player's already-open Threat
  Clocks window updates immediately without needing to reopen it (world-setting sync via the
  `updateSetting` hook).
- **In:** GM clicks 🗑 on a clock → it's removed from both the GM and player views on next render.

### Driving Test pool & TN (SR3 p.134)
Base **TN = Handling**; TN modifiers via dropdowns (unfamiliar +1, stress, size +2/+3, weather +2/+4, terrain −1/0/+1/+3, combat +2, datajack −1, **VCR −2×rating**). The dice **pool** auto-composes (and is editable):
- **Vehicle Skill + Autonav** out of combat.
- **Action During Combat** selected → Autonav drops (pool = Skill), TN +2.
- Driver with a VCR, **Using VCR** selected → Autonav dropped, **Control Pool = Vehicle Skill** added, TN −2×VCR.

**In:** Skill 4 / Autonav 2, no VCR, not combat → pool **6**, TN = Handling. Tick combat → pool **4**, TN +2. VCR 1 driver picks Using VCR → pool = **4 + 4 (skill)**, Autonav gone, TN −2.
- **In:** driver with **no matching vehicle skill** → the **interactive Default dialog** opens (§9, linked attribute = Reaction); the chosen pool/TN-mod flow through (Attribute = +4 TN; Skill/Spec = ½ rating, +2/+3 TN).

> Note: the §28/§29 references to "combat tracker sidebar" below are historical — these buttons moved to the Rollable Tables tab.

## 28. Escape Artist

Triggered via the **🔓 Escape Artist** button (Rollable Tables tab, GM only).

### Pool

| Situation | Pool |
|---|---|
| Athletics skill, no spec | Athletics rating |
| Athletics + Escape Artist spec | Athletics rating + 2 |
| No Athletics (defaulting) | interactive Default dialog — see §9 (linked attribute = Body) |

### Restraint TN table

| Restraint | TN |
|---|---|
| Ropes | 4 |
| Handcuffs | 6 |
| Straitjacket | 8 |
| Containment Manacles | 10 |

TN modifier field in dialog: positive values reduce TN (e.g. Pain Resistance levels). Effective TN is clamped to minimum 2.

### Success

**In:** Athletics 5 (Escape Artist spec), Handcuffs (TN 6), no modifier → **7 dice vs TN 6**.

1 success → escaped in **30 min** (5 × 6 ÷ 1). 3 successes → **10 min** (30 ÷ 3, rounded up).

### Failure

0 successes → chat card reads "Cannot try again for **30 minutes**" (5 × 6).

### Defaulting

**In:** No Athletics → preview shows "defaulting — choose at roll". On 🎲, the Default dialog
opens (linked attribute = Body). Choose Attribute → Body 4 → pool **4**, Ropes effective TN
**8** (4 + 4). Choosing Skill/Spec uses ½ rating, +2/+3 TN.

### Pain Resistance modifier

**In:** Handcuffs TN 6, adept with 3 levels Pain Resistance → TN modifier +3 → effective TN **3**.

---

## 29. Falling Damage


Triggered via the **🪂 Falling Damage** button (Rollable Tables tab, GM only).

### Damage calculation

| Distance | Power (dist÷2) | Level |
|---|---|---|
| 1–2 m | 1 | L |
| 3–6 m | 2–3 | M |
| 7–20 m | 4–10 | S |
| 21+ m | 11+ | D |

Impact armour reduces Power by `⌊Impact÷2⌋` before the Athletics test.

**In:** 10 m fall, Impact armour 4 → Power `5 − 2 = 3`, Level S → base damage code **3S**.

### Athletics test

Pool = Athletics rating; if no Athletics skill, the **interactive Default dialog** opens (see §9).
TN = distance in metres (+ chosen default TN modifier). Each success reduces Power by 1.

**In:** Athletics 4, distance 10 → 4 dice vs TN 10.

**In:** No Athletics → Default dialog → Attribute Body 4 → pool **4** vs TN **14** (10 + 4).

### Athletics negates all damage

**In:** Power 2 after armour, Athletics roll 3 successes → Power reduced to 0 → chat card reads "Athletics negates all damage", no soak card posted.

### Soak card

After the Athletics roll, a standard Resist Damage soak card posts for the faller using Impact armour (not Ballistic).

**In:** Final power 3S → soak card shows TN = `max(2, 3 − Impact)`, Body dice editable.

### No armour → armour reduction 0

**In:** 6 m fall, no armour → Power 3, no reduction → base 3M → soak card posts for 3M.

---

## 30. Matrix — Node Tracking (Character / NPC Sheet)

The Matrix tab shows a node-tracking section when the actor is connected to a host (`activeHostId` is set).

### Current node selector

A dropdown lists all nodes on the active host. Selecting one stores `system.currentMatrixNode`.

**In:** Decker connected to a host with nodes SAN, SPU, DS → dropdown shows those three → select DS → `currentMatrixNode` saved.

### Mark chips

Each mark is stored as a node ID. Chips display the node's abbreviation in green.

- **+ Mark** button → dialog lists all host nodes → select one → chip appears.
- **✕** on a chip → removes that mark.

**In:** Decker has no marks → add mark on SPU → green "SPU" chip appears.
**In:** Remove that chip → chip disappears, `matrixMarks` array is empty.

### Auto-mark on Access Node success

When a Hacking Action roll succeeds AND the prompt has `grantsAccess: true` (the Access Node prompt), a mark is automatically added for the current node.

**In:** Decker in SPU, clicks "Access Node" Use button, rolls enough hits to meet Security Threshold → green "✓ Mark Granted — SPU" card posts + SPU chip appears on sheet.

### Requires-mark prompt

If a node prompt has `requiresMark: true` and the decker has no mark on that node, a confirmation dialog appears before the roll.

**In:** Decker in DS with no mark, clicks "Duplicate / Download" Use button → dialog asks "This action requires a mark on this node. Proceed anyway?" → Cancel aborts roll, OK proceeds.

### Link Lock

Checkbox stored as `system.linkLocked`. No automated effect yet — GM reference flag.

---

## 31. Matrix — Node Prompts (Use Buttons)

Each node on a host has a `prompts[]` array. When a decker is in that node, the prompts list is shown on the Matrix tab.

### Prompt badges

- **OW↑** badge (amber) = `overwatchOnFail: true` — a failed threshold check increments Overwatch.
- **+mark** badge (green) = `grantsAccess: true` — a successful Access Node roll auto-marks the node.

### Use button — Hacking prompt (`overwatchOnFail: true`)

Fires `rollPool` with `isHackingActionRoll: true`. Standard hacking flow: threshold check, overwatch on fail, auto-mark if `grantsAccess`.

**In:** Decker clicks Use on "Duplicate / Download" (DS node, `overwatchOnFail: true`) → dialog to set TN and hacking pool dice → Hacking skill + pool dice rolled vs TN → threshold checked against host Security Threshold.

### Use button — Computer prompt (`overwatchOnFail: false`)

Fires plain `rollPool` with no hacking context. No threshold check, no overwatch.

**In:** Decker clicks Use on "Host Services" (SAN node, `overwatchOnFail: false`) → dialog → Computer skill + pool dice rolled → success count shown, no security check.

### Dim prompt (requires mark, no mark held)

Prompts with `requiresMark: true` are dimmed (opacity 0.55) when the decker holds no mark on the current node. Still clickable but shows confirmation dialog first.

**In:** Decker in DS, no mark, "Access Datafile" prompt (requiresMark) → appears dim → clicking shows confirmation before roll fires.

---

## 32. Matrix — Security Sheaf Automation

When a hacking action fails the Security Threshold check, Overwatch increments. If the host has a Trigger Step whose `step` number matches the new Overwatch count, a **GM-only** whisper card appears.

### Sheaf prompt card

Card shows:
- Step description (if set)
- IC assigned to that step (names)
- Three buttons: **📢 Public**, **🔇 Silent**, **✗ No**

**In:** Decker fails hack on a Green (threshold 2) host. Overwatch was 6, now 7. Trigger Step 7 has description "Killer deployed" with Killer IC assigned → whisper card appears for GM only. Players see only the amber "⚠ Overwatch: 7/10" card.

### Public activation

Clicks **📢 Public**:
1. A visible chat card posts to all players: step number, description, IC names.
2. Each regular IC in the step is deployed to the active encounter (`game.combat`) and its `system.deployed` and `system.activeHostId` are set. `system.currentMatrixNode` is set from the IC's stocked entry `nodeId`.
3. Any Alert IC (actor `icType` starts with "alert") sets `system.alertCount` on the host instead of joining the encounter. Alert (Passive) → alertCount 1; Alert (Active) → alertCount 2.
4. The trigger step's `triggered` checkbox is checked.
5. All three buttons disable (one-shot guard).

**In:** Step 7 has Killer IC + Alert (Active) → click Public → Killer appears in encounter, host alertCount set to 2, step 7 checked triggered, public chat posted.

### Silent activation

Clicks **🔇 Silent**:
- Same deploy logic as Public (IC deployed, alert set, step triggered).
- **No** public chat card. A GM-only whisper confirmation posts instead.

**In:** Step 7 → click Silent → Killer deployed, alertCount 2, step triggered, GM sees "🔇 Sheaf level 7 activated silently." Players see nothing additional.

### No activation

Clicks **✗ No**:
- Nothing happens beyond the already-posted Overwatch increment card.
- All three buttons disable.

### Already-triggered step

If the matching trigger step is already `triggered: true`, no whisper card is posted.

**In:** Step 7 triggered in a previous turn → Overwatch reaches 7 again (impossible in normal play, but resetting overwatch manually) → no sheaf prompt appears.

### Alert IC in Active Presence tab

Alert IC that are "deployed" via the sheaf (or Deploy button) appear in the host sheet's **Active Presence → Active Agents / IC** section with "⚔ Deployed" badge, same as regular IC.

---

## 33. Host Sheet — Stocked IC Improvements

### Node assignment dropdown

Each stocked IC row has a node dropdown (pulls from host's `nodes[]`). Selecting a node stores `nodeId` on the stocked IC entry.

**In:** Stocked IC list has Killer → select "CPU" from its dropdown → on next deploy, Killer's `system.currentMatrixNode` is set to the CPU node ID.

### Deployed indicator

Each row shows `⚔` (gold) when the IC actor has `system.deployed: true`, `·` (dim) otherwise. Updates when the host sheet re-renders.

**In:** Deploy Killer from the sheaf prompt → host sheet re-renders → Killer row shows gold ⚔.

### Deploy to Encounter applies node

When IC is deployed (via sheaf prompt or ⚔ Deploy button), if its stocked entry has a `nodeId` set, `system.currentMatrixNode` is set on the IC actor automatically.

**In:** Killer stocked with node = CPU → deploy → Killer actor `system.currentMatrixNode` = CPU node ID.

### Hide All toggle — Stocked IC

👁 button in the Stocked IC section header. If any IC are visible → hides all. If all hidden → reveals all.

**In:** 4 IC visible → click 👁 → all show blur. Click again → all revealed.

### Hide All toggle — Trigger Steps

Same 👁 button in the Trigger Steps section header, same toggle logic.

**In:** 10 steps, 3 triggered (visible) → click 👁 → all blurred. Click again → all revealed.

---

## 34. Host Sheet — Operational Changes

### GM-only visibility

Non-GM users who attempt to open a host sheet see: *"Host sheets are visible to Game Masters only."* and the sheet does not open.

**In:** Player double-clicks a host actor → warning notification, no sheet appears.

### Overwatch + Alerts inline

The Alerts section has been merged into the Overwatch section header row. Alert label (Passive / Active Alert (+2 TN) / Full Alert (+4 TN)) appears to the right of the OW count, with − and + buttons.

**In:** alertCount 0 → right side shows grey "Passive" badge. alertCount 1 → amber "Active Alert (+2 TN)". alertCount 2 → red "Full Alert (+4 TN)".

Alert description (no alert / active / full text) appears below the OW track, replacing the old static OW description.

### Scroll position preserved

Clicking the 👁 eye toggle (hide/show individual or all) no longer jumps the Security Sheaf tab back to the top. Scroll position is preserved across re-renders.

---

## 35. Electronic Warfare — Flux / Footprint / ECM / ECCM / MIJI

**Adds data-model fields → needs a full Foundry restart, not just F5.** Subsections below cover the
core MIJI loop, the degradation modifiers, the Drone Comprehension Test and the IVIS Test.

### ✅ Step 3 (the MIJI contest) is AUTOMATED — `tests/e2e/miji.spec.mjs`

Two clients plus a GM. Covered there, so do not re-walk it by hand:

- **Both pools derive from their OWN rigger.** Intruder Electronics 5 (Electronic Warfare +2)
  + min(Flux 2, 7) = **9** dice; defender Electronics 3, no specialisation, + min(Flux 1, 3)
  = **4**. Deliberately different, so a card built from one rigger twice fails.
- **The TNs cross over** — intruder TN = *defender's* deck rating; Jamming's defender TN =
  *intruder vehicle's* ECM. Swapping them is invisible on screen but reverses the odds.
- **Corner ownership travels through `driverActorId`.** Each rigger's own submit button is
  enabled and the other's disabled, on both clients, with the far corner's inputs read-only.
- **An unmanned drone's corner is GM-only** (fail-closed), and the GM can complete the
  exchange on its behalf.
- **The result card credits the riggers**, who actually rolled — not the vehicle names.

`tests/ew-skill.test.mjs` pins the skill-selection rule underneath it: `Electronics B/R` and
`Electronic Intelligence` also contain "electronic", so which skill supplies the dice must not
depend on the order the sheet was built in, and the Electronic Warfare specialisation bonus
must be counted. Both were wrong until 2026-08-13.

⚠ Still needs a human: whether the card is legible, whether a locked corner *looks* locked,
and every other subsection below.

Two riggers, each with an Electronics skill specialised in *Electronic Warfare*, each linked as the driver of a vehicle.
On each rigger's **Matrix tab → Rigger — Electronic Warfare**: set Deck, Flux, Protocol Module.
On each vehicle's **Electronic Warfare tab**: set ECM, ECCM, Flux.

1. **Footprint** — Intruder deck Flux 8, vehicle Flux 6, ECM 0 → derived Footprint shows
   `⌊(8+6+0)/10⌉ = 1`. Click **↻ Recalc** → the Footprint field becomes 1. The Sig note reads
   `TN = Sig − 1`.
2. **Signal Monitor** — each channel starts **locked** (boxes + ±1 faded). Click **Infil** on
   Command → it highlights and the controls unlock. **+1** raises degradation a box (tier shows
   +1 Light → +2 Moderate at 4 → +3 Serious at 7 → Channel Lost at 10); **−1** lowers it; clicking
   a box still sets it directly. Click **Infil** again → controls re-lock but the value is kept.
   Reload the page → values + breach state persist. (Infil stays in sync with the Infiltration
   panel's breached/clear tags.)
3. **MIJI contest** — on the **defender** vehicle's EW tab click **⚡ MIJI Attack** → pick the
   intruder vehicle, **Jamming**, channel **Command**. Card shows intruder dice = EW skill +
   `min(Flux,skill)` complementary, TN = defender deck rating; defender TN = **intruder ECM**
   (switch operation to Intrusion → defender TN flips to **intruder Protocol Module** and the
   channel list narrows to System). Click **⚡ Roll MIJI Test** → both sides roll; if the intruder
   nets >0, an **Apply N degradation** button fills the chosen channel (re-click is blocked); a
   defender win posts "channel holds".
4. **Infiltration** — **📡 Attempt Infiltration** → pick intruder → rolls EW vs `6 − (Protocol −
   Deck)`; the allocation dialog lets you freely split successes **three ways** — channels (1 each),
   **time reduction** (10 ÷ spent) and **Intrusion Factor**, each its own input with a live
   spent/remaining counter. E.g. 6 successes: System (1) + 2 on time + 3 on Factor → infiltrate in
   `⌈10/2⌉ = 5` turns, Intrusion Factor 3, 0 unspent. Vehicle
   `infiltration` shows the intruder, breached channels, Factor, and the reduced turn count.
   Advancing a **combat round** decrements Turns left (GM client); the **−1** button does so
   manually. **🔍 Detect Infiltration** rolls defender EW vs Intrusion Factor.
5. **ECCM repair** — with Command at 6 boxes, click **🛡 ECCM: Command** → rolls ECCM + EW comp vs
   (attacker ECM/Protocol + 3); each success removes a box; chat shows the new total.
6. **Reduce Footprint** — **📉 Reduce Footprint** rolls EW vs (Footprint + 4); each success lowers
   vehicle Flux by 1 and recomputes Footprint.

| Check | Expected |
|---|---|
| Footprint, deckFlux 8 + vehFlux 6 + ECM 0 | 1 |
| Channel before Infil | boxes + ±1 faded/locked |
| Channel after Infil | controls unlock; MIJI also auto-sets Infil |
| Signal box 8 filled (infiltrated) | +3 Serious |
| Signal box 10 filled | Channel Lost |
| Jamming defender TN | intruder ECM |
| Intrusion / Meaconing / Interference defender TN | intruder Protocol Module |
| Intruder TN (all ops) | defender deck rating |
| MIJI net successes (intruder wins) | degradation boxes added to channel |
| Infiltration TN | 6 − (Protocol − Deck), min 2 |
| Infiltration time, 2 successes on time | ⌈10/2⌉ = 5 turns |
| Infiltration time, 5 / 10 on time | 2 turns / 1 turn |
| Complementary dice | min(Flux, skill rating) |

### Degradation effects (modifiers from filled channels)

7. **Simsense = wound-equivalent (auto).** Link a rigger as a vehicle's driver, set the vehicle
   `controlMode` to **VCR** (jumped in). Fill the vehicle's **Simsense** channel to 5 boxes
   (Moderate, +2). Now roll any skill/attribute test on that rigger → the TN is **+2** (shown in the
   roll card's modifier line, same place as wounds). Roll the rigger's (or the vehicle's) Initiative
   → base is **−2** with a "Simsense jam (2)" note. Heal Simsense to 0 → penalties vanish.
8. **Gunnery shot type.** With the vehicle's **System** channel at 7 (Serious, +3), fire a vehicle
   weapon → the dialog shows a **Shot type** select; choosing **Indirect fire (System +3)** raises
   the TN by 3 (editable); **Manual gunnery** uses the Simsense tier; **Direct** adds nothing.
9. **Channel lost.** Fill Simsense to 10 → the degradation card flags **Channel Lost** and posts a
   **Dumpshock** pointer naming the jacked rigger.
10. **Readout.** The vehicle EW tab shows an **Active Degradation Modifiers** panel listing each
    degraded channel's +N and which tests it hits (Command → Drone Comprehension/IVIS; System →
    Indirect-fire/Smartlink-cancel), with "(auto-applied)" on Simsense when a VCR rigger is jacked.

| Check | Expected |
|---|---|
| VCR rigger, Simsense 5 (Mod) → any roll | TN +2 (like wounds) |
| VCR rigger, Simsense 5 → initiative | base −2 ("Simsense jam") |
| Vehicle weapon, System 7, Indirect fire | TN +3 (editable) |
| Simsense 10 reached | Channel Lost + Dumpshock pointer |
| Simsense healed to 0 | no penalty on rolls/init |

### Drone Comprehension Test (SR3 p.157)

11. Open a vehicle → Stats tab → **📡 Drone Comprehension** (also via the vehicle token's
    satellite-dish **Vehicle Tools** HUD button → pick the tool; the same menu also offers Driving
    Test). Dialog pre-fills **Pilot dice** = Pilot Rating, **Base TN** 4, and
    **Command degradation** from the vehicle's Command channel. Tick **secondary drone (+2)** and
    watch Final TN update live. **Roll** → interactive Pilot-vs-TN card with the "0 = no
    comprehension · 1 = literal · 2+ = leeway" footer. Everything in the dialog is editable.

| Check | Expected |
|---|---|
| Default pool / TN | Pilot Rating / 4 |
| Secondary-drone tick | +2 to Final TN |
| Command channel at 5 boxes | degradation pre-fills +2 |

### IVIS Test (BattleTac, R3 p.43)

12. On a **rigger** with a Small Unit Tactics (or Vehicle Tactics) skill: Matrix tab → EW block →
    **📶 IVIS Test** (also a tower-broadcast button on that character's token HUD). Setup dialog
    pre-fills Small Unit Tactics dice + **TN 5** (+ editable System-degradation). **Roll** → on
    success, the split dialog allocates hits between **Comprehension bonus dice** and **IVIS Pool**
    (live spent/remaining). Confirm → the EW block shows **IVIS Pool value / max**; **−1** spends,
    **Clear** expires it. Advance a **combat round** → the pool refreshes to max.

| Check | Expected |
|---|---|
| IVIS dice / TN default | Small Unit Tactics rating / 5 |
| 4 successes → 1 comp + 3 pool | EW block shows IVIS Pool 3 / 3 |
| −1 button | pool 3 → 2 |
| New combat round | pool refreshes 2 → 3 (max) |
| Clear | pool 0 / 0 |
| Token HUD broadcast button | only on chars with Small Unit/Vehicle Tactics |

---

## 36. Wards (astral barriers, SR3 Core p.174 / MitS p.88-89)

### Casting
On an Awakened actor's Magic tab → **🛡 Cast Ward**: set Force, Ward Type, Area Radius (m), and an
optional **Permanent** checkbox. Confirm rolls **Magic Attribute dice vs TN = Force** (Rule of Six).

- **In:** Magic 6, default Force 6 → **6 dice vs TN 6**. 3 successes (not Permanent) → card reads
  "ward holds for **3 weeks**" and shows **🛡 Place Ward on Canvas**. 0 successes → "Ward fails to
  form — no successes." either way a **⚡ Resist Ward Drain** button appears.
- **In:** click **⚡ Resist Ward Drain** → drain card shows **TN = Force** (6 in the example above,
  *not* halved), level **L**, track **Stun** — confirm this stays Stun even if Force > Magic (RAW:
  ward drain is never physical, unlike spell drain).
- **In:** click **🛡 Place Ward on Canvas** → cursor shows the aiming circle at the chosen radius;
  left-click drops it → a new **ward** Actor + Token appears at that point, and a silvery-grey
  boundary Region is drawn around it. Open the new actor's sheet — confirm Force/maxForce match
  what was cast, Creator shows the caster's name, and the box track has **Force** boxes (0 filled).

### Attacking (breaking)
Ward sheet → **⚔ Attack This Ward**: pick an attacker + mode (unarmed astral / weapon focus /
offensive sorcery / spirit).

- **In:** declaring the attack immediately posts a whisper card "⚠ \<ward\> attacked!" to the **GM
  and the ward's creator** — confirm this appears *before* any dice are rolled, and that a player
  with no ownership of the creator's actor does **not** see it.
- **In:** Unarmed mode on an attacker with Magic 5 → damage code defaults to **5M Stun**, editable.
  Attacker rolls Sorcery (+2 if Astral Combat spec) vs **TN = ward's current Force**. 4 successes →
  staged to **5D Stun** (2 successes per stage). A **🛡 \<ward\> Resists** button appears.
- **In:** click **🛡 Resists** → ward rolls **Force dice vs TN = attacker's Magic**, reducing the
  staged level by 1 per 2 soak successes (same loop as a normal soak). Staged to nothing → "Ward
  holds — attacker bounced back!" (no damage, must win another contest). Otherwise the surviving
  level converts to boxes via the system's standard **L=1 / M=3 / S=6 / D=10** table and an
  **Assign Damage** button appears.
- **In:** assign damage that fills the box track completely → `system.damage === maxForce` →
  `system.force` derives to **0** and a "💀 \<ward\> destroyed" card posts to the GM. The ward is
  **not** auto-deleted — confirm **🧹 Dispel Ward** on its sheet still works (with a confirm prompt)
  and that it also removes the boundary marker.

### Fooling (Masking metamagic)
Ward sheet → **🌫 Fool This Ward**: pick an Initiate (their Grade is shown in the dropdown).

- **In:** Grade 3 attacker vs a Force 5 ward → attacker rolls **6 dice (2×3) vs TN 5**; ward rolls
  **5 dice vs TN 3**. More successes wins; a tie favors the ward. Confirm **no GM/creator whisper is
  posted** for this flow (unlike Attack, above) — Fooling is meant to be quiet.
- **In:** Grade 0 attacker → a warning toast appears ("no Initiate Grade — proceeding anyway") but
  the roll still happens (minimal-guardrails — GM may rule it auto-fails narratively).

### Initiate Grade field
- **In:** Magic tab → Magic Identity block → **Initiate Grade** number input, default **0**, only
  visible on Awakened actors (hidden entirely when Magic attribute is 0).

---

## Quick Sanity Numbers

Use these as fast checks with a fresh character (QUI 4, INT 3, WIL 3, STR 3, BOD 4, REA 4, MAG 0):

| Stat | Expected |
|---|---|
| Combat Pool | 5 |
| Initiative base | 4 (+ 1d6) |
| 3 stun boxes wound mod | −2 (TN +2 on all rolls) |
| Combat pool (unchanged by wounds) | 5 |
| Defaulting (INT 3, Attribute tier) | 3 dice, +4 TN, no pool (via Default dialog) |
| Soak TN (power 9, ballistic 4) | 5 |
| BF on `9M` weapon | `12S` |
| Staging: `6M` + 4 net hits | `6D` |

---

## 37. Visual / Theme refresh (Blade Runner-inspired)

Mostly visual checks — reload Foundry (CSS/JS hot-reload; no `system.json` styling change needed)
and look, rather than roll dice.

- **In:** Foundry sidebar — the **Chat** tab icon is a walkie-talkie, the **Combat** tab icon is a
  gun (not the default speech-bubble/crossed-swords). If either still shows a default Font Awesome
  icon (or, notably, a hearing-aid icon on Combat), the `::before` content codepoint regressed —
  check `#sidebar-tabs .fa-comments`/`.fa-swords` in `styles/sr3e.css`.
- **In:** any sheet header, tab label, or chat-card header renders in the condensed **Teko** font;
  body text/inputs render in **Quantico**. If both still look like the system-default sans-serif,
  the Google Fonts `@import` likely failed (no internet access from the Foundry client is the most
  common cause — confirm by checking the Network tab for a blocked `fonts.googleapis.com` request).
- **In:** sheets/dialogs/chat cards show a near-black/cream base with a blue accent (Blade Runner's
  actual UI palette) — not the navy/cyan scheme from before this refresh, and not the brighter neon
  magenta/teal scheme from partway through this refresh (both superseded).
- **In:** a roll/soak chat card with `styles/textures/sr-card-bg.webp` present shows the texture
  blended under the card content (55%-opacity dark scrim over the image); with no file at that path
  the card just shows its flat background color — no broken-image icon either way.
- **In:** roll dice — success = neon blue, fail = grey, a rolled 1 = red, a pending "6" awaiting an
  explosion reroll = solid neon blue with a **black** number (no `★` glyph on it). The "💥 Roll
  explosions" button is also neon blue, not gold.
- **In:** hovering a dice-roll icon (e.g. an attribute's roll icon) turns it **red**, not green/teal.
- **In:** Rollable Tables GM-tools row buttons and the Actors-directory "Create Actor"/"Create
  Folder" buttons/search box show the blue-accent bordered style, not Foundry's default tan.
- **In:** folder rows in any sidebar directory show as an **outline** in the folder's chosen color
  (not a solid color fill).

---

## 38. Orthodox SR3 Matrix

**Prerequisites:** Switch Configure Settings → System → Matrix Ruleset to **Orthodox SR3** and do a
full Foundry restart (not just F5). The two compendiums ship built (`sr3e-sr3-odm-cyberdecks`,
`sr3e-sr3-odm-programs`, from `tools/build-odm-packs.mjs`) and appear only under this ruleset —
confirm both are listed and populated; there is no macro to run.

### Settings warning

**In:** Configure Settings → System → scroll to Matrix Ruleset → a red bold line reads
*"⚠ Changing Matrix rules midgame could break your game."* should appear beneath the dropdown.

### Cyberdeck picker

**In:** Open a character sheet → Matrix tab → **📦 Browse Cyberdecks** → picker opens showing a
filter box and a grid (Model / MPCP / Act.Mem / I/O / Hard. / Resp+ / Cost). Type "nova" → only
Novatech decks remain. Click **Novatech Slimcase-10** → confirm → actor `system.orthodoxDeck`:
`mpcp: 10`, `activeMemory: 2000`, `storageMemory: 2500`, `ioSpeed: 480`, `hardening: 5`,
`responseIncrease: 2`.

| Field on actor | Expected value |
|---|---|
| MPCP | 10 |
| Active Memory | 2000 |
| I/O Speed | 480 |
| Hardening | 5 |
| Response Increase | 2 |

### Program picker + memory tracking

**In:** Matrix tab → **+ Browse Programs** → picker opens (Program / Category / Mult / Mem@1 / Mem@4
columns). Filter "attack" → only Attack-category programs show. Click **Attack-S** → confirm → a
`program` item "Attack-S" appears in the Loaded Programs list with Category "Attack", Rating 0, Mem
shown as `×4` (size formula: Rating² × 4).

**Edit rating:** click the Rating input for Attack-S, type **3**, press Tab/blur → `system.rating`
updates to 3; size column now shows `36 Mp` (3² × 4). Editing triggers `updateEmbeddedDocuments`,
not the form submit — confirm the sheet re-renders showing the new value.

**Memory bar:** Active Memory = 2000 (from Slimcase-10 above). Add Attack-S (r3, 36 Mp) + Armor (r4,
48 Mp, ×3) + Browse (r5, 25 Mp, ×1) → total 109 Mp — bar shows "109 / 2000 Mp used" in dim text.
Edit Attack-S rating to 20 (400 × 4 = 1600 Mp) → total exceeds 2000 → bar turns **red** and reads
"OVER CAPACITY".

**Duplicate block:** try to add Attack-S a second time → `ui.notifications.warn` fires "Attack-S is
already in your programs — update its rating directly.", no second item created.

**Delete:** item controls on each row; delete Attack-S → it disappears from the list.

### Hacking Pool formula

Formula: `⌊(Intelligence + MPCP) / 3⌋`

| INT | MPCP | Expected HP |
|---|---|---|
| 6 | 10 | 5 |
| 5 | 6 | 3 |
| 4 | 0 | 1 |

**In:** Set MPCP to 6 on an INT 5 character → Matrix tab shows Hacking Pool **3** (shown as
`available / total`). Spend 1 → shows `2 / 3`.

### Matrix Condition Monitor (decker)

**In:** Matrix tab (MPCP > 0) shows a 10-box CM track. Click box 3 → boxes 1–3 fill; TN penalty
readout shows **+1**. Click box 6 → shows **+2**. Click box 8 → shows **+3**. Click the box again
to toggle off (works like the wound track).

**L/M/S/D buttons:** click **M** (3 boxes) on a fresh track → boxes 1–3 fill. Click **S** → boxes
1–6 fill. The **Crashed!** badge appears only when all 10 are filled.

**TN penalty table:**

| CM boxes filled | Penalty |
|---|---|
| 0 | 0 |
| 1–2 | +1 |
| 3–5 | +2 |
| 6–9 | +3 |
| 10 | +4, crashed |

### IC → Decker attack

**Prerequisites:** Orthodox host sheet with Security Code and Security Value set; IC actor (type
`ic`) deployed to the host (activeHostId set); decker connected to same host.

**In:** IC sheet → **⚔ Roll Attack** → target dropdown shows the connected decker. Select them →
two-corner card posts with IC stats on one side (Rating dice, TN 4, damage code) and Decker on the
other (Cybercombat skill dice, editable HP, TN 4 + CM penalty). Each side submits its own corner
and the last submission rolls both. See the ⚠ note in §6.

**If IC wins (more hits):** net hits stage the IC's damage code upwards (every 2 net = +1 level).
Result card shows a **💻 Assign X Matrix CM damage** button. Clicking it → decker's `orthodoxMatrixCM.value`
increases by the box count (L=1 / M=3 / S=6 / D=10), capped at 10. CM track on sheet updates.

**Dumpshock at 10:** when the CM assignment hits 10 boxes, a dumpshock soak card auto-posts for
the decker (Power = host Security Value; Stun if VR-Cold/TRM/AR, Physical if VR-Hot).

**If decker wins (more hits):** result shows the net success count; GM resolves as IC damage (no
automatic IC wound assignment currently — GM adjudicates IC destruction).

**Tie:** "Tie! N vs N — no damage." result, no assign buttons.

### Settings — red warning in Configure Settings

**In:** Go to Configure Settings → System → the Matrix Ruleset dropdown should have a bold red
warning beneath it: *"⚠ Changing Matrix rules midgame could break your game."* — confirm it appears
and is not cut off or hidden by surrounding elements.

---

# Code-review findings — 2026-07-04 (statuses updated 2026-07-07)

Suspected bugs found by static code review. Each entry: what the code does, where, what should
happen, and how to reproduce. Tick each one passed/confirmed and the fix can go in.

## F1. `isLiveActor` infinite recursion (compendium-imported actors) — FIXED 2026-07-07

`scripts/sr3e.js:77-81` — the compendium-source branch called `game.sr3e.isLiveActor(a)`,
but line 83 assigns *this same function* to `game.sr3e.isLiveActor`, so it recursed forever
(RangeError: Maximum call stack size exceeded) for any actor with `_stats.compendiumSource`.
Called from most selection dialogs and the actor sheet header (`appearsInUI`), so sheets of
compendium-imported actors crashed on render.

**Fix applied (user-approved):** the branch now tests the flag —
`a.getFlag('The2ndChumming3e', 'isTemplate') === false` (hidden unless explicitly marked live;
"Mark as Live" sets the flag to explicit `false`).

**Verify:** import an actor from any compendium (e.g. Mr. Johnson's Contacts) → open its sheet →
renders normally. "Mark as Live"/"Mark as Template" toggles show/hide it in targeting dialogs.

## F2. Actor lists wider than they should be — FIXED 2026-09-14 (0.5.2)

Widened in play: *"they also show up on the rewards rollable table and a few other things they
probably shouldn't"* and *"chunky salsa lists everything, not just the actors on the scene."*
Three rules now, one per question a list answers — `tests/actor-lists.test.mjs` pins each site and
**ratchets**: every `game.actors` list in `scripts/` must use one, or be a named internal lookup.

| Rule | Lists |
|---|---|
| **No templates** — `game.sr3e.isLiveActor` (one rule; five sites used a bare `isTemplate` flag, which lets an unflagged compendium import through) | Barrier Damage · both IC pickers (deploying puts the stocked actor itself into combat) · Orthodox host pickers · Driving Test · MIJI vehicles · vehicle link · ward dialogs · matrix targets |
| **The party** — `SR3EQuery.isPlayerCharacter` | **Session Rewards** — it listed every live character, the GM's Chrome Threats and contacts included |
| **The scene** — `sceneFirst` (`scripts/data/actor-scope.mjs`): tokens on the drawn canvas, else the viewed/active scene's token documents, else everyone (theatre of the mind) | **Chunky Salsa** (unless the grenade flow passed its own list) · Barrier Damage · Falling Damage · Escape Artist · contested roll (plus the actor it was opened from; it also offered hosts, IC and vehicles) · healing medic and casters · ward attack / fool · the target pickers (which already worked this way — now the shared rule) |
| **Narrower** | Orthodox IC attack → the deckers on its host (`orthodoxRunState.currentHostId`), else every live character |

⚠ **Rosters stay world-wide on purpose** — pilot/passengers, agent operator, chase, Driving Test,
and the healing *patient* picker (downtime care is off the map).

**Walked by the agent 2026-09-14** (mcp-api): Session Rewards lists only SWAT Team Member and
Troll Street Dealer (was five); `sceneFirst` against *Test Map*'s tokens gives its four and drops
Windage; the empty active scene falls back to everyone.
- [x] **Automated — `tests/e2e/actor-lists.spec.mjs`** (the GM's Playwright client draws the canvas the
  agent's pane cannot): a disposable actor with a token on the active scene is offered by 💥 Chunky
  Salsa, and every live character with no token there is not. Passing 2026-09-14.
- [x] *(unit test `actor-lists`)* Falling Damage / Escape Artist / Barrier Damage the same (same `sceneFirst` call).

## F3. Melee boxing-card TNs omit the wound modifier — FIXED 2026-09-14 (0.5.2)

The Melee Modifiers Table (SR3 p.123) has *"Character is wounded — Damage Modifier (see p. 126)"*;
astral combat *"uses the same rules as Melee Combat"* (p.174). Both boxing cards roll through
`_rollWave`, which never adds `woundMod` — and `SR3ECombatModifiers.js` said `rollPool` did. Each
fighter's own wounds now go into their own TN (`SR3EActor.woundTN`), melee and astral, and the GM
window's note says so. `tests/melee-wounds.test.mjs` + a mutant.
- [x] **Automated — `tests/e2e/melee-wounds.spec.mjs`**: Player2's attacker with 3 Stun boxes (−2)
  attacks Player3's troll; the GM window on the GM's client starts the attacker **+2** over an unhurt
  baseline run, the defender's TN does not move, and the note reads *"… wounded +2"*. Passing 2026-09-14.
- [x] *(unit test `melee-wounds`)* The same from 🌀 astral combat (same `woundTN`).

## F4. Melee / cybercombat / contested results ignore explosion waves (TN > 6 only) — FIXED 2026-09-14 (0.5.2)

At TN 7+ (defaulting +4, a called shot +4, a System Rating of 7) the result card was posted off
the FIRST wave, so 💥 changed the dice and never the winner (the Rule of Six, SR3 p.38). Melee,
astral, contested and cybercombat now open a **⏳ card** when either side has dice to explode; its
message flag holds both sides' dice, each side's 💥 payload carries a reference to it, and a side's
final wave reports its dice to the GM (`sr3e.opposed.settle`), who serialises the writes and posts
the real result once both are in. **Not an in-memory map** as first proposed: the two sides usually
explode on different clients, so only a shared record can see both. **⚔ Resolve with the dice as
they stand (GM)** is the AFK escape. Nothing to explode → the result posts at once, as before.
`tests/opposed-explosions.test.mjs` drives it end to end through the registered handler; a mutant.

**Walked by the agent 2026-09-14** (mcp-api, a contested roll at TN 8 through real wave cards and 💥
buttons): the ⏳ card held; the attacker's two 6s exploded to 12/11, the defender's to 10; the result
(2 vs 1) posted once, **below** both wave-1 cards. The first run put it above the deciding wave —
the settle now runs after the wave card is posted.
- [x] *(live 2026-12-24, `tests/e2e/everyday-combat.spec.mjs`; the defender at TN 7 from wounds)* A real melee exchange with a called shot (TN 8) between two players: roll the 💥 on both cards → one result, after the last explosion.

**MIJI and the other silent resolvers — FIXED 2026-09-14 (0.5.2).** The maintainer: *"all explosions
should be interactive, we should wait for dice explosions to finish before queing up other things."*
Every roll that looped `_rollWave` itself now goes through `SR3EActor.rollOpposedPair` (the ⏳ card)
or `SR3EActor.rollThen` (one roll, then its next step on the final wave):

| Was silent | Now |
|---|---|
| MIJI contest · Orthodox System Test · Orthodox IC attack · Orthodox cybercombat · fooling a ward | `rollOpposedPair` — the result waits for both sides |
| MIJI infiltration (allocation dialog) · detect infiltration · ECCM repair · reduce footprint · IVIS (split dialog) | `rollThen` — the dialog / result waits |
| A spirit resisting banishment | its own wave card when it explodes; the outcome posts after |
| Chase Scene Driver Points (an Open Test, p.40) | a 💥 per wave of 6s, for the user who rolled; Driver Points land after the last |

Nothing to explode → exactly as before, no extra cards. `tests/interactive-explosions.test.mjs` (58
assertions, through the real registry and settle handler) + the `next-step-before-the-explosions` mutant.

**Walked by the agent 2026-09-14** (mcp-api): Reduce Footprint at TN 8 through `rollThen` — one wave
card with a 💥, Flux untouched; the click exploded the 6 to 10, then the result card posted below it
(Flux 20 → 19, restored after). A MIJI pair at TN 8 — the ⏳ card and a 💥 card for the intruder only;
the click (6 → 7), then the MIJI result once, below it.
- [x] *(live 2026-12-28, `tests/e2e/ew-and-typed-odds.spec.mjs`)* Infiltration with a rigger at TN 7+ (Protocol below the target's Deck): the allocation dialog opens only after the last 💥.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* Chase Scene: roll Driver Points until a 6 comes up → the card offers 💥, the chase shows the points only after the last wave, and another player's copy of the card shows the button disabled.

**Found during the live check — old 💥 buttons re-roll after a reload.** The one-shot guard
(`_usedButtons`) is in memory and resets on reload by design, so after an F5 an old wave card's 💥
can be clicked again and posts a new wave for a roll long since resolved. It cannot change an opposed
result any more (a resolved ⏳ card ignores it), but it does for a plain roll's own card.
**FIXED 2026-09-14 (0.5.2):** a 💥 click is claimed on the message through `sr3e.card.mark` (append-only,
GM-serialised) before it rolls; a claimed 💥 renders *"💥 Explosions rolled"* on every client and after
any reload, and a second click — the owner and the GM at once, say — stops. The Chase Scene's 💥 too,
which checks its window is open before claiming. GM unreachable → it rolls anyway.
`tests/interactive-explosions.test.mjs`.
- [x] *(live 2026-12-24, `tests/e2e/everyday-combat.spec.mjs`)* Roll at TN 8 until a 💥 appears → click it → F5 → the old card's 💥 shows *Explosions rolled*, disabled.
- [x] *(live 2026-12-24, `tests/e2e/everyday-combat.spec.mjs`)* The actor's owner and the GM click the same 💥 together → one wave posts, not two.

## F5. Drain track (Stun vs Physical) inconsistent between casting and dispelling — FIXED 2026-09-14 (0.5.2)

The book says **Magic Attribute** every time — casting (*"If the Force of the spell is greater than
the caster's Magic Attribute, the Drain causes physical damage"*, SR3 p.183), dispelling, summoning,
and a ward's maximum Force — and Essence loss lowers that attribute (*"a magician with an Essence
Rating of 4.5 has a Magic Rating of 4"*). That is `magic.value`. Casting read it; these read
`magic.base`, all now `SR3EActor.magicAttribute`:

- **Drain track** — dispelling, conjuring (all three uses), and the Drain card's "Force > Magic" warning.
- **Banishing** — the spirit resisted against base Magic.
- **Spell Pool** — `spendSpellPool`, `rollDispel` and the casting flow each recounted it from base
  INT/WIL/Magic, so a caster whose Magic had dropped could spend dice the sheet did not show. One
  formula now, `SR3EActor.spellPoolFor`, which the derivation uses too.
- **Wards** (default/max Force, an attacker's Magic damage and resist TN) and the contested roll's
  *Magic* source.

⚠ **Kept on `base` by design:** the "is this character Awakened?" gates, adept power-level caps
(documented at the call site), and permanent Magic loss (a write). `tests/magic-attribute.test.mjs`
ratchets every other read; two mutants.

**Checked live 2026-09-14:** *Bruce Lee* in the test world is the repro — base 6, effective 5; a
Force 6 dispel now takes Physical Drain as a Force 6 cast does, and `spellPoolFor` equals the sheet's
Spell Pool for every actor.

## F7. Wound modifiers missing from the tests that roll outside `rollPool` — FIXED 2026-09-14 (0.5.2)

SR3 p.125: *"The Injury Modifier is a universal target number modifier that applies to nearly all
Success Tests the injured character may attempt, except those for resisting or avoiding damage."*
`rollPool` adds it; these roll through `_rollWave` and never did. Each TN is pre-filled (and stays
editable):

| Test | Now takes the wound |
|---|---|
| Contested roll | both sides — the initiator's TN follows the actor picked, the opponent's corner starts with theirs |
| Cybercombat (Defragged) · Orthodox cybercombat | the **attacker**; the defence avoids damage |
| Orthodox System Test | the decker |
| MIJI contest | both riggers |
| Infiltration · detect · ECCM repair · reduce footprint · IVIS | the rigger |
| Knockdown Test | the target — **the maintainer's ruling**, though its threshold also scales with the wound (p.124) |
| Vehicle weapons | the gunner — they were taking the wounds off the **dice pool**, from the raw boxes (so Pain Resistance, compensators and the Pain Editor were ignored); now a TN, from `woundMod` |

⚠ **Left alone on purpose:** **Missile Parry** avoids damage (excluded by p.125, and not the dodge,
whose own example works the wound in, p.113). `tests/wound-modifiers.test.mjs` + the
`cybercombat-attack-ignores-wounds` mutant.
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* Give a decker 3 Stun boxes → Cybercombat → their corner starts at TN 6, the defender's at 4.
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* Contested roll from a wounded actor's sheet → the TN box starts at 4 + the wound; pick another actor and it follows.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* MIJI with a wounded intruder rigger → the intruder corner's TN is the deck rating + the wound.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* A wounded rigger fires a vehicle weapon → the pool is NOT reduced; the card's TN is +the wound and its label says so.
- [x] *(live 2026-12-24, `tests/e2e/everyday-combat.spec.mjs`)* Knockdown on a wounded target → the TN box includes their wound, and the dialog says so.

## F6. Wrong range-TN fallback array — FIXED 2026-09-14 (0.5.2)

`SR3EItem._rangeBandForDistance` fell back to `[0, 1, 2, 3]` and `tn[3] ?? 3` — Extreme at TN 7,
not 9 (SR3 p.111). Both now **5**; inert unless `SR3E.rangeTN` is undefined. Pinned in
`tests/tables.test.mjs` with the config table removed.

## 39. Drugs — addiction, tolerance, withdrawal (TODO 124, `feature/drug-rules`)

**Prerequisites:** a **full Foundry restart** (new `substances` actor field and new drug item fields),
then `npm run packs:install` with Foundry closed so the rebuilt M&M drug pack reaches the install.

- [x] Compendium → M&M drugs: **one** Jazz, Kamikaze, Psyche, Long Haul, ACTH, Anabolic Steroids; no
      "CS" or "Neurostun"; Kamikaze reads **5P**; CS/Tear Gas reads Speed *1 Combat Turn*. — ✅ 2026-12-03, `tests/e2e/drugs.spec.mjs`
- [x] Drag **Cram** onto a character → Gear tab → **💊** → a dose card (Dose 1, +1 Reaction, +1D6
      Initiative for 12 − Body hours) and a roll card *Willpower (4)* with the **unaugmented** dice.
      The Attributes tab: Reaction up by 1 with a live chip naming Cram; Initiative dice +1. — ✅ 2026-12-03, `tests/e2e/drugs.spec.mjs` (through `SR3EDrugs.take`, not a drag)
- [x] A player rolls it; with 0 successes the result card offers **✔ Mark addicted** → the record reads
      Addiction 5M• and *addicted*. The GM can change Dice/TN on the roll card; a player cannot. — ✅ 2026-12-03, `tests/e2e/drugs.spec.mjs`
- [x] **⏳ Wears off** → the crash card (Moderate Stun for the same duration), the tolerance roll card
      *Body (2)*; the Reaction chip is gone; Stun modifiers show as Moderate while crashing; **✔ Crash
      over** clears them. — ✅ 2026-12-03, `tests/e2e/drugs.spec.mjs`
- [x] Take Cram four more times → on the 5th dose the dose card says *Edge reached* and a Willpower (5)
      card appears (only if not already addicted). — ✅ 2026-12-03, `tests/e2e/drugs.spec.mjs`
- [x] Addicted: **⛓ No fix** → *Forced withdrawal +3*; every roll card label reads *Drugs +3*; the
      Stun modifier is Moderate with an empty Stun track. **⏭ A day passes** lowers the rating by 1. — ✅ 2026-12-03, `tests/e2e/drugs.spec.mjs` (a day at the base rating ends the addiction: 5M• → 4M)
- [x] **🎲 Kick it** → Willpower vs current + 1; success offers **✔ Begin withdrawal** (+2); a dose
      taken during withdrawal says *Relapse* and raises the rating by 1. — ✅ 2026-12-03, `tests/e2e/drugs.spec.mjs`
- [x] **Jazz** → Quickness +2 (and Reaction with it); wears off → a **🩸 Resist 8L Stun** button → the
      soak card shows *armour does not apply*. — ✅ 2026-12-03, `tests/e2e/drugs.spec.mjs`
- [x] A second player cannot press another character's ✔ buttons or 🎲 (greyed with a reason). — ✅ 2026-12-03, `tests/e2e/drugs.spec.mjs`

## 40. The action ledger (TODO 48, `feature/action-economy`)

**Prerequisites:** the branch's code live in the install (the install's `scripts/` is a junction to the
MAIN checkout, so merge first or point it at the branch), then F5. A combat with two PCs, started.

- [x] The active combatant's row shows pips (one wide Complex, two Simple, one small Free) to **every**
      user; the GM also sees Complex / Simple / Simple / ↺. — ✅ 2026-12-03, `tests/e2e/action-ledger.spec.mjs`
- [x] On their phase a player fires a pistol **SA** → one Simple pip fills; a second SA → both; a
      third → ⚠ and a GM warning, recorded not refused. The turn does **not** advance by itself; after
      the second, the GM's second **Simple** button is lit (TODO 141). — ✅ 2026-12-03, `tests/e2e/action-ledger.spec.mjs` (driven with SS, the same Simple; the ⚠ is the ledger's `over` flag, the GM toast not asserted)
- [x] Full auto → the Complex pip, not a Simple. A skill roll, a spell, a melee attack → Complex. — ✅ 2026-12-03, `tests/e2e/action-ledger.spec.mjs` (FA, a skill, an unarmed attack → `meleeAttack`, a Manabolt → `castSpell`)
- [x] The defender's dodge, soak and spell resistance fill **nothing** on the defender. — ✅ 2026-12-03, `tests/e2e/action-ledger.spec.mjs` (a declined dodge, a Damage Resistance roll and a Spell Resistance roll: nothing on the defender, and nothing more on the acting shooter)
- [x] An actor who is not the active combatant rolls → nothing is charged. — ✅ 2026-12-03, `tests/e2e/action-ledger.spec.mjs`
- [x] ↺ (GM): pick the SA shot → the dialog lists `combatPoolSpent`, `roundsFiredThisPhase`, the gun's
      `loadedRounds` and the chat cards since, all ticked → **↩ Undo** puts them back, deletes the
      cards and frees the pip. Untick one row → that value is left alone. — ✅ 2026-12-03, `tests/e2e/action-ledger.spec.mjs` (an SS shot; loadedRounds and the cards restored, an unticked row left spent; pool not spent in the spec)
- [x] **TODO 152:** fire a put-away pistol, pick ✋ Ready → two pips (Ready, Fire). ↺ once → the dialog
      (defaulting to the shot) lists the rounds and pool dice to put back — not "No snapshot". Same
      after a clip swap (Remove Clip, Insert Clip). — ✅ 2026-12-03, `tests/e2e/action-ledger.spec.mjs` (Ready + Fire and the ↺ default; after a clip swap ↺ lists `loadedRounds`, no "No snapshot")
- [x] Reload: a clip swap fills both Simples; loose rounds a Complex each; nocking an arrow one Simple. — ✅ 2026-12-03, `tests/e2e/action-ledger.spec.mjs` (ammunition tracking ON: `removeClip`+`insertClip`; 7 loose rounds at Quickness 6 = two `reloadFirearm`; a Standard Bow's arrow = `readyWeapon`)
      ⚠ *Live 2026-12-03: with ammunition tracking OFF — `test-shadowrun`'s setting — a reload charges **nothing**. TODO 340 (provisional); its spec is `test.fail()` until the fix lands.*
- [x] F5 on any client keeps the pips (they are a combatant flag); the next combatant's phase starts empty. — ✅ 2026-12-03, `tests/e2e/action-ledger.spec.mjs`
- [x] **Ready (TODO 47):** a weapon row's ✋ puts it away (grey) and readies it (green); readying fills
      a Simple pip on the character's phase, putting away does not. — ✅ 2026-12-03, `tests/e2e/action-ledger.spec.mjs`
- [x] **Nothing arrives in hand (TODO 135/136):** drag a pistol, a sword and grenades from the compendium
      onto a new character, and buy one → every ✋ is grey and "In hand" reads 0. A cyber-implant weapon
      stays ready; a vehicle's mounted gun is unaffected. — ✅ 2026-12-03, `tests/e2e/action-ledger.spec.mjs` (Ares Predator, Katana and a grenade from the packs created on Player2's character — the embedded create a drop does; the 🛒 purchase flow not driven, it adds through the same `preCreateItem`; a `CYB` spur stays ready; a firearm on a vehicle keeps `ready`)
- [x] Fire a put-away pistol → the dialog offers Ready / ⚡ Quick Draw / Attack anyway. Quick Draw rolls
      Reaction vs 4 (6 with the holster box unticked); a success posts 🎯 Fire, which attacks without a
      second charge; a failure says it cannot fire this phase. A rifle (Concealability < 4) offers no
      Quick Draw. A put-away sword gets the same dialog without it; fists never ask.
      ⚠ *Live 2026-12-03 (`tests/e2e/action-ledger.spec.mjs`): the dialog, Quick Draw at TN 4 and 6 with `quickDraw` charged and an outcome card, no Quick Draw for a rifle or a sword. ✅ The rest 2026-12-03, same spec: with forced dice, a success's 🎯 Fire shoots (a round spent) and the ledger keeps the one `quickDraw`; all 1s post "cannot be fired this Combat Phase", no 🎯 Fire, still holstered; an unarmed attack opens no ready dialog.*
- [x] **Hands (TODO 49):** the Weapons tab says "✋ In hand: N of 2 hands — …"; ready a rifle and a
      pistol → amber and a warning; the GM's extra-hands box set to 1 → it clears. A weapon's item
      sheet shows its Hands (a compendium rifle 2, a pistol 1). — ✅ 2026-12-03, `tests/e2e/action-ledger.spec.mjs` (Hands read by `Hands.handsFor`, not off the item sheet)
- [x] Two ready pistols, fire one → the GM window's Gear group pre-ticks "Using a second firearm +2" and
      does NOT tick smartlink/laser; holster the second → neither. Two assault rifles → never ticked. — ✅ 2026-12-03, `tests/e2e/accessories.spec.mjs` (the GM window opened directly with that weapon)
- [x] *(live 2026-12-23, `tests/e2e/two-guns.spec.mjs`)* **Two guns, one action (TODO 49, SR3 p.106, p.112).** Ready two pistols (or a pistol and an SMG) on a PC in a started
      combat; fire one → the fire dialog shows **Fire both** (ticked) and the other gun's mode. Confirm with SA + SA → two
      attack tests, one per gun, and exactly **one** Simple pip filled (the ledger reads "Pistol (SA) + Pistol (SA)"); the
      GM's TN window offers *second firearm* (+2) pre-ticked on both. Untick **Fire both** → one gun, one Simple.
- [x] *(live 2026-12-23, `tests/e2e/two-guns.spec.mjs`; two bursts, also with one clip nearly empty; the RC 3 and SS cases are unit-tested only)* **Recoil crosses over (p.112).** Both guns on BF, no compensation → each gun's recoil row reads **+6** (own +3, other's +3);
      give one gun RC 3 → that gun's own +0 but the other's +3 still lands on it. A pistol on SS with a gun on BF: the SS gun takes +3.
- [x] *(live 2026-12-23, `tests/e2e/two-guns.spec.mjs`)* **Full auto with the `cc` book OFF cannot be paired:** with FA chosen the Fire-both box does nothing and the shot is one gun, one Complex. (With it on, §142.)
- [x] *(live 2026-12-23, `tests/e2e/two-guns.spec.mjs`)* **Quick-drawing two (p.107).** Both guns holstered → the not-ready dialog offers **Draw both**; ticked → two Reaction (6) tests
      (4 +2 each; holstered), one Quick Draw charged; a test that clears readies and offers 🎯 Fire for that gun, a fumble can't fire.
- [x] *(live 2026-12-28, `tests/e2e/melee-options.spec.mjs`)* **Matched implant blades (p.121).** A character with two Spurs (or Spur + Hand Razors), Strength 6: the melee called-shot dialog
      shows "Matched implant blades +3 Power", ticked; the boxing card's attacker code reads 9M (6M +3). Unticked → 6M. The defender
      with a pair gets it automatically and a note says so. One spur alone: no row.
- [x] *(live 2026-12-28, `tests/e2e/everyday-combat.spec.mjs`, `tests/e2e/migrations.spec.mjs`)* **Equip = in hand (TODO 49).** ⚔ Equip a sheathed katana → it is readied (✋ lit) and a Simple is charged in the phase;
      ✋ it away → it is unequipped ("Defends with" falls back). The 0.10.0 migration readies an already-equipped sheathed blade.
- [x] *(installed 2026-12-27)* After merging, `npm run packs:install` (Foundry closed) so the install's weapons carry `hands`.
- [x] **Gyro (TODO 18):**
  - [x] Give a character a compendium *Gyro Mount* (sr3 gear, rating 5). The Combat Pool halves, rounded
        down. The soak card's armour rises by 1/1. — ✅ 2026-12-03, `tests/e2e/accessories.spec.mjs` (armour read from `armorRatings`, the soak card not opened)
  - [x] Fire SA twice (+1 recoil on the second shot). The breakdown says "Gyro −1 of recoil (up to 5 off
        movement)". — ✅ 2026-12-03, `tests/e2e/action-ledger.spec.mjs` (read off the Weapon Roll Options dialog: "Gyro −1 of recoil (up to 5 off movement too)"; the first shot has none)
  - [x] In the GM window, "Gyro 5 — off movement" reads 5. Tick "Attacker running": the TN does not
        rise (4 offset). Set the box to 2: the TN rises by 2. — ✅ 2026-12-03, `tests/e2e/accessories.spec.mjs`
  - [x] Put the gyro in storage. All of the above goes away. — ✅ 2026-12-03, `tests/e2e/accessories.spec.mjs`
  - [x] Melee with the gyro worn: the GM window's base TN for that fighter is 4 higher. — ✅ 2026-12-03, `tests/e2e/accessories.spec.mjs` (`gyroMeleeTN` = 4; the melee window not opened)
- **Accessories (TODO 18):**
  - [x] A compendium Ares Predator shows smartgun/laser as the packs store them. — ✅ 2026-12-03, `tests/e2e/accessories.spec.mjs`
  - [x] Fire a smartgun with Smartlink cyberware: −2 is pre-ticked. — ✅ 2026-12-03, `tests/e2e/accessories.spec.mjs`
  - [x] The Ballista (Laser Designator) never pre-ticks a laser sight. — ✅ 2026-12-03, `tests/e2e/accessories.spec.mjs`
  - [x] In the TN window tick Smartlink, then Smart goggles: Smartlink unticks and the modifier is −1 (never stacks to −4 with the shotgun smartlink row either). — ✅ 2026-12-03, `tests/e2e/accessories.spec.mjs` (the shotgun row not driven)
  - After merging, run `npm run packs:install` (Foundry closed), then restart Foundry fully: the data
        model changed.
- **trackAmmo default (TODO 55):**
  - [x] *(`tests/migrations.test.mjs`: an older world that never set it keeps OFF. The world has since been switched on, so it can no longer be seen there)* In `test-shadowrun`, open Configure Settings. Track Ammunition is still OFF, and the console logged
        "trackAmmo: default changed in 0.6.0; this world keeps false".
  - [x] *(`tests/migrations.test.mjs`: ON by default)* A brand-new world has it ON (after the 0.6.0 bump; before it, the second load pins it off).
  - [x] *(read live 2026-12-28)* Its hint describes empty guns and ↻ Reload.
- [x] *(live 2026-12-25, `tests/e2e/shotgun-and-undo.spec.mjs`)* **Shotgun shot (TODO 57):**
  - [x] *(live 2026-12-25, `tests/e2e/shotgun-and-undo.spec.mjs`)* Give a character an ammunition item of type Shot with a clip load mechanism, then reload a
        shotgun with it.
  - [x] *(live 2026-12-25, `tests/e2e/shotgun-and-undo.spec.mjs`)* Fire at a token 15 m away with choke 5. The breakdown shows "Shot spread −2 (choke 5, 3 m wide…)",
        the damage Power is 2 lower, and the defender's Dodge TN is 6.
  - [x] *(live 2026-12-25, `tests/e2e/shotgun-and-undo.spec.mjs`, with a choke of 2)* Fire again: the choke box remembers 5.
  - [x] *(live 2026-12-25, `tests/e2e/shotgun-and-undo.spec.mjs`)* Load slugs (Regular): no choke box, no spread.
  - [x] *(live 2026-12-25, `tests/e2e/shotgun-and-undo.spec.mjs`)* With a smartlink and a smartgun shotgun firing shot, the GM window pre-ticks "Smartlink, shotgun
        firing shot −1", not −2.
  - [x] *(live 2026-12-25, `tests/e2e/shotgun-and-undo.spec.mjs`)* Choke 2 at 20 m against a 6-Power gun stops with "ineffective".
- [x] *(live 2026-12-24, `tests/e2e/phase-and-wounds.spec.mjs`)* **Smartgun walking fire (TODO 56.1):** Fire FA from a compendium smartgun (e.g. an Ares Alpha).
      The Smartgun box is ticked, and metres 2 wastes nothing: the recoil preview does not change.
      Untick it and the preview rises by 2.
- [x] *(live 2026-12-25, `tests/e2e/shotgun-and-undo.spec.mjs`)* **Who was shot at (TODO 56.2):** in combat, shoot token A with SA, then target token B.
  - [x] *(live 2026-12-24, `tests/e2e/phase-and-wounds.spec.mjs`)* The fire dialog selects "2nd (+2 TN)" and says one target was already shot at.
  - [x] *(live 2026-12-24, `tests/e2e/phase-and-wounds.spec.mjs`)* In FA, the metres box holds the measured A-to-B distance.
  - [x] *(live 2026-12-24, `tests/e2e/phase-and-wounds.spec.mjs`)* Target A again: back to 1st.
  - [x] *(live 2026-12-24, `tests/e2e/phase-and-wounds.spec.mjs`)* Next phase: 1st again.
  - [x] *(live 2026-12-25, `tests/e2e/shotgun-and-undo.spec.mjs`)* GM ↺ on B's shot lists "targetsThisPhase: 2 targets shot at → 1 target shot at".
- **Quick Strike (TODO 78):**
  - [x] *(live 2026-12-25, `tests/e2e/adept-play.spec.mjs`; a made power of that name, not the pack's)* Give an adept the MITS Quick Strike power and start combat with two faster combatants.
  - [x] *(live 2026-12-25, `tests/e2e/adept-play.spec.mjs`)* At the start of pass 1, the ⚡ on the adept's row is enabled for its owner. Press it: the adept
        becomes the active combatant, the card posts, and the initiative number is unchanged.
  - [x] *(live 2026-12-25, `tests/e2e/adept-play.spec.mjs`)* The other two still act in pass 1, and the adept does not act again in that pass.
  - [x] *(live 2026-12-25, `tests/e2e/adept-play.spec.mjs`)* ⚡ is disabled for the rest of the round, and enabled again next round.
  - [x] *(live 2026-12-25, `tests/e2e/adept-play.spec.mjs`)* With damage enough for an injury modifier (a Light wound), ⚡ asks for confirmation. With Pain
        Resistance cancelling it, it does not.
  - [x] *(live 2026-12-25, `tests/e2e/adept-play.spec.mjs`; Player2 does not see it on an adept that is not theirs)* Player3 cannot see the ⚡ on Player2's adept.
- [x] *(live 2026-12-25, `tests/e2e/two-foes-and-edges.spec.mjs`)* **Melee multiple targets (TODO 38 / 56.2):** in combat, punch token A, then attack B in the same
      phase. The GM melee window's "additional targets" starts at 1 and the attacker's TN includes +2.
      Attacking A again starts at 0.
- [x] **Essence hole (TODO 53):**
  - [x] Remove a 3.0 implant (Wired Reflexes [2]). Essence does NOT go back up, and "hole 3" appears
        under Essence.
  - [x] Drag in a 2.0 implant with Essence Slot ticked: Essence lost does not rise, the notice says
        2.0 off, and the hole reads 1.
  - [x] Drag in a 2.0 implant with the tick: 1.0 off, 1.0 to pay, and the hole reads 0.
  - [x] Without the tick, an implant costs full price and leaves the hole alone.
  - [x] The GM can correct the hole by hand (a bookkeeping mistake); a player sees it greyed out.
  - [x] Full restart first — the data model changed.
- [x] **Carried load (TODO 126):**
  - [x] A Strength 4 character with a rifle and a few clips: the Gear tab reads "⚖ Carried N kg, free
        to 20 kg (Str × 5)".
  - [x] Load it past 20 kg: the line turns amber and names the Light Wound and the (Body) turns.
  - [x] Past 40 kg it turns red (Moderate), and nothing is ever applied automatically.
  - [x] Move a heavy item into storage: the total drops.
  - [x] Fire a box of ammunition down: the total drops with it (weight is per round).
  - [x] After merging, `npm run packs:install` — the 661 ammunition documents changed.
- [x] **Stress (TODO 109):**
  - [x] Cyber tab → ⚙ Apply Stress (GM only — a player does not see it). Pick a basic cyberware item,
        roll 1D6 ÷ 2: the card names the die, the new total and its level, and offers the test.
  - [x] The row now shows the Stress in amber; at 6+ it turns red.
  - [x] Roll the test: 1 die vs TN = the new total. One success avoids failure; nothing is applied.
  - [x] Apply Stress to an Attribute: the test rolls half its unaugmented rating.
  - [x] Take one to 10: the card says it fails automatically and offers no roll.
  - [x] Full restart first — the data model changed.
- [x] **Move-by-wire TLE-x (TODO 110):**
  - [x] Give a character Move-by-Wire [2]. The Cyber tab shows "1 Stress every 4 months, to Quickness
        AND Reaction" and "unaugmented Willpower (4) or TLE-x".
  - [x] ⚙ Apply Stress to Quickness: the card offers 🎲 Willpower vs TLE-x as well as the Stress Test,
        and rolls the character's BASE Willpower.
  - [x] ＋ mark TLE-x: the line turns amber and lists the effects. ✕ clears it and counts a surgery.
  - [x] A third clearing warns that the book allows only two.
  - [x] A character with no move-by-wire sees none of this.
- [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* **Buying gear (TODO 82):**
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* Bio tab → 🛒 Buy gear…. With no item chosen the fields are blank and editable.
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* Pick a contact: a talismonger against a firearm shows the amber "poor source" line; a fixer
        against gear shows ✓. Neither blocks the button.
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* Set TN 24, time 14, cost 3000, index 3, wait 12 → the preview reads TN 12, base time 38
        days, Street Index 4.2, asking ¥12,600 (the book's monofilament whip, SR3 p.272).
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* Roll with 2 successes → the card says 19 days and a meet at 9.5.
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* Roll 0 successes → "No source", and the card explains the wait option rather than ending it.
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* 🤝 Negotiate, buyer wins by 4 → 20% off, ¥10,080. Buyer LOSES by 2 → the price goes UP 10%.
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* 💴 Pay confirms first, deducts the nuyen, adds the item if one was chosen, and leaves a
        ledger entry reading "Bought …".
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* A player can press 🤝 and 💴 on their own character; another player's client cannot.
- [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* **Karma / nuyen ledger (TODO 79):**
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* Award karma from Session Rewards: the Bio tab's 📒 Ledger shows "+N · Session rewards".
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* Spend karma on a skill: a negative entry naming the skill and its new rating.
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`; the entry reads "By hand")* Type a new Nuyen total in the box: an entry with an em-dash for the reason — logged, not blocked.
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* Re-submit the sheet without changing anything: NO new entry.
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`, the charge pressed from code)* A healing Charge names the treatment.
  - [x] *(live 2026-12-25, `tests/e2e/buying-and-ledger.spec.mjs`)* A player sees their own ledger; from the console, `actor.update({'system.ledger': []})`
        as a player is refused with a notice, and as the GM is allowed.
  - Full restart first — the data model changed.
- [x] *(live 2026-12-24, `tests/e2e/phase-and-wounds.spec.mjs`)* **Cybersystem damage (TODO 129):**
  - [x] *(live 2026-12-24, `tests/e2e/phase-and-wounds.spec.mjs`)* Cyber tab → 🎲 Wound effects… (GM only — a player does not see it). 6 boxes, highest die 3
        → the card says 3 wound effects.
  - [x] *(live 2026-12-24, `tests/e2e/phase-and-wounds.spec.mjs`)* Each line names its kind and, for a cybersystem hit, the slot and the implants in it.
  - [x] *(live 2026-12-24, `tests/e2e/phase-and-wounds.spec.mjs`)* A hit on a half-full slot says so as a percentage chance, not as a certain hit.
  - [x] *(live 2026-12-24, `tests/e2e/phase-and-wounds.spec.mjs`)* An empty slot says the effect is ignored, and offers no button.
  - [x] *(live 2026-12-24, `tests/e2e/phase-and-wounds.spec.mjs`)* ⚙ Apply Stress — <implant> opens the Stress dialog with that implant already chosen.
  - [x] *(live 2026-12-24, `tests/e2e/phase-and-wounds.spec.mjs`)* Tick Electrical: every effect is a cybersystem one, and some carry the ⚡ spread note.
  - [x] *(live 2026-12-24, `tests/e2e/phase-and-wounds.spec.mjs`)* A character with no bioware never gets a bioware hit — those lines read "ignored".
- [x] **Cyberzombies (TODO 111):**
  - [x] On a character with Essence 0, the Cyber tab offers ＋ mark cyberzombie (GM only).
  - [x] Marked: set Essence loss to 8 on a base of 6 — the box now shows −2 and the block says
        Cyberzombie, not dead.
  - [x] 🎲 CDS check rolls Willpower against TN 6, and says one test every 4 months.
  - [x] ＋ mark CDS: the line lists +4 Perception / +3 other, the weeks left, and the treatment TN.
  - [x] Unmark cyberzombie: Essence clamps back to 0 and reads dead again.
  - [x] Full restart first — the data model changed.

**Ran 2026-09-20 by the agent in the Browser pane** (mcp-api, sole user, fresh load, system 0.5.2 after merging `feature/0-6-rules` + `feature/release-pipeline`): every box above verified by driving `game.sr3e.*` directly. The *player sees it greyed out* half is covered by `tests/e2e/player-sheet.spec.mjs`, which has the seats the Browser pane does not: the GM opens a 1.5 hole, Player2's sheet shows all three Essence boxes unnamed and disabled, and the same block is read back from the GM's seat named and editable — so a sheet that locked everyone out would fail too.

## 41. Spells — cover and visibility (TODO 131, SR3 p.182-183; every spell since 0.6.2)

**Prerequisites:** F5 after merging. `gmApprovesTN` on `player` (default). A mage PC with Flamethrower
(LOS) and Fireball (LOS(A)), an NPC target on the scene.

- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* Player casts Flamethrower at the NPC → after the target, **before** the Spell Pool prompt, the GM
      gets the window titled with the spell. Groups: Target, Attacker, Conditions — **no Gear**. Base TN 4,
      and the note says "regardless of range".
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* GM ticks Partial cover and picks Thermal Smoke → the TN follows; ✓ → the cast card rolls at that TN
      and its TN source reads "GM +N cover/visibility".
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* GM presses **Cancel attack** → nothing is cast, no Spell Pool spent.
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* Fireball → the window shows Attacker and Conditions only (no Target); on Cancel the purple area
      marker is removed.
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* A touch-range elemental spell → no window. A personal-range spell → no window.
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* **0.6.2 — every spell asks** (p.182, rules check 0.6.2): a **Manabolt** at the NPC → the window opens,
      Target/Attacker/Conditions, and the note says the caster must see the target; Partial cover moves the
      roll's TN. A **Manaball** → the window **keeps Target** (only an elemental area drops it), and its note
      says a target completely hidden is not affected.
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* GM casts at an NPC with `gmApprovesTN` on `player` → no window (NPC vs NPC); set `always` → it opens.

## 42. Weapon icons by kind (TODO 182, unreleased 0.6.2)

**Prerequisites:** `npm run packs:install` with Foundry **closed**, then start Foundry. A world with weapons
already on a character (the migration reaches those), and a fresh drag from each compendium.

- [x] **Melee** pack: a sword/knife shows the red blade, a baton the club, a staff or spear the pole arm, a chain
      or morning star the flail, a glove the fist, a hand razor/spur the claws, a **Chainsaw** the chainsaw.
- [x] **Projectiles** pack: bows show the bow, every crossbow the crossbow, a sling the Y-sling, throwing knives
      the knife, **Shuriken** the star, grenades the grenade, the Caltrop and the Net their own.
- [x] **Vehicle weapons**: an autocannon and a railgun show the cannon, a vehicle minigun the mounted gun, the
      EXOCET the missile, a Lure Launcher the tube box, a vehicle laser the cyan laser, a Snake-Spine the arm.
- [x] An **owned** weapon with a stock picture switches after one reload (the 0.6.2 pictures migration); one
      whose picture you chose yourself does **not** change.
- [x] Drag a weapon onto a character whose item list shows icons → the drawn icon appears, not a texture.

## 43. Full Defense declares once (TODO 221)

**Prerequisites:** a world with an attacker and a target that has **Full Defense** on (🛡 on its sheet, pool
reserved). One client is enough; repeat once with the pop-up and the chat log both showing.

- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`)* Attack the Full Defense target. The attack card is followed by **one** "🛡 … Full Defense (N dice
      auto-committed)" card and **one** "🎯 … dodges" card — not two of each.
- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`)* The target's Combat Pool is charged N once, and Full Defense is switched off afterwards.
- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`; a second click on the GM's copy posts nothing and charges nothing; the button text was not read)* The attack card's button reads spent/"already acted" in both the pop-up and the log; clicking it again as GM
      does nothing and posts nothing ("✓ Defence already declared").
- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`; at most one)* Only one soak button follows the dodge.

## 44. Limited spells (TODO 223, SR3 p.180-181)

**Prerequisites:** a full Foundry restart is NOT needed (new spell fields default to blank). An Awakened character
with Magic 6, Sorcery, and a Fireball (Combat, Drain `(DL+1)`) with some Good Karma.

- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`; with Manabolt)* **Spend Karma → Learn a spell** (Fireball): the dialog has a **Fetish (−1)** and an **Exclusive (−2)** select,
      each None / Taken off the Karma cost / Taken off the Force for Drain. Pick Force 8 and Exclusive → **off the
      Karma cost**: it costs **6**, the ledger line says "limit: exclusive −2 (learning)", and the spell's sheet shows
      Exclusive limit = "Off the Karma cost to learn".
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* Learn it again (or edit the spell sheet) with Exclusive → **off the Force for Drain**: it costs the full **8**.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Cast it at Force 8 (Magic 6) with the limit off **Drain**: warnings pop up (Exclusive Action, p.160); the cast
      card shows "Limit −2: drains as Force 6 (cast at 8)"; **Resist Drain** reads **Stun**, formula F=6 (TN 3 for
      `(DL+1)`), with no "Force > Magic" warning. The target still resists at Force 8.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Same spell with the limit off the **cost**: Drain is **Physical**, F=8, TN 4.
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* A fetish-limited spell warns that the fetish must be touching the caster; casting is never refused.
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* The GM's ↺ on the "Learned Fireball" ledger line puts the spell's Force **and both limits** back.

## 45. Table QoL (TODO 211, 208, 154 — `feature/table-qol`)

### Action tracker reads "Complex or two Simples" (TODO 211)

**Prerequisites:** a started combat with a combatant active. One client as GM, one as a player.

- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* On the active combatant's row the pips read **[Complex] or [Simple][Simple]  + Free ●** — the Free pip sits
      apart, behind a divider; no longer four pips in a row.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* The GM's buttons read **Complex  or  Simple Simple  ↺**.
- [x] *(live 2026-12-25, `tests/e2e/shotgun-and-undo.spec.mjs`, the Complex and the ↺ list; both Simples 2026-12-24)* Click Simple: the first Simple pip fills. Click the second: both fill and the turn ends, as before. A Complex
      still ends the turn. ↺ still opens the undo list.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* A player's client shows the pips with the same grouping and no buttons.
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* Narrow the sidebar: the row wraps without overlapping the combatant name.

### Healing patient list order (TODO 208)

**Prerequisites:** a scene with a player character, a friendly or neutral NPC token, and a hostile NPC token
(token disposition Hostile, ideally unlinked); the player character's name sorts last alphabetically.

- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`; an unlinked NPC has two rows, its sidebar self and the copy on the scene)* GM tools → 🩹 Healing: the "who is hurt?" list shows the **player characters first**, then the other NPCs,
      and the **hostile NPC last** — even though the alphabetical order would put them elsewhere.
- [x] *(live 2026-12-28, `tests/e2e/fight-and-care-odds.spec.mjs`)* The hostile NPC is still listed and can be picked and treated.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* Turn the hostile token to Neutral and reopen: it moves up into the NPC group.
- [x] *(live 2026-12-28, `tests/e2e/fight-and-care-odds.spec.mjs`)* As a player, "Treat someone else…": your own character and the other players' characters lead the list.

### Buy gear: search the compendium, or drag an item in (TODO 154)

**Prerequisites:** a character with a contact and Etiquette; Configure Source Books with core (`sr3`) on and one
book (say `sota2`) switched OFF. Open **🛒 Buy gear…** from the Bio tab with no item.

- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* A **🔎 Search the gear compendiums** box sits above the Item field. Type `predator`: after "Reading the
      compendiums…" a list of matches appears (name · type · Availability · book page), best match first.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* Type `ares viper` (two words): only names containing both appear. Clear the box: the list empties.
- [x] *(live 2026-12-28, `tests/e2e/buy-and-build-odds.spec.mjs`)* Click a hit: Item, Availability TN/time/unit, Base cost and Street Index fill in, the preview line updates,
      and a contact poor for that type turns amber. Every field stays editable.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* **Press Enter in the search box** with hits showing: the top hit is taken and the dialog does NOT submit.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`; with Cannon Companion off)* Search for something that exists only in the switched-off book: **no hit**, "Nothing in the allowed books
      matches". Switch the book on in Configure Source Books and reopen: it is found.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`; the drop event with a pack item, not a mouse drag)* Open the Compendium sidebar and drag a gear item onto the open dialog: the same fields fill in.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* Drag a **spell** onto the dialog: a warning names the type ("not normally bought here — filled in anyway") and the
      form **still fills** (ruled 2026-10-17). Drag an **Actor** or a scene: nothing changes.
- [x] *(live 2026-12-28, `tests/e2e/contact-upkeep.spec.mjs`)* With the book off, its packs are hidden in the sidebar; if one is still reachable (an item's link in a
      journal), dragging it warns "from a book that is switched off … filled in anyway" and **fills the form**.
- [x] *(live 2026-12-28, `tests/e2e/buy-and-build-odds.spec.mjs`)* Find a source for a searched item, negotiate and **💴 Pay**: the item lands on the sheet, price in the ledger.
- [x] *(retired 2026-12-28: no item row opens Buy gear any more; it opens from the sheet, from 🛒 Buy ammo and from Buy modded, each with its own test)* Open Buy gear from an item's own row: it still pre-fills from that item; searching replaces it.
- [x] *(live 2026-12-28, `tests/e2e/buy-and-build-odds.spec.mjs`)* The medkit **Buy Medkit Supplies** button still fills the form and still refills the medkit on payment.


## 46. The 📒 Ledger tab and the GM's ✕ (TODO 153, `feature/ledger-tab`)

**Prerequisites:** a character with more than 8 ledger entries (change nuyen or karma by hand a few times),
owned by Player2. JS only — reload the tab, no restart.

- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* The sheet has a **📒 Ledger** tab at the end of the tab bar. It lists **every** entry, newest first,
      with date and time, From → To and By.
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* Type a new Nuyen value in the box → its row's **Why** reads **By hand**, never a dash (both tabs).
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* The **Bio** tab shows only the latest **8**, then "… and N older — see the 📒 Ledger tab"; the link
      switches to the tab.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* As the **GM**, each row on the Ledger tab has a ✕. Click one → a confirm names the change, its reason
      and who made it, and says the totals stay. Confirm → the row is gone; **Nuyen / Good Karma unchanged**.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* Cancel the confirm → nothing changes.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* As **Player2** on the same sheet: the Ledger tab shows the rows **without** ✕.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`; a click carrying the row as it was drawn before the write)* Stale click: GM opens the Ledger tab, Player2 then changes their nuyen, GM clicks ✕ on a row before the
      sheet redraws → "The ledger changed since the sheet was drawn — nothing was removed."

## 47. Sheet quality of life (TODO 218, 213, 192 — `feature/sheet-qol`)

**Prerequisites:** a character owned by Player2 with some Good Karma, Total Karma, a Karma Pool and a few
nuyen; a second live character owned by Player3. JS/CSS only — reload the tabs, no restart.

### Karma fields are the GM's (TODO 218)

- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* As **Player2**: on the sheet, Good Karma and Total Karma (Bio → Resources) and both Karma Pool boxes
      (Attributes) are greyed and cannot be typed into; the tooltip says only the GM edits them.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* Still as Player2: edit **Nuyen** → it saves and the 📒 Ledger line appears (the sheet submit still works,
      and Good Karma / Karma Pool did not change).
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* Roll a skill, tick **Use Karma Pool**, add a die → the pool's "left" box drops and the roll gets the die.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* As the **GM** on the same sheet all four boxes are editable; type a Karma Pool → it saves.

### Why Combat Pool is lower (TODO 213)

- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* Character with Quickness 4, Intelligence 4, Willpower 2 and **no** armour or gyro: Attributes → Combat Pool
      shows 5 / 5, no note; the hover text starts "Base ⌊(Quickness + Intelligence + Willpower) ÷ 2⌋ … = 5".
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* Add a **Gyro Mount** (Gear tab, not in Storage): the pool reads 2 / 2 and the block says **"5 halved by gyro ·
      Gyro Mount"**; the hover text has "Gyro harness (Gyro Mount): only half the pool … ⌊5 ÷ 2⌋ = 2 (SR3 p.282…)".
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* Send the Gyro Mount to **Storage**: back to 5 / 5, note gone.
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* Wear armour heavy enough to cost dice (SR3 p.285): the note reads "N lost to armour (…)" and the hover
      text has an "Armour −N" line. With both, the hover shows armour then the gyro halving.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* Spend some pool (type a lower left value): hover text ends "Spent N → M left of T".
- [x] *(live 2026-12-25, `tests/e2e/adept-play.spec.mjs`)* An adept with Combat Sense +3: a "Combat Sense +3 (SR3 p.169)" line. The number itself is unchanged from before.

### ± Funds and giving money (TODO 192)

**Prerequisites:** Player2 owns *Alpha* (¥1,000), Player3 owns *Bravo* (¥200). GM may be a third client. Release
the seats first if running Playwright.

- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* Alpha's **Bio → Resources** has a **± Funds…** button beside Nuyen.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* As Player2: ± Funds → **Add nuyen**, amount `¥250`, reason "sold a car" → Confirm. Nuyen reads 1,250; the
      📒 Ledger line is +¥250, From 1,000 → To 1,250, Why "sold a car", By Player2.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* **Take away** `400` with no reason → 850; the Ledger "Why" reads **By hand**.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* **Take away** `5000`: while typing, the dialog shows "only ¥850 available — it stops at ¥0" in red; Confirm →
      a warning toast, Nuyen 0, nothing refused. Put some back with Add.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`; an NPC absent; no template tried)* **Give to another player character** lists Bravo (and other live PLAYER characters), NOT Alpha, vehicles,
      NPCs (any character no player owns or has assigned) or templates (check an NPC and a template exist and are absent). Give Bravo `300` "cut of the run" → toast; Alpha 550,
      Bravo (on Player3's sheet, no refresh needed) 500. Alpha's Ledger: "Gave to Bravo: cut of the run" −¥300;
      Bravo's: "Received from Alpha: cut of the run" +¥300, By Player2. A whispered 💴 chat line shows to the owners and GM.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* **Blocked gifts (ruled 2026-10-17):** Alpha (¥550) gives Bravo `900` → the dialog shows a red "you cannot give
      more than you have" and **Confirm is disabled**; nothing moves. The same for `-50` ("negative"), `0`, and `2.5`
      ("whole number"). `550` exactly is allowed (Alpha 0, Bravo +550). From the console
      `game.sr3e.SR3EQuery.asGM('sr3e.money.give', {payerUuid: <Alpha>, recipientUuid: <Bravo>, amount: 9999})` and `amount: -5` are
      rejected by the GM verb; so is a recipient that is an NPC.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* An **NPC's** sheet: ± Funds → the Give option is disabled ("only player characters can give").
- [x] *(live 2026-12-28, `tests/e2e/rewards-and-funds.spec.mjs`, the GM really signed off)* As **GM**, give from Alpha to Bravo works the same; with the GM tab closed and a player giving, the
      toast reads a "no GM connected" error and nobody's nuyen changed.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* Player3 cannot give *from* Alpha (the button isn't on a sheet they cannot edit; from the console
      `game.sr3e.SR3EQuery.asGM('sr3e.money.give', {payerUuid: <Alpha>, recipientUuid: <Bravo>, amount: 5})` is rejected: "does not own").

## 48. Spells on a willing subject (TODO 191, SR3 p.178, p.183)

**Prerequisites:** an Awakened character (Sorcery) with a non-damaging spell (Increase Reflexes or Invisibility)
and a Combat spell (Manabolt), and a second actor on the scene. No restart needed (no new data fields).

- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* Cast **Increase Reflexes** and pick **yourself**: a "willing targets?" dialog follows the target pick, with
      yourself **ticked** ("the caster"). Cast. The card shows the success count and **no Resist Spell button**:
      a line says "is willing — no Spell Resistance Test (p.183). All N successes set the effect". The Drain
      button is still there.
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* Cast the same spell at another **player's character** (or a Friendly-disposition token): ticked by default.
      Cast it at a hostile NPC: **unticked**; tick it by hand and it skips the test; untick yourself and it
      resists as before.
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* A cast with **zero successes** on a willing subject says the spell fails; Drain is still owed.
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`; a permanent spell shows it only after the set-aside choice)* A **touch** spell on a willing subject adds "No Unarmed Combat Test is needed" (p.178).
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* **Manabolt** (Combat) cast at an ally: the willing dialog appears with **nobody ticked** (not even yourself) and a
      line saying a Combat spell is meant to hurt. Leave it unticked: the usual Resist Spell flow runs. Tick the ally:
      no Resist button, a line says every success sets the effect (0.7.0 ruling, SR3 p.183).
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`; Flamethrower: no willing dialog)* An **Elemental** spell (Fireball) cast at an ally: **no** willing dialog; the dodge / soak flow runs.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; single targets in `cast-windows.spec.mjs`)* A buff (Increase Reflexes, Invisibility, Heal) cast at a player-owned ally, a Friendly-disposition NPC token, and as an
      **area** over several of them: each is ticked by default and none gets a Resist Spell button. An NPC with neutral
      or hostile disposition is unticked.
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* Any non-Elemental spell cast at a **vehicle**: no Resist Spell button, a line says it is not living (p.183).
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* An **area** non-damaging spell lists every target in the radius (the caster included) with its own tick.
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* Press **Cancel** or Esc on the willing dialog: the cast is cancelled and no Spell Pool is spent.

## 49. Smoke, gas and flash clouds (TODO 164, SR3 p.112, p.249-250, p.283)

**Prerequisites:** a scene with a canvas (the in-app Browser pane can't draw one — use a real client), a few
tokens, **at least one movement wall** (and a door you can open and close) near where you will throw, and a
running combat. Gas / Smoke / Smoke (IR) / Flash-Pak grenades from the Projectiles pack on a thrower. No restart.
The texture files are `styles/regions/*.svg`; if a cloud shows only the coloured outline, note it (the Drawing
could not be laid) — the Region still works.

**Marker, expiry, 🧹 (items 0 and 1)**
- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`)* Throw a **Smoke Grenade** in the open: a grey **textured** cloud (a Drawing under a grey Region outline), 10 m
      radius, on every client. Advance **two rounds**: both the Region and the texture disappear.
- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`)* Throw another and press **🧹 Clear blast marker**: both go at once. Delete the Region by hand from the
      Regions layer: the texture goes too.
- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`; gas, thrown inside four walls)* Throw it with a **wall** 3-4 m from the blast point: the cloud **stops at the wall** (a clipped polygon, not
      a circle) and the card says "The cloud stops at the walls". A token behind the wall is not listed in the area.
- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`; gas)* Throw it in a **small closed room**: the cloud fills the room only. **Open the door**, throw again: the cloud
      passes through the doorway. Close it: it does not.
- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`; the Region reaches every client, not looked at on screen)* Players who can't see the spot still see the marker (the Region is visible to all).

**Looks (item 2)**
- [x] *(live 2026-12-28, looked at in the Browser pane, light and dark map; both smokes thickened)* Smoke is grey and dense, **Smoke (IR)** reads rose/warm, **Gas** a thin green haze, **Flash-Pak** a bright white
      wash with strobe spokes. Check each on a busy map and on both a light and a dark scene.

**Wind (items 2 and 6)**
- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`; a second −1, to nothing, not pressed)* As **GM**, the smoke card has **🌬 GM wind: −1 Combat Turn** and **+1**. −1 on a fresh 2-turn cloud: the
      Region's name now says "1 Combat Turn left", a chat line announces it, and it vanishes one round sooner.
      −1 again on a cloud with one turn left: it is blown away. +1 extends it by a round.
- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`)* A **player's** view of the same card shows no wind buttons.

**Smoke visibility (item 3)**
- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`; the target inside, the shooter outside)* A player inside a smoke cloud attacks a token outside it (or the reverse). The GM's TN window opens with
      **Heavy Smoke/Fog/Rain** preselected, an amber line "… stands in smoke — … offered", and the TN already
      includes it. The GM can change or clear the row.
- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`; the row is offered, a thermographic viewer's figure not checked)* Same inside **Smoke (IR)**: **Thermal Smoke** is offered; a thermographic attacker's modifier is +8/+6.
- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`; a cast spell not checked)* Both fighters outside any cloud: nothing is preselected. A cast spell shows the same offer.

**Gas (item 4)**
- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`; the thrown grenade, not the mini-grenade. The soak was 6S Physical until this was played: it is Stun now)* Drag the **Gas Grenade (Neuro-Stun VIII)** from the Projectiles pack (and the Gas Mini-grenade from Ammunition): both are named VIII (maintainer ruling 2026-10-17; the p.283 table row prints VII). Throw the **Gas Grenade**: each token inside (not behind a wall) gets its own "☣ in the cloud" card with
      **Resist Neuro-Stun VIII (6S)**, the speed, the +2 disorientation and the repeat-test-at-+4 rule, and no VII/VIII
      note on a grenade named VIII (an older world copy still named VII shows the amber note). Only the
      character's owner (or the GM) can press it; it opens a Body soak card with **no armour**, Power 6.
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* The Waiting-on panel lists the gas buttons as steps; ✕ clears one.

**Flash-Pak (item 5)**
- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`; the +2 with flare compensation is stated as +4 in all. Cancelling used to kill the button for good: fixed)* Throw a **Flash-Pak**: the GM sees **⚡ GM: who was facing the flash?**; players see it disabled. It lists
      every token, nearest first, with flare compensation pre-ticked for anyone carrying a Flare Comp item.
      Tick two and post: each gets a card with **+4 (+2 with flare compensation)** and the pak's **+2** strobe,
      total +6 (+4), and "nothing is applied". Cancel / tick no one: the button comes back.

## 50. Typing a Combat Pool total under a gyro (TODO 225, SR3 p.282)

**Prerequisites:** a character with a Gyro Mount worn (not in Storage) and a Combat Pool base of 5
(Quickness 4, Intelligence 4, Willpower 2), no armour. As GM. JS only — reload the tab.

- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* The Combat Pool box shows **2** and the note says it is halved by the gyro.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* Type **4** into the total box: after the sheet re-renders it still reads **4** (not 3), and the
      tooltip's "Manual modifier" line reads **+3**.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* Type **2**, then **0**: each reads back exactly.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* Put the gyro in Storage: the box shows the full pool; type **4** and it reads **4** with a modifier of
      the plain difference (base 5 → −1) — behaviour without a gyro is unchanged.
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* Karma Pool and Spell Pool total boxes still accept a typed total as before.

## 51. Vehicle collisions (TODO 189, SR3 p.142-148)

**Prerequisites:** a world with a car (Body 3, Acceleration 14, a driver and one passenger aboard on the vehicle
sheet), a second vehicle, a pedestrian NPC with some impact armour, and a Combat Pool. Three clients if you can
(GM, the driver's player, the pedestrian's player); one will do. JS hot-reloads, but **press F5 once** — the Braking
Test is a new follow-up kind. The dialog is the same from the vehicle sheet (🚗 Collision), the Vehicle Tools HUD
menu, the Chase Scene (💥 Collision) and the 💥 Crash tool (🧍 Hit a pedestrian…).

**A. Hit a pedestrian — accident** (the common case)
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`)* 🚗 Collision, accident, 🧍, the pedestrian, 120 km/h. The preview line reads "100 m/turn → pedestrian 10D"
      (Serious on the table → Deadly) and the vehicle "10M". **Roll the test (driver)**.
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`; autonav and VCR rows not read)* The Driving Test dialog is titled **Braking Test**; terrain/exceeds-Speed-Rating/autonav/VCR rows and an "Other
      modifiers" field; the TN is Handling + the rows. Roll it.
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`)* A **🛑 Braking** card follows: "N successes … speed drops by Acceleration 14 × N", **120 km/h → X km/h**. With 5+
      successes it warns of a **Crash Test** (more than Acceleration × 4) and offers 💥. A **Speed at impact** box is
      pre-filled; only the GM can press **💥 Resolve the collision** (a player sees it greyed).
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`)* The ⏳ Waiting-on panel lists "Resolve the collision" for the GM.
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`; the van and wall plays cover the Crash Test and occupants)* Set the box to **60** and press it: a **💥 Collision** card, "60 km/h (50 m/turn)": pedestrian **5S Physical**,
      the car **5L**, a vehicle soak button and (once it soaks and is damaged) a **Crash Test** button and the occupants'
      resist buttons. With the dodge box ticked there is a **🎯 Dodge (house rule) or take it?** button, the card
      says **HOUSE RULE — not in the book**, and the dodge must beat **1 hit** (an accident). Unticked: a plain
      🛡 Resist Damage button, no dodge.
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`)* The pedestrian's player is the only one (besides the GM) who can press their button. Dodge with 2+ successes →
      "Dodge Successful"; with 1 → "Dodge Failed (a tie goes to the attacker)", the hit carried into the soak.
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`; the Deadly and fully soaked cases not played)* The soak card's **armour type defaults to Impact**; the roll then offers Assign Wound **and a 💥 Knockdown Test** (ruled
      2026-10-17: the core Knockdown rule, SR3 p.124, applied to the collision's Power; the card says the book gives none for
      collisions). Roll it: TN = half the collision's Power, rounded down; a Deadly wound is "knocked down automatically". The
      Knockdown button shows as a step in the combat tracker's **⏳ Waiting-on** panel until pressed. A fully soaked hit offers none.
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`)* 1-20 m/turn (e.g. 20 km/h): the pedestrian takes **2M**; the car "takes no damage" and has no soak button.
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`)* 250 m/turn (300 km/h): the pedestrian **37D** (Power 25 + half, rounded down); the card says "past Deadly".
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`)* Type **9** in Power and **D** in Level before rolling: the card shows 9D and "set by the GM; the rule gives …".

**B. Hit a pedestrian — ram**
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`)* Collision, **Ram**, the pedestrian. The test is a **Ramming Test** (title and rows); on a success the card posts
      under the dice with the pedestrian's code; the dodge must beat **the Ramming Test's successes**; with 0 successes the
      card says **the ram misses**.
- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`)* Chase Scene → **Ramming**: the dialog has a **pedestrian** dropdown and a "dodge — house rule" box; pick one,
      roll — the same card, and the vehicle is **not** reduced by Body × successes (SR3 p.148).
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`)* **Post the collision now** (the second button) posts without any test.

**C. Another vehicle**
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`; the other vehicle's soak dice were always 4: they are its Body now)* Collision, accident, 🚗, speeds 180 and 360 km/h: **15S** soak buttons for **both**; the card says "Accident, not a
      ram: neither vehicle's Power is reduced". The same as a **Ram** (5 successes, Body 3): the rammer's button reads
      **2S**, the target's **15S** (SR3 p.147). Each damaged vehicle offers a **Crash Test**; occupants roll only for
      the level their vehicle actually took.
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`)* A negative speed for the other vehicle (head-on) adds the speeds.

**D. A barrier**
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`)* Barrier, *Heavy Structural Material* (BR 16), 300 m/turn ≈ 360 km/h: "BR × 20 = 320 … 300 — no faster, so it
      stops": the **💥 CRASH!** card at 30D (the existing Crash flow).
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`; the unbelted roll itself not made)* *Standard Glass* (BR 2), 120 km/h (100 m/turn): breaks through, "carries on at 72 km/h, lost 40", **2M** soak
      for the car, and its occupants' buttons: **belted → no damage**, **unbelted → one level lower** (the dialog's
      checkbox text changes for a breakthrough). A **🧱 Open the Barrier Damage tool** button opens that tool (GM only)
      and applies nothing.

**E. Entry points and refusals**
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`; the token HUD's not pressed)* Each of the four entry points opens the dialog with its vehicle/speed filled (the Chase Scene's from the
      participant's speed). No driver aboard: it warns and posts without a test. Cancel posts nothing.
- [x] *(live 2026-12-24, `tests/e2e/collisions.spec.mjs`; the order not checked)* No template actors appear in the pedestrian or vehicle lists; the scene's tokens come first.

## 52. The Concealment view (TODO 195, SR3 p.45, p.231-232, p.236-237, p.270)

**Prerequisites:** a character with a few weapons (one in hand, two ✋-toggled away with Concealabilities such as 5
and 8), a worn armour piece with a Concealability, a spare armour piece **not** worn, an Obvious Cyberarm and a
Synthetic Cyberarm installed, Eyes Cyber Replacement, and Wired Reflexes (internal). A second character as the
looker. Log in as the GM; F5 once (new follow-up kind and button class).

- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* The **Rollable Tables** tab has **👁 Concealment** (GM only — a player does not see it). The character's
      Attributes tab has **👁 Concealment** beside Success Test (GM only).
- [x] *(live 2026-12-24, `tests/e2e/carried-and-seen.spec.mjs`)* The dialog lists, **least concealed first**: the weapon in hand ("in hand") and the Obvious Cyberarm ("obvious")
      at the top with their number box greyed; then ascending by number (the Synthetic Cyberarm is **8**, with a note
      about clothing +3); the GM's-call rows ("Eyes, Cyber Replacement") after the rated; unrated rows last.
      **Not listed:** the unworn jacket, fists, the Wired Reflexes, anything in storage.
- [x] *(live 2026-12-24, `tests/e2e/carried-and-seen.spec.mjs`)* Changing the actor dropdown redraws the list. Unticking a row and **📣 Post to chat** posts a card "What <name> is
      carrying" without it; changing a number changes the card only — the item is unchanged.
- [x] *(live 2026-12-24, `tests/e2e/carried-and-seen.spec.mjs`)* The card tells the table that a lower number is easier to spot. A player sees the 🔍 Test buttons **greyed**.
- [x] *(live 2026-12-24, `tests/e2e/carried-and-seen.spec.mjs`; from the card)* 🔍 (in the dialog, or on the card as GM) opens a Perception dialog: observer, dice = their Intelligence, the
      Concealability, **two readings** — Noticing (full) and A search (p.237: the full Concealability + the Physical
      Search table). There is **no** half-rating option (p.270's was ruled out 2026-10-17). The "Target number" line
      updates live; Concealability 7 searches at 7 (+ the table); nothing goes below 2.
- [x] *(live 2026-12-24, `tests/e2e/carried-and-seen.spec.mjs`; no 💥 forced)* The search reading shows the three search selects; **Strip search (6-10 minutes)** rolls nothing and posts "finds
      the weapon". Otherwise **Roll** makes the roll and, after any 💥, a card gives the successes against the TN and the
      **Perception Success Table** line (1: "Something is there" … 4+: "knows what it is, but no specifics").
- [x] *(live 2026-12-24, `tests/e2e/carried-and-seen.spec.mjs`)* Nothing is written to any item in any of the above.

## 53. Compendium data corrections and their migration (rules check 0.7.0 — melee, bows, spells, firing modes, vehicles, drones, DocWagon medkit)

Needs a world stamped **before 0.7.0** holding: a Sap, a Monofilament Whip, a Shock Glove, a Combat Axe, a Standard Bow
(Str Min 3), the Heavy Crossbow, a Taser, an Uzi III, a Hughes WK-2 and a Generic Surv. Drone VTOL (all from the OLD
packs), a copy of the **DocWagon Paramedic** contact, a second character with an ordinary core Medkit, and a drone named
"Cyberspace Designs Dalmation" on a scene. Log in as the GM and reload once (the migration runs on the active GM's load).

- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* The console reports the 0.7.0 migration; the notification says it migrated documents.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* Sap damage reads **(STR+2)M Stun**; the Monofilament Whip has **Reach 2**; the Shock Glove's damage is
      **(STR-1)M Stun** and its notes carry the extra **+7S Stun** (the roller handles one code — the GM adds the 7S).
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* The Combat Axe is now **Pole Arms/Staff** (POL); its Thrusting Point is **Concealability 12, Reach 0, POL**.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* The Str Min 3 bow is **5M**; a Str Min 2 bow is still **4M**. Heavy Crossbow **6S**.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* The Taser fires **SS**, the Uzi III **SA/BF**.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* Hughes WK-2 Cargo **72**; the Generic Surveillance Drone costs **8,125¥**; the old "Dalmation" is now
      "Cyberspace Designs Dalmatian" (still on its scene, not deleted), 16,000¥, Speed 105.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* The Paramedic's medkit is **Medkit [5]**; the other character's ordinary Medkit is **still Rating 3**.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* A value the GM had typed beforehand (e.g. a Sap at (STR+3)M) is **not** changed. Reloading again changes nothing.
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* In the vehicle compendium there is a **Chrysler-Nissan G12A(passenger)** (57,000¥, Cargo 12, Load 250, 10 seats)
      beside the cargo variant, and only one Dalmatian in the drones.
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* Firearm Recoil Compensation: an old-pack **HK227**, **Ingram Smartgun**, **Ranger Arms SM-3** and **FN HAR** now show
      **Recoil Comp 2** on the item sheet, the **Ingram Valiant 3**; the FN HAR's accessories no longer list a Fold Stock.
      The fire-mode dialog's weapon-comp field opens at that figure. A copy whose Recoil Comp the GM set is untouched.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Gear compendium: **Imaging Scope, Low-Light** and **Imaging Scope, Thermographic** (1,500¥, Concealability -2, Top mount,
      sr3.282) replace the single untyped "Imaging Scope"; the Rating 1-3 magnification scopes are unchanged. An
      "Imaging Scope" already on an actor is left as it was (its kind cannot be known).
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* Both **Chrysler-Nissan G12A** variants show Availability **3/72 hrs** (a world copy at the old 4/96 hrs is corrected).

## 54. Spell cast target numbers from the Target code (rules check 0.7.0, SR3 pp.182, 192-197)

**Prerequisites:** an Awakened character with Sorcery and the spells below (from the Spells compendium, which already
carries the normalised tokens); a second character with a known Essence; a vehicle actor; a token on the scene.
No restart (JS only). Every dialog has a **GM adjustment** field: type +2 once and the card says "GM +2".

- [x] *(live 2026-12-24, `tests/e2e/spells-in-fights.spec.mjs` and `cast-windows.spec.mjs`)* **Heal** / **Treat** at a target with Essence 6: after the target pick, a "target number" dialog shows
      "10 − Essence 6 (p.193) → TN 4"; Cast. The card's TN source reads the same. Essence 5.5 gives TN 5 (rounds up).
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* **Decrease Attribute (Body)**: TN 10 − Essence; the target's Resist Spell button rolls **Body** (the Attribute affected).
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* **Detect Life** (or any Detect): the dialog lists the Detection table rows (in sight 4 / out of sight 6 / different plane
      10) with a "behind an astral barrier (+ Force)" tick. The default is **in sight** for a visible token on the scene,
      **out of sight** for an off-scene target. Pick "different plane": TN 10. Tick the barrier at Force 5 on "in sight": 9.
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* **Analyze Device**: the dialog lists the Object Resistance Table (3 / 5 / 8 / 10) with a familiarity (−2) tick; the card
      states the Force needed (half the Resistance, rounded down) and warns, never refuses, when Force is below it.
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`; Body and half Armor are now applied: 8 + 3 + 1 = TN 12)* A **Physical** spell cast at a **vehicle** actor: the dialog offers the Object Resistance rows (vehicles add Body and
      half Armor — stated, not applied).
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`; Detox and Cure Disease)* **Detox**, **Antidote**, **Cure Disease**: a number field for the toxin Strength / disease Power. Leave it blank: TN 2 and the
      card says it was not entered. Enter 6: TN 6.
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* **Increase Attribute (Strength)** / Cybered / **Increase Reaction** / **Increase Reflexes**: TN is the target's rating in that
      Attribute / Reaction, shown on the card; no dialog beyond the adjustment.
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* **Stabilize**: minutes field; 3 minutes gives TN 7.
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* **Fling** (a ranged attack, SR3 p.197): the cast dialog offers the object flung (a thrown weapon from the caster's items, or "another
      object" with a Damage Code field, the GM's call) and the range band (4/5/6/9); with a thrown weapon chosen each band shows its
      metres at Strength = Force and the band pre-selects from the token distance. The GM's cover/visibility window opens. On a hit the
      target gets the **dodge** declaration (not Resist Spell), then Resist Damage against the object's code on **Impact** armour
      (not Ballistic, and not halved);
      no willing-subject prompt; Drain is still +1(M).
- [x] *(live 2026-12-24, `tests/e2e/cast-windows.spec.mjs`)* A spell whose Target the system cannot read (edit a spell's Target to "ZZ"): Willpower fallback and the card says the GM is
      to check the TN.

## 55. Ranged weapons — range, heavy recoil, minimum range (rules check 0.7.0, SR3 p.110-111, p.118)

**Prerequisites:** a character with Strength 2 and a token on a scene with a grid; a target token. No restart (JS only).

- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`)* **Bow range from the bow's Strength Minimum.** Give the character a Standard Bow with Str Min 5. At 3 m the fire dialog's
      range reads **Short**; at 40 m **Medium** (bands 5/50/150/300). Raise the character's Strength to 9: the bands do not change.
- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`)* **Crossbow.** A Medium Crossbow (Str Min 4): Short to 12 m, Medium to 48 m. A Heavy Crossbow with Str Min blank still uses 5.
- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`; at 3 m Medium at Strength 2, Short at 9)* **A thrown knife** still scales with the thrower's Strength.
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* **Assault cannon.** The Vigorous Assault Cannon at 80 m reads Short (0-100), at 250 m Medium; its fire dialog's recoil
      preview doubles uncompensated recoil (10 rounds, 6 comp = +8).
- [x] *(live 2026-12-24, `tests/e2e/carried-and-seen.spec.mjs`; at 30 m rather than 25)* **Minimum range, missile launcher.** At 12 m its roll window warns "Under 20 m", and the shot is still
      allowed. At 25 m: nothing.
- [x] *(live 2026-12-25, `tests/e2e/carried-and-seen.spec.mjs`; a Cannon Companion launcher; the shot offered, not fired)* **Minimum range, grenade launcher.** At 3 m its roll window warns that a mini-grenade does not arm under 5 m; the shot is still allowed.

## 56. APDS against a vehicle or drone (rules check 0.7.0, SR3 p.116)

- [x] *(live 2026-12-28, `tests/e2e/rockets.spec.mjs`)* AV rounds at a person (CC p.36): load AV in a pistol, shoot someone in Ballistic 6 armour → the soak card reads Ballistic 3 with a note naming CC p.36. Fire an AV rocket at the same person → armour is not halved.

- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`)* Shoot a drone (or vehicle) with an APDS-loaded weapon. On its soak card the Armor is **not** halved and the note reads
      "APDS is not anti-vehicular: treated as normal ammunition". Shoot a person with the same weapon: Ballistic is halved.

## 57. Explosive-round misfire (rules check 0.7.0, SR3 p.116)

**Prerequisites:** a character with a firearm loaded with Explosive (or EX Explosive) rounds. To force it, use the physical-dice
roll is not enough (it has no dice): set the pool to 1 die with a TN of 2 and roll until the die is a 1, or stub `Math.random`.

- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`; Explosive, a Predator's 9M)* Every attack die a 1 with explosive loaded: the result card says the round **MISFIRES**, the shot misses, and offers
      "Resist the misfire (9M, no Combat Pool)" with the weapon's **normal** code (no +1 Power). Click it: a soak card for the
      **shooter**, no Combat Pool field ("Explosive round misfired…"), normal-ammo armour. Nothing is applied until the GM clicks the wound boxes.
- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`)* The same Rule of One with ordinary ammunition: no misfire button.

## 58. Attribute Maximum and specialisations in Spend Karma (rules check 0.7.0, SR3 p.244-245, p.84)

**Prerequisites:** a character with Good Karma ~60, a skill (say Pistols 3, Quickness 4) with one specialisation at base +2 (rolls 5).

- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* **Attribute Maximum.** Spend Karma for a troll's Body (limit 11): the row says "past max" only above **17**, not above 16.
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* **A base raise leaves the specialisation where it was.** Spend Karma, raise Pistols 3 → 4. The skill's specialisation still
      rolls **5** (its bonus drops from +2 to +1); the dice pool dialog's Specialization tier reads 5 dice, not 6.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* Raise Pistols again to 5: the specialisation rolls 5 (bonus +0, "Lv0" on the item sheet). Raise it to 6: still +0, still listed.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* **↺ Undo** the base raises (GM): rating and specialisation come back together as they were.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* **A third improvement works.** Improve the specialisation three times in a row; no validation error, each costs the NEW
      specialisation rating x the table multiplier; one over twice the base shows the amber "over N" warning but still buys.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* Edit the skill's Rating by hand on its item sheet: the specialisation's dice stay the same (the bonus moves the other way).

## 59. The Magic Loss check — a roll of 2 always loses (rules check 0.7.0, SR3 p.160)

**Prerequisites:** an Awakened patient with Magic 1 (set the base by hand), a Deadly physical wound, a medic. Open 🩹 Healing, the Deadly-wound Magic loss step.

- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* The Magic loss card rolls 2D6 and, on a total of **2**, reports a point lost even at Magic 1; a total above Magic is "no loss"; a total at or below Magic loses one.
      (To force a 2, stub `game.sr3e.SR3EHealing._d` to return `{ total: 2 }`; with Magic 1, a 3 must be "no loss".)

## 60. Adept powers above Magic (rules check 0.7.0, SR3 p.168)

**Prerequisites:** an adept with Magic 2 (base). Add from the packs: Imp. Reflexes Level 3, Combat Sense +1, Attribute Boost(STR) at level 3, Imp. Sense: Vision Mag 3.

- [x] *(live 2026-12-24, `tests/e2e/geas-surrender.spec.mjs`; the pack's one Imp. Reflexes at level 3, "Imp. Reflexes [3]")* The Magic tab's Adept Powers shows a red "Above Magic" alert naming **Imp. Reflexes Level 3 (level 3)** and **Attribute Boost(STR) (level 3)**; not Combat Sense +1, not Vision Mag 3 (a magnification, not a level).
- [x] *(live 2026-12-24, `tests/e2e/geas-surrender.spec.mjs`)* Raise Magic to 3: Imp. Reflexes drops off the alert; Attribute Boost stays until Magic 3 too, then the alert disappears. Nothing is clamped or refused.
- [x] *(live 2026-12-24, `tests/e2e/geas-surrender.spec.mjs`)* Power Points still turn red when the total passes Magic.

## 61. The initiate's Astral Pool and Astral Reaction (rules check 0.7.0, Magic in the Shadows p.58)

⚠ New persisted fields (`initiatePoolSpent`, `initiatePoolMod`): **fully restart Foundry**, not F5.

**Prerequisites:** an Awakened character with Magic 5, `Initiate grade` 2 (Magic tab) — and a second Awakened character with grade 0. Two players for the multi-client steps.

- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* **Sheet.** The initiate's Derived Pools shows **Initiate Astral Pool 2 / 2** beside **Astral Combat Pool** (the old "Astral Pool", still ⌊(INT+CHA+WIL)/2⌋). The grade-0 character shows only the Astral Combat Pool. Hover text names the book page. Editing the left box changes spent; the right box adds a manual modifier.
- [x] *(live 2026-12-24, `tests/e2e/astral-pool-and-objects.spec.mjs`)* **Astral Initiative.** Switch to **Astral** mode and roll initiative: the card reads "INT n + grade 2 (Astral Reaction) + 20", the score is Intelligence + 2 + 20 + 1D6. The grade-0 character still gets Intelligence + 20 + 1D6. Dual and Physical modes are unchanged.
- [x] *(live 2026-12-24, `tests/e2e/astral-pool-and-objects.spec.mjs`)* **Astral Perception.** Click **Assensing**: the dialog has "✦ Initiate Astral Pool +[0] of 2 left". Enter 2 and roll: the card label says "+2 Initiate Astral Pool", the pool is Intelligence + 2 dice and the sheet now shows 0 / 2. The grade-0 character's Assensing dialog has no such row.
- [x] *(live 2026-12-24, `tests/e2e/astral-pool-and-objects.spec.mjs`)* **A general test while perceiving.** Dual Nat. mode, roll an attribute and a non-magical skill from the sheet: the row appears and charges. In Physical mode it does not appear. Roll **Sorcery** with dice entered: a warning says Astral Pool dice can't be used on Magical Skill Tests and the pool stays unspent.
- [x] *(live 2026-12-28, `tests/e2e/spells-and-pools.spec.mjs`)* **Astral Combat pool kind (SR3 p.174, fix after 0.8.0).** Astral Combat with both fighters on **Dual Nat.** (or no mode — an astrally perceiving adept): each corner reads "+ Combat Pool (avail. N)", N the sheet's available Combat Pool; resolving charges the **Combat Pool** and leaves the Astral Combat Pool untouched. With the attacker set to **Astral** (projecting mage): that corner reads "+ Astral Combat Pool (avail. N)" and resolving charges the Astral Combat Pool. A corner asked for more than is available warns and rolls only what was deducted. **Damage field (SR3 p.176):** a perceiving adept (Dual Nat. or no mode) reads **(Strength)M** (effective Strength), a projecting mage **(Charisma)M**, a spirit **(Force)M**; a dual being with an active weapon focus reads the weapon's own code, a projector Charisma + the focus. The field stays editable.
- [x] *(live 2026-12-24, `tests/e2e/astral-pool-and-objects.spec.mjs`)* **Astral Combat (two clients).** (Put both fighters in **Astral** mode for this step.) Initiate attacks, a second Awakened actor defends: the initiate's corner has "+ Astral Combat Pool" and "+ Initiate Astral Pool (avail. 2)"; the defender's corner (grade 0) has only the first. Submit 1 initiate die, resolve: the roll uses skill dice + Astral Combat Pool dice + 1, the initiate pool drops to 1 / 2 from the **player's own** client.
- [x] *(live 2026-12-24, `tests/e2e/astral-pool-and-objects.spec.mjs`)* **Refresh.** With the pool spent, advance to the next Combat Turn (or end combat): it returns to 2 / 2. **↺ Reset All Pools** also refills it.

## 62. Combat Pool on a jumped-in drone's gunnery (rules check 0.7.0, SR3 p.152, p.154, p.157)

**Prerequisites:** a rigger character with a VCR (Rating 2), a Combat Pool, and a drone with a mounted weapon (vehicleweapon item) set to **VCR** mode with the rigger as driver; a second drone set to **RCD** with the same rigger; a target actor.

- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* Fire the VCR drone's weapon: the Attack Options dialog has **Combat Pool dice (max N)** beside Control Pool, N = the rigger's available Combat Pool. Enter 2 and roll: the card label reads "+ Combat Pool 2" and the **rigger's** sheet shows 2 more spent. The roll is skill + Control Pool + Combat Pool (+ Sensor).
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* Fire the RCD drone's weapon: no Combat Pool row (Pilot Rating, no pools).
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* Rigger with no Gunnery skill (Default dialog, attribute default): the Combat Pool offered is limited by the Default Table cap.
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* Spend the rigger's pool from another client mid-way (or leave 1 die): asking for more than is left rolls only what was deducted and warns.

## 63. Vehicle armour is hardened — burst and full-auto Power do not count (rules check 0.7.0, SR3 p.132, p.149)

**Prerequisites:** a vehicle with Armor 3 (e.g. an actor with `Armor` set to 3), a character with an Uzi III (6M, SA/BF/FA) and a target the vehicle.

- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* Fire a **single shot** at the vehicle: after the hits, the Resist Damage card's gold note says the Power (3) does not exceed armour 3, hardened armour deflects it, no damage (p.132, p.149).
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* Fire a **burst** (BF, Power +3 → 9, halved 4): the staged Incoming reads 4, but the card **still** says it is deflected (the unaugmented 6 halves to 3). Before this fix the burst beat the armour.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* Fire a **full-auto** burst at Armor 3: same, deflected.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* Raise the weapon's code by hand to 8M (retype the Damage Code in the dialog): Power 4 beats Armor 3, no deflection note.
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* An **AV munition** against Armor 6 (halved to 3): a Power 3 AV hit is deflected, a Power 4 is not.

## 64. Aircraft have a stall speed (rules check 0.7.0, SR3 p.132; Rigger 3 Revised, Running Out of Gas)

⚠ New persisted field (`system.stallSpeed` on vehicles): **fully restart Foundry**, not F5. The aircraft packs and the 0.7.0 migration change too, so the packs must be rebuilt/installed (`npm run packs:install`, Foundry closed).

**Prerequisites:** a world with a vehicle copied from the **old** packs (an owned Cessna C750(Cargo) with Speed 135, or any aircraft made before this change), a fresh Cessna C750(Cargo) from the Vehicles pack, a GM and a player who can drive it.

- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* **Packs.** The new Cessna C750(Cargo) shows **Speed 340** and **Stall Speed 135** on its Stats tab (the book row is 135/340, SR3 p.310). GMC Banshee: Speed 1000, Stall 250. A Cunard liner / any boat: Stall Speed 0, Speed unchanged.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* **Migration.** Load the world with the old Cessna: it becomes Speed 340 / Stall 135. Then edit its Speed to 200 by hand and run `game.sr3e.SR3EMigrations.force()`: Speed stays 200 (the GM's value), Stall Speed stays 135.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* **Editable.** Type a Stall Speed on any vehicle; it saves and survives a reload. Blank/0 means none.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* **Speed rating.** In a Chase Scene give the Cessna a speed of 200 m/turn × 1.2 = 240 km/h: the Accel/Brake dialog's "Exceeds speed rating" tick is **off** (it was on while Speed held 135). At 500 km/h (417 m/turn) it ticks on (above 340).
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* **Below stall.** In the Chase Scene type 120 km/h (100 m/turn) in the Cessna's speed box and press Tab: a warning appears and a chat card "below its stall speed" with a **💥 Crash Test** button; clicking it opens the Crash dialog (nothing is rolled by itself). Re-typing the same speed does not post a second card; type 300 km/h then 100 again and it posts once more. A speed of 0 posts nothing.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* **Braking.** Run the 💥 Collision tool as an accident with the Cessna at 300 km/h so the Braking Test leaves it under 135 m/turn: the Braking card carries the same stall warning and a Crash Test button (one button, not two, when the deceleration already called for a Crash Test).
- [x] *(live 2026-12-28, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* A thunderbird (GMC Harpy Scout LAV): same stall speed 250, and the card says the stall speed applies only at 75 m or higher.

## 65. The Remington Roomsweeper follows the shotgun rules (rules check 0.7.0, SR3 p.277-278)

⚠ New persisted field (`system.shotgunRules` on firearms): **fully restart Foundry**, not F5. The firearms pack and the 0.7.0 migration change too (`npm run packs:install`, Foundry closed).

**Prerequisites:** a character with Pistols, a fresh Rmngton Roomsweeper ShG from the Firearms pack, a copy owned before this change, a target token, and (Items) Shotgun-class shot ammunition (an Ammunition item, Ammo Type Shot) plus ordinary heavy-pistol rounds.

- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`; the two ticks)* **Item sheet.** The Roomsweeper shows **Shotgun rules (p.117; implied for category Shotgun)** ticked; category is still Heavy Pistol, Damage 9S(f). An ordinary Ares Predator is unticked.
- [x] *(live 2026-12-28, `tests/e2e/throws-rigs-roads.spec.mjs`)* **Migration.** The copy owned before this change gains the tick on load (or `game.sr3e.SR3EMigrations.force()`). Untick it by hand and force again: it is set again (the shipped value was wrong); a ShtG keeps working with the box unticked.
- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`; the shot was loaded from a box, not an empty gun; 12 m = 2 spreads, 7S)* **Shot, by default.** With nothing loaded, fire at a token 12 m away: the fire dialog shows **Choke** and the spread box, the recoil line says "Shotgun: 2x uncompensated recoil in Burst Fire", the damage code is **9S(f)** less one Power per spread. Range band is the **heavy pistol** range table (not a shotgun's).
- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`; the soak card not looked at)* **Ammunition.** ↻ Reload offers both the heavy-pistol rounds and the shot box (not rifle rounds). Load the **normal rounds**: fire again: no choke row ("Slugs loaded"), damage code **9M**, the soak card applies no flechette rule. Load the **shot**: 9S(f), choke row back.
- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`)* A Gel or APDS box is not offered for the Roomsweeper.
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* **Gear.** Give the Roomsweeper a laser sight: the GM's TN window does not pre-tick the laser sight (shotguns get none, p.117).
- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`; the default for a character with only Pistols and the migrated label not checked)* **Skill.** The Roomsweeper's attack pool uses the **Shotguns** skill (not Pistols); a character with only Pistols defaults (Quickness). The range bands stay heavy-pistol. The owned copy's skill label reads Shotguns after the migration.

## 66. The Shock Glove's extra 7S Stun (rules check 0.7.0, SR3 p.275-276, p.124)

⚠ New persisted field (`system.extraDamage` on melee weapons): **fully restart Foundry**, not F5. The melee pack and the 0.7.0 migration change too (`npm run packs:install`, Foundry closed).

**Prerequisites:** a Shock Glove from the Melee pack (and one owned before this change), an attacker with Unarmed Combat equipped with it, a target, a GM.

- [x] *(live 2026-12-28, `tests/e2e/shock-stun.spec.mjs`, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* **Item sheet.** The Shock Glove shows Damage `(STR-1)M Stun` and **Extra Damage** `7S Stun`; an ordinary Club's Extra Damage is blank. The old owned glove gains `7S Stun` on load (or after `game.sr3e.SR3EMigrations.force()`); a hand-typed extra code survives.
- [x] *(live 2026-12-24, `tests/e2e/shock-stun.spec.mjs`)* **Fight.** Attack with the glove and win the exchange. The Result card shows the fist's staged damage and its **Resist Damage** button, then a second line "Extra 7S Stun ... resisted separately" with its own **Resist the Shock** button. Both buttons work (the second after the first; each once).
- [x] *(live 2026-12-28, `tests/e2e/shock-stun.spec.mjs`)* **Staging.** With 2 net hits the fist code (STR-1)M stages to S and the extra 7S to D; the tie case (net 0) shows both at base.
- [x] *(live 2026-12-28, `tests/e2e/shock-stun.spec.mjs`)* **Armour.** The target wears Impact 4 armour: the fist card's TN is Power − 4; the **Shock** card says "Impact armour at half (4 → 2)" and its TN is 7 − 2 = 5.
- [x] *(live 2026-12-28, `tests/e2e/shock-stun.spec.mjs`)* **Defender's glove.** Equip the glove on the defender and let the defender win: the extra 7S Stun is offered against the attacker. A defender without a glove, winning, offers only its own code.
- [x] *(live 2026-12-28, `tests/e2e/shock-stun.spec.mjs`; the discharges have been counted since TODO 239)* No damage is applied by itself; the card counts the 8 discharges.

## 67. The bracketed Recoil Compensation — integral accessories (rules check 0.7.0, SR3 p.276-279)

⚠ Two new persisted firearm fields (`system.recoilModIntegral`, `system.integralInUse`): **fully restart Foundry**, not F5. The firearms pack and the 0.7.0 migration change too (`npm run packs:install`, Foundry closed).

**Prerequisites:** a character, a fresh Heckler & Koch HK227 (RC 2, bracketed 3), an Ultimax MMG (bracketed 6), an Ares Predator, an HK227 copied from the old pack, a target token.

- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`; the fields; the old copy's migration not checked)* **Item sheet.** The HK227 shows Recoil Comp `2` and **Recoil Comp (integral)** `3`; the Ultimax `0` / `6`; the Predator's integral field is blank. The old HK227 gains 3 on load (or after `game.sr3e.SR3EMigrations.force()`); type 9 there first and it stays 9.
- [x] *(superseded by §77m: the tick is in the GM's window now, not this dialog)* **Fire dialog, HK227.** Its Recoil comp bar has the tick "Integral accessories in use (stock folded out / tripod set up) - RC 2 → 3", **unticked**, Weapon comp 2. Tick it: Weapon becomes 3 (not 5), the Total and every mode's recoil preview drop by 1. Untick: back to 2.
- [x] *(superseded by §77m: the GM rules each shot, nothing is remembered)* **Remembered.** Tick it and confirm; fire again: the tick is already on. Untick and confirm: next time it is off.
- [x] *(superseded by §77m: the integral figure is ticked in the GM's window, not typed here)* **Typed override.** Tick, type 4 over the Weapon figure and confirm: the sheet's integral field now reads 4 and the plain Recoil Comp is still 2.
- [x] *(live 2026-12-24, `tests/e2e/bursts-weapon-damage.spec.mjs`; the tripod is ticked in the GM's window and takes 12 off, +20 to +8)* **Ultimax tripod.** FA, 10 rounds, with the tripod ticked: the recoil preview is **+8**; unticked **+20** (SR3 p.115's worked MMG example).
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* The Ares Predator's dialog has **no** tick.
- [x] *(live 2026-12-24, `tests/e2e/bursts-weapon-damage.spec.mjs`; two rounds left, the dialog's RC 2, no recoil)* A short burst on a nearly empty clip (trackAmmo on) recomputes recoil with the ticked figure.

## 68. Shock weapons stun the target (rules check 0.7.0, SR3 p.124-125)

⚠ New persisted field (`system.shock` on melee weapons and firearms): **fully restart Foundry**, not F5. The packs and the 0.7.0 migration change too (`npm run packs:install`, Foundry closed).

**Prerequisites:** a Stun Baton (Melee pack), a Defiance Super Shock (Firearms pack), a Shock Glove, an old copy of each owned before this change, an attacker, a target with Impact armour 4 and a player owner, a GM, a combat with both in it.

- [x] *(live 2026-12-28, `tests/e2e/shock-stun.spec.mjs`, `tests/e2e/old-copies-and-aircraft.spec.mjs`)* **Item sheet.** The Stun Baton, Shock Glove and Super Shock show **Shock weapon** ticked; a Club does not; a Taser-category firearm shows it ticked by itself. The old owned copies gain the tick on load (or `game.sr3e.SR3EMigrations.force()`).
- [x] *(live 2026-12-24, `tests/e2e/shock-stun.spec.mjs`)* **Melee.** Hit the target with the baton (6S Stun). The soak card shows "Armour type" Impact at **half** (4 → 2) and, under Roll to Resist, a **⚡ Resist the stun** button with the note "Power 6 − ½ Impact (2) − the successes …". Only the target's player (or the GM) can press it; it is on the ⏳ Waiting-on panel.
- [x] *(live 2026-12-28, `tests/e2e/fight-and-care-odds.spec.mjs`; it can only explode on a hurt target, TN 7 or more)* **The test.** Press it: the roll is Body or Willpower, **whichever is greater**, against TN **4** (the card says which). If it explodes (💥) the result waits for the last wave.
- [x] *(live 2026-12-24, `tests/e2e/shock-stun.spec.mjs`)* **The result card** says "Stunned for N Combat Turns: Power 6 − ½ Impact 2 − S successes". N = 6 − 2 − S, and with S = 4 or more it reads **Not stunned** with no Mark button. Nothing is applied by the roll.
- [x] *(live 2026-12-28, `tests/e2e/fight-and-care-odds.spec.mjs`)* **⚡ Mark stunned (N Combat Turns).** The target's owner (or the GM) clicks it once: the token gets the **Stunned (shock weapon)** icon, and every roll of that actor shows +2 on its TN ("Stunned +2 (N Combat Turns)" in the breakdown) - skill roll, Knockdown, and the **Dodge Test** TN line ("+2 stunned"). Another player cannot press Mark.
- [x] *(live 2026-12-24, `tests/e2e/shock-stun.spec.mjs`)* **Count.** Advance the combat one Combat Turn (new round): the sheet/flag turns drop by one (`actor.getFlag('The2ndChumming3e','stunTurns')`). At 0 a chat line says the target is no longer stunned and the icon and +2 go. Ending the combat clears it too.
- [x] *(live 2026-12-24, `tests/e2e/shock-stun.spec.mjs`)* **End Combat asks first.** Press **End Combat** and answer **No**: the stun and the fight stay (pools, aim and Spell Defense go through the same gate). Answer **Yes**: the combat goes and the stun clears.
- [x] *(live 2026-12-24, `tests/e2e/shock-stun.spec.mjs`)* **Soak while stunned.** Hit an already-stunned target with any weapon: its Resist Damage card's TN label reads "Power N − Armour + 2 stunned" and the TN is 2 higher. The soak of the hit that STUNS it (before ⚡ Mark) has no +2. Hit someone with the M&M **Shock Hand**: the stun button appears.
- [x] *(live 2026-12-24, `tests/e2e/shock-stun.spec.mjs`)* **By hand.** Remove the icon from the token HUD: the +2 stops (flag cleared). Tick it on by hand: the +2 applies with no count; the GM tracks the duration.
- [x] *(live 2026-12-24, `tests/e2e/shock-stun.spec.mjs`)* **Shock Glove.** Win a melee exchange with the glove: the fist's Resist Damage card has **no** stun button; the **Resist the Shock (7S Stun)** card has one, and its Power is **7** (not the staged Power).
- [x] *(live 2026-12-24, `tests/e2e/shock-stun.spec.mjs`)* **Ranged.** Shoot the Super Shock (10S Stun): the soak card's Armour type defaults to **Impact** at half, and the stun button states Power 10.
- [x] *(live 2026-12-28, `tests/e2e/shock-stun.spec.mjs`: a Club; `tests/e2e/guns-and-drones.spec.mjs`: the Predator)* A hit with an ordinary weapon (Club, Predator) shows no stun button.

## 69. Cyberlimb Mods — book corrections and in-limb cyberweapons (TODO 255, SR3 p.303, M&M pp.36-41)

The packs change (`npm run packs:install`, Foundry closed). Copies already on characters keep their old numbers until the 0.7.1 migration (TODO 256).

- [x] **In-limb weapons.** Install the Cyberlimb Mods **Spur** (SR3 Cyberware) and **CyGun Shotgun(ShtG)(CYB)** (M&M Cyberware) on a new character: a melee **Spur** (STR)M and a firearm **CyGun Shotgun** 8S appear on the weapons tab, each linked to its implant. The in-limb **Venom Sack** makes no weapon. *Walked by the agent 2026-10-23 (mcp-api as active GM, a disposable actor, deleted).*
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* **Pack values.** After `packs:install`, drag from the compendiums: Direct Neural Interface 4,500¥ 5P-Q; the SR3 in-limb Smartlink 6/4 days, Street Index 1.5; Mount, Tracking 25,000¥; Cyber Holster 5P-N; the Cyberlimbs Fingertip Compartment 0 Essence; Rigger Decryption Module **[10]** (Cyberlimb Mods) at 175,000¥, and only one [1].

## 70. Weapon mods — book corrections in the generated accessories (TODO 258, SR3 p.281-282, CC pp.33, 80-83)

The gear packs change (`npm run packs:install`, Foundry closed).

- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* **Cannon Companion gear:** Sawed-Off Shotgun Barrel 64¥; Rangefinder's description reads **Mount: Top**; **Laser Sight, Low-Power** 800¥, Mount Top/Under, page cc.82, and its description gives Design Points +100 × 8.
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* **SR3 core gear:** no low-power laser sight remains; Smart Shades I (Cost 6000¥) shows page sr3.281 and the "double the nuyen" line; Ultrasound Shades and Gas Vent I carry their source notes.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* **Man & Machine gear:** Smart Shades II say "Derived; not printed".

## 71. Karma on NPCs, and Total Karma in the ledger (Karma audit, 2026-10-25, SR3 p.242-246)

**Prerequisites:** an `npc` actor owned by Player2 (so it is a player character), and a non-human character
owned by a player. JS only — reload the tabs, no restart.

**Walked by the agent 2026-10-25** (mcp-api as active GM, fresh code, test world; actors restored after).

- [x] The NPC's sheet has **no** Good Karma, Total Karma, Award Karma…, Spend Karma… (Bio → Resources) and **no**
      Karma Pool block (Attributes); Nuyen and Combat Pool are still there. A character's sheet still has all of them.
- [x] Calling Award Karma / Spend Karma on the NPC's sheet only warns "has no Good or Total Karma to award" / "has no
      Good Karma to spend" — no dialog, no ledger line.
- [x] **🎖 Session Rewards** lists the NPC as "(no karma — NPC | ¥…)". Award 25 karma and ¥100 to the NPC and a troll at
      Total 0, Pool 3: the troll gets Good Karma +24, Total 25, Pool 4; the NPC gets ¥100 only; the card says
      "No karma for <NPC> — an NPC carries no karma fields" and cites SR3 p.242.
- [x] The troll's 📒 Ledger has four lines: Good Karma +24, **Total Karma +25 (0 → 25)**, Nuyen +¥100, Karma Pool +1.
- [x] By eye: the NPC's Resources row (Nuyen, ± Funds…, 🛒 Buy gear…) lays out sensibly without the karma boxes. · maintainer, 2026-12-04
  - Suggestion (maintainer): move ✨ Award Karma, Spend Karma, Hand of God and 🔧 Buy modded… to a second line below.
- [x] `game.sr3e.SR3EMigrations.force()` on a character whose Karma Pool was burned (a "Karma Pool" ledger line with a
      negative change) leaves the Pool where it is; the migration's own ledger lines, if any, read "Migration 0.x.y: …",
      not "By hand". — ✅ 2026-12-03, `tests/e2e/karma-seat.spec.mjs`

## 72. Buy gear — the card remembers, the store, one item per level (bugs reported 2026-10-25, SR3 pp.272-273)

**Prerequisites:** a character owned by Player2 with ¥50,000 and an Etiquette skill. JS only for the card; the packs
need `npm run packs:install` (Foundry closed) and a restart.

**The card is recorded on the message**
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* Player2 buys a Fichetti Security 500 through a contact and gets a "Source found" card. Player2 presses 🤝 and
      haggles. **On the GM's tab** the card's 🤝 and 💴 are now greyed out (hover: "Already haggled…" / "The haggle set
      a new price…"), and only the haggle card's 💴 is live.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* Player2 presses 💴 on the haggle card and confirms. On the GM's tab that 💴 is greyed out ("Paid."). **F5 on both
      tabs**: still greyed out.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* Press 💴 on a fresh card and **Cancel** the confirm: the button is live again and nothing was paid.

**At the store, or through a contact** (needs the restart: new `legality` field)
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* 🛒 Buy gear → search "armor jacket" (Legal, SR3 p.284): the dialog opens on 🏪 **At the store**, the contact,
      Etiquette, TN and Street Index rows are hidden, the preview reads "List price ¥900". Buy at the store → a
      "🏪 At the store" card at ¥900 with 💴 Pay; paying adds the jacket and the 📒 Ledger line. No Etiquette roll.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* Search "ares predator" (6P-E): the dialog opens on 🤝 **Through a contact**; the legality note says a permit is
      needed. Switch to 🏪: the note turns amber but the button still works (warn, never refuse).
- [x] *(live 2026-12-28, `tests/e2e/buy-and-build-odds.spec.mjs`)* Switch a Legal item to 🤝: the contact flow runs as before (Etiquette, Street Index, 🤝 haggle for the discount).
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* The haggle's result card counts the dice: "N vs M — net K" matches the two roll cards' successes, and the price moves
      5% per net success (it read "0 vs 0 — no movement" whatever was rolled until 2026-10-26).
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* The item sheet of a Katana shows Legality "5-B", editable. A clip of Regular rounds reads "As Weapon".
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* `game.sr3e.SR3EMigrations.force()` on a character with an old Ares Predator from the compendium (Legality blank):
      it reads 6P-E afterwards; one whose Legality was typed keeps it.

**One item per level** (restart Foundry after `npm run packs:install`)
- [x] *(live 2026-12-28, `tests/e2e/buy-and-build-odds.spec.mjs`)* The SR3 gear compendium has ONE "Pocket Computer". Its sheet's Level dropdown reads 10 Mp, 25 Mp … 1000 Mp, and
      picking 250 Mp sets the cost to 25,000¥. Dragged onto a character it reads "Pocket Computer [10]".
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* 🛒 Buy gear → search "pocket computer": one hit; the Level picker says "250 Mp"; buying it adds
      "Pocket Computer [250]" at 25,000¥ list.
- [x] *(live 2026-12-28, `tests/e2e/buy-and-build-odds.spec.mjs`)* Same for Wrist Computer, Telecom, Table Top PC, headware Memory (cyberware), ECCM, a SkillSoft Jukebox (its
      ports) and the Virtual Instrument chips.
- [x] *(live 2026-12-25, `tests/e2e/adept-play.spec.mjs`)* The SR3 adept powers have ONE "Imp. Reflexes": dropped on an adept it reads "Imp. Reflexes [1]"; picking level 3
      on its sheet makes it "Imp. Reflexes [3]", 5 Power Points, +3 Initiative dice, and on a Magic 2 adept the sheet
      warns it is above Magic. "Killing Hands" dropped on the same adept keeps its plain name.
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* `game.sr3e.SR3EMigrations.force()` on a character holding an old "Pocket Computer (250Mp)" and "Combat Sense +2":
      they become "Pocket Computer [250]" (rating 250) and "Combat Sense [2]" (level 2, still two Combat Pool dice).

## 73. 🛒 Buy ammo from the gun (TODO 271, branch `feature/buy-ammo-from-gun`)

**Prerequisites:** a character owned by Player2 with an Ares Predator (15(c)), a grenade launcher, a bow, and ¥5,000.
JS only — no restart.

- [x] The Predator's item sheet has **🛒 Buy ammo** in its header; a melee weapon's and an unowned compendium gun's do not. — ✅ 2026-12-03, `tests/e2e/buy-ammo.spec.mjs`
- [x] Click it: Buy gear opens titled "…ammunition for Ares Predator", a line "🔫 Ammunition for Ares Predator — 15-round — ✅ 2026-12-03, `tests/e2e/buy-ammo.spec.mjs`
      (c), HPist class", and the list fills at once: 15-Rnd Clips (Regular, APDS, Gel…) and loose rounds — no 10-Rnd
      clips, no arrows, no mini-grenades, no Assault Cannon rounds, no darts. Typing "gel" narrows it.
- [x] Buy "Gel Rnds" (at the store or through a contact) and pay: the new box on the sheet has Gun class **HPist**. — ✅ 2026-12-03, `tests/e2e/buy-ammo.spec.mjs`
- [x] The grenade launcher's 🛒 Buy ammo lists only mini-grenades; the bow's only arrows. — ✅ 2026-12-03, `tests/e2e/buy-ammo.spec.mjs`
- [x] ↻ Reload the Predator: the bought box is offered, as before. — ✅ 2026-12-03, `tests/e2e/buy-ammo.spec.mjs`

## 74. Metatype Shift and Generic NPCs (TODO 272, 273 — SR3 p.56, p.245)

Needs Foundry running with a Little Black Book archetype in an Actor compendium; a portrait module is optional (walk it once with, once without).

- [x] **Meet the contact shifts the stats.** Open Meet the contact on an ork archetype (e.g. Dock Worker if a troll). Pick **Human**: the amber line reads "Stats are adjusted from the book's ork to human (SR3 p.56): Body 9 → 6, …". Create NPC: the sheet shows those numbers, metatype Human, Essence and skills unchanged, and a notification repeats the changes. Picking the book's own metatype shows no amber line and changes nothing. — ✅ 2026-12-03, `tests/e2e/npcs.spec.mjs (SWAT ork → human; the notification not asserted)`
- [x] **Caps and floor.** Make a human Face-type NPC an ork or troll and check no attribute exceeds round(limit × 1.5) from the Racial Attribute Limit Table (p.245) and none is below 1. — ✅ 2026-12-03, `tests/e2e/metatype-shift.spec.mjs` (Mercenary and Human Ghoul made trolls)
- [x] **Traits follow the metatype.** On a troll made from a human archetype: Body shows the dermal-armour +1 (derived), melee Reach has +1, and the vision line says thermographic. Switch the same actor to human by hand: all three go. — ✅ 2026-12-03, `tests/e2e/metatype-shift.spec.mjs` (the Mercenary's cybereyes removed first — they replace racial vision)
- [x] **Make a Generic NPC.** GM: Actors tab → right-click an NPC → **Make Generic NPC…** (also `game.sr3e.SR3EGenericNpc.create({ archetypeUuid })` for a compendium archetype). Dialog: Seattle mix is preselected; typing in a race box switches to Custom. Confirm: the actor's prototype token is **unlinked**, numbered, ring and vision on; `actor.getFlag('The2ndChumming3e','genericNpc')` holds the mix; the actor is **not** a template (it appears in target lists). — ✅ 2026-12-03, `tests/e2e/npcs.spec.mjs (through `SR3EGenericNpc.create`; the context-menu entry not clicked)`
- [x] **Each token is a person.** Drag 10+ tokens onto a scene (GM client, the active GM). Open several: their metatypes differ (roughly 2 in 3 human with the Seattle mix), stats are the book's shifted for that race, and with a portrait module each has a face of its race whose job matches the archetype. With no portrait module the stats still vary and the token keeps the prototype art. — ✅ 2026-12-03, `tests/e2e/metatype-shift.spec.mjs` (15 tokens, no portrait module); faces by eye with sr3e-portraits on — ✅ maintainer, 2026-12-04 (Taxi Driver ×6)
- [x] **The sidebar actor is untouched** (still the book's race and numbers), and wounding one token does not wound the others or the sidebar actor (TODO 260). — ✅ 2026-12-03, `tests/e2e/npcs.spec.mjs`
- [x] **A custom mix** of `troll 1` makes every token a troll; a linked copy of the actor is not rolled. — ✅ 2026-12-03, `tests/e2e/npcs.spec.mjs`
- [x] Reload the GM tab after pulling this branch (a stale GM client will not roll — the hook runs on the client that creates the token).
## 75. The core rulebook's sample characters (TODO 274, SR3 pp.65-80 and record sheets pp.326-329)

**Prerequisites:** `npm run packs:install` (Foundry closed) and a restart; a test world with Player2 and a GM. The numbers
under each character are the book's — check them against the sheet, not the other way round.
`node tests/run.mjs core-archetypes` proves the pack matches the book on paper; this walks it in Foundry.

- [x] Compendium sidebar → Reference → **Sample Characters** holds the book's **sixteen** (SR3 pp.65-80) among its 20 characters; the other four are not from the core book.
      The core rulebook is never switchable (`SR3ESourceBooks.isAllowed` always allows a `.core` book), so unticking it in
      *Configure Source Books* leaves the pack visible — that is expected. — ✅ 2026-12-28, `tests/e2e/core-archetypes.spec.mjs`
- [x] Drag **The Adept** into the world. Body 5, Quickness 6, **Strength 6 → 7** (Improved Strength), Intelligence 6, Willpower 4,
      Essence 6, Magic 6. **Reaction 8** and Initiative **8 + 2D6** (Increased Reflexes 1). Combat Pool **8**. Unarmed Combat 6, Clubs 5
      (specialisation Rattan Sticks 7). The five adept powers are on the Magic tab; Pain Resistance at level 3.
- [x] **Combat Decker** (ork): Strength 5 → **7**, Reaction 4 → **6**, Essence **1.54**, Combat Pool **7**, Hacking Pool **4** by the
      core formula ⌊(INT+MPCP)÷3⌋ (SR3 p.207) — that is the **Orthodox SR3** ruleset; under **Matrix Defragged** (the default) the same
      sheet shows **7** (INT + ⌊MPCP÷3⌋, MDF p.11). The pool follows the world's Matrix ruleset (TODO 275, §76). The Ceska Black Scorpion reads
      loaded **35/35** (35(c)); the record sheet's "50 rounds and 20 explosive rounds" are the 15 spare Regular and 20 Explosive
      rounds, as two loose-round stacks. — ✅ 2026-12-28, `tests/e2e/core-archetypes.spec.mjs`
- [x] **Combat Mage** (troll): Body 6 → **7** (the hide, nothing else), Spell Pool **5**, Astral Combat Pool **7**, Combat Pool **7**,
      Essence 6. Seven spells, each at its printed Force in the name; Manaball and Powerball say *Exclusive*. — ✅ 2026-12-28, `tests/e2e/core-archetypes.spec.mjs`
- [x] **The Mercenary** (troll): Body 10 → **13**, Quickness 5 → **7**, Strength 9 → **11**, Reaction 4 → **5**, Initiative 5 + 2D6,
      Essence **1.02**, Combat Pool **7**. The Ares Antioch is loaded with a mini-grenade stock beside it.
- [x] **Street Samurai**: Body 4 → 6, Reaction 6 → **11** (Wired 2 + Reaction Enhancer 1), Initiative 11 + 3D6, Essence **.01**,
      Combat Pool 7. ⚠ **Strength 5 → 8 here, the book prints 7** — Strength Enhancement 3 is +3 in the packs; known, TODO 274.
- [x] **Drone Rigger** and **Vehicle Rigger**: with the rig active, rigged Reaction **9** / **11**, Control Pool **9** / **11**,
      Combat Pool 7 / 8; Essence 1.43 / 0.44. — ✅ 2026-12-28, `tests/e2e/core-archetypes.spec.mjs`
- [x] **Street Shaman**, **Tribal Shaman**, **Street Mage**: Spell Pool 5, Astral Combat Pool 8 (Street Mage 8, Tribal 8), Magic 6;
      the shamans' totem reads Rat / Raven, the mage's tradition Hermetic.
- [x] Every character: Karma Pool 1, a token with sight and the dynamic ring, `bookPage` shown as the book and page, and the
      Notes tab names the priorities, lifestyle, contacts and starting nuyen (the 3D6 × 100¥ is rolled by the GM). — ✅ 2026-12-28, `tests/e2e/core-archetypes.spec.mjs`
- [x] Put one of them in a combat: the weapons roll, the loaded magazine counts down, Reload uses the spare clips. — ✅ 2026-12-28, `tests/e2e/core-archetypes.spec.mjs`
- [x] **The 0.10.0 fixes, live (TODO 329, 330, 346):** `npm run packs:install` with Foundry **closed**, then start it.
      From the pack: the Combat Decker's and Tech-Wiz's deck is equipped (Hacking Pool shows), the Combat Mage's
      Manaball and Powerball say Exclusive, both riggers' Vehicle Control Rig is the active one (Control Pool 9 / 11).
      A sample imported **before** the update gets the same after the 0.10.0 migration; a deck, rig or limit side the GM
      had already chosen is kept. Then `npx playwright test core-archetypes` — no expected failures left. — ✅ 2026-12-28, `tests/e2e/core-archetypes.spec.mjs`

## 76. The Hacking Pool follows the world's Matrix ruleset (TODO 275, SR3 p.207, MDF p.11)

Found live 2026-10-26: the Combat Decker sample showed 7 where the core book gives 4. One derived value now:
Orthodox → ⌊(INT + MPCP) ÷ 3⌋ (SR3 p.207); Defragged → INT + ⌊MPCP ÷ 3⌋ (MDF p.11). The equipped deck's MPCP feeds it; an
Orthodox decker with no deck item uses `system.orthodoxDeck.mccp`. The ruleset setting needs a **full restart** to change.

**Prerequisites:** the **Combat Decker** from Reference → Sample Characters in the world (CMT Avatar equipped); a disposable
copy is fine. Note the world's current `matrixRuleset` and restore it afterwards.

- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* **Defragged** (default): Derived Stats → Hacking Pool reads **7** (tooltip "INT … + floor(MPCP … / 3) (MDF p.11)").
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* **Orthodox** (Configure Settings → Matrix ruleset, restart): the Hacking Pool reads **4** (tooltip "floor((INT … + MPCP …) / 3) (SR3 p.207)"), on the character tab **and** the Orthodox Matrix tab's Derived Stats — the same number.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* **One value everywhere (Orthodox):** an Orthodox cybercombat/IC roll dialog offers up to **4** Hacking Pool dice; spend 2 → the sheet reads 2 / 4.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* **Actor-held deck:** under Orthodox, an actor with no deck item and `orthodoxDeck.mccp` 6, INT 5 → pool **3**. Under Defragged the same actor has no pool.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* Restore the original ruleset setting and restart.

## 77. Mods installed inside an item (TODO 276, branch `claude/quirky-mayer-32wuvg`)

**Full Foundry restart** — firearm, melee, armour, cyberware, gear, bioware and vehicle-mod models gained `installed` /
`modifiers`. A character with an Ares Predator (or any firearm) and Cybereyes; a Gas Vent II and a Smartgun, external from
the gear compendium; a second user (Player2) owning the character.

- [x] **Automated — `tests/e2e/mods-installed.spec.mjs`** (2026-12-03, as Player2): Gas Vent from the compendium on Barrel
      (RC 1; Level 3 → RC 3, the gun's own RC unchanged); a Smartlink moved from the inventory (gone from it, smartgun flag on);
      a Silencer warned about the full barrel mount and installed (`wants: Barrel`); Chemical Seal warned "a mod for armour";
      ⏏ back to the inventory; 🗑 through the confirm; the gun copied to another actor keeps its mods; a GM-only world item's
      mod not owned and its sheet not editable by Player2, whose install returns false. **Still by hand:** the 🔧 chip and
      tooltips, the fire dialog, Vision climbs, the world-item / unlinked-token copies, dragging a gun over a gun.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Install from the compendium:** open the Predator's sheet; **Installed mods** says "Nothing installed". Drag Gas Vent II
      from the compendium onto that section → it is listed (mount **Barrel**), the inventory does NOT gain a Gas Vent.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Changes:** ✎ the Gas Vent → its sheet says "🔧 Installed in Ares Predator". **+ Add a change** → Recoil Compensation 2.
      Close it: the Predator's row shows **RC 2** in Changes, the summary chip "RC 2" (tooltip "RC 2: Gas Vent II +2").
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* **The fire dialog:** fire the Predator SA → Recoil comp → Weapon reads **2** (tooltip names the Gas Vent). Type 3 over it,
      fire: reopen the gun's sheet — its own RC is **1**, not 3 (the vent's 2 is never baked in).
- [x] *(live 2026-12-28, `tests/e2e/throws-rigs-roads.spec.mjs`: an Uzi's full-auto box: a Predator has none)* **Move, not copy:** drag a Smartgun, external from the compendium into the character's inventory, then drag it from the
      inventory onto the **Predator's row** on the Combat tab → it is installed and gone from the inventory; the row shows 🔧2.
      Give it a change "Smartgun system" (ticked) → the fire dialog's Smartgun box is pre-ticked.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Mount warning, never a refusal:** install a second barrel accessory (a Silencer) → a warning "The barrel mount already
      holds Gas Vent II…", and it is installed anyway. Its row's mount reads amber **⚠ Barrel** (tooltip: wants the barrel mount,
      which already holds the Gas Vent) — not "—" / "No weapon mount" (fixed 2026-10-27).
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **A Level picked on an installed mod sets its price:** ✎ the Gas Vent, Level 3 → 700¥, Conceal (-2), 0.75 kg on its sheet
      AND in the gun's Installed mods (it kept level 1's 250¥ before the 2026-10-27 fix — the form's own submit put it back).
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Wrong kind warns:** drop an armour mod (Chemical Seal (Armor)) on the Predator → "is a mod for armour, not a weapon", installed.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`; the 🗑 in `mods-installed.spec.mjs`)* **⏏ Take out:** ⏏ the Silencer → it is in the inventory again, gone from the gun. **🗑** the Chemical Seal → confirm → gone entirely.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **It travels:** drag the Predator to another actor → its mods are there. Drag it to the Items sidebar → the world item
      shows the same mods. An unlinked token of an NPC with a modded gun: install in the token's copy; the sidebar NPC's gun is unchanged.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Vision climbs:** on the Cybereyes' sheet, drop any gear item into Installed mods, ✎ it, add a change **Thermographic
      vision**. Fire at a target in darkness: the GM window's vision reminder / pre-selected vision offers **thermo** from
      "Cybereyes (…)". Move the Cybereyes to Storage → it is gone.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Player2** (owning the character, not the GM): installs, ✎ edits, ⏏ and 🗑 all work. Player2 opening a GM-only item's mod sees it read-only.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Dragging a gun over a gun** on the Combat tab still only sorts — nothing is installed.

- [x] *(live 2026-12-28, `tests/e2e/mods-installed.spec.mjs`)* **An implant in Storage does nothing:** cybereyes, a plated cyberarm or a cyberskull's rig
      put away → no thermographic vision, no dermal armour, no VCR. Its Essence stays spent.

### 77b. Armour with mods (TODO 276, armour slice — the maintainer's rulings of 2026-10-27; CC pp.51-54)

**Full restart** (ArmorData gained `hardened`, modifiers gained `perRating`). Use an Armor Jacket (5/3, 900¥, 3/36hrs, SI .75,
Conceal 6, 2 kg) on a character with Quickness 3; from the Cannon Companion gear compendium Fire Resistance, Insulation, Gel Packs.

- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Rated mod:** drop Fire Resistance on the jacket's sheet (Installed mods), ✎ it, Level 3 → its Changes row reads "Power − vs fire", 1, **per level** ticked
      (untick and re-tick it: it stays a per-level change); the jacket reads "With mods: 5B / 3I · Conceal 6 · 2 kg · 1,200¥ · Avail 4/48hrs · SI 1 · mod points 3 / 8".
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Insulation [3]:** Conceal 5, weight 3.5 kg, Avail 5/60hrs (each mod once), mod points 6 / 8.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Caps warn, never refuse:** set Fire Resistance to 6 → amber "one mod may be at most 5"; add more to pass 8 total → "at most 8".
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Gel packs:** install → "hardened", Conceal halved (5 → 2), weight +25%, cost 4,500¥ + the other mods, Avail TN ×2 / time ×4,
      mod points unchanged. Install a second set → warned. Drop gel on a Form-fitting Shirt / Diving Armor → warned, installed.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Wearing it:** Combat tab → Currently Worn says "(hardened — CC p.51)" and "Protects: Fire res. −3 · Insulation −3";
      Combat Pool loss reads the gel figures (7/4 vs Quickness 3 → −2) — the jacket alone was −1. Wear a Lined Coat too → amber
      "nothing layers with it". A helmet with it → no warning.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Soak — deflected:** shoot the wearer with a 6M pistol SA → the soak card says "🛡 Deflected (hardened): Power 6 … does not
      exceed the hardened armour's … — no damage" only when the Power ≤ 5; a burst (6M + 3) still compares 6, not 9. APDS: compared
      to half (2). Nothing is applied — the GM still decides. The protections note lists Fire / Insulation for the GM.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Knockdown** with gel armour: the dialog says "Includes gel-packed armour +2 (CC p.54)".
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Military armour:** the CC compendium's Heavy Military Armor has Hardened ticked; worn alone, a 9M ranged shot reads deflected.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Host warnings:** Fire Resistance on a Secure Jacket → "SecureTech armour clothing takes no modifications", installed anyway;
      on a Security Helmet → helmets warning. A Signal Locator (Armor) on the jacket → "SR3 p.284 prints it as an option for security
      armour and helmets"; on the helmet → nothing.
- [x] *(live 2026-12-28, `tests/e2e/migrations.spec.mjs`)* **Migration:** in a 0.8.0 world, an owned Fire Resistance (Armor) / Gas Vent II with no Changes gains them on load; one a GM
      edited keeps the GM's; an owned Heavy Military Armor becomes Hardened.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Concealment view / encumbrance** read the gel jacket at Conceal 2 and its +25% weight.


### 77c. One Gas Vent, the rifle stock, the 🔧 tooltip (TODO 276 — the maintainer's rulings of 2026-10-27)

**Full restart** (packs changed). Cannon Companion ON to start.

- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **One item:** the SR3 gear compendium has ONE "Gas Vent (Weapon)" (no I/II/III); the Cannon Companion gear compendium has no
      Gas Vent IV. Its sheet's Level dropdown offers **1-4**; picking 3 sets 700¥, Conceal (-2), 0.75 kg; picking 4 sets 1,000¥ and
      Book cc.35. Its Changes row: Recoil Compensation 1, **per level** — installed in a gun, the gun's RC rises by the level.
- [x] *(live 2026-12-28, `tests/e2e/mods-installed.spec.mjs`: the level list itself; 🛒 not opened with the book off)* **Cannon Companion OFF** (Configure Source Books): the Level dropdown and 🛒 Buy gear offer **1-3** only; a vent already at
      level 4 still shows 4 selected.
- [x] *(live 2026-12-28, `tests/e2e/migrations.spec.mjs`)* **Migration:** in a 0.8.0 world, an owned "Gas Vent II (Weapon)" becomes "Gas Vent (Weapon) [2]", level 2, linked to the
      new document (its sheet's compendium link opens it); an owned "Gas Vent IV (Weapon)" becomes "Gas Vent (Weapon) [4]".
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **No stock on a rifle:** drop "Stock (Rigid (Weapon)" on an assault rifle's Installed mods (or its row) → a red
      "cannot go on …: a rifle has its own stock (SR3 p.277)", nothing installed, the stock stays in the inventory. On an SMG it installs.
      On a shotgun it still installs (not ruled).
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* **The 🔧 tooltip:** hover the 🔧1 after a modded gun's name on the Combat tab → a Foundry tooltip: "Installed mods",
      "Barrel · Gas Vent (Weapon) [2] — RC +2", then "RC 2: …", "Open … to change them." No bare "?" cursor. The Installed mods
      section's mount and summary chips show tooltips the same way.

### 77d. Taking a gas vent off — the gunsmith (TODO 277, the maintainer's ruling of 2026-10-27)

**F5 is enough** (no data-model change). An Ares Predator with "Gas Vent (Weapon)" installed (level 2); a character with Pistols B/R.

- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **⏏ on the vent** opens "Take Gas Vent (Weapon) off Ares Predator": gunsmith list (the scene's characters first, NPCs marked),
      Pistols B/R dice pre-filled from the chosen gunsmith, TN 5, base 24 h, labour 0 for a player character; picking an NPC sets
      100¥/h; contact Level 2 → 50, 3 → 25.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* The dialog's text says a failure destroys **the barrel, and the vent with it** (it said "the vent stays" until 2026-10-27).
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Success** (≥1): the card says the vent is off and **destroyed** — it is gone from Installed mods and NOT in the inventory;
      time = 24 ÷ successes; labour shown, nothing deducted.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Failure** (0 successes — set the TN high): the card says the **barrel is destroyed, and the vent with it** — the vent is
      gone from Installed mods (and not in the inventory); the Combat tab row shows "⚠ needs repair" (tooltip says why); firing it
      warns but still fires; the gun's sheet shows the banner with **✔ Repaired** → a dialog with the repair cost pre-filled at
      **50% of the gun's own cost** (a 450¥ Predator → 225¥; editable — the interim ruling, TODO 278/279) → a card "repaired for N¥ … Not deducted", and the mark is gone.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **An explosion** (TN 7+, a 6): the result card waits for the last 💥, then resolves as above.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Player2 as the gunsmith on their own gun** works start to finish; an NPC gunsmith's 💥 is the GM's to click.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **🗑 on the vent** asks for confirmation and says it only corrects the record.

### 77e. Image magnification (TODO 276, SR3 p.110 — the highest device counts, TODO 235)

**Full restart** (packs). A rifle with an Imaging Scope installed (Level 2), a target measured at Long range.

- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Scope:** attack → the roll dialog's Range is **Short** (TN 4), with "🔭 … magnification 2: Long → Short (SR3 p.110; the best
      device only)"; pick Long by hand → TN 6 (still editable).
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Never below Short:** a Level 3 scope at Medium → Short.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Helmet:** no scope; wear a Security Helmet with Electronic Magnification (Armor) installed → shifted 3. Take it off → no shift.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Cybereyes:** Eyes, Vision Magnification, Electronic at Level 2 → shifted 2.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **No stacking:** scope 2 + helmet 3 → shifted **3**, not 5; the note names the helmet.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **The helmet is worn by its Wear toggle** (the `worn` flag) — before the 2026-10-27 fix a worn helmet's magnification and
      vision never reached the character (`passesToActor` read a `system.worn` nothing writes).
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Beyond Extreme:** no shift, the usual warning.

### 77f. Bipod and tripod — the GM's call per shot (TODO 276, SR3 p.280; the maintainer, 2026-10-27)

**Full restart** (packs, and the modifier gained `whenDeployed`). An Ultimax (or any MG) with a Bipod and a Tripod installed; the
GM approves target numbers (`gmApprovesTN` on).

- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* The gun's Installed mods: Bipod "RC +2 (set up)" and "GM: when set up" (no tick); the summary RC leaves them out.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Fire dialog:** no pod tick — a line says the GM decides; the Weapon comp leaves the pods out.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **GM's window:** "Bipod (Weapon) set up — shooter stationary (RC 2…)" and "Tripod … (RC 6…, prone or seated)", unticked.
      Fire 10 rounds FA: the base note shows the recoil; tick the tripod → "−12 recoil" and the TN drops by 12 (heavy: 20 → 8).
      Tick nothing → no change. An SS shot (no recoil) → ticking saves nothing.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* Next shot: both unticked again (nothing remembered).
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Changes editor:** a Bipod's row has "when deployed" ticked; editing its value keeps the tick.

### 77g. Cyberlimbs and cybereyes — what they hold (TODO 276, M&M pp.36-37, SR3 p.299, p.303)

**Full restart** (cyberware gained `ecu`). A character with an Obvious Cyberarm, Eyes, Cyber Replacement and a few Cyberlimb Mods
and eye options (loose).

- [x] **Automated — `tests/e2e/mods-installed.spec.mjs`**: the eyes hold .5 (Standard) / .25 (Delta); two options use .4 / .2.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **The arm's sheet:** "Holds (ECU)" blank with placeholder 10; Installed mods empty, "Holds 0 / 10 ECU". A Synthetic arm → 5;
      a Pair of arms → 20.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`: as Player2 with the GM on line)* **Install** a Smartlink (Internal) (Cyberlimb) from the inventory into the arm → "Holds .5 / 10 ECU"; its sheet's "Takes (ECU)"
      placeholder .5. Essence on the Attributes tab rises by its .25 (it did before, as a loose item — unchanged), nothing double.
      **No "adds … to the Essence hole" notice**, and ⏏ it back out → Essence and the hole unchanged (fixed 2026-10-27: the move
      was recorded as a removal). As **Player2** with the GM on line, the same — the GM's hook reads the move's `sr3eModMove` option.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Over capacity:** fill a Cyber Hand (2 ECU) with a Foot Anchor (4) → warned, installed; the line shows over.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Unknown size:** install something not on the table → "ECU not known", set "Takes (ECU)" on it → counted.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`: 9 / 8 / 7.5 by grade since ruling Q15; no "match their host" warning in a limb since the ruling of 2026-12-12, M&M p.45)* **Grade:** make the arm Alpha → "Holds … / 8 ECU (Alpha …)"; install a Standard smartlink → "match their host" warning.
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* **Strength Enhancement** installed in the arm still raises Strength (Attributes tab source tooltip names it).
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Eyes:** install Low-Light and Thermographic (.2 each) into the replacement → "Holds .4 / .5 Essence free"; the character's
      Essence counts only the eyes' .2 (it counted .6 with them loose). Add a third .2 option → ".1 Essence over, charged".
      A Delta eye: holds .25, delta options at half — the same number fit.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Vision:** a "Low-Light" module inside the eyes still shows as cyber low-light in the GM window's vision reminder.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Built-in price:** install a pocket secretary (gear) into the arm → "Built in: … ×4" with Man & Machine off, the normal price
      with it on; add a Direct Neural Interface to the arm → "+50% DNI" on top.

### 77h. Built-ins everywhere — weapons, Stress, slots, Concealment, VCR, healing (TODO 276, step a)

A character with an Obvious Cyberarm (and a Cyberskull for the VCR line). Each bullet: what a loose implant did before still
works, and the same implant **built in** now does it too.

- [x] **Automated — `tests/e2e/mods-installed.spec.mjs`**: a Spur built into an Obvious Cyberarm gets a melee CYB entry; ⏏ leaves
      at most one. The other bullets are still by hand.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Spur built in:** install a Spur (Cyberlimb Mods) into the arm → the Weapons tab gains "Spur" (melee, CYB) with no ⚔ offer
      row. ⏏ it out → the entry from inside the arm goes, the loose spur's own entry comes back. Delete the arm with the spur in it
      → its spur entry goes. Store the arm → the entry stays (storage is not removal).
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* **Cybergun built in:** a CyGun Heavy (HPist) in the arm → a firearm entry, 10(m), fires through the ranged flow.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **An entry made before step a** (or one deleted by hand): the ⚔ offer row reads "built into Obvious Cyberarm"; clicking it arms it.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`: Stress read from the item's data, not its sheet)* **Stress** (M&M p.126): the target list shows "Smartlink (Internal) (in Obvious Cyberarm)"; apply 2 → its card; the arm's
      Installed list (open the smartlink's sheet) shows Stress 2. The arm itself is unchanged apart from that.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Cybersystem slots:** the arm and its smartlink are separate entries; an eye's options do not appear on their own — the eye's
      entry grows only by Essence over its .5.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Concealment** (GM tool): a Datajack built into a cyberhand appears as "Datajack (in …)", note "Built into …"; storing the
      hand removes it.
- [x] *(live 2026-12-28, `tests/e2e/throws-rigs-roads.spec.mjs`)* **VCR:** a Vehicle Control Rig [2] installed into a Cyberskull (no loose VCR) → the vehicle sheet's Driving Test shows VCR 2
      and its Control Pool; the chase's driver row, too.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Healing:** Dermal Plating 2 built into the arm (unusual, but a GM's call) counts in the permanent-damage test's dermal armour.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Removing the limb:** delete the arm with built-ins → its weapon entries go; the Essence hole grows by the arm's own cost only
      (open question in TODO 276 — note what the maintainer rules).

### 77i. Printed accessories as integral mods (TODO 276, step b — the maintainer's rulings of 2026-10-27)

**Foundry CLOSED first: `npm run packs:install`**, then start it. The 0.9.0 migration runs on load (a branch world re-runs it).

- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Compendium:** open the Ares Crusader (CC Firearms) → Installed mods: "Gas Vent (Weapon) [2]"
      on Barrel, tagged **integral**, its change in brackets "(RC +2)" (CC p.18 prints no laser). The Accessories text unchanged.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Not counted:** fire the Crusader from a character → the fire dialog's RC is the printed figure, not +2 on top. The 🔧
      chip's totals show no RC from the vent.
- [x] *(live 2026-12-28, `tests/e2e/migrations.spec.mjs`)* **An owned copy** made before this build (a character's gun from an older import): after the load it holds the same
      integral mods. Reload again → nothing doubles.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Mounts:** the Ranger Arms SM-3 (gas vent + silencer, both Barrel) shows both on Barrel, no ⚠. Drop a Sound Suppresser on
      it → warned, "the barrel mount already holds Gas Vent". A Laser Sight onto a gun with an integral top scope → goes Under.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Pods:** the RPK HMG's integral tripod is NOT offered in the GM's TN window (its RC is the bracketed RC — the fire
      dialog's integral tick). A tripod the GM installs IS.
- [x] *(live 2026-12-28, `tests/e2e/half-done-odds.spec.mjs`)* **⏏ an integral laser sight** → an ordinary Laser Sight in the inventory (no "integral" tag), and a warning "…its
      laser-sight flag still includes it". 🗑 the gas vent → "…its RC still includes it". Reload → they do not come back.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Left as text:** the Colt M22A2's "Grenade Launcher 6(m)", the Ballista's "Laser Designator" — no mod for either.
      (The Panther is two documents now, §77j — each holds its own bipod or hip brace.)

### 77j. Each gun's printed RC (TODO 280 — CC pp.116-118, p.78; SR3 pp.278-279)

**Foundry CLOSED first: `npm run packs:install`**, then start it. The 0.9.0 migration fills owned copies on load.

- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Compendium:** CC Firearms → the Ares Crusader's RC reads **2**; the Colt Cobra TZ-110 **2**, its bracketed RC **3**; the
      Sandler TMP RC 0, bracketed **1**; the Ares Thunderer **3**.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Fire it:** the Crusader from a character, burst fire → the fire dialog counts RC 2 (its integral gas vent is shown in 🔧,
      not added again — §77i). The TZ-110 with "Integral accessories in use" ticked → RC 3; unticked → 2.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **The Panther:** CC Firearms lists **Panther Assault Cannon [Bipod]** (bracketed RC 2, a Bipod mod) and **[Shoulder Strap
      Hip-Brace]** (bracketed RC 1, a Hip Pad Bracing System mod); no plain "Panther Assault Cannon". Both read Legality 2-H.
- [x] *(live 2026-12-28, `tests/e2e/migrations.spec.mjs`)* **An owned copy** of the Crusader with RC 0 (from an older import) → RC 2 after the load. One with RC typed as 1 → still 1.
      Reload → nothing changes.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Contacts:** a Little Black Book contact's FN HAR / Ranger Arms SM-3 → RC 2; the Ultimax MMG → bracketed 6.
- [x] *(live 2026-12-28, `tests/e2e/migrations.spec.mjs`)* **An old Panther** (a world item or a character's, named "Panther Assault Cannon", from before the split) → after the
      load it reads **Panther Assault Cannon [Bipod]**, bracketed RC 2, accessories "Folding Bipod(2RC)", a Bipod integral mod
      in 🔧 (no Hip Pad Bracing System), Legality 2-H. A mod the GM had installed on it is still there. Reload → nothing changes.

### 77k. A laser sight and a smartlink never both (TODO 276 — SR3 p.281; the maintainer's ruling of 2026-11-07)

JS only — F5 is enough.

- [x] **Automated — `tests/e2e/mods-installed.spec.mjs`**: a Laser Sight on a Predator II warns "can't be used together (SR3
      p.281)"; a Bipod on a Remington 750 warns no underbarrel. The TN-window ticks are still by hand.
- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* **Install:** drop a Laser Sight onto a smartgun (an Ares Predator II) → a warning "…can't be used together (SR3 p.281) — only
      the smartlink's −2 counts"; it installs anyway. Drop a Smartgun, external onto a gun with a laser sight → the same warning.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **The GM's TN window:** a smartlinked shooter fires that Predator → Gear has **Smartlink** ticked, **Laser sight** not. Tick
      Laser sight → Smartlink unticks and the TN goes up by 1; tick Smartlink → Laser sight unticks. Never both ticked.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **No receptor:** a shooter with no smartlink or goggles fires it → Laser sight is pre-ticked (the smartgun is dead weight).
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **No underbarrel** (SR3 pp.278-279, ruled the same day): drop a Bipod onto a Remington 750 → warned "…has no underbarrel mount
      (SR3 pp.278-279)", and it installs. The same on a Defiance T-250. A Laser Sight (Top/Under) on the 750 → no warning (top).

### 77l. What each weapon class takes (TODO 276 — SR3 pp.276-280, CC pp.34, 82-83; the maintainer's rulings of 2026-11-07)

JS only — F5 is enough. Every one of these installs; only the shotgun stock is refused.

- [x] **Automated — `tests/e2e/mods-installed.spec.mjs`**: hold-out, revolver, SMG/shotgun silencer vs suppresser, scope on the
      Ingram 20T; the Enfield stock refused (CC p.83) — a real install returns false, one red notice, nothing added; internal
      smartgun 450¥, Smartlink-2 675¥. Not covered: fore grip, "Cost typed first", the second scope going Under.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Hold-out:** drop a Laser Sight onto a Streetline Special → warned "Hold-out pistols cannot mount any accessories (SR3 p.276)".
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Pistol:** a Bipod onto an Ares Predator → warned "…no underbarrel". A Laser Sight onto it → no warning (goes on top).
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Revolver:** a Silencer onto a Ruger Super Warhawk → warned "Revolvers cannot use silencers or sound suppressers".
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **SMG / shotgun:** a Silencer onto an Uzi III → warned; a Sound Suppresser onto it → nothing. Either onto an Enfield AS7 → warned.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Fore grip** onto a Ranger Arms SM-3 → warned (CC p.34); onto an AK-97 → nothing.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Stock on a shotgun:** a Stock onto an Enfield AS7 → refused, red, "Rifles and shotguns may not have this modification (CC p.83)".
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Internal smartgun:** make a gear item "Smartgun, internal (Weapon)", Cost 0, and drop it on an Ares Predator (450¥) → "450¥ —
      100% of Ares Predator's price"; its Cost is 450. Named "Smartlink-2 Modification, Internal (Weapon)" → 675¥. With a Cost typed
      first → left alone.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Scope:** an Imaging Scope onto an Ingram Smartgun Mod 20T → warned (SR3 p.280). With a scope already on top, a second Imaging Scope
      goes Under (CC p.82, Top or Under). A second imaging scope shows ⚠ Top instead (top only, SR3 p.280).

### 77m. The bracketed RC is the GM's call (TODO 276 — SR3 p.276; the maintainer's ruling of 2026-11-07)

JS only — F5 is enough.

- [x] *(live 2026-12-24, `tests/e2e/bursts-weapon-damage.spec.mjs`)* **Fire dialog:** fire an HK227 (RC 2(3)) in burst → no "Integral accessories in use" tick; the Weapon box reads 2 and a line
      says "RC 2 → 3 — the GM decides whether they are in use, in the GM's window".
- [x] *(live 2026-12-24, `tests/e2e/bursts-weapon-damage.spec.mjs`)* **GM's TN window:** the same shot → a row "Integral accessories (stock folded out / tripod set up) in use (RC +1 …)". Tick it →
      the TN drops by what one more point of RC saves; the note under it says the recoil saved.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **RPK HMG (6):** its row offers RC +6 (with a tripod mod installed as well, both rows show).

### 77n. A higher-grade limb holds less (TODO 276 — M&M p.36; the maintainer's ruling Q15 of 2026-11-07)

JS only — F5 is enough. A character with an obvious full cyberarm (10 ECU at standard grade).

- [x] **Automated — `tests/e2e/mods-installed.spec.mjs`**: arm capacity 10 / 9 / 8 / 7.5 by grade; the Delta eye (§77g line).
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **Grade:** set the arm's Grade to Alpha → its capacity reads 9; Beta → 8; Delta → 7.5. Back to Standard → 10.
- [x] *(live 2026-12-24, `tests/e2e/modded-gear.spec.mjs`)* **A mod's size is not graded:** with the arm at Delta, install a smartgun link → it still takes its printed ECU.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Eyes keep the old ruling:** a Delta cybereye → its options still fit as many as a Standard eye's.

### 77o. Cyberlimb mods and weapon mods are marked (TODOs 256/259 — mods ruling Q22 of 2026-11-07)

⚠ **Full Foundry restart** — `GearData` gained `mount`, and two gear items were added (`npm run packs:install`, Foundry CLOSED).

- [x] *(live 2026-12-28, `tests/e2e/guns-and-drones.spec.mjs`)* **🦾:** give a character "Smartlink II" from Cyberlimb Mods and "Smartlink II" from Headware → only the first shows 🦾 on the
      Cyberware row; its tooltip says "Built into a cyberlimb…". Open it → the same line shows above Attribute Bonuses.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Mount chip:** a Laser Sight on the Gear tab shows "Top/Under"; a Silencer "Barrel". Open the Laser Sight → a Mount field,
      blank, its placeholder "Top/Under"; type "Under" → the chip reads "Under". Plain gear (a Medkit) has no chip and no field.
- [x] *(live 2026-12-28, `tests/e2e/modded-gear.spec.mjs`, `tests/e2e/mods-installed.spec.mjs`)* **Internal smartgun:** "Smartgun, internal (Weapon)" (SR3 gear) and "Smartlink-2 Modification, Internal (Weapon)" (M&M gear) are
      in the compendium, 0¥, chip "Internal". Drop the first on an Ares Predator (450¥) → its price is filled at 450¥; the second
      → 675¥.

## 78. A vehicle's mods against its Cargo and Load (TODO 265, step c's first slice — R3R p.124)

JS / CSS only (no restart needed beyond a reload). A vehicle from the packs, e.g. an Ares Roadmaster (Body 5, Cargo 80, Load 2000).

- [x] **Automated — `tests/e2e/vehicle-mods.spec.mjs`** (2026-12-03, as Player2, `VehicleBudget.summary`): CF 0/80, Load 0/2000;
      ECM + Crash Cages → CF 3, Load 30; Vehicle Armor 3 → 375 kg; Concealed Armor 2 → 6 CF; Cargo 2 / Load 20 → both warnings
      (passenger room up to 3 CF), nothing blocked; Internal Missile Mount unread; External Hardpoint 10 kg + the mount
      reminder; seating 0 → no scrape offer. **Still by hand:** chip colours, tooltips, the amber "?".
- [x] **Mods tab:** the header reads "CF 0 / 80" and "Load 0 / 2000 kg". Drag in ECM (Vehicle) and Crash Cages (Vehicle) →
      "CF 3 / 80", "Load 30 / 2000 kg"; each row shows its "CF / Load", and the printed text in the tooltip. · maintainer, 2026-12-04 (with the Internal Missile Mount also on: CF 8 / 80 — its 5 CF counted, its Load the amber "?")
- [x] *(`tests/e2e/vehicle-mods.spec.mjs`, 2026-12-03)* **Per point:** Vehicle Armor at rating 3 → Load 375 kg (Body² × 5 a point, R3R p.131); Concealed Armor 2 → 6 CF, 250 kg.
- [x] **Over:** set the vehicle's Cargo to 2 → the CF chip turns amber and the warning reads "… 1 over (R3R p.124 …)" with the
      passenger room it could scrape (Roadmaster seating 3 → 2 passenger seats → up to 3 CF, +1 Power to crash damage). Set
      Load to 20 → the Load chip and warning. Nothing is blocked. Put the figures back. · maintainer, 2026-12-04
- [x] **Unread:** an Internal Missile Mount → "1 not counted" (its tooltip names it); its Load cell shows an amber "?". · maintainer, 2026-12-04
- [x] *(`tests/e2e/vehicle-mods.spec.mjs`, 2026-12-03)* **Mount reminder:** an External Hardpoint → its 10 kg counted, and "A weapon mount's Load leaves out the weapon on it".
- [x] *(`tests/e2e/vehicle-mods.spec.mjs`, 2026-12-03)* **A drone** (seating 0): over Cargo shows no passenger-room offer.

### 78a. Weapon mounts (TODO 234 — R3R pp.135-141; the maintainer's rulings of 2026-10-27)

**Full Foundry restart first** (`mountId` is a new field on firearms and vehicle weapons). A Body 4 vehicle from the packs.

- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Mods tab:** add External Hardpoint, Internal Firmpoint and Small Turret → "Mounts 7 / 4 (Body)", amber, and "⚠ The mounts
      take 7 points … 3 over (R3R p.135)". "Signature −2: external mounts −1 (R3R p.136); 1 turret −1 (R3R p.140); −1 more while an
      internal mount's weapon is out" — and the Stats tab's Sig shows "→ N" two lower (applied since §78b: SR3 p.307; the maintainer reversed
      "shown, never changed" on 2026-10-27).
- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Weapons tab:** each weapon row has a Mount dropdown listing the three. Put an Ultimax MMG and a vehicle Autocannon on the
      Small Turret → the Mods tab lists both under it, "Weapon Value 5 / 3", and warns. A note: "Ultimax MMG on Small Turret: … needs
      a firearm conversion kit (R3R p.136)".
- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Firmpoint:** move the Ultimax to the Internal Firmpoint → "⚠ Ultimax MMG is on Internal Firmpoint …, a firmpoint — heavy
      weapons … need a hardpoint". Nothing is refused.
- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Fire it from the turret** (the vehicle's Weapons tab, 🎲 on the Ultimax, FA 10 rounds): the fire dialog shows "🔩 Small
      Turret: recoil halved before compensation, no heavy-weapon doubling (R3R p.140)", no "Heavy weapon: 2×" line; with comp 0 the
      FA 10 preview is +5 (⌊10 ÷ 2⌋), not +20.
- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Pintle / ring:** a Pintle Mount → the dialog has a "Mount" box at 2; a Ring Mount → 6; the total includes it. Change it and
      fire → the gun's own RC and the vehicle's comp are not rewritten with it.
- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Delete the turret** with weapons on it → their Mount dropdown reads "⚠ a mount no longer here" and the Mods tab warns.
- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **A personal gun** on a character fires exactly as before (no mount line, no Mount box).

### 78b. What a vehicle's mods change (TODO 265 — R3R pp.127-147; the maintainer's rulings of 2026-10-27)

JS only — F5. A vehicle with Body 4, Armor 2, Handling 4, Sensor 2, Pilot 1, ECM 0. *(Walked by the agent 2026-10-27: the figures
below, the typed edit and the Mods tab text all as stated.)*

- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Vehicle Armor [6]** (Mods tab, rating 6) → Stats tab: Armor's input still reads 2, "→ 8" beside it (tooltip "Vehicle Armor … +6
      (R3R p.131)"); Handling "→ 5" (6 points added: +1); off-road Handling +1 too. The Mods tab's "What the mods change" lists both.
- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Ablative Armor [1]** on top → no change (Armor 8 is already past Body 4) and a note says "raised only to the vehicle's Body 4".
      Remove the Vehicle Armor → Ablative gives 2 → 4 (Body), not past.
- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Sensors [5]** → Sensor "→ 5"; **Sensors [1]** instead → no arrow, a note "no higher than the vehicle's Sensor 2" (the higher of
      the two). **Advanced Drone Pilot [3]** → Pilot 3; **ECM [2]** → the EW footprint line reads ECM 2.
- [x] *(live 2026-12-28, `tests/e2e/vehicles-in-play.spec.mjs`)* **Rolls use it:** soak a hit on the vehicle → its armour is 8 (base 2 + 6); a vehicle sensor test rolls 5 dice; a drone's
      initiative uses Pilot 3; a chase test's Handling TN is 5.
- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Typing a stat** (Armor 2 → 3) saves 3 and the arrow reads 9 — the typed figure stays the vehicle's own; nothing derived is saved.
- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Concealed Armor** together with Vehicle Armor → "⚠ Concealed Armor is not compatible with standard vehicle armor (R3R p.132)",
      both still counted. A Body 0 drone with armour → warned.

### 78c. Control, engine and signature mods (TODO 265 — R3R pp.126, 129-130, 134-135; SR3 p.307)

**Full Foundry restart** (`dbwSplit` is a new field) and `npm run packs:install` with Foundry CLOSED first (nine new R3R vehicle
mods). A car with cost 40,000¥, Body 4, Handling 4 / 5 off-road, Speed 100, Accel 10, Sig 4.
*(Walked by the agent 2026-10-27 after the restart: every figure, price, warning and note below as stated; Legality "Legal".)*

- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Drop Drive-by-Wire System** on it → its Cost fills 10,000¥ (0.25 × 40,000 at level 1); its sheet says "On <car> at this
      level: 10,000¥" and has three +% boxes. Set level 2 → the price line reads 20,000¥ (Cost stays what was filled — edit it).
      Handling "→ 2" / off-road "→ 3"; the Mods tab asks for the split. Type Accel 6 / Speed 4 → Speed "→ 104", Accel "→ 11" (0.6
      rounds to 1). With Turbocharging [2] too, Speed 10% → 143 (10% of 130: the split comes after every other change).
      The nine new mods read Legality "Legal".
- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Add Improved Suspension** → "⚠ … may not be used with drive-by-wire". Remove both; Off-Road Suspension 2 → off-road "→ 3",
      on-road "→ 6", Speed "→ 85".
- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Turbocharging [2]** → Speed +30, Accel +2, Sig −2. **Radar-Absorbent Materials [3]** (Cost 675,000¥) and **Thermal Baffles
      [2]** (Cost 40,000¥; the budget counts 6 CF and 400 kg) → Sig +5. **Active Thermal Masking [1]** → no Sig change, a note
      ("while it runs (55 minutes)"); with no turbocharging, warned.
- [x] *(`tests/e2e/vehicle-mounts.spec.mjs`, 2026-12-03)* **Weapon mounts** — an External Hardpoint and a Small Turret → Sig two lower ("weapon mounts", SR3 p.307 in the tooltip).
- [x] *(live 2026-12-28, `tests/e2e/vehicles-in-play.spec.mjs`)* **Rolls use it:** a chase test's Speed / Handling, a sensor test against this car (its Sig), a collision's Acceleration.

## 79. 🛒 Quantity and the cart (TODO 284, 285, branch `claude/shop-quantity-cart-57b85a`)

**Prerequisites:** a troll character owned by Player2 with an Ares Thunderer (or any clip-fed gun), a fixer contact, ¥5,000.
JS only — no restart.

- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* Gun sheet → 🛒 Buy ammo → pick its 10-Rnd Clip (¥31 list) → **Quantity 4**, 🏪 at the store. Preview and card read *(The clip is ¥25 now, so ¥125.)*
      **¥155** (4 × ¥31 = ¥124, +25% troll on the total, SR3 p.272). 💴 Pay: nuyen −155, ONE clip item on the sheet with
      **4 reloads** ("4 reloads × 10 rounds"), stamped with the gun's class; the 📒 reason reads "Bought 4 × 10-Rnd Clip".
- [x] *(live 2026-12-28, `tests/e2e/buy-and-build-odds.spec.mjs`)* Buy gear → a box of loose rounds × 3: one item with 3× the rounds. A stackable item (grenade, medkit) × 2: one item,
      quantity 2. A gun × 2: two copies.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* **Cart.** Buy gear → pick the clip, Qty 2, **➕ Add to cart**; pick an armour jacket, Qty 1, ➕; pick a Predator (form
      left filled). Through a contact: the preview's TN and base time are the **slowest** item's (the highest TN, the longest
      time). Find a source: ONE Etiquette roll; the Source found card lists each line with its own Street Index and one asking
      price. 🤝 Negotiate moves the whole total. 💴 Pay once: all three land on the sheet.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* ✕ on a cart row removes it; an emptied form is not bought as "gear".


## 80. 🛠 The Vehicle Designer (TODO 287, slice 2 — R3R pp.109-121; the maintainer's rulings of 2026-11-07)

Full restart first (a new `vehiclemod` field), and the packs installed (`npm run packs:install`, Foundry closed).

- [x] **Automated — `tests/e2e/vehicle-design.spec.mjs`** (2026-12-03): the macro and the Actors button exist; Steffi's design —
      points 0/10/10/1, Nitrous 6 → 330 points, CF 1.5, Load 15; Create as Player2 from step 5 → owned, not a template, the stats
      of `VehicleDesignActor.values`; the re-save dialog offers Speed ticked, unticked → Speed stays 999. **Still by hand:** the
      vehicle sheet's 🛠 Design button, the amber over-limit warning, the 0.9.0 Design Cost migration.
- [x] *(`tests/e2e/vehicle-design.spec.mjs`, 2026-12-03)* **Three ways in:** the Actors directory header shows **🛠 Design a vehicle** (as a player too); the world macro
      **SR3E Vehicle Designer** opens the same window; a vehicle sheet's **🛠 Design** button opens it titled with the vehicle.
- [x] *(`tests/e2e/vehicle-design.spec.mjs`, 2026-12-03)* **Steffi's Light Strike Vehicle** (pp.109-113): chassis Sand Buggy, plant Gasoline; Off-road Handling − 1, Acceleration + 2,
      Cargo + 2, Load + 30; class security. Add mods **Roll Bars**, **Electronics Port**, **Ring Mount**, **Pintle Mount** from the
      picker → their points pre-fill 0 / 10 / 10 / 1. Result: 169 Design Points; Availability shows with the security +6.
- [x] **A level-priced mod:** add **Nitrous Oxide Injectors**, set Level 6 → Points 330, CF 1.5, Load 15. A mod with no design
      figure (a Cannon Companion or SOTA mod) shows ⚠ and 0 points — type them; the total follows. — ✅ 2026-12-28, `tests/e2e/vehicle-design.spec.mjs`
- [x] *(`tests/e2e/vehicle-design.spec.mjs`, 2026-12-03)* **Warnings, never refusals:** push Speed past the plant's maximum → an amber warning; **Create vehicle** still works.
- [x] *(`tests/e2e/vehicle-design.spec.mjs`, 2026-12-03)* **Create (as Player2):** the vehicle appears, Player2 owns it, its sheet opens with the computed Handling, Speed, Accel,
      Body, Armor, Sig, Cargo, Load, Cost, Street Index and Availability — every one still editable.
- [x] *(`tests/e2e/vehicle-design.spec.mjs`, 2026-12-03)* **Re-save offers:** on that vehicle type Speed 999 by hand, open 🛠 Design, change Acceleration, click **Offer changes** →
      a list of old → new, ticked. Untick Speed, apply → Acceleration changes, Speed stays 999. Reopen → the design is remembered.
- [x] **Owned copies get the figures:** an actor that owned a Nitrous Oxide Injectors before the update shows its Design Cost
      "55 per level" after the update, also when its name carries its level ("… [6]", which 0.9.0 missed and 0.10.0 fills);
      a figure a GM typed is kept. — ✅ 2026-12-28, `tests/e2e/vehicle-design.spec.mjs`
## 81. ⏱ Downtime / In session, 📦 Orders and ⏳ recoveries (TODO 288)

GM seat plus one player. Full Foundry restart first (two new world settings).

- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* GM tools (Rollable Tables tab) show **⏱ Downtime (instant)** and **📦 Orders (0)** to the GM only. Click ⏱: it reads
      **⏱ In session (time passes)**; the player's 🛒 Buy gear dialog shows the In session note.
- [x] *(live 2026-12-28, `tests/e2e/buy-and-build-odds.spec.mjs`)* In session, player buys **through a contact**: the Source found card's money button reads **📝 Place order — ¥X due at
      delivery**. Click: nuyen unchanged, nothing on the sheet; a 📝 chat line; the Gear tab shows **📦 On order** with the
      delivery time; GM's 📦 Orders lists it. 🤝 Negotiate first: the negotiated card also offers 📝.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* In session, **🏪 at the store**: 💴 Pay as before — instant.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* GM 📦 Deliver: confirm, nuyen drops, the items land (stacked as in §79), 📒 reads "Delivered …", the On order list empties.
      With the buyer short: an amber warning, Deliver still works, nuyen stops at 0.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* GM ✕ Cancel: the chat line says the contact's Availability *may* rise (p.273); nothing changes on the buyer.
- [x] *(live 2026-12-28, `tests/e2e/fight-and-care-odds.spec.mjs`; the button now reads "⏳ Record — lands in …")* Healing in session: 🩹 Healing → heal one stage → the card's button is **⏳ Start recovery — Lower the wound … (time)**;
      click → nothing healed, it appears in 📦 Orders. Wound the character more → the row shows the amber **Wounds changed**
      line; ✅ Recovered asks and then applies against the live track. Stun rest's *Erase 1 Stun box* likewise. First aid
      and a Heal spell stay instant.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* With an order and a recovery waiting, flip to ⏱ Downtime: a ticked dialog. Untick the recovery, Confirm: the order is
      delivered, the recovery stays. Flip again and press Esc: nothing happens.


## 82. 🛠 Vehicle Designer — design options and mods on the vehicle (TODO 287, slice 3 — R3R pp.115-121; rulings of 2026-11-08)

Hot reload is enough (no new fields). §80's two steps not yet walked live (Create as Player2, the re-save offer) fold in here.

- [x] **Automated — `tests/e2e/vehicle-design.spec.mjs`**: Create as Player2 carries Ring Mount ×2 and Nitrous at rating 6; the
      re-save after deleting a Ring Mount and adding a mod by hand offers the missing one, restores it, keeps the hand-added
      mod. Catalogue, overrides, permanent effects and the migration are still by hand.
- [x] *(`tests/e2e/vehicle-design.spec.mjs`, 2026-12-03)* **The catalogue:** the Design options picker lists Functional / Enhancement / Facility / Robot options, each with its page.
      Pick **Ballast Tanks** on a Sand Buggy (Body 2) → 40 points, 8 CF, 100 kg, its ⓘ note (EnviroSeal) on hover.
- [x] *(`tests/e2e/vehicle-design.spec.mjs`, 2026-12-03)* **Inputs and overrides:** add **Special Machinery** → CF 4 and Load 100 shown greyed (computed); type Points 40 → the total
      follows; clear it → back to the computed figure. **Special Storage Area**, CF designated 2 → 3 points, 1 CF.
- [x] *(`tests/e2e/vehicle-design.spec.mjs`, 2026-12-03)* **Permanent effects:** Sand Buggy on Gasoline, add **Hybrid Engine** → Acceleration −2 and Signature +1 in the Result. A
      Speedboat with **Fin Drive** → Speed and Accel up a quarter, Street Index +1, Availability +4. **Removed Manual Controls**
      → Cargo +2 and Load +10.
- [x] *(`tests/e2e/vehicle-design.spec.mjs`, 2026-12-03)* **Restrictions warn, never refuse:** **Airlock** on a car → amber warning, Create still works. **Structural Agility** without
      a Drive-by-Wire mod → a warning; add the mod → it clears.
- [x] *(`tests/e2e/vehicle-design.spec.mjs`, 2026-12-03)* **Create as Player2** with Ring Mount ×2 and Nitrous Oxide Injectors at level 6 picked → the vehicle's Mods tab carries all
      three, the Nitrous at rating 6; its CF/Load budget counts them.
- [x] **Re-save offers, never removes:** on that vehicle type Speed 999 by hand and delete one Ring Mount and drop a Roll Bars on the sheet;
      then open 🛠 Design, add **Pintle Mount**, click **Offer changes** → the stat rows,
      then "Mods … tick to add" listing **Ring Mount** and **Pintle Mount** (ticked). Untick Speed, apply → Speed stays 999,
      both mods arrive, and the hand-added mod is untouched. — ✅ 2026-12-28, `tests/e2e/vehicle-design.spec.mjs`
- [x] **One entry per mod** (after `packs:install`, Foundry closed — the pack changed): the "add a mod" list shows **Datajack Port**,
      **Rigger Adaptation**, **Pintle Mount**, **Bike Gyro-Stabilization Gear** and **Amphibious Package** once each, every entry
      with its book page in [brackets]. Pick Amphibious Package, set its Level to 2 → 80 points; 3 → 200 points, CF 2. Create →
      the vehicle's Amphibious Package is Level 3 at 15,000¥, CF 4. The item sheet's Level dropdown offers 1-3. — ✅ 2026-12-28, `tests/e2e/vehicle-design.spec.mjs`
- [x] **Migration:** in a world that carried an old Amphibious Package (any of the three), after the reload its copy has a Level
      (the one its price matches). (No 📖 link to follow: Foundry 14 never stores a link to a pack entry whose id is not
      16 characters, on old copies or new ones.) — ✅ 2026-12-28, `tests/e2e/vehicle-design.spec.mjs`

## 83. 🔮 The spell audit (TODO 123, branch `claude/spells-audit-123`)

1. **Spell Pool cap (SR3 p.182).** A caster with Sorcery 3 and Spell Pool 6 casts Manabolt: the Spell Pool dialog
   offers at most **3** and says why. Withhold 2 dice on a Manaball: the cap drops with the Sorcery dice.
2. **Clout (SR3 p.197).** Cast Clout from the compendium at a target: the Force dialog offers a Damage Level; the
   card says it is a ranged attack; the target gets **Dodge or take it?**, then a soak on **Impact** armour, and the
   damage is **Stun**.
3. **Stun elementals.** Cast Steam (MitS) or Waterbolt (TWL): the hit is resisted and assigned as **Stun**.
4. **Sheet keeps its values.** Open Fireball's sheet (range `LOS(A)`, category `Elemental`), change only the Learned
   Force: range and category are unchanged afterwards.
5. **Migration.** In a world with a pre-0.9.0 copy of Mass Blindness / Fashion / Astral Barrior on an actor, reload
   as GM: they read Physical / +1(M) / Astral Barrier; an edited drain on a copy is left alone.

## 85. 📒 Little Black Book contacts — gear, cyberware and spells (TODO 84, LBB pp.40-67)

Needs `npm run packs:install` (Foundry closed) first.

1. Import **Wiz Kid Ganger** fresh from the contacts compendium: Clout (F4), Powerball (F4), no Powerbolt.
2. **Migration:** with a Wiz Kid Ganger and a Mercenary imported BEFORE this build, run `game.sr3e.SR3EMigrations.force()`:
   the Wiz Kid's Clout reads F4, Powerbolt is gone, Powerball (F4) added; the Mercenary has an Ingram Valiant, no gear
   "Desert Wars", and still has the knowledge SKILL Desert Wars.
3. An unlinked Wiz Kid token on a scene is corrected the same way; a Clout you re-Forced by hand to F6 is left at F6.
4. Re-run `force()`: nothing changes (console logs no item changes).

## 86. 🛒 Vehicle Designer as a shop (TODO 297, branch `claude/vehicle-designer-shop`)

Hot reload is enough (no new fields). Open **🛠 Design a vehicle** in the Actors sidebar.

- [x] **Automated — `tests/e2e/vehicle-design.spec.mjs`** (data only): Airlock and Ballast misfit a bike, Flight Deck fits;
      Ballast misfits a boat ("submarine, boat or ship"); the bike gyro fits a bike, not a car; Autonav max 4, Nitrous 6;
      Turbocharging once per vehicle, a turret stacks; Morphing License Plate aftermarket. Everything visual is by hand.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Result bar on top:** the stats chips (Handling … Cost) and the name stay pinned while every step scrolls under them.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Step 1, Chassis:** type chips with silhouettes; **Drones** switches the chips to drone types (the art gets an antenna).
      Click a **Bike** card → step 2 opens; the step tab shows the chassis name.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Step 2, Power plant:** cards with plant icons and Speed/Accel/Load/Economy; a chassis with one plant has it picked
      already. **Tune it** opens the improvements.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Step 3, Design options** on that bike: Airlock and the robot options are NOT listed; **Flight Deck** IS (a Body 0 micro UAV fits under half a Body 2); tick **Show
      options that don't fit** → they appear dashed with an amber reason, and **+ Add** still works (warn, never refuse).
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Step 4, Mods:** shelf tabs with icons and counts; every card has a one-line description, points, CF, Load and its page.
      On the bike, **Bike Gyro-Stabilization Gear** and the sidecars are listed; switch to a **car** chassis → they're hidden
      until **Show mods that don't fit**. Search "armor" finds across shelves. **+ Add** puts the mod in the 🛒 cart; set its
      Lv and the points follow.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Step 5:** class and mark-up, the points line by line, the warnings; **Create** makes the vehicle with its mods.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Reopen:** 🛠 Design on that vehicle opens on step 5; **Offer changes** works as in §82.

Second pass (the maintainer's feedback, 2026-11-08):

- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Step tabs** are big filled buttons; the active one is solid blue, a finished one has a green number, and what you
      picked sits on its own line under the label (never on an underline).
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Chassis drawings:** each bike looks different (racing, chopper, dirt bike, scooter, ATV); Special Vehicle shows a
      locomotive chip; the **Barge** card is a hull on a dashed tow line behind a tug. Caterpillars Miniature → Heavy share a
      drawing, drawn bigger for the bigger Body. Every card has a one-line description; hovering shows it too.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Towed:** pick **Barge** (or a trailer / rail car) → step 2 says **Towed — no power plant** with the chassis' Load
      ("Load 1,000,000 kg (max 10,000,000 kg)"); the step tab reads "Towed"; Next goes on to options.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Tuning:** on a Racing Cycle with a plant, the table reads Start · Added · Result · Limit for every line. Type a Speed
      far past the limit → that row turns amber with ⚠. Hover each row, **Smart materials** and **Freed CF/Load** → a tooltip
      says what it changes, its cost and its range here.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Options:** on a bike, **Depth Enhancement** and **Ballast Tanks** are hidden; add **Amphibious Package** (step 4),
      come back → they're listed. **Extra Entry Points** says "Up to N for this chassis". On a boat, Ballast Tanks is hidden
      ("Not for submarine, boat or ship chassis", R3R p.116).
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Once per vehicle:** add **Turbocharging** → its card says **✓ In cart** (no second copy); a turret or hardpoint says
      **+ Another (1)**.
- [x] *(walked live 2026-12-04, `vehicle-shop.spec.mjs`; TODO 339 fixed)* **Levels:** a rated mod's card says "levels 1-N" where the book sets one (Autonav 1-4, Nitrous 1-6, CMC 1-9); its cart
      line has **Lv** capped at N ("/N"). Set Autonav Lv 10 → the line turns amber with "Level 10 is over the book's maximum of 4".
      **Datajack Port** has no Lv box.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Book filter:** with the France Sourcebook off (the default), search the mod shop for **VAUBAN** → nothing. Turn it on
      (System settings → Source books), reopen the designer → the VAUBAN mods appear.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **SunCell on a hybrid:** a gasoline car → SunCell Power is hidden ("Needs an electric drive…"). Add a **Hybrid Engine**
      option, or an **Auxiliary Engine** with an electric plant picked → SunCell shows and can be added. Never on a bike.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Book stat line on top:** under the stats chips a second row reads Seating · Entry · Fuel · Econ · Range · S/B · L/T ·
      Chassis · SI · Avail. A diesel **Tractor**: Fuel 750 liters, Econ 3 km/l, Range 2,250 km. Economy +100% (20 steps) →
      6 km/l, 4,500 km. Fuel Tank Enlargement 250 → Fuel 1,000 liters. A helicopter shows L/T VTOL.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Full names on hover:** in the mod shop, hover **Rem-Contr. Intr. Bod** → "Remote-Control Interface Body"; same in the cart.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Tokens to scale:** drag a GMC 4201 onto a scene with 1 m squares → a 2.5 × 9 token; onto one with 3 m squares
      → about 0.75 × 3. Design a van and place it → about 2 × 5.5 squares on a 1 m grid. A token you resized by hand, or a
      prototype you sized yourself, keeps its size.
- [x] *(live 2026-12-28, `tests/e2e/rideable-seats.spec.mjs`)* **Rideable seats** (with the Rideable module on): place a vehicle → its token is rideable, and it takes as many
      riders as its Seating (a 4-seat car takes 4; the 5th is refused). A token whose Rideable settings you changed keeps them.
  - ⚠ Found (maintainer, 2026-12-04): the Ares Roadmaster's token is 2.5 × 7 squares but its top-down art (`ares-roadmaster-top.webp`, 184×251 px) is far less elongated, so with fit "contain" the hitbox runs about twice the art's length — the footprint and the picture's proportions don't match.
  - ⚠ Not walked (maintainer, 2026-12-04): with Rideable active, the maintainer found no Mount option on the placed Roadmaster's Token HUD — check whether the token is made rideable at all, or whether Rideable mounts some other way. **Answered 2026-12-28:** the token is rideable; Rideable's own HUD button is off by default. Its setting *Mount button position* (per player) → left or right shows it; its Mount key works without.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Misfits look different:** tick **show the ones that don't fit** in the mod shop and the options step → those cards are
      greyed with an amber dashed edge and a **Doesn't fit** badge, sharp again on hover; the fitting cards are unchanged.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Availability explained:** on the price step, under Street Index · Availability, a line reads e.g.
      "Availability: 590,000¥ ÷ 20,000 = 30 → 30 (the whole vehicle's price, R3R p.113) — biggest costs: …" with the three
      largest Design Point lines. Push it past 30 → the warning carries the same sum.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Turret sizes:** every turret card in the shop says what it holds — a Small Turret "Weapon Value 3 — up to an
      assault cannon or autocannon…", a Mini-Turret(Pop-Up) "Weapon Value 1 — up to an SMG…" (R3R pp.140-141). On a
      vehicle sheet an Ares Vanquisher on a Mini Turret warns Weapon Value 2.5 of 2.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Turret variants:** add **Mini-Turret(Pop-Up)** → only that card is highlighted; Mini-Turret(Anti-Air) and the
      other mini-turrets still say **+ Add**.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Aftermarket:** **Morphing License Plate** shows 0 points and "Aftermarket — no design cost" — no ⚠.
- [x] **Pictures:** every chassis card, the towed step and the result bar show a coloured anime picture on a transparent
      background — no green or magenta fringe, no grey ground shadow, tail lights still red. · maintainer, 2026-12-04
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Trailer tuning:** pick **Trailer, 53-foot** → step 2 says Towed and shows a **Tune it** table with only **Load**
      (start 10,000, max 25,000) and **Cargo** (start 1,200, max 1,600). Add 5,000 kg → Load 15,000 and the points go up;
      add 20,000 → ⚠ over the maximum. No "Pick a power plant" warning.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Truck and trailer:** create a trailer → its footer offers **🚚 Design its tow vehicle**; that opens a designer titled
      "tow vehicle for <trailer>". Create a truck → the trailer's design says **Towed by <truck>**. Both are optional —
      skip the button and the trailer stands alone.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Road train (R3R p.193):** on a created truck the footer offers **🚛 Add a trailer (n/5)**; each opens "a trailer for
      <truck>". Make five → the button greys out at 5/5. The truck's price step lists its **Trailers** with **Hitched**
      ticks; untick three (the city run) → the hint counts 2 hitched and their Load. Hitch more Load than the truck's →
      ⚠ the house-rule warning; tune the truck's Load up → it clears.
      A jet, helicopter, sub or walker shows no **Add a trailer** button; a bike, car, hovercraft, boat or locomotive does.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Setup/Breakdown Time:** pick a 55' trailer (or any Body 3+ vehicle) → the option is hidden; **Show all** shows it
      dimmed with "Body 2 or less only (drones Body 3) — this one is Body N". A Body 2 car or Body 3 drone lists it.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Auxiliary engine:** add **Auxiliary Engine** → its row shows a **Power plant** dropdown of the chassis' plants with
      their points ("Same as the main plant" first); picking one sets the row's Points to that plant's.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Work Shop / Facility:** each row has a **Kind of** dropdown with the prices (General, Computer, Cyberware,
      Electronic, Gunsmith, Vehicle); picking sets the Points, and a Vehicle facility's CF becomes 500.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Readable text:** the designer's hints, card stats, page numbers and step captions read clearly — light grey, not
      grey on grey.
- [x] *(walked live 2026-12-03, `vehicle-shop.spec.mjs`)* **Token icon:** create a design → the new vehicle's portrait and its dragged token are the chassis' top-down icon
      (`styles/vehicles/top/<art>.webp`), no shadow. Re-saving an existing vehicle leaves its picture alone.


**Still open after the e2e passes (2026-12-03/04) — TODO 349:**
- **Pictures:** for the maintainer's eye (fringe, ground shadow, tail lights).
- **Rideable seats:** the spec checks the flags only when the Rideable module is active. Seating 4 takes 4 and the 5th
  rider is refused by the module itself: the maintainer, with the module on.
- Visual judgement left to the maintainer on ticked boxes: whether each drawing *looks* right (the spec checks that
  each bike has its own picture, the caterpillars share one scaled by Body, and the barge has its own). Contrast is
  measured (≥ 4.5:1) rather than eyeballed.

## 87. 🔫 Weapon designer as a shop (TODO 300, branch `claude/weapon-designer-cards-62e865`)

`npm run designer:build`, then `npm run designer:serve` (or `PORT=5188`), Weapon tab.

- [x] *(live 2026-12-28, `tests/e2e/designer-page.spec.mjs`)* **Chips:** Pistols, SMGs, Rifles, Shotguns, Heavy weapons, Launchers, **Melee**, Other — each with a drawn silhouette
      and a count. **Melee** lists the 66 melee weapons with Dmg / Reach / Conc.
- [x] *(live 2026-12-28, `tests/e2e/designer-page.spec.mjs`; every picture looked at on dark and light)* **Cards:** every card shows a picture (a silhouette until its ComfyUI picture lands), a one-liner ("Heavy pistol · one
      hand · smartgun"), the key stats and its page.
- [x] *(live 2026-12-28, `tests/e2e/designer-page.spec.mjs`)* **Shop:** shelf tabs (Top mount, Barrel, Underbarrel, No mount) have icons and counts; on an AK-47 the switch reads
      "Show the ones that don't fit (1 hidden)"; ticked, **Stock (Rigid)** appears dashed with the amber "own stock" reason
      and **+ Add** still puts it in the 🛒 cart (step 4 then warns "Left out").
- [x] *(live 2026-12-28, every picture looked at on dark and light: white patches found and cleaned off 61; the import is `tests/weapon-designer-shop.test.mjs`)* **Pictures, once the batch is keyed:** on a dark page, no white halo round any weapon; import a design in Foundry →
      the item's image is its model picture; a weapon with no picture keeps its pack icon.
## 88. 🖨 Print a character sheet — the Character Record Sheet PDF (TODO 302, reworked by TODO 355)

JS only — F5 is enough. **Prerequisites:** a player-owned character with skills, a firearm, armour, cyberware, a spell or adept power, a contact, some Stun and Physical damage, and a vehicle linked to them; an NPC the player does not own. Automated: `tests/record-sheet.test.mjs` (mapping + PDF in node) and `tests/e2e/record-sheet.spec.mjs` (the header action in a live client, field values read back from the PDF).

- [x] *(live 2026-12-28, `tests/e2e/print-sheet.spec.mjs`)* **Header control.** As the player, open the character: the window header (⋮ menu) has **Print sheet**. Open the NPC as an observer (if visible): no such control. As the GM, every character and NPC has it.
- [x] *(live 2026-12-28, `tests/e2e/record-sheet.spec.mjs`, `print-sheet.spec.mjs`; both pages rendered and looked at; the title is our own wordmark, TODO 331)* **The PDF.** Click it: a new tab opens a two-page PDF laid out like the book's Character Record Sheet (SR3 p.335-336) — Name/Race/Sex/Age boxes, Attributes, Condition Monitor, Karma, Skills, Dice Pools, Armor/Gear, Cyberware, Spells on page 1; Weapons, Equipment & Gear, Contacts & Information, Character Notes and Vehicle on page 2. No Shadowrun logo or book art.
- [x] *(live 2026-12-28, `tests/e2e/record-sheet.spec.mjs`, `print-sheet.spec.mjs`)* **Contents.** Augmented attributes read "value (base)"; the condition monitor boxes are ticked to the actor's damage; firearms show Short/Medium/Long/Extreme bands; the linked vehicle fills the Vehicle panel with its damage boxes. Notes are blank (no biography or notes).
- [x] *(live 2026-12-28, `tests/e2e/record-sheet.spec.mjs`: no field is locked; boxes and values are in the rendered pages; not typed in a viewer by hand)* **Still a form.** In the browser's PDF viewer, click a field (e.g. Notes) and type: it edits. Print (Ctrl+P) from the viewer: the boxes and values print.
- [x] *(live 2026-12-28, `tests/e2e/record-sheet.spec.mjs`)* **Overflow.** A character with more skills than rows: the last Skills row reads "+N more skills".
- [x] *(live 2026-12-28, `tests/e2e/print-sheet.spec.mjs`)* **Popup blocked.** Block popups for the Foundry origin and click again: a `.pdf` downloads and a notice says so.
## 89. 👁 Perception Test on the character sheet (TODO 304, branch `todo-304-perception` — SR3 p.231-232)

Hot reload is enough (no new fields). Open a character sheet, Attributes tab.

- [x] **Button:** 👁 Perception sits right after 🩹 Healing in the wound row; clicking opens the dialog for that character.
- [x] **Dice:** Intelligence is the character's; an adept with Enhanced Perception shows its dice (hover names the power).
- [x] **Target number:** starts at 4; ticking *Perceiver is distracted* makes it 6; switching Sense to Sound hides the
      sight rows and drops their ticks from the sum; *active sound enhancements* at rating 0 reads −2, rating 3 reads −3.
- [x] **Visibility:** on Sight, pick *Full Darkness* — an elf (natural low-light) pre-selects Low-Light (natural), TN +8;
      a character with thermographic cybereyes pre-selects it, TN +4. Changing *Seeing with* changes the TN.
- [x] **GM override:** type 9 in the Target number field last → the roll is against 9.
- [x] **Roll:** a wounded character's roll adds the wound modifier; after any 💥 rerolls a card reads the Perception
      Success Table line ("Something is there." at 1). Nothing else changes on the actor.
- [x] **🔍 Concealment's Perception Test** still reads its success line exactly as before.


## 90. 👻 Invisibility puts the token's `invisible` status on (branch `fix/invisibility-status` — SR3 p.196)

Run as the **active GM** (the status hook runs only there); reload the GM tab first.

1. A mage casts **Invisibility** on themself (no target), hits > 0, clicks **Sustain** → the mage's token shows
   ⚙ Sustaining **and** Foundry's **Invisible** status (token goes translucent for the GM, hidden from players).
2. Drop the spell on the Magic tab → **Invisible** comes off, Sustaining too.
3. Target another token (Sam), cast **Improved Invisibility**, Sustain → **Sam** gets Invisible; the mage gets
   only Sustaining. Drop it → Sam's Invisible comes off.
4. GM sets **Invisible** on an unrelated token by hand, then sustains/drops any spell → that hand-set status stays.
5. `game.actors.getName('Sam').getFlag('The2ndChumming3e','invisFromSpell')` reads `improved` while step 3 is up.

## 91. 📷 Cameras, drones and cybereyes see through plain Invisibility (branch `feat/tech-sees-plain-invisibility` — SR3 pp.195-196; the maintainer, 2026-11-18)

Needs §90's branch. Join as a player who owns only the viewer token; Sam is invisible (§90).

1. Sam under **Invisibility**. A **drone** (vehicle actor) token owned by the player → Sam is visible to it.
2. A character with **Cybereyes** → sees Sam. A **troll** (natural thermographic, no implants) → doesn't.
3. A character wearing **thermographic goggles** (worn) in thermographic vision → sees Sam; take them off → doesn't.
4. An NPC with `actor.setFlag('The2ndChumming3e','camera',true)` → sees Sam.
5. Recast as **Improved Invisibility** → none of the above see Sam (astral sight and ultrasound still do).
6. An existing token picks up its `techSight` flag on the next item/flag change to its actor — add and remove an item if needed.

## 92. 👻 The Improved Invisibility status (branch `feat/improved-invisibility-status` — SR3 p.196; the maintainer, 2026-11-18)

1. Sustain **Improved Invisibility** on Sam → Sam's token shows **Invisible** and **Improved Invisibility**. Drop it → both clear.
2. Sustain plain **Invisibility** → only **Invisible**.
3. GM ticks **Invisible** by hand on an NPC → a drone/cybereyed viewer sees it (plain). Tick **Improved Invisibility** too → they don't.
4. System settings → **Configure Status Effects** lists only the SR3 core set by default; untick unused ones and the Token HUD drops them live.
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`; the group now stands in a column to the right of the monitor; narrowing cut it off, fixed the same day)* **Row fits (bug 2026-11-18):** at the sheet's default width (860) Stun sits over Physical, and Overflow, 🩹 Healing,
      👁 Perception, Stim and Carry share ONE line — nothing wraps. Narrowing the sheet moves the button group down whole.

## 93. 👁 The vision column on the Token HUD (TODO 299, branch `claude/vision-palette` — SR3 p.169; the maintainer, 2026-11-18)

**Prerequisites:** a full magician, an adept WITH the Astral Perception power, an adept without it, and a mundane troll, each with a token on a scene. Player2 owns the mundane troll.

- [x] Right-click each token → 👁: a column opens beside the HUD like the status effects, and the active entry is lit.
- [x] Mundane troll (as Player2): Best, Thermographic, Normal — no Dual Natured, no Astral.
- [x] Adept with Astral Perception: Dual Natured, no Astral. Adept without it: neither. The sheet's Magic tab matches (no Dual Natured button for the adept without the power). · maintainer, 2026-12-04
- [x] Full magician: Dual Natured and Astral. Clicking Dual Natured perceives (the sheet button lights); clicking it again goes back to Physical Plane.
- [x] Picking Thermographic while perceiving ends perceiving; while projecting it does not.
- [x] GM on the mundane troll: Dual Natured and Astral show greyed with a tooltip; clicking warns and still sets it.
- [x] The core status-effects palette no longer lists Dual-Natured (a token that carries it still shows it, to clear).
- [x] A token with ultrasound shows a range field at the foot of the column; changing it updates the token's ultrasound detection range. · maintainer, 2026-12-04
- [x] GM: the Token HUD's hide/show toggle shows a 🎭 mask (not an eye), lit when the token is hidden; clicking still hides and shows it, and re-opening the HUD keeps the mask. · maintainer, 2026-12-04
  - Note (maintainer): the toggle uses a different mask glyph than 🎭, but it reads as hide/show and works.

## 71. Street Sweeper and Ballista categories (TODO 301, CC pp.23, 28)

The CC firearms pack changes (`npm run packs:install`, Foundry closed); the 0.9.0 migration fixes owned copies.

- [x] **From the pack:** drag **Street Sweeper ShtG** onto a character: category Shotgun, rolls **Shotguns**, range 5/10/12/15 (taser ranges, CC p.23), shotgun icon, and a hit is **not** treated as a shock/stun weapon. Drag **Ballista Mis. Launcher**: category Missile Launcher, rolls **Launch Weapons** (Intelligence). — ✅ 2026-12-28, `tests/e2e/vehicle-design.spec.mjs`
- [x] **Owned copy:** a character that held both before the update shows the same after the 0.9.0 migration runs; a copy whose category the GM had changed keeps it. — ✅ 2026-12-28, `tests/e2e/vehicle-design.spec.mjs`

## 94. 🛡 Armour tab on the web designer (TODO 305, branch `claude/designer-armor-tab-29af84`)

- [x] `npm run designer:build && npm run designer:serve` → 🛡 Armour: chips show clothing, body armour, helmets, shields.
- [x] Armor Jacket + Insulation 4 → 1,500¥, Conceal 4, 4 kg; level 10 shows the CC p.52 cap warning, still in the cart.
- [x] Gel Packs → 4,500¥, hardened. Copy link, reload: the same design on step 3.
- [x] In Foundry, 📥 Import design with that link onto a character → the jacket with its mods inside, not worn; the
      sheet's price matches. Edit the link's claimed cost → the dialog warns, imports the recomputed price.
- Walked 2026-12-03 by `tests/e2e/designer-armor.spec.mjs` (page served locally + Player2 import; 5/5 live).
## 95. 🔧 Buy or build a modded item (TODO 283, branch `claude/todo-283-modded-buy-a37c6f` — SR3 pp.272-273, p.281, p.303; R3R p.129; CC pp.52-53)

Rules: `scripts/data/modded-buy.mjs` (`tests/modded-buy.test.mjs`, two mutants). Dialog: `scripts/SR3EModdedBuy.js`.

- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* Character sheet, Karma/nuyen block: **🔧 Buy modded…** sits beside 🛒 Buy gear and opens the dialog.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* Search "Predator", pick it; search mods — only weapon mods are offered. Add Gas Vent and an Internal Smartgun: the
      breakdown shows the smartgun "from the host" at the gun's price, a Total, and "Sourced against the slowest part".
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* Add a second barrel mod: an amber mount warning, and both still count in the total.
- [x] *(live 2026-12-28, `tests/e2e/buy-and-build-odds.spec.mjs`)* Drop a vehicle from a compendium onto the dialog, then Drive-by-Wire: a level dropdown; level 2 is 50% of the vehicle's price.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* Armour Vest + Gel Packs: the total is the vest ×5, Availability ×2/×4.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* **Add without paying**: the gun lands on the sheet with its mods inside (open it — the mods list); nuyen unchanged.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* **🛒 Buy…** opens Buy gear with one cart line "<host> (+N mods)" at the total; at the store → 💴 Pay: nuyen falls by the
      total, the ledger reads "Bought <host> (+N mods)", and the modded item appears. For a vehicle, the vehicle is created with its mods
      and linked to the buyer.

## 99. 🗂 One Characters compendium (TODO 314, 0.9.1 — needs a FULL Foundry restart: `system.json` changed)
- [x] Compendium sidebar: no "Example Characters" folder; **Characters** holds one pack "Shadowrun 3rd — Characters". — ✅ 2026-12-04, `tests/e2e/characters-pack.spec.mjs` (an older world is repaired on load by the 0.10.0 migration, TODO 345)
- [x] Open it: six folders (Street Fighters 5 · Magic 5 · Matrix & Tech 2 · Riggers 2 · Face & Legwork 2 · Opposition (GM) 4); nothing loose. — ✅ 2026-12-03, `tests/e2e/characters-pack.spec.mjs`
- [x] Open Corporate Security Human: sheet loads, art is the default silhouette, items present. — ✅ 2026-12-03, `tests/e2e/characters-pack.spec.mjs`
- [x] A world copy made before the update (`_stats.compendiumSource` …sr3e-example-characters…): after load,
      `game.actors.getName('Mercenary Human')._stats.compendiumSource` ends `sr3e-sr3-archetypes.Actor.<id>`; no console errors. — ✅ 2026-12-03, `tests/e2e/characters-pack.spec.mjs` (driven by `force()`)
- [x] Re-run `game.sr3e.SR3EMigrations.force()` — nothing changes (idempotent). — ✅ 2026-12-03, `tests/e2e/characters-pack.spec.mjs`

## 96. 💣 Underbarrel grenade launcher — nothing smaller than an assault rifle (house rule 2026-11-19; SR3 p.277; ledger `rules/weapons.md#210`)
Make a gear item **Underbarrel Grenade Launcher (Weapon)** (category Firearms Accessories, modFor weapon, Mount: Under) — no pack ships one.
- [x] *(live 2026-12-28, `tests/e2e/designer-page.spec.mjs`)* Web designer (`npm run designer:serve`): on an SMG, a shotgun, a heavy pistol (whose reason is the pistol rule, SR3 p.276) and a sporting rifle it is hidden; **Show the ones that
      don't fit** shows it dashed with "smaller than an assault rifle — no underbarrel grenade launcher"; it can still be added.
- [x] *(live 2026-12-28, `tests/e2e/designer-page.spec.mjs`)* …on an assault rifle and an LMG it is listed normally, no reason.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* Foundry: drop it on an SMG's mods — an amber warning with the same reason, and it **is** installed. On an AK-97: no warning.

## 97. 👻 Spirit icons (0.9.1 fix — summoned spirits pointed at `systems/sr3e/assets/spirits/…`, a broken image)
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Summon an elemental and a nature spirit: the new actor's sheet and its token both show the spirit icon (orange flame / green leaf), no broken image.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* A spirit summoned before the fix (broken picture) is repointed on the next world load; a spirit whose art a GM changed keeps it.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* Summon dialog lists Sea Spirit (and Hearth, Prairie, Mist, Storm, Lake); summoning a Sea Spirit creates it with the leaf icon.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Summon a Sea Spirit at Force 4: its sheet shows B 6, Q 4, S 4, C/I/W/Magic 4, R 3 (Waters class, SR3 p.267); the card lists Accident, Concealment, Confusion, Engulf, Fear, Guard, Materialization, Movement, Search.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Summon a Prairie Spirit (B 8, Q 2, S 8, R 2) and a Storm Spirit (B 2, Q 7, S 1, R 6; Innate Spell (Lightning Bolt)); with a combat running, the notice names the astral Initiative base (F + 20) and the physical one.
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* A spirit summoned before this fix keeps its old stats (no migration — editable).
- [x] *(live 2026-12-28, `tests/e2e/packs-and-spirits.spec.mjs`)* Summon a Sea Spirit at Force 4: the sheet's **Reaction reads 3** (book, SR3 p.267), not the derived (Q4+I4)/2 = 4; Prairie F4 reads 2, Storm F4 reads 6; an insect (Wasp female) shows its table Reaction (8). The Reaction field is still editable by the GM. Spirits summoned before this fix keep the derived Reaction — no migration; the GM edits it (tick the Reaction override).

### Knockdown push-back · TODO 313
- [x] Make a Knockdown Test come out *some successes but below the threshold*: the card says "driven back about a metre" and shows **↩ Move <name> back 1 m**. A full-success or no-success result shows no such button.
- [x] As the target's owner (Player2/3): the button works; as a non-owner it is disabled with a tooltip. Click → dialog lists *Directly away from the attacker* first (when the attacker has a token on the scene) plus eight compass points; distance defaults to 1 in the scene's units.
- [x] Move: the token slides about one grid square directly away from the attacker; **its facing (rotation) is unchanged** (check `token.document.rotation` before/after in `javascript_tool`). With About Face enabled, still unchanged — if it rotates, note it. · About Face not installed in the test world — skipped (maintainer, 2026-12-04).
- [x] Cancel the dialog → the button is usable again. After a move it reads "↩ Moved" and is spent.
- [x] A player who cannot update the token directly (e.g. only the actor is shared) still moves it via the GM client (`sr3e.token.nudge`); the GM tab must be reloaded to the new code. · agent as Player2 through the maintainer's freshly reloaded GM client, 2026-12-04: `asGM('sr3e.token.nudge')` moved SWAT Team Member 1600→1700, rotation 45° kept.
- [x] Token HUD: right-click an owned token → **Step 1 m** opens the same dialog (no attacker → no "away" option), moves x/y only.

*Walked by `tests/e2e/knockdown-pushback.spec.mjs` (2026-12-04), which posts the card through `_postKnockdownResult`
rather than rolling. It found the Cancel bug (the button stayed disabled; fixed, mutant `pushback-cancel-stays-disabled`).
The facing half of step 3 is walked (rotation 45° kept); **About Face** and the GM-routed step 5 are left for the maintainer.*

### Train first · TODO 309
- [x] Spend Karma → pick a skill row (e.g. Pistols 1 → 2) → **Train first…** opens *Train first — Pistols → 2*; core TN is twice the rating sought (4). Nothing is spent.
- [x] Core rule, an instructor with the skill at 3+ and Instruction 4: the card notes the Instruction (4) successes and **+1 die per two**; the student's roll has those dice added.
- [x] An under-rated instructor (skill below 3, or below the rating sought): both warnings show, the lesson still rolls.
- [x] World setting *Training Rule* → Shadowrun Companion: the dialog shows base time = Karma × 7 (Active), TN = new rating + 2, the instructor's suggested daily fee (Instruction 4, rating 2 → ¥75). The card gives the days (base ÷ (successes + 1 per two Instruction successes)) and the fee.
- [x] **💴 Pay ¥…** opens a confirm with the amount editable; Pay debits the nuyen (nothing before the confirm); Karma is untouched.

*Walked by `tests/e2e/training.spec.mjs` (2026-12-04), dice pinned to 5s.*

## 98. 👻 Spirit portraits (0.9.1 — a drawn picture per spirit type, `styles/spirits/<type>.webp`)
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* Summon a fire elemental, a forest spirit and a city spirit: each new actor's sheet and token show **its own** portrait (flame being, antlered woodland guardian, scrap-and-neon figure), on a transparent background with no white fringe on the dark sheet.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* A spirit summoned under 0.9.1 (neon icon) takes its type's portrait on the next world load; a spirit whose art a GM changed keeps it.
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* All eighteen types (four elementals; forest, river, wind, field, city, desert, mountain, swamp, hearth, prairie, mist, storm, lake, sea) show a portrait, none the neon fallback.

## 99. 👁 How visibly armed — header badge and the Perception scan (TODO 321, SR3 p.45, p.231-232, p.112)

**Prerequisites:** two NPCs and a PC on one scene: one with a stowed Katana (Concealability 3) and a Knife (8), one with a
weapon readied (any Concealability), one unarmed. Log in as mcp-api (GM); F5 (new class, follow-up kind, hooks).

- [x] *(live 2026-12-24, `tests/e2e/carried-and-seen.spec.mjs`; fists not on this one)* Every character/NPC sheet header shows a badge: the lowest-Concealability carried weapon ("Katana — Concealability 3"); a
      readied weapon wins over any number ("— drawn, plain sight"); nothing carried reads "No weapon carried". Armour, fists and
      stashed weapons do not count. Toggling the weapon's ready state or storing it changes the badge on re-render.
- [x] *(live 2026-12-24, `tests/e2e/carried-and-seen.spec.mjs`)* As Player2 (owner) the badge is on their own sheet; an observer-only sheet shows none.
- [x] *(live 2026-12-24, `tests/e2e/carried-and-seen.spec.mjs`; without Enhanced Perception or a 💥)* **Scan** (beside the badge) opens a dialog: dice = Intelligence (+Enhanced Perception), a modifiers box, the token count.
      Roll: after any explosion a whispered card lists each noticed token with its successes against its own TN; the drawn-weapon
      token is "in plain sight"; the unarmed token is never listed.
- [x] *(live 2026-12-24, `tests/e2e/carried-and-seen.spec.mjs`; every player used to get them: fixed. The next scan and a scene change clearing them not checked)* A red ring appears on the noticed tokens for the observer's owners and the GM, not for a non-owner player (check with
      Player3 when not the owner). **Clear rings** removes it on that client; so does a new scan and a scene change.
- [x] *(live 2026-12-24, `tests/e2e/carried-and-seen.spec.mjs`)* Nothing is written to any item, token or actor.

## 100. 🩸 Condition Monitor like the record sheet (TODO 324, SR3 p.125-126)

**Prerequisites:** a PC (Body 5), an NPC and a vehicle. Log in as mcp-api (GM); F5 (CSS and markup only).

- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* The header shows a bordered **Condition Monitor** panel: "Light … Deadly" over the Stun strip, the Physical strip
      under it, the same below, a bracket on the right joining the two strips' ends.
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* Boxes 1, 3 and 6 of both strips read "+1 TN −1 Init", "+2 TN −2 Init", "+3 TN −3 Init"; box 10 reads "Unc." (Stun) and
      "Unc. Maybe Dead" (Physical). The text stays readable when the box fills red.
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* Clicking box 4 of Physical fills 1-4 (`system.wounds.physical.value` = 4); clicking it again clears to 3. L/M/S/D/− beside
      each strip work as before; the token's bars follow.
- [x] *(live 2026-12-24, `tests/e2e/everyday-combat.spec.mjs`)* "Physical Damage Overflow [0] / Body 5": typing 6 shows ☠ DEAD and turns the box red; 5 does not.
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* The NPC sheet shows the same panel. With the Pain Editor setting on and a Pain Editor engaged, Player2 sees grey boxes
      (marks still printed), no buttons, and cannot click a box.
- [x] *(live 2026-12-24, `tests/e2e/everyday-combat.spec.mjs`)* The vehicle sheet's monitor reads "Light, Moderate, Serious, Destroyed" over one strip, with the
      L, M, S and D buttons directly over boxes 1, 3, 6 and 10 and − beside the strip. Boxes and buttons write
      `system.damage.value` as before (L adds 1, M 3, S 6, D 10); ⚠ DESTROYED at 10.
- [x] *(live 2026-12-28, `tests/e2e/pistols-and-cards.spec.mjs`)* The visible-threat badge (TODO 321) is where it was.
## 101. 💻 IC damage from the stat blocks (TODO 292, branch `claude/defragged-host-run-f1c54a` — MDF pp.40-44, p.26; Defragged world; FULL restart: a data-model field)
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* Open a Killer, a Ripper and a Sparky from **sr3e-mdf-ic**: Damage Code reads 6S / 6L / 6L; the new **Biofeedback** field reads — / 6L / 6S; the notes' first line is the stat block (utilities, specials, page).
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* An IC copied into the world before 0.10.0 still holding "6S Stun" (Blaster) shows **6L** after the migration; one a GM edited (e.g. 7S) is untouched.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`; a VR-Hot decker)* A deployed Blaster attacks a VR-Cold decker: the dialog says **6L Overload**, has no attack choice; the result card stages to "… **Overload**" (not Stun/Physical) and offers the MPCP resist as before.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* A deployed Sparky attacks: the dialog offers **Attack — 6L Overload** or **Attack: Killjoy — 6S Biofeedback**. Pick Killjoy and win:
  VR-Hot target → "… Physical Biofeedback" and **🛡 Resist Biofeedback (Willpower)**, no armour; VR-Cold → Stun Biofeedback; AR → "immune to Biofeedback (MDF p.27)", no button.

## 102. 💻 The Defragged host run (TODO 120, branch `claude/defragged-host-run-f1c54a` — MDF p.8, pp.15-17, p.23-24, p.26-27; Defragged world)
Setup: 🎲 Test Scenario (a host, IC in Trigger Steps, a VR-Hot decker logged on); a second decker in **AR** logged on to the same host;
deploy one IC from the host sheet. Reload the active GM's tab first.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* Host sheet header (GM): **▶ Start host run**. Both deckers and the deployed IC join the combat (one is created if none) and roll
  Initiative; a "💻 Host run" card names who joined; the header now shows **HOST RUN ■ End run**. A player never sees the buttons.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* Begin combat. On the VR-Hot decker's turn a **run card** appears for that player and the GM only: their node, Hacking Pool
  (available / total), user mode, and buttons — the node's prompts, ⌨ Hacking action, ⚔ Cybercombat, ➜ Move to … (one per
  adjacent node), ⏏ Terminate Session. Hovering a button shows its test. The AR decker gets the same card on their own turn.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`; the prompt, hacking and cybercombat windows, both warnings; the other player's cards are not sent at all, so nothing greyed to see)* As the player: ▶ a prompt → the existing node-prompt dialog; ⌨ → the Hacking action dialog; ⚔ → the cybercombat dialog. Once one action
  is taken (a Move, or a roll confirmed), a second button the same pass warns "already took its Matrix action" and still works; clicking the AR decker's card on the VR-Hot decker's
  turn warns "not this icon's turn". The other player's card buttons are greyed ("Not your icon").
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* ➜ Move to an unmarked node: the node changes on the Matrix tab, a "moves to" card shows ⚠ no mark (Access Node, MDF p.16).
  Block a pathway on the host sheet: its Move button shows ⚠ blocked, and still moves.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* ⏏ Terminate Session: Computer vs 4 rolls; success → **⏏ Leave** button; clicking it clears the host on the Matrix tab and drops the
  decker from Active Users. Tick Link-Locked first (the decker's Matrix tab, or 🔒 beside them in the host's Active Users) → Willpower vs 10. A failure offers **⚡ Dumpshock** → the existing Dumpshock card.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* Set a decker's mode with no host (in the Matrix, nowhere): on their turn the card offers only **🔌 Logon to System**
  (Computer vs System Rating); success → **🔌 Enter** puts them on the host at the I/O node and in Active Users.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* The IC's turn: a GM-only run card — ⚔ Attack (Sparky: also ⚔ Attack: Killjoy), its special ability (Looper: ✦ Instance, with
  its test), ➜ Move. The plain "IC acts" card does NOT also appear. ✦ posts the ability for the GM; ⚔ opens the IC attack dialog.
- [x] *(live 2026-12-28, `tests/e2e/host-run.spec.mjs`)* Fail a Hacking test: Overwatch +1 as before; the **Security Sheaf** card shows "Initiative offset for the triggered IC" prefilled
  with −10 × phases past (0 in pass 1); change it to −5 and 📢 Public → the IC join with rolled Initiative − 5, no extra dialog.
  The ⏳ panel lists the Sheaf card as one GM step until any of its three buttons is clicked, then none.
- [x] *(live 2026-12-28, `tests/e2e/mdf-matrix.spec.mjs`)* Host sheet Overview → Memory: "Stocked IC: n, X Mp of Y Mp"; untick Mainframe Support with a Gray IC stocked → the Gray/Black ⚠ line.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* **■ End run**: the header goes back to ▶; the next turns post no run cards; nobody left the combat or logged off.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-deck.spec.mjs`)* Orthodox world: ▶ Start host run warns "Matrix Defragged only" (the Orthodox host sheet has no button).

## 103. ☠ Orthodox Black IC (TODO 128, SR3 p.230; Orthodox world)
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* An Orthodox IC's type list offers **Black IC (Lethal)** and **Black IC (Non-lethal)**.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* A lethal black IC hits a decker with Hardening 1: the result card adds "☠ Lethal black IC: (Power − 1)<level> Physical" and
  **🛡 Resist the black IC (Body)** (no armour; the note says no Hacking Pool), the jack-out rule (Willpower vs Rating), and the usual
  Matrix CM assign for the icon. Non-lethal → Willpower and Stun (Mental).

## 104. 🗺 The visual host map, Defragged phase (TODO 307, branch `claude/defragged-host-run-f1c54a`; Defragged world)
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`; the ten boxes' colours not looked at)* Host sheet header (GM): **🗺 Map** opens one window per host (clicking again focuses it): the host's nodes on the same layout as the
  sheet's map, pathways (a blocked one dashed red), "Name · Sys/Sec" in the tier colour, the alert state, and "Overwatch n/10" with ten
  boxes (green → amber → red, the tenth gold-edged: Convergence).
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`; not a stocked one)* Deployed IC sit as red diamonds beside their node (two on one node don't overlap); stocked IC appear only in the IC list as
  "stocked"; a logged-on decker is a blue dot with name and mode on hover and in the list. A deployed IC with no node is named under
  "⚠ Not on a node".
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* Live: with the map open, Move a decker (host run), deploy an IC, fail a hack (+1 Overwatch), log a decker off — each redraws
  the map without reopening it.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* Click an IC (diamond or list name) → its sheet opens. GM: ⚔ beside a deployed IC → that IC's own attack dialog; nothing rolls
  until it is confirmed. The map itself never posts a chat card or changes a document.
- [x] *(live 2026-12-25, `tests/e2e/host-run.spec.mjs`)* **📢 Show map** posts a card; a player (Player2) clicks 🗺 Open the host map and sees the same map (no ⚔ buttons).

## 105. 👁 Senses that don't hide the map (TODO 325)

Scene with Darkness 1 and a map image; a token with thermographic eyes (troll or Eyes, Thermographic), one with Eyes, Ultrasound, a mage.
- [x] *(live 2026-12-28, looked at in the Browser pane; two faults fixed there: a black map, and core's gold ring over every aura)* Thermo token on a scene with art: the map is mostly grey with a faint warm cast — not brighter; in a dark corner the floor still shows.
- [x] *(live 2026-12-28, looked at in the Browser pane; two faults fixed there: a black map, and core's gold ring over every aura)* Thermo: every character and NPC wears a strong orange-red glow; a drone or car does not; the viewer's own token does not.
- [x] *(live 2026-12-28, looked at in the Browser pane; two faults fixed there: a black map, and core's gold ring over every aura)* Ultrasound token: grey map out to 50 m; tokens inside it wear a pale edge echo, ones past it none.
- [x] *(live 2026-12-28, looked at in the Browser pane; two faults fixed there: a black map, and core's gold ring over every aura)* Mage set to Astral (astralMode): grey, readable map; an Awakened token glows gold, a mundane one pale blue, a drone not at all.
- [x] Switch each back to normal (👁 palette): the token's own sight range and colour return (Token Config → Vision). (Walked 2026-12-01.)

### 105b. Attack windows read the map (TODO 325)
Walked 2026-12-01 on abb92c86 as mcp-api (Vision test scene, Test Map): all ticked steps PASS. Cyber/goggles and smoke covered by unit tests only.
- [x] Troll on thermo shoots a target standing in an unlit corner (Darkness 1, no lamp): the GM window offers **Full Darkness** with "💡 No light on the target…" and **Thermographic (natural)** pre-selected (+2).
- [x] Switch the troll to normal vision (👁 palette) and shoot again: **Normal** is pre-selected (+8), not his thermo.
- [x] Target under a lamp's dim ring: **Partial Light** offered; in the bright ring or daylight: not impaired.
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* Human with cybereyes thermo: **Thermographic (cybernetic)**. Goggles on low-light: **Low-Light (cybernetic)**.
- [x] Ultrasound or astral attacker: **Normal** with the amber "no column … GM's call" note.
- [x] *(live 2026-12-28, `tests/e2e/dark-smoke-and-faces.spec.mjs`)* Smoke grenade in a dark room, normal eyes: Full Darkness is offered (the worse); with natural thermo in Thermal Smoke under dim light: Thermal Smoke.
- [x] Melee in the dark: the condition starts at Full Darkness; each fighter's "sees with" follows their own map mode.
- [x] Every pre-selection is editable. A fighter on a map mode keeps that row when the condition changes (seen: Thermal Smoke left the troll on Thermographic); with no token an untouched dropdown still follows the condition (TODO 36, not re-walked).
## 109. 📡 Drones from a deck — subscriber list, deck actions, range, sensors (TODO 231 — SR3 p.92, pp.136-137, pp.154-157, p.306; needs a FULL Foundry restart: data model changed) — ✅ walked live 2026-12-03 on 36c239d9 + primary-drone 5815af5a (coordinator, mcp-api GM; all 9 steps)

> Note (not blocking): the panel's arm select does not refresh when a drone gains a vehicle weapon until the rigger's sheet re-renders.

Rigger with an RC deck (Matrix tab → Rigger, Deck Rating 4), two drones linked in RCD, both tokens on the scene, a combat started with the rigger.
1. Vehicles tab: the **Remote-control network** panel shows `Deck 4 · listed 0/8 · affiliated 0/4` and `Flux 2 → 2 km`.
2. Tick High elevation + Encryption, ECCM 3 → `Flux 4 → 6 km` (2+4−0.5−1.5). Tick Electrical storm and Humid air: humid adds nothing.
3. **List** both, **Affiliate** one in the rigger's phase → the ledger shows a Simple Action; affiliate five drones on deck 4 → ⚠ over the deck's 4.
4. Fire the just-affiliated drone's weapon → ⚠ "affiliated this Combat Turn". Next round: no warning. Fire the unaffiliated one → ⚠ not affiliated.
5. Arm a weapon in the select (Free Action charged); fire a different weapon on that drone → ⚠ not the armed weapon system.
6. **Status** whispers a status card (Free). **Passive** rolls Pilot, **Active** rolls Sensor; the difficulty picker sets the TN (Challenging → 5), TN stays editable.
7. **Command**: type an order, Average → TN 4, rolls Pilot; Complex Action charged. Put the other drone in VCR → the dialog says +2 and starts at TN 6.
8. Drag a drone's token beyond the range → ⚠ out of range on its row.
9. A car linked in RCD: ⚠ not adapted; tick **Rigger Adapted** on its Stats tab → gone.
## 113. ★ One primary drone, and firing only from it (TODO 237, branch `claude/primary-drone-68f6f5` — SR3 p.154, p.157) — ✅ walked live 2026-12-03 on 5815af5a + drones-deck 36c239d9 (coordinator, all 4 steps)

Rigger X with two drones (A, B) linked as driver.
1. On **A's vehicle sheet** click **VCR** → A shows **★ Primary**. On **B's sheet** click **VCR** → a toast says A drops to RCD; A now reads **Primary: B**, B reads **★ Primary**.
2. Rigger X's actor sheet vehicle list: B's button reads **★ VCR**. Combat tracker: B's tag reads **★ Primary · VCR: Rigger X**.
3. Fire A's weapon (A on RCD, X jumped into B): a warning toast, and the attack card label ends **⚠ A is not the primary drone … (SR3 p.157)**. The roll still goes ahead on A's Pilot Rating.
4. Set both drones to **RCD** (captain's chair) and fire A: **no** warning.

## 114. 🛒 Buy gear routes itself (TODO 317, branch `claude/buy-gear-e0d27f` — SR3 pp.272-273)
Automated: `npx playwright test buy-gear-route` (steps 1-4). Player2 owns a runner with ¥5,000 and a Fixer contact.
1. Player2 opens the sheet: **🛒 Buy gear…** sits beside **👁 Perception** under the Condition Monitor; the Bio tab has no 🛒 button (🔧 Buy modded stays there).
2. Click it: the dialog shows one routing line and **no** 🏪/🤝 radio. Name *Medkit*, ¥200, Legality *Legal* → "🏪 At the store", button **Buy at the store**.
3. ➕ Add to cart, then *Ares Predator*, ¥450, *5P-N* → "1 at the store · 1 through a contact — two purchases", button **Buy & find a source**, the contact fields show. Confirm → a 🏪 card for the Medkit and an Etiquette Test for the Predator.
4. As the GM, open the same dialog: the radio is there under "GM: overrule the routing"; ticking 🏪 sends the whole cart to the store (amber note on the restricted code).
5. In session (⏱), the Predator's contact card still ends in **📝 Place order** and lands in 📦 Orders (`pendingWaits`) — unchanged by this branch.

## 116. 🎓 Virtual Instructor chips priced by the formula · TODO 310 (SR3 p.95, p.223, p.296)

Needs the packs rebuilt and installed (`npm run packs:build`, Foundry **closed**), then a load as the GM so the 0.10.0
migration runs.
1. Gear compendium → **Virt Instr Gen.** and **Virt Instr Spec**: each is ONE document, Level 1, **1,200¥**, `2/72hrs`,
   Street Index 1, "Memory: 12", and the note states the formula.
2. Open one, set the Level dropdown to **7** → **36,300¥**, `11/72hrs`, Memory **363** (skill 7 + Instruction 4 = 11; 11² × 3).
3. 🛒 Buy gear on a character → the chip's levels list the same prices.
4. An actor that owned a chip from 0.9.x (Gen. level 1 at 600¥, Memory 6) now reads **1,200¥ / Memory 12**; a chip whose
   price a GM had changed by hand keeps it. `game.sr3e.SR3EMigrations.force()` a second time changes nothing.

## 115. 📅 World calendar and 💴 upkeep (TODO 318 + 190, branch `claude/calendar-52b53a` — SR3 p.127, p.239-240, p.273, p.303-304; FULL Foundry restart: `system.upkeep` is a new data-model field)

Automated: `npx playwright test tests/e2e/calendar.spec.mjs` (GM seat only). By hand, as the GM:

1. **GM tools 📅** shows the date (a fresh world: *1 Jan 2060, 00:00*). Open it, **Set date** 2061-03-14 → the button relabels.
2. ⏱ **In session**. Buy gear through a contact → **📝 Place order**. The card says *— <date>*; **📦 Orders** shows
   *due <date> · N days left*; the buyer's Gear tab *On order* says the same.
3. Heal a wounded character to the Healing Table stage → **⏳ Start recovery**. The card says *next roll <date>*; 📦 Orders counts it.
4. 📅 **+1 week** (or enough to pass both) → **📅 Due by …** lists the order and the recovery, ticked. **Leave them waiting**
   → nothing changes. Move on again, **Confirm** → delivered and recovered as from 📦 Orders.
5. Drag a core archetype carrying DocWagon (Street Samurai: *DocWagon Gold*) into the world → Gear tab **💴 Upkeep** has
   *DocWagon Gold — ¥25,000 / year*, paid until a year from today. An older character carrying it shows *You carry … — track it?*.
6. **+ Add… → Middle Lifestyle**. As Player2 (owner) the row is editable; change the cost and it sticks.
7. 📅 **+1 month** → the lifestyle is offered: choose **✗ Missed** → a 1D6 card (p.240). Missed twice in a row with a roll
   ≤ 2 → the GM is asked *downgrade?*; Cancel leaves it Middle. **💴 Charge** instead → nuyen drops, the 📒 Ledger reads
   *Upkeep: Middle Lifestyle (a month)*.
8. 📅 **+1 month** a year on, choose **Let it lapse** for DocWagon → the row reads ⛔ *expired since <date>* in red.

### 🎓 Virtual Instructor: the Instruction field · TODO 352 (SR3 p.95, p.296 — FULL Foundry restart: data model changed) — ✅ walked live 2026-12-04 on 3f1f72b2 (Player3, Troll Street Dealer; all 4 steps — Buy gear card shows the troll +25%: list ¥18,375 on a 14,700¥ chip)

1. Open a **Virt Instr Gen.** a character already owns: the sheet shows **Instruction** with the level's value (Level 1 → 1,
   Level 7 → 4) and the price is unchanged.
2. Set Level **7**, Instruction **6** → **50,700¥**, `13/72hrs`, the description's Memory **507**. Set Instruction **0** →
   7² × 3 = 147 Mp, **14,700¥**, `7/72hrs`.
3. With Instruction 6, pick Level 3 → 9² × 3 = 243 Mp, **24,300¥**, `9/72hrs` (the field is kept).
4. 🛒 Buy gear → search "Virt Instr": an **Instruction** row appears (hidden for any other item). Level 5, Instruction 2 →
   cost **14,700¥**, TN 7. Add it to the cart and pay at the store: the chip on the sheet is Level 5, Instruction 2, 14,700¥.

## 117. 🦾 Cyberware and bioware icons — the implant itself (TODO 185)

**Prerequisites:** `npm run packs:install` with Foundry **closed**, then start Foundry. A world with a character that
already carries cyberware and bioware from before this release (the 0.10.0 pictures migration reaches those).
Automated: `npx playwright test tests/e2e/item-icons.spec.mjs` (the implant tests; GM seat only).

- [x] **Cyberware** packs: Cybereyes and every *Eyes, …* option show the cyan **eye**; Cyberears the **ear**; a Radio or
      Commlink the **comms** box; a Datajack, Chipjack or Vehicle Control Rig the **datajack** socket; an Encephalon the
      **skull**; Wired Reflexes and Move-by-Wire the **spine**; Bone Lace and Dermal Plating the **torso**; an Obvious
      Cyberarm the **arm**, a Cyberleg or Cyberskates the **leg**; Hand Razors the red **cyber weapon** claws. · maintainer, 2026-12-04
- [x] **Bioware** packs (pink): Muscle Augmentation/Toner the **muscle** fibres; Synthacardium the **heart**; Tracheal
      Filter the **lungs**; Toxin Extractor the **liver**; Nephritic Screen the **kidney**; Adrenal Pump the **gland**;
      Cat's Eyes the **bio eye**; Orthoskin the **skin**; Cerebral Booster the **brain**; a Genetech treatment the **DNA** helix. · maintainer, 2026-12-04
- [x] An archetype from *Characters*: its implants show these icons on the sheet's Cyberware/Bioware lists. · maintainer, 2026-12-04
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* An **owned** implant still on the old cyberware/bioware texture switches after one reload; one whose picture you
      chose yourself does **not** change. `game.sr3e.SR3EMigrations.force()` a second time changes nothing.
  - Agent, 2026-12-04 (main 3f1f72b2): no owned cyberware/bioware/drug/spell/firearm in the test world is left on an old texture; the "picture you chose stays" half is not walked.

## 118. 🔫 Firearm silhouettes — carbine and very heavy pistol (TODO 181)

**Prerequisites:** none for the icons (JS/SVG hot-reload). Automated: `npx playwright test tests/e2e/item-icons.spec.mjs`.

- [x] The **Firearms** packs: every gun shows its class silhouette (pistols by size, SMG, assault rifle, sniper, shotgun,
      MGs, minigun, launchers) — not the painted firearms texture. · maintainer, 2026-12-04
- [x] The **medium/heavy MG** is the redrawn tripod gun with a finned barrel and a belt into a box. · maintainer, 2026-12-04
- [x] Make a world firearm, category **Carb** → it shows the short **carbine** with a wire stock; category **VHP** → the long
      **very heavy pistol**. Change the category back to AsRf/HPist → the picture follows (it is still stock).
  - ✗ Looks wrong (maintainer, 2026-12-04): the simple art style isn't distinctive — the carbine silhouette could be several things.
  - Redrawn (branch `claude/firearm-redraw`): the carbine is a short rifle — adjustable stock, top rail and red-dot, curved
    magazine, vented handguard, flash hider; the very heavy pistol is a big-bore **revolver** (fluted cylinder, ribbed barrel,
    wide muzzle). Re-walk this box. The light MG, laser rifle and sniper stock were redrawn too (TODO 354).
  - ✓ Accepted after the redraw (maintainer, 2026-12-04): good enough for 0.10.0; some art still looks odd, no concrete fix in mind. No pack weapon uses Carb or VHP — the four "Carbine"-named weapons are SptR/SMG by the book and keep their own icons.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* An owned carbine still on the assault-rifle picture switches after one reload; a picture you chose stays.
  - Agent, 2026-12-04 (main 3f1f72b2): no owned cyberware/bioware/drug/spell/firearm in the test world is left on an old texture; the "picture you chose stays" half is not walked.

## 119. 💊 Drug icons by kind (TODO 180)

**Prerequisites:** `npm run packs:install` with Foundry **closed**, then start Foundry; a character that carried a drug
from before this release. Automated: `npx playwright test tests/e2e/item-icons.spec.mjs`.

- [x] **Drugs** packs (acid green): Jazz and Kamikaze the **inhaler**; Long Haul the **syringe**; Cram the **pills**;
      Altyerre the **patch**; CS/Tear Gas and Neuro-stun the **gas canister**; Ebola Plus the **pathogen** vial; Arsenic,
      Cyanide and Fugu the **poison** vial. A drug taken several ways shows the first route its Vector names. · maintainer, 2026-12-04
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* An owned drug on the old drugs texture switches after one reload; one whose picture you chose stays.
  - Agent, 2026-12-04 (main 3f1f72b2): no owned cyberware/bioware/drug/spell/firearm in the test world is left on an old texture; the "picture you chose stays" half is not walked.

## 120. 🔮 Spell circles (TODO 186)

**Prerequisites:** `npm run packs:install` with Foundry **closed**, then start Foundry; a magician who learned spells before
this release. Automated: `npx playwright test tests/e2e/item-icons.spec.mjs`.

- [x] **Spells** packs: each spell is a circle coloured by category — Combat **red** (a bolt), Detection **cyan** (an eye),
      Health **green** (a cross), Illusion **purple** (a spiral), Manipulation **amber** with its sub-kind's glyph: Control
      (strings), Elemental (a flame — Fireball), Telekinetic (four arrows — Levitate), Transformation (a turn — Armor). · maintainer, 2026-12-04
- [x] A **Mana** spell (Manabolt) has the broken runic ring with eight dots; a **Physical** one (Powerbolt) the solid double ring. · maintainer, 2026-12-04
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* An owned spell on the old spells texture switches after one reload; one whose picture you chose stays.
  - Agent, 2026-12-04 (main 3f1f72b2): no owned cyberware/bioware/drug/spell/firearm in the test world is left on an old texture; the "picture you chose stays" half is not walked.

## 121. 🚁 Drone icons by movement, and the vehicle class-and-seats badge (TODO 183)

**Prerequisites:** `npm run packs:install` with Foundry **closed**, then start Foundry; a drone already in the world from
before this release. Ruled by the maintainer 2026-12-04: **drones** take the icon as their picture; **vehicles** keep
their model art. Automated: `npx playwright test tests/e2e/item-icons.spec.mjs`.

- [x] **Drones** packs (cyan): the Roto-Drone and Spotter show the **rotor** quad, the Liebre RPV the **fixed-wing**, a
      Microskimmer **hover**, Ares Sentinel **wheeled**, the IWS DLK **tracked**, the Arachnoid **walker**, the Butlerbot
      **anthroform**, the Sentry II **sentry**. Drag one to a scene: the **token** is still the top-down chassis art. · maintainer, 2026-12-04
- [x] Open a **vehicle** sheet (a car, a helicopter): the portrait is still the model art; under it a small orange class icon
      with one gold ● per seat (a number past 8). Change **Seating** → the pips follow; change the type → the icon follows. · maintainer, 2026-12-04
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* An owned drone on its old chassis picture switches after one reload; one whose picture you chose stays.
  - Not walked (agent, 2026-12-04): drone actors were not scanned.

## 122. 🔫 Weapon icons by mount (TODO 332 — 0.10.0; R3R pp.136-140)
**Prerequisites:** a **full Foundry restart** is not needed (no data-model change), but reload every client after the update. A vehicle with a **Small Turret**, a **Pintle Mount** and an **External Hardpoint** installed, an autocannon (vehicle weapon) and an LMG (firearm) on it.
- [x] Link the autocannon to the turret in the sheet's mount dropdown: its icon gains the dome badge and reads **cannon · turret** — in the vehicle sheet, the item sheet and the sidebar. *(Agent, 2026-12-05: the sheet dropdown set the link and the img became `vehicle-weapon-cannon--turret.svg`, which the item sheet shows. The vehicle sheet lists weapons without pictures, and an embedded item has no sidebar entry, so those two don't apply. Whether the badge looks right is the maintainer's call.)*
- [x] Link the LMG to the pintle: **light mg · pintle** with the post badge. Move it to the hardpoint: **· fixed**, the bracket badge.
- [x] Unlink it (blank in the dropdown): back to the plain icon. Link it again, then **delete the Pintle Mount**: the LMG goes back to plain.
- [x] A weapon whose picture you chose yourself never changes when linked or unlinked.
- [x] *(live 2026-12-28, `tests/e2e/mount-badge-player.spec.mjs`)* As a **player** owning the vehicle, link a weapon: the badge appears (the GM's client makes the change).
- [x] In a world stamped 0.9.x with a weapon already linked, the first GM load after the update badges it (the 0.10.0 migration). *(Agent: a linked cannon set back to the plain icon was badged by `SR3EMigrations.force()`; a chosen picture stayed.)*

## 123. 🚚 Vehicle top views are to scale (TODO 356)
**Prerequisites:** reload the client (pictures only; no restart). A scene with a **1 m grid**.
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* Drag an **Ares Roadmaster** from the pack onto the scene: the token is 2.5 × 7 squares and the truck fills it within about
      half a square at each end.
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* Place a car, a helicopter, a jet and a submarine (e.g. **Eurocar Westwind 2000**, **Hughes Airstar**, **Aztech Halcon**,
      **USS New Hampshire**): each fills its token, faces the same way, and has a clean transparent edge.
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* Place a **Toyota Elite**, a **Chrysler-Nissan Cirrus** and an **S Snowglide** (the three re-cropped): each picture reaches
      both ends of its token. Rotate one: it turns about its middle.

## 124. 🔶 Ammunition tips by type (TODO 331, 359)
**Prerequisites:** reload the client (pictures only; no restart, no `packs:install` — the file names are unchanged; Ctrl+F5 if the old picture is cached).
- [x] *(looked at 2026-12-28, all 49 ammunition pictures the packs use)* Open a Gel clip, an APDS clip and loose Explosive rounds from the ammunition packs: only the bullet tip is blue, white or red;
      cases stay orange and the magazine stays grey.
- [ ] *(partly: looked at 2026-12-28 at 28 px; AV, APDS, EX, Explosive, Flechette, Gel and Tracer are told apart; **Hollow Point is nearly the plain orange**; no pack entry uses the Shot picture)* At list size the types are still told apart, including **Shot** (brown on orange).
- [x] *(done 2026-12-28: the picture matches, nothing to update)* `npx playwright test item-icons`: look at the new `weapon-and-ammo-icons` picture, then re-run with `--update-snapshots`.

## 125. 🎯 Take Aim across phases, and throwing knives in batches (TODO 341, 342 — SR3 p.107)
**Prerequisites:** **full Foundry restart** (two new data fields). A character with Pistols 6, a ready pistol, a stack of 10
Throwing Knives, Quickness 6, in a started combat.
- [x] *(live 2026-12-23, `tests/e2e/aim-knives-pain.spec.mjs`: the sheet and the ledger; the tracker's pips not looked at)* In your phase, click 🎯 on the pistol twice: the row reads −2, the tracker shows two Simple Actions.
- [x] *(live 2026-12-23, `tests/e2e/aim-knives-pain.spec.mjs`)* Advance to your next phase, click 🎯: −3. A fourth click warns (cap 3) and charges nothing.
- [x] *(live 2026-12-23, `tests/e2e/aim-knives-pain.spec.mjs`)* Fire: the dialog's Take Aim box reads 3 and the TN is 3 lower. Add 1 Combat Pool: the TN goes back up; tick
      **keep it anyway**: it drops again. After the shot the row shows no aim.
- [x] *(live 2026-12-23, `tests/e2e/aim-knives-pain.spec.mjs`: the pool dice spent from code, not a dodge window; the player's warning only)* Aim in your phase, then in someone else's phase dodge with Combat Pool: a warning says the aim is lost (player
      and GM). Repeat dodging with no pool dice: the aim stays.
- [x] *(live 2026-12-25, `tests/e2e/shotgun-and-undo.spec.mjs`, the reload and its ↺; the skill charge from code and the put-away 2026-12-23, `aim-knives-pain`)* Aim, then roll a skill in your phase (and separately: reload, put a weapon away): the aim is gone. The GM's ↺ of
      that action offers to put it back.
- [x] *(live 2026-12-23, `tests/e2e/aim-knives-pain.spec.mjs`)* Aim and fire in one phase, typing 2 into the box without using 🎯: two Take Aim actions and Fire are charged.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* A **full-auto** shot and a **grenade** throw both show the Take Aim box; a **melee** attack does not.
- [x] *(live 2026-12-23, `tests/e2e/aim-knives-pain.spec.mjs`: each throw's knife spent from code)* ✋ the knives: 3 in hand. Shift-click ✋: 6. Throw until 0: the stack reads put away, and the next throw offers Ready.

## 126. 📎 Spare clips belong to one weapon (TODO 203 — SR3 p.281)

Ammunition tracking on; one character with two different heavy pistols of the same magazine size.

1. 🛒 Buy ammo from pistol A and take a clip. Its sheet reads *Clip for: A*. ↻ on pistol B does not offer it, and
   with nothing else in stock says whose it is.
2. Add a clip from the compendium (blank *Clip for*). ↻ on B offers it, loads it and says it is now B's. A no longer does.
3. Loose rounds of the class load into both.
4. Rename pistol B: its clips follow. Clear *Clip for* on a clip: both guns take it again.

## 127. 🚀 Rockets and missiles (TODO 233 — SR3 p.120, p.149, p.281). Needs `npm run packs:build` and a restart

A scene with a shooter, an NPC, a vehicle and a wall; an IWS Multi-Launcher; six projectiles from the SR3 ammunition pack.

1. 🛒 Buy ammo on the launcher lists only the six. ↻ loads one (a Complex Action per 2).
2. HE rocket: the dialog says *Projectile: Rocket / Missile*, TN 4/5/6/9 by range, warns under 20 m. Scatter on the
   card is 2D6 less 1 per success. The vehicle's soak is half Power, Serious; the NPC's is full.
3. AV missile with the vehicle inside the template: +4 dice (untick to drop them), picking the vehicle sets the TN to
   its Signature (+2 city). Scatter also loses 4. The vehicle's soak keeps 16D with armour halved.
4. AP: the NPC's soak card applies the flechette rules.
5. AV with no successes: the card says it does not explode on a miss.
6. A target behind the wall, 🧱 the wall fell: AV takes half the rating off, AP double.

## 128. 🔧 Barrel repair reference and smart gear that reaches the shooter (TODO 278, 18)
**Prerequisites:** reload the client (no restart). A character with a smartgun pistol.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* A gun marked for repair (fail a gas-vent removal): **✔ Repaired** pre-fills 50% of the gun's cost and shows a muted line
      "For reference: a Barrel Extension is 15 DP — 120¥ customised (CC p.74, p.80)". The card says "50% of the gun".
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* Put **Smart Goggles** in Storage and fire the smartgun: the GM window does NOT pre-tick smart goggles. Take them out: it does.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* Install a **Smartlink** into a cyberarm (drop it on the arm's row) and fire: the smartlink row is pre-ticked.

## 129. 🩹 Pain Resistance against pain — TODO 226 (branch `claude/todo-226-pain-resistance-4ed07d`) — needs a live pass
- [x] *(live 2026-12-23, `tests/e2e/aim-knives-pain.spec.mjs`: unwounded; only a character whose Magic type is Adept gets the box)* Give an actor Pain Resistance 3 (adept power). Roll **Body** from the sheet: the Roll Options dialog shows an unticked **Resisting pain: −3 TN (Pain Resistance, SR3 p.170)** box; TN is the usual 4 (+ wound) until ticked.
- [x] *(live 2026-12-23, `tests/e2e/aim-knives-pain.spec.mjs`)* Tick it: TN drops by 3, never below 2; untick: TN returns exactly (a hand-typed TN is kept). Roll with it ticked: the card label reads "resisting pain (Pain Resistance −3 TN)".
- [x] *(live 2026-12-23, `tests/e2e/aim-knives-pain.spec.mjs`)* Switch the attribute to Quickness: the box greys out, unticks and gives the TN back. Willpower enables it again.
- [x] *(live 2026-12-28, `tests/e2e/looks-and-lists.spec.mjs`)* An actor with no Pain Resistance shows no such row. The wound modifier is unchanged either way.

## 130. 📖 Skill descriptions — TODO 377 — needs a live pass

1. Restart Foundry (or reload after `npm run packs:install`). Open **Skills** → *Pistols*: the sheet's **Notes** holds a line ending *(SR3 p.86)*. Open a language and an interest: each has its category line.
2. Add a skill from a character's sheet: the new item carries the same text.
3. Migration (once the release stamps 0.10.0, or `game.sr3e.SR3EMigrations.force()`): an existing character's blank skills gain the text; a skill whose Notes you had typed in is unchanged.

## 131. 🛻 Off-road Handling and Speed (TODO 227 — SR3 p.130-131; needs a FULL Foundry restart: new vehicle fields)
Use a car with Handling 3, Off-road Handling 5, Speed 100, a driver with the Car skill.
- [x] *(live 2026-12-23, `tests/e2e/off-road.spec.mjs`)* Stats tab: an **Off-road Handling** box, an **Off-road** tickbox and a Speed select (Auto (half) / Full / Half). A helicopter or boat shows none of them.
- [x] *(live 2026-12-23, `tests/e2e/off-road.spec.mjs`)* **Driving Test** (also the Fix: before it, Handling read 0): Base TN 3. Pick Off-road → Base TN and the Handling line read 5. Roll; reopen → still Off-road (saved on the vehicle).
- [x] *(live 2026-12-23, `tests/e2e/off-road.spec.mjs`)* Choose Tight terrain with On road → "is this off-road?" shows; nothing is ticked.
- [x] *(live 2026-12-23, `tests/e2e/off-road.spec.mjs`; the flip in the Ramming and Braking Tests, the saved road surface in the Crash Test)* **Crash Test** and **Collision → Ramming / Braking**: same Road surface choice; at 90 m/turn, off-road flips "exceeds its Speed Rating (50)" to Yes; ticking "keeps full Speed" flips it back to No (100).
- [x] *(live 2026-12-23, `tests/e2e/off-road.spec.mjs`; the Handling moving by its level not checked)* Drop **Off-Road Suspension** on the car: "keeps full Speed" starts ticked, Auto reads (full); off-road Handling moves by its level.
- [x] *(live 2026-12-23, `tests/e2e/off-road.spec.mjs`)* **Chase Scene**: each ground vehicle has an Off-road tickbox; ticking it changes the actions' Handling and Max Speed, not the typed current speed. Restricted terrain shows the hint.
- [x] *(live 2026-12-23, `tests/e2e/off-road.spec.mjs`)* As a player who owns the driver but not the vehicle, tick it in the Chase Scene: it saves (through the GM).

## 132. ✦ Initiation, geasa and metamagic (TODO 228 — MitS pp.30-34, 57-79; Magic tab → Initiation · Geasa · Metamagic)
- [x] *(live 2026-12-23, `tests/e2e/initiation.spec.mjs`)* On a full magician with Good Karma 40 and Magic 5: **✦ Initiate to grade 1…** shows 18 alone, and the live line follows the ordeal and group choices (15, 12, 9). Confirm "learn technique → Centering": Good Karma 22, grade 1, Magic 6, Centering listed, a ledger line, and a chat card.
- [x] *(live 2026-12-23, `tests/e2e/initiation.spec.mjs`)* The ledger's ↺ on that line restores Karma, grade, Magic and clears the technique.
- [x] *(live 2026-12-23, `tests/e2e/initiation.spec.mjs`)* With Karma short, the dialog warns in red but still lets you confirm.
- [x] *(live 2026-12-23, `tests/e2e/initiation.spec.mjs`)* On an **adept** the technique list offers only Centering, Divining, Masking; the Power Point total rises by one with Magic.
- [x] *(live 2026-12-23, `tests/e2e/initiation.spec.mjs`)* **⬇ Lose a Magic point…** with "Take a geas" ticked (Gesture): Magic base 6 → 5, a geas row appears and the derived Magic still reads 6. Tick **broken**: Magic reads 5 and the red banner shows +1 TN.
- [x] *(live 2026-12-23, `tests/e2e/initiation.spec.mjs`, a cast; Astral Combat and Assensing not checked)* Roll Sorcery or cast a spell with a geas broken: the roll's breakdown names "Broken geas +1" and the TN is one higher. An Astral Combat or Assensing roll is unchanged.
- [x] *(live 2026-12-23, `tests/e2e/initiation.spec.mjs`)* With two geasa broken: −2 Magic, +2 TN. Untick: back to normal.
- [x] *(live 2026-12-23, `tests/e2e/initiation.spec.mjs`)* Initiate with the **Geas** ordeal: a geas that shows "(ordeal — can never be removed)". With **Asceticism**, the chosen Physical Attribute drops by one.
- [x] *(live 2026-12-23, `tests/e2e/initiation.spec.mjs`)* Option **Shed a geas**: the geas disappears, the base rises by one, derived Magic does not change.

## 133. 📖 Learning spells, Spell Points, permanent spells (TODO 229 — needs a FULL Foundry restart: `spellPointsBought` is new)

1. Open a Full Magician's Magic tab: header shows **Spell Points: spent / 25** with a *bought* box; an aspected type shows /35, an Adept none.
2. Type 3 in *bought*: total becomes 28; 16 on an aspected magician warns about the cap of 50. Learn a spell at Force 7: a Force 6 warning shows.
3. Spend Karma → learn a spell: choose *A formula*, Drain M, Force 4 — leave Sorcery successes blank: learns as before (direct path).
4. Learn again with *Sorcery Test successes* 2 at Force 4: card says 2 days, 400¥ (formula M), Karma charged. With 0: card says 4 days wasted, no Karma.
5. *🎲 Roll Sorcery Test*: rolls at TN 2 × Force plus injury/sustaining modifiers; nothing is charged until the result card's button.
6. Cast a Permanent spell (duration P) with successes: the cast card shows the base time for its Drain Level and the time with all successes set aside.
7. Heal/Treat in Healing still shows the same base turns.

## 134. 🔎 Detection spells (TODO 230 — SR3 pp.182, 191-192; two clients: a player mage and the GM; reload both)
Player mage (Magic 6) with *Detect Life* [F4], one ally token and one enemy token within 24 m, one token 40 m off, one hidden token nearby.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`)* Cast: the Force dialog shows **The GM rolls secretly**, ticked, and "Force × Magic 6 metres". Then **Who gets the sense?** with the caster first.
- [x] *(the hidden token's mark and row live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`; the token beyond range not checked; the rest 2026-12-28, `tests/e2e/magic-last-steps.spec.mjs`)* The GM's window lists every other token with its distance: in range ticked, the 40 m one unticked with ⚠, the hidden one marked (hidden) and "out of sight". The player sees no list.
- [x] *(no Pool spent and no Drain, live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`; the message to the player not checked; the rest 2026-12-28, `tests/e2e/magic-last-steps.spec.mjs`)* GM **Cancel the cast**: the player is told, and no Spell Pool was spent.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`)* Cast again and **Roll secretly**: the GM gets a whispered card (dice, TN, per target hits / resistance / net and the table row). The player sees only the range card with **Resist Drain** and **🔒 Sustain** — no dice, no target names.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* GM **📣 Reveal…**: the box holds the table line, can be edited; Post shows only those words to everyone; the button is then spent. Cancel leaves it usable. A player cannot press it.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Untick the secret box and cast: the caster ticks visible tokens only; the dice card shows the range; **Resist Spell** on the enemy ends in a 🔎 table line — **no Assign Damage button**. A willing ally gets the table line without resisting.
- [x] *(live 2026-12-28, `tests/e2e/magic-last-steps.spec.mjs`)* *Clairvoyance*, secret, nothing ticked: one line vs TN 6. *Combat Sense* casts as before (no checkbox).



## 135. 🔮 Several spells in one action, Spell Defense subjects (TODO 370 — SR3 pp.181, 183; needs a FULL Foundry restart: `spellDefenseSubjects` is new)

1. Sorcerer, Magic tab → **🔮 Cast several**: pick two spells (repeat one is allowed) and split the Sorcery dice. The dialog shows the dice used, `Drain TN +2`, and ⚠ when over the dice or over Sorcery-rating spells.
2. Both cast in turn, each with its own targets and Spell Pool; each card says "Several spells: Drain TN +2" and Resist Drain shows "incl. several spells +2". One Complex Action on the ledger.
3. Start combat, roll initiative: each mage's Spell Defense prompt lists scene tokens, yourself ticked, with a subject counter (⚠ over Sorcery rating) and ⚠ on anyone over Magic × 100 m or on another plane.
4. An enemy casts at a protected ally: the mage's block button has no warning. At someone unprotected: the button is there with "⚠ not protecting any target".
5. Area spell catching a protected and an unprotected token: after the block, only the protected one's successes drop (the Resist buttons and card list show it).
6. Magic tab → **🛡 Spell Defense** again in the same turn: dice boxes are disabled, subjects can be changed, the card says who is protected.

## 136. 🌌 Astral projection and spirit domains (TODO 371 — SR3 pp.172-174, 184, 186; needs a FULL Foundry restart: data model changed)

- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`: the Complex Action read from the ledger, not the pips)* A Full Magician in combat presses **Astral Plane**: a card (Exclusive Complex Action, 1 Essence an hour, both movement rates) and the tracker pips fill. Pressing it again posts the return card.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`)* While projecting: **+1 h / −1 h** move "Body Essence x / y" and post a card; at 0 the card says the body dies. The Essence attribute and Magic do not change. Returning clears the hours.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`: saved to the actor; not reloaded)* A Shamanic character has **Current domain** on the Magic tab and it survives a reload. With Forest set, the summon dialog preselects the Forest Spirit; choosing a Hearth Spirit, a second Forest Spirit, or summoning while projecting warns and still lets you roll.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`: refused to Player3)* With a Forest Spirit holding services, change the domain: a card lists it. Player2 (not the owner) cannot press **Cancel remaining services**; the owner can, the spirit goes to 0 services and stays.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`: opened from code, not from the sidebar button)* GM → Rollable Tables → **🌅 Sunrise / Sunset**: lists nature spirits only (no elemental), all ticked; untick one, confirm — the others' actors, tokens and combatants are gone and one card is posted.

## 137. 🔮 Magical groups and strictures (TODO 378 — MitS pp.62-65; needs a FULL Foundry restart: new actor fields)
1. As GM: Rollable Tables → **🔮 Magical Groups**. New group "Order", strictures Sacrifice, Geasa, Oath; 7 other members; dues 500¥; link ticked. A player sees no button.
2. **Join…** an Awakened PC with Karma 10, nuyen 2000: the line reads Magic/best Magical Skill dice vs TN 7 (grade 0). 🎲 rolls a card; **Admit** takes 3 Karma and 500¥ (ledger ↺ undoes it). **Refused** on another PC: the next Join shows TN halved (4) and a second refusal warns they can't be admitted.
3. Their Magic tab lists **Order** with strictures. *+ Broken stricture…* records Deed; ✕ removes it.
4. **✦ Initiate**: "In Order (× 2)" costs 12 at grade 1 and preselects the Oath ordeal (9). With one broken stricture: 🎲 rolls Magic vs TN 2. *Failed* → nothing spent; *Passed* → tally wiped, record shows the group.
5. **Lose a Magic point** without ticking the geas: the *Record a broken Geasa stricture* tick appears; confirming adds it.
6. **Award Karma** 5 on a member: *Sacrifice −1* pre-ticked → +4; unticked → +5 and a Sacrifice breach on their tab. **Session Rewards** shows the same tick under their name.
7. **Found / link test…** on a new unlinked group with two member PCs: TN 12 − strictures; 3 founding Karma ticked; bought dice cost 3 each; *No link* still charges, *Link established* lets them pick the group when initiating.
8. **expel** a sworn member: a card offers 🎲 Magic loss check (their player only); on a loss the Lose-a-point dialog opens. Change a linked group's strictures in Edit: a prompt offers to break the link.

## 138. 🏃 Movement, grenade timing and the rigger's dodge (TODO 373 — needs a FULL Foundry restart: new actor and item fields)

Start a combat with a character, a wounded NPC, a vehicle with a VCR rigger (control mode VCR) and a grenade thrower.

- [x] *(live 2026-12-23, `tests/e2e/gm-window-declared.spec.mjs`)* Sheet: walk and run rates show by the Initiative block (a dwarf runs ×2). Declare **Running** on one and **Stationary** on another, then attack: the GM window has those rows ticked and marked "declared". The next Combat Turn clears the declaration.
- [x] *(live 2026-12-23, `tests/e2e/grenades-prone.spec.mjs`: the sheet button; the token HUD's not pressed)* **Go prone / Stand up** (sheet and token HUD): spends a Simple Action. A wounded character standing up rolls Willpower (2); a success offers the button that clears Prone.
- [x] *(live 2026-12-23, `tests/e2e/gm-window-declared.spec.mjs`: a rifle shot and Stealth; Driving not checked)* Astral mode **Dual**: spends a Simple Action, and a firearm, Driving or Stealth test shows +2. Tick **Dual-natured by nature**: no +2. Spellcasting never takes it.
- [x] *(live 2026-12-23, `tests/e2e/gm-window-declared.spec.mjs`)* Laser sight at over 50 m, or in Heavy Smoke: the −1 stays ticked and a warning line shows.
- [x] *(live 2026-12-23, `tests/e2e/grenades-prone.spec.mjs`: aimed and thrown by a player)* Throw a grenade: the card says when it goes off and no soak cards appear until the GM presses **💥 Detonate**. Tick **explodes on impact**: it resolves at once. A player sees the button disabled.
- [x] *(live 2026-12-23, `tests/e2e/grenades-prone.spec.mjs`: launched from code; the tick on the launcher's own sheet not used)* Launch a mini-grenade at under 5 m: the card says it did not arm, with a GM override. Tick **safety disabled** on the launcher: it arms.
- [x] *(live 2026-12-23, `tests/e2e/grenades-prone.spec.mjs`)* System settings → optional grenade damage rule on: the detonation rolls half the Power (rounded up) against TN 4 to stage.
- [x] *(live 2026-12-23, `tests/e2e/grenades-prone.spec.mjs`: the shot rolled from code; their player owns the car, else the GM rolls its resistance)* Shoot the rigger's vehicle: the rigger (not the GM's vehicle) is offered a dodge at the Handling, with Control Pool capped at the driving skill. Fail it: the soak card takes the carried hits and offers the rest of the Control Pool. The pool shows as spent on the rigger and refreshes next turn.
- [x] *(live 2026-12-28, `tests/e2e/throws-rigs-roads.spec.mjs`: the ram's soak rolled from code)* Gunnery, a Driving Test with the VCR, a chase Driver Points roll and a ram soak each spend the same pool.

## 139. ⚖ The street — fines, ID, permits, fencing, scanners, removal, grades (TODO 374 — SR3 pp.237-239, 273-274, M&M pp.45, 147; needs a FULL Foundry restart: `sin` and `permits` are new actor fields; two clients)
1. **Officer check** (GM, sheet → **⚖ Street**, a PC with a pistol): TN 6 for 6P-E; area +3 → 9, −3 → 3. Offence *Use* shows 10,000¥ / 1 yr. Tick *concealed*: Perception rolls first, and no success ends it. The verdict is whispered to the GM; no nuyen moves. A player's menu has no officer button.
2. **SIN** on the Bio tab keeps its value after closing the sheet.
3. **Verify ID** with a Forged Credstick [4] (buy one: half is paid up front) vs system 4: two rolls, then accepted / rejected / interrogate.
4. **Permit** for a pistol: SINless warns; with a forged ID a Rating 6 check comes first. Success: card with time and 5% (or 10%) fee. Press 💳: nuyen drops once, the permit is listed on the Gear tab, the button is spent on both clients. A player who doesn't own the character can't press it.
5. **🛒 Buy gear** the permitted pistol through a contact: the −2 tick shows and the preview TN drops by 2; untick restores it.
6. ⏱ *In session*: the permit card says 📝 Apply; it appears in 📦 Orders; **Deliver** charges and records it, and creates no item.
7. **Fence loot**: tick two items, hot loot (+3) → TN 7. 🤝 split some successes to time; 💰 Sell removes the items and pays once; 🎲 Owners' checks is GM only.
8. **🔧 Remove** a cyberware: success → it becomes *Salvaged: …* in the stash with Stress, the Essence hole grows, Essence is not refunded. Failure → it stays, a Stress card offers the test.
9. **👁 Concealment → 📡 Scan**: MAD lists weapons vs Concealability; cyberscanner lists implants (alpha TN 6); the card is GM only.
10. An implant set to **Beta**: a warning on the dropdown and on the item sheet. A Standard option in an Alpha cybereye warns; a Standard device in an Alpha cyberarm does not. Loose smartlink parts of two grades show ⚠ above the Cyberware list.

## 140. ✦ Metamagic in play (TODO 379 — MitS pp.70-79; needs a FULL Foundry restart: new actor fields)
Two clients (a player mage and the GM). Give the mage grade 3 and the techniques by initiating (Magic tab), with Centering 4 and a creative skill.
1. Magic tab: *What the techniques do* lists a note per technique; 🧹 Cleanse and 🔮 Divine appear only when known.
2. **Centering**: cast a damaging spell → the dialog offers success / Drain / penalties. Success: the Centering card comes first, the cast card counts +1 per 2 (none if the cast rolled none). Penalties: wound the mage, center, TN drops but never below the base. Drain: the Drain card shows the Centering line and adds its bonus. Summoning offers the same.
3. An adept with centering: Athletics and Stealth offer it; a Pistols roll only after learning *Ranged Combat* at a later grade.
4. **Shielding**: at initiative, declare 4 shielding dice on two subjects. A spell at one of them has +3 TN (grade 3) and its Resist card shows *+ 4 shielding*. Two shielders add their TN each.
5. **Reflecting**: declare reflecting dice; at the Spell Defense card roll 🪞 Reflect. Beat the caster's successes → *throw it back* → the rebound posts with no Drain button.
6. **Quickening**: sustain a spell → ✦ Quicken → roll → *Held it: pay* → Karma comes off, the row shows ✦ and no TN, the Drain button works. Force 4 refuses more than 8 Karma.
7. **Invoking**: a successful summoning shows *Invoke the great form* (TN Force × 2 − grade) → second Drain button.
8. **Masking**: 👁 See through masking between two actors, with and without deliberate masking.
9. **Cleansing** count 3: TN 6, then a 3D Drain button. **Divining**: the result is whispered to the GM.

## 141. ⛓ Adept geasa on powers, magician adepts (TODO 380 — MitS pp.24, 33, 60; SR3 p.168; needs a FULL Foundry restart: `powerGeasa`, `geasId`, `powerPointsForgone` are new)
- [x] *(live 2026-12-23, `tests/e2e/adept-geasa.spec.mjs`)* On an adept, every power row has ⛓. On a levelled power costing 1.5 in all, pick "New voluntary: Time", note "night only": the Total reads 1.25, the Power Points line follows, and the Magic tab's geas block lists it with the power's name.
- [x] *(live 2026-12-23, `tests/e2e/adept-geasa.spec.mjs`; five powers under it, attribute, Reaction and Mystic Armor read; not the initiative dice)* Put a second power under the same geas from its ⛓: one row in the block, both names. Tick **broken**: both rows read "broken — off", their bonuses leave the sheet (attribute, initiative dice, armour), other powers keep theirs, and no roll gains a TN. Untick: all back.
- [x] *(live 2026-12-28, `tests/e2e/fight-and-care-odds.spec.mjs`)* A broken geas on Attribute Boost: ⚡ warns and rolls nothing; a running boost stops applying. On Quick Strike: ⚡ leaves the tracker row. On Astral Perception (two clients): the 👁 column drops the astral entries for the player.
- [x] *(live 2026-12-23, `tests/e2e/adept-geasa.spec.mjs`)* **⬇ Lose a Magic point…** on an adept asks which powers to geas (the chosen Power Points are summed; not 1 is noted), not a magician geas. Magic base drops 1, derived Magic holds while the geas is kept and drops when it is ticked broken; the Power Point total does not change on breaking.
- [x] *(live 2026-12-23, `tests/e2e/adept-geasa.spec.mjs`)* Untick "Geas powers": the chat card says 1 Power Point of powers is given up, and nothing is removed for you.
- [x] *(live 2026-12-23, `tests/e2e/adept-geasa.spec.mjs`)* Initiate an adept with the **Geas** ordeal: a geas "(ordeal — can never be removed)" with no power yet; ⛓ puts the new power under it at full cost. ✕ on it asks first.
- [x] *(live 2026-12-23, `tests/e2e/adept-geasa.spec.mjs`)* Option **Shed a geas** on an adept lists only lost-point geasa; after it, the power costs the same and works, Magic base +1. The ledger's ↺ brings the geas back on the power.
- [x] *(live 2026-12-23, `tests/e2e/adept-geasa.spec.mjs`; after a fix: Magic never rose past 6)* Magician adept (an adept with **Magical Power**): initiation offers "Gain an extra Power Point" and every technique; learning one raises Magic but not the Power Point total ("(1 traded)"), the Power Point option raises both.
- [x] *(live 2026-12-23, `tests/e2e/adept-geasa.spec.mjs`)* Spend Karma on a magician adept: the Power Point row names MitS p.24 and asks before buying. A plain adept sees no warning.

## 142. 🎯 A cast at two unlinked copies of one NPC counts each against its own TN (TODO 395 — SR3 p.182; MitS p.79; reload both clients)
Setup: a scene with a mage and **two unlinked tokens of one NPC** (same sidebar actor; name the tokens "Goon A" and "Goon B" so the cards can be told apart), Willpower 3. A second magician initiate who knows Shielding, grade 2 or more.
- [x] *(live 2026-12-24, `tests/e2e/goon-cast.spec.mjs`, after a fix: the +2 was doubled for a sidebar NPC)* The initiate declares 2 shielding dice on **Goon A only**. Cast an area combat spell (Stunball, Force 3) over both goons: each target has its own TN, A at +2 and B at the plain one.
- [x] *(live 2026-12-24, `tests/e2e/goon-cast.spec.mjs`)* When the hit counts differ, the 🎯 line shows each goon with its own hits and TN (not the raw roll for both), and no goon is given a Resist button on dice that did not reach its TN.
- [x] *(live 2026-12-24, `tests/e2e/goon-cast.spec.mjs`)* Cast a Detection spell that asks for a row per target, with both goons ticked and *The GM rolls secretly* off: the TN window has one row per goon, and changing Goon B's row does not change Goon A's TN.
- [x] *(live 2026-12-24, `tests/e2e/goon-cast.spec.mjs`)* Declare 1 Spell Defense die on Goon B: only B's successes drop on the Resist card.

## 143. ⚔⚔ Two weapons, the Cannon Companion rules (TODO 375 — CC pp.94-96; needs a FULL Foundry restart and `npm run packs:install`: `ambidexterity` is a new actor field, four Off-Hand skills are new pack entries; turn the `cc` source book ON)
- [x] *(live 2026-12-23, `tests/e2e/melee-options.spec.mjs`; the points are shown, not typed: they come from the Edge since TODO 434)* Weapons tab, hands line: with `cc` on there is an **Ambidexterity** box (GM only, 0-8); with `cc` off it is gone, and none of the steps below applies (two guns behave as §40).
- [x] *(live 2026-12-23, `tests/e2e/two-guns.spec.mjs`; the points are the Ambidexterity Edge's since TODO 432)* Two ready pistols, **Fire both**, Ambidexterity 0 → the GM window shows "Using a second firearm +2" on each. At 2: +1 on the first gun, +2 on the second; at 4: +1 and +1; at 6: 0 and +1; at 8: 0 and 0 (the note says Ambidexterity applied).
- [x] *(live 2026-12-23, `tests/e2e/two-guns.spec.mjs`)* Two full-auto guns (SMGs): choose FA on one → the other's list shows only FA and a rounds box; Confirm → one **Complex** action in the ledger, two attack tests, each with the other's recoil added. Choose SA → the other offers SA/BF only.
- [x] *(live 2026-12-23, `tests/e2e/two-guns.spec.mjs`: cybereyes with Vision Magnification 1; not a scope on the gun)* A gun with an imaging scope (or a shooter with Vision Magnification) at Long range, **Fire both** → the range box stays at Long with "🔭 … no magnification with a gun in each hand"; untick Fire both → it shifts as before.
- [x] *(live 2026-12-23, `tests/e2e/melee-options.spec.mjs`: the skill made on the actor, not dragged from the compendium)* Drag **Off-Hand Edged Weapons** from the Skills compendium (rating 4). Ready a katana and a knife, attack with the katana → the called-shot dialog offers **Two weapons** (Knife; a pole arm or fists are not listed). Choose it → the card reads "Katana + Knife", skill dice +2, "half the Off-Hand skill", Pool max = the Edged Weapons rating, damage and Reach the katana's.
- [x] *(live 2026-12-23, `tests/e2e/melee-options.spec.mjs`; typing dice back to 0 not checked)* Without the Off-Hand skill: dice + half Quickness, +4 on the attack TN, Pool max 0, typed pool dice are refused back to 0 with a note. With Ambidexterity 6: half the knife's ordinary skill, no +4.
- [x] *(live 2026-12-23, `tests/e2e/melee-options.spec.mjs`)* Two spurs: the dialog shows the matched-blade box; picking a second weapon unticks and greys it, "— one weapon —" ticks it again.
- [x] *(live 2026-12-23, `tests/e2e/melee-options.spec.mjs`)* The defender holding two blades gets no off-hand dice.

## 144. 🎲 Initiation tests — ordeals and learning (TODO 381 — MitS pp.58-61, 69-70; needs a FULL Foundry restart: `metamagicAttempts` is new)

One Awakened PC (a mage with Karma Pool, a Street lifestyle on 💴 Upkeep, some nuyen), played from the player's client.

- [x] *(live 2026-12-25, `tests/e2e/initiation-tests.spec.mjs`)* Magic tab → **🎲 Initiation tests…**: picking each test shows only its own rows; the info lines give the dice and TN. With the Street lifestyle the **Squatter or Street** box is ticked and the meditation TNs are Attribute + 2; ticking the wilderness box takes the 2 off.
- [x] *(live 2026-12-25, `tests/e2e/initiation-tests.spec.mjs`)* **Meditation**: three rolls one after another; a TN 7+ roll with a 6 shows **💥** and the next test waits for the click. The card gives each test's days and the total, or says the cycle starts over.
- [x] *(live 2026-12-25, `tests/e2e/initiation-tests.spec.mjs`; not a roll with no successes)* **Quest preparation**: card says 10 ÷ successes days (rounded up), or that the book gives no time.
- [x] *(live 2026-12-25, `tests/e2e/initiation-tests.spec.mjs`; with none)* **Signature** with 1 success: card offers **Record the failed attempt** → the Magic tab shows the +1. The button is dead afterwards on every client, and after F5.
- [x] *(live 2026-12-25, `tests/e2e/initiation-tests.spec.mjs`)* **Learn** (initiate teacher grade 3, not my group), success: **Record the technique** adds it to Metamagic; **Pay** takes 3 × 1,000¥ × days, with a ledger line whose ↺ returns it.
- [x] *(live 2026-12-25, `tests/e2e/initiation-tests.spec.mjs`; the warning read, not rolled again)* **Learn**, failure: **Record the failure**; reopening the window on the same technique warns (new grade first) but still rolls.
- [x] *(live 2026-12-25, `tests/e2e/initiation-tests.spec.mjs`)* **Free spirit** teacher: rating reads Spirit Energy, the Karma price prefills (double for Invoking) and **Pay … Karma** takes Good Karma.
- [x] *(live 2026-12-25, `tests/e2e/initiation-tests.spec.mjs`)* **🍀 dice**: 2 extra dice charge 3 Karma Pool and are added to the roll.
- [x] *(live 2026-12-25, `tests/e2e/initiation-tests.spec.mjs`)* **✦ Initiate** → Learn a technique → *Not yet*: grade and Magic rise, no technique is added.
- [x] *(live 2026-12-25, `tests/e2e/initiation-tests.spec.mjs`)* A second player (not the owner) sees the card's buttons disabled.

## 145. 📖 Learning hand-off, Spell Points foci and spirits, permanent set-aside (TODO 382 — SR3 pp.54-60, 97, 178, 180; needs a FULL Foundry restart: `startingSpirits` is new; player + GM)
- [x] *(live 2026-12-28, `tests/e2e/spell-points.spec.mjs`)* Full Magician with Sorcery and **Magic Background**: Spend Karma → learn a spell. The dialog shows the Magic Background tick, the formula availability, and an amber line when no Hermetic Library (Sorcery) / Shaman Lodge of rating ≥ Force is on the sheet (green-grey when there is one).
- [x] *(live 2026-12-28, `tests/e2e/spell-points.spec.mjs`)* *🎲 Roll Sorcery Test*: Sorcery rolls, then Magic Background (only if Sorcery scored), then a card: successes (with the Background share), days, nuyen "not deducted", and **📖 Learn … — charge N Karma**. Nothing is charged before it. With a TN of 7+ the 💥 waves still end in the card.
- [x] *(live 2026-12-28, `tests/e2e/spell-points.spec.mjs`)* Press it: Karma and Force change, the ledger line and GM ↺ work, nuyen is unchanged. With too little Karma it warns and the button stays usable. Another player cannot press it.
- [x] *(live 2026-12-28, `tests/e2e/spell-points.spec.mjs`)* No successes: the card says days wasted (teacher still paid), no button.
- [x] *(live 2026-12-28, `tests/e2e/spell-points.spec.mjs`)* Magic tab: Spell Points shows spells · foci · spirits. A bonded focus counts its bonding Karma; unticking it removes it. **+ Starting spirit** Force 4, 4 services = 12; the rows survive closing the sheet; 7 services, Force 7 or a 7th spirit warn. A Conjurer sees the panel too. *bought* shows 25,000¥ each.
- [x] *(live 2026-12-28, `tests/e2e/half-done-odds.spec.mjs`)* Cast a Permanent spell (not Heal through the Healing window) at a target: instead of the Resist button, **⏳ Set aside successes**. Pick 2 of 4: the card says permanent after base ÷ 2 turns and the Resist button carries 2. Cancel leaves the button usable. With a Spell Defense mage in the scene, the button comes after the defense card.

## 146. 🔎 Extended Sense and non-damaging spell results (TODO 383/384 — MitS p.140, SR3 p.183; needs a FULL Foundry restart: `extendedSense`, `senseLOS` are new)
Mage (Magic 6) with *Detect Life* and *Influence*; one unwilling target with Willpower 6.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* *Detect Life*'s sheet shows **Extended Sense** and **line of sight** ticks; *Manabolt*'s shows neither; *Mindlink* (LOS) only the first; *Combat Sense* only the second.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; the printed (L) code)* Tick both and cast at Force 4: the cast window says × 10, the range is 240 m, the result card says **Extended Sense + line of sight: Drain Level +2, +1(D)**… for a printed (L) code it reads **(S)**, and Resist Drain shows that level. A line-of-sight cast opens the GM's cover window when rolled openly.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Secret cast: the GM's window says 240 m; the caster card shows the Drain note.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; a permanent spell, so its successes on time are asked first; the spell's name and line were missing until this day)* Cast *Influence* and have the target **Resist Spell** with net 3 or more: the card says it takes effect, shows **Threshold 3 (half Willpower)** and the spell's own line — **no wound button**. With net 1 or 2 it says it **fails**; with none, **no effect**.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* A willing subject of *Influence* gets the same Threshold line. *Manabolt* still ends in **Assign Damage**.

## 147. 💻 Orthodox cybercombat: Damage Resistance, no evasion (TODO 388 — SR3 pp.221-227; Orthodox world; player + GM)
Setup: an Orthodox host (Green, Security Value 6), a logged-on decker with **Bod 5**, **Armor** utility 3 and **Attack (Serious)** 6 loaded, and a deployed **Killer** IC (Rating 6).
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **IC attacks** (IC sheet → ⚔): the decker's corner reads **Damage Resistance (Bod 5)** with 5 dice, Armor 3, TN blank showing **3**; no Cybercombat skill anywhere. Hack pool offers at most 5.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Change the decker's Armor to 0 and submit both corners: the resist roll is at TN **6**.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Equal successes → **Base level, 6M** on the icon. Two more for the decker → 6L; four more → the icon resists all of it. No IC successes → a miss.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Damage through: **Assign** fills the boxes; **Lower Armor** takes the utility from 3 to 2 once. The GM and the owner can press it, another player cannot.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Black IC (Lethal)**, Hardening 1: the icon's TN is Power − Armor − 1; the black IC resist card still appears and takes no Hacking Pool.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Decker attacks** (Matrix tab → ⚔ Cybercombat): the utility list offers Attack (Serious) 6; dice and Power 6, level **S**, TN **4** (Legitimate, Green). The IC's corner is **Damage Resistance (Sec.Val 6)** at TN 6, and the result names the level and boxes.

## 148. 🛡 Spell Defense on vehicles and wards (TODO 386 — SR3 pp.150, 174, 176; MitS p.83; reload all clients)
Setup: a combat with two mages, a scene with a car (Armor 2) and one ally.
- [x] *(live 2026-12-23, `tests/e2e/magic.spec.mjs`; the count against the Sorcery rating not checked)* Mage A's 🛡 Spell Defense prompt lists the car; tick it (it counts against the Sorcery-rating subjects). The Shielding list does not offer the car.
- [x] *(live 2026-12-23, `tests/e2e/magic.spec.mjs`)* Mage B casts a Powerbolt (Force 6) at the car: A's block button has no warning; after the block the car line shows the net successes, the staged damage and **Assign … Wound** (no Resist button). Assigning fills the car's Condition Monitor. With no defense declared, the same line appears on the cast card.
- [x] *(live 2026-12-23, `tests/e2e/magic.spec.mjs`)* Cast the Powerbolt at Force 2, then a Manabolt, at the car: ⚠ "Armor 2 is at least Force 2" and ⚠ "mana spells do not affect vehicles"; the button is still there.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`: the prompt, a ward between, the ally inside, a clear line, Force 0; the block button and both inside not checked; the rest 2026-12-28, `tests/e2e/magic-last-steps.spec.mjs`)* Place a ward so it stands between mage A and the protected ally (both outside it), then with the ally inside it: the prompt and the block button show ⚠ "through a barrier". Move both inside, or clear the line: no warning. A broken ward (Force 0) does not warn.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`: the first sentence; the ward itself as a subject not checked; the rest 2026-12-28, `tests/e2e/magic-last-steps.spec.mjs`, but for the range beyond Magic × 100 m, wider than any test map: unit-tested)* Mage A creates a ward: their own ward never warns them. Tick the ward itself as a subject, stand more than Magic × 100 m away, with another ward between: no warning. Mage B ticking A's ward does get the range and barrier warnings.

## 149. 🦾 Little Black Book contacts' alphaware and betaware (TODO 294 — LBB p.40, p.49, p.63, p.65; full Foundry restart for the packs)
*Live 2026-12-23 (mcp-api): grades, Essence and prices match; the update regrades an old copy and keeps a re-priced implant. An unlinked token's copy was not tried.*
Needs `npm run packs:install` (Foundry closed) and a world that already holds one of the four contacts.
- [x] Drag **Mercenary**, **Corp Bodyguard** and **SWAT Team Member** from Mr. Johnson's contacts: every cyberware row reads grade **Alpha**; **Wired Reflexes [2]** shows Essence 2.4 and 330,000¥. Their Essence totals are the book's (0.42, 1.76, 4.96).
- [x] Drag the **Elite Black Clinic Cybersurgeon**: cybereyes, Datajack and Memory read **Beta** (Datajack 0.12, 4,000¥); the bioware is unchanged. Essence 5.16.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* A copy already in the world is regraded on the first GM load of 0.10.0 (before the release: `await game.sr3e.SR3EMigrations.force()`), including an unlinked token's. An implant you re-priced or re-graded by hand keeps your value.
- [x] Change one implant's grade to Standard on its sheet and back to Alpha: Essence and cost return to the figures above (not discounted twice).

## 150. 🍀 Karma Pool correction, award undo, gear notes (TODO 217, 353 — SR3 pp.244, 246; reload all clients; GM + player)
Setup: a human player character with Total Karma 0, Karma Pool 1.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* Award 5, then 5 again: Pool 2, Good Karma 9. In 📒 Ledger, ↺ the FIRST award: Good Karma takes back 4 and the Pool 1, each marked "not this award's own split"; after it Total 5, Pool 1, Good 5. Award 5: Pool 2 (not 3).
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* Type Total Karma 34 and Pool 9 (GM). Bio → Resources shows the amber "Karma Pool 9 is more than the 4…" line. The player's sheet does not show it.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* **Set Pool to 4…** → Cancel changes nothing; again → Set it: Pool 4, one 📒 line "Karma Pool corrected to Total Karma", the line goes.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* Pool 2 on the same character: no line (burned points are normal).
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* 🛒 or a world **Virt Instr Gen.** with its "At the table" note: pick Level 7 — the price changes and the note stays. Same for a cyberware item with a level (e.g. Cerebral Booster 2) and its "In this system" note.
- [x] *(not needed, the maintainer, 2026-12-28: that character is dead)* Prod, Ploder: read their 📒 Ledger, set Total Karma to what was really awarded, then use the button (TODO 410).

## 151. 🪨 A sling is kept, and a grenade is reduced against a vehicle (TODO 363/364 — CC p.13, SR3 pp.149-150; reload all clients)
Setup: ammunition tracked; a character with a Sling Shot (CC projectiles) and a shuriken stack; a scene with a car, a troll NPC and a PC with grenades.
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* The Sling Shot is listed with the bows, with no ×quantity. Fire it twice: it is still on the sheet, its quantity unchanged, and it is still offered by 🎯 quick attack at quantity 0. The shuriken stack still counts down.
- [x] *(live 2026-12-23, `tests/e2e/blast-vehicle-sling.spec.mjs`: the blast entered at the roll; the car's resist card shows its Armor, the test itself not rolled)* Throw an Offensive grenade (10S) by the car: the card shows the car's code as half Power and M, and the troll's as 10S less distance. Resist for the car: its Armor still comes off the Power.
- [x] *(live 2026-12-23, `tests/e2e/blast-vehicle-sling.spec.mjs`: behind a wall the card now gives the Power reaching the wall and says a vehicle halves the rest (§152))* Repeat with a launched mini-grenade, and with a grenade behind a wall ("the wall fell" lists the car's reduced code).
- [x] *(live 2026-12-23, `tests/e2e/blast-vehicle-sling.spec.mjs`)* A blast whose code is Light (set a grenade to 10L) by the car alone: the card says "no effect — Light damage cannot affect a vehicle", with no resist button and no "No one caught".

## 152. 🏹 The sling rolls Projectile Weapons; a fallen wall comes off before a vehicle halves (TODO 411, 412 — CC p.13, SR3 p.119; reload all clients, full restart for the pack)
Setup: a character with Projectile Weapons and Throwing Weapons at different ratings, a Sling Shot added before this change and one dragged fresh from CC projectiles; a scene with a wall, a car and a PC or NPC behind it, and a thrower with grenades.
- [x] *(live 2026-12-28, `tests/e2e/throws-rigs-roads.spec.mjs`)* Roll each Sling Shot: the dice and card name Projectile Weapons, not Throwing Weapons; the range bands in the window are the shuriken's (STR × 1/2/5/7). A shuriken still rolls Throwing Weapons.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* A character with no Projectile Weapons defaults on Strength.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* Migration (GM): a sling already on a sheet reads "Roll it from the sheet (Projectile Weapons)" in its description after the reload; any text you added to it is kept.
- [x] *(live 2026-12-23, `tests/e2e/blast-vehicle-sling.spec.mjs`: the blast entered at the roll)* Throw a grenade so a wall stands between the blast and the car and the character: the card lists both with the Power reaching the wall and says a vehicle halves what gets past.
- [x] *(live 2026-12-23, `tests/e2e/blast-vehicle-sling.spec.mjs`: Power 12 at the centre)* Press 🧱 the wall fell with a Barrier Rating of 4: the car's line reads "(P − 4) ÷ 2" (Power 10 → 3, a Level down); the character's reads "P − 4". Each resist button shows the same code.
- [x] *(live 2026-12-23, `tests/e2e/blast-vehicle-sling.spec.mjs`: the warheads entered at the roll)* Repeat with an HE rocket (rating as is, then halved) and an anti-vehicle one (half the rating, no halving).

## 153. 🏹 The weakest Sling Shot is Strength Minimum 1 (TODO 414 — CC p.13; full Foundry restart for the pack; GM)
*Live 2026-12-23 (mcp-api): all steps pass.*
Setup: before the change, drag the Sling Shot with 3L Stun and 5¥ from CC projectiles onto a character, and the 4L Stun one beside it.
- [x] In CC projectiles the 3L Stun sling reads Strength Minimum 1, cost 5; the 4L Stun one still reads 2 and 10.
- [x] Migration (GM): after the reload the owned 3L Stun sling reads Strength Minimum 1; the 4L Stun one still reads 2. A 3L Stun copy whose cost you changed first keeps its 2.

## 154. 🚗 Spells on vehicles: the target number, area spells and elementals (TODO 238, 406, 407 — SR3 pp.149-150, 182; reload all clients)
Setup: a mage with Powerbolt (Physical), Manaball and Powerball (area), Flamethrower and Fireball; a car with Body 3 Armor 2 (a second with Armor 8), a driver and a passenger set on its sheet, their tokens off to one side; an NPC standing by the car; a drone with a driver.
- [x] *(live 2026-12-23, `tests/e2e/magic.spec.mjs`: the 12, an adjustment on the card and Force 2 warned; Force 5 itself not cast)* Cast Powerbolt at the car: the target number window reads "Object Resistance 8 + Body 3 + ½ Armor 1 (p.150); Force must be at least 6" → 12. A GM adjustment of −2 gives 10 on the card. Force 5 is marked too low.
- [x] *(live 2026-12-23, `tests/e2e/magic.spec.mjs`: 2 points give 13)* Add an armour mod to the car: the TN follows the modded Armor.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`)* Cast Flamethrower at the car: the base TN is 4 (cover and visibility in the GM window still move it).
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`; the area aimed on the map by a player)* Manaball over the car and the NPC: the NPC is a target; the card says mana spells do not affect the car; the driver and passenger are not targeted.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`; the drone not checked; the rest 2026-12-28, `tests/e2e/magic-last-steps.spec.mjs`, the drone from the no-scene list)* Powerball over the same spot: the car, the NPC, the driver and the passenger are all targets, and the card names who is aboard. Over the drone: its driver is not added.
- [x] *(live 2026-12-28, `tests/e2e/magic-last-steps.spec.mjs`, the list then holds the active scene's tokens)* Without a scene open, cast an area spell: vehicles are in the list, with the same results.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`)* Flamethrower at Force 8, Serious, on the Armor 2 car: the button reads Power 4, one Level down (M before staging) and "Vehicle: Power halved". Resist Damage: Armor 2 in full (not halved), dice = Body, TN 2, and 🩸 marks the car's Condition Monitor.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`)* The same on the Armor 8 car: "no effect" warning, and the soak card says hardened armour deflects it.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`)* A Light Flamethrower on a car: "no effect — a Light spell drops below Light", no button.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`: also with no Control Pool left, which goes straight to the soak)* A car with a jumped-in rigger (VCR, Control Pool left): the dodge is offered first, then the same soak.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`: Impact 5 counts as 2; the Flamethrower only)* A person hit by the same spells still resists with Impact halved.
- [x] *(live 2026-12-23, `tests/e2e/magic.spec.mjs`: against a Powerbolt)* With Spell Defense on the car, roll it: the successes come off before the vehicle's buttons.


## 155. 🔮 Giving up a geas for good; the magician adept's Magical Power (TODO 396, 397 — MitS pp.22, 24, 33; full Foundry restart for the data model, reload all clients; GM)
Setup: a magician (Magic 5, Willpower 5) with two lost-Magic geasa and one ordeal geas; an adept with Combat Sense, Killing Hands and a loss geas on one of them; a magician adept (Magic 6, Intelligence 5, Willpower 4) with Magical Power 2. MitS p.23 is a full-page picture — the rules are on pp.22 and 24.
- [x] *(live 2026-12-24, `tests/e2e/geas-surrender.spec.mjs`)* Magician: the Magic tab shows **Give up all geasa for good…** only while a geas that can go exists. Confirm: both lost-Magic geasa go at once, the ordeal geas stays, the sheet shows "⛔ Gave up a geas", a chat line is posted, Magic loses the offset.
- [x] *(live 2026-12-24, `tests/e2e/geas-surrender.spec.mjs`)* Afterwards ✦ Initiate opens a confirm warning ("may never initiate") — Yes carries on, No stops; ⬇ Lose a Magic point with "take a geas" ticked warns the same way. Nothing is refused.
- [x] *(live 2026-12-24, `tests/e2e/geas-surrender.spec.mjs`; the ordeal geas only on the magician)* Adept: a **Give up…** button shows on the lost-Magic geas row only (none on a voluntary or an ordeal geas). Confirm: the geas row reads "given up for good", the powers under it are off and stay off (the broken tick is locked on), the other geas is untouched, the geas-given-up block appears.
- [x] *(live 2026-12-24, `tests/e2e/geas-surrender.spec.mjs`)* A voluntary geas on a power (⛓): no Give up button; ✕ still offers a "remove anyway" correction.
- [x] *(live 2026-12-24, `tests/e2e/geas-surrender.spec.mjs`)* ⛓ → New voluntary geas after giving one up: the warn confirm appears.
- [x] *(live 2026-12-24, `tests/e2e/magician-adept.spec.mjs`)* Magician adept: the Magic tab shows "Magic for Sorcery and Conjuring: 2 = Magical Power 2". Cast a Force 3 spell: the Drain card says Force 3 > Magic 2 — Physical. Spell Pool = ⌊(INT 5 + WIL 4 + 2) ÷ 3⌋ = 3. The adept powers still read Magic 6.
- [x] *(live 2026-12-24, `tests/e2e/magician-adept.spec.mjs`)* Type 2 in **Power focus Magic**: the line reads "= Magical Power 2 + power focus 2" (4); Spell Pool and the Drain line follow; the adept's own Magic stays 6.
- [x] *(live 2026-12-24, `tests/e2e/magician-adept.spec.mjs`; a Sorcery cast; a Conjuring roll not pressed)* Put a geas on Magical Power (⛓) and tick it broken: the line turns red ("no Magical Skill may be used"), Magic for the skills is 0, and a Sorcery or Conjuring roll posts a warning (it still rolls — nothing is refused).
- [x] *(live 2026-12-24, `tests/e2e/magician-adept.spec.mjs`)* ⬇ Lose a Magic point (magician adept): the dialog offers "Take the point off Magical Power (2 → 1)". Confirm: Magic 6 → 5, Magical Power level 1, the skills' Magic reads 1. Again at level 1: the label warns it is for good; confirm → Magical Power is removed, Magic for the skills reads 0, "Magical Skills lost for good" is on the sheet.
- [x] *(live 2026-12-24, `tests/e2e/magician-adept.spec.mjs`; added from code, not dragged)* Drag Magical Power back on after that: a warn notification says it can never be regained (the item is still added).
- [x] *(live 2026-12-24, `tests/e2e/magician-adept.spec.mjs`)* Magician adept: under the Adept Powers the Magic tab has the spells with **Cast**, Sustained Spells, Foci and Conjuring, and *Spell Points n / 12* (6 per level of Magical Power, MitS p.22). Picking **Hermetic** or **Shamanic** keeps the type Adept. An adept without Magical Power, and with no spell on the sheet, shows none of it.
- [x] *(live 2026-12-24, `tests/e2e/geas-surrender.spec.mjs`; the import's warning is a unit test, not seen live)* Magician adept: Spend Karma → Magic lists *Watcher spirit…* and *Ally spirit…*; importing a Nullsheen *Magician's Way* file says to pick the tradition.

## 156. 🔮 Foci as items — dice, Magic and sustaining (TODO 369 part 1 — SR3 pp.189-191, p.305; **full Foundry restart** — the gear model gained fields; reload all clients)
Setup: a mage (Magic 5, Intelligence 4, Sorcery, Conjuring, a Fireball and a Heal spell, in combat) and a second character to target. Join as the mage's player.
- [x] *(live 2026-12-23, `tests/e2e/foci.spec.mjs`; the item's own sheet not opened; the rest 2026-12-28, `tests/e2e/magic-last-steps.spec.mjs`)* Magic tab → **Foci** block shows "0 / 4 active (Intelligence)". **+ Add a focus**: a Specific Spell Focus, Force 3, serves "Fireball". The note shows the book price (135,000¥), availability 4/48 hrs, Legality 5P-T and 3 Karma to bond; nothing is charged. A gear item appears in the list and opens with the focus fields (kind, Force, serves, active, dice spent).
- [x] *(live 2026-12-23, `tests/e2e/foci.spec.mjs`)* Tick **active** before bonding: the line reads "not bonded — bond it with Karma first" and a warning appears. Cast Fireball: no focus prompt (nothing adds dice).
- [x] *(live 2026-12-23, `tests/e2e/foci.spec.mjs`: the bonded tick by hand; the Karma window not used; the rest 2026-12-28, `tests/e2e/magic-last-steps.spec.mjs`)* Spend Karma → Magic lists *Bond …* for the focus; after bonding, **bonded** is ticked. Tick **active**: the line reads "3/3 dice".
- [x] *(live 2026-12-23, `tests/e2e/foci.spec.mjs`)* Cast Fireball: after the Spell Pool prompt a **Focus dice** window lists the focus (3 left). Enter 2: the roll's pool is Sorcery + Spell Pool + 2. The block now shows 1/3 dice.
- [x] *(live 2026-12-23, `tests/e2e/foci.spec.mjs`)* Resist the Drain: the Drain roll opens the same prompt, 1 left; add 1. The block shows 0/3.
- [x] *(live 2026-12-23, `tests/e2e/foci.spec.mjs`; Spell Defense with a Combat category focus in `tests/e2e/foci-defense.spec.mjs`)* Cast **Heal**: no prompt (a specific focus serves its own spell). Add a Health **category** focus and cast Heal: it offers it; **Spell Defense** can use it too.
- [x] *(live 2026-12-23, `tests/e2e/foci.spec.mjs`: the dice back through the turn-start refresh; the expendable one was for Manipulation)* Next Combat Turn: the specific focus's dice are back (3/3). An **expendable** focus (Combat) is used up on the first use and does not return.
- [x] *(live 2026-12-23, `tests/e2e/foci.spec.mjs`: against Magic 6, so 8 is Stun and 17 warns)* A **Power Focus** Force 2, bonded and active: Summon a spirit — Force 6 against Magic 5 reads Stun (5 + 2 = 7), where it would be Physical without the focus; Force 15 warns it is above twice Magic (14). Conjuring offers the power focus's 2 dice; a Spirit focus for that spirit type offers its dice too, and not for another type.
- [x] *(live 2026-12-23, `tests/e2e/foci.spec.mjs`)* Activate a 5th focus: "more foci active than Intelligence" shows, nothing is refused.
- [x] *(live 2026-12-23, `tests/e2e/foci.spec.mjs`)* **Sustaining Focus** Force 4 "Armor": sustain Armor Force 4 and tick *focus* — no warning, no TN cost. Tick it on Heal, or a Force 5 spell: the warning names the reason, the tick still stands.
- [x] *(live 2026-12-23, `tests/e2e/foci-defense.spec.mjs`)* A secret (GM-rolled) Sorcery cast skips the focus prompt.

## 157. 🕯 Ritual sorcery — the team, the link, the sending and the Drain (TODO 369 part 2 — MitS pp.34-38, p.169; reload all clients)
Setup: three mages (Sorcery 5, 4 and 6, the same Fireball-class spell known at Force 4 — give one a Heal-only list to see the warning), the lead with a hermetic circle (gear item named "Hermetic Circle", rating 4), a target NPC. The leader's player runs it; the others' players click only their own Drain buttons.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* Leader's Magic tab → **🕯 Ritual sorcery**. Pick a Combat spell, Force 4, tick the two others (one as the spotter). The summary reads Ritual Pool 9 (the spotter adds none), team 3 of 4, Sending TN 6, and the materials (4,000¥, Legality 8P-T), nothing charged.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* Untick the circle's rating (or pick Force 5): ⚠ the circle is rating 4, the Force 5. A mage who does not know the spell is named. An Elemental spell is not in the list.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* Tick "the leader can see the target": the Linking line disappears. Untick it; set the location to a province, astrally active, behind a Force 3 barrier: Linking TN reads 7 − 2 + 3 = 8.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* **Begin**: a card names the team and the pool. **🔗 Linking Test**: the dialog asks for Ritual Pool dice (and the leader's Spell Pool); roll. The result card gives Force hours ÷ successes; a 0-success roll says the spell aborts and posts a Drain button for every member.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* **📡 Sending Test** then **✦ Sorcery Test**: the sorcery asks once for focus dice, and does not ask again on a later step. The last card states Resist Spell, the area radius (leader's Magic), the leftover pool and the sustain hours; a Drain button for each member.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`; emptied by one withdrawal)* A non-leader member's **withdraws** button (under "Someone leaves the team…"): the pool drops by their Sorcery. Withdraw until the pool is empty: "the spell aborts", Drain buttons for everyone left.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* Each member's player clicks their own ⚡ Resist Drain; the normal Drain card opens with the pool share; another player's button is greyed. Physical Drain when the Force is above that member's Magic.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* Reload mid-ritual and click the next step on the old card: it still works (the state rides in the button).

## 158. 🌀 Conjuring extras — elemental services, library, circle, materials (TODO 369 part 3 — SR3 pp.166-167, 184-188; MitS p.169; **full Foundry restart** — sustained-spell entries gained a field; reload all clients)
Setup: a mage (Conjuring 5, Charisma 5, Magic 6, Sorcery, a Combat spell and a Manipulation spell). Join as the mage's player.
- [x] *(live 2026-12-23, `tests/e2e/elementals.spec.mjs`)* Magic tab → **Spirits and places** → *+ Add a lodge, library or circle*: add a Conjuring library rating 4 (the note reads 16,000¥, rented 400¥ an hour), a circle "(fire)" rating 4 (16¥, 4 hours, 4 m; permanent: 1,600¥ and 4 days) and a lodge (500¥ a Force). Each becomes a gear item with that rating; nothing is charged.
- [x] *(live 2026-12-23, `tests/e2e/elementals.spec.mjs`)* **Summon** a Fire Elemental at Force 4: a line under the dialog reads materials 4,000¥ (4/24 hrs), 4 hours, "rises from a bonfire…", and no warnings. Force 5: "library of rating 5; the sheet has 4" and a circle warning. A Water Elemental: "the sheet's circles are not for water". A nature spirit shows none of it. With Charisma-many elementals bound, ⚠ release one first. Nothing is refused.
- [x] *(live 2026-12-23, `tests/e2e/elementals.spec.mjs`, after a fix: the Force spent came back with the next service; a Manipulation spell in place of a Detection one)* The summoned spirit appears under **Spirits and places** with its Force and services. **Services** opens the window: Aid Sorcery to yourself — the card says up to F dice on Combat tests. Cast a Combat spell: a window offers the dice, 0–F; take 3 and the Force drops by 3 (the spirit's next use shows it); take it all and it says it vanishes and can be called again. A Detection spell is not offered the dice. A second elemental aiding the same person warns "only one at a time".
- [x] *(live 2026-12-23, `tests/e2e/elementals.spec.mjs`)* **Aid Study** for a Manipulation spell with an Earth elemental: the Learn a spell window shows "Aid Study dice" with its Force; roll — the Sorcery pool has them and the spirit cannot help with the same spell again (a second try warns).
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`: sustaining by Combat Turns, Remote Service, Physical, and the open sheet following each; bound days not checked. Hand over is the lent-elemental play; the rest 2026-12-28, `tests/e2e/magic-last-steps.spec.mjs`)* **Spell Sustaining**: sustain a spell, then Services → Spell Sustaining: the spell row shows "held by …", no TN cost; the card states Combat Turns (Force) or, bound, days and 1 Force a day. **Remote Service**: the spirit shows "on a Remote Service", its other services forfeited, still counted toward Charisma. **Hand over**: it obeys the chosen character. **Physical**: a card only.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`)* A spirit with 0 services left still opens Services with a warning; none of the services deletes the spirit.

## 159. 🪨 Fling and Clout against a vehicle (TODO 416 — SR3 pp.149-150, 197; the maintainer's ruling 2026-12-15; reload all clients)
Setup: a mage with Fling and Clout; a car with Body 3 Armor 2, and a second with Armor 8.
- [x] *(live 2026-12-25, `tests/e2e/spell-targets.spec.mjs`)* Fling at the Armor 2 car with a heavy object: the button reads the object's Power halved and the Level one down (note "Vehicle: Power halved, Level down one"). Resist Damage uses Armor 2 in full, dice = the car's Body, no Impact halving.
- [x] *(live 2026-12-25, `tests/e2e/spell-targets.spec.mjs`)* Fling at the Armor 8 car: the "no effect" warning appears and the soak card says hardened armour deflects it.
- [x] *(live 2026-12-25, `tests/e2e/spell-targets.spec.mjs`)* A Light Fling on the car: "no effect — a Light spell drops below Light", no button.
- [x] *(live 2026-12-25, `tests/e2e/spell-targets.spec.mjs`)* Clout at the car: the same reductions; the damage card reads **Physical** (never Stun) and Assign Damage lands on the car's one damage track.
- [x] *(live 2026-12-25, `tests/e2e/spell-targets.spec.mjs`)* Clout at a person still does Stun on Impact armour; Fling at a person is unchanged.
- [x] *(live 2026-12-25, `tests/e2e/spell-targets.spec.mjs`)* A car with a jumped-in rigger (Control Pool left): the dodge is offered first, then the soak.

## 160. 🛡 A mana spell against a ward (TODO 408 — SR3 p.176; reload all clients)
Setup: a mage casts a ward (Force 5) and places it; a second mage with Manabolt and Stunbolt (mana) and Powerbolt (physical). The focus half of the TODO is not built (see the leftover filed in TODO.md) — don't test it.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Manabolt at the ward token: after the cast, the card offers **Resists with Force 5 (SR3 p.176)** — never a Resist Spell button on an attribute.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; the owner, with Serious; not Light or Moderate)* Click it (the ward's owner or the GM): the roll is the ward's Force dice against the **spell's Force**, and the card reads Light/Moderate/Serious → "Force −1 … recovers in one Combat Turn", with an Assign button that takes 1 box (Force 5 → 4).
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* A Deadly result: "destroyed", the Assign button takes the whole remaining Force, and the "destroyed" card follows.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Every damage resisted away: "holds — no damage gets through".
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* The ward's creator, from the far side of the map, adds Spell Defense dice first: the successes drop before the Resist button is offered.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Clear the ward's Damage by hand after a Combat Turn with no further hits — Force comes back.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; only that the Force button is not offered)* Powerbolt (physical) at the ward is unchanged.

## 161. 🎲 Magic Loss checks, offered and never rolled for you (TODO 236 — SR3 pp.160, 163, 176; MitS p.30; reload all clients)
Setup: an Awakened player character (Magic 4) and a monthly-Body drug that reaches Body 1; a spirit to banish.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; the result card from given hits, not a rolled contest)* Banish a spirit and lose by enough that effective Magic reaches 0: the card shows the text and a **🎲 Magic Loss check — disrupted in astral combat (SR3 p.176)** button. Only that player (or the GM) can click it; it rolls 2D6 against Magic and a 2 always loses a point; a loss opens the Lose-a-Magic-point dialog.
- [x] *(live 2026-12-25, `tests/e2e/wu-fa-spirits.spec.mjs`)* Drug monthly test failed with Body already 1: the card offers **drug abuse (SR3 p.160; M&M p.109)**, only for an Awakened actor.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; the dialog opened from code, not its button)* Magic tab → 🎲 Magic Loss check…: pick *straying from the totem's path*, *drug abuse*, *stimpatch overuse* or *astral disruption* — a card is posted with the note and the button; nothing is rolled by the dialog.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* The same card posted for a Magic 0 actor is refused with "no Magic to lose".
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; twice on one client, not on a second)* Clicking the button twice (or on the second client) rolls once.

## 162. 🔮 Foci in Spell Defense, Dispelling, banishing; the MitS foci; focus addiction (TODO 419 — SR3 p.190; MitS pp.44-46; **full Foundry restart** — the gear data model gained fields and three focus kinds; reload all clients)
Setup: a mage with Intelligence 4 and a Spell Pool; give them on the Magic tab (+ Add a focus) a **Spell Category Focus (Combat) 3**, a **Power Focus 2**, a **Specific Spell Focus (Fireball) 4**, a **Spirit Focus (water elemental) 3**, a **Spell Defense Focus 4**, a **Shielding Focus 2** and a **Centering Focus 3** — bond each (Bonded tick) and activate the ones under test. A second mage casts Fireball at the first.
- [x] *(live 2026-12-23, `tests/e2e/foci-defense.spec.mjs`: the names and dice are in the roll's label)* **Spell Defense:** after the caster's Counterspelling card, click 🛡 Roll Spell Defense; after the Dice dialog a **Focus dice** dialog lists the Combat category, power and spell defense foci (not the Specific Spell Focus, not an unbonded or inactive one). Add dice; the roll label names them; the focus's *dice left* on the Magic tab drops. A **Spell Defense Focus** never offers more dice than the whole Spell Pool.
- [x] *(live 2026-12-26, `tests/e2e/astral-leftovers.spec.mjs`)* Reflecting is unchanged (no focus dialog).
- [x] *(live 2026-12-23, `tests/e2e/foci-defense.spec.mjs`)* **Dispelling** (Magic tab → Dispel): the dialog has a *Spell category* menu; with Combat chosen the Combat category focus is offered, **not** the Power Focus and **not** the Specific Spell Focus; with *(not stated)* nothing is.
- [x] *(live 2026-12-23, `tests/e2e/foci-defense.spec.mjs`)* **Banishing:** Banish a water elemental in combat — the Spirit Focus (water elemental) and the Power Focus are offered; a fire elemental offers the Power Focus only.
- [x] *(live 2026-12-23, `tests/e2e/foci-defense.spec.mjs`)* **Shielding:** an initiate who knows Shielding declares shielding dice — a Shielding Focus's dice are offered once, capped at the Spell Pool.
- [x] *(live 2026-12-23, `tests/e2e/foci-defense.spec.mjs`: the window opened from code, not from a cast)* **Centering:** the Centering dialog's *focus Force* box is pre-filled with the Centering Focus (capped at the Centering skill), and changeable.
- [x] *(live 2026-12-23, `tests/e2e/foci-defense.spec.mjs`)* **Focus addiction** (Magic tab, Foci block): with working foci totalling more than twice Magic the block shows a 🎲 *Magic Test vs TN n* button (n = half the total, rounded down); clicking it rolls the Magic Test and posts a card with a **Magic Loss check — focus addiction** button. Nothing is rolled for you. At or under twice Magic: no button.
- [x] *(live 2026-12-23, `tests/e2e/foci-defense.spec.mjs`)* The new kinds appear in *+ Add a focus* with their bonding Karma (3 / 4 / 3 × Force) and "MitS prints no price"; a plain gear item named "Shielding Focus 2" is read as one.
- Not built (filed): stacked foci, weapon foci's dice in astral combat, anchoring (TODO 392), and a controlling roll (there is no controlling test in the system yet).

## 163. 🔮 A mana spell cast AT a bonded focus (TODO 423 — SR3 p.176; **full Foundry restart** — the gear data model gained `focusForceLoss`, `focusHurtAt`, `focusDestroyed`; reload all clients)
Setup: a mage (the bonder) with a **Power Focus 4**, bonded and active, on their sheet; a second mage with Manabolt (mana, combat) and Powerbolt (physical). Put both tokens on the scene.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; the weapon focus and area spell not checked)* Cast **Manabolt**: the target dialog lists the people, then a **Foci** group with *🔮 Power Focus — Force 4 — <bonder>*. An unbonded or weapon focus is **not** listed; Powerbolt (physical) lists no foci; an area spell lists none.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Pick the focus: the cast asks for the Object Resistance row (the focus is an object, p.182 — the GM may adjust the TN), then the usual Spell Pool, GM TN window and Drain flow.
- [x] *(live 2026-12-26, `tests/e2e/astral-leftovers.spec.mjs`; the bonder had declared Spell Defense first)* After the roll, **the bonder** (not the caster) is offered Spell Defense; the bonder's warnings do not mention range, plane or subjects ("no matter where he is"). Their successes reduce the caster's.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; the bonder had no wound or held spell)* The card offers **🔮 Power Focus: Resists with Force 4 (SR3 p.176)** — only the bonder or the GM can click it. The roll is **4 dice vs the spell's Force**, with no wound or sustaining modifier from the bonder.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Light/Moderate/Serious result: the card reads "Force −1 … recovers in one Combat Turn" and offers **Take 1 Force off Power Focus**. **Nothing is written until the button is clicked** — check the item's *Force lost* is still 0 before; after the click the Foci block shows *Force 3/4 (hit by a spell…)* and the focus's dice left drop by one.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* A Deadly result: the button reads **Destroy Power Focus's enchantment**; clicked, the focus is no longer active, its row says *its enchantment was destroyed (p.176)*, and it is not listed as a target again.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Hit twice in one turn: the losses add (Force 4 → 2).
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; a new fight's first turn gives it back too, which it did not until this day)* Next Combat Turn (start of the next round, in the tracker): the lost Force comes back by itself; a focus hit that same turn does not.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Everything resisted away: "holds — no damage gets through".
- Circles and lodges are not modelled as barriers (filed).

## 164. 🎲 Magic Loss: disruption in astral combat, a stimpatch day, an astral quest (TODO 424 — SR3 p.176; MitS pp.31, 93; reload all clients)
Setup: an Awakened projector (Magic 4) in astral mode and a second astral being to fight; a mage with a Manabolt; a character with Magic 4.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; the soak card posted with an 8D code, not won in a contest)* Astral combat: win by enough to stage Deadly Stun (e.g. a spirit's Force-heavy attack; or hand-edit the damage code to 8D). On the projector's **Resist Damage (Astral)** result card, when the soak leaves **Deadly Stun**: the card shows "astral form … disrupted … must immediately check for Magic Loss (SR3 p.176)" and the **🎲 Magic Loss check — disrupted in astral combat** button, under the Assign button. Only that player (or the GM) can click it; nothing is rolled for them.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* The same result left at **Serious Stun**, or **Deadly Physical** (a physical attack), shows no button. A **dual being** (perceiving, not projecting) soaking Deadly Stun shows none either.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; Stunbolt, since Manabolt is Physical; the spirit not checked)* A mana spell (Manabolt) at the projector that stages Deadly Stun after Spell Resistance: the resist result card offers the same button. A Magic 0 target or a spirit is not offered it.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; the dialog opened from code; the Magic 0 refusal not checked)* Magic tab → **🧪 Stimpatch day…**: enter `4, 6`. The Magic dice roll against TN 10; with **0 successes** a card offers **🎲 Magic Loss check — stimpatch overuse (MitS p.31)**; with ≥1 success it says no check. Enter one rating (`5`): a warning says one patch calls for no test, and it rolls anyway. A Magic 0 actor is refused.
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* Magic tab → 🎲 Magic Loss check…: *disrupted on an astral quest (MitS p.93)* is in the list and posts a card with the note and button.
- ⚠ Not built, on purpose: the book names **no Magic Loss check for projecting while jacked into a rigger interface** (MitS p.31 — a Willpower (10) Test, then control of the interface is lost); see the leftover in TODO.md.


## 165. 🚗 A spell at someone inside a vehicle (TODO 417 — SR3 pp.149-150; reload all clients)
Setup: a mage with a Powerbolt (physical), a Manabolt (mana), a Fireball (area) and an Ignite-type elemental manipulation; a car (Body 3, Armor 2) with a driver and a passenger aboard (Vehicle sheet → driver / passengers); a van whose driver is a **jacked-in** rigger (control mode VCR).
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Powerbolt at the passenger: a window asks about the line of sight, naming the car. *A clear line of sight* casts as normal; *A limited one (+4 Partial Cover)* adds **+4** to the cast TN (the card's source reads "partial cover through the windows +4", and the GM's TN window starts from the raised number); *No — the vehicle hides them* warns "the spell will not work without a direct line of sight (SR3 p.150)" and **still casts**. Cancel stops the cast.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* Manabolt at the jacked-in rigger, choosing "No": the warning adds "a mana spell has no effect on a jacked-in rigger the caster cannot see". Choosing "A clear line" casts normally.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`)* An element-based manipulation at the passenger asks nothing (p.150 exempts it). A target not aboard any vehicle asks nothing. A drone's controller (not aboard) asks nothing.
- [x] *(live 2026-12-24, `tests/e2e/spell-targets.spec.mjs`; a goon aboard and in the area was hit twice, now once)* Fireball over the car: the GM's TN window and the cast card both carry "Aboard … (Body 3, Armor 2): the higher of the two — 3 — comes off the Power … half their Combat Pool … Whether a spell gets the same is the GM's call — nothing is applied (SR3 p.149)". Over the van, the note adds the +3 Damage Resistance and no-dodge line for the jacked-in rigger. An empty car states no cover. Nothing changes any TN or damage by itself.

## 166. 🕯 Ritual sorcery: Spell Resistance and Effect, an elemental's aid, a broken ritual, a held spell (TODO 420 — MitS pp.36-38, SR3 p.187; reload all clients)
Setup: a mage leader with a Powerbolt (Combat) and a second member; a third actor as the target; the mage's fire elemental bound with its Aid Sorcery recorded on the leader (Services → Aid Sorcery).
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`; the Force dropping read from the leader's record; not that a Health spell is never offered it)* Magic tab → 🕯 Ritual sorcery: choosing Powerbolt shows a **Damage Level** menu; an Illusion spell hides it. **Begin the ritual** asks about the aiding elemental (it lists only one of a matching element with Force left; a Health spell never offers it). Dice added there appear in the opening card's Ritual Pool, and the elemental's Force on the Services list drops by the dice.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* Run the Sending and Sorcery Tests. The Sorcery card shows **🎯 Spell Resistance and Effect (N successes)**; pressing it lists scene actors, ticks the targeted token, and posts the **ordinary 🔮 Resist Spell button** per target. A willing target gets the stated-effect line instead. The Resist card's net successes stage damage at the chosen Level; nothing is applied.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* The Drain buttons use the chosen Level (a Serious Powerbolt drains as Serious).
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* **🔒 Hold the spell…** takes leftover pool dice, adds the spell to the leader's sustained list with the hours in its note and no TN cost, and drops those dice from the Drain shares.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* *The ritual is broken…* → leader falls / spotter lost / outlasted: the card says it aborts and posts a Drain button for every member still in.
- Reload one client (not the GM's) first — a stale GM tab will not run the new Resist step.

## 167. 🌀 Conjuring in time: the ritual's hours, calling, stand-by, an uncontrolled elemental (TODO 421 — SR3 pp.186-188; **reload all clients**)
Setup: a mage with Conjuring, a Conjuring library and a fire circle at rating ≥ the Force; a second bound elemental of the same element.
- [x] *(live 2026-12-24, `tests/e2e/elementals.spec.mjs`: the interrupted half)* Summon Spirit → choose an elemental: a **The ritual …** menu appears (ran its hours / was interrupted). *Interrupted* posts a card saying it fails by itself, with a **Resist Drain** button and no Conjuring Test; the materials are left to the GM.
- [x] *(live 2026-12-24, `tests/e2e/elementals.spec.mjs`: time set by moving when it was called, not the world clock)* A successful summoning leaves the elemental *present* on the Magic tab's Spirits list. **Stand by** asks for the hours (default: the world clock since it was called) and posts a card; at 24 hours or more it offers a *Use up N services* button — nothing is taken until pressed. The row then reads *on stand-by* and shows **Call**.
- [x] *(live 2026-12-24, `tests/e2e/elementals.spec.mjs`: the nature spirit's charge read from its card, not the ledger)* **Call** charges an Exclusive Complex Action in the action ledger (the combat tracker shows it), posts the radius ((Willpower + Charisma + Magic) × 10 m), the 24-hour rule, and names other same-element elementals that may answer the same call. A nature spirit's call charges a Simple Action.
- [x] *(live 2026-12-24, `tests/e2e/elementals.spec.mjs`)* Aid Sorcery down to Force 0 marks the spirit *vanished — call it again*; Call clears it.
- [x] *(live 2026-12-24, `tests/e2e/elementals.spec.mjs`: the three outcomes from given successes, not the dice; the row's own Uncontrolled button not pressed)* Knock the master unconscious (fill the Stun track): the GM's client posts **one** card offering a Force (6) Test for each present elemental; stand-by ones are not offered. Healing the master and dropping them again offers it again. **Uncontrolled** on the row runs the test by hand. One success → *flees* with a Remove button; none → attacks; the master dead → rampage.
- [x] *(live 2026-12-24, `tests/e2e/elementals.spec.mjs`)* Spirits are never deleted by any roll.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* **(TODO 640, ritual)** The Sending/Sorcery dialog has a *Totem / patron / Path* TN and dice box: typing −1 TN and +2 dice shows both in the roll label. A leader with Centering is offered it before the Sorcery Test; the card says the bonus (half the Centering successes) and the Sorcery card's count includes it only if the test rolled any. A member with Centering is offered it before their Drain; the Drain card shows the bonus.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* The opening card's **🌗 The team goes dual-natured** sets everyone to Dual Nat. and the spotter to Astral (the astral-projection card appears for them); **↩ Everyone back** restores each one's earlier state. A player's click on a teammate's state goes through the GM.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`; TN 8 for Awakened not rolled)* The Sending card offers **👁 The target's Perception Test** (TN 10, or 8 Awakened) and **🔭 An astral observer's** (TN 10 − Force + hours left); a success posts the "creepy feeling" line, and a magician is told it is a sending and may assense.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* A lodge named for another totem than the leader's puts a warning on the opening card. With a Spell Defense declared by an ally, 🎯 Spell Resistance posts the **Spell Defense card first**; the ritual's own Drain buttons are the only Drain (no extra leader button). With a reflector on the target, the reflected spell is rolled at the whole team.
- [x] *(live 2026-12-25, `tests/e2e/ritual-sorcery.spec.mjs`)* After **🔒 Hold**, **✦ Quicken it** opens the Quickening window for the leader, who pays the Karma.

- [x] *(live 2026-12-24, `tests/e2e/elementals.spec.mjs`)* **(TODO 641, conjuring)** A called elemental's row shows **Radius**: with both tokens on the scene it measures the distance against (Willpower + Charisma + Magic) × 10 m and, if outside, offers *Cancel its remaining services*; with no token it just states the radius.
- [x] *(live 2026-12-24, `tests/e2e/elementals.spec.mjs`)* Spell Sustaining *Bound* puts **Bound days** on the row; after the world clock moves, it counts days (a part-day counts), offers *Take its Force to N*, and at 0 the spell drops from the sustained list with a Remove button.
- [x] *(live 2026-12-24, `tests/e2e/elementals.spec.mjs`)* A nature spirit's Services window is its powers: *what it does*, with a box for changed parameters (one service each); the row has **Call / Stand by** with no 24-hour charge. An elemental on a **Remote Service** shows **Task done** (free, vanishes, Remove button).
- [x] *(live 2026-12-24, `tests/e2e/elementals.spec.mjs`)* Summoning one elemental past the Charisma limit posts a card with a **Release** button per bound elemental. Using any service charges a Simple Action in the ledger.


## 168. 📖 Learning a spell: totem modifiers, Aid Study and Karma Pool (TODO 401 — SR3 p.180, p.187, p.246; reload all clients)
Shaman (Rat totem) with *Manabolt* (Combat) and *Detect Life* (Detection); Hermetic mage with a Rating 6 Sorcery library, a Force 4 fire elemental with services, and a Combat spell.
- The earlier walk, **§145** (Spell Points foci and spirits, permanent set-aside, the learning hand-off), has still not been done in Foundry — do it first; it needs a full restart.
- [x] *(live 2026-12-25, `tests/e2e/magical-study.spec.mjs`)* Shaman, Learn *Manabolt*: the **Totem modifier dice** field reads **−1** with the Rat's *−1 die for combat spells* beside it. For *Detect Life* it reads **+2**. Edit it to 0 and roll: the card's dice are the skill, minus nothing. Leave it at −1 and roll: one die fewer than Sorcery.
- [x] *(live 2026-12-25, `tests/e2e/magical-study.spec.mjs`)* Mage, Learn any spell: the field is 0 and says a mage has none; typing a number there warns "Totem modifiers are a shaman's" in amber and rolls anyway.
- [x] *(live 2026-12-25, `tests/e2e/magical-study.spec.mjs`; the service itself is walked in `elementals.spec.mjs`; the flag was set from code here, and the matching spell was not rolled)* Mage: Services → **Aid Study** from the fire elemental onto the Combat spell, then Learn it: **Aid Study dice** reads 4, no warning, and the roll includes those 4 dice. Do it again with an Illusion spell: the amber line says a fire elemental does not aid Illusion; it still rolls. Shaman with Aid Study typed in: "Aid Study is for a mage".
- [x] *(live 2026-12-25, `tests/e2e/magical-study.spec.mjs`)* A **🍀 Karma Pool dice** field appears for anyone with a pool. Put 2: the pool drops by 3 (1 die costs 1, 2 cost 3) and the card shows +2 🍀; more than the base dice warns.
- [x] *(live 2026-12-25, `tests/e2e/elementals.spec.mjs`)* The first Aid Study use is spent: learn the same spell again with that elemental: "one spirit, one time" still warns, never refuses.

## 169. 📜 The thesis ordeal's design test (TODO 399 — MitS p.61, pp.47-48; needs a FULL Foundry restart: `system.thesis` is new)
Initiate with Sorcery 6, Conjuring 4, Firearms 7, a Rating 6 library (mage) or lodge (shaman) among her gear, Magic 6.
- [x] *(live 2026-12-25, `tests/e2e/magical-study.spec.mjs`; Conjuring gains one die from the Rating 6 library, 5 in all)* Magic tab → **🎲 Initiation tests…** → *Thesis ordeal — design the formula*: it picks **Sorcery 6** (the highest Active Magical Skill; Firearms is never offered), shows 6 dice, **TN 6** (2 × Force 6 − Magic 6), "base 30 days", and no warning. Change the library field to 4: the dice drop to 4 and an amber line says the library caps the skill. Clear it: "No lodge or Sorcery library on the sheet". Pick Conjuring: 4 dice (Sorcery not forced).
- [x] *(live 2026-12-25, `tests/e2e/magical-study.spec.mjs`)* A mage's extra field is **Aid Study dice**, a shaman's **Totem dice** (+ or −); the TN modifier box adds to the TN.
- [x] *(live 2026-12-25, `tests/e2e/magical-study.spec.mjs`)* Roll: the result card for 3 successes says **10 days** (30 ÷ 3), reminds that every copy destroyed costs a Magic point, and offers **Record the thesis**. 💥 explosions are clicks first, the card after.
- [x] *(live 2026-12-25, `tests/e2e/magical-study.spec.mjs`)* No successes: the card says the design is abandoned after **15 days**, with no button; nothing is written.
- [x] *(live 2026-12-25, `tests/e2e/magical-study.spec.mjs`)* **Record the thesis**: the Magic tab's block shows "Thesis written (10 days, Sorcery)". The button is spent after one click and an unrelated player cannot press it.
- [x] *(live 2026-12-28, a full Foundry restart: a character's and an NPC's thesis read the same, both sheets open)* Reload Foundry fully: the written thesis is still there; an NPC sheet opens without errors.

## 170. 🌌 Learning a metamagic technique by astral quest (TODO 400 — MitS p.70, p.69; reload all clients)
Initiate (grade 2) who knows two techniques; a grade 1 initiate who knows none.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`)* Initiation tests → *Learn a metamagic technique* → Teacher **An astral quest**: the teacher's-grade, group and Karma-price rows disappear, and the line reads **Quest Rating 2, target number 2; the quest takes 2 days**, no dice rolled.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`)* With three techniques known: Quest Rating 3, TN 3, 3 days. For the character who knows none: Rating 0, **TN 2**, 1 day.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`; a hermetic mage; the card names both traditions)* Roll: a card posts at once (nothing rolled), saying shaman → the totem's home metaplane, mage → a random hermetic one, with three buttons: *Quest succeeded — record the technique*, *Quest failed*, *Failed with all 1s*. Only one of them can be pressed.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`)* *Quest succeeded*: the technique is added (via quest) at the current grade and its attempt record is cleared; it appears in the Metamagic list.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`; not learning from a teacher)* *Quest failed*: the window now warns "not again until a new grade"; a second attempt rolls anyway with the warning. After the third failure (or the all-1s button) it says it can never be learned. Learning by a teacher still works as before.

## 171. 🔮 Stacked foci, a weapon focus in astral combat, and the controlling contest (TODO 425 — MitS pp.44-45; SR3 pp.176, 189-190; **full Foundry restart** — the gear data model gained `focusStack`; reload all clients)
Setup: a mage with a gear item "Stacked Focus" (Foci block → edit it: kind *Spirit Focus*, Force 4, serves *water elemental*); a second mage; a water elemental summoned by the first; a ward on the scene; a melee weapon flagged as a focus on the second mage.
- [x] *(live 2026-12-26, `tests/e2e/stacked-foci.spec.mjs`)* Item sheet → the focus fields end with **Stacked purposes**. **+ Add a purpose**: *Spirit Focus* → pick *Spell Defense Focus*, Force 3. The grey line reads **formula TN 7 … Enchanting Test TN 12 … first bonding 35 Karma (5 × 7); re-bonding 8 + 9 = 17** (spirit 4 / spell defense 3: 6 + 3 + 3). Change a Force: the line follows. ✕ removes a purpose.
- [x] *(live 2026-12-26, `tests/e2e/stacked-foci.spec.mjs`)* Magic tab → Foci block: the item shows **two rows** (the second says *▸ stacked purpose 2*). Tick *bonded* on the first only: both rows say *not bonded* / *a function … not bonded yet — it works only when completely bonded*. Tick the second: both work. *Active* is one tick for the item; the header counts it as **one** active focus.
- [x] *(live 2026-12-26, `tests/e2e/stacked-foci.spec.mjs`; the banishing half, not conjuring)* Spell Defense (Manabolt at the bonder): the focus dice prompt offers the **spell defense purpose** (3); a conjuring/banish roll offers the **spirit purpose** (4). Spend some: only that purpose's *dice left* drops; both come back at the next Combat Turn.
- [x] *(live 2026-12-26, `tests/e2e/stacked-foci.spec.mjs`)* A stacked focus is offered as a spell **target** once (the item's own purpose), not twice.
- [x] *(live 2026-12-26, `tests/e2e/stacked-foci.spec.mjs`, `tests/e2e/astral-pool-and-objects.spec.mjs`; the dialog opened from code, not the sheet button)* Ward sheet → **Attack This Ward** (see §173 below): the dialog has no attack modes any more — see the astral-object steps.
- [x] *(live 2026-12-26, `tests/e2e/stacked-foci.spec.mjs`; no dice card is posted at TN 4 unless a die explodes, so the one opposed card was not seen)* Magic tab → Conjuring → **🌀 Control a Spirit**: pick the elemental. A shaman challenger gets a warning (*only a mage can try to control an elemental*) and rolls anyway. The focus dice prompt appears for the challenger, and for the controller if you own them. One ⏳ opposed card; both sides roll Conjuring vs the spirit's Force, the controller **+ Charisma**.
- [x] *(live 2026-12-26, `tests/e2e/stacked-foci.spec.mjs`)* Result card, controller ahead: *keeps control … the challenger makes a Drain Resistance Test* with **one** ⚡ button. Challenger ahead: *takes control — n services*, **two** ⚡ buttons and a **🌀 Hand … to …** button; nothing changes until it is clicked, then the elemental's controller/services change. Neither side rolls a success: both ⚡ buttons and *becomes uncontrolled* (an elemental) — nothing is applied. A tie says the book is silent.
- [x] *(live 2026-12-26, `tests/e2e/stacked-foci.spec.mjs`)* Only the two magicians' owners (or the GM) can click the hand-over button.
- [x] *(live 2026-12-26, `tests/e2e/stacked-foci.spec.mjs`; the Attack dialog box stays blank, which reads the active focus: the dice were counted)* **Weapon focus Force (SR3 p.191):** a melee weapon flagged as a focus shows a *Weapon focus Force* field on its item sheet. Set 3 and activate it: its Attack Test's skill dice are 3 higher (not when defaulting, not while inactive). The ward Attack dialog's Force box now defaults to it.
- [x] *(live 2026-12-26, `tests/e2e/stacked-foci.spec.mjs`; failed at first for an item named "Stacked Focus", fixed and replayed the same day)* **Spend Karma → Magic:** the stacked focus from above, with its second purpose unbonded, lists *Bond Stacked Focus — Spell Defense Focus (stacked purpose, Force 3)* at 3 × 3 = 9 Karma. Click it: the purpose's tick on the Foci block turns on and the Karma drops (the ↺ ledger puts it back).

## 172. 🔌 Projecting while jacked in: the Willpower (10) Test (TODO 426 — MitS p.31; reload all clients)
Setup: an Awakened character with a **datajack** in Matrix mode *VR-Hot*; a vehicle whose driver is that character with control mode **VCR** (jacked in, not remote).
- [x] *(live 2026-12-26, `tests/e2e/project-jacked-in.spec.mjs`)* Set the character to **Astral** (Magic tab). A card appears: *Projecting while jacked into the Matrix and jacked into <vehicle> takes a Willpower (10) Test … loses control of the rigger interface … No Magic Loss check is called for*, with a **🎲 Willpower (10) Test** button. Nothing is rolled by itself; only that player (or the GM) can click it.
- [x] *(live 2026-12-26, `tests/e2e/project-jacked-in.spec.mjs`)* Click it: a roll at TN 10 (+ wound modifiers). The result card says *success — the body stays jacked in and the projection is normal*, and for the rigger **the rigger loses control of the vehicle interface**. No successes: *the attempt to project fails*. No Magic Loss button anywhere.
- [x] *(live 2026-12-26, `tests/e2e/project-jacked-in.spec.mjs`)* Matrix mode *AR*, or no VR and no jacked-in vehicle: going astral offers no test. Perceiving (Dual) offers none; neither does coming back from astral.
- [x] *(live 2026-12-26, `tests/e2e/project-jacked-in.spec.mjs`)* A decker in VR (no vehicle): the card offers the test; the result never mentions an interface.
- [x] *(live 2026-12-26, `tests/e2e/project-jacked-in.spec.mjs`)* A jacked-in rigger (the VCR driver) casting a spell, or rolling Assensing from the Magic tab, gets a warning (*spells cannot be targeted through a vehicle's sensors* / *astral perception does not work through a rigger interface*, MitS p.31) and the roll goes ahead anyway.
- [x] Settled by the maintainer (keep the book): the interface is lost when the rigger **does** project (MitS p.31), i.e. after a success — `RiggerProjection.INTERFACE_LOST_ON = 'success'`.

## 173. ⚔ Attacking a ward or a focus in astral combat; a stacked focus as a target (TODO 428, 650 — SR3 p.176; reload all clients)
Setup: a ward (Force 4) on the scene; a mage (Charisma 5) with a bonded, active Power Focus 3; a second mage with the stacked focus from §168 (spirit 4 / spell defense 3, bonded and active); a spirit; a melee weapon focus (Force 5, active) on the attacker.
- [x] *(live 2026-12-24, `tests/e2e/astral-pool-and-objects.spec.mjs`; opened from code, not the sheet's button)* Ward sheet → **⚔ Attack This Ward**: the dialog asks for the **attacker** and a *Weapon focus Force* box only (no Sorcery / unarmed modes). The ward's owner and the GM get a whispered *attacked!* card.
- [x] *(live 2026-12-24, `tests/e2e/astral-pool-and-objects.spec.mjs`; the 7 + 4 dice and the TNs; not a spirit)* *(live 2026-12-26, `tests/e2e/astral-leftovers.spec.mjs`; the spirit: Force 6 + ward 4 dice; the dice card only appears when a die explodes, not seen)* One ⏳ opposed card: the attacker rolls **Charisma** (+2 dice with a Force 5 weapon focus — blank box reads the active one; a spirit rolls its **Force**) at TN = the ward's Force; the ward rolls its Force at TN = the attacker's Charisma. No pool dialogs (only Karma, p.176).
- [x] *(live 2026-12-24, `tests/e2e/astral-pool-and-objects.spec.mjs`)* Attacker wins by n: the card offers **🩸 Take n Force off the ward** (the ordinary Assign Damage button — owner/GM only); nothing is written until it is clicked. At Force 0 it also offers **💀 Charisma Test vs 8** (twice the original Force 4): the attacker's own roll; one success says the ward is destroyed.
- [x] *(live 2026-12-24, `tests/e2e/astral-pool-and-objects.spec.mjs`; a mage and an unlinked goon; not a spirit)* *(live 2026-12-26, `tests/e2e/astral-leftovers.spec.mjs`; the spirit: its Force is written down directly, no temporary-loss flag, so nothing gives it back by the hour)* The ward wins by n: **↘ Reduce <attacker>'s Magic by n** (a spirit: Force) — clicking sets the temporary-loss flag (the banisher's, regained 1/hour). A tie: "neither side gains ground".
- [x] *(live 2026-12-24, `tests/e2e/astral-pool-and-objects.spec.mjs`; not a stacked focus)* *(live 2026-12-26, `tests/e2e/astral-leftovers.spec.mjs`; the stacked focus at its highest Force; the return next Combat Turn was not replayed for an astral attack)* Foci block → a bonded focus now has a **⚡ Attack** icon: the same flow against the focus's Force (a stacked focus: its **highest** Force). Winner's net: **🔮 Take n Force off …** (cumulative; it comes back at the next Combat Turn); at Force 0, the destruction test, and a success offers **Destroy the enchantment**.
- [x] *(live 2026-12-24, `tests/e2e/astral-pool-and-objects.spec.mjs`)* Magic taken by the ward lowers the Magic Attribute and the Spell Pool; **−2 for now ↺** under Magic on the sheet gives back a point a click and disappears at none.
- [x] *(live 2026-12-26, `tests/e2e/astral-leftovers.spec.mjs`)* End the fight: the Magic is still down. At Magic 0 the backlash posts *is disrupted* with the Magic Loss check.
- [x] *(live 2026-12-26, `tests/e2e/astral-leftovers.spec.mjs`; the button named the wrong Force at first, fixed and replayed the same day)* A Manabolt cast at the stacked focus (§163 flow): *Resists with Force 4* — its highest purpose, not the primary's own Force; Deadly destroys it, L/M/S take 1.

## 174. 🔮 Magical groups: finding one, resources, dues and patrons (TODO 389 — MitS pp.64-66; reload all clients)
Setup: the GM tools → **Magical Groups**. Three characters: an Awakened one with Magic 5 and an *Etiquette* skill, a mundane one, and a GM-owned mage. A world date set with 📅 (e.g. 2061-01-10).
- [x] *(live 2026-12-25, `tests/e2e/magical-groups.spec.mjs`)* **🔎 Find a group…** — pick the Awakened seeker: the dice box fills with the Etiquette rating and the line reads *TN 12 − Magic 5* (7); set Useful contacts to 2 and it reads TN 5 (never under 2). Pick the mundane seeker: *no Magic modifier* (TN 12).
- [x] *(live 2026-12-25, `tests/e2e/magical-groups.spec.mjs`)* **🎲 Roll** rolls Etiquette (Magical) at that TN on a card (no wound modifiers). Type the successes and **Post the result**: *4 successes → 15 days*, *7 → 9 days* (rounds up), *0 → 60 days wasted for no result*. Tick **Knows a name or a member** and 3 successes reads 10 days (base 30). Cancel posts nothing. Nothing is saved anywhere.
- [x] *(live 2026-12-25, `tests/e2e/magical-groups.spec.mjs`)* **🎲 Random group…** → pick a type → **Roll**: Edit opens a **new** group (title *New magical group*) with members-with-no-sheet set to the rolled size, a resource level, strictures (a Dedicated group always carries *Belief*; a Conspiratorial one always *Oath*), a patron box ticked on the Patron table's roll, and Notes saying what was rolled. **Cancel**: nothing is created. **Save**: it appears in the list.
- [x] *(live 2026-12-25, `tests/e2e/magical-groups.spec.mjs`)* Edit a group: set **Resource level** *High*, give it 10 members (use *Other members*); its card reads *High resources · library/lodge 1D6+6 · materials −25% · dues 1,000¥*. Type **250** in dues: the card says *(set by hand)*. Tick **patron**, give a name and leave *Picks up the resources*, set dues back to 0: the card reads dues 0¥ and a 🏛 Patron line with the services owed.
- [x] *(live 2026-12-25, `tests/e2e/magical-groups.spec.mjs`; the ↺ keeps nuyen earned since; blanking the date saves, a month passing after it was not played)* **Join…** with that group: the dues field shows the computed amount; **Admit** charges 3 Karma and that nuyen (ledger line, ↺ undoes it) and stamps **Next dues due** one month on — visible and editable in Edit; blank it and nothing is billed.
- [x] *(live 2026-12-25, `tests/e2e/magical-groups.spec.mjs`; the clock moved from code, one member with a sheet)* 📅 **+1 month**: the due list gains *🔮 <group> — dues ¥1,000 × 1 month each* with one tick per member who has a sheet. **Confirm** charges each ticked member through the ledger and the group's date moves one calendar month on. Untick everyone: the group keeps waiting. Skip two months with **Set date**: the row reads *× 3 months* and the charge is three months.
- [x] *(live 2026-12-25, `tests/e2e/magical-groups.spec.mjs`)* A member's Magic tab lists the group with its resource level, dues and 🏛 patron.

## 175. 🌌 The calendar moves astral projection and sunrise/sunset (TODO 387 — SR3 p.173, p.186; reload all clients, **full Foundry restart** — actors gained `astralSince`)
Setup: a mage set to **Astral** on the Magic tab *after* the restart (that stamps the world time), a shaman's summoned nature spirit on the scene, the world date at 2061-01-10 05:00. World settings → System: **Sunrise** 6, **Sunset** 18 (change them to see the default and the range).
- [x] *(live 2026-12-25, `tests/e2e/astral-clock.spec.mjs`; Confirm at 2 h)* 📅 **+1 hour**: a *🌌 The clock moved on* dialog offers the projector **+1 h** (editable, ticked). **Leave as it is** changes nothing. Repeat and **Confirm**: the Magic tab shows *1 h away*, a card says so, and the Essence Attribute is untouched.
- [x] *(live 2026-12-25, `tests/e2e/astral-clock.spec.mjs`)* Moving 90 minutes adds 1 h and carries the part hour: the next 30 minutes adds another. Type a number into the hours box before Confirming and that is what is added. Hours typed with the **+1 h** button are not counted twice.
- [x] *(live 2026-12-25, `tests/e2e/astral-clock.spec.mjs`; an insect spirit was not put there)* The step that passes 06:00 (05:00 → 07:00) also lists the 🌅 nature spirit, ticked, with *Passed a sunrise (sunrise 06:00, sunset 18:00)*. **Confirm** removes the ticked spirit (token and actor) and posts the 🌅 card; unticked spirits stay. Elementals and insect spirits are never listed.
- [x] *(live 2026-12-25, `tests/e2e/astral-clock.spec.mjs`)* **+1 week** lists *7 sunrises and 7 sunsets*; a clock moved **backwards** (Set date earlier) offers nothing.
- [x] *(live 2026-12-25, `tests/e2e/astral-clock.spec.mjs`; core's clock, no calendar module)* Move the clock with Foundry's own time controls (the core clock or a calendar module): the same dialog appears, once, on the GM client that is active — not on the players' clients, and not twice when the 📅 tool moved it.
- [x] *(live 2026-12-25, `tests/e2e/astral-clock.spec.mjs`)* Change the **Sunset** setting to 17.5 and pass 17:30: the sunset is offered. With nobody projecting and no nature spirit, advancing time shows no extra dialog.
- [x] *(live 2026-12-25, `tests/e2e/astral-clock.spec.mjs`)* Setting the mage back to Normal clears the hours (as before) and the stamp: projecting again starts counting from that moment.

## 176. ⚓ Anchoring and anchor foci (TODO 392 — MitS pp.70-73, 45, 169; **full Foundry restart**: the gear model gained `anchor` and two focus kinds; reload all clients)
An initiate (Magic 6, Sorcery 6, Willpower 5, Spell Pool 8) who knows **Anchoring**, with spells *Armor* (Force 5, sustained), *Detect Enemies* or any Detection spell, *Fireball* (instant); a gear item named *Reusable Anchoring Focus (Rating 10)* and another named *Expendable Anchoring Focus (Rating 4)*. A second character who does not know the technique.
- [x] *(live 2026-12-25, `tests/e2e/anchoring.spec.mjs`; not the item sheet's focus kind menu)* The Foci block lists both anchors with the **Magic-tab anchor row**: "empty — no spell linked" and only **🔗 Link a spell…**. The item sheet's focus kind menu offers *Expendable Anchoring Focus* and *Reusable Anchoring Focus*; Spend Karma bonds the reusable Force 10 at **30** and the expendable Force 4 at **4** (not 20 / 8 — the printed table's 2× and 5× are the book's contradiction, see the TODO note).
- [x] *(live 2026-12-25, `tests/e2e/anchoring.spec.mjs`; 5 + 6 in a Force 10 anchor is the amber case)* 🔗 Link *Armor*: the dialog warns when the spells' total Force is above the anchor's Force (try Armor 5 + a Force 6 detection spell in a Force 10 anchor: fine; in a Force 10 anchor with 6+5: amber warning in the notes line, nothing refused). Not bonded: a warning, still rolls. A character without the technique: a warning.
- [x] *(live 2026-12-25, `tests/e2e/anchoring.spec.mjs`; no wound modifier, nor asking for more Spell Pool than there is)* The Linking Test rolls **only** the Sorcery left and the Spell Pool you typed for it, at TN = the spell's Force (plus any wound/sustain TN). Spell Pool for the cast and the test comes off the sheet (it spends what was granted: ask for more than you have and the warning says so).
- [x] *(live 2026-12-25, `tests/e2e/anchoring.spec.mjs`)* A **success**: the card says the spell is stored with N dice, the anchor row now reads the spell and "active — dual-natured", and a **Linking Drain** button appears — no detection spell: Force 10 → **5M**; with a detection spell: its own code, +5 on the Power, and two levels worse. Press it: the ordinary Drain card.
- [x] *(live 2026-12-25, `tests/e2e/anchoring.spec.mjs`)* A **failure**: a dialog asks the dice left and rolls again at **+2**. Fail twice (or press *Give up*): the card offers **both** Drains (the spell's own and the Linking Test's) and the anchor stays empty. All 1s: "the anchor is destroyed" and its row loses the buttons.
- [x] *(live 2026-12-25, `tests/e2e/anchoring.spec.mjs`; the owner as target only; not the Drain roll)* **⚡ Trigger**: pick the owner as target (or, with a detection spell, others). The card rolls the **noted dice** (not the Sorcery rating), the result card is an ordinary spell card for that spell, and the **owner** gets Resist Drain for the spell; the Sustain button is pre-ticked "held by a focus". Wounds on the owner do not change the dice's TN.
- [x] *(live 2026-12-25, `tests/e2e/anchoring.spec.mjs`)* **⏹ Turn off** on the expendable anchor: "used up", the item shows enchantment destroyed; on the reusable one: "link it again", the row is empty again. Turn off an anchor that never went off: it also offers the spell's Drain.
- [x] *(live 2026-12-25, `tests/e2e/anchoring.spec.mjs`; not a combat spell cast at the anchor)* **⚔ Astral defeat**: *Defeated* on an instant spell says it goes off now; on a sustained spell says it is lost and clears the anchor; *Killed* destroys the enchantment. A mana combat spell cast AT the anchor (TODO 423) still works.
- [x] *(live 2026-12-25, `tests/e2e/anchoring.spec.mjs`)* A player who is not the owner (or GM) sees the Drain and sustain buttons disabled.

## 177. 🫥 Possessing (TODO 393 — MitS pp.76-77; **full Foundry restart**: actors gained `system.possession`; reload all clients)
A grade 3 initiate who knows **Possessing**, astral mode *Astral*; a target NPC with Body 6, Quickness 5, Strength 7, a second target who is willing, a third who is a spirit.
- [x] *(live 2026-12-25, `tests/e2e/possessing.spec.mjs`)* Magic tab → **🫥 Possess…**. Leave the defaults and post: the card says "fight it out in astral combat, Stun damage only". Tick *The host is a spirit or a Materialization body*: the card adds the amber "cannot be possessed" line; untick *I am astrally projecting*: another line. Nothing is refused.
- [x] *(live 2026-12-25, `tests/e2e/possessing.spec.mjs`)* Type **4** in the Stun boxes box and press **take the body**: the card states Body 6, Quickness 5, Strength 7 (host) and the possessor's Intelligence, Willpower, Charisma, Reaction ((Q + I) ÷ 2), "+2 to every target number", "Drain is Physical", 3 hours and 4 Stun held. The Magic tab now shows 🫥 *Possessing … 3 hours left*.
- [x] *(live 2026-12-25, `tests/e2e/possessing.spec.mjs`)* With the willing target: no "+2" line. Unconscious: the card says no contest.
- [x] *(live 2026-12-25, `tests/e2e/possessing.spec.mjs`)* Advance the world clock by 3 hours (the calendar tool): **one** "out of time" card appears (not repeated on the next minute), with a Leave button.
- [x] *(live 2026-12-25, `tests/e2e/possessing.spec.mjs`; the Drain card opened, its dice not rolled)* **Leave the body**: the card says the host takes the 4 Stun (button **➕ Put 4 Stun on …** — the GM or the host's owner; it fills the Stun track and warns on overflow), and for the *willing* host a **Drain 9D** button (Magic + grade, Deadly, Stun, Willpower) — absent for an unwilling one. The possessor's block returns to normal. A player cannot press the host's buttons.

## 178. ✨ The metamagic extras (TODO 394 — MitS pp.74, 75, 78, 83, 89, 106-107, 133-134; **full Foundry restart**: sustained spells gained `quickenedTattoo` / `castCentering`; reload all clients). Also the **live pass TODO 394 asks for on 379** (centering, shielding, reflecting, quickening, invoking, masking, cleansing, divining — none of it has been walked in Foundry)
An Adept initiate who knows Centering (Athletics free, Ranged Combat learned), with Attribute Boost (Body) and a creative skill; a Hermetic magician initiate (grade 4) who knows Centering, Quickening, Invoking, Masking, Sacrificing, **Tattoo quickening**, with Sorcery, Conjuring, Enchanting, Tattooing; a ward made by a grade 4 initiate.
- [x] *(live 2026-12-25, `tests/e2e/metamagic-extras.spec.mjs`)* Adept: let a boost lapse (advance the turns). The "lapsed" card is followed by a **🧘 Center against the Drain** / **⚡ Resist it without centering** pair (for a non-adept, the Drain card appears at once). Center: the Centering dice roll at TN = the Drain Power, then the Drain card says "🧘 Centering: N successes — every 2 add 1". 
- [x] *(live 2026-12-25, `tests/e2e/metamagic-extras.spec.mjs`; not a magician's note)* **🎲 Open Test…** (Magic tab) shows "half Centering dice, rounded up" (Centering 5 → +3), adds them to the skill dice, and prints the highest die; a magician gets no bonus and a note.
- [x] *(live 2026-12-25, `tests/e2e/metamagic-extras.spec.mjs`; Reach bought, not Armor or Body)* Conjure a Force 4 fire elemental, then **Invoke the great form**: the dialog offers grade ÷ 2 points (grade 4 → 2) for Armor / Body (1 each) and Reach (2); the card lists the bonus, the type's perks ("uses its powers on 4 targets at once", "radius 4 m"…). A *watcher/ally/ancestor* spirit shows "No great form" instead of the button.
- [x] *(live 2026-12-25, `tests/e2e/metamagic-extras.spec.mjs`; Karma 5 typed, the row and both cards)* Cast a sustained spell with Centering against Drain (note the successes). Press **✦ Quicken** on it: the window says those successes go to the second Drain test; with Tattoo quickening known, a *tattoo* tick; pay the Karma: the card says dispel Force = Karma (**twice** for a tattoo), and the second Drain card carries the Centering line. The sheet row shows ✦ nK (🖋 for a tattoo).
- [x] *(live 2026-12-25, `tests/e2e/metamagic-extras.spec.mjs`)* **🚧 Barrier** on that quickened row: a Force prompt, then a two-corner opposed card (Karma vs the barrier's Force); more successes = "passes", a tie = "destroyed".
- [x] *(live 2026-12-25, `tests/e2e/metamagic-extras.spec.mjs`)* **🖋 Tattoo quickening…** with Force 6: the notes say 3 units of radicals, ink TN 3, 10 days; 3,600 cm², 36 days. Roll each step: the days are base ÷ successes (twice with none; all 1s ruin the tattoo).
- [x] *(live 2026-12-28, `tests/e2e/metamagic-extras.spec.mjs`)* **🩸 Sacrifice…** a Force 9 spell, 4 boxes: the card says it drains as **Force 5**; kill a donor with Essence 6: 3 more. The button posts the Drain card at that Force (Physical only if still above Magic). Learning *Sacrificing* from a spirit or by astral quest warns; with no group it warns.
- [x] *(live 2026-12-25, `tests/e2e/metamagic-extras.spec.mjs`; not the deliberate masking roll)* **👁 See through masking…** with *Ward Force* 5 and the ward grade 4 vs a grade 1 viewer: Magic vs TN 5, needs 3 successes. A normal masking card now has a line about foci and spells beyond the grade in Force still showing. An Assensing result (1+ success) has a **🎭** button that opens the same window.
- [x] *(live 2026-12-25, `tests/e2e/metamagic-extras.spec.mjs`; Reflecting in `magic.spec.mjs`; the quickened row not re-read after a world reload)* **379 live pass:** cast with Centering for success/penalty/Drain (the Centering card first, then the cast); declare Shielding then cast at the shielded ally (TN +); Reflect a spell back; Quicken and reload the world (the quickened row survives); Invoke; Cleanse a count of 1; Divine (the GM gets a whisper). Note anything that is not what MitS pp.70-79 say.

## 179. 🫥 Invisibility against every sense (TODO 357 — SR3 p.195, p.282; M&M p.18, p.75, p.79; **reload all clients**, no restart; open the Vision test scene)
Four tokens on the scene: **Mage** (casts Invisibility on **Sam**), **Sam**; viewers: **Troll** (natural thermographic), **Rigger drone** (vehicle) and a **Samurai with Cybereyes**, **Adept/mage in Dual Natured**, and a human with **Eyes, Ultrasound** and one with a **Thermosense Organs** bioware item (M&M p.75). Use the GM seat.
- [x] *(live 2026-12-25, `tests/e2e/invisible-senses.spec.mjs`; read from Foundry's own visibility test, not by eye)* Sustain Invisibility on Sam: Sam gets the core Invisible status only. As the **Troll** (natural thermo): Sam is **not** shown. As the **drone** and as the **Cybereyes** samurai: Sam **is** shown (mana illusion, p.195).
- [x] *(live 2026-12-25, `tests/e2e/invisible-senses.spec.mjs`)* Re-cast as **Improved Invisibility**: the Improved Invisibility status appears too; the drone and the Cybereyes samurai now do **not** see Sam. A token with a worn **thermographic goggles** item behaves like the drone (technological thermographic sees plain, not Improved).
- [x] *(live 2026-12-25, `tests/e2e/invisible-senses.spec.mjs`)* As the **Dual Natured** viewer (astral vision): Sam shows as an aura under **both** spells (the aura is still visible, p.195). A drone or vehicle under Improved Invisibility has no aura, so astral sight does not show it.
- [x] *(live 2026-12-25, `tests/e2e/invisible-senses.spec.mjs`)* As the **Ultrasound** viewer (within 50 m): Sam shows under **both** spells (M&M p.18 — the spell fools sight, ultrasound builds the picture from sound).
- [x] *(live 2026-12-25, `tests/e2e/invisible-senses.spec.mjs`)* As the **Thermosense** viewer: Sam shows within **10 m** under both spells (M&M p.79 — not vision) and not beyond; the token config lists a *Thermosense (SR3)* detection mode with range 10 that you can edit.
- [x] *(live 2026-12-24, `tests/e2e/spells-in-fights.spec.mjs`)* Attack Sam from the **Troll** with a ranged weapon: the GM's TN window has a **Blind fire** row, **ticked**, **+8**, tagged "invisible target", its note naming Sam and the spell. Untick it: the TN drops by 8 (the GM can always override).
- [x] *(live 2026-12-24, `tests/e2e/spells-in-fights.spec.mjs`; cybereyes)* Attack Sam from the **drone's** or the **Cybereyes** samurai's gun under plain Invisibility: Blind fire is **not** ticked (note: technological sight sees through it). Under Improved: ticked, +8.
- [x] *(live 2026-12-25, `tests/e2e/spells-in-fights.spec.mjs`)* Attack Sam as the **Ultrasound** viewer: the row is ticked at **+4** (halved), and the TN field moves by 4, not 8. Same with a weapon carrying an **Ultrasound Sight** mod. As the Dual Natured viewer: not ticked. As the Thermosense viewer alone: +8.
- [x] *(live 2026-12-25, `tests/e2e/spells-in-fights.spec.mjs`)* Attack someone who is **not** invisible: the Blind fire row is present but unticked at +8; casting a spell at Sam shows no pre-tick.
- [x] *(live 2026-12-25, `tests/e2e/spells-in-fights.spec.mjs`; a drone does not fight)* **Melee:** with Sam invisible, a melee attack from the **Troll** opens the melee window with a **Blind fire** group: the attacker's figure is **4** (half of +8, p.123), the defender's 0; the TNs move with the typed figures. From the **Ultrasound** viewer the figure is **2**. Not filled for a Cybereyes/drone fighter under plain Invisibility, nor for a Dual Natured one. If Sam attacks the Troll, Sam's own figure is 0 and the Troll's is 4. Change either number: the TN follows.
- [x] *(live 2026-12-25, `tests/e2e/spells-in-fights.spec.mjs`; who sees whom in `invisible-senses.spec.mjs`)* **Silence:** sustain **Silence** (the SR3 physical spell) on Sam: Sam gets the *Silenced* and *Silenced (physical spell)* statuses. The **Ultrasound** viewer with *Eyes, Ultrasound*, and the one with worn *Ultrasound Goggles*, both **lose** Sam. Drop it: both statuses clear and Sam shows again. Repeat with **Mana Silence** (a spell you add by name): only *Silenced* appears; the Eyes, Ultrasound viewer loses Sam, the goggles viewer **still sees** Sam. Under Silence + Invisibility, an attack from the Eyes, Ultrasound viewer is +8 Blind Fire (no ultrasound), while the goggles viewer under mana Silence is +4.

## 180. 🐛 Insect spirits, complete (TODO 312 — MitS pp.127-137; **full Foundry restart**: character/NPC gained `system.insectPotency`; reload all clients)
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`)* Insect shaman (totem Wasp, Magic 5, Willpower 4, Charisma 4, Conjuring 6). The Initiation block on the Magic tab shows **🐛 Insect Potency**: **🎲 Starting Potency** rolls 1D6 / 2 rounded down into the box (0-3); type 2 by hand and it persists across a reload.
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`; summoned by the shaman's player, the warning at Potency 0)* Summon dialog (as GM): pick **Ant Spirit — Worker**. A **Worker's skill** box appears; type *Build/Repair*, Force 4, Summon, Confirm. The NPC has a skill item *Build/Repair* at rating 4, Karma Pool 2, the card names Incubation 4 weeks and quotes the Skill power. With Potency 2 and Magic 5 summon 20+ workers' worth (or lower Potency to 0): the amber **before the Queen, a shaman controls at most Potency x 10** warning appears and Summon still works.
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`; the card's ✦ Invoke not pressed)* Pick **Ant Spirit — Queen** at Force 5: the dialog says *great form, use Invoke*, **only true-form** is possible (the flesh option is gone), and with no Invoking on the shaman an amber warning names Invoking. Summon, Confirm: **Ant Queen F5** B10 Q11 S11 Reaction 15, Karma Pool 4, powers include Summoning, Compulsion, Share Minds, Animal Control (Ants); the card quotes Compulsion and Share Minds. A second Queen warns *only one Queen*.
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`; a Roach or Mosquito Mother not summoned)* **Beetle Mother** (Roach and Mosquito too): Force 5 on a Charisma 4 shaman — the Drain preview reads **Force 5 counted as 8** (Serious/Deadly, Physical if 8 > Magic) with TN 8, and the Drain card's TN is 8. The card says investiture **10 days**; a **Mosquito or Roach male** is also 10 days; an Ant soldier F5 is 5 weeks.
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`)* Solitary shaman (totem Beetle, Magic 2, Willpower 2, Potency 1): the fifth male warns *(Magic + Willpower) x Potency = 4*; with a Mother present it does not, but a spirit stronger than the Mother warns *her own Force*.
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`; the 💀 button on an ant soldier's card; until this run the female Mantid had no weakness)* **Firefly Spirit — Female** is listed and reads the male's numbers. **Mantid Spirit — Female**: flesh only, no true-form; choose a host (Body 4, Quickness 5, Strength 3), Force 3, Summon, Confirm: B7 Q8 S6, Reaction 5 (normal), **no Transformation Table** (the card says she keeps human form, with aura masking and the host's memories), Karma Pool 4, weakness only Vulnerability (Insecticides). A **💀 host dies** button on the card is GM-only (a player sees it greyed); the GM click marks the host dead.
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`; rating 0 from an uninitiated shaman, not a Queen's Spirit Energy)* Flesh-form **good merge** (net 5+, try a host with Willpower 6 vs Force 2): the spirit actor carries `auraMasking` and a masking rating (the Queen's Spirit Energy, else the shaman's grade).
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`)* **🐛 Hive / nest…** (Magic tab) lists the pre-Queen limits and, per Queen/Mother, daily points and caps (hive) or daily Force and the Mother-birth days (solitary). Type a **Spirit Energy** on a Queen, Save: it persists and the posted card uses it. Count of spirits and flesh-forms looks right.
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`; no good merge in that hive)* **☠ She falls…** posts a card: the shaman is mundane, Mental Flaws = her Spirit Energy in points, and each hive spirit's Force Test (TN twice Force + SE; good merges Force + SE). A passed one has a GM-only **Make it a free spirit** button: click it and the spirit gets `free`, Spirit Energy 1 and a 1D3 count of free powers (flags), plus a chat roll. Nothing is deleted.
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`)* **🦟 Mosquito feeding…**: pick a Mosquito spirit and a victim; the card shows Force vs unaugmented Body and the boxes (net successes). **🦗 Mantid cycle…** with Force 6 / SE 2 / males 3, 4, 4: consumed 8, males left 0, 0, 3, hours 11, may invest 16 Force, plus a 2D6-weeks roll.
- [x] *(live 2026-12-28, a full Foundry restart: a Roach spirit's form, type, Force and incubation read the same; the other flags are kept the same way, not set for this check)* Reload the world: the incubation (`incubation`, `incubatingUntil`) and every flag above are still on the spirit. Note anything that is not what MitS pp.127-137 say.

## 183. 🍀 Good Karma from Magic in the Shadows (TODO 219 — MitS pp.44-45, 58, 65, 77, 98, 100, 104, 110-116; reload all clients, no restart)
The **Magic** section of **Spend Karma** now lists every Good Karma use in MitS. Use a character with Good Karma 100+, Magic 5, Charisma 4, a *Full Magician*, with Conjuring, a sustained spell, an enchanted focus and a summoned elemental; and a mundane with 20 Karma.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`)* **Rows exist.** As the magician: *Initiate to grade 1…*, *Quicken …* (only with the quickening technique and a sustained, un-quickened spell), *Watcher spirit…*, *Bind <elemental> as a site guard*, *Ally spirit…*, *First bonding: <focus>*, *Become a serviteur*. As GM there is also *Join a magical group… (GM window)*. *Give Good Karma to a free spirit…* shows only once a spirit has the `free` flag (GM can set it: `game.actors.getName('…').setFlag('The2ndChumming3e','free',true)`). An Adept sees no watcher/guard/ally rows.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`)* **Initiate / Quicken / Join** open the windows that already charge Karma (§178 for quickening). Cancel each: nothing is spent.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`)* **Watcher:** 5 weeks, 3 units → preview *2 Karma + 3 units (3,000¥)*; Pay: Karma drops by 2, a card says so, the nuyen is NOT deducted. 📒 shows *Watcher for 5 weeks*; **↺** refunds 2.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`)* **Guard elemental:** the row costs its Force. Pay: Karma drops by the Force; the spirit gets flags `guard`, `guardUntil`; the Magic tab's *N / Charisma elementals bound* count drops by one. As GM click the 📒 ↺ on that line: the undo lists the refund AND *<spirit>: guard → false*; tick both, Undo — the Karma returns and the spirit counts against Charisma again (also when the buyer is a player who does not own the spirit).
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`)* **Serviteur:** 10 Karma, the actor flag `serviteur` is true and the row is gone; ↺ restores the Karma and clears the flag.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`)* **Ally design** (*Design a new ally…*): Force 4, 3 forms, Strength 7 → preview **47 Karma · complexity 9 (TN 9, 18 days at one success)** (the book's Carter). Karma Pool 5 on Force 2 shows an amber "over twice the Force". *Just post the plan* charges nothing; *Pay* charges 47 and the card says 1 Magic Point is given up and no actor is made.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`)* **Ritual of change:** Force 4, Body 4 → 6 → **9 Karma, TN 6, 4 days, 4,000¥**; adding a skill 3 → 4 makes it 12 Karma, TN 7. *Plan only* charges nothing.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`; the two gifts came from two clients at once)* **Free spirit gift:** as the full magician give 3 → pays 3; as the mundane give 3 → pays **9** (3:1); tick *ritual succeeded* → pays 6. The card shows the spirit's balance and a **GM: the spirit spends its Good Karma…** button — a player sees it disabled. Two gifts from two clients at once both land (check `flags.The2ndChumming3e.spiritKarma`).
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`)* **Spirit spends** (GM): with Force 5, SE 3 and 18 Karma, *Force 5 → 6* costs 18 and SE drops to 2; with only 16 it converts 2 SE (SE 0). *Karma Pool* costs 10. *Spirit Energy* is greyed at SE = Force. The card says the Attributes are the GM's to raise.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`)* **First bonding:** on a fresh Power Focus Force 3 the row reads 21. Tick *virgin telesma*, 3 units + 3 materials, 1 orichalcum, 4 successes: **21 − 2 − 4 − 1 − 2 = 12**; ask *I pay 5* → you lose 5, the card says the enchanter pays 7. The focus is bonded afterwards; a stacked focus bonds every purpose at once. ↺ restores the bond flags.
- [x] *(live 2026-12-25, `tests/e2e/good-karma-spirits.spec.mjs`; seen for a watcher; the others share its code or its words)* Anything short of Karma warns *charged anyway, GM's call* instead of refusing, in every dialog above.
## 181. 🚀 Rockets and missiles, closing TODO 233 (SR3 p.111, p.120, p.149, p.280-281; **full Foundry restart** after `npm run packs:build`/`packs:install` with Foundry closed; reload all clients)
Walk **§127** (the six core rounds on the IWS Multi-Launcher) first, then:
- [x] *(live 2026-12-25, `tests/e2e/rockets.spec.mjs`; the range row read from the player's window, not the GM's)* The Rocket/Missile table (p.120): HE/AP rockets scatter 2D6, **AV** falls off 8 a metre; the card's blast circle for a 16D HE round is 16 m, for AV 2 m. Open the Ranged GM window for a rocket: the range row is the 150/450/1200/3000 set, TN 4/5/6/9.
- [x] *(live 2026-12-25, `tests/e2e/rockets.spec.mjs`)* Fire a **missile** (Intelligence 3-4) at a vehicle token inside the template: the dialog offers the vehicle by name with its Signature as the TN (+2 in a city), and the Intelligence dice tick (editable). A rocket (no Intelligence) shows neither row.
- [x] *(live 2026-12-25, `tests/e2e/rockets.spec.mjs`)* The card says the round arrives on **Phase 1 of the last Initiative Pass** (p.120). Nothing is applied: the GM clicks the wound boxes.
- [x] *(live 2026-12-25, `tests/e2e/blast-vehicle-sling.spec.mjs`; the AV half in `rockets.spec.mjs`)* Soak a vehicle caught in an **HE** blast: half the Power and a Level down (p.149); an **AV** blast keeps Power and Level and halves the armour. A person caught by an AV blast resists it as any explosion.
- [x] *(live 2026-12-25, `tests/e2e/blast-vehicle-sling.spec.mjs`)* 🧱 behind a wall that falls: AV meets half the Barrier Rating, AP double; a vehicle behind it takes (Power − Barrier) ÷ 2.

## 182. 🚀 The named launchers and rounds (TODO 365 — CC p.27-28, SotA2064 p.34; **full Foundry restart**: the ammunition model gained `specialFor`, `scatterBonus`, `targetMod`, `designator`; reload all clients)
After `npm run packs:build` (Foundry closed) and a world migration run (0.10.0 ships the Great Dragon / Vogeljager recategorisation).
- [x] *(live 2026-12-25, `tests/e2e/rockets.spec.mjs`)* Compendium *CC Ammunition* lists eight rounds: Arbelast II MAW Rocket, Ballista Mk I/II/III, Great Dragon ATGM Missile, M79B1 LAW Rocket, Vogeljager Missile (anti-air) and (ground target). Each carries its printed Damage, Blast, Weight, Availability, Cost, 1-J.
- [x] *(live 2026-12-25, `tests/e2e/rockets.spec.mjs`)* 🛒 **Buy ammo** on the **Ballista** offers exactly its three rounds; on the **IWS**, **Spike** or **Aztechnology Lasher** exactly the core six; on the **Arbelast** only its rocket; on the **M79B1 LAW** and the **Briefcase Rocket** the LAW rocket; on the **Great Dragon** its missile; on the **Vogeljager** its two profiles. ↻ Reload lists the same.
- [x] *(live 2026-12-25, `tests/e2e/rockets.spec.mjs`; new copies, not migrated old ones)* Open the **Great Dragon ATGM** and **Vogeljager Man Portable** (old copies too, after the migration): category **MisLn**, they roll **Launch Weapons** (Intelligence), and take part in the rocket flow.
- [x] *(live 2026-12-25, `tests/e2e/rockets.spec.mjs`)* Fire the **Arbelast** rocket (15D HE): scatter on the card reads 2D6 **+ 2** (compare several shots: the raw scatter is never below 4); fire the **M79B1** (12D, +2 too). Ballista Mk I/II/III: 14D, circle 2 m, plain 2D6; Mk II adds 6 dice, Mk III 5, and Mk III's card says it must be directed by a designator.
- [x] *(live 2026-12-25, `tests/e2e/rockets.spec.mjs`; the 4 m circle is 2 m each way)* **Vogeljager (ground target)**: the dialog's TN carries **+4** with a note; 8D and a 4 m circle (−2 per half metre). **Anti-air**: 14D, 7 m circle, no modifier.
- [x] *(live 2026-12-25, `tests/e2e/rockets.spec.mjs`)* **Briefcase Rocket**: the range note halves (75/225/600/1500 m bands) and so does the minimum range: the warning appears under **10 m**, not 20 (maintainer, 2026-12-16). Every other missile launcher still warns under 20 m.
- [x] *(live 2026-12-25, `tests/e2e/rockets.spec.mjs`; new copies, not migrated old ones)* Open the **Arbelast, Lasher, M79B1, Spike, Briefcase Rocket and IWS** items: skill **Launch Weapons**, attribute **Intelligence**, and the description names Launch Weapons (an old owned copy after the migration too).
- [x] *(live 2026-12-25, `tests/e2e/rockets.spec.mjs`)* Every card of these launchers carries the **launch exhaust** line (1 m by 12 m, 12M, −1 per metre; the **LAW** and the **Briefcase Rocket** 1 m by 10 m, 10M). Nothing is applied.
- [x] *(live 2026-12-25, `tests/e2e/rockets.spec.mjs`)* Fire the **M79B1 LAW**, the **Spike** or the **Briefcase Rocket**: the card says it is spent. Load or fire it again: a dialog asks *Fire it anyway?* / *Load it anyway?* — No stops, Yes puts it back in service. A reusable launcher (Lasher, Great Dragon) never asks.
- [x] *(live 2026-12-25, `tests/e2e/rockets.spec.mjs`; the LAW at a typed TN 8, not a Signature 7 vehicle)* Let the roll explode (TN 7+ missile at a Signature 7 vehicle): the card after the explosion still scatters with the bonus and shows the exhaust line.

## 184. 🏃 Movement on every test, Athletics (Running), Interception (TODO 390 — SR3 p.108; reload all clients, no restart)
Give a token Quickness 5, then walk through each step with its movement set on the sheet's **Movement** box.
- [x] *(live 2026-12-23, `tests/e2e/movement.spec.mjs`; the 🏃 note and the hand-edited number not checked)* **Skill roll:** declare *Running*, open a skill roll: the TN starts at **8** (4 + 4) with a 🏃 note; *Walking* starts at **5**; *Stationary* and *not declared* at 4. Edit the TN by hand and roll: your number is used.
- [x] *(live 2026-12-23, `tests/e2e/movement.spec.mjs`)* **Attribute roll** (click an attribute): the same, 8 / 5 / 4.
- [x] *(live 2026-12-23, `tests/e2e/melee-options.spec.mjs`; the changes read, not the +4 / +1 text)* **Melee, GM window:** the **Movement** row sits under *The fight*. Declare the attacker *Running* and the defender *Walking*: the row preselects both and the two TNs read **+4 / +1**. Tick *Rough or difficult ground*: **+6 / +2**. Set both selects to *not moving*: back to the plain TNs.
- [x] *(live 2026-12-23, `tests/e2e/melee-options.spec.mjs`, with *gmApprovesTN* off)* **Melee, no window** (NPC against NPC, or *gmApprovesTN* off): the TNs carry each declared mover's figure and the card shows a 🏃 line ending *(already in the target numbers)*.
- [x] *(live 2026-12-23, `tests/e2e/foci.spec.mjs`: with the GM window off for the first half; not a touch spell)* **Spell, touch or personal:** declare the caster *Running* and cast: the TN note says *running +4 (p.108)*. A ranged spell with the GM window: the caster's *Attacker running* row is ticked, and the note does **not** add a second +4.
- [x] *(live 2026-12-23, `tests/e2e/movement.spec.mjs` trained, `tests/e2e/melee-options.spec.mjs` from the sheet and untrained; the wound modifier not checked)* **Athletics (Running):** press 🏃 Sprint with a character trained in Athletics (Running): one Complex Action charged, a roll against 4 (with the wound modifier), then a card stating *Quickness +N* and the walk, run and per-pass metres. The sheet's Quickness and movement box do not change. With no Athletics skill the card header says *defaulting to Body* and the TN is 8.
- [x] *(live 2026-12-23, `tests/e2e/melee-options.spec.mjs`: Yes and No, bare hands and a knife in hand, darkness ignored; the Open combat steps panel not looked at)* **Interception:** press 🛑 Intercept as the one who stands still; pick the passer. A dialog offers *Declare Full Defense* (No leaves them as they are). The melee card shows the 🛑 Interception line, the attacker's TN is **4** plus Reach, movement and wounds only, and **no** Complex Action appears in the Open combat steps panel or the action ledger. Weapon ready: its skill; nothing ready: Unarmed.
- [x] *(live 2026-12-28, `tests/e2e/half-done-odds.spec.mjs`)* A token that takes damage from the Interception is **not** stopped by the system (the card says so; the GM moves it).

## 185. 💳 Credstick grades limit a payment (TODO 391 — SR3 p.239; reload all clients, no restart)
Give a character a **Standard Credstick** from the gear compendium, then 🛒 Buy gear:
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* A ¥4,000 item: the 💴 Pay dialog shows no card warning. A ¥5,000 item: still none (the limit is inclusive).
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* A ¥6,000 item: the dialog says *the best credstick carried is standard (up to ¥5,000)... needs a silver stick (up to ¥20,000)* and still lets you pay; Pay works, and the paid card repeats the 💳 line.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* Add a **Silver Credstick**: ¥6,000 and ¥20,000 pass quietly, ¥25,000 warns for gold. A **Gold** stick covers ¥150,000, not ¥250,000 (platinum). An **Ebony Credstick** never warns.
- [x] *(live 2026-12-28, `tests/e2e/shop-and-orders.spec.mjs`)* Put the best stick in **storage**: it stops counting. Carry a **Cert. Credstick** with a standard one: no warning at any price. A character with **no** stick is never warned.
- [x] *(live 2026-12-28, `tests/e2e/fight-and-care-odds.spec.mjs`)* A 📦 delivery (GM, in session): the paid card carries the 💳 line the same way; nothing is refused anywhere.

## 186. 🪃 The Sling Launcher ranges and scatters as an aerodynamic grenade (TODO 413 — CC p.13, SR3 p.119; reload all clients; no restart)
Setup: a scene with the attacker's token and room to place a blast 30+ m away; a character with Projectile Weapons, Strength 4 or more, the **Sling Launcher** (CC projectiles) and a few grenades; a second and a third character for anchors.
- [x] *(live 2026-12-25, `tests/e2e/sling-launcher.spec.mjs`)* Roll the Sling Launcher from the sheet: instead of the single-target window a **payload and anchors** dialog opens, then the blast template follows the cursor.
- [x] *(live 2026-12-25, `tests/e2e/sling-launcher.spec.mjs`)* Pick a grenade as the payload: the Damage Code fills and locks. After the throw the grenade's quantity is one fewer (ammunition tracked), and the card shows its blast, scattered.
- [x] *(live 2026-12-25, `tests/e2e/sling-launcher.spec.mjs`)* Pick *Another object* with no Damage Code: the card says it lands where it scatters, a 1 m mark is drawn, and no one is asked to resist. With a Damage Code typed: a blast of that code.
- [x] *(live 2026-12-25, `tests/e2e/sling-launcher.spec.mjs`; Short and Medium read from the window, all four from the table it uses)* The range note in the roll dialog is the **aerodynamic** row: with Strength 4, Short ≤12 m, Medium ≤20 m, Long ≤80 m, Extreme ≤120 m (not the Sling Shot's 4/8/12/20). Only the *Aerodynamic* grenade type is listed.
- [x] *(live 2026-12-25, `tests/e2e/sling-launcher.spec.mjs`)* Tick **two characters hold the ends** and set their Strengths to 2 and 6: the note says the range uses Strength 2, the target number is **one higher**, and both anchors under Strength 5 are named (warned, not refused). The card label says *two anchors: +1 TN, +1 scatter die*. Roll several: the scatter shows **three** dice, not two.
- [x] *(live 2026-12-25, `tests/e2e/sling-launcher.spec.mjs`)* Let a roll explode (TN 7+, a 6) and 💥 it: the final card still scatters with three dice.
- [x] *(live 2026-12-25, `tests/e2e/blast-vehicle-sling.spec.mjs`)* The **Sling Shot** still rolls as before: Projectile Weapons, shuriken range bands, single target.

## 187. 🔫 Damage to a weapon (TODO 367 — SR3 p.114, p.119, p.124-125, CC p.86; reload all clients; no restart)
Setup: two NPCs with firearms (give one a melee weapon too), a PC with a pistol; the GM logged in; a scene with a grenade thrower.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* A bow, a club, a whip and a staff start at **Barrier Rating 4** in the dialog (Average Material); a pistol and a sword at 6; typing over it works.
- [x] *(live 2026-12-24, `tests/e2e/bursts-weapon-damage.spec.mjs`; opened by its code, not from the 🧰 list)* 🧰 tools list **🔫 Weapon Damage**. Open it: pick an NPC, its pistol, *Called shot at the weapon (ranged)*, Power 5. The preview says **no effect** (Power 5 against 12). Power 6: rating 6 → 5. Power 24: out of action. Record: a card posts, the pistol shows a ⚠ chip, and its sheet shows the banner.
- [x] *(live 2026-12-24, `tests/e2e/bursts-weapon-damage.spec.mjs`; the "rolling it warns" part is not checked)* Hit it again for 6: the preview starts from 5 and ends at 4; at 3 or less the card says **out of action**, the weapon is flagged *needs repair* and rolling it warns (never refuses).
- [x] *(live 2026-12-24, `tests/e2e/bursts-weapon-damage.spec.mjs`; from the banner)* ✔ Repaired on the weapon's sheet (the banner, or the damaged chip): the dialog pre-fills **50% of the weapon's cost**; afterwards the chip and the banner are gone and the next preview starts at 6.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* Choose *Dropped or knocked away* with Power 0: *no damage (CC p.86)*. Type a Power: it reads at the normal rating.
- [x] *(live 2026-12-24, `tests/e2e/bursts-weapon-damage.spec.mjs`: ranged, the player's disabled button, "tires" and Cancel; melee and the soak button in `shock-stun.spec.mjs`)* Fire a ranged attack at an NPC with **Called Shot → Specific sub-target**, component *their gun*: on a hit the card carries **🔫 GM: damage a weapon…** (the target's soak button stays). As a player the button is disabled. A component *tires* shows no such button. Do the same in melee.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* Throw a grenade among two NPCs and a PC: the card has one **🔫 GM** button; its dialog lists each character caught with the Power that reached them, and filling Power follows the pick. Cancel hands the button back.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* Roll the called shot with a 6 at TN 7+ and 💥: the offer is still on the final card.

## 188. 💻 Orthodox cybercombat, the icon rules (TODO 403 — SR3 pp.226-227; **full Foundry restart**: the IC data model gained `orthodoxMatrixCM`; reload all clients; world set to *Orthodox*)
Setup: an Orthodox host (Orange, Security Value 6), a decker with a deck and Attack-S 6, Armor 3, logged on to it; a deployed white or gray IC (a Killer, Rating 5); the GM and the decker's player.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Open the IC's sheet: a **Matrix Condition Monitor** of ten boxes. Click box 3: the badge reads **+2 TN to its tests**; box 1 reads +1, box 6 reads +3, box 10 shows 💥 CRASHED. No dump-shock card appears for the IC.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* The decker's ⚔ Cybercombat targeting the IC: roll it. The result card has **💻 Assign N boxes to the IC's Matrix CM**; the GM clicks it and the IC's monitor fills. A player's click is refused (disabled). A Deadly result says it crashes it; clicking it fills 10 and whispers the GM that crashed IC raises the security tally (SR3 p.212).
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Fill the IC's monitor to 3 and ⚔ Roll Attack from its sheet: the dialog's attack TN is 2 higher than with an empty monitor. Its Damage Resistance Test (the decker hitting it) has no modifier.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Fill the decker's own Matrix CM to box 3 and open ⚔ Cybercombat, 💻 System Test, 🎭 Maneuver: each TN is +2. The Matrix tab badge reads +2 TN (not MDF's table).
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* The IC hits the decker for damage (Light/Moderate/Serious): the result card carries **🧠 Willpower (2/3/5) vs overload**. Only the decker (or the GM) can click it; success says nothing happens, failure posts a Light Stun card with a **Fill 1 Stun box** button, which fills one Stun box on click only.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* A Deadly result shows no overload test, only "crashes the icon outright … dump shock".
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Black IC (Lethal) hitting the decker: no overload button.

## 189. 🎭 Orthodox cybercombat maneuvers and the other offensive utilities (TODO 405 — SR3 pp.221-225; reload all clients; world set to *Orthodox*)
Setup: as §188, plus a second decker on the same host, Cloak 2 / Lock-On 3 loaded on one decker, and Black Hammer 6, Killjoy 4, Slow 5 on the first.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* The decker's Matrix tab has **🎭 Maneuver**; a proactive IC's sheet has one too (disabled for reactive IC). The dialog lists the other icons on the host; the TN fields follow the pick: your TN is *their Sensor − your Cloak*, theirs *your Evasion − their Lock-On* (IC: the host's Security Value), never below 2.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-last.spec.mjs`)* Do **Evade Detection** and win: the card says how many turns (the net), that IC re-detects it in that many turns less 1 per tally point, and offers **Record evading** — clicking it also clears any parry on either icon. Lose or tie: "the maneuver fails". Reactive IC maneuvering warns, not refuses.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Parry Attack**, win by 2, record it: the next ⚔ attack *against that decker* from the opponent pre-fills **+2 TN** with a "Recorded: …" note; after that attack the flag is gone (open the dialog again: no note). An attack from a third icon does not carry it.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-last.spec.mjs`)* **Position Attack**, win by 1: two buttons (−1 TN, +1 Power) for the winner. Record −1 TN: the winner's next ⚔ attack dialog is 1 lower and then spent. Make the *opposing* icon win: the card's heading says it backfires and the bonus goes to them.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* A parry survives the opponent's position attack; either icon's successful evade removes it.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Hacking Pool on a maneuver is capped at Evasion and spent through the pool (check the sheet's pool); the opposing decker's pool field defaults to 0.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* ⚔ Cybercombat now lists **other deckers** beside the IC. Attack the second decker with the Attack utility: a card with their Bod / Armor / Hacking Pool corner, TN from the *Intruding* column (editable via the status select). No overload offered.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Black Hammer** on the second decker: the card adds the ☠ lethal black IC block (their own Body test, Hardening off the Power, jack-out rule). **Killjoy**: the non-lethal block (Willpower, Stun). Pointed at IC instead: a warning, then an ordinary attack.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Maneuver pool cap** (SR3 p.44): against a decker with more Hacking Pool than Sensor, "Its Hacking Pool" tops out at the Sensor dice (lower the Sensor dice and the ceiling follows); typing more spends only the cap.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Slow TNs** (SR3 p.222): pick Slow in the attack dialog → the TN field shows the Security Value (plus your wounds and Matrix CM); the IC's dice then roll against the Slow Rating, not the same number.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Slow** on a proactive IC: a card with both sides' hits; 2 net successes = 1 action lost, text about suppressing (1 Detection Factor). On reactive IC: a warning that it does not work. Slow aimed at a persona: warns and stops.
- [x] *(covered by a unit test, `tests/orthodox-maneuvers.test.mjs`: both costs are Simple)* Each of these costs the decker a **Simple** action in the action ledger (not Complex).

## 190. 🔫 Vehicle weapons recoil (TODO 282 — SR3 pp.151, 153; R3R pp.88, 137, 142; reload all clients, no restart)
Open a vehicle with an **MMG or HMG** vehicle weapon (FA) and a **Small Turret**; link the weapon to the turret on the Weapons tab.
- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`)* Roll the weapon: a **Fire Mode & Recoil** dialog opens. It says the turret halves recoil with no heavy doubling. Pick **FA, 10 rounds**: *Recoil +5*. Change compensation to 2: *+3*.
- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`)* Fire. The target number carries the recoil and the card label says *(recoil +N)*. The FA damage code is staged (Power + rounds).
- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`; a new phase for its driver clears it)* Fire again the same phase: the dialog says rounds already fired is 10, and recoil is larger. A new Combat Turn clears it.
- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`)* Unlink the weapon from the turret: no halving, and the dialog warns *Heavy weapon: 2×*. Pick FA 10 with no comp: *+20*.
- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`)* Link it to a **Pintle Mount** instead: compensation reads 2 and no halving. Add a **Gunnery Recoil Adjuster** (rating 2): not counted on the pintle, and the dialog says so; on the turret it counts.
- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`)* A **vehicle laser** and the **Water Cannon**: no dialog, no recoil. A **railgun** (SS): no dialog.
- [x] *(live 2026-12-28, `tests/e2e/half-done-odds.spec.mjs`)* Cancel the dialog: nothing is spent and no action is charged.

## 191. 🚙 Side-firing fixed mounts (TODO 308 — SR3 p.307, R3R p.136; reload all clients, no restart)
On the vehicle's **Mods** tab, an **External Hardpoint** (a fixed mount) shows a picker: fires forward / rear / side. Turrets and pintles show none.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* Set it to **side** and link an MMG to it. Fire a burst: a card posts saying the recoil is added to Handling, with a **🚗 Driving Test vs Handling N** button and a **💥 Crash Test** button. Nothing was rolled for you.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* Click **Driving Test**: the dialog's Handling and Final TN include the recoil (and keep it if you flip On road / Off-road). Only the driver (or the GM) can click it; another owner sees it disabled. Fail the test (0 successes): the card offers the 💥 Crash Test; pass it: none.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* The **Crash Test** button on the side card also opens the Crash dialog for the vehicle's owner.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* Set the vehicle type to **Hovercraft**: the added figure doubles. **Boat**: triples.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* Set the mount to **forward** or **rear**: firing posts no card. A turret firing never posts one.

## 192. 🦠 Orthodox IC that does not fight like killer IC (TODO 404 — SR3 pp.227-231, Matrix pp.104-109; **full Foundry restart**: the IC data model gained `orthodoxIcAttribute`; reload all clients; world set to *Orthodox*)
Setup: an Orthodox host (Red, Security Value 6), one decker logged on with a deck (MPCP 6, Bod 6, Evasion 6, Masking 5, Hardening 2) and a Computer skill, and one deployed IC of each type below, linked to the host.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Probe:** the IC sheet's ⚔ asks for the decker; TN defaults to their Detection Factor. A System Test by the decker whispers the GM a reminder. The result offers *Raise the security tally to N*; nothing changes until clicked.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Scramble:** ⚔ rolls its Rating against the decker's Computer; a success says the data is destroyed, none says suppressed. No wounds, no tally.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Crippler / Marker / Ripper:** the sheet shows *Attacks the icon's:* (a Marker reads Masking). ⚔ shows both sides' dice (Security Value vs the attribute, TN = the IC's Rating), no Damage Resistance Test. 1 net success: no loss; 2: −1 (button *Lower … to N*); the button changes the decker's Matrix tab stat. A crippler stops at 1. A ripper taken to 0 posts **Ripper Test vs MPCP** (a ⏳ step); its result offers *Lower MPCP* by 1 per 2 successes, Hardening raising the TN.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Blaster / Sparky:** attack as killer IC. Fill the decker's icon (assign boxes to 10): the crash card adds the **Blaster Test** / **Sparky Test** button (GM); the result offers the MPCP loss, and the sparky card adds a **Stun** jolt with a Body resist button.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-last.spec.mjs`)* **Black IC:** the hit card still has the decker's own resist; it now also has *Black IC's parting shot at the MPCP*. Fill the icon: the card reads **Icon Down** and says the connection stays up, with the +2 Rating; the next attack dialog pre-fills Power +2 against that decker. Set the decker to VR-Cold: a lethal hit's resist button turns into the non-lethal one.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* A decker's own **Black Hammer** on another decker: no parting-shot button.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-last.spec.mjs`)* **Trace:** ⚔ asks for the jackpoint Trace Modifier and shows the Camo rating from the decker's utilities (give the decker a program named Camo and check it fills in); an IC win shows the location turns and **Record traced**. After recording: the next proactive IC attack dialog pre-fills −1 TN with "traced"; a System Test that scores tally gains 1 extra; Log Off and Log On clear it.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Killer IC and Tar Baby behave as before.

## 193. ⏳ Healing takes time — record it, apply it when the time has passed (TODO 196 — SR3 pp.126-127; reload all clients, no restart)
Run a 🩹 Healing → Heal one stage (or Stun rest) roll on a hurt test character, with the world date set (GM tools 📅).
- [x] *(live 2026-12-24, `tests/e2e/healing-time.spec.mjs`; the order checked in the mode the world was in)* The result card offers **two** buttons: **⏳ Record — lands in …** and **✔ Apply now (skip the wait)**. In **⏱ In session** the record is first; in **⏱ Downtime** the apply is first. Neither is clicked for you.
- [x] *(live 2026-12-24, `tests/e2e/healing-time.spec.mjs`)* Click **⏳ Record**: a card says when it lands; **📦 Orders** lists it under Recoveries with "due … · N days left"; the wounds did not change. The patient's Gear tab shows a **⏳ Recovering** box with the landing date.
- [x] *(live 2026-12-24, `tests/e2e/healing-time.spec.mjs`)* Record the same step twice: a warning says one is already waiting; the second is recorded anyway.
- [x] *(live 2026-12-25, `tests/e2e/healing-time.spec.mjs`; +1 day)* 📅 **+1 day / +1 week**: when the date passes the landing, the "came due" list offers it ticked. Confirm lowers the wound (Physical goes down one level); Leave them waiting keeps it.
- [x] *(live 2026-12-24, `tests/e2e/healing-time.spec.mjs`)* Move time with **Foundry's own time controls** (not the 📅 tool): the same due list opens for the active GM.
- [x] *(live 2026-12-24, `tests/e2e/healing-time.spec.mjs`)* Hurt the patient again before it lands, then finish it: a warning says the wounds changed; the GM can still apply.
- [x] *(live 2026-12-24, `tests/e2e/healing-time.spec.mjs`)* **✔ Apply now** on a fresh card lowers the wound at once, with nothing left waiting.

## 194. 🍀 The Karma award table, extended actions and the Open Test re-roll (TODO 232 — SR3 p.242-248; **full Foundry restart**: characters gained `system.karmaPoolCommitments`; reload all clients)
- [x] *(live 2026-12-24, `tests/e2e/edges-tab.spec.mjs`)* **Award Karma…** (Bio → Resources): the dialog has team boxes (survival, success, danger — empty, the book prints no amounts), a dropdown per individual award, and "anything more". Tick Excellent roleplaying (+2) and Guts (+1) with team 1/1/1: the Karma number reads 6. Type over it: your number stays until you change a box again. Over 10 shows an amber "amazing run" line, over 12 "highly unlikely". Award it and the Total Karma / Good Karma / Pool split is as before.
- [x] *(live 2026-12-24, `tests/e2e/rewards-and-funds.spec.mjs`)* **🎖 Session Rewards**: the team boxes fill the share box; each character has an "Individual awards" fold with its own total and a **Did not survive** tick (no team share). The card lists each character's amount and what earned it.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* **Spend Karma…** says Good Karma is spent between adventures and points at the Training button.
- [x] *(live 2026-12-24, `tests/e2e/karma-edges.spec.mjs`; the single refresh, not Refresh Karma Pools for everyone)* Sheet, Karma Pool block: **⏳ Extended action…** commits points (they count as spent) and lists the action with **✔ Done**. The GM's 🍀 Refresh (and Refresh Karma Pools) then asks first, naming the action; Done lifts the hold.
- [x] *(live 2026-12-24, `tests/e2e/karma-edges.spec.mjs`)* **🎲 Open Test** (below Success Test): roll N dice; the card shows each die (6s already rolled again) and the highest. **🍀 Re-roll with Karma Pool** with 1 die spends 1, with 2 spends 3, with 3 spends 6; it re-rolls the lowest dice and posts a new card. A different player sees the button disabled.
- [x] *(live 2026-12-28, `tests/e2e/fight-and-care-odds.spec.mjs`; two dice on Centering, one on Driver Points)* The same 🍀 button is on the **adept Centering Open Test** card (Initiation window → 🎲 Open Test…) and on the finished **Chase Scene Driver Points** card (not on a card still waiting on 💥 explosions). Re-rolling 2 dice costs 3 on each; the Centering re-roll keeps its "skill dice + Centering" line; a Driver Points re-roll updates the Driver Points shown in the chase window. With the Chase Scene window closed on that client, the Driver Points button warns and spends nothing.

## 195. 📇 Contacts have a Level 1-3 (TODO 269 — SR3 p.254-256; **full Foundry restart**: the contact data model changed; reload all clients; migration 0.10.0 needs a world stamped below it)
Setup: a character with three contacts saved before this build, with Loyalty 1, 2 and 5 (Connection anything), and one bare contact with no stats.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* After the migration, the Contacts tab shows a **Level** column of 1, 2 and 3 dots (Loyalty 5 held to 3) — no Loyalty or Connection column. Hovering the dots reads the level's bonus dice and opposed test.
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* Open a contact: **Level (1-3)** plus Charisma / Intelligence / Etiquette fields. Level 3 shows an amber "never start at Level 3" note; 1 and 2 show none. Setting Level 4 is refused by the field (max 3).
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* 🔎 Legwork (GM tool, Rollable Tables tab) → pick the Level 2 contact: the Level box starts on **2** and the dice include +1; change the box to 3 for this test and the dice rise by one more. The result card names the Level and its opposed test (Level 1: Intelligence (6); 2: Willpower (5); 3: Willpower (6)).
- [x] *(live 2026-12-24, `tests/e2e/karma-ledger-contacts.spec.mjs`)* Bare contact with Cha 4, Int 5 typed on its sheet: Legwork's fee boxes start on 4 and 5 with "The stats typed on the contact". Ear to the ground uses its Etiquette field for the contact's dice.
- [x] *(the 🛒 list live 2026-12-28; both sheets in `tests/print-sheet.test.mjs` and `tests/record-sheet.test.mjs`)* 🛒 Buy gear → Through a contact lists "(Level N)". The print and record sheets list the level.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* Re-run `game.sr3e.SR3EMigrations.force()`: nothing changes (idempotent).

## 196. 🧱 Barrier Ratings on map walls and holes a blast opens (TODO 209 — SR3 p.116, p.119, p.124-125; reload all clients, no restart; GM and one player; a scene with a few walls)
- [x] *(live 2026-12-25, `tests/e2e/wall-barriers.spec.mjs`)* Double-click a wall: the config has a **🧱 Barrier Rating** box (material, rating, door kind). Pick *Average Material* → rating 4; type 3 over it; save. Reopen: both stuck. A security door fills twice the material.
- [x] *(live 2026-12-25, `tests/e2e/wall-barriers.spec.mjs`)* **🧱 Wall Barriers** (GM tools): select three walls on the canvas, pick *Heavy Material*, **Set selected walls** → each wall's config shows 6. **Set scene default** (Cheap Material) → a fourth, unset wall reads 3 below. **Clear selected** removes them.
- [x] *(live 2026-12-25, `tests/e2e/wall-barriers.spec.mjs`)* Throw a grenade (Power 10, e.g. a fragmentation) at a spot behind a rated wall with a token behind it. The card's 🧱 button opens a dialog that already shows the wall's rating with a green "read from the wall" line; the number is still editable. Behind an unrated wall it says so and defaults to the table's first row.
- [x] *(live 2026-12-25, `tests/e2e/wall-barriers.spec.mjs`)* After **Blast them**, the card has a line "🧱 The Barrier Effect Table…" and a **🧱 GM: apply to the wall** button (GM only; a player sees it disabled). Power under half the adjusted (×2) rating shows "The wall holds" and no button.
- [x] *(live 2026-12-25, `tests/e2e/wall-barriers.spec.mjs`; movement through the gap checked, line of sight not)* Click apply on a big blast (Power well over twice the rating): the wall is **split into two walls with a gap** (½ m per increment, check with the wall tool: two segments, the hole at the impact point), both with the lowered rating; walkers/line of sight now pass through the gap but not the rest. The card says **↩ restore the wall**; click it: the single original wall is back, rating as before. Click the apply button twice on a fresh card: the second click is refused (one-shot).
- [x] *(live 2026-12-25, `tests/e2e/wall-barriers.spec.mjs`)* A hit near a wall end leaves one stub (no negative length); a very short wall (shorter than the hole) stops blocking and restore still brings it back.
- [x] *(live 2026-12-25, `tests/e2e/wall-barriers.spec.mjs`; the security door was taken from 8 to 7, not all the way to 0)* A door (door kind regular) taken to half its rating by apply is set **open**; a security door stays shut until 0.
- [x] *(live 2026-12-25, `tests/e2e/wall-barriers.spec.mjs`)* 🧱 Barrier Damage with ONE wall selected: the rating and material prefill with a green note. Choose **Firearm** and **APDS** on a rating-8 wall: the card says "APDS halves the Barrier Rating (8 → 4)"; **Flechette** says 16; **Explosive** says the TN is twice the rating and damage reads at half. Armour 3 and a Power 10 shot: "Power reaching them" is 10 − 3 − adjusted; tick *transparent* and the +8 Blind Fire line drops out. A rating above the Power says it stops the attack cold.
- [x] *(live 2026-12-25, `tests/e2e/wall-barriers.spec.mjs`)* With the wall selected, Demolitions → the result card also offers apply.
- [x] *(live 2026-12-25, `tests/e2e/wall-barriers.spec.mjs`)* Console: `game.sr3e.SR3EWallBarrier.rating(canvas.walls.placeables[0].document)` gives `{rating, material, door, source}`.

## 197. 🌀 Gyros: the Cyberarm Gyromount, vehicle gyro-stabilization, and #18's last live steps (TODO 368 — SR3 p.113, p.280; M&M pp.36-37; R3 p.142; **a new pack entry**: run `npm run packs:build`/`packs:install` with Foundry **closed**, then a **full Foundry restart**; reload all clients)
**#18's two leftovers come first** (they are the maintainer's, because they need Foundry closed or a hand-built shotgun):
- [x] *(live 2026-12-28, `tests/e2e/buy-and-build-odds.spec.mjs`: the installed pack lists it with levels 1-12)* After merging 0.10.0: with Foundry **closed**, `npm run packs:install`, then restart Foundry fully. The mod shop and compendium list **Vehicle Gyro-Stabilization (Vehicle)** (R3 pack vehicle mods), rating 1-12.
- [x] *(live 2026-12-25, `tests/e2e/gyros.spec.mjs`)* The shotgun-shot smartlink row (TODO 57's boxes in §40): with a smartlink and a smartgun shotgun firing **shot**, the GM window pre-ticks *Smartlink, shotgun firing shot −1*, not −2; with slugs it pre-ticks −2.

**The Cyberarm Gyromount (M&M p.36).** Give a character a compendium **Cyberarm (Obvious)** (cyberlimbs), then drag **Cyberarm Gyromount (Cyberlimb)** onto it so it is installed in the limb.
- [x] *(live 2026-12-25, `tests/e2e/gyros.spec.mjs`; the phase's first shot set by hand)* Fire an assault rifle SA twice. The second shot's roll options say **Gyro −1 of recoil (up to 3 off movement too)**. The GM window's *Gyro 3 — off movement* reads 3; tick *Attacker running*: the TN rises by 1 only (4 − 3).
- [x] *(live 2026-12-25, `tests/e2e/gyros.spec.mjs`; the MMG)* Fire an **MMG** or **HMG**: no gyro line, and the breakdown carries *⚠ … holds a weapon up to a light machine gun — not counted*.
- [x] *(live 2026-12-25, `tests/e2e/gyros.spec.mjs`)* The Combat Pool is **not** halved, the soak armour has no +1, and melee has no +4: those belong to the harness, not the arm.
- [x] *(live 2026-12-25, `tests/e2e/gyros.spec.mjs`; put on the sheet, not dragged)* Drag a loose **Cyberarm Gyromount** onto the sheet (not into a limb): firing says *works only while it is installed in a cyberarm*, no gyro.
- [x] *(live 2026-12-25, `tests/e2e/gyros.spec.mjs`)* Put the cyberarm in **Storage**: the gyro goes away.
- [x] *(live 2026-12-25, `tests/e2e/gyros.spec.mjs`)* Add a worn **Gyro Mount (Weapon)** (5) too: the gyro is **5**, not 8, and the breakdown says only the higher counts.

**Vehicle gyro-stabilization (R3 p.142).** On a vehicle with Body 4 and a **Small Turret**, add **Vehicle Gyro-Stabilization** from the Mods tab (the mod shop lists it under *Weapon mounts*).
- [x] *(live 2026-12-25, `tests/e2e/gyros.spec.mjs`)* Rating 4: Handling unchanged. Raise the rating to 6: the Handling shown is **+2** on-road and off-road, and the stat breakdown names the gyro.
- [x] *(live 2026-12-25, `tests/e2e/gyros.spec.mjs`)* Rating 9 (over Body × 2 = 8): the vehicle shows a warning. Add a **Gunnery Recoil Adjuster**: a warning says they are not compatible; nothing is refused.
- [x] *(live 2026-12-25, `tests/e2e/gyros.spec.mjs`; a minigun; not a walker)* Link an MMG to the turret and roll it: the Fire Mode & Recoil dialog's compensation includes *gyro-stabilisation N*, and a line says it works only on fixed mounts and turrets and, for a walker, off movement too. On a **Pintle Mount** it is not counted.
- [x] *(live 2026-12-25, `tests/e2e/gyros.spec.mjs`)* The **Bike Gyro-Stabilization Gear** changes no Handling and no recoil.
- [x] *(live 2026-12-28, `tests/e2e/designer-page.spec.mjs`)* Designer: the mod costs 1,000¥ a level, load rating + 24 kg, design points 15 a level.

## 198. ⚡ Shock Glove and Shock Hand charges (TODO 239 — SR3 pp.275-276, p.124; M&M p.42; **full Foundry restart**: the melee data model gained `chargeMax`, `chargesLeft`, `rechargeAt`, `rechargeMinutes`; reload all clients)
Give two characters a **Shock Glove** (sr3 melee) and a **Shock Hand** (M&M melee). The item sheets show *Charges*, *Charges left*, *Recharge (minutes)*, ⚡ **Recharge** and **Refill now**, and *⚡ 8 of 8 discharges left* (12 of 12 uses for the hand).
- [x] *(live 2026-12-24, `tests/e2e/shock-glove.spec.mjs`)* Win a melee exchange with the glove. The result card shows the fist code, the extra 7S Stun with its own *Resist the Shock* button, and **⚡ Shock Glove: 8 of 8 discharges left (SR3 p.276) — this hit uses one** with a **⚡ Spend a charge** button. Nothing was spent yet.
- [x] *(live 2026-12-24, `tests/e2e/shock-glove.spec.mjs`)* Click **Spend a charge** as the glove's owner: the item reads 7 of 8, a notice says so, the button disables. A *different player's* client sees the button disabled.
- [x] *(live 2026-12-24, `tests/e2e/shock-glove.spec.mjs`)* Set *Charges left* to 0 on the sheet and win again: the card shows the fist only, an amber *no shock; the GM decides* line, **no** Resist-the-Shock button, and (for the GM only) **⚡ Deliver the 7S Stun anyway (GM)**. Click it: a second card posts the staged extra with its Resist button. A player cannot click it.
- [x] *(live 2026-12-24, `tests/e2e/shock-glove.spec.mjs`, `tests/e2e/shock-stun.spec.mjs`)* Click ⚡ **Recharge** on the empty glove: it says it is recharging, 1 hour to go, and a win in the meantime delivers nothing. Advance the world clock an hour (`game.time.advance(3600)`): the sheet reads 8 of 8 again, with no click.
- [x] *(live 2026-12-24, `tests/e2e/shock-glove.spec.mjs`, `tests/e2e/shock-stun.spec.mjs`)* **Refill now** makes a recharging glove full at once. Blank *Charges left* means full.
- [x] *(live 2026-12-24, `tests/e2e/shock-stun.spec.mjs`)* The Shock Hand: win a hit — *12 of 12 uses left*, Spend works; empty it: the hit still posts its 8S Stun (the weapon's own code) with the amber warning and no spend button; ⚡ **Recharge** fills it at once (the book prints no time).
- [x] *(live 2026-12-24, `tests/e2e/shock-stun.spec.mjs`)* A **Stun Baton** has no charge fields filled and no charge line. Typing a *Charges (capacity)* of 3 on it starts counting.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* After the 0.10.0 migration an **owned** glove's description no longer says *By hand: counting discharges*; a description a GM rewrote is untouched.

## 199. 🛠 Gunsmithing in play — design from a frame, the gun's FCU, unlisted mods (TODO 360 — CC pp.74-84; **full Foundry restart**: firearms gained `system.fcu`; reload all clients)
- [x] *(live 2026-12-28, `tests/e2e/designer-page.spec.mjs`)* **Web designer → Weapon → 🛠 Design from a frame.** Pick Shotgun; tick Ammo Loading (Clip), Firing Mode (SA/BF), Heavy Barrel, Increased Power level 2, Selectable Clip, Metahuman Design: the chips read Design Points **475**, FCU left **0.25 of 2.5**. Tick Improved Ammo Capacity 10, Foregrip, Shock/Hip Pads: **585 DP, 2,925¥, RC 3** (CC p.78's Thunderer). Tick Full-Auto: a warning that it cannot be built into a design.
- [x] *(live 2026-12-28, `tests/e2e/buy-and-build-odds.spec.mjs`)* Copy the link, open it in a fresh tab: the same frame page and totals. **📥 Import design** in Foundry: the preview shows the gun, 2,925¥ and the built-in mods; Import onto a character puts a firearm there with its mods inside (marked *integral*) and RC 3.
- [x] *(live 2026-12-28, `tests/e2e/pistols-and-cards.spec.mjs`)* That gun's sheet: **Base FCU** field and "FCU n used · n left of 2.5" under Installed mods; with nothing over, no warning.
- [x] *(live 2026-12-28, `tests/e2e/half-done-odds.spec.mjs`)* A stock SMG (Base FCU blank): the sheet reads 1.5 from the SMG frame ("from the Submachine Gun frame"). Drop a **Gas Vent III** on it, then a **Gas Vent IV**: a warning that the IV needs 1 FCU and 0.75 is used of 1.5 — the IV still installs. The actor-sheet 🔧 tooltip shows the FCU line, in amber/"⚠ over" when over. A Carbine (no frame twin) says to type its Base FCU.
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* Drop a **Voice Activation** (no price on the item) on a gun: a note "50 DP × 8 = 400¥", the price is on the mod, and a dialog offers the install test: gunsmith, Electronics B/R dice, TN 6, 24 h, contact rate. **Not now** closes it with nothing changed; **Roll** posts the card with time = base ÷ successes. A mod with two skills (Safe Target System) rolls twice, one after the other.
- [x] *(live 2026-12-28, `tests/e2e/buy-and-build-odds.spec.mjs`)* A **listed** accessory (Laser Sight from the gear pack) installs at its own price with no install dialog; an **internal smartgun** is priced from the gun as before.
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* Take a gas vent off (⏏): the removal dialog still offers TN 5, 24 h (now read from the gunsmithing table).
- [x] *(live 2026-12-28, `tests/e2e/side-mounts-and-gunsmithing.spec.mjs`)* Sawed-off barrel on a shotgun: the warning about +1 to target numbers when installed with a kit.


## 200. 🗺 Circle and lodge tiles for summoning and ritual (TODO 311 — SR3 pp.166-167, p.172, p.186; MitS p.34; JS/CSS hot-reload, art is `styles/magic-places/*.svg`; reload all clients so the new GM verb `sr3e.tile.place` is loaded)
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`)* Open a scene with a mage's token (hermetic, Conjuring, a Conjuring library item). Magic tab → **🗺 Draw a circle or lodge on the scene**: the dialog offers rating, element, material, size and "Show as". Pick Fire, rating 4, brass, both. Two tiles appear at the token, 4 m across, the astral one glowing violet over the mundane brass one; the fire circle design (triangle and flame) shows.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`; the art file and tint on each tile, not a picture; until this run a circle whose element was picked in the window was drawn as the meander)* Each design in turn (fire, water, air, earth, "any ritual" = meander, and a shaman's lodge ring): the right picture, mundane white-tinted to the material (chalk, brass, ochre, stone, marble), astral violet and untinted. **Skip** places nothing.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`; the narrow-circle warning cannot come up in the window, which never draws one too small)* Size: a rating 6 circle is 6 m; typing 2 m still gives 6 (said as "at least"); a lodge is 3 m at any rating, larger if typed. The note in the dialog warns (amber) for a circle narrower than its rating — it still places.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`)* Open **Summon** with the conjurer's token standing inside the fire circle (rating 4): choose Fire Elemental Force 4 — the preparation block reads **no** "needs a hermetic circle" warning, and a line "Standing in a Hermetic circle · rating 4 · fire …" shows, plus any other token inside. Switch to Water Elemental: an amber "drawn for fire; it cannot call water". Force 5: "rating must be at least the Force". Step the token outside the circle: the circle warning returns (the tile only counts while the token is inside). Summoning is never refused.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`)* Complete a summoning with the token **outside** any circle: after the result card a "Mark the site?" card appears with **🗺 Draw it on the scene**. Click it as the conjurer's owner: the dialog opens pre-set to the element and Force. A second user cannot click it (denied). Clicking twice does nothing the second time. Summon again **inside** a matching circle: no offer.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`; not with no GM connected)* As a **player** (not GM), draw a circle for your own character: it works (the tile is made on the GM's client). As a player try the same for another player's character through the console: refused ("does not own that actor"). With no GM connected: a clear "no GM" message.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`; a circle)* **Add a lodge, library or circle** (the gear route) a hermetic circle or a lodge: after the item is made the same draw dialog is offered; Skip leaves just the item.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`)* A shaman standing in a lodge tile of rating 6 (no lodge item): **Ritual sorcery** → the place check reads the lodge (no "no lodge or circle" warning); a lodge tile for a different totem warns "the lodge is X's". Members whose tokens stand inside are named on the line.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`; Break now marks both of a circle's tiles)* GM: **🗺 Places on the scene** lists every tile; Hide/Show toggles it for players, **Break** adds "its pattern is broken" to the warnings and Mend clears it, Delete removes the tile. A player does not see this button.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`; the tile, not an Assensing)* Leave a circle on the scene, advance the world clock a week, and use Assensing (astral perception) on it: the astral tile is still there — a circle or lodge always keeps its owner's astral signature (SR3 p.172); nothing fades by itself.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`; read from the tile itself)* Check the tile in the Tile config sheet: texture is the SVG, `flags.The2ndChumming3e.magicPlace` records kind, rating, element, maker and time.

## 201. 🤝 The Shadowrun Companion — a default book, contact upkeep, raising, Friends of a Friend, Wrong Party, enemies (TODO 431 — SRComp pp.59-72; **full Foundry restart**: the contact item gained `upkeepCost/upkeepYear/upkeepSpent/upkeepLog`, characters gained `enemies`; reload all clients)
- [x] *(live 2026-12-28, `tests/e2e/contact-upkeep.spec.mjs`)* **Configure Source Books** lists **Shadowrun Companion** ticked (a world that never saved the list gets it on; one that did also gets it on). Untick it: a contact's sheet loses the 🤝 Upkeep section, the Contacts tab loses Enemies, and the Legwork dialog loses *Friends of a Friend…*. Tick it again.
- [x] *(live 2026-12-25, `tests/e2e/contact-upkeep.spec.mjs`)* Open a **Level 2** contact on a character. **Upkeep 2060: 0¥ of 3,000¥ (Level 2 table)**. Click **💴 Pay upkeep…**, record 1,200 with *Take it from nuyen* ticked: the contact reads 1,200 of 3,000 with 1,800 to go, the character lost 1,200¥ and the 📒 Ledger names *Contact upkeep*. Pay it again unticked (a favour): the log lists both.
- [x] *(live 2026-12-25, `tests/e2e/contact-upkeep.spec.mjs`)* Type 1,500 in *Yearly upkeep override*: it now reads 1,500 and says *the GM's figure*. Clear it back to 0.
- [x] *(live 2026-12-28, `tests/e2e/contact-upkeep.spec.mjs`)* `game.time.advance(86400*400)` (past New Year) with the year half-paid: the sheet and the Contacts tab show an amber ⚠ lapse that says the GM *may* drop it. Nothing changed by itself. As GM click **⬇ Drop a Level** on the Level 2: a confirm, then it is Level 1. Click it on a Level 1: the dialog lists the three options and drops nothing.
- [x] *(live 2026-12-28, `tests/e2e/rounds-rigs-and-contacts.spec.mjs`)* Give a character one contact, let it lapse: the Contacts tab also names the Hung Out to Dry / Bad Reputation / enemies +1 warning (it applies nothing).
- [x] *(live 2026-12-25, `tests/e2e/contact-upkeep.spec.mjs`)* As **a player**, click **⬆ Raise to Level 2 (4 Karma)** on their Level 1 contact: a request card posts and the player's Karma is unchanged. The ✅ button is grey for the player. As GM press it: Karma drops by 4 in the Ledger, the contact is Level 2, a note posts. A Level 2 → 3 says 6 Karma and the close-friendship warning. With too little Karma the GM's dialog warns and still allows it. Level 3 offers no raise.
- [x] *(live 2026-12-28, `tests/e2e/rounds-rigs-and-contacts.spec.mjs`)* As GM click ⬆ on a contact: a confirm dialog (no card); cancelling spends nothing.
- [x] *(live 2026-12-25, `tests/e2e/contact-upkeep.spec.mjs`)* **Legwork** (🔎): runner with a Level 2 contact, Ask the contact, open *Friends of a Friend…*, set **1 FOF at Level 1**. The readout says **+6 TN** and *Wrong Party Test: 3D6 vs TN 4* (the book's Billy → Joe → Tony). Roll: the card names the FOF line (cost ×3, the waiting-time rule), the contact's knowledge TNs, and a **👂 Wrong Party Test — 3D6 vs TN 4** button. Set the FOF to **Level 3**: **+2 TN**, TN 6, and the card says the GM sets the multiplier. Two FOFs (2 then 3): TN +8, Wrong Party TN 3.
- [x] *(live 2026-12-25, `tests/e2e/contact-upkeep.spec.mjs`; whispered, so the player never sees it; the first two tiers)* The Wrong Party button is **grey for a player**; the GM presses it: a whispered card with the successes and the Wrong Party Table tier. Its own new button carries the running total; press it and the total accumulates (1-4 / 5-8 / 9-12 / 13+). Double-clicking rolls once.
- [x] *(live 2026-12-25, `tests/e2e/contact-upkeep.spec.mjs`)* A contact whose archetype is *Fixer* or *Mr. Johnson*: the contact sheet says *two Friends of a Friend at each Level*; others say one. The knowledge line on the card shows a fixer's TNs 3 lower (min 2).
- [x] *(live 2026-12-28, `tests/e2e/rounds-rigs-and-contacts.spec.mjs`)* *Keep an ear to the ground*: the Wrong Party button reads TN 3 (asking around −3). *Search the Matrix*: tick **Shadowland**: −2 TN; the card gives 3D6 days / 1D6 days / 2D6 hours.
- [x] *(live 2026-12-25, `tests/e2e/contact-upkeep.spec.mjs`)* Tick **The FOF is abroad** and *Smuggling Class C*: +5 TN; set *Extra 10% of the fee* to 2: −2. Tick **Spilling the Beans** with *Planned actions harmful* on a Level 2 contact: the card shows a −1 modifier for the contact's side.
- [x] *(live 2026-12-25, `tests/e2e/contact-upkeep.spec.mjs`)* **Enemies** (Contacts tab of a character): **+ Add an enemy… → Rating 1 — 4 points**; type Power 0, Motivation 3, Knowledge 1: no warning. Set Motivation 6: an amber warning about 4 points. Reload: it persisted. Delete works. A player sees and edits their own.

## 202. 🏃 The walk/run ruler — declare once a round, colour the drag against the round's budget (TODO 429 — SR3 p.108, p.132; JS only, **reload all clients**, no restart; GM and one player in a started combat on a gridded scene, 1 square = 1 m (the units step uses feet); a character with Quickness 6 (walk 6 / run 18), a vehicle with Speed 20)
- [x] *(live 2026-12-23, `tests/e2e/movement.spec.mjs`; switched off and on with tokens on screen — it raised an error until then)* **World setting** "Walk/run movement ruler" exists (System settings), default on.
- [x] *(live 2026-12-23, `tests/e2e/movement.spec.mjs`)* Begin an encounter. At the Quickness 6 character's **first activation** the owner gets a "Movement this Combat Turn" dialog (Stationary / Walking / Running / Skip) naming walk 6 m, run 18 m. **Skip**: no declaration, and it does **not** ask again at that token's later passes this round. Next round it asks again.
- [x] *(live 2026-12-23, `tests/e2e/movement.spec.mjs`)* The GM seeing the NPC's first activation gets the same dialog for an NPC (and a player's character prompts the **player**, not the GM).
- [x] *(live 2026-12-23, `tests/e2e/movement.spec.mjs`; choosing from the menu 2026-12-25)* Combat tracker row: a small **Move…** select on rows you own (none on others'); choosing Walking sets the sheet's Movement field. Re-render the tracker twice (next turn): still one select per row.
- [x] *(live 2026-12-23 and -25, `tests/e2e/movement.spec.mjs`)* Token HUD (token in combat): a running-man button; click opens the same dialog. Not shown for tokens out of combat or for vehicles.
- [x] *(live 2026-12-28, `tests/e2e/movement.spec.mjs`)* **Drag the token** 4 m: the ruler line, the grid squares and the waypoint dot are **green**; the label reads "4 m / walk 6 · run 18". Drag 10 m: green to 6 m, then **yellow**. Drag 25 m: yellow to 18 m, then **red**. The drop is never refused.
- [x] *(live 2026-12-23 and -25, `tests/e2e/movement.spec.mjs`)* **Whole-round budget:** declare Walking. Move 4 m and release; at the next activation (pass 2) drag 4 m more: the ruler is green to 6 m **total** (2 m left) and yellow after — the 4 m already moved counts. The first move's history is still there (not cleared by the turn change).
- [x] *(live 2026-12-23, `tests/e2e/movement.spec.mjs`; accepting not driven)* While declared **Walking**, release a move that ends past 6 m: a dialog "Switch to running?" appears. **Leave it** keeps Walking and nothing else happens; repeat past 6 m next move: it does not nag again this round. Accepting switches the sheet to Running (+4 on tests).
- [x] *(live 2026-12-25, `tests/e2e/movement.spec.mjs`)* Declared **Running**: moving 10 m offers nothing; moving 25 m offers nothing (red ruler only).
- [x] *(live 2026-12-25, `tests/e2e/movement.spec.mjs`)* Nothing declared and you move: offered to declare Walking (within 6 m) or Running.
- [x] *(live 2026-12-25, `tests/e2e/movement.spec.mjs`)* Next Combat Turn: the declaration is cleared (as before), the ruler restarts at 0 m, and the movement history is gone.
- [x] *(live 2026-12-23, `tests/e2e/movement.spec.mjs`, a real mouse drag)* The Speed 20 vehicle token: ruler green to 20 m, yellow to 30 m, red beyond; label "Speed 20 · max 30". No declaration prompt for it.
- [x] *(live 2026-12-25, `tests/e2e/movement.spec.mjs`)* GM turns the setting **off**, reload: the plain player-coloured Foundry ruler, no prompts or offers, and Foundry's own per-turn history clear is back.
- [x] *(live 2026-12-25, `tests/e2e/movement.spec.mjs`)* Out of combat (or before Begin Encounter) the ruler is the plain one.
- [x] *(live 2026-12-25, `tests/e2e/movement.spec.mjs`)* **Units:** set the scene's grid to 5 ft per square (units ft) and drag a Quickness 6 character 6 squares (30 ft = 9.1 m): the ruler is **yellow** (past 6 m walking), the label reads metres ("9.14 m / walk 6 · run 18"), not 30. Set the grid back to metres afterwards.
- [x] *(live 2026-12-28, `tests/e2e/movement.spec.mjs`)* **Reload memory:** skip the first-activation prompt, press F5 on that client, and take the next pass: no second prompt this Combat Turn. Decline a "Switch to running?" offer, reload, move again: not asked again. Next round both ask afresh.

## 203. ⚖ Edges and Flaws — the tab, the compendium, buying off, and what is wired (TODO 432 — SRComp pp.15-31; CC pp.96-97; **full Foundry restart**: a new item type `edgeflaw`, two new packs, `system.edgeFlawMode` on characters; run `npm run packs:build` with Foundry CLOSED (never `packs:install`); reload all clients)
*Live 2026-12-22 (mcp-api, driven from the console): ticked steps pass. Also seen working: dragging Toughness on, Low and High Pain Tolerance, Will to Live, Sensitive System, buying off as GM, the limits lines; the rest of those steps is still to do.*
- [x] *(live 2026-12-28, `tests/e2e/rounds-rigs-and-contacts.spec.mjs`)* Open the **Shadowrun Companion** compendium (Edges & Flaws folder): 103 entries, each with points, its category and a paraphrase ending in an SRComp page. The Cannon Companion pack holds Ambidexterity only. Untick the Companion in Configure Source Books: its pack hides.
- [x] *(live 2026-12-24, `tests/e2e/edges-tab.spec.mjs`; a reload of the page not checked, the GM's client saw it saved)* A character's sheet has a **⚖ Edges/Flaws** tab. Drag **Toughness** from the pack onto its drop zone: a +3 row appears. Add **Bad Reputation -3** from **+ Add an Edge or Flaw…** (filter, pick, value menu): the balance reads *Edges +3 · Flaws -3 · net 0* with no warning. Add **Quick Healer**: an amber warning says they must add up to zero. Switch *Built with* to **Build Points**: the warning changes to the six-point limit. Reload: all of it persisted.
- [x] *(live 2026-12-24, `tests/e2e/edges-tab.spec.mjs`)* Tick **Gained in play** when adding one: it does not change the balance. A **custom** entry (+ Custom...) has no automatic effect.
- [x] Add **Focused Concentration** to a mundane character: a warning says it is for Awakened characters only. Add **College Education** and **Illiterate**: a conflict warning. Nothing was refused.
- [x] *(live 2026-12-24, `tests/e2e/edges-tab.spec.mjs`, Toughness; 2026-12-25, `tests/e2e/two-foes-and-edges.spec.mjs`, the other two, their cards posted from code)* **Toughness**: a Damage Resistance card for that character shows *Toughness +1 Body die*. **Resistance to Toxins** with a drug's resist button also says so. **Spike Resistance 4** on a rigger: a dump-shock resist shows +2 Willpower.
- [x] **Aptitude (Pistols)**: roll Pistols: the card says *Aptitude -1* and the TN is one lower. Roll Rifles: no change. Roll Pistols while defaulting: no change. **Bad Reputation -3**: a Social Skill roll is +3. **Perceptive**: the Perception button's TN is 1 lower.
- [x] **Allergy (Mild)** with Active unticked: no change; tick Active: every roll is +1.
- [x] *(live 2026-12-24, `tests/e2e/karma-edges.spec.mjs`; the gyro not worn)* **Paraplegic**: the Combat Pool shows half (rounded down); wearing a gyro as well still halves only once. **Low Pain Tolerance**: one Light box gives the wound modifier of Moderate (-2). **High Pain Tolerance +4**: two boxes are ignored.
- [x] *(live 2026-12-24, `tests/e2e/karma-edges.spec.mjs`; dead at 8 overflow, not at 7, on Body 5; Quick Healer: `tests/e2e/edges-tab.spec.mjs`)* **Will to Live 2**: fill the Physical track and overflow past Body: not dead until overflow is more than Body + 2. **Quick Healer**: the Healing Test TN is 2 lower on the card (never below 2).
- [x] *(live 2026-12-24, `tests/e2e/edges-tab.spec.mjs`; Spend Karma ignored Infirm's maximum until this run)* **Exceptional Attribute (Body)**: the Body limit on the Karma-spend dialog is one higher. **Infirm -2**: the Physical maximum is two lower. The tab's limits panel says both.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-last.spec.mjs`)* **Sensitive System**: install cyberware worth 0.5 Essence: the recorded Essence drops by 1. **Natural Hardening** on a decker: Black IC soak shows Hardening one higher. **Cursed Karma**: spend a Karma Pool point: a card rolls a d6 and says whether it turned on the character; nothing is applied.
- [x] *(live 2026-12-25, `tests/e2e/edges-in-play.spec.mjs`; the player's request and approval 2026-12-24, `karma-edges`)* **Buy off**: on a -3 Flaw press **🪙 Buy off** as GM: a confirm says *30 Good Karma*; confirm: Karma drops by 30 in the Ledger and the Flaw is gone. As a **player** the same press posts a request card, spends nothing, and its approve button is grey for the player. With too little Karma it warns but lets the GM go ahead.
- [x] *(live 2026-12-25, `tests/e2e/edges-in-play.spec.mjs`)* **Gains in play**: GM drops the last of a character's contacts a Level (Contacts tab, upkeep lapsed): the Contacts tab shows **⚖ Offer Hung Out to Dry and Bad Reputation...**; the dialog adds nothing until **Add the Flaw**; Not now adds nothing. The lost-contact card carries **⚖ Offer the Bad Reputation Flaw (GM)**.
- [x] *(live 2026-12-25, `tests/e2e/insect-spirits.spec.mjs`)* Destroy an insect Queen (Spirit Energy 4): the card shows **⚖ Pick the Mental Flaws (GM)**; the dialog pre-ticks a suggestion and shows the running total against 4; Add makes `play` Flaws on the shaman.
- [x] *(live 2026-12-25, `tests/e2e/melee-options.spec.mjs`; the old sheet field is gone in 0.10.0, TODO 434)* **Ambidexterity**: the two-weapon attack uses the Edge at 6. Remove the Edge: the line goes.
- [x] *(live 2026-12-25, `tests/e2e/two-foes-and-edges.spec.mjs`: all 104 compendium entries)* An open **Edge/Flaw item sheet** shows its points, category, aimed-at skill, Active and approved boxes, and says whether the system applies it or it is sheet-only (with the reason).

## 204. 🛡 Circles and lodges as astral barriers — astral-only tiles, and a warning on crossing (TODO 433 — SR3 p.166-167, p.174; MitS p.83; JS only, **reload all clients**, no restart; GM, one player with an astral token and one mundane token, a scene with a circle and a lodge from §200)
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`)* As a **mundane player** (no astral token controlled): the mundane circle tile shows, the **astral** tile does not. As the **GM**: both show. Control a token with `astralMode` Dual Nat. or Astral Projection (or the 👁 dual tick): the astral tile appears at once, and disappears when the token is released or its mode cleared — no reload, and `canvas.scene.tiles` documents are unchanged (check `hidden` in the Tile config stays false).
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`)* Two clients at once: the player with the astral token sees the glow; the second player (mundane) still does not.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`; until this run no crossing ever opened the window)* Move the player's **astral** token across the circle's edge: a "an astral barrier" dialog warns (Force = the rating) with **Press through**, **Let it pass**, **Go back**. Press through rolls Charisma against the Force; the card says through / forced / disrupted and applies nothing. Go back returns the token without a second warning. Let it pass leaves it.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`)* The circle's **maker** (token of the actor the circle was drawn for) crosses with no warning. A **mundane** token crosses freely. Move within the circle without leaving: no warning.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`)* GM list (🗺): **Break** the circle — crossing no longer warns; **Mend** — it warns again. **Not in use** on a circle — no warning (a circle is a barrier only while used to do magic, p.174); **In use** restores it. A lodge has no such button and always warns.
- [x] *(live 2026-12-25, `tests/e2e/magic-places.spec.mjs`)* System settings → **Astral barriers stop a player's astral token** (default off). On: the player's astral token is refused at the edge with a notice; the GM drags the same token across freely; a mundane token still crosses. Off again: back to warning only.

## 205. 💣 The Matrix book's new IC — data bomb, Pavlov, scout, cerebropathic, psychotropic (TODO 430 — Matrix pp.103-109; JS only, **reload all clients**, no restart; an Orthodox host, an IC actor of each type deployed on it, a decker with a deck, an Armor utility and a Willpower; GM and the decker's player)
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* The Orthodox IC sheet's Type menu lists **Data Bomb, Pavlov, Scout, Cerebropathic Black IC, Psychotropic Black IC**, each with a one-line note under it.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Data bomb-6**, ⚔ Roll Attack: pick the decker, *accessed*, 1 System Test success. The card says 6D with no Attack Test, shows the Armor taking the Power down, and has the decker's **🛡 Bod** button and a **📈 Raise tally by 6** button (7 if the decker has the `traced` flag). The GM's client shows the Bod button greyed; the decker's works. Roll it: the card stages 6D down 1 per 2 successes (0 successes: 6D, 10 boxes) and offers the Matrix CM assign button and the Armor-loss button. Nothing is written until each is clicked.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Same bomb, System Test successes **0**: "stays quiet". *Defused*: "no tally". *Attacked*: explodes whatever the successes.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Pavlov-6**: 3 System Test successes: no blast, the access fails (threshold 3); 4: **6M**, no tally button, and the card says it stays armed.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Scout-6**: ⚔ with *Probe Test*: the ordinary probe card. *Probing Attack Test*: no damage; successes (say 4) offer **Record +4 Security Value dice**; click it, then ⚔ a **Killer** IC at the same decker: its dice field reads Security Value + 4 and the option note says "scouted". After the card posts the flag is gone (`actor.getFlag('The2ndChumming3e','scoutDice')` is undefined). A second probe afterwards adds on, never past 6. *Fight*: opens the ordinary attack dialog.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* **Psychotropic-5**: ⚔ at a decker; on a hit the card shows **🧠 Willpower Test vs psychotropic IC** for the decker only. The dialog defaults to the level suffered and ticks Cold ASIST for a VR-Cold decker; TN = 5 + level bonus (−2 cold). A success: "shrugs it off". A failure: the four effects with the Rating filled in, the detect and cure line, and a GM-only **⚖ Offer the matching Edge or Flaw**: choose *Cyberphobia*, the Phobia Flaw is offered with its point values; Add puts a `play` Flaw on the decker's Edges/Flaws tab (target "the Matrix…", not counted in the creation balance). Cancel adds nothing.
- [x] *(live 2026-12-28, `tests/e2e/orthodox-last.spec.mjs`)* **Cerebropathic-5**: a hit offers the usual black-IC buttons, and its parting-shot button reads **🧠 Cerebropathic last shot at the brain** (not "the MPCP"). Click as GM: dice 10, TN the higher of Willpower and Intelligence; a cold-ASIST decker's card says immune; an ICCM-named item ticks the half box. Stress Points are placed on the 1D6 table: buttons add Intelligence/Willpower Stress (`attributeStress`) and Stress to a named implant; nothing changes until clicked.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* Crash a psychotropic or cerebropathic IC's target icon (Matrix CM full): the card says the icon is **down but the connection stays up**, as for black IC.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-cybercombat.spec.mjs`)* A **Killer** IC and a **Trace** IC still behave as before (§192).

## 206. ⚖ Edges and Flaws, the hooks — Surprise Test, Perception offers, Night Vision, disease, Matrix dice, Daredevil, and the 0.10.0 migrations (TODO 434 — SRComp pp.19-32, SR3 p.109; **full Foundry restart**: the actor models changed (`ambidexterity` retired) and the `quality` item type is gone; reload all clients; test world, passwordless users)
*Live 2026-12-22 (mcp-api, driven from the console): the Surprise Test passes.*

- [x] **⚡ Surprise** (beside Street on the sheet): Reaction 5 → 5 dice, TN 4. Tick *ambusher who delayed*: TN 2. Add **Lightning Reflexes 4**: 7 dice, the card says *+2 Reaction*. **Combat Paralysis** makes the TN 6, **Deaf** 8. Nothing is rolled until you press Roll.
- [x] *(live 2026-12-24, `tests/e2e/edges-tab.spec.mjs`)* **Perception**: **Blind** ticks +6; **Deaf** on a sound test ticks +4; **Color Blind** is listed UNTICKED (tick it: +4); **Night Blindness** appears only in Minimal Light or Full Darkness. The TN follows the ticks.
- [x] *(live 2026-12-25, `tests/e2e/edges-in-play.spec.mjs`)* **Night Vision** on a human: the ranged visibility window treats the dark like a low-light metahuman; with **Cybereyes** installed it does not. A **Blind** character's vision note shows *⚖ Blind: +6*.
- [x] *(live 2026-12-24, `tests/e2e/magician-adept.spec.mjs`; on a magician adept)* **Focused Concentration** on a mage with Sorcery 3, Intelligence 5: the sheet says *Intelligence + 1* (6); the sustain warning appears at the 7th spell, not the 4th.
- [x] *(live 2026-12-25, `tests/e2e/two-foes-and-edges.spec.mjs`; Natural Immunity in `edges-in-play`)* **Resistance to Pathogens**: the Body roll offers a *disease only* die, unticked; **Weak Immune System** offers -1. **Natural Immunity (Kamikaze)**: a resist card for Kamikaze says it; for Jazz it does not.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-last.spec.mjs`)* **Matrix**: a **Cracker (Access)** decker's Access System Test gets +1 die and the card says so; a Control test does not. **Choker** takes one die off its subsystem. Hacking actions the same.
- [x] *(live 2026-12-25, `tests/e2e/edges-in-play.spec.mjs`; Water Sprite; the other two 2026-12-24, `edges-initiative`)* **Vehicle Empathy**: the driving dialog's Handling is 1 lower for that driver. **Water Sprite**: an Athletics (swim) card carries the note; a Pistols card does not. **Simsense Vertigo**: +1 only while Active.
- [x] *(live 2026-12-25, `tests/e2e/edges-in-play.spec.mjs`)* **Daredevil**: the row's box reads *Used this session*; **🎲 Use the point** posts a request card and the GM's ✅ does the rest (see §208).
- [x] *(live 2026-12-28, `tests/e2e/old-world-update.spec.mjs`: the real load path, a character and an NPC, a second load adds nothing; the two-weapon TN in `two-guns.spec.mjs`)* **Ambidexterity migration**: on an old world, a character with the old field at 4 and no Edge gets an **Ambidexterity 4** Edge after the restart, the two-weapon TN uses it, and the Attributes box now just shows the value (read-only). A second restart makes no second Edge. An NPC the same.
- [ ] *(cannot be set up any more: Foundry refuses to create a `quality`. The rule is unit-tested, `tests/edges-flaws-hooks.test.mjs`, and the copy of the real world updated cleanly 2026-12-27; look only if a world still holds one)* **Quality items**: a hand-made `quality` item (invalid after the restart) becomes an Edge or Flaw of the same name; an empty one is deleted; the world loads either way.
- [x] *(live 2026-12-25, `tests/e2e/nullsheen-import.spec.mjs`)* **Importer**: import a Nullsheen export: the ⚖ tab shows one row per edge and flaw at Nullsheen's cost (a Flaw exported as +5 is -5); an unknown one is a custom row and the summary warns. A character with Bad Karma shows -5.
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* **Bad Karma** in the compendium is -5 only; **Police Record** mentions the parole officer; **Vehicle Empathy** quotes SRComp p.32.

## 207. 🧠 The neurological tag on implants — cerebropathic IC picks among wired implants (TODO 430's follow-up — Matrix p.107, M&M pp.8, 38, 71; **full Foundry restart** (item data models changed; rebuilt packs), reload all clients; an Orthodox host with a Cerebropathic Black IC, a decker with a Datajack, Dermal Plating and Cerebral Booster)
*Live 2026-12-23 (mcp-api): read from the compendium data, not each sheet; the one ticked cyberlimb mod is the Direct Neural Interface. An owned Datajack is ticked by the update and a hand-ticked Dermal Plating stays.*
- [x] Open a **Datajack** from the compendium (or the decker's copy): the Cyberware sheet shows a ticked **Wired into the nervous system (cerebropathic IC, Matrix p.107)** box, editable. **Dermal Plating**, **Bone Lace**, a **Cranial Bomb**, a cosmetic eye and any cyberlimb *mod* (except the Direct Neural Interface) are unticked. A **Cerebral Booster** and a **Synaptic Accelerator** (bioware) are ticked; a **Muscle Toner** is not.
- [x] *(live 2026-12-28, `tests/e2e/old-world-update.spec.mjs`: the real load path, then a load at 0.10.0)* On an **old world** (owned copies made before the field): after the restart a decker's Datajack, Wired Reflexes and Smartlink are ticked and the Dermal Plating is not. Untick the Datajack by hand, restart again: the migration runs only once per world (0.10.0), so it stays unticked. A hand-ticked Dermal Plating stays ticked.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-last.spec.mjs`)* Knock the decker out with the cerebropathic IC and press its parting-shot button until the Effects Table gives an **implant** point (5 or 6; roll as GM until it does): the card offers Stress only to the ticked implants and says "picked among the N ticked as such". Never the Dermal Plating.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-last.spec.mjs`)* Untick every implant on that decker and repeat: the card says **⚠ … has no implant ticked as wired into the nervous system … picked among all N**. A decker with no implants at all gets no implant button; the card leaves the points to the GM.

## 208. 🎲 Daredevil's Karma Pool point by a GM-confirmed click (TODO 434's follow-up — SRComp p.29; JS only, reload all clients; a character with the Daredevil Edge and a Karma Pool, a GM and the character's player)
- [x] *(live 2026-12-25, `tests/e2e/edges-in-play.spec.mjs`)* The player presses **🎲 Use the point** on the row: a request card posts with a **✅ Add 1 Karma Pool point and mark it used (GM)** button, and the Pool and the "Used this session" box are UNCHANGED. On the player's client the ✅ is greyed; on the GM's it works.
- [x] *(live 2026-12-25, `tests/e2e/edges-in-play.spec.mjs`)* The GM presses ✅: the Karma Pool goes up by 1, the box is ticked, a result card names the old and new Pool, and the 📒 Ledger tab shows a **Karma Pool** line "Daredevil: the session's extra Karma Pool point (SRComp p.29)". The ✅ cannot be pressed twice (it greys), and the row's button is gone.
- [x] *(live 2026-12-28, `tests/e2e/half-done-odds.spec.mjs`)* Press **↺ Take the point back (GM)** on the result card: the Pool drops by 1, the box clears, another Ledger line says so. Press it with the box cleared by hand, or an empty Pool, and it warns instead.
- [x] *(live 2026-12-25, `tests/e2e/edges-in-play.spec.mjs`)* With the box already ticked, **Use the point** (if shown) and any stale ✅ only warn "already used"; nothing is added.

## 209. 🧠 Jack Itch and Scorched are wired (TODO 435 — SRComp pp.28-29; **full Foundry restart** (the Edge/Flaw item model gained `level`; rebuilt pack), reload all clients; a decker with Willpower 4 and the Jack Itch and Scorched Flaws; an Orthodox host with a Psychotropic Black IC)
*Live 2026-12-22 (mcp-api, driven from the console): setting the itch, clearing it and the +8 warning also pass; the Scorched steps are still to do.*
- [x] On the Jack Itch row press **🧠 Itch**: the dialog shows Willpower 4. Minutes jacked in 3 → +0; 4 → +1; 8 → +2; 28 → +7 (and "+8 in 4 min"); 32 → +8 with a red **frenzy** warning. Minutes since unjacking 4 from +5 → +3. Cancel writes nothing.
- [x] *(live 2026-12-25, `tests/e2e/edges-in-play.spec.mjs`; not the +8 frenzy warning, seen 2026-12-22)* Set the itch at +3 (12 minutes): the row ticks Active and reads **🧠 Itch +3**, a card says "+3 to every target number", and a skill roll's card now shows the Jack Itch +3 TN note; unticking Active removes it. At +8 the card warns of the frenzy and applies nothing.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-last.spec.mjs`)* A **Scorched** decker hit by the Psychotropic IC: the attack card says Scorched, offers **⚖ Offer the matching Edge or Flaw** and a GM-only **🧠 Roll the Willpower Test anyway**, and NO decker Willpower Test. Rolling it anyway with successes still says the conditioning is implanted, and the cure line says there is no monthly shrug-off. A decker without Scorched sees the usual Willpower button.

## 210. ↩ Driven back stops at a wall (TODO 313 — SR3 p.124; JS only, **reload all clients**, no restart; GM and one player, a gridded scene with a wall, a target token and an attacker token)
*Live 2026-12-22 (mcp-api, driven from the console): driven through SR3ETokenNudge.move on a temporary scene; also not moved when against the wall. The dialog, the player route and the Token HUD are still to do.*

- [x] Draw a normal wall one square east of the target. Knockdown result "driven back" on that target → **↩ Move back 1 m** with the attacker west of it: with a 1 m grid square and 1 m asked, the token moves up to the wall and no further; a 3 m ask with the wall one square away leaves it one square short and the warning says **stops at a wall**.
- [x] *(live 2026-12-25, `tests/e2e/knockdown-pushback.spec.mjs`)* A wall directly against the token (the push would cross it at once): nothing moves, the warning says the token **is against a wall — not moved**. (The book's +2 to target numbers while it cannot step back is the GM's call; nothing is applied.)
- [x] Open the door in that wall (a door set to *open*): the push goes through. Close it: blocked. A wall that blocks only sight/sound (movement *None*) does not stop it.
- [x] A wall BEHIND the token (away from the push) never blocks it.
- [x] *(live 2026-12-25, `tests/e2e/knockdown-pushback.spec.mjs`; the owner's own client moves it; someone who does not own it is refused)* As **Player2** on a token they own, and as a player routed through the GM client (`sr3e.token.nudge`): the same stop. The token's rotation is unchanged in every case.
- [x] *(live 2026-12-25, `tests/e2e/knockdown-pushback.spec.mjs`)* The Token HUD **Step 1 m** stops at a wall the same way.

## 211. 🦾 How full a cyberlimb is, on its row (TODO 256 — M&M pp.36-37, SR3 p.299; JS only, **reload all clients**; a character with a Cyber Hand, an Obvious Cyberarm and Eyes, Cyber Replacement, plus a Smartlink (Cyberlimb) and a Foot Anchor loose)
*Live 2026-12-22 (mcp-api, driven from the console): installed through SR3EItemMods.install rather than a mouse drag, and a Cyberarm Gyromount (4 ECU) stood in for the Foot Anchor.*

- [x] The Cyberware tab row of the Cyber Hand reads **0 / 2 ECU** (grey) and a hover tooltip says *Nothing installed*, then *Holds 0 / 2 ECU*.
- [x] Drag the Smartlink (Cyberlimb) onto the hand's row: the row reads **🔧1 0.5 / 2 ECU**; the tooltip lists the smartlink under *Installed mods* with the same line.
- [x] Drag the Foot Anchor (4 ECU) onto the same hand: a warning appears, it is installed, and the row turns amber **⚠ 4.5 / 2 ECU**, the tooltip adds *over capacity*. Drag the Foot Anchor onto the Obvious Cyberarm instead (it is the same actor, so it MOVES): the hand goes back to 0.5 / 2 and the arm shows 4 / 10; Essence is unchanged by the move.
- [x] Eyes, Cyber Replacement with two .2 options reads **.4 / .5 Essence free**; a third turns it amber.
- [x] An implant that holds nothing (a Datajack) shows no capacity text.

## 212. 🎲 Daredevil's point ends with the session (TODO 434 ruling — SRComp p.29; JS only, **reload all clients**; a character with Daredevil and a Karma Pool of 3, GM client)
*Live 2026-12-22 (mcp-api, driven from the console): all pass.*

- [x] Use the point and press the GM ✅: the Pool reads 4 and the box is ticked. On the character's sheet press **🍀 Refresh** (or GM tools **Refresh Karma Pools**): the Pool is back to 3, the box is clear, a card says the point ends with the session, and the 📒 Ledger has a **Karma Pool** line "Daredevil's point ends with the session — Karma Pool refreshed".
- [x] Press ✅ again, then clear the **Used this session** box by hand: the Pool drops by 1 once (no second drop), with a Ledger line "… \"Used this session\" cleared".
- [x] With the box clear (never used) a Refresh changes the Pool by nothing. With the Pool at 0 and the box ticked, a Refresh clears the box and the Pool stays 0.

## 213. 🧠 Communications implants and cyberweapons carry the neurological tag (maintainer ruling 2026-12-20 — M&M p.8; **full Foundry restart** (packs rebuilt); a world with a character who owns a Commlink, a Radio, a Hand Blade and a Datajack)
*Live 2026-12-23 (mcp-api): owned Commlink and Hand Blade are ticked by the update. The Street Samurai's spurs are the Cyberlimb versions, so clear, and The Face has no such implant.*

- [x] In the Cyberware compendiums, a **Commlink**, **Radio**, **Voice Modulator**, **Hand Blade**, **Spur** and **Hand Razors** show the item sheet's *Neurological* box ticked; a **Cyberlimb Mod** such as *Personal Comm Unit (Cyberlimb)* is clear.
- [x] *(live 2026-12-28, `tests/e2e/old-world-update.spec.mjs`)* After the 0.10.0 migration an owned Commlink and Hand Blade are ticked; one a GM unticked by hand stays unticked on a later run only if it was ticked-then-cleared after the migration (the migration only sets, never clears).
- [x] *(checked in the pack 2026-12-28, `tests/e2e/buy-and-build-odds.spec.mjs`: every commlink, blade, datajack and smartlink is ticked, except ones built into a cyberlimb, clear by the ruling in `neuro-implants.mjs` (M&M pp.38, 41))* Archetype characters (Street Samurai, The Face) import with their commlinks and blades ticked.

## 214. ⚡ Simsense Vertigo and Combat Paralysis reach the Initiative roll (TODO 436 — SRComp pp.25, 22; JS only, **reload all clients**; a character with Reaction 5 and 1d6, a second with 3 dice of wired reflexes, in an encounter)
*Live 2026-12-22 (mcp-api, driven from the console): the -1, the paralysis minimum, No, and not asking twice all pass for a one-die character; three dice and a Shift-click are still to do.*

- [x] *(live 2026-12-24, `tests/e2e/edges-initiative.spec.mjs`)* Give the first the **Simsense Vertigo** Flaw, box clear: Initiative is the usual 5 + 1d6. Tick **Active**: the card shows "⚖ Simsense Vertigo -1 (SRComp p.25) → 4 base" and the score is 4 + the die. A Shift-click physical-dice roll shows the same base.
- [x] *(live 2026-12-24, `tests/e2e/edges-initiative.spec.mjs`; three dice, rolled from the combatant, not Begin Encounter)* Give the second **Combat Paralysis** and Begin Encounter: a dialog offers the minimum (base + 3, every die a 1). Yes: three 1s, the card says Combat Paralysis took the minimum. No: it rolls normally. Next round it does NOT ask. A combatant added mid-combat is asked on its first roll only.
- [x] A character with neither Edge/Flaw rolls exactly as before.

## 215. 🧱 A push stopped at a wall offers +2 TN, can't step back (TODO 313 ruling — SR3 p.124; JS only, **reload all clients**; as §210 plus Player2 owning the target)

- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* After a ↩ push stops at a wall (or is against one), a chat card appears with **+2 TN, can't step back**; nothing is changed yet and a skill roll by the target has no cornered note.
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* Player2 (owner) and the GM can press it; the other player sees it greyed with the reason. It cannot be pressed twice. A card pressed after the token has moved warns "has moved since" and does nothing.
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* Pressed: a card says +2, and the target's next skill/attack rolls show "(cornered +2, SR3 p.124)" and a TN two higher; a Damage Resistance roll is unchanged. Move the token (drag or ↩ Step): the next roll has no +2 and the actor's `cornered` flag is gone.

## 216. 💥 Chunky Salsa reads the map (TODO 204 — SR3 p.119; JS only, **reload all clients**, no restart; GM and one player, a gridded scene (1 m a square) with a closed room of four walls about 6 m across, two target tokens inside and a grenade thrower; walls rated through the 🧱 Wall Barriers tool)

- [x] *(live 2026-12-26, `tests/e2e/salsa-map.spec.mjs`; the throw lands at its grid square's centre)* Rate the room's walls **Average Material (BR 4)**. Throw a **confined** grenade (Chunky Salsa ticked) so it lands inside: the 💥 dialog opens with the blast centre where it landed, each target at its token's offset (not on a ring), and one row per wall (🧱) with its distance, the Power there, its BR and **holds — reflects**. The note names the scene seeding and the blast's reach.
- [x] *(live 2026-12-26, `tests/e2e/salsa-map.spec.mjs`; blast placed from code; sketch driven by synthetic mouse events)* A wall 2 m off with Power 8 there and BR 4 reads **holds**; set its BR to **2** in the row: it flips to **falls — no rebound**, drawn red and dashed, and the targets' totals drop by its rebound. Flip it back with the select: it says **your call** and a later BR edit leaves your choice.
- [x] *(live 2026-12-26, `tests/e2e/salsa-map.spec.mjs`)* An unrated wall shows **⚠ unrated, assumed to hold**. Drag a target or a wall endpoint: the numbers and verdicts update; right-click deletes a wall and its row; click-drawing a new wall adds an unrated row. Raise the Power: a wall that held may now fall.
- [x] *(live 2026-12-26, `tests/e2e/salsa-map.spec.mjs`)* Post: the grenade card lists each caught target with a combined Power and "(a + b: n waves, p.119)". A target beside a wall that fell takes only the direct wave, less that wall's rating if it stood between.
- [x] *(live 2026-12-26, `tests/e2e/salsa-map.spec.mjs`; the sidebar and hole checks by the GM; walls made from code)* A **door** set open, or a wall made non-blocking (movement None), is NOT in the list. A wall the 🧱 flow broke (hole made) shows as the two pieces with the lowered rating; a door that fell is gone.
- [x] *(live 2026-12-26, `tests/e2e/salsa-map.spec.mjs`)* A scene with no walls near the blast: the dialog shows "No walls" and the targets, as before. The sidebar **💥 Chunky Salsa** tool still opens the blank sketch with its ring of actors and no wall rows seeded.
- [x] *(live 2026-12-26, `tests/e2e/salsa-map.spec.mjs`; blast placed from code)* A **defensive** grenade (−1 per half metre) offers only walls within its shorter reach.

## 217. 📤 Export a character to Nullsheen JSON (TODO 303 — JS only, **reload all clients**, no restart; a character with a race, skills, a firearm with a gas vent, a clip, a grenade, a drug, an implant, a spell and an Edge or Flaw; join as the owning player, then as the GM)
*Live 2026-12-22 (mcp-api, driven from the console): the round trip matches for a troll with a skill, a firearm, a spell, an implant, armour and an Edge; the header button and the download were not pressed.*

- [x] *(live 2026-12-25, `tests/e2e/nullsheen-import.spec.mjs`; the player who does not own it, and the GM)* The character sheet's window header shows **Export Nullsheen JSON** (file icon) beside **Print sheet**. A player who does NOT own the character sees neither; the GM sees both.
- [x] *(live 2026-12-28, `tests/e2e/half-done-odds.spec.mjs`)* Click it: the browser downloads `<character name>.json` (a name with `/` or `:` in it comes out with `_`). An info toast names the file. A character with a cyberdeck or other item type Nullsheen has no place for also shows a **warn** naming those items.
- [x] Open the file: `street_name`, `race` (capitalised), `attributes` is the ALLOCATION (a troll's Body 10 reads 5) with `raceBonuses.Body` 5, `cash` is the nuyen, `karma` is Good Karma, one `log` entry carries Total Karma, `skills` carry their `ATT` code and `type`.
- [x] *(live 2026-12-25, `tests/e2e/nullsheen-import.spec.mjs`)* **Round trip in the world:** run the **Import Nullsheen** macro on that file and paste the JSON. The new character matches the original: same attributes, skills, gear (a clip counted in reloads, a grenade with its quantity), implants at their graded Essence, spells with Force, Edges and Flaws as items (no "not in the Companion list" warnings except for custom ones).
- [x] *(live 2026-12-25, `tests/e2e/nullsheen-import.spec.mjs`)* What is NOT carried: wounds, Good Karma and Pool ledger lines, edited mods, Foundry flags, the Reaction and Initiative attributes. Confirm none of those appear in the file. (Vehicles, drones, the Karma ledger and the magic type ARE carried since §218.)
- [ ] Optional: load the file into nullsheen.com (the generator's own import) and confirm it opens. Nullsheen publishes no schema, so this is the only real check of the shape.

## 218. 🏁 The chase tracker's range-band strip (TODO 358 — SR3 pp.140-142; JS and CSS only, **reload all clients**; a vehicle chase window with three vehicles that have token pictures, one with damage)
*Live 2026-12-22 (mcp-api, driven from the console): found and fixed: the window crashed on the first vehicle picked with no quarry, and a faster vehicle ahead read as closing.*

- [x] Open 🚗 Vehicle Chase and add a Mach 6-style car, two cruisers. With **no quarry** ticked the strip says to tick one and shows each vehicle in its own lane, centred, with no lead crown.
- [x] Tick **Quarry** on the car: its lane gets a solid gold line and 👑; type 120 in one cruiser's Distance and 300 in the other. The strip redraws as you type (no focus loss): the cruisers sit left of the car in the order 120, 300, with a bar between each cruiser and the car and "120 m behind".
- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`)* Set the cruisers' speed above the car's: "closing N m/turn"; below: "opening"; equal: "holding". Press **Next Turn**: the distances update and so does the strip.
- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`)* Type a Distance below the cruiser's Acceleration Rating (e.g. 5 with Acceleration 10): its bar turns red and says "in ramming reach"; equal to the Acceleration it does not.
- [x] Type a negative Distance (-50): that vehicle jumps to the front, gets the 👑, and reads "50 m ahead". Put another vehicle at -50 too: "Side by side at the front" and no crown.
- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`; the lane's class, words and bar; not the ring's colour by eye)* Damage a vehicle (Light, then Serious): its token ring turns amber then red, the label shows in its row and the small bar fills.
- [x] *(live 2026-12-28, `tests/e2e/ew-and-typed-odds.spec.mjs`)* The strip is above the participant cards, scrolls if there are many vehicles, and nothing in it rolls, posts to chat or changes a distance.

## 219. 📤 Nullsheen export: vehicles, the Karma log and every Magic Type (TODO 303 rulings, 2026-12-21 — JS only, **reload all clients**; a character with a Magic attribute, a Karma ledger from a real award and a nuyen purchase, a linked car, a motorcycle and a drone; join as the owning player, then the GM)

- [x] *(live 2026-12-28, `tests/e2e/half-done-odds.spec.mjs`)* **Vehicles:** link a car, a motorcycle and a drone to the character (drop it on the sheet or set its driver). Export. The file has the car and motorcycle in `vehicles` (the motorcycle's `Seating` ends in `m`, each with a `Category`) and the drone in `drones` (no `Category`). A vehicle the player cannot observe, or driven by someone else, is absent. A warning lists any gear mounted on a vehicle.
- [x] *(live 2026-12-25, `tests/e2e/nullsheen-import.spec.mjs`)* **Round trip:** run **Import Nullsheen** on the file. Three new vehicle actors appear, each with the imported character as driver, keeping their type (a boat stays a boat, a truck a truck), handling, speed, body, armour, seating and cost.
- [x] *(live 2026-12-25, `tests/e2e/nullsheen-import.spec.mjs`)* **Log:** in the file `log` holds `addKarma` and `addNuyen` entries in the order they happened, with `Date`, a string `Amount` and the reason as `Notes`; the `addKarma` amounts add up to Total Karma (an early entry reads "Carried over from Foundry" if the ledger was shorter). `cash` plus `chargenCash` equals the character's nuyen. Good Karma and Pool lines are not in it.
- [x] *(live 2026-12-25, `tests/e2e/nullsheen-import.spec.mjs`; the ledger's lines, not the tab)* After importing, the 📒 Ledger tab shows those Total Karma and Nuyen lines, the last of each ending on the sheet's figure.
- [x] *(live 2026-12-25, `tests/e2e/nullsheen-import.spec.mjs`)* **Magic:** for each of Full Magician (Hermetic and Shamanic with a totem), Adept, Shamanist, Elementalist (with an element), Sorcerer and Conjurer: set it on a character with Magic, export, import. The Magic Type, Tradition, Totem and Element come back as set. In the file, a full magician shows `magicalChoice: "Full Magician"` and a tradition named Mage or Shaman; an aspected one `"Aspected"` with its type as the tradition name; an adept `"Physical Adept"`.
- [x] *(live 2026-12-28, `tests/e2e/nullsheen-import.spec.mjs`)* Import a file straight from the generator with Physical Adept (and one with Aspected / Shamanist): the Magic Type is Adept (or Shamanist), not Full Magician.
- [ ] Optional: load the exported file into nullsheen.com and confirm the Karma log and vehicles open.

## 220. 🧙 Wu Fa, the "Full" magic type migration and the generator's traditions (TODO 303 rulings, 2026-12-21 — **full Foundry restart** (data model: `magicStem`, `magicTraditionName`; a world migration), then reload all clients; a world with a character imported before this build whose Magic Type reads "Full" or is blank, a character with Magic and a Sorcery skill, a spell of each category, a conjuring skill)

- [x] *(live 2026-12-28, `tests/e2e/old-world-update.spec.mjs` and `rounds-rigs-and-contacts.spec.mjs`)* **Migration:** in a world with a character whose `system.magicType` is `Full` (set it in the console with `actor.update({'system.magicType':'Full'})`), restart. The console logs `0.10.0: <name> — actor {system.magicType: Full Magician}` and the sheet's Type shows Full Magician; its Spell Pool, astral projection and spell points work. A character set to Adept, Elementalist or blank is not touched. Run `game.sr3e.SR3EMigrations.force()`: nothing further changes. An unlinked NPC token imported the same way is fixed too.
- [x] *(live 2026-12-25, `tests/e2e/wu-fa-spirits.spec.mjs`)* **Wu Fa on the sheet:** on the Magic tab pick Type **Wu Fa**. A **Stem** select appears (Wood - detection … Water - illusion) and a **Tradition name** text box is always there. Pick Metal: the notes card below reads "Metal Wu Fa" with manipulation spells and sylphs. Pick another type and the Stem box hides.
- [x] *(live 2026-12-25, `tests/e2e/wu-fa-spirits.spec.mjs`; the warnings as the cast opens, not the roll)* **Spells:** as a Metal Wu Fa cast a manipulation spell: no warning. Cast a combat spell: an amber warning names the stem, "manipulation" and MitS p.19, and the spell still rolls. With no stem set the warning asks for one.
- [x] *(live 2026-12-25, `tests/e2e/wu-fa-spirits.spec.mjs`)* **Spirits:** as a Wu Fa open Summon Spirit and pick any spirit: an amber line says it conjures only its stem's spirits (sylphs for Metal) and Summon still works. As any other type no such line shows.
- [x] *(live 2026-12-28, `tests/e2e/rounds-rigs-and-contacts.spec.mjs`)* **Free spirits and spell points:** a Wu Fa gets the aspected 35 spell points, and donates Good Karma at 2:1.
- [x] *(live 2026-12-25, `tests/e2e/wu-fa-spirits.spec.mjs`)* **Export → import:** set Type Wu Fa, Stem Wood, Tradition Hermetic and export; the file has `magicalChoice: "Aspected"`, tradition `WuFa` with `stem: "Wood"`. Import it: Wu Fa, Wood, Hermetic come back, with no warning. Import a generator file with `WuFa` and no stem: one warning to pick the stem.
- [x] *(live 2026-12-25, `tests/e2e/wu-fa-spirits.spec.mjs`; Aztec, Islamic and Witchcraft of the names listed)* **Other traditions:** import a generator file whose tradition is Aztec Magic: Tradition Shamanic, Tradition name Aztec Magic. Islamic Magic: Hermetic. Psionicist, Druid Magic, Witchcraft, Wujen, Black Magic: Tradition blank, the name kept. Export each and the file names the same tradition; if you change the Tradition select away from its base before exporting it goes out as Mage or Shaman.

## 221. 🏁 The chase window's Initiative carries Simsense Vertigo (TODO 358 follow-up, SRComp p.25; JS only, **reload all clients**; a vehicle chase with a rigger or driver who has the Simsense Vertigo Flaw, Active ticked)

- [x] *(live 2026-12-28, `tests/e2e/rounds-rigs-and-contacts.spec.mjs`)* Add a vehicle with that driver to 🚗 Vehicle Chase and press its **Roll Initiative**. The driver's row ends in an amber "-1 Simsense Vertigo -1 (SRComp p.25)" and the score is one lower than the same roll with Active unticked (roll a few times; repeat with the driver jumped in).
- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`)* A passenger with the Flaw gets the same note on their own row; a passenger without it shows none. With Active unticked nobody shows it.
- [x] *(live 2026-12-28, `tests/e2e/rounds-rigs-and-contacts.spec.mjs`)* The vehicle's own Initiative roll from its sheet (jumped in or remote control) still shows the -1 as before.

## 222. 🛩️ Rigger 3 vehicle names and chassis types (TODO 240 — R3 Vehicle List; compendium pack fix plus a 0.10.0 world migration; **reload all clients**, packs rebuilt; a world that holds old copies of the six names, e.g. made on 0.9.1)
*Live 2026-12-23 (mcp-api): all steps pass; read from the data, not each sheet.*

- [x] **Pack:** open the Rigger 3 Vehicles and Drones compendiums. There is no entry named just "A", "P", "Lockheed", "Aeroquip", "Biohm" or "Harland". In their place: A/S-K Grande Concorde Semiballistic, Lockheed Arrow HSCT, Pratt & Whitney Sundowner (a drone), Aeroquip Redback Express (a drone), Blohm & Voss River Commander, Harland & Wolff Classique. Each opens with the stats it had.
- [x] **Types:** open the Lockheed C-260 Transport, Lockheed Arrow HSCT and Grande Concorde. The Type reads Fixed-wing and the Stall speed field is filled. The N-C Bergen tractor and trailer read as ground vehicles (car); the Vulkan Electronaut reads Submarine. Each one's "At the table" note names its real kind (aircraft, submarine), not "a wheeled road vehicle".
- [x] **Migration:** in a world with old copies of those eight actors (drag an old-pack copy in, or edit a copy back to the old name/type and set Book Page to the old page), run `game.sr3e.SR3EMigrations.force()` as the GM. Each is renamed and retyped, the text typed above the note is kept, and the note is rebuilt for the new type. A second `force()` changes nothing.
- [x] **A GM's edits are left:** rename a copy, or change its Type by hand, then `force()`: it stays as typed. A copy whose note you edited keeps your note.

## 223. 🌿 Spirits of the elements (MitS pp.105-106; JS and one new icon, **reload all clients**, no restart; a Wu Fa with Conjuring and the Metal stem, a hermetic mage with Conjuring, a shaman with Conjuring, a token on a scene)
*Live 2026-12-22 (mcp-api, driven from the console): summoning, the created sylph, Services and the mage's and shaman's lines also pass; the action charge, Control a Spirit and the sunrise list are still to do.*

- [x] As the Metal Wu Fa open Summon Spirit: **Sylph** is preselected and a group **Spirits of the Elements** lists Manitou, Salamander, Gnome, Sylph and Undine. The Drain line, a note on the sylph's domain (strong natural wind currents, line of sight) and no amber warning show; change Force and the Drain updates.
- [x] Pick Gnome, then an air elemental, then a city spirit: each shows the amber Wu Fa line naming sylphs. Summon still works.
- [x] *(live 2026-12-25, `tests/e2e/wu-fa-spirits.spec.mjs`; not Call / Stand by, nor the icon's dots)* Summon a sylph: no materials or ritual rows; one Complex Action is charged; Confirm creates **Sylph F4** with B 2, Q 7, S 1, Reaction 6, the printed powers plus its weakness, the spirit icon with five dots, and the card states the winds domain and 40 m. Its Magic tab row offers Call / Stand by and **Services** opens the nature-spirit window.
- [x] With that sylph still owing services, open the dialog again: Sylph warns one per domain; another spirit warns that you leave the winds domain and the sylph's services lapse.
- [x] *(live 2026-12-25, `tests/e2e/wu-fa-spirits.spec.mjs`; the undine not summoned, the contest opened from code)* As the hermetic mage pick Undine: an amber line says who summons spirits of the elements; Drain preview and Summon work. As a Hermetic mage try **Control a Spirit** on the Wu Fa's sylph: it warns, and still rolls. As the shaman the line says it is one learned type.
- [x] A **full wujen** (Tradition name *Wujen*): an elemental or a forest, storm or lake spirit shows an amber line; a city spirit or a gnome shows none.
- [x] **Invoke** a great form (an initiate with Invoking): a forest, storm or lake spirit's card lists the storm power, a city spirit's lists divination, and an elemental's lists neither storm nor cleansing.
- [x] *(live 2026-12-25, `tests/e2e/wu-fa-spirits.spec.mjs`; opened from code)* GM tool 🌅 lists the sylph with the nature spirits and removes it when ticked. The Magic tab's Domain list offers Wood, Flames, Ground, Winds and Waves.
- [x] A shaman opening Summon Spirit: the warnings, Drain preview and domain line appear (they did not before this build; the browser console shows no "Cannot access 'held' before initialization").

## 224. 📇 The Little Black Book's compound gear stubs, split (TODO 326 — LBB pp.38-61; compendium pack fix plus a 0.10.0 world migration; **reload all clients**, packs rebuilt; a world that holds copies of these contacts made before this build)
*Live 2026-12-23 (mcp-api, the installed pack and `force()` on copies made from the old pack): all steps pass; a second run touched 0 documents.*

- [x] **Pack:** open Mr. Johnson's Contacts. No contact has a "Metamagic [...]" gear line. The Antiquities and Oddities Dealer's Magic tab shows Initiate Grade 3 with Divining, Masking, Shielding; the Hermetic Academic Grade 2 with "Centering: Incantations" and Psychometry (its tooltip says SotA2063 p.49); the Lorekeeper Grade 2 with "Centering: Ancient Languages" and Masking; the Artificer/Enchanter Grade 1 Anchoring; the Talislegger Grade 1 Invoking.
- [x] **Guard:** the Corporate Security Guard has one Light Security Armor (6/4) and a Security Helmet (1/2). Mark both worn: the armour total reads 7/6.
- [x] **Trid Pirate:** "CMT Avatar (with vidlink display)" is a cyberdeck with its stats, and there is an Electronic Shop.
- [x] **Categories:** Cult Regalia, Firearms Accessories and the Lorekeeper's scrolls are still gear, each with a GM note.
- [x] **Migration:** with old copies of those contacts in the world (and one unlinked token), run `game.sr3e.SR3EMigrations.force()` as the GM. Each ends as above. A second `force()` changes nothing.
- [x] **A GM's edits are left:** on fresh old copies, give a stub a description or a price, wear one of the Guard's suits, or set the Dealer's Initiate Grade to 1; `force()` leaves those as they are.

## 225. 📇 Little Black Book: the Trid Pirate's cyberware and the contacts' Magic Types (TODO 326 follow-up, LBB pp.39, 42, 54, 61, 66; JS, compendium pack and the 0.10.0 world migration; **reload all clients**, no restart; packs rebuilt, so install them with Foundry closed; a world holding old copies of these contacts)
*Live 2026-12-23 (mcp-api, the installed pack and `force()` on copies made from the old pack): all steps pass; a second run touched 0 documents.*

- [x] **Pack:** the Trid Pirate has "Eyes, Cyber Replacement" and an "Obvious Cyberarm" (its description has a GM note about electronics tools), no cyberears, and Essence 3.
- [x] **Magic tab, from the pack:** Parasecurity Expert is a Conjurer; Triad Member Somatic / Adept; Paramed Shaman Shamanic with totem Bear and no type; Hermetic Academic Hermetic with no type.
- [x] **Migration:** with old copies in the world (one already split by section 224, one unlinked token), run `game.sr3e.SR3EMigrations.force()` as the GM. The same results; Essence stays 3 and the Essence hole stays 0; no "Essence hole" notification. A second `force()` changes nothing.
- [x] **A GM's edits are left:** on fresh old copies, set the Pirate's cyberears to Alphaware, or the Paramed Shaman's totem to Rat; `force()` leaves them.

## 226. 🚗 One list of vehicle types (found live 2026-12-22 — SR3 pp.44, 88-89; JS only, **reload all clients**; a motorcycle, a helicopter and a ship from the Vehicles packs, a rigger with a VCR and a Bike skill)
*Live 2026-12-22 (mcp-api, driven from the console): the sheet and the chase pass for five types.*

- [x] Open the motorcycle's sheet: **Type** reads *Motorcycle*. Change its name or any stat: the Type is still Motorcycle (it used to become Car). The same for the helicopter and the ship.
- [x] Add the motorcycle to 🚗 Vehicle Chase: its Chase Type starts as *Motorcycle / Motorbike*; the helicopter starts as *Helicopter*.
- [x] *(live 2026-12-28, `tests/e2e/rounds-rigs-and-contacts.spec.mjs`)* The rigger drives the motorcycle: **Driving Test** finds the Bike skill, and a Control Pool field caps at its rating. A character with *Card Games* and *Car B/R* but no Car gets no driving skill for a car.
- [x] *(live 2026-12-25, `tests/e2e/nullsheen-import.spec.mjs`)* Export a character who drives the motorcycle to Nullsheen JSON and import it: the vehicle comes back as a motorcycle.
- [x] *(live 2026-12-23, the restore function run on its own, not the whole `force()`)* **Migration:** set a book motorcycle's Type to Car (one dragged from the pack, one unlinked token), plus a real car and a home-made one. Run `game.sr3e.SR3EMigrations.force()`: the first two read Motorcycle again, the others stay Car, and a second run changes nothing. A renamed one stays Car (its pack link is empty).

## 227. 🎯 The tracker stays on the right fighter (found by simulated play 2026-12-23; JS only, **reload all clients**; GM and two players in a started combat, the movement ruler on)

- [x] *(live 2026-12-28, `tests/e2e/tracker.spec.mjs`)* Click through ten rounds, *Next Turn* and *Next Round*, with the movement prompts coming up: the highlighted row is always the fighter whose action it is, on every client.
- [x] *(live 2026-12-28, `tests/e2e/rounds-rigs-and-contacts.spec.mjs`)* A spell or shot straight after a new round fills that fighter's action pips.
- [x] *(live 2026-12-23, `tests/e2e/tracker.spec.mjs`; the score set from code)* Edit an initiative score in the tracker mid-round: the rows re-sort and the same fighter stays highlighted.

## 228. 🚗 Vehicles face the way they drive (2026-12-23; 171 top views turned round, art only, **reload all clients**)

- [x] *(live 2026-12-28, `tests/e2e/ew-and-typed-odds.spec.mjs`)* Drag a sedan, a truck, a tank and a jet onto a scene: at rotation 0 each one's front points down the screen.
- [x] *(live 2026-12-28, `tests/e2e/throws-rigs-roads.spec.mjs`)* With Foundry's *Automatic Token Rotation* on, drive one across the map: it leads with its front.

## 229. 🛑 Interception, the light and the offer to run (2026-12-23; JS only, **reload all clients**; GM, two fighters on a scene)
- [x] *(live 2026-12-28, `tests/e2e/melee-options.spec.mjs`)* Intercept in a dark scene with friends in the melee: the interceptor's TN stays **4** (5 walking, 8 running); the passer's takes every row. The window says so, and the card offers no further opponents (SR3 p.108).
- [x] *(live 2026-12-28, `tests/e2e/rounds-rigs-and-contacts.spec.mjs`)* A scene with **token vision off** and no light sources: the attack window's visibility starts at *not impaired*. With token vision on and no light it starts at *Full Darkness*.
- [x] *(live 2026-12-28, `tests/e2e/movement.spec.mjs`)* Declared *Walking* at Quickness 6: the move that takes you past 6 m in all brings *Switch to running?* at once, not on the move after it.

## 230. 👻 A player summons, dismisses and wards (found by simulated play 2026-12-23; JS only, **reload all clients, the GM's first**; a player with a Conjuring mage)
- [x] *(live 2026-12-23, `tests/e2e/magic.spec.mjs`)* As the **player**: Magic tab → summon a spirit, then **Confirm Summoning**. The spirit appears in the directory, the player can open and run it, and in a running fight it joins the tracker. Before the fix nothing appeared.
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* Spend its last service, or dismiss it, as the player: the actor, its tokens and its tracker row go.
- [x] *(live 2026-12-23, `tests/e2e/magic.spec.mjs`, a real click)* As the player, cast a ward and click a place for it: the ward and its token appear and the player owns it. The prompt says to click where its centre goes, not to detonate a blast.
- [x] *(live 2026-12-28, `tests/e2e/rounds-rigs-and-contacts.spec.mjs`)* With no GM connected, Confirm Summoning says so (*is a GM connected?*).

## 231. 🌀 A player's result on someone else's actor (found 2026-12-23; JS only, **reload all clients, the GM's first**; a player who owns neither the spirit, the host nor the vehicle)
- [x] *(live 2026-12-23, `tests/e2e/magic.spec.mjs`)* **Banishing:** a player's mage banishes an enemy elemental in the tracker. The result card appears and the spirit's Force drops. Before the fix the roll ended with no result.
- [x] *(live 2026-12-23, `tests/e2e/magic.spec.mjs`; the hits were given, not rolled)* **Insect spirit** (true-form, Force 6): the dialog says TN 12. Losing by 2 leaves it at Force **5**, not 10 (MitS p.128).
- [x] *(live 2026-12-28, `tests/e2e/ew-and-typed-odds.spec.mjs`)* *(connect and disconnect live 2026-12-23, `tests/e2e/matrix-connect.spec.mjs`; Overwatch and a mark were written from code, not by a hack roll)* **Matrix (Defragged):** a player's decker connects to a GM-owned host and is listed in its users; disconnecting takes them off. A failed hack raises the host's Overwatch.
- [x] *(live 2026-12-23, `tests/e2e/miji.spec.mjs`)* **MIJI:** a player's rigger infiltrates an enemy vehicle's network: the breach is written on the enemy vehicle and the card appears.
- [x] *(live 2026-12-28, `tests/e2e/ew-and-typed-odds.spec.mjs`)* *(rolled dice seen live 2026-12-23, `tests/e2e/magic.spec.mjs`; typed hits not yet)* **Spell Defense counts** (🔴 it spent the dice and never reduced a spell, in every release up to 0.9.1): a mage declares dice covering a friend; an enemy casts at the friend. The mage rolls: the card says "caster successes 8 → 5", the next card offers the dice left, *Proceed* gives the friend their Spell Resistance button. Type the hits instead of rolling (physical dice): the same.
- [x] *(live 2026-12-23, `tests/e2e/magic.spec.mjs`)* **Reflecting** (MitS p.78, a mage who knows it): the roll's card says *reflecting hits*; beating the caster's successes offers *throw it back*.

## 232. ⚔ A melee weapon keeps its Reach (found 2026-12-23; **full Foundry restart** — the item model and a 0.10.0 migration)
- [x] *(live 2026-12-23, `tests/e2e/melee-options.spec.mjs`)* Drag a Katana from the compendium onto a character: Reach **1**. Draw it and put it away: still 1. Before the fix it read 0 from the moment it landed, in every release up to 0.9.1.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* A 0.9.1 world after the update: weapons characters already carry have their printed Reach back (a Staff 2, a Sword 1); a Reach typed by hand other than 0 is untouched.

## 233. 🤝 Magic that writes on someone else's character (found 2026-12-23; reload every client, the GM's too)
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`)* A player leads a ritual with another player's mage and an NPC spotter: **The team goes dual-natured** sets all three, and **Everyone back to their own state** returns all three. Before the fix the button died at the first teammate.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`)* **Aid Sorcery** lent to another player's mage is recorded on them; they draw its dice, and at Force 0 the spirit is marked vanished though they do not own it.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`)* **Hand over** an elemental: the new master's player owns it and sees it under Spirits and places.
- [x] *(live 2026-12-23, `tests/e2e/magic-shared.spec.mjs`; the hits were given, not rolled)* A GM's mage banishes a player's spirit and loses: the player's client rolls, and the mage's Magic is down for the fight. The same for a ward's backlash.

## 234. 🏃 A charge into Full Defense (found by simulated play 2026-12-23, CC p.86; JS only, **reload all clients**)
- [x] *(live 2026-12-23, `tests/e2e/melee-options.spec.mjs`; also the unhurt/hurt split: +2 on the Knockdown Test when the counter-blow lands)* A fighter on Full Defense blocks a charging attacker: the card says *Charge failed* and gives the attacker, and only them, a **Quickness (5) Test**. Before the fix nothing followed.
- [x] *(live 2026-12-23, `tests/e2e/melee-options.spec.mjs`; the dodge's figures were set, not rolled)* The defender does not block but dodges clean: the same button on the dodge's card.
- [x] *(live 2026-12-23, `tests/e2e/melee-options.spec.mjs`)* The dodge is not enough: the Damage Code staged on that card has the charge's **+1 Power**.

## 235. ⏱ A score changed or a fighter added mid-round (found 2026-12-23, SR3 p.104; JS only, **reload all clients, the GM's first**; three fighters at 25, 15 and 8 in a started combat)
- [x] *(live 2026-12-23, `tests/e2e/tracker.spec.mjs`)* The 15 is acting: raise the 8 to 30. The 15 is still highlighted on every screen, the raised fighter is next, and the 25 does not go again before pass 2. In every release up to 0.9.1 the 25 went twice and the raised fighter lost their turn.
- [x] *(live 2026-12-23, `tests/e2e/tracker.spec.mjs`)* Add a fighter mid-round and roll only their initiative: whoever is acting still is, and nobody who has acted goes again. It used to restart the round.
- [x] *(live 2026-12-23, `tests/e2e/tracker.spec.mjs`; the scores are set one at a time, not through the shift-click window)* Begin Encounter, then shift-click the dice in one fighter at a time: the highest is highlighted when all are in.
- [x] *(live 2026-12-23, `tests/e2e/tracker.spec.mjs`; the initiative roll itself, not the Sheaf card's button)* Trigger IC in pass 2 (Matrix): it acts in pass 2, in score order with those still to act, and from pass 1 next round.

## 236. 📥 A Nullsheen import carries what the character bought and what their ware does (found 2026-12-24 with real exports; JS only, **reload all clients, the GM's first**; the last step needs a world stamped below 0.10.0)
- [x] *(live 2026-12-24, three real exports imported and deleted again)* Import a new character: the nuyen on the sheet is what they had **left**, and a notice says what was spent, what is unspent and the SR3 p.63 tenth. Before the fix every new character arrived with their whole starting money as well as the gear.
- [x] *(live 2026-12-24, the same)* Two of a gun arrive as two guns; a bonded Sustaining Focus arrives as a focus with its Force and spell; "Low - 1 Month" becomes a Low Lifestyle row in Upkeep.
- [x] *(live 2026-12-24, the same)* An adept with Improved Reflexes 2 has +4 Reaction and 3 Initiative dice; the power reads *[2]*. Before the fix imported powers, cyberware and bioware gave no Attribute, Reaction or Initiative bonus at all.
- [x] *(live 2026-12-24, the same)* Armor and Physical Barrier arrive as Transformation spells; Aptitude names its skill; Unarmed Combat is a Combat skill.
- [x] *(live 2026-12-24, `tests/e2e/nullsheen-import.spec.mjs`)* Import someone who overspent: the notice is a warning with the amount over, and the nuyen is 0.
- [x] *(live 2026-12-25, `tests/e2e/spell-targets.spec.mjs`; the dodge offered to each target)* Import a character with Fireball: it is an Elemental spell, and casting it offers the gunshot dodge and soak.
- [x] *(live 2026-12-24, `tests/e2e/nullsheen-import.spec.mjs`; built by the sheet's exporter, not downloaded)* Export a character from the sheet and import the file: the same nuyen, not less the gear.
- [x] *(live 2026-12-28, `tests/e2e/nullsheen-import.spec.mjs`)* A world updated from 0.9.1 with imported characters: their ware and powers have their bonuses, and Fireball is Elemental. A bonus or category the GM typed is untouched.

## 237. One grenade can be thrown, and imported gear weighs once (bug fixes, 2026-12-24)

No restart (JS only).

- [x] *(live 2026-12-24, `tests/e2e/gunfight-rules.spec.mjs`)* Drag **one Throwing Knife** from the compendium onto a character: Quantity 1, and it opens the target list. "10 Throwing Knifes" arrive as 10 at 20¥.
- [x] *(live 2026-12-24, `tests/e2e/clouds-and-launchers.spec.mjs`; the throw itself not made with the bought one)* **Buy one grenade** (🛒 Buy gear, quantity 1), pay: it arrives with Quantity 1 and can be thrown. Buy three: 3.
- [x] *(live 2026-12-24, `tests/e2e/nullsheen-import.spec.mjs`)* **Import a character** that carries several medkits or clips: the Gear tab's ⚖ Carried counts each one once (three 5 kg medkits = 15 kg), and throwing knives arrive under Weapons, not as arrows.
- [x] *(live 2026-12-24, `tests/e2e/carried-and-seen.spec.mjs`)* **A crash passenger's seat belt** (2026-12-24): press *Occupant resists the crash* and Cancel the question. The button is still live, the ⏳ panel still lists the step, and answering it rolls once.

## 238. Cancel means cancel (bug fixes, 2026-12-24)

No restart (JS only). For each: no card, no dice spent, no change to anyone, nothing left on the map, no window left open.

- [x] *(live 2026-12-24, `tests/e2e/cancel-walk.spec.mjs`)* **Shoot**, with the skill and without: Cancel or ✕ in Select Target, Fire Mode, the GM's window, Weapon Roll Options and Defaulting.
- [x] *(live 2026-12-24, `tests/e2e/cancel-walk.spec.mjs`)* **Melee**: Select Target, either side's Defaulting, Called Shot, the GM's window.
- [x] *(live 2026-12-24, `tests/e2e/cancel-walk.spec.mjs`)* **Throw a grenade and a shuriken**: the roll options, the Combat Pool, Select Target, the GM's window.
- [x] *(live 2026-12-24, `tests/e2e/cancel-walk.spec.mjs`)* **Cast** a bolt, an area spell, a buff and a new sense: every window from Cast to the Spell Pool, and the GM's secret-cast card. The area's circle goes too.
- [x] *(live 2026-12-24, `tests/e2e/cancel-walk.spec.mjs`)* **Astral combat, dispelling, banishing**: every window. In the dispel's pool window *Skip* rolls without the pool; *Cancel*, Esc and ✕ stop it.
- [x] *(live 2026-12-24, `tests/e2e/cancel-walk.spec.mjs`)* **Summoning, casting a ward, a contested roll**: the first window of each.
- [x] *(live 2026-12-24, `tests/e2e/cancel-buttons.spec.mjs`)* **Esc and right-click while aiming a grenade's circle**: the circle goes, the grenade is not spent.
- [x] *(live 2026-12-24, `tests/e2e/cancel-buttons.spec.mjs`)* **The character sheet's buttons**: skill and attribute rolls, healing, perception, surprise, ritual sorcery, sustaining, resisting damage, Interception, shopping, street, Spend Karma, places, foci, the threat scan, Spell Defense. The first window of each, and the later ones of the rolls.
- [x] *(live 2026-12-24, `tests/e2e/cancel-buttons.spec.mjs`)* **The vehicle sheet's buttons**: driving, crash, collision, Drone Comprehension, a vehicle weapon, MIJI, infiltration; and the GM's Award Karma, Hand of God and Funds.
- [x] *(live 2026-12-24, `tests/e2e/cancel-cards.spec.mjs`; the ⏳ list itself not looked at)* **Card buttons**: on a Knockdown Test, a Full Defense dodge, Spell Defense, an aura reading, a defaulted healing test, a crash, a side-fire Driving Test and ⚙ Apply Stress, close the window with ✕: nothing is posted, the button keeps its label and opens the window again; ⏳ still lists the step. Rolling it then marks it done.
- [x] *(live 2026-12-24, `tests/e2e/cancel-cards.spec.mjs`)* Shift-click (physical dice) on Damage Resistance and Drain, then Cancel: the same, and the Spell Pool dice are back.
- [x] *(live 2026-12-24, `tests/e2e/everyday-combat.spec.mjs`)* Shift-click the GM's **⚔ Resolve now** in melee, then Cancel the physical dice: both sides have their Combat Pool dice back, and the button rolls it again.
- [x] *(live 2026-12-24, `tests/e2e/everyday-combat.spec.mjs`)* The same when a **player's** Submit opened the physical dice window: the other fighter's dice come back too, and the GM's *Resolve now* rolls what both submitted.
- [x] *(live 2026-12-24, `tests/e2e/astral-pool-and-objects.spec.mjs`)* The same in astral combat (a player's Submit, both sides' pools and the initiate's dice) and in a contested roll (the GM's button).
- [x] *(live 2026-12-28, `tests/e2e/cancel-walk.spec.mjs`; the card windows in `cancel-cards.spec.mjs`)* An open Matrix run, Stress, summoning's Control, contacts and the windows opened from chat cards: the same walk.

## 239. Healing spells drain by the wound; Aptitude on a spell; the empty second gun (bug fixes, 2026-12-24; JS only, **reload all clients**)
- [x] *(live 2026-12-24, `tests/e2e/healing-drain.spec.mjs`)* Heal on a patient with 3 boxes (Moderate): the Force window has a **Drain Level** picker set to "the patient's wound level"; the Drain card says M. Picking Deadly by hand makes it D (SR3 p.194).
- [x] *(live 2026-12-24, same play)* Antidote: the picker has only L, M, S and D (the poison's Damage Level), and the Drain card uses it (SR3 p.193).
- [x] *(live 2026-12-24, same play)* Aptitude in Sorcery: the cast card says "Aptitude −1" and the target number is one lower (SRComp p.18).
- [x] *(live 2026-12-25, `tests/e2e/healing-drain.spec.mjs`)* The same Edge in Conjuring on a summoning; Incompetence in Sorcery on a cast (+1).
- [x] *(live 2026-12-25, `tests/e2e/healing-drain.spec.mjs`)* Aptitude in Conjuring on a banishing.
- [x] *(live 2026-12-24, same play)* Two pistols in hand, the other one empty: the Fire Mode window has no *Fire both*. Load it: *Fire both* is back.
- [x] *(live 2026-12-25, same play)* Treat on a Light wound: the card says it is permanent after 2 Combat Turns (half of 5, rounded down, SR3 p.194). A spell with "+1(M)" Drain, such as Nutrition: 10.

## 240. Hollow point rounds (CC p.38, 2026-12-24; **reload all clients**; the pack entries need `npm run packs:install` with Foundry closed)
- [x] *(live 2026-12-24, `tests/e2e/hollow-point.spec.mjs`)* Load a pistol from a clip named "10-Rnd Clip (Hollow Point)": the reload window and the gun say Hollow Point, and the attack's Damage Code is 1 Power higher.
- [x] *(live 2026-12-24, `tests/e2e/hollow-point.spec.mjs`; the resistance roll carries the Power, Knockdown not played)* An unarmoured target's soak card: 2 more Power (3 in all), the note says why, and Roll to Resist and any Knockdown use that Power.
- [x] *(live 2026-12-24, `tests/e2e/hollow-point.spec.mjs`)* A target in armour 5/3: the armour reads 8 either way, the target number is Power − 8.
- [x] *(live 2026-12-25, `tests/e2e/hollow-point.spec.mjs`)* After the update, a hollow point clip owned before it says Hollow Point on the sheet; its own notes are kept.
- [x] *(live 2026-12-25, `tests/e2e/hollow-point.spec.mjs`)* The compendium's hollow point clips have orange tips and arrive as Hollow Point.

## 241. 🚗 A vehicle's damage and its guns' memory (found live 2026-12-25 — SR3 pp.145, 149, 153, 157; JS and the data model, **restart Foundry, then reload all clients**)
*Vehicles had Body × 2 boxes behind a sheet of ten, forgot the rounds they fired, and Drone Comprehension offered one die.*

- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`)* A Body 2 vehicle with 3 boxes takes a Serious hit: 9 boxes, not 4. In a chase 6 boxes read Serious, 9 still Serious, 10 DESTROYED; nothing reads DISABLED.
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* A Body 8 truck at 6 boxes: its Driving Test shows *Serious (+3)* (it showed Light).
- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`; the combat's own reset called, not a whole round played)* A vehicle's gun fired twice in one phase: the second window starts at 10 rounds already fired, and the box can be changed. The driver's next phase clears it, with only the driver in the tracker.
- [x] *(live 2026-12-25, `tests/e2e/vehicles-in-play.spec.mjs`)* 📡 Drone Comprehension on a Pilot 4 drone offers 4 dice; +2 for a secondary drone.

## 242. A spirit's own attack, and the Corporate Security Guard (bug fixes, 2026-12-25; JS, **reload all clients**; the contact needs `npm run packs:install` with Foundry closed)
- [x] *(live 2026-12-25, `tests/e2e/spirit-attack.spec.mjs`; an earth elemental, the exchange not resolved)* A land spirit or earth elemental attacks from its sheet's **Natural attack** row: no Default window, its Reaction in dice, its Combat Pool on offer, (Force + 4)S, and +1 Reach for the elemental (SR3 pp.264-267).
- [x] *(live 2026-12-25, `tests/e2e/spirit-attack.spec.mjs`)* Someone attacks that spirit in melee: its corner defends with the same Reaction dice and Damage Code.
- [x] *(live 2026-12-25, `tests/e2e/spirit-attack.spec.mjs`)* An air elemental's sheet says the book gives it powers only; attacking anyway warns and goes on.
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`)* After the update, a Corporate Security Guard already in a world has Willpower 3, Charisma 2; one whose numbers the GM changed is left alone (LBB p.38).

## 243. ⚡ Surprise is remembered (TODO 440, SR3 p.109; JS only, **reload all clients, the GM's first**; an encounter with two player characters and two hostile NPC tokens, at least one unlinked pair)
*Seen live 2026-12-28 (`tests/e2e/new-in-0100-rest.spec.mjs`): two unlinked copies, only the one that rolled tagged; a hidden token called *someone unseen*; the ranged attack window's warning, and none against someone he beat; successes typed in the GM window; a name ticked by hand for someone who never rolled (it was lost on Save until this date); tags going at the end of the turn and in a new round. Still not covered: exploding dice, the melee, vehicle and spell windows, sides and *action passed* in the GM window.*
*Seen live 2026-12-27 (`tests/e2e/new-in-0100.spec.mjs`): one card rewritten as four people roll; who is surprised by whom, ties, and *completely surprised*; the tracker tags on the GM's and a player's screens; the GM-only button; the warnings; the line on the Damage Resistance card; a tag going when the turn ends; **Clear surprise**. Not covered: exploding dice, a hidden token, unlinked copies, the attack windows, a new round.*
- [x] *(live 2026-12-28, `tests/e2e/fight-and-care-odds.spec.mjs`)* Before Begin Encounter, each rolls **⚡ Surprise** from the sheet (players from their own seats). One card appears and is rewritten after each roll; a 6 rolled on with 💥 counts in the final number.
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100.spec.mjs`, `tests/e2e/new-in-0100-rest.spec.mjs`)* The card names who is surprised by whom; equal successes surprise both; someone beaten by every opponent reads *completely surprised*. A hidden token is not named on the card.
- [x] *(live 2026-12-28, `tests/e2e/surprise-and-typed-melee.spec.mjs`)* The combat tracker tags the surprised; the tooltip names the surprisers. The **⚡ Surprise** button shows for the GM only.
- [x] *(live 2026-12-28, `tests/e2e/surprise-and-typed-melee.spec.mjs`)* A surprised character attacks the one who surprised him: a warning on picking the target and a line above Combat Pool (ranged), both lines on the melee boxing card; the attack still goes through. Attacking someone he beat warns of nothing.
- [x] *(live 2026-12-28, `tests/e2e/surprise-and-typed-melee.spec.mjs`)* The surpriser attacks the surprised: the dodge window and the Damage Resistance card carry the no Combat Pool line (try a vehicle-mounted weapon and a spell too).
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`)* Two unlinked copies of one NPC: only the token that rolled is tagged and warned.
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100.spec.mjs`, `tests/e2e/new-in-0100-rest.spec.mjs`)* End the surprised character's turn (the player's End Turn and the GM's): the tag and warnings go. A new round: all gone without touching anything.
- [x] *(live 2026-12-28, `tests/e2e/surprise-and-typed-melee.spec.mjs`)* GM window: change successes and sides, tick a name by hand, tick *action passed*, **Clear surprise**; each rewrites the card and tracker.

## 244. Physical dice as a player setting (TODO 439; JS, **reload all clients**)
*Seen live 2026-12-27 (`tests/e2e/new-in-0100-more.spec.mjs`): a cancelled shot hands its Combat Pool back once and posts nothing; a cancelled soak leaves its button working.*
*Seen live 2026-12-27 (`tests/e2e/new-in-0100.spec.mjs`): one player's setting leaves the others rolling; a typed roll; Cancel posts nothing; Shift-click rolls digitally. Not covered: pools handed back on Cancel, soak, Drain, opposed cards, initiative.*
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* With **Physical dice** off (System settings), rolls behave as before; Shift-click on a skill still asks for successes.
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* Turn it on for one player only: their skill, weapon, soak, Drain and initiative rolls ask; the GM's and others' rolls do not.
- [x] *(live 2026-12-27, `tests/e2e/new-in-0100.spec.mjs`)* With it on, Shift-click rolls digitally, including through a roll window confirmed with a plain click.
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* Cancel a weapon or spell roll that committed Combat or Spell Pool: nothing is posted and the pool is back (once, not twice).
- [x] *(live 2026-12-28, `tests/e2e/cancel-cards.spec.mjs`)* Cancel a soak, Drain, Knockdown or dodge window: the card button works again and its Waiting-on step is still open.
- [x] *(live 2026-12-28, `tests/e2e/ew-and-typed-odds.spec.mjs`)* Cancel an opposed card's window (melee, astral, a Matrix test): pools are back and the GM's Resolve now rolls it.
- [x] *(live 2026-12-28, `tests/e2e/surprise-and-typed-melee.spec.mjs`)* A player cancels a roll that spent another actor's pool (the other side of melee): it is handed back through the GM.
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`)* Initiative from the combat tracker with the setting on: one window per combatant you roll; Cancel leaves that one without a score.

## 245. 📖 Book pages in the sheets' tooltips (TODO 438; JS only, **reload all clients**)
*Seen live 2026-12-27 (`tests/e2e/page-tooltips.spec.mjs`): the page on an Attribute, a Skill, a gun, Initiative and the Firearms heading, named once and unchanged after an edit; none on Edit, Delete and the tabs; a page on a vehicle, host, agent, IC and ward sheet (Defragged). Not covered: Orthodox pages, a vehicle's gun.*

- [x] *(live 2026-12-27, `tests/e2e/page-tooltips.spec.mjs`)* On a character sheet, hover 🎲 on an Attribute, a Skill, a gun and Initiative: each shows its hover text, if it had one, then the book and page. Edit, delete and the tabs show no page.
- [x] *(live 2026-12-28, `tests/e2e/surprise-and-typed-melee.spec.mjs`)* Hover *Reset All Pools*: one tooltip, not two. Change a number so the sheet re-renders: the page is still named once.
- [x] *(live 2026-12-28, `tests/e2e/surprise-and-typed-melee.spec.mjs`)* Heal / Perception / Surprise, which already cite a page, show it once.
- [x] *(live 2026-12-28, `tests/e2e/surprise-and-typed-melee.spec.mjs`)* Headings (Adept Powers, Sorcery, Conjuring, Firearms, Derived Pools) show a page on hover.
- [x] *(live 2026-12-28, `tests/e2e/surprise-and-typed-melee.spec.mjs`)* Matrix tab: Dumpshock names Matrix Defragged p.27; switch the world to Orthodox and it names SR3 p.227.
- [x] *(live 2026-12-28, `tests/e2e/surprise-and-typed-melee.spec.mjs`)* A vehicle's gun cites SR3 pp.151-153; an Orthodox IC's Initiative SR3 p.223; a ward's condition boxes SR3 p.176; an agent's and a host's buttons show Matrix Defragged pages.

## 246. ⏻ Orthodox host side: shutdown (Matrix p.112, TODO 441; JS and CSS, **reload all clients**; `matrixRuleset` = orthodox)
*Seen live 2026-12-27 (`E2E_ORTHODOX=1`, `tests/e2e/orthodox-extras.spec.mjs`): the shutdown from start to dump, with the stale card; paydata; the random sheaf (Replace) and Nasty Surprise; the trigger-step card, its alert and shutdown buttons. Not covered: the new-round reminder, an unlinked NPC decker, Add after.*
*Setting an Orthodox host to Shutdown did nothing.*

- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* On an Orthodox host sheet, the Shutdown alert button opens the countdown window with rolled, editable turns (Security Value ÷ 2 dice, added) and a final warning of 1-3. Cancel starts nothing.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* Start: a GM-only card shows the turns left and **End of a Combat Turn**; the host sheet shows the same under Host Shutdown. A player sees neither.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* With a player's decker logged on, ending a turn rolls their Sensor in secret on the GM card; on a success, **Tell** whispers that player that a shutdown is running, without the number.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* At the warning turn the player is told how many turns remain. No more tests are rolled.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* After the last turn the GM card lists each decker on the host; **Dump** posts the dump shock card (Willpower, Stun, Power = Security Value) and logs them off.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* Clicking an older turn card after a newer one only warns. A new combat round while a shutdown runs reminds the GM.

Paydata (Matrix p.50):
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* **💰 Paydata…** on the host sheet rolls points, a file size for each and its defence by the host's Security Code. **Re-roll** changes them; **Keep on this host** brings the same list back next time.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* Typing Days unsold lowers the points still worth selling by 1 a day, at 5,000¥ each. Enter in a box does not close the window.

Random sheaf, Nasty Surprises and the step prompt (Matrix pp.113-116):
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* **🎲 Random sheaf…** on a host with steps offers **Add after** and **Replace**, rows editable, ending in Shutdown. The chosen rows show in the Security Sheaf table; Cancel changes nothing.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* **☠ Nasty Surprise** shows one result; **Add to host Notes** appends it on the Notes tab.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* With a decker logged on, a failed or contested System Test that lifts the tally past a step whispers the GM (not the player) a card naming the steps. Editing the tally by hand on the Matrix tab does the same; lowering it does not.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* A Passive Alert step's button sets the alert on the host and the decker's Matrix tab, and the next System Test window shows the +2. A Shutdown step's button opens the countdown.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* An unlinked NPC decker's token passing a step also prompts.

## 247. 🔎 Data search (Matrix pp.129-131, TODO 441; JS only, **reload all clients**)
*Seen live 2026-12-27 (`E2E_ORTHODOX=1`, `tests/e2e/orthodox-extras.spec.mjs`): the window, the wrong area hidden, too many searches, the card, paying once and only by the owner, the GM's button. Orthodox world only. Not covered: a 💥 on a detailed search, the wrong-party roll itself, the private card.*
Rules, card and fees are unit-tested (`data-search`); this is what only a client shows. Run it in each ruleset.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* Matrix tab (both rulesets) has **🔎 Data search**; it opens for the owner and the GM.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* Dice start from Computer (Search Operations); the TN line follows every tick. Switching to *One database*
      hides the general rows; picking a sample database fills its modifier.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* More searches than half Intelligence: an amber warning, and it still rolls.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* A detailed search (TN 8): a 💥 card appears on a 6 and the result waits for the last explosion.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* The card shows the time in hours or days and one row per way of spending extra successes, with fees.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* 💴 (owner): pick the split, the amount follows, Cancel leaves the button; Pay takes the nuyen once, with a
      ledger line, and the button is dead on the GM's client too. Another player's button is greyed.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-last.spec.mjs`)* 👂 (GM only) rolls 1D6 / 3D6 (+2D6 data haven) vs 6 or 10 and whispers the result to the GM.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* *Result card to the GM and me only* hides the card from other players.

## 248. 🛡 Orthodox IC options — armor, shield, shift, expert, cascading, trap, party cluster (Matrix pp.83-87, TODO 441; data model, **restart Foundry, then reload all clients**; Orthodox world)
*Seen live 2026-12-27 (`E2E_ORTHODOX=1`, `tests/e2e/orthodox-extras.spec.mjs`): armor, shield with Penetration and Chaser, a party cluster with Area, expert offense in the IC's window, and a trap sprung from a full monitor. Not covered: shift, expert defense, cascading, the sheet's ticks.*
Set-up: a Green host with Security Value 6, a Killer IC Rating 5 deployed on it, a decker logged on with an Attack utility.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* The IC sheet's **IC Options** section keeps each tick and number after closing and reopening. Shield with Shift, and both expert ratings at once, show a ⚠ and are not refused.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* Armor: the decker's ⚔ Cybercombat card says *Armor −2 Power*; a Power 6 attack gives the IC's corner TN 4. With **Area** ticked in the dialog it is −4.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* Shield: the dialog's TN is 2 higher with a named line; **Penetration** takes it off, **Chaser** makes it +4. Shift the other way round. Changing target refills the TN.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* Expert offense 2: the IC attack window pre-fills 8 dice and the IC resists with 4 in the decker's card. Expert defense 2 is the reverse.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* Cascading: an IC attack with no successes offers **attack dice +0 → +1** (GM only; greyed for the player); a hit fully resisted offers **Rating +1**. After the click the next attack window shows the raised dice / Power. On a Green host the offer stops at +2. The sheet's numbers can be cleared.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* Trap: **Link IC** adds a second IC. Crash the first (assign boxes from the decker's hit): the GM alone gets the 🪤 card; its button deploys the linked IC on the host. Filling the monitor by hand on the sheet offers it too.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* Party cluster of 3: the IC attack window's TN is 2 higher with a named line; the decker's TN to hit it is 3 higher, not with **Area**.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* A Defragged world's IC sheet is unchanged.

## 249. 🧠 Orthodox decker interface: pure DNI, reality filter, trodes, ICCM, RAS (Matrix pp.18-21, TODO 441; Orthodox world, data model, **restart Foundry, then reload all clients**)
*Seen live 2026-12-27 (`E2E_ORTHODOX=1`, `tests/e2e/orthodox-extras.spec.mjs`): the four Initiative figures; the RAS figures (not in each roll window); the ICCM filter's two buttons and the jack-out test, greyed for another player.*
*An Orthodox character with a deck (MPCP 6, Response 1), Reaction 5, Intelligence 6, Willpower 4, on the Matrix tab, user mode VR-Hot.*

- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* With nothing ticked, Initiative is as before (7 + 2D6) and the Interface row is all unticked.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-last.spec.mjs`)* Tick Pure DNI: 10 + 3D6; add Reality filter: 12 + 4D6 and the Hacking Pool figured on MPCP 5; each effect is a line on the Initiative card.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-last.spec.mjs`)* Trodes alone: 3 + 2D6. A tick survives closing and reopening the sheet; unticking a pre-ticked item stays unticked.
- [x] *(live 2026-12-28, `tests/e2e/orthodox-last.spec.mjs`)* Jacked in (VR), a Quickness roll, a Stealth roll, a shot, a melee exchange and a throw show "RAS override +8" in the TN; a Computer roll does not; changing the attribute in the roll window moves the TN with it.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* 👁 Perception shows the RAS box ticked, +8; unticking takes it off.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* No RAS override ticked: +4 on a Computer roll and on the System Test TN, +8 Perception. Log off: all of it goes away.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* With ICCM ticked, a black IC hit offers two resistance buttons (Body and Willpower) and ⏏ Jack out: TN = IC Rating − 2, +2 more with the icon down; a fail offers it again.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* The decker's player can press ⏏ Jack out and another player cannot.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* A Matrix Defragged world shows none of this.

## 250. 📇 Little Black Book contacts against the printed pages (bug fixes, 2026-12-25; JS, compendium pack and the 0.10.0 world migration; **reload all clients**, the pack needs `npm run packs:install` with Foundry closed; a world holding old copies of the Freedom Fighter, the Triad Member and the Street Vendor)
*Seen live 2026-12-28 (`tests/e2e/new-in-0100-rest.spec.mjs`): a Street Vendor firing with Pistols 2 and no defaulting window; an old Freedom Fighter and two old Street Vendors through the update, the raised skill keeping its 4. Not covered: the Triad Member's staff and old copy, the Ghoul, the Firefighter's coat, unlinked tokens.*
*Seen live 2026-12-27 (`tests/e2e/new-in-0100-more.spec.mjs`): the installed pack's Freedom Fighter, Mercenary, Triad Member (Quickness 7, Reaction 9) and Street Vendor (Pistols 2). Not covered: firing with them, and contacts already in a world.*

- [x] *(live 2026-12-27, `tests/e2e/new-in-0100-more.spec.mjs`)* A Freedom Fighter dragged from the compendium shows Quickness 5 and Strength 7 (LBB p.46); a Mercenary shows Body 7, Quickness 6, Strength 7 (p.40).
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* Give the Street Vendor a heavy pistol and fire it: it rolls Pistols 2, with no defaulting window (p.52). The same for the Triad Member's staff (Pole Arms).
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* The Triad Member's sheet shows Quickness 7, Reaction 9 and 3D6 Initiative, and Killing Hands is offered at Moderate (p.54).
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* The Ghoul shows Essence 5 and no Karma Pool (p.52); the Firefighter's coat can be worn and gives 4/2 (p.66).
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`)* After the update, the same contacts already in a world (sidebar and unlinked tokens) read the same, the Triad Member has no "Mystic Armor" skill, and a skill the GM had raised is left as it was.
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`; the update run a second time writes nothing)* A second reload changes nothing (no new "0.10.0" lines in the console).

## 251. 📚 Printed stats corrected (2026-12-26; **restart Foundry**; the packs need `npm run packs:install` with Foundry closed; the last two steps need a world stamped below 0.10.0)
*Seen live 2026-12-28 (`tests/e2e/new-in-0100-rest.spec.mjs`): an old Sony CTY-360, Flex Hands and Nightvision take the printed figures in the update. Their "At the table" text was not looked at.*
*Seen live 2026-12-27 (`tests/e2e/new-in-0100-more.spec.mjs`): the pack figures for the Sony CTY-360, Nightvision and the Power Cord. The migration is not covered.*
*Matrix Defragged p.35, Rigger 3, Cannon Companion, Matrix p.169, Man & Machine and MitS figures that disagreed with the page.*

- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* Compendium: the Sony CTY-360 deck reads Firewall 0 and Response 1; the USS New Hampshire reads Speed 50, Accel 4, Signature 7, Autonav 4; Nightvision reads Target 6(V), Drain +1(L); the Power Cord costs 150.
- [x] *(live 2026-12-28, `tests/e2e/old-copies-refreshed.spec.mjs`)* A character who owned the old Sony CTY-360, Flex Hands (cost 0) and Nightvision: after the migration they read the new figures, and the "At the table" text quotes them.
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`)* The same character's item with a figure the GM had typed (say a deck Response of 9) keeps it.

## 252. 🖧 Matrix contacts (Matrix pp.126-129, TODO 441; JS and the compendium pack; **reload all clients**, the pack needs `npm run packs:install` with Foundry closed)
*Seen live 2026-12-27 (`tests/e2e/new-in-0100-more.spec.mjs`): the Matrix Contacts folder and its eight entries. The rest is not covered.*
*A runner with Etiquette 4 (Matrix 6) and two contacts, one linked to the pack's Info Broker.*

- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* *Mr. Johnson's Contacts* has a **Matrix Contacts** folder with eight entries; the Decker opens with Computer (Decking 7), a Kraftwerk-8 equipped and Essence 3.9.
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* 🔎 Legwork, Ask the contact: picking the Info Broker contact ticks *A Matrix contact* and picks Etiquette (Matrix); another contact unticks it.
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* Tick the data haven: the TN drops by 2, a Wrong Party dice box shows 3 (with the Companion closed), and the card has one 👂 button with that many dice, GM only.
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* A social modifier of +3 raises the TN by 3 in the window and on the card.
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* Search the Matrix with Shadowland and the data haven both ticked: −2 once, not −4.

### Worms (Matrix pp.92-94, Orthodox world; JS and CSS)
*Seen live 2026-12-27 (`tests/e2e/orthodox-extras.spec.mjs`): a player's three entries and the GM's six, planting in a program, the worm's try at a deck, a deathworm's +2 on cybercombat, removal. Not covered: subsystems, crashworm, spawnworm.*
*A decker with a deck (MPCP 6, Hardening 2, Sensor 4), Computer 6, Attack and Armor utilities, on a host.*

- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* The Matrix tab has 🪱 Worms; a Defragged world has none. The player sees only Plant, Check and Remove; the GM sees the three GM entries too.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* Plant, a program of rating 4 with a rating 4 worm: Computer dice at TN 6, the note says 4 successes; the card says whether it took.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* Plant in a subsystem: the System Test opens with *Infect* and utility 4; on a win the GM is whispered *Record it on the host*. The next System Test on that subsystem whispers the worm's try.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* GM, *A worm tries this deck*: dice = rating, TN 6, 3 successes needed; the card is whispered and the player sees no worm name. *Record it* puts it on the tab for the GM only.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* Deathworm 4 recorded: System Test, Cybercombat, maneuver and the resistance corner are at +2.
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* Crashworm on Attack: success offers the Glitch Table; a crash result's click marks the program crashed (↻ Reload).
- [x] *(live 2026-12-28, E2E_ORTHODOX=1, `tests/e2e/orthodox-odds.spec.mjs`)* Spawnworm: Drain picks the highest program; it shows −N 🪱 on the sheet; Next Combat Turn keeps eating it, marks it crashed at 0 and moves on.
- [x] *(live 2026-12-27, E2E_ORTHODOX=1, `tests/e2e/orthodox-extras.spec.mjs`)* Remove, MPCP: TN 6 + rating − Disinfect; the success card's click takes the record off. A player cannot press another decker's buttons.

## 258. 📋 The Nullsheen import checks the character against the creation rules (TODO 437; JS, **reload all clients**; a world whose importer macro is current)
*Seen live 2026-12-27 (`tests/e2e/new-in-0100.spec.mjs`): a faulty export's card, its faults and pages, a name with `<` as text, whispered to the importer and the GMs only. Not covered: a legal export, the generator methods, real adepts and magicians.*
*Made-up exports only: a legal human street samurai, and a copy with two categories on one priority letter, a specialised skill, a clip of the wrong size and no language above 2.*

- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`)* Import the legal one: a whispered *Creation check* card says nothing is over a limit, lists what passed and the money left; a player who is not the importer and not a GM does not see it.
- [x] *(live 2026-12-27, `tests/e2e/new-in-0100.spec.mjs`)* Import the faulty one: the card lists each fault under *Over the limit* or *Worth a look* with its page, and a pop-up gives the counts. Names with `<` in them show as text.
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`)* The actor's ratings, nuyen and items are the same as before this change (since 2026-12-28 a specialised skill comes in 1 lower, SR3 p.57; same test, *Pistols* 6 shows 5 (7)).
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`)* A character with Karma spent: one "past creation" line and no budget lines.
- [ ] One real export from each generator method in use (priority, point-based, Sum to Ten): note what its `cgmethod` says, and that no budget error is false.
- [ ] A real magician adept and a real aspected magician: the Magic priority and Spell Point lines match a hand check.

## 259. 💥 Blasts on Impact armour, and Stress for bioware (SR3 p.119, M&M pp.126-128; JS, **reload all clients**; the Long Haul note needs `npm run packs:install` with Foundry closed)
*Seen live 2026-12-27 (`tests/e2e/new-in-0100-more.spec.mjs`): a flechette blast against 5/3 armour uses twice Impact.*
*Seen live 2026-12-27 (`tests/e2e/new-in-0100.spec.mjs`): the Damage Resistance card of a blast opens on Impact at Power − 3, a shot on Ballistic. A thrown frag grenade's card opens on Impact too (`grenades-prone.spec.mjs`). Not covered: a thrown (f) grenade, Chunky Salsa, Stress, electrical damage.*
*A character in an armor jacket (5/3), a frag grenade and an (f) one, a character with cosmetic bioware and no cyberware.*

- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* Throw the frag grenade: the soak card opens on *Impact (3)*, TN = the Power at that distance − 3. Ballistic can still be picked by hand.
- [x] *(live 2026-12-28, `tests/e2e/grenades-prone.spec.mjs`)* The (f) grenade: the card uses the flechette armour (the higher of Ballistic and twice Impact), whichever row is chosen.
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`)* Sidebar → Chunky Salsa: post it, press *Resist*: the card shows the Power and Damage Level of that target, on Impact.
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`)* Stress on the cosmetic bioware rolls 1 die; the same item marked Cultured rolls 4.
- [x] *(live 2026-12-28, `tests/e2e/walls-dice-and-contacts.spec.mjs`)* Wound effects with *Electrical attack* ticked on the character without cyberware: the ordinary Wound Effect Table is used.

## 260. ✦ Astral combat, Spell Defense and rituals by the book (SR3 pp.173-191, MitS pp.38, 78-79, 169; JS, **reload all clients**)
*Seen live 2026-12-28 (`tests/e2e/ritual-sorcery.spec.mjs`): a ritual whose Sorcery Test failed says the spell fails, and offers neither a resistance test nor holding it (until this date it did).*
*Seen live 2026-12-28 (`tests/e2e/new-in-0100-rest.spec.mjs`): the cast window rolls a Spellcasting specialization's dice (Sorcery 3 as 5); buying it with Karma first was not tried.*
*Seen live 2026-12-28 (`tests/e2e/new-in-0100-rest.spec.mjs`): 2 Sorcery and 5 Spell Pool dice declared for Spell Defense: the warning, and 2 used. Dispelling was not tried.*
*Seen live 2026-12-27 (`tests/e2e/new-in-0100.spec.mjs`): 9M projecting and 7M perceiving with a (STR+3)M weapon focus. The rest is not covered.*
*Seen live 2026-12-28 (`tests/e2e/astral-pool-and-objects.spec.mjs`): the equal roll — to the attacker, base damage, the other side resists.*
*A projecting magician with a bonded, active (STR+3)M weapon focus, Charisma 6, Strength 4, Sorcery 6 and an Astral Combat specialization; a second magician; a spirit in astral form.*

- [x] *(live 2026-12-27, `tests/e2e/new-in-0100.spec.mjs`)* The projector's armed attack is 9M (Charisma + 3). Perceiving instead of projecting, it is 7M (Strength + 3).
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* The card rolls the better of the weapon skill (with the focus's Force) and Sorcery with its specialization. A spirit in astral form rolls its Force and is not asked to default.
- [x] *(live 2026-12-28, `tests/e2e/astral-pool-and-objects.spec.mjs`)* An equal number of successes: the attacker wins at base damage and the other side gets the resist button.
- [x] *(live 2026-12-28, `tests/e2e/half-done-odds.spec.mjs`)* Spell Defense with 2 Sorcery and 5 Spell Pool dice: a warning, and 2 Spell Pool dice are used. Dispelling offers no more than the Sorcery dice.
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* A Spellcasting specialization bought with Karma adds its dice to a cast.
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs` — the card posted directly, no spell cast)* An elemental spell at a shielded target: the resist card has the shielding dice, named.
- [x] *(live 2026-12-28, `tests/e2e/ritual-sorcery.spec.mjs`)* A Heal ritual asks for the wound level, and its Drain uses it. A leader who used Spell Pool dice has none for Drain; all ones on the Sorcery Test adds +2 to the Drain target number.

## 261. 🖧 Matrix Defragged by the book: IC, agents and the decker (MDF pp.10-36; JS, **reload all clients**; ruleset Matrix Defragged)
*Seen live 2026-12-28 (`tests/e2e/new-in-0100-rest.spec.mjs`): an Attack program with no successes leaves Overwatch at 0 and a Browse adds one; the IC defends at TN 4 plus its damage (sixes rolled on not seen); a deployed IC on no host's stock list counts its host's Threshold (read from the code's own figure, no resist card posted); *Tortoise +2* in the program and Hacking Action windows.*
*Seen live 2026-12-28 (`tests/e2e/new-in-0100-rest.spec.mjs`): a host generated at System Rating 4: every IC with a damage code reads 4 and a level.*
*Seen live 2026-12-27 (`tests/e2e/new-in-0100-more.spec.mjs`): ten boxes and the TN from an icon's own damage; an agent's own Attack and the plain (Rating)L; a blank IC damage field; Firewall and tier from the host it runs on, and a tier changed by hand staying; Tortoise and alerts in the node prompts; Reboot Node on Hacking. Not covered: Overwatch, the generator, logging on.*
*A decker with Hacking and Computer at different ratings and a cyberdeck; a host with a deployed IC and an agent.*

- [x] *(live 2026-12-27, `tests/e2e/new-in-0100-more.spec.mjs`)* A Rating 2 IC and a Rating 8 IC both show ten damage boxes; so does the agent. With 3 boxes filled the IC's cybercombat card is at TN 6.
- [x] *(live 2026-12-27, `tests/e2e/new-in-0100-more.spec.mjs`)* An agent with *Attack: Deadly (Overload)* attacks at (its Rating)D; with no utilities and no better deck utility, at (Rating)L.
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* An IC with its damage field cleared attacks with its stat block's code (Killer: Serious, ARis: Light).
- [x] *(live 2026-12-27, `tests/e2e/new-in-0100-more.spec.mjs`)* An IC deployed but not listed as stocked resists with the host's Security Threshold as Firewall.
- [x] *(live 2026-12-28, `tests/e2e/sheet-and-window-odds.spec.mjs`)* Tortoise mode: every matrix dialog names *Tortoise +2* and its TN is 2 higher; the log on card too.
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`)* A decker with Computer listed above Hacking: ⚡ Hacking rolls Hacking. With no Hacking skill the default window opens.
- [x] *(live 2026-12-27, `tests/e2e/new-in-0100-more.spec.mjs`)* With a host alert up, a Computer node prompt's TN is unchanged and a Hacking one is +2. Reboot Node asks for Hacking.
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`, `tests/e2e/new-in-0100-more.spec.mjs`, `tests/e2e/mdf-matrix.spec.mjs`)* Roll an Attack program that misses the host Threshold: Overwatch does not move. The IC's dice line shows TN 4 (plus its damage) and sixes rolled on.
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`)* Generate a Matrix Defragged host at System Rating 4: its IC's damage reads 4L, 4M or 4S (Ripper also 4L Biofeedback).
- [x] *(live 2026-12-28, `tests/e2e/new-in-0100-rest.spec.mjs`, `tests/e2e/new-in-0100-more.spec.mjs`, `tests/e2e/mdf-matrix.spec.mjs`)* Deploy a hand-stocked IC on a Red host: its sheet's tier reads Red and it rolls 4 Initiative dice. Change the tier by hand: it stays.
## 262. 🩹 Healing by the book: patches, specialisations, Spell Pool (SR3 pp.82, 129, 181, 305; JS, **reload all clients**)
*Seen live 2026-12-27 (`tests/e2e/new-in-0100-more.spec.mjs`): steps 1, 2 (no dermal armor) and 4, on the cards.*
*Seen live 2026-12-27 (`tests/e2e/new-in-0100.spec.mjs`): step 3 (First Aid specialization dice, named on the card). The rest is not covered.*

1. A character with **Filter: Blood** (rating 2) and a Deadly wound: 🩹 Healing → Stabilize → Trauma patch. The card's TN is 4 + dermal armor + 2, and says so.
2. Same character carrying an **Antidote Patch [5]**: the Stabilize window says the patch gives no dice. A troll without the filter gets +4 dice (5 less dermal armor 1).
3. A medic with **Biotech 4 (First Aid 6)**: the first aid card shows 6 dice plus the medkit's, and names the specialisation.
4. A caster with **Sorcery 3 (Spellcasting 5)** casts Heal asking for 9 Spell Pool dice: the card rolls 5 + 5 and says the pool was capped. Only 5 Spell Pool is spent on the roll.

## 263. 🐢 Tortoise users, scope mounts and corrected pages (SR3 pp.208, 280; JS, **reload all clients**; the packs need `npm run packs:install` with Foundry closed)
*Ruleset Orthodox for steps 1-3. Seen live on 14.371, 2026-12-28 (`E2E_ORTHODOX=1`, `orthodox-extras.spec.mjs`; `gear-prices.spec.mjs`), but for an Imaging Scope onto a gun whose top mount is taken: the Rangefinder was the one tried.*

1. A decker in Tortoise mode logged on to a host: ⚡ Dumpshock posts a card that says a tortoise user cannot be hurt, with no Resist button. The same decker in VR-Hot gets the button.
2. Fill the Tortoise decker's Matrix Condition Monitor from an IC hit: the crash card says the icon crashes, with no dump shock to resist.
3. Hit the Tortoise decker with lethal black IC: the icon takes its damage; the card offers no test for the decker's own body.
4. Drag an **Imaging Scope** onto a gun with a top accessory: it warns that the top mount is taken and does not go under. A **Rangefinder** is top only too (CC p.33, ruled 2026-12-27).
5. The compendium has the **Aeroquip Redball Express** and the **Saeder-Krupp D.J. Locker**, and the Steel Lynx reads R3 p.175.

## 264. 💴 Prices by formula, outfits that add up, and corrected gear (SR3 pp.284, 298, 302-303; CC pp.33-53; data model: **full Foundry restart**; the packs need `npm run packs:install` with Foundry closed)
*Steps 1-7 seen live on 14.371, 2026-12-28 (`tests/e2e/gear-prices.spec.mjs`), but for Safe Target System, the load total following a raised Body, and the two-jacket warning. Step 8 waits for the 0.10.0 world update.*

1. Drop **Memory (Varies)** on a character and open it: a *Memory (Mp)* box sits above Cost. Type 300: Cost becomes 45,000 and Essence 1. Set the grade to Alpha, type 150: the price is Alpha's, once. Type over Cost by hand: it stays.
2. 🛒 Buy gear, search **Builtin Device**: the box asks for the device's normal price; 1,500 makes the base cost 6,000. Add it to the cart, pay, receive: the item costs 6,000. Pick another item: the box goes away.
3. 🛒 Buy gear, **Scanner — Retinal**: a Level list; Level 4 is 4,000¥, 6/72 hrs. The same for **Safe Target System** and **Tracker Rnds**.
4. **Heavy Security Armor** on a Body 6 character: the armour row and the carried load say 19 kg. Raise Body: the load follows.
5. Wear the Armante "Dallas" Shirt, Slacks and Vest: one line, *outfit (3 pieces)*, 2/0. The shirt alone is 0/0. Add an Armor Jacket: 6/3 (the outfit is one layer). Wear both Dallas jackets: the sheet warns about the pieces marked *.
6. Add **Bike Gyro-Stabilization Gear** to a 12,000¥ bike: 3,000¥.
7. A **Rangefinder** on a gun with a top accessory warns that the top mount is taken.
8. The world update: an old Net Rnds (Large) at 3,000¥ is 300¥, an old "Supplies 21" is *Savior Supplies*, and a price you typed yourself is unchanged.

## 265. 🎯 Specialisations give their dice (bug fix, 2026-12-28, SR3 pp.82, 245; JS only, **reload all clients**)
*A specialisation bought with Karma or added on the skill's sheet showed there and gave no dice; the Roll Skill window's controls changed nothing. `tests/e2e/new-in-0100-rest.spec.mjs` covers the boxes ticked below.*
*A character with Pistols 6 (a gun you own at +1), Athletics 4 (Running +1), a blade skill with that blade at +3.*

- [x] *(live 2026-12-28)* Fire the gun: the card reads *Pistols 6 (7)* with the specialisation's name. The blade's melee dice are its skill + 3.
- [x] *(live 2026-12-28)* 🎲 on a skill: the window lists every specialisation with its dice; picking one changes the pool, and picking another skill starts again without one. The card names the one used.
- [x] *(live 2026-12-28)* 🏃 Sprint rolls Running's dice; without Athletics its card says *defaulting to Body*.
- [x] *(live 2026-12-28, the rating raised directly, not through Spend Karma)* Raise Pistols by one with Karma: the gun's total stays 7 (SR3 p.245). A specialisation picked from the skill sheet's own dropdown does the same.
- [x] *(live 2026-12-28: a jumped-in rigger's Gunnery card, the Escape Artist card and the Driving Test window; for a chase, a ward and the IVIS Test only the dice count)* A vehicle's Driving Test, a chase, a vehicle weapon's Gunnery, Escape Artist, a ward and the IVIS Test each add the matching specialisation at its own level.
- [x] *(live 2026-12-28)* In the Roll Skill window, a character with Enhanced Articulation: the category tick adds and removes its die.

## 266. 🔫 Machine pistols are fired with Pistols (SR3 p.86, the maintainer 2026-12-28; JS only, **reload all clients**)
*A character with Pistols 5, no Submachine Guns, and a Ceska Black Scorpion from the compendium.*

- [x] *(live 2026-12-28, `tests/e2e/pistols-and-cards.spec.mjs`)* Fire the Black Scorpion: the card reads *Pistols 5*, not a default. An SMG on the same character still defaults from Pistols.
- [x] *(live 2026-12-28, `tests/e2e/pistols-and-cards.spec.mjs`)* Take an accessory off the Black Scorpion: the test asks for *Pistols B/R*.
