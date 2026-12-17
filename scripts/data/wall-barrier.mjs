/**
 * Barrier Ratings on map walls, and the holes a blast opens · SR3 p.116, p.119, p.124-125 (TODO 209). Pure — no Foundry.
 *
 * **What the book says** (core rulebook printed pages; checked against the PDF 2026-12-17; paraphrased):
 *  - p.124, the Barrier Rating Table gives each material a rating; a standard door has its material's rating, a
 *    security door twice it, a glass door the glass's.
 *  - p.124, the Barrier Effect Table, against the *adjusted* rating: Power under ½ → no effect; Power at least ½ →
 *    the rating drops by 1; Power over the rating → for each increment of half the rating by which it is exceeded, a
 *    **½-metre hole** opens and the rating drops by 1. (`Barrier.effect`, `scripts/data/barrier.mjs`, is the table.)
 *  - p.124, Firing Through: shooting someone behind a barrier takes the +8 Blind Fire modifier unless the barrier is
 *    transparent; the Power is reduced by the target's armour AND the adjusted Barrier Rating. A barrier whose rating
 *    exceeds the Power stops the attack, but may still be damaged.
 *  - p.116, ammunition against a barrier: **APDS halves** the Barrier Rating (round down); **flechette doubles** it;
 *    **explosive / EX explosive** make the attack's target number twice the barrier's normal rating, while the barrier
 *    takes damage as if it had **half** its normal rating.
 *  - p.119, a blast that brings a barrier down carries on with its Power reduced by the original rating.
 *
 * ⚠ **Offer, never apply.** Nothing here writes a wall: the pure functions plan, the 🧱 chat button (GM) applies.
 * ⚠ **A hole is the wall split in two** around the impact point (the segment is NOT deleted or disabled as a whole), each
 *   half keeping the wall's flags, and every piece records the original so the GM can restore it. A hole that would run past
 *   a wall's end is clamped to the end (one stub remains); a wall shorter than the hole is opened whole.
 * ⚠ **A regular door breaks open at half its rating, a security door at 0 (p.125)** — the plan says when; the GM's click
 *   sets the door open.
 */

import { Barrier } from './barrier.mjs';

export const NS = 'The2ndChumming3e';
export const FLAGS = { rating: 'barrierRating', material: 'barrierMaterial', door: 'barrierDoor', original: 'barrierOriginal', base: 'barrierBase', group: 'holeGroup' };
export const SCENE_DEFAULT = 'wallBarrierDefault';
export const HOLE_M = 0.5;
export const BLIND_FIRE = 8;

const int = v => Math.trunc(Number(v) || 0);
const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const EPS = 1e-6;

