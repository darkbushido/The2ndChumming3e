#!/usr/bin/env node
/**
 * Build the Edges and Flaws compendia — TODO 432.
 *
 *   sr3e-comp-edges-flaws   the Shadowrun Companion's Edges and Flaws (SRComp pp.15-31)        book `comp`
 *   sr3e-cc-edges-flaws     the Cannon Companion's Ambidexterity Edge (CC pp.96-97)            book `cc`
 *
 * Generated from `scripts/data/edges-flaws-catalog.mjs`, the one list the sheet, the rules and the packs all read, so a pack can
 * never disagree with the catalogue (`tests/edges-flaws.test.mjs` checks it). Every description is our own paraphrase with its
 * printed page. Ids are DERIVED from the key (the repo rule: re-runs reuse keys). Run, then `npm run packs:build`.
 * ⚠ Never `packs:install` from here.
 *
 *   node tools/build-edges-flaws.mjs
 */
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rmSync } from 'node:fs';
import { writeSourceDir } from './lib/pack-source.mjs';
import { EdgesFlaws } from '../scripts/data/edges-flaws.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const PACKS = Object.freeze({ comp: 'sr3e-comp-edges-flaws', cc: 'sr3e-cc-edges-flaws' });

/** Stable 16-hex ids from a string (the same derivation as tools/build-gm-sixth-world.mjs). */
export function idFor(text) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    h1 = Math.imul(h1 ^ text.charCodeAt(i), 16777619) >>> 0;
    h2 = Math.imul(h2 + text.charCodeAt(i), 2246822519) >>> 0;
  }
  return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).slice(0, 16);
}

/** One pack's entries (key → document), for the catalogue entries of `book`. */
export function entries(book) {
  const out = new Map();
  for (const e of EdgesFlaws.CATALOG.filter(x => x.book === book)) {
    const id = idFor(`${PACKS[book]}:${e.key}`);
    const { name, type, img, system } = EdgesFlaws.itemData(e);
    out.set(`!items!${id}`, { _id: id, name, type, img, effects: [], folder: null,
      flags: { The2ndChumming3e: { generatedBy: 'build-edges-flaws' } }, system });
  }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const [book, pack] of Object.entries(PACKS)) {
    const dir = join(ROOT, 'packs-src', pack);
    rmSync(dir, { recursive: true, force: true });
    const e = entries(book);
    writeSourceDir(dir, e);
    console.log(`wrote ${dir} (${e.size} entries)`);
  }
}
