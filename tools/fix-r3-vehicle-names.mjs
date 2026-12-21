#!/usr/bin/env node
/**
 * Give the Rigger 3 vehicles and drones their printed names and chassis types in `packs-src/` · TODO 240.
 * The table is `scripts/data/pack-corrections-0-10-0.mjs` (also what the 0.10.0 world migration reads).
 *
 *   node tools/fix-r3-vehicle-names.mjs           edit packs-src, then: node tools/fill-vehicle-matrix-descriptions.mjs
 *                                                 and: npm run packs:build
 *   node tools/fix-r3-vehicle-names.mjs --check   report only, exit 1 if anything is left to fix
 *
 * Idempotent. A rename changes the file name (`writeSourceDir`); `_id`s and keys never change.
 */
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSourceDir, writeSourceDir } from './lib/pack-source.mjs';
import { PackFixes0100 } from '../scripts/data/pack-corrections-0-10-0.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
let pending = 0;
for (const pack of ['sr3e-r3-vehicles', 'sr3e-r3-drones']) {
  const dir = join(ROOT, 'packs-src', pack);
  const entries = readSourceDir(dir);
  let changed = 0;
  for (const [key, doc] of entries) {
    if (!key.startsWith('!actors!')) continue;
    const delta = PackFixes0100.fixActor(doc);
    if (!delta) continue;
    pending++;
    console.log(`${check ? '·' : '✓'} ${pack}: ${doc.name} -> ${delta.name ?? doc.name}${delta['system.vehicleType'] ? ` (${doc.system.vehicleType} -> ${delta['system.vehicleType']})` : ''}`);
    if (check) continue;
    if (delta.name) doc.name = delta.name;
    if (delta['system.vehicleType']) doc.system.vehicleType = delta['system.vehicleType'];
    changed++;
  }
  if (!check && changed) {
    const r = writeSourceDir(dir, entries);
    console.log(`  ${pack}: ${r.written} written, ${r.removed} removed`);
  }
}
console.log(`${pending} document(s) ${check ? 'to fix' : 'fixed'}`);
if (check && pending) process.exitCode = 1;
