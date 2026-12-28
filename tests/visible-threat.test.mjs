/**
 * How visibly armed — the header badge and the Perception scan · TODO 321 (provisional). SR3 p.45, p.231-232, p.112.
 * Rules are pure (`scripts/data/visible-threat.mjs`); the sheet and canvas wiring are source-level invariants,
 * backed by LIVE-CHECKS.md §99.
 */
import { readSource } from './helpers/source.mjs';
const { VisibleThreat: V } = await import('../scripts/data/visible-threat.mjs');
const { Concealment } = await import('../scripts/data/concealment.mjs');

export const name = 'visible-threat';
const read = readSource;
const item = (type, nm, system = {}, flags) => ({ id: nm.toLowerCase().replace(/\W+/g, '-'), type, name: nm, system, flags });

export async function run(t) {
  const gun   = item('firearm', 'Ares Predator', { concealability: '5', ready: false, hands: 1, category: 'HPist' });
  const knife = item('melee', 'Knife', { concealability: '8', ready: false, category: 'EDG' });
  const katana = item('melee', 'Katana', { concealability: '3', ready: false, category: 'EDG' });
  const smg   = item('firearm', 'Uzi III', { concealability: '9', ready: true, hands: 2, category: 'MaPist' });
  const vest  = item('armor', 'Armor Vest', { concealability: '1' });
  const rowsOf = (...items) => Concealment.rows(items, { wornIds: [vest.id] });
  const top = (...items) => V.mostVisible(rowsOf(...items));
  const mystery = item('firearm', 'Mystery', { concealability: '', ready: false, category: 'HPist' });

  t.is('nothing carried → no top', top(), null);
  t.is('lowest Concealability wins (lower = easier to notice, p.231)', top(gun, knife, katana).name, 'Katana');
  t.is('a drawn weapon beats any number, even a better-hidden one', top(gun, katana, smg).name, 'Uzi III');
  t.ok('…and needs no test', top(smg).auto === true && V.targetNumber(top(smg)) === null);
  t.is('worn armour is not a weapon: a vest of Concealability 1 does not count', top(vest, knife).name, 'Knife');
  t.is('armour alone → no weapon', top(vest), null);
  t.is('fists are not carried', top(item('melee', 'Unarmed', { category: 'UNA', ready: true })), null);
  t.is('a stashed weapon is not on the person', top(item('firearm', 'Stash', { concealability: '2', ready: false, category: 'AsRf' }, { The2ndChumming3e: { stored: true } })), null);
  const unrated = top(mystery);
  t.ok('an unrated weapon shows only when nothing is rated, and is untestable', unrated && !unrated.rated && V.targetNumber(unrated) === null);
  t.is('a rated weapon beats an unrated one', top(mystery, knife).name, 'Knife');
  t.is('ties break by name, stably', top(item('melee', 'Zed', { concealability: '4', category: 'EDG', ready: false }), item('melee', 'Axe', { concealability: '4', category: 'EDG', ready: false })).name, 'Axe');

  /* target numbers */
  t.is('TN is the Concealability', V.targetNumber(top(gun)), 5);
  t.is('modifiers add on', V.targetNumber(top(gun), 2), 7);
  t.is('no TN below 2 (p.112)', V.targetNumber({ rated: true, conceal: 1 }), 2);
  t.is('…and a modifier cannot take it below 2', V.targetNumber(top(gun), -9), 2);

  /* badge */
  t.is('badge: hidden weapon shows name and number', V.badge(top(gun)).text, 'Ares Predator — Concealability 5');
  t.is('badge: drawn is plain sight', V.badge(top(smg)).tone, 'drawn');
  t.is('badge: nothing carried', V.badge(null).tone, 'none');

  /* one roll, read per target */
  t.is('a die counts when its total reaches that target\'s TN', V.successes([3, 5, 6], 5), 2);
  t.is('TN floor of 2 on the comparison', V.successes([1, 2], 0), 1);
  const targets = [
    { id: 'a', top: top(katana) },   // TN 3
    { id: 'b', top: top(knife) },    // TN 8
    { id: 'c', top: top(smg) },      // drawn
    { id: 'd', top: null },          // unarmed
  ];
  const out = V.scan(targets, [4, 5], 0);
  t.eq('the same dice notice the easy weapon, miss the hidden one, always see the drawn one, and mark nobody unarmed',
    out.map(o => [o.id, o.noticed]), [['a', true], ['b', false], ['c', true], ['d', false]]);
  t.is('success counts are per target', out[0].successes, 2);
  t.is('a drawn weapon is noticed even with no successes', V.scan([{ id: 'c', top: top(smg) }], [1])[0].noticed, true);
  t.is('an unrated weapon is never marked', V.scan([{ id: 'u', top: unrated }], [6, 6])[0].noticed, false);
  t.is('Perception modifiers raise every TN', V.scan([{ id: 'a', top: top(katana) }], [4], 2)[0].noticed, false);
  t.is('the roll is made at the highest testable TN', V.rollTn(targets), 8);
  t.is('with nobody testable the roll is the base 4', V.rollTn([{ id: 'c', top: top(smg) }]), 4);

  /* source-level wiring */
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('the sheet header shows the badge and has the scan action', /badgeHtml\(actor\)/.test(sheet) && /scanThreats:\s+SR3EActorSheet\._onScanThreats/.test(sheet));
  const mod = read('scripts/SR3EVisibleThreat.js');
  t.ok('the badge is owner or GM only', /!actor\?\.isOwner && !game\.user\.isGM/.test(mod));
  t.ok('the scan card is whispered, never public', /whisper: owners/.test(mod));
  t.ok('the scan applies nothing (no update calls)', !/\.update\(|updateEmbedded|createEmbedded/.test(mod));
  t.ok('the scan is a registered follow-up', /visibleThreat:\s+\['SR3EVisibleThreat', 'rolled'\]/.test(read('scripts/documents/SR3EActor.js')));
  const main = read('scripts/sr3e.js');
  t.ok('rings are drawn from the whispered message and cleared on teardown', /createChatMessage[\s\S]{0,200}SR3EVisibleThreat\.draw/.test(main) && /canvasTearDown[\s\S]{0,80}clear\(\)/.test(main));
  t.ok('only a client that may read the whisper draws them', /if \(scan && message\.isContentVisible\) SR3EVisibleThreat\.draw\(scan\)/.test(main));
  t.ok('the class is registered on game.sr3e', /game\.sr3e = \{[^}]*\bSR3EVisibleThreat\b/.test(main));
}
