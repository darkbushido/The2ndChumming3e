#!/usr/bin/env node
/**
 * Write the magic-circle and lodge SVGs — TODO 311.
 *   node tools/build-circle-art.mjs           write styles/magic-places/<design>-<plane>.svg
 *   node tools/build-circle-art.mjs --check   exit 1 if a file would change — changes nothing
 * ⚠ Build output: change a drawing in scripts/data/magic-circle-art.mjs and re-run; never hand-edit a file.
 */
import fs from 'node:fs';
import { circleSvg, DESIGN_KEYS } from '../scripts/data/magic-circle-art.mjs';

const dir = new URL('../styles/magic-places/', import.meta.url);
const check = process.argv.includes('--check');
let drift = 0;
if (!check) fs.mkdirSync(dir, { recursive: true });
for (const d of DESIGN_KEYS) for (const plane of ['mundane', 'astral']) {
  const file = new URL(`${d}-${plane}.svg`, dir), want = circleSvg(d, plane);
  const have = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (have !== want) { drift++; if (!check) fs.writeFileSync(file, want, { encoding: 'utf8' }); }
}
console.log(check ? (drift ? `${drift} file(s) out of date` : 'magic-place art is current') : `wrote ${drift} file(s)`);
process.exit(check && drift ? 1 : 0);
