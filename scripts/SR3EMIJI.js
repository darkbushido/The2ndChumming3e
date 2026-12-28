/**
 * Electronic Warfare — MIJI (Meaconing / Intrusion / Jamming / Interference).
 *
 * A parallel-to-combat opposed contest between two riggers. Stats are split (the plan's
 * "hybrid" placement): deck rating / Flux / protocol-emulation module live on the rigger
 * (character/npc), while ECM / ECCM / Footprint / the 3-channel Signal Monitor / infiltration
 * state live on the vehicle (the network hub).
 *
 * Registered on game.sr3e as SR3EMIJI; launched from the vehicle EW tab. Rolls go through
 * `SR3EActor.rollOpposedPair` / `rollThen`, so every explosion is a 💥 click and the next step
 * waits for the last one (they used to be rolled silently, in `_resolveRoll`). "Complementary
 * dice" = the full rating as extra pool dice, uncapped (R3 p.37, p.40) — not SR3 p.97’s
 * 2:1 second test. Granted to the MIJI Test and ECCM regeneration only; infiltration rolls
 * the EW skill alone (R3 p.36).
 */
// ⚠ The only import in this file, which otherwise reaches everything through the `game.sr3e`
// runtime registry to avoid cycles. `ItemDataModels` depends on nothing here, so a direct
// import is safe — and the alternative was a third copy of SR3 p.57's chargen gap.
import { CHARGEN_SPEC_GAP, SkillRules } from './data/skill-rules.mjs';
import { actorFrom } from './data/actor-ref.mjs';
import { vehicleStat } from './data/vehicle-mods.mjs';

export class SR3EMIJI {

  static get _cfg() { return game.sr3e.SR3E.electronicWarfare; }

  /* ------------------------------------------------------------------ */
  /*  Shared helpers                                                      */
  /* ------------------------------------------------------------------ */

  /**
   * Choose the Electronics (Electronic Warfare) skill from a list of candidates.
   *
   * ⚠ This used to be `items.find(n => n.includes('electronic'))`, which is wrong twice.
   *
   * **"electronic" matches three different skills.** `Electronics B/R` and `Electronic
   * Intelligence` are both real SR3 skills and both contain the substring, so `find` —
   * which returns the FIRST match in item order — meant whichever skill the player
   * happened to add first set their EW dice. A rigger with Electronics B/R 6 and
   * Electronics 3 rolled 6 or 3 depending on the order they built the sheet in.
   *
   * **The specialisation was ignored.** Electronic Warfare is a specialisation OF
   * Electronics (`config.js`), and a specialisation's `level` is its bonus. A rigger with
   * Electronics 4 (Electronic Warfare +2) rolls 6 dice for an EW test and was rolling 4.
   *
   * Ranked rather than filtered, so nobody silently loses dice: a skill actually carrying
   * an Electronic Warfare specialisation wins, then plain `Electronics`, then any loose
   * "electronic…" match. Highest effective rating breaks ties within a tier, so the result
   * no longer depends on item order at all.
   *
   * Pure: takes plain `{ name, rating, specialisations }` shapes, so it is unit-testable
   * without a Foundry actor.
   */
  static _pickEwSkill(candidates) {
    let best = null;
    for (const c of candidates ?? []) {
      const name = c?.name ?? '';
      if (!/electronic/i.test(name) && !(c?.specialisations ?? []).some(s => /electronic warfare/i.test(s?.name ?? ''))) continue;

      const spec   = (c.specialisations ?? []).find(s => /electronic warfare/i.test(s?.name ?? ''));
      const base   = Number(c.rating) || 0;
      const rating = base + (spec ? (Number(spec.level) || 0) : 0);
      // 2 = has the EW specialisation · 1 = the Electronics skill · 0 = a loose match
      const tier   = spec ? 2 : (/^electronics$/i.test(name.trim()) ? 1 : 0);
      const label  = spec ? `${name} (${spec.name})` : name;

      if (!best || tier > best.tier || (tier === best.tier && rating > best.rating)) {
        best = { tier, rating, name: label };
      }
    }
    return best ? { rating: best.rating, name: best.name } : { rating: 0, name: 'Electronics (EW) — none' };
  }

  /** Electronics (Electronic Warfare) skill on an actor → { rating, name } (0 if none). */
  static _ewSkill(actor) {
    if (!actor) return { rating: 0, name: 'Electronics (EW) — none' };
    return this._pickEwSkill(actor.items
      .filter(i => i.type === 'skill')
      .map(i => ({
        name:            i.system.skillName || i.name || '',
        rating:          i.system.rating ?? 0,
        // Older sheets carry a single `specialisation` string; the model migrates it to the
        // array at load, but read both so a stale document is not silently downgraded.
        specialisations: i.system.specialisations?.length
          ? i.system.specialisations
          // ⚠ CHARGEN_SPEC_GAP — see ItemDataModels. Fallback for unmigrated documents.
          : (i.system.specialisation ? [{ name: i.system.specialisation, level: CHARGEN_SPEC_GAP }] : []),
      })));
  }

  /**
   * Complementary dice for an EW test — **the full rating, uncapped**.  · *R3 p.37, p.40*
   *
   * R3 states the quantity three times and never bounds it by the primary skill:
   *
   *   MIJI, intruder  — "The Intruder's flux rating may be used as complementary skill
   *                      dice for this part of the test."            (p.37)
   *   MIJI, defender  — "with complementary skill dice equal to his Flux rating."  (p.37)
   *   ECCM regen      — "The rigger may use Electronics (Electronic Warfare) skill dice as
   *                      complementary dice for this test."          (p.40)
   *
   * ⚠ This used to be `min(rating, primarySkill)`. That cap is in NEITHER book, and it bit
   * hardest on exactly the riggers it should not: a specialist with Flux 8 and Electronics
   * (EW) 4 was allowed 4 of their 8 Flux dice. R3's own example has Trixie on Flux 8.
   *
   * ⚠ Nor is this SR3 p.97's Complementary Skills mechanic, which is a SEPARATE test whose
   * successes convert at 2:1. R3 says "dice", repeatedly and unambiguously, so R3's reading
   * is what this implements — the maintainer's call, 2026-08-14. If the 2:1 mechanic is ever
   * wanted instead, it is a different shape entirely (a second roll), not a tweak here.
   */
  static _complementaryDice(rating) {
    return Math.max(0, rating | 0);
  }

