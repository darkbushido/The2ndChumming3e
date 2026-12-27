/**
 * Orthodox cybercombat, the parts around the attack — SR3 pp.221-227 (TODO 403, TODO 405). Rules: `data/orthodox-cybercombat.mjs`
 * and `data/orthodox-maneuvers.mjs`. Everything here announces and offers; a click records, nothing is applied on its own.
 *
 * - **Maneuvers** (Evade Detection, Parry Attack, Position Attack): a Simple Action and an Opposed Test, Evasion against Sensor.
 *   The card offers to record the bonus; the next attack's dialog pre-fills it and spends it.
 * - **Slow** against proactive IC; **Black Hammer / Killjoy** against a persona (the attack dialog branches here).
 * - **Simsense overload** after white or gray IC damages a persona; **the IC's own Condition Monitor**.
 */
import { actorFrom, actorRef } from './data/actor-ref.mjs';
import { OrthodoxCybercombat as CC } from './data/orthodox-cybercombat.mjs';
import { OrthodoxManeuvers as MV, utilityRating } from './data/orthodox-maneuvers.mjs';
import { OrthodoxAsist } from './data/orthodox-asist.mjs';
import { HackingPool } from './data/hacking-pool.mjs';
import { OrthodoxWorms } from './data/orthodox-worms.mjs';   // TODO 441 — a deathworm, Matrix p.93

const SYS = 'The2ndChumming3e';
const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
const json = o => JSON.stringify(o).replace(/'/g, '&#39;');
/** The owner writes; anyone else asks the GM (`sr3e.actor.set`). */
const setActor = (actor, changes) => (actor.isOwner ? actor.update(changes)
  : game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: actor.uuid, changes }));
const count = dice => (dice ?? []).filter(d => d.success).length;
const diceHtml = dice => (dice ?? []).map(d => `<span class="chase-die${d.success ? ' chase-die-best' : ''}">${d.total}</span>`).join('');

export class SR3EOrthoCyber {

  /* ── What an icon is, for the tests that look at it ─────────────────────────────────────── */

  /** The icon's own numbers: IC reads the host's Security Value for Evasion and Sensor (SR3 p.224). */
  static icon(actor) {
    const cm = CC.cmPenalty(actor.system.orthodoxMatrixCM?.value);
    if (actor.type === 'ic') {
      const host = actor.system.activeHostId ? actorFrom(actor.system.activeHostId) : null;
      const sv = host?.system?.orthodoxSecurityValue ?? 0;
      return { isIC: true, evasion: sv, sensor: sv, cloak: 0, lockOn: 0, cm, pool: 0,
        proactive: actor.system.orthodoxProactive !== false, hostId: host?.id ?? '' };
    }
    const deck = actor.system.orthodoxDeck ?? {};
    return { isIC: false, evasion: deck.evasion ?? 0, sensor: deck.sensor ?? 0,
      cloak: utilityRating(actor.items, MV.CLOAK), lockOn: utilityRating(actor.items, MV.LOCK_ON), cm,
      pool: actor.system.derived?.availableHackingPool ?? 0, proactive: true,
      hostId: actor.system.orthodoxRunState?.currentHostId ?? '' };
  }

  /** The icons a maneuver or an attack can face on this actor's host: IC deployed there, and other deckers on it. */
  static opponents(actor) {
    const hostId = SR3EOrthoCyber.icon(actor).hostId;
    if (!hostId) return [];
    return game.actors.filter(a => a.id !== actor.id && game.sr3e.isLiveActor(a) && (
      (a.type === 'ic' && (a.system.activeHostId ?? '') === hostId && a.system.deployed) ||
      ((a.type === 'character' || a.type === 'npc') && a.system.orthodoxRunState?.currentHostId === hostId)));
  }

  /* ── The bonus an icon carries until its next attack (SR3 p.225) ──────────────────────── */

  static stanceOf(actor) { return MV.stance(actor?.getFlag?.(SYS, 'cyberStance')); }

  static async saveStance(actor, stance) {
    if (actor) await setActor(actor, { [`flags.${SYS}.cyberStance`]: stance });
  }

