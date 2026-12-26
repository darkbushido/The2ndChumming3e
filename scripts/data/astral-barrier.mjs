/**
 * Circles and lodges as astral barriers · *SR3 p.166-167 (lodge, circle), p.174 (Astral Barriers); MitS p.83 (Astral Barriers,
 * Pressing Through a Barrier)* — TODO 433. Pure — plain data in, plain data out.
 *
 * What the books say (paraphrased):
 * - A circle or lodge forms an astral barrier. A lodge is one once activated (p.166); a hermetic circle only WHILE it is
 *   being used to do magic (p.167, p.174). Its Force is the circle's or lodge's rating. The barrier is a hemisphere over the
 *   circle (diameter = the circle's) or the shape of the lodge (p.174).
 * - On the astral plane it is a hazy solid wall: it blocks movement, and the only way through is to overcome it in astral
 *   combat (p.174). Its MAKER is unaffected and may let other astral forms through at will (p.166-167, p.174).
 * - MitS p.83 gives the quick way for a dual or perceiving character forced to meet one: a Charisma Test at a target number
 *   equal to the barrier's Force. Successes of at least half the Force (round down): through unharmed; at least one but fewer:
 *   forced to drop perception or project (the astral form stays outside while the body passes); none: disrupted (p.176).
 *   A dual being that cannot project is forced through and resists (Force × 2)D Stun with Willpower. The creator always knows.
 * - A broken circle's pattern is ruined for magic (p.167) — no barrier. (The books do not say a MUNDANE body is stopped.)
 *
 * ⚠ Warn, offer — never refuse. The default is a warning and an offered Charisma Test; the optional blocking mode (world
 * setting, off by default) refuses a player's move only, and the GM is never blocked.
 */

const nat = v => Math.max(0, Math.trunc(Number(v) || 0));

/** The statuses that mark a token as astrally active (`SR3EStatusEffects`). */
export const ASTRAL_STATUSES = ['sr3e-astral', 'sr3e-dual'];

/** Is this token astrally perceiving or projecting? `astralMode` 'dual'/'astral', the GM's dual-natured flag, or either status. */
export function isAstralToken({ astralMode = '', dualNatured = false, statuses = [] } = {}) {
  if (astralMode === 'dual' || astralMode === 'astral' || dualNatured) return true;
  return [...(statuses ?? [])].some(s => ASTRAL_STATUSES.includes(s));
}

/** Is the token an astral FORM (projecting) rather than a perceiving body? */
export const isProjecting = ({ astralMode = '', statuses = [] } = {}) =>
  astralMode === 'astral' || [...(statuses ?? [])].includes('sr3e-astral');

/**
 * Who sees the astral version of a place: the GM, and a viewer controlling an astrally active token. The mundane tile is everyone's.
 * @param {{ plane?: string }} place
 */
export function visibleTo(place, { isGM = false, astralViewer = false } = {}) {
  if (place?.plane !== 'astral') return true;
  return !!isGM || !!astralViewer;
}

/** Is the viewer astral? `tokens` = the controlled tokens' facts (`isAstralToken` input). */
export const viewerIsAstral = tokens => (tokens ?? []).some(isAstralToken);

/** Does the place stand as a barrier right now? A broken pattern is none; a circle is one only while in use (`active`, default in use). */
export function isBarrier(place) {
  if (!place || (place.kind !== 'circle' && place.kind !== 'lodge')) return false;
  if (place.broken) return false;
  return place.kind === 'lodge' || place.active !== false;
}

/** The barrier's Force is the rating (p.174). */
export const force = place => nat(place?.rating);

/** May this actor pass it freely? The maker, and anyone the maker let through (`allowed` = actor refs). `same` compares two refs. */
export function lets(place, ref, same = (a, b) => !!a && a === b) {
  if (!place || !ref) return false;
  if (place.makerRef && same(place.makerRef, ref)) return true;
  return (place.allowed ?? []).some(a => same(a, ref));
}

/** Where a segment (a→b) meets a convex place's outline: does it cross from inside to out, or out to in, or pass through? */
function segmentTouches(place, a, b) {
  const cx = place.x + place.width / 2, cy = place.y + place.height / 2;
  if (place.kind === 'lodge') {
    // Liang–Barsky against the square: does the segment meet the square at all, and not lie wholly inside it?
    const hx = place.width / 2, hy = place.height / 2;
    const x0 = a.x - cx, y0 = a.y - cy, dx = b.x - a.x, dy = b.y - a.y;
    let t0 = 0, t1 = 1;
    for (const [p, q] of [[-dx, x0 + hx], [dx, hx - x0], [-dy, y0 + hy], [dy, hy - y0]]) {
      if (p === 0) { if (q < 0) return false; continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
    const inA = Math.abs(x0) <= hx && Math.abs(y0) <= hy, inB = Math.abs(b.x - cx) <= hx && Math.abs(b.y - cy) <= hy;
    return !(inA && inB);
  }
  const r = place.width / 2;
  const da = Math.hypot(a.x - cx, a.y - cy), db = Math.hypot(b.x - cx, b.y - cy);
  if (da <= r && db <= r) return false;             // wholly inside — never met the wall
  // the closest point of the segment to the centre
  const dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((cx - a.x) * dx + (cy - a.y) * dy) / len2)) : 0;
  const dm = Math.hypot(a.x + t * dx - cx, a.y + t * dy - cy);
  return dm <= r;                                    // it reaches the disc and not wholly inside → it crosses the outline
}

