/** Orthodox cybercombat against icons · SR3 pp.221-227 · TODO 388. Pure rules, plus the card wiring. */
import { readFileSync } from 'node:fs';
import { OrthodoxCybercombat as C } from '../scripts/data/orthodox-cybercombat.mjs';

export const name = 'orthodox-cybercombat';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const prog = (id, label, rating, extra = {}) => ({ id, name: label, type: 'program', system: { rating, ...extra } });

export async function run(t) {
  /* ── Target numbers and levels (p.224) ── */
  t.eq('to hit an Intruding icon: Blue 6 … Red 3', ['Blue', 'Green', 'Orange', 'Red'].map(c => C.targetTN(c, 'intruding')), [6, 5, 4, 3]);
  t.eq('to hit a Legitimate icon: Blue 3 … Red 6', ['Blue', 'Green', 'Orange', 'Red'].map(c => C.targetTN(c, 'legitimate')), [3, 4, 5, 6]);
  t.eq('IC damage level by code', ['Blue', 'Green', 'Orange', 'Red'].map(c => C.icLevel(c)), ['M', 'M', 'S', 'S']);
  t.eq('an Attack utility carries its own level (p.221)',
    ['Attack (Light)', 'Attack (Moderate)', 'Attack (Serious)', 'Attack (Deadly)', 'Attack-S', 'Attack'].map(n => C.utilityLevel(n)),
    ['L', 'M', 'S', 'D', 'S', null]);
  t.eq('loaded Attack utilities, best first; crashed ones and other programs left out',
    C.attackPrograms([prog('a', 'Attack (Light)', 4), prog('b', 'Attack (Serious)', 6), prog('c', 'Attack (Deadly)', 8, { tarState: 'crashed' }),
      prog('d', 'Armor', 4)]).map(p => [p.id, p.rating, p.level]), [['b', 6, 'S'], ['a', 4, 'L']]);

  /* ── The Damage Resistance Test (p.226) ── */
  t.is('TN = Power − Armor (Cassie: 6S, Armor 4 → 2)', C.resistTN({ power: 6, armor: 4 }), 2);
  t.is('…never below 2', C.resistTN({ power: 3, armor: 5 }), 2);
  t.is('Hardening comes off too, when black IC passes it (p.206)', C.resistTN({ power: 10, armor: 2, hardening: 1 }), 7);
  t.eq('the best working Armor utility', C.armorProgram([prog('x', 'Armor', 3), prog('y', 'Armour', 5), prog('z', 'Armor', 9, { tarState: 'corrupted' })]),
    { id: 'y', rating: 5 });
  t.eq('no Armor loaded', C.armorProgram([]), null);
  t.is('Armor loses 1 Rating Point when damage gets through (p.222)', C.degradedArmor(4), 3);
  t.is('…never below 0', C.degradedArmor(0), 0);

  /* ── Staging: net successes, both ways (p.226) ── */
  const r = (atkHits, resHits, level = 'M') => C.resolve({ atkHits, resHits, level });
  t.eq('Cassie: 3 vs 4 is 1 net — not staged down, Serious stands', [r(3, 4, 'S').level, r(3, 4, 'S').boxes], ['S', 6]);
  t.eq('a tie leaves the base level: there is no evasion', [r(2, 2).damaged, r(2, 2).level], [true, 'M']);
  t.eq('2 net to the attacker stages up', r(3, 1).level, 'S');
  t.eq('2 net to the target stages down', r(1, 3).level, 'L');
  t.eq('…and below Light the icon takes nothing', [r(1, 5).hit, r(1, 5).damaged, r(1, 5).boxes], [true, false, 0]);
  t.eq('Deadly is the top', [r(12, 0).level, r(12, 0).boxes], ['D', 10]);
  t.eq('no attack successes is a miss', [r(0, 0).hit, r(0, 0).damaged], [false, false]);
  t.eq('black IC\'s test on the decker starts from the attack\'s own successes (p.230)',
    [C.stagedUp('S', 2), C.stagedUp('S', 1), C.stagedUp('M', 9)], ['D', 'S', 'D']);

  /* ── The icon's Condition Monitor, simsense overload, the other utilities (TODO 403, 405) ── */
  t.eq('the monitor modifies the icon\'s own tests: Light +1, Moderate +2, Serious +3 (p.125, p.226)',
    [0, 1, 2, 3, 5, 6, 9, 10].map(b => C.cmPenalty(b)), [0, 1, 1, 2, 2, 3, 3, 3]);
  t.eq('simsense overload TN: Light 2, Moderate 3, Serious 5; Deadly crashes the icon and tests nothing (p.226-227)',
    ['L', 'M', 'S', 'D'].map(l => C.simsenseTN(l)), [2, 3, 5, null]);
  t.eq('overload only from white or gray IC — not black IC, not a decker\'s utility (p.227)',
    [C.simsenseApplies({ attackerIsIC: true, blackIC: false }), C.simsenseApplies({ attackerIsIC: true, blackIC: true }),
      C.simsenseApplies({ attackerIsIC: false, blackIC: false })], [true, false, false]);
  t.eq('Deadly crashes outright', ['L', 'M', 'S', 'D'].map(l => C.crashesOutright(l)), [false, false, false, true]);
  t.eq('an IC icon\'s monitor fills and crashes at 10 (p.226)',
    [C.addBoxes(0, 3), C.addBoxes(8, 6), C.addBoxes(10, 1)],
    [{ value: 3, crashed: false, newlyCrashed: false }, { value: 10, crashed: true, newlyCrashed: true },
      { value: 10, crashed: true, newlyCrashed: false }]);
  t.eq('offensive utilities are told apart by name',
    ['Attack (Serious)', 'Black Hammer', 'Killjoy', 'Slow', 'Armor', 'Blackhammer'].map(n => C.offensiveKind(n)),
    ['attack', 'blackHammer', 'killjoy', 'slow', null, 'blackHammer']);
  t.eq('the attack list now includes Black Hammer, Killjoy and Slow, crashed copies left out',
    C.offensivePrograms([prog('a', 'Attack (Light)', 4), prog('h', 'Black Hammer', 6), prog('k', 'Killjoy', 3), prog('s', 'Slow', 5),
      prog('x', 'Slow', 9, { tarState: 'crashed' }), prog('d', 'Armor', 4)]).map(p => [p.id, p.kind]),
    [['h', 'blackHammer'], ['s', 'slow'], ['a', 'attack'], ['k', 'killjoy']]);
  t.eq('Black Hammer acts as lethal black IC, Killjoy as non-lethal (p.221)', [C.blackType('blackHammer'), C.blackType('killjoy'), C.blackType('attack')],
    ['Black IC (Lethal)', 'Black IC (Non-lethal)', null]);

  /* ── The cards ── */
  const actor = read('scripts/documents/SR3EActor.js');
  const between = (a, b) => actor.slice(actor.indexOf(a), actor.indexOf(b, actor.indexOf(a) + a.length));
  const icia = between('async rollOrthodoxICAttack()', 'static async handleOrthodoxICAttackRoll');
  t.ok('the IC attack rolls no Cybercombat skill to evade', !/cybercombat\/i|items\.find/.test(icia));
  t.ok('…the decker\'s dice are their persona\'s Bod', /const bod\s+= deckerActor\.system\.orthodoxDeck\?\.bod \?\? 0;/.test(icia)
    && /const defSkillDice = bod;/.test(icia));
  t.ok('…Hardening only for black IC', /const hardening\s+= OrthodoxBlackIC\.kind\(icType\) \?/.test(icia));
  t.ok('…with an Armor field in the decker\'s corner', icia.includes('class="sr-icia-def-armor"'));
  const roll = between('static async handleOrthodoxICAttackRoll', 'static _orthoBlackICHtml');
  t.ok('the resist TN is computed from the submitted Armor',
    /OrthodoxCybercombat\.resistTN\(\{ power: ctx\.atkPower, armor, hardening: ctx\.hardening \}\)/.test(roll)
    && /'ortho-ic', \{ \.\.\.ctx, armor \}/.test(roll));
  const post = between('static async _postOrthoICAttackResult', 'static _stageText');
  t.ok('the result stages by net successes and offers the Armor loss',
    post.includes('OrthodoxCybercombat.resolve(') && post.includes('sr-armor-degrade-btn') && !/evades/.test(post));
  const sr3e = read('scripts/sr3e.js');
  t.ok('the Armor button is gated to the decker', /sr-armor-degrade-btn[\s\S]{0,300}_mineId\(pl\.deckerActorId\)/.test(sr3e));

  const occ = between('async rollOrthodoxCybercombat()', 'async rollOrthodoxICAttack()');
  t.ok('the decker\'s attack reads the Legitimate column', /targetTN\(secCode, status\)/.test(occ) && /statusOf = t => \(t\.type === 'ic' \? 'legitimate'/.test(occ));
  t.ok('…and takes Power and level from the Attack utility, not MPCP or the IC table',
    occ.includes('OrthodoxCybercombat.offensivePrograms(this.items)') && !/deck\.mccp|_orthoICDmgLevel/.test(occ));
  const occPost = actor.slice(actor.indexOf('static async _postOrthoCCResult'));
  t.ok('the IC\'s resistance stages by net successes too', occPost.includes('OrthodoxCybercombat.resolve('));
}
