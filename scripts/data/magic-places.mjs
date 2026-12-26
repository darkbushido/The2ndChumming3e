/**
 * Magic places on the canvas · *SR3 pp.166-167 (shamanic lodge, hermetic circle), p.172 (astral signatures), p.186
 * (the circle for a summoning)* — TODO 311. A hermetic circle or a shamanic lodge drawn as a Tile; summoning and ritual
 * windows read the tile the conjurer stands in. Pure — plain data in, plain data out. ⚠ Warn, never refuse: a circle that
 * is too small or for the wrong element is said, never a block; the GM can always place or change a tile by hand.
 *
 * What the book says (paraphrased): a circle's diameter is at least its rating in metres and it is drawn for ONE kind of
 * ritual (a fire circle cannot call water); its rating must be at least the Force of the magic worked in it; an active
 * circle is dual natured, a barrier for the mage inside, and keeps its maker's astral signature. A lodge belongs to one
 * totem, is at least 3 × 3 m, is present on both planes and also keeps its makers' signature. A signature of a magical
 * EFFECT lasts its Force in hours after the effect ends, but circles and lodges "always retain" their owner's (p.172).
 */
import { DESIGN_KEYS } from './magic-circle-art.mjs';

const int = v => Math.trunc(Number(v) || 0);
const nat = v => Math.max(0, int(v));
const norm = s => String(s ?? '').toLowerCase().trim();

export const FLAG_KEY = 'magicPlace';
export const ART_DIR = 'systems/The2ndChumming3e/styles/magic-places';
export const KINDS = { circle: 'Hermetic circle', lodge: 'Shamanic lodge' };
export const PLANES = ['mundane', 'astral'];
export const ELEMENTS = ['fire', 'water', 'air', 'earth'];

/** Material is a colour: the tile's tint over the white drawing. */
export const MATERIALS = {
  chalk:  { label: 'Chalk',  tint: '#f2efe6' },
  brass:  { label: 'Brass inlay', tint: '#c8a040' },
  ochre:  { label: 'Ochre paint', tint: '#c9772b' },
  stone:  { label: 'Stone inlay', tint: '#9aa0a6' },
  marble: { label: 'Marble inlay', tint: '#e9e6ef' },
};
/** A temporary circle is chalk or paint; a permanent one (tile, stone, metal inlay) is stone unless the table says otherwise (p.167). */
export const defaultMaterial = permanent => (permanent ? 'stone' : 'chalk');
export const ASTRAL_TINT = '#ffffff';

/** The design a place is drawn with: a lodge is a ring of stones; a circle follows its element, else the meander. */
export function designFor({ kind, element } = {}) {
  if (kind === 'lodge') return 'lodge';
  const el = norm(element);
  return ELEMENTS.includes(el) ? el : 'meander';
}
export const isDesign = d => DESIGN_KEYS.includes(d);

/** The side or diameter in metres: a circle at least its rating across (p.167), a lodge at least 3 m a side (p.166). A bigger typed size stands. */
export function sizeMeters({ kind, rating, size } = {}) {
  const least = kind === 'lodge' ? 3 : Math.max(2, nat(rating));
  return Math.max(least, Number(size) || 0);
}

/** A tile's pixel side for a size in metres on this grid. */
export const tilePixels = (metres, gridSize, gridDistance) => Math.round(metres * (Number(gridSize) || 100) / (Number(gridDistance) || 1));

/** The art file for a design on a plane. */
export const artPath = (design, plane) => `${ART_DIR}/${isDesign(design) ? design : 'meander'}-${plane === 'astral' ? 'astral' : 'mundane'}.svg`;

/**
 * The Tile creation data for one plane of a place centred on `center` (px). `place` = `{ kind, rating, element, totem, forWhat,
 * material, permanent, makerRef, design, size }`. The mundane tile sits under the astral one; the astral tile is a glow tint-free copy.
 */
