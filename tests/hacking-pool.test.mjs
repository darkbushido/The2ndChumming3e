/**
 * The Hacking Pool follows the world's Matrix ruleset — TODO 275.
 *   Orthodox SR3: ⌊(INT + MPCP) ÷ 3⌋ (SR3 p.207). Matrix Defragged: INT + ⌊MPCP ÷ 3⌋ (MDF p.11).
 * Found live 2026-10-26: the Combat Decker sample showed 7 where the core book gives 4.
 */
import { readFileSync } from 'node:fs';
import { HackingPool } from '../scripts/data/hacking-pool.mjs';

export const name = 'hacking-pool';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  t.is('core: INT 6, MPCP 10 → 5', HackingPool.core(6, 10), 5);
  t.is('core: INT 5, MPCP 6 → 3', HackingPool.core(5, 6), 3);
  t.is('core: INT 4, MPCP 0 → 1', HackingPool.core(4, 0), 1);
  t.is('core: rounds down — INT 4, MPCP 7 → 3', HackingPool.core(4, 7), 3);
  t.is('core: junk is 0', HackingPool.core(undefined, 'x'), 0);

  t.is('Orthodox INT 4, MPCP 8 → 4', HackingPool.forRuleset('orthodox', 4, 8), 4);
  t.is('Defragged INT 4, MPCP 8 → 6', HackingPool.forRuleset('defragged', 4, 8), 6);
  t.is('an unknown / missing setting is Defragged (the default)', HackingPool.forRuleset(undefined, 4, 8), 6);

  t.is('equipped deck wins (Orthodox)', HackingPool.mpcpFor('orthodox', 7, 9), 7);
  t.is('equipped deck wins (Defragged)', HackingPool.mpcpFor('defragged', 7, 9), 7);
  t.is('Orthodox with no deck item uses the actor deck stats', HackingPool.mpcpFor('orthodox', null, 9), 9);
  t.is('Defragged with no deck item has none (actor stats ignored)', HackingPool.mpcpFor('defragged', null, 9), null);
  t.is('Orthodox with neither has none', HackingPool.mpcpFor('orthodox', null, 0), null);

  t.is('figure: no deck → null (no pool)', HackingPool.figure('defragged', 5, null, 0), null);
  t.is('figure: Orthodox, actor deck only', HackingPool.figure('orthodox', 5, null, 7), 4);
  t.is('figure: the same equipped deck differs by ruleset — 4 vs 7', [
    HackingPool.figure('orthodox', 5, 7, 0), HackingPool.figure('defragged', 5, 7, 0)].join('/'), '4/7');

  // TODO 372 — the Orthodox limits, SR3 p.44
  t.is('cap: no more pool dice than the base dice of the test', HackingPool.cap(5, 3), 3);
  t.is('cap: the pool itself is still the ceiling', HackingPool.cap(2, 6), 2);
  t.is('cap: no skill, no pool', HackingPool.cap(5, 0), 0);
  t.is('cap: junk is 0', HackingPool.cap(undefined, 4), 0);
  t.ok('the note names the cap and the page', /Capped at 3.*p\.44.*5 in the pool/.test(HackingPool.capNote(5, 3)));
  t.is('no note when the cap does not bite', HackingPool.capNote(3, 3), '');
  t.is('Orthodox tortoise has no pool', HackingPool.figure('orthodox', 5, 7, 0, 'TRM'), null);
  t.ok('…and says why', /Tortoise.*p\.44/.test(HackingPool.blockedBy('orthodox', 'TRM')));
  // Matrix p.26: "only available to characters using a hot ASIST interface".
  t.is('Orthodox VR-Cold and AR have no pool', ['VR-Cold', 'AR'].map(m => HackingPool.figure('orthodox', 5, 7, 0, m)).join('/'), '/');
  t.ok('…and it says why', /VR-Cold.*hot ASIST.*Matrix p\.26/.test(HackingPool.blockedBy('orthodox', 'VR-Cold')));
  t.is('Matrix Defragged VR-Cold and AR are untouched', ['VR-Cold', 'AR'].map(m => HackingPool.figure('defragged', 5, 7, 0, m)).join('/'), '7/7');
  t.is('Orthodox VR-Hot keeps it', HackingPool.figure('orthodox', 5, 7, 0, 'VR-Hot'), 4);
  t.is('no mode saved keeps it', HackingPool.figure('orthodox', 5, 7, 0, ''), 4);
  t.is('Matrix Defragged tortoise is untouched', HackingPool.figure('defragged', 5, 7, 0, 'TRM'), 7);

  const actor = read('scripts/documents/SR3EActor.js');
  t.ok('the actor derives it through HackingPool.figure with the ruleset setting',
    /HackingPool\.figure\(matrixRuleset, /.test(actor) && /game\.settings\.get\('The2ndChumming3e', 'matrixRuleset'\)/.test(actor));
  const all = ['scripts/documents/SR3EActor.js', 'scripts/sheets/SR3EActorSheet.js', 'scripts/sr3e.js'].map(read).join('\n');
  t.ok('no consumer reads a separate Orthodox pool any more', !/OrthodoxHackingPool/.test(all));
  t.ok('the Orthodox Matrix tab shows the derived pool, not its own sum',
    /const hackingPool\s+= actor\.system\.derived\?\.hackingPool \?\? 0;/.test(read('scripts/sheets/SR3EActorSheet.js')));

  t.ok('the derivation passes the user mode', /HackingPool\.figure\(matrixRuleset, [^\n]*sys\.matrixUserMode\)/.test(actor));
  t.ok('the System Test caps at the skill dice', actor.includes('const hpMax    = HackingPool.cap(hackPool, compRating);')
    && /hpAlloc\s+= HackingPool\.cap\([^\n]*, hpMax\);/.test(actor));
  t.ok('the cybercombat attack caps at the utility rating',
    /hpAlloc\s+= HackingPool\.cap\(hpWant, HackingPool\.cap\(hackPool, atkDice\)\);/.test(actor));
  t.ok('the defence corner caps at the skill rating, offered and charged',
    /defHpAvail\s+= HackingPool\.cap\([^\n]*defSkillDice\)/.test(actor)
    && /defHpWant\s+= HackingPool\.cap\([^\n]*ctx\.defSkillDice/.test(actor));
  // p.44's other bars hold because nothing offers the pool there.
  const soak = actor.slice(actor.indexOf('  async _postSoakCard('), actor.indexOf('  async _postSoakCard(') + 12000);
  t.ok('no Damage Resistance card offers Hacking Pool (gray and black IC, p.44)', soak.length > 1000 && !/hacking ?pool/i.test(soak));
  const rollPool = actor.slice(actor.indexOf('  async rollPool('), actor.indexOf('  async rollPool(') + 6000);
  t.ok('no plain skill roll offers Hacking Pool — Etiquette (Matrix), p.44', rollPool.length > 500 && !/hacking ?pool/i.test(rollPool));
}
