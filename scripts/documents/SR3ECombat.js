import { QuickStrike } from '../data/quick-strike.mjs';
import { AdeptGeasa } from '../data/adept-geasa.mjs';
import { ShockStun } from '../data/shock-stun.mjs';
import { RoundQueue } from '../data/round-queue.mjs';
import { ActorRef, actorFrom } from '../data/actor-ref.mjs';
import { InitiativeTies } from '../data/initiative-ties.mjs';

/**
 * SR3ECombat - Custom Combat with SR2/SR3 initiative modes
 */
export class SR3ECombat extends Combat {

  /**
   * Roll initiative for all combatants
   * @override
   */
  async rollInitiative(ids, _options = {}) {
    // The whole-combat roll (each new round) skips the defeated — unconscious or dead — who get no turns this
    // round (TODO 252, see buildRoundQueue). Asked for by id, anyone still rolls: the GM decides.
    const combatants = ids?.length ? ids.map(id => this.combatants.get(id)) : this.combatants.contents.filter(c => !c.isDefeated);

    // While the scores land, the `updateCombatant` hook leaves the queue alone (`rollingInitiative`): it is rebuilt once, below. The hook's
    // own rebuilds, one per score and not awaited, finished late and pointed the tracker at the wrong fighter (2026-12-23). ⚠ Only the
    // scores: the Spell Defense prompt at the end waits for people, and a score the GM edits meanwhile must still re-sort the round.
    this.rollingInitiative = (this.rollingInitiative ?? 0) + 1;
    try { await this._rollScores(combatants); }
    finally { this.rollingInitiative -= 1; }

    // Rebuild the action queue against the new scores and point the tracker back at its
    // head. Previously only the SR2 queue was invalidated and the SR3 pass state was left
    // alone, so a mid-combat re-roll updated the numbers while the turn pointer stayed on
    // the previously-active combatant — every combatant ordered above them was then skipped
    // for the rest of that round.
    // ⚠ One latecomer rolling mid-round is not a re-roll: going back to the head gave everyone who had acted a second turn (2026-12-23).
    const partial = !!this.started && !!ids?.length && ids.length < this.combatants.size;
    const queue = await this.rebuildQueue({ resetIndex: !partial });
    if (this.started && queue.length) await this._applySlot(queue, partial ? Math.min(this.flags?.The2ndChumming3e?.queueIndex ?? 0, queue.length - 1) : 0);

    // Prompt Spell Defense declaration for Sorcery-capable actors
    await game.sr3e.SR3EActor.promptSpellDefenseDeclaration(combatants);

    return this;
  }

