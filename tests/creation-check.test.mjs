/**
 * The import report's creation rules check (TODO 437): `scripts/data/creation-check.mjs`, and the importer that shows it.
 *
 * Every character here is made up: one legal human street samurai, and copies of it each holding one mistake. The last block runs the
 * real importer macro, to show the card is posted and the import itself comes out as before.
 */
import { readSource } from './helpers/source.mjs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');
const { SR3EItem } = await import('../scripts/documents/SR3EItem.js');
const { AmmoStock } = await import('../scripts/data/ammo-stock.mjs');
const { NullsheenChargen } = await import('../scripts/data/nullsheen-chargen.mjs');
const { CreationCheck } = await import('../scripts/data/creation-check.mjs');
globalThis.game.sr3e = { ...(globalThis.game.sr3e ?? {}), SR3E, SR3EActor, SR3EItem, AmmoStock, CreationCheck };
globalThis.game.user = { id: 'u1', isGM: true };

export const name = 'creation-check';

/* ── A legal character ─────────────────────────────────────────────────────────
 * Human (E), no magic (D), Attributes B (27), Skills A (50), Resources C (90,000¥). Intelligence 4: 20 Knowledge and 6 Language points. */
const skill = (n, rating, attribute, type = 'Active', specialization = '') => ({ name: n, rating, attribute, type, specialization });
const LEGAL = {
  cgmethod: 'priorities', plevel: 2, race: 'Human', street_name: 'Made Up',
  priorities: { Race: 'E', Magic: 'D', Attributes: 'B', Skills: 'A', Resources: 'C' },
  magicalChoice: 'None', magical: false, adept: false, magicalTradition: false,
  attributes: { Body: 5, Quickness: 6, Strength: 4, Charisma: 3, Intelligence: 4, Willpower: 5, Magic: 0 },
  karma: 0, karmaPool: 1, karmaSpent: 0, karmaPoolBurned: 0, initiateGrade: 0, log: [],
  // The Active skills cost exactly 50 by the Skill Cost Table.
  skills: [
    skill('Pistols', 6, 'QCK'), skill('Stealth', 6, 'QCK'), skill('Athletics', 5, 'BOD'), skill('Edged Weapons', 4, 'STR'),
    skill('Electronics', 4, 'INT'), skill('Computer', 4, 'INT'), skill('Negotiation', 3, 'CHA'), skill('Etiquette', 3, 'CHA'),
    skill('Intimidation', 3, 'CHA'), skill('Unarmed Combat', 4, 'STR'), skill('Submachine Guns', 6, 'QCK'),
    skill('Car', 2, 'REA'),
    skill('ST:Gangs', 6, 'INT', 'Knowledge'), skill('AK:Docks', 6, 'INT', 'Knowledge'), skill('IN:Old Films', 4, 'INT', 'Knowledge'),
    skill('English', 4, undefined, 'Language'), skill('Japanese', 2, undefined, 'Language'),
  ],
  gear: [
    { Name: 'Ares Predator (HPist)', Type: 'Firearms', Ammunition: '15(c)', Cost: '450', Amount: 1 },
    { Name: '15-Rnd Clip (Regular)', Type: 'Ammunition', Cost: '5', Amount: 3 },
    { Name: 'Low Lifestyle', Type: 'Lifestyles', Cost: '1000', Amount: 1 },
  ],
  weapons: [], cyberware: [{ Name: 'Datajack', Cost: 1000, EssCost: 0.2 }], bioware: [], powers: [], spells: [], foci: [], vehicles: [], drones: [],
  contacts: [{ Name: 'A', Level: 1 }, { Name: 'B', Level: 1 }],
  edges: [], flaws: [], cash: 0, chargenCash: 90000, cashSpent: 0, purchasedSpellPoints: 0, purchasedPowerPoints: 0,
};

