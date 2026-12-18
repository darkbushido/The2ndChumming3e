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

  const src = readFileSync(new URL('../scripts/macros/import-sr3-character.js', import.meta.url), 'utf8');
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
}
