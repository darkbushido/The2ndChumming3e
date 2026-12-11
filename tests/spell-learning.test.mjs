/**
 * Learning spells, starting Spell Points, permanent-spell time · SR3 p.180, p.305, pp.55 & 60, p.178 — TODO 229.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { SpellLearning, SpellPoints } = await import('../scripts/data/spell-learning.mjs');
const { PermanentSpell } = await import('../scripts/data/permanent-spell.mjs');
const read = rel => readFileSync(fileURLToPath(new URL(`../${rel}`, import.meta.url)), 'utf8');

export const name = 'spell-learning';

export async function run(t) {
  /* ==== learning · p.180 ==== */
  t.is('Sorcery Test TN is 2 × Force', SpellLearning.tn(5), 10);
  t.is('a teacher costs about 1,000¥ × Force', SpellLearning.teacherCost(4), 4000);
  t.is('days = Force ÷ successes, rounded up', SpellLearning.days(6, 4), 2);
  t.is('days never below 1', SpellLearning.days(3, 9), 1);
  t.is('a failed test wastes Force days', SpellLearning.days(6, 0), 6);
  t.is('failure owes no Karma', SpellLearning.outcome(6, 0).karmaOwed, false);
  t.is('success owes the Karma', SpellLearning.outcome(6, 2).karmaOwed, true);
  t.is('2 Instruction successes add 1 die', SpellLearning.instructionDice(5), 2);
  t.is('lodge/library rating ≥ Force', SpellLearning.requiredRating(5), 5);

  /* ==== formulas · p.305 ==== */
  t.is('L formula Force × 50', SpellLearning.formulaCost('L', 4), 200);
  t.is('M formula Force × 100', SpellLearning.formulaCost('M', 4), 400);
  t.is('S formula Force × 500', SpellLearning.formulaCost('S', 4), 2000);
  t.is('D formula Force × 1,000', SpellLearning.formulaCost('D', 4), 4000);
  t.is('availability L is Force/24 hrs', SpellLearning.formulaAvailability('L', 3), '3/24 hrs');
  t.is('availability M is Force/48 hrs', SpellLearning.formulaAvailability('M', 3), '3/48 hrs');
  t.is('availability S is Force/72 hrs', SpellLearning.formulaAvailability('S', 3), '3/72 hrs');
  t.is('availability D is Force/7 days', SpellLearning.formulaAvailability('D', 3), '3/7 days');

  /* ==== Spell Points · pp.55, 60 ==== */
  t.is('full magician 25', SpellPoints.allowance('Full Magician'), 25);
  t.is('aspected magician 35', SpellPoints.allowance('Conjurer'), 35);
  t.is('adept none', SpellPoints.allowance('Adept'), 0);
  t.is('1 point per Force', SpellPoints.spellCost(5), 5);
  t.is('a limit off the cost reduces it (Force 5 exclusive = 3)', SpellPoints.spellCost(5, 2), 3);
  t.is('a spirit: Force 4 with 4 services = 12', SpellPoints.spiritCost(4, 4), 12);
  t.is('a focus: 1 point per Karma', SpellPoints.focusCost(6), 6);
  t.is('extra points cost 25,000¥ each', SpellPoints.nuyenFor(3), 75000);
  t.is('total adds bought points', SpellPoints.total('Full Magician', 5), 30);
  t.is('no warnings in budget', SpellPoints.warnings({ magicType: 'Full Magician', spent: 25, forces: [6] }).length, 0);
  t.ok('over the cap warns', SpellPoints.warnings({ magicType: 'Conjurer', bought: 16 }).some(w => /cap of 50/.test(w)));
  t.ok('overspending warns', SpellPoints.warnings({ magicType: 'Full Magician', spent: 26 }).length === 1);
  t.ok('Force 7 warns', SpellPoints.warnings({ magicType: 'Full Magician', forces: [7] }).length === 1);
  t.ok('an adept buying warns', SpellPoints.warnings({ magicType: 'Adept', bought: 1 }).length === 1);

  /* ==== permanent spells · p.178 ==== */
  t.is('L 5 turns', PermanentSpell.baseTurns('L'), 5);
  t.is('M 10 turns', PermanentSpell.baseTurns('M'), 10);
  t.is('S 15 turns', PermanentSpell.baseTurns('S'), 15);
  t.is('D 20 turns', PermanentSpell.baseTurns('D'), 20);
  t.is('successes divide the time', PermanentSpell.turns('D', 3), 7);
  t.is('no successes: the full base', PermanentSpell.turns('M', 0), 10);
  t.is('the level is the Drain Code letter', PermanentSpell.levelOf('(F÷2)S'), 'S');
  t.is('P duration is permanent', PermanentSpell.isPermanent('Permanent'), true);
  t.is('Sustained is not', PermanentSpell.isPermanent('Sustained'), false);

  /* ==== source-level wiring ==== */
  t.ok('Healing reads the shared table', /PERMANENT_SPELL_TURNS = PermanentSpell\.BASE_TURNS/.test(read('scripts/SR3EHealing.js')));
  t.ok('the cast card offers the permanent time', /PermanentSpell\.isPermanent\(sc\.duration\)/.test(read('scripts/documents/SR3EActor.js')));
  t.ok('the sheet tallies Spell Points', /Spell Points: <strong>\$\{spSpent\}/.test(read('scripts/sheets/SR3EActorSheet.js')));
  t.ok('the learn dialog uses SpellLearning', /SpellLearning\.outcome/.test(read('scripts/sheets/SR3EActorSheet.js')));
  t.ok('the data model declares spellPointsBought', /spellPointsBought/.test(read('scripts/data/ActorDataModels.js')));
}