  /**
   * What the attacker's and target's stances do to this attack: `{ tn, power, notes }`. The attack dialogs add `tn` and `power`
   * to their pre-filled (editable) numbers.
   */
  static attackMods(attacker, target) {
    const pos = MV.positionEffect(SR3EOrthoCyber.stanceOf(attacker));
    const parry = MV.parryTN(SR3EOrthoCyber.stanceOf(target), actorRef(attacker));
    const notes = [];
    if (pos.tn) notes.push(`position attack ${pos.tn} TN`);
    if (pos.power) notes.push(`position attack +${pos.power} Power`);
    if (parry) notes.push(`${target?.name ?? 'target'}'s parry +${parry} TN`);
    return { tn: pos.tn + parry, power: pos.power, notes };
  }

  /** The attack is made: the attacker's position bonus and the target's parry bonus are spent (p.225). */
  static async spendStances(attacker, target) {
    const next = MV.afterAttack(SR3EOrthoCyber.stanceOf(attacker), SR3EOrthoCyber.stanceOf(target), actorRef(attacker));
    const a = SR3EOrthoCyber.stanceOf(attacker), t = SR3EOrthoCyber.stanceOf(target);
    if (a.position) await SR3EOrthoCyber.saveStance(attacker, next.attacker);
    if (target && t.parry && !next.target.parry) await SR3EOrthoCyber.saveStance(target, next.target);
  }

  /* ── Maneuvers (SR3 pp.224-225) ───────────────────────────────────────────────────────── */

