/**
 * Magical groups: finding one, resources and dues, patrons, the generation tables · MitS pp.64-66 (TODO 389).
 */
import { readFileSync } from 'node:fs';
import { GroupFinding, GroupResources, GroupDues, GroupGenerator } from '../scripts/data/magic-group-resources.mjs';
import { MagicGroups } from '../scripts/data/magic-group.mjs';
import { Calendar } from '../scripts/data/calendar.mjs';

export const name = 'magic-group-resources';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
/** A roll function that hands back the scripted values in order (clamped to the die). */
const scripted = (...vals) => { let i = 0; return sides => Math.min(sides, vals[i++ % vals.length]); };

export async function run(t) {
  /* ── Finding a group (p.65) ─────────────────────────────────────────────────── */
  t.is('TN 12 less Magic', GroupFinding.tn({ magic: 5 }), 7);
  t.is('…less 1 per useful contact', GroupFinding.tn({ magic: 5, contacts: 3 }), 4);
  t.is('a mundane seeker gets no Magic modifier', GroupFinding.tn({ magic: 0, contacts: 2 }), 10);
  t.is('never under 2', GroupFinding.tn({ magic: 6, contacts: 20 }), 2);
  t.is('60 days ÷ 4 successes = 15 days', GroupFinding.search(4).days, 15);
  t.is('days round up', GroupFinding.search(7).days, 9);
  t.is('no successes wastes the 60 days', `${GroupFinding.search(0).found}/${GroupFinding.search(0).days}`, 'false/60');
  t.is('knowing a name cuts the base to 30', GroupFinding.search(3, { known: true }).days, 10);
  t.ok('the card says days wasted on a miss', /60 days wasted/.test(GroupFinding.text(GroupFinding.search(0))));

  /* ── Resources and dues (p.64) ──────────────────────────────────────────────── */
  t.is('six levels', GroupResources.LEVELS.map(l => l.key).join(), 'street,squatter,low,middle,high,luxury');
  t.is('level costs are the lifestyle costs', [100, 1000, 5000, 10000, 100000].map((_, i) => GroupResources.cost(['squatter', 'low', 'middle', 'high', 'luxury'][i])).join(), '100,1000,5000,10000,100000');
  t.is('the book’s example: High, 10 members, 1,000¥ each', GroupResources.shareOf('high', 10), 1000);
  t.is('dues round up to a whole nuyen', GroupResources.shareOf('low', 3), 334);
  t.is('Street costs nothing', GroupResources.shareOf('street', 4), 0);
  const g = (extra = {}) => MagicGroups.normalize({ id: 'g', members: Array.from({ length: 10 }, (_, i) => ({ ref: `m${i}` })), ...extra });
  t.is('a group’s dues come from its level and size', MagicGroups.duesOf(g({ level: 'high' })), 1000);
  t.is('the headcount includes members with no sheet', MagicGroups.duesOf(g({ level: 'high', others: 10 })), 500);
  t.is('a typed figure beats the level', MagicGroups.duesOf(g({ level: 'high', dues: 250 })), 250);
  t.is('a paying patron means no dues', MagicGroups.duesOf(g({ level: 'luxury', patron: { on: true, pays: true } })), 0);
  t.is('a patron that does not pay changes nothing', MagicGroups.duesOf(g({ level: 'high', patron: { on: true, pays: false } })), 1000);
  t.is('no level, no dues', MagicGroups.duesOf(g()), 0);
  t.is('a stored bad level reads as none', g({ level: 'palatial' }).level, '');
  t.is('library/lodge ratings as printed', ['squatter', 'low', 'middle', 'high', 'luxury'].map(k => GroupResources.ratingText(k) || '-').join(), '-,1D3+3,1D6+3,1D6+6,2D6+6');
  t.is('a rolled Luxury rating is 2D6+6', GroupResources.rollRating('luxury', scripted(4, 5)), 15);
  t.is('Street has no library', GroupResources.rollRating('street', scripted(3)), null);
  t.is('ritual-material discounts 0/10/25/50', ['low', 'middle', 'high', 'luxury'].map(k => GroupResources.ritualPrice(1000, k)).join(), '1000,900,750,500');
  t.ok('the card line names the level, rating and dues', /High resources · library\/lodge 1D6\+6 · materials −25% · dues 1,000¥/.test(GroupResources.summary(g({ level: 'high' }), 10)));

  /* ── Patrons (p.66 Resource table) ──────────────────────────────────────────── */
  t.is('highest D6 with a patron per level', ['street', 'squatter', 'low', 'middle', 'high', 'luxury'].map(k => GroupResources.patronMax(k)).join(), '0,0,1,1,2,4');
  t.ok('Low has a patron on a 1 only', GroupResources.hasPatron('low', 1) && !GroupResources.hasPatron('low', 2));
  t.ok('Luxury on 1-4', GroupResources.hasPatron('luxury', 4) && !GroupResources.hasPatron('luxury', 5));
  t.ok('Squatter never', !GroupResources.hasPatron('squatter', 1));
  t.is('Resource table: 2 Street, 3-4 Squatter, 5-6 Low, 7-8 Middle, 9-11 High, 12 Luxury',
    [2, 3, 4, 5, 6, 7, 8, 9, 11, 12].map(n => GroupResources.levelFor(n)).join(), 'street,squatter,squatter,low,low,middle,middle,high,high,luxury');
  t.is('a patron record defaults to paying', GroupResources.normalizePatron({ on: true }).pays, true);
  t.ok('the patron line lists what is owed', /Patron: Ares.*picks up.*owed: a favour/.test(GroupResources.patronText({ patron: GroupResources.normalizePatron({ on: true, name: 'Ares', services: 'a favour' }) })));

  /* ── Monthly dues, billed from the calendar ─────────────────────────────────── */
  const jan = Calendar.fromDate('2061-01-10');
  t.is('nothing is due before the date', GroupDues.monthsDue(jan, jan - 1), 0);
  t.is('one month due on the date', GroupDues.monthsDue(jan, jan), 1);
  t.is('three bills by the third bill date', GroupDues.monthsDue(jan, Calendar.fromDate('2061-03-10')), 3);
  t.is('no bill date, no bill', GroupDues.monthsDue(null, jan), 0);
  t.is('the next date moves on a calendar month', Calendar.format(GroupDues.advance(jan, 2)), '10 Mar 2061');
  const billed = MagicGroups.duesBill(g({ level: 'high', duesDueAt: jan }), Calendar.fromDate('2061-02-12'));
  t.is('the bill is the months × each', `${billed.months}/${billed.each}/${billed.total}`, '2/1000/2000');
  t.is('a group with no dues is never billed', MagicGroups.duesBill(g({ duesDueAt: jan }), jan + 99999999), null);
  t.is('a stored bill date survives normalizing', g({ duesDueAt: jan }).duesDueAt, jan);
  t.is('…and a missing one stays null', g({}).duesDueAt, null);

  /* ── The generation tables (p.66) ───────────────────────────────────────────── */
  t.is('size rows by 2D6', [2, 4, 6, 9, 12].map(n => GroupGenerator.sizeRow(n).text).join('|'), '2-4 (1D3+1)|2-7 (1D6+1)|8-13 (1D6+7)|12-22 (2D6+10)|10-60 (2D6×5)');
  t.is('1D3+1 with a 3 on the die is 4', GroupGenerator.rollSize(2, scripted(3)), 4);
  t.is('1D6+7 with a 6 is 13', GroupGenerator.rollSize(7, scripted(6)), 13);
  t.is('2D6+10 with 4 and 5 is 19', GroupGenerator.rollSize(10, scripted(4, 5)), 19);
  t.is('2D6×5 with 4 and 5 is 45', GroupGenerator.rollSize(12, scripted(4, 5)), 45);
  t.is('restrictions: 2 none, 3-4 biological, 5-6 moral, 7-8 tradition, 9-10 social',
    [2, 3, 5, 7, 9].map(n => GroupGenerator.restrictions(n, scripted(1)).join()).join('|'), '|biological|moral|tradition|social');
  t.is('11-12 two distinct restrictions', new Set(GroupGenerator.restrictions(11, scripted(1, 1))).size, 2);
  const dedicatedBelief = GroupGenerator.STRICTURES.belief.dedicated, conspOath = GroupGenerator.STRICTURES.oath.conspiratorial;
  t.ok('Always: Dedicated belief and Conspiratorial oath', dedicatedBelief === 6 && conspOath === 6);
  t.ok('an Always stricture needs no roll', GroupGenerator.has('belief', 'dedicated', 6) && GroupGenerator.has('oath', 'conspiratorial', 6));
  t.ok('Initiatory belief is on a 1 only', GroupGenerator.has('belief', 'initiatory', 1) && !GroupGenerator.has('belief', 'initiatory', 2));
  t.ok('Dedicated geasa 1-3', GroupGenerator.has('geas', 'dedicated', 3) && !GroupGenerator.has('geas', 'dedicated', 4));
  t.ok('Initiatory geasa 1-5', GroupGenerator.has('geas', 'initiatory', 5));
  t.ok('Conspiratorial secrecy 1-5 but Dedicated 1-3', GroupGenerator.has('secrecy', 'conspiratorial', 5) && !GroupGenerator.has('secrecy', 'dedicated', 4));
  t.is('thirteen rows in the table, matching the 13 strictures', Object.keys(GroupGenerator.STRICTURES).sort().join(), MagicGroups.STRICTURES.map(s => s.key).sort().join());
  // D6 for the maximum is 1 → one stricture drawn; a Dedicated group's Always belief already fills it.
  const only = GroupGenerator.rollStrictures('dedicated', scripted(1));
  t.is('Dedicated: the Always belief fills a one-stricture limit', only.strictures.join(), 'belief');
  // Conspiratorial, limit 2: oath is Always; one more drawn (first of the pool = attendance) then rolled with a 1 → kept.
  const consp = GroupGenerator.rollStrictures('conspiratorial', scripted(2, 1, 1));
  t.is('Conspiratorial: oath plus one drawn and kept', consp.strictures.join(), 'oath,attendance');
  const missed = GroupGenerator.rollStrictures('initiatory', scripted(2, 1, 1, 6, 6));
  t.is('a drawn stricture that rolls above its range is dropped', missed.strictures.length, 0);
  t.is('…though it was drawn', missed.drawn.length, 2);
  const whole = GroupGenerator.generate('conspiratorial', () => 12, scripted(1));
  t.is('a whole group: Luxury with a patron on a 1', `${whole.level}/${whole.patron}/${whole.size}`, 'luxury/true/10');
  t.ok('Street makes no patron roll', GroupGenerator.generate('initiatory', () => 2, scripted(1)).patronRoll === 0);
  t.ok('the notes say what was rolled', /Rolled \(MitS p\.66\).*resources Luxury, patron D6 1 \(yes\)/.test(GroupGenerator.notes(whole)));

  /* ── Wiring (source checks) ─────────────────────────────────────────────────── */
  const ui = read('scripts/SR3EMagicGroups.js');
  const cal = read('scripts/SR3ECalendar.js');
  const init = read('scripts/SR3EInitiation.js');
  t.ok('the window offers Find and Random', /data-act="find"/.test(ui) && /data-act="random"/.test(ui) && /act === 'find'\) return findGroup/.test(ui));
  t.ok('finding posts a card and writes nothing', /export async function findGroup[\s\S]*?GroupFinding\.search[\s\S]*?await say\(/.test(ui) && !/findGroup[\s\S]{0,4000}saveOne/.test(ui.slice(ui.indexOf('export async function findGroup'), ui.indexOf('/* ── A random group')))); 
  t.ok('a random group opens in Edit, unsaved', /editGroup\(draft, \{ draft: true \}\)/.test(ui));
  t.ok('joining charges the computed dues and starts the bill date', /MagicGroups\.duesOf\(fresh\)/.test(ui) && /GroupDues\.start\(/.test(ui));
  t.ok('the calendar offers the dues beside orders and upkeep', /dueDues\?\.\(now\)/.test(cal) && /kind === 'groupdues'/.test(cal) && /billDues\(groupId, ids, now\)/.test(cal));
  t.ok('billing goes through the ledger', /async function charge[\s\S]*ledgerReason/.test(ui) && /billDues[\s\S]*?await charge\(/.test(ui));
  t.ok('the Magic tab shows the level and patron', /GroupResources\.label\(g\.level\)/.test(init) && /g\.patron\.on/.test(init));
  t.ok('the groups statics are reachable from game.sr3e', /static dueDues = dueDues/.test(ui) && /static billDues = billDues/.test(ui));
}
