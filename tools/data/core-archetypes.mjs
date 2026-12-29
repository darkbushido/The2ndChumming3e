/**
 * The 16 Sample Characters of the SR3 core rulebook — stats only, as the book prints them.
 *
 * Source: *Shadowrun, Third Edition* (FASA/FanPro, FAN25000) — the character page of each archetype
 * (pp.65-80) and its record sheet (pp.326-329, "Sample Character Record Sheets"). ⚠ The PDF is the
 * authority (PDF page = printed + 2). Only stats are entered: no flavour text, quotes or descriptions.
 *
 * ⚠ **Attributes are the book's FIRST number — the natural, unaugmented rating.** The parenthesised
 * figure is the augmented one; the system reaches it itself from the cyberware/adept items below
 * (and a troll's dermal armour), exactly as `SR3EActor._prepareCharacter` does. Entering the
 * augmented figure as the base would count the chrome twice.
 * ⚠ **The race is the book's race, never pre-converted** (SR3 p.56 racial modifiers are a rule on
 * top, applied by whoever plays the archetype as another race).
 *
 * Item DSL (`tools/build-core-archetypes.mjs` resolves each against the shipped packs):
 *   cy  cyberware      { n, r:rating, g:'Alpha', q:count, d:note }
 *   bw  bioware        sp  spell { n, f:Force, x:'Exclusive'|'Fetish' }       ap  adept power
 *   fw  firearm        { n, rounds:total carried, type:ammo type, loadedType:the type the carried rounds ARE (default regular), extra:[{n,type}], sl:smartlinked, acc:'…' }
 *   ml  melee / pr  projectile / th  thrown / ar  armor / am  ammunition / ge  gear { n, q }
 */

// ── helpers ──────────────────────────────────────────────────────────────────────────────
const act = (name, rating, spec = '') => ({ tier: 'active', name, rating, spec });
const knw = (name, rating, spec = '') => ({ tier: 'knowledge', name, rating, spec });
const lan = (name, rating, rw, spec = '') => ({ tier: 'language', name, rating, rw, spec });

const cy = (n, o = {}) => ({ t: 'cy', n, ...o });
/** A mod that sits inside cyberears/cybereyes' free .5 Essence (SR3 p.62 worked example) — a real item, but it costs no Essence of its own. */
const inn = (n, o = {}) => cy(n, { ...o, free: true });
const al = (n, o = {}) => cy(n, { g: 'Alpha', ...o });
const bw = (n, o = {}) => ({ t: 'bw', n, ...o });
const sp = (n, f, x = '') => ({ t: 'sp', n, f, x });
const ap = (n, o = {}) => ({ t: 'ap', n, ...o });
const fw = (n, o = {}) => ({ t: 'fw', n, ...o });
const ml = (n, o = {}) => ({ t: 'ml', n, ...o });
const pr = (n, o = {}) => ({ t: 'pr', n, ...o });
const th = (n, o = {}) => ({ t: 'th', n, ...o });
const ar = (n, o = {}) => ({ t: 'ar', n, ...o });
const am = (n, o = {}) => ({ t: 'am', n, ...o });
const ge = (n, o = {}) => ({ t: 'ge', n, ...o });

/** `skills` helper for a spec printed as `Clubs (Rattan Sticks) 5 (7)` → act('Clubs', 5, 'Rattan Sticks 7'). */

