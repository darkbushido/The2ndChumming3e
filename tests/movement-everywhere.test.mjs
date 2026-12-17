/**
 * Movement on every test, not only the ranged window · SR3 p.108 (TODO 390, the remainder of TODO 373).
 *
 *   "When walking … the character takes a +1 target modifier. If the movement is over rough terrain or through obstacles,
 *    the character takes a +2 … Characters who are running take a +4 target modifier to any tests attempted while
 *    running (+6 over difficult ground)." — and Athletics (Running), and Interception.
 *
 * Rules are pure (`scripts/data/movement.mjs`); the melee window, the spell flow, the sheet's roll dialogs and the buttons
 * are checked at source level because they cannot be imported without Foundry.
 */
import { Movement } from '../scripts/data/movement.mjs';
import { readSource } from './helpers/source.mjs';
const { sumMeleeModifiers, meleeModifierGroups } = await import('../scripts/SR3ECombatModifiers.js');

export const name = 'movement-everywhere';

export async function run(t) {
  /* ── The modifier, p.108 ── */
  t.is('walking +1', Movement.testMod('walk'), 1);
  t.is('walking on rough ground +2', Movement.testMod('walk', true), 2);
  t.is('running +4', Movement.testMod('run'), 4);
  t.is('running on difficult ground +6', Movement.testMod('run', true), 6);
  t.is('stationary is nothing', Movement.testMod('still'), 0);
  t.is('undeclared is nothing', Movement.testMod(''), 0);
  t.is('rough ground adds 1 to a walker', Movement.roughExtra('walk'), 1);
  t.is('…and 2 to a runner', Movement.roughExtra('run'), 2);

  const d = Movement.declared({ movementMode: 'run' });
  t.is('the declaration gives running +4', d.mod, 4);
  t.ok('…and says so, with the ground note', /Running \+4.*\+6/.test(d.note));
  t.is('no declaration, no note', Movement.declared({}).note, '');

  /* ── Melee: each fighter's own TN ── */
  t.is('a running attacker +4 on his own TN only', Movement.meleeDeltas({ atk: 'run' }).atk, 4);
  t.is('…the defender unmoved', Movement.meleeDeltas({ atk: 'run' }).def, 0);
  t.is('a walking defender +1', Movement.meleeDeltas({ def: 'walk' }).def, 1);
  t.is('rough ground: both movers, walking +2 / running +6',
    JSON.stringify(Movement.meleeDeltas({ atk: 'walk', def: 'run', rough: true })), JSON.stringify({ atk: 2, def: 6 }));
  t.ok('the card words it', /Ana running \+4.*Bo walking \+1/.test(Movement.meleeNote({ atk: 'run', def: 'walk' }, 'Ana', 'Bo')));
  t.is('nobody moved, nothing to say', Movement.meleeNote({}), '');

  const sum = sumMeleeModifiers({ moveAtk: 'run', moveDef: 'walk', moveRough: true });
  t.is('the melee window sum carries the attacker', sum.atk, 6);
  t.is('…and the defender', sum.def, 2);
  t.is('with nothing ticked it adds nothing', JSON.stringify(sumMeleeModifiers({})), JSON.stringify({ atk: 0, def: 0 }));
  t.is('it stacks with the GM situational row',
    sumMeleeModifiers({ moveAtk: 'walk', situational: 2, situationalSide: 'atk' }).atk, 3);
  t.ok('the melee window has a movement row', meleeModifierGroups().some(g => g.rows.some(r => r.key === 'movement')));

  /* ── Athletics (Running), p.108 ── */
  const s = Movement.sprint({ successes: 3, quickness: 5, metatype: 'Human', passes: 3 });
  t.is('3 successes lift Quickness 5 to 8', s.quickness, 8);
  t.is('…walk 8', s.walk, 8);
  t.is('…run 24', s.run, 24);
  t.is('…8 m a pass running over 3 passes', s.perPassRun, 8);
  t.is('a dwarf still runs at ×2', Movement.sprint({ successes: 2, quickness: 4, metatype: 'Dwarf' }).run, 12);
  t.is('no successes, no boost', Movement.sprint({ successes: 0, quickness: 5 }).boost, 0);
  t.is('the test is against 4', Movement.SPRINT_TN, 4);

  /* ── Interception, p.108 ── */
  const ic = Movement.interception(true);
  t.is('a free attack at TN 4', ic.tn, 4);
  t.ok('…free', ic.free === true);
  t.is('a weapon ready uses the Combat Skill', ic.skill, 'melee');
  t.is('without one it is Unarmed', Movement.interception(false).skill, 'unarmed');
  t.ok('the passer is taken as in Full Defense', ic.defenderFullDefense === true);

  /* ── Where it lands (source) ── */
  const item  = readSource('scripts/documents/SR3EItem.js');
  const mods  = readSource('scripts/SR3ECombatModifiers.js');
  const sheet = readSource('scripts/sheets/SR3EActorSheet.js');
  const actor = readSource('scripts/documents/SR3EActor.js');

  t.ok('the melee sum reads the movement state', /Movement\.meleeDeltas\(\{ atk: state\.moveAtk, def: state\.moveDef, rough: state\.moveRough === true \}\)/.test(mods));
  t.ok('the melee window preselects from each fighter\'s declaration', /atkMove:\s+actor\.system\?\.movementMode/.test(item) && /defMove:\s+targetActor\.system\?\.movementMode/.test(item));
  t.ok('…and reads the row back', /moveAtk:\s+el\.querySelector\('#gmm-move-atk'\)/.test(item) && /moveRough:\s+el\.querySelector\('#gmm-move-rough'\)\?\.checked === true/.test(item));
  t.ok('with no window the melee flow applies the declaration itself',
    /gm\.adjudicated === false\s*\? \{ atk: actor\.system\?\.movementMode/.test(item) && /Movement\.meleeDeltas\(_mMove\)/.test(item));
  t.ok('…and the card says so', /ctx\.autoMoveNote/.test(actor));
  t.ok('a spell with no GM window (touch, personal, or skipped) takes the caster\'s movement',
    /if \(!_windowAdjudicated\) \{\s*const mv = Movement\.declared\(actor\.system\)/.test(item));
  t.ok('…and a window that looked does not double it', /_windowAdjudicated = negotiation\?\.adjudicated === true/.test(item));
  t.ok('the skill dialog pre-applies the movement', /\+ percFor\(defSkill\) \+ moveTN\.mod\}/.test(sheet));
  t.ok('the attribute dialog pre-applies the movement', /sustainTN \+ moveTN\.mod \+ qtnFor\(selectedKey\)/.test(sheet));
  t.ok('the sheet has the Sprint and Intercept buttons', /data-action="sprintRun"/.test(sheet) && /data-action="interceptPasser"/.test(sheet));
  t.ok('Sprint rolls against the book\'s TN and is a Use Skill', /Movement\.SPRINT_TN/.test(actor) && /charge\(actor, 'useSkill', 'Athletics \(Running\)'\)/.test(actor));
  t.ok('Sprint\'s follow-up is registered', /sprint:\s+\['SR3EActor', '_sprintRolled'\]/.test(actor));
  t.ok('Interception skips the called shot', /intercept\s*\? \{ calledShot: 'none'/.test(item));
  t.ok('…costs no action', /!_mSameAction && !intercept/.test(item));
  t.ok('…and only OFFERS Full Defense', /Declare Full Defense for[^]{0,200}now\?/.test(item) && /if \(fd\) await targetActor\.toggleFullDefense\(\)/.test(item));
}
