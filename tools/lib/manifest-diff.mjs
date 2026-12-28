/**
 * What differs between the installed `system.json` and the repo's, a line each. **Pure**, for `tools/sync-install.mjs`.
 *
 * ⚠ The sync check used to print only the version and the pack count, so an installed manifest without the vehicle packs' `itemTypes`
 * read "0.9.1 -> 0.9.1, 84 packs, unchanged" while it was out of date (2026-12-28).
 */
export function manifestDiff(installed, repo) {
  const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  const keys = (x, y) => [...new Set([...Object.keys(x ?? {}), ...Object.keys(y ?? {})])].filter(k => !same(x?.[k], y?.[k]));
  const out = [];
  for (const k of keys(installed, repo)) {
    if (k !== 'packs') { out.push(k); continue; }
    const old = new Map((installed.packs ?? []).map(p => [p.name, p]));
    const fields = new Map();
    for (const p of repo.packs ?? []) {
      if (!old.has(p.name)) continue;   // added and removed packs are reported on their own
      for (const f of keys(old.get(p.name), p)) fields.set(f, [...(fields.get(f) ?? []), p.name]);
    }
    for (const [f, names] of fields) out.push(`packs: ${f} (${names.join(', ')})`);
    if (!fields.size) out.push('packs: added, removed or in another order');
  }
  return out;
}
