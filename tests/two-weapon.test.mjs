/**
 * Two-weapon rules · CC pp.94-96 (TODO 375) — Ambidexterity, two-weapon melee, pairing full auto, imaging
 * systems with two guns, and the Off-Hand skills.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { TwoWeapon } from '../scripts/data/two-weapon.mjs';
import { Hands } from '../scripts/data/hands.mjs';
import { sumModifiers } from '../scripts/SR3ECombatModifiers.js';
import { SR3ESkills } from '../scripts/config.js';
import { readSource as read } from './helpers/source.mjs';

export const name = 'two-weapon';

export async function run(t) {
  const W = TwoWeapon;

  /* ── Ambidexterity (CC p.96) — reductions alternate between the guns ───────── */
  const edgeOf = n => ({ derived: { edgeFlaw: { ambidexterity: n } } });
  t.eq('the Edge is 0 to 8 points', [W.ambidexterity({}), W.ambidexterity(edgeOf(6)), W.ambidexterity(edgeOf(12))], [0, 6, 8]);
  t.is('the retired sheet field no longer counts (0.10.0: it became the Edge)', W.ambidexterity({ ambidexterity: 6 }), 0);
  t.eq('first gun, at 0 / 2 / 4 / 6 / 8', [0, 2, 4, 6, 8].map(p => W.secondFirearmTN(p, 0)), [2, 1, 1, 0, 0]);
  t.eq('second gun, at 0 / 2 / 4 / 6 / 8', [0, 2, 4, 6, 8].map(p => W.secondFirearmTN(p, 1)), [2, 2, 1, 1, 0]);
  t.is('…never below no penalty', W.secondFirearmTN(20, 0), 0);
  t.eq('the GM window row is worth what the Edge leaves', [sumModifiers({ secondFirearm: true }), sumModifiers({ secondFirearm: true, secondFirearmTN: 1 }),
    sumModifiers({ secondFirearm: true, secondFirearmTN: 0 }), sumModifiers({ secondFirearmTN: 1 })], [2, 1, 0, 0]);
  t.eq('no Off-Hand skill needed at 6 and 8 only', [2, 4, 6, 8].map(p => W.noOffHandSkillNeeded(p)), [false, false, true, true]);

  /* ── The Two-Weapon Melee Table (CC p.96) ─────────────────────────────────── */
  const m = (nm, category, extra = {}) => ({ id: nm, name: nm, type: 'melee', system: { category, ...extra } });
  const secondaryNames = ['Club', 'Hand Razors', 'Spur', 'Hand Blade', 'Extendable Baton', 'CougarFineBladeKnife-Shrt', 'Forearm Snap Blades',
    'Katar', 'Knife', 'Kris', 'Nunchaku', 'Rattan Stick', 'Sai', 'Sap', 'Shock Glove', 'Survival Knife', 'Tomahawk', 'Vibro Knife', 'Whip'];
  const primaryOnly = ['Katana', 'Laser Cresent Axe', 'Mace', 'Macauitl', 'Ares Monosword', 'Morning Star', 'AZ-150 Stun Baton', 'Sword', 'Vibro Sword'];
  t.eq('the Secondary column', secondaryNames.filter(n => !W.isSecondaryListed({ name: n })), []);
  t.eq('…which the primary-only weapons are not in', primaryOnly.filter(n => W.isSecondaryListed({ name: n })), []);
  t.eq('either column may be primary', [...secondaryNames, ...primaryOnly].filter(n => !W.isPrimaryListed({ name: n })), []);
  t.ok('a chainsaw is in neither', !W.isPrimaryListed({ name: 'Chainsaw' }) && !W.isSecondaryListed({ name: 'Chainsaw' }));

  /* ── What can go in the off hand ──────────────────────────────────────────── */
  const ready = i => i.system.ready !== false, hands = i => Hands.handsFor(i);
  const katana = m('Katana', 'EDG'), knife = m('Knife', 'EDG'), staff = m('Staff', 'POL'), fists = m('Unarmed Combat', 'UNA'),
    horns = m('Horn Implants', 'CYB'), sheathed = m('Club', 'CLB', { ready: false }), stored = { ...m('Sai', 'CLB'), flags: { The2ndChumming3e: { stored: true } } };
  const list = W.secondaries([katana, knife, staff, fists, horns, sheathed, stored], katana, ready, hands);
  t.eq('held, one-handed, not the fists, horns or a stored one', list.map(x => x.name), ['Knife']);
  t.ok('…flagged as on the table', list[0].listed);
  t.eq('two spurs as one stack: the second spur', W.secondaries([m('Spur', 'CYB', { quantity: 2 })], m('Spur', 'CYB', { quantity: 2 }), ready, hands).map(x => x.name), ['Spur']);
  t.eq('…one spur is not its own partner', W.secondaries([m('Spur', 'CYB')], m('Spur', 'CYB'), ready, hands), []);
  t.eq('a two-handed primary leaves no off hand', W.secondaries([staff, knife], staff, ready, hands), []);
  t.eq('bare fists are no primary weapon', W.secondaries([knife], fists, ready, hands), []);

  /* ── Off-Hand skills and the dice ─────────────────────────────────────────── */
  t.eq('the skill per category', [['Whip', 'Whips'], ['Knife', 'Edged Weapons'], ['Club', 'Clubs'], ['Spur', 'Cyber Implant Combat']]
    .map(([w, s]) => W.offHandSkillName({ name: w }, s)),
    ['Off-Hand Whips', 'Off-Hand Edged Weapons', 'Off-Hand Clubs', 'Off-Hand Cyber-Implant Combat']);
  t.is('an implant blade filed under another category still uses it', W.offHandSkillName({ name: 'Spur' }, 'Armed Combat'), 'Off-Hand Cyber-Implant Combat');
  t.ok('an Off-Hand skill is recognised', W.isOffHandSkill('Off-Hand Clubs') && !W.isOffHandSkill('Clubs'));

  t.eq('half the Off-Hand skill, rounded down', W.offHandDice({ offSkill: 5, quickness: 6 }), { dice: 2, tnMod: 0, noPool: false, source: 'offhand' });
  t.is('…and half its bonus dice', W.offHandDice({ offSkill: 4, offBonus: 3 }).dice, 3);
  t.eq('Ambidexterity 6: half the ordinary skill (the book\'s Whips 6 → 3)', W.offHandDice({ normalSkill: 6, offSkill: 2, points: 6 }),
    { dice: 3, tnMod: 0, noPool: false, source: 'ambidexterity' });
  t.is('…not at 4 points', W.offHandDice({ normalSkill: 6, points: 4, quickness: 2 }).source, 'quickness');
  t.eq('no Off-Hand skill: half Quickness, +4 TN, no Combat Pool', W.offHandDice({ normalSkill: 6, quickness: 5 }),
    { dice: 2, tnMod: 4, noPool: true, source: 'quickness' });

  const info = { skillDice: 6, skillRating: 4, specBonus: 2, availPool: 9, isDefault: false };
  t.eq('the book\'s J-Rick: Katana 6 + 2 dice, up to 6 Combat Pool', (({ skillDice, availPool, defaultTnMod }) => [skillDice, availPool, defaultTnMod])(W.applyOffHand(info, { dice: 2, tnMod: 0, noPool: false })), [8, 6, 0]);
  t.eq('a defaulted off hand: no Combat Pool, +4', (({ availPool, defaultTnMod }) => [availPool, defaultTnMod])(W.applyOffHand(info, { dice: 2, tnMod: 4, noPool: true })), [0, 4]);
  t.is('…which does not stack on a primary already at +4', W.applyOffHand({ ...info, isDefault: true, defaultTnMod: 4 }, { dice: 2, tnMod: 4, noPool: true }).defaultTnMod, 4);

  t.ok('off-hand dice or the matched-blade Power, never both', W.bladePair({ offered: true, ticked: true }) && !W.bladePair({ offered: true, ticked: true, secondary: 'x' })
    && !W.bladePair({ offered: true, ticked: false }));

  /* ── Two guns: same action type, and no imaging systems (CC p.94) ─────────── */
  const modes = ['SA', 'BF', 'FA'];
  t.eq('with Cannon Companion, full auto pairs with full auto', Hands.pairModes('FA', modes, true), ['FA']);
  t.eq('…and semi with the Simple modes', Hands.pairModes('SA', modes, true), ['SA', 'BF']);
  t.eq('without it, never full auto', [Hands.pairModes('FA', modes, false), Hands.pairModes('SA', modes, false)], [[], ['SA', 'BF']]);
  t.eq('two guns lose magnification — either gun of the pair', [W.withdrawsMagnification({ pair: {}, cc: true }), W.withdrawsMagnification({ paired: {}, cc: true })], [true, true]);
  t.eq('…one gun, or the book off, keeps it', [W.withdrawsMagnification({ cc: true }), W.withdrawsMagnification({ pair: {}, cc: false })], [false, false]);

  /* ── The Off-Hand skills ship ─────────────────────────────────────────────── */
  const offHand = ['Off-Hand Clubs', 'Off-Hand Cyber-Implant Combat', 'Off-Hand Edged Weapons', 'Off-Hand Whips'];
  t.eq('in the skill list', SR3ESkills['Combat skills'].map(s => s.name).filter(n => W.isOffHandSkill(n)), offHand);
  const dir = new URL('../packs-src/sr3e-skills/', import.meta.url);
  const docs = readdirSync(dir).filter(f => f.startsWith('off-hand-')).map(f => JSON.parse(readFileSync(new URL(f, dir), 'utf8')).doc);
  t.eq('…and in the compendium', docs.map(d => d.name).sort(), offHand);
  t.eq('Whips on Quickness, the rest Strength (CC p.105)', docs.map(d => d.system.linkedAttribute === 'quickness').filter(Boolean).length, 1);

  /* ── Wiring (sheets and dialogs cannot be imported without Foundry) ───────── */
  const item = read('scripts/documents/SR3EItem.js'), actor = read('scripts/documents/SR3EActor.js');
  t.ok('the second-weapon choice is offered only with Cannon Companion on', /optionalRuleAllowed\('cc'\)\s*\? TwoWeapon\.secondaries\(/.test(item));
  t.ok('the attacker alone gets the off-hand dice', /Object\.assign\(atkInfo, TwoWeapon\.applyOffHand\(atkInfo, off\)/.test(item) && !/applyOffHand\(defInfo/.test(item));
  t.ok('the matched-blade box goes through the rule', /TwoWeapon\.bladePair\(\{ offered: bladePairOffered/.test(item));
  // The unarmed candidates filter by hand; every other lookup goes through `weaponSkill`, which filters once.
  t.is('no weapon lookup takes an Off-Hand skill for its own', (item.match(/!TwoWeapon\.isOffHandSkill\(i\.name\)/g) ?? []).length, 2);
  t.is('…every attack uses the shared lookup', (item.match(/= SR3EItem\.weaponSkill\(actor, /g) ?? []).length, 5);
  t.ok('the card clamps Combat Pool for two weapons', /ctx\.atkInfo\?\.twoWeapon && atkCombatPool > /.test(actor));
  t.ok('the GM window uses the Edge and which gun it is', /secondFirearmTN\(TwoWeapon\.ambidexterity\(ctx\.attacker\?\.system\), ctx\.pairOrdinal\)/.test(item)
    && /pairOrdinal:\s+options\.pairedShot \? 1 : 0/.test(item) && /state\.secondFirearmTN = secondTN/.test(item));
  t.ok('the second gun is handed its own full-auto rounds', /rounds: _pair\.rounds/.test(item) && /m === 'FA' \? options\.pairedShot\.rounds/.test(item));
  t.ok('magnification is withdrawn by the rule', /TwoWeapon\.withdrawsMagnification\(\{ pair: fireModeResult\?\.pair, paired: options\.pairedShot/.test(item));
  t.ok('Ambidexterity reads the Edge\'s summary and nothing else', /const edge = Math\.trunc\(Number\(sys\?\.derived\?\.edgeFlaw\?\.ambidexterity\) \|\| 0\);/.test(read('scripts/data/two-weapon.mjs')));
  t.ok('the Edge is read on the sheet, and the old box and field are gone (0.10.0)', /TwoWeapon\.ambidexterity\(actor\.system\)/.test(read('scripts/sheets/SR3EActorSheet.js'))
    && !/name="system\.ambidexterity"/.test(read('scripts/sheets/SR3EActorSheet.js')) && !/\n\s+ambidexterity:\s+new NumberField/.test(read('scripts/data/ActorDataModels.js')));
}
