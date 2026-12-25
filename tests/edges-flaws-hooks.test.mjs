/**
 * Edges and Flaws, the hooks that came next · TODO 434 — SRComp pp.19-32, SR3 p.109, and the 0.10.0 migrations that went with it.
 *
 * ⚠ Fixtures are chosen so the wrong readings differ: Lightning Reflexes is +1 Reaction per TWO points (cap 3); Night Blindness bites
 * only in Full Darkness and Minimal Light; Color Blind is OFFERED, not applied; Focused Concentration's limit REPLACES the Sorcery
 * limit (Intelligence + 1, not Sorcery + 1); Cracker matches its own subsystem and not the next one; Ambidexterity migrates up to the
 * next even point; a Flaw exported positive is still a Flaw. Calls go through the exported objects so the mutants can bite.
 */
import { readSource } from './helpers/source.mjs';
import { EdgesFlaws } from '../scripts/data/edges-flaws.mjs';
import { AmbidexterityMigration } from '../scripts/data/ambidexterity-migration.mjs';
import { QualityMigration } from '../scripts/data/quality-migration.mjs';
import { NullsheenEdges } from '../scripts/data/nullsheen-edges.mjs';
import { TwoWeapon } from '../scripts/data/two-weapon.mjs';
import { detectVision, visionReminder } from '../scripts/SR3ECombatModifiers.js';
import { entries as packEntries } from '../tools/build-edges-flaws.mjs';

export const name = 'edges-flaws-hooks';
const read = rel => readSource(rel);
const row = (key, points, extra = {}) => ({ type: 'edgeflaw', id: key, name: EdgesFlaws.entry(key)?.name ?? key, system: { key, points, ...extra } });
const rows = (...items) => EdgesFlaws.rows(items);

