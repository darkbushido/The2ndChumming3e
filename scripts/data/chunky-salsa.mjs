/**
 * The Chunky Salsa effect read off the map — which walls a blast reaches, whether they hold, and where the shock wave
 * rebounds · SR3 p.119 (TODO 204). Pure — no Foundry.
 *
 * **What the book says** (core rulebook, printed p.119, "Blast against Barriers" and "Blast in a Confined Space";
 * checked against the PDF 2026-12-20; paraphrased):
 *  - A blast that meets a barrier compares its remaining Power (after distance) with TWICE the barrier's Barrier Rating and
 *    reads the Barrier Effect Table (p.124). If the barrier falls, the blast carries on with its Power reduced by the barrier's
 *    ORIGINAL rating. If it does not fall, the blast may be channelled.
 *  - In a confined space (hallway, room) the gamemaster first decides whether the walls stood firm. If they did, the shock wave
 *    reflects off them and goes back the way it came; if the rebounding wave still has Power enough to reach a character, the
 *    character takes it. A character struck twice (out, then back) takes the COMBINED Power of the two waves (6 then 2 → 8).
 *    In a small, well-built room it can rebound off all four walls: the chunky salsa effect.
 *
 * ⚠ **What "falls" means here.** The table gives a hole or a lowered rating, not a binary. The tool treats a wall as FALLING when
 *   the Effect Table says it is *breached* (`Barrier.effect` → `'breach'`: Power over twice the rating by at least one half-rating
 *   increment). Anything less — undamaged, or damaged but standing — holds and reflects. The suggestion is only a suggestion:
 *   every wall's holds/falls choice stays the GM's to flip, and a wall nobody rated is assumed to hold (warn, never refuse).
 * ⚠ A wall that has already fallen on the map (its segment opened by the 🧱 flow, TODO 209: an open door, a hole, a wall made
 *   non-blocking) is not offered at all, so it cannot reflect.
 * ⚠ The rebound geometry is the tool's long-standing one (a wave out to the wall and back, `2W ± D` for an actor off the wall's
 *   perpendicular), now classified by the wall's NEAREST point rather than its midpoint so clipping a long wall to the blast's
 *   reach does not change which side an actor is on.
 */

import { Blast } from './blast.mjs';
import { Barrier } from './barrier.mjs';

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const EPS = 1e-9;
const hypot = Math.hypot;