const ATTR = { QCK: 'quickness', STR: 'strength', CHA: 'charisma', INT: 'intelligence', BOD: 'body', REA: 'reaction', WIL: 'willpower' };
/** The importer's parsed form of an export, as far as the check reads it. */
function parse(cj) {
  const items = [];
  for (const s of cj.skills) {
    const skillType = s.type === 'Language' ? 'language' : s.type === 'Knowledge' ? 'knowledge' : 'active';
    items.push({ name: s.name, type: 'skill', system: { rating: s.rating, specialisation: s.specialization, skillType, linkedAttribute: skillType === 'language' ? 'lan' : ATTR[s.attribute] } });
  }
  for (const g of cj.gear) {
    if (g.Type === 'Firearms') items.push({ name: g.Name, type: 'firearm', system: { category: /\((\w+)\)$/.exec(g.Name)?.[1] ?? '', ammunition: g.Ammunition } });
    if (g.Type === 'Ammunition') {
      const r = AmmoStock.fromName(g.Name);
      items.push({ name: g.Name, type: 'ammunition', system: r ? { countedIn: 'reloads', roundsPerReload: r.roundsPerReload, loadMechanism: 'c' } : {} });
    }
  }
  for (const p of cj.powers) items.push({ name: p.Name, type: 'adeptpower', system: { powerCost: Number(p.Cost), hasLevels: p.HasLevels ?? false, level: p.Rating ?? 1 } });
  for (const s of cj.spells) items.push({ name: s.Name, type: 'spell', system: { force: s.Rating ?? null } });
  return items;
}
const chk = (patch = {}, more = {}) => {
  const cj = { ...structuredClone(LEGAL), ...structuredClone(patch) };
  const racial = SR3EActor.racialAttributes({ allocation: cj.attributes, race: cj.race, raceBonuses: cj.raceBonuses });
  return CreationCheck.check(cj, { items: parse(cj), attributes: racial.attributes, magicType: '', tradition: '', weaponSkills: SR3EItem.WEAPON_SKILL_MAP, ...more });
};
const found = (r, severity, re) => r.lines.some(l => l.severity === severity && re.test(l.text));
const cites = (r, re) => r.lines.find(l => re.test(l.text))?.page ?? '';
const withSkill = (n, patch) => LEGAL.skills.map(s => s.name === n ? { ...s, ...patch } : s);