  static async maneuver(actor) {
    const me = SR3EOrthoCyber.icon(actor);
    if (!me.hostId) return void ui.notifications.warn('Not on a host — log on (decker) or link a host (IC) first.');
    if (me.isIC && !me.proactive) ui.notifications.warn('Reactive IC does not act on its own, so it does not maneuver — go ahead only if the GM rules otherwise.');
    const others = SR3EOrthoCyber.opponents(actor);
    if (!others.length) return void ui.notifications.warn('No icon on this host to maneuver against.');

    const row = a => {
      const o = SR3EOrthoCyber.icon(a);
      return `<option value="${a.id}" data-sensor="${o.sensor}" data-evasion="${o.evasion}" data-lockon="${o.lockOn}" data-cm="${o.cm}"
        data-pool="${a.type === 'ic' ? 0 : o.pool}">${esc(a.name)}${a.type === 'ic' ? ' [IC]' : ''}</option>`;
    };
    const moverCap = HackingPool.cap(me.pool, me.evasion);
    // The interface's own TN changes (Matrix p.20), on each decker's side.
    const asistTN = a => (a.type === 'ic' ? 0 : OrthodoxAsist.matrixTN(OrthodoxAsist.flagsOf(a), a.system.matrixUserMode).mod
      + OrthodoxWorms.deathwormTN(OrthodoxWorms.of(a)));
    let chosen = null;
    const wire = (_app, html) => {
      const q = s => html.querySelector(s);
      const sync = () => {
        const opt = q('#mv-opp').selectedOptions[0];
        const s = MV.sides({ evasion: parseInt(q('#mv-dice').value) || 0, cloak: me.cloak, cm: me.cm },
          { sensor: parseInt(opt.dataset.sensor) || 0, lockOn: parseInt(opt.dataset.lockon) || 0, cm: parseInt(opt.dataset.cm) || 0 });
        q('#mv-tn').value = s.atkTN + asistTN(actor);
        q('#mv-odice').value = s.defDice;
        q('#mv-otn').value = s.defTN + asistTN(others.find(a => a.id === opt.value) ?? {});
        capOther();
      };
      // The other icon's pool is held to the base dice of ITS test, its Sensor dice (SR3 p.44), as the mover's is.
      const capOther = () => {
        const ohp = q('#mv-ohp');
        ohp.max = HackingPool.cap(parseInt(q('#mv-opp').selectedOptions[0].dataset.pool) || 0, parseInt(q('#mv-odice').value) || 0);
        if ((parseInt(ohp.value) || 0) > ohp.max) ohp.value = ohp.max;
      };
      q('#mv-opp').addEventListener('change', sync);
      q('#mv-dice').addEventListener('input', sync);
      q('#mv-odice').addEventListener('input', capOther);
      sync();
    };
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name}: Combat Maneuver` },
      content: `<div style="display:flex;flex-direction:column;gap:8px">
        <p style="margin:0;font-size:12px">A Simple Action: an Opposed Test, ${esc(actor.name)}'s Evasion against the other icon's Sensor
          (Security Value for IC). Cloak ${me.cloak} lowers its TN, the other's Lock-On lowers the other TN (SR3 p.224).</p>
        <label>Maneuver: <select id="mv-kind" style="width:100%">${Object.entries(MV.MANEUVERS)
          .map(([k, m]) => `<option value="${k}">${m.label}</option>`).join('')}</select></label>
        <label>Against: <select id="mv-opp" style="width:100%">${others.map(row).join('')}</select></label>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <label>Evasion dice: <input type="number" id="mv-dice" value="${me.evasion}" min="1" max="30" style="width:52px"></label>
          <label>TN: <input type="number" id="mv-tn" value="2" min="2" max="30" style="width:52px"></label>
          <label>Hacking Pool (${moverCap} max): <input type="number" id="mv-hp" value="0" min="0" max="${moverCap}" style="width:52px"></label>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <label>Other's Sensor dice: <input type="number" id="mv-odice" value="1" min="1" max="30" style="width:52px"></label>
          <label>TN: <input type="number" id="mv-otn" value="2" min="2" max="30" style="width:52px"></label>
          <label>Its Hacking Pool: <input type="number" id="mv-ohp" value="0" min="0" max="0" style="width:52px"></label>
        </div>
        ${me.cm ? `<p style="margin:0;font-size:11px;color:var(--sr-amber)">${esc(actor.name)}'s Condition Monitor adds +${me.cm} to its TN.</p>` : ''}
      </div>`,
      render: (_event, dialog) => wire(dialog, dialog.element),
      buttons: [
        {
          label: 'Maneuver', action: 'ok', default: true,
          callback: (_e, _b, dlg) => {
            const q = s => dlg.element.querySelector(s);
            chosen = {
              kind: q('#mv-kind').value, oppId: q('#mv-opp').value,
              dice: Math.max(1, parseInt(q('#mv-dice').value) || 1), tn: Math.max(2, parseInt(q('#mv-tn').value) || 2),
              hp: HackingPool.cap(parseInt(q('#mv-hp').value) || 0, moverCap),
              odice: Math.max(1, parseInt(q('#mv-odice').value) || 1), otn: Math.max(2, parseInt(q('#mv-otn').value) || 2),
              ohp: HackingPool.cap(parseInt(q('#mv-ohp').value) || 0,
                HackingPool.cap(parseInt(q('#mv-opp').selectedOptions[0].dataset.pool) || 0, Math.max(1, parseInt(q('#mv-odice').value) || 1))),
            };
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!chosen) return;
    const opp = actorFrom(chosen.oppId);
    if (!opp) return;

    game.sr3e.SR3EActionLedger?.begin(actor);
    await game.sr3e.SR3EActionLedger?.charge(actor, 'orthoManeuver', MV.MANEUVERS[chosen.kind].label);
    const hpMine = chosen.hp > 0 ? await actor.spendHackingPool(chosen.hp) : 0;
    const hpTheirs = chosen.ohp > 0 ? await opp.spendHackingPool(chosen.ohp) : 0;
    const ctx = {
      kind: chosen.kind, moverActorId: actorRef(actor), otherActorId: actorRef(opp),
      moverName: actor.name, otherName: opp.name, otherIsIC: opp.type === 'ic',
    };
    await game.sr3e.SR3EActor.rollOpposedPair('ortho-maneuver', ctx,
      { actor, pool: chosen.dice + hpMine, tn: chosen.tn, label: `🎭 ${actor.name} — ${MV.MANEUVERS[chosen.kind].label}` },
      { actor: opp, pool: chosen.odice + hpTheirs, tn: chosen.otn, label: `👁 ${opp.name} opposes` });
  }

  /** Both sides have rolled. */
  static async onManeuver(ctx, moverDice, otherDice) {
    const a = count(moverDice), d = count(otherDice);
    const out = MV.outcome(a, d);
    const m = MV.MANEUVERS[ctx.kind];
    const head = `<div class="sr-miji-result-grid">
        <div><strong>${esc(ctx.moverName)}</strong> (Evasion): ${a} hit${a === 1 ? '' : 's'}<br>${diceHtml(moverDice)}</div>
        <div><strong>${esc(ctx.otherName)}</strong> (Sensor): ${d} hit${d === 1 ? '' : 's'}<br>${diceHtml(otherDice)}</div></div>`;
    const btn = (label, extra) => `<div class="sr-soak-action"><button class="sr-maneuver-btn"
      data-payload='${json({ moverActorId: ctx.moverActorId, otherActorId: ctx.otherActorId, ...extra })}'>${label}</button></div>`;
    let body;
    if (ctx.kind === 'position') {
      if (out.winner === 'none') {
        body = `<div class="sr-staging-result">No bonus: neither icon won the Success Contest.</div>`;
      } else {
        const who = out.winner === 'mover' ? ctx.moverName : ctx.otherName;
        const holder = out.winner === 'mover' ? ctx.moverActorId : ctx.otherActorId;
        body = `<div class="sr-staging-result" style="color:var(--sr-${out.winner === 'mover' ? 'green' : 'red'})">
          ${out.winner === 'mover' ? '✓' : '⚠ It backfires:'} <strong>${esc(who)}</strong> wins by ${out.net} and may lower the TN of its next attack by ${out.net}
          or raise its Power by ${out.net} (${m.page}).</div>
          ${btn(`🎯 ${esc(who)}: −${out.net} TN on the next attack`, { holderActorId: holder, record: 'position', mode: 'tn', net: out.net })}
          ${btn(`💥 ${esc(who)}: +${out.net} Power on the next attack`, { holderActorId: holder, record: 'position', mode: 'power', net: out.net })}`;
      }
    } else if (out.winner !== 'mover') {
      body = `<div class="sr-staging-result" style="color:var(--sr-red)">✗ The maneuver fails${a ? '' : ' (no successes)'}.</div>`;
    } else if (ctx.kind === 'parry') {
      body = `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${esc(ctx.moverName)} wins by ${out.net}: attacks against it take +${out.net} TN
        until ${esc(ctx.otherName)}'s next attack. The bonus survives ${esc(ctx.otherName)}'s position attack and is lost if either icon evades detection (${m.page}).</div>
        ${btn(`🛡 Record the parry (+${out.net} TN against ${esc(ctx.otherName)})`, { holderActorId: ctx.moverActorId, record: 'parry', net: out.net, against: ctx.otherActorId })}`;
    } else {
      body = `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${esc(ctx.moverName)} evades detection by ${esc(ctx.otherName)} for <strong>${out.net}</strong> Combat Turn${out.net === 1 ? '' : 's'}.
        ${ctx.otherIsIC
          ? `IC re-detects it in that many turns, shortened by 1 for each point added to the security tally meanwhile; it shows up at the end of the last turn (${m.page}).`
          : `${esc(ctx.otherName)} needs a Locate Decker operation to find it again (${m.page}).`}
        Any parry bonus on either icon is lost.</div>
        ${btn(`🫥 Record: ${esc(ctx.moverName)} evading ${out.net} turn${out.net === 1 ? '' : 's'}, parries ended`, { holderActorId: ctx.moverActorId, record: 'evade', net: out.net })}`;
    }
    await ChatMessage.create({
      speaker: { alias: 'Cybercombat' },
      content: `<div class="sr-roll-card sr-miji-card"><div class="sr-roll-header">🎭 ${m.label} — ${esc(ctx.moverName)} vs ${esc(ctx.otherName)}</div>
        ${head}${body}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /** A click on a maneuver card's record button. */
  static async record(pl) {
    const holder = actorFrom(pl.holderActorId);
    if (!holder) return void ui.notifications.warn('That icon is gone.');
    const other = actorFrom(pl.holderActorId === pl.moverActorId ? pl.otherActorId : pl.moverActorId);
    if (pl.record === 'parry') {
      await SR3EOrthoCyber.saveStance(holder, MV.withParry(SR3EOrthoCyber.stanceOf(holder), pl.net, pl.against));
    } else if (pl.record === 'position') {
      await SR3EOrthoCyber.saveStance(holder, MV.withPosition(SR3EOrthoCyber.stanceOf(holder), pl.mode, pl.net));
    } else if (pl.record === 'evade') {
      await SR3EOrthoCyber.saveStance(holder, MV.afterEvade(SR3EOrthoCyber.stanceOf(holder), { evader: true, turns: pl.net }));
      if (other) await SR3EOrthoCyber.saveStance(other, MV.afterEvade(SR3EOrthoCyber.stanceOf(other)));
    }
    ui.notifications.info(`${holder.name}: recorded — the next attack's dialog will pre-fill it.`);
  }

