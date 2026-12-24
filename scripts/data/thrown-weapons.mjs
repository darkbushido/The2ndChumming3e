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

  /**
   * The 0.10.0 migration's delta for an owned copy of the weakest Sling Shot (TODO 414): the pack filed it
   * as Strength Minimum 2, but 3L Stun and 5¥ are the Strength Minimum 1 sling (CC p.13: damage
   * (STR Min + 2)L Stun, cost 5¥ × STR Min). ⚠ **It overwrites, and only** a sling holding all three shipped
   * figures on that page — the real Strength 2 sling is 4L and 10¥, and a GM's own numbers differ somewhere. Idempotent.
   */
  fixStrMin(item) {
    const s = item?.system;
    if (!ThrownWeapons.isSling(item) || s?.bookPage !== 'cc.13') return null;
    if (Number(s.strMin) !== 2 || s.damage !== '3L Stun' || Number(s.cost) !== 5) return null;
    return { 'system.strMin': 1 };
  },

  /**
   * How many a NEW thrown weapon starts with. The packs store no quantity, so one knife or grenade bought or dragged
   * from a compendium read 0 and the throw was refused ("No … left to throw", found live 2026-12-24). One, or the
   * count its name leads with ("10 Throwing Knifes"), whose printed price is for them all. Null = leave it alone:
   * a count is recorded, or it is not used up.
   */
  starting(item, thrownCategories = []) {
    if (!ThrownWeapons.isConsumed(item, thrownCategories) || Number(item.system?.quantity) > 0) return null;
    const n = Math.max(1, parseInt(/^(\d+)\s/.exec(String(item.name ?? ''))?.[1] ?? '1') || 1);
    return n > 1 ? { quantity: n, cost: Math.round((Number(item.system?.cost) || 0) / n) } : { quantity: 1 };
  },

  isConsumed(item, thrownCategories = []) {
    if (item?.type === 'thrown') return true;
    if (item?.type !== 'projectile' || ThrownWeapons.isSling(item)) return false;
    return thrownCategories.includes(item.system?.category ?? '');
  },
};
