/**
 * A melee weapon's Reach · SR3 p.121. Pure — no Foundry.
 *
 * ⚠ **`MeleeData.migrateData` also runs on PARTIAL changes** (every `update` and `updateSource`), so a clean-up step may touch only what the
 * change carries. It used to read a missing Reach as 0: putting a weapon away, drawing it, or dropping one on a character (which puts it away)
 * wiped its Reach, in every release up to 0.9.1 (found live 2026-12-23).
 */
import { CyberWeapons } from './cyber-weapons.mjs';

/** Printed Reach of every shipped melee weapon that has one, by name — `tests/melee-reach.test.mjs` checks it against packs-src. */
const TABLE = Object.freeze({
  'AZ-150 Stun Baton': 1,
  'Ares Monosword': 1,
  'Bo Staff': 2,
  'Chain': 1,
  'Chainsaw': 1,
  'Claymore': 2,
  'Club': 1,
  'Combat Axe': 2,
  'Extendable Baton': 1,
  'Harpoon': 2,
  'Heavy Chains': 2,
  'Javelin': 2,
  'Katana': 1,
  'Kusarigama': 2,
  'Laser Cresent Axe': 1,
  'Macauitl': 1,
  'Mace': 1,
  'Manriki-gusari': 2,
  'Monofilament Whip': 2,
  'Morning Star': 2,
  'No-Dachi': 2,
  'Nunchaku': 1,
  'Pipe': 1,
  'Pole Arm': 2,
  'Rattan Stick': 1,
  'Spear': 2,
  'Spiked Mace': 1,
  'Staff': 2,
  'Stun Baton': 1,
  'Sword': 1,
  'Telescoping Staff': 2,
  'Three-section Staff': 2,
  'Tomahawk': 1,
  'Vibro Sword': 1,
  'Whip': 2,
});

/** Compendium entry id → name, for a weapon that was renamed on the sheet. */
const IDS = Object.freeze({
  'sr3e-melee-0001': 'Ares Monosword',
  'sr3e-melee-0010': 'Combat Axe',
  'sr3e-melee-0019': 'Katana',
  'sr3e-melee-0030': 'Laser Cresent Axe',
  'sr3e-melee-0032': 'Macauitl',
  'sr3e-melee-0043': 'Sword',
  'sr3e-melee-0044': 'Tomahawk',
  'sr3e-melee-0048': 'Vibro Sword',
  'sr3e-melee-0050': 'AZ-150 Stun Baton',
  'sr3e-melee-0051': 'Bo Staff',
  'sr3e-melee-0052': 'Claymore',
  'sr3e-melee-0053': 'Club',
  'sr3e-melee-0056': 'Extendable Baton',
  'sr3e-melee-0057': 'Harpoon',
  'sr3e-melee-0061': 'Javelin',
  'sr3e-melee-0062': 'Mace',
  'sr3e-melee-0067': 'No-Dachi',
  'sr3e-melee-0068': 'Pipe',
  'sr3e-melee-0069': 'Pole Arm',
  'sr3e-melee-0070': 'Rattan Stick',
  'sr3e-melee-0078': 'Spear',
  'sr3e-melee-0079': 'Spiked Mace',
  'sr3e-melee-0080': 'Staff',
  'sr3e-melee-0081': 'Stun Baton',
  'sr3e-melee-0082': 'Telescoping Staff',
  'sr3e-melee-0086': 'Chain',
  'sr3e-melee-0090': 'Kusarigama',
  'sr3e-melee-0091': 'Manriki-gusari',
  'sr3e-melee-0092': 'Monofilament Whip',
  'sr3e-melee-0094': 'Morning Star',
  'sr3e-melee-0095': 'Nunchaku',
  'sr3e-melee-0096': 'Three-section Staff',
  'sr3e-melee-0097': 'Whip',
  'sr3e-melee-0101': 'Chainsaw',
});

export const MeleeReach = {
  TABLE,
  IDS,

  /** The clean-up of a stored or changed source: a Reach written as text ("1", "-", "0/2") becomes a number; one that is not there stays away. */
  clean(source) {
    if (source && 'reach' in source && typeof source.reach !== 'number') source.reach = parseInt(source.reach) || 0;
    return source;
  },

  /** The Reach a weapon ships with: its compendium entry, else its name, else its implant's description. 0 = none known. */
  shipped(item) {
    const id = String(item?._stats?.compendiumSource ?? '').split('.').pop();
    const implant = item?.parent?.items?.get?.(item?.flags?.The2ndChumming3e?.cyberwareId);
    return TABLE[IDS[id]] ?? TABLE[item?.name] ?? CyberWeapons.reach(implant?.system?.description);
  },

  /** The 0.10.0 repair: a melee weapon at Reach 0 whose shipped Reach is higher gets it back. Null = leave it. */
  fixItem(item) {
    if (item?.type !== 'melee' || (Number(item.system?.reach) || 0) !== 0) return null;
    const reach = MeleeReach.shipped(item);
    return reach > 0 ? { 'system.reach': reach } : null;
  },
};
