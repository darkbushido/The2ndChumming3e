/**
 * The eight Matrix contacts the Matrix sourcebook prints with stats — *Matrix pp.126-128* (TODO 441). PDF page = printed + 1;
 * every number was read off a rendered page. Stats only: no description, Uses or meeting places.
 *
 * ⚠ **Attributes are the FIRST number** (natural); the parenthesised one is what the ware adds, as in `core-archetypes.mjs`.
 * ⚠ **`diceBonus`** is the printed Initiative dice beyond 1D6 that no listed implant explains (the Software Pirate's 5 + 3D6).
 * ⚠ **"plus N others at rating R"** knowledge skills are not named by the book, so they are a note, never invented items.
 *
 * Skill: [name, rating, 'Specialisation N, …', extra]. Item: ['cy'|'bw'|'ge'|'fw'|'ar'|'deck', name, { r, q }].
 */
const otaku = { category: 'Matrix skills', linkedAttribute: 'intelligence', skillType: 'active' };

export const MATRIX_CONTACTS = [
  {
    key: 'decker', name: 'Decker', page: 126, essence: 3.9, karma: 3, rating: 2,
    attrs: { b: 3, q: 5, s: 3, i: 6, w: 5, c: 3 },
    printed: 'INIT 5 (6) + 1D6, Matrix INIT (pure DNI) 11 + 3D6. Dice Pools: Combat 8, Hacking 5 (8), Task 1.',
    active: [['Computer', 5, 'Decking 7'], ['Computer B/R', 4], ['Electronics', 4], ['Electronics B/R', 3], ['Etiquette', 3, 'Matrix 5'], ['Negotiation', 3], ['Pistols', 3]],
    knowledge: [['Data Brokerage', 5], ['Data Havens', 4], ['LTG Familiarity', 5], ['Operational Utility Design', 4]],
    others: 'plus 3 others at rating 5',
    items: [['bw', 'Cerebral Booster', { r: 1 }], ['cy', 'Datajack'], ['cy', 'Encephalon', { r: 1 }], ['cy', 'Memory', { r: 300 }], ['cy', 'Math SPU', { r: 2 }],
      ['ge', 'Dataline Tap', { r: 8 }], ['ge', 'Microtronics Kit'], ['deck', 'Renraku Kraftwerk-8'], ['ge', 'Various programs']],
  },
  {
    key: 'deckmeister', name: 'Deckmeister', page: 126, essence: 4.23, karma: 2, rating: 1,
    attrs: { b: 4, q: 4, s: 3, i: 6, w: 5, c: 2 },
    printed: 'INIT 5 (6) + 1D6. Dice Pools: Combat 8, Task 1.',
    active: [['Biotech', 3], ['Computer', 5, 'Hardware 7'], ['Computer B/R', 5, 'Hardware 7'], ['Electronics', 5], ['Electronics B/R', 4, 'Diagnostics 6'],
      ['Etiquette', 2, 'Matrix 4'], ['Laser Weapons', 2], ['Pistols', 2]],
    knowledge: [['Cyberdecks', 6], ['Cyberterminal Code Design', 4], ['Microchips', 6]],
    others: '7 others at rating 5',
    items: [['bw', 'Cerebral Booster', { r: 2 }], ['cy', 'Eyes, Cyber Replacement'], ['cy', 'Eye Laser (High Power)'], ['cy', 'Eye, Tool Laser'], ['cy', 'Eyes, Microscopic Vision'],
      ['cy', 'Datajack'], ['cy', 'Encephalon', { r: 1 }], ['cy', 'Memory', { r: 50 }], ['cy', 'Math SPU', { r: 3 }], ['bw', 'Mnemonic Enhancer', { r: 3 }],
      ['ge', 'Microtronics Shop'], ['ge', 'Various decks and programs']],
  },
  {
    key: 'info-broker', name: 'Info Broker', page: 127, essence: 3.05, karma: 2, rating: 2,
    attrs: { b: 3, q: 3, s: 3, i: 6, w: 5, c: 6 },
    printed: 'INIT 4 (5) + 1D6, Matrix INIT 4 (7) + 2D6. Dice Pools: Combat 7, Hacking 4 (6), Task 2.',
    active: [['Computer', 4, 'Search Operations 7'], ['Etiquette', 5, 'Matrix 7'], ['Interrogation', 4, 'Mental 6'], ['Negotiation', 6], ['Pistols', 3]],
    knowledge: [['Corporate Politics', 7], ['Criminal Organizations', 6], ['Data Brokerage', 8], ['Data Havens', 6], ['Famous Deckers', 5]],
    others: '10 others at rating 5',
    items: [['bw', 'Cerebral Booster', { r: 1 }], ['cy', 'Data Compactor', { r: 4 }], ['cy', 'Datajack'], ['cy', 'Encephalon', { r: 2 }], ['cy', 'Memory', { r: 300 }],
      ['bw', 'Mnemonic Enhancer', { r: 3 }], ['fw', 'Ares Predator II'], ['ge', 'Bug Scanner', { r: 8 }], ['deck', 'CMT Avatar'],
      ['ge', 'Data Codebreaker', { r: 8 }], ['ge', 'Data Encryption System', { r: 8 }], ['ge', 'Dataline Scanner', { r: 8 }], ['ge', 'Dataline Tap', { r: 8 }],
      ['ge', 'White Noise Generator', { r: 8 }]],
  },
  {
    key: 'otaku', name: 'Otaku', page: 127, essence: 3.95, karma: 3, rating: 1,
    attrs: { b: 2, q: 3, s: 2, i: 7, w: 7, c: 6 },
    printed: 'INIT 5 (6) + 1D6, Matrix INIT 8 + 4D6. Dice Pools: Combat 9, Hacking 7, Task 1.',
    active: [['Access Channel', 6, '', otaku], ['Computer', 7, 'Programming 9'], ['Control Channel', 6, '', otaku], ['Electronics', 3], ['Etiquette', 5, 'Matrix 7, Street 6'],
      ['Index Channel', 5, '', otaku], ['Files Channel', 5, '', otaku], ['Slave Channel', 3, '', otaku]],
    knowledge: [['Deep Resonance', 3], ['Gang Identification', 3], ['Otaku Tribes', 5]],
    others: '2 others at rating 4',
    items: [['bw', 'Cerebral Booster', { r: 2 }], ['cy', 'Datajack'], ['cy', 'ASIST (Datajack Modification)'], ['cy', 'Encephalon', { r: 1 }], ['cy', 'Memory', { r: 300 }],
      ['cy', 'Math SPU', { r: 1 }], ['ar', 'Lined Coat'], ['ge', 'Various complex forms']],
  },
  {
    key: 'researcher', name: 'Researcher', page: 127, essence: 3.8, karma: 3, rating: 1,
    attrs: { b: 3, q: 3, s: 3, i: 6, w: 4, c: 3 },
    printed: 'INIT 4 (5) + 1D6. Dice Pools: Combat 7, Task 1.',
    active: [['Computer', 5, 'Search Operations 7'], ['Electronics', 4], ['Etiquette', 5, 'Matrix 7, Corporate 6'], ['Interrogation', 3, 'Mental 5'], ['Negotiation', 4, 'Bribe 6']],
    knowledge: [['Databases', 6]],
    others: '10 others at rating 6',
    items: [['bw', 'Cerebral Booster', { r: 2 }], ['cy', 'Data Compactor', { r: 4 }], ['cy', 'Datajack'], ['cy', 'Encephalon', { r: 2 }], ['cy', 'Memory', { r: 75 }],
      ['bw', 'Mnemonic Enhancer', { r: 3 }], ['ge', 'Cyberterminal'], ['ge', 'Various programs']],
  },
  {
    key: 'security-sysop', name: 'Security Sysop', page: 128, essence: 3.6, karma: 3, rating: 2,
    attrs: { b: 3, q: 5, s: 3, i: 6, w: 6, c: 5 },
    printed: 'INIT 5 (6) + 1D6, Matrix INIT (pure DNI) 7 (11) + 1D6 (3D6). Dice Pool: Combat 9, Hacking 5 (10), Task 2.',
    active: [['Computer', 6, 'Decking 8'], ['Computer B/R', 3], ['Electronics', 4], ['Etiquette', 4, 'Matrix 6, Corporate 5'], ['Instruction', 2, 'Decking 4'],
      ['Leadership', 4], ['Pistols', 4], ['Small Unit Tactics', 4, 'Matrix Tactics 6']],
    knowledge: [['Decker Tricks', 4], ['IC profiles', 6], ['Matrix Topography', 5]],
    others: '5 others at rating 5',
    items: [['bw', 'Cerebral Booster', { r: 1 }], ['cy', 'Datajack'], ['cy', 'Encephalon', { r: 2 }], ['cy', 'Memory', { r: 150 }], ['cy', 'Math SPU', { r: 3 }],
      ['deck', 'Transys Highlander'], ['ge', 'Various programs']],
  },
  {
    key: 'software-pirate', name: 'Software Pirate', page: 128, essence: 2.9, karma: 3, rating: 3,
    attrs: { b: 4, q: 5, s: 3, i: 6, w: 6, c: 4 }, diceBonus: 2,
    printed: 'INIT 5 + 3D6 (no listed implant gives the extra dice, so they are entered as a bonus). Dice Pools: Combat 8.',
    active: [['Computer', 5, 'Programming 9'], ['Computer B/R', 2], ['Electronics', 4], ['Etiquette', 2, 'Matrix 4'], ['Negotiation', 4], ['Pistols', 4], ['Stealth', 4]],
    knowledge: [['Corporate Program Designers', 4], ['Data Havens', 4], ['Matrix Programs', 8]],
    others: '5 program design skills at rating 6, 3 others at rating 5',
    items: [['cy', 'Eyes, Cyber Replacement'], ['cy', 'Eyes, Camera'], ['cy', 'Eyes, Disp Link'], ['cy', 'Datajack'], ['cy', 'Data Lock', { note: 'Rating 8' }],
      ['cy', 'Encephalon', { r: 2 }], ['cy', 'Memory', { r: 300 }], ['ge', 'Cyberterminal'], ['ge', 'Data Codebreaker', { r: 10 }],
      ['ge', 'Data Encryption System', { r: 8 }], ['ge', 'Dataline Tap', { r: 6 }], ['ge', 'Dataline Scanner', { r: 5 }],
      ['ge', 'Pocket Computer', { note: '1,000 Mp memory' }]],
  },
  {
    key: 'telecommuting-wage-slave', name: 'Telecommuting Wage Slave', page: 128, essence: 5.55, karma: 1, rating: 1,
    attrs: { b: 2, q: 2, s: 2, i: 4, w: 3, c: 3 },
    printed: 'INIT 3 + 1D6. Dice Pools: Combat 4.',
    active: [['Computer', 3], ['Etiquette', 2, 'Corporate 4']],
    knowledge: [['Corporate Politics', 2]],
    others: '3 others at rating 3; also any skill required by the job at rating 4',
    items: [['cy', 'Datajack'], ['cy', 'Memory', { r: 75 }], ['ge', 'Cyberterminal']],
  },
];
