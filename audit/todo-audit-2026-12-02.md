# TODO audit — 2026-12-02

Every open item in `TODO.md` at main `f94d4d90`, checked against code, packs, tests and `git log`.
Left out: **93** (being closed on main by the coordinator, remainder → 346), **231, 237, 268** (parallel sessions).

Buckets: **a** done (incl. live checks) · **b** built, live check left · **c** partly done · **d** obsolete/superseded · **e** still open.

TESTING.md tick boxes are almost never ticked (760 unticked; only §71 has 4 ticked), so "walked" evidence
comes from TODO.md status prose and commit messages, not from TESTING.md.

The **Decision** column records the maintainer's ruling (filled in after the questions).

## Closable candidates

| N | Title | Bucket | Evidence | Decision |
|---|---|---|---|---|
| 216 | Karma Pool added no dice | a | Fixed in 33032a90 (karma-uses); #220 status: item 4 walked (re-roll ×2, buy, Done on a plain and a weapon roll); `tests/karma-uses.test.mjs`, `tests/e2e/karma.spec.mjs` 3/3 | |
| 289 | Rules digest and lookup | a | cc80ed0c: `.claude/rules-digest.md`, `tools/rules-digest.mjs`, `npm run rules`, `tests/rules-digest.test.mjs`; its follow-ups #290/#291 are ✅ | |
| 316 | Sample-characters guide page | a | de85e379, merged eb86d6fa: `guides/sample-characters.md`, `tests/sample-characters-guide.test.mjs`; no live check applies | |
| 293 | R3R text-layer misreads | d | Superseded by #296 ✅ 2c1a370e (every book's text layer vs OCR, cited pages re-read); `audit/text-layer-check.md` | |
| 104 | Art for the vehicles | d | Superseded by #257 (code-drawn portrait + top-down token for every vehicle/drone: `tools/build-vehicle-art.mjs`, `tests/vehicle-art.test.mjs`, 954715d2) | |
| 11 | Restore the sr3e-macros pack | d | The importer macro is created on `ready` (`scripts/sr3e.js:461-508`); the pack held one macro (item's own note, 16b87d0a) | |
| 267 | Karma for NPCs, Hand of God | b (≈a) | 6d07d3f4/aec684e7; c28cd56c "live checklist walked… all five steps pass"; only step 3 from Player2's seat unwalked | |

## Built — live check left (b)

| N | Title | Evidence | Checks left |
|---|---|---|---|
| 47 | Ready Weapon / Quick Draw | 5486cf1a, `ready-weapon.mjs`, `tests/ready-weapon.test.mjs` | TESTING §40; two-gun quick draw waits on #49 |
| 48 | Action ledger auto-charge | c03025c5, c5a87e9e, `ledger.mjs` | TESTING §40; Take Aim across phases, dual-wield billing (#49) |
| 49 | Hands | fc30f2f0, `hands.mjs`, `tests/hands.test.mjs` | TESTING §40 hands / second gun |
| 265 | Mods on vehicles and drones | ef10b195, 442ec55e, 48a29674, 97f83f5c, 63aced89; be376483 walked §78c | §78 budget unwalked; drones not done |
| 266 | Mods say what they're FOR | b57a8efa, eed4518c, a718187d, 7d8808c6, f6a98d38 | Item's own 9-step Foundry list |
| 276 | Mods installed inside the item | a58977d7; walked §77, §77b–g (55b451a0) | §77h–§77o; APDS half, Delta eye, Player2 read-only; part 6 open |
| 287 | Vehicle and drone design (R3R) | a86bb9a2, 277bf30a, 54b0d723, b413f238, 08b9674f, 984614b3 + 5 test files | TESTING §80, §82 (Create as Player2, re-save offer) |
| 124 | Drug rules | d3d89a21, bc3ec330, e31c6db1, 3 test files | TESTING §39; 7 book-vs-book questions unanswered |
| 297 | Vehicle Designer as a shop | e989af27 | TESTING §86 |
| 178 | Ammo tip colour / magazine art | a5e0debe, `item-icons.mjs:127-144` | Gel clip shows blue pistol magazine; tip-only tint not done |
| 182 | Melee/projectile/thrown/vehicle-weapon icons | a5e0debe, `item-icons.mjs:173-210` | TESTING §42 |
| 257 | Top-down vehicle token art | 12663b97, a54472c9, ae6aae62, c2216141, 954715d2 | Item's steps 1-6 |
| 18 | Structured TN-modifier gear data | f6f2f536, 90929c13, `weapon-accessories.mjs`, gyro/laser tests | TESTING §40; actor-side smartlink by name, cyberarm gyromount, vehicle gyros |
| 127 | Tagged releases with guides | 3ef4bdf2, `release.yml`, tags v0.6.0–v0.9.1 | Maintainer steps 1-3 (Pages source, URL to players, archive sr3-guides) |
| 298 | Web gear designer | b531ed29, 984614b3, 56f1f2b7 | Three 🧪 import blocks |
| 212 | GM undo for a Karma spend | 33032a90, `ledgerRevert` | Undo "Learned <new skill>" (#220) |
| 220 | Test in Foundry: karma-uses | 9c38f4b8, walked 1-11, 13 | 💥 re-roll at TN 7+, held grenade marker, ⏳ row, gear Power Focus, amber "over N", undo learned skill |
| 256 | Cyberlimb mods marked | `mod-markings.mjs`, `modded-buy.mjs:105`, migration `SR3EMigrations.js:579` | TESTING.md:3649; item's "still open" text is stale |
| 260 | Unlinked tokens share wounds | 216fe433, cleanup tool 66efba26 (`SR3ENpcReset.js`) | Two-goon live check; "tool not built" text stale |
| 262 | Meet the contact | db2cfcf3, 546c109c (fixes from play) | 14 boxes |
| 270 | NPCs start loaded | d447a8bb, `npc-ammo.mjs` | 5 boxes |
| 271 | Buy ammo from the gun | af5bd497, `ammo-shop.mjs` | TESTING §73 |
| 272 | Metatype Shift | 88436981, 7868b18b | TESTING §74 |
| 273 | Race-agnostic NPCs | 88436981, `generic-npc.mjs` | TESTING §74 |
| 274 | Core sample characters pack | 33e0a2a7, 4992d489, 0571cc22 | TESTING §75; book inconsistencies for the maintainer |
| 299 | Token senses | merge 24f2749d | Item's 12 steps; TESTING §93 |
| 302 | Print a character sheet | 58513992 | TESTING §88 |
| 304 | Perception Test button | ef37d4d2, 5d124afb | TESTING §89 |
| 305 | Armour tab, web designer | e7b2a20c, 0e557e51, 1efb9477 | TESTING §94 |
| 309 | Train first | b17c579a, d7a4dd40 | No TESTING section yet |
| 313 | Knockdown driven back | efbd9d67 (subject says "TODO 311") | TESTING Knockdown push-back |
| 314 | One Characters compendium | ac67afd0, c8deacf8, migration 0.9.1 | TESTING §99 (shipped in 0.9.1 unwalked) |
| 315 | Blood spirits | 32d533f3, b3c31c3d | TESTING Blood spirits |

## Partly done (c)

| N | Title | Built | Remains |
|---|---|---|---|
| 176 | Guides-state-but-code-doesn't (0.6.1) | Rigger damage (#199), mini-grenade arming | Change Position, Shift Perception, crossbow Str min, ritual sorcery, Tar Pit… |
| 278 | Barrel repair / extension price | eea813b2, c9badf43 interim | Real CC pp.74-78 price; other weapon damage |
| 312 | Insect spirits leftovers | 00d846fe first cut | Queens, hive limits, incubation, free spirits; live pass |
| 130 | Plain implant names | #261 rename | In-play confirmation of name-keyed lookups |
| 179 | Armour icons / mods | 12 armour SVGs | "Mods look wrong" walk — maybe overtaken by 263/266/276 |
| 181 | Firearm icon per class | 19 SVGs | Redraw (MG, LMG, laser, sniper) |
| 183 | Vehicle icons by class/movement/seats | Per-model art (#257/#297) | List icon from movement/seats |
| 187 | Gear descriptions | 5c186514, bbf6decc | mat and mits gear packs; TODO 121 spot-check |
| 307 | Visual host map | Phase 1 a2ae0fe1 | Phase 2 (Orthodox Trigger Steps); TESTING §104 |
| 83 | Little Black Book | b16dd2f1, 0bced5a6, db2cfcf3 | Portraits, Professional Rating in rolls, MJLBB run structure |
| 91 | Core gear that ships nowhere | a6ba7145 | contact/quality/complex_form/summoning docs; audit §6 decisions |
| 92 | Gear audit, other books | `audit/default-books-gear-audit.md` | Row-by-row stat diff per book |
| 117 | Book and page on every doc | 734 filled, ratchet ≤50 | 46 blocked entries need a provenance ruling |
| 7 | Test coverage | `pools.test.mjs`, `tests/e2e/ranged.spec.mjs` | Recoil not covered e2e; "still open" text stale |
| 105 | Rideable passengers | 94cab001 seats | Roster tie, crash/chase pre-fill |
| 300 | Weapon designer shop | catalog, 63 pictures 039618aa | 17 rejected pictures re-roll; TESTING §87 |
| 217 | Ploder's Karma Pool 9 | 3d218466 importer fix | Fix Ploder's numbers on prod |
| 259 | Weapon mod mounts | e0e15d76 field + chip | Fill `mount` from the book's column |
| 320 | Mod descriptions say what they do | 2e650237 | 3 FRA entries; R3R OCR-only figures image check |

## Still open (e)

203, 226 (maintainer: not needed now), 227, 228, 229, 230, 232, 233, 236, 238, 239, 240, 279, 282, 311, 180, 184, 185,
186, 188, 308, 9, 19, 85, 125, 332, 294, 295, 6, 286 (decision made: archive tss/fra/ger, not executed), 190, 196,
204, 209, 219, 269, 303, 306, 310, 317, 318. Each was grepped and log-searched; none has an implementing commit.

## Standing

| 121 | Rules check every version bump | Recurring per release; not closable |