export const WallBarrier = {
  /**
   * A wall's Barrier Rating from its flags (`doc.flags[NS]`), else the scene's default for unset walls.
   * @returns {{rating:number|null, material:string, door:string, source:'wall'|'scene'|'none'}}
   */
  read(wallFlags, sceneDefault = null) {
    const f = wallFlags ?? {};
    const own = f[FLAGS.rating];
    if (own !== undefined && own !== null && own !== '') {
      return { rating: Math.max(0, int(own)), material: String(f[FLAGS.material] ?? ''), door: String(f[FLAGS.door] ?? ''), source: 'wall' };
    }
    const d = sceneDefault;
    if (d && d.rating !== undefined && d.rating !== null && d.rating !== '') {
      return { rating: Math.max(0, int(d.rating)), material: String(d.material ?? ''), door: '', source: 'scene' };
    }
    return { rating: null, material: '', door: String(f[FLAGS.door] ?? ''), source: 'none' };
  },

  /**
   * What a round does to the rating it meets · SR3 p.116.
   * `adjusted` is the rating the Success Test uses; `tnRating` the rating that sets the attack's target number (explosive
   * only); `damageAs` the rating the Barrier Effect Table is read against for the barrier's own damage.
   * @param {string} ammoType a key of `SR3E.ammoTypes` (or ''); `shot` follows the flechette rules (p.117)
   * @param {number} br the material's normal rating
   */
  ammo(ammoType, br) {
    const b = Math.max(0, int(br));
    const a = String(ammoType ?? '').toLowerCase();
    if (a === 'apds') {
      const adjusted = Math.floor(b / 2);
      return { adjusted, damageAs: adjusted, tnRating: null, note: `APDS halves the Barrier Rating (${b} → ${adjusted}, SR3 p.116)` };
    }
    if (a === 'flechette' || a === 'shot') {
      return { adjusted: b * 2, damageAs: b * 2, tnRating: null, note: `Flechette doubles the Barrier Rating (${b} → ${b * 2}, SR3 p.116)` };
    }
    if (a === 'explosive' || a === 'exexplosive') {
      return { adjusted: b, damageAs: Math.floor(b / 2), tnRating: b * 2,
        note: `Explosive rounds: the attack's target number is twice the Barrier Rating (${b * 2}); the barrier takes damage as at half its rating (${Math.floor(b / 2)}) (SR3 p.116)` };
    }
    return { adjusted: b, damageAs: b, tnRating: null, note: '' };
  },

  /**
   * Firing a ranged weapon at someone on the far side of a barrier · SR3 p.124.
   * The Power is reduced by the target's armour and the adjusted Barrier Rating; a rating above the Power stops it cold.
   */
  firingThrough({ power, armor = 0, br, ammoType = '', transparent = false } = {}) {
    const ammo = WallBarrier.ammo(ammoType, br);
    const reduced = int(power) - Math.max(0, int(armor)) - ammo.adjusted;
    return {
      ammo,
      blindFire: transparent ? 0 : BLIND_FIRE,
      stopped: ammo.adjusted > int(power),
      powerThrough: Math.max(0, reduced),
      tn: ammo.tnRating,
    };
  },

  /**
   * Sizing a hole in scene pixels · `holes` is the metres the Effect Table opened (0.5 per increment).
   * @param {number} metres
   * @param {number} pxPerMetre scene grid size ÷ grid distance (the grid's unit is the metre in SR3)
   */
  holeWidthPx(metres, pxPerMetre) {
    return Math.max(0, num(metres)) * Math.max(0, num(pxPerMetre));
  },

  /** The wall segment `[{c:[x0,y0,x1,y1]}]` nearest `pt` within `maxPx`, as `{ index, distance, t }`, or null. */
  nearest(pt, segments, maxPx = Infinity) {
    let best = null;
    (segments ?? []).forEach((s, index) => {
      const [x0, y0, x1, y1] = s.c;
      const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy;
      const t = len2 < EPS ? 0 : Math.max(0, Math.min(1, ((pt.x - x0) * dx + (pt.y - y0) * dy) / len2));
      const distance = Math.hypot(pt.x - (x0 + t * dx), pt.y - (y0 + t * dy));
      if (distance <= maxPx && (!best || distance < best.distance)) best = { index, distance, t };
    });
    return best;
  },

  /**
   * Open a hole in a wall segment · SR3 p.124. The segment is split around the impact point into up to two pieces with a gap
   * `widthPx` wide, clamped at the wall's ends; a wall no longer than the hole is opened whole.
   * @param {number[]} c the segment `[x0,y0,x1,y1]`
   * @param {{x:number,y:number}} impact scene point of the hit (projected onto the segment)
   * @returns {{kind:'split'|'trimmed'|'whole', pieces:number[][], gap:[number,number], length:number}}
   */
  split(c, impact, widthPx) {
    const [x0, y0, x1, y1] = c.map(num);
    const dx = x1 - x0, dy = y1 - y0;
    const length = Math.hypot(dx, dy);
    const w = Math.max(0, num(widthPx));
    if (length < EPS) return { kind: 'whole', pieces: [], gap: [0, 0], length };
    // Distance of the impact along the wall, then the gap centred on it and slid back inside the wall.
    const along = Math.max(0, Math.min(length, ((num(impact?.x) - x0) * dx + (num(impact?.y) - y0) * dy) / length));
    if (w >= length - EPS) return { kind: 'whole', pieces: [], gap: [0, length], length };
    let g0 = along - w / 2, g1 = along + w / 2;
    if (g0 < 0) { g1 -= g0; g0 = 0; }
    if (g1 > length) { g0 -= g1 - length; g1 = length; }
    const at = d => [x0 + dx * (d / length), y0 + dy * (d / length)];
    const pieces = [];
    if (g0 > EPS) pieces.push([x0, y0, ...at(g0)]);
    if (length - g1 > EPS) pieces.push([...at(g1), x1, y1]);
    return { kind: pieces.length === 2 ? 'split' : 'trimmed', pieces, gap: [g0, g1], length };
  },

  /**
   * The whole plan for a barrier that was hit — what the card offers and the GM's click applies.
   * @param {{power:number, rating:number, material?:string, door?:string, attack?:string, ammoType?:string, originalRating?:number,
   *          impact?:{x:number,y:number}, pxPerMetre?:number, segment?:number[]}} p
   */
  plan({ power, rating, door = '', attack = 'blast', ammoType = '', originalRating = null, impact = null, pxPerMetre = 1, segment = null } = {}) {
    const ammo = attack === 'ranged' ? WallBarrier.ammo(ammoType, rating) : { adjusted: rating, damageAs: rating, tnRating: null, note: '' };
    // The Effect Table is read against the rating the barrier "has" for that attack: explosive and APDS/flechette change it.
    const eff = Barrier.effect(int(power), ammo.damageAs, attack);
    const newRating = Math.max(0, int(rating) - eff.brReduction);
    const widthPx = WallBarrier.holeWidthPx(eff.holes, pxPerMetre);
    const orig = originalRating ?? rating;
    const opens = Barrier.doorOpens(door, orig, newRating);
    const split = eff.holes > 0 && segment && impact ? WallBarrier.split(segment, impact, widthPx) : null;
    return { effect: eff, ammo, newRating, holes: eff.holes, widthPx, opens, split, changes: eff.result !== 'no_effect' };
  },

  /** A piece's flags: the wall's own, the new rating, and the original (the first one recorded wins) for restoring. */
  pieceFlags(flags, newRating, original, group) {
    const f = { ...(flags ?? {}) };
    f[FLAGS.rating] = Math.max(0, int(newRating));
    f[FLAGS.original] = f[FLAGS.original] ?? original;
    f[FLAGS.group] = f[FLAGS.group] ?? group;
    return f;
  },

  /**
   * Which walls to put back, and what to create, to restore a hole: every piece in the group goes and the recorded original
   * returns. `walls` are `{ id, flags }` in the scene. Null when the group has no recorded original.
   */
  restore(walls, group) {
    const pieces = (walls ?? []).filter(w => w?.flags?.[FLAGS.group] === group);
    const original = pieces.map(p => p.flags?.[FLAGS.original]).find(Boolean);
    if (!pieces.length || !original) return null;
    return { remove: pieces.map(p => p.id), create: original };
  },
};
