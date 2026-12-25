/**
 * Hollow point rounds · Cannon Companion p.38. **Pure — no Foundry.**
 *
 * A firearm's Power goes up by 1 — by 3 if the target is unarmoured. Against an armoured target, Ballistic and Impact are added together
 * to reduce the Power. The +1 is the ammunition type's `powerMod`, applied with the attack; the rest is the target's, on the soak card.
 * The book speaks of a character's armour, so a vehicle gets the +1 and its own Armor, once.
 */
const int = n => Math.max(0, Math.trunc(Number(n) || 0));
export const TYPE = 'hollowPoint';
/** What an unarmoured target adds to the +1 already in the Power. */
export const UNARMORED_EXTRA = 2;
const NAME = /\bhollow[\s-]*point\b/i;
const OLD_LINES = [/<p>Hollow Point rounds — a type this system does not model; its rules are the GM's \(cc\.38\)\.<\/p>/,
  /<p>Not one of the types this system models, or a combination of them — its rules are the GM's\.<\/p>/];
const OLD_TEXT = 'Its special effect is not a type this system models, so the GM applies it by hand.';

export const HollowPoint = {
  TYPE,

  /** `{ power, ballistic, impact, note }` for one target. */
  resolve({ power, ballistic, impact, isVehicle = false } = {}) {
    const p = int(power), b = int(ballistic), i = int(impact);
    if (isVehicle) return { power: p, ballistic: b, impact: i, note: 'Hollow point against a vehicle — +1 Power (already in), its Armor as usual (CC p.38)' };
    if (b + i <= 0) return { power: p + UNARMORED_EXTRA, ballistic: 0, impact: 0, note: `Hollow point, unarmoured target — +3 Power in all (${p} → ${p + UNARMORED_EXTRA}; CC p.38)` };
    return { power: p, ballistic: b + i, impact: b + i, note: `Hollow point against armour — Ballistic ${b} + Impact ${i} = ${b + i} (CC p.38)` };
  },

  /**
   * An owned box or clip that arrived as Regular, because the type did not exist: it becomes hollow point. Only while its type is still
   * Regular and only the generated sentences are taken out, so a GM's own words stay. `describe(item)` writes the new generated note.
   */
  fixItem(item, describe = null) {
    const s = item?.system ?? {};
    if (item?.type !== 'ammunition' || !NAME.test(String(item.name ?? '')) || (s.ammoType || 'regular') !== 'regular') return null;
    const out = { 'system.ammoType': TYPE };
    const notes = OLD_LINES.reduce((t, re) => t.replace(re, ''), String(s.notes ?? ''));
    if (notes !== String(s.notes ?? '')) out['system.notes'] = notes;
    if (describe && String(s.description ?? '').includes(OLD_TEXT)) {
      const d = describe({ type: item.type, name: item.name, system: { ...s, ammoType: TYPE, notes, description: '' } });
      if (d) out['system.description'] = d;
    }
    return out;
  },
};
