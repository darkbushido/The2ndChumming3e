// The pool-dice-left badge (reported 2026-11-24: Combat Pool available was easy to miss).
import { readFileSync } from 'node:fs';
import { PoolBadge } from '../scripts/data/pool-badge.mjs';

export const name = 'pool-badge';

export async function run(t) {
  const h = PoolBadge.html(6);
  t.ok('the number is bold', h.includes('<b>6</b>'));
  t.ok('it names the pool and says "left"', h.includes('Combat Pool left'));
  t.ok('a pool with dice is not marked empty', !h.includes('sr-pool-empty'));
  t.ok('zero is shown, marked empty', PoolBadge.html(0).includes('<b>0</b>') && PoolBadge.html(0).includes('sr-pool-empty'));
  t.ok('junk and negatives read as 0', PoolBadge.html('x').includes('<b>0</b>') && PoolBadge.html(-3).includes('<b>0</b>'));
  t.ok('fractions floor', PoolBadge.html(4.7).includes('<b>4</b>'));
  t.ok('another pool by name', PoolBadge.html(3, 'Astral Combat Pool').includes('Astral Combat Pool left'));
  t.ok('the label is escaped', !PoolBadge.html(1, '<x>').includes('<x>'));
  const css = readFileSync(new URL('../styles/sr3e.css', import.meta.url), 'utf8');
  t.ok('the badge is styled bold', /\.sr-pool-badge b \{[^}]*font-weight: 800/.test(css));
  // Source-level: every roll dialog that offers Combat Pool dice shows the badge.
  const actor = readFileSync(new URL('../scripts/documents/SR3EActor.js', import.meta.url), 'utf8');
  const item = readFileSync(new URL('../scripts/documents/SR3EItem.js', import.meta.url), 'utf8');
  t.is('the actor dialogs use it (melee, full-defense dodge, soak, astral attack, astral soak)', (actor.match(/PoolBadge\.html\(/g) ?? []).length, 5);
  t.is('the item dialogs use it (attack, GM dodge, dodge/parry)', (item.match(/PoolBadge\.html\(/g) ?? []).length, 3);
  t.ok('no dialog is back to "(<strong>N</strong> left)"', !/Combat Pool \(<strong>\$\{availPool\}<\/strong> left\)/.test(actor + item));
}
