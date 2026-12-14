#!/usr/bin/env node
/**
 * The Little Black Book contacts' cyberware grade, corrected against the book · TODO 294.
 *
 *   node tools/fix-johnson-grades.mjs           correct packs-src, then run: npm run packs:build
 *   node tools/fix-johnson-grades.mjs --check   exit 1 if anything would change — changes nothing
 *
 * The rule is `JohnsonGrades` (`scripts/data/johnson-grades.mjs`, shared with the 0.10.0 migration): an implant
 * changes only while it holds exactly what the old pack shipped, so a re-run is a no-op.
 *
 * ⚠ Reads and writes `packs-src/` only (never a LevelDB).
 */
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readSourceDir, writeSourceDir } from './lib/pack-source.mjs';
import { JohnsonGrades } from '../scripts/data/johnson-grades.mjs';
import { CONTACTS_PACK } from '../scripts/data/johnson-gear-fixes.mjs';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', 'packs-src', CONTACTS_PACK);
const CHECK = process.argv.includes('--check');

const entries = readSourceDir(SRC);
const actors = [...entries].filter(([k]) => k.startsWith('!actors!')).map(([, d]) => d);
let changed = 0;

for (const a of actors) {
  const source = { compendiumSource: `Compendium.The2ndChumming3e.${CONTACTS_PACK}.Actor.${a._id}` };
  const items = (a.items ?? []).map(id => entries.get(`!actors.items!${a._id}.${id}`)).filter(Boolean);
  for (const update of JohnsonGrades.plan(JohnsonGrades.entryFor({ ...a, _stats: source }), items)) {
    const doc = entries.get(`!actors.items!${a._id}.${update._id}`);
    for (const [path, value] of Object.entries(update)) {
      if (path !== '_id') doc.system[path.slice('system.'.length)] = value;
    }
    console.log(`  ${a.name.padEnd(32)} ${doc.name}: ${doc.system.grade}, ${doc.system.essenceCost} Ess, ${doc.system.cost}¥`);
    changed++;
  }
}

if (!CHECK && changed) writeSourceDir(SRC, entries);
console.log(`\n${CHECK ? 'Would change' : 'Changed'}: ${changed} implants`);
if (CHECK && changed) process.exit(1);
