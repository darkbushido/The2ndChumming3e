---
paths:
  - "scripts/data/companion-contacts.mjs"
  - "scripts/SR3EContactRules.js"
  - "tests/companion-contacts.test.mjs"
  - "scripts/data/karma-uses.mjs"
  - "scripts/data/spirit-karma.mjs"
  - "scripts/SR3ESpiritKarma.js"
  - "tests/spirit-karma.test.mjs"
  - "scripts/data/edges-flaws.mjs"
  - "scripts/data/edges-flaws-catalog.mjs"
  - "scripts/data/edges-flaws-view.mjs"
  - "scripts/SR3EEdgesFlaws.js"
  - "tests/edges-flaws.test.mjs"
  - "scripts/data/concealment.mjs"
  - "scripts/SR3EConcealment.js"
  - "tests/concealment.test.mjs"
  - "tests/karma-uses.test.mjs"
  - "tests/karma-award.test.mjs"
  - "scripts/data/open-test.mjs"
  - "scripts/SR3EOpenTest.js"
  - "scripts/SR3EKarmaAward.js"
  - "scripts/data/karma-award.mjs"
  - "scripts/SR3EPurchase.js"
  - "scripts/data/ledger.mjs"
  - "scripts/data/funds.mjs"
  - "scripts/data/gm-only-fields.mjs"
  - "tests/funds.test.mjs"
  - "tests/gm-only-fields.test.mjs"
  - "scripts/data/purchasing.mjs"
  - "scripts/data/carried-load.mjs"
  - "tests/karma.test.mjs"
  - "tests/ledger.test.mjs"
  - "tests/purchasing.test.mjs"
  - "tests/carried-load.test.mjs"
---
# Karma, the ledger, buying gear, encumbrance

### Karma & advancement  · *SR3 p.242-246* (the section opens on SR3 p.242; SR3 p.243 is art)

| Field | Is | Changes when |
|---|---|---|
| `system.totalKarma` | career odometer | only grows |
| `system.karma` | **Good Karma** — the advancement currency | awards add, purchases subtract |
| `system.karmaPool` | the Karma Pool's **size** · SR3 p.246 | awards raise it; **burning** lowers it, for ever |
| `system.karmaPoolSpent` | Karma Pool **spent** since the GM's refresh | spending raises it; the GM's 🍀 Refresh zeroes it |
| `system.powerPointsBought` | adept Power Points bought with Good Karma, on top of Magic · SR3 p.168 | the Spend calculator |

Karma Pool is typed on the **Attributes** tab (left / size, like Combat Pool); **Bio → Resources** has Good/Total Karma
and a read-only "Karma Pool left / size" with a → Attributes link (TODO 267).
- **NPCs have a Karma Pool** (SR3 p.248 — the GM sets it by threat; `NpcData.karmaPool`/`karmaPoolSpent`, initial **0** =
  none given, so no 🍀 row) but **no Good or Total Karma** (`SR3EActor.hasGoodKarma` false: the sheet hides those
  controls, Award/Spend warn, Session Rewards skips their karma). ⚠ **NPC tokens are UNLINKED** (`data/token-link.mjs`,
  `preCreateActor`): `npc` type and Little Black Book contacts (by `isJohnsonNote`) — so a burn lands on the token, not
  the stat block. Already-created actors keep their link; the GM unticks Link Actor Data. Refresh Karma Pools lists
  scene NPC tokens by `actorRef`.
- ⚠ **Karma Pool, Good Karma and Total Karma are typeable by the GM only** (TODO 218, `data/gm-only-fields.mjs`).
  A **render-time** lock: the inputs are `readonly disabled` and **unnamed** for a player, `_prepareSubmitData`
  strips the keys (Foundry hands it the *expanded* form), and `_onFieldChange` refuses them. Spending (roll options,
  the Spend calculator, GM-routed verbs) writes through `actor.update` and is untouched. A new GM-only sheet field
  goes in `GmOnlyFields.FIELDS`. Mutants `karma-lock-strips-flat-keys-only`, `karma-lock-only-karma-pool`.

### The Karma Pool in play  · *SR3 p.246-248* — TODO 216 and the audit of 2026-10-11
Rules `scripts/data/karma-uses.mjs` (`KarmaPool`, pure); actor side `spendKarmaPool` / `burnKarmaPool` /
`refreshKarmaPool`, `karmaRollRow` / `readKarmaRollRow`, `_postKarmaHoldCard`, `handleKarmaHold` on `SR3EActor`.
⚠ **Until 2026-10-11 none of it worked**: the dialogs' "Use Karma Pool" box was read by nothing, the one
re-roll function was never called, and a spend lowered the pool's size so the point never came back.
- ⚠ **Spent ≠ burned.** Spend (re-roll, extra dice, avoid a disaster) → `karmaPoolSpent`, back on a refresh.
  Burn (buy successes, Hooper-Nelson) → `karmaPool` drops for ever. Mutant `karma-spend-lowers-the-pool`.
- ⚠ **It does not refresh with the other pools** — "Reset All Pools" and the Combat Turn leave it alone.
  The GM refreshes: 🍀 on the sheet, or **🍀 Refresh Karma Pools** (GM tools; PCs, unticked, "All").
