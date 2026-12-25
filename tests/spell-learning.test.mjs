/**
 * Learning spells, starting Spell Points, permanent-spell time · SR3 p.180, p.305, pp.55 & 60, p.178, p.97 — TODO 229, 382.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { SpellLearning, SpellPoints } = await import('../scripts/data/spell-learning.mjs');
const { readSource } = await import('./helpers/source.mjs');
const { PermanentSpell } = await import('../scripts/data/permanent-spell.mjs');
const { SpellDuration } = await import('../scripts/data/sustaining.mjs');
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
  t.eq('…in the packs\' own way of writing it', ['+1(M)', '(D)', '(L)', '+1(S)'].map(c => PermanentSpell.levelOf(c)), ['M', 'D', 'L', 'S']);
  t.eq('a Damage Level code takes the wound\'s level (SR3 p.194)', [['(DL)', 'M'], ['-1(DL)', 'S'], ['(DL+1)', 'S'], ['(DL+1)', 'D'], ['(TOX DL)', 'D'], ['(DL)', '']].map(a => PermanentSpell.levelOf(...a)), ['M', 'S', 'D', 'D', 'D', '']);
  { const src = (d, c = 'Health') => PermanentSpell.drainLevelSource(d, c);
    t.eq('Heal reads the wound, Awaken the Stun track; a poison and a disease are asked for; a fixed level is neither',
      [src('(DL)')?.track, src('-2(SDL)')?.track, src('(TOX DL)')?.track, src('(DIS DL)')?.track, src('+1(DL)', 'Telekinetic')?.track, src('+1(M)')], ['physical', 'stun', null, null, null, null]);
    t.eq('Treat takes half the time, rounded down (SR3 p.194)', [PermanentSpell.turns('L', 0, { treat: true }), PermanentSpell.turns('M', 2, { treat: true }), PermanentSpell.turns('L', 5, { treat: true })], [2, 2, 1]);
    const item = readSource('scripts/documents/SR3EItem.js');
    t.ok('the cast sends that level to the Drain card and to the Centering window', /drainLevel: +drainDL,/.test(item) && /drainForce, drainDL\)\?\.tn/.test(item)
      && /drainPick \|\| game\.sr3e\.SR3EHealing\.woundLevel\(/.test(item)); }
  t.is('P duration is permanent', PermanentSpell.isPermanent('Permanent'), true);
  t.is('Sustained is not', PermanentSpell.isPermanent('Sustained'), false);

  /* ==== TODO 382: price, complementary skill, lodge / library ==== */
  t.is('a formula is priced by its Drain Level', SpellLearning.price('formula', 'S', 4), 2000);
  t.is('a teacher by Force', SpellLearning.price('teacher', 'S', 4), 4000);
  t.is('nothing bought, no price', SpellLearning.price('', 'S', 4), 0);
  t.is('every 2 complementary successes add 1 (p.97)', SpellLearning.complementary(3, 5), 5);
  t.is('1 complementary success adds nothing', SpellLearning.complementary(3, 1), 3);
  t.is('with no main success the complementary counts nothing', SpellLearning.complementary(0, 6), 0);
  const gear = [{ name: 'Hermetic Library (Sorcery)', rating: 4 }, { name: 'Hermetic Library (Conjuring)', rating: 6 },
    { name: 'Shaman Lodge', rating: 2 }];
  t.is('a mage with a rating 4 library may learn Force 4', SpellLearning.placeCheck(gear, 'Hermetic', 4).ok, true);
  t.is('not Force 5 — the Conjuring library does not count', SpellLearning.placeCheck(gear, 'Hermetic', 5).ok, false);
  t.is('a shaman needs a lodge, not a library', SpellLearning.placeCheck(gear, 'Shamanic', 3).ok, false);
  t.is('no tradition: either', SpellLearning.placeCheck(gear, '', 4).ok, true);
  t.ok('a warning names the rating needed', /rating 5; the sheet has 4/.test(SpellLearning.placeCheck(gear, 'Hermetic', 5).text));

  t.is('a magician adept: 6 Spell Points per level of Magical Power (MitS p.22)', SpellPoints.tally({ magicType: 'Adept', magicalPower: 5 }).total, 30);
  t.ok('…over them warns', /Spent 6 of 0/.test(SpellPoints.tally({ magicType: 'Adept', spells: [{ force: 6 }] }).warnings.join()) && !SpellPoints.tally({ magicType: 'Adept', magicalPower: 1, spells: [{ force: 6 }] }).warnings.length);
  t.is('a magician gains nothing from it', SpellPoints.allowance('Full Magician', 3), 25);

  /* ==== TODO 382: the whole tally ==== */
  const tally = SpellPoints.tally({ magicType: 'Full Magician', spells: [{ force: 5, limitOff: 0 }, { force: 4, limitOff: 2 }],
    foci: [{ cost: 6, force: 2 }, { cost: null, force: null }], spirits: [{ force: 4, services: 4 }] });
  t.is('spells 5 + 2', tally.spells, 7);
  t.is('foci by bonding Karma, an unknown one counts nothing', tally.foci, 6);
  t.is('spirits Force + 2 per service', tally.spirits, 12);
  t.is('spent is the sum', tally.spent, 25);
  t.is('within 25, no warning', tally.warnings.length, 0);
  const many = Array.from({ length: 7 }, () => ({ force: 1, services: 1 }));
  t.ok('a 7th spirit warns (p.60)', SpellPoints.tally({ magicType: 'Conjurer', spirits: many }).warnings.some(w => /6 spirits/.test(w)));
  t.ok('7 services warn', SpellPoints.tally({ magicType: 'Full Magician', spirits: [{ force: 1, services: 7 }] }).warnings.some(w => /6 services/.test(w)));
  t.ok('a Force 7 spirit warns', SpellPoints.tally({ magicType: 'Full Magician', spirits: [{ force: 7, services: 1 }] }).warnings.some(w => /Force 6/.test(w)));
  t.ok('a Force 7 focus warns', SpellPoints.tally({ magicType: 'Full Magician', foci: [{ cost: 7, force: 7 }] }).warnings.some(w => /Force 6/.test(w)));

  /* ==== TODO 382: successes on time ==== */
  t.is('set-aside successes leave the effect (p.178)', PermanentSpell.effectHits(5, 3), 2);
  t.is('never below zero', PermanentSpell.effectHits(2, 5), 0);
  t.is('a partial turn rounds up', PermanentSpell.turns('M', 4), 3);
  t.is('the plain-words time agrees', SpellDuration.permanentTurns('M', { successesOnTime: 4 }), 3);

  /* ==== source-level wiring ==== */
  t.ok('Healing reads the shared table', /PERMANENT_SPELL_TURNS = PermanentSpell\.BASE_TURNS/.test(read('scripts/SR3EHealing.js')));
  t.ok('the cast card offers the permanent time', /PermanentSpell\.isPermanent\(sc\.duration\)/.test(read('scripts/documents/SR3EActor.js')));
  /* ==== study dice: totem, Aid Study, Karma Pool (p.180, p.187, p.246) — TODO 401 ==== */
  t.is('study dice: skill + Instruction + Aid + totem + Karma', SpellLearning.studyDice({ sorcery: 5, instr: 2, aid: 4, totem: 2, karma: 1 }), 14);
  t.is('a negative totem takes dice off', SpellLearning.studyDice({ sorcery: 5, totem: -1 }), 4);
  t.is('never below 0', SpellLearning.studyDice({ sorcery: 1, totem: -3 }), 0);
  t.ok('Aid Study for a shaman is warned', SpellLearning.bonusWarnings({ tradition: 'Shamanic', aid: 3 }).some(w => /mage/.test(w)));
  t.ok('a fire elemental does not aid Illusion', SpellLearning.bonusWarnings({ tradition: 'Hermetic', aid: 3, element: 'fire', category: 'Illusion' }).some(w => /does not aid/.test(w)));
  t.ok('a fire elemental aids Combat', SpellLearning.bonusWarnings({ tradition: 'Hermetic', aid: 3, element: 'fire', category: 'Combat' }).length === 0);
  t.ok('an earth elemental aids a Telekinetic spell (Manipulation)', SpellLearning.bonusWarnings({ tradition: 'Hermetic', aid: 3, element: 'earth', category: 'Telekinetic' }).length === 0);
  t.ok('an element not recorded is not checked', SpellLearning.bonusWarnings({ tradition: 'Hermetic', aid: 3, element: '', category: 'Illusion' }).length === 0);
  t.ok('a totem modifier on a mage is warned', SpellLearning.bonusWarnings({ tradition: 'Hermetic', totem: 2 }).some(w => /shaman/.test(w)));

  const sheet = read('scripts/sheets/SR3EActorSheet.js'), flow = read('scripts/SR3ESpellLearning.js');
  t.ok('the sheet shows the Spell Points panel', /SR3ESpellLearning\.panelHtml\(actor, magicType\)/.test(sheet));
  t.ok('the sheet wires the panel', /SR3ESpellLearning\.wire\(this, this\.element\)/.test(sheet));
  t.ok('learning goes through the module', /SR3ESpellLearning\.open\(actor, spell\)/.test(sheet));
  t.ok('both follow-ups are registered', /learnSorcery:\s+\['SR3ESpellLearning'/.test(read('scripts/documents/SR3EActor.js'))
    && /learnBackground:\s+\['SR3ESpellLearning'/.test(read('scripts/documents/SR3EActor.js')));
  t.ok('the module is on game.sr3e', /game\.sr3e = \{[^}]*\bSR3ESpellLearning\b/.test(read('scripts/sr3e.js')));
  t.ok('the Learn and set-aside buttons are gated', /sr-learnspell-btn[\s\S]{0,200}_mine\(pl\)/.test(read('scripts/sr3e.js'))
    && /sr-setaside-btn[\s\S]{0,200}_mine\(pl\)/.test(read('scripts/sr3e.js')));
  t.ok('nuyen is never deducted', !/'system\.nuyen'/.test(flow));
  t.ok('the data model declares startingSpirits', /startingSpirits/.test(read('scripts/data/ActorDataModels.js')));
  t.ok('both Permanent button sites offer the split', (read('scripts/documents/SR3EActor.js').match(/_offersSetAside\(sc, /g) ?? []).length >= 3);
  t.ok('the learn flow uses SpellLearning', /SpellLearning\.outcome/.test(flow));
  t.ok('the data model declares spellPointsBought', /spellPointsBought/.test(read('scripts/data/ActorDataModels.js')));
}
