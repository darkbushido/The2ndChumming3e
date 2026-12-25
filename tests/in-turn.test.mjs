/** Status sync, one change at a time — `scripts/data/in-turn.mjs` and the hook that uses it. */
import { InTurn } from '../scripts/data/in-turn.mjs';
import { readSource } from './helpers/source.mjs';

export const name = 'In turn (automatic statuses)';

export async function run(t) {
  // A status that takes a moment to leave: the second job must not look until the first is done.
  const tick = () => new Promise(r => setTimeout(r, 1));
  const on = new Set(['invisible']);
  const set = async (id, active) => { if (on.has(id) === active) return; await tick(); if (active) on.add(id); else on.delete(id); };
  const run1 = InTurn.queue();
  const a = run1(() => set('invisible', false)), b = run1(() => set('invisible', true));
  await Promise.all([a, b]);
  t.ok('dropped and cast again at once: the status is there at the end', on.has('invisible'));

  const order = [], run2 = InTurn.queue();
  const bad = run2(async () => { order.push(1); throw new Error('no'); }).catch(e => e.message);
  await run2(async () => { order.push(2); });
  t.eq('a failed job reports, and the next still runs', [await bad, order], ['no', [1, 2]]);

  const src = readSource('scripts/sr3e.js');
  t.ok('the status hook goes through the queue', /return _statusTurn\(\(\) => _syncStatuses\(actor, sys\)\);/.test(src) && /const _statusTurn = InTurn\.queue\(\);/.test(src));
}
