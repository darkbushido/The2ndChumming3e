/**
 * The rules-check ledger's `not-implemented` search may skip generated prose · TODO 121 (0.9.2).
 *
 * The 0.9.2 item descriptions name features in words ("By hand: the GM resolves it as black IC"), so a search
 * proving "the code has no such behaviour" started matching the description modules. `search.except` skips files
 * by path — and the report must PRINT the exclusion, so it is never hidden from the maintainer.
 */
import { readFileSync } from 'node:fs';

export const name = 'rules-ledger-except';

export async function run(t) {
  const src = readFileSync(new URL('../tools/rules-ledger.mjs', import.meta.url), 'utf8');
  t.ok('the search builds a skip regex from search.except', /s\.except \? new RegExp\(s\.except\)/.test(src));
  t.ok('skipped files are filtered out before the pattern runs', /filter\(p => !\(skip && skip\.test\(/.test(src));
  t.ok('the report prints the exclusion next to the pattern', /s\.except \? ' \(skipping files matching `' \+ s\.except/.test(src));

  // Every exclusion in the 0.9.2 ledger names generated prose modules only — never a whole folder.
  const l = JSON.parse(readFileSync(new URL('../audit/rules-ledger-0.9.2.json', import.meta.url), 'utf8'));
  const ex = [...new Set(l.entries.flatMap(e => (e.search ?? []).map(s => s.except).filter(Boolean)))];
  const prose = /^\^scripts\/data\/\(.*-descriptions.*\)\\\.mjs\$$/;
  t.eq('every except is anchored to the scripts/data description modules', ex.filter(x => !prose.test(x)), []);
}
