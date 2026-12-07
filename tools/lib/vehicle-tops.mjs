/**
 * Every vehicle top view against the footprint its token takes · TODO 356. Tokens are to scale (TODO 297) and the texture is
 * fitted `contain` (Foundry's token default; the packs set no other), so a picture of the wrong shape draws a vehicle shorter
 * or narrower than its token. Read by `tests/vehicle-top-aspect.test.mjs` and `tools/vehicle-top-report.mjs`.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VEHICLE_ART } from '../../scripts/data/vehicle-art-map.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const ART = join(ROOT, 'styles/textures/vehicles/models');
export const TOLERANCE = 0.1;

/** Canvas [width, height] from a WebP header: extended (VP8X), lossless (VP8L) or lossy (VP8). */
export function webpSize(buf) {
  const kind = buf.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [buf.readUIntLE(24, 3) + 1, buf.readUIntLE(27, 3) + 1];
  if (kind === 'VP8L') { const bits = buf.readUInt32LE(21); return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1]; }
  if (kind === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
  throw new Error(`not a WebP: ${kind}`);
}

/** Top-view file name → the names of the pack vehicles whose token wears it. */
function wearers() {
  const out = new Map();
  const src = join(ROOT, 'packs-src');
  for (const pack of readdirSync(src, { withFileTypes: true }).filter(d => d.isDirectory())) {
    for (const file of readdirSync(join(src, pack.name)).filter(f => f.endsWith('.json'))) {
      const { doc } = JSON.parse(readFileSync(join(src, pack.name, file), 'utf8'));
      const top = doc?.prototypeToken?.texture?.src?.match(/vehicles\/models\/([^/]+-top\.webp)$/)?.[1];
      if (top) out.set(top, [...(out.get(top) ?? []), doc.name]);
    }
  }
  return out;
}

/** Is `aspect` (width ÷ height) within tolerance of the footprint's? */
export const fits = (aspect, [w, l]) => Math.abs(aspect / (w / l) - 1) <= TOLERANCE;

export function vehicleTops() {
  const shapes = JSON.parse(readFileSync(join(ROOT, 'tools/data/vehicle-top-shapes.json'), 'utf8'));
  const names = wearers();
  return readdirSync(ART).filter(f => f.endsWith('-top.webp')).sort().map(file => {
    const buf = readFileSync(join(ART, file));
    const worn = names.get(file) ?? [];
    const footprints = [...new Map(worn.map(n => VEHICLE_ART[n]).filter(Boolean).map(([, w, l]) => [`${w}x${l}`, [w, l]])).values()];
    const shape = shapes[file];
    return {
      file, slug: file.replace(/-top\.webp$/, ''), names: worn, footprints, canvas: webpSize(buf),
      drawn: shape?.drawn ?? null, measured: shape?.sha1 === createHash('sha1').update(buf).digest('hex'),
    };
  });
}

/** True when both the canvas and what is drawn on it have every footprint's shape. */
export const toScale = v => v.footprints.every(fp => fits(v.canvas[0] / v.canvas[1], fp) && v.drawn && fits(v.drawn[0] / v.drawn[1], fp));
