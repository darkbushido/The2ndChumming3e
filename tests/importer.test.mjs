/**
 * The character importer, end to end — the REAL macro, run against a real export.
 *
 * `scripts/macros/import-sr3-character.js` is a world Macro's body, not a module, so nothing
 * could import it and every fix to it shipped untested. This suite runs its source as an async
 * function with Foundry's globals stubbed just enough — `Actor.create` captures what it would
 * have created, the dialog answers with the fixture — and asserts on the result.
 *
 * Fixture: `fixtures/troll-export.json`, the Shadowrun Character Generator export of the troll
 * reported in play on 2026-09-11 (B5 Q5 S4 C2 I3 W2 allocated; imported without its racial
 * modifiers). Every assertion below was a live bug on this branch:
 *
 *   · racial modifiers not applied (TODO 93)                  · Charisma 0 not flagged
 *   · five of six active skills filed as knowledge (TODO 95)  · SV:/ST:/SF: prefixes misrouted
 *   · the alpha implant's graded Essence graded again (TODO 101)
 *
 * Each suite runs in its own process (tests/run.mjs), so stubbing globals here cannot leak.
 */
import { readFileSync } from 'node:fs';
import { readSource } from './helpers/source.mjs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');
const { AmmoStock } = await import('../scripts/data/ammo-stock.mjs');
globalThis.game.sr3e = { ...(globalThis.game.sr3e ?? {}), SR3E, SR3EActor, AmmoStock };
globalThis.game.user = { isGM: true };

export const name = 'importer';

/** Run the macro against one export; returns what it created and what it said. */
async function runImport(exportJson) {
  const text  = JSON.stringify(exportJson);
  const notes = [];
  globalThis.ui = { notifications: {
    info: m => notes.push(['info', m]), warn: m => notes.push(['warn', m]), error: m => notes.push(['error', m]) } };

  let created = null; const embedded = [];
  globalThis.Actor = { create: async (data) => {
    if (data.type !== 'character') return { id: 'veh' };
    created = data;
    return {
      id: 'A1', name: data.name, items: [],
      createEmbeddedDocuments: async (_t, docs) => { embedded.push(...docs); return docs.map((d, i) => ({ ...d, id: `i${i}` })); },
      update: async () => {}, sheet: { render: () => {} },
    };
  } };
  globalThis.foundry.applications = { api: { DialogV2: { wait: async (opts) => {
    opts.buttons.find(b => b.action === 'import')
      .callback(null, null, { element: { querySelector: () => ({ value: text }) } });
  } } } };

  const src = readSource('scripts/macros/import-sr3-character.js');
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  let threw = null;
  try { await new AsyncFunction(src)(); } catch (e) { threw = e; }
  return { created, embedded, notes, threw };
}

