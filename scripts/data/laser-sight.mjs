/**
 * Laser sights · SR3 p.112 — TODO 373. Pure: no Foundry.
 *
 * > "Laser sights are only effective out to 50 meters from the weapon; mist, light or heavy smoke, fog or rain
 * > all counteract them."
 *
 * Thermal smoke is not named. The row stays ticked (the maintainer, 2026-12-12): the system warns, the GM decides.
 */

export const PAGE = 'SR3 p.112';
export const MAX_RANGE = 50;

/** Visibility Table conditions that counteract the beam. */
export const COUNTERACTS = Object.freeze(['Mist', 'Light Smoke/Fog/Rain', 'Heavy Smoke/Fog/Rain']);

export const LaserSight = {
  PAGE, MAX_RANGE, COUNTERACTS,

  /**
   * Why the sight should not be helping, or [].
   * @param {number|null} distance  metres to the target, null if unknown
   * @param {string} condition      the Visibility Table condition chosen, or ''
   */
  warnings({ distance = null, condition = '' } = {}) {
    const out = [];
    const d = Number(distance);
    if (distance != null && Number.isFinite(d) && d > MAX_RANGE) out.push(`Laser sight reaches only ${MAX_RANGE} m (target at ${Math.round(d)} m, p.112)`);
    if (COUNTERACTS.includes(condition)) out.push(`${condition} counteracts a laser sight (p.112)`);
    return out;
  },
};
