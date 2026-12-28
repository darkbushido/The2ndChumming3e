import { SkillRules } from '../data/skill-rules.mjs';
import { actorFrom, actorRef, tokenRows } from '../data/actor-ref.mjs';
import { AstralObject } from '../data/astral-object.mjs';
import { Foci } from '../data/foci.mjs';
import { MagicLoss } from '../data/magic-loss.mjs';
import { GrantedOwnership } from '../data/granted-ownership.mjs';
/**
 * SR3EWard — Wards (astral barriers, SR3 Core p.174 / MitS p.88-89).
 *
 * Handles the full ward lifecycle:
 *   1. openCastDialog(casterActor) → Magic Attribute Test vs TN=Force (Rule of Six, via
 *      the normal actor.rollPool path — resolved in SR3EActor._postWaveCard's
 *      isWardCastRoll branch). Successes = weeks the ward lasts (0 = it fails to form).
 *      Drain is always (Force)L Stun, win or lose.
 *   2. On success: "Place Ward on Canvas" button → confirmPlaceWard(payload) — aims with
 *      the existing AoE cursor helper, creates the ward Actor + Token, and draws a
 *      persistent grey boundary Region (same mechanism as grenade/spell-AoE markers).
 *   3. openAttackDialog(wardActor) → pick an attacker + attack mode, alert the GM and the
 *      ward's creator immediately (RAW: alerted "the moment attacked", no detection test),
 *      then roll the attacker's side (resolved in isWardAttackRoll). The resulting
 *      "Ward Resists" button calls handleWardResistClick, which rolls the ward's own side
 *      (isWardSoakRoll) and ends in the normal "Assign Damage" button.
 *   4. openFoolDialog(wardActor) → a one-click simultaneous opposed contest (2×Initiate
 *      Grade vs Force, Force vs Grade) — no alert is posted, win = slip past undetected.
 *   5. redrawBoundary(wardActor) — clears and redraws the boundary marker at the token's
 *      current position/radius.
 *
 * No static imports — game.sr3e.SR3EActor / game.sr3e.SR3EItem are used at call time to
 * avoid circular imports (same convention as the rest of the system).
 */
export class SR3EWard {

  /** Sorcery (plus its "Astral Combat" specialisation) — same lookup astral combat already uses. */
  static _astralSkillInfo(actor) {
    const sorcery = actor.items.find(i => i.type === 'skill' && i.name.toLowerCase() === 'sorcery');
    if (sorcery) {
      // Improved Ability / augmentation dice. Via the game.sr3e registry — SR3EWard cannot
      // import SR3EItem without recreating the circular dependency.
      const rating  = (sorcery.system.skillRating ?? sorcery.system.rating ?? 1)
        + (game.sr3e?.SR3EItem?._skillBonusDice?.(actor, sorcery) ?? 0);
      const spec = SkillRules.specBonus(sorcery.system, /astral.?combat/i);
      return { skillName: spec ? 'Sorcery (Astral Combat spec)' : 'Sorcery', skillDice: rating + spec, isDefault: false };
    }
    const wil = actor.system.attributes?.willpower?.base ?? 1;
    return { skillName: 'Sorcery (defaulting)', skillDice: Math.max(1, wil), isDefault: true };
  }

