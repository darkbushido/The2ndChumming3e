/**
 * Healing takes time — record it, apply it when the time has passed · TODO 196 · SR3 pp.126-127.
 */
import { readFileSync } from 'node:fs';
import { HealingTime } from '../scripts/data/healing-time.mjs';

export const name = 'healing-time';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  t.eq('in session the record leads', HealingTime.offerOrder(true), ['record', 'now']);
  t.eq('in downtime the apply leads', HealingTime.offerOrder(false), ['now', 'record']);
  t.eq('both are always offered', HealingTime.offerOrder(false).length, 2);

  const L = HealingTime.labels('Lower the wound', '2 days 4 hours');
  t.ok('the record label names the time', /lands in 2 days 4 hours/.test(L.record));
  t.ok('the apply label says it skips the wait', /skip the wait/.test(L.now));

  t.is('a printed time becomes seconds', HealingTime.seconds('2 days 4 hours'), 2 * 86400 + 4 * 3600);
  t.is('a nonsense time has no seconds', HealingTime.seconds('whenever'), null);

  const recs = [
    { id: 'a', patientRef: 'P1', kind: 'lower', label: 'Lower', dueAt: 200 },
    { id: 'b', patientRef: 'P1', kind: 'eraseStun', label: 'Stun', dueAt: 100 },
    { id: 'c', patientRef: 'P2', kind: 'lower', label: 'Other', dueAt: 50 },
    { id: 'd', patientRef: 'P1', kind: 'lower', label: 'Undated', dueAt: null },
  ];
  t.eq('only this patient\'s', HealingTime.forPatient(recs, ['P1']).map(r => r.id), ['a', 'b', 'd']);
  t.eq('a token uuid counts too', HealingTime.forPatient(recs, ['x', 'P2']).map(r => r.id), ['c']);
  t.eq('a second Physical lowering overlaps', HealingTime.overlaps(recs, ['P1'], 'lower').map(r => r.id), ['a', 'd']);
  t.eq('a Stun record does not overlap a Physical one', HealingTime.overlaps(recs, ['P2'], 'eraseStun'), []);
  t.eq('the sheet lists soonest first, undated last', HealingTime.sheetLines(recs, ['P1'], 0).map(l => l.id), ['b', 'a', 'd']);
  t.is('a record past its time is due', HealingTime.sheetLines(recs, ['P1'], 150)[0].due, true);
  t.is('one not yet there is not', HealingTime.sheetLines(recs, ['P1'], 150)[1].due, false);
  t.ok('lands label reads "lands"', /^lands /.test(HealingTime.landsLabel({ dueAt: 86400 * 3 }, 0)));
  t.is('no date, no label', HealingTime.landsLabel({ dueAt: null }, 0), '');

  // source level
  const heal = read('scripts/SR3EHealing.js');
  t.ok('timed results offer both buttons', /HealingTime\.offerOrder/.test(heal) && /\.\.\.timed\(lower/.test(heal));
  const cal = read('scripts/SR3ECalendar.js');
  t.ok('core time controls offer what came due', /onWorldTime[\s\S]{0,400}offerDue/.test(cal));
  t.ok('the sheet shows what is recovering', /recoveringHtml/.test(read('scripts/sheets/SR3EActorSheet.js')));
  t.ok('a repeat record is warned', /HealingTime\.overlaps/.test(read('scripts/SR3EOrders.js')));
}
