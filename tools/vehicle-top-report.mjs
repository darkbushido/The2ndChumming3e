#!/usr/bin/env node
/**
 * List the vehicle top views that are not the shape of their footprint · TODO 356. Changes nothing.
 *
 *   node tools/vehicle-top-report.mjs      markdown table, with the size to render each one at
 */
import { vehicleTops, toScale } from './lib/vehicle-tops.mjs';

const all = vehicleTops();
const bad = all.filter(v => !toScale(v));
console.log(`${bad.length} of ${all.length} top views are more than 10% off their footprint.\n`);
console.log('| Top view | Footprint m (w × l) | Wanted w/l | Drawn px | Drawn w/l | Drawn length inside the token |');
console.log('|---|---|---|---|---|---|');
for (const v of bad) {
  const [w, l] = v.footprints[0];
  const [dw, dh] = v.drawn;
  const scale = Math.min(w / v.canvas[0], l / v.canvas[1]);   // `contain`: metres per picture pixel
  console.log(`| ${v.slug} | ${w} × ${l} | ${(w / l).toFixed(2)} | ${dw} × ${dh} | ${(dw / dh).toFixed(2)} | ${(dh * scale).toFixed(1)} of ${l} m |`);
}
