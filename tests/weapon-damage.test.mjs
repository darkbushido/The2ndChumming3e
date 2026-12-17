/**
 * Damage to a weapon — a called shot, a blast, a drop (TODO 367 · SR3 p.114, p.119, p.124-125; CC p.86).
 * The books have no rule for it; the weapon is read as a small barrier.
 */
import { WeaponDamage } from '../scripts/data/weapon-damage.mjs';
import { ModRemoval, REPAIR } from '../scripts/data/mod-removal.mjs';
import { SR3E } from '../scripts/config.js';
import { readSource } from './helpers/source.mjs';

export const name = 'weapon-damage';

const read = p => readSource(p);

export async function run(t) {
  // The starting rating is the Barrier Rating Table's Heavy Material (SR3 p.124).
  t.is('a weapon starts at the table\'s Heavy Material', WeaponDamage.DEFAULT_RATING, SR3E.barrierRatings.find(m => m.name === 'Heavy Material').br);

  // The starting rating by material (the maintainer, 2026-12-17): 6, or 4 for wood, leather and plastic.
  const mat = SR3E.barrierRatings.find(m => m.name.startsWith('Average Material')).br;
  t.is('non-metal weapons start at Average Material', WeaponDamage.NONMETAL_RATING, mat);
  const starts = (type, name, category) => WeaponDamage.defaultFor({ type, name, system: { category } });
  t.is('a pistol is 6', starts('firearm', 'Ares Predator', 'HPist'), 6);
  t.is('a sword is 6', starts('melee', 'Katana', 'EDG'), 6);
  t.is('a bow is 4', starts('projectile', 'Bow', 'Bow'), 4);
  t.is('a crossbow is 4', starts('projectile', 'Heavy Crossbow', 'HCB'), 4);
  t.is('a sling is 4', starts('projectile', 'Sling Shot', 'SH'), 4);
  t.is('a club is 4', starts('melee', 'Club', 'CLB'), 4);
  t.is('a whip is 4', starts('melee', 'Whip', 'WHP'), 4);
  t.is('a staff filed under pole arms is 4', starts('melee', 'Quarterstaff', 'POL'), 4);
  t.is('a spear is 6', starts('melee', 'Spear', 'POL'), 6);
  t.is('a baseball bat is 4', starts('melee', 'Baseball Bat', 'other'), 4);
  t.is('"battery" is not a bat', starts('melee', 'Battery Cosh', 'other'), 6);

  // The cause multipliers (p.119 blast ×2, p.125 ranged ×2, melee ×2; a drop ×1).
  t.is('a called shot reads at twice the rating', WeaponDamage.multiplier('calledShot'), 2);
  t.is('a melee blow too', WeaponDamage.multiplier('meleeShot'), 2);
  t.is('a blast too', WeaponDamage.multiplier('blast'), 2);
  t.is('a drop at the normal rating', WeaponDamage.multiplier('dropped'), 1);

  // The Barrier Effect Table: below half the adjusted rating nothing; at half, the rating drops 1; above, holes.
  const hit = (power, cause = 'calledShot', record = null) => WeaponDamage.assess({ power, cause, record });
  t.is('Power 5 against 12: nothing (under 6)', hit(5).result, 'no_effect');
  t.ok('…and it is not marked', hit(5).nothing && hit(5).after === 6 && !hit(5).outOfAction);
  t.is('Power 6 against 12: the rating drops by 1', hit(6).after, 5);
  t.is('Power 14 against 12 (3 per increment): a hole, rating −1', hit(14).after, 5);
  t.is('Power 15 (one full increment above 12): rating −1 and a half-metre hole', hit(15).result + hit(15).holes, 'breach0.5');
  t.is('Power 24: four increments', hit(24).brReduction, 4);
  t.ok('…which is under half of 6, out of action', hit(24).outOfAction && hit(24).after === 2);

  // Out of action at half the starting rating or less (the regular-door rule, p.125), and it stays.
  t.ok('rating 4 of 6 is not yet', !hit(6, 'calledShot', { base: 6, reduced: 1 }).outOfAction);
  t.ok('rating 3 of 6 is', hit(6, 'calledShot', { base: 6, reduced: 2 }).outOfAction);
  t.ok('a later harmless hit leaves it so', hit(1, 'calledShot', { base: 6, reduced: 3, outOfAction: true }).outOfAction);
  t.ok('a harmless hit never puts one there', !hit(1, 'calledShot', { base: 6, reduced: 2 }).outOfAction);
  t.ok('…even at the line', !hit(1, 'calledShot', { base: 6, reduced: 3 }).outOfAction);

  // A blast reads at twice the rating too; a drop does nothing unless a Power is named.
  t.is('a blast of Power 6 against 12 hurts it', hit(6, 'blast').after, 5);
  t.is('the tool pre-fills the material\'s rating', /rec \? WeaponDamage\.rating\(rec\)\.base : WeaponDamage\.defaultFor\(weapon\)/.test(read('scripts/SR3EWeaponDamage.js')), true);
  t.ok('a drop with no Power does no damage (CC p.86)', hit(0, 'dropped').nothing);
  t.is('a drop the GM gives a Power of 3 (half of 6) still dents it', hit(3, 'dropped').after, 5);
  t.is('a drop reads at the normal rating (Power 5 would be nothing against 12 but is not against 6)', hit(5, 'dropped').after, 5);

  // Cumulative, and a custom starting rating.
  const first = hit(6);
  const rec = WeaponDamage.next(null, first, { cause: 'calledShot', power: 6, when: 1 });
  t.is('the record keeps what was taken off', rec.reduced, 1);
  t.is('…and a log', rec.log.length, 1);
  const second = hit(6, 'calledShot', rec);
  t.is('a second hit starts from the first', second.before, 5);
  t.is('…and ends at 4', second.after, 4);
  t.is('the GM\'s own starting rating', WeaponDamage.assess({ power: 6, cause: 'calledShot', base: 10 }).before, 10);
  t.is('…is not used once a record exists', WeaponDamage.assess({ power: 6, cause: 'calledShot', record: rec, base: 10 }).before, 5);

  // The sheet line.
  t.is('an unhurt weapon has no chip', WeaponDamage.chipText(null), null);
  t.is('a damaged one says so', WeaponDamage.chipText({ base: 6, reduced: 2 }), 'damaged — Barrier Rating 4/6');
  t.is('an out-of-action one says so', WeaponDamage.chipText({ base: 6, reduced: 4, outOfAction: true }), 'out of action — Barrier Rating 2/6');

  // Which called shots name a weapon.
  t.ok('"their gun"', WeaponDamage.mentionsWeapon('their gun'));
  t.ok('"the pistol"', WeaponDamage.mentionsWeapon('the pistol'));
  t.ok('"sword"', WeaponDamage.mentionsWeapon('sword'));
  t.ok('"tires" is not a weapon', !WeaponDamage.mentionsWeapon('tires'));
  t.ok('"window" is not', !WeaponDamage.mentionsWeapon('window'));
  t.ok('"gunner\'s seat" is not (a whole word)', !WeaponDamage.mentionsWeapon("gunner's seat"));

  // The card's words say what the book says.
  t.ok('the drop says the book gives no damage', /no damage \(CC p\.86\)/.test(WeaponDamage.describe(hit(0, 'dropped'), { weapon: 'Ares Predator', cause: 'dropped' })));
  t.ok('an out-of-action line says so', /out of action/.test(WeaponDamage.describe(hit(24), { weapon: 'Ares Predator', power: 24 })));

  // The repair price: the barrel's share, carried over (TODO 278).
  t.is('a weapon out of action costs 50% to repair, like the barrel', REPAIR.frame.share, REPAIR.barrel.share);
  t.is('repairCost reads the frame share', ModRemoval.repairCost({ system: { cost: 600 } }, 'frame'), 300);

  // Wiring.
  const items = read('scripts/documents/SR3EItem.js');
  const actor = read('scripts/documents/SR3EActor.js');
  const sr3e = read('scripts/sr3e.js');
  const tool = read('scripts/SR3EWeaponDamage.js');
  t.ok('a ranged called shot naming a weapon is carried to the card', /options\.calledWeapon\s+= weaponOpts\?\.calledShot === 'subtarget' && WeaponDamage\.mentionsWeapon\(weaponOpts\.calledShotTarget\)/.test(items));
  t.is('…through every explosion', (actor.match(/calledWeapon: (options|state)\.calledWeapon \?\? false/g) ?? []).length, 3);
  t.ok('the ranged hit offers it', /state\.calledWeapon === true \? SR3EActor\._weaponDamageOffer\(\{\s*cause: 'calledShot'/.test(actor) && /postRollHtml \+= weaponShot;/.test(actor));
  t.ok('the melee hit offers it', /WeaponDamage\.mentionsWeapon\(ctx\.calledShotTarget\)\) \{\s*stagingHtml \+= SR3EActor\._weaponDamageOffer\(\{ cause: 'meleeShot'/.test(actor));
  t.ok('a blast offers it for the characters caught', /_weaponDamageOffer\(\{ cause: 'blast', targets: carriers/.test(actor));
  t.ok('the button is GM only', /sr-weapon-damage-btn[\s\S]{0,200}!game\.user\.isGM\) return _denyBtn/.test(sr3e));
  t.ok('and a GM tool opens it', /sr3e-weapon-damage-btn', '🔫 Weapon Damage'/.test(sr3e));
  t.ok('recording writes the flags and a card, and applies nothing else', /setFlag\(NS, 'weaponDamage'/.test(tool) && /setFlag\(NS, 'needsRepair', \{ part: 'frame'/.test(tool) && !/\.update\(\{ 'system\.wounds/.test(tool));
  t.ok('only the GM records', /if \(!game\.user\.isGM\)/.test(tool));
  t.ok('✔ Repaired also clears the rating', /unsetFlag\('The2ndChumming3e', 'weaponDamage'\)/.test(read('scripts/SR3EItemMods.js')));
  t.ok('the item sheet banner shows a damaged weapon', /WeaponDamage\.chipText\(WeaponDamage\.record\(this\.document\)\)/.test(read('scripts/sheets/SR3EItemSheet.js')));
}
