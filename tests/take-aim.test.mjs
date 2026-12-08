/**
 * Take Aim across Combat Phases · SR3 p.107 (TODO 341) — the rules, and the wiring source-level.
 */
import { readFileSync } from 'node:fs';
import { TakeAim } from '../scripts/data/take-aim.mjs';
import { ActionEconomy } from '../scripts/data/action-economy.mjs';

export const name = 'take-aim';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  const A = TakeAim;

  t.is('half the base skill, rounded down', A.max(5), 2);
  t.is('…or the specialisation, where it applies', A.max(5, 7), 3);
  t.is('no skill, no aiming', A.max(0), 0);
  t.ok('ranged weapons only — never melee', A.canAim({ type: 'firearm' }) && A.canAim({ type: 'projectile' })
    && A.canAim({ type: 'thrown' }) && !A.canAim({ type: 'melee' }));

  const one = A.add(null, 'gun', '1|0|0', 3).aim;
  const two = A.add(one, 'gun', '2|0|0', 3).aim;
  t.eq('Take Aims add up across phases and keep the phase they began in', two, { points: 2, weaponId: 'gun', phase: '1|0|0' });
  t.ok('…and stop at the cap', !A.add(two, 'gun', '2|0|0', 2).added);
  t.eq('aiming another weapon starts again', A.add(two, 'bow', '3|0|0', 3).aim, { points: 1, weaponId: 'bow', phase: '3|0|0' });
  t.is('an aim is worth nothing on another weapon', A.points(two, 'bow'), 0);
  t.eq('clearing writes every key, so an ObjectField merge really clears', A.normalize({}), { points: 0, weaponId: '', phase: '' });

  t.ok('any other action ends it, a Free Action too', A.lostOnAction('freeAction') && A.lostOnAction('fireWeapon') && A.lostOnAction('readyWeapon'));
  t.ok('…Take Aim does not', !A.lostOnAction('takeAim'));

  t.ok('an aim past its first phase spans phases', A.spans(two, '2|0|0'));
  t.ok('…within it, or outside combat, it does not', !A.spans(two, '1|0|0') && !A.spans(two, ''));
  t.ok('spending pool dice loses a spanning aim', A.lostToPool(two, '2|0|0', { combatPoolSpent: 0 }, { combatPoolSpent: 2 }));
  t.ok('…any dice pool', A.lostToPool(two, '2|0|0', {}, { spellPoolSpent: 1 }));
  t.ok('…not one still in its first phase', !A.lostToPool(two, '1|0|0', {}, { combatPoolSpent: 2 }));
  t.ok('…and a refresh or an undo is not spending', !A.lostToPool(two, '2|0|0', { combatPoolSpent: 3 }, { combatPoolSpent: 0 }));

  t.eq('a shot takes the held points, nothing new to charge', A.shot({ declared: 2, held: 2, max: 3 }), { declared: 2, bonus: 2, lost: false, newActions: 0 });
  t.is('points declared beyond those held are new Take Aim actions', A.shot({ declared: 3, held: 1, max: 3 }).newActions, 2);
  t.is('typed past the cap is clamped', A.shot({ declared: 9, max: 3 }).bonus, 3);
  t.is('Combat Pool on a spanning aim loses the bonus', A.shot({ declared: 2, held: 2, max: 3, spans: true, poolDice: 1 }).bonus, 0);
  t.is('…unless the table keeps it', A.shot({ declared: 2, held: 2, max: 3, spans: true, poolDice: 1, keep: true }).bonus, 2);
  t.is('…and pool dice cost a same-phase aim nothing', A.shot({ declared: 2, max: 3, poolDice: 4 }).bonus, 2);

  const snap = ActionEconomy.snapshot({ system: { aim: two }, items: [] }, 1);
  t.eq('the GM\'s undo puts an aim back', ActionEconomy.restorePlan(snap, { system: { aim: A.none() }, items: [] })[0]?.back, two);

  /* ── wiring ── */
  const ledger = read('scripts/SR3EActionLedger.js'), item = read('scripts/documents/SR3EItem.js'), main = read('scripts/sr3e.js');
  t.ok('a charge ends the aim, but not an out-of-phase answer in a fight',
    /TakeAim\.lostOnAction\(actionKey\) && \(cbt \|\| !SR3EActionLedger\.phaseOf\(actor\)\)/.test(ledger));
  t.ok('pool spending is caught on the write', /TakeAim\.lostToPool\(aim, SR3EActionLedger\.phaseOf\(actor\), actor\.system, changes\.system\)/.test(main));
  t.ok('a shot uses the aim before it spends Combat Pool',
    item.indexOf('_spendAim(actor, this, weaponOpts.newAimActions') < item.indexOf('await actor.spendCombatPool(requested)'));
  t.ok('both ranged dialogs show the aim row', (item.match(/\$\{SR3EItem\._aimRow\(aimCtx\)\}/g) ?? []).length === 2);
  t.ok('melee offers no Take Aim', !/sr-aim-cs/.test(item));
  t.ok('the sheet has the Take Aim control', /takeAim:\s+SR3EActorSheet\._onTakeAim/.test(read('scripts/sheets/SR3EActorSheet.js')));
  t.ok('the field is declared', /\baim:\s+new ObjectField\(\)/.test(read('scripts/data/ActorDataModels.js')));
  t.ok('the fight ending drops it', /'system\.aim': \{ points: 0/.test(read('scripts/documents/SR3ECombat.js')));
}
