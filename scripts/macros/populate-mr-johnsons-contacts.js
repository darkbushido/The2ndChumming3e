// ════════════════════════════════════════════════════════════════════════════
//  SR3E — Mr. Johnson's Little Black Book: Contacts Compendium Populator
//  Source: Shadowrun Mr Johnson's Little Black Book, pp.38-67 ("It's Who You
//  Know: Contacts"). Name, race, stats, skills and gear only — no flavor text,
//  descriptions or Hooks are reproduced (those are the book's IP; buy the PDF).
//
//  Paste into a Foundry macro (Type: Script) and run once.
//  Requires a full Foundry restart after updating system.json so that
//  the "Mr. Johnson's Contacts" compendium pack is registered.
//
//  Data-entry notes:
//  - Attribute bases are set to the character's EFFECTIVE (cyberware-boosted)
//    printed value where the book shows a parenthetical, e.g. "4(6)" -> base 6.
//    Cyberware/bioware essence/bio-index cost is consolidated onto a single
//    item per character (named after everything they carry) sized so the
//    derived Essence matches the book's printed E column exactly.
//  - Reaction/Initiative are left to the system's own derivation (Reaction =
//    floor((QUI+INT)/2), +1d6 base) EXCEPT where the book names an explicit,
//    well-defined SR3 reflex booster (Wired Reflexes N: +N Reaction/+N dice;
//    Boosted Reflexes N: +N dice only) — those are set via reactionBonus/
//    diceBonus to match RAW. Bespoke/unclear Reaction jumps are not hand-tuned.
//  - "Karma" from the book's Dice Pools line maps to karmaPool (SR3 Karma Pool
//    dice, not lifetime Karma — totalKarma/karma are unknown and left at 0).
//  - The book's "PR" (Professional/Connection Rating) column now has a system
//    field -- `professionalRating`, added 2026-09-01 for TODO 83. It is written
//    there AND kept verbatim in the notes cite, so the note stays a faithful
//    transcription of the book's line.
//  - Spells are recorded by name with the printed Force rating in the item
//    name (e.g. "Powerbolt (F4)"); type/range/drain aren't in the source and
//    are left blank rather than guessed.
//  - Most Gear-line items (weapons, vehicles, electronics) are recorded as
//    generic gear() entries rather than statted firearm/melee/armor items,
//    since the book doesn't give damage codes for them and fabricating SR3
//    canon stats risked errors; only items with an explicit bracket rating in
//    the text ("[7/6]" armor, "[Rating N]" gear) are parsed into typed items.
// ════════════════════════════════════════════════════════════════════════════

const PACK_ID = 'The2ndChumming3e.sr3e-mr-johnsons-contacts';
const SOURCE  = "Mr. Johnson's Little Black Book";

function cite(page, pr, karma) {
  const bits = [`${SOURCE}, p.${page}.`];
  if (pr != null)    bits.push(`PR ${pr}.`);
  if (karma != null) bits.push(`Karma Pool ${karma}.`);
  return `<p>${bits.join(' ')}</p>`;
}

/** Skill categories the sheet buckets as "Active" — see SR3E.skillTypeForCategory / config.js. */
const _ACTIVE_SKILL_CATS = new Set([
  'Combat skills', 'Build/Repair skills', 'Magical skills', 'Physical skills',
  'Social skills', 'Technical skills', 'Vehicle skills',
]);

/**
 * Resolve the real SR3ESkills category for a skill name + tier via the live config
 * (game.sr3e.SR3E.skills). A bare 'active'/'knowledge'/'language' string doesn't match
 * any real category name, so the sheet's category-based Active/Knowledge/Language
 * grouping (SR3EActorSheet._skillType) fell through to "knowledge" for everything —
 * this is why every skill in the compendium showed up in the same bucket.
 */
function _resolveSkillCategory(name, tier) {
  if (tier === 'language') return 'Language';
  const allCats  = game.sr3e?.SR3E?.skills ?? {};
  const bareName = name.replace(/\s*B\/R\s*$/i, '').trim();
  const tierCats = Object.keys(allCats).filter(cat =>
    tier === 'active' ? _ACTIVE_SKILL_CATS.has(cat) : !_ACTIVE_SKILL_CATS.has(cat) && cat !== 'Language'
  );
  for (const cat of tierCats) {
    const list = (allCats[cat] ?? []).map(s => s.name);
    if (list.includes(name) || list.includes(bareName)) return cat;
  }
  // No exact match (bracketed placeholders, homebrew names, B/R variants, etc.) —
  // fall back to a same-tier bucket so it still groups correctly.
  return tier === 'active' ? 'Combat skills' : 'Street knowledge';
}

/**
 * ⚠ **The `specialisation` argument is the BOOK'S PRINTED TEXT**, e.g. `'Magic 6'` or
 * `'Decking 8, Hardware 9'` — a name plus a rating, sometimes several. It is parsed here rather
 * than at 131 call sites, so the calls keep reading like the page they were copied from.
 *
 * ⚠ **Until 2026-09-01 it was stored RAW.** `SkillData.migrateData` then converted the whole
 * string into one specialisation named `"Decking 8, Hardware 9"` at the chargen gap of level 2
 * — right for 55 of the 131 and wrong for 45, and displaying a number stuck on every name. See
 * TODO 88.
 *
 * ⚠ **`level` is the BONUS over the base**, so it is derived (`printed − base`), never
 * defaulted. A gap above 2 is a character who spent karma, not an error.
 */
function skill(name, rating, linkedAttribute, tier = 'active', specialisation = '') {
  const category = _resolveSkillCategory(name, tier);
  return {
    name, type: 'skill',
    system: {
      skillName: name, rating, linkedAttribute, category, skillType: tier,
      // Kept for provenance — it is the book's line, and the array is derived from it.
      specialisation,
      specialisations: specialisation ? _parseSpecs(specialisation, rating) : [],
    },
  };
}

/**
 * `'Decking 8, Hardware 9'` + base 5 → `[{name:'Decking',level:3},{name:'Hardware',level:4}]`
 *
 * ⚠ Mirrors `parseSpecialisations` in `scripts/data/skill-rules.mjs`. It is duplicated here
 * ON PURPOSE: this file is pasted into a Foundry macro window as standalone text and cannot
 * import anything. If one changes, change both — the shared copy is the one under test.
 */
function _parseSpecs(text, base) {
  const b = Number(base) || 0;
  return String(text ?? '').split(',').map(x => x.trim()).filter(Boolean).map(part => {
    const m = /^(.*?)\s+(\d+)$/.exec(part);
    if (!m) return { name: part, level: 2 };
    const level = Number(m[2]) - b;
    // A specialisation is always better than its base; below 1 means the text was misread.
    return { name: m[1].trim(), level: level >= 1 ? level : 2 };
  });
}

function gear(name, quantity = 1, cost = 0) {
  return { name, type: 'gear', system: { quantity, cost } };
}

function armor(name, ballistic, impact, concealability = '', cost = 0) {
  return { name, type: 'armor', system: { ballistic, impact, concealability, cost } };
}

/** A category the book leaves open: plain gear with a note for the GM (TODO 326). */
function gmNote(name, page, text) {
  return { name, type: 'gear', system: { quantity: 1, cost: 0, description: `<p>GM note (Little Black Book p.${page}): ${text}</p>` } };
}

function ammo(name, cost = 0) {
  return { name, type: 'ammunition', system: { cost } };
}

function cyberware(name, essenceCost, grade = 'Standard', cyberwareCategory = '') {
  return { name, type: 'cyberware', system: { essenceCost, grade, cyberwareCategory } };
}

function bioware(name, bioIndex, grade = 'Standard', biowareCategory = '') {
  return { name, type: 'bioware', system: { bioIndex, grade, biowareCategory } };
}

function spell(name) {
  return { name, type: 'spell', system: {} };
}

function adeptpower(name, hasLevels = false, level = 1) {
  return { name, type: 'adeptpower', system: { powerCost: 0, hasLevels, level } };
}

/** attr(base) — matches the shared attribute schema { base, value } */
function attr(base) { return { base, value: base }; }

/** Wired/Boosted Reflexes shorthand — real SR3 formulas, applied only when explicitly named.
 *
 * ⚠ **Wired Reflexes give +2 Reaction PER LEVEL, not +1** — *"Each level adds +2 to the user's
 * Reaction and gives +1D6 Initiative die"* (SR3 p.300). This returned `reactionBonus: n` under a
 * comment claiming "real SR3 formulas" and so delivered HALF the Reaction.
 *
 * The book proves it on the one record that uses this: **Gunsmith** (p.58) prints
 * `R 4 (6)` and `INIT: 6 + 2D6` on Q4/I4 — an unaugmented Reaction of 4, so Wired 1 is worth
 * +2 Reaction and +1 die exactly. */
function wired(n)   { return { reactionBonus: n * 2, diceBonus: n }; }
function boosted(n) { return { reactionBonus: 0, diceBonus: n }; }
function noBonus()  { return { reactionBonus: 0, diceBonus: 0 }; }

function baseActor(name, page, {
  metatype = 'human', pr = null, karma = null,
  body = 3, quickness = 3, strength = 3, charisma = 3, intelligence = 3, willpower = 3,
  essence = 6, magic = 0, reflex = noBonus(), karmaPool = null,
  grade = 0, metamagic = [],
  magicType = '', magicTradition = '', magicTotem = '',
} = {}) {
  return {
    name,
    type: 'character',
    system: {
      metatype,
      nuyen: 0,
      karma: 0,
      totalKarma: 0,
      /* ⚠ **`karmaPool` DEFAULTED TO 0 AND `??` NEVER FELL THROUGH**, so every one of the 62
       * shipped with an empty Karma Pool while the book's number sat in `notes` as prose.
       * `0` is not nullish, so `0 ?? karma` is 0 — always. The default is `null` now.
       * Fixed 2026-09-01; the shipped pack was repaired by
       * `tools/patch-johnson-contacts.mjs` rather than by re-running this. */
      karmaPool: karmaPool ?? karma ?? 0,
      /* ⚠ The header used to say PR had no equivalent system field. It does now —
       * `professionalRating`, added for TODO 83. The citation still carries it as prose so
       * the note stays a faithful transcription of the book's line. */
      professionalRating: pr ?? 0,
      // Initiate Grade and techniques (MitS; TODO 326) are the actor's own fields, not gear.
      // Only what the printed entry says (TODO 326); blank otherwise.
      magicType, magicTradition, magicTotem,
      initiateGrade: grade,
      metamagic: metamagic.map(([key, area = '']) => ({ key, grade: 0, via: '', area: area && `special:${area}` })),
      notes: cite(page, pr, karma),
      attributes: {
        body: attr(body),
        quickness: attr(quickness),
        strength: attr(strength),
        charisma: attr(charisma),
        intelligence: attr(intelligence),
        willpower: attr(willpower),
        essence: { base: 6, value: essence },
        magic: { base: magic, value: magic },
        reaction: {
          base: 3, value: 3,
          reactionBonus: reflex.reactionBonus, diceBonus: reflex.diceBonus,
          override: false, force: 0,
        },
      },
    },
  };
}

// ── Contacts ────────────────────────────────────────────────────────────────

