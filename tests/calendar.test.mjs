/**
 * 📅 The world calendar (TODO 318) and 💴 upkeep (TODO 190) — the design the maintainer confirmed 2026-12-04
 * (grilled in three rounds). Lifestyles monthly, SR3 p.239-240; missed payments p.240; DocWagon yearly, p.303-304.
 */
import { Calendar, DAY, HOUR } from '../scripts/data/calendar.mjs';
import { Upkeep, LIFESTYLES, DOCWAGON } from '../scripts/data/upkeep.mjs';
import { readFileSync } from 'node:fs';

export const name = 'calendar';

export async function run(t) {
  const src = f => readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');

  /* ── the clock: worldTime 0 is 1 Jan 2060 ── */
  t.is('worldTime 0 is 1 Jan 2060', Calendar.format(0), '1 Jan 2060');
  t.is('with the time', Calendar.format(9 * HOUR, { time: true }), '1 Jan 2060, 09:00');
  t.is('a date round-trips', Calendar.format(Calendar.fromDate('2061-03-14')), '14 Mar 2061');
  t.is('Set date takes a datetime-local value', Calendar.fromDate('2060-01-02T06:30'), DAY + 6.5 * HOUR);
  t.ok('a bad date is NaN', Number.isNaN(Calendar.fromDate('next tuesday')));
  t.is('the input value', Calendar.isoInput(DAY), '2060-01-02T00:00');

  /* ── steps ── */
  t.is('+1 hour', Calendar.add(0, 'hour'), HOUR);
  t.is('+1 day', Calendar.add(0, 'day'), DAY);
  t.is('+1 week', Calendar.add(0, 'week'), 7 * DAY);
  t.is('+1 month is a calendar month (Jan has 31 days)', Calendar.add(0, 'month'), 31 * DAY);
  t.is('31 Jan + 1 month is the last day of Feb (2060 is a leap year)', Calendar.format(Calendar.add(Calendar.fromDate('2060-01-31'), 'month')), '29 Feb 2060');
  t.is('+1 year', Calendar.format(Calendar.add(Calendar.fromDate('2060-03-01'), 'year')), '1 Mar 2061');
  t.is('the tool offers hour, day, week, month', Calendar.STEPS.map(s => s.id).join(','), 'hour,day,week,month');

  /* ── durations the cards print ── */
  t.is('19 days', Calendar.parseDuration('19 days'), 19 * DAY);
  t.is('9.5 hours', Calendar.parseDuration('9.5 hours'), 9.5 * HOUR);
  t.is('formatHours output: 3 days 4 hours', Calendar.parseDuration('3 days 4 hours'), 3 * DAY + 4 * HOUR);
  t.is('a range stamps its LONG end (ruled 2026-12-04)', Calendar.parseDuration('2 – 20 days'), 20 * DAY);
  t.is('a range with units on both sides', Calendar.parseDuration('1 day – 3 days'), 3 * DAY);
  t.is('Combat Turns are 3 seconds (SR3 p.39); the bracket is ignored', Calendar.parseDuration('15 Combat Turns (45 seconds)'), 45);
  t.is('nothing readable → null', Calendar.parseDuration('—'), null);

  /* ── stamping and counting down ── */
  const w = Calendar.stamp({ id: 'a' }, 100, '2 days');
  t.is('stamped startedAt', w.startedAt, 100);
  t.is('stamped dueAt', w.dueAt, 100 + 2 * DAY);
  t.is('an unreadable time leaves dueAt null', Calendar.stamp({}, 0, '').dueAt, null);
  t.is('days left round UP', Calendar.daysLeft(3 * HOUR, 0), 1);
  t.is('2 days left', Calendar.daysLeft(2 * DAY, 0), 2);
  t.is('0 once due', Calendar.daysLeft(0, DAY), 0);
  t.is('unstamped has no count', Calendar.daysLeft(null, 0), null);
  t.ok('due exactly at dueAt', Calendar.isDue(DAY, DAY));
  t.ok('not due a second early', !Calendar.isDue(DAY, DAY - 1));
  t.ok('an unstamped wait is never due', !Calendar.isDue(null, 1e9));
  t.ok('the label counts days', /2 days left/.test(Calendar.dueLabel(2 * DAY, 0)));
  t.ok('the label says due now', /due now/.test(Calendar.dueLabel(0, 5)));
  const st = { orders: [{ id: 'o1', dueAt: DAY }, { id: 'o2', dueAt: 5 * DAY }, { id: 'o3' }], recoveries: [{ id: 'r1', dueAt: 2 * DAY }] };
  const due = Calendar.dueWaits(st, 2 * DAY);
  t.is('only the due order', due.orders.map(o => o.id).join(), 'o1');
  t.is('the due recovery', due.recoveries.map(r => r.id).join(), 'r1');

  /* ── upkeep: the book's prices ── */
  t.is('six lifestyles, p.239-240', LIFESTYLES.map(l => `${l.level}:${l.cost}`).join(),
    'Luxury:100000,High:10000,Middle:5000,Low:1000,Squatter:100,Street:0');
  t.is('four DocWagon contracts, p.304', DOCWAGON.map(l => `${l.level}:${l.cost}`).join(),
    'Basic:5000,Gold:25000,Platinum:50000,Super-Platinum:100000');
  t.is('lifestyles are monthly', Upkeep.preset('lifestyle', 'middle').period, 'month');
  t.is('DocWagon is yearly', Upkeep.preset('docwagon', 'gold').period, 'year');
  t.is('names', Upkeep.preset('docwagon', 'Gold').name, 'DocWagon Gold');

  /* ── gear names → rows ── */
  t.is('DocWagon Gold gear', Upkeep.fromName('DocWagon Gold')?.level, 'Gold');
  t.is('Super-Platinum is not read as Platinum', Upkeep.fromName('DocWagon™ Contract (Super-Platinum)')?.level, 'Super-Platinum');
  t.is('a lifestyle gear item', Upkeep.fromName('Middle Lifestyle (1 month)')?.kind, 'lifestyle');
  t.is('a DocWagon ambulance is not a contract', Upkeep.fromName('DocWagon CRT Ambulance'), null);
  t.is('one row per kind+level', Upkeep.untracked(['DocWagon Gold', 'DocWagon Gold', 'Low Lifestyle']).length, 2);
  t.is('already tracked is not offered', Upkeep.untracked(['DocWagon Gold'], [{ kind: 'docwagon', level: 'Gold' }]).length, 0);

  /* ── rows ── */
  const row = Upkeep.make({ ...Upkeep.preset('lifestyle', 'Middle'), id: 'x', now: 0 });
  t.is('a new row is paid until now + 1 month (ruled 2026-12-04)', row.paidUntil, 31 * DAY);
  t.is('a new DocWagon row runs a year', Upkeep.make({ ...Upkeep.preset('docwagon', 'Gold'), now: 0 }).paidUntil, 366 * DAY);
  t.ok('not due before', !Upkeep.isDue(row, 30 * DAY));
  t.ok('due at paidUntil', Upkeep.isDue(row, 31 * DAY));
  t.is('pay moves on one period from paidUntil, not from today', Calendar.format(Upkeep.pay(row).paidUntil), '1 Mar 2060');
  t.is('pay clears missed months', Upkeep.pay({ ...row, missed: 2 }).missed, 0);
  t.is('charge', Upkeep.charge(row, 8000).after, 3000);
  t.ok('short is warned', Upkeep.charge(row, 100).short);
  t.is('short stops at 0, never negative', Upkeep.charge(row, 100).after, 0);
  t.ok('an expired DocWagon says expired', Upkeep.status({ kind: 'docwagon', paidUntil: 0 }, DAY).expired);
  t.ok('a due lifestyle is not "expired"', !Upkeep.status({ kind: 'lifestyle', paidUntil: 0 }, DAY).expired);
  t.ok('a paid row counts days', /days left/.test(Upkeep.status(row, 0).label));

  /* ── missed payments · p.240 ── */
  const m1 = Upkeep.miss(row, 2);
  t.ok('first missed month: 2 > 1 → absorbed', m1.absorbed);
  t.is('the month passes anyway', m1.row.paidUntil, Upkeep.pay(row).paidUntil);
  t.is('missed counts up', m1.row.missed, 1);
  const m2 = Upkeep.miss({ ...row, missed: 1 }, 2);
  t.ok('second month in a row: 2 is NOT greater than 2 → trouble', !m2.absorbed);
  t.is('downgraded one level', m2.downgrade?.level, 'Low');
  t.is('owes one month of the FORMER lifestyle', m2.owes, 5000);
  t.is('absorbed owes nothing', m1.owes, 0);
  t.is('Street stays Street', Upkeep.downgrade({ kind: 'lifestyle', level: 'Street' })?.level, 'Street');
  t.is('DocWagon has no downgrade (p.303 gives no roll)', Upkeep.downgrade({ kind: 'docwagon', level: 'Gold' }), null);
  t.is('applying the offered downgrade', Upkeep.applyDowngrade(row, Upkeep.preset('lifestyle', 'Low')).cost, 1000);

  /* ── source-level: offer, never apply ── */
  const cal = src('SR3ECalendar.js'), up = src('SR3EUpkeep.js'), ord = src('SR3EOrders.js'), main = src('sr3e.js');
  t.ok('the clock is core worldTime', /game\.time\.advance/.test(cal) && /game\.time\?\.worldTime/.test(cal));
  t.ok('moving time forward offers what came due', /if \(next > before\) \{\s*await SR3ECalendar\.offerDue\(\)/.test(cal));
  t.ok('the due list waits for Confirm', /Leave them waiting/.test(cal) && /let picked = null/.test(cal));
  t.ok('orders and recoveries are stamped', (ord.match(/Calendar\.stamp\(/g) ?? []).length === 2);
  t.ok('the 📦 window counts days', /dueText\(o\)/.test(ord) && /dueText\(r\)/.test(ord));
  t.ok('the charge goes through the Ledger', /ledgerReason: `Upkeep:/.test(up));
  t.ok('a downgrade is confirmed, not applied', /downgrade\?/.test(up) && /if \(ok\)/.test(up));
  t.ok('the GM tools carry 📅', /sr3e-calendar-btn/.test(main));
  t.ok('new characters track carried upkeep', /Hooks\.on\('createActor'[\s\S]{0,200}trackCarried/.test(main));
  t.ok('the NullSheen importer tracks it too', /trackCarried/.test(readFileSync(new URL('../scripts/macros/import-sr3-character.js', import.meta.url), 'utf8')));
  t.ok('the Upkeep inputs stay out of the sheet form (no name=)', !/data-uk="[a-zA-Z]+"[^>]*\sname=/.test(up));
  t.ok('upkeep is a declared field', /upkeep:\s+new ArrayField\(new SchemaField/.test(src('data/ActorDataModels.js')));
}
