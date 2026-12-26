/** Orthodox host shutdown · Matrix sourcebook p.112 · TODO 441. */
import { OrthodoxShutdown as SD } from '../scripts/data/orthodox-shutdown.mjs';
import { readSource as read } from './helpers/source.mjs';

export const name = 'orthodox-shutdown';

/** An rng that hands out the listed die faces in order, then repeats the last. */
const faces = (...list) => { let i = 0; return () => (list[Math.min(i++, list.length - 1)] - 1) / 6; };

export async function run(t) {
  t.eq('SV 7 rolls 4 dice (7 ÷ 2 rounded up) and adds them', SD.rollTotal(7, faces(2, 3, 4, 5)), { dice: 4, rolls: [2, 3, 4, 5], total: 14 });
  t.eq('SV 8 rolls 4 dice', SD.rollTotal(8, faces(6)).total, 24);
  t.eq('a host with no Security Value still rolls one die', SD.rollTotal(0, faces(3)).dice, 1);
  t.eq('the final warning is 1D6 ÷ 2 rounded up', [1, 2, 3, 4, 5, 6].map(f => SD.rollWarning(faces(f))), [1, 1, 2, 2, 3, 3]);

  let s = SD.start({ total: 4, warnAt: 2 });
  t.eq('a new sequence', s, { total: 4, warnAt: 2, elapsed: 0, warned: false, down: false, aware: [] });
  let step = SD.endTurn(s);
  t.eq('end of turn 1: tests against the 3 turns left', [step.event, step.remaining], ['tests', 3]);
  step = SD.endTurn(step.state);
  t.eq('2 turns left is the final warning', [step.event, step.remaining, step.state.warned], ['warning', 2, true]);
  step = SD.endTurn(step.state);
  t.eq('after the warning there is nothing to roll', [step.event, step.remaining], ['quiet', 1]);
  step = SD.endTurn(step.state);
  t.eq('the end of the last turn shuts the host down', [step.event, step.state.down, step.remaining], ['down', true, 0]);
  t.eq('and a shut host does not count further', SD.endTurn(step.state).state.elapsed, 4);
  t.eq('a shutdown no longer than the warning roll warns at once', SD.start({ total: 2, warnAt: 3 }).warned, true);

  t.eq('the Sensor Test TN is the turns left', SD.testTN(5, 0), 5);
  t.eq('…never below 2', SD.testTN(1, 0), 2);
  t.eq('…plus the icon Condition Monitor penalty', SD.testTN(5, 2), 7);
  t.eq('sixes are rolled again toward a high TN', SD.sensorTest(2, 8, faces(6, 2, 3)), { dice: [8, 3], successes: 1 });
  t.eq('no Sensor, no dice, no success', SD.sensorTest(0, 2), { dice: [], successes: 0 });
  t.eq('an aware decker is not tested again', SD.unaware(SD.addAware(s, ['a']), ['a', 'b']), ['b']);

  // Wiring
  const fx = read('scripts/SR3EOrthoHost.js'), sheet = read('scripts/sheets/SR3EHostSheetOrthodox.js'), main = read('scripts/sr3e.js');
  t.ok('the dump reuses the Orthodox dump shock card (SR3 p.227)', /_postOrthoDumpshock\(host\?\.system\?\.orthodoxSecurityCode/.test(fx));
  t.ok('a stale turn button counts nothing', /pl\.turn !== before\.elapsed/.test(fx));
  t.ok('the secret tests go to the GM only', /static async statusCard[\s\S]{0,200}SR3EOrthoHost\.whisper\(/.test(fx) && /whisperGM/.test(fx));
  t.ok('all three shutdown buttons are GM-gated in sr3e.js', ['turn', 'tell', 'dump'].every(k => new RegExp(`'sr-shutdown-${k}-btn',\\s+\\(\\) => game\\.user\\.isGM`).test(main)));
  t.ok('the sheet shows the panel and offers the countdown from the Shutdown alert',
    /SR3EOrthoHost\.shutdownPanel\(/.test(sheet) && /level === 'shutdown'[\s\S]{0,120}openShutdownDialog/.test(sheet));
  t.ok('the round reminder is registered and Orthodox-only', /SR3EOrthoHost\.registerHooks\(\)/.test(main) && /ruleset\(\) !== 'orthodox'/.test(fx));
}
