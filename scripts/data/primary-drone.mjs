/**
 * One primary drone, and firing only from it — pure rules (TODO 237, rules check drones.md #12, #66).
 *
 * > "A rigger may operate only one drone in his or her network in primary mode."      — SR3 p.154
 * > Fire a Weapon System: "If the rigger is directly controlling a primary drone, he cannot perform
 * >  this action with a secondary drone."                                              — SR3 p.157
 *
 * The system's **VCR** mode is "jumped into the primary drone" (`Rigging.droneTestRoller`). So:
 *  - a rigger has at most one vehicle on VCR — a new VCR demotes the others to RCD, from either sheet;
 *  - a drone on RCD that fires while its rigger is jumped into ANOTHER drone gets a warning (never a
 *    refusal: a drone carrying out an order still attacks on its Pilot Rating, and the GM rules).
 *  - captain's chair (no drone on VCR) is not flagged: secondary drones attack on orders (p.154).
 *
 * Vehicles are plain `{ id, rigger, mode }` (rigger = `system.driverActorId`, mode = `system.controlMode`).
 * `same(a, b)` compares rigger references (`ActorRef.same` in Foundry; plain equality by default).
 */

const eq = (a, b) => !!a && a === b;
const riggedBy = (v, riggerRef, same) => !!riggerRef && same(String(v?.rigger ?? '').trim(), riggerRef);

export class PrimaryDrone {
  /** Vehicle actors (anything with `type`, `id`, `name`, `system`) → the plain rows the rules read. */
  static roster(actors) {
    return [...(actors ?? [])].filter(a => a?.type === 'vehicle').map(a => ({
      id: a.id, name: a.name, rigger: a.system?.driverActorId ?? '', mode: a.system?.controlMode ?? '',
    }));
  }

  /** The rigger's primary drone (the one on VCR), or null — captain's chair or no rigger. */
  static primaryOf(vehicles, riggerRef, same = eq) {
    return (vehicles ?? []).find(v => v?.mode === 'vcr' && riggedBy(v, riggerRef, same)) ?? null;
  }

  /** Ids of the rigger's OTHER vehicles on VCR, to drop to RCD when `newPrimaryId` becomes primary (p.154). */
  static toDemote(vehicles, riggerRef, newPrimaryId, same = eq) {
    return (vehicles ?? [])
      .filter(v => v?.mode === 'vcr' && v.id !== newPrimaryId && riggedBy(v, riggerRef, same))
      .map(v => v.id);
  }

  /**
   * The warning for `vehicle` firing, or null (p.157). Warns only when the vehicle has a rigger, is not
   * itself the primary, and that rigger IS jumped into another drone.
   */
  static fireWarning(vehicle, vehicles, same = eq) {
    const rigger = String(vehicle?.rigger ?? '').trim();
    if (!rigger || vehicle.mode === 'vcr') return null;
    const primary = PrimaryDrone.primaryOf(vehicles, rigger, same);
    if (!primary || primary.id === vehicle.id) return null;
    return `not the primary drone — the rigger is jumped into ${primary.name ?? 'another drone'} and cannot fire a secondary drone's weapons directly (SR3 p.157)`;
  }
}
