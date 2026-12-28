/** The sync check names what differs in the installed manifest: `tools/lib/manifest-diff.mjs`. */
import { readFileSync } from 'node:fs';
const { manifestDiff } = await import('../tools/lib/manifest-diff.mjs');

export const name = 'manifest-diff';

export async function run(t) {
  const base = { version: '1', packs: [{ name: 'a', type: 'Item' }, { name: 'b', type: 'Item' }] };
  t.eq('the same manifest: nothing', manifestDiff(base, structuredClone(base)), []);
  const typed = structuredClone(base); typed.packs[1].flags = { itemTypes: ['vehiclemod'] };
  t.eq('a pack field the version and the pack count cannot show', manifestDiff(base, typed), ['packs: flags (b)']);
  t.eq('a top-level field', manifestDiff(base, { ...base, styles: ['x.css'] }), ['styles']);
  t.eq('packs added or reordered', manifestDiff(base, { ...base, packs: [...base.packs].reverse() }), ['packs: added, removed or in another order']);
  const src = readFileSync(new URL('../tools/sync-install.mjs', import.meta.url), 'utf8');
  t.ok('the sync tool prints it', /manifestDiff\(a, b\)/.test(src) && !/, unchanged`/.test(src));
}
