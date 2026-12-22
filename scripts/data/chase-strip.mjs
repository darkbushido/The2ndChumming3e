/**
 * The chase tracker's range-band strip — the pure layout behind it (TODO 358). DISPLAY ONLY: it reads what the tracker already holds
 * (each vehicle's distance from the quarry, speed, Acceleration and damage) and decides nothing; the GM still rules every outcome.
 *
 * How SR3 tracks a chase's range (checked 2026-12-21): there are NO named range bands. The GM sets "the starting speeds of NPC vehicles
 * and distances between each vehicle" (SR3 p.140, Vehicle Combat step 1) in metres, and at the end of each Combat Turn recalculates "changes
 * in distances between vehicles, based on the new speeds" (p.140, step 7); a worked turn closes 31 m on a 300 m gap (p.142). Rigger 3 Revised
 * adds no chase range rules. So the strip shows the metres, and marks the two distances the book DOES draw a line at, both for ramming
 * (p.142): a vehicle may ram when the distance is less than its Acceleration Rating, and may line up a ram when a speed change is at least twice the distance.
 *
 * Distances follow the tracker: relative to the quarry (who is 0); positive = behind it, negative = ahead.
 */
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };

export const ChaseStrip = {
  /** Where a vehicle sits against the quarry: `{ side, metres, text }`. */
  place(distance) {
    const d = Math.round(num(distance));
    if (d > 0) return { side: 'behind', metres: d, text: `${d} m behind` };
    if (d < 0) return { side: 'ahead', metres: -d, text: `${-d} m ahead` };
    return { side: 'alongside', metres: 0, text: 'alongside' };
  },

  /** A lane's position caption. With no quarry there is nothing to measure from (`place` is null), so it says that. */
  where(lane) { return lane?.isQuarry ? 'Quarry' : lane?.place?.text ?? 'no quarry set'; },

  /**
   * The ramming reach (SR3 p.142): `alongside` at 0 m; `ram` while the distance is LESS than the vehicle's Acceleration Rating
   * (it can ram on its next action); `open` beyond. A vehicle with no Acceleration has no ram band, only alongside.
   */
  band(distance, accel) {
    const m = Math.abs(Math.round(num(distance)));
    if (m === 0) return 'alongside';
    return m < num(accel) ? 'ram' : 'open';
  },

  /** A row's distance from the quarry: the quarry is the reference, so always 0 whatever is typed in its box. */
  distanceOf(r) { return r?.isQuarry ? 0 : Math.round(num(r?.distance)); },

  /** What the speeds do to the gap this turn (metres/turn, the tracker's own unit): `{ kind, rate }`. A pursuer faster than the quarry closes;
   *  a vehicle AHEAD of it (negative distance) closes by being slower, and from alongside any difference opens the gap. */
  trend(pursuerSpeed, quarrySpeed, distance = 1) {
    const faster = Math.round(num(pursuerSpeed) - num(quarrySpeed)), d = Math.round(num(distance));
    const rate = d > 0 ? faster : d < 0 ? -faster : -Math.abs(faster);
    return { kind: rate > 0 ? 'closing' : rate < 0 ? 'opening' : 'holding', rate: Math.abs(rate) };
  },

  /** How full the vehicle's damage track is, 0..1 — its damage over twice its Body, where the tracker calls it destroyed. */
  damageFill(damage, body) {
    const max = Math.max(1, num(body, 4) * 2);
    return Math.min(1, Math.max(0, num(damage) / max));
  },

  /**
   * One lane per vehicle, front of the chase first. `rows`: `{ id, name, img, isQuarry, distance, speed, accel, damage, body, condition, label }`.
   * With a quarry: each lane gets `pos` (0 = rearmost, 1 = frontmost, scaled by metres), `place`, `band`, `trend` against the quarry, and exactly one
   * `lead` — the front-most vehicle, none when two share the front. With NO quarry nothing is relative: input order, `pos` 0.5, no lead.
   * @returns {{ lanes:object[], hasQuarry:boolean, leadId:string|null, tiedLead:boolean, quarry:object|null }}
   */
  layout(rows) {
    const list = (rows ?? []).filter(r => r && r.id);
    const quarryRow = list.find(r => r.isQuarry) ?? null;
    const hasQuarry = !!quarryRow;
    const d = r => ChaseStrip.distanceOf(r);
    const lanes = list.map((r, i) => ({
      id: r.id, name: r.name ?? '', img: r.img ?? '', isQuarry: !!r.isQuarry, order: i,
      distance: hasQuarry ? d(r) : null,
      place: hasQuarry ? ChaseStrip.place(d(r)) : null,
      band: hasQuarry ? (r.isQuarry ? null : ChaseStrip.band(d(r), r.accel)) : null,
      trend: hasQuarry && !r.isQuarry ? ChaseStrip.trend(r.speed, quarryRow.speed, d(r)) : null,
      speed: num(r.speed), condition: r.condition ?? 'none', label: r.label ?? '',
      damageFill: ChaseStrip.damageFill(r.damage, r.body),
      pos: 0.5, lead: false,
    }));
    if (!hasQuarry) return { lanes, hasQuarry, leadId: null, tiedLead: false, quarry: null };

    lanes.sort((a, b) => (a.distance - b.distance) || (b.isQuarry - a.isQuarry) || (a.order - b.order));
    const min = lanes[0].distance, max = lanes[lanes.length - 1].distance, span = max - min;
    for (const l of lanes) l.pos = span ? (max - l.distance) / span : 0.5;
    const front = lanes.filter(l => l.distance === min);
    const tiedLead = front.length > 1;
    if (!tiedLead) front[0].lead = true;
    return { lanes, hasQuarry, leadId: tiedLead ? null : front[0].id, tiedLead, quarry: lanes.find(l => l.isQuarry) ?? null };
  },
};
