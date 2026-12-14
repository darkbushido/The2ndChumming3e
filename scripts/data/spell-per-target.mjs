/**
 * How a cast keys what differs per target (its TN, shielding, the TN dialog's answers) · TODO 395. Pure.
 *
 * The result card looks each target up by the reference it carries (`sc.targetActorIds`, `actorRef`). An unlinked
 * token's actor has the SAME `id` as its sidebar actor, so a map keyed by `id` was never found there — the hits
 * came out as the raw roll, not counted against the target's own TN (SR3 p.182) — and two copies of one NPC
 * overwrote each other. Every per-target map is written through here.
 */
import { actorRef } from './actor-ref.mjs';

export const SpellPerTarget = {
  /** The key for one target: the same reference the card carries. */
  key(target) {
    return actorRef(target);
  },

  /** `{ key(target): value(target) }` over the targets. */
  map(targets, value) {
    return Object.fromEntries((targets ?? []).map(t => [SpellPerTarget.key(t), value(t)]));
  },
};
