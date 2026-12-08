/**
 * Zoé armour: one name, one pack entry · Cannon Companion p.49. Pure; no Foundry.
 *
 * Five pieces shipped twice: as `sr3e-armor-*` with U+FFFD where the é belongs, and as generated "Zoe" copies. The pack
 * keeps the `sr3e-armor-*` entries, named "Zoé" as the section heading prints it (the maintainer, 2026-12-08).
 */
const PACK = 'Compendium.The2ndChumming3e.sr3e-cc-armor.Item.';
/** Deleted pack id → the entry that stays. */
export const MOVED_IDS = {
  e19c10af8e377feb: 'sr3e-armor-0133',
  '08aad5f81248f748': 'sr3e-armor-0134',
  cf2c5f24be44c55c: 'sr3e-armor-0135',
  '4bb7d11dc48e6369': 'sr3e-armor-0136',
  e2b34a66ec125196: 'sr3e-armor-0139',
};
const OLD_NAME = /^Zo(?:e|\uFFFD)(?= "(?:Futura|Heritage|Second Skin)")/;
const OLD_PICTURE = /(\/styles\/armor\/)zo-(?=(?:futura|heritage|second)-)/;

export const ZoeArmor = {
  /** Update for an owned or world copy, or null. */
  fixItem(item) {
    if (item?.type !== 'armor') return null;
    const delta = {};
    if (OLD_NAME.test(item.name ?? '')) delta.name = item.name.replace(OLD_NAME, 'Zoé');
    if (OLD_PICTURE.test(item.img ?? '')) delta.img = item.img.replace(OLD_PICTURE, '$1zoe-');
    const source = item._stats?.compendiumSource ?? '';
    const moved = source.startsWith(PACK) ? MOVED_IDS[source.slice(PACK.length)] : null;
    if (moved) delta['_stats.compendiumSource'] = PACK + moved;
    // All five print "Legal"; an earlier by-name fill no longer knows the old names.
    if ((delta.name || moved) && !item.system?.legality) delta['system.legality'] = 'Legal';
    return Object.keys(delta).length ? delta : null;
  },
};
