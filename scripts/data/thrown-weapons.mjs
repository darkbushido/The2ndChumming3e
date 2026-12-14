/**
 * Is a weapon thrown away when it is used? **Pure** (TODO 363).
 *
 * A thrown item is. So is a projectile in a thrown category (`SR3E.thrownCategories`) — except a sling,
 * which is the thing doing the throwing. ⚠ The packs file the Sling Shot under the shuriken's `SH` code
 * because it *"uses the same range as the shuriken"* (CC p.13), so the category cannot settle it; the
 * name does.
 */
export const ThrownWeapons = {
  isSling(item) {
    return item?.type === 'projectile' && /\bsling[ -]?(shot|launcher)\b|^\s*sling\s*$/i.test(String(item?.name ?? ''));
  },

  isConsumed(item, thrownCategories = []) {
    if (item?.type === 'thrown') return true;
    if (item?.type !== 'projectile' || ThrownWeapons.isSling(item)) return false;
    return thrownCategories.includes(item.system?.category ?? '');
  },
};
