/**
 * GM-authoritative RPC for SR3E, built on Foundry v14 core user queries.
 *
 * THERE IS NO CUSTOM SOCKET, AND YOU SHOULD NOT ADD ONE. Core's `User#query`
 * (`client/documents/user.mjs:289`) already provides correlation ids
 * (`foundry.utils.randomID()` at :308), server-routed point-to-point delivery
 * rather than a broadcast every client must filter, a native `timeout`,
 * immediate rejection when the recipient is not active (:306), and error
 * propagation across the wire (`users.mjs:228-234` wraps the handler and returns
 * `{status:'fulfilled'|'rejected'}`, which the caller rethrows).
 *
 * `QUERY_USER` defaults to `USER_ROLES.PLAYER` (`common/constants.mjs:1409`), so
 * a player may query the GM with no permission work — but it IS revocable by the
 * GM in permission config, hence the `hasPermission` check in `asGM`.
 *
 * ── Why intents, not changes-objects ──────────────────────────────────────────
 * Relaying `{'system.combatPoolSpent': 3}` would be a silent correctness bug.
 * Two clients each read `combatPoolSpent: 0`, each compute `0 + 3`, and each send
 * the absolute `3`. Six dice were declared; three are charged. Serialising the
 * writes cannot help — the stale read already happened on the sender.
 *
 * So accumulating operations relay INTENT (`{pool:'combat', n:3}`) and the GM
 * re-enters the local helper, reading live data inside a per-document queue.
 * `sr3e.actor.set` is reserved for genuinely idempotent absolute writes and
 * REFUSES accumulator keys loudly rather than corrupting them quietly.
 *
 * Handlers are registered on EVERY client at init — a non-GM client must be able
 * to answer a relayed decision in later stages. Whether a handler may WRITE is
 * decided inside the handler by `assertActiveGM()`, never by registration.
 */

import { Funds } from './data/funds.mjs';
import { actorFrom } from './data/actor-ref.mjs';
import { Movement } from './data/movement.mjs';
import { GrantedOwnership } from './data/granted-ownership.mjs';

/** Tagged so callers can distinguish "no GM connected" from a handler failure. */
export class SR3EGMUnavailable extends Error {
  constructor(message = 'No GM is connected — combat state cannot be updated.') {
    super(message);
    this.name = 'SR3EGMUnavailable';
  }
}

/**
 * Keys that ACCUMULATE and must never be relayed as absolutes through
 * `sr3e.actor.set`. Each needs an intent verb instead. Kept as an explicit list
 * so adding a persisted counter and forgetting to route it fails loudly on the
 * first multiplayer write rather than silently losing dice.
 */
const SR3E_ACCUMULATORS = new Set([
  'system.combatPoolSpent',
  'system.spellPoolSpent',
  'system.astralPoolSpent',
  'system.initiatePoolSpent',
  'system.hackingPoolSpent',
  'system.spellDefensePool',
  'system.reflectingPool',
  'system.woundValue',
  'system.damage',
  'system.damage.value',
]);

/** `system.wounds.<track>.value` is an accumulator too, but the track varies. */
const SR3E_ACCUMULATOR_RE = /^system\.wounds\.[^.]+\.value$/;

/* -------------------------------------------------------------------------- */

/** Per-document write serialisation. Module-scoped, matching the `_usedButtons` pattern in sr3e.js. */
const _chains = new Map();

export class SR3EQueue {
  /**
   * Serialise work per document key.
   *
   * CRITICAL: the READ must happen INSIDE `fn`, not be captured before the call.
   * Queueing a pre-computed value preserves ordering while doing nothing about
   * staleness, which is the bug this exists to prevent.
   *
   * @param {string} key  document uuid
   * @param {() => Promise<any>} fn
   * @returns {Promise<any>}
   */
  static run(key, fn) {
    const prev   = _chains.get(key) ?? Promise.resolve();
    // Run regardless of whether the predecessor resolved or rejected — one
    // failed write must not wedge every later write to the same document.
    const result = prev.then(fn, fn);
    const tail   = result.catch(() => {});
    _chains.set(key, tail);
    tail.then(() => { if (_chains.get(key) === tail) _chains.delete(key); });
    return result;
  }
}

/* -------------------------------------------------------------------------- */

/** Receiver-side dedupe: request id → in-flight promise. Bounded, FIFO-trimmed. */
const _seen = new Map();
const _SEEN_MAX = 200;

/**
 * exchangeId → open DialogV2, so a decision that has been resolved elsewhere can
 * actively close the now-pointless dialog instead of leaving it stacked. Three
 * exchanges in a round would otherwise leave three stale modals on the defender,
 * who then answers the wrong one.
 */
const _openDialogs = new Map();

/*
 * There is deliberately NO pending-negotiation registry any more.
 *
 * The two-phase negotiate/commit split existed because the defender's pool was
 * reserved during negotiation, before the attacker's remaining abort paths — so a
 * cancelled attack could burn someone else's resources. Moving the dodge to AFTER
 * the attack roll (SR3 sequence step 4) removes the reservation entirely:
 * `sr3e.attack.negotiate` now only reads a target number and writes nothing at all,
 * and the defender's pool is spent by `SR3EActor.handleDodgeDeclare` at the moment
 * they choose to spend it. Nothing is ever held in limbo, so nothing needs reaping.
 */

export class SR3EQuery {

  /* ---------------------------------------------------------------- */
  /*  Helpers                                                           */
  /* ---------------------------------------------------------------- */

  /**
   * Throw unless this client is the elected GM.
   *
   * Re-checked on ARRIVAL, not just before sending: the election can change
   * between the sender's emit and our receipt, and a client that has just lost
   * the election must not perform the write.
   */
  static assertActiveGM() {
    if (!game.users.activeGM?.isSelf) {
      throw new SR3EGMUnavailable('SR3E | write refused: this client is not the active GM.');
    }
  }

  /**
   * Write an actor the clicker may not own — an enemy spirit being banished, a host, another rigger's vehicle: an owner writes directly,
   * anyone else through the GM. For plain values only: what accumulates (wounds, spent pools) has its own intent verb, and `actor.set` refuses it.
   */
  static async setActor(actor, changes) {
    return actor.isOwner ? actor.update(changes) : SR3EQuery.asGM('sr3e.actor.set', { uuid: actor.uuid, changes });
  }

  /** An actor the GM's client just made, once this client has it too: the answer to a query can arrive before the new document does. */
  static async whenHere(id, tries = 100) {
    if (!id) return null;
    for (let i = 0; i < tries && !game.actors.get(id); i++) {
      await new Promise(resolve => { setTimeout(resolve, 50); });
    }
    return game.actors.get(id) ?? null;
  }