  /**
   * A rigger's own wound modifier on an EW test — SR3 p.125: the Injury Modifier applies to
   * "nearly all Success Tests … except those for resisting or avoiding damage", and none of these
   * is either. 0 for a vehicle rolling for itself. These tests roll through `_rollWave`, which
   * never adds it, so each TN has to.
   */
  static _woundTN(actor) {
    // + sustained spells (p.178) — a rigger sustaining a spell pays +2 on these tests too.
    return game.sr3e.SR3EActor.woundTN(actor) + game.sr3e.SR3EActor.standingTN(actor);
  }

  /** Controlling rigger of a vehicle (its linked driver). */
  static _riggerOf(vehicle) {
    const id = vehicle?.system?.driverActorId?.trim();
    return id ? actorFrom(id) : null;
  }

  static _liveVehicles(excludeId = null) {
    return game.actors
      .filter(a => a.type === 'vehicle' && a.id !== excludeId
        && game.sr3e.isLiveActor(a))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /* ------------------------------------------------------------------ */
  /*  MIJI attack — opposed contest                                       */
  /* ------------------------------------------------------------------ */

  static async openAttackDialog(targetVehicle) {
    if (!targetVehicle) return;
    const ops      = this._cfg.operations;
    const channels = this._cfg.channels;

    const vehOpts = this._liveVehicles(targetVehicle.id)
      .map(v => `<option value="${v.id}">${v.name}</option>`).join('');
    if (!vehOpts) { ui.notifications.warn('No other vehicles to act as the intruder.'); return; }

    const opOpts = Object.entries(ops)
      .map(([k, o]) => `<option value="${k}">${o.label}</option>`).join('');
    const chanOpts = (opKey) => {
      const allowed = ops[opKey]?.channels ?? channels.map(c => c.key);
      return channels.filter(c => allowed.includes(c.key))
        .map(c => `<option value="${c.key}">${c.label}</option>`).join('');
    };

    let result = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `MIJI Attack — target ${targetVehicle.name}` },
      content: `
        <div style="display:flex;flex-direction:column;gap:8px;padding:4px 0">
          <label style="font-size:12px;color:var(--sr-muted)">Intruder vehicle
            <select id="miji-intruder" style="width:100%">${vehOpts}</select>
          </label>
          <label style="font-size:12px;color:var(--sr-muted)">Operation
            <select id="miji-op" style="width:100%">${opOpts}</select>
          </label>
          <div id="miji-op-desc" style="font-size:11px;color:var(--sr-muted)">${Object.values(ops)[0]?.desc ?? ''}</div>
          <label style="font-size:12px;color:var(--sr-muted)">Target channel
            <select id="miji-channel" style="width:100%">${chanOpts(Object.keys(ops)[0])}</select>
          </label>
        </div>`,

      // Per-dialog, not `Hooks.on('renderDialogV2')`. The hook is global: with two MIJI
      // dialogs open, both handlers register before either renders, so the first dialog is
      // wired twice — the second time against the OTHER dialog's closure — and the second
      // gets no wiring at all. The symptom is a channel list that silently stops matching
      // the chosen operation, letting you jam a channel the operation cannot reach.
      render: (_event, dialog) => {
        const el     = dialog.element;
        const opSel  = el.querySelector('#miji-op');
        const chSel  = el.querySelector('#miji-channel');
        const descEl = el.querySelector('#miji-op-desc');
        opSel?.addEventListener('change', () => {
          chSel.innerHTML = chanOpts(opSel.value);
          if (descEl) descEl.textContent = ops[opSel.value]?.desc ?? '';
        });
      },

      buttons: [
        { label: 'Continue', action: 'go', default: true, callback: (_e, _b, dialog) => {
            const el = dialog.element;
            result = {
              intruderVehicleId: el.querySelector('#miji-intruder')?.value,
              operation:         el.querySelector('#miji-op')?.value,
              channel:           el.querySelector('#miji-channel')?.value,
            };
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!result?.intruderVehicleId) return;

    const intVehicle = actorFrom(result.intruderVehicleId);
    const intRigger  = this._riggerOf(intVehicle);
    const defRigger  = this._riggerOf(targetVehicle);
    const op         = ops[result.operation];

    const intSkill = this._ewSkill(intRigger);
    const defSkill = this._ewSkill(defRigger);
    const intFlux  = intRigger?.system?.ew?.fluxRating ?? 0;
    const defFlux  = defRigger?.system?.ew?.fluxRating ?? 0;
    const intComp  = this._complementaryDice(intFlux);
    const defComp  = this._complementaryDice(defFlux);

    // Each rigger's own wounds (SR3 p.125: the Injury Modifier applies to nearly all tests, except
    // resisting or avoiding damage — and resisting an intrusion is neither). 0 for an unmanned drone.
    const woundTN = a => this._woundTN(a);
    // Intruder TN = defender's remote-control deck rating.
    const intTN = Math.max(2, (defRigger?.system?.ew?.deckRating ?? 4) + woundTN(intRigger));
    // Defender TN = intruder's ECM (Jamming) or protocol-emulation module (others).
    const defTN = Math.max(2, (op.tnStat === 'ecm'
      ? vehicleStat(intVehicle, 'ecm')
      : (intRigger?.system?.ew?.protocolModule ?? 0)) + woundTN(defRigger));

    await this.postMIJICard({
      targetVehicleId:   targetVehicle.id,
      targetVehicleName: targetVehicle.name,
      intruderVehicleId: intVehicle.id,
      intruderName:      intVehicle.name,
      intruderRiggerId:  intRigger?.id ?? null,
      defenderRiggerId:  defRigger?.id ?? null,
      operation:         result.operation,
      operationLabel:    op.label,
      channel:           result.channel,
      channelLabel:      channels.find(c => c.key === result.channel)?.label ?? result.channel,
      intDice: Math.max(1, intSkill.rating + intComp), intTN, intComp, intSkillName: intSkill.name,
      defDice: Math.max(1, defSkill.rating + defComp), defTN, defComp, defSkillName: defSkill.name,
      tnStat: op.tnStat,
    });
  }

  static async postMIJICard(ctx) {
    // Who actually ROLLS the defence: the linked rigger if there is one, else the vehicle
    // itself — the same fallback `handleMIJIRoll` uses to pick `defActor`. Carried in the
    // payload rather than recomputed, because the result card was rebuilding it as the
    // vehicle name unconditionally and so credited an unmanned drone with its rigger's dice.
    const defName = (ctx.defenderRiggerId ? actorFrom(ctx.defenderRiggerId)?.name : null)
                    ?? ctx.targetVehicleName;
    const payload = JSON.stringify({ ...ctx, defenderName: defName }).replace(/'/g, '&#39;');
    const _corner = (who, dice, tn, comp, skillName, diceCls, tnCls, tnLabel, role, owner) => `
      <div class="sr-miji-corner"
           data-corner-role="${role}" data-corner-owner="${owner ?? ''}" data-corner-label="${who}">
        <div class="sr-miji-name">${who}</div>
        <div class="sr-miji-skill">${skillName}</div>
        <div class="sr-melee-field-row"><span>Dice:</span>
          <input type="number" class="${diceCls}" value="${dice}" min="1" max="40" style="width:44px"/></div>
        <div class="sr-melee-field-row"><span>${tnLabel}:</span>
          <input type="number" class="${tnCls}" value="${tn}" min="2" max="30" style="width:40px"/></div>
        <div class="sr-miji-comp">incl. +${comp} Flux comp.</div>
      </div>`;

    await ChatMessage.create({
      speaker: { alias: 'Electronic Warfare' },
      content: `
        <div class="sr-roll-card sr-miji-card" data-twocorner="miji">
          <div class="sr-roll-header">⚡ MIJI — ${ctx.operationLabel} on ${ctx.channelLabel}</div>
          <div style="font-size:11px;color:var(--sr-muted);text-align:center;margin-bottom:4px">
            ${ctx.intruderName} → ${ctx.targetVehicleName}
          </div>
          <div class="sr-melee-boxing">
            ${_corner(ctx.intruderName, ctx.intDice, ctx.intTN, ctx.intComp, ctx.intSkillName,
                      'sr-miji-int-dice', 'sr-miji-int-tn', 'TN (deck)', 'intruder', ctx.intruderRiggerId)}
            <div class="sr-melee-vs">VS</div>
            ${_corner(defName, ctx.defDice, ctx.defTN, ctx.defComp, ctx.defSkillName,
                      'sr-miji-def-dice', 'sr-miji-def-tn', ctx.tnStat === 'ecm' ? 'TN (ECM)' : 'TN (proto)', 'defender', ctx.defenderRiggerId)}
          </div>
          ${game.sr3e.SR3EActor.cornerActions(payload, [
            { role: 'intruder', label: ctx.intruderName, owner: ctx.intruderRiggerId },
            { role: 'defender', label: defName,          owner: ctx.defenderRiggerId },
          ])}
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  static async handleMIJIRoll(btn) {
    const ctx  = JSON.parse(btn.dataset.payload);
    const card = btn.closest('.sr-miji-card');
    btn.disabled = true; btn.textContent = '⏳ Rolling…';

    // Each side's own submission first, this card's DOM only as a fallback (TODO 24).
    const _A   = game.sr3e.SR3EActor;
    const sub  = _A.meleeSubmissions(btn);
    const f    = (role, cls) => _A.cornerField(sub, role, cls, card);

    const intDice = Math.max(1, parseInt(f('intruder', 'sr-miji-int-dice')) || ctx.intDice);
    const defDice = Math.max(1, parseInt(f('defender', 'sr-miji-def-dice')) || ctx.defDice);
    const intTN   = _A.cornerTN(f('intruder', 'sr-miji-int-tn'), ctx.intTN);
    const defTN   = _A.cornerTN(f('defender', 'sr-miji-def-tn'), ctx.defTN);

    const intActor = actorFrom(ctx.intruderRiggerId) ?? actorFrom(ctx.intruderVehicleId);
    const defActor = actorFrom(ctx.defenderRiggerId) ?? actorFrom(ctx.targetVehicleId);
    if (!intActor || !defActor) { ui.notifications.warn('MIJI: missing intruder or defender actor.'); return; }

    // Explosions are rolled on wave cards and the result waits for them (see `rollOpposedPair`).
    return _A.rollOpposedPair('miji', ctx,
      { actor: intActor, pool: intDice, tn: intTN, label: `⚡ ${ctx.intruderName} — ${ctx.operationLabel}`, name: ctx.intruderName },
      { actor: defActor, pool: defDice, tn: defTN, label: `⚡ ${ctx.defenderName ?? ctx.targetVehicleName} defends`,
        name: ctx.defenderName ?? ctx.targetVehicleName });
  }

  /** The opposed registry's entry point: final dice → the result card. */
  static _postMIJIOpposed(ctx, intDice, defDice) {
    const res = game.sr3e.SR3EActor.diceResult;
    return this._postMIJIResult(ctx, res(intDice), res(defDice));
  }

  static async _postMIJIResult(ctx, intRes, defRes) {
    const net = intRes.successes - defRes.successes;
    const _dice = (r) => r.dice.map(d => `<span class="chase-die${d.success ? ' chase-die-best' : ''}">${d.total}</span>`).join('');

    // Rule of One was being computed and thrown away — the roll has returned `ones`
    // all along and nothing read it, so a MIJI sweep looked like an ordinary zero-success
    // failure. It is not: SR3 p.38 (Rule of One) hands the outcome to the GM to narrate.
    const _A     = game.sr3e.SR3EActor;
    const _sweep = (r, who) => _A.isRuleOfOne(r.ones, r.dice.length)
      ? `<div class="sr-staging-result" style="color:var(--sr-red)">🎲 Rule of One — every die ${who} rolled came up 1. GM adjudicates.</div>`
      : '';
    const sweeps = _sweep(intRes, ctx.intruderName) + _sweep(defRes, ctx.defenderName ?? ctx.targetVehicleName);

    let outcome;
    if (net > 0) {
      const payload = JSON.stringify({
        targetVehicleId: ctx.targetVehicleId, channel: ctx.channel,
        channelLabel: ctx.channelLabel, amount: net,
      }).replace(/'/g, '&#39;');
      outcome = `
        <div class="sr-staging-result">Intruder wins by <strong>${net}</strong> →
          <strong>${net}</strong> box${net !== 1 ? 'es' : ''} of degradation on <strong>${ctx.channelLabel}</strong>.</div>
        <div class="sr-soak-action">
          <button class="sr-miji-degradation-btn" data-payload='${payload}'>
            📉 Apply ${net} degradation → ${ctx.channelLabel} on ${ctx.targetVehicleName}
          </button>
        </div>`;
    } else {
      outcome = `<div class="sr-staging-result">Defender holds — <strong>${ctx.channelLabel}</strong> channel stays clear.</div>`;
    }

    await ChatMessage.create({
      speaker: { alias: 'Electronic Warfare' },
      content: `
        <div class="sr-roll-card sr-miji-card">
          <div class="sr-roll-header">⚡ MIJI Result — ${ctx.operationLabel}</div>
          <div class="sr-miji-result-grid">
            <div><strong>${ctx.intruderName}</strong> (intruder): ${intRes.successes} hit${intRes.successes !== 1 ? 's' : ''}<br>${_dice(intRes)}</div>
            <div><strong>${ctx.defenderName ?? ctx.targetVehicleName}</strong> (defender): ${defRes.successes} hit${defRes.successes !== 1 ? 's' : ''}<br>${_dice(defRes)}</div>
          </div>
          ${sweeps}
          ${outcome}
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  static async applyDegradation(btn) {
    const ctx = JSON.parse(btn.dataset.payload);
    const veh = actorFrom(ctx.targetVehicleId);
    if (!veh) return;
    btn.disabled = true; btn.textContent = '✓ Applied';
    const cur    = veh.system.signalMonitor?.[ctx.channel] ?? 0;
    const newVal = Math.min(10, cur + (ctx.amount ?? 0));
    // Jamming a channel implies it's breached — keep the Signal Monitor's Infil flag in sync.
    await veh.update({
      [`system.signalMonitor.${ctx.channel}`]: newVal,
      [`system.infiltration.${ctx.channel}`]:  true,
    });

    const tier = this._cfg.degradationTiers.find(t => newVal >= t.min && newVal <= t.max);
    const chan = this._cfg.channels.find(c => c.key === ctx.channel);
    let note;
    if (newVal >= 10) {
      note = `<div class="sr-staging-result" style="color:var(--sr-red)">⚠ ${ctx.channelLabel} CHANNEL LOST — ${chan?.fullEffect ?? ''}</div>`;
      // Simsense full → the VCR-jacked rigger takes Dumpshock.
      if (ctx.channel === 'simsense') {
        const rigger = veh.system?.controlMode === 'vcr' ? actorFrom(veh.system?.driverActorId) : null;
        if (rigger) note += `<div class="sr-staging-result" style="color:var(--sr-red)">🧠 ${rigger.name} is jacked in — trigger <strong>Dumpshock</strong> (Matrix tab → ⚡ Dumpshock).</div>`;
      }
    } else {
      note = `<div class="sr-staging-result">${ctx.channelLabel} now ${newVal}/10 (${tier ? (tier.mod === null ? tier.label : `+${tier.mod} ${tier.label}`) : '—'}).</div>`;
      if (tier?.mod) note += `<div class="sr-staging-result" style="font-size:11px;color:var(--sr-muted)">+${tier.mod} TN applies to: ${chan?.appliesTo ?? ''}.</div>`;
    }
    await ChatMessage.create({
      speaker: { alias: 'Electronic Warfare' },
      content: `<div class="sr-roll-card sr-miji-card"><div class="sr-roll-header">📉 ${veh.name} — Signal Degradation</div>${note}</div>`,
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Infiltration                                                        */
  /* ------------------------------------------------------------------ */

  static async openInfiltration(targetVehicle) {
    if (!targetVehicle) return;
    const vehOpts = this._liveVehicles(targetVehicle.id)
      .map(v => `<option value="${v.id}">${v.name}</option>`).join('');
    if (!vehOpts) { ui.notifications.warn('No other vehicles to act as the intruder.'); return; }

    let pick = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Infiltration — target ${targetVehicle.name}` },
      content: `
        <div style="display:flex;flex-direction:column;gap:8px;padding:4px 0">
          <label style="font-size:12px;color:var(--sr-muted)">Intruder vehicle
            <select id="inf-intruder" style="width:100%">${vehOpts}</select>
          </label>
          <div style="font-size:11px;color:var(--sr-muted)">Roll: Electronics (EW) vs TN 6, modified by −(intruder Protocol − target Deck). Flux adds no dice here — R3 grants complementary dice to the MIJI Test only. Each success infiltrates one channel or adds to the Intrusion Factor.</div>
        </div>`,
      buttons: [
        { label: 'Roll', action: 'go', default: true, callback: (_e, _b, d) => {
            pick = d.element.querySelector('#inf-intruder')?.value; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!pick) return;

    const intVehicle = actorFrom(pick);
    const intRigger  = this._riggerOf(intVehicle);
    if (!intRigger) { ui.notifications.warn(`${intVehicle?.name ?? 'Intruder'} has no linked rigger.`); return; }
    const defRigger  = this._riggerOf(targetVehicle);

    const skill = this._ewSkill(intRigger);
    // ⚠ NO Flux complementary dice here. R3 grants them to the MIJI Test only — "The
    // Intruder's flux rating may be used as complementary skill dice FOR THIS PART OF THE
    // TEST" (p.37) — while infiltration is plainly "a number of dice equal to his
    // Electronics (Electronic Warfare) skill against a Target Number 6" (p.36).
    //
    // The book's own example settles it: Trixie has Flux 8 and an EW specialisation of 6,
    // and "She rolls 6 dice against a Target Number 6." Six — her skill alone. Adding Flux
    // here roughly doubled the pool, and since these successes buy channels, time reduction
    // AND Intrusion Factor, it inflated all three at once.
    //
    // Flux is not read at all here now. R3 does use it for RANGE ("the range of an
    // electronic device depends on its Flux Rating"), but this flow never checks range —
    // that stays a GM call, as it was before.
    const pool  = Math.max(1, skill.rating);
    const proto = intRigger.system?.ew?.protocolModule ?? 0;
    const deck  = defRigger?.system?.ew?.deckRating ?? 0;
    const tn    = Math.max(2, 6 - (proto - deck) + this._woundTN(intRigger));

    // The allocation dialog waits for the explosions (TN 6 + a deck advantage reaches 7).
    await game.sr3e.SR3EActor.rollThen(intRigger, pool, tn, {
      label:    `📡 ${intVehicle.name} — Infiltration`,
      followUp: { kind: 'miji.infiltrate', ctx: {
        intRiggerId: intRigger.id, intVehicleId: intVehicle.id, targetVehicleId: targetVehicle.id, tn, skill } },
    });
  }

  static async _infiltrationRolled({ intRiggerId, intVehicleId, targetVehicleId, tn, skill }, res) {
    const intRigger     = actorFrom(intRiggerId);
    const intVehicle    = actorFrom(intVehicleId);
    const targetVehicle = actorFrom(targetVehicleId);
    if (!intRigger || !intVehicle || !targetVehicle) return;

    if (res.successes <= 0) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: intRigger }),
        content: `<div class="sr-roll-card sr-miji-card"><div class="sr-roll-header">📡 Infiltration Failed</div>
          <div class="sr-staging-result">${intVehicle.name} scored 0 successes vs TN ${tn} — no channels breached.</div></div>`,
      });
      return;
    }

    // Allocate successes three ways (R3 p.36): channels breached (1 each), time reduction
    // (base 10 turns ÷ successes spent here), and the leftover → Intrusion Factor.
    const channels = this._cfg.channels;
    const base     = this._cfg.infiltrationTurns;
    const total    = res.successes;
    const turnsFor = (t) => t > 0 ? Math.ceil(base / t) : base;

    // Live "spent / remaining" counter. Channels cost 1 each; time reduction and Intrusion
    // Factor are free inputs — the user allocates all three as they wish (unspent is allowed).
    const wireDialog = (_app, html) => {
      const el = html?.querySelector ? html : html?.[0];
      const timeInp   = el.querySelector('#inf-time');
      const factorInp = el.querySelector('#inf-factor');
      const out       = el.querySelector('#inf-preview');
      const refresh = () => {
        const ch     = el.querySelectorAll('.inf-ch:checked').length;
        const time   = Math.max(0, parseInt(timeInp.value)   || 0);
        const factor = Math.max(0, parseInt(factorInp.value) || 0);
        const spent  = ch + time + factor;
        const rem    = total - spent;
        if (out) out.innerHTML =
          `Channels ${ch} · Time ${time} (→ infiltrate in <strong>${turnsFor(time)}</strong> turn(s)) `+ `· Intrusion Factor <strong>${skill.rating + factor}</strong> (${skill.rating} skill + ${factor})`
          + `<br>Spent <strong>${spent}</strong> / ${total} — `
          + (rem < 0
              ? `<span style="color:var(--sr-red)">over-allocated by ${-rem}</span>`
              : `<span style="color:var(--sr-muted)">${rem} unspent</span>`);
      };
      el.querySelectorAll('.inf-ch').forEach(c => c.addEventListener('change', refresh));
      timeInp.addEventListener('input', refresh);
      factorInp.addEventListener('input', refresh);
      refresh();
    };

    let alloc = null;
    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      window: { title: `Infiltration — ${total} successes` },
      content: `
        <div style="display:flex;flex-direction:column;gap:6px;padding:4px 0">
          <div style="font-size:12px">Scored <strong>${total}</strong> successes vs TN ${tn}. Allocate them across the three options as you wish:</div>
          <div style="font-size:11px;color:var(--sr-muted)">① channels to breach (1 each) ② time reduction (10 turns ÷ spent) ③ Intrusion Factor (stay hidden — starts at your EW skill of ${skill.rating}).</div>
          ${channels.map(c => `<label style="font-size:12px"><input type="checkbox" class="inf-ch" value="${c.key}"/> ${c.label}</label>`).join('')}
          <label style="font-size:12px">Successes on time reduction
            <input type="number" id="inf-time" value="0" min="0" max="${total}" style="width:50px;margin-left:6px"/>
          </label>
          <label style="font-size:12px">Successes on Intrusion Factor
            <input type="number" id="inf-factor" value="0" min="0" max="${total}" style="width:50px;margin-left:6px"/>
          </label>
          <div id="inf-preview" style="font-size:11px;color:var(--sr-text);margin-top:2px"></div>
        </div>`,
      buttons: [
        { label: 'Establish', action: 'go', default: true, callback: (_e, _b, d) => {
            const checked = [...d.element.querySelectorAll('.inf-ch:checked')].map(i => i.value);
            const time    = Math.max(0, parseInt(d.element.querySelector('#inf-time')?.value)   || 0);
            const factor  = Math.max(0, parseInt(d.element.querySelector('#inf-factor')?.value) || 0);
            alloc = { channels: checked, time, factor };
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!alloc) return;

    // Guard against over-allocation (channels are mandatory; trim Factor then Time to fit).
    let over = (alloc.channels.length + alloc.time + alloc.factor) - total;
    if (over > 0) {
      const trimF = Math.min(alloc.factor, over); alloc.factor -= trimF; over -= trimF;
      if (over > 0) alloc.time = Math.max(0, alloc.time - over);
      ui.notifications.warn(`Infiltration over-allocated — trimmed to ${total} successes.`);
    }

    const turns = turnsFor(alloc.time);
    const update = {
      'system.infiltration.intruderActorId': intRigger.id,
      'system.infiltration.turnsRemaining':  turns,
      // ⚠ Intrusion Factor is the SKILL PLUS the allocated successes, not the successes
      // alone (R3 p.36): "A rigger's Intrusion Factor is equal to his Electronics
      // (Electronic Warfare) skill plus any successes allocated from his test to infiltrate
      // the network." The book's own example starts Trixie at 6 — her EW rating — and
      // raises it to 8 with two successes.
      //
      // This matters more than it looks: `detectInfiltration` rolls the defender's EW
      // against the Intrusion Factor as a TARGET NUMBER, so dropping the baseline turned a
      // TN 8 check into a TN 2 one and made intruders far easier to spot than RAW allows.
      'system.infiltration.intrusionFactor': skill.rating + alloc.factor,
      'system.infiltration.command':  alloc.channels.includes('command'),
      'system.infiltration.simsense': alloc.channels.includes('simsense'),
      'system.infiltration.system':   alloc.channels.includes('system'),
    };
    await game.sr3e.SR3EQuery.setActor(targetVehicle, update);

    const breachedLabels = alloc.channels.map(k => channels.find(c => c.key === k)?.label).join(', ') || 'none';
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: intRigger }),
      content: `<div class="sr-roll-card sr-miji-card"><div class="sr-roll-header">📡 Infiltration Established</div>
        <div class="sr-staging-result">${intVehicle.name} breached <strong>${breachedLabels}</strong> on ${targetVehicle.name}.</div>
        <div class="sr-staging-result">Intrusion Factor <strong>${skill.rating + alloc.factor}</strong> <span style="font-size:11px;color:var(--sr-muted)">(${skill.rating} skill + ${alloc.factor} allocated)</span>${alloc.time ? ` · ${alloc.time} success${alloc.time !== 1 ? 'es' : ''} on time` : ''} · infiltrate in <strong>${turns}</strong> combat turn(s).</div></div>`,
    });
  }

  static async detectInfiltration(targetVehicle) {
    const inf = targetVehicle?.system?.infiltration ?? {};
    const defRigger = this._riggerOf(targetVehicle);
    if (!defRigger) { ui.notifications.warn('No rigger linked to this vehicle to run the check.'); return; }
    const skill = this._ewSkill(defRigger);
    const pool  = Math.max(1, skill.rating);
    const tn    = Math.max(2, (inf.intrusionFactor ?? 0) + this._woundTN(defRigger));
    // The Intrusion Factor is the TN, and it starts at the intruder's skill — 7+ is ordinary.
    await game.sr3e.SR3EActor.rollThen(defRigger, pool, tn, {
      label:    `🔍 ${defRigger.name} — Detect Infiltration`,
      followUp: { kind: 'miji.detect', ctx: { defRiggerId: defRigger.id, targetVehicleId: targetVehicle.id, pool, tn } },
    });
  }

  static async _detectRolled({ defRiggerId, targetVehicleId, pool, tn }, res) {
    const defRigger     = actorFrom(defRiggerId);
    const targetVehicle = actorFrom(targetVehicleId);
    if (!defRigger || !targetVehicle) return;
    const found = res.successes > 0;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: defRigger }),
      content: `<div class="sr-roll-card sr-miji-card"><div class="sr-roll-header">🔍 Detect Infiltration — ${targetVehicle.name}</div>
        <div class="sr-staging-result">${defRigger.name}: Electronics (EW) ${pool} vs Intrusion Factor ${tn} → ${res.successes} hit${res.successes !== 1 ? 's' : ''}.</div>
        <div class="sr-staging-result" style="color:${found ? 'var(--sr-green)' : 'var(--sr-muted)'}">${found ? '✓ Intrusion detected!' : 'Nothing detected.'}</div></div>`,
    });
  }

  /* ------------------------------------------------------------------ */
  /*  IVIS — BattleTac Inter-Vehicle Information System (R3 p.43)         */
  /* ------------------------------------------------------------------ */

  static _smallUnitTactics(actor) {
    const skill = actor?.items.find(i => {
      if (i.type !== 'skill') return false;
      const n = (i.system.skillName || i.name || '').toLowerCase();
      return n.includes('small unit tactics') || n.includes('vehicle tactics') || SkillRules.specBonus(i.system, /vehicle tactics/i) > 0;
    });
    return skill
      ? { rating: (skill.system.rating ?? 0) + SkillRules.specBonus(skill.system, /vehicle tactics/i), name: skill.system.skillName || skill.name }
      : { rating: 0, name: 'Small Unit Tactics — none' };
  }

  // IVIS Test: Small Unit Tactics (Vehicle Tactics) vs TN 5, made before a drone group's
  // Comprehension Test. Successes split between Comprehension bonus dice and a shared IVIS Pool.
  static async openIVIS(rigger) {
    if (!rigger) return;
    const skill = this._smallUnitTactics(rigger);
    const wound = this._woundTN(rigger);

    // Setup — pool (default SUT rating), TN (default 5), System-channel degradation (editable).
    const wireIvisSetup = (_app, html) => {
      const el = html?.querySelector ? html : html?.[0];
      const out = el.querySelector('#ivis-tn-out');
      const recompute = () => {
        const tn  = parseInt(el.querySelector('#ivis-tn')?.value)  || 5;
        const deg = parseInt(el.querySelector('#ivis-deg')?.value) || 0;
        if (out) out.textContent = Math.max(2, tn + deg);
      };
      el.querySelectorAll('#ivis-tn, #ivis-deg').forEach(n => { n.addEventListener('input', recompute); });
      recompute();
    };

    let setup = null;
    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireIvisSetup(dialog, dialog.element),
      window: { title: `IVIS Test — ${rigger.name}` },
      content: `
        <div style="display:flex;flex-direction:column;gap:8px;padding:4px 0;font-size:12px">
          <div style="color:var(--sr-muted);font-size:11px">Small Unit Tactics (Vehicle Tactics) vs TN 5, before the drone group's Comprehension Test. Requires a BattleTac IVIS master on the deck + IVIS-compatible drone pilots. Not usable by drones the rigger has jumped into.</div>
          <label>Small Unit Tactics dice
            <input type="number" id="ivis-pool" value="${skill.rating}" min="1" max="30" style="width:60px;margin-left:6px"/>
          </label>
          <label>Base TN${wound ? ` (5, wound +${wound})` : ''}
            <input type="number" id="ivis-tn" value="${5 + wound}" min="2" max="30" style="width:60px;margin-left:6px"/>
          </label>
          <label>System-channel degradation (+TN)
            <input type="number" id="ivis-deg" value="0" min="0" max="9" style="width:60px;margin-left:6px"/>
          </label>
          <div style="margin-top:2px">Final TN: <strong id="ivis-tn-out">5</strong></div>
        </div>`,
      buttons: [
        { label: 'Roll', action: 'go', default: true, callback: (_e, _b, d) => {
            const el = d.element;
            setup = {
              pool: Math.max(1, parseInt(el.querySelector('#ivis-pool')?.value) || skill.rating || 1),
              tn:   Math.max(2, (parseInt(el.querySelector('#ivis-tn')?.value) || 5) + (parseInt(el.querySelector('#ivis-deg')?.value) || 0)),
            };
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!setup) return;

    // The split dialog waits for the explosions (TN 5 + System degradation reaches 7).
    await game.sr3e.SR3EActor.rollThen(rigger, setup.pool, setup.tn, {
      label:    `📶 ${rigger.name} — IVIS Test`,
      followUp: { kind: 'miji.ivis', ctx: { riggerId: rigger.id, setup, skill } },
    });
  }

  static async _ivisRolled({ riggerId, setup, skill }, res) {
    const rigger = actorFrom(riggerId);
    if (!rigger) return;
    if (res.successes <= 0) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: rigger }),
        content: `<div class="sr-roll-card sr-miji-card"><div class="sr-roll-header">📶 IVIS Test Failed</div>
          <div class="sr-staging-result">${skill.name} vs TN ${setup.tn} → 0 successes. No coordination bonus.</div></div>`,
      });
      return;
    }

    // Split successes: Comprehension bonus dice vs IVIS Pool.
    const total = res.successes;
    const wireIvisSplit = (_app, html) => {
      const el = html?.querySelector ? html : html?.[0];
      const compInp = el.querySelector('#ivis-comp');
      const poolInp = el.querySelector('#ivis-poolalloc');
      const out     = el.querySelector('#ivis-alloc-out');
      const refresh = () => {
        const comp = Math.max(0, parseInt(compInp.value) || 0);
        const pool = Math.max(0, parseInt(poolInp.value) || 0);
        const rem  = total - comp - pool;
        if (out) out.innerHTML = `Spent <strong>${comp + pool}</strong> / ${total} — `
          + (rem < 0 ? `<span style="color:var(--sr-red)">over by ${-rem}</span>` : `<span style="color:var(--sr-muted)">${rem} unspent</span>`);
      };
      compInp.addEventListener('input', refresh);
      poolInp.addEventListener('input', refresh);
      refresh();
    };

    let alloc = null;
    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireIvisSplit(dialog, dialog.element),
      window: { title: `IVIS — ${total} successes` },
      content: `
        <div style="display:flex;flex-direction:column;gap:6px;padding:4px 0;font-size:12px">
          <div>Scored <strong>${total}</strong> successes. Split them between the group's Comprehension bonus and the shared IVIS Pool:</div>
          <label>Comprehension bonus dice
            <input type="number" id="ivis-comp" value="0" min="0" max="${total}" style="width:50px;margin-left:6px"/>
          </label>
          <label>IVIS Pool dice
            <input type="number" id="ivis-poolalloc" value="${total}" min="0" max="${total}" style="width:50px;margin-left:6px"/>
          </label>
          <div id="ivis-alloc-out" style="font-size:11px;color:var(--sr-text);margin-top:2px"></div>
        </div>`,
      buttons: [
        { label: 'Confirm', action: 'go', default: true, callback: (_e, _b, d) => {
            const comp = Math.max(0, parseInt(d.element.querySelector('#ivis-comp')?.value) || 0);
            const pool = Math.max(0, parseInt(d.element.querySelector('#ivis-poolalloc')?.value) || 0);
            alloc = { comp, pool };
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!alloc) return;

    // Trim Pool then Comprehension to fit the available successes.
    let over = (alloc.comp + alloc.pool) - total;
    if (over > 0) {
      const trimP = Math.min(alloc.pool, over); alloc.pool -= trimP; over -= trimP;
      if (over > 0) alloc.comp = Math.max(0, alloc.comp - over);
      ui.notifications.warn(`IVIS over-allocated — trimmed to ${total}.`);
    }

    await rigger.update({ 'system.ew.ivisPool.value': alloc.pool, 'system.ew.ivisPool.max': alloc.pool });

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: rigger }),
      content: `<div class="sr-roll-card sr-miji-card"><div class="sr-roll-header">📶 IVIS Test — ${rigger.name}</div>
        <div class="sr-staging-result">${skill.name} vs TN ${setup.tn} → <strong>${total}</strong> success${total !== 1 ? 'es' : ''}.</div>
        <div class="sr-staging-result">→ <strong>+${alloc.comp}</strong> dice to the group's Comprehension Test · <strong>${alloc.pool}</strong> IVIS Pool.</div>
        <div class="sr-staging-result" style="font-size:11px;color:var(--sr-muted)">IVIS Pool is shared by the group, refreshes each Combat Turn, expires on task end. Not for jumped-in drones.</div></div>`,
    });
  }

  /* ------------------------------------------------------------------ */
  /*  ECCM repair / Footprint reduction                                   */
  /* ------------------------------------------------------------------ */

  static async openECCMRepair(targetVehicle, channel) {
    const sm  = targetVehicle?.system?.signalMonitor ?? {};
    const cur = sm[channel] ?? 0;
    if (cur <= 0) { ui.notifications.info(`${channel} channel has no degradation to repair.`); return; }

    const eccm     = vehicleStat(targetVehicle, 'eccm');
    if (eccm <= 0) { ui.notifications.warn('This vehicle has no ECCM rating.'); return; }
    const rigger   = this._riggerOf(targetVehicle);
    const skill    = this._ewSkill(rigger);
    // ECCM dice plus the rigger's EW skill as complementary dice, uncapped (R3 p.40).
    const pool     = Math.max(1, eccm + this._complementaryDice(skill.rating));

    // TN = attacker's ECM or protocol-emulation module + 3 (use the recorded intruder).
    const inf      = targetVehicle.system?.infiltration ?? {};
    const intruder = inf.intruderActorId ? actorFrom(inf.intruderActorId) : null;
    const attackerStat = Math.max(
      intruder?.system?.ew?.protocolModule ?? 0,
      // intruder's vehicle ECM, if we can find it
      vehicleStat(this._liveVehicles().find(v => this._riggerOf(v)?.id === intruder?.id), 'ecm'),
    );
    const roller = rigger ?? targetVehicle;
    const tn = Math.max(2, attackerStat + 3 + this._woundTN(rigger));
    // TN = the attacker's stat + 3 — a stat of 4 already makes it 7, where 6s explode.
    await game.sr3e.SR3EActor.rollThen(roller, pool, tn, {
      label:    `🛡 ${roller.name} — ECCM Repair`,
      followUp: { kind: 'miji.eccm', ctx: { rollerId: roller.id, targetVehicleId: targetVehicle.id, channel, pool, tn } },
    });
  }

  static async _eccmRolled({ rollerId, targetVehicleId, channel, pool, tn }, res) {
    const roller        = actorFrom(rollerId);
    const targetVehicle = actorFrom(targetVehicleId);
    if (!roller || !targetVehicle) return;
    // Read the channel NOW — it may have changed while the explosions were rolled.
    const cur     = targetVehicle.system?.signalMonitor?.[channel] ?? 0;
    const removed = Math.min(cur, res.successes);
    const newVal  = Math.max(0, cur - removed);
    await game.sr3e.SR3EQuery.setActor(targetVehicle, { [`system.signalMonitor.${channel}`]: newVal });

    const chanLabel = this._cfg.channels.find(c => c.key === channel)?.label ?? channel;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: roller }),
      content: `<div class="sr-roll-card sr-miji-card"><div class="sr-roll-header">🛡 ECCM Repair — ${chanLabel}</div>
        <div class="sr-staging-result">ECCM ${pool} vs TN ${tn} → ${res.successes} hit${res.successes !== 1 ? 's' : ''}; removed <strong>${removed}</strong> box${removed !== 1 ? 'es' : ''}.</div>
        <div class="sr-staging-result">${chanLabel} now ${newVal}/10.</div></div>`,
    });
  }

  static async reduceFootprint(targetVehicle) {
    const ew     = targetVehicle?.system?.ew ?? {};
    const fp      = ew.footprint ?? 0;
    const rigger  = this._riggerOf(targetVehicle);
    const skill   = this._ewSkill(rigger);
    const pool    = Math.max(1, skill.rating);
    const tn      = Math.max(2, fp + 4 + this._woundTN(rigger));
    const roller  = rigger ?? targetVehicle;
    // TN = Footprint + 4.
    await game.sr3e.SR3EActor.rollThen(roller, pool, tn, {
      label:    `📉 ${roller.name} — Reduce Footprint`,
      followUp: { kind: 'miji.footprint', ctx: { rollerId: roller.id, targetVehicleId: targetVehicle.id, pool, tn } },
    });
  }

  static async _footprintRolled({ rollerId, targetVehicleId, pool, tn }, res) {
    const roller        = actorFrom(rollerId);
    const targetVehicle = actorFrom(targetVehicleId);
    if (!roller || !targetVehicle) return;
    const ew     = targetVehicle.system?.ew ?? {};
    const rigger = this._riggerOf(targetVehicle);

    // Each success lowers total Flux by 1 — applied to the vehicle's own Flux field — then recompute.
    const newFlux = Math.max(0, (ew.fluxRating ?? 0) - res.successes);
    const rew     = rigger?.system?.ew ?? {};
    const newFp   = Math.round(((rew.fluxRating ?? 0) + newFlux + vehicleStat(targetVehicle, 'ecm')) / 10);
    await game.sr3e.SR3EQuery.setActor(targetVehicle, { 'system.ew.fluxRating': newFlux, 'system.ew.footprint': newFp });

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: roller }),
      content: `<div class="sr-roll-card sr-miji-card"><div class="sr-roll-header">📉 Reduce Footprint — ${targetVehicle.name}</div>
        <div class="sr-staging-result">Electronics (EW) ${pool} vs TN ${tn} → ${res.successes} success${res.successes !== 1 ? 'es' : ''}; vehicle Flux ${ew.fluxRating ?? 0} → ${newFlux}, Footprint → ${Math.round(newFp)}.</div>
        <div class="sr-staging-result" style="font-size:11px;color:var(--sr-muted)">Each retry raises the TN by +2 (apply manually).</div></div>`,
    });
  }
}
