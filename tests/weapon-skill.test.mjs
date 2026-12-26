/** The skill a weapon rolls: exact name first, never B/R, never another weapon skill (found 2026-12-26). */
import { readFileSync } from 'node:fs';
import { WeaponSkill } from '../scripts/data/weapon-skill.mjs';

export const name = 'weapon-skill';

export async function run(t) {
  const s = (...names) => names.map(n => ({ type: 'skill', name: n }));
  const others = ['Pistols', 'Rifles', 'Assault Rifles'];
  const got = (list, want) => WeaponSkill.find(s(...list), want, others)?.name ?? null;
  t.is('Pistols B/R listed first does not win', got(['Pistols B/R', 'Pistols'], 'Pistols'), 'Pistols');
  t.is('Pistols B/R alone is no Pistols skill', got(['Pistols B/R'], 'Pistols'), null);
  t.is('Assault Rifles is not Rifles', got(['Assault Rifles'], 'Rifles'), null);
  t.is('Rifles found after Assault Rifles', got(['Assault Rifles', 'Rifles'], 'Rifles'), 'Rifles');
  t.is('a longer name still serves', got(['Pistols (Ares Predator)'], 'Pistols'), 'Pistols (Ares Predator)');
  t.is('gear of that name is not a skill', WeaponSkill.find([{ type: 'gear', name: 'Pistols' }], 'Pistols', others)?.name ?? null, null);
  const src = readFileSync(new URL('../scripts/documents/SR3EItem.js', import.meta.url), 'utf8');
  t.is('no weapon lookup matches by bare substring', /i\.name\.includes\((skillName|name)\)/.test(src), false);
}
