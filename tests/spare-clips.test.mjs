/**
 * Spare clips belong to one weapon · SR3 p.281 (TODO 203): they "are not interchangeable from weapon to weapon
 * even within the same class". The clip names its weapon model (`system.forWeapon`); blank fits until loaded.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AmmoStock } from '../scripts/data/ammo-stock.mjs';
import { AmmoShop, AMMO_INDEX_FIELDS } from '../scripts/data/ammo-shop.mjs';
import { NpcAmmo } from '../scripts/data/npc-ammo.mjs';
import { Cart } from '../scripts/data/cart.mjs';

export const name = 'spare-clips';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(ROOT, p), 'utf8');

export async function run(t) {
  const clip = { countedIn: 'reloads', loadMechanism: 'c', reloads: 2, roundsPerReload: 15, gunClass: 'HPist', forWeapon: 'Ares Predator' };
  t.ok('a Predator clip fits a Predator', AmmoStock.fits(clip, 'c', ['HPist'], 'Ares Predator'));
  t.ok('…whatever the case or spacing', AmmoStock.fits(clip, 'c', ['HPist'], ' ares  predator'));
  t.ok('…but not another heavy pistol of the same class and size', !AmmoStock.fits(clip, 'c', ['HPist'], 'Browning Max-Power'));
  t.ok('an unassigned clip fits any gun of its mechanism', AmmoStock.fits({ ...clip, forWeapon: '' }, 'c', ['HPist'], 'Browning Max-Power'));
  t.ok('a drum is a clip too', !AmmoStock.weaponFits({ ...clip, loadMechanism: 'd' }, 'Browning Max-Power'));
  t.ok('loose rounds stay shared by class (p.279)', AmmoStock.fits({ ...clip, countedIn: 'rounds', rounds: 30 }, 'c', ['HPist'], 'Browning Max-Power'));
  t.ok('a speed loader is not a clip', AmmoStock.weaponFits({ ...clip, loadMechanism: 'cy' }, 'Another Revolver'));

  t.is('a blank clip takes the first gun', AmmoStock.clipStamp({ ...clip, forWeapon: '' }, 'Ares Predator'), 'Ares Predator');
  t.is('…an assigned one keeps its own', AmmoStock.clipStamp(clip, 'Browning Max-Power'), null);
  t.is('…loose rounds are never assigned', AmmoStock.clipStamp({ countedIn: 'rounds', loadMechanism: 'c' }, 'Ares Predator'), null);

  const crit = AmmoShop.criteria({ name: 'Ares Predator', system: { category: 'HPist' }, mech: 'c', magSize: 15 });
  t.is('buying for a gun assigns the clip to it', AmmoShop.stampWeapon({ ...clip, forWeapon: '' }, crit), 'Ares Predator');
  t.ok('…and does not offer another weapon\'s clip', !AmmoShop.fits({ ...clip, forWeapon: 'Browning Max-Power' }, crit, 'clip'));
  t.ok('the search index carries the field', AMMO_INDEX_FIELDS.includes('system.forWeapon'));
  t.is('a single-item card carries the gun', Cart.linesOf({ gunModel: 'Ares Predator' })[0].gunModel, 'Ares Predator');

  const npc = NpcAmmo.plan([{ _id: 'g', name: 'Ares Predator', type: 'firearm', system: { category: 'HPist', ammunition: '15(c)' } }], { trackAmmo: true });
  t.is('an NPC\'s clips are its gun\'s', npc.ammo[0].system.forWeapon, 'Ares Predator');

  const box = { id: 'a', type: 'ammunition', system: { forWeapon: 'Ares Predator' } };
  t.is('renaming the gun takes its clips along', AmmoStock.renamedClips([box, { type: 'firearm', name: 'Old Faithful' }], 'Ares Predator', 'Old Faithful').join(), 'a');
  t.is('…but not while another of the old model is carried', AmmoStock.renamedClips([box, { type: 'firearm', name: 'Ares Predator' }], 'Ares Predator', 'Old Faithful').length, 0);

  const item = read('scripts/documents/SR3EItem.js');
  t.ok('reload offers by weapon', /AmmoStock\.fits\(i\.system, gunMech, gunClasses, this\.name\)/.test(item));
  t.ok('…and assigns an unassigned clip on loading', /AmmoStock\.clipStamp\(ammo\.system, this\.name\)/.test(item));
  t.ok('💴 assigns a bought clip', /AmmoShop\.stampWeapon\(data\.system, \{ model: line\.gunModel \}\)/.test(read('scripts/SR3EPurchase.js')));
  t.ok('the model declares the field', /forWeapon:\s+new StringField/.test(read('scripts/data/ItemDataModels.js')));
  t.ok('the item sheet edits it', /'Clip for', 'forWeapon'/.test(read('scripts/sheets/SR3EItemSheet.js')));
}
