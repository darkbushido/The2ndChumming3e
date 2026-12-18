/**
 * The Shadowrun Companion — contacts and enemies · TODO 431 · SRComp pp.59-72 (the PDF has no text layer; read as images).
 *
 * ⚠ Fixtures are chosen so the wrong readings differ: Level 2→3 costs 6 Karma (2 × the NEW level, not the old, not 3);
 * a Level 3 FOF is TN +2 and Wrong Party 0 while a Level 1 is +6 and −2; "after the first" adds on top of the level row;
 * the Wrong Party Test is one die PER PERSON including the contact and each FOF (the book's Billy → Joe → Tony = 3D6, TN 4).
 * Calls go through the exported objects so the mutants can bite.
 */
import { readSource } from './helpers/source.mjs';
import { ContactUpkeep, ContactRaise, FriendsOfAFriend, WrongParty, ContactKnowledge, ContactContest,
  InternationalContacts, Enemies, LegworkCompanion, ENEMY_TABLE, WRONG_PARTY_TABLE } from '../scripts/data/companion-contacts.mjs';
import { SOURCE_BOOKS, defaultAllowedBooks } from '../scripts/config.js';
import { BookPage } from '../scripts/data/book-page.mjs';
import { citations, pdfFor } from '../tools/rules-digest.mjs';
import { Calendar } from '../scripts/data/calendar.mjs';

export const name = 'companion-contacts';
const read = rel => readSource(rel);