  /** @private Roll and write every score (and copy a rigger's onto the vehicle). Only through `rollInitiative`. */
  async _rollScores(combatants) {
    // Clear Spell Defense from the previous round — Sorcery dice return, Spell Pool stays spent
    for (const c of combatants) {
      if (c.actor) await c.actor.clearSpellDefense();
    }

    // Vehicles in VCR/RCD mode copy their rigger's initiative instead of rolling independently.
    // Pre-compute which vehicle combatants will sync so we can skip them in the roll loop.
    const vehiclesToSync = new Set();
    for (const vc of this.combatants.contents) {
      if (vc.actor?.type !== 'vehicle') continue;
      const mode = vc.actor.system.controlMode ?? '';
      if (mode !== 'vcr' && mode !== 'rcd') continue;
      const driverId = vc.actor.system.driverActorId?.trim() ?? '';
      if (!driverId) continue;
      if (this.combatants.find(rc => rc.actor?.id === driverId)) vehiclesToSync.add(vc.id);
    }

    for (const c of combatants) {
      if (!c.actor) continue;
      if (vehiclesToSync.has(c.id)) continue; // initiative will be copied from rigger below

      // Roll initiative using actor's method
      // `firstOfCombat`: this combatant has no Initiative yet — Combat Paralysis's first roll of the combat (SRComp p.22, TODO 436).
      const score = await c.actor.rollInitiative({ firstOfCombat: c.initiative == null });

      // A cancelled typed window (TODO 439): no score, not a 0 — the tracker's roll button comes back.
      if (score === null || score === undefined) {
        if (c.initiative !== null) await c.update({ initiative: null });
        continue;
      }

      // Store base initiative and calculate passes
      await c.update({
        initiative: score,
        flags: {
          The2ndChumming3e: {
            baseInitiative: score,
            currentInitiative: score,
            passesRemaining: Math.ceil(score / 10)
          }
        }
      });
    }

    // Sync VCR/RCD vehicle initiatives to their rigger's score.
    for (const vcId of vehiclesToSync) {
      const vc = this.combatants.get(vcId);
      if (!vc?.actor) continue;
      const mode = vc.actor.system.controlMode ?? '';
      const driverId = vc.actor.system.driverActorId?.trim() ?? '';
      const riggerC = this.combatants.find(rc => rc.actor?.id === driverId);
      if (!riggerC || riggerC.initiative == null) {
        ui.notifications.info(
          `${vc.actor.name} is in ${mode.toUpperCase()} mode — roll ${riggerC?.actor?.name ?? 'the pilot'}'s initiative first.`
        );
        continue;
      }

      const score = riggerC.initiative;
      const modeColor = mode === 'vcr' ? 'var(--sr-accent)' : 'var(--sr-green)';
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: vc.actor }),
        content: `
          <div class="sr-roll-card">
            <div class="sr-roll-header">⚡ Initiative — ${vc.actor.name}
              <span style="font-size:11px;font-weight:normal;color:${modeColor}"> ${mode.toUpperCase()}: ${riggerC.actor?.name}</span>
            </div>
            <div class="sr-roll-meta">Initiative derived from ${riggerC.actor?.name}</div>
            <div class="sr-roll-result">Score: <strong>${score}</strong></div>
          </div>`,
        style: CONST.CHAT_MESSAGE_STYLES.ROLL,
      });
      await vc.update({
        initiative: score,
        flags: {
          The2ndChumming3e: {
            baseInitiative:    score,
            currentInitiative: score,
            passesRemaining:   Math.ceil(score / 10),
          }
        }
      });
    }

    // VCR: stamp the jumped-in rigger combatant with which drone they're controlling
    // (used for the VCR badge in the combat tracker sidebar).
    for (const vc of this.combatants.contents) {
      if (vc.actor?.type !== 'vehicle') continue;
      if (vc.actor.system.controlMode !== 'vcr') continue;
      const driverActId = vc.actor.system.driverActorId?.trim();
      if (!driverActId) continue;
      const pilotActor = actorFrom(driverActId);
      const riggerCombatant = pilotActor && this.combatants.find(rc => rc.actor?.id === pilotActor.id);
      if (riggerCombatant) {
        await riggerCombatant.update({
          flags: { The2ndChumming3e: { jumpedInto: vc.actor.name } },
        });
      }
    }
  }

  /**
   * The tracker's row order (TODO 242). Core sorts by initiative, then by combatant id, so tied combatants were
   * listed in an arbitrary order while the queue plays them by the `tieBreak` rank (the Reactions, then a dice-off —
   * `_assignTieBreaks`). Same key here, so the rows read in the order people act. Core passes this to
   * `Array#sort` unbound — no `this`.
   * @override
   */
  _sortCombatants(a, b) {
    const ia = Number.isNumeric(a.initiative) ? a.initiative : -Infinity;
    const ib = Number.isNumeric(b.initiative) ? b.initiative : -Infinity;
    const ra = a.flags?.The2ndChumming3e?.tieBreak ?? 0;
    const rb = b.flags?.The2ndChumming3e?.tieBreak ?? 0;
    return (ib - ia) || (ra - rb) || (a.id > b.id ? 1 : -1);
  }

  /**
   * Start the combat encounter
   * @override
   */
  async startCombat() {
    await super.startCombat();
    // Round 1 is a Combat Turn like any other, and RAW p.104 makes "All Dice Pools
    // Refresh" step 1 of the Combat Turn Sequence. Without this the first turn inherited
    // whatever pool state was lying around, and endCombat()'s refresh prompt was the only
    // thing keeping the NEXT fight clean — so declining that prompt, or closing a tracker
    // without it, quietly started the following fight on depleted pools.
    //
    // The Begin Encounter flow refreshes earlier still, before rolling initiative, so the
    // Spell Defense card is built against full pools. This call covers every other entry
    // point; it is dirty-checked, so arriving here already clean writes nothing.
    await this._endOfTurnReset();
    const queue = await this.rebuildQueue({ resetIndex: true });
    // Point the tracker at the first slot: the tie-break writes can re-sort the rows (TODO 242), and core keeps
    // `turn` on the same COMBATANT across a re-sort — which was the id-first one, not whoever acts first.
    if (queue?.length) await this._applySlot(queue, 0);
    return this;
  }

  /**
   * Build this round's action queue from combatant `initiative` values.
   *
   * One slot per action a combatant gets: initiative, initiative-10, -20 … while > 0.
   * Both initiative modes use the SAME slot list and differ only in how it is sorted:
   *
   *   SR3 — pass-grouped.  Everyone acts once at pass 1 (highest first), then everyone
   *         still above 0 acts at pass 2, and so on.
   *   SR2 — interleaved.   All slots merged and walked strictly by descending score.
   *
   * `initiative` (the Combatant document field) is the SINGLE SOURCE OF TRUTH for order.
   * It used to be mirrored into a `currentInitiative` flag that the pass logic read
   * instead, which meant a GM editing initiative in the tracker changed the displayed
   * number and nothing else. Those flags are still written, but only as a display echo
   * (see _applySlot) — nothing reads them to decide order.
   *
   * Ties on score are broken by the `tieBreak` rank resolved in assignTieBreaks() —
   * adjusted then unaugmented Reaction, then a dice-off. Combatant id is the final fallback purely so the
   * comparator is always a total order; it should never actually decide anything.
   *
   * Without any tie-break at all, JS's stable sort left tied combatants in
   * `combatants.contents` (insertion) order while Foundry's `turns` held them in id
   * order — the two disagreed, and a tied combatant got skipped entirely.
   *
   * @returns {Array<{id: string, score: number, pass: number}>}
   */
  buildRoundQueue() {
    const mode  = game.settings.get('The2ndChumming3e', 'initiativeMode');
    const slots = [];
    const rank  = new Map();

    for (const c of this.combatants.contents) {
      // Unconscious or dead (a full track marks the combatant defeated, sr3e.js updateActor) — no turns. They
      // stay on the tracker, so one who is healed and wakes acts again from the next round (TODO 252).
      if (c.isDefeated) continue;
      const base = Number(c.initiative);
      if (!Number.isFinite(base) || base <= 0) continue;
      rank.set(c.id, c.flags?.The2ndChumming3e?.tieBreak ?? 0);
      // Triggered IC joins in the pass under way, its score already lowered for the ones gone by (MDF p.23).
      const from = c.flags?.The2ndChumming3e?.fromPass;
      let pass = from && from.round === this.round ? from.pass : 1;
      for (let score = base; score > 0; score -= 10, pass++) slots.push({ id: c.id, score, pass });
    }

    const tie = (a, b) => (rank.get(a.id) - rank.get(b.id)) || (a.id > b.id ? 1 : -1);
    slots.sort(mode === 'sr3'
      // pass first: everyone acts once before anyone acts twice
      ? (a, b) => (a.pass - b.pass) || (b.score - a.score) || tie(a, b)
      // strict descending score: a fast combatant may act twice before a slow one acts once
      : (a, b) => (b.score - a.score) || tie(a, b));

    return slots;
  }

  /**
   * Resolve the order of combatants who tied on initiative, and store it as a `tieBreak`
   * rank flag (lower acts first).
   *
   * SR3 p.102: highest adjusted Reaction goes first, then highest unaugmented Reaction; then the tied combatants roll
   * off, and anyone still level re-rolls until separated. The order is `InitiativeTies` (data/initiative-ties.mjs).
   *
   * The dice CANNOT be rolled inside the sort comparator. Array.prototype.sort requires a
   * consistent total order, and a comparator that returns a fresh random answer each time
   * it is asked about the same pair produces a garbage ordering. So the ranks are resolved
   * once here and the comparator just reads them.
   *
   * Combatants tied on base initiative stay tied at every pass — they decrement in step —
   * so one rank per combatant covers the whole round.
   * @private
   */
  async _assignTieBreaks() {
    const byScore = new Map();
    for (const c of this.combatants.contents) {
      if (c.isDefeated) continue;   // no turns, so no tie to break (TODO 252)
      const init = Number(c.initiative);
      if (!Number.isFinite(init) || init <= 0) continue;
      if (!byScore.has(init)) byScore.set(init, []);
      byScore.get(init).push(c);
    }

    const notes   = [];
    const updates = [];
    for (const [score, group] of byScore) {
      if (group.length === 1) {
        updates.push({ _id: group[0].id, flags: { The2ndChumming3e: { tieBreak: 0 } } });
        continue;
      }
      // Adjusted Reaction, then unaugmented Reaction (SR3 p.102); whoever is still level rolls off.
      const ordered = [];
      for (const run of InitiativeTies.runs(group)) {
        ordered.push(...(run.length > 1 ? await this._diceOff(run, score, notes) : run));
      }
      ordered.forEach((c, idx) => updates.push({ _id: c.id, flags: { The2ndChumming3e: { tieBreak: idx } } }));
    }

    if (updates.length) await this.updateEmbeddedDocuments('Combatant', updates);
    if (notes.length) {
      await ChatMessage.create({
        content: `<div class="sr-roll-card">
            <div class="sr-roll-header">⚡ Initiative Tie-Break</div>
            ${notes.map(n => `<div class="sr-roll-meta">${n}</div>`).join('')}
          </div>`,
      });
    }
  }

  /**
   * Roll off between combatants tied on initiative and both Reactions. Anyone still level
   * after a roll re-rolls among themselves, per "repeat until one is higher".
   *
   * Bounded at 20 rounds of re-rolling. The probability of getting that far is negligible,
   * but an unbounded loop here would hang the client rather than merely order two goons
   * arbitrarily.
   * @private
   */
  async _diceOff(members, score, notes, depth = 0) {
    const rolled = [];
    for (const c of members) {
      const roll = await new Roll('1d6').evaluate();
      rolled.push({ c, v: roll.total });
    }
    notes.push(`Initiative ${score} — ${rolled.map(r => `${r.c.name} rolled ${r.v}`).join(', ')}`);
    rolled.sort((a, b) => b.v - a.v);

    const out = [];
    for (let i = 0; i < rolled.length;) {
      let j = i + 1;
      while (j < rolled.length && rolled[j].v === rolled[i].v) j++;
      const run = rolled.slice(i, j).map(x => x.c);
      if (run.length > 1 && depth < 20) out.push(...await this._diceOff(run, score, notes, depth + 1));
      else out.push(...run);
      i = j;
    }
    return out;
  }

  /**
   * Rebuild the stored queue from current initiative values.
   *
   * Called on start, after any initiative roll, and whenever a GM edits an initiative
   * value in the tracker. Without `resetIndex` everyone's turn is kept (`RoundQueue.hold`): those who have
   * acted stay acted, whoever is acting still is. While the FIRST slot is up nobody has finished, so the
   * highest score simply goes first — a table typing its dice in one by one after Begin Encounter.
   */
  async rebuildQueue({ resetIndex = false } = {}) {
    await this._assignTieBreaks();
    const fresh = this.buildRoundQueue();
    const flags = this.flags?.The2ndChumming3e ?? {};
    const prev  = resetIndex || !flags.queue?.length ? 0 : (flags.queueIndex ?? 0);
    const { queue, index } = prev > 0
      ? RoundQueue.hold(flags.queue, prev, fresh, game.settings.get('The2ndChumming3e', 'initiativeMode'))
      : { queue: fresh, index: 0 };
    await this.update({ flags: { The2ndChumming3e: { queue, queueIndex: index, sr2Queue: null, sr2QueueIndex: 0 } } });
    return queue;
  }

  /**
   * Advance to next turn/combatant
   * @override
   */
  async nextTurn() {
    // A player's End Turn runs on the GM (TODO 241). Core lets a player write only `round`, `turn` and
    // `combatants` on a Combat (common/documents/combat.mjs `#canUpdate`), but advancing writes the queue flags,
    // the next combatant's display flags and recoil on other people's actors — so a player was refused outright.
    if (!game.user.isGM) {
      const res = await game.sr3e.SR3EQuery.asGM('sr3e.combat.nextTurn', { combatId: this.id, combatantId: this.combatant?.id ?? '' })
        .catch(err => ({ ok: false, reason: String(err?.message ?? err) }));
      if (res && !res.ok) ui.notifications.warn(`End Turn: ${res.reason}.`);
      return this;
    }

    // Backstop for TODO 251: the deleteCombatant hook normally prunes as the combatant leaves. If it did not
    // (no GM connected then), the acting slot may be the removed one — play the next survivor, don't skip them.
    const pruned = await this.pruneQueue();
    if (pruned?.actingRemoved) {
      if (pruned.index >= pruned.queue.length) return this._newRound();
      if (pruned.queue[pruned.index].pass !== pruned.removedSlot.pass) {
        await this._resetRecoil();
      }
      await this._applySlot(pruned.queue, pruned.index);
      return this;
    }

    // TODO 440: the one whose turn ends has had the action surprise cost them (SR3 p.109).
    await game.sr3e?.SR3ESurprise?.actionOver(this, this.combatant?.id);

    let queue = this.flags?.The2ndChumming3e?.queue ?? null;
    if (!queue?.length) queue = await this.rebuildQueue({ resetIndex: true });
    if (!queue.length) return this._newRound();   // nobody has initiative yet

    const index = this.flags?.The2ndChumming3e?.queueIndex ?? 0;
    const next  = index + 1;

    // Queue exhausted — the combat round is over.
    if (next >= queue.length) return this._newRound();

    // A new pass means a new combat phase: recoil resets.
    if (queue[next].pass !== queue[index]?.pass) {
      await this._resetRecoil();
    }

    await this._applySlot(queue, next);
    return this;
  }

  /**
   * Drop the slots of combatants no longer in this combat (TODO 251, `RoundQueue.prune`), keeping the index on
   * whoever is acting. Writes only when something was removed; returns the prune result, or null.
   */
  async pruneQueue() {
    const flags = this.flags?.The2ndChumming3e ?? {};
    if (!flags.queue?.length) return null;
    const r = RoundQueue.prune(flags.queue, flags.queueIndex ?? 0, this.combatants.contents.map(c => c.id));
    if (!r.changed) return null;
    await this.update({ flags: { The2ndChumming3e: { queue: r.queue, queueIndex: r.index } } });
    return r;
  }

  /**
   * Point the tracker at queue[index] and echo that slot onto the combatant for display.
   *
   * The position in the round is the stored index — it is NOT re-derived by searching the
   * queue for whoever is currently active. That search was the original defect: it assumed
   * queue order and `turns` order agreed, and when they did not (ties, or a mid-round
   * re-roll) the current combatant was found at the wrong offset and the rest of the pass
   * was silently dropped.
   * @private
   */
  /**
   * ⚡ Quick Strike (MITS p.151, TODO 78) — the adept's pending slot in this pass plays now. A queue
   * MOVE, never an initiative write (see scripts/data/quick-strike.mjs). Runs on the GM (it updates the
   * Combat); players reach it through `sr3e.combat.quickStrike`. Returns `{ ok, reason }`.
   */
  async quickStrike(combatantId, { by = '', force = false } = {}) {
    const cbt = this.combatants.get(combatantId);
    if (!cbt) return { ok: false, reason: 'not in this combat' };
    const flags = this.flags?.The2ndChumming3e ?? {};
    const queue = flags.queue ?? [];
    const index = flags.queueIndex ?? 0;
    if (QuickStrike.usedThisTurn(cbt.flags?.The2ndChumming3e?.quickStrikeRound, this.round)) {
      return { ok: false, reason: 'already used this Combat Turn' };
    }
    const wounded = !QuickStrike.unwounded(cbt.actor?.system);
    if (wounded && !force) return { ok: false, reason: 'wounded', wounded: true };
    const r = QuickStrike.apply(queue, index, combatantId);
    if (!r.ok) return r;
    await cbt.update({ flags: { The2ndChumming3e: { quickStrikeRound: this.round } } });
    await this.update({ flags: { The2ndChumming3e: { queue: r.queue } } });
    await this._applySlot(r.queue, index);
    const pass = r.queue[index]?.pass ?? 1;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: cbt.actor }),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">⚡ Quick Strike — ${foundry.utils.escapeHTML(cbt.name)}</div>
        <div class="sr-roll-meta">Acts now in Initiative Pass ${pass}. That is the adept's action for this pass, and
          the Initiative Score is unchanged (${QuickStrike.PAGE}). Once per Combat Turn.</div>
        ${r.first ? '' : '<div class="sr-roll-meta" style="color:var(--sr-amber)">Used after the pass began: RAW says <em>first</em> in the pass, so the adept acts next instead.</div>'}
        ${wounded ? '<div class="sr-roll-meta" style="color:var(--sr-amber)">⚠ The adept has an injury modifier, so is not unwounded (house ruling on MITS p.151). The GM allowed it.</div>' : ''}
        ${by ? `<div class="sr-roll-meta">Declared by ${foundry.utils.escapeHTML(by)}.</div>` : ''}
      </div>`,
    });
    return { ok: true };
  }

  async _applySlot(queue, index) {
    const slot = queue[index];

    // Display-only echo. Nothing reads these to decide order.
    const c = this.combatants.get(slot.id);
    if (c) {
      await c.update({ flags: { The2ndChumming3e: {
        currentInitiative: slot.score,
        passNumber:        slot.pass,
        passesRemaining:   queue.slice(index).filter(s => s.id === slot.id).length,
      } } });
    }

    // ⚠ The row is looked up HERE, after the write above: the rows can re-sort while it is awaited (another fighter's initiative or
    // tie-break landing), and a row number read before it pointed the tracker at the wrong fighter (simulated play, 2026-12-23).
    const turnIndex = this.turns.findIndex(t => t.id === slot.id);
    await this.update({ turn: Math.max(0, turnIndex), flags: { The2ndChumming3e: { queueIndex: index } } });
    if (ui.combat) ui.combat.render();
  }

  /**
   * End of round. SR3 RAW: initiative is re-rolled every combat round, so roll for
   * everyone, rebuild the queue and carry straight on into the next round.
   *
   * This used to call endCombat(), which forced the GM to create a brand new encounter
   * for every round of a fight. endCombat is now reached only from the tracker's own
   * End Combat control.
   * @private
   */
  /**
   * Everything that refreshes at a Combat Turn boundary.
   *
   * ONE place for per-turn state, deliberately. All of this used to be reset only in
   * endCombat(), which was correct purely by accident: every completed round used to call
   * endCombat, so the resets happened once per round for the wrong reason. Making rounds
   * continue removed that, and each item then had to be rediscovered as its own bug —
   * recoil first, then the pools, then Full Defense. Anything else that should expire per
   * turn belongs here, not in a fourth scattered place.
   *
   * Called from BOTH ends of a turn boundary: `_newRound()` for rounds 2+, and
   * `startCombat()` for round 1 (RAW p.104 makes "All Dice Pools Refresh" step 1 of the
   * Combat Turn Sequence, and round 1 is a Combat Turn like any other). The Begin
   * Encounter flow calls it a third time, ahead of rolling initiative — see sr3e.js.
   *
   * Every write is dirty-checked, so those overlapping calls cost nothing. That matters
   * beyond tidiness: each helper writes unconditionally and every write fires the
   * `updateActor` hook, which drives status icons and the auto-defeated logic. Firing it
   * several times per combatant per round for values that never changed is pure churn.
   *
   * NOT here: clearSpellDefense, which rollInitiative already does for every combatant on
   * its way through — doing it twice would be harmless but misleading.
   *
   * Silent by design. The pool refresh in endCombat sits behind a GM prompt because ending
   * a fight is a decision; a turn rolling over is not, and the rules make the refresh
   * unconditional, so a confirmation every round would be pure noise.
   * @private
   */
  /**
   * `sr3e.combat.nextTurn` — a player's End Turn, carried out on the GM (TODO 241). Only the owner of the acting
   * combatant may end the turn, and only while it is still theirs: `combatantId` is who the player saw acting, so
   * a double click or a click that crossed the GM's own advance does not skip the next combatant.
   */
  static registerNextTurn() {
    CONFIG.queries['sr3e.combat.nextTurn'] = async ({ rid, combatId, combatantId, _requesterId }) =>
      game.sr3e.SR3EQuery.once(rid, async () => {
        game.sr3e.SR3EQuery.assertActiveGM();
        const combat = game.combats.get(combatId);
        if (!combat?.started) return { ok: false, reason: 'that combat is not running' };
        const cbt  = combat.combatant;
        const user = game.users.get(_requesterId);
        if (!cbt || cbt.id !== combatantId) return { ok: false, reason: 'the turn has already moved on' };
        const owns = cbt.testUserPermission?.(user, 'OWNER') || cbt.actor?.testUserPermission?.(user, 'OWNER');
        if (!user?.isGM && !owns) return { ok: false, reason: 'it is not your turn' };
        await combat.nextTurn();
        return { ok: true };
      });
  }

  /** `sr3e.combat.quickStrike` — a player's declaration, carried out on the GM. */
  static registerQuickStrike() {
    CONFIG.queries['sr3e.combat.quickStrike'] = async ({ rid, combatId, combatantId, force, _requesterId }) =>
      game.sr3e.SR3EQuery.once(rid, async () => {
        game.sr3e.SR3EQuery.assertActiveGM();
        const combat = game.combats.get(combatId);
        if (!combat) return { ok: false, reason: 'no such combat' };
        const cbt  = combat.combatants.get(combatantId);
        const user = game.users.get(_requesterId);
        // Owner or GM only — a spectator cannot move someone else's adept.
        if (!user?.isGM && !cbt?.actor?.testUserPermission?.(user, 'OWNER')) return { ok: false, reason: 'not yours' };
        return combat.quickStrike(combatantId, { by: user?.name ?? '', force: !!force });
      });
  }

  /**
   * ⚡ on each tracker row whose actor holds Quick Strike — for its owner and the GM, while it is
   * usable (in combat, not used this turn, a pending slot in this pass). Called from renderCombatTracker.
   */
  static renderQuickStrike(combat, el) {
    if (!combat?.started) return;
    const flags = combat.flags?.The2ndChumming3e ?? {};
    const queue = flags.queue ?? [];
    const index = flags.queueIndex ?? 0;
    for (const cbt of combat.combatants) {
      const actor = cbt.actor;
      if (!actor || !AdeptGeasa.liveItems(actor.items, actor.system?.powerGeasa).some(i => QuickStrike.isPower(i))) continue;
      if (!game.user.isGM && !actor.isOwner) continue;
      const row = el.querySelector(`[data-combatant-id="${cbt.id}"]`);
      if (!row || row.querySelector('.sr3e-quick-strike')) continue;
      const used   = QuickStrike.usedThisTurn(cbt.flags?.The2ndChumming3e?.quickStrikeRound, combat.round);
      const slot   = QuickStrike.pendingSlot(queue, index, cbt.id);
      const usable = !used && slot > index;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sr3e-quick-strike';
      btn.textContent = '⚡';
      btn.disabled = !usable;
      btn.title = used ? 'Quick Strike — already used this Combat Turn'
        : slot < 0 ? 'Quick Strike — no action left in this Initiative Pass'
        : slot === index ? 'Quick Strike — already acting'
        : `Quick Strike: act first in this Initiative Pass (${QuickStrike.PAGE}) — uses this pass's action; must be unwounded`;
      btn.addEventListener('click', async ev => {
        ev.preventDefault(); ev.stopPropagation();
        const ask = force => game.sr3e.SR3EQuery.asGM('sr3e.combat.quickStrike', { combatId: combat.id, combatantId: cbt.id, force });
        let res = await ask(false);
        if (res?.wounded) {
          const go = await foundry.applications.api.DialogV2.confirm({
            window: { title: 'Quick Strike — wounded' },
            content: `<p>${foundry.utils.escapeHTML(cbt.name)} has an injury modifier. Quick Strike needs the adept
              <em>unwounded</em> (${QuickStrike.PAGE}) — ruled here as no injury modifier, and this adept has one. Use it anyway?</p>`,
          });
          if (!go) return;
          res = await ask(true);
        }
        if (res && !res.ok) ui.notifications.warn(`Quick Strike: ${res.reason}.`);
      });
      row.appendChild(btn);
    }
  }

  /**
   * TODO 429: movement is a budget for the whole Combat Turn, shared across a token's activations. Core clears EVERY
   * token's movement history each time any combatant's turn starts; keeping it lets the ruler add the round's distance.
   * `_endOfTurnReset` clears it with the rest of the Combat Turn upkeep. With the walk/run ruler off, core's behaviour stands.
   * @override
   */
  async _clearMovementHistoryOnStartTurn(combatant, context) {
    if (globalThis.game?.sr3e?.SR3EMoveRuler?.enabled) return;
    return super._clearMovementHistoryOnStartTurn(combatant, context);
  }

  /** A new Combat Phase: everyone's rounds fired start over (SR3 p.111) — and so do those of a vehicle a combatant is driving. */
  async _resetRecoil({ firedOnly = false } = {}) {
    const actors = this.combatants.contents.map(c => c.actor).filter(Boolean);
    const driven = (game.actors?.contents ?? []).filter(v => game.sr3e.isLiveActor(v) && v.type === 'vehicle' && v.system?.roundsFiredThisPhase && !actors.includes(v)
      && actors.some(a => ActorRef.same(actorFrom(v.system.driverActorId), a)));
    for (const a of [...actors, ...driven]) if (!firedOnly || a.system?.roundsFiredThisPhase) await a.resetRecoil?.();
  }

  async _endOfTurnReset() {
    await this._resetRecoil({ firedOnly: true });   // an actor with nothing to clear is never written to
    // A new Combat Turn: the round's movement budget starts over (TODO 429).
    await this.clearMovementHistories?.();
    // …and so does the "already asked about movement" memory kept on each combatant (TODO 429).
    for (const c of this.combatants.contents) {
      if (c.getFlag?.('The2ndChumming3e', 'moveAsked')) await c.unsetFlag('The2ndChumming3e', 'moveAsked');
    }
    for (const c of this.combatants.contents) {
      const actor = c.actor;
      if (!actor) continue;
      const sys = actor.system ?? {};
      // Pools refresh at the start of each Combat Turn.
      if (sys.combatPoolSpent)      await actor.refreshCombatPool?.();
      if (sys.controlPoolSpent)     await actor.refreshControlPool?.();   // TODO 373
      if (sys.spellPoolSpent)       await actor.refreshSpellPool?.();
      if (sys.astralPoolSpent)      await actor.refreshAstralPool?.();
      if (sys.initiatePoolSpent)    await actor.refreshInitiatePool?.();   // MitS p.58: "refresh the same way as other dice pools"
      if (sys.hackingPoolSpent)     await actor.refreshHackingPool?.();
      // A movement declaration covers one Combat Turn (SR3 p.108, TODO 373).
      if (sys.movementMode) await actor.update({ 'system.movementMode': '' });
      await globalThis.game?.sr3e?.SR3EFoci?.refreshFoci?.(actor);   // TODO 369 — spell foci dice refresh like a pool (SR3 p.190)
      // Full Defense is a declared posture for the turn, not a standing state. The
      // updateActor hook in sr3e.js drives the status icon off this field, so clearing it
      // clears the icon too.
      if (sys.fullDefense) {
        await actor.update({ 'system.fullDefense': false, 'system.fullDefensePool': 0 });
      }
    }
  }

  /**
   * A Combat Turn has passed: every shock-weapon stun counts down by one (SR3 p.124-125: stunned "for a number of
   * Combat Turns"). Called from `_newRound` only — NOT from `_endOfTurnReset`, which also runs at the start and end
   * of the fight and would count twice. Marked mid-turn, a stun of N lasts the rest of that turn and N-1 more.
   * At 0 the count and the Stunned status go. This runs on the GM's client (only a GM advances the round).
   */
  async _countDownStun() {
    const SR3EActor = game.sr3e.SR3EActor;
    for (const c of this.combatants.contents) {
      const actor = c.actor;
      if (!actor) continue;
      const turns = SR3EActor.stunTurns(actor);
      if (!turns) continue;
      const next = ShockStun.countDown(turns);
      if (next > 0) { await actor.setFlag('The2ndChumming3e', 'stunTurns', next); continue; }
      await actor.clearStunned();
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        content: `<div class="sr-roll-card"><div class="sr-roll-header">⚡ ${actor.name} is no longer stunned</div>
          <div class="sr-roll-meta">The shock stun has run its Combat Turns — the +2 to all tests is gone (SR3 p.124-125).</div></div>`,
        style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      });
    }
  }

  async _newRound() {
    return this.nextRound();
  }

  /**
   * A new Combat Turn, however it is reached — the last End Turn of a round (`nextTurn` → `_newRound`) or the
   * tracker's own Next Round control, which calls this directly. That control used to skip all of it (TODO 243,
   * seen in play 2026-10-23 as "Full Defense stays in effect on the next round"): no Full Defense clear, no pool
   * refresh, no stun count-down, no initiative re-roll.
   * @override
   */
  async nextRound() {
    // The upkeep writes other people's actors and the queue flags — a GM's job (core gives the control to GMs).
    if (!game.user.isGM) { ui.notifications.warn('Only the GM can start the next round.'); return this; }
    await super.nextRound();                      // increments round, resets turn
    await this._endOfTurnReset();
    await this._countDownStun();
    await this.rollInitiative();                  // RAW: re-roll every round
    const queue = await this.rebuildQueue({ resetIndex: true });
    if (!queue.length) {
      ui.notifications.warn('New round: nobody has an initiative score above 0.');
      return this;
    }
    await this._applySlot(queue, 0);
    ui.notifications.info(`Round ${this.round} — initiative re-rolled.`);
    return this;
  }

  /**
   * Override endCombat to clear per-combat state on the way out.
   *
   * This used to ASK the GM whether to refresh pools. It no longer does, because since
   * `startCombat()` gained its own `_endOfTurnReset()` call the answer stopped mattering:
   * the next fight refreshes at round 1 regardless, so declining bought nothing and the
   * prompt was a question with only one meaningful answer.
   *
   * `_endOfTurnReset()` is dirty-checked per field, so an actor that spent nothing is not
   * written at all — this costs no `updateActor` hooks on a clean table.
   *
   * ⚠ **Ask first, reset after.** Core's own `endCombat` is the "End this combat?" question and the delete in one, so
   * calling it last reset everything BEFORE the GM answered: a No left the fight running with pools refreshed and
   * stuns, aim and Spell Defense gone. So the question is asked here, with core's own wording.
   * @override
   */
  async endCombat() {
    const yes = await foundry.applications.api.DialogV2.confirm({
      window:  { icon: 'fa-solid fa-xmark', title: 'COMBAT.EndTitle' },
      content: `<p>${game.i18n.localize('COMBAT.EndConfirmation')}</p>`,
      modal:   true,
    });
    if (yes !== true) return this;
    await this._endOfTurnReset();

    // State that outlives a Combat Turn but not the fight, so it belongs here rather than in the per-turn reset: Spell
    // Defense is committed for a whole turn and re-declared each round. ⚠ NOT `tempMagicLoss`: Magic taken by a spirit or
    // an astral barrier comes back at 1 point an hour (SR3 pp.176, 189), not when the fight ends — the sheet's ↺ gives it back.
    for (const c of this.combatants.contents) {
      const actor = c.actor;
      if (!actor) continue;
      await actor.clearSpellDefense?.();
      // A shock stun is counted in Combat Turns, which stop when the fight does (SR3 p.124-125).
      await actor.clearStunned?.();
      // A held aim carries over Combat Turns (SR3 p.107), not past the fight it was taken in.
      if (actor.system.aim?.points) await actor.update({ 'system.aim': { points: 0, weaponId: '', phase: '' } });
    }

    ui.notifications.info('Combat ended — pools refreshed.');
    await this.delete();
    return this;
  }
}