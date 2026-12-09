/**
 * Pain Resistance against pain itself · SR3 p.170 (TODO 226).
 * "The level is subtracted from your target numbers to resist pain, such as a Body or Willpower Test…"
 */
import { readFileSync } from 'node:fs';
import { PainResistance } from '../scripts/data/pain-resistance.mjs';

export const name = 'pain-resistance';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  const P = PainResistance;
  t.eq('TN 6 at level 3 → 3, a change of −3', P.reduce(6, 3), { tn: 3, delta: -3 });
  t.eq('clamped at 2 (the maintainer, 2026-12-09): TN 4 at level 6 → 2, change −2', P.reduce(4, 6), { tn: 2, delta: -2 });
  t.eq('a TN already at 2 is not raised', P.reduce(2, 3), { tn: 2, delta: 0 });
  t.eq('level 0 changes nothing', P.reduce(5, 0), { tn: 5, delta: 0 });
  t.eq('a bad level is 0', [P.level(-2), P.level('x'), P.level(2.9)], [0, 0, 2]);
  t.ok('Body and Willpower are the named tests', P.applies('body') && P.applies('Willpower'));
  t.ok('…no other attribute', !P.applies('quickness') && !P.applies('') && !P.applies(undefined));
  t.ok('the box states the level and the page', /−3 TN/.test(P.label(3)) && /p\.170/.test(P.label(3)));

  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('the roll dialog offers an UNTICKED box (never applied unasked)', /id="sr-pain" \$\{painOk\(selectedKey\)/.test(sheet) && !/id="sr-pain"[^>]*checked/.test(sheet));
  t.ok('…only when the actor has Pain Resistance', /painLvl > 0 \? `/.test(sheet));
  t.ok('…reads the derived level', /derived\?\.painResistance/.test(sheet.replace(/\s+/g, ' ').replace('derived?.painResistance', 'derived?.painResistance')) || /system\.derived\?\.painResistance/.test(sheet));
  t.ok('…ticking goes through PainResistance.reduce', /PainResistance\.reduce\(cur, painLvl\)/.test(sheet));
  t.ok('…and the roll card names it', /resisting pain \(Pain Resistance/.test(sheet));
}