  /**
   * Resolve a document from a uuid, tolerating a bare actor id so existing
   * chat-card payloads (which carry `actorId`) keep working unchanged.
   * @param {string} ref
   * @returns {Document|null}
   */
  static resolve(ref) {
    if (!ref || typeof ref !== 'string') return null;
    // Already id-then-uuid on its own (any document, not only actors), so it keeps the plain lookup.
    const byId = game.actors?.get(ref);
    if (byId) return byId;
    try { return fromUuidSync(ref) ?? null; } catch { return null; }
  }

  /**
   * Does a player own this actor? — for the GM TN windows (TODO 94).
   *
   * ⚠ **Not `actor.hasPlayerOwner`.** That resolves through `ownership.default`, so in a world
   * whose Actors directory defaults to Owner — a common setup — every goon reads as a player's,
   * and "player" mode would open the window for every NPC-vs-NPC swing. Same trap, same fix, as
   * `deciderFor` below: an assigned character, or an EXPLICIT Owner entry for a non-GM user.
   * Offline players still count — the GM attacking an absent player's PC wants the breakdown too.
   * @param {Actor|null} actor
   */
  static isPlayerCharacter(actor) {
    if (!actor) return false;
    const OWNER = globalThis.CONST?.DOCUMENT_OWNERSHIP_LEVELS?.OWNER ?? 3;
    const users = typeof game.users?.some === 'function' ? game.users : [];
    return users.some(u => !u.isGM
      && (u.character?.id === actor.id || actor.ownership?.[u.id] === OWNER));
  }

  /**
   * Does the GM's TN window open? · the `gmApprovesTN` setting (TODO 50, TODO 94)
   *
   * - `off`    — never.
   * - `always` — every attack, the GM's own included.
   * - `player` (default) — whenever a **player's character is involved on either side**: a player
   *   attacking, OR the GM attacking a PC. It skips only NPC against NPC.
   *
   * ⚠ Keyed on who is INVOLVED, not who is asking. It used to skip whenever the requester was a
   * GM, so the GM attacking a player got no breakdown of the difficulty — reported in play as
   * TODO 94, when that breakdown is exactly what the GM wants in front of a player.
   */
  static gmWindowOpens(mode, { requesterIsGM = false, playerInvolved = false } = {}) {
    if (mode === 'off')    return false;
    if (mode === 'always') return true;
    return !requesterIsGM || playerInvolved;
  }

  /**
   * The single user who decides for this actor.
   * Assigned character → EXPLICIT connected owner → active GM → null.
   *
   * Two things here are deliberate and must not be "simplified":
   *
   * 1. `ownership[u.id] === OWNER`, **not** `testUserPermission(u, 'OWNER')`.
   *    `testUserPermission` resolves `ownership[user.id] ?? ownership.default`
   *    (`common/abstract/document.mjs:390`), so in a world whose Actors directory
   *    default ownership is Owner — a common setup — it is true for EVERY player,
   *    and a random player would be handed the dodge dialog for a goon they have
   *    never seen. Requiring an explicit entry stops `default` sweeping the table in.
   *
   * 2. `getDesignatedUser`, **not** `find`. Core's documented, deterministic,
   *    role-ranked selector (`users.mjs:87`; `activeGM` is built on it). `find`
   *    order is arbitrary when two players co-own a drone.
   *
   * `u.active` excludes offline owners, so a disconnected player's PC falls to the
   * GM automatically — the standing ruling, for free.
   *
   * @param {Actor} actor
   * @returns {string|null} userId, or null when no GM is connected either
   */
  static deciderFor(actor) {
    if (!actor) return game.users.activeGM?.id ?? null;
    const assigned = game.users.find(u => u.active && !u.isGM && u.character?.id === actor.id);
    if (assigned) return assigned.id;
    const OWNER = CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER;
    const explicit = game.users.getDesignatedUser(
      u => u.active && !u.isGM && actor.ownership?.[u.id] === OWNER);
    return explicit?.id ?? game.users.activeGM?.id ?? null;
  }

  /**
   * Ask a SPECIFIC user to make a decision, with a conservative fallback.
   *
   * Reaper rule (see plan §1.5): on timeout or an unreachable decider, **fill the
   * missing slot with `opts.fallback` and resolve — never cancel.** Under a relay,
   * letting a defender's cancelled dialog abort the attack would let any defender
   * kill an attacker's turn with one click, and an AFK defender would do it by
   * doing nothing.
   *
   * @param {string|null} userId
   * @param {string} verb
   * @param {object} data
   * @param {object} [opts]
   * @param {number} [opts.timeout=300000]  Matches the GM window in Stage 3 — unequal
   *   deadlines silently discard the slower participant's answer.
   * @param {*} [opts.fallback]
   */
  static async ask(userId, verb, data, opts = {}) {
    const timeout  = opts.timeout ?? 300_000;
    const fallback = opts.fallback;
    const user     = userId ? game.users.get(userId) : null;
    if (!user?.active) return fallback;

    const payload = { rid: foundry.utils.randomID(), ...data };
    try {
      if (user.isSelf) {
        const handler = CONFIG.queries[verb];
        if (!handler) throw new Error(`SR3E | no handler registered for '${verb}'`);
        return await handler(payload, { user: game.user, timeout });
      }
      return await user.query(verb, payload, { timeout });
    } catch (err) {
      console.warn(`SR3E | '${verb}' to ${user.name} failed or timed out — using the safe default.`, err);
      return fallback;
    }
  }

  /** Tell a client to close a decision dialog it no longer needs to answer. */
  static async withdraw(userId, exchangeId, reason) {
    const user = userId ? game.users.get(userId) : null;
    if (!user?.active) return;
    try {
      if (user.isSelf) return CONFIG.queries['sr3e.dialog.withdraw']({ exchangeId, reason }, { user: game.user });
      await user.query('sr3e.dialog.withdraw', { exchangeId, reason }, { timeout: 5000 });
    } catch { /* the dialog is already gone, or the user left — nothing to do */ }
  }

  /**
   * Return the same promise for a repeated request id rather than running the
   * handler twice. Belt-and-braces — core's query layer is server-acked and
   * should not redeliver — but a duplicated write here costs real dice.
   * @param {string|undefined} key
   * @param {() => Promise<any>} fn
   */
  static once(key, fn) {
    if (!key) return fn();
    if (_seen.has(key)) return _seen.get(key);
    const p = fn();
    _seen.set(key, p);
    if (_seen.size > _SEEN_MAX) _seen.delete(_seen.keys().next().value);
    return p;
  }

