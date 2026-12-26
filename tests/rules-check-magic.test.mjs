/**
 * Rules check of the magic chapters against the printed books (SR3 core, Magic in the Shadows).
 */
import { installGlobals, installGame } from './helpers/foundry.mjs';
import { readSource } from './helpers/source.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
const made = [];
globalThis.ChatMessage = { create: async d => { made.push(d); return d; }, getSpeaker: () => ({}) };
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');
const { SR3EItem } = await import('../scripts/documents/SR3EItem.js');
const { AstralCombat } = await import('../scripts/data/astral-combat.mjs');
const { SkillRules } = await import('../scripts/data/skill-rules.mjs');
const { RitualSorcery } = await import('../scripts/data/ritual-sorcery.mjs');
const { SpellPoolCap } = await import('../scripts/data/spell-pool-cap.mjs');

export const name = 'rules-check-magic';

export async function run(t) {
  // SR3 p.174 - astral combat uses the melee rules: the tie goes to the attacker (p.122), base damage.
  const mk = (id, n) => ({ id, name: n, system: { attributes: { charisma: { base: 5 } } }, items: [] });
  installGame({ sr3e: { SR3E }, actors: [mk('a', 'Attacker'), mk('d', 'Defender')] });
  const dice = n => Array.from({ length: 4 }, (_, i) => ({ success: i < n }));
  made.length = 0;
  await SR3EActor._postAstralResult({ attackerActorId: 'a', defenderActorId: 'd', atkRawDamage: '5M', defRawDamage: '4M' }, dice(2), dice(2));
  const card = made[0]?.content ?? '';
  t.ok('an astral tie goes to the attacker', /goes to the attacker, Attacker/.test(card));
  t.ok('…at base damage, resisted by the defender', /"actorId":"d"/.test(card) && /"stagedPower":5,"stagedLevel":"M"/.test(card));
  t.ok('the result card calls the melee outcome', /= SR3EActor\.meleeOutcome\(atkSuccesses, defSuccesses\);/.test(
    readSource('scripts/documents/SR3EActor.js').split('static async _postAstralResult(')[1].split('static astralSoakTN(')[0]));

  // p.174 - Sorcery in place of the armed skill or Unarmed Combat.
  const sk = o => AstralCombat.skill(o);
  const sword = { skillName: 'Edged Weapons', skillDice: 3, isDefault: false };
  const sorc = { name: 'Sorcery', dice: 6 };
  t.is('a weapon focus wielder may use Sorcery instead', sk({ weapon: sword, sorcery: sorc }).skillName, 'Sorcery');
  t.is('…the armed skill when it is better', sk({ weapon: { ...sword, skillDice: 7 }, sorcery: sorc }).skillDice, 7);
  t.ok('no armed skill but Sorcery is no default', !sk({ weapon: { ...sword, isDefault: true }, sorcery: sorc }).isDefault);
  t.ok('neither is a default', sk({ weapon: { ...sword, isDefault: true } }).isDefault);
  // p.174 - a spirit in astral form rolls its Force; materialized it does not.
  t.is('an astral spirit rolls Force', sk({ spiritForce: 5, astralForm: true, defaultDice: 1 }).skillDice, 5);
  t.ok('…without defaulting', !sk({ spiritForce: 5, astralForm: true }).isDefault);
  t.ok('a materialized spirit does not', sk({ spiritForce: 5, astralForm: false }).skillName !== 'Force');
  // p.173 - Charisma stands in for Strength while projecting.
  t.is('a projector defaults on Charisma', AstralCombat.strengthAttr('astral'), 'charisma');
  t.is('a dual being on Strength', AstralCombat.strengthAttr('dual'), 'strength');
  const combat = readSource('scripts/documents/SR3EActor.js').split('async rollAstralCombat(')[1].split('static async postAstralCard(')[0];
  t.ok('astral defaulting asks for that Attribute', /linkedAttr: AstralCombat\.strengthAttr\(/.test(combat));
  t.ok('astral skill choice goes through AstralCombat.skill', /AstralCombat\.skill\(\{/.test(combat) && /sorcery: sorceryChoice,/.test(combat));

  // p.191 - a weapon focus in astral combat reads Charisma where its code says Strength.
  const actor = { system: { attributes: { charisma: { base: 6 }, strength: { value: 4 } } } };
  const focus = SR3EItem.parseDamageCode('(STR+3)M', AstralCombat.focusReader(actor, 'astral'));
  t.is('the astral focus Power is Charisma + 3', focus.power, 9);
  t.is('…and Charisma is not added twice', SR3EActor.astralDamageCode({ astralMode: 'astral', attributes: actor.system.attributes, weaponFocus: focus }).code, '9M');
  t.is('a dual being keeps Strength', SR3EItem.parseDamageCode('(STR+3)M', AstralCombat.focusReader(actor, 'dual')).power, 7);
  t.ok('astral combat reads the focus through focusReader', /AstralCombat\.focusReader\(actor, astralMode\)/.test(combat));

  // p.82 - a specialisation is read from the list (level = bonus over the base).
  const re = /^astral combat$/i;
  t.is('the listed level is used', SkillRules.specBonus({ specialisations: [{ name: 'Astral Combat', level: 3 }] }, re), 3);
  t.is('the old single string is worth 2', SkillRules.specBonus({ specialisation: 'astral combat' }, re), 2);
  t.is('no such specialisation is 0', SkillRules.specBonus({ specialisations: [{ name: 'Spellcasting', level: 3 }] }, re), 0);
  t.is('a ritual member adds the specialisation level', RitualSorcery.memberDice({ sorcery: 5, spec: 3 }), 8);

  // Every Sorcery Test reads the list, never only the old string.
  const actorSrc = readSource('scripts/documents/SR3EActor.js');
  const itemSrc  = readSource('scripts/documents/SR3EItem.js');
  t.ok('Spell Defense reads the specialisation list', /SkillRules\.specBonus\(sorcery\?\.system, \/spell\.\?defense\/i\)/.test(actorSrc));
  t.ok('Dispelling reads it', /SkillRules\.specBonus\(sorcerySkill\?\.system, \/dispel\/i\)/.test(actorSrc));
  t.ok('casting reads it', /SkillRules\.specBonus\(sorcerySkill\?\.system, \/spellcasting\/i\)/.test(itemSrc));
  t.ok('casting several reads it', /SkillRules\.specBonus\(sorcery\?\.system, \/spellcasting\/i\)/.test(itemSrc));
  t.ok('ritual sorcery reads it', /SkillRules\.specBonus\(sk\?\.system, \/ritual\/i\)/.test(readSource('scripts/SR3ERitual.js')));

  // MitS p.79 - shielding dice also resist elemental manipulations, whose resistance is the soak card (SR3 p.183).
  const shielder = { id: 's', system: { shieldingDice: 4, shieldingSubjects: ['t'], initiateGrade: 3 } };
  installGame({ sr3e: { SR3E, isLiveActor: () => true }, actors: [shielder] });
  const target = Object.assign(new SR3EActor(), { id: 't', type: 'character', items: [], system: { attributes: { body: { value: 3, base: 3 } }, derived: {} } });
  const soakDice = payload => target._soakSetup({ stagedPower: 6, stagedLevel: 'M', rawDamage: '6M', ...payload }).body;
  t.is('a shielded target resists an elemental spell with the extra dice', soakDice({ elemental: true }), 7);
  t.is('…and a bullet with none', soakDice({}), 3);

  // Ritual sorcery: SR3 p.182, MitS p.38.
  t.is('the Sorcery Test takes no more Spell Pool than Ritual Pool dice', RitualSorcery.sorcerySpell('sorcery', 5, 3), 3);
  t.is('the Linking Test is left as asked', RitualSorcery.sorcerySpell('link', 1, 0), 1);
  t.is('a leader who used the Spell Pool has none for Drain', RitualSorcery.drainSpellPool('L', { leader: 'L', leaderSpellUsed: true }, 4), 0);
  t.is('…one who did not keeps it', RitualSorcery.drainSpellPool('L', { leader: 'L' }, 4), 4);
  t.is('…and so does another member', RitualSorcery.drainSpellPool('m', { leader: 'L', leaderSpellUsed: true }, 4), 4);
  t.ok('a DL Health spell asks for a Damage Level', RitualSorcery.takesDrainLevel('(DL)', 'Health'));
  t.ok('…a Combat spell too', RitualSorcery.takesDrainLevel('+1(DL)', 'Combat'));
  t.ok('…a spell with its own level does not', !RitualSorcery.takesDrainLevel('(F/2)S', 'Illusion'));
  const rit = readSource('scripts/SR3ERitual.js');
  t.ok('the window shows the level row for it', /R\.takesDrainLevel\(sp\?\.system\.drain, sp\?\.system\.category\)/.test(rit));
  t.ok('…and only then records one', /level: R\.takesDrainLevel\(go\.sp\.system\.drain, go\.sp\.system\.category\) \? go\.level : null/.test(rit));
  t.ok('the Sorcery Test caps the Spell Pool', /const wantSpell = R\.sorcerySpell\(pl\.step, alloc\.spell, alloc\.pool\);/.test(rit));
  t.ok('the step records that the leader used it', /leaderSpellUsed: ctx\.leaderSpellUsed \|\| spell > 0/.test(rit));
  t.ok('Drain reads the bar', /spellPoolForDrain: R\.drainSpellPool\(pl\.member, ctx, /.test(rit));
  t.ok('an all-ones Sorcery Test is carried', /clean\.glitch = allOnes;/.test(rit));
  t.ok('…to the Drain card', /castGlitch: !!ctx\.glitch,/.test(rit));

  // SR3 p.180 - no more Spell Pool dice than Sorcery dice allocated, on Spell Defense, Reflecting and Dispelling.
  t.is('2 Sorcery dice take 2 of 6 pool dice', SpellPoolCap.sorceryTest(6, 2), 2);
  t.ok('Spell Defense caps the Spell Pool', /spl = SpellPoolCap\.sorceryTest\(splWant, sor\);/.test(actorSrc));
  t.ok('Reflecting caps it (MitS p.78)', /spl: SpellPoolCap\.sorceryTest\(Math\.min\(n\('#rf-spl'\), spellAvail\), n\('#rf-sor'\)\)/.test(actorSrc));
  t.ok('Dispelling caps it', /const maxSpell   = SpellPoolCap\.sorceryTest\(availSpell, sorceryDice\);/.test(actorSrc));
}
