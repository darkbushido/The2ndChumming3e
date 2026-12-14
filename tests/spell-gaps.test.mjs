/**
 * TODO 370: several spells in one action (SR3 p.181) and Spell Defense subjects (SR3 p.183).
 * Rules in the two pure modules; source checks for the dialog and card wiring.
 */
import { readFileSync } from 'node:fs';
import { MultiCast } from '../scripts/data/multi-cast.mjs';
import { SpellDefense } from '../scripts/data/spell-defense.mjs';
import { VehicleSpell } from '../scripts/data/vehicle-spell.mjs';

export const name = 'spell-gaps';

const src = f => readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');

export async function run(t) {
  const eq = (label, got, want) => t.ok(label, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}`);

  // ── p.181 ──
  eq('max spells = Sorcery rating', MultiCast.maxSpells(4), 4);
  eq('one spell has no Drain penalty', MultiCast.drainModifier(1), 0);
  eq('two spells: +2 on each', MultiCast.drainModifier(2), 2);
  eq('three spells: +4 on each', MultiCast.drainModifier(3), 4);
  eq('at least one Sorcery die', MultiCast.dice(0), 1);
  eq('a legal split is silent', MultiCast.warnings({ rows: [{ dice: 3 }, { dice: 3 }], sorceryRating: 6, sorceryDice: 6 }), []);
  eq('too many spells and too many dice both warn',
    MultiCast.warnings({ rows: [{ dice: 2 }, { dice: 2 }, { dice: 2 }], sorceryRating: 2, sorceryDice: 4 }).length, 2);
  eq('an exclusive spell beside another warns',
    MultiCast.warnings({ rows: [{ name: 'A', dice: 1, exclusive: true }, { name: 'B', dice: 1 }], sorceryRating: 4, sorceryDice: 4 }).length, 1);
  eq('an exclusive spell alone does not',
    MultiCast.warnings({ rows: [{ name: 'A', dice: 1, exclusive: true }], sorceryRating: 4, sorceryDice: 4 }), []);

  // ── p.183 ──
  eq('subjects = Sorcery rating', SpellDefense.maxSubjects(5), 5);
  eq('range = Magic × 100 m', SpellDefense.range(6), 600);
  eq('in range, same plane', SpellDefense.problems({ magic: 6, distance: 600 }), []);
  eq('out of range', SpellDefense.problems({ magic: 6, distance: 601 }).length, 1);
  eq('unknown distance passes', SpellDefense.problems({ magic: 1, distance: null }), []);
  eq('astral vs physical is another plane', SpellDefense.problems({ magic: 6, mode: 'astral', subjectMode: '' }), ['other plane']);
  eq('a perceiving mage reaches both planes', SpellDefense.problems({ magic: 6, mode: 'dual', subjectMode: 'astral' }), []);
  eq('covered targets', SpellDefense.covered(['a', 'c'], ['a', 'b']), ['a']);
  eq('only protected subjects lose successes',
    SpellDefense.reduce({}, { subjects: ['a'], targetIds: ['a', 'b'], successes: 2 }), { a: 2 });
  eq('a second mage stacks on the same subject',
    SpellDefense.reduce({ a: 2 }, { subjects: ['a', 'b'], targetIds: ['a', 'b'], successes: 1 }), { a: 3, b: 1 });
  eq('a mage covering nobody, allowed anyway, blocks the whole spell',
    SpellDefense.reduce({}, { subjects: ['z'], targetIds: ['a', 'b'], successes: 2 }), { a: 2, b: 2 });
  eq('successes left never go below zero', SpellDefense.left(2, { a: 5 }, 'a'), 0);
  eq('an unblocked target keeps its count', SpellDefense.left(4, { a: 2 }, 'b'), 4);

  // ── p.176, MitS p.83, p.150 (TODO 386) ──
  const c = { x: 0, y: 0 };
  const cross = (a, b) => SpellDefense.crossesWard(a, b, c, 10);
  eq('inside to outside crosses', cross({ x: 0, y: 0 }, { x: 20, y: 0 }), true);
  eq('outside to inside crosses', cross({ x: 20, y: 0 }, { x: 5, y: 0 }), true);
  eq('both inside does not', cross({ x: -5, y: 0 }, { x: 5, y: 0 }), false);
  eq('outsiders with the ward between cross', cross({ x: -20, y: 0 }, { x: 20, y: 0 }), true);
  eq('outsiders passing beside it do not', cross({ x: -20, y: 15 }, { x: 20, y: 15 }), false);
  eq('a ward behind one of them does not count', cross({ x: 20, y: 0 }, { x: 40, y: 0 }), false);
  eq('two on one spot outside', cross({ x: 20, y: 0 }, { x: 20, y: 0 }), false);
  eq('no radius, no ward', SpellDefense.crossesWard({ x: -20, y: 0 }, { x: 20, y: 0 }, c, 0), false);
  const ward = { ref: 'w', creatorRef: 'maker', center: c, radius: 10 };
  const through = o => SpellDefense.throughBarrier({ from: { x: 20, y: 0 }, to: { x: 0, y: 0 }, wards: [ward], mageRef: 'm', subjectRef: 's', ...o });
  eq('a ward between blocks', through({}), true);
  eq('its creator is unaffected', through({ mageRef: 'maker' }), false);
  eq('a ward is not a barrier to defending itself', through({ subjectRef: 'w' }), false);
  eq('unknown positions do not warn', through({ from: null }), false);
  eq('a barrier is a reason', SpellDefense.problems({ magic: 6, throughBarrier: true }), ['through a barrier']);
  eq('the creator defends their ward from anywhere',
    SpellDefense.problems({ magic: 1, distance: 9999, isWard: true, ownWard: true, mode: 'astral', throughBarrier: true }), []);
  eq('another mage\'s ward is still out of range', SpellDefense.problems({ magic: 1, distance: 101, isWard: true }).length, 1);
  eq('a ward is on both planes', SpellDefense.problems({ magic: 6, mode: 'astral', isWard: true }), []);

  eq('a combat spell damages a vehicle outright', VehicleSpell.damages({ targetType: 'vehicle', isCombatSpell: true }), true);
  eq('a control spell on a vehicle does not', VehicleSpell.damages({ targetType: 'vehicle', isCombatSpell: false }), false);
  eq('a combat spell on a person still gets a Resistance Test', VehicleSpell.damages({ targetType: 'character', isCombatSpell: true }), false);
  eq('a Power Bolt past the armour is silent', VehicleSpell.warnings({ spellType: 'Physical', force: 6, armor: 2 }), []);
  eq('armour equal to Force: no effect', VehicleSpell.warnings({ spellType: 'Physical', force: 6, armor: 6 }).length, 1);
  eq('mana spells do not affect vehicles', VehicleSpell.warnings({ spellType: 'Mana', force: 6, armor: 0 }).length, 1);

  // ── wiring ──
  const actor = src('documents/SR3EActor.js');
  const item  = src('documents/SR3EItem.js');
  const sheet = src('sheets/SR3EActorSheet.js');
  t.ok('both cards build the Drain payload in one place', (actor.match(/_spellDrainPayload\(sc/g) ?? []).length >= 2);
  t.ok('the Drain TN adds the several-spells modifier', /drainTN \+= multiDrain/.test(actor));
  t.ok('the defense wave takes successes off per subject', /SpellDefense\.reduce\(spell\.defenseReductions/.test(actor));
  t.ok('clearing Spell Defense clears the subjects', /'system\.spellDefenseSubjects':\s+\[\]/.test(actor));
  t.ok('the declaration dialog is wired through render', /render: wireSubjects/.test(actor));
  t.ok('the planner is wired through render', /render: wireMultiCast/.test(item));
  t.ok('one action charge for the group', /if \(!multi\?\.group\.charged\) \{\s*game\.sr3e\.SR3EActionLedger\?\.charge/.test(item));
  t.ok('the sheet offers both', /data-action="castSeveral"/.test(sheet) && /data-action="spellDefense"/.test(sheet));
  t.ok('vehicles can be Spell Defense subjects', /const ok\s+= a => game\.sr3e\.isLiveActor\(a\);/.test(actor));
  t.ok('the vehicle branch comes before the non-living effect line',
    actor.indexOf('VehicleSpell.damages(') > 0 && actor.indexOf('VehicleSpell.damages(') < actor.indexOf('WillingTarget.isNonLiving(tActor.type)'));
  t.ok('the cast carries the Combat category', /isCombatSpell:\s+\/\^/.test(item));
  t.ok('the warnings read the scene wards', /wards: SR3EActor\._wardCircles\(\)/.test(actor));
  t.ok('the model keeps the subjects', /spellDefenseSubjects:\s+new ArrayField/.test(src('data/ActorDataModels.js')));
}
