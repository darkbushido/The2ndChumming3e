/**
 * Conjuring in time · SR3 pp.186-188 (TODO 421): the hours of the summoning ritual, calling and standing by, the idle
 * service every 24 hours, an uncontrolled elemental. Rules are pure; the flow is checked at source level.
 */
import { readFileSync } from 'node:fs';

const { ConjuringCalls: C } = await import('../scripts/data/conjuring-calls.mjs');

export const name = 'conjuring-calls';

export async function run(t) {
  /* ── The summoning ritual: Force hours, the test at the end, an interruption fails it (p.186) ── */
  const r = C.ritual({ force: 5, hoursDone: 2 });
  t.is('it takes Force hours', r.hours, 5);
  t.is('hours left count down', r.hoursLeft, 3);
  t.ok('the Conjuring Test waits for the last hour', !r.testNow && !r.complete);
  t.ok('after the last hour the test is made', C.ritual({ force: 5, hoursDone: 5 }).testNow);
  t.ok('more hours than the ritual needs do not run it over', C.ritual({ force: 5, hoursDone: 9 }).hoursLeft === 0);
  const broken = C.ritual({ force: 5, hoursDone: 4, interrupted: true });
  t.ok('an interrupted ritual fails by itself, with no test', broken.fails && !broken.testNow && !broken.complete);
  t.ok('Drain is owed whether it ran or broke', broken.drain && C.ritual({ force: 5, hoursDone: 5 }).drain);

  /* ── Calling (pp.186-187) ───────────────────────────────────────────────────── */
  const el = C.call('elemental'), na = C.call('nature');
  t.ok('an elemental is called with an Exclusive Complex Action', el.cost === 'complex' && el.exclusive && el.action === 'callElemental');
  t.ok('a nature spirit on stand-by takes a Simple Action, not Exclusive', na.cost === 'simple' && !na.exclusive);
  t.ok('elementals of one element may answer one call', C.callTogether(['fire', 'Fire']) && !C.callTogether(['fire', 'air']) && !C.callTogether([]));

  /* ── The clock and the idle service (p.187) ─────────────────────────────────── */
  t.is('seconds become hours', C.hoursBetween(0, 7200), 2);
  t.is('never negative', C.hoursBetween(100, 0), 0);
  t.is('one extra service per full 24 hours present', C.idleDue(23) + '/' + C.idleDue(24) + '/' + C.idleDue(49), '0/1/2');
  t.is('what was already charged is not charged twice', C.idleDue(49, 1), 1);
  t.is('services never go below 0', C.afterIdle(1, 3) + '/' + C.afterIdle(4, 1), '0/3');

  /* ── An uncontrolled elemental (p.186) ──────────────────────────────────────── */
  t.ok('uncontrolled only when present and its master is down', C.uncontrolled({ present: true, masterDown: true })
    && !C.uncontrolled({ present: false, masterDown: true }) && !C.uncontrolled({ present: true, masterDown: false }));
  t.is('a Force (6) Test', JSON.stringify(C.uncontrolledTest(5)), JSON.stringify({ dice: 5, tn: 6 }));
  t.is('one success: it flees', C.uncontrolledOutcome(1), 'flees');
  t.is('none: it attacks its master', C.uncontrolledOutcome(0), 'attacks');
  t.is('none and the master dead: a rampage', C.uncontrolledOutcome(0, true), 'rampage');
  t.ok('a vanished elemental is called again at full Force', C.recall({ vanished: true, force: 6 }).needsCall && C.recall({ vanished: true, force: 6 }).force === 6);

  /* ── The flow, at source level ──────────────────────────────────────────────── */
  const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
  const conj = read('../scripts/SR3EConjuring.js'), summon = read('../scripts/documents/SR3ESpiritSummoning.js');
  const main = read('../scripts/sr3e.js'), actor = read('../scripts/documents/SR3EActor.js'), sheet = read('../scripts/sheets/SR3EActorSheet.js');
  const econ = read('../scripts/data/action-economy.mjs');
  t.ok('calling charges the right action', /charge\(conjurer, act\.action/.test(conj) && /callElemental:\s+\{ cost: 'complex'/.test(econ) && /callNatureSpirit:\s+\{ cost: 'simple'/.test(econ));
  t.ok('standing by offers the extra services, never takes them', /btn\('chargeIdle'/.test(conj) && !/idleCharged.*await s\.actor\.setFlag\(FLAG, 'services'/.test(conj));
  t.ok('the uncontrolled test goes through rollThen and its follow-up is registered', /rollThen\(sp,/.test(conj) && /conjUncontrolled:\s+\['SR3EConjuring', 'uncontrolledRolled'\]/.test(actor));
  t.ok('a fled elemental is removed by a click, not by the roll', /btn\('dismiss'/.test(conj) && !/uncontrolledRolled[^]{0,900}dismissSpirit/.test(conj));
  t.ok('the card buttons are permission-gated', /sr-conj-btn[^]{0,400}_mineId\(pl\.who\)/.test(main));
  t.ok('a fallen master is offered the test once per fall', /masterDown\(actor/.test(main) && /masterDownOffered/.test(conj));
  t.ok('the interrupted ritual skips the roll and keeps the Drain', /result\.interrupted/.test(summon) && /SR3EConjuring\.interrupted|game\.sr3e\.SR3EConjuring\.interrupted/.test(summon) && /Resist Drain/.test(conj));
  t.ok('a summoned elemental is present and clocked', /present: true, calledAt: game\.time\.worldTime/.test(summon));
  t.ok('Aid Sorcery at 0 marks the spirit vanished', /setFlag\(FLAG, 'vanished', true\)/.test(conj));
  t.ok('the sheet wires Call, Stand by and Uncontrolled', /spiritCall:/.test(sheet) && /spiritStandBy:/.test(sheet) && /spiritUncontrolled:/.test(sheet));
}
