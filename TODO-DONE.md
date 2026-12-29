# TODO — done

Finished items, moved here from [TODO.md](TODO.md) by `npm run todo:archive`. Kept for the
record: each keeps its number, its reasoning and the commit that closed it, because code,
tests, CLAUDE.md and commit messages cite them by number. In number order.

⚠ Several entries record something **left open** or **noticed and not fixed** inside an
otherwise finished item. If one of those becomes work, give it a new number in TODO.md.

## 1. ✅ Audit and remove dead code — **DONE 2026-09-14**

> **Done.** Both blockers had landed (#4 move-by-wire, #8 the `Mods` parser), and TODO 12 made
> `packs-src/` the source of truth, so the harvest below was a check rather than an extraction.
> Every row of the hand-authored macros was compared by name against `packs-src`:
> agents 17/17 and hosts 10/10 ship (`sr3e-mdf-agents`, `sr3e-mdf-hosts`), medical 19/19;
> drugs 90/92 — the two missing rows ("MDA, MDMA, other amphetamines", "Somaware Biotech Sleep
> Inductor") are in no SR3 book; cyberware and bioware ship under the packs' own spellings
> (`Reaction Enhance [N]`, `Bone Lace, …`), and the rest were invented rows (`Synaptic Booster`,
> `Cerebral Booster 3`, `Adrenal Surge`). The macros' numbers were older than the packs' and are
> not kept.
>
> **Deleted:** the 11 `populate-*-v2.js`, `populate-skills-v2.js`, `populate-{cyberware,bioware,
> agents,drugs,hosts,medical,macros,odm-cyberdecks,odm-programs}.js`, the four `update-*-images.js`,
> `scripts/update-compendium-images.mjs` (every pack it named is pre-split), and the root
> `build-armor-pack.mjs` / `build-cyberdeck-pack.mjs`. **Bug fixed with it:** the `ready` hook
> auto-created *Populate SR3E Programming Agents* and *Populate SR3E DataHosts* in every GM's
> macro library, and both could only fail. The Orthodox pickers' "run the populate macro" warnings
> now point at Configure Source Books.
>
> **Kept:** `import-sr3-character.js`, `generate-chrome-threat.js` (the `ready` hook creates both)
> and `populate-mr-johnsons-contacts.js` (parsed by `tools/lib/johnson-generator.mjs` and the
> johnson tools). `tests/macros.test.mjs` pins all of it. The notes below are the original audit.

**Root cause: the book split renamed every content pack from `sr3e-<type>` to
`sr3e-<book>-<type>`, and no macro was updated.** 24 of 27 macros in `scripts/macros/`
target a pack that no longer exists and fail at `game.packs.get()` returning undefined.

Nothing under `scripts/` is unreferenced at file level — the loaded code is clean. All the
rot is in `scripts/macros/` plus two root build scripts.

### DECISION (2026-08-04): retire the populate pipeline, don't repair it

**Retiring costs nothing — the macros were already superseded, not merely broken.**

The book split did not use them. `3437608` and `39f8946` touched only `system.json`,
`packs/`, `archive/` and tests; **no migration script was ever committed**. The split was
done by direct LevelDB manipulation from throwaway scratchpad scripts — which is why
`archive/non-sr3-content/*.json` carries raw `_key` values and the README's restore snippet
is `db.put(_key, doc)`.

So a more capable pipeline already exists and is what actually gets used:

1. **Direct LevelDB / `fvtt package`** — LevelDB ↔ YAML/JSON. Scriptable, diffable, needs no
   live world. This is what performed the split.
2. **Edit in Foundry** — unlock pack → edit → lock. Writes to LevelDB, commits to git.
   Already the documented workflow for icons.

Compendium content kept working through the split because it is **static data in committed
LevelDB files** — Foundry reads packs from the `system.json` declarations and the files on
disk at load. The macros are authoring-time only, with no runtime role, so their breakage
has no user-facing effect at all.

Packs ship as committed LevelDB in git and are the source of truth. Population was a
one-time bootstrap.

**This does not relax the harvest requirement below** — retiring the *code* still destroys
the *data* in the seven inline-data macros unless it is extracted first. Sequence stays:
harvest → delete.

⚠ CLAUDE.md's "Compendium population — correct pattern" section documents the temp-doc →
`importDocument` → delete workflow as core. Update or remove it when this lands, or the docs
will describe a pipeline that no longer exists.

### Delete now — cannot run, nothing to lose

- **`build-cyberdeck-pack.mjs`** — three independent reasons: input
  `rawdata/cyberdecksDF.json` **missing**, output pack `sr3e-cyberdecks` **missing**, and
  it writes NeDB `.db`, which exists nowhere in `packs/` (v13 uses LevelDB directories).
- **`build-armor-pack.mjs`** — input `rawdata/Armor.json` survives, but output
  `packs/sr3e-armor` is gone and it writes the same obsolete format.

### Safe to delete — carry NO data

The 11 `populate-*-v2.js` (all except `populate-skills-v2.js`) are thin 80–86 line
fetch-and-map loaders. They hold no data: each `fetch()`es live JSON from
`raw.githubusercontent.com/criticalfault/Shadowrun-Character-Generator/main/src/data/SR3/*.json`
at run time. Deleting them loses only mapping logic.

⚠ **But that mapping logic is the working reference for #8.** It is the existing
fetch → map → `pack.importDocument` pipeline, and #8 has to rewrite exactly that (to parse
`Mods` rather than `Notes`). Do #8 first, or keep one as a template.

⚠ They fetch from **`criticalfault/`** — upstream, not the `darkbushido/` fork.

### Must harvest before deleting — hand-authored inline data

These do not fetch. Their data exists only inside them:

| File | Lines | Note |
|---|---:|---|
| `populate-mr-johnsons-contacts.js` | 2116 | |
| `populate-cyberware.js` | 350 | **61 `bonus` refs — only hand-authored bonus data in the repo (#8); only home for the Move-by-Wire block (#4)** |
| `populate-bioware.js` | 248 | |
| `populate-agents.js` | 219 | |
| `populate-drugs.js` | 210 | |
| `populate-hosts.js` | 153 | |
| `populate-medical.js` | 152 | |

### Keep — blocked, not dead

`populate-odm-cyberdecks.js`, `populate-odm-programs.js`. Their packs are missing because
they were *dropped*, not renamed. Documented recovery path for Orthodox Matrix.

### Still working — 3

`import-sr3-character.js` (targets no pack), `populate-skills-v2.js` → `sr3e-skills`,
`populate-mr-johnsons-contacts.js` → `sr3e-mr-johnsons-contacts`. The two surviving packs
are exactly the system packs the split didn't touch.

### Image updaters — 4, low value

`update-{firearms,host,projectiles}-images.js` are 25 lines each with a single image path;
`update-all-compendium-images.js` is 48 lines with 20 paths, every one targeting a dead
pack. Trivial to re-derive. Delete unless the path list is wanted.

### ⚠ Functional regression this exposed

`populate-macros.js` targets **`sr3e-macros`, which is missing**. That pack is how
`import-sr3-character.js` reaches users as a clickable macro — so the character importer
currently has no delivery mechanism. Restoring the pack is a fix, not a cleanup.

## 2. ✅ Rebuild combat on sockets with player-initiated flow — **DONE 2026-08-19**

Foundry sockets so each participant sees the right window on their own screen:

- ✅ Players can initiate combat (currently attacker-sheet driven, assumes one client)
- ✅ **Dodge window on the target's screen**, not the attacker's
- ✅ **GM window to set TN, with checkboxes for combat modifiers** (not a typed field) — built
  for **ranged** ([#29](#29)), then for melee and contested ([#37](#37))

**Status 2026-08-13 — the socket layer itself is finished.** `SR3EQuery` (ask / asGM / deciderFor
/ once), the per-actor `SR3EQueue`, the append-only `card.mark` ledger, and the generic
two-corner block now carry every opposed test in the system: **all eight cards** are converted
and driven by two real clients ([#24](#24)). Defaulting, dodge declaration and Spell Defense
each ask their own owner.

**Closed 2026-08-19.** The two remaining dependencies landed: [#37](#37) (the melee/contested
GM TN window) and [#43](#43) (resist cards spending pool dice free). Merged to `main` and
released as **0.4.5.3**.

⚠ **One thing under this heading was deliberately NOT done**, and stays undone rather than
being quietly dropped: the **`_corner` duplication** from [#24](#24) — now **nine** local
definitions, not the eight recorded, and further diverged. Left because the per-card
differences are real and the behaviour is pinned by e2e rather than by shared code. If it is
ever unified, those specs are what will catch a regression.

### The live bug this fixes

`SR3EItem._promptDodgeDeclaration` runs on the **attacker's** client and calls
`targetActor.spendCombatPool()`, which needs UPDATE permission on the target. It
**silently fails** for PC-vs-PC attacks and GM-owned NPCs — no error, the pool just never
spends. This is the concrete reason the task exists; the routing change is how it gets fixed.

### Decided

- **Transport is sockets, not chat messages.** A chat-card hand-off was built and
  play-tested, then reverted (`6006a78`) as worse to use than the blocking dialog it
  replaced — it added two clicks and two chat entries per attack. Do not rebuild it. The
  binding constraint on any design here: **it must not add clicks.**
- **Defender has no connected owner → fall back to the GM.**
- `"socket": true` is **already set** (`system.json:6`). No manifest change, no restart
  needed to start emitting.

### Approach — socket-driven remote dialog

The attacker emits a `dodge-request` carrying a correlation ID; the **defender's** client
opens the same `DialogV2` it opens today; the answer returns as `dodge-response`. The
attacker sees a non-blocking "waiting for X…" with a GM override and a timeout. Zero added
clicks — the defender's click is one they'd have made anyway, and nothing touches chat.

Needs a new `SR3ESocket.js`: correlation IDs, a pending-promise registry, timeout handling,
and the GM fallback above. The same layer then carries the **GM TN window**, so the dodge
window and the GM window share one build. The modifier checkboxes themselves are ordinary
client-side dialog work — free of the socket layer.

*Proposed, not ratified:* a cheap precursor — leave the attacker's dialog exactly as it is
and send only the `spendCombatPool` **write** to `game.users.activeGM` (the primitive the
`updateActor` hook already gates on). ~30 lines, zero UX change, fixes the bug above without
waiting on the full build.

Touches `SR3EItem.rollWeapon`, `SR3EActor.postMeleeCard`, `_promptDodgeDeclaration`, and
the chat-card handlers in `sr3e.js`. Keep the ethos: no automation of outcomes, all values
editable. `_checkBtn`/`_claimBtn` one-shot guards still apply — socket messages land on
multiple clients.

### ✅ DESIGN COMPLETE — see [audit/socket-combat-plan.md](audit/socket-combat-plan.md)

Resumed 2026-08-05; all 15 agents finished. Winner **"One Hop, Three Windows"** — *unanimous,
3/3 judges*. Adversarial pass raised **32 breaks, 8 fatal**; §5 of the plan maps each to a
handling. Start at **Stage 0**, which is four small prerequisite commits.

**The brief's premise was wrong, and it was mine.** I told the designers "Foundry sockets are
fire-and-forget broadcast, there is no built-in request/response." **False since v13.** Verified
by hand against the installed build (**Foundry 14.365.0**):

| Capability | Location |
|---|---|
| `User#query(name, data, {timeout})` | `client/documents/user.mjs:289` |
| Fast-fail on disconnect (no hang) | `:306` `throw new Error('User [x] is not active')` |
| Correlation id minted by core | `:308` `foundry.utils.randomID()` |
| `User.queryMany` | `:335` |
| `CONFIG.queries` + system-prefix convention | `client/config.mjs:2964`, doc at `:2961` |
| `DialogV2.query(user, type, config)` | `client/applications/api/dialog.mjs:443` |
| Loopback short-circuit already in core | `:449` `if (user.isSelf) return this[type](config)` |
| Players may query the GM by default | `common/constants.mjs:1409` `defaultRole: USER_ROLES.PLAYER` |

So **`SR3ESocket.js` is not built.** `scripts/SR3EQuery.js` (~180 lines) wraps `CONFIG.queries`
instead. Caveat the plan catches: `DialogV2.query` forwards config as JSON and its docstring
says *"Callback options are not supported"* (`dialog.mjs:435`), so the dodge window cannot use
it directly — it needs live recompute and a close handle. Register our own query and build the
dialog locally on the defender's client.

**Second fatal cluster, independent of the above:** relaying `.update(changes)` ships
**absolutes**, so two clients both read `combatPoolSpent: 0`, both compute `0+3`, both send `3`
— six dice declared, three charged. Affects 15 call sites incl. `SR3EActor.js:3610-3611` (melee
spends *both* corners from whoever clicked) and all four `handleAssignDamage` branches. Fix:
relay **intent** (`{actorId, pool:'combat', n:3}`) and let the GM re-enter the clamp locally.

**Stages:** 0 prerequisites (~2h) → 1 transport + single writer (~½d, **zero UI change**, fixes
`SR3EItem.js:919`) → 2 dodge window on the defender (~1d) → 3 GM TN window (~1.5d). Click budget
after: **attacker 5→3, defender 0→1, GM 0→1, chat unchanged.**

**Open question the plan wants answered before Stage 3:** the Visibility Table's slash notation
— should the GM window render a computed number, or the verbatim string plus a typed TN?

<details><summary>Superseded — partial run of 2026-08-04</summary>

### Design state — 2026-08-04, PARTIAL

A design workflow produced a pipeline map (179 findings) and **three independent designs**.
The **judge, adversarial-verify and synthesis phases never ran** — all seven agents died on a
session limit. So there is **no scored winner and no adversarial pass**. Any "winner" or
"0 breaks found" in the raw output is an artefact of those phases not running, not a result.

| Design | Click math | Shape |
|---|---|---|
| **1. Thin RPC** (`SR3ESocket.js`) | attacker 6→5, defender 0→1‑3, **GM +1**, chat +0 | Generic correlated request/response + GM-pinned writes; combat verbs in a separate file. Most reusable. |
| **2. Exchange Ledger** | player‑vs‑NPC **5→5**; PC‑vs‑PC 5→6‑7 | World-setting state machine; GM is sole writer because Foundry refuses non-GM `settings.set`. Survives refresh. Self-flagged hazard: opening a modal from an `updateSetting` hook. |
| **3. One Hop, Three Windows** | **8→8 neutral; attacker 8→3** | Scoped to single-target ranged. Merges the TN window *into* the dodge window when the GM is both, so the GM is never asked twice. |

1 and 3 propose the **same** `scripts/SR3ESocket.js` primitive — they are not rivals. 3 is
roughly "1, scoped down, plus the merge optimisation."

**Unratified recommendation (mine, unverified):** build 3's shape on 1's generic primitive.
3 wins on the criterion that killed the last attempt — the attacker goes 8 clicks → 3 and the
table nets zero — while 1's primitive lets melee and spells reuse the transport later.

**Accepted cost:** requirement 3 is **+1 GM click per player attack**. "The GM gets a window"
is a click by definition. Design 3 caps it at one, never two. Put it behind a
`combatGMWindow`-style world setting so a play-test rejection is a toggle, not a revert.

**Resume handle** — replays the 8 finished agents from cache, re-runs only the 7 that failed:

```
Workflow({ scriptPath: "<session>/workflows/scripts/socket-combat-design-wf_d9545118-374.js",
           resumeFromRunId: "wf_d9545118-374" })
```

Full per-agent returns: `<session>/subagents/workflows/wf_d9545118-374/journal.jsonl`.

</details>


---

## 3. ✅ Implement the Pain Editor — **DONE 2026-08-31, with TODO 30**

**Data-present, mechanics-absent.** In the `sr3e-mm-bioware` pack; `scripts/` has zero hits
for "pain editor".

Implementation point is derived `system.woundMod` in `prepareDerivedData` and everything
downstream — TN penalties on every `rollPool`, Combat Pool derivation, initiative base.
Check M&M for exact behaviour incl. interaction with overflow/unconsciousness thresholds,
and whether boxes still track normally while the penalty is ignored. Keep the resulting
wound modifier GM-overridable.

### What landed

Built as part of [#30](#30)'s triggered-augmentation mechanism, since the editor is one of the
two shipped items that needed it. All three of the rule's clauses (M&M p.71):

1. **+1 Willpower, −1 Intelligence** while engaged — applied in `_prepareCharacter`.
2. **Stun wound modifiers ignored.** ⚠ The modifier is RECOMPUTED from the physical track, not
   zeroed — *"Penalties from Physical damage are applied, but without the player's
   knowledge."* Zeroing would make it total immunity. The boxes themselves are untouched, so
   the track still records everything.
3. **No Stun knockout** — the auto-defeated hook drops `stunFull` from `down` while engaged.
   A full PHYSICAL track still drops them, per *"he might fall unconscious if he reaches or
   surpasses Deadly Physical damage."*

Plus the concealment the rule asks for: behind the `painEditorHidesWounds` world setting (off
by default), the player's own sheet shows `?` and the GM sees the truth.

⚠ **The three clauses are one item and should move together.** Two live in the derivation and
one in the `updateActor` hook in `sr3e.js`; a change to any should check the others.

⚠ **Not modelled:** the +4 TN to tactile Perception, and the Biotech (4) Test the character can
make to learn their own condition. Both are stated on the item for the GM.

## 4. ✅ Move-by-wire — **DONE 2026-08-31**

**The shipped data was already right; the derivation was not.** This entry's original table was
copied from `scripts/macros/populate-cyberware.js`, a legacy macro the packs no longer use, and
it disagreed with the book on Quickness, on initiative dice, on Essence, and by omitting Rating
4 entirely. What actually ships in `sr3e-mm-cyberware` matches M&M p.60 exactly:

| Rating | Essence | QUI | REA | Init dice | Athletics / Stealth |
|---|---|---|---|---|---|
| Move-by-Wire [1] | 2.5 | +1 | +2 | +1D6 | +1 |
| Move-by-Wire [2] | 4 | +2 | +4 | +2D6 | +2 |
| Move-by-Wire [3] | 5.5 | +3 | +6 | +3D6 | +3 |
| Move-by-Wire [4] | 7 | +4 | +8 | +4D6 | +4 |

⚠ **Do not re-derive this from the populate macro.** It was corrected by [#8](#8)'s `Mods`
parsing (`+1QCK,+2RCT,+1INI` and so on), and the macro was never updated to match. All four rows
are now asserted in `tests/adept-powers.test.mjs` so the claim is falsifiable rather than a note.

### The Quickness bonus does not reach Reaction

> "The Quickness bonus does not count when calculating the character's **Reaction** Attribute."

It did. `bonusQui` lands in the attribute loop, which runs before Reaction derives, so a
move-by-wire [4] was quietly buying **+2 Reaction on top of its +8** — and then feeding those
into initiative, dodge and every Reaction Test.

⚠ **This is the same constraint as the Adrenal Pump's ([#30](#30)) and it needed a DIFFERENT
fix.** The pump is activated, so it could be applied *after* the Reaction derivation and the
ordering satisfied the rule for free. Move-by-wire is a passive implant applied with everything
else, before Reaction exists — so the excluded portion is accumulated into
`cyberBonus.quiNotForReaction` and subtracted at the derivation instead. Registry:
`SR3E.quicknessNotForReaction`.

⚠ **Reaction only — the Combat Pool is NOT excluded.** The book carves out Reaction and stops
there, and the pool is ⌊(QUI + INT + WIL) / 2⌋, so the boosted Quickness genuinely does move it.
The old entry asked whether that was intended: it is. Asserted, so the exclusion is not later
"tidied" into a general one.

⚠ **The carve-out is move-by-wire's, not Quickness cyberware at large** — muscle augmentation's
Quickness feeds Reaction normally. Same shape as Enhanced Articulation's rigging/decking
exclusion ([#30](#30)), which is that *bonus*, not cyberware generally.

### Athletics and Stealth dice

> "+N dice for Athletics and Stealth Tests"

Not implemented at all. Now fed into `skillBonusDice` — the always-applies channel, since the
book scopes them to two named skills rather than to a situation — via a new
`SR3E.augmentationSkillDice` table.

⚠ **A table rather than the `improvedSkillName` field**, because that field holds a single name
and this is one item granting dice to two skills.

⚠ **Two skills, not a category.** `Athletics` and `Stealth` are both Physical skills; using
`improvedSkillCategory` would hand the dice to every Physical skill the character owns.

### The incompatibility is reported, never enforced

> "This system is **not compatible** with any other Reaction- or Initiative-enhancing cyber- or
> bioware."

`derived.reactionExclusiveConflict` names the exclusive implant and what it clashes with; the
Cyber tab renders a warning. Both bonuses stay applied.

⚠ **Contrast `SR3EActor.reflexBonus`, which DOES pick a winner.** There the conflict is between
an adept power and technology, and leaving both applied would produce a total the rules forbid
outright. Here both sides are cyberware the character paid Essence for, the book does not say
which loses, and a GM who allowed the combination should not have it silently undone. Registry:
`SR3E.reactionExclusive`.

⚠ **Rating 3 and 4 force extra actions** — *"the character must take one extra Complex Action"*.
Not implemented; it belongs with the action economy in [#48](#48), which is where the system
would have to model actions at all.

## 5. ✅ Make essence loss permanent when cyberware is removed — **DONE 2026-08-14**

**The rule is in Man & Machine, not core** — worth knowing, because a core-only search comes
up empty and reads as "the book never says this". **M&M p.147**, REMOVE CYBERWARE:

> "Cyberware that is removed **does not restore the character’s lost Essence**. Removing
> cyberware incurs permanent damage to the implant (1D6 ÷ 2 Stress)."

Core only ever says the cost applies "when the cyberware is installed" (p.60) and never
addresses removal at all.

⚠ An earlier draft of this entry cited **SR3 p.90**. That is the Skills chapter and says
nothing about Essence — the number was carried forward unchecked. Verify page citations
against the PDF; this file is read as an authority.

`attributes.essence.lost` is a persisted, permanent record of Essence spent; the derived
value is `base − max(lost, installed)`.

**The `max` is a migration device, not the rule.** An actor saved before this field existed
arrives with `lost: 0` and its fitted hardware alone still reads correctly — which is why
this needed no migration script. Once anything is installed, the hook seeds the mark.

### 🔴 A high-water mark is NOT the right model, and only e2e caught it

The obvious implementation — store `max(lost, currentlyInstalled)` — passes every arithmetic
test and is still wrong. Rip out 2.0 of wired reflexes, fit 0.5 of cybereyes: the max is
still 2.0, so **the new chrome costs nothing**. Installing always deepens the loss, whatever
came out before it.

The rule is therefore an ACCUMULATOR:

```
lost = max(lost, installedBeforeThisItem) + thisCost
```

The `max` term seeds an un-migrated actor from what they are already carrying; the `+ cost`
is the actual rule. Caught by `tests/e2e/essence.spec.mjs` on a real world, after the unit
suite was green — the arithmetic was never what broke.

### ⚠ There is deliberately NO delete hook

Removal must not touch the mark. Anything running on delete could only lower it, which is
precisely the refund this task exists to prevent. The single hook is on `createItem`.

*(An earlier draft used `preDeleteItem` to record the mark before removal. It works, but it
is redundant once installs accumulate — and a hook that fires on delete is a standing
invitation for someone to later "fix" it into lowering the mark.)*

### The manual control now actually works — and its one limit

The sheet has always shown an editable Essence box bound to `system.attributes.essence.value`.
That field is DERIVED and rewritten every `prepareDerivedData`, so a GM's correction reverted
with no error whatsoever. `SR3EActor._preUpdate` now rewrites a direct write to `value` as the
`lost` it implies, so the box does what it looks like it does.

⚠ **A GM cannot claim MORE Essence than the installed hardware allows** — the derivation
floors on `max(lost, installed)`, so 3.0 of fitted chrome holds Essence at 3 however high the
box is set. That floor is what keeps pre-fix actors reading correctly, and it is not worth
trading away: alphaware and betaware express their discount in the item's `essenceCost`, not
by overriding the total.

### Blast radius, now contained

Bio Index capacity (`essence + 3`) and effective Magic (`essence − totalBioIndex / 2`) both
hang off this value, so the old refund silently inflated a character's Magic and their
bioware headroom — install, uninstall, come out ahead.

`scripts/macros/import-sr3-character.js` sets `lost: 0` explicitly and relies on the seeding
`max`, so an imported character reads correctly the moment they arrive.

Covered by `tests/essence.test.mjs` (20 assertions on the pure derivation, including that
bioware is excluded and that floating-point costs round cleanly) and `tests/e2e/essence.spec.mjs`
(the ratchet, the remove-then-reinstall case, and the manual control).

## 7. ✅ Expand test coverage for combat, initiative and pools (5517ec23)

**Group:** 🔧 Tooling & infrastructure · **Systems:** e2e, ranged

**Audit 2026-12-02:** The ranged e2e now exists (`tests/e2e/ranged.spec.mjs`, 8409e75f) but never exercises recoil: fire mode → recoil → dodge → soak is still uncovered end to end.
**Closed 2026-12-28:** `tests/e2e/burst-soak.spec.mjs` plays a burst with its recoil, the dodge and the soak across two clients; `bursts-weapon-damage`, `two-guns` and
`gunfight-rules` cover recoil and Full Defense.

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
defects in [#24](#24)'s table was invisible to a fully green `npm test`.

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

## 8. ✅ Ship cyberware/bioware with their bonuses pre-filled — **DONE 2026-08-21**

**Plumbing is complete; only structured data is missing.**

- Fields declared: `ItemDataModels.js:250-266` (`bonusBod/Qui/Str/Cha/Int/Wil/Rea/InitDice`,
  `improvedSkillName`/`improvedSkillDice`)
- Summed into `cyberBonus`: `SR3EActor.js:1608-1615`
- Rendered as editable inputs: `SR3EItemSheet.js:638` (cyber), `:851` (bio)

**No shipped pack carries a structured bonus.** ~800 cyberware + ~119 bioware documents
across 14 packs: **zero `bonus*` keys present at all**.

**But the data is there as free text** — 181 hits in the pack LevelDB for `+1RCT,+1INI`,
`+2RCT,+2INI`, `+1QCK,+1STR`. It rode along in a notes field and was never parsed.

Cause: `populate-cyberware-v2.js` (built the shipped packs) has **0** `bonus` references;
legacy `populate-cyberware.js` has **61**. The v2 rewrite dropped them.

### ⚠ Parse `Mods`, NOT `Notes`

Established in `criticalfault/Shadowrun-Character-Generator` issue #199 — the maintainer
confirmed **`Mods` is authoritative and carries strictly more information**. `Notes` is a
flattened human-readable view. An earlier version of this task said to parse `Notes`; that
was wrong.

Source: `C:\Users\lance\Documents\Shadowrun-Character-Generator\src\data\SR3\{Cyberware,Bioware}.json`.

`Mods` uses a **first-letter-replacement** encoding, and there are **two incompatible
schemes**:

- **3-letter** (Bioware): `R` = racial, `N` = natural, `X` = both, replacing letter 1.
  `ROD`=Body `RTR`=Str `RCK`=Qui `RNT`=Int `NCT`=Reaction `NNI`=Init `XOD`/`XCK`/`XTR`=both
- **4-letter** (AdeptPowers): `R` + full code — `RBOD` `RSTR` `RQCK`

The 3-letter scheme is not injective (racial Reaction would be `RCT`, already plain
Reaction — which is why Reaction uses `N`). The 4-letter form is unambiguous.

**`Mods` is overloaded** — it also carries non-attribute feature flags that must be
filtered, or they become phantom attributes: `STG` (Suprathyroid Gland), `MNE` (Mnemonic
Enhancer), `DGX` (Digestive Expansion), `DJK`, `PCL`, `PCA`, `MUL`, `AST`, `CPL` (Combat Pool).

**For SR3E specifically:** no racial-max tracking exists, so `ROD`/`BOD`/`XOD` all collapse
to `bonusBod`. The distinction costs nothing.

**14 entries have `Mods: ""` with modifiers only in `Notes`** (9 in Bioware) — e.g. Adrenal
Pump `+1QCK,+2STR,+1WIL,+2RCT`. A `Mods`-only parse silently drops these. Flag for manual
review; some are conditional (`+2BOD` only vs nitrogen narcosis) and may be excluded on purpose.

Won't parse cleanly, needs judgement: armour values (`+3IMP`,`+3BAL` on Body Plating),
weapon damage strings (`Unarmed = (STR+4)M Stun` on Bone Lace), category-wide skill
bonuses (→ #10), incompatibility prose.

Harvest `populate-cyberware.js` before #1 deletes anything; use it to check the parser.

---

## What was built

**`scripts/SR3EMods.js`** — `parseMods(str)` → `{ bonuses, flags, unmapped, unparsed }`, pure.
**Every token lands in exactly one bucket; nothing is silently discarded.** That is the design
rule, because this data has already lost information once and a parser that quietly ignores
what it does not understand loses it again.

Verified across all **1,298** upstream entries: **186** carry `Mods`, **zero** tokens unparsed.

| Bucket | What goes there |
|---|---|
| `bonuses` | the 8 SR3E `bonus*` fields, racial/natural collapsed to plain |
| `flags` | `STG` `MNE` `DGX` `DJK` `PCL` `PCA` `MUL` `AST` — karma/lifestyle/equipment, **not** modifiers |
| `unmapped` | `IMP`/`BAL` armour, `TAS`/`HAC`/`CPL` pools, `VCT`/`VNI`/`VCR` rigger — real, but no field exists |
| `unparsed` | anything else, named so it can be chased |

**`tools/build-mods-bonuses.mjs`** → generates `scripts/data/srcg-bonuses.js`, **142 items**.
Vendored deliberately: the populate macros fetch upstream JSON *live from GitHub*, so an
upstream change is currently invisible ([#12](#12)). A committed map makes it a reviewable
diff — and lets the migration read it inside Foundry, where there is no filesystem.

**Both halves are patched from the one map:**
- `tools/patch-pack-bonuses.mjs` — the compendium, so new drags arrive correct.
  **111 of 142 matched**; the other 31 are simply not in the shipped packs (one is a rename,
  "Hydraulic Ram" vs "Hydraulic Jack"). ⚠ **Reported, never fuzzy-matched** — assigning
  bonuses to a guessed item is worse than assigning none.
- A migration at `0.4.5.5` — items already embedded on actors, which the pack fix cannot reach.

### ⚠ The schema was asserting something false

Every `bonus*` field was `min: 0`. Three entries carry a **penalty** — BIODYNE "Enable"
Cyberlimbs (`-1RCT`) and Grade Subdermal Armor [8]/[9] (`+3BOD,-1RCT`) — which the floor
silently stored as **0**, so the items looked as though they had no penalty at all. The floor
was removed from the 8 cyberware and 8 bioware fields.

⚠ **This currently changes no shipped document**: all three negative items are among the 31 not
in the packs. It was still necessary — the schema was wrong, the migration will apply them to
any actor who owns one, and a GM can now type a penalty by hand.

⚠ **`AdeptPowerData` deliberately KEEPS its floor**, `bonusMag` included. Nothing in the data
produces a negative adept bonus, and negative Magic feeds Spell Pool and Essence-derived Magic
in ways not worth opening speculatively.

### ⚠ Enhanced Articulation's +1 Reaction is now applied

Reversing the call made on 2026-08-20, when it was left unset because M&M says the bonus has
*"no effect on rigging or decking and does not affect the Control Pool"*. It comes from `+1NCT`
like every other item, so the base bonus is right and the conditional exception stays
unmodelled under [#30](#30) — consistent with how all 142 are treated.

### Still out of scope

**14 entries have `Mods: ""` with modifiers only in `Notes`** (9 in Bioware) — Adrenal Pump,
Nephritic Screen, Nitrogen Binder. Most are conditional (`+2BOD` only when resisting nitrogen
narcosis), which is exactly [#30](#30). A `Mods`-only parse skips them by design, not by
accident.

Armour values, weapon-damage strings and category-wide skill bonuses still need judgement —
the last of those is [#10](#10), already done.
Keep fields editable — pre-fill defaults, don't lock. M&M PDF available for the leftovers.


---

## 10. ✅ Category-wide skill bonuses — **DONE 2026-08-20**

**Enhanced Articulation** (M&M p.66) grants `+1 Reaction` (covered by #8) **and 1 extra die
to Combat, Physical, Technical and Build/Repair skill tests** — currently inexpressible.

⚠ **This item recorded FOUR categories and the book gives FIVE.** M&M p.66 continues: *"The
bonus **also applies to physical use of Vehicle Skills** — driving a car via datajack or
piloting a submarine does not qualify for the bonus."* All five exist verbatim in
`ACTIVE_SKILL_CATEGORIES`, so the mapping is still exact — and the suite asserts that, because
a category renamed in `config.js` would otherwise stop matching in silence.

`skillBonusDice` is flat and keyed by **skill name** (`SR3EActor.js:1596-1600`), fed from
`improvedSkillName`/`improvedSkillDice` on three models (`ItemDataModels.js:263-264`,
`:295-296`, `:361`). No category support anywhere — no `improvedSkillCategory`,
`categoryBonus` or `bonusCategory`.

Enumerating member skills by name breaks silently when a skill is added.

**Small fix, because:** the four categories map exactly onto `ACTIVE_SKILL_CATEGORIES`
(`config.js:521-524`) — `'Combat skills'` `'Physical skills'` `'Technical skills'`
`'Build/Repair skills'`. And consumption needs no work: everything reads via
`SR3EItem._skillBonusDice` (`SR3EActor.js:981`, `:5292`, `:5759`, `:5832`;
`SR3EItem.js:112`), so anything in the map reaches every roll path and the sheet for free.

### Built differently from the shape sketched above — and better

The original plan expanded a category into member skill names inside `skillBonusDice`. **That
map is auto-applied at every roll path**, and its own doc comment says consumers must trust it.
A category bonus cannot make that promise, because of the Vehicle clause: *"physical use"* is a
judgement about what the character is doing, not something derivable from the sheet. Driving
the same car with your hands or through a datajack is the same skill, the same actor and the
same sheet — and only one earns the die.

**So the maintainer's design was taken instead: a CHECKBOX on the Roll Skill dialog**, shown
only when the actor has a qualifying item and the selected skill's category matches. The player
opts in per roll, which is precisely the granularity the rule needs, and the Vehicle case stops
being a problem the code has to guess at.

- `improvedSkillCategory` (comma-separated) on `CyberwareData`, `BiowareData`, `AdeptPowerData`,
  reusing the existing `improvedSkillDice` for the amount.
- `derived.skillCategoryBonuses` — a **separate list**, deliberately not the auto-applied map,
  so `skillBonusDice` keeps meaning "always applies".
- `SR3EActor.skillCategoryBonus(bonuses, category)` and `parseSkillCategories(raw)`, both pure.
- The checkbox **disables rather than vanishing** when you switch to a skill it does not cover,
  matching how the specialisation tick already behaves, and the whole row is omitted for actors
  with no category bonus at all.

⚠ **Vehicle skills start UNTICKED, everything else ticked.** Rigging is the exception the book
calls out, so it is the one case the player opts *into* rather than out of.

⚠ **Commas only when parsing.** `Build/Repair skills` contains a slash; splitting on it too
tears the category in half and it then matches nothing, silently. Mutant:
`category-bonus-splits-on-slash-too`.

### The two roll paths were unified on the way

`SR3EItemSheet._onRoll` called `item.rollSkill()` with **no arguments at all** — no TN, no pool,
no dialog — so rolling a skill from its own item sheet used a hardcoded TN 4 and could offer
neither the specialisation tick nor the Karma Pool. Two buttons for the same skill behaved
differently depending on which sheet was open. Both now go through
`SR3EActorSheet._promptSkillRollOptions`. An unowned item (world or compendium) still falls
through to the plain roll, which is the case `rollSkill` already warns about.

Also collapsed the dialog's two near-identical inline recompute handlers into one. They had
already drifted apart, and that is exactly how the new bonus would have ended up applied by the
specialisation tick but not by the skill dropdown.

**Left to [#8](#8):** the Enhanced Articulation item still ships with empty bonus fields, so a
GM types the categories in until #8 populates them. This opens the channel; #8 fills it.
**Left to [#30](#30):** the same power's `+1 Reaction`, which has *"no effect on rigging or
decking and does not affect the Control Pool"* — conditional in a different way again.

⚠ Data model changes need a full Foundry restart, not F5.

---

## 11. ✅ Restore the sr3e-macros pack (and the character importer's delivery) · superseded by the ready-hook importer (16b87d0a)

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

## 12. ✅ Write a committed pack rebuild script and vendor its sources — **DONE 2026-09-14** (`feature/pack-sources`)

> **The repo can rebuild every pack it ships.** `packs-src/` holds all 7,692 documents of the 104
> declared packs as JSON (exact LevelDB keys and values, embedded items with their parent);
> `tools/packs.mjs build` compiles them into `packs/` and `build --install` copies them one-way into
> the install. `tests/pack-sources.test.mjs` compiles every pack from source and checks it reads back
> identical, and fails if the committed LevelDB drifts from the source.
>
> **Why not the plan below (rebuild from upstream through a map).** The shipped packs carry a year of
> corrections — name ratings, bonuses, Little Black Book stats, book pages, TODO 86's conversions,
> abbreviation fixes — that a from-upstream rebuild would silently drop unless every patch tool were
> re-run in order. Keeping the exact documents as source loses nothing. The upstream route survives
> where it earns its keep: `build-default-gear` and `build-odm-packs` generate from vendored data
> into `packs-src`, and **step 1 is done** — all ten generator files the old macros fetched are
> vendored in `rawdata/SRCG-SR3-*.json` at a recorded commit (`rawdata/SRCG-README.md`).
>
> **Unblocked:** #1 (the populate macros are superseded — their output is in `packs-src`) · #9 (a
> restored book is JSON written into `packs-src`, then built). **Still open, and now cheap:** stop
> committing `packs/` altogether, building the LevelDB at release — needs a release zip instead of
> the branch-zip download, the maintainer's call.

**The repo cannot currently rebuild its own pack structure.** The book split used throwaway
scratchpad scripts never committed (`3437608`, `39f8946` touched only `system.json`,
`packs/`, `archive/`, tests), so the **`bookPage`-prefix → per-book-pack routing exists
nowhere in git**. The populate macros wouldn't help — they target the old monolithic packs.
This gap predates the retire decision.

**Live risk — corrected 2026-08-20 after re-reading the thread.** The version above said
*"issue #199 is open… if they normalise the `Mods` encoding"*. **That is wrong on both counts:**
the issue is **CLOSED**, withdrawn by us on 2026-07-30 once the maintainer explained the
encoding, and he gave **no indication of normalising anything** — he described the codes as
deliberate and specific: *"it's all in there for -something-, but it's all specific
unfortunately."*

**The actual risk is worse, and it is present rather than hypothetical.** criticalfault posted
**two different maps from two different parts of his own codebase**, and they disagree:

| | backend map (comment 1) | Magic Panel map (comment 4) |
|---|---|---|
| Racial Body / Str / Qui | `ROD` `RTR` `RCK` | `RBOD` `RSTR` `RQCK` |
| Racial Intelligence | `RNT` | — absent |
| Natural Reaction / Init | `NCT` `NNI` | — absent |
| Combat Pool | — absent | `CPL` |

Both encodings **already coexist in the data**: `Bioware.json` uses the 3-letter form,
`AdeptPowers.json` the 4-letter. So an importer must handle both on day one, and there is no
single authoritative map to copy — the format's own author maps it differently in different
panels.

That makes vendoring **more** valuable, not less, but for a different reason than recorded:
not *"upstream might change it"* but *"it is already inconsistent and undocumented, and a
pinned snapshot plus a committed map is the only way to make it tractable."*

⚠ **`Mods` is also overloaded with non-attribute flags**, confirmed by the maintainer:
`STG` (Suprathyroid Gland) and `MNE` (Mnemonic Enhancer) alter **karma spending**, `DGX`
(Digestive Expansion) alters **lifestyle cost**. With `DJK` `PCL` `PCA` `AST` `MUL` `MAG`,
none appear in either map. A map stage that treats every `Mods` token as an attribute bonus
invents phantom attributes for all of them. [#8](#8) carries the filter list.

**Step 1 — vendor.** `rawdata/` pins `ActiveSkills`, `Armor`, `LanguageSkills`, `MDF-*`,
`ODM-*` but **none** of the generator JSON the 11 v2 macros fetch live (Cyberware, Bioware,
Firearms, Spells, Vehicles, Drones, AdeptPowers, Programs, VehicleMods, VehicleWeapons).
Snapshot them (suggest `SRCG-` prefix). Upstream change then = reviewable diff.

**Step 2 — the script.** `read vendored JSON → map → route by bookPage → per-book packs`.

- *Map*: recover field translations from the v2 macros **before deleting them** —
  `EssCost`→`essenceCost`, the `(CategoryCode)` suffix parse, weapon-category→skill,
  damage codes, art. The 82 shipped packs are worked examples to verify against.
  **Two hard requirements from issue #199, both non-obvious:**
  1. **Accept BOTH racial encodings** — 3-letter (`ROD` `RTR` `RCK` `RNT` `NCT` `NNI`
     `XOD` `XCK` `XTR`) and 4-letter (`RBOD` `RSTR` `RQCK`). They coexist in the data today,
     split by file, and neither of the maintainer's own two maps covers both.
  2. **Filter the non-attribute flags** or they become phantom attributes: `STG` `MNE` `DGX`
     `DJK` `PCL` `PCA` `MUL` `AST` `MAG` `CPL`. These encode karma-spending and lifestyle
     effects, not bonuses. A parse that assumes every token is an attribute is wrong for all
     of them — see [#8](#8) for the confirmed list.
- *Route*: prefix → book code → `packs/sr3e-<code>-<type>`. 32 codes known (§9); handle
  `sta2`/`sota2` and the slash in `n/sl`.
- *Write*: `fvtt package`, not in-Foundry macros. This is what actually performed the split.
- Emit the `system.json` declaration + `SOURCE_BOOKS` entry per new book, or it ships
  permanently visible.

**Unblocks:** #8 (the `Mods` parse is this script's map stage) · #9 (book restoration is
this script pointed at `archive/`) · #1 (macros safely deletable once mapping is preserved).

⚠ **Harvest the 7 inline-data macros as part of this.** `populate-cyberware.js`'s 61 bonus
definitions and Move-by-Wire block, `populate-mr-johnsons-contacts.js`'s 2,116 lines — no
rebuild script recovers that from upstream.

⚠ Rewrite CLAUDE.md's "Compendium population — correct pattern" when this lands. It
documents a workflow by which no pack in this repo was actually built.

## 13. ✅ Fix `_promptCombatPool` — three defects in one dialog — **CONFIRMED**

**✅ DONE — `f2cdcf6`.** Kept for the record; this file is the progress, not a queue.


`SR3EItem._promptCombatPool` ([SR3EItem.js:2834](scripts/documents/SR3EItem.js)) is the only
combat prompt that does **not** use `DialogV2.wait()`. It hand-rolls
`new foundry.applications.api.DialogV2({...}).render(true)` inside a `new Promise`, which
CLAUDE.md explicitly forbids. Three separate defects:

1. **Cancel resolves `0`, not `null`** (line 2855) — so cancelling does not abort the attack,
   it fires it with no pool dice. Every other prompt in the flow returns null-on-cancel and its
   caller bails.
2. **No `close` handler** — dismissing with Escape or the ✕ never resolves the promise at all,
   so `rollWeapon` awaits forever and the attack is stuck with no error.
3. **Contradicts the documented pattern**, so it cannot be dropped into a uniform
   await-a-reply wrapper. Blocks the melee defender's pool window in a later socket stage.

Verified by reading 2834-2859. Fix: convert to `DialogV2.wait()`, return `null` on cancel and
on close, and make the caller bail — matching `_promptDodgeDeclaration`'s contract.

⚠ **Two call sites, not one.** `SR3EItem.js:969` (single-target) **and `:744` (AoE)**. Both guard
with `if (combatDice > 0)`, and `null > 0` is `false` — so switching the return to `null` without
fixing *both* silently rolls the grenade with no pool instead of aborting. Update them in the
same commit. (`DialogV2.wait` defaults `rejectClose: false` and resolves `null` on dismissal, so
the conversion genuinely fixes the hang.)

## 14. ✅ Fix the wrong flag scope on spirits — **DONE 2026-08-14**

**Seven sites, not five, and the diagnosis was wrong.**

`sr3e` is not a valid flag scope. Foundry accepts only `core`, `world`, `game.system.id` and
active module ids (`client/data/client-backend.mjs` → `getFlagScopes`), and this system's id
is `The2ndChumming3e`.

### 🔴 This task said the reads fail silently. They THROW.

The original note read: *"the reads return undefined and silently fall back to their `??`
defaults."* Checking the engine rather than the note:

```js
getFlag(scope, key) {                                     // document.mjs:947
  const scopes = this.constructor.database.getFlagScopes();
  if ( !scopes.includes(scope) ) throw new Error(`Flag scope "${scope}" is not valid…`);
```

`getFlag` validates identically to `setFlag` (`:975`). So the spirit list and the banishing
dialog were **broken outright**, not quietly degraded — a worse symptom than recorded, and
the reason to read the source instead of trusting the summary.

### Why it survived: the two directions differ

- A **raw create payload** (`{ flags: { sr3e: {…} } }`) is **not** scope-validated. Spirits
  were created with their data in an unreachable namespace, with no error anywhere.
- **`getFlag` / `setFlag` throw.** Every subsequent read blew up.

The two extra sites the task missed are exactly those raw payloads, in
`SR3ESpiritSummoning._createSpiritActor` and the combatant update beside it.

### 🔴 A third bug, unrecorded: services never decreased

`services` was READ from the raw path `flags.sr3e.services` and WRITTEN with
`setFlag(SYSTEM, 'services')`. Both operations succeed — on different keys. So spending a
service wrote a decremented value somewhere nothing ever read, the original count stood, and
**a spirit never ran out of services and never departed.** Only visible in play, over several
uses, which is why no audit caught it.

### The fix

Everything normalised to `The2ndChumming3e` — both raw payloads and all five calls.

Reads go through `SR3ESpiritSummoning._spiritFlag(actor, key)`, which prefers the system
scope and falls back to the legacy **raw path** for spirits summoned before the fix. The
fallback deliberately does not use `getFlag`, because `getFlag` throws on the very scope it
is rescuing — `tests/spirit-flags.test.mjs` asserts that with a stub that enforces Foundry's
real contract, so "simplifying" the fallback fails the suite instead of the session.

It uses `??`, not `||`: services legitimately reach 0 — precisely when a spirit should depart
— and `||` would fall through to a stale legacy count and keep it bound.

The compatibility branch is safe to delete once no pre-fix spirits can plausibly remain.

## 15. ✅ Settle the Foundry version: manifest says 14, CLAUDE.md says 13

**✅ DONE — `145483b`.** Kept for the record; this file is the progress, not a queue.


`system.json:8-9` declares `"minimum": "14", "verified": "14"`. CLAUDE.md is titled for **v13**
and documents v13 patterns throughout, and the archived notes reason about "v14 deprecated the
MeasuredTemplate document" as a *future* concern. One of the two is stale.

Worth settling before the socket work leans on it: `game.socket.on/emit` is stable across both,
but nothing in this repo has ever exercised it, and the v13/v14 question also governs whether
the ApplicationV2 and Region patterns in CLAUDE.md are still current guidance.

## 16. ✅ Delete the duplicate `refreshAstralPool` — **CONFIRMED**

**✅ DONE — `77cedf1`.** Kept for the record; this file is the progress, not a queue.


`SR3EActor.js:4128` and `SR3EActor.js:4196` define `refreshAstralPool()` twice with byte-identical
bodies (`await this.update({ 'system.astralPoolSpent': 0 })`). In a JS class the second wins, so
4128 is dead. Delete one. Socket Stage 1 touches both lines, so clear it first or the work edits
dead code.

## 17. ✅ Fix `handleAssignDamage`'s lying button — **CONFIRMED**

**✅ DONE — `3abd54f`.** Kept for the record; this file is the progress, not a queue.


`SR3EActor.js:4040-4042` sets `btn.textContent = '✓ Damage Applied'` **before** `JSON.parse` and
before four `if (!x) return` bailouts. When the actor lookup fails the card claims damage was
applied and nothing was written. Move the label after the successful write.

## 18. ✅ Structured gear data for weapon-accessory TN modifiers — done 9398968b

**Closed 2026-12-08** (9398968b): the shooter's side now reads only what reaches them — installed cyberware, built into a limb too (`CyberCapacity.flatten`), and gear carried, never Storage (`ItemMods.passesToActor`); `tests/laser-smartlink.test.mjs`, TESTING §128. Remainder (not-modelled gyros, the shotgun-shot smartlink row, `packs:install`): [#368](#368).

**Audit 2026-12-02:** Merged to main (f6f2f536, 90929c13). Live check left: TESTING §40. "Not modelled" list below still stands.
**Live 2026-12-03** (`tests/e2e/accessories.spec.mjs`, branch `claude/e2e-combat-ba6c1b`): the stored pack flags, the
smartlink pair, the designator, goggles vs smartlink, the second gun, and the gyro (half pool, +1/+1, the GM window's
offset, storage) all pass. **Still to walk:** the gyro's line in the recoil breakdown, and `packs:install` after merge.
**Live 2026-12-03, e2e-ledger** (`tests/e2e/action-ledger.spec.mjs`): the gyro's line in the Weapon Roll Options breakdown on the second SA shot
("Gyro −1 of recoil (up to 5 off movement too)") passes. **Still open:** `packs:install` + full restart after merge (a
maintainer step, Foundry closed), and the shotgun-shot smartlink row (TESTING §40, TODO 57's boxes).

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
> - LIVE-CHECKS.md §40.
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
**Same underlying gap as [#8](#8-ship-cyberwarebioware-with-their-bonuses-pre-filled)**: gear carries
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
([#29](#29)) — Attacker running **+4**, running difficult **+6**, walking **+1**, walking difficult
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

## 20. ✅ Migrate ~58 `renderDialogV2` hook sites to `DialogV2.wait`'s `render` option — **DONE 2026-09-13** (0.5.2, `main`)

**All done.** The "~58" counted references; the live `Hooks.on('renderDialogV2', …)` sites numbered
**18**, in seven files: defaulting, the vehicle-weapon shot type, the AoE throw, the called shot and
the fire mode (`SR3EItem`); the ward attack; Browse Skills and the two Orthodox pickers (actor sheet);
the compendium picker (item sheet); Drone Comprehension; Chunky Salsa, Barrier Damage, Falling Damage
and Escape Artist (`sr3e.js`); infiltration and both IVIS dialogs (`SR3EMIJI`). Each hook body became a
`const wireX = (app, html) => …` handed to `render: (_event, dialog) => wireX(dialog, dialog.element)`;
the `Hooks.off` bookkeeping and the "not our dialog" guards went with the hook. None needed deleting
outright (unlike the Orthodox IC one below) — each drove a control that should exist.

**A leak it also closes:** the Fire Mode dialog never switched its hook off when dismissed, so the
leftover hook sat waiting and wired the next dialog titled the same.

`tests/dialog-wiring.test.mjs` fails on any global hook (comments ignored) and on a `wireX` that no
`render` option calls. Needs one live pass over the 18 dialogs — LIVE-CHECKS.md, *Dialog wiring*.

**Two down, 2026-08-13**, both while covering their cards in [#24](#24):

- **`SR3EMIJI.openAttackDialog`** — migrated to the per-dialog `render` option. Its hook drove
  the operation→channel list, so cross-wiring two open dialogs would leave the channel list
  silently not matching the operation, letting a rigger jam a channel the operation cannot reach.
- **`rollOrthodoxICAttack`** — the hook was **deleted outright** rather than migrated. It existed
  only to mirror the target decker's Cybercombat rating and Hacking Pool into fields the IC should
  never have had; those fields are gone, so nothing needed wiring.

⚠ Worth noting for the remaining ~56: the second one was **removable, not portable**. Check what
each hook is actually for before mechanically converting it — some are wiring for a control that
should not exist.

CLAUDE.md claimed **"`DialogV2.wait()` does NOT call its `render` option"** and sent everyone to the
global `renderDialogV2` hook. **That was false.** Corrected in Stage 0d; verified against the
installed build (Foundry **14.365.0**):

```js
// resources/app/client/applications/api/dialog.mjs:405, :420-422
static async wait({rejectClose=false, close, render, renderOptions={}, ...config}={}) {
  ...
  if ( typeof render === "function" ) {
    dialog.addEventListener("render", event => render(event, dialog));
  }
```

Core's own docs at `dialog.mjs:154` say *"you must still use the `render` option to attach
listeners."* **~58 references across 8 files** still use the hook: `SR3EActor.js`, `SR3EItem.js`,
`SR3EWard.js`, `SR3EActorSheet.js`, `SR3EItemSheet.js`, `SR3EVehicleSheet.js`, `sr3e.js`,
`SR3EMIJI.js`.

**Why this is more than tidiness.** `Hooks.on('renderDialogV2', …)` is **global**. With two dialogs
of the same kind in flight, both hooks register before either renders — so dialog A gets wired
**twice** (the second time with B's closure variables) and dialog B gets **no wiring at all**. The
symptom is a checkbox or dropdown that silently stops recomputing, which is near-impossible to
reproduce on demand. A per-dialog `render` callback cannot cross-wire.

Latent today because dialogs are almost always sequential. **Socket Stage 3 makes concurrent dialogs
normal** — the GM can have two attack windows open at once. Stage 3's `_promptGMAttackWindow` is
already specified to use `render`; this task is about the pre-existing sites.

Migrate incrementally, highest-risk first (anything that can plausibly be open twice). Pattern:
drop the `Hooks.on`/`Hooks.off` dance and the element-check guard for
`render: (_event, dialog) => { const html = dialog.element; … }`.


---

## 21. ✅ Fold the attacker's roll-options into one screen — **target met**

**✅ MET — target reached by `54e9698` and `8fcaed8`, not by the consolidation described below.**
Kept for the record; this file is the progress, not a queue.

The stated target was *"attacker **2 clicks** (fire dialog → roll), GM 1, defender 1."* Measured
against the code 2026-08-10, the ranged path is:

| Weapon | Attacker dialogs |
|---|---|
| Firearm with a fire mode, token targeted | **2** — `_promptFireMode`, then `_promptWeaponRollOptions` |
| SS-only firearm · bow · crossbow · thrown | **1** — roll options only |
| *(any of the above with no canvas target)* | +1 for `_promptTarget` |

`_promptWeaponRollOptions`' confirm button is labelled **`🎲 Roll`** and *is* the roll trigger, so
that dialog is not an extra step before rolling — it is the roll. Two of the three original
complaints were fixed on the way: Combat Pool moved onto that screen (`8fcaed8`) and the attacker
rolls their own dice rather than watching the GM click (`54e9698`).

### What was left, and why it was not done

The task carried two budgets that stopped agreeing once the flow changed:

- **"attacker 2 clicks"** — met, and beaten for non-firearms.
- **"the table pays +1 click"** — a *total-across-participants* budget. The GM's window is a new
  click that consolidating the attacker's two dialogs into one was meant to offset. By that reading
  there is still one dialog to fold.

The remaining win is **one dialog, firearms only** — bows, thrown and SS-only weapons gain nothing,
since they already show a single screen. Weighed against a real refactor of a working flow, and
against the ⚠ below, that is not obviously worth spending. Deliberately not done.

⚠ Click count is exactly what got the previous attempt (`0c45bc5`) reverted after play-testing, so
any further change here wants **table evidence, not a spec**. `gmApprovesTN` is the lever meanwhile:
`'off'` removes the GM window entirely, `'player'` (default) skips it when the GM attacks with their
own NPCs.

### Successor, if the table still feels it

**Fold `_promptFireMode` into `_promptWeaponRollOptions` for firearms** — one screen carrying fire
mode, recoil comp, range, called shot, take aim, karma, pool and the roll. Scope is firearms alone;
every other weapon is already there.

Do it only with a measured before/after from play, and only after [#24](#24) settles — melee will
copy whichever attacker-side shape wins, and it should copy a verified one.

## 22. ✅ Add a linter — **the project has none, and it has already cost us**

**✅ DONE — `49e35ac`.** Kept for the record; this file is the progress, not a queue.


`package.json` has `"scripts": {"test": "node tests/run.mjs"}`, **no devDependencies**, and no
ESLint config anywhere. The only static check available is `node --check`, which is a *syntax*
check and nothing more.

**This is not hypothetical.** Socket Stage 3 shipped `baseNote: modBreakdown ?? null` in
`rollWeapon` ([SR3EItem.js](scripts/documents/SR3EItem.js)). `modBreakdown` is a **parameter of a
different function** (`_promptWeaponRollOptions`); in `rollWeapon` it is undeclared. ES modules are
always strict mode, so that is a `ReferenceError` — and `??` does not save you, because the throw
happens on *reading* the undeclared binding. It would have crashed **every ranged attack**.
`node --check` passed it. `npm test` passed it. It was caught by reading the code.

`no-undef` alone would have caught it, for free, instantly.

**Minimum viable setup:**

```
npm i -D eslint
npx eslint --init      # ESM, browser env
```

Then in `eslint.config.js` declare Foundry's globals — `game`, `ui`, `CONFIG`, `CONST`, `Hooks`,
`foundry`, `canvas`, `ChatMessage`, `Actor`, `Item`, `fromUuid`, `fromUuidSync`, `TextEditor`,
`PIXI`, `Roll` — or every one of them reads as `no-undef` and the signal drowns.

Rules worth having on day one, in rough order of value here:

| Rule | Why, for this codebase |
|---|---|
| `no-undef` | the bug above |
| `no-unused-vars` | would have flagged the duplicate `refreshAstralPool` (#16) |
| `no-dupe-class-members` | **exactly** the duplicate-method bug in #16 |
| `require-atomic-updates` | the read-modify-write races Stage 1 exists to fix |
| `no-await-in-loop` (warn) | the pack/populate scripts |

Add `"lint": "eslint scripts"` to `scripts`, and wire it into `npm test` so it runs with the suite.

⚠ **Expect a large first run.** ~12,000 lines were written without a linter, so budget for a
triage pass and consider starting with only the rules above rather than a full recommended set —
a wall of 500 style warnings gets ignored, and the correctness rules are what matter.

## 23. Ship an ammunition compendium — **found in play 2026-08-05** ✅ `b925730d`, `c8e04eff`

> **Closed 2026-09-15.** Checked against what ships:
> - **661 ammunition documents** in six packs, all built by `build-default-gear` from the vendored data
>   (#91/#92): `sr3` 189, `cc` 219, `sr2` 199, `fof` 47, `mm` 6, `ssc` 1.
> - **All 8 of `SR3E.ammoTypes`:** regular 382, APDS / Explosive / EX / Gel / Flechette 50 each,
>   Anti-Vehicle 27, Tracer 2.
> - Priced per 10 rounds (p.281), plus 4 arrows and 5 bolts.
> - **The check found a defect, fixed on main (`c8e04eff`).** Every box of rounds says `c`, and reload
>   matched stock by mechanism alone. So 74 guns (revolvers, tube-fed shotguns, break actions) had
>   nothing to load. `AmmoStock.fits` now lets loose rounds load any firearm; a pre-filled reload still
>   fits only its own mechanism.
> - "Blocked on #12" is moot: #12 is done.
> - **Not shipped:** pre-filled reloads (clips, speed loaders, belts) as compendium items. The generator
>   has none; the importer makes them from a character's `N-Rnd Clip`, and a player can set any ammunition
>   item to count reloads.

**The code is complete; there is simply no content.** Verified:

| Piece | State |
|---|---|
| `ammunition` in `system.json` → `documentTypes.Item` | ✅ present |
| `AmmunitionData` model (`ItemDataModels.js:127`) | ✅ full schema |
| `CONFIG.Item.dataModels.ammunition` (`sr3e.js:107`) | ✅ registered |
| "+ Add Ammunition" buttons (`SR3EActorSheet.js:1323`, `:2069`) | ✅ present |
| `SR3E.ammoTypes` rules (8 types) + `ammoLoadMechanisms` (9) | ✅ in `config.js` |
| **Any ammunition item, anywhere** | ❌ **zero** |

**Not a regression — it never existed.** `main`'s 24 monolithic packs had none either, the
archive holds **0** ammunition documents, and there is no source data in `rawdata/` or the
upstream character generator. Of 82 packs across 20 books, not one is ammunition.

The practical effect is what got reported: to use ammo at all, someone must hand-create an item
and fill in `ammoType`, `loadMechanism`, `rounds`, `cost`, `availability`, `streetIndex` and
`bookPage` — **per type, per gun class** — before `reload()` has any stockpile to match against.
Everything downstream (magazine tracking, APDS/flechette armour effects, the `trackAmmo` setting)
is dead until that content exists.

### What the pack needs

8 types from `SR3E.ammoTypes`: Regular · Explosive · EX Explosive · Gel · APDS · Flechette ·
Tracer · Anti-Vehicle. Load mechanism matters because `reload()` matches on it, so a Belt entry is
distinct from a Clip entry.

Pricing is core p.281, *Ammunition, Per 10 Shots*. ⚠ **That table extracts badly** — the two-column
merge offsets the stat rows against their labels, exactly like the Visibility Table, so crop per
column (`pdftotext -x -y -W -H`, mediabox ~616×795pt, **book page = PDF page − 2**) rather than
reading the merged dump. One figure is safe from prose: *"Standard ammo costs 20¥ for 10 rounds."*

### Re-confirmed by the core gear audit, 2026-09-02 — see [#91](TODO.md#91)

`audit/sr3-core-gear-audit.md` reached this independently and adds three things: **arrows and
bolts** are the same gap (the nocked-ammo flow matches them by loading mechanism, and a bow can
never be re-nocked without them); ammunition did **not** ship mis-typed under some other item
type (checked by name across all 82 packs); and `ammunition` is one of **eight** declared Item
types with zero documents, so this is the sharpest case of a wider pattern rather than an
isolated omission.

### ⚠ Blocked on [#12](#12-write-a-committed-pack-rebuild-script-and-vendor-its-sources)

The populate macros were **retired**, so there is currently no supported way to build a pack. This
is the first task to actually need that decision, and it should not be resolved by quietly
resurrecting a one-off macro.


---

## 24. ✅ Revise the two-corner cards onto the socket layer — **ALL EIGHT DONE 2026-08-13**

### ✅ Melee — the decided flow is built

- **No shared Roll! button.** `.sr-melee-roll-btn` is **deleted**, replaced by one
  `.sr-melee-submit-btn` per side. The race is now structurally impossible rather than gated:
  there is no button for one player to reach first. *(This also closes [#27](#27)'s last
  deliberately-ungated button — it was retired rather than guarded, the stronger fix.)*
- **Each side edits only its own corner.** The opponent's inputs render **read-only** on every
  client, and your own lock once submitted. Read-only rather than hidden, so the shared view of
  the matchup — the reason this stayed one card — survives.
- **The last submission resolves.** Values ride in the `acted` message flag from [#42](#42),
  extended to carry a `data` payload per role, so resolution reads each side's numbers from
  what *that side* submitted rather than from whichever browser clicked.
- **GM "Resolve now"** submits nothing and simply resolves, so an outstanding side falls through
  to the card's defaults. Needed because an AFK player would otherwise stall the exchange
  forever, and unlike the dodge relay there is no blocking dialog to time out.

⚠ **Exactly one submission may observe the pair completing.** The resolver is whoever gets
`already:false` *and* finds both roles present. Since `card.mark` is append-only and
GM-serialised, two near-simultaneous clicks cannot both resolve. Pinned in
`tests/card-acted.test.mjs` along with per-role data isolation and the duplicate-click case.

⚠ **The DOM fallback in `handleMeleeRoll` is deliberate and ordered.** Submitted values first,
card DOM second — a GM forcing resolution for an absent player genuinely has no submission to
read, and falling through to the defaults is the intended behaviour there.

**Deferred from this pass, on purpose:**
- **The GM TN step** (flow step 2) — that window is [#37](#37), which has the melee modifier
  table. Building a second TN surface here first would just be thrown away.
- **`gmApprovesTN` mirroring** for melee — belongs with the GM step above.
- **Full Defense** — already excluded by the maintainer; see the note below.

### ✅ All eight cards converted and driven live

Melee · Astral · Contested · MIJI · Cybercombat · the three Orthodox. They share **one**
generic handler in `sr3e.js`, found by `[data-twocorner]` and dispatched through the
`_RESOLVERS` table. Each is exercised by two real Playwright clients (12 e2e tests).

**Every card verified live turned up defects a green `npm test` could not see.** Recording
them here because the pattern is the point: these are not typos, they are what a single-client
walkthrough structurally cannot detect.

| Card | Found |
|---|---|
| Contested | The setup dialog set the **opponent's** pool source, dice, TN and damage — a player choosing how another player fights. Their pool source is now a dropdown in their own corner. |
| MIJI | `_ewSkill` was `find(name.includes('electronic'))`, but **three** SR3 skills match, so **item order** decided a rigger's EW dice; the **Electronic Warfare specialisation bonus was ignored** entirely. Now a ranking (`_pickEwSkill`), pinned in `tests/ew-skill.test.mjs`. |
| Cybercombat | The **defender's Hacking Pool was never charged** — free dice every exchange, for ever. Over-allocation rolled dice it did not pay for. The write was a bare `actor.update`, which fails on a client that does not own that side. |
| Orthodox ×3 | Two of the three dialogs read the **Defragged** pool, which is `null` for an Orthodox decker, so every one of them was offered **0 Hacking Pool**; `spendHackingPool` clamped against it too. |
| Orthodox IC attack | The IC's dialog carried "Decker defense dice" and "Decker HP allocation" and **committed the spend before the decker had seen the card** — the GM spending a player's Hacking Pool, which does not return until pools refresh. The worst instance of this task's whole premise. |

Two harness defects came out of the same work:

- **Unsubmitted corner edits were silently discarded.** The other side submitting writes the
  `acted` flag → the message updates → Foundry rebuilds the card from its payload. So dialling
  in your dice and waiting reverted you to the defaults and you submitted numbers you never
  chose. `_cornerDrafts` holds your own unacted corner across re-renders. **Affects all eight.**
- **Four resolvers still used the SR4 glitch threshold** (`ones > pool/2`) rather than the
  existing `isRuleOfOne` — see [#32](#32), which was marked done while these survived.

⚠ **The `_corner` duplication was NOT consolidated.** Eight local definitions remain, and they
have now diverged further (ICIA grew an optional Hacking Pool row). Left deliberately: the
per-card differences are real, and the behaviour is pinned by e2e rather than by shared code.
If it is unified later, the specs are what will catch a regression.

**Requested 2026-08-05 after play-testing the ranged flow.** Stages 1–3 routed *ranged* combat;
melee was Stage 4 and explicitly deferred. It is now the most obviously wrong surface in the game.

**What is wrong.** The boxing card carries **both** corners, and `SR3EActor.handleMeleeRoll`
reads every field off whichever client clicked:

```js
const atkCombatPool = parseInt(card.querySelector('.sr-melee-atk-pool')?.value) || 0;
const defCombatPool = parseInt(card.querySelector('.sr-melee-def-pool')?.value) || 0;   // ← the OPPONENT's
const atkTN = …'.sr-melee-atk-tn'…;  const defTN = …'.sr-melee-def-tn'…;                // ← both
const atkRawDamage = …'.sr-melee-atk-damage'…; const defRawDamage = …'.sr-melee-def-damage'…;
```

So the attacker sets the defender's **combat pool, TN and damage code**, then rolls for them. And
`.sr-melee-roll-btn` (`sr3e.js:2120`) carries **no decider gate** — only `_checkBtn`/`_claimBtn` —
so any observer with the card can roll the whole exchange. Stage 1 fixed the *permission* on the
two cross-actor pool writes (`SR3EActor.js:3610-3611`); it never touched *who decides*.

**The machinery already exists.** `SR3EQuery.ask`, `deciderFor`, the withdraw/dialog registry and
the two-phase negotiate/commit split were all built in Stages 1–3 and generalise directly.

### ✅ FLOW DECIDED — 2026-08-10, by the maintainer

1. **Attacker initiates** → the two-corner card posts.
2. **GM sets the target number** — their own control on the card.
3. **Each side edits only their own corner**; the opponent's is read-only to them.
4. **Each side clicks Submit. Whoever is last triggers the resolution.**

This keeps the shared view of the matchup — which splitting into per-side cards would lose — and
makes the race **structurally impossible** rather than merely gated: there is no roll button for
one player to reach first.

**Three consequences, settled:**

- **Submissions route through the GM.** A player cannot write to a chat message they did not author,
  so "who has submitted" cannot live in the card's DOM — it would be per-client and diverge. It goes
  in **message flags, written by the GM** via a `sr3e.melee.submit` query, same GM-authoritative
  pattern as every other write on this branch.
- **Three inputs, not two** — GM TN, attacker, defender; the *last of the three* resolves. Since the
  GM step can therefore stall an exchange, mirror `gmApprovesTN`: `'off'` skips it entirely,
  `'player'` skips it when the GM fights with their own NPCs.
- **An AFK player stalls it forever**, so the GM needs a **"resolve now"** that submits defaults for
  anyone outstanding. Same reaper rule as dodge, but manual — there is no blocking dialog to time out.

⚠ **Full Defense is explicitly OUT of scope here** (maintainer, 2026-08-10). Accepted cost: RAW gives
a Full Defense defender no Combat Pool in the skill test and pool only in the second-stage dodge
([#39](#39)), so the defender's corner **will need revisiting** when that lands. Known, not overlooked.

**Shape to follow — the ranged flow, not a new invention:**

1. `sr3e.melee.declare` → the defender's decider, on their own screen: pool dice, their TN, their
   damage code. Same reaper rule as dodge — unreachable or AFK yields the defaults and the exchange
   proceeds; a defender must not be able to veto by cancelling.
2. Attacker's corner stays local, as today.
3. Gate `.sr-melee-roll-btn` with `_isDecider` (it rolls, so it needs the single-user predicate,
   not the broader `_mine`).
4. Render each corner's inputs **read-only for the other side**, so the card stops *looking*
   editable to someone who cannot legitimately change it.
5. Keep negotiate/commit split — nothing is spent until both corners are in.

⚠ Also revisit `postMeleeCard`: it currently builds one card for both corners. Either it keeps
doing that with per-side read-only rendering, or it splits — decide before writing code, because
the choice drives everything else.

### ⚠ Scope is EIGHT cards, not one — widened 2026-08-10 after the [#27](#27) sweep

Melee is the worst and the most visible, but the both-corners-one-client shape was copied across the
codebase. Doing melee alone leaves seven identical bugs behind, and each becomes the next play
report:

| Card | Roll button | Builder |
|---|---|---|
| Melee boxing | `.sr-melee-roll-btn` | `postMeleeCard` |
| Astral combat | `.sr-astral-roll-btn` | `postAstralCard` |
| Contested test | `.sr-contested-roll-btn` | `postContestedCard` |
| MIJI | `.sr-miji-roll-btn` | `postMIJICard` (`SR3EMIJI.js`) |
| Cybercombat (Defragged) | `.sr-cc-roll-btn` | `postCybercombatCard` |
| Orthodox System Test | `.sr-ost-roll-btn` | *(reuses the melee layout)* |
| Orthodox Cybercombat | `.sr-occ-roll-btn` | *(reuses the melee layout)* |
| Orthodox IC Attack | `.sr-icia-roll-btn` | *(reuses the melee layout)* |

They are not merely similar — the three Orthodox Matrix cards emit the melee layout classes verbatim
(`sr-melee-boxing`, `sr-melee-vs`, `sr-miji-corner`), and CLAUDE.md describes MIJI's card as *"cloned
from the melee boxing card"*. **This is one bug with eight copies.**

⚠ **Correction to an earlier note here: there is NO shared `_corner` to fix once.** There are
**eight separate local definitions** — `SR3EActor.js:403` (cybercombat) · `:3551` (melee) · `:5726`
(astral) · `:6322` (contested) · `:6760` `:6964` `:7125` (the three Orthodox) · `SR3EMIJI.js:174`.
Unifying them is a **prerequisite refactor**, not a free consequence of fixing melee.

**The three Orthodox ones are byte-identical** — same signature `(name, skill, dice, tn, tnLabel,
dcls, tcls)` and the same body, differing only in the surrounding header and speaker alias.
Deduping those three is pure win with no behaviour change, and takes 8 cards down to 6 shapes.

### ✅ The TN fallback is fixed — do not re-introduce it

`handleMeleeRoll` read TN as `parseInt(...) || 4`, falling back to a **hardcoded 4** rather than the
computed `ctx.atkTN` — which is where the **reach differential, the defaulting penalty and the
called-shot +4** all live. Astral and Defragged cybercombat had the same line. Five of the eight
cards already did it correctly (`|| ctx.atkTN`), so it was an oversight, not a convention.

It never fired, because the input always exists today — **but the moment a corner is rendered
read-only or conditionally, every one of those modifiers silently vanishes and the exchange
resolves at TN 4.** That is squarely in this task's path, which is why it was fixed first, ahead of
any rendering change.

**Now one pure function, `SR3EActor.cornerTN(raw, ctxTN, floor = 4)`, used by all 16 reads across
the 8 cards.** The inline versions had split into two wrong behaviours, and the extraction fixes
both at once:

| Old behaviour | Cards | Failure |
|---|---|---|
| `\|\| 4` | melee · astral · Defragged cybercombat | discards reach / defaulting / called-shot |
| `\|\| ctxTN` with no guard | contested · MIJI · the 3 Orthodox | `Math.max(2, undefined)` = **NaN**, fails every die |

⚠ A typed **0** falls *through* to `ctxTN` rather than to the floor of 2, because `0` is falsy. That
is pre-existing behaviour, **pinned by a test rather than changed** — a GM typing 0 most likely
means "as low as possible", so revisit it as a decision, not as a tidy-up.

Covered by `tests/corner-tn.test.mjs` (19 assertions: precedence, the p.112 floor of 2, the
never-NaN guarantee, and the typed-0 case). The *handlers* remain untested — they need a live
chat-card DOM plus actors, which the harness does not stub — but the rule they all share no longer
does. Left alone deliberately: the two `dlg.element` reads at `SR3EActor.js:6954` and `:7115` are
setup dialogs that **produce** `ctx.atkTN`, not consumers of it.

### Enabler worth knowing before starting

`postMeleeCard` stringifies the **whole `ctx`** into the payload, and the handler already falls back
to it for skill dice and damage codes. So the opponent's corner does **not** need new transport —
read *your* corner from the DOM and take theirs from `ctx`. That makes the single-card option
materially cheaper than splitting, and is the recommended shape.

All seven non-melee buttons are already permission-gated ([#27](#27)), so the exposure is reduced but
the structure is untouched: each still lets one client edit the other side's pool, TN and damage.
`_mineAny` on the two-corner cards is explicitly a stopgap this task is meant to retire.

## 25. ✅ Delete the duplicate `_onRender` in `SR3EHostSheetOrthodox` — **FIXED 2026-08-12**

The dead stub at `:82` is gone; the working definition survives as the class's only `_onRender`.
Its TODO comment was **merged rather than discarded**, and deliberately placed at the **top** of
the surviving method — above `if (!table) return;`. That guard fires on any host with no trigger
table, so notes-enrichment or drag-drop code written below it would have silently not run on
exactly those sheets: the same class of failure as the duplicate itself, one layer down.

This was the **last ESLint error in the project** — `npx eslint scripts tests tools` now exits 0.

### The original report

Sibling of [#16](#16-delete-the-duplicate-refreshastralpool), and the more dangerous of the two.

`SR3EHostSheetOrthodox.js:82` and `:458` both define `_onRender(_context, _options)`. The second
wins, so **:82 is dead**:

```js
// :82 — dead
_onRender(_context, _options) {
  // TODO: enrich notes field, wire drag-drop for IC assignment
}

// :458 — the one that actually runs
_onRender(_context, _options) {
  // Save trigger step edits on blur/change
  const table = this.element?.querySelector('#ost-trigger-table');
  ...
```

Unlike `refreshAstralPool`, whose twins are byte-identical and therefore harmless, these bodies
**differ** — the sheet behaves correctly only by accident of ordering. Reorder them and the
trigger-table wiring silently stops working.

Worse, the dead one is a **TODO stub**, already listed under *Other known drift* as
`SR3EHostSheetOrthodox.js:83` (notes enrichment, IC assignment drag-drop). Anyone acting on that
TODO writes code into a method that never runs, with no error to explain it.

Fix: merge the stub's comment into the surviving `_onRender` at :458 and delete :82. Do it before
that drift item is picked up, not after.

---


---

## 26. ✅ Dodge resolution is wrong in two places — **CONFIRMED against the book**

**✅ DONE — `1eb9f50`.** Kept for the record; this file is the progress, not a queue.


Reported from play 2026-08-05 ("not sure the dodge math is working"). It isn't. Both defects sit
in the same block, `SR3EActor.js:2890-2909`:

```js
const netHits = dp.attackSuccesses - successes;
if (netHits <= 0) { /* ✅ Dodge Successful! No damage taken. */ }
else { /* ❌ Dodge Failed — full hit, "dodge doesn't reduce staging" */ }
```

### A. Ties go to the wrong side — off by one

`netHits <= 0` means the dodge wins on a **tie**. The book says the opposite, in both places it
states the rule:

> "A clean miss occurs if the number of successes from the target's Combat Pool dice **exceeds**
> the attacker's successes." — numbered sequence, step 4
>
> "If the number of successes obtained on the Dodge Test are **more than** the Attacker achieved on
> his Attack Test, then the attack is completely dodged." — Dodge Test

**Exceeds / more than.** A tie is a HIT. The condition should be `successes > dp.attackSuccesses`
for a clean miss, i.e. `netHits < 0`.

### B. Partial dodge successes are thrown away

The `else` branch discards the dodge entirely — 2 successes against 3 attack successes buys the
defender nothing. The book continues immediately:

> "**Even if you don't dodge completely, the successes still count and are added to the Damage
> Resistance Successes** to determine the final outcome."

So a failed dodge is not a wasted dodge: its successes carry into the Damage Resistance Test and
stage the damage down at the usual 2-per-level. Discarding them makes partial dodging worthless
and quietly punishes anyone who dodges with too few dice.

⚠ Note what does **not** change: staging *up* still uses the attacker's raw successes. Dodge
successes are added to the **resistance** side, they do not cancel attack successes. CLAUDE.md's
"Dodge does NOT reduce staging. Net hits are irrelevant to damage" is right about staging and
wrong about the successes being irrelevant.

### Why this matters more now

The socket work put the dodge decision after the attack roll ([#25](#25)), so the defender now
chooses dodge-vs-soak with the numbers in front of them. Both bugs distort exactly that choice —
A makes dodging look better than it is at parity, B makes it look worse than it is below parity.

### Fix

1. Flip the tie: clean miss only on `dodgeSuccesses > attackSuccesses`.
2. Carry the dodge successes into the soak card as pre-counted resistance successes, and show them
   on it so the player can see they were credited.
3. Correct CLAUDE.md's ranged-combat flow, steps 11–12.
4. Add tests — this is pure arithmetic with no Foundry dependency, so it belongs in `tests/`
   alongside the damage-code parsers ([#7](#7-expand-test-coverage-for-combat-initiative-and-pools)).

## 27. ✅ Audit every chat-card button for who may click it — **one left, by design**

**✅ DONE — 33 of 34 gated.** The only ungated button is `.sr-melee-roll-btn`, deliberately left
for [#24](#24), which deletes it rather than guarding it. Kept for the record; this file is the
progress, not a queue.

### ⚠ This task's own inventory was wrong — verify lists, don't trust them

It was first marked done at "27 of 28" against **the list written below**, which was incomplete.
Sweeping every `-btn` class actually emitted in card HTML against the handlers in `sr3e.js` found
**six more ungated**, none of them named below:

`.sr-cc-roll-btn` · `.sr-matrix-ic-resist-roll-btn` · `.sr-matrix-decker-resist-btn` ·
`.sr-matrix-decker-resist-roll-btn` · `.sr3e-place-ward-btn` · `.sr3e-ward-resist-btn`

The last two were missed originally because the inventory enumerated the `sr-` prefix and these use
**`sr3e-`**. So "6 of ~31" was never the real denominator. The sweep that gets it right:

```bash
for c in $(grep -rhoE 'class="sr[0-9a-z-]*-btn"' scripts/*.js scripts/documents/*.js \
           | grep -oE 'sr[0-9a-z-]*-btn' | sort -u); do
  ln=$(grep -n "querySelectorAll('\.$c')" scripts/sr3e.js | head -1 | cut -d: -f1)
  [ -z "$ln" ] && { echo "NO HANDLER  .$c"; continue; }
  n=$(sed -n "${ln},$((ln+10))p" scripts/sr3e.js | grep -cE "_denyBtn|_mine|_isDecider")
  [ "$n" = "0" ] && echo "UNGATED  .$c"
done
```

### What the audit actually found

The ⚠ below was right, and it was the whole job. **11 of the 21 buttons named an actor under a key
`_payloadActorId` does not resolve** — `deckerActorId` (×3), `conjurerActorId`, `passengerActorId`,
`targetVehicleId`, `defenderActorId`, `atkActorId`/`oppActorId`, `intruderRiggerId`/
`defenderRiggerId`, and `attackerActorId`/`defenderActorId`. Gating those with plain `_mine` would
have failed closed and quietly made each one **GM-only** — a worse bug than the one being fixed,
and invisible to whoever shipped it.

So `_mineId(id)` / `_isDeciderId(id)` were added, taking the id explicitly. Widening
`_payloadActorId` to swallow every key was rejected: it would drag `attackerActorId` in through the
back door on cards carrying both, and an attacker must never inherit rights over their target's card.

### Two-corner cards are only half-fixed — and there are **eight**, not three

Every one of these carries **both** participants' editable inputs with a single button rolling the
whole exchange. Gating narrows *who* may click; it does not make each side edit only its own corner.
Full list, since the count kept growing as it was checked properly:

| Card | Button | Gate now |
|---|---|---|
| Melee boxing | `.sr-melee-roll-btn` | **ungated** — [#24](#24) deletes it |
| Astral combat | `.sr-astral-roll-btn` | `_mineAny` |
| Contested test | `.sr-contested-roll-btn` | `_mineAny` |
| MIJI | `.sr-miji-roll-btn` | `_mineAny` |
| Cybercombat (Defragged) | `.sr-cc-roll-btn` | `_mineAny` |
| Orthodox System Test | `.sr-ost-roll-btn` | `_isDeciderId(decker)` |
| Orthodox Cybercombat | `.sr-occ-roll-btn` | `_isDeciderId(decker)` |
| Orthodox IC Attack | `.sr-icia-roll-btn` | `_isDecider` → IC |

The three Orthodox Matrix cards give themselves away in the markup — they reuse the melee layout
classes verbatim (`sr-melee-boxing`, `sr-melee-vs`, `sr-miji-corner`), so they are the same card with
different labels. MIJI's own card is described in CLAUDE.md as *"cloned from the melee boxing card"*.
The flaw spread by copy-paste, which is why finding one meant finding eight.

**[#24](#24) should take all eight**, not just melee — its scope note has been widened to say so.

### ⚠ Landmine found on the way — `node --check` proves nothing here

The 21 gates were inserted by script, and 11 of the deny messages contained an unescaped apostrophe
(`the decker's owner`). **`node --check scripts/sr3e.js` exited 0 on the broken file.** Every file
under `scripts/` is an ES module in a `.js` file, and for those Node re-parses as ESM and silently
stops reporting syntax errors. ESLint caught it instantly. See the entry now at the top of
CLAUDE.md's *Known issues*.

Previously gated: `.sr-soak-btn`, `.sr-dodge-declare-btn`, `.sr-dodge-roll-btn`, `.sr-soak-roll-btn`,
`.sr-explode-btn`, `.sr-assign-damage-btn`.

Two of the original ~31 are gone rather than gated: [#28](#28) deleted the Spell Defense
declaration card, taking `.sr-sd-declare-commit-btn` and `.sr-sd-declare-skip-btn` with it. Worth
remembering as a pattern — moving a decision onto the deciding player's own client removes the
button instead of guarding it, which is the stronger fix where the flow allows it.

**The predicates already exist** (`sr3e.js`), so each remaining button is roughly a line:

| Helper | Use for |
|---|---|
| `_mine(p)` | buttons that post a card onward — any owner, or a GM |
| `_isDecider(p)` | buttons that **roll** — exactly one user, via `SR3EQuery.deciderFor` |
| `_denyBtn(btn, why)` | dims and explains on hover, instead of silently doing nothing |
| `_payloadActorId(p)` | resolves whichever actor key the payload carries |

Ungated, roughly by risk:

- **Rolls someone else's dice:** `.sr-melee-roll-btn` (rolls *both* corners — see
  [#24](#24)), `.sr-spell-resist-roll-btn`, `.sr-drain-roll-btn`, `.sr-astral-roll-btn`,
  `.sr-astral-soak-roll-btn`, `.sr-contested-roll-btn`, `.sr-icia-roll-btn`, `.sr-ost-roll-btn`,
  `.sr-occ-roll-btn`, `.sr-miji-roll-btn`, `.sr-ram-passenger-resist-btn`
- **Writes state:** `.sr-icia-assign-btn`, `.sr-miji-degradation-btn`, `.sr-summon-confirm-btn`
- **Posts a card:** `.sr-spell-soak-btn`, `.sr-drain-btn`, `.sr-astral-soak-btn`,
  `.sr-spell-defense-btn`, `.sr-spell-defense-proceed-btn`, `.sr-aura-reading-btn`,
  `.sr-ram-vehicle-soak-btn`, `.sr-matrix-ic-resist-btn`

⚠ **Check each payload's actor key before assuming.** `_payloadActorId`'s precedence is
`actorId → icActorId → vehicleActorId → wardActorId → targetActorId`, and it is load-bearing:
a wave payload carries *both* `actorId` (roller) and `targetActorId`, and `attackerActorId` is
excluded on purpose so an attacker never inherits rights over their target's card. A button whose
payload names its actor some other way will fail closed and only the GM will be able to click it.

## 28. ✅ Spell Defense is declared for everyone, on the GM's screen

**✅ DONE.** Declaring is now a per-mage `DialogV2` on that mage's own client, fanned out as
`sr3e.spelldefense.declare` to `SR3EQuery.deciderFor(actor)`. Kept for the record; this file is the
progress, not a queue.

Two notes for anyone revisiting it:

- It was a **public chat card**, not a dialog as described below — which made it slightly worse
  than written, since any player could click Commit for the whole table, not just the GM.
- The asks are **deliberately not awaited as a set**. Point 3 below ("never block round start on a
  human") is not satisfied by the reaper rule alone: `ask`'s fallback covers an *unreachable*
  decider, but an **active-but-AFK** one would still hold the round for the full timeout if the
  caller awaited. Firing them in parallel without awaiting keeps the old card's non-blocking
  behaviour and changes only who decides.

`handleSpellDefenseDeclareCommit`, the two chat-button handlers and the whole
`.sr-sd-declare-*` CSS block are gone with it. Covered by `tests/spell-defense.test.mjs`.

⚠ Citation drift, now corrected: `promptSpellDefenseDeclaration` was cited below at
`SR3EActor.js:4533`; it was actually at `:4555` by the time this was implemented.

**Found in play 2026-08-05.** Starting a round pops a magic window on the GM that decides for the
players' mages too.

`SR3ECombat.js:115` calls `SR3EActor.promptSpellDefenseDeclaration(combatants)`
([`SR3EActor.js:4533`](scripts/documents/SR3EActor.js)), which builds **one dialog with a row per
Sorcery-capable actor** and opens it on whichever client advanced the round — in practice the GM.
So the GM allocates every player mage's Sorcery and Spell Pool dice for the round.

This is exactly the dodge bug in a different costume, and it is arguably worse: Spell Defense
commits **Spell Pool** for the whole round, so a bad guess costs the player their spellcasting, not
just one exchange.

**Fix — reuse the ranged pattern, don't invent one:**

1. Split the single multi-row dialog into a per-actor declaration.
2. Relay each to `SR3EQuery.deciderFor(actor)` via `SR3EQuery.ask`, in parallel — they are
   independent, and serialising them makes round start drag once there are two mages.
3. Same reaper rule as dodge: an unreachable or AFK mage declares **nothing** and the round
   proceeds. Never block round start on a human.
4. The GM keeps a view of the results — they need to know what was committed.

The *write* is already correct: `commitSpellDefense` routes through the GM (socket Stage 1), so
this is purely about who makes the decision, not who performs it.

## 29. ✅ Group the modifiers in the GM's TN window

**✅ DONE.** `group` added to every `SR3E_RANGED_MODIFIERS` row — including the `auto` and deferred
ones, so promoting a row to `mvp` needs no other change — plus `SR3E_MODIFIER_GROUPS` for order and
headings, and `mvpModifierGroups()` to bucket them. The dialog renders headings with
`grid-column:1/-1` so a group always starts a fresh line. Kept for the record; this file is the
progress, not a queue.

A fourth group, **Conditions**, was added beyond the three below: visibility and blind fire are
neither Target nor Attacker nor Gear. Visibility now renders in it (two dropdowns — condition and
vision type — resolving against the Visibility Table); blind fire is still deferred. Empty groups
are dropped rather than shown as a bare heading, so the group would vanish again if both went.

Made **fail-visible** on the way: a row whose `group` is missing or unrecognised lands in a trailing
**Other** bucket instead of disappearing. Silently dropping it would remove a modifier the GM is
meant to adjudicate, and a typo in a `group` string is exactly the kind of thing nobody notices
until a shot resolves wrong. `tests/combat-modifiers.test.mjs` asserts that, that grouping never
loses or duplicates a row, and that every row in the table declares a group that actually exists.

Requested from play 2026-08-05 — the window reads as a flat list of unrelated checkboxes.

`_promptGMAttackWindow` renders `mvpModifiers()` in table order, which is the *book's* order, not a
useful one. Group by what the GM is actually looking at when they tick it:

| Group | Rows |
|---|---|
| **Target** | Partial cover · Target running · Target stationary |
| **Attacker** | Attacker running |
| **Gear** *(pre-ticked from the weapon and cyberware)* | Smartlink · Smart goggles · Laser sight |

Gear especially wants separating: those three are **guesses the system made**, not judgements the
GM is being asked for, and they currently sit indistinguishable among rows that are.

Add a `group` field to `SR3E_RANGED_MODIFIERS` rather than hard-coding the layout in the dialog, so
the deferred rows ([#18](#18), visibility, blind fire, multiple targets, walking) drop into place
when they land instead of forcing a re-sort.

Keep the two-column grid — group headers span both columns.


---

## 30. ✅ Support conditional and scoped cyber/bioware modifiers — **DONE 2026-08-31**

**Rewritten 2026-08-31.** The original entry described five shapes and no mechanism for any of
them. Three of the five now have one — built for the adept powers ([#59](#59)-[#70](#70)) and
deliberately source-agnostic — so most of this is no longer a design problem. What is left is
smaller and sharper than it was, and the two genuinely undesigned shapes are named at the bottom.

Sibling of [#10](#10), which covers *category-wide* skill bonuses only, and of [#8](#8), which
ships *unconditional* attribute bonuses from the upstream `Mods` field.

### Why these entries are invisible to #8

**14 upstream entries carry modifiers that only apply sometimes.** They sit in `Notes` prose with
an empty `Mods`, and `tools/build-mods-bonuses.mjs` reads `Mods`, so it skips every one.

⚠ Probably **not** an upstream data bug. The pattern is uniform enough that `Mods` looks
deliberately reserved for unconditional passive modifiers, with everything conditional left as
prose. So the data has to be authored here, not imported.

### ⚠ Only THREE of them ship — checked against the packs, 2026-08-31

| Entry | Pack | `mods` |
|---|---|---|
| Adrenal Pump [1](trig) / [2](trig) | `sr3e-mm-bioware` | empty |
| Pain Editor | `sr3e-mm-bioware` | empty |
| Nephritic Screen | `sr3e-mm-bioware` | empty |

**Nitrogen Binder, Corvette CyberLegs, Extending Legs, Magnetic Cyberlimb, Transparent Skin and
the Confusion Pheromones are in no shipped pack.** PACESETTER is `cb1.28`, archived fan content
(`archive/non-sr3-content/sr3e-bioware.json`).

That reorders the whole item. Shapes 3, 4 and 5 exist only for gear nobody can currently add to a
character, so building machinery for them is speculative — **Shape 2 plus one entry of Shape 1 is
the entire live surface.** Re-check this table before starting; a book toggle or a restore from
`archive/` changes the answer.

### What already exists to hang them on

| Channel | Shape it carries | Read with |
|---|---|---|
| `derived.skillBonusDice` | one named skill, always applies | `SR3EItem._skillBonusDice` |
| `derived.skillCategoryBonuses` | a skill CATEGORY, opt-in per roll | `SR3EActor.skillCategoryBonus` |
| `derived.situationalBonuses` | a **situation** — dice, TN or pool | `SR3EActor.situationalBonus` |
| `system.attributeBoost` + `SR3EActor.tickAttributeBoosts` | **activated, levelled, expiring** state | derived in `_prepareCharacter` |

Seventeen situations are registered in `SR3E.adeptSituations`: `toxin` `perception` `spellResist`
`detectionSpell` `healing` `counterattack` `mindControl` `surprise` `knockdown` `temperature`
`illusion` `jumping` `escapeArtist` `stabilization` `dodge` `social` `detectLying`.

⚠ **None of these channels is adept-specific.** They are keyed by skill, category or situation —
never by where the bonus came from. That was deliberate, and it is why this item shrank.

### Shape 1 — Situational · **mechanism exists, this is data entry**

| Entry | Effect | Situation |
|---|---|---|
| Nephritic Screen | `+1BOD` vs pathogens and toxins | `toxin` |
| Nitrogen Binder | `+2BOD` vs nitrogen narcosis | `toxin` |
| PACESETTER hearts | `+1BOD,+1QCK` **in Athletics** | *needs a new key* |
| Magnetic Cyberlimb | `+4STR` to hold on to items | *needs a new key* |

Nephritic Screen vs toxins is the same shape as Body Control vs toxins, which already works.
The other two need a situation key each — `athletics` and `grip` — which is one line apiece in
`adeptSituations` plus a checkbox where no flow can know.

⚠ **PACESETTER is `cb1.28`** — archived fan content that does not ship (see
`archive/non-sr3-content/`). Do not add a situation key for an item nobody has.

### Shape 2 — Triggered / toggled · **mechanism exists, and is stronger than this needs**

| Entry | Effect |
|---|---|
| Adrenal Pump [1]/[2] | `+1QCK,+2STR,+1WIL,+2RCT` while triggered |
| Pain Editor | `+1WIL,-1INT` while engaged |

⚠ **The original entry proposed `focusActive` — a plain on/off flag — and that is now the wrong
model.** Attribute Boost needed activate → levelled effect → expiring duration → Drain, and
`system.attributeBoost` with the `updateCombat` round tick is that machinery. Adrenal Pump is a
strictly simpler case of it: a duration with no activation test and no Drain.

⚠ **Adrenal Pump is not a toggle, it is a duration**, which is why the flag model fails: a GM who
forgets to switch it off leaves a character permanently boosted, and that is exactly the bug
`tickAttributeBoosts` exists to prevent. Pain Editor genuinely *is* a toggle — it stays engaged
until switched off — so the two want different halves of the same mechanism.

⚠ **Pain Editor carries a PENALTY** (`-1INT`). The bonus fields on cyber/bioware dropped their
`min: 0` in [#8](#8) precisely so negatives survive; whatever carries this must not re-introduce a
floor. `AdeptPowerData` keeps its floor, deliberately — do not copy that model here.

Both ship in `mm` and are live content, unlike PACESETTER.

### Shape 3 — Movement-only Quickness · **needs a small new channel**

Corvette CyberLegs Basic/Advanced (`+3QCK for mov.`), Extending Legs Unit (`+1QCK for walking
speed`). A situation key would work mechanically, but movement is not a Test — nothing rolls it —
so `situationalBonuses` would carry a bonus no flow ever reads. It wants a derived
`movementQuickness` that the movement display consumes, and nothing else.

⚠ It must NOT reach Reaction or Combat Pool. Both derive from Quickness, and a character who
sprints faster does not dodge better.

### Shape 4 — Affects bystanders · **UNDESIGNED, and the hard one**

Tailored Revolutionary Pheromones (Confusion) 1/2 — `-1INT,-1RCT for anyone within 1 meter`.

Every channel above modifies **the actor who owns the item**. This modifies *other actors, by
proximity*, which none of them can express and no existing derivation looks for. It needs a
notion of "auras from nearby actors" evaluated at roll time against canvas positions, and that is
a real design, not a data entry.

⚠ Do not bolt this onto `situationalBonuses`. That map is read off the rolling actor's own
derived data; making it mean "or somebody standing near you" would break every existing consumer.

### Shape 5 — Cosmetic / conditional · **reference-only is correct**

Transparent Skin (`-2CHA if face transparent`). GM-adjudicated. An item carrying only its
description is the right implementation, exactly as ~40 adept powers are.

### ✅ Enhanced Articulation's Reaction must not reach rigging or decking — **DONE 2026-08-31**

M&M p.66. `cyberBonus.rea` is one flat number that flows into VCR and Matrix initiative alike.
Splitting it is independent of everything above and is the smallest real fix in this entry.

⚠ Its Combat Pool caveat needs nothing — the pool derives from QUI+INT+WIL and never reads
Reaction.

⚠ **`reflexBonus` already resolves a Reaction/Initiative conflict** ([#64](#64)) and is the one
place both the Reaction derivation and `initiativeDice` read. Any split of `cyberBonus.rea` has to
go through it, or the two will disagree again — which is the exact failure that function was
written to prevent.

**Narrower than this entry assumed.** Four initiative paths were checked; only two applied the
bonus at all:

| Mode | Reads | EA applied? |
|---|---|---|
| VCR, jumped in | `reaction.base` | no — already excluded |
| **RCD, remote rigging** | `reaction.value` | **yes — fixed** |
| Orthodox Matrix | `reaction.base` | no |
| VR-Hot | `reaction.base` | no |
| **TRM / AR / VR-Cold** | `derived.initiative` | **yes — fixed** |

`derived.reactionNoRigDeck` now carries Reaction with the exempt bonuses removed, and those two
sites read it. `SR3E.reactionNotForRigOrDeck` is a name-matched list rather than an item flag —
a flag would be a data-model change with a migration and a restart, to express one rule about
one shipped item.

⚠ **The exclusion is that BONUS, not cyberware at large.** Wired reflexes apply to decking
perfectly well; the carve-out is Enhanced Articulation's alone. That is why the fix subtracts a
tracked portion rather than switching those paths to `reaction.base`.

⚠ **It only subtracts when the CYBER package actually landed.** `reflexBonus` picks one package
or the other, so when an adept's Improved Reflexes wins, `cyberBonus.rea` was never applied and
subtracting its exempt portion would remove a point the character never had. A mutant pins that
interaction.

### Suggested order

1. **Enhanced Articulation's Reaction split** — smallest, independent, and a live rules error.
2. **Shape 2** (Adrenal Pump, Pain Editor) — the machinery exists; this is wiring plus a sheet control.
3. **Shape 1** for the two shipping entries — data plus at most one new situation key.
4. **Shape 3** — a small derived value with one consumer.
5. **Shape 4** — design first, and only if the Pheromones are ever restored from `archive/`.

⚠ Steps 3-5 cover gear that does not ship. Doing 1 and 2 finishes everything a character can
actually own today; the rest is worth doing only when the content arrives with it.

## 31. ✅ Move the dodge declaration after the attack roll

**✅ DONE — `d67ee9f`.** Kept for the record; this file is the progress, not a queue.

RAW has the defender decide at **step 4**, after the attacker's Success Test — so they choose
dodge-vs-soak knowing what they must beat, rather than committing blind. The system asked first and
rolled second.

Removed machinery rather than adding it: with no defender-pool reservation during negotiation,
`sr3e.attack.commit`, `_pending`, `_reapPending`, `sr3eReapPendingFor` and the `userConnected`
reaper all became unnecessary and were deleted. `sr3e.attack.negotiate` now only reads a target
number and writes nothing.

See CLAUDE.md → *"The defender declares AFTER the attack roll"* for the rule text and the worked
example.


---

## 32. ✅ Audit glitch / critical glitch — **the threshold is an SR4 rule**

**✅ DONE — `e751e85`.** Fixed on the `sr3-rules-corrections` branch (`69f62ec`), merged into
`main` separately from this branch's own history. Kept for the record; this file is the
progress, not a queue.

Prompted by play 2026-08-05: a dodge showed a glitch banner and nobody could tell whether it had
done anything. **It hadn't** — and it probably should not have said "glitch" in the first place.

### What SR3 actually says (core, *Rule of One*)

> "Any time a die roll result comes up 1 in a test, that die is an automatic failure, no matter
> what the target number. But the test can still succeed as long as other dice succeed.
>
> If **ALL** the dice rolled for a test come up 1s, it means that the character has made a
> disastrous mistake. The result may be humorous, embarrassing, or deadly. **The gamemaster
> determines** whatever tone is appropriate… Individual rules may also have particular results when
> the Rule of One is applied."

So SR3 has **one** condition — *every* die shows 1 — and its consequence is **GM adjudication**,
not a mechanical penalty.

### What the system does

```js
const glitch         = ones > Math.floor(pool / 2);   // "more than half" — SR4
const criticalGlitch = glitch && successes === 0;     // SR4's two-tier model
```

Two problems:

1. **Wrong threshold, wildly.** More than half is SR4's glitch rule; RAW needs every die.

   **The observed case, 2026-08-05** — a dodge of **`5, 1, 1` against TN 4**:

   | Die | vs TN 4 | |
   |---|---|---|
   | 5 | ≥ 4 | ✅ success |
   | 1 | — | ❌ failure |
   | 1 | — | ❌ failure |

   | | |
   |---|---|
   | System | `ones (2) > Math.floor(3/2) = 1` → **true** → "⚠ Glitch" |
   | SR3 RAW | Rule of One needs `1, 1, 1` → **not a Rule of One event at all** |

   Under SR3 that is simply 1 success on 3 dice, and the book's own sentence covers it: *"the test
   can still succeed as long as other dice succeed."* It showed the plain banner rather than
   CRITICAL only because of that single success — the other half of the same imported SR4 model.
2. **The two-tier glitch / critical-glitch model is SR4 vocabulary.** SR3 has no "critical glitch".
   There is one condition and the GM decides what it means.

### Purely cosmetic today

`glitch` is computed, carried in the roll state and rendered as a banner. **Nothing reads it.**
That part is arguably right — GM adjudication is exactly what this project's ethos wants, and
automating a consequence would be wrong. The banner just needs to fire on the correct condition and
say something the GM can act on.

### Also worth checking in the same pass

- **Does the Rule of One interact with the Rule of Six correctly?** "That die is an automatic
  failure, no matter what the target number" — but an exploding 6 that re-rolls a 1 gives a running
  total of 7. Is that die a success at TN 7, or a failure? Decide it, and write it down.
- **CLAUDE.md says "only first wave counts for glitch"** — check that against the all-1s rule, where
  re-rolls make "the dice rolled for a test" ambiguous.
- ~~**Five independent copies of the formula**~~ — `SR3EActor.isRuleOfOne` is that shared helper.

  ⚠ **But this task was marked ✅ while FOUR resolvers still had the SR4 threshold inline**
  (`ones > Math.floor(pool / 2)`) — melee, astral, contested and cybercombat, two lines each.
  They were only found on 2026-08-13 while covering the two-corner cards in [#24](#24), because
  nothing reads `glitch` and a wrong banner changes no number. All eight lines now call
  `isRuleOfOne`.

  **The lesson is about the tick, not the rule:** "extracted a helper" is not "every caller
  uses it", and a cosmetic-only field gives you no feedback when they do not. `grep` for the
  formula, not for the helper.
- **Test it.** Pure arithmetic, no Foundry dependency, so it belongs beside
  `tests/dodge-resolution.test.mjs`.

## 33. ✅ Staging past Deadly adds Power — **an SR3 rule, but MELEE-ONLY** — **CONFIRMED**

**✅ DONE — `e751e85`, then CORRECTED 2026-08-10.** Fixed on the `sr3-rules-corrections` branch
(`a79d9c1`), merged into `main`. Kept for the record; this file is the progress, not a queue.

### 🔴 The original diagnosis was half wrong — "not an SR3 rule" IS an SR3 rule

Found while answering a question about melee modifiers. **SR3 gives two different answers past
Deadly and both are RAW** — a general rule with a melee-specific exception:

- **General (p.113)** — *"On the other end of the spectrum, Deadly damage is the highest level of
  damage possible."* Surplus discarded. Correct for the reported case, a **firearm**.
- **Melee (p.122, step 4)** — *"If the Damage Level has been increased to Deadly, extra successes
  can be used to stage the Power Rating up. For every two successes the Power Rating increases by
  one."*

Specific beats general, so **Power-staging past Deadly is real — for melee**. This entry originally
asserted the book contained no such rule. It does; it is just scoped.

**Astral counts as melee**: *"Astral combat uses the same rules as Melee Combat"* (**p.174**).
Matrix and contested tests do not — nothing makes them melee.

### What was actually broken, and for how long

Melee **never called `stageDamage`** — `_postMeleeResult` carried its own inline copy of the staging
loop, Power bump included. So capping `stageDamage` left melee accidentally correct and broke
**astral combat**, which does use it. The duplication hid the error in both directions at once: it
protected the code that needed the exception and disguised the code that lost it.

Now one implementation with an explicit flag —
`stageDamage(base, net, { meleeRules: true })` — and melee's inline duplicate is gone. `_postAstralResult`
passes the flag; the ranged, Matrix and contested paths do not.

`tests/damage-codes.test.mjs` pins **both** rules side by side, including the same input resolving
to `6D` ranged and `8D` melee, because they are one flag apart and either direction is wrong at the
table.

Found in play 2026-08-05: a Colt Manhunter (**9M**) with **6 successes** reported **10D**.

### The book

> "If the weapon damage is staged below Light (the level is already at L and at least two more
> successes remain to be used for staging), then no damage is done. **On the other end of the
> spectrum, Deadly damage is the highest level of damage possible.**" — *Staging*

**Deadly is the ceiling.** Successes beyond the ones that reach D are simply spent. There is no
rule converting them into Power.

### The code

[`SR3EItem.stageDamage`](scripts/documents/SR3EItem.js) — `:648-650`:

```js
} else {
  // Already at D — each pair of remaining successes adds 1 to power
  power++;
}
```

The observed roll walks it exactly: 9M → S (2 successes) → D (4) → 2 spare → `power++` → 10D.
RAW is **9D**, surplus discarded.

### Why it matters more than one point of Power

**Power is the soak target number.** `soakTN = max(2, stagedPower − armour)`. So every phantom
point makes the Damage Resistance Test harder *and* the wound worse, and it compounds with the
number of successes — exactly the rolls that were already going badly for the defender.

### Fix

Cap at `D` and drop the `else` branch. Then extend `tests/damage-codes.test.mjs`, which already
covers `stageDamage`, with the boundary: **9M + 6 → 9D**, and 9M + 20 → still 9D.

⚠ Check the same assumption elsewhere before fixing only this: the melee boxing card, the spell
resist path and the Chunky Salsa calculator all stage damage, and any of them may re-implement the
same invented rule rather than calling `stageDamage`.

## 34. ✅ Defaulting rolls half the dice it should — **CONFIRMED**, three errors in one table

**✅ DONE — `e751e85`.** Fixed on the `sr3-rules-corrections` branch (`766389f`), merged into
`main` separately from this branch's own history. Kept for the record; this file is the
progress, not a queue.

Found auditing CLAUDE.md against RAW, 2026-08-05. The **Dice Pool** column of the Default Table was
read as *the dice you roll*. It is the **cap on pool dice**; you roll the full rating.

### The book

```
DEFAULT TABLE
Default To:       Target Number Modifier   Dice Pool
Specialization              +3             = to 1/2 specialization's base skill
Skill                       +2             = to 1/2 base skill being used
Attribute                   +4             No pool dice allowed
```

> **Skill → Skill:** "roll a number of dice equal to **your rating in the default skill**.
> Defaulting increases the target number by 2. If the default skill can be augmented with a dice
> pool, the maximum number of **pool dice** allowed is equal to half your rating in that skill."
>
> **Skill → Specialization:** "roll a number of dice equal to **the specialization's rating**.
> Defaulting increases the target number by 3. …the maximum number of **pool dice** allowed is equal
> to half the character's rating in the specialization's **related base skill**."
>
> **Skill → Attribute:** "roll a number of dice equal to the rating of the default Attribute…
> Players cannot use pool dice."

The book's worked examples pin it: Ratchet, **Shotgun 5**, defaulting to an assault rifle, "is
rolling **5 dice** (his rating in the default skill), plus **up to 2 dice** from his Combat Pool".
And with **Edged Weapons 4 (Sword 6)**, defaulting to a club via the sword specialization, he "is
rolling **6 dice** for the sword specialization, and can use **up to 2** dice from his Combat Pool
(half of Edged Weapons 4)".

### What the system does

`SR3EItem.promptDefaultChoice` — `data-dice="${half(r)}"` for both the skill and specialization
rows:

| | RAW | System |
|---|---|---|
| Skill → Skill | full default skill rating | **½** the rating |
| Skill → Specialization | full **specialization** rating | **½ the base skill** |
| Skill → Attribute | full attribute ✅ | full attribute ✅ |
| Pool cap | ½ the relevant skill | **not implemented — full pool offered** |

Ratchet's two cases become **2 dice** instead of 5, and **2** instead of 6.

### Both directions at once

The errors do not cancel — they compound in opposite directions. A defaulting character rolls
roughly **half the skill dice** they should while being allowed to pour in **more Combat Pool** than
the rules permit. The specialization tier is worst: RAW makes it *better* than the skill tier
(a Sword 6 spec beats an Edged Weapons 4 base) at the cost of a stiffer TN, and the system inverts
that into the weakest option.

### Fix

1. `data-dice` = the **full** rating for skill and specialization tiers.
2. Return a `maxPool` alongside `allowPool`, and enforce it where pool is offered — `rollWeapon`
   currently passes `availableCombatPool` uncapped.
3. Correct the CLAUDE.md table, which states the same three errors.
4. Test with the book's own examples — Shotgun 5 → 5 dice / 2 pool, Edged Weapons 4 (Sword 6) →
   6 dice / 2 pool. Pure arithmetic, belongs beside `tests/dodge-resolution.test.mjs`.

⚠ **Scope:** `promptDefaultChoice` feeds every defaulting flow — skills, ranged, melee, astral,
cybercombat, vehicle, Falling, Escape Artist, Driving. One fix, wide blast radius, so test broadly.

## 35. ✅ Round 1 never refreshes dice pools — **CONFIRMED**

**✅ DONE.** `startCombat()` now calls `_endOfTurnReset()`, and the Begin Encounter flow calls it
once more *before* `rollInitiative()`. Kept for the record; this file is the progress, not a queue.

The ⚠ below turned out to be real, and more specific than it guessed: `rollInitiative()` ends by
posting the **Spell Defense declaration card**, which caps its Spell Pool input at
`availableSpellPool` *as computed when the card is built*. Refreshing only inside `startCombat()`
would have left a mage who arrived with a depleted pool staring at a stale, too-low cap — unable to
declare dice they now had. No allocation was ever at risk of being wiped (the spend happens later,
on Commit), but the cap would have lied. Hence the extra call ahead of the roll, which also puts
round 1 in the same order as `_newRound()` and as RAW p.104.

`_endOfTurnReset()` is now dirty-checked so the overlapping call sites are free — each helper wrote
unconditionally, and each write fires the `updateActor` hook behind status icons and auto-defeated.

Covered in `tests/initiative.test.mjs`: `startCombat` refreshes before building the queue (asserted
as the exact sequence — an `indexOf(a) < indexOf(b)` form passes trivially at `-1 < 0` when the
reset is missing, which is precisely the regression), an already-clean actor is never written to
across two calls, and each field is guarded independently.

Raised in play 2026-08-05 ("the end of combat pool refresh may be a bug"). It is — but not in the
way it looks. The `endCombat()` refresh isn't redundant; it is **silently load-bearing**, because
the *first* Combat Turn has no refresh of its own.

`SR3ECombat._endOfTurnReset()` — which refreshes combat / spell / astral / hacking pools, resets
recoil and clears Full Defense — has **exactly one caller**: `_newRound()`. `startCombat()`
(`:124`) calls `super.startCombat()` and `rebuildQueue()` and nothing else.

| Moment | Pools refreshed? |
|---|---|
| Combat starts — **round 1** | ❌ **no** |
| Rounds 2, 3, 4 … (`_newRound`) | ✅ yes |
| Combat ends (`endCombat`) | ✅ yes |

So round 1 inherits whatever pool state was lying around, and the end-of-combat refresh is what
makes the *next* fight usually start clean.

### Where that shows

- **Combat ends without `endCombat()`** — tracker deleted, or the GM declines the refresh prompt —
  and the next fight opens with depleted pools.
- **Pool spent outside a running combat** (ambush dodge, a spell) is not restored until a round
  *two* happens.
- Recoil (`roundsFiredThisPhase`) and a stale Full Defense flag ride along on the same reset, so
  both leak into round 1 as well.

### RAW

*"At the start of each Combat Turn, all dice pools refresh to their original, full value"*, and the
Combat Turn Sequence (**p.104**) makes **"1. All Dice Pools Refresh"** the *first* step — before
initiative is determined. Round 1 is a Combat Turn like any other.

### Fix

Call `_endOfTurnReset()` from `startCombat()`, after `super.startCombat()` and before
`rebuildQueue()`. That makes the `endCombat()` refresh genuinely redundant — keep it as a
convenience, but it should no longer be the thing holding this together.

⚠ Check the ordering against the initiative flow: "Begin Encounter" rolls initiative through its
own dialog (`sr3e.js:1467`), so make sure the refresh lands **before** any pool is offered for a
first-round action, not after.

## 36. ✅ Detect which vision an attacker actually has — **DONE 2026-09-12** (`fix/racial-mods`, awaiting the Foundry check in [#93](#93))

**Built on [#99](#99)'s detector.** `visionOptions(v)` lists the rows a character can use
(Normal always, plus their natural and cyber vision); `bestVisionKey(v, condition)` picks the
lowest-modifier one, ties to the natural eyes. Both GM windows pre-select it and **follow the
condition until the GM changes the dropdown** — so a troll in Thermal Smoke drops to Normal
(+4 beats thermographic +6) without anyone asking.

- **Melee now has one vision dropdown PER FIGHTER.** It had one for both, which was harmless
  while nothing was pre-selected but would have put the attacker's eyes on the defender's TN.
  p.123's table sends each character to the Visibility Table. `sumMeleeModifiers` takes
  `visibilityVisionAtk` / `visibilityVisionDef`, falling back to the shared `visibilityVision`.
- **The retinal question below is surfaced, not settled:** implants pre-select as
  cybernetic, and the 👁 line says the column is the GM's call when there is no replacement
  item on the sheet.
- **Not done: the suggested `system.derived.vision`.** The two windows are the only consumers
  and both call `detectVision` directly; a derived field would be a second place to keep in
  step. Worth adding if a third consumer (Perception Tests) appears.

The original analysis:

The Visibility Table renders in the GM's TN window ([#29](#29)) as two dropdowns — condition, and
which vision the attacker is using — with **nothing pre-selected**. The second dropdown is
information the system could largely work out for itself.

### What is already derivable

**Metatype is a real stored field** (`ActorDataModels.js:82` / `:176`, `StringField`, initial
`'human'`), and core **p.40** assigns natural vision explicitly:

| Metatype | Natural vision |
|---|---|
| Human | none |
| Elf | Low-Light — *"They also have low-light vision"* |
| Ork | Low-Light — *"They too have low-light vision"* |
| Dwarf | Thermographic — *"They also have thermographic vision"* |
| Troll | Thermographic — *"They too have thermographic vision"* |

So natural vision is a lookup, not a guess.

### ⚠ Cybereyes REMOVE natural vision — the rule that makes this non-obvious

Core **p.299**, Cybereyes:

> "If a metahuman has his or her eyes cybernetically replaced, he or she **loses natural vision
> enhancements such as low light or thermographic vision**, but can have such features installed in
> the new eyes."

The eyes are gone. A naive "take the best vision available" detector gets this exactly backwards —
it would keep handing an elf with cybereyes their natural low-light, which they no longer have.

And because the slash reads **cybernetic first, natural second** (p.111), cyber vision is the
**worse** of the two. So cybereyes are a genuine mechanical *downgrade* for an elf, ork, dwarf or
troll who had natural enhancement: same feature, worse column. In Minimal Light an elf reads +2
naturally and **+4** through cybereyes with low-light installed. That is a real, checkable
consequence any detector must reproduce rather than smooth over.

### Open question — retinal modification

The same paragraph offers *"Retinal modification, rather than eye replacement"* as an alternative.
It modifies the natural eye rather than replacing it, so it presumably preserves natural vision —
but a retinal low-light enhancement is still an *electronic* enhancement, and the slash rule splits
on *"cybernetic or electronic vision"* versus *"natural vision"*. Whether a retinal mod reads as the
cyber or the natural column is genuinely unclear. **Do not resolve it silently** — surface it, or
keep the dropdown overridable so the GM decides.

### Blocked on the same gap as [#18](#18)

Vision gear exists only as item **names** — `'Cybereyes'`, `'Low-Light Vision'`,
`'Thermographic Vision'` in `populate-cyberware.js`, plus goggles as free-text gear — with **zero**
references anywhere in `scripts/`. Detecting it today means name-matching, exactly like
`guessGearModifiers` does for smartlink. Metatype half is solid; the cyberware half needs the
structured fields #18 is about, or it is another guess.

**Suggested shape:** a derived `system.derived.vision` — `{ natural, cyber: [], effective }` — so
every consumer reads one resolved answer rather than each re-deriving it. Then pre-select the GM
window's vision dropdown from it, still freely overridable.

## 37. ✅ Melee has its own modifiers table — **DONE 2026-08-13**

**✅ Both halves built.** `SR3EItem._promptGMMeleeWindow` renders `SR3E_MELEE_MODIFIERS`
through `meleeModifierGroups()`, relayed by `sr3e.melee.negotiate` so it opens on the GM
rather than on whoever swung. Governed by the same `gmApprovesTN` setting as the ranged
window — including the `player` mode that skips it for GM-vs-GM NPCs — and it returns
`adjudicated` explicitly rather than letting a truthy-but-empty payload be mistaken for a
decision, which was the [#50](#50) trap.

Melee resolves **two** target numbers where ranged resolves one, and most p.123 rows move
both at once in opposite directions, so `sumMeleeModifiers` hands back an `{atk, def}` pair
of **deltas**. The base TNs already carry reach, defaulting tiers and any called shot;
returning finished numbers would silently discard all three.

**And the reach election exists at last.** It renders in the LONGER-REACH fighter's own
corner (`sr-melee-atk-reach` / `sr-melee-def-reach`), never in the GM window — that was the
whole point, and putting it there would have repeated exactly the mistake the contested
rework removed. Electing "onto the opponent" raises both TNs by N, so the gap is unchanged
and only who faces the harder number moves.

⚠ **The two branches are NOT equivalent at the TN floor**, and that is RAW rather than a
bug: no target number may drop below 2, so a bonus that would take you under it is lost
while the same points pushed onto the opponent are not. Against a soft target the election
is a real edge — which is precisely why the book hands the choice to the player rather than
resolving it in the rules.

Covered by `tests/melee-gm-window.test.mjs` (grouping, the melee visibility halving, and the
election including the floor asymmetry) on top of the existing `melee-modifiers.test.mjs`,
and driven live by `tests/e2e/melee-two-corner.spec.mjs`, which now asserts the window opens
on the GM and **not** on the attacker.

**Still open, deliberately:**

- ✅ **Troll natural Reach 1** (p.121) — folded in 2026-09-12 on `fix/racial-mods`
  (`SR3EActor.meleeReach`, `SR3E.racialReach`). The differential is taken from each fighter's
  total, so troll-vs-troll still cancels.
- **Contested rolls still have no GM window.** They are not a melee exchange and have no
  modifier table of their own; giving them one needs a decision about what it would
  *contain*, not a copy of this.


**Asked in play 2026-08-10: "do melee fights get modifiers the GM needs to worry about?"** Yes.
Melee has a separate table (**p.123**) and the GM currently has no surface for it — the TN window
([#29](#29)) is wired to `SR3E_RANGED_MODIFIERS` and only opens on the ranged path.

| Situation | Modifier | Wired? |
|---|---|---|
| Called Shot | +4 | ✅ `_promptCalledShot` |
| Character's weapon has longer Reach\* | −1 per point | ⚠ differential applied, but the **choice** is not offered — see below |
| Character's weapon has inferior Reach\* | +1 per point | ⚠ same |
| Character is wounded | Damage Modifier (p.126) | ✅ folded in by `rollPool` |
| **Character has friends in the melee** | **−1 per friend, max −4** | ❌ |
| **Opponent has friends in the melee** | **+1 per friend, max +4** | ❌ |
| **Character has superior position** | **−1** | ❌ |
| **Opponent prone** | **−2** | ❌ |
| **Attacking multiple targets** | **+2 per target** | ❌ |
| **Visibility impaired** | Visibility Table **at HALF value**, rounded down — **except Full Darkness** | ❌ |

\* *Only one of these may be applied, to attacker or defender* — the differential is implemented, but
which side it lands on is **not a system decision to make**; see below.

### ⚠ Reach is a CHOICE the longer-reach fighter makes, and we make it for them

Raised 2026-08-11, from the question *"what happens when the defender doesn't have the reach to hit
back?"* — the answer being that they defend normally, because reach never gates participation.
**p.122 step 2** has the defender roll unconditionally: *"Roll the defender's base Combat Skill dice,
augmented by dice from his Combat Pool, against a base Target Number 4."* No weapon requirement, no
reach precondition. Reach only moves a target number. That part we have right.

What we do **not** have is the election. **p.121**:

> "Calculate the **difference** between the Reach Ratings of opponents. The character with the longer
> (higher) Reach **can choose** to apply this number as either a **negative target number modifier to
> his attack test** OR as a **positive modifier to his opponent's target number**."

The book gives the reason the two are not equivalent: *"beat the opponent's defenses"* versus *"make
himself harder to hit."* Same magnitude, different target — offence or defence. Against a
low-skill/high-pool opponent you want the +N on them; when you need the hit, you want the −N on you.

We hardcode the first branch, permanently, for both sides:

```js
atkTN: Math.max(2, 4 + Math.min(0, defReach - atkReach) + …)
defTN: Math.max(2, 4 + Math.min(0, atkReach - defReach) + …)
```

The `Math.min(0, …)` is what makes it a bonus-only-to-the-longer-side reading. It is one of the two
legal applications, so nothing is *wrong* today — the option is simply unavailable.

**Why it becomes urgent under [#24](#24).** Today both TNs are editable on the boxing card, so a GM
who wants the other branch can just type it. #24 makes the corners read-only. The workaround dies
with it, and the choice has to move into this window or it is lost outright.

**Shape:** a reach row that appears only when the differential is non-zero, naming the fighter who
holds it and offering the two applications — *−N to my TN* / *+N to theirs*. Belongs to whoever has
the longer reach, not to the GM, so on a two-corner card it renders in **that fighter's** corner.
Trolls have natural Reach 1 cumulative with weapon reach (p.121) — ✅ now computed from the total
(`SR3EActor.meleeReach`, 2026-09-12).

### ✅ The data layer is built — `SR3E_MELEE_MODIFIERS` + `sumMeleeModifiers`

Modifiers resolve to an `{atk, def}` **pair**, not a single number, because melee has **two** target
numbers and most rows land on both sides at once. Covered by `tests/melee-modifiers.test.mjs`.
Still to do: the GM window itself, and wiring it into the melee flow.

**Friends in melee is the big one, and it IS symmetric** — settled by discussion 2026-08-10 after
being challenged and re-checked against the book. The greater side gets −1 per surplus friend
(max −4); the lesser side gets +1 per surplus friend the opponent has (max +4). Equal magnitude,
opposite signs.

The brutality is **emergent, not in the numbers**: in a 3-on-1, each of the three rolls at −2 *and
gets their own attack*, while the lone fighter defends three separate times at +2. The modifier is
symmetric; the number of exchanges is not. A maxed ±4 separates the two target numbers by **8**.

⚠ **The prose and the table disagree once a cap binds, and the prose wins here.** p.122 says −1 per
friend *"more than their opponents have"* — a **differential**. The p.123 table says
*"−1/**Friend** (max −4)"* and *"+1/Friend (max +4)"* — **absolute counts**, capped separately. They
agree until someone has more than four friends: at 6-vs-5 the differential gives ∓1 while the table's
two capped rows cancel to **0**. Implemented as the differential; do not "fix" it to match the table
without deciding that deliberately.

⚠ **Visibility cannot reuse the ranged control as-is.** p.123: apply the Visibility Table *"at half
their value, rounding down, except for Full Darkness"*. So `visibilityModifier()` needs a halving
mode — `Math.floor(v / 2)` with Full Darkness passed through at full value.

**Shape:** a `SR3E_MELEE_MODIFIERS` table beside the ranged one, reusing `mvpModifierGroups`'s
`group` mechanism, surfaced from the melee flow. Sequence it **after [#24](#24)** — that task decides
whether the boxing card stays one card or splits, and a GM modifier surface has to attach to
whichever wins.

## 38. ✅ Multiple targets — **DONE 2026-08-19**, both halves

**Raised in play 2026-08-10.**

> ✅ **Checked 2026-09-15:** both halves below ARE done. The paragraph that follows was written at the
> start of 2026-08-19 and was not updated when the melee and pool work landed later that day, so it
> reads as open when it is not. The one real leftover was deriving the melee *count*: the GM window's
> "additional targets" was typed by hand. That is now prefilled from `system.targetsThisPhase` (#56.2),
> and applied by the flow when no window opens (`feature/action-economy`).
>
> ⚠ **This item was re-discovered and half-fixed on 2026-08-19 without noticing it was already
> here**, which is worth recording as a process failure rather than quietly tidying away: the
> ranged fix went in as commit `4368847` and its rationale was re-derived from scratch. The
> ranged half below is now done; **the melee half and the pool-allocation clause were never
> touched** and are the reason this item stays open. [#56](#56) was also filed that day and
> overlaps the "why it is not simply a checkbox" section — see the cross-reference there.

### ✅ Ranged — done (`4368847`, `376faa8`)

Lifted the target ordinal out of the FA-only section of the fire dialog so every mode asks for
it, behind the pure `SR3EItem.multiTargetTN(ordinal)`. Cited to **p.111**, whose rule sentence
is unrestricted — *"If a character is attacking multiple targets within a single Combat Phase,
he adds a +2 modifier per additional target"* — with full auto appearing only in the example
that follows. p.116's restatement sits under FULL-AUTO MODE because **walking the fire** is the
full-auto part, not the +2.

### ✅ Melee — done, and the second clause was a bigger bug than this item described

**The +2 already existed.** `#gmm-multi` in the melee GM window feeds `sumMeleeModifiers`,
which does `atk += 2 * extra`, and `tests/melee-modifiers.test.mjs` already asserted it. It
arrived with [#37](#37)'s melee TN window and this item was simply never updated. Reachable in
both `gmApprovesTN` modes: with the window off, the corner's own TN field is editable.

**The clause that WAS broken** is the one that reads like a note:

> "Dice from the Combat Pool must be allocated separately for each attack."

The clamp inside `spendCombatPool` is what enforces it — a second attack can only draw on
what the first left behind — and **every call site discarded the return value**, building the
dice from the REQUEST. Ask for 4 with 2 left and you spend 2 and roll 4, silently, every phase.

⚠ CLAUDE.md had already documented this exact bug in cybercombat (*"built its dice from the raw
input while clamping the spend"*), which is the best possible evidence that a prose warning does
not hold this line. So the guard came first: `tests/pool-spend.test.mjs` scans for any
`spend*Pool(` whose return is discarded, and separately checks the four helpers still RETURN the
deduction — without that second check the first rule is vacuous.

**Ten sites, six found by hand and four by the guard:** both melee corners, both astral corners,
three Matrix roll paths, plus Spell Defense commitment (which reserved dice it never paid for
and rolled them later in the turn), Dispelling, the grenade/AoE Combat Pool, and spellcasting's
Spell Pool. All now roll the grant and warn when it is short.

⚠ **Not hypothetical on this branch.** The prompt clamps to the pool as read when the dialog is
built; between that and the spend another client can spend from the same pool. Multi-client
concurrency is the whole reason [#2](#2) exists.

### The original text, for the record

The +2-per-additional-target penalty was computed in exactly one place, inside a Full Auto
branch of the fire-mode dialog:

```js
if (mode === 'FA') {
  const targetNum = parseInt(el.querySelector('#fa-target-num')?.value) || 1;
  if (targetNum > 1) additionalTNPenalty = (targetNum - 1) * 2;
}
```

**The book scopes it to the Combat Phase, not the fire mode.** p.112: *"Multiple targets — +2 per
additional target **that Combat Phase**."* So SS, SA and BF all qualify: fire single-shot at one
target and single-shot at another in the same phase, and the second shot takes +2. Today it takes
nothing, and there is no manual route either — `multiTarget` is in `SR3E_RANGED_MODIFIERS` but
without `mvp: true`, so it never renders as a GM checkbox.

**Melee has its own, also missing.** p.123: *"Character attacking multiple targets +2/target"*, and
p.122 spells out the mechanics — *"Characters may attack more than one opponent with a Complex
Action… The target number for each attack increases by +2 per additional target struck in that
Combat Phase… **Dice from the Combat Pool must be allocated separately for each attack.**"* That
last clause is a second, separate gap: nothing enforces per-attack pool allocation.

### Why it is not simply "add a checkbox"

⚠ **The ranged fix did NOT solve this** — it asks the player for the ordinal rather than deriving
it, which is [#56.2](#56). Both items describe the same missing per-phase memory; #56.2 owns the
derivation work, this one owns the rules still unapplied.

The penalty is **cumulative across a Combat Phase**, so something has to remember how many distinct
targets an actor has engaged this phase — the same shape as `roundsFiredThisPhase`, which already
exists for recoil and is already reset at every phase boundary by `_endOfTurnReset`. Reuse that
lifecycle rather than inventing a second one; a per-phase counter that resets on a different clock
than recoil will drift out of step and be very hard to spot.

⚠ Do **not** fix this by making the existing FA field non-FA. It counts targets *for one burst*;
the general rule counts targets *across the phase*. They are different quantities that happen to
share a modifier.

Sequence after [#37](#37) — both want a home in a melee/ranged GM surface, and this one needs the
per-phase counter that #37's window would display.

## 39. ✅ Full Defense — **DONE 2026-08-19**, and it was worse than half-built

**Requested 2026-08-10.** CLAUDE.md lists Full Defense under *"not yet implemented"*, but that is
not quite true — a simplified version ships and is doing the wrong thing quietly, which is worse
than nothing being there.

**What exists:** `system.fullDefense` / `system.fullDefensePool`
([ActorDataModels.js:36-37](scripts/data/ActorDataModels.js)), `SR3EActor._fullDefenseDice`,
`_announceFullDefense`, `clearFullDefense`, the `sr3e-fulldefense` status icon, and a clear at every
turn boundary via `_endOfTurnReset`. `handleDodgeDeclare` reads the reserved pool and uses it as a
**pre-committed dodge allocation**.

**What RAW says (p.123)** — it is not a reserved dodge pool at all:

> "Attacked characters may choose to only defend themselves. Characters who choose this option **do
> not do any damage to their opponent**, even if they achieve more successes…
>
> A character on Full Defense still makes a Combat Skill Test, but they **may not add any Combat
> Pool dice** to the test. Compare the successes… If the defender has achieved more successes, the
> attack has been blocked. Otherwise, note the attacker's net successes.
>
> The defender may **at this point make a Dodge Test**… **Only Combat Pool dice may be used for this
> test.** The target number is 4, and any applicable modifiers from the Melee [Modifiers Table]…"

So the shape is:

1. **Skill test, no pool** — the defender rolls their Combat Skill alone.
2. Defender wins → **blocked**, exchange over.
3. Otherwise → **a second, separate Dodge Test**, TN 4, **pool dice only**, plus melee modifiers.
4. **The defender deals no damage regardless** — even winning the skill test.

Three gaps against what ships: the pool-free skill stage does not exist, the second-stage dodge is
conflated with the first, and **nothing enforces "does no damage"** — a Full Defense defender who
wins the melee exchange currently damages the attacker, which RAW forbids outright.

⚠ Check whether Full Defense applies to **ranged** too before wiring. p.123 is written in a melee
context, but it is cross-referenced from the ranged side (p.109) and from movement (*"the defending
character is assumed to be in Full Defense"*). The current code only reaches it via the dodge path.

### What was built

`SR3EActor.fullDefenseOutcome({ attackHits, skillHits, dodgeHits })` is the whole rule, pure,
returning `{ blocked, net, cleanMiss, remaining, dealsDamage }` — `dealsDamage` is a constant
`false`, because the book says so twice and a field that can only be false is clearer than a
comment nobody reads.

- **Stage 1 is pool-free.** `handleMeleeRoll` zeroes the defender's Combat Pool allocation and
  says why. It **zeroes rather than rejects**: the pool is not forbidden, it is reserved for
  stage 2, where *"only Combat Pool dice may be used"*.
- **Stage 2 is a new card.** `.sr-fd-dodge-btn` → `handleFullDefenseDodge`, gated with
  `_isDecider` (it rolls, so exactly one user owns it), Combat Pool only, TN from the
  defender's own melee TN so the Melee Modifiers Table applies as p.124 requires.
- **The defender deals no damage**, including on an outright win.

⚠ **THE SECOND-STAGE DODGE SUBTRACTS FROM STAGING. The ordinary one does not.** p.124:
*"subtract the Dodge successes from the attacker's and apply any remaining successes to staging
up the Damage Level."* p.113: the successes *"are added to the Damage Resistance Successes"* and
staging still comes from the attacker's raw total. Same word, two arithmetics. `dodgeOutcome`
and `fullDefenseOutcome` are separate functions for exactly this reason, and
`tests/full-defense.test.mjs` asserts both answers on the SAME numbers so that unifying them
means deleting a test that explains why they differ.

⚠ **Both comparisons are strict and point in OPPOSITE directions.** The block needs the
defender to have *more*; the clean miss needs the dodge to *exceed* the net. A tie on the skill
test is therefore not a block — net 0, base damage, and the dodge is still offered. Both have
mutants.

### Found in the same passage: the melee TIE was resolved backwards

p.122 step 3: *"The character who rolls the most successes has hit his or her opponent.
**A tie goes in favor of the attacker.**"*

`_postMeleeResult` announced "🤝 Tie! — no damage dealt" and returned. RAW is an attacker
hit with net 0: base Damage Level, defender resists. Now `SR3EActor.meleeOutcome`, and the
staging gate moved from `net > 0` to unconditional — gating on `> 0` would have posted no soak
button and deleted the attack a second way.

⚠ This is the same strictness trap as the ranged Dodge Test tie already pinned in
`dodge-resolution.test.mjs`, pointing the other way. Two tie rules, both wrong, in opposite
directions, neither found by play.

### Ranged Full Defense is a system extension, not RAW

Full Defense is a **melee** construct: p.108 Interception forces the passer into it, p.121
whips reference it, p.123 defines it in melee terms. Nothing in the ranged rules mentions it —
the p.113 Dodge Test already spends Combat Pool freely without it.

The pre-existing behaviour on the ranged path (a reserved pool auto-declared as dodge dice) is
therefore **kept and documented as an extension**, not RAW. Removing it would take away
something tables are using, and it is harmless — it only pre-fills a declaration the defender
would otherwise type. Worth a deliberate decision if it ever conflicts.

## 40. ✅ Charging Attack — **DONE 2026-08-21**, and the book gate is set

**Requested 2026-08-10.** Not in the core rulebook. **Cannon Companion p.86**:

> "A running start can increase the effectiveness of an attack. If a character moved **2 or more
> meters** to attack his target, he gains a **+1 bonus to the Power** of the attack. While the
> character need not have moved 2+ meters in the Initiative Pass in which he is attacking, the
> character must have been **continuously moving (without interruption)** in any previous passes as
> well as in the pass in which the charging attack is made.
>
> If a character **fails** a charging attack (the defender wins or dodges), the character must make
> a **Quickness (5) Test or fall prone**. If the character must already make a Knockdown Test
> because the defender inflicted damage, modify that target number by **+2 instead**.
>
> **Only attacking characters may use this option.**"

### ⚠ This is the first RULE that should respect the source-book filter

`SR3ESourceBooks` currently gates **compendium content only** — packs in the sidebar and item
pickers. No *rule* is conditioned on a book being enabled. Charging is `cc` content, so a table not
playing Cannon Companion should not be offered it.

### ✅ The precedent, decided

**Optional rules ride the existing per-book toggle.** `SR3ESourceBooks.optionalRuleAllowed(code)`
is the entry point, and it is a thin named wrapper over `isAllowed` — which turned out to be
general already, so the "new capability" this item feared cost almost nothing. `skillOffered`
(martial arts, 2026-08-20) was the first rule-adjacent use; this is the first mechanical one.

**Why not a separate settings list.** A table that has not enabled Cannon Companion has already
said it is not playing with Cannon Companion. Asking again in a second list is the same question
twice, and the two answers can disagree. The cost is granularity — you cannot take Charging
without the rest of CC — and that is the right trade while the number of optional rules is
small. **If it stops being small, `optionalRuleAllowed` is the single function to change.**

### Notes for implementation

- **+1 Power, not a TN change** — it is a damage modifier, unlike almost everything else on the
  melee surface.
- **Movement continuity spans passes**, so it cannot be derived from a single action; it needs
  either token-movement tracking or an honest declaration. Given the minimal-guardrails ethos, a
  checkbox the attacker ticks is probably right.
- The failure branch wants **Knockdown** — implemented since [#41](#41), so the `+2 instead`
  clause now has something real to modify.

### What was built

`SR3EActor.chargingFailure({ attackFailed, knockdownRequired })` and `chargingPowerBonus()`,
both pure. The declaration is a checkbox in the attacker's called-shot dialog, rendered only
when `cc` is in play.

⚠ **"INSTEAD" IS EXCLUSIVE, and it is why this is a function rather than two inline
conditions.** A charger who ate a counter-attack does **not** roll Quickness as well — their
existing Knockdown Test simply gets harder. Running both punishes one failure twice, and is
exactly what an "apply all consequences" implementation would do. Mutant:
`charging-failure-does-both-tests`.

⚠ **+1 POWER, not a target number.** Nearly every other melee option moves a TN. Power doubles
as the Damage Resistance TN, so the +1 makes the wound both likelier and worse. Mutant:
`charging-bonus-is-a-target-number`.

⚠ **The +2 lands on the CHARGER's Knockdown Test** — the one they make because the *defender*
hurt *them* — carried through the soak payload as `knockdownTNMod`.

**Movement continuity is declared, not measured**, as this item predicted. The book wants 2+
metres of *continuous* movement across passes, which no single action can evidence; the dialog
says so rather than pretending to know.

## 41. ✅ Knockdown — **DONE 2026-08-20**

**Requested 2026-08-10** while scoping charging. Core **p.124**. Not implemented anywhere; the only
mentions in the codebase are the `prone` status effect and [#37](#37)'s melee modifier, neither of
which is produced by anything.

> "Characters struck in ranged or melee combat may be knocked back or possibly down by the blow.
> When struck, the character must make a **Body Test**. Against ranged attacks, the target is equal
> to **one-half the Power** of the attack, rounding down. Against melee attacks, the target number is
> the **opponent's Strength**…
>
> If the character rolls **no successes, he falls down (prone)**. If he rolls successes, but does not
> generate enough for his wound level, the character **remains standing but takes a step or two away
> from the direction of the attack** (approximately one meter). … If for some reason he cannot step
> backward (for example, he is up against a wall), he fights at a **+2 modifier to his target
> numbers** until he is able to move away. Characters who take a **Deadly wound are always knocked
> down**."

**Knockdown Table (p.124)** — minimum successes to stay standing:

| Wound Level | Successes needed |
|---|---|
| Light | 2 |
| Moderate | 3 |
| Serious | 4 |
| Deadly | **always knocked down** |

✅ **Checked 2026-08-20 — the table is fine and that warning is retired.** p.124 extracts cleanly,
and the prose confirms it independently: *"a character who has taken a **Moderate** wound must roll
at least **3** successes."* The transcription above was correct.

⚠ **Gel rounds are an explicit exception**: *"against weapons firing gel rounds the target number for
the Body Test to resist knockdown is against the **full** Power of the attack"* (p.116) — not half.
The system already models gel's armour exception via `armorEffect: 'gel'`, so this belongs beside it.

### The two open questions, answered

**Which wound level — the ambiguity is real, and the answer is "this attack, editable".**
p.124 pulls both ways in adjacent sentences: *"how severely damaged the character is"* and
*"does not generate enough for **his wound level**"* read as the character's cumulative
condition, while *"has taken a Moderate wound"* and *"Characters who **take** a Deadly wound"*
read as this blow. They agree only for an unhurt target.

The per-attack reading wins here for a **system-specific** reason rather than a textual one:
this system never applies damage automatically, so when the knockdown card is built the new
wound is not on the sheet yet, and a cumulative figure would ignore the very hit that caused
the test. The threshold is therefore **editable**, and the dialog shows the target's current
wound level and what a cumulative reading would require — so a table reading it the other way
changes one number rather than fighting the system. *(Decision: the maintainer, 2026-08-20.)*

**Who rolls it, and when — the target, on the soak result card.** `.sr-knockdown-btn` sits
beside Assign Damage and is gated with `_isDecider`, because it rolls. Everything it needs was
already in the soak payload: `stagedPower`, `isMelee`, `ammoType`, `attackerActorId`. No button
is offered when the damage is completely soaked — no wound, no wound level, no test.

### What was built

- `SR3EActor.knockdownOutcome({ level, successes })` — pure. Returns `automatic` /
  `knockedDown` / `staggered` / `standing` and the `needed` threshold.
- `SR3EActor.knockdownTN({ power, strength, isMelee, ammoType })` — pure.
- A result card carrying a **🔻 Mark prone** button (`prone` is a core Foundry status, so no
  custom effect was needed), gated with `_mine` rather than `_isDecider`: it only toggles a
  status, and a GM doing it for a player is the ordinary case.

⚠ **Deadly SKIPS the test; it is not a hard test.** The table prints NA, not 5. The distinction
is invisible today and stops being invisible the moment anything grants a bonus to the Body
Test. Mutant: `deadly-knockdown-is-just-a-hard-test`.

⚠ **ZERO successes is specifically the prone case**, not "fewer than needed" — so staggering
requires `successes > 0`. Folding the two together means nobody ever hits the floor. Mutant:
`knockdown-zero-successes-only-staggers`.

⚠ **Ranged halves the attack's POWER, not the soak TN.** The soak rolls against Power minus
armour; knockdown ignores armour completely.

⚠ **Melee uses the opponent's STRENGTH ATTRIBUTE**, not the weapon's damage code — easy to
conflate, since melee damage is usually written as (STR)M.

⚠ **Gel rounds resist against the FULL Power** (p.116), so the round that is easiest to soak
is the hardest to stay upright against — which is the point of it. Mutant:
`knockdown-gel-rounds-halve-like-everything-else`.

**Not modelled:** the *"+2 modifier to his target numbers until he is able to move away"* clause
for a staggered character with a wall behind them. Whether they can step back is a positional
judgement the system cannot make, so the result card states the rule and the GM applies it —
now easy, via [#58](#58)'s situational modifier.

### What depended on it — both now unblocked

- [#40](#40) Charging's failure branch — *"Quickness (5) Test or fall prone"*, or *"+2 instead"*
  to an existing Knockdown Test. That clause now has something to modify.
- [#37](#37)'s `prone` melee modifier (−2 to the opponent) can now become true: the knockdown
  result card sets the core `prone` status.

## 42. ✅ Chat cards carry no shared state — **PRIMITIVE BUILT 2026-08-12**

`sr3e.card.mark` (SR3EQuery) writes an `acted` flag on the **message**, GM-side. Flags are
document data, so Foundry syncs them and re-renders the card on every client — which is the
whole point: the GM no longer has to infer "has anyone answered?" from whether a downstream
card appeared.

**Client side** (`sr3e.js`): `_markActed(messageId, role, label)` routes the write,
`_actedOn(message)` reads the ledger, and `_renderActedStrip(message, html, roles)` draws a
`✓ Snot · waiting for target` strip **and disables any button whose role is already claimed on
every client** — without that second half the strip would say one thing while the buttons
allowed another.

**Wired to** the dodge-declare and soak-roll cards, the two places a human is actually being
waited on. The dodge mark is written **before** the dialog opens, because the interval that
needed exposing is exactly the one where somebody is deciding how much pool to burn.

⚠ **`_usedButtons` is NOT replaced and must not be.** It stops one browser double-firing when
the pop-up and the chat log render the same card, which synced state cannot do — the two
renders share a client. The mechanisms are complementary; deleting either reintroduces a
distinct bug.

⚠ **The ledger is append-only.** A second claim on a role returns the first untouched. This is
load-bearing for [#24](#24)'s "last one to submit triggers the roll": that flow is only
well-defined if who-was-first is immutable. Pinned in `tests/card-acted.test.mjs`, along with
role independence (marking the defender must not disturb the attacker), the non-GM refusal, and
errors for unknown message / missing role.

**Not done — deliberately.** Not retrofitted onto the other ~30 button classes: each mark costs
a document write, and most cards have nobody to wait for. [#24](#24) is the consumer that will
extend the role list to two corners; [#48](#48) should reuse this same
state-on-a-synced-document approach rather than inventing a second one.

### The original report

**Found in play 2026-08-10:** *"cards in the chat log don't look like anyone has done it to the GM."*

Correct, and by construction. Both mechanisms that mark a button as used are **per client**:

```js
const _usedButtons = new Set();   // sr3e.js:1962 — module-scoped, "clears on page reload"
btn.disabled    = true;           // DOM mutation, on the clicking client only
btn.textContent = '⏳ Rolling…';
```

A player clicks; the button greys out **on their screen**. Every other client — including the GM's —
still shows the card untouched, with live buttons. The card carries **zero shared state**.

That is deliberate for the double-click guard, which only ever needs to stop *one* client
double-firing (see the one-shot guard section in CLAUDE.md). It was never meant to communicate.
The consequence is that the GM only learns something happened when a *downstream* card posts — the
dodge roll, the soak — and until then cannot distinguish "still thinking" from "already answered".

### ⚠ This blocks [#24](#24)'s decided flow

The agreed melee flow is *"both players enter their choices, the last one to hit submit triggers the
roll."* There is no "last one" without knowing who is already in, so #24 **cannot be built on the
current card**. Same missing primitive, and #24 forces it.

### Fix shape

Submission/acted state in **message flags**, written by the GM via a query — flags are document
data, so Foundry syncs them and re-renders the card on every client. A `✓ Attacker ready · waiting
for defender` strip then shows for the whole table.

- **Does not replace `_usedButtons`.** That still guards the pop-up/chat-log double-render locally,
  which flags cannot do — the two renders share a client.
- **Costs a document write per click.** Fine at melee's cadence; do **not** retrofit it onto every
  button in the system.
- Worth generalising past melee — a "who has acted" strip is equally useful on soak and resist
  cards, which is why this is its own task rather than a sub-part of #24.

## 43. ✅ Resist cards spend pool dice for free — **DONE 2026-08-13**

**Fixed 2026-08-12 for the damage soak card** (`_postSoakCard` / `handleSoakRollClick`):

- **Two fields, not one.** `sr-soak-body` (free) and `sr-soak-cp` (charged), because a single
  merged number made it impossible to tell which dice needed paying for.
- **The pool is shown**, capped at what is available, and when it is empty the card says so in
  amber rather than silently offering nothing. That is the p.113 trade becoming visible: a
  defender who burned pool on a failed dodge arrives at the soak with less.
- **Charged through `spendCombatPool`**, so a player without UPDATE on their own actor still lands
  the write on the GM.
- **Charged AFTER the roll is certain.** The physical-dice path is cancellable, and spending first
  would bill an actor for a roll that never happened. A shortfall (concurrent spend between the
  local clamp and the write) warns rather than silently rolling dice the actor does not have.
- The result label now reads `(4 Body + 2 Combat Pool)` so the split is legible afterwards.
- `.sr-soak-roll-btn` was already `_isDecider`-gated, which matters more now that it writes.

### ✅ Cybercombat's defender — fixed 2026-08-13

Found while covering the card in [#24](#24), and it was the worst case of this fault in the
system: the defender's Hacking Pool was **never charged at all**, so a defending decker drew
free pool dice every exchange indefinitely. Both sides now go through `spendHackingPool`,
which routes via the GM, queues per actor, and **returns what was actually deducted** — and
that is what gets rolled, so over-allocation can no longer buy dice either.

⚠ `spendHackingPool` itself clamped against `availableHackingPool`, which is `null` for an
Orthodox decker — so every Orthodox spend silently clamped to 0. It now falls back across
both derivations. A spend returning 0 looks exactly like choosing to spend nothing, which is
why this survived so long.

### ✅ The siblings — audited 2026-08-13, and the audit changed the answer

This task told the next person to *"audit the rule before copying the fix into each"*. Doing
that found the task's own premise was wrong, and that three of the five listed fields were
never bugs.

**🔴 The premise was wrong: SR3 DOES allow Spell Pool against Drain.** p.43, in consecutive
sentences:

> "Dice from the Spell Pool can be used to augment Spell Success Tests and **Drain
> Resistance Tests** in spellcasting (p. 183), Dispelling (p. 184), and for Spell Defense
> (p. 183). Dice from the Spell Pool **cannot** be used to augment **Conjuring** or any
> other magic-related tests."

and, a few lines later:

> "There is **no limit** to the number of dice a character may draw from the Spell Pool for
> the Drain Resistance Test."

That last line lifts the usual per-test pool cap; it does **not** mean a caster can spend
dice they do not have. So `sr-drain-spell-pool` is legitimate and stays.

**What was actually broken: over-allocation.** `handleDrainRollClick` built the dice from the
raw input while clamping only the spend, so typing 99 rolled 99 and paid whatever was left.
The input's `max` is a browser hint enforced for spinner clicks, not a gate. Now the roll is
built from what `spendSpellPool` **returned**, and a shortfall warns rather than silently
rolling dice nobody paid for — the same defect, and the same fix, as the cybercombat
defender's Hacking Pool.

**Conjuring drain is now correct by RULE, not by accident.** The conjuring payload happens
not to set `spellPoolForDrain`, so the field was already absent — but adding that field later
would have quietly granted dice the book forbids. `_postDrainCard` now refuses it outright
when `resistAttr === 'charisma'`.

**The other three were never pool bugs.** `sr-astral-soak-pool` (Willpower / Astral Body),
`sr-matrix-resist-pool` (the entity's own rating) and `sr-matrix-decker-resist-pool` (deck
MPCP) are **attribute** fields. Attributes cost nothing, and every stat in this system is
editable by design — that is the ethos, not an oversight. `sr-drain-pool` is Willpower, same
thing. Listing them here conflated "a number you can edit" with "a limited resource you must
pay for"; only the second is this task.

Verified live in `tests/e2e/spellcasting.spec.mjs`, which now rolls the drain asking for 99
dice and asserts the caster is charged exactly what remained and ends on an empty pool.

### 📌 Noticed while auditing — NOT fixed

**Astral damage resistance offers no Astral Pool.** Combat Pool augments the physical Damage
Resistance Test (p.113's worked example turns on Snot having none left), and the Astral
Combat Pool is described as "similar to the Combat Pool" for astral combat. By analogy the
astral soak card should offer it and charge it. That is a **missing option**, not dice being
given away, so it is out of scope here — but it is the one place a pool arguably *should*
appear and does not.

### The original report

**Found in play 2026-08-10.** The soak card offers one field and never charges for it:

```html
Resist Pool (Body ${body} + bonuses):
<input type="number" class="sr-soak-pool" value="${body}" min="1" max="30"/>
```

`handleSoakRollClick` reads `.sr-soak-pool` and rolls it. **`spendCombatPool` is never called** on
that path. So a player can type any number up to 30 and roll it, every time, at no cost — Combat
Pool on a soak is currently unlimited.

**The pool is legitimately usable here**, which is why the field exists — core **p.44**:

> "Combat Pool dice can affect a Ranged Combat or Melee Combat result. Whenever a character takes
> damage from a ranged or melee attack, he or she can allocate dice to either dodge the attack or
> **'soak up' the damage**."

The rule is right; the accounting is missing.

### Three parts to this

1. **A separate Combat Pool box.** Today Body and pool are one number, so nothing can tell which
   dice are free and which must be charged. Body dice are not spent; pool dice are.
2. **Show what is available** — the card gives no indication the actor even *has* a pool, let alone
   how much is left after a dodge.
3. **Actually spend it**, routed through the GM like every other write
   (`spendCombatPool` → `sr3e.pool.spend`).

⚠ **The dodge interaction is the point of the rule, and it is currently invisible.** Pool spent
dodging is gone from the soak — p.113's worked example turns on exactly this: Snot burns all five
dice dodging, fails, and then has *"no dice remaining in his Combat Pool with which to increase his
odds of survival."* [#26](#26) already carries dodge successes into the soak; the card must also show
the **reduced** pool, or the trade the rule exists to create is invisible at the table.

⚠ Cap the input at what is actually available once it is charged, or the first over-allocation will
silently roll dice the actor does not have.

**Check the sibling cards in the same pass** — `sr-astral-soak-pool`, `sr-drain-pool`,
`sr-matrix-resist-pool` and `sr-matrix-decker-resist-pool` share this shape and were written the same
way. `sr-drain-spell-pool` likewise for Spell Pool.

## 44. ✅ Melee reach/range — **NOT A BUG, it warns rather than blocks**

**Reported then resolved in the same session, 2026-08-10.**

Re-tested deliberately at **6 m with a reach-3 pole arm**: the system posts
*"PlayerN is 6m away — out of reach for a melee attack"* **and the attack proceeds anyway.** The
first report — a pole arm *"not able to reach"* at distance 2 — was the warning being read as a
rejection. Working as designed:

> "**Adjacency:** if both are tokens and the target isn't in an adjacent square
> (`SR3EItem._tokensAdjacent` via `canvas.grid.getOffset`), `rollMelee` **warns but proceeds**
> (minimal-guardrails). Reach affects TN only, not range." — CLAUDE.md

Both halves check out: the guardrail is advisory, and **reach does not extend melee range** — it is
a target-number differential. SR3 melee assumes engaged combatants, so a reach-3 weapon does not let
you strike from 6 m; it makes you harder to reach *while* engaged.

**Left open as a design question, not a defect:** whether the warning should say something better
than "out of reach" — the phrasing implies a block that does not happen, which is what caused the
misread. Something like *"6m away — not adjacent; attacking anyway"* would describe what the system
actually does.

**Why it looks wrong rather than merely surprising** — two documented behaviours it appears to
contradict, both worth re-checking before assuming a fix:

1. *"Reach affects TN only, not range"* (CLAUDE.md, melee flow). Reach is a target-number
   differential; it is not supposed to extend how far you can strike. So a reach-2 weapon failing
   at distance 2 may be the **adjacency** check firing, not reach.
2. *"`rollMelee` **warns but proceeds**"* — the adjacency check (`SR3EItem._tokensAdjacent`, via
   `canvas.grid.getOffset`) is explicitly minimal-guardrails: it should surface a warning and let
   the attack happen anyway. *"Was not able to reach"* suggests something **blocked**, which would
   be a departure from that.

**To establish when picking this up:** whether the attack was blocked or merely warned; what
`canvas.grid.measurePath` actually returns for that token pair; whether grid units are metres and
what one square is meant to represent; and whether reach should modify the adjacency threshold at
all (SR3 melee assumes engaged combatants — a pole arm's reach is a TN edge, not a second square).

## 45. ✅ Defender is asked to default despite having the skill AND the weapon — **FIXED 2026-08-12**

The prompt itself was **correct** — the weapon was not equipped ([#46](#46), now fixed), so the
lookup had fallen through to Bare Hands, which genuinely has no Unarmed Combat. Both remaining
items are resolved:

**The hardcoded message — fixed.** `_applyMeleeDefault` said *"has no Unarmed Combat / Martial Arts
skill"* whatever was being wielded. It now names **the weapon and the skill that weapon actually
needs**:

> *Bare Hands needs Unarmed Combat / Martial Arts, which Dave does not have — choose how to default:*

⚠ **This is the message that would have diagnosed #46 on sight.** A player holding a pole arm reads
"Bare Hands needs…" and instantly knows the weapon is not equipped; the old wording instead implied
the *skill lookup* was broken, and sent two days of investigation in the wrong direction.

**The wording cannot drift from the rule.** `_buildMeleePoolInfo` — the function that actually
performs the lookup — now returns `requiredSkill` and `unarmedContext`, and the message reads those
rather than re-deriving them. This matters for `CYB`: it maps to *Cyber Implant Combat* but the
lookup **also accepts any `MA:` skill**, so a message keyed on the skill name alone would omit the
martial arts that would have satisfied it. Verified: a character with only *MA: Karate* wielding
spurs gets **no prompt at all**, and when the prompt does fire for spurs it names Martial Arts as
accepted.

**Ordering — was never wrong.** The adjacency check runs at `rollMeleeAttack`'s line 182, *before*
the defaulting at 198. It warns rather than blocking, which [#44](#44) settled as intended, so a
prompt appearing on an out-of-range attack is the documented behaviour and not a sequencing fault.

### The original report

- **The hardcoded message.** `_applyMeleeDefault` passes a fixed *"has no Unarmed Combat / Martial
  Arts skill"* string regardless of the weapon's actual skill. It happened to be accurate this time,
  which is exactly why it is dangerous — it will name the wrong skill for an armed defaulter and
  make every case look like an unarmed one, masking faults like #46.
- **Ordering.** The prompt fired **even with the attacker out of melee range**, so defaulting is
  resolved before or independently of the adjacency check. Related to [#44](#44).

**Originally observed:**
- Defender has **Pole Arms 6** and a pole arm **in inventory** (believed equipped; it was not)
- On an incoming melee attack, the **SR3 Default Table opens for them**, saying they have
  *"no Unarmed Combat / Martial Arts skill"*
- It appears **even when the attacker is out of melee range**

**Three separate things may be wrong here — establish which before fixing any:**

1. **Wrong skill sought.** The defender's equipped weapon is category `POL`, which maps to
   *Pole Arms/Staff* in `WEAPON_SKILL_MAP` — not Unarmed Combat. Either the weapon is not being
   found and the fallback to bare hands (`UNA`) is selecting the unarmed skill, or the lookup is
   ignoring the weapon.
2. **The message is hardcoded regardless.** `_applyMeleeDefault` in `rollMeleeAttack` passes a
   fixed *"has no Unarmed Combat / Martial Arts skill"* string, so even a correct defaulting prompt
   for a pole-arm user would name the wrong skill. That much is cosmetic, but it **masks** cause 1
   by making every case look like an unarmed case.
3. **Ordering.** The prompt fires even when the attacker is out of range, so defaulting is being
   resolved before or independently of the adjacency check — see [#44](#44), which reports the
   range check behaving unexpectedly in the same session.

⚠ **Likely shares a root with the unresolved equip-melee question** (the fist icon reportedly not
showing on the Weapons tab). If `system.equippedMelee` is never set, `_getEquippedMelee` falls
through to cyberware and then to bare hands — which would produce exactly this symptom, an unarmed
skill lookup for a character holding a pole arm. **Check that first**; it may collapse this,
[#44](#44) and the icon report into one cause.

## 46. ✅ No usable way to equip a melee weapon — **FIXED 2026-08-12**

The reported symptom was never reproducible and the code trace below found no path that
renders a melee row without the control. So the fix targets the two things that were
genuinely wrong, rather than a rendering bug that does not exist:

**1. The control did not read as a control.** Unequipped, it was one more grey glyph in a row
of four to six (home, dice, fist, edit, trash, plus Focus?/Active? on an Awakened sheet), with
nothing marking the single control that decides how the character fights. It is now a
**labelled `btn-xs` button** — `Equip` / `✦ Equipped` — matching the Focus?/Active? buttons
already in that same row. The equipped state is stated in words instead of a colour shift that
means nothing until you have seen both states side by side.

**2. The bare-hands fall-through was silent.** `_getEquippedMelee` goes equipped item → first
CYB/UNA item → synthesised Bare Hands without a word, so a character carrying a pole arm who
never pressed Equip defended bare-handed at reach 0 — and the only place that surfaced was
mid-combat, as a defaulting prompt nobody expected. The Melee section now states **"Defends
with: X (Reach N)"**, and turns **amber with a prompt to press Equip** when armed melee weapons
are owned but none is equipped.

⚠ The amber warning is deliberately keyed on *owning armed melee while equipping nothing*, not
on defending bare-handed. A character with no melee weapons at all fighting bare-handed is
simply correct and must not be nagged about it. Branch logic verified across all four cases:
equipped, owned-but-unequipped (warns), nothing owned (quiet), and cyber-implant fallback
(quiet — spurs are a real answer).

**Not addressed, and still true:** nothing tells you when an item is the wrong *type*. A pole
arm saved as `gear` never enters `melees`, so it shows no row at all and the new line simply
reports Bare Hands without complaint. Detecting that would mean guessing which non-melee items
"look like" weapons, which is speculative enough to want its own decision.

### The original report and code trace

**Found in play 2026-08-10.** Logged from the table; **not investigated** — record only.

The equip control (a `fa-hand-rock` fist icon, `data-action="equipMelee"`, on each melee row of the
Weapons tab) **was reported as not showing**, and the weapon was consequently **never equipped**.

**This is the root of [#45](#45)**, and possibly [#44](#44). With `system.equippedMelee` unset,
`SR3EItem._getEquippedMelee` falls through — equipped item → first cyber/unarmed item → synthesised
**Bare Hands** `(STR)M Stun`, reach 0, category `UNA`. A pole-arm carrier therefore fights bare-handed
with an Unarmed Combat skill lookup, and every downstream symptom follows from that.

**Not yet established:** whether the icon is genuinely absent, or present but unnoticed — unequipped
it carries no colour, so it sits among the edit/delete icons looking identical to them. The handler
and action registration both exist (`SR3EActorSheet.js:39`, `:2974`, `:2582`), and `_meleeControls`
is called from all three melee sections, so nothing obvious explains an absence.

**Settles it in one line, in-world:**

```javascript
game.actors.getName("NAME").items
  .filter(i => i.type === "melee")
  .forEach(i => console.log(i.name, "| category:", i.system.category || "(blank)"));
```

Empty output → the weapon is not item type `melee` and never reaches a melee section, so the missing
icon is a symptom rather than the fault. Output present → the icon is rendering and this is a
visibility/discoverability problem.

⚠ **Worth fixing regardless of cause, because the failure is silent.** Falling back to bare hands
without a word is defensible for a character who genuinely has none; doing it to someone carrying a
pole arm is not. And [#24](#24) makes the corners read-only, at which point a wrong default weapon
becomes uncorrectable mid-exchange.

### Code traced 2026-08-11 — there is NO path that renders a melee row without the icon

`melees` is `type === 'melee' && !_stored(i)` (`SR3EActorSheet.js:945`), split three ways —
`armedMelee` (`EDG`/`CLB`/**`POL`**/`WHP`), `unarmedCyber` (`CYB`/`UNA`), and `uncategorisedMelee`,
which has its own amber "set category in item sheet" header. **All three call `_meleeControls`**, and
the fist at `:2582` is unconditional inside it. Pole arms are in `ARMED_CATS`, so they are not a
special case.

The glyph resolves too: Foundry ships **Font Awesome Pro 7.2.0**, which defines
`.fa-hand-rock{--fa:"\f255"}` as an alias for `hand-back-fist`. A stale FA5 icon name was the obvious
suspect and it is not the cause.

So the row itself was absent, or the icon was present and unrecognised. Three candidates, in order:

1. **The item is not type `melee`** — never enters `melees` at all.
2. **The item is in storage** — `_stored(i)` removes it from the Weapons tab entirely.
3. **It rendered and was not spotted.** The *unequipped* fist carries no colour, sitting among four
   to six similar grey icons (home, dice, fist, edit, trash — plus Focus?/Active? on an Awakened
   sheet). Nothing distinguishes the one control that changes how the character fights.

⚠ **Still unconfirmed** — the reporting world was a production system, and the test case no longer
exists to re-check. Do not close this from the code trace alone; that is exactly the reasoning that
produced [#45](#45)'s wrong first diagnosis. But do not assume a rendering bug either.

**The generalisable fault, whichever way it lands:** *nothing tells you when an item is the wrong
type.* A pole arm saved as `gear` is silently not a weapon — it appears on a tab, looks owned, and
never reaches any combat path.

## 47. ✅ Ready Weapon is unmodelled — you can attack with a weapon you never drew — **DONE, live-checked in `d5889648`**

**Audit 2026-12-02:** Built (5486cf1a, `ready-weapon.mjs`, `tests/ready-weapon.test.mjs`). Live check left: TESTING §40; two-gun quick draw waits on #49.
**Live 2026-12-03, e2e-ledger** (`tests/e2e/action-ledger.spec.mjs`): every §40 box of its own passes — ✋ on the sheet, the not-ready dialog,
Quick Draw at TN 4/6 with a forced success's 🎯 Fire (no second charge) and a forced failure, no Quick Draw for a rifle
or a sword, fists never ask, and nothing arriving in hand (TODO 135/136). Remainders → [#342](#342).

> **Built 2026-09-15 on `feature/action-economy`** (0.6; not merged). `ready` on every weapon (initial
> true, so nothing already on a sheet stops fighting); a ✋ toggle on each weapon row (readying charges
> Ready Weapon, putting away is free); firing or swinging an unready weapon offers **Ready**, **Quick
> Draw** (Concealability 4+ firearms: Reaction (4), +2 unholstered, one success draws and fires in one
> Simple Action, a card's 🎯 Fire) or **Attack anyway** — never refuses. Rules: `scripts/data/ready-weapon.mjs`.
> **Still open here:** quick-drawing two guns at once (+2 each) waits on #49's hands; readying a batch
> of throwing weapons is shown in the tooltip (½ Quickness) but the stack is one item. LIVE-CHECKS.md §40.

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
wave things through — see the minimal-guardrails ethos in CLAUDE.md, and [#44](#44), where the same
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

### Sequencing — blocked by [#46](#46), and not merely inconvenienced by it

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

## 48. ✅ The GM hand-charges every action — most of them are knowable — **DONE, live-checked in `d5889648`**

**Audit 2026-12-02:** Built (c03025c5, c5a87e9e, `ledger.mjs`). Live check left: TESTING §40. Open: Take Aim across phases, dual-wield billing (#49).
**Live 2026-12-03, e2e-ledger** (`tests/e2e/action-ledger.spec.mjs`): every §40 ledger box passes — FA / skill / melee / spell Complex, dodge, soak
and spell resistance charge nobody, reloads (clip swap, loose rounds, an arrow) and ↺ after a clip swap. Found:
[#340](#340) (a reload with ammunition tracking off charges nothing). Take Aim across phases → [#341](#341); dual-wield
billing stays on [#49](#49).

> **Built 2026-09-15 on `feature/action-economy`** (0.6; not merged). See CLAUDE.md → *Action Tracker /
> the action ledger*: combatant-flag ledger, self-charging flows, pips for everyone, and the GM's
> ↺ undo that also puts back what the action spent (ammo, pool dice, recoil) and deletes its cards
> (the maintainer, 2026-09-15). **Still open here:** Take Aim as cross-phase state (below); dual
> wield billing one Simple for two guns waits on #49. Live check: LIVE-CHECKS.md §40.

**Asked 2026-08-11:** *"right now the GM decides if a player does a simple or complex action. Some of
these should auto apply. Is that possible?"* **Yes**, and for most combat actions the answer is not
even ambiguous — SR3 states the cost per action, and the system already knows which action was taken
because it is the thing that opened the dialog.

### What exists (`sr3e.js:1596-1645`, `_actionTracker` at `:1966`)

Three buttons on the active combatant's card: **Complex** (advances the turn), **Simple** (toggles,
marking one of the two used), **Simple** (advances the turn). State is
`const _actionTracker = new Map()` — **module-scoped, in-memory, on the GM's client only**, cleared
by the `updateCombat` hook on any turn or round change.

### ⚠ The blocker is the same one as [#42](#42), not the rules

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

## 49. ✅ Nothing models hands — what is held, and how many can be held (2a4121b5; live pass in #376, CC extras in #375)

**Audit 2026-12-02:** Built (fc30f2f0, `hands.mjs`, `tests/hands.test.mjs`). Live check left: TESTING §40 hands and second gun.
**Live 2026-12-03:** the hands line, extra hands and the second-gun pre-tick pass (`action-ledger.spec.mjs`,
`accessories.spec.mjs`). **Still open:** `packs:install` after merge (a maintainer step), and this item's own
remainders above (one Simple for both guns, recoil crossing over, matched spurs, quick-drawing two).

> **Built 2026-09-15 on `feature/action-economy`** (0.6; not merged). `hands` on every weapon (0-2,
> blank = the category default — the maintainer's decision), filled into all 517 shipped weapons by
> `tools/fill-weapon-hands.mjs`; `extraHands` on the actor (the GM's box). "In hand" = readied (#47):
> the Weapons tab says what is held and warns when it is more than the hands. **p.112's second gun is a
> guess in the GM's TN window** — the row now renders (it had no `mvp` flag), pre-ticked when a second
> ready pistol/SMG-class gun is in hand, withdrawing the smartlink / goggles / laser guesses. Rules:
> `scripts/data/hands.mjs`. LIVE-CHECKS.md §40.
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
pre-Ready-Weapon default; fixed by the 0.8.0 migration, [#254](#254).

## 50. ✅ Ranged attack: no GM TN window, and the TN is read-only — **FIXED**

**Found in play 2026-08-12, fixed the same day.** Two symptoms, and only one was a bug.

**The missing window was correct behaviour.** The `gmApprovesTN` world setting defaults to
`'player'`, which skips the GM window when the *requester is a GM* — so GM-vs-NPC costs the GM
nothing. Set it to **"Always, including GM attacks"** to get the p.112 modifier checkboxes when
running NPC against NPC, which is what was actually being asked for.

**The read-only TN was the bug, and it was a truthiness trap.** The caller decided whether to lock
the attacker's field with:

```js
gmSetTN: gmTNDelta !== 0 || negotiation?.mods       // ← `mods` is {} on the skip path
```

The skip path returns `{ tn: ctx.baseTN, mods: {} }`, and **`{}` is truthy**, so `gmSetTN` was true
on every attack where no GM had looked at anything. `gmTNDelta` was 0 (the TN passed through
untouched), so the lock fired purely on the empty object. Result: a target number that could not be
set by any route — the field was read-only and no window opened to replace it.

**Fix:** the handler now returns an explicit `adjudicated` boolean — `false` on both skip paths
(`off`, and `player` + GM requester), `true` once the window has run — and the caller keys the lock
on that instead of on the payload's shape. A GM who opens the window and changes nothing still
counts as having adjudicated: *"I looked, 4 is right"* is a decision.

Covered by `tests/attack-negotiate.test.mjs`, which pins the exact shape that lied — asserting both
that `mods` is truthy **and** that `adjudicated` is false in the same breath, so removing `mods` from
the payload cannot quietly reintroduce the trap.

### The original report, kept for the record

**Setup:** GM logged in to the Foundry app, both combatants GM-owned NPCs — a SWAT team member
attacking a troll street dealer. New combat started, GM directed the attack. **Ranged.**

**Symptom, two halves:**

1. The **GM TN window never opened** ([#29](#29)'s window, which shipped on this branch).
2. The **TN field in the roll-options dialog was not editable**, so there was no way to set a target
   number by any route.

⚠ **The second half is what makes it a dead end rather than a missing feature.** The roll-options TN
is deliberately read-only *whenever a GM window is expected to open* (`gmApprovesTN`, CLAUDE.md
"Ranged combat flow" step 5). Those two behaviours are supposed to be two sides of one decision, so
when the window does not appear the lock has nothing to hand off to and the GM is left with a number
they cannot change.

Requested alongside it: *"it would be nice if I got the options in the TN window here"* — i.e. the
p.112 modifier checkboxes, which is what the window is for.

**Not the same as [#37](#37)** — that is melee having no GM window at all, by construction. This is
the ranged path, where the window exists and did not appear.

Context worth preserving for whoever picks this up, **as facts rather than as a diagnosis**: the
attacking user *was* the GM, and both actors were GM-owned. Whether either of those matters is
unknown — the earlier report of a missing TN window (2026-08-10) was **melee**, player-vs-player,
and is a different case.

## 51. ✅ Short Bursts — **DONE 2026-08-14**, with the per-phase caps

Found 2026-08-13 while verifying the fire-mode rules against the book for
`tests/fire-modes.test.mjs`. The rule is printed directly under BURST-FIRE MODE:

> "If a burst ends up being a round short because of insufficient ammunition in the clip,
> the Power Rating increases by **+2**, but the Damage Level does **not** increase. A **+2**
> recoil modifier also applies. If a burst consists of only **one** round due to insufficient
> ammunition, resolve it as a **single-shot** attack."

So a 2-round burst is a distinct case, not "a burst that happens to fire two". Nothing in
`_promptFireMode` or `rollWeapon` knows about it: a BF shot always applies +3 Power / +1 level
and counts 3 rounds, whatever the magazine holds.

**Only reachable with `trackAmmo` ON**, which is off by default — which is presumably why it
was never noticed. See [#55](#55) for the decision to flip that default, and what has to be
modelled first.

### What was built

`SR3EItem.resolveBurst(available)` is the pure classifier, and it returns a MODE as well as a
count, because the one-round case stops being a burst:

| rounds left | mode | Power | Level | recoil |
|---|---|---|---|---|
| 3+ | BF | +3 | +1 | +3 |
| 2 | BF (short) | **+2** | **unchanged** | **+2** |
| 1 | **SS** | — | — | SS rules |
| `null` (not tracking) | BF | +3 | +1 | +3 |

⚠ **A short burst is not a weaker burst.** +2 Power with the level UNCHANGED is the whole
rule, and "+2 and +1 level" is the obvious mis-reading — it makes a two-round burst hit harder
than the book allows. Pinned by the `short-burst-raises-level` mutant.

⚠ **The one-round case changes the MODE.** Resolving it as a feeble burst would still apply
burst recoil and a burst damage bonus. Pinned by `one-round-burst-stays-a-burst`.

`rollWeapon` re-computes recoil after consulting the clip, because the dialog priced a FULL
burst before anyone knew the magazine was nearly out, and warns the player which case they got.

### Per-phase firing caps (in scope, and previously absent)

`SR3EItem.phaseFireWarning(mode, roundsBefore, roundsThisShot)`. Only SS ever warned:

| Mode | Cap | Source |
|---|---|---|
| SS | 1 shot | p.114 |
| SA | 2 shots | p.115 |
| BF | 2 bursts | p.115 |
| FA | 10 rounds | p.116 |

⚠ **It is a PROXY and says so in its doc comment.** The real caps are stated in Actions —
Simple per shot or burst, Complex for full auto — and this system does not model the action
economy at all. All that exists is `roundsFiredThisPhase`, so a phase mixing modes drifts: a
3-round burst then an SA shot reads as 4 rounds and trips the SA cap early. It therefore
WARNS and never blocks. If action accounting ever lands, this is where to make it exact.

## 52. ✅ The Dodge Test had no modifiers at all — **DONE 2026-08-19**

Also found 2026-08-13, in the DODGE TEST section:

> "The base target number for this test is 4. The following modifiers apply:
> **+1 per 3 rounds fired from a burst-fire or full-auto weapon.**"

`SR3EActor._rollDodge` hardcodes `const DODGE_TN = 4` with no modifiers at all, so dodging a
10-round burst is exactly as easy as dodging a single pistol shot.

⚠ **Do not confuse this with the damage rule.** "+1 per 3 rounds" appears in the book as a
DODGE target-number modifier; the damage side is separate and already implemented (BF: Power
+3 / level +1; FA: Power +rounds, level +⌊rounds/3⌋). This file previously risked conflating
them — the damage-level increase and the dodge penalty are different rules that share a
phrase.

⚠ **It was not one modifier but three**, and the third is the one that bites in every fight:

> "The base target number for this test is 4. The following modifiers apply:
>  • +1 per 3 rounds fired from a burst-fire or full-auto weapon.
>  • +1 per meter of shotgun spread at the target's position (see Shotguns, p. 117).
>  • **+ Damage Modifiers (p. 126).**"

The wound modifier is not an inference from that last line — the book **works it in the
example**: *"He rolls his 5 Combat Pool dice against a Target Number 5 (4, plus one from the
Light wound he took earlier)."* A single pistol shot at a lightly-wounded defender was already
being resolved wrong, so this was never a full-auto corner case.

**Why the wound modifier in particular was missing** is structural, and worth recording:
`rollPool` is what folds `woundMod` into a TN, and the dodge path does not go through it —
`_rollDodge` calls `_rollWave` directly, and `_rollWave` takes the TN as given. Nothing was
"forgotten"; the one place that applies wounds was never on this path.

### What was built

`SR3EActor.dodgeTN({ burstRounds, shotgunSpread, woundMod })`, pure, with `dodgeTNParts()`
beside it producing the breakdown shown to the player. The parts are a second implementation
of the same sum, so the suite checks them **against** it rather than against literals.

⚠ **`woundMod` is NEGATIVE**, matching `system.woundMod` everywhere else (`Math.min(0, …)`),
and is SUBTRACTED. A sign flip here makes wounded characters *harder* to hit and looks
entirely reasonable on screen — it has its own mutant.

⚠ **Burst rounds are the rounds aimed at THIS target, not `roundsExpended`.** Walking-fire
waste counts for recoil, the phase cap and the magazine, but it travels *between* targets and
is not volume of fire this defender is dodging. Same call as damage, opposite call to recoil.

**The defender now sees the TN before choosing.** The declaration dialog shows it with its
breakdown, because the trade is dodge-versus-soak and a TN of 9 makes spending pool there a
much worse bet than a 4 — the dialog previously showed the attack's successes but never the
number the dodge would be rolled against.

**Shotgun spread is declared, not derived** — choke is not modelled at all. See [#57](#57).

### Found while wiring it: `ammoType` was lost on every exploding roll

The explosion carry payload in `_postWaveCard` rebuilds the roll state field by field, and
`ammoType` **was not in it**, while the final wave reads `state.ammoType` to carry APDS and
Flechette into the soak. Any attack whose dice exploded — most of them — silently dropped the
ammunition's armour effects. Fixed in the same commit; it is the same carry chain the two new
dodge fields ride, and adding them without noticing would have reproduced it.

## 53. The "Essence hole" surgery option is not modelled — *M&M p.150* ✅ 2026-09-16, `feature/0-6-rules`

> **Built 2026-09-16** (0.6). Rules: `scripts/data/essence-holes.mjs`.
> - ⚠ **REVISED the same morning — the maintainer's ruling:** *"we don't need to track what implant was
>   removed, they just have an essence hole"*, and a partly filled hole keeps its remainder *"until the
>   hole is zero'd out"*. So the list of holes below became **one number, `system.essenceHole`**: removal
>   adds to it, an Essence Slot implant fills it down, and a 3.0 hole with a 2.0 implant is a **1.0 hole**.
>   The GM edits it directly on the sheet (players cannot). Nothing in M&M needs the removed implant
>   remembered — p.127's Essence *slots* choose which INSTALLED implant a wound hits, a different thing.
>   ⚠ **There is no way to regain Essence** (the maintainer, same morning, withdrawing the idea that a
>   cloned replacement might fill the hole — M&M has no such rule). The GM's edit exists for player error
>   and bookkeeping only. The Essence *slots* of p.127 are a separate thing, for cybersystem damage — TODO 129.
> - *(Superseded:)* **Removing cyberware records a hole** on the actor (`system.essenceHoles`), naming the implant and
>   its graded Essence cost.
> - ⚠ **It still refunds nothing** (M&M p.147). The `deleteItem` hook never touches `essence.lost`;
>   the long-standing warning is against a hook that LOWERS the mark, and a test asserts this one does
>   not mention it.
> - **The discount is opt-in per implant:** `essenceSlot` on the cyberware, a tick beside the grade on
>   the item sheet, labelled with its +2 Threshold. Installing it takes the hole off its cost.
> - **One hole per implant, consumed whole.** A 1.0 implant in a 3.0 hole costs nothing and the other
>   2.0 is discarded — it is not lent to the next implant, which is the abuse this item warned about.
>   **For the maintainer:** M&M p.150 does not say what happens to the remainder. `EssenceHoles.fill`
>   is the one place to change it.
> - `pick` takes the snuggest hole that covers the cost, else the largest.
> - The Cyber tab lists the holes under Essence; the ✕ that forgets one is the GM's.
> - **Still not modelled:** the surgery flow itself — Thresholds, Stress, procedure options (TODO 109).
>   The +2 is stated, never enforced.
> - Tests: `tests/essence-holes.test.mjs`. Checklist: LIVE-CHECKS.md §40.

Found 2026-08-14, when the essence work in [#5](#5) was challenged on sourcing and the
answer turned out to be in Man & Machine rather than core.

Removing cyberware never refunds Essence (**M&M p.147**, and [#5](#5) implements that). But
M&M also gives a way to reuse the gap, as an **optional surgery modifier**:

> **Essence Slot (Implant, +2 Threshold)** — "If the character previously had cyberware
> removed, a new implant with this option can be installed within the 'Essence hole' left
> behind by the earlier implant. In other words, the old implant's Essence Cost can be
> subtracted from the new implant's Essence Cost."

⚠ **It is opt-in and it costs something** — +2 to the surgery Threshold, chosen per
procedure. It is NOT what happens by default when you swap chrome, which is exactly why
[#5](#5) accumulates on install rather than storing `max(lost, installed)`: that model would
grant every character a free, permanent Essence Slot on every implant they ever fit.

**Why it is not built.** The system has no surgery flow at all — no procedures, no
Thresholds, no Stress. The Essence Slot option is one line in a table that only means
anything inside that framework, and modelling it alone would be modelling the discount
without the cost.

**How a GM applies it today, and it is genuinely fine:** reduce the new implant's
`essenceCost` by the old one's before installing, or correct the Essence box afterwards
(`_preUpdate` translates that into `essence.lost`, so it sticks). Both are one edit.

**If it is ever built**, it belongs with the rest of the surgery rules (Stress, Thresholds,
procedure options) rather than as a special case bolted onto the install hook — and it needs
to track WHICH hole is being filled, since a 0.5 implant cannot borrow 2.0 of hole and then
lend the remainder to the next one for free.

## 54. ✅ Three EW divergences from Rigger 3 — **ALL FIXED 2026-08-14**

Found 2026-08-14 when the [#24](#24) MIJI skill fix was challenged on sourcing. Verifying it
against R3 confirmed the fix (see below) and turned up three **pre-existing** divergences in
code nobody had asked about. Recorded rather than fixed, because two of them may be
deliberate and the third changes play balance.

**R3's worked example is the yardstick throughout** (R3 p.37, "Trixie"):

> "Trixie has a remote-control deck with a **Rating 6 protocol-emulation module** and a
> **Flux Rating 8**… Trixie has an **Electronics Skill 4, with an Electronic Warfare
> specialization of 6**. She rolls **6 dice** against a Target Number 6. This target number
> is reduced by 3 (her protocol-emulation module rating of 6 minus the network's deck rating
> of 3) to 3. Her test yields 4 successes. Trixie decides to use 2 of those successes to
> **increase her Intrusion Factor from 6 to 8**. Trixie uses her remaining 2 successes to
> infiltrate two channels."

### ✅ What the audit CONFIRMED

`_pickEwSkill` is right, and Trixie proves it number-for-number: **Electronics 4 with an EW
specialisation rolls 6 dice**, which is what the fix produces and what the old
`find(name.includes('electronic'))` did not. R3 names **Electronics (Electronic Warfare)**
explicitly for infiltration, for the MIJI Test on both sides, and for detection — and uses
**Electronics (Control Systems)** for the frequency switchover, so the book distinguishes
specialisations precisely where the old substring match could not.

Also confirmed against R3: intruder TN = targeted deck rating; defender TN = the intruder's
protocol-emulation module, or **ECM rating when jamming**; net successes = boxes of signal
degradation; infiltration TN 6 modified by (protocol − deck); base time 10 Combat Turns.

### ✅ 1. Intrusion Factor omitted the EW skill baseline — **FIXED 2026-08-14**

> "A rigger's Intrusion Factor is equal to his **Electronics (Electronic Warfare) skill plus
> any successes allocated** from his test to infiltrate the network."  — *R3 p.36*

`system.infiltration.intrusionFactor` is initialised to 0 and `openInfiltration` writes only
the allocated successes (`SR3EMIJI.js:494`). Trixie's factor starts at **6** — her skill —
and rises to 8; ours would start at 0 and reach 2.

**This one mattered in play.** `detectInfiltration` rolls the defender's EW against the
Intrusion Factor as the target number, so an intruder was far easier to spot than RAW allows —
TN 2 instead of TN 8 in Trixie's case.

`openInfiltration` now stores `skill.rating + alloc.factor`. The allocation dialog and the
result card both show the split (`6 skill + 2 allocated`) so the baseline is visible rather
than mysterious, and `tests/ew-skill.test.mjs` pins Trixie's 6 and the 8 it becomes.

### ✅ 2. Flux complementary dice were granted to the Infiltration Test — **FIXED 2026-08-14**

R3 grants them **only for the MIJI Test**: *"The Intruder's flux rating may be used as
complementary skill dice for **this part of the test**"*, and the defender rolls "with
complementary skill dice equal to his Flux rating". The infiltration text grants none, and
Trixie confirms it: Flux 8, EW 6, and she rolls **6** dice, not 6 + Flux.

`openInfiltration` added `_complementary(flux, skill.rating)` anyway, roughly doubling the
pool — and since these successes buy channels, time reduction AND Intrusion Factor, it
inflated all three at once. It compounded with 54.1: a bigger success pool feeds a bigger
factor.

The term is gone; infiltration now rolls the EW skill alone. Flux is no longer read there at
all. R3 does use Flux for RANGE ("the range of an electronic device depends on its Flux
Rating"), but this flow has never checked range and still does not — that stays a GM call.

### ✅ 3. `_complementary` capped at min(Flux, skill) — **FIXED 2026-08-14**

R3 says complementary dice **equal to the Flux rating**, with no cap. And SR3's actual
Complementary Skills mechanic (p.97) is not bonus dice at all:

> "the player can roll dice for the Knowledge Skill **against the same target number**…
> **Every 2 successes** rolled on the Knowledge Skill Test count as an additional success
> toward the Active Skill's Success Test. At least one success must have been scored with
> the Active Skill."

Three candidate readings existed — R3's flat "+Flux dice", SR3's 2:1 second test, and our
capped `min(Flux, skill)`. **The maintainer chose R3's**, 2026-08-14.

`_complementaryDice(rating)` now returns the full rating. R3 states the quantity three times
and never bounds it by the primary skill, and the third site is one this task had missed:

| Site | R3 |
|---|---|
| MIJI intruder | "The Intruder's flux rating may be used as complementary skill dice" (p.37) |
| MIJI defender | "with complementary skill dice equal to his Flux rating" (p.37) |
| **ECCM regeneration** | "may use Electronics (Electronic Warfare) skill dice as complementary dice for this test" (**p.40**) |

The cap bit hardest on the riggers it should least — a specialist with Flux 8 and EW 4 got 4
of their 8 dice. Trixie is on Flux 8.

⚠ SR3 p.97's mechanic (a separate test at 2 successes → 1) is NOT what this is, and switching
to it later would be a different shape — a second roll — not a tweak to this number. Pinned
in `tests/ew-skill.test.mjs`.

## 55. Default `trackAmmo` ON — and the ammunition model it needs first ✅ 2026-09-15, `feature/action-economy`

> **Done 2026-09-15 on `feature/action-economy`** (0.6).
> - `trackAmmo` defaults **on** for a new world.
> - ⚠ **An existing world that never set it stays off.** Foundry stores only a value someone set, so
>   flipping the default would flip every such world, and every gun there reads 0 rounds and cannot fire.
>   `SR3EMigrations.DEFAULT_CHANGES` writes the old `false` into a world stamped before 0.6.0.
> - The hint is rewritten; it said an empty gun still fires, and has not since the ammo rework.
> - The three worries below, as they stand now:
>   - **Which ammunition goes in:** answered by #114. The reload dialog picks the stock and asks how many
>     rounds, and each type is its own item.
>   - **The content:** #23 (661 documents). The `c8e04eff` fix lets revolvers and shotguns load them.
>   - **Weight and carried load:** not modelled. It needs encumbrance, which does not exist, so it does
>     not block the default. Raised as [#126](#126).
>   - **Special arrows:** the flow already carries an arrow's type. No typed arrows ship because the data
>     has none.

Decided 2026-08-14. `trackAmmo` currently defaults **off**, so the whole magazine/reload
layer is dormant for a new world, and rules that depend on it ([#51](#51) short bursts) can
never fire. It should be on by default.

⚠ **Flipping the default is one line; the reason it is not done yet is what it exposes.**
With tracking off, nobody notices that ammunition is modelled thinly.

### What needs deciding before the flip

- **Ammo types.** `SR3E.ammoTypes` holds the rules (APDS, explosive, EX, gel, flechette,
  tracer, anti-vehicle), and firearms carry `loadedAmmoType`, but the **stockpile is one
  undifferentiated `rounds` count per ammo item**. A runner carrying regular, APDS and
  explosive for the same gun has three items and no notion of which is in the clip beyond a
  single string. Reloading picks a stockpile by loading mechanism, not by what the player
  wants loaded.
- **Weight / encumbrance.** Ammunition has none. There is no weight field on the ammo item
  and no carried-load calculation anywhere in the system, so "how much can this character
  actually carry" cannot be answered — which is half the point of tracking ammo at all.
- **Bows and crossbows** already nock a single arrow/bolt with no types at all (always
  `regular`), so arrowheads would need the same treatment.

### Sequencing

Turning tracking on before the model is right would make every table meet the thin parts at
once — empty-clip bails, reload prompts that cannot express "load the APDS" — and the likely
outcome is that people turn it straight back off.

So: **model first, default second.** [#23](#23) (ship an ammunition compendium) is the other
half of this — the code is complete and the content is missing.

## 56. Full auto still asks the player for what the system could work out ✅ 2026-09-15, `feature/action-economy`

> **Both halves built 2026-09-15 on `feature/action-economy`.**
> - **56.1 (`74372f9d`):** a *Smartgun* tick in the full-auto section, pre-ticked from the gun.
> - **56.2:** `system.targetsThisPhase` records who was shot at, keyed to the action ledger's phase
>   (`round|turn`, p.111's "single Combat Phase"), and `resetRecoil` clears it. The fire dialog prefills
>   from it:
>   - the target ordinal — targets, not shots, so shooting Brian again keeps his place;
>   - the walking-fire metres, measured from the last target's token.
>   Both fields stay editable.
> - An SS-only gun (no dialog) now charges the +2 too.
> - The GM's ↺ undo puts the record back with the rest of the action.
> - ⚠ It is an ObjectField, so an update MERGES. The code clears it with the full empty record
>   (`PhaseTargets.EMPTY`), never `{}`.
> - Tests: `tests/phase-targets.test.mjs`. Checklist: LIVE-CHECKS.md §40.

Raised 2026-08-18, alongside the walking-fire fix. Both numbers that make a multi-target
full-auto attack correct are typed in by hand, and each has a source of truth already sitting
in the code that nothing consults.

### 56.1 Smartguns waste no rounds — and the system cannot tell

> **Built 2026-09-15 on `feature/action-economy`.**
> - The full-auto section has a *Smartgun* tick, pre-ticked from the gun's `smartgun` field (#18).
> - `SR3EItem.walkingWaste(metres, smartgun)` makes it 0 wasted rounds. The recoil preview and the shot
>   both read it; the player can untick it.
> - Mutant `smartgun-walking-waste`.

*SR3 p.116*, flatly: **"Smartguns never waste rounds."**

Not a discount — the round is simply never fired. A smartgun slews to the next target without
spending anything crossing the gap, so the saving lands on all three of the things
`roundsExpended` feeds: the magazine, recoil, and the 10-round phase budget. It is the
difference between Able's three targets at a metre costing **11 rounds** (illegal, over the
cap) and **9** (fine).

Today the player has to know to leave "metres to previous target" at 0. Nothing in the dialog
even hints at it.

⚠ **Blocked on [#18](#18), and not worth faking around.** Smartgun detection is the
free-text `accessories` StringField guess in `guessGearModifiers` — good enough to
pre-tick an overridable TN checkbox the GM is looking at, nowhere near good enough to
silently zero a player's ammunition. A wrong guess here is invisible and costs rounds.

**Interim, cheap, honest:** a one-line note under the metres field — *"Smartguns waste no
rounds (p.116) — leave at 0."* Costs nothing and does not pretend to know.

**Once #18 lands:** default the field to 0 and disable it when a smartgun is detected, with
the reason shown. Still overridable — minimal guardrails.

### 56.2 Nothing remembers who you already shot at this phase

⚠ **[#38](#38) raised this first, on 2026-08-10**, under "Why it is not simply add a checkbox".
This section is the same gap seen from the other end: #38 owns the multi-target rules still
unapplied (melee, and per-attack pool allocation), this owns deriving the two dialog inputs.

Two controls in the fire dialog are manual for the same missing reason:

| Control | Asks for | Could be derived from |
|---|---|---|
| "Which target this Combat Phase?" | the ordinal, driving +2 each (SR3 p.111) | the set of targets fired at this phase |
| "Metres to previous target" | walking-fire waste | `_measureDistance` between this target's token and the previous one |

`_measureDistance` already exists and already runs — it is what classifies the range band on
every shot. What is missing is a per-phase record of **which actors have been engaged**, in
order. `roundsFiredThisPhase` counts rounds and nothing else, so each `rollWeapon` call is
blind to the ones before it.

A `system.targetsThisPhase` array (actor ids, in order, cleared by `resetRecoil` alongside
`roundsFiredThisPhase`) would let both fields prefill:
- ordinal = index of this target in the list + 1, or `length + 1` for a new one
- metres = measured distance from the previous entry's token

⚠ **Prefill, do not enforce.** The ordinal counts **targets, not shots** — a second burst at
someone already shot is still their ordinal, not a new one — and that is exactly the sort of
judgement a GM overrides. Both fields stay editable.

⚠ **The failure mode today is silent under-reporting**, not cheating: a player forgets they
already shot at Brian and leaves the ordinal at 1, and the attack is simply 2 points easier
than it should be. Nothing warns, because nothing knows.

### Not in scope here

The magazine arithmetic is correct and was correct before the walking-fire fix — each
declaration spends only its own rounds plus its own waste. This item is about the two inputs
to that arithmetic being hand-entered, not about the arithmetic.

---

<a id="57"></a>

## 57. Shotgun choke and spread are not modelled — *SR3 p.117* ✅ 2026-09-15, `feature/action-economy`

> **Built 2026-09-15 on `feature/action-economy`** (0.6), from the PDF (p.117, p.113).
> - **Shot is an ammunition type**, `shot`: flechette rules, shotguns only. Slugs are the default,
>   because the Street Gear shotguns fire slugs.
> - `choke` on the firearm (2-10, blank = 5). It is set in the fire dialog and remembered.
> - `Shotgun.spreads(distance, choke)` drives all three effects from the measured range. The book's
>   −2/−2 at 6 m (choke 2), −2/−2 at 15 m and −3/−3 at 20 m (choke 5) are asserted.
> - Power 0 stops the attack ("ineffective"). With no tokens, the typed spreads stand in.
> - **Also from p.117:**
>   - A smartlink firing shot is −1: a new GM-window row, `smartlinkShot`.
>   - Shotguns get nothing from smart goggles or laser sights.
> - **For the maintainer:** p.113's Dodge modifier is read as the *spreads*. It could also be read as the
>   width, which would add +1 even at point blank.
> - **Not modelled:**
>   - The cone as a template, where everyone inside is a valid target.
>   - The +1 Damage Resistance die per other target in front.
>   - Both are stated on the card for the GM.
> - Tests: `tests/shotgun.test.mjs`. Checklist: LIVE-CHECKS.md §40.

Split out of [#52](#52), which needed the spread as an input and found nothing to read it from.

A shotgun firing shot rounds throws a cone. The user sets a **choke** from 2 to 10, and *"for
every number of meters equal to the choke setting that the shot travels, it will spread one
meter"*. So the width at distance *d* is `ceil(d / choke)` metres, and the number of times it
has spread is that minus one.

Three separate effects hang off that count, and **the system implements none of them**:

| Effect | Rule |
|---|---|
| Power | −1 per spread — *"Every time a shot round increases its spread, it loses 1 point of power"* |
| Attacker's TN | −1 per spread — *"Every time the shot spreads, subtract -1 from the attacker's target number"* |
| Defender's Dodge TN | **+1 per metre of spread** (p.113) — the only one currently reachable, and only by hand |

The book's own worked line pins the arithmetic: at choke 5 it is **−2/−2 at fifteen metres**
(width 3, so two spreads) and **−3/−3 at twenty** (width 4). Also: *"Everything and everyone
within the area of spread is considered a valid target"*, so a full implementation is a cone
template, not a number.

**What exists today** is a "Shot spread at the target (m)" field in the fire dialog, shown only
for `ShtG`, defaulting to 0, feeding `dodgeTN`. That makes the p.113 modifier reachable without
pretending to model choke. The attacker knows their choke and their range; p.117 has the table.

⚠ **The dodge modifier is +1 per METRE OF SPREAD, which is the width minus one** — the amount
by which the cone has widened, matching the attacker's −1 per spread. Reading it as the raw
width would penalise a point-blank shotgun that has not spread at all.

**To finish it:** a `choke` NumberField (2–10) on the firearm — a data-model change, so a full
Foundry restart — plus a shot-vs-slug distinction (shot rounds use the flechette rules, so
`ammoType` is close but not the same question), and then all three effects derive from the
range that `_measureDistance` already computes on every shot.

---

<a id="58"></a>

## 58. ✅ A free situational row in the GM windows — **DONE 2026-08-20**

**Requested 2026-08-20.** Every row in the GM's TN window is a rule transcribed from a table.
There is no way to apply *"you are shooting through a doorway at someone leaning out of a
moving van"* — the GM either abandons the window and types a raw TN, or silently mis-uses a
row that means something else.

Both are bad in the same way: **the window stops being a record of why the number is what it
is.** That record is the reason the window exists rather than a plain input.

### What was built

⚠ **Scope narrowed during the work, on the requester's call:** the box takes **only the
number**. Downstream cards carry **static wording** — "GM situational modifier +2" — and the
table asks the GM why. That removed the free-text plumbing entirely: no reason field through
the negotiate queries, no explosion-carry field, and no HTML sanitisation problem, which the
original write-up had flagged as the three hazards.

One row, in **both** windows:

| | Ranged (`SR3E_RANGED_MODIFIERS`) | Melee (`SR3E_MELEE_MODIFIERS`) |
|---|---|---|
| control | signed number | signed number **+ a side** |
| summed by | `sumModifiers` `value: true` branch | `sumMeleeModifiers` situational branch |
| shown on | the attack card label and TN breakdown | the boxing card header |

⚠ **Melee is not the same control.** `sumMeleeModifiers` returns an `{atk, def}` **pair of
deltas**, not a finished number, and most p.123 rows move both at once in opposite directions.
A situational row therefore needs a side — attacker, defender, or both — in the shape of the
existing `side` / `sideOpposed` kinds. A single number silently applied to the attacker would
be wrong half the time.

### Where it plugs in

- A new row **kind**, alongside the existing `mod` / `per` / `select`+`value` (ranged) and
  `diff` / `perAtk` / `side` / `sideOpposed` / `visibility` (melee). Rendered by `renderRow` in
  `_promptGMAttackWindow` and its melee twin.
- `sumModifiers` already handles rows that carry their own resolved number — the `value: true`
  branch, read **before** the falsy guard because 0 is a real answer. A situational row is the
  same shape, so it should reuse that branch rather than adding a third summing path.
- Group: **Conditions** for ranged. It is a judgement, not a guess from gear, so it must not
  land in the `gear` group, which is captioned as things the system inferred.

### It is reported separately from the TN, and that is the point

The GM window already returned a finished `tn` with the situational amount inside it. That is
enough to ROLL correctly and not enough to SAY anything, so the amount is returned alongside
`adjudicated` as its own field and carried through `sr3e.attack.negotiate` /
`sr3e.melee.negotiate`. Otherwise the table just sees an unexplained 6.

⚠ **The ranged row is signed and may be 0**, unlike every other row in that table, so it is
summed through the `value: true` branch — which `sumModifiers` reads **before** its falsy
guard. Routing it through the ordinary `mod` path would silently drop every negative and every
deliberate zero.

⚠ **Melee's unknown-side fallback is the attacker, not nothing.** A number the GM
deliberately typed going nowhere is worse than one landing on the likelier side, and a silently
ignored modifier is invisible on screen.

### A harness hole found while writing its mutant

The melee side rule cannot have a mutant: this harness patches a **static on a class**, and
`sumMeleeModifiers` is a plain module export, which ESM makes read-only. Ten assertions cover
it instead.

Writing the mutant anyway exposed a real bug in the tooling. `tests/run.mjs`'s parent process
collapsed a child's **exit 2** (harness error) into **exit 1** (test failure), so
`tests/mutate.mjs` never saw a harness error — its `broken` branch could not fire, and a
mutant that had **never run at all** was reported as *killed*, with "0 assertions caught it"
as the only visible clue. Both ends are now guarded: `run.mjs` propagates 2, and `mutate.mjs`
independently rejects any kill with zero failing assertions.

### Deliberately not

- **Not a modifier library.** No saved presets, no per-world list of house modifiers. One row,
  typed each time — the whole point is the cases the tables do not cover.
- **Not a replacement for the typed-TN escape.** With `gmApprovesTN` off there is no window at
  all and the TN field stays editable; that path is unaffected.

---

# 🧙 Adept powers

Opened 2026-08-29 from a full audit of all 117 shipped powers — **`audit/adept-powers-audit.md`**
carries the evidence, the per-power inventory and the book citations. Read it before starting any
of these; the entries below are the actionable summary, not the finding.

**Sequencing: 59 is the root cause and must come first — but 63 and 64 must land WITH it, not
after.** Filling the pack data turns two currently-latent rules violations live on the next world
load. Everything else is independent.

<a id="59"></a>

## 59. ✅ Every adept power ships mechanically inert — **DONE 2026-08-29**

**117 powers across 4 packs. Zero have any bonus field set. Zero name a skill.**

```
powers=117  with a mods string=14  with ANY bonus field set=0  with improvedSkillName set=0
```

The runtime is fine — `SR3EActor._prepareCharacter` (`:1673-1695`) reads the nine `bonus*`
fields, `improvedSkillName` and `improvedSkillCategory` off every `adeptpower`, correctly gated
on `magicType === 'Adept'`. **The data never arrives.** Two independent breaks:

1. **`tools/build-mods-bonuses.mjs:35`** declares `FILES = { 'Cyberware.json': …, 'Bioware.json': … }`.
   Upstream ships **`AdeptPowers.json`** beside them and it is simply not listed, so
   `scripts/data/srcg-bonuses.js` holds no adept power and `patch-pack-bonuses.mjs` has nothing
   to write. A gap in [#8](#8), not a decision — nothing in the tool says adept powers were
   considered.
2. **`AdeptPowerData` has no `mods` field** (`ItemDataModels.js:376`; only Cyberware `:245` and
   Bioware `:296` declare one). 14 powers *do* carry a `mods` string in the pack, 10 of which
   parse cleanly, but a TypeDataModel drops undeclared keys — so the string is discarded at load.
   Hand-patching the pack alone would achieve nothing.

**Fix:** add `AdeptPowers.json` to the generator, regenerate, extend `patch-pack-bonuses.mjs` to
the four adept packs, and add a migration for worlds already holding copies (Foundry embeds
items — a pack fix reaches nobody who already owns one).

⚠ **Do NOT fill `bonusStr`/`bonusQui`/`bonusBod` for Attribute Boost** — see [#63](#63). It is
the one power where the obvious channel produces a rule that is *worse* than leaving it inert.

⚠ **Landing this alone makes [#64](#64) live** — Improved Reflexes will start stacking with
wired reflexes the moment the data exists.

⚠ `+1MAG` on Magical Power stays unmapped, deliberately. It grants a magician's *path*
(MITS p.22), not a Magic point; `bonusMag` would inflate Spell Pool and effective Magic.

<a id="60"></a>

## 60. ✅ Improved Ability has no cap — *SR3 p.169* — **DONE 2026-08-29**

> "You cannot have more additional dice than your base skill rating or your Magic Attribute,
> whichever is less. For example, an adept with Pistols 4 and Magic 5 cannot have more than 4
> Improved Ability (Pistols) dice."

`SR3EActor.js:1691` applies the level with no clamp:

```js
_addSkillDice(s.improvedSkillName, s.hasLevels ? (s.level ?? 1) : 1, …);
```

**The only entry here already reaching the table**, because `improvedSkillName` is the one field
a GM fills in by hand. A pure clamp — `Math.min(level, skillRating, magic)` — and the smallest
piece of real work in this group.

⚠ The cap is against the **base skill rating**, not the rating plus specialisation, and against
**Magic**, so it moves when Essence or Bio Index move.

<a id="61"></a>

## 61. ✅ Defaulting to an improved skill gives the wrong number, twice — *SR3 p.169* — **DONE 2026-08-30**

> "If you are defaulting to the improved skill, only half (round down) of the Improved Ability
> dice may be used."

- `SR3EItem.defaultTiers` (`:525-556`) builds every tier from `s.system.rating` alone. The
  Default Table's **Skill** tier *is* the book's "defaulting to the improved skill" — and it
  contributes **no** Improved Ability dice at all. Not half. None.
- `SR3EItem.js:410` — `const bonusDice = isDefault ? 0 : …`. That path is *attribute*-defaulting
  where 0 is defensible, but it hard-codes an answer instead of expressing the rule, so the two
  cases cannot be told apart.

Depends on [#60](#60): halve the capped number, not the raw level.

<a id="62"></a>

## 62. ✅ Improved Ability's category channel is not RAW — *SR3 p.169* — **DONE 2026-08-30**

`SR3EActor.js:1693` feeds `improvedSkillCategory` from adept powers into the opt-in category
bonus. For Improved Ability that is wrong, and the packs actively invite the mistake: the entries
are named `Imp Abl Combat Skl*->` and `Imp Abl Phys Skl*->`, which reads like a scope.

It is not. The **Improved Ability Costs Table** uses the category only to set *cost per die*
(Physical .25, Combat .5); the power applies to *"a specific Active Skill"*. The trailing `->` is
the upstream generator's marker for **"name the skill here"**.

Left alone, `Imp Abl Combat Skl` with category `Combat skills` buys dice across *every* combat
skill for half a Power Point.

⚠ **Do not remove the channel** — it is right for genuinely category-wide powers (Kinesics,
Nimble Fingers). The fix is to stop Improved Ability using it, and to make the naming say so.

<a id="63"></a>

## 63. ✅ Attribute Boost — unimplemented, and the obvious fix is a trap — **DONE 2026-08-29**

Four stages, none of which exist:

1. **Activate** — Magic Test, TN = ½ the **base (unaugmented)** rating, round **up**. No successes → no boost.
2. **Effect** — attribute + the power's level. Ceiling of **2× Racial Modified Limit**.
3. **Duration** — Combat Turns equal to the **successes**.
4. **Expiry** — a **Drain Resistance Test**. TN = ½ the **boosted** value (round up); Willpower
   dice; every 2 successes drops the Drain Level by one; damage is **Stun**.

   | Boosted rating is | Drain Level |
   |---|---|
   | ≤ Racial Modified Limit | L |
   | up to Racial Attribute Maximum | M |
   | up to 2× Racial Modified Limit | S |

> "Attribute Boost is not compatible with any artificial (cyberware) enhancements, nor
> spell-based increases. It is compatible with the Improved Physical Attribute power."

⚠ **Filling `bonusStr` under [#59](#59) would be worse than leaving it inert** — a permanent,
always-on, untested, undrained boost that stacks with the cyberware it is expressly incompatible
with.

⚠ **Reported from play 2026-08-29**: an actor's `Attribute Boost(STR)*` had `improvedSkillName`
hand-set, contributing **+4 dice to Unarmed Combat**. That is the wrong channel under any
reading — Attribute Boost grants no skill dice. The shipped pack entry has it empty; the edit was
local. Worth a migration that clears `improvedSkillName` on Attribute Boost items specifically.

**Shape:** this is the spellcasting pattern (test → duration → drain), not a checkbox. It needs a
triggered, expiring, levelled state — which is also what [#30](#30) needs for Adrenal Pump and
Pain Editor, so the two should share a mechanism.

<a id="64"></a>

## 64. ✅ Improved Reflexes stacks with wired reflexes — *SR3 p.169* — **DONE 2026-08-29**

> "The maximum level of Improved Reflexes is 3, and the increase **cannot be combined with
> technological or other magical increases** to Reaction or Initiative."

Both derivations sum the two sources unconditionally:

- `SR3EActor.js:1733-1734` — `… + adeptBonus.rea + cyberBonus.rea`
- `SR3EActor.js:1830` — `1 + … + cyberBonus.initDice + adeptBonus.initDice`

Latent only because no adept power carries data. **[#59](#59) makes it live**, so they ship
together or 59 introduces a regression.

The level ≤ 3 cap is also unenforced — a special case of [#65](#65), but stated in the power's
own text, so worth its own assertion.

⚠ "Cannot be combined" needs a decision the book does not make for us: refuse, or take the
better of the two? Project ethos says **warn, take one, stay editable** — never silently sum.

<a id="65"></a>

## 65. ✅ No power may exceed Magic in levels — *SR3 p.168* — **DONE 2026-08-30**

> "An adept cannot have more levels in a power than the adept's Magic Attribute."

The sheet already computes the **total** Power Point spend and flags it red past Magic
(`SR3EActorSheet.js:2283-2308`) — correct, and warn-only per the ethos. The **per-power level**
is never checked, so Magic 4 with Improved Ability 6 passes silently whenever the points fit.

Same treatment as the existing budget warning: a red note, not a block.

<a id="66"></a>

## 66. ✅ Combat Sense contributes nothing — *SR3 p.169* — **DONE 2026-08-30**

Two effects, both absent.

- **Combat Pool dice.** `SR3EActor.js:1787` derives `combatPoolBase + (sys.combatPoolMod ?? 0)` —
  no adept term. There is no `bonusCombatPool` field for the pack's `+1CPL`/`+2CPL`/`+3CPL` to
  map to, which is why `SR3EMods` reports `CPL` as unmapped rather than dropping it.
- **Usable Pool dice for the Reaction Test in surprise** (p.109) — ¼ / ½ / Full by level. No hook;
  surprise is not modelled.

The first half is a data-model change plus one term. The second belongs with surprise.

<a id="67"></a>

## 67. ✅ Killing Hands never changes a punch — *SR3 p.170* — **DONE 2026-08-30**

`SR3EItem._unarmedWeapon()` returns `(STR)M Stun` unconditionally. RAW:

- The adept **declares** its use with the Unarmed Combat attack — so it is a per-attack choice,
  not a passive, and *"you may do normal stun damage, or physical damage as purchased"*.
- Damage Level comes from the purchased tier: L / M / S / D (cost .5 / 1 / 2 / 4).
- It **bypasses Immunity to Normal Weapons** — *"Their defensive bonuses do not count against
  Killing Hands"*.
- It works in **astral combat** if the adept also has Astral Perception and is using it.

Natural home: the same declaration point as the called-shot dialog on the melee path.

<a id="68"></a>

## 68. ✅ Mystic Armor adds no armour — *SR3 p.170* — **DONE 2026-08-30**

Each level is **1 point of Impact armour, cumulative with worn Impact armour**, and *"Mystic
Armor also protects against damage done in astral combat"*. It grants **no Ballistic**.

Today the soak card reads `impact` off the equipped armour item alone, and astral combat has no
armour term at all. The pack's `+1IMP` is parsed and reported unmapped for exactly this reason.

⚠ Also read [#69](#69) — both want the actor to expose a derived "armour from powers", and doing
them separately will produce two.

<a id="69"></a>

## 69. ✅ Pain Resistance does not reduce injury modifiers — *SR3 p.170* — **DONE 2026-08-30**

> "Subtract your level of Pain Resistance from your current damage before determining your injury
> modifiers."

The book's own example: 3 levels means no modifier at all for Light or Moderate; at 4 boxes the
adept is at +1, not +3. *"Pain Resistance works equally on both the Physical and Stun Condition
Monitors."*

`sys.woundMod` is derived straight from the wound tracks with no offset. This is arithmetic the
system already performs — the narrow fix is one subtraction before the threshold lookup.

⚠ **Reduce the damage used for the LOOKUP, not the wound track.** Touching the track would
un-fill boxes the GM ticked and change how far the character is from unconscious.

The power's other half — level subtracted from TNs to resist torture, disease and interrogation —
is GM-adjudicated and correctly left alone.

<a id="70"></a>

## 70. ✅ The long tail: dice-granting powers with no test to attach to — **DONE 2026-08-30**

~19 powers whose entire rule is "+N dice to test X". None are wired. Full table with book
citations in `audit/adept-powers-audit.md`; the shape matters more than the list:

| Power | Book | Scope of the dice |
|---|---|---|
| Body Control | SR3 p.169 | Resistance Tests vs toxins/disease |
| Enhanced Perception | SR3 p.169 | Perception Tests — ⚠ capped at min(Intelligence, Magic) |
| Magic Resistance | SR3 p.170 | Spell Resistance Tests |
| Rapid Healing | SR3 p.170 | Body for Healing, and crippling-injury tests |
| Counterstrike | MITS p.149 | **counterattacks only** |
| Sixth Sense | MITS p.151 | Reaction Tests **for Surprise only** |
| Spell Shroud | MITS p.151 | Spell Resistance vs **detection spells only** |
| Iron Will · True Sight · Temperature Tolerance · Rooting | MITS p.150-151 | mind control · illusion · temperature · knockdown |
| Resilience | SOTA2 p.67 | stabilization, permanent damage, wound effects |
| Side Step | SOTA2 p.67 | +1 Combat Pool **for Dodge / Full Dodge only** |
| Penetrating Strike 1-3 | SOTA2 p.67 | −1 target Impact armour per level, **damage only** |
| Kinesics 1-3 | SOTA2 p.66 | −1 TN social, +1 die Charisma, +2 to detect-lying |
| Great Leap · Flexibility · Freefall · Sprint | MITS p.150, SOTA2 p.68 | jumping · Escape Artist · falling · running |

⚠ **The scope is the work, not the arithmetic.** `skillBonusDice` promises "always applies" and
cannot express "counterattacks only" or "Surprise only"; that promise is why
`skillCategoryBonuses` had to exist as a separate opt-in channel ([#10](#10)). A third channel —
or a per-power *situation tag* consumed by the dialog that already asks about category bonuses —
is the actual design question. Do not solve it by widening `skillBonusDice`.

**Not in scope here:** the ~40 powers that are correctly inert because they are narrative or
GM-adjudicated (the twelve Improved Senses, Traceless Walk, Suspended State, Multi-Tasking, the
nine TSS powers, …). Two borderline cases worth a second look if this ever lands: **Missile
Parry** (SR3 p.170) is a fully specified opposed test, and **Quick Strike** (MITS p.151) reorders
initiative.

---

## What landed on 2026-08-29 — 59, 60, 63, 64

Released as **0.4.5.6**. Migration `0.4.5.6` carries it to worlds already in play.

**59 — the pipeline.** `build-mods-bonuses.mjs` now reads `AdeptPowers.json`; `AdeptPowerData`
declares `mods` (a TypeDataModel drops undeclared keys, so patching the packs alone could never
have worked); `patch-pack-bonuses.mjs` covers the four adept packs. **9 powers gained real
data** — Improved Physical Attribute ×6 and Improved Reflexes ×3. `SRCG_BONUSES` grew 142 → 151
and each entry now carries a **`type` guard**, because one map keyed by name now spans three
item types.

⚠ **A defect found while doing it, not in the original audit:** the derived data never
multiplied a levelled power's bonus by its level. Upstream stores `+1STR` on Improved Physical
Attribute meaning *per level*, so the power would have granted +1 at level 3 the moment the data
landed. `_prepareCharacter` multiplies when `hasLevels`.

**60 — the cap.** `SR3EActor.improvedAbilityDice` = `min(level, base skill rating, Magic)`.
Resolved in a second pass after Magic is derived, since effective Magic depends on Essence and
Bio Index. A capped power still reports its full level, with the cap noted in the breakdown.

**63 — Attribute Boost.** All four stages: Magic Test at TN ½ the base rating → boost by the
power's level, ceiling 2× Racial Modified Limit → duration in Combat Turns equal to the
successes, counted down by the `updateCombat` round hook → Drain Resistance Test at TN ½ the
**boosted** value, Willpower, always Stun. State lives in `system.attributeBoost`, never in a
`bonus*` field, and `_prepareCharacter` has an explicit guard so a future edit cannot make it
passive. `SR3E.racialLimits` (p.245) was added for the Drain table and grades nothing else.

**64 — non-stacking.** `SR3EActor.reflexBonus` returns one package, never a sum, chosen on
Initiative dice then Reaction, ties to the adept. Resolved **once** and read by both the
Reaction derivation and `initiativeDice`. The sheet says what was dropped.

**Also fixed, reported in play while this was being built:** the item sheet rendered *"Improves
Skill"* on all 117 powers, which is how an `Attribute Boost(STR)` came to grant +4 bogus dice to
Unarmed Combat. Fields are now offered by `SR3E.adeptPowerKind`, and the migration **clears**
the field on Attribute Boost items — the first corrective migration in the file, via a new
`fixItem` hook that is deliberately harder to reach for than the fill-blanks path.

**Coverage:** `tests/adept-powers.test.mjs`, 117 assertions — including every cell of the
Racial Attribute Limit Table, which was reconstructed from a PDF whose row labels extract one
line out of alignment. 7 new mutants, all killed; 34/34 overall.

⚠ **Still open on Improved Ability:** [#61](#61) (the defaulting half) and [#62](#62) (the
category channel). Neither was touched.

---

<a id="71"></a>

## 71. ✅ Players cannot add a vehicle to their character sheet — **DONE 2026-09-01**

**Reported from play 2026-08-30.** The Vehicles tab offers **+ Create & Assign**
(`SR3EActorSheet.js:2466`), the dialog opens, the player picks a drone, presses Create — and
nothing happens except a Foundry permission error.

### Why

`SR3EActorSheet._onCreateLinkVehicle` (`:3667`) creates a **world Actor** on the clicking
client:

```js
newActor = await Actor.implementation.create(data);
…
await newActor.update({ 'system.driverActorId': this.actor.id });
```

Creating a world Actor requires the **`ACTOR_CREATE`** permission, which the base Player role
does **not** have in Foundry. So the whole flow is GM-only in practice, while the button is
rendered unconditionally — there is no `game.user.isGM` gate anywhere on that path.

The `update()` on the next line has the same problem from the other direction: even where
creation succeeds, the player does not own the new actor.

⚠ **This is the one place in the system that writes without going through the GM.** Every other
authoritative write relays through `SR3EQuery.asGM` precisely because a player's client may not
have permission — pools, damage, card state, Essence. This path predates that layer and was
never brought across.

### It is not just "create" — there is no way to link an EXISTING vehicle either

The dialog offers *"Create blank"* or *"copy from a compendium"*. It cannot attach a vehicle
that already exists, so a GM who has built the team's Bulldog cannot hand it to the rigger from
the character sheet at all.

**The workaround, and why it is not obvious:** the link lives on the VEHICLE. The vehicle
sheet has a driver dropdown (`SR3EVehicleSheet.js:162`, `name="system.driverActorId"`), so a GM
opens the vehicle and picks the character there. Nothing on the character sheet says so, which
is why this reads as broken rather than as inverted.

### Fix

Three parts, and the first two are the actual bug:

1. **Relay the creation through the GM** — a `sr3e.vehicle.create` verb alongside the existing
   ones in `SR3EQuery`, taking `{ driverActorId, source }` and returning the new actor's id.
   The GM is already the authority for every other write; this is the same shape.
2. **Grant the player ownership** of the created vehicle, or it appears on their sheet and
   refuses to roll. `ownership: { [game.user.id]: OWNER }` at create time.
3. **Offer "link an existing vehicle"** beside the two create options — a dropdown of vehicles
   the user can see. That alone would have made the reported case work, since the GM had
   already made the vehicle.

⚠ **Do not "fix" this by hiding the button from players.** The Vehicles tab is a rigger's main
surface, and a player who cannot attach their own drone has to ask the GM for every change. The
ethos is that players drive their own sheet; the GM is the write authority, not the operator.

⚠ Check the **Matrix tab's rigger EW block** and the Token-HUD vehicle tools for the same
assumption while in there — they read `driverActorId` (`:1489`, `:2416`, `:3447`, `:3493`) but
do not create, so they are probably fine.

---

### What landed — 0.4.5.10

All three parts, plus **two more sites of the same bug that nobody had reported**.

1. **`sr3e.actor.create`** — a GM-relayed intent verb taking one of three sources: a compendium
   entry, a blank vehicle, or **an existing actor to copy**. It grants the requester `OWNER`.
2. **`sr3e.vehicle.link`** — attaches an existing vehicle to a driver and grants ownership.
3. **The dialog offers existing world vehicles**, filtered against the `isTemplate` flag and
   against vehicles this character already drives. Relabelled "+ Add Vehicle", since "Create &
   Assign" no longer describes it.

⚠ **The verb is `actor.create`, not `vehicle.create`, and that matters.** `tests/gm-writes.test.mjs`
— written to pin the reported fix — immediately failed on **two "deploy template" buttons**,
one on the character sheet and one on the vehicle sheet, both calling `Actor.create` directly.
Neither had been reported, because a template is usually GM-owned so a player rarely reaches
one. A vehicle-shaped verb would have left both behind.

⚠ **One verb rather than three, because the ownership grant is the half that gets forgotten** —
and its failure mode is the reported bug's twin: the actor is created, appears on the player's
sheet, and refuses to roll.

⚠ **`_stats` is deleted when copying an actor.** It carries `compendiumSource`, which is what
`preCreateActor` reads to set `isTemplate` — copy it and every deployed template is a template
again. The flag is also cleared *after* creation, because that hook runs on the GM's client and
wins the race against the payload.

⚠ **The dialog's inline `onchange="document.getElementById(…)"` is gone**, replaced by
`DialogV2.wait`'s `render` option. Inline handlers reaching for `document` do not work in the
ApplicationV2 rendering context (CLAUDE.md), so it was a live failure, not style.

⚠ **`tests/gm-writes.test.mjs` is a SOURCE-level invariant**, like `explosion-carry` and
`pool-spend`. Reproducing this behaviourally needs a live world, two connected clients and a
non-GM user; the defect is a shape in the source, so the source is what is checked.

---

<a id="72"></a>

## 72. ✅ Reaction has no roll button — **DONE 2026-08-31**

**Reported from play 2026-08-30.** Every other attribute carries a d6 icon; Reaction does not,
so a player asked for a Reaction Test has nothing to click.

### It is a UI gap, not a missing feature

`SR3EActorSheet._onRollAttr` **already has a `reaction` branch** — it reads
`attributes.reaction.value` and falls back to `floor((QUI + INT) / 2)` when the derived value is
missing. Somebody wrote it deliberately. What is missing is the affordance:

- The attribute grid iterates `coreAttrs` (`SR3EActorSheet.js:642`), which is exactly the six
  bought attributes: Body, Quickness, Strength, Charisma, Intelligence, Willpower.
- Reaction is rendered **separately** below it (`:686-700`) as a derived block, because it has a
  different shape — a derived base, a manual bonus input, and adept/cyber contributions.
- That separate block never got the `<i class="fas fa-dice-d6 rollable" data-action="rollAttr">`
  the six grid entries get.

**Fix:** add the icon to the Reaction block with `data-attr="reaction"`. The action is already
registered (`:27`) and the handler already branches on it, so this is one element.

⚠ **Reaction Tests are real and reachable.** Surprise (p.108) and Missile Parry (p.170) are both
Reaction Tests, and the Chase and Driving flows lean on Reaction throughout. This is not a
theoretical attribute.

⚠ While in there: check whether **Essence and Magic** have the same gap. They are also rendered
outside `coreAttrs`, and Magic at least is rolled — Attribute Boost's activation is a Magic Test.

### What landed

The icon, with `data-attr="reaction"`. One element, as expected.

**Magic got one too.** Magic Tests are real — Attribute Boost's activation is one (p.168) — and
`_onRollAttr`'s generic branch already reads `magic.value`. Shown only to the Awakened, since a
Magic of 0 rolls nothing.

⚠ **Essence deliberately did NOT.** It is a resource that is spent and derived, never rolled; an
icon there would be an affordance for a test that does not exist.

⚠ **A pre-existing markup bug turned up next door.** Every attribute icon in the `coreAttrs` grid
rendered as `title="Shift-Click to use Phys. Dice" Body"></i>` — the display name interpolated
outside any attribute, leaving a stray attribute and an orphan quote on all six. Fixed to a real
`title`; it now reads "Roll Body — Shift-Click for physical dice".

⚠ **And a trap worth recording:** the explanatory HTML comment first written beside the new icon
used backticks around identifiers. It sits INSIDE a template literal, where a backtick ends the
string — it broke the parse immediately. No backticks in markup comments.

<a id="73"></a>

## 73. ✅ No way to roll dice for something the system does not model — **DONE 2026-09-12** (`fix/racial-mods`, awaiting the Foundry check in [#93](#93))

**Built.** A **🎲 Success Test** button beside ⚔ Contested Roll on the character sheet's
Attributes tab → `SR3EActorSheet._onRollSuccessTest` → `_promptRollOptions` in a new
`custom` mode (a *"What is this test for?"* label and a plain **Dice pool** choice at the top of
the attribute dropdown) → `rollPool`. So it gets successes, the Rule of Six's interactive
explosions, the Rule of One, wound modifiers, Karma Pool and shift-click physical dice, exactly
like every other roll. The card title is the typed label (escaped), plus the attribute if one
was picked. Source-level checks in `tests/gm-tools.test.mjs`.

**Not built: Open Tests.** `rollPool` has no highest-die result mode, and adding one is a new
branch in `_postWaveCard`, not an entry point. Still open if wanted.

The report as written:

**Reported from play 2026-08-30**, alongside [#72](#72). A player cannot simply roll a pool
against a target number.

### What exists, and why none of it covers this

- **Foundry's `/r 5d6`** works for everyone, and produces a **sum**. SR3 is a success-counting
  system with the Rule of Six, so the number it prints is meaningless here — the one thing a
  player must not do is read it as a result.
- **Every roll path in the system is anchored to a thing**: an attribute icon, a skill row, a
  weapon, a spell. `rollPool(pool, tn, label, options)` is perfectly general, but nothing
  reaches it without a document to hang off.
- **The GM tools on the Rollable Tables tab** are the closest thing, and are either
  situation-specific (Chase, Driving Test) or GM-only (Chunky Salsa, Barrier, Falling).

So a GM who says *"roll 6 dice against a 4"* — for a houserule, a knowledge question, an
improvised stunt, anything off-sheet — leaves the player with no correct way to do it.

### Fix

A **generic Success Test** dialog: pool, TN, an optional label, and the usual pool-dice offer,
straight into `rollPool`. It should be available to players on their own sheet, since that is
who needs it.

⚠ **It must go through `rollPool`, not `Roll.create`.** The whole point is that the result is a
success count with the Rule of Six, exploding interactively like every other roll in the system.
A second, simpler roll path that prints a different-looking card would be worse than nothing —
players would not know which of the two to trust.

⚠ **Reuse `_promptRollOptions`** (`SR3EActorSheet.js:3791`) rather than writing a third dialog:
it already handles the pool offer, the TN, physical dice and the wound modifier. This wants an
entry point, not new machinery.

⚠ Consider an **Open Test** mode while designing the dialog — no TN, report the highest die.
SR3 uses them (the Chase Scene already is one), and they have the same "no document to hang
off" problem.

---

<a id="74"></a>

## 74. ✅ A crash can only be reached from a Chase Scene — **DONE 2026-09-12** (`fix/racial-mods`, awaiting the Foundry check in [#93](#93))

**Built as the plan below, all four steps:**
1. **`VehicleData.passengerActorIds`** — edited on the vehicle sheet under Pilot (tags with ✕,
   an add dropdown, seats shown against `seating`). ⚠ Data-model change → full restart.
2. **💥 Crash** — `SR3EVehicleSheet.runCrash(vehicle)`, on the vehicle Stats tab and the
   Vehicle Tools Token-HUD menu. Speed in **km/h** (converted ÷ 1.2 by the new pure
   `SR3EActor.crashDamageFromKmh`), Power and Level shown live and editable, and the people
   aboard as a ticked list (the vehicle's own roster — untick anyone who got out). Two ways out:
   **🎲 Crash Test** — `runDrivingTest` in crash mode, since p.147 defines the Crash Test as a
   Driving Test against Handling, rolled with `isCrashRoll` so 0 successes posts the crash — or
   **💥 Post crash damage** for an accident that already happened.
3. **A failed Driving Test** (0 successes) now carries a **💥 Crash** button into that dialog —
   offered, never automatic, since p.147 lists when a Crash Test is required. Rides the dice card
   as `crashOnFailVehicleId`, carried at all three payload sites.
4. **The Chase Scene** seeds a participant's passengers from the vehicle's roster when the
   vehicle is chosen — only into an empty list.

⚠ Still **one damage builder**: `_buildCrashDamageHtml` takes the GM's Power/Level as overrides
on its ctx and says on the card when they differ from the table. Tests in
`tests/gm-tools.test.mjs`, including the km/h unit trap (70 km/h is Moderate, not Serious).

**✅ Passengers' own protection — done 2026-09-13.** SR3 p.147: *"If a character is wearing a
seat belt or other safety restraint during the collision, stage down the damage by an additional
level"* and *"Only impact armor protects against crash damage."* Clicking an occupant's resist
button now opens a small dialog first — Body dice, **Impact armour** (pre-filled from worn +
implant armour, `armorRatings`), and a **seat belt** box — with the resulting code shown live.
The pure rule is `SR3EActor.collisionPassengerDamage`, asserted on the book's cops (15S → belted
15M → Impact 3 → **12M at TN 12**); a belt on Light damage means none. Cancel leaves the button
usable (the dialog opens before `_claimBtn`). Found on the way and fixed with it:
- **Ramming handed passengers the ORIGINAL level** and made them roll even when the vehicle soaked
  the hit to nothing. p.147's worked example of this very paragraph is a ramming, so both flows
  now use the level the vehicle actually took, and nobody aboard rolls when it took none.
- **The passenger roll's soak payload had no `actorId`**, so its *Assign Wound* button pointed at
  no one and named them "Target".

Still not modelled, same paragraph: *"Control Pool dice used by the rigger in the Crash Test also
add to the dice rolled for passengers' Damage Resistance Tests"* — type them into the Body dice
box. Mutant `collision-ignores-belt-and-armour`.

The report as written:

**Reported from play 2026-08-30:** *"they were in a car accident and I need to handle the
player damage to everyone in the car plus the damage to the car itself."*

### The flow already exists, in full

`SR3EActor._buildCrashDamageHtml` (`SR3EActor.js:3557`) does exactly what was asked:

- Computes the crash damage from speed — Power `ceil(km-per-turn / 10)`, Level L/M/S/D at the
  21 / 61 / 201 thresholds
- Posts a **vehicle** soak button against the vehicle's Body
- Posts a **per-passenger resist button** for the driver *and every passenger*
  (`sr-ram-passenger-resist-btn` → `handleRamPassengerResist`), each carrying that actor's own
  Body and the crash TN

Nothing about it is missing or wrong. It is simply **unreachable**.

### The one door into it

`isCrashRoll: true` is set in exactly one place in the codebase —
`SR3EVehicleChase.js:1529`, the Chase Scene's Crash Test action. To get a crash resolved you
must therefore:

1. have a **Chase Scene** open,
2. have the vehicle **registered as a participant** in it,
3. have every passenger **added to that participant**, because the roster lives on the chase
   (`p.passengerActorIds`), and
4. trigger the crash through the chase's own action dialog.

A car accident that is not a chase — a rigger fumbling a Driving Test, a bomb, a patch of ice,
someone driving into a wall — has no route to any of it. `runDrivingTest` even tells the GM
*"0 successes → GM Crash Test"* and then offers nothing to click.

### The deeper half: nobody knows who is in the car

⚠ **`VehicleData` has `driverActorId` and `seating`, but no passenger roster.** The only list of
who is aboard is `passengerActorIds` on a **chase participant** — a transient object that exists
while a Chase Scene is open and is gone afterwards.

So even a standalone crash dialog would have to ask "who is in the car?" every time, and the
answer would not persist. Ramming has the same problem for the same reason.

### Fix

1. **A passenger roster on the vehicle** — `system.passengerActorIds`, edited on the vehicle
   sheet next to the existing driver dropdown, capped for display by `seating`. A data-model
   change, so a full Foundry restart.
2. **A Crash Test that stands alone** — on the vehicle sheet beside Driving Test, and on the
   Vehicle Tools Token-HUD menu. It should take speed (defaulting to the vehicle's current),
   let the GM adjust Power and Level, and call the SAME `_buildCrashDamageHtml`.
3. **Point `runDrivingTest` at it**, so *"0 successes → GM Crash Test"* becomes a button rather
   than an instruction.
4. **Have the Chase Scene read the vehicle's roster** as its default when a participant is
   added, so the two lists stop being independent.

⚠ **Do not write a second damage builder.** `_buildCrashDamageHtml` is the rule; a standalone
crash needs an entry point and a passenger list, not new arithmetic. Two implementations of the
speed-to-damage table would drift, and the one behind the Chase Scene is the one nobody would
notice going wrong.

⚠ **Check the speed unit at the new call site.** `speedKmct` is metres-per-Combat-Turn stored as
`km/h ÷ 1.2` (see the Chase section in CLAUDE.md), and the damage table reads it directly. A
dialog that collects plain km/h and passes it through would overstate every crash by ~20%.

---

<a id="75"></a>

## 75. ✅ Dermal armour negates flechette's damage-level increase; implant armour reaches the soak — *SR3 p.116* — **DONE 2026-09-12** (`fix/racial-mods`, awaiting the Foundry check in [#93](#93))

**The rule the title names is done** (`fix/racial-mods`). `SR3EActor.dermalArmorSources(actor)`
returns what gives a target dermal armor — a troll's hide, or cyberware matching
`SR3E.dermalArmorImplants` — and the soak card skips the flechette increase when there is any,
naming the source on the card. Tests in `racial.test.mjs`; mutant `flechette-dermal-troll-only`.

**Which implants, from the books:** M&M defines the term — *"a character with dermal armor
(plating or sheath)"* (M&M p.133). So **Dermal Plating** (SR3 p.300) and **Dermal Sheath**,
plain or ruthenium (M&M p.28). **Orthoskin is not**: M&M lists it beside dermal armor as a
separate thing, and it is bioware armour (M&M p.68). Fan items (`Grd. Subdermal Armor`,
Chromebook 2; `Ruthenium Skin Implants`, tss) are left out for want of a rule.

This proved the plan below was bigger than the rule needed: "does the target have dermal
armor?" is a yes/no a named registry answers, with no armour channel at all.

**The armour channel is done too.** `SR3EActor.implantArmor(items)` sums the Impact/Ballistic
that cyberware and bioware provide; `SR3EActor.armorRatings(actor)` adds it to worn armour, and
the soak card, Falling Damage and the Body+armour stat picker all read that one answer. Every
source is cumulative with worn armour by the book — Bone Lacing (SR3 p.300), Ceramic/Kevlar
lacing (M&M p.27), Orthoskin (M&M p.68). The soak card names each implant's contribution; the
Armor tab shows the implant total and the combined figure.

**Differs from the plan below, deliberately:**
- **No pack rewrite and no migration.** Every shipped implant already carries its `IMP`/`BAL`
  codes in `system.mods` (checked against copies of the repo packs, 2026-09-12 — 11 items, all
  matching the books). So the value is read from `mods` at derive time.
- **The new fields are an OVERRIDE, and nullable** — `bonusImpact`/`bonusBallistic` on
  `CyberwareData` and `BiowareData`, `null` = "from mods", a number including 0 = the GM's.
  The `essence.lost` pattern: a plain 0 default could not tell "unset" from "the GM zeroed it".
  The item sheet shows them under **Implant Armour**, blank with the `mods` value as the
  placeholder. ⚠ Still a data-model change → **full Foundry restart**.
- **`IMP`/`BAL` stay out of `SRCG_BONUSES`.** Mapping them in `SR3EMods` too would give the
  same number two sources.

**Found on the way:**
- **Plastic Bone Lacing gives no armour** by the Bone Lacing **table** (SR3 p.303: *"+1 Body"*),
  though the p.300 prose says plastic adds Impact. The pack follows the table; so does this.
- **Dermal Plating gives no armour** — it raises Body (p.300). Correct in the pack.

**Not modelled** (noted in `implantArmor`'s comment): M&M p.33's reduction of implant armour
and Body bonuses for characters with three or more cyber replacements; cyberlimb body plating
(M&M p.35); implant armour in the Quickness encumbrance check (no rule found that it counts).

Tests in `tests/implant-armor.test.mjs`; mutants `implant-armor-ignored` and
`implant-armor-zero-means-unset`.

The original plan:

**Found during the table sweep, 2026-08-30**, while fixing the flechette armour rule
([tables.test.mjs](../tests/tables.test.mjs)). Recorded then in `flechetteArmor`'s doc comment
but never given a number.

> "Against unarmored targets, flechette rounds increase their Damage Codes by one level…
> **Dermal armor negates the Damage Level increase of flechette ammunition.**"

`_postSoakCard` stages the level up whenever `max(ballistic, impact) <= 0`. A character whose
only protection is **dermal armour or a dermal sheath** is unarmoured by that test — worn armour
is 0 — so they take the increase the book explicitly spares them.

### Why it is not a one-line fix

⚠ **Dermal armour is not tracked apart from other Impact sources.** It ships as cyberware and
bioware whose `Mods` carry `IMP`, which `SR3EMods` reports as **unmapped** — there is no
`bonusImpact` field for it to land in, so the system does not know a character has any. The same
gap blocks Mystic Armor's Impact from stacking with worn armour, which is why that one is applied
at the soak card from `derived.mysticArmor` rather than from an armour field.

So this needs the armour channel that `IMP`/`BAL` have been waiting for since [#8](#8):

1. `bonusImpact` / `bonusBallistic` on `CyberwareData` and `BiowareData` — a data-model change,
   so a full Foundry restart.
2. Teach `SR3EMods` to map `IMP` and `BAL` instead of reporting them unmapped, and regenerate
   `srcg-bonuses.js`. **23 entries** report `IMP` or `BAL` as unmapped, so this is not one
   item. (The generator's overall "unmapped" figure is larger — it also counts TAS/HAC/CPL and
   the rigger codes, which are a different gap.)
3. Track dermal sources separately from worn armour, because only they negate the increase —
   a summed "total impact" cannot answer the question.
4. `_postSoakCard`: skip the level increase when dermal armour is present.

⚠ Step 3 is the real design. Everything else is plumbing.

**Partly done 2026-09-12 (`fix/racial-mods`): a troll's natural dermal armor.** The rule now
lives in a pure `SR3EActor.flechetteRaisesLevel({ ballistic, impact, dermalArmor })`, and the
soak card passes `racialDermalArmor(metatype)`. What remains is recognising dermal **cyberware**
— and note that step 3 may not need the armour channel at all: "does this character have
dermal armour?" is a yes/no that a named registry of implants can answer (the shape of
`SR3E.quicknessNotForReaction`), independent of whether Impact is ever tracked per source.
Which implants count needs the book: Dermal Plating (SR3 p.300) certainly; Dermal Sheath and
the M&M/bioware options to be checked.

⚠ Getting steps 1-2 wrong would make **every** armour-granting implant apply twice, since
Mystic Armor and Penetrating Strike already adjust Impact at the soak card. Check
`SR3EActor._postSoakCard` before adding a second source.

<a id="76"></a>

## 76. ✅ The Wound Table has no flow to attach to — *SR3 p.126* — **CLOSED 2026-09-13** (0.5.2)

**Closed by the guided healing flow ([#115](#115)).** Its "🩺 Does it need a doctor?" step is this
test: natural Body (`body.base`) against Light 2 / Moderate 4 / Serious 6, Physical only, and the
card says a test in combat costs the next Combat Turn. Deadly has no row and posts "always needs
medical attention" instead of a roll. The one gap found on closing: **Rapid Healing's dice were
not added** — the flow never read the `healing` situation. Now `SR3EHealing.healingSituationDice`
adds them to the Wound Table test, each healing stage and the permanent-damage test, named on the
card; tests in `healing.test.mjs`, mutant `healing-ignores-rapid-healing`.

The original notes follow.

Verified during the table sweep and left untested for the honest reason that **nothing reads
it**. Recorded so it is not re-discovered.

> "Have each physically damaged character make a Body Test against a target number set by his
> or her overall wound level as noted on the **Wound Table**."

| Wound Level | Target Number |
|---|---|
| Light | 2 |
| Moderate | 4 |
| Serious | 6 |

⚠ **"Use only the character's natural Body Rating; cyberware offers no benefits for this test."**
So it reads `body.base`, not `body.value` — the one place in the system where that distinction is
stated outright rather than inferred. Rapid Healing's dice ([#70](#70)) ride the `healing`
situation and DO apply, since the power is magic rather than cyberware.

⚠ **Physical only.** *"Stun damage can only be recovered by taking the night off and sleeping
in."* A healing flow that offers to heal Stun is offering something the rules do not have.

⚠ **A test taken in combat costs the character their entire next Combat Turn** — *"If they do it
during Combat they lose their entire next Combat Turn"* — which is the only reason the timing
matters mechanically rather than narratively.

### What it would take

A Healing Test flow: pick the track, read the level, roll `body.base` + any `healing` situational
dice against the Wound Table TN, and divide the successes into the base time from the Healing
Table. The modifiers on p.127 (Awakened patient +2, bad conditions +1, terrible +3, the Body
Attribute band −0/−1/−2/−3, no medkit +4) belong with it, and none of them are implemented
either.

⚠ **Do not add the table to `SR3E` before there is a consumer.** An unused table is a claim
nobody checks — which is exactly what this sweep found everywhere else.

---

<a id="77"></a>

## 77. ✅ Missile Parry — *SR3 p.170* — **DONE 2026-08-31**

The last genuinely unclaimed adept power. [#70](#70) filed it under "correctly inert" and then
flagged it for a second look, which was the right instinct: it is a **fully specified opposed
test**, not narrative colour, and it was the only one of the 117 in that category.

> "You can catch slow-moving missile weapons such as arrows, thrown knives, or shuriken out of
> the air. Make a Reaction Test (plus any Combat Pool dice you choose to allocate to the test)
> against a Target Number of 10, minus the base target number for the range of incoming attack…
> To successfully grab the missile weapon out of the air, you must generate more successes with
> your Reaction Test than the attacker achieved on the Attack Test. Ties go to the attacker.
> Using Missile Parry is a Free Action."

Offered as a third option in the defence declaration the defender already sees at step 4 of the
ranged sequence — beside "no dodge" and "dodge with N dice", and only when they hold the power
and the incoming weapon is catchable.

### The four things that are easy to get wrong

⚠ **The book's own worked example contradicts the table it cites, and the table wins.** The
example reads *"against an arrow coming from long range, the target number is 2 (10 − 8, the
base Target Number for long range)"*. Long range on the **Weapon Range Table** (p.111) is **6**,
not 8 — **8 is the Grenade Range Table's** long column (p.119), and a grenade is not something
you catch. The same sentence's short-range half (10 − 4 = 6) agrees with both tables, so only
the long figure is astray, and **Bow, Thrown Knife and Shuriken — the exact weapons this power
names — are rows in the Weapon Range Table**. The rule sentence governs; the example is an
erratum. Implemented as `10 − the attack's own base range TN` (TN 4 at long range), shown with
its derivation and **editable**, so a table that prefers the printed 2 can use it.

⚠ **It rolls REACTION, with pool as an optional extra** — the opposite way round from a dodge,
which is pool dice only. So **zero pool is a valid parry**, not a declination, and the handler
has a separate branch rather than sharing the dodge path's `dice > 0` gate.

⚠ **A failed parry carries NOTHING into the soak.** This is the one place it differs from
`dodgeOutcome`, and the difference is not an oversight. p.113's carry rule — *"the successes
still count and are added to the Damage Resistance Successes"* — is specific to the **Dodge
Test**; this is a **Reaction Test**, and its text says only what counts as catching the missile.
Reusing `dodgeOutcome` would invent a partial credit the power was never given, which matters
because both draw on the same Combat Pool. Asserted side by side on the same numbers.

⚠ **"Slow-moving" is the whole scope, and it excludes firearms.** `canMissileParry` allows the
`projectile` and `thrown` item types only. Offering it on bullets turns a 1-point power into a
general anti-ranged defence. Grenades are `thrown` but never reach the declaration — the AoE
path resolves by scatter and posts soak cards directly — which is structural rather than
checked, and worth knowing if that flow is ever reworked.

⚠ **Ties go to the attacker**, stated outright, same trap as `dodgeOutcome` and `meleeOutcome`.

**Not modelled:** it is a **Free Action**, which the system cannot spend or account for
([#48](#48)). The result card says so instead. And the range band had to be threaded from the
attacker's roll-options dialog through to the defender — a new `rangeBandIdx` on the roll state,
which means it is also in the **explosion carry** (`tests/explosion-carry.test.mjs` caught it
being missing on the first attempt, as designed).

Covered by `tests/adept-powers.test.mjs` (26 assertions) and 3 mutants.

<a id="78"></a>

## 78. Quick Strike acts first in a pass — *MITS p.151* ✅ 2026-09-15, `feature/action-economy`

> **Built 2026-09-15 on `feature/action-economy`**, from the PDF (MITS p.151).
> - A ⚡ button sits on the tracker row of any combatant holding the power, for its owner and the GM.
> - It moves the adept's own pending slot in the current pass to the front of the queue
>   (`SR3ECombat.quickStrike`, `scripts/data/quick-strike.mjs`). Players reach it through the GM
>   query `sr3e.combat.quickStrike`.
> - Each clause of the text:
>   - **The score is never written.**
>   - **The slot is moved, not copied**, so it is the pass's action.
>   - **Refused without an action in this pass.**
>   - **Once per Combat Turn**, via a combatant flag holding the round.
> - Step 3's "design problem" did not arise: turn order is already the stored queue, not Foundry's
>   initiative sort.
> - **RULED by the maintainer, 2026-09-15:** "unwounded" means **no injury modifier** (it reads
>   `woundMod`). MITS p.151 does not define it, so revisit this if another book does. A wounded adept gets
>   a confirm the GM or player can accept, and the card says it was allowed.
> - Used after the pass began, it plays the adept next, and the card says RAW wants it first.
> - A mid-round initiative edit rebuilds the queue and drops the move.
> - Tests: `tests/quick-strike.test.mjs`. Checklist: LIVE-CHECKS.md §40.

The other borderline power from [#70](#70)'s "correctly inert" list, and the one that genuinely
is not inert-by-nature: it has a hard mechanical effect on turn order. **Cost 3, no levels.**

> "This power allows the adept to **act first in one Initiative Pass per Combat Turn**. This
> action uses up the adept's action for that Initiative Pass. This power **cannot be used
> during an Initiative Pass when the adept does not have an action**. The adept's **Initiative
> Score is not affected**. The adept must be **unwounded** to use this ability."

### Why it is not [#77](#77)-shaped

⚠ **"The adept's Initiative Score is not affected."** So it cannot be modelled as an initiative
bonus, which is the obvious cheap implementation and would be wrong in two visible ways: the
tracker would show a number the character does not have, and the effect would persist across
**every** pass instead of the one the player picks. It is a **turn-order override**, scoped to a
single pass, chosen by the player at the moment they use it.

⚠ **"Uses up the adept's action for that Initiative Pass"** and **"cannot be used during an
Initiative Pass when the adept does not have an action"** are both action-economy statements,
and the system does not model actions ([#48](#48)). `SR3ECombat` does know about passes — both
`_nextTurnSR3` and `_nextTurnSR2` walk them — so *which* pass is answerable; whether the adept
still has an action in it is not.

⚠ **"Must be unwounded" is ambiguous in a way that matters.** It plainly is not "no wound
modifier", or a single box of Stun would qualify and the restriction would be nearly free. Read
literally it means **no damage at all on either track**, which is much harsher and is probably
intended — this is a 3-point power. Whichever is chosen it should be **stated on the card**, not
silently enforced, and the check reads the tracks directly rather than `woundMod`.

⚠ **Once per Combat Turn** needs state that survives passes but not the turn — the same
lifetime as `roundsFiredThisPhase` and the Full Defense flag, both cleared by
`SR3ECombat._endOfTurnReset()`. That is the hook to use; do not invent a second reset path.

### What it would take

1. A capability flag off the name, exactly like [#77](#77)'s (`_directPowerKind` → `quickStrike`).
2. A per-Combat-Turn `quickStrikeUsed` flag, cleared in `_endOfTurnReset()`.
3. A button on the combat tracker's active-pass card, GM- or owner-gated, that moves the adept
   to the front of the current pass **without touching `combatant.initiative`** — which is the
   whole design problem, since Foundry orders by that field. Likely a sort override or a
   temporary flag consumed by `_nextTurnSR3` / `_nextTurnSR2`, not an initiative write.
4. Refuse (or warn) when wounded, and say which reading of "unwounded" is being applied.

⚠ **Step 3 is the work; steps 1-2 are twenty minutes.** Do not start this before [#48](#48)
unless the intent is to ship the ordering half and leave the action cost to the GM — which is
defensible under the ethos, but should be a decision rather than a discovery.

<a id="79"></a>

## 79. ✅ No ledger for karma or nuyen — *low priority*

**Raised 2026-08-31.** There is no record of what a character has earned or spent, only current
totals — `system.karmaPool` and the nuyen field are numbers a player edits in place. So a GM
cannot answer "where did that 40 karma go?", and a player who mistypes has nothing to restore
from.

⚠ **This is not the same item as karma SPENDING**, which — contrary to what this entry and
CLAUDE.md both said when first written — **is implemented**. `_onSpendKarmaCalculator`
(`SR3EActorSheet.js`) buys attributes, skills and specialisations at the p.245 costs; its
defects were [#80](#80). This entry is the **audit trail**, a separate want: the calculator
writes new totals and leaves no record of what was bought.

⚠ **AWARDING is a different story, and this entry used to overstate it too.** `_onAwardKarma`
is correct but **unreachable** — nothing renders its button — so the only reachable award path
is the Session Rewards tool, which writes to the wrong field entirely. See [#81](#81); a ledger
should be built on top of a working award path, not before one.

Shape, roughly: an append-only array of `{ when, kind: 'karma'|'nuyen', delta, reason, by }` on
the actor, a compact table on the sheet, and a **+/− with a reason field** replacing bare
in-place editing of the totals. The Session Rewards tool (Rollable Tables sidebar) is the
obvious first writer — **once [#81](#81) has made it write to the right fields**.

⚠ **Keep the totals editable.** The ethos is that a GM is never fighting the system; a ledger
that becomes the only way to change a number is a guardrail, not a record. Log an unexplained
adjustment as an entry with an empty reason rather than blocking it.

⚠ Append-only and GM-relayed, like `sr3e.card.mark` — a player must be able to see their own
history without being able to rewrite it.

<a id="80"></a>

## 80. ✅ Karma advancement — seven defects — **DONE 2026-08-31**

**Reported from play 2026-08-31:** *"karma spending seems to be implemented, there isn't
anything for a new skill but you can increase them."* Correct on both halves — and the reason
this entry exists rather than a one-line fix is that auditing the button against p.244–245
turned up **six more**, none of them reportable from play because every one of them is invisible
without the book open.

⚠ **This corrects TODO.md and CLAUDE.md, which both said karma spending was unimplemented.** It
is implemented; `_onAwardKarma` and `_onSpendKarmaCalculator` in `SR3EActorSheet.js` have been
there all along. Do not re-file this as "build advancement".

---

### Spend Karma button

**1 — No way to learn a new skill** · *p.245* — *the reported half*

> "**LEARNING NEW SKILLS.** New skills can be purchased at a skill rating of 1, by paying a cost
> of **1 in Good Karma**. New skills only cost 1, whether they are Active, Knowledge, or
> Language Skills. To raise the skill beyond Rating 1, follow the skill improvement rules above."

⚠ **This defect is ENTANGLED with defect 2, and the order of fixing matters.** The loop opens
with `if (rating === 0) continue;`, so deleting that line looks like the whole job — and against
the code as shipped it was wrong, because `_skillCost(1, attr, true)` returned `ceil(1 × 1.5)`
= **2**. Once the rounding is corrected it returns `floor(1.5)` = **1**, which matches the flat
rate for any attribute of 1 or more. So fixing this alone would have overcharged every new
active skill; fixing both makes the two agree.

⚠ **They agree by coincidence, which is not a reason to drop the flat rate.** The rule reads
neither the attribute nor the skill type, and the cost table does; they diverge at an attribute
of 0 (the table's third row charges 2). `karmaNewSkillCost()` therefore takes no arguments —
any signature accepting a rating or a type would invite someone to use them.

⚠ **And the item has to exist first.** A rating-0 skill only reaches the calculator if somebody
already created it. Learning a *genuinely* new skill means creating one — so this also wants a
picker over `SR3ESkills`, not just an extra row.

**2 — Costs round the wrong way** · *p.245* — **overcharges roughly half of all purchases**

> "Multiply the number given on the table by the new rating (**round fractions down**) to
> determine the cost in Good Karma."

`_skillCost` and `_specCost` both end in `Math.ceil`. It should be `Math.floor`.

| Purchase | Book | Code |
|---|---:|---:|
| Active skill → 3, at or below the attribute (3 × 1.5) | **4** | 5 |
| Active skill → 5, at or below the attribute (5 × 1.5) | **7** | 8 |
| Active skill → 3, above 2× the attribute (3 × 2.5) | **7** | 8 |
| Specialisation → 5, at or below the attribute (5 × .5) | **2** | 3 |
| Specialisation → 7, above 2× the attribute (7 × 1.5) | **10** | 11 |

⚠ **The book's own three worked examples cannot catch this**, which is why it survived: Brick's
Sneaking at 6 (6 × .5 = 3), his raise to 7 (7 × 1 = 7) and Iris's Beretta 101T at 6 (6 × 1 = 6)
all land on integers, where `ceil` and `floor` agree. A test written from the examples alone
passes against the wrong function — so write the fractional cases explicitly.

**3 — The specialisation cap reads the wrong rating** · *p.245*

> "There may be more than one specialization to a base skill, up to a maximum number of
> specializations equal to the base skill's **Linked Attribute Rating**."

The code gates on `specs.length < rating` — the **skill** rating. It should be the linked
attribute's. The two diverge both ways: Stealth 2 / Quickness 6 is allowed 2 where the book
allows 6, and Stealth 6 / Quickness 3 is allowed 6 where the book allows 3.

⚠ Brick, the book's example, has Stealth 5 and Quickness 6 — one apart, so the example reads
correctly under either rule. Same shape as defect 2.

**4 — Specialisations are hard-capped at level 2, and the book has no cap** · *p.245*

> "To improve the specialization beyond that, follow the rules above as normal."

The improve row is offered only when `(sp.level ?? 1) < 2`, and the handler hard-writes
`level: 2`. Since `level` is the **bonus** over the base skill, that stops every specialisation
at base + 2 permanently. Nothing in the rules stops it; the sentence above says the opposite.

**5 — Attributes above the Racial Modified Limit cost 3×, not 2×** · *p.244*

> "To improve an Attribute above the Racial Modified Limit has a cost equal to **3x the rating
> to which the Attribute is being raised**… A character's Attribute Maximum is equal to their
> Racial Modified Limit times 1.5."

The calculator always charges `2 × new rating`. Above the racial limit that is a third off.

⚠ **The data already exists** — `SR3E.racialLimits` (p.245) was added for Attribute Boost's
Drain table ([#63](#63)) and grades nothing else today. This is the second consumer it was
always going to need.

⚠ **Cost, not cap.** Under the ethos the calculator should still *offer* the purchase past the
Racial Modified Limit and past the Attribute Maximum — charge the right price and say which side
of the line the character is on. Refusing the buy is a guardrail; charging 2× for a 3× purchase
is a rules bug.

---

### `_onAwardKarma` — found while verifying the above

⚠ **Both of these were fixed in the function, which turned out not to be enough:** the button
that would call it is never rendered. Discovered 2026-09-01 and tracked as [#81](#81) — so on
0.4.5.7 the corrections below are real but no one can reach them.

**6 — The twentieth point is awarded twice** · *p.244*

> "Shetani, an elf character, has a **Total Karma of 62**, **Good Karma of 10**, and **Karma
> Pool of 4**… Every twentieth point has been added to the Karma Pool (each character starts
> with 1 Karma Pool) and **the rest (59)** has gone to Good Karma."

62 total → 3 points to the Pool (the 20th, 40th and 60th) → **59** to Good Karma. The pool point
comes **instead of** the Good Karma point, not in addition to it.

`_onAwardKarma` computes `poolGained` correctly but then writes `'system.karma': karma + amount`
— the **full** award. So a character receives both, gaining one extra Good Karma per 20 earned.
Shetani would come out with 62 Good Karma where the book gives 59.

**7 — Every character starts with 1 Karma Pool, and the field initialises to 0** · *p.244*

> "(each character starts with 1 Karma Pool)"

`ActorDataModels.js:120` has `karmaPool: new NumberField({ integer: true, initial: 0, min: 0 })`.
Shetani's 4 is `1 + floor(62 / 20)`; with an initial of 0 he reaches 3.

⚠ **This one is a data-model change** — a full Foundry restart, and existing actors keep their
stored 0, so it needs a migration to be worth anything. Fill-blanks will not do it: 0 is the
schema default and indistinguishable from a GM who set it deliberately. This is the rare case
that wants either a `fixItem`-style corrective migration (see `0.4.5.6`) or simply leaving
existing characters alone and documenting it.

---

### What is correct, and should not be "fixed" while in there

Verified line by line against the Skill Improvement Cost Table:

- The three base-skill multipliers (1.5 / 2 / 2.5 active, 1 / 1.5 / 2 knowledge) — exact.
- The three specialisation multipliers (.5 / 1 / 1.5) — exact, and correctly **identical for
  active and knowledge skills**, which reads like an oversight in `_specCost` and is not one.
- A new specialisation costs the base skill's rating **+1**, an existing one **+2** — matching
  *"buy the specialization at rating 1 point higher than your base skill"* and Brick's 6-then-7.
- Attribute increases at 2× the new rating, **below** the racial limit.
- `poolGained` as a delta across the whole award, so one large award grants every point it
  crosses rather than only one.
- `_isActiveSkill` delegating to `skillTypeForCategory` — load-bearing, see its comment.

---

### What landed

All seven fixed, released as **0.4.5.7**. The costing rules moved to `SR3EActor` as pure statics
(`karmaSkillCost`, `karmaSpecCost`, `karmaNewSkillCost`, `karmaAttributeCost`,
`karmaAttributeMaximum`, `karmaMaxSpecialisations`, `karmaSpecTargetRating`, `karmaAward`,
`karmaPoolForTotal`) so they could be tested and mutated at all — the sheet cannot be imported
without Foundry. `SR3EActorSheet._skillCost` / `_specCost` remain as delegating names.

**Coverage:** `tests/karma.test.mjs`, 70 assertions, and **7 mutants — one per defect**, each
reproducing the state the system actually shipped in. 55/55 killed.

⚠ **`fixActor` is a new migration hook**, the third, and only the second thing in that file that
can overwrite. Migration `0.4.5.7` cannot fill a blank, because 0 is both "never touched" and a
value a GM may have chosen — so it matches a Pool equal to **exactly** what the old formula
produced (`⌊total / 20⌋`) and leaves everything else alone. `tests/migrations.test.mjs` asserts
both directions of hand-adjustment are declined, plus idempotency.

⚠ **Defect 1 turned out to be entangled with defect 2** in a way the audit did not see: against
the shipped `Math.ceil`, deleting the rating-0 guard would have charged 2 for a new active
skill; with the rounding corrected the table returns 1 and agrees with the flat rate. Fixing
either alone is wrong in one direction or the other. They agree only by coincidence — at an
attribute of 0 the table charges 2 — so `karmaNewSkillCost()` stays argument-free.

⚠ **Not a rules defect and deliberately NOT fixed:** the spend path reads `karma` before the
dialog opens and writes back `karma - chosenCost`, an **absolute**, so a GM award landing while
the dialog is open is clobbered. Everything else authoritative relays a **delta** through the GM
for exactly this reason (`sr3e.damage.apply` says so at its definition). Left alone because it
is a concurrency change touching the same write path as [#79](#79)'s ledger, and the two should
land together rather than the second rewriting the first.

<a id="81"></a>

## 81. ✅ No reachable way to award Good Karma — **DONE 2026-09-01**

**Found 2026-09-01**, answering "is there a way as the GM to award karma to all the current
players?". The answer is that there are two award paths and **neither one works**: one cannot be
clicked, and the other writes to the wrong field. So on 0.4.5.7 nothing in the system adds Good
Karma to a character, and every point a GM has awarded has landed in the Karma Pool.

⚠ **This is what [#80](#80) could not see.** That audit read `_onAwardKarma` and checked its
arithmetic against p.244, which is genuinely wrong in two ways and is now fixed. It never asked
whether anything *calls* it, and it never looked at the multi-character tool a GM actually uses
at the end of a session. Auditing a function is not auditing a feature.

### 1 — `_onAwardKarma` is registered but never rendered

`SR3EActorSheet.js:92` registers `awardKarma: SR3EActorSheet._onAwardKarma` in `DEFAULT_OPTIONS.actions`, and the handler is complete and (since 0.4.5.7) correct. **No element anywhere carries
`data-action="awardKarma"`.** The only two references in the entire codebase are that
registration line and the dialog's own window title.

The Bio tab's Resources block renders the Karma field and a **Spend Karma…** button beside it;
the Award button was simply never added next to them.

### 2 — Session Rewards awards karma into the Karma Pool

`_openSessionRewardDialog` (`sr3e.js`) is the tool this question was really about: Rollable
Tables sidebar → **🎖 Session Rewards**, GM-only, a checkbox list of every live PC, a karma
amount, a nuyen amount and a gear/notes line. It is the right shape and the only reachable way
to award anything. Its karma write is:

```js
if (karma) updates['system.karmaPool'] = (actor.system.karmaPool ?? 0) + karma;
```

`system.karmaPool` is the **luck dice pool** (p.246), not `system.karma` (spendable Good Karma)
and not `system.totalKarma` (the career total that drives the Pool). So a 5-karma session award:

- hands every player **5 extra Karma Pool dice** — a resource SR3 grows by *one* point per
  twenty career karma, and which rerolls failures and buys off the Rule of One;
- leaves **nothing** spendable, so Spend Karma… still shows 0 available;
- never moves `totalKarma`, so the Pool never grows the way it should either.

⚠ **The nuyen half is correct** and needs no change.

⚠ **The dialog's own preview line shows the confusion**: ``(${a.system.karmaPool ?? 0} karma |
¥…)`` labels the Pool as "karma". That is almost certainly where the mix-up started, and it is
why the bug is invisible from the dialog itself.

### 3 — Humans accrue Karma Pool at DOUBLE rate · *SR3 p.246*

> "**One-twentieth (one-tenth for humans)** of all Karma earned goes into the character's Karma
> Pool (every twentieth/tenth point earned)."

`SR3EActor.karmaAward` uses a flat 20 for everyone. This is the classic SR3 human metatype
advantage and it is missing entirely.

⚠ **[#80](#80)'s tests could not catch it**, for the third time in this family: the only worked
example on p.244 is **Shetani, an elf**, so every assertion pinned to the book is pinned to the
twentieth-point case. The human rule appears two pages later, in the Karma Pool chapter rather
than the advancement one.

⚠ `karmaAward(totalKarma, amount)` takes no metatype, so this is a signature change, and
`karmaPoolForTotal` needs the same divisor or the migration in `0.4.5.7` will disagree with it
for humans.

### The fix

One pass, because all three touch the same function:

1. Render the Award Karma button in the Bio tab's Resources block, beside Spend Karma….
2. Route `_openSessionRewardDialog`'s karma write through `SR3EActor.karmaAward()` — the same
   pure rule the sheet button uses — writing `system.karma`, `system.totalKarma` and
   `system.karmaPool`. Fix the preview line to show Good Karma.
3. Give `karmaAward` and `karmaPoolForTotal` the metatype, defaulting to the twentieth so a
   missing one cannot silently double anybody's Pool.

⚠ **Existing characters will need a manual correction and the system cannot do it for them.**
Karma awarded so far went into the Pool and was never recorded in `totalKarma`, so there is no
record of what was earned — nothing to migrate from. Say so in the release note rather than
attempting a heuristic.

⚠ **Do not fold [#79](#79)'s ledger into this.** The ledger wants a delta-based, GM-relayed
write on the same path; this is a correctness fix that should land first and small.

---

### What landed — 0.4.5.9

1. **The Award Karma button is rendered**, in the Bio tab's Resources block beside Spend
   Karma…. **GM-only**, matching Session Rewards: the Good Karma *field* stays owner-editable
   under the usual ethos, but a button captioned "Award" also writes `totalKarma` and the Pool,
   which a player should not be doing to their own sheet silently.
2. **Session Rewards routes through `SR3EActor.karmaAward()`**, the same pure rule the sheet
   button uses, writing `system.karma` / `system.totalKarma` / `system.karmaPool`. Its preview
   line now reads Good Karma rather than the Pool, and the chat card names anyone whose award
   crossed a Pool threshold — that point did *not* reach their Good Karma and the difference is
   otherwise invisible.
3. **`karmaPoolDivisor(metatype)`** — 10 for humans, 20 otherwise, matched case-insensitively
   because `system.metatype` is free text on the sheet ("Species"). `karmaAward` and
   `karmaPoolForTotal` both take it. An unknown or missing metatype gives **20**: the actor
   field defaults to `'human'` so real characters are right, and the conservative default
   protects a call site that forgets to pass one.

**Also fixed while in there:** Total Karma moved out of the **Reputation** block, where it had
been sitting beside Street Cred and Notoriety, and now renders next to Good Karma under
Resources. The Karma field is labelled **Good Karma**. That grouping is why this bug survived —
the field Session Rewards wrongly wrote to lives on a different tab from the two it should have.

⚠ **Migration `0.4.5.7` was deliberately NOT made metatype-aware**, and it no longer calls
`karmaPoolForTotal` at all — it is pinned to `⌊total / 20⌋ + 1`, the arithmetic the old code
used. It corrects the *starting point* on characters already in play and must keep meaning only
that; following the new divisor would turn a documented +1 into a silent 3 → 7 jump for humans,
computed from a `totalKarma` this very entry shows was never reliably written.

⚠ **Existing characters still need a manual correction**, exactly as predicted above: karma
awarded before this went into the Pool and never touched `totalKarma`, so there is no record to
migrate from. A GM should set Good Karma, Total Karma and the Pool by hand once.

**Coverage:** 18 new assertions in `tests/karma.test.mjs` (88 total) and a mutant reproducing
the flat-twentieth bug. 56/56 mutants.

<a id="82"></a>

## 82. ✅ Buying gear needs a flow, like combat has — *Availability, SR3 pp.272-273*

**Raised 2026-09-01.** Gear is acquired by hand today: a GM decides, a player edits `nuyen` and
drags an item on. SR3 has actual rules for this and none of them are implemented.

The shape wanted is the combat one — a dialog that gathers the modifiers, a roll, a chat card
that says what happened and leaves the decision to the GM.

### What the rules are

Every gear item already ships the two fields this needs: **`availability`** (e.g. `8/14 days`)
and **`streetIndex`**, alongside `cost`. Nothing reads either. An Availability Test is an
opposed/threshold test against the availability rating, with the time code setting how long it
takes, and the Street Index multiplying price outside normal channels.

⚠ **Read the book before designing.** Availability, Street Index and the legality codes
interact, and the numbers are already sitting in the packs — so this is mostly a matter of
consuming data that is present rather than authoring any.

### Contacts are the interesting half

The player's **contacts** should modify this — a Fixer is not an Armourer is not a Talismonger,
and a Level 3 contact is not a Level 1. The contact type gates *what* they can source, the
level/quality gates *how well*. That is the part with no obvious existing model in the system
and the part worth designing first.

⚠ **Check what `contact` items actually carry** before assuming a level or type field exists.

⚠ **Related: [#79](#79)'s ledger.** A purchase is the single best reason to want a nuyen audit
trail, and a buy flow is its most natural writer. Neither blocks the other, but if the ledger
lands first this should write to it rather than editing `system.nuyen` in place.

<a id="83"></a>

## 84. ✅ Audit all 62 Little Black Book contacts against the book — *p.36-67*

**Raised 2026-09-01, while fixing [#83](TODO.md#83).** Two of the 62 carried real data-entry errors,
and **they were exactly the two whose notes were incomplete**. That is not a coincidence — both
were entered hastily — and it is the reason to suspect the other 60.

| Record | Shipped | The book (p.63 / p.67) |
|---|---|---|
| Metroplex Guardsman | `elf`, every attribute **3**, Essence 6, no PR, no Karma Pool | **Dwarf**, `B Q S I W C E R PR = 4 4 5 3 4 2 4.3 3 3`, Karma Pool 2 |
| Dock Worker | W2 C3 | **W3 C2** — transposed |

Both are corrected in the generator and in both copies of the pack. **The other 60 are
unverified.**

### Why it is worth doing, and cheap

The book's stat block is rigidly formatted and machine-readable — `pdftotext -raw` gives:

```
Metatype: Ork
B Q S I W C E R PR
5 4 6 3 3 3 6 3 2
INIT: 3 + 1D6
Dice Pools: Combat 5, Karma 3
```

⚠ **The column order is `B Q S I W C`** — Intelligence and Willpower before Charisma. That is
what the Dock Worker slip was, and it is the error a hand-transcriber makes repeatedly.

⚠ **Body may carry a parenthetical** (`10 (11)`), which shifts every following token. Any
parser must handle it or it will mis-assign the whole row.

So: extract all 62 rows, compare against `baseActor(...)` in the generator, report mismatches.
A one-off tool, the same shape as `tools/patch-johnson-contacts.mjs`.

⚠ **Report, do not auto-apply.** The generator makes deliberate judgement calls — effective
values over parentheticals, consolidated cyberware sized to hit the printed Essence — so a
mismatch is not automatically an error. A human decides.

⚠ **Dock Worker's Body `10 (11)` is a live example**: the file's convention says use the
effective value, but its Essence is 6, so nothing pays for the +1 and the source is unclear.
Left at 10 rather than guessed.

---

### Audited 2026-09-01 — `tools/audit-johnson-contacts.mjs`

Report checked in at **`audit/johnson-contacts-audit.txt`**. Regenerate with
`node tools/audit-johnson-contacts.mjs`; exits 1 while differences remain.

## 🔴 THE GENERATOR DID NOT MAKE FIFTY TYPOS. IT READ ONE COLUMN HEADING WRONG.

**The book prints `B Q S I W C`. SR3's own character sheet orders attributes `B Q S C I W`** —
physical three, then **Charisma first** among the mental three. Whoever entered this data used
the sheet's order against the book's row, so every value landed one slot out:

| The book's… | went into the generator's… |
|---|---|
| Intelligence | `charisma` |
| Willpower | `intelligence` |
| Charisma | `willpower` |

| Reading | Records |
|---|---:|
| match **only under the rotation** | **38** |
| match exactly (book order) | 5 |
| all three equal, undecidable | 6 |
| match neither — need a human | 11 |

⚠ **The physical attributes are the control.** Across all 61 blocks the differences are
charisma 38, willpower 37, intelligence 24 — against body 5, quickness 5, strength 6. `B Q S`
is unambiguous in both orderings and duly agrees; the three that reorder are the three that
break. That asymmetry is the finding.

⚠ **Independently corroborated by the book's own printed Reaction.** SR3 derives
`Reaction = ⌊(Quickness + Intelligence) / 2⌋`, and the book prints Reaction, so Intelligence can
be checked without trusting either transcription. Reflexes only ever RAISE Reaction, so a
derived value *above* the printed one is impossible. Under the header's literal `B Q S I W C`
the check holds for **58 of 61** rows; under the sheet order, 53. Where a specific record's
Intelligence is disputed the tool prints the verdict per record — the book wins 4 to 1.

### What to do about it

### ✅ Applied 2026-09-01 — the generator now matches the book

The maintainer read the printed pages against the tool's extraction and confirmed they agree;
**that review is what authorised the write.** `--fix` then corrected **52 records**:

- **50** for the mental-attribute rotation, plus Karma Pool, PR, metatype and Essence where
  those differed.
- **2 physical-attribute errors the rotation does not explain** — *Freedom Fighter* strength 3
  (the function's default; the book gives 5) and *Yakuza Elder* strength 3 where the book gives
  2. Neither matched either reading of the parentheticals, which is what marked them out.

Audit now: **51 matching, 9 differing — and every one of the 9 is the parenthetical convention**,
deliberately left for [#86](#86).

⚠ **`--fix` never touches Body/Quickness/Strength where the generator holds the book's NATURAL
value.** That is the convention question, not an error: setting the augmented figure now and
modelling implants later ([#86](#86)) would double-count. Where a physical value matches
*neither* reading it IS corrected — to the natural figure, so the file stays internally
consistent rather than making one record the odd one out.

⚠ **Three parser faults were found by records that looked like data errors and were not.** Each
would have sent a reviewer hunting a discrepancy that did not exist:
- the **Dice Pools line WRAPS**, and the continuation is often where Karma sits;
- the book writes it **both** as `Karma 3` inline and `Karma Pool 4` on a continuation;
- `Combat` matched inside **`Astral Combat`** — equal on the record that exposed it, which is
  exactly how that survives.

⚠ **Talislegger (p.60) has no Dice Pools line at all**, running straight from INIT to Active
Skills. Its Karma Pool is somebody's judgement, not a transcription, and the audit no longer
reports the book's silence as a difference.

### The packs — `tools/patch-johnson-stats.mjs`

The generator is the source of truth, but the shipped packs are built by **running the macro
inside Foundry**, and `npm run sync:install` never copies packs. So a generator fix reaches
nobody on its own.

`patch-johnson-stats.mjs` applies the generator's attributes, metatype, Essence, Magic, PR and
Karma Pool to the pack in place — narrower than a rebuild, reversible, and it disturbs nothing
else in the documents. **50 records changed in each of the two copies; a re-run reports 0.**

⚠ **It parses the generator with the SHARED parser**, `tools/lib/johnson-generator.mjs`. That
module exists because the same parser was written three times during this audit and **two were
wrong** — both silently read every record as `baseActor`'s defaults (I3 W3 C3, karma null) and
produced confident, wrong tables. The audit was switched onto it too, and the report verified
byte-identical afterwards.

⚠ **`karmaPool` and `professionalRating` are written only where the generator states one.** A
`null` must never blank a value recovered from the notes by [#83](TODO.md#83)'s patcher.

⚠ **Both `base` and `value` are written on each attribute.** `value` is recomputed on load, but
`baseActor`'s own `attr()` helper sets them equal and a pack document disagreeing with itself is
confusing to read raw. **Essence is the exception** — its persisted `base` stays 6 and only
`value` moves, per the Essence rules in CLAUDE.md.

⚠ **Run it TWICE** — once plain for `packs/`, once with `--install` for the copy Foundry reads.

⚠ **NOT auto-applied without review, and the tool still defaults to reporting.** 38 records want a mechanical rotation,
5 are already right, 6 are unknowable from the numbers alone, and **11 fit neither reading** —
so a blanket transform would corrupt 22 of 60. The 11 are listed in the report and want eyes.

⚠ **Both files must move together**, exactly as in [#83](TODO.md#83): the generator
(`scripts/macros/populate-mr-johnsons-contacts.js`) so a re-populate is correct, and **both
copies of the pack** — `packs/` and the install — because re-running the macro rebuilds all 62
inside Foundry. `npm run sync:install` does **not** carry packs.

⚠ **Nine contacts are Awakened** and carry an extra `M` column (`B Q S I W C E M R PR`).
Anything that touches these rows must read the header, not assume nine columns.

⚠ **Attributes are only what has been checked.** Skills, gear, cyberware and spells are not
audited; the tool compares the stat-block row and the Karma Pool line only.

### ✅ Gear, cyberware and spells audited 2026-11-08 — `tools/audit-johnson-gear.mjs`

Stats and skills re-run clean (62/62 skills). Gear/cyberware/spells: 12 contacts corrected (spell Forces,
Powerball not Powerbolt, the skill "Desert Wars" entered as gear, missing gear, an extra Biomonitor) in
`packs-src`, the generator and a 0.9.0 migration (`JohnsonGearFixes`; the maintainer: "Full migration").
Report `audit/johnson-gear-audit.txt`; TESTING §85. Remainders: [#294](#294) (alphaware grade), [#295](#295) (`--check` churn).

<a id="85"></a>

## 86. ✅ The Little Black Book contacts' cyberware does nothing — **DONE 2026-12-02**; the 12 compound stubs left are [#326](#326)

**Found 2026-09-01, going through [#84](#84) record by record.** Every implant a contact owns is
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
([#64](#64)) — but the enhancer's own entry says outright that it stacks. Do not "fix" a
character who has both.

**2 — 🔴 `SR3E.quicknessNotForReaction` lists only move-by-wire.** Muscle Replacement carries
the identical carve-out in identical words — *"this change does not affect Reaction"* — so
without a second entry every user gains Reaction they are not entitled to. One line in
`config.js`; the [#4](#4) machinery does the rest.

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
    carefully documented ([#5](#5)), but the change is additive and testable;
  - store pre-discounted `essenceCost` per item and leave grade as a label — no engine change,
    but the number on the item then disagrees with the book's printed cost for that implant,
    and salvage would have to un-discount it to say what the part is worth.

**4 — ✅ The conversion — FIRST PASS DONE 2026-09-03 (`tools/import-johnson-gear.mjs`).**

**37 stubs converted across 22 of the 62 contacts**, exact-name matches only. A Corporate
Security Guard's `Browning Max-Power` is now a `firearm` carrying `9M / SA / HPist` instead of an
inert `gear` stub with no damage code — **the GM can roll it**. `gear` fell 270 → 233; firearm
0 → 19, melee 0 → 9, armor 30 → 37, cyberdeck 0 → 2. Each converted item carries a real
`_stats.compendiumSource`, which is what "does their gear link back to the compendium" asked for.

⚠ **NOT blocked on [#12](#12-write-a-committed-pack-rebuild-script-and-vendor-its-sources)**, as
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
  charge Essence the printed figure excludes, contradicting [#84](#84).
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
arrives carrying `compendiumSource`, its `bookPage` citation ([#87](#87)), its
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
| adeptpower | 5 | 0 | inert, like every adept power was before [#59](#59) |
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
   abbreviate (`Muscle Replac.`, `Reaction Enhance`), which is [#87](#87) and which already
   produced one false "these do not exist" finding.
3. Create the real items, delete the stub, and let the grade multiplier ([#86](#86) gap 3, now
   implemented) put Essence back where the book has it.
4. **Report, do not auto-apply** — same discipline as [#84](#84). A name that matches nothing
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

⚠ **[#87](#87) blocks part of this.** `Predator 2` matches nothing; the packs ship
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

**So the order of work is: [#87](#87) first (names), then split the compound stubs, then the 49
type corrections, then match — with every stem match read by a human.** The 92 exact matches are
the only part safe to automate.

**The 192 unmatched split four ways**, and only the first is an import at all:

| Bucket | Fix |
|---|---|
| named item, wrong/abbreviated name | [#87](#87), then match |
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

## 87. ✅ Cyberware names are abbreviated — **DONE 2026-09-03** (5 left, see below)

**Raised 2026-09-01.** `Muscle Replac. [1]`, `Reaction Enhance [2]`, `Eyes, Vis Mag Ele[1]`,
`Obv.Cyb.Arm Semi.natCov.`, `Str Enh [3] (Pair)`. **~170 of 845** cyberware items carry a
contracted name rather than the book's.

⚠ **This is not only cosmetic — it has already caused a false finding.** Searching for
`^muscle replacement` and `^reaction enhancer` returned nothing, and both were reported in
[#86](#86) as *"in no pack at all"* and needing to be created. They ship, correctly, under the
abbreviations. Anything matching cyberware by name must search a **stem**.

### Citations are NOT part of this — they are nearly done

**809 of 845 have a `bookPage`** (`sr3.304`, `ct.31`, `mm.064`), and the item sheet already
renders it as *"Book / Page"*. Every item in a real cyberware pack has one.

⚠ **This claim was WRONG and is corrected here (2026-09-03).** It said the only 36 without a
citation were the contacts' embedded stubs and that [#86](#86)'s conversion would replace them,
so no separate work was needed. **[#86](#86)'s conversion deliberately EXCLUDES cyberware** —
converting a `gear` stub named `Radio` into 0.75-Essence headware would charge Essence the
book's printed figure excludes. So those stubs were never going to be fixed by it, and they
still carry no `bookPage`.

The count is also larger than 36 once measured on the shipped pack: **39 cyber/bioware documents
across the 62 contacts, and every one of them is inert** — zero bonus fields, so a contact whose
sheet says *Boosted Reflexes 1* gains no initiative die.

⚠ **And they are not items — they are LISTS.** One document reads
`Cybereyes (Opticam), Data Compactor 2, Datajack, Headware Memory [300 Mp], Headware Radio`:
five implants with a single summed `essenceCost`. No name match can ever resolve that, which is
why it sits in [#86](#86)'s "compound list" bucket and needs splitting before anything else.

**809 of 845 real pack cyberware items do carry a `bookPage`**, so the original point stands for
the packs — it is only the contacts' embedded stubs that lack citations, and they need [#86](#86)
finished, not this task.

### Renaming is riskier than it looks

⚠ **NAMES ARE KEYS.** `SRCG_BONUSES` (`scripts/data/srcg-bonuses.js`) is keyed by item name;
`improvedSkillName` matches a skill by name; and `SR3E.quicknessNotForReaction` and
`SR3E.reactionExclusive` match cyberware by name. A rename silently breaks every one, and the
failure is invisible — a bonus simply stops applying.

⚠ **Foundry EMBEDS items.** Every character already holding `Muscle Replac. [1]` keeps that
name. A pack rename reaches nobody without a migration covering world actors, world items and
**unlinked token actors on every scene**.

⚠ **It diverges from upstream, permanently.** This data comes from the Shadowrun Character
Generator, and the `BookPage` codes were deliberately kept *"so a future re-import lines up"*
(CLAUDE.md, Source books). Renaming gives that up. Worth an explicit decision, not a side
effect — a re-import would then need a name map anyway.

### ✅ Done — and the "cheaper alternative" was rejected on the ask

**210 items renamed across both pack copies**, covering 102 of the 107 abbreviated stems.
`Muscle Replac. [1]` → `Muscle Replacement [1]`, `Eyes, Vis Mag Ele[1]` →
`Eyes, Vision Magnification, Electronic[1]`, `Str Enh [3] (Pair)` →
`Strength Enhancement [3] (Pair)`.

The `aka`-field alternative was rejected because it *"does not improve what a player SEES"*,
and what a player sees was the ask. **But its safety argument was kept** — the upstream string
lives on in `system.srcgName`, so this is a rename *plus* the field, not one instead of the other.

⚠ **`srcgName` is the whole safety mechanism, and the failure it prevents is SILENT.**
`SRCG_BONUSES` is keyed by the **upstream** name and is **generated** by
`tools/build-mods-bonuses.mjs` from upstream data — so a bare rename would leave **43 of its
151 entries** unable to match ever again, re-broken on every regeneration. Among them: **all
four Muscle Replacement grades**, whose Quickness carve-out was wired only two days earlier.
Nothing would have errored; the bonus would simply have stopped existing.
`_patchItemsByName` now keys on `item.system.srcgName || item.name`.

⚠ **The regex registries needed no change and that is by design.**
`SR3E.quicknessNotForReaction` is `/^muscle\s*replac/i`, which matches the abbreviation *and*
the expansion — so it covers both a migrated world and one still holding old embedded copies.
This is the "search a stem, never a full name" rule paying off; `tests/cyberware-names.test.mjs`
asserts the stem still matches both spellings so nobody tightens it later.

⚠ **Migration `0.4.5.13` is corrective — it overwrites `name`.** Justified because a name is
pack data rather than a GM's setting, and because the map is a closed list of 107 upstream
strings: an item a GM actually named cannot match one. Idempotent on the presence of `srcgName`.

⚠ **Every expansion was read off the printed page**, located by each item's own `bookPage`.
Two would have been guessed wrong: `Eye, Laser Mic.` is a **Microphone**, not a microscope
(M&M p.14), and `Nano-Bio sys.` is a **Nano-biomonitor**, not a "nano-bio system" (M&M p.91).

### ⚠ 5 items deliberately NOT renamed — Cybertechnology is not in the PDF library

`Syn. Cyb Arm/Leg Sem.natCov.` · `Pair.Obv.Cyb.Arm Sem.natCov.` · `Pair.Obv.Cyb.Leg Sem.natCov.`
· `Pair Syn.Cyb.Arm Sem.natCov.` · `Pair Syn Cyb Leg Sem.natCov.` — all `ct.30`, plus
`Eyes, L 1shot Flash P.rload` (`ct.21`) and `Body Enhance` (`ct.31`).

They are expandable **by eye** — "Obvious Cyberarm, Semi-natural Covering" is obviously what is
meant — but not **verifiably**, and a plausible invention printed as the book's wording is worse
than a visible abbreviation. Add `Shadowrun 3e - Cybertechnology` to the library and they take
ten minutes.

### The original plan, for reference

1. Build the map from the books — 170 canonical names. The `bookPage` on each item says exactly
   which page to read, so this is mechanical rather than guesswork.
2. Update every name-keyed registry in the same commit, and regenerate `srcg-bonuses.js`.
3. Migration for the three populations, keyed old-name → new-name.
4. Patch both pack copies (`packs/` and the install — `sync:install` never copies packs).

⚠ **A cheaper alternative that solves the search problem without renaming anything:** add an
`aka` / `bookName` field carrying the full name, leave `name` alone. Registries and searches
read it, upstream alignment survives, no migration is needed for existing characters. It does
not improve what a player SEES in the compendium, which is the part of the ask this would not
address.

<a id="88"></a>

## 88. ✅ Little Black Book specialisations roll the wrong dice — **DONE 2026-09-01**

**Found 2026-09-01** while checking whether a contact can take an opposed roll against a player.
**131 of the 741** skills on the 62 contacts carry a specialisation, and every one of them is
malformed. `system.specialisations[].level` is the **BONUS over the base skill**, so a
specialised roll uses `rating + level`.

| | Count |
|---|---:|
| specialisations in the pack | **131** |
| …carrying `level: 2` | **131** (all of them) |
| …at the SR3 chargen gap of +2, and so correct | 55 |
| **wrong rating** | **45** — from −2 to +5 |
| **several specialisations collapsed into ONE** | **31** |
| **rating baked into the displayed name** | **131** |

Examples, printed book value against what the pack rolls:

```
Instruction 5 (Magic 6)          rolls 7   book 6    +1
Etiquette 4 (Corporate 8)        rolls 6   book 8    −2
Conjuring 5 (Summoning 8)        rolls 7   book 8    −1
Car 6 (Car B/R 3)                rolls 8   book 3    +5
Computer 5 (Decking 8, Hardware 9)   one spec named "Decking 8, Hardware 9"
Stealth 3 (Sneaking 5, Theft 6)      one spec named "Sneaking 5, Theft 6"
```

### ✅ The `level: 2` is CORRECT, and it is not a guess — *SR3 p.57*

⚠ **Corrected 2026-09-01 by the maintainer.** This entry first called the 2 "a guess written as
though it were data". It is not. It is exactly what SR3 character creation produces:

> "To calculate the rating of a specialization and its related base skill, first buy the base
> skill. Specializing gives you a rating in the specialization equal to the base skill **rating
> +1**. You then **subtract one from the base skill rating**, because your character's focus on
> the specialization means that he or she has not focused as much on the rest of the base skill."

Edged Weapons 6, specialise in Katanas → **Katanas 7, Edged Weapons 5**. The gap is **2**, by
construction, for every specialisation taken at character creation.

`SkillData.migrateData` (`scripts/data/ItemDataModels.js`) converts a legacy `specialisation`
STRING into the modern array with that gap:

```js
source.specialisations = [{ name: source.specialisation, level: 2 }];
```

⚠ **So the default is principled and should stay.** A legacy skill whose specialisation rating
was never recorded almost certainly came from chargen, where the answer is 2.

⚠ **And the 55 "correct by luck" above are NOT luck** — they are contacts whose printed
specialisation happens to sit at the chargen gap, which is the common case. Roughly 55% of the
single-specialisation entries follow it.

### Why it is still wrong HERE

⚠ **A gap larger than 2 is LEGAL, not an error — these are characters who advanced.** The
chargen gap of 2 is where a specialisation *starts*; p.245 then lets it be raised with karma
with no ceiling (*"To improve the specialization beyond that, follow the rules above as
normal"*), and each raise widens the gap by one. So `Etiquette 4 (Corporate 8)` is a chargen
specialisation raised twice more, `Conjuring 5 (Summoning 8)` raised once. Nothing about them
is arbitrary or errata.

⚠ **So the BOOK is right and the STORED level is wrong** — we flattened every one of them to
the chargen default. **45 of 100** single-spec entries have a gap other than 2, every one of
them reachable in play.

⚠ **This settles the shape of the fix:** derive `level = printed specialisation rating − base
rating` and store it. A gap of 3, 4 or more is data to preserve, **not** a value to clamp or
treat as suspicious.

⚠ **Their strings are the BOOK'S DISPLAY TEXT**, not specialisation names. `"Magic 6"` is a name
plus a rating; `"Decking 8, Hardware 9"` is two specialisations. `migrateData` cannot know that
and dutifully stores the whole string as one name — which is why all 131 display a number stuck
on the end regardless of whether the rating is right.

⚠ **`Car 6 (Car B/R 3)` is a different mis-parse and the worst single case.** The book prints
`Car 5, Car B/R 3` as two SIBLING SKILLS; the data entry read the second as a parenthetical
specialisation of the first. Car Build/Repair is its own skill, and the contact now rolls it at
8 instead of 3 — while having no Car B/R skill at all.

### What it breaks

Any specialised roll by a contact: the skill dialog offers the specialisation, and
`SR3EItem.defaultTiers` and the roll paths read `rating + level`. **45 of 131 roll the wrong
number of dice**, and all 131 display a name with a number stuck on the end.

⚠ **The 55 that are right are right by ACCIDENT** — the book's specialisation happens to be
base + 2. Nothing protects them; a base rating corrected by [#84](#84) silently moves them.

### Fix

The data is the problem, not the machinery. In `populate-mr-johnsons-contacts.js`:

1. Give `skill()` a structured specialisation — `[{ name, rating }]` — and derive
   `level = rating − base` at build time rather than defaulting it.
2. Split the 31 multi-spec strings into separate entries.
3. Rescue the sibling skills wrongly absorbed as specialisations (at least Car B/R).
4. Regenerate, then patch both pack copies — `sync:install` never copies packs.

⚠ **Do NOT clamp the derived level at 2.** See above: a wider gap is a character who spent
karma, and clamping would silently delete advancement the book recorded.

### ✅ Partly done 2026-09-01

**The generator now DERIVES the level** rather than storing the book's display text raw.
`skill()` parses its `specialisation` argument — `'Magic 6'`, `'Decking 8, Hardware 9'` — into
`{name, level}` entries with `level = printed − base`, splitting on commas. The call sites are
untouched, so they still read like the page they were copied from. The raw string is kept for
provenance.

**Four sibling-skill absorptions rescued**, all verified against the printed page:

| Contact | Was | The book prints |
|---|---|---|
| Taxi Driver p.67 | `Car 6 (Car B/R 3)` | `Car 6, Car B/R 3` |
| Highway Patrol p.62 | `Bike or Car 6 (Bike or Car B/R 3)` | `Bike or Car 6, Bike or Car B/R 3` |
| Squatter p.52 | `Car 2 (B/R 2)`, `Electronics 2 (B/R 2)` | `Car B/R 2, Electronics B/R 2` — **no plain Car or Electronics** |
| City Services Worker p.67 | `Electronics 3 (Electronics B/R 4)` | `Electronics 3, Electronics B/R 4` |

⚠ Squatter had **two skills invented that the book does not grant** — a plain Car and a plain
Electronics, created only to hang "B/R 2" off as a specialisation.

**The Lv2 cap is gone** — the item sheet's level dropdown now offers 1..max(4, current+1), so a
specialisation at level 3+ displays and can be set.

**`CHARGEN_SPEC_GAP` has one owner**, `scripts/data/skill-rules.mjs`, replacing three inline
copies of `level: 2`. ⚠ It lives in a **dependency-free** module rather than `ItemDataModels`,
which calls `foundry.data.fields` at load — importing that for one number broke
`tests/ew-skill.test.mjs` immediately.

### ✅ Landed in the packs too

`patch-johnson-stats.mjs --skills` rebuilds every contact's skill documents from the generator
— **62 contacts, 773 skills, 125 carrying specialisations, both pack copies, 0 dangling item
references**, `packs:check` clean.

Spot-checked against the page: *Shark Lawyer*'s `Etiquette 3 (Legal 6, Political 5)` now stores
`Legal level 3` and `Political level 2`, i.e. 3+3 and 3+2 — the derived bonuses, not the flat
chargen 2.

⚠ **Item ids are DERIVED from contact + skill name, not random.** A re-run must reuse the same
`!actors.items!` keys; random ids would orphan the previous documents inside the database.

⚠ **The actor's `items` array and the item documents must move together.** Writing one without
the other leaves an actor pointing at ids that no longer exist — checked explicitly, 0 dangling.

⚠ **A GM who already dragged a contact into a world keeps their stale copy.** Foundry embeds.
No migration was written: these are NPC reference sheets rather than system data, and
re-dragging is the ordinary fix.

### ~~🔴 Blocked on a UI bug — the level dropdown stops at Lv2~~ ✅ FIXED

`SR3EItemSheet.js:590-591` offers exactly two options:

```html
<option value="1">Lv1 (${rating + 1} dice)</option>
<option value="2">Lv2 (${rating + 2} dice)</option>
```

So a specialisation at level 3+ — which [#80](#80) already made the karma calculator produce,
and which this fix will write for 45 contacts — **cannot be displayed or set on the item
sheet**, and renders with neither option selected. A GM opening the skill sees a blank
dropdown and, changing anything else, silently writes it back down to 1 or 2.

⚠ This is the last remnant of the level-2 cap [#80](#80) removed from the costing side. Fix
this **before** writing levels above 2 into the packs, or the data will look broken the first
time anyone opens one of those skills.

⚠ **The `level: 2` constant is DUPLICATED in two consumers** —
`SR3EActorSheet.js:980` and `SR3EMIJI.js:78` both carry their own inline copy of
`migrateData`'s legacy-string conversion. They are defensive, for documents not yet migrated,
but the chargen gap now lives in three places. Collapse them to one helper when this is touched.

⚠ **DO NOT TOUCH `SkillData.migrateData`.** Its 2 is the SR3 chargen gap (p.57) and is right
for the legacy data it exists to convert. It produces wrong numbers *here* only because these
inputs are book display text rather than specialisation names. Changing it to 1 — or deriving
it — would silently re-rate every legacy specialisation in every existing world to fix a
problem that lives in this pack's data.

⚠ **Do not "fix" this by parsing the trailing number out of the name at ROLL time.** That would
make the display right and leave the stored data wrong, and every other consumer — the karma
calculator's specialisation costs ([#80](#80)), defaulting, the sheet — would still read the
bad `level`.

<a id="89"></a>

## 89. ✅ Contacts' skill lists — regenerated from the book — **DONE 2026-09-01**

**Found 2026-09-01** while splitting sibling skills for [#88](#88). This is not a specialisation
problem and is worse than one.

`Dock Worker` (p.67) ships with:

```
Athletics 3 (Climbing 4), Car 2, Computer 2, Electronics 3 (Electronics B/R 4),
Etiquette 3, Pistols 2, Unarmed Combat 2
```

The book gives:

```
Athletics 3, Car 2 (Forklift 4), Intimidation 3, Unarmed Combat 3
```

**Not one skill matches.** What it has is very nearly **City Services Worker's** list — the
contact three entries later on the same page — differing only in Athletics.

⚠ **So a whole skill block was duplicated onto the wrong contact.** That is a different class of
error from anything [#84](#84) or [#88](#88) found: those were wrong VALUES on the right record.
This is the wrong record.

⚠ **Dock Worker was already one of the two hastily-entered records** — it shipped with no Karma
Pool in its note and with Willpower and Charisma transposed ([#83](TODO.md#83), [#84](#84)). Three
independent defects on one contact is a strong hint that its whole entry was rushed, and its
gear, cyberware and knowledge skills have **not** been checked.

### What this implies for the other 61

⚠ **[#84](#84) audited ATTRIBUTES only** — the stat-block row and the Dice Pools line. Skills,
gear and cyberware were never compared to the book at all. This is the first evidence that the
skill lists need their own pass, and there is no reason to assume Dock Worker is the only one.

### Audited 2026-09-01 — `tools/audit-johnson-skills.mjs`

Report checked in at **`audit/johnson-skills-audit.txt`**. Reports, never writes.

## 🔴 49 OF 62 CONTACTS HAVE THE WRONG SKILLS — 130 differences

| | |
|---|---:|
| contacts compared | 62 |
| **clean** | **13** |
| **with differences** | **49** |
| skills the book gives and the generator lacks | **55** |
| skills the generator has and the book does not | **26** |
| wrong ratings | **31** |
| wrong or missing specialisations | **18** |

⚠ **The tool was checked before these numbers were believed.** A first run of the attribute
audit reported 52 of 61 differing and that turned out to be one systematic cause, so three
records were verified by hand against the page here before reporting: **Taxi Driver comes out
clean**, and **Bookie** and **Shark Lawyer** are both genuinely wrong. Only **2 of the 130**
differences involve the bracketed placeholder names the generator uses deliberately, so
false positives from that source are negligible.

### The errors are not one kind

**Whole lists on the wrong contact.** `Dock Worker` carries `City Services Worker`'s skills —
Computer, Electronics, Etiquette, Pistols, Card Games, Disco, Firefighting — and is missing
Intimidation. Not one skill of its own survives.

**Two skills merged into one.** `Shark Lawyer`: the book gives `Interrogation 6, Intimidation 4
(Verbal 6)`. The generator has `Interrogation 4 (Verbal 6)` — Interrogation's name with
Intimidation's rating and specialisation, and Intimidation gone.

**Specialisations on the wrong skill.** One contact's `Pistols` carries *Sneaking 5, Hiding 6* —
those are Stealth's.

**Specialisations silently dropped.** `Bookie`'s `Etiquette 2 (Street 4, Gambling 5)` kept only
Street; `Stealth (Alertness 4, Sneaking 4)` kept only Sneaking.

**Plain wrong ratings**, in both directions — `Security Systems 5` for the book's 7,
`Cybertechnology 3` for 5, `Local Bars 4` for 5.

**Whole skills missing** — 55 of them, e.g. `Bookie`'s Psychology 3.

### What this means

⚠ **[#84](#84)'s green result covered attributes ONLY**, and this is the cost of reading it more
broadly. The stat rows are now right; the skill lists were never checked until now.

⚠ **Gear, cyberware, spells and knowledge-skill lists are STILL unaudited.** Given a 79% failure
rate on skills, assuming the rest is sound would be unwarranted. [#86](#86)'s conversion will
surface the cyberware half as a side effect, since a stub that does not match any pack entry has
to be reported.

### ✅ Regenerated rather than patched — `tools/regen-johnson-skills.mjs`

130 differences across six kinds, several needing a judgement about which of two skills a rating
belongs to, is not a `--fix` flag. **So the skill lists were re-extracted from the book instead**
— every `skill(...)` call in the generator replaced with what the page prints.

**Result: 62 of 62 contacts now match the book**, from 13 clean and 130 differences.

Hand-verified on the three worst records:
- *Dock Worker* — `Athletics 3, Car 2 (Forklift 4), Intimidation 3, Unarmed Combat 3`, its own
  list back rather than City Services Worker's.
- *Shark Lawyer* — `Interrogation 6, Intimidation 4 (Verbal 6)`, the merge undone.
- *Bookie* — `Etiquette 2 (Street 4, Gambling 5)` and `Psychology 3` restored.

⚠ **It replaces ONLY `skill(...)` calls.** Gear, armour, cyberware, spells and adept powers are
left exactly where they are — those are [#86](#86), a different extraction.

⚠ **The book does not print a LINKED ATTRIBUTE**, which `skill()` needs. It is resolved from
`SR3ESkills`, then from whatever the generator already used for that name, then a tier default —
and anything falling all the way through is REPORTED, because the linked attribute decides which
pool a skill rolls. Nothing fell through on the final run.

### ⚠ Four PDF faults it had to survive, each of which produced plausible garbage

1. **A section header can lose its first word entirely.** Joygirl (p.51) extracts as
   `…Unarmed Combat 2` / `Skills: Bunraku Parlors 3, …` — the word "Knowledge" is simply not in
   the text. Untreated, the whole knowledge list merged into the active one and produced a skill
   named *"Unarmed Combat 2 Skills: Bunraku Parlors"*. A bare `Skills:` is now both a terminator
   and a knowledge header, and is reported when it happens.
2. **The book's heading and the generator's name differ** — "CORPORATE SECURITY" vs "Corporate
   Security Guard", "GHOUL" vs "Ghoul (Human Ghoul)". Anchored prefix match.
3. **`Charge's Habits`** — a real skill with an apostrophe. The shared parser's
   `'([^']*)'` could not read `'Charge\'s Habits'` back and reported it missing from a file that
   plainly contained it. Fixed to handle escapes.
4. **Page footers land mid-list** and parse as a skill called "39 Mr".

⚠ **Do not fix Dock Worker in isolation** — or any single record found by accident. That
produces exactly the false confidence [#84](#84) exists to avoid.

<a id="90"></a>

## 90. ✅ `SR3ESkills`' specialisations, cross-checked against the books — **MOSTLY CLEAN**

**Run 2026-09-01** — `tools/audit-skill-specialisations.mjs`, report at
`audit/skill-specialisations-audit.txt`.

`SR3ESkills` ships **345 specialisations across 99 skills** and lives in a SYSTEM pack, so it
reaches every table and no source-book toggle can hide it. It came from the upstream character
generator and had never been compared to a printed page. Given [#84](#84) and [#89](#89) found
85% and 79% defect rates in similarly-sourced data, the expectation going in was poor.

**It is fine.** Five books give skills a `Specializations:` line — Core (45), Cannon Companion
(15), MITS (5), Rigger 3 (4), M&M (1). Of the 56 that match a skill we ship:

| | |
|---|---:|
| **clean** | **46** |
| with differences | 10 |
| …**verified genuine gaps** | **4** |
| …false positives and PDF prose bleed | 6 |

⚠ **This is the audit that came back GOOD**, and that is worth recording as loudly as the two
that did not. The Little Black Book's problems are that book's transcription, not a property of
everything the upstream generator produced.

### The genuine gaps — VERIFIED against the printed page, 2026-09-01

⚠ **The tool's first list of six was checked page by page and THREE were false positives.** Only
these four survive. Every line below was read off the PDF, not taken from the report.

| Skill | Citation | The book prints | We ship |
|---|---|---|---|
| **Vectored Thrust Aircraft** | *SR3 p.89* | `By specific vehicle type, Remote Operations` | nothing, and no `->` marker |
| **Spray Weapons** | *CC p.105* | `Firehose, Flame-thrower, Spray` | `weapon->` only |
| **Talismongering** | *MITS p.29* | `Alchemy (the refinement of magical materials) and Artificing (manufacturing foci)` | nothing |
| **Spell Design** | *MITS p.29* | `Spell Category` | nothing |

⚠ **`Spray Weapons` gives THREE, not the two the tool reported** — it stopped at `Spray` because
a section heading followed on the same line. Read the page, not the report.

⚠ **`Talismongering`'s report was wrong about WHAT is missing** — it said "Analysis, Gathering";
the book says **Alchemy and Artificing**. The gap is real, the contents were not. Note we ship
Alchemy and Artificing under **Enchanting**, so check whether MITS treats these as one skill or
two before adding them.

### The three false positives, and why each fooled the tool

| Skill | Citation | Why it was not a gap |
|---|---|---|
| **Sorcery** | *SR3 p.87* | We ship `Spell Category->`. The tool filtered every `->` entry out of the comparison, so a specialisation we DO offer read as missing. |
| **Etiquette** | *SR3 p.87* | *"Etiquette is a wide-open skill… Examples include…"* — the entry is prose, and the tool split the examples into fake specialisations. |
| **Unarmed Combat** | *SR3 p.86* | The book says `…or by body part (fists, head butts, kicks)`; we ENUMERATE Fists, Head, Kicks. Ours is the better data, and it reported as both missing and extra. |
| **Leadership** | *SR3 p.87* | The book gives `…Tactics, Morale`. A watermark — `Gavin Lowry (order #24266)` — ran onto the line and truncated the book side, so our correct `Morale` read as an EXTRA. |

⚠ **`Spray Weapons (Firehose)` is used by shipped content** — the Little Black Book's
Firefighter has it — so a specialisation the system's own packs rely on is not in the list a
player can choose from.

### ⚠ The first run said 44 differences. It was wrong, and the reason matters

**A skill NAME appears in several categories, and only one carries the specialisations.**
`SR3ESkills` lists `Stealth` under *Physical skills* with all four of the book's
specialisations, **and** under *Background knowledge* with none — the latter correctly, since a
knowledge skill about stealth has no list. Keying by name alone let the empty duplicate
overwrite the real entry, and the tool reported all four as missing.

The tool now **unions** the specialisations across every category a name appears in, which
answers the only question being asked: can a player pick this anywhere?

⚠ **Anything reading `SR3ESkills` by name alone has this bug.** The duplicates are real data,
not an error — worth checking wherever a skill is looked up by name.

### What is left is mostly the PDF, not the data

`MISSING Third Edition`, `MISSING as described on p. 160`, `MISSING or by body part (fists` —
running heads and prose tails bleeding into a wrapped `Specializations:` line. Not worth
chasing; the entries above were confirmed by reading them.

⚠ **The 9 EXTRAs are probably right.** `Biotech (Magical Health)`, `Enchanting (Alchemy,
Artificing)`, `Unarmed Combat (Fists, Head)` — later books add specialisations, and the tool
only reports an extra where it judged the book's list closed, which it can misjudge.


<a id="91"></a>

## 93. ✅ 🧪 Test in Foundry — everything on branch `fix/racial-mods` — **DONE 2026-12-02**; the real-export check left is [#327](TODO.md#327)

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
      **4 − 1**: armour encumbrance, expected, but unexplained on the sheet → [#100](#100).
      Strength 8, Charisma 0, Intelligence 1, Willpower 2, Magic 0, Reaction 2 ✅.
      ⚠ **Essence: imported 5.12 (correct); ↺ moved it to 5.29** — the import counts the alpha
      grade twice → [#101](#101).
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
- [x] ✅ **🎲 Success Test** — passes, 2026-09-13. Charisma 0 rolled as 3 / 1 dice → [#102](#102), fixed.
- [x] ✅ Charisma block red, its roll shows 0 dice, Magic 0 not red (2026-09-13); Essence colour → [#103](#103). **After reloading for #102:** the troll's **Charisma** block is **red** with ⚠, and its roll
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

- [ ] → [#327](TODO.md#327) Import an elf, dwarf or ork and compare with the generator's own sheet; import a human →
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
- [x] ✅ Unarmed troll vs human with a club: no reach election (1 vs 1). *Unit-covered* **Live 2026-12-02** (agent, main f94d4d90): a troll's unarmed reach and an ork's club both total 1 → no election.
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
- [x] ✅ **Ramming passengers:** if the rammed vehicle's soak staged the damage down, the passengers' **Live 2026-12-02**: 8S soaked 2 → 8M on the vehicle, driver and passenger buttons read 8M; soaked all → no buttons, "no one aboard does either".
      buttons show the lower level; if it soaked it all, no buttons and a note saying so.
- [x] ✅ **Chase Scene** — agent live check, 2026-09-13: + Add Vehicle, pick Toyota Elite → Bruce Lee
      and SWAT Team Member listed, matching the vehicle's roster. Original step:
      **Chase Scene:** pick the vehicle for a participant → its passengers are already listed.
- [x] ✅ **TODO 101** — Essence working as expected after re-import (maintainer, 2026-09-13). Original step: **TODO 101, re-import:** delete the import macro, reload, re-import the troll → Essence **5.12**;
      press **↺** → it **stays 5.12** (was 5.29). The CyGun Shotgun's sheet shows 0.88 (base 1.1), Alpha.
- [x] ✅ **TODO 108** — agent live check, 2026-09-13: the election keeps *+2 to their TN* through a
      blur and a re-render, and resolution rolled TN 5 / TN 6 (both +2). See [#108](#108).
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
- [x] ✅ Attribute Boost on an adept troll (if one is to hand) — the dermal +1 must not block it. **Live 2026-12-02**: a troll adept's Body boost, no cyberware warning, TN off base Body 6, Body 7 → 8.

### Known, not fixed here

- Characters **already imported** before this branch keep their human-rated attributes. There
  is no way to tell an allocation from a finished rating after the fact, so there is no
  migration: re-import, or add the Racial Modifications Table (SR3 p.56) by hand.
- Dermal armor must not count for healing (p.283). There is no healing flow yet; the one
  planned in [#76](#76) reads `body.base`, which never carries the dermal point. A Body roll
  from the sheet does include it.
- Implant armour ([#75](#75)) ignores M&M p.33's reduction for characters with three or more cyber
  replacements, and cyberlimb body plating — the GM adjusts via the item's override boxes.
- Vision is detected by item NAME ([#99](#99), [#36](#36)) — the [#18](#18) gap — so it is a
  pre-selection the GM can change, never a locked value. Worn goggles are not detected.

<a id="94"></a>

## 94. ✅ GM-initiated attack shows no GM difficulty modifiers — **DONE 2026-09-13** (`fix/racial-mods`, awaiting the Foundry check in [#93](#93))

**Resolved as a design change, not a bug.** The maintainer did not remember the setting, and
wants the window when the GM attacks a player — *"it helps when I'm figuring out what my
difficulty is when attacking a player."* The default `player` mode keyed on **who asked**
(skip whenever the requester is a GM); it now keys on **who is involved**: the window opens when a
player attacks **or** when the GM attacks a player's character, and skips only NPC against NPC.
The stored key stays `player`, so existing worlds keep their choice and simply get the new
meaning; the setting's labels and hint were rewritten to match.

`SR3EQuery.gmWindowOpens(mode, { requesterIsGM, playerInvolved })` is the pure rule, and
`SR3EQuery.isPlayerCharacter(actor)` decides "a player's": an assigned character or an **explicit**
Owner entry for a non-GM user. ⚠ **Not `actor.hasPlayerOwner`** — that counts `ownership.default`,
so in a world whose Actors default to Owner every goon would read as a PC and the NPC-vs-NPC skip
would vanish (the same trap `deciderFor` documents). Ranged already sent both actors' uuids;
melee's negotiate payload now carries `atkUuid`/`defUuid`. Tests in
`tests/attack-negotiate.test.mjs`; mutant `gm-window-skips-gm-attacking-pc`.

The report as written:

**Observation only — not investigated** (reported mid-combat). When the GM initiates an attack,
the GM difficulty-modifier window does not appear.

⚠ **Triage: probably [#50](#50)'s by-design behaviour, not a new defect.** `gmApprovesTN`
defaults to `'player'`, which skips the GM window when the *requester is a GM*. The fix in play
is Configure Settings → **"Always, including GM attacks"**.

**Confirm after the session:** what `gmApprovesTN` was set to. If it was already "Always", this is
new — note whether the attack was ranged or melee, and whether the attacker was an NPC or a PC.
If it was the default, close this as a duplicate and consider whether the default is wrong for
this table.

<a id="95"></a>

## 95. ✅ Wilderness Survival shows up as a knowledge skill — **reported in play 2026-09-11** — **DONE 2026-09-13** (`fix/racial-mods`)

**Status 2026-09-13.** Both Survival fixes are in (`fix/racial-mods`): the importer (commit
`0ae4ad4`) and **Survival skills** now counting as an active category (`886740c`, cited to
*Target: Wastelands* p.105). Verified offline against the reported troll's own export — all six
of its active skills now import as active, Wilderness Survival under *Survival skills*.
**Matrix skills — decided 2026-09-13: ACTIVE** (maintainer's call). Computer is an Active
Technical skill in core (SR3 p.88) and heads the Matrix sourcebook's *Active Skills* (p.24);
Cybercombat, Hacking and Programming are Matrix Defragged's (not in the library) but are the skills
a decker rolls to act. Moved into `ACTIVE_SKILL_CATEGORIES`. Existing characters' Matrix skills
move to the Active section on their own — `skillTypeForCategory` reads the category first — and
karma now charges the active rate (Computer 5 on INT 5: 7, was 5). Nothing already bought changes.
Asserted in `tests/martial-arts.test.mjs`.

The diagnosis as written at the time (causes 1 and 2's Survival half are both fixed):

**Observation only — not investigated** (reported mid-combat). Wilderness Survival appears among
the character's **knowledge** skills rather than the active skills.

**Triage: new** — no existing entry mentions it.

### Diagnosed 2026-09-11 — two causes, one fixed

Reproduced by running the real importer macro offline against the player's own troll export.
**Five of the troll's six active skills imported as knowledge** — Shotguns 6, Gunnery,
Car, Demolitions and Wilderness Survival — not just the one reported.

**1 — The importer (FIXED on `fix/racial-mods`).** Every active skill also has a *Background
knowledge* twin of the same name — that is RAW, SR3 p.90: *"Each Active Skill has a corresponding
Background Skill."* The importer looked names up in a map that kept only the LAST category per
name, and Background knowledge comes late in the config, so each of those skills landed there.
It now picks the entry whose skill type matches what the export says the skill is. The same
change routes knowledge prefixes to their categories (`ST:` Street, `SV:` Survival, `SF:` System
familiarity… — the generator's own nine), fills a missing attribute from the config entry, and
drops the generator's `weapon->` placeholder instead of importing it as a specialisation.

**2 — The sheet's classifier (Survival FIXED; Matrix still needs a decision).** `ACTIVE_SKILL_CATEGORIES` in
`config.js` omits two categories, so anything filed in them reads as KNOWLEDGE everywhere — the
sheet's sections and karma pricing, not just import:
- **Survival skills** — Wilderness Survival (`twl.105`) and Riding (`tss.17`). The generator
  treats this as an active category, and keeps `BK:Wilderness Survival` as a separate background
  skill, so this one is clear. **Confirmed from the book** — *Target: Wastelands* p.105, supplied
  by the maintainer (the library copy has no text layer): *"Wilderness Survival (Willpower) —
  This Active skill governs a character's proficiency in surviving the outdoors…"*, default
  Willpower attribute, specializations Forest, Mountains, Desert, Jungle, Polar *"or appropriate
  wilderness terrain type"*. No Background version is printed; `BK:Wilderness Survival` exists
  only through SR3 p.90's general rule that every Active Skill has one.
- **Matrix skills** — Computer, Cybercombat, Hacking, Programming. Computer is an active
  Technical skill in SR3 core (p.88); the other three are Matrix Defragged's and cannot be checked
  against a book here.

~~Even after fix 1, Wilderness Survival imports as active but under *Technical skills*, because
its real category does not count as active.~~ Fixed by `886740c`.

<a id="96"></a>

## 96. ✅ Rollable Tables GM tools pre-check every actor — **DONE 2026-09-12** (`fix/racial-mods`)

**Two tools did it:** **Session Rewards** and **Chunky Salsa**. Both now open with nobody ticked.
Session Rewards gains an **All** box for the usual whole-party award. Chunky Salsa keeps its
ticks only when the **grenade flow** opens it with the actors the blast actually caught
(`opts.actorIds`) — that list is not "every actor", it is the answer. Both warn when posted with
no one ticked, since that is now a likely slip rather than an intent. (Barrier Damage, Falling
Damage and Escape Artist pick one actor from a dropdown and had no checkbox list.) The combat
tracker's *Begin Encounter* dialog also pre-ticks, deliberately left: it lists only combatants
already added to the fight.

The report as written:

**Observation only — not investigated** (reported mid-combat). The GM tools on the Rollable
Tables sidebar open with **every actor already checked** in their target lists. They should
start with **nothing checked**, so the GM opts actors in rather than having to untick everyone
who isn't involved.

**Triage: new** — no existing entry. The only related note is #81's description of Session
Rewards as "a checkbox list of every live PC", which records the list, not the default.

**To check after the session:** which tools have a multi-actor checkbox list (Session Rewards,
Chunky Salsa, Barrier Damage, …) and whether any should keep a pre-checked default. Session
Rewards is the arguable case, since a reward usually goes to the whole party.

<a id="97"></a>

## 97. ✅ Cannot drag equipment from a compendium onto a character sheet — **reported in play 2026-09-11, FIXED 2026-09-13** (0.5.2)

**Investigated live (test world, 2026-09-13).** Dragging ITEMS from a compendium already worked —
firearms, armour, cyberware, melee, onto any part of the sheet, as the GM **and** as Player2. What
failed, failed **silently** (the error only in the browser console):
- **A damaged compendium entry.** This install carries one malformed duplicate with a null `_id` in
  **74** packs (e.g. a second "Streetline Special" in `sr3e-sr3-firearms`) — the drift CLAUDE.md
  *Pack integrity* describes. It cannot be resolved, and core then read `.documentName` off null.
  Worse in the actor packs: **every** document in this install's vehicle, drone, IC, agent and host
  packs loads with `_id: null` (the repo's copies are clean — 31/31 drones carry ids), so drops that
  relied on the document's own id could not find it.
- **A vehicle or drone** — an ACTOR, which core's `_onDropActor` ignores.

**Fixed** (`SR3EActorSheet._onDrop` / `_onDropDocument` / `_onDropActor`): a failed drop now TELLS
the person ("That entry could not be read — it looks like a damaged duplicate. Use the other copy…
GM: `npm run packs:check`"); a dropped vehicle/drone is deployed from the compendium (or linked from
the world) to that character through the GM, as "Add a Vehicle" does, taking the id from the drag
data's uuid rather than the document; a dropped character says it cannot be added. Live-checked:
the broken entry now warns; a Mesametric Kodiak dropped from `sr3e-r3-drones` is created, linked,
not a template, and shows on the Vehicles tab. Source checks in `sheet-invariants.test.mjs`.

**Still to do (not code):** clean this install — `npm run packs:check` then `npm run packs:fix`
with Foundry closed; and run `node tools/check-packs.mjs <path>` against the **prod** install if the
report came from there. Prod installs from GitHub, whose packs are clean, so it should pass.

The original report follows.

**Observation only — not investigated** (reported mid-combat). Dragging equipment from a
compendium onto a character sheet does not add it.

**Triage: new** — no existing entry covers dropping items on the character sheet.

**To check after the session:** which item types fail (all equipment, or only some); whether the
drop fails silently or raises an error in the console; whether it fails for the GM, a player,
or both; and whether dragging from the sidebar Items directory behaves differently from a
compendium.

<a id="98"></a>

## 98. ✅ Dwarf resistance to disease and toxins — *SR3 p.56* — **DONE 2026-09-12** (`fix/racial-mods`, awaiting the Foundry check in [#93](#93))

**Built as planned below.** `SR3E.racialSituational` → `SR3EActor.racialSituational` pushes the
dwarf's +2 into `situationalBonuses`; `SR3EActor.toxinResistanceOffer` sums every `toxin` source;
the attribute-roll dialog renders an unticked checkbox, enabled only while **Body** is selected,
and the chat card's label says *"resisting disease or toxin (+N)"* when it was used. Nephritic
Screen and Body Control, inert until now, come along for free. Tests in `racial.test.mjs`, one
mutant. The dialog's DOM wiring has no unit test — it is covered by the #93 checklist.

The plan as written:

> Dwarf — *"Resistance (+2 Body) to any disease or toxin"* (Racial Modifications Table, p.56)

Not modelled. Split out of [#93](#93)'s "known, not fixed here" list, 2026-09-12.

**Decided (maintainer, 2026-09-12): handle it the way Enhanced Articulation is handled** — an
**opt-in checkbox** on the roll dialog, never an automatic bonus. The system cannot tell a Body
Test against a toxin from a Body Test against anything else, so like EA's *"physical use of
Vehicle Skills"* it has to be the roller's call.

### Where it lands

- **The channel already exists.** `derived.situationalBonuses` with situation **`toxin`**
  (`SR3E.adeptSituations.toxin` = *"Resisting toxins or disease"*) is where Nephritic Screen
  (M&M) and Body Control already put their dice. Add a racial source the same way the troll's
  dermal armour is keyed — a `SR3E` table by metatype (`{ dwarf: 2 }`), read case-insensitively,
  pushed into `situationalBonuses` in `_prepareCharacter` with label *Dwarf resistance (SR3 p.56)*.
- ⚠ **Nothing consumes `toxin` today.** The only readers of `situationalBonuses` are melee
  (`counterattack`), dodge and knockdown. So Nephritic Screen and Body Control are equally inert
  right now; this item fixes all three at once.
- **The consumer:** the attribute-roll dialog (`SR3EActorSheet._promptRollOptions`, reached from
  `_onRollAttr`). When the attribute is **Body** and the actor has any `toxin` bonus, show an
  **unticked** checkbox — *"Resisting disease or toxin: +N (Dwarf resistance + Nephritic
  Screen)"* — listing every source, since situational bonuses **sum** (see CLAUDE.md, *Three
  bonus channels*).
- A future drug/toxin flow ([#91](TODO.md#91) notes; the `drug` item type is reference-only) should
  read the same bonus and tick it automatically, the way dodge does for its situation.

⚠ **"+2 Body" means +2 dice on the test, not +2 to the attribute.** Adding it to `body.value`
would raise every Damage Resistance Test, the knockdown test and physical overflow — none of
which the book grants.

<a id="99"></a>

## 99. ✅ Remind the GM which vision the attacker has — natural or cyberware — **DONE 2026-09-12** (`fix/racial-mods`, awaiting the Foundry check in [#93](#93))

**Built.** `detectVision(actor)` and `visionReminder(name, v)` in `SR3ECombatModifiers.js`
(pure, `tests/vision.test.mjs`). The ranged GM window shows a 👁 line under the vision dropdown
for the attacker; the melee GM window shows one per fighter, built on the attacker's client and
sent as text because the melee negotiate payload carries names, not actors. Nothing is
pre-selected — that is still [#36](#36), which can reuse `detectVision`.

Found while building it, and handled:
- **Cat's Eyes** (bioware, **M&M p.64**) give low-light that *"counts as natural, not
  cybernetic"* and, *"like cybereyes"*, cost the racial vision.
- **Only an actual replacement removes racial vision** — `Eyes, Cyber Replacement`,
  `Cybereyes …`, or Cat's Eyes. A lone `Eyes, Low-Light` may be a retinal modification (p.299),
  so both are listed and the line says why natural vision was kept.
- **Thermosense Organs** (M&M p.75) are a heat sense, not vision, and are excluded.
- Every owned cyberware item counts — there is no "installed" flag, the same rule the Essence
  total uses.

The request as written:

Maintainer request, 2026-09-12. The GM's TN window ([#29](#29)) asks for the **Visibility**
condition and which vision the attacker is using, with **nothing pre-selected** and no hint of
what the character actually has. Wanted: a **helper line** beside the vision dropdown, e.g.
*"Tor (troll): natural thermographic"* or *"Kestrel (elf, cybereyes): low-light
(cybernetic) — natural low-light lost"*.

This is a smaller, safer step than [#36](#36): it **informs** the GM rather than choosing for
them. #36 (pre-selecting the dropdown) can build on the same detector later.

### The detector

| Source | Vision |
|---|---|
| Elf, ork | natural low-light (p.56) |
| Dwarf, troll | natural thermographic (p.56) |
| Installed cyberware | low-light / thermographic **(cybernetic)**, matched by name |

⚠ **Cybereyes remove natural vision** — *"loses natural vision enhancements such as low light or
thermographic vision"* (p.299, quoted in [#36](#36)). An elf with cybereyes and no low-light
installed has **normal** vision. The reminder must say so rather than list the natural trait.

⚠ **Cyber vision is the WORSE column** on the Visibility Table (cybernetic first, natural
second, p.111). Name which one applies, because the GM will pick a different row.

⚠ **Cyberware detection is name-matching** — the same gap as [#18](#18). The packs abbreviate
names (see CLAUDE.md, *The packs ABBREVIATE cyberware names*), so match stems (`low.?light`,
`thermo`), and test against what actually ships, including the Mr. Johnson's contacts entries
(`Low Light`, `Thermographic`, `Low Light Vision`).

⚠ **Worn gear** (goggles, glasses with low-light) is out of scope for the first pass. If
included later it is its own column: gear vision reads as **cybernetic** on the table.

Show it in the melee GM window too — melee uses the same table at half value (p.123).

<a id="100"></a>

## 100. ✅ Explain every attribute modifier on hover — **requested in play 2026-09-13, BUILT** (`feature/modifier-tooltips`)

**Built.** `_prepareCharacter` records `derived.attributeSources` — every bonus by name as it is
applied (cyberware, bioware, adept powers with their level, troll dermal armor, Attribute Boost with
its turns left, a running Adrenal Pump or Pain Editor, and on Reaction and Initiative dice the
package p.169 keeps, the one it drops, and move-by-wire's Quickness that skips Reaction). Each chip
on the Attributes tab names its items on hover; the total in brackets hovers the whole breakdown
(`SR3EActor.attributeBreakdown`); Reaction hovers its formula and sources; the armour TN chip names
the armour worn and says Quickness itself is not lowered.

**A display bug it fixed:** the sheet summed its own total from base + adept + cyber + racial, so an
Attribute Boost or a running Adrenal Pump raised the attribute every roll used without the total
changing — and nothing showed a Pain Editor's −1 Intelligence. The total is now the real value, and
those effects have their own amber chip.

Tests: `tests/attribute-sources.test.mjs` — including **base + sources = the value rolled** for every
attribute in five builds; mutant `attribute-hover-says-nothing`. The "4 − 1" from the report predates
TODO 112 (armour no longer lowers Quickness); its chip is now the "+N TN" one.

**Observation, from the TODO 93 test run.** The imported troll's Attributes tab shows Quickness
as **4 − 1**. The −1 is **armour encumbrance** (confirmed by the maintainer — armour equipped
whose higher rating exceeds Quickness), and nothing on the sheet says so. Wanted: *"when you
moused over the modifiers it explained what's going on."*

**Scope — every number the sheet adds to or subtracts from an attribute**, each with a tooltip
naming its source and, where there is one, the rule: armour encumbrance (the armour's name, its
rating against Quickness, the per-2-points rule), cyberware and bioware bonuses (which items),
adept powers, triggered augmentations (Adrenal Pump, Pain Editor), Attribute Boost, and the
troll's dermal armor (already has one — *"Troll dermal armor (SR3 p.56)"*, the model to follow).

Not investigated yet — which of these already carry a tooltip is the first thing to check.

<a id="101"></a>

## 101. ✅ Graded cyberware counts its grade twice — imported OR graded on the item sheet — **DONE 2026-09-13** (`fix/racial-mods`)

**Fixed by grading the BASE exactly once, whoever wrote the item.** The shipped data turned out
to hold three shapes (read from copies of the repo packs): the Mr. Johnson's contacts store the
**base** in `essenceCost` (7 alpha/beta implants, no base field); the item sheet's grade dropdown
and the example Mercenary store the **graded** figure with the base in `essenceCostBase`; the
importer stored the **graded** figure with no base. New `SR3EActor.baseEssenceCost(item)` —
*a stored base wins, else `essenceCost` is the base* — handles the first two with no data
change, and the importer now records the base too (`SR3EActor.importedCyberwareCosts`, in system
code so a fix reaches worlds with an old macro copy: base = EssCost ÷ grade multiplier, cost
likewise, grade renamed to the sheet's *Alpha/Beta/Delta*). The sheet's dropdown now rounds
cyberware the book's way through the same `gradedEssenceCost`.

**Found by its tests, fixed with it:** `gradedEssenceCost`'s round-UP hit binary float noise —
0.2 × 0.8 = 0.16000000000000003 rounded up to **0.17**, so every alphaware eye implant in the
contacts pack cost a hundredth too much, and the troll's 1.10 shotgun came out 0.89. The float
noise is rounded off before rounding up.

⚠ **An implant imported BEFORE this fix** still reads its graded cost as a base — re-import, or
pick its grade again on its sheet (which records the base). Delete the import macro and reload
first, as ever. Tests in `tests/essence.test.mjs`; mutant `essence-grades-the-graded-cost`.

The finding as logged:

**Observation, triaged but not fixed** (found mid-test). The imported troll read Essence **5.12**;
pressing the Essence **↺** (clear the recorded loss, follow installed cyberware) moved it to
**5.29**. **5.12 is correct.**

The troll's one implant is an **alpha** *CyGun Shotgun (ShtG)(CYB)*, mm.41:
- Base Essence **1.10** (the generator's own `Cyberware.json`).
- Alpha ×0.8 → **0.88** — the export's `EssCost` is **already graded** (its `Cost` 2400 is likewise
  the base 1200 × 2).
- The importer stores that 0.88 as `essenceCost` **and** sets `grade: 'alpha'`, so
  `SR3EActor.gradedEssenceCost` discounts it again: 0.88 × 0.8 = 0.704 → rounded up **0.71** →
  Essence 5.29. The recorded `essence.lost` (0.88) was right; the installed sum is wrong.

### ⚠ Wider than the import — two designs disagree about what `essenceCost` holds

- **The item sheet's grade dropdown** (`SR3EItemSheet`, the grade-change handler) treats
  `essenceCost` as the **graded** cost: picking Alpha writes `base × 0.8` into `essenceCost`
  and keeps the original in `essenceCostBase` (same for `cost`/`costBase`, availability, and
  bioware's `bioIndex`/`bioIndexBase`).
- **`SR3EActor.installedEssenceCost`** (TODO 86) treats `essenceCost` as the **base** cost and
  runs it through `gradedEssenceCost(essenceCost, grade)` — applying the grade a second time.

So **every** graded implant is discounted twice once Essence follows installed cyberware — not
only imports. The importer is simply one more writer of the graded value.

**Suggested fix (a design call, after the run):** make `installedEssenceCost` grade the BASE —
`essenceCostBase` when set, else `essenceCost` with `grade` Standard — i.e. treat
`essenceCost` as the book's graded figure everywhere, which is what the sheet shows and what the
generator exports. Then have the importer fill `essenceCostBase` (EssCost ÷ multiplier) so the
dropdown keeps working. Asserted in `tests/essence.test.mjs` alongside TODO 86's rounding rules.
⚠ Keep `grade` either way — salvage value (CLAUDE.md, *CyberwareData.grade is kept*).

**Earlier fix direction (import only, superseded by the above):** the importer should store the implant's BASE cost (EssCost ÷ the grade
multiplier, or look the base up), keeping `grade` — the grade must survive for salvage (see
CLAUDE.md, *CyberwareData.grade is kept for more than this*). Check the same for `Cost`, and for
bioware Bio Index. Any imported character with graded cyberware is affected, but only once the
↺ is pressed or the recorded loss is otherwise cleared.

**Workaround in play:** type the generator's Essence into the Essence box.

<a id="102"></a>

## 102. ✅ An attribute at 0 rolls as 3 dice, or 1 — never 0 — **DONE 2026-09-13** (`fix/racial-mods`)

**Fixed at the maintainer's request mid-run.** A 0 is now shown and passed through as 0 in the
roll button, the dropdown, the pool box (`min="0"`) and the Roll callback; `rollPool` refuses it
with *"dice pool is 0"*. The default 3 remains only for a value that is not a number at all.
**And an illegal rating is flagged:** Body, Quickness, Strength, Charisma, Intelligence or
Willpower below 1 turns its block **red** with a ⚠ and a tooltip citing SR3 p.55 — shown, never
corrected. Magic, Essence and Reaction are never flagged (they *"follow their own rules"*, and
Magic 0 is every mundane character). Source-level checks in `tests/gm-tools.test.mjs`.

The finding as logged:

**Observation, triaged but not fixed** (found mid-test). The imported troll's Charisma is **0**
(stored correctly — the schema allows it). Clicking Charisma's roll icon opens the dialog with
**3** dice; switching the dropdown away and back shows **1**. Neither is the character's 0.

- **3** — `SR3EActorSheet._onRollAttr` treats `!val || val < 1` as a missing attribute and
  substitutes 3 ("using default"). Pre-existing, not this branch. The worse of the two: a player
  rolls three dice they do not have.
- **Magic 0 shows 1 too** when picked from the dropdown (confirmed in the run) — the same floor;
  it is the ordinary case for every mundane character, so this is not only about illegal builds.
- **1** — the attribute dropdown wiring added for TODO 98 on this branch does
  `parseInt(dataset.val) || 1`, so 0 becomes 1.

**Fix:** show the real value, 0 included, in both places, and let `rollPool` refuse a 0 pool as
it already does (*"dice pool is 0"*). Keep the default only for an attribute that is genuinely
MISSING (undefined), which is what that fallback was written for. Check the other callers of
`_promptRollOptions` for the same floor. (The 0 itself is an illegal build — see TODO 93's check 1
note: a Mental Attribute may not be below 1, SR3 p.55 — but the dialog must still tell the truth.)

<a id="103"></a>

## 103. ✅ Essence box should change colour below 1 — **DONE 2026-09-13** (`fix/racial-mods`)

**Built.** `SR3EActor.essenceState(value)` → `ok` / `low` (0 < E < 1) / `dead` (E ≤ 0); the sheet's
Essence block gets `essence-low` (amber border and ground, ⚠ on the label — the number was already
amber, so the block is what changes) or `essence-dead` (red, like an illegal attribute), and its
tooltip quotes the books. Shown, never enforced. Tests: `essence.test.mjs` (both boundaries), two
mutants (0 read as low; 1 read as low), `sheet-invariants`, and `tests/e2e/player-sheet.spec.mjs`
(Player2's screen goes amber at 0.5, red at 0, clear above 1 as the GM changes it). Looked at in
the Browser pane: both states read clearly.

**The book check:** the drug requirement is **not** a below-1 rule. Core p.55 — Essence *"may be
less than 1. An Essence of 0 means you're dead."* M&M p.50 — at 0 or less *"the spirit slips away
and the body dies"*; cybermancy (a delta clinic, M&M p.54) keeps a cyberzombie alive with implanted
auto-injectors of drugs. So drugs belong to Essence 0 or less *via cybermancy*, and the tooltip says
that instead of "below 1 needs drugs".

The request as logged: *"we may want the essence box to change colors
when it's below 1, since then you need drugs to keep your soul attached to your body."*

Same idea as TODO 102's red highlight for an illegal Physical/Mental rating, but Essence has its
own thresholds, so it needs its own states:
- **Below 1** — legal (SR3 p.55: Essence *"cannot be lowered to 0 or less, though it may be less
  than 1"*) but dangerous: a warning colour.
- **0 or less** — *"An Essence of 0 means you're dead"* (p.55): the red/danger state.

⚠ **Check the book before citing the drug requirement.** The maintainer's reading is that a
character below 1 Essence needs drugs to stay alive; the source (likely Man & Machine) has not
been checked here, and the tooltip should quote it with a page rather than paraphrase.

Also noted in the same run: Reaction's and Essence's numbers render in **yellow** — probably the
existing styling for the three "special" attributes (the Magic/Essence/Reaction blocks), not a
defect. Confirm when this is built, since the new colours will sit on top of it.

<a id="104"></a>

## 104. ✅ Art for the vehicles — **requested during the TODO 93 run, 2026-09-13** · superseded by #257 (954715d2)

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

## 106. ✅ The Driving Test gave a VCR twice the modifier the book does — **DONE 2026-09-13** (`fix/racial-mods`)

**Fixed.** The Driving Test's *Using VCR* is now **−VCR Rating** (p.134-135). **Crash mode** no longer
borrows the Driving Test's rows at all: the Crash Test has its **own table** (p.148 — vehicle
damage, terrain −1/0/+2/+4, vehicle speed vs the driver's Reaction via the new pure
`SR3EActor.crashSpeedModifier`) and **no VCR row**; per p.147 a rigger instead adds Control Pool
dice up to the skill, which crash mode puts in the pool. CLAUDE.md's two ×2 claims corrected.
Tests in `gm-tools.test.mjs`.

The finding as logged:

**Found while answering a question mid-run; not fixed.** SR3 has **two** VCR target modifiers and
`SR3EVehicleSheet.runDrivingTest` uses the wrong one for a Driving Test:

| Test | VCR modifier | Source (core, printed pages) |
|---|---|---|
| **Driving Test** | **−VCR Rating** | Driving Test Modifiers table p.134 (*"Rigger in Control −VCR Rating"*), and its worked example p.135: *"Rigger in control (VCR Rating 1) −1"* |
| Vehicle combat / positioning / ramming / crash tables | **−(VCR Rating × 2)** | pp.141-144 (*"Driver has VCR implant −(VCR Rating x 2)"*) |

The dialog's *Rigger — VCR Rating* select offers `-vcrRating * 2`, so a VCR 2 rigger gets −4 on a
Driving Test where the book gives −2. CLAUDE.md's Driving Test section repeats the ×2 ("VCR
−2×rating") and must be corrected with the code.

⚠ **The Crash Test reuses this dialog** (TODO 74, crash mode). Check which table governs the
Crash Test's VCR modifier — the ×2 tables sit in the crash/impact pages — and give crash mode the
right one rather than flipping both. Also check the other VCR sites for the same confusion: the
Chase Scene's action dialogs, and CLAUDE.md's *"TN −2 per VCR level on all skill tests"* under
vehicle initiative. Pure helper + a test pinned to the p.135 worked example.

<a id="107"></a>

## 107. ✅ No visible way to remove a vehicle from a character sheet — **DONE 2026-09-13** (`fix/racial-mods`)

**Fixed.** The Vehicles tab has a **✕** beside VCR / RCD / Auto: *"Remove this vehicle from X. The
vehicle itself is not deleted"*. It clears the vehicle's pilot and control mode — directly for an
owner, otherwise through the GM's `sr3e.vehicle.link` with an empty driver, which now clears the
mode too and **grants no ownership** on an unlink (the grant exists so a newly LINKED vehicle
rolls). **Auto keeps its meaning** — in this system Auto is "no pilot" (the combat tracker labels
a pilotless vehicle *Auto*, and initiative branches on it), so it still removes the vehicle from
the list; it now says so in its tooltip.

The report as logged:

**Observation only — not investigated.** The character sheet shows no control for removing a
linked vehicle. Selecting **Auto** (the control-mode button) does remove it — so the unlink
exists, but only as a side effect of a button whose label says something else.

**Triage: new** — TODO 71 covers *adding* a vehicle (`sr3e.actor.create`, `sr3e.vehicle.link`);
nothing covers removing one.

**To check after the run:** whether Auto removing the vehicle is intended (it may clear
`driverActorId` as part of handing control to the autopilot, which would drop the vehicle from a
list keyed on "vehicles I drive"), and add an explicit, labelled unlink on the Vehicles tab. The
unlink writes the VEHICLE's `driverActorId`, so it may need a GM route like `sr3e.vehicle.link`
for a player who does not own the vehicle (CLAUDE.md, *Creating documents*).

<a id="108"></a>

## 108. ✅ The melee Reach election does not keep its choice — **FIXED 2026-09-13, confirmed live**

**Live check (agent, 2026-09-13):** melee card Troll Street Dealer (reach 2) vs SWAT Team Member
(0). The select renders styled, reading *−2 to my TN*; picked *+2 to their TN* by mouse and
keyboard → it **shows and keeps** that choice, through a blur and a forced re-render of the
message. Submit + *Resolve now* → attacker rolled **TN 5** (3 + 2), defender **TN 6** (4 + 2),
i.e. the election reached resolution. Test messages deleted.

**Likely cause, fixed without a live repro.** No code writes to that dropdown, and the corner
draft code records it like any field. What differed: the two-corner cards styled their **text
boxes** (`.sr-melee-corner input` — background, colour, border) and gave their **`<select>`s
nothing**, so a dropdown fell back to Foundry's defaults — on the dark chat card its closed state
read **blank** while its browser-drawn list still showed the options. Every corner `<select>`, on
every two-corner card (`[data-corner-role] select`), is now styled like the text boxes, and the
first option is explicitly `selected`. ⚠ **Confirm after F5**: pick *+2 to their TN* and it should
stay visible. If it still blanks, the cause is elsewhere and this entry reopens.

The report as logged:

**Observation only — not investigated.** Troll (club, Reach 2 with natural Reach) attacking Bruce
Lee: the troll's corner of the melee card shows the **Reach 2** election dropdown with its two
options (*−2 to my TN* / *+2 to their TN*), but after picking one the dropdown **goes back to
blank**.

**Triage: new.** The election is `sr-melee-atk-reach` / `sr-melee-def-reach`, read at resolution
by `handleMeleeRoll` (CLAUDE.md, *Reach is a DIFFERENTIAL*). Unsubmitted corner edits are meant
to survive card re-renders through `_cornerDrafts` (CLAUDE.md, *Two-corner cards*) — whether that
covers this `<select>`, and whether "blank" means no option selected at all, is the first thing to
check. Also confirm whether the choice still reaches the result even though the control shows
blank, and whether it matters who is viewing (GM vs the troll's player).

**Details from the maintainer, 2026-09-13:** seen **as the GM** (the troll is an NPC, so the GM
owns that corner), and the dropdown goes blank **as soon as an option is picked** — not later,
when the other side submits. So it is not a re-render from the card updating; look at the
change handler on the select itself.


<a id="109"></a>

## 109. Cyberware, bioware and Attribute Stress — **rules not implemented** (M&M p.124-131) ✅ 2026-09-16, `feature/0-6-rules`

> **Built 2026-09-16** (0.6), to the shape this item proposed. Rules: `scripts/data/stress.mjs`; the
> dialog, writes and card: `scripts/SR3EStress.js`.
> - **Fields:** `stress` on cyberware (0) and bioware (**1**, the book's permanent starting point),
>   `integrity` for a cyberlimb's Integrity Enhancement, and `system.attributeStress` on the actor.
> - **⚙ Apply Stress** on the Cyber tab (GM only): pick an implant or an Attribute, roll 1D6 ÷ 2 or
>   type the points, and it posts a card with the new total, its Stress Level and the test.
> - **The Stress Test** — dice by grade (cyberware 1/2/3/5, bioware 1/2/4, an Attribute half its
>   unaugmented rating), TN = **the new total**, −Integrity, +a bioware boost. One success avoids
>   failure. At Deadly there is no button: it fails outright.
> - ⚠ **The 1D6 ÷ 2 does not explode** (*"the Rule of Six does not apply to this roll"*), so it is
>   rolled plainly; the Stress Test is an ordinary Success Test and goes through `rollPool`.
> - ⚠ **Nothing is automated.** Wound effects are the GM saying what a wound did, so the soak card does
>   not reach in — `Stress.woundEffects(highestDie, boxes)` is there when the GM wants the book's own
>   answer (p.126).
> - The p.126 worked example (Leggy) is asserted end to end in `tests/stress.test.mjs`.
> - **For the maintainer:** 1D6 ÷ 2 **rounds down**, so a 1 inflicts nothing. M&M never says which way.
> - **Not built here:** Stress Maintenance and repair (p.130-131), bioware malfunction thresholds, and
>   the surgery options that change the dice (Fragile/Rugged, p.148). The field and the level are in
>   place for all three.

**Filed 2026-09-13** at the maintainer's request, from a search of the PDF library for
cyberpsychosis (none of the searchable books has such a rule — see [#110](#110)/[#111](#111) for the
two nearest). Stress is the *foundation* both of those need, so it comes first.

**What the book has** (*Man & Machine*, all verified against the PDF text):
- **Stress Points** mark wear and damage on an **implant** or an **Attribute** (p.124). New
  implants start at 0; **used cyberware starts with 1D6 ÷ 2 permanent** Stress, bioware with 1.
- **Stress Level** (p.126): 1-2 Light · 3-5 Moderate · 6-9 Serious · **10+ Deadly = automatic
  failure**.
- **Stress Test** (p.126), every time Stress is taken: dice by grade — cyberware Basic 1 · Alpha 2 ·
  Beta 3 · Delta 5; bioware Cosmetic 1 · Basic 2 · Cultured 4; an Attribute rolls
  ½ unaugmented. **TN = current Stress total** (− cyberlimb Integrity Rating; + the boost for a
  bioware-boosted Attribute). **One success** avoids failure; none = the system/Attribute fails.
- **Wound effects** (p.126-129): on a Damage Resistance Test, the highest die compared with the
  boxes of damage decides whether an implant or Attribute is hit — 1D6 ÷ 2 Stress, then a Stress
  Test. Electrical damage automatically affects cyberware (p.127).
- **Removal** of cyberware costs the implant 1D6 ÷ 2 Stress (p.147, already quoted in CLAUDE.md's
  *Essence is permanent*).
- **Repair** (p.130-131): cyberware via maintenance/surgery; bioware and Attributes heal; an
  implant's Stress **never drops below 1** once taken; some becomes permanent. Therapeutic surgery
  p.147.
- Bioware **malfunctions by Stress Level** (thresholds per item).

**Nothing exists yet** — no Stress field on any item or attribute (grepped 2026-09-13).

**Shape, when built** (a proposal, not decided): a nullable-free `stress` NumberField on
cyberware/bioware items and per-Attribute; a pure `SR3EActor.stressTest({grade, type, stress,
integrity, boost})` → dice + TN, and `stressLevel(points)`; show Stress on the Cyber tab with the
level; a **GM-invoked** "Apply Stress" (1D6 ÷ 2 + the test) rather than automating wound effects —
the ethos is that the GM decides what a wound did. Wound-effect detection could come later as an
offered button on the soak card. Unit tests pinned to the p.126 Leggy example (reaction enhancer
3 Stress → 1D6 vs TN 3; nephritic screen 3+1 → 2D6 vs TN 4; Reaction ½ unaugmented vs TN 3).

⚠ **Data-model change** — needs a full Foundry restart. The contacts pack's cyberware would need
the field too (packs are not migrated; see *World migrations*).

<a id="110"></a>

## 110. Move-by-wire's TLE-x — **rules not implemented** (M&M p.60) — needs [#109](#109) ✅ 2026-09-16, `feature/0-6-rules`

> **Built 2026-09-16** (0.6), on #109's Stress. Rules: `scripts/data/move-by-wire.mjs`.
> - **The Automatic Stress Table** — 1 Stress every 6 / 4 / 2 / 1 months at ratings 1-4 — is shown on
>   the Cyber tab beside the system, with the reminder that it lands on **Quickness AND Reaction** and
>   that only therapeutic surgery removes it.
> - **The TLE-x test is offered** on the Stress card whenever the system, Quickness or Reaction takes
>   Stress: unaugmented Willpower against **rating × 2**. Failing it is what gives TLE-x.
> - **`system.tlex` = `{ has, surgeries }`.** The GM marks or clears it on the Cyber tab; clearing
>   counts a brain surgery, and the third is refused with the book's words — *"it can only be done
>   twice"* — at its Correct Failure TN 8.
> - ⚠ **Every effect is situational and stays the GM's.** The book scopes them to *"important social
>   situations"* and *"circumstances that the gamemaster deems dangerous or tactically crucial"*, so
>   the sheet states −1 Charisma, +2 Perception TNs, −2 Initiative and −1D6 Reaction, and applies none
>   of them to a roll. Same precedent as the Charging Attack's declared movement.
> - **Not built:** CCSS (p.60) — the seizure syndrome a failed system causes. It ends the character's
>   move-by-wire permanently and its aftermath is *"at the gamemaster's discretion"*, which is a
>   narrative call with no dice to hang on it. Raised nowhere; it is one paragraph of GM text.

**Filed 2026-09-13.** Move-by-wire's attribute bonuses are implemented (CLAUDE.md, *Move-by-wire*);
its **side effect** is not:
- Each time the system takes **Stress**, the character makes an **unaugmented Willpower Test, TN
  (move-by-wire rating × 2)**. Failure → **TLE-x**: *"feelings of alienation and loss of his sense
  of self"*.
- Effects: **−1 Charisma and all Charisma-based skills** in important social situations; and, in
  circumstances the GM deems dangerous or tactically crucial, **+2 to Perception target numbers,
  −2 Initiative and −1D6 Reaction**.
- The same page gives move-by-wire **automatic Stress** (the *Automatic Stress Table*), applied to
  **both Quickness and Reaction**, removable only by therapeutic surgery (p.147).

**Depends on #109** — there is no Stress to trigger the test until that exists. The flag itself is
cheap: a per-actor `tlex` state (or a status effect) plus a pure rule for the test; the situational
modifiers are GM-judged, so they belong in the GM's TN window as an offered row (like vision), not
applied automatically.

⚠ Rating 3/4's forced extra Complex Action is a separate, known gap (TODO 48).

<a id="111"></a>

## 111. Chronic Dissociation Syndrome — cyberzombies — **rules not implemented** (M&M p.59) ✅ 2026-09-16, `feature/0-6-rules`

> **Built 2026-09-16** (0.6). Rules: `scripts/data/cyberzombie.mjs`.
> - **The prerequisite is done: Essence can go below 0 — for a cyberzombie and nobody else.**
>   `essenceValue` keeps the negative when `system.cybermancy.is` is set, the sheet's box opens its
>   floor, and `essenceState` returns **`cyberzombie`** rather than `dead`, since saying "dead" is
>   wrong in the one case the state exists for.
> - **The CDS table is pinned row by row** (`cdsTest`), including *"-3.51 or lower … 8; +1 … for every
>   additional -0.5"* — the open-ended row had to be matched separately, or the extension is
>   unreachable, which is exactly the bug the first draft had and the test caught.
> - **⚰ on the Cyber tab (GM):** mark a cyberzombie, 🎲 CDS check (Willpower against the table, with
>   the interval stated), and mark or clear CDS. The card says what failing costs — *"cannot initiate
>   action, only react"*, +4 Perception, +3 everything else, dead in 3 + Willpower weeks — and applies
>   none of it.
> - **Treatment and cancer are pure helpers**, stated on the sheet: the delta-clinic Spell Resistance
>   (8), easier by 1 each repeat, ⚠ where **succeeding kills**; recovery of a week less a day per
>   Willpower success; and the operation's 2D6 cancer roll with its Body and symbiote modifiers.
> - **Scheduling is not modelled** — "every N months" is campaign time this system does not track. The
>   interval is shown and the GM rolls when it is due, as the item proposed.

**Filed 2026-09-13.** The nearest thing the books have to "cyberpsychosis", and it applies **only
to cyberzombies** — characters kept alive at **Essence 0 or less** by cybermancy (M&M p.50-54).
- The GM makes periodic **Willpower Tests**; frequency and TN come from the *Chronic Dissociation
  Syndrome Table* by Essence: 0 to −0.50 every 6 months TN 3 · −0.51 to −1.00 TN 4 · −1.01 to
  −1.50 TN 5 · −1.51 to −2.00 every 4 months TN 5 · −2.01 to −2.50 TN 6 · −2.51 to −3.00 every 3
  months TN 6 · −3.01 to −3.50 every 2 months TN 6 · −3.51 or lower every 2 months TN 8, +1 per
  further −0.5. Cybermantic Willpower modifiers apply; short-term magical ones do not.
- **Failure:** the character *"is lost to the world"* — can only react, never initiate; **+4 to
  Perception Tests, +3 to all other tests**; dies in **3 + Willpower weeks**.
- **Treatment:** only a cybermancer, in a delta clinic — Spell Resistance (8) Test, where
  *success* kills; TN drops by 1 (min 2) each repeat; recovery speed by Willpower (6).
- Same section: a **cancer** roll at the cybermancy operation (2D6 < 2 × |Essence| → cancer in
  10D6 months, fatal in 4 + 1D6 weeks), adjusted for Body and symbiotes.

⚠ **Prerequisite: Essence below 0 cannot be stored today.** `SR3EActor.essenceValue` returns
`Math.max(0, …)` and the sheet's Essence box has `min="0"`, so a cyberzombie reads as exactly 0.
Lifting that floor is part of this task — and `essenceState` (TODO 103) already treats ≤ 0 as
`dead`, which a cybermancy flag would need to relabel (*cyberzombie*, not *dead*).

**Shape, when built** (proposal): a `cybermancy` flag on the actor; a pure
`SR3EActor.cdsTest(essence)` → `{ months, tn }` from the table, unit-tested row by row; a
GM-only "CDS check" button when the flag is set; the CDS state as a status effect whose +4/+3 the
GM applies. Scheduling (every N months) is campaign time the system does not track — show the
interval, let the GM roll.

<a id="112"></a>

## 112. ✅ Only one armour item can be worn — a coat and a helmet together is legal — **FIXED 2026-09-13** (`fix/armor-and-stacks`)

**Fixed.** Any number of pieces are worn (a per-item `worn` flag; the old `equippedArmor` field is
still honoured, so the importer and the Chrome Threat macro need no change). `SR3EActor.layeredArmor`
applies p.285 — best piece + half the next per type, helmets/shields added in full — and feeds
`armorRatings`, so the soak card and the Armor tab agree. **Behaviour change:** armour now costs
**Combat Pool dice** (the book's rule) instead of lowering Quickness, which also used to cut
Reaction; layering (2+ body pieces) adds +N TN to Quickness tests and Quickness-linked skills,
pre-applied in the attribute/skill roll dialogs and in ranged attacks. Melee skills are mostly
Strength-linked and do not take it. Tests: `armor-layering.test.mjs` (the p.285 Twitch example,
coat + helmet), 4 mutants, `sheet-invariants`. Checked live in the Browser pane: coat + helmet
6/4 with Combat Pool −1; + vest 7/4, Quickness TN +3 in the roll dialog, Combat Pool −2.
⚠ Not modelled: the movement-rate Quickness reduction (no movement rate in the system).

The report as logged:

**Observation.** A player tried to equip a **Secure Long Coat** and a **military helmet** at the same
time; the sheet will not let both be worn.

**The rule allows it** — *SR3 p.285, Layering Armor*:
- Layering: *"add the rating of the highest-rated piece to one-half (round down) the rating of the
  next highest-rated piece of clothing or armor"* — per armour type (Ballistic and Impact).
- Movement: *"add together the Ballistic Armor Ratings of the armor pieces. Each point by which this
  total exceeds the character's Quickness Attribute acts as a target number modifier to all
  Quickness-related tests"*, and reduces Quickness for movement.
- **Helmets and shields are not layering:** *"When a helmet or shield is used, the armor bonus it
  provides is added to other armor. This does not count as layering, but does count toward
  determining the Quickness penalty."* So coat + helmet = coat's ratings **plus** the helmet's, in full.
- *"Generally, only a jacket or coat can be layered over clothing-style armor"* — guidance, not a cap
  (minimal guardrails: warn, never block).

**Likely cause (not investigated further):** the actor stores a single `system.equippedArmor`
(`ActorDataModels.js`, a StringField — one item id), so equipping a second piece replaces the first.
Every armour reader — `SR3EActor.armorRatings` (soak card, Falling Damage, the Body+armour picker),
flechette, APDS, encumbrance — reads that one item.

**Shape of a fix** (proposal): an `equipped` flag per armour item (or an array of ids, migrating the
old field), a helmet/shield marker on the item, and one pure `SR3EActor.wornArmor(items)` →
`{ballistic, impact, encumbranceBallistic, layered: [...]}` applying p.285 — highest + ½ next per
type, helmets/shields added in full, all pieces summed for the Quickness penalty — that
`armorRatings` then builds on (implant armour, TODO 75, stays additive on top). Unit tests pinned to
p.285's Twitch example. ⚠ Data-model change → full restart; ⚠ `armorRatings` has several callers,
all of which must keep one answer.

<a id="113"></a>

## 113. ✅ Cannot split a stack of items when taking them out of storage — **FIXED 2026-09-13** (`fix/armor-and-stacks`)

**Fixed.** Moving a stack of more than one into or out of storage asks **how many** (default: all).
Part of a stack splits off into a new item; landing on an identical stack already on the other side
merges into it (`SR3EActor.stackKey` — type, name and every field but the count; deliberately
strict). Counts are `quantity` (gear, thrown, projectile) or `rounds` (ammunition). Pure rule
`SR3EActor.planStackMove`, tested in `armor-layering.test.mjs` with a mutant; checked live: 10 stim
patches in storage → take 2 → 8 stored + 2 carried → put back → one stack of 10.
⚠ Stim patches ship in no pack, so the player's were presumably made as **Gear** (which has
`quantity`); a **drug** item has no quantity and still moves whole.

The report as logged:

**Observation only — not investigated** (reported mid-session). A player has **10 grade-2 stim
patches** in storage and wants to take out only one or two. There is no visible way to split the
stack; the whole stack moves or nothing does.

Wanted: take N of a stack out of storage (and presumably put N back), leaving the rest where it was
— e.g. a quantity prompt on the move, splitting into two items that share everything but
`quantity`, and merging back into an existing identical stack rather than duplicating it.

**First things to check when this is picked up:** how the Storage tab moves an item (whole-document
move vs a flag), whether stim patches carry a `quantity` field at all (drug items are reference-only,
CLAUDE.md *Item types*), and whether thrown weapons' `quantity` (which *is* consumed, see *Thrown
weapons / grenades*) should share the same split/merge path.

<a id="114"></a>

## 114. ✅ Reloading counts rounds where the player expects reloads — **reported in play 2026-09-13, FIXED** (0.5.2, `main`)

**Fixed — the book's Ammo Reloading Table (SR3 p.280), which the maintainer chose as the model.**
Clip, drum, cylinder and belt ammunition is counted in **reloads** (pre-filled clips, speed loaders,
belts — `reloads` of `roundsPerReload`) or **loose rounds**, per item; internal-magazine, break-action,
single-shot, arrow and bolt ammunition is loose rounds only. A reload is **swapped**: one is used, its
rounds go in (never more than the gun holds — a 10-round clip in an 8-round gun loads 8 and is gone)
and **the rounds left in the old one are lost** (the maintainer: *"if you swap mags you get the new
amount and lose what was left in the old mag"*). Loose rounds **top up**, and the dialog asks how many
go in this time. What it takes is said on the dialog and the notification — 2 Simple Actions for a
clip, a Complex Action for a speed loader or belt, a Complex Action per (Quickness) rounds loose (2 for
break action) — never enforced (TODO 48). The sheet reads *"6 reloads of 7"*; storage splits and
merges a stack of reloads by its count. Rules in `scripts/data/ammo-stock.mjs` (`AmmoStock`).

**Also found:** `config.js` labelled **`b` "Belt" and `m` "Magazine"**; the book's codes are break
action and *internal* magazine (14 shipped guns are `(b)`, all break-action). Belt feed is now
`belt`. And the reload dialog **offered stock from storage**. Both fixed. Live-walked 2026-09-13
(LIVE-CHECKS.md, *Rounds or reloads*).

**Found while fixing it:** the importer brought the generator's `10-Rnd Clip (Explosive)` (Amount 2)
in with **0 rounds and type Regular** — unloadable with `trackAmmo` on, and the wrong ammunition off
it. It now imports as 2 reloads of 10, Explosive, fed to whichever of the character's guns takes a
10-round reload (the troll's Ares Thunderer, `10(c)`). Migration **0.5.2** converts ammunition
already in a world when its stock is empty in both units and its name says it is a reload
(`7-round cy reload ×6` → 6 reloads of 7, `cy` when the character owns a `7(cy)` revolver); a stock
someone typed is left alone. Names keep their "×6" — renaming is the GM's call.

Tests: `tests/ammo-stock.test.mjs`, the importer (the troll's clips), migrations; mutants
`reload-docks-rounds-for-reloads`, `reload-keeps-partial-clip`, `ammo-name-no-type`,
`swap-keeps-the-old-rounds`, `loose-rounds-swap-instead-of-topping-up`, `b-read-as-belt`,
`loose-rounds-take-no-time`.

The report as logged:

**Observation only — not investigated** (reported mid-session). A player has a **"7-round cy reload
×6"** — six pre-loaded cylinder reloads for a 7-round revolver. They expect:
- the item to show a **quantity of 6** (reloads), and
- each reload of the 7-round gun to take the quantity **down by one** (6 → 5).

Instead the system expects the stockpile to hold **6 × 7 = 42** rounds and docks the **rounds** the
gun takes on each reload.

**Context, not a diagnosis:** that is the documented model today — CLAUDE.md *Ammunition*: the
stockpile is one `rounds` count per ammunition item and *Reload* "subtracts from the stockpile" by
rounds. So this is the model disagreeing with how a table thinks about pre-filled clips, speed-
loaders and cylinder reloads, rather than a slip in the arithmetic.

**To decide when picked up:** whether an ammunition item can be counted in **reloads** (clips / speed-
loaders / cylinders, each holding the magazine size — `c`, `m`, `cy`) as well as in **loose rounds**
(boxes, belts, `internal`/`b`), and what reloading from each does. Relates to [#55](#55) (the ammunition
model before `trackAmmo` defaults on) and [#23](#23) (no ammunition compendium). Stacks can now be split
into and out of storage ([#113](#113)), which should work with whichever unit is chosen.

<a id="115"></a>

## 115. ✅ Walk people through healing — **requested in play 2026-09-13, BUILT 2026-09-13** (`feature/healing`)

**Done — `scripts/SR3EHealing.js`.** A 🩹 **Healing** button on the character sheet (beside the
wound tracks) and in the GM tools list opens a step menu; each step is a small form, then a chat
card in the combat style: an editable Dice / TN roll card, then a result card whose buttons *offer*
each consequence (lower the wound, erase a Stun box, charge the bill, record organ damage, roll the
1D6 tables, roll Magic loss). Nothing is applied until someone clicks. Steps: Stabilize (unit, first
aid, self, trauma patch, Stabilize spell) · First aid (Biotech + the M&M p.136/138 medkit rule — no
Biotech: the kit's rating *is* the skill; with Biotech: its rating adds complementary dice — and the
medkit supplies 1D6, restock 50¥) · Heal/Treat (Spell Pool spent on roll; Drain card) · Does it need
a doctor? · Heal one stage (Healing + Doctoring Tables, stabilization unit −2, organ ×2 / limb ×1.5,
days, minimum lifestyle, the bill) · Permanent damage · Magic loss · Stun recovery. Per-injury
record in the actor flag `healing` (`stabilized`, `magicHealed`, multipliers); cleared when the
wound reaches 0.

**Live-tested 2026-09-13** (Browser pane, mcp-api): every step and every button above, including
an exploding wave at TN 20 carrying `healingContext`. Found and fixed during it: `(1 boxes)`
plurals; the Spell Pool offered on a Heal card was never spent; healing every box by magic left
`magicHealed` set, blocking magic on the *next* injury; "Does it need a doctor?" at Deadly posted a
`TN null` roll (the menu hides it, but an old card's Next button reached it). `tests/healing.test.mjs`
(92 assertions) + 5 mutants.

The original request and rules notes follow.

**Request.** Something that guides a player and GM through the healing process step by step, rather
than everyone reconstructing it from the book at the table. Broader than [#76](#76), which is only
the Wound Table's Body Test; this is the whole flow it would sit in. From the core rules (checked
against the PDF text 2026-09-13):

- **Stun** (*SR3 p.126*): rest completely; roll the **higher of Body or Willpower** against **TN 2**
  (+ injury modifiers); each box takes **60 minutes ÷ successes**. Interrupted rest aborts and the
  re-roll can never beat the first. *"No medical treatment really helps to recover Stun damage, nor
  does any magical spell"* — stim patches only postpone it (Stimulant Patches, p.305).
  Unconscious from Deadly Stun → does not wake until Stun is back to Serious.
- **Physical** (*p.126-127*): the Body Test against the **Wound Table** (Light 2 / Moderate 4 /
  Serious 6), **natural Body only — cyberware gives no benefit**; in combat it costs the next Combat
  Turn. Then first aid / medical care (the *First Aid Table*, the *Biotech Success Test*), the
  *Stages of Healing*, and the *Medical Costs Table* by lifestyle or hospitalisation.
- **Deadly wounds and permanent damage** (*p.127-128*): a **Body (4) Test** (+2 with a trauma patch;
  **dermal armor counts**): 0 successes → a vital organ lost, continuous Biotech care, **double
  healing time**, a transplant, and 1D6 → a permanent Attribute point lost (which also lowers that
  Attribute's Racial Modified Limit); 1 success → an eye or limb lost (1D6 which), +50% healing
  time; 2+ → no lasting damage. Then *Pieces and Parts* / cyber replacements.
- **Magical healing** — Heal/Treat spells and their limits (not re-read here; check Magic in the
  Shadows and core Ch. Magic before building).

**Shape** (proposal): a **Healing** button on the character sheet that asks what happened (Stun /
Physical / Deadly) and walks the right branch — pre-filling the dice from the right attribute
(natural Body where the book says so), the TN from the wound level, the time per box, and the
permanent-damage roll with its tables — posting each step as a chat card the GM can adjust.
**Never applies damage or healing by itself** (ethos); it offers the numbers and the boxes to clear.
Supersedes [#76](#76)'s "what it would take", which becomes one step of this.

⚠ Dwarf toxin/disease resistance and Rapid Healing's `healing` situational dice (TODO 98, TODO 70)
already exist as channels this can read.

<a id="116"></a>

## 116. ✅ Damage Compensators still show damage with *Pain Editor hides wounds from players* on — **reported in play 2026-09-13, FIXED** (0.5.2)

**Two gaps, both fixed.** M&M p.71 checked:
1. **Damage Compensators did NOTHING** — no code read them. *"Subtract the user's level in damage
   boxes from his current damage before determining injury modifiers. Compensators work equally on
   Physical and Stun."* Now `SR3EActor.damageCompensatorLevel` (level via `itemRating` — the pack's
   `Damage Compensators[1..9]` store rating 0) feeds the same offset as Pain Resistance, taking the
   **larger** of the two (M&M p.78: Pain Resistance is *"incompatible with pain editors or damage
   compensators"*). The book's Ace example is a test: level 3, 4 Physical + 3 Stun → Light (+1).
2. **The concealment**: the book itself suggests it — the GM *"might want to track the damage
   suffered… letting the player know that a hit has occurred, but not the severity of it. A
   Perception (6) or Biotech (4) Test could reveal the Damage Level"*. The setting (renamed *Pain
   Editor and Damage Compensators hide wounds from players*) now conceals a character with
   compensators installed — passive, nothing to engage. Live-checked as Player2: 20 boxes hidden, no
   damage buttons, the "?" note; the GM sees the real track and −1.

**Not modelled:** Stress (Serious halves the level, Deadly disables them) — TODO 109.
Tests: `adept-powers.test.mjs` (Ace, the highest set, a typed rating, Pain Editor alongside),
`sheet-invariants.test.mjs`; mutant `damage-compensators-inert`.

The original report follows.

**Observation only — not investigated** (reported mid-session). With the world setting **"Pain
Editor hides wounds from players"** (`painEditorHidesWounds`, `sr3e.js`) enabled, a character with
**Damage Compensators** bioware still has their damage shown.

**First things to check when this is picked up** (not verified):
- Is the concealment keyed to the **Pain Editor** item only (`SR3E.triggeredAugmentations`, TODO 30)
  and to whether it is switched on? Damage Compensators are a *different* bioware (M&M — they
  ignore wound modifiers for a number of boxes) and nothing in the book says they hide damage from
  the player. So first establish whether the character also had a Pain Editor, engaged — if not,
  the display may be correct and the expectation is the thing to settle.
- If a Pain Editor *was* engaged, where damage leaks: the sheet's wound track (`SR3EActorSheet.js`
  ~l.554/691 gate), the token's wound bars (`bar1`/`bar2` on physical/stun — Foundry renders those
  itself, outside the sheet), chat cards (soak results name the level), or the combat tracker.
- Damage Compensators' own rule text and page, to state what they should and should not change.

<a id="117"></a>

## 118. ✅ Gear ratings live only in the name — **reported in play 2026-09-13, FIXED** (0.5.2, `main`)

**Report (maintainer):** *"a lot of gear seems to have ratings but that doesn't seem to be stored in
an editable way. its just [3]… two of my players have medkit [6]s"* — and make sure healing keeps
doing the right thing when other gear is involved.

**What was wrong** (measured against every shipped pack and the test world):
- `GearData` had **no `rating` field** (nor book/page, availability, street index). A TypeDataModel
  drops undeclared keys, so the importer could not have kept the export's `Rating` — and it did not
  try: plain gear kept quantity, cost and weight only.
- The packs keep ratings in NAMES: **537 of 540** bracketed cyberware store `rating: 0`, **all 72**
  bracketed bioware do. Nothing disagrees with its name.
- So every `system.rating` read gave 0. ⚠ **The core pack's Vehicle Control Rig [1]/[2]/[3] all
  store 0** — a rigger with a compendium VCR got no VCR bonus to initiative or the Driving Test
  (seven read sites: `SR3EActor` ×5, `SR3EItem`, the chase, the vehicle sheet).
- Healing's medkit lookup took the **first** match, not the best, counted a medkit in **storage**,
  and read any trailing number as a rating ("Predator 2").

**Fixed:** `scripts/data/item-rating.mjs` is the one reader — `itemRating` (a stored rating above 0
wins, else the name's `[N]` / `Rating N`, else 0), `vcrLevel` (a rig is at least 1),
`ratingFromName`. Gear gained `rating`, `availability`, `streetIndex`, `bookPage`; the item sheet's
Rating box (gear, cyberware, bioware) is blank with the name's rating as placeholder until someone
types one. The importer keeps Rating/Availability/Street Index/BookPage. Healing picks the best
usable kit. Migration **0.5.2** copies name ratings into blank fields (gear, cyberware, bioware,
medical) — ran on the test world at load: Troll Street Dealer's Wired Reflexes [1] 0 → 1, Muscle
Replacement [2] 0 → 2; set values untouched; a second run changes nothing.

Tests: `tests/item-rating.test.mjs`, healing (best kit, storage, a GM-edited rating, Medkit [6] with
and without Biotech), importer, migrations; mutants `rating-stored-field-only`, `rating-name-first`,
`rating-trailing-number`, `medkit-first-not-best`. Live-checked in the test world 2026-09-13.

**The packs too (2026-09-13):** `tools/patch-name-ratings.mjs` filled `system.rating` from the name
on **623** shipped items (537 cyberware, 72 bioware, 14 gear on the contacts) in 12 packs — repo and
install, verified that `system.rating` is the only field that changed — so compendium sheets show
the number. It shares `ratingFromName` with the migration. Found doing it: *"Appropriate Utilities
at Rating 4-8"* read as Rating 4 — a range is not a rating, and `ratingFromName` (and the importer's
copy) now reject one. `tests/item-rating.test.mjs` sweeps the packs so new content cannot ship with
its rating only in the name; mutant `rating-range-reads-low`.

**2026-09-14 — gear: the field, where null means no rating.** Asked *"do we have reliable ratings for
all gear?"* — no: the generator rates **287 gear items only in its Rating column**, not the name, so
a plain *Medkit* (SR3 p.304: 3), a *Basic Medkit* (3) or a *Stabilization Unit* (2) read **0**
(*"medkits for one"*). And the maintainer: *"I would prefer that it were in a column where nil means
no rating."* So, for **gear** (weapons, cyberware and bioware out of scope — [#122](#122)):
`GearData.rating` is nullable, null = none; `GEAR_RATINGS` (253 names, generated by
`tools/build-gear-ratings.mjs`; 6 names upstream rates inconsistently left out) fills blanks; a
`preCreateItem` hook fills a new gear item's field; migration 0.5.2 and `patch-name-ratings.mjs`
turn a gear legacy `0` into null (219 contact gear items in the repo pack — **the install copy still
needs `node tools/patch-name-ratings.mjs --install` with Foundry closed**); `displayName` shows
`Medkit [3]`. Mutants `gear-null-rating-reads-the-name`, `gear-rating-column-ignored`.

<a id="119"></a>

## 119. Audit *The Matrix Defragged v2* against what we have — **requested 2026-09-13** ✅ 2026-09-16, `feature/0-6-rules`

> **Done 2026-09-16 — `audit/matrix-defragged-audit.md`.** Fourteen rules checked against the PDF, every
> quotation extracted rather than transcribed.
> - **Eight confirmed:** System Rating, the seven Security Tiers and thresholds, the Hacking Pool
>   formula, Sys/Sec, the hacking procedure (including *"a tie goes in favor of the hacker"*), the
>   10-box Overwatch track and Convergence, IC/agent initiative by tier with Firewall = the host's
>   threshold, and the Sys/Sec modifiers.
> - **Three places CLAUDE.md was wrong and the code was right** — cybercombat's two target numbers
>   (base TN 4, not the System Rating) and the resistance roll (System Rating/MPCP against Power minus
>   the firewall, not Body). Corrected, with the book quoted.
> - **Two code divergences, both fixed here:** Dumpshock was Moderate where the book says **Serious**
>   (three sites), and TRM/AR/VR-Cold were forced to **one initiative die** where the book gives them
>   their own meat-world Initiative and excludes only Response.
> - **One table could not be read:** the Matrix Condition Monitor (p.12) is a graphic. Its labels show
>   **four** penalty steps (+1…+4) where we model three, and the box counts do not extract. 🔴 in
>   CLAUDE.md. **For the maintainer:** one look at p.12 settles it.
> - `tests/matrix-defragged.test.mjs` pins the verified figures with their pages, and deliberately does
>   NOT assert the Condition Monitor thresholds.
> - **Remainders raised as [#128](#128):** Overwatch's second trigger (crashing an icon without
>   Suppressing it), the Suppression utility, and the Security Sheaf's Trigger Steps. The 28 MDF
>   documents still missing a book page belong to [#117](TODO.md#117).

**Request (maintainer):** the book is now in the library — audit it against the system.

*Shadowrun 3e - The Matrix Defragged v2.pdf* (Brinoceros, updated May 22, 2024; ~21,000 words, a
**real text layer** — `pdftotext -layout` works). Until now CLAUDE.md said the whole *Matrix
Defragged* section **cannot be audited** because the book was not in the library; that is no longer
true, and this is the audit that section has been waiting for.

**Scope, from its contents page:** the Architecture of Cyberspace (AROs, datastream, grid, hosts,
icons, I/O ports, marks, movement, stealth, perception, nodes, pathways, PAN, prompts, RFID) ·
User Modes (Tortoise, AR, VR cold/hot) · Running the Matrix (logon, Sys/Sec modifiers, hosts,
legitimate use, prompting nodes; CPU/DS/SN/SPU/SAN prompts and the CPU Barrier) · Hacking · the
Security Sheaf (Overwatch, stocking it, grading IC White/Gray/Black, Convergence, IC, IC agents) ·
Available Programs (Analyze … Suppression).

**Against:** CLAUDE.md *Matrix rules (Matrix Defragged v2)* — System Rating, Security Tiers and
thresholds, Hacking Pool (`INT + ⌊MPCP/3⌋`), User Modes table, the 3-step hacking procedure,
Overwatch/Convergence, cybercombat, IC initiative by tier, the official IC list, the Matrix
Condition Monitor, Sys/Sec modifiers; the host/IC/agent sheets; the `MDF-*.json` rawdata and the
five `sr3e-mdf-*` packs (116 documents with no `bookPage` — [#117](TODO.md#117)); and
`tests/tables.test.mjs`, which says outright that its tier tables are **not** independent
verification. Output: a divergence list like the adept-power audit (`audit/`), each with page
citations, 🔴 markers in CLAUDE.md for real divergences, and book/page on the MDF packs.

<a id="120"></a>

## 120. ✅ A Matrix Defragged adapter for HoloSuite Hacking (fork) — built in as the host run — **DONE, merged in `a2ae0fe1`**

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
Depends on [#119](#119) for which rules are right.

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

> **Host run built (2026-11-30):** `data/host-run.mjs` (pure, 39 tests, 5 mutants) and `scripts/SR3EHostRun.js` — ▶ Start / ■ End on
> the host sheet, run cards on each Matrix icon's turn, Move, Logon / Terminate Session with offered outcomes, IC abilities, the
> Sheaf card as one ⏳ GM step; `tests/host-run-wiring.test.mjs`; TESTING §102. Walked live 2026-12-01 (three fixes, 4ddd8fff). TODO 307 phase 1 (the visual host map)
> shipped with it; 307 phase 2 (Orthodox) stays open there.

<a id="121"></a>

## 122. ✅ Ratings in the field, not the name, for weapons, cyberware and bioware — **requested 2026-09-14, future**

**Done 2026-09-21 — the FIELD half.** `rating` is nullable on cyberware and bioware, `itemRating`
reads null as none, `ratingOnCreate` and `displayName` cover them, `ratingPatch` turned 495 legacy
`0`s into explicit `null`s, and every bracketed implant already stored its rating. **No migration
was needed**: on an implant a legacy 0 and a null read the same number (asserted).

**Weapons: answered, not built.** A survey found **no** rating in the name of any of 343 firearms,
107 melee weapons or 67 projectiles, and no weapon model has ever declared the field. SR3 rates gear
and implants, not guns; the column would be empty. The four models are now asserted to stay without it.

**The remainder — renaming the packs to plain names — is [#130](TODO.md#130).**

**Request (maintainer):** *"I do not like the rating being in the name, I would prefer that it were
in a column where nil means no rating"* — done for **gear** in 0.5.2 ([#118](#118)); weapons,
cyberware and bioware were ruled **out of scope for that change** (*"can be done on a future
todo"*). This is that TODO.

**What gear already has, to copy:** a nullable `rating` (null = none); `itemRating` reading null as
none; a `preCreateItem` fill (`ratingOnCreate`); migration and pack tool turning a legacy `0` into
null; `displayName(item)` showing `Name [N]` without doubling a bracket (answering the maintainer's
*"is there a way to get the name 'Wired Reflexes' with a rating '2' to display as 'Wired Reflexes
[2]'"* — yes).

**The larger half — plain names.** Storing `Wired Reflexes` + rating 2 instead of `Wired Reflexes
[2]` needs, before any rename:
- every **name-keyed** lookup found and moved to the name's stem or to `srcgName` (the upstream
  identity field cyberware already carries): `SRCG_BONUSES` (keyed with brackets), the registries in
  `config.js` (`triggeredAugmentations`, `quicknessNotForReaction`, `reactionExclusive`,
  `augmentationSkillDice`, …), migrations that match by name, the healing `EQUIPMENT` regexes;
- **compendium lists** showing the rating: add `system.rating` to `CONFIG.Item.compendiumIndexFields`
  and append ` [N]` where each entry is drawn — otherwise the picker shows five identical *Wired
  Reflexes*;
- `displayName` on every sheet row and chat card that prints these names;
- the rename itself in the packs (derived ids, repo + install) and a migration for world copies.

## 123. ✅ Audit every shipped spell and the casting rules — **DONE 2026-11-08** (`cdf56c3b`)

> **Done** on `claude/spells-audit-123` — record `audit/spells-audit.md`. 244 spells checked (tss and the two SotA
> 2063 entries unverifiable: no source / entry not found); 16 data fixes and the Manipulation subtypes relabelled
> (packs + 0.9.0 migration, exact old value only); the Spell Pool cap (SR3 p.182) and Clout as a Stun ranged attack
> (p.197) fixed with mutants. **Remainder** (a new numbered TODO, from the coordinator): Health spells whose Drain
> follows a wound/toxin/disease level (Heal, Treat, Resist Pain, Antidote, Detox, Cure Disease, Alleviate/Cause
> Allergy, Awaken) always drain at Serious — the cast never asks the level (SR3 p.193); the archetype's
> "Increase Reaction (F3)" has every field blank; TWL p.119's Create Water is not shipped. The spellcasting-helper
> step list is still to be proposed.

**Request (maintainer):** *"add a todo for a spell audit."* Raised while fixing F5 (Drain read the
wrong Magic in three flows) and alongside the maintainer's *"we probably need a spell casting
helper just like the healing helper"* — the audit comes first, so the helper is built on verified
rules.

**Scope — two halves, the same method as `audit/adept-powers-audit.md`:**

1. **The data — 244 spells in five packs:** `sr3e-sr3-spells` 96 · `sr3e-mits-spells` 99 ·
   `sr3e-tss-spells` 40 · `sr3e-twl-spells` 7 · `sr3e-sota2-spells` 2. For each: type (Mana/Physical),
   target, range and the `(A)` area marker, duration, **drain code**, category, and book/page, against
   the printed spell entry. `parseDrainFormula` must parse every shipped drain code — list any it
   cannot, and any spell whose drain parses to something other than the book.
2. **The rules the code applies** — each checked against the PDF, quoted with its printed page:
   Force and the Physical/Stun Drain line (p.183, now `SR3EActor.magicAttribute`), the Drain
   Resistance Test (p.183: *"the caster's Willpower dice, plus any Spell Pool dice"*, TN ⌊Force ÷ 2⌋
   + the Drain Modifier), the Spell Pool cap (*"No more Spell Pool dice can be used than the number
   of Sorcery dice allocated"*, p.180), target numbers and resistance (p.182-183), area spells,
   counterspelling/Spell Defense, dispelling, and astral casting (*"All spells cast while astrally
   projecting cause physical damage, regardless of Force"*, p.183).

**Leads found while writing this — verify, don't assume:**
- ✅ **Sustained spells — BUILT on `feature/sustained-spells`** (2026-09-14; CLAUDE.md → *Sustained
  spells*). p.178's +2 per spell on all tests (Drain included, Damage Resistance not; p.180 and p.183
  are the same modifier restated), the Sorcery limit (shown), the damage test to keep one. **The Spell
  Resistance Test takes it — the maintainer's ruling, 2026-09-14**, reading p.178's "all tests" over
  p.183's *"No target modifiers apply to this test except where specifically noted"*.
- ✅ **The astral clause — FIXED 2026-09-14** (`SR3EActor.drainIsPhysical`): casting while projecting
  is Physical Drain at any Force (p.183), and the Force dialog says so.
- ✅ **Drain resistance read base Willpower — FIXED 2026-09-14** (`SR3EActor.drainResistRating`):
  the effective Willpower (Charisma for conjuring), so a Pain Editor's or Adrenal Pump's +1 counts.
- **Increase Attribute spells** (SR3 p.194 — Physical *or* Mental, +1 per 2 successes up to Force, not
  on cybered Attributes) have no effect path; a GM edits the attribute by hand.

**Deliverable:** `audit/spells-audit.md` (per-spell table + rules checklist), pack fixes through a
committed tool, a TODO per verified code divergence (bug fixes on `main`), and a proposed step list
for the spellcasting helper for the maintainer to review before anything is built.

<a id="131"></a>

## 124. ✅ Drug rules — addiction, tolerance and effects — **DONE 2026-12-03** (2e162d85, live walk)

**Audit 2026-12-02:** Built (d3d89a21, bc3ec330, e31c6db1). Live check left: TESTING §39. The book-vs-book questions above are still unanswered.
**Live 2026-12-03:** every TESTING §39 box walked by `tests/e2e/drugs.spec.mjs` (Cram dose → addiction → crash → forced withdrawal → kicking → relapse, Edge at five doses, Jazz's 🩸 soak, a second player refused). The book-vs-book questions below moved to [#343](#343).

> **Built** (0.6 feature, not yet merged). See CLAUDE.md → *Drugs*. Addiction, tolerance, Edge,
> fixes, the monthly test, kicking, withdrawal/forced/recovery and relapse (M&M pp.108-110); effects
> and crashes for the drugs whose text gives numbers (pp.117-123); a standing TN that rides with
> sustaining everywhere; the M&M drug pack rebuilt as one item per drug. Live check: LIVE-CHECKS.md §39.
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

## 125. ✅ Evaluate shadowrun2e.com as a source for 2nd-edition gear — **requested 2026-09-15** · obsolete — SR2 content archived (097c5337)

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

## 126. Ammunition has no weight, and nothing adds up a carried load ✅ 2026-09-16, `feature/0-6-rules`

> **Built 2026-09-16** (0.6). Rules: `scripts/data/carried-load.mjs`.
> - ⚠ **The first bullet was already wrong when it was written:** `AmmunitionData` HAS carried a
>   `weight` since the default-gear build, and all 661 shipped documents store one.
> - **What was actually wrong is the UNIT.** The weight was the whole package (a box of ten APDS =
>   0.25), so a box fired down to its last round still weighed what ten did. It is now **per round**,
>   or per reload for a clip — `tools/build-default-gear.mjs` divides the package down, and the 661
>   documents were regenerated. "10 Bolts" now agrees with the single "Bolts" row at 0.05 each.
> - **The Gear tab leads with ⚖ Carried N kg** and the Encumbrance tier, from everything not in
>   storage (TODO 113). Installed cyberware and bioware weigh nothing — they are not carried.
> - **Encumbrance is SR3 p.274**, and the book makes it optional: *"the gamemaster can impose the
>   following Encumbrance rules"*. Shown, never enforced, and the line says so.
>   - Free to **Strength × 5** kg; then × 10 Light, × 15 Moderate, × 20 Serious, beyond that the
>     character passes out.
>   - Each wound lands after **(Body) Combat Turns**, with a box of Stun every turn after — the
>     book's Body 8 example is asserted.
>   - ⚠ **The tiers are "up to"** — exactly Strength × 5 is still free.
> - Tests: `tests/carried-load.test.mjs`. Checklist: LIVE-CHECKS.md §40.
> - **Not modelled:** the movement penalties themselves (there is no movement rate), and nothing
>   applies the Stun — the GM ticks boxes, as with every other wound.

Raised 2026-09-15 as the remainder of [#55](#55).

- `AmmunitionData` has no weight, and nothing in the system totals what a character carries.
- SR3 gives weights on the gear tables. Encumbrance itself needs checking in the book; don't assume it.
- So the question "how much can this character carry" has no answer. #55 named this as half the point
  of tracking ammunition.
- **Shape:**
  - A weight on ammunition, per box or reload.
  - A carried total on the Gear tab, excluding storage (TODO 113).
  - Whatever the book's encumbrance rule is, shown and never enforced.

## 127. ✅ Tagged releases, with the guides versioned beside them — **requested 2026-09-15, in 0.6** — done 3ef4bdf2

**Closed 2026-12-14:** gh-pages serves the guides (darkbushido.github.io/The2ndChumming3e/, checked live), tags v0.6.0–v0.9.1
exist, and the maintainer confirmed step 3 (players have the URL; the old sr3-guides repo is gone).

**Audit 2026-12-02:** Built (3ef4bdf2; tags v0.6.0–v0.9.1, gh-pages). Left: the maintainer's steps 1–3.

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

## 128. ✅ Overwatch's crash trigger, Suppression, and the Security Sheaf's Trigger Steps — **DONE 2026-11-30**

Raised 2026-09-16 as the remainder of [#119](#119), all three from *The Matrix Defragged v2*.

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
> Orthodox sheaf); live steps in LIVE-CHECKS.md §18. **Still open:** Black IC (the Orthodox IC sheet has no Black type), a stocking summary on
> the host sheet, and applying the sheaf's −10/phase offset automatically (the maintainer chose "offer on the card").

> **Closed 2026-11-30** (branch `claude/defragged-host-run-f1c54a`, with the host run, TODO 120): the Sheaf card offers the triggered
> IC's Initiative offset in an editable field the activate button reads; the host sheet shows a stocking summary (MDF p.24); Orthodox
> **Black IC** (lethal / non-lethal, SR3 p.230 — the decker's own Resistance Test, Hardening off the Power, the jack-out rule) in
> `data/orthodox-black-ic.mjs`. Tests `orthodox-black-ic`, `host-run-wiring`; 2 mutants; TESTING §102-103.

**Shape:** the crash trigger and Suppression are small and self-contained — do them first. The sheaf
is a host-sheet feature (a list of steps, each with IC and a rating) and is worth its own pass.

## 129. ✅ Cybersystem damage — Essence slots and the Wound Effect Table (M&M pp.126-128)

Raised 2026-09-16 by the maintainer, while settling the Essence hole (#53): *"the essence slot has to do
with cybersystem damage … they do need to be assigned a slot but that can be handled under the hood when we
need to see if cyber systems take damage."* **No UI needed** — a picture of the six slots might look good,
but the slots only matter at the moment a wound effect is resolved.

**What the book does** (M&M pp.126-128, with the Leggy example running through it):
1. **Wound effects** (p.126) — `Stress.woundEffects(highestDie, boxes)` already counts them (#109): the
   Damage Resistance Test read as a Success Test against the boxes inflicted.
2. **The Wound Effect Table** (p.127) — 1D6 per wound effect: **1-2 cybersystem damage · 3-4 bioware
   damage · 5-6 organic physical injury**. A character with no cyberware ignores a cybersystem result; no
   bioware, a bioware result.
3. **Assign Essence Slots** (p.127) — six slots, one per point of Essence, each holding 1.0 of cyberware.
   Fill slot 1 first and each slot completely before the next, in ascending order; an implant costing more
   than 1 spans several. Anything inside a cybereye, cyberear or cyberlimb counts as part of that system
   *unless* it cost Essence of its own. Leggy's slots are worked on p.127: VCR 2 in 1-3, two reaction
   enhancers in 3, wired reflexes in 4-5 with his cybereyes and datajack, smartlink half-filling 6.
4. **Determine System Affected** (p.127) — roll 1D6 against the slots. An empty slot: no damage. A slot
   with several implants: the GM chooses, picks randomly, or rolls 1D10 across the slot subdivided by
   Essence Cost. ⚠ **A half-full slot** is a 50-50 between its implant and no damage (the smartlink, p.128).
   A damaged cyberlimb/eye/ear: the whole system or a random subsystem, the GM's call.
5. **The damage** — 1D6 ÷ 2 Stress and a Stress Test (p.127), which #109 already does.
6. **Bioware** (p.128) — the same procedure with **Bio Index slots** in place of Essence slots.

**Two special cases:**
- **Electrical damage** (p.127) automatically affects cyberware: each wound effect goes straight to
  Determine System Affected, plus an extra 1D6 per wound effect where **1-2 damages another piece**.
- **Cyberzombies** (p.127) have more cyberware than slots, so they *"double up"* — two systems can be hit
  at once — and *"always take damage from cybersystem wound effects"* (#111). Bioware over its slots doubles
  up the same way (p.128).

**Shape, when built:** a pure `scripts/data/cyber-slots.mjs` — `assignSlots(implants)` returning the six
slots with each implant's share, `systemHit(slots, d6)` returning the implant(s) or none (with the half-slot
chance), and the Wound Effect Table — pinned to Leggy's slots from p.127. Then offer it where #109's
⚙ Apply Stress asks "what took it": *"roll for it (M&M p.127)"*, which fills the choice in. ⚠ Offered, not
automatic — the design ethos, and the book gives the GM the pick within a slot anyway.

⚠ **Not the Essence hole.** #53's hole records Essence spent on removed cyberware; these slots describe
cyberware that is still installed.

## 131. ✅ Cover and visibility on elemental spells — `629638e1`

**The book, SR3 p.183:** *"Elemental spells are treated like normal ranged attacks … They have a base
Target Number of 4, regardless of range, as long as the caster can see the target. Cover, visibility,
injury and sustaining modifiers apply."*

Finding 4's fix routed elemental spells through the ranged dodge and soak. Injury and sustaining
modifiers reach the Sorcery Test already (`rollPool`), but **cover and visibility do not**: the cast
never opens the GM's TN window (`SR3EItem._promptGMAttackWindow`), so a Flamethrower through Thermal
Smoke is cast at a flat 4. Wanted: open that window for an elemental cast — its Target, Attacker and
Conditions groups, not the Gear guesses (a smartlink does nothing for a spell) — on the same
`gmApprovesTN` rule as ranged, and fold the result into the cast TN. ⚠ **Range stays out**:
*"regardless of range"*. ⚠ An **area** elemental spell does not need line of sight to a target behind
a wall (p.182: *"Targets hidden behind a wall … will still get cooked"*), so for area casts the
visibility row applies to the caster's view of the centre, not to each target.

Also noticed, not fixed: `SR3EActor._spellSoakButtonHtml` and the `dp.isSpellSoak` branch after a
failed dodge are **dead** — nothing sets `isSpellSoak`. They are a leftover spell-dodge route that led
back to a Willpower resist; remove them once #131 is done, so nobody revives them for elemental spells.

> **Done 2026-09-26.** The cast opens the GM window through `sr3e.spell.negotiate` (same `gmApprovesTN`
> rule) after the targets and before the Spell Pool; rows from `spellModifierGroups()` (no Gear; an area
> cast drops Target, p.182). Touch-range spells never ask (p.182: *"not subject to cover or visibility
> modifiers"*). The GM's difference moves the roll's TN and every target's. The dead spell-soak route is
> removed. Tests: `tests/elemental-spells.test.mjs`, two mutants; live check LIVE-CHECKS.md §41.

## 132. ✅ Astral damage: dual beings resist with Body, not Willpower — `2143c8ed`

**The book, SR3 p.175:** *"The Damage Resistance Test is resolved using Willpower or Force for astral
beings, or Body for dual beings."* p.174 puts *"Astrally perceiving characters and other dual beings"*
in one class, using *"their normal physical Attributes, skills and Combat Pool in astral combat"*.

**The code:** `_postAstralSoakCard` always offers **Willpower** (*"Willpower / Astral Body"*) — right for
a projecting character or a spirit, wrong for anyone astrally perceiving or dual-natured. The pool is
editable, so a GM can correct it by hand, which is why it has not bitten.

**For the maintainer:** is `system.astralMode` (`'dual'` vs `'astral'`) the right switch, and what should
an actor with no mode set default to? p.174 also gives dual beings their **Combat Pool** in astral combat;
check whether the astral soak card should offer it.

**Done (0.6.2):** `SR3EActor.astralResistPool` — only `astralMode === 'astral'` is an astral being
(Willpower; a spirit's Force). Every other mode, **including none**, is a dual being: Body, plus an optional
Combat Pool spend (p.174). Reasoning: anyone in astral combat who is not projecting must be perceiving or
dual-natured. The pool stays editable. Not done: a projecting defender adding **Astral Combat Pool** to the
resist (p.174 gives it the pool; whether it covers resistance is not stated), and the astral attack card
(`SR3EActor.js`, `availableAstralPool` ~line 10689) offering Astral Pool to dual beings, who use Combat Pool.

## 133. ✅ Unloading a gun returns the rounds to storage as full clips — `f48e4eba`

**Done 2026-09-26 (`f48e4eba`, `d86e53f3`).** Two causes. The sheet printed every stock's `loadMechanism`, and loose rounds default to `c`, so rounds that came back out of a gun read "Removable Clip" — now `AmmoStock.loadLabel` shows them as `loose`. And an unconverted clip item (#143) still counted in rounds could take returned rounds, which then read as that many clips — `_returnRounds` now never picks an item whose name is a reload.

## 134. ✅ There is no way to unload a gun — `f48e4eba`

**Done 2026-09-26 (`f48e4eba`).** ⏏ Unload on a loaded firearm's row (ammo tracking on): the unfired rounds go back to loose stock of their type (`SR3EItem.unload` → `_returnRounds`), nothing is lost, and a clip or drum charges Remove Clip, one Simple Action (SR3 p.107). The book gives no action for emptying anything else by hand, so nothing is charged and the notice says so.

## 135. ✅ Characters should start with nothing equipped — `db49fa8`

## 136. ✅ A character who started with grenades always seems to have one equipped — `db49fa8`

**Fixed 2026-09-26 (`db49fa8`, `main`), with #135 — one cause.** `system.ready` starts true (so sheets from before
Ready Weapon keep fighting), which made every NEW weapon read as drawn: a starting character held its whole kit and
a grenade always showed ✋. A `preCreateItem` hook now puts any weapon created on a character or NPC away
(`ReadyWeapon.putAwayOnCreate`; body weapons, `hands: 0` cyberguns and vehicle mounts excepted) and takes new
armour off. Mutant `new-weapons-arrive-in-hand`; live check in LIVE-CHECKS.md §40.

## 137. ✅ The damage chat card assigns damage again after the player already assigned it through the popup · fixed `89104472`

**Fixed in `89104472`; live check passed 2026-09-27 — `tests/e2e/assign-once.spec.mjs`.** Cause (from the code, not reproduced live): the 🩸 Assign
button was guarded only by `_usedButtons`, which knows one browser. The same card in the chat log on the GM's client, or
the player's own after a reload, stayed live, and `_applyDamageBoxes` adds boxes. Now the click names the card and its
step key; the GM checks the card's `acted` ledger, applies and records in one queued write (`SR3EActor._applyCardDamage`,
`OpenSteps.runOnce`), and every copy renders the button spent. A GM ✕ in the ⏳ panel also closes it.
- 🧪 Live: player assigns a wound from the chat pop-up; the GM's chat log shows it spent; the GM (and the player after F5)
  cannot assign it again; the wound track moved once.

## 138. ✅ The healing button moves when a character is unconscious or damaged — `6af59ead`

The wound status text (TN/Init modifier, "unconscious", ☠ DEAD) sat before the 🩹 Healing button in the header's wrapping row, so the
button shifted whenever the wounds changed. That text now comes last in the row; `tests/healing.test.mjs` pins the order.

## 139. ✅ A medkit can be restocked in combat — restocking should happen when shopping — `81013d4`

**Fixed.** The healing card's 🧰 Restock button charged 50¥ and refilled the kit with one click, mid-fight. It is gone; the
card now says to buy *Medkit Supplies* (50¥, Availability 2/24hrs, Street Index 1.5, SR3 p.304). 🛒 Buy gear lists the
empty kits and fills the form with the supplies; 💴 Pay refills the first empty kit instead of adding an item.
- 🧪 Live: fail a medkit supplies check (1 on 1D6) → no restock button; 🛒 Buy gear → "Buy Medkit Supplies" fills the form →
  source, pay → the kit counts again in the healing flow.

## 140. ✅ The resist card's soak-hits section looks clickable — it should be greyed out — `7ea7137a`

`.sr-soak-result` was a gold box with a full gold border, like the resist buttons under it. Now a grey panel with a left rule,
muted text and a default cursor (`tests/soak-result-style.test.mjs`).

## 141. ✅ The second Simple Action does not flag and end the turn — `c264b6d3`

**Flag:** the GM's second **Simple** button lights up once two Simples are taken.
**End the turn:** stays the GM's click — ruled 2026-09-26, the maintainer: *"leave it to a GM button so the undo can
still be used"*. A roll's charge only marks ([#48](#48)); advancing would put the phase out of ↺ Undo's reach.

## 142. ✅ Loading a clip-fed gun treats the clips as individual rounds — `d86e53f3`

**Done 2026-09-26 (`f48e4eba`, `d86e53f3`).** The clips were the unconverted ones of #143: counted in rounds, so the reload dialog topped the gun up round by round. The 0.6.2 migration converts them; the sheet no longer labels loose rounds as clips.

## 143. ✅ Clipped ammunition did not migrate — `d86e53f3`

The reporter believes this caused [#133](#133) and [#142](#142): the clips were still being
treated as loose rounds.

**Done 2026-09-26 (`d86e53f3`).** `system.json` reached 0.5.2 with the gear-ratings migration (`e449b395`, 17:04 on 2026-09-13); the clip conversion was added under the same number four hours later (`69948719`). A world loaded in between was stamped 0.5.2 and never ran it. The **0.6.2 migration** runs it again (fill-blanks, idempotent) and also converts a clip a GM gave a round count, when that count divides evenly into reloads (`AmmoStock.reloadsFromRounds`); an uneven count stays loose rounds. ⚠ `tests/migrations` fails until the release bumps `system.json` to 0.6.2.

## 144. ✅ Only 2nd-edition grenades are in the compendium — `a025d67d`

Already known: the note *"The `sr3` pack has no grenades"* under [#91](TODO.md#91), which was first
reported in play on 2026-09-11.

**Fixed 2026-09-23 (`a025d67d`, `main`).** Nine items from the SR3 core Explosives Table (p.283) now
ship in `sr3e-sr3-projectiles`: Offensive and Defensive (each HE and AP — the table prints one
"(HE or AP)" row apiece), Concussion, Gas (Neuro-Stun VII), Smoke, Smoke (IR) and Flash-Pak. Built by
`tools/build-core-grenades.mjs` (derived ids); each carries its printed Blast in the new
`system.blast`. The Mini-grenade row is every figure "by grenade" and is not shipped.
`tests/core-grenades.test.mjs` holds an independent transcription of the rows. Needs
`npm run packs:install` (Foundry closed) and a full Foundry restart (data model).

## 145. ✅ No medkit in the compendium, although the gear was added — `ca516641`

Triage: the repo ships `Basic Medkit` and `Medkit Supplies` in `sr3e-sr3-medical`, and ten
medkits in `sr3e-mm-medical`. Check whether the install has those packs (`npm run packs:install`)
before looking anywhere else.

**Investigated 2026-09-23/24 against the PRODUCTION server (read-only).** Production runs 0.6.0
(manifest `releases/latest`); `packs/sr3e-sr3-medical` and `packs/sr3e-mm-medical` are on disk with data;
the enabled books are sr3, cc, mm, mits, r3; and the medkits were visible under Weapons & Gear / Medical /
sr3 from the start. The Compendium **search** did not find them, then did — about **20 minutes** after the
world came up (the server had restarted at 02:29). So the data ships correctly and the earlier "run
`npm run packs:install`" advice was wrong (that only touches the dev install).

**Still open — the cause of the delay is unknown.** Core's sidebar search also queries
`game.documentIndex.lookup(...)` (25 results, ownership-filtered); in the local test world that returns all
twelve medkits at once, so the difference is on production. Hypothesis, unconfirmed: the document index for
~106 packs was still building. If it recurs, run on production, before it clears:
`game.packs.filter(p => /medical/.test(p.collection)).map(p => [p.collection, p.indexed, p.index.size])`
and `Object.values(game.documentIndex.lookup('medkit', {documentTypes: [], limit: 25, ownership: CONST.DOCUMENT_OWNERSHIP_LEVELS.LIMITED, filterEntries: e => !!e.pack})).flat().map(r => r.entry.name)`.
Nothing here is a shipping bug; it is a question of whether 106 packs make the search unusably slow after
a start.

**Update 2026-09-24:** the log also showed core's search crashing on the broken `_id: null` entries ([#162](#162)) — a crash that blanks the results is a likelier
cause than an index that was still building. The crash is guarded and the entries are now removed on load. Left open until production, on 0.6.1, confirms the search.

**Closed 2026-09-24 (`b95619d3` guards the search, `ca516641` removes the records; the maintainer: *"it looks like this is an issue with the null ids"*).** The medkits shipped and were
enabled all along; what broke was the search, which crashed on the `_id: null` entries older builds left in the installed packs ([#162](#162)). To confirm on production once it
is on 0.6.1: the null count is 0 and "medkit" finds all twelve at once. If it ever recurs, the console lines above are the first thing to run.

## 146. ✅ Grenades don't seem to do any damage — `e75cab58`

**The reporter's follow-up:** the 2nd-edition grenades have an `[f]` after the damage code, and
that is what makes them do no damage.

**Fixed 2026-09-23 (`e75cab58`, `main`).** `(f)` is the flechette flag. `SR3EItem.parseDamageCode`
matched neither its plain nor its STR branch on `10S(f)` and returned `null`, so 24 shipped
documents had no readable damage. It now reads Power and Level and returns `flechette: true`; a slash
code (`10S/10D(f)`) reads its first alternative. The data is unchanged. What the flag should DO is
[#156](#156).

## 147. ✅ Unresolved combat steps get lost among the chat cards — **reported in the trial session, 2026-09-23** — `efe62f62`

**Done 2026-09-24** (merged `529b980b`): all three — the ⏳ Waiting-on panel in the combat tracker, a
gold edge + "Waiting on you" line + chat-tab count for the user owed, and folding finished cards
(client setting). The record is the message's `acted` flag. The two-client checks (a player's view)
are in LIVE-CHECKS.md under *Open combat steps*, not yet walked.

In a busy fight, a card still waiting on someone (a soak, a dodge declaration, a Drain, a
Knockdown) scrolls away under newer cards, and important steps get lost. The maintainer asks
whether there is a better way to keep unresolved steps visible.

This is a **feature**, not a fix, so it goes on a branch. Directions to weigh — none chosen yet:
- A **"Waiting on…" panel** docked to the combat tracker. It lists each open step with who owes
  it; clicking a row jumps to the card, or presses its button there, and the row clears once the
  step is resolved.
- **Per-user highlighting**: a card that is waiting on *you* gets a coloured edge and a badge
  count on the chat tab.
- **Collapsing cards that are done**, so only the open ones take up room.

⚠ A button's "used" state lives in the in-memory `_usedButtons` Set, which is lost on reload.
Tracking open steps needs a persisted record, such as a message flag.

## 148. ✅ Throwing a grenade asks for a firearm skill — `cd98d5c7`

Throwing a grenade offers a firearm skill instead of a throwing skill. It may belong with
[#146](#146) and [#136](#136), which are also about grenades.

**Fixed 2026-09-23 (`cd98d5c7`, `main`).** `WEAPON_SKILL_MAP` had no entry for `GR` (or any thrown
category), so `_getWeaponSkill` fell through to `'Firearms'`. SR3 p.86: *"Throwing Weapons governs the
use of any item thrown by the user."* Thrown categories now map to Throwing Weapons; launchers (`GrLn`)
keep Launch Weapons. The same fallthrough still catches bows, crossbows and slings — [#157](#157).

## 149. ✅ Grenade scatter goes through walls — **reported in play**

**Done 2026-09-24:** the throw and the scatter stop at the first movement wall (Foundry's
`testCollision`; open doors let it through), and tokens behind a wall from the blast point are not
caught. They are listed with the Power reaching the wall, and a GM-only **🧱 the wall fell** button asks
the Barrier Rating and posts their resist cards at Power − Barrier Rating (SR3 p.119). Whether the wall
falls is the GM's call (Barrier Effect Table, p.124, in the button's tooltip, as the maintainer asked).
Checked live with a temporary wall in the test world. Not changed: the blast marker still draws its full
circle through a wall, and channelled blasts (Chunky Salsa) stay the GM's tool.

## 150. ✅ Defensive grenades don't use their Damage falloff — `5b541214`

Reported as "−1 per ½ metre, or −2 per metre". The falloff the blast used was not recorded. The
rule still has to be checked against the book (the Grenade rules, SR3 p.119) before this is
fixed.

**Fixed 2026-09-23 (`5b541214`, `main`).** The AoE flow subtracted a flat 1 Power per metre. SR3 p.119's
Grenade Damage Table: Offensive −1 per meter, Defensive −1 per half meter, Concussion −1 per meter; the
worked example has a defensive grenade at 3 m doing 4S (10S − 6) and nothing at 6 m. New optional
`system.blast` on projectile and thrown items (the book's `-1/m`, `-1/.5m`; blank = −1/m) is read by
`scripts/data/blast.mjs`; the blast radius follows it too. Data-model change: full Foundry restart, no
migration. The Chunky Salsa path is [#159](#159).

## 151. ✅ Cyber weapons don't show up in the weapons list, and cannot be used in combat · fixed `89104472`

**Fixed in `89104472`; live check passed 2026-09-27 — `tests/e2e/cyber-weapons.spec.mjs`.** The implant (`cyberware`, category Cyberweapons) carried
Essence and cost only; the attack needed a separate `melee` item and cyberguns had none. Installing one now makes its
weapon entry (`scripts/data/cyber-weapons.mjs`): a `melee` CYB item, or a `firearm` for a cybergun with M&M p.41's mode and
internal magazine. Removing the implant removes it. Implants fitted earlier are offered on the weapons tab (+ Add weapon).
Body weapons (CYB/UNA) now appear in the attack picker without an Equip.
- 🧪 Live: drag Spur(CYB) onto a character → a Spur row under Cyber & Unarmed, attack with it; drag CyGun Heavy(HPist)(CYB)
  → a firearm, reload and fire; delete the implant → its weapon goes; an older actor shows the + Add weapon offer.

## 152. ✅ Undoing an action only works on the second try — `c264b6d3`

The GM's ↺ Undo on the action ledger ([#48](#48)) has to be pressed twice before it takes effect.

**Cause:** a flow that charges twice (Ready Weapon then Fire Weapon, Remove Clip then Insert Clip) gave its
snapshot to the first charge only; ↺ defaults to the last entry, which had none, so the first press only freed
the slot. Every charge in a flow now carries the snapshot (`ActionEconomy.pendingSnap`, keyed to the phase).

## 153. ✅ Give the 📒 Ledger its own tab on the character sheet — **requested in the trial session, 2026-09-23** · `5695cd67`

The karma and nuyen ledger ([#79](#79)) sits at the bottom of the Bio tab today. The
maintainer wants it on a tab of its own. This is a feature, so it goes on a branch.

## 154. ✅ 🛒 Buy gear: search the compendium, or drag an item in — **requested in the trial session, 2026-09-23** — closed in 2759f28b

Picking the item in the Buy gear dialog ([#82](#82)) should work in two ways: a search
across the gear compendiums, and dragging an item from a compendium onto the dialog. It must
respect the source-book filter (`SR3ESourceBooks.packAllowed`). This is a feature, so it goes on
a branch.

**Ruled 2026-10-17 by the maintainer:** a drop from a switched-off book, or of a non-buyable item type, **warns (naming why) and still fills the form**; the search still respects the book filter. A non-Item drop (an actor, a scene) still does nothing. `GearSearch.dropWarnings`.

## 155. ✅ Grenades with no damage code cannot be thrown — `5df18568`

Smoke, gas, Flash-Pak and thermal smoke carry `--`, `Special`, `gas`, `-` and so on, which
`parseDamageCode` reads as no code, so the AoE throw warns *"has no damage code"* and stops. The book
gives each an effect instead — gas: 10 m radius for 2 Combat Turns; smoke: 20 m diameter for 2 Combat
Turns, visibility modifiers; Flash-Pak: +4 TN (+2 with flare compensation) plus +2 from the strobe
(SR3 p.283). Found while doing [#144](#144); none of it is modelled.

**Done 2026-09-24 (`5df18568`, `main`), the maintainer: *"some things can be AOE without dealing damage … it would be nice if we could leave a smoke region to show the visibility modifiers. even a graphic would be nice."***
New `areaRadius` (m) and `areaEffect` (text) on projectile and thrown items. A grenade with no usable Damage Code now detonates and scatters like any other, marks a coloured
Region (grey smoke, green gas, white flash) that **ends with its Combat Turns** (the round change deletes it; the 🧹 button still clears it early), and posts a card with the book's effect,
who is inside the area, and *"Nothing is applied"*. Shipped: Gas 10 m radius, Smoke and Smoke (IR) 20 m diameter = 10 m radius, all 2 Combat Turns; Flash-Pak text only (SR3 p.283).
Checked live in the test world (the card); the marker itself needs a scene with a canvas, which that browser pane cannot start — **a Foundry checklist step**: throw a smoke grenade, see the
grey region, advance two rounds, see it go. Not built: applying the visibility modifiers (which row of the p.112 table depends on the vision the viewer uses) or the gas's Neuro-Stun
resistance test.

## 156. ✅ The `(f)` flechette flag is read but does nothing — `893c7eca`

`parseDamageCode` now returns `flechette: true` for `10S(f)` ([#146](#146)), and SR3 p.119 says *"AP
grenades … Determine damage from AP grenades according to the flechette rules (p. 116)"*. The
flechette armour rules exist for ammunition (`SR3EActor.flechetteArmor`, `flechetteRaisesLevel`) but no
weapon or grenade reaches them from its own damage code. Needs the maintainer's decision on how `(f)`
on a weapon interacts with a loaded ammunition type. ~24 shipped documents carry it.

**Done 2026-09-24 (`893c7eca`, `main`), the maintainer's ruling: a weapon or grenade carrying (f) uses the flechette armour rules, as a checkbox.**
New `flechette` checkbox on firearm, projectile and thrown items. SR3 p.116: *"Guns with flechette ammo already figured into their Damage Code have
an (f) notation following the Damage Code"* — so an `(f)` code already has the level increase and gets the armour rule only (`flechette-coded`);
the box ticked on a plain code (the core AP grenades, p.119) gets all of it. Other loaded ammunition wins. Ticked on the 12 shipped weapons;
data-model change, full restart. What is left is [#161](#161).

## 157. ✅ Bows, crossbows and slings roll a firearm skill — `356da37a`

The root cause of [#148](#148): `WEAPON_SKILL_MAP` has no `Bow`, `LCB`, `MCB`, `HCB` or `SL` entries
and `_getWeaponSkill`'s fallback for a projectile is `'Firearms'`. SR3 p.86 names the skill Projectile
Weapons (Strength). Not fixed with #148 because it was not reported; the fix is the same shape.

**Fixed 2026-09-24 (`356da37a`, `main`).** `Bow`, `LCB`, `MCB`, `HCB` and `SL` now map to Projectile Weapons (Strength);
SR3 p.86: *"Projectile Weapons governs the use of muscle-powered projectile weapons."* The book does not name the
sling; it is grouped with the bows by `SR3E.bowCategories`.

## 158. ✅ 2nd-edition grenades: unverifiable pages and damage values — `fbba2884`

`sr3e-sr2-projectiles` has eight grenades with `bookPage: "sr2.???"` and damage values `gas`,
`tear gas`, `-`, `(see rules)`; `Smoke (IR) Grenade` has skill `Projectile Weapons` and category
`other`. There is no 2nd-edition core PDF in the library, so none of it can be checked. Nothing was
changed under [#144](#144)–[#146](#146). Blocked on the SR2 book.

**Done 2026-09-24 (`fbba2884`, `main`), the maintainer: *"we will be adding sr2 stuff back in the future but I need sr3 working now without confusion."*** All **25 packs of the six
SR2-era books** (`sr2 ct ssc st fof pna`) are parked in `archive/sr2/` with the exact `system.json` declarations and a restore procedure (`archive/sr2/README.md`); 79 packs ship. The books
stay registered, and `PLAYABLE_EDITIONS` (SR3 only) hides the SR2 edition choice and makes a world saved as SR2 play SR3. **Verify against the SR2 books before shipping it back** — the open
points above are listed in that README.

## 159. ✅ Blast falloff gaps — `a7a07330`

Three places still do not read `system.blast` ([#150](#150)): the **Chunky Salsa** calculator
(`openChunkySalsa`) computes its own Power and does not read it; a grenade **launcher** is a `firearm` and has no `blast`
field; **commercial explosives** (p.283: −3/m, −6/m, −12/m per kilo) are not items.

**Chunky Salsa fixed 2026-09-24 (`a7a07330`, `main`)**: the direct wave and every rebound now use the throw's falloff. The other two
are [#160](#160).

## 160. ✅ Launchers and commercial explosives carry no blast falloff — `2468df29`

A grenade **launcher** is a `firearm` (`GrLn`) with `isAoE` but no `blast` field, so what it fires is always −1/m; SR3 p.283
prints Commercial −3/m, Plastic IV −6/m and XII −12/m per kilo as explosives, which are not items at all. Split from [#159](#159).

**Done 2026-09-24 (`2468df29`, `main`).** The first part of this note was wrong: the commercial explosives **do ship** (as gear in `sr3e-sr3-gear`, from the generator's data), with the
table's Rating, cost, weight, availability and index all correct — what was missing was the p.283 **Blast** and **Legal** columns. They now ride in each description (Commercial –3/m, Plastic IV –6/m,
Plastic XII –12/m, *"(Rating)D per kilogram"*, and the accessories' legality), SR3 book only. A **launcher** carries no falloff of its own on purpose: the blast belongs to what it FIRES, and a
launcher grenade is an ammunition item — see [#163](#163).

## 161. ✅ Flechette weapons — the two things the book does not settle · fixed `7c631625`

1. **Dermal armour and an `(f)` code.** p.116: *"Dermal armor negates the Damage Level increase of flechette ammunition."* An `(f)` code has that increase
   baked in, so it is unclear whether dermal armour should take a level back. Today the card only says so and leaves it to the GM.
2. ~~A flechette weapon firing other ammunition.~~ **Ruled 2026-09-24 (`a810e8d7`), the maintainer: a flechette weapon cannot load other ammunition types.** The reload list offers a weapon carrying the flechette rules only ordinary rounds.

Also not covered: `(f)` on `ammunition` items (Anti-Personnel HRR Grenade, AP Mortar Round B, the AP minigrenades, Directional A-P Mine) and on the
`vehicleweapon` Flechette Gun — they are not weapons carrying the box, and their loaded type is handled by ammunition rules.

~~**Still open:** item 1 — the maintainer is reading the flechette rules (SR3 p.116) before ruling on dermal armour.~~
**Item 1 ruled 2026-09-28 (`7c631625`), the maintainer:** dermal armour drops an `(f)` code one level. The code
already contains flechette's increase, and dermal armour *"negates the Damage Level increase"* (p.116). This is
**dermal armour only**: an `(f)` weapon against worn armour keeps its code. See `SR3EActor.flechetteCodedDrop`,
`tests/flechette-weapons.test.mjs` and the mutant `flechette-coded-ignores-dermal`.

## 162. ✅ Installed packs carry broken `_id: null` documents from older builds — `ca516641`

**Found 2026-09-24 from a production console log and a read-only check of the server.** Production (installed only through the Foundry UI) has
**75 packs, each with one document stored under `!items!null` / `!actors!null`** (`_id: null`, full Foundry scaffolding: the `importDocument` signature). The
shipped packs are clean — the `v0.6.0` tag has 104 packs / 6,147 documents and none — but the June-2026 monolithic-pack builds carried them, and a Foundry
update does not replace an installed pack database, so they stayed. They crash core's compendium search (`_onMatchSearchDocuments` reads `null.collection`),
blanking the whole result list (guarded separately, `b95619d3`).

**Fixed (`ca516641`, `main`).** `SR3EPackRepair` runs at `ready` on the active GM's client: it removes such an entry over the socket (`modifyDocument`
delete with id `'null'`; the client's own `deleteDocuments` refuses it), **only when an identical properly keyed twin is in the same pack**, re-locking in a
`finally`, on every load, never blocking the world. Verified in the dev world: 74 → 0, 104 packs / 6,147 documents, matching the release. Anything without a
twin is logged and left alone. It relies on an internal socket call, so a failure is a console warning and the pack is left as it was. Needs no filesystem access.
A full clean is also possible by uninstalling and reinstalling the system from Foundry's Setup screen.

## 163. ✅ Launcher grenades and mini-grenades do not carry a blast — `154b401`

SR3 p.283's *Mini-grenade* row (Conceal 8, Weight .1, Availability *+2/by grenade*, Cost *x2*, Street Index *+1*, Damage and Blast *by grenade*) describes a grenade for a launcher as a modifier on
the ordinary one. Grenades fired from a launcher are `ammunition` items with no `blast` field, so they always fall off at −1/m — a Defensive mini-grenade is wrong. Needs the launcher's loaded
grenade to say Offensive or Defensive (`system.blast` on `ammunition`), and the mini-grenade rows built from p.283 with their arithmetic stated.

**Done 2026-09-26 (`154b401`, `main`).** Ammunition carries `blast`, `flechette`, `areaRadius` and `areaEffect`; a reload
records the stock it loaded from (`equippedAmmoId`), and the AoE path reads that round's Damage Code, blast, AP rules and area
(`MiniGrenade.round`, `scripts/data/mini-grenade.mjs`). A launcher's load is one grenade item, so loading a different grenade unloads
the old rounds into their own box (`AmmoStock.reloadPlan`'s `ammoId`). Eight mini-grenades ship in `sr3e-sr3-ammunition`
(`tools/build-core-grenades.mjs`, every grenade row but the Flash-Pak): Conceal 8, Weight .1, Availability +2, Cost ×2, Street Index +1,
Damage / Blast / Legality the grenade's. Found on the way and fixed: a launcher spent no round when it fired; it is offered only
mini-grenades (*"These weapons fire only mini-grenades"*, SR3 p.279); the roll dialog starts it on the Grenade Launcher scatter row
and warns under 5 m that a mini-grenade does not arm (SR3 p.118 — stated, not enforced). Tests: `tests/mini-grenade.test.mjs`,
mutants `launcher-reads-its-own-blast`, `launcher-mixes-grenades`, `mini-grenade-cost-not-doubled`.
**Foundry check (not yet run live):** give a character an Ares Antioch and a Defensive HE Mini-grenade box, reload, fire at a spot
8 m away — the template is 5 m, the dialog is on Grenade Launcher, the magazine drops by one; reload with Offensive HE and the unfired
defensive rounds go back into their box; fire at 3 m and see the arming warning.

## 164. ✅ Non-damaging area grenades: how to show and use their area — `45320465`

**Done 2026-10-17 (`45320465`, `feature/spells-grenades`)**, the maintainer chose all of it: (0) the cloud is **clipped to the walls** — a visibility polygon swept from the blast point over the scene's closed movement walls (`AreaShape.clipCircle`, `SR3EActor._wallSegments`; an open door is no wall); (1) expiry and 🧹 kept, now removing the texture with the Region (`deleteRegion` hook); (2) a **look per kind** — Foundry v14 Regions carry no texture, so a Region plus a pattern-filled Drawing textured by small SVGs in `styles/regions/` (smoke, infra-red smoke, gas, flash; no binary art) — and the GM's **🌬 wind** buttons (−1 / +1 Combat Turn); (3) a fighter in smoke gets the p.112 Visibility Table row **preselected** in the ranged and spell TN windows (Heavy Smoke/Fog/Rain; Thermal Smoke for infra-red), editable; (4) each token in a gas cloud gets a **Neuro-Stun resistance card** (Body, no armour, 6S, +2 disorientation, repeat at +4 — SR3 p.249-250), with the VII/VIII discrepancy noted on the card; (5) the **Flash-Pak tick list** — the GM ticks who was facing it and each gets the +4 (+2 flare compensation) and +2 strobe card (p.283); (6)/(7) wind is (2); Thermal Smoke is already recognised by `AreaEffect.kind` and the 2nd-edition grenades stay parked in `archive/sr2/`. Live steps: `LIVE-CHECKS.md` §49 (**the canvas parts are unverified until a real client runs them**). Open questions for the maintainer: which p.112 smoke row an ordinary smoke grenade should offer (Heavy was chosen; the book says only "applying visibility modifiers"), and the VII/VIII split in the grenade item itself (a pack fix would need a migration for owned copies, so it is noted on the card instead).

Follow-up to [#155](#155), which lands gas, smoke and flash grenades and marks a coloured Region that ends with its Combat Turns. What it does **not** do yet, and what has to be decided:

1. **The marker has not been seen.** It was checked only as far as the chat card; the Region itself and its two-round expiry need a scene with a canvas. A live step: throw a smoke grenade, see the grey region, advance two
   rounds, see it go, and try the 🧹 button. It also needs a look at how it reads on a busy map — opacity, the label, and whether a Region shows to players who cannot see that spot.
2. **A better graphic** than a flat coloured circle: a smoke texture or animated fill, and a different look for infra-red smoke, gas and a flash. Regions can carry a texture; nothing chooses one yet.
3. **Visibility modifiers for smoke.** The card only says *"apply the visibility modifiers"*. The table (SR3 p.112) depends on the vision the viewer uses — normal, low-light, thermographic — and the marker could offer
   the number to the GM's TN window when an attacker or target stands inside it. Infra-red smoke is the case that changes the row for thermographic vision. Needs the tokens inside the region tested against the attack, which the ranged
   flow does not do today.
4. **Gas.** *"The gas cloud affects everything within a 10-meter radius"* — Neuro-Stun VII is a toxin (SR3 p.250 names VIII, p.283's row says VII; see the note on the item). Offering each token inside a resistance card, as
   the drugs flow does for a dose, is the obvious shape, and would need the Neuro-Stun rules read first.
5. **Flash-Pak** has no area at all: *"Anyone facing a flash-pak"* is a facing rule. It could mark a cone or ask the GM to tick who is looking; today it only states +4 (+2 with flare compensation) and +2 from the strobe.
6. **Wind** — *"less in windy areas, at the gamemaster's discretion"* — is stated on the card and not modelled; the expiry is a fixed 2 Combat Turns. A GM cannot shorten one except by clearing the marker.
7. **Thermal Smoke** and the other non-core no-damage grenades (the 2nd-edition ones are parked in `archive/sr2/`) would use the same two fields once their packs return.

**Ruled 2026-10-17 by the maintainer:** ordinary smoke offers *Heavy Smoke/Fog/Rain* (confirmed, no longer an open question). The gas grenade is **Neuro-Stun VIII** (p.250 and p.283's text; the p.283 table row prints VII): the core Gas Grenade and Gas Mini-grenade items were renamed and rebuilt from `tools/build-core-grenades.mjs`; no migration (new copies from the compendium only; an older copy still named VII keeps the card's note). No other Neuro-Stun grenade exists in the packs (the Neuro-stun IX and X entries are drugs, Mil. Tech. M&M; the SR2 versions are parked in `archive/`).

## 165. ✅ Rules check 0.6.1 — damage staging is not the book's net comparison — `a597f2a0`

**Done 2026-09-24:** the maintainer chose the net comparison. `SR3EActor.netStagedDamage`; ranged, vehicle,
grenade and elemental-spell soaks carry `net`. Melee unchanged (p.122).

Ranged, grenade and elemental-spell damage stage **up** by the attacker's raw successes and **down** separately
by the defender's (`SR3EActor.js:3233`, `:4098`). SR3 p.113 compares the attacker's successes with the target's
**total** and stages by the difference: 2 vs 1 should be base damage (code stages up one); 4 vs 1 should stage up
once (code twice); a tie at the Deadly cap ends up at Light instead of base. p.114 also has a paragraph describing
each side staging on its own successes, so this is the maintainer's call which reading governs — the worked
example (Liam/Snot) follows the net one. Ledger: `combat.md` #50-53, `grenades.md` #31.

## 166. ✅ Rules check 0.6.1 — Physical overflow kills at Body, the book kills past Body — `9f76fc52`

**Done 2026-09-24:** `SR3EActor.deadFromOverflow` (overflow > Body). The extra box every (Body) Combat Turns
stays a note on the card — damage is never applied automatically (the design ethos), so it is not a remainder.

`sr3e.js:1988` and `SR3EActorSheet.js:607` mark a character dead at overflow ≥ Body; SR3 p.125 kills only when
overflow **exceeds** Body. The extra box every (Body) Combat Turns while in overflow is shown but never applied.
Ledger: `combat.md` #124, `healing.md` #29.

## 167. ✅ Rules check 0.6.1 — Vehicle Control Rig and Control Pool — `c7636fab`

**Done 2026-09-24:** `scripts/data/rigging.mjs` — +2 Reaction per VCR level, Control Pool = Reaction + 2 × VCR
(0 without a rig), capped per test at the skill; the chase no longer gives unrigged drivers a pool.
"Adapted for rigger control" moves to [#176](#176).

- VCR adds **+1** Reaction per level to initiative (`SR3EActor.js` two VCR branches); SR3 p.301 says **+2** and +1D6.
- Control Pool is the Vehicle Skill rating in this system (comment at `SR3EActor.js:2243`); p.44 says Reaction
  as modified by the VCR. The gunnery flow sizes it as Reaction base + VCR level (`SR3EItem.js:1744`) — also +1/level.
- "Adapted for rigger control" (p.134) is not modelled.

Ledger: `combat.md` #152-153.

## 168. ✅ Rules check 0.6.1 — Vehicle gunnery and shooting vehicles — `65ef3438`

**Done 2026-09-24:** `SR3EItem.vehicleTargetDamage` (round down, Light no effect, AV halves armour on the soak
card) and `sensorGunneryDice`. The vehicle dodge and Control Pool on vehicle soaks (#157 in the ledger) move to
[#176](#176) — they were "not implemented", not divergences.

- Sensor-enhanced gunnery: the code subtracts the Sensor rating from the target's Signature (`SR3EItem.js:1800`);
  p.152 rolls Gunnery + **half the Sensor rating as dice**.
- Shooting a vehicle: Power is halved **rounding up** (`Math.ceil`, `SR3EItem.js:1483`, `:1772`) — p.149 says round
  down; Light damage should not affect the vehicle (`L: 'L'` in the level table); anti-vehicle rounds should subtract
  only half the armour.
- Vehicles never dodge and roll no Control Pool on their Damage Resistance Test (p.149).

Ledger: `combat.md` #155-157.

## 169. ✅ Rules check 0.6.1 — Mana spells deal Stun; the book makes Manabolt, Manaball and Death Touch Physical — `4e183605`

**Done 2026-09-24:** `SR3EItem.spellDealsStun` and the spell field `damageTrack` ('' = from the name).

`SR3EItem.js:4595` `isStun = spellType !== 'Physical'`, and the pack items have an empty `damage` field. SR3 p.191:
Manabolt and Manaball "do physical damage"; Death Touch is Physical. Needs a per-spell damage-track field (or a
pack fix). Also corrects the worked example on the spellcasting guide page. Ledger: `spellcasting.md` #84, #86, #137.

## 170. ✅ Rules check 0.6.1 — Drain Level clamps at Deadly instead of adding Power — `4e183605`

`SR3EItem.js:4175` clamps the Drain Level at Deadly; SR3 p.191 adds **+2 Drain Power per level above Deadly**
(e.g. Fireball's +1(Damage Level +2) at Serious). Ledger: `spellcasting.md` #102.

## 171. ✅ Rules check 0.6.1 — Area spells and multi-target casts — `0184449f`

**Done 2026-09-24:** the caster is caught; `SR3EItem.spellAreaRadius` from withheld dice; one roll counted
against each target's own TN (`SR3EActor.hitsAgainst`).

- The caster is excluded from an area spell (`SR3EItem.js` `_actorsInRadius`); p.181: "friend and foe alike
  (including the caster)". Withholding Sorcery dice to change the radius is not tied to anything.
- The cast TN comes from the **first** target only (`SR3EItem.js:4577`); p.182 counts successes separately per
  target, each against its own TN.

Ledger: `spellcasting.md` #31, #60.

## 172. ✅ Rules check 0.6.1 — Spell Resistance carries the sustaining +2 (a ruling the guide disagrees with) — `d6d3bbca`

**Done 2026-09-24:** the maintainer kept the 2026-09-14 ruling; the guide states p.183 and the ruling as a
house block.

`handleSpellResistRoll` adds +2 per sustained spell (the maintainer's 2026-09-14 ruling, p.178 over p.183's "no
target modifiers apply"). The guide page says no modifiers apply. Decide which stands and make the code and the
guide agree. Ledger: `spellcasting.md` #66.

## 173. ✅ Rules check 0.6.1 — Ammunition: belts, class sharing, spare clips — `6c349109`

**Done 2026-09-24:** belts at (Quickness × 2); the maintainer chose to enforce gun class (`gunClass` on
ammunition, stated on first load); the guide states the lost-rounds ruling as a house block. Per-gun spare
clips move to [#176](#176).

- Belt-fed loose rounds load at Quickness per Complex Action (`ammo-stock.mjs` `each`); the Ammo Reloading Table
  says **Quickness × 2** (`reloading.md` #22, #43).
- `AmmoStock.fits` lets loose rounds into any firearm; SR3 p.279 limits sharing to the same gun class (shotguns
  together). Deliberate (every shipped box says (c)) — decide whether to keep it (#58).
- Swapping in a pre-filled clip loses the old rounds (the maintainer's TODO 114 ruling); the guide says the rules
  don't. Spare clips (5¥, not interchangeable between guns, p.281) are not modelled (#34).

## 174. ✅ Rules check 0.6.1 — Cyberware grade edge cases, Stress dice and the Smartlink — `3c6e4b1c`

**Done 2026-09-24:** Used Delta reads as beta; used cyberware carries 1D3 Stress (the maintainer chose M&M
p.45). **The Smartlink needed no fix:** item 0846 is the cyberarm smartlink — *"Smartgun links installed in
cyberarms have a reduced Essence Cost of .25"* (SR3 p.303) — and the bodyware Smartlink (0223) is .5 as p.302
prints (read with `pdftotext -raw`/`-table`, which keep the row). The audit compared the wrong item.

- A **Used Delta** is read as delta (Essence ×.5); M&M p.11 says install it as **betaware** (×.6)
  (`SR3EActor.js` `gradedEssenceCost` strips "used").
- Used cyberware starts with `1D6 ÷ 2` Stress (`stress.mjs`, following M&M p.124); M&M p.45 says **1D3**. The book
  disagrees with itself — pick one and say so on the guide page. Ledger: `cyberware-grades.md` #26, #29.
- The **Smartlink** pack item has Essence 0.25; the guide and M&M's example say .5. Read the printed p.302 table
  and fix whichever is wrong (`packs-src/sr3e-sr3-cyberware/smartlink…`, then `npm run packs:build`).
- `CLAUDE.md` says only the Essence multiplier of grades is implemented; the item sheet also applies the cost
  multiplier and availability modifiers — correct the line.

## 175. ✅ Rules check 0.6.1 — Guide fixes (no code) — `d6d3bbca`

- `grenades.md`: the scatter and timing sections cite p.119; the text is on p.118.
- `combat.md` errata callout: "suppressive fire" and "Access Node action" both appear in the core text (a rigger
  example, p.156; a Locate Access Node operation, p.210). Reword.
- `sources.md`: "Sympathetic link → Material link (MitS p.34-36)" — the Material Link passage is on p.37.
- `awakened-primer.md`: the mage description ("a discipline of formulae and elements") is the hermetic text on
  p.158, not pp.163-165; the "Land of Promise in Sperethiel" gloss is not on p.321.

## 176. ✅ Rules check 0.6.1 — Rules the guides state that the code does not implement — **DONE 2026-12-08, split into #369–#374**

Triaged against the code on 2026-12-08. **Built since 0.6.1:** the Object Resistance Table, the Spell Pool cap (#123),
limited spells (#223), willing targets (#191), touch-range spells, the missing spirit types, black IC (#128/#120),
tortoise immunity and cold/hot ASIST (#292), crossbow Strength Minimum, Legality Codes, Concealability searches,
rigger-adapted drones (#231), spare clips (#203), rigger damage (#199). **Already tracked elsewhere:** permanent-spell
time [#229](#229), detection range [#230](#230), Magic Loss [#236](#236), spells on vehicles [#238](#238), chunky-salsa
walls [#204](#204)/[#209](#209). **Still open, split by area:** [#369](#369) foci and conjuring, [#370](#370)
spellcasting, [#371](#371) astral and nature spirits, [#372](#372) Matrix, [#373](#373) combat, [#374](#374) street.
Source list: `audit/rules-check-0.6.1.md`.

## 177. ✅ Astral damage: a dual being's natural armour reduces the Power — **found fixing #132, 2026-09-26** · fixed `e3e5b0cc`

**The book, SR3 p.175:** *"Dual beings with natural physical armor gain the benefits of their armor in
astral combat; the Power of the attack is reduced by the target's natural armor. Physical armor worn by
a character has no effect in astral combat."*

**The code:** `SR3EActor.astralSoakTN` deducts **Mystic Armor only**. A troll's natural armour is SR3's
Dermal Armor, +1 Body (p.56), so it is already in the Body roll and must not be deducted twice. But a
critter whose natural armour is a rating (the Armor power, e.g. a dual-natured critter with Armor 3) has
no numeric field anywhere, so nothing is deducted and the GM lowers the TN on the card by hand.

**Wanted:** a stored natural-armour figure for critters (or a parse of the Armor power), deducted from
the Power on the astral resist card for **dual beings only** (`astralResistPool(...).key === 'body'`),
alongside Mystic Armor, floored at TN 2. Worn armour stays out.

**Fixed in `e3e5b0cc`; live check passed 2026-09-28 after the restart — `tests/e2e/astral-natural-armor.spec.mjs`.**
There is a new `system.naturalArmor` (Magic tab → Astral → *Natural armor (astral)*). The astral resist
card deducts it for a dual being only (Body resists) and names it on the card. Tests:
`tests/astral-soak.test.mjs` and the mutant `natural-armor-left-out-of-astral`.
- 🧪 Live, after the restart: give an NPC Natural armor 3 and Dual Natured, then lose an astral combat
  against it at Power 7. Its resist card reads *Natural armor −3 Power* with TN 4. Set the NPC to
  Astral Plane and the deduction is gone (TN 7).

## 178. ✅ Ammunition: tip colour by ammo type, and magazine art by weapon class — **DONE 2026-12-03 (d004f7d5, e2e visual specs; remainder #331)**

**Audit 2026-12-02:** Built (a5e0debe, `item-icons.mjs` `AMMO_TYPE_COLOR`). Live check left: a Gel 16-Rnd Clip shows the blue pistol magazine. Tip-only tint not done.

**Wanted:** the bullet tip colour tells the type at a glance — regular, flechette, gel, APDS, explosive,
hollow point, EX, etc. (one colour key, listed in the item sheet or the guides). And a magazine/clip must
look like it belongs to its gun: pistol, SMG, rifle, shotgun, machine gun.
**Built, uncommitted (2026-09-26):** nine type colours (`AMMO_TYPE_COLOR`, 80 tinted variants) and clip art by size
(`CLIP_ROUND_BY_SIZE` — only where every gun taking that size is one kind; display only, NOT `gunClass`, which is a
rules field). Still open: **the live check** — after `packs:install` a Gel 16-Rnd Clip shows the blue pistol
magazine — and the tip-only colouring (today the whole glowing part changes).
**Note:** `ROUND_OF_CLASS` already picks a per-class magazine and loose-round icon (SR3 p.279) — check
after `packs:install` what is actually showing before drawing more; the type tint is new.

## 179. ✅ Armour: a drawn icon per garment — and armour mods look wrong · done a5e0debe (mods complaint overtaken by #263/#266/#276)

**Wanted:** icons for jacket, vest, pants, full suit, long coat, helmet, shield and so on, in the gear
style. The current armour art "looks bad".
**Reported, unverified:** *"I don't think we are handling armor mods correctly."* Nothing diagnosed yet —
walk armour with mods (Ballistic/Impact stacking, Concealability, mod slots, how a mod appears on the
sheet and in the item list) against the book and log what differs, each with its printed page.

## 180. ✅ Drugs: drawn icons in the same style — **DONE 2026-12-04 (branch claude/unruffled-jang-9d2860)**

Same treatment as gear and medical — by kind (inhalant, injectable, pill, patch, chem…).

**Done:** `scripts/data/drug-icons.mjs` (`DrugIcons`) — what it is from the name (gas, pathogen, poison), then the first
route its `vector` names (inhaler, syringe, pills, patch); 7 icons drawn in acid green. Packs restocked, 0.10.0 migration
(stock only), `tests/drug-icons.test.mjs`, 3 mutants, TESTING §119, e2e.

## 181. ✅ Firearms: one icon per weapon class — **DONE 2026-12-04 (branch claude/unruffled-jang-9d2860)**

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
**Done 2026-12-04:** mapping moved to `scripts/data/firearm-icons.mjs` (`FirearmIcons`); new **carbine** and **very heavy
pistol** silhouettes (no shipped gun is coded Carb/VHP — upstream files the G38/AUG carbines as SptR); the medium/heavy MG
redrawn. Tests `tests/firearm-icons.test.mjs`, 3 mutants, 0.10.0 migration (stock only), TESTING §118, e2e.

## 182. ✅ Melee, projectile, thrown and vehicle weapons: icons by weapon kind — **DONE 2026-12-03 (d004f7d5, e2e visual specs; remainder #332)**

**Audit 2026-12-02:** Built (a5e0debe, `item-icons.mjs` melee/projectile/vehicle maps). Live check left: TESTING §42. By-mount vehicle icons need a mount field.

Same as #181 for the other weapon types: edged, club, pole arm, whip, unarmed/cyber; bow, crossbow, sling;
throwing knife, grenade; vehicle weapons by mount and kind (gun, cannon, missile, launcher).

**Built, uncommitted (2026-09-26):** 21 original icons in `tools/build-item-icons.mjs` (`WEAPON_ICONS`), picked in
`item-icons.mjs`: melee by category (edged, club, pole arm, whip/flail, unarmed, cyber claws; "other" read by name —
chainsaw, pipe, staff…), projectiles (bow, crossbow, sling, throwing knife, shuriken, grenade, caltrops, net) and
vehicle weapons by `weaponType` (mounted gun, cannon, missile, launcher, laser, mechanical arm). 167 pack documents
re-pointed; the 0.6.2 pictures migration reaches owned copies with no new entry (it calls `restockImage`); the grenade
generator uses the grenade icon. Foundry step: LIVE-CHECKS.md §42.
Still open: **the live check** (§42, after `packs:install`), and **vehicle weapons "by mount"** — the data has no
mount field (`VehicleWeaponData` carries `weaponType` only), so today the icon follows the kind, not the mount.

## 183. ✅ Vehicles and drones: an icon that shows class, movement and seats — **DONE 2026-12-04 (branch claude/unruffled-jang-9d2860)**

Wanted: a drone's icon follows its **movement type** (rotor, fixed-wing, tracked, wheeled, walker, boat…);
a vehicle's shows its **class** (bike, car, van, truck, helicopter, boat, VTOL…) and its **number of
seats**, readable from the icon. Supersedes the "portrait per vehicle" idea in [#104](#104) for the list
icon; #104 stays for full art. Seats and class already exist as data — derive the icon from them.

**Ruled 2026-12-04 (the maintainer):** drones only take the icon as their picture, movement read from the chassis art and
name (no new field); vehicles keep their per-model art (#257) and show a class-and-seats badge under the sheet portrait.
**Done:** `scripts/data/vehicle-icons.mjs` (`VehicleIcons`), 9 drone movements + 10 vehicle classes drawn; drone packs
restocked (tokens keep the chassis art), 0.10.0 `fixActor` migration (stock only), `tests/vehicle-icons.test.mjs`,
3 mutants, TESTING §121, e2e.

## 185. ✅ Bioware and cyberware: an icon that shows what the implant is — **DONE 2026-12-04 (branch claude/unruffled-jang-9d2860)**

Keep the style, but show the thing: **muscle** → a cluster of muscle fibres; an **organ** → a stylised
organ (liver, kidney, lung, heart…); cyberware by location and function (eye, ear, arm, leg, skull,
datajack, spine…). Both types are "bland" today.

**Done:** `scripts/data/implant-icons.mjs` (`ImplantIcons.iconOf`) picks one of 19 icons drawn by
`tools/build-item-icons.mjs` (`IMPLANT_ICONS`, cyan cyberware, pink bioware): cyber eye, ear, comms, arm,
leg, skull, datajack, spine, torso (cyberweapons reuse the claws); bio muscle, heart, lung, liver, kidney,
brain, gland, eye, skin, DNA. Packs restocked (`tools/apply-item-icons.mjs`), owned copies by a 0.10.0
migration (stock pictures only). Tests `tests/implant-icons.test.mjs`, 3 mutants, TESTING §117,
`tests/e2e/item-icons.spec.mjs`.

## 186. ✅ Spells: a mystic circle, colour-coded to what the spell does — **DONE 2026-12-04 (branch claude/unruffled-jang-9d2860)**

Suggested: a mystic circle per spell, its colour by category (Combat, Detection, Health, Illusion,
Manipulation), with a glyph for the sub-kind if it reads. Uses `spell.category` and `type`.

**Done:** `scripts/data/spell-icons.mjs` (`SpellIcons`): 18 circles — 5 category colours, a glyph per kind (Manipulation's
Control/Elemental/Telekinetic/Transformation sub-kinds each their own, in Manipulation's amber), a runic ring for Mana and a
solid double ring for Physical. Packs restocked, 0.10.0 migration (stock only), `tests/spell-icons.test.mjs`, 3 mutants,
TESTING §120, e2e.

## 188. ✅ Rated equipment: rethink "each item × the number of ratings" — **for the next release** · superseded by #261/#319 (level is the rating)

Much equipment has a rating, and the system currently shows/costs each item × its rating. The maintainer
wants this rethought before the next release. Not diagnosed yet: settle first *what the book says*
(SR3 gear tables list Cost and Weight per Rating on some items, a flat figure on others — cite each), then
where the multiplication happens (`itemRating()`, the buy flow, encumbrance, the ledger) and where it is
shown. Design question for the maintainer before any code.

## 189. ✅ Vehicle collisions — with a character, another vehicle, or a barrier — **asked 2026-09-27** — closed in bedf3009

The maintainer wants one way for a vehicle to **collide with an actor, another vehicle, or some kind
of barrier** — deliberately (a ram) or by accident (the driver was trying to stop). This is a
feature, so it goes on a branch.

**Ruled 2026-10-17 by the maintainer:** a pedestrian hit by a vehicle also gets the **Knockdown Test** ("getting hit by a car is going to suck") — the core rule, SR3 p.124 (*"When struck, the character must make a Body Test. Against ranged attacks, the target is equal to one-half the Power of the attack, rounding down"*), applied to the collision's Power and labelled as such because the book gives none specific to collisions. Offered on the pedestrian's soak card after damage resistance via the shared `sr-knockdown-btn` (so it is a ⏳ step). The head-on negative-speed convenience is unchanged. `Collisions.pedestrianSoakFlags`.

**What exists today:**
- **Vehicle → vehicle, deliberate:** the Chase Scene's **Ramming** action
  (`SR3EVehicleChase._actionRamming`, `SR3EActor._buildRamDamageHtml`) — but only between two chase
  participants, and only as a ram.
- **Vehicle → nothing in particular:** the 💥 Crash tool (`SR3EVehicleSheet.runCrash`) damages the
  vehicle and its occupants (`collisionPassengerDamage`); what it hit is not modelled.
- **Vehicle → character:** nothing. Done by hand today: a 🎲 Success Test for the driver, the
  arithmetic below, then the pedestrian's 🛡 Resist Damage (Attributes tab).
- **Vehicle → barrier:** nothing. The **Barrier Damage** GM tool (`computeBarrierEffect`, the
  material / Barrier Rating table, p.124) covers weapons and blasts against barriers, not vehicles.

**Wanted:** one **💥 Collision** entry point (Chase Scene, the vehicle sheet, Vehicle Tools HUD)
that asks *what was hit* — **a character/npc**, **another vehicle** (in the chase or not), or **a
barrier** (material → Barrier Rating) — and *how* — **ram** (Ramming Test, p.143) or **accident**
(Braking Test first, below) — then posts the right card for each side.

**The common case is an ACCIDENT — the driver is trying to stop, not ramming** (maintainer,
2026-09-27). The book has no "emergency stop" rule; the pieces are:
- **Braking, SR3 p.142** — Driving Test vs **Handling** (Accelerating/Braking Modifiers Table);
  speed drops by **Acceleration Rating × successes**. Decelerating more than **Acceleration × 4**
  forces a **Crash Test** (p.147). Whatever speed is left when the car reaches the person is the
  collision speed — the GM judges whether the braking happened in time (the book gives no
  stopping-distance rule; don't invent one, show the numbers).
- **Swerving instead** is a Driving Test (p.134); failure → Crash Test, and *"Individual gamemasters
  determine exactly which objects crashing vehicles strike"* (p.148) — it may still hit them.
- Then the collision below, at the remaining speed.

**The rules** (core PDF, printed pages):
- **Ramming, SR3 p.143** — the ramming manoeuvre covers *"another vehicle or a pedestrian"*.
  Distance must be under the vehicle's Acceleration Rating (else accelerate first, p.142). Ramming
  Test: Driving Skill vs **Handling**, Ramming Modifiers Table (p.143). Success = collision.
- **Vehicle-Pedestrian Collisions, SR3 p.148** — Power = **vehicle speed ÷ 10**; Level = **one stage
  higher** than the Impact Damage Levels Table (p.147) gives for that speed (1–20 m/turn → M); if
  that would be past Deadly, Power **+ half, rounded down**. The pedestrian makes a standard Damage
  Resistance Test, **may use Combat Pool**, and **impact armour reduces the damage**. The vehicle
  resists collision damage **one stage lower** than the table (1–20 m/turn → none; 21–60 → L).
  Worked example p.149: 60 m/turn → **6S**.
- **Vehicle vs vehicle, SR3 p.143 / p.147** — Power = **difference in speeds ÷ 10, rounded up**;
  Level from the Impact Damage Levels Table at that difference. The rammer reduces the Power *it*
  faces by **Body × Ramming Test successes**; the target's is not reduced (worked example p.147:
  15S, rammer faces 2S). Both resist with **Body + Control Pool** (up to the Vehicle Skill), TN =
  Power, **no armour**; every 2 successes stage down one level. Either vehicle damaged → **Crash
  Test**. Occupants: p.147, already built (`collisionPassengerDamage`). ⚠ The book gives vehicle
  collisions only as a *ram*; an accidental two-car collision has no rule of its own — ask whether
  to use the ram formula without the rammer's Body × successes reduction.
- **Walls and Barriers, SR3 p.148** — compare speed with **Barrier Rating × 20** (ratings p.124):
  - speed **≤ BR × 20** → the vehicle **stops**; resolve it as a standard **crash** (p.147) — the
    existing 💥 Crash tool.
  - speed **> BR × 20** → the barrier **collapses** and the vehicle carries on, **losing BR × 20**
    speed. Collision Power = **the Barrier Rating**; Level from the **speed lost** on the Impact
    Damage Levels Table. Restrained passengers take **no** damage; unrestrained ones resist as
    passengers in an impact, **staged down one**.
  - Worked example p.148: 300 m/turn into Heavy Structural (BR 16): 320 > 300, so the car stops.
- ✅ **Decided by the maintainer, 2026-10-17:** an accidental vehicle-vs-vehicle collision uses the ram formula with NO
  Body × successes reduction on either side; a pedestrian ram is p.148 as written (the vehicle resists one stage lower,
  with no Body × successes reduction); the pedestrian dodge is OFFERED as a labelled house rule (an accident's dodge must
  beat an assumed 1 hit, GM-editable; a ram's must beat the Ramming Test's successes).

**Shape** (warn, never refuse; offer, never apply):
1. A pure `scripts/data/collisions.mjs`: `pedestrianCollision(speed)` →
   `{ pedestrian: {power, level}, vehicle: {power, level|null} }`; `vehicleCollision(speedA, speedB,
   { ramSuccesses, ramBody })`; `barrierCollision(speed, barrierRating)` →
   `{ breaksThrough, speedAfter, power, level }`. Unit-tested against the worked examples (p.149 6S;
   p.147 15S → 2S; p.148 BR 16 at 300 stops) and every band edge; a mutant per rule. The Impact
   Damage Levels Table stays in one place (`SR3EActor.crashDamage`).
2. **"Hit a pedestrian" from the Accel / Brake action and the 💥 Crash tool first** (the accident):
   speed before → Braking Test → speed left → pedestrian collision card; a Crash Test offered if
   the braking exceeded Acceleration × 4. Then the deliberate version:
   the Ramming dialog accepts a **character/npc token** as the target (`isLiveActor`, `sceneFirst`),
   with the pedestrian's Power/Level shown and GM-editable.
3. On a hit, the card offers the pedestrian a 🛡 Resist Damage button (impact armour, Combat Pool —
   the existing soak card) and the vehicle its collision soak + Crash Test (p.147 triggers), and the
   vehicle's occupants only if the vehicle took damage. Also offer it from the 💥 Crash tool
   ("hit a pedestrian"). New waiting buttons go in `STEP_BUTTONS`.
4. **Another vehicle** outside a chase: pick any vehicle actor (`isLiveActor`, `sceneFirst`), speeds
   entered by the GM; reuse the Ramming card and soak buttons rather than a second copy.
5. **A barrier:** material dropdown from the Barrier Damage tool's table (BR editable); the card says
   *stopped* (→ the Crash flow) or *broke through, now N m/turn* (→ vehicle soak at BR / level, and
   passengers staged down one unless belted). Damaging the barrier itself is the Barrier Damage
   tool's job — offer it, don't apply it.
6. A dodge for a pedestrian is **not** in the book — built as an optional, labelled house rule (decision above).
7. Tests: the pure module's unit tests and mutants; a source-level check that the Collision dialog
   uses `wait()`'s `render` option; a LIVE-CHECKS.md step for each target in a live Foundry.

## 190. ✅ DocWagon and lifestyle expire — track the date and let a month go by — **requested 2026-09-27** · done on `claude/calendar-52b53a` `b557d9eb`

A DocWagon contract and a lifestyle are paid by the month (or year). Nothing records when either
runs out. Wanted: an expiry date on each, and a way to handle a month passing (show what is due,
offer the charge through the 📒 Ledger — offer, never apply). Check the book first for the payment
periods. This is a feature, so it goes on a branch.
**Built** with TODO 318 (book: lifestyles monthly SR3 p.239-240, missed payments p.240; DocWagon yearly p.303-304) —
`.claude/rules/karma-and-economy.md`, live check LIVE-CHECKS.md §115.

## 191. ✅ Buff spells on yourself or an ally should not need to hit — `dfb91371`

Casting a beneficial spell (Invisibility, for example) on yourself or a willing ally runs the same
flow as an attack: a target to hit and a resistance test. It should not. Check the book for how
spells cast on a willing subject resolve before building it. The unmerged branch
`origin/spell-self-target` (spells castable on the caster) may cover part of this — see *Housekeeping*.
This is a feature, so it goes on a branch.

**Done 2026-10-17 (`dfb91371`, `feature/spells-grenades`).** SR3 p.183: *"Living targets may always make a Spell Resistance Test against spells, unless the target of the spell is willing"*; with no test, *"all the successes from the Sorcery Test are used … to determine the spell's effect"*. The cast (Sorcery Test, TN the targeted Attribute, Drain) is unchanged — the book gives a willing subject no lower TN — but a non-damaging spell now asks which targets are willing (self, party and friendly tokens ticked by default; always editable) and a ticked target gets a line stating the effect instead of a Resist Spell button. Combat and Elemental spells keep their flow. Self-casting itself was already on main (`_promptTarget` `allowSelf`); `origin/spell-self-target` is fully superseded.

**Ruled 2026-10-17 by the maintainer:** keep the Sorcery Test target number unchanged for a willing subject (the targeted Attribute, as the book gives no lower TN). No code change.

## 192. ✅ 💴 Make changing funds easier — a ± button, and giving money to another player — **requested 2026-09-27** · `41c6c13d`

A **+/− money** control on the sheet: type N, add or subtract it, with an optional reason for the
📒 Ledger ([#79](#79)). Maybe also a **give money** action: one character pays another,
both sides recorded. A player cannot write another player's actor, so the transfer goes through a
GM-routed verb. This is a feature, so it goes on a branch.

**Ruled 2026-10-17 by the maintainer:** (1) you cannot give more than you have — the gift is BLOCKED (Give disabled with the reason; the verb `sr3e.money.give` rejects it), replacing the old "pay what you have" behaviour; (2) a negative, zero or non-integer amount is blocked the same way; (3) gifts are only between player characters (`SR3EQuery.isPlayerCharacter`; the recipient list and the verb enforce it). Add / Take away on your own sheet are unchanged. `Funds.validateGift` / `giftParties`.

## 193. ✅ The 📒 Ledger records entries on the wrong character — **reported 2026-09-27** · fixed `b42fdbae`

**Cause, confirmed live 2026-09-27:** Foundry's Duplicate (and the GM copy verb `sr3e.actor.create`
with `fromActorId`) copied `system.ledger`, so the copy showed its source's awards and purchases as
its own. A copy now starts empty (`Ledger.inherited` in `preCreateActor`; the verb clears it itself);
a compendium import keeps its history. ⚠ Copies made **before** the fix still carry the old entries —
a GM can clear them (players cannot rewrite the ledger).

Reported by the maintainer: *"the ledger seems to be adding things to the wrong characters."* Not
reproduced yet. Needed first: **which ledger** — the karma / nuyen 📒 Ledger on the sheet
([#79](#79)) or the combat action ledger on the tracker ([#48](#48)) — what was done,
and which character the entry landed on.

Where to look, from a read of the code (unconfirmed):
- **📒 karma / nuyen** — `SR3EActor.recordLedger` writes on the actor being updated, so a wrong
  entry means the wrong actor was updated, or the entry was copied: a character **copied** from
  another (Foundry's Duplicate, `sr3e.actor.create` copying an actor, a compendium template) carries
  the source's whole `system.ledger`; an **unlinked token** starts from its base actor's ledger.
- **Action ledger** — `SR3EActionLedger.activeFor` matches a non-token actor by `actorId`, so a
  flow run from the *base* actor's sheet charges whichever unlinked token of it holds the phase.

This is a bug, so the fix goes on `main`.

## 194. ✅ Guides: how to do rigging and decking — **requested 2026-09-27** · done `574212b9`

Players need a walkthrough of rigging and of decking — the rules and how to do each in the system.
`guides/TODO.md` items 3 (full decking page) and 4 (full rigging page) cover the rules side; this
adds the how-to. This is guide work, not a code change.

## 195. ✅ A concealment view — what someone is carrying, and how well it is hidden — **requested 2026-09-27** — closed in 54f67db8

Players are walking around with large arsenals, and the GM needs a way to show why the world reacts.
Wanted: a tool that lists what a character carries that can be seen (weapons, armour, visible
cyberware) with each item's Concealability, so the GM can show it to the table. The book's
Concealability rules (the searches and the table) are to be quoted with their page before building.
This is a feature, so it goes on a branch.

**Built:** `SR3EConcealment` (GM-only, the Rollable Tables tool and the character's Attributes tab) lists weapons, worn
armour and outward implants least concealed first, posts the list to chat, and rolls the Perception Test against any row
(SR3 p.45, p.231-232, p.236-237, p.270). ⚠ **Open for the 0.6.x rules record:** p.270 says a search's target number is
*half* the Concealability (rounding down); p.237's manual search uses the Concealability whole with the Physical Search
Modifiers Table. The tool offers both and picks neither — the maintainer chooses a default.

**Ruled 2026-10-17 by the maintainer:** a search uses the **full** Concealability plus the Physical Search Modifiers Table (SR3 p.237, table p.236); p.270's "half the Concealability" is not used and the mode is removed from the tool (`SEARCH_HALF` gone; two modes, noticing and searching). Noticing stays the whole number (p.45, p.231). Code note: `scripts/data/concealment.mjs`.

## 196. ✅ Healing takes time — record the result, apply it when the time has passed — **requested 2026-09-27** — done e1c1635f

**Group:** 📕 Rules not implemented · **Systems:** drugs-healing

Today guided healing (`SR3EHealing`) can be done all at once: the
roll gives a healing time and the wound can be lowered straight away. Handy, but the GM needs a way
to say *"this is the result, and it lands when that much time has gone by"* — the heal is pending
until time passes. Pairs with [#190](#190) (a month going by). This is a feature, so it goes on a branch.

**Done (e1c1635f):** every timed healing result offers ⏳ Record (lands via the 📅 calendar) and ✔ Apply now in either mode; `data/healing-time.mjs`. TESTING §193.

## 197. ✅ Ledger entries appear on other characters — **reported 2026-09-27** · fixed `1726af72`

The real cause of the report in [#193](#193): Buzzz and Velvet carried every one of each
other's entries, and neither was a duplicate. Every array default in the data models was a literal
(`initial: []`) — one array shared by every document created without the field — and Foundry commits
an update into it in place. A change on one character appeared in the ledger of every character that
had none yet, and was saved for real on that character's next write. Reproduced live; all ten array
defaults are factories now, and `tests/ledger.test.mjs` fails on a literal.

⚠ **Only the history was wrong, never the numbers**: `system.karma` / `system.nuyen` are each
character's own field. Ledgers already saved with another character's entries stay that way until a GM
clears them.

## 198. ✅ 🐛 Rigger dump shock doesn't follow the book — **found 2026-09-27** (writing the rigging guide, TODO 194) · fixed `447994fb`

The ⚡ Dumpshock tool treats riggers like deckers: you pick a host or type a Power, the damage track
follows `matrixUserMode` (VR-Cold Stun, VR-Hot Physical), and the soak button says *"Resist Dumpshock
(Body)"* (`SR3EActor.js:1186`, `:1312`, `:12515`). A rigger's dump shock *(SR3 p.156)* is different in
every respect:

- **Always Stun, resisted with Willpower.**
- **Power:** a rigger dumped from a remote-control network resists **(RC deck Rating + 4)S**. A rigger
  involuntarily jacked out of a vehicle, *other than by its destruction*, resists **5S**. Destruction is
  the separate p.145 case ([#199](#199)).
- **Disorientation:** +2 to all Success Tests for ten Combat Turns. A Willpower Test (TN 4) shortens it:
  30 ÷ successes, rounded up, is seconds; ÷ 3, rounded up, is Combat Turns.

Wanted: a rigger branch in the Dumpshock dialog (network or vehicle), announcing the book's Power with a
Willpower soak, and stating the disorientation. Offer, never apply. Also check the decker path's
**Body** label against SR3's own dump shock text (p.230–231) and MDF p.27, which doesn't name Body.
This is a bug fix. Guide: `guides/rules/rigging.md` has a note on this gap; remove it when fixed.

**Done 2026-09-27 (`447994fb`).** The Dumpshock dialog asks what the character was dumped from. The
rigger cases post the book's Power with a Willpower soak (no armour, no knockdown), state the
disorientation, and offer the Willpower (4) Test (`scripts/data/rigger-shock.mjs`). There is a
Dump Shock button in the rigger panel. Tests: `tests/rigger-shock.test.mjs`, two mutants, and
`tests/e2e/rigger-dumpshock.spec.mjs`. The decker **Body** label is still open: it's now [#201](#201).

## 199. ✅ 🐛 No rigger feedback damage when a rigged vehicle is badly hurt — **found 2026-09-27** (TODO 194) · fixed `853a7019`

*(SR3 p.145)*: when a vehicle a rigger is jacked into takes **Serious** damage, the rigger resists **6M**
Physical. If it's **destroyed**, **6S**. The test is made with **Willpower**, with **no Combat or Control
Pool**, and includes any dump shock effects (p.156, [#198](#198)). This is separate from the
passenger-style collision damage the rigger also takes. Nothing offers this roll today: no code path
checks a VCR-mode vehicle's damage against its pilot.

Wanted: when a VCR-mode vehicle's condition reaches Serious or Destroyed, post a card offering the
pilot the 6M/6S Willpower resistance. Offer, never apply. The GM clicks the wound. This is a bug fix.
Guide: `guides/rules/rigging.md` has a note on this gap; remove it when fixed.

**Done 2026-09-27 (`853a7019`).** A `preUpdateActor` hook in `sr3e.js` watches VCR vehicles. When
damage rises into Serious or Destroyed, the client that caused it posts a 6M or 6S Physical
Willpower card, with no pools and no armour. The guide note is rewritten. Tests:
`tests/rigger-shock.test.mjs`, a mutant, and `tests/e2e/rigger-feedback.spec.mjs`.

## 200. ✅ Matrix Defragged IC sheet puts five agents in the wrong grade — **found 2026-09-27** (TODO 194) · fixed `6254b072`

> **Done 2026-09-27 on `fix/ic-agent-grades`.** `IC_AGENTS` now follows MDF p.34 (checked against the PDF),
> and `tests/matrix-defragged.test.mjs` pins all three grades. No migration: no IC has been used in
> production yet (Lance), so no stored actor carries an old grade.

`SR3EICSheet.IC_AGENTS` (`scripts/sheets/SR3EICSheet.js:24-27`), which fills the agent dropdown by
grade, disagrees with MDF p.34's "Available Agents" table:

| Agent | Code | MDF p.34 |
| :--- | :--- | :--- |
| Crippler, Gemini, Tracker | Gray | **White** |
| Sparky | Gray | **Black** |
| Killer | Black | **Gray** |

So a GM fielding White IC can't pick Crippler, Gemini or Tracker. Move them to the book's grades, and
add a test that pins the table. A world IC actor that already holds one of these names keeps its
stored grade. Decide whether a migration should touch it (fill blanks, never overwrite). The
Orthodox lists (`SR3EICSheetOrthodox.js`, `SR3EHostSheet.js:26`) follow SR3 core and are out of
scope. `guides/rules/decking-defragged.md` already follows the book. This is a bug fix.

## 201. ✅ A decker's dump shock: which attribute resists it? — **found 2026-09-27** (fixing #198) · fixed `a0139771`

Every decker dump shock card says *"Resist Dumpshock (Body)"* (the ⚡ tool, Convergence, and the
Orthodox deck crash; `SR3EActor.js`). **No book names an attribute for a decker.**
- **SR3 p.227**, *Dump Shock*: *"he risks Stun damage from dump shock. The Power of the damage equals
  the host's Security Value … The Damage Level is determined by the host's Security Code"* (Dump Shock
  Damage Levels table, p.226: Blue L, Green M, Orange S, Red D).
- **MDF p.27**, *Dumpshock*: *"The user must immediately resist Serious Biofeedback Damage. The
  attack's Power is equal to the System Rating"*, Stun for VR-Cold and Physical for VR-Hot.
- Only the **rigger** text (SR3 p.156) says *"with Willpower"*. The maintainer checked on
  2026-09-27 and found no other attribute given.

Needs the maintainer's ruling: Body, Willpower, or the GM's choice on the card. The soak card already
takes `resistAttr` (#198).

**Ruled 2026-09-27, the maintainer: Willpower** (*"it's a mental issue"*). This matches the rigger
rule on p.156. All three decker cards now pass `resistAttr: 'willpower'` (`a0139771`), and
`tests/rigger-shock.test.mjs` checks each one. The Orthodox level and track question is now [#202](#202).

## 202. ✅ Orthodox deck crash: dump shock's level and track — **found 2026-09-27** (fixing #198) · fixed `f40046dc`

The **Orthodox** deck-crash card (SR3 core Matrix) posts the host's Security Value at a flat
**Serious**, on a track chosen by user mode (VR-Cold Stun, VR-Hot Physical). That is MDF p.27's shape.
**SR3 p.227**, *Dump Shock*: *"he risks Stun damage from dump shock. The Power of the damage equals the
host's Security Value … The Damage Level is determined by the host's Security Code"*. The Dump Shock
Damage Levels table (p.226) gives Blue L, Green M, Orange S, Red D. So under the core rules the damage
is always **Stun**, and its level comes from the Security Code. The code is at `SR3EActor.js`, the
`orthodoxMatrixCM` crash branch, and it is pinned to Serious by `tests/matrix-defragged.test.mjs`
(TODO 119). Needs the maintainer's ruling before changing, since TODO 119 chose Serious for all three cards.

**Ruled 2026-09-28, the maintainer: follow the book's table** (they pasted it: Blue Light, Green
Moderate, Orange Serious, Red Deadly). The crash card is now always Stun, with the level from
`SR3EActor.orthoDumpShock` (`f40046dc`). The two Matrix Defragged cards keep MDF's flat Serious.
Tests: `tests/tables.test.mjs` and the mutant `orthodox-dumpshock-uses-ic-table`.

## 203. ✅ Spare clips belong to one weapon (43a6f36b) — **found in the 0.6.3 rules check, 2026-09-28**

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

## 204. ✅ Chunky Salsa ignores the map — asks the GM to draw walls the scene already has — **reported in play, 2026-10-11** (680422a4, ccff9e22)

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
Related: "chunky-salsa wall strength" in [#176](#176). The tool has walls but no barrier ratings.

**Maintainer's ruling, 2026-12-21:** keep as built — a wall falls only when breached (Power over twice its rating); a damaged wall still reflects; the GM can flip any wall.

## 205. ✅ Chunky Salsa's Power box shows 10 instead of the grenade's Power — **reported in play, 2026-10-11** · fixed `3d218466`

The `#cs-power` input in `_openChunkySalsaCalculator` (`scripts/sr3e.js`) is hard-coded
`value="10"`, but the `power` the tool computes with is seeded from `opts.power`. Opened by the
grenade flow, the box reads 10 while the damage labels and the result use the grenade's real Power.
Typing in the box then replaces the grenade's value. The level `<select>` has the same problem: `S`
is hard-coded as `selected` while `level` comes from `opts.level`. Fix: render both from `power` /
`level`. Test: a source-level check that the inputs are templated from the seeded values. This is a
bug fix, so it goes on `main`.

## 206. ✅ A second Initiative Pass doesn't reset the actions — **reported in play, 2026-10-11** · fixed `3d218466`

Observed: when a character gets a second activation (their next Initiative Pass), their actions are
not reset. The tracker carries over from the earlier pass and shows them as having already taken
2 Simple Actions. Expected: each pass starts with a fresh action allowance. Not investigated yet;
reproduce first. This is a bug fix, so it goes on `main`.

## 207. ✅ Healing can't target downed NPCs — **reported in play, 2026-10-11** · fixed `3d218466`

Observed: you can't heal an NPC who has been downed. Expected: a downed NPC can be healed like
anyone else. Not investigated yet; reproduce first, and check whether the patient list filters the
NPC out or the heal itself refuses. This is a bug fix, so it goes on `main`.

## 208. ✅ Healing patient list: players first, hostile NPCs last — **requested in play, 2026-10-11** — closed in 3807bc99

Order the 🩹 Healing patient list with the player characters at the top
(`SR3EQuery.isPlayerCharacter`), then other NPCs, and hostile NPCs at the bottom (token disposition
HOSTILE). Every actor stays in the list; this only changes the order. Pairs with [#207](#207)
(downed NPCs can't be healed). This is a request, so it is a feature and goes on a branch, separate
from #207's fix.

## 209. ✅ Barrier Ratings on map walls, and blasts that open ½-metre holes — 3ecbe527 — **requested 2026-10-11**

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
[#176](#176). This is a feature, so it goes on a branch.

**Shooting a barrier — added 2026-10-18 from the 0.7.0 rules check** (`rules/weapons.md#94`, `#95`, `#97`).
The weapon flow has no barrier target at all; the only barrier code is the GM's 🧱 Barrier Damage calculator
(`_openBarrierDamageCalculator`, `sr3e.js`) and the grenade wall button. When a gun can target a barrier, the
ammunition rules apply (SR3 p.116): **APDS** halves the Barrier Rating; **explosive / EX-explosive** make the
attack TN twice the Barrier Rating and the barrier takes damage as at half its rating; **flechette** doubles
the Barrier Rating.

**Built (3ecbe527).** Rating/material/door flags on the wall (wall config + 🧱 Wall Barriers bulk tool + scene default); the
"wall fell" dialog and Barrier Damage tool read them; the Effect Table's answer is a GM button that splits the wall and records the
original (↩ restore); APDS / flechette / explosive and firing-through in the Barrier Damage tool (`scripts/data/wall-barrier.mjs`,
TESTING 194). Rulings taken, for the maintainer to confirm: a door takes its rating from its material (security ×2) and is set open at
½ / 0 (SR3 p.125); a hole that runs past a wall's end is clamped to leave one stub; a wall shorter than the hole is kept but stops
blocking (so restore can bring it back); a hole is just gone wall, so later blasts and line of sight pass. Chunky Salsa does not read map
walls yet (that is [#204](#204)); it will take the rating from `SR3EWallBarrier.rating` when it does.

## 210. ✅ Throwing a grenade asks for the firearms skill — **reported in play, 2026-10-11** · fixed `3d218466`

Observed: throwing a grenade wants a firearms skill. Expected: a thrown grenade uses Throwing Weapons.
Check the book for the exact skill and page before fixing; a grenade launcher is a separate case and
uses Grenade Launchers. Repro: the **Offensive AP grenade**, thrown from the **Attack** button. Not
investigated yet. This is a bug fix, so it goes on `main`.

## 211. ✅ Action tracker reads as three actions — show it as "Complex OR two Simples" — **requested in play, 2026-10-11** — closed in 5694aeec

At the table, the tracker on the active combatant's row (`SR3EActionLedger.renderTracker`) was read
as everyone getting three actions. The GM buttons are **Complex · Simple · Simple · ↺** and the pips
are **Complex · Simple · Simple · Free**, laid out side by side. The rule is one Complex **or** up
to two Simple, plus one Free (SR3 p.105, p.107; `ActionEconomy.fits`). Wanted: a layout that shows
the choice, e.g. **[Complex] or [Simple][Simple]**, with the Free pip set apart (`+ Free`). Pips and
buttons both. No change to the rules or the buttons' behaviour (Complex and the second Simple still
end the turn). Test: a source-level check that the tracker markup has the "or" grouping. Add a
Foundry checklist step to look at it on a live row. Unrelated to [#206](#206) (the actions don't reset on a
second pass), which also makes the pips look wrong. This is a feature, so it goes on a branch.

## 212. ✅ GM undo for a Karma spend — **requested in play, 2026-10-11** — closed in ceddd694

**Audit 2026-12-02:** Built (33032a90, `ledgerRevert`). Live check left: undo "Learned <new skill>" (#220).

Observed: a GM has no way to undo a character spending Karma (raising a skill or attribute, etc.).
Today the GM fixes it by hand: put the Karma back and lower the stat on the sheet. Wanted: a GM ↺ on
a Karma spend in the 📒 Ledger ([#79](#79)) that puts back the Karma **and** reverts what
it bought, recorded in the ledger as a reversal (not deleted). It should follow the action tracker's
↺ pattern (`SR3EActionLedger.openUndo`): list what will change, every row untickable. Not
investigated beyond confirming there's no undo today. This is a feature, so it goes on a branch.

## 213. ✅ Show why Combat Pool is lower — the gyro halving it — **requested in play, 2026-10-11** · `e9360f15`

Reported on prod: Ploder's Combat Pool showed **2** with Quickness 4, Intelligence 4 and Willpower 2,
and nothing on the sheet said why. The cause was a Gyro Mount gear item not in Storage. That counts
as worn, and a worn gyro halves Combat Pool (SR3 p.282, TODO 18): ⌊5 ÷ 2⌋ = 2. The figure is
already computed: `derived.combatPoolBeforeGyro` (`SR3EActor.js`, `prepareDerivedData`) is set to the
full pool whenever a gyro is worn. But nothing in `scripts/` reads it, so the sheet never shows it.
Wanted: the Combat Pool display says it's reduced, e.g. `2 (5, halved: Gyro Mount)` or a tooltip
with the breakdown. Better still, give the whole breakdown: base (Q+I+W)/2, Combat Sense, armour
penalty (p.285), manual modifier, gyro, spent. The armour penalty is just as invisible today. Test: a
source-level check that the sheet reads `combatPoolBeforeGyro`. Add a Foundry checklist step with a
gyro in and out of Storage. This is a feature, so it goes on a branch.

## 214. ✅ 🧹 Clear blast marker button is black on black — **reported in play, 2026-10-11** · fixed `3d218466`

Observed: the chat card's **🧹 Clear blast marker** button is hard to read, with black text on a black
background. The markup is `SR3EActor._clearBlastButton` (`class="sr3e-clear-blast-btn btn-sm"`,
inline style sets only font-size and padding), so it gets no system colours. Expected: readable like
the other card buttons, using the `--sr-*` tokens. Check the disabled "🧹 Cleared" state too. Not
investigated further. This is a bug fix, so it goes on `main`.

## 215. ✅ Rules guide: explain Good Karma and the Karma Pool — **requested in play, 2026-10-11** · fixed `b7807823`

The guides' rules section (`guides/rules/`: combat, grenades, healing, reloading, rigging, decking)
has no page on Karma. Wanted: a `guides/rules/karma.md` explaining **Good Karma** (spent on
advancement) and the **Karma Pool** (spent in play: rerolls, extra dice, avoiding a disaster, and
how it refreshes), and how an award splits between them. Every twentieth point (tenth for humans)
goes to the Pool instead of Good Karma (SR3 p.244, p.246; `SR3EActor.karmaAward`). Also cover what
the sheet shows and where the 📒 Ledger records it. Every rule is checked in the PDF and cited by printed
page. Follow `guides/CLAUDE.md`, link it from `guides/rules/index.md`, then `node tools/linkcheck.mjs`.
Guide content, so it goes on a branch.

## 216. ✅ Adding Karma Pool to a roll didn't add any dice — **reported in play, 2026-10-11** · done 33032a90

Observed: ticking Karma Pool for a roll ("Use Karma Pool (N available)" in the roll options) rolled no
extra dice. RAW does allow it. SR3 p.246, *Buying Additional Dice*: *"A player may spend 1 point of
Karma to buy an additional die for use in a test, up to a maximum of however many skill, Attribute
or rating dice he is currently using (not including dice from other pools)"*, at an incremental cost
(1, then 2 more, then 3 more…). The other p.246 uses (re-roll failures, avoid a disaster,
buy successes) are separate. **Fixed in 33032a90 and walked live under #220 (item 4: re-roll ×2, buy, Done on a
plain and a weapon roll); audit 2026-12-02.** Original note: reproduce first, note which roll it was, and check
what the checkbox is meant to do. This is a bug fix, so it goes on `main`.

## 217. ✅ Ploder's Karma Pool is 9 after only 34 Karma — **reported on prod, 2026-10-11** · fixed `7747b293`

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

**Closed.** The award, refresh and import paths are right now: 34 Karma gives Pool 4 (human) or 2 (elf), in one award or
many (`tests/karma.test.mjs`, `tests/importer.test.mjs`). One gap remained and is fixed: ↺ on an older award took back
its recorded split, leaving a Pool point the next award granted again; the split now comes from the current Total Karma.
Old imports keep their figures: the GM sees an amber line with a confirmed **Set Pool to N…** button (never applied on
its own). World macros refresh themselves since TODO 261, so nothing needs deleting on prod. Ploder's own cause could not
be confirmed from the repo: [#410](#410).

## 218. ✅ Karma Pool editable by the GM only — **requested in play, 2026-10-11** · `1a4c47bc`

The maintainer: players should not be able to edit their Karma Pool. Make the field read-only on
the sheet for non-GM users. Spending it through the roll options (re-roll, extra dice, buy
successes) must still work for the player, and the GM can still type any value. Decide with the
maintainer whether Good Karma and Total Karma get the same lock. Note the design ethos says every
stat stays editable; this narrows that to the GM for this field, which still fits the trusted-GM
rule. Make it a render-time lock, not a data-model one, so GM writes and the GM-routed spend verbs are
untouched. Check whether a player's own sheet submit could still write it (the form submits every
named input). Test: a source-level check that the field is GM-gated, plus a Foundry checklist
step as a player. Related: [#217](#217) (Ploder's pool reads 9). This is a feature, so it goes on a branch.

## 219. ✅ Magic in the Shadows: the Good Karma uses — **requested 2026-10-11, from the Karma audit** — closed in 88ef849b

**Group:** 📕 Rules not implemented · **Systems:** karma, magic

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

**Built (2026-12-16):** initiation, groups, quickening, anchoring and the core-table foci were already built (`data/initiation.mjs`, `magic-group.mjs`,
`metamagic.mjs`, `anchoring.mjs`); the Spend window now opens them. New: the **first bonding** table with its reductions, **watchers**, **guard elementals**,
**serviteur**, **ally spirits** (design, formula, ritual of change) and **Good Karma given to free spirits** with what they spend it on —
`data/spirit-karma.mjs`, `FirstBonding`, `SR3ESpiritKarma.js`, TESTING §183. Rulings flagged in `.claude/rules/magic.md`.

## 220. ✅ 🧪 Test in Foundry — everything on branch `feature/karma-uses` — closed in ceddd694

**Audit 2026-12-02:** Steps still to walk are listed in the status above; unchanged.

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
**Walked 2026-12-03 by `tests/e2e/karma-walks.spec.mjs`:** a re-rolled 6 at TN 7+ going through 💥 and back; a held grenade drawing ONE marker;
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

## 221. ✅ Full Defense posts its auto-commit card and rolls the dodge twice — **found 2026-10-11** (testing #220) — closed in 1d2b7fe8

Found live in the test world while checking the Karma hold, then reproduced **without** Karma: an
attack roll (`rollPool` with `isWeaponRoll`, a `targetActorId`, 9M) against SWAT Team Member on Full
Defense (6 dice) posted the attack card, then **two** "🛡 Full Defense (6 dice auto-committed)" cards
and **two** "🎯 dodges" cards. Only one client was connected (mcp-api, a GM). A dodge declaration on
Full Defense clicks itself; the likely suspect is that click running once per rendered copy of the
card (the chat pop-up and the chat log both fire `renderChatMessageHTML`) without the one-shot guard.
Not investigated further. Check whether the second dodge roll also posts a second soak card. This is
a bug fix, so it goes on `main`.

**Fixed (1d2b7fe8).** The declare handler's only guard was `_claimBtn`, a Set private to one module instance in
one browser; it ignored the `already` answer of its own `sr3e.card.mark` claim (GM-serialised, first claim stands).
It now stands down on `already`, and `_usedButtons`/`_autoOpened` are shared on `globalThis` so a second evaluation
of sr3e.js (hot reload) cannot act as a first. Foundry was not running, so the exact duplicate path was not
reproduced live; the soak card follows the dodge once per declaration. Test: `tests/dodge-declare-once.test.mjs`
(source-level, no mutant possible: sr3e.js is not importable). Live steps: LIVE-CHECKS.md section 43.

## 222. ✅ Guide pages: physical adepts, spells, initiation, weapons, vehicles, drones — **requested 2026-10-11** · `b7129853`

The maintainer asked for six new pages on the SR3 Table Reference (`guides/`), each written like the
existing ones (`guides/CLAUDE.md`): every rule checked in the PDF and cited by printed page, tables
transcribed from the book, worked examples with checked arithmetic, and a "Doing it in The 2nd
Chumming (Foundry)" section. Build and run `node tools/linkcheck.mjs` before each commit.

- **Physical adepts** — Power Points, the powers (SR3 p.168–171; MitS), buying Power Points with
  Good Karma (p.168), and how the sheet tracks them.
- **Spells** — learning (p.180), Force, Drain, categories, Spell Pool, sustaining, the core spell
  list (SR3 p.178–198); the system's cast flow.
- **How to initiate** — grades, the Karma cost, ordeals, groups, metamagic (MitS). Pairs with
  [#219](#219), which builds the same rules into the system.
- **Weapons** — firearm classes, the Weapon Range Table, ammunition, accessories, melee (SR3
  p.276–284); some of it is already on `rules/combat.md` and `rules/reloading.md`, so link, don't repeat.
- **Vehicles** — vehicle stats, Driving Tests, crashes, vehicle combat (SR3 p.134–150; R3).
- **Drones** — rigging drones, the Control Pool, remote control and jumping in (SR3 p.44, p.301; R3);
  `rules/rigging.md` exists, so extend or link.

Guide content, so each goes on a branch.

## 223. ✅ Limited spells: a limit taken off Drain instead of off the learning cost — **found 2026-10-12** (writing the Spells guide, #222) — closed in 27d5e14a

SR3 p.180–181: a fetish (−1) or exclusive (−2) limit *"may either reduce the Force of a spell for
purposes of Drain, or reduce the Karma cost and difficulty to learn the spell, by its modifier. The
player chooses which when the spell is learned. The reduction in Force for Drain purposes also affects
whether or not the caster suffers stun or physical Drain damage."* The book's example: Grandfather
Bones, Magic 6, learns Fireball at Force 8 with the exclusive limit taken off Drain, so it Drains as
Force 6 and stays Stun.

The system has only the cost half: the Spend Karma calculator's *Learn a spell* dialog takes a limit
modifier off the Karma (`SR3EActorSheet`, the `spell:` branch; `GoodKarma.spellCost(force, limit)`),
and nothing records which way the limit was taken. The cast flow (`SR3EItem.rollSpell`) computes the
Drain Power and the Stun/Physical switch (Force > Magic, SR3 p.180) from the full Force.

- Record the limit on the spell: `system.limit` (`''` / `fetish` / `exclusive` / both, which p.180
  allows "separate in purpose") and which side each one is taken off (Drain or learning).
- When it's taken off Drain, the cast subtracts it from the Force **before** both the Drain Power
  (half the Force, plus the spell's modifier) and the Force-versus-Magic check. The learning-side
  limit stays as it is.
- Say so on the cast card, and warn (never refuse) when a fetish-limited spell is cast — the fetish
  must be touching the caster — and that an exclusive one is an Exclusive Action (p.160).
- Unit tests for the Drain Force with each limit, a mutant for the full Force, a source check that
  the cast reads the spell's limit, and a LIVE-CHECKS.md step.

**Fixed (27d5e14a).** `system.limitFetish` / `system.limitExclusive` (`''`/`'drain'`/`'learning'`) on the spell; the Learn-a-spell
dialog asks where each limit is taken (the old free number is gone); `SpellLimits` (`scripts/data/spell-limits.mjs`) gives the
Drain Force and the learning reduction; the cast drains as the reduced Force (Stun/Physical test, Drain Power, Drain card) and
warns, never refuses. No migration: old spells default to unlimited. Tests `tests/spell-limits.test.mjs`, mutants
`limited-spell-drains-at-full-force` and `limit-off-the-cost-also-cuts-drain`; LIVE-CHECKS.md section 44. Not modelled: the
reduction on Dispel/other Drain sources, and Exclusive Actions forcing a drop.

This is a feature, so it goes on a branch.

## 224. ✅ Drones in RCD ignore SR3 p.154 — **found 2026-10-12** (writing the Drones guide, #222) · fixed `28a4ccdc`

The captain's chair (RCD) dropped a VCR rigger's Initiative bonus, and RCD drones rolled the rigger's
Gunnery and vehicle skill instead of their own Pilot Rating. Fixed in `Rigging.droneTestRoller` /
`usesVcrInitiative`; live check in LIVE-CHECKS.md, *RCD with a VCR — the captain's chair*.

## 225. ✅ Typing a Combat Pool total under a gyro stores the wrong modifier — **found 2026-10-17** (building #213) — closed in 13b5c53d

With a worn gyro harness the Combat Pool is halved, rounded down (SR3 p.282). The Combat Pool box passed
`combatPool − combatPoolMod` — the ALREADY-HALVED pool — as the base its typed total is subtracted from, so a
character with base 5 (shown 2) who typed 4 stored a modifier of +2, which makes the pool ⌊7 ÷ 2⌋ = 3. Without
a gyro the two agree. **Fix:** `CombatPool.modForTotal` (`scripts/data/combat-pool.mjs`) inverts `figure()`
exactly — the smallest modifier that reads the typed total; the sheet passes base + Combat Sense − armour and a
`data-pool-gyro` flag. A total that cannot be hit (negative, fractional) is rounded to the nearest and warned,
never refused. Live step: LIVE-CHECKS.md §50. This is a bug fix, so it goes on `main`.

## 226. ✅ Pain Resistance against pain itself — **found in the 0.7.0 rules check, 2026-10-18**

**SR3 p.170:** besides offsetting wound modifiers, *"The level is subtracted from your target numbers to resist
pain"*: torture, a painful disease, interrogation. The system reads `painResistance` only for the wound lookup
(rules check `magic/physical-adepts.md#74`). Wanted: the level offered as a TN reduction on a test the GM marks
as resisting pain (a roll-dialog row, or a GM tool), stated, never applied without a click. **The maintainer,
2026-10-18:** not needed now.

## 227. Off-road Handling and Speed — **found in the 0.7.0 rules check, 2026-10-18** ✅

**SR3 p.130:** most ground vehicles have two Handling ratings, the second used *"in off-road terrain"*, and a
ground vehicle off-road also halves its Speed. The packs carry `handlingOffRoad`, but every Driving Test, chase
action and Crash Test reads `handling.base` (rules check `rules/vehicles.md#7`). Wanted: an on/off-road choice on
the Driving Test, the Crash Test and the Chase Scene (per participant), which picks the Handling and halves Speed.
**The maintainer, 2026-10-18:** may be a bigger issue (the chase's terrain rows, the Collision tool, drones) — a
feature, on a branch.

**Built 2026-12-09** (`scripts/data/off-road.mjs`; scope ruled by the maintainer the same day): car, motorcycle, military
and drone get the choice, saved on the vehicle; the Speed Rating halves (not a typed current speed), off-road suspension
(SR3 p.131) exempts it with an editable override, and Restricted / Tight terrain only hints. Not run live (needs a full
Foundry restart): LIVE-CHECKS.md §100.

## 228. ✅ (commit 16d8163a) Initiation, metamagic, geasa and magical groups — **found in the 0.7.0 rules check, 2026-10-18**

Built on branch `claude/sad-leakey-91c5ef` (maintainer's scope, 2026-12-11: core initiation + geasa): the Karma cost
(MitS p.58), the three options, ordeals as cost plus their direct effects (asceticism, geas), learning a technique
recorded with who may learn what, and geasa with a broken-geas penalty. Rules in `scripts/data/initiation.mjs` and
`geasa.mjs`; the block on the Magic tab is `scripts/SR3EInitiation.js`. What it left became 378-381.
Checked against MitS pages 24, 30-33, 57-61, 69-70 (PDF = printed + 2).

**Seen in play, 2026-10-23:** an adept can spend Karma on a power point without initiating. The maintainer:
that purchase should follow the *Magic in the Shadows* rules for it. Not investigated yet (page to find in MitS).

## 229. Learning spells, and starting Spell Points ✅ — **found in the 0.7.0 rules check, 2026-10-18**

Rules check `magic/spells.md`: the system charges the Karma (Force) to learn a spell but models nothing else.
- **Learning** (SR3 p.180): a teacher (≈ 1,000¥ × Force) or a formula of your tradition; a lodge or Sorcery
  library; a Sorcery Test (Magic Background complementary); days = Force ÷ successes; failure wastes Force days.
- **Formula prices** (SR3 p.305): L/M/S/D Drain → Force × 50 / 100 / 500 / 1,000¥, availability Force/24 hrs …
- **Spell Points at creation** (SR3 pp.54-55, p.60): 25 for a full magician (aspected per the table), 1 per Force,
  bonding foci at 1 per Karma, extra points at 25,000¥ each up to 50, nothing above Force 6.
- **Permanent spells** (SR3 p.178): the base time to sustain by Drain Level (L 5 / M 10 / S 15 / D 20 Turns,
  ÷ successes allocated) — the table exists only in `SR3EHealing.js`; the cast flow doesn't offer it.

## 230. ✅ Detection spells: range and results — **DONE 2026-12-12** — **found in the 0.7.0 rules check, 2026-10-18**

**SR3 p.192:** a detection sense reaches **Force × Magic** metres, and the successes read off the Detection
Spell Results table (1 general knowledge … 4 accurate and detailed). The target-number table (in sight 4, out of
sight 6, another plane 10, + Force behind an astral barrier) is being fixed in 0.7.0 with the spell TNs; the range
and the results table are not modelled (rules check `magic/spells.md#68`, `#88-92`).

## 231. ✅ Drones from a deck: actions, subscriber lists, range, sensors — **done 3fb1f146** — **found in the 0.7.0 rules check, 2026-10-18**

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

## 232. ✅ The Karma award table — **found in the 0.7.0 rules check, 2026-10-18** — done e1c1635f

**Group:** 📕 Rules not implemented · **Systems:** karma

**SR3 p.244:** team Karma (survival, success, danger) and individual awards (good roleplaying, guts, smarts,
motivation, right place / right time, surprise, humour and drama), with the 12-point ceiling for one run. Today the
GM types a number into Award Karma / Session Rewards (rules check `rules/karma.md#13-22`). Wanted: the table as
tick-boxes that total a suggestion the GM can edit. Also not modelled from the same page: Good Karma is spent
**between adventures** with training time (p.244-245, `#25`), the Open Test Karma re-roll
(`KarmaPool.openTestRerollCost` exists, nothing calls it, p.246 `#71`), and Karma Pool committed to extended
actions (p.248, `#74`).

**Done (e1c1635f):** `data/karma-award.mjs` + tick-box table in Award Karma… and Session Rewards (suggests, GM overwrites); Karma Pool on extended actions
(`karmaPoolCommitments`, refresh warns); the Open Test re-roll (`🎲 Open Test`, `OpenTest.rerollLowest`); a Good Karma between-adventures note beside the
existing Training test. ⚠ The core book prints NO amounts for team Karma (survival / success / danger), so those three are the GM's typed numbers.
**Maintainer's rulings, 2026-12-17:** team Karma stays as typed numbers; the batch price (1 / 3 / 6) for the Open Test re-roll is right; the 🍀 re-roll goes on EVERY Open Test — added to the adept Centering Open Test and the Chase Scene Driver Points (one shared card and button, `SR3EOpenTest.karmaHtml`). TESTING §194.

## 233. ✅ Rockets and missiles — **found in the 0.7.0 rules check, 2026-10-18** — closed by e2d3df3e (the pack is built; TESTING §127, §181)

**Group:** 📕 Rules not implemented · **Systems:** ranged, gear

**SR3 pp.279-281:** anti-personnel, anti-vehicle and high-explosive rockets and missiles (16D, blast −1/.5 m,
−8/m, −1/m), missile Intelligence as targeting circuitry. None ship in the SR3 packs, and the launcher flow has no
rocket/missile path (rules check `rules/weapons.md#101-109`). Wanted: the items, and the attack using the blast
rules the grenade flow already has, with missile Intelligence added.

**Built, waiting on the pack build** (2026-12-08): `scripts/data/rocket.mjs`, the attack flow and the six items in
`packs-src/`. Left: `npm run packs:build` with Foundry closed, then LIVE-CHECKS.md §127. Remainders are [#365](#365).

## 234. ✅ Vehicle weapon mounts: hardpoints, firmpoints, fixed mounts — **found in the 0.7.0 rules check, 2026-10-18** · built `442ec55e`

**Live check 2026-12-03 — `tests/e2e/vehicle-mounts.spec.mjs`:** every TESTING §78a step passes live at 08ce8569 (mount points, signature, Weapon Value, the firmpoint warning, the turret's fire-dialog line, the pintle and ring boxes, the orphaned mount, and a personal gun unchanged).
**SR3 p.307:** hardpoints carry heavy and vehicle weapons (MMG and larger), firmpoints lighter ones; a vehicle's
**Body** sets how many it can have (a hardpoint takes 2 points); fixed mounts fire in a fixed arc, with recoil
halved and Signature −1 (rules check `rules/vehicles.md#10`, `#64-67`). The vehicle-mods data has no Legal or RC
fields for the mount rows either. Wanted: mounts as vehicle slots with capacity from Body, and their effects on the
vehicle-weapon roll.

**Read (2026-10-27), R3R p.135-136:** a hardpoint counts 2, a firmpoint 1, the total no more than Body; heavy weapons (MMG and
larger) and vehicle weapons on hardpoints only, LMGs and small arms on firmpoints; fixed mounts halve recoil before RC (cancelling
the heavy doubling); an external mount — or an internal one while its weapon is out — is Signature −1; a personal firearm on a
fixed mount or turret needs a conversion kit (pintle and ring mounts do not). **Decided:** a weapon links to its mount
([#265](#265)). Next slice after the budget.

**Built (2026-10-27):** `scripts/data/vehicle-mounts.mjs` (`tests/vehicle-mounts.test.mjs`; mutants `mount-halve-keeps-heavy-double`,
`mount-halve-rounds-up`, `mount-vehicle-weapon-on-firmpoint`). A firearm or vehicle weapon carries `system.mountId`, picked on
the vehicle's Weapons tab. The Mods tab shows **Mounts used / Body** (a hardpoint 2, a firmpoint 1, a pintle 1, a ring 2, turrets
by the Weapon Values Table, p.140), each mount's weapons, a turret's Weapon Value used / allowed, and warns: over Body, a heavy
or vehicle weapon on a firmpoint, a vehicle weapon on a ring, a turret over its value, a weapon whose mount is gone. Notes: the
conversion kit for a personal firearm on a fixed mount or turret (p.136), a fixed mount holding two weapons, a weapon the table
does not value. **Signature is shown, never changed** (the maintainer, 2026-10-27): external mounts −1, each turret −1 (not a
concealed pop-up), an internal mount −1 more while its weapon is out. **A firearm on a mount fires with it**: fixed mounts and
turrets halve the uncompensated recoil, **rounded down** (the maintainer), and cancel the heavy double (the shotgun burst double
stays); a pintle gives RC 2 (p.138), a ring RC 6 (p.139), in their own box in the fire dialog, never written back. LIVE-CHECKS.md §78a.
Missile mounts and launch control systems (p.137) are not weapon mounts here. Vehicle weapons' recoil: [#282](#282).
- **Reversed 2026-10-27 ([#265](#265)):** the Signature is APPLIED — the maintainer: "I was wrong, External fixed mounts
  reduce the vehicle's Signature by 1 (SR3 p.307)". The standing −1s reach the rolls through `vehicle-mods.mjs`; the conditional
  ones stay notes.

## 235. ✅ Weapon accessories as mounted items with effects — **requested 2026-10-18, from the 0.7.0 rules check** · built in TODO 276 `f31802fc`

Today a firearm's accessories are a text field plus a few flags (`smartgun`, `laserSight`, [#18](#18)), and
the bracketed integral-accessory RC is a fire-dialog tick the shooter remembers per gun (`recoilModIntegral`,
`integralInUse`, `scripts/data/integral-rc.mjs`, commit `11c4a658`). **The maintainer, 2026-10-18:** the tick
"works for now"; do this better. Wanted, from the book (rules check `rules/weapons.md`):
- **Mounts** (SR3 p.280, p.276-277): top, barrel and underbarrel, one accessory each (`#210`); an accessory as
  an item installed on a mount, from the gear packs.
- **Their effects read from the installed item**, not the text: gas vents and stocks/tripods as RC (and
  whether a folding stock or tripod is deployed, replacing the tick), scopes (magnifying scopes shift the range
  column one per rating point, p.110 `#64`; imaging scopes can't be used with a smartlink, p.280 `#233`),
  laser sights, smartguns.
  - **Magnification is any image-magnification device, not only scopes** (the maintainer, 2026-10-24). SR3 p.110: these
    systems *"change a weapon's range category by a number equal to the device's rating"* (a Rating 2 scope at long range
    shifts two places left; never below short range); p.113 *"Image magnification equipment reduces the weapon's range to its
    target and the associated base target number."* So the attack flow reads the rating from the shooter's mounted Imaging
    Scope, a worn helmet's Electronic/Optical Magnification (Armor) (rating 3, [#266](#266)) and cybereye vision
    magnification ("Eyes, Vision Magnification, Electronic/Optical", rated). **They do not stack** (the maintainer,
    2026-10-24: "short answer no") — the core book is silent (pp.110, 113, 280, and the cyberware entry "Vision
    Magnification": it works "in the same manner as an imaging scope"), so the shift is ONE device's rating: the highest the
    shooter has in use. Today the GM TN window's "Image magnification — Special" line (`scripts/SR3ECombatModifiers.js`)
    applies nothing.
- **Compatibility** (SR3 p.276-277, `#194`): revolvers take no silencer or sound suppressor, hold-outs …
- **Costs** (SR3 p.282): an internal smartgun doubles the gun's price (`#229`); combo imaging scopes add their
  components' costs (p.280).
A feature, on a branch, with a migration that turns the current text into installed items where it can.

**Closed 2026-10-27 — built by [#276](#276)** (branch `claude/quirky-mayer-32wuvg`): accessories are mods installed inside the gun
(`scripts/data/item-mods.mjs`), one per top / barrel / underbarrel mount, warned when taken (`58c1d896`); RC, smartgun and laser
sight read from the installed mod (`WeaponAccessories.flag`, `IntegralRC.totalComp`); magnification from a scope, a helmet or
cybereyes, the highest only (`e70bc8ca`, `be742ce0`); bipods and tripods in the GM's TN window (`69040d3e`); the printed text
filled as `integral` mods in the packs and by the 0.9.0 migration, the text left as it is (`f31802fc`). **Not built — carried into
[#276](#276)'s open list:** compatibility by weapon class (revolvers no silencer, hold-outs …, SR3 pp.276-277), the internal
smartgun's price (p.282) and combo imaging scopes' (p.280), imaging scope with a smartlink (p.280), and the printed bracketed RC
(folding stock, integral tripod), which is still the fire dialog's tick.

## 236. ✅ Magic Loss checks for the other triggers (`8a503477`) — **found in the 0.7.0 rules check, 2026-10-19**

**Group:** 📕 Rules not implemented · **Systems:** magic, adepts

The Magic Loss check itself is right (2D6 at or under Magic, a 2 always loses — SR3 p.160, `MagicLoss.lost`), but
only the healing flow (a Deadly wound, an Awakened patient treated without the +2) calls for it. The book also calls
for it on **drug abuse**, **disruption in astral combat** (SR3 p.175, "must immediately check for Magic Loss"),
and **straying from a totem's path** (rules check `magic/physical-adepts.md#15`). Today the banishing card and the
drug text only say "check for Magic Loss". Wanted: each of those offers the check as a button, never rolled for the
player.

## 237. ✅ One primary drone, and firing only from it (f50c5cd3) — **found in the 0.7.0 rules check, 2026-10-19**

**SR3 p.154:** a rigger operates only one drone in primary mode; **p.157:** *"Riggers operating through a cybernetic
link can use their Combat Pool dice only with the primary drone"*, and only the primary fires its weapons. VCR is
exclusive on the actor sheet's path, but the vehicle sheet's VCR button doesn't enforce it, and a secondary drone's
weapon roll isn't flagged (rules check `rules/drones.md#12`, `#66`). Warn, never refuse.

## 238. Spells on vehicles: Body and half Armor on the Object Resistance — **found in the 0.7.0 rules check, 2026-10-19** ✅ `5c3d4e8f`

**Group:** 📕 Rules not implemented · **Systems:** magic, vehicles

**SR3 p.182-183:** a spell cast on a vehicle adds the vehicle's **Body** and **half its Armor** to the Object
Resistance target number. The Object Resistance Table is in (`SpellTarget`, 0.7.0) and the card states the Body and
Armor, but they are not added (rules check `magic/spellcasting.md#51`). Wanted: added to the TN, shown in the breakdown,
GM-editable.

## 239. Shock Glove charges ✅ `75d81c71` — **found in the 0.7.0 rules check, 2026-10-19**

**Group:** 📕 Rules not implemented · **Systems:** melee, gear

**Closed 2026-12-17** (75d81c71): `ShockCharges` (`scripts/data/shock-charges.mjs`) counts the glove's 8 discharges and 1-hour recharge (SR3 p.276) and the Shock Hand's 12 uses (M&M p.42). A hit that delivers the shock is one use; the melee card offers ⚡ Spend a charge; a spent glove delivers no extra (the GM can deliver it anyway); the item sheet edits the count and recharges. Tests `tests/shock-charges.test.mjs`, 0.10.0 migration for the shipped sentence, TESTING §198. Rules: `.claude/rules/melee-combat.md`.

**SR3 p.276:** the glove *"can be discharged 8 times"* and then recharges for an hour; the M&M Shock Hand recharges
after 12 uses (M&M p.42). The stun and the extra 7S Stun are in (0.7.0); the charges are only stated (rules check
`rules/weapons.md#143`). Wanted: a charge count on the item that a hit spends, with a warning (never a refusal) at 0.

## 240. ✅ Pack clean-up: truncated vehicle names, aircraft typed as cars — **found 2026-10-18** (be960ff3)

**Group:** 📦 Content gaps · **Systems:** packs, vehicles

Found while adding stall speeds: three Rigger 3 vehicles are named just **"A"** (r3.192), **"P"** (r3.176) and
**"Lockheed"** (r3.178), and three aircraft are typed **car** (the Lockheed C-260 Transport, "Lockheed", "A"). Read
the R3 rows for the full names and types, fix the pack (`packs-src/sr3e-r3-vehicles/`) and its source data, with a
migration that renames owned copies still carrying the short names.

**Also found 2026-10-24 (TODO 257):** the **N-C Bergen (tractor)** and **(trailer)** (r3.192) are a road train typed
**fixedwing**, and the **Vulkan Electronaut** is a minisub typed **ship**. Check both against the R3 rows.

**Done 2026-12-21 (be960ff3):** read against the Rigger 3 Vehicle List. "A" is the A/S-K Grande Concorde Semiballistic (R3 Revised
p.193), "Lockheed" the Lockheed Arrow HSCT, "P" the Pratt & Whitney Sundowner aerial sprayer drone; the same sweep found
"Aeroquip" (Redback Express resupply drone), "Biohm" (Blohm & Voss River Commander) and "Harland" (Harland & Wolff Classique) cut short
the same way. The Lockheed C-260, Lockheed Arrow and Grande Concorde are fixed-wing; the Bergen road train ("Loco., Non-Rail") is a
ground vehicle; the Electronaut is a mini-sub (submarine). 0.10.0 migration `PackFixes0100`; `tests/r3-vehicle-names.test.mjs`.

## 241. ✅ A player can't end their own turn — **reported in play, 2026-10-23** — fixed in 7732baf9

Observed: a player moved their character and clicked End Turn; Foundry said they did not have permission.

**Cause:** core lets a player write only `round`, `turn` and `combatants` on a Combat (`common/documents/combat.mjs`
`#canUpdate`); `SR3ECombat.nextTurn` also writes the queue flags. **Fix:** a non-GM `nextTurn` asks the GM
(`sr3e.combat.nextTurn`): owner of the acting combatant only, and only while it is still the one they saw acting.
Tests `end-turn`; e2e `end-turn.spec.mjs` (Player2 ends it, Player3 cannot) passed 2026-10-23.

## 242. ✅ Tied initiative is listed out of acting order — **reported in play, 2026-10-23** — fixed in 63291fe0

Observed: when several combatants roll the same initiative, the tracker does not list them in the order they
will act.

**Cause:** core's `_sortCombatants` breaks ties by combatant id; the queue by the `tieBreak` rank (Reaction, then
a dice-off). **Fix:** `SR3ECombat._sortCombatants` uses the rank; `startCombat` and the initiative-edit hook
re-point `turn` after the re-sort (core keeps it on the same combatant). Tests in `initiative`; live: four tied
on 12, rows = queue = turns walked.

## 243. ✅ Full Defense carries into the next round — **reported in play, 2026-10-23** — fixed in 7de126d0

**Cause:** the tracker's Next Round control bypassed the round upkeep (only End Turn ran it). Fixed by an `SR3ECombat.nextRound` override; tests in `initiative`, `shock-stun`. Verified live 2026-10-23: Next Round clears Full Defense, advances one round, re-rolls.

Observed: Full Defense stayed in effect the next round. Possibly a regression of `30bab18` ("Full Defense ending
at a turn boundary", see #7). Not investigated yet. A bug fix, on `main`.

## 244. ✅ Can't find how to make one melee attack against several opponents — **reported in play, 2026-10-23** — fixed in e6e21e21

Observed: the maintainer could not see how to attack more than one opponent in melee. [#38](#38)
says both halves (ranged and melee, SR3 pp.122-123) were done 2026-08-19.

**Found:** both. The rule is one melee attack per opponent, +2 TN per further opponent (prefilled in the GM
window) — but nothing on screen said so, and each further opponent was charged another Complex Action, where
SR3 p.122 reads *"Characters may attack more than one opponent with a Complex Action."* **Fix:** melee opponents
are marked in `targetsThisPhase`; `PhaseTargets.sameMeleeAction` stops the second charge; the melee card carries
a line saying how (or that this is a further opponent). Tests in `phase-targets`, mutant
`melee-each-opponent-a-new-action`. **Walked live 2026-10-23** (`test-shadowrun`, SWAT vs Troll then Ploder in one
phase): the second card says "Opponent 2 … same Complex Action", the ledger holds one Complex, attacker TN 4 → 6.

## 245. ✅ The melee GM window should pick up Prone — **requested in play, 2026-10-23** — merged in c79ec332

Wanted: when a combatant is prone, the melee GM difficulty window knows it and ticks Prone itself. A feature, on
a branch.

**Done 2026-10-24.** Built on `feature/melee-prone` (dd03058e, 9b23ce0c) and merged. SR3 p.123 "Opponent prone −2": the GM window preselects its "who is DOWN" row from the fighters' Prone status (token or actor, `MeleeProne`), adds "both of them" (−2 each — the maintainer, 2026-10-24); with no window the flow applies it and the card says so. Tests `melee-prone`, 3 mutants. **Not yet walked live** — the agent's Foundry checklist is in the merge's branch report.

## 246. ✅ NPC-side buttons in their own colour — **requested in play, 2026-10-23** — merged in 1609522d

Observed: on a melee card the GM rolled the player's side by accident. Wanted: buttons for an NPC's side in a
different colour so the GM can tell them apart. A feature, on a branch.

**Done 2026-10-24.** Built on `feature/npc-corner-colour` (5b699258) and merged. The NPC corner's Submit on all eight two-corner cards is violet (`--sr-npc`, `NpcCorner`), set when the card is posted (the maintainer: "I just need to know what not to click"). Tests `npc-corner`. **Not yet walked live** — the agent's Foundry checklist is in the merge's branch report.

## 247. ✅ Trim the token status list to what Shadowrun uses — **requested in play, 2026-10-23** — merged in 7e5e6ccc

Wanted: a shorter status-effect list. Today the system appends its six statuses to Foundry's list and removes
none of the core ones; there is no setting. A feature, on a branch.

**Done 2026-10-24.** Built on `feature/status-effects-trim` (30c54cb7) and merged. GM menu Configure Status Effects; 13 of 34 core statuses shown by default, hidden ones kept (`hud: false`) and still removable from a token; existing worlds get the trimmed list too (the maintainer, 2026-10-24). Tests `status-effects`. **Not yet walked live** — the agent's Foundry checklist is in the merge's branch report.

## 248. ✅ Flechette seemed to do nothing against armour — **reported in play, 2026-10-23** — not a bug, closed in ef3b7cf3

Observed: flechette did not appear to affect armour. SR3 p.116 makes flechette *stronger* only against
unarmoured targets (armoured: max(Impact × 2, Ballistic)), so this may be correct.

**Closed 2026-10-23, the maintainer:** a misremembered rule (flechette assumed to be better against armour).
The system follows p.116; no change.

## 249. ✅ Resolve every NPC in a grenade blast at once — **requested in play, 2026-10-23** — merged in 84588b41

Observed: the GM resolves each NPC in a blast one by one. Wanted: all NPCs resolved in one step; player
characters unchanged. A feature, on a branch.

**Done 2026-10-24.** Built on `feature/blast-batch` (a540dad7, 3cceee7d) and merged. One GM button resists every NPC and GM-side drone in a blast onto one summary card; player characters, ordinary vehicles and player-rigged drones keep their own cards (the maintainer, 2026-10-24). Nothing applied. Tests `blast-batch`, 5 mutants. **Not yet walked live** — the agent's Foundry checklist is in the merge's branch report.

## 250. ✅ Remove the blast marker once the blast is resolved — **requested in play, 2026-10-23** — merged in 84588b41

Wanted: the blast marker disappears as soon as everyone in the blast has been resolved. A feature, on a branch.

**Done 2026-10-24.** Built with #249 and merged. The marker clears once every caught target's resistance has FULLY finished (every 💥 rolled) or been ✕'d; walls stay out (the maintainer, 2026-10-24). Spell AoE and clouds stay manual. **Not yet walked live** — the agent's Foundry checklist is in the merge's branch report.

## 251. ✅ The initiative tracker stops working after 4–5 rounds — **reported in play, 2026-10-23** — fixed in 7cd2a4f9

Observed: after four or five rounds the tracker failed. The maintainer had been removing knocked-out
combatants from combat and suspects that.

**Cause (reproduced in `test-shadowrun`):** a removed combatant's slots stayed in the round's stored queue
until the next round. Removing the acting combatant made the next one act twice; a leftover later slot fell
back to `turn: 0` and gave the top tracker row an extra turn. **Fix:** `RoundQueue.prune`
(`scripts/data/round-queue.mjs`) from a `deleteCombatant` hook and from `nextTurn`. Tests `round-queue`, mutants
`round-queue-keeps-removed` / `round-queue-skips-next-survivor`; live: 7 rounds with mid-round removals, clean.

## 252. ✅ Unconscious combatants leave the initiative order at the next round — **requested in play, 2026-10-23** — fixed in 7732baf9

Wanted (the maintainer): someone knocked unconscious is taken out of the initiative tracker automatically at the
start of the next round. **Agreed 2026-10-23 (the maintainer: "skip is fine"):** keep them on the tracker but give them no slots in the
new round's queue (they are already marked defeated when a track fills), so one who wakes acts again without the
GM re-adding them. **A bug fix, on `main`** — the maintainer's call, 2026-10-23.

**Done:** `buildRoundQueue`, `_assignTieBreaks` and the round's re-roll skip `isDefeated`. Knocked out mid-round, they
keep that round's slots ("on the next round"). Tests in `initiative`; live in `test-shadowrun`: out of round 2,
back in round 3 once no longer defeated.

## 253. ✅ e2e `melee-two-corner` times out on the attacker's pool charge — **found 2026-10-23** — fixed in 9bcea9d2

Observed: `npx playwright test tests/e2e/melee-two-corner.spec.mjs` fails three runs in a row: the card resolves
(Melee Result posted) but the poll for the attacker's `combatPoolSpent` = before + 2 times out. Also fails with
this morning's scripts (`73af510a`), so it predates the day's fixes.

**Cause:** the test's 2-minute budget, not the code — the error was the *test* timeout firing inside a poll. Every
client runs software WebGL; with `--timeout=360000` it passed in 4.6 min, with or without the Gamemaster tab.
**Fix:** `test.slow()` on that test, as `melee-wounds` already has. Passed at 4.3 min.

## 254. ✅ Carried grenades count as in hand — **reported in play, 2026-10-23** — fixed in 6d583aa0

Observed (the maintainer, on an old player character): grenades that were only carried counted as being in hand.
**Cause:** weapons from before Ready Weapon (0.6) hold `ready: true`, the field's initial; new ones arrive put away
(TODO 135). **Fix:** migration **0.7.1** puts away grenades on characters and NPCs (`ReadyWeapon.putAwayCarriedGrenade`).
Tests in `ready-weapon`, mutant `old-sheet-grenades-stay-in-hand`; live: an old-style grenade put away on load.
⚠ `tests/migrations.test.mjs` is red until the release bumps `system.json` to 0.7.1 — **the maintainer's decision,
2026-10-23** ("Main, red until release"). Until then the migration also re-runs on every GM load.

## 255. ✅ Cyberlimb Mods: book errors in the packs, and in-limb cyberweapons have no attack — **found 2026-10-23** — fixed in adda40fc

Found while answering "Smartlink-2 is .5 in Nullsheen but .25 here". The .25 entry is the copy built INTO a
cyberlimb (category `Cyberlimb Mods`; SR3 p.303, M&M p.36), which is correct for that install. The audit of all
145 such entries (`audit/cyberlimb-mods-audit.md`) found:

- **17 fields in 12 entries disagree with the book**: the DNI's price and legality (SR3 p.303, M&M p.39), the
  Built-In Smartgun Link's availability and Street Index (SR3 p.303), the Tracking Mount's price (M&M p.41),
  four legality codes (M&M pp.37, 39, 40), a fingertip compartment in a cyberlimb at .1 Essence (SR3 p.303 says
  none), Smartlink II (Internal) at an unprinted 3,200¥ (M&M p.32), and a second Rigger Decryption Module [1]
  that is the [10]. The list is `PACK_CORRECTIONS` (`scripts/data/cyberlimb-mods.mjs`), applied by
  `tools/fix-cyberlimb-mods.mjs`, pinned by `tests/cyberlimb-mods.test.mjs`.
- **In-limb cyberweapons install with no attack**: `CyberWeapons.isCyberweapon` read only the `Cyberweapons`
  category, so a spur, blade, razor or cybergun built into a cyberlimb never got its weapon entry (TODO 151's
  symptom). It now also reads the weapons among `Cyberlimb Mods` by name (`LIMB_WEAPON`); mutant
  `limb-weapon-is-no-weapon`.

⚠ Copies characters already own keep the old numbers until the 0.7.1 migration, which rides with [#256](#256)
(agreed with the maintainer 2026-10-23: main stays green, and the migration lands with the release).

## 256. ✅ Show which cyberware goes inside a cyberlimb — **requested 2026-10-23**

**Closed 2026-12-20 (556f4f69, 153bb072):** a limb's row on the Cyberware tab shows how full it is (`CyberCapacity.fill`, amber when over, a warning only); live check TESTING §211.

**Group:** ✨ Features & UI · **Systems:** cyberware

**Audit 2026-12-02:** The 2026-11-07 "still open" is done: the built-in price is in the purchase dialog (`modded-buy.mjs` `CyberCapacity.builtInCost`, `tests/modded-buy.test.mjs`) and #255's corrections reach owned copies (0.8.0 migration, `SR3EMigrations.js` `ModBookFixes.fixItem`). Live check left: LIVE-CHECKS.md cyberlimb section.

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
- **Migration 0.8.0**: [#255](#255)'s corrections onto owned copies (only while a field still holds the old
  value), the rename (only an untouched name), the flag and the description line. Three populations.

**Status 2026-10-27:** branch `feature/cyberlimb-mods-marked` was never started. [#276](#276)'s cyberlimb slice built what the
markings are for — a limb holds its built-ins (`system.installed`, ECU capacity, `scripts/data/cyber-capacity.mjs`) and shows
their built-in price **on the limb**, ×4 with Man & Machine off (`CyberCapacity.builtInCost`, the ruling above). **Still to
build:** all four markings (the rename, the folders, the description line, the 🦾 chip), the price in the purchase dialog, and
the migration (now 0.9.0 or later — 0.8.0 has shipped).

**Status 2026-11-07** (mods ruling Q22, [#276](#276)): the maintainer chose only the cheap parts — the 🦾 chip and the description
line are built (shown from the category, so no migration). **Dropped:** the rename and the folders. **Still open:** the built-in
price in the purchase dialog (now [#283](#283)'s one dialog) and [#255](#255)'s corrections onto owned copies.

## 257. ✅ Top-down token art for every vehicle and drone — **requested 2026-10-24, branch `claude/inspiring-wright-vggxfj`** — **DONE 2026-12-03 (d004f7d5, e2e visual specs; remainder #333)**

**Audit 2026-12-02:** Built (12663b97, a54472c9, ae6aae62, merge c2216141; reworked 954715d2). Live check left: steps 1–6 below; counts above predate 954715d2.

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

## 258. ✅ Weapon mods: book errors in the generated accessories — **found 2026-10-23** — fixed in 176bd094

The weapon-mods audit (`audit/weapon-mods-audit.md`, asked for after [#255](#255)) checked the 87
`Firearms Accessories` against SR3 pp.280-282, *Cannon Companion* pp.33-35 and 80-83, and M&M pp.32-33. They are
generated, so the corrections are `ACCESSORY_FIXES` in `tools/build-default-gear.mjs`, pinned by
`tests/weapon-mods.test.mjs`:

- **Sawed-Off Shotgun Barrel** 64¥, not 68¥ — Design Points +8 × 8 (CC p.80, p.83).
- **Rangefinder** is Top-mounted (CC p.33).
- **Citations**: Smart Shades I are SR3 **p.281** (goggles "rigged as mirrored sunglasses" at double the nuyen);
  Smart Shades II and Ultrasound Shades apply that rule and now say they are derived; Gas Vent I says SR3
  does not print it (source not found).
- **Low-power laser sight**: the two SR2 *Fields of Fire* copies become one *Cannon Companion* customisation,
  800¥ (DP +100 × 8), Top/Under, cc.82 — the maintainer's choice, so it stays in an SR3 book.

## 259. ✅ Show where each weapon mod mounts — **requested 2026-10-23** — done 5cb8baf9

**Closed 2026-12-08** (5cb8baf9, 074106d3): `system.mount` filled from the book's Mount column on 108 shipped weapon mods (`ItemMods.mountFill`, `tools/fill-mod-mounts.mjs`, and the gear builder so a regeneration keeps it; imaging scopes and the rangefinder Top/Under per Q3). Blanks only; owned copies need no migration — a blank field reads the same "Mount:" line. `tests/mod-markings.test.mjs`, mutant `mount-fill-overwrites-typed`. Packs rebuilt. Live check: [#366](TODO.md#366).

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

## 260. ✅ Unlinked NPC tokens share wounds and statuses through their sidebar actor — **DONE 2026-12-03** (2e162d85, live walk)

**Audit 2026-12-02:** Fixed (216fe433, `actor-ref.mjs`); the one-off clean-up tool IS built (66efba26, `SR3ENpcReset.js`, `tests/npc-reset.test.mjs`). Live check left: the two-goon check above.
**Live 2026-12-03, melee, grenade and spell** (`tests/e2e/unlinked-goons.spec.mjs`): each lands on the targeted goon only, the card carrying its token uuid; the other goon and the sidebar NPC stay clean. With the ranged walk, step (1) below is done; step (2), the call on the clean-up tool, moved to [#344](TODO.md#344).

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
**Live 2026-12-03, ranged path** (`tests/e2e/unlinked-goons.spec.mjs`): a shot at one unlinked goon wounded the
sidebar NPC and its other copy, because `rollWeapon` still carried `targetActorId` and its own `actorId` as bare
ids. Fixed on `claude/e2e-combat-ba6c1b` (9073f421; the `…ActorId = x.id` assignment form is now ratcheted, mutant
`actor-ref-rollweapon-bare-target`). After the fix the wound, Mark prone and Mark stunned land on that goon only,
and the PC is unchanged. Melee, grenade and spell were not driven.
**Still to do before closing:** (1) the live check — two unlinked goons; ranged, melee, grenade and spell damage plus
Mark prone / Mark stunned land on one goon only; a PC is unchanged; (2) the maintainer's call on a one-off GM tool to
clear wounds and statuses that sidebar NPCs already collected this way (built in 66efba26, `SR3ENpcReset.js`).

## 261. ✅ Every rated item is ONE document — its level is its rating, picked from a dropdown, never part of its name — **requested 2026-10-24** — merged in 74d8fcf6

The maintainer: *"remove the level from all mods and put them as a dropdown inside the mod"* (cyber, weapon and
vehicle mods), then, the same day: *"We shouldn't have any [N] gear — the point is to move the level into the
gear's doc."* — **all gear, ONE document per item**, like Vehicle Armor. This folds the rename half of
[#130](TODO.md#130) into this item.

**Built (branch `feature/cyberlimb-mods-marked`):**
- **One document per family.** A family is the documents of one pack that are the same type and the same item
  apart from their level (`RatedFamilies`, `scripts/data/rated-families.mjs`): the lowest level's document stays
  with its `_id` unchanged, named for the item (`system.rating` = that level); every field that differs between
  the levels is a row of the level table (`MOD_RATING_TABLE`, generated); the other documents are deleted
  (**196 families, 1296 documents deleted**; the list is `tools/data/collapsed-mods.json`). The rule for the name is
  `ModRatings` (`scripts/data/mod-ratings.mjs`): " [N]", " Rating [N]", " Lvl [N]", " Lv [N]" and a bare " Rating N"
  come off. Kinds: vehicle mods, Cyberlimb Mods, Firearms Accessories, other gear, other cyberware, bioware, medical,
  ammunition (tracker rounds) and vehicle weapons (the AM-56 lure launcher) — the last two got a nullable `rating`
  field and the vehicle weapon its first item sheet.
- **Generated packs collapse inside the generator** (`tools/build-default-gear.mjs`, after the id is derived from the
  original upstream name), so a regeneration cannot bring a level back; the hand-kept packs by
  `tools/build-mod-ratings.mjs`. `tools/lib/collapsed-mods.mjs` keeps the records; `COLLAPSED_SOURCES` (pack → deleted
  id → kept id) is written into the table file.
- **The Level dropdown** works for every kind (cost, availability, Essence / Bio Index, Street Index, legality,
  description, the bonus fields…); graded cyberware **and bioware** re-apply their grade.
- **🛒 Buy gear / drop:** a family is ONE row; the dialog has a Level picker (default the lowest) that brings that level's
  price and availability; the bought copy gets the level's rating and fields (`ModRatings.withLevel`). The search shows
  the plain name. The compendium window shows no "[N]" (the `renderCompendium` hook is gone). Owned items on sheets
  still show "[rating]" (`displayName`).
- **An owned or world item's NAME follows its level** (the maintainer, 2026-10-24, "option 1"): `ModRatings.syncName`
  swaps a trailing " [N]" for the current rating (a custom name keeps its text; a cleared rating drops the bracket;
  rating 0 / missing is legacy and left alone). `preCreateItem` and `preUpdateItem` (only when `name` or
  `system.rating` is in the change) in `sr3e.js` apply it to world and embedded items, **never to a compendium
  document** (`options.pack`, `document.pack`, an item in a pack actor) — the packs stay plain. 🛒 Buy and a drop
  from a compendium get "Medkit [7]" through the same hook (the bought data already carries the level's rating).
- **The 0.7.1 migration** names every owned copy of a rated type by `syncName` ("ECCM [3]" stays "ECCM [3]" with rating 3;
  "Chemical Seal Rating [4]" becomes "Chemical Seal [4]"; rating filled only while blank; a different
  rating is kept, put in the name, and logged) and repoints a `_stats.compendiumSource` that names a deleted level document to the kept one.
- **Bodyware twins fixed to the book:** RC Encryption Module [1]-[8] 8P-W, levels 9-10 as table rows
  (`tools/data/extra-levels.json`, M&M p.25); Hydraulic Jack [1]-[5] says jump distance (M&M p.29); both added to
  `ModBookFixes` for owned copies (kind `cyberware`).
- `tests/mod-ratings.test.mjs` (incl. the ratchet: no Item pack document outside the contacts pack ends in "[digits]"),
  mutants `family-*` and `migration-repoint-*`.

**For the maintainer:**
- **One Vehicle Armor** (the maintainer, 2026-10-24); the second "[11]" (was `sr3e-vehiclemod-0055`) is dropped; levels
  1-11. Book corrections (R3 pp.131-147, M&M pp.24-37) are one list `ModBookFixes`.
- **Radio Receiver** (decided 2026-10-24, SR3 p.298 Headware table "Radio Receiver .4 Rating x 1,000¥ 2/24 hrs .8 Legal"; p.297
  "Rating x 2 … frequencies"): the second "[4]" (`sr3e-cyberware-0293`, 5,000¥, 10 frequencies) is **level 5**; levels 1-8
  are contiguous (the book prints no maximum; 8 is the data's top). Nothing is unplaced any more.
- **Cross-pack same name:** `weapon|Gyro Mount` is SR3 levels 5-6 and Cannon Companion level 7; its table rows merge
  (levels 5-7) but a row carries only the fields that differ within its own book.
- **Decisions to confirm:** the unbracketed "Medkit Rating N" / "Hospital Rating N" families were collapsed too; "Lv" was
  dropped from names (Bug Scanner Lv [N] → Bug Scanner); ammunition and vehicle weapons got a rating field.
- `sr3e-mr-johnsons-contacts` is left alone (embedded "Wired Reflexes [2]"… stay; only their dead compendium links are repointed).
- `scripts/macros/generate-chrome-threat.js` now creates the plain implant ("Wired Reflexes") with `system.rating`, the
  level's printed fields from `game.sr3e.ModRatings.ratingChange`, and the name hook makes "Wired Reflexes [2]";
  `tools/import-johnson-cyberware.mjs` names its contacts-pack copies with `syncName` (a pack never runs the hook).
  `npm run packs:install` was not run — run it with Foundry closed.

**🧪 Test in Foundry** (full Foundry restart first — two data models gained a field)
1. The vehicle-mods compendium shows ONE "Anti-Theft System" — no "[N]" anywhere in a compendium window.
2. Drag it onto a vehicle; its Level dropdown shows 3-10. Pick 10: cost 50,000¥, availability 6/14days. The Mods tab
   reads "Anti-Theft System [10]".
3. A Cyberlimb Mod (Armor: Ballistic) at Alpha grade: change the level — the cost follows, doubled for Alpha. Same for a
   cultured bioware (Muscle Toner) at Alpha: the Bio Index follows.
4. A 0.7.0 world with "ECCM [3]" on a vehicle and "Wired Reflexes [2]" on a character: after the reload as GM they still read
   "ECCM [3]" / "Wired Reflexes [2]", now with rating 3 / 2 in the field (no double "[3] [3]"), and the console logs nothing.
5. 🛒 Buy gear: search "STS" — ONE "STS (Beacon)" with a Level picker 1-6; level 4 shows 800¥ and 4/48hrs.
6. 🛒 buy "Chemical Seal" at level 4: the bought item is named "Chemical Seal [4]", rating 4, level-4 price (1,000¥ asking base).
7. An owned "Chemical Seal Rating [4]" in a 0.7.0 world becomes "Chemical Seal [4]", level 4, and still links to the compendium
   (open its source from the sheet header).
8. A Vehicle Armor mod's Level dropdown shows 1-11 only; pick 7: cost 8,750¥. A Power Amplifier at 3: CF consumed 2.
9. A Medkit (medical) at level 5: the Level dropdown shows 1-10 and the cost reads 280¥; a Tracker AOD (ammunition) level 3; a Lure
   Launcher AM-56 (vehicle weapon) now has a sheet with a Level dropdown.
10. A vehicle with an owned Concealed Armor (level 9, CF 37): after the reload as GM its CF reads 27; one whose CF you had
    edited is left as you set it.
11. **The name follows the level:** change an owned Medkit's Level to 5 — its name, its sidebar entry, the sheet title and the
    chat card when it is used all read "Medkit [5]"; change it to 3 — "Medkit [3]" (never "[5] [3]"); clear the rating —
    "Medkit". The compendium entry still reads "Medkit", and drag a Medkit out of the compendium onto a character:
    the copy reads "Medkit [1]" (its lowest level); 🛒 buy it at level 7 — "Medkit [7]".
12. A Radio Receiver's Level dropdown shows 1-8; level 5 costs 5,000¥ and says "10 programmed frequencies".
13. Run **SR3E Chrome Threat Generator** at any level: the new actor's implants read "Wired Reflexes [2]", "Dermal Plating [3]"…
    with the matching rating in each sheet's Level dropdown, and the Reaction and Initiative are unchanged.
14. 🛒 Buy gear: search "STS", pick "STS (Beacon)" (Street Index 2), change the Level 1 to 4 — the Street Index stays 2 (and the TN/time follow the level).
15. An older world's **SR3E Chrome Threat Generator** macro (no ModRatings, implants costing 0¥) updates after a reload as the active GM: open it — the body now builds "Wired Reflexes" with a rating field; the console logs one "Refreshed world macro" line, and a second reload logs nothing. A macro you wrote yourself (another name) is untouched.

**Walked live 2026-10-24 (agent, `test-shadowrun`, mcp-api): all 15 pass.** Steps 1-13 on the branch install, 14-15
and 11's card again on merged main (74d8fcf6) after `packs:install` and a full restart. Step 11's chat card: the
first-aid card reads the medkit's level ("the medkit's Biotech 5"); its name prints on the supplies check after the
roll, and the setup dialog names it "Medkit [5]". Step 13 with the macro's new body (the world's old copy, before 15
refreshed it, still built "[N]" names with 0¥ implants). Not ours: Foundry 14.365 leaves `_stats.compendiumSource`
null on any item created from a compendium (a plain firearm too), so step 7's link check only proves the migration's
repoint of an existing dead link.

## 262. ✅ Meet the contact — a name and a face for a Little Black Book archetype — **requested 2026-10-24** (db2cfcf3)

**Group:** ✨ Features & UI · **Systems:** art

**Audit 2026-12-02:** Built (db2cfcf3; fixes from play 546c109c). Every live check is done (LIVE-CHECKS.md, *Meet the contact*).

The maintainer wants the 62 Mr. Johnson's Little Black Book archetypes ([#83](TODO.md#83)) turned into people: a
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
- Live check: LIVE-CHECKS.md, *Meet the contact*.

## 263. ✅ Mods that attach to armour and change its numbers — **requested 2026-09-28** · built in TODO 276 `acd88d20`

**Request (maintainer):** *"we need some way of attaching mods to an armor that changes the armors
attributes."* The same request covers weapons ([#264](#264)) and vehicles/drones ([#265](#265)). This item
builds the shared mechanism, and armour is built first. It is a feature, so it goes on a branch.

**Decided 2026-09-28:**
- **A mod is its own item.** It gets a new `mod` item type, owned by the actor and pointing at its parent
  item by id. It is dragged from the compendium onto the parent's row and listed under the parent on the sheet.
- The parent's effective Ballistic, Impact, Concealability and so on are its base plus its mods. The base
  stays editable by hand.
- Moving the parent to another actor must carry its mods with it.
- Build order: armour, then weapons, then vehicles.

**What the books say:**
- **Cannon Companion pp.52–53, Armor Modifications.** Chemical Seal, Fire Resistance, Insulation,
  Nonconductive and Thermal Dampening are bought in rating points. Gel Packs are not rated.
  - One mod's rating is capped at the item's higher armour rating (Ballistic or Impact). The total is capped
    at Ballistic + Impact: *"an armor jacket (5/3) cannot have more than 8 (5 + 3) points"*.
  - Unarmoured clothing takes mods at a maximum of 2 each and 2 in total.
  - SecureTech armour clothing (SR3 p.284) takes no mods.
  - Gel packs make the armour hardened (CC p.51) and halve its Concealability. They add +2 to the Knockdown
    Body Test (SR3 p.124). They raise the ratings by 50% for the Combat Pool penalty (SR3 p.285).
  - Gel packs are not allowed on form-fitting, diving or hardened armour, only one set goes on an item, and
    gel-packed armour cannot be layered.
  - The Concealability and Weight columns of CC p.53's table extract badly, so read them from a page image.
- **SR3 p.284, security armour and helmet options:** vision enhancements, a transceiver, *"Tracking Signal
  (100¥ x Rating), Signal Locator (1000¥ x Rating)"*, a HUD, Chemical Seal and a Respirator.

**Wrong in the packs today:**
- ⚠ **Brought over from `feature/item-mods` on 2026-10-24** (numbered 203-205 there; main's 203-205 are other
  items). Since then [#261](#261) made every rated item ONE document with its level in `system.rating` and
  a Level dropdown — build the mod's rating on that. It did **not** catch these armour options: their level is a
  bare trailing number ("+Signal Locator 7"), not "[7]" or "Rating 7", so they are still one document per level.
- `sr3e-sr3-armor` and `sr3e-cc-armor` ship each helmet option as a separate `armor` item with 0/0 armour:
  10 × `+Signal Locator 1…10`, 10 × `+Transceiver Rtg.`, 20 × `+Tracking Signal`, plus `+Chemseal`,
  `+Smart Goggles` and others.
- `sr3e-sr3-gear` carries 21 more signal-locator documents.
- Each should be one `mod` with a rating. See [#188](#188) (one item per rating) and [#130](TODO.md#130) (ratings in names).
- Owned copies need a migration as well as the pack fix.

**Closed 2026-10-27 — built by [#276](#276):** the mechanism is #276's (a mod lives INSIDE its host, `system.installed`, which
superseded "its own item pointing at its parent"; `58c1d896`); the armour rules are its armour slice (`acd88d20`,
`scripts/data/armor-mods.mjs`) — CC pp.52-53's six modifications, the caps, gel packs (hardened, Concealability, Knockdown +2,
the Combat Pool's +50%), SecureTech and helmet-option warnings. The helmet options are one rated document each since
[#266](#266) (`b57a8efa`; the packs hold no "+Signal Locator N" any more). What the armour rules still leave out is #276's item 6.

## 264. ✅ Mods that attach to weapons — **requested 2026-09-28** · built in TODO 276 `f31802fc`

This uses the [#263](#263) mechanism for weapon accessories and customisation. Sources are SR3 pp.280–282
(accessories) and Cannon Companion p.78 onward (Firearm Customization). It takes in [#18](#18)'s
`smartgun`/`laserSight` flags and the Gyro Mount, and replaces the free-text `accessories` field.
It starts after #203.

**Closed 2026-10-27 — built by [#276](#276)** (what [#235](#235)'s closing note lists): a weapon's accessories are installed mods;
the `smartgun` / `laserSight` flags are switched on by an installed mod; the free-text `accessories` stays (the maintainer's ruling,
2026-10-27) and its clear matches are `integral` mods, shown and never counted. Cannon Companion's Firearm Customization (CC p.78
onward) is [#279](#279); the remainders are #276's open list.

## 265. ✅ Mods that attach to vehicles and drones — **requested 2026-09-28** · live-checked by e2e (claude/e2e-vehicles-8856e8)

**Audit 2026-12-02:** Built: budget, mounts, mod effects, nine R3R mods (ef10b195, 442ec55e, 48a29674, 97f83f5c, 63aced89); §78b/§78c walked (be376483). Live check left: TESTING §78. Open: drones.

**Live check 2026-12-03 — `tests/e2e/vehicle-mounts.spec.mjs` (§78a, §78b, §78c) and `vehicle-mods.spec.mjs` (§78):** every figure,
warning, note, price and the fire dialog's mount line pass live at 08ce8569. be376483 only noted "walked"; it recorded no results, so
nothing was ticked from it. Closed: the drones and the steps only a human or a real roll can show are [#337](TODO.md#337).

This uses the [#263](#263) mechanism for vehicle and drone customisation from Rigger 3 Revised. The book's
design and customisation rules are to be read and cited before any code. It is the largest of the
three and is built last.

**Read (2026-10-27):** R3R *Vehicle Customization* (printed pp.122-150; PDF page = printed + 2). Each modification lists its
Parts Cost, Availability, equipment, base time / skill test, max rating, **CF Consumed** and **Load Reduction** (p.124); the
packs carry them as `vehiclemod` `cfCost` / `load`. Weapon mounts p.135-136 ([#234](#234)).

**Decided (the maintainer, 2026-10-27):**
- **Customization only** — modifying an existing vehicle or drone. R3R's *Vehicle Design* (a chassis and Design Points) is
  not in this item; it would be its own.
- **Slices, in order:** the CF / Load budget → weapon mounts ([#234](#234)) → what the mods change (`modifiers` onto the vehicle's
  numbers).
- **A weapon LINKS to its mount** (a `mountId` on the weapon item, the mount a `vehiclemod`), not stored inside it — vehicle
  weapons roll from their own document. A vehicle is already the container (TODO 276's "inside the host" is for items).

**Built — weapon mounts (2026-10-27):** [#234](#234).

**Built — what the mods change (2026-10-27):** `scripts/data/vehicle-mods.mjs` (`tests/vehicle-mods.test.mjs`; mutants
`vehicle-rated-mod-adds`, `vehicle-ablative-past-body`, `vehicle-armor-handling-rounds-up`, `vehicle-stat-reads-stale-value`).
The maintainer's rulings, 2026-10-27: **the mods apply** (the rolls read the effective figure) and the typed figure stays the
vehicle's own, editable; a **rated system gives the higher** of the vehicle's rating and the mod's. Vehicle Armor and Concealed
Armor +1 a point, +1 Handling (on- and off-road) per full 6 added (R3R pp.131-132; the two together warned); Ablative +2 a level,
the Armor raised no higher than Body (p.131); Advanced Drone Pilot, Autonav, Sensors, ECM, ECCM (pp.127, 143-147). Prepared into
`attributes.X.value` / `derived.ew` by `_prepareVehicle`, never saved; every reader goes through `vehicleStat` (source-level test).
The Stats tab shows "→ N" beside the typed figure; the Mods tab lists what changed and why. LIVE-CHECKS.md §78b.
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
FRA's VAUBAN "Upgrade". LIVE-CHECKS.md §78.
- ⚠ **Read as:** "passenger seats" = `seating` − 1 (the driver's seat is not a passenger's). Not ruled — say if `seating`
  already excludes the driver.
- **Pack data, noticed:** Concealed Armor's `cfCost` is "3" — the customization figure, per point (p.132; design is 2 per point).

## 266. ✅ Every mod says what it is a mod FOR; the armour options become one document each — **requested 2026-10-24** — built b57a8efa

**Closed 2026-12-08:** everything built and merged; only this item's 🧪 list is left to walk — moved to [#366](TODO.md#366).

**Audit 2026-12-02:** Built (b57a8efa, eed4518c; fixes a718187d, 7d8808c6, f6a98d38). Live check left: this item's Test in Foundry list.

Built on `feature/mod-for` (not merged). The maintainer: the same level fix for the armour options #261 missed (their level is a
BARE trailing number), and every mod names what it attaches to — the truth [#263](#263)'s attach logic will warn on.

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

**Automated 2026-12-03 — `tests/e2e/mod-for.spec.mjs`:** steps 1, 2, 4, 5, 7, 8, 9, and the character-copy renames of 3 and 6–9
(`ModFor.migrateDelta` on the old data). **Left by hand:** 3's world item and unlinked token, 6's dead-link repoint.

## 267. ✅ Karma for NPCs, the Pool in Resources, undoing an award, the Hand of God — **requested 2026-10-25, from the Karma audit** · done c28cd56c (Player2-seat step → #328)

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

## 268. ✅ Legwork — a GM tool for asking contacts and searching the Matrix — **requested 2026-10-25**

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
- Live check: LIVE-CHECKS.md §108 — walked 2026-12-02 on main f94d4d90 by the coordinator; two lines not walked (no Etiquette specialisation in the test world; the NPC fill).
- **Rules re-verified against the PDF 2026-12-02** (SR3 p.253 test, TN 4, cumulative tiers; p.254 fee — optional, GM may set it —, ear to the ground +2 TN / 2D6 h, rushed meet +2 TN on the info test, Matrix: Etiquette (Matrix), no Hacking Pool, 2D6 h, ceil(Int ÷ 2) searches; p.256 Level 2/3 +1/+2 dice). All match the code. The book lets a decker trade successes for search time at no stated rate — GM call, the card shows base time.

## 269. ✅ Go over contacts — SR3's Level 1-3 against the system's Loyalty and Connection — 1a0236ed — **requested 2026-10-25**

**Group:** 📕 Rules not implemented · **Systems:** karma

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
  archetype (`archetypeUuid`, [#83](TODO.md#83)) or met as an NPC (`npcUuid`, [#262](#262)) have Charisma,
  Intelligence and Etiquette. The legwork fee *(C × I × 50 ÷ successes, p.254)* and the contact's own
  ear-to-the-ground Etiquette Test need them — so the GM types them for a bare contact. Whether contacts should
  always carry (or point at) stats may need to change.

⚠ **The stopgap until then:** the Legwork dialog lets the GM pick the Level (1/2/3), defaulted from Loyalty capped at
3 (`Legwork.levelFromLoyalty`, `scripts/data/legwork.mjs`) — the maintainer's call, 2026-10-25.

**Built (1a0236ed).** `system.level` (1-3) replaces Loyalty and Connection (`scripts/data/contacts.mjs`, migration 0.10.0, TESTING 193);
Level 2/3 give +1/+2 Etiquette dice and the card names the opposed Intelligence (6) / Willpower (5) / Willpower (6) test; a bare contact
carries its own Charisma, Intelligence and Etiquette. Connection was dropped (the book has no such number; what a contact can find out is
its archetype and the GM's judgement, SR3 p.255).

## 270. ✅ NPCs start with loaded guns and 3–6 reloads when ammunition is tracked — **requested in play, 2026-10-25** — closed in ceddd694

**Audit 2026-12-02:** Built (d447a8bb, `npc-ammo.mjs`). Live check left: TESTING "NPC loaded guns".

The maintainer: *"if track ammo is on, NPCs should start with loaded weapons and 3-6 reloads"*. Mr. Johnson's
Little Black Book stat blocks carry guns (19 in 16 actors) and no ammunition, so with `trackAmmo` on every contact met
in play had an empty gun. Built on `feature/npc-loaded-guns`: `NpcAmmo.plan` (`scripts/data/npc-ammo.mjs`, pure,
`tests/npc-ammo.test.mjs`, three mutants) and a `createActor` hook in `sr3e.js` — on the creating client, once, when a
character/NPC becomes a world actor: each empty firearm loaded with regular rounds, plus 3–6 reloads stamped with the
gun's class. An actor already carrying ammunition, a grenade launcher and a gun with no magazine size are left alone.
Close when merged and checked live (LIVE-CHECKS.md, *NPC loaded guns*).
- Not covered: NPCs already in a world, and actors made while `trackAmmo` was off — a GM tool, if wanted, is a new item.

## 271. ✅ 🛒 Buy ammo from the gun — **requested 2026-10-25** — closed in ceddd694

**Audit 2026-12-02:** Built (af5bd497, `ammo-shop.mjs`). Live check left: TESTING §73.

The maintainer: *"its difficult to buy the right ammo, there should be a way on the guns description to buy its
specific ammo"* — and the box bought that way stamped with the gun's class (*"yes stamp it"*). The SR3 ammunition pack
alone is 197 documents, one per clip size and type, so a search for a pistol's ammo drowned.

**Built (branch `feature/buy-ammo-from-gun`):**
- `scripts/data/ammo-shop.mjs` (pure): `AmmoShop.fits` — `reload()`'s own rule plus the magazine size for a clip, and
  `WEAPON_SPECIFIC` for the munitions the packs file as classless rounds; `stamp` (fill blanks); `describe`.
- 🛒 Buy ammo on the firearm / nocking-bow sheet → `SR3EPurchase.open(actor, null, { forWeapon })`: the list shows at
  once, typing narrows it; the class rides to 💴 on both the store and the contact path.
- `tests/ammo-shop.test.mjs`, mutants `ammo-shop-*`; live check LIVE-CHECKS.md §73.
- Not done: the packs still carry no class on the weapon-specific munitions — stating one per box would let
  `reload()` refuse them for the wrong gun too.

## 272. ✅ Metatype Shift — Meet the contact restates the stats for the chosen race — **DONE 2026-12-03** (2e162d85, live walk)

**Audit 2026-12-02:** Built (88436981, 7868b18b). Live check left: TESTING §74.
**Live 2026-12-03:** caps and floor, and traits following the metatype, walked by `tests/e2e/metatype-shift.spec.mjs`; Meet the contact's shift by `npcs.spec.mjs`. Every §74 box of this TODO is ticked.

The book's metatype was an example but the stat block stayed the book's race. Rule (the maintainer, 2026-10-25):
subtract the book race's modifiers, add the new race's (Racial Modifications Table, SR3 p.56), cap at the racial
maximum (p.245), never below 1; Essence and skills unchanged; metavariants out of scope.

**Built (branch `claude/metatype-shift-c4c21d`):** `scripts/data/metatype-shift.mjs` (pure), applied by
`SR3EMeetContact` after the NPC is created; the amber line says what was adjusted. `tests/metatype-shift.test.mjs`.
Troll dermal armour, troll Reach and racial vision already follow `system.metatype`. **Not modelled:** a dwarf's
+2 Body against disease and toxins (p.56, TODO 98). Live check: LIVE-CHECKS.md §74.

## 273. Race-agnostic generic NPCs — **requested 2026-10-25** ✅ `aebc91a2` (live walk, maintainer 2026-12-04)

**Audit 2026-12-02:** Built (88436981, `generic-npc.mjs`). Live check left: TESTING §74.
**Live 2026-12-03:** 15 Seattle-mix tokens vary by race and keep the prototype art with no portrait module (`tests/e2e/metatype-shift.spec.mjs`); Make Generic, the untouched sidebar actor and a custom mix by `npcs.spec.mjs`. **Left:** with a portrait module, each token's face matches its race and job — by eye, the maintainer's module.

An archetype marked *Generic* (Actor Directory → right-click → Make Generic NPC…, or
`game.sr3e.SR3EGenericNpc.create({ archetypeUuid })`) rolls a race from its mix (Seattle mix by default, or a custom
one, stored in `flags.The2ndChumming3e.genericNpc`) for every UNLINKED token created, shifts that token's actor
delta (TODO 272) and, with a portrait source active, picks a face of that race and the archetype's job. The sidebar
actor stays the template and a live actor (TODO 260).

**Built (same branch):** `scripts/data/generic-npc.mjs` (pure), `scripts/SR3EGenericNpc.js`, a synchronous
`preCreateToken` hook and a `ready` warm-up of the portrait index in `sr3e.js`. `tests/generic-npc.test.mjs`.
Live check: LIVE-CHECKS.md §74.

## 274. ✅ The core rulebook's sample characters as an Actor pack — **requested 2026-10-25** — **DONE 2026-12-03 (d004f7d5, e2e visual specs; remainder #334)**

**Audit 2026-12-02:** Built (33e0a2a7; corrections 4992d489, 0571cc22). Live check left: TESTING §75; book inconsistencies are the maintainer's call.

The maintainer wants the SR3 core rulebook's runner archetypes as stat blocks, beside the Little Black Book's 62 contacts
([#83](TODO.md#83)), for his GM macros that build NPCs from compendium archetypes. (Provisional number: the coordinator reserved
275; the branch uses the next free one so `tests/todo-archive.test.mjs` stays green — renumber at merge.)

**Built (branch `claude/core-archetypes-5e8e30`, Foundry not yet run):**
- Pack `sr3e-sr3-archetypes` — **16** characters, not 15: the book prints sixteen (*"sixteen pre-generated Sample
  Characters"*, SR3 p.64), the sixteenth being the **Weapons Specialist** (p.80). A book-gated Actor pack (`book: sr3`).
- Data `tools/data/core-archetypes.mjs`, builder `tools/build-core-archetypes.mjs` (generated — never hand-edit the
  pack source), suite `tests/core-archetypes.test.mjs`, Foundry steps in LIVE-CHECKS.md, *Core archetypes*.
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

## 275. ✅ The derived Hacking Pool follows the world's Matrix ruleset — **DONE, merged in `f12ae543`**

Live check 2026-10-26: `system.derived.hackingPool` always used Defragged's INT + ⌊MPCP÷3⌋ (MDF p.11) for an equipped deck,
and SR3 core's ⌊(INT+MPCP)÷3⌋ (**SR3 p.207**) only through the `orthodoxDeck` fields — so the Combat Decker sample showed
**7** where the core book gives **4**. The maintainer's decision: follow the world's Matrix ruleset setting.
**Built on branch `claude/jolly-allen-bb4fcd`** (a feature; not yet merged): `scripts/data/hacking-pool.mjs`
(`HackingPool.core / forRuleset / mpcpFor / figure`); the actor derives one pool; `orthodoxHackingPool` is gone and every
consumer reads `availableHackingPool`; tests `hacking-pool`, 3 mutants; TESTING §76 and §75 corrected.

> **Closed 2026-11-30** (branch `claude/defragged-host-run-f1c54a`, TODO 120 scope): merged to main in `f12ae543`; no
> `orthodoxHackingPool` remains in `scripts/`, and `tests/hacking-pool.test.mjs` guards it.

## 276. ✅ Mods installed inside the item they modify — weapons first — **requested 2026-10-27** — built a58977d7

**Closed 2026-12-08:** part 6 is settled by Q18 (shown as reminders, the GM applies them); vehicles are #265/#337. Left: the live walk (§77h–§77o, the APDS half, the Delta eye, Player2 read-only) and the combo imaging scope (Q11, ruled, no document yet) — [#366](TODO.md#366).

**Audit 2026-12-02:** Built (a58977d7); §77, §77b–§77g walked (55b451a0). Live check left: §77h–§77o, the APDS half, the Delta eye, Player2 read-only. Part 6 still open.

**The maintainer, 2026-10-27:** "we need a better system for applying weapon mods … it would be nice if the modable systems
had some way of showing what mods were installed and having their attributes affected by them. This could expand from
weapons to cyberware, vehicles and drones." Then: "if we were adding a bag I wouldn't want a list in gear of what's in the
bag, I'd want to open the bag to see what's in there", and "a cybereye with thermal vision [should] add the thermal vision
attribute to the cybereye, which would then add it to the actor". Branch `claude/quirky-mayer-32wuvg`, off `feature/mods`.

**⚠ Supersedes [#263](#263)'s "a mod is its own item, owned by the actor and pointing at its parent".** A mod lives INSIDE its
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
   `integral-greedy-match`. LIVE-CHECKS.md §77i. ⚠ Packs rebuilt: `npm run packs:install` with Foundry CLOSED.
4. ~~**Weapon mounts by weapon class**~~ — built 2026-11-07 (the open questions below, Q4-Q7). With it, [#235](#235)'s compatibility list (SR3 pp.276-277, rules check `#194`): revolvers take no
   silencer or sound suppressor.
5. ~~Cyberlimbs~~ — built (above; its remainders listed there). **Vehicles and
   drones** ([#265](#265); their mods stay items on the vehicle actor, which is the container; weapon mounts [#234](#234) are hosts).
6. Not modelled from the armour rules: Thermal Dampening's Perception / Signature effect and its fade over time (shown only); the
   SR3 p.284 Respirator / Chemical Seal (12,000¥) options' effects; injection-vector darts against hardened armour (CC p.51).
7. ✔ **Decided by the maintainer, 2026-10-27:** goggles' and a helmet's vision count on the Visibility Table's
   CYBERNETIC/ELECTRONIC column (SR3 p.111), with cybereyes — "goggles should count with the cybernetic/electronic vision
   side". `detectVision` puts every `toActor` vision from an item in `cyber`; `tests/vision.test.mjs` pins a worn helmet there.
8. **From [#235](#235) (closed 2026-10-27):** ✔ a gun's printed bracketed RC (folding stock, integral tripod) — ruled
   2026-11-07 (Q13): *"Move bracketed RC to GM's TN window"*. Built: the fire dialog counts the plain figure and only names the
   bracket; the GM's TN window offers "Integral accessories … in use" beside the pods, worth the bracket less the plain RC
   (`IntegralRC.extra` / `podEntry` — "2(3)" adds 1, "(6)" adds 6), applied like a pod before the heavy doubling. The old
   `integralInUse` field is left on the gun, unread. Mutant `integral-rc-whole-bracket`, LIVE-CHECKS.md §77m. Combo scopes: Q11 below.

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
  multiplier. Mutant `limb-capacity-by-essence-factor`, LIVE-CHECKS.md §77n.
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
  LIVE-CHECKS.md §77l.
- ✔ **Sport rifles and shotguns** → ruled 2026-11-07: *"SR3 is right Remington 750 and 950 should not take them. so warn."* SR3
  p.278: "Neither weapon can take underbarrel-mounted accessories"; p.279, the Defiance T-250: "It has no underbarrel mount." So a mod
  that would go underbarrel on any of the three warns, never refuses (`WeaponAccessories.noUnderbarrel` / `installWarnings`); a
  top-or-under one goes on top. The ruling also says, in general: *"if SR3 and CC are at odds, CC will usually win"* — here SR3's
  per-gun line wins over CC p.75's frames. `tests/laser-smartlink.test.mjs`, mutant `remington-underbarrel-unwarned`, LIVE-CHECKS.md §77k.
- ✔ **Imaging scopes and the rangefinder** (Q3) → ruled 2026-11-07: **Top or Under** (CC p.82, "Mount: Top or under", over SR3
  p.280's "may only be top-mounted"). `ItemMods.mountsOf` gives every imaging scope and rangefinder Top/Under whatever its text
  says (a typed `system.mount` still wins); Top is tried first. Mutant `imaging-scope-top-only`.
- ✔ **Gas vents removable?** → ruled 2026-10-27: not removable, or removal costs something — its own item, [#277](#277).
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
  LIVE-CHECKS.md §77k.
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
- ✔ **Scope of [#283](#283)** (Q21) → ruled 2026-11-07: **one dialog for every host type** (gun, armour, cyberware, vehicle) on the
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
  `tests/mod-markings.test.mjs`, mutant `cyberlimb-mod-unmarked`, LIVE-CHECKS.md §77o. ⚠ **Full restart** (`GearData` gained a field).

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

**🧪 Test in Foundry** — LIVE-CHECKS.md §77 (full restart: data models gained fields).

## 277. ✅ Gas vents can't simply be taken off — **requested 2026-10-27** · built `f955968c`

The maintainer, while testing TODO 276: *"Gas vents shouldn't be removeable or if removed should have a cost associated with it.
this should be a new todo."* Today ⏏ takes any installed mod out of its host, gas vents included.

**The books:** SR3 p.281 — gas-vent systems are barrel-mounted and *cannot be removed* once installed; CC p.34 says the same of
Gas Vent IV. CC pp.80-81 lists gas vents as a firearm customisation, and customisations can be removed to free their FCU (only
design options cannot) — so the Cannon Companion's gunsmithing route reads as removable, with an install-style test and time.

**To decide (the maintainer):** never removable (⏏ / 🗑 offered with a warning only, or not at all), or removable at a cost — what
cost: the CC customisation route (a gunsmith's B/R test, base time, labour at 100/50/25¥ an hour by contact level, CC p.79), a flat
fee, or the vent destroyed (it comes off but is not returned to the inventory)? Warn-never-refuse would make it a warning
plus the cost; a hard block is the maintainer's call, as for the rifle stock.

**Ruled 2026-10-27:** *"removable at a gunsmith's test, time and labour. players can be the gunsmith. gas vent is destroyed if the
test is successful. barrel is destroyed on failure and gun needs to be repaired."*

**Built:** `scripts/data/mod-removal.mjs` (`PERMANENT` — the gas vent: Weapon B/R (5), base 24 h, CC p.81; `CONTACT_RATES` 100/50/25¥
an hour, CC p.79; `outcome`, `hours` = base ÷ successes, `labour`, `skillFor` the gun's B/R skill), `tests/mod-removal.test.mjs`,
mutants `gas-vent-removal-needs-two-successes`, `gas-vent-removal-time-not-divided`. ⏏ on a gas vent opens the gunsmith dialog — any
live character or NPC (scene first), its B/R dice, TN, base hours, labour (0 for a player character, else a contact's rate), all
editable — and rolls through `rollPool` with the `modRemoval` follow-up (explosion-safe). **Success:** the vent comes off destroyed
(not returned). **Failure:** the barrel is destroyed — `flags.The2ndChumming3e.needsRepair` on the gun, "⚠ needs repair" on its row,
a warning (never a refusal) when it is fired, and ✔ Repaired on its sheet to clear it. The card states time and labour; nothing is
deducted. 🗑 stays a record fix (it says so).

**Amended 2026-10-27 (the maintainer):** *"the vent should be destroyed with the barrel"* — on a failure the vent is gone too
(`ModRemoval.outcome`: `removed` always true; mutant `gas-vent-survives-a-failed-removal`). *"we haven't done anything with weapon
damage. I'd rule that it would cost the same as a barrel extension"* — ✔ Repaired asks the repair cost (`REPAIR.barrel`, pre-filled
once the figure is known) and posts it; nothing deducted. The barrel extension's figure is [#278](#278).

## 278. ✅ Weapon damage — a destroyed barrel's repair, and the barrel extension's price — **requested 2026-10-27** — done 9398968b

**Closed 2026-12-08** (9398968b): the ✔ Repaired dialog pre-fills 50% of the gun and shows CC's Barrel Extension as a reference line (15 DP, 120¥ — `ModRemoval.repairReference`, CC p.74, p.80); mutant `barrel-reference-at-design-markup`, TESTING §128. Remainder — anything else damaging a weapon: [#367](#367).

The maintainer, after [#277](#277): *"we haven't done anything with weapon damage. I'd rule that it would cost the same as
a barrel extension."* Today a failed gas-vent removal marks the gun `needsRepair` (part `barrel`); ✔ Repaired on its sheet asks the
cost and posts it, nothing deducted.

**Interim ruling (the maintainer, 2026-10-27):** *"for now assume its 50% the cost of the gun"* — `REPAIR.barrel.share` 0.5,
`ModRemoval.repairCost(gun)`, pre-filled (editable) in the ✔ Repaired dialog; mutant `barrel-repair-full-price`. Replaced when
CC's gunsmithing is built, [#279](#279).

**Read (2026-12-07, TODO 279):** Barrel Extension is 15 DP on every frame that takes it (CC p.74; shotgun, sport/assault/sniper
rifle frames only, pp.76-77) — customisation DP × 8 = 120¥ (CC p.80). CC prints **no repair rule** (pp.72-84 searched). **Decided
(the maintainer, 2026-12-07): keep 50% of the gun**; the CC figure is only a reference (`Gunsmithing`, `scripts/data/gunsmithing.mjs`).

## 279. ✅ Cannon Companion gunsmithing — firearm design and customisation — **requested 2026-10-27** · `5787dd6a`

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

**What it would replace / feed:** the gas-vent removal test's numbers ([#277](#277), `ModRemoval.PERMANENT`), the barrel
repair price ([#278](#278)), the mount table per weapon class ([#276](#276) open questions), the internal smartgun price (#276),
and an FCU capacity rule for `ItemMods` beside the armour caps. Mods already live inside the gun (`system.installed`), so a
customisation is an installed mod with a DP price and an FCU cost.

**Done (2026-12-07, slice 1 — the maintainer chose "rules module + tests"):** CC printed pp.72-84 read (PDF page = printed + 1;
the frames table checked on the rendered page). `scripts/data/gunsmithing.mjs` holds every frame (p.75), design option (pp.74-78) and
which frames take it (pp.76-77; the Sport Rifle row's caps are blurry — flagged), every modification (pp.80-84); design cost DPV × 5
(p.78), customisation DP × 8 (p.80), FCU/mount budget as warnings (p.80), install hours, parts search (pp.79-80). Tests
`tests/gunsmithing.test.mjs`, five mutants. Availability and Street Index of a design are the GM's (p.78). The rest is [#360](#360).

## 280. ✅ 21 shipped firearms carry RC 0 where the book prints their integral accessories' RC — **found 2026-10-27** · fixed `d00a2cb0`

Seen walking LIVE-CHECKS.md §77i: of the 33 shipped guns with an integral RC accessory (TODO 276 step b), 21 have `recoilMod` 0 and
no bracketed RC — the Ares Crusader, Colt Cobra TZ-110, HK MP-5 TX, Ares MP-LMG, FN MAG-5 MMG, Barret Model 121 and others.
The book prints the figure: the Cannon Companion's machine-pistol table gives the Crusader **RC 2**, its integral Rating 2 gas
vent. So these guns fire with no recoil compensation at all — before step b too (the text was never parsed), so not a regression.
The maintainer's ruling for integral mods (shown, never counted) assumes the printed RC is filled; for these it is not.
**Wanted:** each gun's RC (and bracketed RC) read from its PDF table, page cited, filled in `packs-src` (a `pack-corrections`
entry) and in owned copies by migration — fill blanks only (0 / null). List the 21: walk `IntegralMods` over the firearm packs
for guns whose `recoilMod` and `recoilModIntegral` are below their integral RC mods' total. A rules-data fix: the maintainer
says whether it goes on main or the branch.

**Done (2026-10-27, on the branch — it rests on step b's integral mods and ships with 0.9.0).** Worse than the 21: no Cannon
Companion gun carried an RC at all. `scripts/data/printed-rc.mjs` is each gun's RC and bracketed RC read from the printed
tables — **CC pp.116-118** (the summary tables, read from the page images; the OCR text misplaces the column), the Ares
Thunderer **CC p.78** ("3 points of recoil compensation"), and the SR3 pp.278-279 rows the 0.7.0 corrections already
carried, so the contacts' copies get them too. 44 rows, each pinned to its name and book page. `tools/fill-printed-rc.mjs`
filled 35 guns in `packs-src` (30 CC, 5 in the contacts); the 0.9.0 migration fills owned copies — blanks only (`recoilMod`
blank or 0, `recoilModIntegral` blank).
- **The Panther Assault Cannon** prints "(2)/(1)": it comes with a bipod OR a shoulder strap and hip brace (CC p.26). The
  maintainer (2026-10-27): *"if this is the only case it may be split into two versions"* — it is the only one, so the
  pack ships **Panther Assault Cannon [Bipod]** (2, the old id) and **[Shoulder Strap Hip-Brace]** (1, `sr3e-firearm-1275`),
  each with its own accessories text and integral mod. A world's old single Panther is left as it is (which version it is,
  only the GM knows).
- **Left:** the Ares Heavy Laser Plus's tripod (the table prints "—"), and the TSS guns whose stocks step b made integral
  mods — the M-16B, VC Boxlock Hammerless, Win. 1300 Defender SS — whose book is not in the library: [#281](#281).
  `tests/printed-rc.test.mjs` pins that list.

## 281. ✅ TSS and France firearms: Recoil Compensation unread — **found 2026-10-27** · closed out of scope `7bfb0051`

**Closed — out of scope (the maintainer, 2026-10-27: *"TSS is out of scope"*).** Nothing is changed for these guns; the
three TSS stocks stay as step b made them. The maintainer is weighing a wider clean-up — dropping data that cannot be
verified against a book in the library — which would be its own item.

TODO 280 filled every gun's printed RC from the Cannon Companion and SR3 tables. The TSS guns (`sr3e-tss-firearms`, 32) and
France's FAM 95 (`fra.141`) carry none, and their books are not in the maintainer's PDF library, so nothing could be read.
Three TSS guns have a stock that step b (TODO 276) made an integral mod — the M-16B ("Fold Stock"), VC Boxlock Hammerless and
Win. 1300 Defender SS ("Collapsible stock") — so the 🔧 list shows an RC the gun's own figure does not include. **Wanted:** the
books' RC column, or the maintainer's word that these are blank (and whether a rifle or shotgun stock gives RC at all — SR3
p.277 says the core rifle stocks do not). `tests/printed-rc.test.mjs` lists the three.

## 282. Vehicle weapons fire with no recoil ✅ `9e454a62` — **found 2026-10-27**

**Group:** 📕 Rules not implemented · **Systems:** ranged, vehicles

Building weapon mounts (TODO 234): a firearm on a vehicle fires through the personal fire dialog and now takes its mount's recoil
(fixed and turret halve, pintle RC 2, ring RC 6 — R3R pp.136-140). A **vehicle weapon** (autocannon, railgun, vehicle laser…)
fires through `SR3EItem.rollVehicleWeapon`, which has no fire-mode step and no recoil at all, so a burst from a turret autocannon
costs nothing. **Wanted:** read R3R's vehicle-weapon firing rules (modes, recoil, gunnery-recoil adjusters p.137) and give that
roll the same recoil, mount and all. The maintainer chose to keep it out of the mounts slice (2026-10-27).

**Maintainer's rulings, 2026-12-17:** an adjuster and a gyro are summed across the vehicle (every fixed mount and turret); the wider heavy-weapon list stays (MG types, autocannon, any cannon or naval gun); BF/FA damage staging applies to vehicle weapons; the vehicle gyro is read from a mod's name. Built in `9e454a62`.

## 283. ✅ Buy or build a modded item — its whole price before it reaches the sheet — **requested 2026-10-27** · 38f917f6

The maintainer, building TODO 265's priced vehicle mods: *"We may need to build a way to 'buy / build a modded item' something
that can calculate the cost before you add it to your character sheet."* Today a host and its mods are bought one at a time
(🛒 `SR3EPurchase.js`, TODO 82), and a mod priced from its host (R3R drive-by-wire, turbocharging, thermal baffles…;
`VehicleMods.price`) is priced only once it is ON the vehicle (`preCreateItem`). **Wanted:** pick a host (gun, armour, cyberlimb,
vehicle) and its mods, see each price — fixed, per level, or worked out from the host — and the total (and the Availability /
time the slowest part needs) before anything is created; then buy it as one purchase, or add it without paying. Reads
`ItemMods` (TODO 276), `CyberCapacity.builtInCost`, `VehicleMods.price`, the mount and budget checks as warnings.
✔ **Scope ruled 2026-11-07** (mods ruling Q21): **one dialog for every host type** — gun, armour, cyberware, vehicle — on the shared
`ItemMods` price, not vehicles or weapons first. Not designed further yet.

## 284. ✅ 🛒 Buy more than one — a Quantity in Buy gear — **requested 2026-10-28** — done in 8c38b266

The maintainer, buying ammo from an Ares Thunderer: *"we need an option to buy more then one"*. Today every 🛒 purchase
(`SR3EPurchase.js`, TODO 82) is one item: one 10-Rnd Clip for ¥25 (+25% troll, SR3 p.272). **Wanted** (ruled 2026-10-28,
"quantity now, cart later"): a Quantity in the Buy gear dialog; the card's price is the unit price × quantity (surcharge,
Street Index and the haggle apply to the total); 💴 Pay delivers that many — a box counted in reloads lands as **one** item
with that many reloads (`system.reloads`), loose rounds as one item with that many rounds, anything that stacks
(`quantity`) as one stack, anything else as that many copies. Works from 🛒 Buy ammo on a gun too. Nothing written before
💴 (the ledger reason names the quantity).

## 285. ✅ 🛒 A shopping cart — several items, one card, one payment — **requested 2026-10-28** — done in 8c38b266

The maintainer: *"we may need a shoping cart system"*. Ruled 2026-10-28: after TODO 284's Quantity. Several different items
(each with its quantity) gathered in Buy gear, then one card and one 💴 Pay for the lot. **Not designed yet** — at the
store it is one list price; through a contact each item has its own Availability (SR3 p.272), so the open question is one
Etiquette Test per item or one for the slowest. Overlaps TODO 283 (a host and its mods bought as one purchase).

## 287. ✅ Vehicle and drone design — a chassis and Design Points (R3R) — **requested 2026-11-07** · live-checked by e2e (claude/e2e-vehicles-8856e8)

**Audit 2026-12-02:** Built slices 1–3 (a86bb9a2, 277bf30a, 54b0d723, b413f238, 08b9674f, 984614b3). Live check left: TESTING §80, §82.

**Live check 2026-12-03 — `tests/e2e/vehicle-design.spec.mjs`:** §80 (three ways in incl. the sheet's 🛠 Design, Steffi's points,
the over-maximum warning with Create still working, Create as Player2, the re-save offer) and §82 (catalogue groups, Ballast,
Special Machinery override, Storage, Hybrid, Fin Drive, Removed Manual Controls, Airlock and Structural Agility warnings,
Create with Ring ×2 and Nitrous 6) pass live at 08ce8569. Closed: the remaining steps are [#338](#338).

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
  Live check: LIVE-CHECKS.md §80.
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
  `design-option-effects-dropped`, `design-mods-counted-once`. Live check: LIVE-CHECKS.md §82.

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

## 288. ✅ 📦 Orders not yet delivered — and a GM toggle for time passing (purchases and healing) — **requested 2026-11-07**, done in 26ab824a

The maintainer, while TODO 284/285 were built: *"We will need a way to track whats been order but hasn't been delivered.
maybe a GM way of delivering it, ideally a togle. when they want something at the end of a mission i'm not to worried
about them getting it but if they want it in session it needs to take time. that toggle should also effect healing if
possible"*. Today 💴 Pay (`SR3EPurchase.pay`) delivers at once, though a contact's card states a delivery time (base time
÷ successes, SR3 p.272) and the meet comes halfway; healing cards state the Healing Table time (p.127) and *Heal these
boxes* applies whenever it is clicked. **Wanted:** a GM toggle — between missions (instant, as today) or in session (time
must pass) — an open-orders list with a GM 📦 Deliver, and the same toggle governing healing. Builds on `data/cart.mjs`
(`Cart.deliver`). **Built** (26ab824a) to the design the maintainer confirmed 2026-11-07 — see `.claude/rules/karma-and-economy.md`; live check LIVE-CHECKS.md §81.

## 289. ✅ A rules digest and lookup — load the rules in fewer tokens — **requested 2026-11-07** · done cc80ed0c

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

## 290. ✅ Name the book on every bare-page citation in `.claude/rules/` — **ruled 2026-11-07** · 43af313e

Follow-up to [#289](#289). About 105 citations in the rules files give a page with no book code
(`· *p.168*`), so the rules digest shows them as `? p.168` and can't point at a PDF. The maintainer's ruling:
name the book on each one, **checking every page against its PDF**. Never pick the book from context alone.
Done when `node tools/rules-digest.mjs` reports no `?` citations, or each one left is marked as a page the
library can't verify. After that, ratchet the count in `tests/rules-digest.test.mjs`.

**Done on `feature/rules-citations` (2026-11-07):** 189 bare pages now name their book (SR3, M&M, R3, MDF,
Matrix). Each one was checked against its PDF: `pdftotext` on the cited page, with a keyword from the rule.
The digest also takes the book from a list (`SR3 p.124, p.116`) and from "Cannon Companion". Verified
printed→PDF offsets: SR3 +2, M&M +2, R3 +2 (the Trixie example is on printed p.37), MitS +1, Matrix +1, MDF 0.
`tests/rules-digest.test.mjs` now fails on any `?` citation.
Two guesses were corrected by the PDFs: matrix.md's rigger dump shock p.156 is **core**, not R3.
**The six doubtful pages, ruled by the maintainer (2026-11-07, each checked in the PDF):** astral soak
SR3 p.176 (was p.175), Open Test SR3 p.39 (was p.40), triggered-ware routing M&M p.63-65 (was p.63),
electrical damage M&M p.127 (was p.129, the PDF page), Firing Through SR3 p.124-125 (was p.125), touch range
SR3 p.183 (was p.182).

## 291. ✅ Slim `CLAUDE.md` — it loads in every session — **ruled 2026-11-07** · 3ecb0b3a

Follow-up to [#289](#289). `CLAUDE.md` is 42 KB (about 10.5k tokens) and loads in every session, so it
is now the biggest fixed cost. Move the subsystem detail into `.claude/rules/` files, where the digest indexes
it and it loads only by path. This goes on its own branch, and **the maintainer approves every cut** (rounds
go through the questions session).

**Done on `feature/slim-claude-md` (2026-11-07):** the maintainer approved all four moves. `CLAUDE.md` went from
42 KB to 23 KB (about 10.5k → 5.8k tokens), with a ⚠ summary and a pointer kept for each block. The new path-scoped
rules files are `release-and-process.md` (preflight, releases, manifest URLs, the TODO 121 gate),
`packs-and-migrations.md`, `chat-cards.md` (open steps, two-corner cards) and `data-model.md` (fields, item types,
weapon codes, key methods). The digest indexes all four. `tests/claude-md-slim.test.mjs` fails if a moved heading
goes missing, comes back to `CLAUDE.md`, or a summary is dropped.

## 292. ✅ The Killer, Sparky and Ripper IC: damage and notes follow the old gradings — **DONE 2026-11-30**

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

> **Done 2026-11-30** (branch `claude/defragged-host-run-f1c54a`): the maintainer settled Killer, Ripper, Sparky, ARis, Authenticator,
> Blaster and Crippler one at a time, then ruled **"we should always be matching the MDF book"** for the rest. Every agent's `damage`
> is its Attack utility as Overload; Ripper and Sparky gain `biofeedbackDamage` (new field), offered by the IC attack dialog and
> resisted with Willpower, no armour (ruling — the book names no roll). Notes lead with the stat block. `scripts/data/ic-damage.mjs`,
> `tests/ic-damage.test.mjs`, 3 mutants, migration 0.10.0, TESTING §101.

## 293. ✅ Find text-layer misreads in the PDFs whose text layer is OCR — re-read formulas and figures from the page image — **requested 2026-11-08** · superseded by #296 (2c1a370e)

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

## 294. Little Black Book contacts' alphaware ships as Standard grade — *LBB pp.40-67* — **found 2026-11-08 (TODO 84)** ✅ `6627ad4b`

**Group:** 🔴 Confirmed bugs, still open · **Systems:** packs, cyberware

The Mercenary's book cyberware is all alphaware ("Cyberware (all Alphaware):"); the Corp Bodyguard's and SWAT Team
Member's books say alphaware too. The contacts pack ships them as Standard grade, so Essence and cost read wrong.
TODO 84 did not audit grade. Check each against the page, fix `packs-src` and the generator, and migrate copies in
worlds (exact old grade only).

**Done:** four contacts print a grade (Mercenary p.40, Corp Bodyguard p.49, SWAT Team Member p.63 alphaware;
Elite Black Clinic Cybersurgeon p.65 betaware, printed "betware"); no other contact or bioware line does. 26
implants regraded with graded Essence and cost, `scripts/data/johnson-grades.mjs`, `tools/fix-johnson-grades.mjs`,
0.10.0 migration, LIVE-CHECKS.md §149.

<a id="295"></a>

## 295. ✅ `patch-johnson-stats.mjs --check` churns the checkout's LevelDB — **found 2026-11-08 (TODO 84)** · **DONE 2026-12-22** (5137dadb)

**Group:** 🔧 Tooling & infrastructure · **Systems:** tooling, packs

Even with `--check`, `tools/patch-johnson-stats.mjs` opens `packs/sr3e-mr-johnsons-contacts` directly, which rewrites its
log and MANIFEST. Read through `tools/lib/pack-copy.mjs` instead (the packs-and-migrations rule) and add it to
`tests/pack-churn.test.mjs`.

## 296. ✅ Audit every 3e book's text layer against OCR, base books first — **requested 2026-11-08** · done 2c1a370e

The maintainer asked for this after [#293](#293) found R3R's text layer garbled. Order: Core Rules (SR3), then Magic in the
Shadows, Man & Machine, Matrix, Rigger 3 Revised, then the rest (Cannon Companion, Critters, Little Black Book,
New Seattle, Matrix Defragged, GM Screen, QSR).

For each book:
- Diff the text layer against a fresh OCR. The OCR output is local only: `SR-OCR/all/`, never committed.
- Re-read from the page image every page the code cites that has a high mismatch rate.
- Fix any divergence with a test and a mutant.

**Mismatch rates, 2026-11-08** (all 12 books, 1,705 pages). The figures are numbers lost from the text layer / numbers OCR found
that it lacks / words lost, plus bad pages (pages with 10 or more numbers, over 20% of them lost). OCR is noisy itself, so
compare books with each other; these are not error counts. Clean books lose about 5–11% of their numbers.

| Book | Numbers lost % | Numbers extra % | Words lost % | Bad pages |
|---|---|---|---|---|
| R3R (known garbled) | 32.2 | 42.2 | 21.9 | 143 |
| Cannon Companion | 21.3 | 5.5 | 5.4 | 32 |
| QSR | 19.0 | 5.8 | 2.1 | 10 |
| Matrix | 17.4 | 18.9 | 3.5 | 32 |
| MITS | 12.4 | 18.1 | 3.3 | 20 |
| GM Screen | 11.9 | 1.1 | 7.7 | 1 of 4 |
| SR3 Core | 10.7 | 3.2 | 2.4 | 26 |
| New Seattle | 10.5 | 6.5 | 3.1 | 6 |
| Man & Machine | 9.1 | 1.5 | 2.9 | 6 |
| Critters | 7.3 | 0.5 | 2.3 | 3 |
| MDF | 4.8 | 4.7 | 0.9 | 1 |
| Little Black Book | 5.6 | 2.3 | 1.9 | 1 of 126 |

Only R3R is badly garbled. Cannon Companion and Matrix are next to check. A high "numbers extra" rate (Matrix, MITS)
more likely means tables read in a different order than real misreads.

**Progress 2026-11-08 — pack cross-check done:** every pack entry located on its cited page (709 of 1,267) was compared
against the OCR. 46 were flagged, and all were OCR failures; none is a text-layer misread. See `audit/text-layer-check.md`.
**Code citations done too:** all 1,717 in `scripts/` checked; none is a text-layer misread.
**Done:** the remaining entries were checked too; see `audit/text-layer-check.md`. No text-layer misread found outside R3R.

## 297. ✅ The Vehicle Designer as a shop — a wizard with cards, art and a mod shelf — **requested 2026-11-08**

**Audit 2026-12-02:** Built (merge e989af27). Live check left: TESTING §86.

**Progress 2026-12-03 (e2e):** `tests/e2e/vehicle-shop.spec.mjs` drives the real window live (11 tests pass) and ticks 31
of §86's 34 open boxes. Still open: **Levels**, where the over-maximum reason is hidden (bug filed as **TODO 339**,
provisional); **Pictures**, which needs the maintainer's eye; and **Rideable seats**, which needs the module on and the
maintainer. So TODO 297 stays open.

**Closed 2026-12-04:** TODO 339 is fixed (`becf59dd`), and *Levels* now passes live. That leaves the two steps for the
maintainer's eye, *Pictures* and *Rideable seats*, which move to [#349](TODO.md#349).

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

## 298. ✅ (b132cc22) Web gear designer on GitHub Pages — weapons first, imports into Foundry

**Audit 2026-12-02:** Built and merged (b531ed29, 984614b3, 56f1f2b7). Live check left: the three 🧪 import blocks.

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
✔ **Walked live (vehicles):** paste a vehicle link → the preview shows chassis, DP and price → Import
opens the designer at its summary with the same DP → Create, as a player, gives an owned vehicle with its mods.
✔ **Walked live (book vehicle):** paste a "Modify a book vehicle" link → the preview names the vehicle, its mods and the
recomputed price → Import, as a player, copies the vehicle (owned, not a template) with the mods on it at the page's prices,
and the sheet's stats match the page's (Armor, Speed…).
✔ **Walked live (weapons):** paste a designer link → preview shows the weapon, its mods and warnings → Import
onto a character puts the gun (mods inside, ✎ opens them) and one ammo stockpile on the sheet; a GM's world-item import;
a player with no character sees the warning.
**Automated 2026-12-03 — `tests/e2e/vehicle-design.spec.mjs`:** all three blocks through `SR3EDesignImport.prepare` / `createVehicle`
/ `create` as Player2 (owned, not a template, mods at their prices, stats = `result.effective`; gun + silencer + one clip),
and a GM's targets include the world. **Left by hand:** the paste dialog itself, the no-character warning.
**Walked 2026-12-03 (`tests/e2e/designer-import.spec.mjs`, 4/4 live):** the vehicle link → preview (chassis, DP, price) → the
Designer opens on its summary with the same DP → Create as Player2 gives an owned vehicle carrying the mod; the book-vehicle link →
preview names its mods and price → Import as Player2 copies it, owned, not a template, mod on it; the weapon link → preview shows
the gun, accessory and ammo → Import onto Player2's character puts the gun (accessory inside) and one ammo stockpile on it; the
GM's world-item import. **Also walked (same spec, 12/12 live with `designer-armor.spec.mjs` on main 08ce8569):** the book vehicle's
mod-changed stats against the page's (Vehicle Armor → Armor); ✎ opening the gun's mod; a player with no character seeing the warning.

## 299. ✅ Token senses — low-light, thermographic, ultrasound, astral sight — **requested 2026-11-11** — **DONE 2026-12-03 (d004f7d5, e2e visual specs; remainder #335)**

**Audit 2026-12-02:** Built (merge 24f2749d). Live check left: the 12 steps below and TESTING §93.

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

## 301. ✅ Street Sweeper filed as a taser, Ballista as a dart gun — **found 2026-11-19** — fixed on main

Found while TODO 300's weapon art was checked against the Cannon Companion. In `sr3e-cc-firearms`:
- **Street Sweeper** was `Tasr` (Pistols, and a shock weapon). CC p.23 lists it under Shotguns: a jury-rigged,
  muzzle-loaded black-powder shotgun that uses taser ranges with shotgun choke. Now `ShtG`, Shotguns,
  `rangeOverride` 5/10/12/15, shotgun icon.
- **Ballista** was `BlsTa` (rolled on Gunnery). CC p.28: a backpack missile launcher. Now `MisLn`,
  Launch Weapons / Intelligence (SR3 p.86).

`scripts/data/weapon-category-fixes.mjs` (pure), the 0.9.0 migration for owned copies (guarded by the shipped
value), `tests/weapon-category-fixes.test.mjs`, mutants `street-sweeper-filed-as-taser` /
`ballista-filed-as-blowgun`, TESTING §71.

## 302. ✅ 🖨 Print a character sheet — **requested 2026-11-17** (58513992)

**Group:** ✨ Features & UI · **Systems:** tooling

**Audit 2026-12-02:** Built (58513992), reworked by [#355](TODO.md#355). Every live check is done (LIVE-CHECKS.md §88).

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
- Pure module `scripts/data/print-sheet.mjs`; `tests/print-sheet.test.mjs`; LIVE-CHECKS.md §71.

## 303. ✅ Export a character to Nullsheen JSON — **requested 2026-11-17** (6c543df0)

**Group:** ✨ Features & UI · **Systems:** tooling

Split from [#302](#302). Today the Nullsheen importer (`scripts/macros/import-sr3-character.js`) is
one-way and keeps no copy of the pasted JSON. Nullsheen publishes no schema, so an export means
inverting the importer's mappings and testing by round-tripping a real Nullsheen file through both.
Foundry-side state (wounds, ledger, edited items, mods) has no obvious home there — decide what is
carried before building. A feature, so it goes on a branch.

**Built.** `scripts/data/nullsheen-export.mjs` (`NullsheenExport.build(actor)` → `{ json, skipped }`) inverts the importer; the 📤 **Export Nullsheen JSON**
header control (owner-gated, beside 🖨) downloads `<name>.json`. `tests/nullsheen-export.test.mjs` runs the real importer on the troll export and on
`tests/fixtures/nullsheen-full-export.json`, exports, and re-imports: the character and every item come back identical. 16 mutants; TESTING §217.

- **Carried:** attributes (allocation and racial part apart, SR3 p.56), skills, gear, weapons, armour, ammunition, drugs, cyberware at its graded
  Essence and cost, bioware, spells (with Force), adept powers, contacts, Edges and Flaws, nuyen, Good Karma, Total Karma, Karma Pool, bought Power Points.
- **Left out on purpose:** wounds, Good Karma and Pool ledger lines, edited mods, flags, pools in use, a vehicle's own gear and damage, items with no Nullsheen home (listed in a warning).
- **Does not survive a round trip:** skill `cost` (build points); Reaction and Initiative; the racial `Notes`; the exact Karma spent/burned (Good Karma is
  exported net, with none spent or burned); a plain-gear row's Type, Mount and
  Concealability and a cyberware row's Type (the importer drops them on the way in); catalogue Edge and Flaw descriptions (the importer re-reads the book's).

**Maintainer rulings, 2026-12-21 (all three built; `scripts/data/nullsheen-map.mjs`, TESTING §219, 19 more mutants).** Names are from the generator's own bundle.
- **Linked vehicles and drones** go out in `vehicles` / `drones` (a vehicle actor whose `driverActorId` is the character, that the user can observe, not a template).
  Row = the importer's own shape: `Handling` h/off-road, `Speed/Accel`, `Body/Armor`, `Sig/Autonav`, `Pilot/Sensor`, `Cargo/Load`, `Seating` (a bike's ends in `m`, `-` for none),
  `$Cost`, `Street Index`, `Availability`, `Book.Page`, `Notes`, and the generator's `Category` (a drone has none). The importer now reads `Category` (car, bike, truck, van, boat,
  hovercraft, aircraft, other all survive) and LINKS what it makes to the imported character. Lost: seating text beyond the count (`2+1b`), damage, EW state, a vehicle's own items (each listed in the warning).
- **The Karma ledger is the generator's `log`.** Nullsheen holds only `{ Type: addKarma|addNuyen, Date, Amount (string), Notes }`: Total Karma and Nuyen lines go out in order, with a leading
  "carried over" entry when the ledger is short of Total Karma (the importer sums the log to Total Karma). Nuyen: the log's net is `cash`, the rest of the purse `chargenCash`. The importer turns
  log entries into ledger lines (Total Karma / Nuyen, running figures ending on the totals). **Nullsheen's log cannot hold:** Good Karma and Pool lines, who made an entry, from/to, the ↺ undo record.
- **Magic types map exactly.** The generator's `magicalChoice` ("Full Magician", "Physical Adept", "Aspected", and the Magic-Mage-Priority forms "Human Shamanist", "Metahuman Sorcerer" …) and tradition
  name (Mage/Shaman for a full magician; Shamanist, Conjurer, Elementalist, Sorcerer, WuFa for an aspected one) now map to every Magic Type here, both ways, with the totem. A Conjurer or Sorcerer's tradition
  and an Elementalist's element have no Nullsheen field and ride as extra keys (`tradition`, `element`) on the tradition object. WuFa imports as an Elementalist with a warning.
  ⚠ **Bug found and fixed:** the importer wrote Magic Type `Full`, which is no type here (the sheet says `Full Magician`), so imported full magicians missed spell-point allowance, astral access and donor kind;
  and it read the generator's Physical Adept (which sets `magical: true`) as a Full Magician. Worlds already imported keep `Full` until a GM re-picks the type (no migration written; one is the maintainer's call).

**Maintainer's rulings, 2026-12-21 (follow-ups):** merged; a 0.10.0 migration maps imported magic type `Full` to `Full Magician` (follow-up).

**Built (follow-ups, TESTING §220-§221):**
- **0.10.0 migration** (`MagicTypeFix`, `scripts/data/magic-type-fix.mjs`, a step in the existing 0.10.0 list): `system.magicType` is rewritten to `Full Magician` only when it is exactly `Full` (any case); world actors, NPCs and unlinked tokens; idempotent. A Physical Adept the old importer also wrote as `Full` cannot be told apart and becomes a Full Magician: the GM changes the Type.
- **Wu Fa** (MitS p.19): a new aspected Magic Type with a Stem (`system.magicStem`: Wood, Fire, Earth, Metal, Water). Rules in `scripts/data/wu-fa.mjs`: wood casts detection, fire combat, earth health, metal manipulation, water illusion, and conjures that stem's spirit of the element (the book names wood and metal's sylphs; the other three are the matching spirit on MitS p.105). Warned, never refused, when a spell is cast or a spirit summoned outside the stem. The importer and exporter map it exactly (`WuFa` + an extra `stem` key); the old Elementalist-with-warning fallback is gone.
- **The generator's other traditions** map to the base their book gives (`NullsheenMagic.TRADITION_BASE`) and the name is kept in the new `system.magicTraditionName` (a text field on the Magic tab): Shamanic: Aboriginal, Aztec, Egyptian, Gypsy, Hawai'ian, Hindu, Norse, Rastafarian, Shinto, Voodoo; Hermetic: Chaos, Christian, Islamic, Qabbalistic, Elemental Mage. **Left blank, as the books do not settle them:** Black Magic, Druid Magic and Witchcraft (hermetic or shamanic by practitioner, MitS pp.24-26), Wujen (both, MitS p.17) and Psionicist (no tradition, MitS p.27). All round-trip.

**Maintainer's rulings, 2026-12-21 (magic types):** Black Magic, Druid Magic, Witchcraft, Wujen and Psionicist keep a blank base for the GM to pick. For a Wu Fa's spirits, changed the same day once the book was checked: the five spirits of the elements (MitS pp.105-106) are added, with no stand-ins (a wujen cannot summon or control elementals).

**Built (spirits of the elements, TESTING §223):** manitou, salamander, gnome, sylph and undine (`scripts/data/element-spirits.mjs`), their own group in Summon Spirit, summoned, called and dismissed as nature spirits are, each with its own domain; a Wu Fa is no longer warned about their own stem's spirit. Also fixed there: the dialog's live refresh threw on every open since TODO 371 (unreleased), so its warnings and Drain preview never showed.

## 304. ✅ 👁 Perception Test button on the character sheet — **requested 2026-11-17** — **DONE 2026-12-03 (d004f7d5, e2e visual specs; remainder #336)**

**Audit 2026-12-02:** Built (ef37d4d2, 5d124afb). Live check left: TESTING §89.

Branch `todo-304-perception`. Under 🩹 Healing on the Attributes tab: Intelligence dice (plus Enhanced Perception,
SR3 p.169) against TN 4, the Perception Test Modifiers Table and the Visibility Table with the character's own eyes
pre-selected (SR3 p.231-232, p.111). Every number editable; the target number field is the GM's override. The result card
reads the Perception Success Table (p.232) and decides nothing. Rules `scripts/data/perception.mjs` (also `groupDice`,
p.231, for the planned GM "request a skill check" tool); dialog `scripts/SR3EPerception.js`; tests
`tests/perception.test.mjs`; Foundry checklist LIVE-CHECKS.md §87.

## 305. ✅ (1f6feaf2) 🛡 Armour tab on the web gear designer — **requested 2026-11-19**

**Audit 2026-12-02:** Built (e7b2a20c, 0e557e51, 1efb9477). Live check left: TESTING §94.

Branch `claude/designer-armor-tab-29af84`. Pick armour (four chips), a mods shop (CC modifications + SR3 p.284 helmet
options, one of each, levels in the cart), a price step; `GearDesign.assembleArmor` (armor-mods.mjs) prices it, and
📥 Import design puts it on a character (mods inside, not worn) or in the world. Tests: `tests/armor-designer.test.mjs`.
- [x] Live check in Foundry (LIVE-CHECKS.md checklist 94) and a preview of the page — walked 2026-12-03 by
  `tests/e2e/designer-armor.spec.mjs` (5/5 live); how the page looks is on the maintainer's eye-check list.

## 306. 🛡 Per-model armour art, as the weapons, vehicles and drones have — **requested 2026-11-19** ✅ (12cc579a)

The maintainer, 2026-11-19: "get better art for the armor like we did for weapons, vehicals and drones". The Armour tab
(TODO 305) shows one generic silhouette per garment kind (`icons/armor-jacket.svg`, vest, …). Follow TODO 300's
pipeline: a prompt list per armour model (`tools/weapon-art-prompts.mjs` is the pattern) → the maintainer's ComfyUI →
`tools/key-art.py` (no white halo) → `styles/armor/`, listed in a `PICTURES` map like `scripts/data/weapon-art.mjs`, with
`CREDITS.md`. Until a model has a picture, keep the kind's silhouette. An imported armour design's item takes its picture.
- [x] Prompt list for every armour model in the shipped packs (reference photos where one exists) — `node tools/armor-art-prompts.mjs`
  → `dist/armor-art/prompts.json`, 103 models, each with a real-world `reference` garment to search Commons for (blank for pure 2060s pieces).
- [x] Run the ComfyUI batch and key it — 103 pictures, 2026-12-07; the keeper review and live look are [#362](TODO.md#362).
- [x] Wire `PICTURES` into the designer's armour cards and into armour import; source-level test — `scripts/data/armor-art.mjs`
  (empty set), `ArmorDesignerView.pic`, `GearDesign.assembleArmor`, the page build copies `styles/armor/`; `tests/armor-art.test.mjs`,
  mutant `armor-art-import-drops-picture`. Live look: LIVE-CHECKS.md, *Armour pictures — TODO 306*.
  ⚠ The CC pack has mojibake twins (`Zo� "Futura" …` beside `Zoe "Futura" …`) — two slugs each; draw the `zoe-` ones and copy.

## 308. Side-firing fixed mounts: recoil onto Handling and a Crash Test ✅ `9e454a62` — **found in the 0.9.0 rules check, 2026-11-19**

**Group:** 📕 Rules not implemented · **Systems:** vehicles, ranged

SR3 p.307: a fixed mount fires in a fixed arc; a **side-firing** fixed mount adds its recoil to the
vehicle's **Handling** and forces a **Crash Test**. Since 0.9.0 (TODO 234) a fixed mount halves recoil and an
external fixed mount takes 1 off Signature, but there is no side-firing concept: no arc on the mount, so
nothing adds recoil to Handling or offers the Crash Test. Ledger unit `rules/vehicles.md#67` (`diverges`).
Shape: an arc on the fixed mount (forward / back / side); firing a side mount posts the Handling penalty and
**offers** the Crash Test (offer, never apply). Pure rule in `scripts/data/`, unit test and mutant.
Related: vehicle-weapon recoil, [#282](#282).

**Maintainer's rulings, 2026-12-17:** Handling takes the shot's **final** recoil, after compensation; the card offers a **Driving Test** at the raised Handling (Rigger 3 p.136), and a failed test then offers the existing Crash Test. Both offered, never rolled automatically; the Driving Test is gated to the driver (`_isDeciderId`). Built in `9e454a62` and the follow-up commit.

## 309. ✅ Train first — an optional learning roll in Spend Karma (SR3 p.245, p.95) — **requested 2026-11-19**

**Audit 2026-12-02:** Built (b17c579a, d7a4dd40). Live check left: the checks listed above (no TESTING section yet).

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

**Closed 2026-12-04:** all walked live by `tests/e2e/training.spec.mjs` (LIVE-CHECKS.md → *Train first*).

## 310. ✅ Virtual Instructor chips priced by the formula, not flat (SR3 p.296, p.95) — **requested 2026-11-19** — done 0f80b234

The 0.9.0 rules check (ledger unit `rules/instruction.md#24`, verdict *diverges*) found the two pack items
(`packs-src/sr3e-sr3-gear/virt-instr-gen.6eb8a46819080ba8.json` 600¥, `virt-instr-spec.5f5a3b1fe50cf0a7.json`
500¥, Availability `2/72hrs`) flat-priced. SR3 p.296 prices a Virtual Instructor Chip at **Mp × 100¥**,
Availability **ratings total/72 hrs**, Street Index 1; SR3 p.95: size = skill rating + Instruction rating on the
Program Size Table (p.223), multiplier 3; restricted skills double the Street Index and take Availability 10+.

Maintainer's decision, 2026-11-19: **a TODO, not a 0.9.0 fix.** Wanted: rated items priced by a pure module in
`scripts/data/` (program size → Mp → ¥ and Availability), the pack change, and a migration in the release it ships.

**Done 0f80b234** (`scripts/data/virtual-instructor.mjs`): size = (skill + Instruction)² × 3, Mp × 100¥, ratings total/72 hrs;
restricted → SI 2, Availability ≥ 10 (module only; set by hand on the item). Upstream sized the ratings apart (Lev 7 at 195 Mp,
book 363). Defaults taken where the book is silent, put to the maintainer: Instruction = level capped at 4 (upstream's
"Inst4Lev7"), and the Spec chip also multiplier 3 (p.95) rather than p.296's skillsoft-specialisation 2. Live: TESTING *Virtual Instructor chips*.

## 311. ✅ Magic-circle and lodge tiles for summoning and other magical work — **requested 2026-11-19** — 69f89ac3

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

> **Built (branch `worktree-agent-ac971e2322363844d`, 69f89ac3):** six SVG designs (fire, water, air, earth, meander, lodge ring) × mundane/astral in `styles/magic-places/`
> (`tools/build-circle-art.mjs`; material is the tile tint); `data/magic-places.mjs`; `SR3EMagicPlaces.js`; GM verb `sr3e.tile.place`. Summon and ritual windows read the tile
> the conjurer stands in; a summoning offers the site; the Magic tab draws one. TESTING §200. **Rulings built (maintainer to confirm):** design follows the element (a mage's
> circle) and a shaman's lodge is the lodge ring; any other circle is the meander; the astral tile does **not** fade (SR3 p.172: circles and lodges always keep their owner's
> signature); the astral tile is an ordinary visible tile — the GM hides it, no per-viewer sight rule.

**Maintainer's rulings, 2026-12-17:** merged as built (elemental circles by element, the lodge ring for shamans, the meander otherwise; the astral tile stays until deleted, SR3 p.172). Astral-only visibility and blocking astral movement are wanted: [#433](#433).

## 312. Insect spirits — what the first cut leaves out (MitS p.127-137) ✅ 8e8390ef — **requested 2026-11-19, provisional**

**Group:** 📕 Rules not implemented · **Systems:** magic

**Done 8e8390ef:** the whole list is built — Queens and Mothers (all nine table rows), the Firefly female, the female Mantid (flesh-only, host-based), Mother Drain +50 %,
incubation (Force weeks; 10 days for Mosquito, Roach, Mothers), Karma Pool 4, hive/nest limits as dialog warnings, Insect Potency (`system.insectPotency`), Spirit Energy,
the Queen's fall with free-spirit tests, the Mosquito's feeding and the Mantid's cycle, worker skills, aura masking, a GM button for the host's death. Rules
`scripts/data/insect-hive.mjs`, UI `scripts/SR3EInsectHive.js`; live steps LIVE-CHECKS.md §180. Ruling questions are listed in `.claude/rules/magic.md` (*Insect spirits and shamans*).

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

**Rulings (the maintainer, 2026-12-16):** the Queen's-fall free test is **2 × Force + Spirit Energy** (changed at the merge from twice the sum); true-form summons keep skipping the host, the GM holding the spirit back for the incubation time; the three Mantid readings stay as built.

## 313. ✅ Knockdown "driven back" — a one-click move that does not turn the token (SR3 p.124) — **requested 2026-11-19**

**Closed 2026-12-20 (556f4f69, 153bb072):** the push stops at the first movement-blocking wall (open doors pass) and warns, naming the book's +2 TN for a target that cannot step back (SR3 p.124, not applied); live check TESTING §210.

**Group:** ✨ Features & UI · **Systems:** damage, melee

**Audit 2026-12-02:** Built (efbd9d67 — its subject says "TODO 311"). Live check left: TESTING "Knockdown push-back".

A Knockdown Test with some successes but below the threshold says the target is "driven back about a metre",
but dragging the token to do it also turns it (Foundry and modules such as About Face face the move).
Built on `claude/pushback-move-384343`: the result card's **↩ Move <name> back 1 m** (owner or GM, one-shot, not an
Open-steps step) and a Token HUD **Step 1 m** open one dialog — direction (directly away from the attacker, or eight
compass points) and a distance in scene units — and write **x/y only**, never `rotation`
(`scripts/SR3ETokenNudge.js`, geometry in `scripts/data/token-nudge.mjs`, GM verb `sr3e.token.nudge`).
Still to check live: LIVE-CHECKS.md → *Knockdown push-back*. About Face has no standard suppress option; the update
carries `sr3eNudge: true` for any module that wants to skip it.

**Maintainer's ruling, 2026-12-20, built:** a blocked push offers '+2 TN, can't step back' as a click (owner or GM, one-shot). It sets the actor flag `cornered`, which `rollPool` adds as +2 (not on soak/resist rolls) and the token's next move clears (`TokenNudge.corneredMod` / `movesAway`, `SR3ETokenNudge.offerCornered` / `applyCornered`). TESTING §215.

## 314. ✅ One Characters compendium — the example characters merged in, role folders — **DONE 2026-12-04** (c35e2621, live walk)

**Audit 2026-12-02:** Built and shipped in 0.9.1 (ac67afd0, c8deacf8). Live check left: TESTING §99.

`sr3e-example-characters` (4 opposition NPCs) was folded into `sr3e-sr3-archetypes`, relabelled "Characters", with six
role folders (Street Fighters · Magic · Matrix & Tech · Riggers · Face & Legwork · Opposition (GM)). Ships in 0.9.1; a
0.9.1 migration re-points world actors' `_stats.compendiumSource`. Open: the Opposition NPCs now sit under the core book's
`book: sr3` gate (the old pack had none) — acceptable, but say so if a GM ever hides the core book; and
`rawdata`/audit ledgers still name the old pack (history, left as is).

**Live 2026-12-03** (`tests/e2e/characters-pack.spec.mjs`, after a full restart): one pack, six role folders with the
right counts and nothing loose, Corporate Security Human loads with the silhouette and its items, a world copy from the
old pack is re-pointed by the migration and a second `force()` changes nothing. **Left:** §99's sidebar box fails in an
existing world — [#345](#345), fixed by a 0.10.0 migration and walked live 2026-12-04; every §99 box is ticked.

## 316. ✅ Guide page: sample characters from every SR3 book — **requested 2026-11-22** · done de85e379

A `guides/` page listing every archetype and sample character printed in the 3rd-edition books, by book. Maintainer's
choices (2026-11-22): **stat blocks transcribed, plus a one-line summary in our own words** — never the narrative text or
quotes; **every 3e book** in the library, scans included; built on `feature/sample-characters`. Each entry cites book and
printed page and is checked against the PDF, not against `sr3e-sr3-archetypes`.

## 317. ✅ 🛒 Buy gear — a smoother flow, beside Perception — **requested 2026-11-22 (game session), feature → 0.10.0** · built on `claude/buy-gear-e0d27f`

Reported at the table: the flow is awkward. Wanted: the **🛒 Buy gear** button up beside the Perception button (not on
the Bio tab), and a flow where the **player never has to know whether the item is legal** — the system picks store vs
contact from the item's Legality Code (it already defaults that way, `SR3EPurchase`; the player still sees and has to
reason about the choice). Feature, so a branch — not in the 0.9.2 patch (the maintainer, 2026-11-23).

**Built (rulings by the maintainer, 2026-12-04):** the button sits beside 👁 Perception and is gone from the Bio tab;
`Legality.route` sends each cart line by its code — Legal or "Always" to the store, restricted / "As Weapon" / no code
through a contact (with the "GM decides" note) — and a **mixed cart splits into two purchases**. The player sees one
routing line, never the radio; the GM keeps it as an override for the whole cart. The contact card's 📝 Place order
hand-off to `pendingWaits` is unchanged, for #318's calendar. Tests `legality` + mutants `legality-route-*`; e2e
`buy-gear-route.spec.mjs`; LIVE-CHECKS.md §114.

## 318. ✅ 📅 A GM-controlled in-game calendar — healing waits and gear delivery — **requested 2026-11-22 (game session), feature → 0.10.0** · done on `claude/calendar-52b53a` `b557d9eb`

Reported at the table: a healing card says the patient cannot roll for "2-20 days", and an order says "delivery in 24
hours" — nobody tracks when those come due. Wanted: a world date/time the GM advances, and every wait (⏳ recoveries,
📦 orders — `pendingWaits`, TODO 288, which today has "no world clock — the GM judges the time") stamped with its due
date, so the cards and 📦 Orders window say **how many days are left** before the next healing roll or the delivery.
Goes with [#190](#190) (DocWagon / lifestyle expiry needs the same clock). Feature, so a branch (the maintainer, 2026-11-23).
**Built** to the design the maintainer confirmed 2026-12-04 (grilled in three rounds) — `.claude/rules/karma-and-economy.md`, live check LIVE-CHECKS.md §115.

## 319. 🛒 Forged Credstick [4] asked ¥1,000 — the level's price was not taken ✅ — fixed 80108bdc (Buy from an owned rated item took the base row's price; `GearSearch.openingFields`)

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
  the **surviving** `_onRender` (was `:83`, in the dead twin deleted by [#25](#25)). ⚠ Add that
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

## 320. Weapon accessories and vehicle mods say what they do — at the table and in this system — **reported 2026-11-24, fix → 0.9.2, provisional** ✅ (2e650237, 59a17b7b)

The maintainer: *"the weapon and vehicle modifications don't have decent descriptions as to what they do in the system."*
Ruled 2026-11-24: the text goes in each item's description; a 0.9.2 fix. Every weapon accessory (`modFor: weapon` gear) and
`vehiclemod` (189 in packs-src) now ends with an *At the table* paraphrase with its printed page and an *In this system*
line saying what is automated and what the GM applies (`MOD_DESCRIPTIONS`, `scripts/data/mod-descriptions.mjs`;
`tools/fill-mod-descriptions.mjs`; owned copies by the 0.9.2 migration; a Level change keeps the note).
Image check done 2026-12-07 (R3R p.140-141, 149-151, 153-154): seats, Ejection Seat, turrets, Anti-Theft and Amphibious
match the page; the sidecars were missing Economy −10% and claimed their cargo space was automated — both fixed.
The three France entries are [#359](TODO.md#359).


<a id="328"></a>

## 321. ✅ How visibly armed — a header badge and a Perception scan of the scene — **DONE, merged in `e491f1f8`**

The maintainer: *"at the top of the character sheet it should show the lowest concealment the player has on them … how
visibly a threat someone is … then a perception test could also highlight other tokens with who's a threat based on their
roll."* Rules (SR3 p.45, p.231-232, p.112): a weapon's Concealability is the target number to notice it, so the lowest is the
most visible; a drawn weapon is plain sight. Built on TODO 195's `Concealment.rows` (`scripts/data/visible-threat.mjs`,
`scripts/SR3EVisibleThreat.js`). Decided with the maintainer (grilling, 2026-11-24):

- **Badge** (character and NPC headers; owner sees own, GM sees all): the most visible *carried weapon* — drawn beats any
  number, else lowest Concealability, unrated only if nothing is rated. Armour, implants, fists and stashed gear do not count.
- **👁 Scan** (any owner): ONE Perception Test by the observer, rolled at the highest target number so every die's total is
  final, read per scene token against that token's own number; ≥1 success rings it red. Drawn weapons ring without a roll.
- The card is whispered to the observer's owners and the GM; each client draws its own rings, cleared by a button, the next
  scan or a scene change. A token without a ring is **not** confirmed unarmed. Nothing is applied.
- Not done: line of sight, graded rings by successes, rings for non-weapon visible gear.

## 322. ✅ 💻 Deck designer — price a Matrix Defragged cyberdeck from its parts (MDF p.13, p.33) — **DONE, merged in `086e99fc`**

The maintainer, 2026-11-24: *"for the matrix work. we should also do a deck designer and programming calculator"*. Rulings:
Defragged first; MDF has no build-from-parts rules, so the designer is a **configurator** — MPCP (R²×8 Mp × 300¥), Firewall
(R²×8 Mp × 200¥), Response (L1 12,000 / L2 60,000 / L3 300,000¥), memory MPCP × 500 Mp up to twice that (the extra priced by
the GM — the book gives none). MDF p.13's limits (Firewall ≤ ⌊MPCP/2⌋, Response ≤ ⌊MPCP/3⌋ min 1) **warn, never refuse**.
The card shows the price; the GM's ✅ Charge & create (ledgered) or 🎁 Create free makes a `cyberdeck` item. Rules
`scripts/data/deck-design.mjs` (`DeckDesign`), window `scripts/SR3EDeckDesigner.js`; opened from the Matrix tab, the Actors
directory header, the "SR3E Deck Designer" macro and the web gear designer's 💻 Deck / 📀 Program tabs (imported
through the design link, which opens this window). Live steps: LIVE-CHECKS.md, *Deck designer and programming calculator*. Left:

- **Orthodox** (the Matrix sourcebook's design / software / cook / install, Matrix pp.54-63) — a later slice.
- **Street Index of a whole deck** — MDF gives one per part; the card shows the highest. The GM's call.

## 323. ✅ 📀 Programming calculator — utilities and agents (MDF p.33, p.37; Matrix pp.78-79) — **DONE, merged in `086e99fc`**

Same request as TODO 322. Size = Rating² × Multiplier, price by rating band (MDF p.33). **Agents** (MDF p.37): multiplier 1
+ 1 per skillsoft + each utility add-on's multiplier, Programming vs TN = rating, 30 days ÷ successes. **Utilities**: MDF has no
test, so the core of the Matrix sourcebook's is borrowed and flagged (pp.78-79): TN = rating, base time = Mp in days ÷
successes; plan successes −1 each, no plan +2, twice the memory −2, mainframe Blue −1 … Red −4; TN floor 2. Rolls through
`rollThen` (`FOLLOW_UPS.programWritten`); the card's 📀 Create program is the GM's. Rules `ProgramDesign` in
`scripts/data/deck-design.mjs`. Left: program options, plan test, teams, upgrading and bugs (Matrix pp.78-85); a failed
job's 2D6 lost days is stated, not rolled; Task Pool not added.

## 324. ✅ 🩸 Condition Monitor laid out like the record sheet (SR3 p.125-126) — **DONE, merged in `ad80c4cd`**

The maintainer: arrange the damage boxes to match the book's sheet, mainly the Condition Monitor. Ruled in the grilling
(2026-11-30): the record sheet's panel — Stun strip over Physical, level names (Light … Deadly, no suffix) over Stun and under Physical, +1/+2/+3 TN and
−1/−2/−3 Init printed in boxes 1/3/6, "Unc." / "Unc. Maybe Dead" in box 10, a bracket for Stun overflowing into Physical, and
"Physical Damage Overflow" with "/ Body N" (red past Body). L/M/S/D sit over the box each reaches (Stun's above, Physical's below, the vehicle's above), − beside each strip, and a wrap line shows Stun past Deadly carrying into Physical's first box; NPCs share the sheet; the vehicle
sheet gets the book's one-strip vehicle monitor (Light/Moderate/Serious, Destroyed); the visible-threat badge (TODO 321)
stays where it is. Display only — same fields, same clicks, token bars unchanged. Marks in `scripts/data/condition-monitor.mjs`.

## 325. ✅ Vision that doesn't hide the map, and attacks that read the token's eyes — **DONE, merged in `966ef6b9`**

The maintainer: *"the other view modes darken the rest of the scene to much. its very difficult to see the map when your
adding in thermo for instance."* Follows [#299](#299) (map senses) and TODO 36 (vision pre-selection on attacks). Decided with
the maintainer (grilling, 2026-11-30/12-01):

- **Map look**: thermographic, ultrasound and astral never brighten the map (brightness 0). Thermo keeps the scene's own
  lighting, mostly grey (saturation −0.8) with a faint warm cast; ultrasound and astral are grey, readable. Fixed values, no setting.
- **The effect is on the bodies** (the maintainer, 2026-12-01: *"instead of making things brighter … exaggerate the effect
  aura"*): the system draws its own glow (`senseGlow`, `_tokenGlow`) — thermo: a strong orange-red heat glow on characters
  and NPCs (no vehicles, drones, IC or astral-only beings); astral: a gold Awakened / pale-blue mundane aura; ultrasound: a
  pale edge echo on anything inside its range. Foundry's own detection filter can't do it: it shows only on a token no
  other sense sees, and an unlimited-range viewer's ordinary sight sees everything.
- **Vision pre-selection follows the map**: the attack windows' vision dropdown (ranged, and both fighters in melee) takes
  the token's active 299 mode. Low-light and thermo take the natural column when the character has a natural source,
  else cyber (SR3 p.111). Ultrasound and astral have no p.112 column: Normal, plus a 👁 note "GM's call". With no token,
  today's best-for-condition (`bestVisionKey`) stays.
- **Condition pre-filled from light** on the **target's** square: unlit → Full Darkness, dim → Partial Light, bright → not
  impaired (SR3 p.112). When smoke (TODO 164) also applies, the pre-fill is whichever gives the larger modifier for the
  pre-selected eyes.
- Everything stays an editable default; nothing is applied.
- Rules in `scripts/data/` (pure, tested, mutated); a LIVE-CHECKS.md checklist for the canvas look and the dialogs.

## 326. ✅ Split or retype the Little Black Book's 12 compound gear stubs — **found closing #86, 2026-12-02** · **DONE 2026-12-22** (ee275109)

**Group:** 📦 Content gaps · **Systems:** packs, gear

[#86](#86) left these in `sr3e-mr-johnsons-contacts`: one item naming several things. Split the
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

**Done:** `JohnsonStubs` (`scripts/data/johnson-stubs.mjs`), used by `tools/split-johnson-stubs.mjs` and a 0.10.0
migration. Metamagic (nine stubs' list missed the Artificer/Enchanter's and Talislegger's, done the same way) is the
actor's Initiate Grade and techniques; the Guard's armour is Light Security Armor plus Security Helmet (SR3 p.284); the
Trid Pirate's line is the CMT Avatar deck and an Electronic Shop (LBB p.42); the three categories are gear with a GM
note. The Goggles were already one pack item (#86). Psychometry (SotA2063 p.49) is recorded, not offered to learn.

## 328. Walk #267's step 3 from Player2's seat — **found in the TODO audit, 2026-12-02** ✅ a9987897

**Group:** 🧪 Live checks · **Systems:** e2e

Remainder of [#267](#267) (Karma for NPCs, the Pool in Resources, undoing an award, the Hand of God), closed
on c28cd56c's live walk. Not walked: step 3 from **Player2's** seat — a character's Bio → Resources shows "Karma Pool L / S"
read-only, and the award summary is read-only and unnamed for a player. TESTING §71's two open boxes.
**Live 2026-12-03** (`tests/e2e/karma-seat.spec.mjs`): from Player2's seat the Bio → Resources "Karma Pool L / S" is read-only and unnamed and a typed value never reaches the actor, → Attributes switches tabs, an NPC shows its Pool without Good/Total Karma; `force()` leaves a burned Pool alone (§71 box ticked). The by-eye box (the NPC's Resources row) was ticked by the maintainer on 2026-12-04.

## 329. ✅ The sample Combat Decker ships with no deck equipped — **found by the e2e visual specs, 2026-12-03** — `7bcff27a`

`sr3e-sr3-archetypes` → Combat Decker has `equippedCyberdeck: ""`, so the CMT Avatar is carried, not equipped, and the
derived Hacking Pool is blank. TESTING §75 and §76 expect **7** under Defragged and **4** under Orthodox (SR3 p.207, MDF p.11).
Fix in `tools/build-core-archetypes.mjs` (set the deck's id), rebuild the pack, and decide whether owned copies need a
migration. `tests/e2e/core-archetypes.spec.mjs` tracks it with `test.fail` — remove that line when fixed.

## 330. ✅ The Combat Mage's Manaball and Powerball carry no Exclusive limit — **found by the e2e visual specs, 2026-12-03** — `7bcff27a`

TESTING §75 says both "say *Exclusive*", but in the pack neither the name nor `limitExclusive` marks them. Check the
sample's printed spell list (SR3 p.67 and the record sheet p.326) — the maintainer's call if the book is unclear —
then set `limitExclusive` in `tools/data/core-archetypes.mjs`. Tracked by `test.fail` in `tests/e2e/core-archetypes.spec.mjs`.

## 331. ✅ Ammunition: colour only the bullet's tip — remainder of [#178](#178) — **DONE (f209495d; remainder #361)**

A type colour (`AMMO_TYPE_COLOR`) now paints only the tips: loose rounds keep orange cases, a magazine shows its top
round's tip, a shotgun shell its crimped end. `tests/item-icons.test.mjs` pins the painted elements per icon.

## 333. ✅ Vehicle art: walk the 0.8.0 migration step — remainder of [#257](#257)

**Done 2026-12-04 (068f0790):** walked live by `tests/e2e/vehicle-art-migration.spec.mjs` without re-stamping the world — the 0.8.0 entry run through `SR3EMigrations._applyToActor` on hand-made pre-0.8.0 copies: the Americar got its art and 2 × 5, the drone and a chosen picture were untouched, a second run wrote nothing. Passed against the test world.

Step 6: in a world stamped 0.7.0 with a vehicle dragged in before the art (old texture, 1 × 1) and a drone, reload as GM
after the bump — the vehicle gets its picture and real size, the drone keeps its picture, a chosen picture is untouched.
Needs a 0.7.0-stamped world; not reachable from `tests/e2e/vehicle-art.spec.mjs`.

## 334. Sample characters: the steps the e2e spec does not reach — remainder of [#274](#274) ✅ cc15c813

**Group:** 🧪 Live checks · **Systems:** e2e, packs

TESTING §75's open boxes: the riggers' **rigged** Reaction and Control Pool (fixed by [#346](#346); the live pack check is §75's 0.10.0 step);
one sample's weapons **rolling** in a real combat (the count-down and ↻ Reload from spare rounds are walked by
`tests/e2e/core-archetypes.spec.mjs`); and the pack count — it now holds **20** (non-book entries such as
"Parasecurity Expert Elf" with Karma Pool 4 and no token sight); decide whether they belong in this pack.
The book inconsistencies listed under #274 are still the maintainer's.

**Done 2026-12-28:** a sample fires on its Turn in a real combat, and old copies get their deck, rig and spell limits from the update
(`tests/e2e/core-archetypes.spec.mjs`). The 20 stay in one pack (settled by [#314](#314)); the four non-core ones now have token sight.

## 335. Token senses: the map looks and line-of-sight steps — remainder of [#299](#299) ✅ `d7266f38` (TESTING §93 walked, maintainer 2026-12-04)

`tests/e2e/token-senses.spec.mjs` now also walks the column from Player2's seat, its clicks (perceive/back, Thermographic
ending perceiving but not projecting), the GM's greyed entries and warning, and the core palette's hidden Dual-Natured.
Still by hand (headless Chromium renders the vision shaders black): low-light colour in dim light; what each sense sees
through Glass, sound and Ward walls; the grey sonar and astral views; dragging a projecting mage through walls; tile
auras; the adept rows (with/without Astral Perception). The ultrasound range field was [#347](#347) (spec walks it); the 🎭 mask is [#348](#348).

## 336. ✅ Perception: the dice and wound steps — remainder of [#304](#304)

TESTING §89's open boxes: an adept's Enhanced Perception dice (hover names the power), a wounded character's roll adding
the wound modifier, and 🔍 Concealment's Perception Test still reading its success line.

## 338. Vehicle Designer: the steps the e2e spec does not reach — remainder of [#287](#287) ✅ a9987897

**Group:** 🧪 Live checks · **Systems:** vehicles, e2e

TESTING §80: a mod with no design figure (Cannon Companion / SOTA) showing ⚠ and 0 points, then typed; the 0.9.0 migration's
"55 per level" Design Cost on an owned Nitrous. TESTING §82: the re-save offer with **Pintle Mount** added in the designer; the
one-entry-per-mod list after `packs:install` and Amphibious Package's levels; the Amphibious migration.

**Done 2026-12-28**, all of it in `tests/e2e/vehicle-design.spec.mjs`. Found and fixed on the way: a mod named with its level ("… [6]") was skipped
by the update that fills the design figures.

## 339. ✅ Vehicle Designer cart: an over-maximum level shows "no design cost" instead of the real reason — **found 2026-12-03 (e2e, TESTING §86)**

Provisional number; the coordinator renumbers it at merge. In the mod shop's cart, Autonavigation System at **Lv 10** shows
"⚠ No design cost printed for this mod — type its points (R3R p.112)". TESTING §86 (*Levels*) says it should read "Level
10 is over the book's maximum of 4". Cause: `VehicleDesignerView.cartWarning` (`scripts/data/vehicle-designer-view.mjs`)
tests `unpriced` first. Autonav's design-cost table stops at Rating 4, so any level past the maximum is also unpriced, and
the over-maximum reason never appears. Fix: report the over-maximum first, or both. Add a unit test and a mutant, since
this shipped. `tests/e2e/vehicle-shop.spec.mjs` → *cart: an over-maximum level says so* is marked `test.fail` until then.
**Fixed `becf59dd` (2026-12-04):** `cartWarning` checks the over-maximum level first. The fix comes with unit checks in
`tests/vehicle-designer-shop.test.mjs` and the mutant `cart-unpriced-hides-over-maximum`. The spec's test is now a plain test,
and it passes live.

## 340. ✅ A reload with ammunition tracking off charges no action — **found by the e2e §40 walk, 2026-12-03**

`SR3EItem.reload()` returns from its `if (!trackOn)` branch before it charges the ledger, so in a world with Track
Ammunition OFF (`test-shadowrun`'s setting) a clip swap, loose rounds or a nocked arrow costs nothing. The book's actions
(SR3 p.106-108, p.280) don't depend on counting rounds. Seen live: `tests/e2e/action-ledger.spec.mjs`, the `test.fail()` test "a clip swap with
ammunition tracking OFF…". Fix written and held for the fixes round (the maintainer: testing first, fixes after): a
`_chargeReload` helper called from both branches, with a source-level check in `tests/action-economy.test.mjs` — it was
commit `3d0590e3` on `claude/e2e-ledger-d1164c`, reverted in `bc206f35`. When it lands, drop the spec's `test.fail()`.

**Fixed on `claude/fix-reload-340`** (fixes round, 2026-12-04): `_chargeReload` re-applied; the source check in
`tests/action-economy.test.mjs` now reads through `readSource`, so mutant `reload-untracked-charges-nothing` is killed;
the spec's `test.fail()` dropped and the test passes live.

## 341. ✅ Take Aim across Combat Phases — remainder of [#48](#48) — **DONE in `2dc9dc76`, live check TESTING §125**

SR3 p.107: aim points carry across phases, passes and turns, are lost on any other action (even a Free Action), and on
spending any pool dice while aiming across phases. Today the dialog's `#sr-aim` is a per-shot number with no action
charged. Design notes are in #48's "Take Aim" section. A feature: on a branch.

## 342. ✅ Ready Weapon remainders — remainder of [#47](#47) — **DONE in `2dc9dc76`, live check TESTING §125**

Readying throwing weapons in batches (½ Quickness per action, SR3 p.107) is only a tooltip: the stack is one item.
Quick-drawing two guns (+2 each) is tracked on [#49](#49).

## 343. ✅ Drug rules — the book-vs-book questions for the maintainer (provisional number) — **split from #124, 2026-12-03** (3a52d516)

**Group:** 📕 Rules not implemented · **Systems:** drugs-healing

[#124](#124)'s build is walked live (`tests/e2e/drugs.spec.mjs`); these calls it made where M&M pp.108-123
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

**Ruled 2026-12-18 (maintainer): 5–7 confirmed as implemented** — Cram's crash stays a Moderate Stun modifier for the crash's duration; addiction tests take no wound or sustaining modifier; the pack corrections stand (Kamikaze 5P, CS Speed/Vector, the nine availabilities, Novacoke). Nothing left to build.

## 345. ✅ An existing world keeps the old character-pack folders after 0.9.1 — **DONE 2026-12-04** (c35e2621, live walk)

In `test-shadowrun`, after the 0.9.1 full restart, `core.compendiumConfiguration` still puts `sr3e-sr3-archetypes` in
the world's old **"Sample Characters"** folder (under Reference), and an empty **"Example Characters"** folder remains.
`system.json`'s `packFolders` ("Characters") only seed a world that has no folders yet, so TESTING §99's first box
fails for every world made before the change. Likely fix: a 0.9.1-era migration (GM, once) that moves the pack's
`compendiumConfiguration.folder` to the manifest's "Characters" folder and deletes the Example/Sample Characters
folders if they are empty — the maintainer's call whether to touch world folders at all. `tests/e2e/characters-pack.spec.mjs`
tracks it with `test.fail` — remove that line when fixed.

**Fixed 2026-12-04 (c35e2621):** a 0.10.0 world migration (`fixWorld`, a new world-level hook on `_apply`) runs
`CharacterFolders.plan` (`scripts/data/character-folders.mjs`, pure): Reference → Characters is found or made, the pack's
`compendiumConfiguration.folder` points at it, and Example/Sample Characters are deleted only when empty.
`tests/character-folders.test.mjs`, mutant `character-folders-deletes-busy-folder`; `characters-pack.spec.mjs`'s sidebar
test passes live on `test-shadowrun` after a code-only F5.

## 346. ✅ Sample riggers ship with no active VCR — `32d4e9de`

Found by `tests/e2e/core-archetypes.spec.mjs` (TESTING §75): the Drone and Vehicle Rigger carry their rig, but
`system.activeVCRItemId` is blank, so `derived.vcrRating` is 0 and the rigged Reaction / Control Pool read as unrigged.
Set it in `tools/build-core-archetypes.mjs` (like 329's deck) plus a blanks-only migration; drop the spec's `test.fail`.

## 347. ✅ The ultrasound range field doesn't reach the token — `32d4e9de`

Found by `tests/e2e/token-senses.spec.mjs` (TESTING §93): the HUD field saves `flags.ultrasoundRange`, but
`detectionUpdate` (`scripts/data/token-senses.mjs`) prefers the token's prior range over the new one, so the
detection range stays 50. Decide which wins (a GM-edited token range vs the field) and drop the spec's `test.fail`.

## 348. 🎭 mask on the Token HUD's hide toggle (provisional number) ✅ `d7266f38` (live walk, maintainer 2026-12-04)

TESTING §93: the GM's hide/show toggle should show a 🎭 mask, lit when hidden, kept on re-open. Nothing builds it yet.

## 350. ✅ The action-ledger spec loses charges at random after the six-branch merge, and Player2 throws an `'in'` error (provisional number) — **found in the TODO 340 fixes round, 2026-12-04** (3d2f1d5f, f17b3023)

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

> **Closed 2026-12-14.** The charges were fixed in 3d2f1d5f. What still failed at random was the spec: "Fire both" (#49) opened a
> second Select Target dialog and `nextRound`'s Spell Defense prompt stayed open on Player2, so later clicks hit a stale dialog
> (f17b3023; also the gyro test's timeout). Six specs, two passes, 17/17 each.

## 351. ✅ e2e specs leave a started combat behind when a run is killed (provisional number) — **found in the TODO 350 slot, 2026-12-04** (f17b3023)

**Group:** 🔴 Confirmed bugs, still open · **Systems:** e2e

`action-ledger.spec.mjs` and `end-turn.spec.mjs` create an active, started combat and delete it only in `afterAll`. A killed or timed-out run leaves the combat behind. Its combatants point at swept `__TEST` actors, and it becomes every client's `game.combat`. Before #350's fix this silently swallowed later runs' charges.
Leftover now: `3OwBCAfZoJ9b0FeM` (see #350). Fix: each spec's `beforeAll` deletes combats whose combatants are all missing or `__TEST` actors, and creates its own combat with `active: true` so the next spec doesn't inherit someone else's view. Then delete the leftover.

> **Done 2026-12-14** (f17b3023): `sweepTestActors`, which each spec runs before it arranges, deletes those combats; the melee specs
> now build their own fighters (`melee-actors.mjs`). Checked live afterwards: no combats left in the world.

## 352. ✅ Virtual Instructor chips: an Instruction rating of their own — remainder of [#310](#310) (provisional number) — **requested 2026-12-04** — done de4ec7ca

The maintainer's ruling on TODO 310 (2026-12-04): the chip's Instruction rating is a **separate field**, not "the Level,
capped at 4" (SR3 p.95: skill + Instruction, sized at multiplier 3); Gen. and Spec both stay at multiplier 3.
**Built:** `GearData.instruction` (nullable; null reads as the level, at most 4 — `VirtualInstructor.instructionOf` — so an
existing chip keeps its price and no migration is needed). The gear sheet's **Instruction** box and 🛒 Buy gear's Instruction row
reprice the chip (`VirtualInstructor.change` / `withInstruction`); the Level dropdown on a chip with its own Instruction prices
from it (`ModRatings.ratingChange`). Live: TESTING *Virtual Instructor: the Instruction field* (FULL restart — data model).

## 353. ✅ Picking a level drops a gear item's "At the table" note (provisional number) — **found in the TODO 310 live check, 2026-12-04** · fixed `d3f425a3`

**Group:** 🔴 Confirmed bugs, still open · **Systems:** gear

On a world **Virt Instr Gen.**, the sheet's Level dropdown (Level 7) set the right price but the description lost its
`sr3e-gear-note` ("At the table / In this system"). `ModRatings.ratingChange` replaces the description with the table row and
calls `ModDescriptions.keepNote`, which carries only the `sr3e-mod-note` div (`NOTE_RE`, `scripts/data/mod-descriptions.mjs:20`)
— not `sr3e-gear-note` (nor, likely, `sr3e-ware-note`). Every rated gear item whose levels carry a description is affected
(🛒 Buy gear's `withLevel` too). Wanted: keepNote keeps any of the three notes; a unit test and a mutant. Not new with 310.

**Fixed.** `keepNote` carries every `sr3e-*-note` (mod, gear, ware, weapon, vehicle/Matrix), so the sheet's Level
dropdown and 🛒 Buy gear's `withLevel` keep them. The core archetype builder applies levels the same way: the pack was
rebuilt and 8 characters got their ware notes back (`npm run packs:build` to ship). Owned copies that already lost a
note get it from the 0.10.0 description migrations, which fill a missing one.

## 354. ✅ Firearm silhouettes: redraw the light MG, laser rifle and sniper stock — remainder of [#181](#181) — **DONE 2026-12-04 (branch claude/firearm-redraw)**

TODO 181 closed with the medium/heavy MG redrawn and a carbine and very heavy pistol added. The maintainer's other
weak spots from the first pass are still the 2026-09 drawings: the **light MG** body, the **laser rifle**, and the
**sniper rifle's stock**. Same rules: original drawings only, grips lean back, `tools/build-item-icons.mjs`.
*(Number provisional — assigned by a side session; the coordinator may renumber at merge.)*

**Done:** the light MG (box magazine, carry handle, perforated jacket, bipod), the laser rifle (bullpup with a power cell,
fins, coil and lens) and the sniper's skeleton thumbhole stock with cheek piece and monopod — alongside the carbine and
very heavy pistol redraw the maintainer asked for after TESTING §118.

## 356. Vehicle tokens are about twice the length of their art (provisional number) — **found in the visual walkthrough, 2026-12-04** ✅ (9d90fa18)

TESTING §78: the Ares Roadmaster's token is 2.5 × 7 squares while its art is 184 × 251 px, so the hitbox runs about twice the
picture's length. **Checked 2026-12-06:** the token is right and the picture is wrong. The Roadmaster's footprint is 2.5 × 7 m
(`vehicle-art-map.mjs`; the stock `armored-truck` SVG is drawn 250 × 700 to match), so 2.5 × 7 squares on a 1 m grid. But its
token wears the model's top view, `models/ares-roadmaster-top.webp`, 184 × 251 px (aspect 0.73 against the footprint's 0.36).
Fitted to 2.5 squares wide it draws a truck about 3.4 m long inside a 7 m box. Fix: re-render or re-crop every `models/*-top.webp`
to its footprint's aspect (a test comparing each top view's aspect with its footprint, within ~10%), not shrink the token.

**2026-12-06:** the test is in (`tests/vehicle-top-aspect.test.mjs`; `node tools/vehicle-top-report.mjs` prints the table). 172 of
189 top views were off; 3 were fixed by cropping. **Still open:** 169 drawings are the wrong shape and need re-rendering — the
test lists them. Live look: TESTING §123.

**2026-12-08:** all 169 re-rendered to their footprint's shape (9d90fa18); the exemption list is empty.

## 357. ✅ Invisible against SR3's senses — thermographic, astral, ultrasound (provisional number) — **the maintainer, 2026-12-04** — fb955bbe

**Group:** 📕 Rules not implemented · **Systems:** magic

Foundry's core Invisible status hides a token from everyone without a "see invisible" detection mode. SR3's Invisibility
(mana) fools living sight but not astral perception; Improved Invisibility (physical) also fools technological sensors;
ultrasound and thermographic interact per spell. Verify each against the PDFs (SR3 spell entries and the Perception rules),
then make the token-senses detection modes (TODO 299 / `TokenSenses`) see through Invisible exactly as the book says.

**Done (fb955bbe).** Checked against SR3 p.195, p.111, p.282 and M&M p.18, p.75, p.79: living eyes fooled by both spells,
technological sight sees plain only, ultrasound / astral perception / a Thermosense Organ see both. Thermosense is a new detection
mode (10 m); Blind Fire is offered in the ranged window for an invisible target (+8, +4 through ultrasound, none for astral or
technological sight). TESTING §179. Maintainer questions in the worker's report: does Improved Invisibility fool ultrasound
(M&M p.18 says no); is Blind Fire the melee rule too.

## 358. ✅ 🏁 Chase tracker: a range-band strip — **the maintainer, 2026-12-07** (0c60b05b)

**Group:** ✨ Features & UI · **Systems:** vehicles, chat-cards

Show a chase visually inside the existing chase tracker (`SR3EVehicleChase.js`), not as tokens on the canvas: one lane per
vehicle with its token picture, the range band between each pursuer and its quarry, vehicle damage and who holds the lead.
Display only — it reads what the tracker already holds; the GM still decides every outcome. Before building, check the SR3
chase rules (Rigger 3 / core vehicle combat) for how range is tracked and quote the page. Feature: own branch, after 0.10.0.

**Built 2026-12-21.** SR3 has no named range bands: distances are metres, set at the start (SR3 p.140 step 1) and recalculated from the new speeds each turn (p.140 step 7; p.142's worked turn); Rigger 3 Revised adds none. The strip (`scripts/data/chase-strip.mjs`, `_buildStrip` in `SR3EVehicleChase.js`) shows one lane per vehicle, metres behind/ahead of the quarry, closing/opening, the ramming reach (distance less than Acceleration, SR3 p.142), a damage bar and 👑 on the front-most vehicle. Tests `tests/chase-strip.test.mjs`, 12 mutants, TESTING §218. **Question for the maintainer:** name bands (e.g. by weapon range category) or keep metres plus the ramming reach?

**Maintainer's rulings, 2026-12-21:** keep metres plus the ramming reach (no named bands); the chase window's own Initiative roll applies Vertigo too (follow-up).
**Built (follow-up, TESTING §220):** `_rollInitiative` in `SR3EVehicleChase.js` now adds each crew member's own Simsense Vertigo -1 (SRComp p.25, TODO 436) to the score and names it in the row, through the same `EdgesFlaws.initiativeModOf(items)` the sheet's vehicle Initiative uses (jumped-in and remote control). Test `tests/wu-fa.test.mjs`, mutants `chase-init-drops-vertigo`, `chase-init-vertigo-unshown`, `ef-initiative-mod-of-ignores-items`.

## 360. ✅ Gunsmithing in play — designer, sheet and FCU (remainder of [#279](#279)) — **filed 2026-12-07** · `67725bcc`

**Group:** ✨ Features & UI · **Systems:** gear, ranged

`Gunsmithing` (`scripts/data/gunsmithing.mjs`) is rules only. Open: (1) a "design from a frame" path in the web weapon designer that
builds an item (design options, built-in mods, DPV × 5); (2) the gun's sheet shows FCU used/left and warns per `ItemMods` install (a
stock gun's FCU is not printed — the maintainer's call: map its category to a frame, or a field); (3) installing a mod with no listed
item prices DP × 8 and offers the install test (B/R skill vs TN, base ÷ successes, contact rates); (4) replace the gas-vent figures in
`ModRemoval.PERMANENT` with `MODIFICATIONS`; (5) the internal smartgun's DP (frame DPV / ×1.5) vs #276's price; (6) the CC p.78 worked
example (585 DP → 2,925¥) as a fixture — the current test builds its own 585 DP gun. Check: Sawed-Off weight "+1" and Shock/Hip
Pads' weights as printed (p.83).

**Done (2026-12-17, branch worker; live checks are TESTING §199):** (1) the web weapon designer's **🛠 Design from a frame** —
`GearDesign.normaliseFrame` / `assembleFrame`, `Gunsmithing.buildItem` (options built into the figures, mods installed as `integral`,
DPV × 5), the link/import path unchanged. (2) The gun's sheet and the actor chip show FCU used / left; a stock gun's base is the new
`system.fcu` field, else its category's frame (`FRAME_OF_CATEGORY`); each install warns (`Gunsmithing.installWarnings`).
(3) An unlisted mod prices DP × 8 on install and offers the install test (two skills = two tests). (4) `ModRemoval.PERMANENT` reads
`MODIFICATIONS.gasVent`. (5) The internal smartgun: a stock gun keeps #276's gun-price rule (SR3 p.281, ruled Q10); CC's frame-DPV
figure is the design price (the install path never overrides it). (6) The CC p.78 Thunderer is a fixture (475 DP, then 585 DP,
2,925¥, RC 3). Checked against the page images: Sawed-Off weight **+1 is as printed** (CC p.83); shock 2.5 kg / hip 2 kg.
⚠ **Rules finding:** the code warned when FCU used *equalled* the base, but the book's own Thunderer "used up all 2.5" — now only
*over* the base warns. The Thunderer's last FCU step (improved ammo capacity) is not reproducible from the printed per-round rule
(the book's arithmetic); the fixture pins DP, price, RC, power, weight and the 475-DP stage's FCU.

## 363. The Sling Shot is thrown away when fired (provisional number) — **found in TODO 342** ✅ `2a27e960`

**Group:** 🔴 Confirmed bugs, still open · **Systems:** ranged, gear

The packs give Sling Shot the shuriken's category `SH`, which is in `SR3E.thrownCategories`, so `_isConsumable` treats the
sling itself as the thing thrown: with ammunition tracked its quantity falls, and an empty one cannot be fired.

Fixed in code (`ThrownWeapons.isConsumed`): a sling is never used up. The pack category stays `SH` — CC p.13 gives the
slingshot the shuriken's range — so no pack change and no migration.

## 364. A grenade blast does not reduce its damage against vehicles (provisional number) — **found in TODO 233** ✅ `2a27e960`

**Group:** 🔴 Confirmed bugs, still open · **Systems:** ranged, vehicles, damage

**SR3 p.149:** *"Grenades and other explosives face the same Damage Level reduction"* — half Power, a Level down — as
weapons fired at a vehicle. The blast resolution applies it to rockets and missiles only (`Rocket.targetCode`); a
grenade or mini-grenade still hits a vehicle with its full code.

Every blast now takes `Rocket.targetCode`, and a code left at Light is named on the card as no effect. p.149 names only
the Damage Level for grenades; the Power halving rests on p.150, which treats high explosives as normal weapons.

## 365. ✅ Rockets and missiles: what TODO 233 did not cover (provisional number) — closed by e2d3df3e (TESTING §182)

**Group:** 📕 Rules not implemented · **Systems:** ranged, gear

- The Cannon Companion and SOTA2064 launchers that name their own projectile (Arbelast II, Ballista, M79B1 LAW,
  Briefcase Rocket, CC pp.28, SOTA pp.34-35) have no such items; they can load the core six or take a typed code.
  Disposable ones print a capacity of "1" with no loading mechanism.
- Vehicle-mounted missiles keep the vehicle weapon flow.
- Maintainer: should speed loaders and belts be tied to one weapon like clips (SR3 p.281 says "clips")? And what
  counts as an AV projectile's "miss" (p.280) — today the card flags only a roll with no successes.

<a id="362"></a>

**Built (2026-12-16):** eight CC p.28 rounds in `sr3e-cc-ammunition`; specialized launchers take only their own round; 2D6 + 2 scatter; the
Vogeljager's ground profile (+4, 8D); Ballista Mk III designator note; launch exhaust line; disposable launchers marked spent (asked, never
refused); Briefcase Rocket half ranges; Great Dragon and Vogeljager recategorised to MisLn. Vehicle-mounted missiles keep the vehicle weapon
flow. Choices made for the maintainer to confirm: speed loaders and belts are NOT tied to one weapon (SR3 p.281 names clips only); an AV round
"misses" on a roll with no successes (p.280); a mixed Ballista magazine is not modelled; the Briefcase's minimum range stays 20 m.

## 367. ✅ Weapon damage beyond the gas vent — remainder of [#278](#278) (provisional number) — **filed 2026-12-08** — done a5f3954f

**Group:** 📕 Rules not implemented · **Systems:** gear, ranged

Only a failed gas-vent removal damages a gun today (`needsRepair`, part `barrel`). Nothing else does: dropping it, a called shot at the
weapon, an explosion. **The maintainer's call** whether and how — then the book's rules for each (SR3 called shots p.114-115; CC).

**Closed 2026-12-17** (a5f3954f). ⚠ The books print **no rule** for damaging a weapon (SR3 p.114-115, p.119, p.124-125 and the Cannon Companion
searched). Built the most book-faithful reading, for the maintainer to rule on: a weapon is a small barrier (Barrier Rating 6, Heavy
Material, p.124); a called shot, a melee blow or a blast reads at twice it (p.119, p.125) through the Barrier Effect Table; out of
action at half the rating (the regular-door rule, p.125, by analogy); a drop does nothing (CC p.86, disarming). 🔫 Weapon Damage tool and
GM-only offers on a called shot naming a weapon and on a blast; nothing applied. `WeaponDamage`, TESTING §187, mutants `weapon-damage-*`.

**The maintainer's rulings (2026-12-17):** a weapon's starting Barrier Rating is 6 (Heavy Material), or **4 (Average Material) for non-metal weapons** (bows, crossbows, slings, clubs, whips, staves), by category or name, editable per weapon (`WeaponDamage.defaultFor`). Out of action at **half the rating or less**. Kept: 50% of the weapon's cost to repair, a drop does nothing (CC p.86), the called-shot offer whenever the component names a weapon, and the blast card listing everyone caught.

## 368. Gyros not modelled, and #18's last live steps ✅ `75d81c71` — remainder of [#18](#18) (provisional number) — **filed 2026-12-08**

**Group:** 📕 Rules not implemented · **Systems:** ranged, gear

**Closed 2026-12-17** (75d81c71): `Gyro` (`scripts/data/gyro.mjs`) — an installed Cyberarm Gyromount (M&M p.36, rating 3, up to an LMG) beside the worn harness, the higher counting; the **Vehicle Gyro-Stabilization** mod (R3 p.142: +1 Handling per point over Body, Body x 2, not with a recoil adjuster) in the packs, shop and designer. Tests `tests/gyro-sources.test.mjs`. #18's live leftovers (`packs:install` + restart, the shotgun-shot smartlink row) are TESTING §197. Rules: `.claude/rules/initiative-and-vehicles.md`, `ranged-combat.md`.

- M&M's **Cyberarm Gyromount** (cyberware, its own rules) and **vehicle gyro gear** — not modelled.
- Live: `packs:install` + full restart after merge (Foundry closed), and the shotgun-shot smartlink row (TESTING §40, TODO 57's boxes).

## 369. ✅ Foci, ritual sorcery and conjuring extras — remainder of [#176](#176) (provisional number) — 2d7b5786, 6bc452b1, 42932264

**Group:** 📕 Rules not implemented · **Systems:** magic

**Built on branch `claude/serene-swirles-4280fa`, three commits.** (1) **Foci as items** — gear with a kind, Force, what it serves, active and spent dice; bonded + active foci offer their dice at the Sorcery cast, the Drain roll and the summon, a power focus counts as Magic for Drain Stun/Physical and the spirit ceiling, a sustaining focus is checked on the focus tick; Magic-tab Foci block (SR3 pp.189-191, p.305). `scripts/data/foci.mjs`, `scripts/SR3EFoci.js`, TESTING §156. (2) **Ritual sorcery** — the team, Ritual Pool, material link, Linking/Sending/Sorcery Tests, withdrawing, per-member Drain (MitS pp.34-38, p.169). `scripts/data/ritual-sorcery.mjs`, `scripts/SR3ERitual.js`, TESTING §157. (3) **Conjuring extras** — the five elemental services, library, circle, lodge and materials (SR3 pp.166-167, 184-188; MitS p.169). `scripts/data/conjuring-extras.mjs`, `scripts/SR3EConjuring.js`, TESTING §158. Leftovers: [#419](#419)–[#422](#422).

## 370. Spellcasting gaps — remainder of [#176](#176) (provisional number) — ✅ closed on branch `claude/wonderful-mendeleev-cb1308`

Several spells in one action (+2 Drain each); Spell Defense subjects and range (today declared per turn in
`SR3ECombat.js`, unrestricted); detection spells rolled by the GM. Features, on a branch.

**Built (2026-12-12):** several spells in one action (SR3 p.181) as a planner (🔮 Cast several); Spell Defense
subjects, range and plane (p.183), warned rather than refused, successes off the protected targets only (maintainer's
rulings); the Drain button on the counterspelled path now carries sustaining, Drain Spell Pool and the new modifier.
**Detection spells rolled by the GM (p.182) are left to [#230](#230)**, which builds them.
Left over: [#385](#385) (live pass), [#386](#386).

## 371. ✅ Astral projection and nature-spirit domains — remainder of [#176](#176) (provisional number) — 36837cd3

Astral projection as an Exclusive Complex Action, 1 Essence per hour, astral movement; nature-spirit domain
(today only a label in `nature-spirits.mjs`) and the sunrise/sunset return. Features, on a branch.

## 372. Matrix: Hacking Pool cap and restrictions, Tar Pit IC — remainder of [#176](#176) (provisional number) ✅ — **DONE 2026-12-12**

Built for Orthodox SR3: the pool cap and tortoise bar (SR3 p.44, `data/hacking-pool.mjs`); Tar Baby and Tar Pit as an Opposed
Test against a utility, with the Tar Pit Test (p.228-230, `data/orthodox-tar-ic.mjs`, `SR3ETarIC.js`). Tar Baby had only been a
name in the Orthodox type list, so both were built. Maintainer's rulings, 2026-12-12: a cybercombat attack caps at the utility
rating; Tortoise has no pool; the Tar Pit Test rolls the IC's Rating; the card offers to mark the program. Not walked live
(LIVE-CHECKS.md). Left: [#388](#388).

## 373. Combat: movement, perception, grenades, laser range, rigger Control Pool — remainder of [#176](#176) (provisional number) ✅ 19ef0537

Movement rates; the Change Position test; Shift Perception; laser-sight range and weather (only the −1 is built);
grenade timing (next Combat Phase); minigrenade arming (`mini-grenade.mjs` has loading and blast); the optional
grenade damage rule; a rigger's Control Pool dodge against Handling and Control Pool dice on a vehicle's Damage
Resistance Test (p.149, from #168). Check each page against the PDF first. Features, on a branch.

## 374. Street: fines, permits, SINs, fencing, scanners, ware grades — remainder of [#176](#176) (provisional number) ✅

The Local Fines table; permits (5% / 10% cost, the test; `legality.mjs` only warns); SINs and credsticks; fake IDs;
fencing; weapon (MAD) and cyberware scanners against Concealability; belt and extra-round ammunition price
adjustments (belt Availability is built); matching cyberware grades beyond the mismatch warning; removal Stress;
betaware unavailable to starting characters. A small feature set — features, on a branch.

**Done 2026-12-12.** Scope ruled by the maintainer: officer check and fines, SIN field and forged-ID test, permits that mark the
character (−2 Availability), the full fencing flow, scanners in 👁 Concealment, 🔧 removal with Stress and salvage, a beta/delta note,
and grade matching per M&M p.45 (replacing the 2026-10-27 limb warning). Belt and extra-round ammunition needed nothing: the
book adjusts only Concealability and Availability, both already built. Not yet tried in Foundry (TESTING §138). Credstick
limits: [#391](#391).

## 375. ✅ Two-weapon rules beyond the core book: Cannon Companion pp.94-97 — remainder of [#49](#49) — **filed 2026-12-09** (04a7252b; live pass in [#398](#398))

TODO 49 built the core rules (SR3 p.106, p.107, p.112, p.121). Left, all from CC and the maintainer's call on each:
- **Ambidexterity Edge** (CC pp.96-97, 2-8 points): every 2 points cut the second-firearm penalty by 1; at 6-8 no Off-Hand skill.
- **Two-Weapon Melee** (CC p.96): primary and off-hand weapon, an Off-Hand (Weapon) skill, dice = primary skill + half the off-hand skill,
  and how it sits with p.121's ½ Strength bonus (the text does not say). Needs the Two-Weapon Melee Table read from the page image.
- **Rangefinders and imaging scopes are negated too** when two guns fire (CC p.94, beside smartlinks, goggles and laser sights) — the
  second-firearm guess in `guessGearModifiers` withdraws only the first three. The CC "same action type" warning exists only
  as a rule (`Hands.sameActionType`); nothing calls it yet because full auto cannot be paired.
- **Pairing full auto** — each gun would be Complex; the book says nothing on the cost of two FA bursts. Not built: Fire both is SS/SA/BF.
- **Quick Draw Holster** (CC p.33) — ignores the improper-holster +2; the gear table also shows a "-2" to read off the page image.

> **Built 2026-12-14** (04a7252b), `scripts/data/two-weapon.mjs`, gated on the `cc` book. The maintainer's rulings:
> Ambidexterity's reductions alternate between the guns; two full-auto guns are one Complex Action; two-weapon melee
> dice or the SR3 p.121 matched-blade Power, never both; without an Off-Hand skill half Quickness replaces the off-hand
> half only; the attacker alone gets the dice; two guns lose all image magnification. The Quick Draw Holster needed
> nothing (CC p.33: it is a proper holster, which the dialog already asks; there is no "-2"). CC p.94's general
> off-hand penalty (+1 to +4, the GM's call) stays with the situational box.

## 376. TODO 49's live pass — Foundry was not running when it was built (provisional number) — **filed 2026-12-09** ✅ 58f669c2

**Group:** 🧪 Live checks · **Systems:** ranged, melee, e2e

Unit tests, source checks and mutants are green; no live client was available. Walk TESTING §40's new steps (two guns, recoil both ways,
Quick Draw two, matched blades, Equip = in hand) and run `tests/e2e/action-ledger.spec.mjs` and `accessories.spec.mjs`. Needs the
0.10.0 migration to have run (a world already on it: re-run through the GM's Migrate button). Add a Playwright step for Fire both.

## 377. ✅ What each skill does — ab2c3202

All 438 skills in `packs-src/sr3e-skills` shipped with an empty `system.description`. Filled in our own words with the
page cited (never rulebook text), copied to skills worlds already hold (migration), and added to the guides site
(`guides/rules/skills.md`). Number is provisional until merged.

---

## 378. ✅ (commit f3a7345d) Magical groups and strictures — **split from 228, 2026-12-11**

**MitS pp.61-65:** joining (3 Karma and the first month's dues), founding (two or more Awakened, 3 Karma each; a
monthly roll to establish a link, TN 12 with modifiers, extra dice 3 Karma each), leaving (a Magic loss check after an
oath), strictures (attendance, belief, deed, exclusive membership, exclusive ritual, fraternity, geas, obedience,
sacrifice −1 to every Karma award, secrecy; group strictures), and breaking one (Magic against twice the grade sought,
one success per stricture, at the next initiation). TODO 228 prices a group initiation (×2) but never asks which group.

Built on branch `claude/jovial-carson-546959` (maintainer's design, 2026-12-12): a world list of groups edited in a GM
window (`SR3EMagicGroups.js`, rules `data/magic-group.mjs`), joining and link tests, leaving with the Magic loss check,
strictures and the breach test in the initiation dialog, Sacrifice pre-ticked on awards. Left as #389: finding a group,
resources and dues, patrons. ⚠ No live client was available: LIVE-CHECKS.md §134 is unwalked (needs a full Foundry restart).

## 379. ✅ (commit 58d1f419) What each metamagic technique does — **split from 228, 2026-12-11**

TODO 228 records which techniques are known. **MitS pp.70-79:** anchoring (stored spells, anchoring foci), Centering
(the creative skill and Centering skill; success, Drain and penalty uses, pp.72-74; adept centering areas), cleansing,
divining, invoking, masking (against wards: `initiateGrade` is already read), possessing, quickening (Karma to make a
spell permanent), reflecting, shielding (a focus at 4 × Force). Start with Centering, the most used.

**Built 2026-12-12** (maintainer's picks by grill): Centering (spell, Drain, conjuring, adept skill areas), Shielding and
Reflecting beside Spell Defense, Quickening, Invoking, Masking, Cleansing, Divining, and a stated note for every technique.
Rulings: shielding's +TN is capped per initiate and stacks; quickening Karma is at most twice the Force. Anchoring and
Possessing are notes only ([#392](#392), [#393](#393)); the rest is [#394](#394). Not walked live.

## 380. ✅ Adept geasa on powers, and the Karma Power Point — **split from 228, 2026-12-11** — **DONE 2026-12-12** (commit d08eb541)

**MitS p.33:** an adept's geased power costs 75% (rounded up to the nearest 0.25, minimum 0.25), one geas per power,
breaking it shuts off only the powers it covers. Also from 228's play note (2026-10-23): an adept buys a Power Point
with Karma without initiating. The book check found the Karma purchase is SR3 p.168 and MitS p.24 says a *magician
adept* may not buy them (and chooses a Power Point or a technique at initiation) — so the Spend calculator should
refuse nothing but name that rule for magician adepts. The maintainer to rule.

**Built:** `scripts/data/adept-geasa.mjs` (`tests/adept-geasa.test.mjs`); ⛓ on each power, the geas block on the Magic
tab, the adept's own lost-point dialog, and the magician adept's choice. Rulings (2026-12-12): a broken geas switches
its powers off; lost-point and ordeal geasa sit on powers; a magician adept's Karma Power Point is offered with a
warning; every distinct geas counts toward Willpower; a magician adept's Magic still rises when a technique is taken.
Checked against MitS pp.24, 33 and SR3 p.168 (PDF = printed + 2). Not checked in a live Foundry (TESTING §141).
Left out: 396, 397.

## 381. ✅ Roll the ordeals and the learning tests — **split from 228, 2026-12-11** — **DONE 2026-12-13** (commit 0971dd8c)

TODO 228 leaves the tests to the table. **MitS pp.60-61, 69-70:** the meditation ordeal's three tests (Charisma vs
Strength, Intelligence vs Quickness, Willpower vs Body; grade × 4 days ÷ successes; +2 on a Squatter/Street lifestyle),
the astral quest's failure preparation time (Willpower vs the grade, 10 days ÷ successes), the astral signature Magic
Test (Karma dice only), and the teacher's Magic Test (TN 8 − teacher grade; 14 days ÷ successes; fee grade × 1,000¥ a
day). `Initiation.teachTN`, `teachDays`, `teachFee`, `signatureTN` already hold the numbers.

## 382. ✅ Learning spells — the leftovers from 229 (provisional) — **DONE 2026-12-13** (`0fb10ad4`)

229 shipped the rules modules (`spell-learning.mjs`, `permanent-spell.mjs`), the Learn dialog's teacher/formula,
price, Instruction dice and Sorcery-successes fields, the Spell Points tally and the permanent-spell note. Still open:
- The Sorcery Test is rolled by the 🎲 button, then the player re-opens Learn and types the successes — no
  automatic hand-off; the Magic Background complementary dice are not added by the system.
- The tally counts spells only; foci bonded (1 per Karma) and starting spirits (Force + 2 per service) have
  `SpellPoints.focusCost`/`spiritCost` but no sheet field to feed them.
- Nuyen for teacher, formula and bought Spell Points (25,000¥) is shown, never deducted; lodge / library rating is
  not checked.
- The permanent-spell note is on the cast card only; no allocate-successes control and no running tracker.

Built: the Sorcery Test ends in a card with a Learn button, Magic Background rolled as a complementary skill (p.97);
bonded foci and typed starting spirits in the tally; lodge / library and nuyen shown; **⏳ Set aside successes** on a
Permanent cast; part turns round up (maintainer rulings, 2026-12-13). Checklist: LIVE-CHECKS.md §145. Remainder: #401.

## 383. ✅ Extended Sense detection spells (provisional number) — split from [#230](#230) — **DONE 2026-12-13**

**Built** (`detection-spells.mjs`; the maintainer: two ticks on the spell, offered on any Detection spell per p.140).

**MitS p.140, p.56:** a detection spell can be learned as an **Extended Sense** version — Drain Level +1, range
Force × Magic × 10 m — and Drain Level +1 again lets the subject be in line of sight instead of touched. Not modelled.

## 384. ✅ Non-damaging spells offer "Assign Damage" after Resist Spell (provisional number) — found building [#230](#230) — **DONE 2026-12-13**

**Built** (`spell-result.mjs`; the maintainer: net successes, the spell's own text, Thresholds checked).

Every resisted spell that is not Elemental stages `damageBase` from the net successes, so a Control or Illusion
spell ends in a wound button. Detection spells are fixed (they read the Results table); the others are not.

## 385. TODO 370's live pass — Foundry was not used when it was built (provisional number) — **filed 2026-12-12** ✅ a14667c6

**Group:** 🧪 Live checks · **Systems:** magic

Unit tests, source checks and mutants are green. Walk TESTING §134 (needs a full Foundry restart: `spellDefenseSubjects`).
After 230 merges, check a detection spell inside 🔮 Cast several still pays the +2 Drain.

## 386. Spell Defense: vehicles and astral barriers — remainder of [#370](#370) (provisional number) ✅ **8f22ea1e**

SR3 p.150: Spell Defense dice can protect a vehicle and serve as its Damage Resistance roll. p.176: the creator of an
astral barrier or focus may defend it from anywhere (the range warning still shows today). MitS p.83: defense does not
work through a barrier. None are modelled. Features, on a branch.

**Built** (the maintainer's calls, 2026-12-14): warn when the line from mage to subject crosses a ward; a ward's creator gets no
warning at all on it (p.176 over MitS p.83); a Combat spell on a vehicle offers the staged damage here. TESTING §148.

## 387. ✅ Calendar drives astral projection and sunrise/sunset — remainder of [#371](#371) (provisional number) — eb7e5a09

**Group:** 🪄 Spells & drugs · **Systems:** magic

The world date (TODO 318) merged beside TODO 371, which counts hours projected with a button and sends nature
spirits away with a GM tool. Advancing the calendar could offer both: add the hours to anyone projecting, and offer
the 🌅 list when 06:00 or 18:00 is passed (or a GM-set sunrise). Offer, never apply.

**Built** (eb7e5a09): `data/day-night.mjs`, world settings `sunriseHour` / `sunsetHour`; TESTING §175.

## 388. ✅ Orthodox cybercombat is not the book's: no Damage Resistance Test — **found in 372** (provisional number), fixed in `ee5b73d0`

SR3 p.224-228: the attacker tests the offensive utility; the icon hit makes a **Damage Resistance Test** with its Bod (IC: the
host's Security Value), armor off the Power. There is no opposed defence roll. The Orthodox IC-attack card instead has the decker
roll a *Cybercombat* skill to evade, then goes straight to boxes with no resistance test. A bug against RAW; check the pages and
take it to the maintainer (the Defragged card is MDF's rules and stays).

## 389. ✅ Magical groups: finding one, resources and dues, patrons — remainder of 378 (provisional number) — eb7e5a09

**Group:** 📕 Rules not implemented · **Systems:** magic, karma

TODO 378 built joining, founding, leaving, strictures and the stricture test. Left, **MitS pp.64-66:** finding a group
(60 days, Etiquette (Magical), TN 12 − Magic, −1 per Awakened/talismonger/fixer contact, days ÷ successes, p.65);
group resource levels (Street to Luxury: library/lodge ratings, ritual-material discounts) and monthly dues = lifestyle
cost ÷ members, billed monthly (the group record only has a typed dues figure and a free-text resources note); patrons;
and the random group tables (size, restrictions, strictures by group type, resources, pp.66).

**Built** (eb7e5a09): `data/magic-group-resources.mjs`; TESTING §174. The pre-generated groups of MitS p.67 ff. were not in the item and are not built.

## 390. Movement modifiers outside the ranged window — remainder of #373 (provisional number) ✅ 79a2531b — **filed 2026-12-12**

**Group:** 📕 Rules not implemented · **Systems:** ranged, melee, initiative

TODO 373 shows the movement rates and ticks the attack window's rows from the declaration. Left: p.108's +1 walking /
+4 running (+2 / +6 on rough or difficult ground) on other tests and in the melee window; interception; applying the
Athletics (Running) Quickness bonus (p.108, named in the sheet tooltip only).

**Done 2026-12-17.** p.108's +1 / +4 (+2 / +6 rough or difficult ground) now lands on the melee window (a row per fighter, preselected from the
declaration), a spell the GM window did not adjudicate, and the sheet's skill and attribute rolls. 🏃 Sprint (Athletics (Running)) and
🛑 Intercept (a free TN 4 melee attack, Full Defense offered) are on the Movement box. Dodge Tests are left alone (open ruling). TESTING §184.

**Rulings (the maintainer, 2026-12-17):** ranged dodge takes no movement modifier of its own (the attacker's moving-target +2 covers it); the Sprint boost is stated on its card, not stored.

## 391. Credstick grades limit what a stick can pay — remainder of #374 (provisional number) ✅ 79a2531b

**Group:** 📕 Rules not implemented · **Systems:** gear

SR3 p.239, the Credstick Table: standard 5,000¥, silver 20,000¥, gold 200,000¥, platinum 1,000,000¥, ebony unlimited. The system keeps
one nuyen figure and no notion of which stick pays. Wanted, if the maintainer wants it: a warning when a payment exceeds the best
stick carried. Deferred at TODO 374's scoping, 2026-12-12.

**Done 2026-12-17.** `scripts/data/credsticks.mjs`; the 💴 Pay dialog and the paid card warn when a payment is above the best registered stick
carried (a Certified Credstick or no stick carried: silent). Never refused. TESTING §185.

**Rulings (the maintainer, 2026-12-17):** the warning stays in the purchase flow, silent with no credstick carried or a certified one.

## 392. ✅ Anchoring and anchor foci — split from 379 (provisional number) — **filed 2026-12-12** — closed by 7125936c

**Group:** 📕 Rules not implemented · **Systems:** magic

**MitS pp.70-72, p.45:** store a spell (with an optional detection-spell trigger) in an anchor focus: Linking test (Sorcery + Spell
Pool, TN = Force, +2 on a retry), Linking Drain, stored dice rolled when triggered, the owner resisting that Drain then; anchors are
dual-natured and attackable. ⚠ The First Bonding table (p.45) and pp.71-72 disagree on the Karma (2×/5× F against 1×/3× F).
Only a stated note exists now.

## 393. ✅ Possessing — split from 379 (provisional number) — **filed 2026-12-12** — closed by 7125936c

**Group:** 📕 Rules not implemented · **Systems:** magic

**MitS pp.76-77:** while projecting, beat an astrally active target dealing only Stun and take the body for up to grade hours, with the
host's Physical attributes. Only a stated note exists now.

## 394. ✅ Metamagic extras — remainder of 379 (provisional number) — **filed 2026-12-12** — closed by 7125936c

**Group:** 📕 Rules not implemented · **Systems:** magic

Built by 379 without these (MitS): adept Centering against Attribute Boost Drain and the Open Test half-dice (p.74); centering and
shielding foci as items (p.45); great form spirit bonuses and watcher/ally exclusions (pp.106-107); tattoo quickening (p.78) and
the barrier test on a quickened spell (p.83); Sacrificing (pp.133-134) as a technique; masking wards (p.89) and masking shown on
assensing results; applying the casting's Centering successes to quickening's second Drain test (p.78); the 379 live pass (TESTING §138 — Foundry was not used when it was built).

## 395. Casting at an unlinked token reads the wrong target TN — found building 379 (provisional number) — **filed 2026-12-12** ✅ fc382358

`SR3EItem.rollSpell` keys `targetTNs` (and 379's shielding TN) by `t.id`, but `_postWaveCard` looks them up by `actorRef`
(`sc.targetActorIds`). For an unlinked token the two differ, so its hits are the raw roll, not counted against its own TN (p.182),
and two copies of one NPC share a key.

## 396. ✅ Giving up a geas for good (provisional number) — remainder of [#380](#380) — **DONE 2026-12-15** (commit 34460d9c)

**Group:** 📕 Rules not implemented · **Systems:** adepts, magic

**MitS p.33:** a character may choose to stop obeying their lost-Magic geasa (a magician all at once, an adept a geas
at a time, voluntary ones never). The Magic or powers are gone for good, and they can never take another geas or
initiate again. Today ✕ only deletes the record. Wanted: a button that records it and warns on a later initiation or
new geas.

**Built** (`geas-surrender.mjs`; TESTING §155): a confirmed **Give up…** on an adept's loss geas (one at a time; the powers
under it stay off for good) and **Give up all geasa for good…** for a magician (all at once); a voluntary geas never, and an
ordeal geas not either (MitS p.60). Records `geasClosed` + `geasaGivenUp`; initiation, a new geas and a lost-point geas warn.

## 397. ✅ The magician adept's Magical Power (provisional number) — remainder of [#380](#380) — **DONE 2026-12-15** (commit 34460d9c)

**Group:** 📕 Rules not implemented · **Systems:** adepts, magic

**MitS pp.22, 24:** Magical Power's level is the magician adept's effective Magic for Sorcery and Conjuring; Magic
losses come off it first (at 0, Magical Skills are lost for good); a geas on it, broken, bars every Magical Skill
(the sheet only notes this); a power focus adds Magic for Magical Skills only. None of the effective-Magic part is
modelled (MitS p.23 has no text layer — read it as a page image).

**Built** (`magical-power.mjs`; TESTING §155). Printed p.23 is a full-page illustration with no rules text — the rules are
on pp.22 and 24. `attr.magic.skillValue` feeds `SR3EActor.skillMagic` (Spell Pool, Drain Physical, conjuring Force, banishing,
spell defence); a lost point comes off Magical Power first and at 0 it is removed and `magicalPowerLost` set; a broken geas on
it bars the skills (said on the roll, never refused). The power focus is a typed number on the Magic tab — see #418.

## 398. TODO 375's live pass — the Cannon Companion two-weapon rules in a live client (provisional number) — **filed 2026-12-14** ✅ a14667c6

**Group:** 🧪 Live checks · **Systems:** ranged, melee

Unit tests, source checks and mutants are green; the branch was not live in Foundry. After the merge: a full restart and
`packs:install` (new actor field `ambidexterity`, four Off-Hand skills), then walk TESTING §143.

## 399. ✅ The thesis ordeal's formula test — remainder of 381 (provisional number) — **filed 2026-12-13** — **DONE 2026-12-15** (`390114c2`)

**Group:** 📕 Rules not implemented · **Systems:** magic

**MitS p.61:** a thesis is a spell formula of Rating 6, written with the character's highest Active Magical Skill in a
base 30 days (spell design, p.47 on). TODO 381 rolls the other initiation tests; this one needs the design test.

**Built** (`data/spell-design.mjs`, 🎲 Initiation tests → Thesis; TESTING §169): the Design Test of MitS p.48 at Force 6, base 30 days; Record writes `system.thesis`.

## 400. ✅ Learning a metamagic technique by astral quest — remainder of 381 (provisional number) — **filed 2026-12-13** — **DONE 2026-12-15** (`390114c2`)

**Group:** 📕 Rules not implemented · **Systems:** magic

**MitS p.70:** the Quest Rating equals the techniques already known (the book adds "minimum Target Number of 2"), the
quest takes that many days, and success teaches the technique (a failure counts like any learning test, p.69). The
quest itself (p.92) stays at the table; offer the rating and days and record the result. `Initiation.questRating`
returns at least 1, not 2 — check which the book means when this is built.

**Built** (TESTING §170): a teacher choice *An astral quest*; Quest Rating = techniques known (0 for a first), TN at least 2, that many days (one day shown at rating 0 — the book gives none).

## 401. ✅ Learning spells: what #382 left — the live pass and two bonuses (provisional number) — remainder of [#382](#382) — **DONE 2026-12-15** (`390114c2`)

**Group:** 📕 Rules not implemented · **Systems:** magic

LIVE-CHECKS.md §145 has not been walked (Foundry was not used; needs a full restart). SR3 p.180 also allows totem
modifiers (shaman) and an elemental's **Aid Study** (mage, +Force dice for one service, p.187) on the learning test,
and Karma Pool works on any test (p.246); the roll offers none of them — only the Instruction dice field.

**Built** (`spell-learning.mjs`, `data/totem-spell-dice.mjs`; TESTING §168): totem dice, Aid Study with its category check, Karma Pool. The §145 live walk stays a live-check line at the top of §168.

## 402. TODO 383/384's live pass — Foundry was not used when they were built (provisional number) — remainder of [#383](#383), [#384](#384) ✅ a14667c6

**Group:** 🧪 Live checks · **Systems:** magic

Unit tests, source checks and mutants only. Walk the LIVE-CHECKS.md step *Extended Sense and non-damaging spell results*
(needs a full Foundry restart: `extendedSense`, `senseLOS`).

## 403. ✅ Orthodox cybercombat: the icon rules 388 did not apply — remainder of #388 (provisional number) — 9dd7b1cf

**Group:** 📕 Rules not implemented · **Systems:** matrix

**SR3 pp.226-227.** Simsense overload: when white or gray IC damages the icon, the decker makes a Willpower Test (TN 2/3/5 by L/M/S)
or takes a box of Stun. A damaged icon's Condition Monitor modifiers apply to its own tests (the attack TN ignores
`orthodoxMatrixCM`). Damage to an IC icon is stated on the card but recorded nowhere: Orthodox IC has no Condition Monitor.

**Done 2026-12-17.** `cmPenalty`, simsense overload and the IC's monitor (`orthodoxMatrixCM` on the IC model, a GM-click assign button on the card, a track on the IC sheet). `data/orthodox-cybercombat.mjs`, `scripts/SR3EOrthoCyber.js`. TESTING §188. Orthodox attacks are now a Simple Action (p.226), not MDF's Complex.

**Rulings (the maintainer, 2026-12-17):** a failed simsense-overload test offers one Stun box, on a click.

## 404. ✅ Orthodox IC that does not fight like killer IC — found in 388 (provisional number) — 8a6ca332

**Group:** 📕 Rules not implemented · **Systems:** matrix

**SR3 pp.227-229.** ⚔ Roll Attack treats every Orthodox IC but tar as dealing IC damage. Crippler and ripper lower a persona
attribute by an opposed test instead; blaster and sparky add an MPCP test when they crash the icon (sparky also wounds the decker);
probe and scramble do not attack at all.

**Done 2026-12-17.** `data/orthodox-ic.mjs` and `scripts/SR3EOrthoIC.js`: probe, scramble, crippler/marker, ripper and trace each have their own flow; blaster, sparky and black IC attack as killer IC and add the MPCP test (and sparky's jolt) when they crash the icon; black IC keeps the connection when its icon goes down, and shoots the MPCP at double Rating when the decker dies. Lethal black IC acts as non-lethal against a cold ASIST (Matrix p.109). A trace records a traced decker (−1 TN for proactive IC, +1 per tally increase). TESTING §192.

## 405. ✅ Orthodox cybercombat: maneuvers and the other offensive utilities — found in 388 (provisional number) — 9dd7b1cf

**Group:** 📕 Rules not implemented · **Systems:** matrix

**SR3 pp.221-225.** Parry attack, position attack and evade detection have no flow (the GM edits the TN or Power). Black Hammer and
Killjoy (on the decker, as black IC) and Slow (on proactive IC) are not offered by the attack dialog.

**Done 2026-12-17.** `data/orthodox-maneuvers.mjs` and `SR3EOrthoCyber`: 🎭 Maneuver on the decker's and the proactive IC's sheet, stances recorded on a click and spent by the next attack; Black Hammer / Killjoy against a persona, Slow against proactive IC, from the attack dialog. TESTING §189. Slow's test numbers are a ruling (the book names none).

**Rulings (the maintainer, 2026-12-17):** Slow rolls both sides at the attack's Cybercombat TN; decker-vs-decker defaults to Intruding, Black Hammer/Killjoy take their level from the IC Damage Table, and an opposing Hacking Pool defaults to 0 — all editable in the dialog.

## 406. A spell against a vehicle: the cast TN and area spells are not p.150's (provisional number) — found building [#386](#386) — **filed 2026-12-14** ✅ `5c3d4e8f`

**Group:** 📕 Rules not implemented · **Systems:** magic, vehicles

**SR3 p.150:** the TN is **8 + Body + ½ Armor** (round down; elemental manipulations use the ranged base 4). The cast uses the Object
Resistance row alone (default 8). An area spell also affects a vehicle, its passengers and cargo; `_actorsInRadius` leaves vehicles out.
Mana spells do nothing to vehicles (today only the damage line warns).

## 407. An elemental spell against a vehicle is not reduced (provisional number) — found building [#386](#386) — **filed 2026-12-14** ✅ `5c3d4e8f`

**Group:** 📕 Rules not implemented · **Systems:** magic, vehicles

**SR3 p.150:** a normal weapon against the vehicle — Damage Level down one, Power halved and then less Armor, no effect at or under Armor.
The spell's dodge/soak path does none of it. ⚠ The same page says vehicles get no Damage Resistance Test against spells, and p.149 gives
one against weapons — which applies to an elemental is the maintainer's call.

**Ruling (the maintainer, 2026-12-14):** an elemental spell against a vehicle takes the **weapon path in full** —
Damage Level down one, Power halved, no effect at or under Armor, **and** the vehicle's Damage Resistance Test (p.149).

## 408. ✅ A mana spell on an astral barrier is resisted with its Force (`8a503477`) (provisional number) — found building [#386](#386) — **filed 2026-12-14**

**Group:** 📕 Rules not implemented · **Systems:** magic

**SR3 p.176:** the object resists with its Force; Deadly destroys it, L/M/S take 1 Force, recovered after an undamaged Combat Turn. A
ward targeted by a spell today gets the ordinary Resist card on an attribute it does not have. A focus cannot be targeted at all, so
its bonder cannot defend it either; circles and lodges are not modelled as barriers (MitS p.83 warnings read wards only).

## 409. TODO 386's live pass — Foundry was not used when it was built (provisional number) — **filed 2026-12-14** ✅ a14667c6

**Group:** 🧪 Live checks · **Systems:** magic, vehicles

Unit tests, source checks and mutants are green. Walk TESTING §148.

## 410. ✅ Correct Ploder's Karma Pool on prod (provisional number) — **left from [#217](#217)** (7747b293)

**Group:** 🧪 Live checks · **Systems:** karma

**Closed 2026-12-28, nothing to do:** the old world's characters all died, so there is no Karma to correct (the maintainer). The bug itself was fixed in 7747b293.

The maintainer's, on the prod world: read Ploder's 📒 Ledger for where the Pool points came from (an old import is the
likely source; a Total Karma left at 0 then re-grants points on the next award), set Total Karma to what was really
awarded, then use **Set Pool to N…** on Bio → Resources and check Good Karma by hand. TESTING §150.

## 411. The Sling Shot rolls Throwing Weapons; the book lists it with the projectile weapons (provisional number) — **found in TODO 363** ✅ `4695bdfa`

**Group:** 📕 Rules not implemented · **Systems:** ranged, gear

CC p.13 prints the Slingshot (and the Sling Launcher) in the **Projectile Weapons** table, and SR3 gives that skill to
muscle-powered projectile weapons. The pack's `SH` code and `skill` field make it Throwing Weapons. The slingshot uses
the shuriken's range, so moving it to `SL` would change its range bands. The maintainer's to confirm; a pack change needs a
world migration.

**Ruling (the maintainer, 2026-12-14):** it rolls **Projectile Weapons** and keeps the shuriken's range bands
(CC p.13). Fix the pack and the skill, and migrate copies in worlds.

## 412. A fallen wall takes its Barrier Rating off a vehicle's already-halved blast Power (provisional number) — **found in TODO 364** ✅ `4695bdfa`

**Group:** 📕 Rules not implemented · **Systems:** ranged, vehicles

The 🧱 "the wall fell" button works from each target's code after the vehicle reduction, so a vehicle resists
Power ÷ 2 − rating. Reducing for the wall first and then for the vehicle gives (Power − rating) ÷ 2. The book (SR3 p.119,
p.149) does not say which comes first. Rockets did this before grenades did. The maintainer's ruling.

**Ruling (the maintainer, 2026-12-14):** the **wall first**, then the vehicle: (Power − Barrier Rating) ÷ 2, for
grenades and rockets alike.

## 413. ✅ The Sling Launcher's range is not the aerodynamic grenade's, and it does not scatter (provisional number) — **found in TODO 411** — done a5f3954f

**Group:** 📕 Rules not implemented · **Systems:** ranged, gear

CC p.13: the launcher's range is an aerodynamic grenade's (SR3 p.119) and its payload scatters the same way; two
characters may anchor it, adding 1 to the target number and to the scatter dice, with the lowest Strength of the three
setting range. The system gives it the `SL` bands (STR × 1/2/3/5, not from the book), rolls it as a single-target
weapon and has no anchor option. It already rolls Projectile Weapons.

**Closed 2026-12-17** (a5f3954f): the launcher takes the area path with the aerodynamic row at the lowest Strength of those holding it, scatters
2D6, and asks the payload (a carried grenade, or any object) and the two anchors (+1 TN, +1 scatter die) first. `SlingLauncher`,
TESTING §186, mutants `sling-*`. The Sling Shot keeps the shuriken bands.

## 414. The weakest Sling Shot is filed as Strength Minimum 2; it is the Strength 1 one (provisional number) — **found in TODO 411** ✅ `7cec64e3`

**Group:** 🔴 Confirmed bugs, still open · **Systems:** gear

`sr3e-projectile-0031` has `strMin: 2` with 3L Stun and 5¥, which are the Strength Minimum 1 figures: CC p.13 prints
damage as (STR Min + 2)L Stun and cost as 5¥ × STR Min, and `0032` is the real Strength 2 sling (4L, 10¥). `rawdata`
calls it "for 1 STR" but carries "1+" for every sling. The sling's range uses the thrower's Strength, so only the
listed minimum is wrong. A pack fix needs a world migration too.

## 415. Live pass for spells on vehicles — Foundry was not used when they were built (provisional number) — **from TODO 238, 406, 407** ✅ a14667c6

**Group:** 🧪 Live checks · **Systems:** magic, vehicles

Unit tests, source checks and mutants only. Walk TESTING §154.

## 416. ✅ Fling and Clout against a vehicle are reduced (`8a503477`) (provisional number) — **found in TODO 407**

**Group:** 📕 Rules not implemented · **Systems:** magic, vehicles

Both are ranged attacks (SR3 p.197) and go down the dodge and soak path with their full code against a vehicle; p.149 halves a
weapon's Power and drops its Level there, and Clout does Stun, which a vehicle has no track for. Neither page says how p.150 applies
to them. The maintainer's ruling.

**Ruling (the maintainer, 2026-12-15):** both take the **elemental path** against a vehicle — Power halved, Damage Level
down one, the vehicle's resistance test; Clout's Stun lands on the vehicle's one damage track as Physical.

## 417. ✅ Spells against characters inside a vehicle (provisional number) — **found in TODO 406** `c41584d5`

**Group:** 📕 Rules not implemented · **Systems:** magic, vehicles

SR3 p.150: passengers need the caster's line of sight (blown windows may give +4 Partial Cover), and a mana spell does not reach a
rigger jacked in unless the caster can see them. None of it is asked or warned on a single-target cast. An area spell now reaches
those aboard, but what cover the vehicle gives them (p.149 takes Body or Armor off an attack's Power) is left to the GM.

**Built (TESTING §165):** `VehicleSpell.vehicleOf/sightOutcome/coverNote`; the cast asks about sight (+4 Partial Cover, warned never refused, a mana spell vs an unseen jacked-in rigger), and an area spell states p.149's cover on the card and in the GM's TN window, never applied.

## 418. ✅ 2466f1d2 Bonded power foci feed a magician adept's Magical Skill Magic — remainder of [#397](#397) — **filed 2026-12-15**

**Group:** 📕 Rules not implemented · **Systems:** adepts, magic

**MitS p.24:** a bonded power focus's Magic Attribute Points add to a magician adept's effective Magic for Magical Skills only.
#397 reads a typed number (`system.powerFocusMagic`, Magic tab) because foci are plain gear with no bonded flag. When TODO 369
tracks bonded foci, derive it from the bonded Power Focus items' Force instead, and drop the typed box.

## 419. ✅ Foci: Spell Defense and Dispelling dice, banishing and controlling, the MitS foci — remainder of [#369](#369) (provisional number) — fff88361

**Group:** 📕 Rules not implemented · **Systems:** magic

`Foci.eligible` already knows that category foci and power foci add dice to **Spell Defense** and (category only) **Dispelling**, and that a spirit focus serves **controlling and banishing** (SR3 p.184, p.190) — but only the Sorcery cast, the Drain roll and the summon ask for them. Offer them in the Spell Defense declaration, `rollDispel`, `rollBanish` and the control contest. Also not built: the **new foci of MitS pp.45-47** (centering, shielding, spell defense, anchoring — anchoring is TODO 392), **stacked foci** and the **focus addiction** rule (a Magic check when foci exceed twice Magic, MitS p.46), and weapon foci's dice in astral combat. Features, on a branch.

## 420. ✅ Ritual sorcery: what the first flow leaves to the table — remainder of [#369](#369) (provisional number) — 0404f247, c325e666

**Group:** 📕 Rules not implemented · **Systems:** magic

**Built (2026-12-15):** the Sorcery Test runs into the ordinary Resist Spell cards (with allies' Spell Defense first, a reflection on the whole team); one elemental's Aid Sorcery joins the pool; typed totem/patron/Path modifiers; Centering (leader for successes, members for Drain); quickening and holding; the dual-natured team and projecting spotter; noticing a sending; a lodge's totem. `scripts/data/ritual-sorcery.mjs`, TESTING §166. Tracking a sending to its source is stated by the Astral Tracking rules, not rolled.

The Sorcery Test's own **Spell Resistance and Spell Effect** are stated on the card, not run (MitS p.38): route the net successes into the ordinary Resist Spell cards. Also: an **elemental's Aid Sorcery in the Ritual Pool** (one elemental for the whole ritual, p.36), **totem / patron / Path modifiers** on the leader's tests, **Centering** by individual members and **shielding/reflecting** of the target (pp.36-37), **quickening** the ritual spell, **sustaining** with leftover dice as a recorded hold, the spotter **projecting** (astral combat, killed or driven off aborts), the **noticing** and **tracking** of a sending, and **requirement checks against a lodge's totem**. Features, on a branch.

## 421. ✅ Conjuring: calling, standing by, uncontrolled elementals and the summoning ritual — remainder of [#369](#369) (provisional number) — 0404f247, c325e666

**Group:** 📕 Rules not implemented · **Systems:** magic

**Built (2026-12-15):** the ritual's hours and an interrupted ritual; calling, stand-by and the 24-hour service; the radius, measured and offered; uncontrolled elementals; Aid Sorcery's vanish and recall; a bound spirit's daily Force loss; nature-spirit services; Remote Service's end; the Charisma limit; commanding. `scripts/data/conjuring-calls.mjs`, TESTING §167. **Open ruling:** whether an interrupted ritual's materials are spent — the book is silent; the card leaves it to the GM.

A summoned spirit is created at once, as before. Not modelled (SR3 pp.186-188): the **hours of the conjuring ritual** and an interrupted one failing; **calling a bound elemental** (an Exclusive Complex Action) and sending it on **stand-by**; **one extra service per 24 hours present** (`Conjuring.idleServices` exists, nothing counts the hours); the **radius** a called elemental must stay within; an elemental **uncontrolled** when its master dies or the Drain knocks them out (the Force (6) Test); **Aid Sorcery's vanish-and-recall** beyond the flag reaching 0; a **bound sustaining spirit's** daily loss of Force; a nature spirit's services. Features, on a branch.

## 422. Live pass for foci, ritual sorcery and conjuring extras — Foundry was not used when they were built (provisional number) ✅ a14667c6

**Group:** 🧪 Live checks · **Systems:** magic

TESTING §156, §157 and §158 were written, not run: no Foundry client was used for TODO 369. Needs a **full Foundry restart** (gear and sustained-spell models gained fields). Walk the three sections with a mage, a second and third caster and a target NPC; the ritual needs three clients (leader and two members).

## 423. ✅ A focus cannot be targeted by a spell, so its bonder cannot defend it (provisional number) — remainder of [#408](#408) — fff88361 — **filed 2026-12-15**

**Group:** 📕 Rules not implemented · **Systems:** magic

**SR3 p.176:** a mana spell at a focus is resisted with the focus's Force; its bonder may add Spell Defense dice from anywhere; Deadly
destroys the enchantment, L/M/S take 1 Force back after a Combat Turn. `AstralObject` (`scripts/data/astral-object.mjs`) already
resolves it for a `focus` target. Missing: foci are plain gear with no bonded flag and spell targets are actors, so a focus cannot be
picked. Build it with the bonded-foci tracking of TODO 369: a target row per bonded focus, its bonder as the defender, Force damage
kept on the item. Circles and lodges (p.176) stay unmodelled as barriers.

## 424. ✅ Astral-combat disruption and the other Magic Loss triggers are not detected `c41584d5` (provisional number) — remainder of [#236](#236) — **filed 2026-12-15**

**Group:** 📕 Rules not implemented · **Systems:** magic

**SR3 p.176:** an astral form that takes Deadly Stun is disrupted and must check for Magic Loss. The check is offered only on the
banishing card (the banisher's Magic at 0), the monthly drug test at Body 1, and the Magic tab's 🎲 *Magic Loss check…* card; astral combat
damage has no hook that notices Deadly Stun. Also not triggered: a stimpatch day's Magic Test (MitS p.30 — the card is
offered by hand), a rigger's jacked-in projection (MitS), and an astral quest's failure (MitS).

**Built (TESTING §164):** Deadly Stun to a projector offers the check on the astral and spell result cards (p.176); 🧪 Stimpatch day… (MitS **p.31** — the old cites said p.30); an astral-quest trigger (MitS p.93). The book names **no** check for projecting while jacked in — filed as TODO 426.

## 425. ✅ Foci: stacked foci, weapon foci in astral combat, and the controlling roll — remainder of [#419](#419) (provisional number) — 30aef010

**Group:** 📕 Rules not implemented · **Systems:** magic

Not built by TODO 419: **stacked foci** (one item with several purposes — a spirit 4 / spell defense 3 focus — whose Enchanting TN is the highest plus half the others plus the average Force, bonded per function, MitS p.46-47), a **weapon focus's dice in astral combat** (+1 die to Charisma per 2 Force, SR3 p.176), and a **controlling roll** for spirits (SR3 p.190 gives a spirit focus dice for it; the system has only banishing, so there is no roll to add them to). Also unconfirmed: the **cast TN against a focus** is the Object Resistance Table (p.182) because the book gives no number — a ruling for the maintainer. Features, on a branch.

**Ruling (the maintainer, 2026-12-15):** a mana spell cast at a focus keeps the **Object Resistance Table** TN (SR3 p.182),
GM-adjustable, as built in 423.

**Built (TESTING §171):** stacked foci (`system.focusStack`, `FociStack`: formula TN and days, the Enchanting TN, first bonding and re-bonding, "completely bonded"
to work; the book's pages are **MitS pp.44-45**, not 46-47); a weapon focus adds 1 die per 2 Force to an attack on an astral object (the ward Attack dialog); the
**controlling contest** (SR3 p.189 — `SpiritControl`, 🌀 Control a Spirit). The cast TN against a focus is unchanged. The book is silent on a tie in the contest —
read as "nothing changes". Then finished on the same branch: the weapon focus's Force on the combat skill (SR3 p.191), bonding each stacked purpose in the Spend Karma window, and the jacked-in rigger's spell/perception warning (MitS p.31). Leftovers needing a ruling: #427, #428.

## 426. ✅ Projecting while jacked in: the Willpower (10) Test and the lost rigger interface (provisional number) — 30aef010 — **found building [#424](#424)**

**Group:** 📕 Rules not implemented · **Systems:** magic, vehicles

The task that filed 424 expected a Magic Loss check when a rigger projects while jacked in. **MitS p.31 (PDF page 33) names none.** Under *The Awakened and Decking* a magician can try to project while jacked in, with a **Willpower (10) Test**; if it succeeds the body stays jacked in and the projection is normal. Under *The Awakened and Rigging*, a magician who projects while jacked in **loses control of the rigger interface** — dangerous whether the vehicle is stationary or moving — and a magician cannot target spells through a vehicle's sensors or use astral perception through the interface. Nothing in the system asks the Willpower (10) Test when a jacked-in rigger (VCR driver) goes astral, warns that the interface is lost, or blocks spell and perception rolls through the sensors. Warn and offer, never refuse. The maintainer's call: whether a Magic Loss check is wanted anyway — the book does not call for one.

**Ruling (the maintainer, 2026-12-15):** offer the **Willpower (10) Test** as a button and announce the lost interface on a
failure — **no Magic Loss check**, as printed.

**Built (TESTING §172):** `RiggerProjection` — going astral while `matrixUserMode` is VR or as the VCR driver of a vehicle offers the Willpower (10) Test as a button
(never rolled for the player) and the result card announces the lost interface. **Settled (the maintainer, 2026-12-15: keep the book):** MitS p.31 (PDF p.33) puts the loss of the interface on a rigger who
**does** project — i.e. after a success — while the ruling above says "on a failure". The code follows the book (`RiggerProjection.INTERFACE_LOST_ON = 'success'`); one constant
flips it. The interface-lost warning on spells and Assensing is built too (warn, never refuse).

## 427. ✅ Stacked foci as a spell target — what Force it resists with — remainder of [#425](#425) (provisional number) — 95b94ffc

**Group:** 📕 Rules not implemented · **Systems:** magic

**Ruling (the maintainer, 2026-12-15):** a stacked focus resists a spell with its **highest** Force. Built (TESTING §173). A spell cast at a focus resists with the focus's Force (SR3 p.176). A **stacked** focus (MitS pp.44-45) has several Forces; today only the item's own purpose is a target, with its own Force. The book never says which Force a stacked focus resists with (MitS speaks of "the total Force of the focus" only for exotic materials). Ruling wanted: its own purpose's Force, the highest, or the total.

## 428. ✅ Attacking an astral object uses Sorcery dice where the book says Charisma — found building [#425](#425) (provisional number) — 95b94ffc

**Group:** 📕 Rules not implemented · **Systems:** magic

**Ruling (the maintainer, 2026-12-15):** follow SR3 p.176; replace the Sorcery dice and let a focus be attacked. Built (TESTING §173). **SR3 p.176:** attacking an astral object (a barrier or a focus) in astral combat is an Opposed Test of the attacker's **Charisma** (or Force) against the object's Force; no pools but Karma. `SR3EWard.openAttackDialog` rolls the attacker's **Sorcery** skill dice (`_astralSkillInfo`), and a **focus** cannot be attacked in astral combat at all (only a spell can hit one, TODO 423). Ruling wanted: is Sorcery a deliberate houserule, or should it be Charisma? Then add the focus as a target (its Force damage and destruction already exist, `Foci.struck`).

## 429. ✅ 🎨 Walk/run ruler — colour the drag ruler by the token's movement rates — **the maintainer, 2026-12-17** — 9d3feb59

**Group:** ✨ Features & UI · **Systems:** initiative, vehicles

**The maintainer's model (2026-12-17):** movement is **declared once for the whole Combat Turn** and is a budget for
the whole round, **not per activation** — most characters get one, maybe two, passes, and the distance is shared
across them. **Running affects every activation:** each test in each pass takes the running (or walking) modifier.

What exists: the declaration is `system.movementMode` (the actor sheet's Movement selector), cleared at the end of
each Combat Turn by `SR3ECombat` (~line 580); since TODO 390 every test window and roll reads it in every pass
(`scripts/data/movement.mjs`). So the modifier half is done — build the declaring and the ruler:
- **Declare at the start of the round** where people are looking: a walk/run/stand choice on the combat tracker row
  and/or the token HUD (and a prompt when a combatant's first pass comes up with nothing declared — an offer, never forced).
- **The ruler, coloured against the ROUND's budget:** distance moved so far this Combat Turn (Foundry's per-combat
  movement history) plus the drag — **green** within the walking rate, **yellow** within the running rate,
  **red** beyond it (SR3 p.108; running rate = Quickness × the metatype's run multiplier). Dragging past walking
  while declared "walking" offers to switch the declaration to running (never automatic).
- A vehicle token uses its Speed/Acceleration instead (or is left uncoloured — ask the maintainer if the book is unclear).
- Never block a move (warn, never refuse); a GM setting turns it off. Check the rates against SR3 p.108 and the
  metatype table before building.

**Built (TESTING §202; `scripts/SR3EMoveRuler.js`, `data/move-budget.mjs`, `rules/initiative-and-vehicles.md`).**
**Rulings (the maintainer, 2026-12-18):**
- Vehicles: **green to Speed, yellow to 1.5 × Speed** (SR3 p.132), red beyond, no declaration — as built.
- Distances are converted **from the scene's grid units to metres** (ft, yd, km, mi, cm, in, m) before they meet a rate;
  unrecognised unit text counts one unit as a metre. The ruler label shows metres.
- The "already asked this Combat Turn" memory (first-activation prompt and the switch-to-running offer) is the **combatant
  flag `moveAsked`** (`{round, keys}`), so a reload does not ask again; `_endOfTurnReset` clears it. An owner writes their
  own combatant, which is who is asked.
- Colour comes from measured distance, not terrain cost.

## 430. ✅ Matrix-book IC types the sheet has no type for — data bomb, Pavlov, scout, cerebropathic, psychotropic — **found in 404** (a2ae44a8)

**Group:** 🖥 Matrix · **Systems:** matrix

The Matrix book adds IC beyond the core list. TODO 404 built the core book's non-killer IC (probe, scramble,
crippler/ripper/marker, blaster/sparky, black IC, trace), but these have no IC type on the Orthodox IC sheet, so a GM
cannot place them. The maintainer ruled 2026-12-17 to add them.

**To build:** add each as an Orthodox IC type, with its rules in `scripts/data/orthodox-ic.mjs`, checked against the
Matrix book's pages (`pdftotext`; paraphrase only). Reuse 404's Success Contest and card machinery. Offer, never apply;
the GM can override. Unit tests, mutants and a TESTING section, as every change.

**Maintainer's rulings, 2026-12-18:** frenzy offers Impulsive or Compulsive; the psychotropic Willpower Test defaults to the staged Damage Level, changeable; the data bomb's Bod resist stays without Hacking Pool; implants get a neurological tag so cerebropathic IC picks among neural implants (follow-up, falls back to all).

**Follow-up built (2026-12-20):** `system.neurological` on cyberware and bioware (item sheet checkbox, `?? false`), set in `packs-src` by `data/neuro-implants.mjs` (207 of 441 implants), ticked on owned copies by a 0.10.0 migration (sets only). Cerebropathic IC picks among the ticked implants and falls back to all of them with a warning. TESTING §207.
**Judgement calls (the box is the GM's to change):** by M&M p.8 most cyberware is wired, p.38 cyberlimb devices are not without a DNI, p.71 cultured bioware is "neural bioware". Tagged: headware, eyeware, earware, senseware, Matrixware, rigger gear; bodyware that is reflexes, Move-by-Wire, skillwires, smartlinks, range finders, reaction enhancers, muscle replacement, balance tails, Jolt-Alert, Eye Display, SPUs; whole cyberlimbs and their Strength/Quickness enhancements; the Direct Neural Interface; all cultured bioware. Untagged: Communications gear (radios, commlinks, voice modulators), cyberweapons, nanoware, standard and genetech bioware, armour, lacing, filters, compartments, cranial bombs, cosmetic eyes and ears, cyberlimb mods (except the DNI).

## 431. ✅ The Shadowrun Companion — a default book, and its contact rules — **the maintainer, 2026-12-17** (71a34d4c)

**Group:** 📕 Rules not implemented · **Systems:** books, karma

The maintainer wants the **Shadowrun Companion** (FASA7905) **on by default**. The system has no book code for it yet.
The PDF has **no text layer**, so read its pages as images (`pdftoppm -r 90`; PDF page = printed page + 1) and paraphrase.

**To build:**
- **The book.** Add a `SOURCE_BOOKS` entry in `scripts/config.js` (`enabled: true`), its code in
  `.claude/rules/source-books.md` and the rules-digest citation check, so `SRComp p.NN` citations pass.
- **Contact upkeep (Companion p.60).** A yearly cost by Level (500¥ / 3,000¥ / 7,000¥), and a contact can drop a Level
  when it isn't paid or kept up. Track the year's upkeep spent per contact. Warn; the GM decides any drop.
- **Raising a contact (p.60).** One Level at a time for Karma equal to 2 × the new Level, with the GM's approval, through
  the Karma ledger. A Level 3 needs the GM's say.
- **Friends of a Friend (pp.62-63).** On the Legwork card, an FOF's Level gives its Etiquette TN modifier, cost/time
  multiplier and Wrong Party modifier. Each FOF after the first adds +2. Fixers and Mr. Johnsons know two contacts at each Level.
- Read pp.63-64 ("The Walls Have Ears", special contacts) and pp.68-72 (Enemies), and build what is mechanical.
- Offer, never apply. Unit tests, mutants and a TESTING section, as every change.

**Built (SRComp, book code `comp`, TESTING §201):** the book is on by default (rules only; no packs); `scripts/data/companion-contacts.mjs`
holds upkeep, raising, FOF, Wrong Party, Contact Knowledge, Spilling the Beans, International, Shadowland and Enemies; play is in
`SR3EContactRules.js`, the Legwork dialog and the contact and actor sheets. Rulings still open (the most book-faithful choice is built):
1. The Wrong Party Table's *consequence* of each tier is shown, never applied.
2. SRComp p.63 calls Tony a Level 2 FOF but applies the Level 1 row (−2); the table is followed.
3. Contact upkeep is tracked per calendar year; the book says "game year".
4. A negative Essence in the Success Contest table ("negative Essence − 2, rounded down") is read as dropping the fraction.
5. A Level 3 FOF's multiplier, and a chain's, is the GM's ("see text"); the card shows the numeric steps.
6. The Edge/Flaw consequences (Hung Out to Dry, Bad Reputation) wait for TODO 432; they are named in warnings only.

**Maintainer's rulings, 2026-12-18:** upkeep runs by the world calendar year; the Friends of a Friend table wins over the p.63 example; the other readings stay as built.

## 432. ✅ Edges and Flaws — **the maintainer, 2026-12-17** (b9c9b98e)

**Group:** 📕 Rules not implemented · **Systems:** karma, books

Edges and Flaws are not implemented. Only a stray Ambidexterity Edge field exists (CC p.96). They come from the
**Shadowrun Companion** pp.15-31 (no text layer; read the page images), with more in other books (CC, MitS, M&M), so this
depends on [#431](#431)'s book code.

**To build:**
- An `edge`/`flaw` item type (or one `quality` type with a sign). It carries the point value (some ranged), the book and
  page, and its mechanical effect where one exists.
- A compendium of every Edge and Flaw in the default books, paraphrased.
- Character creation: the point balance against the Companion's limits (p.16).
- The mechanical ones wired where the system already has the hook: Attribute and Skill Edges, Physical Edges and Flaws
  (for example Toughness, Allergy), Mental Flaws (for example Combat Monster), Magical and Matrix Edges and Flaws.
  Purely roleplaying ones show on the sheet only.
- Buying off a Flaw with Karma, and gaining one in play (Hung Out to Dry, Bad Reputation, from 431's upkeep; MitS
  Queen-lost Mental Flaws, `insect-hive.mjs`).
- Offer, never apply. Every Edge and Flaw stays editable. Unit tests, mutants and a TESTING section.

**Maintainer's rulings, 2026-12-18:** at most 5 Edges and 5 Flaws (SRComp p.16); the misprints follow Nullsheen's generator (Bad Karma −5, the rule text; Combat Paralysis −4; College Education); migrate Ambidexterity into the Edge and remove the unused `quality` type; the Nullsheen importer creates Edge/Flaw items. The follow-up is on the 432 branch's worker.

## 433. ✅ Magic circles and lodges as astral barriers — astral-only tiles, and astral movement blocked — **remainder of [#311](#311)** (ca6fada4)

**Group:** 🪄 Spells & drugs · **Systems:** magic

The maintainer chose both, 2026-12-17:
- **Astral-only visibility.** The astral version of a circle or lodge tile (`SR3EMagicPlaces`) shows only to viewers whose
  token is astrally perceiving or projecting (`astralMode`), and to the GM. Use a per-viewer refresh hook, not a per-tile edit.
- **Blocking astral movement.** A circle or lodge is an astral barrier (SR3 and MitS: check the pages), so astral tokens
  cannot cross it unless the book says they may. Model it as walls that only restrict astral tokens, or as a movement
  check that warns and offers. Never block a mundane token. Honour a broken circle (311's break/mend).

Unit tests, mutants and a TESTING section; the live check is part of it.

**Done (ca6fada4, TESTING §204):** the astral tile is a per-client mesh refresh (GM and astral viewers only). Book: an activated lodge, and a circle while used to do magic, is an astral barrier of Force = rating; the maker passes and may let others through; anyone else must beat it in astral combat (SR3 p.174), or press through by the MitS p.83 Charisma Test vs Force (half the Force, round down, passes). Modelled as warn-and-offer on an astral/dual token's move (Press through / Let it pass / Go back); the optional `astralBarrierBlock` world setting (off) refuses a player's move only, never the GM's. Broken circle, circle "not in use" and mundane tokens are no barrier.

**Maintainer's rulings, 2026-12-18:** merged as built (Force 1 needs one success; circles default to in use with a GM toggle; no allowed-list picker; refusing setting off by default).

## 434. ✅ Edges and Flaws left sheet-only — the ones that could get a hook — **remainder of [#432](#432)** (0e673b86)

**Group:** 📕 Rules not implemented · **Systems:** karma, initiative, matrix

Wired 18 more entries (Lightning Reflexes through a new Surprise Test, Daredevil, Night Vision, Night Blindness, Blind, Deaf, Color Blind,
Focused Concentration's limit, Natural Immunity, Resistance to Pathogens, Weak Immune System, Water Sprite, Combat Paralysis, Simsense Vertigo,
Codeslinger, Cracker, Codeblock, Choker, and Vehicle Empathy, whose rule turned up on SRComp p.32). Jack Itch and Scorched stay sheet-only: [#435](#435).

**Follow-up built (Daredevil, 2026-12-20):** the 🎲 Use the point button now posts a request card; its GM-only ✅ adds 1 Karma Pool point through the Ledger and ticks the box, and the result card's GM ↺ takes it back (`EdgesFlaws.daredevilGrant` / `daredevilTakeBack`, TESTING §208). The point is the session's: **ruled 2026-12-20 and built** — the GM's Refresh Karma Pools, or clearing "Used this session", takes it off the Pool as a Ledger line (`EdgesFlaws.daredevilSessionEnd`, `SR3EEdgesFlaws.endDaredevilSession`, TESTING §212).

**Maintainer's rulings, 2026-12-18:** Lightning Reflexes is Surprise Tests only (as the book says); Daredevil's Karma Pool point is added by a GM-confirmed click (follow-up); Focused Concentration's Intelligence + 1 and the sight Flaws stay warn-only as built.

## 435. ✅ Edges and Flaws still sheet-only — Jack Itch and Scorched (22fc43b5)

**Group:** 📕 Rules not implemented · **Systems:** matrix

**Remainder of [#434](#434).** Both are wired now (SRComp pp.28-29). **Jack Itch:** the row's 🧠 Itch dialog turns the minutes jacked in into the itch (+1 per Willpower minutes, +8 a frenzy
warning; -1 per Willpower ÷ 2 minutes after unjacking), stores it on the Edge's `level`, and `tnMod` adds it to every test while Active; the minutes stay the GM's clock. **Scorched:** Orthodox psychotropic IC
(#430) offers no Willpower Test, the card offers the Flaw and a GM-only "roll it anyway", and the monthly shrug-off is dropped. TESTING §209. The two readings that stay the GM's go on as [#436](#436) (built: the maintainer ruled them applied to the roll, 2026-12-20). Also ruled 2026-12-20: communications implants and cyberweapons carry the neurological tag too (TESTING §213).

## 436. ✅ Simsense Vertigo's -1 Initiative and Combat Paralysis's first-Initiative reading — **remainder of [#435](#435)** (56a78567)

**Group:** 📕 Rules not implemented · **Systems:** initiative

Left to the GM when [#434](#434) wired the Edges and Flaws: Simsense Vertigo's -1 Initiative while using simsense gear (SRComp p.25) and Combat Paralysis's first-Initiative reading (SRComp p.20).
Both are Initiative rules, so they need a decision on where the modifier enters the Initiative formula (and whether it is offered or applied); read the two entries and the Initiative rules before building.

**Built 2026-12-20, ruled by the maintainer: applied to the roll.** Simsense Vertigo's -1 is part of the Initiative score while the Flaw is Active (`EdgesFlaws.initiativeMod`, shown in the card's breakdown); Combat Paralysis OFFERS the minimum (every die a 1, `EdgesFlaws.paralysisMinimum`) on a combatant's first Initiative roll of a combat (SRComp p.22 — the book page is 22, not 20), taken or declined in a confirm. Character/NPC rolls only: TESTING §214.
**Ruled 2026-12-21: a vehicle's Initiative copied from its rigger DOES carry Vertigo** — both the jumped-in VCR roll and the remote-control (RCD) roll add the rigger's `EdgesFlaws.initiativeMod` and show it in the card's breakdown. Mutants `ef436-vehicle-vcr-drops-vertigo`, `ef436-vehicle-rcd-drops-vertigo`.

## 438. ✅ Book-page tooltips on the buttons and headings — **from the upstream review, 2026-12-25** (99f69e9d)

**Group:** ✨ Features & UI · **Systems:** books, chat-cards

Upstream shows "SR3 p.123" in a tooltip on its sheet headings and action buttons, from one table (`scripts/SR3EPageRefs.js`, commit 622ef871, MIT).
Ours has pages only in some titles. One table of `action → book, page`, applied after render, with the book named before the page. Every page is
checked against the PDF, not copied from theirs. A test: every key matches a real `data-action`, every page is inside its book.

## 439. ✅ A player setting for physical dice on every roll — **from the upstream review, 2026-12-25** (f8d714c2)

**Group:** ✨ Features & UI · **Systems:** dice

Ours offers typed-in dice on some rolls. Upstream (38585fbc) has a per-player setting that makes it the default for every roll, and Shift-click to
swap for one roll. Check first which of our rolls cannot take typed dice (opposed cards, explosions, the forced-reroll Karma paths).

## 440. ✅ Remember who is surprised, and warn on Combat Pool against the surpriser — **from the upstream review, 2026-12-25** (8d73a0a3)

**Group:** 📕 Rules not implemented · **Systems:** initiative, ranged, melee

Ours rolls the Surprise Test and forgets it. Upstream (622ef871, `scripts/SR3ESurprise.js`) keeps the result for the Combat Turn and says who may not
act against, or use Combat Pool against, whom (SR3 pp.108-109; read the pages first). Warn, never refuse; cleared at the end of the Combat Turn.
