/**
 * Per-target cast data for unlinked tokens · TODO 395, SR3 p.182.
 *
 * Two unlinked copies of one NPC share the sidebar actor's `id`; only their uuid tells them apart. The cast keys
 * each target's TN (with shielding) the way the result card reads it: by the reference in `targetActorIds`.
 */
import { readFileSync } from 'node:fs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
installGame();
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');
const { SpellPerTarget } = await import('../scripts/data/spell-per-target.mjs');
const { actorRef } = await import('../scripts/data/actor-ref.mjs');

export const name = 'spell-per-target';

export async function run(t) {
  const goon = n => ({ id: 'npc1', uuid: `Scene.s.Token.t${n}.Actor.npc1`, isToken: true });
  const a = goon(1), b = goon(2), pc = { id: 'pc1', uuid: 'Actor.pc1', isToken: false };
  const targets = [a, b, pc];

  // Goon A is shielded +2 and Goon B is not (MitS p.79); Willpower 3 each.
  const shields = SpellPerTarget.map(targets, x => (x === a ? 2 : 0));
  const targetTNs = SpellPerTarget.map(targets, x => 3 + shields[SpellPerTarget.key(x)]);
  const refs = targets.map(x => actorRef(x));   // what the card carries

  t.eq('two copies of one NPC keep two entries (and the PC a third)', Object.keys(targetTNs).length, 3);
  t.eq('each copy keeps its own TN, found by the card\'s reference', refs.map(r => targetTNs[r]), [5, 3, 3]);

  const dice = [{ total: 2 }, { total: 3 }, { total: 4 }, { total: 5 }, { total: 7 }];
  t.eq('…so the same dice are counted against each one\'s own TN',
    refs.map(r => SR3EActor.hitsAgainst(dice, targetTNs[r])), [2, 4, 4]);

  const item = readFileSync(new URL('../scripts/documents/SR3EItem.js', import.meta.url), 'utf8');
  t.ok('no cast map is keyed by a target\'s bare id', !/\[t\.id\]|\[best\.id\]|primaryTarget\.id\b|data-t="\$\{t\.id\}"/.test(item));
  t.ok('the card carries the references the maps are keyed by', /targetActorIds:\s+targetActors\.map\(t => actorRef\(t\)\)/.test(item));
}