const CONTACTS = [

  // ── p.38 — Who Watches the Watchmen? ────────────────────────────────────
  {
    ...baseActor('Corporate Security Guard', 38, {
      metatype: 'human', pr: 3, karma: 3,
      body: 5, quickness: 4, strength: 4, charisma: 2, intelligence: 3, willpower: 3,
      essence: 4.15,   // reflex now comes from the Boosted Reflexes 1 item below
      reflex: noBonus(),
    }),
    items: [
      skill('Athletics', 3, 'body'),
      skill('Clubs', 3, 'strength'),
      skill('Computer', 2, 'intelligence'),
      skill('Etiquette', 2, 'charisma', 'active', 'Corporate 3'),
      skill('Interrogation', 3, 'charisma'),
      skill('Leadership', 3, 'charisma'),
      skill('Pistols', 4, 'quickness'),
      skill('Submachine Guns', 2, 'quickness'),
      skill('Unarmed Combat', 4, 'strength'),
      skill('[Corporation] History', 3, 'intelligence', 'knowledge'),
      skill('[Installation] Layout', 3, 'intelligence', 'knowledge'),
      skill('Corporate Law', 2, 'intelligence', 'knowledge'),
      skill('Matrix Games', 3, 'intelligence', 'knowledge'),
      skill('Psychology', 2, 'intelligence', 'knowledge'),
      skill('Security Systems', 3, 'intelligence', 'knowledge'),
      skill('Tactics', 4, 'intelligence', 'knowledge'),
      /* ⚠ The book (p.38) lists Boosted Reflexes 1 FIRST on this contact's Cyberware line
       * and it was missing here — which is why a hand-set diceBonus existed instead.
       * INIT: 3 + 2D6 is reached by the implant alone. */
      cyberware('Boosted Reflexes 1', 0.5),
      cyberware('Headware Radio [Rating 3]', 0),
      cyberware('Smartlink 2', 0),
      cyberware('Subvocal Microphone', 1.85),
      // "7/6 with helmet, 6/4 without" — the suit and its helmet (SR3 p.284).
      armor('Light Security Armor', 6, 4),
      armor('Security Helmet', 1, 2),
      gear('Browning Max-Power'),
      gear('Medkit'),
      gear('Goggles (low-light, thermographic)'),
      gear('Plastic Restraints'),
      gear('Mage Mask'),
      gear('Datajack'),
      gear('Datapad'),
      gear('Passkey (authorized areas of corp facility)'),
    ],
  },
  {
    ...baseActor('Rent-a-Cop', 38, {
      metatype: 'ork', pr: 2, karma: 2,
      body: 7, quickness: 3, strength: 6, charisma: 2, intelligence: 2, willpower: 3,
    }),
    items: [
      skill('Clubs', 3, 'strength'),
      skill('Electronics', 2, 'intelligence'),
      skill('Stealth', 2, 'quickness'),
      skill('Unarmed Combat', 3, 'strength'),
      skill('Police Procedure', 2, 'intelligence', 'knowledge'),
      skill('Security Procedures', 2, 'intelligence', 'knowledge'),
      skill('Security Systems', 2, 'intelligence', 'knowledge'),
      skill('Simporn Trivia', 4, 'intelligence', 'knowledge'),
      armor('Armored Vest', 2, 1),
      gear('Stun Baton'),
      gear('Radio'),
      gear('Large Flashlight'),
      gear('Simsense Player and Chips'),
      gear('Stim Drugs'),
    ],
  },

  // ── p.39 — Who Watches the Watchmen? (cont.) ─────────────────────────────
  {
    ...baseActor('Parasecurity Expert', 39, {
      metatype: 'elf', pr: 3, karma: 4,
      body: 3, quickness: 5, strength: 3, charisma: 6, intelligence: 5, willpower: 5,
      magic: 6,
      magicType: 'Conjurer',   // "an aspected conjurer"
    }),
    items: [
      skill('Athletics', 3, 'body'),
      skill('Biotech', 4, 'intelligence', 'active', 'Paracritters 5'),
      skill('Conjuring', 7, 'willpower'),
      skill('Etiquette', 3, 'charisma', 'active', 'Corporate 4'),
      skill('Instruction', 4, 'charisma', 'active', 'Animals 5'),
      skill('Rifles', 3, 'quickness'),
      skill('Animal Psychology', 6, 'intelligence', 'knowledge'),
      skill('Parazoology', 6, 'intelligence', 'knowledge'),
      skill('Security Procedures', 4, 'intelligence', 'knowledge'),
      skill('Spirits', 5, 'intelligence', 'knowledge'),
      skill('Veterinary Medicine', 4, 'intelligence', 'knowledge'),
      skill('Wards', 5, 'intelligence', 'knowledge'),
      armor('Lined Coat', 4, 2),
      gear('Spirit Focus (Rating 2)'),
      gear('Tranquilizer Rifle'),
    ],
  },
  {
    ...baseActor('Supply Sergeant', 39, {
      metatype: 'dwarf', pr: 3, karma: 3,
      body: 6, quickness: 3, strength: 6, charisma: 4, intelligence: 4, willpower: 4,
      essence: 5.2,
    }),
    items: [
      skill('Assault Rifles', 4, 'quickness'),
      skill('Etiquette', 3, 'charisma', 'active', 'Military 5'),
      skill('Leadership', 3, 'charisma', 'active', 'Military 4'),
      skill('Negotiation', 5, 'charisma', 'active', 'Fast Talk 6'),
      skill('Pistols', 3, 'quickness'),
      skill('Unarmed Combat', 4, 'strength'),
      skill('Black Markets', 5, 'intelligence', 'knowledge'),
      skill('Duty Stations', 3, 'intelligence', 'knowledge', 'His Own 5'),
      skill('Horse Racing', 3, 'intelligence', 'knowledge'),
      skill('Military History', 4, 'intelligence', 'knowledge'),
      skill('Military SOP', 4, 'intelligence', 'knowledge'),
      skill('Military Theory', 3, 'intelligence', 'knowledge'),
      skill('Supply Chain', 5, 'intelligence', 'knowledge'),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Display Link', 0.45),
      cyberware('Headware Memory [150 Mp]', 0.15, 'Standard', 'Headware'),
      gear('Standard-issue Weapon (military branch)'),
    ],
  },

  // ── p.40 — Who Watches the Watchmen? (cont.) ─────────────────────────────
  {
    ...baseActor('Mercenary', 40, {
      metatype: 'human', pr: 3, karma: 4,
      body: 6, quickness: 4, strength: 5, charisma: 4, intelligence: 5, willpower: 4,
      essence: 0.42,
    }),
    items: [
      skill('Athletics', 5, 'body'),
      skill('Assault Rifles', 5, 'quickness'),
      skill('Assault Rifle B/R', 3, 'quickness'),
      skill('Etiquette', 3, 'charisma', 'active', 'Mercenary 5, Street 4'),
      skill('Heavy Weapons', 5, 'strength'),
      skill('Intimidation', 3, 'charisma'),
      skill('Navigation', 3, 'intelligence'),
      skill('Stealth', 4, 'quickness'),
      skill('Unarmed Combat', 5, 'strength'),
      skill('Wilderness Survival', 4, 'willpower'),
      skill('[Relevant Language]', 3, 'intelligence', 'knowledge'),
      skill('Desert Wars', 4, 'intelligence', 'knowledge'),
      skill('Mercenary Groups', 5, 'intelligence', 'knowledge'),
      skill('Mercenary Hotspots', 4, 'intelligence', 'knowledge'),
      skill('Military Procedures', 4, 'intelligence', 'knowledge'),
      skill('Napoleonic Miniatures', 3, 'intelligence', 'knowledge'),
      skill('War History', 5, 'intelligence', 'knowledge'),
      cyberware('Bone Lacing (Plastic)', 0.5, 'Alpha', 'Skeletal'),
      cyberware('Cybereyes', 0, 'Alpha'),
      cyberware('Thermographic', 0, 'Alpha'),
      cyberware('Flare Compensation', 0.1, 'Alpha', 'Sensory'),
      cyberware('Muscle Replacement 2', 2, 'Alpha', 'Muscular'),
      cyberware('Smartlink 2', 0, 'Alpha'),
      cyberware('Wired Reflexes 2', 3, 'Alpha', 'Neural'),
      armor('Armor Jacket', 5, 3),
      gear('Colt M-23'),
      gear('Ingram Valiant'),   // LBB p.40 — was the knowledge skill 'Desert Wars' (TODO 84)
      gear('Survival Knife'),
      gear('Survival Kit'),
      gear('Low-light Goggles'),
    ],
  },
  {
    ...baseActor('Security Rigger', 40, {
      metatype: 'dwarf', pr: 3, karma: 3,
      body: 5, quickness: 4, strength: 3, charisma: 3, intelligence: 5, willpower: 5,
      essence: 0.3,
    }),
    items: [
      skill('Car', 5, 'reaction'),
      skill('Computer', 5, 'intelligence', 'active', 'Hardware 6, Decking 7'),
      skill('Electronics', 6, 'intelligence', 'active', 'Control Systems 8, Diagnostics 7, Security Systems 7'),
      skill('Gunnery', 5, 'intelligence'),
      skill('Launch Weapons', 5, 'intelligence'),
      skill('Pistols', 3, 'quickness'),
      skill('Architecture', 6, 'intelligence', 'knowledge'),
      skill('Chess', 5, 'intelligence', 'knowledge'),
      skill('Power Grids', 6, 'intelligence', 'knowledge'),
      skill('Security Systems', 8, 'intelligence', 'knowledge'),
      skill('Weapon Systems', 5, 'intelligence', 'knowledge'),
      cyberware('Cybereyes', 0),
      cyberware('Flare Compensation', 0.1, 'Standard', 'Sensory'),
      cyberware('Low Light', 0),
      cyberware('Thermographic', 0),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Rigger Control Rig 3', 5.4),
      armor('Armor Jacket', 5, 3),
      gear('Remote Control Deck (Rating 6)'),
      gear('Remote-control Encryption Module (Rating 5)'),
      gear('Rigger Protocol-emulation Module (Rating 5)'),
      gear('Pocket Secretary'),
      gear('Ford Americar'),
      gear('Various Drones'),
      // LBB p.40 prints a second Gear line; both are hers (the maintainer, 2026-11-08) — TODO 84.
      armor('Lined Coat', 4, 2),
      gear('Ares Predator 2'),
      gear('Electronics Kit'),
      gear('Palmtop Computer'),
      gear('Renraku Kraftwerk-8'),
    ],
  },

  // ── p.41 — The Show Must Go On ───────────────────────────────────────────
  {
    ...baseActor('Sleazy Tabloid Reporter', 41, {
      metatype: 'human', pr: 2, karma: 2,
      body: 2, quickness: 4, strength: 2, charisma: 4, intelligence: 4, willpower: 4,
      essence: 4.2,
    }),
    items: [
      skill('Computer', 3, 'intelligence'),
      skill('Negotiation', 5, 'charisma', 'active', 'Bargain 6'),
      skill('Etiquette', 3, 'charisma', 'active', 'Entertainment 4'),
      skill('Interrogation', 5, 'charisma'),
      skill('Stealth', 3, 'quickness', 'active', 'Alertness 4, Sneaking 4'),
      skill('Celebrities', 6, 'intelligence', 'knowledge'),
      skill('Current Events', 3, 'intelligence', 'knowledge'),
      skill('Entertainment Society', 4, 'intelligence', 'knowledge'),
      skill('News Industry', 5, 'intelligence', 'knowledge'),
      skill('Recreational Drugs', 3, 'intelligence', 'knowledge'),
      skill('Reporting', 4, 'intelligence', 'knowledge'),
      skill('Urban Legends', 4, 'intelligence', 'knowledge'),
      cyberware('Cyberears', 0),
      cyberware('Hearing Amplification', 0),
      cyberware('Recorder', 0),
      cyberware('Cybereyes', 0),
      cyberware('Low Light', 0),
      cyberware('Opticam', 1.3),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Headware Memory [300 Mp]', 0.3, 'Standard', 'Headware'),
      armor('Lined Coat', 4, 2),
      gear('Tiffani Needler'),
      gear('Wristphone'),
      gear('Shotgun Microphone [Rating 4]'),
      gear('Dataline Tap [Rating 5]'),
      gear('Tracking Signal and Locator [Rating 4]'),
      gear('Micro-camcorder [Rating 4]'),
      gear('Sony HB500 Portacam'),   // LBB p.41 — TODO 84
      gear('Pocket Secretary'),
      gear('Nissan Jackrabbit'),
    ],
  },
  {
    ...baseActor('Earnest Muckraker', 42, {
      metatype: 'human', pr: 3, karma: 3,
      body: 2, quickness: 4, strength: 2, charisma: 4, intelligence: 5, willpower: 4,
      essence: 3.85,
    }),
    items: [
      skill('Car', 3, 'reaction'),
      skill('Computer', 4, 'intelligence'),
      skill('Disguise', 4, 'intelligence'),
      skill('Etiquette', 3, 'charisma', 'active', 'Corporate 4, Street 4'),
      skill('Interrogation', 4, 'charisma', 'active', 'Verbal 5'),
      skill('Stealth', 3, 'quickness', 'active', 'Alertness 4'),
      skill('Unarmed Combat', 3, 'strength'),
      skill('Corporate Politics', 3, 'intelligence', 'knowledge'),
      skill('Current Events', 5, 'intelligence', 'knowledge'),
      skill('Journalism', 5, 'intelligence', 'knowledge'),
      skill('Noir Ebooks', 4, 'intelligence', 'knowledge'),
      skill('Political Leaders', 3, 'intelligence', 'knowledge'),
      skill('Reporting', 4, 'intelligence', 'knowledge'),
      cyberware('Cybereyes', 0),
      cyberware('Electronic Vision Magnification 3', 0),
      cyberware('Opticam', 0),
      cyberware('Data Compactor 2', 0),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Headware Memory [300 Mp]', 0.3, 'Standard', 'Headware'),
      cyberware('Voice Modulator', 1.65),
      cyberware('Cyberears', 0),
      cyberware('Hearing Amplification', 0),
      cyberware('Recorder', 0),
      cyberware('Select Sound Filter', 0),
      gear('Sony Cybercam'),
      gear('Shotgun Microphone [Rating 4]'),
      gear('Micro-recorder [Rating 5]'),
      gear('Pocket Secretary'),
      gear('Several False IDs'),
      gear('Disguise Kit'),
      gear('Micro-transceiver [Rating 3]'),
      gear('Binoculars'),
      gear('Renault-Fiat Eurovan'),
    ],
  },

  // ── p.42 — The Show Must Go On (cont.) ───────────────────────────────────
  {
    ...baseActor('Trid Pirate', 42, {
      essence: 3, metatype: 'dwarf', pr: 3, karma: 2,
      body: 3, quickness: 4, strength: 5, charisma: 5, intelligence: 5, willpower: 5,
    }),
    items: [
      skill('Car', 4, 'reaction'),
      skill('Computer', 4, 'intelligence', 'active', 'Hardware 5'),
      skill('Electronics', 5, 'intelligence'),
      skill('Electronics B/R', 5, 'intelligence'),
      skill('Etiquette', 3, 'charisma', 'active', 'Media 5, Street 4'),
      skill('Negotiation', 3, 'charisma'),
      skill('Stealth', 4, 'quickness', 'active', 'Theft 5'),
      skill('Communications Systems', 6, 'intelligence', 'knowledge'),
      skill('News Networks', 4, 'intelligence', 'knowledge'),
      skill('Reporting', 4, 'intelligence', 'knowledge'),
      skill('Rumor Mill', 4, 'intelligence', 'knowledge'),
      skill('Trideography', 4, 'intelligence', 'knowledge'),
      skill('Zombie Sims', 4, 'intelligence', 'knowledge'),
      cyberware('Commlink 4', 0),
      cyberware('Obvious Cyberarm', 0),   // the book: "Cyberarm with electronics tools"
      cyberware('Cybereyes', 0),
      cyberware('Display Link', 0),
      cyberware('Image Link', 0),
      cyberware('Opticam', 0),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Headware Memory [150 Mp]', 0.15, 'Standard', 'Headware'),
      cyberware('Headware Telephone', 0),
      gear('CMT Avatar (with vidlink display)'),
      gear('Electronic Shop'),
      gear('Trideo Camera'),
      gear('Duplication Equipment'),
      gear('Trideo Editing Setup'),
      gear('Land Rover Model 2046 (van configuration)'),
    ],
  },
  {
    ...baseActor('Club Owner', 42, {
      metatype: 'troll', pr: 2, karma: 3,
      body: 8, quickness: 2, strength: 7, charisma: 4, intelligence: 3, willpower: 3,
      essence: 6,
    }),
    items: [
      skill('Etiquette', 2, 'charisma', 'active', 'Entertainment 4'),
      skill('Negotiation', 4, 'charisma', 'active', 'Bargaining 6'),
      skill('Pistols', 2, 'quickness'),
      skill('Unarmed Combat', 3, 'strength'),
      skill('Club Scene', 6, 'intelligence', 'knowledge'),
      skill('Entertainment Law', 3, 'intelligence', 'knowledge'),
      skill('Lingerie', 3, 'intelligence', 'knowledge'),
      skill('Local Entertainers', 4, 'intelligence', 'knowledge'),
      skill('Talent Evaluation', 6, 'intelligence', 'knowledge'),
      gear('Ares Viper'),
      gear('Tres Chic Clothing'),
      gear('Wristphone'),
      gear('Pocket Secretary (contact info for city entertainers)'),
      gear('Simsense Player'),   // LBB p.42 — TODO 84
      gear('Eurocar Westwind'),
    ],
  },

  // ── p.43 — The Show Must Go On (cont.) ───────────────────────────────────
  {
    ...baseActor('Club Hopper', 43, {
      metatype: 'human', pr: 1, karma: 1,
      body: 2, quickness: 4, strength: 2, charisma: 5, intelligence: 3, willpower: 3,
      essence: 5.8,
    }),
    items: [
      skill('Athletics', 3, 'body', 'active', 'Dancing 5'),
      skill('Etiquette', 2, 'charisma', 'active', 'Corporate 3, Club 5'),
      skill('Unarmed Combat', 1, 'strength'),
      skill('Accounting (or other appropriate professional skill)', 3, 'intelligence', 'knowledge'),
      skill('Celebrity Gossip', 6, 'intelligence', 'knowledge'),
      skill('Club Drugs', 3, 'intelligence', 'knowledge'),
      skill('Local Club Circuit', 6, 'intelligence', 'knowledge'),
      skill('Local Music Scene', 5, 'intelligence', 'knowledge'),
      cyberware('Cosmetic Cybereyes', 0.2),
      gear('Tres Chic Knockoff Clothing'),
      gear('Simsense Player'),
      gear('Autograph Book'),
      gear('Club Drugs of Choice'),
    ],
  },
  {
    ...baseActor('Simsense Star', 43, {
      metatype: 'elf', pr: 1, karma: 2,
      body: 3, quickness: 5, strength: 3, charisma: 8, intelligence: 4, willpower: 3,
      essence: 3.4,
    }),
    items: [
      skill('Athletics', 3, 'body'),
      skill('Etiquette', 5, 'charisma', 'active', 'Entertainment 7'),
      skill('Negotiation', 2, 'charisma', 'active', 'Bargain 4'),
      skill('Acting', 5, 'intelligence', 'knowledge'),
      skill('Celebrities', 5, 'intelligence', 'knowledge'),
      skill('Dancing', 4, 'intelligence', 'knowledge'),
      skill('Entertainment Law', 2, 'intelligence', 'knowledge'),
      skill('Show Dog Breeding', 4, 'intelligence', 'knowledge'),
      skill('Simsense Production', 3, 'intelligence', 'knowledge'),
      cyberware('Cosmetic Cybereyes', 0),
      cyberware('Simlink 8', 0),
      cyberware('Simrig', 2.6),
      bioware('Clean Metabolism', 0),
      bioware('Dietware', 0.4),
      gear('Tres Chic Clothing'),
      gear('Saab Dynamit'),
    ],
  },

  // ── p.44 — By Any Means Necessary ────────────────────────────────────────
  {
    ...baseActor('Ork Nation Organizer', 44, {
      metatype: 'ork', pr: 3, karma: 3,
      body: 7, quickness: 3, strength: 6, charisma: 3, intelligence: 3, willpower: 3,
      essence: 6,
    }),
    items: [
      skill('Athletics', 3, 'body'),
      skill('Car', 3, 'reaction'),
      skill('Clubs', 5, 'strength'),
      skill('Demolitions', 3, 'intelligence'),
      skill('Leadership', 4, 'charisma'),
      skill('Negotiation', 3, 'charisma'),
      skill('Pistols', 2, 'quickness'),
      skill('Unarmed Combat', 5, 'strength'),
      skill('Civil Disobedience', 5, 'intelligence', 'knowledge'),
      skill('Civil Rights Movements', 5, 'intelligence', 'knowledge'),
      skill('Classical Music', 4, 'intelligence', 'knowledge'),
      skill('Discrimination Law', 2, 'intelligence', 'knowledge'),
      skill('Ork History', 5, 'intelligence', 'knowledge'),
      armor('Lined Coat', 4, 2),
      gear('Ares Crusader'),
      gear('Stun Baton'),
      gear('Pocket Secretary'),
      gear('Micro-transceiver [Rating 4]'),
    ],
  },
  {
    ...baseActor('Upright Humanis Member', 44, {
      metatype: 'human', pr: 2, karma: 2,
      body: 3, quickness: 3, strength: 3, charisma: 4, intelligence: 5, willpower: 4,
      essence: 5.3,
    }),
    items: [
      skill('Computer', 2, 'intelligence'),
      skill('Etiquette', 3, 'charisma', 'active', 'Corporate 4, Political 5, Street 4'),
      skill('Leadership', 4, 'charisma', 'active', 'Political 5'),
      skill('Negotiation', 4, 'charisma'),
      skill('[Relevant Occupational Skill]', 4, 'intelligence', 'knowledge'),
      skill('Biology', 2, 'intelligence', 'knowledge'),
      skill('Conspiracies', 3, 'intelligence', 'knowledge'),
      skill('Fundraising', 4, 'intelligence', 'knowledge'),
      skill('History', 5, 'intelligence', 'knowledge'),
      skill('Law', 4, 'intelligence', 'knowledge'),
      skill('Local Politics', 5, 'intelligence', 'knowledge'),
      skill('Political Groups', 4, 'intelligence', 'knowledge'),
      skill('Talk News Trids', 4, 'intelligence', 'knowledge'),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Headware Memory [150 Mp]', 0.15, 'Standard', 'Headware'),
      cyberware('(Essence Adjustment)', 0.35),
      gear('Morrisey Élan'),
      gear('Wristphone'),
      gear('Pocket Secretary'),
      gear('Ford Americar'),
    ],
  },

  // ── p.45 — By Any Means Necessary (cont.) ────────────────────────────────
  {
    ...baseActor('Terra First! Activist', 45, {
      metatype: 'elf', pr: 3, karma: 2,
      body: 4, quickness: 5, strength: 4, charisma: 5, intelligence: 4, willpower: 3,
    }),
    items: [
      skill('Athletics', 3, 'body'),
      skill('Bike', 3, 'reaction'),
      skill('Demolitions', 3, 'intelligence'),
      skill('Stealth', 4, 'quickness', 'active', 'Sneaking 6'),
      skill('Unarmed Combat', 2, 'strength'),
      skill('Chemistry', 4, 'intelligence', 'knowledge'),
      skill('Ecology', 6, 'intelligence', 'knowledge'),
      skill('Environmental Law', 5, 'intelligence', 'knowledge'),
      skill('Megacorporations', 3, 'intelligence', 'knowledge'),
      skill('Nature Trails', 4, 'intelligence', 'knowledge'),
      skill('Public Relations', 4, 'intelligence', 'knowledge'),
      gear('Propaganda Flyers and Ecological Literature Chips'),
      gear('Pocket Secretary'),
      gear('Simsense Player'),
      gear('Dodge Scoot'),
    ],
  },
  {
    ...baseActor('Terrorist', 46, {
      metatype: 'human', pr: 4, karma: 2,
      body: 5, quickness: 4, strength: 5, charisma: 3, intelligence: 3, willpower: 2,
      essence: 4.5,
    }),
    items: [
      skill('Assault Rifles', 6, 'quickness'),
      skill('Car', 4, 'reaction'),
      skill('Computer', 5, 'intelligence'),
      skill('Demolitions', 5, 'intelligence'),
      skill('Fixed-Wing Aircraft', 4, 'reaction'),
      skill('Launch Weapons', 5, 'intelligence'),
      skill('Stealth', 6, 'quickness'),
      skill('Unarmed Combat', 6, 'strength'),
      skill('[Relevant Cause]', 6, 'intelligence', 'knowledge'),
      skill('Chemistry', 4, 'intelligence', 'knowledge'),
      skill('History', 3, 'intelligence', 'knowledge'),
      skill('Local Area', 6, 'intelligence', 'knowledge'),
      skill('Megacorps', 4, 'intelligence', 'knowledge'),
      skill('Terrorist Groups', 5, 'intelligence', 'knowledge'),
      cyberware('Boosted Reflexes 1', 0.5, 'Standard', 'Neural'),
      cyberware('Cybereyes', 0),
      cyberware('Flare Compensation', 0.1, 'Standard', 'Sensory'),
      cyberware('Opticam', 0),
      cyberware('Thermographic', 0),
      cyberware('Smartlink 2', 0.9),
      gear('Secure Long Coat'),
      gear('HK G12A3z'),
      gear('Plastic Explosive'),
      gear('Micro-transceiver 5 (with encryption 5)'),
      gear('Mapsofts'),
      gear('GPS'),
      gear('Propaganda Chips'),
      gear('Video Camera'),
      gear('GMC Bulldog Step-Van (Security Model)'),
    ],
  },

  // ── p.46 — By Any Means Necessary (cont.) ────────────────────────────────
  {
    ...baseActor('Cult Member', 46, {
      metatype: 'human', pr: 3, karma: 1,
      body: 2, quickness: 3, strength: 2, charisma: 3, intelligence: 3, willpower: 2,
      essence: 6,
    }),
    items: [
      skill('Computer', 2, 'intelligence'),
      skill('Etiquette', 3, 'charisma', 'active', 'Cult 5'),
      skill('Intimidation', 3, 'charisma'),
      skill('Negotiation', 3, 'charisma', 'active', 'Bargaining 5'),
      skill('Stealth', 3, 'quickness', 'active', 'Sneaking 4'),
      skill('[Relevant occupational skill]', 5, 'intelligence', 'knowledge'),
      skill('Comparative Religion', 4, 'intelligence', 'knowledge'),
      skill('Cult Propaganda', 5, 'intelligence', 'knowledge'),
      skill('Nerps', 5, 'intelligence', 'knowledge'),
      skill('Organization Hierarchy', 4, 'intelligence', 'knowledge'),
      skill('Psychology', 3, 'intelligence', 'knowledge'),
      gear('Propaganda Chips'),
      gear('Wrist Phone'),
      gear('Audio Player'),
      gmNote('Cult Regalia (clothes, badges of membership, etc.)', 46, 'A category, not one item. Choose the clothes and badges that mark this cult.'),
      gear('Pocket Secretary'),
    ],
  },
  {
    ...baseActor('Freedom Fighter', 46, {
      essence: 3, metatype: 'dwarf', pr: 4, karma: 3,
      body: 5, quickness: 3, strength: 5, charisma: 3, intelligence: 3, willpower: 4,
    }),
    items: [
      skill('[Vehicle] B/R', 5, 'reaction'),
      skill('[Firearm] B/R', 5, 'quickness'),
      skill('Assault Rifles', 5, 'quickness'),
      skill('Intimidation', 4, 'charisma'),
      skill('Leadership', 4, 'charisma'),
      skill('Pistols', 3, 'quickness'),
      skill('Unarmed Combat', 5, 'strength'),
      skill('[Relevant Cause]', 6, 'intelligence', 'knowledge'),
      skill('[Relevant Language]', 4, 'intelligence', 'knowledge'),
      skill('Guerrilla Tactics', 6, 'intelligence', 'knowledge'),
      skill('Mechanics', 5, 'intelligence', 'knowledge'),
      skill('Politics', 4, 'intelligence', 'knowledge'),
      skill('Small Unit Tactics', 5, 'intelligence', 'knowledge'),
      skill('Survival', 5, 'intelligence', 'knowledge'),
      skill('Trid Pirates', 3, 'intelligence', 'knowledge'),
      cyberware('Boosted Reflexes 1', 0.5, 'Standard', 'Neural'),
      cyberware('Muscle Replacement 2', 2, 'Standard', 'Muscular'),
      cyberware('Smartlink 2', 0),
      armor('Vest with Plates', 4, 3),
      gear('Helmet'),
      gear('Colt M-23'),
      gear('WW Infiltrator'),
      gear('Survival Knife'),
      gear('Slap Patches'),
      gear('MREs'),
      gear('Survival Kit'),
      gear('Jeep'),
    ],
  },

  // ── p.47 — Here Come the Suits ───────────────────────────────────────────
  {
    ...baseActor('Corporate Headhunter', 47, {
      metatype: 'elf', pr: 3, karma: 4,
      body: 3, quickness: 5, strength: 3, charisma: 6, intelligence: 5, willpower: 5,
      essence: 4.6,
    }),
    items: [
      skill('Computer', 5, 'intelligence'),
      skill('Etiquette', 4, 'charisma', 'active', 'Corporate 8'),
      skill('Leadership', 5, 'charisma'),
      skill('Negotiation', 6, 'charisma', 'active', 'Bargain 8'),
      skill('Pistols', 3, 'quickness'),
      skill('Corporate Politics', 8, 'intelligence', 'knowledge'),
      skill('Corporate Rumor Mill', 7, 'intelligence', 'knowledge'),
      skill('Data Brokerage', 6, 'intelligence', 'knowledge'),
      skill('Data Havens', 5, 'intelligence', 'knowledge'),
      skill('Economics', 4, 'intelligence', 'knowledge'),
      skill('Local Runners', 7, 'intelligence', 'knowledge'),
      skill('Psychology', 8, 'intelligence', 'knowledge'),
      skill('Shoes', 4, 'intelligence', 'knowledge'),
      skill('State-of-the-Art Science', 6, 'intelligence', 'knowledge'),
      cyberware('Cybereyes', 0),
      cyberware('Display Link', 0),
      cyberware('Image Link', 0),
      cyberware('Low Light Vision', 0),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Headware Memory [150 Mp]', 0.15, 'Standard', 'Headware'),
      cyberware('Headware Telephone', 1.05),
      armor('Actioneer Suit', 4, 2),
      gear('Fichetti Security 500'),
      gear('Pocket Secretary'),
      gear('Toyota Elite'),
    ],
  },
  {
    ...baseActor('Mr. Fix-It', 47, {
      metatype: 'troll', pr: 4, karma: 5,
      body: 10, quickness: 5, strength: 9, charisma: 3, intelligence: 3, willpower: 4,
      essence: 2,
    }),
    items: [
      skill('Car', 5, 'reaction'),
      skill('Computer', 4, 'intelligence'),
      skill('Cyber Implant Combat', 6, 'strength'),
      skill('Etiquette', 4, 'charisma', 'active', 'Corp 5, Street 7'),
      skill('Intimidation', 8, 'charisma'),
      skill('Heavy Weapons', 5, 'strength'),
      skill('Leadership', 5, 'charisma'),
      skill('Negotiation', 5, 'charisma'),
      skill('Pistols', 6, 'quickness'),
      skill('Shotguns', 6, 'quickness'),
      skill('Throwing Weapons', 5, 'strength'),
      skill('Corporate Politics', 5, 'intelligence', 'knowledge'),
      skill('Criminal Organizations', 5, 'intelligence', 'knowledge'),
      skill('Game Emulators', 4, 'intelligence', 'knowledge'),
      skill('Local Runners', 8, 'intelligence', 'knowledge'),
      skill('Psychology', 5, 'intelligence', 'knowledge'),
      skill('Rumor Mill', 6, 'intelligence', 'knowledge'),
      skill('Runner Hangouts', 6, 'intelligence', 'knowledge'),
      cyberware('Bone Lacing (Plastic)', 0.5, 'Standard', 'Skeletal'),
      cyberware('Boosted Reflexes 1', 0.5, 'Standard', 'Neural'),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Muscle Replacement 2', 2, 'Standard', 'Bodyware'),   // LBB p.47 — TODO 84
      cyberware('Cyber Implant Weapon (Retractable Spur)', 0),
      cyberware('Smartlink 2', 2.8),
      armor('Tres Chic Armored Clothing', 3, 0),
      gear('Defiance T-250'),
      gear('Ultimax MMG'),
      gear('Ares Predator 2'),
      gear('Mitsubishi Nightsky'),
      gear('Pocket Secretary / Database of Runners'),
    ],
  },

  // ── p.48 — Here Come the Suits (cont.) ───────────────────────────────────
  {
    ...baseActor('Mixed-up Middle Manager', 48, {
      metatype: 'dwarf', pr: 2, karma: 2,
      body: 5, quickness: 3, strength: 3, charisma: 3, intelligence: 4, willpower: 4,
      essence: 5.3,
    }),
    items: [
      skill('Car', 2, 'reaction'),
      skill('Computer', 4, 'intelligence'),
      skill('Electronics', 2, 'intelligence'),
      skill('Etiquette', 2, 'charisma', 'active', 'Corporate 4'),
      skill('Leadership', 2, 'charisma'),
      skill('Negotiation', 3, 'charisma'),
      skill('[Relevant Industry]', 3, 'intelligence', 'knowledge', 'Competitors 5'),
      skill('Business Administration', 5, 'intelligence', 'knowledge'),
      skill('Corporate Politics', 5, 'intelligence', 'knowledge'),
      skill('Economics', 4, 'intelligence', 'knowledge'),
      skill('Rumor Mill', 3, 'intelligence', 'knowledge'),
      skill('Sports', 3, 'intelligence', 'knowledge'),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Headware Memory [150 Mp]', 0.15, 'Standard', 'Headware'),
      cyberware('(Essence Adjustment)', 0.35),
      gear('Bad Tres Chic Suit'),
      gear('Sony CTY-360-D Cyberdeck'),
      gear('Mercury Comet'),
    ],
  },
  {
    ...baseActor('Corp Bodyguard', 49, {
      metatype: 'elf', pr: 4, karma: 3,
      body: 5, quickness: 7, strength: 6, charisma: 5, intelligence: 5, willpower: 3,
      essence: 1.76,
    }),
    items: [
      skill('Athletics', 6, 'body'),
      skill('Biotech', 3, 'intelligence', 'active', 'First Aid 5'),
      skill('Car', 5, 'reaction'),
      skill('Etiquette', 3, 'charisma', 'active', 'Corporate 5'),
      skill('Pistols', 7, 'quickness'),
      skill('Small Unit Tactics', 4, 'intelligence'),
      skill('Submachine Guns', 6, 'quickness'),
      skill('Stealth', 6, 'quickness'),
      skill('Throwing Weapons', 6, 'strength'),
      skill('Unarmed Combat', 6, 'strength'),
      skill('Charge\'s Habits', 8, 'intelligence', 'knowledge'),
      skill('City Knowledge', 6, 'intelligence', 'knowledge'),
      skill('Corporate Figureheads', 4, 'intelligence', 'knowledge'),
      skill('Fashion', 4, 'intelligence', 'knowledge'),
      skill('Fine Art', 5, 'intelligence', 'knowledge'),
      skill('Security Procedures', 6, 'intelligence', 'knowledge'),
      cyberware('Cybereyes', 0, 'Alpha'),
      cyberware('Display Link', 0, 'Alpha'),
      cyberware('Flare Compensation', 0.1, 'Alpha', 'Sensory'),
      cyberware('Low Light', 0, 'Alpha'),
      cyberware('Muscle Replacement 1', 1, 'Alpha', 'Muscular'),
      cyberware('Reaction Enhancers 2', 0.6, 'Alpha', 'Neural'),
      cyberware('Wired Reflexes 2', 3, 'Alpha', 'Neural'),
      cyberware('Reflex Trigger', 0, 'Alpha'),
      armor('Tres Chic Armored Clothing', 3, 0),
      gear('Narcoject Pistol'),
      gear('HK-227S'),
      gear('Flash-pak'),
      gear('Slap Patches'),
      gear('Pocket Secretary'),
      gear('Eurocar Westwind'),
    ],
  },

  // ── p.49 — Here Come the Suits (cont.) ───────────────────────────────────
  {
    ...baseActor('Corp Decker', 49, {
      metatype: 'human', pr: 2, karma: 2,
      body: 3, quickness: 4, strength: 2, charisma: 2, intelligence: 6, willpower: 4,
      essence: 2.55,
    }),
    items: [
      skill('Computer', 6, 'intelligence', 'active', 'Decking 8, Programming 7'),
      skill('Computer B/R', 6, 'intelligence'),
      skill('Electronics', 7, 'intelligence'),
      skill('Etiquette', 3, 'charisma', 'active', 'Corporate 4, Matrix 5'),
      skill('Anime', 5, 'intelligence', 'knowledge'),
      skill('Computer History', 5, 'intelligence', 'knowledge'),
      skill('Gray IC Design', 4, 'intelligence', 'knowledge'),
      skill('Local Decker Hangouts', 4, 'intelligence', 'knowledge'),
      skill('Local Microbreweries', 6, 'intelligence', 'knowledge'),
      skill('LTG Familiarity', 4, 'intelligence', 'knowledge'),
      skill('Security Network Familiarity', 5, 'intelligence', 'knowledge'),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Encephalon 2', 2, 'Standard', 'Neural'),
      cyberware('Headware Memory [300 Mp]', 0.3, 'Standard', 'Headware'),
      cyberware('Data Compactor 4', 0.75),
      cyberware('Math SPU 3', 0.2, 'Standard', 'Neural'),
      gear('Renraku Kraftwerk-8 (or appropriate deck for corp)'),
      gear('Appropriate Utilities at Rating 4-8'),
      gear('Wristphone'),
      gear('Nissan Jackrabbit'),
    ],
  },
  {
    ...baseActor('Corp Scientist', 49, {
      metatype: 'human', pr: 1, karma: 2,
      body: 2, quickness: 3, strength: 2, charisma: 3, intelligence: 6, willpower: 4,
      essence: 4.6,
    }),
    items: [
      skill('Biotech or Electronics', 8, 'intelligence'),
      skill('Computer', 5, 'intelligence'),
      skill('Etiquette', 2, 'charisma', 'active', 'Corporate 4'),
      skill('Instruction', 5, 'charisma', 'active', 'Specialty 7'),
      skill('[Relevant Specialty]', 8, 'intelligence', 'knowledge'),
      skill('[Relevant Related Field]', 6, 'intelligence', 'knowledge'),
      skill('Corporate Politics', 2, 'intelligence', 'knowledge'),
      skill('Research Methods', 6, 'intelligence', 'knowledge'),
      skill('Scientific Journals', 3, 'intelligence', 'knowledge'),
      skill('State-of-the-Art Science', 5, 'intelligence', 'knowledge'),
      cyberware('Cybereyes', 0),
      cyberware('Image Link', 0),
      cyberware('Microscopic Vision', 0),
      cyberware('Thermographic', 0.9),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Headware Memory [300 Mp]', 0.3, 'Standard', 'Headware'),
      gear('Desktop Cyberterminal'),
      gear('CMT Avatar'),
      gear('Gear as Needed for Specialty'),
      gear('Wristphone'),
      gear('Passkey (restricted areas of facility)'),
    ],
  },

  // ── p.50 — Down and Dirty ────────────────────────────────────────────────
  {
    ...baseActor('Pimp', 50, {
      metatype: 'ork', pr: 2, karma: 2,
      body: 8, quickness: 3, strength: 8, charisma: 4, intelligence: 3, willpower: 3,
      essence: 5.8,
    }),
    items: [
      skill('Etiquette', 3, 'charisma', 'active', 'Street 5'),
      skill('Intimidation', 4, 'charisma'),
      skill('Negotiation', 6, 'charisma', 'active', 'Fast Talk 8'),
      skill('Pistols', 3, 'quickness'),
      skill('Shotguns', 5, 'quickness'),
      skill('Business Economics', 3, 'intelligence', 'knowledge'),
      skill('City Knowledge', 5, 'intelligence', 'knowledge'),
      skill('Gang Knowledge', 3, 'intelligence', 'knowledge'),
      skill('Organized Crime Territories', 5, 'intelligence', 'knowledge'),
      skill('Police Procedures', 3, 'intelligence', 'knowledge'),
      skill('Psychology', 3, 'intelligence', 'knowledge'),
      skill('Rumor Mill', 4, 'intelligence', 'knowledge'),
      skill('Vintage Cars', 4, 'intelligence', 'knowledge'),
      cyberware('Flamboyant Cybereyes', 0),
      cyberware('Low Light', 0),
      cyberware('Thermographic Vision', 0.2, 'Standard', 'Sensory'),
      gear('Loud Trés Chic Suit'),
      gear('Predator 2'),
      gear('Wristphone'),
      gear('Trid Recording Setup'),
      gear('Illegal Chips/BTLs/Drugs'),
      gear('Tricked-out Honda GM-3220 Turbo'),
    ],
  },
  {
    ...baseActor('Tamanous Member', 50, {
      metatype: 'ork', pr: 2, karma: 2,
      body: 6, quickness: 3, strength: 7, charisma: 2, intelligence: 3, willpower: 3,
      essence: 6,
    }),
    items: [
      skill('Biotech', 3, 'intelligence', 'active', 'Organ Culture and Growth 5'),
      skill('Car', 3, 'reaction'),
      skill('Computer', 1, 'intelligence', 'active', 'Cybernetics 3'),
      skill('Electronics', 2, 'intelligence', 'active', 'Cybertechnology 5'),
      skill('Etiquette', 3, 'charisma', 'active', 'Street 6'),
      skill('Intimidation', 7, 'charisma'),
      skill('Pistols', 5, 'quickness'),
      skill('Stealth', 4, 'quickness', 'active', 'Sneaking 5, Hiding 6'),
      skill('Unarmed Combat', 4, 'strength'),
      skill('Anatomy', 5, 'intelligence', 'knowledge'),
      skill('Bloodsports', 4, 'intelligence', 'knowledge'),
      skill('City Knowledge', 5, 'intelligence', 'knowledge'),
      skill('Hospital Protocol', 4, 'intelligence', 'knowledge'),
      skill('Medicine', 4, 'intelligence', 'knowledge'),
      skill('Physiology', 4, 'intelligence', 'knowledge'),
      skill('Tamanous', 4, 'intelligence', 'knowledge'),
      armor('Lined Coat', 4, 2),
      gear('Predator 2'),
      gear('Medkit [Rating 5]'),
      gear('Surgical Toolkit'),
      gear('Electronics Kit'),
      gear('Wristphone'),
      gear('Pocket Secretary'),
      gear('Body Bags'),   // LBB p.50 — TODO 84
      gear('Sterile Containers for Parts'),
      gear('Land Rover Model 2046 Van'),
    ],
  },

  // ── p.51 — Down and Dirty (cont.) ────────────────────────────────────────
  {
    ...baseActor('Reluctant Ganger', 51, {
      metatype: 'human', pr: 2, karma: 2,
      body: 4, quickness: 3, strength: 3, charisma: 2, intelligence: 3, willpower: 3,
      essence: 6,
    }),
    items: [
      skill('Bike', 3, 'reaction'),
      skill('Clubs', 3, 'strength'),
      skill('Etiquette', 2, 'charisma', 'active', 'Street 4'),
      skill('Intimidation', 2, 'charisma'),
      skill('Pistols', 2, 'quickness'),
      skill('Stealth', 3, 'quickness', 'active', 'Hiding 4, Sneaking 4'),
      skill('Unarmed Combat', 3, 'strength'),
      skill('City Knowledge', 5, 'intelligence', 'knowledge'),
      skill('Gang ID', 5, 'intelligence', 'knowledge'),
      skill('Gang Hangouts', 4, 'intelligence', 'knowledge'),
      skill('Gang Territories', 3, 'intelligence', 'knowledge'),
      skill('Protection Rackets', 3, 'intelligence', 'knowledge'),
      skill('Urban Brawl', 3, 'intelligence', 'knowledge'),
      armor('Armor Jacket', 5, 3),
      gear('Colt America L36'),
      gear('Switchblade'),
      gear('Banged-up Suzuki Aurora'),
    ],
  },
  {
    ...baseActor('Joygirl', 51, {
      metatype: 'ork', pr: 1, karma: 1,
      body: 6, quickness: 4, strength: 5, charisma: 4, intelligence: 3, willpower: 3,
      essence: 5.8,
    }),
    items: [
      skill('Etiquette', 2, 'charisma', 'active', 'Street 4'),
      skill('Negotiation', 3, 'charisma'),
      skill('Stealth', 3, 'quickness'),
      skill('Unarmed Combat', 2, 'strength'),
      skill('Bunraku Parlors', 3, 'intelligence', 'knowledge'),
      skill('Fetishes', 5, 'intelligence', 'knowledge'),
      skill('Local Cops', 4, 'intelligence', 'knowledge'),
      skill('Prostitution', 4, 'intelligence', 'knowledge'),
      skill('Psychology', 3, 'intelligence', 'knowledge'),
      skill('Seduction', 3, 'intelligence', 'knowledge'),
      skill('Sexual Techniques', 5, 'intelligence', 'knowledge'),
      cyberware('Cosmetic Cybereyes', 0.2),
      gear('Slinky Clothing'),
      gear('Sex Toys'),
      gear('Various Drugs / Chips'),
      gear('BTL-modified Simdeck'),
      gear('Portable Phone'),
    ],
  },

  // ── p.52 — Down and Dirty (cont.) ────────────────────────────────────────
  {
    ...baseActor('Squatter', 52, {
      metatype: 'dwarf', pr: 1, karma: 1,
      body: 4, quickness: 3, strength: 3, charisma: 2, intelligence: 3, willpower: 4,
      essence: 6,
    }),
    items: [
      skill('Athletics', 2, 'body'),
      skill('Car B/R', 2, 'intelligence'),
      skill('Electronics B/R', 2, 'intelligence'),
      skill('Stealth', 3, 'quickness', 'active', 'Hiding 5, Sneaking 4'),
      skill('City Knowledge', 5, 'intelligence', 'knowledge'),
      skill('Homebrewing', 3, 'intelligence', 'knowledge'),
      skill('Local Cops', 4, 'intelligence', 'knowledge'),
      skill('Panhandling', 4, 'intelligence', 'knowledge'),
      skill('Scrounge', 5, 'intelligence', 'knowledge'),
      skill('Squat Locations', 6, 'intelligence', 'knowledge'),
      gear('Clothing (Random)'),
      gear('Objects Scrounged from Trash'),
      gear('Shopping Cart'),
    ],
  },
  {
    ...baseActor('Street Vendor', 52, {
      metatype: 'human', pr: 1, karma: 1,
      body: 3, quickness: 3, strength: 3, charisma: 3, intelligence: 3, willpower: 2,
      essence: 6,
    }),
    items: [
      skill('Negotiation', 2, 'charisma', 'active', 'Bargaining 4'),
      skill('Pistols', 2, 'quickness'),
      skill('Stealth', 3, 'quickness'),
      skill('Current Events', 3, 'intelligence', 'knowledge'),
      skill('Fencing', 3, 'intelligence', 'knowledge'),
      skill('Gang Territories', 2, 'intelligence', 'knowledge'),
      skill('Local Gossip', 4, 'intelligence', 'knowledge'),
      skill('Neighborhood', 4, 'intelligence', 'knowledge'),
      gear('Ceska V2120'),
      gear('Pushcart with Wares'),
    ],
  },
  {
    ...baseActor('Ghoul (Human Ghoul)', 52, {
      metatype: 'human', pr: 2,
      body: 4, quickness: 3, strength: 4, charisma: 1, intelligence: 3, willpower: 2,
      essence: 5,   // printed "5Z"; no Dice Pools line, so no Karma Pool (LBB p.52)
    }),
    items: [
      skill('Athletics', 3, 'body'),
      skill('Aura Reading', 4, 'intelligence'),
      skill('Intimidation', 4, 'charisma'),
      skill('Stealth', 4, 'quickness', 'active', 'Hiding 7'),
      skill('Unarmed Combat', 5, 'strength'),
      skill('Gang Territories', 4, 'intelligence', 'knowledge'),
      skill('Ghoul Society', 4, 'intelligence', 'knowledge'),
      skill('Local Hideouts', 5, 'intelligence', 'knowledge'),
      skill('Scrounge', 5, 'intelligence', 'knowledge'),
      skill('Sewers', 3, 'intelligence', 'knowledge'),
      skill('Spices & Seasonings', 3, 'intelligence', 'knowledge'),
      skill('Tamanous', 2, 'intelligence', 'knowledge'),
      gear('Serrated Knife'),
      gear('Various Items Scrounged or Scavenged'),
    ],
  },

  // ── p.53 — Crime, Inc: The Underworld ────────────────────────────────────
  {
    ...baseActor('Yakuza Elder', 53, {
      metatype: 'human', pr: 3, karma: 10,
      body: 3, quickness: 2, strength: 2, charisma: 5, intelligence: 6, willpower: 5,
      essence: 6,
    }),
    items: [
      skill('Edged Weapons', 4, 'strength', 'active', 'Katana 6'),
      skill('Etiquette', 5, 'charisma', 'active', 'Corporate 5, Japanese 8, Yakuza 9'),
      skill('Leadership', 6, 'charisma'),
      skill('Negotiation', 6, 'charisma', 'active', 'Bargaining 8'),
      skill('Unarmed Combat', 3, 'strength'),
      skill('Acupuncture', 4, 'intelligence', 'knowledge'),
      skill('Anatomy', 5, 'intelligence', 'knowledge'),
      skill('Calligraphy', 3, 'intelligence', 'knowledge'),
      skill('English', 4, 'lan', 'knowledge'),
      skill('Japanese', 6, 'lan', 'knowledge'),
      skill('Japanese Cuisine', 5, 'intelligence', 'knowledge'),
      skill('Japanese History', 6, 'intelligence', 'knowledge'),
      skill('Organized Crime Rumor Mill', 8, 'intelligence', 'knowledge'),
      skill('Yakuza Clans', 8, 'intelligence', 'knowledge'),
      skill('Yakuza History', 7, 'intelligence', 'knowledge'),
      gear('Ceremonial Katana'),
      gear('Tres Chic Clothing (traditional Japanese and corporate style)'),
      gear('Mitsubishi Nightsky'),
    ],
  },
  {
    ...baseActor('Ambitious Mafia Lieutenant', 53, {
      metatype: 'human', pr: 3, karma: 6,
      body: 6, quickness: 4, strength: 5, charisma: 5, intelligence: 4, willpower: 4,
      essence: 1.5,
    }),
    items: [
      skill('Etiquette', 4, 'charisma', 'active', 'Mafia 6, Street 5'),
      skill('Interrogation', 4, 'charisma', 'active', 'Torture 6'),
      skill('Intimidation', 5, 'charisma'),
      skill('Submachine Guns', 5, 'quickness'),
      skill('Pistols', 5, 'quickness'),
      skill('Shotguns', 3, 'quickness'),
      skill('Unarmed Combat', 5, 'strength'),
      skill('Catholicism', 5, 'intelligence', 'knowledge'),
      skill('City Knowledge', 5, 'intelligence', 'knowledge'),
      skill('Gambling', 4, 'intelligence', 'knowledge'),
      skill('Italian', 5, 'lan', 'knowledge'),
      skill('Mafia', 6, 'intelligence', 'knowledge'),
      skill('Opera', 3, 'intelligence', 'knowledge'),
      skill('Organized Crime Rumor Mill', 5, 'intelligence', 'knowledge'),
      skill('Syndicate Operations', 6, 'intelligence', 'knowledge'),
      cyberware('Boosted Reflexes 3', 0.5, 'Standard', 'Neural'),
      cyberware('Cybereyes', 0),
      cyberware('Low Light', 0),
      cyberware('Thermographic', 0),
      cyberware('Muscle Replacement 1', 1, 'Standard', 'Muscular'),
      cyberware('Smartlink 2', 3),
      armor('Armor Jacket', 5, 3),
      gear('HK-227S'),
      gear('Savalette Guardian'),
      gear('Enfield AS-7'),
      gear('Tailored Clothing'),
      gear('Pocket Secretary'),
      gear('Toyota Elite'),
    ],
  },

  // ── p.54 — Crime, Inc (cont.) ────────────────────────────────────────────
  {
    ...baseActor('Triad Member', 54, {
      metatype: 'ork', pr: 4, karma: 2,
      body: 5, quickness: 6, strength: 6, charisma: 3, intelligence: 3, willpower: 3,
      magic: 6,
      magicType: 'Adept', magicTradition: 'Somatic',   // "a somatic adept"
    }),
    items: [
      skill('Athletics', 6, 'body'),
      skill('Bike', 4, 'reaction'),
      skill('Edged Weapons', 5, 'strength'),
      skill('Etiquette', 3, 'charisma', 'active', 'Triad 5'),
      skill('Pole Arms', 5, 'strength'),
      skill('Stealth', 5, 'quickness'),
      skill('Throwing Weapons', 4, 'strength'),
      skill('Unarmed Combat', 6, 'strength'),
      skill('Chinese', 5, 'lan', 'knowledge'),
      skill('City Knowledge', 5, 'intelligence', 'knowledge'),
      skill('Gambling', 5, 'intelligence', 'knowledge'),
      skill('Painting', 4, 'intelligence', 'knowledge'),
      skill('Triad Politics', 4, 'intelligence', 'knowledge'),
      skill('Triad Signs', 4, 'intelligence', 'knowledge'),
      adeptpower('Great Leap', true, 2),
      adeptpower('Improved Physical Attribute (Quickness)'),
      adeptpower('Improved Reflexes', false, 2),
      adeptpower('Killing Hands STR(Medium)'),
      adeptpower('Mystic Armor', true, 3),
      armor('Form-fit Armor (Full Suit)', 4, 1),
      gear('Staff'),
      gear('Sword (Weapon Focus 2)'),
      gear('Earplug Phone'),
      gear('Suzuki Aurora'),
    ],
  },
  {
    ...baseActor('Family Member', 54, {
      metatype: 'human', pr: 1, karma: 1,
      body: 2, quickness: 3, strength: 2, charisma: 4, intelligence: 4, willpower: 3,
      essence: 6,
    }),
    items: [
      skill('Etiquette', 2, 'charisma', 'active', 'Relevant Mob 3'),
      skill('Pistols', 2, 'quickness'),
      skill('Unarmed Combat', 2, 'strength'),
      skill('[Relevant Mob]', 4, 'intelligence', 'knowledge'),
      skill('[Any Two Hobbies]', 3, 'intelligence', 'knowledge'),
      skill('Gambling', 3, 'intelligence', 'knowledge'),
      skill('Mob Territories', 3, 'intelligence', 'knowledge'),
      gear('Colt America L36'),
      gear('Wristphone'),
      gear('Palmtop Computer'),
    ],
  },

  // ── p.55 — Crime, Inc (cont.) ────────────────────────────────────────────
  {
    ...baseActor('Bookie', 55, {
      metatype: 'dwarf', pr: 2, karma: 2,
      body: 4, quickness: 3, strength: 4, charisma: 3, intelligence: 4, willpower: 4,
      essence: 4.8,
    }),
    items: [
      skill('Computer', 3, 'intelligence'),
      skill('Electronics', 2, 'intelligence'),
      skill('Etiquette', 2, 'charisma', 'active', 'Street 4, Gambling 5'),
      skill('Negotiation', 4, 'charisma', 'active', 'Fast Talk 5'),
      skill('Current Events', 4, 'intelligence', 'knowledge'),
      skill('Entertainment Industry', 3, 'intelligence', 'knowledge'),
      skill('Gambling', 5, 'intelligence', 'knowledge'),
      skill('Local Crime Scene', 5, 'intelligence', 'knowledge'),
      skill('Mathematics', 3, 'intelligence', 'knowledge', 'Oddsmaking 5'),
      skill('Professional Sports', 5, 'intelligence', 'knowledge'),
      skill('Psychology', 3, 'intelligence', 'knowledge'),
      skill('Rumor Mill', 6, 'intelligence', 'knowledge'),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Headware Memory [150 Mp]', 0.15, 'Standard', 'Headware'),
      cyberware('Headware Telephone', 0.85),
      armor('Armor Jacket', 5, 3),
      gear('Predator 2'),
      gear('Pocket Secretary (with betting information)'),
    ],
  },
  {
    ...baseActor('Shark Lawyer', 55, {
      metatype: 'human', pr: 2, karma: 3,
      body: 3, quickness: 4, strength: 2, charisma: 5, intelligence: 6, willpower: 5,
      essence: 3.8,
    }),
    items: [
      skill('Etiquette', 3, 'charisma', 'active', 'Legal 6, Political 5'),
      skill('Interrogation', 6, 'charisma'),
      skill('Intimidation', 4, 'charisma', 'active', 'Verbal 6'),
      skill('Negotiation', 6, 'charisma', 'active', 'Bargaining 7'),
      skill('Law', 6, 'intelligence', 'knowledge'),
      skill('Legal Loopholes', 8, 'intelligence', 'knowledge'),
      skill('Local Judges', 5, 'intelligence', 'knowledge'),
      skill('Local Politics', 6, 'intelligence', 'knowledge'),
      skill('Oration', 5, 'intelligence', 'knowledge'),
      cyberware('Cybereyes (Opticam)', 0),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Headware Memory [300 Mp]', 0.3, 'Standard', 'Headware'),
      cyberware('Headware Telephone', 1.7),
      gear('Tailored Clothing'),
      gear('Briefcase'),
      gear('Pocket Secretary'),
      gear('Chrysler-Nissan Sentra XI'),
    ],
  },

  // ── p.56 — Sinless in Seattle ─────────────────────────────────────────────
  {
    ...baseActor('High Stakes Negotiator', 56, {
      metatype: 'human', pr: 3, karma: 5,
      body: 3, quickness: 4, strength: 3, charisma: 5, intelligence: 6, willpower: 5,
      essence: 4.1,
    }),
    items: [
      skill('Car', 3, 'reaction'),
      skill('Computer', 4, 'intelligence'),
      skill('Etiquette', 6, 'charisma', 'active', 'Corporate 8, Street 5'),
      skill('Intimidation', 4, 'charisma'),
      skill('Negotiation', 5, 'charisma', 'active', 'Bargaining 7, Fast Talk 7'),
      skill('Antacids', 3, 'intelligence', 'knowledge'),
      skill('Corporate Law', 6, 'intelligence', 'knowledge'),
      skill('Corporate Politics', 7, 'intelligence', 'knowledge'),
      skill('Fine Wines', 6, 'intelligence', 'knowledge'),
      skill('Local Movers and Shakers', 7, 'intelligence', 'knowledge'),
      skill('Local Runners', 6, 'intelligence', 'knowledge'),
      cyberware('Cybereyes', 0),
      cyberware('Display Link', 0),
      cyberware('Low Light', 0),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Headware Memory [300 Mp]', 0.3, 'Standard', 'Headware'),
      cyberware('Headware Telephone', 1.4),
      armor('Trés Chic Armored Clothing', 3, 0),
      gear('Platinum DocWagon Contract'),
      gear('Pocket Secretary'),
      gear('Armored Toyota Elite'),
    ],
  },
  {
    ...baseActor('Troll Street Dealer', 57, {
      metatype: 'troll', pr: 3, karma: 3,
      body: 8, quickness: 4, strength: 9, charisma: 3, intelligence: 4, willpower: 3,
      essence: 0.5,
    }),
    items: [
      skill('Assault Rifles', 6, 'quickness'),
      skill('Athletics', 5, 'body'),
      skill('Edged Weapons', 6, 'strength'),
      skill('Etiquette', 4, 'charisma', 'active', 'Street 7'),
      skill('Interrogation', 6, 'charisma'),
      skill('Negotiation', 7, 'charisma'),
      skill('Appraisal', 6, 'intelligence', 'knowledge'),
      skill('City Speak', 5, 'intelligence', 'knowledge'),
      skill('Data Brokerage', 3, 'intelligence', 'knowledge'),
      skill('Fencing', 5, 'intelligence', 'knowledge'),
      skill('Goblin Rock', 4, 'intelligence', 'knowledge'),
      skill('Local Gangs', 5, 'intelligence', 'knowledge'),
      skill('Local Mafia', 5, 'intelligence', 'knowledge'),
      skill('Local Yakuza Clans', 5, 'intelligence', 'knowledge'),
      skill('Rumor Mill', 7, 'intelligence', 'knowledge'),
      cyberware('Muscle Replacement 2', 2, 'Standard', 'Muscular'),
      cyberware('Smartlink 2', 1.5),
      cyberware('Wired Reflexes 1', 2, 'Standard', 'Neural'),
      gear('FN HAR'),
      gear('Combat Axe'),
      gear('Pocket Secretary'),
      gear('Gaz-Willys Nomad'),
    ],
  },

  // ── p.57 — Sinless in Seattle (cont.) ────────────────────────────────────
  {
    ...baseActor('Talent Scout', 57, {
      metatype: 'elf', pr: 3, karma: 3,
      body: 3, quickness: 5, strength: 3, charisma: 7, intelligence: 5, willpower: 5,
      essence: 4.2,
    }),
    items: [
      skill('Computer', 5, 'intelligence'),
      skill('Etiquette', 3, 'charisma', 'active', 'Corp 6, Street 4'),
      skill('Leadership', 5, 'charisma'),
      skill('Negotiation', 6, 'charisma', 'active', 'Fast Talk 7, Bargaining 8'),
      skill('Pistols', 5, 'quickness'),
      skill('[3 Relevant Languages]', 4, 'intelligence', 'knowledge'),
      skill('Evaluate Shadowrunner', 6, 'intelligence', 'knowledge'),
      skill('Psychology', 7, 'intelligence', 'knowledge'),
      skill('Rumor Mill', 7, 'intelligence', 'knowledge'),
      skill('Runner Hangouts', 4, 'intelligence', 'knowledge'),
      cyberware('Headware Memory [300 Mp]', 0.3, 'Standard', 'Headware'),
      cyberware('Headware Telephone', 0),
      cyberware('Induction Datajack', 1.5),
      armor('Trés Chic Armored Clothing', 3, 0),
      gear('Ares Viper Silvergun'),
      gear('Palmtop Computer'),
      gear('Mitsubishi Nightsky'),
    ],
  },
  {
    ...baseActor('ID Manufacturer', 57, {
      metatype: 'dwarf', pr: 3, karma: 4,
      body: 4, quickness: 5, strength: 3, charisma: 3, intelligence: 4, willpower: 4,
      essence: 3.4,
    }),
    items: [
      skill('Computer', 5, 'intelligence', 'active', 'Decking 8, Hardware 9'),
      skill('Computer B/R', 8, 'intelligence'),
      skill('Electronics', 7, 'intelligence'),
      skill('Electronics B/R', 8, 'intelligence'),
      skill('Etiquette', 2, 'charisma', 'active', 'Matrix 6'),
      skill('Shotguns', 4, 'quickness'),
      skill('Stealth', 3, 'quickness', 'active', 'Sneaking 5, Theft 6'),
      skill('Data Archive Familiarity', 8, 'intelligence', 'knowledge'),
      skill('Data Brokerage', 4, 'intelligence', 'knowledge'),
      skill('Forgery', 8, 'intelligence', 'knowledge'),
      skill('Handwriting Analysis', 3, 'intelligence', 'knowledge'),
      skill('Holography', 5, 'intelligence', 'knowledge'),
      skill('Image Manipulation', 7, 'intelligence', 'knowledge'),
      skill('Photography', 4, 'intelligence', 'knowledge'),
      skill('Matrix Security Procedures', 4, 'intelligence', 'knowledge'),
      cyberware('Cybereyes (Opticam)', 0),
      cyberware('Data Compactor 2', 0),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Headware Memory [300 Mp]', 0.3, 'Standard', 'Headware'),
      cyberware('Headware Radio', 2.1),
      gear('Transys Highlander'),
      gear('Various Cameras (hold and photo)'),
      gear('Printing Apparatus (including magnetic encoder)'),
      gear('Credstick Reader/Writer'),
      gear('Chip Burner'),
      gear('Supply of Real and Fake IDs from Various Places'),
    ],
  },

  // ── p.58 — Sinless in Seattle (cont.) ─────────────────────────────────────
  {
    ...baseActor('Gunsmith', 58, {
      metatype: 'human', pr: 3, karma: 3,
      body: 4, quickness: 4, strength: 4, charisma: 3, intelligence: 4, willpower: 4,
      essence: 3,
      /* ⚠ Wired Reflexes 1 is imported as a real ITEM now (TODO 86) and grants +2 Reaction
       * and +1 die on its own. A hand-set bonus here would double it: the book prints
       * R 4 (6) and INIT 6 + 2D6, which the item alone reaches. */
      reflex: noBonus(),
    }),
    items: [
      skill('Computer B/R', 3, 'intelligence'),
      skill('Electronics B/R', 4, 'intelligence'),
      skill('Heavy Weapons B/R', 4, 'intelligence'),
      skill('Gunnery', 4, 'intelligence'),
      skill('Negotiation', 3, 'charisma'),
      skill('Pistols', 4, 'quickness'),
      skill('Pistols B/R', 8, 'intelligence'),
      skill('Rifles', 6, 'quickness'),
      skill('Rifles B/R', 8, 'intelligence'),
      skill('Submachine Guns', 4, 'quickness'),
      skill('Submachine Guns B/R', 5, 'intelligence'),
      skill('Ammo Packing', 5, 'intelligence', 'knowledge'),
      skill('Firearms', 8, 'intelligence', 'knowledge'),
      skill('Gun Law', 5, 'intelligence', 'knowledge'),
      skill('Gunsmithing', 8, 'intelligence', 'knowledge'),
      skill('Old Westerns', 3, 'intelligence', 'knowledge'),
      skill('Physics', 3, 'intelligence', 'knowledge', 'Ballistics 6'),
      skill('Weapon History', 4, 'intelligence', 'knowledge', 'Firearms 6'),
      cyberware('Cyberears', 0),
      cyberware('Select Sound Filter 5', 0),
      cyberware('Sound Dampener', 0),
      cyberware('Cybereyes', 0),
      cyberware('Display Link', 0),
      cyberware('Electronic Magnification 3', 0),
      cyberware('Low Light', 0),
      cyberware('Smartlink 2', 0),
      cyberware('Wired Reflexes 1', 2, 'Standard', 'Neural'),
      armor('Armor Jacket', 5, 3),
      gear('Gunsmith Shop'),
      gear('Various Working and Nonworking Firearms'),
      gear('Cleaning Supplies'),
      gmNote('Firearms Accessories (scopes, barrels, etc.)', 58, 'A category, not one item. Add real accessories from the packs as the job needs them.'),
      gear('NRA Hat'),
    ],
  },
  {
    ...baseActor('Fence', 58, {
      metatype: 'ork', pr: 2, karma: 3,
      body: 7, quickness: 3, strength: 6, charisma: 3, intelligence: 4, willpower: 4,
      essence: 5.7,
    }),
    items: [
      skill('Etiquette', 3, 'charisma', 'active', 'Street 5'),
      skill('Interrogation', 4, 'charisma'),
      skill('Negotiation', 5, 'charisma', 'active', 'Bargain 8, Fast Talk 6'),
      skill('Shotguns', 4, 'quickness'),
      skill('Appraisal', 6, 'intelligence', 'knowledge', 'Chosen Specialty 8'),
      skill('Art', 7, 'intelligence', 'knowledge'),
      skill('Black Market', 6, 'intelligence', 'knowledge'),
      skill('City Knowledge', 4, 'intelligence', 'knowledge'),
      skill('Law', 4, 'intelligence', 'knowledge'),
      skill('Mainstream Markets', 6, 'intelligence', 'knowledge'),
      skill('Smugglers', 5, 'intelligence', 'knowledge'),
      skill('State of the Art Technology', 3, 'intelligence', 'knowledge'),
      cyberware('Cybereyes', 0),
      cyberware('Opticam', 0),
      cyberware('Electronic Visual Magnification 3', 0.3),
      armor('Armored Jacket', 5, 3),
      gear('Defiance T-250'),
      gear("Jeweler's Loupe"),
      gear('Pocket Secretary'),
      gear('Various Credsticks'),
    ],
  },

  // ── p.59 — Workin' the Mojo ──────────────────────────────────────────────
  {
    ...baseActor('Lorekeeper', 59, {
      metatype: 'elf', pr: 2, karma: 4,
      body: 2, quickness: 5, strength: 2, charisma: 6, intelligence: 6, willpower: 5,
      magic: 8,
      grade: 2, metamagic: [['centering', 'Ancient Languages'], ['masking']],
    }),
    items: [
      skill('Aura Reading', 4, 'intelligence'),
      skill('Conjuring', 5, 'willpower'),
      skill('Etiquette', 4, 'charisma', 'active', 'Magical 5'),
      skill('Instruction', 5, 'charisma', 'active', 'Magic 6'),
      skill('Sorcery', 6, 'willpower'),
      skill('[2 Ancient Languages]', 4, 'intelligence', 'knowledge'),
      skill('Archaeology', 4, 'intelligence', 'knowledge'),
      skill('Anthropology', 5, 'intelligence', 'knowledge'),
      skill('Magic Background', 4, 'intelligence', 'knowledge'),
      skill('Magic History', 8, 'intelligence', 'knowledge'),
      skill('Magic Theory', 6, 'intelligence', 'knowledge'),
      skill('Metaplanes', 4, 'intelligence', 'knowledge'),
      skill('Spell Design', 5, 'intelligence', 'knowledge'),
      skill('Talismongering', 3, 'intelligence', 'knowledge'),
      spell('Analyze Magic (F4)'),
      spell('Catalog (F5)'),
      spell('Clairaudience (F5)'),
      spell('Clairvoyance (F4)'),
      spell('Detect Magic (F6)'),
      spell('Magic Fingers (F4)'),
      spell('Silence (F3)'),
      spell('Lock (F3)'),   // LBB p.59 — TODO 84
      gmNote('Various Magical Scrolls, Tomes and Writings', 59, 'A category, not one item. Choose the scrolls and books, and what they are good for.'),
      gear('Hermetic Library/Shamanic Lodge/Hounfour (Rating 8)'),
    ],
  },
  {
    ...baseActor('Antiquities and Oddities Dealer', 59, {
      metatype: 'dwarf', pr: 4, karma: 6,
      body: 3, quickness: 4, strength: 3, charisma: 3, intelligence: 6, willpower: 6,
      magic: 9,
      grade: 3, metamagic: [['divining'], ['masking'], ['shielding']],
    }),
    items: [
      skill('Athletics', 4, 'body'),
      skill('Aura Reading', 6, 'intelligence'),
      skill('Conjuring', 4, 'willpower'),
      skill('Etiquette', 4, 'charisma'),
      skill('Interrogation', 4, 'charisma'),
      skill('Negotiation', 4, 'charisma', 'active', 'Bargain 6'),
      skill('Pistols', 3, 'quickness'),
      skill('Sorcery', 5, 'willpower', 'active', 'Spellcasting 7'),
      skill('Stealth', 5, 'quickness'),
      skill('Appraisal', 3, 'intelligence', 'knowledge', 'Magic Artifacts 6'),
      skill('Archaeology', 7, 'intelligence', 'knowledge'),
      skill('Anthropology', 5, 'intelligence', 'knowledge'),
      skill('Botany', 3, 'intelligence', 'knowledge'),
      skill('Greek', 3, 'lan', 'knowledge'),
      skill('Latin', 4, 'lan', 'knowledge'),
      skill('Mythology', 5, 'intelligence', 'knowledge'),
      skill('Parazoology', 4, 'intelligence', 'knowledge'),
      skill('Talismongering', 4, 'intelligence', 'knowledge', 'Analysis 6'),
      spell('Analyze Truth (F4)'),
      spell('Antidote (F4)'),
      spell('Calm Pack (F4)'),
      spell('Detect Magic (F6)'),
      spell('Improved Invisibility (F5)'),
      spell('Levitate (F5)'),
      spell('Powerbolt (F4)'),
      spell('Stunball (F5)'),
      spell('Translate (F6)'),
      spell('Treat (F3)'),
      spell('Analyze Magic (F5)'),
      spell('Astral Window (F4)'),
      spell('Influence (F4)'),   // LBB p.59 — TODO 84
      gear('Various Weird Magical Artifacts of Varying Power Levels'),
      gear('Browning Max-Power'),
      gear('Specific Spell Focus (Invisibility)'),
    ],
  },

  // ── p.60 — Workin' the Mojo (cont.) ──────────────────────────────────────
  {
    ...baseActor('Artificer/Enchanter', 60, {
      metatype: 'human', pr: 2, karma: 3,
      body: 4, quickness: 3, strength: 3, charisma: 4, intelligence: 5, willpower: 6,
      magic: 7,
      grade: 1, metamagic: [['anchoring']],
    }),
    items: [
      skill('Aura Reading', 4, 'intelligence'),
      skill('Conjuring', 5, 'willpower'),
      skill('Enchanting', 6, 'willpower', 'active', 'Artificing 8'),
      skill('Instruction', 4, 'charisma', 'active', 'Enchanting 7'),
      skill('Negotiation', 4, 'charisma'),
      skill('Sorcery', 6, 'willpower'),
      skill('Appraisal', 4, 'intelligence', 'knowledge', 'Magic Item 7'),
      skill('Chemistry', 5, 'intelligence', 'knowledge'),
      skill('Fantasy Sims', 4, 'intelligence', 'knowledge'),
      skill('Magical Theory', 4, 'intelligence', 'knowledge'),
      skill('Metallurgy', 5, 'intelligence', 'knowledge'),
      skill('Smithing', 6, 'intelligence', 'knowledge'),
      skill('Woodworking', 4, 'intelligence', 'knowledge'),
      skill('Talismongering', 7, 'intelligence', 'knowledge'),
      spell('Alter Temperature (F6)'),
      spell('Analyze Device (F4)'),
      spell('Animate (F3)'),
      spell('Clean Air (F4)'),
      spell('Control Fire (F5)'),
      spell('Fix (F5)'),
      spell('Foreboding (F4)'),
      spell('Laser (F4)'),
      spell('Limited Armor (Heat) (F4)'),
      spell('Physical Barrier (F4)'),
      spell('Use Smithing (F6)'),
      gear('Enchanting Shop'),
      gear('Portable Enchanting Kit'),
      gear('Various Ingredients'),
      gear('Hermetic Library/Shamanic Lodge (Rating 6)'),
    ],
  },
  {
    ...baseActor('Talislegger', 60, {
      metatype: 'elf', pr: 2, karma: 4,
      body: 3, quickness: 5, strength: 3, charisma: 5, intelligence: 4, willpower: 4,
      magic: 7,
      grade: 1, metamagic: [['invoking']],
    }),
    items: [
      skill('Aura Reading', 3, 'intelligence'),
      skill('Conjuring', 5, 'willpower', 'active', 'Summoning 8'),
      skill('Enchanting', 4, 'willpower', 'active', 'Alchemy 6'),
      skill('Negotiation', 4, 'charisma', 'active', 'Bargaining 6'),
      skill('Pistols', 4, 'quickness'),
      skill('Sorcery', 4, 'willpower'),
      skill('Archaeology', 3, 'intelligence', 'knowledge'),
      skill('Appraisal', 4, 'intelligence', 'knowledge', 'Magic Items 6'),
      skill('Botany', 5, 'intelligence', 'knowledge'),
      skill('Law', 3, 'intelligence', 'knowledge'),
      skill('Lore Shops', 5, 'intelligence', 'knowledge'),
      skill('Magic Groups', 4, 'intelligence', 'knowledge'),
      skill('Magical Locations', 6, 'intelligence', 'knowledge'),
      skill('Magical Talismans', 7, 'intelligence', 'knowledge'),
      skill('Parazoology', 5, 'intelligence', 'knowledge'),
      skill('Smugglers', 4, 'intelligence', 'knowledge'),
      skill('Smuggling Routes', 4, 'intelligence', 'knowledge'),
      skill('Talismongering', 7, 'intelligence', 'knowledge'),
      spell('Clean Water (F4)'),
      spell('Create Food (F3)'),
      spell('Gecko Crawl (F5)'),
      spell('Detect Magic (F5)'),
      spell('Oxygenate (F3)'),
      spell('Physical Mask (F5)'),
      spell('Preserve (F5)'),
      spell('Shapechange (F4)'),
      spell('Shape Earth (F4)'),
      spell('Stunbolt (F4)'),
      armor('Armor Jacket', 5, 3),
      gear('Taser'),
      gear('Spirit Focus (Rating 3)'),
      gear('Medkit (Rating 3)'),
      gear('Survival Kit'),
      gear('Various Telesma and Fetishes'),
    ],
  },

  // ── p.61 — Workin' the Mojo (cont.) ──────────────────────────────────────
  {
    ...baseActor('Wiz Kid Ganger', 61, {
      metatype: 'human', pr: 3, karma: 2,
      body: 4, quickness: 4, strength: 4, charisma: 3, intelligence: 3, willpower: 4,
      magic: 6,   // printed "6 (7)": the Power Focus is the 7
    }),
    items: [
      skill('Bike', 4, 'reaction'),
      skill('Clubs', 3, 'strength'),
      skill('Conjuring', 3, 'willpower'),
      skill('Etiquette', 2, 'charisma', 'active', 'Gang 4, Magic 4'),
      skill('Intimidation', 4, 'charisma'),
      skill('Pistols', 3, 'quickness'),
      skill('Sorcery', 4, 'willpower'),
      skill('Unarmed Combat', 4, 'strength'),
      skill('Black Market', 4, 'intelligence', 'knowledge'),
      skill('City Knowledge', 4, 'intelligence', 'knowledge'),
      skill('Gang ID', 5, 'intelligence', 'knowledge'),
      skill('Gang Territories', 3, 'intelligence', 'knowledge'),
      skill('Local Hangouts', 4, 'intelligence', 'knowledge'),
      skill('Magic Background', 2, 'intelligence', 'knowledge'),
      skill('Matrix Games', 3, 'intelligence', 'knowledge'),
      spell('Chaotic World (F4)'),
      spell('Clout (F4)'),
      spell('Detect Enemies (F3)'),
      spell('Hot Potato (F3)'),
      spell('Increase Reflexes (+2) (F3)'),
      spell('Powerball (F4)'),   // LBB p.61: Powerball, not Powerbolt — TODO 84
      spell('Treat (F4)'),
      armor('Armor Jacket', 5, 3),
      gear('Beretta Model 101T'),
      gear('Expendable Fetishes'),
      gear('Power Focus (Rating 1)'),
      gear('Spraypaint'),
    ],
  },
  {
    ...baseActor('Hermetic Academic', 61, {
      metatype: 'human', pr: 1, karma: 2,
      body: 3, quickness: 4, strength: 2, charisma: 4, intelligence: 6, willpower: 6,
      magic: 8,
      grade: 2, metamagic: [['centering', 'Incantations'], ['psychometry']],
      magicTradition: 'Hermetic',
    }),
    items: [
      skill('Aura Reading', 4, 'intelligence'),
      skill('Conjuring', 6, 'willpower'),
      skill('Etiquette', 4, 'charisma', 'active', 'Academic 6, Magical 8'),
      skill('Instruction', 5, 'charisma', 'active', 'Magic 7'),
      skill('Sorcery', 6, 'willpower'),
      skill('Academic Politics', 6, 'intelligence', 'knowledge'),
      skill('History', 5, 'intelligence', 'knowledge'),
      skill('Library Research', 5, 'intelligence', 'knowledge'),
      skill('Magic Esoterica', 5, 'intelligence', 'knowledge'),
      skill('Magic Theory', 6, 'intelligence', 'knowledge'),
      spell('Alter Memory (F4)'),
      spell('Awaken (F3)'),
      spell('Compel Truth (F5)'),
      spell('Double Image (F4)'),
      spell('Glue (F4)'),
      spell('Levitate (F4)'),
      spell('Magic Fingers (F4)'),
      spell('Makeover (F3)'),
      spell('Phantasm (F5)'),
      spell('Thunderclap (F4)'),
      spell('Treat (F4)'),
      gear('Hermetic Library (Rating 7)'),
      gear('Various Magical Tomes'),
    ],
  },

  // ── p.62 — To Serve and Protect ───────────────────────────────────────────
  {
    ...baseActor('Highway Patrol', 62, {
      metatype: 'human', pr: 3, karma: 3,
      body: 5, quickness: 4, strength: 6, charisma: 3, intelligence: 4, willpower: 4,
      essence: 0.2, /* ⚠ The book (p.62) lists NO reflex cyberware and prints INIT: 4 + 1D6, so the
       * previous boosted(1) was unsupported — it made this contact roll 2D6. */
      reflex: noBonus(),
    }),
    items: [
      // ⚠ TWO SKILLS — "Bike or Car 6, Bike or Car B/R 3". Same mis-parse as Taxi Driver.
      skill('Bike or Car', 6, 'reaction'),
      skill('Bike or Car B/R', 3, 'reaction'),
      skill('Etiquette', 3, 'charisma', 'active', 'Police 5, Street 4'),
      skill('Gunnery', 3, 'intelligence'),
      skill('Pistols', 5, 'quickness'),
      skill('Submachine Guns', 5, 'quickness'),
      skill('Stealth', 3, 'quickness', 'active', 'Vehicle 5'),
      skill('City Knowledge', 5, 'intelligence', 'knowledge'),
      skill('Go-Gangs', 5, 'intelligence', 'knowledge'),
      skill('Highways', 7, 'intelligence', 'knowledge'),
      skill('Law', 5, 'intelligence', 'knowledge'),
      skill('Police Procedure', 5, 'intelligence', 'knowledge'),
      skill('S&M Clubs', 4, 'intelligence', 'knowledge'),
      skill('Smuggler Routes', 3, 'intelligence', 'knowledge'),
      skill('Smuggler Tricks', 4, 'intelligence', 'knowledge'),
      cyberware('Cybereyes', 0),
      cyberware('Flare Compensation', 0.1, 'Standard', 'Sensory'),
      cyberware('Thermographic', 0),
      cyberware('Electronic Vision Magnification 3', 0),
      cyberware('Cyberlegs (Cyberholster in right leg)', 0),
      cyberware('Smartlink 2', 1.7),
      cyberware('Vehicle Control Rig 2', 4, 'Standard', 'Matrix'),
      armor('Armor Vest with Plates', 4, 3),
      armor('Helmet', 2, 1),
      gear('HK227-S'),
      gear('Colt Manhunter'),
      gear('Stun Baton'),
      gear('Radio [Rating 6]'),
      gear('Jackstopper'),
      gear('Plastic Restraints'),
      gear('Mage Mask'),
      gear('Lone Star Honda 3220 Turbo'),
    ],
  },
  {
    ...baseActor('SWAT Team Member', 62, {
      metatype: 'ork', pr: 4, karma: 4,
      body: 6, quickness: 5, strength: 7, charisma: 3, intelligence: 4, willpower: 5,
      essence: 4.96,
    }),
    items: [
      skill('Athletics', 6, 'body'),
      skill('Clubs', 4, 'strength'),
      skill('Demolitions', 2, 'intelligence'),
      skill('Leadership', 4, 'charisma'),
      skill('Pistols', 4, 'quickness'),
      skill('Rifles', 7, 'quickness'),
      skill('Small Unit Tactics', 6, 'intelligence'),
      skill('Stealth', 4, 'quickness', 'active', 'Sneaking 6'),
      skill('Unarmed Combat', 5, 'strength'),
      skill('City Knowledge', 5, 'intelligence', 'knowledge'),
      skill('Police Procedures', 5, 'intelligence', 'knowledge'),
      skill('Psychology', 4, 'intelligence', 'knowledge'),
      skill('Strip Clubs', 3, 'intelligence', 'knowledge'),
      skill('Tactics', 7, 'intelligence', 'knowledge'),
      skill('Terrorist Groups', 4, 'intelligence', 'knowledge'),
      cyberware('Cybereyes', 0, 'Alpha'),
      cyberware('Electronic Vision Magnification 3', 0, 'Alpha'),
      cyberware('Low Light', 0, 'Alpha'),
      cyberware('Thermographic', 0, 'Alpha'),
      cyberware('Smartlink 2', 0.44, 'Alpha'),
      cyberware('Reaction Enhancers 2', 0.6, 'Alpha', 'Neural'),
      bioware('Synaptic Accelerator', 1),
      armor('Armor Vest with Plates', 4, 3),
      armor('Helmet', 2, 1),
      gear('Colt Manhunter'),
      gear('Ranger Arms SM-3'),
    ],
  },

  // ── p.63 — To Serve and Protect (cont.) ──────────────────────────────────
  {
    ...baseActor('Police Chief', 63, {
      metatype: 'human', pr: 3, karma: 4,
      body: 3, quickness: 3, strength: 3, charisma: 4, intelligence: 5, willpower: 4,
      essence: 3.75,
    }),
    items: [
      skill('Etiquette', 4, 'charisma', 'active', 'Media 6, Police 6'),
      skill('Interrogation', 4, 'charisma'),
      skill('Leadership', 5, 'charisma'),
      skill('Negotiation', 4, 'charisma', 'active', 'Bargaining 5'),
      skill('Pistols', 4, 'quickness'),
      skill('Administration', 5, 'intelligence', 'knowledge'),
      skill('All Night Diners', 3, 'intelligence', 'knowledge'),
      skill('Law', 5, 'intelligence', 'knowledge'),
      skill('Law Enforcement Agencies', 5, 'intelligence', 'knowledge'),
      skill('Organized Crime', 3, 'intelligence', 'knowledge'),
      skill('Police Procedures', 6, 'intelligence', 'knowledge'),
      skill('Psychology', 5, 'intelligence', 'knowledge'),
      skill('Rumor Mill', 4, 'intelligence', 'knowledge'),
      cyberware('Datajack', 0.2, 'Standard', 'Headware'),
      cyberware('Headware Memory [150 Mp]', 0.15, 'Standard', 'Headware'),
      cyberware('Headware Radio 5', 0),
      cyberware('Smartlink 2', 1.9),
      armor('Lined Coat', 4, 2),
      gear('Ruger Super Warhawk'),
      gear('Pocket Secretary'),
      gear('Buick Park Avenue'),
    ],
  },
  {
    // Attribute/INIT header line for this entry falls at a page break in the
    // source and was not legible in the extracted scan — only the tail of its
    // block (Knowledge Skills onward) survived. Metatype/attributes left at
    // schema defaults; skills/cyberware/gear below are verbatim from source.
    /* ⚠ **This record was a stub**: metatype `elf`, no PR, no karma, and every attribute
     * left at the function's default of 3. The book (p.63) gives Dwarf, `B Q S I W C E R PR
     * = 4 4 5 3 4 2 4.3 3 3` and `Dice Pools: Combat 5, Karma 2`. Corrected 2026-09-01.
     * ⚠ Essence 4.3 implies cyberware this entry does not list; left unstated rather than
     * inventing an implant to carry the cost. */
    ...baseActor('Metroplex Guardsman', 63, {
      metatype: 'dwarf', pr: 3, karma: 2,
      body: 4, quickness: 4, strength: 5, intelligence: 3, willpower: 4, charisma: 2,
      essence: 4.3,
    }),
    items: [
      skill('Clubs', 3, 'strength'),
      skill('Etiquette', 1, 'charisma', 'active', 'Corporate 2, Street 2'),
      skill('Submachine Guns', 5, 'quickness'),
      skill('Unarmed Combat', 4, 'strength'),
      skill('City Knowledge', 5, 'intelligence', 'knowledge'),
      skill('Matrix Games', 3, 'intelligence', 'knowledge'),
      skill('Military Theory', 2, 'intelligence', 'knowledge'),
      skill('Tactics', 5, 'intelligence', 'knowledge'),
      cyberware('Cybereyes', 0),
      cyberware('Flare Compensation', 0.1, 'Standard', 'Sensory'),
      cyberware('Low-Light', 0),
      cyberware('Thermographic', 0),
      cyberware('Smartlink 2', 0),
      armor('Armor Jacket', 5, 3),
      gear('Ingram Smartgun'),
    ],
  },

  // ── p.64 — To Serve and Protect (cont.) ──────────────────────────────────
  {
    ...baseActor('Forensics Expert', 64, {
      metatype: 'elf', pr: 3, karma: 2,
      body: 3, quickness: 5, strength: 3, charisma: 5, intelligence: 5, willpower: 4,
    }),
    items: [
      skill('Biotech', 5, 'intelligence'),
      skill('Computer', 3, 'intelligence'),
      skill('Etiquette', 3, 'charisma', 'active', 'Police 4'),
      skill('Pistols', 3, 'quickness'),
      skill('Stealth', 3, 'quickness'),
      skill('Chemistry', 5, 'intelligence', 'knowledge'),
      skill('Classical Music', 3, 'intelligence', 'knowledge'),
      skill('Criminology', 5, 'intelligence', 'knowledge'),
      skill('Evidence Analysis', 5, 'intelligence', 'knowledge'),
      skill('Forensics', 6, 'intelligence', 'knowledge'),
      skill('Medicine', 3, 'intelligence', 'knowledge'),
      skill('Physics', 3, 'intelligence', 'knowledge', 'Ballistics 5'),
      skill('Police Procedures', 5, 'intelligence', 'knowledge'),
      armor('Armor Jacket', 5, 3),
      gear('Predator 2'),
      gear('Forensics Kit'),
      gear('Palmtop Computer'),
    ],
  },
  {
    ...baseActor('Prison Guard', 64, {
      metatype: 'ork', pr: 3, karma: 2,
      body: 7, quickness: 4, strength: 6, charisma: 2, intelligence: 3, willpower: 3,
      essence: 6,
    }),
    items: [
      skill('Clubs', 4, 'strength'),
      skill('Etiquette', 2, 'charisma', 'active', 'Police 4, Street 4'),
      skill('Intimidation', 4, 'charisma'),
      skill('Pistols', 4, 'quickness'),
      skill('Unarmed Combat', 5, 'strength'),
      skill('Contraband', 4, 'intelligence', 'knowledge'),
      skill('Penology', 3, 'intelligence', 'knowledge'),
      skill('Police Procedure', 3, 'intelligence', 'knowledge'),
      skill('Prison Gangs', 4, 'intelligence', 'knowledge'),
      skill('Psychology', 4, 'intelligence', 'knowledge', 'Prison Populations 6'),
      skill('Tattoos', 4, 'intelligence', 'knowledge'),
      armor('Armor Jacket', 5, 3),
      gear('Browning Max-Power'),
      gear('Stun Baton'),
    ],
  },

  // ── p.65 — Essential Services: Workers ───────────────────────────────────
  {
    ...baseActor('DocWagon Paramedic', 65, {
      metatype: 'human', pr: 3, karma: 2,
      body: 5, quickness: 5, strength: 4, charisma: 3, intelligence: 4, willpower: 4,
      essence: 4.55,
    }),
    items: [
      skill('Athletics', 2, 'body'),
      skill('Biotech', 5, 'intelligence', 'active', 'First Aid 7'),
      skill('Car', 5, 'reaction'),
      skill('Etiquette', 3, 'charisma', 'active', 'Street 4'),
      skill('Pistols', 2, 'quickness'),
      skill('Anatomy', 4, 'intelligence', 'knowledge'),
      skill('City Knowledge', 5, 'intelligence', 'knowledge'),
      skill('Medicine', 3, 'intelligence', 'knowledge'),
      skill('Pharmacy', 4, 'intelligence', 'knowledge'),
      skill('Physiology', 3, 'intelligence', 'knowledge'),
      skill('Roleplaying Games', 3, 'intelligence', 'knowledge'),
      cyberware('Boosted Reflexes 1', 0.5, 'Standard', 'Neural'),
      cyberware('Cybereyes', 0),
      cyberware('Low Light', 0),
      cyberware('Thermographic', 0),
      cyberware('Headware Radio 5', 0.95),
      armor('Armor Jacket', 5, 3),
      gear('Medkit [Rating 5]'),   // MJLBB p.65 "medkit 5" — a Rating 5 medkit, not five medkits (rules check 0.7.0)
      gear('Slap Patches'),
    ],
  },
  {
    ...baseActor('Elite Black Clinic Cybersurgeon', 65, {
      metatype: 'elf', pr: 2, karma: 4,
      body: 3, quickness: 7, strength: 3, charisma: 3, intelligence: 6, willpower: 5,
      essence: 5.16,
    }),
    items: [
      skill('Biotech', 5, 'intelligence', 'active', 'Cybertechnology Implantation 10, Surgery 9, Transimplant Surgery 9'),
      skill('Computer', 3, 'intelligence', 'active', 'Cybernetics 6'),
      skill('Etiquette', 4, 'charisma', 'active', 'Corporate 5, Medical 6'),
      skill('Instruction', 4, 'charisma', 'active', 'Medical Techniques 7'),
      skill('Anatomy', 5, 'intelligence', 'knowledge'),
      skill('Cybertechnology', 8, 'intelligence', 'knowledge'),
      skill('Fine Art', 5, 'intelligence', 'knowledge'),
      skill('Fine Wines', 6, 'intelligence', 'knowledge'),
      skill('Golf', 5, 'intelligence', 'knowledge'),
      skill('Medicine', 9, 'intelligence', 'knowledge'),
      skill('Nanotechnology', 6, 'intelligence', 'knowledge'),
      skill('Pharmacology', 7, 'intelligence', 'knowledge'),
      cyberware('Cybereyes', 0, 'Beta'),
      cyberware('Image Link', 0, 'Beta'),
      cyberware('Microscopic Vision', 0.34, 'Beta'),
      cyberware('Datajack', 0.2, 'Beta', 'Headware'),
      cyberware('Headware Memory [300 Mp]', 0.3, 'Beta', 'Headware'),
      bioware('Cerebral Booster 1', 0.6, 'Standard', 'Neurological'),
      bioware('Clean Metabolism', 0),
      bioware('Mnemonic Enhancer 2', 0.6, 'Standard', 'Neurological'),
      gear('Tailored Clothing'),
      gear('Pocket Secretary'),
      gear('Truman Paradiso Simsense Deck'),
      gear('Eurocar Westwind'),
    ],
  },

  // ── p.66 — Essential Services: Workers (cont.) ───────────────────────────
  {
    ...baseActor('Paramed Shaman', 66, {
      metatype: 'dwarf', pr: 3, karma: 3,
      body: 4, quickness: 4, strength: 3, charisma: 4, intelligence: 5, willpower: 7,
      magic: 6,
      magicTradition: 'Shamanic', magicTotem: 'Bear',
    }),
    items: [
      skill('Aura Reading', 4, 'intelligence', 'active', 'Auras 6'),
      skill('Biotech', 5, 'intelligence', 'active', 'First Aid 7, Magical Health 8, Surgery 6'),
      skill('Conjuring', 6, 'willpower'),
      skill('Etiquette', 3, 'charisma', 'active', 'Magical 5, Medical 5'),
      skill('Pistols', 2, 'quickness'),
      skill('Sorcery', 6, 'willpower'),
      skill('Anatomy', 4, 'intelligence', 'knowledge'),
      skill('Herbalism', 3, 'intelligence', 'knowledge', 'Healing Plants 5'),
      skill('Magic Background', 4, 'intelligence', 'knowledge'),
      skill('Medicine', 5, 'intelligence', 'knowledge'),
      skill('Pilates', 4, 'intelligence', 'knowledge'),
      spell('Control Emotion (F4)'),
      spell('Cure Disease (F4)'),
      spell('Detect Life (F4)'),
      spell('Detox (F2)'),
      spell('Diagnose (F5)'),
      spell('Hibernate (F3)'),
      spell('Mindlink (F3)'),
      spell('Oxygenate (F4)'),
      spell('Stabilize (F6)'),
      spell('Sterilize (F3)'),
      spell('Treat (F7)'),
      armor('Armor Jacket', 5, 3),
      gear('Taser'),
      gear('Medkit [Rating 5]'),
      gear('Expendable and Reusable Fetishes'),
      gear('Various Herbs'),
    ],
  },
  {
    ...baseActor('Firefighter', 66, {
      metatype: 'ork', pr: 4, karma: 2,
      body: 7, quickness: 4, strength: 6, charisma: 3, intelligence: 3, willpower: 4,
      essence: 4.5,
    }),
    items: [
      skill('Athletics', 6, 'body'),
      skill('Biotech', 3, 'intelligence', 'active', 'First Aid 5'),
      skill('Car', 3, 'reaction', 'active', 'Fire Truck 5'),
      skill('Clubs', 4, 'strength'),
      skill('Demolitions', 3, 'intelligence'),
      skill('Gunnery', 2, 'intelligence', 'active', 'Water Cannon 4'),
      skill('Pole Arms', 4, 'strength'),
      skill('Spray Weapons', 3, 'strength', 'active', 'Firehose 5'),
      skill('Unarmed Combat', 3, 'strength'),
      skill('Card Games', 4, 'intelligence', 'knowledge'),
      skill('Disco', 3, 'intelligence', 'knowledge'),
      skill('Firefighting', 5, 'intelligence', 'knowledge'),
      skill('Local Bars', 4, 'intelligence', 'knowledge'),
      cyberware('Boosted Reflexes 1', 0.5, 'Standard', 'Neural'),
      cyberware('Tracheal (Air) Filter 10', 1),
      armor('Fire-resistant Coat (6 Points Fire Resistance)', 4, 2),
      gear('Fireaxe'),
      gear('Chip Player and Chips'),
      gear('Biomonitor'),
      gear('DocWagon Contract (Gold)'),
    ],
  },

  // ── p.67 — Essential Services: Workers (cont.) ───────────────────────────
  {
    ...baseActor('Dock Worker', 67, {
      /* ⚠ Willpower and Charisma were TRANSPOSED. The book's column order is
       * `B Q S I W C E R PR`, and p.67 reads `10 (11) 4 10 3 3 2 6 3 2` — so W3, C2, not
       * W2, C3. Corrected 2026-09-01.
       * ⚠ Body is printed `10 (11)`. This file's stated convention is to use the effective
       * value, but Essence 6 means no cyberware is paying for it, so the source of the +1 is
       * unclear and the base is left at 10 rather than guessed. */
      metatype: 'troll', pr: 2, karma: 2,
      body: 10, quickness: 4, strength: 10, intelligence: 3, willpower: 3, charisma: 2,
      essence: 6,
    }),
    items: [
      skill('Athletics', 3, 'body'),
      skill('Car', 2, 'reaction', 'active', 'Forklift 4'),
      skill('Intimidation', 3, 'charisma'),
      skill('Unarmed Combat', 3, 'strength'),
      skill('Hard Liquor', 3, 'intelligence', 'knowledge'),
      skill('Local Bars', 5, 'intelligence', 'knowledge'),
      skill('Maritime Lore', 3, 'intelligence', 'knowledge'),
      skill('Shipping Routes', 3, 'intelligence', 'knowledge'),
      skill('Smuggling', 4, 'intelligence', 'knowledge'),
      skill('Union Organizing', 2, 'intelligence', 'knowledge'),
      skill('Urban Brawl Teams', 4, 'intelligence', 'knowledge'),
      skill('Warehouse Practices', 5, 'intelligence', 'knowledge'),
      gear('Hard Hat'),
      gear('Forklift'),
      gear('Ford Americar'),
    ],
  },
  {
    ...baseActor('Taxi Driver', 67, {
      metatype: 'ork', pr: 2, karma: 3,
      body: 5, quickness: 4, strength: 6, charisma: 3, intelligence: 3, willpower: 3,
      essence: 6,
    }),
    items: [
      skill('Biotech', 1, 'intelligence', 'active', 'First Aid 3'),
      skill('Car', 6, 'reaction'),
      skill('Car B/R', 3, 'intelligence'),
      skill('Etiquette', 3, 'charisma', 'active', 'Street 5'),
      skill('Pistols', 3, 'quickness'),
      skill('City Knowledge', 6, 'intelligence', 'knowledge'),
      skill('Gang Territories', 4, 'intelligence', 'knowledge'),
      skill('Immigration Law', 3, 'intelligence', 'knowledge'),
      skill('Rumor Mill', 5, 'intelligence', 'knowledge'),
      skill('Short Cuts', 4, 'intelligence', 'knowledge'),
      gear('Snacks'),
      gear('Radio [Rating 3]'),
      gear('Trid Chip Player and Chips'),
      gear('Taxi Cab'),
    ],
  },
  {
    ...baseActor('City Services Worker', 67, {
      metatype: 'dwarf', pr: 2, karma: 2,
      body: 5, quickness: 3, strength: 4, charisma: 2, intelligence: 3, willpower: 4,
      essence: 6,
    }),
    items: [
      // ⚠ The book gives Athletics 2 (Climbing 4), and lists "Electronics 3, Electronics B/R 4"
      // as SIBLING skills — the B/R was read as a parenthetical specialisation (TODO 88).
      skill('Athletics', 2, 'body', 'active', 'Climbing 4'),
      skill('Car', 2, 'reaction'),
      skill('Computer', 2, 'intelligence'),
      skill('Electronics', 3, 'intelligence'),
      skill('Electronics B/R', 4, 'intelligence'),
      skill('Etiquette', 3, 'charisma'),
      skill('Pistols', 2, 'quickness'),
      skill('Unarmed Combat', 2, 'strength'),
      skill('[Specialty Skill (Electrical Systems, Sewers, etc.)]', 5, 'intelligence', 'knowledge'),
      skill('City Knowledge', 5, 'intelligence', 'knowledge'),
      skill('Combat Biker', 3, 'intelligence', 'knowledge'),
      skill('Gang Territories', 3, 'intelligence', 'knowledge'),
      skill('Horror Trids', 4, 'intelligence', 'knowledge'),
      gear('Taser'),
      gear('Survival Knife'),
      gear('Flashlight'),
      gear('Cheap Chemsuit'),
      gear('Medkit [Rating 3]'),
      gear('Radio [Rating 3]'),
      gear('Wristphone'),
      gear('Tool Belt and Tools'),
    ],
  },
];