  /** Who may act on an astral object, as <option>s: one row per token (TODO 260, so an unlinked goon's Magic loss stays its own), else everyone. */
  static _people(note = () => '') {
    const ok = a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a);
    const scene = game.scenes?.viewed ?? game.scenes?.active ?? null;
    let rows = tokenRows(scene?.tokens?.contents ?? [], ok);
    if (!rows.length) rows = game.sr3e.sceneFirst(game.actors.filter(ok)).map(a => ({ ref: a.id, actor: a, name: a.name }));
    const mine = canvas.tokens?.controlled?.[0]?.actor ?? game.user.character, esc = foundry.utils.escapeHTML;
    return rows.map(r => `<option value="${esc(r.ref)}"${mine && actorRef(mine) === r.ref ? ' selected' : ''}>${esc(r.name)}${note(r.actor)}</option>`).join('');
  }

  static _activeWeaponFocus(actor) {
    return actor.items.find(i => i.type === 'melee' && (i.system.isFocus ?? false) && (i.system.focusActive ?? false));
  }

  /* ------------------------------------------------------------------ */
  /*  1. Casting                                                          */
  /* ------------------------------------------------------------------ */

  static async openCastDialog(caster) {
    if ((caster.system.attributes?.magic?.base ?? 0) <= 0) { ui.notifications.warn(`${caster.name} is not Awakened and cannot cast a ward.`); return; }
    // "the maximum Force you can give a ward equals your Magic Attribute" — the EFFECTIVE rating (F5).
    const magicBase = caster.system.attributes?.magic?.value ?? caster.system.attributes?.magic?.base ?? 0;

    let result = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${caster.name} — Cast Ward` },
      content: `
        <div style="display:flex;flex-direction:column;gap:8px;padding:4px 0">
          <label style="font-size:12px;color:var(--sr-muted)">Force
            <input type="number" id="ward-force" value="${magicBase}" min="1" style="width:100%"/>
          </label>
          <div style="font-size:11px;color:var(--sr-muted)">Max volume: Magic × 50 = ${magicBase * 50}m³ (GM judges actual shape).</div>
          <label style="font-size:12px;color:var(--sr-muted)">Ward Type
            <select id="ward-type" style="width:100%">
              <option value="standard">Standard</option>
              <option value="alarm">Alarm (harder to detect)</option>
              <option value="polarized">Polarized (one-way visibility)</option>
              <option value="masking">Masking (hides magic inside)</option>
            </select>
          </label>
          <label style="font-size:12px;color:var(--sr-muted)">Area Radius (m)
            <input type="number" id="ward-radius" value="5" min="1" style="width:100%"/>
          </label>
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--sr-muted)">
            <input type="checkbox" id="ward-permanent"/> Make Permanent (GM: deduct Force in Karma)
          </label>
          <div style="font-size:11px;color:var(--sr-amber)">Drain: (Force)L Stun — never physical, regardless of Force vs Magic.</div>
        </div>`,
      buttons: [
        { label: 'Cast', action: 'go', default: true, callback: (_e, _b, dialog) => {
          const el = dialog.element;
          result = {
            force:       Math.max(1, parseInt(el.querySelector('#ward-force')?.value) || magicBase),
            wardType:    el.querySelector('#ward-type')?.value ?? 'standard',
            areaRadius:  Math.max(1, parseInt(el.querySelector('#ward-radius')?.value) || 5),
            isPermanent: el.querySelector('#ward-permanent')?.checked ?? false,
          };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!result) return;

    await caster.rollPool(Math.max(1, magicBase), result.force, `🛡 Cast Ward (Force ${result.force})`, {
      isWardCastRoll: true,
      wardCastContext: {
        casterActorId: caster.id,
        force:         result.force,
        wardType:      result.wardType,
        areaRadius:    result.areaRadius,
        isPermanent:   result.isPermanent,
      },
    });
  }

  /** GM side of a placed ward (`sr3e.ward.place`): the actor, owned by the caster's player, and its token. */
  static async _placeAsGM({ caster, requesterId, sceneId, center, force, wardType, isPermanent, weeks, areaRadius }) {
    const ward = await Actor.create({
      name: `${caster.name}'s Ward`,
      type: 'ward',
      ownership: GrantedOwnership.of(caster, game.users.get(requesterId)),
      system: {
        maxForce:       force,
        damage:         0,
        wardType,
        isPermanent,
        weeksRemaining: isPermanent ? 0 : (weeks ?? 0),
        areaRadius,
        creatorActorId: caster.id,
      },
    }, { renderSheet: false });
    const scene = game.scenes.get(sceneId);
    if (ward && scene && center) {
      const half = scene.grid.size / 2;
      const tokenDoc = await ward.getTokenDocument({ x: center.x - half, y: center.y - half });
      await scene.createEmbeddedDocuments('Token', [tokenDoc.toObject()]);
    }
    return ward;
  }

  /** "Place Ward on Canvas" button click — aim, create the Actor + Token, draw the boundary. */
  static async confirmPlaceWard(payload) {
    const caster = actorFrom(payload.casterActorId);
    if (!caster) { ui.notifications.warn('Ward: caster actor not found.'); return; }

    const placed = await game.sr3e.SR3EItem._placeBlastTemplate(caster, payload.areaRadius,
      `Click where the ward's centre goes (${payload.areaRadius} m around it) — right-click or Esc to cancel.`);
    if (!placed) { ui.notifications.info('Ward placement cancelled.'); return; }

    // A base Player may create neither an Actor nor a Token, so the GM's client makes both and hands the ward to the caster's player.
    let made = null;
    try {
      made = await game.sr3e.SR3EQuery.asGM('sr3e.ward.place', { casterRef: payload.casterActorId, sceneId: canvas.scene?.id ?? null, center: placed.center,
        force: payload.force, wardType: payload.wardType, isPermanent: !!payload.isPermanent, weeks: payload.weeks ?? 0, areaRadius: payload.areaRadius });
    } catch (err) {
      console.error('SR3E | placing a ward failed:', err);
      ui.notifications.error('Could not place the ward — is a GM connected?');
      return;
    }
    const ward = await game.sr3e.SR3EQuery.whenHere(made?.id);
    if (!ward) return;

    const { regionId, markerId } = await game.sr3e.SR3EActor._drawBlastArea(placed.center, payload.areaRadius, {
      name: `${ward.name} (boundary)`,
      color: '#c8d4d8',
    });
    await ward.update({ 'system.regionId': regionId ?? '', 'system.markerId': markerId ?? '', 'system.sceneId': canvas.scene?.id ?? '' });

    ui.notifications.info(`${ward.name} placed (Force ${payload.force}).`);
  }

  /* ------------------------------------------------------------------ */
  /*  2. Attacking (breaking)                                             */
  /* ------------------------------------------------------------------ */

  /** Attack a ward in astral combat — SR3 p.176 (TODO 428); see `attackObject`. */
  static async openAttackDialog(ward) {
    return SR3EWard.attackObject({ kind: 'ward', ward });
  }

  /**
   * Attacking an ASTRAL OBJECT — a ward or a bonded focus — in astral combat · SR3 p.176 (TODO 428; rules in `AstralObject`).
   * An Opposed Test: the attacker's Charisma (a spirit's Force; +1 die per 2 Force of a weapon focus) at TN = the object's Force,
   * the object's Force at TN = the attacker's rating. No pools but Karma. The net successes are OFFERED on the card as buttons
   * (the object's Force down, or the attacker's Magic/Force down) — never applied. `target` = `{ kind:'ward', ward }` or
   * `{ kind:'focus', owner, item, focus }`.
   */
  static async attackObject(target) {
    const isFocus = target.kind === 'focus';
    const objName = isFocus ? target.item.name : target.ward.name;
    const actorOpts = SR3EWard._people();
    if (!actorOpts) { ui.notifications.warn(`No actors available to attack ${objName}.`); return; }

    let result = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Attack ${objName}` },
      content: `
        <div style="display:flex;flex-direction:column;gap:8px;padding:4px 0">
          <div style="font-size:12px;color:var(--sr-muted)">Astral combat against an astral object (SR3 p.176): an Opposed Test, the attacker's <b>Charisma</b> (a spirit's Force) against the object's Force. No pools but Karma.</div>
          <label style="font-size:12px;color:var(--sr-muted)">Attacker
            <select id="wa-attacker" style="width:100%">${actorOpts}</select>
          </label>
          <label style="font-size:12px;color:var(--sr-muted)" title="An assailant using a weapon focus adds 1 die per 2 points of its Force (round down). Blank reads the attacker's active weapon focus; 0 for none.">Weapon focus Force
            <input type="number" id="wa-focus-force" value="" min="0" placeholder="blank = their active weapon focus" style="width:100%"/>
          </label>
        </div>`,
      buttons: [
        { label: 'Declare Attack', action: 'go', default: true, callback: (_e, _b, dialog) => {
          const el = dialog.element;
          const raw = el.querySelector('#wa-focus-force')?.value ?? '';
          result = { attackerActorId: el.querySelector('#wa-attacker')?.value, focusForce: raw === '' ? null : Math.max(0, parseInt(raw) || 0) };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!result) return;
    const attacker = actorFrom(result.attackerActorId);
    if (!attacker) return;

    const spirits = game.sr3e.SR3ESpiritSummoning;
    const spiritForce = spirits?._spiritFlag(attacker, 'isSpirit') ? Number(spirits._spiritFlag(attacker, 'force')) || 0 : 0;
    const charisma = attacker.system.attributes?.charisma?.value ?? attacker.system.attributes?.charisma?.base ?? 1;
    const wf = SR3EWard._activeWeaponFocus(attacker);
    const focusForce = result.focusForce ?? (wf ? Foci.forceOf(wf) : 0);
    const atkDice = AstralObject.attackDice({ charisma, spiritForce, weaponFocusForce: focusForce });
    const atkRating = spiritForce || charisma;
    const force = isFocus ? Foci.resistForce(target.focus) : target.ward.system.force;
    const owner = isFocus ? target.owner : target.ward;

    // The object's owner knows at once that it is attacked (SR3 p.176) — no detection test.
    const creator = isFocus ? target.owner : (target.ward.system.creatorActorId ? actorFrom(target.ward.system.creatorActorId) : null);
    const whisper = new Set(game.users.filter(u => u.isGM).map(u => u.id));
    if (creator) for (const u of game.users) if (creator.testUserPermission(u, 'OWNER')) whisper.add(u.id);
    await ChatMessage.create({ speaker: { alias: isFocus ? 'Focus' : 'Ward' }, whisper: Array.from(whisper),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">⚠ ${objName} attacked!</div>
        <div style="font-size:12px;padding:4px 0">${attacker.name} is attacking ${objName}${creator ? ` (${isFocus ? 'bonded to' : 'warded by'} ${creator.name})` : ''}.</div></div>` });

    const ctx = {
      kind: target.kind, attackerRef: actorRef(attacker), ownerRef: actorRef(owner),
      itemId: isFocus ? target.item.id : null, wardRef: isFocus ? null : actorRef(target.ward),
      name: objName, force, originalForce: isFocus ? Number(target.focus.stackMax ?? target.focus.force) || force : (target.ward.system.maxForce ?? force),
      attackerRating: atkRating, spirit: spiritForce > 0,
    };
    await game.sr3e.SR3EActor.rollOpposedPair('astral-object', ctx,
      { actor: attacker, pool: atkDice, tn: AstralObject.attackTN(force),
        label: `⚔ ${attacker.name} attacks ${objName}${spiritForce ? ` (Force ${spiritForce})` : ` (Charisma ${charisma}${Foci.weaponAstralDice(focusForce) ? ` +${Foci.weaponAstralDice(focusForce)} weapon focus` : ''})`}` },
      { actor: owner, pool: Math.max(1, force), tn: AstralObject.objectTN(atkRating), label: `🛡 ${objName} resists (Force ${force})` });
  }

  /** The opposed result: the Force and Magic reductions are OFFERED as buttons; at Force 0 the destruction test is. */
  static async objectResult(ctx, atkDice, defDice) {
    const A = game.sr3e.SR3EActor;
    const attacker = actorFrom(ctx.attackerRef);
    const hits = { a: A.diceResult(atkDice).successes, o: A.diceResult(defDice).successes };
    const r = AstralObject.contest({ attacker: hits.a, object: hits.o, force: ctx.force });
    const pay = o => JSON.stringify(o).replace(/'/g, '&#39;');
    let body, buttons = '';
    if (r.winner === 'attacker') {
      body = `${attacker?.name} wins by ${r.net}: ${ctx.name}'s Force drops by ${r.net} (to ${r.forceAfter}). Force reductions are cumulative unless the object is given a Combat Turn to refresh.`;
      buttons = ctx.kind === 'focus'
        ? `<button type="button" class="sr3e-focus-strike-btn" data-payload='${pay({ ownerRef: ctx.ownerRef, itemId: ctx.itemId, reduce: r.net })}'>🔮 Take ${r.net} Force off ${ctx.name}</button>`
        : `<button type="button" class="sr-assign-damage-btn" data-payload='${pay({ wardActorId: ctx.wardRef, boxes: r.net })}'>🩸 Take ${r.net} Force off ${ctx.name}</button>`;
      if (r.zero) buttons += `<br><button type="button" class="sr-object-destroy-btn" data-payload='${pay({ ...ctx, actorId: ctx.attackerRef })}'>💀 Charisma Test vs ${AstralObject.destroyTN(ctx.originalForce)} to destroy ${ctx.name}</button>`;
    } else if (r.winner === 'object') {
      body = `${ctx.name} wins by ${r.net}: ${attacker?.name}'s ${ctx.spirit ? 'Force' : 'Magic Attribute'} is reduced by ${r.net} (${ctx.spirit ? 'SR3 p.177 gives a recovery rate for Magic only: the GM gives a spirit\'s Force back' : 'regained at 1 point an hour'}).`;
      buttons = `<button type="button" class="sr-object-backlash-btn" data-payload='${pay({ attackerRef: ctx.attackerRef, net: r.net, spirit: ctx.spirit })}'>↘ Reduce ${attacker?.name}'s ${ctx.spirit ? 'Force' : 'Magic'} by ${r.net}</button>`;
    } else {
      body = 'A tie — neither side gains ground.';
    }
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: attacker }),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">⚔ ${ctx.name} [Force ${ctx.force}]</div>
        <div class="sr-roll-meta">${attacker?.name}: ${hits.a} · ${ctx.name}: ${hits.o} — no pools but Karma may be used (SR3 p.176)</div>
        <div class="sr-roll-result">${body}</div>${buttons ? `<div class="sr-soak-action">${buttons}</div>` : ''}</div>` });
  }

  /** The destruction test (SR3 p.176): Charisma (a spirit's Force) vs twice the object's original Force; one success. The player's own roll. */
  static async rollDestroy(p) {
    const attacker = actorFrom(p.attackerRef);
    if (!attacker) return;
    const A = game.sr3e.SR3EActor;
    const tn = AstralObject.destroyTN(p.originalForce);
    const pool = AstralObject.attackDice({ charisma: attacker.system.attributes?.charisma?.value ?? 1, spiritForce: p.spirit ? p.attackerRating : 0 });
    await A.rollThen(attacker, pool, tn, { label: `💀 ${attacker.name} — destroy ${p.name}, Charisma vs ${tn}`,
      followUp: { kind: 'astralObjectDestroy', ctx: { ...p } } });
  }

  static async destroyRolled(ctx, res) {
    const ok = AstralObject.destroyed(res?.successes);
    const pay = JSON.stringify({ ownerRef: ctx.ownerRef, itemId: ctx.itemId, level: 'D' }).replace(/'/g, '&#39;');
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: actorFrom(ctx.attackerRef) }),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">💀 ${ctx.name}</div>
        <div class="sr-roll-result">${res?.successes ?? 0} success${res?.successes === 1 ? '' : 'es'} vs ${AstralObject.destroyTN(ctx.originalForce)} — ${ok ? `${ctx.name} is destroyed (SR3 p.176).` : `${ctx.name} survives.`}</div>
        ${ok && ctx.kind === 'focus' ? `<div class="sr-soak-action"><button type="button" class="sr3e-focus-strike-btn" data-payload='${pay}'>🔮 Destroy ${ctx.name}'s enchantment</button></div>` : ''}
        ${ok && ctx.kind === 'ward' ? `<div class="sr-roll-meta">The GM removes the ward (a temporary ward is gone; a permanent one is rendered ineffective against ${actorFrom(ctx.attackerRef)?.name ?? 'the attacker'}).</div>` : ''}</div>` });
  }

  /** The backlash button: the loser's Magic (or a spirit's Force) goes down by the net successes — banishing's `tempMagicLoss` flag. GM-routed for a spirit. */
  static async applyBacklash({ attackerRef, net, spirit }) {
    const a = actorFrom(attackerRef);
    if (!a) return;
    if (spirit) {
      const cur = Number(game.sr3e.SR3ESpiritSummoning._spiritFlag(a, 'force')) || 0;
      await game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: a.uuid, changes: { 'flags.The2ndChumming3e.force': Math.max(0, cur - net) } });
    } else {
      await game.sr3e.SR3EQuery.setActor(a, { 'flags.The2ndChumming3e.tempMagicLoss': (a.getFlag('The2ndChumming3e', 'tempMagicLoss') ?? 0) + net });
    }
    ui.notifications.info(`${a.name}: ${spirit ? 'Force' : 'Magic'} −${net}.`);
    // At zero the attacker is disrupted (SR3 p.176): a spirit goes, a magician is flung back to the body and checks for Magic Loss.
    const now = spirit ? Number(game.sr3e.SR3ESpiritSummoning._spiritFlag(a, 'force')) || 0 : a.system.attributes?.magic?.value ?? 0;
    if (now <= 0) await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: a }), content: `<div class="sr-roll-card"><div class="sr-roll-header">💀 ${a.name} is disrupted</div>
      <div class="sr-roll-result">${spirit ? 'Force' : 'Magic'} reduced to 0 (SR3 p.176).${spirit ? '' : ' Flung back to the body: check for Magic Loss.'}</div>${spirit ? '' : MagicLoss.buttonHtml('disruption', actorRef(a))}</div>` });
  }

  /** "Ward Resists" button click — rolls the ward's own Force-dice soak. */
  static async handleWardResistClick(btn) {
    const p    = JSON.parse(btn.dataset.payload);
    const ward = actorFrom(p.wardActorId);
    const attacker = actorFrom(p.attackerActorId);
    if (!ward) { ui.notifications.warn('Ward: actor not found.'); return; }
    btn.disabled = true;
    btn.textContent = '⏳ Resisting…';

    const attackerMagic = attacker?.system?.attributes?.magic?.value ?? attacker?.system?.attributes?.magic?.base ?? 1;   // F5: effective first
    // A spell at the ward (SR3 p.176, TODO 408): the Damage Resistance Test is the ward's Force against the SPELL's
    // Force; the ward's creator's Spell Defense dice already came off the successes.
    const vsSpell = p.astralSpell === true;
    await ward.rollPool(AstralObject.dice(ward.system.force), Math.max(2, vsSpell ? (Number(p.spellForce) || 2) : attackerMagic),
      `🛡 ${ward.name} Resists${vsSpell ? ` ${p.spellName ?? 'the spell'}` : ''}`, {
      isWardSoakRoll: true,
      wardSoakContext: {
        wardActorId:  actorRef(ward),
        stagedPower:  p.stagedPower,
        stagedLevel:  p.stagedLevel,
        astralSpell:  vsSpell || undefined,
      },
    });
  }

  /* ------------------------------------------------------------------ */
  /*  3. Fooling (Masking metamagic, MitS p.88-89) — no alert posted     */
  /* ------------------------------------------------------------------ */

  static async openFoolDialog(ward) {
    const actorOpts = SR3EWard._people(a => ` (Grade ${a.system.initiateGrade ?? 0})`);
    if (!actorOpts) { ui.notifications.warn('No actors available to attempt this.'); return; }

    let attackerId = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Fool ${ward.name}` },
      content: `
        <div style="font-size:12px;color:var(--sr-muted);padding:4px 0">
          Requires the Masking metamagic. Rolls 2 × Initiate Grade vs the ward's Force; the ward
          rolls its Force vs the Initiate's Grade. More successes wins — a tie favors the ward.
        </div>
        <label style="font-size:12px;color:var(--sr-muted)">Initiate
          <select id="fool-actor" style="width:100%">${actorOpts}</select>
        </label>`,
      buttons: [
        { label: 'Attempt', action: 'go', default: true, callback: (_e, _b, dialog) => {
          attackerId = dialog.element.querySelector('#fool-actor')?.value;
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!attackerId) return;

    const attacker = actorFrom(attackerId);
    const grade    = Math.max(0, attacker?.system?.initiateGrade ?? 0);
    if (grade <= 0) ui.notifications.warn(`${attacker?.name ?? 'Attacker'} has no Initiate Grade — proceeding anyway (minimal guardrails).`);

    // A ward of Force 7+ explodes the Initiate's 6s — rolled on wave cards; the result waits (F4).
    const ctx = { attackerActorId: actorRef(attacker), wardActorId: actorRef(ward), grade };
    await game.sr3e.SR3EActor.rollOpposedPair('ward-fool', ctx,
      { actor: attacker, pool: grade * 2,         tn: ward.system.force, label: `🌫 ${attacker.name} tries to fool ${ward.name}` },
      { actor: ward,     pool: ward.system.force, tn: grade,             label: `🛡 ${ward.name} resists` });
  }

  static async _postFoolResult(ctx, atkDice, wardDice) {
    const A        = game.sr3e.SR3EActor;
    const attacker = actorFrom(ctx.attackerActorId);
    const ward     = actorFrom(ctx.wardActorId);
    if (!attacker || !ward) return;
    const grade    = ctx.grade;
    const atkRes   = A.diceResult(atkDice);
    const wardRes  = A.diceResult(wardDice);

    const _dice = (r) => r.dice.map(d => `<span class="chase-die${d.success ? ' chase-die-best' : ''}">${d.total}</span>`).join('');
    const won = atkRes.successes > wardRes.successes;
    const outcome = won
      ? `<div class="sr-staging-result">✨ ${attacker.name} slips past ${ward.name} undetected.</div>`
      : `<div class="sr-staging-result sr-soak-blocked">🛡 ${ward.name} holds — ${attacker.name} cannot pass (must try again).</div>`;

    await ChatMessage.create({
      speaker: { alias: 'Ward' },
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header">🌫 Fooling ${ward.name}</div>
          <div class="sr-miji-result-grid">
            <div><strong>${attacker.name}</strong> (${grade * 2} dice): ${atkRes.successes} hit${atkRes.successes !== 1 ? 's' : ''}<br>${_dice(atkRes)}</div>
            <div><strong>${ward.name}</strong> (${ward.system.force} dice): ${wardRes.successes} hit${wardRes.successes !== 1 ? 's' : ''}<br>${_dice(wardRes)}</div>
          </div>
          ${outcome}
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /* ------------------------------------------------------------------ */
  /*  4. Boundary marker maintenance                                      */
  /* ------------------------------------------------------------------ */

  static async redrawBoundary(ward) {
    await SR3EWard._clearBoundary(ward);
    const token = ward.getActiveTokens?.()[0];
    const center = token ? { x: token.center.x, y: token.center.y } : null;
    if (!center) { ui.notifications.warn(`${ward.name} has no token on the active scene.`); return; }
    const { regionId, markerId } = await game.sr3e.SR3EActor._drawBlastArea(center, ward.system.areaRadius ?? 5, {
      name: `${ward.name} (boundary)`,
      color: '#c8d4d8',
    });
    await ward.update({ 'system.regionId': regionId ?? '', 'system.markerId': markerId ?? '', 'system.sceneId': canvas.scene?.id ?? '' });
  }

  static async _clearBoundary(ward) {
    const { regionId, markerId, sceneId } = ward.system;
    if (regionId) {
      const scene = sceneId ? game.scenes.get(sceneId) : canvas.scene;
      const region = scene?.regions?.get(regionId);
      if (region) await region.delete().catch(() => {});
    }
    if (markerId) {
      const g = game.sr3e._blastMarkers?.get(markerId);
      if (g) { try { g.destroy(); } catch { /* ignore */ } game.sr3e._blastMarkers.delete(markerId); }
    }
  }
}