  /**
   * Send an intent to the elected GM, or run it locally when we ARE the GM.
   *
   * The local short-circuit matters: a solo or GM-only world does zero round
   * trips and behaves exactly as it did before this layer existed.
   *
   * @param {string} verb   e.g. 'sr3e.pool.spend'
   * @param {object} data
   * @param {object} [opts]
   * @param {number} [opts.timeout=10000]
   * @returns {Promise<any>}
   * @throws {SR3EGMUnavailable} when no GM is connected
   */
  static async asGM(verb, data, opts = {}) {
    const timeout = opts.timeout ?? 10000;
    // `_requesterId` lets a GM-side handler tell who asked, which the gmApprovesTN
    // 'player' mode needs — `user` in the handler context is the sender, but the
    // local short-circuit below bypasses that path entirely.
    const payload = { rid: foundry.utils.randomID(), _requesterId: game.user.id, ...data };

    // Two attempts: the GM election can change between reading activeGM and the
    // query landing, which core surfaces as a "not active"/"disconnected" reject.
    for (let attempt = 0; attempt < 2; attempt++) {
      const gm = game.users.activeGM;
      if (!gm) throw new SR3EGMUnavailable();

      if (gm.isSelf) {
        const handler = CONFIG.queries[verb];
        if (!handler) throw new Error(`SR3E | no handler registered for '${verb}'`);
        return handler(payload, { user: game.user, timeout });
      }

      if (!game.user.hasPermission('QUERY_USER')) {
        throw new SR3EGMUnavailable(
          'SR3E | your user lacks the "Query User" permission, so combat updates cannot reach the GM. Ask the GM to enable it.'
        );
      }

      try {
        return await gm.query(verb, payload, { timeout });
      } catch (err) {
        const msg = String(err?.message ?? err);
        if (attempt === 0 && /not active|disconnect/i.test(msg)) continue;  // re-elect and retry
        throw err;
      }
    }
    throw new SR3EGMUnavailable();
  }

  /**
   * A chat card for the GMs' eyes only. ⚠ Foundry shows a whisper to its AUTHOR as well as to those it names, so a "GM only" card
   * created on a player's client is read by that player. The GM's client creates it instead; with no GM on, it is posted blind.
   * @param {{ content: string, speaker?: object, style?: number }} data
   */
  static async whisperGM(data) {
    const whisper = game.users.filter(u => u.isGM).map(u => u.id);
    if (game.user.isGM) return ChatMessage.create({ ...data, whisper });
    if (!game.users.activeGM) return ChatMessage.create({ ...data, whisper, blind: true });
    const { content, speaker, style } = data;
    return SR3EQuery.asGM('sr3e.gm.whisper', { content, speaker, style });
  }

  /* ---------------------------------------------------------------- */
  /*  Handler registration                                              */
  /* ---------------------------------------------------------------- */

  /**
   * Register every `CONFIG.queries` handler.
   * MUST be called from `Hooks.once('init')` — if it slips to `ready`, a fast
   * click during world load reaches a verb nobody is listening for.
   */
  static register() {

    /**
     * When the answering client loaded the system's code.
     *
     * Diagnostic only — it reads nothing and writes nothing. It exists because a client
     * running stale code makes a CORRECT fix look broken on someone else's screen, and
     * nothing else in the system can see that. The e2e preflight asks the active GM (who
     * executes every authoritative write) and compares the answer to the files' mtime.
     */
    CONFIG.queries['sr3e.debug.loadedAt'] = async () => ({
      loadedAt: game.sr3e?.loadedAt ?? 0,
      user:     game.user.name,
    });

    /** Spend from a pool. Relays INTENT; the GM clamps against live data. */
    CONFIG.queries['sr3e.pool.spend'] = async ({ rid, uuid, pool, n }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const actor = SR3EQuery.resolve(uuid);
      if (!actor) throw new Error(`SR3E | pool.spend: unknown actor '${uuid}'`);
      const fn = {
        combat:       'spendCombatPool',
        control:      'spendControlPool',
        spell:        'spendSpellPool',
        astral:       'spendAstralPool',
        initiate:     'spendInitiatePool',
        hacking:      'spendHackingPool',
        spellDefense: 'useSpellDefenseDice',
        reflecting:   'useReflectingDice',
      }[pool];
      if (!fn) throw new Error(`SR3E | pool.spend: unknown pool '${pool}'`);
      // Re-enters the helper, which takes its local branch here and reads live.
      return { spent: await actor[fn](n, { remote: true }) };
    });

