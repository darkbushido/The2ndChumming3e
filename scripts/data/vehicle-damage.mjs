/**
 * A vehicle's damage · SR3 p.145 (the Vehicle Condition Monitor) and p.149 (Serious is 6 boxes). **Pure — no Foundry.**
 *
 * Vehicles track damage "in the same way" as characters: one strip of TEN boxes whatever the Body, with Light at 1, Moderate at 3,
 * Serious at 6 and Destroyed at 10. The code used to give a vehicle Body x 2 boxes behind a sheet that always drew ten, so a Body 3
 * car stopped at 6 boxes and could never be destroyed, and a Body 10 truck with Serious damage counted as Light (found live 2026-12-25).
 */
import { BOXES } from './condition-monitor.mjs';

const num = v => Math.max(0, Math.trunc(Number(v) || 0));

export const VehicleDamage = {
  BOXES,

  /** 'L' | 'M' | 'S' | 'D' for the boxes filled, or null when undamaged. */
  level(boxes) {
    const b = num(boxes);
    return b >= BOXES ? 'D' : b >= 6 ? 'S' : b >= 3 ? 'M' : b >= 1 ? 'L' : null;
  },

  /** The boxes after taking `add` more: never past the last one. */
  add(boxes, add) { return Math.min(BOXES, num(boxes) + num(add)); },

  /** How full the strip is, 0..1. */
  fill(boxes) { return Math.min(1, num(boxes) / BOXES); },
};