  /* ── Slow (SR3 p.222) ─────────────────────────────────────────────────────────────────── */

  /** The decker fires Slow at proactive IC: an Opposed Test, Security Value against the Slow Rating (SR3 p.222). */
  static async slow(decker, ic, program, { atkTN, rating, atkHp = 0 }) {
    const host = actorFrom(ic.system.activeHostId ?? '');
    const sv = host?.system?.orthodoxSecurityValue ?? 0;
    if (!MV.slowWorks(ic.system.orthodoxProactive)) ui.notifications.warn(`${ic.name} is reactive IC — the slow utility does not work on it (SR3 p.222).`);
    const test = MV.slowTest({ rating: rating ?? program.rating, securityValue: sv });
    const ctx = { deckerActorId: actorRef(decker), icActorId: actorRef(ic), deckerName: decker.name, icName: ic.name,
      programName: program.name, rating: rating ?? program.rating, sv };
    await game.sr3e.SR3EActor.rollOpposedPair('ortho-slow', ctx,
      // The decker's TN is the dialog's (Security Value plus their own modifiers, editable); the IC's is the Slow Rating.
      { actor: decker, pool: test.deckerDice + atkHp, tn: Math.max(2, atkTN || test.deckerTN), label: `🐌 ${decker.name} — ${program.name}` },
      { actor: ic, pool: test.icDice, tn: test.icTN, label: `🛡 ${ic.name} (Security Value ${sv})` });
  }

