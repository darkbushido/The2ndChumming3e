/**
 * Is a weapon thrown away when it is used? **Pure** (TODO 363).
 *
 * A thrown item is. So is a projectile in a thrown category (`SR3E.thrownCategories`) — except a sling,
 * which is the thing doing the throwing. ⚠ The packs file the Sling Shot under the shuriken's `SH` code
 * because it *"uses the same range as the shuriken"* (CC p.13), so the category cannot settle it; the
 * name does. The same page prints it with the Projectile Weapons, so the name picks the skill too
 * (TODO 411): `SH` stays for the range bands only.
 */
export const ThrownWeapons = {
  isSling(item) {
    return item?.type === 'projectile' && /\bsling[ -]?(shot|launcher)\b|^\s*sling\s*$/i.test(String(item?.name ?? ''));
  },

  /** The code that picks a weapon's skill when it is not the weapon's own — `SL` for a sling, else null. */
  skillCode(item) {
    return ThrownWeapons.isSling(item) ? 'SL' : null;
  },

  /**
   * The 0.10.0 migration's delta for an owned sling (TODO 411). ⚠ **It overwrites one sentence only:** the
   * generated description's old "Roll it from the sheet (Throwing Weapons)". `system.skill` is not in the
   * data model, so no world copy holds one. Idempotent.
   */
  fixItem(item) {
    const old = 'Roll it from the sheet (Throwing Weapons)';
    const desc = item?.system?.description;
    if (!ThrownWeapons.isSling(item) || typeof desc !== 'string' || !desc.includes(old)) return null;
    return { 'system.description': desc.replace(old, 'Roll it from the sheet (Projectile Weapons)') };
  },

  isConsumed(item, thrownCategories = []) {
    if (item?.type === 'thrown') return true;
    if (item?.type !== 'projectile' || ThrownWeapons.isSling(item)) return false;
    return thrownCategories.includes(item.system?.category ?? '');
  },
};
