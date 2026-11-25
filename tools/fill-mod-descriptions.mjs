#!/usr/bin/env node
/**
 * Append what each weapon accessory and vehicle mod does — at the table and in this system — to its description in
 * `packs-src/` · TODO 320. The table is `MOD_DESCRIPTIONS` in `scripts/data/mod-descriptions.mjs`; owned copies get the
 * same note from the 0.9.2 migration. Every Item and Actor pack, embedded items included.
 *
 *   node tools/fill-mod-descriptions.mjs           edit packs-src, then `npm run packs:build`
 *   node tools/fill-mod-descriptions.mjs --check   report only, exit 1 if any note is missing or stale — changes nothing
 *
 * The existing text is kept (the "Mount:" line is read by `ItemMods.mountsOf`); a stale note is replaced. Idempotent.
 */
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdirSync } from 'node:fs';
import { readSourceDir, writeSourceDir } from './lib/pack-source.mjs';
import { ModDescriptions } from '../scripts/data/mod-descriptions.mjs';

const ROOT  = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');

let pending = 0;
for (const pack of readdirSync(join(ROOT, 'packs-src'))) {
  const dir = join(ROOT, 'packs-src', pack);
  const entries = readSourceDir(dir);
  let changed = 0;
  for (const [key, doc] of entries) {
    if (!/^!(items|actors\.items)!/.test(key)) continue;
    const before = String(doc?.system?.description ?? '');
    const after = ModDescriptions.withNote(doc, before);
    if (after === before) continue;
    pending++;
    console.log(`${check ? '·' : '✓'} ${pack}: ${doc.name}`);
    if (check) continue;
    doc.system.description = after;
    changed++;
  }
  if (!check && changed) {
    const r = writeSourceDir(dir, entries);
    console.log(`  ${pack}: ${r.written} written, ${r.removed} removed`);
  }
}
console.log(`${pending} item(s) ${check ? 'to fill' : 'filled'}${!check && pending ? ' — now run: npm run packs:build' : ''}`);
if (check && pending) process.exitCode = 1;
