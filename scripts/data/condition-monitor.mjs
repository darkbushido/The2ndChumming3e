/**
 * The Condition Monitor as the printed record sheet draws it · TODO 324.
 *
 * SR3 p.125-126 (and the Character Record Sheet at the back of the core book): two strips of 10 boxes, Stun
 * above Physical. Box 1 carries +1 TN / −1 Init, box 3 +2 / −2, box 6 +3 / −3 — the modifier for the HIGHEST
 * level reached in a strip (they add across strips, which `SR3EActor._trackMod` already does). Box 10 is
 * "Unc." on Stun and "Unc. / Maybe Dead" on Physical. The level names sit at boxes 1, 3, 6 and 10.
 * The vehicle monitor (record sheet, page 2) is one strip: Light / Moderate / Serious Damage, Destroyed,
 * with no modifiers printed.
 *
 * Display only — this module decides what each box SHOWS. Clicking a box still writes `system.wounds.*`
 * (or a vehicle's `system.damage.value`) exactly as before.
 */

export const BOXES = 10;

const LEVEL_BOXES = [
  { key: 'L', name: 'Light',    box: 1 },
  { key: 'M', name: 'Moderate', box: 3 },
  { key: 'S', name: 'Serious',  box: 6 },
  { key: 'D', name: 'Deadly',   box: 10 },
];

const END = { stun: ['Unc.'], physical: ['Unc.', 'Maybe', 'Dead'], vehicle: [] };
const SUFFIX = { stun: 'Stun', physical: 'Wound', vehicle: 'Damage' };

export class ConditionMonitor {
  /**
   * What the record sheet prints inside box `n` of a strip.
   * @param {'stun'|'physical'|'vehicle'} kind
   * @param {number} n  1-10
   * @returns {{ tn?: number, init?: number, end?: string[] } | null}
   */
  static mark(kind, n) {
    if (n === BOXES) return END[kind]?.length ? { end: END[kind] } : null;
    if (kind === 'vehicle') return null;
    const i = [1, 3, 6].indexOf(n);
    return i < 0 ? null : { tn: i + 1, init: -(i + 1) };
  }

  /**
   * The level names under (or over) a strip, each with the box it sits at.
   * @returns {{ box: number, label: string, key: string }[]}
   */
  static levels(kind) {
    return LEVEL_BOXES.map(l => ({
      box: l.box, key: l.key,
      label: kind === 'vehicle' && l.key === 'D' ? 'Destroyed' : `${l.name} ${SUFFIX[kind] ?? ''}`.trim(),
    }));
  }

}