  static async onSlow(ctx, deckerDice, icDice) {
    const a = count(deckerDice), d = count(icDice);
    const o = MV.slowOutcome(a, d);
    await ChatMessage.create({
      speaker: { alias: 'Cybercombat' },
      content: `<div class="sr-roll-card sr-miji-card"><div class="sr-roll-header">🐌 Slow — ${esc(ctx.deckerName)} vs ${esc(ctx.icName)}</div>
        <div class="sr-miji-result-grid">
          <div><strong>${esc(ctx.programName)}</strong> (${ctx.rating}): ${a} hit${a === 1 ? '' : 's'}<br>${diceHtml(deckerDice)}</div>
          <div><strong>${esc(ctx.icName)}</strong> (Security Value ${ctx.sv}): ${d} hit${d === 1 ? '' : 's'}<br>${diceHtml(icDice)}</div></div>
        ${o.lost
          ? `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${esc(ctx.icName)} loses <strong>${o.lost}</strong> action${o.lost === 1 ? '' : 's'}
              (${o.net} net successes, 1 per 2). With none left this turn it hangs (SR3 p.222).</div>
             <div class="sr-roll-meta" style="font-size:11px">A slowed IC raises no security tally, but suppressing it takes 1 point of Detection Factor (SR3 p.212, p.222);
              unsuppressed, it rolls Initiative again next Combat Turn and resumes.</div>`
          : `<div class="sr-staging-result" style="color:var(--sr-red)">✗ Nothing happens to ${esc(ctx.icName)}${a > d ? ' (under 2 net successes)' : ''}.</div>`}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /* ── The IC's Condition Monitor (SR3 p.226) ──────────────────────────────────────────── */

  /** The attacker's card button: boxes onto the IC icon. */
  static async assignICBoxes(pl) {
    const ic = actorFrom(pl.icActorId);
    if (!ic) return void ui.notifications.warn('That IC is gone.');
    const next = CC.addBoxes(ic.system.orthodoxMatrixCM?.value ?? 0, pl.boxes);
    await setActor(ic, { 'system.orthodoxMatrixCM.value': next.value });
    if (next.newlyCrashed) {
      await game.sr3e.SR3EQuery.whisperGM({
        content: `<div class="sr-roll-card"><div class="sr-roll-header" style="color:var(--sr-red)">💥 ${esc(ic.name)} crashes</div>
          <div class="sr-roll-meta">Matrix CM full. Crashed IC raises the decker's security tally unless suppressed (SR3 p.212, p.226) — the GM adds it
          and undeploys the program.</div></div>`,
      });
      await game.sr3e.SR3EOrthoIC.trapOffer(ic, pl.deckerName);
    } else {
      ui.notifications.info(`${ic.name}: Matrix CM ${next.value}/10 (${pl.dmgCode}).`);
    }
  }

  /* ── Simsense overload (SR3 pp.226-227) ───────────────────────────────────────────────── */

  /** The decker's click: Willpower against 2 / 3 / 5 by the level their icon took. */
  static async simsense(pl) {
    const decker = actorFrom(pl.deckerActorId);
    const tn = CC.simsenseTN(pl.level);
    if (!decker || !tn) return;
    const will = decker.system.attributes?.willpower?.value ?? decker.system.attributes?.willpower?.base ?? 1;
    // A wound modifier applies to a Willpower Test as to any other (SR3 p.125); the Hacking Pool does not (SR3 p.44).
    const total = tn + game.sr3e.SR3EActor.woundTN(decker);
    await game.sr3e.SR3EActor.rollThen(decker, will, total, {
      label: `🧠 ${decker.name} — simsense overload, Willpower (${total})`,
      followUp: { kind: 'simsense', ctx: { ...pl, tn: total } },
    });
  }

  static async simsenseRolled(ctx, res) {
    const failed = res.successes < 1;
    const apply = json({ actorId: ctx.deckerActorId, deckerName: ctx.deckerName });
    await ChatMessage.create({
      speaker: { alias: 'Cybercombat' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🧠 Simsense overload — ${esc(ctx.deckerName)}</div>
        <div class="sr-staging-result" style="color:var(--sr-${failed ? 'red' : 'green'})">${failed
          ? `✗ Willpower (${ctx.tn}) fails: ${esc(ctx.deckerName)} takes a <strong>Light Stun</strong> wound — 1 box on the Mental Condition Monitor (SR3 p.227).`
          : `✓ Willpower (${ctx.tn}): ${res.successes} success${res.successes === 1 ? '' : 'es'} — the resonance does nothing.`}</div>
        ${failed ? `<div class="sr-soak-action"><button class="sr-simsense-btn" data-payload='${apply}'>🧠 Fill 1 Stun box on ${esc(ctx.deckerName)}</button></div>` : ''}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /** The offered Light Stun box. */
  static async applyOverload(pl) {
    const a = actorFrom(pl.actorId);
    if (!a) return;
    const cur = a.system.wounds?.stun?.value ?? 0;
    await setActor(a, { 'system.wounds.stun.value': cur + 1 });
    ui.notifications.info(`${a.name}: Stun ${cur + 1}.`);
  }

  /** The simsense button for a damaged persona, or ''. */
  static overloadButton(ctx, level) {
    if (!CC.simsenseApplies({ attackerIsIC: !ctx.attackerIsDecker, blackIC: !!ctx.blackIC })) return '';
    if (CC.crashesOutright(level)) {
      return `<div class="sr-roll-meta" style="font-size:11px">Deadly damage crashes ${esc(ctx.deckerName)}'s icon outright: no overload test, but dump shock (SR3 p.227).</div>`;
    }
    const tn = CC.simsenseTN(level);
    if (!tn) return '';
    const pl = json({ deckerActorId: ctx.deckerActorId, deckerName: ctx.deckerName, level });
    return `<div class="sr-roll-meta" style="font-size:11px">Simsense overload from white or gray IC (SR3 p.227): Willpower (${tn}), or a Light Stun wound.</div>
      <div class="sr-soak-action"><button class="sr-simsense-roll-btn" data-payload='${pl}'>🧠 ${esc(ctx.deckerName)}: Willpower (${tn}) vs overload</button></div>`;
  }
}