export function tileData(place, plane, { center, gridSize = 100, gridDistance = 1, worldTime = 0 } = {}) {
  const kind = place.kind === 'lodge' ? 'lodge' : 'circle';
  const design = isDesign(place.design) ? place.design : designFor({ kind, element: place.element });
  const metres = sizeMeters({ kind, rating: place.rating, size: place.size });
  const px = tilePixels(metres, gridSize, gridDistance);
  const astral = plane === 'astral';
  const material = MATERIALS[place.material] ? place.material : defaultMaterial(place.permanent);
  return {
    x: Math.round((center?.x ?? 0) - px / 2), y: Math.round((center?.y ?? 0) - px / 2), width: px, height: px,
    texture: { src: artPath(design, plane), tint: astral ? ASTRAL_TINT : MATERIALS[material].tint },
    alpha: astral ? 0.85 : 1, sort: astral ? 20 : 10, hidden: !!place.hidden?.[plane],
    flags: { The2ndChumming3e: { [FLAG_KEY]: {
      kind, design, plane, rating: nat(place.rating), element: ELEMENTS.includes(norm(place.element)) ? norm(place.element) : '',
      totem: String(place.totem ?? '').trim(), forWhat: String(place.forWhat ?? '').trim(), material, permanent: !!place.permanent,
      makerRef: place.makerRef ?? null, metres, placedAt: worldTime, broken: false,
    } } },
  };
}

/** One tile read back as a place, or null when it is not one of ours. A tile's `flags` may arrive as a Document or as plain data. */
export function placeOfTile(tile) {
  const f = tile?.flags?.The2ndChumming3e?.[FLAG_KEY] ?? tile?.getFlag?.('The2ndChumming3e', FLAG_KEY);
  if (!f || (f.kind !== 'circle' && f.kind !== 'lodge')) return null;
  return { ...f, id: tile.id ?? null, x: Number(tile.x) || 0, y: Number(tile.y) || 0, width: Number(tile.width) || 0, height: Number(tile.height) || 0,
    hidden: !!tile.hidden };
}

/** Where a place's centre is, in px. */
export const centerOf = p => ({ x: p.x + p.width / 2, y: p.y + p.height / 2 });

/** Is the point inside the place? A circle is round (its diameter is the tile side); a lodge is the whole square (p.166). */
export function inside(place, point) {
  if (!place || !point || !(place.width > 0)) return false;
  const c = centerOf(place), dx = point.x - c.x, dy = point.y - c.y;
  return place.kind === 'lodge'
    ? Math.abs(dx) <= place.width / 2 && Math.abs(dy) <= place.height / 2
    : dx * dx + dy * dy <= (place.width / 2) ** 2;
}

/** Are these two tiles one place — its mundane and its astral side? The same kind on the same centre. */
export function samePlace(a, b) {
  if (!a || !b || a.kind !== b.kind) return false;
  const p = centerOf(a), q = centerOf(b);
  return Math.round(p.x) === Math.round(q.x) && Math.round(p.y) === Math.round(q.y);
}

/** The places (each plane's tile counts once — a place is its mundane tile, or its astral one if that is all there is) that hold the point. */
export function standingIn(places, point) {
  const seen = new Map();
  for (const p of places ?? []) {
    if (!inside(p, point)) continue;
    const key = `${p.kind}|${Math.round(centerOf(p).x)}|${Math.round(centerOf(p).y)}`;
    if (!seen.has(key) || p.plane === 'mundane') seen.set(key, p);
  }
  return [...seen.values()];
}

/** Which of these points (`{ id, name, x, y }`) are inside the place? */
export const occupants = (place, points) => (points ?? []).filter(p => inside(place, p));

/** The best place to use for a purpose: the right kind, then the highest rating. */
export function best(places, kind) {
  return (places ?? []).filter(p => !kind || p.kind === kind).reduce((a, b) => (!a || nat(b.rating) > nat(a.rating) ? b : a), null);
}

