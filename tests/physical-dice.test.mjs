/**
 * Typed (physical) dice by default, and Shift-click to swap — TODO 439.
 *
 * The pure choice and click ledger (scripts/data/roll-mode.mjs), the one producer of a roll's first dice
 * (`SR3EActor.firstDice`) with the real prompt against a stubbed DialogV2, and source-level checks for the wiring
 * that only a live client can run. Live steps: LIVE-CHECKS.md §244.
 */
import { readFileSync } from 'node:fs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
const settings = {};
installGame({ settings, sr3e: {} });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');
const { usesTypedDice, typedDice, RollClicks } = await import('../scripts/data/roll-mode.mjs');

export const name = 'physical-dice';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

/** The next typed window: a number confirms with it, null cancels. Returns how many windows opened. */
function answer(...values) {
  const opened = { n: 0 };
  foundry.applications.api.DialogV2.wait = async opts => {
    const v = values[opened.n++];
    if (v === null || v === undefined) return;
    opts.buttons[0].callback(null, null, { element: { querySelector: () => ({ value: String(v) }) } });
  };
  return opened;
}

export async function run(t) {
  /* ── The choice ─────────────────────────────────────────────────────────── */
  t.is('setting off, no Shift → rolled', usesTypedDice(false, false), false);
  t.is('setting off, Shift → typed (as before)', usesTypedDice(false, true), true);
  t.is('setting on → typed', usesTypedDice(true, false), true);
  t.is('setting on, Shift → rolled', usesTypedDice(true, true), false);
  t.is('an unregistered setting reads as off', SR3EActor.physicalMode(), false);
  settings.physicalDice = true;
  t.is('the client setting is read', SR3EActor.physicalMode(), true);
  t.is('…and Shift swaps it back', SR3EActor.physicalMode(true), false);
  settings.physicalDice = false;

  /* ── Typed results ──────────────────────────────────────────────────────── */
  const d = typedDice(5, 2);
  t.is('typed dice: one per die in the pool', d.length, 5);
  t.is('…with the successes typed', d.filter(x => x.success).length, 2);
  t.ok('…never exploding, never counted as ones, marked typed', d.every(x => !x.needsExplosion && !x.isOne && x.done && x.typed));

  /* ── The click ledger ───────────────────────────────────────────────────── */
  const btn = { id: 'b' };
  RollClicks.note({ shift: true, control: btn });
  RollClicks.note({ shift: false, inDialog: true });
  t.is('a plain Confirm in the roll window keeps the Shift that opened it', RollClicks.shiftHeld(), true);
  t.is('…so the setting is swapped', SR3EActor.physicalMode(), true);
  RollClicks.rolled();
  t.is('a roll uses the Shift up', RollClicks.shiftHeld(), false);
  RollClicks.note({ shift: false, inDialog: true });
  RollClicks.note({ shift: true, inDialog: true });
  t.is('Shift on the window button swaps too', RollClicks.shiftHeld(), true);
  RollClicks.note({ shift: false, control: btn });
  t.is('a plain click elsewhere drops it', RollClicks.shiftHeld(), false);

  RollClicks.claim({ messageId: 'm1', key: 'm1|soak|0', btn, html: 'Roll Soak' });
  RollClicks.marked('m1', 'soaker');
  RollClicks.marked('other', 'x');
  RollClicks.spent('actor', 'combat', 3);
  RollClicks.spent('actor', 'spell', 0);
  let undo = RollClicks.cancel();
  t.eq('a cancel releases the claim with only this card\'s marks', undo.claim.marks, ['soaker']);
  t.eq('…and hands back what was spent', undo.spends, [{ actor: 'actor', pool: 'combat', n: 3 }]);
  t.eq('…once', RollClicks.cancel().spends, []);

  RollClicks.note({ control: btn });
  RollClicks.claim({ messageId: 'm1', key: 'k', btn, html: '' });
  RollClicks.spent('actor', 'combat', 1);
  RollClicks.note({ control: { id: 'sheet' } });
  undo = RollClicks.cancel();
  t.is('a later click cancelled does not re-arm the old card', undo.claim, null);
  t.eq('…or hand back its dice', undo.spends, []);

  RollClicks.note({ control: { id: 'elsewhere' } });
  RollClicks.spent('actor', 'combat', 4);
  RollClicks.claim({ messageId: 'm2', key: 'k2', btn, html: '' });
  undo = RollClicks.cancel();
  t.ok('a card that clicks itself (the dodge declaration) is still released, without older spends',
    undo.claim?.messageId === 'm2' && undo.spends.length === 0);

  RollClicks.note({ control: btn });
  RollClicks.spent('actor', 'combat', 2);
  RollClicks.rolled();
  t.eq('a roll that landed hands nothing back', RollClicks.cancel().spends, []);

  /* ── The one producer ───────────────────────────────────────────────────── */
  let rolled = 0;
  const actor = { name: 'A', _rollWave: (n) => { rolled++; return Array.from({ length: n }, () => ({ success: false, isOne: true })); } };
  let opened = answer(9);
  let r = await SR3EActor.firstDice(actor, 4, 4, { label: 'x' });
  t.ok('setting off: rolled, no window', rolled === 1 && opened.n === 0 && !r.physical);
  t.is('…Rule of One still flagged', r.glitch, true);

  settings.physicalDice = true;
  opened = answer(3);
  r = await SR3EActor.firstDice(actor, 4, 4, { label: 'x' });
  t.ok('setting on: typed, nothing rolled', rolled === 1 && opened.n === 1 && r.physical && r.successes === 3);

  opened = answer(0);
  r = await SR3EActor.firstDice(actor, 4, 4);
  t.ok('typing 0 is a result, not a cancel', r && r.successes === 0);

  opened = answer(null);
  RollClicks.spent({ refundPool: async (pool, n) => { actor.refunded = `${pool}:${n}`; } }, 'combat', 2);
  r = await SR3EActor.firstDice(actor, 4, 4);
  t.ok('a cancelled window rolls nothing', r === null && rolled === 1);
  t.is('…and hands the pool dice back', actor.refunded, 'combat:2');
  settings.physicalDice = false;

  /* ── rollPool: costs wait for typed successes ───────────────────────────── */
  const paid = [];
  const cards = [];
  const roller = Object.assign(Object.create(SR3EActor.prototype), {
    id: 'r', name: 'R', type: 'vehicle', system: { derived: { availableInitiatePool: 2 } },
    _postWaveCard: async s => { cards.push(s); },
    spendInitiatePool: async n => { paid.push(n); return n; },
  });
  settings.physicalDice = true;
  answer(null);
  let res = await roller.rollPool(3, 4, 'x', { initiatePoolDice: 2, beforePost: () => paid.push('before') });
  t.ok('cancelled rollPool: no card, nothing charged', res === null && cards.length === 0 && paid.length === 0);
  answer(2);
  res = await roller.rollPool(3, 4, 'x', { initiatePoolDice: 2, beforePost: () => paid.push('before') });
  t.eq('confirmed: charged after the window, then posted', paid, [2, 'before']);
  t.ok('…with the typed successes on the card', cards[0]?.physicalDice === true && cards[0].physicalSuccesses === 2 && cards[0].pool === 5);
  settings.physicalDice = false;

  /* ── Wiring (source) ────────────────────────────────────────────────────── */
  const sr3e  = read('scripts/sr3e.js');
  const src   = read('scripts/documents/SR3EActor.js');
  const reg   = sr3e.slice(sr3e.indexOf("register('The2ndChumming3e', 'physicalDice'"), sr3e.indexOf("register('The2ndChumming3e', 'painEditorHidesWounds'"));
  t.ok('the setting is per player and off by default', /scope: 'client'/.test(reg) && /default: false/.test(reg));
  t.ok('the click listener ignores a card that clicks itself', /if \(!event\.isTrusted\) return;/.test(reg) && /RollClicks\.note\(/.test(reg));
  t.ok('Shift-clicking a token on the map is not a swap', /shift: event\.shiftKey && !!control/.test(reg));
  t.ok('a claimed card button can be released', /RollClicks\.claim\(\{ messageId: mid, key, btn/.test(sr3e) && /game\.sr3e\.releaseClaim = _releaseClaim;/.test(sr3e));
  t.ok('…and its step comes off the card', /'sr3e\.card\.unmark'/.test(sr3e) && /CONFIG\.queries\['sr3e\.card\.unmark'\]/.test(read('scripts/SR3EQuery.js')));
  t.is('no new first-wave roll outside the producer (the six: firstDice, rollPool, the 💥 wave, banishment\'s automatic spirit roll, the Karma re-roll, the grenade\'s optional staging dice)',
    [...src.matchAll(/\._rollWave\(/g)].length, 6);
  t.is('only the producer and rollPool open the typed window',
    [...src.matchAll(/await SR3EActor\._promptPhysicalSuccesses\(/g)].length, 2);
  t.ok('a cancelled initiative is not recorded as 0', /if \(score === null \|\| score === undefined\) \{[\s\S]{0,120}continue;/.test(read('scripts/documents/SR3ECombat.js')));
  t.ok('a pool spent for another player is not the GM\'s to hand back', /actor\[fn\]\(n, \{ remote: true \}\)/.test(read('scripts/SR3EQuery.js')));
}
