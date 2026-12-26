/**
 * Mystic Armor protects in ASTRAL combat — rules-check 0.6.0, Finding 5.
 *
 *   > "Mystic Armor also protects against damage done in astral combat (p. 174)."   — SR3 p.170
 *   > "natural armor--like that of a troll, or an adept with the Mystic Armor power--helps
 *   > protect you."                                                                   — SR3 p.172
 *   > "Dual beings with natural physical armor gain the benefits of their armor in astral combat;
 *   > the Power of the attack is reduced by the target's natural armor. Physical armor worn by a
 *   > character has no effect in astral combat."                                      — SR3 p.175
 *
 * The ordinary soak card added Mystic Armor from the start, under a comment quoting p.170. The
 * astral soak card — the one place p.170 names — built its TN from the Power alone.
 */
import { readFileSync } from 'node:fs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');

export const name = 'astral-soak';

export async function run(t) {
  const tn = o => SR3EActor.astralSoakTN(o);

  t.is('an astral (5)M punch against no Mystic Armor is TN 5', tn({ power: 5 }), 5);
  t.is('…and against Mystic Armor 2 is TN 3 — the Power is reduced (p.175)', tn({ power: 5, mysticArmor: 2 }), 3);
  t.is('no TN falls below 2 (p.112)', tn({ power: 4, mysticArmor: 4 }), 2);
  t.is('a negative figure cannot raise the TN', tn({ power: 5, mysticArmor: -3 }), 5);
  // TODO 177 — a dual being's natural armour (a critter's Armor power) reduces the Power (p.175).
  t.is('natural armour 3 takes a 7-Power hit to TN 4', tn({ power: 7, naturalArmor: 3 }), 4);
  t.is('…cumulative with Mystic Armor', tn({ power: 7, mysticArmor: 1, naturalArmor: 3 }), 3);
  t.is('…still floored at TN 2', tn({ power: 4, naturalArmor: 5 }), 2);
  t.is('…and a negative figure cannot raise the TN', tn({ power: 5, naturalArmor: -2 }), 5);

  // TODO 132 — p.175: "Willpower or Force for astral beings, or Body for dual beings"; p.174: dual
  // beings use "their normal physical Attributes, skills and Combat Pool in astral combat".
  const attributes = { body: { value: 6, base: 5 }, willpower: { value: 3, base: 3 } };
  const res = o => SR3EActor.astralResistPool({ attributes, ...o });
  t.is('a Dual Natured actor resists with Body', res({ astralMode: 'dual' }).key, 'body');
  t.is('…at its current value', res({ astralMode: 'dual' }).value, 6);
  t.ok('…and may add Combat Pool (p.174)', res({ astralMode: 'dual' }).combatPool);
  t.is('no mode set (perceiving, materialized) is a dual being too', res({ astralMode: '' }).key, 'body');
  t.is('Physical Plane is a dual being in astral combat', res({ astralMode: 'physical' }).key, 'body');
  t.is('a projecting actor resists with Willpower', res({ astralMode: 'astral' }).key, 'willpower');
  t.is('…at its value', res({ astralMode: 'astral' }).value, 3);
  t.ok('…and gets no physical Combat Pool', !res({ astralMode: 'astral' }).combatPool);
  t.is('a spirit in astral form resists with its Force', res({ astralMode: 'astral', spiritForce: 5 }).value, 5);
  t.is('…named as Force', res({ astralMode: 'astral', spiritForce: 5 }).key, 'force');
  t.is('a materialized spirit is a dual being: Body, not Force', res({ astralMode: '', spiritForce: 5 }).key, 'body');
  t.is('no attribute resists with fewer than 1 die', SR3EActor.astralResistPool({ astralMode: 'dual' }).value, 1);

  // p.174 — the pool the attack adds follows the same split as the soak.
  const derived = { availableAstralPool: 7, availableCombatPool: 4 };
  const ap = astralMode => SR3EActor.astralAttackPool({ astralMode, derived });
  t.is('a projecting mage adds the Astral Combat Pool', ap('astral').kind, 'astral');
  t.is('…all of what is available', ap('astral').available, 7);
  t.is('a Dual Natured adept adds the Combat Pool', ap('dual').kind, 'combat');
  t.is('…its available dice', ap('dual').available, 4);
  t.is('no mode set (astrally perceiving) adds the Combat Pool', ap('').kind, 'combat');
  t.is('Physical Plane adds the Combat Pool', ap('physical').kind, 'combat');
  t.is('…labelled Combat Pool', ap('').label, 'Combat Pool');
  t.is('a non-Awakened/absent pool is 0, never NaN', SR3EActor.astralAttackPool({ astralMode: 'astral' }).available, 0);

  // p.176 - the Astral Damage Codes Table.
  const A = { charisma: { base: 6 }, strength: { value: 5, base: 3 } };
  const dc = o => SR3EActor.astralDamageCode({ attributes: A, ...o });
  t.is('astral unarmed is (Charisma)M', dc({ astralMode: 'astral' }).code, '6M');
  t.is('astral armed deals the focus code already read with Charisma (p.191)', dc({ astralMode: 'astral', weaponFocus: { power: 9, level: 'S' } }).code, '9S');
  t.is('dual being unarmed is (Strength)M with EFFECTIVE Strength', dc({ astralMode: 'dual' }).code, '5M');
  t.is('no mode is a dual being', dc({ astralMode: '' }).code, '5M');
  t.is('Physical Plane is a dual being', dc({ astralMode: 'physical' }).code, '5M');
  t.is('dual being armed deals the weapon own damage, no Charisma', dc({ astralMode: 'dual', weaponFocus: { power: 7, level: 'M' } }).code, '7M');
  t.is('a spirit deals (Force)M in astral form', dc({ astralMode: 'astral', spiritForce: 4 }).code, '4M');
  t.is('...and materialised', dc({ astralMode: '', spiritForce: 4 }).code, '4M');
  t.is('a dual being never reads Charisma', dc({ astralMode: 'dual' }).basis, 'strength');

  const src  = readFileSync(new URL('../scripts/documents/SR3EActor.js', import.meta.url), 'utf8');
  const combat = src.slice(src.indexOf('async rollAstralCombat('), src.indexOf('static async postAstralCard(') > 0
    ? src.indexOf('static async postAstralCard(') : undefined);
  t.ok('rollAstralCombat takes the pool from astralAttackPool', /SR3EActor\.astralAttackPool\(/.test(combat));
  t.ok('…including the defaulting path', (combat.match(/SR3EActor\.astralAttackPool\(/g) ?? []).length >= 2);
  t.ok('…and never reads the Astral Combat Pool directly', !/derived\?\.availableAstralPool/.test(combat));
  t.ok('both corners carry the pool kind', /atkPoolKind:\s+atkInfo\.poolKind/.test(combat) && /defPoolKind:\s+defInfo\.poolKind/.test(combat));
  t.ok('rollAstralCombat takes its damage from astralDamageCode (both corners share _getAstralInfo)',
    /SR3EActor\.astralDamageCode\(/.test(combat) && /_getAstralInfo\(this\)/.test(combat) && /_getAstralInfo\(targetActor\)/.test(combat));
  t.ok('...and no longer hard-codes Charisma damage', !/\$\{cha\}M/.test(combat));
  const post = src.slice(src.indexOf('static async postAstralCard('), src.indexOf('static async handleAstralRoll('));
  t.ok('the corner is labelled by its pool kind', /poolKind === 'combat' \? 'Combat Pool' : 'Astral Combat Pool'/.test(post));
  const aroll = src.slice(src.indexOf('static async handleAstralRoll('), src.indexOf('static async _postAstralResult('));
  t.ok('the resolver charges the matching pool for each corner',
    /kind === 'combat' \? actor\.spendCombatPool\(n\) : actor\.spendAstralPool\(n\)/.test(aroll)
    && /_chargeAstral\(atkActor, ctx\.atkPoolKind/.test(aroll) && /_chargeAstral\(defActor, ctx\.defPoolKind/.test(aroll));
  t.ok('…and rolls what was deducted, not what was typed',
    /\(ctx\.atkSkillDice \?\? 1\) \+ atkAstralSpent/.test(aroll) && /\(ctx\.defSkillDice \?\? 1\) \+ defAstralSpent/.test(aroll));
  const card = src.slice(src.indexOf('async _postAstralSoakCard('), src.indexOf('async _postAstralSoakCard(') + 3400);
  t.ok('the astral soak card reads the defender\'s Mystic Armor',
    /this\.system\.derived\?\.mysticArmor/.test(card));
  t.ok('…and builds its TN through astralSoakTN',
    /SR3EActor\.astralSoakTN\(\{ power: stagedPower \?\? winnerCha, mysticArmor, naturalArmor \}\)/.test(card));
  // TODO 177 — p.175: "the Power of the attack is reduced by the target's natural armor", for DUAL beings.
  t.ok('the card deducts natural armour for a dual being (Body resists) only',
    /const naturalArmor = resist\.key === 'body' \? Math\.max\(0, Number\(this\.system\.naturalArmor\) \|\| 0\) : 0/.test(card));
  t.ok('…and says so on the card', /Natural armor −\$\{naturalArmor\} Power/.test(card));
  const models = readFileSync(new URL('../scripts/data/ActorDataModels.js', import.meta.url), 'utf8');
  t.is('natural armour is a stored field on characters and NPCs',
    (models.match(/naturalArmor:\s+new NumberField\(\{ integer: true, initial: 0, min: 0 \}\)/g) ?? []).length, 2);
  const sheet = readFileSync(new URL('../scripts/sheets/SR3EActorSheet.js', import.meta.url), 'utf8');
  t.ok('the Magic tab edits it', /name="system\.naturalArmor"/.test(sheet));
  t.ok('the card takes its pool from astralResistPool, not a hard-coded Willpower',
    /SR3EActor\.astralResistPool\(/.test(card) && !/attributes\?\.willpower/.test(card));
  const roll = src.slice(src.indexOf('static async handleAstralSoakRoll('), src.indexOf('static async handleAstralSoakRoll(') + 3000);
  t.ok('the resist roll charges the Combat Pool it adds', /\.sr-astral-soak-cp/.test(roll) && /spendCombatPool\(useCP\)/.test(roll));
  // p.175: "Physical armor worn by a character has no effect in astral combat."
  t.ok('…and never worn armour', !/armorRatings\(/.test(card));
}