/** A place as the `{ name, rating }` line `Conjuring.preparation` reads — so a drawn circle counts as the sheet's. */
export const asOwned = p => ({
  name: p.kind === 'lodge' ? `Shamanic Lodge${p.totem || p.forWhat ? ` (${p.totem || p.forWhat})` : ''}` : `Hermetic Circle${p.element || p.forWhat ? ` (${p.element || p.forWhat})` : ''}`,
  rating: nat(p.rating),
});

/**
 * What is wrong with working here — sentences, never a block (p.166-167, p.186). `need` = `{ force, element, totem }`.
 * A circle's rating, element and diameter; a lodge's rating, size and totem; a pattern that is broken.
 */
export function warnings(place, need = {}) {
  if (!place) return [];
  const out = [], force = nat(need.force), el = norm(need.element), name = KINDS[place.kind] ?? 'Place';
  if (nat(place.rating) < force) out.push(`The ${name.toLowerCase()} is rating ${nat(place.rating)}; the magic is Force ${force} — its rating must be at least the Force (p.167).`);
  if (place.kind === 'circle') {
    if (el && place.element && place.element !== el) out.push(`This circle is drawn for ${place.element}; it cannot call ${el} (p.167).`);
    const m = Number(place.metres) || 0;
    if (m && m < nat(place.rating)) out.push(`The circle is ${m} m across; a rating ${nat(place.rating)} circle is at least ${nat(place.rating)} m (p.167).`);
  } else {
    const m = Number(place.metres) || 0;
    if (m && m < 3) out.push('A lodge is at least 3 × 3 m (p.166).');
    const t = norm(need.totem), l = norm(place.totem || place.forWhat);
    if (t && l && !(l.includes(t) || t.includes(l))) out.push(`The lodge is ${place.totem || place.forWhat}'s; a shaman of ${need.totem} cannot use it (p.166).`);
  }
  if (place.broken) out.push('Its pattern is broken — damage that breaks a circle ruins it for magic (p.167). The GM may mend it.');
  return out;
}

/** Is the summoned thing allowed past it? The book: the elemental materialises OUTSIDE the circle (p.186); an astral barrier shields the maker (p.167). */
export const CIRCLE_NOTE = 'An active circle is dual natured and an astral barrier for those inside; its maker passes and may let others through (p.167). The elemental appears outside it (p.186).';
export const LODGE_NOTE = 'An activated lodge is present on both planes and forms an astral barrier; those who activated it pass and may let others through (p.166-167).';

/**
 * Astral signature (p.172). A circle or lodge ALWAYS keeps its owner's, so its astral tile never fades; a summoning that
 * left no circle leaves a signature lasting the Force in hours after the effect ends. `null` hours = it stays.
 */
export function signature(kind, force = 0) {
  if (kind === 'circle' || kind === 'lodge') return { retained: true, hours: null, text: 'It always keeps its owner’s astral signature (p.172).' };
  const h = nat(force);
  return { retained: false, hours: h, text: `A signature lasts the effect's Force in hours (${h}) after it ends (p.172).` };
}

/** Has a time-limited mark outlived its signature? `placedAt`/`now` are world seconds. Retained marks never do. */
export function faded(mark, now) {
  if (!mark || mark.hours == null) return false;
  return (Number(now) - Number(mark.placedAt)) >= nat(mark.hours) * 3600;
}

/** Which kind of place a tradition works from: a shaman a lodge, a mage a circle (p.166-167). */
export const kindForTradition = tradition => (/sham/i.test(String(tradition ?? '')) ? 'lodge' : 'circle');

/** The offer's one-line summary. */
export function describe(p) {
  const bits = [KINDS[p.kind], `rating ${nat(p.rating)}`, p.element ? p.element : p.totem || p.forWhat || '', `${p.metres ?? '?'} m`, MATERIALS[p.material]?.label ?? ''].filter(Boolean);
  return bits.join(' · ');
}

/** The rules as one object — the mutation harness swaps a rule on it, and the suite calls through it. */
export const MagicPlaces = { designFor, sizeMeters, tileData, placeOfTile, samePlace, inside, standingIn, occupants, best, asOwned, warnings, signature, faded, kindForTradition };