export const CORE_ARCHETYPES = [
  {
    key: 'adept', name: 'The Adept', page: 65, sheet: 326, race: 'human',
    priorities: { race: 'E', attributes: 'A', skills: 'C', resources: 'D', magic: 'B' },
    attrs: { b: 5, q: 6, s: 6, c: 3, i: 6, w: 4, e: 6, m: 6 },
    magic: { tradition: 'Somatic', type: 'Adept' },
    nuyen: 248, lifestyle: 'Low Lifestyle (5 months)',
    contacts: ['Fixer (Level 1)', 'Professional Bodyguard (Level 1)'],
    resources: 20000,
    skills: [
      act('Athletics', 6), act('Clubs', 5, 'Rattan Sticks 7'), act('Etiquette', 3), act('Stealth', 6),
      act('Throwing Weapons', 6), act('Unarmed Combat', 6),
      lan('Chinese', 4, 2), lan('English', 5, 2), lan('Filipino', 4, 2),
      knw('Legendary Martial Artists', 3), knw('Magic Background', 4), knw('Medicine', 4), knw('Meditation', 4),
      knw('Philosophy', 4), knw('Professional Bodyguarding', 4), knw('Sculpture', 3),
    ],
    items: [
      ap('Imp. Physical Attr.(STR)*', { level: 1, label: 'Improved Strength (1)' }),
      ap('Imp Abl Combat Skl*->', { level: 1, label: 'Improved Unarmed Combat (1)', skill: 'Unarmed Combat' }),
      ap('Imp. Reflexes', { r: 1, label: 'Increased Reflexes (1)' }),
      ap('Killing Hands STR(Medium)', { label: 'Killing Hands (M)' }),
      ap('Pain Resistance*', { level: 3, label: 'Pain Resistance (3)' }),
      th('Cue Ball', { q: 5, dmg: '7L Stun', cat: 'THR', skill: 'Throwing Weapons' }),
      ml('Rattan Stick', { d: '8L, +1 Reach' }),
      ml('Shock Glove'),
      ar('Armor Jacket'),
      ge('Climbing Gear'), ge('Flash-Pak'), ge('Jammer', { r: 5 }), ge('Low-light Goggles'),
      ge('Micro-Transceiver', { r: 5 }), ge('Pocket Secretary'), ge('Stim Patch', { r: 4, q: 5 }),
      ge('Tranq Patch', { r: 5, q: 3 }),
    ],
    notes: ['Magic taken as Priority B'],
  },
  {
    key: 'combat-decker', name: 'Combat Decker', page: 66, sheet: 326, race: 'ork',
    priorities: { race: 'D', attributes: 'C', skills: 'B', resources: 'A' },
    attrs: { b: 6, q: 4, s: 5, c: 2, i: 5, w: 5, e: 1.54, m: 0 },
    nuyen: 250, lifestyle: 'Low Lifestyle (2 months), Middle Lifestyles (2 months)',
    contacts: ['Bartender (Level 1)', 'Fixer (Level 1)', 'Mercenary (Level 1)', 'Renraku Corporate Decker (Level 2)', 'Technician (Level 2)'],
    resources: 1000000,
    skills: [
      act('Bike', 4), act('Computer', 6), act('Computer B/R', 4), act('Cyber Implant Combat', 4, 'Spur 6'),
      act('Electronics B/R', 4), act('Etiquette', 1, 'Matrix 3'), act('Pistols', 5), act('Stealth', 4), act('Unarmed Combat', 4),
      lan('English', 3, 2, 'Decker Lingo 5'), lan('Japanese', 3, 1),
      knw('Data Havens', 5), knw('Jackpoint Locations', 4), knw('Matrix Gangs', 4), knw('Seattle Corporate Hosts', 4),
      knw('Seedy Ork Bars', 4), knw('20th Century Comic Books', 4),
    ],
    items: [
      al('Datajack', { q: 2 }), al('Memory', { r: 200, d: 'Headware Memory, 200 Mp' }), al('Radio', { r: 5 }),
      cy('Obvious Cyberarm', { d: 'Obvious Cyberlimb' }),
      cy('Smartlink (Cyberlimb)'), cy('Strength Enhancement', { r: 2 }), cy('Spur, Retractable (Cyberlimb)'),
      al('Wired Reflexes', { r: 1 }), al('Reflex Trigger', { r: 1 }),
      fw('Ceska Black Scorpion', { rounds: 50, sl: true, extra: [{ rounds: 20, type: 'explosive' }] }),
      ar('Armor Jacket'),
      ge('CMT Avatar', { d: 'MPCP 7, Response Increase 1' }),
      ge('Computer Shop'), ge('Yamaha Rapier', { d: 'with datajack port' }),
    ],
    programs: ['Analyze 4', 'Armor 6', 'Attack 6D', 'Browse 6', 'Cloak 4', 'Commlink 5', 'Deception 6', 'Decrypt 6',
      'Killjoy 5', 'Medic 6', 'Read/Write 5', 'Relocate 5', 'Scanner 4', 'Sleaze 6', 'Spoof 4'],
    notes: ['Natural low-light vision'],
  },
  {
    key: 'combat-mage', name: 'Combat Mage', page: 67, sheet: 326, race: 'troll',
    priorities: { race: 'C', attributes: 'B', skills: 'E', resources: 'D', magic: 'A' },
    attrs: { b: 6, q: 5, s: 6, c: 4, i: 4, w: 6, e: 6, m: 6 },
    magic: { tradition: 'Hermetic', type: 'Full Magician' },
    nuyen: 25, lifestyle: 'Low Lifestyle (1 month)', contacts: ['Talismonger (Level 1)', 'Triad Enforcer (Level 1)'],
    resources: 20000,
    skills: [
      act('Conjuring', 6), act('Etiquette', 2, 'Street 4'), act('Intimidation', 4), act('Edged Weapons', 4, 'Sword 6'),
      act('Sorcery', 5, 'Spellcasting 7'), act('Submachine Guns', 3),
      lan('Chinese', 1, 0, 'Triad 3'), lan('English', 3, 1, 'Cityspeak 5'),
      knw('Gang Identification', 4), knw('Magic Background', 4), knw('Paranormal Animals', 1, 'Urban 3'),
      knw('Redmond Barrens', 4), knw('Seattle Ork Underground', 4), knw('Triad Politics', 2),
    ],
    items: [
      sp('Heal', 4), sp('Increase Reaction', 3), sp('Lightning Bolt', 4), sp('Manaball', 5, 'Exclusive'),
      sp('Manabolt', 4), sp('Powerball', 5, 'Exclusive'), sp('Stunbolt', 4),
      fw('Uzi III', { rounds: 50, d: 'troll-customized' }),
      ml('Sword', { d: '8M, +1 Reach' }),
      ar('Secure Ultra-Vest'),
      ge('Conjuring Materials', { r: 5, d: 'Force 5' }),
      ge('Expendable Spell Focus (Combat)', { q: 2, d: 'Force 2' }),
    ],
    notes: ['Natural dermal armor, thermographic vision, +1 Reach', 'Spells listed with (E) are Exclusive spells', 'Magic taken as Priority A'],
  },
  {
    key: 'covert-ops-specialist', name: 'Covert Ops Specialist', page: 68, sheet: 326, race: 'elf',
    priorities: { race: 'C', attributes: 'D', skills: 'A', resources: 'B' },
    attrs: { b: 3, q: 5, s: 3, c: 6, i: 4, w: 3, e: 3.22, m: 0 },
    nuyen: 0, lifestyle: 'High Lifestyle (2 months), 2 Middle Lifestyles (2 months each)',
    contacts: ['Fixer (Level 1)', 'Lone Star Cop (Level 1)', 'Novatech Suit (Level 1)', 'Yamatetsu Business Manager (Level 1)'],
    resources: 400000,
    skills: [
      act('Athletics', 6), act('Clubs', 3, 'Stun Baton 5'), act('Computer', 4), act('Electronics', 3, 'Maglock Systems 5'),
      act('Etiquette', 5, 'Corporate 7'), act('Negotiation', 5, 'Fast Talking 7'), act('Pistols', 4), act('Stealth', 6),
      act('Unarmed Combat', 3, 'Kick Attacks 5'),
      lan('English', 4, 2), lan('Japanese', 4, 2),
      knw('Corporate Finances', 4), knw('Corporate Politics', 4), knw('Elven Wines', 1), knw('Japanese Culture', 4),
      knw('Modern Jazz', 1), knw('Psychology', 4),
    ],
    items: [
      cy('Boosted Reflexes', { r: 1 }),
      al('Cyberears', { replacement: true }), inn('Ear Dampener', { g: 'Alpha' }), inn('Ear Hearing Amplification', { g: 'Alpha' }), inn('Ear Recorder', { g: 'Alpha' }),
      al('Eyes, Cyber Replacement', { d: 'Cybereyes' }),
      al('Eyes, Camera'), inn('Eyes, Flare Compensation', { g: 'Alpha' }), inn('Eyes, Low-Light', { g: 'Alpha' }),
      inn('Eyes, Retinal Duplication', { r: 3, g: 'Alpha' }), inn('Eyes, Thermographic', { g: 'Alpha' }),
      al('Datajack'), al('Memory', { r: 150, d: 'Headware Memory, 150 Mp' }), al('Radio', { r: 6 }), al('Smartlink'),
      fw('Defiance Super Shock', { rounds: 40, type: 'regular', sl: true, d: 'with 40 taser darts' }),
      fw('Walther Palm Pistol', { rounds: 15, loadedType: 'exExplosive', sl: true }),
      ml('Stun Baton'),
      ar('Armor Clothing', { d: 'Secure Armored Clothing', b: 3, i: 0 }),
      ge('Climbing Gear'), ge('Dataline Tap', { r: 6 }), ge('Electronics Tools Kit'), ge('Flash-Pak'), ge('Magnifying Goggles'),
      ge('Grapple Gun'), ge('Large Flashlight'), ge('Pocket Secretary'), ge('Respirator', { d: 'with Pressure Regulator' }),
      ge('Scanner', { r: 6 }), ge('Sequencer', { r: 4 }), ge('Stealth Grapple Line', { d: '100m, and Catalyst Stick' }),
      ge('Tabletop Computer', { d: '200 MP' }), ge('Tranq Patch', { r: 5, q: 5 }), ge('Tres Chic Clothing'),
      ge('Tracking Signal (AOD)', { r: 6 }), ge('Signal Locator (AOD)', { r: 6 }), ge('Wristphone', { d: 'with Flip-up Screen' }),
    ],
    notes: ['Lost natural low-light vision due to cyber replacements'],
  },
  {
    key: 'drone-rigger', name: 'Drone Rigger', page: 69, sheet: 327, race: 'dwarf',
    priorities: { race: 'D', attributes: 'C', skills: 'A', resources: 'B' },
    attrs: { b: 5, q: 5, s: 5, c: 3, i: 5, w: 5, e: 1.43, m: 0 },
    nuyen: 460, lifestyle: '2 Middle Lifestyles (3 months each)',
    contacts: ['Mafia Bookie (Level 1)', 'Mechanic (Level 2)', 'Media Snoop (Level 1)'],
    resources: 400000,
    skills: [
      act('Car', 5), act('Car B/R', 3), act('Computer', 3), act('Electronics', 5), act('Electronics B/R', 4), act('Etiquette', 3),
      act('Gunnery', 6), act('Pistols', 4), act('Rotor Aircraft', 5), act('Rotor Aircraft B/R', 3),
      act('Vector Thrust Aircraft', 5), act('Vector Thrust Aircraft B/R', 3),
      lan('English', 6, 3),
      knw('Computer Background', 4), knw('Mafia Finances', 4), knw('Opera', 3), knw('Pirate Trid Broadcasters', 5),
      knw('Safehouse Locations', 4), knw('Seattle Junkyards', 5),
    ],
    items: [
      al('Eyes, Cyber Replacement', { d: 'Cybereyes' }), inn('Eyes, Image Link', { g: 'Alpha' }), inn('Eyes, Thermographic', { g: 'Alpha' }), inn('Eyes, Flare Compensation', { g: 'Alpha' }),
      cy('Commlink', { r: 5 }), al('Datajack', { q: 2 }), al('Memory', { r: 100, d: 'Headware Memory, 100 Mp' }), al('Radio', { r: 5 }), al('Knowsoft Link'),
      al('Smartlink'), al('Vehicle Control Rig', { r: 2 }),
      fw('Browning Max-Power', { rounds: 50, sl: true }),
      ar('Armor Jacket'),
      ge('Chrysler-Nissan Jackrabbit', { d: 'rigged, remote controllable, dwarf-adjusted' }),
      ge('Cyberspace Designs Dalmatian Drone'),
      ge('Electronics Tools Kit'),
      ge('GM-Nissan Doberman Drone', { d: 'with Ingram Valiant LMG (smartlinked, 100 rounds) and Defiance Supershock (smartlinked, 10 taser darts)' }),
      ge('MCT-Nissan Roto-Drone', { d: 'with Internal Firmpoint and Laser Microphone (Rating 6)' }),
      ge('Remote Control Deck', { r: 6, d: 'with AV Screen Display, Intercom, and 4 Hitcher Jacks' }),
      ge('Pocket Secretary'), ge('Vehicle Shop'), ge('Vehicle Tools Kit'),
    ],
    notes: ['Lost natural thermographic vision due to cyberware', 'Resistance (+2 Body) to any Disease or Toxin'],
  },
  {
    key: 'face', name: 'The Face', page: 70, sheet: 327, race: 'elf',
    priorities: { race: 'C', attributes: 'B', skills: 'D', resources: 'A' },
    attrs: { b: 3, q: 6, s: 3, c: 8, i: 6, w: 4, e: 4.26, m: 0 },
    nuyen: 635, lifestyle: '2 High Lifestyles (4 months each), Low Lifestyle (10 months), Luxury Lifestyle (1 month)',
    contacts: ['Big 10 Megacorporate Contacts (1 each, Level 1)', 'Club Owner (Level 1)', 'Decker (Level 2)', 'Fence (Level 1)',
      'Fixer (Level 2)', 'Government Official (Level 2)', 'Lone Star Cop (Level 1)', 'Mafia Sottocapo (Level 2)',
      'Street Mage (Level 1)', 'Technician (Level 1)', 'Triad Soldier (Level 1)', 'Yakuza Soldier (Level 1)',
      '10 Other Level 1 Contacts as appropriate'],
    resources: 1000000,
    skills: [
      act('Car', 2), act('Etiquette', 6), act('Interrogation', 6), act('Negotiation', 6),
      act('Pistols', 2, 'Fichetti Security 4'), act('Stealth', 4), act('Unarmed Combat', 2, 'Carromeleg 4'),
      lan('English', 5, 2), lan('Sperethiel', 4, 2),
      knw('Elven Society', 4), knw('Esoteric Trivia', 4), knw('Literature', 3), knw('Megacorporate Politics', 5),
      knw('Modern Art', 4), knw('Seattle High Society', 5), knw('Underworld Politics', 5),
    ],
    items: [
      al('Datajack'), cy('Eyes, Disp Link', { g: 'Alpha' }), al('Ear Recorder'), al('Memory', { r: 150, d: 'Headware Memory, 150 Mp' }), al('Knowsoft Link'),
      cy('Eyes, Retinal Clock', { g: 'Alpha' }), cy('Eyes, Retinal Duplication', { r: 5 }), cy('Sound Filter', { r: 5, d: 'Select Sound Filter' }),
      cy('Voice Modulator'), cy('Voice Modulator, Playback'), cy('Voice Modulator, Second Pattern', { r: 6 }),
      fw('Fichetti Security 500', { rounds: 50, d: 'with concealable holster' }),
      fw('Fichetti Security 500a', { rounds: 50, acc: 'Silencer' }),
      ar('Real Leather Jacket'), ar('Secure Long Coat'),
      ge('Bug Scanner', { r: 6 }), ge('Dataline Scanner', { r: 6 }), ge('Eurocar Westwind 2000 Turbo', { d: 'with datajack port' }),
      ge('DocWagon Contract, Gold', { d: '1 year' }), ge('Micro-Camcorder'), ge('Micro-Transceiver', { r: 5 }), ge('Pocket Secretary'),
      ge('Samuvani Criscraft Otter'), ge('Tres Chic Clothing'), ge('Vidlink Transmitter', { r: 5 }), ge('White Noise Generator', { r: 5 }),
      ge('Wristphone', { d: 'with Flip-up Screen' }),
    ],
    notes: ['Natural low-light vision'],
  },
  {
    key: 'investigator', name: 'The Investigator', page: 71, sheet: 327, race: 'ork',
    priorities: { race: 'D', attributes: 'B', skills: 'A', resources: 'C' },
    attrs: { b: 5, q: 5, s: 5, c: 5, i: 5, w: 5, e: 6, m: 0 },
    nuyen: 398, lifestyle: '2 Low Lifestyles (3 months each)',
    contacts: ['Bartender (Level 1)', 'Decker (Level 1)', 'Lone Star Detective (Level 2)'],
    resources: 90000,
    skills: [
      act('Athletics', 3), act('Biotech', 3), act('Car', 3), act('Computer', 5), act('Electronics', 4), act('Etiquette', 5),
      act('Interrogation', 5), act('Intimidation', 4), act('Negotiation', 5), act('Pistols', 4), act('Stealth', 5), act('Unarmed Combat', 4),
      lan('English', 4, 2, 'Cityspeak 6'), lan('Spanish', 3, 1),
      knw('Chemistry', 2, 'Pharmaceuticals 4'), knw('Forensics', 4), knw('Gang Identification', 4), knw('Magic Background', 2),
      knw('Medicine', 4), knw('Police Procedures', 4), knw('Underworld Politics', 4),
    ],
    items: [
      fw('Browning Max-Power', { rounds: 50, acc: 'Laser Sight', d: 'with concealable holster' }),
      ar('Secure Long Coat'),
      ge('DocWagon Contract, Basic', { d: '1 year' }), ge('Bug Scanner', { r: 6 }), ge('Electronics Tools Kit'), ge('Ford Americar'),
      ge('Dataline Tap', { r: 6 }), ge('Large Flashlight'), ge('Laser Microphone', { r: 4 }), ge('Low-Light Binoculars'), ge('Medkit'),
      ge('Micro-Camcorder'), ge('Plasteel Restraints', { q: 2, d: 'pairs' }), ge('Pocket Secretary'), ge('Scanner', { r: 6 }),
      ge('Sequencer', { r: 4 }), ge('Shotgun Microphone', { r: 5 }), ge('Stim Patch', { r: 4, q: 2 }),
      ge('Tracking Signal (AOD)', { r: 5 }), ge('Signal Locator (AOD)', { r: 5 }), ge('Tranq Patch', { r: 5, q: 2 }), ge('Wristphone'),
      ge('Vidlink Transmitter', { r: 2 }),
    ],
    notes: ['Natural low-light vision'],
  },
  {
    key: 'mercenary', name: 'The Mercenary', page: 72, sheet: 327, race: 'troll',
    priorities: { race: 'C', attributes: 'A', skills: 'D', resources: 'B' },
    attrs: { b: 10, q: 5, s: 9, c: 2, i: 4, w: 4, e: 1.02, m: 0 },
    nuyen: 330, lifestyle: 'Middle Lifestyle (3 months)',
    contacts: ['Ares Arms Quartermaster (Level 2)', 'Dealer (Mercenary Fixer, Level 1)', 'Street Doc (Level 2)', 'UCAS Military Officer (Level 1)'],
    resources: 400000,
    skills: [
      act('Assault Rifles', 5), act('Etiquette', 1, 'Mercenary 3'), act('Heavy Weapons', 6), act('Launch Weapons', 4), act('Pistols', 4),
      act('Stealth', 2, 'Sneaking 4'), act('Unarmed Combat', 6),
      lan('English', 5, 2),
      knw('Desert Wars', 4), knw('Electronics Background', 4), knw('Mercenary Groups', 4), knw('Mercenary Hot Spots', 4), knw('Weightlifting', 4),
    ],
    items: [
      cy('Boosted Reflexes', { r: 2, g: 'Alpha' }),
      cy('Eyes, Vision Magnification, Electronic', { r: 3, d: 'Retinal Mod' }),
      cy('Eyes, Flare Compensation', { g: 'Alpha', d: 'Retinal Mod' }),
      cy('Muscle Replacement', { r: 2, g: 'Alpha' }), al('Smartlink'), al('Bone Lace, Titanium'),
      fw('Ares Antioch', { rounds: 0, sl: true, d: 'with 10 Offensive HE Mini-grenades [10S]', minis: { n: 'Offensive HE Mini-grenade', q: 10 } }),
      // 200 standard + 100 EX as the sheet prints (`rounds` is the regular total; it was 300).
      fw('Ingram Valiant', { rounds: 200, sl: true, extra: [{ rounds: 100, type: 'exExplosive' }], acc: 'Gyro Mount (Deluxe)' }),
      fw('Beretta Model 101T', { rounds: 50, sl: true }),
      fw('FN HAR', { rounds: 100, sl: true }),
      ar('Armor Vest with Plates'), ar('Camouflage Suit', { b: 5, i: 3 }),
      ge('Goggles', { d: 'with Low-light and Thermographic Vision' }), ge('Micro-Transceiver', { r: 5 }), ge('Nav-Dat GPS'),
      ge('Ration Bars'), ge('Survival Kit'), ge('Trauma Patch', { q: 3 }),
    ],
    notes: ['Natural thermographic vision, dermal armor, +1 Reach', 'Titanium Bone Lacing [15M Stun] Unarmed Combat; armor [1/1]'],
  },
  {
    key: 'sprawl-ganger', name: 'Sprawl Ganger', page: 73, sheet: 328, race: 'troll',
    priorities: { race: 'C', attributes: 'A', skills: 'B', resources: 'D' },
    attrs: { b: 11, q: 5, s: 10, c: 2, i: 3, w: 3, e: 5.25, m: 0 },
    nuyen: 200, lifestyle: 'Squatter Lifestyle (5 months)', contacts: ['Bartender (Level 1)', 'Fence (Level 1)'],
    resources: 20000,
    skills: [
      act('Athletics', 4), act('Bike', 3), act('Clubs', 6), act('Cyber Implant Combat', 3, 'Handblade 5'), act('Etiquette', 1, 'Street 3'),
      act('Intimidation', 3, 'Physical 5'), act('Pistols', 4), act('Unarmed Combat', 6), act('Whips/Flails', 4, 'Heavy Chains 6'),
      lan('English', 3, 1, 'Cityspeak 5'),
      knw('BTL Dealers', 3), knw('Cheap Synthahol Guzzling', 3), knw('Gang Identification', 3), knw('Gang Turf', 3), knw('Prostitution Rings', 3),
    ],
    items: [
      cy('Dermal Plating', { r: 1 }), cy('Hand Blade,retract(CYB)'),
      fw('Ruger Super Warhawk', { rounds: 50, d: 'troll-customized' }),
      ml('Heavy Chains', { dmg: '10L Stun', reach: '2', cat: 'WHP', skill: 'Whips/Flails' }),
      ml('Lead Pipe', { dmg: '11M Stun', reach: '1', cat: 'CLB', skill: 'Clubs' }),
      ar('Armor Vest'),
      ge('BTL Simdeck'), ge('BTL Chip', { q: 5 }),
    ],
    notes: ['Natural dermal armor, thermographic vision, +1 Reach', 'Retractable Handblade [13L]'],
  },
  {
    key: 'street-mage', name: 'Street Mage', page: 74, sheet: 328, race: 'elf',
    priorities: { race: 'C', attributes: 'D', skills: 'E', resources: 'B', magic: 'A' },
    attrs: { b: 2, q: 4, s: 1, c: 6, i: 5, w: 6, e: 6, m: 6 },
    magic: { tradition: 'Hermetic', type: 'Full Magician' },
    nuyen: 365, lifestyle: '2 Middle Lifestyles (3 months each)',
    contacts: ['Ancients Gang Member (Level 1)', 'Street Shaman (Level 1)', 'Talismonger (Level 1)'],
    resources: 400000,
    skills: [
      act('Aura Reading', 5), act('Conjuring', 6), act('Etiquette', 4), act('Pistols', 3), act('Sorcery', 6), act('Stealth', 3),
      lan('English', 4, 2), lan('Sperethiel', 3, 1),
      knw('Magic Background', 5), knw('Magical Groups', 3), knw('Magical Threats', 4), knw('Named Spirits', 5),
      knw('Parapsychology', 5), knw('Tir Tairngire Politics', 3),
    ],
    items: [
      sp('Armor', 5), sp('Detect Enemies', 4), sp('Influence', 5), sp('Heal', 5), sp('Levitate', 5), sp('Manabolt', 6), sp('Physical Mask', 4),
      fw('Rmngton Roomsweeper ShG', { rounds: 50 }),
      ar('Secure Long Coat'),
      ge('Binoculars'), ge('Elemental Conjuring Supplies', { q: 3, d: 'Force 6, 3 sets' }),
      ge('Expendable Spell Focus (Combat)', { d: 'Force 4' }), ge('Expendable Spell Focus (Transformation Manipulation)', { d: 'Force 4' }),
      ge('DocWagon Contract, Gold', { d: '1 year' }), ge('Hermetic Library (Sorcery)', { r: 6 }), ge('Hermetic Library (Conjuring)', { r: 6 }),
      ge('Micro-Transceiver', { r: 6 }), ge('Pocket Secretary'), ge('Stim Patch', { r: 4, q: 2 }),
    ],
    notes: ['Natural low-light vision', 'Magic taken at Priority A'],
  },
  {
    key: 'street-samurai', name: 'Street Samurai', page: 75, sheet: 328, race: 'human',
    priorities: { race: 'E', attributes: 'B', skills: 'C', resources: 'A' },
    attrs: { b: 4, q: 6, s: 5, c: 3, i: 6, w: 3, e: 0.01, m: 0 },
    nuyen: 220, lifestyle: '2 Middle Lifestyles (3 months each)', contacts: ['Armorer (Level 1)', 'Bartender (Level 1)', 'Fixer (Level 1)'],
    resources: 1000000,
    skills: [
      act('Athletics', 4), act('Cyber Implant Combat', 4, 'Spurs 6'), act('Edged Weapons', 3), act('Etiquette', 2, 'Street 4'),
      act('Leadership', 3), act('Pistols', 6), act('Stealth', 4), act('Submachine Guns', 6),
      lan('English', 5, 2), lan('Japanese', 4, 2),
      knw('Bushido Philosophy', 5), knw('Gang Identification', 4), knw('Japanese Society', 3), knw('Megacorporate Security', 4),
      knw('Security Procedures', 4), knw('Shadowrunner Haunts', 4), knw('Small-Unit Tactics', 6),
    ],
    items: [
      al('Eyes, Cyber Replacement', { d: 'Cybereyes' }), inn('Eyes, Flare Compensation', { g: 'Alpha' }), inn('Eyes, Disp Link', { g: 'Alpha' }),
      inn('Eyes, Low-Light', { g: 'Alpha' }), al('Eyes, Protective Covers'), inn('Eyes, Thermographic', { g: 'Alpha' }),
      al('Ear Dampener'), al('Datajack'), al('Dermal Plating', { r: 1 }), al('Ear Hearing Amplification'),
      cy('Pair Obvious Cyberarms', { d: 'Two Obvious Cyberarms' }), cy('Smartlink (Cyberlimb)'), cy('Spur, Retractable (Cyberlimb)', { q: 2 }),
      cy('Strength Enhancement [3] (Pair)'),
      cy('Reaction Enhancer', { r: 1 }), al('Wired Reflexes', { r: 2 }),
      fw('Ares Predator', { rounds: 300, sl: true, acc: 'Silencer', extra: [{ rounds: 100, type: 'exExplosive' }] }),
      fw('Colt American L36', { rounds: 150, sl: true, d: 'with concealable holster' }),
      fw('Ingram Smartgun Mod. 20t', { rounds: 200, sl: true, extra: [{ rounds: 50, type: 'gel' }] }),
      ml('Survival Knife'), ml('Sword'),
      ar('Armor Jacket'),
      th('Concussion Grenade', { q: 5 }), ge('DocWagon Contract, Gold', { d: '1 year' }), ge('Micro-Transceiver', { r: 5 }),
      ge('Plasteel Restraints', { q: 2, d: 'pairs' }), ge('Stim Patch', { r: 6, q: 2 }), ge('Trauma Patch', { q: 2 }),
      ge('Ultrasound Goggles and Sight'), ge('Wristphone'),
    ],
    notes: ['Retractable Spurs [7M]'],
  },
  {
    key: 'street-shaman', name: 'Street Shaman', page: 76, sheet: 328, race: 'ork',
    priorities: { race: 'D', attributes: 'B', skills: 'C', resources: 'E', magic: 'A' },
    attrs: { b: 5, q: 5, s: 4, c: 5, i: 5, w: 6, e: 6, m: 6 },
    magic: { tradition: 'Shamanic', type: 'Full Magician', totem: 'Rat' },
    nuyen: 35, lifestyle: 'Street Lifestyle', contacts: ['Gang Member (Level 1)', 'Talismonger (Level 1)'],
    resources: 5000,
    skills: [
      act('Conjuring', 6), act('Electronics B/R', 4), act('Etiquette', 4, 'Street 6'), act('Pistols', 3), act('Sorcery', 6), act('Stealth', 6),
      act('Unarmed Combat', 2, 'Bite 4'),
      lan('English', 5, 2, 'Cityspeak 7'),
      knw('Ecology', 3, 'Sewers 5'), knw('Magic Background', 5), knw('Mechanical Traps', 4), knw('Scrounging', 5),
      knw('Seattle Ork Underground', 3), knw('Toxic Hazards', 4),
    ],
    items: [
      sp('Analyze Device', 4, 'Fetish'), sp('Chaotic World', 5), sp('Detect Life', 4), sp('Improved Invisibility', 5),
      sp('Magic Fingers', 4), sp('Silence', 4),
      fw('Rmngton Roomsweeper ShG', { rounds: 50 }),
      ar('Lined Coat'),
      ge('Antidote Patch', { r: 5, q: 2 }), ge('Fetish (Analyze Device)'), ge('Satchel of scavenged junk'), ge('Shamanic Lodge', { d: 'Force 6' }),
    ],
    notes: ['Rat totem: +2 dice Detection and Illusion spells, -1 die Combat spells, +2 dice City spirits',
      'Natural low-light vision', 'Spells noted with an (F) require a fetish'],
  },
  {
    key: 'tech-wiz', name: 'The Tech-Wiz', page: 77, sheet: 329, race: 'dwarf',
    priorities: { race: 'D', attributes: 'C', skills: 'A', resources: 'B' },
    attrs: { b: 4, q: 5, s: 5, c: 3, i: 6, w: 5, e: 4.72, m: 0 },
    nuyen: 526, lifestyle: 'Low Lifestyle (3 months), Middle Lifestyles (2 months)', contacts: ['Deckmeister (Level 1)', 'Fixer (Level 1)'],
    resources: 400000,
    skills: [
      act('Bike B/R', 4), act('Biotech', 3), act('Car B/R', 4), act('Computer', 6), act('Computer B/R', 6), act('Demolitions', 4),
      act('Electronics', 5), act('Electronics B/R', 6), act('Etiquette', 2, 'Matrix 4'), act('Heavy Weapons B/R', 3), act('Pistols', 3), act('Stealth', 3),
      lan('English', 6, 3), lan('Japanese', 3, 1),
      knw('Conspiracy Theories', 4), knw('Cybertechnology', 5), knw('Engineering', 4), knw('Matrix Topography', 4),
      knw('Megacorporate Research', 4), knw('Metallurgy', 4), knw('Physics', 5),
    ],
    items: [
      al('Chipjack'), al('Datajack'), al('Memory', { r: 300, d: 'Headware Memory, 300 Mp' }), cy('Eyes, Image Link', { g: 'Alpha', d: 'Retinal Mod' }),
      fw('Rmngton Roomsweeper ShG', { rounds: 50 }),
      ar('Armor Jacket', { d: 'dwarf-modified' }),
      ge('Novatech Hyperdeck-6', { d: 'MPCP 6, Response Increase 1' }), ge('Hitcher Jack'),
      ge('Computer Shop'), ge('Computer ToolKit'), ge('Dataline Tap', { r: 6 }), ge('Electronic Shop'), ge('Electronic ToolKit'), ge('Maglock Passkey', { r: 4 }),
      ge('Micro-Transceiver', { r: 5 }), ge('Pocket Computer', { r: 500 }), ge('Computer Printer'), ge('Scanner', { r: 6 }),
      ge('Sequencer', { r: 4 }), ge('Vehicle Tools Kit', { d: 'dwarf-modified' }), ge('Wristphone'),
    ],
    programs: ['Analyze 4', 'Browse 4', 'Commlink 6', 'Deception 4', 'Decrypt 5', 'Read/Write 4', 'Sleaze 5'],
    notes: ['Natural thermographic vision', 'Resistance (+2 Body) to any Disease or Toxin'],
  },
  {
    key: 'tribal-shaman', name: 'Tribal Shaman', page: 78, sheet: 329, race: 'dwarf',
    priorities: { race: 'D', attributes: 'C', skills: 'B', resources: 'E', magic: 'A' },
    attrs: { b: 4, q: 4, s: 4, c: 5, i: 4, w: 7, e: 6, m: 6 },
    magic: { tradition: 'Shamanic', type: 'Full Magician', totem: 'Raven' },
    nuyen: 0, lifestyle: 'Street Lifestyle', contacts: ['Cascade Ork Tribal Elder (Level 1)', 'Talismonger (Level 1)'],
    resources: 5000,
    skills: [
      act('Athletics', 3), act('Aura Reading', 4), act('Biotech', 2, 'First Aid 4'), act('Conjuring', 6), act('Etiquette', 2, 'Tribal 4'),
      act('Negotiation', 3, 'Con 5'), act('Projectile Weapons', 3, 'Bow 5'), act('Sorcery', 6), act('Stealth', 4), act('Unarmed Combat', 3),
      lan('English', 5, 2),
      knw('Anthropology', 4), knw('Cooking', 4), knw('Magic Background', 5), knw('Tribal Politics', 4), knw('Zoology', 3, 'Wilderness 5'),
    ],
    items: [
      sp('Confusion', 5), sp('Heal', 5, 'Fetish'), sp('Ignite', 4), sp('Influence', 4), sp('Lightning Bolt', 4), sp('Physical Barrier', 4),
      pr('Standard Bow', { str: 4 }), am('Arrow', { rounds: 10 }),
      ml('Survival Knife', { d: '6L' }),
      ar('Real Leathers', { b: 0, i: 2 }),
      ge('Fetish (Heal)'), ge('Medkit'), ge('Shamanic Lodge', { r: 5 }), ge('Survival Kit'),
    ],
    notes: ['Raven totem: +2 dice Manipulation spells, +2 dice Sky spirits, +1 to all magical target numbers when not under the open sky',
      'Natural thermographic vision', 'Resistance (+2 Body) to any Disease or Toxin', 'Spells noted (F) require a fetish'],
  },
  {
    key: 'vehicle-rigger', name: 'Vehicle Rigger', page: 79, sheet: 329, race: 'dwarf',
    priorities: { race: 'D', attributes: 'C', skills: 'B', resources: 'A' },
    attrs: { b: 4, q: 5, s: 5, c: 3, i: 6, w: 5, e: 0.44, m: 0 },
    nuyen: 0, lifestyle: '2 Middle Lifestyles (2 months each)', contacts: ['Seattle DMV Worker (Level 1)', 'Fixer (Level 1)', 'Technician (Level 2)'],
    resources: 1000000,
    skills: [
      act('Car', 5), act('Car B/R', 3), act('Electronics B/R', 4), act('Etiquette', 3), act('Hovercraft', 3), act('Gunnery', 5),
      act('Rotor Aircraft', 5), act('Rotor Aircraft B/R', 5), act('Shotguns', 3, 'Enfield 5'), act('Vector Thrust Aircraft', 3),
      lan('English', 4, 2, 'Cityspeak 6'), lan('Sioux', 4, 2),
      knw('Engineering', 4), knw('Gang Identification', 4, 'Go-gangs 6'), knw('Hardcore Punk Bands', 3), knw('Military Winged Aircraft', 3),
      knw('NAN Border Patrol Tactics', 4), knw('Smuggler Havens', 5), knw('Smuggler Routes', 5),
    ],
    items: [
      al('Datajack'), al('Smartlink'), cy('Vehicle Control Rig', { r: 3 }),
      fw('Enfield AS7', { rounds: 50, sl: true, d: 'with Gas Vent 3, dwarf-modified' }),
      ar('Secure Ultra-Vest', { d: 'dwarf-modified' }),
      ge('Ford Americar', { d: 'rigged, remote controllable' }), ge('Ford-Canada Bison Off-road Vehicle', { d: 'rigged' }),
      ge('Gaz-Niki Snooper Drone'), ge('Hughes WK-2 Stallion Rotorcraft', { d: 'rigged, with External Hardpoint (Ares Vermicide Autocannon, smartlinked, 100 rounds) and 3 AV Missiles' }),
      ge('Micro Flare', { q: 4, d: 'with Launcher' }), ge('Nav-Dat GPS'),
      ge('Northrup Wasp Rotorcraft', { d: 'rigged, remote controllable, with AK-97 assault rifle (smartlinked, 100 rounds)' }),
      ge('Remote Control Deck', { r: 4 }), ge('Scanner', { r: 5 }), ge('Vehicle Shop', { d: 'dwarf-modified' }),
      ge('Vehicle Tools Kit', { d: 'dwarf-modified' }),
      // The sheet prints "Underbarrel Grenade Launcher" and no model; the Antioch is the core book's only one, "commonly used as an
      // underbarrel addition" (SR3 p.279). The maintainer, 2026-12-29.
      fw('Ares Antioch', { rounds: 0, d: 'the Underbarrel Grenade Launcher of SR3 p.329, with 10 Offensive HE Mini-Grenades [10S]', minis: { n: 'Offensive HE Mini-grenade', q: 10 } }),
    ],
    notes: ['Natural thermographic vision', '+2 Body dice for resisting Diseases and Toxins'],
  },
  {
    key: 'weapons-specialist', name: 'Weapons Specialist', page: 80, sheet: 329, race: 'human',
    priorities: { race: 'E', attributes: 'B', skills: 'A', resources: 'C' },
    attrs: { b: 4, q: 6, s: 5, c: 3, i: 6, w: 3, e: 4.15, m: 0 },
    nuyen: 35, lifestyle: '2 Low Lifestyles (1 month each)', contacts: ['Knight Errant Security Guard (Level 1)', 'Gun Dealer (Level 1)'],
    resources: 90000,
    skills: [
      act('Biotech', 1, 'First Aid 3'), act('Edged Weapons', 5), act('Etiquette', 3), act('Gunnery', 6), act('Heavy Weapons', 5),
      act('Heavy Weapons B/R', 3), act('Pistols', 6), act('Pistols B/R', 4), act('Projectile Weapons', 4), act('Submachine Guns', 6),
      act('Stealth', 1, 'Sneaking 3'), act('Throwing Weapons', 4),
      lan('English', 5, 2), lan('German', 4, 2),
      knw('Arms Dealers', 4), knw('Body Armor Fabrication', 3), knw('Demolitions Background', 4), knw('Gambling Card Games', 4),
      knw('Gunsmithing', 5), knw('Miltech Manufacturers', 3), knw('Physics', 2, 'Ballistics 4'), knw('SWAT Team Tactics', 4),
    ],
    items: [
      cy('Boosted Reflexes', { r: 2 }),
      cy('Eyes, Cyber Replacement', { d: 'Cybereyes' }), inn('Eyes, Disp Link'), inn('Eyes, Flare Compensation'), inn('Eyes, Low-Light'),
      inn('Eyes, Vision Magnification, Electronic', { r: 3 }),
      al('Smartlink'),
      // The sheet prints "AK-97 SMG" (SA/BF/FA, 6M): the pack's SMG/Carbine, not the assault rifle (0.9.2 rules check).
      fw('AK-97 SMG/Carbine', { rounds: 50, sl: true, acc: 'Sound Suppresser', extra: [{ rounds: 50, type: 'gel' }] }),
      // The sheet prints this Ingram Smartgun with no "(smartlinked)" (the Street Samurai's, line 346, does).
      fw('Ingram Smartgun Mod. 20t', { rounds: 50 }),
      fw('Ares Predator', { rounds: 50, sl: true, extra: [{ rounds: 20, type: 'exExplosive' }] }),
      fw('Ruger Super Warhawk', { rounds: 50, sl: true, extra: [{ rounds: 50, type: 'gel' }] }),
      fw('Fichetti Security 500a', { rounds: 50, sl: true, d: 'with concealable holster' }),
      fw('Ingram Valiant', { rounds: 100, sl: true }),
      pr('Heavy Crossbow', { d: '6S' }), am('10 Bolts', { rounds: 50 }),
      ml('Katana'), pr('Shuriken', { q: 10 }), ml('Survival Knife'),
      ar('Armor Jacket'), ar('Camouflage Suit', { b: 5, i: 3 }), ar('Riot Shield, Ballistic'),
      th('Concussion Grenade', { q: 5 }), ge('Pistol Tools Kit'), ge('Medkit'), ge('Micro-Transceiver', { r: 1 }),
      th('Offensive HE Grenade', { q: 5 }), th('Smoke (IR) Grenade', { q: 5 }), ge('Thermographic Goggles'), ge('Wristphone'),
    ],
    notes: [],
  },
];
