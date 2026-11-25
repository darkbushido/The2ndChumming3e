#!/usr/bin/env node
/**
 * Append what each vehicle, drone, cyberdeck, program, agent, IC and host is — at the table and in this system — to its
 * free-text field in `packs-src/` · TODO NNN. The rules are `scripts/data/vehicle-matrix-descriptions.mjs`; owned copies get
 * the same note from the 0.9.2 migration. Vehicles, agents, IC, hosts and cyberdecks use `system.notes` (they have no
 * `description` field); programs use `system.description`.
 *
 *   node tools/fill-vehicle-matrix-descriptions.mjs           edit packs-src, then `npm run packs:build`
 *   node tools/fill-vehicle-matrix-descriptions.mjs --check   report only, exit 1 if any note is missing or stale
 *
 * The existing text is kept; a stale note is replaced. Idempotent. Foundry must be closed to build the packs.
 */
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdirSync } from 'node:fs';
import { readSourceDir, writeSourceDir } from './lib/pack-source.mjs';
import { VmDescriptions, PACKS } from '../scripts/data/vehicle-matrix-descriptions.mjs';

const ROOT  = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const have = new Set(readdirSync(join(ROOT, 'packs-src')));

let pending = 0;
for (const pack of PACKS) {
  if (!have.has(pack)) { console.log(`! ${pack}: not in packs-src`); continue; }
  const dir = join(ROOT, 'packs-src', pack);
  const entries = readSourceDir(dir);
  let changed = 0;
  for (const [key, doc] of entries) {
    if (!/^!(items|actors)!/.test(key) || !VmDescriptions.covers(doc)) continue;
    const field = VmDescriptions.fieldOf(doc);
    const before = String(doc?.system?.[field] ?? '');
    const after = VmDescriptions.withNote(doc, before);
    if (after === before) continue;
    pending++;
    console.log(`${check ? '·' : '✓'} ${pack}: ${doc.name}`);
    if (check) continue;
    doc.system[field] = after;
    changed++;
  }
  if (!check && changed) {
    const r = writeSourceDir(dir, entries);
    console.log(`  ${pack}: ${r.written} written, ${r.removed} removed`);
  }
}
console.log(`${pending} document(s) ${check ? 'to fill' : 'filled'}${!check && pending ? ' — now run: npm run packs:build' : ''}`);
if (check && pending) process.exitCode = 1;