export async function run(t) {
  const troll = JSON.parse(readFileSync(new URL('./fixtures/troll-export.json', import.meta.url), 'utf8'));
  const r = await runImport(troll);
  t.is('the macro runs without throwing', r.threw?.message ?? null, null);
  t.ok('…and creates a character', !!r.created);

  /* ── Metatype and racial modifiers (SR3 p.56) — TODO 93 ───────────────────────────── */
  const a = r.created.system.attributes;
  t.is('metatype is troll', r.created.system.metatype, 'troll');
  t.is('Body 5 + 5 = 10',          a.body.base, 10);
  t.is('Quickness 5 − 1 = 4',      a.quickness.base, 4);
  t.is('Strength 4 + 4 = 8',       a.strength.base, 8);
  t.is('Charisma 2 − 2 = 0',       a.charisma.base, 0);
  t.is('Intelligence 3 − 2 = 1',   a.intelligence.base, 1);
  t.is('Willpower 2 + 0 = 2',      a.willpower.base, 2);
  t.ok('the modifiers applied are announced',
    r.notes.some(([, m]) => /racial modifiers applied/i.test(m)));
  t.ok('Charisma below 1 is warned about, not clamped (p.55)',
    r.notes.some(([l, m]) => l === 'warn' && /CHA.*below 1/.test(m)));

  /* ── Skills land in the right place — TODO 95 ─────────────────────────────────────── */
  const skills = Object.fromEntries(r.embedded.filter(i => i.type === 'skill').map(s => [s.name, s.system]));
  for (const n of ['Shotguns', 'Gunnery', 'Car', 'Demolitions', 'Wilderness Survival', 'Vehicle Tactics']) {
    t.is(`${n} imports as ACTIVE`, SR3E.skillTypeForCategory(skills[n]?.category), 'active');
  }
  t.is('Wilderness Survival is filed under Survival skills', skills['Wilderness Survival']?.category, 'Survival skills');
  t.is('Shotguns keeps its rating 6', skills.Shotguns?.rating, 6);
  const know = r.embedded.filter(i => i.type === 'skill' && SR3E.skillTypeForCategory(i.system.category) !== 'active');
  t.ok('the SV:/ST:/SF:/BK: knowledge skills stay knowledge',
    know.length >= 5 && know.every(s => SR3E.skillTypeForCategory(s.system.category) === 'knowledge'
      || SR3E.skillTypeForCategory(s.system.category) === 'language'));

  /* ── Plain gear keeps its rating (reported in play: "it's just [3] in the name") ───── */
  const stick = r.embedded.find(i => i.type === 'gear' && /Credstick/.test(i.name));
  t.is('the credstick keeps the export\'s Rating 1', stick?.system.rating, 1);
  t.is('…its book and page', stick?.system.bookPage, 'sr3.239');
  t.is('…availability and street index', `${stick?.system.availability} / ${stick?.system.streetIndex}`, '1/24hrs / 1');
  const kits = await runImport({ ...troll, gear: [
    { Name: 'Medkit [6]', Rating: '-', Cost: '320', BookPage: 'mm.138', Type: 'Biotech', Amount: 1 },
    { Name: 'Medkit Rating 4', Rating: '4', Cost: '240', Type: 'Biotech', Amount: 1 },
    { Name: 'Wrist Phone', Rating: '-', Cost: '100', Type: 'Lifestyle Extras', Amount: 1 },
  ] });
  const g = n => kits.embedded.find(i => i.name === n)?.system;
  t.is('a Medkit [6] whose Rating is "-" takes 6 from its name', g('Medkit [6]')?.rating, 6);
  t.is('a numeric Rating is used as-is', g('Medkit Rating 4')?.rating, 4);
  t.is('no rating anywhere: 0', g('Wrist Phone')?.rating, 0);

  /* ── Weight is of ONE: the load multiplies by how many (TODO 126; found 2026-12-24) ──── */
  const { CarriedLoad } = await import('../scripts/data/carried-load.mjs');
  const pack = await runImport({ ...troll, gear: [
    ...troll.gear.filter(x => x.Type === 'Firearms'),
    { Name: 'Medkit Rating 5', Rating: '5', Weight: '5', Type: 'Biotech', Amount: '3' },
    { Name: '10-Rnd Clip (APDS)', Damage: '-', Weight: '1', Type: 'Ammunition', Amount: 8 },
    { Name: 'Gas Grenade', Damage: 'Special', Weight: '.5', Type: 'Grenades', Amount: '4' },
    { Name: '10 Bolts', Damage: '(As crossbow)', Weight: '.5', Type: 'Bow and crossbow', Amount: '2' },
    { Name: 'Throwing Knife(TK)', Damage: '(STR)L', Weight: '.25', Cost: '20', Type: 'Bow and crossbow', Amount: '3' },
    { Name: '10 Shurikens(SH)', Damage: '(STR)L', Weight: '.25', Cost: '300', Type: 'Bow and crossbow', Amount: '1' },
  ] });
  const kg = re => CarriedLoad.itemWeight(pack.embedded.find(i => re.test(i.name)));
  t.is('three 5 kg medkits weigh 15 kg, not 45', kg(/^Medkit/), 15);
  t.is('eight 1 kg clips weigh 8 kg', kg(/APDS/), 8);
  t.is('four half-kilo grenades weigh 2 kg', kg(/^Gas Grenade/), 2);
  t.is('twenty bolts, .5 kg the ten, weigh 1 kg', kg(/Bolts/), 1);
  const thrown = re => { const i = pack.embedded.find(x => re.test(x.name)); return [i?.type, i?.system.category, i?.system.quantity, i?.system.cost]; };
  t.eq('three throwing knives are three knives, not arrows', thrown(/Throwing Knife/), ['projectile', 'TK', 3, 20]);
  t.eq('"10 Shurikens" are ten, 30¥ each', thrown(/Shurikens/), ['projectile', 'SH', 10, 30]);

  /* ── Pre-filled clips are counted in reloads — TODO 114 ───────────────────────────── */
  const ex = r.embedded.find(i => i.type === 'ammunition' && /Explosive/.test(i.name));
  t.is('the troll\'s "10-Rnd Clip (Explosive)" ×2 is counted in reloads', ex?.system.countedIn, 'reloads');
  t.is('…2 of them (it used to arrive with 0 rounds, unloadable)', ex?.system.reloads, 2);
  t.is('…10 rounds each', ex?.system.roundsPerReload, 10);
  t.is('…Explosive, not Regular', ex?.system.ammoType, 'explosive');
  t.is('…clip-fed, from the Ares Thunderer\'s 10(c)', ex?.system.loadMechanism, 'c');
  t.is('…and the count is not also in the name', ex?.name, '10-Rnd Clip (Explosive)');

  /* ── Graded cyberware is graded once — TODO 101 ───────────────────────────────────── */
  const gun = r.embedded.find(i => i.type === 'cyberware');
  t.is('the alpha CyGun Shotgun keeps its graded 0.88', gun?.system.essenceCost, 0.88);
  t.is('…records its base 1.10',                         gun?.system.essenceCostBase, 1.1);
  t.is('…in the sheet\'s grade name',                    gun?.system.grade, 'Alpha');
  t.is('…and counts 0.88 installed, not 0.71',            SR3EActor.installedEssenceCost([gun]), 0.88);

  /* ── The other metatypes, and an export that carries no raceBonuses (TODO 93, 2nd pass) ──
   *
   * No elf, dwarf or ork export is to hand, so the troll's own allocation (B5 Q5 S4 C2 I3 W2)
   * is re-imported under each race with `raceBonuses` stripped — which also exercises the
   * p.56 table fallback, the path an older generator export takes. Expected values are the
   * book's Racial Modifications Table (SR3 p.56), not read back out of config.js. */
  const as = (race, bonuses = {}) => ({ ...troll, race, raceBonuses: bonuses });
  const attrs = r => { const x = r.created.system.attributes;
    return [x.body.base, x.quickness.base, x.strength.base, x.charisma.base, x.intelligence.base, x.willpower.base].join(' '); };
  const BOOK = {                                  //  B Q S C I W
    Dwarf: '6 5 6 2 3 3',                         // +1 B, +2 S, +1 W
    Elf:   '5 6 4 4 3 2',                         // +1 Q, +2 C
    Ork:   '8 5 6 1 2 2',                         // +3 B, +2 S, −1 C, −1 I
    Troll: '10 4 8 0 1 2',                        // the same figures as the export's own bonuses
  };
  for (const [race, want] of Object.entries(BOOK)) {
    const ri = await runImport(as(race));
    t.is(`${race} without raceBonuses: p.56 table applied (B Q S C I W)`, attrs(ri), want);
    t.ok(`…and the notification says it came from the table`,
      ri.notes.some(([l, m]) => l === 'info' && /from the SR3 p\.56 table/.test(m)));
  }

  const human = await runImport(as('Human'));
  t.is('Human: the allocation is the rating',  attrs(human), '5 5 4 2 3 2');
  t.ok('…with no racial notification', !human.notes.some(([, m]) => /racial modifiers applied/i.test(m)));
  t.is('…and metatype human', human.created.system.metatype, 'human');

  const odd = await runImport(as('Hobgoblin'));
  t.is('An unknown race imports at the allocation', attrs(odd), '5 5 4 2 3 2');
  t.ok('…and warns that nothing was applied',
    odd.notes.some(([l, m]) => l === 'warn' && /not in the Racial Modifications Table/.test(m)));
  t.is('…keeping the race it was given as the metatype', odd.created.system.metatype, 'hobgoblin');

  /* ── Karma (SR3 p.244-246) — TODO 217 ──────────────────────────────────────────────────
   * Reported on prod: a Karma Pool of 9 after 34 Karma. The generator keeps Good Karma EARNED in
   * `karma`, spending in `karmaSpent`, burned pool in `karmaPoolBurned` and the awards in `log`; the
   * import took `karma` and `karmaPool` raw and never set Total Karma, so the next award re-crossed
   * the every-10th threshold from 0 and granted pool points a second time.
   * A played human: 34 Karma in two awards → pool 1 + 3 = 4 and Good Karma 31; 6 spent; 1 burned. */
  const played = await runImport({ ...troll, race: 'Human', karma: 31, karmaSpent: 6, karmaPool: 4, karmaPoolBurned: 1,
    purchasedPowerPoints: 1, log: [{ Type: 'addKarma', Amount: '20' }, { Type: 'addNuyen', Amount: '500' }, { Type: 'addKarma', Amount: '14' }] });
  const ps = played.created.system;
  t.is('Total Karma comes from the awards (20 + 14)', ps.totalKarma, 34);
  t.is('…so the next award counts on from 34, not 0 — the human\'s next pool point is at 40',
    SR3EActor.karmaAward(ps.totalKarma, 6, ps.metatype).poolGained, 1);
  t.is('Good Karma is what is left: 31 earned − 6 spent', ps.karma, 25);
  t.is('the Karma Pool keeps what was burned off it: 4 − 1', ps.karmaPool, 3);
  t.is('bought Power Points come across', ps.powerPointsBought, 1);
  const noLog = (await runImport({ ...troll, race: 'Elf', karma: 59, karmaPool: 4, log: [] })).created.system;
  t.is('with no award log, Total = Good Karma earned + the pool points (Shetani, p.244: 59 + 3 = 62)', noLog.totalKarma, 62);
  const fresh = r.created.system;
  t.ok('a fresh character still imports at 0 Karma, pool 1', fresh.totalKarma === 0 && fresh.karma === 0 && fresh.karmaPool === 1);

  /* ── Spell Force (SR3 p.178) — the importer dropped it; Velvet's 7 spells came in blank ── */
  const spells = [
    { Name: 'Stunbolt', BookPage: 'sr3.195', Type: 'M', Target: 'W(R)', Duration: 'I', Range: 'LOS', Drain: '(D)', Class: 'C', Notes: '', Rating: 4, Fetish: false, Exclusive: false },
    { Name: 'Heal', BookPage: 'sr3.197', Type: 'M', Target: '10-Essence', Duration: 'P', Range: 'T', Drain: '(DL)', Class: 'H', Notes: '' },
    { Name: 'Armor (F3)', Class: 'M', Type: 'P' },
  ];
  const mage = await runImport({ ...troll, spells });
  const spellItems = mage.embedded.filter(i => i.type === 'spell');
  const byName = n => spellItems.find(i => i.name === n)?.system;
  t.is('three spells imported', spellItems.length, 3);
  t.is('the export\'s Rating is the learned Force (Stunbolt 4)', byName('Stunbolt')?.force, 4);
  t.is('no Force in the export stays null, never 0 (Heal)', byName('Heal')?.force, null);
  t.is('a Force written in the name is read ("Armor (F3)")', byName('Armor (F3)')?.force, 3);
  t.is('importedSpellForce reads a capitalised Force too', SR3EActor.importedSpellForce({ Force: '6' }), 6);
  /* ── Edges and Flaws are real items (TODO 434) — matched by id, then name, against the catalogue ───────────────────────── */
  const { NullsheenEdges } = await import('../scripts/data/nullsheen-edges.mjs');
  const efFixture = JSON.parse(readFileSync(new URL('./fixtures/nullsheen-edges-flaws.json', import.meta.url), 'utf8'));
  globalThis.game.sr3e.NullsheenEdges = NullsheenEdges;
  const withEf = await runImport({ ...troll, ...efFixture });
  const efItems = withEf.embedded.filter(i => i.type === 'edgeflaw');
  t.is('every Edge and Flaw in the export becomes an item', efItems.length, 8);
  const byKey = k => efItems.find(i => i.system.key === k)?.system;
  t.eq('an id match keeps Nullsheen\'s cost as the points', [byKey('lightning-reflexes')?.points, byKey('combat-paralysis')?.points], [4, -4]);
  t.is('a Nullsheen id spelled differently is aliased (good-looking-knows-it)', byKey('good-looking-and-knows-it')?.points, 1);
  t.is('a Flaw exported with a positive cost is still a Flaw (-5)', byKey('bad-karma')?.points, -5);
  t.is('a name match works when the id is blank (Uncouth)', byKey('uncouth')?.points, -2);
  t.is('the skill Nullsheen names rides along as the target', byKey('aptitude')?.target, 'Pistols');
  const custom = efItems.filter(i => !i.system.key);
  t.eq('the two it cannot find are custom Edges and Flaws, signed by their list', custom.map(i => [i.name, i.system.points]), [['Home Brewed Edge', 2], ['Mystery Flaw', -3]]);
  t.ok('each unmatched one is warned about in the import summary', withEf.notes.filter(([l, m]) => l === 'warn' && /not in the Shadowrun Companion list/.test(m)).length === 2);
  t.ok('the summary counts them', withEf.notes.some(([, m]) => /4 edges · 4 flaws/.test(m)));
  t.ok('the Notes no longer carry the one-line Edges and Flaws', !/Edges:|Flaws:/.test(withEf.created.system.notes ?? ''));
  delete globalThis.game.sr3e.NullsheenEdges;
  const fallback = await runImport({ ...troll, ...efFixture });
  t.ok('without the helper the old Notes line is the fallback, and no items are made', /Edges:/.test(fallback.created.system.notes ?? '') && !fallback.embedded.some(i => i.type === 'edgeflaw'));

  /* ── What was spent, and the foci (found with the maintainer's own table's exports, 2026-12-24) ───────────────────────── */
  const { NullsheenChargen: NC } = await import('../scripts/data/nullsheen-chargen.mjs');
  globalThis.game.sr3e.NullsheenChargen = NC;
  const row = (Name, Cost, Type, more = {}) => ({ Name, Cost, Type, Amount: 1, ...more });
  const con = (Type, Level) => ({ Name: `${Type} ${Level}`, Type, Level });
  const face = { ...troll, chargenCash: 20000, cashSpent: 0, cash: 0, purchasedSpellPoints: 0, weapons: [], cyberware: [], bioware: [], vehicles: [], drones: [], decks: [],
    gear: [row('Beretta Model 70 (SMG)', '900', 'Firearms', { Amount: '2' }), row('Lined Coat', '700', 'Clothing and Armor', { Ballistic: '4', Impact: '2' }), row('Odd', '-', 'Misc')],
    contacts: [con('free', 1), con('purchased', 1)], edges: [], flaws: [],
    foci: [{ Name: 'Sustaining Spell Focus lvl 5', Force: 5, Cost: 1500, KarmaCost: 5, Bound: 'Yes', Extra: '', SustainedSpell: 'Armor' },
      { Name: 'Anchoring Focus, Expendable lvl 2', Force: 2, Cost: 1000, Bound: 'No', Extra: '' }] };
  const lux = await runImport(face);
  t.ok('the import still runs with the helper', !lux.threw);
  t.is('the gear comes off the starting money though the export says 0 spent', lux.created.system.nuyen, 20000 - 1800 - 700 - 2500);
  t.ok('the GM is told what was spent, and the p.63 tenth', lux.notes.some(([l, m]) => l === 'info' && /spent 5,000¥ of 20,000¥/.test(m) && /1,500¥\) plus 3D6 × 100¥ \(SR3 p\.63\)/.test(m)));
  t.is('two of a gun are two guns', lux.embedded.filter(i => i.type === 'firearm').length, 2);
  const foc = lux.embedded.filter(i => i.system.focusKind);
  t.eq('the foci come across: kind, Force, what it holds', foc.map(i => [i.system.focusKind, i.system.focusForce, i.system.focusFor]), [['sustaining', 5, 'Armor'], ['anchorexp', 2, '']]);
  t.eq('…and the bond', foc.map(i => !!i.flags?.[globalThis.game.system.id]?.bonded), [true, false]);
  const over = await runImport({ ...face, chargenCash: 4000 });
  t.ok('over the starting money: 0 nuyen and a warning with the sum', over.created.system.nuyen === 0 && over.notes.some(([l, m]) => l === 'warn' && /1,000¥ over the starting money/.test(m)));

  // Contacts by the book (SR3 pp.61-62), whatever the generator's hidden Type says.
  const four = [con('free', 1), con('free', 2), con('purchased', 1), con('purchased', 1)];
  t.eq('two Level 1 are free; the third costs 5,000 and a Level 2 10,000', [NC.contacts(four).cost, NC.contacts(four).free], [15000, 2]);
  t.is('Extra Contact and Friends in High Places pay for theirs', NC.contacts(four, [{ id: 'extra-contact' }, { name: 'Friends in High Places' }]).cost, 0);
  t.is('a Level 3 is 200,000', NC.contacts([con('free', 3)]).cost, 200000);
  t.is('two re-added rows typed "purchased" are still the free two', NC.contacts([con('purchased', 1), con('purchased', 1)]).cost, 0);
  t.is('bought Spell Points are 25,000 each', NC.spent({ purchasedSpellPoints: 2 }).total, 50000);
  t.is('a file that says what it spent is taken at its word', NC.purse({ chargenCash: 10000, cashSpent: 6500, cash: 250, gear: face.gear }).nuyen, 3750);
  t.is('money earned since is added', NC.purse({ chargenCash: 100, cash: 700 }).nuyen, 800);
  const { NullsheenExport } = await import('../scripts/data/nullsheen-export.mjs');
  const back = NullsheenExport.build({ name: 'X', system: { nuyen: 1200, attributes: {}, metatype: 'human' }, items: [{ type: 'gear', name: 'Rope', system: { cost: 900, quantity: 1 } }] }, { table: {} }).json;
  t.is('our own export comes back with the same nuyen — its gear is not taken off twice', NC.purse(back).nuyen, 1200);
  t.eq('every focus the generator sells has a kind, a weapon focus none', ['Power Focus lvl 1', 'Spirit Focus lvl 2', 'Spell Category Focus lvl 1', 'Specific Spell Focus lvl 1', 'Expendable Spell Focus lvl 1',
    'Spell Defense Focus lvl 1', 'Shielding Focus lvl 1', 'Centering Focus lvl 1', 'Anchoring Focus, Reusable lvl 1', 'Weapon Focus lvl 1'].map(n => NC.focusKind(n)),
  ['power', 'spirit', 'category', 'specific', 'expendable', 'spelldefense', 'shielding', 'centering', 'anchorre', '']);

  /* ── What an implant or power DOES comes across, and the spell's category ───────────────────────────────────────────── */
  const pw = (Name, Mods, HasLevels = false, Rating = undefined) => ({ Name, Mods, HasLevels, Cost: '1', Rating });
  const adept = await runImport({ ...face, gear: [], foci: [], powers: [pw('Imp. Reflexes Level 2', '+4RCT,+2INI'), pw('Imp. Physical Attr.(STR)*', '+1STR', true, 2)],
    cyberware: [{ Name: 'Wired Reflexes [1]', Mods: '+2RCT,+1INI,', EssCost: 2, Cost: 55000, Grade: 'Standard' }], bioware: [{ Name: 'Muscle Augmentation [1]', Mods: '+1QCK,+1STR,', BioIndex: 0.8, Cost: 1 }],
    spells: [{ Name: 'Fireball', Class: 'E', Type: 'P' }, { Name: 'Armor', Class: 'Z' }, { Name: 'Levitate', Class: 'T' }, { Name: 'Clout', Class: 'T', BookPage: 'sr3.197' }, { Name: 'Stunbolt', Class: 'C' }, { Name: 'Zip', Class: 'Z' }],
    skills: [{ name: 'Unarmed Combat-SR3', type: 'Active', rating: 6, attribute: 'STR' }, { name: 'Tracks B/R', type: 'Active', rating: 2, attribute: 'INT' }],
    edges: [{ id: 'aptitude', cost: 4, name: 'Aptitude', note: 'Sorcery' }] });
  const got = n => adept.embedded.find(i => i.name.startsWith(n));
  t.eq('Improved Reflexes 2 gives +4 Reaction and 2 dice, at level 2', [got('Imp. Reflexes').system.bonusRea, got('Imp. Reflexes').system.bonusInitDice, got('Imp. Reflexes').system.level], [4, 2, 2]);
  t.eq('a levelled power keeps its per-level bonus and its level', [got('Imp. Physical').system.bonusStr, got('Imp. Physical').system.level], [1, 2]);
  t.eq('Wired Reflexes too', [got('Wired').system.bonusRea, got('Wired').system.bonusInitDice], [2, 1]);
  t.eq('bioware too', [got('Muscle').system.bonusQui, got('Muscle').system.bonusStr], [1, 1]);
  t.eq('spell categories: ours, not the letter\'s', ['Fireball', 'Armor', 'Levitate', 'Stunbolt', 'Zip'].map(n => got(n).system.category), ['Elemental', 'Transformation', 'Telekinetic', 'Combat', 'Manipulation']);
  t.is('Clout is Stun, as the pack has it', got('Clout').system.damageTrack, 'Stun');
  t.eq('Unarmed Combat has our name and category', [got('Unarmed').name, got('Unarmed').system.category], ['Unarmed Combat', 'Combat skills']);
  t.is('an unlisted B/R skill is Build/Repair', got('Tracks').system.category, 'Build/Repair skills');
  const { NullsheenEdges: NE } = await import('../scripts/data/nullsheen-edges.mjs');
  t.is('what an Edge names comes from the generator\'s `note`', NE.targetOf({ note: 'Sorcery' }), 'Sorcery');
  const { Upkeep } = await import('../scripts/data/upkeep.mjs');
  t.is('"Low - 1 Month" is a Low Lifestyle for Upkeep', Upkeep.fromName('Low - 1 Month')?.level, 'Low');
  t.is('…an Ordinary Clothing is not', Upkeep.fromName('Ordinary Clothing'), null);

  // Characters imported before the fix (world migration).
  t.eq('repair: the bonuses are filled', NC.repairItem({ type: 'cyberware', name: 'X', system: { mods: '+2RCT,+1INI', bonusRea: 0, bonusInitDice: 0 } }), { 'system.bonusRea': 2, 'system.bonusInitDice': 1 });
  t.is('repair: a GM\'s own number stays', NC.repairItem({ type: 'cyberware', name: 'X', system: { mods: '+2RCT,+1INI', bonusRea: 1 } }), null);
  t.eq('repair: "Other" and an elemental filed under Combat', ['Armor|Other', 'Fireball|Combat'].map(x => { const [name, category] = x.split('|'); return NC.repairItem({ type: 'spell', name, system: { category } })?.['system.category']; }), ['Transformation', 'Elemental']);
  t.is('repair: a category the import could not have written stays', NC.repairItem({ type: 'spell', name: 'Armor', system: { category: 'Health' } }), null);
  delete globalThis.game.sr3e.NullsheenChargen;
}
