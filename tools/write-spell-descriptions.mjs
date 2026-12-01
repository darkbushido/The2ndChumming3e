/**
 * Write every pack spell's description from `scripts/data/spell-descriptions.mjs` (0.9.2).
 * Replaces only a shipped description (blank or an old curator note, which the new text keeps) —
 * the same guard the world migration uses. Idempotent. `node tools/write-spell-descriptions.mjs`
 */
import fs from 'node:fs';
import path from 'node:path';
import { SpellDescriptions } from '../scripts/data/spell-descriptions.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
let changed = 0;
for (const pack of ['sr3e-sr3-spells', 'sr3e-mits-spells', 'sr3e-tss-spells', 'sr3e-twl-spells', 'sr3e-sota2-spells']) {
  const dir = path.join(root, 'packs-src', pack);
  for (const f of fs.readdirSync(dir).filter(n => n.endsWith('.json'))) {
    const file = path.join(dir, f);
    const raw = fs.readFileSync(file, 'utf8');
    const rec = JSON.parse(raw);
    const delta = SpellDescriptions.fixItem(rec.doc);
    if (!delta) continue;
    rec.doc.system.description = delta['system.description'];
    fs.writeFileSync(file, JSON.stringify(rec, null, 2) + (raw.endsWith('\n') ? '\n' : ''));
    changed++;
  }
}
console.log(`spell descriptions written: ${changed}`);
