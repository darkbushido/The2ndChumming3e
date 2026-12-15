/**
 * Astral projection · SR3 pp.172-174 (printed pages). TODO 371. Pure: no Foundry.
 *
 * Leaving the body and returning are each an Exclusive Complex Action (p.172). The body loses 1 Essence at the
 * end of every hour away and dies at 0; the astral form keeps full Essence and Magic; lost Essence returns at
 * 1 point a minute (p.173). ⚠ So the hours are a count of their own — the Essence Attribute is never written.
 */

const round2 = (n) => Math.round(n * 100) / 100;
const hoursAway = (hours) => Math.max(0, Math.floor(Number(hours) || 0));

export const AstralProjection = {
  /** 'leave' / 'return' when `astralMode` changes in or out of 'astral', else null. */
  transition(from = '', to = '') {
    if (to === 'astral' && from !== 'astral') return 'leave';
    if (from === 'astral' && to !== 'astral') return 'return';
    return null;
  },

  /** The hour count after the + / − button. Whole hours — a part hour costs nothing ("at the end of every hour"). */
  stepHours(hours, delta) {
    return Math.max(0, hoursAway(hours) + (Number(delta) || 0));
  },

  /**
   * Hours the clock moving on could ADD for someone projecting (TODO 387). With a leave stamp (`astralSince`) the total
   * is whole hours since they left, less the hours already counted — so a part hour carries over and an hour the GM
   * typed in by hand is never counted twice. Without one, the whole hours of this advance.
   */
  hoursToAdd({ hours = 0, since = null, now = 0, advance = 0 } = {}) {
    const have = hoursAway(hours);
    if (since !== null && since !== undefined && Number.isFinite(Number(since))) {
      return Math.max(0, Math.floor(((Number(now) || 0) - Number(since)) / 3600) - have);
    }
    return Math.max(0, Math.floor((Number(advance) || 0) / 3600));
  },

  /** The body's Essence after that many whole hours away. */
  bodyEssence(essence, hours) {
    return Math.max(0, round2((Number(essence) || 0) - hoursAway(hours)));
  },

  /** "If its Essence is reduced to 0, you die." A body that has been away no full hour has lost nothing. */
  isDead(essence, hours) {
    return hoursAway(hours) > 0 && AstralProjection.bodyEssence(essence, hours) <= 0;
  },

  /** Points to come back on return — and, at 1 a minute, the minutes it takes (rounded up). */
  recovery(essence, hours) {
    const points = round2((Number(essence) || 0) - AstralProjection.bodyEssence(essence, hours));
    return { points, minutes: Math.ceil(points) };
  },

  /** Astral movement (p.173): Intelligence × 4 m a turn; fast, up to Magic km a turn (≈ Magic × 1,000 km/h). */
  movement({ intelligence = 0, magic = 0 } = {}) {
    const mag = Math.max(0, Math.floor(Number(magic) || 0));
    return { normalMetres: Math.max(0, Number(intelligence) || 0) * 4, fastKm: mag, fastKmh: mag * 1000 };
  },

  movementText(rates) {
    return `Normal <b>${rates.normalMetres} m</b> per turn · fast up to <b>${rates.fastKm} km</b> per turn `
      + `(about ${rates.fastKmh.toLocaleString('en-US')} km/h; no assensing at that speed). `
      + 'Blocked by the earth, other astral forms and astral barriers — not by solid objects.';
  },

  /** The card for leaving the body. */
  leaveText({ essence, intelligence, magic }) {
    return 'Leaves the body — an <b>Exclusive Complex Action</b>.<br>'
      + `The body is comatose and loses <b>1 Essence at the end of each hour</b> (Essence ${essence}); at 0 it dies. `
      + 'No Exclusive Actions while projecting.<br>'
      + AstralProjection.movementText(AstralProjection.movement({ intelligence, magic }));
  },

  /** The card for returning. */
  returnText({ essence, hours }) {
    const r = AstralProjection.recovery(essence, hours);
    return 'Returns to the body — an <b>Exclusive Complex Action</b>.<br>'
      + (r.points > 0 ? `The body's <b>${r.points} Essence</b> comes back at 1 point a minute (${r.minutes} min).<br>` : '')
      + 'If this turn began projected, no other action for <b>two Initiative Passes</b> (SR3 p.174).';
  },

  /** The line under the hour buttons. */
  hourText(essence, hours) {
    const h = hoursAway(hours);
    return `Body Essence ${AstralProjection.bodyEssence(essence, h)} / ${Number(essence) || 0} (${h} h away)`;
  },
};
