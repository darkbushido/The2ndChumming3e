#!/usr/bin/env node
/**
 * Write every pack weapon / projectile / round / vehicle weapon's description from `scripts/data/weapon-descriptions.mjs`
 * (0.9.2, TODO NNN). Fills only a BLANK description — the same guard the world migration uses. Idempotent.
 *
 *   node tools/write-weapon-descriptions.mjs           edit packs-src, then `npm run packs:build`
 *   node tools/write-weapon-descriptions.mjs --check   report only, exit 1 if any is missing
 */
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSourceDir, writeSourceDir } from './lib/pack-source.mjs';
import { WeaponDescriptions } from '../scripts/data/weapon-descriptions.mjs';

export const PACKS = [
  'sr3e-sr3-firearms', 'sr3e-cc-firearms', 'sr3e-tss-firearms', 'sr3e-sota2-firearms',
  'sr3e-sr3-melee', 'sr3e-cc-melee', 'sr3e-mm-melee',
  'sr3e-sr3-projectiles', 'sr3e-cc-projectiles',
  'sr3e-sr3-ammunition', 'sr3e-cc-ammunition', 'sr3e-mm-ammunition',
  'sr3e-r3-vehicle-weapons', 'sr3e-twl-vehicle-weapons',
];
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');

let pending = 0;
for (const pack of PACKS) {
  const dir = join(ROOT, 'packs-src', pack);
  const entries = readSourceDir(dir);
  let changed = 0;
  for (const [key, doc] of entries) {
    if (!/^!items!/.test(key)) continue;
    const delta = WeaponDescriptions.fixItem(doc);
    if (!delta) continue;
    pending++;
    if (check) { console.log(`· ${pack}: ${doc.name}`); continue; }
    doc.system.description = delta['system.description'];
    changed++;
  }
  if (!check && changed) {
    const r = writeSourceDir(dir, entries);
    console.log(`✓ ${pack}: ${changed} described (${r.written} written)`);
  }
}
console.log(`${pending} item(s) ${check ? 'to fill' : 'filled'}${!check && pending ? ' — now run: npm run packs:build' : ''}`);
if (check && pending) process.exitCode = 1;
