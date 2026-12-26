/** Random Security Sheaf and Nasty Surprises · Matrix sourcebook pp.113-116 · TODO 441. */
import * as S from '../scripts/data/orthodox-sheaf-tables.mjs';
import { readSource as read } from './helpers/source.mjs';

export const name = 'orthodox-sheaf-tables';

const faces = (...list) => { let i = 0; return () => (list[Math.min(i++, list.length - 1)] - 1) / 6; };
const seeded = seed => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export async function run(t) {
  const T = S.OrthodoxSheafTables;
  // Alert Table (p.115)
  const col = level => [1, 3, 4, 5, 6, 7, 8, 12].map(n => T.alertResult(level, n));
  t.eq('no alert', col('none'), ['reactiveWhite', 'reactiveWhite', 'proactiveWhite', 'proactiveWhite', 'reactiveGray', 'reactiveGray', 'passive', 'passive']);
  t.eq('passive alert', col('passive'), ['proactiveWhite', 'proactiveWhite', 'reactiveGray', 'reactiveGray', 'proactiveGray', 'proactiveGray', 'active', 'active']);
  t.eq('active alert', col('active'), ['proactiveGray', 'proactiveGray', 'proactiveWhite', 'proactiveWhite', 'black', 'black', 'shutdown', 'shutdown']);

  // IC tables (p.115)
  const names = (rows, list) => list.map(n => rows.find(([top]) => n <= top)[1]);
  t.eq('reactive white 1D6', names(S.IC_TABLES.reactiveWhite.rows, [1, 2, 3, 5, 6]), ['Probe', 'Probe', 'Trace', 'Trace', 'Tar Baby']);
  t.eq('proactive white 2D6', names(S.IC_TABLES.proactiveWhite.rows, [2, 5, 6, 8, 9, 11, 12]), ['Crippler', 'Crippler', 'Killer', 'Killer', 'Scout', 'Scout', 'Construct']);
  t.eq('reactive gray 1D6', names(S.IC_TABLES.reactiveGray.rows, [1, 2, 3, 4, 5, 6]), ['Tar Pit', 'Tar Pit', 'Trace*', 'Probe*', 'Scout*', 'Construct']);
  t.eq('proactive gray 2D6', names(S.IC_TABLES.proactiveGray.rows, [2, 5, 6, 8, 9, 11, 12]), ['Ripper', 'Ripper', 'Blaster', 'Blaster', 'Sparky', 'Sparky', 'Construct']);
  t.eq('black 2D6', names(S.IC_TABLES.black.rows, [4, 5, 7, 8, 10, 11, 12]), ['Psychotropic Black IC', 'Black IC (Lethal)', 'Black IC (Lethal)', 'Black IC (Non-lethal)', 'Black IC (Non-lethal)', 'Cerebropathic Black IC', 'Construct']);
  t.eq('crippler targets', names(S.CRIPPLER_TARGETS, [1, 2, 3, 4, 5, 6]), ['Bod', 'Bod', 'Evasion', 'Masking', 'Masking', 'Sensor']);
  t.eq('psychotropic effects', names(S.PSYCHOTROPIC, [1, 2, 3, 4, 5, 6]), ['cyberphobia', 'cyberphobia', 'frenzy', 'Judas', 'positive conditioning', 'positive conditioning']);
  t.eq('trap IC 2D6', names(S.TRAP_TABLE, [2, 3, 5, 6, 8, 9, 11, 12]), ['bomb', 'Blaster', 'Blaster', 'Killer', 'Killer', 'Sparky', 'Sparky', 'black']);
  t.eq('reactive options 2D6', names(S.REACTIVE_OPTIONS, [2, 4, 5, 6, 7, 8, 9, 10, 12]), ['shield', 'shield', 'armor', 'none', 'none', 'trap', 'armor', 'shift', 'shift']);
  t.eq('proactive options 2D6', names(S.PROACTIVE_OPTIONS, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), ['party', 'party', 'expertOffense', 'shifting', 'cascading', 'none', 'armor', 'shielding', 'expertDefense', 'trap', 'twice']);
  t.eq('Nasty Surprises 2D6', names(S.NASTY_SURPRISES, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), ['Semi-autonomous knowbot', 'Teleporting SAN', 'Vanishing SAN', 'Bouncer host', 'Data bomb', 'Scramble IC', 'Security decker(s)', 'Worm', 'Chokepoint', 'Trap door', 'Virtual host']);

  // IC Rating Table (p.116)
  const rating = (sv, a, b) => T.icRating(sv, faces(a, b));
  const column = sv => [rating(sv, 1, 1), rating(sv, 3, 3), rating(sv, 5, 4), rating(sv, 6, 6)];
  t.eq('Security Value 4 or lower', column(4), [4, 5, 6, 7]);
  t.eq('Security Value 5-7', column(7), [5, 7, 9, 10]);
  t.eq('Security Value 8-10', column(8), [6, 8, 10, 12]);
  t.eq('Security Value 11+', column(11), [8, 10, 11, 12]);
  t.eq('the column edges', [4, 5, 7, 8, 10, 11].map(S.ratingColumn), [0, 1, 1, 2, 2, 3]);

  // Options: "roll twice" drops a second 12 and a repeat
  t.eq('two 12s after a 12 leave nothing', T.rollOptions(false, 7, faces(6, 6, 6, 6, 6, 6)), { notes: [], traps: [], party: false });
  t.eq('a repeated option is listed once', T.rollOptions(false, 7, faces(6, 6, 4, 4, 4, 4)).notes, ['Armor']);
  t.eq('expert modifiers roll 1D6 ÷ 2', T.rollOptions(false, 7, faces(2, 2, 5)).notes, ['Expert Offense 3']);

  // Construct: ratings add to core × 2 exactly
  let exact = true, atLeastTwo = true;
  const rng = seeded(7);
  for (let i = 0; i < 200; i++) {
    const c = T.construct(['none', 'passive', 'active'][i % 3], 4 + (i % 9), rng);
    if (c.members.reduce((a, m) => a + m.rating, 0) !== c.core * 2) exact = false;
    if (c.members.length < 2 || c.members.some(m => m.rating < 1 || m.construct)) atLeastTwo = false;
  }
  t.ok('a construct\'s IC ratings total the frame core × 2', exact);
  t.ok('…with two or more IC, none itself a construct', atLeastTwo);

  // Whole sheaves
  for (const code of ['Blue', 'Green', 'Orange', 'Red']) {
    const rows = T.generate({ code, securityValue: 7, rng: seeded(11) });
    const events = rows.map(r => r.event);
    t.ok(`${code}: ends at its only Shutdown`, events.at(-1) === 'Shutdown' && events.filter(e => e === 'Shutdown').length === 1);
    t.ok(`${code}: tallies rise`, rows.every((r, i) => i === 0 || r.tally > rows[i - 1].tally));
    const passive = events.findIndex(e => e.startsWith('Passive Alert')), active = events.findIndex(e => e.startsWith('Active Alert'));
    t.ok(`${code}: passive comes before active`, passive >= 0 && active > passive);
    const alone = code === 'Blue' || code === 'Green';
    t.ok(`${code}: an alert step is ${alone ? 'the alert alone' : 'the alert and an IC'}`,
      alone ? events[passive] === 'Passive Alert' && events[active] === 'Active Alert' : /^Passive Alert, .+-\d/.test(events[passive]) && /^Active Alert, .+-\d/.test(events[active]));
  }
  // The die bonus: with every die a 1 the sheaf still climbs, one step per point of bonus
  const low = T.generate({ code: 'Blue', securityValue: 5, rng: () => 0 });
  t.eq('all ones: seven steps, then the alert', low.findIndex(r => r.event === 'Passive Alert'), 7);
  t.eq('…the count starts again at the new level', low.findIndex(r => r.event === 'Active Alert'), 15);
  t.eq('…and again before Shutdown', [low.length, low.at(-1).event], [24, 'Shutdown']);

  t.eq('added steps count on from the last', T.appendSteps([{ tally: 9, event: 'a' }], [{ tally: 3, event: 'b' }]), [{ tally: 9, event: 'a' }, { tally: 12, event: 'b' }]);

  t.eq('a data bomb surprise says what it guards', T.nastySurprise(7, faces(3, 3, 5, 1)).text, 'Pavlov data bomb guarding a file');
  t.eq('a scramble surprise names a subsystem', T.nastySurprise(7, faces(3, 4, 5)).text, 'Scramble IC guarding the Slave subsystem');
  t.eq('a worm surprise is rated 1D6 + 3', T.nastySurprise(7, faces(4, 5, 1, 1, 6)).text, 'Crashworm-9');

  const steps = [{ tally: 12, event: 'c' }, { tally: 4, event: 'a' }, { tally: 7, event: 'b' }, { step: 1, label: 'TS 1' }];
  t.eq('the steps passed: above the old tally, up to the new', T.crossedSteps(steps, 4, 12).map(s => s.event), ['b', 'c']);
  t.eq('a falling tally passes nothing', T.crossedSteps(steps, 12, 3), []);
  t.eq('what a step calls for', ['Passive Alert, Killer-7', 'Active Alert', 'Shutdown', 'Probe-5'].map(T.stepOffers),
    [{ shutdown: false, alert: 'passive' }, { shutdown: false, alert: 'active' }, { shutdown: true, alert: null }, { shutdown: false, alert: null }]);

  // Wiring
  const fx = read('scripts/SR3EOrthoHost.js'), main = read('scripts/sr3e.js'), sheet = read('scripts/sheets/SR3EHostSheetOrthodox.js');
  t.ok('the tally prompt records the old value and runs on the active GM, Orthodox only',
    /sr3eOrthoTallyBefore = actor\.system\.orthodoxRunState/.test(fx) && /activeGM\?\.id !== game\.user\.id \|\| ruleset\(\) !== 'orthodox'\) return;\n\s+await SR3EOrthoHost\.promptSteps/.test(fx));
  t.ok('the prompt goes to the GM only', /static async promptSteps[\s\S]*?SR3EOrthoHost\.whisper\(/.test(fx));
  t.ok('its buttons are GM-gated in sr3e.js', ['alert', 'shutdown'].every(k => new RegExp(`'sr-sheaf-${k}-btn',\\s+\\(\\) => game\\.user\\.isGM`).test(main)));
  t.ok('the alert reaches the deckers, whose own level raises System Test TNs', /'system\.orthodoxRunState\.alertLevel': pl\.level/.test(fx));
  t.ok('the sheet opens both windows', /randomSheaf:\s+SR3EHostSheetOrthodox\._onRandomSheaf/.test(sheet) && /nastySurprise:\s+SR3EHostSheetOrthodox\._onNastySurprise/.test(sheet));
}
