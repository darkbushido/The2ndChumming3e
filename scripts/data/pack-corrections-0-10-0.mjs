/**
 * Rigger 3 vehicle names and types · TODO 240 — the pack fix and the world migration, from one table.
 *
 * Found while adding stall speeds: the Rigger 3 vehicle list was imported with six names cut to a word or a letter, and
 * six craft filed under the wrong chassis type. Every row below is read from the Rigger 3 Vehicle List (the printed model
 * rows and the headings above them, R3 pp.161-193 as the packs cite them; the library's copy is Rigger 3 Revised).
 *
 * ⚠ **Foundry embeds actors, it doesn't link them**, so a pack fix changes nothing for a vehicle already in a world. This
 * is the migration half, and it OVERWRITES, so it argues for it: a row fires only while the copy still holds EXACTLY the
 * shipped name, the shipped book page and (for a type fix) the shipped type — a GM who renamed it or retyped it keeps their
 * choice, and a second run finds nothing. The generated "At the table" note names the vehicle's kind, so it is rebuilt —
 * but only when it is still exactly the note the pack generated for the old type (a GM-edited note is left alone).
 *
 * Pure — no Foundry. `fixActor(actor)` returns an update delta or null.
 */
import { VmDescriptions, NOTE_CLASS } from './vehicle-matrix-descriptions.mjs';

const NOTE_RE = new RegExp(`<div class="${NOTE_CLASS}">[\\s\\S]*?</div>`);

/**
 * `from` = the shipped name, `page` = its shipped bookPage (pins WHICH entry), `to` = the printed name,
 * `type` = [shipped, corrected] when the chassis was wrong.
 */
export const R3_VEHICLE_FIXES = [
  { from: 'A', page: 'r3.192', to: 'A/S-K Grande Concorde Semiballistic', type: ['car', 'fixedwing'] },
  { from: 'Lockheed', page: 'r3.178', to: 'Lockheed Arrow HSCT', type: ['car', 'fixedwing'] },
  { from: 'Lockheed C-260 Transport', page: 'r3.178', type: ['car', 'fixedwing'] },
  { from: 'P', page: 'r3.176', to: 'Pratt & Whitney Sundowner' },
  { from: 'Aeroquip', page: 'r3.177', to: 'Aeroquip Redback Express' },
  { from: 'Biohm', page: 'r3.161', to: 'Blohm & Voss River Commander' },
  { from: 'Harland', page: 'r3.162', to: 'Harland & Wolff Classique' },
  // A road train on wheels ("Loco., Non-Rail"), not an aircraft.
  { from: 'N-C Bergen(tractor)', page: 'r3.192', type: ['fixedwing', 'car'] },
  { from: 'N-C Bergen(trailer)', page: 'r3.192', type: ['fixedwing', 'car'] },
  // A two-person mini-sub (R3 "Minisubs"), like the D.J. Locker and the Delphin RQ7 beside it.
  { from: 'Vulkan Electronaut', page: 'r3.188', type: ['ship', 'submarine'] },
];

/** The same document as if it already had `type`. */
const asType = (actor, type) => ({
  type: 'vehicle',
  system: new Proxy(actor.system ?? {}, { get: (t, k) => (k === 'vehicleType' ? type : t[k]) }),
});

export const PackFixes0100 = {
  /** Update delta for a vehicle or drone still carrying a shipped name/type, or null. */
  fixActor(actor) {
    if (actor?.type !== 'vehicle') return null;
    const row = R3_VEHICLE_FIXES.find(r => r.from === actor.name && r.page === actor.system?.bookPage
      && (!r.type || r.type[0] === actor.system?.vehicleType));
    if (!row) return null;
    const delta = {};
    if (row.to) delta.name = row.to;
    if (row.type) {
      delta['system.vehicleType'] = row.type[1];
      // Rebuild the generated note only if it is still exactly what the pack generated for the old type.
      const cur = String(actor.system?.notes ?? '');
      const had = NOTE_RE.exec(cur)?.[0];
      const oldEntry = VmDescriptions.entryOf(actor);
      if (had && oldEntry && had === VmDescriptions.noteFor(oldEntry)) {
        delta['system.notes'] = cur.replace(NOTE_RE, VmDescriptions.noteFor(VmDescriptions.entryOf(asType(actor, row.type[1]))));
      }
    }
    return Object.keys(delta).length ? delta : null;
  },
};
