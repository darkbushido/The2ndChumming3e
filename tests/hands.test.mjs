/**
 * Hands · SR3 p.112 (TODO 49) — what a weapon takes, what a character holds, and the second-gun
 * guess in the GM's TN window.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { Hands, DUAL_WIELD_CATEGORIES } from '../scripts/data/hands.mjs';
import { ReadyWeapon } from '../scripts/data/ready-weapon.mjs';
import { guessGearModifiers } from '../scripts/SR3ECombatModifiers.js';

export const name = 'hands';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  const H = Hands;
  const w = (type, category, extra = {}) => ({ id: `${type}-${category}-${Math.random()}`, name: `${category}`, type, system: { category, ...extra } });

  /* ── The category defaults (no table — the maintainer's decision) ───────────── */
  t.eq('pistols and SMGs take one hand', ['HPist', 'LPist', 'HOPist', 'SMG', 'MaPist'].map(c => H.defaultHands('firearm', c)), [1, 1, 1, 1, 1]);
  t.eq('rifles, shotguns, machine guns, launchers take two', ['AsRf', 'ShtG', 'Snip', 'LMG', 'GrLn'].map(c => H.defaultHands('firearm', c)), [2, 2, 2, 2, 2]);
  t.eq('bows and crossbows two; a sling one', ['Bow', 'LCB', 'HCB', 'SL'].map(c => H.defaultHands('projectile', c)), [2, 2, 2, 1]);
  t.eq('pole arms two, other melee one, fists and cyber-melee none', ['POL', 'EDG', 'CLB', 'UNA', 'CYB'].map(c => H.defaultHands('melee', c)), [2, 1, 1, 0, 0]);
  t.is('a stored value wins — the one-handed crossbow', H.handsFor(w('projectile', 'LCB', { hands: 1 })), 1);
  t.is('…and 0 is a real value, not blank', H.handsFor(w('firearm', 'AsRf', { hands: 0 })), 0);
  t.is('a blank field reads the category default', H.handsFor(w('firearm', 'AsRf', { hands: null })), 2);

  /* ── What is in hand ───────────────────────────────────────────────────────── */
  const ready = i => ReadyWeapon.isReady(i);
  const rifle = w('firearm', 'AsRf'), pistol = w('firearm', 'HPist'), sword = w('melee', 'EDG'), holstered = w('firearm', 'HPist', { ready: false });
  t.eq('two hands, a rifle: full', H.usage([rifle], {}, ready).used, 2);
  t.ok('a rifle and a pistol ready is more than two hands — reported', H.usage([rifle, pistol], {}, ready).over);
  t.ok('…unless the GM gives a third hand', !H.usage([rifle, pistol], { extraHands: 1 }, ready).over);
  t.is('a holstered gun is not in hand', H.usage([holstered, sword], {}, ready).used, 1);
  t.is('fists take no hand', H.usage([w('melee', 'UNA')], {}, ready).used, 0);

  /* ── p.112: two guns, pistol or SMG class only ─────────────────────────────── */
  t.ok('a pistol with another ready pistol in the other hand', !!H.secondGun([pistol, w('firearm', 'SMG')], pistol, ready));
  t.ok('…not with the other one holstered', !H.secondGun([pistol, holstered], pistol, ready));
  t.eq('an empty gun cannot fire, unless ammunition is not tracked', [H.hasRounds(w('firearm', 'SMG', { loadedRounds: 0 })), H.hasRounds(w('firearm', 'SMG', { loadedRounds: 5 })), H.hasRounds(w('firearm', 'SMG'), false)], [false, true, true]);
  t.ok('…so it is no second gun, in the fire mode window or the GM\'s', /isReady\(i\) && Hands\.hasRounds\(i/.test(read('scripts/documents/SR3EItem.js')) && /isReady\(i\) && Hands\.hasRounds\(i/.test(read('scripts/SR3ECombatModifiers.js')));
  t.ok('…and never a rifle, however many hands (the class whitelist, not free hands)', !H.secondGun([rifle, w('firearm', 'AsRf')], rifle, ready));
  t.eq('the whitelist is p.112\'s pistol and SMG classes', DUAL_WIELD_CATEGORIES, ['HOPist', 'LPist', 'MPist', 'HPist', 'VHP', 'MaPist', 'SMG']);

  const smartPistol = w('firearm', 'HPist', { accessories: 'Smartgun, Laser' });
  const actor = items => ({ items });
  const one = guessGearModifiers(actor([smartPistol, { id: 's', name: 'Smartlink', type: 'cyberware', system: {} }]), smartPistol);
  // Not the laser too: a laser sight is never used with a smartlink system (SR3 p.281; the maintainer, 2026-11-07).
  t.ok('one gun: smartlink guessed (not its laser, p.281), no second firearm', one.smartlink && !one.laserSight && !one.secondFirearm);
  const two = guessGearModifiers(actor([smartPistol, w('firearm', 'LPist'), { id: 's', name: 'Smartlink', type: 'cyberware', system: {} }]), smartPistol);
  t.ok('a gun in each hand: +2 guessed, and smartlink, goggles and laser withdrawn ("negates", p.112)',
    two.secondFirearm && !two.smartlink && !two.smartGoggles && !two.laserSight);

  /* ── Data and wiring ──────────────────────────────────────────────────────── */
  const model = read('scripts/data/ItemDataModels.js');
  t.is('`hands` (nullable) on the four weapon models', (model.match(/hands:\s+new NumberField\(\{ integer: true, nullable: true, initial: null, min: 0, max: 2 \}\)/g) ?? []).length, 4);
  t.is('`extraHands` on characters and NPCs', (read('scripts/data/ActorDataModels.js').match(/extraHands:\s+new NumberField/g) ?? []).length, 2);
  t.ok('the second-firearm row renders now, in the guessed Gear group',
    /key: 'secondFirearm',\s+label: 'Using a second firearm',\s+mod: \+2,\s+mvp: true,\s+group: 'gear', gear: true/.test(read('scripts/SR3ECombatModifiers.js')));
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('the Weapons tab says what is in hand, and the extra-hands box is the GM\'s',
    /\$\{this\._handsLine\(actor\)\}/.test(sheet) && /gm \? 'name="system\.extraHands"' : 'disabled'/.test(sheet));
  t.is('the item sheet has a Hands box on all four weapon types', (read('scripts/sheets/SR3EItemSheet.js').match(/this\._f\('Hands', 'hands'/g) ?? []).length, 4);

  // Every shipped weapon in the item packs carries its hands (tools/fill-weapon-hands.mjs).
  const src = new URL('../packs-src', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
  let weapons = 0; const blank = [];
  for (const p of readdirSync(src).filter(p => /-(firearms|melee|projectiles)$/.test(p))) {
    for (const f of readdirSync(join(src, p))) {
      const g = JSON.parse(readFileSync(join(src, p, f), 'utf8'));
      if (!['firearm', 'melee', 'projectile', 'thrown'].includes(g.doc?.type)) continue;
      weapons++;
      if (g.doc.system?.hands === null || g.doc.system?.hands === undefined) blank.push(`${p}/${g.doc.name}`);
    }
  }
  // 293 with the SR2 packs parked in archive/sr2/ (2026-09-24); 397 after the fan archive removed 115 firearms, 3 melee and 2 projectiles.
  t.ok('the weapon packs were found', weapons > 250, `${weapons}`);
  t.eq('…and every shipped weapon stores its hands', blank.slice(0, 5), []);

  /* ── Two guns, one action; recoil both ways (SR3 p.106, p.112) ─────────────────────────── */
  t.is('both guns on a Simple mode: one Simple Action', H.pairAction('SA', 'BF'), 'fireWeapon');
  t.is('either gun on full auto: the Complex Action', H.pairAction('SA', 'FA'), 'fireAutomatic');
  t.ok('CC p.94: SA with BF is the same action type', H.sameActionType('SA', 'BF'));
  t.ok('…SA with FA is not', !H.sameActionType('SA', 'FA'));
  t.is("each gun takes the other's uncompensated recoil", H.pairRecoil(3, 3), 6);
  t.is('…a gun with no recoil of its own still takes the other\'s', H.pairRecoil(0, 2), 2);
  t.is('…never negative', H.pairRecoil(-1, 2), 2);

  /* ── Quick-drawing two (p.107) ─────────────────────────────────────────────────────────── */
  const holsA = w('firearm', 'HPist', { ready: false, concealability: '6' }), holsB = w('firearm', 'LPist', { ready: false, concealability: '8' });
  const rifleBig = w('firearm', 'AsRf', { ready: false, concealability: '2' }), bigPist = w('firearm', 'HPist', { ready: false, concealability: '3' });
  const cq = i => ReadyWeapon.canQuickDraw(i);
  t.is('the partner is the other holstered pistol', H.quickDrawPartner([holsA, holsB], holsA, ready, cq)?.id, holsB.id);
  t.is('…never a ready gun', H.quickDrawPartner([holsA, pistol], holsA, ready, cq), null);
  t.is('…never a rifle or a gun too big to quick-draw', H.quickDrawPartner([holsA, rifleBig, bigPist], holsA, ready, cq), null);
  t.is('…and a rifle has no partner', H.quickDrawPartner([rifleBig, holsA], rifleBig, ready, cq), null);
  t.is('two drawn together: +2 to each test', ReadyWeapon.quickDrawTN({ holstered: true, two: true }), 6);

  /* ── Matched hand razors / spurs: +½ Strength to Power (p.121) ─────────────────────────── */
  const blade = (name, extra = {}) => ({ id: name + Math.random(), name, type: 'melee', system: { category: 'CYB', ...extra } });
  t.ok('two spurs are a pair', H.hasBladePair([blade('Spur'), blade('Spur')]));
  t.ok('a spur and hand razors are a pair — "two cyber-implant melee weapons"', H.hasBladePair([blade('Spur'), blade('Hand Razors')]));
  t.ok('one spur is not', !H.hasBladePair([blade('Spur')]));
  t.ok('a stack of two counts', H.hasBladePair([blade('Spur', { quantity: 2 })]));
  t.ok('a sword and a spur are not a pair', !H.hasBladePair([blade('Spur'), { id: 'k', name: 'Katana', type: 'melee', system: { category: 'EDG' } }]));
  t.ok('a stored spur is not fitted', !H.hasBladePair([blade('Spur'), { ...blade('Spur'), flags: { The2ndChumming3e: { stored: true } } }]));
  t.is('Logan, Strength 6: +3 (6M → 9M)', H.bladePairBonus(6), 3);
  t.is('rounded down', H.bladePairBonus(5), 2);

  /* ── Equip puts the weapon in hand (TODO 49) ───────────────────────────────────────────── */
  const sheathed = w('melee', 'EDG', { ready: false });
  t.eq('equipping a sheathed blade readies it', ReadyWeapon.equipUpdate(sheathed, true), { 'system.ready': true });
  t.is('…an already ready one changes nothing', ReadyWeapon.equipUpdate(w('melee', 'EDG'), true), null);
  t.ok('putting the equipped weapon away unequips it', ReadyWeapon.unequipsOnPutAway({ id: 'a', type: 'melee' }, 'a'));
  t.ok('…another weapon does not', !ReadyWeapon.unequipsOnPutAway({ id: 'b', type: 'melee' }, 'a'));
  t.eq('the migration readies the equipped sheathed blade', ReadyWeapon.readyEquippedMelee({ ...sheathed, id: 'a' }, 'a', 'character'), { 'system.ready': true });
  t.is('…is idempotent', ReadyWeapon.readyEquippedMelee({ ...w('melee', 'EDG'), id: 'a' }, 'a', 'character'), null);
  t.is('…and leaves an unequipped blade', ReadyWeapon.readyEquippedMelee({ ...sheathed, id: 'b' }, 'a', 'character'), null);

  /* ── Source-level: the flows use the rules (sheets cannot be imported without Foundry) ──── */
  const itemSrc = read('scripts/documents/SR3EItem.js'), sheetSrc = read('scripts/sheets/SR3EActorSheet.js'), migSrc = read('scripts/SR3EMigrations.js');
  t.ok('the first gun charges ONE action for the pair, by Hands.pairAction', /Hands\.pairAction\(fireModeResult\?\.mode, _pair\.mode\)/.test(itemSrc));
  t.ok('the second gun of a pair is not charged', /!options\.quickDrawn && !options\.pairedShot/.test(itemSrc));
  t.ok('the fire dialog adds the other gun recoil with Hands.pairRecoil', /Hands\.pairRecoil\(recoilTN, otherFresh\)/.test(itemSrc));
  // 2026-12-23: a nearly empty clip redid the recoil without the other gun, and the second gun counted the first one's rounds twice.
  t.ok('a short burst keeps the other gun\'s recoil', /fireModeResult\.recoilTN = Hands\.pairRecoil\(again\(_roundsBefore\), _otherRecoil\)/.test(itemSrc));
  t.ok('…counts from before the first gun fired', /_roundsBefore = options\.pairedShot\?\.roundsBefore \?\?/.test(itemSrc));
  t.ok('…and hands the second gun its shorter kick', /fireModeResult\.pair\.ownFresh = again\(0\)/.test(itemSrc));
  t.ok('the second gun adds the first one recoil', /Hands\.pairRecoil\(own, options\.pairedShot\.otherFresh\)/.test(itemSrc));
  t.ok('Quick Draw rolls one test per gun at +2 when two are drawn', /RW\.quickDrawTN\(\{ holstered: choice\.holstered, two \}\)/.test(itemSrc) && /for \(const gun of two \? \[item, mate\] : \[item\]\)/.test(itemSrc));
  t.ok('the melee flow adds the matched-blade bonus to Power for either fighter', /Hands\.bladePairBonus\(fighter\.system\?\.attributes\?\.strength\?\.value\)/.test(itemSrc) && /_defPair/.test(itemSrc));
  t.ok('Equip readies the weapon; the ✋ put-away unequips it', /RW\.equipUpdate\(item, true\)/.test(sheetSrc) && /RW\.unequipsOnPutAway\(item, this\.actor\.system\.equippedMelee\)/.test(sheetSrc));
  t.ok('a 0.10.0 migration readies the equipped melee weapon', /ReadyWeapon\.readyEquippedMelee\(item, item\?\.parent\?\.system\?\.equippedMelee/.test(migSrc));
}
