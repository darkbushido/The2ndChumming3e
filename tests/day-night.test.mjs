/**
 * The calendar drives astral projection and sunrise/sunset · SR3 p.173, p.186. TODO 387.
 */
import { readFileSync } from 'node:fs';
import { readSource } from './helpers/source.mjs';
import { DayNight } from '../scripts/data/day-night.mjs';
import { AstralProjection } from '../scripts/data/astral-projection.mjs';
import { HOUR, DAY } from '../scripts/data/calendar.mjs';

export const name = 'day-night';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  /* ── Sunrise and sunset ─────────────────────────────────────────────────────── */
  t.is('defaults are 06:00 and 18:00', `${DayNight.hours().sunrise}/${DayNight.hours().sunset}`, '6/18');
  t.is('the GM’s times are kept', `${DayNight.hours(5.5, 20).sunrise}/${DayNight.hours(5.5, 20).sunset}`, '5.5/20');
  t.is('a bad time falls back', DayNight.hours('x', 99).sunrise + DayNight.hours('x', 99).sunset, 24);
  t.is('equal times fall back', `${DayNight.hours(7, 7).sunrise}/${DayNight.hours(7, 7).sunset}`, '6/18');
  t.is('the clock reads 05:30', DayNight.clock(5.5), '05:30');

  const noon = 12 * HOUR;
  let c = DayNight.crossings(noon, noon + 4 * HOUR);
  t.ok('noon to 16:00 passes nothing', !c.any);
  c = DayNight.crossings(noon, 19 * HOUR);
  t.is('noon to 19:00 passes the sunset only', `${c.sunrise.count}/${c.sunset.count}/${c.lastKind}`, '0/1/sunset');
  t.is('the sunset is stamped at 18:00', c.lastAt, 18 * HOUR);
  c = DayNight.crossings(19 * HOUR, DAY + 7 * HOUR);
  t.is('19:00 to 07:00 next day passes the sunrise', `${c.sunrise.count}/${c.sunset.count}/${c.lastKind}`, '1/0/sunrise');
  t.is('exactly at the sunrise counts (arrival)', DayNight.crossings(0, 6 * HOUR).sunrise.count, 1);
  t.is('leaving from the sunrise instant does not count again', DayNight.crossings(6 * HOUR, 7 * HOUR).sunrise.count, 0);
  c = DayNight.crossings(0, 3 * DAY);
  t.is('three days pass three of each', `${c.sunrise.count}/${c.sunset.count}`, '3/3');
  t.is('a GM-set sunset moves it', DayNight.crossings(17 * HOUR, 19 * HOUR, { sunset: 17.5 }).sunset.count, 1);
  t.is('moving the clock back passes none', DayNight.crossings(DAY, 0).any, false);
  t.is('a long jump is counted, not looped', DayNight.crossings(0, 3650 * DAY).sunset.count, 3650);
  t.is('the line for one passed', DayNight.crossingText(DayNight.crossings(noon, 19 * HOUR)), 'a sunset');
  t.is('the line for several', DayNight.crossingText(DayNight.crossings(0, 3 * DAY)), '3 sunrises and 3 sunsets');
  t.ok('daylight at noon, not at midnight', DayNight.isDaylight(noon) && !DayNight.isDaylight(0));
  t.is('whole hours: 90 minutes is one hour', DayNight.wholeHours(0, 90 * 60), 1);

  /* ── Hours projected (p.173) ────────────────────────────────────────────────── */
  const A = AstralProjection.hoursToAdd;
  t.is('stamped: 3 h 40 min since leaving is 3 hours', A({ hours: 0, since: 0, now: 3 * HOUR + 2400, advance: 3 * HOUR + 2400 }), 3);
  t.is('stamped: the part hour carries to the next advance', A({ hours: 3, since: 0, now: 4 * HOUR + 600, advance: 30 * 60 }), 1);
  t.is('stamped: hours the GM typed in are not counted twice', A({ hours: 5, since: 0, now: 3 * HOUR, advance: 3 * HOUR }), 0);
  t.is('unstamped: the whole hours of the advance', A({ hours: 2, since: null, now: 9 * HOUR, advance: 2 * HOUR + 1800 }), 2);
  t.is('a stamp of world time 0 is a stamp', A({ hours: 0, since: 0, now: 2 * HOUR, advance: 9 * HOUR }), 2);
  t.is('a short advance adds nothing', A({ hours: 0, since: null, now: 0, advance: 59 * 60 }), 0);

  /* ── Wiring (source checks) ─────────────────────────────────────────────────── */
  const ui = readSource('scripts/SR3EAstralDomains.js');
  const cal = read('scripts/SR3ECalendar.js');
  const main = read('scripts/sr3e.js');
  const models = read('scripts/data/ActorDataModels.js');
  t.ok('setTime offers the astral list after the due list', /offerDue\(\);[\s\S]{0,200}offerClock\?\.\(before, next\)/.test(cal));
  t.ok('core time controls offer it too, from the active GM only', /onWorldTime[\s\S]{0,300}activeGM\?\.id !== game\.user\.id/.test(cal));
  t.ok('the hook skips a move the tool made', /SR3ECalendar\.moving \|\|/.test(cal) && /updateWorldTime', \(worldTime, delta\)/.test(main));
  t.is('both actor models hold the leave stamp', models.match(/astralSince:/g)?.length, 2);
  t.ok('leaving stamps the world time, returning clears it', /astralSince = change === 'leave' \? \(game\.time\?\.worldTime \?\? 0\) : null/.test(ui));
  t.ok('sunrise and sunset are world settings', /'sunriseHour'[\s\S]{0,600}'sunsetHour'/.test(main) && /game\.settings\.get\(SYS, 'sunriseHour'\)/.test(ui));
  t.ok('the offer ends in a Confirm / Leave dialog', /Leave as it is/.test(ui) && /pick\.hours/.test(ui));
  t.ok('the Essence Attribute is still never written', !/system\.attributes\.essence/.test(ui));
  t.ok('the 🌅 tool shares the departure code', /departSpirits\(spirits\.filter/.test(ui));
  // Seen live on 14.371 (2026-12-28): the tokens were deleted before the dismissal, which then failed on the combat row Foundry
  // was clearing, and the card named a spirit that had stayed.
  const depart = ui.slice(ui.indexOf('static async departSpirits'), ui.indexOf('static async departSpirits') + 900);
  t.ok('departing leaves the tokens to the dismissal', !/deleteEmbeddedDocuments/.test(depart));
  t.ok('the card names only the spirits that left', /if \(await game\.sr3e\.SR3ESpiritSummoning\.dismissSpirit\(spirit\)\) names\.push/.test(depart));
}
