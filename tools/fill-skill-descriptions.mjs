/** Writes `SkillDescriptions` into `packs-src/sr3e-skills` (TODO 377). Then `npm run packs:build`. Re-runnable. */
import fs from 'node:fs';
import { SkillDescriptions } from '../scripts/data/skill-descriptions.mjs';

const dir = new URL('../packs-src/sr3e-skills/', import.meta.url);
let n = 0, missing = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
  const url = new URL(f, dir), before = fs.readFileSync(url, 'utf8'), rec = JSON.parse(before);
  const s = rec.doc.system;
  const text = SkillDescriptions.for({ name: s.skillName || rec.doc.name, category: s.category, skillType: s.skillType });
  if (!text) { missing.push(rec.doc.name); continue; }
  s.description = text;
  const after = JSON.stringify(rec, null, 2) + (before.endsWith('\n') ? '\n' : '');
  if (after !== before) { fs.writeFileSync(url, after); n++; }
}
console.log(`${n} written; missing: ${missing.join(', ') || 'none'}`);