    /** Give dice back to a pool after a cancelled roll. Relays INTENT (`n`), never the new total. */
    CONFIG.queries['sr3e.pool.refund'] = async ({ rid, uuid, pool, n }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const actor = SR3EQuery.resolve(uuid);
      if (!actor) throw new Error(`SR3E | pool.refund: unknown actor '${uuid}'`);
      await actor.refundPool(pool, n);
      return { ok: true };
    });

    /**
     * Give a free spirit Good Karma (MitS p.116, TODO 219). Relays INTENT (`add`), never the new total: two donors paying
     * the same spirit at once would each send an absolute and one gift would vanish. The GM adds to the live balance, and a
     * spirit that was not yet marked free becomes one (Spirit Energy 1) — only the GM can pick such a spirit.
     */
    CONFIG.queries['sr3e.spirit.karma'] = async ({ rid, uuid, add }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const spirit = SR3EQuery.resolve(uuid);
      if (!spirit) throw new Error(`SR3E | spirit.karma: unknown actor '${uuid}'`);
      const SYS = 'The2ndChumming3e';
      return SR3EQueue.run(spirit.uuid, async () => {
        const have = Number(spirit.getFlag(SYS, 'spiritKarma')) || 0;
        const karma = have + Math.max(0, Math.trunc(Number(add) || 0));
        const changes = { [`flags.${SYS}.spiritKarma`]: karma };
        if (!spirit.getFlag(SYS, 'free')) {
          changes[`flags.${SYS}.free`] = true;
          changes[`flags.${SYS}.spiritEnergy`] = Math.max(1, Number(spirit.getFlag(SYS, 'spiritEnergy')) || 0);
        }
        await spirit.update(changes);
        return { karma };
      });
    });

    /** Take a step or a corner back off a card, for a typed roll that was cancelled (TODO 439). */
    CONFIG.queries['sr3e.card.unmark'] = async ({ rid, messageId, roles }) =>
      SR3EQuery.once(rid, () => SR3EQueue.run(`card:${messageId}`, async () => {
        SR3EQuery.assertActiveGM();
        const msg = game.messages.get(messageId);
        if (!msg) throw new Error(`SR3E | card.unmark: unknown message '${messageId}'`);
        const update = {};
        for (const role of roles ?? []) update[`flags.The2ndChumming3e.acted.-=${role}`] = null;
        await msg.update(update);
        return { ok: true };
      }));

    /**
     * Record that someone has acted on a chat card, so the WHOLE TABLE can see it (TODO 42).
     *
     * The one-shot guard in sr3e.js (`_usedButtons` + `btn.disabled`) is per client by
     * construction: it exists to stop one browser double-firing when the pop-up and the chat
     * log both render the same card. It communicates nothing. So a player could click Dodge
     * and the GM's copy of the card would still show a live button, with no way to tell
     * "thinking" from "already answered".
     *
     * Message FLAGS fix that because they are document data — Foundry syncs them and
     * re-renders the message on every client. Only a GM may update a message they do not
     * own, hence the routing.
     *
     * Writes are merged rather than replaced, and an already-marked role is returned
     * untouched, so a double click cannot overwrite who acted first. That matters for
     * [#24]'s "last one to submit triggers the roll" — the ledger has to be append-only or
     * the winner of a race decides the order.
     */
    // ⚠ Queued PER MESSAGE (TODO 147). It read the flag, cloned it and wrote it back, so two marks on
    // one card arriving together — a step and a two-corner submission, or two players' steps — could
    // each write a ledger missing the other's entry. Open-step marks made that race common.
    CONFIG.queries['sr3e.card.mark'] = async ({ rid, messageId, role, label, data }) =>
      SR3EQuery.once(rid, () => SR3EQueue.run(`card:${messageId}`, async () => {
        SR3EQuery.assertActiveGM();
        const msg = game.messages.get(messageId);
        if (!msg) throw new Error(`SR3E | card.mark: unknown message '${messageId}'`);
        if (!role) throw new Error('SR3E | card.mark: a role is required');

        const acted = foundry.utils.deepClone(
          msg.getFlag('The2ndChumming3e', 'acted') ?? {});
        if (acted[role]) return { acted, already: true };   // first claim stands

        // `data` carries a side's SUBMITTED VALUES for two-corner cards (TODO 24). It lives
        // here rather than being re-read from the DOM at resolution time because the DOM
        // belongs to whichever client happens to resolve — which is the original bug: one
        // player's browser supplied both corners' pool, TN and damage.
        acted[role] = { label: label ?? role, at: Date.now(), ...(data ? { data } : {}) };
        await msg.setFlag('The2ndChumming3e', 'acted', acted);
        return { acted, already: false };
      }));

    /**
     * One side of an opposed roll has finished its explosions (F4) — or the GM resolves now.
     *
     * The ⏳ card's flag holds both sides' dice. The two sides usually explode on DIFFERENT
     * clients, so only a single serialised writer can see when both are in: the GM, queued
     * per message so two sides settling at once cannot overwrite each other. The side that
     * completes the set posts the result, once — `resolved` makes a late or repeated settle
     * a no-op.
     */
    CONFIG.queries['sr3e.opposed.settle'] = async ({ rid, messageId, side, dice, force = false }) =>
      SR3EQuery.once(rid, () => SR3EQueue.run(`opposed:${messageId}`, async () => {
        SR3EQuery.assertActiveGM();
        const msg = game.messages.get(messageId);
        if (!msg) throw new Error(`SR3E | opposed.settle: unknown message '${messageId}'`);
        const record = msg.getFlag('The2ndChumming3e', 'opposed');
        if (!record) throw new Error(`SR3E | opposed.settle: '${messageId}' is not an opposed roll`);
        const A = game.sr3e.SR3EActor;
        const { record: next, complete, changed } = A.settleOpposed(record, side, dice, { force });
        if (!changed) return { resolved: !!record.resolved };
        await msg.update({
          content: A._opposedPendingHtml(next),
          'flags.The2ndChumming3e.opposed': next,
        });
        if (complete) await A.postOpposedResult(next.kind, next.ctx, next.atk.dice, next.def.dice);
        return { resolved: complete };
      }));

    /** Reset a pool to zero. Idempotent, but routed for consistency. */
    CONFIG.queries['sr3e.pool.refresh'] = async ({ rid, uuid, pool }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const actor = SR3EQuery.resolve(uuid);
      if (!actor) throw new Error(`SR3E | pool.refresh: unknown actor '${uuid}'`);
      const fn = {
        combat:  'refreshCombatPool',
        control: 'refreshControlPool',
        spell:   'refreshSpellPool',
        astral:  'refreshAstralPool',
        initiate: 'refreshInitiatePool',
        hacking: 'refreshHackingPool',
      }[pool];
      if (!fn) throw new Error(`SR3E | pool.refresh: unknown pool '${pool}'`);
      await actor[fn]();
      return { ok: true };
    });

    /**
     * Absolute, non-accumulating writes only. Refuses accumulators loudly.
     *
     * `allowAbsolute` is a deliberate, per-call escape hatch for keys that are
     * usually read-modify-write but are genuinely being SET here. The only
     * current users are `commitSpellDefense` (writes a freshly declared total,
     * not a delta off the current value) and `clearSpellDefense` (writes a
     * constant 0). Listing the key at the call site keeps the exception visible
     * and auditable instead of quietly removing the key from the guard.
     */
    CONFIG.queries['sr3e.actor.set'] = async ({ rid, uuid, changes, allowAbsolute = [] }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const allow = new Set(allowAbsolute);
      for (const k of Object.keys(changes ?? {})) {
        if (allow.has(k)) continue;
        if (SR3E_ACCUMULATORS.has(k) || SR3E_ACCUMULATOR_RE.test(k)) {
          const msg = `SR3E | '${k}' accumulates and must not use actor.set — add an intent verb.`;
          ui.notifications?.error(msg);
          throw new Error(msg);
        }
      }
      const doc = SR3EQuery.resolve(uuid);
      if (!doc) throw new Error(`SR3E | actor.set: unknown document '${uuid}'`);
      await SR3EQueue.run(doc.uuid, () => doc.update(changes));
      return { ok: true };
    });

    /**
     * Create an actor on the GM's client, optionally linking it as a driver · TODO 71
     *
     * ⚠ **The only document-CREATING verb in this file, and it exists because creation is a
     * permission a player does not have.** `Actor.create` requires `ACTOR_CREATE`, which the
     * base Player role lacks, so the Vehicles tab's "+ Create & Assign" button rendered for
     * everyone and threw for everyone but the GM. This path predates the query layer and was
     * the last authoritative write in the system still running on the clicking client.
     *
     * ⚠ **Ownership is the half that is easy to forget.** Creating the actor is not enough —
     * without an ownership grant the vehicle appears on the player's sheet and refuses to
     * roll, which looks like a *second* bug. The requester is given OWNER.
     *
     * ⚠ **`isTemplate` is force-cleared on a compendium copy.** The `preCreateActor` hook in
     * `sr3e.js` flags anything with a `_stats.compendiumSource` as a template so it stays out
     * of targeting dialogs — correct for the pack entry, wrong for a working vehicle made
     * from one. The flag is set in the payload AND after creation, because the hook runs on
     * the GM's client and wins the race against the payload.
     *
     * ⚠ **THREE call sites had this bug, and only one was reported.** The character sheet's
     * "+ Add Vehicle" came from play; both "deploy template" buttons — on the character sheet
     * and the vehicle sheet — were found by `tests/gm-writes.test.mjs` the moment it existed.
     * That is why this is `actor.create` and not `vehicle.create`: template deploy copies
     * characters and NPCs too, and a vehicle-shaped verb would have left those two behind.
     *
     * ⚠ **One verb, because the ownership grant is the half that gets forgotten.** Three
     * variants would each have to remember it; the reported bug's twin is a vehicle that
     * appears on a player's sheet and refuses to roll.
     *
     * @param {string} [driverActorId]  the character to link as driver, if any
     * @param {string} [source]         `'packCollection|docId'`, or omitted
     * @param {string} [fromActorId]    an existing actor to copy (template deploy)
     * @param {string} [name]           name override, and the name for a blank vehicle
     * @param {object} [set]            Meet the contact (TODO 262): `{ img, tokenImg, metatype, gender, ethnicity }`.
     *   ⚠ A WHITELIST — anything else in `set` is ignored, so the verb cannot become a general write.
     * @returns {{uuid: string, id: string}}
     */
    CONFIG.queries['sr3e.actor.create'] = async ({ rid, driverActorId, source, fromActorId,
                                                     name, set, _requesterId }) =>
      SR3EQuery.once(rid, async () => {
        SR3EQuery.assertActiveGM();

        let data;
        if (fromActorId) {
          const from = actorFrom(fromActorId);
          if (!from) throw new Error(`SR3E | vehicle.create: unknown actor '${fromActorId}'`);
          data = from.toObject();
          delete data._id;
          // ⚠ `_stats` carries `compendiumSource`, which is what `preCreateActor` reads to flag
          // a document as a template. Copying it makes every deployed copy a template again.
          delete data._stats;
          // …and the 📒 Ledger is the source's history, not the copy's (TODO 193). With `_stats`
          // gone, `Ledger.inherited` in the `preCreateActor` hook cannot tell this is a copy.
          if (data.system) data.system.ledger = [];
        } else if (source) {
          const [collection, docId] = String(source).split('|');
          const pack = game.packs.get(collection);
          if (!pack) throw new Error(`SR3E | vehicle.create: unknown pack '${collection}'`);
          const doc = await pack.getDocument(docId);
          if (!doc) throw new Error(`SR3E | vehicle.create: '${docId}' not in ${collection}`);
          data = doc.toObject();
          delete data._id;
        } else {
          data = { name: String(name || 'New Vehicle').trim() || 'New Vehicle', type: 'vehicle' };
        }

        // ⚠ The name applies to EVERY branch, and the token's with it. It used to apply only to a copy,
        // so Meet the contact's NPC from a pack kept the archetype's name ("Dock Worker", 2026-10-25).
        const newName = String(name ?? '').trim();
        if (newName) {
          data.name = newName;
          foundry.utils.setProperty(data, 'prototypeToken.name', newName);
        }

        if (set && typeof set === 'object') {
          if (typeof set.img === 'string' && set.img) data.img = set.img;
          if (typeof set.tokenImg === 'string' && set.tokenImg) foundry.utils.setProperty(data, 'prototypeToken.texture.src', set.tokenImg);
          for (const key of ['metatype', 'gender', 'ethnicity']) {
            if (typeof set[key] === 'string') foundry.utils.setProperty(data, `system.${key}`, set[key]);
          }
        }

        foundry.utils.setProperty(data, 'flags.The2ndChumming3e.isTemplate', false);
        // ⚠ Only when asked. A template deploy of a CHARACTER must not acquire a driver field.
        if (driverActorId) foundry.utils.setProperty(data, 'system.driverActorId', driverActorId);

        // Grant the requester OWNER so the vehicle they just made is theirs to drive.
        if (_requesterId && _requesterId !== game.user.id) {
          data.ownership = { ...(data.ownership ?? {}),
            [_requesterId]: CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER };
        }

        const created = await Actor.implementation.create(data);
        if (!created) throw new Error('SR3E | vehicle.create: creation returned nothing');

        // ⚠ AFTER creation as well: `preCreateActor` sets isTemplate from the compendium
        // source on this client, overwriting what the payload asked for.
        if (created.getFlag('The2ndChumming3e', 'isTemplate')) {
          await created.setFlag('The2ndChumming3e', 'isTemplate', false);
        }
        return { uuid: created.uuid, id: created.id };
      });

    /**
     * Link an EXISTING vehicle to a driver · TODO 71
     *
     * ⚠ **Separate from `actor.set` because it also grants ownership**, which that verb has no
     * business doing. A GM who has already built the team's Bulldog can hand it to the rigger
     * from the rigger's own sheet; before this the link could only be made from the vehicle
     * side, which is why the feature read as missing rather than inverted.
     */
    CONFIG.queries['sr3e.vehicle.link'] = async ({ rid, vehicleId, driverActorId, _requesterId }) =>
      SR3EQuery.once(rid, async () => {
        SR3EQuery.assertActiveGM();
        const vehicle = actorFrom(vehicleId);
        if (!vehicle || vehicle.type !== 'vehicle') {
          throw new Error(`SR3E | vehicle.link: '${vehicleId}' is not a vehicle`);
        }
        const changes = { 'system.driverActorId': driverActorId ?? '' };
        // An empty driver is an UNLINK (TODO 107): it also clears the control mode, and it must
        // NOT hand the requester ownership — that grant exists so a newly linked vehicle rolls.
        if (!driverActorId) changes['system.controlMode'] = '';
        if (driverActorId && _requesterId && _requesterId !== game.user.id
            && !vehicle.testUserPermission(game.users.get(_requesterId), 'OWNER')) {
          changes.ownership = { ...(vehicle.ownership ?? {}),
            [_requesterId]: CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER };
        }
        await SR3EQueue.run(vehicle.uuid, () => vehicle.update(changes));
        return { uuid: vehicle.uuid, id: vehicle.id };
      });

    /**
     * Draw a circle or lodge tile on a scene · TODO 311. A base Player lacks TILE_CREATE, so the tiles ride to the GM's client.
     * ⚠ A WHITELIST: only tiles carrying a `magicPlace` flag, at most four, only on the requester's own actor (or any, for a GM) —
     * the verb cannot become a general Tile writer.
     */
    CONFIG.queries['sr3e.tile.place'] = async ({ rid, sceneId, actorRef: ref, tiles, _requesterId }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const scene = game.scenes.get(sceneId);
      if (!scene) throw new Error(`SR3E | tile.place: unknown scene '${sceneId}'`);
      const who = game.users.get(_requesterId);
      const actor = actorFrom(ref);
      if (!who || (!who.isGM && !(actor && actor.testUserPermission(who, 'OWNER')))) throw new Error('SR3E | tile.place: requester does not own that actor');
      const list = (Array.isArray(tiles) ? tiles : []).slice(0, 4).filter(t => t?.flags?.The2ndChumming3e?.magicPlace);
      if (!list.length) throw new Error('SR3E | tile.place: no magic-place tile to draw');
      const made = await scene.createEmbeddedDocuments('Tile', list);
      return { ok: true, ids: made.map(t => t.id) };
    });

    /**
     * Summon and dismiss a spirit, place a ward (found by simulated play 2026-12-23). Creating or deleting an Actor needs a permission
     * the base Player role lacks, so a player's Confirm Summoning made nothing. ⚠ Each verb builds its own document — it never takes actor
     * data from the caller — and refuses a requester who does not own the conjurer (or, to dismiss, the spirit).
     */
    const mayUse = (requesterId, actor) => GrantedOwnership.allowed(game.users.get(requesterId), actor, (a, u) => a.testUserPermission(u, 'OWNER'));
    CONFIG.queries['sr3e.spirit.summon'] = async ({ rid, conjurerRef, spiritTypeKey, force, services, flesh, insectSkill, combatId, _requesterId }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const conjurer = actorFrom(conjurerRef);
      if (!mayUse(_requesterId, conjurer)) throw new Error('SR3E | spirit.summon: requester does not own the conjurer');
      const spirit = await game.sr3e.SR3ESpiritSummoning._summonAsGM({ conjurer, spiritTypeKey, force, services, flesh, insectSkill, combatId, requesterId: _requesterId });
      return { id: spirit.id };
    });
    CONFIG.queries['sr3e.spirit.dismiss'] = async ({ rid, spiritRef, _requesterId }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const spirit = actorFrom(spiritRef);
      if (!spirit) return { ok: true };   // already gone
      if (!game.sr3e.SR3ESpiritSummoning._spiritFlag(spirit, 'isSpirit')) throw new Error('SR3E | spirit.dismiss: that actor is not a summoned spirit');
      if (!mayUse(_requesterId, spirit)) throw new Error('SR3E | spirit.dismiss: requester does not own that spirit');
      await game.sr3e.SR3ESpiritSummoning._dismissAsGM(spirit);
      return { ok: true };
    });
    CONFIG.queries['sr3e.ward.place'] = async ({ rid, casterRef, sceneId, center, force, wardType, isPermanent, weeks, areaRadius, _requesterId }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const caster = actorFrom(casterRef);
      if (!caster || !mayUse(_requesterId, caster)) throw new Error('SR3E | ward.place: requester does not own the caster');
      const ward = await game.sr3e.SR3EWard._placeAsGM({ caster, requesterId: _requesterId, sceneId, center, force, wardType, isPermanent, weeks, areaRadius });
      return { id: ward?.id ?? null };
    });

    /**
     * Nudge a token's x/y on the GM's client · TODO 313. Relays an absolute destination, so it is idempotent.
     * ⚠ Writes ONLY `x`/`y` — never `rotation`: the point of the move is that the token is not turned.
     * Refused unless the requester owns the token (or is a GM), because this runs with GM rights.
     */
    CONFIG.queries['sr3e.token.nudge'] = async ({ rid, uuid, x, y, _requesterId }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const tok = fromUuidSync(uuid);
      if (!tok || tok.documentName !== 'Token') throw new Error(`SR3E | token.nudge: unknown token '${uuid}'`);
      const who = game.users.get(_requesterId);
      if (!who || !tok.testUserPermission(who, 'OWNER')) throw new Error('SR3E | token.nudge: requester does not own that token');
      if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('SR3E | token.nudge: bad destination');
      await SR3EQueue.run(tok.uuid, () => tok.update({ x, y }, { sr3eNudge: true }));
      return { ok: true };
    });

    /**
     * Apply damage boxes. Relays the DELTA; the GM reads current/max and does
     * the `Math.min(max, current + boxes)` against live data. With `messageId` + `role` (an
     * Assign button's step key) it applies ONCE per button, table-wide (TODO 137,
     * `SR3EActor._applyCardDamage`).
     */
    CONFIG.queries['sr3e.damage.apply'] = async ({ rid, uuid, kind, track, boxes, messageId, role, label }) =>
      SR3EQuery.once(rid, async () => {
        SR3EQuery.assertActiveGM();
        return game.sr3e.SR3EActor._applyCardDamage({ uuid, kind, track, boxes, messageId, role, label });
      });

    /**
     * A healing step on a patient the clicker does not own — a medic lowering another player's
     * wound (reported in play). Relays the INTENT ('lower', 'boxes', …), never a new box count:
     * wound values accumulate, so the GM computes the result against live data, in the queue.
     */
    CONFIG.queries['sr3e.heal.apply'] = async ({ rid, uuid, op }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const doc = SR3EQuery.resolve(uuid);
      if (!doc) throw new Error(`SR3E | heal.apply: unknown actor '${uuid}'`);
      return SR3EQueue.run(doc.uuid, () => game.sr3e.SR3EHealing._applyOp(doc, op));
    });

    /**
     * One character pays another · TODO 192
     *
     * ⚠ **BOTH sides are written here, on the GM, in one step.** A player cannot write another player's
     * actor, and a verb that only credited the recipient would let anyone mint nuyen. So the GM checks that
     * the requester OWNS the payer, works the amounts out from LIVE balances (`Funds.give`), debits the
     * payer, credits the recipient, and puts the pair in both 📒 Ledgers (`ledgerReason`/`ledgerBy`).
     * ⚠ Ruled 2026-10-17: a gift is BLOCKED (this verb throws), never trimmed, when it is more than the payer
     * has, negative, zero or fractional (`Funds.validateGift`), or when either side is not a player character
     * (`Funds.giftParties`). What the recipient gets is exactly what left the payer.
     * ⚠ Serialised under ONE key, not per actor: A→B and B→A at once would otherwise each wait on the other.
     * ⚠ If the credit fails the debit is put back.
     */
    CONFIG.queries['sr3e.money.give'] = async ({ rid, payerUuid, recipientUuid, amount, text = '', _requesterId }) =>
      SR3EQuery.once(rid, () => SR3EQueue.run('sr3e:money', async () => {
        SR3EQuery.assertActiveGM();
        const payer = SR3EQuery.resolve(payerUuid), recipient = SR3EQuery.resolve(recipientUuid);
        if (payer?.type !== 'character') throw new Error(`SR3E | money.give: '${payerUuid}' is not a character`);
        if (recipient?.type !== 'character') throw new Error(`SR3E | money.give: '${recipientUuid}' is not a character`);
        const parties = Funds.giftParties(payer, recipient, SR3EQuery.isPlayerCharacter);
        if (!parties.ok) throw new Error(`SR3E | money.give: ${parties.reason}`);
        const requester = game.users.get(_requesterId);
        if (!Funds.mayPayFrom(payer, requester, (a, u) => a.testUserPermission(u, 'OWNER'))) {
          throw new Error(`SR3E | money.give: ${requester?.name ?? 'that user'} does not own ${payer.name}`);
        }
        const r = Funds.give(payer.system?.nuyen, recipient.system?.nuyen, amount);
        if (!r.ok) throw new Error(`SR3E | money.give: ${r.reason}`);
        const by = requester?.name ?? '';
        await payer.update({ 'system.nuyen': r.payerTo },
          { ledgerBy: by, ledgerReason: Funds.reason({ side: 'give', other: recipient.name, text }) });
        try {
          await recipient.update({ 'system.nuyen': r.recipientTo },
            { ledgerBy: by, ledgerReason: Funds.reason({ side: 'receive', other: payer.name, text }) });
        } catch (err) {
          await payer.update({ 'system.nuyen': r.payerFrom }, { ledgerBy: by, ledgerReason: 'Refund: the payment failed' });
          throw err;
        }
        const yen = v => `¥${v.toLocaleString('en-US')}`;
        const esc = v => foundry.utils.escapeHTML?.(String(v ?? '')) ?? String(v ?? '');
        await ChatMessage.create({
          whisper: game.users.filter(u => u.isGM || payer.testUserPermission(u, 'OWNER') || recipient.testUserPermission(u, 'OWNER')).map(u => u.id),
          content: `<div class="sr-roll-card"><div class="sr-roll-result">💴 ${esc(payer.name)} gave ${yen(r.moved)} to ${esc(recipient.name)}${text ? ` — ${esc(text)}` : ''}.</div></div>`,
        });
        return { ...r, ok: true };
      }));

    /* ---------------------------------------------------------------- */
    /*  Decisions — run on the DECIDER's client, not the GM's             */
    /* ---------------------------------------------------------------- */

    /**
     * Open the dodge declaration on the defender's own screen.
     * NOTE: no `assertActiveGM` — this deliberately runs on a player client.
     * It performs NO writes; it returns a number and the GM commits it.
     */
    CONFIG.queries['sr3e.dodge.declare'] = async ({ rid, exchangeId, defenderUuid, attackerName,
                                                    weaponName, attackSuccesses, burstRounds, shotgunSpread,
                                                    weaponType, rangeBandIdx, attackerRef }) =>
      SR3EQuery.once(rid, async () => {
        const defender = SR3EQuery.resolve(defenderUuid);
        if (!defender) return { dice: 0, mode: 'dodge' };
        // ⚠ Returns a SHAPE, not a number — the defender may choose Missile Parry (p.170),
        // which rolls Reaction rather than pool and resolves by a different rule.
        const declared = await game.sr3e.SR3EItem._promptDodgeDeclaration(
          defender, attackerName, weaponName,
          { exchangeId, attackSuccesses, burstRounds, shotgunSpread, weaponType, rangeBandIdx, attackerRef });
        return { dice: declared?.dice ?? 0, mode: declared?.mode ?? 'dodge',
                 parryTN: declared?.parryTN ?? 0, dodgeTN: declared?.dodgeTN };
      });

    /**
     * Declare Spell Defense on the mage's own client, for the round.
     *
     * Unlike the two above this one DOES commit, because nothing is waiting on the
     * answer — there is no attacker mid-exchange to fold it into. The writes still land
     * on the GM: commitSpellDefense routes through 'sr3e.actor.set', and the Spell Pool
     * spend through 'sr3e.pool.spend'.
     *
     * Callers must NOT await the set of these. Round start cannot block on a human — an
     * active but AFK mage would hold the table for the whole timeout.
     */
    CONFIG.queries['sr3e.spelldefense.declare'] = async ({ rid, exchangeId, actorUuid }) =>
      SR3EQuery.once(rid, async () => {
        const actor = SR3EQuery.resolve(actorUuid);
        if (!actor) return null;
        return game.sr3e.SR3EActor.promptSpellDefenseFor(actor, { exchangeId });
      });

    /**
     * Open the SR3 Default Table on the actor's own client.
     * Also write-free — it returns the chosen tier and the caller uses it.
     */
    CONFIG.queries['sr3e.default.choose'] = async ({ rid, exchangeId, actorUuid, message, linkedAttr, title }) =>
      SR3EQuery.once(rid, async () => {
        const actor = SR3EQuery.resolve(actorUuid);
        if (!actor) return null;
        return game.sr3e.SR3EItem.promptDefaultChoice(
          actor, { message, linkedAttr, title, exchangeId, _local: true });
      });

    /**
     * PHASE 1 — negotiate. Runs on the GM. **Writes NOTHING.**
     *
     * Opens the GM's TN window and the defender's dodge query IN PARALLEL: the
     * defender does not need the TN to decide how much pool to commit, and serial
     * human latency is what makes a firefight drag. Do not "simplify" this into a
     * sequential await. Both use the same deadline — unequal ones silently discard
     * the slower participant's answer.
     */
    /**
     * Ask the GM to set BOTH target numbers for a melee exchange.  · *SR3 p.123*
     *
     * Mirrors `sr3e.attack.negotiate` deliberately, including its escape hatches: the same
     * `gmApprovesTN` setting governs both, so a table that has turned the ranged window off
     * does not suddenly acquire a melee one, and `player` still skips the window when the GM
     * is swinging their own NPCs at each other.
     *
     * Reads nothing and writes nothing. It returns target numbers; the caller folds them
     * into the boxing card it was about to post.
     */
    CONFIG.queries['sr3e.melee.negotiate'] = async ({ rid, ...ctx }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const { SR3EItem } = game.sr3e;

      const mode = game.settings.get('The2ndChumming3e', 'gmApprovesTN');
      const requesterIsGM = game.users.get(ctx._requesterId)?.isGM === true;
      const playerInvolved = [ctx.atkUuid, ctx.defUuid]
        .some(u => SR3EQuery.isPlayerCharacter(SR3EQuery.resolve(u)));
      // No window: the TNs the flow computed stand exactly as they are. `adjudicated:false`
      // is the caller’s only reliable signal that no GM looked — same trap as TODO 50, where
      // an empty-but-truthy payload was mistaken for a decision and locked a field nobody
      // could unlock.
      if (!SR3EQuery.gmWindowOpens(mode, { requesterIsGM, playerInvolved })) {
        return { atkTN: ctx.baseAtkTN, defTN: ctx.baseDefTN, adjudicated: false };
      }

      const res = await SR3EItem._promptGMMeleeWindow(ctx);
      if (!res) return null;   // GM cancelled the exchange — nothing posted
      return res;
    });

    CONFIG.queries['sr3e.attack.negotiate'] = async ({ rid, ...ctx }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const { SR3EActor, SR3EItem } = game.sr3e;

      // Escape hatch: 'off' restores the pre-Stage-3 behaviour exactly — no GM
      // window, the attacker's own TN stands. 'player' (default) skips the window
      // only for NPC against NPC, so a GM running a fight between their own NPCs pays
      // nothing — but the GM attacking a PC does get it (TODO 94).
      const mode = game.settings.get('The2ndChumming3e', 'gmApprovesTN');
      const requesterIsGM = game.users.get(ctx._requesterId)?.isGM === true;
      const playerInvolved = [ctx.attackerUuid, ctx.defenderUuid]
        .some(u => SR3EQuery.isPlayerCharacter(SR3EQuery.resolve(u)));
      // No GM window: the attacker's own TN stands, unchanged.
      //
      // `adjudicated` is the caller's ONLY reliable signal that a GM actually looked at
      // this attack. It must not be inferred from the payload: `mods` is `{}` here, which
      // is truthy, so a caller testing the object itself concludes the GM set the TN and
      // locks the attacker's field — leaving a GM running NPC-vs-NPC with a number they
      // cannot change and no window to change it in. That was TODO 50.
      const attacker = SR3EQuery.resolve(ctx.attackerUuid);
      const defender = SR3EQuery.resolve(ctx.defenderUuid);
      if (!SR3EQuery.gmWindowOpens(mode, { requesterIsGM, playerInvolved })) {
        // No window: the declared movement still counts (SR3 p.108, TODO 373) — no one is there to tick it.
        const moved = Movement.attackDelta(attacker?.system?.movementMode, defender?.system?.movementMode);
        return { tn: Math.max(2, ctx.baseTN + moved.mod), mods: {}, adjudicated: false, movementNote: moved.note || null };
      }

      const weapon   = attacker?.items?.get(ctx.weaponId) ?? null;

      const gmRes = await SR3EItem._promptGMAttackWindow({ ...ctx, attacker, defender, weapon });
      if (!gmRes) return null;   // GM cancelled — nothing written anywhere

      // The window ran and the GM confirmed, so their number is authoritative even when
      // they changed nothing — "I looked, 4 is right" is a decision, not an absence of one.
      return { tn: gmRes.tn, mods: gmRes.mods, adjudicated: true };
    });

    /**
     * The GM's TN window for a spell · SR3 p.182-183 (TODO 131)
     *
     * *"If the caster has trouble seeing the target due to cover and visibility modifiers (p. 232),
     * the target number of the spell increases"* — p.182, any spell but touch and personal ones. The same window and the same `gmApprovesTN` rule as
     * `sr3e.attack.negotiate`, with the spell's rows (`spellModifierGroups`: no Gear, and no Target
     * on an area cast). Every target counts towards "a player is involved". Reads and writes nothing;
     * `adjudicated:false` means no GM looked and the caster's TN stands.
     */
    CONFIG.queries['sr3e.spell.negotiate'] = async ({ rid, ...ctx }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const { SR3EItem } = game.sr3e;

      const mode = game.settings.get('The2ndChumming3e', 'gmApprovesTN');
      const requesterIsGM = game.users.get(ctx._requesterId)?.isGM === true;
      const playerInvolved = [ctx.attackerUuid, ...(ctx.targetUuids ?? [])]
        .some(u => SR3EQuery.isPlayerCharacter(SR3EQuery.resolve(u)));
      if (!SR3EQuery.gmWindowOpens(mode, { requesterIsGM, playerInvolved })) {
        return { tn: ctx.baseTN, adjudicated: false };
      }

      const { spellModifierGroups } = await import('./SR3ECombatModifiers.js');
      const attacker = SR3EQuery.resolve(ctx.attackerUuid);
      const gmRes = await SR3EItem._promptGMAttackWindow({ ...ctx, attacker, weapon: null },
        { groups: spellModifierGroups({ area: ctx.area === true }) });
      if (!gmRes) return null;   // GM cancelled the cast — nothing spent, nothing written

      return { tn: gmRes.tn, situational: gmRes.situational, adjudicated: true };
    });


    /**
     * A secret detection cast · SR3 p.182 (TODO 230): *"the gamemaster, not the player, rolls the dice"*. The GM's
     * window, the dice and the whispered card are all `SR3EDetection.gmCast`; only the glitch and the Spell
     * Pool dice spent go back to the caster.
     */
    CONFIG.queries['sr3e.spell.detect'] = async ({ rid, ...ctx }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      const { SR3EDetection } = await import('./SR3EDetection.js');
      return SR3EDetection.gmCast(ctx);
    });

    /** A card only the GMs may read (`whisperGM`): written here so the player whose click caused it is not its author. */
    CONFIG.queries['sr3e.gm.whisper'] = async ({ rid, content, speaker, style }) => SR3EQuery.once(rid, async () => {
      SR3EQuery.assertActiveGM();
      await SR3EQuery.whisperGM({ content, ...(speaker ? { speaker } : {}), ...(style != null ? { style } : {}) });
      return { ok: true };
    });

    /** Close a decision dialog whose answer is no longer wanted. */
    CONFIG.queries['sr3e.dialog.withdraw'] = async ({ exchangeId, reason }) => {
      const dlg = _openDialogs.get(exchangeId);
      if (!dlg) return { ok: true };
      _openDialogs.delete(exchangeId);
      if (reason) ui.notifications?.info(reason);
      try { await dlg.close(); } catch { /* already closing */ }
      return { ok: true };
    };
  }

  /* ---------------------------------------------------------------- */
  /*  Dialog registry — lets `withdraw` reach an open decision dialog   */
  /* ---------------------------------------------------------------- */

  /** Register an open dialog against its exchange id. No-op without an id. */
  static trackDialog(exchangeId, dialog) {
    if (exchangeId && dialog) _openDialogs.set(exchangeId, dialog);
  }

  /** Stop tracking a dialog that has resolved on its own. */
  static untrackDialog(exchangeId) {
    if (exchangeId) _openDialogs.delete(exchangeId);
  }

  /** True when this dialog was closed by a withdraw rather than by the user. */
  static wasWithdrawn(exchangeId) {
    return Boolean(exchangeId) && !_openDialogs.has(exchangeId);
  }
}
