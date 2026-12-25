/**
 * Open combat steps — what a chat card is still waiting on, and from whom (TODO 147).
 *
 * Reported in the 2026-09-23 trial session: in a busy fight a card still owed an answer (a soak, a
 * dodge declaration, a Drain, a Knockdown) scrolls away under newer cards and the step is lost. The
 * maintainer chose all three remedies: a "Waiting on…" panel by the combat tracker, a highlight and a
 * chat-tab count for the player a card waits on, and collapsing cards whose steps are all done.
 *
 * ⚠ **A step is a BUTTON someone owes a click on.** The registry below names them by class. Optional
 * actions (Mark prone, Sustain, healing and drug consequences, buying) are not steps — nobody is
 * waiting on them — so they are left out on purpose, and a card holding only those never collapses.
 * ⚠ **The record is the message's `acted` flag** (`sr3e.card.mark`, GM-serialised, first claim
 * stands), keyed `step:<class>:<index>`. `_usedButtons` in sr3e.js is per client and lost on reload,
 * so it cannot say what the table is still waiting on. Some buttons already recorded themselves under
 * an older key (`defender`, `soaker`); `doneBy` honours those too.
 * ⚠ **The index is the button's position among buttons of its class IN THE MESSAGE CONTENT**, the same
 * index `renderChatMessageHTML` hands to `_claimBtn`, so the panel (which reads content) and the card
 * (which reads the DOM) name the same button the same way.
 *
 * Pure: no Foundry globals. The Foundry side is scripts/SR3EOpenSteps.js.
 */

/** Button class → what the step is. `doneBy`: older acted keys that also mean "done". `recordsItself`: the
 *  button's own handler writes its step key, so the generic click listener must not (it would get there
 *  first and make the handler refuse its own click). */
