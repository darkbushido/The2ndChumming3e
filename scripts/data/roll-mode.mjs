/**
 * Typed (physical) dice or rolled dice — TODO 439.
 *
 * One client setting, `physicalDice`, makes typing the default for every roll that player makes; a Shift-click on a
 * roll control swaps the mode for that one roll. Pure: the Foundry side is `SR3EActor.physicalMode` /
 * `SR3EActor.firstDice` (the one place a roll's first dice come from) and the click listener in sr3e.js.
 *
 * ⚠ This module is per browser and holds only what the CURRENT click started: whether Shift was held, which chat
 * button was claimed, and which pool dice were spent. `rolled()` clears it when a roll lands, so a cancel can never
 * undo an earlier roll.
 */

/** The effective mode: the setting, swapped by a Shift-click. */
export const usesTypedDice = (setting, swap) => !!setting !== !!swap;

/** The dice a typed result stands for. `typed` marks faces that were never really rolled. */
export function typedDice(pool, successes) {
  return Array.from({ length: pool }, (_, i) => ({
    index:          i,
    total:          i < successes ? 4 : 1,
    faces:          [i < successes ? 4 : 1],
    isOne:          false,
    needsExplosion: false,
    done:           true,
    success:        i < successes,
    typed:          true,
  }));
}

const fresh = () => ({ shift: false, control: null, claim: null, spends: [] });
let state = fresh();

export const RollClicks = {
  /**
   * A real (trusted) click anywhere. Outside a dialog it starts over: the Shift of this click is the swap, and
   * nothing spent or claimed before belongs to it. Inside a dialog (a roll window's Confirm) it only ever ADDS
   * Shift, so a plain Confirm keeps the Shift that opened the window.
   */
  note({ shift = false, inDialog = false, control = null } = {}) {
    if (inDialog) { if (shift) state.shift = true; return; }
    state = { ...fresh(), shift: !!shift, control };
  },

  shiftHeld: () => state.shift,

  /**
   * A one-shot chat button was claimed: a new action. `claim` is `{ messageId, key, btn, html }`. The button becomes
   * the control even when the card clicked it itself (the dodge declaration does), which `note` never sees.
   */
  claim(claim) {
    state.claim   = { ...claim, marks: [] };
    state.control = claim.btn;
    state.spends  = [];
  },

  /** This client recorded `role` on a card — undone with the claim if the roll is cancelled. */
  marked(messageId, role) {
    if (state.claim?.messageId === messageId) state.claim.marks.push(role);
  },

  /** This client spent `n` pool dice. */
  spent(actor, pool, n) {
    if (n > 0) state.spends.push({ actor, pool, n });
  },

  /** A roll landed: nothing before this point can be handed back, and a Shift is used up. */
  rolled() {
    state = { ...fresh(), control: state.control };
  },

  /**
   * A typed-dice window was cancelled. Returns what to undo. The claim is returned only when its button is still the
   * last thing clicked, so cancelling a later sheet roll never re-arms an old card.
   */
  cancel() {
    const { claim, spends, control } = state;
    state = { ...fresh(), control };
    return { claim: claim && claim.btn === control ? claim : null, spends };
  },
};