/** Does a straight move a→b cross the place's boundary (in, out, or clean through)? */
export function crosses(place, a, b) {
  if (!place || !a || !b || !(place.width > 0)) return false;
  return segmentTouches(place, a, b);
}

/** A place is its mundane tile and its astral tile; fold them into one (broken or not-in-use on either counts). */
export function foldPlaces(places) {
  const out = new Map();
  for (const p of places ?? []) {
    if (!p) continue;
    const key = `${p.kind}|${Math.round(p.x + p.width / 2)}|${Math.round(p.y + p.height / 2)}`;
    const cur = out.get(key);
    if (!cur) { out.set(key, { ...p }); continue; }
    cur.broken = !!(cur.broken || p.broken);
    if (p.active === false) cur.active = false;
    cur.rating = Math.max(nat(cur.rating), nat(p.rating));
    cur.makerRef ??= p.makerRef;
    cur.allowed = [...new Set([...(cur.allowed ?? []), ...(p.allowed ?? [])])];
  }
  return [...out.values()];
}

/**
 * The barriers a path crosses that stop THIS actor. `path` = centre points (origin first). Only an astrally active token is
 * affected — pass `astral: false` for a mundane one and the answer is always empty. ⚠ Never affects a mundane token.
 */
export function barriersCrossed(places, path, { astral = false, ref = null, same } = {}) {
  if (!astral || !Array.isArray(path) || path.length < 2) return [];
  const hit = [];
  for (const p of foldPlaces(places)) {
    if (!isBarrier(p) || lets(p, ref, same)) continue;
    for (let i = 1; i < path.length; i++) { if (crosses(p, path[i - 1], path[i])) { hit.push(p); break; } }
  }
  return hit;
}

/**
 * The Charisma Test to press through (MitS p.83): `successes` against TN = the barrier's Force. 'through' = at least half the
 * Force (round down, and at least one); 'forced' = some, but fewer; 'disrupted' = none.
 */
export function pressThrough(successes, barrierForce) {
  const s = nat(successes), half = Math.max(1, Math.floor(nat(barrierForce) / 2));
  if (s >= half) return 'through';
  return s >= 1 ? 'forced' : 'disrupted';
}

/** What each outcome means, in a sentence (MitS p.83, SR3 p.176). `projecting` — an astral form stays outside while the body passes. */
export function outcomeText(outcome, { projecting = false, barrierForce = 0 } = {}) {
  if (outcome === 'through') return 'Passes through unharmed.';
  if (outcome === 'forced') return projecting
    ? 'Forced to project back: the astral form stays outside the barrier while the body passes (MitS p.83).'
    : `Forced to drop astral perception, or to project if it can (the astral form stays outside while the body passes). A dual being that can do neither is forced through and resists ${nat(barrierForce) * 2}D Stun with Willpower (MitS p.83).`;
  return 'Disrupted — the barrier wins; resolve it as the disruption in astral combat (SR3 p.176, MitS p.83).';
}

/** May the world's blocking mode stop this move? Only a player's, only an astral token, only when on. The GM is never blocked. */
export const blocks = ({ setting = false, isGM = false, astral = false, crossed = 0 } = {}) => !!setting && !isGM && !!astral && nat(crossed) > 0;

/** The warning sentence for a move across barriers. */
export function warnText(name, crossed) {
  const list = (crossed ?? []).map(p => `${p.kind === 'lodge' ? 'shamanic lodge' : 'hermetic circle'} (Force ${force(p)})`).join(', ');
  return `${name} crosses an astral barrier — ${list}. Only its maker, or whoever the maker lets through, passes freely; anyone else must overcome it in astral combat or press through (SR3 p.174, MitS p.83).`;
}

/** The rules as one object — the mutation harness swaps a rule on it, and the suite calls through it. */
export const AstralBarrier = { isAstralToken, isProjecting, visibleTo, viewerIsAstral, isBarrier, force, lets, crosses, foldPlaces, barriersCrossed, pressThrough, outcomeText, blocks, warnText };
