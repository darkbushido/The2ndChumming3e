/**
 * TODO 425 — stacked foci (MitS pp.44-45), a weapon focus's dice against an astral object (SR3 p.176), and the controlling contest
 * (SR3 p.189). The rules are pure; the roll sites are source-level.
 */
import { readFileSync } from 'node:fs';
import { Foci } from '../scripts/data/foci.mjs';
import { FociStack } from '../scripts/data/foci-stack.mjs';
import { SpiritControl } from '../scripts/data/spirit-control.mjs';

export const name = 'foci-stack';
const src = f => readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');
const item = (system = {}) => ({ id: 'F1', name: 'Stacked Focus', type: 'gear', system });

export async function run(t) {
  /* ── The book's worked example: power 2 / combat spell 3 (MitS p.45) ── */
  const eli = [{ kind: 'power', force: 2 }, { kind: 'category', force: 3 }];
  t.is('formula TN is the sum of the Forces (5)', FociStack.formulaTN(eli), 5);
  t.is('base time is the combined base times (60 + 30 = 90 days)', FociStack.designDays(eli), 90);
  t.is('Enchanting TN: 8 + half of 6 + average Force (2) = 13', FociStack.enchantTN(eli), 13);
  t.is('first bonding: 7 × total Force 5 = 35 Karma', FociStack.firstBondingKarma(eli), 35);
  t.is('re-bonding pays each function separately: 10 + 9 = 19', FociStack.rebondKarma(eli).reduce((n, r) => n + r.karma, 0), 19);
  t.is('a stack of one is the plain focus: TN + Force', FociStack.enchantTN([{ kind: 'power', force: 3 }]), 11);
  t.is('spirit 4 / spell defense 3: TN 6 + 3 + floor(3.5) = 12', FociStack.enchantTN([{ kind: 'spirit', force: 4 }, { kind: 'spelldefense', force: 3 }]), 12);
  t.is('an unknown kind or a Force of 0 is no part', FociStack.parts([{ kind: 'wand', force: 2 }, { kind: 'power', force: 0 }]).length, 0);
  t.ok('a focus is complete only when every function is bonded', FociStack.fullyBonded([true, true]) && !FociStack.fullyBonded([true, false]) && !FociStack.fullyBonded([]));

  /* ── Expanding an item into its purposes ── */
  const stacked = item({ focusKind: 'spirit', focusForce: 4, focusFor: 'water elemental', focusActive: true, focusSpent: 1,
    focusStack: [{ kind: 'spelldefense', force: 3, for: '', spent: 0, bonded: true }] });
  const both = Foci.readAll(stacked, { bonded: true });
  t.is('a stacked item reads as two foci', both.length, 2);
  t.is('the second is the spell defense purpose, id <item>#1', `${both[1].kind}/${both[1].id}/${both[1].force}`, 'spelldefense/F1#1/3');
  t.is('the first keeps the item id and its own spent dice', `${both[0].id}/${both[0].spent}`, 'F1/1');
  t.ok('fully bonded: both work', both.every(Foci.working));
  const half = Foci.readAll(item({ ...stacked.system, focusStack: [{ kind: 'spelldefense', force: 3, for: '', spent: 0, bonded: false }] }), { bonded: true });
  t.ok('one function unbonded: NEITHER works until completely bonded (MitS p.45)', half.every(f => !Foci.working(f)));
  t.ok('…and the idle reason says so', /completely bonded/.test(Foci.idleReason(half[0]) + Foci.idleReason(half[1])));
  t.is('a plain focus reads as one', Foci.readAll(item({ focusKind: 'power', focusForce: 2 }), { bonded: true }).length, 1);
  t.is('an item that is no focus reads as none', Foci.readAll({ id: 'x', name: 'Rope', type: 'gear', system: { focusStack: [{ kind: 'power', force: 2 }] } }).length, 0);
  t.is('the spell defense purpose adds dice to Spell Defense', Foci.eligible(both, { kind: 'defense', spell: { name: 'Fireball', category: 'Combat' } }).usable.reduce((n, f) => n + f.dice, 0), 3);
  t.is('the spirit purpose serves its spirit type', Foci.eligible(both, { kind: 'conjuring', spirit: { typeKey: 'water', label: 'Water Elemental' } }).usable.reduce((n, f) => n + f.dice, 0), 3);
  t.is('two active purposes are ONE active focus for the Intelligence limit', Foci.activeCount(both), 1);
  t.ok('only the item\'s own purpose can be a spell target', Foci.targetable(both[0]) && !Foci.targetable(both[1]));

  /* ── A weapon focus in astral combat against an object: +1 die per 2 Force, round down (SR3 p.176) ── */
  t.is('Force 5 → 2 dice', Foci.weaponAstralDice(5), 2);
  t.is('Force 1 → none', Foci.weaponAstralDice(1), 0);
  t.is('Force 6 → 3 dice', Foci.weaponAstralDice(6), 3);
  t.is('no Force → none', Foci.weaponAstralDice(0), 0);

  /* ── A weapon focus adds its Force to the combat skill (SR3 p.191) ── */
  t.is('an active weapon focus adds its Force', Foci.weaponSkillDice({ isFocus: true, focusActive: true, focusForce: 3 }), 3);
  t.is('…not while inactive', Foci.weaponSkillDice({ isFocus: true, focusActive: false, focusForce: 3 }), 0);
  t.is('…nor when it is no focus', Foci.weaponSkillDice({ isFocus: false, focusActive: true, focusForce: 3 }), 0);
  t.ok('the melee pool adds it, never when defaulting', /Foci\.weaponSkillDice\(weapon\?\.system\)/.test(src('documents/SR3EItem.js')) && /isDefault \? 0 : Foci\.weaponSkillDice/.test(src('documents/SR3EItem.js')));
  t.ok('the model declares a melee focusForce', /focusForce:\s+new NumberField/.test(src('data/ItemDataModels.js').split('export class ProjectileData')[0]));
  t.ok('each purpose of a stacked focus is bonded in the Spend Karma window, at its own cost', /focus:\$\{it\.id\}:fn\$\{i \+ 1\}/.test(src('sheets/SR3EActorSheet.js')) && /\^fn\\d\+\$/.test(src('sheets/SR3EActorSheet.js')));

  /* ── The controlling contest (SR3 p.189) ── */
  t.is('both tests are against the spirit\'s Force', SpiritControl.tn(5), 5);
  t.is('the controller adds Charisma; the challenger does not', `${SpiritControl.pool({ conjuring: 4, charisma: 3, isController: true })}/${SpiritControl.pool({ conjuring: 4, charisma: 3 })}`, '7/4');
  t.is('spirit focus dice add on either side', SpiritControl.pool({ conjuring: 4, focusDice: 3 }), 7);
  t.is('controller ahead: nothing changes, the challenger drains', JSON.stringify(SpiritControl.resolve({ challenger: 1, controller: 3 })), JSON.stringify({ kind: 'held', services: 0, challengerDrain: true, controllerDrain: false, fate: '' }));
  const taken = SpiritControl.resolve({ challenger: 4, controller: 1 });
  t.is('challenger ahead: control, one service per net success, both drain', `${taken.kind}/${taken.services}/${taken.challengerDrain}/${taken.controllerDrain}`, 'taken/3/true/true');
  t.is('neither succeeds: an elemental is uncontrolled', SpiritControl.resolve({ challenger: 0, controller: 0 }, 'elemental').fate, 'uncontrolled');
  t.is('…a nature spirit vanishes', SpiritControl.resolve({ challenger: 0, controller: 0 }, 'nature').fate, 'vanishes');
  t.is('a tie with successes: the book is silent — nothing changes, no drain', `${SpiritControl.resolve({ challenger: 2, controller: 2 }).kind}/${SpiritControl.resolve({ challenger: 2, controller: 2 }).challengerDrain}`, 'tie/false');
  t.ok('a shaman cannot try for an elemental; a mage can', !SpiritControl.mayControl('elemental', 'Shamanic').ok && SpiritControl.mayControl('elemental', 'Hermetic').ok);
  t.ok('a mage cannot try for a nature spirit; a shaman can', !SpiritControl.mayControl('nature', 'Hermetic').ok && SpiritControl.mayControl('nature', 'Shamanic').ok);
  t.ok('an unstated tradition is never refused', SpiritControl.mayControl('nature', '').ok);

  /* ── Source-level wiring ── */
  const ctl = src('SR3EControl.js'), foci = src('SR3EFoci.js'), actor = src('documents/SR3EActor.js'), ward = src('documents/SR3EWard.js'), sr = src('sr3e.js');
  t.ok('the contest is one opposed pair, kind spirit-control', /rollOpposedPair\('spirit-control'/.test(ctl) && /'spirit-control':\s*\['SR3EControl', 'resolved'\]/.test(actor));
  t.ok('a spirit focus is asked for on both sides', (ctl.match(/SR3EFoci\.promptDice/g) ?? []).length === 2);
  t.ok('control changes hands only through a button, GM-routed', /sr-control-take-btn/.test(ctl) && /asGM\('sr3e\.actor\.set'/.test(ctl) && /sr-control-take-btn/.test(sr));
  t.ok('the button is permission-gated to the two magicians', /_mineAny\(pl\.challengerRef, pl\.controllerRef\)/.test(sr));
  t.ok('the Drain Resistance Tests are offered as buttons, not rolled', /sr-drain-btn/.test(ctl) && !/rollPool/.test(ctl));
  t.ok('SR3EControl is on game.sr3e', /SR3EControl, SR3EAstralDomains/.test(sr));
  t.ok('a stacked facet spends its own dice on the item\'s stack', /focusStack/.test(foci) && /async setSpent/.test(foci));
  t.ok('a weapon focus\'s astral dice are added to the ward attack and said on the card', /Foci\.weaponAstralDice/.test(ward) && /weapon focus — SR3 p\.176/.test(ward));
  t.ok('the item model declares the stack', /focusStack: new ArrayField/.test(src('data/ItemDataModels.js')));
}
