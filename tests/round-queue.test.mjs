/**
 * The round's action queue when combatants leave it mid-round (TODO 251).
 *
 * Seen in play, 2026-10-23: "the initiative tracker seems to fail after 4 or 5 rounds", with the GM removing
 * knocked-out combatants. Reproduced in the test world: removing the acting combatant made the next one act
 * twice, and the removed combatant's pass-2 slot handed the top tracker row an extra turn.
 */
import { readFileSync } from 'node:fs';
import { RoundQueue } from '../scripts/data/round-queue.mjs';

export const name = 'round-queue';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  const P = RoundQueue.prune;
  // The live reproduction: Windage 26, Troll 14, SWAT 10, Ploder 4 → pass 2: Windage 16, Troll 4 → pass 3: Windage 6.
  const queue = [
    { id: 'win', score: 26, pass: 1 }, { id: 'troll', score: 14, pass: 1 }, { id: 'swat', score: 10, pass: 1 },
    { id: 'plo', score: 4, pass: 1 }, { id: 'win', score: 16, pass: 2 }, { id: 'troll', score: 4, pass: 2 },
    { id: 'win', score: 6, pass: 3 },
  ];
  const ids = r => r.queue.map(s => `${s.id}${s.pass}`);
  const without = (...gone) => ['win', 'troll', 'swat', 'plo'].filter(id => !gone.includes(id));

  /* ── The acting combatant is removed ─────────────────────────────────────── */
  const acting = P(queue, 1, without('troll'));
  t.eq('every one of the removed combatant\'s slots goes, pass 2 included', ids(acting), ['win1', 'swat1', 'plo1', 'win2', 'win3']);
  t.is('…the index lands on the next survivor (SWAT), who acts now', acting.queue[acting.index].id, 'swat');
  t.ok('…and says the acting slot was the one removed, so End Turn plays SWAT rather than skipping past', acting.actingRemoved);
  t.eq('…naming that slot, for the pass-change recoil reset', acting.removedSlot, { id: 'troll', score: 14, pass: 1 });

  /* ── Someone who already acted, or has yet to act, is removed ────────────── */
  const earlier = P(queue, 2, without('troll'));
  t.is('a removed slot BEFORE the index shifts it down: SWAT is still the one acting', earlier.queue[earlier.index].id, 'swat');
  t.ok('…and the acting slot was not removed', !earlier.actingRemoved && earlier.removedSlot === null);
  const later = P(queue, 2, without('plo'));
  t.is('a removed slot AFTER the index leaves it where it was', later.index, 2);
  t.is('…SWAT still acting', later.queue[later.index].id, 'swat');

  /* ── The end of the round ────────────────────────────────────────────────── */
  const last = P(queue, 6, without('win'));
  t.is('the last slot\'s combatant removed while acting → index past the end: the round is over', last.index, last.queue.length);
  t.ok('…flagged so End Turn starts the next round', last.actingRemoved);

  /* ── Nothing to do ───────────────────────────────────────────────────────── */
  const same = P(queue, 3, without());
  t.ok('nobody removed: unchanged, and no write is asked for', !same.changed && same.index === 3 && same.queue.length === queue.length);
  t.ok('…the original queue is untouched by a prune', P(queue, 1, without('troll')) && queue.length === 7);
  t.eq('an empty or missing queue is harmless', [P([], 0, []).index, P(undefined, 4, ['a']).queue.length], [0, 0]);
  t.is('an out-of-range index is clamped', P(queue, 99, without('troll')).index, 5);

  /* ── The scores change mid-round: everyone keeps their turn (2026-12-23) ───── */
  const H = (...a) => RoundQueue.hold(...a);
  const build = scores => { const out = [];
    for (const [id, n] of Object.entries(scores)) for (let score = n, pass = 1; score > 0; score -= 10, pass++) out.push({ id, score, pass });
    return out.sort((a, b) => a.pass - b.pass || b.score - a.score); };
  const names = r => r.queue.map(s => `${s.id}${s.pass}`).join(' ');
  const round = build({ ann: 25, bob: 15, cy: 8 });   // ann1 bob1 cy1 ann2 bob2 ann3
  const raised = H(round, 1, build({ ann: 25, bob: 15, cy: 30 }));
  t.is('Bob is acting and slow Cy is raised above everyone: Bob still acts', raised.queue[raised.index].id, 'bob');
  t.is('…Cy, who has not acted, is next, and Ann does not go again this pass', names(raised), 'ann1 bob1 cy1 cy2 ann2 bob2 cy3 ann3');
  const joined = H(round, 2, build({ ann: 25, bob: 15, cy: 8, dee: 40 }));
  t.is('a fast latecomer: Cy still acts, then Dee, then pass 2', names(joined), 'ann1 bob1 cy1 dee1 dee2 ann2 bob2 dee3 ann3 dee4');
  const late = H(round, 3, build({ ann: 25, bob: 15, cy: 8, dee: 12 }));
  t.is('one who joins in pass 2 has no pass 1 turn owed', names(late), 'ann1 bob1 cy1 ann2 bob2 dee2 ann3');
  const lowered = H(round, 3, build({ ann: 5, bob: 15, cy: 8 }));
  t.is('the one acting is lowered out of this pass: they finish it, and have no more', names(lowered), 'ann1 bob1 cy1 ann2 bob2');
  t.is('…and still act', lowered.queue[lowered.index].id, 'ann');
  t.is('the new score shows on the acting slot', H(round, 1, build({ ann: 25, bob: 18, cy: 8 })).queue[1].score, 18);
  const two = [{ id: 'ann', score: 25, pass: 1 }, { id: 'ann', score: 15, pass: 2 }, { id: 'bob', score: 12, pass: 1 }];
  t.is('SR2 order: a score already counted past is gone, the rest still come',
    names(H(two, 1, [{ id: 'cy', score: 30, pass: 1 }, ...two.slice(0, 2), { id: 'cy', score: 14, pass: 2 }, two[2]], 'sr2')), 'ann1 ann2 cy2 bob1');
  t.is('a finished round stays finished but for a new turn', H(round, 6, build({ ann: 25, bob: 15, cy: 8 })).index, 6);

  /* ── Where it is wired ───────────────────────────────────────────────────── */
  const combat = read('scripts/documents/SR3ECombat.js');
  const sr3e = read('scripts/sr3e.js');
  t.ok('SR3ECombat.pruneQueue prunes through RoundQueue.prune', /async pruneQueue\(\)[\s\S]{0,400}RoundQueue\.prune\(/.test(combat));
  t.ok('nextTurn prunes before advancing (the backstop when no GM saw the delete)',
    /async nextTurn\(\)\s*\{[\s\S]{0,1500}await this\.pruneQueue\(\)/.test(combat));
  t.ok('…and plays the next survivor when the acting slot went, rather than advancing past them',
    /pruned\?\.actingRemoved[\s\S]{0,400}this\._applySlot\(pruned\.queue, pruned\.index\)/.test(combat));
  t.ok('a deleteCombatant hook prunes on the active GM as the combatant leaves',
    /Hooks\.on\('deleteCombatant'[\s\S]{0,300}activeGM\?\.isSelf[\s\S]{0,300}pruneQueue\(\)/.test(sr3e));
  t.ok('an edit mid-round holds everyone\'s turn, not a row number', /RoundQueue\.hold\(flags\.queue, prev, fresh/.test(combat));
  t.ok('one latecomer\'s roll does not restart the round', /resetIndex: !partial/.test(combat));
  t.ok('triggered IC joins the pass under way', /from && from\.round === this\.round \? from\.pass : 1/.test(combat));
}
