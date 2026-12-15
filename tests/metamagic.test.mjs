/**
 * Metamagic technique rules · MitS pp.70-79 (TODO 379). Rules are pure; the wiring is checked at source level.
 */
import { readFileSync } from 'node:fs';
const M = await import('../scripts/data/metamagic.mjs');
const { Initiation } = await import('../scripts/data/initiation.mjs');

export const name = 'metamagic';

export async function run(t) {
  const { Centering: C, Shielding: S, Reflecting: R, Quickening: Q, Masking: K, Cleansing: L, Divining: D, Invoking: I } = M;

  for (const tech of Initiation.TECHNIQUES) t.is(`${tech.key} has a stated note`, !!M.NOTES[tech.key]?.text, true);

  /* Centering */
  t.is('2 successes give 1', C.half(3), 1);
  t.is('success bonus needs a success on the test', C.successBonus(6, 0), 0);
  t.is('success bonus is half', C.successBonus(5, 2), 2);
  t.is('drain bonus needs a success', C.drainBonus(4, 0), 0);
  t.is('penalty TN is the TN minus the grade (p.73 Beaumains: 9 − 4)', C.penaltyTN(9, 4), 5);
  t.is('penalty TN never under 2', C.penaltyTN(4, 5), 2);
  t.is('penalty reduction is half', C.penaltyReduction(2, 5), 1);
  t.is('never below the base TN', C.penaltyReduction(9, 1), 1);
  t.is('a focus adds its Force, capped at the skill', C.dice(3, 6), 6);
  t.is('open tests add half, rounded up', C.openTestBonus(5), 3);
  t.is('Centering capped by the creative skill', C.cappedByCreative(6, 5), true);

  const adept = [{ key: 'centering', grade: 1 }, { key: 'centering', grade: 2, area: 'ranged' }];
  t.is('Athletics is free', C.adeptCovers(adept, { name: 'Athletics', category: 'Physical skills' }), true);
  t.is('ranged area covers pistols', C.adeptCovers(adept, { name: 'Pistols', category: 'Combat skills' }), true);
  t.is('ranged area does not cover edged weapons', C.adeptCovers(adept, { name: 'Edged Weapons', category: 'Combat skills' }), false);
  t.is('no technique, no cover', C.adeptCovers([], { name: 'Athletics' }), false);
  t.is('a special skill by name', C.adeptCovers([{ key: 'centering', area: 'special:Diving' }], { name: 'Diving', category: 'Physical skills' }), true);
  t.is('a learned area is no longer open', C.openAreas(adept).some(a => a.key === 'ranged'), false);

  /* Shielding */
  const two = [{ dice: 4, grade: 3 }, { dice: 4, grade: 3 }];
  t.is('dice stack', S.onSubject(two).dice, 8);
  t.is('the TN cap is per initiate, then they sum', S.onSubject(two).tn, 6);
  t.is('p.79 Trey: 4 dice, grade 3 → +3', S.onSubject([{ dice: 4, grade: 3 }]).tn, 3);
  t.is('subjects up to the grade', S.maxSubjects(3), 3);

  /* Reflecting */
  t.is('p.79: 4 hits against 2 rebounds with 2 dice', JSON.stringify(R.outcome(4, 2)), JSON.stringify({ rebound: true, net: 2, left: 0 }));
  t.is('a tie does not rebound', R.outcome(2, 2).rebound, false);
  t.is('short of the caster, it only reduces', R.outcome(1, 3).left, 2);

  /* Quickening */
  t.is('Sorcery + grade', Q.dice(7, 3), 10);
  t.is('TN is the dice cast', Q.tn(7), 7);
  t.is('p.78 Rikki: Serious 15 ÷ 2 → 7', Q.holdTurns('S', 2), 7);
  t.is('no success doubles the time', Q.holdTurns('M', 0), 20);
  t.is('at least 1 turn', Q.holdTurns('L', 9), 1);
  t.is('all 1s ends the spell', Q.holdTurns('S', 0, true), null);
  t.is('Karma at least Force', Q.clampKarma(4, 1), 4);
  t.is('twice the Force at most, total', Q.clampKarma(4, 12), 8);

  /* Masking */
  t.is('need the grade difference', K.needed(4, 1), 3);
  t.is('at least one', K.needed(1, 3), 1);
  t.is('deliberate masking cancels half', K.pierced({ viewer: 3, deliberate: 4, targetGrade: 2, viewerGrade: 1 }).pierced, true);
  t.is('two cancel one, leaving none', K.pierced({ viewer: 1, deliberate: 2, targetGrade: 2, viewerGrade: 1 }).pierced, false);
  t.is('2 × grade dice', K.deliberateDice(3), 6);

  /* Cleansing, Divining, Invoking */
  t.is('cleansing TN is count × 2', L.tn(3), 6);
  t.is('each 2 successes −1, capped at the count', L.reduced(9, 3), 3);
  t.is('drain (count)D', L.drain(3).level, 'D');
  t.is('count above grade is flagged', L.overGrade(4, 3), true);
  t.is('specific question is TN 8', D.tn('specific'), 8);
  t.is('repeats are +2 each', D.tn('general', 2), 10);
  t.is('5 successes answer it', D.result(5), 'About the detail asked for.');
  t.is('all ones misleads', D.result(0, true).startsWith('Misleading'), true);
  t.is('great form Force = 2F − grade', I.force(5, 3), 7);

  /* ── Wiring (source level — sheets and dialogs can't be imported) ─────── */
  const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
  const meta = read('scripts/SR3EMetamagic.js'), item = read('scripts/documents/SR3EItem.js'), actor = read('scripts/documents/SR3EActor.js');
  const summon = read('scripts/documents/SR3ESpiritSummoning.js'), main = read('scripts/sr3e.js'), sheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('casting offers Centering', /SR3EMetamagic\.rollCentered\(actor, \{ pool, tn, label, options: \{\s+isSpellRoll/.test(item));
  t.ok('summoning offers Centering', /SR3EMetamagic\.rollCentered\(conjurer/.test(summon));
  t.ok('skill rolls offer it to adepts in their areas', /Centering\.adeptCovers/.test(item));
  t.ok('Centering never centers itself', /\^centering\/i\.test\(this\.name\)/.test(item));
  t.ok('centering bonus survives an explosion wave', /centeringBonus:\s+state\.centeringBonus/.test(actor));
  t.ok('shielding raises the cast TN', /shieldingOn\(actorRef\(t\)\)\.tn/.test(item));
  t.ok('…and adds Resistance dice', /Math\.max\(1, attrVal\) \+ shield\.dice/.test(actor));
  t.ok('dice are cleared with Spell Defense', /'system\.shieldingDice':\s+0/.test(actor) && /'system\.reflectingPool':\s+0/.test(actor));
  t.ok('a reflected spell owes no Drain', (actor.match(/!sc\.reflected/g) ?? []).length >= 3);
  t.ok('the rebound and pay buttons are gated to their decider', /sr-rebound-btn[\s\S]{0,1800}_isDeciderId\(pl\.reflectorActorId\)/.test(main));
  t.ok('a quickened spell has its button on the sheet', /sustainQuicken/.test(sheet));
  t.ok('offer, never apply: Masking applies nothing', !/openPierce[\s\S]{0,2500}\.update\(/.test(meta.slice(meta.indexOf('openPierce'), meta.indexOf('openCleanse'))));
  t.ok('dialogs are wired without global render hooks', !/Hooks\.on\('renderDialogV2'/.test(meta));
}
