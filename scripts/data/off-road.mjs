/**
 * Off-road Handling and Speed — TODO 227. Pure: no Foundry.
 *
 * SR3 p.130: most ground vehicles have two Handling Ratings, on road and off-road, and are off-road
 * "whenever they drive across anything other than a paved surface". p.131: "Any ground vehicle moving in
 * off-road terrain reduces its Speed Rating by half, unless the vehicle possesses off-road suspension."
 *
 * The book gives no rounding for the half; this rounds DOWN. Only the Speed RATING halves (it feeds the
 * "exceeds Speed Rating" modifiers and the chase's maximum) — a typed current speed is never changed.
 */
import { vehicleStat } from './vehicle-mods.mjs';

/** Vehicle types offered the choice (the maintainer, 2026-12-09). Aircraft, watercraft and hovercraft are not. */
const GROUND = ['car', 'motorcycle', 'military', 'drone'];
const SUSPENSION = /^\s*off-road suspension\b/i;

export const OffRoad = {
  /** Does the on/off-road choice apply to this vehicle? */
  applies(vehicle) {
    return GROUND.includes(String(vehicle?.system?.vehicleType ?? 'car'));
  },

  /** Is it driving off-road right now? The saved flag, ignored on a type the choice doesn't apply to. */
  active(vehicle) {
    return OffRoad.applies(vehicle) && !!vehicle?.system?.offRoad;
  },

  /** An Off-Road Suspension mod is installed. */
  hasSuspension(vehicle) {
    return Array.from(vehicle?.items ?? []).some(i => i?.type === 'vehiclemod' && SUSPENSION.test(String(i.name ?? '')));
  },

  /** Does it keep its full Speed Rating off-road? `system.offRoadSpeed`: '' reads the mods; 'full' / 'halved' override. */
  keepsSpeed(vehicle) {
    const set = vehicle?.system?.offRoadSpeed;
    if (set === 'full') return true;
    if (set === 'halved') return false;
    return OffRoad.hasSuspension(vehicle);
  },

  /** The Handling every test reads. A blank (0) off-road figure falls back to the on-road one. */
  handling(vehicle, off = OffRoad.active(vehicle)) {
    const road = vehicleStat(vehicle, 'handling');
    return off ? (vehicleStat(vehicle, 'handlingOffRoad') || road) : road;
  },

  /** The Speed Rating in m per Combat Turn. */
  speedRating(vehicle, off = OffRoad.active(vehicle), keeps = OffRoad.keepsSpeed(vehicle)) {
    const speed = vehicleStat(vehicle, 'speed');
    return off && !keeps ? Math.floor(speed / 2) : speed;
  },

  /** The update that saves a dialog's choice; `{}` when nothing changed. `keeps` is the tickbox. */
  changes(vehicle, off, keeps) {
    const out = {};
    if (!!vehicle?.system?.offRoad !== !!off) out['system.offRoad'] = !!off;
    if (off && !!keeps !== OffRoad.keepsSpeed(vehicle)) out['system.offRoadSpeed'] = keeps ? 'full' : 'halved';
    return out;
  },

  /** Chase terrain that suggests checking the tickbox. A hint only — never ticks anything. */
  hintTerrain(vehicle, terrain) {
    const rough = terrain === 'restricted' || terrain === 'tight' || Number(terrain) >= 1;
    return rough && OffRoad.applies(vehicle) && !OffRoad.active(vehicle);
  },
};