export const ChunkySalsa = {
  /** Walls offered from the map are capped so a huge scene does not bury the dialog (nearest first). */
  MAX_WALLS: 24,

  /** A scene point as metres from the blast centre (x right, y down, as the scene and the sketch both are). */
  toMetres(pt, centre, pxPerMetre) {
    const k = Math.max(EPS, num(pxPerMetre));
    return { x: (num(pt?.x) - num(centre?.x)) / k, y: (num(pt?.y) - num(centre?.y)) / k };
  },

  /** Distance from point P to segment AB. */
  distPtSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
    if (len2 < EPS) return hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
    return hypot(px - (ax + t * dx), py - (ay + t * dy));
  },

  /** The point of a wall nearest the blast (the origin). */
  nearestPoint(w) {
    const dx = w.x2 - w.x1, dy = w.y2 - w.y1, len2 = dx * dx + dy * dy;
    const t = len2 < EPS ? 0 : Math.max(0, Math.min(1, (-w.x1 * dx - w.y1 * dy) / len2));
    return { x: w.x1 + t * dx, y: w.y1 + t * dy };
  },

  /** How far a blast of this Power goes: the metre at which it has run out. */
  reach(power, perMetre = Blast.DEFAULT_PER_METRE) {
    return Math.max(0, num(power)) / Math.max(EPS, num(perMetre));
  },

  /**
   * The part of segment `[x1,y1,x2,y2]` (metres from the blast) inside a circle of `r` about the origin, or null when none of it is.
   * The nearest point to the origin survives clipping, so the wall's distance is unchanged.
   */
  clipToReach(w, r) {
    const dx = w.x2 - w.x1, dy = w.y2 - w.y1;
    const a = dx * dx + dy * dy;
    if (a < EPS) return hypot(w.x1, w.y1) <= r ? { ...w, clipped: false } : null;
    const b = 2 * (w.x1 * dx + w.y1 * dy), c = w.x1 * w.x1 + w.y1 * w.y1 - r * r;
    const disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const s = Math.sqrt(disc);
    const t0 = Math.max(0, (-b - s) / (2 * a)), t1 = Math.min(1, (-b + s) / (2 * a));
    if (t0 > t1) return null;
    const at = t => [w.x1 + dx * t, w.y1 + dy * t];
    const [x1, y1] = at(t0), [x2, y2] = at(t1);
    return { ...w, x1, y1, x2, y2, clipped: t0 > EPS || t1 < 1 - EPS };
  },

  /**
   * Does this wall hold against a blast whose Power at the wall is `powerAtWall`? · p.119, p.124.
   * The wall falls only when the Barrier Effect Table (blast: twice the rating) says it is breached. No rating → it holds,
   * `unrated: true` so the dialog can say so.
   * @returns {{holds:boolean, unrated:boolean, result:string|null, effectiveBR:number|null}}
   */
  holdsAt(powerAtWall, rating) {
    if (rating === null || rating === undefined || rating === '' || !Number.isFinite(Number(rating))) {
      return { holds: true, unrated: true, result: null, effectiveBR: null };
    }
    const e = Barrier.effect(num(powerAtWall), Math.max(0, Math.trunc(Number(rating))), 'blast');
    return { holds: e.result !== 'breach', unrated: false, result: e.result, effectiveBR: e.effectiveBR };
  },

  /** Power of the direct blast where it meets a wall `distanceM` from the centre. */
  powerAtWall(power, distanceM, perMetre = Blast.DEFAULT_PER_METRE) {
    return Blast.power(power, distanceM, perMetre);
  },

  /**
   * Seed the tool from the scene.
   * @param {{centre:{x:number,y:number}, pxPerMetre:number, power:number, falloff?:number,
   *          walls?:{id?:string, c:number[], rating?:number|null, material?:string, door?:string}[],
   *          actors?:{ref:string, at:{x:number,y:number}}[]}} p  scene pixels in, metres out
   * @returns {{walls:object[], actors:object[], reach:number, dropped:number}}
   */
  seed({ centre, pxPerMetre, power, falloff = Blast.DEFAULT_PER_METRE, walls = [], actors = [] } = {}) {
    const reach = ChunkySalsa.reach(power, falloff);
    const out = [];
    for (const w of walls ?? []) {
      const [x0, y0, x1, y1] = (w.c ?? []).map(num);
      const a = ChunkySalsa.toMetres({ x: x0, y: y0 }, centre, pxPerMetre);
      const b = ChunkySalsa.toMetres({ x: x1, y: y1 }, centre, pxPerMetre);
      const seg = ChunkySalsa.clipToReach({ x1: a.x, y1: a.y, x2: b.x, y2: b.y }, reach);
      if (!seg) continue;
      const n = ChunkySalsa.nearestPoint(seg);
      const distance = hypot(n.x, n.y);
      const atWall = ChunkySalsa.powerAtWall(power, distance, falloff);
      if (atWall <= 0) continue;   // the blast has run out before it gets there
      const rating = w.rating === null || w.rating === undefined ? null : Math.max(0, Math.trunc(num(w.rating)));
      const verdict = ChunkySalsa.holdsAt(atWall, rating);
      out.push({ id: w.id ?? null, x1: seg.x1, y1: seg.y1, x2: seg.x2, y2: seg.y2, clipped: seg.clipped,
        rating, material: w.material ?? '', door: w.door ?? '', distance, atWall,
        holds: verdict.holds, unrated: verdict.unrated, result: verdict.result, overridden: false });
    }
    out.sort((p, q) => p.distance - q.distance);
    const dropped = Math.max(0, out.length - ChunkySalsa.MAX_WALLS);
    return {
      walls: out.slice(0, ChunkySalsa.MAX_WALLS),
      actors: (actors ?? []).map(a => { const m = ChunkySalsa.toMetres(a.at, centre, pxPerMetre); return { ref: a.ref, mx: m.x, my: m.y }; }),
      reach, dropped,
    };
  },

  /** Re-suggest a wall's verdict after its rating or the blast's Power changed; a GM's own flip (`overridden`) is kept. */
  resuggest(w, power, falloff = Blast.DEFAULT_PER_METRE) {
    const n = ChunkySalsa.nearestPoint(w);
    const distance = hypot(n.x, n.y);
    const atWall = ChunkySalsa.powerAtWall(power, distance, falloff);
    const v = ChunkySalsa.holdsAt(atWall, w.rating);
    return { ...w, distance, atWall, unrated: v.unrated, result: v.result, holds: w.overridden ? w.holds : v.holds };
  },

  /** Does the straight line from the blast (origin) to (ax, ay) cross the wall? */
  crosses(ax, ay, w) {
    const rx = ax, ry = ay, sx = w.x2 - w.x1, sy = w.y2 - w.y1;
    const den = rx * sy - ry * sx;
    if (Math.abs(den) < EPS) return false;
    const t = (w.x1 * sy - w.y1 * sx) / den;
    const u = (w.x1 * ry - w.y1 * rx) / den;
    return t > EPS && t <= 1 && u >= 0 && u <= 1;
  },

  /**
   * Every wave that reaches an actor at (amx, amy) metres from the blast · p.119.
   * `path` is how far the wave has travelled; its Power is the blast's Power less `perMetre` for each metre.
   *  - the DIRECT wave, less the original Barrier Rating of each FALLEN wall it passed through ("the blast continues on, but
   *    its Power Level is reduced by the original Barrier Rating");
   *  - one REBOUND per wall that HOLDS and that the wave reaches: out to the wall and back (`2W`, `2W − D` for an actor between
   *    the blast and the wall, `2W + D` for one on the other side).
   * A wall that fell reflects nothing.
   * @returns {{label:string, power:number, path:number, wall?:number|null}[]}
   */
  waves(amx, amy, walls, power, perMetre = Blast.DEFAULT_PER_METRE) {
    const D = hypot(amx, amy);
    const out = [];
    let direct = Blast.power(power, D, perMetre);
    const fallen = (walls ?? []).filter(w => w.holds === false && w.rating != null && ChunkySalsa.crosses(amx, amy, w));
    const lost = fallen.reduce((s, w) => s + Math.max(0, num(w.rating)), 0);
    direct = Math.max(0, direct - lost);
    if (direct > 0) out.push({ label: `Direct (${D.toFixed(1)}m${lost ? `, −${lost} through ${fallen.length} fallen wall${fallen.length > 1 ? 's' : ''}` : ''})`, power: direct, path: D, wall: null });
    (walls ?? []).forEach((w, i) => {
      if (w.holds === false) return;
      const n = ChunkySalsa.nearestPoint(w);
      const W = hypot(n.x, n.y);
      if (W < 0.05) return;
      let path, label;
      if (D < 0.05) {
        path = 2 * W; label = `Rebound off wall @${W.toFixed(1)}m`;
      } else {
        const proj = (amx / D) * n.x + (amy / D) * n.y;
        if (proj > D) { path = 2 * W - D; label = `Rebound, behind @${W.toFixed(1)}m`; }
        else { path = 2 * W + D; label = `Rebound, opposite @${W.toFixed(1)}m`; }
      }
      const p = Blast.power(power, path, perMetre);
      if (p > 0) out.push({ label: `${label} (${path.toFixed(1)}m path)`, power: p, path, wall: i });
    });
    return out;
  },

  /** The Power an actor takes: the waves COMBINED, "the combined Power of the two waves" (6 + 2 = 8). */
  total(waves) {
    return Math.round((waves ?? []).reduce((s, w) => s + num(w.power), 0));
  },
};
