# Rules check v0.9.2 — code vs `guides/`, PDFs as authority (TODO 121)

**Status: COMPLETE — all 6170 units of 73 guide pages resolved, and every quote and code location re-verified by `tools/rules-ledger.mjs check`.**

Book text: the OCR text (Shadowrun-OCR). 619 quote(s) matched word by word only (tables in the OCR layout run across rows); `check` lists them as LOOSE.

Generated from `audit/rules-ledger-0.9.2.json`. Regenerate; do not hand-edit. A complete record proves the ledger is
fully evidenced — it does not prove the evidence was read correctly. Every `diverges` and every `unverifiable`
below is the maintainer's to decide.

| Verdict | Units |
| :--- | ---: |
| match | 3550 |
| diverges | 390 |
| guide-differs | 2 |
| not-implemented | 607 |
| unverifiable | 419 |
| no-rule-claim | 1202 |
| unchecked | 0 |

## Code diverges from the book (390)

### gear/ammunition.md#340

Guide: | Anti-Personnel Mine | As grenade | 8 | rounds | 2 | As grenade | 10¥ | CC p.42 | A mine whose charge equals any grenade type. |

> "AP Mine 8 As grenade 2 AV Mine 6 As grenade 5 As grenade As grenade x 10 2 2-J" — Shadowrun 3e - Cannon Companion.pdf, printed p.42
> "AV Mine 6 As grenade 5 As grenade As grenade x 10 2 2-J" — Shadowrun 3e - Cannon Companion.pdf, printed p.42

Code: `packs-src/sr3e-cc-ammunition/anti-personnel-mine.393e249b9fc4d409.json:17`, `packs-src/sr3e-cc-ammunition/anti-personnel-mine.393e249b9fc4d409.json:25`, `packs-src/sr3e-cc-ammunition/anti-personnel-mine.393e249b9fc4d409.json:26`, `packs-src/sr3e-cc-ammunition/anti-personnel-mine.393e249b9fc4d409.json:27`, `packs-src/sr3e-cc-ammunition/anti-personnel-mine.393e249b9fc4d409.json:29`

Cost: book "As grenade x 10" (the grenade price times ten), pack 10¥. 

### gear/ammunition.md#345

Guide: | Barret Model 121 Rnds | 1/2 Ballistic and Barrier Ratings | 6 | rounds | 0.075 | 14/30days | 200¥ | CC p.21 | Custom Barret rounds that work like APDS: half Ballistic armour and barrier rating. |

> "The custom ammunition for the Model 121 costs 200 sport, sniper, assault and shotguns. Rifles use the statistics and nuyen per box of 10 with an Availability and Street lndex equal" — Shadowrun 3e - Cannon Companion.pdf, printed p.21

Code: `packs-src/sr3e-cc-ammunition/barret-model-121-rnds.e63c3e64e0fe3e26.json:17`, `packs-src/sr3e-cc-ammunition/barret-model-121-rnds.e63c3e64e0fe3e26.json:18`, `packs-src/sr3e-cc-ammunition/barret-model-121-rnds.e63c3e64e0fe3e26.json:25`, `packs-src/sr3e-cc-ammunition/barret-model-121-rnds.e63c3e64e0fe3e26.json:26`, `packs-src/sr3e-cc-ammunition/barret-model-121-rnds.e63c3e64e0fe3e26.json:27`, `packs-src/sr3e-cc-ammunition/barret-model-121-rnds.e63c3e64e0fe3e26.json:29`

Conceal 6 and weight 0.075 are not printed anywhere in the book (the text gives only 200¥ per box of 10, Availability and Street Index equal to the rifle, 14/30 days). Damage "1/2 Ballistic and Barrier Ratings" matches the text ("as APDS rounds, with half Ballistic armor and Barrier ratings").

### gear/ammunition.md#346

Guide: | Big D (Cost 200¥) | (See Rules) | 8 | rounds | 1 | 16/14days | 200¥ | CC p.39 | A fireball shotgun shell: +2 Power at taser ranges with spread and choke, and it can set the target alight. |

> "Big D's TemperTM Shells Rather than being packed with buckshot, these shells are" — Shadowrun 3e - Cannon Companion.pdf, printed p.39

Code: `packs-src/sr3e-cc-ammunition/big-d-cost-200.213edd440e627f8c.json:17`, `packs-src/sr3e-cc-ammunition/big-d-cost-200.213edd440e627f8c.json:25`, `packs-src/sr3e-cc-ammunition/big-d-cost-200.213edd440e627f8c.json:26`, `packs-src/sr3e-cc-ammunition/big-d-cost-200.213edd440e627f8c.json:27`, `packs-src/sr3e-cc-ammunition/big-d-cost-200.213edd440e627f8c.json:29`

Count: the entry is one round (rounds 1) but carries the book's per-10 weight (1 kg) and price (200¥). 

### gear/ammunition.md#348

Guide: | Blowgun Needles (20) | (See Rules) | 8 | rounds | 0.0125 | 2/24hrs | 5¥ | CC p.31 | A pinprick used to deliver toxins; Impact armour counts double against it. |

> "A box of 20 needles or darts can be pur-" — Shadowrun 3e - Cannon Companion.pdf, printed p.31

Code: `packs-src/sr3e-cc-ammunition/blowgun-needles-20.2ea01bfcfd9d63ba.json:17`, `packs-src/sr3e-cc-ammunition/blowgun-needles-20.2ea01bfcfd9d63ba.json:25`, `packs-src/sr3e-cc-ammunition/blowgun-needles-20.2ea01bfcfd9d63ba.json:26`, `packs-src/sr3e-cc-ammunition/blowgun-needles-20.2ea01bfcfd9d63ba.json:27`, `packs-src/sr3e-cc-ammunition/blowgun-needles-20.2ea01bfcfd9d63ba.json:29`

Conceal 8, weight 0.0125 and availability 2/24 hrs are not printed (the text gives only 5 nuyen for a box of 20; the blowgun itself is 4/12 hrs). The 5¥ box of 20 matches.

### gear/ammunition.md#354

Guide: | Dart, Atropine | 6D | 8 | rounds | 0.01 | 5/48hrs | 620¥ | M&M p.116 | A dart loaded with atropine, a lethal toxin. |

> "8 -- -- See rules .15 200� 4/48 hrs 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.116
> "Atropine (per dose) 5/12 hrs 600� 1 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.118
> "Atropine Ingestion, injection -- 7D -- -- --" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.118

Code: `packs-src/sr3e-mm-ammunition/dart-atropine.7d7584c3688388c1.json:17`, `packs-src/sr3e-mm-ammunition/dart-atropine.7d7584c3688388c1.json:18`, `packs-src/sr3e-mm-ammunition/dart-atropine.7d7584c3688388c1.json:25`, `packs-src/sr3e-mm-ammunition/dart-atropine.7d7584c3688388c1.json:26`, `packs-src/sr3e-mm-ammunition/dart-atropine.7d7584c3688388c1.json:27`, `packs-src/sr3e-mm-ammunition/dart-atropine.7d7584c3688388c1.json:29`

Weight: book 0.015, pack 0.01; Damage: Atropine is 7D in the M&M toxin table, pack 6D. Composite: 600¥ dose + 20¥ dart = 620¥. Availability 5/48 hrs is not printed (atropine 5/12 hrs, dart 4/48 hrs).

### gear/ammunition.md#355

Guide: | Dart, Cyanide | 7D | 8 | rounds | 0.01 | 4/48hrs | 380¥ | M&M p.116 | A dart loaded with cyanide, a lethal toxin. |

> "8 -- -- See rules .15 200� 4/48 hrs 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.116
> "Cyanide (per dose) 3/48 hrs 360� 1 4P-X" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.119
> "Cyanide Ingestion, inhalation, injection Immediate or 1 min 7D -- -- -- --" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.119

Code: `packs-src/sr3e-mm-ammunition/dart-cyanide.668a9e241fec86a8.json:17`, `packs-src/sr3e-mm-ammunition/dart-cyanide.668a9e241fec86a8.json:18`, `packs-src/sr3e-mm-ammunition/dart-cyanide.668a9e241fec86a8.json:25`, `packs-src/sr3e-mm-ammunition/dart-cyanide.668a9e241fec86a8.json:26`, `packs-src/sr3e-mm-ammunition/dart-cyanide.668a9e241fec86a8.json:27`, `packs-src/sr3e-mm-ammunition/dart-cyanide.668a9e241fec86a8.json:29`

Weight: book 0.015, pack 0.01. Composite: 360¥ dose + 20¥ dart = 380¥, damage 7D as printed. Availability 4/48 hrs is not printed (cyanide 3/48 hrs, dart 4/48 hrs). The toxin rows are on p.119; the Book column cites p.116, the dart-rounds row.

### gear/ammunition.md#356

Guide: | Dart, Empty | as toxin | 8 | rounds | 0.01 | 4/48hrs | 20¥ | M&M p.116 | A bare dart, to be filled with any toxin. |

> "8 -- -- See rules .15 200� 4/48 hrs 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.116

Code: `packs-src/sr3e-mm-ammunition/dart-empty.1766793c51f50c02.json:17`, `packs-src/sr3e-mm-ammunition/dart-empty.1766793c51f50c02.json:18`, `packs-src/sr3e-mm-ammunition/dart-empty.1766793c51f50c02.json:25`, `packs-src/sr3e-mm-ammunition/dart-empty.1766793c51f50c02.json:26`, `packs-src/sr3e-mm-ammunition/dart-empty.1766793c51f50c02.json:27`, `packs-src/sr3e-mm-ammunition/dart-empty.1766793c51f50c02.json:29`

Weight: book 0.015, pack 0.01. Dart Rounds (per 10): conceal 8, weight 0.15, 200¥, 4/48 hrs, Street Index 2, so one dart is 0.015 kg and 20¥. The book says the dart rounds do not include the cost of the chemical. (The OCR of this table registers some columns against the wrong row; the numbers were read from the page image.)

### gear/ammunition.md#361

Guide: | Dart, Hyper | 6S stun | 8 | rounds | 0.01 | 4/48hrs | 200¥ | M&M p.119 | No damage: raises the target numbers of the victim (+4 for concentration tasks) and adds Stun if hurt. |

> "8 -- -- See rules .15 200� 4/48 hrs 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.116
> "Hyper (per dose) 4/24 hrs 180� .9 4P-X" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.119
> "Hyper Contact or inhalation Immediate -- -- -- --" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.119

Code: `packs-src/sr3e-mm-ammunition/dart-hyper.d4c2562bc20ae613.json:17`, `packs-src/sr3e-mm-ammunition/dart-hyper.d4c2562bc20ae613.json:18`, `packs-src/sr3e-mm-ammunition/dart-hyper.d4c2562bc20ae613.json:25`, `packs-src/sr3e-mm-ammunition/dart-hyper.d4c2562bc20ae613.json:26`, `packs-src/sr3e-mm-ammunition/dart-hyper.d4c2562bc20ae613.json:27`, `packs-src/sr3e-mm-ammunition/dart-hyper.d4c2562bc20ae613.json:29`

Weight: book 0.015, pack 0.01; Damage: the M&M toxin table shows no damage for Hyper (dashes), pack 6S stun. Composite: 180¥ dose + 20¥ dart = 200¥; availability 4/48 hrs is not printed (hyper 4/24 hrs, dart 4/48 hrs).

### gear/ammunition.md#362

Guide: | Dart, Insecticide | Special | 8 | rounds | 0.01 | 4/48hrs | 25¥ | M&M p.113 | A dart of insecticide: hurts creatures with Vulnerability (Insecticides), and is toxic to metahumans in a high dose. |

> "8 -- -- See rules .15 200� 4/48 hrs 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.116
> "Insecticide (per liter) 4/48 hrs 10� 1 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.113

Code: `packs-src/sr3e-mm-ammunition/dart-insecticide.8bddbdf95f45fb07.json:17`, `packs-src/sr3e-mm-ammunition/dart-insecticide.8bddbdf95f45fb07.json:18`, `packs-src/sr3e-mm-ammunition/dart-insecticide.8bddbdf95f45fb07.json:25`, `packs-src/sr3e-mm-ammunition/dart-insecticide.8bddbdf95f45fb07.json:26`, `packs-src/sr3e-mm-ammunition/dart-insecticide.8bddbdf95f45fb07.json:27`, `packs-src/sr3e-mm-ammunition/dart-insecticide.8bddbdf95f45fb07.json:29`

Weight: book 0.015, pack 0.01; Cost: book 30, pack 25. The book prices insecticide per liter (10¥, 4/48 hrs, Street Index 1) and a dart at 20¥, and states no dose size for a dart; 25¥ and Street Index 2 are not derivable from the printed rows.

### gear/ammunition.md#363

Guide: | Dart, MAO | Special | 8 | rounds | 0.01 | 5/48hrs | 300¥ | M&M p.119 | A dart of MAO inhibitor: lowers the victim's Reaction for 10 turns less its successes. |

> "8 -- -- See rules .15 200� 4/48 hrs 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.116
> "MAO (per dose) 6/6 days 280� 2 4P-X" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.120

Code: `packs-src/sr3e-mm-ammunition/dart-mao.9ca36bee07e3f154.json:17`, `packs-src/sr3e-mm-ammunition/dart-mao.9ca36bee07e3f154.json:18`, `packs-src/sr3e-mm-ammunition/dart-mao.9ca36bee07e3f154.json:25`, `packs-src/sr3e-mm-ammunition/dart-mao.9ca36bee07e3f154.json:26`, `packs-src/sr3e-mm-ammunition/dart-mao.9ca36bee07e3f154.json:27`, `packs-src/sr3e-mm-ammunition/dart-mao.9ca36bee07e3f154.json:29`

Weight: book 0.015, pack 0.01; Avail: book 6/6days, pack 5/48hrs; Book: book M&M p.120, pack M&M p.119. Composite: 280¥ dose + 20¥ dart = 300¥. The MAO row is on p.120; the Book column cites p.119.

### gear/ammunition.md#370

Guide: | Flare Rnds (1) | (See Rules) | 8 | rounds | 0.1 | 4/48hrs | 3¥ | CC p.39 | Fired like a bullet, it bursts into sparks at the 60 m extreme range as a signal; as an attack it does 4M and may ignite the target. |

> "Flare Rounds 1 5/72 hrs 25Y 1 As weapon Shock Lock Rounds 8 See rules 1 4/48 hrs 70Y 2 As weapon" — Shadowrun 3e - Cannon Companion.pdf, printed p.39

Code: `packs-src/sr3e-cc-ammunition/flare-rnds-1.aa4c76d6ddfdfc88.json:17`, `packs-src/sr3e-cc-ammunition/flare-rnds-1.aa4c76d6ddfdfc88.json:25`, `packs-src/sr3e-cc-ammunition/flare-rnds-1.aa4c76d6ddfdfc88.json:26`, `packs-src/sr3e-cc-ammunition/flare-rnds-1.aa4c76d6ddfdfc88.json:27`, `packs-src/sr3e-cc-ammunition/flare-rnds-1.aa4c76d6ddfdfc88.json:29`

Cost: the book prices 25 per 10 (2.5 each), pack 3. The book prices 25¥ per 10; the per-round price is the system's own division (2.5 rounded up).

### gear/ammunition.md#377

Guide: | Glazer Rnds (1) | (See Rules) | 8 | rounds | 0.05 | 10/1wk | 8¥ | CC p.38 | +2 Power, and +1 Damage Level against the unarmoured. |

> "Glazer Rounds 8 See rules .25 75Y 3 As compound" — Shadowrun 3e - Cannon Companion.pdf, printed p.38

Code: `packs-src/sr3e-cc-ammunition/glazer-rnds-1.134e0793ba20db31.json:17`, `packs-src/sr3e-cc-ammunition/glazer-rnds-1.134e0793ba20db31.json:25`, `packs-src/sr3e-cc-ammunition/glazer-rnds-1.134e0793ba20db31.json:26`, `packs-src/sr3e-cc-ammunition/glazer-rnds-1.134e0793ba20db31.json:27`, `packs-src/sr3e-cc-ammunition/glazer-rnds-1.134e0793ba20db31.json:29`

Cost: the book prices 75 per 10 (7.5 each), pack 8. The book prices 75¥ per 10; the per-round price is the system's own division (7.5 rounded up).

### gear/ammunition.md#390

Guide: | Net Rnds (Large) | (See Rules) | 5 | rounds | 7.5 | 4/48hrs | 3,000¥ | CC p.40 | Ammunition for a net gun; the normal size fits both sizes of gun, the large only the large gun. |

> "See rules 5 4/48 hrs 3,000� 1" — Shadowrun 3e - Cannon Companion.pdf, printed p.40

Code: `packs-src/sr3e-cc-ammunition/net-rnds-large.0ae4c38f716438c5.json:17`, `packs-src/sr3e-cc-ammunition/net-rnds-large.0ae4c38f716438c5.json:25`, `packs-src/sr3e-cc-ammunition/net-rnds-large.0ae4c38f716438c5.json:26`, `packs-src/sr3e-cc-ammunition/net-rnds-large.0ae4c38f716438c5.json:27`, `packs-src/sr3e-cc-ammunition/net-rnds-large.0ae4c38f716438c5.json:29`

Count: the table header reads "Ammo (per 10)", the pack lists one net round at the printed weight and price. 

### gear/ammunition.md#391

Guide: | Net Rnds (Normal) | (See Rules) | 7 | rounds | 5 | 4/48hrs | 1,500¥ | CC p.40 | Ammunition for a net gun; the normal size fits both sizes of gun, the large only the large gun. |

> "Standard 8 See rules 4/48 hrs 1,500� 1 As rocket" — Shadowrun 3e - Cannon Companion.pdf, printed p.40

Code: `packs-src/sr3e-cc-ammunition/net-rnds-normal.88e89b43ec389a11.json:17`, `packs-src/sr3e-cc-ammunition/net-rnds-normal.88e89b43ec389a11.json:25`, `packs-src/sr3e-cc-ammunition/net-rnds-normal.88e89b43ec389a11.json:26`, `packs-src/sr3e-cc-ammunition/net-rnds-normal.88e89b43ec389a11.json:27`, `packs-src/sr3e-cc-ammunition/net-rnds-normal.88e89b43ec389a11.json:29`

Count: the table header reads "Ammo (per 10)", the pack lists one net round at the printed weight and price. 

### gear/ammunition.md#405

Guide: | Speargun Spears | (As Weapon) | 8 | rounds | 10 | 2/24hrs | 500¥ | CC p.40 | Metal javelins with a line ring for retrieval; also good against Awakened sea creatures. |

> "As weapon 7.5 2/24 hrs 500� 2 As weapon" — Shadowrun 3e - Cannon Companion.pdf, printed p.40
> "Speargun Spears 3 H O Cannon Companion" — Shadowrun 3e - Cannon Companion.pdf, printed p.40

Code: `packs-src/sr3e-cc-ammunition/speargun-spears.582ccc5933c735ef.json:17`, `packs-src/sr3e-cc-ammunition/speargun-spears.582ccc5933c735ef.json:25`, `packs-src/sr3e-cc-ammunition/speargun-spears.582ccc5933c735ef.json:26`, `packs-src/sr3e-cc-ammunition/speargun-spears.582ccc5933c735ef.json:27`, `packs-src/sr3e-cc-ammunition/speargun-spears.582ccc5933c735ef.json:29`

Conceal: book 3, pack 8; Count: the table header reads "Ammo (per 10)", the pack lists one spear at the printed weight and price. 

### gear/ammunition.md#407

Guide: | Stun Rnds (1) | (As Weapon)Stun | 8 | rounds | 0.05 | 3/12hrs | 3¥ | CC p.39 | Rubber-ball shells doing Stun damage; only double Impact armour reduces their Power. |

> "Stun Shells 5/48 hrs 25Y 1 As weapon 8 See rules .75 3/ 12 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.39

Code: `packs-src/sr3e-cc-ammunition/stun-rnds-1.e894bb5259cbf3a8.json:17`, `packs-src/sr3e-cc-ammunition/stun-rnds-1.e894bb5259cbf3a8.json:25`, `packs-src/sr3e-cc-ammunition/stun-rnds-1.e894bb5259cbf3a8.json:26`, `packs-src/sr3e-cc-ammunition/stun-rnds-1.e894bb5259cbf3a8.json:27`, `packs-src/sr3e-cc-ammunition/stun-rnds-1.e894bb5259cbf3a8.json:29`

Cost: the book prices 25 per 10 (2.5 each), pack 3. The book prices 25¥ per 10; the per-round price is the system's own division (2.5 rounded up).

### gear/ammunition.md#412

Guide: | Tracker Rnds (AOD) | (See Rules) | 8 | rounds | 0.1 | Rating/1wk | 0¥ | CC p.38 | Lodges a transponder in the target so it can be followed. |

> "8 See rules .5 5/48 hrs 2,000� x Rating 1 3-M" — Shadowrun 3e - Cannon Companion.pdf, printed p.38

Code: `packs-src/sr3e-cc-ammunition/tracker-rnds-aod.f88136c5107ca48d.json:17`, `packs-src/sr3e-cc-ammunition/tracker-rnds-aod.f88136c5107ca48d.json:25`, `packs-src/sr3e-cc-ammunition/tracker-rnds-aod.f88136c5107ca48d.json:26`, `packs-src/sr3e-cc-ammunition/tracker-rnds-aod.f88136c5107ca48d.json:27`, `packs-src/sr3e-cc-ammunition/tracker-rnds-aod.f88136c5107ca48d.json:29`

Cost: book 2,000¥ x Rating per 10, pack 0¥ (no rating-based price stored). 

### gear/ammunition.md#413

Guide: | Tracker Rnds (Standard) | (See Rules) | 8 | rounds | 0.1 | Rating/1wk | 0¥ | CC p.38 | Lodges a transponder in the target so it can be followed. |

> "Standard .75 10/ 1 wk 3,000� x Rating 1 6-U" — Shadowrun 3e - Cannon Companion.pdf, printed p.38

Code: `packs-src/sr3e-cc-ammunition/tracker-rnds-standard.79ed7fca41f79668.json:17`, `packs-src/sr3e-cc-ammunition/tracker-rnds-standard.79ed7fca41f79668.json:25`, `packs-src/sr3e-cc-ammunition/tracker-rnds-standard.79ed7fca41f79668.json:26`, `packs-src/sr3e-cc-ammunition/tracker-rnds-standard.79ed7fca41f79668.json:27`, `packs-src/sr3e-cc-ammunition/tracker-rnds-standard.79ed7fca41f79668.json:29`

Cost: book 3,000¥ x Rating per 10, pack 0¥ (no rating-based price stored). 

### gear/armor.md#6

Guide: | Armante "Dallas" Jacket | 2 | 2 | 14 | 0.3 | 2/48hrs | 1,000¥ | CC p.46 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Double Breasted jacket 12 2 2 1.5 2/48 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.46

Code: `packs-src/sr3e-cc-armor/armante-dallas-jacket.sr3e-armor-0034.json:9`, `packs-src/sr3e-cc-armor/armante-dallas-jacket.sr3e-armor-0034.json:10`, `packs-src/sr3e-cc-armor/armante-dallas-jacket.sr3e-armor-0034.json:11`, `packs-src/sr3e-cc-armor/armante-dallas-jacket.sr3e-armor-0034.json:12`, `packs-src/sr3e-cc-armor/armante-dallas-jacket.sr3e-armor-0034.json:13`, `packs-src/sr3e-cc-armor/armante-dallas-jacket.sr3e-armor-0034.json:14`, `packs-src/sr3e-cc-armor/armante-dallas-jacket.sr3e-armor-0034.json:16`

Pack differs from the book: Conceal book 12, pack 14; Weight book 1.5, pack 0.3. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Double Breasted jacket". The book names the rows Double Breasted jacket / Cross-buttoned Shirt / Short jacket / Slacks / Vest; the pack values differ from them.

### gear/armor.md#7

Guide: | Armante "Dallas" Shirt | 1 | 0 | 14 | 0.3 | 2/48hrs | 600¥ | CC p.46 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Cross-buttoned Shirt 14 0 .1 2/48 hrs 600" — Shadowrun 3e - Cannon Companion.pdf, printed p.46

Code: `packs-src/sr3e-cc-armor/armante-dallas-shirt.sr3e-armor-0033.json:9`, `packs-src/sr3e-cc-armor/armante-dallas-shirt.sr3e-armor-0033.json:10`, `packs-src/sr3e-cc-armor/armante-dallas-shirt.sr3e-armor-0033.json:11`, `packs-src/sr3e-cc-armor/armante-dallas-shirt.sr3e-armor-0033.json:12`, `packs-src/sr3e-cc-armor/armante-dallas-shirt.sr3e-armor-0033.json:13`, `packs-src/sr3e-cc-armor/armante-dallas-shirt.sr3e-armor-0033.json:14`, `packs-src/sr3e-cc-armor/armante-dallas-shirt.sr3e-armor-0033.json:16`

Pack differs from the book: Ballistic book 0.75, pack 1; Weight book .1, pack 0.3. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Cross-buttoned Shirt". The book names the rows Double Breasted jacket / Cross-buttoned Shirt / Short jacket / Slacks / Vest; the pack values differ from them.

### gear/armor.md#8

Guide: | Armante "Dallas" Short Jacket | 1 | 1 | 14 | 0.3 | 2/48hrs | 600¥ | CC p.46 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Short jacket 13 1 .5 2/48 hrs 600" — Shadowrun 3e - Cannon Companion.pdf, printed p.46

Code: `packs-src/sr3e-cc-armor/armante-dallas-short-jacket.sr3e-armor-0035.json:9`, `packs-src/sr3e-cc-armor/armante-dallas-short-jacket.sr3e-armor-0035.json:10`, `packs-src/sr3e-cc-armor/armante-dallas-short-jacket.sr3e-armor-0035.json:11`, `packs-src/sr3e-cc-armor/armante-dallas-short-jacket.sr3e-armor-0035.json:12`, `packs-src/sr3e-cc-armor/armante-dallas-short-jacket.sr3e-armor-0035.json:13`, `packs-src/sr3e-cc-armor/armante-dallas-short-jacket.sr3e-armor-0035.json:14`, `packs-src/sr3e-cc-armor/armante-dallas-short-jacket.sr3e-armor-0035.json:16`

Pack differs from the book: Conceal book 13, pack 14; Impact book 0.5, pack 1; Weight book .5, pack 0.3. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Short jacket". The book names the rows Double Breasted jacket / Cross-buttoned Shirt / Short jacket / Slacks / Vest; the pack values differ from them.

### gear/armor.md#9

Guide: | Armante "Dallas" Slacks | 1 | 0 | 14 | 0.3 | 2/48hrs | 400¥ | CC p.46 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Slacks 14 .1 2/48 hrs 400" — Shadowrun 3e - Cannon Companion.pdf, printed p.46

Code: `packs-src/sr3e-cc-armor/armante-dallas-slacks.sr3e-armor-0036.json:9`, `packs-src/sr3e-cc-armor/armante-dallas-slacks.sr3e-armor-0036.json:10`, `packs-src/sr3e-cc-armor/armante-dallas-slacks.sr3e-armor-0036.json:11`, `packs-src/sr3e-cc-armor/armante-dallas-slacks.sr3e-armor-0036.json:12`, `packs-src/sr3e-cc-armor/armante-dallas-slacks.sr3e-armor-0036.json:13`, `packs-src/sr3e-cc-armor/armante-dallas-slacks.sr3e-armor-0036.json:14`, `packs-src/sr3e-cc-armor/armante-dallas-slacks.sr3e-armor-0036.json:16`

Pack differs from the book: Ballistic book 0.75, pack 1; Impact book 0.25, pack 0; Weight book .1, pack 0.3. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Slacks". The book names the rows Double Breasted jacket / Cross-buttoned Shirt / Short jacket / Slacks / Vest; the pack values differ from them.

### gear/armor.md#10

Guide: | Armante "Dallas" Vest | 3 | 1 | 14 | 0.3 | 2/48hrs | 250¥ | CC p.46 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Vest 14 .5 2/48 hrs 250" — Shadowrun 3e - Cannon Companion.pdf, printed p.46

Code: `packs-src/sr3e-cc-armor/armante-dallas-vest.sr3e-armor-0037.json:9`, `packs-src/sr3e-cc-armor/armante-dallas-vest.sr3e-armor-0037.json:10`, `packs-src/sr3e-cc-armor/armante-dallas-vest.sr3e-armor-0037.json:11`, `packs-src/sr3e-cc-armor/armante-dallas-vest.sr3e-armor-0037.json:12`, `packs-src/sr3e-cc-armor/armante-dallas-vest.sr3e-armor-0037.json:13`, `packs-src/sr3e-cc-armor/armante-dallas-vest.sr3e-armor-0037.json:14`, `packs-src/sr3e-cc-armor/armante-dallas-vest.sr3e-armor-0037.json:16`

Pack differs from the book: Ballistic book 0.5, pack 3; Impact book 0.25, pack 1; Weight book .5, pack 0.3. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Vest". The book names the rows Double Breasted jacket / Cross-buttoned Shirt / Short jacket / Slacks / Vest; the pack values differ from them.

### gear/armor.md#12

Guide: | Armante "London Fog" Chairman | 2 | 2 | 12 | 2 | 4/48hrs | 5,000¥ | CC p.46 |  |

> "Conceal Ballistic Impact Weight Avail. Cost The Chairman 11 2 2 2 4/48 hrs 5,000" — Shadowrun 3e - Cannon Companion.pdf, printed p.46

Code: `packs-src/sr3e-cc-armor/armante-london-fog-chairman.sr3e-armor-0040.json:9`, `packs-src/sr3e-cc-armor/armante-london-fog-chairman.sr3e-armor-0040.json:10`, `packs-src/sr3e-cc-armor/armante-london-fog-chairman.sr3e-armor-0040.json:11`, `packs-src/sr3e-cc-armor/armante-london-fog-chairman.sr3e-armor-0040.json:12`, `packs-src/sr3e-cc-armor/armante-london-fog-chairman.sr3e-armor-0040.json:13`, `packs-src/sr3e-cc-armor/armante-london-fog-chairman.sr3e-armor-0040.json:14`, `packs-src/sr3e-cc-armor/armante-london-fog-chairman.sr3e-armor-0040.json:16`

Pack differs from the book: Conceal book 11, pack 12. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "The Chairman".

### gear/armor.md#15

Guide: | Armante "London Fog" Merlin | 2 | 2 | 11 | 1 | 4/48hrs | 1,500¥ | CC p.46 |  |

> "Conceal Ballistic Impact Weight Avail. Cost The Merlin 12 2 2 1 4/48 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.46

Code: `packs-src/sr3e-cc-armor/armante-london-fog-merlin.sr3e-armor-0042.json:9`, `packs-src/sr3e-cc-armor/armante-london-fog-merlin.sr3e-armor-0042.json:10`, `packs-src/sr3e-cc-armor/armante-london-fog-merlin.sr3e-armor-0042.json:11`, `packs-src/sr3e-cc-armor/armante-london-fog-merlin.sr3e-armor-0042.json:12`, `packs-src/sr3e-cc-armor/armante-london-fog-merlin.sr3e-armor-0042.json:13`, `packs-src/sr3e-cc-armor/armante-london-fog-merlin.sr3e-armor-0042.json:14`, `packs-src/sr3e-cc-armor/armante-london-fog-merlin.sr3e-armor-0042.json:16`

Pack differs from the book: Conceal book 12, pack 11. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "The Merlin".

### gear/armor.md#48

Guide: | Heavy Military Armor | 9 | 8 | - | 0 | 28/1mth | 70,000¥ | CC p.51 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Heavy 9 8 16 + Body 28/2 mo 70,000" — Shadowrun 3e - Cannon Companion.pdf, printed p.51

Code: `packs-src/sr3e-cc-armor/heavy-military-armor.sr3e-armor-0170.json:9`, `packs-src/sr3e-cc-armor/heavy-military-armor.sr3e-armor-0170.json:10`, `packs-src/sr3e-cc-armor/heavy-military-armor.sr3e-armor-0170.json:11`, `packs-src/sr3e-cc-armor/heavy-military-armor.sr3e-armor-0170.json:12`, `packs-src/sr3e-cc-armor/heavy-military-armor.sr3e-armor-0170.json:13`, `packs-src/sr3e-cc-armor/heavy-military-armor.sr3e-armor-0170.json:14`, `packs-src/sr3e-cc-armor/heavy-military-armor.sr3e-armor-0170.json:16`

Pack differs from the book: Weight book "16 + Body" (Body-dependent), pack 0; Availability book 28/2 mo, pack 28/1mth. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Heavy". The pack carries weight 0 where the book gives a Body-dependent formula. The book availability reads 28/2 mo (image).

### gear/armor.md#49

Guide: | Heavy Security Armor | 7 | 5 | - | 0 | 16/14days | 12,000¥ | SR3 p.284 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Heavy Security 5 13 + Body 16/14 days 12,000" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.284

Code: `packs-src/sr3e-sr3-armor/heavy-security-armor.sr3e-armor-0240.json:9`, `packs-src/sr3e-sr3-armor/heavy-security-armor.sr3e-armor-0240.json:10`, `packs-src/sr3e-sr3-armor/heavy-security-armor.sr3e-armor-0240.json:11`, `packs-src/sr3e-sr3-armor/heavy-security-armor.sr3e-armor-0240.json:12`, `packs-src/sr3e-sr3-armor/heavy-security-armor.sr3e-armor-0240.json:13`, `packs-src/sr3e-sr3-armor/heavy-security-armor.sr3e-armor-0240.json:14`, `packs-src/sr3e-sr3-armor/heavy-security-armor.sr3e-armor-0240.json:16`

Pack differs from the book: Weight book "13 + Body" (Body-dependent), pack 0. SR3 p.284 Clothing and Armor table read from the page image (the OCR text scrambles its rows, so the quote is word-matched). Book row: "Heavy Security". The pack carries weight 0 where the book gives a Body-dependent formula.

### gear/armor.md#51

Guide: | Light Military Armor | 7 | 6 | - | 0 | 18/1mth | 25,000¥ | CC p.51 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Light 7 6 12 + Body mo 25,000" — Shadowrun 3e - Cannon Companion.pdf, printed p.51

Code: `packs-src/sr3e-cc-armor/light-military-armor.sr3e-armor-0168.json:9`, `packs-src/sr3e-cc-armor/light-military-armor.sr3e-armor-0168.json:10`, `packs-src/sr3e-cc-armor/light-military-armor.sr3e-armor-0168.json:11`, `packs-src/sr3e-cc-armor/light-military-armor.sr3e-armor-0168.json:12`, `packs-src/sr3e-cc-armor/light-military-armor.sr3e-armor-0168.json:13`, `packs-src/sr3e-cc-armor/light-military-armor.sr3e-armor-0168.json:14`, `packs-src/sr3e-cc-armor/light-military-armor.sr3e-armor-0168.json:16`

Pack differs from the book: Weight book "12 + Body" (Body-dependent), pack 0. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Light". The pack carries weight 0 where the book gives a Body-dependent formula.

### gear/armor.md#52

Guide: | Light Security Armor | 6 | 4 | - | 0 | 12/10days | 7,500¥ | SR3 p.284 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Light Security 6 4 9 + Body 12/10 days 7,500" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.284

Code: `packs-src/sr3e-sr3-armor/light-security-armor.sr3e-armor-0238.json:9`, `packs-src/sr3e-sr3-armor/light-security-armor.sr3e-armor-0238.json:10`, `packs-src/sr3e-sr3-armor/light-security-armor.sr3e-armor-0238.json:11`, `packs-src/sr3e-sr3-armor/light-security-armor.sr3e-armor-0238.json:12`, `packs-src/sr3e-sr3-armor/light-security-armor.sr3e-armor-0238.json:13`, `packs-src/sr3e-sr3-armor/light-security-armor.sr3e-armor-0238.json:14`, `packs-src/sr3e-sr3-armor/light-security-armor.sr3e-armor-0238.json:16`

Pack differs from the book: Weight book "9 + Body" (Body-dependent), pack 0. SR3 p.284 Clothing and Armor table read from the page image (the OCR text scrambles its rows, so the quote is word-matched). Book row: "Light Security". The pack carries weight 0 where the book gives a Body-dependent formula.

### gear/armor.md#55

Guide: | Massaging Liners - Accessory | 0 | 0 | - | 0.5 | +1/+1wk | 1,000¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Massaging Liners 0 0 .5 wk" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/massaging-liners-accessory.sr3e-armor-0130.json:9`, `packs-src/sr3e-cc-armor/massaging-liners-accessory.sr3e-armor-0130.json:10`, `packs-src/sr3e-cc-armor/massaging-liners-accessory.sr3e-armor-0130.json:11`, `packs-src/sr3e-cc-armor/massaging-liners-accessory.sr3e-armor-0130.json:12`, `packs-src/sr3e-cc-armor/massaging-liners-accessory.sr3e-armor-0130.json:13`, `packs-src/sr3e-cc-armor/massaging-liners-accessory.sr3e-armor-0130.json:14`, `packs-src/sr3e-cc-armor/massaging-liners-accessory.sr3e-armor-0130.json:16`

Pack differs from the book: Availability book +2/+1 wk, pack +1/+1wk; Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Massaging Liners". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#56

Guide: | Medium Military Armor | 8 | 7 | - | 0 | 24/1mth | 45,000¥ | CC p.51 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Medium 8 7 14 + Body mo 45,000" — Shadowrun 3e - Cannon Companion.pdf, printed p.51

Code: `packs-src/sr3e-cc-armor/medium-military-armor.sr3e-armor-0169.json:9`, `packs-src/sr3e-cc-armor/medium-military-armor.sr3e-armor-0169.json:10`, `packs-src/sr3e-cc-armor/medium-military-armor.sr3e-armor-0169.json:11`, `packs-src/sr3e-cc-armor/medium-military-armor.sr3e-armor-0169.json:12`, `packs-src/sr3e-cc-armor/medium-military-armor.sr3e-armor-0169.json:13`, `packs-src/sr3e-cc-armor/medium-military-armor.sr3e-armor-0169.json:14`, `packs-src/sr3e-cc-armor/medium-military-armor.sr3e-armor-0169.json:16`

Pack differs from the book: Weight book "14 + Body" (Body-dependent), pack 0. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Medium". The pack carries weight 0 where the book gives a Body-dependent formula.

### gear/armor.md#57

Guide: | Medium Security Armor | 6 | 5 | - | 0 | 14/10days | 9,000¥ | SR3 p.284 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Medium Security 6 5 11 + Body 14/10 days 9,000" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.284

Code: `packs-src/sr3e-sr3-armor/medium-security-armor.sr3e-armor-0239.json:9`, `packs-src/sr3e-sr3-armor/medium-security-armor.sr3e-armor-0239.json:10`, `packs-src/sr3e-sr3-armor/medium-security-armor.sr3e-armor-0239.json:11`, `packs-src/sr3e-sr3-armor/medium-security-armor.sr3e-armor-0239.json:12`, `packs-src/sr3e-sr3-armor/medium-security-armor.sr3e-armor-0239.json:13`, `packs-src/sr3e-sr3-armor/medium-security-armor.sr3e-armor-0239.json:14`, `packs-src/sr3e-sr3-armor/medium-security-armor.sr3e-armor-0239.json:16`

Pack differs from the book: Weight book "11 + Body" (Body-dependent), pack 0. SR3 p.284 Clothing and Armor table read from the page image (the OCR text scrambles its rows, so the quote is word-matched). Book row: "Medium Security". The pack carries weight 0 where the book gives a Body-dependent formula.

### gear/armor.md#68

Guide: | Plastic Restraint Melters-Acc | 0 | 0 | - | 0 | (As Jumpsuit) | 50¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Plastic Restraint Melters 0 0 As jumpsuit 50" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/plastic-restraint-melters-acc.sr3e-armor-0131.json:9`, `packs-src/sr3e-cc-armor/plastic-restraint-melters-acc.sr3e-armor-0131.json:10`, `packs-src/sr3e-cc-armor/plastic-restraint-melters-acc.sr3e-armor-0131.json:11`, `packs-src/sr3e-cc-armor/plastic-restraint-melters-acc.sr3e-armor-0131.json:12`, `packs-src/sr3e-cc-armor/plastic-restraint-melters-acc.sr3e-armor-0131.json:13`, `packs-src/sr3e-cc-armor/plastic-restraint-melters-acc.sr3e-armor-0131.json:14`, `packs-src/sr3e-cc-armor/plastic-restraint-melters-acc.sr3e-armor-0131.json:16`

Pack differs from the book: Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Plastic Restraint Melters". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#88

Guide: | Smart Goggles 2 (Armor) | 0 | 0 | - | 0 | - | 3,500¥ | M&M p.32 |  |

> "Gear Mount Conceal Weight Cost Availability Smart Goggles .1 3,500� 4/36 hrs 2" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.32

Code: `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:9`, `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:10`, `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:11`, `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:12`, `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:13`, `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:14`, `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:16`

M&M p.32 (PDF 34) gear table: Smart Goggles, Weight .1, Cost 3,500, Availability 4/36 hrs, Street Index 2. The pack row has the 3,500 cost but Weight 0 and no Availability (blank). (Two identical pack rows exist.)

### gear/armor.md#89

Guide: | Smart Goggles 2 (Armor) | 0 | 0 | - | 0 | - | 3,500¥ | M&M p.32 |  |

> "Gear Mount Conceal Weight Cost Availability Smart Goggles .1 3,500� 4/36 hrs 2" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.32

Code: `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:9`, `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:10`, `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:11`, `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:12`, `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:13`, `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:14`, `packs-src/sr3e-mm-armor/smart-goggles-2-armor.sr3e-armor-0180.json:16`

M&M p.32 (PDF 34) gear table: Smart Goggles, Weight .1, Cost 3,500, Availability 4/36 hrs, Street Index 2. The pack row has the 3,500 cost but Weight 0 and no Availability (blank). (Two identical pack rows exist.)

### gear/armor.md#99

Guide: | V-Island "Actioneer" Jacket | 2 | 1 | 13 | 1 | 5/48hrs | 500¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Suit jacket 13 1.5 1 1 5/48 hrs 500" — Shadowrun 3e - Cannon Companion.pdf, printed p.49

Code: `packs-src/sr3e-cc-armor/v-island-actioneer-jacket.sr3e-armor-0106.json:9`, `packs-src/sr3e-cc-armor/v-island-actioneer-jacket.sr3e-armor-0106.json:10`, `packs-src/sr3e-cc-armor/v-island-actioneer-jacket.sr3e-armor-0106.json:11`, `packs-src/sr3e-cc-armor/v-island-actioneer-jacket.sr3e-armor-0106.json:12`, `packs-src/sr3e-cc-armor/v-island-actioneer-jacket.sr3e-armor-0106.json:13`, `packs-src/sr3e-cc-armor/v-island-actioneer-jacket.sr3e-armor-0106.json:14`, `packs-src/sr3e-cc-armor/v-island-actioneer-jacket.sr3e-armor-0106.json:16`

Pack differs from the book: Ballistic book 1.5, pack 2. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Suit jacket". The pack stores whole numbers where the book has half points.

### gear/armor.md#101

Guide: | V-Island "Actioneer" Shirt | 2 | 1 | 14 | 0.75 | 5/48hrs | 300¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Hi-collar Shirt 14 1.5 .75 5/48 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.49

Code: `packs-src/sr3e-cc-armor/v-island-actioneer-shirt.sr3e-armor-0108.json:9`, `packs-src/sr3e-cc-armor/v-island-actioneer-shirt.sr3e-armor-0108.json:10`, `packs-src/sr3e-cc-armor/v-island-actioneer-shirt.sr3e-armor-0108.json:11`, `packs-src/sr3e-cc-armor/v-island-actioneer-shirt.sr3e-armor-0108.json:12`, `packs-src/sr3e-cc-armor/v-island-actioneer-shirt.sr3e-armor-0108.json:13`, `packs-src/sr3e-cc-armor/v-island-actioneer-shirt.sr3e-armor-0108.json:14`, `packs-src/sr3e-cc-armor/v-island-actioneer-shirt.sr3e-armor-0108.json:16`

Pack differs from the book: Ballistic book 1.5, pack 2; Impact book 0.5, pack 1. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Hi-collar Shirt". The pack stores whole numbers where the book has half points.

### gear/armor.md#102

Guide: | V-Island "Actioneer" Slacks | 1 | 1 | 14 | 1 | 5/48hrs | 350¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Slacks 14 1 1 5/48 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.49

Code: `packs-src/sr3e-cc-armor/v-island-actioneer-slacks.sr3e-armor-0107.json:9`, `packs-src/sr3e-cc-armor/v-island-actioneer-slacks.sr3e-armor-0107.json:10`, `packs-src/sr3e-cc-armor/v-island-actioneer-slacks.sr3e-armor-0107.json:11`, `packs-src/sr3e-cc-armor/v-island-actioneer-slacks.sr3e-armor-0107.json:12`, `packs-src/sr3e-cc-armor/v-island-actioneer-slacks.sr3e-armor-0107.json:13`, `packs-src/sr3e-cc-armor/v-island-actioneer-slacks.sr3e-armor-0107.json:14`, `packs-src/sr3e-cc-armor/v-island-actioneer-slacks.sr3e-armor-0107.json:16`

Pack differs from the book: Impact book 0.5, pack 1. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Slacks". The pack stores whole numbers where the book has half points.

### gear/armor.md#104

Guide: | V-Island "Sleeping Tiger" Jack | 1 | 1 | 10 | 0.75 | 5/48hrs | 500¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Sleeping Tiger Line Shirt 10 .5 1 1 5/48 hrs Jacket 8 .5 1.5 1.25 Slacks/Skirt 12 .5 .5 1 Vest 10 .5 1 .75 500" — Shadowrun 3e - Cannon Companion.pdf, printed p.49

Code: `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack.c895b85c3d5d76c8.json:17`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack.c895b85c3d5d76c8.json:18`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack.c895b85c3d5d76c8.json:19`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack.c895b85c3d5d76c8.json:20`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack.c895b85c3d5d76c8.json:22`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack.c895b85c3d5d76c8.json:21`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack.c895b85c3d5d76c8.json:24`

CC p.49 prints four Sleeping Tiger rows (read from the page image): Shirt 10/.5/1/1/5-48 hrs/300; Jacket 8/.5/1.5/1.25/1,000; Slacks/Skirt 12/.5/.5/1/400; Vest 10/.5/1/.75/500 (Conceal/Ballistic/Impact/Weight/Avail/Cost). The pack has six rows with truncated, partly duplicated names ("Jack", "Jack.8", "Shir.8", "Slac", "Slac.8", "Vest"); this one (Conceal 10, Ballistic 1, Impact 1, Weight 0.75, 5/48hrs, 500) does not equal any printed Sleeping Tiger row (its ballistic/impact are whole numbers where the book has half points, and the "Slac" row carries the Grand Dame Gown's 15/7,500).

### gear/armor.md#105

Guide: | V-Island "Sleeping Tiger" Jack.8 | 1 | 1 | 10 | 1 | 5/48hrs | 300¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Sleeping Tiger Line Shirt 10 .5 1 1 5/48 hrs Jacket 8 .5 1.5 1.25 Slacks/Skirt 12 .5 .5 1 Vest 10 .5 1 .75 500" — Shadowrun 3e - Cannon Companion.pdf, printed p.49

Code: `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack-8.sr3e-armor-0112.json:9`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack-8.sr3e-armor-0112.json:10`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack-8.sr3e-armor-0112.json:11`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack-8.sr3e-armor-0112.json:12`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack-8.sr3e-armor-0112.json:13`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack-8.sr3e-armor-0112.json:14`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-jack-8.sr3e-armor-0112.json:16`

CC p.49 prints four Sleeping Tiger rows (read from the page image): Shirt 10/.5/1/1/5-48 hrs/300; Jacket 8/.5/1.5/1.25/1,000; Slacks/Skirt 12/.5/.5/1/400; Vest 10/.5/1/.75/500 (Conceal/Ballistic/Impact/Weight/Avail/Cost). The pack has six rows with truncated, partly duplicated names ("Jack", "Jack.8", "Shir.8", "Slac", "Slac.8", "Vest"); this one (Conceal 10, Ballistic 1, Impact 1, Weight 1, 5/48hrs, 300) does not equal any printed Sleeping Tiger row (its ballistic/impact are whole numbers where the book has half points, and the "Slac" row carries the Grand Dame Gown's 15/7,500).

### gear/armor.md#106

Guide: | V-Island "Sleeping Tiger" Shir.8 | 1 | 1 | 12 | 1 | 5/48hrs | 400¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Sleeping Tiger Line Shirt 10 .5 1 1 5/48 hrs Jacket 8 .5 1.5 1.25 Slacks/Skirt 12 .5 .5 1 Vest 10 .5 1 .75 500" — Shadowrun 3e - Cannon Companion.pdf, printed p.49

Code: `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-shir-8.sr3e-armor-0114.json:9`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-shir-8.sr3e-armor-0114.json:10`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-shir-8.sr3e-armor-0114.json:11`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-shir-8.sr3e-armor-0114.json:12`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-shir-8.sr3e-armor-0114.json:13`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-shir-8.sr3e-armor-0114.json:14`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-shir-8.sr3e-armor-0114.json:16`

CC p.49 prints four Sleeping Tiger rows (read from the page image): Shirt 10/.5/1/1/5-48 hrs/300; Jacket 8/.5/1.5/1.25/1,000; Slacks/Skirt 12/.5/.5/1/400; Vest 10/.5/1/.75/500 (Conceal/Ballistic/Impact/Weight/Avail/Cost). The pack has six rows with truncated, partly duplicated names ("Jack", "Jack.8", "Shir.8", "Slac", "Slac.8", "Vest"); this one (Conceal 12, Ballistic 1, Impact 1, Weight 1, 5/48hrs, 400) does not equal any printed Sleeping Tiger row (its ballistic/impact are whole numbers where the book has half points, and the "Slac" row carries the Grand Dame Gown's 15/7,500).

### gear/armor.md#107

Guide: | V-Island "Sleeping Tiger" Slac | 1 | 1 | 15 | 2 | 5/48hrs | 7,500¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Sleeping Tiger Line Shirt 10 .5 1 1 5/48 hrs Jacket 8 .5 1.5 1.25 Slacks/Skirt 12 .5 .5 1 Vest 10 .5 1 .75 500" — Shadowrun 3e - Cannon Companion.pdf, printed p.49

Code: `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac.5aff278c02771c44.json:17`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac.5aff278c02771c44.json:18`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac.5aff278c02771c44.json:19`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac.5aff278c02771c44.json:20`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac.5aff278c02771c44.json:22`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac.5aff278c02771c44.json:21`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac.5aff278c02771c44.json:24`

CC p.49 prints four Sleeping Tiger rows (read from the page image): Shirt 10/.5/1/1/5-48 hrs/300; Jacket 8/.5/1.5/1.25/1,000; Slacks/Skirt 12/.5/.5/1/400; Vest 10/.5/1/.75/500 (Conceal/Ballistic/Impact/Weight/Avail/Cost). The pack has six rows with truncated, partly duplicated names ("Jack", "Jack.8", "Shir.8", "Slac", "Slac.8", "Vest"); this one (Conceal 15, Ballistic 1, Impact 1, Weight 2, 5/48hrs, 7500) does not equal any printed Sleeping Tiger row (its ballistic/impact are whole numbers where the book has half points, and the "Slac" row carries the Grand Dame Gown's 15/7,500).

### gear/armor.md#108

Guide: | V-Island "Sleeping Tiger" Slac.8 | 1 | 2 | 8 | 1.25 | 5/48hrs | 1,000¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Sleeping Tiger Line Shirt 10 .5 1 1 5/48 hrs Jacket 8 .5 1.5 1.25 Slacks/Skirt 12 .5 .5 1 Vest 10 .5 1 .75 500" — Shadowrun 3e - Cannon Companion.pdf, printed p.49

Code: `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac-8.sr3e-armor-0113.json:9`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac-8.sr3e-armor-0113.json:10`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac-8.sr3e-armor-0113.json:11`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac-8.sr3e-armor-0113.json:12`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac-8.sr3e-armor-0113.json:13`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac-8.sr3e-armor-0113.json:14`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-slac-8.sr3e-armor-0113.json:16`

CC p.49 prints four Sleeping Tiger rows (read from the page image): Shirt 10/.5/1/1/5-48 hrs/300; Jacket 8/.5/1.5/1.25/1,000; Slacks/Skirt 12/.5/.5/1/400; Vest 10/.5/1/.75/500 (Conceal/Ballistic/Impact/Weight/Avail/Cost). The pack has six rows with truncated, partly duplicated names ("Jack", "Jack.8", "Shir.8", "Slac", "Slac.8", "Vest"); this one (Conceal 8, Ballistic 1, Impact 2, Weight 1.25, 5/48hrs, 1000) does not equal any printed Sleeping Tiger row (its ballistic/impact are whole numbers where the book has half points, and the "Slac" row carries the Grand Dame Gown's 15/7,500).

### gear/armor.md#109

Guide: | V-Island "Sleeping Tiger" Vest | 1 | 1 | 10 | 0.75 | 5/48hrs | 500¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Sleeping Tiger Line Shirt 10 .5 1 1 5/48 hrs Jacket 8 .5 1.5 1.25 Slacks/Skirt 12 .5 .5 1 Vest 10 .5 1 .75 500" — Shadowrun 3e - Cannon Companion.pdf, printed p.49

Code: `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-vest.sr3e-armor-0115.json:9`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-vest.sr3e-armor-0115.json:10`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-vest.sr3e-armor-0115.json:11`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-vest.sr3e-armor-0115.json:12`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-vest.sr3e-armor-0115.json:13`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-vest.sr3e-armor-0115.json:14`, `packs-src/sr3e-cc-armor/v-island-sleeping-tiger-vest.sr3e-armor-0115.json:16`

CC p.49 prints four Sleeping Tiger rows (read from the page image): Shirt 10/.5/1/1/5-48 hrs/300; Jacket 8/.5/1.5/1.25/1,000; Slacks/Skirt 12/.5/.5/1/400; Vest 10/.5/1/.75/500 (Conceal/Ballistic/Impact/Weight/Avail/Cost). The pack has six rows with truncated, partly duplicated names ("Jack", "Jack.8", "Shir.8", "Slac", "Slac.8", "Vest"); this one (Conceal 10, Ballistic 1, Impact 1, Weight 0.75, 5/48hrs, 500) does not equal any printed Sleeping Tiger row (its ballistic/impact are whole numbers where the book has half points, and the "Slac" row carries the Grand Dame Gown's 15/7,500).

### gear/armor.md#110

Guide: | Victory "Industrious" Coverall | 4 | 2 | 9 | 3 | 2/24hrs | 800¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Coverall 9 4 2 3 2/24 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/victory-industrious-coverall.sr3e-armor-0118.json:9`, `packs-src/sr3e-cc-armor/victory-industrious-coverall.sr3e-armor-0118.json:10`, `packs-src/sr3e-cc-armor/victory-industrious-coverall.sr3e-armor-0118.json:11`, `packs-src/sr3e-cc-armor/victory-industrious-coverall.sr3e-armor-0118.json:12`, `packs-src/sr3e-cc-armor/victory-industrious-coverall.sr3e-armor-0118.json:13`, `packs-src/sr3e-cc-armor/victory-industrious-coverall.sr3e-armor-0118.json:14`, `packs-src/sr3e-cc-armor/victory-industrious-coverall.sr3e-armor-0118.json:16`

Pack differs from the book: Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Coverall". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#111

Guide: | Victory "Industrious" Hardhat | 0 | 1 | - | 0.5 | 2/24hrs | 300¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Hard Hat 0 1 .5 2/24 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/victory-industrious-hardhat.sr3e-armor-0119.json:9`, `packs-src/sr3e-cc-armor/victory-industrious-hardhat.sr3e-armor-0119.json:10`, `packs-src/sr3e-cc-armor/victory-industrious-hardhat.sr3e-armor-0119.json:11`, `packs-src/sr3e-cc-armor/victory-industrious-hardhat.sr3e-armor-0119.json:12`, `packs-src/sr3e-cc-armor/victory-industrious-hardhat.sr3e-armor-0119.json:13`, `packs-src/sr3e-cc-armor/victory-industrious-hardhat.sr3e-armor-0119.json:14`, `packs-src/sr3e-cc-armor/victory-industrious-hardhat.sr3e-armor-0119.json:16`

Pack differs from the book: Cost book 25, pack 300; Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Hard Hat". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#112

Guide: | Victory "Industrious" Jumpsuit | 2 | 0 | 11 | 1 | 2/24hrs | 540¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Jumpsuit 11 2 0 1 2/24 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/victory-industrious-jumpsuit.sr3e-armor-0117.json:9`, `packs-src/sr3e-cc-armor/victory-industrious-jumpsuit.sr3e-armor-0117.json:10`, `packs-src/sr3e-cc-armor/victory-industrious-jumpsuit.sr3e-armor-0117.json:11`, `packs-src/sr3e-cc-armor/victory-industrious-jumpsuit.sr3e-armor-0117.json:12`, `packs-src/sr3e-cc-armor/victory-industrious-jumpsuit.sr3e-armor-0117.json:13`, `packs-src/sr3e-cc-armor/victory-industrious-jumpsuit.sr3e-armor-0117.json:14`, `packs-src/sr3e-cc-armor/victory-industrious-jumpsuit.sr3e-armor-0117.json:16`

Pack differs from the book: Cost book 400, pack 540; Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Jumpsuit". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#113

Guide: | Victory "Industrious" Winter. | 4 | 4 | 10 | 5 | 2/24hrs | 1,000¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Winterized Coverall 10 4 4 5 2/24 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/victory-industrious-winter.sr3e-armor-0120.json:9`, `packs-src/sr3e-cc-armor/victory-industrious-winter.sr3e-armor-0120.json:10`, `packs-src/sr3e-cc-armor/victory-industrious-winter.sr3e-armor-0120.json:11`, `packs-src/sr3e-cc-armor/victory-industrious-winter.sr3e-armor-0120.json:12`, `packs-src/sr3e-cc-armor/victory-industrious-winter.sr3e-armor-0120.json:13`, `packs-src/sr3e-cc-armor/victory-industrious-winter.sr3e-armor-0120.json:14`, `packs-src/sr3e-cc-armor/victory-industrious-winter.sr3e-armor-0120.json:16`

Pack differs from the book: Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Winterized Coverall". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#114

Guide: | Victory "Rapid Transit" Helmet | 0 | 2 | - | 0.5 | 4/24hrs | 50¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Helmet 0 2 .5 4/24 hrs 50" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/victory-rapid-transit-helmet.sr3e-armor-0129.json:9`, `packs-src/sr3e-cc-armor/victory-rapid-transit-helmet.sr3e-armor-0129.json:10`, `packs-src/sr3e-cc-armor/victory-rapid-transit-helmet.sr3e-armor-0129.json:11`, `packs-src/sr3e-cc-armor/victory-rapid-transit-helmet.sr3e-armor-0129.json:12`, `packs-src/sr3e-cc-armor/victory-rapid-transit-helmet.sr3e-armor-0129.json:13`, `packs-src/sr3e-cc-armor/victory-rapid-transit-helmet.sr3e-armor-0129.json:14`, `packs-src/sr3e-cc-armor/victory-rapid-transit-helmet.sr3e-armor-0129.json:16`

Pack differs from the book: Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Helmet". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#115

Guide: | Victory "Rapid Transit" Hvy J. | 2 | 4 | 6 | 2 | 4/24hrs | 500¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Heavy Jumpsuit 6 2 4 2 4/24 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/victory-rapid-transit-hvy-j.sr3e-armor-0128.json:9`, `packs-src/sr3e-cc-armor/victory-rapid-transit-hvy-j.sr3e-armor-0128.json:10`, `packs-src/sr3e-cc-armor/victory-rapid-transit-hvy-j.sr3e-armor-0128.json:11`, `packs-src/sr3e-cc-armor/victory-rapid-transit-hvy-j.sr3e-armor-0128.json:12`, `packs-src/sr3e-cc-armor/victory-rapid-transit-hvy-j.sr3e-armor-0128.json:13`, `packs-src/sr3e-cc-armor/victory-rapid-transit-hvy-j.sr3e-armor-0128.json:14`, `packs-src/sr3e-cc-armor/victory-rapid-transit-hvy-j.sr3e-armor-0128.json:16`

Pack differs from the book: Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Heavy Jumpsuit". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#116

Guide: | Victory "Rapid Transit" Lgt J. | 1 | 2 | 8 | 1 | 4/24hrs | 250¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Light Jumpsuit 8 1 2 1 4/24 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/victory-rapid-transit-lgt-j.sr3e-armor-0127.json:9`, `packs-src/sr3e-cc-armor/victory-rapid-transit-lgt-j.sr3e-armor-0127.json:10`, `packs-src/sr3e-cc-armor/victory-rapid-transit-lgt-j.sr3e-armor-0127.json:11`, `packs-src/sr3e-cc-armor/victory-rapid-transit-lgt-j.sr3e-armor-0127.json:12`, `packs-src/sr3e-cc-armor/victory-rapid-transit-lgt-j.sr3e-armor-0127.json:13`, `packs-src/sr3e-cc-armor/victory-rapid-transit-lgt-j.sr3e-armor-0127.json:14`, `packs-src/sr3e-cc-armor/victory-rapid-transit-lgt-j.sr3e-armor-0127.json:16`

Pack differs from the book: Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Light Jumpsuit". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#117

Guide: | Victory "Wild Hunt" C.Jacket | 4 | 2 | 6 | 2 | 4/24hrs | 1,000¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Camouflage Jacket 6 4 2 2 4/24 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jacket.sr3e-armor-0121.json:9`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jacket.sr3e-armor-0121.json:10`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jacket.sr3e-armor-0121.json:11`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jacket.sr3e-armor-0121.json:12`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jacket.sr3e-armor-0121.json:13`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jacket.sr3e-armor-0121.json:14`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jacket.sr3e-armor-0121.json:16`

Pack differs from the book: Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Camouflage Jacket". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#118

Guide: | Victory "Wild Hunt" C.Jumpsuit | 3 | 2 | 9 | 1.5 | 4/24hrs | 750¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Camouflage Jumpsuit 9 3 2 1.5 4/24 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jumpsuit.sr3e-armor-0122.json:9`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jumpsuit.sr3e-armor-0122.json:10`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jumpsuit.sr3e-armor-0122.json:11`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jumpsuit.sr3e-armor-0122.json:12`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jumpsuit.sr3e-armor-0122.json:13`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jumpsuit.sr3e-armor-0122.json:14`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-jumpsuit.sr3e-armor-0122.json:16`

Pack differs from the book: Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Camouflage Jumpsuit". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#119

Guide: | Victory "Wild Hunt" C.Vest | 2 | 2 | 8 | 1 | 4/24hrs | 400¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Camouflage Vest 8 2 2 1 4/24 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/victory-wild-hunt-c-vest.sr3e-armor-0123.json:9`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-vest.sr3e-armor-0123.json:10`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-vest.sr3e-armor-0123.json:11`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-vest.sr3e-armor-0123.json:12`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-vest.sr3e-armor-0123.json:13`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-vest.sr3e-armor-0123.json:14`, `packs-src/sr3e-cc-armor/victory-wild-hunt-c-vest.sr3e-armor-0123.json:16`

Pack differs from the book: Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Camouflage Vest". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#120

Guide: | Victory "Wild Hunt" Fatigues | 2 | 0 | 10 | 2 | 2/24hrs | 500¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Fatigues 10 2 0 2 4/24 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/victory-wild-hunt-fatigues.sr3e-armor-0126.json:9`, `packs-src/sr3e-cc-armor/victory-wild-hunt-fatigues.sr3e-armor-0126.json:10`, `packs-src/sr3e-cc-armor/victory-wild-hunt-fatigues.sr3e-armor-0126.json:11`, `packs-src/sr3e-cc-armor/victory-wild-hunt-fatigues.sr3e-armor-0126.json:12`, `packs-src/sr3e-cc-armor/victory-wild-hunt-fatigues.sr3e-armor-0126.json:13`, `packs-src/sr3e-cc-armor/victory-wild-hunt-fatigues.sr3e-armor-0126.json:14`, `packs-src/sr3e-cc-armor/victory-wild-hunt-fatigues.sr3e-armor-0126.json:16`

Pack differs from the book: Availability book 4/24 hrs, pack 2/24hrs; Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Fatigues". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#121

Guide: | Victory "Wild Hunt" Hvy Armor | 4 | 0 | 10 | 3 | 4/24hrs | 600¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Heavy Armor Clothing 10 4 0 3 4/24 hrs 600" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/victory-wild-hunt-hvy-armor.sr3e-armor-0125.json:9`, `packs-src/sr3e-cc-armor/victory-wild-hunt-hvy-armor.sr3e-armor-0125.json:10`, `packs-src/sr3e-cc-armor/victory-wild-hunt-hvy-armor.sr3e-armor-0125.json:11`, `packs-src/sr3e-cc-armor/victory-wild-hunt-hvy-armor.sr3e-armor-0125.json:12`, `packs-src/sr3e-cc-armor/victory-wild-hunt-hvy-armor.sr3e-armor-0125.json:13`, `packs-src/sr3e-cc-armor/victory-wild-hunt-hvy-armor.sr3e-armor-0125.json:14`, `packs-src/sr3e-cc-armor/victory-wild-hunt-hvy-armor.sr3e-armor-0125.json:16`

Pack differs from the book: Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Heavy Armor Clothing". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/armor.md#122

Guide: | Victory "Wild Hunt" Lgt Armor | 1 | 0 | 12 | 1 | 4/24hrs | 400¥ | CC p.49 |  |

> "Conceal Ballistic Impact Weight Avail. Cost Light Armor Clothing 12 1 0 1 4/24 hrs" — Shadowrun 3e - Cannon Companion.pdf, printed p.50

Code: `packs-src/sr3e-cc-armor/victory-wild-hunt-lgt-armor.sr3e-armor-0124.json:9`, `packs-src/sr3e-cc-armor/victory-wild-hunt-lgt-armor.sr3e-armor-0124.json:10`, `packs-src/sr3e-cc-armor/victory-wild-hunt-lgt-armor.sr3e-armor-0124.json:11`, `packs-src/sr3e-cc-armor/victory-wild-hunt-lgt-armor.sr3e-armor-0124.json:12`, `packs-src/sr3e-cc-armor/victory-wild-hunt-lgt-armor.sr3e-armor-0124.json:13`, `packs-src/sr3e-cc-armor/victory-wild-hunt-lgt-armor.sr3e-armor-0124.json:14`, `packs-src/sr3e-cc-armor/victory-wild-hunt-lgt-armor.sr3e-armor-0124.json:16`

Pack differs from the book: Book page: the row is on CC p.50, the pack says p.49. Cannon Companion table read from the page image (printed page = PDF page - 1; the OCR text misaligns its rows, so the quote is word-matched). Book row: "Light Armor Clothing". Victory Sportswear text and tables are on CC printed p.50 (PDF 51).

### gear/bioware.md#16

Guide: | Chemical Gland template | Standard |  | 0.6 | 5-Q | 10/4 days | 1,000,000¥ | M&M p.64 |  |

> "Chemical Gland .6 10/4 days Special 3 5-Q Digestive Expansion 1 6/10 days 80,000� 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.66

Code: `packs-src/sr3e-mm-bioware/chemical-gland-template.sr3e-bioware-0009.json:11`, `packs-src/sr3e-mm-bioware/chemical-gland-template.sr3e-bioware-0009.json:13`, `packs-src/sr3e-mm-bioware/chemical-gland-template.sr3e-bioware-0009.json:12`, `packs-src/sr3e-mm-bioware/chemical-gland-template.sr3e-bioware-0009.json:16`, `packs-src/sr3e-mm-bioware/chemical-gland-template.sr3e-bioware-0009.json:19`

M&M p.66 table: Chemical Gland .6, 10/4 days, cost "Special", legality 5-Q; the text (p.65) gives the cost as 30,000 plus 100 times one dose. The pack template cost 1,000,000 is not a figure in the book.

### gear/bioware.md#17

Guide: | Chloroplast Skin | Cosmetic |  | 0.2 | Legal | 6/8 days | 10,000¥ | M&M p.75 |  |

> "Chloroplast Skin .2 6/8 days 10,000� 2 Legal Clean Metabolism .2 4/4 days 10,000� 1 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.76

Code: `packs-src/sr3e-mm-bioware/chloroplast-skin.sr3e-bioware-0155.json:11`, `packs-src/sr3e-mm-bioware/chloroplast-skin.sr3e-bioware-0155.json:13`, `packs-src/sr3e-mm-bioware/chloroplast-skin.sr3e-bioware-0155.json:12`, `packs-src/sr3e-mm-bioware/chloroplast-skin.sr3e-bioware-0155.json:16`, `packs-src/sr3e-mm-bioware/chloroplast-skin.sr3e-bioware-0155.json:19`

Pack differs from the book: Book column says M&M p.75 but the item is described on p.76 and tabled on p.76. M&M table (printed = PDF page - 2) read from the page image; the OCR text offsets the name column from the value lines, so the quote is the OCR line(s) for this row. Bio Index, Availability, Cost and Legality in the pack agree with the book row. Pack page 75 (item heading found on printed p.76).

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

### gear/bioware.md#24

Guide: | Cultured Tailored Pheromones | Cultured | 1 | 0.3 | Legal | 12/14 days | 80,000¥ | M&M p.70 |  |

> ".4 12/14 days 20,000� 2 Legal Level 1 .6 12/14 days 45,000� 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.71
> "with generic implants ready Cost Bio Index Availability adverse effects. Because to go. x 4 x .75 +2/x 5 cyberware has a drastic impact" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.77

Code: `packs-src/sr3e-mm-bioware/cultured-tailored-pheromones.sr3e-bioware-0151.json:11`, `packs-src/sr3e-mm-bioware/cultured-tailored-pheromones.sr3e-bioware-0151.json:13`, `packs-src/sr3e-mm-bioware/cultured-tailored-pheromones.sr3e-bioware-0151.json:12`, `packs-src/sr3e-mm-bioware/cultured-tailored-pheromones.sr3e-bioware-0151.json:16`, `packs-src/sr3e-mm-bioware/cultured-tailored-pheromones.sr3e-bioware-0151.json:21`

Cultured Tailored Pheromones is the basic Tailored Pheromones Level 1 row (M&M p.71: Bio Index .4, 12/14 days, 20,000) bought as cultured. M&M p.77 "Acquiring Basic Bioware as Cultured Bioware": Cost x4, Bio Index x .75, Availability +2/x5 gives 80,000 and 0.3 as in the pack, but availability should read 14/70 days; the pack has 12/14 days (unchanged).

### gear/cyberware.md#6

Guide: | +DS Scanner | Bodyware |  | 0.05 | 4P-N | 1/1 hours | 8,000¥ | M&M p.28 |  |

> "Image Scanner (each) +.05 10,000� 6/7 days 6P-N" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.154

Code: `packs-src/sr3e-mm-cyberware/ds-scanner.sr3e-cyberware-0078.json:10`, `packs-src/sr3e-mm-cyberware/ds-scanner.sr3e-cyberware-0078.json:11`, `packs-src/sr3e-mm-cyberware/ds-scanner.sr3e-cyberware-0078.json:12`, `packs-src/sr3e-mm-cyberware/ds-scanner.sr3e-cyberware-0078.json:13`, `packs-src/sr3e-mm-cyberware/ds-scanner.sr3e-cyberware-0078.json:14`

Pack has Avail 1/1 hours, Legality 4P-N, SI 1; the M&M p.28 / p.154 row 'Image Scanner (each)' gives only Essence +.05 and Cost +8,000, with availability, street index and legality blank ('--'). Essence and cost agree. Book row (read from the page image, printed p.154): Image Scanner — Essence 0.05, Avail n/a, Street Index n/a, Legality n/a, Cost (pack-equivalent) 8000.

### gear/cyberware.md#9

Guide: | +High Frequency Modification | Communications |  | 0 | Legal | 6/48 hours | 8,000¥ | M&M p.18 |  |

> "High-frequency Modulator .4 Rating x 2,000� 2/24 hrs .8 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/high-frequency-modification.sr3e-cyberware-0279.json:10`, `packs-src/sr3e-mm-cyberware/high-frequency-modification.sr3e-cyberware-0279.json:11`, `packs-src/sr3e-mm-cyberware/high-frequency-modification.sr3e-cyberware-0279.json:12`, `packs-src/sr3e-mm-cyberware/high-frequency-modification.sr3e-cyberware-0279.json:13`, `packs-src/sr3e-mm-cyberware/high-frequency-modification.sr3e-cyberware-0279.json:14`

Legality: book 6P-Q (High-frequency Modulator under Internal Voice Mask); pack Legal. Cost 8,000, avail 6/48 hrs, SI 1.25 agree. Book row (read from the page image, printed p.152): High-frequency — Essence none, Avail 6/48hrs, Street Index 1.25, Legality 6P-Q, Cost (pack-equivalent) 8000.

### gear/cyberware.md#14

Guide: | +Low Frequency Modification | Communications |  | 0 | Legal | 6/48 hours | 8,000¥ | M&M p.18 |  |

> "Low-frequency Modulator .1 Rating x 1,000� 2/24 hrs 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/low-frequency-modification.sr3e-cyberware-0280.json:10`, `packs-src/sr3e-mm-cyberware/low-frequency-modification.sr3e-cyberware-0280.json:11`, `packs-src/sr3e-mm-cyberware/low-frequency-modification.sr3e-cyberware-0280.json:12`, `packs-src/sr3e-mm-cyberware/low-frequency-modification.sr3e-cyberware-0280.json:13`, `packs-src/sr3e-mm-cyberware/low-frequency-modification.sr3e-cyberware-0280.json:14`

Legality: book 6P-Q (Low-frequency Modulator under Internal Voice Mask); pack Legal. Cost 8,000, avail 6/48 hrs, SI 1.25 agree. Book row (read from the page image, printed p.152): Low-frequency — Essence none, Avail 6/48hrs, Street Index 1.25, Legality 6P-Q, Cost (pack-equivalent) 8000.

### gear/cyberware.md#39

Guide: | BattleTac FDDM | Rigger |  | 0.15 | 4P-R | 10/21 days | 200,000¥ | M&M p.23 |  |

> "BattleTac FDDM .2 Rating x 25,000� 4/72 hrs 3" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/battletac-fddm.sr3e-cyberware-0924.json:10`, `packs-src/sr3e-mm-cyberware/battletac-fddm.sr3e-cyberware-0924.json:11`, `packs-src/sr3e-mm-cyberware/battletac-fddm.sr3e-cyberware-0924.json:12`, `packs-src/sr3e-mm-cyberware/battletac-fddm.sr3e-cyberware-0924.json:13`, `packs-src/sr3e-mm-cyberware/battletac-fddm.sr3e-cyberware-0924.json:14`

Legality: book 5P-R; pack 4P-R. Essence .15, cost 200,000, avail 10/21 days, SI 3 agree. Book row (read from the page image, printed p.152): BattleTac FDDM — Essence 0.15, Avail 10/21days, Street Index 3, Legality 5P-R, Cost (pack-equivalent) 200000.

### gear/cyberware.md#40

Guide: | BattleTac IVIS | Rigger |  | 0.15 | 4P-R | 8/14 days | 150,000¥ | M&M p.23 |  |

> "BattleTac IVIS Rating x 10,000� (Rating)/(Rating) days" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/battletac-ivis.sr3e-cyberware-0925.json:10`, `packs-src/sr3e-mm-cyberware/battletac-ivis.sr3e-cyberware-0925.json:11`, `packs-src/sr3e-mm-cyberware/battletac-ivis.sr3e-cyberware-0925.json:12`, `packs-src/sr3e-mm-cyberware/battletac-ivis.sr3e-cyberware-0925.json:13`, `packs-src/sr3e-mm-cyberware/battletac-ivis.sr3e-cyberware-0925.json:14`

Legality: book 5P-R; pack 4P-R. Essence .15, cost 150,000, avail 8/14 days, SI 3 agree. Book row (read from the page image, printed p.152): BattleTac IVIS — Essence 0.15, Avail 8/14days, Street Index 3, Legality 5P-R, Cost (pack-equivalent) 150000.

### gear/cyberware.md#47

Guide: | Bone Lace, Kevlar | Bodyware |  | 1 | 6P-Q | 6/21 days | 20,000¥ | M&M p.27 |  |

> "Kevlar 1 6,000� 4/12 days 1 6P-N Aluminum 1.15 15,000� 4/12 days 1 6P-N" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.154

Code: `packs-src/sr3e-mm-cyberware/bone-lace-kevlar.sr3e-cyberware-0051.json:10`, `packs-src/sr3e-mm-cyberware/bone-lace-kevlar.sr3e-cyberware-0051.json:11`, `packs-src/sr3e-mm-cyberware/bone-lace-kevlar.sr3e-cyberware-0051.json:12`, `packs-src/sr3e-mm-cyberware/bone-lace-kevlar.sr3e-cyberware-0051.json:13`, `packs-src/sr3e-mm-cyberware/bone-lace-kevlar.sr3e-cyberware-0051.json:14`

Legality: book 6P-N (Kevlar); pack 6P-Q. Essence 1, cost 20,000, avail 6/21 days, SI 2 agree. Book row (read from the page image, printed p.154): Kevlar — Essence 1, Avail 6/21days, Street Index 2, Legality 6P-N, Cost (pack-equivalent) 20000.

### gear/cyberware.md#51

Guide: | Builtin Device | Cyberlimbs |  | 0 | Var. | varies | 0¥ | SR3 p.303 |  |

> "Built-in Device: Certain devices may be built into" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.303

Code: `packs-src/sr3e-sr3-cyberware/builtin-device.sr3e-cyberware-0610.json:10`, `packs-src/sr3e-sr3-cyberware/builtin-device.sr3e-cyberware-0610.json:11`, `packs-src/sr3e-sr3-cyberware/builtin-device.sr3e-cyberware-0610.json:12`, `packs-src/sr3e-sr3-cyberware/builtin-device.sr3e-cyberware-0610.json:13`, `packs-src/sr3e-sr3-cyberware/builtin-device.sr3e-cyberware-0610.json:14`

Placeholder row: book Built-In Device is Cost '4 x Normal Cost', Avail 'Varies', SI 'Varies', Legal 'Varies', Essence none; pack has cost 0, avail 'varies', Legal 'Var.' and SI 1. Book row read from the page image (printed p.303); the pack's Essence 0, Cost 0, Avail varies, Street Index 1, Legality Var. were compared to it.

### gear/cyberware.md#54

Guide: | Chipjack, Multi-slot 2 | Headware |  | 0.25 | Legal | 3/72 hours | 2,000¥ | M&M p.22 |  |

> "2 Slots .05 1,000� 4/48 hrs 1 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/chipjack-multi-slot-2.sr3e-cyberware-0512.json:10`, `packs-src/sr3e-mm-cyberware/chipjack-multi-slot-2.sr3e-cyberware-0512.json:11`, `packs-src/sr3e-mm-cyberware/chipjack-multi-slot-2.sr3e-cyberware-0512.json:12`, `packs-src/sr3e-mm-cyberware/chipjack-multi-slot-2.sr3e-cyberware-0512.json:13`, `packs-src/sr3e-mm-cyberware/chipjack-multi-slot-2.sr3e-cyberware-0512.json:14`

Street Index: book .9 (Multi-slot Chipjacks 2 slots); pack 1. Essence .25, cost 2,000, avail 3/72 hrs, Legal agree. (The duplicate row 'MultiSlot Chipjack 2' carries .9.) Book row (read from the page image, printed p.152): 2 Slots — Essence 0.25, Avail 3/72hrs, Street Index 0.9, Legality Legal, Cost (pack-equivalent) 2000.

### gear/cyberware.md#55

Guide: | Chipjack, Multi-slot 4 | Headware |  | 0.35 | Legal | 3/72 hours | 4,000¥ | M&M p.22 |  |

> "4 Slots .01 200� or 500� (see text) Always 1 2P-R" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/chipjack-multi-slot-4.sr3e-cyberware-0514.json:10`, `packs-src/sr3e-mm-cyberware/chipjack-multi-slot-4.sr3e-cyberware-0514.json:11`, `packs-src/sr3e-mm-cyberware/chipjack-multi-slot-4.sr3e-cyberware-0514.json:12`, `packs-src/sr3e-mm-cyberware/chipjack-multi-slot-4.sr3e-cyberware-0514.json:13`, `packs-src/sr3e-mm-cyberware/chipjack-multi-slot-4.sr3e-cyberware-0514.json:14`

Street Index: book .9 (4 slots); pack 1. Essence .35, cost 4,000, avail 3/72 hrs agree. Book row (read from the page image, printed p.152): 4 Slots — Essence 0.35, Avail 3/72hrs, Street Index 0.9, Legality Legal, Cost (pack-equivalent) 4000.

### gear/cyberware.md#56

Guide: | Chiplack, Multi-slot 3 | Headware |  | 0.3 | Legal | 3/72 hours | 3,000¥ | M&M p.22 |  |

> "3 Slots .1 1,000� Always 1 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/chiplack-multi-slot-3.sr3e-cyberware-0513.json:10`, `packs-src/sr3e-mm-cyberware/chiplack-multi-slot-3.sr3e-cyberware-0513.json:11`, `packs-src/sr3e-mm-cyberware/chiplack-multi-slot-3.sr3e-cyberware-0513.json:12`, `packs-src/sr3e-mm-cyberware/chiplack-multi-slot-3.sr3e-cyberware-0513.json:13`, `packs-src/sr3e-mm-cyberware/chiplack-multi-slot-3.sr3e-cyberware-0513.json:14`

Street Index: book .9 (3 slots); pack 1. Essence .3, cost 3,000, avail 3/72 hrs agree. Book row (read from the page image, printed p.152): 3 Slots — Essence 0.3, Avail 3/72hrs, Street Index 0.9, Legality Legal, Cost (pack-equivalent) 3000.

### gear/cyberware.md#96

Guide: | CyberSquirt(CYB) | Cyberweapons |  | 0.3 | 5P-Q | 8/6 days | 1,400¥ | M&M p.41 |  |

> "Cybersquirt .25 SS -- 4,200� 2 7P-Q" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.155

Code: `packs-src/sr3e-mm-cyberware/cybersquirt-cyb.sr3e-cyberware-0341.json:10`, `packs-src/sr3e-mm-cyberware/cybersquirt-cyb.sr3e-cyberware-0341.json:11`, `packs-src/sr3e-mm-cyberware/cybersquirt-cyb.sr3e-cyberware-0341.json:12`, `packs-src/sr3e-mm-cyberware/cybersquirt-cyb.sr3e-cyberware-0341.json:13`, `packs-src/sr3e-mm-cyberware/cybersquirt-cyb.sr3e-cyberware-0341.json:14`

Essence: book .4 (Cybersquirt); pack .3. Cost 1,400, avail 8/6 days, SI 2, 5P-Q agree. Book row (read from the page image, printed p.155): CyberSquirt — Essence 0.4, Avail 8/6days, Street Index 2, Legality 5P-Q, Cost (pack-equivalent) 1400.

### gear/cyberware.md#100

Guide: | Cyberfins | Bodyware |  | 0.3 | Legal | 5/48 hours | 10,500¥ | M&M p.27 |  |

> "Cyberfins 0.3 8,000� 6/72 hrs 2 7P-N" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.154

Code: `packs-src/sr3e-mm-cyberware/cyberfins.sr3e-cyberware-0066.json:10`, `packs-src/sr3e-mm-cyberware/cyberfins.sr3e-cyberware-0066.json:11`, `packs-src/sr3e-mm-cyberware/cyberfins.sr3e-cyberware-0066.json:12`, `packs-src/sr3e-mm-cyberware/cyberfins.sr3e-cyberware-0066.json:13`, `packs-src/sr3e-mm-cyberware/cyberfins.sr3e-cyberware-0066.json:14`

Legality: book 3P-N (Cyberfins); pack Legal. Essence .3, cost 10,500, avail 5/48 hrs, SI 1.25 agree. Book row (read from the page image, printed p.154): Cyberfins — Essence 0.3, Avail 5/48hrs, Street Index 1.25, Legality 3P-N, Cost (pack-equivalent) 10500.

### gear/cyberware.md#106

Guide: | Data Compactor | Headware | 1 | 0.1 | Legal | 6/60 hours | 9,000¥ | M&M p.22 |  |

> "Data Compactor .2 38,000� 6/60 hrs 1 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/data-compactor.sr3e-cyberware-0530.json:10`, `packs-src/sr3e-mm-cyberware/data-compactor.sr3e-cyberware-0530.json:11`, `packs-src/sr3e-mm-cyberware/data-compactor.sr3e-cyberware-0530.json:12`, `packs-src/sr3e-mm-cyberware/data-compactor.sr3e-cyberware-0530.json:13`, `packs-src/sr3e-mm-cyberware/data-compactor.sr3e-cyberware-0530.json:14`

Cost: book 9,500 (Data Compactor Rating 1); pack 9,000. Essence .1, avail 6/60 hrs, SI 1, Legal agree. Book row (read from the page image, printed p.152): Data Compactor — Essence 0.1, Avail 6/60hrs, Street Index 1, Legality Legal, Cost (pack-equivalent) 9500.

### gear/cyberware.md#107

Guide: | Data Filter | Headware |  | 0.3 | 2P-R | 6/36 hours | 5,000¥ | M&M p.21 |  |

> "Data Filter 40,000� Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/data-filter.sr3e-cyberware-0534.json:10`, `packs-src/sr3e-mm-cyberware/data-filter.sr3e-cyberware-0534.json:11`, `packs-src/sr3e-mm-cyberware/data-filter.sr3e-cyberware-0534.json:12`, `packs-src/sr3e-mm-cyberware/data-filter.sr3e-cyberware-0534.json:13`, `packs-src/sr3e-mm-cyberware/data-filter.sr3e-cyberware-0534.json:14`

Legality: book Legal (Data Filter); pack 2P-R. Essence .3, cost 5,000, avail 6/36 hrs, SI 1.5 agree. Book row (read from the page image, printed p.152): Data Filter — Essence 0.3, Avail 6/36hrs, Street Index 1.5, Legality Legal, Cost (pack-equivalent) 5000.

### gear/cyberware.md#112

Guide: | Dermal Sheath Ruthenium | Bodyware | 1 | 0.7 | 4P-N | 8/18 days | 174,000¥ | M&M p.28 |  |

> "Ruthenium +.2 12,500� 4/4 days 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.154

Code: `packs-src/sr3e-mm-cyberware/dermal-sheath-ruthenium.sr3e-cyberware-0075.json:10`, `packs-src/sr3e-mm-cyberware/dermal-sheath-ruthenium.sr3e-cyberware-0075.json:11`, `packs-src/sr3e-mm-cyberware/dermal-sheath-ruthenium.sr3e-cyberware-0075.json:12`, `packs-src/sr3e-mm-cyberware/dermal-sheath-ruthenium.sr3e-cyberware-0075.json:13`, `packs-src/sr3e-mm-cyberware/dermal-sheath-ruthenium.sr3e-cyberware-0075.json:14`

Essence: book Dermal Sheath Rating 1 .7 plus ruthenium +.2 = .9; pack .7 (ruthenium add-on not applied). Street Index: book 1.5 + .25 = 1.75; pack 1.5. Cost 24,000 + 150,000 = 174,000 and avail 6/14 +2/+4 = 8/18 days agree; legality 4P-N agrees. Book row (read from the page image, printed p.154): Ruthenium — Essence 0.9, Avail 8/18days, Street Index 1.75, Legality 4P-N, Cost (pack-equivalent) 174000.

### gear/cyberware.md#136

Guide: | Eye, Optiscan Link | Eyeware |  | 0.15 | 5P-N | 8/72 hours | 3,000¥ | M&M p.14 |  |

> "Optiscan Link .15 Rating x 2,000� 8/1 wk 2 5P-N" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.153

Code: `packs-src/sr3e-mm-cyberware/eye-optiscan-link.sr3e-cyberware-0443.json:10`, `packs-src/sr3e-mm-cyberware/eye-optiscan-link.sr3e-cyberware-0443.json:11`, `packs-src/sr3e-mm-cyberware/eye-optiscan-link.sr3e-cyberware-0443.json:12`, `packs-src/sr3e-mm-cyberware/eye-optiscan-link.sr3e-cyberware-0443.json:13`, `packs-src/sr3e-mm-cyberware/eye-optiscan-link.sr3e-cyberware-0443.json:14`

Optiscan Link: cost book 2,500; pack 3,000. Legality book 3P-N; pack 5P-N. Essence .15, avail 8/72 hrs, SI 3 agree. Book row (read from the page image, printed p.153): Optiscan Link — Essence 0.15, Avail 8/72hrs, Street Index 3, Legality 3P-N, Cost (pack-equivalent) 2500.

### gear/cyberware.md#137

Guide: | Eye, Optiscan Receiver | Eyeware |  | 0 | 5P-N | 8/2 weeks | 2,000¥ | M&M p.14 |  |

> "Optiscan Remote Adaptor .2 2,500� 4/72 hrs 1.5 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.153

Code: `packs-src/sr3e-mm-cyberware/eye-optiscan-receiver.sr3e-cyberware-0444.json:10`, `packs-src/sr3e-mm-cyberware/eye-optiscan-receiver.sr3e-cyberware-0444.json:11`, `packs-src/sr3e-mm-cyberware/eye-optiscan-receiver.sr3e-cyberware-0444.json:12`, `packs-src/sr3e-mm-cyberware/eye-optiscan-receiver.sr3e-cyberware-0444.json:13`, `packs-src/sr3e-mm-cyberware/eye-optiscan-receiver.sr3e-cyberware-0444.json:14`

Optiscan Remote Adaptor: legality book 3P-N; pack 5P-N. Essence none, cost 2,000, avail 8/2 wks, SI 2 agree. Book row (read from the page image, printed p.153): Optiscan Remote — Essence none, Avail 8/2wks, Street Index 2, Legality 3P-N, Cost (pack-equivalent) 2000.

### gear/cyberware.md#139

Guide: | Eye, Tool Laser | Eyeware |  | 0.15 | 5P-N | 8/2 weeks | 3,000¥ | M&M p.14 |  |

> "Tool Laser .2 2,000� 8/2 wks 3 7P-Q" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.153

Code: `packs-src/sr3e-mm-cyberware/eye-tool-laser.sr3e-cyberware-0445.json:10`, `packs-src/sr3e-mm-cyberware/eye-tool-laser.sr3e-cyberware-0445.json:11`, `packs-src/sr3e-mm-cyberware/eye-tool-laser.sr3e-cyberware-0445.json:12`, `packs-src/sr3e-mm-cyberware/eye-tool-laser.sr3e-cyberware-0445.json:13`, `packs-src/sr3e-mm-cyberware/eye-tool-laser.sr3e-cyberware-0445.json:14`

Tool Laser: availability book 8/1 wk; pack 8/2 weeks. Essence .15, cost 3,000, SI 2, 5P-N agree. Book row (read from the page image, printed p.153): Tool Laser — Essence 0.15, Avail 8/1wk, Street Index 2, Legality 5P-N, Cost (pack-equivalent) 3000.

### gear/cyberware.md#146

Guide: | Eyes, L BrightLight | Eyeware |  | 0.4 | 7P-Q | 8/2 weeks | 1,200¥ | M&M p.15 |  |

> "Eyes .4 Level x 10,000� 6/24 hrs 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.153

Code: `packs-src/sr3e-mm-cyberware/eyes-l-brightlight.sr3e-cyberware-0447.json:10`, `packs-src/sr3e-mm-cyberware/eyes-l-brightlight.sr3e-cyberware-0447.json:11`, `packs-src/sr3e-mm-cyberware/eyes-l-brightlight.sr3e-cyberware-0447.json:12`, `packs-src/sr3e-mm-cyberware/eyes-l-brightlight.sr3e-cyberware-0447.json:13`, `packs-src/sr3e-mm-cyberware/eyes-l-brightlight.sr3e-cyberware-0447.json:14`

Cost: pack 1,200 (the Eye Light Systems price alone); book Light Systems 1,200 plus Brightlight Feature 2,200 = 3,400 (Essence .2 + .2 = .4 agrees). Avail 8/2 wks, SI 3, 7P-Q agree. Book row (read from the page image, printed p.153): Eyes — Essence 0.4, Avail 8/2wks, Street Index 3, Legality 7P-Q, Cost (pack-equivalent) 3400.

### gear/cyberware.md#147

Guide: | Eyes, L Superflash | Eyeware |  | 0 | 7P-Q | 8/2 weeks | 1,000¥ | M&M p.15 |  |

> "Eyes .4 Level x 10,000� 6/24 hrs 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.153

Code: `packs-src/sr3e-mm-cyberware/eyes-l-superflash.sr3e-cyberware-0448.json:10`, `packs-src/sr3e-mm-cyberware/eyes-l-superflash.sr3e-cyberware-0448.json:11`, `packs-src/sr3e-mm-cyberware/eyes-l-superflash.sr3e-cyberware-0448.json:12`, `packs-src/sr3e-mm-cyberware/eyes-l-superflash.sr3e-cyberware-0448.json:13`, `packs-src/sr3e-mm-cyberware/eyes-l-superflash.sr3e-cyberware-0448.json:14`

Cost: book Superflash is +500 (on top of Light Systems 1,200); pack 1,000. Essence none, avail 8/2 wks, SI 3, 7P-Q agree. Book row (read from the page image, printed p.153): Eyes — Essence none, Avail 8/2wks, Street Index 3, Legality 7P-Q, Cost (pack-equivalent) 500.

### gear/cyberware.md#148

Guide: | Eyes, Light Systems | Eyeware |  | 0.2 | 1.50 | 4/72 hrs | 1,200¥ | M&M p.15 |  |

> "Eye Light Systems -- 3,000� 8/2 wks 3 7P-Q" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.153

Code: `packs-src/sr3e-mm-cyberware/eyes-light-systems.sr3e-cyberware-0446.json:10`, `packs-src/sr3e-mm-cyberware/eyes-light-systems.sr3e-cyberware-0446.json:11`, `packs-src/sr3e-mm-cyberware/eyes-light-systems.sr3e-cyberware-0446.json:12`, `packs-src/sr3e-mm-cyberware/eyes-light-systems.sr3e-cyberware-0446.json:13`, `packs-src/sr3e-mm-cyberware/eyes-light-systems.sr3e-cyberware-0446.json:14`

Legality: book Legal; pack legalCode is '1.50' (a street-index value in the legality field). Essence .2, cost 1,200, avail 4/72 hrs, SI 1.5 agree. Book row (read from the page image, printed p.153): Light Systems — Essence 0.2, Avail 4/72hrs, Street Index 1.5, Legality Legal, Cost (pack-equivalent) 1200.

### gear/cyberware.md#166

Guide: | Fingertip Compartment | Cyberlimbs |  | 0 | Legal | 3/24 hrs | 3,000¥ | SR3 p.302 |  |

> "Fingertip Compartment .1 10,000� 6/5 days" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.302

Code: `packs-src/sr3e-sr3-cyberware/fingertip-compartment.sr3e-cyberware-0622.json:10`, `packs-src/sr3e-sr3-cyberware/fingertip-compartment.sr3e-cyberware-0622.json:11`, `packs-src/sr3e-sr3-cyberware/fingertip-compartment.sr3e-cyberware-0622.json:12`, `packs-src/sr3e-sr3-cyberware/fingertip-compartment.sr3e-cyberware-0622.json:13`, `packs-src/sr3e-sr3-cyberware/fingertip-compartment.sr3e-cyberware-0622.json:14`

Essence: book Bodyware Fingertip Compartment .1; pack 0 for this non-(Cyberlimb) row (SR3 p.303 text allows fingertip compartments built into a cyberlimb at no Essence Cost). Cost 3,000, SI 1, Legal agree; avail book 3/24 hrs, pack 3/24 hrs. Book row read from the page image (printed p.302); the pack's Essence 0, Cost 3000, Avail 3/24 hrs, Street Index 1, Legality Legal were compared to it.

### gear/cyberware.md#169

Guide: | Flex Hands | Hands |  | 0.4 | 7P-N | 6/72 hours | 0¥ | M&M p.28 |  |

> "Flex Hands .4 1,000� 4/48 hrs 1.5 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.154

Code: `packs-src/sr3e-mm-cyberware/flex-hands.sr3e-cyberware-0898.json:10`, `packs-src/sr3e-mm-cyberware/flex-hands.sr3e-cyberware-0898.json:11`, `packs-src/sr3e-mm-cyberware/flex-hands.sr3e-cyberware-0898.json:12`, `packs-src/sr3e-mm-cyberware/flex-hands.sr3e-cyberware-0898.json:13`, `packs-src/sr3e-mm-cyberware/flex-hands.sr3e-cyberware-0898.json:14`

Cost: book 8,000 (Flex Hands); pack 0. Essence .4, avail 6/72 hrs, SI 2, 7P-N agree. Book row (read from the page image, printed p.154): Flex Hands — Essence 0.4, Avail 6/72hrs, Street Index 2, Legality 7P-N, Cost (pack-equivalent) 8000.

### gear/cyberware.md#190

Guide: | Induction Datajack | Headware |  | 0.3 | Legal | 0/0 | 3,000¥ | M&M p.21 |  |

> "Induction Datajack .1 1,000� 3/24 hrs 1" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/induction-datajack.sr3e-cyberware-0540.json:10`, `packs-src/sr3e-mm-cyberware/induction-datajack.sr3e-cyberware-0540.json:11`, `packs-src/sr3e-mm-cyberware/induction-datajack.sr3e-cyberware-0540.json:12`, `packs-src/sr3e-mm-cyberware/induction-datajack.sr3e-cyberware-0540.json:13`, `packs-src/sr3e-mm-cyberware/induction-datajack.sr3e-cyberware-0540.json:14`

Availability: book 5/4 days (Induction Datajack); pack '0/0' (the duplicate row id 191 in the Matrixware category carries 5/4 days). Essence .3, cost 3,000, SI 2, Legal agree. Book row (read from the page image, printed p.152): Induction Datajack — Essence 0.3, Avail 5/4days, Street Index 2, Legality Legal, Cost (pack-equivalent) 3000.

### gear/cyberware.md#196

Guide: | Interal Voice Mask | Communications | 1 | 0.1 | Legal | 6/48 hours | 4,000¥ | M&M p.18 |  |

> "Internal Voice Mask .75 8,000� 6/48 hrs .8 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/interal-voice-mask.sr3e-cyberware-0273.json:10`, `packs-src/sr3e-mm-cyberware/interal-voice-mask.sr3e-cyberware-0273.json:11`, `packs-src/sr3e-mm-cyberware/interal-voice-mask.sr3e-cyberware-0273.json:12`, `packs-src/sr3e-mm-cyberware/interal-voice-mask.sr3e-cyberware-0273.json:13`, `packs-src/sr3e-mm-cyberware/interal-voice-mask.sr3e-cyberware-0273.json:14`

Legality: book 6P-Q (Internal Voice Mask); pack Legal. Essence .1, cost Rating x 4,000 (4,000 at rating 1), avail 6/48 hrs, SI 1 agree. Book row (read from the page image, printed p.152): Mask — Essence 0.1, Avail 6/48hrs, Street Index 1, Legality 6P-Q, Cost (pack-equivalent) 4000.

### gear/cyberware.md#198

Guide: | Internal GPS | Senseware |  | 0.1 | Legal | 6/8 days | 2,000¥ | M&M p.17 |  |

> "Internal GPS .2 6/8 days 1 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.153

Code: `packs-src/sr3e-mm-cyberware/internal-gps.sr3e-cyberware-1002.json:10`, `packs-src/sr3e-mm-cyberware/internal-gps.sr3e-cyberware-1002.json:11`, `packs-src/sr3e-mm-cyberware/internal-gps.sr3e-cyberware-1002.json:12`, `packs-src/sr3e-mm-cyberware/internal-gps.sr3e-cyberware-1002.json:13`, `packs-src/sr3e-mm-cyberware/internal-gps.sr3e-cyberware-1002.json:14`

Availability: book 5/6 days (Internal GPS); pack 6/8 days (that is the Olfactory Booster row). Essence .1, cost 2,000, SI 1.5, Legal agree. Book row (read from the page image, printed p.153): Internal GPS — Essence 0.1, Avail 5/6days, Street Index 1.5, Legality Legal, Cost (pack-equivalent) 2000.

### gear/cyberware.md#199

Guide: | Invoked Memory Stim | Headware |  | 0.25 | 3P-Q | 4/48 hours | 100,000¥ | M&M p.21 |  |

> "Invoked-Memory Stimulator .1 2,000� 6/60 hrs 1 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/invoked-memory-stim.sr3e-cyberware-0550.json:10`, `packs-src/sr3e-mm-cyberware/invoked-memory-stim.sr3e-cyberware-0550.json:11`, `packs-src/sr3e-mm-cyberware/invoked-memory-stim.sr3e-cyberware-0550.json:12`, `packs-src/sr3e-mm-cyberware/invoked-memory-stim.sr3e-cyberware-0550.json:13`, `packs-src/sr3e-mm-cyberware/invoked-memory-stim.sr3e-cyberware-0550.json:14`

Availability: book 10/2 mo (Invoked-Memory Stimulator); pack 4/48 hours. Essence .25, cost 100,000, SI 4, 3P-Q agree. Book row (read from the page image, printed p.152): Invoked-Memory — Essence 0.25, Avail 10/2mo, Street Index 4, Legality 3P-Q, Cost (pack-equivalent) 100000.

### gear/cyberware.md#208

Guide: | Memory (Varies) | Headware |  | 0 | Legal | 3/24 hours | 0¥ | SR3 p.298 |  |

> "Memory Mp � 300 1,000� + Encryption Cost 3/24 hrs .9 Legal" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.298

Code: `packs-src/sr3e-sr3-cyberware/memory-varies.sr3e-cyberware-0556.json:10`, `packs-src/sr3e-sr3-cyberware/memory-varies.sr3e-cyberware-0556.json:11`, `packs-src/sr3e-sr3-cyberware/memory-varies.sr3e-cyberware-0556.json:12`, `packs-src/sr3e-sr3-cyberware/memory-varies.sr3e-cyberware-0556.json:13`, `packs-src/sr3e-sr3-cyberware/memory-varies.sr3e-cyberware-0556.json:14`

Placeholder row: Essence 0 and Cost 0 stand in for the book's formula (Essence Mp / 300, Cost Mp x 150); availability 3/24 hrs, SI .8, Legal agree. The rated 'Memory' row (id 207, rating 30) carries the formula's result. Book row read from the page image (printed p.298); the pack's Essence 0, Cost 0, Avail 3/24 hours, Street Index 0.8, Legality Legal were compared to it.

### gear/cyberware.md#218

Guide: | Nanite Facilitator | Nanoware |  | 0.3 | Legal | 18/2 months | 9,000¥ | M&M p.91 |  |

> "spleen. In effect, nanite facilitators ensure that nanoware systems they also analyze body chemistry and hormone levels and gener-" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.91

Code: `packs-src/sr3e-mm-cyberware/nanite-facilitator.sr3e-cyberware-1010.json:10`, `packs-src/sr3e-mm-cyberware/nanite-facilitator.sr3e-cyberware-1010.json:11`, `packs-src/sr3e-mm-cyberware/nanite-facilitator.sr3e-cyberware-1010.json:12`, `packs-src/sr3e-mm-cyberware/nanite-facilitator.sr3e-cyberware-1010.json:13`, `packs-src/sr3e-mm-cyberware/nanite-facilitator.sr3e-cyberware-1010.json:14`

Availability: book 10/1 mo (Nanite Facilitator); pack 18/2 months (the Nanite Hive's figure). Essence .3, cost 9,000, SI 2, Legal agree. Book row (read from the page image, printed p.91): Nanite Facilitator — Essence 0.3, Avail 10/1mo, Street Index 2, Legality Legal, Cost (pack-equivalent) 9000.

### gear/cyberware.md#219

Guide: | Nanite Hive | Nanoware |  | 0.7 | Legal | 10/1 month | 80,000¥ | M&M p.91 |  |

> "NANITE HIVE grammed with specific trauma control functions." — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.91

Code: `packs-src/sr3e-mm-cyberware/nanite-hive.sr3e-cyberware-1011.json:10`, `packs-src/sr3e-mm-cyberware/nanite-hive.sr3e-cyberware-1011.json:11`, `packs-src/sr3e-mm-cyberware/nanite-hive.sr3e-cyberware-1011.json:12`, `packs-src/sr3e-mm-cyberware/nanite-hive.sr3e-cyberware-1011.json:13`, `packs-src/sr3e-mm-cyberware/nanite-hive.sr3e-cyberware-1011.json:14`

Availability: book 18/2 mo (Nanite Hive); pack 10/1 month (the Facilitator's figure). Legality: book 4P-R; pack Legal. Essence .7, cost 80,000, SI 4 agree. Book row (read from the page image, printed p.91): Nanite Hive — Essence 0.7, Avail 18/2mo, Street Index 4, Legality 4P-R, Cost (pack-equivalent) 80000.

### gear/cyberware.md#220

Guide: | Nano Cyberware Repair Unit-&gt; 1 | Nanoware |  | 0 | Legal | 8/2 weeks | 10¥ | M&M p.92 |  |

> "Replenishing regenerator nanites requires implant surgery CYBERWARE REPAIR UNIT" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.92

Code: `packs-src/sr3e-mm-cyberware/nano-cyberware-repair-unit-1.sr3e-cyberware-1014.json:10`, `packs-src/sr3e-mm-cyberware/nano-cyberware-repair-unit-1.sr3e-cyberware-1014.json:11`, `packs-src/sr3e-mm-cyberware/nano-cyberware-repair-unit-1.sr3e-cyberware-1014.json:12`, `packs-src/sr3e-mm-cyberware/nano-cyberware-repair-unit-1.sr3e-cyberware-1014.json:13`, `packs-src/sr3e-mm-cyberware/nano-cyberware-repair-unit-1.sr3e-cyberware-1014.json:14`

Cost: book '10% of implant cost' (Cyberware Repair Unit, fixed transient); pack 10 (yen). Avail 8/2 wks, SI 1.5, Legal agree. Book row (read from the page image, printed p.92): Cyberware Repair Unit — Essence none, Avail 8/2wks, Street Index 1.5, Legality Legal.

### gear/cyberware.md#222

Guide: | Nano-biomonitor, Guardian | Nanoware |  | 1.2 | Legal | 12/1 month | 130,000¥ | M&M p.91 |  |

> "by .05. Guardian Angel: This military-grade nanotech system" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.91

Code: `packs-src/sr3e-mm-cyberware/nano-biomonitor-guardian.sr3e-cyberware-1013.json:10`, `packs-src/sr3e-mm-cyberware/nano-biomonitor-guardian.sr3e-cyberware-1013.json:11`, `packs-src/sr3e-mm-cyberware/nano-biomonitor-guardian.sr3e-cyberware-1013.json:12`, `packs-src/sr3e-mm-cyberware/nano-biomonitor-guardian.sr3e-cyberware-1013.json:13`, `packs-src/sr3e-mm-cyberware/nano-biomonitor-guardian.sr3e-cyberware-1013.json:14`

Legality: book 4P-R (Guardian Angel); pack Legal. Essence 1.2, cost 130,000, avail 12/1 mo, SI 4 agree. Book row (read from the page image, printed p.91): Guardian Angel — Essence 1.2, Avail 12/1mo, Street Index 4, Legality 4P-R, Cost (pack-equivalent) 130000.

### gear/cyberware.md#232

Guide: | Optical Memory Chip (Cyberlimb) | Cyberlimb Mods | 100 | 0 | Legal | Always | 750¥ | SR3 p.296 |  |

> "Optical Memory Chip 12 Always 1 3-Y" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.296

Code: `packs-src/sr3e-sr3-cyberware/optical-memory-chip-cyberlimb.sr3e-cyberware-0773.json:10`, `packs-src/sr3e-sr3-cyberware/optical-memory-chip-cyberlimb.sr3e-cyberware-0773.json:11`, `packs-src/sr3e-sr3-cyberware/optical-memory-chip-cyberlimb.sr3e-cyberware-0773.json:12`, `packs-src/sr3e-sr3-cyberware/optical-memory-chip-cyberlimb.sr3e-cyberware-0773.json:13`, `packs-src/sr3e-sr3-cyberware/optical-memory-chip-cyberlimb.sr3e-cyberware-0773.json:14`

Cost: book Optical Memory Chip is Mp x .5 (50 at the pack's rating 100); pack 750. Avail Always, SI 1, Legal agree. Book row read from the page image (printed p.296); the pack's Essence 0, Cost 750, Avail Always, Street Index 1, Legality Legal were compared to it.

### gear/cyberware.md#270

Guide: | Range Finder | Bodyware |  | 0.1 | 5P-N | 8/48 hours | 2,000¥ | M&M p.32 |  |

> "Range Finder .1 Standard Processor .2" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.154

Code: `packs-src/sr3e-mm-cyberware/range-finder.sr3e-cyberware-0228.json:10`, `packs-src/sr3e-mm-cyberware/range-finder.sr3e-cyberware-0228.json:11`, `packs-src/sr3e-mm-cyberware/range-finder.sr3e-cyberware-0228.json:12`, `packs-src/sr3e-mm-cyberware/range-finder.sr3e-cyberware-0228.json:13`, `packs-src/sr3e-mm-cyberware/range-finder.sr3e-cyberware-0228.json:14`

Street Index: book 1.5 (Range Finder, Smartlink Subsystems); pack 1. Essence .1, cost 2,000, avail 8/48 hrs, 5P-N agree. Book row (read from the page image, printed p.154): Range Finder — Essence 0.1, Avail 8/48hrs, Street Index 1.5, Legality 5P-N, Cost (pack-equivalent) 2000.

### gear/cyberware.md#271

Guide: | Range Finder (SmrtLnk) | Bodyware |  | 0.1 | 5P-N | 8/48 hours | 2,000¥ | M&M p.32 |  |

> "Range Finder .1 Standard Processor .2" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.154

Code: `packs-src/sr3e-mm-cyberware/range-finder-smrtlnk.sr3e-cyberware-0240.json:10`, `packs-src/sr3e-mm-cyberware/range-finder-smrtlnk.sr3e-cyberware-0240.json:11`, `packs-src/sr3e-mm-cyberware/range-finder-smrtlnk.sr3e-cyberware-0240.json:12`, `packs-src/sr3e-mm-cyberware/range-finder-smrtlnk.sr3e-cyberware-0240.json:13`, `packs-src/sr3e-mm-cyberware/range-finder-smrtlnk.sr3e-cyberware-0240.json:14`

Street Index: book 1.5 (Range Finder); pack 1. Essence .1, cost 2,000, avail 8/48 hrs, 5P-N agree. Book row (read from the page image, printed p.154): Range Finder — Essence 0.1, Avail 8/48hrs, Street Index 1.5, Legality 5P-N, Cost (pack-equivalent) 2000.

### gear/cyberware.md#282

Guide: | Router | Headware |  | 0.1 | Legal | 0/0 | 1,000¥ | M&M p.22 |  |

> "Router .1 10,000� 12/60 days 4 2P-R" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/router.sr3e-cyberware-0580.json:10`, `packs-src/sr3e-mm-cyberware/router.sr3e-cyberware-0580.json:11`, `packs-src/sr3e-mm-cyberware/router.sr3e-cyberware-0580.json:12`, `packs-src/sr3e-mm-cyberware/router.sr3e-cyberware-0580.json:13`, `packs-src/sr3e-mm-cyberware/router.sr3e-cyberware-0580.json:14`

Availability: book 'Always' (Router); pack '0/0'. Essence .1, cost 1,000, SI 1, Legal agree. Book row (read from the page image, printed p.152): Router — Essence 0.1, Avail Always, Street Index 1, Legality Legal, Cost (pack-equivalent) 1000.

### gear/cyberware.md#283

Guide: | Router Port (Headware) | Headware |  | 0.01 | Legal | 0/0 | 200¥ | M&M p.22 |  |

> "Each Port .1 5,000� 12/60 days 4 6P-R" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/router-port-headware.sr3e-cyberware-0581.json:10`, `packs-src/sr3e-mm-cyberware/router-port-headware.sr3e-cyberware-0581.json:11`, `packs-src/sr3e-mm-cyberware/router-port-headware.sr3e-cyberware-0581.json:12`, `packs-src/sr3e-mm-cyberware/router-port-headware.sr3e-cyberware-0581.json:13`, `packs-src/sr3e-mm-cyberware/router-port-headware.sr3e-cyberware-0581.json:14`

Availability: book 'Always' (Router, Each Port); pack '0/0'. Essence .01, cost 200 (headware), SI 1, Legal agree. Book row (read from the page image, printed p.152): Port — Essence 0.01, Avail Always, Street Index 1, Legality Legal, Cost (pack-equivalent) 200.

### gear/cyberware.md#284

Guide: | Router Port (Non-Headware) | Headware |  | 0.01 | Legal | 0/0 | 500¥ | M&M p.22 |  |

> "Each Port .1 5,000� 12/60 days 4 6P-R" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.152

Code: `packs-src/sr3e-mm-cyberware/router-port-non-headware.sr3e-cyberware-0582.json:10`, `packs-src/sr3e-mm-cyberware/router-port-non-headware.sr3e-cyberware-0582.json:11`, `packs-src/sr3e-mm-cyberware/router-port-non-headware.sr3e-cyberware-0582.json:12`, `packs-src/sr3e-mm-cyberware/router-port-non-headware.sr3e-cyberware-0582.json:13`, `packs-src/sr3e-mm-cyberware/router-port-non-headware.sr3e-cyberware-0582.json:14`

Availability: book 'Always' (Router, Each Port); pack '0/0'. Essence .01, cost 500 (non-headware, 'see text'), SI 1, Legal agree. Book row (read from the page image, printed p.152): Port — Essence 0.01, Avail Always, Street Index 1, Legality Legal, Cost (pack-equivalent) 500.

### gear/cyberware.md#294

Guide: | Skillwires \[1\] MP -&gt; | Bodyware | 1 | 0.2 | Legal | 1/10 days | 0¥ | SR3 p.302 |  |

> "Skillwires 3 5 1.5 5P-Q Vehicle Control Rig" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.302

Code: `packs-src/sr3e-sr3-cyberware/skillwires-1-mp.sr3e-cyberware-0190.json:10`, `packs-src/sr3e-sr3-cyberware/skillwires-1-mp.sr3e-cyberware-0190.json:11`, `packs-src/sr3e-sr3-cyberware/skillwires-1-mp.sr3e-cyberware-0190.json:12`, `packs-src/sr3e-sr3-cyberware/skillwires-1-mp.sr3e-cyberware-0190.json:13`, `packs-src/sr3e-sr3-cyberware/skillwires-1-mp.sr3e-cyberware-0190.json:14`

Placeholder row ('MP ->' heading): Essence .2 and avail 1/10 days agree with the Skillwires row but Cost is 0 where the book's cost is Max Total MP x Max Rating x 500. Book row read from the page image (printed p.302); the pack's Essence 0.2, Cost 0, Avail 1/10 days, Street Index 1, Legality Legal were compared to it.

### gear/cyberware.md#297

Guide: | Skillwires \[2\] MP -&gt; | Bodyware | 2 | 0.4 | Legal | 2/10 days | 0¥ | SR3 p.302 |  |

> "Skillwires 3 5 1.5 5P-Q Vehicle Control Rig" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.302

Code: `packs-src/sr3e-sr3-cyberware/skillwires-2-mp.sr3e-cyberware-0191.json:10`, `packs-src/sr3e-sr3-cyberware/skillwires-2-mp.sr3e-cyberware-0191.json:11`, `packs-src/sr3e-sr3-cyberware/skillwires-2-mp.sr3e-cyberware-0191.json:12`, `packs-src/sr3e-sr3-cyberware/skillwires-2-mp.sr3e-cyberware-0191.json:13`, `packs-src/sr3e-sr3-cyberware/skillwires-2-mp.sr3e-cyberware-0191.json:14`

Placeholder row ('MP ->' heading): Essence .4 and avail 2/10 days agree but Cost is 0 where the book's cost is Max Total MP x Max Rating x 500. Book row read from the page image (printed p.302); the pack's Essence 0.4, Cost 0, Avail 2/10 days, Street Index 1, Legality Legal were compared to it.

### gear/cyberware.md#300

Guide: | Skillwires \[3\] MP -&gt; | Bodyware | 3 | 0.6 | Legal | 3/10 days | 0¥ | SR3 p.302 |  |

> "Skillwires 3 5 1.5 5P-Q Vehicle Control Rig" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.302

Code: `packs-src/sr3e-sr3-cyberware/skillwires-3-mp.sr3e-cyberware-0192.json:10`, `packs-src/sr3e-sr3-cyberware/skillwires-3-mp.sr3e-cyberware-0192.json:11`, `packs-src/sr3e-sr3-cyberware/skillwires-3-mp.sr3e-cyberware-0192.json:12`, `packs-src/sr3e-sr3-cyberware/skillwires-3-mp.sr3e-cyberware-0192.json:13`, `packs-src/sr3e-sr3-cyberware/skillwires-3-mp.sr3e-cyberware-0192.json:14`

Placeholder row ('MP ->' heading): Essence .6 and avail 3/10 days agree but Cost is 0 where the book's cost is Max Total MP x Max Rating x 500. Book row read from the page image (printed p.302); the pack's Essence 0.6, Cost 0, Avail 3/10 days, Street Index 1, Legality Legal were compared to it.

### gear/cyberware.md#303

Guide: | Skillwires \[4\] MP -&gt; | Bodyware | 4 | 0.8 | Legal | 4/10 days | 0¥ | SR3 p.302 |  |

> "Skillwires 3 5 1.5 5P-Q Vehicle Control Rig" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.302

Code: `packs-src/sr3e-sr3-cyberware/skillwires-4-mp.sr3e-cyberware-0193.json:10`, `packs-src/sr3e-sr3-cyberware/skillwires-4-mp.sr3e-cyberware-0193.json:11`, `packs-src/sr3e-sr3-cyberware/skillwires-4-mp.sr3e-cyberware-0193.json:12`, `packs-src/sr3e-sr3-cyberware/skillwires-4-mp.sr3e-cyberware-0193.json:13`, `packs-src/sr3e-sr3-cyberware/skillwires-4-mp.sr3e-cyberware-0193.json:14`

Placeholder row ('MP ->' heading): Essence .8 and avail 4/10 days agree but Cost is 0 where the book's cost is Max Total MP x Max Rating x 500. Book row read from the page image (printed p.302); the pack's Essence 0.8, Cost 0, Avail 4/10 days, Street Index 1, Legality Legal were compared to it.

### gear/cyberware.md#306

Guide: | Skillwires \[5\] MP -&gt; | Bodyware | 5 | 1 | Legal | 5/10 days | 0¥ | SR3 p.302 |  |

> "Skillwires 3 5 1.5 5P-Q Vehicle Control Rig" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.302

Code: `packs-src/sr3e-sr3-cyberware/skillwires-5-mp.sr3e-cyberware-0194.json:10`, `packs-src/sr3e-sr3-cyberware/skillwires-5-mp.sr3e-cyberware-0194.json:11`, `packs-src/sr3e-sr3-cyberware/skillwires-5-mp.sr3e-cyberware-0194.json:12`, `packs-src/sr3e-sr3-cyberware/skillwires-5-mp.sr3e-cyberware-0194.json:13`, `packs-src/sr3e-sr3-cyberware/skillwires-5-mp.sr3e-cyberware-0194.json:14`

Placeholder row ('MP ->' heading): Essence 1 and avail 5/10 days agree but Cost is 0 where the book's cost is Max Total MP x Max Rating x 500. Book row read from the page image (printed p.302); the pack's Essence 1, Cost 0, Avail 5/10 days, Street Index 1, Legality Legal were compared to it.

### gear/cyberware.md#309

Guide: | Skillwires \[6\] MP -&gt; | Bodyware | 6 | 1.2 | Legal | 6/10 days | 0¥ | SR3 p.302 |  |

> "Skillwires 3 5 1.5 5P-Q Vehicle Control Rig" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.302

Code: `packs-src/sr3e-sr3-cyberware/skillwires-6-mp.sr3e-cyberware-0195.json:10`, `packs-src/sr3e-sr3-cyberware/skillwires-6-mp.sr3e-cyberware-0195.json:11`, `packs-src/sr3e-sr3-cyberware/skillwires-6-mp.sr3e-cyberware-0195.json:12`, `packs-src/sr3e-sr3-cyberware/skillwires-6-mp.sr3e-cyberware-0195.json:13`, `packs-src/sr3e-sr3-cyberware/skillwires-6-mp.sr3e-cyberware-0195.json:14`

Placeholder row ('MP ->' heading): Essence 1.2 and avail 6/10 days agree but Cost is 0 where the book's cost is Max Total MP x Max Rating x 500. Book row read from the page image (printed p.302); the pack's Essence 1.2, Cost 0, Avail 6/10 days, Street Index 1, Legality Legal were compared to it.

### gear/cyberware.md#312

Guide: | Skillwires \[7\] MP -&gt; | Bodyware | 7 | 1.4 | Legal | 7/10 days | 0¥ | SR3 p.302 |  |

> "Skillwires 3 5 1.5 5P-Q Vehicle Control Rig" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.302

Code: `packs-src/sr3e-sr3-cyberware/skillwires-7-mp.sr3e-cyberware-0196.json:10`, `packs-src/sr3e-sr3-cyberware/skillwires-7-mp.sr3e-cyberware-0196.json:11`, `packs-src/sr3e-sr3-cyberware/skillwires-7-mp.sr3e-cyberware-0196.json:12`, `packs-src/sr3e-sr3-cyberware/skillwires-7-mp.sr3e-cyberware-0196.json:13`, `packs-src/sr3e-sr3-cyberware/skillwires-7-mp.sr3e-cyberware-0196.json:14`

Placeholder row ('MP ->' heading): Essence 1.4 and avail 7/10 days agree but Cost is 0 where the book's cost is Max Total MP x Max Rating x 500. Book row read from the page image (printed p.302); the pack's Essence 1.4, Cost 0, Avail 7/10 days, Street Index 1, Legality Legal were compared to it.

### gear/cyberware.md#315

Guide: | Skillwires \[8\] MP -&gt; | Bodyware | 8 | 1.6 | Legal | 8/10 days | 0¥ | SR3 p.302 |  |

> "Skillwires 3 5 1.5 5P-Q Vehicle Control Rig" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.302

Code: `packs-src/sr3e-sr3-cyberware/skillwires-8-mp.sr3e-cyberware-0197.json:10`, `packs-src/sr3e-sr3-cyberware/skillwires-8-mp.sr3e-cyberware-0197.json:11`, `packs-src/sr3e-sr3-cyberware/skillwires-8-mp.sr3e-cyberware-0197.json:12`, `packs-src/sr3e-sr3-cyberware/skillwires-8-mp.sr3e-cyberware-0197.json:13`, `packs-src/sr3e-sr3-cyberware/skillwires-8-mp.sr3e-cyberware-0197.json:14`

Placeholder row ('MP ->' heading): Essence 1.6 and avail 8/10 days agree but Cost is 0 where the book's cost is Max Total MP x Max Rating x 500. Book row read from the page image (printed p.302); the pack's Essence 1.6, Cost 0, Avail 8/10 days, Street Index 1, Legality Legal were compared to it.

### gear/cyberware.md#318

Guide: | Skillwires \[9\] MP -&gt; | Bodyware | 9 | 1.8 | Legal | 9/10 days | 0¥ | SR3 p.302 |  |

> "Skillwires 3 5 1.5 5P-Q Vehicle Control Rig" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.302

Code: `packs-src/sr3e-sr3-cyberware/skillwires-9-mp.sr3e-cyberware-0198.json:10`, `packs-src/sr3e-sr3-cyberware/skillwires-9-mp.sr3e-cyberware-0198.json:11`, `packs-src/sr3e-sr3-cyberware/skillwires-9-mp.sr3e-cyberware-0198.json:12`, `packs-src/sr3e-sr3-cyberware/skillwires-9-mp.sr3e-cyberware-0198.json:13`, `packs-src/sr3e-sr3-cyberware/skillwires-9-mp.sr3e-cyberware-0198.json:14`

Placeholder row ('MP ->' heading): Essence 1.8 and avail 9/10 days agree but Cost is 0 where the book's cost is Max Total MP x Max Rating x 500. Book row read from the page image (printed p.302); the pack's Essence 1.8, Cost 0, Avail 9/10 days, Street Index 1, Legality Legal were compared to it.

### gear/cyberware.md#327

Guide: | Smartlink Processor | Bodyware |  | 0.2 | 5P-N | 4/48 hours | 1,000¥ | M&M p.31 |  |

> "Standard Processor .2 Smartlink-2 Proc. .2" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.154

Code: `packs-src/sr3e-mm-cyberware/smartlink-processor.sr3e-cyberware-0232.json:10`, `packs-src/sr3e-mm-cyberware/smartlink-processor.sr3e-cyberware-0232.json:11`, `packs-src/sr3e-mm-cyberware/smartlink-processor.sr3e-cyberware-0232.json:12`, `packs-src/sr3e-mm-cyberware/smartlink-processor.sr3e-cyberware-0232.json:13`, `packs-src/sr3e-mm-cyberware/smartlink-processor.sr3e-cyberware-0232.json:14`

Street Index: book 1.5 (Standard Processor); pack 2 (the Smartlink-2 figure). Essence .2, cost 1,000, avail 4/48 hrs, 5P-N agree. Book row (read from the page image, printed p.154): Standard Processor — Essence 0.2, Avail 4/48hrs, Street Index 1.5, Legality 5P-N, Cost (pack-equivalent) 1000.

### gear/cyberware.md#328

Guide: | Smartlink Processor II | Bodyware |  | 0.2 | 5P-N | 6/48 hours | 2,000¥ | M&M p.31 |  |

> "Smartlink-2 Proc. .2 Spur .1" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.154

Code: `packs-src/sr3e-mm-cyberware/smartlink-processor-ii.sr3e-cyberware-0234.json:10`, `packs-src/sr3e-mm-cyberware/smartlink-processor-ii.sr3e-cyberware-0234.json:11`, `packs-src/sr3e-mm-cyberware/smartlink-processor-ii.sr3e-cyberware-0234.json:12`, `packs-src/sr3e-mm-cyberware/smartlink-processor-ii.sr3e-cyberware-0234.json:13`, `packs-src/sr3e-mm-cyberware/smartlink-processor-ii.sr3e-cyberware-0234.json:14`

Street Index: book 2 (Smartlink-2 Proc.); pack 1.5 (the Standard Processor figure). Essence .2, cost 2,000, avail 6/48 hrs, 5P-N agree. Book row (read from the page image, printed p.154): Smartlink-2 Proc — Essence 0.2, Avail 6/48hrs, Street Index 2, Legality 5P-N, Cost (pack-equivalent) 2000.

### gear/cyberware.md#374

Guide: | Wired Reflexes \[2\](step) | Bodyware | 2 | 3.2 | 4P-Q | 4/8 days | 206,250¥ | SR3 p.302 |  |

> "Stepped Reflex Trigger Modification --" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.154

Code: `packs-src/sr3e-sr3-cyberware/wired-reflexes-2-step.sr3e-cyberware-0250.json:10`, `packs-src/sr3e-sr3-cyberware/wired-reflexes-2-step.sr3e-cyberware-0250.json:11`, `packs-src/sr3e-sr3-cyberware/wired-reflexes-2-step.sr3e-cyberware-0250.json:12`, `packs-src/sr3e-sr3-cyberware/wired-reflexes-2-step.sr3e-cyberware-0250.json:13`, `packs-src/sr3e-sr3-cyberware/wired-reflexes-2-step.sr3e-cyberware-0250.json:14`

Book page: pack cites SR3 p.302, but the figures (Essence 3.2 = 3 + .2, Cost 206,250 = 165,000 x 1.25, avail 4/8 days, 4P-Q) follow M&M printed p.154 'Stepped Reflex Trigger Modification' (+25% cost) on top of Wired Reflexes Level 2; SR3 p.302 gives Level 2 (3, 165,000) and Reflex Trigger (+.2, +13,000) separately. Book row read from the page image (printed p.154); the pack's Essence 3.2, Cost 206250, Avail 4/8 days, Street Index 1, Legality 4P-Q were compared to it.

### gear/cyberware.md#375

Guide: | Wired Reflexes \[3\](step) | Bodyware | 3 | 5.2 | 3-R | 8/14 days | 625,000¥ | SR3 p.302 |  |

> "Stepped Reflex Trigger Modification --" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.154

Code: `packs-src/sr3e-sr3-cyberware/wired-reflexes-3-step.sr3e-cyberware-0253.json:10`, `packs-src/sr3e-sr3-cyberware/wired-reflexes-3-step.sr3e-cyberware-0253.json:11`, `packs-src/sr3e-sr3-cyberware/wired-reflexes-3-step.sr3e-cyberware-0253.json:12`, `packs-src/sr3e-sr3-cyberware/wired-reflexes-3-step.sr3e-cyberware-0253.json:13`, `packs-src/sr3e-sr3-cyberware/wired-reflexes-3-step.sr3e-cyberware-0253.json:14`

Book page: pack cites SR3 p.302, but the figures (Essence 5.2 = 5 + .2, Cost 625,000 = 500,000 x 1.25, avail 8/14 days, 3-R) follow M&M printed p.154 'Stepped Reflex Trigger Modification' (+25% cost) on top of Wired Reflexes Level 3; SR3 p.302 gives the trigger separately (+.2, +13,000). Book row read from the page image (printed p.154); the pack's Essence 5.2, Cost 625000, Avail 8/14 days, Street Index 1, Legality 3-R were compared to it.

### gear/decks-defragged.md#5

Guide: | Allegiance Alpha | 2050s (1e/2e) | 2 | 1 | 1 | 1000 | 4P-S | 4/7 days | 11,200¥ | Matrix Defragged p.35 |  |

> "Allegiance Alpha 2 1 1000 20 0 4/7 days 11,200" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/allegiance-alpha.sr3e-deck-0002.json:12`, `packs-src/sr3e-mdf-cyberdecks/allegiance-alpha.sr3e-deck-0002.json:10`, `packs-src/sr3e-mdf-cyberdecks/allegiance-alpha.sr3e-deck-0002.json:33`, `packs-src/sr3e-mdf-cyberdecks/allegiance-alpha.sr3e-deck-0002.json:39`, `packs-src/sr3e-mdf-cyberdecks/allegiance-alpha.sr3e-deck-0002.json:45`, `packs-src/sr3e-mdf-cyberdecks/allegiance-alpha.sr3e-deck-0002.json:52`, `packs-src/sr3e-mdf-cyberdecks/allegiance-alpha.sr3e-deck-0002.json:61`

Pack differs from the MDF p.35 row — Response: book 0, pack 1. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#6

Guide: | Allegiance Sigma | 2060s (3e) | 3 | 1 | 1 | 1500 | 4P-S | 4/7 days | 46,400¥ | Matrix Defragged p.35 |  |

> "Allegiance Sigma 3 1 1500 30 0 4/7 days 46,400" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/allegiance-sigma.sr3e-deck-0007.json:12`, `packs-src/sr3e-mdf-cyberdecks/allegiance-sigma.sr3e-deck-0007.json:10`, `packs-src/sr3e-mdf-cyberdecks/allegiance-sigma.sr3e-deck-0007.json:33`, `packs-src/sr3e-mdf-cyberdecks/allegiance-sigma.sr3e-deck-0007.json:39`, `packs-src/sr3e-mdf-cyberdecks/allegiance-sigma.sr3e-deck-0007.json:45`, `packs-src/sr3e-mdf-cyberdecks/allegiance-sigma.sr3e-deck-0007.json:52`, `packs-src/sr3e-mdf-cyberdecks/allegiance-sigma.sr3e-deck-0007.json:61`

Pack differs from the MDF p.35 row — Response: book 0, pack 1. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#7

Guide: | CMT Avatar | 2060s (3e) | 7 | 3 | 3 | 3500 | 4P-S | 16/7 days | 144,000¥ | Matrix Defragged p.35 |  |

> "CMT Avatar 7 3 3500 70 1 6/7 days 144,000" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/cmt-avatar.sr3e-deck-0010.json:12`, `packs-src/sr3e-mdf-cyberdecks/cmt-avatar.sr3e-deck-0010.json:10`, `packs-src/sr3e-mdf-cyberdecks/cmt-avatar.sr3e-deck-0010.json:33`, `packs-src/sr3e-mdf-cyberdecks/cmt-avatar.sr3e-deck-0010.json:39`, `packs-src/sr3e-mdf-cyberdecks/cmt-avatar.sr3e-deck-0010.json:45`, `packs-src/sr3e-mdf-cyberdecks/cmt-avatar.sr3e-deck-0010.json:52`, `packs-src/sr3e-mdf-cyberdecks/cmt-avatar.sr3e-deck-0010.json:61`

Pack differs from the MDF p.35 row — Response: book 1, pack 3; Availability: book 6/7 days, pack 16/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#9

Guide: | Erika Elite | 2070s Commlinks (4e) | 8 | 2 | 4 | 4000 | 4P-S | 10/7 days | 172,000¥ | Matrix Defragged p.35 |  |

> "Erika Elite 8 2 4000 80 1 10/7 days 172,000" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/erika-elite.sr3e-deck-0026.json:12`, `packs-src/sr3e-mdf-cyberdecks/erika-elite.sr3e-deck-0026.json:10`, `packs-src/sr3e-mdf-cyberdecks/erika-elite.sr3e-deck-0026.json:33`, `packs-src/sr3e-mdf-cyberdecks/erika-elite.sr3e-deck-0026.json:39`, `packs-src/sr3e-mdf-cyberdecks/erika-elite.sr3e-deck-0026.json:45`, `packs-src/sr3e-mdf-cyberdecks/erika-elite.sr3e-deck-0026.json:52`, `packs-src/sr3e-mdf-cyberdecks/erika-elite.sr3e-deck-0026.json:61`

Pack differs from the MDF p.35 row — Response: book 1, pack 4. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#12

Guide: | Fairlight Caliban | 2070s Commlinks (4e) | 11 | 3 | 5 | 5500 | 4P-S | 20/7 days | 604,800¥ | Matrix Defragged p.35 |  |

> "Fairlight Caliban 11 3 5500 110 3 20/7 days 604,800" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/fairlight-caliban.sr3e-deck-0029.json:12`, `packs-src/sr3e-mdf-cyberdecks/fairlight-caliban.sr3e-deck-0029.json:10`, `packs-src/sr3e-mdf-cyberdecks/fairlight-caliban.sr3e-deck-0029.json:33`, `packs-src/sr3e-mdf-cyberdecks/fairlight-caliban.sr3e-deck-0029.json:39`, `packs-src/sr3e-mdf-cyberdecks/fairlight-caliban.sr3e-deck-0029.json:45`, `packs-src/sr3e-mdf-cyberdecks/fairlight-caliban.sr3e-deck-0029.json:52`, `packs-src/sr3e-mdf-cyberdecks/fairlight-caliban.sr3e-deck-0029.json:61`

Pack differs from the MDF p.35 row — Response: book 3, pack 5. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#13

Guide: | Fairlight Excalibur | 2060s (3e) | 11 | 5 | 5 | 5500 | 4P-S | 22/7 days | 390,400¥ | Matrix Defragged p.35 |  |

> "Fairlight Excalibur 11 5 5500 110 2 22/7 days 390,400" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur.sr3e-deck-0014.json:12`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur.sr3e-deck-0014.json:10`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur.sr3e-deck-0014.json:33`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur.sr3e-deck-0014.json:39`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur.sr3e-deck-0014.json:45`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur.sr3e-deck-0014.json:52`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur.sr3e-deck-0014.json:61`

Pack differs from the MDF p.35 row — Response: book 2, pack 5. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#14

Guide: | Fairlight Excalibur II | 2070s Cyberdecks (5e) | 11 | 5 | 5 | 5500 | 4P-S | 18/7 days | 630,400¥ | Matrix Defragged p.35 |  |

> "Fairlight Excalibur II 11 5 6000 110 3 18/7 days 630,400" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-ii.sr3e-deck-0038.json:12`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-ii.sr3e-deck-0038.json:10`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-ii.sr3e-deck-0038.json:33`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-ii.sr3e-deck-0038.json:39`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-ii.sr3e-deck-0038.json:45`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-ii.sr3e-deck-0038.json:52`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-ii.sr3e-deck-0038.json:61`

Pack differs from the MDF p.35 row — Memory: book 6000, pack 5500; Response: book 3, pack 5. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#15

Guide: | Fairlight Excalibur III | 2080s (6e) | 12 | 6 | 6 | 6000 | 4P-S | 34/7 days | 703,200¥ | Matrix Defragged p.35 |  |

> "Fairlight Excalibur III 12 6 6000 120 3 4/7 days 703,200" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-iii.sr3e-deck-0020.json:12`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-iii.sr3e-deck-0020.json:10`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-iii.sr3e-deck-0020.json:33`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-iii.sr3e-deck-0020.json:39`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-iii.sr3e-deck-0020.json:45`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-iii.sr3e-deck-0020.json:52`, `packs-src/sr3e-mdf-cyberdecks/fairlight-excalibur-iii.sr3e-deck-0020.json:61`

Pack differs from the MDF p.35 row — Response: book 3, pack 6; Availability: book 4/7 days, pack 34/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#16

Guide: | Fuchi CDT-1000 | 2016 (Gen-III Debut Terminal) | 3 | 1 | 1 | 500 | 4P-S | 20/7 days | 35,200¥ | Matrix Defragged p.35 |  |

> "Fuchi CDT-1000 3 1 1500 30 1 20/7 days 35,200" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/fuchi-cdt-1000.sr3e-deck-0000.json:12`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cdt-1000.sr3e-deck-0000.json:10`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cdt-1000.sr3e-deck-0000.json:33`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cdt-1000.sr3e-deck-0000.json:39`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cdt-1000.sr3e-deck-0000.json:45`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cdt-1000.sr3e-deck-0000.json:52`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cdt-1000.sr3e-deck-0000.json:61`

Pack differs from the MDF p.35 row — Memory: book 1500, pack 500. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#17

Guide: | Fuchi Cyber-4 | 2050s (1e/2e) | 4 | 2 | 2 | 2000 | 4P-S | 24/7 days | 104,800¥ | Matrix Defragged p.35 |  |

> "Fuchi Cyber-4 4 2 2000 40 2 4/7 days 104,800" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-4.sr3e-deck-0004.json:12`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-4.sr3e-deck-0004.json:10`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-4.sr3e-deck-0004.json:33`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-4.sr3e-deck-0004.json:39`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-4.sr3e-deck-0004.json:45`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-4.sr3e-deck-0004.json:52`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-4.sr3e-deck-0004.json:61`

Pack differs from the MDF p.35 row — Availability: book 4/7 days, pack 24/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#18

Guide: | Fuchi Cyber-6 | 2050s (1e/2e) | 6 | 3 | 3 | 3000 | 4P-S | 24/7 days | 160,800¥ | Matrix Defragged p.35 |  |

> "Fuchi Cyber-6 6 3 3000 60 2 4/7 days 160,800" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-6.sr3e-deck-0005.json:12`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-6.sr3e-deck-0005.json:10`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-6.sr3e-deck-0005.json:33`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-6.sr3e-deck-0005.json:39`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-6.sr3e-deck-0005.json:45`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-6.sr3e-deck-0005.json:52`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-6.sr3e-deck-0005.json:61`

Pack differs from the MDF p.35 row — Response: book 2, pack 3; Availability: book 4/7 days, pack 24/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#19

Guide: | Fuchi Cyber-7 | 2050s (1e/2e) | 7 | 3 | 2 | 3500 | 4P-S | 26/7 days | 192,000¥ | Matrix Defragged p.35 |  |

> "Fuchi Cyber-7 7 3 3500 70 2 6/7 days 192,000" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-7.sr3e-deck-0006.json:12`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-7.sr3e-deck-0006.json:10`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-7.sr3e-deck-0006.json:33`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-7.sr3e-deck-0006.json:39`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-7.sr3e-deck-0006.json:45`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-7.sr3e-deck-0006.json:52`, `packs-src/sr3e-mdf-cyberdecks/fuchi-cyber-7.sr3e-deck-0006.json:61`

Pack differs from the MDF p.35 row — Availability: book 6/7 days, pack 26/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#20

Guide: | Hermes Chariot | 2070s Cyberdecks (5e) | 3 | 1 | 1 | 1500 | 4P-S | 14/7 days | 35,200¥ | Matrix Defragged p.35 |  |

> "Hermes Chariot 3 1 1500 30 1 4/7 days 35,200" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/hermes-chariot.sr3e-deck-0033.json:12`, `packs-src/sr3e-mdf-cyberdecks/hermes-chariot.sr3e-deck-0033.json:10`, `packs-src/sr3e-mdf-cyberdecks/hermes-chariot.sr3e-deck-0033.json:33`, `packs-src/sr3e-mdf-cyberdecks/hermes-chariot.sr3e-deck-0033.json:39`, `packs-src/sr3e-mdf-cyberdecks/hermes-chariot.sr3e-deck-0033.json:45`, `packs-src/sr3e-mdf-cyberdecks/hermes-chariot.sr3e-deck-0033.json:52`, `packs-src/sr3e-mdf-cyberdecks/hermes-chariot.sr3e-deck-0033.json:61`

Pack differs from the MDF p.35 row — Availability: book 4/7 days, pack 14/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#21

Guide: | Hermes Ikon | 2070s Commlinks (4e) | 9 | 3 | 4 | 4500 | 4P-S | 14/7 days | 268,800¥ |  |  |

> "Hermies Ikon 9 3 4500 90 2 14/7 days 268,800" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/hermes-ikon.sr3e-deck-0027.json:12`, `packs-src/sr3e-mdf-cyberdecks/hermes-ikon.sr3e-deck-0027.json:10`, `packs-src/sr3e-mdf-cyberdecks/hermes-ikon.sr3e-deck-0027.json:33`, `packs-src/sr3e-mdf-cyberdecks/hermes-ikon.sr3e-deck-0027.json:39`, `packs-src/sr3e-mdf-cyberdecks/hermes-ikon.sr3e-deck-0027.json:45`, `packs-src/sr3e-mdf-cyberdecks/hermes-ikon.sr3e-deck-0027.json:52`, `packs-src/sr3e-mdf-cyberdecks/hermes-ikon.sr3e-deck-0027.json:61`

Pack differs from the MDF p.35 row — Response: book 2, pack 4. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree. The book spells the name "Hermies Ikon"; the pack entry has no bookPage so the guide Book column is blank.

### gear/decks-defragged.md#22

Guide: | MCT-360 | 2080s (6e) | 4 | 2 | 2 | 2000 | 4P-S | 4/7 days | 56,800¥ | Matrix Defragged p.35 |  |

> "MCT-360 4 2 2000 40 1 4/7 days 56,800" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/mct-360.sr3e-deck-0017.json:12`, `packs-src/sr3e-mdf-cyberdecks/mct-360.sr3e-deck-0017.json:10`, `packs-src/sr3e-mdf-cyberdecks/mct-360.sr3e-deck-0017.json:33`, `packs-src/sr3e-mdf-cyberdecks/mct-360.sr3e-deck-0017.json:39`, `packs-src/sr3e-mdf-cyberdecks/mct-360.sr3e-deck-0017.json:45`, `packs-src/sr3e-mdf-cyberdecks/mct-360.sr3e-deck-0017.json:52`, `packs-src/sr3e-mdf-cyberdecks/mct-360.sr3e-deck-0017.json:61`

Pack differs from the MDF p.35 row — Response: book 1, pack 2. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#26

Guide: | Novatech Airware | 2070s Commlinks (4e) | 6 | 2 | 3 | 3000 | 4P-S | 14/7 days | 104,800¥ | Matrix Defragged p.35 |  |

> "Novatech Airware 6 2 3000 60 1 4/7 days 104,800" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/novatech-airware.sr3e-deck-0025.json:12`, `packs-src/sr3e-mdf-cyberdecks/novatech-airware.sr3e-deck-0025.json:10`, `packs-src/sr3e-mdf-cyberdecks/novatech-airware.sr3e-deck-0025.json:33`, `packs-src/sr3e-mdf-cyberdecks/novatech-airware.sr3e-deck-0025.json:39`, `packs-src/sr3e-mdf-cyberdecks/novatech-airware.sr3e-deck-0025.json:45`, `packs-src/sr3e-mdf-cyberdecks/novatech-airware.sr3e-deck-0025.json:52`, `packs-src/sr3e-mdf-cyberdecks/novatech-airware.sr3e-deck-0025.json:61`

Pack differs from the MDF p.35 row — Response: book 1, pack 3; Availability: book 4/7 days, pack 14/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#27

Guide: | Novatech Hyperdeck-6 | 2060s (3e) | 6 | 1 | 3 | 3000 | 4P-S | 14/7 days | 100,000¥ | Matrix Defragged p.35 |  |

> "Novatech Hyperdeck-6 6 1 3000 60 1 4/7 days 100,000" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/novatech-hyperdeck-6.sr3e-deck-0009.json:12`, `packs-src/sr3e-mdf-cyberdecks/novatech-hyperdeck-6.sr3e-deck-0009.json:10`, `packs-src/sr3e-mdf-cyberdecks/novatech-hyperdeck-6.sr3e-deck-0009.json:33`, `packs-src/sr3e-mdf-cyberdecks/novatech-hyperdeck-6.sr3e-deck-0009.json:39`, `packs-src/sr3e-mdf-cyberdecks/novatech-hyperdeck-6.sr3e-deck-0009.json:45`, `packs-src/sr3e-mdf-cyberdecks/novatech-hyperdeck-6.sr3e-deck-0009.json:52`, `packs-src/sr3e-mdf-cyberdecks/novatech-hyperdeck-6.sr3e-deck-0009.json:61`

Pack differs from the MDF p.35 row — Response: book 1, pack 3; Availability: book 4/7 days, pack 14/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#28

Guide: | Novatech Navigator | 2070s Cyberdecks (5e) | 5 | 2 | 2 | 2500 | 4P-S | 24/7 days | 126,400¥ | Matrix Defragged p.35 |  |

> "Novatech Navigator 5 2 2500 50 2 4/7 days 126,400" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/novatech-navigator.sr3e-deck-0034.json:12`, `packs-src/sr3e-mdf-cyberdecks/novatech-navigator.sr3e-deck-0034.json:10`, `packs-src/sr3e-mdf-cyberdecks/novatech-navigator.sr3e-deck-0034.json:33`, `packs-src/sr3e-mdf-cyberdecks/novatech-navigator.sr3e-deck-0034.json:39`, `packs-src/sr3e-mdf-cyberdecks/novatech-navigator.sr3e-deck-0034.json:45`, `packs-src/sr3e-mdf-cyberdecks/novatech-navigator.sr3e-deck-0034.json:52`, `packs-src/sr3e-mdf-cyberdecks/novatech-navigator.sr3e-deck-0034.json:61`

Pack differs from the MDF p.35 row — Availability: book 4/7 days, pack 24/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#29

Guide: | Novatech Slimcase-10 | 2060s (3e) | 10 | 5 | 5 | 5000 | 4P-S | 18/7 days | 340,000¥ | Matrix Defragged p.35 |  |

> "Novatech Slimcase-10 10 5 5000 100 2 18/7 days 340,000" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/novatech-slimcase-10.sr3e-deck-0013.json:12`, `packs-src/sr3e-mdf-cyberdecks/novatech-slimcase-10.sr3e-deck-0013.json:10`, `packs-src/sr3e-mdf-cyberdecks/novatech-slimcase-10.sr3e-deck-0013.json:33`, `packs-src/sr3e-mdf-cyberdecks/novatech-slimcase-10.sr3e-deck-0013.json:39`, `packs-src/sr3e-mdf-cyberdecks/novatech-slimcase-10.sr3e-deck-0013.json:45`, `packs-src/sr3e-mdf-cyberdecks/novatech-slimcase-10.sr3e-deck-0013.json:52`, `packs-src/sr3e-mdf-cyberdecks/novatech-slimcase-10.sr3e-deck-0013.json:61`

Pack differs from the MDF p.35 row — Response: book 2, pack 5. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#31

Guide: | Renraku Kitsune | 2080s (6e) | 5 | 2 | 2 | 2500 | 4P-S | 14/7 days | 78,400¥ | Matrix Defragged p.35 |  |

> "Renraku Kitsune 5 2 2500 50 1 4/7 days 78,400" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/renraku-kitsune.sr3e-deck-0018.json:12`, `packs-src/sr3e-mdf-cyberdecks/renraku-kitsune.sr3e-deck-0018.json:10`, `packs-src/sr3e-mdf-cyberdecks/renraku-kitsune.sr3e-deck-0018.json:33`, `packs-src/sr3e-mdf-cyberdecks/renraku-kitsune.sr3e-deck-0018.json:39`, `packs-src/sr3e-mdf-cyberdecks/renraku-kitsune.sr3e-deck-0018.json:45`, `packs-src/sr3e-mdf-cyberdecks/renraku-kitsune.sr3e-deck-0018.json:52`, `packs-src/sr3e-mdf-cyberdecks/renraku-kitsune.sr3e-deck-0018.json:61`

Pack differs from the MDF p.35 row — Response: book 1, pack 2; Availability: book 4/7 days, pack 14/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#32

Guide: | Renraku Kraftwerk-8 | 2060s (3e) | 8 | 4 | 4 | 4000 | 4P-S | 10/7 days | 239,200¥ | Matrix Defragged p.35 |  |

> "Renraku Kraftwerk-8 8 4 4000 80 2 10/7 days 239,200" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/renraku-kraftwerk-8.sr3e-deck-0011.json:12`, `packs-src/sr3e-mdf-cyberdecks/renraku-kraftwerk-8.sr3e-deck-0011.json:10`, `packs-src/sr3e-mdf-cyberdecks/renraku-kraftwerk-8.sr3e-deck-0011.json:33`, `packs-src/sr3e-mdf-cyberdecks/renraku-kraftwerk-8.sr3e-deck-0011.json:39`, `packs-src/sr3e-mdf-cyberdecks/renraku-kraftwerk-8.sr3e-deck-0011.json:45`, `packs-src/sr3e-mdf-cyberdecks/renraku-kraftwerk-8.sr3e-deck-0011.json:52`, `packs-src/sr3e-mdf-cyberdecks/renraku-kraftwerk-8.sr3e-deck-0011.json:61`

Pack differs from the MDF p.35 row — Response: book 2, pack 4. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#33

Guide: | Renraku Sensei | 2070s Commlinks (4e) | 4 | 3 | 2 | 2000 | 4P-S | 4/7 days | 64,800¥ | Matrix Defragged p.35 |  |

> "Renraku Sensei 4 3 2000 40 1 4/7 days 64,800" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/renraku-sensei.sr3e-deck-0024.json:12`, `packs-src/sr3e-mdf-cyberdecks/renraku-sensei.sr3e-deck-0024.json:10`, `packs-src/sr3e-mdf-cyberdecks/renraku-sensei.sr3e-deck-0024.json:33`, `packs-src/sr3e-mdf-cyberdecks/renraku-sensei.sr3e-deck-0024.json:39`, `packs-src/sr3e-mdf-cyberdecks/renraku-sensei.sr3e-deck-0024.json:45`, `packs-src/sr3e-mdf-cyberdecks/renraku-sensei.sr3e-deck-0024.json:52`, `packs-src/sr3e-mdf-cyberdecks/renraku-sensei.sr3e-deck-0024.json:61`

Pack differs from the MDF p.35 row — Response: book 1, pack 2. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#34

Guide: | Renraku Tsurugi | 2070s Cyberdecks (5e) | 6 | 3 | 3 | 3000 | 4P-S | 24/7 days | 160,800¥ | Matrix Defragged p.35 |  |

> "Renraku Tsurugi 6 3 3000 60 2 4/7 days 160,800" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/renraku-tsurugi.sr3e-deck-0035.json:12`, `packs-src/sr3e-mdf-cyberdecks/renraku-tsurugi.sr3e-deck-0035.json:10`, `packs-src/sr3e-mdf-cyberdecks/renraku-tsurugi.sr3e-deck-0035.json:33`, `packs-src/sr3e-mdf-cyberdecks/renraku-tsurugi.sr3e-deck-0035.json:39`, `packs-src/sr3e-mdf-cyberdecks/renraku-tsurugi.sr3e-deck-0035.json:45`, `packs-src/sr3e-mdf-cyberdecks/renraku-tsurugi.sr3e-deck-0035.json:52`, `packs-src/sr3e-mdf-cyberdecks/renraku-tsurugi.sr3e-deck-0035.json:61`

Pack differs from the MDF p.35 row — Response: book 2, pack 3; Availability: book 4/7 days, pack 24/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#35

Guide: | Shiawase Cyber-6 | 2080s (6e) | 6 | 3 | 1 | 3000 | 4P-S | 24/7 days | 160,800¥ | Matrix Defragged p.35 |  |

> "Shiawase Cyber-6 6 3 1500 60 2 4/7 days 160,800" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-6.sr3e-deck-0019.json:12`, `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-6.sr3e-deck-0019.json:10`, `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-6.sr3e-deck-0019.json:33`, `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-6.sr3e-deck-0019.json:39`, `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-6.sr3e-deck-0019.json:45`, `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-6.sr3e-deck-0019.json:52`, `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-6.sr3e-deck-0019.json:61`

Pack differs from the MDF p.35 row — Memory: book 1500, pack 3000; Response: book 2, pack 1; Availability: book 4/7 days, pack 24/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#36

Guide: | Shiawase Cyber-X | 2070s Cyberdecks (5e) | 10 | 4 | 5 | 5000 | 4P-S | 18/7 days | 338,400¥ | Matrix Defragged p.35 |  |

> "Shiawase Cyber-X 10 4 5000 100 2 18/7 days 338,400" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-x.sr3e-deck-0037.json:12`, `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-x.sr3e-deck-0037.json:10`, `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-x.sr3e-deck-0037.json:33`, `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-x.sr3e-deck-0037.json:39`, `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-x.sr3e-deck-0037.json:45`, `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-x.sr3e-deck-0037.json:52`, `packs-src/sr3e-mdf-cyberdecks/shiawase-cyber-x.sr3e-deck-0037.json:61`

Pack differs from the MDF p.35 row — Response: book 2, pack 5. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#37

Guide: | Sony CTY-360 | 2050s (1e/2e) | 3 | 1 | 0 | 1500 | 4P-S | 14/7 days | 33,600¥ | Matrix Defragged p.35 |  |

> "Sony CTY-360 3 0 1500 30 1 4/7 days 33,600" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/sony-cty-360.sr3e-deck-0003.json:12`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360.sr3e-deck-0003.json:10`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360.sr3e-deck-0003.json:33`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360.sr3e-deck-0003.json:39`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360.sr3e-deck-0003.json:45`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360.sr3e-deck-0003.json:52`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360.sr3e-deck-0003.json:61`

Pack differs from the MDF p.35 row — Firewall: book 0, pack 1; Response: book 1, pack 0; Availability: book 4/7 days, pack 14/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#38

Guide: | Sony CTY-360-D | 2060s (3e) | 5 | 2 | 2 | 2500 | 4P-S | 14/7 days | 78,400¥ | Matrix Defragged p.35 |  |

> "Sony CTY-360-D 5 2 2500 50 1 4/7 days 78,400" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/sony-cty-360-d.sr3e-deck-0008.json:12`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360-d.sr3e-deck-0008.json:10`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360-d.sr3e-deck-0008.json:33`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360-d.sr3e-deck-0008.json:39`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360-d.sr3e-deck-0008.json:45`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360-d.sr3e-deck-0008.json:52`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360-d.sr3e-deck-0008.json:61`

Pack differs from the MDF p.35 row — Response: book 1, pack 2; Availability: book 4/7 days, pack 14/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#39

Guide: | Sony CTY-720 | 2070s Cyberdecks (5e) | 7 | 3 | 3 | 3500 | 4P-S | 26/7 days | 192,000¥ | Matrix Defragged p.35 |  |

> "Sony CTY-720 7 3 3500 70 2 6/7 days 192,00" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/sony-cty-720.sr3e-deck-0036.json:12`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-720.sr3e-deck-0036.json:10`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-720.sr3e-deck-0036.json:33`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-720.sr3e-deck-0036.json:39`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-720.sr3e-deck-0036.json:45`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-720.sr3e-deck-0036.json:52`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-720.sr3e-deck-0036.json:61`

Pack differs from the MDF p.35 row — Response: book 2, pack 3; Availability: book 6/7 days, pack 26/7 days. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree. The book prints the cost as "192,00" (a typo, 192,000 by the series); the pack has 192,000.

### gear/decks-defragged.md#40

Guide: | Sony Emperor | 2070s Commlinks (4e) | 4 | 2 | 2 | 2000 | 4P-S | 4/7 days | 56,800¥ | Matrix Defragged p.35 |  |

> "Sony Emperor 4 2 2000 40 1 4/7 days 56,800" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/sony-emperor.sr3e-deck-0023.json:12`, `packs-src/sr3e-mdf-cyberdecks/sony-emperor.sr3e-deck-0023.json:10`, `packs-src/sr3e-mdf-cyberdecks/sony-emperor.sr3e-deck-0023.json:33`, `packs-src/sr3e-mdf-cyberdecks/sony-emperor.sr3e-deck-0023.json:39`, `packs-src/sr3e-mdf-cyberdecks/sony-emperor.sr3e-deck-0023.json:45`, `packs-src/sr3e-mdf-cyberdecks/sony-emperor.sr3e-deck-0023.json:52`, `packs-src/sr3e-mdf-cyberdecks/sony-emperor.sr3e-deck-0023.json:61`

Pack differs from the MDF p.35 row — Response: book 1, pack 2. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#41

Guide: | Spinrad Falcon | 2080s (6e) | 3 | 1 | 1 | 1500 | 4P-S | 4/7 days | 23,200¥ | Matrix Defragged p.35 |  |

> "Spinrad Falcon 3 1 1500 30 0 4/7 days 23,200" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/spinrad-falcon.sr3e-deck-0015.json:12`, `packs-src/sr3e-mdf-cyberdecks/spinrad-falcon.sr3e-deck-0015.json:10`, `packs-src/sr3e-mdf-cyberdecks/spinrad-falcon.sr3e-deck-0015.json:33`, `packs-src/sr3e-mdf-cyberdecks/spinrad-falcon.sr3e-deck-0015.json:39`, `packs-src/sr3e-mdf-cyberdecks/spinrad-falcon.sr3e-deck-0015.json:45`, `packs-src/sr3e-mdf-cyberdecks/spinrad-falcon.sr3e-deck-0015.json:52`, `packs-src/sr3e-mdf-cyberdecks/spinrad-falcon.sr3e-deck-0015.json:61`

Pack differs from the MDF p.35 row — Response: book 0, pack 1. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#42

Guide: | Transys Avalon | 2070s Commlinks (4e) | 10 | 4 | 5 | 5000 | 4P-S | 18/7 days | 325,600¥ | Matrix Defragged p.35 |  |

> "Transys Avalon 10 4 5000 100 2 18/7 days 325,600" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/transys-avalon.sr3e-deck-0028.json:12`, `packs-src/sr3e-mdf-cyberdecks/transys-avalon.sr3e-deck-0028.json:10`, `packs-src/sr3e-mdf-cyberdecks/transys-avalon.sr3e-deck-0028.json:33`, `packs-src/sr3e-mdf-cyberdecks/transys-avalon.sr3e-deck-0028.json:39`, `packs-src/sr3e-mdf-cyberdecks/transys-avalon.sr3e-deck-0028.json:45`, `packs-src/sr3e-mdf-cyberdecks/transys-avalon.sr3e-deck-0028.json:52`, `packs-src/sr3e-mdf-cyberdecks/transys-avalon.sr3e-deck-0028.json:61`

Pack differs from the MDF p.35 row — Response: book 2, pack 5. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/decks-defragged.md#43

Guide: | Transys Highlander | 2060s (3e) | 9 | 4 | 4 | 4500 | 4P-S | 14/7 days | 280,000¥ | Matrix Defragged p.35 |  |

> "Transys Highlander 9 4 4500 90 2 14/7 days 280,000" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.35

Code: `packs-src/sr3e-mdf-cyberdecks/transys-highlander.sr3e-deck-0012.json:12`, `packs-src/sr3e-mdf-cyberdecks/transys-highlander.sr3e-deck-0012.json:10`, `packs-src/sr3e-mdf-cyberdecks/transys-highlander.sr3e-deck-0012.json:33`, `packs-src/sr3e-mdf-cyberdecks/transys-highlander.sr3e-deck-0012.json:39`, `packs-src/sr3e-mdf-cyberdecks/transys-highlander.sr3e-deck-0012.json:45`, `packs-src/sr3e-mdf-cyberdecks/transys-highlander.sr3e-deck-0012.json:52`, `packs-src/sr3e-mdf-cyberdecks/transys-highlander.sr3e-deck-0012.json:61`

Pack differs from the MDF p.35 row — Response: book 2, pack 4. MDF p.35 table read from the page image (the OCR text splits the names and the stat columns into separate streams, so the quote is the row transcribed from the image and passes word-by-word). Era heading and the 4P-S legality note agree.

### gear/drones.md#5

Guide: | A.S. Condor LDSD-23 | drone | 4 | 60 | 3 | 2 | 0 | 10 | 0 | 1 | 1 | 0 | 2/24hrs | 9,000¥ | R3 p.174 |  |

> "A. S. LDSD-23 4 60 3 2 0 10 0 1 50" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.175
> "S-L Combat Drone E (75 I'fJ 2.25 km/ Pf 5 min. Med. Crawler (W) 2 2/ 24 hrs 14.5OO� 2/48 hrs 9.000�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.175

Code: `packs-src/sr3e-r3-drones/a-s-condor-ldsd-23.sr3e-drone-0024.json:5`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-23.sr3e-drone-0024.json:20`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-23.sr3e-drone-0024.json:28`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-23.sr3e-drone-0024.json:32`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-23.sr3e-drone-0024.json:36`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-23.sr3e-drone-0024.json:40`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-23.sr3e-drone-0024.json:44`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-23.sr3e-drone-0024.json:52`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-23.sr3e-drone-0024.json:56`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-23.sr3e-drone-0024.json:12`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-23.sr3e-drone-0024.json:10`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-23.sr3e-drone-0024.json:14`

Figures agree. Pack bookPage says R3 p.174; the row is on printed p.175. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#6

Guide: | A.S. Condor LDSD-41 | drone | 4 | 75 | 5 | 2 | 3 | 10 | 0 | 3 | 1 | 0 | 2/48hrs | 33,650¥ | R3 p.174 |  |

> "A . S. LDSD-41 4 75 5 2 3 10 0 3 4 28" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.175

Code: `packs-src/sr3e-r3-drones/a-s-condor-ldsd-41.sr3e-drone-0025.json:5`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-41.sr3e-drone-0025.json:20`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-41.sr3e-drone-0025.json:28`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-41.sr3e-drone-0025.json:32`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-41.sr3e-drone-0025.json:36`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-41.sr3e-drone-0025.json:40`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-41.sr3e-drone-0025.json:44`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-41.sr3e-drone-0025.json:52`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-41.sr3e-drone-0025.json:56`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-41.sr3e-drone-0025.json:12`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-41.sr3e-drone-0025.json:10`, `packs-src/sr3e-r3-drones/a-s-condor-ldsd-41.sr3e-drone-0025.json:14`

Figures agree. Pack bookPage says R3 p.174; the row is on printed p.175. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#10

Guide: | Ares Guardian Drone | drone | 4 | 60 | 6 | 2 | 12 | 7 | 0 | 3 | 4 | 0 | 11/11days | 99,000¥ | R3 p.177 |  |

> "Ares Guardian 4 60 6 2 12 7 o 3 4 I 25" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.178

Code: `packs-src/sr3e-r3-drones/ares-guardian-drone.sr3e-drone-0042.json:5`, `packs-src/sr3e-r3-drones/ares-guardian-drone.sr3e-drone-0042.json:20`, `packs-src/sr3e-r3-drones/ares-guardian-drone.sr3e-drone-0042.json:28`, `packs-src/sr3e-r3-drones/ares-guardian-drone.sr3e-drone-0042.json:32`, `packs-src/sr3e-r3-drones/ares-guardian-drone.sr3e-drone-0042.json:36`, `packs-src/sr3e-r3-drones/ares-guardian-drone.sr3e-drone-0042.json:40`, `packs-src/sr3e-r3-drones/ares-guardian-drone.sr3e-drone-0042.json:44`, `packs-src/sr3e-r3-drones/ares-guardian-drone.sr3e-drone-0042.json:52`, `packs-src/sr3e-r3-drones/ares-guardian-drone.sr3e-drone-0042.json:56`, `packs-src/sr3e-r3-drones/ares-guardian-drone.sr3e-drone-0042.json:12`, `packs-src/sr3e-r3-drones/ares-guardian-drone.sr3e-drone-0042.json:10`, `packs-src/sr3e-r3-drones/ares-guardian-drone.sr3e-drone-0042.json:14`

Figures agree. Pack bookPage says R3 p.177; the row is on printed p.178. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#12

Guide: | Aztech GCR-23C Crawler | drone | 4 | 15 | 3 | 1 | 0 | 8 | 0 | 1 | 1 | 0 | 2/24hrs | 3,750¥ | R3 p.172 |  |

> "Aztech GCR-Z3C 4/ 4 15 3 I 0 8 0 I I" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.173

Code: `packs-src/sr3e-r3-drones/aztech-gcr-23c-crawler.sr3e-drone-0013.json:5`, `packs-src/sr3e-r3-drones/aztech-gcr-23c-crawler.sr3e-drone-0013.json:20`, `packs-src/sr3e-r3-drones/aztech-gcr-23c-crawler.sr3e-drone-0013.json:28`, `packs-src/sr3e-r3-drones/aztech-gcr-23c-crawler.sr3e-drone-0013.json:32`, `packs-src/sr3e-r3-drones/aztech-gcr-23c-crawler.sr3e-drone-0013.json:36`, `packs-src/sr3e-r3-drones/aztech-gcr-23c-crawler.sr3e-drone-0013.json:40`, `packs-src/sr3e-r3-drones/aztech-gcr-23c-crawler.sr3e-drone-0013.json:44`, `packs-src/sr3e-r3-drones/aztech-gcr-23c-crawler.sr3e-drone-0013.json:52`, `packs-src/sr3e-r3-drones/aztech-gcr-23c-crawler.sr3e-drone-0013.json:56`, `packs-src/sr3e-r3-drones/aztech-gcr-23c-crawler.sr3e-drone-0013.json:12`, `packs-src/sr3e-r3-drones/aztech-gcr-23c-crawler.sr3e-drone-0013.json:10`, `packs-src/sr3e-r3-drones/aztech-gcr-23c-crawler.sr3e-drone-0013.json:14`

Figures agree. Pack bookPage says R3 p.172; the row is on printed p.173. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#13

Guide: | Aztech Hedgehog | drone | 4 | 15 | 3 | 1 | 0 | 8 | 0 | 5 | 4 | 0 | 16/16 days | 200,000¥ | R3 p.172 |  |

> "Aztech GCR-Z3C 4/ 4 15 3 I 0 8 0 I I" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.173

Code: `packs-src/sr3e-r3-drones/aztech-hedgehog.sr3e-drone-0014.json:5`, `packs-src/sr3e-r3-drones/aztech-hedgehog.sr3e-drone-0014.json:20`, `packs-src/sr3e-r3-drones/aztech-hedgehog.sr3e-drone-0014.json:28`, `packs-src/sr3e-r3-drones/aztech-hedgehog.sr3e-drone-0014.json:32`, `packs-src/sr3e-r3-drones/aztech-hedgehog.sr3e-drone-0014.json:36`, `packs-src/sr3e-r3-drones/aztech-hedgehog.sr3e-drone-0014.json:40`, `packs-src/sr3e-r3-drones/aztech-hedgehog.sr3e-drone-0014.json:44`, `packs-src/sr3e-r3-drones/aztech-hedgehog.sr3e-drone-0014.json:52`, `packs-src/sr3e-r3-drones/aztech-hedgehog.sr3e-drone-0014.json:56`, `packs-src/sr3e-r3-drones/aztech-hedgehog.sr3e-drone-0014.json:12`, `packs-src/sr3e-r3-drones/aztech-hedgehog.sr3e-drone-0014.json:10`, `packs-src/sr3e-r3-drones/aztech-hedgehog.sr3e-drone-0014.json:14`

Figures agree. Pack bookPage says R3 p.172; the row is on printed p.173. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#16

Guide: | Citroen Brouillard Smoke Gen. | drone | 4 | 50 | 5 | 2 | 0 | 4 | 0 | 1 | 1 | 0 | 2/24hrs | 10,000¥ | R3 p.172 |  |

> "Clrr6en Brouillard 4/ 4 50 5 2 0 4 0 I 0 250" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.173
> "G (60I) 10 km/ I 2/ 24 hrs 10,000�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.173

Code: `packs-src/sr3e-r3-drones/citroen-brouillard-smoke-gen.sr3e-drone-0015.json:5`, `packs-src/sr3e-r3-drones/citroen-brouillard-smoke-gen.sr3e-drone-0015.json:20`, `packs-src/sr3e-r3-drones/citroen-brouillard-smoke-gen.sr3e-drone-0015.json:28`, `packs-src/sr3e-r3-drones/citroen-brouillard-smoke-gen.sr3e-drone-0015.json:32`, `packs-src/sr3e-r3-drones/citroen-brouillard-smoke-gen.sr3e-drone-0015.json:36`, `packs-src/sr3e-r3-drones/citroen-brouillard-smoke-gen.sr3e-drone-0015.json:40`, `packs-src/sr3e-r3-drones/citroen-brouillard-smoke-gen.sr3e-drone-0015.json:44`, `packs-src/sr3e-r3-drones/citroen-brouillard-smoke-gen.sr3e-drone-0015.json:52`, `packs-src/sr3e-r3-drones/citroen-brouillard-smoke-gen.sr3e-drone-0015.json:56`, `packs-src/sr3e-r3-drones/citroen-brouillard-smoke-gen.sr3e-drone-0015.json:12`, `packs-src/sr3e-r3-drones/citroen-brouillard-smoke-gen.sr3e-drone-0015.json:10`, `packs-src/sr3e-r3-drones/citroen-brouillard-smoke-gen.sr3e-drone-0015.json:14`

Figures agree. Pack bookPage says R3 p.172; the row is on printed p.173. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#19

Guide: | Eireann-Tir Prospero | drone | 3 | 70 | 9 | 1 | 0 | 5 | 0 | 2 | 1 | 0 | 2/24hrs | 8,125¥ | R3 p.176 |  |

> "E-T Prospero 3 70 9 I 0 5 0 2 I 0 10" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.177

Code: `packs-src/sr3e-r3-drones/eireann-tir-prospero.sr3e-drone-0038.json:5`, `packs-src/sr3e-r3-drones/eireann-tir-prospero.sr3e-drone-0038.json:20`, `packs-src/sr3e-r3-drones/eireann-tir-prospero.sr3e-drone-0038.json:28`, `packs-src/sr3e-r3-drones/eireann-tir-prospero.sr3e-drone-0038.json:32`, `packs-src/sr3e-r3-drones/eireann-tir-prospero.sr3e-drone-0038.json:36`, `packs-src/sr3e-r3-drones/eireann-tir-prospero.sr3e-drone-0038.json:40`, `packs-src/sr3e-r3-drones/eireann-tir-prospero.sr3e-drone-0038.json:44`, `packs-src/sr3e-r3-drones/eireann-tir-prospero.sr3e-drone-0038.json:52`, `packs-src/sr3e-r3-drones/eireann-tir-prospero.sr3e-drone-0038.json:56`, `packs-src/sr3e-r3-drones/eireann-tir-prospero.sr3e-drone-0038.json:12`, `packs-src/sr3e-r3-drones/eireann-tir-prospero.sr3e-drone-0038.json:10`, `packs-src/sr3e-r3-drones/eireann-tir-prospero.sr3e-drone-0038.json:14`

Figures agree. Pack bookPage says R3 p.176; the row is on printed p.177. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#20

Guide: | FMC TADS Salamander | drone | 4 | 60 | 6 | 2 | 0 | 4 | 0 | 2 | 3 | 0 | 2/48 hrs | 24,500¥ | R3 p.172 |  |

> "FMC-S. TAOS 4/ 4 60 6 2 0 4 0 2 3 4 125" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.173

Code: `packs-src/sr3e-r3-drones/fmc-tads-salamander.sr3e-drone-0017.json:5`, `packs-src/sr3e-r3-drones/fmc-tads-salamander.sr3e-drone-0017.json:20`, `packs-src/sr3e-r3-drones/fmc-tads-salamander.sr3e-drone-0017.json:28`, `packs-src/sr3e-r3-drones/fmc-tads-salamander.sr3e-drone-0017.json:32`, `packs-src/sr3e-r3-drones/fmc-tads-salamander.sr3e-drone-0017.json:36`, `packs-src/sr3e-r3-drones/fmc-tads-salamander.sr3e-drone-0017.json:40`, `packs-src/sr3e-r3-drones/fmc-tads-salamander.sr3e-drone-0017.json:44`, `packs-src/sr3e-r3-drones/fmc-tads-salamander.sr3e-drone-0017.json:52`, `packs-src/sr3e-r3-drones/fmc-tads-salamander.sr3e-drone-0017.json:56`, `packs-src/sr3e-r3-drones/fmc-tads-salamander.sr3e-drone-0017.json:12`, `packs-src/sr3e-r3-drones/fmc-tads-salamander.sr3e-drone-0017.json:10`, `packs-src/sr3e-r3-drones/fmc-tads-salamander.sr3e-drone-0017.json:14`

Figure differs from the book. Avail: book 8/8 days, pack 2/48 hrs. Pack bookPage says R3 p.172; the row is on printed p.173. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#21

Guide: | FMC-Stonebrooke TADS Firebird | drone | 4 | 105 | 30 | 2 | 0 | 6 | 0 | 2 | 3 | 0 | 9/9 days | 52,000¥ | R3 p.175 |  |

> "P&'W Sundowner 4 40/ 105 30 2 0 6 0 2 I 0" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.177

Code: `packs-src/sr3e-r3-drones/fmc-stonebrooke-tads-firebird.sr3e-drone-0032.json:5`, `packs-src/sr3e-r3-drones/fmc-stonebrooke-tads-firebird.sr3e-drone-0032.json:21`, `packs-src/sr3e-r3-drones/fmc-stonebrooke-tads-firebird.sr3e-drone-0032.json:29`, `packs-src/sr3e-r3-drones/fmc-stonebrooke-tads-firebird.sr3e-drone-0032.json:33`, `packs-src/sr3e-r3-drones/fmc-stonebrooke-tads-firebird.sr3e-drone-0032.json:37`, `packs-src/sr3e-r3-drones/fmc-stonebrooke-tads-firebird.sr3e-drone-0032.json:41`, `packs-src/sr3e-r3-drones/fmc-stonebrooke-tads-firebird.sr3e-drone-0032.json:45`, `packs-src/sr3e-r3-drones/fmc-stonebrooke-tads-firebird.sr3e-drone-0032.json:53`, `packs-src/sr3e-r3-drones/fmc-stonebrooke-tads-firebird.sr3e-drone-0032.json:57`, `packs-src/sr3e-r3-drones/fmc-stonebrooke-tads-firebird.sr3e-drone-0032.json:12`, `packs-src/sr3e-r3-drones/fmc-stonebrooke-tads-firebird.sr3e-drone-0032.json:10`, `packs-src/sr3e-r3-drones/fmc-stonebrooke-tads-firebird.sr3e-drone-0032.json:15`

Figures agree. book Speed 40/105; pack holds 105. Pack bookPage says R3 p.175; the row is on printed p.177. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#22

Guide: | Ferret RPD-VI Perimeter Drone | drone | 3 | 30 | 2 | 1 | 0 | 8 | 0 | 3 | 4 | 0 | 9/9 days | 18,500¥ | R3 p.172 |  |

> "Ferret RPO -VI 3/4 30 2 I 0 8 0 3 4 4 50" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.173

Code: `packs-src/sr3e-r3-drones/ferret-rpd-vi-perimeter-drone.sr3e-drone-0016.json:5`, `packs-src/sr3e-r3-drones/ferret-rpd-vi-perimeter-drone.sr3e-drone-0016.json:20`, `packs-src/sr3e-r3-drones/ferret-rpd-vi-perimeter-drone.sr3e-drone-0016.json:28`, `packs-src/sr3e-r3-drones/ferret-rpd-vi-perimeter-drone.sr3e-drone-0016.json:32`, `packs-src/sr3e-r3-drones/ferret-rpd-vi-perimeter-drone.sr3e-drone-0016.json:36`, `packs-src/sr3e-r3-drones/ferret-rpd-vi-perimeter-drone.sr3e-drone-0016.json:40`, `packs-src/sr3e-r3-drones/ferret-rpd-vi-perimeter-drone.sr3e-drone-0016.json:44`, `packs-src/sr3e-r3-drones/ferret-rpd-vi-perimeter-drone.sr3e-drone-0016.json:52`, `packs-src/sr3e-r3-drones/ferret-rpd-vi-perimeter-drone.sr3e-drone-0016.json:56`, `packs-src/sr3e-r3-drones/ferret-rpd-vi-perimeter-drone.sr3e-drone-0016.json:12`, `packs-src/sr3e-r3-drones/ferret-rpd-vi-perimeter-drone.sr3e-drone-0016.json:10`, `packs-src/sr3e-r3-drones/ferret-rpd-vi-perimeter-drone.sr3e-drone-0016.json:14`

Figure differs from the book. Avail: book 2/24 hrs, pack 9/9 days. Pack bookPage says R3 p.172; the row is on printed p.173. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#25

Guide: | GM-Nissan Spotter | drone | 3 | 200 | 35 | 2 | 0 | 6 | 0 | 2 | 1 | 0 | 3/72hrs | 45,250¥ | R3 p.175 |  |

> "................................................................................................................................................................................................................................................................." — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.175

Code: `packs-src/sr3e-r3-drones/gm-nissan-spotter.sr3e-drone-0033.json:5`, `packs-src/sr3e-r3-drones/gm-nissan-spotter.sr3e-drone-0033.json:21`, `packs-src/sr3e-r3-drones/gm-nissan-spotter.sr3e-drone-0033.json:29`, `packs-src/sr3e-r3-drones/gm-nissan-spotter.sr3e-drone-0033.json:33`, `packs-src/sr3e-r3-drones/gm-nissan-spotter.sr3e-drone-0033.json:37`, `packs-src/sr3e-r3-drones/gm-nissan-spotter.sr3e-drone-0033.json:41`, `packs-src/sr3e-r3-drones/gm-nissan-spotter.sr3e-drone-0033.json:45`, `packs-src/sr3e-r3-drones/gm-nissan-spotter.sr3e-drone-0033.json:53`, `packs-src/sr3e-r3-drones/gm-nissan-spotter.sr3e-drone-0033.json:57`, `packs-src/sr3e-r3-drones/gm-nissan-spotter.sr3e-drone-0033.json:12`, `packs-src/sr3e-r3-drones/gm-nissan-spotter.sr3e-drone-0033.json:10`, `packs-src/sr3e-r3-drones/gm-nissan-spotter.sr3e-drone-0033.json:15`

Figure differs from the book. Handling: book 4 (page zoomed), pack 3. (R3 row not legible in the OCR text; figures read from the page image.) Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#26

Guide: | GTE-Ford Retrans Unit | drone | 4 | 105 | 30 | 2 | 0 | 6 | 0 | 2 | 1 | 0 | 2/48hrs | 40,300¥ | R3 p.175 |  |

> "P&'W Sundowner 4 40/ 105 30 2 0 6 0 2 I 0" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.177

Code: `packs-src/sr3e-r3-drones/gte-ford-retrans-unit.sr3e-drone-0034.json:5`, `packs-src/sr3e-r3-drones/gte-ford-retrans-unit.sr3e-drone-0034.json:21`, `packs-src/sr3e-r3-drones/gte-ford-retrans-unit.sr3e-drone-0034.json:29`, `packs-src/sr3e-r3-drones/gte-ford-retrans-unit.sr3e-drone-0034.json:33`, `packs-src/sr3e-r3-drones/gte-ford-retrans-unit.sr3e-drone-0034.json:37`, `packs-src/sr3e-r3-drones/gte-ford-retrans-unit.sr3e-drone-0034.json:41`, `packs-src/sr3e-r3-drones/gte-ford-retrans-unit.sr3e-drone-0034.json:45`, `packs-src/sr3e-r3-drones/gte-ford-retrans-unit.sr3e-drone-0034.json:53`, `packs-src/sr3e-r3-drones/gte-ford-retrans-unit.sr3e-drone-0034.json:57`, `packs-src/sr3e-r3-drones/gte-ford-retrans-unit.sr3e-drone-0034.json:12`, `packs-src/sr3e-r3-drones/gte-ford-retrans-unit.sr3e-drone-0034.json:10`, `packs-src/sr3e-r3-drones/gte-ford-retrans-unit.sr3e-drone-0034.json:15`

Figures agree. book Speed 40/105; pack holds 105. Pack bookPage says R3 p.175; the row is on printed p.177. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#33

Guide: | IWS DLK MK 6 | drone | 4 | 35 | 3 | 2 | 0 | 7 | 0 | 2 | 3 | 0 | 2/48hrs | 21,000¥ | R3 p.173 |  |

> "IWS DlK MK 6 4/ 4 35 3 2 0 7 0 2 3 350" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.174

Code: `packs-src/sr3e-r3-drones/iws-dlk-mk-6.sr3e-drone-0020.json:5`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6.sr3e-drone-0020.json:20`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6.sr3e-drone-0020.json:28`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6.sr3e-drone-0020.json:32`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6.sr3e-drone-0020.json:36`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6.sr3e-drone-0020.json:40`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6.sr3e-drone-0020.json:44`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6.sr3e-drone-0020.json:52`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6.sr3e-drone-0020.json:56`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6.sr3e-drone-0020.json:12`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6.sr3e-drone-0020.json:10`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6.sr3e-drone-0020.json:14`

Figures agree. Pack bookPage says R3 p.173; the row is on printed p.174. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#34

Guide: | IWS DLK MK 6(Armed) | drone | 4 | 35 | 3 | 2 | 4 | 6 | 0 | 2 | 3 | 0 | 8/8 days | 22,000¥ | R3 p.173 |  |

> "IWS MK 6 (Armed) 4/ 4 35 3 2 4 6 0 2 3 1.5 280" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.174
> "GM� N Doberman G (25 I) 10 km/ I Med. Crawler (W) 2 8/ 8 days 22 .ooo�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.174

Code: `packs-src/sr3e-r3-drones/iws-dlk-mk-6-armed.sr3e-drone-0021.json:5`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6-armed.sr3e-drone-0021.json:20`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6-armed.sr3e-drone-0021.json:28`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6-armed.sr3e-drone-0021.json:32`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6-armed.sr3e-drone-0021.json:36`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6-armed.sr3e-drone-0021.json:40`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6-armed.sr3e-drone-0021.json:44`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6-armed.sr3e-drone-0021.json:52`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6-armed.sr3e-drone-0021.json:56`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6-armed.sr3e-drone-0021.json:12`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6-armed.sr3e-drone-0021.json:10`, `packs-src/sr3e-r3-drones/iws-dlk-mk-6-armed.sr3e-drone-0021.json:14`

Figures agree. Pack bookPage says R3 p.173; the row is on printed p.174. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#37

Guide: | Lone Star Strato-9 Surv. Drone | drone | 3 | 100 | 9 | 2 | 0 | 4 | 0 | 2 | 5 | 0 | 8/8 days | 34,500¥ | R3 p.176 |  |

> "L. S. Stralo-9 3 100 9 2 0 4 0 Z 5 20" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.177
> "Ma-N Roto-drone Jet (220 I) 2 8/8 days 34.500�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.177

Code: `packs-src/sr3e-r3-drones/lone-star-strato-9-surv-drone.sr3e-drone-0039.json:5`, `packs-src/sr3e-r3-drones/lone-star-strato-9-surv-drone.sr3e-drone-0039.json:20`, `packs-src/sr3e-r3-drones/lone-star-strato-9-surv-drone.sr3e-drone-0039.json:28`, `packs-src/sr3e-r3-drones/lone-star-strato-9-surv-drone.sr3e-drone-0039.json:32`, `packs-src/sr3e-r3-drones/lone-star-strato-9-surv-drone.sr3e-drone-0039.json:36`, `packs-src/sr3e-r3-drones/lone-star-strato-9-surv-drone.sr3e-drone-0039.json:40`, `packs-src/sr3e-r3-drones/lone-star-strato-9-surv-drone.sr3e-drone-0039.json:44`, `packs-src/sr3e-r3-drones/lone-star-strato-9-surv-drone.sr3e-drone-0039.json:52`, `packs-src/sr3e-r3-drones/lone-star-strato-9-surv-drone.sr3e-drone-0039.json:56`, `packs-src/sr3e-r3-drones/lone-star-strato-9-surv-drone.sr3e-drone-0039.json:12`, `packs-src/sr3e-r3-drones/lone-star-strato-9-surv-drone.sr3e-drone-0039.json:10`, `packs-src/sr3e-r3-drones/lone-star-strato-9-surv-drone.sr3e-drone-0039.json:14`

Figures agree. Pack bookPage says R3 p.176; the row is on printed p.177. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#38

Guide: | MCT Hachiman | drone | 3 | 10 | 2 | 2 | 5 | 7 | 0 | 3 | 5 | 0 | NA | 70,000¥ | R3 p.173 |  |

> "Mer Hachlman 3/ 4 10 2 2 S (7) 7 0 3 5 4 125" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.174

Code: `packs-src/sr3e-r3-drones/mct-hachiman.sr3e-drone-0052.json:5`, `packs-src/sr3e-r3-drones/mct-hachiman.sr3e-drone-0052.json:20`, `packs-src/sr3e-r3-drones/mct-hachiman.sr3e-drone-0052.json:28`, `packs-src/sr3e-r3-drones/mct-hachiman.sr3e-drone-0052.json:32`, `packs-src/sr3e-r3-drones/mct-hachiman.sr3e-drone-0052.json:36`, `packs-src/sr3e-r3-drones/mct-hachiman.sr3e-drone-0052.json:40`, `packs-src/sr3e-r3-drones/mct-hachiman.sr3e-drone-0052.json:44`, `packs-src/sr3e-r3-drones/mct-hachiman.sr3e-drone-0052.json:52`, `packs-src/sr3e-r3-drones/mct-hachiman.sr3e-drone-0052.json:56`, `packs-src/sr3e-r3-drones/mct-hachiman.sr3e-drone-0052.json:12`, `packs-src/sr3e-r3-drones/mct-hachiman.sr3e-drone-0052.json:10`, `packs-src/sr3e-r3-drones/mct-hachiman.sr3e-drone-0052.json:14`

Figures agree. Avail: book prints a dash, pack NA (same meaning); book Armor reads 5 (7), pack 5. Pack bookPage says R3 p.173; the row is on printed p.174. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#42

Guide: | Mesametric Kodiak | drone | 5 | 20 | 2 | 4 | 12 | 3 | 0 | 2 | 3 | 0 | 4/4days | 75,500¥ | R3 p.163 |  |

> "M . Kodiak 5/4 20 2 4 12 3 2 6" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.164

Code: `packs-src/sr3e-r3-drones/mesametric-kodiak.sr3e-drone-0000.json:5`, `packs-src/sr3e-r3-drones/mesametric-kodiak.sr3e-drone-0000.json:20`, `packs-src/sr3e-r3-drones/mesametric-kodiak.sr3e-drone-0000.json:28`, `packs-src/sr3e-r3-drones/mesametric-kodiak.sr3e-drone-0000.json:32`, `packs-src/sr3e-r3-drones/mesametric-kodiak.sr3e-drone-0000.json:36`, `packs-src/sr3e-r3-drones/mesametric-kodiak.sr3e-drone-0000.json:40`, `packs-src/sr3e-r3-drones/mesametric-kodiak.sr3e-drone-0000.json:44`, `packs-src/sr3e-r3-drones/mesametric-kodiak.sr3e-drone-0000.json:52`, `packs-src/sr3e-r3-drones/mesametric-kodiak.sr3e-drone-0000.json:56`, `packs-src/sr3e-r3-drones/mesametric-kodiak.sr3e-drone-0000.json:12`, `packs-src/sr3e-r3-drones/mesametric-kodiak.sr3e-drone-0000.json:10`, `packs-src/sr3e-r3-drones/mesametric-kodiak.sr3e-drone-0000.json:14`

Figures agree. Pack bookPage says R3 p.163; the row is on printed p.164. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#45

Guide: | P | drone | 4 | 105 | 30 | 2 | 0 | 6 | 0 | 2 | 1 | 0 | 2/48hrs | 34,250¥ | R3 p.176 |  |

> "P&'W Sundowner 4 40/ 105 30 2 0 6 0 2 I 0" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.177

Code: `packs-src/sr3e-r3-drones/p.sr3e-drone-0036.json:5`, `packs-src/sr3e-r3-drones/p.sr3e-drone-0036.json:21`, `packs-src/sr3e-r3-drones/p.sr3e-drone-0036.json:29`, `packs-src/sr3e-r3-drones/p.sr3e-drone-0036.json:33`, `packs-src/sr3e-r3-drones/p.sr3e-drone-0036.json:37`, `packs-src/sr3e-r3-drones/p.sr3e-drone-0036.json:41`, `packs-src/sr3e-r3-drones/p.sr3e-drone-0036.json:45`, `packs-src/sr3e-r3-drones/p.sr3e-drone-0036.json:53`, `packs-src/sr3e-r3-drones/p.sr3e-drone-0036.json:57`, `packs-src/sr3e-r3-drones/p.sr3e-drone-0036.json:12`, `packs-src/sr3e-r3-drones/p.sr3e-drone-0036.json:10`, `packs-src/sr3e-r3-drones/p.sr3e-drone-0036.json:15`

Figures agree. pack name is 'P'; the book entry is Pratt & Whitney Sundowner (Speed printed 40/105, pack holds 105). Pack bookPage says R3 p.176; the row is on printed p.177. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#50

Guide: | Saab-Thyssen Bloodhound | drone | 3 | 90 | 6 | 2 | 0 | 4 | 0 | 2 | 4 | 0 | 2/48hrs | 23,500¥ | R3 p.173 |  |

> "S�T Bloodhound 3/3 90 6 2 0 4 0 2 4 2 5" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.174
> "IWS DlKMK 6 [ ( Ioorf) 0 .75 km/ PF Med. Crawler (T) I 2/ 48 hrs 23 ,500�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.174

Code: `packs-src/sr3e-r3-drones/saab-thyssen-bloodhound.sr3e-drone-0022.json:5`, `packs-src/sr3e-r3-drones/saab-thyssen-bloodhound.sr3e-drone-0022.json:20`, `packs-src/sr3e-r3-drones/saab-thyssen-bloodhound.sr3e-drone-0022.json:28`, `packs-src/sr3e-r3-drones/saab-thyssen-bloodhound.sr3e-drone-0022.json:32`, `packs-src/sr3e-r3-drones/saab-thyssen-bloodhound.sr3e-drone-0022.json:36`, `packs-src/sr3e-r3-drones/saab-thyssen-bloodhound.sr3e-drone-0022.json:40`, `packs-src/sr3e-r3-drones/saab-thyssen-bloodhound.sr3e-drone-0022.json:44`, `packs-src/sr3e-r3-drones/saab-thyssen-bloodhound.sr3e-drone-0022.json:52`, `packs-src/sr3e-r3-drones/saab-thyssen-bloodhound.sr3e-drone-0022.json:56`, `packs-src/sr3e-r3-drones/saab-thyssen-bloodhound.sr3e-drone-0022.json:12`, `packs-src/sr3e-r3-drones/saab-thyssen-bloodhound.sr3e-drone-0022.json:10`, `packs-src/sr3e-r3-drones/saab-thyssen-bloodhound.sr3e-drone-0022.json:14`

Figures agree. Pack bookPage says R3 p.173; the row is on printed p.174. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drones.md#54

Guide: | Steel Lynx Ground Combat Drone | drone | 4 | 80 | 6 | 2 | 9 | 6 | 0 | 2 | 1 | 0 | 8/8 days | 34,500¥ | R3 p.173 |  |

> "S-L Combat Drone 4/6 80 6 2 9 6 0 2 3 215" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.175

Code: `packs-src/sr3e-r3-drones/steel-lynx-ground-combat-drone.sr3e-drone-0023.json:5`, `packs-src/sr3e-r3-drones/steel-lynx-ground-combat-drone.sr3e-drone-0023.json:20`, `packs-src/sr3e-r3-drones/steel-lynx-ground-combat-drone.sr3e-drone-0023.json:28`, `packs-src/sr3e-r3-drones/steel-lynx-ground-combat-drone.sr3e-drone-0023.json:32`, `packs-src/sr3e-r3-drones/steel-lynx-ground-combat-drone.sr3e-drone-0023.json:36`, `packs-src/sr3e-r3-drones/steel-lynx-ground-combat-drone.sr3e-drone-0023.json:40`, `packs-src/sr3e-r3-drones/steel-lynx-ground-combat-drone.sr3e-drone-0023.json:44`, `packs-src/sr3e-r3-drones/steel-lynx-ground-combat-drone.sr3e-drone-0023.json:52`, `packs-src/sr3e-r3-drones/steel-lynx-ground-combat-drone.sr3e-drone-0023.json:56`, `packs-src/sr3e-r3-drones/steel-lynx-ground-combat-drone.sr3e-drone-0023.json:12`, `packs-src/sr3e-r3-drones/steel-lynx-ground-combat-drone.sr3e-drone-0023.json:10`, `packs-src/sr3e-r3-drones/steel-lynx-ground-combat-drone.sr3e-drone-0023.json:14`

Figures agree. Pack bookPage says R3 p.173; the row is on printed p.175. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/drugs.md#10

Guide: | Arsenic | Toxins | Injection | 1D6 Hours |  |  | 4/12hrs | 40¥ | SR3 p.250 |  |

> "Arsenic (per dose) 4/12 hrs 40" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.118

Code: `packs-src/sr3e-sr3-drugs/arsenic.dacee8c842d12172.json:23`, `packs-src/sr3e-sr3-drugs/arsenic.dacee8c842d12172.json:22`, `packs-src/sr3e-sr3-drugs/arsenic.dacee8c842d12172.json:25`, `packs-src/sr3e-sr3-drugs/arsenic.dacee8c842d12172.json:24`, `packs-src/sr3e-sr3-drugs/arsenic.dacee8c842d12172.json:27`

Pack differs from the book: Book column says SR3 p.250, but SR3 p.250-251 (the Toxins and Diseases text) does not contain Arsenic; a search of the whole SR3 core OCR finds neither Arsenic nor Green Ring. The compound is in M&M p.118 (and the M&M p.158 purchasing table); Vector: M&M p.118 gives Ingestion, 1D6 hrs; this SR3-book pack row has Injection. Availability and Cost agree with the M&M rows (4/12 hrs, 40).

### gear/drugs.md#18

Guide: | Ebola Plus (1 dose) | Pharmaceutical Compounds |  |  |  |  | 20/30days | 5,000¥ | SOTA 2063 p.30 |  |

> "Ebola Plus Special Varies Air,contact,injection 5,000Y/dose 20/30 days 6" — Supplements/Shadowrun 3e - State Of The Art 2063 {FanPro10664} [no-text].pdf, printed p.30

Code: `packs-src/sr3e-sota-drugs/ebola-plus-1-dose.tKRkPK61Ss9iyXWC.json:12`, `packs-src/sr3e-sota-drugs/ebola-plus-1-dose.tKRkPK61Ss9iyXWC.json:11`, `packs-src/sr3e-sota-drugs/ebola-plus-1-dose.tKRkPK61Ss9iyXWC.json:13`, `packs-src/sr3e-sota-drugs/ebola-plus-1-dose.tKRkPK61Ss9iyXWC.json:14`, `packs-src/sr3e-sota-drugs/ebola-plus-1-dose.tKRkPK61Ss9iyXWC.json:16`

Pack differs from the book: Vector and Speed are blank in the pack (book: Vector Air, contact, injection; Speed Varies). SOTA 2063 p.30 table (page image; the OCR drops digits): Ebola Plus Special / Varies / Air, contact, injection, 5,000 per dose, 20/30 days, Street Index 6, 1-Z.

### gear/drugs.md#22

Guide: | Gamma-Anthrax (1 dose) | Pharmaceutical Compounds |  |  |  |  | 16/30days | 1,250¥ | SOTA 2063 p.30 |  |

> "Gamma-Anthrax Special Special Air,contact,injection ,250Y/dose i6/30 days 5 2-z" — Supplements/Shadowrun 3e - State Of The Art 2063 {FanPro10664} [no-text].pdf, printed p.30

Code: `packs-src/sr3e-sota-drugs/gamma-anthrax-1-dose.kqqwHEpj7uLEbCPL.json:12`, `packs-src/sr3e-sota-drugs/gamma-anthrax-1-dose.kqqwHEpj7uLEbCPL.json:11`, `packs-src/sr3e-sota-drugs/gamma-anthrax-1-dose.kqqwHEpj7uLEbCPL.json:13`, `packs-src/sr3e-sota-drugs/gamma-anthrax-1-dose.kqqwHEpj7uLEbCPL.json:14`, `packs-src/sr3e-sota-drugs/gamma-anthrax-1-dose.kqqwHEpj7uLEbCPL.json:16`

Pack differs from the book: Vector and Speed are blank in the pack (book: Vector Air, contact, injection; Speed Special). SOTA 2063 p.30 table (page image; the OCR drops digits): Gamma-Anthrax Special / Special / Air, contact, injection, 1,250 per dose, 16/30 days, Street Index 5, 2-Z.

### gear/drugs.md#25

Guide: | Green Ring 3 | Chemicals | Contact/Inhalation | Immediate |  |  | 14/2weeks | 500¥ | SR3 p.250 |  |

> "Green Ring 3 (per dose) 14/2 wks 500" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.119

Code: `packs-src/sr3e-sr3-drugs/green-ring-3.b85f4fd7cba65399.json:23`, `packs-src/sr3e-sr3-drugs/green-ring-3.b85f4fd7cba65399.json:22`, `packs-src/sr3e-sr3-drugs/green-ring-3.b85f4fd7cba65399.json:25`, `packs-src/sr3e-sr3-drugs/green-ring-3.b85f4fd7cba65399.json:24`, `packs-src/sr3e-sr3-drugs/green-ring-3.b85f4fd7cba65399.json:27`

Pack differs from the book: Book column says SR3 p.250, but SR3 p.250-251 (the Toxins and Diseases text) does not contain Green Ring 3; a search of the whole SR3 core OCR finds neither Arsenic nor Green Ring. The compound is in M&M p.119 (and the M&M p.158 purchasing table). Availability and Cost agree with the M&M rows (avail/cost as listed).

### gear/drugs.md#27

Guide: | Green Ring 8 | Chemicals | Contact/Inhalation | Immediate |  |  | 16/2weeks | 800¥ | SR3 p.250 |  |

> "Green Ring 8 (per dose) 16/2 wks 800" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.119

Code: `packs-src/sr3e-sr3-drugs/green-ring-8.b15f44d2694147ec.json:23`, `packs-src/sr3e-sr3-drugs/green-ring-8.b15f44d2694147ec.json:22`, `packs-src/sr3e-sr3-drugs/green-ring-8.b15f44d2694147ec.json:25`, `packs-src/sr3e-sr3-drugs/green-ring-8.b15f44d2694147ec.json:24`, `packs-src/sr3e-sr3-drugs/green-ring-8.b15f44d2694147ec.json:27`

Pack differs from the book: Book column says SR3 p.250, but SR3 p.250-251 (the Toxins and Diseases text) does not contain Green Ring 8; a search of the whole SR3 core OCR finds neither Arsenic nor Green Ring. The compound is in M&M p.119 (and the M&M p.158 purchasing table). Availability and Cost agree with the M&M rows (avail/cost as listed).

### gear/firearms.md#8

Guide: | AK-97 SMG/Carbine | SMG | 4 | 30(c) | SA/BF | 6M | 4 | 5/3days | 800¥ | SR3 p.278 | The SMG/carbine AK-97: a folding stock gives RC 1. |

> "AK-97 SMG/Carbine 4 30 (c) SA/BF/FA 6M 4 5/3 days 800� 1 4-G (1)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278

Code: `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:12`, `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:13`, `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:14`, `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:15`, `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:16`, `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:17`, `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:18`, `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:37`, `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:22`

Read from the page image (the OCR text row is scrambled or incomplete). Mode: book SA/BF/FA, pack SA/BF. Other columns agree.

### gear/firearms.md#28

Guide: | Ares Thunderer | ShtG | 0 | 10(c)/10(c) | SA/BF | 10S | 6.1 | 8/1month | 2,925¥ | CC p.78 | A shotgun: shot loads that spread and lose Power with range (choke). |

> "Ares Thunderer Concealability: -1" — Shadowrun 3e - Cannon Companion.pdf, printed p.78

Code: `packs-src/sr3e-cc-firearms/ares-thunderer.sr3e-firearm-0885.json:12`, `packs-src/sr3e-cc-firearms/ares-thunderer.sr3e-firearm-0885.json:13`, `packs-src/sr3e-cc-firearms/ares-thunderer.sr3e-firearm-0885.json:14`, `packs-src/sr3e-cc-firearms/ares-thunderer.sr3e-firearm-0885.json:15`, `packs-src/sr3e-cc-firearms/ares-thunderer.sr3e-firearm-0885.json:16`, `packs-src/sr3e-cc-firearms/ares-thunderer.sr3e-firearm-0885.json:17`, `packs-src/sr3e-cc-firearms/ares-thunderer.sr3e-firearm-0885.json:18`, `packs-src/sr3e-cc-firearms/ares-thunderer.sr3e-firearm-0885.json:36`, `packs-src/sr3e-cc-firearms/ares-thunderer.sr3e-firearm-0885.json:21`

Concealability: the printed stat box on CC p.78 gives 1 (the text says 'Concealability Rating of 1'); pack has 0. Ammo 10(c)/10(c), SA/BF, 10S, 6.1, 8/1 mo and 2,925 yen agree.

### gear/firearms.md#32

Guide: | Ares Viper Slivergun | HPist | 6 | 30(c) | SA | 9S(f) | 2 | 3/48hrs | 600¥ | SR3 p.278 | A flechette pistol at heavy-pistol range with a built-in silencer. |

> "Ares Viper Slivergun 6 30 (c) SA/BF 9S(f) 2 3/48 hrs 600� 1 6P-E --" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278

Code: `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:12`, `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:13`, `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:14`, `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:15`, `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:17`, `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:18`, `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:19`, `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:37`, `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:22`

Read from the page image (the OCR text row is scrambled or incomplete). Mode: book SA/BF, pack SA. Other columns agree.

### gear/firearms.md#43

Guide: | Briefcase Rocket | MisLn | 6 | 1 | SS | (As Briefcase Rocket) | 2.5 | 8/96hrs | 1,400¥ | SOTA 2064 p.35 | A briefcase holding one HE rocket, armed by twisting the handle and fired from the nameplate, on M79B1 LAW stats at half range. |

> "Briefcase Rocket 6 1 SS 12D (HE) -1/0.5 m 2D6 + 2 2.5 1,400�" — Supplements/Shadowrun 3e - State of the Art 2064 {FPR25004}.pdf, printed p.35

Code: `packs-src/sr3e-sota2-firearms/briefcase-rocket.sr3e-firearm-1202.json:12`, `packs-src/sr3e-sota2-firearms/briefcase-rocket.sr3e-firearm-1202.json:13`, `packs-src/sr3e-sota2-firearms/briefcase-rocket.sr3e-firearm-1202.json:14`, `packs-src/sr3e-sota2-firearms/briefcase-rocket.sr3e-firearm-1202.json:15`, `packs-src/sr3e-sota2-firearms/briefcase-rocket.sr3e-firearm-1202.json:16`, `packs-src/sr3e-sota2-firearms/briefcase-rocket.sr3e-firearm-1202.json:17`, `packs-src/sr3e-sota2-firearms/briefcase-rocket.sr3e-firearm-1202.json:18`, `packs-src/sr3e-sota2-firearms/briefcase-rocket.sr3e-firearm-1202.json:21`

Read from the page image (the OCR text row is scrambled or incomplete). Availability: the book's Disguised Weapon row has none (Conceal 6, Ammo 1, SS, 12D (HE), Blast -1/0.5 m, Scatter 2D6 + 2, weight 2.5, cost 1,400 yen); pack has 8/96hrs. Damage is '(As Briefcase Rocket)' in the pack.

### gear/firearms.md#61

Guide: | Defiance Super Shock | Tasr | 4 | 4(m) | SS | 10S Stun | 2 | 5/24hrs | 1,000¥ | SR3 p.278 | A police taser with side-by-side heavy darts and an integral low-light scope; a dart on a 15 m wire, one top-mount accessory. |

> "Defiance Super Shock 4 4 (m) SA 10S Stun 2 5/24 hrs 1,000� 1 6P-E --" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278

Code: `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:12`, `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:13`, `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:14`, `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:15`, `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:17`, `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:18`, `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:19`, `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:37`, `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:22`

Read from the page image (the OCR text row is scrambled or incomplete). Mode: book SA, pack SS. Other columns agree.

### gear/firearms.md#80

Guide: | HK G38 Carbine | SptR | 2 | 32(c) | SA/BF | 7S | 3 | 12/1wk | 0¥ | CC p.22 | A sporting rifle: a long-range semi-automatic hunting weapon. |

> "Carbine Rifle 3 30 (c) SA/BF 7S 3 12/1 wk 3 3--H 2" — Shadowrun 3e - Cannon Companion.pdf, printed p.22

Code: `packs-src/sr3e-cc-firearms/hk-g38-carbine.sr3e-firearm-1268.json:12`, `packs-src/sr3e-cc-firearms/hk-g38-carbine.sr3e-firearm-1268.json:13`, `packs-src/sr3e-cc-firearms/hk-g38-carbine.sr3e-firearm-1268.json:14`, `packs-src/sr3e-cc-firearms/hk-g38-carbine.sr3e-firearm-1268.json:15`, `packs-src/sr3e-cc-firearms/hk-g38-carbine.sr3e-firearm-1268.json:16`, `packs-src/sr3e-cc-firearms/hk-g38-carbine.sr3e-firearm-1268.json:17`, `packs-src/sr3e-cc-firearms/hk-g38-carbine.sr3e-firearm-1268.json:18`, `packs-src/sr3e-cc-firearms/hk-g38-carbine.sr3e-firearm-1268.json:21`

Read from the page image (the OCR text row is scrambled or incomplete). Concealability: book 3, pack 2. Ammo: book 30 (c), pack 32(c). Mode SA/BF, damage 7S, weight 3 and 12/1wk agree (book shows Cost as a dash; pack 0 yen).

### gear/firearms.md#81

Guide: | HK G38 LMG | LMG | 2 | 32(c) | BF/FA | 8M | 4 | 12/1wk | 0¥ | CC p.22 | A light machine gun: sustained burst and full-auto fire. |

> "LMG 30 (c) BF/FA 8M 4 12/1 wk 3" — Shadowrun 3e - Cannon Companion.pdf, printed p.22

Code: `packs-src/sr3e-cc-firearms/hk-g38-lmg.sr3e-firearm-1269.json:12`, `packs-src/sr3e-cc-firearms/hk-g38-lmg.sr3e-firearm-1269.json:13`, `packs-src/sr3e-cc-firearms/hk-g38-lmg.sr3e-firearm-1269.json:14`, `packs-src/sr3e-cc-firearms/hk-g38-lmg.sr3e-firearm-1269.json:15`, `packs-src/sr3e-cc-firearms/hk-g38-lmg.sr3e-firearm-1269.json:16`, `packs-src/sr3e-cc-firearms/hk-g38-lmg.sr3e-firearm-1269.json:17`, `packs-src/sr3e-cc-firearms/hk-g38-lmg.sr3e-firearm-1269.json:18`, `packs-src/sr3e-cc-firearms/hk-g38-lmg.sr3e-firearm-1269.json:21`

Read from the page image (the OCR text row is scrambled or incomplete). Concealability: book a dash, pack 2. Ammo: book 30 (c), pack 32(c). Mode BF/FA, damage 8M, weight 4 and 12/1wk agree (book shows Cost as a dash; pack 0 yen).

### gear/firearms.md#84

Guide: | Heckler & Koch HK227 | SMG | 4 | 28(c) | SA/BF | 7M | 4 | 4/24hrs | 1,500¥ | SR3 p.278 | A submachine gun: a burst-fire weapon for close quarters. |

> "Heckler & Koch HK227 4 28 (c) SA/BF/FA 7M 4 4/24 hrs 1,500� .75 4-G 2(3)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278

Code: `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:12`, `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:13`, `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:14`, `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:15`, `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:16`, `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:17`, `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:18`, `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:38`, `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:22`

Read from the page image (the OCR text row is scrambled or incomplete). Mode: book SA/BF/FA, pack SA/BF. Other columns agree.

### gear/firearms.md#88

Guide: | Ingram Smartgun Mod. 20t | SMG | 5 | 32(c) | SA/BF | 7M | 3 | 4/24hrs | 950¥ | SR3 p.278 | Has an integral smartlink, a folding stock (1) and a gas vent 2. |

> "Ingram Smartgun 5 32 (c) BF/FA 7M 3 4/24 hrs 950� 1 4-G 2(3)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278

Code: `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:12`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:13`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:14`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:15`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:16`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:17`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:18`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:38`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:22`

Read from the page image (the OCR text row is scrambled or incomplete). Book name is 'Ingram Smartgun'. Mode: book BF/FA, pack SA/BF. Other columns agree.

### gear/firearms.md#91

Guide: | Ingram Valiant | LMG | - | belt/50(c) | FA | 7S | 9 | 6/5days | 1,500¥ | SR3 p.279 | An LMG whose hip brace (1) and gas vent 2 give RC 3. |

> "Ingram Valiant -- 50 (c)/Belt BF/FA 7S 9 6/5 days 1,500� 2 1-H 3" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.279

Code: `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:12`, `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:13`, `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:14`, `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:15`, `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:16`, `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:17`, `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:18`, `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:37`, `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:21`

Read from the page image (the OCR text row is scrambled or incomplete). Mode: book BF/FA, pack FA. Ammo is printed '50 (c)/Belt' in the book and 'belt/50(c)' in the pack (same). Other columns agree.

### gear/firearms.md#102

Guide: | Morrissey Elite | LPist | 7 | 5(c) | SA | 9M | 1 | 6/48hrs | 550¥ | CC p.19 | A light pistol: concealable, light Power. |

> "Morrissey Elite 7 12 (c) S A 9M 1 6/48 hrs 550Y .5" — Shadowrun 3e - Cannon Companion.pdf, printed p.19

Code: `packs-src/sr3e-cc-firearms/morrissey-elite.sr3e-firearm-0128.json:12`, `packs-src/sr3e-cc-firearms/morrissey-elite.sr3e-firearm-0128.json:13`, `packs-src/sr3e-cc-firearms/morrissey-elite.sr3e-firearm-0128.json:14`, `packs-src/sr3e-cc-firearms/morrissey-elite.sr3e-firearm-0128.json:15`, `packs-src/sr3e-cc-firearms/morrissey-elite.sr3e-firearm-0128.json:16`, `packs-src/sr3e-cc-firearms/morrissey-elite.sr3e-firearm-0128.json:17`, `packs-src/sr3e-cc-firearms/morrissey-elite.sr3e-firearm-0128.json:18`, `packs-src/sr3e-cc-firearms/morrissey-elite.sr3e-firearm-0128.json:36`, `packs-src/sr3e-cc-firearms/morrissey-elite.sr3e-firearm-0128.json:21`

Read from the page image (the OCR text row is scrambled or incomplete). Ammo: book 12 (c), pack 5(c) (5 (c) is the Morrissey Elan's). Other columns agree.

### gear/firearms.md#104

Guide: | Mossberg CMDT | ShtG | 4 | 8(c) | SA/BF | 8S | 4.25 | 8/8days | 1,000¥ | CC p.23 | A shotgun: shot loads that spread and lose Power with range (choke). |

> "Mossberg CMDT 2 8 (c) SA/BF 9S 4.25 8/8 days 1,000� 1 5-F" — Shadowrun 3e - Cannon Companion.pdf, printed p.23

Code: `packs-src/sr3e-cc-firearms/mossberg-cmdt.sr3e-firearm-0908.json:12`, `packs-src/sr3e-cc-firearms/mossberg-cmdt.sr3e-firearm-0908.json:13`, `packs-src/sr3e-cc-firearms/mossberg-cmdt.sr3e-firearm-0908.json:14`, `packs-src/sr3e-cc-firearms/mossberg-cmdt.sr3e-firearm-0908.json:15`, `packs-src/sr3e-cc-firearms/mossberg-cmdt.sr3e-firearm-0908.json:16`, `packs-src/sr3e-cc-firearms/mossberg-cmdt.sr3e-firearm-0908.json:17`, `packs-src/sr3e-cc-firearms/mossberg-cmdt.sr3e-firearm-0908.json:18`, `packs-src/sr3e-cc-firearms/mossberg-cmdt.sr3e-firearm-0908.json:36`, `packs-src/sr3e-cc-firearms/mossberg-cmdt.sr3e-firearm-0908.json:21`

Read from the page image (the OCR text row is scrambled or incomplete). Concealability: book 2, pack 4. Damage: book 9S, pack 8S. Ammo 8 (c), SA/BF, weight 4.25, 8/8 days and 1,000 yen agree.

### gear/firearms.md#106

Guide: | Mossberg SM-CMDT | ShtG | 4 | 8(c) | SA/BF | 8S | 4.5 | 12/8days | 1,500¥ | CC p.23 | A shotgun: shot loads that spread and lose Power with range (choke). |

> "Mossberg SM-CMDT 2 8 (c) SA/BF 9S 4.5 12/8 days 1,500� 2 3-F" — Shadowrun 3e - Cannon Companion.pdf, printed p.23

Code: `packs-src/sr3e-cc-firearms/mossberg-sm-cmdt.sr3e-firearm-0910.json:12`, `packs-src/sr3e-cc-firearms/mossberg-sm-cmdt.sr3e-firearm-0910.json:13`, `packs-src/sr3e-cc-firearms/mossberg-sm-cmdt.sr3e-firearm-0910.json:14`, `packs-src/sr3e-cc-firearms/mossberg-sm-cmdt.sr3e-firearm-0910.json:15`, `packs-src/sr3e-cc-firearms/mossberg-sm-cmdt.sr3e-firearm-0910.json:16`, `packs-src/sr3e-cc-firearms/mossberg-sm-cmdt.sr3e-firearm-0910.json:17`, `packs-src/sr3e-cc-firearms/mossberg-sm-cmdt.sr3e-firearm-0910.json:18`, `packs-src/sr3e-cc-firearms/mossberg-sm-cmdt.sr3e-firearm-0910.json:36`, `packs-src/sr3e-cc-firearms/mossberg-sm-cmdt.sr3e-firearm-0910.json:21`

Read from the page image (the OCR text row is scrambled or incomplete). Concealability: book 2, pack 4. Damage: book 9S, pack 8S. Ammo 8 (c), SA/BF, weight 4.5, 12/8 days and 1,500 yen agree.

### gear/firearms.md#136

Guide: | Savalette Guardian SL2 | HPist | 5 | 12(c) | SA/BF | 9M | 3.25 | 6/36hrs | 2,250¥ | CC p.19 | A heavy pistol: hard-hitting, harder to hide. |

> "Savalette Guardian 5 12 (c) SA/BF** 9M 3.25 6/36 hrs 900� 2.5 6P-E 1" — Shadowrun 3e - Cannon Companion.pdf, printed p.19

Code: `packs-src/sr3e-cc-firearms/savalette-guardian-sl2.sr3e-firearm-0142.json:12`, `packs-src/sr3e-cc-firearms/savalette-guardian-sl2.sr3e-firearm-0142.json:13`, `packs-src/sr3e-cc-firearms/savalette-guardian-sl2.sr3e-firearm-0142.json:14`, `packs-src/sr3e-cc-firearms/savalette-guardian-sl2.sr3e-firearm-0142.json:15`, `packs-src/sr3e-cc-firearms/savalette-guardian-sl2.sr3e-firearm-0142.json:16`, `packs-src/sr3e-cc-firearms/savalette-guardian-sl2.sr3e-firearm-0142.json:17`, `packs-src/sr3e-cc-firearms/savalette-guardian-sl2.sr3e-firearm-0142.json:18`, `packs-src/sr3e-cc-firearms/savalette-guardian-sl2.sr3e-firearm-0142.json:36`, `packs-src/sr3e-cc-firearms/savalette-guardian-sl2.sr3e-firearm-0142.json:21`

Read from the page image (the OCR text row is scrambled or incomplete). Cost: book 900 yen, pack 2,250 yen. Other columns agree (the book's text says it comes with a built-in smartgun system).

### gear/firearms.md#144

Guide: | Steyr AUG-CSL Carbine | SptR | 2 | 32(c) | SA/BF | 7S | 3.75 | 10/4days | 0¥ | CC p.22 | A sporting rifle: a long-range semi-automatic hunting weapon. |

> "Carbine 3 40 (c) SA/BF 7S 3.75 10/4 days 3 3-F 1" — Shadowrun 3e - Cannon Companion.pdf, printed p.22

Code: `packs-src/sr3e-cc-firearms/steyr-aug-csl-carbine.sr3e-firearm-1272.json:12`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-carbine.sr3e-firearm-1272.json:13`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-carbine.sr3e-firearm-1272.json:14`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-carbine.sr3e-firearm-1272.json:15`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-carbine.sr3e-firearm-1272.json:16`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-carbine.sr3e-firearm-1272.json:17`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-carbine.sr3e-firearm-1272.json:18`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-carbine.sr3e-firearm-1272.json:21`

Read from the page image (the OCR text row is scrambled or incomplete). Concealability: book 3, pack 2. Ammo: book 40 (c), pack 32(c). Mode SA/BF, 7S, weight 3.75 and 10/4 days agree (book shows Cost as a dash; pack 0 yen).

### gear/firearms.md#145

Guide: | Steyr AUG-CSL LMG | LMG | 2 | 32(c) | SA/BF/FA | 8M | 5.5 | 10/4days | 0¥ | CC p.22 | A light machine gun: sustained burst and full-auto fire. |

> "LMG 30 (c) BF/FA 8M 4 12/1 wk 3" — Shadowrun 3e - Cannon Companion.pdf, printed p.22

Code: `packs-src/sr3e-cc-firearms/steyr-aug-csl-lmg.sr3e-firearm-1274.json:12`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-lmg.sr3e-firearm-1274.json:13`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-lmg.sr3e-firearm-1274.json:14`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-lmg.sr3e-firearm-1274.json:15`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-lmg.sr3e-firearm-1274.json:16`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-lmg.sr3e-firearm-1274.json:17`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-lmg.sr3e-firearm-1274.json:18`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-lmg.sr3e-firearm-1274.json:21`

Read from the page image (the OCR text row is scrambled or incomplete). Concealability: book a dash, pack 2. Ammo: book 40 (c), pack 32(c). Mode SA/BF/FA, 8M, weight 5.5 and 10/4 days agree (book shows Cost as a dash; pack 0 yen).

### gear/firearms.md#146

Guide: | Steyr AUG-CSL SMG | SMG | 2 | 32(c) | SA/BF | 6M | 3.5 | 10/4days | 0¥ | CC p.22 | A submachine gun: a burst-fire weapon for close quarters. |

> "SMG 5 40 (c) SA/BF 6M 3.5 10/4 days 3 3-G 1" — Shadowrun 3e - Cannon Companion.pdf, printed p.22

Code: `packs-src/sr3e-cc-firearms/steyr-aug-csl-smg.sr3e-firearm-1273.json:12`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-smg.sr3e-firearm-1273.json:13`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-smg.sr3e-firearm-1273.json:14`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-smg.sr3e-firearm-1273.json:15`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-smg.sr3e-firearm-1273.json:16`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-smg.sr3e-firearm-1273.json:17`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-smg.sr3e-firearm-1273.json:18`, `packs-src/sr3e-cc-firearms/steyr-aug-csl-smg.sr3e-firearm-1273.json:21`

Read from the page image (the OCR text row is scrambled or incomplete). Concealability: book 5, pack 2. Ammo: book 40 (c), pack 32(c). Mode SA/BF, 6M, weight 3.5 and 10/4 days agree (book shows Cost as a dash; pack 0 yen).

### gear/firearms.md#155

Guide: | Uzi III | SMG | 5 | 24(c) | SA/BF | 6M | 2 | 4/24hrs | 600¥ | SR3 p.278 | A submachine gun: a burst-fire weapon for close quarters. |

> "Uzi III 5 24 (c) BF 6M 2 4/24 hrs 600� .75 4-G (1)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278

Code: `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:12`, `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:13`, `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:14`, `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:15`, `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:16`, `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:17`, `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:18`, `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:37`, `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:22`

Read from the page image (the OCR text row is scrambled or incomplete). Mode: book BF, pack SA/BF. Other columns agree.

### gear/firearms.md#161

Guide: | Vogeljager Man Portable | VJMP | - | 1 | SS | (As Vogeljager Missle) | 8 | 18/28days | 12,500¥ | CC p.27 | A backpack missile system (10 Turns to don, Level 2 sensor): 14D(AV) against air targets, 8D(AV) and +4 to the number against ground targets. |

> "Vogel jager 1 SS See below 2.5 6/36 hrs 700Y 2 1-K" — Shadowrun 3e - Cannon Companion.pdf, printed p.28

Code: `packs-src/sr3e-cc-firearms/vogeljager-man-portable.sr3e-firearm-1210.json:12`, `packs-src/sr3e-cc-firearms/vogeljager-man-portable.sr3e-firearm-1210.json:13`, `packs-src/sr3e-cc-firearms/vogeljager-man-portable.sr3e-firearm-1210.json:14`, `packs-src/sr3e-cc-firearms/vogeljager-man-portable.sr3e-firearm-1210.json:15`, `packs-src/sr3e-cc-firearms/vogeljager-man-portable.sr3e-firearm-1210.json:16`, `packs-src/sr3e-cc-firearms/vogeljager-man-portable.sr3e-firearm-1210.json:17`, `packs-src/sr3e-cc-firearms/vogeljager-man-portable.sr3e-firearm-1210.json:18`, `packs-src/sr3e-cc-firearms/vogeljager-man-portable.sr3e-firearm-1210.json:21`

Book page: the row is in the Specialized Launchers table on CC p.28, not p.27 as the pack cites. Stats agree (Conceal -, 1, SS, 8, 18/28 days, 12,500 yen); book Damage is 'See below', pack '(As Vogeljager Missle)'.

### gear/general-gear.md#9

Guide: | Audio Speakers | Miscellaneous Components |  |  | 0 | Always | 25¥ | Matrix p.169 |  |

> "Audio Speakers 252,500Y 2/12 hrs 1" — Shadowrun 3e - Matrix.pdf, printed p.169

Code: `packs-src/sr3e-mat-gear/audio-speakers.15ade0c6c3d6f516.json:21`

Book: cost 25-2,500, availability 2/12 hrs. Pack has availability "Always" (cost is the low end of the range).

### gear/general-gear.md#23

Guide: | Biofiber 1 per m | Magical Equipment |  |  | 0 | 1/1wk | 100¥ | MitS p.169 |  |

> "Biofiber Force/1 wk (100¥ x Force)/m2 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.170

Code: `packs-src/sr3e-mits-gear/biofiber-1-per-m.997b4f8afc3b0bc0.json:21`

Biofiber is Force/1 wk and (100 x Force)/m^2; stats agree, but the row is on MitS p.170 (Security Gear table); the pack cites p.169, whose Magical Gear table has no Biofiber. Name says "per m" where the book says per m^2.

### gear/general-gear.md#24

Guide: | Biofiber 2 per m | Magical Equipment |  |  | 0 | 2/1wk | 200¥ | MitS p.169 |  |

> "Biofiber Force/1 wk (100¥ x Force)/m2 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.170

Code: `packs-src/sr3e-mits-gear/biofiber-2-per-m.50ce3a9f4a78c1c7.json:21`

Biofiber is Force/1 wk and (100 x Force)/m^2; stats agree, but the row is on MitS p.170 (Security Gear table); the pack cites p.169, whose Magical Gear table has no Biofiber. Name says "per m" where the book says per m^2.

### gear/general-gear.md#25

Guide: | Biofiber 3 per m | Magical Equipment |  |  | 0 | 3/1wk | 300¥ | MitS p.169 |  |

> "Biofiber Force/1 wk (100¥ x Force)/m2 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.170

Code: `packs-src/sr3e-mits-gear/biofiber-3-per-m.2f81e71898b677ce.json:21`

Biofiber is Force/1 wk and (100 x Force)/m^2; stats agree, but the row is on MitS p.170 (Security Gear table); the pack cites p.169, whose Magical Gear table has no Biofiber. Name says "per m" where the book says per m^2.

### gear/general-gear.md#26

Guide: | Biofiber 4 per m | Magical Equipment |  |  | 0 | 4/1wk | 400¥ | MitS p.169 |  |

> "Biofiber Force/1 wk (100¥ x Force)/m2 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.170

Code: `packs-src/sr3e-mits-gear/biofiber-4-per-m.de724aa5e6f42dd5.json:21`

Biofiber is Force/1 wk and (100 x Force)/m^2; stats agree, but the row is on MitS p.170 (Security Gear table); the pack cites p.169, whose Magical Gear table has no Biofiber. Name says "per m" where the book says per m^2.

### gear/general-gear.md#27

Guide: | Biofiber 5 per m | Magical Equipment |  |  | 0 | 5/1wk | 500¥ | MitS p.169 |  |

> "Biofiber Force/1 wk (100¥ x Force)/m2 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.170

Code: `packs-src/sr3e-mits-gear/biofiber-5-per-m.d5c793763531e3dc.json:21`

Biofiber is Force/1 wk and (100 x Force)/m^2; stats agree, but the row is on MitS p.170 (Security Gear table); the pack cites p.169, whose Magical Gear table has no Biofiber. Name says "per m" where the book says per m^2.

### gear/general-gear.md#28

Guide: | Biofiber 6 per m | Magical Equipment |  |  | 0 | 6/1wk | 600¥ | MitS p.169 |  |

> "Biofiber Force/1 wk (100¥ x Force)/m2 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.170

Code: `packs-src/sr3e-mits-gear/biofiber-6-per-m.1b273c3b836f99e3.json:21`

Biofiber is Force/1 wk and (100 x Force)/m^2; stats agree, but the row is on MitS p.170 (Security Gear table); the pack cites p.169, whose Magical Gear table has no Biofiber. Name says "per m" where the book says per m^2.

### gear/general-gear.md#29

Guide: | Biofiber 7 per m | Magical Equipment |  |  | 0 | 7/1wk | 700¥ | MitS p.169 |  |

> "Biofiber Force/1 wk (100¥ x Force)/m2 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.170

Code: `packs-src/sr3e-mits-gear/biofiber-7-per-m.b8d993f4d1ad4fea.json:21`

Biofiber is Force/1 wk and (100 x Force)/m^2; stats agree, but the row is on MitS p.170 (Security Gear table); the pack cites p.169, whose Magical Gear table has no Biofiber. Name says "per m" where the book says per m^2.

### gear/general-gear.md#30

Guide: | Biofiber Nutrient Solution per meter | Magical Equipment |  |  | 0 | 6/1wk | 5¥ | MitS p.170 |  |

> "Biofiber Nutrient Solution 6/1 wk 5¥/m2 1" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.170

Code: `packs-src/sr3e-mits-gear/biofiber-nutrient-solution-per-meter.13868249a65f730b.json:21`

Nutrient Solution 6/1 wk, 5 per m^2 (cost/availability agree); the pack name says "per meter", the book per square metre.

### gear/general-gear.md#32

Guide: | Broadcast Decryption | Stuff With Ratings | 1 | - | 0 | 1 | 2,000¥ | SR3 p.290 | Surveillance and communications gear: microphones and recorders pick up and store sound or video; encryption sets the Rating of the code on a message, and decryption or a codebreaker is rolled against that Rating to read it. |

> "Decryption 8P-W them into the sounds that are occurring on the other" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.290

Code: `packs-src/sr3e-sr3-gear/broadcast-decryption.f64b9365d1839c05.json:21`

Broadcast Decryption Rating 1-4 = Rating x 2,000 (cost agrees); the table has no availability column (Street Index 1), the pack gives availability "1". The OCR table lines drift one row against the price/availability columns; values read from the page image.

### gear/general-gear.md#61

Guide: | Credstick Reader Rating 6+ | Miscellaneous Components | 6 |  | 0 | Restricted | 0¥ | Matrix p.169 |  |

> "Credstick Reader 1 .5 Rating 1 12,OooY Always 2 Legal" — Shadowrun 3e - Matrix.pdf, printed p.169

Code: `packs-src/sr3e-mat-gear/credstick-reader-rating-6.7eff505cc275b752.json:21`

Credstick Reader Rating 6+: cost and availability both "Restricted"; pack stores cost 0.

### gear/general-gear.md#86

Guide: | ECCM \[1\] (base, free) | Stuff With Ratings | 1 | - | 0 | +1per | 0¥ | SR3 p.290 | Electronic countermeasures: a jammer or white-noise unit fouls radio or audio nearby; ECCM is the counter that cuts through it. |

> "ECCM -- 1,000� per +0.5 per" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.290
> "purchase equipment with higher ECCM Ratings. Each addition-" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.289

Code: `packs-src/sr3e-sr3-gear/eccm-1-base-free.d6d5405866b3fff4.json:21`

Base ECCM Rating 1 is assumed and free (SR3 p.289); only each additional point adds 1 to Availability. Pack row for the free base level carries availability "+1per".

### gear/general-gear.md#106

Guide: | Gel Packs (See Rules) (Armor) | Stuff With Ratings |  | (See Rules) | 25 | x2/x4 | 5¥ | CC p.53 | A gel-pack layer makes the armour hardened (it deflects an attack of low enough Power) and raises its Combat Pool dice, at the price of cost, weight, Concealability and a tougher Knockdown test. |

> "Gel Packs - 1 per 2 points +.5 per point + 1/+ 12 hrs +.25" — Shadowrun 3e - Cannon Companion.pdf, printed p.53

Code: `packs-src/sr3e-cc-gear/gel-packs-see-rules-armor.c6a735824804bd54.json:21`

Gel Packs: Concealability "See rules", Weight +25%, availability x2/x4, cost x 5 (a multiplier). Pack shows weight 25 and cost 5 as plain numbers, losing the % and the multiplier.

### gear/general-gear.md#161

Guide: | Master Component | Surveillance and Security |  | 3 | 2.5 | 1/1mth | 30,000¥ | CC p.55 | Equipment as printed in the entry; its use is ordinary and the GM adjudicates it. |

> "Master Component 3 2.5 30,000�" — Shadowrun 3e - Cannon Companion.pdf, printed p.54

Code: `packs-src/sr3e-cc-gear/master-component.fd3ff4a19c13a483.json:21`

Book: 3, 2.5, 12/1 mo, 30,000. Pack has availability "1/1mth" (book 12/1 mo); cost agrees. BattleTac Gear table is on CC p.54; the pack cites p.55.

### gear/general-gear.md#172

Guide: | Monowire (per meter) | Surveillance and Security |  | 8 | 0 | 24/14days | 2,000¥ | M&M p.95 | Field and survival equipment, used in the ordinary way: climbing and falling, breathing under water or in bad air, vision in poor light, navigation or cutting. |

> "Monowire (per meter) 8 1 Rating/1 wk 5,000� x Rating" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.96

Code: `packs-src/sr3e-mm-gear/monowire-per-meter.48ea9a58cf94b824.json:21`

Nanogear table is on M&M p.96 (stats agree); the pack cites p.95, which holds the item text only.

### gear/general-gear.md#176

Guide: | Nanoscanner | Stuff With Ratings | 1 | 6 | 1 | 1/1wk | 5,000¥ | M&M p.95 | Equipment as printed in the entry; its use is ordinary and the GM adjudicates it. |

> "Nano-scanner 6 -- 6/1 wk 300� 2 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.96

Code: `packs-src/sr3e-mm-gear/nanoscanner.36f0987363c29d83.json:21`

Nanogear table is on M&M p.96 (stats agree); the pack cites p.95, which holds the item text only.

### gear/general-gear.md#181

Guide: | Off-Line Storage (per Mp) | Miscellaneous Components |  |  | 0 | 2/24 hrs | 50¥ | Matrix p.169 |  |

> "Off-line Storage 50+(5 x Mp)Y 2/24 hrs 1" — Shadowrun 3e - Matrix.pdf, printed p.169

Code: `packs-src/sr3e-mat-gear/off-line-storage-per-mp.b49dec7a0e76b946.json:21`

Book cost is 50+(5 x Mp); the pack stores 50 flat under a "per Mp" name.

### gear/general-gear.md#192

Guide: | Power Cord | Miscellaneous Components |  |  | 0 | 4/48 hrs | 15¥ | Matrix p.169 |  |

> "Power Cord 150Y 4/48 hrs Printer lOOY Always" — Shadowrun 3e - Matrix.pdf, printed p.169

Code: `packs-src/sr3e-mat-gear/power-cord.a1641109c79e314b.json:21`

Book Power Cord 150, 4/48 hrs (page image). Pack cost is 15.

### gear/general-gear.md#198

Guide: | Receiver Component | Surveillance and Security |  | 4 | 1 | 12/3wks | 10,000¥ | CC p.55 | Equipment as printed in the entry; its use is ordinary and the GM adjudicates it. |

> "Receiver Component 4 1 12/ 1 mo" — Shadowrun 3e - Cannon Companion.pdf, printed p.54

Code: `packs-src/sr3e-cc-gear/receiver-component.3f3e63f2d1b90f7e.json:21`

Book: 4, 1, 12/3 wks, 10,000. Stats agree. BattleTac Gear table is on CC p.54; the pack cites p.55.

### gear/general-gear.md#200

Guide: | Remote Trigger System (Weapon) | Surveillance and Security |  | -2 | 1 | 12/1mth | 2,500¥ | CC p.55 | A BattleTac member fires a stationary gun remotely, indirectly, in the direction it faces. |

> "Remote Trigger System - 1 2,500�" — Shadowrun 3e - Cannon Companion.pdf, printed p.54

Code: `packs-src/sr3e-cc-gear/remote-trigger-system-weapon.8cecfb7114760467.json:21`

Book: conceal -2, weight 1, 12/1 mo, 2,500. Stats agree. BattleTac Gear table is on CC p.54; the pack cites p.55.

### gear/general-gear.md#208

Guide: | SIN CredStick Checker Rating 6-7 | Stuff With Ratings |  | - | 1 | Restricted | 0¥ | SR3 p.287 | A certified-credit stick that stores nuyen against a SIN: the higher the grade (standard, silver, gold, platinum, ebony) the larger the balance it is rated for and the harder it is to fake. |

> "2-3 20,000� 1 Restricted Restricted NA" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.287

Code: `packs-src/sr3e-sr3-gear/sin-credstick-checker-rating-6-7.06470d77bc999d45.json:21`

Rating 6-7 / 8-9 readers: cost and availability are both printed "Restricted"; the pack stores cost 0, which the guide shows as 0. The OCR table lines drift one row against the price/availability columns; values read from the page image.

### gear/general-gear.md#209

Guide: | SIN CredStick Checker Rating 8-9 | Stuff With Ratings |  | - | 1 | Restricted | 0¥ | SR3 p.287 | A certified-credit stick that stores nuyen against a SIN: the higher the grade (standard, silver, gold, platinum, ebony) the larger the balance it is rated for and the harder it is to fake. |

> "2-3 20,000� 1 Restricted Restricted NA" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.287

Code: `packs-src/sr3e-sr3-gear/sin-credstick-checker-rating-8-9.737e1487ed921b81.json:21`

Rating 6-7 / 8-9 readers: cost and availability are both printed "Restricted"; the pack stores cost 0, which the guide shows as 0. The OCR table lines drift one row against the price/availability columns; values read from the page image.

### gear/general-gear.md#215

Guide: | Savior Adv. Medkit | Stuff With Ratings | 6 | - | 4 | 6/1wk | 1,500¥ | M&M p.95 | Tools for a Build/Repair skill. |

> "Savior Advanced Medkit --" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.96

Code: `packs-src/sr3e-mm-gear/savior-adv-medkit.e725ec49d66bab83.json:21`

Nanogear table is on M&M p.96 (stats agree); the pack cites p.95, which holds the item text only.

### gear/general-gear.md#217

Guide: | Scanner — Finger/Thumbprint (per Rating) | Miscellaneous Components |  |  | 0 | Rating/72 hrs | 0¥ | Matrix p.169 |  |

> "Fingerlthumbprint Rating x 200" — Shadowrun 3e - Matrix.pdf, printed p.169

Code: `packs-src/sr3e-mat-gear/scanner-finger-thumbprint-per-rating.976580e8da830fe0.json:21`

Book: Finger/thumbprint Rating x 200 (Rating/72 hrs), Palmprint Rating x 300 ((Rating+1)/72), Retinal Rating x 1,000 ((Rating+2)/72). Pack stores cost 0 for all three, and Retinal availability as (Rating+1)/72.

### gear/general-gear.md#218

Guide: | Scanner — Palmprint (per Rating) | Miscellaneous Components |  |  | 0 | (Rating+1)/72 hrs | 0¥ | Matrix p.169 |  |

> "Palmprint Rating x 300Y (Rating +1)/72 hrs Legal" — Shadowrun 3e - Matrix.pdf, printed p.169

Code: `packs-src/sr3e-mat-gear/scanner-palmprint-per-rating.4f593ce5e1654205.json:21`

Book: Finger/thumbprint Rating x 200 (Rating/72 hrs), Palmprint Rating x 300 ((Rating+1)/72), Retinal Rating x 1,000 ((Rating+2)/72). Pack stores cost 0 for all three, and Retinal availability as (Rating+1)/72.

### gear/general-gear.md#227

Guide: | Signal Locator — Simlink (per Rating) | Miscellaneous Components |  |  | 0 | 8/2 wks | 0¥ | Matrix p.169 |  |

> "Simlink 812 wks 25,OooY + (ratin-gx 5,OOOV)" — Shadowrun 3e - Matrix.pdf, printed p.169

Code: `packs-src/sr3e-mat-gear/signal-locator-simlink-per-rating.b6bf03bd617aa0eb.json:21`

Book has Simlink 25,000 + (Rating x 5,000), 8/2 wks (and Signal Locator Standard/AOD separately); pack row named "Signal Locator - Simlink" stores cost 0.

### gear/general-gear.md#253

Guide: | Supplies 21 | Stuff With Ratings | 6 | 8 | 0 | 6/1wk | 300¥ | M&M p.96 | Equipment as printed in the entry; its use is ordinary and the GM adjudicates it. |

> "Savior Supplies 8 Smart Corrosives (per dose) Availability Cost Street Index Legality" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.96

Code: `packs-src/sr3e-mm-gear/supplies-21.306b590cb362589c.json:21`

Book row is "Savior Supplies" (8, -, 6/1 wk, 300); pack name reads "Supplies 21". Stats agree.

### gear/general-gear.md#282

Guide: | Vid-link Transmitter (per Rating) | Miscellaneous Components |  |  | 0 | 4/1 wk | 0¥ | Matrix p.169 |  |

> "Vid-link Transmitter Rating x 2,OOOY 411 wk" — Shadowrun 3e - Matrix.pdf, printed p.169

Code: `packs-src/sr3e-mat-gear/vid-link-transmitter-per-rating.62d8a268150f8a1e.json:21`

Book Vid-link Transmitter Rating x 2,000, 4/1 wk; pack stores cost 0.

### gear/medical.md#14

Guide: | Dikote TM (100 cm^3) | Biotech |  | - | 6/14days | 1,000¥ | M&M p.111 |  |

> "Dikote 4/10 days 2 Legal 6/14 days See text" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.111
> "Dikoting costs 1,000 nuyen per 100 square centimeters" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.111

Code: `packs-src/sr3e-mm-medical/dikote-tm-100-cm-3.0d23ca69c12cae89.json:20`

Statistics agree with the table (Dikote 6/14 days; cost "See text" = 1,000 nuyen per 100 cm^2, minimum 1,000; the OCR drops the availability one line, the page image reads 6/14 days) - but the pack name says "100 cm^3" where the book says square centimeters, and the Summary column ("A liquid bandage used to cover and seal wounds on armour or skin") is false against the book: Dikote is a diamond film deposited on a solid surface (+2 Barrier Rating, +1 armour, +1 Power on a weapon; M&M p.111).

### gear/melee.md#10

Guide: | Chain | WHP | 10 | 1 | (STR+2)M Stun | 5 | 2/6hrs | 10¥ | CC p.11 | A whip or flail: flexible, with reach and awkward to parry. |

> "similar to a katana, but with a much larg- Chainsaw {linked tO STR) ;" — Shadowrun 3e - Cannon Companion.pdf, printed p.11

Code: `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:11`, `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:12`, `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:13`, `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:14`, `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:15`, `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:16`, `packs-src/sr3e-cc-melee/chain.sr3e-melee-0086.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Book lists Chain only in the Improvised Melee Weapons Table: Reach 1, Damage (STR)S. Pack has Damage (STR+2)M Stun. The book gives no Weight, Availability or Cost for it (pack: 5, 2/6hrs, 10 yen) and no Concealability.

### gear/melee.md#11

Guide: | Chainsaw | other | - | 1 | (STR+2)S | 4 | 3/6hrs | 500¥ | CC p.11 | Listed only in the improvised-weapon table. |

> "similar to a katana, but with a much larg- Chainsaw {linked tO STR) ;" — Shadowrun 3e - Cannon Companion.pdf, printed p.11

Code: `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:11`, `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:12`, `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:13`, `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:14`, `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:15`, `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:16`, `packs-src/sr3e-cc-melee/chainsaw.sr3e-melee-0101.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Book lists Chainsaw only in the Improvised Melee Weapons Table: Reach 1, Damage (STR + 2)M. Pack has Damage (STR+2)S. The book gives no Weight, Availability or Cost for it (pack: 4, 3/6hrs, 500 yen).

### gear/melee.md#19

Guide: | Fangs | CYB | 5 | -1 | (STR+1)L |  |  | 0¥ | M&M p.43 | Implanted fangs for biting; −1 Reach, and an extendable version hides better. |

> "Fangs .1 5 (STR +1)L 5,000� 4/48 hrs 1 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.43

Code: `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0119.json:11`, `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0119.json:12`, `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0119.json:13`, `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0119.json:14`, `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0119.json:15`, `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0119.json:16`, `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0119.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Cost: book 5,000 yen (Essence .1, 4/48 hrs), pack 0 yen with availability and weight blank (the price sits on the cyberware item). Conceal 5, Reach -1 (text: Fang attacks suffer a -1 Reach modifier) and (STR + 1)L agree.

### gear/melee.md#20

Guide: | Fangs | other | 9 | -1 | (STR+1)L |  |  | 0¥ | M&M p.43 | Implanted fangs for biting; −1 Reach, and an extendable version hides better. |

> "Extendable .1 -- 12,000� 4/48 hrs 1 Legal" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.43

Code: `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0120.json:11`, `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0120.json:12`, `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0120.json:13`, `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0120.json:14`, `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0120.json:15`, `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0120.json:16`, `packs-src/sr3e-mm-melee/fangs.sr3e-melee-0120.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Cost: book 8,000 yen (Essence .15, 5/48 hrs), pack 0 yen with availability and weight blank. Conceal 9, Reach -1 (text) and (STR + 1)L agree.

### gear/melee.md#22

Guide: | H.Razor | other |  | 0 | (STR)L |  |  | 0¥ | SR3 p.302 | A melee weapon. |

> "Improved Hand Razors 0 (STR + 2)L" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.122

Code: `packs-src/sr3e-sr3-melee/h-razor.sr3e-melee-0132.json:11`, `packs-src/sr3e-sr3-melee/h-razor.sr3e-melee-0132.json:12`, `packs-src/sr3e-sr3-melee/h-razor.sr3e-melee-0132.json:13`, `packs-src/sr3e-sr3-melee/h-razor.sr3e-melee-0132.json:14`, `packs-src/sr3e-sr3-melee/h-razor.sr3e-melee-0132.json:15`, `packs-src/sr3e-sr3-melee/h-razor.sr3e-melee-0132.json:16`, `packs-src/sr3e-sr3-melee/h-razor.sr3e-melee-0132.json:19`

Pack cites p.302 (Bodyware table: Hand Razors 4,500 yen, Essence .1, 3/72 hrs) but stores Cost 0 yen. Reach 0 and (STR)L agree with the Cyberware Weapons table on p.122, where this row actually sits.

### gear/melee.md#23

Guide: | Hand Blade | other |  | 0 | (STR+3)L |  |  | 0¥ | SR3 p.302 | A blade implanted in the side of the hand; retractable versions are common. |

> "Handblade 0 (STR + 3)L Visibility Impaired" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.122

Code: `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:11`, `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:12`, `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:13`, `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:14`, `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:15`, `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:16`, `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:19`

Pack cites p.302 (Bodyware table: Retractable Hand Blade 10,000 yen, 6/5 days) but stores Cost 0 yen, availability blank. Reach 0 and (STR + 3)L agree with the Cyberware Weapons table on p.122.

### gear/melee.md#24

Guide: | Hand Blade | other |  | 0 | (STR+3)L |  |  | 0¥ | SR3 p.302 | A blade implanted in the side of the hand; retractable versions are common. |

> "Handblade 0 (STR + 3)L Visibility Impaired" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.122

Code: `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:11`, `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:12`, `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:13`, `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:14`, `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:15`, `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:16`, `packs-src/sr3e-sr3-melee/hand-blade.sr3e-melee-0129.json:19`

Pack cites p.302 (Bodyware table: Retractable Hand Blade 10,000 yen, 6/5 days) but stores Cost 0 yen, availability blank. Reach 0 and (STR + 3)L agree with the Cyberware Weapons table on p.122.

### gear/melee.md#25

Guide: | Hand Razors | CYB |  | 0 | (STR)L |  |  | 0¥ | SR3 p.302 | Blades replacing the fingernails; the improved version hits harder, and a retractable set hides under the nail. |

> "Improved Hand Razors 0 (STR + 2)L" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.122

Code: `packs-src/sr3e-sr3-melee/hand-razors.sr3e-melee-0131.json:11`, `packs-src/sr3e-sr3-melee/hand-razors.sr3e-melee-0131.json:12`, `packs-src/sr3e-sr3-melee/hand-razors.sr3e-melee-0131.json:13`, `packs-src/sr3e-sr3-melee/hand-razors.sr3e-melee-0131.json:14`, `packs-src/sr3e-sr3-melee/hand-razors.sr3e-melee-0131.json:15`, `packs-src/sr3e-sr3-melee/hand-razors.sr3e-melee-0131.json:16`, `packs-src/sr3e-sr3-melee/hand-razors.sr3e-melee-0131.json:19`

Pack cites p.302 (Bodyware table: Hand Razors 4,500 yen, 3/72 hrs) but stores Cost 0 yen. Reach 0 and (STR)L agree with the Cyberware Weapons table on p.122.

### gear/melee.md#28

Guide: | Horn Implants | CYB | - | -1 | (STR)M |  |  | 0¥ | M&M p.43 | Implanted horns for butting; −1 Reach, and a retractable version hides better. |

> "Horns .25 8 (STR)M 16,000� 5/48 hrs 1 5P-N" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.43

Code: `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0139.json:11`, `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0139.json:12`, `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0139.json:13`, `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0139.json:14`, `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0139.json:15`, `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0139.json:16`, `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0139.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Cost: book 12,000 yen (Essence .1, 4/48 hrs), pack 0 yen with availability blank. Conceal -, Reach -1 (text: Horn attacks suffer a -1 Reach penalty) and (STR)M agree.

### gear/melee.md#29

Guide: | Horn Implants | other | 8 | -1 | (STR)M |  |  | 0¥ | M&M p.43 | Implanted horns for butting; −1 Reach, and a retractable version hides better. |

> "Retractable .05 -- 8S Stun 500� 4/48 hrs 2 4P-Q" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.43

Code: `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0140.json:11`, `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0140.json:12`, `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0140.json:13`, `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0140.json:14`, `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0140.json:15`, `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0140.json:16`, `packs-src/sr3e-mm-melee/horn-implants.sr3e-melee-0140.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Cost: book 16,000 yen (Essence .25, 5/48 hrs), pack 0 yen with availability blank. Conceal 8, Reach -1 (text) and (STR)M agree.

### gear/melee.md#44

Guide: | Oral Dart | CYB |  | 0 | DAM |  |  | 0¥ | M&M p.17 | Toxin darts in the roof of the mouth at hold-out range, fired with Oral Gun skill; reloading is a Biotech (4) job taking 10 turns. |

> "Oral Dart .25 SS Special 3,600� 6/1 wks 2 6P-Q" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.17

Code: `packs-src/sr3e-mm-melee/oral-dart.sr3e-melee-0145.json:11`, `packs-src/sr3e-mm-melee/oral-dart.sr3e-melee-0145.json:12`, `packs-src/sr3e-mm-melee/oral-dart.sr3e-melee-0145.json:13`, `packs-src/sr3e-mm-melee/oral-dart.sr3e-melee-0145.json:14`, `packs-src/sr3e-mm-melee/oral-dart.sr3e-melee-0145.json:15`, `packs-src/sr3e-mm-melee/oral-dart.sr3e-melee-0145.json:16`, `packs-src/sr3e-mm-melee/oral-dart.sr3e-melee-0145.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Damage: book Special, pack 'DAM'. Cost: book 3,600 yen (Essence .25, Ammo 3, SS, 6/1 wks), pack 0 yen. Conceal: book 10, pack blank.

### gear/melee.md#45

Guide: | Oral Gun | CYB |  | 0 | 4L |  |  | 0¥ | M&M p.17 | A hold-out pistol built into the mouth: 4 shots, Oral Gun skill. |

> "Oral Gun .4 SS 4L 5,600� 6/72 hrs 3 6P-Q" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.17

Code: `packs-src/sr3e-mm-melee/oral-gun.sr3e-melee-0146.json:11`, `packs-src/sr3e-mm-melee/oral-gun.sr3e-melee-0146.json:12`, `packs-src/sr3e-mm-melee/oral-gun.sr3e-melee-0146.json:13`, `packs-src/sr3e-mm-melee/oral-gun.sr3e-melee-0146.json:14`, `packs-src/sr3e-mm-melee/oral-gun.sr3e-melee-0146.json:15`, `packs-src/sr3e-mm-melee/oral-gun.sr3e-melee-0146.json:16`, `packs-src/sr3e-mm-melee/oral-gun.sr3e-melee-0146.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Cost: book 5,600 yen (Essence .4, Ammo 4, SS, 6/72 hrs), pack 0 yen. Conceal: book 9, pack blank. Damage 4L agrees.

### gear/melee.md#46

Guide: | Oral Slasher | CYB |  | 0 | 6M |  |  | 0¥ | M&M p.17 | An extending bladed baton in the tongue with 1 m reach, used with Oral Strike; it can hurt the user like a monofilament whip. |

> "Oral Slasher .25 -- 6M 10,500� 8/1 wk 2.5 6P-Q" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.17

Code: `packs-src/sr3e-mm-melee/oral-slasher.sr3e-melee-0147.json:11`, `packs-src/sr3e-mm-melee/oral-slasher.sr3e-melee-0147.json:12`, `packs-src/sr3e-mm-melee/oral-slasher.sr3e-melee-0147.json:13`, `packs-src/sr3e-mm-melee/oral-slasher.sr3e-melee-0147.json:14`, `packs-src/sr3e-mm-melee/oral-slasher.sr3e-melee-0147.json:15`, `packs-src/sr3e-mm-melee/oral-slasher.sr3e-melee-0147.json:16`, `packs-src/sr3e-mm-melee/oral-slasher.sr3e-melee-0147.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Cost: book 10,500 yen (Essence .25, 8/1 wk), pack 0 yen. Conceal: book 10, pack blank. Damage 6M agrees.

### gear/melee.md#50

Guide: | Razors(CYB) 1 | CYB |  | 0 | (STR+2)L |  |  | 0¥ | SR3 p.302 | A cyber-implant weapon: part of the body, cannot be dropped or disarmed. |

> "Improved Hand Razors 0 (STR + 2)L" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.122

Code: `packs-src/sr3e-sr3-melee/razors-cyb-1.sr3e-melee-0133.json:11`, `packs-src/sr3e-sr3-melee/razors-cyb-1.sr3e-melee-0133.json:12`, `packs-src/sr3e-sr3-melee/razors-cyb-1.sr3e-melee-0133.json:13`, `packs-src/sr3e-sr3-melee/razors-cyb-1.sr3e-melee-0133.json:14`, `packs-src/sr3e-sr3-melee/razors-cyb-1.sr3e-melee-0133.json:15`, `packs-src/sr3e-sr3-melee/razors-cyb-1.sr3e-melee-0133.json:16`, `packs-src/sr3e-sr3-melee/razors-cyb-1.sr3e-melee-0133.json:19`

Pack cites p.302 (Bodyware table: Improved Razors +8,500 yen, 6/72 hrs) but stores Cost 0 yen. Reach 0 and (STR + 2)L agree with the Cyberware Weapons table on p.122; the book name is Improved Hand Razors.

### gear/melee.md#51

Guide: | Retract. Climbing Claws | CYB |  | 0 | (STR-1)L |  |  | 0¥ | M&M p.31 | Retractable claws: −2 to Climbing and Clinging tests, and a (STR−1)L attack. |

> "Retractable Climbing Claws .3 10,000� 5/72 hrs 1.5 6P-N" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.32

Code: `packs-src/sr3e-mm-melee/retract-climbing-claws.sr3e-melee-0150.json:11`, `packs-src/sr3e-mm-melee/retract-climbing-claws.sr3e-melee-0150.json:12`, `packs-src/sr3e-mm-melee/retract-climbing-claws.sr3e-melee-0150.json:13`, `packs-src/sr3e-mm-melee/retract-climbing-claws.sr3e-melee-0150.json:14`, `packs-src/sr3e-mm-melee/retract-climbing-claws.sr3e-melee-0150.json:15`, `packs-src/sr3e-mm-melee/retract-climbing-claws.sr3e-melee-0150.json:16`, `packs-src/sr3e-mm-melee/retract-climbing-claws.sr3e-melee-0150.json:19`

Cost: book 10,000 yen (Essence .3, 5/72 hrs; table on p.32, text on p.31 gives (STR - 1)L), pack 0 yen with availability blank. Pack cites p.31; the cyberware table row is on p.32. Damage (STR-1)L agrees with the p.31 text.

### gear/melee.md#55

Guide: | Shock Hand | CYB | 5 | 0 | 8S Stun |  |  | 0¥ | M&M p.43 | Palm or knuckle pads doing 8S Stun; they recharge after 12 uses. |

> "Shock Hand Venom Sack (2 doses) --" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.43

Code: `packs-src/sr3e-mm-melee/shock-hand.sr3e-melee-0153.json:11`, `packs-src/sr3e-mm-melee/shock-hand.sr3e-melee-0153.json:12`, `packs-src/sr3e-mm-melee/shock-hand.sr3e-melee-0153.json:13`, `packs-src/sr3e-mm-melee/shock-hand.sr3e-melee-0153.json:15`, `packs-src/sr3e-mm-melee/shock-hand.sr3e-melee-0153.json:16`, `packs-src/sr3e-mm-melee/shock-hand.sr3e-melee-0153.json:17`, `packs-src/sr3e-mm-melee/shock-hand.sr3e-melee-0153.json:20`

Read from the page image (the OCR text row is scrambled or incomplete). Cost: book 1,300 yen (Essence .25, 6/4 days), pack 0 yen with availability blank. Conceal 5 and 8S Stun agree.

### gear/melee.md#58

Guide: | Spur | CYB |  | 0 | (STR)M |  |  | 0¥ | SR3 p.302 | A bone-anchored blade, or three small ones on the back of the hand. |

> "Spurs 0 (STR)M Characters may attack more than one opponent with" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.122

Code: `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0155.json:11`, `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0155.json:12`, `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0155.json:13`, `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0155.json:14`, `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0155.json:15`, `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0155.json:16`, `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0155.json:19`

Pack cites p.302 (Bodyware table: Spur 7,000 yen, 3/72 hrs) but stores Cost 0 yen. Reach 0 and (STR)M agree with the Cyberware Weapons table on p.122.

### gear/melee.md#59

Guide: | Spur | other |  | 0 | (STR)M |  |  | 0¥ | SR3 p.302 | A bone-anchored blade, or three small ones on the back of the hand. |

> "Spurs 0 (STR)M Characters may attack more than one opponent with" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.122

Code: `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0156.json:11`, `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0156.json:12`, `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0156.json:13`, `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0156.json:14`, `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0156.json:15`, `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0156.json:16`, `packs-src/sr3e-sr3-melee/spur.sr3e-melee-0156.json:19`

Pack cites p.302 (Bodyware table: Retractable Spur 11,500 yen, 5/72 hrs) but stores Cost 0 yen. Reach 0 and (STR)M agree with the Cyberware Weapons table on p.122.

### gear/melee.md#67

Guide: | Venom Sack | CYB |  | 0 | (STR)M |  |  | 0¥ | M&M p.42 | A 2-dose reservoir that coats a cyber blade or dart; one dose a hit, refilled with Biotech (6). |

> "result of 1 or 6, the reservoirs begin to leak. The owner suffers VENOM SACK" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.42

Code: `packs-src/sr3e-mm-melee/venom-sack.sr3e-melee-0164.json:11`, `packs-src/sr3e-mm-melee/venom-sack.sr3e-melee-0164.json:12`, `packs-src/sr3e-mm-melee/venom-sack.sr3e-melee-0164.json:13`, `packs-src/sr3e-mm-melee/venom-sack.sr3e-melee-0164.json:14`, `packs-src/sr3e-mm-melee/venom-sack.sr3e-melee-0164.json:15`, `packs-src/sr3e-mm-melee/venom-sack.sr3e-melee-0164.json:16`, `packs-src/sr3e-mm-melee/venom-sack.sr3e-melee-0164.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Damage: book shows a dash, pack (STR)M. Cost: book 500 yen (Essence .05, 4/48 hrs; 2 doses), pack 0 yen.

### gear/programs-defragged.md#7

Guide: | Attack | Combat | Program | 0 | 0 | Matrix Defragged p.30 | A Matrix Defragged program — Combat program, effect: Damage, used with the "Attack an Icon" prompt, multiplier 0. |

> "Combat � Multiplier Varies � Operational Attack programs are Operational combat programs designed to inflict" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.30

Code: `packs-src/sr3e-mdf-programs/attack.sr3e-prog-0004.json:14`, `packs-src/sr3e-mdf-programs/attack.sr3e-prog-0004.json:19`, `packs-src/sr3e-mdf-programs/attack.sr3e-prog-0004.json:15`, `packs-src/sr3e-mdf-programs/attack.sr3e-prog-0004.json:18`

Guide/pack differs from the book: the guide row (from the pack) gives multiplier 0 and Rating/Size 0, but the book gives no single multiplier: Multiplier "Varies", x2/x3/x4/x5 for Light/Moderate/Severe/Deadly Overload (MDF p.30). MDF printed p.30 = PDF p.30. Multiplier varies, not Degradable, category Combat checked against the entry; the prompt and effect in the guide summary agree with the entry text. Rating and Size (Mp) 0 are template placeholders (Size = Rating² × multiplier, MDF p.33).

### gear/projectiles.md#13

Guide: | IPE Concussion Grenade | GR | 6 | 0 | 16M Stun | .5 | 8/1wk | 70¥ | CC p.41 | An Ares version of the core grenade with a bigger blast. |

> "Concussion 5 15S 8/ 1 wk 60� 2" — Shadowrun 3e - Cannon Companion.pdf, printed p.41

Code: `packs-src/sr3e-cc-projectiles/ipe-concussion-grenade.sr3e-projectile-0052.json:11`, `packs-src/sr3e-cc-projectiles/ipe-concussion-grenade.sr3e-projectile-0052.json:13`, `packs-src/sr3e-cc-projectiles/ipe-concussion-grenade.sr3e-projectile-0052.json:12`, `packs-src/sr3e-cc-projectiles/ipe-concussion-grenade.sr3e-projectile-0052.json:14`, `packs-src/sr3e-cc-projectiles/ipe-concussion-grenade.sr3e-projectile-0052.json:15`, `packs-src/sr3e-cc-projectiles/ipe-concussion-grenade.sr3e-projectile-0052.json:16`, `packs-src/sr3e-cc-projectiles/ipe-concussion-grenade.sr3e-projectile-0052.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Concealability: book 5, pack 6. Damage 16M Stun, weight .5, 8/1 wk and 70 yen agree.

### gear/projectiles.md#14

Guide: | IPE Defensive AP Grenade | GR | 6 | 0 | 15D(f) | .5 | 8/1wk | 60¥ | CC p.41 | An Ares version of the core grenade with a bigger blast. |

> "Defensive 5 15S .25 8/ 1 wk 60� 2 Legal" — Shadowrun 3e - Cannon Companion.pdf, printed p.41

Code: `packs-src/sr3e-cc-projectiles/ipe-defensive-ap-grenade.sr3e-projectile-0053.json:11`, `packs-src/sr3e-cc-projectiles/ipe-defensive-ap-grenade.sr3e-projectile-0053.json:13`, `packs-src/sr3e-cc-projectiles/ipe-defensive-ap-grenade.sr3e-projectile-0053.json:12`, `packs-src/sr3e-cc-projectiles/ipe-defensive-ap-grenade.sr3e-projectile-0053.json:15`, `packs-src/sr3e-cc-projectiles/ipe-defensive-ap-grenade.sr3e-projectile-0053.json:16`, `packs-src/sr3e-cc-projectiles/ipe-defensive-ap-grenade.sr3e-projectile-0053.json:17`, `packs-src/sr3e-cc-projectiles/ipe-defensive-ap-grenade.sr3e-projectile-0053.json:20`

Read from the page image (the OCR text row is scrambled or incomplete). Concealability: book 5, pack 6. Book Damage for IPE Defensive is 15S (AP models use the flechette ammunition rules); pack 15D(f) is that derived AP value. Weight .5, 8/1 wk and 60 yen agree.

### gear/projectiles.md#15

Guide: | IPE Defensive HE Grenade | GR | 6 | 0 | 15S | .5 | 8/1wk | 60¥ | CC p.41 | An Ares version of the core grenade with a bigger blast. |

> "Defensive 5 15S .25 8/ 1 wk 60� 2 Legal" — Shadowrun 3e - Cannon Companion.pdf, printed p.41

Code: `packs-src/sr3e-cc-projectiles/ipe-defensive-he-grenade.sr3e-projectile-0054.json:11`, `packs-src/sr3e-cc-projectiles/ipe-defensive-he-grenade.sr3e-projectile-0054.json:13`, `packs-src/sr3e-cc-projectiles/ipe-defensive-he-grenade.sr3e-projectile-0054.json:12`, `packs-src/sr3e-cc-projectiles/ipe-defensive-he-grenade.sr3e-projectile-0054.json:14`, `packs-src/sr3e-cc-projectiles/ipe-defensive-he-grenade.sr3e-projectile-0054.json:15`, `packs-src/sr3e-cc-projectiles/ipe-defensive-he-grenade.sr3e-projectile-0054.json:16`, `packs-src/sr3e-cc-projectiles/ipe-defensive-he-grenade.sr3e-projectile-0054.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Concealability: book 5, pack 6. Damage 15S, weight .5, 8/1 wk and 60 yen agree.

### gear/projectiles.md#16

Guide: | IPE Offensive AP Grenade | GR | 6 | 0 | 15D(f) | .5 | 8/1wk | 60¥ | CC p.41 | An Ares version of the core grenade with a bigger blast. |

> "Offensive 5 10/2 wks 80� 3" — Shadowrun 3e - Cannon Companion.pdf, printed p.41

Code: `packs-src/sr3e-cc-projectiles/ipe-offensive-ap-grenade.sr3e-projectile-0055.json:11`, `packs-src/sr3e-cc-projectiles/ipe-offensive-ap-grenade.sr3e-projectile-0055.json:13`, `packs-src/sr3e-cc-projectiles/ipe-offensive-ap-grenade.sr3e-projectile-0055.json:12`, `packs-src/sr3e-cc-projectiles/ipe-offensive-ap-grenade.sr3e-projectile-0055.json:15`, `packs-src/sr3e-cc-projectiles/ipe-offensive-ap-grenade.sr3e-projectile-0055.json:16`, `packs-src/sr3e-cc-projectiles/ipe-offensive-ap-grenade.sr3e-projectile-0055.json:17`, `packs-src/sr3e-cc-projectiles/ipe-offensive-ap-grenade.sr3e-projectile-0055.json:20`

Read from the page image (the OCR text row is scrambled or incomplete). Concealability: book 5, pack 6. Book Damage for IPE Offensive is 15S (AP models use the flechette ammunition rules); pack 15D(f) is that derived AP value. Weight .5, 8/1 wk and 60 yen agree.

### gear/projectiles.md#17

Guide: | IPE Offensive HE Grenade | GR | 6 | 0 | 15S | .5 | 8/1wk | 60¥ | CC p.41 | An Ares version of the core grenade with a bigger blast. |

> "Offensive 5 10/2 wks 80� 3" — Shadowrun 3e - Cannon Companion.pdf, printed p.41

Code: `packs-src/sr3e-cc-projectiles/ipe-offensive-he-grenade.sr3e-projectile-0056.json:11`, `packs-src/sr3e-cc-projectiles/ipe-offensive-he-grenade.sr3e-projectile-0056.json:13`, `packs-src/sr3e-cc-projectiles/ipe-offensive-he-grenade.sr3e-projectile-0056.json:12`, `packs-src/sr3e-cc-projectiles/ipe-offensive-he-grenade.sr3e-projectile-0056.json:14`, `packs-src/sr3e-cc-projectiles/ipe-offensive-he-grenade.sr3e-projectile-0056.json:15`, `packs-src/sr3e-cc-projectiles/ipe-offensive-he-grenade.sr3e-projectile-0056.json:16`, `packs-src/sr3e-cc-projectiles/ipe-offensive-he-grenade.sr3e-projectile-0056.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Concealability: book 5, pack 6. Damage 15S, weight .5, 8/1 wk and 60 yen agree.

### gear/projectiles.md#38

Guide: | Sling Shot | SH | 8 | 2 | 3L Stun | .5 | 2/12hrs | 5¥ | CC p.13 | A sling or shuriken-style thrown or slung weapon. |

> "Slingshot 8 1 + (STRMin + 2)LStun .5 2/12 hrs 5� x STR Min 1" — Shadowrun 3e - Cannon Companion.pdf, printed p.13

Code: `packs-src/sr3e-cc-projectiles/sling-shot.sr3e-projectile-0031.json:11`, `packs-src/sr3e-cc-projectiles/sling-shot.sr3e-projectile-0031.json:13`, `packs-src/sr3e-cc-projectiles/sling-shot.sr3e-projectile-0031.json:12`, `packs-src/sr3e-cc-projectiles/sling-shot.sr3e-projectile-0031.json:14`, `packs-src/sr3e-cc-projectiles/sling-shot.sr3e-projectile-0031.json:15`, `packs-src/sr3e-cc-projectiles/sling-shot.sr3e-projectile-0031.json:16`, `packs-src/sr3e-cc-projectiles/sling-shot.sr3e-projectile-0031.json:19`

Read from the page image (the OCR text row is scrambled or incomplete). Damage 3L Stun and cost 5 yen are the STR Min 1 values of the book's formula (damage (STR Min + 2)L Stun, 5 yen x STR Min, STR Min 1+), but the row stores Str Min 2 (as does the next row, 4L Stun, 10 yen).

### gear/vehicle-mods.md#6

Guide: | Ablative Armor (Vehicle) | 1 | 0 | Body*100kg | Vehicle Facility | 6 hrs/no test needed | 8/14days | 700¥ | R3 p.131 | Armor +2 a level, up to the vehicle's Body; levels are shot away as it is hit. |

> "r.uts Cost: 700� (Level I ). 1.6<X>� (Level 2), 2,500� (level 3) r ..rts A.....IIAblllty (SI):" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.131

Code: `packs-src/sr3e-r3-vehicle-mods/ablative-armor-vehicle.sr3e-vehiclemod-0068.json:5`, `packs-src/sr3e-r3-vehicle-mods/ablative-armor-vehicle.sr3e-vehiclemod-0068.json:9`, `packs-src/sr3e-r3-vehicle-mods/ablative-armor-vehicle.sr3e-vehiclemod-0068.json:10`, `packs-src/sr3e-r3-vehicle-mods/ablative-armor-vehicle.sr3e-vehiclemod-0068.json:12`, `packs-src/sr3e-r3-vehicle-mods/ablative-armor-vehicle.sr3e-vehiclemod-0068.json:13`, `packs-src/sr3e-r3-vehicle-mods/ablative-armor-vehicle.sr3e-vehiclemod-0068.json:14`, `packs-src/sr3e-r3-vehicle-mods/ablative-armor-vehicle.sr3e-vehiclemod-0068.json:15`, `packs-src/sr3e-r3-vehicle-mods/ablative-armor-vehicle.sr3e-vehiclemod-0068.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Time: book "6 hrs/Appropriate Vehicle B/R (4)", pack "6 hrs/no test needed". Cost 700¥ (level 1), 8/14 days, load Body x 100 kg agree.

### gear/vehicle-mods.md#8

Guide: | Adjusted Controls(Dwarf) (Vehicle) |  | 0 |  | 40 hrs/Vehicle B/R(4) | Vehicle Facility | 3/72hrs | 2,500¥ | R3 p.127 | Controls sized for a dwarf, troll or other: anyone on the wrong-size controls takes +3 to driving tests (not when rigged). |

> "Design Cost: 25 (Dwarf). 35 (TroU), 30 (Othe:r) Customlutlon Spe:c1Hutlons" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.127

Code: `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-dwarf-vehicle.sr3e-vehiclemod-0007.json:5`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-dwarf-vehicle.sr3e-vehiclemod-0007.json:9`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-dwarf-vehicle.sr3e-vehiclemod-0007.json:10`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-dwarf-vehicle.sr3e-vehiclemod-0007.json:12`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-dwarf-vehicle.sr3e-vehiclemod-0007.json:13`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-dwarf-vehicle.sr3e-vehiclemod-0007.json:14`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-dwarf-vehicle.sr3e-vehiclemod-0007.json:15`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-dwarf-vehicle.sr3e-vehiclemod-0007.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Cost and Avail agree (Dwarf 2,500, Troll 3,500, Other 3,000, 3/72 hrs) but the pack's Install and Time columns are swapped: Install holds "40 hrs/Vehicle B/R(4)" and Time holds "Vehicle Facility"; the book gives Equipment "Vehicle facility", base time "40 hrs/Appropriate Vehicle B/R (4)".

### gear/vehicle-mods.md#9

Guide: | Adjusted Controls(Other) (Vehicle) |  | 0 |  | 40 hrs/Vehicle B/R(4) | Vehicle Facility | 3/72hrs | 3,000¥ | R3 p.127 | Controls sized for a dwarf, troll or other: anyone on the wrong-size controls takes +3 to driving tests (not when rigged). |

> "Design Cost: 25 (Dwarf). 35 (TroU), 30 (Othe:r) Customlutlon Spe:c1Hutlons" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.127

Code: `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-other-vehicle.sr3e-vehiclemod-0009.json:5`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-other-vehicle.sr3e-vehiclemod-0009.json:9`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-other-vehicle.sr3e-vehiclemod-0009.json:10`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-other-vehicle.sr3e-vehiclemod-0009.json:12`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-other-vehicle.sr3e-vehiclemod-0009.json:13`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-other-vehicle.sr3e-vehiclemod-0009.json:14`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-other-vehicle.sr3e-vehiclemod-0009.json:15`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-other-vehicle.sr3e-vehiclemod-0009.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Cost and Avail agree (Dwarf 2,500, Troll 3,500, Other 3,000, 3/72 hrs) but the pack's Install and Time columns are swapped: Install holds "40 hrs/Vehicle B/R(4)" and Time holds "Vehicle Facility"; the book gives Equipment "Vehicle facility", base time "40 hrs/Appropriate Vehicle B/R (4)".

### gear/vehicle-mods.md#10

Guide: | Adjusted Controls(Troll) (Vehicle) |  | 0 |  | 40 hrs/Vehicle B/R(4) | Vehicle Facility | 3/72hrs | 3,500¥ | R3 p.127 | Controls sized for a dwarf, troll or other: anyone on the wrong-size controls takes +3 to driving tests (not when rigged). |

> "Design Cost: 25 (Dwarf). 35 (TroU), 30 (Othe:r) Customlutlon Spe:c1Hutlons" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.127

Code: `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-troll-vehicle.sr3e-vehiclemod-0008.json:5`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-troll-vehicle.sr3e-vehiclemod-0008.json:9`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-troll-vehicle.sr3e-vehiclemod-0008.json:10`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-troll-vehicle.sr3e-vehiclemod-0008.json:12`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-troll-vehicle.sr3e-vehiclemod-0008.json:13`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-troll-vehicle.sr3e-vehiclemod-0008.json:14`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-troll-vehicle.sr3e-vehiclemod-0008.json:15`, `packs-src/sr3e-r3-vehicle-mods/adjusted-controls-troll-vehicle.sr3e-vehiclemod-0008.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Cost and Avail agree (Dwarf 2,500, Troll 3,500, Other 3,000, 3/72 hrs) but the pack's Install and Time columns are swapped: Install holds "40 hrs/Vehicle B/R(4)" and Time holds "Vehicle Facility"; the book gives Equipment "Vehicle facility", base time "40 hrs/Appropriate Vehicle B/R (4)".

### gear/vehicle-mods.md#20

Guide: | Bench Seat (Vehicle) |  | 6 | 100kg | Vehicle Shop | 4 hrs/Vehicle B/R(4) | 3/48hrs | 750¥ | R3 p.153 | Seats two (three squeezed). |

> "and large. The Sidec.lr Table shows the COStS of adding a side� c..lr to a vehicle. TIle c..lrgo capacity lOr each sldeu.r does not inciude seat �" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.154

Code: `packs-src/sr3e-r3-vehicle-mods/bench-seat-vehicle.sr3e-vehiclemod-0239.json:5`, `packs-src/sr3e-r3-vehicle-mods/bench-seat-vehicle.sr3e-vehiclemod-0239.json:9`, `packs-src/sr3e-r3-vehicle-mods/bench-seat-vehicle.sr3e-vehiclemod-0239.json:10`, `packs-src/sr3e-r3-vehicle-mods/bench-seat-vehicle.sr3e-vehiclemod-0239.json:12`, `packs-src/sr3e-r3-vehicle-mods/bench-seat-vehicle.sr3e-vehiclemod-0239.json:13`, `packs-src/sr3e-r3-vehicle-mods/bench-seat-vehicle.sr3e-vehiclemod-0239.json:14`, `packs-src/sr3e-r3-vehicle-mods/bench-seat-vehicle.sr3e-vehiclemod-0239.json:15`, `packs-src/sr3e-r3-vehicle-mods/bench-seat-vehicle.sr3e-vehiclemod-0239.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Equipment: book "Vehicle facility", pack "Vehicle Shop". Load: book 150 kg for a standard/folding bench seat, pack 100 kg. Cost 750¥, 3/48 hrs, 4 hrs, CF 6 agree.

### gear/vehicle-mods.md#21

Guide: | Bike Gyro-Stabilization Gear (Vehicle) |  | 0 | 5kg | Vehicle Facility | 48 hrs/Bike B/R(5) | 6/10days | 125¥ | R3 p.129 | Lets a motorbike balance itself — needed for remote control and Autonav 2+. |

> "Drtve-b y-Wl re Systems Equipment Req 'd: Vehicle facility" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.129

Code: `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:5`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:9`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:10`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:12`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:13`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:14`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:15`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Cost: book "Vehicle's original cost x 0.25" (a formula), pack a flat 125¥. Avail 6/10 days, 48 hrs/Bike B/R(5), 5 kg agree.

### gear/vehicle-mods.md#22

Guide: | Bike Gyro-Stabilization Gear (Vehicle) |  | 0 | 5kg | Vehicle Facility | 48 hrs/Bike B/R(5) | 6/10days | 125¥ | R3 p.129 | Lets a motorbike balance itself — needed for remote control and Autonav 2+. |

> "Drtve-b y-Wl re Systems Equipment Req 'd: Vehicle facility" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.129

Code: `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:5`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:9`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:10`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:12`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:13`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:14`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:15`, `packs-src/sr3e-r3-vehicle-mods/bike-gyro-stabilization-gear-vehicle.sr3e-vehiclemod-0038.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Cost: book "Vehicle's original cost x 0.25" (a formula), pack a flat 125¥. Avail 6/10 days, 48 hrs/Bike B/R(5), 5 kg agree.

### gear/vehicle-mods.md#23

Guide: | Bucket Seat (Vehicle) |  | 6 | 100kg | Vehicle Shop | 4 hrs/Vehicle B/R(4) | 3/48hrs | 700¥ | R3 p.153 | One seat. |

> "adjusting the perlOrm.lnce of the vehicle to compensate lOr the example, a small sidecar can accommodate one bucket seat ." — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.154

Code: `packs-src/sr3e-r3-vehicle-mods/bucket-seat-vehicle.sr3e-vehiclemod-0241.json:5`, `packs-src/sr3e-r3-vehicle-mods/bucket-seat-vehicle.sr3e-vehiclemod-0241.json:9`, `packs-src/sr3e-r3-vehicle-mods/bucket-seat-vehicle.sr3e-vehiclemod-0241.json:10`, `packs-src/sr3e-r3-vehicle-mods/bucket-seat-vehicle.sr3e-vehiclemod-0241.json:12`, `packs-src/sr3e-r3-vehicle-mods/bucket-seat-vehicle.sr3e-vehiclemod-0241.json:13`, `packs-src/sr3e-r3-vehicle-mods/bucket-seat-vehicle.sr3e-vehiclemod-0241.json:14`, `packs-src/sr3e-r3-vehicle-mods/bucket-seat-vehicle.sr3e-vehiclemod-0241.json:15`, `packs-src/sr3e-r3-vehicle-mods/bucket-seat-vehicle.sr3e-vehiclemod-0241.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Equipment: book "Vehicle facility", pack "Vehicle Shop". Cost 700¥, 3/48 hrs, 4 hrs, CF 6, load 100 kg agree.

### gear/vehicle-mods.md#24

Guide: | Concealed Armor (Vehicle) | 1 | 3 | Body^2*5kg | Vehicle Facility | 8 hrs/Vehicle B/R(1) | 8/21days | 2,000¥ | R3 p.132 | Armor hidden in the interior: +1 a point, +1 Handling per 6 points; takes cargo space; not with standard vehicle armor. |

> "DeSign Cost: 250 points CF Consumed: 2 LOAd Reduction: Body II SO kg" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.134

Code: `packs-src/sr3e-r3-vehicle-mods/concealed-armor-vehicle.sr3e-vehiclemod-0056.json:5`, `packs-src/sr3e-r3-vehicle-mods/concealed-armor-vehicle.sr3e-vehiclemod-0056.json:9`, `packs-src/sr3e-r3-vehicle-mods/concealed-armor-vehicle.sr3e-vehiclemod-0056.json:10`, `packs-src/sr3e-r3-vehicle-mods/concealed-armor-vehicle.sr3e-vehiclemod-0056.json:12`, `packs-src/sr3e-r3-vehicle-mods/concealed-armor-vehicle.sr3e-vehiclemod-0056.json:13`, `packs-src/sr3e-r3-vehicle-mods/concealed-armor-vehicle.sr3e-vehiclemod-0056.json:14`, `packs-src/sr3e-r3-vehicle-mods/concealed-armor-vehicle.sr3e-vehiclemod-0056.json:15`, `packs-src/sr3e-r3-vehicle-mods/concealed-armor-vehicle.sr3e-vehiclemod-0056.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Time: book "Armor value x 8 hrs/Appropriate Vehicle B/R" (TN armor ÷ 3), pack "8 hrs/Vehicle B/R(1)". Cost 2,000¥ per point, 8/21 days, 3 CF per point, load Body^2 x 5 agree.

### gear/vehicle-mods.md#36

Guide: | Ejection Seat(Reinforced) (Vehicle) |  | 7 | 250kg | Vehicle Facility | 16 hrs/Vehicle B/R(4) | 5/10days | 6,000¥ | R3 p.150 | A bucket seat with a rocket and parasail; the reinforced one is for big metahumans. |

> "ate costs for reinforced elecdon seats. Deslsn SpeclHu.tlons Dulgn Cost: 35 (Standard). 70 (Reinforced)" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.151

Code: `packs-src/sr3e-r3-vehicle-mods/ejection-seat-reinforced-vehicle.sr3e-vehiclemod-0258.json:5`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-reinforced-vehicle.sr3e-vehiclemod-0258.json:9`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-reinforced-vehicle.sr3e-vehiclemod-0258.json:10`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-reinforced-vehicle.sr3e-vehiclemod-0258.json:12`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-reinforced-vehicle.sr3e-vehiclemod-0258.json:13`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-reinforced-vehicle.sr3e-vehiclemod-0258.json:14`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-reinforced-vehicle.sr3e-vehiclemod-0258.json:15`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-reinforced-vehicle.sr3e-vehiclemod-0258.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Pack bookPage says R3 p.150; the ejection bucket seat entry and its costs are on printed p.151. Figures agree: 3,000¥/6,000¥, 5/10 days, 16 hrs/Vehicle B/R(4), CF 7, load 110/250 kg.

### gear/vehicle-mods.md#37

Guide: | Ejection Seat(Standard) (Vehicle) |  | 7 | 110kg | Vehicle Facility | 16 hrs/Vehicle B/R(4) | 5/10days | 3,000¥ | R3 p.150 | A bucket seat with a rocket and parasail; the reinforced one is for big metahumans. |

> "ate costs for reinforced elecdon seats. Deslsn SpeclHu.tlons Dulgn Cost: 35 (Standard). 70 (Reinforced)" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.151

Code: `packs-src/sr3e-r3-vehicle-mods/ejection-seat-standard-vehicle.sr3e-vehiclemod-0257.json:5`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-standard-vehicle.sr3e-vehiclemod-0257.json:9`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-standard-vehicle.sr3e-vehiclemod-0257.json:10`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-standard-vehicle.sr3e-vehiclemod-0257.json:12`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-standard-vehicle.sr3e-vehiclemod-0257.json:13`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-standard-vehicle.sr3e-vehiclemod-0257.json:14`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-standard-vehicle.sr3e-vehiclemod-0257.json:15`, `packs-src/sr3e-r3-vehicle-mods/ejection-seat-standard-vehicle.sr3e-vehiclemod-0257.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Pack bookPage says R3 p.150; the ejection bucket seat entry and its costs are on printed p.151. Figures agree: 3,000¥/6,000¥, 5/10 days, 16 hrs/Vehicle B/R(4), CF 7, load 110/250 kg.

### gear/vehicle-mods.md#43

Guide: | External Missile Mount (Vehicle) |  | 0 | weight of the missiles | Vehicle Facility | 8 hrs/Vehicle B/R(4) | 10/60days | 1,500¥ | R3 p.138 | Carries up to Body missiles outside; Signature −1. |

> "M.u: R"ting/lmprovement: Body of vehicle (External); B.ue Tlme/Sklll Test; 480 hrs/ [Iec.tronlcs (B/ R) (8 )" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.138

Code: `packs-src/sr3e-r3-vehicle-mods/external-missile-mount-vehicle.sr3e-vehiclemod-0101.json:5`, `packs-src/sr3e-r3-vehicle-mods/external-missile-mount-vehicle.sr3e-vehiclemod-0101.json:9`, `packs-src/sr3e-r3-vehicle-mods/external-missile-mount-vehicle.sr3e-vehiclemod-0101.json:10`, `packs-src/sr3e-r3-vehicle-mods/external-missile-mount-vehicle.sr3e-vehiclemod-0101.json:12`, `packs-src/sr3e-r3-vehicle-mods/external-missile-mount-vehicle.sr3e-vehiclemod-0101.json:13`, `packs-src/sr3e-r3-vehicle-mods/external-missile-mount-vehicle.sr3e-vehiclemod-0101.json:14`, `packs-src/sr3e-r3-vehicle-mods/external-missile-mount-vehicle.sr3e-vehiclemod-0101.json:15`, `packs-src/sr3e-r3-vehicle-mods/external-missile-mount-vehicle.sr3e-vehiclemod-0101.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Equipment: book "Aircraft facility", pack "Vehicle Facility". Cost (1,500¥ external, 5,000¥ internal per CF), 10/60 days, 8 hrs/Vehicle B/R(4) agree.

### gear/vehicle-mods.md#46

Guide: | Folding Bench Seat (Vehicle) |  | 6 | 100kg | Vehicle Shop | 4 hrs/Vehicle B/R(4) | 3/48hrs | 750¥ | R3 p.153 | A bench that folds away for 4 CF of cargo. |

> "and large. The Sidec.lr Table shows the COStS of adding a side� c..lr to a vehicle. TIle c..lrgo capacity lOr each sldeu.r does not inciude seat �" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.154

Code: `packs-src/sr3e-r3-vehicle-mods/folding-bench-seat-vehicle.sr3e-vehiclemod-0240.json:5`, `packs-src/sr3e-r3-vehicle-mods/folding-bench-seat-vehicle.sr3e-vehiclemod-0240.json:9`, `packs-src/sr3e-r3-vehicle-mods/folding-bench-seat-vehicle.sr3e-vehiclemod-0240.json:10`, `packs-src/sr3e-r3-vehicle-mods/folding-bench-seat-vehicle.sr3e-vehiclemod-0240.json:12`, `packs-src/sr3e-r3-vehicle-mods/folding-bench-seat-vehicle.sr3e-vehiclemod-0240.json:13`, `packs-src/sr3e-r3-vehicle-mods/folding-bench-seat-vehicle.sr3e-vehiclemod-0240.json:14`, `packs-src/sr3e-r3-vehicle-mods/folding-bench-seat-vehicle.sr3e-vehiclemod-0240.json:15`, `packs-src/sr3e-r3-vehicle-mods/folding-bench-seat-vehicle.sr3e-vehiclemod-0240.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Equipment: book "Vehicle facility", pack "Vehicle Shop". Load: book 150 kg for a standard/folding bench seat, pack 100 kg. Cost 750¥, 3/48 hrs, 4 hrs, CF 6 agree.

### gear/vehicle-mods.md#55

Guide: | Internal Missile Mount (Vehicle) |  | 5 | weight of the missiles | Vehicle Facility | 8 hrs/Vehicle B/R(4) | 10/60days | 5,000¥ | R3 p.138 | Missiles carried inside, armoured; a Complex Action to arm (Signature −1 while armed). |

> "Design Cost; 0 points M.u: R"ting/lmprovement: Body of vehicle (External);" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.138

Code: `packs-src/sr3e-r3-vehicle-mods/internal-missile-mount-vehicle.sr3e-vehiclemod-0102.json:5`, `packs-src/sr3e-r3-vehicle-mods/internal-missile-mount-vehicle.sr3e-vehiclemod-0102.json:9`, `packs-src/sr3e-r3-vehicle-mods/internal-missile-mount-vehicle.sr3e-vehiclemod-0102.json:10`, `packs-src/sr3e-r3-vehicle-mods/internal-missile-mount-vehicle.sr3e-vehiclemod-0102.json:12`, `packs-src/sr3e-r3-vehicle-mods/internal-missile-mount-vehicle.sr3e-vehiclemod-0102.json:13`, `packs-src/sr3e-r3-vehicle-mods/internal-missile-mount-vehicle.sr3e-vehiclemod-0102.json:14`, `packs-src/sr3e-r3-vehicle-mods/internal-missile-mount-vehicle.sr3e-vehiclemod-0102.json:15`, `packs-src/sr3e-r3-vehicle-mods/internal-missile-mount-vehicle.sr3e-vehiclemod-0102.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Equipment: book "Aircraft facility", pack "Vehicle Facility". Cost (1,500¥ external, 5,000¥ internal per CF), 10/60 days, 8 hrs/Vehicle B/R(4) agree.

### gear/vehicle-mods.md#70

Guide: | Mini-Turret (Vehicle) |  | 7 | 25kg | Vehicle Facility | 72 hrs/Vehicle B/R(4) | GM | 5,000¥ | SR3 p.312 · R3 p.139 | A turret: an armoured, rotating weapon mount (a gunner inside, or remote for the "Remote" kinds). |

> "turrets with the following formula: Turret Cost ... 400 _ Availability Target Number. Turret COSt + 180 ... days required" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.141
> "Mini-turret 7 0 7,500� 3 3P-V -1/2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.312

Code: `packs-src/sr3e-sr3-vehicle-mods/mini-turret-vehicle.sr3e-vehiclemod-0106.json:5`, `packs-src/sr3e-sr3-vehicle-mods/mini-turret-vehicle.sr3e-vehiclemod-0106.json:9`, `packs-src/sr3e-sr3-vehicle-mods/mini-turret-vehicle.sr3e-vehiclemod-0106.json:10`, `packs-src/sr3e-sr3-vehicle-mods/mini-turret-vehicle.sr3e-vehiclemod-0106.json:12`, `packs-src/sr3e-sr3-vehicle-mods/mini-turret-vehicle.sr3e-vehiclemod-0106.json:13`, `packs-src/sr3e-sr3-vehicle-mods/mini-turret-vehicle.sr3e-vehiclemod-0106.json:14`, `packs-src/sr3e-sr3-vehicle-mods/mini-turret-vehicle.sr3e-vehiclemod-0106.json:15`, `packs-src/sr3e-sr3-vehicle-mods/mini-turret-vehicle.sr3e-vehiclemod-0106.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). SR3 p.312 table: Mini-turret CF 6, 25 kg, 12/30 days, 5,000¥; pack CF 7 (the R3 p.141 customization CF), Avail GM. R3 p.141: 5,000¥, CF 7, 25 kg agree.

### gear/vehicle-mods.md#77

Guide: | Photovoltaic Chameleon Paint (Vehicle) |  | 0 |  | Vehicle Shop | 72 hrs/Electronics(6) | 6/14days | 5,000¥ | R3 p.152 | Changes colour and pattern on command (a Complex Action at least). |

> "Deslsn Cost: SO points Cusromludon Speclfludons" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.153

Code: `packs-src/sr3e-r3-vehicle-mods/photovoltaic-chameleon-paint-vehicle.sr3e-vehiclemod-0260.json:5`, `packs-src/sr3e-r3-vehicle-mods/photovoltaic-chameleon-paint-vehicle.sr3e-vehiclemod-0260.json:9`, `packs-src/sr3e-r3-vehicle-mods/photovoltaic-chameleon-paint-vehicle.sr3e-vehiclemod-0260.json:10`, `packs-src/sr3e-r3-vehicle-mods/photovoltaic-chameleon-paint-vehicle.sr3e-vehiclemod-0260.json:12`, `packs-src/sr3e-r3-vehicle-mods/photovoltaic-chameleon-paint-vehicle.sr3e-vehiclemod-0260.json:13`, `packs-src/sr3e-r3-vehicle-mods/photovoltaic-chameleon-paint-vehicle.sr3e-vehiclemod-0260.json:14`, `packs-src/sr3e-r3-vehicle-mods/photovoltaic-chameleon-paint-vehicle.sr3e-vehiclemod-0260.json:15`, `packs-src/sr3e-r3-vehicle-mods/photovoltaic-chameleon-paint-vehicle.sr3e-vehiclemod-0260.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Pack bookPage says R3 p.152; photovoltaic chameleon paint is on printed p.153. Figures agree: 5,000¥, 6/14 days, Vehicle shop, 72 hrs/Electronics (6).

### gear/vehicle-mods.md#81

Guide: | Power Amplifier (Vehicle) | 1 | 1 | 1kg | Vehicle Shop | 8 hrs/Electronics B/R(4) | 1/12hrs | 250¥ | R3 p.146 | Raises the Flux of sensors, ECM, ECCM or a remote-control deck (to 10). |

> "Deslsn Cost: 250 points Cf Consumed : I CF LOAd Red ucdon: 5 kg" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.147

Code: `packs-src/sr3e-r3-vehicle-mods/power-amplifier-vehicle.sr3e-vehiclemod-0181.json:5`, `packs-src/sr3e-r3-vehicle-mods/power-amplifier-vehicle.sr3e-vehiclemod-0181.json:9`, `packs-src/sr3e-r3-vehicle-mods/power-amplifier-vehicle.sr3e-vehiclemod-0181.json:10`, `packs-src/sr3e-r3-vehicle-mods/power-amplifier-vehicle.sr3e-vehiclemod-0181.json:12`, `packs-src/sr3e-r3-vehicle-mods/power-amplifier-vehicle.sr3e-vehiclemod-0181.json:13`, `packs-src/sr3e-r3-vehicle-mods/power-amplifier-vehicle.sr3e-vehiclemod-0181.json:14`, `packs-src/sr3e-r3-vehicle-mods/power-amplifier-vehicle.sr3e-vehiclemod-0181.json:15`, `packs-src/sr3e-r3-vehicle-mods/power-amplifier-vehicle.sr3e-vehiclemod-0181.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Equipment: book "Vehicle facility" (Power Amplifiers customization), pack "Vehicle Shop". Cost 250¥ per rating, Avail 1/12 hrs, 8 hrs/Electronics B/R(4), 1 kg, CF 0.5 per rating agree.

### gear/vehicle-mods.md#104

Guide: | Rigger Adaptation (Vehicle) |  | 1 | 10kg | Vehicle Facility | 40 hrs/Vehicle B/R(4) | 4/7days | 2,800¥ | SR3 p.306 · R3 p.130 | Lets a rigger with a VCR jump in: the Control Pool and full Reaction and Initiative bonuses. |

> "Deslsn Cost: 35 points Customludon SpedHudons r Arts Cost: 2.BOO�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.130
> "Rigger adaptation consists of a "black box" that translates" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.306

Code: `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:5`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:9`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:10`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:12`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:13`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:14`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:15`, `packs-src/sr3e-sr3-vehicle-mods/rigger-adaptation-vehicle.sr3e-vehiclemod-0039.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Cost: SR3 p.306 prints rigger adaptation at 2,500¥ (and its table row reads 4/72 hrs); R3 p.130 prints 2,800¥, 4/7 days, 1 CF, 10 kg - the pack (2,800¥, 4/7 days) agrees with R3 and differs from SR3.

### gear/vehicle-mods.md#112

Guide: | Small Turret (Vehicle) |  | 8 | 100kg | Vehicle Facility | 72 hrs/Vehicle B/R(4) | GM | 7,500¥ | SR3 p.312 · R3 p.139 | A turret: an armoured, rotating weapon mount (a gunner inside, or remote for the "Remote" kinds). |

> "turrets with the following formula: Turret Cost ... 400 _ Availability Target Number. Turret COSt + 180 ... days required" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.141
> "Small Turret 0 4/96 hrs 50� 1.5 Legal 2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.312

Code: `packs-src/sr3e-sr3-vehicle-mods/small-turret-vehicle.sr3e-vehiclemod-0107.json:5`, `packs-src/sr3e-sr3-vehicle-mods/small-turret-vehicle.sr3e-vehiclemod-0107.json:9`, `packs-src/sr3e-sr3-vehicle-mods/small-turret-vehicle.sr3e-vehiclemod-0107.json:10`, `packs-src/sr3e-sr3-vehicle-mods/small-turret-vehicle.sr3e-vehiclemod-0107.json:12`, `packs-src/sr3e-sr3-vehicle-mods/small-turret-vehicle.sr3e-vehiclemod-0107.json:13`, `packs-src/sr3e-sr3-vehicle-mods/small-turret-vehicle.sr3e-vehiclemod-0107.json:14`, `packs-src/sr3e-sr3-vehicle-mods/small-turret-vehicle.sr3e-vehiclemod-0107.json:15`, `packs-src/sr3e-sr3-vehicle-mods/small-turret-vehicle.sr3e-vehiclemod-0107.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). SR3 p.312 table: Small Turret CF 7, 100 kg, 12/30 days, 7,500¥; pack CF 8 (the R3 p.141 customization CF), Avail GM. R3 p.141: 7,500¥, CF 8, 100 kg agree.

### gear/vehicle-mods.md#115

Guide: | Smart Armor System (Vehicle) |  | 3*Armor | Body*50kg | Vehicle Facility | Body*40 hrs/Dem(4)+Elec(40)+Comp(4) | 10/28days | 20,000¥ | R3 p.133 | Each hit may be staged down one more level (2D6 against TN 3, +1 a hit already taken). |

> "DeSign Cost: 250 points CF Consumed: 2 LOAd Reduction: Body II SO kg" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.134

Code: `packs-src/sr3e-r3-vehicle-mods/smart-armor-system-vehicle.sr3e-vehiclemod-0071.json:5`, `packs-src/sr3e-r3-vehicle-mods/smart-armor-system-vehicle.sr3e-vehiclemod-0071.json:9`, `packs-src/sr3e-r3-vehicle-mods/smart-armor-system-vehicle.sr3e-vehiclemod-0071.json:10`, `packs-src/sr3e-r3-vehicle-mods/smart-armor-system-vehicle.sr3e-vehiclemod-0071.json:12`, `packs-src/sr3e-r3-vehicle-mods/smart-armor-system-vehicle.sr3e-vehiclemod-0071.json:13`, `packs-src/sr3e-r3-vehicle-mods/smart-armor-system-vehicle.sr3e-vehiclemod-0071.json:14`, `packs-src/sr3e-r3-vehicle-mods/smart-armor-system-vehicle.sr3e-vehiclemod-0071.json:15`, `packs-src/sr3e-r3-vehicle-mods/smart-armor-system-vehicle.sr3e-vehiclemod-0071.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Time: book "Body rating x 40 hrs/Demolitions B/R (4), Electronics (4), Computer (4)", pack "Body*40 hrs/Dem(4)+Elec(40)+Comp(4)" - Electronics rating 40 vs 4. Cost 20,000¥, 10/28 days, 3 CF per armor point, load Body x 50 agree.

### gear/vehicle-mods.md#124

Guide: | Valkyrie Module (Vehicle) |  | 15 | 500kg | Vehicle Shop, Electronics Shop | 5 days/Vehicle B/R(5) Electronics B/R(5) | 10/2weeks | 1,000,000¥ | R3 p.155 | A one-patient teleoperated medical module (rigger adaptation, remote control, uplink and Pilot 5 included). |

> "PArts Cost: (Vehicle ~t x . 1) + 2.5OOV ten times the Body rdtlng of the vehicle to w hich it 15 attdc.hed." — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.152

Code: `packs-src/sr3e-r3-vehicle-mods/valkyrie-module-vehicle.sr3e-vehiclemod-0259.json:5`, `packs-src/sr3e-r3-vehicle-mods/valkyrie-module-vehicle.sr3e-vehiclemod-0259.json:9`, `packs-src/sr3e-r3-vehicle-mods/valkyrie-module-vehicle.sr3e-vehiclemod-0259.json:10`, `packs-src/sr3e-r3-vehicle-mods/valkyrie-module-vehicle.sr3e-vehiclemod-0259.json:12`, `packs-src/sr3e-r3-vehicle-mods/valkyrie-module-vehicle.sr3e-vehiclemod-0259.json:13`, `packs-src/sr3e-r3-vehicle-mods/valkyrie-module-vehicle.sr3e-vehiclemod-0259.json:14`, `packs-src/sr3e-r3-vehicle-mods/valkyrie-module-vehicle.sr3e-vehiclemod-0259.json:15`, `packs-src/sr3e-r3-vehicle-mods/valkyrie-module-vehicle.sr3e-vehiclemod-0259.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Pack bookPage says R3 p.155; the Valkyrie module is on printed pp.152-153. Pack: CF 15, load 500 kg, 1,000,000¥, 10/2weeks; book customization: (Rating+4)^3 x 800¥, Avail (Rating+3)/(Rating x 2) days, CF 75, load 400 kg, 5 days...(Rating days).

### gear/vehicle-mods.md#125

Guide: | Vehicle Armor (Vehicle) | 1 | 0 | Body^2*5kg | Vehicle Facility | 8 hrs/Vehicle B/R(1) | 6/12days | 1,250¥ | R3 p.131 | +1 Armor a level; every 6 points added worsen Handling by 1. |

> "r.uts Cost: 700� (Level I ). 1.6<X>� (Level 2), 2,500� (level 3) r ..rts A.....IIAblllty (SI):" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.131

Code: `packs-src/sr3e-r3-vehicle-mods/vehicle-armor-vehicle.sr3e-vehiclemod-0044.json:5`, `packs-src/sr3e-r3-vehicle-mods/vehicle-armor-vehicle.sr3e-vehiclemod-0044.json:9`, `packs-src/sr3e-r3-vehicle-mods/vehicle-armor-vehicle.sr3e-vehiclemod-0044.json:10`, `packs-src/sr3e-r3-vehicle-mods/vehicle-armor-vehicle.sr3e-vehiclemod-0044.json:12`, `packs-src/sr3e-r3-vehicle-mods/vehicle-armor-vehicle.sr3e-vehiclemod-0044.json:13`, `packs-src/sr3e-r3-vehicle-mods/vehicle-armor-vehicle.sr3e-vehiclemod-0044.json:14`, `packs-src/sr3e-r3-vehicle-mods/vehicle-armor-vehicle.sr3e-vehiclemod-0044.json:15`, `packs-src/sr3e-r3-vehicle-mods/vehicle-armor-vehicle.sr3e-vehiclemod-0044.json:16`

Compared Rating/CF/Load/Install/Time/Avail/Cost against the book entry (read from the page image; the R3 OCR text is garbled). Time: book "Armor value x 8 hrs/Appropriate Vehicle B/R", pack "8 hrs/Vehicle B/R(1)" (no multiplier). Cost 1,250¥ per point, 6/12 days, load Body^2 x 5 agree.

### gear/vehicle-weapons.md#17

Guide: | Hydrostatic Pulse Bafflers | Hydrostatic Pulse Bafflers | SS | 22D(AV) | 200 | 500 | NA | 15,000¥ | Target: Wastelands p.130 | An explosive-compression pulse, armour-piercing against vehicles, Power −1 per metre; four range bands out to 70 m. |

> "Communication systems also sufferbecause the helium con- Hydrostatic Pulse Bafflers" — Shadowrun 3e - Target Wastelands {FanPro10653} [no-text].pdf, printed p.130
> "HydrostaticPulse Bafflers 200 ss 22D (AV) 500 15,000M" — Shadowrun 3e - Target Wastelands {FanPro10653} [no-text].pdf, printed p.131

Code: `packs-src/sr3e-twl-vehicle-weapons/hydrostatic-pulse-bafflers.sr3e-vehicleweapon-0014.json:5`, `packs-src/sr3e-twl-vehicle-weapons/hydrostatic-pulse-bafflers.sr3e-vehicleweapon-0014.json:9`, `packs-src/sr3e-twl-vehicle-weapons/hydrostatic-pulse-bafflers.sr3e-vehicleweapon-0014.json:10`, `packs-src/sr3e-twl-vehicle-weapons/hydrostatic-pulse-bafflers.sr3e-vehicleweapon-0014.json:11`, `packs-src/sr3e-twl-vehicle-weapons/hydrostatic-pulse-bafflers.sr3e-vehicleweapon-0014.json:12`, `packs-src/sr3e-twl-vehicle-weapons/hydrostatic-pulse-bafflers.sr3e-vehicleweapon-0014.json:13`, `packs-src/sr3e-twl-vehicle-weapons/hydrostatic-pulse-bafflers.sr3e-vehicleweapon-0014.json:14`, `packs-src/sr3e-twl-vehicle-weapons/hydrostatic-pulse-bafflers.sr3e-vehicleweapon-0014.json:15`, `packs-src/sr3e-twl-vehicle-weapons/hydrostatic-pulse-bafflers.sr3e-vehicleweapon-0014.json:17`

Pack bookPage says Target: Wastelands p.130; the table row (Ammo 200, SS, 22D (AV), 500, NA, 15,000¥ - all agree) is on printed p.131. Book values read from the page image (R3 OCR table is scrambled).

### gear/vehicle-weapons.md#20

Guide: | Medium Naval Gun | Medium Naval Gun | SA | 11LN | 500 | 600 | GM | 475,000¥ | R3 p.88 | A remote autoloader firing high-explosive shells with naval damage (the N in its code); 10 weapon slots; 1 CF holds 5 shells. |

> "ItS Power by 2 at MedIum range. 4 at l ong range and 6 at vehicle weapons. and so are sublect to the damage reduction" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.88
> "gO Risser 3 ,.,....................................................................................................................................................................................................,~...." — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.90

Code: `packs-src/sr3e-r3-vehicle-weapons/medium-naval-gun.sr3e-vehicleweapon-0016.json:5`, `packs-src/sr3e-r3-vehicle-weapons/medium-naval-gun.sr3e-vehicleweapon-0016.json:9`, `packs-src/sr3e-r3-vehicle-weapons/medium-naval-gun.sr3e-vehicleweapon-0016.json:10`, `packs-src/sr3e-r3-vehicle-weapons/medium-naval-gun.sr3e-vehicleweapon-0016.json:11`, `packs-src/sr3e-r3-vehicle-weapons/medium-naval-gun.sr3e-vehicleweapon-0016.json:12`, `packs-src/sr3e-r3-vehicle-weapons/medium-naval-gun.sr3e-vehicleweapon-0016.json:13`, `packs-src/sr3e-r3-vehicle-weapons/medium-naval-gun.sr3e-vehicleweapon-0016.json:14`, `packs-src/sr3e-r3-vehicle-weapons/medium-naval-gun.sr3e-vehicleweapon-0016.json:15`, `packs-src/sr3e-r3-vehicle-weapons/medium-naval-gun.sr3e-vehicleweapon-0016.json:17`

Mode: book SS, pack SA. Damage: book 11MN, pack 11LN. Ammo 500, weight 600, 475,000¥ agree (book table p.90, page image). Book values read from the page image (R3 OCR table is scrambled).

### gear/vehicle-weapons.md#21

Guide: | Piranha Launcher | Piranha Launcher | SS | As rocket/missle | 8 | 120 | 16/21days | 15,000¥ | R3 p.88 | Underwater only; hydrostatic shock on HE and AP; an ink cloud 25 m wide (+4 visibility); not anti-vehicle; needs a medium launch control and an internal mount bought separately. |

> "vehkles (p . 149. SR3). laser weapons do not generate recall. fN PIRANHA MINI �TORPEDO LAUNCHER" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.88
> "Piranha - 11m 206 2.75 16/ 21 days 5 .000'1 3,5 ,-'<" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.90

Code: `packs-src/sr3e-r3-vehicle-weapons/piranha-launcher.sr3e-vehicleweapon-0017.json:5`, `packs-src/sr3e-r3-vehicle-weapons/piranha-launcher.sr3e-vehicleweapon-0017.json:9`, `packs-src/sr3e-r3-vehicle-weapons/piranha-launcher.sr3e-vehicleweapon-0017.json:10`, `packs-src/sr3e-r3-vehicle-weapons/piranha-launcher.sr3e-vehicleweapon-0017.json:11`, `packs-src/sr3e-r3-vehicle-weapons/piranha-launcher.sr3e-vehicleweapon-0017.json:12`, `packs-src/sr3e-r3-vehicle-weapons/piranha-launcher.sr3e-vehicleweapon-0017.json:13`, `packs-src/sr3e-r3-vehicle-weapons/piranha-launcher.sr3e-vehicleweapon-0017.json:14`, `packs-src/sr3e-r3-vehicle-weapons/piranha-launcher.sr3e-vehicleweapon-0017.json:15`, `packs-src/sr3e-r3-vehicle-weapons/piranha-launcher.sr3e-vehicleweapon-0017.json:17`

Ammo: book NA, pack 8. Mode SS, damage "As rocket/missile", weight 120, 16/21 days, 15,000¥ agree (book table p.90, page image). Book values read from the page image (R3 OCR table is scrambled).

### gear/vehicles.md#10

Guide: | Airbus A1570 HSCT | fixedwing | 6 | 3000 | 80 | 10 | 0 | 2 | 4 | 0 | 4 | 124 | NA | 8,040,000¥ | R3 p.178 |  |

> "Airbus A 1570 6 ]Z5/ 3.000 80 10 0 2" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.179

Code: `packs-src/sr3e-r3-vehicles/airbus-a1570-hsct.sr3e-vehicle-0126.json:5`, `packs-src/sr3e-r3-vehicles/airbus-a1570-hsct.sr3e-vehicle-0126.json:21`, `packs-src/sr3e-r3-vehicles/airbus-a1570-hsct.sr3e-vehicle-0126.json:29`, `packs-src/sr3e-r3-vehicles/airbus-a1570-hsct.sr3e-vehicle-0126.json:33`, `packs-src/sr3e-r3-vehicles/airbus-a1570-hsct.sr3e-vehicle-0126.json:37`, `packs-src/sr3e-r3-vehicles/airbus-a1570-hsct.sr3e-vehicle-0126.json:41`, `packs-src/sr3e-r3-vehicles/airbus-a1570-hsct.sr3e-vehicle-0126.json:45`, `packs-src/sr3e-r3-vehicles/airbus-a1570-hsct.sr3e-vehicle-0126.json:53`, `packs-src/sr3e-r3-vehicles/airbus-a1570-hsct.sr3e-vehicle-0126.json:57`, `packs-src/sr3e-r3-vehicles/airbus-a1570-hsct.sr3e-vehicle-0126.json:12`, `packs-src/sr3e-r3-vehicles/airbus-a1570-hsct.sr3e-vehicle-0126.json:10`, `packs-src/sr3e-r3-vehicles/airbus-a1570-hsct.sr3e-vehicle-0126.json:13`

Figures agree. book Speed prints 125/3,000, pack 3000; Avail dash vs NA. Pack bookPage says R3 p.178; the row is on printed p.179. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#13

Guide: | Ares Dragon | helicopter | 5 | 260 | 10 | 7 | 0 | 3 | 3 | 0 | 1 | 3 | 30/1Month | 590,000¥ | SR3 p.310 · R3 p.184 |  |

> "Ares Dr~on 5 260 10 1 0 3 3 95 3.250" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.184

Code: `packs-src/sr3e-sr3-vehicles/ares-dragon.sr3e-vehicle-0160.json:5`, `packs-src/sr3e-sr3-vehicles/ares-dragon.sr3e-vehicle-0160.json:20`, `packs-src/sr3e-sr3-vehicles/ares-dragon.sr3e-vehicle-0160.json:28`, `packs-src/sr3e-sr3-vehicles/ares-dragon.sr3e-vehicle-0160.json:32`, `packs-src/sr3e-sr3-vehicles/ares-dragon.sr3e-vehicle-0160.json:36`, `packs-src/sr3e-sr3-vehicles/ares-dragon.sr3e-vehicle-0160.json:40`, `packs-src/sr3e-sr3-vehicles/ares-dragon.sr3e-vehicle-0160.json:44`, `packs-src/sr3e-sr3-vehicles/ares-dragon.sr3e-vehicle-0160.json:52`, `packs-src/sr3e-sr3-vehicles/ares-dragon.sr3e-vehicle-0160.json:56`, `packs-src/sr3e-sr3-vehicles/ares-dragon.sr3e-vehicle-0160.json:12`, `packs-src/sr3e-sr3-vehicles/ares-dragon.sr3e-vehicle-0160.json:10`, `packs-src/sr3e-sr3-vehicles/ares-dragon.sr3e-vehicle-0160.json:13`

Figure differs from the book. Avail: book prints a dash, pack has 30/1Month. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#15

Guide: | Ares Roadmaster | military | 4 | 90 | 3 | 5 | 0 | 2 | 2 | 0 | 0 | 3 | 3/3days | 45,000¥ | SR3 p.309 · R3 p.169 |  |

> "Ares Roadmaster 4/10 90 3 5 0 2 2 0 80 2.000" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.170
> "OW CltymaSter 2 .. 2b 2d .. Ix o (2SO I) S.2 km/ I Med. Trans. 3/ 3 days 45.000�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.170

Code: `packs-src/sr3e-sr3-vehicles/ares-roadmaster.sr3e-vehicle-0098.json:5`, `packs-src/sr3e-sr3-vehicles/ares-roadmaster.sr3e-vehicle-0098.json:20`, `packs-src/sr3e-sr3-vehicles/ares-roadmaster.sr3e-vehicle-0098.json:28`, `packs-src/sr3e-sr3-vehicles/ares-roadmaster.sr3e-vehicle-0098.json:32`, `packs-src/sr3e-sr3-vehicles/ares-roadmaster.sr3e-vehicle-0098.json:36`, `packs-src/sr3e-sr3-vehicles/ares-roadmaster.sr3e-vehicle-0098.json:40`, `packs-src/sr3e-sr3-vehicles/ares-roadmaster.sr3e-vehicle-0098.json:44`, `packs-src/sr3e-sr3-vehicles/ares-roadmaster.sr3e-vehicle-0098.json:52`, `packs-src/sr3e-sr3-vehicles/ares-roadmaster.sr3e-vehicle-0098.json:56`, `packs-src/sr3e-sr3-vehicles/ares-roadmaster.sr3e-vehicle-0098.json:12`, `packs-src/sr3e-sr3-vehicles/ares-roadmaster.sr3e-vehicle-0098.json:10`, `packs-src/sr3e-sr3-vehicles/ares-roadmaster.sr3e-vehicle-0098.json:13`

Figures agree. Pack bookPage says R3 p.169; the row is on printed p.170. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#17

Guide: | Ares TR-55 Class E | helicopter | 5 | 350 | 12 | 5 | 0 | 4 | 3 | 0 | 1 | 11 | 21/21 Days | 338,000¥ | R3 p.184 |  |

> "5 350 12 5 0 3 25 300 (400 PS)" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.185
> "Ares TR-SS C Z + 3b 2d IP ( 1.600 I) 0.6 kmfl VTOl Med. T-W I 17/ 17 days 338.000�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.185

Code: `packs-src/sr3e-r3-vehicles/ares-tr-55-class-e.sr3e-vehicle-0163.json:5`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-e.sr3e-vehicle-0163.json:20`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-e.sr3e-vehicle-0163.json:28`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-e.sr3e-vehicle-0163.json:32`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-e.sr3e-vehicle-0163.json:36`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-e.sr3e-vehicle-0163.json:40`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-e.sr3e-vehicle-0163.json:44`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-e.sr3e-vehicle-0163.json:52`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-e.sr3e-vehicle-0163.json:56`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-e.sr3e-vehicle-0163.json:12`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-e.sr3e-vehicle-0163.json:10`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-e.sr3e-vehicle-0163.json:13`

Figures agree. Pack bookPage says R3 p.184; the row is on printed p.185. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#18

Guide: | Ares TR-55 Class T | helicopter | 5 | 350 | 12 | 5 | 0 | 4 | 3 | 0 | 1 | 14 | 18/18Days | 350,000¥ | R3 p.184 |  |

> "5 350 12 5 0 3 25 300 (400 PS)" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.185

Code: `packs-src/sr3e-r3-vehicles/ares-tr-55-class-t.sr3e-vehicle-0164.json:5`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-t.sr3e-vehicle-0164.json:20`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-t.sr3e-vehicle-0164.json:28`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-t.sr3e-vehicle-0164.json:32`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-t.sr3e-vehicle-0164.json:36`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-t.sr3e-vehicle-0164.json:40`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-t.sr3e-vehicle-0164.json:44`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-t.sr3e-vehicle-0164.json:52`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-t.sr3e-vehicle-0164.json:56`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-t.sr3e-vehicle-0164.json:12`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-t.sr3e-vehicle-0164.json:10`, `packs-src/sr3e-r3-vehicles/ares-tr-55-class-t.sr3e-vehicle-0164.json:13`

Figures agree. Pack bookPage says R3 p.184; the row is on printed p.185. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#23

Guide: | Aztech Lobo Medium Scout LAV | fixedwing | 6 | 850 | 35 | 6 | 21 | 2 | 3 | 0 | 7 | 3 | NA | 2,420,000¥ | R3 p.190 |  |

> "A. Lobo LAV 6 250/ 850 35 6 21 2 3 7 24 800" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.191

Code: `packs-src/sr3e-r3-vehicles/aztech-lobo-medium-scout-lav.sr3e-vehicle-0195.json:5`, `packs-src/sr3e-r3-vehicles/aztech-lobo-medium-scout-lav.sr3e-vehicle-0195.json:21`, `packs-src/sr3e-r3-vehicles/aztech-lobo-medium-scout-lav.sr3e-vehicle-0195.json:29`, `packs-src/sr3e-r3-vehicles/aztech-lobo-medium-scout-lav.sr3e-vehicle-0195.json:33`, `packs-src/sr3e-r3-vehicles/aztech-lobo-medium-scout-lav.sr3e-vehicle-0195.json:37`, `packs-src/sr3e-r3-vehicles/aztech-lobo-medium-scout-lav.sr3e-vehicle-0195.json:41`, `packs-src/sr3e-r3-vehicles/aztech-lobo-medium-scout-lav.sr3e-vehicle-0195.json:45`, `packs-src/sr3e-r3-vehicles/aztech-lobo-medium-scout-lav.sr3e-vehicle-0195.json:53`, `packs-src/sr3e-r3-vehicles/aztech-lobo-medium-scout-lav.sr3e-vehicle-0195.json:57`, `packs-src/sr3e-r3-vehicles/aztech-lobo-medium-scout-lav.sr3e-vehicle-0195.json:12`, `packs-src/sr3e-r3-vehicles/aztech-lobo-medium-scout-lav.sr3e-vehicle-0195.json:10`, `packs-src/sr3e-r3-vehicles/aztech-lobo-medium-scout-lav.sr3e-vehicle-0195.json:13`

Figures agree. book name Aztechnology Lobo Medium Scout LAV; book Speed prints 250/850; pack 850; Avail dash vs NA. Pack bookPage says R3 p.190; the row is on printed p.191. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#42

Guide: | Chrysler-Nissan G12A(cargo) | car | 4 | 120 | 5 | 4 | 0 | 2 | 2 | 0 | 0 | 2 | 3/72 hrs | 62,000¥ | SR3 p.309 · R3 p.182 |  |

> "Pass. 4 120 5 4 0 2 2 -- 0 12 250" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.309
> "cargo routes that require some .spedal considera tion or passenger carriers. the Chrysler-Nlssan" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.182

Code: `packs-src/sr3e-sr3-vehicles/chrysler-nissan-g12a-cargo.sr3e-vehicle-0143.json:5`, `packs-src/sr3e-sr3-vehicles/chrysler-nissan-g12a-cargo.sr3e-vehicle-0143.json:20`, `packs-src/sr3e-sr3-vehicles/chrysler-nissan-g12a-cargo.sr3e-vehicle-0143.json:28`, `packs-src/sr3e-sr3-vehicles/chrysler-nissan-g12a-cargo.sr3e-vehicle-0143.json:32`, `packs-src/sr3e-sr3-vehicles/chrysler-nissan-g12a-cargo.sr3e-vehicle-0143.json:36`, `packs-src/sr3e-sr3-vehicles/chrysler-nissan-g12a-cargo.sr3e-vehicle-0143.json:40`, `packs-src/sr3e-sr3-vehicles/chrysler-nissan-g12a-cargo.sr3e-vehicle-0143.json:44`, `packs-src/sr3e-sr3-vehicles/chrysler-nissan-g12a-cargo.sr3e-vehicle-0143.json:52`, `packs-src/sr3e-sr3-vehicles/chrysler-nissan-g12a-cargo.sr3e-vehicle-0143.json:56`, `packs-src/sr3e-sr3-vehicles/chrysler-nissan-g12a-cargo.sr3e-vehicle-0143.json:12`, `packs-src/sr3e-sr3-vehicles/chrysler-nissan-g12a-cargo.sr3e-vehicle-0143.json:10`, `packs-src/sr3e-sr3-vehicles/chrysler-nissan-g12a-cargo.sr3e-vehicle-0143.json:13`

Figure differs from the book. Avail: book 4/96 hours, pack 3/72 hrs. (R3 row not legible in the OCR text; figures read from the page image.) Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#54

Guide: | Doc Wagon CRT Air Unit | helicopter | 5 | 320 | 8 | 7 | 0 | 1 | 3 | 0 | 1 | 2 | - | 1,266,750¥ | R3 p.184 |  |

> "5 320 8 1 0 I IS (336 PS)" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.185

Code: `packs-src/sr3e-r3-vehicles/doc-wagon-crt-air-unit.sr3e-vehicle-0165.json:5`, `packs-src/sr3e-r3-vehicles/doc-wagon-crt-air-unit.sr3e-vehicle-0165.json:20`, `packs-src/sr3e-r3-vehicles/doc-wagon-crt-air-unit.sr3e-vehicle-0165.json:28`, `packs-src/sr3e-r3-vehicles/doc-wagon-crt-air-unit.sr3e-vehicle-0165.json:32`, `packs-src/sr3e-r3-vehicles/doc-wagon-crt-air-unit.sr3e-vehicle-0165.json:36`, `packs-src/sr3e-r3-vehicles/doc-wagon-crt-air-unit.sr3e-vehicle-0165.json:40`, `packs-src/sr3e-r3-vehicles/doc-wagon-crt-air-unit.sr3e-vehicle-0165.json:44`, `packs-src/sr3e-r3-vehicles/doc-wagon-crt-air-unit.sr3e-vehicle-0165.json:52`, `packs-src/sr3e-r3-vehicles/doc-wagon-crt-air-unit.sr3e-vehicle-0165.json:56`, `packs-src/sr3e-r3-vehicles/doc-wagon-crt-air-unit.sr3e-vehicle-0165.json:12`, `packs-src/sr3e-r3-vehicles/doc-wagon-crt-air-unit.sr3e-vehicle-0165.json:10`, `packs-src/sr3e-r3-vehicles/doc-wagon-crt-air-unit.sr3e-vehicle-0165.json:13`

Figure differs from the book. Cargo: book 25 (336 PS), pack 2 (page zoomed); Avail dash vs -. Pack bookPage says R3 p.184; the row is on printed p.185. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#58

Guide: | DocWagon Ares Citymaster | military | 5 | 120 | 3 | 5 | 10 | 1 | 3 | 0 | 0 | 4 | - | 677,000¥ | R3 p.169 |  |

> "OW Cltymasler 5/11 120 3 5 10 1 3 0 327 1320 I'S] 6301600 I'S]" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.170

Code: `packs-src/sr3e-r3-vehicles/docwagon-ares-citymaster.sr3e-vehicle-0099.json:5`, `packs-src/sr3e-r3-vehicles/docwagon-ares-citymaster.sr3e-vehicle-0099.json:20`, `packs-src/sr3e-r3-vehicles/docwagon-ares-citymaster.sr3e-vehicle-0099.json:28`, `packs-src/sr3e-r3-vehicles/docwagon-ares-citymaster.sr3e-vehicle-0099.json:32`, `packs-src/sr3e-r3-vehicles/docwagon-ares-citymaster.sr3e-vehicle-0099.json:36`, `packs-src/sr3e-r3-vehicles/docwagon-ares-citymaster.sr3e-vehicle-0099.json:40`, `packs-src/sr3e-r3-vehicles/docwagon-ares-citymaster.sr3e-vehicle-0099.json:44`, `packs-src/sr3e-r3-vehicles/docwagon-ares-citymaster.sr3e-vehicle-0099.json:52`, `packs-src/sr3e-r3-vehicles/docwagon-ares-citymaster.sr3e-vehicle-0099.json:56`, `packs-src/sr3e-r3-vehicles/docwagon-ares-citymaster.sr3e-vehicle-0099.json:12`, `packs-src/sr3e-r3-vehicles/docwagon-ares-citymaster.sr3e-vehicle-0099.json:10`, `packs-src/sr3e-r3-vehicles/docwagon-ares-citymaster.sr3e-vehicle-0099.json:13`

Figures agree. Pack bookPage says R3 p.169; the row is on printed p.170. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#60

Guide: | DocWagon SRT Ambulance | car | 4 | 80 | 8 | 4 | 0 | 2 | 1 | 0 | 0 | 2 | 18/18days | 341,250¥ | R3 p.170 |  |

> "OWSRT 4/ 10 80 8 4 0 2 I 0 100 [84 PSI 150 1100 PSI" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171

Code: `packs-src/sr3e-r3-vehicles/docwagon-srt-ambulance.sr3e-vehicle-0101.json:5`, `packs-src/sr3e-r3-vehicles/docwagon-srt-ambulance.sr3e-vehicle-0101.json:20`, `packs-src/sr3e-r3-vehicles/docwagon-srt-ambulance.sr3e-vehicle-0101.json:28`, `packs-src/sr3e-r3-vehicles/docwagon-srt-ambulance.sr3e-vehicle-0101.json:32`, `packs-src/sr3e-r3-vehicles/docwagon-srt-ambulance.sr3e-vehicle-0101.json:36`, `packs-src/sr3e-r3-vehicles/docwagon-srt-ambulance.sr3e-vehicle-0101.json:40`, `packs-src/sr3e-r3-vehicles/docwagon-srt-ambulance.sr3e-vehicle-0101.json:44`, `packs-src/sr3e-r3-vehicles/docwagon-srt-ambulance.sr3e-vehicle-0101.json:52`, `packs-src/sr3e-r3-vehicles/docwagon-srt-ambulance.sr3e-vehicle-0101.json:56`, `packs-src/sr3e-r3-vehicles/docwagon-srt-ambulance.sr3e-vehicle-0101.json:12`, `packs-src/sr3e-r3-vehicles/docwagon-srt-ambulance.sr3e-vehicle-0101.json:10`, `packs-src/sr3e-r3-vehicles/docwagon-srt-ambulance.sr3e-vehicle-0101.json:13`

Figure differs from the book. Cost: book 341,200 (page image zoomed), pack 341250. Pack bookPage says R3 p.170; the row is on printed p.171. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#78

Guide: | Fed-Boeing Commuter | helicopter | 5 | 320 | 10 | 5 | 0 | 4 | 3 | 0 | 1 | 17 | 16/16Days | 318,000¥ | R3 p.184 |  |

> "F-B Commuter 5 320 10 5 0 6" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.185

Code: `packs-src/sr3e-r3-vehicles/fed-boeing-commuter.sr3e-vehicle-0167.json:5`, `packs-src/sr3e-r3-vehicles/fed-boeing-commuter.sr3e-vehicle-0167.json:20`, `packs-src/sr3e-r3-vehicles/fed-boeing-commuter.sr3e-vehicle-0167.json:28`, `packs-src/sr3e-r3-vehicles/fed-boeing-commuter.sr3e-vehicle-0167.json:32`, `packs-src/sr3e-r3-vehicles/fed-boeing-commuter.sr3e-vehicle-0167.json:36`, `packs-src/sr3e-r3-vehicles/fed-boeing-commuter.sr3e-vehicle-0167.json:40`, `packs-src/sr3e-r3-vehicles/fed-boeing-commuter.sr3e-vehicle-0167.json:44`, `packs-src/sr3e-r3-vehicles/fed-boeing-commuter.sr3e-vehicle-0167.json:52`, `packs-src/sr3e-r3-vehicles/fed-boeing-commuter.sr3e-vehicle-0167.json:56`, `packs-src/sr3e-r3-vehicles/fed-boeing-commuter.sr3e-vehicle-0167.json:12`, `packs-src/sr3e-r3-vehicles/fed-boeing-commuter.sr3e-vehicle-0167.json:10`, `packs-src/sr3e-r3-vehicles/fed-boeing-commuter.sr3e-vehicle-0167.json:13`

Figures agree. Pack bookPage says R3 p.184; the row is on printed p.185. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#79

Guide: | Federated Boeing Eagle | fixedwing | 4 | 1800 | 75 | 7 | 10 | 2 | 3 | 0 | 8 | 1 | - | 12,102,000¥ | R3 p.190 |  |

> "F-B Eagle L~d 4 1800 75 7 10 2 3 8 25" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.191

Code: `packs-src/sr3e-r3-vehicles/federated-boeing-eagle.sr3e-vehicle-0194.json:5`, `packs-src/sr3e-r3-vehicles/federated-boeing-eagle.sr3e-vehicle-0194.json:20`, `packs-src/sr3e-r3-vehicles/federated-boeing-eagle.sr3e-vehicle-0194.json:28`, `packs-src/sr3e-r3-vehicles/federated-boeing-eagle.sr3e-vehicle-0194.json:32`, `packs-src/sr3e-r3-vehicles/federated-boeing-eagle.sr3e-vehicle-0194.json:36`, `packs-src/sr3e-r3-vehicles/federated-boeing-eagle.sr3e-vehicle-0194.json:40`, `packs-src/sr3e-r3-vehicles/federated-boeing-eagle.sr3e-vehicle-0194.json:44`, `packs-src/sr3e-r3-vehicles/federated-boeing-eagle.sr3e-vehicle-0194.json:52`, `packs-src/sr3e-r3-vehicles/federated-boeing-eagle.sr3e-vehicle-0194.json:56`, `packs-src/sr3e-r3-vehicles/federated-boeing-eagle.sr3e-vehicle-0194.json:12`, `packs-src/sr3e-r3-vehicles/federated-boeing-eagle.sr3e-vehicle-0194.json:10`, `packs-src/sr3e-r3-vehicles/federated-boeing-eagle.sr3e-vehicle-0194.json:13`

Figures agree. Pack bookPage says R3 p.190; the row is on printed p.191. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#91

Guide: | GMC Banshee | fixedwing | 6 | 1000 | 50 | 6 | 18 | 5 | 2 | 0 | 7 | 3 | NA | 2,560,000¥ | SR3 p.311 · R3 p.190 |  |

> "GMC Banshee 6 250/ 1.000 50 6 18 5 2 7 29 1.000" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.191

Code: `packs-src/sr3e-sr3-vehicles/gmc-banshee.sr3e-vehicle-0196.json:5`, `packs-src/sr3e-sr3-vehicles/gmc-banshee.sr3e-vehicle-0196.json:21`, `packs-src/sr3e-sr3-vehicles/gmc-banshee.sr3e-vehicle-0196.json:29`, `packs-src/sr3e-sr3-vehicles/gmc-banshee.sr3e-vehicle-0196.json:33`, `packs-src/sr3e-sr3-vehicles/gmc-banshee.sr3e-vehicle-0196.json:37`, `packs-src/sr3e-sr3-vehicles/gmc-banshee.sr3e-vehicle-0196.json:41`, `packs-src/sr3e-sr3-vehicles/gmc-banshee.sr3e-vehicle-0196.json:45`, `packs-src/sr3e-sr3-vehicles/gmc-banshee.sr3e-vehicle-0196.json:53`, `packs-src/sr3e-sr3-vehicles/gmc-banshee.sr3e-vehicle-0196.json:57`, `packs-src/sr3e-sr3-vehicles/gmc-banshee.sr3e-vehicle-0196.json:12`, `packs-src/sr3e-sr3-vehicles/gmc-banshee.sr3e-vehicle-0196.json:10`, `packs-src/sr3e-sr3-vehicles/gmc-banshee.sr3e-vehicle-0196.json:13`

Figures agree. book Speed prints 250/1,000; pack 1000; Avail dash vs NA. Pack bookPage says R3 p.190; the row is on printed p.191. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#94

Guide: | GMC Bulldog Step-Van | car | 4 | 85 | 4 | 4 | 2 | 2 | 2 | 0 | 0 | 2 | 2/48hrs | 32,600¥ | R3 p.170 |  |

> "G.MC Bulldog 4/ 8 85 4 4 2 2 2 0 50 960" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171

Code: `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van.sr3e-vehicle-0103.json:5`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van.sr3e-vehicle-0103.json:20`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van.sr3e-vehicle-0103.json:28`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van.sr3e-vehicle-0103.json:32`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van.sr3e-vehicle-0103.json:36`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van.sr3e-vehicle-0103.json:40`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van.sr3e-vehicle-0103.json:44`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van.sr3e-vehicle-0103.json:52`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van.sr3e-vehicle-0103.json:56`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van.sr3e-vehicle-0103.json:12`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van.sr3e-vehicle-0103.json:10`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van.sr3e-vehicle-0103.json:13`

Figures agree. Pack bookPage says R3 p.170; the row is on printed p.171. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#95

Guide: | GMC Bulldog Step-Van(Security) | car | 4 | 85 | 4 | 4 | 5 | 2 | 2 | 0 | 0 | 2 | 9/9days | 52,600¥ | R3 p.170 |  |

> "G.MC Bulldog Sec. 4/6 85 4 4 5 2 2 0 50 130" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171

Code: `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van-security.sr3e-vehicle-0104.json:5`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van-security.sr3e-vehicle-0104.json:20`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van-security.sr3e-vehicle-0104.json:28`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van-security.sr3e-vehicle-0104.json:32`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van-security.sr3e-vehicle-0104.json:36`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van-security.sr3e-vehicle-0104.json:40`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van-security.sr3e-vehicle-0104.json:44`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van-security.sr3e-vehicle-0104.json:52`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van-security.sr3e-vehicle-0104.json:56`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van-security.sr3e-vehicle-0104.json:12`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van-security.sr3e-vehicle-0104.json:10`, `packs-src/sr3e-r3-vehicles/gmc-bulldog-step-van-security.sr3e-vehicle-0104.json:13`

Figures agree. Pack bookPage says R3 p.170; the row is on printed p.171. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#96

Guide: | GMC Harpy Scout LAV | fixedwing | 5 | 850 | 45 | 6 | 15 | 6 | 2 | 0 | 5 | 3 | NA | 2,210,000¥ | R3 p.190 |  |

> "GMC "Harpy Scout" 5 250/850 45 6 15 6 2 5 24" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.191

Code: `packs-src/sr3e-r3-vehicles/gmc-harpy-scout-lav.sr3e-vehicle-0197.json:5`, `packs-src/sr3e-r3-vehicles/gmc-harpy-scout-lav.sr3e-vehicle-0197.json:21`, `packs-src/sr3e-r3-vehicles/gmc-harpy-scout-lav.sr3e-vehicle-0197.json:29`, `packs-src/sr3e-r3-vehicles/gmc-harpy-scout-lav.sr3e-vehicle-0197.json:33`, `packs-src/sr3e-r3-vehicles/gmc-harpy-scout-lav.sr3e-vehicle-0197.json:37`, `packs-src/sr3e-r3-vehicles/gmc-harpy-scout-lav.sr3e-vehicle-0197.json:41`, `packs-src/sr3e-r3-vehicles/gmc-harpy-scout-lav.sr3e-vehicle-0197.json:45`, `packs-src/sr3e-r3-vehicles/gmc-harpy-scout-lav.sr3e-vehicle-0197.json:53`, `packs-src/sr3e-r3-vehicles/gmc-harpy-scout-lav.sr3e-vehicle-0197.json:57`, `packs-src/sr3e-r3-vehicles/gmc-harpy-scout-lav.sr3e-vehicle-0197.json:12`, `packs-src/sr3e-r3-vehicles/gmc-harpy-scout-lav.sr3e-vehicle-0197.json:10`, `packs-src/sr3e-r3-vehicles/gmc-harpy-scout-lav.sr3e-vehicle-0197.json:13`

Figures agree. book Speed prints 250/850; pack 850; Avail dash vs NA. Pack bookPage says R3 p.190; the row is on printed p.191. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#98

Guide: | GMC Riverine | boat | 3 | 90 | 5 | 5 | 6 | 2 | 2 | 0 | 1 | 7 | 5/5days | 100,000¥ | R3 p.161 |  |

> "(,f..r1C Riverine 3 90 5 5 6 2/2 2 I/O 16 175" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.162
> "2 + 5b 2. Cru iser I 5/ 5 days 100.000�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.162

Code: `packs-src/sr3e-r3-vehicles/gmc-riverine.sr3e-vehicle-0019.json:5`, `packs-src/sr3e-r3-vehicles/gmc-riverine.sr3e-vehicle-0019.json:20`, `packs-src/sr3e-r3-vehicles/gmc-riverine.sr3e-vehicle-0019.json:28`, `packs-src/sr3e-r3-vehicles/gmc-riverine.sr3e-vehicle-0019.json:32`, `packs-src/sr3e-r3-vehicles/gmc-riverine.sr3e-vehicle-0019.json:36`, `packs-src/sr3e-r3-vehicles/gmc-riverine.sr3e-vehicle-0019.json:40`, `packs-src/sr3e-r3-vehicles/gmc-riverine.sr3e-vehicle-0019.json:44`, `packs-src/sr3e-r3-vehicles/gmc-riverine.sr3e-vehicle-0019.json:52`, `packs-src/sr3e-r3-vehicles/gmc-riverine.sr3e-vehicle-0019.json:56`, `packs-src/sr3e-r3-vehicles/gmc-riverine.sr3e-vehicle-0019.json:12`, `packs-src/sr3e-r3-vehicles/gmc-riverine.sr3e-vehicle-0019.json:10`, `packs-src/sr3e-r3-vehicles/gmc-riverine.sr3e-vehicle-0019.json:13`

Figures agree. Pack bookPage says R3 p.161; the row is on printed p.162. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#99

Guide: | GMC Riverine(Police) | boat | 3 | 90 | 5 | 5 | 6 | 2 | 2 | 0 | 1 | 4 | 13/13days | 125,000¥ | R3 p.160 |  |

> "(,f..r1C Riverine 3 90 5 5 6 2/2 2 I/O 16 175" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.162
> "(,f..r1C RJv. (r ot ) 2 + 2b 2. D (200 I) 2km~ Cruiser 2 13/13 days 125.000�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.162

Code: `packs-src/sr3e-r3-vehicles/gmc-riverine-police.sr3e-vehicle-0021.json:5`, `packs-src/sr3e-r3-vehicles/gmc-riverine-police.sr3e-vehicle-0021.json:20`, `packs-src/sr3e-r3-vehicles/gmc-riverine-police.sr3e-vehicle-0021.json:28`, `packs-src/sr3e-r3-vehicles/gmc-riverine-police.sr3e-vehicle-0021.json:32`, `packs-src/sr3e-r3-vehicles/gmc-riverine-police.sr3e-vehicle-0021.json:36`, `packs-src/sr3e-r3-vehicles/gmc-riverine-police.sr3e-vehicle-0021.json:40`, `packs-src/sr3e-r3-vehicles/gmc-riverine-police.sr3e-vehicle-0021.json:44`, `packs-src/sr3e-r3-vehicles/gmc-riverine-police.sr3e-vehicle-0021.json:52`, `packs-src/sr3e-r3-vehicles/gmc-riverine-police.sr3e-vehicle-0021.json:56`, `packs-src/sr3e-r3-vehicles/gmc-riverine-police.sr3e-vehicle-0021.json:12`, `packs-src/sr3e-r3-vehicles/gmc-riverine-police.sr3e-vehicle-0021.json:10`, `packs-src/sr3e-r3-vehicles/gmc-riverine-police.sr3e-vehicle-0021.json:13`

Figures agree. Pack bookPage says R3 p.160; the row is on printed p.162. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#100

Guide: | GMC Riverine(Security) | boat | 3 | 90 | 5 | 5 | 6 | 1 | 2 | 0 | 1 | 4 | 18/18days | 150,000¥ | R3 p.161 |  |

> "(,f..r1C Riverine (Sec.) 3 90 5 5 6 1/ 1 2 I/O 51 1.345" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.162

Code: `packs-src/sr3e-r3-vehicles/gmc-riverine-security.sr3e-vehicle-0020.json:5`, `packs-src/sr3e-r3-vehicles/gmc-riverine-security.sr3e-vehicle-0020.json:20`, `packs-src/sr3e-r3-vehicles/gmc-riverine-security.sr3e-vehicle-0020.json:28`, `packs-src/sr3e-r3-vehicles/gmc-riverine-security.sr3e-vehicle-0020.json:32`, `packs-src/sr3e-r3-vehicles/gmc-riverine-security.sr3e-vehicle-0020.json:36`, `packs-src/sr3e-r3-vehicles/gmc-riverine-security.sr3e-vehicle-0020.json:40`, `packs-src/sr3e-r3-vehicles/gmc-riverine-security.sr3e-vehicle-0020.json:44`, `packs-src/sr3e-r3-vehicles/gmc-riverine-security.sr3e-vehicle-0020.json:52`, `packs-src/sr3e-r3-vehicles/gmc-riverine-security.sr3e-vehicle-0020.json:56`, `packs-src/sr3e-r3-vehicles/gmc-riverine-security.sr3e-vehicle-0020.json:12`, `packs-src/sr3e-r3-vehicles/gmc-riverine-security.sr3e-vehicle-0020.json:10`, `packs-src/sr3e-r3-vehicles/gmc-riverine-security.sr3e-vehicle-0020.json:13`

Figures agree. Pack bookPage says R3 p.161; the row is on printed p.162. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#101

Guide: | GMC-Nissan Hovertruck | hovercraft | 5 | 120 | 5 | 5 | 0 | 2 | 1 | 0 | 0 | 3 | 10/10 days | 200,000¥ | R3 p.181 |  |

> "G.M.C-N Hovertruck 5 120 5 5 0 2 0 9. 1.850" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.182

Code: `packs-src/sr3e-r3-vehicles/gmc-nissan-hovertruck.sr3e-vehicle-0139.json:5`, `packs-src/sr3e-r3-vehicles/gmc-nissan-hovertruck.sr3e-vehicle-0139.json:20`, `packs-src/sr3e-r3-vehicles/gmc-nissan-hovertruck.sr3e-vehicle-0139.json:28`, `packs-src/sr3e-r3-vehicles/gmc-nissan-hovertruck.sr3e-vehicle-0139.json:32`, `packs-src/sr3e-r3-vehicles/gmc-nissan-hovertruck.sr3e-vehicle-0139.json:36`, `packs-src/sr3e-r3-vehicles/gmc-nissan-hovertruck.sr3e-vehicle-0139.json:40`, `packs-src/sr3e-r3-vehicles/gmc-nissan-hovertruck.sr3e-vehicle-0139.json:44`, `packs-src/sr3e-r3-vehicles/gmc-nissan-hovertruck.sr3e-vehicle-0139.json:52`, `packs-src/sr3e-r3-vehicles/gmc-nissan-hovertruck.sr3e-vehicle-0139.json:56`, `packs-src/sr3e-r3-vehicles/gmc-nissan-hovertruck.sr3e-vehicle-0139.json:12`, `packs-src/sr3e-r3-vehicles/gmc-nissan-hovertruck.sr3e-vehicle-0139.json:10`, `packs-src/sr3e-r3-vehicles/gmc-nissan-hovertruck.sr3e-vehicle-0139.json:13`

Figures agree. Pack bookPage says R3 p.181; the row is on printed p.182. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#103

Guide: | Gaz-Willys Nomad | car | 3 | 100 | 9 | 4 | 0 | 2 | 2 | 0 | 0 | 3 | 2/48hrs | 34,500¥ | R3 p.166 |  |

> "l. R. 1046 Pickup 3/3 100 7 4 0 2 I 0 18 700" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.167

Code: `packs-src/sr3e-r3-vehicles/gaz-willys-nomad.sr3e-vehicle-0059.json:5`, `packs-src/sr3e-r3-vehicles/gaz-willys-nomad.sr3e-vehicle-0059.json:20`, `packs-src/sr3e-r3-vehicles/gaz-willys-nomad.sr3e-vehicle-0059.json:28`, `packs-src/sr3e-r3-vehicles/gaz-willys-nomad.sr3e-vehicle-0059.json:32`, `packs-src/sr3e-r3-vehicles/gaz-willys-nomad.sr3e-vehicle-0059.json:36`, `packs-src/sr3e-r3-vehicles/gaz-willys-nomad.sr3e-vehicle-0059.json:40`, `packs-src/sr3e-r3-vehicles/gaz-willys-nomad.sr3e-vehicle-0059.json:44`, `packs-src/sr3e-r3-vehicles/gaz-willys-nomad.sr3e-vehicle-0059.json:52`, `packs-src/sr3e-r3-vehicles/gaz-willys-nomad.sr3e-vehicle-0059.json:56`, `packs-src/sr3e-r3-vehicles/gaz-willys-nomad.sr3e-vehicle-0059.json:12`, `packs-src/sr3e-r3-vehicles/gaz-willys-nomad.sr3e-vehicle-0059.json:10`, `packs-src/sr3e-r3-vehicles/gaz-willys-nomad.sr3e-vehicle-0059.json:13`

Figures agree. Pack bookPage says R3 p.166; the row is on printed p.167. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#106

Guide: | Harland | boat | 5 | 45 | 4 | 8 | 0 | 2 | 2 | 0 | 1 | 2 | 15/15days | 207,500¥ | R3 p.162 |  |

> "H&.W ClclMIque 5 45 4 8 0 2/Z 4 I/O ]20 [2]0 PSI 2.500" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.163

Code: `packs-src/sr3e-r3-vehicles/harland.sr3e-vehicle-0028.json:5`, `packs-src/sr3e-r3-vehicles/harland.sr3e-vehicle-0028.json:20`, `packs-src/sr3e-r3-vehicles/harland.sr3e-vehicle-0028.json:28`, `packs-src/sr3e-r3-vehicles/harland.sr3e-vehicle-0028.json:32`, `packs-src/sr3e-r3-vehicles/harland.sr3e-vehicle-0028.json:36`, `packs-src/sr3e-r3-vehicles/harland.sr3e-vehicle-0028.json:40`, `packs-src/sr3e-r3-vehicles/harland.sr3e-vehicle-0028.json:44`, `packs-src/sr3e-r3-vehicles/harland.sr3e-vehicle-0028.json:52`, `packs-src/sr3e-r3-vehicles/harland.sr3e-vehicle-0028.json:56`, `packs-src/sr3e-r3-vehicles/harland.sr3e-vehicle-0028.json:12`, `packs-src/sr3e-r3-vehicles/harland.sr3e-vehicle-0028.json:10`, `packs-src/sr3e-r3-vehicles/harland.sr3e-vehicle-0028.json:13`

Figures agree. pack name 'Harland' is the book's Harland & Wolff Classique, truncated; stats equal. Pack bookPage says R3 p.162; the row is on printed p.163. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#109

Guide: | Hawker-Ridley HS-895 Skytruck | fixedwing | 5 | 320 | 22 | 9 | 0 | 3 | 3 | 0 | 1 | 42 | - | 1,131,250¥ | R3 p.178 |  |

> "H-R Skytruc.k 5 I 35/3Z0 22 9 0 3 4 3 3 ,0 0 0 55.000" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.179

Code: `packs-src/sr3e-r3-vehicles/hawker-ridley-hs-895-skytruck.sr3e-vehicle-0123.json:5`, `packs-src/sr3e-r3-vehicles/hawker-ridley-hs-895-skytruck.sr3e-vehicle-0123.json:21`, `packs-src/sr3e-r3-vehicles/hawker-ridley-hs-895-skytruck.sr3e-vehicle-0123.json:29`, `packs-src/sr3e-r3-vehicles/hawker-ridley-hs-895-skytruck.sr3e-vehicle-0123.json:33`, `packs-src/sr3e-r3-vehicles/hawker-ridley-hs-895-skytruck.sr3e-vehicle-0123.json:37`, `packs-src/sr3e-r3-vehicles/hawker-ridley-hs-895-skytruck.sr3e-vehicle-0123.json:41`, `packs-src/sr3e-r3-vehicles/hawker-ridley-hs-895-skytruck.sr3e-vehicle-0123.json:45`, `packs-src/sr3e-r3-vehicles/hawker-ridley-hs-895-skytruck.sr3e-vehicle-0123.json:53`, `packs-src/sr3e-r3-vehicles/hawker-ridley-hs-895-skytruck.sr3e-vehicle-0123.json:57`, `packs-src/sr3e-r3-vehicles/hawker-ridley-hs-895-skytruck.sr3e-vehicle-0123.json:12`, `packs-src/sr3e-r3-vehicles/hawker-ridley-hs-895-skytruck.sr3e-vehicle-0123.json:10`, `packs-src/sr3e-r3-vehicles/hawker-ridley-hs-895-skytruck.sr3e-vehicle-0123.json:13`

Figures agree. book Speed prints 135/320; pack holds 320. Pack bookPage says R3 p.178; the row is on printed p.179. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#111

Guide: | Honda-GM 3220 | car | 4 | 160 | 10 | 3 | 0 | 2 | 1 | 0 | 0 | 4 | 2/48hrs | 28,000¥ | R3 p.167 |  |

> "Hond" 3220 Turbo 4/8 160 10 3 0 Z Z 0 3 40" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.168
> "Hond" 3210 4 Sports Car 2/ 48 hrs 28.ooo�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.168

Code: `packs-src/sr3e-r3-vehicles/honda-gm-3220.sr3e-vehicle-0074.json:5`, `packs-src/sr3e-r3-vehicles/honda-gm-3220.sr3e-vehicle-0074.json:20`, `packs-src/sr3e-r3-vehicles/honda-gm-3220.sr3e-vehicle-0074.json:28`, `packs-src/sr3e-r3-vehicles/honda-gm-3220.sr3e-vehicle-0074.json:32`, `packs-src/sr3e-r3-vehicles/honda-gm-3220.sr3e-vehicle-0074.json:36`, `packs-src/sr3e-r3-vehicles/honda-gm-3220.sr3e-vehicle-0074.json:40`, `packs-src/sr3e-r3-vehicles/honda-gm-3220.sr3e-vehicle-0074.json:44`, `packs-src/sr3e-r3-vehicles/honda-gm-3220.sr3e-vehicle-0074.json:52`, `packs-src/sr3e-r3-vehicles/honda-gm-3220.sr3e-vehicle-0074.json:56`, `packs-src/sr3e-r3-vehicles/honda-gm-3220.sr3e-vehicle-0074.json:12`, `packs-src/sr3e-r3-vehicles/honda-gm-3220.sr3e-vehicle-0074.json:10`, `packs-src/sr3e-r3-vehicles/honda-gm-3220.sr3e-vehicle-0074.json:13`

Figures agree. Pack bookPage says R3 p.167; the row is on printed p.168. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#112

Guide: | Honda-GM 3220 Turbo | car | 4 | 190 | 14 | 3 | 0 | 1 | 2 | 0 | 0 | 4 | 3/72hrs | 44,000¥ | R3 p.167 |  |

> "Saab Dynarnir 4/8 190 14 3 0 3 0 3 40" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.168
> "Saab Dynarnlr Zd . G (60I) 5.4 kml l Sports Car 3171 hrs 44.ooo�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.168

Code: `packs-src/sr3e-r3-vehicles/honda-gm-3220-turbo.sr3e-vehicle-0075.json:5`, `packs-src/sr3e-r3-vehicles/honda-gm-3220-turbo.sr3e-vehicle-0075.json:20`, `packs-src/sr3e-r3-vehicles/honda-gm-3220-turbo.sr3e-vehicle-0075.json:28`, `packs-src/sr3e-r3-vehicles/honda-gm-3220-turbo.sr3e-vehicle-0075.json:32`, `packs-src/sr3e-r3-vehicles/honda-gm-3220-turbo.sr3e-vehicle-0075.json:36`, `packs-src/sr3e-r3-vehicles/honda-gm-3220-turbo.sr3e-vehicle-0075.json:40`, `packs-src/sr3e-r3-vehicles/honda-gm-3220-turbo.sr3e-vehicle-0075.json:44`, `packs-src/sr3e-r3-vehicles/honda-gm-3220-turbo.sr3e-vehicle-0075.json:52`, `packs-src/sr3e-r3-vehicles/honda-gm-3220-turbo.sr3e-vehicle-0075.json:56`, `packs-src/sr3e-r3-vehicles/honda-gm-3220-turbo.sr3e-vehicle-0075.json:12`, `packs-src/sr3e-r3-vehicles/honda-gm-3220-turbo.sr3e-vehicle-0075.json:10`, `packs-src/sr3e-r3-vehicles/honda-gm-3220-turbo.sr3e-vehicle-0075.json:13`

Figures agree. Pack bookPage says R3 p.167; the row is on printed p.168. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#114

Guide: | Hughes WK-2 | helicopter | 5 | 190 | 14 | 4 | 0 | 3 | 3 | 0 | 1 | 2 | 13/13 Days | 257,500¥ | SR3 p.310 · R3 p.184 |  |

> "Hughes Alrstar 4 200 10 1 0 3 4" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.184

Code: `packs-src/sr3e-sr3-vehicles/hughes-wk-2.sr3e-vehicle-0178.json:5`, `packs-src/sr3e-sr3-vehicles/hughes-wk-2.sr3e-vehicle-0178.json:20`, `packs-src/sr3e-sr3-vehicles/hughes-wk-2.sr3e-vehicle-0178.json:28`, `packs-src/sr3e-sr3-vehicles/hughes-wk-2.sr3e-vehicle-0178.json:32`, `packs-src/sr3e-sr3-vehicles/hughes-wk-2.sr3e-vehicle-0178.json:36`, `packs-src/sr3e-sr3-vehicles/hughes-wk-2.sr3e-vehicle-0178.json:40`, `packs-src/sr3e-sr3-vehicles/hughes-wk-2.sr3e-vehicle-0178.json:44`, `packs-src/sr3e-sr3-vehicles/hughes-wk-2.sr3e-vehicle-0178.json:52`, `packs-src/sr3e-sr3-vehicles/hughes-wk-2.sr3e-vehicle-0178.json:56`, `packs-src/sr3e-sr3-vehicles/hughes-wk-2.sr3e-vehicle-0178.json:12`, `packs-src/sr3e-sr3-vehicles/hughes-wk-2.sr3e-vehicle-0178.json:10`, `packs-src/sr3e-sr3-vehicles/hughes-wk-2.sr3e-vehicle-0178.json:13`

Figure differs from the book. Cargo: book 70 (page zoomed), pack 72. (R3 row not legible in the OCR text; figures read from the page image.) Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#120

Guide: | KM Triton Class Submarine | submarine | 5 | 0 | 10 | 7 | 3 | 0 | 5 | 0 | 2 | 0 | - | 435,000,000¥ | R3 p.188 |  |

> "Similar M odels: Wuxlng Zhen Lilo-Class" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.188

Code: `packs-src/sr3e-r3-vehicles/km-triton-class-submarine.sr3e-vehicle-0186.json:5`, `packs-src/sr3e-r3-vehicles/km-triton-class-submarine.sr3e-vehicle-0186.json:20`, `packs-src/sr3e-r3-vehicles/km-triton-class-submarine.sr3e-vehicle-0186.json:28`, `packs-src/sr3e-r3-vehicles/km-triton-class-submarine.sr3e-vehicle-0186.json:32`, `packs-src/sr3e-r3-vehicles/km-triton-class-submarine.sr3e-vehicle-0186.json:36`, `packs-src/sr3e-r3-vehicles/km-triton-class-submarine.sr3e-vehicle-0186.json:40`, `packs-src/sr3e-r3-vehicles/km-triton-class-submarine.sr3e-vehicle-0186.json:44`, `packs-src/sr3e-r3-vehicles/km-triton-class-submarine.sr3e-vehicle-0186.json:52`, `packs-src/sr3e-r3-vehicles/km-triton-class-submarine.sr3e-vehicle-0186.json:56`, `packs-src/sr3e-r3-vehicles/km-triton-class-submarine.sr3e-vehicle-0186.json:12`, `packs-src/sr3e-r3-vehicles/km-triton-class-submarine.sr3e-vehicle-0186.json:10`, `packs-src/sr3e-r3-vehicles/km-triton-class-submarine.sr3e-vehicle-0186.json:13`

Figure differs from the book. Speed: book 30/20 (10/2), pack 0; Accel: book 1 (1), pack 10; Sig: book 5/4 (5/3), pack 0; Autonav: book 3, pack 5. (R3 row not legible in the OCR text; figures read from the page image.) Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#121

Guide: | KS Vaneyev Class Patrol Sub | submarine | 3 | 0 | 20 | 4 | 9 | 0 | 8 | 0 | 4 | 0 | - | 210,000,000¥ | R3 p.189 |  |

> "Kvalner - M"ersk Triton -Class" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.189

Code: `packs-src/sr3e-r3-vehicles/ks-vaneyev-class-patrol-sub.sr3e-vehicle-0191.json:5`, `packs-src/sr3e-r3-vehicles/ks-vaneyev-class-patrol-sub.sr3e-vehicle-0191.json:20`, `packs-src/sr3e-r3-vehicles/ks-vaneyev-class-patrol-sub.sr3e-vehicle-0191.json:28`, `packs-src/sr3e-r3-vehicles/ks-vaneyev-class-patrol-sub.sr3e-vehicle-0191.json:32`, `packs-src/sr3e-r3-vehicles/ks-vaneyev-class-patrol-sub.sr3e-vehicle-0191.json:36`, `packs-src/sr3e-r3-vehicles/ks-vaneyev-class-patrol-sub.sr3e-vehicle-0191.json:40`, `packs-src/sr3e-r3-vehicles/ks-vaneyev-class-patrol-sub.sr3e-vehicle-0191.json:44`, `packs-src/sr3e-r3-vehicles/ks-vaneyev-class-patrol-sub.sr3e-vehicle-0191.json:52`, `packs-src/sr3e-r3-vehicles/ks-vaneyev-class-patrol-sub.sr3e-vehicle-0191.json:56`, `packs-src/sr3e-r3-vehicles/ks-vaneyev-class-patrol-sub.sr3e-vehicle-0191.json:12`, `packs-src/sr3e-r3-vehicles/ks-vaneyev-class-patrol-sub.sr3e-vehicle-0191.json:10`, `packs-src/sr3e-r3-vehicles/ks-vaneyev-class-patrol-sub.sr3e-vehicle-0191.json:13`

Figure differs from the book. Speed: book 45/30 (20/17), pack 0; Accel: book 3 (2), pack 20; Sig: book 6/4 (8/8), pack 0; Autonav: book 3, pack 8. (R3 row not legible in the OCR text; figures read from the page image.) Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#122

Guide: | LAV-103 Striker Light Tank | military | 5 | 75 | 5 | 7 | 15 | 3 | 2 | 0 | 0 | 3 | 26/26days | 305,100¥ | R3 p.163 |  |

> "LAV- i03 Stnker 5/4 75 5 7 15 3 2 3 0 1.86 5" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.164

Code: `packs-src/sr3e-r3-vehicles/lav-103-striker-light-tank.sr3e-vehicle-0033.json:5`, `packs-src/sr3e-r3-vehicles/lav-103-striker-light-tank.sr3e-vehicle-0033.json:20`, `packs-src/sr3e-r3-vehicles/lav-103-striker-light-tank.sr3e-vehicle-0033.json:28`, `packs-src/sr3e-r3-vehicles/lav-103-striker-light-tank.sr3e-vehicle-0033.json:32`, `packs-src/sr3e-r3-vehicles/lav-103-striker-light-tank.sr3e-vehicle-0033.json:36`, `packs-src/sr3e-r3-vehicles/lav-103-striker-light-tank.sr3e-vehicle-0033.json:40`, `packs-src/sr3e-r3-vehicles/lav-103-striker-light-tank.sr3e-vehicle-0033.json:44`, `packs-src/sr3e-r3-vehicles/lav-103-striker-light-tank.sr3e-vehicle-0033.json:52`, `packs-src/sr3e-r3-vehicles/lav-103-striker-light-tank.sr3e-vehicle-0033.json:56`, `packs-src/sr3e-r3-vehicles/lav-103-striker-light-tank.sr3e-vehicle-0033.json:12`, `packs-src/sr3e-r3-vehicles/lav-103-striker-light-tank.sr3e-vehicle-0033.json:10`, `packs-src/sr3e-r3-vehicles/lav-103-striker-light-tank.sr3e-vehicle-0033.json:13`

Figures agree. Pack bookPage says R3 p.163; the row is on printed p.164. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#124

Guide: | Land Rover Model 2046(Pickup) | car | 3 | 100 | 7 | 4 | 0 | 2 | 1 | 0 | 0 | 4 | 2/48hrs | 29,000¥ | R3 p.166 |  |

> "l. R. 1046 Pickup 3/3 100 7 4 0 2 I 0 18 700" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.167
> "L. R. 1046 Pickup 2 + 1b 1d + Ih +- Ix D (OO1) 6 km/ I 5UV 2/48 hrs 29.000�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.167

Code: `packs-src/sr3e-r3-vehicles/land-rover-model-2046-pickup.sr3e-vehicle-0062.json:5`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-pickup.sr3e-vehicle-0062.json:20`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-pickup.sr3e-vehicle-0062.json:28`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-pickup.sr3e-vehicle-0062.json:32`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-pickup.sr3e-vehicle-0062.json:36`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-pickup.sr3e-vehicle-0062.json:40`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-pickup.sr3e-vehicle-0062.json:44`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-pickup.sr3e-vehicle-0062.json:52`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-pickup.sr3e-vehicle-0062.json:56`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-pickup.sr3e-vehicle-0062.json:12`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-pickup.sr3e-vehicle-0062.json:10`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-pickup.sr3e-vehicle-0062.json:13`

Figures agree. Pack bookPage says R3 p.166; the row is on printed p.167. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#125

Guide: | Land Rover Model 2046(Van) | car | 3 | 100 | 7 | 4 | 0 | 2 | 2 | 0 | 0 | 5 | 2/48hrs | 32,000¥ | R3 p.166 |  |

> "l. R. 1046 Van 3/5 100 7 4 0 2 2 0 II 750" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.167

Code: `packs-src/sr3e-r3-vehicles/land-rover-model-2046-van.sr3e-vehicle-0061.json:5`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-van.sr3e-vehicle-0061.json:20`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-van.sr3e-vehicle-0061.json:28`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-van.sr3e-vehicle-0061.json:32`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-van.sr3e-vehicle-0061.json:36`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-van.sr3e-vehicle-0061.json:40`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-van.sr3e-vehicle-0061.json:44`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-van.sr3e-vehicle-0061.json:52`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-van.sr3e-vehicle-0061.json:56`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-van.sr3e-vehicle-0061.json:12`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-van.sr3e-vehicle-0061.json:10`, `packs-src/sr3e-r3-vehicles/land-rover-model-2046-van.sr3e-vehicle-0061.json:13`

Figures agree. Pack bookPage says R3 p.166; the row is on printed p.167. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#127

Guide: | Lear-Cessna Platinum II | fixedwing | 4 | 800 | 40 | 6 | 0 | 3 | 4 | 0 | 2 | 4 | 26/26 days | 427,000¥ | R3 p.180 |  |

> "135/ 800 40 6 0 3 2 427 .000'11" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.181

Code: `packs-src/sr3e-r3-vehicles/lear-cessna-platinum-ii.sr3e-vehicle-0135.json:5`, `packs-src/sr3e-r3-vehicles/lear-cessna-platinum-ii.sr3e-vehicle-0135.json:21`, `packs-src/sr3e-r3-vehicles/lear-cessna-platinum-ii.sr3e-vehicle-0135.json:29`, `packs-src/sr3e-r3-vehicles/lear-cessna-platinum-ii.sr3e-vehicle-0135.json:33`, `packs-src/sr3e-r3-vehicles/lear-cessna-platinum-ii.sr3e-vehicle-0135.json:37`, `packs-src/sr3e-r3-vehicles/lear-cessna-platinum-ii.sr3e-vehicle-0135.json:41`, `packs-src/sr3e-r3-vehicles/lear-cessna-platinum-ii.sr3e-vehicle-0135.json:45`, `packs-src/sr3e-r3-vehicles/lear-cessna-platinum-ii.sr3e-vehicle-0135.json:53`, `packs-src/sr3e-r3-vehicles/lear-cessna-platinum-ii.sr3e-vehicle-0135.json:57`, `packs-src/sr3e-r3-vehicles/lear-cessna-platinum-ii.sr3e-vehicle-0135.json:12`, `packs-src/sr3e-r3-vehicles/lear-cessna-platinum-ii.sr3e-vehicle-0135.json:10`, `packs-src/sr3e-r3-vehicles/lear-cessna-platinum-ii.sr3e-vehicle-0135.json:13`

Figures agree. book Speed prints 135/800; pack 800. Pack bookPage says R3 p.180; the row is on printed p.181. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#128

Guide: | Leyland-Rover Trans(E Cl Bed) | car | 4 | 90 | 5 | 4 | 0 | 5 | 2 | 0 | 0 | 3 | 3/72hrs | 49,000¥ | R3 p.170 |  |

> "L-R Trans. (f. C. B.) 4/8 90 5 4 0 5 2 0 70 1.100" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171
> "mCBulldog 1 + Ib Id + Ix 0 ( 100 I) 4km~ VM 9/9 days 4 9 ,0 0 0 �" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171

Code: `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-cl-bed.sr3e-vehicle-0105.json:5`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-cl-bed.sr3e-vehicle-0105.json:20`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-cl-bed.sr3e-vehicle-0105.json:28`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-cl-bed.sr3e-vehicle-0105.json:32`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-cl-bed.sr3e-vehicle-0105.json:36`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-cl-bed.sr3e-vehicle-0105.json:40`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-cl-bed.sr3e-vehicle-0105.json:44`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-cl-bed.sr3e-vehicle-0105.json:52`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-cl-bed.sr3e-vehicle-0105.json:56`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-cl-bed.sr3e-vehicle-0105.json:12`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-cl-bed.sr3e-vehicle-0105.json:10`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-cl-bed.sr3e-vehicle-0105.json:13`

Figures agree. Pack bookPage says R3 p.170; the row is on printed p.171. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#129

Guide: | Leyland-Rover Trans(E Mini) | car | 4 | 90 | 5 | 4 | 0 | 5 | 2 | 0 | 0 | 5 | 3/72hrs | 52,000¥ | R3 p.170 |  |

> "L-R Trans. (f. C. B.) 4/8 90 5 4 0 5 2 0 70 1.100" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171

Code: `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-mini.sr3e-vehicle-0106.json:5`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-mini.sr3e-vehicle-0106.json:20`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-mini.sr3e-vehicle-0106.json:28`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-mini.sr3e-vehicle-0106.json:32`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-mini.sr3e-vehicle-0106.json:36`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-mini.sr3e-vehicle-0106.json:40`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-mini.sr3e-vehicle-0106.json:44`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-mini.sr3e-vehicle-0106.json:52`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-mini.sr3e-vehicle-0106.json:56`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-mini.sr3e-vehicle-0106.json:12`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-mini.sr3e-vehicle-0106.json:10`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-mini.sr3e-vehicle-0106.json:13`

Figures agree. Pack bookPage says R3 p.170; the row is on printed p.171. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#130

Guide: | Leyland-Rover Trans(E Pickup) | car | 4 | 90 | 5 | 4 | 0 | 5 | 2 | 0 | 0 | 3 | 3/72hrs | 49,000¥ | R3 p.170 |  |

> "L-R Trans. (f. C. B.) 4/8 90 5 4 0 5 2 0 70 1.100" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171
> "mCBulldog 1 + Ib Id + Ix 0 ( 100 I) 4km~ VM 9/9 days 4 9 ,0 0 0 �" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171

Code: `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-pickup.sr3e-vehicle-0107.json:5`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-pickup.sr3e-vehicle-0107.json:20`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-pickup.sr3e-vehicle-0107.json:28`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-pickup.sr3e-vehicle-0107.json:32`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-pickup.sr3e-vehicle-0107.json:36`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-pickup.sr3e-vehicle-0107.json:40`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-pickup.sr3e-vehicle-0107.json:44`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-pickup.sr3e-vehicle-0107.json:52`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-pickup.sr3e-vehicle-0107.json:56`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-pickup.sr3e-vehicle-0107.json:12`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-pickup.sr3e-vehicle-0107.json:10`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-e-pickup.sr3e-vehicle-0107.json:13`

Figures agree. Pack bookPage says R3 p.170; the row is on printed p.171. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#131

Guide: | Leyland-Rover Trans(G Cl Bed) | car | 4 | 105 | 8 | 4 | 0 | 2 | 2 | 0 | 0 | 4 | 3/72hrs | 51,000¥ | R3 p.170 |  |

> "L-R Trans. (G. C. B) 4/8 105 8 4 0 2 0 44" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171
> "mCBulldog 1 + Ib Id + Ix 0 ( 100 I) 4km~ VM 9/9 days 4 9 ,0 0 0 � 3/ 71 hrs 5 1 .0 0 0 �" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171

Code: `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-cl-bed.sr3e-vehicle-0108.json:5`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-cl-bed.sr3e-vehicle-0108.json:20`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-cl-bed.sr3e-vehicle-0108.json:28`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-cl-bed.sr3e-vehicle-0108.json:32`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-cl-bed.sr3e-vehicle-0108.json:36`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-cl-bed.sr3e-vehicle-0108.json:40`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-cl-bed.sr3e-vehicle-0108.json:44`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-cl-bed.sr3e-vehicle-0108.json:52`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-cl-bed.sr3e-vehicle-0108.json:56`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-cl-bed.sr3e-vehicle-0108.json:12`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-cl-bed.sr3e-vehicle-0108.json:10`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-cl-bed.sr3e-vehicle-0108.json:13`

Figures agree. Pack bookPage says R3 p.170; the row is on printed p.171. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#132

Guide: | Leyland-Rover Trans(G Mini) | car | 4 | 105 | 8 | 4 | 0 | 2 | 2 | 0 | 0 | 6 | 3/72hrs | 51,000¥ | R3 p.170 |  |

> "L-R Trans. (G. C. B) 4/8 105 8 4 0 2 0 44" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171
> "mCBulldog 1 + Ib Id + Ix 0 ( 100 I) 4km~ VM 9/9 days 4 9 ,0 0 0 � 3/ 71 hrs 5 1 .0 0 0 �" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171

Code: `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-mini.sr3e-vehicle-0109.json:5`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-mini.sr3e-vehicle-0109.json:20`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-mini.sr3e-vehicle-0109.json:28`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-mini.sr3e-vehicle-0109.json:32`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-mini.sr3e-vehicle-0109.json:36`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-mini.sr3e-vehicle-0109.json:40`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-mini.sr3e-vehicle-0109.json:44`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-mini.sr3e-vehicle-0109.json:52`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-mini.sr3e-vehicle-0109.json:56`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-mini.sr3e-vehicle-0109.json:12`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-mini.sr3e-vehicle-0109.json:10`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-mini.sr3e-vehicle-0109.json:13`

Figures agree. Pack bookPage says R3 p.170; the row is on printed p.171. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#133

Guide: | Leyland-Rover Trans(G Pickup) | car | 4 | 105 | 8 | 4 | 0 | 2 | 2 | 0 | 0 | 3 | 3/72hrs | 51,000¥ | R3 p.170 |  |

> "L-R Trans. (G. C. B) 4/8 105 8 4 0 2 0 44" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171
> "mCBulldog 1 + Ib Id + Ix 0 ( 100 I) 4km~ VM 9/9 days 4 9 ,0 0 0 � 3/ 71 hrs 5 1 .0 0 0 �" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171

Code: `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-pickup.sr3e-vehicle-0110.json:5`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-pickup.sr3e-vehicle-0110.json:20`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-pickup.sr3e-vehicle-0110.json:28`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-pickup.sr3e-vehicle-0110.json:32`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-pickup.sr3e-vehicle-0110.json:36`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-pickup.sr3e-vehicle-0110.json:40`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-pickup.sr3e-vehicle-0110.json:44`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-pickup.sr3e-vehicle-0110.json:52`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-pickup.sr3e-vehicle-0110.json:56`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-pickup.sr3e-vehicle-0110.json:12`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-pickup.sr3e-vehicle-0110.json:10`, `packs-src/sr3e-r3-vehicles/leyland-rover-trans-g-pickup.sr3e-vehicle-0110.json:13`

Figures agree. Pack bookPage says R3 p.170; the row is on printed p.171. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#134

Guide: | Leyland-Zil Tsarina(E) | car | 4 | 60 | 4 | 3 | 0 | 5 | 1 | 0 | 0 | 2 | 2/24hrs | 16,000¥ | R3 p.168 |  |

> "L-Z Tsarina (El 4/ 8 60 4 3 0 5 1 0 2 50" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.169

Code: `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-e.sr3e-vehicle-0085.json:5`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-e.sr3e-vehicle-0085.json:20`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-e.sr3e-vehicle-0085.json:28`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-e.sr3e-vehicle-0085.json:32`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-e.sr3e-vehicle-0085.json:36`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-e.sr3e-vehicle-0085.json:40`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-e.sr3e-vehicle-0085.json:44`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-e.sr3e-vehicle-0085.json:52`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-e.sr3e-vehicle-0085.json:56`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-e.sr3e-vehicle-0085.json:12`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-e.sr3e-vehicle-0085.json:10`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-e.sr3e-vehicle-0085.json:13`

Figures agree. Pack bookPage says R3 p.168; the row is on printed p.169. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#135

Guide: | Leyland-Zil Tsarina(M) | car | 4 | 100 | 6 | 3 | 0 | 4 | 1 | 0 | 0 | 2 | 2/24hrs | 12,500¥ | R3 p.168 |  |

> "l -Z Tsarina (M ) 4/8 100 6 3 0 4 1 0 3 100" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.169

Code: `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-m.sr3e-vehicle-0086.json:5`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-m.sr3e-vehicle-0086.json:20`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-m.sr3e-vehicle-0086.json:28`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-m.sr3e-vehicle-0086.json:32`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-m.sr3e-vehicle-0086.json:36`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-m.sr3e-vehicle-0086.json:40`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-m.sr3e-vehicle-0086.json:44`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-m.sr3e-vehicle-0086.json:52`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-m.sr3e-vehicle-0086.json:56`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-m.sr3e-vehicle-0086.json:12`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-m.sr3e-vehicle-0086.json:10`, `packs-src/sr3e-r3-vehicles/leyland-zil-tsarina-m.sr3e-vehicle-0086.json:13`

Figures agree. Pack bookPage says R3 p.168; the row is on printed p.169. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#137

Guide: | Lockheed C-260 Transport | car | 6 | 600 | 35 | 9 | 12 | 2 | 3 | 0 | 1 | 5 | - | 5,876,500¥ | R3 p.178 |  |

> "lockheed C-Z60 6 150/ 600 35 9 12 2 250 15.000" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.179

Code: `packs-src/sr3e-r3-vehicles/lockheed-c-260-transport.sr3e-vehicle-0124.json:5`, `packs-src/sr3e-r3-vehicles/lockheed-c-260-transport.sr3e-vehicle-0124.json:21`, `packs-src/sr3e-r3-vehicles/lockheed-c-260-transport.sr3e-vehicle-0124.json:29`, `packs-src/sr3e-r3-vehicles/lockheed-c-260-transport.sr3e-vehicle-0124.json:33`, `packs-src/sr3e-r3-vehicles/lockheed-c-260-transport.sr3e-vehicle-0124.json:37`, `packs-src/sr3e-r3-vehicles/lockheed-c-260-transport.sr3e-vehicle-0124.json:41`, `packs-src/sr3e-r3-vehicles/lockheed-c-260-transport.sr3e-vehicle-0124.json:45`, `packs-src/sr3e-r3-vehicles/lockheed-c-260-transport.sr3e-vehicle-0124.json:53`, `packs-src/sr3e-r3-vehicles/lockheed-c-260-transport.sr3e-vehicle-0124.json:57`, `packs-src/sr3e-r3-vehicles/lockheed-c-260-transport.sr3e-vehicle-0124.json:12`, `packs-src/sr3e-r3-vehicles/lockheed-c-260-transport.sr3e-vehicle-0124.json:10`, `packs-src/sr3e-r3-vehicles/lockheed-c-260-transport.sr3e-vehicle-0124.json:13`

Figures agree. book Speed prints 150/600; pack holds 600. Pack bookPage says R3 p.178; the row is on printed p.179. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#139

Guide: | Lone Star Black Mariah USPTV | military | 4 | 100 | 4 | 4 | 9 | 2 | 2 | 0 | 0 | 3 | 12/12days | 115,000¥ | R3 p.170 |  |

> "L. S. Black Mariah 4/6 100 4 4 9 2 0 50" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.171

Code: `packs-src/sr3e-r3-vehicles/lone-star-black-mariah-usptv.sr3e-vehicle-0111.json:5`, `packs-src/sr3e-r3-vehicles/lone-star-black-mariah-usptv.sr3e-vehicle-0111.json:20`, `packs-src/sr3e-r3-vehicles/lone-star-black-mariah-usptv.sr3e-vehicle-0111.json:28`, `packs-src/sr3e-r3-vehicles/lone-star-black-mariah-usptv.sr3e-vehicle-0111.json:32`, `packs-src/sr3e-r3-vehicles/lone-star-black-mariah-usptv.sr3e-vehicle-0111.json:36`, `packs-src/sr3e-r3-vehicles/lone-star-black-mariah-usptv.sr3e-vehicle-0111.json:40`, `packs-src/sr3e-r3-vehicles/lone-star-black-mariah-usptv.sr3e-vehicle-0111.json:44`, `packs-src/sr3e-r3-vehicles/lone-star-black-mariah-usptv.sr3e-vehicle-0111.json:52`, `packs-src/sr3e-r3-vehicles/lone-star-black-mariah-usptv.sr3e-vehicle-0111.json:56`, `packs-src/sr3e-r3-vehicles/lone-star-black-mariah-usptv.sr3e-vehicle-0111.json:12`, `packs-src/sr3e-r3-vehicles/lone-star-black-mariah-usptv.sr3e-vehicle-0111.json:10`, `packs-src/sr3e-r3-vehicles/lone-star-black-mariah-usptv.sr3e-vehicle-0111.json:13`

Figures agree. Pack bookPage says R3 p.170; the row is on printed p.171. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#142

Guide: | Lone Star SWAT Hovertruck | hovercraft | 4 | 120 | 8 | 4 | 6 | 2 | 3 | 0 | 0 | 7 | 17/17 days | 214,000¥ | R3 p.182 |  |

> "L. S. SWAT 4 120 8 4 6 2 3 0 28 810" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.183
> "M . KVP, 14T (P) 2 3d D (4SO I) 0 .75 km/ I Med . Hover 2 17/17 days 214.ooo�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.183

Code: `packs-src/sr3e-r3-vehicles/lone-star-swat-hovertruck.sr3e-vehicle-0147.json:5`, `packs-src/sr3e-r3-vehicles/lone-star-swat-hovertruck.sr3e-vehicle-0147.json:20`, `packs-src/sr3e-r3-vehicles/lone-star-swat-hovertruck.sr3e-vehicle-0147.json:28`, `packs-src/sr3e-r3-vehicles/lone-star-swat-hovertruck.sr3e-vehicle-0147.json:32`, `packs-src/sr3e-r3-vehicles/lone-star-swat-hovertruck.sr3e-vehicle-0147.json:36`, `packs-src/sr3e-r3-vehicles/lone-star-swat-hovertruck.sr3e-vehicle-0147.json:40`, `packs-src/sr3e-r3-vehicles/lone-star-swat-hovertruck.sr3e-vehicle-0147.json:44`, `packs-src/sr3e-r3-vehicles/lone-star-swat-hovertruck.sr3e-vehicle-0147.json:52`, `packs-src/sr3e-r3-vehicles/lone-star-swat-hovertruck.sr3e-vehicle-0147.json:56`, `packs-src/sr3e-r3-vehicles/lone-star-swat-hovertruck.sr3e-vehicle-0147.json:12`, `packs-src/sr3e-r3-vehicles/lone-star-swat-hovertruck.sr3e-vehicle-0147.json:10`, `packs-src/sr3e-r3-vehicles/lone-star-swat-hovertruck.sr3e-vehicle-0147.json:13`

Figures agree. Pack bookPage says R3 p.182; the row is on printed p.183. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#143

Guide: | Luftschiffbau LA-2049 | airship | 3 | 200 | 10 | 8 | 4 | 3 | 2 | 0 | 1 | 3 | 16/16 days | 318,000¥ | R3 p.191 |  |

> "L LA-2049 3 200 10 8 4 3 2 128 ................" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.192

Code: `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2049.sr3e-vehicle-0201.json:5`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2049.sr3e-vehicle-0201.json:20`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2049.sr3e-vehicle-0201.json:28`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2049.sr3e-vehicle-0201.json:32`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2049.sr3e-vehicle-0201.json:36`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2049.sr3e-vehicle-0201.json:40`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2049.sr3e-vehicle-0201.json:44`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2049.sr3e-vehicle-0201.json:52`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2049.sr3e-vehicle-0201.json:56`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2049.sr3e-vehicle-0201.json:12`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2049.sr3e-vehicle-0201.json:10`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2049.sr3e-vehicle-0201.json:13`

Figures agree. Pack bookPage says R3 p.191; the row is on printed p.192. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#144

Guide: | Luftschiffbau LA-2051-C | airship | 3 | 140 | 8 | 8 | 1 | 3 | 3 | 0 | 1 | 3 | 16/16 days | 310,000¥ | R3 p.191 |  |

> "L. LA- lOS! -C 3 140 8 8 3 3 110 Cost" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.192

Code: `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2051-c.sr3e-vehicle-0202.json:5`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2051-c.sr3e-vehicle-0202.json:20`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2051-c.sr3e-vehicle-0202.json:28`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2051-c.sr3e-vehicle-0202.json:32`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2051-c.sr3e-vehicle-0202.json:36`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2051-c.sr3e-vehicle-0202.json:40`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2051-c.sr3e-vehicle-0202.json:44`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2051-c.sr3e-vehicle-0202.json:52`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2051-c.sr3e-vehicle-0202.json:56`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2051-c.sr3e-vehicle-0202.json:12`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2051-c.sr3e-vehicle-0202.json:10`, `packs-src/sr3e-r3-vehicles/luftschiffbau-la-2051-c.sr3e-vehicle-0202.json:13`

Figures agree. Pack bookPage says R3 p.191; the row is on printed p.192. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#147

Guide: | MF Akihito-Class Supercarrier | ship | 5 | 45 | 3 | 9 | 12 | 1 | 4 | 0 | 10 | 0 | - | 999,999,999¥ | R3 p.186 |  |

> "................ ........................... ............................................................................ ............................" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.186

Code: `packs-src/sr3e-r3-vehicles/mf-akihito-class-supercarrier.sr3e-vehicle-0180.json:5`, `packs-src/sr3e-r3-vehicles/mf-akihito-class-supercarrier.sr3e-vehicle-0180.json:20`, `packs-src/sr3e-r3-vehicles/mf-akihito-class-supercarrier.sr3e-vehicle-0180.json:28`, `packs-src/sr3e-r3-vehicles/mf-akihito-class-supercarrier.sr3e-vehicle-0180.json:32`, `packs-src/sr3e-r3-vehicles/mf-akihito-class-supercarrier.sr3e-vehicle-0180.json:36`, `packs-src/sr3e-r3-vehicles/mf-akihito-class-supercarrier.sr3e-vehicle-0180.json:40`, `packs-src/sr3e-r3-vehicles/mf-akihito-class-supercarrier.sr3e-vehicle-0180.json:44`, `packs-src/sr3e-r3-vehicles/mf-akihito-class-supercarrier.sr3e-vehicle-0180.json:52`, `packs-src/sr3e-r3-vehicles/mf-akihito-class-supercarrier.sr3e-vehicle-0180.json:56`, `packs-src/sr3e-r3-vehicles/mf-akihito-class-supercarrier.sr3e-vehicle-0180.json:12`, `packs-src/sr3e-r3-vehicles/mf-akihito-class-supercarrier.sr3e-vehicle-0180.json:10`, `packs-src/sr3e-r3-vehicles/mf-akihito-class-supercarrier.sr3e-vehicle-0180.json:13`

Figure differs from the book. Cost: book prints 9 billion nuyen, pack has 999999999; book Speed prints 45 (20). (R3 row not legible in the OCR text; figures read from the page image.) Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#148

Guide: | Marine Technologies Dolphin II | boat | 3 | 45 | 4 | 8 | 0 | 2 | 4 | 0 | 1 | 1 | 11/11days | 125,000¥ | R3 p.162 |  |

> "M. T. Dolphin II 3 45 4 8 0 2/ 2 2 I/O 912]0 PSI 625" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.163

Code: `packs-src/sr3e-r3-vehicles/marine-technologies-dolphin-ii.sr3e-vehicle-0029.json:5`, `packs-src/sr3e-r3-vehicles/marine-technologies-dolphin-ii.sr3e-vehicle-0029.json:20`, `packs-src/sr3e-r3-vehicles/marine-technologies-dolphin-ii.sr3e-vehicle-0029.json:28`, `packs-src/sr3e-r3-vehicles/marine-technologies-dolphin-ii.sr3e-vehicle-0029.json:32`, `packs-src/sr3e-r3-vehicles/marine-technologies-dolphin-ii.sr3e-vehicle-0029.json:36`, `packs-src/sr3e-r3-vehicles/marine-technologies-dolphin-ii.sr3e-vehicle-0029.json:40`, `packs-src/sr3e-r3-vehicles/marine-technologies-dolphin-ii.sr3e-vehicle-0029.json:44`, `packs-src/sr3e-r3-vehicles/marine-technologies-dolphin-ii.sr3e-vehicle-0029.json:52`, `packs-src/sr3e-r3-vehicles/marine-technologies-dolphin-ii.sr3e-vehicle-0029.json:56`, `packs-src/sr3e-r3-vehicles/marine-technologies-dolphin-ii.sr3e-vehicle-0029.json:12`, `packs-src/sr3e-r3-vehicles/marine-technologies-dolphin-ii.sr3e-vehicle-0029.json:10`, `packs-src/sr3e-r3-vehicles/marine-technologies-dolphin-ii.sr3e-vehicle-0029.json:13`

Figures agree. Pack bookPage says R3 p.162; the row is on printed p.163. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#151

Guide: | Mitsubishi Runabout | car | 4 | 75 | 5 | 3 | 0 | 5 | 1 | 0 | 0 | 1 | 2/24hrs | 12,200¥ | R3 p.168 |  |

> "M . Runabout 4/8 75 5 3 0 5 1 0 1 50" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.169
> "M . Runabout " E (200 J>F) 0 .5 km/ Pf Subcompact 2124 hrs 12.200�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.169

Code: `packs-src/sr3e-r3-vehicles/mitsubishi-runabout.sr3e-vehicle-0088.json:5`, `packs-src/sr3e-r3-vehicles/mitsubishi-runabout.sr3e-vehicle-0088.json:20`, `packs-src/sr3e-r3-vehicles/mitsubishi-runabout.sr3e-vehicle-0088.json:28`, `packs-src/sr3e-r3-vehicles/mitsubishi-runabout.sr3e-vehicle-0088.json:32`, `packs-src/sr3e-r3-vehicles/mitsubishi-runabout.sr3e-vehicle-0088.json:36`, `packs-src/sr3e-r3-vehicles/mitsubishi-runabout.sr3e-vehicle-0088.json:40`, `packs-src/sr3e-r3-vehicles/mitsubishi-runabout.sr3e-vehicle-0088.json:44`, `packs-src/sr3e-r3-vehicles/mitsubishi-runabout.sr3e-vehicle-0088.json:52`, `packs-src/sr3e-r3-vehicles/mitsubishi-runabout.sr3e-vehicle-0088.json:56`, `packs-src/sr3e-r3-vehicles/mitsubishi-runabout.sr3e-vehicle-0088.json:12`, `packs-src/sr3e-r3-vehicles/mitsubishi-runabout.sr3e-vehicle-0088.json:10`, `packs-src/sr3e-r3-vehicles/mitsubishi-runabout.sr3e-vehicle-0088.json:13`

Figures agree. Pack bookPage says R3 p.168; the row is on printed p.169. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#155

Guide: | Mostrans KVP-14T(passenger) | hovercraft | 4 | 180 | 9 | 4 | 0 | 2 | 1 | 0 | 0 | 11 | 8/8 days | 143,000¥ | R3 p.182 |  |

> "Mostrans KVp� 14T 4 180 9 4 0 2 0 12 800" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.183
> "Med. Hover I B!8 days I 43,ooo�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.183

Code: `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-passenger.sr3e-vehicle-0149.json:5`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-passenger.sr3e-vehicle-0149.json:20`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-passenger.sr3e-vehicle-0149.json:28`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-passenger.sr3e-vehicle-0149.json:32`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-passenger.sr3e-vehicle-0149.json:36`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-passenger.sr3e-vehicle-0149.json:40`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-passenger.sr3e-vehicle-0149.json:44`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-passenger.sr3e-vehicle-0149.json:52`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-passenger.sr3e-vehicle-0149.json:56`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-passenger.sr3e-vehicle-0149.json:12`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-passenger.sr3e-vehicle-0149.json:10`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-passenger.sr3e-vehicle-0149.json:13`

Figures agree. Pack bookPage says R3 p.182; the row is on printed p.183. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#156

Guide: | Mostrans KVP-14T(standard) | hovercraft | 4 | 180 | 9 | 4 | 0 | 2 | 1 | 0 | 0 | 2 | 7/7 days | 124,000¥ | R3 p.182 |  |

> "Mostrans KVp� 14T 4 180 9 4 0 2 0 12 800" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.183
> "2 2d Med. Hover I 7/ 7 days I 24.000�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.183

Code: `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-standard.sr3e-vehicle-0148.json:5`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-standard.sr3e-vehicle-0148.json:20`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-standard.sr3e-vehicle-0148.json:28`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-standard.sr3e-vehicle-0148.json:32`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-standard.sr3e-vehicle-0148.json:36`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-standard.sr3e-vehicle-0148.json:40`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-standard.sr3e-vehicle-0148.json:44`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-standard.sr3e-vehicle-0148.json:52`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-standard.sr3e-vehicle-0148.json:56`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-standard.sr3e-vehicle-0148.json:12`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-standard.sr3e-vehicle-0148.json:10`, `packs-src/sr3e-r3-vehicles/mostrans-kvp-14t-standard.sr3e-vehicle-0148.json:13`

Figures agree. Pack bookPage says R3 p.182; the row is on printed p.183. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#157

Guide: | N-C Bergen(tractor) | fixedwing | 3 | 90 | 2 | 8 | 6 | 1 | 4 | 0 | 2 | 6 | 38/38 days | 750,000¥ | R3 p.192 |  |

> "L LA-2049 3 200 10 8 4 3 2 128 ................" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.192

Code: `packs-src/sr3e-r3-vehicles/n-c-bergen-tractor.sr3e-vehicle-0203.json:5`, `packs-src/sr3e-r3-vehicles/n-c-bergen-tractor.sr3e-vehicle-0203.json:20`, `packs-src/sr3e-r3-vehicles/n-c-bergen-tractor.sr3e-vehicle-0203.json:28`, `packs-src/sr3e-r3-vehicles/n-c-bergen-tractor.sr3e-vehicle-0203.json:32`, `packs-src/sr3e-r3-vehicles/n-c-bergen-tractor.sr3e-vehicle-0203.json:36`, `packs-src/sr3e-r3-vehicles/n-c-bergen-tractor.sr3e-vehicle-0203.json:40`, `packs-src/sr3e-r3-vehicles/n-c-bergen-tractor.sr3e-vehicle-0203.json:44`, `packs-src/sr3e-r3-vehicles/n-c-bergen-tractor.sr3e-vehicle-0203.json:52`, `packs-src/sr3e-r3-vehicles/n-c-bergen-tractor.sr3e-vehicle-0203.json:56`, `packs-src/sr3e-r3-vehicles/n-c-bergen-tractor.sr3e-vehicle-0203.json:12`, `packs-src/sr3e-r3-vehicles/n-c-bergen-tractor.sr3e-vehicle-0203.json:10`, `packs-src/sr3e-r3-vehicles/n-c-bergen-tractor.sr3e-vehicle-0203.json:13`

Figure differs from the book. Avail: book prints a dash, pack has 38/38 days. (R3 row not legible in the OCR text; figures read from the page image.) Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#161

Guide: | Nissan-Holden Brumby | car | 4 | 100 | 7 | 4 | 0 | 2 | 2 | 0 | 0 | 3 | 2/48hrs | 19,000¥ | R3 p.166 |  |

> "N-H Brumby 4/3 100 7 4 0 2 2 0 12 850" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.167
> "N-H Brumby 2 + Ib 2d D (SO l) 6 km/ I 5UV 2/ 48 hrs 19.000�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.167

Code: `packs-src/sr3e-r3-vehicles/nissan-holden-brumby.sr3e-vehicle-0063.json:5`, `packs-src/sr3e-r3-vehicles/nissan-holden-brumby.sr3e-vehicle-0063.json:20`, `packs-src/sr3e-r3-vehicles/nissan-holden-brumby.sr3e-vehicle-0063.json:28`, `packs-src/sr3e-r3-vehicles/nissan-holden-brumby.sr3e-vehicle-0063.json:32`, `packs-src/sr3e-r3-vehicles/nissan-holden-brumby.sr3e-vehicle-0063.json:36`, `packs-src/sr3e-r3-vehicles/nissan-holden-brumby.sr3e-vehicle-0063.json:40`, `packs-src/sr3e-r3-vehicles/nissan-holden-brumby.sr3e-vehicle-0063.json:44`, `packs-src/sr3e-r3-vehicles/nissan-holden-brumby.sr3e-vehicle-0063.json:52`, `packs-src/sr3e-r3-vehicles/nissan-holden-brumby.sr3e-vehicle-0063.json:56`, `packs-src/sr3e-r3-vehicles/nissan-holden-brumby.sr3e-vehicle-0063.json:12`, `packs-src/sr3e-r3-vehicles/nissan-holden-brumby.sr3e-vehicle-0063.json:10`, `packs-src/sr3e-r3-vehicles/nissan-holden-brumby.sr3e-vehicle-0063.json:13`

Figures agree. Pack bookPage says R3 p.166; the row is on printed p.167. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#165

Guide: | Northrup Wasp PRC-42F | helicopter | 3 | 130 | 15 | 3 | 2 | 4 | 0 | 0 | 2 | 1 | 10/10 Days | 72,000¥ | R3 p.183 |  |

> "N. Wasp PRC�42F 3 130 15 3 2 4 0 2 2 32" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.184

Code: `packs-src/sr3e-r3-vehicles/northrup-wasp-prc-42f.sr3e-vehicle-0157.json:5`, `packs-src/sr3e-r3-vehicles/northrup-wasp-prc-42f.sr3e-vehicle-0157.json:20`, `packs-src/sr3e-r3-vehicles/northrup-wasp-prc-42f.sr3e-vehicle-0157.json:28`, `packs-src/sr3e-r3-vehicles/northrup-wasp-prc-42f.sr3e-vehicle-0157.json:32`, `packs-src/sr3e-r3-vehicles/northrup-wasp-prc-42f.sr3e-vehicle-0157.json:36`, `packs-src/sr3e-r3-vehicles/northrup-wasp-prc-42f.sr3e-vehicle-0157.json:40`, `packs-src/sr3e-r3-vehicles/northrup-wasp-prc-42f.sr3e-vehicle-0157.json:44`, `packs-src/sr3e-r3-vehicles/northrup-wasp-prc-42f.sr3e-vehicle-0157.json:52`, `packs-src/sr3e-r3-vehicles/northrup-wasp-prc-42f.sr3e-vehicle-0157.json:56`, `packs-src/sr3e-r3-vehicles/northrup-wasp-prc-42f.sr3e-vehicle-0157.json:12`, `packs-src/sr3e-r3-vehicles/northrup-wasp-prc-42f.sr3e-vehicle-0157.json:10`, `packs-src/sr3e-r3-vehicles/northrup-wasp-prc-42f.sr3e-vehicle-0157.json:13`

Figures agree. Pack bookPage says R3 p.183; the row is on printed p.184. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#166

Guide: | Northrup YellowJacket PRC44B | helicopter | 4 | 130 | 15 | 3 | 0 | 3 | 0 | 0 | 2 | 1 | 9/9 days | 52,000¥ | R3 p.183 |  |

> "N. Y-l . I'1!C-44B 4 130 15 3 0 3 0 2 52" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.184

Code: `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44b.sr3e-vehicle-0158.json:5`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44b.sr3e-vehicle-0158.json:20`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44b.sr3e-vehicle-0158.json:28`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44b.sr3e-vehicle-0158.json:32`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44b.sr3e-vehicle-0158.json:36`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44b.sr3e-vehicle-0158.json:40`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44b.sr3e-vehicle-0158.json:44`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44b.sr3e-vehicle-0158.json:52`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44b.sr3e-vehicle-0158.json:56`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44b.sr3e-vehicle-0158.json:12`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44b.sr3e-vehicle-0158.json:10`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44b.sr3e-vehicle-0158.json:13`

Figures agree. Pack bookPage says R3 p.183; the row is on printed p.184. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#167

Guide: | Northrup YellowJacket PRC44F | helicopter | 4 | 130 | 15 | 3 | 2 | 4 | 0 | 0 | 2 | 1 | 10/10 Days | 76,000¥ | R3 p.183 |  |

> "N. Y�I. PRC-44F 4 130 15 3 2 4 0 2 I 17" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.184
> "N. Yo). rRC-44F I Id let (300 I) 0 .4 km/1 VSTOl AUlogyro 2 10/ 10 days 76.000�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.184

Code: `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44f.sr3e-vehicle-0159.json:5`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44f.sr3e-vehicle-0159.json:20`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44f.sr3e-vehicle-0159.json:28`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44f.sr3e-vehicle-0159.json:32`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44f.sr3e-vehicle-0159.json:36`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44f.sr3e-vehicle-0159.json:40`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44f.sr3e-vehicle-0159.json:44`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44f.sr3e-vehicle-0159.json:52`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44f.sr3e-vehicle-0159.json:56`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44f.sr3e-vehicle-0159.json:12`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44f.sr3e-vehicle-0159.json:10`, `packs-src/sr3e-r3-vehicles/northrup-yellowjacket-prc44f.sr3e-vehicle-0159.json:13`

Figures agree. Pack bookPage says R3 p.183; the row is on printed p.184. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#175

Guide: | Rolls-Royce Prairie Cat | car | 3 | 120 | 4 | 4 | 4 | 2 | 3 | 0 | 1 | 6 | 10/10days | 113,400¥ | R3 p.164 |  |

> "R-R Prairie cat 3/2 120 4 4 4 2 3 36 1.008" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.165
> "4d ... lh + l x 2 10/10 days 113.400�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.165

Code: `packs-src/sr3e-r3-vehicles/rolls-royce-prairie-cat.sr3e-vehicle-0044.json:5`, `packs-src/sr3e-r3-vehicles/rolls-royce-prairie-cat.sr3e-vehicle-0044.json:20`, `packs-src/sr3e-r3-vehicles/rolls-royce-prairie-cat.sr3e-vehicle-0044.json:28`, `packs-src/sr3e-r3-vehicles/rolls-royce-prairie-cat.sr3e-vehicle-0044.json:32`, `packs-src/sr3e-r3-vehicles/rolls-royce-prairie-cat.sr3e-vehicle-0044.json:36`, `packs-src/sr3e-r3-vehicles/rolls-royce-prairie-cat.sr3e-vehicle-0044.json:40`, `packs-src/sr3e-r3-vehicles/rolls-royce-prairie-cat.sr3e-vehicle-0044.json:44`, `packs-src/sr3e-r3-vehicles/rolls-royce-prairie-cat.sr3e-vehicle-0044.json:52`, `packs-src/sr3e-r3-vehicles/rolls-royce-prairie-cat.sr3e-vehicle-0044.json:56`, `packs-src/sr3e-r3-vehicles/rolls-royce-prairie-cat.sr3e-vehicle-0044.json:12`, `packs-src/sr3e-r3-vehicles/rolls-royce-prairie-cat.sr3e-vehicle-0044.json:10`, `packs-src/sr3e-r3-vehicles/rolls-royce-prairie-cat.sr3e-vehicle-0044.json:13`

Figures agree. Pack bookPage says R3 p.164; the row is on printed p.165. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#187

Guide: | Saeder-Kruppp D.J. Locker | submarine | 3 | 15 | 3 | 4 | 0 | 0 | 6 | 0 | 0 | 2 | 10/10 days | 193,000¥ | R3 p.188 |  |

> "................ ........................................................................................... .............................. ....................... .........................................." — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.188

Code: `packs-src/sr3e-r3-vehicles/saeder-kruppp-d-j-locker.sr3e-vehicle-0187.json:5`, `packs-src/sr3e-r3-vehicles/saeder-kruppp-d-j-locker.sr3e-vehicle-0187.json:20`, `packs-src/sr3e-r3-vehicles/saeder-kruppp-d-j-locker.sr3e-vehicle-0187.json:28`, `packs-src/sr3e-r3-vehicles/saeder-kruppp-d-j-locker.sr3e-vehicle-0187.json:32`, `packs-src/sr3e-r3-vehicles/saeder-kruppp-d-j-locker.sr3e-vehicle-0187.json:36`, `packs-src/sr3e-r3-vehicles/saeder-kruppp-d-j-locker.sr3e-vehicle-0187.json:40`, `packs-src/sr3e-r3-vehicles/saeder-kruppp-d-j-locker.sr3e-vehicle-0187.json:44`, `packs-src/sr3e-r3-vehicles/saeder-kruppp-d-j-locker.sr3e-vehicle-0187.json:52`, `packs-src/sr3e-r3-vehicles/saeder-kruppp-d-j-locker.sr3e-vehicle-0187.json:56`, `packs-src/sr3e-r3-vehicles/saeder-kruppp-d-j-locker.sr3e-vehicle-0187.json:12`, `packs-src/sr3e-r3-vehicles/saeder-kruppp-d-j-locker.sr3e-vehicle-0187.json:10`, `packs-src/sr3e-r3-vehicles/saeder-kruppp-d-j-locker.sr3e-vehicle-0187.json:13`

Figure differs from the book. Sig: book 8/8 (6/4), pack 0; Autonav: book 2, pack 6. (R3 row not legible in the OCR text; figures read from the page image.) Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#188

Guide: | Samuvani-Criscraft Otter | car | 4 | 45 | 6 | 5 | 0 | 3 | 2 | 0 | 1 | 2 | 2/48hrs | 32,500¥ | SR3 p.309 · R3 p.161 |  |

> "SoC Oller 4 90 6 5 0 3/3 I/O 48 300" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.162
> "SoC Otter 2 G (200 I) 7km~ Scooter 2/ 48 hrs 32.500�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.162

Code: `packs-src/sr3e-sr3-vehicles/samuvani-criscraft-otter.sr3e-vehicle-0022.json:5`, `packs-src/sr3e-sr3-vehicles/samuvani-criscraft-otter.sr3e-vehicle-0022.json:20`, `packs-src/sr3e-sr3-vehicles/samuvani-criscraft-otter.sr3e-vehicle-0022.json:28`, `packs-src/sr3e-sr3-vehicles/samuvani-criscraft-otter.sr3e-vehicle-0022.json:32`, `packs-src/sr3e-sr3-vehicles/samuvani-criscraft-otter.sr3e-vehicle-0022.json:36`, `packs-src/sr3e-sr3-vehicles/samuvani-criscraft-otter.sr3e-vehicle-0022.json:40`, `packs-src/sr3e-sr3-vehicles/samuvani-criscraft-otter.sr3e-vehicle-0022.json:44`, `packs-src/sr3e-sr3-vehicles/samuvani-criscraft-otter.sr3e-vehicle-0022.json:52`, `packs-src/sr3e-sr3-vehicles/samuvani-criscraft-otter.sr3e-vehicle-0022.json:56`, `packs-src/sr3e-sr3-vehicles/samuvani-criscraft-otter.sr3e-vehicle-0022.json:12`, `packs-src/sr3e-sr3-vehicles/samuvani-criscraft-otter.sr3e-vehicle-0022.json:10`, `packs-src/sr3e-sr3-vehicles/samuvani-criscraft-otter.sr3e-vehicle-0022.json:13`

Figures agree. Pack bookPage says R3 p.161; the row is on printed p.162. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#191

Guide: | Silkorsky-Bell Red Ranger | hovercraft | 3 | 270 | 16 | 3 | 2 | 2 | 3 | 0 | 1 | 2 | 17/17 days | 336,000¥ | R3 p.181 |  |

> "5-B Red Ranger 3 270 16 3 2 2 3 10 98" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.182
> "5-B Red Ranger 2 3d + I, Jet (400 I) 0.75 km /1 Lt. Hover 17/ 17 days 336,000�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.182

Code: `packs-src/sr3e-r3-vehicles/silkorsky-bell-red-ranger.sr3e-vehicle-0142.json:5`, `packs-src/sr3e-r3-vehicles/silkorsky-bell-red-ranger.sr3e-vehicle-0142.json:20`, `packs-src/sr3e-r3-vehicles/silkorsky-bell-red-ranger.sr3e-vehicle-0142.json:28`, `packs-src/sr3e-r3-vehicles/silkorsky-bell-red-ranger.sr3e-vehicle-0142.json:32`, `packs-src/sr3e-r3-vehicles/silkorsky-bell-red-ranger.sr3e-vehicle-0142.json:36`, `packs-src/sr3e-r3-vehicles/silkorsky-bell-red-ranger.sr3e-vehicle-0142.json:40`, `packs-src/sr3e-r3-vehicles/silkorsky-bell-red-ranger.sr3e-vehicle-0142.json:44`, `packs-src/sr3e-r3-vehicles/silkorsky-bell-red-ranger.sr3e-vehicle-0142.json:52`, `packs-src/sr3e-r3-vehicles/silkorsky-bell-red-ranger.sr3e-vehicle-0142.json:56`, `packs-src/sr3e-r3-vehicles/silkorsky-bell-red-ranger.sr3e-vehicle-0142.json:12`, `packs-src/sr3e-r3-vehicles/silkorsky-bell-red-ranger.sr3e-vehicle-0142.json:10`, `packs-src/sr3e-r3-vehicles/silkorsky-bell-red-ranger.sr3e-vehicle-0142.json:13`

Figures agree. Pack bookPage says R3 p.181; the row is on printed p.182. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#198

Guide: | Toyota Gopher | car | 4 | 105 | 7 | 4 | 0 | 2 | 2 | 0 | 0 | 2 | 2/48hrs | 29,500¥ | R3 p.166 |  |

> "Toyota Gopher 4/4 105 7 4 0 2 2 0 38 500" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.167
> "Toyota Gopher 2 2d G (SO I) 6 km/ I 5UV I 2/ 48 hrs 29,5OO�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.167

Code: `packs-src/sr3e-r3-vehicles/toyota-gopher.sr3e-vehicle-0065.json:5`, `packs-src/sr3e-r3-vehicles/toyota-gopher.sr3e-vehicle-0065.json:20`, `packs-src/sr3e-r3-vehicles/toyota-gopher.sr3e-vehicle-0065.json:28`, `packs-src/sr3e-r3-vehicles/toyota-gopher.sr3e-vehicle-0065.json:32`, `packs-src/sr3e-r3-vehicles/toyota-gopher.sr3e-vehicle-0065.json:36`, `packs-src/sr3e-r3-vehicles/toyota-gopher.sr3e-vehicle-0065.json:40`, `packs-src/sr3e-r3-vehicles/toyota-gopher.sr3e-vehicle-0065.json:44`, `packs-src/sr3e-r3-vehicles/toyota-gopher.sr3e-vehicle-0065.json:52`, `packs-src/sr3e-r3-vehicles/toyota-gopher.sr3e-vehicle-0065.json:56`, `packs-src/sr3e-r3-vehicles/toyota-gopher.sr3e-vehicle-0065.json:12`, `packs-src/sr3e-r3-vehicles/toyota-gopher.sr3e-vehicle-0065.json:10`, `packs-src/sr3e-r3-vehicles/toyota-gopher.sr3e-vehicle-0065.json:13`

Figures agree. Pack bookPage says R3 p.166; the row is on printed p.167. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#200

Guide: | USS New Hampshire Attack Sub | submarine | 4 | 0 | 22 | 5 | 9 | 0 | 6 | 0 | 7 | 0 | - | 860,000,000¥ | R3 p.187 |  |

> "...................................................................................................................................................................................................................................... .........................." — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.187

Code: `packs-src/sr3e-r3-vehicles/uss-new-hampshire-attack-sub.sr3e-vehicle-0185.json:5`, `packs-src/sr3e-r3-vehicles/uss-new-hampshire-attack-sub.sr3e-vehicle-0185.json:20`, `packs-src/sr3e-r3-vehicles/uss-new-hampshire-attack-sub.sr3e-vehicle-0185.json:28`, `packs-src/sr3e-r3-vehicles/uss-new-hampshire-attack-sub.sr3e-vehicle-0185.json:32`, `packs-src/sr3e-r3-vehicles/uss-new-hampshire-attack-sub.sr3e-vehicle-0185.json:36`, `packs-src/sr3e-r3-vehicles/uss-new-hampshire-attack-sub.sr3e-vehicle-0185.json:40`, `packs-src/sr3e-r3-vehicles/uss-new-hampshire-attack-sub.sr3e-vehicle-0185.json:44`, `packs-src/sr3e-r3-vehicles/uss-new-hampshire-attack-sub.sr3e-vehicle-0185.json:52`, `packs-src/sr3e-r3-vehicles/uss-new-hampshire-attack-sub.sr3e-vehicle-0185.json:56`, `packs-src/sr3e-r3-vehicles/uss-new-hampshire-attack-sub.sr3e-vehicle-0185.json:12`, `packs-src/sr3e-r3-vehicles/uss-new-hampshire-attack-sub.sr3e-vehicle-0185.json:10`, `packs-src/sr3e-r3-vehicles/uss-new-hampshire-attack-sub.sr3e-vehicle-0185.json:13`

Figure differs from the book. Speed: book 50/35 (22/15), pack 0; Accel: book 4 (2), pack 22; Sig: book 7/7 (6/4), pack 0; Autonav: book 4, pack 6. (R3 row not legible in the OCR text; figures read from the page image.) Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#201

Guide: | V-W Superkombi III | car | 4 | 105 | 7 | 4 | 1 | 2 | 3 | 0 | 0 | 7 | 3/72hrs | 46,300¥ | R3 p.171 |  |

> "VoW S-kombl (RV) 4/8 105 7 4 12 2 3 0 24" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.172
> "VoW S�kombi (e. S.) 2 + 5b 2. G ( 120 I) 5 km/ l V" 3/ 72 hrs 46.300 V" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.172

Code: `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii.sr3e-vehicle-0116.json:5`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii.sr3e-vehicle-0116.json:20`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii.sr3e-vehicle-0116.json:28`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii.sr3e-vehicle-0116.json:32`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii.sr3e-vehicle-0116.json:36`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii.sr3e-vehicle-0116.json:40`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii.sr3e-vehicle-0116.json:44`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii.sr3e-vehicle-0116.json:52`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii.sr3e-vehicle-0116.json:56`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii.sr3e-vehicle-0116.json:12`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii.sr3e-vehicle-0116.json:10`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii.sr3e-vehicle-0116.json:13`

Figures agree. Pack bookPage says R3 p.171; the row is on printed p.172. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#202

Guide: | V-W Superkombi III(Cov. Bed) | car | 4 | 105 | 7 | 4 | 1 | 2 | 3 | 0 | 0 | 3 | 3/72hrs | 47,700¥ | R3 p.171 |  |

> "VoW S-kombl (RV) 4/8 105 7 4 12 2 3 0 24" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.172

Code: `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-cov-bed.sr3e-vehicle-0117.json:5`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-cov-bed.sr3e-vehicle-0117.json:20`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-cov-bed.sr3e-vehicle-0117.json:28`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-cov-bed.sr3e-vehicle-0117.json:32`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-cov-bed.sr3e-vehicle-0117.json:36`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-cov-bed.sr3e-vehicle-0117.json:40`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-cov-bed.sr3e-vehicle-0117.json:44`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-cov-bed.sr3e-vehicle-0117.json:52`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-cov-bed.sr3e-vehicle-0117.json:56`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-cov-bed.sr3e-vehicle-0117.json:12`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-cov-bed.sr3e-vehicle-0117.json:10`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-cov-bed.sr3e-vehicle-0117.json:13`

Figures agree. Pack bookPage says R3 p.171; the row is on printed p.172. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#203

Guide: | V-W Superkombi III(Flat Bed) | car | 4 | 105 | 7 | 4 | 1 | 2 | 3 | 0 | 0 | 2 | 3/72hrs | 42,700¥ | R3 p.171 |  |

> "VoW S-kombl (RV) 4/8 105 7 4 12 2 3 0 24" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.172
> "VOW S-kombl (RV) 2 + Ib G(l201) 5 km/ l V" 3/ 72 hrs 42,700 V" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.172

Code: `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-flat-bed.sr3e-vehicle-0118.json:5`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-flat-bed.sr3e-vehicle-0118.json:20`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-flat-bed.sr3e-vehicle-0118.json:28`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-flat-bed.sr3e-vehicle-0118.json:32`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-flat-bed.sr3e-vehicle-0118.json:36`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-flat-bed.sr3e-vehicle-0118.json:40`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-flat-bed.sr3e-vehicle-0118.json:44`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-flat-bed.sr3e-vehicle-0118.json:52`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-flat-bed.sr3e-vehicle-0118.json:56`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-flat-bed.sr3e-vehicle-0118.json:12`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-flat-bed.sr3e-vehicle-0118.json:10`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-flat-bed.sr3e-vehicle-0118.json:13`

Figures agree. Pack bookPage says R3 p.171; the row is on printed p.172. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#204

Guide: | V-W Superkombi III(Pickup) | car | 4 | 105 | 7 | 4 | 1 | 2 | 3 | 0 | 0 | 3 | 3/72hrs | 42,200¥ | R3 p.171 |  |

> "VoW S-kombl (RV) 4/8 105 7 4 12 2 3 0 24" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.172

Code: `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-pickup.sr3e-vehicle-0119.json:5`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-pickup.sr3e-vehicle-0119.json:20`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-pickup.sr3e-vehicle-0119.json:28`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-pickup.sr3e-vehicle-0119.json:32`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-pickup.sr3e-vehicle-0119.json:36`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-pickup.sr3e-vehicle-0119.json:40`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-pickup.sr3e-vehicle-0119.json:44`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-pickup.sr3e-vehicle-0119.json:52`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-pickup.sr3e-vehicle-0119.json:56`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-pickup.sr3e-vehicle-0119.json:12`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-pickup.sr3e-vehicle-0119.json:10`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-pickup.sr3e-vehicle-0119.json:13`

Figure differs from the book. Cargo: book prints 4, pack has 42 (Cargo is not a guide column; it is in the pack's attributes.cargo). Pack bookPage says R3 p.171; the row is on printed p.172. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#205

Guide: | V-W Superkombi III(RV) | car | 4 | 105 | 7 | 4 | 1 | 2 | 3 | 0 | 0 | 6 | 3/72hrs | 50,300¥ | R3 p.171 |  |

> "VoW S-kombl (RV) 4/8 105 7 4 12 2 3 0 24" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.172

Code: `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-rv.sr3e-vehicle-0120.json:5`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-rv.sr3e-vehicle-0120.json:20`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-rv.sr3e-vehicle-0120.json:28`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-rv.sr3e-vehicle-0120.json:32`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-rv.sr3e-vehicle-0120.json:36`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-rv.sr3e-vehicle-0120.json:40`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-rv.sr3e-vehicle-0120.json:44`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-rv.sr3e-vehicle-0120.json:52`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-rv.sr3e-vehicle-0120.json:56`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-rv.sr3e-vehicle-0120.json:12`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-rv.sr3e-vehicle-0120.json:10`, `packs-src/sr3e-r3-vehicles/v-w-superkombi-iii-rv.sr3e-vehicle-0120.json:13`

Figures agree. Pack bookPage says R3 p.171; the row is on printed p.172. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#207

Guide: | Volkswagen Elektro | car | 4 | 75 | 4 | 3 | 0 | 5 | 0 | 0 | 0 | 1 | 2/24hrs | 10,000¥ | R3 p.168 |  |

> "VW Elektro 4/8 75 4 3 0 5 0 0 1 45" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.169

Code: `packs-src/sr3e-r3-vehicles/volkswagen-elektro.sr3e-vehicle-0091.json:5`, `packs-src/sr3e-r3-vehicles/volkswagen-elektro.sr3e-vehicle-0091.json:20`, `packs-src/sr3e-r3-vehicles/volkswagen-elektro.sr3e-vehicle-0091.json:28`, `packs-src/sr3e-r3-vehicles/volkswagen-elektro.sr3e-vehicle-0091.json:32`, `packs-src/sr3e-r3-vehicles/volkswagen-elektro.sr3e-vehicle-0091.json:36`, `packs-src/sr3e-r3-vehicles/volkswagen-elektro.sr3e-vehicle-0091.json:40`, `packs-src/sr3e-r3-vehicles/volkswagen-elektro.sr3e-vehicle-0091.json:44`, `packs-src/sr3e-r3-vehicles/volkswagen-elektro.sr3e-vehicle-0091.json:52`, `packs-src/sr3e-r3-vehicles/volkswagen-elektro.sr3e-vehicle-0091.json:56`, `packs-src/sr3e-r3-vehicles/volkswagen-elektro.sr3e-vehicle-0091.json:12`, `packs-src/sr3e-r3-vehicles/volkswagen-elektro.sr3e-vehicle-0091.json:10`, `packs-src/sr3e-r3-vehicles/volkswagen-elektro.sr3e-vehicle-0091.json:13`

Figures agree. Pack bookPage says R3 p.168; the row is on printed p.169. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#209

Guide: | Vulkan Delphin RQ7(patrol) | boat | 5 | 50 | 3 | 6 | 9 | 0 | 5 | 0 | 5 | 4 | - | 1,262,000¥ | R3 p.188 |  |

> "................ ........................................................................................... .............................. ....................... .........................................." — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.188

Code: `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-patrol.sr3e-vehicle-0189.json:5`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-patrol.sr3e-vehicle-0189.json:20`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-patrol.sr3e-vehicle-0189.json:28`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-patrol.sr3e-vehicle-0189.json:32`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-patrol.sr3e-vehicle-0189.json:36`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-patrol.sr3e-vehicle-0189.json:40`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-patrol.sr3e-vehicle-0189.json:44`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-patrol.sr3e-vehicle-0189.json:52`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-patrol.sr3e-vehicle-0189.json:56`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-patrol.sr3e-vehicle-0189.json:12`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-patrol.sr3e-vehicle-0189.json:10`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-patrol.sr3e-vehicle-0189.json:13`

Figure differs from the book. Sig: book 7/7 (5/3), pack 0; Autonav: book 2, pack 5. (R3 row not legible in the OCR text; figures read from the page image.) Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#210

Guide: | Vulkan Delphin RQ7(standard) | boat | 4 | 50 | 3 | 6 | 2 | 0 | 6 | 0 | 1 | 4 | 27/27 days | 546,000¥ | R3 p.188 |  |

> "................ ........................................................................................... .............................. ....................... .........................................." — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.188

Code: `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-standard.sr3e-vehicle-0188.json:5`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-standard.sr3e-vehicle-0188.json:20`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-standard.sr3e-vehicle-0188.json:28`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-standard.sr3e-vehicle-0188.json:32`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-standard.sr3e-vehicle-0188.json:36`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-standard.sr3e-vehicle-0188.json:40`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-standard.sr3e-vehicle-0188.json:44`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-standard.sr3e-vehicle-0188.json:52`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-standard.sr3e-vehicle-0188.json:56`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-standard.sr3e-vehicle-0188.json:12`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-standard.sr3e-vehicle-0188.json:10`, `packs-src/sr3e-r3-vehicles/vulkan-delphin-rq7-standard.sr3e-vehicle-0188.json:13`

Figure differs from the book. Sig: book 8/8 (6/4), pack 0; Autonav: book 2, pack 6. (R3 row not legible in the OCR text; figures read from the page image.) Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#214

Guide: | Zemlya Poltava Swordsman(P.O.) | boat | 4 | 90 | 6 | 5 | 0 | 3 | 2 | 0 | 1 | 5 | 2/48hrs | 37,000¥ | R3 p.161 |  |

> "SoC Oller 4 90 6 5 0 3/3 I/O 48 300" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.162
> "l � P Swords (p.O .) 2 + 3b G (200 I) 4 km/ I 2/ 48 hrs 37.000�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.162

Code: `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman-p-o.sr3e-vehicle-0025.json:5`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman-p-o.sr3e-vehicle-0025.json:20`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman-p-o.sr3e-vehicle-0025.json:28`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman-p-o.sr3e-vehicle-0025.json:32`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman-p-o.sr3e-vehicle-0025.json:36`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman-p-o.sr3e-vehicle-0025.json:40`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman-p-o.sr3e-vehicle-0025.json:44`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman-p-o.sr3e-vehicle-0025.json:52`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman-p-o.sr3e-vehicle-0025.json:56`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman-p-o.sr3e-vehicle-0025.json:12`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman-p-o.sr3e-vehicle-0025.json:10`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman-p-o.sr3e-vehicle-0025.json:13`

Figures agree. Pack bookPage says R3 p.161; the row is on printed p.162. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/vehicles.md#215

Guide: | Zemlya-Poltava Swordsman | boat | 4 | 75 | 5 | 5 | 0 | 3 | 2 | 0 | 1 | 5 | 2/48hrs | 29,000¥ | R3 p.161 |  |

> "l -r Swordsman 4 30 5 5 0 3/3 0 I/O 30 38" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.162
> "l � r Swordsman 2 + 3b G (200 I) 4 km~ 2/ 48 hrs 29.000�" — Shadowrun 3e - Rigger 3 Revised {FanPro10662}.pdf, printed p.162

Code: `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman.sr3e-vehicle-0023.json:5`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman.sr3e-vehicle-0023.json:20`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman.sr3e-vehicle-0023.json:28`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman.sr3e-vehicle-0023.json:32`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman.sr3e-vehicle-0023.json:36`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman.sr3e-vehicle-0023.json:40`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman.sr3e-vehicle-0023.json:44`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman.sr3e-vehicle-0023.json:52`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman.sr3e-vehicle-0023.json:56`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman.sr3e-vehicle-0023.json:12`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman.sr3e-vehicle-0023.json:10`, `packs-src/sr3e-r3-vehicles/zemlya-poltava-swordsman.sr3e-vehicle-0023.json:13`

Figures agree. Pack bookPage says R3 p.161; the row is on printed p.162. Compared against the book table row and the page image: Hand, Speed, Accel, Body, Armor, Sig, Auto, Pilot, Sensor, Cargo, Load, Avail, Cost. The Seats column (a count in the pack, a seating layout in the book) was not compared.

### gear/weapon-mods.md#8

Guide: | Custom Finish (Weapon) |  |  | - | 0 | 1/24hrs | 160¥ | CC p.80 | Cosmetic plating. |

> "make the change. Custom Finish" — Shadowrun 3e - Cannon Companion.pdf, printed p.80

Code: `packs-src/sr3e-cc-gear/custom-finish-weapon.0f37f8de87d22c8c.json:19`, `packs-src/sr3e-cc-gear/custom-finish-weapon.0f37f8de87d22c8c.json:22`, `packs-src/sr3e-cc-gear/custom-finish-weapon.0f37f8de87d22c8c.json:23`, `packs-src/sr3e-cc-gear/custom-finish-weapon.0f37f8de87d22c8c.json:21`, `packs-src/sr3e-cc-gear/custom-finish-weapon.0f37f8de87d22c8c.json:20`, `packs-src/sr3e-cc-gear/custom-finish-weapon.0f37f8de87d22c8c.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Availability: the book gives no Availability for this design-section modification, only Installation TN/Base Time 4/24 hours; pack has 1/24hrs. Cost 160 yen = DP +20 x the Mark-Up Factor of 8 (p.80) and weight None agree.

### gear/weapon-mods.md#9

Guide: | Embossing (Weapon) |  |  | - | 0 | 1/12hrs | 160¥ | CC p.80 | Cosmetic engraving. |

> "Removing a current modification (options are integral to Embossing/EngravIng who simply must" — Shadowrun 3e - Cannon Companion.pdf, printed p.80

Code: `packs-src/sr3e-cc-gear/embossing-weapon.1598aee1310d0c39.json:19`, `packs-src/sr3e-cc-gear/embossing-weapon.1598aee1310d0c39.json:22`, `packs-src/sr3e-cc-gear/embossing-weapon.1598aee1310d0c39.json:23`, `packs-src/sr3e-cc-gear/embossing-weapon.1598aee1310d0c39.json:21`, `packs-src/sr3e-cc-gear/embossing-weapon.1598aee1310d0c39.json:20`, `packs-src/sr3e-cc-gear/embossing-weapon.1598aee1310d0c39.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Availability: the book gives no Availability for this design-section modification, only Installation TN/Base Time 4/12 hours; pack has 1/12hrs. Cost 160 yen = DP +20 x the Mark-Up Factor of 8 (p.80) and weight None agree.

### gear/weapon-mods.md#10

Guide: | Extended Clip (Weapon) |  |  | - | 0 | 1/8hrs | 16¥ | CC p.81 | More rounds in a clip weapon, to a maximum of 50. |

> "character. Extended Clip By using a large-capacity clip, a gunsmith can increase the" — Shadowrun 3e - Cannon Companion.pdf, printed p.81

Code: `packs-src/sr3e-cc-gear/extended-clip-weapon.6f5ad6755534010f.json:19`, `packs-src/sr3e-cc-gear/extended-clip-weapon.6f5ad6755534010f.json:22`, `packs-src/sr3e-cc-gear/extended-clip-weapon.6f5ad6755534010f.json:23`, `packs-src/sr3e-cc-gear/extended-clip-weapon.6f5ad6755534010f.json:21`, `packs-src/sr3e-cc-gear/extended-clip-weapon.6f5ad6755534010f.json:20`, `packs-src/sr3e-cc-gear/extended-clip-weapon.6f5ad6755534010f.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Availability: the book gives no Availability, only Installation TN/Base Time 3/8 hours; pack has 1/8hrs. Cost 16 yen = DP +2 per round added x 8 (p.80-81) and weight None agree.

### gear/weapon-mods.md#15

Guide: | Full-Auto (Weapon) |  |  | - | 0 | 1/72hrs | 960¥ | CC p.82 | Converts a burst-fire machine pistol or SMG to full-auto: it loses burst fire and takes +1 recoil when firing full-auto. |

> "firearm is not designed to handle the stress of full-auto, so Installation TN/Base Time: 5/24 hours" — Shadowrun 3e - Cannon Companion.pdf, printed p.82

Code: `packs-src/sr3e-cc-gear/full-auto-weapon.dde61d3c8ca09a56.json:19`, `packs-src/sr3e-cc-gear/full-auto-weapon.dde61d3c8ca09a56.json:22`, `packs-src/sr3e-cc-gear/full-auto-weapon.dde61d3c8ca09a56.json:23`, `packs-src/sr3e-cc-gear/full-auto-weapon.dde61d3c8ca09a56.json:21`, `packs-src/sr3e-cc-gear/full-auto-weapon.dde61d3c8ca09a56.json:20`, `packs-src/sr3e-cc-gear/full-auto-weapon.dde61d3c8ca09a56.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Availability: the book gives no Availability, only Installation TN/Base Time 9/72 hours; pack has 1/72hrs. Weight None and cost 960 yen = DP +120 x 8 agree.

### gear/weapon-mods.md#16

Guide: | Gas Vent (Weapon) |  | 1 | (-1) | 0.5 | 2/24hrs | 250¥ | SR3 p.282 | Barrel vents that bleed off recoil: RC equal to its level (II = 2, III = 3, IV = 4). |

> "Gas Vent III Barrel -2 3 .75 2/24 hrs 6,000� 1 Legal" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.282

Code: `packs-src/sr3e-sr3-gear/gas-vent-weapon.a4b62ae9cd2730a3.json:19`, `packs-src/sr3e-sr3-gear/gas-vent-weapon.a4b62ae9cd2730a3.json:22`, `packs-src/sr3e-sr3-gear/gas-vent-weapon.a4b62ae9cd2730a3.json:23`, `packs-src/sr3e-sr3-gear/gas-vent-weapon.a4b62ae9cd2730a3.json:21`, `packs-src/sr3e-sr3-gear/gas-vent-weapon.a4b62ae9cd2730a3.json:20`, `packs-src/sr3e-sr3-gear/gas-vent-weapon.a4b62ae9cd2730a3.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Book has no plain 'Gas Vent': it lists Gas Vent II (Rating 2, Conceal -1, .5, 2/24 hrs, 450 yen) and Gas Vent III (Rating 3, Conceal -2, .75, 2/24 hrs, 700 yen). Pack row is Rating 1, Conceal (-1), .5, 2/24hrs, 250 yen; Rating and Cost match neither book row. The pack's own description says it is not printed in SR3.

### gear/weapon-mods.md#34

Guide: | Personalized Grip (Weapon) |  |  | - | 0 | 1/24hrs | 200¥ | CC p.82 | A grip fitted to one person: −1 recoil for them, nothing for anyone else. |

> "Personalized Grip Full- Auto A gunsmith can modify the handle and contours of a" — Shadowrun 3e - Cannon Companion.pdf, printed p.82

Code: `packs-src/sr3e-cc-gear/personalized-grip-weapon.70298feae6b9c2c4.json:19`, `packs-src/sr3e-cc-gear/personalized-grip-weapon.70298feae6b9c2c4.json:22`, `packs-src/sr3e-cc-gear/personalized-grip-weapon.70298feae6b9c2c4.json:23`, `packs-src/sr3e-cc-gear/personalized-grip-weapon.70298feae6b9c2c4.json:21`, `packs-src/sr3e-cc-gear/personalized-grip-weapon.70298feae6b9c2c4.json:20`, `packs-src/sr3e-cc-gear/personalized-grip-weapon.70298feae6b9c2c4.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Availability: the book gives no Availability, only Installation TN/Base Time 5/24 hours; pack has 1/24hrs. Weight None and cost 200 yen = DP +25 x 8 agree.

### gear/weapon-mods.md#36

Guide: | Quick Draw Holster (Stand.) (Weapon) |  |  | - | 0.1 | 4/48hrs | 100¥ | CC p.33 | A quick-draw holster: a proper holster for Quick Draw (SR3 p.107). |

> "Standard Holster .25 Rating/48 hrs Rating x 200� 2" — Shadowrun 3e - Cannon Companion.pdf, printed p.33

Code: `packs-src/sr3e-cc-gear/quick-draw-holster-stand-weapon.c185a93c210c69b2.json:19`, `packs-src/sr3e-cc-gear/quick-draw-holster-stand-weapon.c185a93c210c69b2.json:22`, `packs-src/sr3e-cc-gear/quick-draw-holster-stand-weapon.c185a93c210c69b2.json:23`, `packs-src/sr3e-cc-gear/quick-draw-holster-stand-weapon.c185a93c210c69b2.json:21`, `packs-src/sr3e-cc-gear/quick-draw-holster-stand-weapon.c185a93c210c69b2.json:20`, `packs-src/sr3e-cc-gear/quick-draw-holster-stand-weapon.c185a93c210c69b2.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Weight: book 1, pack 0.1. Availability 4/48 hrs and 100 yen agree.

### gear/weapon-mods.md#38

Guide: | Rangefinder (Weapon) |  |  | - | 0.1 | 2/24hrs | 150¥ | CC p.33 | Feeds range to a smartlink: with Smartlink-2, −1 at long and −2 at extreme range; not with magnification. |

> "Rangefinder .1 .8 Legal Safe Target System .... 150Y Legal" — Shadowrun 3e - Cannon Companion.pdf, printed p.33

Code: `packs-src/sr3e-cc-gear/rangefinder-weapon.cd11d8ad6cb09063.json:19`, `packs-src/sr3e-cc-gear/rangefinder-weapon.cd11d8ad6cb09063.json:22`, `packs-src/sr3e-cc-gear/rangefinder-weapon.cd11d8ad6cb09063.json:23`, `packs-src/sr3e-cc-gear/rangefinder-weapon.cd11d8ad6cb09063.json:21`, `packs-src/sr3e-cc-gear/rangefinder-weapon.cd11d8ad6cb09063.json:20`, `packs-src/sr3e-cc-gear/rangefinder-weapon.cd11d8ad6cb09063.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Weight: book 1, pack 0.1. Mount Top (pack blank), 2/24 hrs and 150 yen agree.

### gear/weapon-mods.md#39

Guide: | Remove Safety (Weapon) |  |  | - | 0 | 1/18hrs | 240¥ | CC p.82 | A ready gun fires on a tie in a surprise draw; a hard knock may set it off (GM's call). |

> "Remove Safety scope is calculated as one item. Imaging scopes are incompat- By removing the safety, a firearm may fire more quickly in" — Shadowrun 3e - Cannon Companion.pdf, printed p.82

Code: `packs-src/sr3e-cc-gear/remove-safety-weapon.e5588ddef2155fa8.json:19`, `packs-src/sr3e-cc-gear/remove-safety-weapon.e5588ddef2155fa8.json:22`, `packs-src/sr3e-cc-gear/remove-safety-weapon.e5588ddef2155fa8.json:23`, `packs-src/sr3e-cc-gear/remove-safety-weapon.e5588ddef2155fa8.json:21`, `packs-src/sr3e-cc-gear/remove-safety-weapon.e5588ddef2155fa8.json:20`, `packs-src/sr3e-cc-gear/remove-safety-weapon.e5588ddef2155fa8.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Availability: the book gives no Availability, only Installation TN/Base Time 5/18 hours; pack has 1/18hrs. Weight None and cost 240 yen = DP +30 x 8 agree.

### gear/weapon-mods.md#40

Guide: | Remove Trigger (Weapon) |  |  | - | 0 | 1/24hrs | 400¥ | CC p.82 | The smartgun fires only through a smartlink. |

> "Laser Sight Remove Trigger" — Shadowrun 3e - Cannon Companion.pdf, printed p.82

Code: `packs-src/sr3e-cc-gear/remove-trigger-weapon.c907d304cd9e6416.json:19`, `packs-src/sr3e-cc-gear/remove-trigger-weapon.c907d304cd9e6416.json:22`, `packs-src/sr3e-cc-gear/remove-trigger-weapon.c907d304cd9e6416.json:23`, `packs-src/sr3e-cc-gear/remove-trigger-weapon.c907d304cd9e6416.json:21`, `packs-src/sr3e-cc-gear/remove-trigger-weapon.c907d304cd9e6416.json:20`, `packs-src/sr3e-cc-gear/remove-trigger-weapon.c907d304cd9e6416.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Availability: the book gives no Availability, only Installation TN/Base Time 5/24 hours; pack has 1/24hrs. Weight None and cost 400 yen = DP +50 x 8 agree.

### gear/weapon-mods.md#43

Guide: | Safe Target System (Beacon) (Weapon) |  |  | 10 | 0.25 | Rating/48hrs | 0¥ | CC p.33 | Worn beacon for the Safe Target System. |

> "Beacon Reach Rating/48 hrs Rating x 1,000� 2" — Shadowrun 3e - Cannon Companion.pdf, printed p.33

Code: `packs-src/sr3e-cc-gear/safe-target-system-beacon-weapon.a5f06181a11ac0dd.json:19`, `packs-src/sr3e-cc-gear/safe-target-system-beacon-weapon.a5f06181a11ac0dd.json:22`, `packs-src/sr3e-cc-gear/safe-target-system-beacon-weapon.a5f06181a11ac0dd.json:23`, `packs-src/sr3e-cc-gear/safe-target-system-beacon-weapon.a5f06181a11ac0dd.json:21`, `packs-src/sr3e-cc-gear/safe-target-system-beacon-weapon.a5f06181a11ac0dd.json:20`, `packs-src/sr3e-cc-gear/safe-target-system-beacon-weapon.a5f06181a11ac0dd.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Cost: book Rating x 200 yen, pack 0 yen (availability Rating/48hrs agrees). Conceal 10 and weight .25 agree.

### gear/weapon-mods.md#44

Guide: | Safe Target System (Gun Mod.) (Weapon) |  |  | (-1) | 1 | Rating/48hrs | 0¥ | CC p.33 | Locks the safety when the gun points within 2 m of a friendly beacon: a Rating Test at TN 5, lower of gun and beacon rating. |

> "els (the latter also acts as a concealed holster, 280, a Safe Target gun modification cannot be removed. If the gun" — Shadowrun 3e - Cannon Companion.pdf, printed p.33

Code: `packs-src/sr3e-cc-gear/safe-target-system-gun-mod-weapon.839b56f54e787335.json:19`, `packs-src/sr3e-cc-gear/safe-target-system-gun-mod-weapon.839b56f54e787335.json:22`, `packs-src/sr3e-cc-gear/safe-target-system-gun-mod-weapon.839b56f54e787335.json:23`, `packs-src/sr3e-cc-gear/safe-target-system-gun-mod-weapon.839b56f54e787335.json:21`, `packs-src/sr3e-cc-gear/safe-target-system-gun-mod-weapon.839b56f54e787335.json:20`, `packs-src/sr3e-cc-gear/safe-target-system-gun-mod-weapon.839b56f54e787335.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Cost: book Rating x 1,000 yen, pack 0 yen (availability Rating/48hrs agrees). Conceal -1 and weight 1 agree.

### gear/weapon-mods.md#45

Guide: | Sawed-Off Shotgun Barrel (Weapon) |  |  | (+2) | 1 | 1/2hrs | 64¥ | CC p.83 | A shortened shotgun: heavy-pistol ranges, less Power, choke 6 at most, +2 Concealability. |

> "Sawed-Off Shotgun Barrel Sound Suppressor" — Shadowrun 3e - Cannon Companion.pdf, printed p.83

Code: `packs-src/sr3e-cc-gear/sawed-off-shotgun-barrel-weapon.65eed109d125d731.json:19`, `packs-src/sr3e-cc-gear/sawed-off-shotgun-barrel-weapon.65eed109d125d731.json:22`, `packs-src/sr3e-cc-gear/sawed-off-shotgun-barrel-weapon.65eed109d125d731.json:23`, `packs-src/sr3e-cc-gear/sawed-off-shotgun-barrel-weapon.65eed109d125d731.json:21`, `packs-src/sr3e-cc-gear/sawed-off-shotgun-barrel-weapon.65eed109d125d731.json:20`, `packs-src/sr3e-cc-gear/sawed-off-shotgun-barrel-weapon.65eed109d125d731.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Availability: the book gives no Availability, only Installation TN/Base Time 3/2 hours; pack has 1/2hrs. Weight +1, Concealability +2 and cost 64 yen = DP +8 x 8 agree.

### gear/weapon-mods.md#46

Guide: | Secondary Weapon (trap) (Weapon) |  |  | - | 0.5 | 1/48hrs | 3,600¥ | CC p.81 | Needs a biometric safety: a wrong palm print triggers spikes (6M), a shock (6S Stun) or a chemical. |

> "Secondary Weapon PHYSICAL MODIFICATIONS" — Shadowrun 3e - Cannon Companion.pdf, printed p.81

Code: `packs-src/sr3e-cc-gear/secondary-weapon-trap-weapon.ea0eb43982b60ac9.json:19`, `packs-src/sr3e-cc-gear/secondary-weapon-trap-weapon.ea0eb43982b60ac9.json:22`, `packs-src/sr3e-cc-gear/secondary-weapon-trap-weapon.ea0eb43982b60ac9.json:23`, `packs-src/sr3e-cc-gear/secondary-weapon-trap-weapon.ea0eb43982b60ac9.json:21`, `packs-src/sr3e-cc-gear/secondary-weapon-trap-weapon.ea0eb43982b60ac9.json:20`, `packs-src/sr3e-cc-gear/secondary-weapon-trap-weapon.ea0eb43982b60ac9.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Availability: the book gives no Availability, only Installation TN/Base Time 8/48 hours; pack has 1/48hrs. Weight .5 and cost 3,600 yen = DP +450 x 8 agree.

### gear/weapon-mods.md#50

Guide: | Smart Goggles I (Weapon) |  |  | - | 0.1 | 3/36hrs | 4,000¥ | SR3 p.282 | Goggles that receive a smartgun's link and show the crosshairs and ammo count — the non-cyber way to use a smartgun. |

> "Smart Goggles Smartgun, internal -- -- .5 Weapon" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.282

Code: `packs-src/sr3e-sr3-gear/smart-goggles-i-weapon.45e6bba878840f8c.json:19`, `packs-src/sr3e-sr3-gear/smart-goggles-i-weapon.45e6bba878840f8c.json:22`, `packs-src/sr3e-sr3-gear/smart-goggles-i-weapon.45e6bba878840f8c.json:23`, `packs-src/sr3e-sr3-gear/smart-goggles-i-weapon.45e6bba878840f8c.json:21`, `packs-src/sr3e-sr3-gear/smart-goggles-i-weapon.45e6bba878840f8c.json:20`, `packs-src/sr3e-sr3-gear/smart-goggles-i-weapon.45e6bba878840f8c.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Cost: book Smart Goggles 3,000 yen (low-light or infrared additions +1,000 yen, p.281 text); pack row 'Smart Goggles I' is 4,000 yen with no note of an option. Conceal book 0, pack -. Weight .1 and 3/36 hrs agree.

### gear/weapon-mods.md#58

Guide: | Smartgun, internal (Weapon) | Internal |  |  | 0 |  | 0¥ | SR3 p.282 | A smartgun system built into the gun (doubles the gun's cost if added later): −2 to Firearms target numbers once linked. |

> "Smartgun, internal -- -- .5 Weapon" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.282

Code: `packs-src/sr3e-sr3-gear/smartgun-internal-weapon.72c49c8be562f28b.json:14`, `packs-src/sr3e-sr3-gear/smartgun-internal-weapon.72c49c8be562f28b.json:17`, `packs-src/sr3e-sr3-gear/smartgun-internal-weapon.72c49c8be562f28b.json:18`, `packs-src/sr3e-sr3-gear/smartgun-internal-weapon.72c49c8be562f28b.json:16`, `packs-src/sr3e-sr3-gear/smartgun-internal-weapon.72c49c8be562f28b.json:15`, `packs-src/sr3e-sr3-gear/smartgun-internal-weapon.72c49c8be562f28b.json:20`

Read from the page image (the OCR text row is scrambled or incomplete). Weight: book .5, pack 0. Cost: book +100% of the weapon's cost, pack 0 yen (the pack's description explains the +100% is filled in from the gun). Availability: book 'Weapon', pack blank. Mount Internal agrees.

### gear/weapon-mods.md#61

Guide: | Smartlink-2 Modification, Internal (Weapon) | Internal |  |  | 0 |  | 0¥ | M&M p.32 | A Smartlink-2 system built into the gun (×1.5 the gun's cost). |

> "Internal -- 0 .25 x150% As weapon As weapon 4P-N" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.32

Code: `packs-src/sr3e-mm-gear/smartlink-2-modification-internal-weapon.aa510f5811066d5e.json:14`, `packs-src/sr3e-mm-gear/smartlink-2-modification-internal-weapon.aa510f5811066d5e.json:17`, `packs-src/sr3e-mm-gear/smartlink-2-modification-internal-weapon.aa510f5811066d5e.json:18`, `packs-src/sr3e-mm-gear/smartlink-2-modification-internal-weapon.aa510f5811066d5e.json:16`, `packs-src/sr3e-mm-gear/smartlink-2-modification-internal-weapon.aa510f5811066d5e.json:15`, `packs-src/sr3e-mm-gear/smartlink-2-modification-internal-weapon.aa510f5811066d5e.json:20`

Read from the page image (the OCR text row is scrambled or incomplete). Weight: book .25, pack 0. Cost: book x150%, pack 0 yen. Availability: book 'As weapon', pack blank.

### gear/weapon-mods.md#64

Guide: | Stock (Rigid (Weapon) |  | 1 | (-1) | 0.5 | 2/24hrs | 200¥ | CC p.35 | RC 1 for SMG-sized and smaller guns. |

> "Stock Under -1 1 2 2/24 hrs 200� Legal" — Shadowrun 3e - Cannon Companion.pdf, printed p.35

Code: `packs-src/sr3e-cc-gear/stock-rigid-weapon.5ed6acb125da1e25.json:19`, `packs-src/sr3e-cc-gear/stock-rigid-weapon.5ed6acb125da1e25.json:22`, `packs-src/sr3e-cc-gear/stock-rigid-weapon.5ed6acb125da1e25.json:23`, `packs-src/sr3e-cc-gear/stock-rigid-weapon.5ed6acb125da1e25.json:21`, `packs-src/sr3e-cc-gear/stock-rigid-weapon.5ed6acb125da1e25.json:20`, `packs-src/sr3e-cc-gear/stock-rigid-weapon.5ed6acb125da1e25.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Rating: book a dash, pack 1. Conceal -1, weight .5, 2/24 hrs and 200 yen agree.

### gear/weapon-mods.md#70

Guide: | Voice Activation (Weapon) |  |  | - | 0.1 | 1/24hrs | 400¥ | CC p.81 | Needs an internal smartlink: the gun fires on a spoken phrase from a known voice. |

> "Voice Activation Tools: Shop" — Shadowrun 3e - Cannon Companion.pdf, printed p.81

Code: `packs-src/sr3e-cc-gear/voice-activation-weapon.dd95de3623a9d6c6.json:19`, `packs-src/sr3e-cc-gear/voice-activation-weapon.dd95de3623a9d6c6.json:22`, `packs-src/sr3e-cc-gear/voice-activation-weapon.dd95de3623a9d6c6.json:23`, `packs-src/sr3e-cc-gear/voice-activation-weapon.dd95de3623a9d6c6.json:21`, `packs-src/sr3e-cc-gear/voice-activation-weapon.dd95de3623a9d6c6.json:20`, `packs-src/sr3e-cc-gear/voice-activation-weapon.dd95de3623a9d6c6.json:25`

Read from the page image (the OCR text row is scrambled or incomplete). Availability: the book gives no Availability, only Installation TN/Base Time 6/24 hours; pack has 1/24hrs. Weight .1 and cost 400 yen = DP +50 x 8 agree.

### grimoire/detection.md#28

Guide: | Nightvision | Physical | 6(R) | T/D | Sustained | +1(M) | MitS p.141 | Gives a voluntary subject low-light vision like the cyber low-light enhancement. |

> "Night Vision Type: P • Target: 6 • Duration: S • Drain: +1(L)" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.141

Code: `packs-src/sr3e-mits-spells/nightvision.sr3e-spell-0042.json:13`

drain book +1(L) pack +1(M)

### magic/physical-adepts.md#15

Guide: Every full point of Essence lost, or fraction of one, costs a point of

> "the Magic attribute, one point for every full point of Essence, or" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.160
> "If the total is less than or equal to your Magic Attribute, it drops" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.160
> "A roll of 2 always indicates the loss of a Magic point." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.160

Code: `scripts/documents/SR3EActor.js:2632`, `scripts/data/magic-loss.mjs:16`, `scripts/SR3EHealing.js:189`

Essence: effective Magic is capped at floor(Essence), so Essence 5.8 with Magic 5 loses a point only below 5 - matches. Fixed in 0.7.0 (7d191b2b): "A roll of 2 always indicates the loss of a Magic point" is now coded (MagicLoss.lost). STILL OPEN: the Magic Loss check exists only in the guided healing flow (Deadly wound, untreated Awakened patient); drugs, disruption in astral combat and totem-path failures call for a check in the book (p.160) but the code never rolls one.

### magic/physical-adepts.md#74

Guide: Subtract the level from your damage **before** looking up the injury

> "Pain Resistance works equally on both the" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.170
> "Pain Resistance also allows you to resist pain from torture," — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.170

Code: `scripts/documents/SR3EActor.js:8260`, `scripts/documents/SR3EActor.js:2429`

Wound-modifier offset on both Condition Monitors is coded (boxes stay). The book's second use - "The level is subtracted from your target numbers to resist pain" (torture, painful disease, interrogation) - has no code; painResistance is read only for the wound lookup.

### magic/spellcasting.md#51

Guide: To affect an object at all, the spell's **Force must be at least half its

> "The Force of the spell must be equal to or greater than half the Object Resistance, rounded down, for it to affect an object" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.182
> "Consult the Object Resistance Table for examples of objects and materials" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.182

Code: `scripts/data/spell-target.mjs:128`, `scripts/data/spell-target.mjs:201`

Force must be at least half the Object Resistance, rounded down: coded (objectMinForce) and warned on the cast card, not refused (0.7.0, 742bb050). NOT coded: "Vehicles add Body and half armor to object resistance before dividing in half" - for a vehicle target the code halves the bare table row and only prints a reminder that the vehicle adds Body and half Armor. The cast TN is likewise the bare row.

### rules/drones.md#12

Guide: | **Primary drone** | The rigger **jumps in**: controls it as if jacked directly into it. Only **one** at a time. | The rigger's skills, plus **Combat and Control Pool**, and every rigger bonus. |

> "A rigger may operate only one drone in his or her network in primary mode." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.154
> "The rigger may use Combat and Control Pool dice when making tests for the drone" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.154

Code: `scripts/data/rigging.mjs:64`, `scripts/documents/SR3EItem.js:1848`, `scripts/data/rigging.mjs:78`, `scripts/sheets/SR3EActorSheet.js:5428`

Fixed in part in 0.7.0 (f9784e58): a jumped-in rigger can now add Combat Pool dice (charged through spendCombatPool) to drone gunnery, as SR3 p.154 / p.152 give, alongside Control Pool. STILL OPEN: the one-primary-drone limit is enforced only on the actor sheet path (the vehicle sheet's VCR button does not enforce it).

### rules/drones.md#66

Guide: While jumped in, the rigger can only fire weapons on the primary drone, and

> "Riggers operating through a cybernetic link can use their Combat Pool dice only with the primary drone." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Code: `scripts/data/rigging.mjs:78`, `scripts/data/rigging.mjs:64`, `scripts/documents/SR3EItem.js:1848`

Fixed in part in 0.7.0 (f9784e58): Combat Pool goes only to the rigger who rolls as a jumped-in rigger (droneTestRoller = rigger); a secondary or Pilot-rolled drone gets none (SR3 p.157). STILL OPEN: "can only fire weapons on the primary drone" is not enforced (a warn-never-refuse system).

### rules/instruction.md#24

Guide: 3. **As a chip.** A **Virtual Instructor Chip** is sold for **Mp × 100¥**, Availability **(ratings total)/72 hrs**,

> "Virtual Instructor Chip              12                       Mp x 100" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.296
> "Consider virtual instructors to have a multiplier of 3." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.95

Code: `packs-src/sr3e-sr3-gear/virt-instr-gen.6eb8a46819080ba8.json:21`, `packs-src/sr3e-sr3-gear/virt-instr-gen.6eb8a46819080ba8.json:23`

The book prices the chip by size (Mp x 100¥) with Availability = ratings total/72 hrs. The two pack items (Virt Instr Gen. / Spec) carry a flat 600¥ / 500¥ and Availability 2/72hrs — one fixed instance, not the formula. Street Index 1 and the Legality agree. For the maintainer: intended example ratings, or should the price follow the formula?

### rules/reloading.md#34

Guide: The book doesn't say what happens to the rounds left in a removed clip.

> "They hold the maximum rounds available for the weapon, and are not interchangeable from weapon to weapon even within the same class" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.281

Code: `packs-src/sr3e-sr3-gear/spare-clip.27d3735181b12497.json:21`, `scripts/data/ammo-stock.mjs:152`

The 5¥ cost matches (a generic 'Spare Clip' gear item at cost 5), but it is not functionally linked to the reload system — nothing ties it to a specific gun's capacity. The 'not interchangeable from weapon to weapon even within the same class' restriction is not modelled: AmmoStock.fits() matches any reload of the same loading mechanism to any gun taking that mechanism, deliberately (see #35's house-rule note, which documents this as the table's simplification). Ruled a HOUSE RULE for now by the maintainer, 2026-09-28; to be fixed properly as TODO 203.

### rules/vehicles.md#7

Guide: | **Handling** | The base TN for Driving Tests, so **lower is better**. Most ground vehicles show two: **on road / off road**, as in 3/8. |

> "The Handling Rating functions as the base target number for all Driving Tests that use a Vehicle Skill" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.130
> "higher the rating, the more difficult a vehicle is to control" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.130
> "the first represents the vehicle's Handling on a road, the second its Handling in off-road terrain" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.130

Code: `scripts/sheets/SR3EVehicleSheet.js:1200`, `scripts/SR3EVehicleChase.js:846`, `scripts/data/ActorDataModels.js:529`

Book (p.130): Handling is the base TN for every Driving Test; most ground vehicles have two ratings, the second used "in off-road terrain", and a ground vehicle off-road also halves its Speed. Code: the compendium vehicles carry both numbers (`handling`, `handlingOffRoad`) and the guide row is right, but every Driving Test, chase action and Crash Test reads only `handling.base` (SR3EVehicleSheet.js:1110, SR3EVehicleChase.js:817); `handlingOffRoad` is read nowhere in scripts/ (only declared in the data model and the character importer). So the off-road Handling is never used as the base TN, and the off-road Speed halving is not applied either.

### rules/vehicles.md#67

Guide: - **Fixed mounts** fire in a fixed arc, usually forward or back, and

> "Fixed mounts reduce recoil modifiers by half (negating the double recoil modifier of heavy weapons)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.307
> "Side-firing fixed mounts add their recoil to the vehicle's Handling Rating when fired; the driver must also make a Crash Test" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.307
> "External fixed mounts reduce the vehicle's Signature by 1" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.307

Code: `scripts/documents/SR3EItem.js:4191`, `scripts/data/vehicle-mounts.mjs:143`, `scripts/data/vehicle-mounts.mjs:204`

Since 0.9.0 (TODO 234) a firearm on a fixed mount halves recoil before compensation, cancelling the heavy double, and external fixed mounts take 1 off Signature. Not modelled: a side-firing fixed mount adding its recoil to Handling and forcing a Crash Test (no side-firing concept), and vehicle-weapon recoil (TODO 282).

### rules/weapons.md#65

Guide: - **Guns of one class share ammunition**: every light pistol can use any

> "kind of gun can trade ammo with another of its class." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.279
> "Shotguns, whether pistols or rifles, can share ammo." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.279

Code: `scripts/data/ammo-stock.mjs:61`, `scripts/data/ammo-stock.mjs:66`, `scripts/data/ammo-stock.mjs:168`

Class sharing is implemented (AmmoStock.classFits, keyed on the weapon's category). But "shotguns, whether pistols or rifles, can share ammo": the class list labels ShtG "Shotgun (pistol or rifle)" and CLASS_ALIASES folds MPist/MaPist/VHP/LCarb/Carb, yet nothing folds a shotgun pistol into ShtG. The shipped Remington Roomsweeper (the book's shotgun pistol) is category HPist, so it counts as a heavy pistol and would not take shotgun ammunition stamped ShtG.

### rules/weapons.md#94

Guide: | **APDS** | **Halves** (round down) armor's Ballistic rating and Barrier Ratings. Normal ammo against vehicles and drones. |

> "APDS halves (round down) the Ballistic Rating of armor or the Barrier Rating of an object in any attack." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.116
> "normal ammunition against vehicles and drones." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.116

Code: `scripts/config.js:1544`, `scripts/documents/SR3EActor.js:10179`, `scripts/data/apds.mjs:8`

Fixed in part in 0.7.0 (43cb7395): APDS is now treated as normal ammunition against vehicles and drones (Apds.resolve), and still halves a person's Ballistic rating (round down). STILL OPEN: the Barrier Rating is never halved - the weapon flow has no barrier handling (TODO 209).

### rules/weapons.md#95

Guide: | **Explosive** | **+1 Power**. Through a barrier: TN is twice the Barrier Rating, and the barrier takes damage as if at half. **Misfires** when every die rolls a 1: the shooter is hit by the weapon's normal damage, resisted without Combat Pool. |

> "Increase the Power Rating of any attack made with explosive rounds by 1." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.116
> "use twice the mate- rial's normal Barrier Rating as the target number for the attack; however, the barrier itself takes damage from a successful attack as if it had half its normal Barrier Rating." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.116
> "Explosive rounds will misfire whenever all the dice rolled for the attack test come up 1." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.116

Code: `scripts/config.js:1541`, `scripts/data/misfire.mjs:10`, `scripts/documents/SR3EActor.js:3923`

Fixed in part in 0.7.0 (20a9a236): +1 Power was already coded; the misfire is now coded - when every die is a 1 the shot misses and the shooter is offered the weapon's normal damage, resisted without Combat Pool (Misfire). STILL OPEN: the barrier rules (TN twice the Barrier Rating, the barrier taking damage as at half) - TODO 209.

### rules/weapons.md#96

Guide: | **EX Explosive** | **+2 Power**, otherwise as explosive. |

> "EX Explosive rounds adds +2 to the power of the weapon." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.116
> "It follows all other standard explosive rounds rules." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.116

Code: `scripts/config.js:1542`, `scripts/data/misfire.mjs:10`

+2 Power is coded and the misfire rule is inherited (0.7.0, 20a9a236). STILL OPEN: the barrier rules (TODO 209).

### rules/weapons.md#97

Guide: | **Flechette** | **+1 Damage Level** against unarmored targets. Against armor, use **double Impact or Ballistic, whichever is higher**. Double Barrier Ratings and vehicle armor. Dermal armor cancels the level increase. |

> "Against unarmored targets, flechette rounds increase their Damage Codes by one level." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.116
> "Armor Rating, use either double its Impact Armor Rating or its normal Ballistic Armor Rating, whichever is higher. Double the Barrier Rating of any barriers fired at or through" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.116
> "Dermal armor negates the Damage Level increase of flechette ammunition." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.116

Code: `scripts/documents/SR3EActor.js:8662`, `scripts/documents/SR3EActor.js:5921`, `scripts/documents/SR3EActor.js:8678`

Implemented: +1 level against the unarmoured, the double-Impact-or-Ballistic armour rule (a vehicle's Armor is both, so it doubles), dermal armour negating the increase. Not implemented: doubling Barrier Ratings (no barrier handling in the weapon flow). (Tracked as TODO 209.)

### rules/weapons.md#169

Guide: | Ares Viper Slivergun | 6 | 30 (c) | SA/BF | 9S(f) | — | 600¥ | 6P-E |

> "Ares Viper Slivergun 6 30 (c) SA/BF 9S(f)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278
> "Ares Predator 5 15 (c) SA 9M 2.25 3/24 hrs 450� .5 6P-E -- Ares Viper Slivergun 6 30 (c) SA/BF 9S(f) 2 3/48 hrs 600� 1 6P-E --" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278

Code: `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:12`, `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:13`, `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:14`, `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:15`, `packs-src/sr3e-sr3-firearms/ares-viper-slivergun.sr3e-firearm-0077.json:19`

The maintainer ruled (0.7.0, 05768a3a) that the Firing Mode Table (p.117) wins over the Firearms tables, so the pack now carries the table's mode. The Firearms table (p.278-279) row prints SA/BF for the Ares Viper Slivergun (pack SA); the pack now carries the Firing Mode Table's mode, so it differs from this weapon row.

### rules/weapons.md#174

Guide: | Defiance Super Shock | 4 | 4 (m) | SA | 10S Stun | — | 1,000¥ | 6P-E |

> "Defiance Super Shock 4 4 (m) SA 10S Stun 2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278
> "Special Weapons Defiance Super Shock 4 4 (m) SA 10S Stun 2 5/24 hrs 1,000� 1 6P-E --" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278

Code: `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:12`, `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:13`, `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:14`, `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:15`, `packs-src/sr3e-sr3-firearms/defiance-super-shock.sr3e-firearm-0642.json:18`

The maintainer ruled (0.7.0, 05768a3a) that the Firing Mode Table (p.117) wins over the Firearms tables, so the pack now carries the table's mode. The Firearms table (p.278-279) row prints SA for the Defiance Super Shock (pack SS, the Taser mode); the pack now carries the Firing Mode Table's mode, so it differs from this weapon row.

### rules/weapons.md#176

Guide: | AK-97 SMG/Carbine | 4 | 30 (c) | SA/BF/FA | 6M | (1) | 800¥ | 4-G |

> "AK-97 SMG/Carbine 4 30 (c) SA/BF/FA 6M" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278
> "SUBMACHINE GUNS AK-97 SMG/Carbine 4 30 (c) SA/BF/FA 6M 4 5/3 days 800� 1 4-G (1)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278

Code: `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:12`, `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:13`, `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:14`, `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:15`, `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:18`

The maintainer ruled (0.7.0, 05768a3a) that the Firing Mode Table (p.117) wins over the Firearms tables, so the pack now carries the table's mode. The Firearms table (p.278-279) row prints SA/BF/FA for the AK-97 SMG/Carbine (pack SA/BF); the pack now carries the Firing Mode Table's mode, so it differs from this weapon row.

### rules/weapons.md#177

Guide: | Heckler & Koch HK227 | 4 | 28 (c) | SA/BF/FA | 7M | 2(3) | 1,500¥ | 4-G |

> "Heckler & Koch HK227 4 28 (c) SA/BF/FA 7M" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278
> "AK-97 SMG/Carbine 4 30 (c) SA/BF/FA 6M 4 5/3 days 800� 1 4-G (1) Heckler & Koch HK227 4 28 (c) SA/BF/FA 7M 4 4/24 hrs 1,500� .75 4-G 2(3)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278

Code: `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:12`, `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:13`, `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:14`, `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:15`, `packs-src/sr3e-sr3-firearms/heckler-koch-hk227.sr3e-firearm-0683.json:18`

The maintainer ruled (0.7.0, 05768a3a) that the Firing Mode Table (p.117) wins over the Firearms tables, so the pack now carries the table's mode. The Firearms table (p.278-279) row prints SA/BF/FA for the HK227 (pack SA/BF); the pack now carries the Firing Mode Table's mode, so it differs from this weapon row.

### rules/weapons.md#179

Guide: | Ingram Smartgun | 5 | 32 (c) | BF/FA | 7M | 2(3) | 950¥ | 4-G |

> "Ingram Smartgun 5 32 (c) BF/FA 7M" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278
> "HK227-S 5 28 (c) SA/BF 7M 3 10/7 days 1,200� 2 3-G (1) Ingram Smartgun 5 32 (c) BF/FA 7M 3 4/24 hrs 950� 1 4-G 2(3)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278

Code: `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:12`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:13`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:14`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:15`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:18`

The maintainer ruled (0.7.0, 05768a3a) that the Firing Mode Table (p.117) wins over the Firearms tables, so the pack now carries the table's mode. The Firearms table (p.278-279) row prints BF/FA for the Ingram Smartgun (pack SA/BF); the pack now carries the Firing Mode Table's mode, so it differs from this weapon row.

### rules/weapons.md#180

Guide: | Uzi III | 5 | 24 (c) | BF | 6M | (1) | 600¥ | 4-G |

> "Uzi III 5 24 (c) BF 6M RIFLES 3 5 (m) SA 7S" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278
> "Ingram Smartgun 5 32 (c) BF/FA 7M 3 4/24 hrs 950� 1 4-G 2(3) Uzi III 5 24 (c) BF 6M 2 4/24 hrs 600� .75 4-G (1)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278

Code: `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:12`, `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:13`, `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:14`, `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:15`, `packs-src/sr3e-sr3-firearms/uzi-iii.sr3e-firearm-0704.json:18`

The maintainer ruled (0.7.0, 05768a3a) that the Firing Mode Table (p.117) wins over the Firearms tables, so the pack now carries the table's mode. The Firearms table (p.278-279) row prints BF for the Uzi III (pack SA/BF); the pack now carries the Firing Mode Table's mode, so it differs from this weapon row.

### rules/weapons.md#201

Guide: | Ingram Valiant LMG | 50 (c)/Belt | BF/FA | 7S | 3 | 1,500¥ | 1-H |

> "Ingram Valiant -- 50 (c)/Belt BF/FA 7S 9 6/5 days 1,500� 2 1-H 3" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.279

Code: `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:13`, `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:14`, `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:15`, `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:18`

The maintainer ruled (0.7.0, 05768a3a) that the Firing Mode Table (p.117) wins over the Firearms tables, so the pack now carries the table's mode. The Firearms table (p.278-279) row prints BF/FA for the Ingram Valiant LMG (pack FA); the pack now carries the Firing Mode Table's mode, so it differs from this weapon row.

### sample-characters.md#64

Guide: - **Gear:** Electronics Tools Kit; Remote Control Deck (Rating 6) with AV Screen Display, Intercom, and 4 Hitcher Jacks; Pocket Secretary; Vehicle Tools Kit and Shop

> "Display, Intercom, and 4 Hitcher Jacks, Pocket Secretary, Vehicle Tools Kit and Shop" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.327

Code: `tools/data/core-archetypes.mjs:186`, `tools/data/core-archetypes.mjs:189`, `tools/data/core-archetypes.mjs:190`

The book prints "Vehicle Tools Kit and Shop" (Drone Rigger, record sheet p.327) / "Vehicle Tool Kit and Shop" (Vehicle Rigger, p.329); the data has only ge('Vehicle Shop' ...) and no Vehicle Tools Kit item. Whether the shop stands for the pair is the maintainer's call.

### sample-characters.md#101

Guide: - **Weapons / armor:** Ares Antioch Grenade Launcher [SS, as grenade] (smartlinked) with 10 Offensive HE Mini-grenades [10S], Range 5-50, 51-100, 101-150, 151-300; Ingram Valiant LMG [BF/FA, 7S] (smartlinked) with 200 standard rounds, 100 EX explosive rounds [9S] and Deluxe Gyro Mount, Range 0-75, 76-200, 201-400, 401-800; Beretta Model 101T [SA, 6L] (smartlinked) with 50 rounds, Range 0-5, 6-15, 16-30, 31-50; FN HAR [SA/BF/FA, 8M] (smartlinked) with 100 rounds, Range 0-50, 51-150, 151-350, 351-550; Titanium Bone Lacing [15M Stun] Unarmed Combat; Armor Vest with Plates [4/3]; Camouflage Suit [5/3]; Titanium Bone Lacing [1/1]

> "Ares Antioch Grenade Launcher [SS, as Condition Monitor grenade] (smartlinked) with 10 Stun Physical Offensive HE Mini-grenades [10S] Range: 5-50, 51-100, 101-150, 151-300" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.327
> "Ingram Valiant LMG [BF/FA, 7S] (smartlinked) 10 10 with 200 standard rounds, 100 EX explosive rounds [9S] and Deluxe (see p. 126 for modifiers) Gyro Mount Range: 0-75, 76-200, 201-400, 401-800" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.327
> "Beretta Model 101T [SA, 6L] (smartlinked) with 50 rounds Range: 0-5, 6-15, 16-30, 31-50" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.327
> "FN HAR [SA/BF/FA, 8M] (smartlinked) with 100 rounds Range: 0-50, 51-150, 151-350, 351-550" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.327
> "Titanium Bone Lacing [15M Stun] Unarmed Combat Armor Armor Vest with Plates [4/3] Camouflage Suit [5/3] Titanium Bone Lacing [1/1]" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.327
> "Ingram Valiant -- 50 (c)/Belt BF/FA 7S" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.279

Code: `tools/data/core-archetypes.mjs:271`, `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:14`, `tools/data/core-archetypes.mjs:272`, `tools/data/core-archetypes.mjs:273`, `tools/data/core-archetypes.mjs:274`

Fixed since the last check: Valiant now carries 200 standard + 100 EX rounds and the Gyro Mount (Deluxe) as printed. Still differs: the sheet and the SR3 weapons table (p.279) print the Ingram Valiant as BF/FA, 7S; the pack item it resolves to has mode "FA" only. Grenade launcher, Beretta, FN HAR, bone lacing and armour match.

### sample-characters.md#136

Guide: - **Weapons / armor:** Ares Predator [SA, 9M] (smartlinked) with 300 standard rounds, 100 EX explosive rounds [11M], and Silencer, Range 0-5, 6-20, 21-40, 41-60; Colt American L36 [SA, 6L] (smartlinked) with 150 rounds and concealable holster, Range 0-5, 6-15, 16-30, 31-50; Ingram Smartgun [BF/FA, 7M] (smartlinked) with 200 standard rounds and 50 gel rounds each, Range 0-10, 11-40, 41-80, 81-150; Retractable Spurs [7M]; Survival Knife [9L]; Sword [9M]; Armor Jacket [5/3]

> "Ares Predator [SA, 9M] (smartlinked) with 300 standard rounds, 100 EX explosive rounds [11M], and Silencer Range: 0-5, 6-20, 21-40, 41-60" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.328
> "Colt American L36 [SA, 6L] (smartlinked) with 150 rounds and concealable holster Range: 0-5, 6-15, 16-30, 31-50" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.328
> "Ingram Smartgun [BF/FA, 7M] (smartlinked) with 200 standard rounds and 50 gel rounds each Range: 0-10, 11-40, 41-80, 81-150" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.328
> "Retractable Spurs [7M] Survival Knife [9L] Sword [9M]" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.328
> "Armor Jacket [5/3] Stun Physical Gear" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.328

Code: `tools/data/core-archetypes.mjs:346`, `tools/data/core-archetypes.mjs:347`, `tools/data/core-archetypes.mjs:348`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:14`, `tools/data/core-archetypes.mjs:349`, `tools/data/core-archetypes.mjs:350`

Ingram Smartgun: the sheet prints [BF/FA, 7M]; the Ingram Smartgun Mod. 20t item the data resolves to has mode "SA/BF" (packs-src file line 14). Damage 7M, the Ares Predator, the Colt, the knife and sword ((STR+2)L / (STR+2)M = 9L / 9M at the augmented Strength 7) and the armour match.

### sample-characters.md#175

Guide: - **Weapons / armor:** Bow [6M], (STR min. of 4) 10 arrows, Range 0-STR, to STR x10, to STR x 30, to STR x 60; Survival Knife [6L]; Real Leathers [0/2]

> "Bow [6M], (STR min. of 4)10 arrows Range: 0-STR, to STR x10, to STR x 30 to STR x 60" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329
> "Survival Knife [6L] Armor Real Leathers [0/2]" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329

Code: `tools/data/core-archetypes.mjs:421`, `packs-src/sr3e-sr3-archetypes/tribal-shaman.0PKQvpPbeLJvi1Rz.json:321`, `tools/data/core-archetypes.mjs:422`, `tools/data/core-archetypes.mjs:423`

Bow: the sheet prints Bow [6M] (STR min. of 4) with 10 arrows; the built actor's Standard Bow item has damage "3M" (its description says Damage 3M) - the data's d: '6M, STR min 4' is not applied to the damage field. Whether bow plus arrow makes 6M is the maintainer's reading; I only record that the two numbers differ. Survival Knife [6L] ((STR+2)L at Strength 4) and Real Leathers [0/2] match.

### sample-characters.md#186

Guide: - **Gear:** 4 Micro Flares with Launcher, Nav-Dat GPS, Remote Control Deck (Rating 4), Scanner (Rating 5), Vehicle Tool Kit and Shop (dwarf-modified)

> "4 Micro Flares with Launcher, Nav-Dat GPS, Northrup Wasp Rotorcraft (rigged, remote controllable) with AK-97 assault rifle (smartlinked, 100 rounds), Remote Control Deck (Rating 4), Scanner (Rating 5), Vehicle Tool Kit and Shop (dwarf-modified)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329

Code: `tools/data/core-archetypes.mjs:448`, `tools/data/core-archetypes.mjs:450`, `tools/data/core-archetypes.mjs:450`

The book prints "Vehicle Tools Kit and Shop" (Drone Rigger, record sheet p.327) / "Vehicle Tool Kit and Shop" (Vehicle Rigger, p.329); the data has only ge('Vehicle Shop' ...) and no Vehicle Tools Kit item. Whether the shop stands for the pair is the maintainer's call.

### sample-characters.md#187

Guide: - **Weapons / armor:** Enfield Shotgun [SA/BF, 8S] with Gas Vent 3, 50 rounds (smartlinked, dwarf-modified), Range 0-10, 11-20, 21-50, 51-100; Underbarrel Grenade Launcher with 10 Offensive HE Mini-Grenades [10S], Range 5-50, 51-100, 101-150, 151-300; Secure Ultra-Vest [3/2] (dwarf-modified)

> "Enfield Shotgun [SA/BF, 8S] with Gas Vent 3, 50 rounds (smartlinked, dwarf-modified) Stun Physical Range: 0-10, 11-20, 21-50, 51-100" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329
> "Underbarrel Grenade Launcher with 10 Offensive HE Mini-Grenades [10S] 10 10 Range: 5-50, 51-100, 101-150, 151-300" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329
> "Secure Ultra-Vest [3/2](dwarf-modified)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329

Code: `tools/data/core-archetypes.mjs:444`, `tools/data/core-archetypes.mjs:452`, `tools/data/core-archetypes.mjs:445`

The Underbarrel Grenade Launcher with 10 Offensive HE Mini-Grenades is not an item on the built actor: the data carries it only as the biography line "Also carried" (the extras field); the actor's items hold the Enfield AS7 and the Secure Ultra-Vest but no launcher and no mini-grenades. The Enfield [SA/BF, 8S] and the vest [3/2] match.

### sample-characters.md#198

Guide: - **Weapons / armor:** AK-97 SMG [SA/BF/FA, 6M] (smartlinked) with sound suppresser, 50 rounds, and 50 gel rounds; Ingram Smartgun [BF/FA, 7M] with 50 rounds, Range 0-10, 11-40, 41-80, 81-150; Ares Predator [SA, 9M] (smartlinked) with 50 rounds, 20 explosive rounds [10M]; Ruger Super Warhawk [SS, 10M] (smartlinked) with 50 rounds, 50 gel rounds, Range 0-5, 6-20, 21-40, 41-60; Fichetti Security 500a [SA, 6L] (smartlinked) with 50 rounds, concealable holster, Range 0-5, 6-15, 16-30, 31-50; Ingram Valiant LMG [BF/FA, 7S] (smartlinked) with 100 rounds, Range 0-75, 76-200, 201-400, 401-800; Heavy Crossbow with 50 bolts [6S], Range 0-25, 26-75, 76-200, 201-300; Katana [8M]; 10 Shuriken [5L]; Survival Knife [7L]; Armor Jacket [5/3]; Camouflage Suit [5/3]; Riot Shield [Ballistic, 3/1]

> "AK-97 SMG [SA/BF/FA, 6M] (smartlinked) with sound suppresser, 50 rounds, and 50 gel rounds" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329
> "Ingram Smartgun [BF/FA, 7M] with 50 rounds Range: 0-10, 11-40, 41- 80, 81-150" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329
> "Ares Predator [SA, 9M] (smartlinked) with 50 rounds, 20 explosive rounds [10M]" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329
> "Ruger Super Warhawk [SS, 10M] (smartlinked) with 50 rounds, 50 gel rounds Range: 0-5, 6-20, 21-40, 41-60" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329
> "Fichetti Security 500a [SA, 6L] (smartlinked) with 50 rounds, concealable holster Range: 0-5, 6-15, 16-30, 31-50" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329
> "Ingram Valiant LMG [BF/FA, 7S] (smartlinked) with 100 rounds Range: 0-75, 76-200, 201-400, 401-800" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329
> "Heavy Crossbow with 50 bolts [6S] Range: 0-25, 26-75, 76-200, 201-300" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329
> "Katana [8M] Condition Monitor 10 Shuriken [5L] Stun Physical Survival Knife [7L]" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329
> "Armor Jacket [5/3] Camouflage Suit [5/3] (see p. 126 for modifiers) Riot Shield [Ballistic, 3/1]" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.329
> "AK-97 SMG/Carbine 4 30 (c) SA/BF/FA 6M" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278
> "Ingram Smartgun 5 32 (c) BF/FA 7M" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.278
> "Ingram Valiant -- 50 (c)/Belt BF/FA 7S" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.279

Code: `tools/data/core-archetypes.mjs:476`, `packs-src/sr3e-sr3-firearms/ak-97-smg-carbine.sr3e-firearm-0656.json:14`, `tools/data/core-archetypes.mjs:478`, `packs-src/sr3e-sr3-firearms/ingram-smartgun-mod-20t.sr3e-firearm-0688.json:14`, `tools/data/core-archetypes.mjs:482`, `packs-src/sr3e-sr3-firearms/ingram-valiant.sr3e-firearm-1134.json:14`

Fixed since the last check: the data now uses AK-97 SMG/Carbine (6M) and the Smartgun carries no smartlink. Still differs in firing modes: sheet and SR3 weapons table print AK-97 SMG/Carbine SA/BF/FA (pack item SA/BF), Ingram Smartgun BF/FA (pack SA/BF), Ingram Valiant BF/FA (pack FA). Everything else on the line matches.

### sample-characters.md#345

Guide: - **Cyberdeck:** Sony CTY-360-D — MPCP 5, FW 2, RESP 1; Memory 2500 Mp; Transfer Rate 50 Mp; Matrix Initiative 3 (5)+2d6

> "Sony CTY-360-D RESP MATRIX" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40
> "Memory: 2500 Mp Transfer Rate: 50 Mp" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40
> "MPCP FW 1 INITIATIVE 5 2 3 (5)+2d6" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Code: `packs-src/sr3e-mdf-cyberdecks/sony-cty-360-d.sr3e-deck-0008.json:33`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360-d.sr3e-deck-0008.json:39`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360-d.sr3e-deck-0008.json:45`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360-d.sr3e-deck-0008.json:52`, `packs-src/sr3e-mdf-cyberdecks/sony-cty-360-d.sr3e-deck-0008.json:61`

The block prints the deck as MPCP 5, FW 2, RESP 1 (Matrix Initiative 3 (5)+2d6); the Sony CTY-360-D item in the system has Response 2 (MPCP 5, Firewall 2, Memory 2500 Mp and 50 Mp transfer agree). The MDF p.35 deck table, from which the pack item was built, is garbled in the OCR so I could not read its Response column to arbitrate; the character is not implemented, only the deck.


## The guide differs from the book (2)

### sample-characters.md#25

Guide: - **Cyberware:** 2 Datajacks (Alphaware); Headware Memory (Alphaware) [200 MP]; Headware Radio (Alphaware, Rating 5); Obvious Cyberlimb [with built-in Smartlink, Strength Enhancement (Rating 2) and Retractable Spur]; Wired Reflexes (Alphaware, Rating 1) [with Reflex Trigger]

> "Obvious Cyberlimb [with built-in Smartgun Link, Strength Enhancement (Rating 2) and Retractable Spur]" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.66

The book prints 'built-in Smartgun Link'; the guide says 'built-in Smartlink'. Same item (the data uses the pack's 'Smartlink (Cyberlimb)'); a wording difference in a page that says it transcribes.

### sample-characters.md#50

Guide: - **Cyberware:** Boosted Reflexes (Rating 1); Cyberears (Alphaware) [with Dampener, Hearing Amplification, Recorder]; Cybereyes (Alphaware) [with Camera, Flare Compensation, Low-light, Retinal Duplication (Rating 3) and Thermographic Vision]; Datajack (Alphaware); Headware Memory (Alphaware) [150 MP]; Headware Radio (Alphaware, Rating 6); Smartlink (Alphaware)

> "Headware Radio (Alphaware, Rating 6) Smartgun Link (Alphaware)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.68

The book prints 'Smartgun Link (Alphaware)'; the guide says 'Smartlink (Alphaware)'. Same item (the data uses the pack's 'Smartlink'); a wording difference in a page that says it transcribes.


## Real rules the code does not implement (607)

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

### hiring/decker.md#3

Guide: {: .fixed }

> "Green (average security), Orange (significant security), and Red (high security)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.205
> "the decker must spend a Complex Action and make a successful Willpower (Black IC Rating) Test to jack out" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.230

Searched: `/label:\s*'Tar Pit'|tar_pit|lethal black|non-lethal black/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

Errata callout. Security codes Blue/Green/Orange/Red plus unofficial 'UV' (printed p.205) is implemented for the Orthodox host sheet; blaster, sparky and tar pit are gray IC and black IC hurts the decker (pp.227-230) is not (the Orthodox IC sheet has no Tar Pit type and no black-IC handling — see rules/combat.md #146, #147).

### hiring/decker.md#10

Guide: - **Gray IC** (blaster, ripper, sparky, tar pit) damages the **deck** and

> "Gray IC programs attack a decker's cyberdeck and utilities" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.228

Searched: `/label:\s*'Tar Pit'|tar_pit|lethal black|non-lethal black/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

### hiring/decker.md#11

Guide: - **Lethal black IC** damages the **decker**, at (IC Rating) **Moderate** on

> "the decker must spend a Complex Action and make a successful Willpower (Black IC Rating) Test to jack out" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.230
> "(IC Rating) Moderate for Blue and Green systems, (IC Rating) Serious for Orange and Red ones" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.230

Searched: `/lethal black|non-lethal black/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

### hiring/face.md#8

Guide: | **Fencing** | the face's Negotiation moves the price **5% per net success** | SR3 p.238 |

> "Whichever side wins the Negotiation Test alters the price paid in his or her favor by 5 percent per extra success" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

### hiring/face.md#10

Guide: A face earns their fee at the **Negotiation** table. Each net success is

> "Whichever side wins the Negotiation Test alters the price paid in his or her favor by 5 percent per extra success" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

Fence deals are not built; buying-gear negotiation is (see #9). Mr. Johnson opening low is MJLBB p.20-21 guidance.

### hiring/face.md#13

Guide: | Fake ID, Rating 4 | 16,000¥ | SR3 p.239 |

> "Availability Rating/24 hours Rating/72 hours Rating/14 days Rating/30 days Street Index 1 1 1 1" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

Rating 4: 4 × 4 × 1,000 = 16,000¥; Rating 6 (5-8 tier): 6 × 5,000 = 30,000¥ — arithmetic checks against the table; fake IDs are not modelled.

### hiring/face.md#14

Guide: | Fake ID, Rating 6 | 30,000¥ | SR3 p.239 |

> "Availability Rating/24 hours Rating/72 hours Rating/14 days Rating/30 days Street Index 1 1 1 1" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

Rating 4: 4 × 4 × 1,000 = 16,000¥; Rating 6 (5-8 tier): 6 × 5,000 = 30,000¥ — arithmetic checks against the table; fake IDs are not modelled.

### hiring/face.md#15

Guide: | Permit (possess / possess and transport) | 5% / 10% of the item's price; needs a valid SIN | SR3 p.274 |

> "The price for a permit to possess is usually 5 percent of the item's price 10 percent for a permit to possess and transport" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permit (test|cost)|Etiquette[^\n]*permit|possess and transport/` — no matches.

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

### hiring/index.md#56

Guide: | Fake ID, Rating 1–4 | Rating × Rating × 1,000¥ | SR3 p.239 |

> "Availability Rating/24 hours Rating/72 hours Rating/14 days Rating/30 days Street Index 1 1 1 1" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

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

### hiring/infiltrator.md#12

Guide: - **Cyberware scanners** are rated **3–9**, against TN **3**, or **6** for

> "Cyberware scanning systems generally are rated between 3 and 9" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The target number for typical cyberware is 3, for alphaware it is 6" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237

Searched: `/cyberware scan(?!ner - )|scanner rating|cyberwareScan/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

Cyberware Scanner items exist (their levels in the level table since 0.8.0); no code rolls a scan against TN 3 / 6. The search skips the table's item names ("Cyberware Scanner - …").

### hiring/shaman.md#3

Guide: {: .fixed }

> "There are four classes of nature spirits" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.266
> "Nature spirits vanish at sunrise and sunset, no matter what" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.186

Searched: `/sunrise|sunset/` — no matches.

Errata callout. Nature spirits come in four classes (Man, Land, Sky, Waters — printed p.266), can be summoned only in the spirit's domain (p.184) and vanish at sunrise and sunset (p.186), one service per Conjuring success (p.186). The system has some of the spirit types but does not enforce the domain or the sunrise/sunset limit (see magic/awakened-primer.md #21, #23). The Scenario C figure checks: 8,000 × 3 × (1 + .5 + 1) = 60,000.

### hiring/shaman.md#8

Guide: | **Ward maintenance** | about **100¥ an hour per magician** | SR3 p.174 |

> "They generally charge around 100 nuyen an hour (per magician)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.174

Searched: `/ward maintenance|maintain(s|ing)? wards|100 nuyen an hour/` — no matches.

### hiring/shaman.md#11

Guide: - **No domain, no spirit.** A shaman inside a building can only summon a

> "A shaman cannot summon a spirit outside the spirit's domain" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.184

Searched: `/outside (the |its )?domain|not in (the |its )?domain|inDomain|currentDomain/` — no matches.

### hiring/shaman.md#13

Guide: - Nature spirits **disappear at sunrise and sunset**, taking their unused

> "Nature spirits vanish at sunrise and sunset, no matter what" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.186

Searched: `/sunrise|sunset/` — no matches.

### magic/awakened-primer.md#10

Guide: - **Casting** is a Complex Action: roll **Sorcery** plus up to as many

> "No more Spell Pool dice can be used than the number of Sorcery dice allocated to the test" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180

Searched: `/magicDice\s*=\s*Math\.min\([^\n]*sorcery|min\([^\n]*sorceryDice[^\n]*availMagic/` — no matches.

Same two gaps as magic/spellcasting.md #7 and #43: the Spell Pool cap ('no more pool dice than Sorcery dice') and the Object Resistance Table are not implemented. Casting itself is a Complex Action and the Willpower/Body target numbers are.

### magic/awakened-primer.md#18

Guide: - You need a **conjuring library** and a **hermetic circle**, each rated at

> "The mage needs a Conjuring library and a hermetic circle of the correct type, both with ratings at least equal to the Force of the elemental to be summoned" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.186
> "The elemental also needs a source from which to materialize" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.186

Searched: `/[Cc]onjuring library|hermetic circle|ritual materials/` — no matches.

Summoning an elemental is a single Conjuring roll; the conjuring library, hermetic circle, ritual materials (≈1,000¥ × Force) and the material source are not tracked.

### magic/awakened-primer.md#19

Guide: - The elemental needs something to form from: a bonfire, a pool of water,

> "The mage needs a Conjuring library and a hermetic circle of the correct type, both with ratings at least equal to the Force of the elemental to be summoned" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.186
> "The elemental also needs a source from which to materialize" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.186

Searched: `/[Cc]onjuring library|hermetic circle|ritual materials/` — no matches.

Summoning an elemental is a single Conjuring roll; the conjuring library, hermetic circle, ritual materials (≈1,000¥ × Force) and the material source are not tracked.

### magic/awakened-primer.md#20

Guide: - An elemental can give five services: **Aid Sorcery, Aid Study, Spell

> "There are five types of services an elemental can perform: Aid Sorcery, Aid Study, Spell Sustaining, Physical Service, and Remote Service" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.187

Searched: `/aidSorcery|aidStudy|remoteService|physicalService|elementalService/` — no matches.

A summoned elemental is bound for a number of services, but the five service types (Aid Sorcery by element, Aid Study, Spell Sustaining, Physical Service, Remote Service) are not implemented.

### magic/awakened-primer.md#21

Guide: **Shamans summon nature spirits**, and only inside the spirit's **domain**.

> "A shaman can summon a nature spirit only in the spirit's" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.184

Searched: `/outside (the |its )?domain|not in (the |its )?domain|inDomain|currentDomain/` — no matches.

Nature spirit types carry a `domain` label shown in the summon dialog, but nothing requires the shaman to be in that domain.

### magic/awakened-primer.md#23

Guide: - Nature spirits **vanish at sunrise and sunset**, and any unused services

> "Nature spirits vanish at sunrise and sunset, no matter what" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.186

Searched: `/sunrise|sunset/` — no matches.

### magic/awakened-primer.md#31

Guide: ### Ritual sorcery  *(MitS p.34–36)*

> "the ritual team must create a link to the target using a material link" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.37

Searched: `/Ritual Pool|ritual team|Linking Test|ritualSorcery/` — no matches.

Ritual sorcery (a team casting one spell as a ritual, with a Ritual Pool, leader, spotter, Targeting/Linking/Sending Tests and material links) is not implemented anywhere in the system; only the 'Ritual Sorcery' skill specialisation name exists in config. The rules are on MitS printed pp.34-37 (the PDF is offset by one; the first page of the section, printed p.34, has no printed page number in its text layer, so the material-link passage on p.37 is the quote recorded).

### magic/awakened-primer.md#32

Guide: - A team of magicians can cast one spell together. It builds over hours, but

> "the ritual team must create a link to the target using a material link" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.37

Searched: `/Ritual Pool|ritual team|Linking Test|ritualSorcery/` — no matches.

Ritual sorcery (a team casting one spell as a ritual, with a Ritual Pool, leader, spotter, Targeting/Linking/Sending Tests and material links) is not implemented anywhere in the system; only the 'Ritual Sorcery' skill specialisation name exists in config. The rules are on MitS printed pp.34-37 (the PDF is offset by one; the first page of the section, printed p.34, has no printed page number in its text layer, so the material-link passage on p.37 is the quote recorded).

### magic/awakened-primer.md#33

Guide: - The team can have at most as many members as **the lowest Sorcery rating**

> "the ritual team must create a link to the target using a material link" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.37

Searched: `/Ritual Pool|ritual team|Linking Test|ritualSorcery/` — no matches.

Ritual sorcery (a team casting one spell as a ritual, with a Ritual Pool, leader, spotter, Targeting/Linking/Sending Tests and material links) is not implemented anywhere in the system; only the 'Ritual Sorcery' skill specialisation name exists in config. The rules are on MitS printed pp.34-37 (the PDF is offset by one; the first page of the section, printed p.34, has no printed page number in its text layer, so the material-link passage on p.37 is the quote recorded).

### magic/awakened-primer.md#34

Guide: - You need a hermetic circle or shamanic lodge rated at least the spell's

> "the ritual team must create a link to the target using a material link" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.37

Searched: `/Ritual Pool|ritual team|Linking Test|ritualSorcery/` — no matches.

Ritual sorcery (a team casting one spell as a ritual, with a Ritual Pool, leader, spotter, Targeting/Linking/Sending Tests and material links) is not implemented anywhere in the system; only the 'Ritual Sorcery' skill specialisation name exists in config. The rules are on MitS printed pp.34-37 (the PDF is offset by one; the first page of the section, printed p.34, has no printed page number in its text layer, so the material-link passage on p.37 is the quote recorded).

### magic/awakened-primer.md#35

Guide: - To reach a distant target you need a **material link**: a piece of the

> "the ritual team must create a link to the target using a material link" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.37

Searched: `/Ritual Pool|ritual team|Linking Test|ritualSorcery/` — no matches.

Ritual sorcery (a team casting one spell as a ritual, with a Ritual Pool, leader, spotter, Targeting/Linking/Sending Tests and material links) is not implemented anywhere in the system; only the 'Ritual Sorcery' skill specialisation name exists in config. The rules are on MitS printed pp.34-37 (the PDF is offset by one; the first page of the section, printed p.34, has no printed page number in its text layer, so the material-link passage on p.37 is the quote recorded).

### magic/awakened-primer.md#36

Guide: - **Elemental manipulation spells can't be cast as ritual sorcery.**

> "the ritual team must create a link to the target using a material link" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.37

Searched: `/Ritual Pool|ritual team|Linking Test|ritualSorcery/` — no matches.

Ritual sorcery (a team casting one spell as a ritual, with a Ritual Pool, leader, spotter, Targeting/Linking/Sending Tests and material links) is not implemented anywhere in the system; only the 'Ritual Sorcery' skill specialisation name exists in config. The rules are on MitS printed pp.34-37 (the PDF is offset by one; the first page of the section, printed p.34, has no printed page number in its text layer, so the material-link passage on p.37 is the quote recorded).

### magic/awakened-primer.md#37

Guide: ### Foci  *(SR3 p.189–191; MitS p.169)*

> "There are five basic types of foci: Spell Foci, which aid Sorcery; Spirit Foci, which aid Conjuring; Power Foci" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.189

Searched: `/spellFocus|powerFocus|spiritFocus|sustainingFocus|focusBond|bondKarma/` — no matches.

Only weapon foci are modelled (an isFocus / focusActive flag on melee items, used by astral combat). Spell, spirit, power and sustaining foci, and bonding with Karma, are not.

### magic/awakened-primer.md#38

Guide: Foci are bonded with Karma. The core types are **spell foci** (one specific

> "There are five basic types of foci: Spell Foci, which aid Sorcery; Spirit Foci, which aid Conjuring; Power Foci" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.189

Searched: `/spellFocus|powerFocus|spiritFocus|sustainingFocus|focusBond|bondKarma/` — no matches.

Weapon foci are modelled (an isFocus / focusActive flag on melee items, used by astral combat). 0.7.0: bonding any focus with Karma is now priced and charged (GoodKarma.focusType / bondingCost, scripts/data/karma-uses.mjs:184-210, the Focus Bonding Table p.190; bonded = flag `bonded`). What spell, spirit, power and sustaining foci DO once bonded (their dice and sustaining) is still not modelled.

### magic/awakened-primer.md#44

Guide: - Doing ordinary, non-magical tasks while perceiving (shooting, driving)

> "you suffer a +2 target number modifier" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.172

Searched: `/astral perception[^\n]*\+ ?2|mundane[^\n]*astral/` — no matches.

### magic/awakened-primer.md#46

Guide: - Leaving your body and returning are each an **Exclusive Complex Action**.

> "To use astral projection, spend an Exclusive Complex Action to leave your body and project onto the astral plane" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.172

Searched: `/astralProjection|Astral Projection.*Complex|project.*complex/` — no matches.

Astral projection is a mode toggle on the Magic tab; leaving and returning are not charged as Exclusive Complex Actions (same gap as combat.md #36).

### magic/awakened-primer.md#47

Guide: - **Your body loses 1 Essence per hour** you're away. At 0 Essence you die.

> "Your physical body loses 1 point of Essence at the end of every hour you are astrally projecting" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.173

Searched: `/Essence[^\n]*per hour|hour[^\n]*astrally projecting|astral[^\n]*hours? away/` — no matches.

### magic/awakened-primer.md#48

Guide: - Normal movement is **Intelligence × 4 m per turn**. Fast movement is up to

> "Normal movement is (Intelligence x 4) in" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.173
> "Your astral form can move up to a number of kilometers equal to your Magic Attribute in a single turn" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.173

Searched: `/astral[^\n]*(movement|Movement)[^\n]*Intelligence|Magic[^\n]*kilomet/` — no matches.

### magic/awakened-primer.md#49

Guide: - Solid earth blocks astral forms, which is why secure sites are often built

> "The earth is solid on the astral plane, just as it is in the physical world" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.173

Searched: `/solid on the astral|astral[^\n]*(underground|solid earth)/` — no matches.

### magic/awakened-primer.md#53

Guide: | Quickness | **Intelligence** |

> "Astral Quickness equals Intelligence" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.173

Searched: `/astral[^\n]*[Qq]uickness/` — no matches.

Astral Quickness (= Intelligence) has no use in the system: there is no astral dodge or movement roll.

### magic/initiation.md#2

Guide: How an Awakened character climbs the grades of initiation: what it costs,

> "Initiation sharpens the natural Awakened sensitivity to magic and purifies the spirit" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.57

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

The system only records the grade: a number on the Magic tab (scripts/data/ActorDataModels.js:203 `initiateGrade`, SR3EActorSheet.js:2814). Nothing gates, costs or runs initiation.

### magic/initiation.md#5

Guide: ## Who can initiate  *(MitS p.57–58)*

> "Only Awakened characters (full magicians, aspected magicians and adepts) are capable of initiating" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.57

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

The system only records the grade: a number on the Magic tab (scripts/data/ActorDataModels.js:203 `initiateGrade`, SR3EActorSheet.js:2814). Nothing gates, costs or runs initiation.

### magic/initiation.md#6

Guide: Only the Awakened: **full magicians, aspected magicians and adepts**. A

> "Only Awakened characters (full magicians, aspected magicians and adepts) are capable of initiating" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.57
> "A character can initiate on his own or as a member of a magical group" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.57
> "At the end of a character's first initiation, they are a Grade 1 initiate" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

The system only records the grade: a number on the Magic tab (scripts/data/ActorDataModels.js:203 `initiateGrade`, SR3EActorSheet.js:2814). Nothing gates, costs or runs initiation.

### magic/initiation.md#7

Guide: The gamemaster decides when a character can initiate, and some time should

> "should elapse between the character acquiring the required" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "Characters may have to diligently study, practice and perform rituals" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.57

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

Game-master discretion. The system leaves it to the table (it automates nothing here).

### magic/initiation.md#12

Guide: - A full magician's **first** initiation opens the **metaplanes** of astral

> "Upon a character's first initiation, full magicians receive access to the metaplanes of astral space" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/metaplane/`, `/metaplane/`, `/(open|enter|access|reach)w*[^
]{0,30}metaplane/` — no matches.

No metaplane or astral-quest content exists in the code (the word appears once, in a comment in initiate-astral.mjs).

### magic/initiation.md#15

Guide: | **Learn a metamagical technique** | +1 | One technique you qualify for. [Below](#metamagic). |

> "The first option is to raise the initiate's Magic Attribute and learn a metamagical technique" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/learnTechnique|techniquesKnown|knownTechniques|system.metamagic/` — no matches.

Magic is raised by hand; no metamagic is tracked or learned.

### magic/initiation.md#16

Guide: | **Alter your astral signature** | +1 | A Magic Test against **6 + the new grade**, with no dice but Karma. Two or more successes change it. Each failure adds +1 to later attempts. |

> "Make a Magic Test against Target Number 6 plus the new grade" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "No dice other than Karma can be added to this test" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "A minimum of 2 successes means the character has altered his signature" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/alter.{0,25}signature|signature.{0,25}alter|changeSignature/` — no matches.

Astral signatures are read (assensing) but never altered.

### magic/initiation.md#17

Guide: | **Shed a geas** | none | One geas comes off a Magic point you already have, so that point works without it. [Geasa](#geasa). |

> "The third option is to shed a geas" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "options for initiating is to drop a geas, replacing the lost Magic" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.33

Searched: `/\bgeas/` — no matches.

No geasa exist in the code.

### magic/initiation.md#20

Guide: > **The book's example** *(MitS p.58)*: Bandi, Magic 8, initiates to Grade

> "she rolls her Magic 8 against a Target Number 9 (6 plus Grade 3)" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "She rolls only 1 success and so fails to alter her signature" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/alter.{0,25}signature|signature.{0,25}alter|changeSignature/` — no matches.

The example's arithmetic matches the book (TN 6 + 3 = 9, 1 success is short of 2, next TN one higher); the mechanic is not coded.

### magic/initiation.md#22

Guide: ## The Karma cost  *(MitS p.58)*

> "Initiation costs Karma. To determine the basic Karma cost of an" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

### magic/initiation.md#23

Guide: **Base cost = 5 + the grade you're initiating to.** Multiply by the

> "initiation, add 5 to the desired grade" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "ate cost multiplier from the Initiation Cost Table (round down)" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

The Initiation Cost Table on MitS p.58 is an image with no text layer (read on the rendered page: Self-initiation Base Cost x 3, with ordeal x 2.5, Group initiation x 2, with ordeal x 1.5; Base Cost = 5 + desired grade); its multipliers are quoted here from the book's worked example. The guide matches. No cost is computed anywhere in the code.

### magic/initiation.md#24

Guide: | Initiation Cost Table *(MitS p.58)* | Cost |

> "initiation, add 5 to the desired grade" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "Eli must pay (5 + 1, the desired grade) x 3, or 18 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "he pays 7 x 2.5, or 17 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "only 12 Karma for his Grade 1 initiation (5 + 1 = 6, 6 x 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "or 9 (6 x 1.5) if he under-" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

The Initiation Cost Table on MitS p.58 is an image with no text layer (read on the rendered page: Self-initiation Base Cost x 3, with ordeal x 2.5, Group initiation x 2, with ordeal x 1.5; Base Cost = 5 + desired grade); its multipliers are quoted here from the book's worked example. The guide matches. No cost is computed anywhere in the code.

### magic/initiation.md#25

Guide: | Self-initiation | Base Cost × 3 |

> "Eli must pay (5 + 1, the desired grade) x 3, or 18 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

The Initiation Cost Table on MitS p.58 is an image with no text layer (read on the rendered page: Self-initiation Base Cost x 3, with ordeal x 2.5, Group initiation x 2, with ordeal x 1.5; Base Cost = 5 + desired grade); its multipliers are quoted here from the book's worked example. The guide matches. No cost is computed anywhere in the code.

### magic/initiation.md#26

Guide: | Self-initiation with an ordeal | Base Cost × 2.5 |

> "he pays 7 x 2.5, or 17 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "If he undergoes an ordeal, this cost is reduced to 15 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

The Initiation Cost Table on MitS p.58 is an image with no text layer (read on the rendered page: Self-initiation Base Cost x 3, with ordeal x 2.5, Group initiation x 2, with ordeal x 1.5; Base Cost = 5 + desired grade); its multipliers are quoted here from the book's worked example. The guide matches. No cost is computed anywhere in the code.

### magic/initiation.md#27

Guide: | Group initiation | Base Cost × 2 |

> "only 12 Karma for his Grade 1 initiation (5 + 1 = 6, 6 x 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

The Initiation Cost Table on MitS p.58 is an image with no text layer (read on the rendered page: Self-initiation Base Cost x 3, with ordeal x 2.5, Group initiation x 2, with ordeal x 1.5; Base Cost = 5 + desired grade); its multipliers are quoted here from the book's worked example. The guide matches. No cost is computed anywhere in the code.

### magic/initiation.md#28

Guide: | Group initiation with an ordeal | Base Cost × 1.5 |

> "or 9 (6 x 1.5) if he under-" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

The Initiation Cost Table on MitS p.58 is an image with no text layer (read on the rendered page: Self-initiation Base Cost x 3, with ordeal x 2.5, Group initiation x 2, with ordeal x 1.5; Base Cost = 5 + desired grade); its multipliers are quoted here from the book's worked example. The guide matches. No cost is computed anywhere in the code.

### magic/initiation.md#31

Guide: | 1 | 6 | 18 | 15 | 12 | 9 |

> "initiation, add 5 to the desired grade" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "Eli must pay (5 + 1, the desired grade) x 3, or 18 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "he pays 7 x 2.5, or 17 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "only 12 Karma for his Grade 1 initiation (5 + 1 = 6, 6 x 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "or 9 (6 x 1.5) if he under-" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

Row checked: base 5 + grade; x3, x2.5 and x1.5 rounded down, x2. The Initiation Cost Table on MitS p.58 is an image with no text layer (read on the rendered page: Self-initiation Base Cost x 3, with ordeal x 2.5, Group initiation x 2, with ordeal x 1.5; Base Cost = 5 + desired grade); its multipliers are quoted here from the book's worked example. The guide matches. No cost is computed anywhere in the code.

### magic/initiation.md#32

Guide: | 2 | 7 | 21 | 17 | 14 | 10 |

> "initiation, add 5 to the desired grade" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "Eli must pay (5 + 1, the desired grade) x 3, or 18 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "he pays 7 x 2.5, or 17 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "only 12 Karma for his Grade 1 initiation (5 + 1 = 6, 6 x 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "or 9 (6 x 1.5) if he under-" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

Row checked: base 5 + grade; x3, x2.5 and x1.5 rounded down, x2. The Initiation Cost Table on MitS p.58 is an image with no text layer (read on the rendered page: Self-initiation Base Cost x 3, with ordeal x 2.5, Group initiation x 2, with ordeal x 1.5; Base Cost = 5 + desired grade); its multipliers are quoted here from the book's worked example. The guide matches. No cost is computed anywhere in the code.

### magic/initiation.md#33

Guide: | 3 | 8 | 24 | 20 | 16 | 12 |

> "initiation, add 5 to the desired grade" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "Eli must pay (5 + 1, the desired grade) x 3, or 18 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "he pays 7 x 2.5, or 17 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "only 12 Karma for his Grade 1 initiation (5 + 1 = 6, 6 x 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "or 9 (6 x 1.5) if he under-" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

Row checked: base 5 + grade; x3, x2.5 and x1.5 rounded down, x2. The Initiation Cost Table on MitS p.58 is an image with no text layer (read on the rendered page: Self-initiation Base Cost x 3, with ordeal x 2.5, Group initiation x 2, with ordeal x 1.5; Base Cost = 5 + desired grade); its multipliers are quoted here from the book's worked example. The guide matches. No cost is computed anywhere in the code.

### magic/initiation.md#34

Guide: | 4 | 9 | 27 | 22 | 18 | 13 |

> "initiation, add 5 to the desired grade" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "Eli must pay (5 + 1, the desired grade) x 3, or 18 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "he pays 7 x 2.5, or 17 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "only 12 Karma for his Grade 1 initiation (5 + 1 = 6, 6 x 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "or 9 (6 x 1.5) if he under-" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

Row checked: base 5 + grade; x3, x2.5 and x1.5 rounded down, x2. The Initiation Cost Table on MitS p.58 is an image with no text layer (read on the rendered page: Self-initiation Base Cost x 3, with ordeal x 2.5, Group initiation x 2, with ordeal x 1.5; Base Cost = 5 + desired grade); its multipliers are quoted here from the book's worked example. The guide matches. No cost is computed anywhere in the code.

### magic/initiation.md#35

Guide: | 5 | 10 | 30 | 25 | 20 | 15 |

> "initiation, add 5 to the desired grade" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "Eli must pay (5 + 1, the desired grade) x 3, or 18 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "he pays 7 x 2.5, or 17 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "only 12 Karma for his Grade 1 initiation (5 + 1 = 6, 6 x 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "or 9 (6 x 1.5) if he under-" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

Row checked: base 5 + grade; x3, x2.5 and x1.5 rounded down, x2. The Initiation Cost Table on MitS p.58 is an image with no text layer (read on the rendered page: Self-initiation Base Cost x 3, with ordeal x 2.5, Group initiation x 2, with ordeal x 1.5; Base Cost = 5 + desired grade); its multipliers are quoted here from the book's worked example. The guide matches. No cost is computed anywhere in the code.

### magic/initiation.md#36

Guide: | 6 | 11 | 33 | 27 | 22 | 16 |

> "initiation, add 5 to the desired grade" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "Eli must pay (5 + 1, the desired grade) x 3, or 18 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "he pays 7 x 2.5, or 17 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "only 12 Karma for his Grade 1 initiation (5 + 1 = 6, 6 x 2" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "or 9 (6 x 1.5) if he under-" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

Row checked: base 5 + grade; x3, x2.5 and x1.5 rounded down, x2. The Initiation Cost Table on MitS p.58 is an image with no text layer (read on the rendered page: Self-initiation Base Cost x 3, with ordeal x 2.5, Group initiation x 2, with ordeal x 1.5; Base Cost = 5 + desired grade); its multipliers are quoted here from the book's worked example. The guide matches. No cost is computed anywhere in the code.

### magic/initiation.md#37

Guide: > **The book's example** *(MitS p.58)*: Eli, an owl shaman, initiates

> "If he accepts another ordeal, he pays 7 x 2.5, or 17 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "Eli must pay (5 + 1, the desired grade) x 3, or 18 Karma" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "he would pay only 12 Karma for his Grade 1 initiation" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58

Searched: `/initiation(Cost|Karma)|karma.{0,40}initiation|initiation.{0,40}karma|ordeal|gradeCost|canInitiate/` — no matches.

The guide's example matches the book's Eli example (18/15, 21/17, group 12/9 and 14/10).

### magic/initiation.md#39

Guide: ## Ordeals  *(MitS p.58–61)*

> "by 0.5. The Karma cost reduction represents the character's" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60
> "The character must choose an ordeal before undergoing initiation." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60
> "An ordeal can only be repeated with the gamemaster's permission" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60
> "he does not need to repay the initiation Karma cost when attempting the ordeal again" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60

Searched: `/ordeal|asceticism/` — no matches.

### magic/initiation.md#40

Guide: An ordeal is a test of the candidate. It lowers the cost multiplier by

> "by 0.5. The Karma cost reduction represents the character's" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60
> "The character must choose an ordeal before undergoing initiation." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60
> "An ordeal can only be repeated with the gamemaster's permission" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60
> "he does not need to repay the initiation Karma cost when attempting the ordeal again" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60

Searched: `/ordeal|asceticism/` — no matches.

### magic/initiation.md#42

Guide: | **Astral quest** | A quest on the metaplanes with a rating of **twice the grade**. Shamans go to their totem's metaplane, mages to each of the four elemental metaplanes. You must be able to project. After a failure, a Willpower Test against the grade sets the preparation time: 10 days divided by the successes. |

> "The rating of the astral quest is twice the desired grade of initiation." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60
> "Divide the base time of 10 days by the successes" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60

Searched: `/ordeal|asceticism/` — no matches.

### magic/initiation.md#43

Guide: | **Asceticism** | Permanently give up **1 point of a Physical Attribute**'s unaugmented rating, and 1 point of its racial modified limit. Not an Attribute at 1. Taken again, it must be a different Attribute first. |

> "must permanently give up 1 point from a physical Attribute" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60
> "reduce a different physical Attribute before he can reduce a" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60

Searched: `/ordeal|asceticism/` — no matches.

### magic/initiation.md#44

Guide: | **Deed** | A task fitting the character's path, group, totem or code, agreed with the GM, or a run that fits. **You give up that run's Karma award.** It can be saved, but only for the next initiation. |

> "simply turns down the Karma award for the run and the ordeal is accomplished" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60
> "be used for the character's next initiation, however, and cannot be saved beyond that grade" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60

Searched: `/ordeal|asceticism/` — no matches.

### magic/initiation.md#45

Guide: | **Familiar** | Magicians who can summon allies only. Summon an **ally spirit** that costs at least the initiation's Karma (with the ordeal). It costs no Magic Point, but if it's ever banished, freed or destroyed you check for Magic loss. |

> "amount of Karma equal to the Karma cost of the initiation with an ordeal" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60
> "The ally conjured for this ordeal does not cost a Magic Point" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60

Searched: `/ordeal|asceticism/` — no matches.

### magic/initiation.md#46

Guide: | **Geas** | Take a geas on the new grade's Magic Point; an adept can put it on the new Power Point. It can never be removed. |

> "A geas taken as an ordeal cannot be removed." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60
> "Adepts may take this ordeal by applying a geas to the Power Point gained from the initiation" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.60

Searched: `/ordeal|asceticism/` — no matches.

### magic/initiation.md#47

Guide: | **Meditation** | Pass three tests: Charisma against your Strength, Intelligence against your Quickness, Willpower against your Body. Each takes grade × 4 days, divided by its successes. Fail one and the cycle starts again. +2 to all three on a Squatter or Street lifestyle, unless you're in the wilderness with Wilderness Survival 4+. |

> "A Charisma Test against a target number equal to Strength." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.61
> "Each test has a base time of (desired grade x 4) in days." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.61
> "meditative tests if the character's lifestyle is Squatter or Street" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.61
> "Wilderness Survival Skill of rating 4 or greater" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.61

Searched: `/ordeal|asceticism/` — no matches.

### magic/initiation.md#48

Guide: | **Oath** | Swear to obey a magical group's rules. For group members only, and only the first oath counts. |

> "a character swears several oaths in his career, only the first qualifies as an ordeal" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.61
> "available only to members of such groups" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.61

Searched: `/ordeal|asceticism/` — no matches.

### magic/initiation.md#49

Guide: | **Thesis** | Write or make a formula of all your magical knowledge, as a spell formula of rating 6, 30 days base time. Anyone with a copy has a material link to you, and if every copy is destroyed you lose a Magic Point. |

> "with a Rating of 6, using the character's" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.61
> "the author immediately loses a Magic Point" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.61

Searched: `/ordeal|asceticism/` — no matches.

### magic/initiation.md#51

Guide: ## Magical groups  *(MitS p.61–65)*

> "Magical groups form because even the Awakened are social animals" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.61

Searched: `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/` — no matches.

### magic/initiation.md#52

Guide: Orders, covens, lodges and circles. What makes one magical is a **magical

> "must have a magical link. This is a connection to the forces of magic, a connection to a spirit avatar" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.62

Searched: `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/` — no matches.

### magic/initiation.md#53

Guide: - **Kinds** *(MitS p.62)*: **initiatory** (magical study first),

> "An initiatory group pursues magical knowledge and the development of the individual members" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.62
> "A dedicated group has a specific religious or moral bias" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.62
> "A conspiratorial group is dedicated to a specific goal" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.62

Searched: `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/` — no matches.

### magic/initiation.md#54

Guide: - **Joining** costs **3 Karma and the first month's dues**, which other

> "joining a magical group costs 3 Karma and the first month's dues" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.65
> "Another member or members can put up the Karma or the money" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.65

Searched: `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/` — no matches.

### magic/initiation.md#55

Guide: - **Founding** one needs two or more Awakened, each paying the 3 Karma.

> "Founding a magical group requires two or more" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.65
> "The target number for the Magical Link Test is 12, with the following modifiers" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.65
> "additional dice for each test at a cost of 3 Karma per die" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.65

Searched: `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/` — no matches.

### magic/initiation.md#56

Guide: - **Leaving** a group you swore an oath to means a check for **Magic loss**

> "loses membership in any group to which he has sworn an oath, he must check for Magic loss" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.62

Searched: `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/` — no matches.

### magic/initiation.md#57

Guide: ### Strictures  *(MitS p.62–63)*

> "Groups have strictures, which are rules tied to the group's magic" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.62

Searched: `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/` — no matches.

### magic/initiation.md#58

Guide: A group's rules, tied to its magic. Most have three or four that bind each

> "Most groups have three or four such strictures." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.63

Searched: `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/` — no matches.

### magic/initiation.md#59

Guide: > Attendance · Belief · Deed · Exclusive Membership · Exclusive Ritual ·

> "Members of this group must take a geas if they lose a" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.63
> "reduce all Karma Awards to a member of this group by –1" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.63

Searched: `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/` — no matches.

### magic/initiation.md#60

Guide: **Group strictures**, such as **Limited Membership** or **Oath** (every

> "Only the group as a whole can break a group stricture" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.63
> "All members must, in their first initiation with the group, accept the oath ordeal" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.63

Searched: `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/` — no matches.

### magic/initiation.md#61

Guide: **Breaking a stricture** leaves marks in your aura that fellow members can

> "The target number is twice the initiate grade the character is trying to" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.62
> "If the character fails the test, the group must expel him or lose their magical link" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.62

Searched: `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/`, `/magical.?group|stricture|magicalLink|avatar/` — no matches.

### magic/initiation.md#63

Guide: ## Metamagic  *(MitS p.69–79)*

> "Metamagic controls how magic is used, Initiates can learn" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.69

Searched: `/learnTechnique|techniquesKnown|knownTechniques|system.metamagic/` — no matches.

### magic/initiation.md#65

Guide: | **Anchoring** | p.70 | Store a live spell in an anchoring focus, set off by a trigger. |

> "an anchoring focus and set certain conditions, called triggers, by which the spell may be set off" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.70

Searched: `/anchoringFocus|anchoring focus|anchor(ed)?Spell/` — no matches.

### magic/initiation.md#66

Guide: | **Centering** | p.72 | Use a creative skill to add successes, resist Drain, or cancel penalties. [Below](#centering). |

> "Centering can reduce Drain or reduce penalties affecting magical target numbers" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.72

Searched: `/centering.{0,20}(test|dice|success|drain)|creative.?skill/` — no matches.

Only the Centering skill itself exists (config.js:88); the technique is not implemented.

### magic/initiation.md#67

Guide: | **Cleansing** | p.74 | Clear temporary background count, once its cause is gone. |

> "Cleansing is used to clear away temporary background count" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.74

Searched: `/cleansing|backgroundCount/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

### magic/initiation.md#68

Guide: | **Divining** | p.74 | Read omens for insight into future events. |

> "Divining allows an initiate to gain insight into future events concerning a specific subject" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.74

Searched: `/divination (test|table)|divining (test|dice)|predictionSkill/` — no matches.

Only the Divining skill name exists (config.js:90).

### magic/initiation.md#69

Guide: | **Invoking** | p.75 | Summon great form spirits. |

> "Invoking allows initiates to summon particularly power-" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.75

Searched: `/great.?form|invoking/`, `/great.?form|invoking/`, `/great.?form|invoking/` — no matches.

### magic/initiation.md#70

Guide: | **Masking** | p.76 | Disguise your aura, and see through others' disguises. |

> "Masking hides the true nature of an initiate's aura, pre- senting a less powerful astral presence" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.76

Searched: `/maskedAura|auraMask|maskingTest|maskingDice/` — no matches.

No aura masking. The only Masking use is the ward 'Fool This Ward' test (SR3EWard.js:291-310), which is a different mechanic.

### magic/initiation.md#71

Guide: | **Possessing** | p.76 | Your astral form enters and controls a living being. |

> "This technique allows an astrally projecting initiate to take control of another being's body for a period of time" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.76

Searched: `/possessing|astralPossession|possess(ion)?(Test|Host)/` — no matches.

### magic/initiation.md#72

Guide: | **Quickening** | p.77 | Make a sustained spell permanent without a sustaining focus. |

> "can make any sustained spell permanent with- out need for a sustaining focus" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.77

Searched: `/quickenedSpell|quickeningTime|quickening (test|time)|isQuickened/` — no matches.

### magic/initiation.md#73

Guide: | **Reflecting** | p.78 | Spell defense that can turn a spell back on its caster. |

> "Reflecting allows an initiate to reflect a spell back at the caster." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.78

Searched: `/reflecting|reflectDice|spellReflect|reflectedSpell/` — no matches.

### magic/initiation.md#74

Guide: | **Shielding** | p.79 | A stronger form of spell defense. |

> "Shielding is an initiated version of spell defense" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.79

Searched: `/shielding|shieldDice|spellShield/`, `/shielding|shieldDice|spellShield/`, `/shielding|shieldDice|spellShield/` — no matches.

### magic/initiation.md#75

Guide: ### Learning a technique  *(MitS p.69–70)*

> "a character can attempt: to learn one metamagical technique, provided he meets the requirements to use it" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.69

Searched: `/learnTechnique|techniquesKnown|knownTechniques|system.metamagic/` — no matches.

### magic/initiation.md#76

Guide: One technique per grade, and only one you can use: conjurers and adepts

> "A conjurer or an adept cannot, for example, learn" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.69
> "Adepts can only learn the techniques of Centering, Divining and Masking." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.69

Searched: `/learnTechnique|techniquesKnown|knownTechniques|system.metamagic/` — no matches.

### magic/initiation.md#78

Guide: | **Another initiate** of equal or higher grade who knows it | Magic, TN **8 − the teacher's grade** | 14 days ÷ successes. Free within a group; otherwise usually **grade × 1,000¥ a day**. |

> "ceed in a Magic Test with a Target Number of 8 minus the teacher's grade" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.70
> "Divide the base time of 14 days by the num- ber of successes to determine how long it takes" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.70
> "Magical groups generally teach metamagic to their mem- bers free of charge" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.70
> "per day to teach a technique" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.70

Searched: `/learnTechnique|techniquesKnown|knownTechniques|system.metamagic/` — no matches.

### magic/initiation.md#79

Guide: | **An astral quest** | The quest, rated by the number of techniques you already know (TN at least 2) | Days equal to the quest rating. |

> "The Quest Rating is equal to the number of metamagical techniques the character knows" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.70
> "The quest takes a number of days equal to the Quest Rating to complete" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.70

Searched: `/learnTechnique|techniquesKnown|knownTechniques|system.metamagic/` — no matches.

### magic/initiation.md#80

Guide: | **A free spirit** | As from an initiate, with Spirit Energy for grade | Karma, at least its Spirit Energy. Invoking costs double. |

> "may teach them as metamagical techniques in the same manner as an initiate, using Spirit Energy in place of grade" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.70
> "Any free spirit can teach Invoking, but they usually charge extra" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.70
> "with a minimum Karma cost equal to their Spirit Energy" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.70

Searched: `/learnTechnique|techniquesKnown|knownTechniques|system.metamagic/` — no matches.

### magic/initiation.md#81

Guide: Fail the test and you can try that technique again only at your next grade,

> "If the character fails the test, they cannot learn that technique without first" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.69
> "if they fail on the third try, they may not try again" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.69
> "If the result of any of these tests is all Is, the character may not ever learn that technique" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.69

Searched: `/learnTechnique|techniquesKnown|knownTechniques|system.metamagic/` — no matches.

### magic/initiation.md#82

Guide: ### Centering  *(MitS p.72–74)*

> "Centering Skill is an Active Magical Skill (p. 85, SR3) that is linked to Willpower" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.72

Searched: `/centering.{0,20}(test|dice|success|drain)|creative.?skill/` — no matches.

The Centering skill exists (config.js:88, Willpower) but nothing uses it.

### magic/initiation.md#83

Guide: Centering uses two skills: **Centering**, an Active Magical Skill linked to

> "Centering Skill is an Active Magical Skill (p. 85, SR3) that is linked to Willpower" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.72
> "can never be raised higher than the rating of the creative skill" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.72
> "A creative skill can never be chip-based." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.73
> "only one of the benefits of centering (increased success, resist Drain, or reduce penalties) during any phase" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.73

Searched: `/centering.{0,20}(test|dice|success|drain)|creative.?skill/` — no matches.

The skill is on the skill list (scripts/config.js:88, linked to Willpower, as the book says); no part of the technique is coded.

### magic/initiation.md#84

Guide: - **For success**: same TN as the magical test. Every 2 successes add a

> "cesses generated on the Centering Test count as an additional success on the Magical" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.73
> "the initiate must use astral perception" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.73

Searched: `/centering.{0,20}(test|dice|success|drain)|creative.?skill/` — no matches.

### magic/initiation.md#85

Guide: - **Against Drain**: TN = the Drain Power. Every 2 successes count as one

> "intended. Every 2 successes from this test count as 1 success in the Drain Resistance Test" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.73

Searched: `/centering.{0,20}(test|dice|success|drain)|creative.?skill/` — no matches.

### magic/initiation.md#86

Guide: - **Against penalties**: TN = the magical test's full TN **minus your

> "adding all applicable modifiers and subtracting the initiate's" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.73
> "Every 2 successes cancel out 1 point of modifiers to the Magical Skill Test target number; centering cannot reduce the base target number" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.73

Searched: `/centering.{0,20}(test|dice|success|drain)|creative.?skill/` — no matches.

### magic/initiation.md#87

Guide: **Adept centering** *(MitS p.73–74)*. An adept who learns Centering applies

> "An adept who learns centering begins with the ability to apply it to Athletics and Stealth." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.74
> "Adepts can center against any Drain caused by any use of" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.74
> "adepts do not require astral perception to use centering for success" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.74

Searched: `/centering.{0,20}(test|dice|success|drain)|creative.?skill/` — no matches.

### magic/initiation.md#88

Guide: > **The book's example** *(MitS p.73)*: Beaumains, a Grade 4 initiate,

> "Beaumains, a Grade 4 initiate, is tossing a Powerbolt" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.73
> "(the actual target number of 9, minus his grade), he scores 2 successes" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.73
> "Sorcery Test against a Target Number of 8 (9 - 1)" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.73

Searched: `/centering.{0,20}(test|dice|success|drain)|creative.?skill/` — no matches.

The guide's example matches the book (TN 9, centering TN 9 - 4 = 5, 2 successes cancel 1 point, cast at TN 8).

### magic/initiation.md#90

Guide: ## Geasa  *(MitS p.30–33)*

> "The game rules define a geas as a restriction a magician accepts as a way of holding on to a Magic Point" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.31

Searched: `/\bgeas/` — no matches.

### magic/initiation.md#91

Guide: When a character **loses a point of Magic**, they can take a **geas**, a

> "he now has a rating of 5; taking a geas allows the character to continue casting spells and so on as if he still had a Magic Rating of 6" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.31

Searched: `/\bgeas/` — no matches.

### magic/initiation.md#92

Guide: - Decide **when the point is lost**. Turn the geas down then and you can't

> "When a character loses a Magic Point, they must choose whether to accept a geas." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.32
> "they may not offset that specific Magic loss with a geas at a later time" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.32

Searched: `/\bgeas/` — no matches.

### magic/initiation.md#93

Guide: - At most **unaugmented Willpower** geasa. At Magic 0 nothing helps: the

> "The maximum number of geasa a character can take is equal to his unaugmented Willpower Attribute" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.33
> "they immediately become a mundane—no geasa can offset that." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.33

Searched: `/\bgeas/` — no matches.

### magic/initiation.md#94

Guide: - A geas only offsets lost points; it never adds Magic.

> "Geasa can only be taken to offset lost Magic Points; they may not be taken to gain more Magic." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.31

Searched: `/\bgeas/` — no matches.

### magic/initiation.md#95

Guide: - **Break any one** and you lose **all** the points your geasa cover, and

> "temporarily must function without any of the Magic Points off- set by geasa" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.33
> "target numbers of all Magical Skill Tests for each geas he possesses" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.33
> "Tests for astral combat, assensing and similar actions are not subject to geasa." — Shadowrun 3e - Magic in the Shadows.pdf, printed p.33

Searched: `/\bgeas/` — no matches.

### magic/initiation.md#96

Guide: - Initiation can shed one geas per grade, instead of gaining Magic.

> "a character can shed only one geas per grade" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.58
> "options for initiating is to drop a geas, replacing the lost Magic" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.33

Searched: `/\bgeas/` — no matches.

### magic/initiation.md#97

Guide: **Standard geasa** *(MitS p.32)*: Condition (unwounded, astrally

> "You must specify a personal condition to" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.32
> "You specify a domain in which your magic works" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.32
> "Fasting Geas: if the character eats or drinks or accepts any nourishment other than water" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.32
> "geas restricts shamans to performing only that magic that provides a Totem Advantage" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.32
> "Talisman Geas: The character must use a specific item," — Shadowrun 3e - Magic in the Shadows.pdf, printed p.32

Searched: `/\bgeas/` — no matches.

### magic/initiation.md#98

Guide: > **The book's example** *(MitS p.33)*: Rikki Ratboy, Magic 6, loses a

> "Rikki Ratboy (Magic 6) gets shot up bad on a run and" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.33
> "by 2, down to 4, and he suffers a +2 modifier to all magical tests" — Shadowrun 3e - Magic in the Shadows.pdf, printed p.33

Searched: `/\bgeas/` — no matches.

The guide's example matches the book (gesture, then domain; both broken: Magic 6 to 4 and +2 to all magical tests).

### magic/physical-adepts.md#6

Guide: Adepts follow **the somatic way**. They don't cast spells or conjure

> "cannot astrally project, and cannot use astral perception unless it is" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.168
> "they can use Sorcery in astral combat; see p. 174" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.168

Searched: `/hasAstralPerception|canPerceiveAstrally|adeptAstral/`, `/magicType.{0,25}Adept.{0,60}(cast|conjur|project)/` — no matches.

The Adept magic type exists, but nothing in the code stops an adept casting, conjuring or perceiving astrally, nor treats Astral Perception as the only way in (the system warns, it does not refuse).

### magic/physical-adepts.md#7

Guide: - **At character creation** an adept takes **Magic at Priority B**, the

> "Adept/Aspected Magician 27 40 400,000" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.54
> "Full Magician 30 50 1,000,000" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.54

Searched: `/spellPoints|magicPriority/` — no matches.

The Master Character Creation Table row for Priority B is Adept/Aspected Magician (full magician is A). Character creation by Priority is not part of the system; magic type is picked on the Magic tab.

### magic/physical-adepts.md#8

Guide: - Adepts get **no Spell Points**. They can buy weapon foci with nuyen, but

> "Adepts can purchase weapon foci, but cannot bond them until they have enough Karma" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.55
> "Because adepts do not use spells, they get no Spell Points" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.55

Searched: `/spellPoints/` — no matches.

Spell Points do not exist in the system; foci are bonded with Karma (GK.bondingCost) on the Spend Karma calculator.

### magic/physical-adepts.md#11

Guide: - Each power costs Power Points. **Once spent they're gone, and the choice

> "Power Points, once spent, are gone. The adept's choice of powers is permanent." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.168

Searched: `/permanentPowers|lockPowers|powersLocked/` — no matches.

Powers can be added and removed freely on the sheet; permanence is left to the table. The Power Points used/total count is shown (SR3EActorSheet.js:2970).

### magic/physical-adepts.md#16

Guide: **An adept who loses a point of Magic loses a point's worth of powers.**

> "so an adept who loses a Magic point" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.168
> "If a character's Magic Attribute ever drops to 0, he "burns" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.160

Searched: `/burn(s|ed)?.?out|burnout/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

No powers are removed on Magic loss (the sheet only warns when the Power Point total exceeds Magic) and nothing marks a burnout at Magic 0.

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

### magic/spellcasting.md#11

Guide: | **GM** | Rolls the Sorcery Test **secretly** for detection spells | | Step 3 |

> "the gamemaster, not the player, rolls the dice. The gamemaster rolls secretly" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.182

Searched: `/rolls? secretly|secret roll|gmRoll|gm rolls the dice/` — no matches.

### magic/spellcasting.md#28

Guide: - **How many Sorcery dice** go into this spell, and how many **Spell Pool**

> "No more Spell Pool dice can be used than the number of Sorcery dice allocated to the test" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180

Searched: `/magicDice\s*=\s*Math\.min\([^\n]*sorcery|min\([^\n]*sorceryDice[^\n]*availMagic/` — no matches.

### magic/spellcasting.md#29

Guide: - **More than one spell?** You can split Sorcery and Spell Pool dice to cast

> "The caster receives a +2 target number modifier for each extra spell to the Drain Resistance Test for all of the spells" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.181

Searched: `/extra spell|extraSpells|splitSorcery|multiple spells|several spells/` — no matches.

The system casts one spell per Complex Action. Splitting Sorcery and Spell Pool dice across several spells, the Sorcery-rating limit on how many, and the +2 Drain TN per extra spell do not exist.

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

Searched: `/cast across|across its boundar|barrierForce|wardTN|ward.{0,20}spell TN/` — no matches.

An astral barrier's Force is added only for the Detection spells (a checkbox on the cast dialog, SpellTarget.detectionTN). The general rule - a ward, hermetic circle or lodge adds its Force to the TN of any spell cast across it - is not coded. Since 0.9.0 a scene wall can carry a ward Force (token-senses.mjs wardForce) for astral sight and drawing; it is not added to a spell's TN.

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

### magic/spellcasting.md#108

Guide: | Each extra spell cast in the same action | +2 *(p.181)* |

> "The caster receives a +2 target number modifier for each extra spell to the Drain Resistance Test for all of the spells" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.181

Searched: `/extra spell|extraSpells|splitSorcery|multiple spells|several spells/` — no matches.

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

Searched: `/only physical spells|mana spells? (can|cannot|only)|physical spells? (can|cannot|only)|spellType[^\n]{0,40}(isAstral|astralMode)/` — no matches.

The Type is recorded on every spell, but the cast flow never tests it against the target: nothing stops a Mana spell reaching a non-living target or a Physical spell reaching an astral form. (Since 0.7.0 a spell aimed at a vehicle uses the Object Resistance Table, but the Type is still not checked.)

### magic/spells.md#12

Guide: **Range.** Most spells are **line of sight**: if the caster can see the

> "One net success is sufficient for the caster to touch the target" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178
> "Area spells affect all valid targets within the radius of effect, friend and foe alike (including th" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.181

Searched: `/touch[^\n]*unarmed|unarmed[^\n]*touch|touch attack/` — no matches.

Line of sight, area radius = Magic (spellAreaRadius, SR3EItem.js:4993) and the caster being hit are coded. The touch rule - an Unarmed Combat attack at -1 TN, one net success - is not: touch spells are only exempted from the cover/visibility window.

### magic/spells.md#15

Guide: ### Permanent spells  *(SR3 p.178)*

> "Permanent spells must be maintained for a specified period" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178

Searched: `/permanentBase|Permanent Spell Base Time|divide the base time/` — no matches.

The base-time table exists only inside the guided healing flow (SR3EHealing.js:74); a permanent spell cast through the Sorcery flow gets no base time and its successes cannot be allocated to divide it.

### magic/spells.md#16

Guide: A permanent spell must be sustained for a base time, set by its Drain

> "The caster of a permanent spell has the option of allocating" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178
> "Divide the base time by the number of successes allocated" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178

Searched: `/permanentBase|Permanent Spell Base Time|divide the base time/` — no matches.

The base-time table exists only inside the guided healing flow (SR3EHealing.js:74); a permanent spell cast through the Sorcery flow gets no base time and its successes cannot be allocated to divide it.

### magic/spells.md#18

Guide: | Light | 5 Turns |

> "5 Turns modifier, since the caster only needs to touch 10 Turns the target. One net success is sufficient 15 Turns for the caster to touch the target. 20 Turns" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178

Searched: `/permanentBase|Permanent Spell Base Time|divide the base time/` — no matches.

The base-time table exists only inside the guided healing flow (SR3EHealing.js:74); a permanent spell cast through the Sorcery flow gets no base time and its successes cannot be allocated to divide it. Row values (Light 5, Moderate 10, Serious 15, Deadly 20 Combat Turns) match the book table (read by order; the OCR splits the level names from the times) and the constant.

### magic/spells.md#19

Guide: | Moderate | 10 Turns |

> "5 Turns modifier, since the caster only needs to touch 10 Turns the target. One net success is sufficient 15 Turns for the caster to touch the target. 20 Turns" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178

Searched: `/permanentBase|Permanent Spell Base Time|divide the base time/` — no matches.

The base-time table exists only inside the guided healing flow (SR3EHealing.js:74); a permanent spell cast through the Sorcery flow gets no base time and its successes cannot be allocated to divide it. Row values (Light 5, Moderate 10, Serious 15, Deadly 20 Combat Turns) match the book table (read by order; the OCR splits the level names from the times) and the constant.

### magic/spells.md#20

Guide: | Serious | 15 Turns |

> "5 Turns modifier, since the caster only needs to touch 10 Turns the target. One net success is sufficient 15 Turns for the caster to touch the target. 20 Turns" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178

Searched: `/permanentBase|Permanent Spell Base Time|divide the base time/` — no matches.

The base-time table exists only inside the guided healing flow (SR3EHealing.js:74); a permanent spell cast through the Sorcery flow gets no base time and its successes cannot be allocated to divide it. Row values (Light 5, Moderate 10, Serious 15, Deadly 20 Combat Turns) match the book table (read by order; the OCR splits the level names from the times) and the constant.

### magic/spells.md#21

Guide: | Deadly | 20 Turns |

> "5 Turns modifier, since the caster only needs to touch 10 Turns the target. One net success is sufficient 15 Turns for the caster to touch the target. 20 Turns" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.178

Searched: `/permanentBase|Permanent Spell Base Time|divide the base time/` — no matches.

The base-time table exists only inside the guided healing flow (SR3EHealing.js:74); a permanent spell cast through the Sorcery flow gets no base time and its successes cannot be allocated to divide it. Row values (Light 5, Moderate 10, Serious 15, Deadly 20 Combat Turns) match the book table (read by order; the OCR splits the level names from the times) and the constant.

### magic/spells.md#23

Guide: ## Starting spells: Spell Points  *(SR3 p.55, p.60)*

> "As starting characters, full magicians receive 25 Spell Points." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.54

Searched: `/spellPoints/` — no matches.

Spell Points and character creation are not modelled.

### magic/spells.md#24

Guide: - A starting **full magician** gets **25 Spell Points**; an **aspected

> "As starting characters, full magicians receive 25 Spell Points." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.54
> "All aspected magicians start off with 35 Spell Points." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.55
> "Because adepts do not use spells, they get no Spell Points." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.55

Searched: `/spellPoints/` — no matches.

### magic/spells.md#25

Guide: - A spell costs **1 Spell Point per point of Force**.

> "Spell Points are used to purchase spells, at a rate of 1 Spell Point" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.54

Searched: `/spellPoints/` — no matches.

### magic/spells.md#26

Guide: - Spell Points can also bond foci, at 1 Spell Point per point of Karma, and

> "Players can also spend Spell Points to begin the game with" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.55
> "(again, at a rate of 1 Spell Point per point of Karma)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.55

Searched: `/spellPoints/` — no matches.

### magic/spells.md#27

Guide: - More Spell Points cost **25,000¥ each**, up to **50** in all, and only at

> "per point, up to a maximum of 50 Spell Points" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.55
> "Spell Points cannot be sold back for the nuyen." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.55

Searched: `/spellPoints/` — no matches.

### magic/spells.md#28

Guide: - No starting spell, focus or spirit can be above **Force 6**.

> "Starting full magicians may not have any spells, foci or spirits higher than Force 6." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.55

Searched: `/spellPoints/` — no matches.

### magic/spells.md#31

Guide: You learn from a **teacher** or a **spell formula**, of your own tradition.

> "You can only learn a spell from a teacher or formula of the same tradition you follow." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180

Searched: `/sameTradition|tradition.{0,30}teacher/` — no matches.

### magic/spells.md#32

Guide: | **Where you study** | A shaman needs a **lodge**, a mage a **Sorcery library**, rated at least the desired Force. |

> "must study in a shamanic lodge with a rating at least equal to the desired Force of the spell" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180
> "The mage needs a Sorcery library with a rating at least equal to the desired Force of the spell." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180

Searched: `/sorcery library|shamanic lodge/`, `/sorcery library|shamanic lodge/`, `/sorcery library|shamanic lodge/` — no matches.

### magic/spells.md#33

Guide: | **A teacher** | Typically **1,000¥ × the Force**, plus living expenses. They can teach up to the Force they know. With the Instruction skill, every 2 successes on an Instruction (4) Test add a die to your test. |

> "a typical price is 1,000 nuyen times the spell's desired Force, plus living expenses" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180
> "Each 2 successes from this test add an additional die to the student's Sorcery Test to learn the spell." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180

Searched: `/learnSpell|spellTeacher|teacherFeePerForce/` — no matches.

The TODO 309 training roll is for skills; learning a spell is not modelled.

### magic/spells.md#34

Guide: | **A formula** | Bought from a talismonger. For a spell with variable Drain, price it at its highest Drain. |

> "A formula is the published version of a spell, available for" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180
> "use the highest applicable Drain to determine the cost of the spell's formula" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180

Searched: `/spell.?formula/` — no matches.

### magic/spells.md#35

Guide: | **The test** | **Sorcery**, with Magic Background as a Complementary Skill, against **twice the desired Force**. Shamans get totem modifiers; injury and sustaining modifiers apply. |

> "requires a Sorcery Test; the Magic Background Skill can be used as a Complementary Skill for this test. The target number is twice the desired Force of the spell." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180

Searched: `/learnSpell|spellLearningTest|twiceTheForce/` — no matches.

The guide (units 172-173) says the test is the GM's to run; the code has no learning roll.

### magic/spells.md#36

Guide: | **The time** | **Days equal to the Force, divided by the successes**; at least one day. |

> "Learning a spell requires a number of days equal to the desired Force. Divide this time by the number of successes. The minimum time is one day." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180

Searched: `/learnSpell|spellLearningDays/` — no matches.

### magic/spells.md#38

Guide: | **Failure** | No successes wastes days equal to the Force. Failed study costs no Karma, but the teacher still expects to be paid. |

> "A failed attempt wastes a number of days equal to the desired Force. Failed study does not cost Karma, but teachers still expect to be paid." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180

Searched: `/learnSpell|spellLearningDays/` — no matches.

### magic/spells.md#40

Guide: ### Spell formula prices  *(SR3 p.305)*

> "Force/24 hrs Force x 50� 2 Force/48 hrs Force/72 hrs Force x 100� 2 Force/7 days Force x 500� 2 Force x 1,000� 2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.305

Searched: `/spell.?formula/` — no matches.

Spell formula prices are not modelled (spells are items; no formula purchase).

### magic/spells.md#42

Guide: | L | Force / 24 hrs | Force × 50¥ | 2 |

> "Force/24 hrs Force x 50� 2 Force/48 hrs Force/72 hrs Force x 100� 2 Force/7 days Force x 500� 2 Force x 1,000� 2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.305

Searched: `/spell.?formula/` — no matches.

Spell Formulas table: L Force/24 hrs Force x 50, M Force/48 hrs Force x 100, S Force/72 hrs Force x 500, D Force/7 days Force x 1,000, street index 2 (rows paired with the Drain levels by order; the OCR splits them). The guide matches. No formula price anywhere in the code.

### magic/spells.md#43

Guide: | M | Force / 48 hrs | Force × 100¥ | 2 |

> "Force/24 hrs Force x 50� 2 Force/48 hrs Force/72 hrs Force x 100� 2 Force/7 days Force x 500� 2 Force x 1,000� 2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.305

Searched: `/spell.?formula/` — no matches.

Spell Formulas table: L Force/24 hrs Force x 50, M Force/48 hrs Force x 100, S Force/72 hrs Force x 500, D Force/7 days Force x 1,000, street index 2 (rows paired with the Drain levels by order; the OCR splits them). The guide matches. No formula price anywhere in the code.

### magic/spells.md#44

Guide: | S | Force / 72 hrs | Force × 500¥ | 2 |

> "Force/24 hrs Force x 50� 2 Force/48 hrs Force/72 hrs Force x 100� 2 Force/7 days Force x 500� 2 Force x 1,000� 2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.305

Searched: `/spell.?formula/` — no matches.

Spell Formulas table: L Force/24 hrs Force x 50, M Force/48 hrs Force x 100, S Force/72 hrs Force x 500, D Force/7 days Force x 1,000, street index 2 (rows paired with the Drain levels by order; the OCR splits them). The guide matches. No formula price anywhere in the code.

### magic/spells.md#45

Guide: | D | Force / 7 days | Force × 1,000¥ | 2 |

> "Force/24 hrs Force x 50� 2 Force/48 hrs Force/72 hrs Force x 100� 2 Force/7 days Force x 500� 2 Force x 1,000� 2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.305

Searched: `/spell.?formula/` — no matches.

Spell Formulas table: L Force/24 hrs Force x 50, M Force/48 hrs Force x 100, S Force/72 hrs Force x 500, D Force/7 days Force x 1,000, street index 2 (rows paired with the Drain levels by order; the OCR splits them). The guide matches. No formula price anywhere in the code.

### magic/spells.md#46

Guide: **Worked example.** A mage learns **Manabolt at Force 5** from a formula.

> "Force/24 hrs Force x 50� 2 Force/48 hrs Force/72 hrs Force x 100� 2 Force/7 days Force x 500� 2 Force x 1,000� 2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.305
> "The target number is twice the desired Force of the spell." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.180

Searched: `/spell.?formula/` — no matches.

Example re-computed: Manabolt priced at D = 5 x 1,000 = 5,000 Y, availability 5 / 7 days, library 5, TN 5 x 2 = 10, 5 / 1 = 5 days, 5 Karma - all consistent with the book. Only the Karma (5) is coded.

### magic/spells.md#68

Guide: The sense reaches **Force × the caster's Magic** in meters. The caster must

> "multiply the spell's Force by the caster's Magic Attribute for the distance in meters" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.192
> "The subject must be touched by the caster to receive the spell." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.192

Searched: `/detectionRange|senseRange/` — no matches.

The range of the new sense is not computed; the cast flow has no detection-specific handling.

### magic/spells.md#88

Guide: | Successes | Detection Spell Results *(SR3 p.192)* |

> "DETECTION SPELL RESULTS Successes Results" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.192

Searched: `/detectionResults|Only general knowledge|minor parts are (inaccurate|obscure)/` — no matches.

The Detection Spell Results table (successes -> information given) is not coded; only the Detection Target Number table is (0.7.0, 742bb050).

### magic/spells.md#89

Guide: | 1 | Only general knowledge, no details. |

> "1 Only general knowledge, no details." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.192

Searched: `/detectionResults|Only general knowledge|minor parts are (inaccurate|obscure)/` — no matches.

The Detection Spell Results table (successes -> information given) is not coded; only the Detection Target Number table is (0.7.0, 742bb050).

### magic/spells.md#90

Guide: | 2 | Detailed information, but some minor parts are inaccurate. |

> "2 Detailed information, but some minor parts are inaccurate." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.192

Searched: `/detectionResults|Only general knowledge|minor parts are (inaccurate|obscure)/` — no matches.

The Detection Spell Results table (successes -> information given) is not coded; only the Detection Target Number table is (0.7.0, 742bb050).

### magic/spells.md#91

Guide: | 3 | All details are accurate, but minor parts are obscure or missing. |

> "3 All details are accurate, but minor parts are obscure or missing." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.192

Searched: `/detectionResults|Only general knowledge|minor parts are (inaccurate|obscure)/` — no matches.

The Detection Spell Results table (successes -> information given) is not coded; only the Detection Target Number table is (0.7.0, 742bb050).

### magic/spells.md#92

Guide: | 4 | Accurate and detailed information. |

> "4 Accurate and detailed information." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.192

Searched: `/detectionResults|Only general knowledge|minor parts are (inaccurate|obscure)/` — no matches.

The Detection Spell Results table (successes -> information given) is not coded; only the Detection Target Number table is (0.7.0, 742bb050).

### magic/spells.md#117

Guide: Illusions can't do lasting harm. **Mana** illusions fool minds, not

> "If the observer generates equal or more successes in a Resistance Test, then the observer determines" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.195
> "Mana illusions are resisted by Willpower, while physical illusions are resisted by Intelligence." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.195
> "All indirect illusions are resisted by Intelligence." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.195

Searched: `/seeThrough|illusionResist|illusion(Test|Success)/` — no matches.

The pack carries W or I as each illusion's target so the resisting attribute follows from the spell record, but the rule that equal or more successes sees through the illusion has no code: an illusion is cast and resisted like any other spell and nothing marks it penetrated.

### magic/spells.md#134

Guide: Many have a **Threshold**: after the Resistance Test, the caster needs at

> "Many manipulation spells have a Threshold; this is" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.196
> "a number of successes required for the spell to function." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.196

Searched: `/spellThreshold|manipulationThreshold/` — no matches.

Thresholds are not coded.

### magic/spells.md#135

Guide: **Control manipulations** are resisted by Willpower, with a Threshold of

> "Control manipulations affect the actions and the thoughts" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.196
> "and have a Threshold equal to half the target's Willpower (round down)." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.196

Searched: `/spellThreshold|manipulationThreshold/` — no matches.

Thresholds are not coded.

### rules/combat.md#19

Guide: | **Change Position** | Stand up or lie down. Wounded characters make a Willpower (2) Test to stand. *(p.106)* |

> "he must make a Willpower (2) Test to stand up" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.106

Searched: `/stand up|standUp|changePosition|Change Position/` — no matches.

### rules/combat.md#26

Guide: | **Shift Perception** | Switch to or from astral perception. *(p.107)* |

> "A Simple Action allows a magician to shift perception" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.107

Searched: `/shiftPerception|Shift Perception/` — no matches.

### rules/combat.md#36

Guide: | **Astral Projection** | Leaving or returning to your body. *(p.107)* |

> "Returning to his physical body also takes a Complex Action" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.107

Searched: `/astralProjection|Astral Projection.*Complex|project.*complex/` — no matches.

### rules/combat.md#40

Guide: **Movement doesn't use an action.** Walking rate is Quickness in meters

> "maximumRunning rate is equal to Quickness times his running modifier" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.108

Searched: `/walkingRate|runningRate|Walking Rate|Running Rate|runMult|movementRate/` — no matches.

Movement rates (walking = Quickness, running = Quickness × 3, dwarf × 2) are not computed anywhere; only the resulting TN modifiers exist as GM-ticked rows in the attack window.

### rules/combat.md#86

Guide: | Laser sight (to 50 m; defeated by mist, smoke, fog or rain) | −1 |

> "Laser sights are only effective out to 50 meters from the weapon; mist, light or heavy smoke, fog or rain all counteract them" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.112

Searched: `/laser[^\n]*(50\s*m|mist|fog|smoke)/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The -1 exists as a laser-sight row, but the two qualifiers in this row are not modelled: the 50 m limit and the mist / smoke / fog / rain cancellation. The row is a checkbox pre-ticked from the weapon's laserSight flag.

### rules/combat.md#130

Guide: 2. **Sorcery Test**: Sorcery dice plus up to an equal number of **Spell

> "No more Spell Pool dice can be added to the test than the Sorcery dice allocated" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.182
> "Consult the Object Resistance Table for examples of objects and materials" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.182

Searched: `/magicDice\s*=\s*Math\.min\([^\n]*sorcery|min\([^\n]*sorceryDice[^\n]*availMagic/` — no matches.

Implemented from this unit: the Sorcery Test against the target's Willpower (mana) or Body (physical), the Object Resistance Table for a vehicle or Analyze Device target (0.7.0, 742bb050), and the all-ones glitch adding +2 to the Drain TN. Not implemented: the cap "no more Spell Pool dice than Sorcery dice allocated" - the prompt offers everything available (SR3EItem.js _promptMagicPool). Loose objects cannot be targeted.

### rules/combat.md#139

Guide: - **Hacking Pool** = (Intelligence + MPCP) ÷ 3, rounded down. You can add at

> "Hacking Pool dice cannot be used in Body or Willpower Tests to resist the effects of gray or black ice" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.44
> "Hacking Pool also may not be used with Etiquette (Matrix) Tests" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.44
> "The maximum number of Hacking Pool dice that can be added to any test is equal to the base number of skill dice in use" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.44

Searched: `/lethal black|lethalBlack|blackIC|hackingPool.{0,80}(Etiquette|gray|black)|(gray|black).{0,80}hackingPool/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

The formula is implemented (SR3EActor.js:2304, and the Orthodox equivalent). Not implemented: (1) the cap 'the maximum number of Hacking Pool dice that can be added to any test is equal to the base number of skill dice' — the pool prompts offer everything available (only defaulting caps it); (2) the prohibition on Hacking Pool for Body / Willpower resistance against gray or black IC (no IC damage resistance flow exists for the Orthodox ruleset); (3) the prohibition on Etiquette (Matrix) tests.

### rules/combat.md#146

Guide:   - **Gray** attacks your deck and utilities: blaster, ripper, sparky, tar

> "Gray IC programs attack a decker's cyberdeck and utilities" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.228
> "The reactive IC known as tar pit IC operates and attacks in" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.229

Searched: `/'Tar Pit'|"Tar Pit"|tarPit/` — no matches.

Tar pit is a gray IC in the book (printed p.229) but the Orthodox IC sheet's type list has no 'Tar Pit' (Probe, Trace, Blaster, Crippler, Tar Baby, Scramble, Killer, Ripper, Marker, Sparky). Blaster, ripper and sparky are present.

### rules/combat.md#147

Guide:   - **Black** attacks **you**. Against lethal black IC you resist with

> "the decker must spend a Complex Action and make a successful Willpower (Black IC Rating) Test to jack out" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.230
> "Hardening reduces the Power of the damage for these Resistance Tests" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.230
> "The Hacking Pool may not be used for this test, though Karma Pool dice may be" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.230

Searched: `/orthodoxDeck\??\.hardening|lethal black|non-lethal black|Black IC Rating/` — no matches.

No black-IC handling exists in the Orthodox flow: no lethal/non-lethal distinction, no Body resistance reduced by Hardening (the Hardening field is on the sheet but read by no roll), no Hacking Pool prohibition, and no jack-out Complex Action with a Willpower (IC Rating) Test after a black-IC hit.

### rules/combat.md#148

Guide: - **Tortoises** (cyberterminals) can't be hurt by black IC or dump shock.

> "tortoise users cannot be hurt by black IC or dump shock" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.208

Searched: `/tortoise[^\n]*(immune|cannot be hurt)|immune[^\n]*(dump|tortoise)/` — no matches.

Tortoise (TRM) is a Matrix mode that affects initiative and TN in the Defragged ruleset, but no code makes a tortoise immune to black IC or dumpshock.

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

### rules/decking.md#8

Guide: Most ordinary Matrix users aren't running a full cyberdeck at all — they're on a **cyberterminal**

> "positive side, tortoise users cannot be hurt by black IC or dump" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.208

Searched: `/orthodox.{0,40}(tortoise|cyberterminal)|cyberterminal.{0,40}dump ?shock/` — no matches.

The Orthodox ruleset has no cyberterminal mode; the dump shock and IC cards do not exempt a tortoise user.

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

### rules/decking.md#68

Guide: - **Simsense overload**: getting hit by white or gray IC can bleed a little Stun damage into the

> "gray IC, the decker's physical" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.226
> "If the Willpower Test fails, the decker" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.227

Searched: `/simsenseOverload|overloadTN|Simsense Overload/` — no matches.

No simsense overload test is offered after white or gray IC damage.

### rules/decking.md#76

Guide: | **Black** | The decker's real body, directly and legally | Lethal and non-lethal black IC |

> "Non-lethal black IC functions in the same manner as lethal" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.230

Searched: `/lethal black|lethalBlack|blackIC|nonLethalBlack|jack.?out.{0,40}Willpower/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

Guide corrected in 0.6.3 (e06c95f7); it was guide-differs in this check. Black IC is not modelled (TODO 176).

### rules/decking.md#84

Guide: Facing lethal black IC means resisting with **Body** (Hardening helps; Hacking Pool doesn't —

> "Hacking Pool dice cannot be used in Body or Willpower" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.207

Searched: `/lethal black|lethalBlack|blackIC|nonLethalBlack|jack.?out.{0,40}Willpower/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

Black IC — the Body resistance, Hardening, and the Willpower jack-out test — is not modelled in the rules code (TODO 176); only a skill name and a Hardening tooltip mention it.

### rules/decking.md#92

Guide: Tortoise (cyberterminal) users are entirely immune to black IC and Dumpshock, which is part of why

> "positive side, tortoise users cannot be hurt by black IC or dump" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.208

Searched: `/orthodox.{0,40}(tortoise|cyberterminal)|cyberterminal.{0,40}dump ?shock/` — no matches.

### rules/decking.md#101

Guide: Also worth knowing: getting hit by white or gray IC risks a little simsense bleed-through even

> "gray IC, the decker's physical" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.226
> "Deadly damage crashes automatically and" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.227

Searched: `/simsenseOverload|overloadTN|Simsense Overload/` — no matches.

No simsense overload test; the Deadly-crashes-the-icon part is in the Condition Monitor (a full track dumps the decker).

### rules/decking.md#103

Guide: ## Hot and Cold ASIST *(Matrix p.18)*

> "Treat lethal black IC as non-lethal black IC (p. 230, SR3) for" — Shadowrun 3e - Matrix.pdf, printed p.18

Searched: `/hotAsist|coldAsist|hot ASIST|cold ASIST/` — no matches.

Hot and cold ASIST are not modelled in the Orthodox ruleset.

### rules/decking.md#105

Guide: - **Cold ASIST** is the standard, legal interface — the kind that ships on cyberterminals and most

> "Treat lethal black IC as non-lethal black IC (p. 230, SR3) for" — Shadowrun 3e - Matrix.pdf, printed p.18
> "taking lethal damage from black IC, because the interface can-" — Shadowrun 3e - Matrix.pdf, printed p.18

Searched: `/hotAsist|coldAsist|hot ASIST|cold ASIST/` — no matches.

### rules/decking.md#106

Guide: - **Hot ASIST** cranks that ceiling off. It's what actually lets a decker take advantage of

> "allows the user to take advantage of Response Increase." — Shadowrun 3e - Matrix.pdf, printed p.18
> "ASlST interfaces are also illegal, and so the user risks legal" — Shadowrun 3e - Matrix.pdf, printed p.18

Searched: `/hotAsist|coldAsist|hot ASIST|cold ASIST/` — no matches.

The code gives every Orthodox decker Response Increase and Hacking Pool regardless of interface.

### rules/decking.md#112

Guide: On a character or NPC's **Matrix** tab under the Orthodox ruleset, your cyberdeck's stats live

> "exceed the MPCP Rating, and the maximum value for utility" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.206

Searched: `/Exceeds MPCP \(|single persona|persona program exceeds|> mccp\b/` — no matches.

The sheet warns when the persona total exceeds MPCP × 3 (SR3EActorSheet.js:2236) but not when one program exceeds MPCP, which the guide says it does. Hacking Pool, Detection Factor and Matrix Initiative are computed as the book says.

### rules/decking.md#122

Guide: {: .note }

> "For every point of Hardening, reduce the Power of any" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.206

Searched: `/hardening/` — no matches.

Only the data model and the sheet carry Hardening; no roll reads it. The guide says so itself.

### rules/drones.md#7

Guide: - A drone must be **adapted for rigger control**. Drones that can't carry

> "transmit data to and from a rigger remote-control network. In" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.306
> "Adapting a vehicle in this manner gives the" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.306

Searched: `/remoteControlInterface|rciPilot|pilot.{0,30}remote.control|remote.control.{0,60}sensor|adapted for rigger/` — no matches.

The designer sells the remote-control interface and says a drone has it built in, but nothing requires it, sets Pilot 1 or checks Sensor 1: any vehicle can be given a driver and a control mode.

### rules/drones.md#8

Guide: - It needs a datajack system only if a rigger means to jack into it

> "A drone must be adapted for rigger control (however, it" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.154

Searched: `/requiresDatajack|needsDatajack|hasDatajack|adapted for rigger/` — no matches.

A Datajack Port vehicle mod can be bought (designer and pack), but nothing requires one to jack in: the rule that it is needed only for a physical jack-in is not checked.

### rules/drones.md#21

Guide: ### Subscriber lists  *(SR3 p.156)*

> "An RC deck's subscriber list is a file that enables the deck" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.156

Searched: `/subscriber|affiliat/` — no matches.

### rules/drones.md#22

Guide: - The deck only talks to drones on its **subscriber list**, which keeps

> "on an RC deck's subscriber list can connect with the deck." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.156

Searched: `/subscriber|affiliat/` — no matches.

### rules/drones.md#23

Guide: - The list holds **twice the deck's rating** in drones; the deck can

> "A subscriber list can contain a number of drones equal to" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.156
> "twice the RC deck's rating. However, a deck can actively con-" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.156

Searched: `/subscriber|affiliat/` — no matches.

### rules/drones.md#24

Guide: - A drone under the deck's control is **affiliated**; the rigger can see

> "Any drone that is under the direct control of an RC" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.156
> "A non-affiliated drone is operating independently of the RC" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.156

Searched: `/subscriber|affiliat/` — no matches.

### rules/drones.md#25

Guide: - **Affiliating or disaffiliating** a drone is a **Simple Action**, so

> "Affiliating or disaffiliating a drone requires a Simple Action." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.156
> "A drone may not act during the Combat Turn in" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.156

Searched: `/subscriber|affiliat/` — no matches.

### rules/drones.md#26

Guide: > **The book's example** *(SR3 p.156)*: Josie's Rating 4 deck holds up to 8

> "up to eight drones, but the deck enables Josie to actively" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.156
> "disaffiliating her surveillance drone in favor of a GPV. She" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.156

Searched: `/subscriber|affiliat/` — no matches.

The guide example agrees with the book (Rating 4 deck, 8 on the list, 4 active, 6 listed and 4 affiliated, two Simple Actions to swap).

### rules/drones.md#27

Guide: ### Range  *(SR3 p.136–137)*

> "Flux Rating and Range The range for any electronic trans-" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.137

Searched: `/\.fluxRange/` — no matches.

The Flux-to-range table is carried as data (config.js electronicWarfare.fluxRange) but nothing reads it: no range is ever computed or checked.

### rules/drones.md#28

Guide: An RC deck has a **Flux Rating of 2**, a range of 2 km all around it.

> "remote-control deck (Flux 2), a" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.137
> "determining the modified Flux Rating, round the result down to" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.137

Searched: `/\.fluxRange/`, `/nearest half/` — no matches.

No default Flux 2 for a remote-control deck (the rigger sheet Flux field starts at 0), no modified-Flux calculation and no round-down-to-half step.

### rules/drones.md#40

Guide: | 10+ | (2 × Flux) + 10 km |

> "10+ (2 x Flux) + 10 km ated by a standard Flux Rating. The modi-" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.137

Searched: `/2 ?\* ?\w*flux|flux\w* ?\* ?2/`, `/\.fluxRange/` — no matches.

The 10+ formula appears only in a comment beside the fluxRange array; no code computes it.

### rules/drones.md#41

Guide: | Situational Range Modifiers *(SR3 p.137)* | Modifier |

> "than 4 Flux Points at any one High elevation +4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.137

Searched: `/high elevation|electrical storm|encryption in use/`, `/\.fluxRange/` — no matches.

### rules/drones.md#42

Guide: | High elevation (unbroken line of sight to the receiver) | +4 |

> "than 4 Flux Points at any one High elevation +4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.137

Searched: `/high elevation|electrical storm|encryption in use|humid air/`, `/\.fluxRange/` — no matches.

### rules/drones.md#43

Guide: | ECCM in use | −(ECCM rating ÷ 2) |

> "time, and it cannot boost any ECCM in use -Rating of transmitter/2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.137

Searched: `/high elevation|electrical storm|encryption in use|humid air/`, `/\.fluxRange/` — no matches.

The table prints "-Rating of transmitter/2"; the table key says "subtract half the ECCM Level" (SR3 p.137). The guide follows the key. Either way, nothing in the code applies it.

### rules/drones.md#44

Guide: | Electrical storm | −2 |

> "single system by more than 2 Electrical storm -2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.137

Searched: `/high elevation|electrical storm|encryption in use|humid air/`, `/\.fluxRange/` — no matches.

### rules/drones.md#45

Guide: | Encryption in use | −0.5 |

> "points. For example, Josie could Encryption in use -0.5" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.137

Searched: `/high elevation|electrical storm|encryption in use|humid air/`, `/\.fluxRange/` — no matches.

### rules/drones.md#46

Guide: | Humid air | −0.5 |

> "use the van to provide a 2-point Humid air -0.5" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.137

Searched: `/high elevation|electrical storm|encryption in use|humid air/`, `/\.fluxRange/` — no matches.

### rules/drones.md#47

Guide: | Urban environment | −1 |

> "boost to the remote-control Urban environment -1" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.137

Searched: `/high elevation|electrical storm|encryption in use|humid air/`, `/\.fluxRange/` — no matches.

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

### rules/drones.md#54

Guide: | Arm or disarm one drone's weapon system (one armed at a time) | ✓ | | |

> "Arm/Disarm a Weapon System: A rigger may order a single drone to arm or disarm one of its weapon systems." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Searched: `/Arm/Disarm|armWeapon|disarmWeapon/` — no matches.

### rules/drones.md#55

Guide: | Call up one drone's status report | ✓ | | |

> "Call Up a Status Report: A rigger may monitor the posi-" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Searched: `/Status Report|statusReport/` — no matches.

### rules/drones.md#56

Guide: | Observe casually through one drone | ✓ | | |

> "Observe: A rigger may casually observe through one" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Searched: `/casually observe|observeThrough/` — no matches.

### rules/drones.md#57

Guide: | Delay an action, or speak a word | ✓ | | |

> "Delay Action: Riggers can delay actions per standard" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157
> "Speak a Word: Riggers may take this action per standard" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Searched: `/speak a word|delay action|delayAction/` — no matches.

### rules/drones.md#58

Guide: | Affiliate or disaffiliate a drone | | ✓ | |

> "Affiliate/Disaffiliate a Drone: A rigger may add or drop" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Searched: `/Affiliate/Disaffiliate|affiliat/` — no matches.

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

### rules/drones.md#63

Guide: | Issue a command to a drone or a group | | | ✓ |

> "Issue a Command: A rigger may issue a command to a" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Searched: `/charge\([^)]*(ompreh|ommand)|issue ?command/` — no matches.

### rules/drones.md#64

Guide: | Observe through a secondary drone while jumped in | | | ✓ |

> "Observe through a Secondary Drone: When directly" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.157

Searched: `/observeSecondary|Observe through a Secondary/` — no matches.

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

### rules/drones.md#73

Guide: | Difficulty Number Table *(SR3 p.92)* | TN |

> "Except for predetermined target Simple 2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.92

Searched: `/Nearly Impossible|Strenuous/` — no matches.

The Difficulty Number Table is not in the code: the GM types the TN. The guide row agrees with the book.

### rules/drones.md#74

Guide: | Simple | 2 |

> "Except for predetermined target Simple 2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.92

Searched: `/Nearly Impossible|Strenuous/` — no matches.

The Difficulty Number Table is not in the code: the GM types the TN. The guide row agrees with the book.

### rules/drones.md#75

Guide: | Routine | 3 |

> "numbers, like the ones for combat, the Routine 3" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.92

Searched: `/Nearly Impossible|Strenuous/` — no matches.

The Difficulty Number Table is not in the code: the GM types the TN. The guide row agrees with the book.

### rules/drones.md#76

Guide: | Average | 4 |

> "gamemaster is solely responsible for Average 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.92

Searched: `/Nearly Impossible|Strenuous/` — no matches.

The Difficulty Number Table is not in the code: the GM types the TN. The guide row agrees with the book.

### rules/drones.md#77

Guide: | Challenging | 5 |

> "determining target numbers. Challenging 5" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.92

Searched: `/Nearly Impossible|Strenuous/` — no matches.

The Difficulty Number Table is not in the code: the GM types the TN. The guide row agrees with the book.

### rules/drones.md#78

Guide: | Difficult | 6–7 |

> "Gamemasters should use the Difficulty Difficult 6-7" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.92

Searched: `/Nearly Impossible|Strenuous/` — no matches.

The Difficulty Number Table is not in the code: the GM types the TN. The guide row agrees with the book.

### rules/drones.md#79

Guide: | Strenuous | 8 |

> "Number Table as a guide when determin- Strenuous 8" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.92

Searched: `/Nearly Impossible|Strenuous/` — no matches.

The Difficulty Number Table is not in the code: the GM types the TN. The guide row agrees with the book.

### rules/drones.md#80

Guide: | Extreme | 9 |

> "ing target numbers on the fly. Extreme 9" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.92

Searched: `/Nearly Impossible|Strenuous/` — no matches.

The Difficulty Number Table is not in the code: the GM types the TN. The guide row agrees with the book.

### rules/drones.md#81

Guide: | Nearly Impossible | 10+ |

> "Not all tests are created equal, and Nearly Impossible 10+" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.92

Searched: `/Nearly Impossible|Strenuous/` — no matches.

The Difficulty Number Table is not in the code: the GM types the TN. The guide row agrees with the book.

### rules/drones.md#82

Guide: **Sensors** *(SR3 p.136)*: a drone making a Passive Sensor Test rolls its

> "Tests. When making a Passive Sensor Test, use the drone's Pilot" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.136

Searched: `/passive sensor|passiveSensor|active sensor|activeSensor/` — no matches.

There are no Passive or Active Sensor Tests in the code; only the Sensor-Enhanced Gunnery bonus (half the Sensor Rating as dice) uses the Sensor Rating.

### rules/drones.md#96

Guide: | Remote Control ECCM, Ratings 1–3 | Rating × 7,500¥ |

> "Ratings 1-3 1.5 Rating x 7,500" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.306

Searched: `/Remote Control ECCM(?!['",]| 5 and 6 — M&M)/` — no matches.

No core-gear Remote Control ECCM (SR3 p.306) ships; the hits are the Man & Machine cyberware of that name (its level table, its M&M p.25 price fix, a migration label) — the search skips those quoted names.

### rules/drones.md#97

Guide: | Remote Control ECCM, Ratings 4–6 | Rating × 15,000¥ |

> "Ratings 4-6 2 Rating x 15,000" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.306

Searched: `/Remote Control ECCM(?!['",]| 5 and 6 — M&M)/` — no matches.

No core-gear Remote Control ECCM (SR3 p.306) ships; the hits are the Man & Machine cyberware of that name (its level table, its M&M p.25 price fix, a migration label) — the search skips those quoted names.

### rules/drones.md#98

Guide: | Remote Control ECCM, Ratings 7–9 | Rating × 35,000¥ |

> "Ratings 7-9 2.5 Rating x 35,000" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.306

Searched: `/Remote Control ECCM(?!['",]| 5 and 6 — M&M)/` — no matches.

No core-gear Remote Control ECCM (SR3 p.306) ships; the hits are the Man & Machine cyberware of that name (its level table, its M&M p.25 price fix, a migration label) — the search skips those quoted names.

### rules/drones.md#99

Guide: | Remote Control ECCM, Rating 10 | 500,000¥ |

> "Rating 10 2.5 Hitcher Jacks 0 500,000" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.306

Searched: `/Remote Control ECCM(?!['",]| 5 and 6 — M&M)/` — no matches.

No core-gear Remote Control ECCM (SR3 p.306) ships; the hits are the Man & Machine cyberware of that name (its level table, its M&M p.25 price fix, a migration label) — the search skips those quoted names.

### rules/grenades.md#15

Guide: Launcher minigrenades don't arm until they've traveled about **5 meters**.

> "do not actually arm until they have traveled about that distance" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.118
> "Electronics B/R (6) Test and a base time of five minutes" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.118

Searched: `/B/R \(6\)|disabl\w* (the )?safety|safety.*disabl/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

Half of this is now stated (TODO 163): a launcher shot under 5 m shows a warning in the roll dialog (MiniGrenade.arms, SR3EItem.js:2487) and, by the system design, never enforces it. The Electronics B/R (6) Test to disable the safety is still not modelled.

### rules/grenades.md#22

Guide: A grenade goes off in the **next Combat Phase of the character who threw or

> "the grenade will detonate at the end of the next Initiative Pass" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.118
> "the grenade will detonate at the end of that Combat Turn" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.118

Searched: `/grenade[^\n]*(next Combat Phase|next Initiative Pass|end of the Combat Turn)/` — no matches.

A grenade's blast is resolved immediately when the throw's dice are final; nothing delays the detonation to the thrower's next Combat Phase, the end of the next Initiative Pass, or the end of the Combat Turn. The GM has to sequence it.

### rules/grenades.md#23

Guide: - If they have no more Combat Phases this turn, it goes off at the **end of

> "the grenade will detonate at the end of the next Initiative Pass" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.118
> "the grenade will detonate at the end of that Combat Turn" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.118

Searched: `/grenade[^\n]*(next Combat Phase|next Initiative Pass|end of the Combat Turn)/` — no matches.

A grenade's blast is resolved immediately when the throw's dice are final; nothing delays the detonation to the thrower's next Combat Phase, the end of the next Initiative Pass, or the end of the Combat Turn. The GM has to sequence it.

### rules/grenades.md#24

Guide: - If it was thrown in the **last** Initiative Pass of the turn, it goes off

> "the grenade will detonate at the end of the next Initiative Pass" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.118
> "the grenade will detonate at the end of that Combat Turn" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.118

Searched: `/grenade[^\n]*(next Combat Phase|next Initiative Pass|end of the Combat Turn)/` — no matches.

A grenade's blast is resolved immediately when the throw's dice are final; nothing delays the detonation to the thrower's next Combat Phase, the end of the next Initiative Pass, or the end of the Combat Turn. The GM has to sequence it.

### rules/grenades.md#34

Guide: **Optional rule, grenade damage**: instead of staging with the thrower's

> "the gamemaster rolls a number of dice equal to half the grenade/explosive's Power (round up) against a Target Number 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.119

Searched: `/optionalGrenade|grenadeDamageOptional|optional grenade/` — no matches.

Deliberately not built: SR3EActor.js carries a comment saying so (the standard rule is implemented).

### rules/grenades.md#38

Guide: 1. Check whether the walls held, using the barrier rules above. If they

> "the gamemaster must first determine whether any barriers (usually walls) stood firm against the explosion" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.119

Searched: `/\bwallRating\b|\bwall\.br\b|\bwall\.barrier|\bwall\.rating/` — no matches.

The Chunky Salsa tool takes the walls the GM draws as holding; it does not test them against the Barrier Rules first.

### rules/instruction.md#20

Guide: ## Virtual instructors  *(SR3 p.95, p.296)*

> "Consider virtual instructors to have a multiplier of 3." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.95

Searched: `/virtualInstructor|instructorSize/` — no matches.

Section heading: the virtual instructor sizing and pricing rules are not modelled (see #21-#23).

### rules/instruction.md#21

Guide: *"Numerous 'virtual instructor' programs are now available widely, especially through the Matrix."* Each is a program with

> "such program to have a rating in the skill it is providing instruc" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.95

Searched: `/virtualInstructor|instructorRating/` — no matches.

### rules/instruction.md#22

Guide: 1. **Size.** Add the two ratings together and read the **Program Size Table** *(SR3 p.223)* with a **multiplier of 3**.

> "Consider virtual instructors to have a multiplier of 3." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.95

Searched: `/virtualInstructor|instructorSize/` — no matches.

### rules/instruction.md#23

Guide: 2. **Price.** For a program, use the **Program Costs and Availability Table** *(SR3 p.304)*: the rating band sets the

> "Consult the Program Costs and Availability Table (p. 304) for" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.95

Searched: `/virtualInstructor|instructorPrice/` — no matches.

### rules/instruction.md#26

Guide: ### Restricted skills  *(SR3 p.95)*

> "twice the Street Index and an Availability of 10 or higher." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.95

Searched: `/restrictedSkillProgram/` — no matches.

Section heading; the rule is #27.

### rules/instruction.md#27

Guide: *"Programs for illegal or restricted skills (such as Demolitions) typically have **twice the Street Index** and an

> "twice the Street Index and an Availability of 10 or higher." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.95

Searched: `/restrictedSkillProgram|virtualInstructor/` — no matches.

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

### rules/karma.md#13

Guide: Each surviving member of the team gets Karma for staying alive, for succeeding at the mission and

> "Each surviving member of a team gets Karma for staying alive, succeeding at a mission, and for the degree of danger in the mission" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.242
> "He also makes individual awards to characters whose actions deserve them" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244

Searched: `/staying alive/`, `/surviving member/`, `/degree of danger/` — no matches.

The system has no team/mission award; Award Karma and Session Rewards take whatever number the GM types.

### rules/karma.md#14

Guide: | For | Award *(SR3 p.244)* |

> "Karma is awarded to characters who personally advance the story or the overall gaming enjoyment in some way" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244
> "He also makes individual awards to characters whose actions deserve them" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244

Searched: `/karma award (table|criteria|guideline)/`, `/award.{0,20}criteria/` — no matches.

Header row of the award table; no award table exists in the code (the GM types a number). Rows resolved individually below.

### rules/karma.md#15

Guide: | Good roleplaying (mostly stayed in character) | 1; excellent roleplaying 2 |

> "Good roleplaying: Award 1 Karma Point to players who mostly stayed in character. Excellent roleplaying is worth 2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244

Searched: `/excellent roleplaying/`, `/good roleplaying/` — no matches.

### rules/karma.md#16

Guide: | Guts — brave, effective fighting (not stupidly brave) | 1; particularly heroic 2 |

> "Guts: Brave and/or effective fighters should get a point of Karma, two if they are particularly heroic" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244

Searched: `/particularly heroic/`, `/karma.{0,30}\bguts\b/`, `/\bguts\b.{0,30}karma/` — no matches.

### rules/karma.md#17

Guide: | Smarts — a clever plan, a solved clue, a good scam, knowing when to run | at least 1 |

> "Smarts: Players whose characters come up with a clever strategy, solve a puzzling clue or pull off a good scam should get at least 1 point of Karma" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244

Searched: `/karma.{0,30}smarts/`, `/smarts.{0,30}karma/` — no matches.

### rules/karma.md#18

Guide: | Motivation — driving the story forward | 1 |

> "Motivation: Players whose characters really drive the storyline forward" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244

Searched: `/karma.{0,30}motivation/`, `/motivation.{0,30}karma/` — no matches.

### rules/karma.md#19

Guide: | Right place, right time — the vital skill, not known in advance to be needed | 1 |

> "Right place/right time: Characters who are in the right place, with the right skill to do some necessary job, should get 1 point of Karma" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244
> "don't award Karma just for making good dice rolls" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244

Searched: `/right place.{0,12}right time/` — no matches.

### rules/karma.md#20

Guide: | Surprise — a strategy that foils the gamemaster's plans | 1 |

> "Surprise: A surprising and effective strategy is worth a Karma Point to the player who comes up with it" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244

Searched: `/karma.{0,40}surprise/`, `/surprise.{0,40}karma/` — no matches.

### rules/karma.md#21

Guide: | Humour and drama, in character | 1 |

> "Humor and drama: A player who paralyzes the entire gaming group with laughter while acting in character should get 1 Karma Point" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244

Searched: `/humou?r and drama/` — no matches.

### rules/karma.md#22

Guide: An amazing run might earn one character 10 or 12 Karma. More than 12 for a single adventure is

> "that character might earn up to 10 or 12 Karma Points. A Karma award greater than 12 points for a single adventure, however, is highly unlikely" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244
> "don't award Karma just for making good dice rolls" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.244

Searched: `/highly unlikely/`, `/more than 12 karma/`, `/karma.{0,30}over 12/` — no matches.

No ceiling or warning on a single award; the GM may type any number.

### rules/karma.md#71

Guide: | **Open Test re-roll** | 1 for one die, 2 more for a second (3 in all), 3 more for a third (6)… | spent |

> "to re-roll 2 dice costs 2 more Karma Pool points (a total of 3), to re-roll 3 dice costs 3 more Karma Pool (a total of 6)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.246

Searched: `/KarmaPool\.openTestRerollCost/` — no matches.

KarmaPool.openTestRerollCost (karma-uses.mjs:101) computes the 1/3/6 price but nothing calls it: Open Tests are not rolled with a Karma re-roll (the guide's last paragraph says so).

### rules/karma.md#74

Guide: | **Extended actions** — Karma Pool committed when a long task begins *(SR3 p.246, 248; gamemaster's option)* | as committed; the pool doesn't refresh until the task is done | spent |

> "refresh until the action is completed" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.248
> "Gamemasters may also allow player characters to use" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.248

Searched: `/extended.{0,60}karma pool/`, `/karma pool.{0,60}extended/` — no matches.

No extended-action commitment: Karma Pool for a long task is spent like any other spend and the pool does not stay locked until the task ends (the GM refreshes by hand).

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

Searched: `/riggerAdapted|adaptedForRigger|rigger-adapted|adapted for rigger/` — no matches.

The datajack −1 row is offered only to a driver with no VCR (SR3EVehicleSheet.js:1107); a vehicle's adaptation for rigger control is not modelled, so a VCR rigger in an unadapted vehicle cannot take it (TODO 176 remainder, p.134).

### rules/rigging.md#95

Guide: A successful Hiding Test also earns an **Escape Bonus** equal to its

> "other vehicles and also receives an Escape Bonus equal to the" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.144
> "the other vehicle relocates the hiding vehicle (see Relocating)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.144

Searched: `/escapeBonus|Escape Bonus|escape bonus/` — no matches.

The Relocating Test is implemented (its TN takes the Hiding successes, SR3EVehicleChase.js:1839); the Escape Bonus added to the hider's Driver Points each turn is not.

### rules/rigging.md#99

Guide: The vehicle resists with Body dice plus any Control Pool a jacked-in

> "combat attack using Control Pool instead of Combat Pool dice" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.149
> "vehicle's Body Rating, plus any available Control Pool dice up" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.149

Searched: `/controlPoolDodge|dodgeWithControl|Control Pool instead of Combat Pool/` — no matches.

The vehicle resists with Body dice (the soak card); adding Control Pool to that roll, and a rigger's Control Pool dodge against Handling, are not modelled (TODO 176 remainder, p.149).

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

Searched: `/remoteControlInterface|rciPilot|pilot.{0,30}remote.control|remote.control.{0,60}sensor|adapted for rigger/` — no matches.

The Rem-Contr. Intr. Bod vehicle mod is in the pack and the designer (2,500¥ × Body) and its blurb says Pilot 1, but nothing gives the vehicle a Pilot Rating of 1 or checks Sensor 1 when it is installed.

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

### rules/weapons.md#109

Guide: A missile's Intelligence is its targeting circuitry *(SR3 p.279)*.

> "The Intelligence rating listed on the table represents the missile's targeting and control circuits" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.279

Searched: `/missile.{0,40}intelligence/`, `/targeting (and control )?circuit/` — no matches.

No missile Intelligence is modelled.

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

### rules/weapons.md#143

Guide: - **Shock glove**: 8 charges, then an hour to recharge *(SR3 p.276)*. Shock

> "charged 8 times before requiring a 1-hour recharge." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.276
> "A successful hit by a stun weapon stuns the tar-" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.124

Searched: `/chargesLeft|charges? (left|remaining)/` — no matches.

The p.124 stun is implemented in 0.7.0 (d2d88b58, scripts/data/shock-stun.mjs: Power minus half Impact minus the Body or Willpower successes, +2 to all tests while it lasts). Still not modelled: the glove's 8 charges and the 1-hour recharge.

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

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#207

Guide: - **Attributes:** B 3, Q 7, S 2, C 3, I 5, W 4, E 1.9, M –, R 7 (9) +3d6

> "B Q S C I W EM R 3 7 2 3 5 4 1.9 - 7 (9)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9
> "INITIATIVE 7 3 7 (11)+3d6" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#208

Guide: - **Dice Pools:** Combat (8), Hacking (7)

> "Dice Pools: Combat (8), Hacking (7)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#209

Guide: - **Skills:** Bike (4), Computer (6), Computer B/R (4), Cybercombat (6), Electronics B/R (4), Etiquette: Matrix (5), Hacking (7), Pistols (3), Programming (4), Stealth (4), Unarmed Combat (3)

> "Skills: Bike (4), Computer (6), Computer B/R (4), Cybercombat (6), Electronics B/R (4), Etiquette: Matrix (5), Hacking (7), Pistols (3), Programming (4), Stealth (4), Unarmed Combat (3)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#210

Guide: - **Knowledge skills:** Data Havens (6), Local Gangs (6), Arcade Games (4), Decker Manifesto (4)

> "Knowledge Skills: Data Havens (6), Local Gangs (6), Arcade Games (4), Decker Manifesto (4)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#211

Guide: - **Language skills:** City Speak (4), Decker Lingo (5), The Ancients Gang Lingo (4), Schockwellenreiter Lingo (4), Wingdings (3)

> "Language Skills: City Speak (4), Decker Lingo (5), The Ancients Gang Lingo (4), Schockwellenreiter Lingo (4), Wingdings (3)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#212

Guide: - **Cyberware:** Datajack (x2), Chipjack (x2), Boosted Reflexes (3), Smartlink

> "Datajack (x2), Chipjack (x2), Boosted Reflexes (3), Smartlink" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#214

Guide: - **Active utilities:** Analyze (5), Armor (3), Attack: M-Overload (5), Exploit (4), Decrypt (3), Sleaze (6), Smoke Screen (5)

> "Active Utilities: Analyze (5), Armor (3), Attack: M-Overload (5), Exploit (4), Decrypt (3), Sleaze (6), Smoke Screen (5)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#215

Guide: - **Gear:** Armor Jacket [5/3], Ares Viper Slivergun [9Sf; SA/BF], Fuchi Cyber-7 Cyberdeck, Cyberdeck Repair Kit; Sportz AR Goggles

> "Armor Jacket [5/3], Ares Viper Slivergun [9Sf; SA/BF], Fuchi Cyber-7 Cyberdeck, Cyberdeck Repair Kit; Sportz AR Goggles" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.9

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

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

### sample-characters.md#248

Guide: Matrix contacts with full Game Statistics *(Matrix pp.126–128)*. ⚠ This book prints attributes

> "Game statistics B Q S I W C E R" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The guide's claim is right: this book prints the attribute header as B Q S I W C E R (Intelligence and Willpower before Charisma), not the core book's order. The contacts are not implemented.

### sample-characters.md#250

Guide: *(Matrix p.126)*

> "Uses: Backup on shadowruns, information, Matrix connec-" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

Heading line: the contact's Matrix book page. The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#252

Guide: - **Attributes:** B3 Q5 S3 I 6(7) W5 C3 E3.9 R 5(6)

> "3 5 3 6 (7) 5 3 3.9 5 (6)" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#253

Guide: - **INIT:** 5 (6) + 1D6, Matrix INIT (pure DNI): 11 + 3D6

> "INIT: 5 (6) + 1D6, Matrix INK (pure DNI): 1 1 + 3D6" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#254

Guide: - **Dice Pools:** Combat 8, Hacking 5 (8), Task 1

> "Dice Pools: Combat 8, Hacking 5 (8)" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#255

Guide: - **Karma Pool/Professional Rating:** 3/2

> "Karma Pool/Professlonal Rating: 3/2" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#256

Guide: - **Skills (Active):** Computer 5 (Decking 7), Computer B/R 4, Electronics 4, Electronics B/R 3, Etiquette 3 (Matrix 5), Negotiation 3, Pistols 3

> "Active Skills: Computer 5 (Decking 7). Computer B/R 4, Electronics 4, Electronics B/R 3, Etiquette 3 (Matrix 5). Negotiation 3, Pistols 3" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#257

Guide: - **Knowledge:** Data Brokerage 5, Data Havens 4, LTG Familiarity 5, Operational Utility Design 4, plus 3 others at rating 5

> "Knowledge Skills: Data Brokerage 5, Data Havens 4, LTG Familiarity 5, Operational Utility Design 4, plus 3 others at rat- ing 5" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#258

Guide: - **Bioware/Cyberware:** Cerebral booster 1, datajack, encephalon 1, headware memory (300 Mp), math SPU 2

> "Bioware/Cyberware: Cerebral booster 1, datajack, encephalon 1, headware memory (300 Mp), math SPU 2" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#259

Guide: - **Gear:** Dataline tap 8, microtronics kit, Renraku Kraftwerk-8 cyberdeck, various programs

> "Gear: Dataline tap 8, microtronics kit, Renraku Kraftwerk-8 cyberdeck, various programs" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#261

Guide: *(Matrix pp.126–127)*

> "Uses: Deck upgrade or new deck, Matrix jackpoints" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

Heading line: the contact's Matrix book page. The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#263

Guide: - **Attributes:** B4 Q4 S3 I 6(8) W5 C2 E4.23 R 5(6)

> "4 4 3 6 (8) 5 2 4.23 5 (6)" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#264

Guide: - **INIT:** 5 (6) + 1D6

> "4.23 5 (6) INIT: 5 (6) + 1D6" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#265

Guide: - **Dice Pools:** Combat 8, Task 1

> "Dice Pools: Combat 8, Task 1" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#266

Guide: - **Karma Pool/Professional Rating:** 2/1

> "Karma Pool/ProfessionalRating: 2/1" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#267

Guide: - **Skills (Active):** Biotech 3, Computer 5 (Hardware 7), Computer B/R 5 (Hardware 7), Electronics 5, Electronics B/R 4 (Diagnostics 6), Etiquette 2 (Matrix 4), Laser Weapons 2, Pistols 2

> "Active Skills: Biotech 3, Computer 5 (Hardware 7), Computer B/R 5 (Hardware 7), Electronics5, ElectronicsB/R4 (Diagnostics 6), Etiquette 2 (Matrix 4), Laser Weapons 2, Pistols 2" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#268

Guide: - **Knowledge:** Cyberdecks 6, Cyberterminal Code Design 4, Microchips 6, 7 others at rating 5

> "Knowledge Skills: Cyberdecks 6, Cyberterminal Code Design 4, Microchips 6, 7 others at rating 5" — Shadowrun 3e - Matrix.pdf, printed p.126

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#269

Guide: - **Bioware/Cyberware:** Cerebral booster 2, cybereyes (high-power eye laser system w/tool laser, microscopic vision), datajack, encephalon 1, headware memory (50 Mp), math SPU 3, mnemonic enhancer 3

> "Bioware/Cyberware: Cerebral booster 2, cybereyes (high- power eye laser system w/tool laser, microscopic vision), data-" — Shadowrun 3e - Matrix.pdf, printed p.126
> "jack, encephalon 1 , headware memory (50 Mp), math SPU 3, mnemonic enhancer 3" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#270

Guide: - **Gear:** Microtronics shop, various decks and programs

> "Gear: Microtronics shop, various decks and programs" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#272

Guide: *(Matrix p.127)*

> "Uses: Information, other information contacts" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

Heading line: the contact's Matrix book page. The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#274

Guide: - **Attributes:** B3 Q3 S3 I 6(7) W5 C6 E3.05 R 4(5)

> "3 3 3 6 (7) 5 6 3.05 4 (5)" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#275

Guide: - **INIT:** 4 (5) + 1D6, Matrix INIT: 4 (7) + 2D6

> "INIT: 4 (5) + 1D6, Matrix INIT: 4 (7) + 2D6" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#276

Guide: - **Dice Pools:** Combat 7, Hacking 4 (6), Task 2

> "Dice Pools: Combat 7, Hacking 4 (6),Task 2" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#277

Guide: - **Karma Pool/Professional Rating:** 2/2

> "Karma Pooi/Professional Rating: 2/2" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#278

Guide: - **Skills (Active):** Computer 4 (Search Operations 7), Etiquette 5 (Matrix 6), Interrogation 4 (Mental 6), Negotiation 6, Pistols 3

> "Active Skills: Computer 4 (Search Operations 7), Etiquette 5 (Matrix 7), Interrogation4 (Mental 6), Negotiation 6, Pistols 3" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#279

Guide: - **Knowledge:** Corporate Politics 7, Criminal Organizations 6, Data Brokerage 8, Data Havens 6, Famous Deckers 5, 10 others at rating 5

> "Knowledge Skills: Corporate Politics 7, Criminal Organizations 6, Data Brokerage 8, Data Havens 6, Famous Deckers 5, 10 others at rating 5" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#280

Guide: - **Bioware/Cyberware:** Cerebral booster 1, data compactor 4, datajack, encephalon 2, headware memory (300 Mp), mnemonic enhancer 3

> "Bioware/Cyberware: Cerebral booster 1 , data compactor 4, datajack, encephalon 2, headware memory (300 Mp), mnemonic enhancer 3" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#281

Guide: - **Gear:** Ares Predator II, bug scanner 8, CMT Avatar cyberdeck, data codebreaker 8, data encryption system 8, dataline scanner 8, dataline tap 8, white noise generator 8

> "Gear: Ares Predator II,bug scanner 8, CMT Avatar cyberdeck, data codebrealter 8, data encryption system 8, dataline scanner 8, dataline tap 8, white noise generator 8" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#283

Guide: *(Matrix p.127)*

> "Uses: Information, other information contacts" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

Heading line: the contact's Matrix book page. The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#285

Guide: - **Attributes:** B2 Q3 S2 I 7(9) W7 C6 E3.95 R 5(6)

> "23 2 7 (9) 7 6 3.95 5 (6)" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#286

Guide: - **INIT:** 5 (6) + 1D6, Matrix INIT: 8 + 4D6

> "INIT: 5 (6) + 1D6, Matrix INIT: 8 + 4D6" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#287

Guide: - **Dice Pools:** Combat 9, Hacking 7, Task 1

> "Dice Pools: Combat 9,Hacking 7, Task 1" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#288

Guide: - **Karma Pool/Professional Rating:** 3/1

> "Karma Pool/Professional Rating: 3/1" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#289

Guide: - **Skills (Active):** Access Channel 6, Computer 7 (Programming 9), Control Channel 6, Electronics 3, Etiquette 5 (Matrix 7) (Street 6), Index Channel 5, Files Channel 5, Slave Channel 3

> "Active Skills: Access Channel 6, Computer 7 (Programming 9). Control Channel 6, Electronics 3, Etiquette 5 (Matrix 7) (Street 6), Index Channel 5, Files Charihel 5, Slave Channel 3" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#290

Guide: - **Knowledge:** Deep Resonance 3, Gang Identification 3, Otaku Tribes 5, 2 others at rating 4

> "Knowledge Skills: Deep Resonance 3, Gang Identification 3, Otaku Tribes 5,2 others at rating 4" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#291

Guide: - **Bioware/Cyberware:** Cerebral booster 2, datajack with ASIST converter, encephalon 1, headware memory (300 Mp), math SPU 1

> "Bioware/Cyberware: Cerebral booster 2, datajack with ASlST converter, encephalon 1 , headware memory (300 Mp), math SPU 1" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#292

Guide: - **Gear:** Lined coat, various complex forms

> "Gear: Lined coat, various complex forms" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#294

Guide: *(Matrix p.127)*

> "Uses: Information, other information contacts" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

Heading line: the contact's Matrix book page. The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#296

Guide: - **Attributes:** B3 Q3 S3 I 6(8) W4 C3 E3.8 R 4(5)

> "3 3 3 6 (8) 4 3 3.8 4 (5)" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#297

Guide: - **INIT:** 4 (5) + 1D6

> "3.8 4 (5) INIT: 4 (5) + 1 D6" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#298

Guide: - **Dice Pools:** Combat 7, Task 1

> "Dice Pools: Combat 7.Task 1" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#299

Guide: - **Karma Pool/Professional Rating:** 3/1

> "Karma Pool/Professional Rating: 3/1" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#300

Guide: - **Skills (Active):** Computer 5 (Search Operations 7), Electronics 4, Etiquette 5 (Matrix 7) (Corporate 6), Interrogation 3 (Mental 5), Negotiation 4 (Bribe 6)

> "Active Skills: Computer 5 (SearchOperations 7), Electronics 4, Etiquette 5 (Matrix 7) (Corporate6), Interrogation3 (Mental 5). Negotiation 4 (Bribe 6)" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#301

Guide: - **Knowledge:** Databases 6, 10 others at rating 6

> "Knowledge Skills: Databases 6, 10 others at rating 6" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#302

Guide: - **Bioware/Cyberware:** Cerebral booster 2, data compactor 4, datajack, encephalon 2, headware memory (75 Mp), mnemonic enhancer 3

> "Bioware/Cyberware: Cerebral booster 2, data compactor 4, datajack, encephalon 2, headware memory (75 Mp), mnemon- ic enhancer 3" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#303

Guide: - **Gear:** Cyberterminal, various programs

> "Gear: Cyberterminal, various programs" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#305

Guide: *(Matrix pp.127–128)*

> "Uses: System entry, Matrix contacts" — Shadowrun 3e - Matrix.pdf, printed p.127

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

Heading line: the contact's Matrix book page. The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#307

Guide: - **Attributes:** B3 Q5 S3 I 6(7) W6 C5 E3.6 R 5(6)

> "R 3 5 3 6(7) 6 5 3.6 5 (6)" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#308

Guide: - **INIT:** 5 (6) + 1D6, Matrix INIT (pure DNI): 7 (11) + 1D6 (3D6)

> "INIT: 5 (6) + 1D6, Matrix INlT (pure DNI): 7 ( 1 1 ) + 1 D6 (3D6)" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#309

Guide: - **Dice Pool:** Combat 9, Hacking 5 (10), Task 2

> "Dice Pool: Combat 9, Hacking 5 ( 1 0),Task 2" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#310

Guide: - **Karma Pool/Professional Rating:** 3/2

> "Karma Pool/Professlonal Rating: 3/2" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#311

Guide: - **Skills (Active):** Computer 6 (Decking 8), Computer B/R 3, Electronics 4, Etiquette 4 (Matrix 6) (Corporate 5), Instruction 2 (Decking 4), Leadership 4, Pistols 4, Small Unit Tactics 4 (Matrix Tactics 6)

> "Active Skills: Computer 6 (Decking 8), Computer B/R 3, Electronics4, Etiquette 4 (Matrix 6) (Corporate 5), Instruction 2 (Decking4), Leadership4, Pistols 4, Small Unit Tactics 4 (Matrix Tactics 6)" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#312

Guide: - **Knowledge:** Decker Tricks 4, IC profiles 6, Matrix Topography 5, 5 others at rating 5

> "Knowledge Skills: Decker Tricks 4, IC profiles 6, Matrix Topography 5, 5 others at rating 5" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#313

Guide: - **Bioware/Cyberware:** Cerebral booster 1, datajack, encephalon 2, headware memory (150 Mp), math SPU 3

> "Bioware/Cyberware: Cerebral booster I , datajack, encephalon 2 , headware memory ( I 50 Mp), math SPU 3" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#314

Guide: - **Gear:** Transys Highlander cyberdeck, various programs

> "Gear: Transys Highlander cyberdeck, various programs" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#316

Guide: *(Matrix p.128)*

> "Uses: Corporate information, other corporate connections" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

Heading line: the contact's Matrix book page. The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#318

Guide: - **Attributes:** B4 Q5 S3 I 6 W6 C4 E2.9 R5 (no bracketed values printed)

> "W C E R 4 5 3 6 6 4 2.9 5" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#319

Guide: - **INIT:** 5 + 3D6

> "6 6 4 2.9 5 INIT: 5 + 3D6" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#320

Guide: - **Dice Pools:** Combat 8 (the line sits at top of the right column, continuing the Pirate's block)

> "Dice Pools: Combat 8 Karma Pool/Professional Rating: 3/3" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#321

Guide: - **Karma Pool/Professional Rating:** 3/3

> "Dice Pools: Combat 8 Karma Pool/Professional Rating: 3/3" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#322

Guide: - **Skills (Active):** Computer 5 (Programming 9), Computer B/R 2, Electronics 4, Etiquette 2 (Matrix 4), Negotiation 4, Pistols 4, Stealth 4

> "Active Skills: Computer 5 (Programming 9),Computer B/R 2, Electronics 4, Etiquette 2 (Matrix 4), Negotiation 4, Pistols 4, Stealth 4" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#323

Guide: - **Knowledge:** Corporate Program Designers 4, Data Havens 4, Matrix Programs 8, 5 program design skills at rating 6, 3 others at rating 5

> "Knowledge Skills: Corporate Program Designers 4, Data Havens 4, Matrix Programs 8, 5 program design skills at rating 6, 3 others at rating 5" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#324

Guide: - **Bioware/Cyberware:** Cybereyes (w/camera, display link), datajack w/data lock (rating 8), encephalon 2, headware memory (300 Mp)

> "Bioware/Cyberware: Cybereyes (wlcamera, display link), datajack w/data lock (rating 8),encephalon 2 , headware mem- ory (300 Mp)" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#325

Guide: - **Gear:** Cyberterminal, data codebreaker 10, data encryption system 8, dataline tap 6, dataline scanner 5, pocket computer w/1,000 Mp memory

> "Gear: Cyberterminal, data codebreaker 10, data encryption system 8, dataline tap 6, dataline scanner 5, pocket computer w/ 1,000 Mp memory" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#327

Guide: *(Matrix p.128)*

> "Uses: Corporate information, other corporate connections" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

Heading line: the contact's Matrix book page. The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#329

Guide: - **Attributes:** B2 Q2 S2 I4 W3 C3 E5.55 R3 (no bracketed values printed)

> "wc E R 2 2 2 4 3 3 5.55 3" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#330

Guide: - **INIT:** 3 + 1D6

> "3 3 5.55 3 INIT: 3 + I D 6" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#331

Guide: - **Dice Pools:** Combat 4

> "I D 6 Dice Pools: Combat 4" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#332

Guide: - **Karma Pool/Professional Rating:** 1/1

> "Karma Pool/Professional Rating: 1/ 1" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#333

Guide: - **Skills (Active):** Computer 3, Etiquette 2 (Corporate 4), plus any skill required by their job at rating 4

> "Active Skills: Computer 3, Etiquette 2 (Corporate 4), plus any skill required by their job at rating 4" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#334

Guide: - **Knowledge:** Corporate Politics 2, plus 3 others at rating 3

> "Knowledge Skills: Corporate Politics 2, plus 3 others at rating 3" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#335

Guide: - **Bioware/Cyberware:** Datajack, headware memory (75 Mp)

> "Bioware/Cyberware: Datajack, headware memory (75 Mp)" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#336

Guide: - **Gear:** Cyberterminal

> "(75 Mp) Gear: Cyberterminal" — Shadowrun 3e - Matrix.pdf, printed p.128

Searched: `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/`, `/Software Pirate|Security Sysop|Info Broker|Telecommuting|Wage Slave/` — no matches.

The Matrix book prints these contacts with Game Statistics; the guide agrees with the book (checked against the OCR page, whose digits are noisy but unambiguous here). None is held by the system: no code or data module carries a Matrix contact stat block.

### sample-characters.md#338

Guide: *MDF opposition · (MDF p.40)*

> "SECURITY DECKER Attributes" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#340

Guide: - **Attributes:** B 2, Q 3, S 1, C 1, I 4, W 3, E 5.8, M –, R 3 +1d6

> "B Q S C I W EM R 2 3 1 1 4 3 5.8 - 3" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#341

Guide: - **Dice Pools:** Combat (5), Hacking (6)

> "Dice Pools: Combat (5), Hacking (6)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#342

Guide: - **Skills:** Computer (4), Cybercombat (5), Electronics B/R (2), Etiquette: Matrix (3), Hacking (4), Programming (2), Unarmed Combat (2)

> "Skills: Computer (4), Cybercombat (5), Electronics B/R (2), Etiquette: Matrix (3), Hacking (4), Programming (2), Unarmed Combat (2)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#343

Guide: - **Knowledge skills:** Matrix Security Procedures (6)

> "Knowledge Skills: Matrix Security Procedures (6)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#344

Guide: - **Cyberware:** Datajack

> "Cyberware Datajack Gear Ordinary Clothing" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#346

Guide: - **Active utilities:** Analyze (5), Attack: M-Overload (5), Jamboree (4), Lock-On (4), System Passcodes (5)

> "Active Utilities: Analyze (5), Attack: M-Overload (5), Jamboree (4), Lock-On (4), System Passcodes (5)" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

### sample-characters.md#347

Guide: - **Gear:** Ordinary Clothing, Sony CTY-360-D Cyberdeck

> "Ordinary Clothing, Sony CTY-360-D Cyberdeck" — Shadowrun 3e - The Matrix Defragged v2.pdf, printed p.40

Searched: `/Fazetripper|Security Decker/`, `/Fazetripper|Security Decker/` — no matches.

The book's stat block is not held by the system as an actor or table: no code or data module names this character (the pack actors are the 16 core archetypes and four opposition archetypes only), so it is not implemented.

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

### street/cyberware-grades.md#20

Guide: - Most shadow clinics can supply basic, alpha and often beta.

> "Betaware is not available to starting characters" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.45

Searched: `/not available to starting|starting characters?[^\n]*(beta|delta)/` — no matches.

The grade multipliers are on the item sheet; the rule that betaware is not available to starting characters, and clinic availability, are not enforced.

### street/cyberware-grades.md#21

Guide: ### Matching grades  *(M&M p.45)*

> "Accessories to a device that is alpha-, beta- or delta-grade must also be of the same grade" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.45

Searched: `/same grade|grade mismatch|matchGrade/` — no matches.

### street/cyberware-grades.md#22

Guide: Accessories for an alpha, beta or delta device must be the **same grade**.

> "Accessories to a device that is alpha-, beta- or delta-grade must also be of the same grade" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.45

Searched: `/same grade|grade mismatch|matchGrade/` — no matches.

### street/cyberware-grades.md#43

Guide: - The implant takes **1D6 ÷ 2 Stress** coming out. If the procedure fails,

> "Removing cyberware incurs permanent damage to the implant" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.147
> "If this procedure fails, the cyberware is not removed, it suffers 1D6" — Shadowrun 3e - Man and Machine Cyberware {FASA7126}.pdf, printed p.147

Searched: `/removalStress|stress on removal|removal stress/` — no matches.

Removal is just deleting the item: the 1D6 ÷ 2 Stress from the removal and the failed-procedure Stress Test are not applied.

### street/cyberware-grades.md#47

Guide: *Man & Machine* has no separate resale rule for used implants, so sell them

> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

Resale of harvested chrome goes through the fencing rules, which are not built (see gear-and-fencing.md #43-70). The example arithmetic checks: 2,500 + 11,500 = 14,000; 30% = 4,200; 10% = 1,400; 50% = 7,000.

### street/cyberware-grades.md#48

Guide: **Example.** A dead samurai's **smartlink** (2,500¥) and **retractable

> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

Resale of harvested chrome goes through the fencing rules, which are not built (see gear-and-fencing.md #43-70). The example arithmetic checks: 2,500 + 11,500 = 14,000; 30% = 4,200; 10% = 1,400; 50% = 7,000.

### street/cyberware-grades.md#50

Guide: ## Being scanned  *(SR3 p.237)*

> "Cyberware scanning systems generally are rated between 3 and 9" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The target number for typical cyberware is 3, for alphaware it is 6" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237

Searched: `/cyberware scan(?!ner - )|scanner rating|cyberwareScan/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

Cyberware Scanner items exist (their levels in the level table since 0.8.0); no code models the scan. The search skips the table's item names.

### street/cyberware-grades.md#51

Guide: Cyberware scanners are usually rated **3–9**. The scanner rolls its rating

> "Cyberware scanning systems generally are rated between 3 and 9" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The target number for typical cyberware is 3, for alphaware it is 6" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237

Searched: `/cyberware scan(?!ner - )|scanner rating|cyberwareScan/` (skipping files matching `^scripts/data/([a-z-]+-descriptions|weapon-effects(-core)?|spell-text)\.mjs$`) — no matches.

Cyberware Scanner items exist (their levels in the level table since 0.8.0); no code models the scan. The search skips the table's item names.

### street/gear-and-fencing.md#4

Guide: {: .fixed }

> "Whichever side wins the Negotiation Test alters the price paid in his or her favor by 5 percent per extra success" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the fence won, the payment price will not drop below 10 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

Composite errata callout. What is implemented (Availability as TN / base time, successes dividing the time, −1 TN for 2 days and +0.1 Street Index, negotiation at 5% per net success) is checked at #9, #16-20. Not implemented: Legality Codes (the 6P-E notation is not stored on any pack item) and fencing, whose 30% base, 5% per net success, 10% floor and 50% ceiling are at #43-70. The 'Ares Predator III is not in the core rulebook' claim is true (no such entry in the text).

### street/gear-and-fencing.md#8

Guide: | **Concealability** | TN for Perception Tests to spot it. Searches use half. |

> "Searches have a target number of half the regular Concealability Rating (rounding down)" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.270

Searched: `/searches have|half the regular Concealability|concealabilityTN|searchTN/` — no matches.

### street/gear-and-fencing.md#13

Guide: At character creation, no gear may have a Device Rating above **6** or an

> "no character may start the game with a piece of gear whose Availability is greater than 8" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.270

Searched: `/Availability (is )?greater than 8|deviceRating\s*[<>]=?\s*6|maxStartingAvail/` — no matches.

The dwarf +10% / troll +25% surcharge is implemented (purchasing.mjs RACIAL_SURCHARGE). The character-creation limits (Device Rating at most 6, Availability at most 8) are not enforced.

### street/gear-and-fencing.md#31

Guide: - **6** is the **restriction level**. The lower the number, the more tightly

> "The first number of this two-part code represents the severity of restriction; the lower the number, the higher the restriction level" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273
> "Any additional successes indicate that the officer will press the issue" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/Police Procedures.{0,40}(test|roll)|restrictionLevel|noticeTN/` — no matches.

The restriction level is parsed from the code, but no officer's Security / Police Procedures test against it exists.

### street/gear-and-fencing.md#33

Guide: - **E** is the **category** on the Local Fines and Punishment Table.

> "The first number of this two-part code represents the severity of restriction; the lower the number, the higher the restriction level" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273
> "Any additional successes indicate that the officer will press the issue" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/\bFines\b|Punishment Table/` — no matches.

The category letter is parsed from the code but given no meaning: no category names, no Local Fines and Punishment Table.

### street/gear-and-fencing.md#35

Guide: ### Categories  *(SR3 p.274)*

> "The first number of this two-part code represents the severity of restriction; the lower the number, the higher the restriction level" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273
> "Any additional successes indicate that the officer will press the issue" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/Small blade|Large blade|Blunt weapon|LEGALITY_CATEGORIES|categoryLabel/` — no matches.

The category letter is parsed from the code but given no meaning: no category names, no Local Fines and Punishment Table.

### street/gear-and-fencing.md#36

Guide: | **A** Small blade | **F** Rifle | **L** Military armor | **S** Class D Matrix (unregistered decks and software) |

> "The first number of this two-part code represents the severity of restriction; the lower the number, the higher the restriction level" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273
> "Any additional successes indicate that the officer will press the issue" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/Small blade|Large blade|Blunt weapon|LEGALITY_CATEGORIES|categoryLabel/` — no matches.

The category letter is parsed from the code but given no meaning: no category names, no Local Fines and Punishment Table.

### street/gear-and-fencing.md#37

Guide: | **B** Large blade | **G** Automatic weapon | **M** Military ammunition | **T** Class E Magic (unregistered spells, spirits, foci) |

> "The first number of this two-part code represents the severity of restriction; the lower the number, the higher the restriction level" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273
> "Any additional successes indicate that the officer will press the issue" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/Small blade|Large blade|Blunt weapon|LEGALITY_CATEGORIES|categoryLabel/` — no matches.

The category letter is parsed from the code but given no meaning: no category names, no Local Fines and Punishment Table.

### street/gear-and-fencing.md#38

Guide: | **C** Blunt weapon | **H** Heavy weapon | **N** Class A cyberware (paralegal) | **U / V / W** Class A / B / C equipment |

> "The first number of this two-part code represents the severity of restriction; the lower the number, the higher the restriction level" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273
> "Any additional successes indicate that the officer will press the issue" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/Small blade|Large blade|Blunt weapon|LEGALITY_CATEGORIES|categoryLabel/` — no matches.

The category letter is parsed from the code but given no meaning: no category names, no Local Fines and Punishment Table.

### street/gear-and-fencing.md#39

Guide: | **D** Projectile | **J** Explosives | **Q** Class B cyberware (security grade) | **X / Y / Z** Class A / B / C controlled substances |

> "The first number of this two-part code represents the severity of restriction; the lower the number, the higher the restriction level" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273
> "Any additional successes indicate that the officer will press the issue" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/Small blade|Large blade|Blunt weapon|LEGALITY_CATEGORIES|categoryLabel/` — no matches.

The category letter is parsed from the code but given no meaning: no category names, no Local Fines and Punishment Table.

### street/gear-and-fencing.md#40

Guide: | **E** Pistol | **K** Military weapon | **R** Class C cyberware (military grade) | |

> "The first number of this two-part code represents the severity of restriction; the lower the number, the higher the restriction level" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273
> "Any additional successes indicate that the officer will press the issue" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/Small blade|Large blade|Blunt weapon|LEGALITY_CATEGORIES|categoryLabel/` — no matches.

The category letter is parsed from the code but given no meaning: no category names, no Local Fines and Punishment Table.

### street/gear-and-fencing.md#41

Guide: The table also lists fines and prison terms for **possession, transport,

> "The first number of this two-part code represents the severity of restriction; the lower the number, the higher the restriction level" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273
> "Any additional successes indicate that the officer will press the issue" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.273

Searched: `/\bFines\b|Punishment Table/` — no matches.

The category letter is parsed from the code but given no meaning: no category names, no Local Fines and Punishment Table.

### street/gear-and-fencing.md#43

Guide: ## Fencing the loot  *(SR3 p.237–238)*

> "If a shadowrunning team has a prearranged deal for disposing of loot, then the following rules do not apply" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

### street/gear-and-fencing.md#44

Guide: If the job came with an agreed way to dispose of the loot, these rules don't

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#45

Guide: ### 1. Find a fence  *(SR3 p.237)*

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#46

Guide: Make an **Etiquette (Street) Test** against **TN 4**, modified as below. A

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#47

Guide: #### Finding a Fence Table  *(SR3 p.238)*

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#49

Guide: | Using a regular contact | −1 |

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#50

Guide: | Disposing of standard gear | −1 |

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#51

Guide: | Disposing of hi-tech or other important loot | +1 |

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#52

Guide: | Disposing of hot loot | +3 |

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#53

Guide: | Being sought by the police | +1 |

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#54

Guide: | Being sought by a corp or organized crime | +2 |

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#55

Guide: | Magical loot (foci, spell formulae and so on) | +2 |

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#56

Guide: Fences prefer, in this order: **standard gear** (weapons, armor, vehicles,

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#57

Guide: ### 2. Spend your successes  *(SR3 p.237–238)*

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#58

Guide: You can split them between two uses:

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#59

Guide: - **Hurry it along**: finding a fence takes a base **10 days**, and each

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#60

Guide: - **Finance the fence**: the GM secretly rolls **2D6 × 100,000¥** and

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#61

Guide: ### 3. The meet  *(SR3 p.238)*

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#62

Guide: - One character and the fence each roll **Negotiation against the other's

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#63

Guide: - The **base price is 30%** of the item's listed value. The winner shifts it

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#64

Guide: - **The fence can't push it below 10%, and the team can't push it above

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#65

Guide: - The fence will bring muscle. If the former owners are hunting the loot,

> "Finding a fence requires a successful Etiquette (Street) Test. The Base Target Number is 4" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.237
> "The base price for most loot is 30 percent of its actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

The whole fencing procedure (Finding a Fence test at TN 4 with its modifiers, hustling and financing the fence, the meet at 30% ± 5% per net success within 10%-50%) is not built; only the Fences skill exists.

### street/gear-and-fencing.md#66

Guide: ### Example: five HK227 SMGs

> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

Worked example of the unbuilt fencing procedure. Arithmetic checks: 5 × 1,500 = 7,500; 30% = 2,250; +15% = 45% = 3,375; capped at 50% = 3,750. (The HK227 in the pack is priced 1,500¥.)

### street/gear-and-fencing.md#67

Guide: - The **Heckler & Koch HK227** costs **1,500¥** each, so five are worth

> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

Worked example of the unbuilt fencing procedure. Arithmetic checks: 5 × 1,500 = 7,500; 30% = 2,250; +15% = 45% = 3,375; capped at 50% = 3,750. (The HK227 in the pack is priced 1,500¥.)

### street/gear-and-fencing.md#68

Guide: - The fence's base offer is 30%, which is **2,250¥**.

> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

Worked example of the unbuilt fencing procedure. Arithmetic checks: 5 × 1,500 = 7,500; 30% = 2,250; +15% = 45% = 3,375; capped at 50% = 3,750. (The HK227 in the pack is priced 1,500¥.)

### street/gear-and-fencing.md#69

Guide: - The team's face wins by 3 successes: +15%, for 45%, or **3,375¥**.

> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

Worked example of the unbuilt fencing procedure. Arithmetic checks: 5 × 1,500 = 7,500; 30% = 2,250; +15% = 45% = 3,375; capped at 50% = 3,750. (The HK227 in the pack is priced 1,500¥.)

### street/gear-and-fencing.md#70

Guide: - Winning by 5 would reach 55%, but the ceiling holds it at **50%**, which is

> "If the team won, the payment price will not rise above 50 percent of the actual value" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238

Searched: `/Finding a Fence|fenceBankroll|fencingFlow|Hustle It Along/` — no matches.

Worked example of the unbuilt fencing procedure. Arithmetic checks: 5 × 1,500 = 7,500; 30% = 2,250; +15% = 45% = 3,375; capped at 50% = 3,750. (The HK227 in the pack is priced 1,500¥.)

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

### street/legality.md#48

Guide: ## What it costs to be caught  *(SR3 p.274)*

> "Category                        Possession         Transport" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Section heading.

### street/legality.md#49

Guide: The **letter** of the code picks a row on the **Local Fines and Punishment (Seattle)** table. The

> "Category                        Possession         Transport" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

### street/legality.md#51

Guide: | **A** Small Blade | 100¥ | 500¥ | 1,000¥ | 2,000¥ / 2 mths | 5,000¥ / 6 mths |

> "(A) Small Blade                    100¥               500¥             1,000¥             2,000¥/2 mths          5,000¥/6 mths" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#52

Guide: | **B** Large Blade | 200¥ | 800¥ | 2,000¥ | 5,000¥ / 4 mths | 10,000¥ / 8 mths |

> "(B) Large Blade                    200¥               800¥             2,000¥             5,000¥/4 mths          10,000¥/8 mths" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#53

Guide: | **C** Blunt Weapon | 150¥ | 650¥ | 1,500¥ | 3,000¥ / 3 mths | 7,000¥ / 8 mths |

> "(C) Blunt Weapon                   150¥               650¥             1,500¥              3,000¥/3 mths          7,000¥/8 mths" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#54

Guide: | **D** Projectile | 300¥ | 1,000¥ | 2,000¥ | 3,000¥ / 4 mths | 5,000¥ / 8 mths |

> "(D) Projectile                     300¥              1,000¥            2,000¥             3,000¥/4 mths          5,000¥/8 mths" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#55

Guide: | **E** Pistol | 500¥ | 1,500¥ | 5,000¥ | 10,000¥ / 1 yr | 10,000¥ / 2 yrs |

> "(E) Pistol                         500¥              1,500¥            5,000¥               10,000¥/1 yr          10,000¥/2 yrs" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#56

Guide: | **F** Rifle | 1,000¥ | 3,000¥ | 8,000¥ | 8,000¥ / 18 mths | 8,000¥ / 3 yrs |

> "(F) Rifle                         1,000¥             3,000¥            8,000¥             8,000¥/18 mths           8,000¥/3 yrs" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#57

Guide: | **G** Automatic Weapon | 5,000¥ | 10,000¥ | 10,000¥ / 6 mths | 10,000¥ / 2 yrs | 10,000¥ / 4 yrs |

> "(G) Automatic Weapon              5,000¥            10,000¥        10,000¥/6 mths          10,000¥/2 yrs          10,000¥/4 yrs" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#58

Guide: | **H** Heavy Weapon | 10,000¥ | 20,000¥ | 20,000¥ / 1 yr | 20,000¥ / 4 yrs | 20,000¥ / 10 yrs |

> "(H) Heavy Weapon                 10,000¥            20,000¥         20,000¥/1 yr           20,000¥/4 yrs         20,000¥/10 yrs" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#59

Guide: | **J** Explosives | 10,000¥ | 40,000¥ | 40,000¥ / 1 yr | 40,000¥ / 4 yrs | 40,000¥ / 10 yrs |

> "(J) Explosives                   10,000¥            40,000¥         40,000¥/1 yr           40,000¥/4 yrs         40,000¥/10 yrs" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#60

Guide: | **K** Military Weapon | 10,000¥ / 6 mths | 10,000¥ / 1 yr | 10,000¥ / 2 yrs | 10,000¥ / 8 yrs | 10,000¥ / 20 yrs |

> "(K) Military Weapon          10,000¥/6 mths       10,000¥/1 yr      10,000¥/2 yrs          10,000¥/8 yrs         10,000¥/20 yrs" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#61

Guide: | **L** Military Armor | 1,200¥ | | | | |

> "(L) Military Armor                1,200¥" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#62

Guide: | **M** Military Ammunition | 3,000¥ | | | | |

> "(M) Military Ammunition           3,000¥" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#63

Guide: | **N** Class A Cyberware | 5,000¥ / 3 yrs | | | | |

> "(N) Class A Cyberware          5,000¥/3 yrs" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#64

Guide: | **Q** Class B Cyberware | 15,000¥ | | | | |

> "(Q) Class B Cyberware            15,000¥" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#65

Guide: | **R** Class C Cyberware | 15,000¥ / 3 yrs | | | | |

> "(R) Class C Cyberware         15,000¥/3 yrs" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#66

Guide: | **S** Class D Matrix | 8,000¥ / 2 yrs | | | | |

> "(S) Class D Matrix             8,000¥/2 yrs" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#67

Guide: | **T** Class E Magic | 10,000¥ / 1 yr | | | | |

> "(T) Class E Magic             10,000¥/1 yr" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#68

Guide: | **U** Class A Equipment | 2,000¥ | | | | |

> "(U) Class A Equipment             2,000¥" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#69

Guide: | **V** Class B Equipment | 4,000¥ | | | | |

> "(V) Class B Equipment             4,000¥" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#70

Guide: | **W** Class C Equipment | 8,000¥ / 2 yrs | | | | |

> "(W) Class C Equipment          8,000¥/2 yrs" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#71

Guide: | **X** Class A Controlled | 500¥ / 1 mth | | | | |

> "(X) Class A Controlled         500¥/1 mth" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#72

Guide: | **Y** Class B Controlled | 2,000¥ / 1 mth | | | | |

> "(Y) Class B Controlled        2,000¥/1 mth" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#73

Guide: | **Z** Class C Controlled | federal | | | | |

> "(Z) Class C Controlled            federal" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

Row checked against the printed table: every figure agrees with the guide.

### street/legality.md#74

Guide: *Notes printed under the table:* Class A cyberware or equipment is of a paralegal nature; Class B

> "Class D Matrix Tech refers to all unregistered cyberdecks and software." — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Small Blade|finesTable|FINES_TABLE|fineFor/` — no matches.

### street/sins.md#4

Guide: {: .fixed }

> "Availability Rating/24 hours Rating/72 hours Rating/14 days Rating/30 days Street Index 1 1 1 1" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239
> "The actual numbers that compose a SIN are generated by a complex formula from several pieces of personal data" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.238
> "If using a fake ID (see p. 239) to purchase a permit, the ID must beat a Rating 6 verification system in an Opposed Test" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

Composite errata callout. Checked against the book: a forged credstick's price is Rating × Rating × 1,000¥ at ratings 1-4 (p.239) and rises after that; SIN numbers are generated from personal data (p.238); Force 3+ magic is regulated with permits (MitS p.11); Class E Magic covers unregistered spells, spirits and foci (p.274); permits need a valid SIN and a fake must beat a Rating 6 system (p.274). The '30-40% of the population is SINless' claim is an absence claim I did not search for. None of this is modelled in the system.

### street/sins.md#22

Guide: | Standard | 1–5,000¥ | Passcode |

> "ID Required Passcode Fingerprint Voiceprint Retinal Scan Cellular scan" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

Credsticks (transaction limits and the ID each needs) are not modelled; the system only has a nuyen number.

### street/sins.md#23

Guide: | Silver | 1–20,000¥ | Fingerprint |

> "ID Required Passcode Fingerprint Voiceprint Retinal Scan Cellular scan" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

Credsticks (transaction limits and the ID each needs) are not modelled; the system only has a nuyen number.

### street/sins.md#24

Guide: | Gold | 1–200,000¥ | Voiceprint |

> "ID Required Passcode Fingerprint Voiceprint Retinal Scan Cellular scan" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

Credsticks (transaction limits and the ID each needs) are not modelled; the system only has a nuyen number.

### street/sins.md#25

Guide: | Platinum | 1–1,000,000¥ | Retinal scan |

> "ID Required Passcode Fingerprint Voiceprint Retinal Scan Cellular scan" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

Credsticks (transaction limits and the ID each needs) are not modelled; the system only has a nuyen number.

### street/sins.md#26

Guide: | Ebony | Unlimited | Cellular scan |

> "ID Required Passcode Fingerprint Voiceprint Retinal Scan Cellular scan" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

Credsticks (transaction limits and the ID each needs) are not modelled; the system only has a nuyen number.

### street/sins.md#27

Guide: A **certified credstick** is registered to no one. It's worth what's loaded

> "Similar to a cash or bearer bond, a certified credstick is not registered to a specific person" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

### street/sins.md#29

Guide: ## Fake IDs: forging credsticks  *(SR3 p.239)*

> "half the cost of creating the credstick must be paid to the fixer in advance" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

### street/sins.md#30

Guide: Faking an identity means inserting a believable credit history into

> "half the cost of creating the credstick must be paid to the fixer in advance" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

### street/sins.md#31

Guide: ### Creating a Credstick Table  *(SR3 p.239)*

> "Availability Rating/24 hours Rating/72 hours Rating/14 days Rating/30 days Street Index 1 1 1 1" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239
> "At least Stick Rating 1-4 5-8 9-12 13+" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

The Creating a Credstick Table (1-4: Rating × Rating × 1,000¥, Rating/24 hours; 5-8: Rating × 5,000¥, /72 hours; 9-12: Rating × 10,000¥, /14 days; 13+: Rating × 50,000¥, /30 days; Street Index 1) has no counterpart. The example arithmetic checks: 4×4×1,000 = 16,000; 6×5,000 = 30,000; 10×10,000 = 100,000.

### street/sins.md#33

Guide: | 1–4 | Rating × Rating × 1,000¥ | Rating / 24 hours | 1 |

> "Availability Rating/24 hours Rating/72 hours Rating/14 days Rating/30 days Street Index 1 1 1 1" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239
> "At least Stick Rating 1-4 5-8 9-12 13+" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

The Creating a Credstick Table (1-4: Rating × Rating × 1,000¥, Rating/24 hours; 5-8: Rating × 5,000¥, /72 hours; 9-12: Rating × 10,000¥, /14 days; 13+: Rating × 50,000¥, /30 days; Street Index 1) has no counterpart. The example arithmetic checks: 4×4×1,000 = 16,000; 6×5,000 = 30,000; 10×10,000 = 100,000.

### street/sins.md#34

Guide: | 5–8 | Rating × 5,000¥ | Rating / 72 hours | 1 |

> "Availability Rating/24 hours Rating/72 hours Rating/14 days Rating/30 days Street Index 1 1 1 1" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239
> "At least Stick Rating 1-4 5-8 9-12 13+" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

The Creating a Credstick Table (1-4: Rating × Rating × 1,000¥, Rating/24 hours; 5-8: Rating × 5,000¥, /72 hours; 9-12: Rating × 10,000¥, /14 days; 13+: Rating × 50,000¥, /30 days; Street Index 1) has no counterpart. The example arithmetic checks: 4×4×1,000 = 16,000; 6×5,000 = 30,000; 10×10,000 = 100,000.

### street/sins.md#35

Guide: | 9–12 | Rating × 10,000¥ | Rating / 14 days | 1 |

> "Availability Rating/24 hours Rating/72 hours Rating/14 days Rating/30 days Street Index 1 1 1 1" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239
> "At least Stick Rating 1-4 5-8 9-12 13+" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

The Creating a Credstick Table (1-4: Rating × Rating × 1,000¥, Rating/24 hours; 5-8: Rating × 5,000¥, /72 hours; 9-12: Rating × 10,000¥, /14 days; 13+: Rating × 50,000¥, /30 days; Street Index 1) has no counterpart. The example arithmetic checks: 4×4×1,000 = 16,000; 6×5,000 = 30,000; 10×10,000 = 100,000.

### street/sins.md#36

Guide: | 13+ | Rating × 50,000¥ | Rating / 30 days | 1 |

> "Availability Rating/24 hours Rating/72 hours Rating/14 days Rating/30 days Street Index 1 1 1 1" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239
> "At least Stick Rating 1-4 5-8 9-12 13+" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

The Creating a Credstick Table (1-4: Rating × Rating × 1,000¥, Rating/24 hours; 5-8: Rating × 5,000¥, /72 hours; 9-12: Rating × 10,000¥, /14 days; 13+: Rating × 50,000¥, /30 days; Street Index 1) has no counterpart. The example arithmetic checks: 4×4×1,000 = 16,000; 6×5,000 = 30,000; 10×10,000 = 100,000.

### street/sins.md#37

Guide: For example, a Rating 4 ID costs **16,000¥**, a Rating 6 costs **30,000¥**,

> "Availability Rating/24 hours Rating/72 hours Rating/14 days Rating/30 days Street Index 1 1 1 1" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239
> "At least Stick Rating 1-4 5-8 9-12 13+" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

The Creating a Credstick Table (1-4: Rating × Rating × 1,000¥, Rating/24 hours; 5-8: Rating × 5,000¥, /72 hours; 9-12: Rating × 10,000¥, /14 days; 13+: Rating × 50,000¥, /30 days; Street Index 1) has no counterpart. The example arithmetic checks: 4×4×1,000 = 16,000; 6×5,000 = 30,000; 10×10,000 = 100,000.

### street/sins.md#38

Guide: **Using a fake**: make an **Opposed Test** of the stick's rating against

> "pitting their fake credstick's rating against the rating of the verification system. The side achieving the most successes wins" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.239

Searched: `/credstick|criminal SIN|forged (credstick|ID)|fake SIN/` — no matches.

### street/sins.md#39

Guide: ## Permits and licenses  *(SR3 p.273–274)*

> "the character must make an Etiquette Test against the Availability of the item, +2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274
> "The price for a permit to possess is usually 5 percent of the item's price 10 percent for a permit to possess and transport" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274
> "Apply a -2 modifier to the Availability of an item when a character possesses an appropriate permit" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permit (test|cost)|Etiquette[^\n]*permit|possess and transport/` — no matches.

Permits are not modelled (purchasing.mjs states this): no permit test, cost, criminal-SIN exclusion or -2 Availability with a permit.

### street/sins.md#40

Guide: - Gear whose Legality Code includes a **"P"** can be legally permitted.

> "the character must make an Etiquette Test against the Availability of the item, +2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274
> "The price for a permit to possess is usually 5 percent of the item's price 10 percent for a permit to possess and transport" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274
> "Apply a -2 modifier to the Availability of an item when a character possesses an appropriate permit" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permit (test|cost)|Etiquette[^\n]*permit|possess and transport/` — no matches.

Permits are not modelled (purchasing.mjs states this): no permit test, cost, criminal-SIN exclusion or -2 Availability with a permit.

### street/sins.md#41

Guide: - Test **Etiquette against the item's Availability + 2**. The base time is

> "the character must make an Etiquette Test against the Availability of the item, +2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274
> "The price for a permit to possess is usually 5 percent of the item's price 10 percent for a permit to possess and transport" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274
> "Apply a -2 modifier to the Availability of an item when a character possesses an appropriate permit" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permit (test|cost)|Etiquette[^\n]*permit|possess and transport/` — no matches.

Permits are not modelled (purchasing.mjs states this): no permit test, cost, criminal-SIN exclusion or -2 Availability with a permit.

### street/sins.md#42

Guide: - A permit to **possess** usually costs **5%** of the item's price. A permit

> "the character must make an Etiquette Test against the Availability of the item, +2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274
> "The price for a permit to possess is usually 5 percent of the item's price 10 percent for a permit to possess and transport" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274
> "Apply a -2 modifier to the Availability of an item when a character possesses an appropriate permit" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permit (test|cost)|Etiquette[^\n]*permit|possess and transport/` — no matches.

Permits are not modelled (purchasing.mjs states this): no permit test, cost, criminal-SIN exclusion or -2 Availability with a permit.

### street/sins.md#43

Guide: - **Criminal-SIN holders and the SINless can't get permits.** Applying with

> "the character must make an Etiquette Test against the Availability of the item, +2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274
> "The price for a permit to possess is usually 5 percent of the item's price 10 percent for a permit to possess and transport" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274
> "Apply a -2 modifier to the Availability of an item when a character possesses an appropriate permit" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permit (test|cost)|Etiquette[^\n]*permit|possess and transport/` — no matches.

Permits are not modelled (purchasing.mjs states this): no permit test, cost, criminal-SIN exclusion or -2 Availability with a permit.

### street/sins.md#44

Guide: - Holding the right permit gives **−2 to the item's Availability** when

> "the character must make an Etiquette Test against the Availability of the item, +2" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274
> "The price for a permit to possess is usually 5 percent of the item's price 10 percent for a permit to possess and transport" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274
> "Apply a -2 modifier to the Availability of an item when a character possesses an appropriate permit" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/permit (test|cost)|Etiquette[^\n]*permit|possess and transport/` — no matches.

Permits are not modelled (purchasing.mjs states this): no permit test, cost, criminal-SIN exclusion or -2 Availability with a permit.

### street/sins.md#47

Guide: - On the Local Fines and Punishment Table, **(T) Class E Magic** covers

> "Class E Magic refers to unregistered spells, spirits, and foci" — Shadowrun 3e - Core Rules {FAN25000}.pdf, printed p.274

Searched: `/Class E Magic|\bFines\b|Punishment Table/` — no matches.


## Could not be verified (419)

- **gear/ammunition.md#357** — The cited SR3 p.250 prints only the damage (verified). The Fugu-5 and Fugu-6 street prices (10,000¥ and 20,000¥ a dose) are on p.251, with no price for Fugu-8, and no availability, conceal or dart weight is printed for any of them in the core book (searched the core text for fugu, narcoject, gamma, scopolamine). Pack: damage 3D, conceal 8, weight 0.01, avail 4/72hrs, cost 10,020¥.
- **gear/ammunition.md#358** — The cited SR3 p.250 prints only the damage (verified). The Fugu-5 and Fugu-6 street prices (10,000¥ and 20,000¥ a dose) are on p.251, with no price for Fugu-8, and no availability, conceal or dart weight is printed for any of them in the core book (searched the core text for fugu, narcoject, gamma, scopolamine). Pack: damage 6D, conceal 8, weight 0.01, avail 5/1week, cost 20,020¥.
- **gear/ammunition.md#359** — The cited SR3 p.250 prints only the damage (verified). The Fugu-5 and Fugu-6 street prices (10,000¥ and 20,000¥ a dose) are on p.251, with no price for Fugu-8, and no availability, conceal or dart weight is printed for any of them in the core book (searched the core text for fugu, narcoject, gamma, scopolamine). Pack: damage 8D, conceal 8, weight 0.01, avail 8/2weeks, cost 30,020¥.
- **gear/ammunition.md#360** — The cited SR3 p.250 prints only the damage (verified). The Fugu-5 and Fugu-6 street prices (10,000¥ and 20,000¥ a dose) are on p.251, with no price for Fugu-8, and no availability, conceal or dart weight is printed for any of them in the core book (searched the core text for fugu, narcoject, gamma, scopolamine). Pack: damage 10D stun, conceal 8, weight 0.01, avail 8/2weeks, cost 320¥.
- **gear/ammunition.md#364** — The cited SR3 p.250 prints only the damage (verified). The Fugu-5 and Fugu-6 street prices (10,000¥ and 20,000¥ a dose) are on p.251, with no price for Fugu-8, and no availability, conceal or dart weight is printed for any of them in the core book (searched the core text for fugu, narcoject, gamma, scopolamine). Pack: damage 6D stun, conceal 8, weight 0.01, avail 4/48hrs, cost 170¥.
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
- **gear/general-gear.md#229** — SR3 p.239 prices only the creation of a forged credstick (Rating x Rating x 1,000, Rating/24 hours); the Credstick Table lists transaction amounts and ID required for this type but no cost or availability, so the pack's 1,000 and 1/24hrs (the forged Rating 1 figure) cannot be confirmed for it.
- **gear/general-gear.md#248** — SR3 p.239 prices only the creation of a forged credstick (Rating x Rating x 1,000, Rating/24 hours); the Credstick Table lists transaction amounts and ID required for this type but no cost or availability, so the pack's 1,000 and 1/24hrs (the forged Rating 1 figure) cannot be confirmed for it.
- **gear/general-gear.md#287** — Virtual Instructor Chip: availability is "Ratings Total/72 hrs" and cost Mp x 100 (SR3 p.296, read on the page image); both depend on the ratings of the skills the chip carries, which the generic Gen./Spec. rows do not state, so the pack's 2/72hrs and 600 / 500 (6 / 5 Mp) cannot be derived from the book.
- **gear/general-gear.md#288** — Virtual Instructor Chip: availability is "Ratings Total/72 hrs" and cost Mp x 100 (SR3 p.296, read on the page image); both depend on the ratings of the skills the chip carries, which the generic Gen./Spec. rows do not state, so the pack's 2/72hrs and 600 / 500 (6 / 5 Mp) cannot be derived from the book.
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
- **rules/vehicles.md#52** — Books differ; ruled. SR3 p.311 prints Cost 331,000¥; Rigger 3 Revised prints the DocWagon Osprey II at 935,000¥ (read by the maintainer, 2026-10-18; the OCR text garbles it as "93S.000¥", so it cannot be quoted as evidence here). The maintainer ruled the Rigger 3 figure: the pack's 935,000¥ stays.
- **rules/vehicles.md#60** — Books differ; ruled. The maintainer, 2026-10-18: use Rigger 3 Revised's numbers, which the pack already carries. SR3 p.306 says rigger adaptation costs 2,500¥; Rigger 3 Revised printed p.130 (PDF 132, read from the page image — the OCR is too garbled to quote) gives "Parts Cost: 2,800¥", the pack's figure. Nothing in scripts/ reads the item (a VCR rigger can rig any vehicle; see TODO 231).
- **rules/vehicles.md#74** — Books differ; ruled. The maintainer, 2026-10-18: use Rigger 3 Revised's numbers, which the pack already carries. SR3 p.312 prints Small Turret CF 7; Rigger 3 Revised printed p.141 (PDF 143, page image) prints Design Specifications CF 7 and Customization Specifications CF 8 — the pack's 8 is the customisation figure, for fitting a turret to an existing vehicle.
- **rules/vehicles.md#75** — Books differ; ruled. The maintainer, 2026-10-18: use Rigger 3 Revised's numbers, which the pack already carries. SR3 p.312 prints Mini-turret CF 6; Rigger 3 Revised printed p.141 (PDF 143, page image): Design Specifications CF 6, Customization Specifications CF 7 — the pack's 7.
- **rules/weapons.md#18** — The book never says which skill governs a machine pistol: SR3 p.86 gives Submachine Guns "lightweight semi-automatic and automatic guns fired from the shoulder or hip" and Pistols "all types of hand-held firearms", and p.278 lists the Ceska Black Scorpion under PISTOLS (Machine Pistols) while describing it as combining "light pistol concealability and submachine gun rates of fire". The code maps MaPist to Submachine Guns (SR3EItem.WEAPON_SKILL_MAP). Neither reading is the book's; the maintainer's call.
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

## Matches (3550)

Each carries its quote and code location in the ledger; not repeated here.

