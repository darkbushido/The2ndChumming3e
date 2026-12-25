/** TODO 408: a mana spell against an astral object resists with Force (SR3 p.176). */
import { readFileSync } from 'node:fs';
import { readSource } from './helpers/source.mjs';
import { AstralObject } from '../scripts/data/astral-object.mjs';

export const name = 'astral-object';
const src = f => readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');

export async function run(t) {
  const eq = (label, got, want) => t.ok(label, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}`);
  eq('Deadly destroys the object', AstralObject.outcome('D', 5), { destroyed: true, forceLoss: 5 });
  for (const l of ['L', 'M', 'S']) eq(`${l} takes one Force`, AstralObject.outcome(l, 5), { destroyed: false, forceLoss: 1 });
  eq('nothing through, nothing lost', AstralObject.outcome(null, 5), { destroyed: false, forceLoss: 0 });
  eq('a Force-0 object loses no more', AstralObject.outcome('S', 0), { destroyed: false, forceLoss: 0 });
  eq('the dice are the Force', AstralObject.dice(6), 6);
  eq('at least one die', AstralObject.dice(0), 1);
  eq('a mana combat spell on a ward uses Force', AstralObject.resistsWithForce({ targetType: 'ward', spellType: 'Mana', isCombatSpell: true }), true);
  eq('on a focus too', AstralObject.resistsWithForce({ targetType: 'focus', spellType: 'Mana', isCombatSpell: true }), true);
  eq('a physical spell does not', AstralObject.resistsWithForce({ targetType: 'ward', spellType: 'Physical', isCombatSpell: true }), false);
  eq('a person does not', AstralObject.resistsWithForce({ targetType: 'character', spellType: 'Mana', isCombatSpell: true }), false);
  eq('a non-damaging spell does not', AstralObject.resistsWithForce({ targetType: 'ward', spellType: 'Mana', isCombatSpell: false }), false);
  t.ok('the note names the recovery', /Combat Turn/.test(AstralObject.note('M', 4, 'Ward')));
  t.ok('the note names destruction', /destroyed/.test(AstralObject.note('D', 4, 'Ward')));

  const actor = src('documents/SR3EActor.js'), ward = src('documents/SR3EWard.js');
  t.ok('placing a ward asks for its centre, not to detonate a blast', /_placeBlastTemplate\(caster, payload\.areaRadius,\s*`Click where the ward's centre goes/.test(readSource('scripts/documents/SR3EWard.js')));
  t.ok('a spell at a ward takes the Force resist button', /AstralObject\.resistsWithForce\(/.test(actor));
  t.ok('the ward resists the spell on its Force against the spell\'s Force', /spellForce/.test(ward) && /astralSpell/.test(ward));
  t.ok('who attacks a ward or focus is picked by token, so an unlinked goon loses its own Magic (TODO 260)', /<option value="\$\{esc\(r\.ref\)\}"/.test(readSource('scripts/documents/SR3EWard.js')));
  t.ok('the result is the p.176 outcome, offered through Assign Damage', /AstralObject\.outcome\(/.test(actor));
}
