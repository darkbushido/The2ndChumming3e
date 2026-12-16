/**
 * Possessing · MitS pp.76-77 (TODO 393). Rules are pure; the wiring is checked at source level.
 */
import { readSource } from './helpers/source.mjs';
const { Possessing: P } = await import('../scripts/data/possessing.mjs');

export const name = 'possessing';

export async function run(t) {
  t.is('hours equal the grade', P.hours(4), 4);
  t.is('no negative hours', P.hours(-1), 0);

  /* Who can be possessed */
  t.eq('a fine target has no problems', P.problems({}), []);
  t.ok('a non-projecting possessor is flagged', P.problems({ projecting: false }).some(x => /projecting/.test(x)));
  t.ok('a mundane target is flagged', P.problems({ astrallyActive: false }).some(x => /astrally active/.test(x)));
  t.ok('no physical body is flagged', P.problems({ hasBody: false }).some(x => /no physical body/.test(x)));
  t.ok('a Materialization body is flagged', P.problems({ materialized: true }).some(x => /Materialization/.test(x)));
  t.ok('a body elsewhere is flagged', P.problems({ sameLocation: false }).some(x => /location/.test(x)));
  t.ok('a projecting magician\'s body needs the astral fight first', P.problems({ targetProjecting: true }).some(x => /line of sight/.test(x)));
  t.ok('a non-sentient being is never a willing host', P.problems({ willing: true, sentient: false }).some(x => /willing/.test(x)));
  t.eq('a non-sentient unwilling target is not that problem', P.problems({ sentient: false }), []);

  /* The contest */
  t.is('an unwilling, conscious host fights', P.contested({}), true);
  t.is('a willing host does not', P.contested({ willing: true }), false);
  t.is('an unconscious dual being cannot resist', P.contested({ unconscious: true }), false);
  t.is('the astral combat is Stun only', P.combatDamageIsStunOnly, true);

  /* In the saddle */
  const a = P.attributes({ body: 9, quickness: 6, strength: 8, intelligence: 2, willpower: 1, charisma: 1 }, { intelligence: 5, willpower: 6, charisma: 4, magic: 7 });
  t.is('Body is the host\'s', a.body, 9);
  t.is('Quickness is the host\'s', a.quickness, 6);
  t.is('Strength is the host\'s', a.strength, 8);
  t.is('Intelligence is the possessor\'s', a.intelligence, 5);
  t.is('Willpower is the possessor\'s', a.willpower, 6);
  t.is('Charisma is the possessor\'s', a.charisma, 4);
  t.is('Reaction follows host Quickness and own Intelligence', a.reaction, 5);
  t.is('Magic is the possessor\'s', a.magic, 7);
  t.is('an unwilling host: +2 to every TN', P.tnModifier({ willing: false }), 2);
  t.is('a willing host: no penalty', P.tnModifier({ willing: true }), 0);
  t.is('Drain is Physical to the astral form', P.drainIsPhysical, true);
  t.is('damage goes to the host', P.damageGoesTo, 'host');
  t.is('mana magic hits the possessor', P.manaMagicAffects, 'possessor');
  t.is('masking treats the host as a focus of its Essence', P.maskForce(5.4), 6);

  /* The clock */
  const c = P.clock({ startedAt: 1000, now: 1000 + 3600 * 2 + 10, hours: 4 });
  t.is('hours used', c.usedHours, 2);
  t.is('hours left (rounded up)', c.leftHours, 2);
  t.is('not expired', c.expired, false);
  t.is('at exactly the grade it is up', P.clock({ startedAt: 0, now: 3 * 3600, hours: 3 }).expired, true);
  t.is('a second short is not up', P.clock({ startedAt: 0, now: 3 * 3600 - 1, hours: 3 }).expired, false);

  /* Leaving */
  const w = P.departure({ stunHeld: 6, willing: true, magic: 6, grade: 3 });
  t.is('the held Stun lands', w.stunHeld, 6);
  t.is('a willing host resists Drain Power Magic + grade', w.hostDrain.tn, 9);
  t.is('…Deadly', w.hostDrain.level, 'D');
  t.is('…as Stun', w.hostDrain.stun, true);
  t.is('an unwilling host has no Drain', P.departure({ stunHeld: 4, willing: false, magic: 6, grade: 3 }).hostDrain, null);
  t.is('the host remembers nothing', w.remembers, false);

  /* ── Wiring ────────────────────────────────────────────────────────────── */
  const ui = readSource('scripts/SR3EPossession.js'), main = readSource('scripts/sr3e.js'), model = readSource('scripts/data/ActorDataModels.js');
  t.ok('taking the body is a button', /sr-possess-take-btn/.test(ui) && /sr-possess-take-btn/.test(main));
  t.ok('the astral combat result is typed, not assumed', /sr-possess-stun/.test(ui));
  t.ok('the record is stored on the actor in both models', (model.match(/possession: possessionField\(\)/g) ?? []).length === 2);
  t.ok('the host\'s Stun is a button, never applied on leaving', /sr-possess-stun-btn/.test(ui) && !/wounds\.stun\.value'[^\n]*\n[^\n]*async end/.test(ui));
  t.ok('a willing host\'s Drain is a button', /sr-drain-btn[\s\S]{0,400}drainLevel: d\.hostDrain\.level/.test(ui));
  t.ok('the clock is checked when the world time moves, on the GM only', /updateWorldTime', \(\) => SR3EPossession\.checkClock/.test(main) && /activeGM\?\.isSelf/.test(ui));
  t.ok('every problem is a warning on the card, never a refusal', /Said, not refused/.test(ui));
}
