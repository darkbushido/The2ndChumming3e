#!/usr/bin/env node
/**
 * Append what each cyberware, bioware, drug and medical item does — at the table and in this system — to its description in
 * `packs-src/` · TODO NNN. The rules are `WareDescriptions` in `scripts/data/ware-descriptions.mjs`; owned copies get the same
 * note from the 0.9.2 migration. The ten ware Item packs below, only. Embedded copies (archetypes — builder output — and contacts) get the note from the migration, not here.
 *
 *   node tools/fill-ware-descriptions.mjs           edit packs-src, then `npm run packs:build`
 *   node tools/fill-ware-descriptions.mjs --check   report only, exit 1 if any note is missing or stale — changes nothing
 *
 * The existing text is kept above the note; a stale note is replaced. Idempotent.
 */
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdirSync } from 'node:fs';
import { readSourceDir, writeSourceDir } from './lib/pack-source.mjs';
import { WareDescriptions } from '../scripts/data/ware-descriptions.mjs';

const ROOT  = join(dirname(fileURLToPath(import.meta.url)), '..');
const WARE_PACKS = ['sr3e-sr3-cyberware', 'sr3e-mm-cyberware', 'sr3e-tss-cyberware', 'sr3e-mm-bioware', 'sr3e-sota-bioware',
  'sr3e-sr3-drugs', 'sr3e-mm-drugs', 'sr3e-tal-drugs', 'sr3e-sr3-medical', 'sr3e-mm-medical'];
const check = process.argv.includes('--check');

let pending = 0;
for (const pack of readdirSync(join(ROOT, 'packs-src'))) {
  const dir = join(ROOT, 'packs-src', pack);
  const entries = readSourceDir(dir);
  let changed = 0;
  for (const [key, doc] of entries) {
    if (!(key.startsWith('!items!') && WARE_PACKS.includes(pack))) continue;
    // A medical item or a drug keeps its note in `notes` (its model has no `description`, so text there is dropped in Foundry):
    // any text an older run left in `description` moves across, and the dead key goes.
    const field = WareDescriptions.fieldOf(doc);
    const stray = field !== 'description' && 'description' in (doc.system ?? {});
    const carried = stray ? String(doc.system.description ?? '').replace(/<div class="sr3e-ware-note">[\s\S]*?<\/div>/, '').trim() : '';
    const before = String(doc?.system?.[field] ?? '');
    const after = WareDescriptions.withNote(doc, [before, carried].filter(Boolean).join('\n'));
    if (after === before && !stray) continue;
    pending++;
    console.log(`${check ? '·' : '✓'} ${pack}: ${doc.name}`);
    if (check) continue;
    doc.system[field] = after;
    if (stray) delete doc.system.description;
    changed++;
  }
  if (!check && changed) {
    const r = writeSourceDir(dir, entries);
    console.log(`  ${pack}: ${r.written} written, ${r.removed} removed`);
  }
}
console.log(`${pending} item(s) ${check ? 'to fill' : 'filled'}${!check && pending ? ' — now run: npm run packs:build' : ''}`);
if (check && pending) process.exitCode = 1;