export async function run(t) {
  /* ── The book itself ─────────────────────────────────────────────────────────── */
  t.eq('the Companion is a default-on SR3 book', [SOURCE_BOOKS.comp.label, SOURCE_BOOKS.comp.edition, SOURCE_BOOKS.comp.enabled], ['Shadowrun Companion', 'SR3', true]);
  t.is('…and is on in a fresh world', defaultAllowedBooks().comp, true);
  t.is('a page cites as SRComp', BookPage.format('comp.60'), 'SRComp p.60');
  t.eq('the digest checker reads SRComp citations', citations('rule · *SRComp p.62-63* and SRComp p.60').map(c => `${c.code} p.${c.page}`), ['COMP p.62-63', 'COMP p.60']);
  t.ok('…and maps them to the PDF (printed + 1)', /FASA7905.*PDF p\.61$/.test(pdfFor({ code: 'COMP', first: 60 })));

  /* ── Upkeep · p.60 ───────────────────────────────────────────────────────────── */
  t.eq('the Contact Upkeep Table: 500 / 3,000 / 7,000', [1, 2, 3].map(l => ContactUpkeep.cost(l)), [500, 3000, 7000]);
  t.is('a level held to 1-3', ContactUpkeep.cost(9), 7000);
  t.is('the GM\'s own figure wins ("half the usual")', ContactUpkeep.due({ level: 2, upkeepCost: 1500 }), 1500);
  t.is('0 means the table', ContactUpkeep.due({ level: 2, upkeepCost: 0 }), 3000);
  const y2061 = Calendar.fromDate('2061-06-01'), y2062 = Calendar.fromDate('2062-02-01'), y2064 = Calendar.fromDate('2064-02-01');
  const paid = { level: 2, upkeepYear: 2061, upkeepSpent: 3000 };
  t.is('a fully paid year reads paid', ContactUpkeep.status(paid, y2061).paid, true);
  t.is('3,000 of 3,000 leaves nothing', ContactUpkeep.status(paid, y2061).remaining, 0);
  t.is('part paid shows what remains', ContactUpkeep.status({ level: 2, upkeepYear: 2061, upkeepSpent: 1000 }, y2061).remaining, 2000);
  t.is('a new year starts the tally at zero', ContactUpkeep.status(paid, y2062).spent, 0);
  t.is('…and last year paid in full is not a lapse', ContactUpkeep.status(paid, y2062).lapsedYears, 0);
  t.is('last year short of the cost IS a lapse', ContactUpkeep.status({ level: 2, upkeepYear: 2061, upkeepSpent: 2999 }, y2062).lapsedYears, 1);
  t.is('two years skipped after a paid one are two lapses', ContactUpkeep.status(paid, y2064).lapsedYears, 2);
  t.is('a contact never tracked never lapses', ContactUpkeep.status({ level: 1 }, y2064).lapsedYears, 0);
  t.ok('a lapse warns, and says the GM decides', /may drop/.test(ContactUpkeep.status({ level: 1, upkeepYear: 2061, upkeepSpent: 0 }, y2062).warnings[0]));
  const p1 = ContactUpkeep.pay({ level: 1, upkeepYear: 2061, upkeepSpent: 200, upkeepLog: [] }, 300, y2061, 'dinner');
  t.eq('paying adds to the same year and logs it', [p1['system.upkeepYear'], p1['system.upkeepSpent'], p1['system.upkeepLog'].length], [2061, 500, 1]);
  const p2 = ContactUpkeep.pay({ level: 1, upkeepYear: 2061, upkeepSpent: 500, upkeepLog: [{ amount: 500 }] }, 100, y2062);
  t.eq('paying in a new year starts a fresh tally and keeps the log', [p2['system.upkeepYear'], p2['system.upkeepSpent'], p2['system.upkeepLog'].length], [2062, 100, 2]);
  t.eq('Level 3 drops to 2, Level 2 to 1', [ContactUpkeep.drop(3), ContactUpkeep.drop(2)], [{ level: 2, lost: false }, { level: 1, lost: false }]);
  t.eq('a Level 1 contact is LOST, not dropped', ContactUpkeep.drop(1), { level: 1, lost: true });
  t.is('three options for a lost Level 1 contact', ContactUpkeep.LOST_OPTIONS.length, 3);
  t.ok('losing every contact names Hung Out to Dry, Bad Reputation and every enemy +1', /Hung Out to Dry.*Bad Reputation.*every enemy rises by 1/.test(ContactUpkeep.ALL_LOST));

  /* ── Raising · p.60 ──────────────────────────────────────────────────────────── */
  t.eq('Level 1 → 2 costs 4 Karma, 2 → 3 costs 6, 3 cannot rise', [ContactRaise.cost(1), ContactRaise.cost(2), ContactRaise.cost(3)], [4, 6, null]);
  const r2 = ContactRaise.assess({ level: 2, karma: 6 });
  t.eq('2 → 3 for 6 Karma, GM approves', [r2.to, r2.cost, r2.short, r2.needsGmApproval], [3, 6, false, true]);
  t.ok('a Level 3 raise warns about a close friendship', r2.warnings.some(w => /close, friendly relationship/.test(w)));
  t.is('short of Karma warns, never refuses', ContactRaise.assess({ level: 1, karma: 3 }).short, true);
  t.is('…and is still ok', ContactRaise.assess({ level: 1, karma: 3 }).ok, true);
  t.is('Level 3 is the top', ContactRaise.assess({ level: 3, karma: 99 }).ok, false);

  /* ── Friends of a Friend · pp.62-63 ──────────────────────────────────────────── */
  t.eq('FOF Level 1 is TN +6, ×3, Wrong Party −2', FriendsOfAFriend.chain([1]), { count: 1, levels: [1], tn: 6, wrongParty: -2, multiplier: 3, gmDecides: false });
  t.eq('FOF Level 2 is +4, ×2, −1', [FriendsOfAFriend.chain([2]).tn, FriendsOfAFriend.chain([2]).multiplier, FriendsOfAFriend.chain([2]).wrongParty], [4, 2, -1]);
  const l3 = FriendsOfAFriend.chain([3]);
  t.eq('FOF Level 3 is +2, 0, and the GM sets the multiplier', [l3.tn, l3.wrongParty, l3.gmDecides], [2, 0, true]);
  const two = FriendsOfAFriend.chain([2, 3]);
  t.eq('each FOF after the first adds +2 TN and −2 Wrong Party on top of its row (Level 2 then Level 3)', [two.tn, two.wrongParty], [8, -3]);
  t.is('no FOF means nothing added', FriendsOfAFriend.chain([]).tn, 0);
  t.is('"asking around" is Wrong Party −3', FriendsOfAFriend.chain([], { askingAround: true }).wrongParty, -3);
  t.is('the fee is the contact fee × the multiplier', FriendsOfAFriend.fee(375, FriendsOfAFriend.chain([1])), 1125);
  t.is('…and nothing when the GM sets it', FriendsOfAFriend.fee(375, l3), null);
  t.eq('a fixer or Mr. Johnson knows two FOFs per Level, others one', [FriendsOfAFriend.perLevel('Fixer'), FriendsOfAFriend.perLevel('Mr. Johnson'), FriendsOfAFriend.perLevel('Street Doc')], [2, 2, 1]);
  t.eq('…that is 6 or 3 in all', [FriendsOfAFriend.total('Fixer'), FriendsOfAFriend.total('Bartender')], [6, 3]);
  t.eq('a club or organisation reaches ceil(2D6 / 2) people', [FriendsOfAFriend.peopleToReach(7), FriendsOfAFriend.peopleToReach(12), FriendsOfAFriend.peopleToReach(2)], [4, 6, 1]);
  t.is('each success or extra 10% cuts a day', FriendsOfAFriend.daysSaved(2, 3), 5);

  /* ── Wrong Party · pp.63-64 ──────────────────────────────────────────────────── */
  t.is('Billy, Joe and Tony: 3 people, 3D6', WrongParty.dice(WrongParty.people({ runners: 1, contact: true, fofs: 1 })), 3);
  t.is('talking biz to one contact is 2D6', WrongParty.dice(WrongParty.people({ runners: 1, contact: true })), 2);
  t.is('an eight-man team and a contact that enlists another: 10D6', WrongParty.dice(WrongParty.people({ runners: 8, contact: true, fofs: 1 })), 10);
  t.is('the base TN is 6', WrongParty.targetNumber(), 6);
  t.is('a Level 1 FOF lowers it to 4 (the book\'s Tony)', WrongParty.targetNumber({ fofModifier: -2 }), 4);
  t.is('a Level 3 FOF leaves it at 6 (the book\'s Sioux)', WrongParty.targetNumber({ fofModifier: 0 }), 6);
  t.is('never below 2', WrongParty.targetNumber({ fofModifier: -9 }), 2);
  t.eq('the consequence tiers 1-4, 5-8, 9-12, 13+', [1, 4, 5, 8, 9, 12, 13, 40].map(n => WrongParty.consequence(n).low), [1, 1, 5, 5, 9, 9, 13, 13]);
  t.is('no successes, no consequence', WrongParty.consequence(0), null);
  t.is('the table has four rows', WRONG_PARTY_TABLE.length, 4);

  /* ── Contact knowledge, Spilling the Beans, International · pp.65-68 ─────────── */
  t.eq('the Contact Knowledge TNs', ['general', 'details', 'more', 'specific', 'notyet', 'beyond'].map(k => ContactKnowledge.targetNumber(k)), [2, 4, 6, 8, 12, 14]);
  t.is('a fixer\'s specialty: −2 and −3 together', ContactKnowledge.targetNumber('specific', { specialty: true, fixerOrJohnson: true }), 3);
  t.is('never below 2', ContactKnowledge.targetNumber('general', { specialty: true, fixerOrJohnson: true }), 2);
  const timmons = ContactContest.modifier({ keys: ['harmful'], level: 2 });
  t.eq('the book\'s Timmons: Level 2 (+1) and harmful (−2) is −1', timmons.total, -1);
  t.is('a Level 3 contact is +2', ContactContest.modifier({ level: 3 }).total, 2);
  t.is('language 3 is −2', ContactContest.modifier({ language: 3 }).total, -2);
  t.is('language 5 or better is nothing', ContactContest.modifier({ language: 5 }).total, 0);
  t.is('Essence below 1 is −2', ContactContest.modifier({ essence: 0.5 }).total, -2);
  t.is('Essence −1.5: minus 2, fraction dropped', ContactContest.modifier({ essence: -1.5 }).total, -3);
  t.is('…in an interrogation it helps by |Essence| + 2', ContactContest.modifier({ essence: -1.5, interrogation: true }).total, 3);
  t.is('each extra 10% paid is +1', ContactContest.modifier({ extraFeeTenths: 3 }).total, 3);
  t.is('the contest TN is never below 2', ContactContest.targetNumber(3, -5), 2);
  t.is('international: member of an international group and smuggling Class C', InternationalContacts.modifier({ keys: ['internationalGroup', 'smuggleC'] }).total, 3);
  t.is('enemies\' ratings add', InternationalContacts.modifier({ enemyRatings: [2, 3] }).total, 5);
  t.is('extra fee lowers the TN to a minimum of 2', InternationalContacts.tnWithExtraFee(5, 9), 2);

  /* ── Enemies · pp.68-72 ──────────────────────────────────────────────────────── */
  t.eq('the Enemy Rating Table points: 0 4 6 8 11 14 17', ENEMY_TABLE.map(r => r.points), [0, 4, 6, 8, 11, 14, 17]);
  t.eq('Priority E-A rate 0-4', ['E', 'D', 'C', 'B', 'A'].map(p => Enemies.ratingFor({ priority: p })), [0, 1, 2, 3, 4]);
  t.is('650,000¥ is Rating 5, 199,999¥ is 2', [Enemies.ratingFor({ resources: 650000 }), Enemies.ratingFor({ resources: 199999 })].join(), '5,2');
  t.is('Rating 4 buys 11 points', Enemies.points(4), 11);
  t.eq('the book\'s Father: Rating 1, 0/3/1 uses all 4', Enemies.check({ rating: 1, power: 0, motivation: 3, knowledge: 1 }).left, 0);
  t.eq('the Security Head: Rating 2, 1/4/1 uses all 6', Enemies.check({ rating: 2, power: 1, motivation: 4, knowledge: 1 }).left, 0);
  t.ok('overspending warns', Enemies.check({ rating: 1, power: 4, motivation: 4, knowledge: 0 }).warnings.some(w => /buys 4/.test(w)));
  t.ok('a value above 6 warns', Enemies.check({ rating: 6, power: 9 }).warnings.some(w => /0-6/.test(w)));
  t.eq('a lost contact raises every enemy by 1, to 6', Enemies.raiseAll([{ rating: 2 }, { rating: 6 }]).map(e => e.rating), [3, 6]);

  /* ── The Legwork plan · the book's Billy Boy examples ───────────────────────── */
  const tony = LegworkCompanion.plan({ fofLevels: [1], runners: 1, hasContact: true, archetype: 'Bartender' });
  t.eq('Billy → Joe → Tony: TN +6, 3D6 at TN 4', [tony.tnMod, tony.wrongParty.dice, tony.wrongParty.tn], [6, 3, 4]);
  const sioux = LegworkCompanion.plan({ fofLevels: [3], archetype: 'Cop' });
  t.eq('Timmons → Sioux (Level 3): TN +2, Wrong Party TN 6', [sioux.tnMod, sioux.wrongParty.tn], [2, 6]);
  t.is('a fixer contact is −3 on the knowledge table', LegworkCompanion.plan({ archetype: 'Fixer' }).knowledge.find(r => r.key === 'specific').tn, 5);
  t.is('Shadowland is −2 TN', LegworkCompanion.plan({ shadowland: true }).tnMod, -2);
  t.is('an extra 10% abroad lowers the TN by 1', LegworkCompanion.plan({ fofLevels: [2], international: true, extraFeeTenths: 2 }).tnMod, 2);
  t.is('abroad modifiers only count when the FOF is abroad', LegworkCompanion.plan({ fofLevels: [2], intlKeys: ['smuggleC'] }).tnMod, 4);
  t.is('asking around is Wrong Party −3 (TN 3)', LegworkCompanion.plan({ askingAround: true }).wrongParty.tn, 3);

  /* ── Source-level: buttons, gating, sheets, registrations ───────────────────── */
  const sr3e = read('scripts/sr3e.js');
  t.ok('the Wrong Party button is GM-only and one-shot', /sr-wrongparty-btn', 'wrongparty', 'Only the GM rolls the Wrong Party Test\.'/.test(sr3e) && /_checkBtn\(btn, mid, key, i\)[\s\S]{0,200}if \(!game\.user\.isGM\) return _denyBtn\(btn, deny\)/.test(sr3e));
  t.ok('the raise approval is the GM\'s', /sr-contact-raise-btn', 'contactraise', 'The GM approves a raise\.'/.test(sr3e));
  const rules = read('scripts/SR3EContactRules.js');
  t.ok('raising spends Karma through the Ledger, 2 × the new level', /ledgerReason: `Raised \$\{item\.name\} to Level/.test(rules) && /ContactRaise\.assess/.test(rules));
  t.ok('a player\'s raise is a request, not a spend', /asks to raise/.test(rules) && /if \(game\.user\.isGM\) return SR3EContactRules\.approveRaise/.test(rules));
  t.ok('dropping a Level is the GM\'s and asks first', /Only the GM drops a contact a Level/.test(rules) && /DialogV2\.confirm/.test(rules));
  t.ok('config.js ships the Companion switched on', /comp:\s+\{ label: 'Shadowrun Companion',\s+edition: 'SR3', enabled: true,/.test(read('scripts/config.js')));
  t.ok('an approved raise takes the Karma', /'system\.karma': have - a\.cost/.test(rules));
  t.ok('the follow-up is registered', /wrongParty:\s+\['SR3EContactRules', 'wrongPartyRolled'\]/.test(read('scripts/documents/SR3EActor.js')));
  t.ok('SR3EContactRules is on game.sr3e', /game\.sr3e = \{[^}]*\bSR3EContactRules\b/.test(sr3e));
  const sheet = read('scripts/sheets/SR3EItemSheet.js');
  t.ok('the contact sheet offers the section only with the Companion on', /_bookAllowed\('comp'\) \? game\.sr3e\?\.SR3EContactRules\?\.itemHtml/.test(sheet));
  t.ok('the three sheet actions are registered', ['contactPayUpkeep', 'contactRaise', 'contactDrop'].every(a => new RegExp(`${a}:\\s+SR3EItemSheet`).test(sheet)));
  t.ok('the actor sheet shows enemies and upkeep behind the book switch', /optionalRuleAllowed\?\.\('comp'\)/.test(read('scripts/sheets/SR3EActorSheet.js')));
  const model = read('scripts/data/ItemDataModels.js');
  t.ok('the contact model carries the upkeep record', ['upkeepCost', 'upkeepYear', 'upkeepSpent', 'upkeepLog'].every(f => model.includes(`${f}:`)));
  t.ok('the actor model carries enemies', /enemies:\s+new ArrayField/.test(read('scripts/data/ActorDataModels.js')));
  const legwork = read('scripts/SR3ELegwork.js');
  t.ok('the Legwork dialog adds the FOF modifier to the TN', /comp\?\.tnMod \?\? 0/.test(legwork) && /choice\.comp\?\.tnMod/.test(legwork));
  t.ok('the Wrong Party button rides the Legwork card', /sr-wrongparty-btn" data-payload/.test(legwork));
  t.ok('the Companion\'s dialog section is gated on the book', /optionalRuleAllowed\?\.\('comp'\)/.test(legwork));
}
