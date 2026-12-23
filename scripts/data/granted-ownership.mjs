/**
 * Who runs a document the GM's client makes for a player — a summoned spirit, a ward. Pure, no Foundry.
 *
 * Everyone who EXPLICITLY owns its maker owns it, and so does the player who asked. The maker's `default` is never copied: in a world whose
 * actors default to Owner that would hand every spirit to the whole table. A GM needs no entry.
 */
const OWNER = 3;   // CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER

export const GrantedOwnership = {
  of(maker, requester) {
    const out = { default: 0 };
    for (const [id, level] of Object.entries(maker?.ownership ?? {})) if (id !== 'default' && level === OWNER) out[id] = OWNER;
    if (requester?.id && !requester.isGM) out[requester.id] = OWNER;
    return out;
  },

  /** May this user have it made or removed? A GM always; anyone else only through an actor they own. */
  allowed(user, actor, owns) {
    if (!user) return false;
    return !!user.isGM || !!(actor && owns(actor, user));
  },
};
