/**
 * The old Nullsheen importer wrote the Magic Type "Full" — no type here (`SR3E.magicTypes` says "Full Magician"), so such a magician
 * missed its spell points, astral projection and donor kind. 0.10.0 world migration; pure — no Foundry.
 *
 * ⚠ **This OVERWRITES one value, and argues for it:** `system.magicType` is rewritten ONLY when it is exactly "Full" (any case, spaces
 * trimmed). "Full" is not a type a GM could have picked from the Type select, so nothing a person chose is lost; every other value,
 * including a blank, is left alone. A Physical Adept the old importer also wrote as "Full" cannot be told apart and becomes a Full
 * Magician — the GM changes the Type by hand. A second run finds nothing.
 */

export const OLD_TYPE = 'Full';
export const NEW_TYPE = 'Full Magician';

export const MagicTypeFix = {
  OLD_TYPE, NEW_TYPE,

  /** The migration delta for a character or NPC, or null. */
  fixActor(actor) {
    if (actor?.type !== 'character' && actor?.type !== 'npc') return null;
    const t = String(actor.system?.magicType ?? '').trim();
    if (t.toLowerCase() !== OLD_TYPE.toLowerCase()) return null;
    return { 'system.magicType': NEW_TYPE };
  },
};
