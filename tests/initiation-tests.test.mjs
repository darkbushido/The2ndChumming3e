/**
 * The tests around initiation · MitS pp.58-61, 69-70 (TODO 381). The rules are pure; the window and the card
 * buttons are checked at source level (they can't be imported without Foundry).
 */
import { readFileSync } from 'node:fs';

const { InitiationTests: T } = await import('../scripts/data/initiation-tests.mjs');

export const name = 'initiation-tests';

export async function run(t) {
  /* ── Days ──────────────────────────────────────────────────────────────────── */
  t.is('a base time is divided by successes, rounded up', [T.taskDays(8, 1), T.taskDays(8, 3), T.taskDays(8, 8)].join('/'), '8/3/1');
  t.ok('no successes gives no time at all', T.taskDays(8, 0) === null);

  /* ── Meditation (p.61) ─────────────────────────────────────────────────────── */
  t.is('Charisma vs Strength, Intelligence vs Quickness, Willpower vs Body',
    T.MEDITATION.map(m => `${m.key}:${m.vs}`).join(), 'charisma:strength,intelligence:quickness,willpower:body');
  t.is('each test’s base time is the grade × 4 days', T.meditationBase(3), 12);
  const ok = T.meditation(2, [1, 2, 3]);
  t.ok('all three succeed: passed', ok.passed);
  t.is('each divides its own base time', ok.days.join('/'), '8/4/3');
  t.is('…and the cycle is their sum', ok.total, 15);
  const bad = T.meditation(2, [4, 0, 4]);
  t.ok('one failure starts the whole cycle over', !bad.passed && bad.total === null);
  t.is('TN is the opposing Attribute', T.meditationTN(5), 5);
  t.is('+2 on a poor lifestyle, plus the modifier', T.meditationTN(5, { poor: true, mod: 1 }), 8);
  t.is('a TN is never under 2', T.meditationTN(1), 2);
  const rows = levels => levels.map(level => ({ kind: 'lifestyle', level }));
  t.ok('Street and Squatter are poor', T.poorLifestyle(rows(['Street'])) && T.poorLifestyle(rows(['Squatter'])));
  t.ok('Low is not', !T.poorLifestyle(rows(['Low'])));
  t.ok('a better second lifestyle lifts the penalty', !T.poorLifestyle(rows(['Street', 'Middle'])));
  t.ok('no tracked lifestyle: the box is left unticked', !T.poorLifestyle([]) && !T.poorLifestyle(undefined));
  t.ok('a DocWagon row is not a lifestyle', !T.poorLifestyle([{ kind: 'docwagon', level: 'Basic' }]));
  t.ok('the wilderness with Wilderness Survival 4+ takes it off', !T.poorLifestyle(rows(['Street']), true));

  /* ── Astral quest preparation (p.60) ───────────────────────────────────────── */
  t.is('Willpower vs the grade', T.prepTN(4), 4);
  t.is('never under 2', T.prepTN(1), 2);
  t.is('10 days ÷ successes', [T.prepDays(1), T.prepDays(3)].join('/'), '10/4');
  t.ok('no successes: no time printed', T.prepDays(0) === null);

  /* ── Free spirits (p.70) ───────────────────────────────────────────────────── */
  t.is('a spirit wants at least its Spirit Energy in Karma', T.spiritKarma(5, 'masking'), 5);
  t.is('…double for Invoking', T.spiritKarma(5, 'invoking'), 10);

  /* ── Failed learning tests (p.69) ──────────────────────────────────────────── */
  const one = T.recordFailure([], 'masking', 2);
  t.is('one failure is recorded with its grade', `${one[0].failures}/${one[0].grade}/${one[0].never}`, '1/2/false');
  t.ok('no retry at the same grade', !!T.attemptWarning(one, 'masking', 2));
  t.is('a new grade allows another try', T.attemptWarning(one, 'masking', 3), '');
  t.is('another technique is unaffected', T.attemptWarning(one, 'centering', 2), '');
  const three = T.recordFailure(T.recordFailure(one, 'masking', 3), 'masking', 4);
  t.ok('the third failure is final', three[0].never && /never/.test(T.attemptWarning(three, 'masking', 9)));
  t.ok('all 1s is final at once', T.recordFailure([], 'masking', 1, true)[0].never);
  t.ok('“never” survives a later record', T.recordFailure([{ key: 'masking', failures: 1, grade: 1, never: true }], 'masking', 2)[0].never);
  t.is('one record per technique', T.recordFailure(one, 'masking', 3).length, 1);
  t.is('learning it clears the record', T.clear(one, 'masking').length, 0);

  /* ── Source-level: the wiring ──────────────────────────────────────────────── */
  const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
  const ui = read('scripts/SR3EInitiationTests.js');
  const block = read('scripts/SR3EInitiation.js');
  const actor = read('scripts/documents/SR3EActor.js');
  const main = read('scripts/sr3e.js');
  t.ok('the Magic tab offers the tests window', /data-sr-init="tests"/.test(block) && /SR3EInitiationTests\.open\(actor\)/.test(block));
  t.ok('every test rolls through rollThen, so explosions are clicks', /rollThen\(actor, pool, head\.tn/.test(ui) && !/_rollWave/.test(ui));
  t.ok('the follow-up and the class are registered',
    /initiationTest:\s*\['SR3EInitiationTests', 'rolled'\]/.test(actor) && /game\.sr3e = \{[^}]*\bSR3EInitiationTests\b/.test(main));
  t.ok('the window wires through the render option', /render: \(_e, d\)/.test(ui) && !/renderDialogV2/.test(ui));
  t.ok('a result writes nothing by itself', !/\.update\(/.test(ui.slice(ui.indexOf('async rolled('), ui.indexOf('async record('))));
  t.ok('the card buttons are gated to the owner and claimed once',
    /\['sr-init-record-btn'[\s\S]{0,900}_mineId\(pl\.actorId\)[\s\S]{0,300}_markActed\(mid, role, label\)/.test(main));
  t.ok('the fee is paid with a ledger line and an undo', /ledgerReason: 'Metamagic instruction/.test(ui) && /ledgerRevert: \{ actor:/.test(ui));
  t.ok('✦ Initiate can leave the technique for the test', /opt\('later'/.test(block) && /r\.tech === 'later'/.test(block));
  t.ok('the astral quest is a teacher choice that rolls nothing here (MitS p.70, p.92)', /opt\('quest'/.test(ui) && /r\.teacher === 'quest'/.test(ui));
  t.ok('the quest card offers success, failure and all-1s, as record buttons', /Quest succeeded/.test(ui) && /Quest failed/.test(ui) && /all 1s — can never be learned/.test(ui));
  t.ok('a quest success is recorded via quest', /via: 'quest'/.test(ui));
  const models = read('scripts/data/ActorDataModels.js');
  t.is('the attempt record is on both character and NPC', (models.match(/metamagicAttempts: metamagicAttemptsField\(\)/g) ?? []).length, 2);
}
