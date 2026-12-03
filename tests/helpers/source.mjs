/**
 * Read a repo file for a source-level check — with a SOURCE mutant applied when the mutation
 * harness set one (`tests/run.mjs`, a `source: { file, to, from }` entry in `tests/mutants.mjs`).
 * The mutant puts the shipped bug (`from`) back where the fix (`to`) now stands; a file the
 * mutant doesn't name, or a `to` that is no longer there, comes back untouched — and the
 * mutant then survives, which is the signal that the check or the fix moved.
 */
import { readFileSync } from 'node:fs';

export function readSource(rel) {
  const text = readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8');
  const m = globalThis.__SR3E_SOURCE_MUTANT;
  return m && m.file === rel ? text.split(m.to).join(m.from) : text;
}