export const STEP_BUTTONS = {
  'sr-dodge-declare-btn':           { icon: '🎯', label: 'Dodge or take it', doneBy: ['defender'] },
  'sr-fd-dodge-btn':                { icon: '🛡', label: 'Full Defense dodge', recordsItself: true },
  'sr-soak-btn':                    { icon: '🛡', label: 'Resist damage' },
  'sr-soak-roll-btn':               { icon: '🛡', label: 'Roll the Damage Resistance Test', doneBy: ['soaker'], recordsItself: true },
  // A grenade's NPCs, rolled by the GM in one go (TODO 249). Records ITSELF: its dialog can be cancelled, and
  // its record names any NPC the GM sent to a card of its own (`data.separate`, scripts/data/blast-batch.mjs).
  'sr-blast-npc-btn':               { icon: '💥', label: 'Roll Damage Resistance for the NPCs in the blast', recordsItself: true },
  // A held grenade (SR3 p.118, TODO 373): the GM sets it off when its Combat Phase comes.
  'sr-detonate-btn':                { icon: '💣', label: 'The grenade goes off' },
  'sr-spell-soak-btn':              { icon: '🔮', label: 'Resist the spell' },
  'sr-spell-resist-roll-btn':       { icon: '🔮', label: 'Roll the Spell Resistance Test' },
  'sr-astral-soak-btn':             { icon: '✨', label: 'Resist astral damage' },
  'sr-astral-soak-roll-btn':        { icon: '✨', label: 'Roll astral Damage Resistance', recordsItself: true },
  'sr-drain-btn':                   { icon: '⚡', label: 'Resist Drain' },
  'sr-drain-roll-btn':              { icon: '⚡', label: 'Roll the Drain Resistance Test', recordsItself: true },
  // A shock weapon's hit stuns the target unless the Body/Willpower Test shortens it (SR3 p.124-125). The Mark button
  // after it is optional, so it is not a step.
  'sr-shock-stun-btn':              { icon: '⚡', label: 'Resist the shock stun' },
  'sr-knockdown-btn':               { icon: '💥', label: 'Knockdown test', recordsItself: true },
  // Orthodox tar pit IC beat a utility: the GM's IC still has its Tar Pit Test to roll (TODO 372, SR3 p.229).
  'sr-tar-pit-btn':                 { icon: '🕸', label: 'Roll the Tar Pit Test' },
  // The IC's test against the MPCP after a ripper reaches 0 or a blaster/sparky crashes the icon (TODO 404, SR3 pp.228-229).
  'sr-orthoic-roll-btn':            { icon: '💥', label: 'Roll the IC\'s test against the MPCP' },
  // Records ITSELF, on the GM, in the same queued write as the damage (TODO 137) — see `runOnce`.
  'sr-assign-damage-btn':           { icon: '🩸', label: 'Assign the wound', recordsItself: true },
  'sr-ram-vehicle-soak-btn':        { icon: '🚗', label: 'Vehicle resists the ram' },
  // The GM owes it: whether the car stopped in time is theirs to judge (TODO 189, SR3 p.142).
  'sr-collision-resolve-btn':       { icon: '💥', label: 'Resolve the collision' },
  // Records ITSELF: the seat-belt question can be cancelled, and a step marked at the press could never be taken (2026-12-24).
  'sr-ram-passenger-resist-btn':    { icon: '🚗', label: 'Occupant resists the crash', recordsItself: true },
  'sr-matrix-ic-resist-btn':        { icon: '💻', label: 'Resist Matrix damage' },
  'sr-matrix-ic-resist-roll-btn':   { icon: '💻', label: 'Roll Matrix damage resistance' },
  'sr-matrix-decker-resist-btn':    { icon: '💻', label: 'Resist Matrix damage' },
  'sr-matrix-decker-resist-roll-btn': { icon: '💻', label: 'Roll Matrix damage resistance' },
  // A gas cloud's resistance card (SR3 p.250, TODO 164) and the GM's "who was facing the flash" tick list (p.283).
  'sr-gas-resist-btn':              { icon: '☣', label: 'Resist the gas' },
  // The Flash-Pak list can be cancelled, so it records ITSELF once answered.
  'sr-flash-btn':                   { icon: '⚡', label: 'Say who was facing the flash', recordsItself: true },
  // A roll held for Karma Pool (SR3 p.246): nothing resolves until the roller decides. Any 🍀 choice
  // on the card records this step too (sr3e.js), since a re-roll or a buy moves on to a new card.
  // The Security Sheaf's GM card (MDF p.23): 📢 Public / 🔇 Silent / ✗ No — ONE decision, so any of the three
  // finishes it (`oneOf`). Owed by the GM: the buttons carry no actor (TODO 120, the host run).
  'sheaf-activate-btn':             { icon: '🚨', label: 'Activate the Security Sheaf step', oneOf: true },
  'sr-karma-done-btn':              { icon: '🍀', label: 'Spend Karma Pool or resolve the roll' },
};

/** The payload keys that name the actor who owes the step, in order. Mirrors `_payloadActorId`
 *  in sr3e.js, plus the few cards that name their actor something else. Never `attackerActorId`:
 *  an attacker does not owe their target's defence. */
export const OWNER_KEYS = ['actorId', 'icActorId', 'vehicleActorId', 'wardActorId', 'targetActorId',
  'deckerActorId', 'passengerActorId'];