export async function run(t) {
  /* ── Aptitude reaches the magic tests, which carry no skill name (found 2026-12-24 with a real character's Aptitude: Sorcery) ── */
  { const r = rows(row('aptitude', 4, { target: 'Sorcery' })), tn = o => EdgesFlaws.tnMod(r, { skill: EdgesFlaws.skillOf(o) }).value;
    t.eq('Aptitude (Sorcery) is −1 on a cast, a dispel and the skill itself (SRComp p.18)', [{ isSpellRoll: true }, { isDispelRoll: true }, { skillName: 'Sorcery' }].map(tn), [-1, -1, -1]);
    t.eq('…not on conjuring, another skill, or dice that are not a skill test (reflected, anchored)', [{ isConjuringRoll: true }, { skillName: 'Pistols' }, { isSpellRoll: true, edgeSkill: '' }, {}].map(tn), [0, 0, 0, 0]);
    const c = rows(row('aptitude', 4, { target: 'Conjuring' }));
    t.eq('Aptitude (Conjuring): summoning and banishing', [{ isConjuringRoll: true }, { isBanishingRoll: true }].map(o => EdgesFlaws.tnMod(c, { skill: EdgesFlaws.skillOf(o) }).value), [-1, -1]);
    t.ok('every roll asks for its skill that way', /skill: EdgesFlaws\.skillOf\(options\)/.test(read('scripts/SR3EEdgesFlaws.js'))); }
  /* ── The catalogue: what is wired now, and what still says why not ────────────────────────────── */
  const sheetOnly = EdgesFlaws.CATALOG.filter(e => e.wired !== 'wired').map(e => e.key);
  for (const k of ['lightning-reflexes', 'daredevil', 'night-vision', 'night-blindness', 'focused-concentration', 'natural-immunity', 'resistance-to-pathogens', 'weak-immune-system',
    'water-sprite', 'blind', 'deaf', 'color-blind', 'codeslinger', 'cracker', 'codeblock', 'choker', 'combat-paralysis', 'simsense-vertigo', 'vehicle-empathy']) {
    t.ok(`${k} is wired into a hook`, EdgesFlaws.entry(k).wired === 'wired' && EdgesFlaws.entry(k).effects.length > 0);
  }
  t.ok('every entry still wired has no leftover "why"', EdgesFlaws.CATALOG.filter(e => e.wired === 'wired').every(e => e.why === ''));
  t.ok('what is left sheet-only is roleplaying, a GM\'s call, or has no test in the system', sheetOnly.length < 60 && sheetOnly.every(k => EdgesFlaws.entry(k).why.length > 3));
  t.ok('Jack Itch and Scorched are wired now (TODO 435), no longer sheet-only', ['jack-itch', 'scorched'].every(k => !sheetOnly.includes(k) && EdgesFlaws.entry(k).wired === 'wired' && EdgesFlaws.entry(k).effects.length > 0));
  t.eq('Bad Karma is -5 only (the rule text on SRComp p.29); the table\'s -6 is a misprint', EdgesFlaws.entry('bad-karma').options, [-5]);
  t.eq('Combat Paralysis is -4 and College Education +1', [EdgesFlaws.entry('combat-paralysis').options, EdgesFlaws.entry('college-education').options], [[-4], [1]]);
  t.ok('Police Record carries the parole and the swap, not "cut off"', /parole officer/.test(EdgesFlaws.entry('police-record').summary) && !/cut off at the end/.test(EdgesFlaws.entry('police-record').summary));
  t.eq('Vehicle Empathy has a rule: Handling -1, on p.32', [EdgesFlaws.entry('vehicle-empathy').page, EdgesFlaws.entry('vehicle-empathy').effects], [32, [{ k: 'handling', value: -1 }]]);
  t.ok('Blind, Deaf and Night Blindness are permanent (no Active box); Daredevil\'s box is "Used this session"', ['blind', 'deaf', 'night-blindness', 'color-blind'].every(k => !EdgesFlaws.entry(k).situational)
    && EdgesFlaws.entry('daredevil').situational && EdgesFlaws.entry('daredevil').activeLabel === 'Used this session');

  /* ── Perception: Blind, Deaf, Color Blind, Night Blindness ─────────────────────────────────────── */
  const eyes = rows(row('blind', -6), row('color-blind', -1), row('night-blindness', -2), row('deaf', -3));
  const sight = EdgesFlaws.senseOffers(eyes, { sense: 'sight', condition: 'Partial Light' });
  t.eq('sight, in partial light: Blind +6 ticked, Color Blind +4 offered unticked, no Night Blindness', sight.map(o => [o.key, o.value, o.checked]), [['blind', 6, true], ['color-blind', 4, false]]);
  t.is('only the ticked ones are summed (Color Blind is a box, not a given)', EdgesFlaws.senseTotal(sight), 6);
  const dark = EdgesFlaws.senseOffers(eyes, { sense: 'sight', condition: 'Minimal Light' });
  t.eq('Night Blindness bites in Minimal Light (+2)', dark.find(o => o.key === 'night-blindness')?.value, 2);
  t.ok('…and in Full Darkness, but not in Glare', EdgesFlaws.senseOffers(eyes, { sense: 'sight', condition: 'Full Darkness' }).some(o => o.key === 'night-blindness')
    && !EdgesFlaws.senseOffers(eyes, { sense: 'sight', condition: 'Glare' }).some(o => o.key === 'night-blindness'));
  t.eq('hearing: Deaf +4 only', EdgesFlaws.senseOffers(eyes, { sense: 'sound' }).map(o => [o.key, o.value, o.checked]), [['deaf', 4, true]]);
  t.eq('no eyes or ears to speak of: nothing offered', EdgesFlaws.senseOffers(rows(row('toughness', 3)), { sense: 'sight', condition: 'Full Darkness' }), []);
  t.ok('the warning lines for the GM windows name the page and the dark', EdgesFlaws.senseNotes(eyes, 'sight').some(n => /Night Blindness: \+2 to vision-based tests in Full Darkness or Minimal Light/.test(n) && /SRComp p\.20/.test(n))
    && EdgesFlaws.senseNotes(eyes, 'sight').every(n => !/hearing/.test(n)));
  const human = { system: { metatype: 'human' }, items: [row('night-vision', 2)] };
  t.ok('Night Vision gives a human natural low-light vision', detectVision(human).natural.some(n => n.column === 'lowLight' && /Night Vision/.test(n.source)));
  t.ok('…but a cybereye replaces it (SR3 p.299)', !detectVision({ system: { metatype: 'human' }, items: [row('night-vision', 2), { type: 'cyberware', name: 'Cybereyes', system: {} }] }).natural.some(n => n.column === 'lowLight'));
  t.is('…and an elf with the Edge has one low-light entry, not two', detectVision({ system: { metatype: 'elf' }, items: [row('night-vision', 2)] }).natural.filter(n => n.column === 'lowLight').length, 1);
  t.ok('no Edge, no low-light for a human', detectVision({ system: { metatype: 'human' }, items: [] }).natural.length === 0);
  t.ok('the vision reminder carries the Blind warning', /⚖ Blind: \+6 to vision-based tests/.test(visionReminder('Rook', detectVision({ system: { metatype: 'human' }, items: [row('blind', -6)] }))));

  /* ── The Surprise Test · SR3 p.109 ──────────────────────────────────────────────────────────────── */
  const lr = n => rows(row('lightning-reflexes', n));
  t.eq('Lightning Reflexes: +1 Reaction per two points, at most 3 (2, 4, 6 points → 1, 2, 3)', [2, 4, 6, 10].map(n => EdgesFlaws.surpriseMods(lr(n)).reaction), [1, 2, 3, 3]);
  t.eq('Combat Paralysis +2 and Deaf +4 to the Surprise TN', [EdgesFlaws.surpriseMods(rows(row('combat-paralysis', -4))).tn, EdgesFlaws.surpriseMods(rows(row('deaf', -3))).tn], [2, 4]);
  const plain = EdgesFlaws.surpriseTest(rows(), { reaction: 5 });
  t.eq('a plain Surprise Test is Reaction dice against TN 4', [plain.dice, plain.tn], [5, 4]);
  t.eq('an ambusher who delayed gets -2 (SR3 p.109)', EdgesFlaws.surpriseTest(rows(), { reaction: 5, ambusher: true }).tn, 2);
  const lrT = EdgesFlaws.surpriseTest(lr(4), { reaction: 5 });
  t.eq('Lightning Reflexes adds to the DICE and leaves the TN', [lrT.dice, lrT.tn, lrT.note], [7, 4, 'Lightning Reflexes +2 Reaction']);
  t.is('Combat Paralysis and an ambush: 4 + 2 - 2', EdgesFlaws.surpriseTest(rows(row('combat-paralysis', -4)), { reaction: 4, ambusher: true }).tn, 4);
  t.is('the TN never falls below 2', EdgesFlaws.surpriseTest(rows(), { reaction: 4, ambusher: true, extraTN: -5 }).tn, 2);
  t.eq('an adept\'s Surprise dice come in as extra dice', EdgesFlaws.surpriseTest(rows(), { reaction: 4, extraDice: 2 }).dice, 6);

  /* ── Disease and toxins ──────────────────────────────────────────────────────────────────────────── */
  t.eq('Resistance to Pathogens: a +1 Body die for disease, offered', EdgesFlaws.diseaseBonus(EdgesFlaws.summarize(rows(row('resistance-to-pathogens', 1)))), { label: 'Resistance to Pathogens (disease only, SRComp p.21)', situation: 'toxin', dice: 1, tn: 0, pool: 0 });
  t.is('Weak Immune System: -1 die', EdgesFlaws.diseaseBonus(EdgesFlaws.summarize(rows(row('weak-immune-system', -1)))).dice, -1);
  t.is('both cancel to nothing offered', EdgesFlaws.diseaseBonus(EdgesFlaws.summarize(rows(row('weak-immune-system', -1), row('resistance-to-pathogens', 1)))), null);
  t.is('none: nothing', EdgesFlaws.diseaseBonus(EdgesFlaws.summarize(rows())), null);
  const imm = rows(row('natural-immunity', 3, { target: 'Kamikaze' }));
  t.ok('Natural Immunity is said on a card for the drug it names (either way round, any case)', EdgesFlaws.immunityNotes(imm, 'kamikaze overdose', 5).length === 1 && EdgesFlaws.immunityNotes(imm, 'KAMIKAZE', 5).length === 1);
  t.eq('…and not for another drug, nor with no substance', [EdgesFlaws.immunityNotes(imm, 'Jazz', 5), EdgesFlaws.immunityNotes(imm, '', 5)], [[], []]);
  t.ok('one dose per Body / 2 days is harmless (Body 5 → 2 days, Body 1 → 1)', /every 2 days/.test(EdgesFlaws.immunityNotes(imm, 'Kamikaze', 5)[0]) && /every 1 day is/.test(EdgesFlaws.immunityNotes(imm, 'Kamikaze', 1)[0]));
  t.ok('a 1-point immunity covers natural diseases and toxins only', /1-point immunity covers natural/.test(EdgesFlaws.immunityNotes(rows(row('natural-immunity', 1, { target: 'Kamikaze' })), 'Kamikaze', 4)[0]));
  t.eq('an Edge with no target names nothing', EdgesFlaws.immunityNotes(rows(row('natural-immunity', 1)), 'Kamikaze', 4), []);

  /* ── Focused Concentration · SRComp p.28 ──────────────────────────────────────────────────────────── */
  const fc = EdgesFlaws.summarize(rows(row('focused-concentration', 2)));
  t.eq('the limit is Intelligence + 1, replacing the Sorcery limit (Int 5, Sorcery 3 → 6; Int 4, Sorcery 7 → 5)', [EdgesFlaws.sustainLimit(3, 5, fc), EdgesFlaws.sustainLimit(7, 4, fc)], [6, 5]);
  t.is('without it the limit is the Sorcery rating', EdgesFlaws.sustainLimit(3, 5, EdgesFlaws.summarize(rows())), 3);
  t.is('+1 per spell still applies', EdgesFlaws.sustainPerSpell(fc), 1);

  /* ── The Matrix · Codeslinger, Cracker, Codeblock, Choker ─────────────────────────────────────────── */
  const deck = rows(row('cracker', 4, { target: 'Access' }), row('choker', -2, { target: 'Index' }));
  t.eq('Cracker: +1 die on the subsystem it names', EdgesFlaws.matrixDice(deck, { subsystem: 'access', operation: 'System Test' }).dice, 1);
  t.eq('…and not on the next subsystem', EdgesFlaws.matrixDice(deck, { subsystem: 'control', operation: 'System Test' }).dice, 0);
  t.eq('Choker: -1 die on its subsystem', EdgesFlaws.matrixDice(deck, { subsystem: 'Index' }).dice, -1);
  t.is('Codeslinger matches the operation by name', EdgesFlaws.matrixDice(rows(row('codeslinger', 2, { target: 'Locate Access Node' })), { operation: 'locate access node' }).dice, 1);
  t.is('Codeblock takes a die off the operation it names', EdgesFlaws.matrixDice(rows(row('codeblock', -1, { target: 'Decrypt' })), { operation: 'Decrypt Data' }).dice, -1);
  t.is('an item with no target names nothing', EdgesFlaws.matrixDice(rows(row('cracker', 4)), { subsystem: 'access' }).dice, 0);
  t.is('the card says it: "Cracker +1 die"', EdgesFlaws.matrixNote(EdgesFlaws.matrixDice(deck, { subsystem: 'access' })), 'Cracker +1 die');

  /* ── Water Sprite, Vehicle Empathy, Daredevil, Simsense Vertigo ───────────────────────────────────── */
  t.eq('Water Sprite leaves a line on a swimming roll and none on a gun roll', [EdgesFlaws.rollNotes(rows(row('water-sprite', 3)), { skill: 'Athletics' }).length, EdgesFlaws.rollNotes(rows(row('water-sprite', 3)), { skill: 'Pistols' }).length], [1, 0]);
  t.eq('Vehicle Empathy lowers Handling by 1', [EdgesFlaws.handlingMod(rows(row('vehicle-empathy', 2))).value, EdgesFlaws.handlingMod(rows()).value], [-1, 0]);
  t.eq('Daredevil: has it, not yet used / used', [EdgesFlaws.daredevil(rows(row('daredevil', 3))), EdgesFlaws.daredevil(rows(row('daredevil', 3, { active: true }))).used], [{ has: true, used: false, id: 'daredevil' }, true]);
  t.is('no Daredevil, no point', EdgesFlaws.daredevil(rows(row('toughness', 3))).has, false);
  t.eq('Daredevil ✅: an unused point adds 1 to the Pool; a used one adds nothing and says so', [EdgesFlaws.daredevilGrant({ used: false, pool: 3 }), EdgesFlaws.daredevilGrant({ used: true, pool: 3 }).ok, EdgesFlaws.daredevilGrant({ used: true, pool: 3 }).to],
    [{ ok: true, from: 3, to: 4, warnings: [] }, false, 3]);
  t.eq('Daredevil ↺: a used point comes off the Pool, never below 0; an unused one, or an empty Pool, is said', [EdgesFlaws.daredevilTakeBack({ used: true, pool: 4 }).to, EdgesFlaws.daredevilTakeBack({ used: true, pool: 0 }).ok, EdgesFlaws.daredevilTakeBack({ used: false, pool: 4 }).ok, EdgesFlaws.daredevilTakeBack({ used: false, pool: 4 }).warnings.length], [3, false, false, 1]);
  t.eq('Daredevil session end: a used point comes off the Pool (never below 0) and the box clears; an unused Edge, or none, changes nothing', [
    EdgesFlaws.daredevilSessionEnd({ used: true, pool: 5 }), EdgesFlaws.daredevilSessionEnd({ used: true, pool: 0 }).to, EdgesFlaws.daredevilSessionEnd({ used: true, pool: 0 }).clearBox,
    EdgesFlaws.daredevilSessionEnd({ used: false, pool: 5 }), EdgesFlaws.daredevilSessionEnd({ has: false, used: true, pool: 5 }).ok],
    [{ ok: true, from: 5, to: 4, clearBox: true, warnings: [] }, 0, true, { ok: false, from: 5, to: 5, clearBox: false, warnings: [] }, false]);
  { const ef = read('scripts/SR3EEdgesFlaws.js'), ac = read('scripts/documents/SR3EActor.js'), main = read('scripts/sr3e.js');
    t.ok('the GM\'s Refresh ends Daredevil\'s session point, and a hand-cleared box does too, each as a Ledger line', /async refreshKarmaPool[\s\S]*?endDaredevilSession\(this/.test(ac)
      && /endDaredevilSession\(actor, \{ boxAlreadyClear: true/.test(main) && /Daredevil's point ends with the session/.test(ef) && /sr3eDaredevil: true/.test(ef) && /options\?\.sr3eDaredevil/.test(main)); }
  /* ── Initiative · TODO 436 — Simsense Vertigo (SRComp p.25), Combat Paralysis (SRComp p.22) ───────── */
  // Fixtures: Vertigo counts only while its Active box is ticked; Paralysis's minimum is base + ONE PER DIE (not 1 total), offered only on the first roll.
  t.eq('Simsense Vertigo: -1 Initiative while Active, nothing when the box is clear or for another Flaw', [
    EdgesFlaws.initiativeMod(rows(row('simsense-vertigo', -2, { active: true }))).value, EdgesFlaws.initiativeMod(rows(row('simsense-vertigo', -2))).value, EdgesFlaws.initiativeMod(rows(row('toughness', 3, { active: true }))).value], [-1, 0, 0]);
  t.is('…and the roll breakdown names it', EdgesFlaws.initiativeMod(rows(row('simsense-vertigo', -2, { active: true }))).note, 'Simsense Vertigo -1 (SRComp p.25)');
  const para = rows(row('combat-paralysis', -4));
  t.eq('Combat Paralysis: base 7 with 3 dice → the minimum is 10 (every die a 1), three dice shown', (({ score, dice }) => [score, dice])(EdgesFlaws.paralysisMinimum({ rows: para, first: true, base: 7, dice: 3 })), [10, [1, 1, 1]]);
  t.eq('…offered on the first roll only, and only to a character who has it', [EdgesFlaws.paralysisMinimum({ rows: para, first: true, base: 7, dice: 3 }).offer, EdgesFlaws.paralysisMinimum({ rows: para, first: false, base: 7, dice: 3 }).offer, EdgesFlaws.paralysisMinimum({ rows: rows(row('toughness', 3)), first: true, base: 7, dice: 3 }).offer], [true, false, false]);
  { const ac = read('scripts/documents/SR3EActor.js'), cb = read('scripts/documents/SR3ECombat.js');
    t.ok('the Initiative roll adds Vertigo to the base and shows it, and offers the minimum through a confirm', /EdgesFlaws\.initiativeMod\(efRows\)/.test(ac) && /base \+= vertigo\.value/.test(ac) && /EdgesFlaws\.paralysisMinimum\(\{ rows: efRows, first: !!options\.firstOfCombat/.test(ac) && /takeMinimum \? para\.dice/.test(ac));
    t.ok('the combat flags a combatant with no Initiative yet as the first roll', /rollInitiative\(\{ firstOfCombat: c\.initiative == null \}\)/.test(cb)); }
  { const ac = read('scripts/documents/SR3EActor.js');
    t.ok('a vehicle\'s Initiative from its rigger carries Simsense Vertigo, in the VCR roll and the RCD roll, and shows it in the breakdown (maintainer 2026-12-21)',
      /vcrReaction\(reactionBase, vcrLevel\) \+ wm - jam \+ vertigo\.value/.test(ac) && /\+ \(rigger\.system\.woundMod \?\? 0\) \+ vertigo\.value/.test(ac) && (ac.match(/EdgesFlaws\.initiativeModOf\(rigger\.items\)/g) ?? []).length === 2 && /\$\{vertPart\}/.test(ac)); }
  /* ── Jack Itch and Scorched · TODO 435 — SRComp pp.28-29 ──────────────────────────────────────────── */
  // Fixtures differ between readings: Willpower 4 → +1 at 4 minutes (not at 1), +2 at 8; the cap is +8 and it frenzies THERE; the fade is per (Willpower ÷ 2).
  t.eq('Jack Itch: nothing before Willpower minutes, +1 at Willpower, +2 at twice that', [3, 4, 7, 8, 11].map(m => EdgesFlaws.jackItch({ willpower: 4, jacked: m }).level), [0, 1, 1, 2, 2]);
  t.eq('…+8 is the cap, and the frenzy warning starts there (at 32 minutes for Willpower 4), not before', [EdgesFlaws.jackItch({ willpower: 4, jacked: 28 }), EdgesFlaws.jackItch({ willpower: 4, jacked: 32 }).frenzy, EdgesFlaws.jackItch({ willpower: 4, jacked: 90 }).level],
    [{ level: 7, frenzy: false, minutesToNext: 4 }, true, 8]);
  t.eq('Jack Itch fades by 1 every Willpower ÷ 2 minutes after unjacking, never below 0', [EdgesFlaws.jackItchFade({ willpower: 4, level: 5, minutes: 1 }), EdgesFlaws.jackItchFade({ willpower: 4, level: 5, minutes: 4 }), EdgesFlaws.jackItchFade({ willpower: 4, level: 5, minutes: 99 })], [5, 3, 0]);
  t.eq('Jack Itch adds its stored level to every test only while Active, and says so', [EdgesFlaws.tnMod(rows(row('jack-itch', -1, { active: true, level: 3 })), {}).value, EdgesFlaws.tnMod(rows(row('jack-itch', -1, { active: false, level: 3 })), {}).value, EdgesFlaws.tnMod(rows(row('jack-itch', -1, { active: true, level: 0 })), {}).value], [3, 0, 0]);
  t.eq('Scorched: found on the character, absent on another', [EdgesFlaws.scorched(rows(row('scorched', -1))).has, EdgesFlaws.scorched(rows(row('phobia', -1))).has], [true, false]);
  const efv = read('scripts/data/edges-flaws-view.mjs'), efSrc = read('scripts/SR3EEdgesFlaws.js');
  t.ok('the row has a 🧠 Itch button, the dialog stores the level and ticks Active, and the +8 frenzy is only said', /data-ef-act="jackItch"/.test(efv) && /case 'jackItch':/.test(efSrc)
    && /'system\.level': out\.level, 'system\.active': out\.level > 0/.test(efSrc) && /nothing is applied/.test(efSrc) && /render: \(_ev, dialog\)/.test(efSrc));
  t.ok('the item model stores the itch', /level:\s+new NumberField\(\{ integer: true, initial: 0, min: 0 \}\)/.test(read('scripts/data/ItemDataModels.js').slice(read('scripts/data/ItemDataModels.js').indexOf('class EdgeFlawData'))));
  t.ok('psychotropic IC checks Scorched: no Willpower Test offered, the Flaw offered instead, a GM override, and the monthly shrug-off dropped', /IC\.psychoTestOffered\(\{ scorched: SR3EOrthoIC\.isScorched/.test(read('scripts/SR3EOrthoIC.js'))
    && /test: 'willGM'/.test(read('scripts/SR3EOrthoIC.js')) && /IC\.psychoImplantedFor\(\{ successes: res\.successes, scorched \}\)/.test(read('scripts/SR3EOrthoIC.js')) && /psychoCare\(\{[^}]*scorched \}\)/.test(read('scripts/SR3EOrthoIC.js')));
  t.is('Simsense Vertigo adds +1 to every test only while Active is ticked', [EdgesFlaws.tnMod(rows(row('simsense-vertigo', -2)), {}).value, EdgesFlaws.tnMod(rows(row('simsense-vertigo', -2, { active: true })), {}).value].join(), '0,1');

  /* ── Ambidexterity is the Edge alone, and the migration that carried the old box over ───────────────── */
  t.eq('the old value goes up to the next point the book offers (0, 1, 2, 3, 5, 7, 9, 12)', [0, 1, 2, 3, 5, 7, 9, 12].map(v => AmbidexterityMigration.points(v)), [0, 2, 2, 4, 6, 8, 8, 8]);
  const chr = (legacy, items = [], type = 'character') => ({ type, system: { legacyAmbidexterity: legacy }, items });
  const made = AmbidexterityMigration.migrate(chr(4));
  t.eq('an actor with the old box at 4 and no Edge gets the Edge at 4 points', [made?.creates.length, made?.creates[0].type, made?.creates[0].system.key, made?.creates[0].system.points], [1, 'edgeflaw', 'ambidexterity', 4]);
  t.is('…taken "in play", so no creation balance is disturbed', made.creates[0].system.origin, 'play');
  t.is('an actor that already has the Edge is left alone', AmbidexterityMigration.migrate(chr(4, [row('ambidexterity', 2)])), null);
  t.is('…so a second run makes nothing (idempotent)', AmbidexterityMigration.migrate(chr(4, made.creates.map(c => ({ ...c, id: 'x' })))), null);
  t.eq('an old value of 0, an NPC without one and a vehicle make nothing', [AmbidexterityMigration.migrate(chr(0)), AmbidexterityMigration.migrate(chr(0, [], 'npc')), AmbidexterityMigration.migrate(chr(6, [], 'vehicle'))], [null, null, null]);
  t.is('an NPC with the old value migrates too', AmbidexterityMigration.migrate(chr(2, [], 'npc'))?.creates[0].system.points, 2);
  t.is('a raw stored `ambidexterity` is read too', AmbidexterityMigration.legacyOf({ system: { ambidexterity: 6 } }), 6);
  t.eq('the old value is put away once it is done', [AmbidexterityMigration.clearDelta(chr(4)), AmbidexterityMigration.clearDelta(chr(0))], [{ 'system.legacyAmbidexterity': 0 }, null]);
  const pack = [...packEntries('cc').values()][0];
  const { points: _p, origin: _o, gmApproved: _g, gainedFor: _f, ...rest } = made.creates[0].system;
  const { points: _p2, origin: _o2, gmApproved: _g2, gainedFor: _f2, ...packRest } = pack.system;
  t.eq('the Edge it makes is the sr3e-cc-edges-flaws entry, at the migrated points', [made.creates[0].name, rest], [pack.name, packRest]);
  t.is('TwoWeapon reads the Edge, and the ambidexterity Edge is capped at 8', [TwoWeapon.ambidexterity({ derived: { edgeFlaw: EdgesFlaws.summarize(rows(row('ambidexterity', 6))) } }), TwoWeapon.ambidexterity({ ambidexterity: 8 })].join(), '6,0');

  /* ── The retired quality type ────────────────────────────────────────────────────────────────────────── */
  const q = (o = {}) => ({ type: 'quality', name: 'Sharp Eyes', img: 'icons/svg/aura.svg', system: { qualityType: 'positive', karmaCost: 3, description: '<p>Sees well.</p>', ...o.system }, ...o });
  t.eq('a positive quality is an Edge worth its cost', [QualityMigration.plan(q())?.create?.type, QualityMigration.plan(q())?.create?.system?.points], ['edgeflaw', 3]);
  t.is('a negative one is a Flaw (-2)', QualityMigration.plan(q({ system: { qualityType: 'negative', karmaCost: 2 } }))?.create?.system?.points, -2);
  t.eq('it keeps its name and description', [QualityMigration.plan(q())?.create?.name, QualityMigration.plan(q())?.create?.system?.description], ['Sharp Eyes', '<p>Sees well.</p>']);
  t.is('one with a name and no cost is still kept (0 points)', QualityMigration.plan(q({ system: { karmaCost: 0, description: '' } }))?.create?.system?.points, 0);
  t.eq('only an empty one is deleted', [QualityMigration.plan({ type: 'quality', name: 'Quality', system: { karmaCost: 0 } }), QualityMigration.plan(q({ name: 'Quality', system: { karmaCost: 0, description: '<p>x</p>' } }))?.create?.name], [{ drop: true }, 'Quality']);
  t.is('anything that is not a quality is not touched', QualityMigration.plan({ type: 'gear', name: 'x' }), null);

  /* ── Nullsheen: the id-to-catalogue map ────────────────────────────────────────────────────────────── */
  t.eq('an id matches', NullsheenEdges.match({ id: 'combat-paralysis', name: 'whatever' })?.key, 'combat-paralysis');
  t.eq('the one differently-spelled id is aliased', NullsheenEdges.match({ id: 'good-looking-knows-it' })?.key, 'good-looking-and-knows-it');
  t.is('no id: the name matches, punctuation and case aside', NullsheenEdges.match({ name: "UGLY and doesn't care" })?.key, 'ugly-and-doesnt-care');
  t.is('nothing matches: null', NullsheenEdges.match({ id: 'zzz', name: 'Nope' }), null);
  t.eq('cost: an Edge is positive, a Flaw negative, whatever sign was exported', [NullsheenEdges.points(4, 'edge'), NullsheenEdges.points(-4, 'edge'), NullsheenEdges.points(5, 'flaw'), NullsheenEdges.points(-5, 'flaw')], [4, 4, -5, -5]);
  t.eq('no cost: the book\'s first value, signed', [NullsheenEdges.item({ id: 'toughness' }, 'edge').data.system.points, NullsheenEdges.item({ id: 'uncouth' }, 'flaw').data.system.points], [3, -2]);
  t.is('Nullsheen\'s cost is kept even where the book does not offer it', NullsheenEdges.item({ id: 'lightning-reflexes', cost: 3 }, 'edge').data.system.points, 3);
  const batch = NullsheenEdges.items({ edges: [{ id: 'toughness', cost: 3 }, { id: 'nope', name: 'Nope', cost: 2 }], flaws: [{ id: 'uncouth', cost: -2 }] });
  t.eq('a batch counts its edges, flaws and strays', [batch.items.length, batch.edges, batch.flaws, batch.unmatched, batch.warnings.length], [3, 2, 1, 1, 1]);
  t.eq('no lists is no items (never throws)', NullsheenEdges.items({}).items, []);
  const ns = read('scripts/data/nullsheen-edges.mjs');
  t.ok('the id goes through the alias table first, and a name match is the fallback', /EdgesFlaws\.entry\(ALIASES\[id\] \?\? id\)/.test(ns) && /return EdgesFlaws\.CATALOG\.find\(e => norm\(e\.name\) === name\) \?\? null;/.test(ns));
  t.ok('night vision is added to the natural eyes in detectVision, but only while they are not replaced', /!replacedBy && EdgesFlaws\.hasLowLight\(efRows\)/.test(read('scripts/SR3ECombatModifiers.js')));
  t.ok('the two-weapon rule reads the Edge\'s summary field', /const edge = Math\.trunc\(Number\(sys\?\.derived\?\.edgeFlaw\?\.ambidexterity\) \|\| 0\);/.test(read('scripts/data/two-weapon.mjs')));

  /* ── Source level: the hooks are really wired ───────────────────────────────────────────────────────── */
  const actor = read('scripts/documents/SR3EActor.js'), ef = read('scripts/SR3EEdgesFlaws.js'), perc = read('scripts/SR3EPerception.js'), sheet = read('scripts/sheets/SR3EActorSheet.js');
  const sr3e = read('scripts/sr3e.js'), mig = read('scripts/SR3EMigrations.js'), models = read('scripts/data/ActorDataModels.js'), sysj = JSON.parse(read('system.json'));
  t.ok('the Perception dialog offers the sense Edges and Flaws as boxes and adds only the ticked ones', /EdgesFlaws\.senseOffers\(efRows/.test(perc) && /EdgesFlaws\.senseTotal\(offers\)/.test(perc) && /class="pc-ef"/.test(perc));
  t.ok('the Surprise Test button is on the sheet and the dialog rolls with the Edges already in the numbers', /data-action="openSurprise"/.test(sheet) && /openSurprise:\s+SR3EActorSheet\._onOpenSurprise/.test(sheet)
    && /EdgesFlaws\.surpriseTest\(rows,/.test(ef) && /skipEdgeFlaw: true/.test(ef));
  t.ok('the resist card says Natural Immunity, from the drug\'s name', /EdgesFlaws\.immunityNotes\(EdgesFlaws\.rows\(this\.items\), payload\.substance/.test(actor) && /substance: p\.what/.test(read('scripts/SR3EDrugs.js')));
  t.ok('disease dice are a situational offer on the Body roll', /EdgesFlaws\.diseaseBonus\(edgeFlaw\)/.test(actor) && /situation: 'toxin'/.test(read('scripts/data/edges-flaws.mjs')));
  t.ok('sustaining is limited by Intelligence + 1 with Focused Concentration, in the warning and on the sheet', /Sustaining\.overLimit\(next, SR3EActor\.sustainLimit\(this\)\)/.test(actor) && /A\.sustainLimit\(actor\)/.test(sheet));
  t.ok('both Matrix rolls add the Edge dice', (actor.match(/SR3EEdgesFlaws\.matrixFor\(this,/g) ?? []).length === 2 && /deckerDice = Math\.max\(1, deckerDice \+ efMatrix\.dice\);/.test(actor) && /hackRating \+ hackSpent \+ efMatrix\.dice/.test(actor));
  t.ok('a swimming roll carries the Water Sprite line', /EdgesFlaws\.rollNotes\(rows, ctx\)/.test(ef));
  t.ok('the Driving Test uses Vehicle Empathy for the Handling, and again when the road changes', /EdgesFlaws\.handlingMod\(EdgesFlaws\.rows\(tester\?\.items\)\)/.test(read('scripts/sheets/SR3EVehicleSheet.js')) && /defTnMod \+ sideAdd \+ efHandling\.value;/.test(read('scripts/sheets/SR3EVehicleSheet.js')) && (read('scripts/sheets/SR3EVehicleSheet.js').match(/\+ efHandling\.value;/g) ?? []).length === 2);
  const dd = ef.slice(ef.indexOf('static async useDaredevil'), ef.indexOf('/** 🎲 Cursed Karma'));
  t.ok('Daredevil\'s button only posts a request card: the Pool and the box are written by the GM\'s ✅ alone', /case 'daredevil':/.test(ef)
    && !/\.update\(/.test(dd.slice(0, dd.indexOf('static async grantDaredevil')))
    && /sr-edgeflaw-btn/.test(dd.slice(0, dd.indexOf('static async grantDaredevil'))));
  t.ok('the ✅ adds the Pool point through a Ledger reason and ticks the box; its card carries a GM ↺', /'system\.karmaPool': g\.to \}, \{ ledgerReason: 'Daredevil: the session/.test(dd) && /'system\.active': true/.test(dd) && /daredevilUndo/.test(dd)
    && /p\.kind === 'daredevil'\) return SR3EEdgesFlaws\.grantDaredevil/.test(ef) && /p\.kind === 'daredevilUndo'\) return SR3EEdgesFlaws\.takeBackDaredevil/.test(ef));
  t.ok('both Daredevil buttons ride the GM-only one-shot Edge/Flaw button', /'\.sr-edgeflaw-btn', 'edgeflaw', 'The GM decides about Edges and Flaws\.'/.test(sr3e));
  t.ok('the migrations: Ambidexterity into the Edge, and the retired quality', /fixActorItems: actor => AmbidexterityMigration\.migrate\(actor\)/.test(mig) && /fixWorld: \(\) => SR3EMigrations\._convertQualities\(\)/.test(mig));
  t.ok('the quality conversion walks the invalid documents of items, actors and unlinked tokens, and never throws', /invalidDocumentIds/.test(mig) && /getInvalid/.test(mig) && /t\.actorLink/.test(mig) && /catch \(e\) \{ log\(/.test(mig));
  t.ok('the old field is gone from both actor models, and a holder carries the value to the migration', !/\n\s+ambidexterity:\s+new NumberField/.test(models) && (models.match(/legacyAmbidexterity:/g) ?? []).length === 2 && (models.match(/static migrateData\(source\)/g) ?? []).length === 2);
  t.ok('the quality type is gone from system.json, the data models, the registry and the item sheet', !sysj.documentTypes.Item.quality && !/class QualityData/.test(read('scripts/data/ItemDataModels.js'))
    && !/QualityData/.test(sr3e) && !/case 'quality':/.test(read('scripts/sheets/SR3EItemSheet.js')));
  t.ok('the importer helper is registered on game.sr3e by name', /game\.sr3e = \{[^}]*\bNullsheenEdges\b/.test(sr3e));
  t.ok('the importer asks the helper, with the notes line as its fallback', /game\.sr3e\.NullsheenEdges\?\.items\(cj\)/.test(read('scripts/macros/import-sr3-character.js')) && /_efImport \? '' : _edgesFlawsNotes\(cj\)/.test(read('scripts/macros/import-sr3-character.js')));
}