// ── Populate loop ─────────────────────────────────────────────────────────────

const pack = game.packs.get(PACK_ID);
if (!pack) {
  ui.notifications.error(`SR3E: Compendium pack "${PACK_ID}" not found. Update system.json and fully restart Foundry first.`);
} else {

  const existing = await pack.getDocuments();
  const ownNames = new Set(CONTACTS.map(c => c.name));
  const ownExisting = existing.filter(d => ownNames.has(d.name));
  let mode = 'create';
  if (existing.length > 0) {
    mode = 'cancel';
    await foundry.applications.api.DialogV2.wait({
      window: { title: "Mr. Johnson's Contacts — Already Populated" },
      content: `<p>The compendium already contains <strong>${existing.length}</strong> document(s),
                <strong>${ownExisting.length}</strong> of which match this macro's contact names.</p>
                <p>Clear those entries and recreate them, add more on top (duplicates), or cancel?</p>`,
      buttons: [
        { label: 'Clear & Recreate', action: 'clear', default: true, callback: () => { mode = 'clear'; } },
        { label: 'Add Anyway (duplicates)', action: 'add', callback: () => { mode = 'create'; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
  }

  if (mode !== 'cancel') {
    await pack.configure({ locked: false });

    if (mode === 'clear' && ownExisting.length > 0) {
      await pack.documentClass.deleteDocuments(ownExisting.map(d => d.id), { pack: pack.collection });
    }

    let created = 0;
    for (const charData of CONTACTS) {
      try {
        const { items = [], ...actorData } = charData;
        const tmpActor = await Actor.create(actorData, { renderSheet: false });
        if (items.length) await tmpActor.createEmbeddedDocuments('Item', items);
        await pack.importDocument(tmpActor);
        await tmpActor.delete();
        created++;
      } catch (err) {
        console.error(`SR3E | Failed to create "${charData.name}":`, err);
        ui.notifications.warn(`SR3E: Failed to create "${charData.name}" — see console (F12) for details.`);
      }
    }

    await pack.configure({ locked: true });

    ui.notifications.info(
      created === CONTACTS.length
        ? `SR3E: ${created} contacts added to the compendium.`
        : `SR3E: ${created}/${CONTACTS.length} created — ${CONTACTS.length - created} failed (check console).`
    );
  }
}