export const OpenSteps = {
  /** The label the GM's ✕ in the ⏳ panel records — "nobody will take this step". */
  DISMISSED: 'dismissed by the GM',

  /** Was this step ✕'d by the GM rather than taken? */
  isDismissed(acted, key) {
    return acted?.[key]?.label === OpenSteps.DISMISSED;
  },

  /** The acted-ledger key for the `index`-th button of `cls` on a card. */
  key(cls, index) {
    return `step:${cls}:${index}`;
  },

  /** Is this button class a step? */
  isStep(cls) {
    return Object.prototype.hasOwnProperty.call(STEP_BUTTONS, cls);
  },

  /** Which actor owes a step, from its button payload. Null when none can be named. */
  ownerId(payload) {
    if (!payload || typeof payload !== 'object') return null;
    for (const k of OWNER_KEYS) if (payload[k]) return String(payload[k]);
    return null;
  },

  /** Does this button's own handler record its step (so the generic click listener must not)? */
  recordsItself(cls) {
    return STEP_BUTTONS[cls]?.recordsItself === true;
  },

  /**
   * Run a step's action at most ONCE per card — TODO 137: a wound assigned from the chat pop-up was
   * assigned again from the chat log (another client, or after a reload, still showed a live button).
   *
   * The caller holds the card's queue, so reading the ledger, acting and recording are one step.
   * Refuses when `key` is already in the ledger (clicked before, or ✕'d by the GM). Records only when
   * the action succeeded, so a failed write leaves the button usable for a retry.
   *
   * @param {object} acted   the card's acted-ledger (not mutated)
   * @param {string} key     the step key
   * @param {object} entry   what to record under it
   * @param {() => Promise<{ok:boolean}>} act
   * @returns {Promise<object>} the action's result, plus `already: true` when refused, or `acted` (the
   *   ledger to write) when it ran and succeeded
   */
  async runOnce(acted, key, entry, act) {
    if (acted?.[key]) return { ok: false, already: true };
    const res = await act();
    if (!res?.ok) return res ?? { ok: false };
    return { ...res, acted: { ...(acted ?? {}), [key]: entry } };
  },

  /** Has this step been done, by its own key or an older one? */
  isDone(cls, index, acted = {}) {
    const a = acted ?? {};
    if (a[OpenSteps.key(cls, index)]) return true;
    // A choice between same-class buttons is one step: any of them taken finishes every one (TODO 120).
    if (STEP_BUTTONS[cls]?.oneOf && Object.keys(a).some(k => k.startsWith(`step:${cls}:`))) return true;
    return (STEP_BUTTONS[cls]?.doneBy ?? []).some(k => a[k]);
  },

  /**
   * The steps on one card.
   * @param {{cls:string, payload?:object}[]} buttons  every step button on the card, in content order
   * @param {object} acted  the message's acted-ledger
   * @returns {{cls, index, key, icon, label, ownerId, done}[]}
   */
  stepsOf(buttons = [], acted = {}) {
    const seen = {};
    const out  = [];
    for (const b of buttons) {
      if (!OpenSteps.isStep(b?.cls)) continue;
      const index = seen[b.cls] = (seen[b.cls] ?? -1) + 1;
      const def   = STEP_BUTTONS[b.cls];
      if (def.oneOf && index > 0) continue;   // one decision across its buttons: listed once (the Sheaf card's three)
      out.push({ cls: b.cls, index, key: OpenSteps.key(b.cls, index), icon: def.icon, label: def.label,
        ownerId: OpenSteps.ownerId(b.payload), done: OpenSteps.isDone(b.cls, index, acted) });
    }
    return out;
  },

  /** The steps still open. */
  open(steps = []) {
    return steps.filter(s => !s.done);
  },

  /**
   * Should the card collapse? Only when it HAD steps and every one is done. A card with no steps —
   * a roll result, a note — is never collapsed: it is something to read, not something finished.
   */
  finished(steps = []) {
    return steps.length > 0 && steps.every(s => s.done);
  },

  /** Newer messages a finished card waits for before it folds. */
  FOLD_AFTER: 2,

  /**
   * Fold this card now? Finished, AND at least `FOLD_AFTER` newer messages below it.
   *
   * ⚠ **Not the moment it finishes.** A dodge declaration clicks itself on the defender's client, so a
   * ranged attack card was finished — and folded, for everyone — the instant it was posted, before
   * anyone had read "6 hits incoming" (caught by tests/e2e/ranged.spec.mjs). A card folds once play has
   * moved past it, so the latest exchange stays readable.
   */
  shouldFold(steps = [], newerCount = 0, after = OpenSteps.FOLD_AFTER) {
    return OpenSteps.finished(steps) && (Number(newerCount) || 0) >= after;
  },

  /** How many open steps are owed by `userId`, given each owner's deciding user. */
  countFor(userId, openSteps = [], deciderOf = () => null) {
    return openSteps.filter(s => deciderOf(s.ownerId) === userId).length;
  },
};
