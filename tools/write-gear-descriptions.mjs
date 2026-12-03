#!/usr/bin/env node
/**
 * Append what each piece of gear and armour does to its description (armour: notes) in `packs-src/` · TODO NNN.
 * The table is `scripts/data/gear-descriptions.mjs`; owned copies get the same note from the 0.9.2 migration.
 *
 *   node tools/write-gear-descriptions.mjs           edit packs-src, then `npm run packs:build`
 *   node tools/write-gear-descriptions.mjs --check   report only, exit 1 if any note is missing — changes nothing
 *
 * Existing text is kept; the note is appended once. Idempotent.
 */
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSourceDir, writeSourceDir } from './lib/pack-source.mjs';
import { GearDescriptions } from '../scripts/data/gear-descriptions.mjs';

const ROOT  = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');

// The packs this family covers (TODO NNN); other armour packs and embedded copies are left alone.
const PACKS = ['sr3e-sr3-armor', 'sr3e-cc-armor', 'sr3e-sr3-gear', 'sr3e-cc-gear', 'sr3e-mm-gear', 'sr3e-mits-gear', 'sr3e-mat-gear'];
let pending = 0;
for (const pack of PACKS) {
  const dir = join(ROOT, 'packs-src', pack);
  const entries = readSourceDir(dir);
  let changed = 0;
  for (const [key, doc] of entries) {
    if (!/^!items!/.test(key)) continue;
    const delta = GearDescriptions.fillDelta(doc);
    if (!delta) continue;
    pending++;
    if (check) continue;
    for (const [path, v] of Object.entries(delta)) doc.system[path.replace('system.', '')] = v;
    changed++;
  }
  if (!check && changed) {
    const r = writeSourceDir(dir, entries);
    console.log(`  ${pack}: ${changed} item(s), ${r.written} written`);
  }
}
console.log(`${pending} item(s) ${check ? 'to fill' : 'filled'}${!check && pending ? ' — now run: npm run packs:build' : ''}`);
if (check && pending) process.exitCode = 1;
