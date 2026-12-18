/**
 * Magic-circle and lodge art — TODO 311. Six top-down floor designs drawn in SVG, each in a mundane and an astral
 * version. The picture is WHITE on nothing, so a tile's `texture.tint` is the material (chalk, brass, ochre, stone,
 * marble); the astral version is the same drawing with a violet glow and a halo. Original drawings — no traced or
 * downloaded art. Pure: strings in, strings out. The files in `styles/magic-places/` are build output of
 * `tools/build-circle-art.mjs`; `tests/magic-places.test.mjs` fails when one drifts.
 */
const R = n => Math.round(n * 100) / 100;
const polar = (r, deg) => [R(100 + r * Math.cos((deg - 90) * Math.PI / 180)), R(100 + r * Math.sin((deg - 90) * Math.PI / 180))];
const pts = list => list.map(p => p.join(',')).join(' ');
const ring = (r, w = 2) => `<circle cx="100" cy="100" r="${r}" fill="none" stroke-width="${w}"/>`;
const poly = (r, n, rot = 0) => `<polygon points="${pts(Array.from({ length: n }, (_, i) => polar(r, rot + i * 360 / n)))}" fill="none" stroke-width="2"/>`;
const ticks = (r1, r2, n, w = 2) => Array.from({ length: n }, (_, i) => { const a = polar(r1, i * 360 / n), b = polar(r2, i * 360 / n); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke-width="${w}"/>`; }).join('');
const dots = (r, n, size, rot = 0) => Array.from({ length: n }, (_, i) => { const p = polar(r, rot + i * 360 / n); return `<circle cx="${p[0]}" cy="${p[1]}" r="${size}" fill="currentColor" stroke="none"/>`; }).join('');

/** One key of the Greek meander, drawn at the top of the ring and turned round it with `rotate`. */
const KEY = 'M-5,-92 h10 v8 h-6 v-4 h2 v2 h2 v-6 h-8 z';
const meanderBand = n => Array.from({ length: n }, (_, i) => `<path d="${KEY}" transform="translate(100,100) rotate(${R(i * 360 / n)})" fill="none" stroke-width="1.5"/>`).join('');

/** The design list: key, display label, what it is for, and its inner drawing (the shared outer rings are added round it). */
export const ART = {
  fire: { label: 'Fire circle', inner: () => poly(60, 3) + poly(60, 3, 180).replace('stroke-width="2"', 'stroke-width="1"') + ring(26, 2) + ticks(64, 80, 24, 2) + `<path d="M100,84 q-10,12 0,22 q10,-10 0,-22 z" fill="none" stroke-width="2"/>` },
  water: { label: 'Water circle', inner: () => poly(60, 3, 180) + ring(36, 1.5) + [78, 92, 106, 120].map(y => `<path d="M72,${y - 6} q7,-9 14,0 t14,0 t14,0 t14,0" fill="none" stroke-width="2"/>`).join('') + ticks(64, 80, 12, 2) },
  air:   { label: 'Air circle', inner: () => poly(60, 3) + `<line x1="78" y1="110" x2="122" y2="110" stroke-width="2"/>` + ring(30, 1.5) + [0, 120, 240].map(a => { const p = polar(70, a), q = polar(80, a + 28); return `<path d="M${p[0]},${p[1]} q8,-14 ${R(q[0] - p[0])},${R(q[1] - p[1])}" fill="none" stroke-width="2"/>`; }).join('') },
  earth: { label: 'Earth circle', inner: () => poly(60, 3, 180) + `<line x1="78" y1="90" x2="122" y2="90" stroke-width="2"/>` + `<rect x="66" y="66" width="68" height="68" fill="none" stroke-width="2"/>` + `<line x1="100" y1="60" x2="100" y2="140" stroke-width="1.5"/><line x1="60" y1="100" x2="140" y2="100" stroke-width="1.5"/>` },
  meander: { label: 'Meander circle', inner: () => meanderBand(24) + ring(74, 1.5) + poly(56, 5) + poly(56, 5, 36) + ring(18, 2) + dots(66, 5, 3, 0) },
  lodge: { label: 'Lodge ring', inner: () => dots(80, 8, 7, 22.5) + ring(70, 1.5) + `<line x1="100" y1="34" x2="100" y2="166" stroke-width="2"/><line x1="34" y1="100" x2="166" y2="100" stroke-width="2"/>` + ring(24, 2) + ticks(26, 40, 16, 2) + [45, 135, 225, 315].map(a => { const p = polar(52, a), q = polar(64, a); return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke-width="3"/>`; }).join('') },
};
export const DESIGN_KEYS = Object.keys(ART);

/** The whole SVG for a design on a plane ('mundane' | 'astral'). */
export function circleSvg(design, plane = 'mundane') {
  const d = ART[design];
  if (!d) throw new Error(`unknown magic-place design '${design}'`);
  const astral = plane === 'astral';
  const ink = astral ? '#c9a8ff' : '#ffffff';
  const defs = astral ? `<defs><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><radialGradient id="halo"><stop offset="60%" stop-color="#7a4cff" stop-opacity="0"/><stop offset="100%" stop-color="#7a4cff" stop-opacity="0.45"/></radialGradient></defs>` : '';
  const halo = astral ? `<circle cx="100" cy="100" r="99" fill="url(#halo)" stroke="none"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="${d.label}, ${plane}">\n`
    + `${defs}${halo}<g fill="none" stroke="${ink}" color="${ink}" stroke-linecap="round" stroke-linejoin="round"${astral ? ' filter="url(#glow)"' : ''}>`
    + `${ring(96, 3)}${ring(90, 1.5)}${d.inner()}</g>\n</svg>\n`;
}
