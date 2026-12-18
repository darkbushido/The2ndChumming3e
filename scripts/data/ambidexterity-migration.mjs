/**
 * Ambidexterity: from the sheet's field to the Edge · 0.10.0 · TODO 434 (the maintainer's ruling of 2026-12-18). Pure — no Foundry.
 *
 * Until 0.10.0 the Cannon Companion's Ambidexterity (CC p.96) was a number on the actor (`system.ambidexterity`, 0/2/4/6/8) that
 * the GM typed. TODO 432 made it an `edgeflaw` item (`sr3e-cc-edges-flaws`) and the two lived side by side, the larger winning.
 * Now the field is gone and `TwoWeapon.ambidexterity` reads only the Edge, so this carries each character's old number over.
 *
 * The data model drops a key it no longer declares, so the actor models carry the retired value to `legacyAmbidexterity` in
 * `migrateData`; that is what this reads. ⚠ Fill, never overwrite: a character that already has an Ambidexterity Edge keeps it, and
 * a world that ran this twice makes one Edge. The Edge is made with `origin: 'play'`: it was never bought at creation, and a
 * migration must not unbalance anyone's creation Edges and Flaws (SRComp p.16). Every value stays editable.
 */
import { EdgesFlaws } from './edges-flaws.mjs';

const int = v => Math.trunc(Number(v) || 0);
const OPTIONS = [2, 4, 6, 8];

export const AmbidexterityMigration = {
  KEY: 'ambidexterity',

  /** The old field's value as a point value the book allows (2, 4, 6 or 8): odd numbers go up, anything over 8 is 8; 0 → 0. */
  points(legacy) {
    const v = int(legacy);
    if (v <= 0) return 0;
    return OPTIONS.find(o => o >= v) ?? 8;
  },

  /** The retired field's value on an actor (the model carries it as `legacyAmbidexterity`, a raw `ambidexterity` is read too). */
  legacyOf: actor => Math.max(int(actor?.system?.legacyAmbidexterity), int(actor?.system?.ambidexterity)),

  /** Does the actor already hold an Ambidexterity Edge item? */
  hasEdge: items => [...(items ?? [])].some(i => i?.type === 'edgeflaw' && i.system?.key === AmbidexterityMigration.KEY),

  /** The Edge to create, as item data — the catalogue's own (what the `sr3e-cc-edges-flaws` pack holds), at the migrated points. */
  edgeData(points) {
    const entry = EdgesFlaws.entry(AmbidexterityMigration.KEY);
    const data = EdgesFlaws.itemData(entry, { points, origin: 'play', gmApproved: true, gainedFor: 'Carried over from the sheet\'s Ambidexterity box (0.10.0)' });
    return data;
  },

  /** `fixActorItems`: `{ creates }` or null — a character or NPC with the old number above 0 and no Edge. Idempotent. */
  migrate(actor) {
    if (!['character', 'npc'].includes(actor?.type)) return null;
    const pts = AmbidexterityMigration.points(AmbidexterityMigration.legacyOf(actor));
    if (!pts || AmbidexterityMigration.hasEdge(actor.items)) return null;
    return { creates: [AmbidexterityMigration.edgeData(pts)] };
  },

  /**
   * `fixActor`: put the old value away once the Edge exists (or never mattered). The holder goes to 0, and the stale stored key is
   * deleted with `forget` (the caller's ForcedDeletion). Null when there is nothing to clear.
   */
  clearDelta(actor, forget = null) {
    const legacy = int(actor?.system?.legacyAmbidexterity), raw = int(actor?.system?.ambidexterity);
    if (!legacy && !raw) return null;
    const d = {};
    if (legacy) d['system.legacyAmbidexterity'] = 0;
    if (raw && forget !== null) d['system.ambidexterity'] = forget;
    return Object.keys(d).length ? d : null;
  },
};
