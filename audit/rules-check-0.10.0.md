# Rules check v0.10.0 — code vs `guides/`, PDFs as authority (TODO 121)

**Status: COMPLETE — all 6397 units of 74 guide pages resolved, and every quote and code location re-verified by `tools/rules-ledger.mjs check`.**

Book text: the OCR text (Shadowrun-OCR). 625 quote(s) matched word by word only (tables in the OCR layout run across rows); `check` lists them as LOOSE.

Generated from `audit/rules-ledger-0.10.0.json`. Regenerate; do not hand-edit. A complete record proves the ledger is
fully evidenced — it does not prove the evidence was read correctly. Every `diverges` and every `unverifiable`
below is the maintainer's to decide.

| Verdict | Units |
| :--- | ---: |
| match | 4492 |
| diverges | 11 |
| guide-differs | 0 |
| not-implemented | 224 |
| unverifiable | 424 |
| no-rule-claim | 1246 |
| unchecked | 0 |

## Code diverges from the book (11)

### gear/ammunition.md#353

Guide: | Barret Model 121 Rnds | 1/2 Ballistic and Barrier Ratings | 6 | rounds | 0.075 | 14/30days | 200¥ | CC p.21 | Custom Barret rounds that work like APDS: half Ballistic armour and barrier rating. |

> "The custom ammunition for the Model 121 costs 200 sport, sniper, assault and shotguns. Rifles use the statistics and nuyen per box of 10 with an Availability and Street lndex equal" — Shadowrun 3e - Cannon Companion.pdf, printed p.21

Code: `packs-src/sr3e-cc-ammunition/barret-model-121-rnds.e63c3e64e0fe3e26.json:17`, `packs-src/sr3e-cc-ammunition/barret-model-121-rnds.e63c3e64e0fe3e26.json:18`, `packs-src/sr3e-cc-ammunition/barret-model-121-rnds.e63c3e64e0fe3e26.json:25`, `packs-src/sr3e-cc-ammunition/barret-model-121-rnds.e63c3e64e0fe3e26.json:26`, `packs-src/sr3e-cc-ammunition/barret-model-121-rnds.e63c3e64e0fe3e26.json:27`, `packs-src/sr3e-cc-ammunition/barret-model-121-rnds.e63c3e64e0fe3e26.json:29`

Conceal 6 and weight 0.075 are not printed anywhere in the book (the text gives only 200¥ per box of 10, Availability and Street Index equal to the rifle, 14/30 days). Damage "1/2 Ballistic and Barrier Ratings" matches the text ("as APDS rounds, with half Ballistic armor and Barrier ratings").

### gear/ammunition.md#356

Guide: | Blowgun Needles (20) | (See Rules) | 8 | rounds | 0.0125 | 2/24hrs | 5¥ | CC p.31 | A pinprick used to deliver toxins; Impact armour counts double against it. |

> "A box of 20 needles or darts can be pur-" — Shadowrun 3e - Cannon Companion.pdf, printed p.31

Code: `packs-src/sr3e-cc-ammunition/blowgun-needles-20.2ea01bfcfd9d63ba.json:17`, `packs-src/sr3e-cc-ammunition/blowgun-needles-20.2ea01bfcfd9d63ba.json:25`, `packs-src/sr3e-cc-ammunition/blowgun-needles-20.2ea01bfcfd9d63ba.json:26`, `packs-src/sr3e-cc-ammunition/blowgun-needles-20.2ea01bfcfd9d63ba.json:27`, `packs-src/sr3e-cc-ammunition/blowgun-needles-20.2ea01bfcfd9d63ba.json:29`

Conceal 8, weight 0.0125 and availability 2/24 hrs are not printed (the text gives only 5 nuyen for a box of 20; the blowgun itself is 4/12 hrs). The 5¥ box of 20 matches.

### gear/ammunition.md#370

Guide: | Dart, Insecticide | Special | 8 | rounds | 0.015 | 4/48hrs | 25¥ | M&M p.113 | A dart of insecticide: hurts creatures with Vulnerability (Insecticides), and is toxic to metahumans in a high dose. |

> "8 -- -- See rules .15 200� 4/48 hrs 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.116
> "Insecticide (per liter) 4/48 hrs 10� 1 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.113

Code: `packs-src/sr3e-mm-ammunition/dart-insecticide.8bddbdf95f45fb07.json:17`, `packs-src/sr3e-mm-ammunition/dart-insecticide.8bddbdf95f45fb07.json:18`, `packs-src/sr3e-mm-ammunition/dart-insecticide.8bddbdf95f45fb07.json:25`, `packs-src/sr3e-mm-ammunition/dart-insecticide.8bddbdf95f45fb07.json:26`, `packs-src/sr3e-mm-ammunition/dart-insecticide.8bddbdf95f45fb07.json:27`, `packs-src/sr3e-mm-ammunition/dart-insecticide.8bddbdf95f45fb07.json:29`

The weight is right now. The 25¥ stays: the book prices insecticide by the liter (10¥) and a dart at 20¥ and gives no dose for a dart, so no figure is printed.

### gear/bioware.md#21

Guide: | Correction (moderate) | Genetech |  | 0.3 | Legal | 6/21 days | 40,000¥ | SOTA 2063 p.26 |  |

> "months 0.2-0.5 60,000M 6/21 days 2 Legal" — Supplements/Shadowrun 3e - State Of The Art 2063 {FanPro10664} [no-text].pdf, printed p.26

Code: `packs-src/sr3e-sota-bioware/correction-moderate.sr3e-bioware-0164.json:11`, `packs-src/sr3e-sota-bioware/correction-moderate.sr3e-bioware-0164.json:13`, `packs-src/sr3e-sota-bioware/correction-moderate.sr3e-bioware-0164.json:12`, `packs-src/sr3e-sota-bioware/correction-moderate.sr3e-bioware-0164.json:16`, `packs-src/sr3e-sota-bioware/correction-moderate.sr3e-bioware-0164.json:19`

Pack cost 40000 and Bio Index 0.3 differ from the printed Genetic Correction row (cost 60,000, Bio Index 0.2-0.5, one row). State of the Art 2063 is a scan with OCR. The scan has no printed footer numbers; printed page = PDF page - 1, fixed by the "Genetech Compatibility, p. 25" cross-reference printed on PDF p.26. The book prints ONE row, Genetic Correction: 6 months, Bio Index 0.2-0.5, 60,000, 6/21 days, Street Index 2, Legal (SOTA 2063 p.26). The pack splits it into four levels (small .2/30,000, moderate .3/40,000, significant .4/50,000, extreme .5/60,000); the per-level split and the 30,000/40,000/50,000 costs are not printed (the text only gives 30,000 as the floor of a restoring therapy and 50,000 as the floor of a whole-body therapy).

### gear/bioware.md#22

Guide: | Correction (significant) | Genetech |  | 0.4 | Legal | 6/21 days | 50,000¥ | SOTA 2063 p.26 |  |

> "months 0.2-0.5 60,000M 6/21 days 2 Legal" — Supplements/Shadowrun 3e - State Of The Art 2063 {FanPro10664} [no-text].pdf, printed p.26

Code: `packs-src/sr3e-sota-bioware/correction-significant.sr3e-bioware-0165.json:11`, `packs-src/sr3e-sota-bioware/correction-significant.sr3e-bioware-0165.json:13`, `packs-src/sr3e-sota-bioware/correction-significant.sr3e-bioware-0165.json:12`, `packs-src/sr3e-sota-bioware/correction-significant.sr3e-bioware-0165.json:16`, `packs-src/sr3e-sota-bioware/correction-significant.sr3e-bioware-0165.json:19`

Pack cost 50000 and Bio Index 0.4 differ from the printed Genetic Correction row (cost 60,000, Bio Index 0.2-0.5, one row). State of the Art 2063 is a scan with OCR. The scan has no printed footer numbers; printed page = PDF page - 1, fixed by the "Genetech Compatibility, p. 25" cross-reference printed on PDF p.26. The book prints ONE row, Genetic Correction: 6 months, Bio Index 0.2-0.5, 60,000, 6/21 days, Street Index 2, Legal (SOTA 2063 p.26). The pack splits it into four levels (small .2/30,000, moderate .3/40,000, significant .4/50,000, extreme .5/60,000); the per-level split and the 30,000/40,000/50,000 costs are not printed (the text only gives 30,000 as the floor of a restoring therapy and 50,000 as the floor of a whole-body therapy).

### gear/bioware.md#23

Guide: | Correction (small) | Genetech |  | 0.2 | Legal | 6/21 days | 30,000¥ | SOTA 2063 p.26 |  |

> "months 0.2-0.5 60,000M 6/21 days 2 Legal" — Supplements/Shadowrun 3e - State Of The Art 2063 {FanPro10664} [no-text].pdf, printed p.26

Code: `packs-src/sr3e-sota-bioware/correction-small.sr3e-bioware-0163.json:11`, `packs-src/sr3e-sota-bioware/correction-small.sr3e-bioware-0163.json:13`, `packs-src/sr3e-sota-bioware/correction-small.sr3e-bioware-0163.json:12`, `packs-src/sr3e-sota-bioware/correction-small.sr3e-bioware-0163.json:16`, `packs-src/sr3e-sota-bioware/correction-small.sr3e-bioware-0163.json:19`

Pack cost 30000 and Bio Index 0.2 differ from the printed Genetic Correction row (cost 60,000, Bio Index 0.2-0.5, one row). State of the Art 2063 is a scan with OCR. The scan has no printed footer numbers; printed page = PDF page - 1, fixed by the "Genetech Compatibility, p. 25" cross-reference printed on PDF p.26. The book prints ONE row, Genetic Correction: 6 months, Bio Index 0.2-0.5, 60,000, 6/21 days, Street Index 2, Legal (SOTA 2063 p.26). The pack splits it into four levels (small .2/30,000, moderate .3/40,000, significant .4/50,000, extreme .5/60,000); the per-level split and the 30,000/40,000/50,000 costs are not printed (the text only gives 30,000 as the floor of a restoring therapy and 50,000 as the floor of a whole-body therapy).

### gear/melee.md#10

Guide: | Chain | WHP | 10 | 1 | (STR)S | 5 | 2/6hrs | 10¥ | CC p.11 | A whip or flail: flexible, with reach and awkward to parry. |

> "similar to a katana, but with a much larg- Chainsaw {linked tO STR) ;" — Shadowrun 3e - Cannon Companion.pdf, printed p.11

Code: `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:11`, `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:12`, `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:13`, `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:14`, `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:15`, `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:16`, `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:19`

Damage (STR)S and Reach 1 as printed. The book prints no weight, availability, cost or Concealability for it; the pack carries 5, 2/6hrs, 10¥, 10. Kept by the maintainer (2026-12-29): the book treats it as an improvised weapon, not shop gear, and a blank would sell at 0¥ and weigh nothing.

### gear/melee.md#11

Guide: | Chainsaw | other | - | 1 | (STR+2)M | 4 | 3/6hrs | 500¥ | CC p.11 | Listed only in the improvised-weapon table. |

> "similar to a katana, but with a much larg- Chainsaw {linked tO STR) ;" — Shadowrun 3e - Cannon Companion.pdf, printed p.11

Code: `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:11`, `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:12`, `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:13`, `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:14`, `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:15`, `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:16`, `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:19`

Damage (STR+2)M and Reach 1 as printed. The book prints no weight, availability or cost for it; the pack carries 4, 3/6hrs, 500¥. Kept by the maintainer (2026-12-29): the book treats it as an improvised weapon, not shop gear, and a blank would sell at 0¥ and weigh nothing.

### gear/vehicle-mods.md#104

Guide: | Rigger Adaptation (Vehicle) |  | 1 | 10kg | Vehicle Facility | 40 hrs/Vehicle B/R(4) | 4/7days | 2,800¥ | SR3 p.306 · R3 p.130 | Lets a rigger with a VCR jump in: the Control Pool and full Reaction and Initiative bonuses. |

> "Deslsn Cost: 35 points Customludon SpedHudons r Arts Cost: 2.BOO�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.130
> "Rigger adaptation consists of a "black box" that translates" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.306

Code: `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:5`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:9`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:10`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:12`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:13`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:14`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:15`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Cost: SR3 p.306 prints rigger adaptation at 2,500¥ (and its table row reads 4/72 hrs); R3 p.130 prints 2,800¥, 4/7 days, 1 CF, 10 kg - the pack (2,800¥, 4/7 days) agrees with R3 and differs from SR3.

### gear/weapon-mods.md#16

Guide: | Gas Vent (Weapon) | Barrel | 1 | (-1) | 0.5 | 2/24hrs | 250¥ | SR3 p.282 | Barrel vents that bleed off recoil: RC equal to its level (II = 2, III = 3, IV = 4). |

> "Gas Vent III Barrel -2 3 .75 2/24 hrs 6,000� 1 Legal" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.282

Code: `packs-src/sr3e-sr3-gear/gas-vent-weapon.a4b62ae9cd2730a3.json:5`, `packs-src/sr3e-sr3-gear/gas-vent-weapon.a4b62ae9cd2730a3.json:36`, `packs-src/sr3e-sr3-gear/gas-vent-weapon.a4b62ae9cd2730a3.json:19`, `packs-src/sr3e-sr3-gear/gas-vent-weapon.a4b62ae9cd2730a3.json:22`, `packs-src/sr3e-sr3-gear/gas-vent-weapon.a4b62ae9cd2730a3.json:23`, `packs-src/sr3e-sr3-gear/gas-vent-weapon.a4b62ae9cd2730a3.json:21`

SR3 p.282 prints Gas Vent II and III only. Level 1 at 250¥ is kept on purpose (maintainer ruling 2026-10-27), and the levels are one item.

### gear/weapon-mods.md#64

