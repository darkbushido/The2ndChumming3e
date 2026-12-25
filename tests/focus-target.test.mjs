/**
 * TODO 423 — a mana spell cast AT a bonded focus (SR3 p.176): its bonder is the defender, it resists with its Force,
 * Deadly destroys the enchantment, L/M/S take one Force back after a Combat Turn. Offered, never applied.
 */
import { readFileSync } from 'node:fs';
import { Foci } from '../scripts/data/foci.mjs';
import { AstralObject } from '../scripts/data/astral-object.mjs';
import { SpellTarget } from '../scripts/data/spell-target.mjs';

export const name = 'focus-target';
const src = f => readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');
const item = (nm, system = {}) => ({ id: nm, name: nm, type: 'gear', system });
const mk = (extra = {}, bonded = true) => Foci.read(item('Power Focus', { focusKind: 'power', focusForce: 4, focusActive: true, ...extra }), { bonded });

export async function run(t) {
  /* ── What can be targeted ── */
  t.ok('a bonded focus can be targeted', Foci.targetable(mk()));
  t.ok('…active or not (it is an astral object either way)', Foci.targetable(mk({ focusActive: false })));
  t.ok('an unbonded one is not (no bonder to defend it)', !Foci.targetable(mk({}, false)));
  t.ok('a destroyed one is not', !Foci.targetable(mk({ focusDestroyed: true })));
  t.ok('a focus at Force 0 is not', !Foci.targetable(mk({ focusForceLoss: 4 })));
  t.ok('a weapon focus is not (it is a weapon)', !Foci.targetable(Foci.read({ id: 'w', name: 'Sword', type: 'melee', system: { isFocus: true, focusActive: true, focusForce: 2 } }, { bonded: true })));

  /* ── The row id round-trips; an actor id is no focus ── */
  const ref = Foci.targetRef('Actor.abc', 'item1');
  t.ok('the ref parses back', JSON.stringify(Foci.parseTarget(ref)) === JSON.stringify({ ownerRef: 'Actor.abc', itemId: 'item1' }));
  t.ok('an unlinked token ref survives', Foci.parseTarget(Foci.targetRef('Scene.s.Token.t.Actor.a', 'i'))?.ownerRef === 'Scene.s.Token.t.Actor.a');
  t.ok('a plain actor id is not a focus row', Foci.parseTarget('abc123') === null);

  /* ── Force dice, and what a hit does (p.176) ── */
  t.is('the focus resists with its Force', AstralObject.dice(Foci.currentForce(mk())), 4);
  t.is('a hurt focus resists with less', Foci.currentForce(mk({ focusForceLoss: 1 })), 3);
  const D = Foci.struck(mk(), 'D');
  t.ok('Deadly destroys the enchantment', D.destroyed);
  for (const l of ['L', 'M', 'S']) {
    const r = Foci.struck(mk(), l);
    t.ok(`${l} takes one Force`, !r.destroyed && r.loss === 1 && r.newLoss === 1);
  }
  t.is('Force loss is cumulative within a turn', Foci.struck(mk({ focusForceLoss: 2 }), 'M').newLoss, 3);
  t.is('…and stops at the focus\'s Force', Foci.struck(mk({ focusForceLoss: 4 }), 'M').newLoss, 4);
  t.ok('nothing through, nothing lost', Foci.struck(mk(), null).loss === 0);
  t.ok('a hurt focus gives fewer dice to a roll', Foci.available(mk({ focusForceLoss: 3 })) === 1);
  t.ok('a destroyed focus no longer works', !Foci.working(mk({ focusDestroyed: true })) && /destroyed/.test(Foci.idleReason(mk({ focusDestroyed: true }))));

  /* ── Recovery: one Combat Turn with no further damage ── */
  const hurt = mk({ focusForceLoss: 2, focusHurtAt: 3 });
  hurt.id = 'h';
  t.ok('hit this turn: not yet', Foci.toRecover([hurt], 3).length === 0);
  t.ok('hit last turn: back', Foci.toRecover([hurt], 4).includes('h'));
  const ruined = { ...mk({ focusDestroyed: true, focusForceLoss: 4, focusHurtAt: 1 }), id: 'x' };
  t.ok('hit in round 3 of the last fight: back in round 1 of the next', Foci.toRecover([hurt], 1).includes('h'));
  t.ok('a destroyed one does not recover', Foci.toRecover([ruined], 9).length === 0);

  /* ── The cast: a focus is an object, TN from the Object Resistance Table (p.182) ── */
  const r = SpellTarget.resolve({ token: 'W', spellName: 'Manabolt', spellType: 'Mana', force: 5, target: { type: 'focus', attributes: {} }, inputs: { row: 'hightech' } });
  t.is('a spell at a focus reads the Object Resistance Table', r.kind, 'object');
  t.ok('a combat spell on a focus resists with Force', AstralObject.resistsWithForce({ targetType: 'focus', spellType: 'Mana', isCombatSpell: true }));
  t.ok('a physical spell does not', !AstralObject.resistsWithForce({ targetType: 'focus', spellType: 'Physical', isCombatSpell: true }));

  /* ── Wiring ── */
  const actor = src('documents/SR3EActor.js'), item2 = src('documents/SR3EItem.js'), foci = src('SR3EFoci.js'), main = src('sr3e.js'), models = src('data/ItemDataModels.js');
  t.ok('the target dialog offers a row per bonded focus', /targetRows\(/.test(item2) && /foci: \/mana\//.test(item2));
  t.ok('the cast records the focus on the spell context', /focusTarget,\r?\n/.test(item2));
  t.ok('the resist button states the Force and goes to the focus handler', /sr3e-focus-resist-btn/.test(actor) && /handleResistClick/.test(main));
  t.ok('only the bonder defends it (any distance)', /sc\.focusTarget \? a => ActorRef\.same/.test(actor) && /coversFocus/.test(actor));
  t.ok('the resist roll skips the bonder\'s wound and sustaining modifiers', /skipWoundMod: true, skipSustainMod: true/.test(foci));
  t.ok('Force damage is a button for the GM or bonder, never written by the roll', /sr3e-focus-strike-btn/.test(actor) && /_mineId\(pl\.ownerRef\)/.test(main));
  t.ok('the resist path writes nothing to the item', !/update\(/.test(foci.slice(foci.indexOf('async handleResistClick'), foci.indexOf('async handleStrikeClick'))));
  t.ok('Force loss recovers in refreshFoci', /toRecover\(/.test(foci));
  t.ok('the item model declares the loss fields (a TypeDataModel drops undeclared keys)', /focusForceLoss/.test(models) && /focusHurtAt/.test(models) && /focusDestroyed/.test(models));
}