export async function run(t) {
  const clean = chk();
  t.is('a legal character has no line at all', clean.lines.map(l => `${l.severity} ${l.text}`).join(' | '), '');
  t.ok('and the card says what passed', /Nothing over a limit/.test(CreationCheck.html(clean, 'Made Up')) && clean.passed.join(' ').includes('Attribute Points 27/27'));
  t.ok('money says what is left', clean.passed.some(p => /left/.test(p) && /88,535¥|¥/.test(p)));
  t.is('skill cost: 1 a point to the Attribute, 2 above (p.57)', CreationCheck.skillCost(6, 3), 9);

  // Priorities
  const dup = chk({ priorities: { ...LEGAL.priorities, Skills: 'B' } });
  t.ok('two categories on one letter', found(dup, 'over', /Priority B is on Attributes and Skills/));
  const adept = { magicalChoice: 'Magician Adept', adept: true, attributes: { ...LEGAL.attributes, Magic: 6 }, powers: [{ Name: 'Magical Power', Cost: 1, HasLevels: true, Rating: 2 }], cyberware: [] };
  const ma = chk({ ...adept, priorities: { Race: 'E', Magic: 'B', Attributes: 'C', Skills: 'A', Resources: 'D' } }, { magicType: 'Adept' });
  t.ok('a magician adept below Magic A', found(ma, 'over', /magician adept has Magic at Priority B/i));
  t.is('…citing MitS', cites(ma, /magician adept has Magic/i), 'MitS p.22');
  t.ok('a magician adept with no tradition', found(ma, 'look', /magician adept chooses shamanic or hermetic/));
  const full = chk({ attributes: { ...LEGAL.attributes, Magic: 6 }, priorities: { ...LEGAL.priorities, Magic: 'B', Attributes: 'D' } }, { magicType: 'Full Magician', tradition: 'Hermetic' });
  t.ok('a full magician below Magic A', found(full, 'over', /full magician has Magic at Priority B/i));
  t.ok('a troll with Race at E', found(chk({ race: 'Troll' }), 'over', /troll is taken at Priority C/));

  // Points
  t.ok('Attribute Points over', found(chk({ attributes: { ...LEGAL.attributes, Charisma: 5 } }), 'over', /Attribute Points: 29 spent, 27/));
  const zero = chk({ attributes: { ...LEGAL.attributes, Strength: 0, Body: 6, Willpower: 6, Intelligence: 5 } });
  t.ok('a physical Attribute with no points', found(zero, 'over', /Strength has 0 Attribute Points/));
  t.ok('a skill above 6', found(chk({ skills: withSkill('Pistols', { rating: 7 }) }), 'over', /Pistols 7: no skill starts above 6/));
  t.ok('Active Skill Points over', found(chk({ skills: withSkill('Car', { rating: 4 }) }), 'over', /Active Skill Points: 52 spent, 50/));
  t.ok('…and unspent ones are only worth a look', found(chk({ skills: withSkill('Car', { rating: 1 }) }), 'look', /1 of 50 not spent/));
  t.ok('Knowledge Points over (Intelligence x 5)', found(chk({ skills: withSkill('IN:Old Films', { rating: 5 }) }), 'over', /Knowledge Skill Points.*22 spent, 20/));
  t.ok('Languages over their 6 points spill into Knowledge', found(chk({ skills: withSkill('Japanese', { rating: 4 }) }), 'over', /Knowledge Skill Points.*22 spent, 20/));
  t.ok('unspent Language points', found(chk({ skills: withSkill('Japanese', { rating: 1 }) }), 'look', /1 of 6 not spent/));

  // Specializations
  const spec = chk({ skills: withSkill('Pistols', { specialization: 'Ares Predator' }) });
  t.ok('a specialization whose base was not lowered', found(spec, 'over', /reads 6 \(8\); buying 6 and specializing gives 5 \(7\)/));
  const spec4 = chk({ skills: withSkill('Edged Weapons', { specialization: 'Sword' }) });
  t.ok('a lower one is worth a look', found(spec4, 'look', /reads 4 \(6\); buying 4 and specializing gives 3 \(5\)/));
  t.is('…with the page', cites(spec4, /Sword/), 'SR3 p.57');

  // Power Points and Spell Points
  const powers = chk({ adept: true, magicalChoice: 'Physical Adept', attributes: { ...LEGAL.attributes, Magic: 6 }, cyberware: [], priorities: { Race: 'E', Magic: 'B', Attributes: 'C', Skills: 'A', Resources: 'D' },
    powers: [{ Name: 'Improved Reflexes', Cost: 3 }, { Name: 'Killing Hands', Cost: 2, HasLevels: true, Rating: 2 }] }, { magicType: 'Adept' });
  t.ok('Power Points over Magic', found(powers, 'over', /Power Points: 7 spent, Magic Attribute 6/));
  const spells = chk({ attributes: { ...LEGAL.attributes, Magic: 6 }, priorities: { Race: 'E', Magic: 'A', Attributes: 'B', Skills: 'C', Resources: 'D' },
    spells: [1, 2, 3, 4, 5].map(i => ({ Name: `Spell ${i}`, Rating: 6 })) }, { magicType: 'Full Magician', tradition: 'Hermetic' });
  t.ok('Spell Points over the 25', found(spells, 'over', /Spell Points: 30 spent, 25/));
  const asp = chk({ attributes: { ...LEGAL.attributes, Magic: 6 }, spells: [1, 2, 3, 4, 5].map(i => ({ Name: `Spell ${i}`, Rating: 6 })),
    priorities: { Race: 'E', Magic: 'B', Attributes: 'C', Skills: 'A', Resources: 'D' } }, { magicType: 'Sorcerer', tradition: 'Hermetic' });
  t.ok('an aspected magician has 35', !found(asp, 'over', /Spell Points/) && asp.passed.includes('Spell Points 30/35'));
  const maSpells = chk({ ...adept, spells: [1, 2, 3].map(i => ({ Name: `Spell ${i}`, Rating: 5 })) }, { magicType: 'Adept' });
  t.ok('a magician adept has 6 a level of Magical Power', found(maSpells, 'over', /Spell Points: 15 spent, 12/));
  const noForce = chk({ attributes: { ...LEGAL.attributes, Magic: 6 }, spells: [{ Name: 'Stunbolt' }] }, { magicType: 'Full Magician', tradition: 'Hermetic' });
  t.ok('a spell with no Force is "not checked"', found(noForce, 'skip', /not checked: Spell Points/));

  // Money
  const rich = chk({ cyberware: [{ Name: 'Wired Reflexes', Cost: 165000, EssCost: 3 }] });
  t.ok('money over the Resources priority', found(rich, 'over', /Money: 166,465¥ spent of 90,000¥/));
  const friends = chk({ contacts: [{ Level: 1 }, { Level: 1 }, { Level: 2 }, { Level: 1 }], gear: [{ Name: 'Van', Cost: '88000' }] });
  t.ok('contacts are priced by the book', found(friends, 'over', /contacts by the book 15,000¥/));
  const edged = chk({ contacts: [{ Level: 1 }, { Level: 1 }, { Level: 2 }], edges: [{ id: 'friends-in-high-places', name: 'Friends in High Places', cost: 2 }],
    flaws: [{ id: 'bad-karma', name: 'Bad Karma', cost: -2 }], gear: [{ Name: 'Van', Cost: '88000' }] });
  t.ok('…and Friends in High Places pays for a Level 2', !found(edged, 'over', /Money/));
  t.ok('a price the file lacks is "not checked"', found(chk({ gear: [{ Name: 'Mystery Box' }] }), 'skip', /the price of 1 item/));

  // Edges and Flaws
  const unbalanced = chk({ edges: [{ id: 'toughness', name: 'Toughness', cost: 3 }] });
  t.ok('Edges and Flaws that do not balance', found(unbalanced, 'over', /add up to zero/));
  t.is('…with the page', cites(unbalanced, /add up to zero/), 'SRComp p.16');
  const many = chk({ flaws: [1, 2, 3, 4, 5, 6].map(i => ({ id: '', name: `Made Up Flaw ${i}`, cost: -1 })) });
  t.ok('more than five Flaws', found(many, 'over', /6 Flaws at creation/));

  // Language, tradition, gear nobody can use
  t.ok('no language at all', found(chk({ skills: LEGAL.skills.filter(s => s.type !== 'Language') }), 'over', /No Language Skill/));
  t.ok('no language that looks native', found(chk({ skills: withSkill('English', { rating: 2 }) }), 'look', /native/));
  const shotgun = chk({ gear: [...LEGAL.gear, { Name: 'Defiance T-250 (ShtG)', Type: 'Firearms', Ammunition: '5(m)', Cost: '500' }] });
  t.ok('a gun without the skill names the nearest one', found(shotgun, 'look', /no Shotguns skill — the nearest they have is (Pistols|Submachine Guns) 6/));
  const wrongClip = chk({ gear: [...LEGAL.gear, { Name: '30-Rnd Clip (Regular)', Type: 'Ammunition', Cost: '5' }] });
  t.ok('a clip that fits no gun', found(wrongClip, 'look', /30-Rnd Clip \(Regular\) fits no gun/));
  const linked = chk({ gear: [...LEGAL.gear, { Name: '30-Rnd Clip (Regular)', Type: 'Ammunition', Cost: '5' }], cyberware: [{ Name: 'Smartgun Link', Cost: 2500, EssCost: 0.5 }] });
  t.ok('a smartgun link is not a gun that takes it', found(linked, 'look', /30-Rnd Clip \(Regular\) fits no gun/));
  t.ok('the right clip does', found(wrongClip, 'look', /15-Rnd Clip/) === false);

  // Past creation, and the other creation systems
  const played = chk({ karmaSpent: 6, karma: 31, priorities: { ...LEGAL.priorities, Skills: 'B' }, skills: withSkill('Pistols', { rating: 9 }) });
  t.ok('a played character gets one line', played.lines.length === 1 && /past creation/.test(played.lines[0].text));
  const pts = chk({ cgmethod: 'pointbuy', priorities: { Race: 'E', Magic: 'E', Attributes: 'E', Skills: 'E', Resources: 'E' }, attributes: { ...LEGAL.attributes, Charisma: 6 } });
  t.ok('point-based: no priority or point-budget errors', pts.lines.some(l => /Priority|Attribute Points:|Active Skill Points/.test(l.text) && l.severity !== 'skip') === false);
  t.ok('…and it says so', found(pts, 'skip', /point-based/));
  const sum = chk({ cgmethod: 'sumtoten', priorities: { Race: 'E', Magic: 'E', Attributes: 'B', Skills: 'A', Resources: 'C' } });
  t.ok('Sum to Ten may repeat a letter', sum.lines.some(l => /is on/.test(l.text)) === false);
  const odd = chk({ cgmethod: 'something-new', priorities: { Race: 'A', Magic: 'A', Attributes: 'A', Skills: 'A', Resources: 'A' } });
  t.ok('an unknown system gives no budget error', odd.lines.some(l => l.severity === 'over') === false);
  t.ok('a lower power level is not checked', found(chk({ plevel: 1, chargenCash: 45000, attributes: { ...LEGAL.attributes, Charisma: 5 } }), 'skip', /power level 1/));
  t.ok('…unless its allotments are the book\'s', found(chk({ plevel: 1, maxAttributePoints: 27, maxSkillPoints: 50, attributes: { ...LEGAL.attributes, Charisma: 5 } }), 'over', /Attribute Points: 29 spent, 27/));
  t.ok('power level 2 is the book\'s own table, whatever else the file says', CreationCheck.standardLevel({ plevel: 2, priorities: LEGAL.priorities, maxSkillPoints: 30 }));
  const award = chk({ karma: 8, log: [{ Type: 'addKarma', Amount: '8' }], attributes: { ...LEGAL.attributes, Charisma: 5 } });
  t.ok('Karma in hand but unspent is still a starting character', found(award, 'over', /Attribute Points: 29 spent, 27/) && found(award, 'look', /8 Good Karma in hand/));

  // The generator's short implant names become the book's, which is what every rule looks for
  const rig = NullsheenChargen.augment({ name: 'Vehicle Ctrl Rig [2]', type: 'cyberware', system: { mods: '' } });
  t.is('Vehicle Ctrl Rig comes in as Vehicle Control Rig', rig.name, 'Vehicle Control Rig [2]');
  t.ok('…with its level and the file\'s own name kept', rig.system.rating === 2 && rig.system.srcgName === 'Vehicle Ctrl Rig [2]');
  t.is('a full name is left alone', NullsheenChargen.augment({ name: 'Datajack', type: 'cyberware', system: {} }).system.srcgName, undefined);
  const old = NullsheenChargen.repairItem({ name: 'Vehicle Ctrl Rig [2]', type: 'cyberware', system: { mods: '' } });
  t.ok('a character imported before is repaired', old?.name === 'Vehicle Control Rig [2]' && old['system.srcgName'] === 'Vehicle Ctrl Rig [2]');
  t.is('…once', NullsheenChargen.repairItem({ name: 'Vehicle Ctrl Rig [2]', type: 'cyberware', system: { mods: '', srcgName: 'x' } }), null);
  const both = NullsheenChargen.repairItem({ name: 'Muscle Replac. [1]', type: 'cyberware', system: { mods: '+1STR' } });
  t.ok('…with its missing bonus', both?.name === 'Muscle Replacement [1]' && Object.keys(both).some(k => k.startsWith('system.bonus')));
  t.is('an adept power is never renamed as an implant', NullsheenChargen.augment({ name: 'Body Enhance', type: 'adeptpower', system: {} }).name, 'Body Enhance');

  // The card
  const card = CreationCheck.html({ lines: [{ severity: 'over', text: '<img src=x>', page: 'SR3 p.1' }], passed: [] }, '<b>Name</b>');
  t.ok('names and lines are escaped', /<img|<b>Name/.test(card) === false);

  // The importer
  const src = readSource('scripts/macros/import-sr3-character.js');
  t.ok('the report is whispered, not public', /content: Check\.html\(result, actor\.name\),\s*whisper:/.test(src));
  t.ok('the check is given the parsed items and finished Attributes', /Check\.check\(cj, \{\s*items, attributes: ra/.test(src));
  t.ok('sr3e.js registers it', /game\.sr3e = \{[^}]*CreationCheck/.test(readSource('scripts/sr3e.js')));

  const posted = [];
  globalThis.ChatMessage = { create: async d => { posted.push(d); }, getWhisperRecipients: () => [{ id: 'gm' }] };
  globalThis.ui = { notifications: { info: () => {}, warn: () => {}, error: () => {} } };
  const embedded = []; let created = null;
  globalThis.Actor = { create: async data => {
    created = data;
    return { id: 'A1', name: data.name, items: [], createEmbeddedDocuments: async (_t, docs) => { embedded.push(...docs); return docs.map((d, i) => ({ ...d, id: `i${i}` })); },
      update: async () => {}, sheet: { render: () => {} } };
  } };
  const text = JSON.stringify({ ...LEGAL, skills: withSkill('Pistols', { specialization: 'Ares Predator' }) });
  globalThis.foundry.applications = { api: { DialogV2: { wait: async opts => {
    opts.buttons.find(b => b.action === 'import').callback(null, null, { element: { querySelector: () => ({ value: text }) } });
  } } } };
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  await new AsyncFunction(src)();
  t.is('the importer posts one card', posted.length, 1);
  t.ok('…with the specialization line', /reads 6 \(8\)/.test(posted[0]?.content ?? ''));
  t.is('…to the importer and the GM', posted[0]?.whisper?.join(), 'u1,gm');
  t.is('the imported rating is left as it was', embedded.find(i => i.name === 'Pistols')?.system.rating, 6);
  t.is('…and so is the specialization', embedded.find(i => i.name === 'Pistols')?.system.specialisation, 'Ares Predator');
  t.ok('the actor was made', !!created);
}
