/** TODO 377 — every skill says what it does: the module, the shipped pack, and the migration's fill. */
import fs from 'node:fs';
import { SkillDescriptions } from '../scripts/data/skill-descriptions.mjs';

export const name = 'skill descriptions';

export async function run(t) {
  const dir = new URL('../packs-src/sr3e-skills/', import.meta.url);
  const docs = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')).doc);

  t.eq('every shipped skill has a description', docs.filter(d => !d.system.description?.trim()).map(d => d.name), []);
  t.eq('and it is the module’s (re-run tools/fill-skill-descriptions.mjs)',
    docs.filter(d => d.system.description !== SkillDescriptions.for({ name: d.system.skillName || d.name, category: d.system.category, skillType: d.system.skillType })).map(d => d.name), []);

  // A skill with its own rules needs its own line, not just a category's.
  const own = ['Combat skills', 'Physical skills', 'Social skills', 'Technical skills', 'Vehicle skills', 'Magical skills',
    'Build/Repair skills', 'Martial Arts', 'Matrix skills'];
  t.eq('every active and martial skill cites a page, bar the three with none in the library',
    docs.filter(d => own.includes(d.system.category) && !/p\.\d/.test(d.system.description)).map(d => d.name).sort(),
    ['Artisan', 'Forgery', 'Performance']);

  const skill = (system, name = 'Pistols') => ({ name, type: 'skill', system });
  const fill = i => SkillDescriptions.fixItem(i)?.['system.description'];
  t.ok('a blank owned skill is filled', fill(skill({ category: 'Combat skills', skillType: 'active', description: '' }))?.includes('SR3 p.86'));
  t.eq('a written one is never touched', SkillDescriptions.fixItem(skill({ category: 'Combat skills', description: 'mine' })), null);
  t.eq('not a skill', SkillDescriptions.fixItem({ name: 'Pistols', type: 'firearm', system: {} }), null);
  t.eq('an invented Active skill stays blank', SkillDescriptions.fixItem(skill({ category: 'Combat skills' }, 'Yo-yo')), null);
  t.ok('an invented knowledge topic gets its category’s line', fill(skill({ category: 'Street knowledge' }, 'Noodle Carts'))?.includes('Noodle Carts'));
  t.ok('background theory, not the Active skill’s line', fill(skill({ category: 'Background knowledge' }))?.startsWith('Theory behind the Pistols'));
}
