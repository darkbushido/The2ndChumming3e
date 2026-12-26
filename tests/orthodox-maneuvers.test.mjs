/** Orthodox cybercombat maneuvers and Slow · SR3 pp.224-225, p.224 · TODO 405. Pure rules, plus the wiring. */
import { OrthodoxManeuvers as M, utilityRating } from '../scripts/data/orthodox-maneuvers.mjs';
import { readSource as read } from './helpers/source.mjs';

export const name = 'orthodox-maneuvers';

export async function run(t) {
  /* ── The Opposed Test: Evasion against Sensor, Cloak and Lock-On on the target numbers (p.224-226) ── */
  t.eq('Cybersushi: Evasion 6, Cloak 2 vs Sensor 5, Lock-On 3 — each TN is the other\'s attribute less the utility (p.226)',
    M.sides({ evasion: 6, cloak: 2 }, { sensor: 5, lockOn: 3 }), { atkDice: 6, atkTN: 3, defDice: 5, defTN: 3 });
  t.eq('…against a host: Security Value 8 as the Sensor, Cloak 4 → TN 4 (the book\'s Evade Detection example)',
    M.sides({ evasion: 6, cloak: 4 }, { sensor: 8 }).atkTN, 4);
  t.is('a TN never falls below 2', M.sides({ evasion: 3, cloak: 9 }, { sensor: 4 }).atkTN, 2);
  t.eq('an icon\'s own Condition Monitor modifier raises its own TN only',
    [M.sides({ evasion: 6, cm: 2 }, { sensor: 5, cm: 1 })].map(s => [s.atkTN, s.defTN])[0], [7, 7]);
  t.eq('Cloak and Lock-On are the best working copy loaded; a crashed one counts for nothing',
    [utilityRating([{ type: 'program', name: 'Cloak', system: { rating: 2 } }, { type: 'program', name: 'Cloak', system: { rating: 5, tarState: 'crashed' } }], M.CLOAK),
      utilityRating([{ type: 'program', name: 'Lock-On', system: { rating: 3 } }], M.LOCK_ON), utilityRating([], M.CLOAK)], [2, 3, 0]);

  /* ── Success contest (p.224) ── */
  t.eq('more successes wins and the net is kept; a tie fails; no successes always fails',
    [M.outcome(3, 1), M.outcome(2, 2), M.outcome(0, 0), M.outcome(1, 4)],
    [{ winner: 'mover', net: 2 }, { winner: 'none', net: 0 }, { winner: 'none', net: 0 }, { winner: 'other', net: 3 }]);

  /* ── Evade detection (p.225): Sushi's 3 against 1 is 2 turns, one tally point shortens it ── */
  t.eq('evading for the net successes, less a turn per tally point added', [M.evadeTurns(2), M.evadeTurns(2, 2), M.evadeTurns(2, 5)], [2, 0, 0]);

  /* ── Parry and position (p.225) ── */
  let s = M.withParry(M.EMPTY, 2, 'icA');
  t.eq('a parry adds its net to attacks against the icon, from the named attacker only', [M.parryTN(s, 'icA'), M.parryTN(s, 'icB'), M.parryTN(s, '')], [2, 0, 2]);
  t.eq('a parry with no named opponent counts against anyone', M.parryTN(M.withParry(M.EMPTY, 1), 'whoever'), 1);
  t.eq('position attack: the net lowers the next TN, or raises the Power',
    [M.positionEffect(M.withPosition(M.EMPTY, 'tn', 1)), M.positionEffect(M.withPosition(M.EMPTY, 'power', 3)), M.positionEffect(M.EMPTY)],
    [{ tn: -1, power: 0 }, { tn: 0, power: 3 }, { tn: 0, power: 0 }]);
  t.eq('the opponent\'s position attack leaves the parry standing (p.225)', M.withPosition(s, 'tn', 1).parry, { net: 2, against: 'icA' });
  const spent = M.afterAttack(M.withPosition(M.EMPTY, 'tn', 2), s, 'icA');
  t.eq('the attack spends the attacker\'s position bonus and the target\'s parry', [spent.attacker.position, spent.target.parry], [null, null]);
  t.eq('…but a parry held against someone else is not spent by this attacker', M.afterAttack(M.EMPTY, s, 'icB').target.parry, { net: 2, against: 'icA' });
  t.eq('evading detection ends the parry on either icon; the evader keeps the turns',
    [M.afterEvade(s, { evader: true, turns: 2 }), M.afterEvade(s)].map(x => [x.parry, x.evadingTurns]), [[null, 2], [null, 0]]);

  /* ── Slow (SR3 p.222, Opposed Test p.39) ── */
  t.eq('each side\'s TN is the other\'s Rating: Slow 6 vs Security Value 4', M.slowTest({ rating: 6, securityValue: 4 }), { deckerDice: 6, deckerTN: 4, icDice: 4, icTN: 6 });
  t.eq('…never below 2', [M.slowTest({ rating: 1, securityValue: 1 }).deckerTN, M.slowTest({ rating: 1, securityValue: 1 }).icTN], [2, 2]);
  t.is('…the decker\'s own modifiers are added to their TN', M.slowTest({ rating: 6, securityValue: 4, mods: 2 }).deckerTN, 6);
  t.is('…and not to the IC\'s', M.slowTest({ rating: 6, securityValue: 4, mods: 2 }).icTN, 6);
  t.eq('Slow: 1 action lost per 2 net successes; the IC winning costs nothing',
    [M.slowOutcome(5, 1), M.slowOutcome(4, 3), M.slowOutcome(2, 2), M.slowOutcome(1, 6)].map(o => o.lost), [2, 0, 0, 0]);
  t.eq('reactive IC is not vulnerable to Slow', [M.slowWorks(true), M.slowWorks(false)], [true, false]);

  /* ── The wiring (TODO 403, 405) ── */
  const actor = read('scripts/documents/SR3EActor.js');
  const between = (a, b) => actor.slice(actor.indexOf(a), actor.indexOf(b, actor.indexOf(a) + a.length));
  const oc = read('scripts/SR3EOrthoCyber.js');
  const sr3e = read('scripts/sr3e.js');

  t.ok('maneuvers and Slow have their opposed result; overload its follow-up',
    /'ortho-maneuver': \['SR3EOrthoCyber', 'onManeuver'\]/.test(actor) && /'ortho-slow':\s+\['SR3EOrthoCyber', 'onSlow'\]/.test(actor)
    && /simsense:\s+\['SR3EOrthoCyber', 'simsenseRolled'\]/.test(actor));
  t.ok('a maneuver is a Simple Action, charged to the ledger', oc.includes("charge(actor, 'orthoManeuver'"));
  const { ACTIONS } = await import('../scripts/data/action-economy.mjs');
  t.eq('…and so is every Orthodox cybercombat attack (p.224, p.226)', [ACTIONS.orthoManeuver.cost, ACTIONS.orthoCybercombat.cost], ['simple', 'simple']);
  const occ = between('async rollOrthodoxCybercombat()', 'async rollOrthodoxICAttack()');
  t.ok('the decker\'s attack charges the Simple action, not the Matrix Complex', occ.includes("charge(this, 'orthoCybercombat'") && !occ.includes("'matrixAction'"));
  t.ok('…its TN carries the decker\'s own Condition Monitor (p.226)', /OrthodoxCybercombat\.cmPenalty\(sys\.orthodoxMatrixCM\?\.value\)/.test(occ));
  t.ok('…it may target another decker\'s persona, and offers Black Hammer, Killjoy and Slow',
    occ.includes('SR3EOrthoCyber.opponents(this)') && occ.includes('offensivePrograms(this.items)') && occ.includes("prog?.kind === 'slow'")
    && occ.includes('OrthodoxCybercombat.blackType(prog?.kind)') && occ.includes('postOrthoICAttackCard(this, host, targetActor'));
  t.ok('…a persona target goes to the persona card, not the IC one', /if \(targetActor\.type !== 'ic'\) \{\s*\/\/ A persona/.test(occ));
  t.ok('…a Black Hammer aimed at IC is warned about, never refused', /aimed at a decker[\s\S]{0,120}resolving it as an ordinary attack/.test(occ));
  t.ok('…the position and parry bonuses are spent by the attack', occ.includes('SR3EOrthoCyber.spendStances(this, targetActor)'));
  const icAtk = between('async rollOrthodoxICAttack()', 'static async postOrthoICAttackCard');
  t.ok('the IC\'s attack TN carries its own monitor and any recorded bonus',
    /const atkTN\s+= OrthodoxCybercombat\.targetTN\(code, 'intruding'\) \+ cmTN;/.test(icAtk) && icAtk.includes('SR3EOrthoCyber.attackMods(this, a)'));
  t.ok('the System Test takes the decker\'s monitor too', /standingTN\(this\) \+ OrthodoxCybercombat\.cmPenalty\(/.test(actor));
  const result = between('static async _postOrthoICAttackResult', 'static _stageText');
  t.ok('a damaged persona is offered the overload test, only from IC that is not black',
    result.includes('SR3EOrthoCyber.overloadButton({ ...ctx, blackIC: !!OrthodoxBlackIC.kind(ctx.icType) }, res.level)'));
  const cc = actor.slice(actor.indexOf('static async _postOrthoCCResult'));
  t.ok('damage to an IC icon is recorded on a click, to its Matrix CM', cc.includes('sr-icmonitor-btn') && cc.includes('icActorId: ctx.icActorId'));

  t.ok('overload: the roll is the decker\'s, no Hacking Pool, the box is offered not applied',
    /rollThen\(decker, will, total/.test(oc) && !/spendHackingPool[\s\S]{0,40}simsense/.test(oc) && oc.includes('sr-simsense-btn') && oc.includes('Light Stun'));
  t.ok('the stance is written only by a record click or an attack that spends it', (oc.match(/saveStance\(/g) ?? []).length >= 6
    && !/static async onManeuver[\s\S]{0,2500}saveStance\(/.test(oc.slice(oc.indexOf('static async onManeuver'), oc.indexOf('static async record'))));
  t.ok('a maneuver spends the Hacking Pool through the pool helper, capped', oc.includes('actor.spendHackingPool(chosen.hp)') && oc.includes('HackingPool.cap('));

  t.ok('the IC rolls Slow at the Slow Rating, not the attack TN (p.222)', /actor: ic, pool: test\.icDice, tn: test\.icTN/.test(oc));
  t.ok('the attack dialog fills Slow\'s own TN', occ.includes('data-tn-slow') && occ.includes("slowing ? 'tnSlow'"));

  const { HackingPool } = await import('../scripts/data/hacking-pool.mjs');
  t.is('the opponent\'s pool is held to its Sensor dice (SR3 p.44): 5 in the pool, Sensor 2', HackingPool.cap(5, 2), 2);
  t.ok('…in the dialog, and again at the roll',
    /ohp\.max = HackingPool\.cap\([^\n]*#mv-odice/.test(oc) && /ohp: HackingPool\.cap\(parseInt\(q\('#mv-ohp'\)/.test(oc)
    && oc.includes("q('#mv-odice').addEventListener('input', capOther)"));

  for (const cls of ['sr-maneuver-btn', 'sr-simsense-roll-btn', 'sr-simsense-btn', 'sr-icmonitor-btn']) {
    t.ok(`${cls} is permission-gated at render time and one-shot guarded`,
      new RegExp(`\\['${cls}',\\s+pl => _(mineAny|isDeciderId|mineId)\\(`).test(sr3e) && sr3e.includes('_claimBtn(btn, mid, cls, i)'));
  }
  t.ok('an IC icon crashing is not a dump shock', /actor\.type === 'ic'\) return;[\s\S]{0,140}orthodoxMatrixCM/.test(sr3e));

  const models = read('scripts/data/ActorDataModels.js');
  const icModel = models.slice(models.indexOf('export class ICData'), models.indexOf('export class AgentData'));
  t.ok('the IC icon has a Condition Monitor', icModel.includes('orthodoxMatrixCM: new SchemaField'));
  const icSheet = read('scripts/sheets/SR3EICSheetOrthodox.js');
  t.ok('the IC sheet shows it and offers a maneuver', icSheet.includes('data-action="toggleICMatrixCM"') && icSheet.includes('data-action="rollManeuver"'));
  const pcSheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('the decker\'s Matrix tab offers a maneuver and states Orthodox\'s monitor modifiers (SR3 p.125), not MDF\'s',
    pcSheet.includes('data-action="rollOrthodoxManeuver"') && pcSheet.includes('OrthodoxCybercombat.cmPenalty(cm)') && !/\+4 at 10 \(MDF p\.12\)/.test(pcSheet));
}
