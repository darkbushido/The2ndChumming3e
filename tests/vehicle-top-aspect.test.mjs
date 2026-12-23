/**
 * A vehicle's top view is the shape of its footprint · TODO 356. The token is to scale (TODO 297) and fits its picture
 * `contain`, so a stubby drawing shows a 7 m truck at about 3 m. Never fix one by changing the footprint or stretching it.
 *
 * A new or replaced picture: `python tools/measure-vehicle-tops.py`, then take its name off the list below.
 * `node tools/vehicle-top-report.mjs` prints the shape each one should be.
 */
import { readFileSync } from 'node:fs';
import { vehicleTops, toScale, fits, webpSize } from '../tools/lib/vehicle-tops.mjs';

export const name = 'vehicle-top-aspect';

/** The only exemptions: drawings of the wrong shape, waiting for a re-render, as `{ reason, slugs }`. Empty since TODO 356
 *  was finished; the list only shrinks. */
const AWAITING_RERENDER = [];

export async function run(t) {
  const tops = vehicleTops();
  const exempt = new Set(AWAITING_RERENDER.flatMap(g => g.slugs));

  t.eq('every top view is worn by a pack vehicle with one footprint', tops.filter(v => v.footprints.length !== 1).map(v => v.slug), []);
  t.eq('every top view has been measured since it last changed (run tools/measure-vehicle-tops.py)',
    tops.filter(v => !v.measured).map(v => v.slug), []);
  t.eq('every top view is within 10% of its footprint, canvas and drawing, or listed for a re-render',
    tops.filter(v => !toScale(v) && !exempt.has(v.slug)).map(v => v.slug), []);
  t.eq('nothing listed for a re-render already fits (take it off the list)',
    tops.filter(v => toScale(v) && exempt.has(v.slug)).map(v => v.slug), []);
  // Seen in the simulated play, 2026-12-23: the re-render drew most fronts up, so vehicles drove backwards.
  const shapes = JSON.parse(readFileSync(new URL('../tools/data/vehicle-top-shapes.json', import.meta.url), 'utf8'));
  t.eq('somebody looked at every top view: its front points down, Foundry\'s rotation 0 (measure-vehicle-tops.py --fronts-south)',
    Object.entries(shapes).filter(([, v]) => v.front !== 'south').map(([k]) => k), []);
  const slugs = new Set(tops.map(v => v.slug));
  t.eq('nothing listed for a re-render is missing', [...exempt].filter(s => !slugs.has(s)), []);

  t.is('10% off passes', fits(0.549, [1, 2]), true);
  t.is('more than 10% off fails', fits(0.56, [1, 2]), false);
  const head = (kind, fill) => { const b = Buffer.alloc(30); b.write(kind, 12, 'latin1'); fill(b); return webpSize(b); };
  t.eq('reads an extended WebP size', head('VP8X', b => { b.writeUIntLE(183, 24, 3); b.writeUIntLE(250, 27, 3); }), [184, 251]);
  t.eq('reads a lossless WebP size', head('VP8L', b => b.writeUInt32LE(183 + 250 * 16384, 21)), [184, 251]);
  t.eq('reads a lossy WebP size', head('VP8 ', b => { b.writeUInt16LE(184, 26); b.writeUInt16LE(251, 28); }), [184, 251]);
}
