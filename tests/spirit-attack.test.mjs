/**
 * A spirit's physical attack · SR3 pp.264-268, MitS p.136. Its Reaction, its printed Damage Code and Reach, its Combat Pool.
 * Found by comparing with the upstream fork's 0.5.0 notes, 2026-12-25: ours sent a spirit to the Default table (Strength, +4) with a punch.
 */
import { installGlobals, installGame } from './helpers/foundry.mjs';
import { readSource } from './helpers/source.mjs';
import { SpiritAttack } from '../scripts/data/spirit-attack.mjs';
import { INSECT_TABLE } from '../scripts/data/insect-spirits.mjs';

installGlobals();
installGame({ sr3e: {} });
const { SR3EItem } = await import('../scripts/documents/SR3EItem.js');

export const name = 'spirit-attack';

const spirit = (attack, { force = 4, strength = 8, reaction = 2, pool = 5, items = [], key = '' } = {}) => ({
  name: 'Spirit', items,
  system: { attributes: { strength: { value: strength }, reaction: { value: reaction } }, derived: { availableCombatPool: pool } },
  flags: { The2ndChumming3e: { isSpirit: true, attack, force, spiritTypeKey: key } },
});
const person = { name: 'Ann', items: [], system: { attributes: { strength: { value: 3 }, reaction: { value: 5 } }, derived: { availableCombatPool: 6 } }, flags: {} };

export async function run(t) {
  const P = (s, f) => SpiritAttack.parse(s, f);
  t.eq('land: (F+4)S', P('(F+4)S', 4), { damage: '8S', reach: 0 });
  t.eq('earth: +1 Reach', P('(F+4)S, +1 Reach', 3), { damage: '7S', reach: 1 });
  t.eq('waters: Stun', P('(F)S Stun', 5), { damage: '5S Stun', reach: 0 });
  t.eq('man: (F-2)M', P('(F-2)M', 5), { damage: '3M', reach: 0 });
  t.eq('never below zero', P('(F-3)M Stun', 1), { damage: '0M Stun', reach: 0 });
  t.eq('insects and MitS elements use Strength', P('(STR)M', 4), { damage: '(STR)M', reach: 0 });
  t.is('air: as powers', P('As powers', 4), null);

  // Every printed attack in the tables is read, bar the air elemental's.
  const lines = [...Object.values(INSECT_TABLE).flatMap(i => Object.values(i.castes).map(c => c.attack))];
  t.ok('the insect table is not empty', lines.length > 10);
  t.eq('every insect line reads', lines.filter(l => !P(l, 4)), []);

  const land = spirit('(F+4)S');
  const w = SR3EItem._unarmedWeapon(land);
  t.eq('its weapon is the printed attack', [w.name, w.system.damage, w.system.reach], ['Natural attack', '8S', 0]);
  t.eq('…and parses', [SR3EItem.parseDamageCode(w.system.damage, land).power, SR3EItem.parseDamageCode(w.system.damage, land).isStun], [8, false]);
  t.is('it defends with it too', SR3EItem._getEquippedMelee(land).system.damage, '8S');
  t.is('an insect hits with its Strength', SR3EItem.parseDamageCode(SR3EItem._unarmedWeapon(spirit('(STR)M', { strength: 7 })).system.damage, spirit('(STR)M', { strength: 7 })).power, 7);

  const info = SR3EItem._buildMeleePoolInfo(land, w);
  t.eq('it rolls Reaction, does not default, and has Combat Pool', [info.skillDice, info.isDefault, info.availPool], [2, false, 5]);
  t.ok('the card says so', /Reaction/.test(info.skillName));
  const skilled = spirit('(F+4)S', { items: [{ type: 'skill', name: 'Unarmed Combat', system: { rating: 6 } }] });
  t.is('a skill the GM gave it is used', SR3EItem._buildMeleePoolInfo(skilled, w).skillDice, 6);

  t.is('air: powers only', SpiritAttack.of(spirit('As powers'))?.powersOnly, true);
  t.is('wind: powers only', SpiritAttack.of(spirit('(F-3)M Stun (wind spirits attack only with powers)', { key: 'wind_spirit' }))?.powersOnly, true);
  t.is('mist: not', SpiritAttack.of(spirit('(F-3)M Stun (wind spirits attack only with powers)', { key: 'mist_spirit' }))?.powersOnly, false);

  t.is('a person still punches', SR3EItem._unarmedWeapon(person).system.damage, '(STR)M Stun');
  t.is('…and still defaults', SR3EItem._buildMeleePoolInfo(person, SR3EItem._unarmedWeapon(person)).isDefault, true);

  const summon = readSource('scripts/documents/SR3ESpiritSummoning.js');
  t.ok('the summoned spirit carries its printed attack and Force', /attack:\s+spiritDef\.attack \?\? null/.test(summon) && /\n\s+force,\n/.test(summon));
  t.ok('the sheet shows it', /SpiritAttack\.of\(actor\)/.test(readSource('scripts/sheets/SR3EActorSheet.js')));
}
