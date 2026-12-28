/**
 * Specialisations reach the dice (SR3 p.82, p.245). A specialisation bought with Karma or added on the skill's sheet lives in the list
 * `specialisations`, each with its own level; guns, melee, gunnery, driving, wards, escapes and Sprint read the old single string
 * instead, at a flat +2, so a bought one gave no dice and an imported one never fell when its base rose (found 2026-12-28).
 */
import { readdirSync } from 'node:fs';
import { readSource } from './helpers/source.mjs';
import { SkillRules } from '../scripts/data/skill-rules.mjs';

export const name = 'skill-specs';

/** Who may still name the single string: the model, the reader itself, the editors that write it, and exports of it. */
const MAY_READ = {
  'data/ItemDataModels.js': 'declares it and migrates it', 'data/skill-rules.mjs': 'the one reader', 'data/creation-check.mjs': 'an export\'s own field',
  'data/nullsheen-export.mjs': 'an export\'s own field', 'data/print-sheet.mjs': 'prints it when there is no list',
  'sheets/SR3EItemSheet.js': 'the field that edits it', 'sheets/SR3EActorSheet.js': 'the skill list\'s own row', 'SR3EMIJI.js': 'turns it into a list',
};

export function run(t) {
  const bought = { specialisation: '', specialisations: [{ name: 'Ares Predator', level: 1 }, { name: 'Predator', level: 3 }, { name: 'Colt', level: 4 }] };
  t.eq('a bought one counts at its own level; the best that covers the gun', SkillRules.specFor(bought, 'Ares Predator III'), { name: 'Predator', level: 3 });
  t.is('none for another gun', SkillRules.specFor(bought, 'Fichetti Security 500'), null);
  t.eq('the old single string is still worth 2', SkillRules.specFor({ specialisation: 'Katana', specialisations: [] }, 'Katana (Dikoted)'), { name: 'Katana', level: 2 });
  t.is('…but not beside a listed one the base has caught up with', SkillRules.specFor({ specialisation: 'Katana', specialisations: [{ name: 'Katana', level: 0 }] }, 'Katana'), null);
  t.eq('a contact\'s printed text is not one more specialisation', SkillRules.specs({ specialisation: 'Decking 8, Hardware 9', specialisations: [{ name: 'Decking', level: 3 }, { name: 'Hardware', level: 4 }] }).map(s => s.name), ['Decking', 'Hardware']);
  t.is('an unnamed one covers nothing', SkillRules.specFor({ specialisations: [{ name: ' ', level: 2 }] }, 'Knife'), null);
  t.is('no skill, no dice', SkillRules.specFor(undefined, 'Knife'), null);
  t.is('a second text counts too (a vehicle weapon\'s type)', SkillRules.specFor({ specialisations: [{ name: 'Machine Guns', level: 1 }] }, 'Vindicator', 'Machine Guns')?.level, 1);

  const files = ['', 'data/', 'documents/', 'sheets/'].flatMap(d => readdirSync(new URL(`../scripts/${d}`, import.meta.url)).filter(f => /\.m?js$/.test(f)).map(f => d + f));
  t.eq('nothing else reads the old single string', files.filter(f => !MAY_READ[f] && /\.specialisation\b/.test(readSource(`scripts/${f}`))), []);
  const item = readSource('scripts/documents/SR3EItem.js');
  t.is('a gun, a throw, a melee attack, its pool, a second blade, Take Aim and gunnery all ask', (item.match(/SkillRules\.specFor\(/g) ?? []).length, 7);
  t.ok('a base raised lowers a single string too', /specsAfterRatingChange\(SkillRules\.specs\(document\.system\)/.test(readSource('scripts/sr3e.js')));
  t.ok('Sprint\'s own card says it was defaulted', /TN \$\{ctx\.tn\}\$\{ctx\.how \?\? ''\}<\/div>/.test(readSource('scripts/documents/SR3EActor.js')));
}
