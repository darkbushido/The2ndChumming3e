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
  const sk = n => ({ type: 'skill', name: n });
  t.eq('a Matrix test rolls Computer, never Computer B/R, wherever it sits; Decking only when there is no Computer',
    [['Computer B/R', 'Computer'], ['Computer B/R', 'Computer (Hacking)'], ['Decking', 'Computer'], ['Computer B/R', 'Decking'], ['Computer B/R']]
      .map(l => WeaponSkill.computer(l.map(sk))?.name ?? null), ['Computer', 'Computer (Hacking)', 'Computer', 'Decking', null]);
  for (const f of ['documents/SR3EActor.js', 'SR3EHostRun.js', 'SR3EOrthoIC.js', 'SR3EOrthoWorms.js']) {
    const src = readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');
    t.ok(`${f} finds it that way`, src.includes('WeaponSkill.computer(') && !/type === 'skill' && \/computer/.test(src));
  }
}
