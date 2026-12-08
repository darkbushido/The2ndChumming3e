#!/usr/bin/env node
/**
 * Fill each weapon mod's `system.mount` from the book's Mount column (the description's "Mount:" line) in `packs-src/` · TODO 259
 *
 *   node tools/fill-mod-mounts.mjs           edit packs-src, then `npm run packs:build` (Foundry CLOSED)
 *   node tools/fill-mod-mounts.mjs --check   report only, exit 1 if anything is left to fill
 *
 * Blanks only (`ItemMods.mountFill`), every Item and Actor pack, embedded items and mods installed in a gun included. Owned
 * copies need no migration: a blank `mount` reads the same "Mount:" line (`ItemMods.mountsOf`).
 */
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdirSync } from 'node:fs';
import { readSourceDir, writeSourceDir } from './lib/pack-source.mjs';
import { ItemMods } from '../scripts/data/item-mods.mjs';

const ROOT  = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');

/** Fill `doc` and the mods installed inside it; returns the names filled. */
const fill = (doc, depth = 0) => {
  const out = [];
  const m = ItemMods.mountFill(doc);
  if (m) { if (!check) doc.system.mount = m; out.push(`${doc.name} → ${m}`); }
  if (depth < ItemMods.MAX_DEPTH) for (const inner of ItemMods.installed(doc)) out.push(...fill(inner, depth + 1));
  return out;
};

let pending = 0;
for (const pack of readdirSync(join(ROOT, 'packs-src'))) {
  const dir = join(ROOT, 'packs-src', pack);
  const entries = readSourceDir(dir);
  let changed = 0;
  for (const [key, doc] of entries) {
    if (!/^!(items|actors\.items)!/.test(key)) continue;
    const done = fill(doc);
    if (!done.length) continue;
    pending += done.length;
    for (const d of done) console.log(`${check ? '·' : '✓'} ${pack}: ${d}`);
    changed++;
  }
  if (!check && changed) writeSourceDir(dir, entries);
}
console.log(`${pending} mount${pending === 1 ? '' : 's'} ${check ? 'to fill' : 'filled'}.`);
if (check && pending) process.exit(1);
