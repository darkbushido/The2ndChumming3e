/**
 * Insect shamans, hives and nests, Queens and Mothers, free spirits, Mosquito feeding, the Mantid's cycle — MitS p.127-135 (TODO 312).
 * Pure rules: `scripts/data/insect-hive.mjs`. The wiring is source-level at the foot.
 */
import { readFileSync } from 'node:fs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { InsectHive } = await import('../scripts/data/insect-hive.mjs');

export const name = 'insect-hive';

export async function run(t) {
  // ── Potency and the hive before the Queen, p.128-129 ───────────────────────────────────
  t.eq('starting Potency is 1D6 ÷ 2, round down', [1, 2, 3, 4, 5, 6].map(InsectHive.startingPotency), [0, 1, 1, 2, 2, 3]);
  t.eq('before the Queen: Potency x 10 spirits, Magic x Potency x 5 Force', InsectHive.hiveBeforeQueen({ potency: 2, magic: 5 }), { maxSpirits: 20, maxForce: 50 });
  const sp = [{ form: 'true', caste: 'worker', force: 4 }, { form: 'flesh', caste: 'soldier', force: 6 }, { form: 'true', caste: 'soldier', force: 3 }, { form: 'true', caste: 'queen', force: 9 }];
  t.eq('flesh-forms and Queens do not count against the limit', InsectHive.usage(sp), { count: 2, force: 7 });

  // ── With the Queen, p.130 ──────────────────────────────────────────────────────────────
  t.is('daily points: Queen Force + Spirit Energy + Magic + Potency', InsectHive.queenDailyPoints({ queenForce: 6, spiritEnergy: 2, magic: 5, potency: 3 }), 16);
  t.eq('a soldier costs twice its Force, a worker its Force', [InsectHive.summonCost('soldier', 4), InsectHive.summonCost('worker', 4)], [8, 4]);
  t.eq('hive caps: soldiers Queen x Charisma, workers Queen x Willpower x 10', InsectHive.hiveCaps({ queenForce: 6, charisma: 4, willpower: 5 }), { soldiers: 24, workers: 300 });
  t.is('2 Potency for 1 Force or Spirit Energy', InsectHive.potencyPrice(3), 6);
  t.is('Spirit Energy lent cannot exceed what she has', InsectHive.potencyLent({ spiritEnergy: 2, lent: 5 }), 2);

  // ── Solitary nests, p.132 ──────────────────────────────────────────────────────────────
  t.is('no Mother: (Magic + Willpower) x Potency', InsectHive.nestWithoutMother({ magic: 4, willpower: 5, potency: 2 }), 18);
  t.eq('a Mother invests Force + SE a day, at most her Force in one spirit', InsectHive.motherDaily({ force: 5, spiritEnergy: 2 }), { totalForce: 7, perSpirit: 5 });
  t.eq('another Mother: twice her Force in days, at the same Force', InsectHive.motherBirth({ force: 5 }), { days: 10, force: 5 });
  t.eq('a Mantid shaman: one female and Magic males', InsectHive.mantidShaman({ magic: 6 }), { females: 1, males: 6 });

  // ── Warnings ───────────────────────────────────────────────────────────────────────────
  const w = o => InsectHive.summonWarnings({ colony: 'hive', type: 'ant', caste: 'worker', force: 4, potency: 1, magic: 5, willpower: 4, charisma: 4, ...o });
  t.eq('within every limit: no warning', w({}), []);
  t.ok('the 11th worker of a Potency 1 shaman is warned', w({ existing: Array(10).fill({ form: 'true', caste: 'worker', force: 1 }) }).some(x => /Potency x 10 = 10/.test(x)));
  t.ok('total Force over Magic x Potency x 5 is warned', w({ existing: [{ form: 'true', caste: 'soldier', force: 22 }], force: 4 }).some(x => /Magic x Potency x 5 = 25/.test(x)));
  t.eq('a flesh-form is not counted', w({ form: 'flesh', existing: Array(10).fill({ form: 'true', caste: 'worker', force: 1 }) }), []);
  t.ok('with a Queen the cap is hers, not the shaman\'s', w({ queen: { force: 1 }, charisma: 1, caste: 'soldier', existing: [{ form: 'true', caste: 'soldier', force: 3 }] }).some(x => /holds at most 1 true-form soldiers/.test(x)));
  t.eq('with a Queen the pre-Queen cap no longer applies', w({ queen: { force: 6 }, existing: Array(10).fill({ form: 'true', caste: 'worker', force: 1 }) }), []);
  t.ok('a second Queen is warned', w({ caste: 'queen', existing: [{ caste: 'queen' }] }).some(x => /only summon one Queen/.test(x)));
  t.ok('a Queen without Invoking is warned', w({ caste: 'queen', knowsInvoking: false }).some(x => /Invoking/.test(x)));
  t.ok('a worker without Invoking is not', !w({ knowsInvoking: false }).some(x => /Invoking/.test(x)));
  const sol = o => InsectHive.summonWarnings({ colony: 'solitary', type: 'beetle', caste: 'male', force: 3, potency: 1, magic: 2, willpower: 2, ...o });
  t.ok('a solitary shaman past (Magic + Willpower) x Potency without a Mother is warned', sol({ existing: Array(4).fill({ caste: 'male' }) }).some(x => /\(Magic \+ Willpower\) x Potency = 4/.test(x)));
  t.eq('…and not with a Mother', sol({ existing: Array(4).fill({ caste: 'male' }), queen: { force: 6 } }), []);
  t.ok('a spirit stronger than its Mother is warned', sol({ queen: { force: 2 } }).some(x => /her own Force \(2\)/.test(x)));
  t.ok('a second female Mantid is warned', sol({ type: 'mantid', caste: 'female', existing: [{ type: 'mantid', caste: 'female' }] }).some(x => /only one female/.test(x)));
  t.ok('Mantid males past the shaman\'s Magic are warned', sol({ type: 'mantid', existing: [{ type: 'mantid', caste: 'male' }, { type: 'mantid', caste: 'male' }] }).some(x => /at most Magic \(2\) males/.test(x)));

  // ── The Queen falls, p.130-132 ─────────────────────────────────────────────────────────
  t.eq('Queen lost: shaman mundane, Mental Flaw points = Spirit Energy', InsectHive.queenLost({ spiritEnergy: 3 }), { shamanMundane: true, mentalFlawPoints: 3, hiveDestroyed: true });
  t.eq('Queen disrupted: the lent Potency goes', InsectHive.queenDisrupted({ lent: 2 }), { potencyLost: 2 });
  t.eq('free test: 2 × Force + SE for a drone (the maintainer, 2026-12-16)', InsectHive.freeTest({ spiritForce: 4, queenForce: 6, queenEnergy: 2 }), { dice: 4, tn: 14 });
  t.eq('free test: Force + SE for a good merge', InsectHive.freeTest({ spiritForce: 4, queenForce: 6, queenEnergy: 2, goodMerge: true }), { dice: 4, tn: 8 });
  t.eq('free gains: 1D3 powers and 1 Spirit Energy', [InsectHive.freeGains(2), InsectHive.freeGains(9)], [{ powers: 2, spiritEnergy: 1 }, { powers: 3, spiritEnergy: 1 }]);
  t.is('feeding: 1 Karma per 4 Force drained', InsectHive.feedKarma(11), 2);
  t.is('masking: the Queen\'s Spirit Energy, else the shaman\'s grade', [InsectHive.maskingRating({ queenEnergy: 3, shamanGrade: 1 }), InsectHive.maskingRating({ shamanGrade: 2 }), InsectHive.maskingRating({ queenEnergy: 0, shamanGrade: 2 })].join(), '3,2,0');
  t.is('a free insect cannot summon', InsectHive.freeKeepsSummoning(), false);

  // ── Powers ─────────────────────────────────────────────────────────────────────────────
  t.eq('Compulsion: Force against Willpower, reach Force metres', InsectHive.compulsionTest({ force: 6, willpower: 4 }), { dice: 6, tn: 4, targetDice: 4, targetTN: 6, rangeMetres: 6 });
  t.is('Compulsion: each net success controls an action', InsectHive.compulsionActions(3, 1), 2);
  t.is('…never negative', InsectHive.compulsionActions(1, 4), 0);
  t.ok('Animal Control (Ants) reads the Animal Control text', /swarms/.test(InsectHive.powerText('Animal Control (Ants)')));
  t.ok('Skill and Summoning are stated; Venom is a standard critter power', InsectHive.powerText('Skill') && InsectHive.powerText('Summoning') && InsectHive.powerText('Venom') === '');

  // ── Mosquito, p.131 ────────────────────────────────────────────────────────────────────
  t.eq('sucking: Force against the unaugmented Body', InsectHive.mosquitoSuck({ force: 5, body: 3 }), { dice: 5, tn: 3, targetDice: 3, targetTN: 5 });
  t.is('each net success is a box', InsectHive.mosquitoBoxes(4, 1), 3);

  // ── Mantid cycle, p.131 ────────────────────────────────────────────────────────────────
  t.is('every 2D6 weeks', InsectHive.mantidIntervalWeeks(3, 5), 8);
  t.eq('capacity Force + SE; males eaten in order; a half-eaten male keeps the rest; hours = the male\'s Force',
    InsectHive.mantidConsume({ force: 6, spiritEnergy: 2, males: [3, 4, 4] }), { capacity: 8, consumed: 8, left: [0, 0, 3], hours: 11, invest: 16 });
  t.eq('too little to eat: nothing consumed, no hours', InsectHive.mantidConsume({ force: 0, males: [3] }), { capacity: 0, consumed: 0, left: [3], hours: 0, invest: 0 });
  t.eq('investing: 1 point per Force for a male, 2 for a female, 1 hour per Force', [InsectHive.mantidInvestCost('male', 4), InsectHive.mantidInvestCost('female', 4), InsectHive.mantidInvestHours(4)], [4, 8, 4]);
  t.eq('males true-form, the female flesh', [InsectHive.mantidForm('male'), InsectHive.mantidForm('female')], ['true', 'flesh']);
  t.ok('a controlled female makes no female unless allowed', !InsectHive.mantidMayMakeFemale({}) && InsectHive.mantidMayMakeFemale({ shamanAllows: true }) && InsectHive.mantidMayMakeFemale({ free: true }));

  // ── Source-level wiring ────────────────────────────────────────────────────────────────
  const src = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  const sum = src('scripts/documents/SR3ESpiritSummoning.js'), main = src('scripts/sr3e.js'), ui = src('scripts/SR3EInsectHive.js'), init = src('scripts/SR3EInitiation.js'), models = src('scripts/data/ActorDataModels.js');
  t.ok('a Mother\'s Drain reads the raised Force at the dialog and the Drain card', /InsectSpirits\.drainForce/.test(sum) && /drainForce/.test(sum.slice(sum.indexOf('const drainIsPhysical'))));
  t.ok('summoning stamps the incubation and the masking on the spirit', /incubation/.test(sum) && /auraMasking/.test(sum) && /spiritEnergy/.test(sum));
  t.ok('the dialog states the hive limits through the pure warnings', /InsectHive\.summonWarnings/.test(sum));
  t.ok('a worker\'s skill is chosen at the summon', /sr3e-insect-skill/.test(sum));
  t.ok('the host\'s death is a GM button, not an automatic write', /sr-insect-btn/.test(sum) && /game\.user\.isGM/.test(main.slice(main.indexOf('.sr-insect-btn'))) && /_denyBtn/.test(main.slice(main.indexOf('.sr-insect-btn'), main.indexOf('.sr-insect-btn') + 600)));
  t.ok('the hive tool is registered on game.sr3e and wired from the Magic tab', /SR3EInsectHive/.test(main) && /SR3EInsectHive\.blockHtml/.test(init) && /insectPotency/.test(init));
  t.ok('Potency is a persisted field on character and npc', (models.match(/insectPotency/g) ?? []).length >= 2);
  t.ok('the Queen\'s fall rolls tests but applies nothing itself', /queenFalls/.test(ui) && !/\.delete\(\)/.test(ui.slice(ui.indexOf('queenFalls'))));
}
