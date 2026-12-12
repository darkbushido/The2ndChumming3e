/**
 * TODO 345 — a world made before 0.9.1 keeps the Characters pack in its own old folder; the 0.10.0 migration moves it into
 * Reference → Characters and drops the empty Example/Sample Characters folders.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CharacterFolders as F, PACK } from '../scripts/data/character-folders.mjs';

export const name = 'character-folders';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const f = (id, name, parentId = null, packs = 0, children = 0) => ({ id, name, parentId, packs, children });
// test-shadowrun as the walk found it (2026-12-03): the pack in Sample Characters, Example Characters empty, no Characters.
const OLD_WORLD = [f('ref', 'Reference', null, 0, 5), f('sam', 'Sample Characters', 'ref'), f('ex', 'Example Characters', 'ref'),
  f('sk', 'Skills', 'ref', 1)];

export async function run(t) {
  const p = F.plan({ current: 'sam', folders: OLD_WORLD });
  t.eq('the old world: Characters is made under Reference', p.create, { name: 'Characters', parentId: 'ref' });
  t.is('…and the pack moves into it', p.moveTo, '*');
  t.eq('…and both old folders go', [...p.deletes].sort(), ['ex', 'sam']);

  const withTarget = [...OLD_WORLD, f('chr', 'Characters', 'ref')];
  const q = F.plan({ current: 'sam', folders: withTarget });
  t.is('an existing Characters folder is reused', q.create, null);
  t.is('…the pack moves to it', q.moveTo, 'chr');

  t.is('a repaired world plans nothing (idempotent)', F.plan({ current: 'chr', folders: [f('ref', 'Reference'), f('chr', 'Characters', 'ref')] }), null);

  const busy = F.plan({ current: 'chr', folders: [f('ref', 'Reference'), f('chr', 'Characters', 'ref'),
    f('sam', 'Sample Characters', 'ref', 1), f('ex', 'Example Characters', 'ref', 0, 1)] });
  t.is('an old folder that holds another pack or a sub-folder is kept', busy, null);

  t.is('a GM folder with another name is never deleted',
    F.plan({ current: 'chr', folders: [f('chr', 'Characters'), f('my', 'My Characters')] }), null);

  const noRef = F.plan({ current: null, folders: [] });
  t.eq('no Reference folder: Characters is made at the root', noRef.create, { name: 'Characters', parentId: null });

  t.is('the pack is the one system.json files under Characters', PACK, 'The2ndChumming3e.sr3e-sr3-archetypes');
  const sys = JSON.parse(readFileSync(join(ROOT, 'system.json'), 'utf8'));
  const ref = sys.packFolders.find(x => x.name === 'Reference');
  t.eq('system.json: Reference → Characters holds it', ref?.folders?.find(x => x.name === 'Characters')?.packs, ['sr3e-sr3-archetypes']);

  const mig = readFileSync(join(ROOT, 'scripts/SR3EMigrations.js'), 'utf8');
  t.ok('a 0.10.0 migration runs it as a world fix', /version: '0\.10\.0',[\s\S]{0,200}TODO 345[\s\S]{0,900}fixWorld: \(\) => SR3EMigrations\._fixCharacterFolders\(\)/.test(mig));
  t.ok('_apply runs fixWorld before the document passes', /if \(m\.fixWorld\) count \+= \(await m\.fixWorld\(\)\) \?\? 0;\s*\n\s*if \(!m\.items && !m\.fixItem/.test(mig));
}