- **Before the roll** — the 🍀 row in all four roll dialogs (attribute, skill, weapon, AoE throw) → `rollPool`:
  extra dice cost 1, 3, 6… capped at the skill/attribute dice **without other pools** (the weapon flows pass
  `karmaDiceCap`, the pool before Combat Pool); Hooper-Nelson (SR3 p.248, GM's option) burns 1 per TN point,
  never below 8, warned under TN 12.
- **After the roll** — "Hold the roll for Karma" ticked: the final wave stops on a 🍀 card **before the
  result block** (that block posts dodge/soak cards and draws blast markers — re-running it would post them
  twice). Re-roll failures (1, then 2 more, then 3 more — mutant `karma-reroll-flat-price`; successes never
  re-rolled), avoid a disaster (Rule of One only, and that roll may not be re-rolled — mutant
  `karma-reroll-an-oops-roll`), buy successes (burned; needs one rolled; a `karma: true` die, total 99).
  ✔ Done resolves via `_postWaveCard({ ...state, karmaHold: false })`.
  - The roll state rides on the **message flag** `karmaHold`, not a payload; `karmaHold`/`karmaRerolls`/
    `karmaDisasterAverted` are in the 💥 carry so a re-rolled 6 explodes and comes back to the hold.
  - The buttons are `_isDeciderId` (the roller), claimed once on the message (`karmahold`), and
    `sr-karma-done-btn` is a ⏳ step.
- Not modelled: Karma on opposed rolls (melee, astral, contested — they roll through `_rollWave`), on
  rolls with no dialog (soak, Drain), on physical dice; Open Test re-rolls (`openTestRerollCost` is ready);
  Extended actions (SR3 p.248). A pool of **0** offers no 🍀 row at all (an NPC's default, or after Hand of God).
- **✋ Hand of God** (SR3 p.248, optional; `data/hand-of-god.mjs`, Bio → Resources, TODO 267): burns ALL Good Karma and the
  whole Pool (size, not just what's left) → 0, `handOfGodUsed` true; Total Karma untouched. Player character, 1+ Pool,
  once ever are **warned, not refused**. No wound is changed — the card leaves the how to the GM. Undo: the purchase ↺
  on its Good Karma line (`HandOfGod.revert`); with no Good Karma there is no line, so the GM retypes the Pool.

**Awarding** — **Award Karma…** (GM, Bio → Resources, one character) and **🎖 Session Rewards** (GM, Rollable
Tables: karma, nuyen, a gear note to ticked PCs) both go through `SR3EActor.karmaAward(totalKarma, amount, metatype)`.
- ⚠ **The award table** (TODO 232, `data/karma-award.mjs`, `SR3EKarmaAward`; *SR3 p.242, p.244*): **team** Karma (survival, success, danger) goes
  to each SURVIVING member, but **the book prints NO amounts for the team three** — they are the GM's typed numbers, never defaulted.
  **Individual** (p.244): roleplaying 1/2, guts 1/2, smarts at least 1, motivation 1, right place/time 1, surprise 1, humour and drama 1.
  Over 10 is "an amazing run", over 12 "highly unlikely" — warned, not capped. The table only SUGGESTS the number in Award Karma… and Session
  Rewards (per-character fold, "Did not survive" drops the team share); the GM overwrites it. Mutants `award-*`.
- ⚠ **Karma Pool on extended actions** (*SR3 p.248*, `KarmaPool.commit / complete / refreshHold`, field `karmaPoolCommitments`): the points are
  spent when the task begins; the pool does not refresh until it is done — `refreshKarmaPool` asks (never refuses) while one is open.
- ⚠ **Open Test re-roll** (*SR3 p.246*, `OpenTest.rerollLowest`, `SR3EOpenTest`, sheet 🎲 Open Test): 1 die costs 1, 2 cost 3, 3 cost 6
  (`KarmaPool.openTestRerollCost`); the LOWEST dice are re-rolled. On EVERY Open Test (maintainer, 2026-12-17): the sheet's, the adept Centering test and the Chase Scene Driver Points share `SR3EOpenTest.karmaHtml` / `reroll` (`kind` routes the new card). Good Karma between adventures: a note + the existing Training test (SR3 p.244-245).
- The Pool point goes **instead of** Good Karma, not as well.
- **↺ Undo an award (TODO 267, GM).** Both pass `ledgerRevert: { award: { karma, totalKarma, karmaPool, nuyen? } }`
  (plain keys); `Ledger.diff` puts it on the **Total Karma** line (an award can be all Pool, leaving no Good Karma line).
  `Ledger.awardPlan` takes the amounts off the CURRENT values (spent-since Good Karma may go negative, said; Pool/nuyen
  floor at 0). The ↺ carries `data-kind`; `Ledger.find(…, kind)` because the award's lines share time and reason.
  ⚠ **The Pool/Good Karma split of an undone award is counted from the CURRENT Total Karma** (TODO 217), not the
  recorded one: undoing an older award after a later one crossed a threshold otherwise left a Pool point to be granted
  twice. Mutant `award-undo-keeps-the-recorded-split`.
- **A Pool above what Total Karma gives** is named to the GM on a player character (Bio → Resources,
  `SR3EActor.karmaPoolExcess`) with a confirmed **Set Pool to N…** — old imports (TODO 217). Never applied on its own; a
  smaller Pool is normal (burned). Mutant `karma-pool-excess-names-a-burned-pool`.
- ⚠ **Humans: every TENTH karma; others every twentieth** (SR3 p.246) — `karmaPoolDivisor`, case-insensitive on
  free-text `system.metatype`; missing metatype → 20.
- ⚠ When auditing a feature, check that something actually **calls** the function and that sibling tools use it.
- Everyone starts with **1 Karma Pool**. Migration `0.4.5.7` (via `fixActor`) is deliberately **not**
  metatype-aware — pinned to `⌊total / 20⌋ + 1`, matching only Pools exactly equal to the old formula's.

**Spending** (`_onSpendKarmaCalculator`) lists every affordable purchase: attributes, skill increases, new
skills, new specialisations, specialisation increases, and under **Magic**: an adept's Power Point (20, SR3 p.168),
learning a spell at a Force (Karma = Force, less the limits taken off the **cost** — each of fetish/exclusive is
taken off the cost OR off Drain, recorded on the spell, SR3 p.180-181, TODO 223 — asked in a sub-dialog), and
bonding a focus (Focus Bonding Table, SR3 p.190 — `GoodKarma.focusType`/`focusForce`/`bondingCost`; foci are gear
named for their type, bonded = flag `bonded`; weapon foci are melee `isFocus`, bonded = `focusActive`).
⚠ A specialisation over **twice the base** (3 on a base of 1, SR3 p.84) is **warned**, not refused.
- **↺ Undo (TODO 212, GM).** Every purchase passes `ledgerRevert` (`{ actor, items, deleteItems }`) with its
  karma write; `recordLedger` puts it on the Good Karma line. The ↺ lists the refund and each change as
  untickable rows, refunds as a NEW line ("↺ Undid: …") and marks the original `reverted`.
  `tests/karma-uses.test.mjs` asserts every karma-spending write in the calculator carries one.
  **Other actors (TODO 219):** a purchase that also wrote ANOTHER actor (a guard elemental's `guard` flag) records `ledgerRevert.others` =
  `[{ uuid, name, update }]`; the ↺ lists each as a row and applies it through `sr3e.actor.set` (the GM's write — a player may not own the
  spirit). Mutants `ledger-others-dropped`, `undo-writes-other-actors-directly`.
  ⚠ **Foundry expands dotted keys in update OPTIONS** — the record arrives nested; `Ledger.revertPlan`
  flattens it back to field paths (`Ledger.flatten`; arrays stay whole values). Found live, 2026-10-11.
- ⚠ **A weapon focus has no rating** (weapons carry none), so its Force is usually unknown: the row is
  offered at Force 1's price with "Force ? — asked next", and the Force is asked before charging.
- **Magic in the Shadows' Good Karma uses** (TODO 219) — every one is findable in the **Magic** section of this window. Built earlier
  and opened from a row here (they charge themselves, with a ledger line and ↺): **initiation** (`Initiation.cost`, MitS p.58 — `SR3EInitiation.initiate`),
  **joining a magical group** (3 Karma, MitS p.65 — the GM's group window), **quickening** (Force to twice Force, MitS pp.77-78 — `SR3EMetamagic.openQuicken`),
  **bonding anchoring foci** (1 × / 3 × Force, MitS pp.71, 169 — `GoodKarma.bondingCost`), **shielding / spell defense / centering foci** (MitS p.45), **stacked purposes** (MitS p.45).
  Built in TODO 219 (`data/spirit-karma.mjs`, `SR3ESpiritKarma`): **first bonding of a new focus** (`FirstBonding`, MitS p.45 — its own table, virgin telesma −2,
  radicals −1/−2/−4 only with units = Force, orichalcum −1 a unit, every 2 successes −1, never below the Force; the bonded person pays what they choose and the
  enchanter the rest); **watchers** (Karma = weeks, ritual materials 1,000¥ a unit stand in, MitS p.100); **guard elementals** (Karma = Force, MitS p.98 — flag `guard`,
  skipped by `Conjuring.boundCount`); **serviteur** (flat 10, MitS p.104 — flag `serviteur`); **ally spirits** (design Karma, formula complexity, ritual of change,
  MitS pp.110-112 — a plan and a charge, no actor is made); **Good Karma given to a free spirit** (1:1 / 2:1 / 3:1, the Conjuring ritual improves it by 1, MitS p.116 — the
  `sr3e.spirit.karma` intent verb adds to the spirit's flag `spiritKarma`), and the GM's **spirit spends it** (Spirit Energy = the new value; Force = 3 × new Force
  and 1 SE, short Karma converts SE 1:1; Karma Pool 10 a point; `SR3ESpiritKarma.spiritSpend`, from the donation card).
  ⚠ A shortage of Karma in any of these is warned and charged anyway (the GM's call); only the Spend window's own rows refuse what they cannot afford.

Pure statics on `SR3EActor` (the sheet can't be imported without Foundry): `karmaSkillCost`, `karmaSpecCost`,
`karmaNewSkillCost`, `karmaAttributeCost`, `karmaAttributeMaximum`, `karmaMaxSpecialisations`,
`karmaSpecTargetRating`, `karmaAward`, `karmaPoolForTotal`. `tests/karma.test.mjs` + a mutant per rule.
The rest are on `GoodKarma` / `KarmaPool` in `scripts/data/karma-uses.mjs`; e2e `tests/e2e/karma.spec.mjs`.

**Importing from the Character Generator** (TODO 217): its `karma` is Good Karma EARNED — the import takes
`karma − karmaSpent`, sets `totalKarma` from the `log` of `addKarma` awards (else earned + pool points), takes
`karmaPool − karmaPoolBurned`, and brings `purchasedPowerPoints` across. Without Total Karma the next award
re-crossed the pool threshold from 0 and granted points twice.

**Skill Improvement Cost Table** (SR3 p.245) — × the **new** rating, **round fractions DOWN**:

| New rating is… | Base: Active | Base: Knowledge/Language | Specialisation (both) |
|---|---:|---:|---:|
| ≤ the linked Attribute | 1.5 | 1 | .5 |
| ≤ 2× the linked Attribute | 2 | 1.5 | 1 |
| > 2× the linked Attribute | 2.5 | 2 | 1.5 |

- **New skill: flat 1 karma**, any type (`karmaNewSkillCost()` takes no arguments on purpose).
- **Attributes**: 2 × new rating; **3×** above the Racial Modified Limit (SR3 p.244).
- **Max specialisations = the linked ATTRIBUTE rating** (not the skill's).
- ⚠ Specialisations cost the same for active and knowledge skills — `_specCost` ignoring `isActive` is correct.
- ⚠ **A new specialisation is bought at base +1, an existing one raised from there** (Brick, SR3 p.245).
  `specialisations[].level` is the **bonus**.
- ⚠ **Chargen gap is 2** (SR3 p.57: spec = base+1, base −1), which is why `SkillData.migrateData` uses 2
  for legacy strings. It's a **start, not a ceiling** — `level: 4` is legitimate; never clamp. The item
  sheet's dropdown offers Lv0 upward, past the current value.
- ⚠ **A specialisation keeps its OWN rating when the base rises** (SR3 p.245, rules-check 0.7.0): `preUpdateItem` in
  `sr3e.js` calls `SkillRules.specsAfterRatingChange` (`data/skill-rules.mjs`), lowering every `level` by the rise (a fall
  raises it). Floors at **0** when the base catches up (book silent; spec kept, rolls as the base). Rating 0 (unlearned) is
  skipped, and an update that carries `system.specialisations` itself (Undo, item sheet) is left as written. The schema has
  **no max** on `level` (it was 2). Mutants `spec-rises-with-the-base`, `spec-bonus-goes-negative`.
- ⚠ `karmaAttributeMaximum` IS `racialMax` (rounds half up: 7→11, 9→14, 11→17); mutant `karma-attr-maximum-floors`.
- ⚠ **`_isActiveSkill` must delegate to `skillTypeForCategory`** (Martial Arts is active). One classifier.
- ⚠ **Test with fractional and divergent cases** — every book example lands on integers and has
  skill/attribute one apart, so `ceil` vs `floor` and skill- vs attribute-gated caps both pass them.

### The ledger  · TODO 79
`scripts/data/ledger.mjs`. `system.ledger`: `{ when, kind: 'karma'|'total'|'nuyen'|'pool'|'poolSpent', delta, from, to,
reason, by, revert?, reverted? }`, on the **📒 Ledger** tab (every entry; From → To, By; GM-only ✕) with the latest
`BIO_LEDGER_ROWS` (8) on the Bio tab (TODO 153). Labels by `specForKind(kind)`.
- ⚠ **The GM's ✕ removes history, never the totals**, through `Ledger.without`, which returns null when the entry at
  that index is not the one the sheet drew (a stale click). Mutant `ledger-delete-ignores-a-stale-row`.
- ⚠ **Derived from the WRITE** in `SR3EActor.recordLedger` (called by `_preUpdate`), **never from call sites**.
  `tests/ledger.test.mjs` ratchets writers that bypass `actor.update`.
- ⚠ **Rides along in the same update** (no second write, no GM relay), in the caller's spelling (flat or nested).
- ⚠ **A record, not a gate**: unexplained edits are logged with an empty reason. Explain with `options.ledgerReason`.
- ⚠ Delta 0 is not an entry (forms re-send unchanged fields).
- ⚠ **Append-only for players, compared by CONTENT** (`Ledger.reconcile`). Mutant `ledger-rewrite-checks-length-only`.
- ⚠ Capped at `MAX_ENTRIES` (500), oldest trimmed. A write to the ledger itself is never described.
- ⚠ **A copy starts with an empty ledger** (TODO 193): Foundry's Duplicate copies `system.ledger`, so the copy
  showed the source's history as its own. `Ledger.inherited` (`_stats.duplicateSource`) in `preCreateActor`,
  and the `sr3e.actor.create` copy branch clears it itself (it deletes `_stats`). A **compendium import keeps**
  its history. Mutant `ledger-duplicate-inherits-history`.
- 🔴 **Array defaults are FACTORIES — `initial: () => []`, never `initial: []`** (TODO 197). A literal is one
  array shared by every document created without the field, and Foundry commits updates into it in place: one
  character's ledger entry appeared on every character without one, and was saved for real on their next write.
  `tests/ledger.test.mjs` fails on any literal array/object default in the data models.


### ± Funds and giving money  · TODO 192
`scripts/data/funds.mjs` (`Funds`, pure) · the **± Funds…** button beside Nuyen (`_onAdjustFunds`) · verb `sr3e.money.give`.
- **± adds or takes away** an amount with an optional reason (`ledgerReason`, so the 📒 reads it; empty → "By hand").
  **Give** pays another LIVE **player character** (`Funds.recipients` with `SR3EQuery.isPlayerCharacter` — world-wide, not the scene).
- ⚠ **± warns, never refuses; a GIFT is blocked** (ruled 2026-10-17 by the maintainer). `system.nuyen` floors at 0, so a
  Take away above the balance is flagged and stops at 0. A **gift** more than the payer has, negative, zero or
  fractional (`Funds.validateGift`) is BLOCKED: the dialog's Confirm is disabled with the reason and the verb throws. A gift
  is only between two player characters (`Funds.giftParties`; the verb rejects an NPC either side). What the recipient gets
  is exactly what left the payer. Mutants `funds-gift-creates-nuyen`, `funds-gift-pays-what-you-have`,
  `funds-gift-negative-allowed`, `funds-gift-fraction-floored`, `funds-gift-to-non-player`,
  `funds-recipients-include-non-players`, `funds-subtract-goes-negative`, `funds-short-is-silent`.
- ⚠ **A gift is ONE GM verb that writes BOTH characters** — a player cannot write another's actor, and a
  credit-only verb would let anyone mint nuyen. The GM checks the requester OWNS the payer (`Funds.mayPayFrom`),
  works from LIVE balances, debits then credits (putting the debit back if the credit fails), and the giver's
  name is `ledgerBy` on both lines ("Gave to X" / "Received from X"). Serialised under the single key
  `sr3e:money` — per-actor keys would deadlock A→B with B→A. A whispered 💴 chat line tells the owners and GM.

### Buying gear  · *SR3 pp.272-273* — TODO 82
Rules `scripts/data/purchasing.mjs` (pure); flow `scripts/SR3EPurchase.js` (**🛒 Buy gear…**, beside 👁 Perception — TODO 317):
pick item + contact, optionally buy the TN down → 🎲 Etiquette vs Availability (`rollThen` → `onSourced`) →
card: delivery N, meet at N/2, price → 🤝 Negotiate (`rollOpposedPair` → `onNegotiated`) → 💴 Pay & receive.
- ⚠ **Availability `24/14 days` = TN 24 + base time 14 days.** Successes **divide the time**, never lower the TN.
- ⚠ Buying the TN down: **2 days and +0.1 Street Index per point**, before the roll, **added to the BASE
  time** (Cheshire: 14 + 24 = 38 → 19 days on 2 successes). Mutant `availability-reduction-shortens-the-wait`.
- ⚠ **Losing the haggle costs**: Negotiation vs their Intelligence, **5% per net success, signed**. Mutant
  `negotiation-loss-is-merely-no-discount`.
- ⚠ The contact is a **hint** (`SOURCE_AFFINITY`; amber for a poor source, never blocked).
- ⚠ **Nothing written until 💴** — then one `actor.update` with `ledgerReason`.
- ⚠ **🤝 and 💴 are recorded ON THE MESSAGE** (`Purchasing.CARD_ROLES` via `sr3e.card.mark`; `Purchasing.cardButtons`
  reads the ledger at render). The in-memory guard is per browser, so the GM's tab showed a card live after the
  player had haggled or paid (reported 2026-10-25). **A haggle retires the Source found card's 💴** (its price is
  superseded). Each claim is made after the dialog/confirm and before the roll/write, so a cancel hands the button
  back. Mutant `buy-haggle-leaves-pay-live`.
- ⚠ Every number editable (SR3 p.272: a guideline). Dwarf-sized gear **+10%**, troll **+25%** (from `system.metatype`).
- **Finding the item (TODO 154, `scripts/data/gear-search.mjs`)**: a 🔎 search over the gear packs' **indexes**
  (`pack.getIndex({ fields })`, never `getDocuments`) and a drop onto the dialog fill the same fields through one
  `take()`. ⚠ **Both go through `SR3ESourceBooks.packAllowed`** (`gearPacks()` / `resolveDrop`); a book switched
  off is not searched, but a **drop** from one (or of a non-buyable type) now only **warns and still fills the form**
  (`GearSearch.dropWarnings`, ruled 2026-10-17); a non-Item drop fills nothing. Enter in the box is `preventDefault`ed. Mutants `gear-search-*`.
- **🏪 At the store or 🤝 through a contact** (reported 2026-10-25, SR3 p.273 *Making Legal Purchases*): the dialog
  offers both. **At the store** = the LIST price (`Purchasing.storePrice` — no Street Index, the racial surcharge
  kept), no Etiquette Test, straight to a card with 💴 Pay (`SR3EPurchase.atStore`; same pay button and click record).
  **Through a contact** is the flow above — the haggle is where the discount comes from. The dialog opens on the store
  for a **Legal** or "Always" item, on a contact otherwise; ⚠ **warn, never refuse**: a restricted item can be bought
  at the store (amber note — a permit, the GM's call). Mutants `store-price-uses-street-index`,
  `legality-store-default-for-anything`, `legality-permit-misread`.
- **The player never picks store or contact** (TODO 317, ruled by the maintainer 2026-12-04): `Legality.route(lines, override)`
  sends each cart line by its code — Legal or "Always" → 🏪 store; restricted, "As Weapon" and no code → 🤝 contact — and a
  **mixed cart is split into two purchases** (a store card and one Etiquette Test). The 🏪/🤝 radio is drawn for the **GM only**;
  ticking it overrides the routing for the whole cart. Mutants `legality-route-*`.
- **Legality Codes** (`data/legality.mjs`): read from `system.legality` (ten item models, new 2026-10-25),
  `legalCode` (cyberware) or `legalityCode` (Defragged decks). The codes were **read from the books' gear tables**
  (SR3, CC, M&M, MitS, R3, SOTA) into `data/legality-table.mjs` (pack → id → [code, page]) — the source; edit it
  there, then `tools/fill-legality.mjs` (hand-kept packs) and `tools/build-default-gear.mjs` (generated) fill blanks.
  A table with no Legality column (most electronics, biotech, magical supplies, programs) leaves the field blank —
  the GM decides. Ammo is mostly "As Weapon" (SR3 p.281). Migration 0.9.0 fills owned copies from their compendium link.
- **Quantity and the cart (TODO 284, 285, `scripts/data/cart.mjs`)**: a purchase is a list of LINES (`cost` = ONE, `quantity`);
  the old single item is a cart of one (`Cart.linesOf` reads pre-284 payloads). ⚠ **The racial surcharge is on the TOTAL,
  rounded once** (SR3 p.272 is silent on rounding; 4 × ¥31 troll = ¥155, not 4 × ¥39). Street Index per line (+0.1 per point
  bought down on each). ⚠ **Through a contact: ONE Etiquette Test against the SLOWEST line** — highest TN, longest base time
  in its own unit — and **one haggle on the total** (both ruled by the maintainer 2026-11-07; the book is written for one
  item). ⚠ **💴 stacks** (`Cart.deliver`): a reloads box → one item with N × reloads, loose rounds → N × rounds, a `quantity`
  item → one stack, else N copies. Mutants `cart-*`. A host + its mods as one purchase (TODO 283) would ride the same lines
  (each mod a line, priced from the host before the card); not built.
- **⏱ Downtime / In session, 📦 orders, ⏳ recoveries (TODO 288, `scripts/data/orders.mjs`, `scripts/SR3EOrders.js`)**:
  one WORLD toggle (`timeMode`, GM tools ⏱, GM-only; everyone sees the mode on Buy gear and the healing cards). In
  session a **contact** card's money button is **📝 Place order** — nothing paid (SR3 p.273: the nuyen changes hands at
  delivery); the **store stays instant** (`Orders.payMode`). The choice is baked into the card's payload (`order`) when it
  is posted. Orders and recoveries live in `pendingWaits`, written only by the GM (`sr3e.orders.place` /
  `sr3e.orders.recover`; place checks the requester owns the buyer). The GM's **📦 Orders** window delivers (charges
  through `SR3EPurchase.receive` — the one writer 💴 Pay also uses; ⚠ short of cash is **warned, never refused**, nuyen
  stops at 0), cancels (**GM only**, ruled 2026-11-07; says the contact's Availability *may* rise, p.273, never applies
  it) and finishes recoveries. In session the Healing Table stage's *Lower the wound* and Stun rest's *Erase 1 Stun box*
  become **⏳ Start recovery**; ✅ Recovered applies `SR3EHealing._applyOp` against LIVE wounds, with an amber warning when
  that track moved since (`Orders.changed`). First aid and magic stay instant (SR3 pp.129, 194); the 💴 medical Charge is
  unchanged. Flipping to Downtime offers every wait, ticked; Esc keeps them. Every wait is stamped `startedAt`/`dueAt` on the 📅 world
  calendar (TODO 318, below).
  Buyer sees a read-only *On order* list on the Gear tab. Mutants `orders-*`.
- **📅 World calendar (TODO 318, `scripts/data/calendar.mjs`, `scripts/SR3ECalendar.js`)**: the clock is core
  `game.time.worldTime`, read as a date with **worldTime 0 = 1 Jan 2060** (the GM sets the campaign date once). GM tools
  📅 steps +1 hour / day / week / **calendar** month, or Set date. In session, orders and recoveries are stamped `dueAt` from
  the time the card printed; ⚠ **a range stamps its LONG end** (ruled 2026-12-04). Cards, 📦 Orders and *On order* say
  "N days left" (rounded up). Moving time FORWARD offers one ticked list of what came due (📦 deliver, ⏳ finish, 💴 upkeep);
  Esc leaves it all waiting. An unstamped (older) wait never comes due by itself. Mutants `calendar-*`.
- **💴 Upkeep — lifestyles and DocWagon (TODO 190, `scripts/data/upkeep.mjs`, `scripts/SR3EUpkeep.js`)**: rows on the
  character (`system.upkeep`, Gear tab), editable by owner and GM. Lifestyles are **monthly** (SR3 p.239-240: Luxury
  100,000¥+, High 10,000, Middle 5,000, Low 1,000, Squatter 100, Street free); DocWagon **yearly** (SR3 p.303, table SR3 p.304:
  Basic 5,000, Gold 25,000, Platinum 50,000, Super-Platinum 100,000). 💴 Charge/Renew writes nuyen with a `ledgerReason`
  and moves `paidUntil` one period on **from paidUntil**; short is warned, nuyen stops at 0. ✗ Missed (lifestyle only) rolls
  1D6 — ⚠ **absorbed only when the die is GREATER than the consecutive months missed** (SR3 p.240); otherwise the GM is
  OFFERED the one-level downgrade, and the debt (one month of the former lifestyle) is stated, never charged. A lapsed
  DocWagon shows ⛔ *expired since* (no roll — SR3 p.303 has none). New characters (`createActor`) and NullSheen imports track
  carried DocWagon/lifestyle gear, paid until today + one period, and keep the item; older characters are OFFERED it
  ("track it?"). Mutants `upkeep-*`.
- Not modelled: the Etiquette specialisation.
- **Credstick grades** (SR3 p.239, TODO 391, `scripts/data/credsticks.mjs`): standard 5,000¥, silver 20,000¥, gold 200,000¥,
  platinum 1,000,000¥ a transaction, ebony unlimited. The Buy gear 💴 Pay dialog and the delivery card **warn** when a payment
  is above the best registered stick carried (gear named Standard/Silver/Gold/Platinum/Ebony Credstick, not in storage).
  ⚠ Silent with no registered stick (cash, a bank) and with a **Certified Credstick** carried (worth what is encoded, no
  ceiling) — never refused, nuyen still one figure. Upkeep and other writes do not check it.
  `tests/purchasing.test.mjs` pins Cheshire: 38 days, 19 days, ¥12,600, ¥10,080.

### Prices the books print as a formula  · 0.10.0 (the maintainer, 2026-12-27: *"Work it out for me"*)

- **By Rating** (Matrix p.169 scanners, CC p.33 STS, CC p.38 tracker rounds): levels in `tools/data/extra-levels.json`, so the Level dropdown prices them.
- **By a number typed in** (an Mp, another item's price): `scripts/data/book-formulas.mjs`; one box on the item sheet and in 🛒 Buy gear fills Cost
  (and Essence). Nothing is stored for the box; the number is read back from the price. Cost stays editable.
- **By the wearer** ("13 + Body" kg, SR3 p.284, CC p.51): `weightPlusBody` on armour, `ArmorMods.weight(item, body)`.
- **By the vehicle**: `VehicleMods.price` (the bike gyro is in `PRICED_ONLY`, R3R p.129). "Restricted" prices stay 0 for the GM.

### The street  · *SR3 pp.237-239, 273-274* — TODO 374
Rules `scripts/data/street.mjs` (pure); flows `scripts/SR3EStreet.js` (sheet → **⚖ Street**). ⚠ Nothing is applied without a click.
- **Officer check** (GM): Security / Police Procedures vs the restriction level, area ±3, floor 2; Perception first if concealed;
  1 success aware, 2+ presses. The fine (SR3 p.274) is **stated, never deducted**.
- **SIN** is `system.sin` ('', real, criminal, sinless) — a hint. **Fake ID** = a `Forged Credstick [N]`; Opposed Test vs the system, tie = interrogation.
- **Permits**: `system.permits` [{name, type}], matched by item name without its level. Etiquette vs Availability +2, time ÷ successes,
  5% / 10%; a fake ID must beat Rating 6; holding one is **−2 Availability** in Buy gear (ticked, untickable). In session it waits as an order.
- **Fencing**: TN 4 + table; successes split between days (10, min 1) and bankroll (2D6 × 100,000¥ each — **none spent, nothing in hand**);
  Negotiation at TN Int +2; 30% ±5 per net success, 10-50%.
- **Scanners** (👁 Concealment → 📡): MAD vs Concealability; cyberscanner TN 3, alphaware 6 (⚠ the book prints none for beta/delta: 6).

### Carried load and Encumbrance  · *SR3 p.274* — TODO 126
`scripts/data/carried-load.mjs`. **⚖ Carried N kg** on the Gear tab from every item not in storage;
installed cyber/bioware weigh nothing; stacks × `quantity`; ammo × rounds/reloads.
⚠ **Optional in the book** — shown, never enforced.

| Load | Effect |
|---|---|
| up to **Strength × 5** kg | no appreciable effect |
| × 10 | **Light** Stun wound after (Body) Combat Turns, then a box every turn |
| × 15 | **Moderate**; cannot run, movement halved |
| × 20 | **Serious**; cannot run, movement quartered |
| heavier | passes out from exertion |

⚠ Each bound is **"up to"** (exactly × 5 is free). Movement penalties stated, not modelled; the Stun is the GM's.

### 👁 Concealment — what a character carries that shows  · *SR3 p.45, p.231-232, p.236-237, p.270* — TODO 195
`SR3EConcealment.open(actor)` (`scripts/SR3EConcealment.js`; GM-only — the Rollable Tables sidebar and a button on a
character's Attributes tab). Rules and the heuristic: `scripts/data/concealment.mjs` (pure).
- **Concealability is the TARGET NUMBER of the Perception Test to notice the item** (SR3 p.45, p.231, p.270), so a **lower**
  number is easier to spot: the list sorts **least concealed first** — in-hand weapons and obvious chrome (no test), then
  ascending, the GM's-call rows, the unrated last.
- **Shown:** weapons (`firearm`/`melee`/`projectile`/`thrown`, not fists, not stored): in hand (`ready`) = plain sight, no
  test; stowed = its Concealability; an implanted weapon (`CYB`/`hands: 0`) is listed as the weapon. **Worn** armour only
  (`SR3EActor.wornArmorItems`). **Implants** only when category and name mark an outward part (`classifyImplant`): obvious
  cyberlimbs/cyberskull/torso/Kid Stealth and cyberears (no test); **synthetic** limbs (**8**, SR3 p.303; +3 under clothing,
  SR3 p.301) and an Induction Datajack (**10**, M&M p.21) are disguised; cybereyes and a plain datajack are the GM's call.
- **A search's target number is the FULL Concealability plus the Physical Search Modifiers Table** · SR3 p.237 *"make a standard
  Perception Test against the Concealability … Apply the modifiers in the Physical Search Modifiers Table"* (table SR3 p.236).
  **Ruled 2026-10-17 by the maintainer:** SR3 p.270's "half the regular Concealability Rating (rounding down)" for searches is
  NOT used. Two modes (`NOTICE`, `SEARCH_FULL`). A 6-10 minute strip search finds the weapon, no roll.
- The roll is `rollPool` + `FOLLOW_UPS.concealPerception`, which reads the Perception Success Table (SR3 p.232). Nothing is
  written back to an item; typed Concealability numbers affect that card only.

## Contacts — SR3 Level 1-3 · TODO 269

- ⚠ **A contact has a LEVEL (1-3), not Loyalty and Connection** (SR3 p.255-256). `system.level`; `scripts/data/contacts.mjs`
  (`ContactLevels`, `ContactStats`). Level 2 = **+1 die** on Etiquette Tests for information, Level 3 = **+2** (SR3 p.256); the GM may
  roll an Opposed **Intelligence (6)** for a Level 1 contact to recall the runner (SR3 p.255; a Level 1 contact that cannot recall
  truly cannot, it has no loyalty to lie), **Willpower (5)** for a Level 2 and **Willpower (6)** for a Level 3 to refuse to
  answer about the runner (SR3 p.256). New contacts start at Level 1, rarely 2, **never 3**; 2 free at creation (SR3 p.255) — the item
  sheet only notes these, **warn, never refuse**.
- What a contact can find out comes from its archetype and the GM (SR3 p.255, Appropriate Contact Restrictions), so Connection was
  dropped. The migration (0.10.0) sets Level = old Loyalty held to 1-3 and zeroes both retired fields (still declared so it can read them).
- A bare contact carries its own `charisma`/`intelligence`/`etiquette` (0 = unset) for the legwork fee and its ear-to-the-ground
  test (SR3 p.254); a linked NPC/archetype wins (`ContactStats.resolve`). The 🔎 Legwork dialog starts on the stored level; the GM can still change it.

### The Shadowrun Companion's contact rules — SRComp pp.59-72 · TODO 431
Pure rules in `scripts/data/companion-contacts.mjs`; play in `scripts/SR3EContactRules.js` and the Legwork dialog. All behind
`optionalRuleAllowed('comp')`; every figure is **warned, never refused, offered, never applied**.
- **Upkeep** (*SRComp p.60*): 500¥ / 3,000¥ / 7,000¥ a year by Level (`ContactUpkeep.cost`); the GM may type the year's cost
  (`system.upkeepCost`, 0 = the table). The contact keeps `upkeepYear`, `upkeepSpent`, `upkeepLog`; a year short of its cost, or a
  skipped year, is a **lapse** — a warning on the sheet and the Contacts tab. The GM's ⬇ drops a Level (L1 is *lost*: the book's
  three options are listed, none applied). 💴 Pay records value (drinks and favours count) and takes nuyen through the Ledger only if ticked.
- **Raising** (*SRComp p.60*): ⬆ costs Karma = **2 × the NEW Level** (1→2 = 4, 2→3 = 6), one Level at a time, **GM approves**:
  a GM confirms in a dialog, a player posts a request card whose ✅ (`sr-contact-raise-btn`) is GM-only. Karma goes through the Ledger.
- **Friends of a Friend** (*SRComp pp.62-63*): `FriendsOfAFriend.chain(levels)` — Level 1 TN +6 / ×3 / Wrong Party −2, Level 2 +4 / ×2 / −1,
  Level 3 +2 / GM / 0, **each FOF after the first +2 TN and −2 Wrong Party**, asking around −3. Fixers and Mr. Johnsons know **two per
  Level** (`perLevel`). The Legwork dialog adds the TN modifier, the card shows the fee × multiplier and the waiting-time rule.
  ⚠ SRComp p.63's example calls Tony a Level 2 FOF but applies the Level 1 row; the table is followed.
- **Wrong Party Test** (*SRComp pp.63-64*): a GM-only button on the Legwork card rolls **one die per person** (runners + contact +
  each FOF) at TN 6 + the FOF Wrong Party modifiers; **successes accumulate over a line of inquiry** (`prior` rides the next button)
  and the card names the Wrong Party Table tier (1-4 / 5-8 / 9-12 / 13+). What a tier does is the GM's.
- **Also mechanical**: Contact Knowledge Table TNs (GM line on the card; −2 specialty, −3 fixer/Johnson), the Spilling the Beans
  contest modifiers (`ContactContest`, a GM line), International Contacts Table and the −1-TN-per-10% rule, Shadowland (Level 2,
  −2 TN on a Matrix search, never improved).
- **Enemies** (*SRComp pp.68-72*): `system.enemies` on a character: Rating 0-6 buys 0/4/6/8/11/14/17 Characteristic Points over
  Power, Motivation, Knowledge (0-6 each); the Contacts tab lists them with a warning when the points do not match.

## Edges and Flaws — SRComp pp.15-31 (and Ambidexterity, CC pp.96-97) · TODO 432

An `edgeflaw` item (one type; signed `system.points`: positive an Edge, negative a Flaw) on a character, shown on the **⚖ Edges/Flaws**
tab. The one list is `scripts/data/edges-flaws-catalog.mjs` (104 entries, paraphrased, each with its printed page); the rules are
`scripts/data/edges-flaws.mjs` (`EdgesFlaws`), the markup `edges-flaws-view.mjs`, the Foundry side `scripts/SR3EEdgesFlaws.js`. Two
packs are **generated from the catalogue** by `tools/build-edges-flaws.mjs` (`sr3e-comp-edges-flaws`, `sr3e-cc-edges-flaws`), never hand-edited.
- ⚠ **An entry's mechanics are looked up by `system.key`** in the catalogue, not copied onto the item: a custom entry (no key) is sheet-only. A
  situational one (Allergy, Phobia, Adrenaline Surge, Home Ground...) counts only while its **Active** box is ticked.
- **Balance** (SRComp p.16): `origin: 'creation'` entries only; the priority system wants Edges and Flaws to sum to zero (at most five of each, ten in all), Build
  Points no more than 6 either way. `actor.system.edgeFlawMode` says which. Warnings, never refusals.
- **Wired** (50 entries; the first 32 from TODO 432, the rest TODO 434 — see *The hooks of TODO 434* below) through `system.derived.edgeFlaw` (`EdgesFlaws.summarize`, built in `_prepareCharacter`): target numbers in `rollPool` (Aptitude,
  Incompetence, Computer Illiterate, the Social ones, Perceptive/Oblivious, Adrenaline Surge, Allergy, Phobia); Toughness, Resistance to Toxins, Spike Resistance and
  Sensitive Neural Structure in `_postSoakCard`; High and Low Pain Tolerance in the wound modifier; Paraplegic halves the Combat Pool (once, even under a gyro);
  Will to Live adds boxes to the death threshold; Quick Healer in both Healing Tests; Focused Concentration (+1 per sustained spell); Magic Resistance (Spell
  Resistance dice); Natural Hardening (`SR3EActor.hardeningOf`); Cursed Karma (a d6 per Karma Pool point, said on a card, never applied); Exceptional
  Attribute and Infirm (`SR3EActor.racialLimitOf`, and `attributeMaximumOf` for the maximum); Sensitive System (doubles the Essence an install records) and Bio-Rejection (a warning).
  **Everything else is sheet-only and says why** (`why` in the catalogue). Ambidexterity is the CC Edge folded in: `TwoWeapon.ambidexterity` reads **only** the Edge (the old sheet field is retired; see the 0.10.0 migration below).
- **Buying off** (SRComp p.16): a Flaw costs 10 Good Karma per point; the GM approves (a player's click posts a request card with a `.sr-edgeflaw-btn`); Karma goes through
  the Ledger and the Flaw is deleted. **Gained in play**: Hung Out to Dry, Bad Reputation (contact neglect, `SR3EContactRules`) and the insect Queen's Mental
  Flaws (`SR3EInsectHive.queenFalls`) are OFFERED in a dialog the GM confirms; they are added with `origin: 'play'`, so they never disturb the creation balance.
- **Rulings recorded in the catalogue**: Bad Karma is **-5 only** (maintainer, 2026-12-18: the Table's -6 is a misprint, as Nullsheen reads it); the Combat Paralysis table's "4" is -4; "University
  Education" in the intro is the "College Education" of the entry and table; Vehicle Empathy's rule is on SRComp p.32 (-1 Handling); Police Record continues onto p.32 (parole officer, the swap for Hung Out to Dry and the like).

### The hooks of TODO 434 — what each one does (all warn and offer; nothing is applied unasked)
- **Surprise Test** (SR3 p.109): the sheet's **⚡ Surprise** button (`SR3EEdgesFlaws.surpriseTest`, `EdgesFlaws.surpriseTest`): Reaction dice against TN 4, -2 for an ambusher who
  delayed, never below 2; dice and TN editable in the dialog. The result is **remembered** (TODO 440, combat-resolution.md, *Surprise*). **Lightning Reflexes** (+1 Reaction per 2 points, at most 3; the book says Surprise only, *not* Initiative, so the TODO's
  word "Initiative" was read as this), **Combat Paralysis** +2 TN, **Deaf** +4 TN.
- **Perception dialog**: `EdgesFlaws.senseOffers/senseTotal` — Blind +6, Deaf +4 (sound), Night Blindness +2 only in Full Darkness or Minimal Light are ticked; **Color Blind +4 is offered unticked**.
  The vision reminder and ranged window carry the same as a `⚖` note (they do not change the window's numbers). **Night Vision** adds natural low-light in `detectVision` unless the eyes are replaced.
- **Disease**: Resistance to Pathogens (+1 die) and Weak Immune System (-1) ride the Body roll's toxin checkbox, labelled "disease only". **Natural Immunity** is said on a drug/toxin
  resist card whose substance matches the item's target (`immunityNotes`).
- **Focused Concentration**: the sustain limit is **Intelligence + 1, replacing the Sorcery limit** (`EdgesFlaws.sustainLimit`, `SR3EActor.sustainLimit`); shown and warned, never enforced.
- **Matrix**: Codeslinger/Cracker +1 die, Codeblock/Choker -1 die on the subsystem or operation the item's target names (`matrixDice`), on the Orthodox System Test and `rollHackingAction`.
  **Jack Itch** (TODO 435, SRComp pp.28-29): the row's **🧠 Itch** dialog turns minutes jacked in into the itch (`EdgesFlaws.jackItch`: +1 per Willpower minutes, capped at +8 where the frenzy WARNING shows;
  `jackItchFade`: -1 per Willpower ÷ 2 minutes after unjacking), stores it on `system.level` and ticks Active; `tnMod` then adds `level` to every test (`tnValue` `fromLevel`). The minutes are still the GM's clock;
  the +8 frenzy is said, never applied. **Scorched** (`EdgesFlaws.scorched`): Orthodox psychotropic IC offers no Willpower Test (see matrix.md), the monthly shrug-off is dropped; the GM may still roll it.
- **Others**: Water Sprite is a line on Athletics rolls (no swimming rules exist); Vehicle Empathy -1 Handling on the driving dialog; Simsense Vertigo +1 to all tests while Active and **-1 to the Initiative score** (TODO 436: `EdgesFlaws.initiativeMod`, in `rollInitiative`'s base, shown on the card; SRComp p.25); **Combat Paralysis** offers the minimum (base + one per die, every die a 1, `EdgesFlaws.paralysisMinimum`) in a confirm on a combatant's first Initiative roll of a combat (`SR3ECombat.rollInitiative` passes `firstOfCombat` when the combatant has no Initiative yet; SRComp p.22);
  **Daredevil** is tracked through its Active box ("Used this session") and a **🎲 Use the point** button posts a REQUEST card only; its GM-only ✅ (`sr-edgeflaw-btn`, `kind: 'daredevil'`) adds 1 to `system.karmaPool` through the Ledger (reason "Daredevil: …", a 'pool' line) and ticks the box
  (`EdgesFlaws.daredevilGrant`, one a session — SRComp p.29); the result card's GM ↺ (`daredevilUndo`, `daredevilTakeBack`) lowers the Pool by 1 (never below 0) and clears the box. The point is the SESSION's (SRComp p.29, ruled 2026-12-20):
  the GM's **Refresh Karma Pools**, or a cleared "Used this session" box (an `updateItem` hook), takes it off the Pool as a Ledger line (`EdgesFlaws.daredevilSessionEnd`, `SR3EEdgesFlaws.endDaredevilSession`; own writes carry `sr3eDaredevil` so it is not taken twice). The ↺ stays.
- **0.10.0 migrations**: Ambidexterity's old actor field is carried (`legacyAmbidexterity`, via `migrateData`) and becomes the Edge (`AmbidexterityMigration`, `origin:'play'`, odd values up to 2/4/6/8,
  idempotent); the retired **`quality`** item type is converted to `edgeflaw` or dropped only if empty (`QualityMigration`, `SR3EMigrations._convertQualities` via the invalid-document lists).
- **Nullsheen importer** (`scripts/data/nullsheen-edges.mjs`, `NullsheenEdges`): matches by id (with the one alias `good-looking-knows-it`), then name; keeps Nullsheen's cost, the sign set by edge/flaw;
- **What an import brings** (`scripts/data/nullsheen-chargen.mjs`, `NullsheenChargen`; found 2026-12-24 with real exports): the generator leaves `cashSpent` at 0, so `purse` adds up what
  was bought (contacts by the book, SR3 pp.61-62: two Level 1 free, Extra Contact / Friends in High Places pay for theirs) and only SAYS the p.63 leftover rule; `augment` turns an implant's
  or power's `Mods` into real `bonus*` fields and its name's level into the level field (nothing reads the string for those); `foci`; `spell` (`SpellCategories`, the Manipulation subtypes by
  name). Our own export marks its purse `purseIsNet`. ⚠ `repairItem` is the 0.10.0 migration for characters imported before.
  an unmatched entry is a custom `edgeflaw` with a warning. The Notes line is only the fallback.
- **Creation check on import** (TODO 437, `scripts/data/creation-check.mjs`, `CreationCheck`): a card whispered to the importer and the GM, lines `over` / `look` / `skip` ("not checked: …") with
  their page, plus one line of what passed. ⚠ **Warn, never refuse; the check itself changes no number.** It reads the export and the importer's parsed items. Priority tables SR3 p.54; skill cost SR3 p.57; Knowledge INT x 5
  (SR3 p.58), Language INT x 1.5 with overflow into Knowledge (SR3 p.59); Spell Points 25 / 35 (+ bought, max 50) and a magician adept's 6 per Magical Power (MitS p.22); Edges and Flaws SRComp p.16.
  The file's `cgmethod` picks what applies (priority · Sum to Ten may repeat a letter · point-based has no priority budgets · unknown: budgets not checked). Karma spent or an initiation = past creation, no budget lines; Karma only in hand is still checked, with a line saying so.
  ⚠ The generator's `plevel` **2** is the book's table (1 gives less). `NullsheenChargen.augment` also expands its short implant names, keeping `srcgName`.
  **A specialized skill comes in 1 below the points bought** (`NullsheenChargen.baseRating`, SR3 p.57; the maintainer, 2026-12-28): the file holds the points, so 2 gives 1 (3). Bought at 1 stays 1 with a warning. ⚠ Never for our own
  export (`purseIsNet`), whose rating is already the sheet's. The card names each one; the budgets count the points (`ctx.bought`). ⚠ A new limit goes in the pure module, never in the macro (worlds keep old macro copies).
