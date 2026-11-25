// The Token HUD's enter/exit combat toggle sits in the LEFT column (maintainer, 2026-11-24).
import { readFileSync } from 'node:fs';

export const name = 'token-hud-combat';

export async function run(t) {
  const src = readFileSync(new URL('../scripts/sr3e.js', import.meta.url), 'utf8');
  t.ok('a renderTokenHUD hook finds core\'s combat toggle in the right column',
    src.includes(`querySelector('.col.right [data-action="combat"]')`));
  t.ok('…and MOVES it into the left column (appendChild keeps core\'s action wiring)',
    /const left = el\?\.querySelector\('\.col\.left'\);\s*if \(toggle && left\) left\.appendChild\(toggle\);/.test(src));
  t.ok('the Attack button goes to the RIGHT column, with Target, opposite the combat toggle',
    /sr3e-attack-hud[\s\S]{0,600}?const col = el\.querySelector\('\.col\.right'\)/.test(src));
  t.ok('it is never cloned (a copy would lose core\'s click handling)', !/data-action="combat"[^\n]*cloneNode/.test(src));
}
