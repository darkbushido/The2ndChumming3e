/**
 * The Karma award table · TODO 232 · SR3 p.242, p.244.
 * The book prints amounts only for the individual awards; the team three are the GM's numbers.
 */
import { readFileSync } from 'node:fs';
import { readSource } from './helpers/source.mjs';
import { KarmaAward } from '../scripts/data/karma-award.mjs';
import { KarmaPool, GoodKarma } from '../scripts/data/karma-uses.mjs';
import { OpenTest } from '../scripts/data/open-test.mjs';

export const name = 'karma-award';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  t.eq('the team criteria are survival, success, danger', KarmaAward.TEAM.map(c => c.id), ['survival', 'success', 'danger']);
  t.eq('the individual rows are the seven of p.244', KarmaAward.INDIVIDUAL.map(r => r.id),
    ['roleplaying', 'guts', 'smarts', 'motivation', 'place', 'surprise', 'humour']);

  // individual amounts
  t.is('good roleplaying is 1', KarmaAward.rowValue('roleplaying', 1), 1);
  t.is('excellent roleplaying is 2', KarmaAward.rowValue('roleplaying', 2), 2);
  t.is('guts is 1, particularly heroic 2', KarmaAward.rowValue('guts', 1) + KarmaAward.rowValue('guts', 2) * 10, 21);
  t.is('motivation has no second value', KarmaAward.rowValue('motivation', 2), 0);
  t.is('an unknown row is nothing', KarmaAward.rowValue('nope', 1), 0);
  t.is('pick 0 is nothing', KarmaAward.rowValue('guts', 0), 0);
  t.is('smarts is open: at least 1', KarmaAward.INDIVIDUAL.find(r => r.id === 'smarts').open, true);

  // the team three add, and are never invented
  t.is('team Karma adds the GM\'s three', KarmaAward.team({ survival: 1, success: 2, danger: 3 }), 6);
  t.is('with no numbers typed the team share is 0', KarmaAward.team({}), 0);
  t.is('a negative team number counts as 0', KarmaAward.team({ survival: -4, success: 2 }), 2);

  // one character's individual total
  const picks = { roleplaying: 2, guts: 1, smarts: 1, motivation: 1, place: 1, surprise: 1, humour: 1 };
  t.is('every row ticked, excellent roleplaying', KarmaAward.individual(picks), 8);
  t.is('the GM\'s extra rides on top', KarmaAward.individual({ smarts: 1 }, 2), 3);

  // the total
  t.is('team + individual', KarmaAward.total({ team: { survival: 2, success: 2, danger: 1 }, picks: { guts: 2 } }), 7);
  t.is('a dead character takes no team share', KarmaAward.total({ team: { survival: 2, success: 2 }, picks: { guts: 1 }, survived: false }), 1);

  // warnings
  t.eq('10 or under is quiet', KarmaAward.warnings(10), []);
  t.is('11 is an amazing run', KarmaAward.warnings(11).length, 1);
  t.eq('12 is still only the amazing run', /amazing/.test(KarmaAward.warnings(12)[0]), true);
  t.eq('13 is past the ceiling', /highly unlikely/.test(KarmaAward.warnings(13)[0]), true);
  t.eq('describe lists the picks', KarmaAward.describe({ roleplaying: 2, guts: 0, humour: 1 }), ['Good roleplaying 2', 'Humour and drama 1']);

  // the dialogs use it (source-level)
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  const main = read('scripts/sr3e.js');
  t.ok('Award Karma offers the table', /KarmaAward/.test(sheet) && /karma-award-table/.test(sheet));
  t.ok('Session Rewards offers the table', /KarmaAward/.test(main) && /karma-award-table/.test(main));

  /* ── Karma Pool on extended actions · SR3 p.248 ── */
  const sys = { karmaPool: 4, karmaPoolSpent: 1 };
  const c = KarmaPool.commit(sys, { id: 'x', label: 'Spell research', points: 2 });
  t.is('committing spends the points', c.update.karmaPoolSpent, 3);
  t.eq('…and records the action', c.update.karmaPoolCommitments, [{ id: 'x', label: 'Spell research', points: 2 }]);
  t.is('committing more than is left is flagged, not refused', KarmaPool.commit(sys, { id: 'y', label: 'a', points: 9 }).over, true);
  t.is('within the pool is not over', c.over, false);
  const held = { ...sys, karmaPoolCommitments: c.update.karmaPoolCommitments };
  t.is('an open action holds the refresh', KarmaPool.refreshHold(held).held, true);
  t.eq('…and names it', KarmaPool.refreshHold(held).labels, ['Spell research']);
  t.is('no action, no hold', KarmaPool.refreshHold(sys).held, false);
  t.is('completing lifts the hold', KarmaPool.refreshHold({ ...sys, karmaPoolCommitments: KarmaPool.complete(held, 'x').karmaPoolCommitments }).held, false);
  t.eq('completing another id leaves it', KarmaPool.complete(held, 'zzz').karmaPoolCommitments.length, 1);
  t.ok('the training note names the pages', /p\.244-245/.test(GoodKarma.TRAINING_NOTE));

  /* ── Open Test re-roll · SR3 p.246 ── */
  t.eq('1 die costs 1, 2 cost 3, 3 cost 6', [1, 2, 3].map(n => KarmaPool.openTestRerollCost(n)), [1, 3, 6]);
  t.is('re-rolling nothing is free', KarmaPool.openTestRerollCost(0), 0);
  const seq = vals => { let i = 0; return () => vals[i++]; };
  t.eq('the lowest die is the one re-rolled', OpenTest.rerollLowest([5, 2, 4], 1, seq([3])), [5, 3, 4]);
  t.eq('two re-rolls take the two lowest', OpenTest.rerollLowest([5, 2, 4], 2, seq([6, 1, 3])), [5, 7, 3]);
  t.eq('a re-rolled 6 explodes', OpenTest.rerollLowest([1], 1, seq([6, 6, 2])), [14]);
  t.eq('k is clamped to the dice', OpenTest.rerollLowest([3, 4], 9, seq([1, 1])), [1, 1]);
  t.eq('the input is not mutated', (() => { const a = [3, 4]; OpenTest.rerollLowest(a, 1, seq([6, 1])); return a; })(), [3, 4]);
  t.eq('a roll to the end explodes 6s', OpenTest.rollAll(2, seq([6, 3, 4])), [10, 3]);
  t.ok('the Karma Pool re-roll is wired and decider-gated', /sr-opentest-reroll-btn[\s\S]{0,400}_isDecider\(p\)/.test(read('scripts/sr3e.js')));
  t.ok('a refresh asks while an extended action holds the pool', /refreshHold/.test(read('scripts/documents/SR3EActor.js')));

  /* ── The re-roll is on EVERY Open Test · SR3 p.246 (TODO 232, the maintainer 2026-12-17) ── */
  const ot = readSource('scripts/SR3EOpenTest.js');
  const meta = readSource('scripts/SR3EMetamagic.js');
  const chase = readSource('scripts/SR3EVehicleChase.js');
  t.ok('the sheet card uses the shared 🍀 markup', /karmaHtml\(actor, \{ kind: 'sheet'/.test(ot));
  t.ok('the adept Centering Open Test offers the same button', /karmaHtml\(actor, \{ kind: 'centering'/.test(meta));
  t.ok('the Driver Points result offers the same button', /karmaHtml\(driver, \{ kind: 'chase'/.test(chase));
  t.ok('a Driver Points card still being exploded offers none (only the finished result)', /pending\s*\?[\s\S]{0,600}sr-explode-action[\s\S]{0,400}:\s*`[\s\S]{0,300}karmaHtml/.test(chase));
  t.ok('the click routes a chase re-roll to the chase', /kind === 'chase'\) return game\.sr3e\.SR3EVehicleChase\.postKarmaReroll/.test(ot));
  t.ok('the click routes a Centering re-roll to its card', /kind === 'centering'\) return game\.sr3e\.SR3EMetamagic\.postCenteringRoll/.test(ot));
  t.ok('a chase re-roll checks the chase window BEFORE spending', /kind === 'chase' && !game\.sr3e\.SR3EVehicleChase\?\.instance\?\.rendered[\s\S]{0,200}return false;[\s\S]{0,300}spendKarmaPool/.test(ot));
  t.ok('the price is the batch price', /KarmaPool\.openTestRerollCost\(n\)/.test(ot));
  t.ok('one handler, decider-gated, for all three', /sr-opentest-reroll-btn[\s\S]{0,400}_isDecider\(p\)/.test(readSource('scripts/sr3e.js')));
  t.ok('the Centering test rolls through OpenTest.rollAll', /OpenTest\.rollAll\(total\)/.test(meta));
}
