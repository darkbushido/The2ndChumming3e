/**
 * Vehicle and drone icons · TODO 183: *"a drone's icon follows its movement type; a vehicle's shows its class and its
 * number of seats, readable from the icon."*
 *
 * Ruled by the maintainer 2026-12-04 (two questions): **drones only** take the drawn icon as their PICTURE — vehicles keep
 * their per-model art (TODO 257) and instead show a small class-and-seats **badge** on the sheet; and a drone's movement is
 * **read from its chassis art and name**, no new data field.
 *
 * Drawn in `tools/build-item-icons.mjs` (`VEHICLE_ICONS`). Pure — `tests/vehicle-icons.test.mjs`, mutants via the class.
 */
import { isStock as isStockVehicleArt } from './vehicle-art.mjs';

const ICON_DIR = 'systems/The2ndChumming3e/styles/icons';

/** The drone chassis art (`styles/textures/vehicles/<chassis>-<livery>.svg`) → how the drone moves. */
export const DRONE_CHASSIS_MOVE = {
  helidrone: 'rotor', rotor: 'rotor', ductfan: 'rotor', fixedwing: 'fixedwing', micro: 'hover',
  ground: 'wheeled', 'combat-rover': 'wheeled', 'tracked-drone': 'tracked', crawler: 'walker', anthro: 'anthro', sentry: 'sentry',
};
/** A drone's name, when the art settles nothing. First match wins. */
export const DRONE_BY_NAME = [
  [/boat|marine|sub\b|submarine|aqua|hydro/i, 'boat'], [/rotor|heli|vtol|copter|duct|fan/i, 'rotor'],
  [/rpv|wing|glider|plane|condor|surv\. drone/i, 'fixedwing'], [/skimmer|hover/i, 'hover'], [/track|crawler|kodiak|dlk/i, 'tracked'],
  [/arachnoid|spider|legs?|walker|cat\b/i, 'walker'], [/bot\b|butler|android|anthro/i, 'anthro'], [/sentry|turret/i, 'sentry'],
];
export const DRONE_MOVES = ['rotor', 'fixedwing', 'hover', 'wheeled', 'tracked', 'walker', 'anthro', 'sentry', 'boat'];
export const DRONE_FALLBACK = 'wheeled';

/** `vehicleType` → its class icon, for the sheet badge. */
export const VEHICLE_CLASSES = ['car', 'motorcycle', 'boat', 'helicopter', 'fixedwing', 'hovercraft', 'airship', 'military', 'ship', 'submarine'];

export class VehicleIcons {
  /**
   * How a drone moves: its chassis art (the token's first — it keeps the art once the picture is an icon — then the
   * picture), a drone icon it already shows (so a re-run never flips it), then its name, else wheeled.
   */
  static droneMovement(actor) {
    for (const src of [actor?.prototypeToken?.texture?.src, actor?.img]) {
      const file = String(src ?? '').split('/').pop().replace(/\.\w+$/, '');
      const chassis = Object.keys(DRONE_CHASSIS_MOVE).sort((a, b) => b.length - a.length).find(c => file.startsWith(`${c}-`) || file === c);
      if (chassis) return DRONE_CHASSIS_MOVE[chassis];
    }
    const shown = /^drone-(\w+)$/.exec(String(actor?.img ?? '').split('/').pop().replace(/\.\w+$/, ''))?.[1];
    if (DRONE_MOVES.includes(shown)) return shown;
    return DRONE_BY_NAME.find(([re]) => re.test(String(actor?.name ?? '')))?.[1] ?? DRONE_FALLBACK;
  }

  /** The picture stem for a drone actor, else null — vehicles keep their model art (the maintainer, 2026-12-04). */
  static iconOf(actor) {
    if (actor?.type !== 'vehicle' || actor.system?.vehicleType !== 'drone') return null;
    return `drone-${VehicleIcons.droneMovement(actor)}`;
  }

  /** The sheet's class-and-seats badge for a vehicle: `{ icon, label, seats }`, or null for a drone. */
  static badge(actor) {
    if (actor?.type !== 'vehicle') return null;
    const type = actor.system?.vehicleType ?? 'car';
    if (type === 'drone') return null;
    const cls = VEHICLE_CLASSES.includes(type) ? type : 'car';
    const seats = Math.max(0, Number(actor.system?.seating ?? 0) || 0);
    return { icon: `${ICON_DIR}/vehicle-${cls}.svg`, label: cls, seats };
  }

  /**
   * The 0.10.0 pictures migration's rule for a drone actor: a STOCK picture (blank, the old texture, Foundry's default, a
   * drawn chassis file or a drone icon) moves to its movement icon; a picture someone chose stays. The TOKEN is left as it
   * is — it keeps the top-down chassis art. Idempotent.
   */
  static fixActor(actor) {
    const stem = VehicleIcons.iconOf(actor);
    if (!stem) return null;
    const img = String(actor.img ?? '');
    const stock = isStockVehicleArt(img) || img.startsWith(`${ICON_DIR}/drone-`);
    const want = `${ICON_DIR}/${stem}.svg`;
    return stock && img !== want ? { img: want } : null;
  }

  static allNames() {
    return [...DRONE_MOVES.map(m => `drone-${m}`), ...VEHICLE_CLASSES.map(c => `vehicle-${c}`)];
  }
}