Guide: | Stock (Rigid (Weapon) |  | 1 | (-1) | 0.5 | 2/24hrs | 200¥ | CC p.35 | RC 1 for SMG-sized and smaller guns. |

> "Stock Under -1 1 2 2/24 hrs 200� Legal" — Shadowrun 3e - Cannon Companion.pdf, printed p.35

Code: `packs-src/sr3e-cc-gear/stock-rigid-weapon.5ed6acb125da1e25.json:19`, `packs-src/sr3e-cc-gear/stock-rigid-weapon.5ed6acb125da1e25.json:22`, `packs-src/sr3e-cc-gear/stock-rigid-weapon.5ed6acb125da1e25.json:23`, `packs-src/sr3e-cc-gear/stock-rigid-weapon.5ed6acb125da1e25.json:21`, `packs-src/sr3e-cc-gear/stock-rigid-weapon.5ed6acb125da1e25.json:20`, `packs-src/sr3e-cc-gear/stock-rigid-weapon.5ed6acb125da1e25.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Rating: book a dash, pack 1. Conceal -1, weight .5, 2/24 hrs and 200 yen agree. Kept by the maintainer (2026-12-29): the table has a dash, but the text (CC p.34) gives a stock 1 point of recoil compensation, and Rating is where the system reads it.


## Real rules the code does not implement (224)

### hiring/combat-mage.md#3

Guide: {: .fixed }

> "The summoning ritual also requires special ritual materials, available from a talismonger for approximately" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.186

Searched: `/focus addiction|focusAddiction|[Cc]onjuring [Mm]aterials/` — no matches.

Errata callout. Focus addiction is a real MitS rule (printed p.45; the page's footer number is missing from its text layer so it cannot be recorded as evidence) and elemental conjuring materials cost about Force × 1,000¥ (SR3 p.186); neither is implemented. The Scenario C figure checks: 8,000 × 3 × 2 = 48,000.

### hiring/combat-mage.md#9

Guide: | **Ward maintenance** | about **100¥ an hour per magician** | SR3 p.174 |

> "They generally charge around 100 nuyen an hour (per magician)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.174

Searched: `/ward maintenance|maintain(s|ing)? wards|100 nuyen an hour/` — no matches.

### hiring/combat-mage.md#10

Guide: | **Elemental conjuring materials** | **Force × 1,000¥** | SR3 p.186; MitS p.169 |

> "The summoning ritual also requires special ritual materials, available from a talismonger for approximately" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.186

Searched: `/[Cc]onjuring [Mm]aterials|ritual materials/` — no matches.

### hiring/index.md#11

Guide: ### Baseline Shadowrun Payment Table  *(SRComp p.100)*

> "BASELINE SHADOWRUN PAYMENT TABLE" — Shadowrun 3e - Shadowrun Companion {FASA7905} [no-text].pdf, printed p.100

Searched: `/bottom-line fee|baseline.{0,12}payment|Smuggling Run/` — no matches.

The Baseline Shadowrun Payment Table heading. Shadowrun Companion, printed p.100 (PDF p.101 of the scan). The scan is image-only and the OCR loses the shaded fee column, so the heading is the OCR evidence; the 13 rows and fees were read from the page images (SR-OCR/supplements, Shadowrun Companion - Payment and Reward) and the maintainer confirmed them against the book on 2026-09-26. The system has no payment table, so the guide states a book rule the code does not implement.

### hiring/index.md#13

Guide: | Assassination | 5,000¥ |

> "BASELINE SHADOWRUN PAYMENT TABLE" — Shadowrun 3e - Shadowrun Companion {FASA7905} [no-text].pdf, printed p.100

Searched: `/bottom-line fee|baseline.{0,12}payment|Smuggling Run/` — no matches.

Assassination 5,000¥ — a row of the Baseline Shadowrun Payment Table. Shadowrun Companion, printed p.100 (PDF p.101 of the scan). The scan is image-only and the OCR loses the shaded fee column, so the heading is the OCR evidence; the 13 rows and fees were read from the page images (SR-OCR/supplements, Shadowrun Companion - Payment and Reward) and the maintainer confirmed them against the book on 2026-09-26. The system has no payment table, so the guide states a book rule the code does not implement.

### hiring/index.md#51

Guide: | Ward maintenance (freelance or firm) | about 100¥ an hour, per magician | SR3 p.174 |

> "They generally charge around 100 nuyen an hour (per magician)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.174

Searched: `/ward maintenance|maintain(s|ing)? wards|100 nuyen an hour/` — no matches.

### hiring/index.md#52

Guide: | Elemental conjuring materials | Force × 1,000¥ | SR3 p.186; MitS p.169 |

> "The summoning ritual also requires special ritual materials, available from a talismonger for approximately" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.186

Searched: `/[Cc]onjuring [Mm]aterials|ritual materials/` — no matches.

Elemental conjuring materials cost Force × 1,000¥ (SR3 p.186, and the Magical Gear Table on MitS p.169); conjuring materials are not tracked or priced in the system.

### hiring/index.md#71

Guide: | [Combat Mage](combat-mage/) | Security: 200¥ a day; destruction or assassination: 5,000¥ |

> "BASELINE SHADOWRUN PAYMENT TABLE" — Shadowrun 3e - Shadowrun Companion {FASA7905} [no-text].pdf, printed p.100

Searched: `/bottom-line fee|baseline.{0,12}payment|Smuggling Run/` — no matches.

Pairs Combat Mage with the Companion's Security 200¥/day and destruction/assassination 5,000¥ rows; the figures match the table, the pairing itself is the guide's judgement. Shadowrun Companion, printed p.100 (PDF p.101 of the scan). The scan is image-only and the OCR loses the shaded fee column, so the heading is the OCR evidence; the 13 rows and fees were read from the page images (SR-OCR/supplements, Shadowrun Companion - Payment and Reward) and the maintainer confirmed them against the book on 2026-09-26. The system has no payment table, so the guide states a book rule the code does not implement.

### hiring/index.md#73

Guide: | [Physical Adept](physical-adept/) | Bodyguard: 200¥ a day; assassination: 5,000¥ |

> "BASELINE SHADOWRUN PAYMENT TABLE" — Shadowrun 3e - Shadowrun Companion {FASA7905} [no-text].pdf, printed p.100

Searched: `/bottom-line fee|baseline.{0,12}payment|Smuggling Run/` — no matches.

Pairs Physical Adept with the Companion's Bodyguard 200¥/day and assassination 5,000¥ rows; the figures match the table, the pairing itself is the guide's judgement. Shadowrun Companion, printed p.100 (PDF p.101 of the scan). The scan is image-only and the OCR loses the shaded fee column, so the heading is the OCR evidence; the 13 rows and fees were read from the page images (SR-OCR/supplements, Shadowrun Companion - Payment and Reward) and the maintainer confirmed them against the book on 2026-09-26. The system has no payment table, so the guide states a book rule the code does not implement.

### hiring/infiltrator.md#11

Guide: - **Weapon detection**: MAD scanners are rated **1–4** hand-held and **4–9**

> "it makes a Rating (Concealability) Success Test" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "typically has a rating of 1 to 4 for hand-held models and 4 to 9 for architectural versions" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237

Searched: `/MAD detector|MAD scanner|madScan|weaponScan|magnetic anomaly(?! detector - )/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The two Magnetic Anomaly Detector items are in the packs (and, since 0.8.0, their levels in scripts/data/mod-rating-table.mjs) — no code rolls a scanner rating against a weapon's Concealability. The search skips the table's item names ("Magnetic Anomaly Detector - Doorway/Hand-held").

### hiring/shaman.md#8

Guide: | **Ward maintenance** | about **100¥ an hour per magician** | SR3 p.174 |

> "They generally charge around 100 nuyen an hour (per magician)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.174

Searched: `/ward maintenance|maintain(s|ing)? wards|100 nuyen an hour/` — no matches.

### magic/awakened-primer.md#10

Guide: - **Casting** is a Complex Action: roll **Sorcery** plus up to as many

> "No more Spell Pool dice can be used than the number of Sorcery dice allocated to the test" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180

Searched: `/magicDice\s*=\s*Math\.min\([^\n]*sorcery|min\([^\n]*sorceryDice[^\n]*availMagic/` — no matches.

Same two gaps as magic/spellcasting.md #7 and #43: the Spell Pool cap ('no more pool dice than Sorcery dice') and the Object Resistance Table are not implemented. Casting itself is a Complex Action and the Willpower/Body target numbers are.

### magic/awakened-primer.md#44

Guide: - Doing ordinary, non-magical tasks while perceiving (shooting, driving)

> "you suffer a +2 target number modifier" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.172

Searched: `/astral perception[^\n]*\+ ?2|mundane[^\n]*astral/` — no matches.

### magic/awakened-primer.md#49

Guide: - Solid earth blocks astral forms, which is why secure sites are often built

> "The earth is solid on the astral plane, just as it is in the physical world" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.173

Searched: `/solid on the astral|astral[^\n]*(underground|solid earth)/` — no matches.

### magic/awakened-primer.md#53

Guide: | Quickness | **Intelligence** |

> "Astral Quickness equals Intelligence" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.173

Searched: `/astral[^\n]*[Qq]uickness/` — no matches.

Astral Quickness (= Intelligence) has no use in the system: there is no astral dodge or movement roll.

### magic/initiation.md#12

Guide: - A full magician's **first** initiation opens the **metaplanes** of astral

> "Upon a character's first initiation, full magicians receive access to the metaplanes of astral space" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/metaplane/`, `/metaplane/`, `/(open|enter|access|reach)w*[^
]{0,30}metaplane/` — no matches.

No metaplane or astral-quest content exists in the code (the word appears once, in a comment in initiate-astral.mjs).

### magic/initiation.md#72

Guide: | **Quickening** | p.77 | Make a sustained spell permanent without a sustaining focus. |

> "can make any sustained spell permanent with- out need for a sustaining focus" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.77

Searched: `/quickenedSpell|quickeningTime|quickening (test|time)|isQuickened/` — no matches.

### magic/physical-adepts.md#6

Guide: Adepts follow **the somatic way**. They don't cast spells or conjure

> "cannot astrally project, and cannot use astral perception unless it is" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.168
> "they can use Sorcery in astral combat; see p. 174" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.168

Searched: `/hasAstralPerception|canPerceiveAstrally|adeptAstral/`, `/magicType.{0,25}Adept.{0,60}(cast|conjur|project)/` — no matches.

The Adept magic type exists, but nothing in the code stops an adept casting, conjuring or perceiving astrally, nor treats Astral Perception as the only way in (the system warns, it does not refuse).

### magic/physical-adepts.md#11

Guide: - Each power costs Power Points. **Once spent they're gone, and the choice

> "Power Points, once spent, are gone. The adept's choice of powers is permanent." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.168

Searched: `/permanentPowers|lockPowers|powersLocked/` — no matches.

Powers can be added and removed freely on the sheet; permanence is left to the table. The Power Points used/total count is shown (SR3EActorSheet.js:2970).

### magic/physical-adepts.md#16

Guide: **An adept who loses a point of Magic loses a point's worth of powers.**

> "so an adept who loses a Magic point" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.168
> "If a character's Magic Attribute ever drops to 0, he "burns" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.160

Searched: `/removePowersOnMagicLoss|markBurnout|mundaneForever/` — no matches.

The sheet warns when the powers cost more than Magic allows; which powers go is chosen and removed by hand, and nothing marks a burnout at Magic 0.

### magic/physical-adepts.md#20

Guide: | **Astral Perception** | 2 | Normal astral perception (p.171). Never projection. |

> "Adepts with this power follow all the normal rules for astral perception" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.168

Searched: `/hasAstralPerception|canPerceiveAstrally|adeptAstral/` — no matches.

Cost 2 is in the pack; no code reads the power (no Astral Perception gating anywhere).

### magic/physical-adepts.md#28

Guide: | **Improved Sense** | .25 per improvement | A sense the race doesn't have: low-light, thermographic, high- or low-frequency hearing, direction sense, improved scent or taste, flare compensation, sound dampening. Anything cyberware provides except radio and similar technology. No package deals. |

> "Improvements include Low-Light or Thermo-" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.169
> "Unlike cyberware, there are no package deals on cost." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.170

Searched: `/improvedSense/` — no matches.

The fourteen Improved Sense items ship at .25 each, but none has an effect in the code (descriptions only).

### magic/physical-adepts.md#35

Guide: | **Suspended State** | 1 | A meditative state that slows metabolism and bleeding: Willpower (4) Test, with injury modifiers, read like the Hibernate spell (p.194). Switches on by itself if the adept falls unconscious from a Deadly physical wound. |

> "To use Suspended State, roll your Willpower against a target number of 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.171
> "the power automatically activates." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.171

Searched: `/suspendedState|hibernate/`, `/suspendedState|hibernate/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`), `/suspendedState|hibernate/` — no matches.

Cost 1 is in the pack; nothing resolves the power.

### magic/physical-adepts.md#78

Guide: | **Blind Fighting** | .5 | The visibility modifier for blind fire or full darkness becomes +4. |

> "function more effectively without sight. Blind fighting reduces" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.149

Searched: `/blindFighting|adept.{0,30}blind fighting/` — no matches.

Cost .5 is in the pack; no code applies the +4 visibility.

### magic/physical-adepts.md#80

Guide: | **Delay Damage** | 1 (obvious) or 2 (silent) | An unarmed hit's damage is held in the target's aura and lands at a time the adept chooses, within 24 hours. The adept sustains it at +2 to all tests. |

> "The delay damage power allows an adept to inflict dam-" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.149

Searched: `/delayDamage|delayedDamage/` — no matches.

Costs 1 / 2 are in the pack (two items); the delayed-damage mechanic is not coded.

### magic/physical-adepts.md#81

Guide: | **Distance Strike** | 2 | An unarmed attack at range, up to Magic in meters. The target defends as against a ranged attack. |

> "This power allows an adept to "transmit" an unarmed" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.149

Searched: `/distance.?strike/` — no matches.

Cost 2 is in the pack; not coded.

### magic/physical-adepts.md#82

Guide: | **Empathic Sense** | .5 | Perception (4) Test to read the emotions of people the adept can see, using the Assensing Table. |

> "Empathic sense grants a limited form of magical aware-" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.150

Searched: `/empathic.?sense/` — no matches.

Cost .5 is in the pack; not coded.

### magic/physical-adepts.md#84

Guide: | **Freefall** | .25 per level | Fall 2 meters per level without injury. |

> "For each level of freefall, an adept can fall a distance of 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.150

Searched: `/freefallLevel|adeptFreefall/` — no matches.

Cost .25 per level is in the pack; the 2 m per level is only a sheet note (config.js freefall note).

### magic/physical-adepts.md#87

Guide: | **Magic Sense** | .5 | Sense magic within Magic × 5 meters, read with the Detection Spell Table. |

> "The magic sense power allows an adept to sense magical" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.150

Searched: `/magic.?sense/` — no matches.

Cost .5 is in the pack; not coded.

### magic/physical-adepts.md#88

Guide: | **Missile Mastery** | 1 | Pens and credsticks become thrown weapons, (Strength ÷ 2, round down)L. +2 Power to real throwing weapons. |

> "An adept with missile mastery has such a highly devel-" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.150

Searched: `/missile.?mastery/` — no matches.

Cost 1 is in the pack; not coded.

### magic/physical-adepts.md#89

Guide: | **Nerve Strike** | 1 | An unarmed attack at TN 4 + the target's Impact armor. Every 2 net successes cost the target 1 Quickness instead of doing damage. |

> "Nerve strike allows an adept to inflict damage that affects" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.150

Searched: `/nerve.?strike/` — no matches.

Cost 1 is in the pack; not coded.

### magic/physical-adepts.md#90

Guide: | **Quick Draw** | .5 | The pistol quick-draw rule (SR3 p.107) for any weapon, with a Reaction (4) Test. |

> "The quick draw power allows an adept to use the quick-" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.151

Searched: `/quick.?draw.{0,40}adept|adept.{0,40}quick.?draw/` — no matches.

Cost .5 is in the pack; the pistol quick-draw rule exists (ready-weapon.mjs) but nothing lets the power extend it to other weapons.

### magic/physical-adepts.md#94

Guide: | **Smashing Blow** | 1 | Unarmed Combat (4) Test; add the successes to Strength and compare with the Barrier Rating (SR3 p.124). |

> "The adept makes an Unarmed Combat Test against a Target" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.151

Searched: `/smashing.?blow/` — no matches.

Cost 1 is in the pack; not coded (the Barrier Damage tool exists but is separate).

### magic/physical-adepts.md#97

Guide: | **Traceless Walk** | .5 | Leave no tracks on snow, sand or paper, make no footstep noise (+4 to hearing Perception), and don't trip pressure sensors. |

> "An adept with the traceless walk power can move over" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.151

Searched: `/tracelessWalk/` — no matches.

Cost .5 is in the pack; not coded.

### magic/spellcasting.md#7

Guide: | **Caster** | **Sorcery** + Spell Pool (no more pool dice than Sorcery dice) | The target's attribute, or the spell's listed TN | Step 3 |

> "No more Spell Pool dice can be used than the number of Sorcery dice allocated to the test" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180

Searched: `/magicDice\s*=\s*Math\.min\([^\n]*sorcery|min\([^\n]*sorceryDice[^\n]*availMagic/` — no matches.

Sorcery + Spell Pool against the target's attribute is implemented; the cap 'no more Spell Pool dice than Sorcery dice' is not — `_promptMagicPool(actor, availMagic)` offers everything available (SR3EItem.js:4548-4568).

### magic/spellcasting.md#28

Guide: - **How many Sorcery dice** go into this spell, and how many **Spell Pool**

> "No more Spell Pool dice can be used than the number of Sorcery dice allocated to the test" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180

Searched: `/magicDice\s*=\s*Math\.min\([^\n]*sorcery|min\([^\n]*sorceryDice[^\n]*availMagic/` — no matches.

### magic/spellcasting.md#33

Guide: - You must **see** the target, and be **on the same plane** (physical or

> "An opaque barrier prevents the caster from seeing the target" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.182
> "prevents the caster from casting spells on that target" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.181

Searched: `/lineOfSight|hasLineOfSight|canSee\(|opaque/` — no matches.

Line of sight, plane, glass and opaque barriers are the GM's call: targets are picked from a list or found by radius, with no sight or barrier check.

### magic/spellcasting.md#34

Guide: - **Glass** doesn't stop most spells, because the effect happens at the

> "An opaque barrier prevents the caster from seeing the target" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.182
> "prevents the caster from casting spells on that target" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.181

Searched: `/lineOfSight|hasLineOfSight|canSee\(|opaque/` — no matches.

Line of sight, plane, glass and opaque barriers are the GM's call: targets are picked from a list or found by radius, with no sight or barrier check.

### magic/spellcasting.md#35

Guide: - **Touch-range spells** skip cover and visibility modifiers, but you must

> "One net success is sufficient for the caster to touch the target" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178
> "Spells with a range of touch are not subject to cover or visibility modifiers" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.183

Searched: `/touch[^\n]*unarmed|unarmed[^\n]*touch|touch attack/` — no matches.

### magic/spellcasting.md#36

Guide: - **From the astral**, you can only cast **mana** spells, and only at astral

> "Astral targets (including dual beings) can only be affected by mana spells" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.182

Searched: `/astral targets? (can|may) only|only mana spells/` — no matches.

### magic/spellcasting.md#56

Guide: - **An astral barrier** you're casting across, such as a ward, hermetic

> "An astral barrier--such as a hermetic circle, shamanic lodge or ward--adds its Force to the target number of any spells cast across its boundaries" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.183

Searched: `/castAcrossBarrier|acrossBarrierTN|spellBarrierTN/` — no matches.

Added only for Detection spells (a tick in the cast dialog). Wards, circles and lodges are known on the map now, but their Force is not added to a spell cast across them; the GM adds it by hand.

### magic/spellcasting.md#61

Guide: - **Detection spells:** the GM rolls in secret. On all 1s, the GM gives you

> "On a roll of all ones, the gamemaster lies, giving the caster or target misleading or false information" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.182

Searched: `/gamemaster lies|false information/` — no matches.

### magic/spellcasting.md#71

Guide: - They can protect up to **their Sorcery rating** in subjects, all within

> "within a distance equal to the caster's Magic Attribute x 100 meters, can be protected" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.183
> "A character can protect a maximum number of subjects equal to their Sorcery Skill Rating" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.183

Searched: `/protected subjects?|protectedIds|subjects? protected|Magic Attribute x 100/` — no matches.

A mage's Spell Defense pool is one total for the Combat Turn. Who is protected, the Sorcery-rating limit on subjects, the Magic × 100 m range and the same-plane condition are not recorded; every defender with a pool is offered a Counterspelling roll against any spell.

### magic/spellcasting.md#95

Guide: Glass and walls **do** block elemental spells, which have to break through

> "it is impeded by physical obstructions like glass and other barriers" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.182
> "Targets hidden behind a wall within the radius of a Fireball spell will still get cooked" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.182

Searched: `/impeded by|firing through barriers|glass[^\n]*(block|stop)/` — no matches.

Elemental spells are not blocked by glass or walls in the code: nothing checks obstructions. (Everyone the area picks up is a target, which happens to match the 'hidden targets still get hit' half.)

### magic/spellcasting.md#123

Guide: | **Permanent (P)** | Must be sustained for a base time, then becomes permanent. Sorcery successes can be spent dividing that time instead of on the effect. |

> "Divide the base time by the number of successes allocated to determine how long the spell has to be sustained" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178

Searched: `/permanentBase|Permanent Spell Base Time|divide the base time/` — no matches.

The Permanent Spell Base Time table exists only inside the healing flow (SR3EHealing.js:72); a permanent spell cast through the Sorcery flow gets no base time, and successes cannot be allocated to divide it.

### magic/spellcasting.md#129

Guide: - An **Exclusive Action** means dropping every sustained spell first.

> "a character must drop any sustained spells" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178

Searched: `/must drop (any|every|all) sustained|dropAllSustained|exclusiveDrop/` — no matches.

Still absent: nothing drops sustained spells when an Exclusive Action is taken. 0.7.0's spell-limit warning (spell-limits.mjs castWarnings) names casting an exclusive-limited spell as an Exclusive Action but does not drop or mention sustained spells; dropSustained is the sheet's manual one-spell drop.

### magic/spells.md#8

Guide: | **Type** | **M** (mana) or **P** (physical) | Physical spells affect physical properties, and **only they affect non-living objects**. Mana spells affect minds, spirits, life force and magic, and **only they affect astral forms** *(SR3 p.178)*. |

> "Physical spells affect the physical properties of a target." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178
> "Only physical spells affect non-living objects." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178
> "mana spells affect astral forms" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178

Searched: `/spellType[^\n]{0,40}(isAstral|astralMode)/` — no matches.

Checked for vehicles only: a mana spell aimed at one is warned about, or skips it in an area. Against walls and objects, and a physical spell against an astral form, nothing is said.

### magic/spells.md#12

Guide: **Range.** Most spells are **line of sight**: if the caster can see the

> "One net success is sufficient for the caster to touch the target" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178
> "Area spells affect all valid targets within the radius of effect, friend and foe alike (including th" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.181

Searched: `/touch[^\n]*unarmed|unarmed[^\n]*touch|touch attack/` — no matches.

Line of sight, area radius = Magic and the caster being hit are coded. The touch attack (Unarmed Combat at -1, one net success) is not.

### magic/spells.md#117

Guide: Illusions can't do lasting harm. **Mana** illusions fool minds, not

> "If the observer generates equal or more successes in a Resistance Test, then the observer determines" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.195
> "Mana illusions are resisted by Willpower, while physical illusions are resisted by Intelligence." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.195
> "All indirect illusions are resisted by Intelligence." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.195

Searched: `/seeThrough|illusionResist|illusion(Test|Success)/` — no matches.

The pack carries W or I as each illusion's target so the resisting attribute follows from the spell record, but the rule that equal or more successes sees through the illusion has no code: an illusion is cast and resisted like any other spell and nothing marks it penetrated.

### rules/combat.md#130

Guide: 2. **Sorcery Test**: Sorcery dice plus up to an equal number of **Spell

> "No more Spell Pool dice can be added to the test than the Sorcery dice allocated" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.182
> "Consult the Object Resistance Table for examples of objects and materials" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.182

Searched: `/magicDice\s*=\s*Math\.min\([^\n]*sorcery|min\([^\n]*sorceryDice[^\n]*availMagic/` — no matches.

Implemented from this unit: the Sorcery Test against the target's Willpower (mana) or Body (physical), the Object Resistance Table for a vehicle or Analyze Device target (0.7.0, 742bb050), and the all-ones glitch adding +2 to the Drain TN. Not implemented: the cap "no more Spell Pool dice than Sorcery dice allocated" - the prompt offers everything available (SR3EItem.js _promptMagicPool). Loose objects cannot be targeted.

### rules/combat.md#158

Guide: - **Vehicle Damage Resistance**: vehicle Body plus Control Pool dice up to

> "plus any available Control Pool dice up to the character's Driving Skill Rating" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.149
> "Riggers may attempt to dodge any ranged combat attack using Control Pool instead of Combat Pool dice" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.149

Searched: `/riggers? (may|can) dodge|controlPool[^\n]*(dodge|soak)|(dodge|soak)[^\n]*controlPool/` — no matches.

A vehicle target rolls no Control Pool dice on its Damage Resistance Test (the soak card's pool is forced to 0 for vehicles, SR3EActor.js:8300) and vehicles never dodge, so a rigger's Control Pool dodge against Handling does not exist.

### rules/decking-defragged.md#29

Guide: Tortoise adds **+2 TN** to every Matrix test and cybercombat roll. Only VR-Hot gets true Matrix

> "Tortoise users add +2 to the TN for all tests to" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.10

Searched: `/TRM.{0,80}\+ ?2|tortoiseTN|tnModifier/` — no matches.

User-mode Initiative is modelled (SR3EActor.js:10508); the Tortoise +2 TN is only a description in config (CF matrixUserModes.tnModifier), never added to a roll.

### rules/decking-defragged.md#31

Guide: Four Intelligence-linked skills cover the Matrix: **Computer** (legitimate use — logons, moving

> "This skill is essential to any character who needs" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.11
> "opposed by the host's Sys/Sec rating. Failing to" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.11

Searched: `/Default: Electronics|defaultsFrom|defaultFrom/` — no matches.

The four skills exist, linked to Intelligence (config.js:153-156); the MDF default chain (Computer from Electronics, the rest from Computer) is not encoded — defaulting runs the generic Default Table.

### rules/decking-defragged.md#35

Guide: **Response** on a deck is the Matrix's version of wired reflexes: each point adds **+2 Reaction**

> "Response cannot exceed the deck's MPCP rating/3" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.14
> "available to the decker while operating in VR-Hot" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.14

Searched: `/responseMax|response.{0,40}Math\.floor|maxResponse/` — no matches.

Response adds +2 Reaction and +1D6 only in VR-Hot (SR3EActor.js, the VR-Hot initiative branch); the cap of ⌊MPCP ÷ 3⌋ (minimum 1) is not checked — the deck item takes any Response.

### rules/decking-defragged.md#39

Guide: | Aztlan | 8 | Orange (3) |

> "RTG SYS/SEC TABLE Aztlan 8 Orange (3)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.15

Searched: `/Aztlan|Tsimshian|California Free State/` — no matches.

The RTG Sys/Sec Table is not shipped; the GM enters a grid as a host actor.

### rules/decking-defragged.md#40

Guide: | California Free State | 6 | Green (2) |

> "California Free State 6 Green (2)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.15

Searched: `/Aztlan|Tsimshian|California Free State/` — no matches.

The RTG Sys/Sec Table is not shipped; the GM enters a grid as a host actor.

### rules/decking-defragged.md#41

Guide: | CAS | 6 | Green (2) |

> "RTG SYS/SEC TABLE CAS 6 Green (2)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.15

Searched: `/Aztlan|Tsimshian|California Free State/` — no matches.

Guide corrected in 0.6.3 (e06c95f7); it was guide-differs in this check. The RTG table is not shipped; the GM enters a grid as a host actor.

### rules/decking-defragged.md#42

Guide: | Québec | 6 | Green (2) |

> "RTG SYS/SEC TABLE RTG SYSTEM RATING" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.15

Searched: `/Aztlan|Tsimshian|California Free State/` — no matches.

The RTG Sys/Sec Table is not shipped; the GM enters a grid as a host actor. Québec 6 / Green (2) read from the page image (the OCR drops the accent line).

### rules/decking-defragged.md#43

Guide: | Tir Tairngire | 7 | Orange (3) |

> "SYSTEM SECURITY RATING TIER" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.15

Searched: `/Aztlan|Tsimshian|California Free State/` — no matches.

The RTG Sys/Sec Table is not shipped; the GM enters a grid as a host actor. Tir Tairngire 7 / Orange (3) read from the page image.

### rules/decking-defragged.md#44

Guide: | Tsimshian | 8 | Orange (3) |

> "RTG SYSTEM SECURITY RATING TIER" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.15

Searched: `/Aztlan|Tsimshian|California Free State/` — no matches.

The RTG Sys/Sec Table is not shipped; the GM enters a grid as a host actor. Tsimshian 8 / Orange (3) read from the page image.

### rules/decking-defragged.md#45

Guide: | UCAS | 6 | Green (2) |

> "Aztlan 8 Orange (3) California Free State 6 Green (2)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.15

Searched: `/Aztlan|Tsimshian|California Free State/` — no matches.

The RTG Sys/Sec Table is not shipped; the GM enters a grid as a host actor. UCAS 6 / Green (2) read from the page image.

### rules/decking-defragged.md#46

Guide: *(MDF p.15 — a partial list; the book covers every North American and several overseas grids.)*

> "Aztlan 8 Orange (3) California Free State 6 Green (2)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.15

Searched: `/Aztlan|Tsimshian|California Free State/` — no matches.

Citation for the table above.

### rules/decking-defragged.md#60

Guide: | Boot Utility | Computer vs Utility Rating | | |

> "This prompt allows the user to load or overwrite a" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.16

Searched: `/Crack Protections|Scrub Datastream|Jam Signal|Toggle Visibility|Search and Render/` — no matches.

Programs are loaded into slots by drag and drop, with no roll; the Boot Utility test is not modelled.

### rules/decking-defragged.md#61

Guide: | Configure Protections | Computer vs System Rating | | |

> "This prompt targets an icon (usually a datafile or" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.16

Searched: `/Crack Protections|Scrub Datastream|Jam Signal|Toggle Visibility|Search and Render/` — no matches.

The general prompts other than Access Node are not in the system's prompt list (SR3EHostSheet.js); cybercombat has its own button.

### rules/decking-defragged.md#62

Guide: | Crack Protections | Passcode/Hacking vs Sys/Sec of the protection | ✗ | |

> "disable a Databomb, respectively. Failing this test" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.16

Searched: `/Crack Protections|Scrub Datastream|Jam Signal|Toggle Visibility|Search and Render/` — no matches.

Guide corrected in 0.6.3 (e06c95f7); it was guide-differs in this check. The prompt is not in the system's list.

### rules/decking-defragged.md#63

Guide: | Jam Signal | Computer vs System Rating | | |

> "This prompt targets a Visible icon, filling its PAN" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.16

Searched: `/Crack Protections|Scrub Datastream|Jam Signal|Toggle Visibility|Search and Render/` — no matches.

The general prompts other than Access Node are not in the system's prompt list (SR3EHostSheet.js); cybercombat has its own button.

### rules/decking-defragged.md#64

Guide: | Jump Grid/Host | Computer vs System Rating | | |

> "This prompt allows the user to jump from their" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.16

Searched: `/Crack Protections|Scrub Datastream|Jam Signal|Toggle Visibility|Search and Render/` — no matches.

The general prompts other than Access Node are not in the system's prompt list (SR3EHostSheet.js); cybercombat has its own button.

### rules/decking-defragged.md#65

Guide: | Logon to System | Computer vs System Rating | | |

> "This prompt connects users to their Regional" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.17

Searched: `/Crack Protections|Scrub Datastream|Jam Signal|Toggle Visibility|Search and Render/` — no matches.

Logging on is the User Mode button and host choice, with no roll.

### rules/decking-defragged.md#66

Guide: | Repair an Icon | Computer vs System Rating | | |

> "This prompt repairs Overload Damage dealt to a" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.17

Searched: `/Crack Protections|Scrub Datastream|Jam Signal|Toggle Visibility|Search and Render/` — no matches.

The general prompts other than Access Node are not in the system's prompt list (SR3EHostSheet.js); cybercombat has its own button.

### rules/decking-defragged.md#67

Guide: | Scrub Datastream | Hacking vs Sys/Sec | ✗ | |

> "This prompt allows the user to clean up the digital" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.17

Searched: `/Crack Protections|Scrub Datastream|Jam Signal|Toggle Visibility|Search and Render/` — no matches.

The general prompts other than Access Node are not in the system's prompt list (SR3EHostSheet.js); cybercombat has its own button.

### rules/decking-defragged.md#68

Guide: | Search and Render | Computer vs System Rating | | |

> "This prompt allows the user to inspect their virtual" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.17

Searched: `/Crack Protections|Scrub Datastream|Jam Signal|Toggle Visibility|Search and Render/` — no matches.

The general prompts other than Access Node are not in the system's prompt list (SR3EHostSheet.js); cybercombat has its own button.

### rules/decking-defragged.md#69

Guide: | Send Transmission | Computer vs System Rating | | |

> "This prompt allows the user to transmit and/" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.17

Searched: `/Crack Protections|Scrub Datastream|Jam Signal|Toggle Visibility|Search and Render/` — no matches.

The general prompts other than Access Node are not in the system's prompt list (SR3EHostSheet.js); cybercombat has its own button.

### rules/decking-defragged.md#70

Guide: | Terminate Session | Computer vs 4 (Willpower vs 10 if Link-Locked) | | |

> "A single success on a basic Computer test is all that's" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.17

Searched: `/Crack Protections|Scrub Datastream|Jam Signal|Toggle Visibility|Search and Render/` — no matches.

The general prompts other than Access Node are not in the system's prompt list (SR3EHostSheet.js); cybercombat has its own button.

### rules/decking-defragged.md#71

Guide: | Toggle Visibility | Computer vs System Rating | | |

> "Utilizing this prompt allows the user to toggle" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.17

Searched: `/Crack Protections|Scrub Datastream|Jam Signal|Toggle Visibility|Search and Render/` — no matches.

The general prompts other than Access Node are not in the system's prompt list (SR3EHostSheet.js); cybercombat has its own button.

### rules/decking-defragged.md#103

Guide: | Hardlined via a datajack or trodes | −2 |

> "Hardlined via a datajack or trodes -2" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.15

Searched: `/hardline|Hardlined|datajack.{0,30}-2/` — no matches.

The Sys/Sec modifiers are typed into the TN by hand; none is applied automatically.

### rules/decking-defragged.md#104

Guide: | Operating from a Tortoise Terminal | +2 |

> "Operating in a Tortoise Terminal +2" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.15

Searched: `/TRM.{0,80}\+ ?2|tortoiseTN|tnModifier/` — no matches.

See #29.

### rules/decking-defragged.md#105

Guide: | Maintaining real-time contact with people outside the Matrix | +1 |

> "Maintaining real-time communication with meat world associates +1" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.15

Searched: `/realTime|meatWorldContact|real-time/` — no matches.

Not applied automatically.

### rules/decking-defragged.md#140

Guide: - You're also rattled for the next 10 minutes — everything you do carries a **+2 TN** penalty

> "The user applies a +2 to all target" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.27
> "numbers for the next 10 minutes. In" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.27

Searched: `/next 10 minutes|dumpshockDisorient|mdfDisorient/` — no matches.

The Defragged dump shock card states no +2 for ten minutes (the rigger card states its own p.156 disorientation).

### rules/decking.md#12

Guide: Outside combat, a decker's number of actions per turn comes from their Reaction divided by 10

> "Initiative. Instead, divide the decker's Reaction Attribute (aug-" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.209
> "enhancements that increase the Reaction Attribute of a deck-" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.223

Searched: `/nonCombatActions|actionsPerTurn|Reaction.{0,30}/ ?10/` — no matches.

Cybercombat Initiative is implemented (base Reaction + 2 per Response Increase, 1 + Response dice, physical boosts excluded: SR3EActor.js:10549). The non-combat action count (Reaction ÷ 10, round up) and the −1D6 for talking to the physical world are not.

### rules/decking.md#27

Guide: | Analyze Host | Control | Analyze | Complex |

> "Analyze Host Test: Control Utility: Analyze Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.215

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#28

Guide: | Analyze IC | Control | Analyze | Free |

> "Analyze IC Test: Control Utility: Analyze Action: Free" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.215

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#29

Guide: | Analyze Icon | Control | Analyze | Free |

> "Analyze Icon Test: Control Utility: Analyze Action: Free" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.215

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#30

Guide: | Analyze Security | Control | Analyze | Simple |

> "Analyze Security Test: Control Utility: Analyze Action: Simple" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.215

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#31

Guide: | Analyze Subsystem | Targeted subsystem | Analyze | Simple |

> "Analyze Subsystem Test: Targeted Subsystem Utility: Analyze Action: Simple" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.215

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#32

Guide: | Control Slave | Slave | Spoof | Complex |

> "Control Slave Test: Slave Utility: Spoof Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.215

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#33

Guide: | Decrypt Access | Access | Decrypt | Simple |

> "Decrypt Access Test: Access Utility: Decrypt Action: Simple" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.216

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#34

Guide: | Decrypt File | Files | Decrypt | Simple |

> "Decrypt File Test: Files Utility: Decrypt Action: Simple" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.216

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#35

Guide: | Decrypt Slave | Slave | Decrypt | Simple |

> "Decrypt Slave Test: Slave Utility: Decrypt Action: Simple" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.216

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#36

Guide: | Download Data | Files | Read/Write | Simple |

> "Download Data Test: Files Utility: Read/Write Action: Simple" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.216

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#37

Guide: | Edit File | Files | Read/Write | Simple |

> "Edit File Test: Files Utility: Read/Write Action: Simple" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.216

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#38

Guide: | Edit Slave | Slave | Spoof | Complex |

> "Edit Slave Test: Slave Utilities: Spoof Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.216

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#39

Guide: | Graceful Logoff | Access | Deception | Complex |

> "Graceful Logoff Test: Access Utility: Deception Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.217

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#40

Guide: | Locate Access Node | Index | Browse | Complex |

> "Locate Access Node Test: Index Utility: Browse Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.217

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#41

Guide: | Locate Decker | Index | Scanner | Complex |

> "Locate Decker Test: Index Utility: Scanner Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.217

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#42

Guide: | Locate File | Index | Browse | Complex |

> "Locate File Test: Index Utility: Browse Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.217

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#43

Guide: | Locate IC | Index | Analyze | Complex |

> "Locate IC Test: Index Utility: Analyze Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.217

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#44

Guide: | Locate Slave | Index | Browse | Complex |

> "Locate Slave Test: Index Utility: Browse Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.217

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#45

Guide: | Logon to Host | Access | Deception | Complex |

> "Test: Access Utility: Deception Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.217

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#46

Guide: | Logon to LTG | Access | Deception | Complex |

> "Test: Access Utility: Deception Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.218

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#47

Guide: | Logon to RTG | Access | Deception | Complex |

> "Test: Access Utility: Deception Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.218

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#48

Guide: | Make Comcall | Files | Commlink | Complex |

> "Make Comcall Test: Files Utility: Commlink Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.218

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#49

Guide: | Monitor Slave | Slave | Spoof | Simple |

> "Monitor Slave Test: Slave Utility: Spoof Action: Simple" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.218

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#50

Guide: | Null Operation | Control | Deception | Complex |

> "Null Operation Test: Control Utility: Deception Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.218

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#51

Guide: | Swap Memory | — | — | Simple |

> "Swap Memory Test: None Utility: None Action: Simple" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.219

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#52

Guide: | Tap Comcall | (special) | Commlink | Complex |

> "Tap Comcall Test: Special Utility: Commlink Action: Complex" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.219

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#53

Guide: | Upload Data | Files | Read/Write | Simple |

> "Upload Data Test: Files Utility: Read/Write Action: Simple" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.219

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The System Test offers the five subsystems and a free-text action name; the book's per-operation list (which subsystem, which utility, which action) is not encoded — the player picks the subsystem and adjusts the TN for the utility.

### rules/decking.md#54

Guide: A few in words: **Logon to Host/LTG/RTG** get you into a host or grid and start your security

> "A decker may have to repeat an interrogation operation" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.214
> "Action to maintain the operation each Initiative Pass. If he fails" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.215
> "Matrix or jacks out without performing a" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.227

Searched: `/Analyze Host|Locate Access Node|Graceful Logoff|Logon to LTG|Decrypt Slave/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

Interrogations, ongoing and monitored operations are described correctly; none is tracked by the system (see the operations note on #27).

### rules/decking.md#112

Guide: On a character or NPC's **Matrix** tab under the Orthodox ruleset, your cyberdeck's stats live

> "exceed the MPCP Rating, and the maximum value for utility" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.206

Searched: `/Exceeds MPCP \(|single persona|persona program exceeds|> mccp\b/` — no matches.

The sheet warns when the persona total exceeds MPCP × 3 (SR3EActorSheet.js:2236) but not when one program exceeds MPCP, which the guide says it does. Hacking Pool, Detection Factor and Matrix Initiative are computed as the book says.

### rules/drones.md#8

Guide: - It needs a datajack system only if a rigger means to jack into it

> "A drone must be adapted for rigger control (however, it" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.154

Searched: `/requiresDatajack|needsDatajack|hasDatajack/` — no matches.

A Datajack Port vehicle mod can be bought (designer and pack), but nothing requires one to jack in: the rule that it is needed only for a physical jack-in is not checked.

### rules/drones.md#27

Guide: ### Range  *(SR3 p.136–137)*

> "Flux Rating and Range The range for any electronic trans-" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.137

Searched: `/\.fluxRange/` — no matches.

The Flux-to-range table is carried as data (config.js electronicWarfare.fluxRange) but nothing reads it: no range is ever computed or checked.

### rules/drones.md#40

Guide: | 10+ | (2 × Flux) + 10 km |

> "10+ (2 x Flux) + 10 km ated by a standard Flux Rating. The modi-" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.137

Searched: `/2 ?\* ?\w*flux|flux\w* ?\* ?2/`, `/\.fluxRange/` — no matches.

The 10+ formula appears only in a comment beside the fluxRange array; no code computes it.

### rules/drones.md#48

Guide: > **The book's example** *(SR3 p.137–138)*: Josie's deck has a signal

> "her deck transmitter is 8, calculated as follows." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.138
> "This effective Flux Rating gives Josie's Dalmatian an 8-" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.138

Searched: `/\.fluxRange/` — no matches.

The guide's arithmetic agrees with the book (6 + 4 - 0.5 - 1.5 = 8, Flux 8 = 20 km on the Flux Range Table); the system just has no calculator for it.

### rules/drones.md#51

Guide: ## A rigger's actions with a deck  *(SR3 p.156–157)*

> "The following list describes actions a rigger can perform" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.156

Searched: `/Activate/Deactivate Sensors|Perform the Same Free Action|Return to Captain/` — no matches.

No drone-action list: only "Fire a Weapon System" (Complex, row 62) and the generic Observe in Detail (Simple) are charged by the action ledger; every other row below is not modelled.

### rules/drones.md#53

Guide: | Turn one drone's sensors, or its ECM/ECCM, on or off (from the next Combat Turn) | ✓ | | |

> "Activate/Deactivate Sensors: A rigger may activate or deactivate sensors for a single drone." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.156

Searched: `/Activate/Deactivate Sensors|activateSensors|toggleSensors/` — no matches.

### rules/drones.md#56

Guide: | Observe casually through one drone | ✓ | | |

> "Observe: A rigger may casually observe through one" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Searched: `/casually observe|observeThrough/` — no matches.

### rules/drones.md#57

Guide: | Delay an action, or speak a word | ✓ | | |

> "Delay Action: Riggers can delay actions per standard" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157
> "Speak a Word: Riggers may take this action per standard" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Searched: `/speak a word|delay action|delayAction/` — no matches.

### rules/drones.md#60

Guide: | Do the same Free Action on several drones at once (captain's chair) | | ✓ | |

> "Perform the Same Free Action on Multiple Drones: A" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Searched: `/Perform the Same Free Action/` — no matches.

### rules/drones.md#61

Guide: | Jump into a primary drone, or return to the captain's chair | | ✓ | |

> "Jump into a Primary Drone: A rigger takes direct control" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157
> "Return to Captain's Chair: A rigger stops maintaining" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Searched: `/jumpInto|Jump into a Primary|Return to Captain/`, `/charge\([^)]*(setVcr|setRcd|vcrMode)/` — no matches.

Switching VCR / RCD / Auto is a sheet button (setVcrMode, setRcdMode) that charges no Simple Action.

### rules/drones.md#65

Guide: | Operate a jumped-in drone: accelerate, brake, position, ram or hide | | | ✓ |

> "Operate a Drone: While jumped into a drone, the rigger" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Searched: `/charge\([^)]*(driv|brak|accel|ramm)/` — no matches.

The Driving Test rolls for a jumped-in drone (VCR rolls the rigger's skill and Control Pool), but it is not charged as a Complex Action.

### rules/drones.md#68

Guide: - An order is a **Complex Action**, declared with the rigger's own actions.

> "Issuing a command to a drone requires one" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157
> "A rigger can issue only one command to a single drone," — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Searched: `/issue ?command|issueCommand|groupCommand|identical command/`, `/charge\([^)]*ompreh/` — no matches.

The 📡 Drone Comprehension button just rolls the test; it charges no Complex Action and has no one-drone / identical-group rule.

### rules/instruction.md#23

Guide: 2. **Price.** For a program, use the **Program Costs and Availability Table** *(SR3 p.304)*: the rating band sets the

> "Consult the Program Costs and Availability Table (p. 304) for" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.95

Searched: `/virtualInstructorProgram|instructorProgram/` — no matches.

Only the chip is priced. A virtual instructor bought as a loose program (p.304 table) has no price built.

### rules/instruction.md#26

Guide: ### Restricted skills  *(SR3 p.95)*

> "twice the Street Index and an Availability of 10 or higher." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.95

Searched: `/restrictedSkillProgram/` — no matches.

Section heading; the rule is #27.

### rules/instruction.md#34

Guide: - **Softs don't provide dice pools.** A Pistols activesoft doesn't give Combat Pool dice for Pistols Tests unless the

> "the user of a Pistols activesoft does not receive Combat Pool" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.296

Searched: `/softsGiveNoPool|softNoPool|activesoftPool/` — no matches.

### rules/instruction.md#35

Guide: - **Magic skills** such as Sorcery and Conjuring can't be made into activesofts *(SR3 p.296)*.

> "ing cannot be made into activesofts." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.296

Searched: `/magicActivesoft|noMagicSoft|activesoftMagic/` — no matches.

### rules/instruction.md#36

Guide: - **Memory** a skillsoft takes up comes from the Program Size Table *(SR3 p.223)*: a **multiplier of 3** for a base skill

> "Base skill skillsofts have a multiplier of 3, specializations a mul" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.296

Searched: `/skillsoftSize|softMultiplier/` — no matches.

### rules/karma.md#17

Guide: | Smarts — a clever plan, a solved clue, a good scam, knowing when to run | at least 1 |

> "Smarts: Players whose characters come up with a clever strategy, solve a puzzling clue or pull off a good scam should get at least 1 point of Karma" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244

Searched: `/karma.{0,30}smarts/`, `/smarts.{0,30}karma/` — no matches.

### rules/karma.md#18

Guide: | Motivation — driving the story forward | 1 |

> "Motivation: Players whose characters really drive the storyline forward" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244

Searched: `/karma.{0,30}motivation/`, `/motivation.{0,30}karma/` — no matches.

### rules/karma.md#20

Guide: | Surprise — a strategy that foils the gamemaster's plans | 1 |

> "Surprise: A surprising and effective strategy is worth a Karma Point to the player who comes up with it" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244

Searched: `/karma.{0,40}surprise/`, `/surprise.{0,40}karma/` — no matches.

### rules/reloading.md#48

Guide: - A character below a crossbow's **Strength Minimum** needs **one extra Ready

> "he must spend one additional Ready Weapon action reloading the crossbow for each point of Strength he is below the minimum" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.118

Searched: `/crossbow[^\n]*(additional|extra) Ready|Strength Minimum[^\n]*Ready Weapon/` — no matches.

### rules/rigging.md#21

Guide: - **An easier default.** A VCR lets its user default to Reaction for any

> "to default to Reaction for any Vehicle Skill at a +2 modifier, as" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.301

Searched: `/vcrDefault|defaultVCR|VCR.{0,40}\+2 modifier/` — no matches.

The guide itself says this is not modelled (TODO 106).

### rules/rigging.md#45

Guide: - Driving through a **datajack without a VCR** — or a VCR-equipped rigger

> "have a vehicle control rig. The modifier also applies if a rigger" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.134
> "is driving a vehicle not adapted for rigger control. If a vehicle" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.134

Searched: `/datajackMod[^\n]*adapted|adapted[^\n]*datajackRow|vcrRating[^\n]*[aA]dapted/` — no matches.

The -1 for a datajack without a VCR is offered. A "Rigger Adapted" setting exists on the vehicle, but the driving window does not read it, so a VCR rigger in a vehicle not adapted for rigger control is still offered the VCR and not the -1.

### rules/rigging.md#95

Guide: A successful Hiding Test also earns an **Escape Bonus** equal to its

> "other vehicles and also receives an Escape Bonus equal to the" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.144
> "the other vehicle relocates the hiding vehicle (see Relocating)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.144

Searched: `/escapeBonus|Escape Bonus|escape bonus/` — no matches.

The Relocating Test is implemented (its TN takes the Hiding successes, SR3EVehicleChase.js:1839); the Escape Bonus added to the hider's Driver Points each turn is not.

### rules/rigging.md#100

Guide: Shooting **passengers** inside the vehicle is harder than shooting the

> "the vehicle's Armor or Body Rating, whichever is higher, from" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.149
> "Pool dice (round down) for Dodge or Damage Resistance Tests." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.149
> "+3 target number modifier to his Damage Resistance Tests. (A" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.149

Searched: `/shootPassenger|passengerShot|armorOrBody|halfCombatPool/` — no matches.

### rules/rigging.md#152

Guide: {: .note }

> "to default to Reaction for any Vehicle Skill at a +2 modifier, as opposed to the usual +4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.301

Searched: `/vcrDefault|defaultVCR|VCR.{0,40}\+2 modifier/` — no matches.

The guide states this itself (TODO 106).

### rules/vehicles.md#9

Guide: | **Accel** | How much each success on a Driving Test can add to Speed in a chase. |

> "increases the vehicle's Speed by its Acceleration Rating" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.132

Searched: `/accel\w*\s*\*\s*successes/`, `/successes\s*\*\s*accel/`, `/speed\s*\+=\s*.{0,40}accel/` — no matches.

Accel is stored and shown, and the Collision tool's Braking Test uses it to slow a vehicle (Acceleration x successes, and the x4 deceleration limit; scripts/data/collisions.mjs `braking`), but the chase's Accel / Brake action only rolls the Driving Test: a success does not add Acceleration to the vehicle's Speed (the Speed in the chase is typed in by hand).

### rules/vehicles.md#58

Guide: | **Datajack port** | 2,500¥ (5,000¥ for a bike) | Drive by datajack: +1 Reaction for Vehicle Tests and vehicle combat. Not enough for a VCR. Uses 1 Cargo Factor and 15 kg of Load. |

> "VCR to interface with the vehicle, but it does add +1 to the driver's Reaction for Vehicle Tests and vehicle combat" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.306
> "A datajack port costs 2,500¥ (5,000¥ for motorcycles), and consumes 1 Cargo Factor and 15kg Load" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.306

Searched: `/\+1.{0,40}reaction.{0,60}vehicle (tests|combat)/`, `/reaction.{0,60}datajack port/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The datajack port item exists in the vehicle-mods pack with the book's numbers (cost 2,500 / 5,000 for motorcycles, CF 1, load 15kg: packs-src/sr3e-sr3-vehicle-mods/datajack-port*.json). The EFFECT, +1 to the driver's Reaction for Vehicle Tests and vehicle combat, is not modelled: the only datajack rule in the code is the Driving Test's -1 TN "Non-Rigger w/ Datajack" row (SR3EVehicleSheet.js:1141-1146, the p.134 table), which is a different rule.

### rules/vehicles.md#59

Guide: | **Remote-control interface** ("Remote Control Gear") | 2,500¥ × Body | Lets the vehicle join a rigger's remote-control network as a drone, with a **Pilot Rating of 1**. Needs Sensor 1 or more. Uses no cargo space. |

> "remote-control interface, the vehicle must have a Sensor Rating of 1 or higher" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.306
> "but consumes no cargo space" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.306

Searched: `/remoteControlInterface|rciPilot/` — no matches.

The interface can be bought (2,500¥ × Body) and an unadapted vehicle is flagged on the deck panel (new since 0.9.2), but installing it neither sets the Pilot Rating to 1 nor checks for Sensor 1.

### rules/weapons.md#14

Guide: Firearms take standard or **caseless** ammunition, but not both. Every

> "can fire either type of ammunition, but not both interchange- ably." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.276
> "digital ammunition counter is standard equipment." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.276

Searched: `/caseless/`, `/ammo(unition)? counter/` — no matches.

Caseless versus standard ammunition is not a thing in the system (one ammo stream per gun), and there is no "digital ammo counter" item feature; the Track Ammunition setting counts rounds without modelling the counter.

### rules/weapons.md#64

Guide: - **Magnifying scopes** move the range one column left per point of rating,

> "These systems change a weapon's range category by a number equal to the device's rating." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.110
> "could not reduce the range category to less than short range." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.110

Searched: `/(shift|move)s?\b.{0,30}(range|column)s?\b.{0,40}(left|rating)/` — no matches.

Image magnification appears only as a row in the GM's situational modifier list ("Image magnification: Special", SR3ECombatModifiers.js imageMag, null, not rendered); the range band is never shifted by a scope's rating.

### rules/weapons.md#101

Guide: ### Rockets and missiles  *(SR3 p.281)*

> "High-Explosive Rockets/Missiles (HER/HEM): These projec-" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.280
> "Rocket/Missiles Intelligence Damage Blast" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.281

Searched: `/(anti-?(personnel|vehicle)|high-?explosive) (rocket|missile)/` — no matches.

No SR3 rocket or missile item exists. Manual grep of packs-src: the SR3 ammunition pack has grenades and mini-grenades but no AP/AV/HE rockets or missiles (only Cannon Companion gyrojet rockets and vehicle-weapon missiles). The script search can only scan .js/.mjs, so the pack side is not machine-proven.

### rules/weapons.md#103

Guide: | Anti-Personnel rocket | NA | 16D | −1/.5m |

> "Rockets Anti-Personnel NA 16D -1/.5m" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.281

Searched: `/(anti-?(personnel|vehicle)|high-?explosive) (rocket|missile)/` — no matches.

The row is right (checked against the book table: Intelligence, 16D, Blast as the guide prints them) but no such rocket or missile item ships; see the section heading.

### rules/weapons.md#104

Guide: | Anti-Vehicle rocket | NA | 16D | −8/m |

> "Anti-Vehicle NA 16D -8/m 3 8/14 days" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.281

Searched: `/(anti-?(personnel|vehicle)|high-?explosive) (rocket|missile)/` — no matches.

The row is right (checked against the book table: Intelligence, 16D, Blast as the guide prints them) but no such rocket or missile item ships; see the section heading.

### rules/weapons.md#105

Guide: | High-Explosive rocket | NA | 16D | −1/m |

> "High-Explosive NA 16D -1/m" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.281

Searched: `/(anti-?(personnel|vehicle)|high-?explosive) (rocket|missile)/` — no matches.

The row is right (checked against the book table: Intelligence, 16D, Blast as the guide prints them) but no such rocket or missile item ships; see the section heading.

### rules/weapons.md#106

Guide: | Anti-Personnel missile | 3 | 16D | −1/.5m |

> "Missiles Anti-Personnel Anti-Vehicle 3 16D -1/.5m" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.281

Searched: `/(anti-?(personnel|vehicle)|high-?explosive) (rocket|missile)/` — no matches.

The row is right (checked against the book table: Intelligence, 16D, Blast as the guide prints them) but no such rocket or missile item ships; see the section heading.

### rules/weapons.md#107

Guide: | Anti-Vehicle missile | 4 | 16D | −8/m |

> "High-Explosive 4 16D -8/m" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.281

Searched: `/(anti-?(personnel|vehicle)|high-?explosive) (rocket|missile)/` — no matches.

The row is right (checked against the book table: Intelligence, 16D, Blast as the guide prints them) but no such rocket or missile item ships; see the section heading.

### rules/weapons.md#108

Guide: | High-Explosive missile | 3 | 16D | −1/m |

> "High-Explosive 3 16D -1/m" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.281

Searched: `/(anti-?(personnel|vehicle)|high-?explosive) (rocket|missile)/` — no matches.

The row is right (checked against the book table: Intelligence, 16D, Blast as the guide prints them) but no such rocket or missile item ships; see the section heading.

### rules/weapons.md#141

Guide: - **Monofilament whip**: if the attack misses only because the defender's

> "occurs, make a separate Whip Test against a Target Number 6. If the test yields no successes, the whip strikes the attacker." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.275
> "whip, but its rating is halved (round down). Barrier Ratings are doubled against a monowhip." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.275

Searched: `/whip test|monowhip|monofilament.{0,60}(impact|barrier)/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

No special rule for the monofilament whip exists: no Whip Test risk when an attack misses on Combat Pool successes or more 1s than successes, no halving of Impact armour, no doubled Barrier Rating. It is only a melee weapon with a 10S code.

### rules/weapons.md#142

Guide: - **Whip**: damage is reduced by **twice** the Impact armor. It can snare

> "armored targets, damage from bullwhips is reduced by twice the Impact Armor Rating." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.276
> "nent instead of doing damage--each net success on the Attack" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.276

Searched: `/bullwhip|snare|entangl/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

A whip is an ordinary melee weapon: armour is not doubled against it and there is no snare action.

### rules/weapons.md#154

Guide: **Strength Minimum** *(SR3 p.117–118)*: an archer below a bow's minimum

> "suffer an additional +1 modifier to their target numbers per point below the mini- mum;" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.117
> "he must spend one additional Ready Weapon action reloading the crossbow for each point of Strength he is below the minimum" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.118

Searched: `/strMin[^\n]*(TN|tn|penalt|below|short)/`, `/crossbow[^\n]*(additional|extra) Ready|Strength Minimum[^\n]*Ready Weapon/` — no matches.

Neither penalty exists: no +1 TN per point below a bow's Strength Minimum and no extra Ready Weapon per point for a crossbow (strMin is only displayed). A bow being bought at a chosen Strength Minimum is true of the pack (twelve bows, 100 x Str Min). (reloading.md#48 records the crossbow half.)

### rules/weapons.md#198

Guide: - **Ranger Arms SM-3**: breaks down into a briefcase. Carried and used in a

> "chance on a roll of 2D6 that the weapon will suffer a +2 target" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.279
> "assembling the gun takes three Complex Actions." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278

Searched: `/loss of alignment|SM-?3 (alignment|briefcase)/` — no matches.

The Ranger Arms SM-3 is an ordinary rifle: no disassembly actions and no loss-of-alignment chance.

### rules/weapons.md#207

Guide: The Antioch fires mini-grenades only; as an underbarrel accessory it can't

> "These weapons fire only mini-grenades." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.279
> "it cannot be removed, and modifies Concealability by -3." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.279

Searched: `/antioch.{0,80}(mini|underbarrel|remov)/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

Mini-grenade-only is not enforced and nothing treats the Antioch as an underbarrel accessory that cannot be removed (the pack stores Concealability as the text "6(-3)"). Its Legality Code is filled since 0.9.0; that is all the code knows of it.

### sample-characters.md#205

Guide: *Elf decker, SINless, a member of the Ancients · (MDF p.9)*

> "Metatype: Homosapien Nobilus (Elf); Low-Light Vision Legal Name: Unknown; Legal Status: SINless" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9
> "As a member of the Ancients, the decker known as Fazetripper" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#207

Guide: - **Attributes:** B 3, Q 7, S 2, C 3, I 5, W 4, E 1.9, M –, R 7 (9) +3d6

> "B Q S C I W EM R 3 7 2 3 5 4 1.9 - 7 (9)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9
> "INITIATIVE 7 3 7 (11)+3d6" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#208

Guide: - **Dice Pools:** Combat (8), Hacking (7)

> "Dice Pools: Combat (8), Hacking (7)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#209

Guide: - **Skills:** Bike (4), Computer (6), Computer B/R (4), Cybercombat (6), Electronics B/R (4), Etiquette: Matrix (5), Hacking (7), Pistols (3), Programming (4), Stealth (4), Unarmed Combat (3)

> "Skills: Bike (4), Computer (6), Computer B/R (4), Cybercombat (6), Electronics B/R (4), Etiquette: Matrix (5), Hacking (7), Pistols (3), Programming (4), Stealth (4), Unarmed Combat (3)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#210

Guide: - **Knowledge skills:** Data Havens (6), Local Gangs (6), Arcade Games (4), Decker Manifesto (4)

> "Knowledge Skills: Data Havens (6), Local Gangs (6), Arcade Games (4), Decker Manifesto (4)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#211

Guide: - **Language skills:** City Speak (4), Decker Lingo (5), The Ancients Gang Lingo (4), Schockwellenreiter Lingo (4), Wingdings (3)

> "Language Skills: City Speak (4), Decker Lingo (5), The Ancients Gang Lingo (4), Schockwellenreiter Lingo (4), Wingdings (3)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#212

Guide: - **Cyberware:** Datajack (x2), Chipjack (x2), Boosted Reflexes (3), Smartlink

> "Datajack (x2), Chipjack (x2), Boosted Reflexes (3), Smartlink" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#214

Guide: - **Active utilities:** Analyze (5), Armor (3), Attack: M-Overload (5), Exploit (4), Decrypt (3), Sleaze (6), Smoke Screen (5)

> "Active Utilities: Analyze (5), Armor (3), Attack: M-Overload (5), Exploit (4), Decrypt (3), Sleaze (6), Smoke Screen (5)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#215

Guide: - **Gear:** Armor Jacket [5/3], Ares Viper Slivergun [9Sf; SA/BF], Fuchi Cyber-7 Cyberdeck, Cyberdeck Repair Kit; Sportz AR Goggles

> "Armor Jacket [5/3], Ares Viper Slivergun [9Sf; SA/BF], Fuchi Cyber-7 Cyberdeck, Cyberdeck Repair Kit; Sportz AR Goggles" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#219

Guide: The book's law-enforcement "archetypes" *(NS pp.113–114)*. The book prints them as humans.

> "The following archetypes represent the average" — Shadowrun 3e - New Seattle.pdf, printed p.112
> "add the racially specific modifiers (see p. 56, SR3) to the" — Shadowrun 3e - New Seattle.pdf, printed p.112

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The guide's claim is right: the book prints the archetypes as humans and says to add the racial modifiers to convert them. (The conversion text is on NS p.112, the stat blocks on pp.113-114.) The archetypes themselves are not implemented as actors or data.

### sample-characters.md#221

Guide: *Human patrol officer (Lone Star, Knight Errant, Metroplex Guard, military police) · (NS p.113)*

> "Knight Errant patrol officers, military police (in the Fort Lewis area) and Metroplex Guard officers" — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#222

Guide: The standard beat cop who is first on scene; the book notes some forces use the Ares Predator instead of the Thunderbolt and that military police have only Military Etiquette.

> "use the Ares Predator rather than the Thunderbolt. Military police officers have Etiquette only." — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#223

Guide: - **Attributes:** B 4, Q 4, S 4, C 2, I 3, W 4, E 5.1, R 3; Initiative 3 + 1D6; Karma Pool/Professional Rating 2/2

> "B Q S C I WE R 4 4 4 2 3 4 5.1 3" — Shadowrun 3e - New Seattle.pdf, printed p.113
> "Initiative: 3 + 1D6 Karma Pool/Professional Rating: 2/2" — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#224

Guide: - **Skills:** Active: Car 3, Clubs 2 (Stun Baton 5), Etiquette 2 (Corporate 3, Street 4), Pistols 3 (Ruger Thunderbolt 5), Unarmed Combat 3. Knowledge: City Law 4, Police Procedure 5, Psychology 1

> "Active Skills: Car 3, Clubs 2 (Stun Baton 5), Etiquette 2 (Corporate 3, Street 4), Pistols 3 (Ruger Thunderbolt 5), Unarmed Combat 3 Knowledge Skills: City Law 4, Police Procedure 5, Psychology 1" — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#225

Guide: - **Cyberware:** Commlink (Rating 3), Radio (Rating 3)

> "Cyberware: Commlink (Rating 3), Radio (Rating 3)" — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#227

Guide: *Human law-enforcement investigator · (NS p.113)*

> "Usually not the first on the crime scene, the detective" — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#228

Guide: A long-haul investigator and undercover operative who also joins firefights as part of Reinforcements.

> "Detectives will respond to firefights as part of the Reinforcements unit." — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#229

Guide: - **Attributes:** B 3, Q 4, S 4, C 4, I 5, W 5, E 5.1, R 4; Initiative 4 + 1D6; Karma Pool/Professional Rating 3/3

> "B Q S C I WE R 3 4 4 4 5 5 5.1 4" — Shadowrun 3e - New Seattle.pdf, printed p.113
> "Initiative: 4 + 1D6 Karma Pool/Professional Rating: 3/3" — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#230

Guide: - **Skills:** Active: Clubs 2 (Stun Baton 4), Car 2, Computer 3, Electronics 3, Etiquette 4 (Corporate 5, Street 6), Pistols 3 (Ruger Thunderbolt 4), Interrogation 4, Negotiation 3, Unarmed Combat 3. Knowledge: City Law 6, Police Procedure 6, Psychology 4, Sociology 2

> "Active Skills: Clubs 2 (Stun Baton 4), Car 2, Computer 3, Electronics 3, Etiquette 4 (Corporate 5, Street 6), Pistols 3 (Ruger Thunderbolt 4), Interrogation 4, Negotiation 3, Unarmed Combat 3 Knowledge Skills: City Law 6, Police Procedure 6, Psychology 4, Sociology 2" — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#231

Guide: - **Contacts:** Detectives will have a minimum of D6 + 6 street contacts.

> "Contacts: Detectives will have a minimum of D6 + 6 street contacts." — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#232

Guide: - **Cyberware:** Commlink (Rating 3), Radio (Rating 3)

> "Cyberware: Commlink (Rating 3), Radio (Rating 3)" — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#234

Guide: *Human combat/security mage on a police force · (NS p.113-114)*

> "The combat mage protects his fellow cops from" — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#235

Guide: A police spellcaster who shields fellow officers, favours incapacitating spells, and actively dispels hostile magic.

> "A security mage also supports fellow officers, but generally avoids lethal" — Shadowrun 3e - New Seattle.pdf, printed p.113
> "types of magicians also use dispelling actively and aggres-" — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#236

Guide: - **Attributes:** B 3, Q 5, S 3, C 3, I 6, W 5, E 6, M 6, R 5; Initiative 7 + 1D6; Karma Pool/Professional Rating 3/3

> "BQ S C I W E M R 35 3 3 6 5 66 5" — Shadowrun 3e - New Seattle.pdf, printed p.113
> "Initiative: 7 + 1D6 Karma Pool/Professional Rating: 3/3" — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#237

Guide: - **Skills:** Active: Aura Reading 4, Clubs 2, Conjuring 5, Etiquette 2 (Corporate 3, Street 3, Magic 4), Pistols 2, Sorcery 6, Unarmed Combat 2. Knowledge: City Law 6, Magical Theory 3, Police Procedure 6

> "Active Skills: Aura Reading 4, Clubs 2, Conjuring 5, Etiquette 2 (Corporate 3, Street 3, Magic 4), Pistols 2, Sorcery 6, Unarmed Combat 2 Knowledge Skills: City Law 6, Magical Theory 3, Police Procedure 6" — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#238

Guide: - **Spells:** Analyze Truth*, Armor 3, Clairaudience*, Clairvoyance 4, Clout 4, Combat Sense 4, Confusion 4, Control Actions*, Control Emotions 3, Control Thoughts*, Detect Enemies 2, Increase Reaction 3, Influence 3, Manaball 3, Manabolt 3, Mind Probe* (* = legally restricted; any one of the starred spells only with approval)

> "Spells: Analyze Truth*, Armor 3, Clairaudience*, Clairvoyance 4, Clout 4, Combat Sense 4, Confusion 4, Control Actions*, Control Emotions 3, Control Thoughts*, Detect Enemies 2, Increase Reaction 3, Influence 3, Manaball 3, Manabolt 3, Mind Probe*" — Shadowrun 3e - New Seattle.pdf, printed p.114

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#239

Guide: - **Gear:** Power Focus (Rating 2), Sustaining Focus (Rating 3, Armor spell), Transceiver (Rating 3)

> "Gear: Power Focus (Rating 2), Sustaining Focus (Rating 3, Armor spell), Transceiver (Rating 3)" — Shadowrun 3e - New Seattle.pdf, printed p.113

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#241

Guide: *Human elite law-enforcement officer (may be rigger, magician or detective) · (NS p.114)*

> "Elite officers can be riggers, magicians or detec- tives when not in combat duty." — Shadowrun 3e - New Seattle.pdf, printed p.114

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#242

Guide: A top-tier officer who leads response to major conflicts.

> "The elite officer is one of the best in his company." — Shadowrun 3e - New Seattle.pdf, printed p.114

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#243

Guide: - **Attributes:** B 5, Q 6, S 5, C 3, I 4, W 4, E 2.6, R 5 (7); Initiative 7 + 2D6; Karma Pool/Professional Rating 4/4

> "B Q S C I WE R 5 6 5 3 4 4 2.6 5 (7)" — Shadowrun 3e - New Seattle.pdf, printed p.114
> "Initiative: 7 + 2D6 Karma Pool/Professional Rating: 4/4" — Shadowrun 3e - New Seattle.pdf, printed p.114

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#244

Guide: - **Skills:** Active: Assault Rifles 5, Athletics 4, Car 2, Clubs 6 (Stun Baton 7), Etiquette 3 (Corporate 4, Military 5, Street 4), Pistols 5 (Ruger Thunderbolt 7), Rifles 5, Shotguns 5, Stealth 3, Unarmed Combat 3. Knowledge: City Law 6, Criminal Organization 4, Gang Identification 5, Leadership 4, Lone Star Tactics 6, Military Tactics 4, Police Procedure 6

> "Active Skills: Assault Rifles 5, Athletics 4, Car 2, Clubs 6 (Stun Baton 7), Etiquette 3 (Corporate 4, Military 5, Street 4), Pistols 5 (Ruger Thunderbolt 7), Rifles 5, Shotguns 5, Stealth 3, Unarmed Combat 3 Knowledge Skills: City Law 6, Criminal Organization 4, Gang Identification 5, Leadership 4, Lone Star Tactics 6, Military Tactics 4, Police Procedure 6" — Shadowrun 3e - New Seattle.pdf, printed p.114

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#245

Guide: - **Cyberware:** Smartlink, Wired Reflexes 1, Commlink (Rating 5), Radio (Rating 5)

> "Cyberware: Smartlink, Wired Reflexes 1, Commlink (Rating 5), Radio (Rating 5)" — Shadowrun 3e - New Seattle.pdf, printed p.114

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#246

Guide: - **Gear:** Gamemaster should choose the assault rifle and shotgun the character will use.

> "Gear: Gamemaster should choose the assault rifle and shotgun the character will use." — Shadowrun 3e - New Seattle.pdf, printed p.114

Searched: `/Patrol Officer|Magician Officer|Elite Officer/`, `/Patrol Officer|Magician Officer|Elite Officer/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#338

Guide: *MDF opposition · (MDF p.40)*

> "SECURITY DECKER Attributes" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#340

Guide: - **Attributes:** B 2, Q 3, S 1, C 1, I 4, W 3, E 5.8, M –, R 3 +1d6

> "B Q S C I W EM R 2 3 1 1 4 3 5.8 - 3" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#341

Guide: - **Dice Pools:** Combat (5), Hacking (6)

> "Dice Pools: Combat (5), Hacking (6)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#342

Guide: - **Skills:** Computer (4), Cybercombat (5), Electronics B/R (2), Etiquette: Matrix (3), Hacking (4), Programming (2), Unarmed Combat (2)

> "Skills: Computer (4), Cybercombat (5), Electronics B/R (2), Etiquette: Matrix (3), Hacking (4), Programming (2), Unarmed Combat (2)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#343

Guide: - **Knowledge skills:** Matrix Security Procedures (6)

> "Knowledge Skills: Matrix Security Procedures (6)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#344

Guide: - **Cyberware:** Datajack

> "Cyberware Datajack Gear Ordinary Clothing" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#346

Guide: - **Active utilities:** Analyze (5), Attack: M-Overload (5), Jamboree (4), Lock-On (4), System Passcodes (5)

> "Active Utilities: Analyze (5), Attack: M-Overload (5), Jamboree (4), Lock-On (4), System Passcodes (5)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### sample-characters.md#347

Guide: - **Gear:** Ordinary Clothing, Sony CTY-360-D Cyberdeck

> "Ordinary Clothing, Sony CTY-360-D Cyberdeck" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/` (skipping files matching `orthodox-sheaf-tables`), `/"name": "(Fazetripper|Security Decker)/` — no matches.

The book's stat block is not shipped as an actor. The code only mentions a security decker as an event in the security-sheaf table.

### street/contacts.md#9

Guide: 3. **Play the meeting.** The GM roleplays the encounter with that

> "ed, the gamemaster can roleplay the encounter" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.253

Searched: `/contactMeeting|meetingPlace/` — no matches.

Cites SR3 p.253. The book gives GM guidance here, not a test; the system has nothing to model and does not.

### street/contacts.md#11

Guide: Contacts stay trustworthy **as long as the runners play it safe**. Don't

> "g as the runners play it safe. A player character" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.253

Searched: `/contactTrust|compromiseContact/` — no matches.

Cites SR3 p.253-254. The book gives GM guidance here, not a test; the system has nothing to model and does not.

### street/contacts.md#33

Guide: The GM can make a contact "surprisingly multi-dimensional or

> "ters can make contacts surprisingly multi-dimensional or disap" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.256

Searched: `/contactScope|appropriateContact/` — no matches.

Cites SR3 p.256. The book gives GM guidance here, not a test; the system has nothing to model and does not.

### street/contacts.md#44

Guide: | **1** | Contact | An acquaintance. "May know information that a character needs and will probably reveal it", or may keep it to themself. | — | GM rolls **Intelligence (6)**, opposed, for whether they can **remember** you. They won't lie for you. |

> "Intelligence (6) Test for the contact to determine if the contact" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.254

Searched: `/rememberTest|canRemember|contactRemember/` — no matches.

The Level 1 information side (no bonus dice) is in levelDice; the remember test is not modelled.

### street/contacts.md#45

Guide: | **2** | Buddy | Sees you semi-regularly. **Always** provides the information, and may keep an ear to the ground if they have time. Loyal unless it means sticking their neck out too far. | **+1 die** | GM rolls **Willpower (5)**, opposed, for whether they can **refuse** to answer. |

> "Willpower (5) Test for the contact to determine if the contact" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.256

Searched: `/coverTest|willpowerCover|contactCover/` — no matches.

The +1 die is modelled (levelDice); the Willpower (5) cover test is not.

### street/contacts.md#46

Guide: | **3** | Friend for life | Knows you well and sees you regularly. | **+2 dice** | GM rolls **Willpower (6)**, opposed, for whether they can **refuse** to answer. |

> "Willpower (6) Test for the contact to determine if the contact" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.256

Searched: `/coverTest|willpowerCover|contactRefuse/` — no matches.

The +2 dice are modelled (levelDice); the Willpower (6) refusal test is not.

### street/contacts.md#47

Guide: A Level 1 contact who "can't remember" the runner genuinely can't, and if

> "runner literally can’t remember; such a contact does not feel" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.256

Searched: `/rememberTest|canRemember/` — no matches.

Cites SR3 p.254-256. The book gives GM guidance here, not a test; the system has nothing to model and does not.

### street/contacts.md#48

Guide: ### Getting contacts  *(SR3 p.61–62, p.254)*

> "street informants. Characters begin the game with two free" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.61

Searched: `/freeContacts|extraContactCost|STARTING_EXTRAS/` — no matches.

Section heading: contacts at creation are not modelled (no character-creation builder).

### street/contacts.md#49

Guide: - Every character starts with **two free Level 1 contacts**. *(SR3 p.61)*

> "street informants. Characters begin the game with two free" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.61

Searched: `/freeContacts|extraContactCost|STARTING_EXTRAS/` — no matches.

### street/contacts.md#50

Guide: - More can be bought **only at character creation**, on the Starting

> "the cost listed on the Starting Character Extras Table, p. 62." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.61

Searched: `/freeContacts|extraContactCost|STARTING_EXTRAS/` — no matches.

### street/contacts.md#52

Guide: | Contact (Level 1) | 5,000¥ |

> "Contact (Level 1)                5,000" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.62

Searched: `/freeContacts|extraContactCost|STARTING_EXTRAS/` — no matches.

Row checked against the Starting Character Extras Table: the price agrees with the guide. Character creation is not modelled.

### street/contacts.md#53

Guide: | Buddy (Level 2) | 10,000¥ |

> "Buddy (Level 2)                 10,000" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.62

Searched: `/freeContacts|extraContactCost|STARTING_EXTRAS/` — no matches.

Row checked against the Starting Character Extras Table: the price agrees with the guide. Character creation is not modelled.

### street/contacts.md#54

Guide: | Friend For Life (Level 3) | 200,000¥ |

> "Friend For Life (Level 3)      200,000" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.62

Searched: `/freeContacts|extraContactCost|STARTING_EXTRAS/` — no matches.

Row checked against the Starting Character Extras Table: the price agrees with the guide. Character creation is not modelled.

### street/contacts.md#55

Guide: - After creation, contacts are gained **only through roleplaying**. New

> "however, new contacts should be Level 1 contacts. Only rarely" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.254

Searched: `/newContactLevel|contactGain/` — no matches.

### street/contacts.md#57

Guide: ## Contacts with lives of their own  *(SR3 p.256)*

> "each contact a catch-phrase archetype title" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.256

Searched: `/contactArchetypeTitle|contactLifeEvent/` — no matches.

Section heading citing SR3 p.256. The book gives GM guidance here, not a test; the system has nothing to model and does not.

### street/cyberware-grades.md#43

Guide: - The implant takes **1D6 ÷ 2 Stress** coming out. If the procedure fails,

> "Removing cyberware incurs permanent damage to the implant" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.147
> "If this procedure fails, the cyberware is not removed, it suffers 1D6" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.147

Searched: `/removalStress|stress on removal|removal stress/` — no matches.

Removal is just deleting the item: the 1D6 ÷ 2 Stress from the removal and the failed-procedure Stress Test are not applied.

### street/gear-and-fencing.md#8

Guide: | **Concealability** | TN for Perception Tests to spot it. Searches use half. |

> "Searches have a target number of half the regular Concealability Rating (rounding down)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.270

Searched: `/searches have|half the regular Concealability|concealabilityTN|searchTN/` — no matches.

### street/gear-and-fencing.md#13

Guide: At character creation, no gear may have a Device Rating above **6** or an

> "no character may start the game with a piece of gear whose Availability is greater than 8" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.270

Searched: `/Availability (is )?greater than 8|deviceRating\s*[<>]=?\s*6|maxStartingAvail/` — no matches.

The dwarf +10% / troll +25% surcharge is implemented (purchasing.mjs RACIAL_SURCHARGE). The character-creation limits (Device Rating at most 6, Availability at most 8) are not enforced.

### street/legality.md#13

Guide: ### When an officer notices  *(SR3 p.273)*

> "Police Procedures Knowledge Skill with the restriction level as" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/officerNotices|restrictionTest|lawEnforcementTest/` — no matches.

Section heading: the officer test is not modelled.

### street/legality.md#14

Guide: In a casual encounter with law enforcement, or security staff empowered to act as law

> "Police Procedures Knowledge Skill with the restriction level as" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/officerNotices|restrictionTest|lawEnforcementTest/` — no matches.

### street/legality.md#16

Guide: | 0 | The officer notices nothing wrong. |

> "If the test fails, the officer notices no improprieties." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/officerNotices|restrictionTest|lawEnforcementTest/` — no matches.

### street/legality.md#17

Guide: | 1 | The officer is aware, but **won't try to arrest you**. They may issue a warning. |

> "cess, the officer is aware of the situation, but will not make the" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/officerNotices|restrictionTest|lawEnforcementTest/` — no matches.

### street/legality.md#18

Guide: | 2 or more | The officer **presses the issue**: asks for a permit, or tries to arrest you. |

> "Any additional successes indicate that the officer will press the" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/officerNotices|restrictionTest|lawEnforcementTest/` — no matches.

### street/legality.md#19

Guide: Enforcement varies. In a **low-enforcement area** the target number can go up by as much as

> "enforcement areas, the target number may drop by as much as" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/officerNotices|restrictionTest|lawEnforcementTest/` — no matches.

### street/legality.md#23

Guide: 1. **Apply** to the proper government or corporate authority and fill out the paperwork. The

> "valid SIN, and may also require proof of employment, as well" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permitCost|permitTest|applyForPermit|permitPrice/` — no matches.

### street/legality.md#24

Guide: 2. **Roll Etiquette** against the item's **Availability + 2**. *Example from the book: an item with

> "ability of 4, the character must make an Etiquette (6) Test. The" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permitCost|permitTest|applyForPermit|permitPrice/` — no matches.

### street/legality.md#25

Guide: 3. **Time**: the item's base acquisition time **divided by your successes**.

> "item, divided by successes from the Etiquette Test. The" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permitCost|permitTest|applyForPermit|permitPrice/` — no matches.

### street/legality.md#26

Guide: 4. **Price**: **5%** of the item's price for a permit to **possess**; **10%** for a permit to

> "price 10 percent for a permit to possess and transport." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permitCost|permitTest|applyForPermit|permitPrice/` — no matches.

### street/legality.md#28

Guide: A permit then makes the item **easier to buy on the street**: apply a **−2 modifier to its

> "modifier to the Availability of an item when a char" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permitModifier|holdsPermit|hasPermit/` — no matches.

### street/legality.md#29

Guide: ### A permit is tied to an identity  *(SR3 p.273–274)*

> "Permits are not available to those with criminal SINs (or" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permitCost|permitTest|applyForPermit|permitPrice/` — no matches.

Section heading.

### street/legality.md#30

Guide: - A permit is applied for **with a SIN**. **Permits are not available to criminal SINs, or to

> "Permits are not available to those with criminal SINs (or" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permitCost|permitTest|applyForPermit|permitPrice/` — no matches.

### street/legality.md#31

Guide: - A **fake ID** can be used to apply, but it must **beat a Rating 6 verification system in an

> "the ID must beat a Rating 6 verification sys" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permitCost|permitTest|applyForPermit|permitPrice/` — no matches.


## Could not be verified (424)

- **gear/ammunition.md#365** — The cited SR3 p.250 prints only the damage (verified). The Fugu-5 and Fugu-6 street prices (10,000¥ and 20,000¥ a dose) are on p.251, with no price for Fugu-8, and no availability, conceal or dart weight is printed for any of them in the core book (searched the core text for fugu, narcoject, gamma, scopolamine). Pack: damage 3D, conceal 8, weight 0.01, avail 4/72hrs, cost 10,020¥.
- **gear/ammunition.md#366** — The cited SR3 p.250 prints only the damage (verified). The Fugu-5 and Fugu-6 street prices (10,000¥ and 20,000¥ a dose) are on p.251, with no price for Fugu-8, and no availability, conceal or dart weight is printed for any of them in the core book (searched the core text for fugu, narcoject, gamma, scopolamine). Pack: damage 6D, conceal 8, weight 0.01, avail 5/1week, cost 20,020¥.
- **gear/ammunition.md#367** — The cited SR3 p.250 prints only the damage (verified). The Fugu-5 and Fugu-6 street prices (10,000¥ and 20,000¥ a dose) are on p.251, with no price for Fugu-8, and no availability, conceal or dart weight is printed for any of them in the core book (searched the core text for fugu, narcoject, gamma, scopolamine). Pack: damage 8D, conceal 8, weight 0.01, avail 8/2weeks, cost 30,020¥.
- **gear/ammunition.md#368** — The cited SR3 p.250 prints only the damage (verified). The Fugu-5 and Fugu-6 street prices (10,000¥ and 20,000¥ a dose) are on p.251, with no price for Fugu-8, and no availability, conceal or dart weight is printed for any of them in the core book (searched the core text for fugu, narcoject, gamma, scopolamine). Pack: damage 10D stun, conceal 8, weight 0.01, avail 8/2weeks, cost 320¥.
- **gear/ammunition.md#372** — The cited SR3 p.250 prints only the damage (verified). The Fugu-5 and Fugu-6 street prices (10,000¥ and 20,000¥ a dose) are on p.251, with no price for Fugu-8, and no availability, conceal or dart weight is printed for any of them in the core book (searched the core text for fugu, narcoject, gamma, scopolamine). Pack: damage 6D stun, conceal 8, weight 0.01, avail 4/48hrs, cost 170¥.
- **gear/armor.md#83** — Book column says TSS p.12. No book with the code TSS is in the library list (guides/sources.md has none) and a search of every OCR text in SR-OCR/3e (core and supplements) for "Shark Chain" finds nothing, so the row cannot be checked.
- **gear/bioware.md#73** — Book column says TSS p.5. No book with that code is in the library list (guides/sources.md has no TSS), and a search of every OCR text in SR-OCR/3e (core and supplements) for "Venomous Fang" finds nothing, so Bio Index, Availability and Cost cannot be checked.
- **gear/bioware.md#74** — Book column says TSS p.5. No book with that code is in the library list (guides/sources.md has no TSS), and a search of every OCR text in SR-OCR/3e (core and supplements) for "Venomous Fang" finds nothing, so Bio Index, Availability and Cost cannot be checked.
- **gear/cyberware.md#43** — TSS = The Shadowrun Supplemental, a fan publication that is not in the maintainer's PDF library (Shadowrun 3rd Edition PDFs); no page to check against.
- **gear/cyberware.md#57** — TSS = The Shadowrun Supplemental (fan publication) is not in the PDF library; no page to check against.
- **gear/cyberware.md#99** — Germany Sourcebook (config.js SOURCE_BOOKS 'ger') is not in the PDF library (the library holds no German-language sourcebook); no page to check against.
- **gear/cyberware.md#194** — France Sourcebook (config.js SOURCE_BOOKS 'fra') is not in the PDF library; no page to check against. (The pack row also carries legality '4.00' and availability '1/?', which look like data-entry artefacts, but with no book there is nothing to compare.)
- **gear/cyberware.md#223** — Obvious Cyber Foot: the M&M Equipment Table OBVIOUS LIMBS list (printed p.155: Hand, Lower Arm, Lower leg, Full Arm, Full Leg, Hook Hand, Kid Stealth Legs, Peg Legs, Skull, Torso) has no obvious-foot row (only SYNTHETIC LIMBS lists a Foot at .35 / 25,000 / 3/4 days); the pack's .35 / 20,000 / 3/4 days equals the obvious Hand row. Searched pdf pages 154-158 and p.39 text; no obvious-foot figures found.
- **gear/cyberware.md#238** — TSS = The Shadowrun Supplemental (fan publication) is not in the PDF library; no page to check against.
- **gear/cyberware.md#239** — TSS = The Shadowrun Supplemental (fan publication) is not in the PDF library; no page to check against.
- **gear/cyberware.md#240** — TSS = The Shadowrun Supplemental (fan publication) is not in the PDF library; no page to check against.
- **gear/cyberware.md#241** — TSS = The Shadowrun Supplemental (fan publication) is not in the PDF library; no page to check against.
- **gear/cyberware.md#285** — TSS = The Shadowrun Supplemental (fan publication) is not in the PDF library; no page to check against.
- **gear/cyberware.md#286** — TSS = The Shadowrun Supplemental (fan publication) is not in the PDF library; no page to check against.
- **gear/cyberware.md#287** — TSS = The Shadowrun Supplemental (fan publication) is not in the PDF library; no page to check against.
- **gear/cyberware.md#289** — Germany Sourcebook (config.js SOURCE_BOOKS 'ger') is not in the PDF library; no page to check against.
- **gear/drones.md#44** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Moonlight Aerospace Gossamer, TSS p.6.
- **gear/drones.md#48** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Renraku Scorpion, TSS p.6.
- **gear/firearms.md#5** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#6** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#13** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#29** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#30** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#31** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#50** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#60** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#66** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#67** — Cites 'France p.141' (the France sourcebook); that book is not in the library and a text search of every PDF/OCR file in the library finds no 'FAM 95'.
- **gear/firearms.md#68** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#95** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#97** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#98** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#107** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#108** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#109** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#110** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#111** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#112** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#113** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#114** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#115** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#116** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#117** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#134** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#139** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#153** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#156** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#157** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#158** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#166** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/firearms.md#167** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/general-gear.md#39** — SR3 p.239 prices only the creation of a forged credstick (Rating x Rating x 1,000, Rating/24 hours); the Credstick Table lists transaction amounts and ID required for this type but no cost or availability, so the pack's 1,000 and 1/24hrs (the forged Rating 1 figure) cannot be confirmed for it.
- **gear/general-gear.md#40** — The Cheap / Current Hit / High-Quality price tiers do not appear in any 3rd-edition book in the library (SR3 p.286 prints a single price per format: ACT 2, Dir-X 90 per minute baseline, Full-X triple); the pack value cannot be derived. The cited p.285 also has no table.
- **gear/general-gear.md#41** — The Cheap / Current Hit / High-Quality price tiers do not appear in any 3rd-edition book in the library (SR3 p.286 prints a single price per format: ACT 2, Dir-X 90 per minute baseline, Full-X triple); the pack value cannot be derived. The cited p.285 also has no table.
- **gear/general-gear.md#63** — The Cheap / Current Hit / High-Quality price tiers do not appear in any 3rd-edition book in the library (SR3 p.286 prints a single price per format: ACT 2, Dir-X 90 per minute baseline, Full-X triple); the pack value cannot be derived. The cited p.285 also has no table.
- **gear/general-gear.md#64** — The Cheap / Current Hit / High-Quality price tiers do not appear in any 3rd-edition book in the library (SR3 p.286 prints a single price per format: ACT 2, Dir-X 90 per minute baseline, Full-X triple); the pack value cannot be derived. The cited p.285 also has no table.
- **gear/general-gear.md#65** — The Cheap / Current Hit / High-Quality price tiers do not appear in any 3rd-edition book in the library (SR3 p.286 prints a single price per format: ACT 2, Dir-X 90 per minute baseline, Full-X triple); the pack value cannot be derived. The cited p.285 also has no table.
- **gear/general-gear.md#66** — The Cheap / Current Hit / High-Quality price tiers do not appear in any 3rd-edition book in the library (SR3 p.286 prints a single price per format: ACT 2, Dir-X 90 per minute baseline, Full-X triple); the pack value cannot be derived. The cited p.285 also has no table.
- **gear/general-gear.md#88** — SR3 p.239 prices only the creation of a forged credstick (Rating x Rating x 1,000, Rating/24 hours); the Credstick Table lists transaction amounts and ID required for this type but no cost or availability, so the pack's 1,000 and 1/24hrs (the forged Rating 1 figure) cannot be confirmed for it.
- **gear/general-gear.md#114** — SR3 p.239 prices only the creation of a forged credstick (Rating x Rating x 1,000, Rating/24 hours); the Credstick Table lists transaction amounts and ID required for this type but no cost or availability, so the pack's 1,000 and 1/24hrs (the forged Rating 1 figure) cannot be confirmed for it.
- **gear/general-gear.md#132** — The Cheap / Current Hit / High-Quality price tiers do not appear in any 3rd-edition book in the library (SR3 p.286 prints a single price per format: ACT 2, Dir-X 90 per minute baseline, Full-X triple); the pack value cannot be derived. The cited p.285 also has no table.
- **gear/general-gear.md#133** — The Cheap / Current Hit / High-Quality price tiers do not appear in any 3rd-edition book in the library (SR3 p.286 prints a single price per format: ACT 2, Dir-X 90 per minute baseline, Full-X triple); the pack value cannot be derived. The cited p.285 also has no table.
- **gear/general-gear.md#134** — The Cheap / Current Hit / High-Quality price tiers do not appear in any 3rd-edition book in the library (SR3 p.286 prints a single price per format: ACT 2, Dir-X 90 per minute baseline, Full-X triple); the pack value cannot be derived. The cited p.285 also has no table.
- **gear/general-gear.md#135** — The Cheap / Current Hit / High-Quality price tiers do not appear in any 3rd-edition book in the library (SR3 p.286 prints a single price per format: ACT 2, Dir-X 90 per minute baseline, Full-X triple); the pack value cannot be derived. The cited p.285 also has no table.
- **gear/general-gear.md#142** — JIMSuit STR Enhancement (CC p.57): cost +5,000 per point and availability "As JIM" match, but the weight glyph before "25 per point" is illegible in the scan (reads -25 / .25); the pack stores 25 / 50 / 75 for 1 / 2 / 3 points. Needs the page image read by the maintainer.
- **gear/general-gear.md#143** — JIMSuit STR Enhancement (CC p.57): cost +5,000 per point and availability "As JIM" match, but the weight glyph before "25 per point" is illegible in the scan (reads -25 / .25); the pack stores 25 / 50 / 75 for 1 / 2 / 3 points. Needs the page image read by the maintainer.
- **gear/general-gear.md#144** — JIMSuit STR Enhancement (CC p.57): cost +5,000 per point and availability "As JIM" match, but the weight glyph before "25 per point" is illegible in the scan (reads -25 / .25); the pack stores 25 / 50 / 75 for 1 / 2 / 3 points. Needs the page image read by the maintainer.
- **gear/general-gear.md#189** — SR3 p.239 prices only the creation of a forged credstick (Rating x Rating x 1,000, Rating/24 hours); the Credstick Table lists transaction amounts and ID required for this type but no cost or availability, so the pack's 1,000 and 1/24hrs (the forged Rating 1 figure) cannot be confirmed for it.
- **gear/general-gear.md#231** — SR3 p.239 prices only the creation of a forged credstick (Rating x Rating x 1,000, Rating/24 hours); the Credstick Table lists transaction amounts and ID required for this type but no cost or availability, so the pack's 1,000 and 1/24hrs (the forged Rating 1 figure) cannot be confirmed for it.
- **gear/general-gear.md#250** — SR3 p.239 prices only the creation of a forged credstick (Rating x Rating x 1,000, Rating/24 hours); the Credstick Table lists transaction amounts and ID required for this type but no cost or availability, so the pack's 1,000 and 1/24hrs (the forged Rating 1 figure) cannot be confirmed for it.
- **gear/melee.md#5** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/melee.md#8** — TSS is a fan publication; it is not among the books in the library, so there is no PDF or OCR text to check this row against.
- **gear/melee.md#47** — SR3 p.328 (sample record sheet) lists only 'Lead Pipe [11M Stun]' for a troll's pre-computed damage; the page gives no Concealability, Reach, Weight, Availability or Cost, so the pack row (5, 1, (STR+1)M Stun, 5, 2/6hrs, 10 yen) cannot be checked against it.
- **gear/vehicle-mods.md#63** — France not in the maintainer's library (fan publication, France); no copy to read.
- **gear/vehicle-mods.md#122** — France not in the maintainer's library (fan publication, France); no copy to read.
- **gear/vehicle-mods.md#123** — France not in the maintainer's library (fan publication, France); no copy to read.
- **gear/vehicle-weapons.md#15** — France not in the maintainer's library (fan publication); no copy to read.
- **gear/vehicle-weapons.md#19** — France not in the maintainer's library (fan publication); no copy to read.
- **gear/vehicles.md#20** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Audi A9 GTX Scirocco, TSS p.6.
- **gear/vehicles.md#21** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Audi Avus, TSS p.6.
- **gear/vehicles.md#29** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Aztechnology Atalante, TSS p.6.
- **gear/vehicles.md#30** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Aztechnology Salsa (E), TSS p.6.
- **gear/vehicles.md#41** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Chrysler-Nissan Cirrus, TSS p.6.
- **gear/vehicles.md#44** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Chrysler-Nissan G14, TSS p.6.
- **gear/vehicles.md#50** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Crystler-Nissan Camaro, TSS p.6.
- **gear/vehicles.md#51** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Crystler-Nissan Camaro Turbo, TSS p.6.
- **gear/vehicles.md#53** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Daimler Benz Swatch C, TSS p.6.
- **gear/vehicles.md#62** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: E-D Dorocilo(Drone Carrier), TSS p.6.
- **gear/vehicles.md#63** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: E-D Dorocilo(Luxury), TSS p.6.
- **gear/vehicles.md#64** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: E-D Dorocilo(Troop Carrier), TSS p.6.
- **gear/vehicles.md#65** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: E-D Dorocilo(base), TSS p.6.
- **gear/vehicles.md#66** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: E-D Dorocilo(cargo), TSS p.6.
- **gear/vehicles.md#67** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: E-D Dorocilo(commuter), TSS p.6.
- **gear/vehicles.md#68** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: EMC Eurocar (G), TSS p.6.
- **gear/vehicles.md#69** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: EMC Eurocar (M), TSS p.6.
- **gear/vehicles.md#70** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: EMC Eurocar Hatchback (G), TSS p.6.
- **gear/vehicles.md#71** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: EMG Slipstream, TSS p.6.
- **gear/vehicles.md#86** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Ford-Min Pao Commuter, TSS p.6.
- **gear/vehicles.md#87** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Ford-Min Pao Spider, TSS p.6.
- **gear/vehicles.md#88** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Fuchi Tsumukari, TSS p.6.
- **gear/vehicles.md#117** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Ilyushin-Greifswald Argus, TSS p.6.
- **gear/vehicles.md#118** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Isdera Warp, TSS p.6.
- **gear/vehicles.md#149** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Mitsubishi Citycab, TSS p.6.
- **gear/vehicles.md#163** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Northrup Mosquito PRC-51F, TSS p.6.
- **gear/vehicles.md#168** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Pontiac Stratocruiser, TSS p.6.
- **gear/vehicles.md#172** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Renault-Fiat Mulipla, TSS p.6.
- **gear/vehicles.md#173** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Renraku Tendai LAV, TSS p.6.
- **gear/vehicles.md#176** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Rover Ascot, TSS p.6.
- **gear/vehicles.md#177** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Rover Journeyman, TSS p.6.
- **gear/vehicles.md#206** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Volkswagen Beetle III, TSS p.6.
- **gear/vehicles.md#208** — TSS is a fan publication not in the maintainer's library; no copy to read (guides/sources.md notes the same for TSS). Pack row: Volkswagen Mayfly, TSS p.6.
- **grimoire/combat.md#5** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/cold-ball.sr3e-spell-0000.json) could not be compared with a printed row.
- **grimoire/combat.md#7** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/dispel-insect-spirit.sr3e-spell-0002.json) could not be compared with a printed row.
- **grimoire/combat.md#8** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/freezing-grasp.sr3e-spell-0003.json) could not be compared with a printed row.
- **grimoire/combat.md#11** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/piercing-meow.sr3e-spell-0006.json) could not be compared with a printed row.
- **grimoire/detection.md#10** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/cat-s-eye.sr3e-spell-0025.json) could not be compared with a printed row.
- **grimoire/detection.md#24** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/identify.sr3e-spell-0038.json) could not be compared with a printed row.
- **grimoire/detection.md#25** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/ignore.sr3e-spell-0039.json) could not be compared with a printed row.
- **grimoire/detection.md#29** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/prey.sr3e-spell-0043.json) could not be compared with a printed row.
- **grimoire/detection.md#30** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/private-conversation.sr3e-spell-0044.json) could not be compared with a printed row.
- **grimoire/detection.md#31** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/ranged-private-conversation-1.sr3e-spell-0045.json) could not be compared with a printed row.
- **grimoire/detection.md#32** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/sense-pads.sr3e-spell-0046.json) could not be compared with a printed row.
- **grimoire/elemental.md#7** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/breeze.sr3e-spell-0160.json) could not be compared with a printed row.
- **grimoire/elemental.md#8** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/cake-ammunition.sr3e-spell-0162.json) could not be compared with a printed row.
- **grimoire/elemental.md#11** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/ice-bolt.sr3e-spell-0165.json) could not be compared with a printed row.
- **grimoire/illusion.md#5** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/critter-stampede.sr3e-spell-0122.json) could not be compared with a printed row.
- **grimoire/illusion.md#8** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/blur.sr3e-spell-0119.json) could not be compared with a printed row.
- **grimoire/illusion.md#13** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/chasm.sr3e-spell-0121.json) could not be compared with a printed row.
- **grimoire/illusion.md#15** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/delusion.sr3e-spell-0107.json) could not be compared with a printed row.
- **grimoire/illusion.md#18** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/elegy.sr3e-spell-0124.json) could not be compared with a printed row.
- **grimoire/illusion.md#20** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/fairie-fire.sr3e-spell-0125.json) could not be compared with a printed row.
- **grimoire/illusion.md#21** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/false-shadow.sr3e-spell-0126.json) could not be compared with a printed row.
- **grimoire/illusion.md#27** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/improved-voice-mask.sr3e-spell-0130.json) could not be compared with a printed row.
- **grimoire/illusion.md#33** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/mirror.sr3e-spell-0115.json) could not be compared with a printed row.
- **grimoire/illusion.md#35** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/phantasmal-orchestra.sr3e-spell-0134.json) could not be compared with a printed row.
- **grimoire/illusion.md#39** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/project-astral-entity.sr3e-spell-0138.json) could not be compared with a printed row.
- **grimoire/illusion.md#40** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/sheath.sr3e-spell-0139.json) could not be compared with a printed row.
- **grimoire/manipulation.md#5** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/berserker-rage.sr3e-spell-0146.json) could not be compared with a printed row.
- **grimoire/manipulation.md#6** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/catnip.sr3e-spell-0149.json) could not be compared with a printed row.
- **grimoire/manipulation.md#7** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/clean-item.sr3e-spell-0202.json) could not be compared with a printed row.
- **grimoire/manipulation.md#8** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/dry-item.sr3e-spell-0205.json) could not be compared with a printed row.
- **grimoire/manipulation.md#9** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/earth-barrier.sr3e-spell-0206.json) could not be compared with a printed row.
- **grimoire/manipulation.md#10** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/emotion-paint.sr3e-spell-0207.json) could not be compared with a printed row.
- **grimoire/manipulation.md#11** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/flavor.sr3e-spell-0212.json) could not be compared with a printed row.
- **grimoire/manipulation.md#12** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/glue-stick.sr3e-spell-0215.json) could not be compared with a printed row.
- **grimoire/manipulation.md#13** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/inertial-barrier.sr3e-spell-0219.json) could not be compared with a printed row.
- **grimoire/manipulation.md#14** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/ritual-cleansing.sr3e-spell-0232.json) could not be compared with a printed row.
- **grimoire/manipulation.md#15** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/soak-item.sr3e-spell-0236.json) could not be compared with a printed row.
- **grimoire/manipulation.md#16** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/zip.sr3e-spell-0243.json) could not be compared with a printed row.
- **grimoire/transformation.md#10** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/cat-leap.sr3e-spell-0179.json) could not be compared with a printed row.
- **grimoire/transformation.md#29** — TSS is a fan publication not in the library (Shadowrun 3rd Edition PDFs / SR-OCR) — pack data (packs-src/sr3e-tss-spells/natural-armor.sr3e-spell-0189.json) could not be compared with a printed row.
- **hiring/combat-mage.md#6** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — the table sits on a grey shaded panel with no OCR text layer, so pdftotext finds nothing. Read from the rendered page image: the Security Duty row is 200¥/day, agreeing with this unit.
- **hiring/combat-mage.md#7** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/combat-mage.md#8** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/combat-mage.md#14** — Astral damage appearing on the physical body and disruption forcing a Magic Loss check are on printed p.175, an image-only page (no text layer). Read via the SR-OCR dump: 'The physical body manifests any damage inflicted on the astral form' and 'A character who is disrupted in astral combat must immediately check for Magic Loss (p. 160)' — the guide agrees. The Magic Loss check for disruption is not implemented.
- **hiring/combat-mage.md#15** — Legal background with no code counterpart. Checked against MitS printed p.11: Force 3+ magic is regulated in the UCAS and CAS, and a felony committed with magic is treated as premeditated; the guide agrees.
- **hiring/combat-mage.md#38** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **hiring/combat-medic.md#9** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 — no text layer; the same Security Duty 200¥/day row is recorded as unverifiable on hiring/combat-mage.md#6 and checked as a group on hiring/index.md. No code counterpart.
- **hiring/combat-medic.md#44** — House-rule worked example (not from any SR3 book): 1,500 + 2 × 500 = 2,500 checks, and the 500¥ trauma patch is the book price (SR3 p.304); the 200¥/day security-duty comparison is SRComp p.100, which has no text layer.
- **hiring/combat-medic.md#45** — House-rule worked example (not from any SR3 book): 4,000 × 2 × 2 = 16,000 plus 3 × 500 = 1,500 is 17,500 — checks; nothing in the PDFs to compare the rates against.
- **hiring/decker.md#6** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Hacking row is 1,000¥ x Host's Security Value, agreeing with this unit.
- **hiring/decker.md#7** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Datasteal row is 20% value of data, agreeing with this unit.
- **hiring/decker.md#8** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Encryption/Decryption row is 200¥ per MP, agreeing with this unit.
- **hiring/decker.md#35** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **hiring/decker.md#42** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **hiring/face.md#3** — Composite errata callout. Commanding Voice (SOTA64 p.64-65) and Kinesics (p.66) exist and 'Authoritative Voice' is absent from the core text; a Rating 4 fake ID costs 16,000¥ and Rating 6 costs 30,000¥ by the Creating a Credstick Table (p.239, agrees); Corporate Download is not in the library. Fake IDs are not modelled in the system.
- **hiring/face.md#6** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Investigation row is 200¥/day, agreeing with this unit.
- **hiring/face.md#7** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/face.md#16** — Tailored pheromones (M&M printed p.71) — bioware entry; a reference item with no mechanical hook beyond its listed Bio Index and cost.
- **hiring/face.md#32** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **hiring/index.md#4** — Errata callout. Checked against the book: the core rulebook has no section called 'Spells, Contacts, and Services' (searched the whole text layer). 'No SR3 book prices specialists by skill rating' is an absence claim across the library that I did not exhaustively search; the Baseline Shadowrun Payment Table is in the Shadowrun Companion, whose PDF has no text layer.
- **hiring/index.md#7** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#8** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#9** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#10** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#14** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Bodyguard/Security Duty row is 200¥/day, agreeing with this unit.
- **hiring/index.md#15** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#16** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Courier Run row is 1,000¥, agreeing with this unit.
- **hiring/index.md#17** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Datasteal row is 20% value of data, agreeing with this unit.
- **hiring/index.md#18** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#19** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#20** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#21** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Encryption/Decryption row is 200¥ per MP, agreeing with this unit.
- **hiring/index.md#22** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#23** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Hacking row is 1,000¥ x Host's Security Value, agreeing with this unit.
- **hiring/index.md#24** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Investigation row is 200¥/day, agreeing with this unit.
- **hiring/index.md#25** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Smuggling Run row is 5,000¥, agreeing with this unit.
- **hiring/index.md#26** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#27** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#28** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#29** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#30** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#31** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#32** — Shadowrun Companion pp.99-100 (Setting the fee, the Baseline Shadowrun Payment Table and how to use it). The PDF is 'no-text' and the SR-OCR dump of it is too garbled to confirm individual figures (it does show the table's rows, the '200¥/day' bodyguard line and the amoral-campaign and windfall passages). No code counterpart.
- **hiring/index.md#33** — Game-master guidance about how Mr. Johnson pays (MJLBB printed pp.20-21); no code counterpart. Read against the book: a budget he won't exceed, an initial lowball, expenses covered if asked, up-front pay never above half and rarely above a third, and gear worth up to 25% over budget all appear in the text. Whether 'the more information and support Johnson provides, the less he'll pay' is stated as such was not confirmed.
- **hiring/index.md#34** — Game-master guidance about how Mr. Johnson pays (MJLBB printed pp.20-21); no code counterpart. Read against the book: a budget he won't exceed, an initial lowball, expenses covered if asked, up-front pay never above half and rarely above a third, and gear worth up to 25% over budget all appear in the text. Whether 'the more information and support Johnson provides, the less he'll pay' is stated as such was not confirmed.
- **hiring/index.md#35** — Game-master guidance about how Mr. Johnson pays (MJLBB printed pp.20-21); no code counterpart. Read against the book: a budget he won't exceed, an initial lowball, expenses covered if asked, up-front pay never above half and rarely above a third, and gear worth up to 25% over budget all appear in the text. Whether 'the more information and support Johnson provides, the less he'll pay' is stated as such was not confirmed.
- **hiring/index.md#36** — Game-master guidance about how Mr. Johnson pays (MJLBB printed pp.20-21); no code counterpart. Read against the book: a budget he won't exceed, an initial lowball, expenses covered if asked, up-front pay never above half and rarely above a third, and gear worth up to 25% over budget all appear in the text. Whether 'the more information and support Johnson provides, the less he'll pay' is stated as such was not confirmed.
- **hiring/index.md#37** — Game-master guidance about how Mr. Johnson pays (MJLBB printed pp.20-21); no code counterpart. Read against the book: a budget he won't exceed, an initial lowball, expenses covered if asked, up-front pay never above half and rarely above a third, and gear worth up to 25% over budget all appear in the text. Whether 'the more information and support Johnson provides, the less he'll pay' is stated as such was not confirmed.
- **hiring/index.md#38** — Game-master guidance about how Mr. Johnson pays (MJLBB printed pp.20-21); no code counterpart. Read against the book: a budget he won't exceed, an initial lowball, expenses covered if asked, up-front pay never above half and rarely above a third, and gear worth up to 25% over budget all appear in the text. Whether 'the more information and support Johnson provides, the less he'll pay' is stated as such was not confirmed.
- **hiring/index.md#48** — The guide's own inference from the Companion's rule (one month's lifestyle plus gear): 1,000¥ at Low, 10,000¥ at High. The arithmetic follows the lifestyle table; the rule it applies is in the Shadowrun Companion (no text layer).
- **hiring/index.md#53** — Renting an enchanting shop costs 100 nuyen a day plus materials (MitS printed p.40) — read in the text layer and it agrees, but the page footer number is missing so the ledger cannot record the printed page. Enchanting shops are not modelled.
- **hiring/index.md#63** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **hiring/index.md#65** — Guide's own suggestion (fixers' 10-30% finder's fee, 'an equal share' for top freelancers); the books set no percentage. The Companion guidance that the fee is per runner is on SRComp p.99 (no text layer).
- **hiring/index.md#66** — Guide's own suggestion (fixers' 10-30% finder's fee, 'an equal share' for top freelancers); the books set no percentage. The Companion guidance that the fee is per runner is on SRComp p.99 (no text layer).
- **hiring/index.md#69** — Pairs each specialist with the 'nearest Companion baseline' — Shadowrun Companion p.100 figures (no text layer); the pairing itself is the guide's judgement.
- **hiring/index.md#70** — Pairs each specialist with the 'nearest Companion baseline' — Shadowrun Companion p.100 figures (no text layer); the pairing itself is the guide's judgement.
- **hiring/index.md#72** — Pairs each specialist with the 'nearest Companion baseline' — Shadowrun Companion p.100 figures (no text layer); the pairing itself is the guide's judgement.
- **hiring/index.md#74** — Pairs each specialist with the 'nearest Companion baseline' — Shadowrun Companion p.100 figures (no text layer); the pairing itself is the guide's judgement.
- **hiring/index.md#75** — Pairs each specialist with the 'nearest Companion baseline' — Shadowrun Companion p.100 figures (no text layer); the pairing itself is the guide's judgement.
- **hiring/index.md#76** — Pairs each specialist with the 'nearest Companion baseline' — Shadowrun Companion p.100 figures (no text layer); the pairing itself is the guide's judgement.
- **hiring/infiltrator.md#3** — Composite errata callout: 'Spurlock & Sprawl' (not a Shadowrun book; absent from the core text), Neural Silence gear (absent), muscle replacement (SR3 p.302, present), ruthenium polymers (M&M, present in the dermal sheath entry), and the Scenario C figure (12,000 × 4 × 1.5 = 72,000) all check; nothing here is modelled.
- **hiring/infiltrator.md#6** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/infiltrator.md#7** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/infiltrator.md#8** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/infiltrator.md#9** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/infiltrator.md#13** — Astral security background (printed p.237: bound patrolling spirits, wards and dual-natured watch animals); the guide agrees. No mechanical counterpart beyond the ward actor.
- **hiring/infiltrator.md#29** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **hiring/infiltrator.md#36** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **hiring/physical-adept.md#3** — Composite errata callout. Improved Reflexes (levels 1-3) not combining with technological or magical boosts (SR3 p.169) is implemented (SR3EActor.reflexBonus); initiative passes dropping 10 a pass (p.104) is implemented; Traceless Walk (MitS p.151), Melanin Control (SOTA64 p.67) and Wall Running (SOTA64 p.68) exist at the cited pages; 'Invisibility' and 'Silence' are spells, not adept powers, in the core rulebook. The Scenario C figure checks: 18,000 × 4 × 1.5 = 108,000.
- **hiring/physical-adept.md#6** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Bodyguard/Security Duty row is 200¥/day, agreeing with this unit.
- **hiring/physical-adept.md#7** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/physical-adept.md#8** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/physical-adept.md#14** — Astral Perception as an adept power (SR3 p.169): the power lets an adept perceive the astral, and the system has the astral-perception mode, but no mechanic hangs on the power item itself.
- **hiring/physical-adept.md#15** — Adept powers from other books (Traceless Walk and Missile Mastery, MitS printed pp.150-151; Wall Running, Melanin Control and Kinesics, SOTA64 pp.66-68). I confirmed each power exists at those pages; these powers are reference-only entries in the system (no mechanical channel).
- **hiring/physical-adept.md#16** — Adept powers from other books (Traceless Walk and Missile Mastery, MitS printed pp.150-151; Wall Running, Melanin Control and Kinesics, SOTA64 pp.66-68). I confirmed each power exists at those pages; these powers are reference-only entries in the system (no mechanical channel).
- **hiring/physical-adept.md#17** — Adept powers from other books (Traceless Walk and Missile Mastery, MitS printed pp.150-151; Wall Running, Melanin Control and Kinesics, SOTA64 pp.66-68). I confirmed each power exists at those pages; these powers are reference-only entries in the system (no mechanical channel).
- **hiring/physical-adept.md#18** — Weapon foci and Killing Hands working on the astral (SR3 pp.174-175): a weapon focus against astral opponents is on printed p.172 and 'An adept with astral perception can use the Killing Hands power to full effect on the astral plane' is on p.175 (image-only page, read via SR-OCR). The astral combat flow lets a focus wielder fight; 'spirit hunter' pay is table talk.
- **hiring/physical-adept.md#35** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **hiring/physical-adept.md#40** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **hiring/rigger.md#6** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/rigger.md#7** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/rigger.md#38** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **hiring/shaman.md#6** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Investigation row is 200¥/day, agreeing with this unit.
- **hiring/shaman.md#7** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Security Duty row is 200¥/day, agreeing with this unit.
- **hiring/shaman.md#9** — Shamanic lodge materials cost (Rating × Rating) × 1,000¥ on the Magical Gear Table, MitS printed p.169 — I read the table in the text layer (Shamanic Lodge Materials: (Rating x Rating) x 1,000Y), but the page's footer number is not in the text so the ledger cannot record the printed page. Not modelled in the system.
- **hiring/shaman.md#12** — Totem modifiers (printed pp.163-165): the rule that a totem gives bonus dice for some spells and spirits and penalties for others is in the text, and Bear favours health spells and forest spirits on p.160 ('a shamanist of Bear can only cast health spells and summon forest spirits') and on the Bear entry; the system holds the totem list only as descriptive text and applies no modifiers.
- **hiring/shaman.md#36** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **hiring/street-samurai.md#6** — Baseline Shadowrun Payment Table, Shadowrun Companion printed p.100 (PDF page 101 of the {FASA7905} scan) — image-only table, no text layer. Read from the page image: the Bodyguard/Security Duty row is 200¥/day, agreeing with this unit.
- **hiring/street-samurai.md#7** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/street-samurai.md#8** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/street-samurai.md#9** — Shadowrun Companion p.100 / p.101 baseline payment row. The PDF has no text layer and the SR-OCR text is too garbled to confirm the figure; the same figures are checked as a group on hiring/index.md. No code counterpart.
- **hiring/street-samurai.md#33** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **hiring/street-samurai.md#39** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **hiring/street-samurai.md#40** — House-rule text (hazard pay percentages and worked-example arithmetic): the guide marks it as not from any SR3 book, so there is nothing in the PDFs to check it against. The arithmetic was checked and is consistent.
- **index.md#3** — Statement about how the guide was produced (gists checked against the rulebooks, each rule carrying a citation) — method, not a game rule.
- **magic/awakened-primer.md#62** — Printed p.175 (astral damage: attacker's choice of Stun or Physical; wounds appear on the physical body; if the astral form dies the body dies) is an image-only page in the PDF. Read via the SR-OCR dump: the guide agrees. The code applies astral damage through the normal condition-monitor buttons, choosing the track from the attack's stun flag; nothing links the astral form's death to the body.
- **magic/awakened-primer.md#67** — World lore, no code counterpart. Checked against the book: the Ryumyo appeared near Mount Fuji on 24 December 2011 (printed p.25 and p.269); the guide agrees.
- **magic/awakened-primer.md#70** — World lore / law, no code counterpart. Checked against MitS printed p.11: spells, spirits and foci of Force 3 or higher are legally regulated in the UCAS and CAS, with permits available. The 'killing with magic is treated as premeditated' clause was not searched for.
- **magic/awakened-primer.md#72** — World lore (geography), no code counterpart. 'Meaning the Land of Promise ... Tir Tairngire takes up most of the former state of Oregon, along with portions of Washington and California' is on printed p.321 (pdf p.323); the name and founding in 2035 is on printed p.30 (pdf p.32).
- **magic/awakened-primer.md#73** — World lore, no code counterpart. Council of Princes, High Prince Lugh Surehand and the dragon Lofwyr's seat agree with printed p.30 and p.321; the Council being 'all-elven at first' is on p.30.
- **magic/awakened-primer.md#74** — An absence claim about the core rulebook: a search of the whole text layer finds no mention of immortal elves, so it agrees; nothing in code to check.
- **magic/awakened-primer.md#76** — World lore, no code counterpart. Corporate extraterritoriality is on printed p.22 (the Shiawase Decision) and agrees.
- **magic/awakened-primer.md#77** — World lore, no code counterpart. SINs (introduced by the UCAS in 2036; residents without one are 'probationary citizens' with few civil rights) are on printed p.238 and agree; 'harder to trace' is the guide's gloss.
- **magic/physical-adepts.md#64** — Book p.169: Improved Ability dice carry over equally to the skill's specializations. The dice are kept per skill name in derived.skillBonusDice; I did not trace a specialization roll path to confirm the dice reach it.
- **magic/spells.md#52** — Book p.180: a spell can have both a fetish and an exclusive modifier "but they must be separate in purpose" (and an unlimited version is learned as a separate spell). The code lets each limit be assigned to the drain or learning side independently (spell-limits.mjs side()); I could not tell what "separate in purpose" requires, so I cannot say whether the code honours it.
- **rules/combat.md#27** — A list of six unrelated actions (activate focus, call nature spirit, command a spirit, pick up/put down, use simple object). Each is a one-line Simple Action in the book (printed pp.105-107) and none is modelled beyond the generic 'Simple Action' mark; not itemised per action.
- **rules/combat.md#39** — Four Complex magic actions (banish, call elemental, control spirit, erase astral signature). Book lists them on printed p.107; none is charged or modelled individually (only the generic Complex mark exists).
- **rules/combat.md#149** — Matrix sourcebook p.18 (cold vs hot ASIST) — I read it in the text layer (PDF page 19, footer OCR reads "1s"), and a search of scripts/ finds no ASIST modelling, so the rule is not implemented; but the ledger cannot verify a printed page number from that OCR footer, so it cannot be recorded as not-implemented. The Matrix sourcebook is deliberately not a registered source book (CLAUDE.md).
- **rules/karma.md#64** — A claim about Magic in the Shadows (initiation, quickening, allies, magical groups cost Good Karma), outside the core-rulebook passages this page cites. Not read page-by-page here; the OCR of MitS does show Karma costs for initiation and magical-group membership. The code side is absent by the source's own note (TODO 219).
- **rules/skills.md#52** — Cited to TSS, a fan publication that is not in the library; the guide already says "not checked".
- **rules/skills.md#53** — No page for this skill was found in the library; the guide shows a dash and says so.
- **rules/skills.md#55** — Cited to TSS, a fan publication that is not in the library; the guide already says "not checked".
- **rules/skills.md#60** — Cited to TSS, a fan publication that is not in the library; the guide already says "not checked".
- **rules/skills.md#62** — No page for this skill was found in the library; the guide shows a dash and says so.
- **rules/skills.md#70** — No page for this skill was found in the library; the guide shows a dash and says so.
- **rules/skills.md#114** — Cited to TSS, a fan publication that is not in the library; the guide already says "not checked".
- **rules/skills.md#162** — Cited to TSS, a fan publication that is not in the library; the guide already says "not checked".
- **rules/vehicles.md#52** — Books differ; ruled. SR3 p.311 prints Cost 331,000¥; Rigger 3 Revised prints the DocWagon Osprey II at 935,000¥ (read by the maintainer, 2026-10-18; the OCR text garbles it as "93S.000¥", so it cannot be quoted as evidence here). The maintainer ruled the Rigger 3 figure: the pack's 935,000¥ stays.
- **rules/vehicles.md#60** — Books differ; ruled. The maintainer, 2026-10-18: use Rigger 3 Revised's numbers, which the pack already carries. SR3 p.306 says rigger adaptation costs 2,500¥; Rigger 3 Revised printed p.130 (PDF 132, read from the page image — the OCR is too garbled to quote) gives "Parts Cost: 2,800¥", the pack's figure. Nothing in scripts/ reads the item (a VCR rigger can rig any vehicle; see TODO 231).
- **rules/vehicles.md#74** — Books differ; ruled. The maintainer, 2026-10-18: use Rigger 3 Revised's numbers, which the pack already carries. SR3 p.312 prints Small Turret CF 7; Rigger 3 Revised printed p.141 (PDF 143, page image) prints Design Specifications CF 7 and Customization Specifications CF 8 — the pack's 8 is the customisation figure, for fitting a turret to an existing vehicle.
- **rules/vehicles.md#75** — Books differ; ruled. The maintainer, 2026-10-18: use Rigger 3 Revised's numbers, which the pack already carries. SR3 p.312 prints Mini-turret CF 6; Rigger 3 Revised printed p.141 (PDF 143, page image): Design Specifications CF 6, Customization Specifications CF 7 — the pack's 7.
- **sources.md#4** — Table of abbreviations (SR3 is the core rulebook, etc.); labels, no rule.
- **sources.md#20** — Absence claim (no SR3 book prices specialists by skill rating) plus a Companion citation (SRComp p.100, no text layer).
- **sources.md#22** — Statements about the library used for checking (Corporate Download is not in it; some gear in the original gists is in no book) — no game rule; not checkable against the PDFs.
- **sources.md#23** — Statements about the library used for checking (Corporate Download is not in it; some gear in the original gists is in no book) — no game rule; not checkable against the PDFs.
- **sources.md#27** — Terminology-replacement table. Read against the books: SR3 has the Spell Pool (p.44) not a Magic Pool; ritual sorcery uses a material link (MitS printed p.37, not pp.34-36 — the 'Material Link' passage is on p.37); Legality Codes like 6P-E (p.273); security codes Blue/Green/Orange/Red with 'UV' slang (p.205); Drain written +1(M) (p.162); Improved Reflexes is an adept power (p.169) and Increase Reflexes a spell (p.194). All agree except the material-link page range.
- **sources.md#28** — Terminology-replacement table row (meta-documentation of the guide's own corrections, not a claim about the system's code). Checked against the book: MitS's ritual sorcery section names 'Material Link' as the term, printed p.37 (pdf p.38), agreeing with the guide's citation. No code implements ritual sorcery's targeting link, so there is nothing to compare it against.
- **sources.md#29** — Terminology-replacement table. Read against the books: SR3 has the Spell Pool (p.44) not a Magic Pool; ritual sorcery uses a material link (MitS printed p.37, not pp.34-36 — the 'Material Link' passage is on p.37); Legality Codes like 6P-E (p.273); security codes Blue/Green/Orange/Red with 'UV' slang (p.205); Drain written +1(M) (p.162); Improved Reflexes is an adept power (p.169) and Increase Reflexes a spell (p.194). All agree except the material-link page range.
- **sources.md#30** — Terminology-replacement table. Read against the books: SR3 has the Spell Pool (p.44) not a Magic Pool; ritual sorcery uses a material link (MitS printed p.37, not pp.34-36 — the 'Material Link' passage is on p.37); Legality Codes like 6P-E (p.273); security codes Blue/Green/Orange/Red with 'UV' slang (p.205); Drain written +1(M) (p.162); Improved Reflexes is an adept power (p.169) and Increase Reflexes a spell (p.194). All agree except the material-link page range.
- **sources.md#31** — Terminology-replacement table. Read against the books: SR3 has the Spell Pool (p.44) not a Magic Pool; ritual sorcery uses a material link (MitS printed p.37, not pp.34-36 — the 'Material Link' passage is on p.37); Legality Codes like 6P-E (p.273); security codes Blue/Green/Orange/Red with 'UV' slang (p.205); Drain written +1(M) (p.162); Improved Reflexes is an adept power (p.169) and Increase Reflexes a spell (p.194). All agree except the material-link page range.
- **sources.md#32** — Terminology-replacement table. Read against the books: SR3 has the Spell Pool (p.44) not a Magic Pool; ritual sorcery uses a material link (MitS printed p.37, not pp.34-36 — the 'Material Link' passage is on p.37); Legality Codes like 6P-E (p.273); security codes Blue/Green/Orange/Red with 'UV' slang (p.205); Drain written +1(M) (p.162); Improved Reflexes is an adept power (p.169) and Increase Reflexes a spell (p.194). All agree except the material-link page range.
- **street/cyberware-grades.md#39** — Interpretive note that 'used' is half the price of the same grade new. The item sheet's Used grade is half the BASE price at basic Essence; a used alpha or beta has to be set by hand (the Essence total does read the text 'Used Alpha' as alpha).
- **street/cyberware-grades.md#45** — Pointer to the surgery procedures (M&M p.135 onward), which the system does not model; no separate rule stated in this unit.
- **street/gear-and-fencing.md#25** — The Ares Predator's row in the Heavy Pistols table (9M, SA, 450¥, Availability 3/24 hrs, Street Index .5, Legality 6P-E) cannot be read row by row from the text layer — the table columns come out as separate lists. The shipped pack matches the guide (packs-src/sr3e-sr3-firearms/ares-predator: 9M, SA, 3/24hrs, 450, .5); the Legality Code is not stored on the item.
- **street/sins.md#6** — Section heading citing SR3 pp.238-239, over background text about SINs and credsticks with no mechanical counterpart in the system.
- **street/sins.md#7** — Background / lore about SINs and credsticks (printed pp.238-239); no code counterpart. Read against the book: the guide agrees (UCAS SINs from 2036, probationary citizens, birth registration, corporate SINs, personal-data formula, arrest and criminal SINs, what a SIN is needed for, character-creation choice, credsticks as ID and credit card).
- **street/sins.md#8** — Background / lore about SINs and credsticks (printed pp.238-239); no code counterpart. Read against the book: the guide agrees (UCAS SINs from 2036, probationary citizens, birth registration, corporate SINs, personal-data formula, arrest and criminal SINs, what a SIN is needed for, character-creation choice, credsticks as ID and credit card).
- **street/sins.md#9** — Background / lore about SINs and credsticks (printed pp.238-239); no code counterpart. Read against the book: the guide agrees (UCAS SINs from 2036, probationary citizens, birth registration, corporate SINs, personal-data formula, arrest and criminal SINs, what a SIN is needed for, character-creation choice, credsticks as ID and credit card).
- **street/sins.md#10** — Background / lore about SINs and credsticks (printed pp.238-239); no code counterpart. Read against the book: the guide agrees (UCAS SINs from 2036, probationary citizens, birth registration, corporate SINs, personal-data formula, arrest and criminal SINs, what a SIN is needed for, character-creation choice, credsticks as ID and credit card).
- **street/sins.md#11** — Section heading citing SR3 pp.238-239, over background text about SINs and credsticks with no mechanical counterpart in the system.
- **street/sins.md#12** — Background / lore about SINs and credsticks (printed pp.238-239); no code counterpart. Read against the book: the guide agrees (UCAS SINs from 2036, probationary citizens, birth registration, corporate SINs, personal-data formula, arrest and criminal SINs, what a SIN is needed for, character-creation choice, credsticks as ID and credit card).
- **street/sins.md#13** — Background text (printed p.273): legal purchases leave credit trails, inventory and possibly surveillance footage, and sellers hand records to the police. The guide agrees; no code counterpart.
- **street/sins.md#14** — Section heading citing SR3 pp.238-239, over background text about SINs and credsticks with no mechanical counterpart in the system.
- **street/sins.md#15** — Background / lore about SINs and credsticks (printed pp.238-239); no code counterpart. Read against the book: the guide agrees (UCAS SINs from 2036, probationary citizens, birth registration, corporate SINs, personal-data formula, arrest and criminal SINs, what a SIN is needed for, character-creation choice, credsticks as ID and credit card).
- **street/sins.md#16** — Background / lore about SINs and credsticks (printed pp.238-239); no code counterpart. Read against the book: the guide agrees (UCAS SINs from 2036, probationary citizens, birth registration, corporate SINs, personal-data formula, arrest and criminal SINs, what a SIN is needed for, character-creation choice, credsticks as ID and credit card).
- **street/sins.md#17** — Background / lore about SINs and credsticks (printed pp.238-239); no code counterpart. Read against the book: the guide agrees (UCAS SINs from 2036, probationary citizens, birth registration, corporate SINs, personal-data formula, arrest and criminal SINs, what a SIN is needed for, character-creation choice, credsticks as ID and credit card).
- **street/sins.md#18** — Background / lore about SINs and credsticks (printed pp.238-239); no code counterpart. Read against the book: the guide agrees (UCAS SINs from 2036, probationary citizens, birth registration, corporate SINs, personal-data formula, arrest and criminal SINs, what a SIN is needed for, character-creation choice, credsticks as ID and credit card).
- **street/sins.md#19** — Section heading citing SR3 pp.238-239, over background text about SINs and credsticks with no mechanical counterpart in the system.
- **street/sins.md#20** — Background / lore about SINs and credsticks (printed pp.238-239); no code counterpart. Read against the book: the guide agrees (UCAS SINs from 2036, probationary citizens, birth registration, corporate SINs, personal-data formula, arrest and criminal SINs, what a SIN is needed for, character-creation choice, credsticks as ID and credit card).
- **street/sins.md#46** — Legal background with no code counterpart. Checked against MitS printed p.11: Force 3 or higher magic is regulated in the UCAS and CAS with permits available, and a felony committed with magic is always premeditated. The guide agrees.
- **street/sins.md#48** — Legal background with no code counterpart. Checked against MitS printed p.11: reading astral signatures has the same status as fingerprinting or DNA testing in forensic science. The guide agrees.
- **world/index.md#4** — Setting fact, no code counterpart; checked against SR3 p.35 and NS p.104: agrees. The latest dated events are 2060 (SR3 p.35, the Corporate Court and Fuchi; NS p.104, a post of 28 September 2060); fixed 2026-10-18 from "2060-61", as neither book reaches 2061. The later events are in the GM-only journal (packs-src/sr3e-gm-sixth-world).
- **world/index.md#16** — Setting fact, no code counterpart; checked against SR3 p.22 (heading: "And So It Came to Pass ..." section on the Seretech and Shiawase decisions): agrees. The page opens its account of "two Supreme Court rulings, made in 1999 and 2001".
- **world/index.md#21** — Setting fact, no code counterpart; checked against SR3 p.8: agrees. Quotes "a law unto themselves", the nuyen as global monetary standard, and "When the megacorps want a job done but don't want to dirty their hands, they need a shadowrun".
- **world/index.md#25** — Setting fact, no code counterpart; checked against SR3 p.31 (Show Me the Money, 2032-2033): agrees. Quotes "The Corporate Court takes over Global Financial Services. It moves GFS to the Zurich-Orbital Habitat and renames it the Zurich-Orbital Gemeinschaft Bank"; the 2020 entry says GFS replaced the World Bank.
- **world/index.md#26** — Setting fact, no code counterpart; checked against SR3 p.31 (2048 entry): agrees. Operation Reciprocity, the Veracruz Settlement (Aztlan-citizen major shareholders of "foreign" subsidiaries) and the Panama Canal as a Pan-Corporate Zone under the Corporate Court all match.
- **world/index.md#27** — Setting fact, no code counterpart; checked against SR3 p.31 (Yamatetsu, Big Seven to Big Eight, 2041-42) and SR3 p.35 (Flight 1118, 2059; David Hague; Wuxing): agrees. The book dates Flight 1118 and the Hague seat to 2059, so this is not a later-event problem.
- **world/index.md#32** — Setting fact, no code counterpart; checked against MJLBB p.17 and p.18: agrees. p.17: "Corporate Johnsons are the most common by far", "his funding comes from secret accounts earmarked for black ops"; p.18: "the corp will deny all knowledge and simply replace him".
- **world/index.md#33** — Setting fact, no code counterpart; checked against SR3 pp.34-35: agrees. Fuchi and Renraku are the corp war of the moment; "Lanier's transfer in 2058 was just the beginning of trouble for Renraku and Fuchi".
- **world/index.md#38** — Setting fact, no code counterpart; checked against SR3 p.35: agrees. Big Eight "do their best to quash the smaller corps"; "with much resulting business for shadowrunners"; "Lucien Cross, CAT's chief exec, survived three assassination attempts in 2058 alone".
- **world/index.md#39** — Setting fact, no code counterpart; checked against NS p.95 (Shiawase infighting), NS p.88 (Telestrian family infighting), SR3 p.35 and NS p.96 (Yamatetsu traditionalists vs the new ork chairman): agrees.
- **world/index.md#40** — Setting fact, no code counterpart; checked against NS p.83 (United Corporate Council): agrees.
- **world/index.md#43** — Setting fact, deliberate for the campaign date. NS pp.92-93 says Mitsuhama "In the past" called on the Seattle yakuza, before their secession; New Seattle dates the secession only by its 2060 posts. The maintainer's GM-only journal (packs-src/sr3e-gm-sixth-world/the-sixth-world-after-october-2059-gm-only.*.json, "The yakuza break with Japan") places it after October 2059, the date these pages describe, so the guide's present tense is right for that date (checked 2026-10-18).
- **world/index.md#44** — Setting fact, no code counterpart; checked against NS p.102: agrees. "The sokaiya use traditional yakuza business methods such as stock buys paired with blackmail to exert influence on various corporations and so divert money to yakuza operations."
- **world/index.md#45** — Setting fact, no code counterpart; checked against NS p.96: agrees. Wuxing "the driving force behind the Pacific Prosperity Group"; PPG formed against Japanese dominance (NS p.81); a runner bets "Triad operations will be targeted at rival corporate interests in the metroplex, especially Mitsuhama" - the guide correctly says "runners claim".
- **world/index.md#47** — Setting fact, no code counterpart; checked against NS p.76: agrees. Power grid (Shiawase/Gaeatronics), databases (Renraku), telecomm (Pacific Rim Communications), grid-guide traffic (Mitsuhama) and policing (Lone Star) are all corporate contracts.
- **world/index.md#48** — Setting fact, no code counterpart; checked against NS p.84 (Gaeatronics "Owned and operated by the Salish-Shidhe Council") and NS pp.87-88 (Telestrian: "The Council of Princes owns 5 percent of the company", a runner's post): agrees.
- **world/index.md#49** — Setting fact, no code counterpart; checked against NS p.81 and p.90 (Aztechnology barred from California and Tir Tairngire; interests there "controlled by a complex maze of shells and holding companies. The strings ... get pulled from Seattle") and NS p.95 (Saeder-Krupp banned from Tir Tairngire and California; "corporate watchers" in Seattle): agrees. Nuance: the shells are described for Aztechnology; Saeder-Krupp is described as using watchers.
- **world/index.md#50** — Setting fact, no code counterpart; checked against SR3 p.30 (Have Yourself a Free City sidebar): agrees. New York "got rebuilt by the corps in exchange for certain concessions that left the tycoons effectively running the place"; Los Angeles: "various mouthpiece leaders have been dancing to corporate hymns".
- **world/index.md#52** — Setting fact, no code counterpart; checked against NS p.79 (Humanis quietly funds Alamos 20,000 and other terrorist groups), NS p.80 (ORC leaders "slide information and resources" to pro-Awakened terror groups - a runner's post) and NS pp.83-84 (Kenneth Brackhaven, nephew of Karl Brackhaven; contributed to at least six district mayors' campaigns): agrees. The book words the last as "contributed to the campaigns"; the guide says "paid for".
- **world/index.md#54** — Setting fact, no code counterpart; checked against SR3 p.31: agrees. "in 2037 made the startling announcement that he owned 63 percent of Saeder-Krupp stock ... name himself president and CEO".
- **world/index.md#55** — Setting fact, no code counterpart; checked against SR3 p.34: agrees. "The will was a master stroke of manipulation from beyond the grave"; Draco Foundation set up to administer all bequests; assassinated on the night of his inauguration.
- **world/index.md#56** — Setting fact, no code counterpart; checked against NS p.104: agrees. A runner's post: "the elaborate chess game Lung and Ryumyo seem to be playing along the Pacific Rim"; the guide correctly labels it rumor.
- **world/index.md#60** — Setting fact, no code counterpart; checked against MJLBB pp.17-18 (Types of Johnsons): agrees.
- **world/index.md#61** — Setting fact, deliberate for the campaign date. Fuchi, its factions and Novatech are dated 2059 (SR3 p.35); the Mafia succession is open in October 2059 because the GM-only journal (packs-src/sr3e-gm-sixth-world/the-sixth-world-after-october-2059-gm-only.*.json) places Bigio's appointment after it; Humanis vs the Empowerment Coalition is undated (NS pp.79-81). Agrees with the campaign date.
- **world/index.md#62** — Setting fact, no code counterpart; checked against NS p.93 (Mitsuhama "makes examples of runners who double-cross them") and NS p.91 (Cross Corp: "a Seraphim agent corners you in a dark alley ... you'll be doing them a little favor now and again"): agrees.
- **world/megacorporations.md#4** — Setting fact, no code counterpart; checked against NS pp.89-96 (the "Megacorporations" section runs Ares to Yamatetsu) and NS p.2 ("the world of 2060"): agrees. Security descriptions in those entries are Shadowland posts, as the note says. The Renraku lockdown (NS p.29-30) is dated December 2059, after the page date, and this page does not mention it.
- **world/megacorporations.md#6** — Setting fact, no code counterpart; checked against SR3 pp.31-35 ("Show Me the Money" and "Corporate Machinations"): agrees.
- **world/megacorporations.md#7** — Setting fact, no code counterpart; checked against SR3 p.31: agrees. Damien Knight's 2033 "Nanosecond Buyout" gave him "22 percent of Ares"; Knight and CEO Leonard Aurelius "loathed each other on sight".
- **world/megacorporations.md#8** — Setting fact, no code counterpart; checked against SR3 p.31: agrees. In May 2034 Matrix Systems of Boston's founders died; Villiers (already a 49-percent holder) "bought the company for pennies" and used the research data to buy his way into Fuchi. Nuance: the book calls it a "two-horse corp", not a failed one.
- **world/megacorporations.md#9** — Setting fact, no code counterpart; checked against SR3 p.31: agrees. "in 2037 made the startling announcement that he owned 63 percent of Saeder-Krupp stock (the backbone of the BMW corporate empire)" and renamed BMW the Saeder-Krupp Corporation.
- **world/megacorporations.md#10** — Setting fact, no code counterpart; checked against SR3 p.31: agrees. Yamatetsu did not break into the "Big Seven" until 2041 and "had carved out its niche by 2042, turning the Big Seven into the Big Eight".
- **world/megacorporations.md#11** — Setting fact, no code counterpart; checked against SR3 p.31 (2048 entry): agrees.
- **world/megacorporations.md#12** — Setting fact, no code counterpart; checked against SR3 pp.34-35: agrees. Lanier 2058, Fuchi's three factions, Villiers's Novatech, Yamatetsu's chairman dying in 2059 with shares to his ork son Yuri, the move to Vladivostok, and Wuxing taking the Court seat are all dated 2058-59 in the book.
- **world/megacorporations.md#16** — Setting fact, no code counterpart; checked against NS pp.89-90: agrees. Detroit HQ; "number-one gun supplier to Weapons World"; Knight Errant and trucking/air freight subsidiaries; "negotiated some lucrative sub-contracts with Federated-Boeing".
- **world/megacorporations.md#17** — Setting fact, no code counterpart; checked against NS p.90: agrees. President/CEO Juan Atzcapotzalco; Home Office Tenochtitlan; Seattle is the headquarters of the Northwestern Division; "an important beachhead for Aztechnology in North America".
- **world/megacorporations.md#18** — Setting fact, no code counterpart; checked against SR3 p.35 and NS p.94: agrees. The Fuchi (now Novatech) compound "consists of seven skyscrapers, each of a different height, around an eighth central building" (NS p.94); Fuchi's three factions are SR3 p.34-35. The seven-towers sentence is the NS page, not SR3 p.35.
- **world/megacorporations.md#19** — Setting fact, no code counterpart; checked against NS p.92 (Toshiro Mitsuhama, Kyoto, six black-and-silver skyscrapers on Lake Washington) and NS p.76 (the grid-guide contract): agrees since the 0.7.0 citation fix (68d39066).
- **world/megacorporations.md#20** — Setting fact, no code counterpart; checked against NS p.30 and NS p.94: agrees. NS p.30: the arcology can "provide for all the daily needs of its nearly 100,000 inhabitants"; NS p.94: President/CEO Inazo Aneki (the book adds "on indefinite leave; interim CEO Haruhiko Nakada", a 2060 detail the guide omits).
- **world/megacorporations.md#21** — Setting fact, no code counterpart; checked against NS pp.94-95: agrees. Rhine-Ruhr Megaplex, German Alliance; Seattle Division "None (officially)"; small factories owned by S-K subsidiaries; "corporate watchers chosen by Lofwyr".
- **world/megacorporations.md#22** — Setting fact, no code counterpart; checked against NS p.95: agrees. Tadashi Shiawase, Osaka; "Twin towers of steel and mirrored glass" in Tacoma; fusion plant "near glow city in Redmond"; "public-works contract with the metroplex government".
- **world/megacorporations.md#23** — BOOKS DIFFER on who "runs" Yamatetsu: NS p.96 lists "President/CEO: Saru Iwano" and calls Yuri the "new ork chairman"; SR3 p.35 says the chairman Tadamako Shibanokuji's shares reverted to his ork son Yuri and that Yamatetsu relocated to Vladivostok rather than depose him. The guide's "Run by: Yuri Shibanokuji" follows SR3 p.35; the NS CEO name is not given. Vladivostok HQ and "Hiring metahumans in Seattle" (NS p.96) agree.
- **world/megacorporations.md#26** — Setting fact, no code counterpart; checked against SR3 p.35 and NS p.96: agrees. President/CEO Wu Lung-Wei, Hong Kong Free Enterprise Enclave; Court seat after David Hague's death; "hiring aggressively in the metroplex".
- **world/megacorporations.md#27** — Setting fact, no code counterpart; checked against SR3 p.35 and NS pp.90-91: agrees. Lucien Cross, Montreal (Republic of Quebec); "interested in expanding into the UCAS market"; Cross Advanced Electronics, Cross Plaza, Everett.
- **world/megacorporations.md#28** — Setting fact, no code counterpart; checked against NS pp.91-92: agrees. Director Nadja Daviar; HQ Federal District of Columbia, UCAS; "taking up five floors of a building in the University District"; the office covers the Pacific Northwest "including Tir Tairngire".
- **world/megacorporations.md#29** — Setting fact, no code counterpart; checked against NS pp.89-90 (Ares Macrotechnology): agrees.
- **world/megacorporations.md#30** — Setting fact, no code counterpart; checked against NS p.91 (Aurelius sold his Ares stock and backed "Damien Knight's other worst enemy"; his son Nicholas runs Cross Advanced Electronics) and NS pp.77 and 89-90: agrees. Also read: Ares execs are ex-military, Knight Errant guards the Ares Building, Ares Arms uses KE to test prototypes (NS p.77), Ares is "something of an ally" of Federated-Boeing.
- **world/megacorporations.md#31** — Setting fact, no code counterpart; checked against NS p.81 and p.90 (Aztechnology): agrees.
- **world/megacorporations.md#32** — Setting fact, no code counterpart; checked against NS pp.81 and 90: agrees. Banned from California and Tir Tairngire with interests there run by "a complex maze of shells and holding companies"; "At least one battalion of Aztlan troops"; watcher spirits then guard elementals; blood-magic rumours; Matrix host linked to the Tenochtitlan PLTG; Aztlan/Seattle relations "cool but cordial".
- **world/megacorporations.md#33** — Setting fact, no code counterpart; checked against SR3 p.35 and NS pp.90-91 (Cross Applied Technologies): agrees.
- **world/megacorporations.md#34** — Setting fact, no code counterpart; checked against SR3 p.35 and NS pp.90-91: agrees. Three assassination attempts in 2058 alone (SR3 p.35); the Seraphim black-ops division; "Cross Corp prefers to take intruders alive"; trace-heavy ice and a later visit from a Seraphim agent; a fixer seen visiting the Draco Foundation (NS pp.91).
- **world/megacorporations.md#36** — Setting fact, no code counterpart; checked against SR3 p.34 and NS pp.83, 91-92: agrees. Dunkelzahn's will provided for the Draco Foundation, "with Daviar as chairman of the board"; Sassinian is "a Salish-area sasquatch"; the Council of Princes refused an office; "The Draco Foundation is a big-big-big employer of shadowrunners"; a Draco Foundation member of the UCC (Morgan Gallagher).
- **world/megacorporations.md#37** — Setting fact, no code counterpart; checked against SR3 pp.34-35 (Fuchi): agrees.
- **world/megacorporations.md#39** — Setting fact, no code counterpart; checked against NS pp.92-93 (Mitsuhama): agrees.
- **world/megacorporations.md#40** — Setting fact, deliberate for the campaign date. NS pp.92-93 says Mitsuhama "In the past" called on the Seattle yakuza, before their secession; New Seattle dates the secession only by its 2060 posts. The maintainer's GM-only journal (packs-src/sr3e-gm-sixth-world/the-sixth-world-after-october-2059-gm-only.*.json, "The yakuza break with Japan") places it after October 2059, the date these pages describe, so the guide's present tense is right for that date (checked 2026-10-18).
- **world/megacorporations.md#41** — Setting fact, no code counterpart; checked against SR3 pp.34-35 (Renraku): agrees.
- **world/megacorporations.md#42** — Setting fact, no code counterpart; checked against SR3 pp.34-35 and NS p.30: agrees. Lanier's 2058 seat and Renraku's advances "just months after Lanier joined the board" (SR3 p.34); mid-2059 charges dropped, Lanier sold his Renraku stock to the Zurich-Orbital Bank (SR3 p.35); the arcology holds "nearly 100,000 inhabitants" (NS p.30). The December 2059 lockdown is not mentioned, correctly for October 2059.
- **world/megacorporations.md#43** — Setting fact, no code counterpart; checked against SR3 p.31 and NS pp.94-95 (Saeder-Krupp): agrees.
- **world/megacorporations.md#45** — Setting fact, no code counterpart; checked against NS p.76 and pp.95-96 (Shiawase): agrees.
- **world/megacorporations.md#46** — Setting fact, no code counterpart; checked against SR3 p.22 and NS pp.76, 95-97: agrees. The Shiawase decision followed a botched attack on a Shiawase, Inc. nuclear plant (SR3 p.22); Shiawase Atomics maintains the grid and wants the generating contract (NS p.76); intelligence network "more often than not the corp knows about it"; net-guns and knockout gas; ice is "trace and maybe some deck-burning drek" (NS p.95-96).
- **world/megacorporations.md#47** — Setting fact, no code counterpart; checked against SR3 p.35 and NS p.81, p.96 (Wuxing): agrees.
- **world/megacorporations.md#48** — Setting fact, no code counterpart; checked against SR3 p.35 and NS pp.81, 96: agrees. A "mom-and-pop corp jumped up to the big time" by Dunkelzahn's cash; Hague's Court seat; PPG formed "to break the Japanese economic stranglehold on the Pac Rim"; not endeared to the Japanacorps; Federated-Boeing "also a member of the PPG"; a runner predicts Triad action on Wuxing's behalf.
- **world/megacorporations.md#49** — Setting fact, no code counterpart; checked against SR3 p.35 and NS p.96 (Yamatetsu): agrees.
- **world/megacorporations.md#50** — Setting fact, no code counterpart; checked against SR3 p.35 and NS p.96: agrees. Chairman Tadamako Shibanokuji died in 2059, shares reverted to his ork son Yuri, HQ moved to Vladivostok (SR3 p.35); "Yamatetsu has no friends among the Japanacorps" (NS p.96).
- **world/megacorporations.md#52** — Setting fact, no code counterpart; checked against NS pp.83-89 (Seattle's local corporations): agrees.
- **world/megacorporations.md#53** — Setting fact, no code counterpart; checked against NS p.83: agrees. "Seattle's local corps employ a higher percentage of the metroplex's population ... they have a home-field advantage in Seattle".
- **world/megacorporations.md#55** — Setting fact, no code counterpart; checked against NS p.84 and p.96: agrees. Federated-Boeing is "the largest employer in the metroplex"; "Both megacorps have tried to buy out FB at various points and failed"; Wuxing note: FB is "also a member of the PPG".
- **world/megacorporations.md#56** — Setting fact, no code counterpart; checked against NS pp.83-84: agrees. Brackhaven Investments is the umbrella company for Kenneth Brackhaven; contributions "covers the entire spectrum from Technocrat to One World partyites"; his uncle Karl Brackhaven is president of the Seattle Humanis chapter.
- **world/megacorporations.md#57** — Setting fact, no code counterpart; checked against NS pp.84-85: agrees. Owned and operated by the Salish-Shidhe Council; a runner says it is "covertly supporting eco-terrorist attacks on competing operations".
- **world/megacorporations.md#58** — Setting fact, no code counterpart; checked against NS p.87: agrees. "PRC runs the Seattle LTG".
- **world/megacorporations.md#59** — Setting fact, no code counterpart; checked against NS pp.87-88: agrees. "The largest and most aggressive conglomerate in Tir Tairngire"; "The Council of Princes owns 5 percent of the company" (a runner's post).
- **world/megacorporations.md#60** — Setting fact, no code counterpart; checked against NS p.85 and p.88: agrees. Universal Omnitech bought Ingersoll and Berkley in 2057; competition with Telestrian in biotech.
- **world/megacorporations.md#61** — Setting fact, no code counterpart; checked against NS p.88: agrees. Headquarters Dallas, Texas, CAS; "UniOil's chief of security was a dragon (yes, a dragon) named Haesslich" - a runner's post (FastJack).
- **world/megacorporations.md#62** — Setting fact, no code counterpart; checked against NS p.84 (Dassurn) and NS p.86 (Microdeck, "more runs in the works"): the guide now says only those two are known to hire runners, which agrees (0.7.0, 68d39066).
- **world/politics-and-security.md#6** — Setting fact, no code counterpart; checked against SR3 p.28 and NS p.76: agrees. SR3 p.28: "Lone Star took over law enforcement in the Seattle Metroplex in 2025, after the Seattle Police Department had the bad judgment to go on strike. The governor declared the strike illegal, fired them all and hired the cop corp"; NS p.76: "the law in Seattle has become a business like any other".
- **world/politics-and-security.md#8** — Setting fact, no code counterpart; checked against NS p.76 and p.78: agrees. Lone Star, HQ Austin, Texas, is "the official provider of policing to the Seattle metroplex"; p.78: "Lone Star has authority over all other security corps in the metroplex".
- **world/politics-and-security.md#9** — Setting fact, no code counterpart; checked against NS p.77: agrees. Knight Errant: Detroit, "The brainchild and pet project of Ares CEO Damien Knight", "Seattle's second-largest security provider", training academy in Renton, KE personnel "considered elite" against Lone Star's "beat cops".
- **world/politics-and-security.md#10** — Setting fact, no code counterpart; checked against NS p.78: agrees. "At least twenty different private security providers operate in Seattle ... Eagle Security, Hard Corps, Inc. and Wolverine Security"; the other corps "can only take action on a customer's site, and keep a perp from escaping until Lone Star shows up".
- **world/politics-and-security.md#11** — Setting fact, no code counterpart; checked against NS p.76: agrees. Knight Errant "would love to get hold of that big, juicy city contract"; Sioux-based Eagle Security "wouldn't mind getting it either", but "it's hard to imagine the government trusting a NAN-based corp".
- **world/politics-and-security.md#12** — Setting fact, no code counterpart; checked against NS p.76: agrees. "he recently re-established the Shadowriders, a covert black-ops division of Lone Star Seattle"; Marrs "has saps in place to take the fall if necessary".
- **world/politics-and-security.md#13** — Setting fact, no code counterpart; checked against NS p.77: agrees. The "Dips" (Department of Magical Investigation, DPI) investigate "all crimes involving magic", read crime scenes astrally, and "Lone Star controls the licensing and certification of magicians in Seattle".
- **world/politics-and-security.md#14** — Setting fact, no code counterpart; checked against NS p.78 (the military: the Metroplex Guard): agrees.
- **world/politics-and-security.md#15** — Setting fact, no code counterpart; checked against NS p.78: agrees. The Guard "has a lot of leeway in choosing who gets in ... resulted in a 'weeding out' of metahumans"; "It's an open secret that the Humanis Policlub recruits from the Metroplex Guard, and a few officers and senior NCOs also hold key positions in Humanis". The Joint Task Force Seattle material on the same page follows the Renraku lockdown (December 2059) and the guide correctly leaves it out.
- **world/politics-and-security.md#18** — Setting fact, no code counterpart; checked against NS p.79: agrees. "Policlubs fall into three broad camps: anti-Awakened/anti-metahuman, pro-metahuman, and generally pro-civil rights and liberties"; two types, "political/fraternal organizations and terrorist groups"; "A third type of group does exist, but in such a shadowy and unsubstantiated way that they are generally dismissed as rumors" (the Human Nation).
- **world/politics-and-security.md#20** — Setting fact, no code counterpart; checked against SR3 p.28 and NS pp.79-80: agrees. SR3 p.28: "the founding of the Humanis Policlub ... in 2023"; NS p.79: Leader Karl Brackhaven; "they quietly fund such associations as Alamos 20,000, the Hand of Five and other terrorist groups"; "Humanis draws in members and quietly diverts the most violent and virulent to Alamos 20K and their ilk"; treats metahumanity "as a disease rather than a natural state of being".
- **world/politics-and-security.md#21** — Setting fact, no code counterpart; checked against NS p.80: agrees. Leader Jasper Squashright; "grassroots metahuman-rights organization, mostly devoted to the cause of orks"; a runner says ORC "have a pretty decent war chest" and pays well; another says ORC bigwigs "slide information and resources" to pro-Awakened groups "like the Sons of Sauron and the Children of the Sixth World" - runners' posts, as the guide says.
- **world/politics-and-security.md#22** — Setting fact, no code counterpart; checked against NS p.80: agrees. Leader Libby Chalmers; the Timmons Memorial Fund from Dunkelzahn's will; the Coalition "has been helping groups like ORC and Mothers of Metahumans"; a runner says Chalmers "is more than willing to spend Coalition money on shadowrunners".
- **world/politics-and-security.md#23** — Setting fact, no code counterpart; checked against NS p.83-84: Kenneth Brackhaven, Karl's nephew, heads Brackhaven Investments (UCC seat Norman Jones) and contributed to the campaigns of at least six district mayors: agrees since the 0.7.0 wording fix (68d39066).
- **world/politics-and-security.md#24** — Setting fact, no code counterpart; checked against NS p.79: agrees. The Human Nation is named as the example of the rumoured third kind of group, and the sentence "Humanis operates as a front organization for anti-Awakened terrorist groups like Alamos 20,000, Human Nation, the Hand of Five and others" starts at the foot of p.79 and ends at the top of p.80. The guide's "NS p.80 then lists it" is accurate for the second half of that sentence.
- **world/politics-and-security.md#27** — Setting fact, no code counterpart; checked against NS p.80 and SR3 p.27: agrees. NS p.80: "In 2042, the UCAS granted Seattle the right to send its own representatives to any nations considered vital to its survival"; SR3 p.27: the Treaty of Denver provided "the maintenance of cities like Seattle as extraterritorial extensions of various governments".
- **world/politics-and-security.md#28** — Setting fact, no code counterpart; checked against NS p.81 (Foreign Relations: Aztlan, California Free State, Japanese Imperial State, Korea, Native American Nations, Tir Tairngire): agrees.
- **world/politics-and-security.md#29** — Setting fact, no code counterpart; checked against NS p.81: agrees. "Aztlan/Seattle relations are currently cool but cordial"; Seattle is Aztechnology's major West Coast market; Aztlan tested its clout by "trying to dock a warship in Everett".
- **world/politics-and-security.md#30** — Setting fact, no code counterpart; checked against NS p.81: agrees. Relations "are split"; the CFS "sees Seattle as a potential economic and military ally against the Tir"; a runner says California uses Seattle "as a staging ground for intel ops in Tir Tairngire".
- **world/politics-and-security.md#31** — Setting fact, no code counterpart; checked against NS p.81: agrees. The Pacific Prosperity Group "has reduced Japan's influence in Seattle".
- **world/politics-and-security.md#32** — Setting fact, no code counterpart; checked against NS p.81: agrees. Seattle's ties with Korea have grown; "Wuxing, Inc., the PPG's driving force, has already set up corporate offices in the metroplex".
- **world/politics-and-security.md#33** — Setting fact, no code counterpart; checked against NS p.81: agrees. UCAS troops in Seattle "awakened old hostilities"; "some in the NAN would like to take over Seattle".
- **world/politics-and-security.md#34** — Setting fact, no code counterpart; checked against NS p.81: agrees. "Relations between Land of Promise and Seattle ... have been strained since Dunkelzahn's assassination"; the Tir "needs its trade agreements with Seattle, which is its pipeline to the rest of the world, and also its pressure valve for Tir dissidents".
- **world/politics-and-security.md#35** — Setting fact, no code counterpart; checked against SR3 pp.27-30 (history of the nations): agrees.
- **world/politics-and-security.md#36** — Setting fact, no code counterpart; checked against SR3 pp.27-30: agrees. p.27: the Treaty of Denver "acknowledged the sovereignty of the NAN over most of western North America"; p.30: the CAS broke away "A year later" than 2033 (2034), Tir na nOg (Christmas Day 2034), Tir Tairngire (2035), the Council of Princes admitted the dragon Lofwyr; Greater San Francisco under "a council of Japanese megacorps".
- **world/underworld.md#4** — Setting fact, no code counterpart; checked against NS pp.97-106: agrees. The Mafia section is an intercepted report from consigliere "Uncle Al" Cavalieri to Rowena O'Malley (NS p.97-98); the Seoulpa section is "from Lone Star's secret files" (NS p.104). The latest dated post in the section is 28 September 2060.
- **world/underworld.md#7** — Setting fact, no code counterpart; checked against SR3 p.8, NS p.82, MJLBB p.18: agrees. SR3 p.8: "The Mafia, Yakuza and other crime syndicates have grown explosively as their networks provide anything that people will buy"; NS p.82: Seattle's "status as an island of UCAS law in the middle of NAN territory, so close to the route across the strait to Russia" makes it a smuggling hub; MJLBB p.18: a street Johnson's "funding and resources are probably far less than a corporate Johnson's" but the group can offer "protection, illegal services or extra bodies".
- **world/underworld.md#9** — Setting fact, no code counterpart; checked against SR3 p.35 and NS pp.97-101 (the Mafia-yakuza war): agrees.
- **world/underworld.md#11** — Setting fact, no code counterpart; checked against SR3 p.35 and NS p.97: agrees. SR3 p.35: "2030: Mafia-Yakuza war breaks out in Seattle when the leaders of both syndicates are assassinated. After many deaths, the worn-out organizations call a truce."; NS p.97: "The deaths of Don O'Malley and the yakuza oyabun ... finally brought about a cease-fire in 2031."
- **world/underworld.md#12** — Setting fact, no code counterpart; checked against SR3 p.35: agrees. "2032: The oyabun of the Yakuza in Chiba, Japan sends Korean bosses to Seattle to rebuild" the organizations.
- **world/underworld.md#13** — Setting fact, no code counterpart; checked against SR3 p.35 and NS pp.101, 104: agrees. SR3 p.35 dates the purge of the Korean bosses 2042; NS p.101 "In 2043, yakuza assassins purged Seattle of its Korean bosses"; NS p.104 has Kyu surviving "the yakuza purge of Koreans from their ranks in 2044" - the guide's disagreement note is accurate.
- **world/underworld.md#14** — Setting fact, no code counterpart; checked against SR3 p.35: agrees. "2044: Hanzo Shotozumi is appointed head of the Seattle Yakuza. His strong-arm tactics spark renewed hostilities between the Yaks and the Mafia. Don James O'Malley comes out of retirement". (NS p.101 puts Shotozumi's appointment right after the 2043 purge; the guide cites SR3.)
- **world/underworld.md#15** — Setting fact, no code counterpart; checked against SR3 p.35 and NS p.97: agrees. SR3 p.35: "2058: Don O'Malley is shot dead outside his Seattle home, spawning an all-out Mob war as Mafia, Yakuza, Triads and Rings go at each other's throats"; NS p.97: shot "on New Year's Day, 2058" by "an assassin working for the organization known as Chimera".
- **world/underworld.md#16** — Setting fact, no code counterpart; checked against NS p.101 and NS p.97: agrees. NS p.101: "After O'Malley was killed in 2058, the yakuza seized large segments of Seattle's criminal markets in the resulting confusion" (the book names 2058 only); NS p.97: "The Commissione put Don Leo 'the Lion' McCaskill of Milwaukee in charge of the situation". The same page then says the Commissione "appointed Maurice 'Butcher' Bigio" capo - undated; see underworld#19.
- **world/underworld.md#18** — Setting fact, no code counterpart; checked against NS pp.97-100 (the Mafia): agrees.
- **world/underworld.md#19** — Setting fact, deliberate for the campaign date. NS p.97 reports the Commissione appointing Bigio capo of Seattle, in posts dated September 2060 with no date for the appointment. The GM-only journal (packs-src/sr3e-gm-sixth-world/the-sixth-world-after-october-2059-gm-only.*.json, "The Mafia: Bigio becomes capo") places it after October 2059, so the guide's "who will be capo … is the question of the moment" is right for that date. The guide's cite for "arranged O'Malley's death" should include NS p.98.
- **world/underworld.md#24** — Setting fact, no code counterpart; checked against NS pp.97-100 and MJLBB pp.53-54: agrees. MJLBB p.54, the ambitious Mafia lieutenant: runners are "a resource for getting jobs done without the rest of the Family knowing about it". The "fight the yakuza first and each other second" summary is the guide's own reading of NS pp.97-100.
- **world/underworld.md#26** — Setting fact, no code counterpart; checked against NS pp.100-102 (the yakuza): agrees.
- **world/underworld.md#27** — Setting fact, no code counterpart; checked against NS p.101: agrees. The yakuza arrived with the Japanese corporations; Watada chose Shotozumi to "rebuild a traditional and loyal yakuza organization"; "The growth of the yakuza over the years made them the most powerful syndicate in the Pacific Northwest" - the book attributes this to their long growth and adds that they seized markets after O'Malley's death in 2058, so the guide's "Since O'Malley's death" compresses it. The guide does not mention that Shotozumi then split from the Watada-rengo (the Shotozumi-rengo), which the book also states.
- **world/underworld.md#32** — Setting fact, deliberate for the campaign date. NS pp.92-93 says Mitsuhama "In the past" called on the Seattle yakuza, before their secession; New Seattle dates the secession only by its 2060 posts. The maintainer's GM-only journal (packs-src/sr3e-gm-sixth-world/the-sixth-world-after-october-2059-gm-only.*.json, "The yakuza break with Japan") places it after October 2059, the date these pages describe, so the guide's present tense is right for that date (checked 2026-10-18).
- **world/underworld.md#34** — Setting fact, no code counterpart; checked against NS pp.102-104 (the Triads): agrees.
- **world/underworld.md#35** — Setting fact, no code counterpart; checked against NS p.102 and MJLBB p.54: agrees. NS p.102: Chinese syndicates "control Hong Kong and most of mainland China", "overshadowed by the yakuza and the Mafia in Seattle", PPG "opening trade to Hong Kong", "make most of their money in smuggling"; the Yellow Lotus recruits "metahumans barred from joining other criminal gangs"; MJLBB p.54: "the Triads are more enlightened than most other organized crime groups regarding the membership of women and metahumans".
- **world/underworld.md#41** — Setting fact, no code counterpart; checked against NS pp.104-106 (the Seoulpa Rings): agrees.
- **world/underworld.md#52** — Setting fact, no code counterpart; checked against NS p.103 and p.106: agrees. The Eighty-Eights "forged an alliance with the Tigers" (NS p.103); the Ancients, "an all-elf go-gang", control "smuggling from Salem and Portland into Seattle" (NS p.106); the gang write-ups begin on p.106 ("TOP GANGS").

## Matches (4492)

Each carries its quote and code location in the ledger; not repeated here.

