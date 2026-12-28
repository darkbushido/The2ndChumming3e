/**
 * Surprise on the table · TODO 440, SR3 p.109. The rule is `data/surprise.mjs`; this file is the Foundry side: the result of each
 * ⚡ Surprise Test is kept on the combat, one chat card says who is surprised by whom, the tracker marks them, the GM's window
 * changes or clears it, and the attack and defence windows ask here for their warning.
 *
 * ⚠ Warn, never refuse; nothing is applied. Every write to the combat runs on the GM (`sr3e.surprise.*`).
 */
import { Surprise } from './data/surprise.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';

const NS = 'The2ndChumming3e';
/** SR3 p.109: astral barriers, foci, programs and IC cannot be surprised. */
const UNSURPRISABLE = new Set(['ic', 'host', 'agent', 'ward']);
const esc = s => foundry.utils.escapeHTML(String(s ?? ''));

export class SR3ESurprise {
  /* ── Reading ─────────────────────────────────────────────────────────────────────────────────────────── */

  static combatants(combat) {
    return [...(combat?.combatants ?? [])].filter(c => c.actor && !UNSURPRISABLE.has(c.actor.type));
  }

  static cidOf(combat, actor) {
    if (!combat || !actor) return null;
    const rows = SR3ESurprise.combatants(combat).map(c => ({ cid: c.id, actorId: c.actorId, tokenId: c.tokenId, linked: c.token?.actorLink }));
    return Surprise.combatantFor(rows, { id: actor.id, tokenId: actor.token?.id ?? null, isToken: !!actor.isToken });
  }

  static record(combat) {
    return Surprise.current(combat?.getFlag?.(NS, 'surprise'), combat?.round);
  }

  /** The name to show; a hidden combatant is not named to anyone but the GM's own window and tracker. */
  static nameOf(combat, cid, { secret = false } = {}) {
    const c = combat?.combatants.get(cid);
    return !c || (c.hidden && !secret) ? null : c.name;
  }

  /* ── The warnings the windows show ───────────────────────────────────────────────────────────────────── */

  /** `actor` acts against `target` (null: nobody in particular). The warning text, or null. */
  static actionNote(actor, target = null) {
    const combat = game.combat;
    const me = SR3ESurprise.cidOf(combat, actor);
    if (!me) return null;
    const found = Surprise.blocksAction(SR3ESurprise.record(combat), me, SR3ESurprise.cidOf(combat, target));
    return Surprise.actionText(actor.name, target?.name ?? 'them', found);
  }

  /** `defender` spends Combat Pool against `attacker`. The warning text, or null. */
  static defenceNote(defender, attacker) {
    const combat = game.combat;
    const me = SR3ESurprise.cidOf(combat, defender);
    if (!me) return null;
    // A vehicle's gun: the vehicle, or else its driver, may be the one who surprised him — as `rollVehicleWeapon` warns.
    const driver = attacker?.type === 'vehicle' ? actorFrom(attacker.system?.driverActorId?.trim() ?? '') : null;
    for (const who of [attacker, driver].filter(Boolean)) {
      const found = Surprise.blocksDefence(SR3ESurprise.record(combat), me, SR3ESurprise.cidOf(combat, who));
      if (found) return Surprise.defenceText(defender.name, who.name, found);
    }
    return null;
  }

  /** Say it now (a notification) and hand it back for the window. */
  static warnAction(actor, target = null) {
    const text = SR3ESurprise.actionNote(actor, target);
    if (text) ui.notifications.warn(text);
    return text;
  }

  /** The line a dialog or card shows; '' when there is nothing to say. */
  static banner(text) {
    return text ? `<div class="sr-surprise-warn" style="font-size:11px;color:var(--sr-amber);margin:4px 0">⚠ ${esc(text)}</div>` : '';
  }

  /* ── Writing ─────────────────────────────────────────────────────────────────────────────────────────── */

  /** `FOLLOW_UPS.surpriseRecord`: the ⚡ Surprise Test has its final successes (explosions and all). */
  static async rolled({ actorId }, result) {
    const actor = actorFrom(actorId);
    const combat = game.combat;
    if (!SR3ESurprise.cidOf(combat, actor)) {
      ui.notifications.info(`${actor?.name ?? 'This character'} is not in the current encounter, so the Surprise result is not remembered.`);
      return;
    }
    try {
      const res = await game.sr3e.SR3EQuery.asGM('sr3e.surprise.record', { combatId: combat.id, ref: actorId, successes: result.successes });
      if (res && !res.ok) ui.notifications.warn(`Surprise: ${res.reason}.`);
    } catch (err) {
      ui.notifications.warn(`Surprise result not remembered: ${err?.message ?? err}`);
    }
  }

  static async _save(combat, record) {
    await combat.setFlag(NS, 'surprise', record);
    await SR3ESurprise.postCard(combat, record);
  }

  /** One card per Combat Turn, rewritten as results come in. It has no buttons. */
  static async postCard(combat, record) {
    const lines = record.people
      .filter(p => combat.combatants.get(p.cid) && !combat.combatants.get(p.cid).hidden)
      .map(p => `<div class="sr-roll-meta"><strong>${esc(SR3ESurprise.nameOf(combat, p.cid))}</strong> (${p.successes ?? 'no test'}): ${
        esc(Surprise.describe(record, p.cid, c => SR3ESurprise.nameOf(combat, c)))}</div>`);
    const content = `<div class="sr-roll-card sr-surprise-card"><div class="sr-roll-header">⚡ Surprise — Combat Turn ${record.round}</div>
      ${lines.join('') || '<div class="sr-roll-meta">Nobody is recorded as surprised.</div>'}
      <div class="sr-roll-meta" style="font-size:11px;color:var(--sr-muted)">Against whoever surprised them: no actions, no Combat Pool to defend. Completely surprised: no actions at all.
        Lasts for their current or next action (${Surprise.PAGE}). A reminder only; the GM decides.</div></div>`;
    const known = combat.getFlag(NS, 'surpriseCard');
    const message = known?.round === record.round ? game.messages.get(known.id) : null;
    if (message) return message.update({ content });
    const made = await ChatMessage.create({ content, style: CONST.CHAT_MESSAGE_STYLES.OTHER });
    if (made) await combat.setFlag(NS, 'surpriseCard', { id: made.id, round: record.round });
  }

  /** A combatant's turn has ended (GM, from `SR3ECombat.nextTurn`): a surprised character's limits end with it. */
  static async actionOver(combat, cid) {
    const next = cid ? Surprise.actionOver(combat?.getFlag?.(NS, 'surprise'), combat?.round, cid) : null;
    if (next) await SR3ESurprise._save(combat, next);
  }

  static registerQueries() {
    CONFIG.queries['sr3e.surprise.record'] = async ({ rid, combatId, ref, successes, _requesterId }) =>
      game.sr3e.SR3EQuery.once(rid, async () => {
        game.sr3e.SR3EQuery.assertActiveGM();
        const combat = game.combats.get(combatId);
        const actor = actorFrom(ref);
        const user = game.users.get(_requesterId);
        const cid = SR3ESurprise.cidOf(combat, actor);
        if (!cid) return { ok: false, reason: 'not in that encounter' };
        if (!user?.isGM && !actor.testUserPermission(user, 'OWNER')) return { ok: false, reason: 'not your character' };
        const c = combat.combatants.get(cid);
        const side = Surprise.defaultSide(c.token?.disposition, game.sr3e.SR3EQuery.isPlayerCharacter(actor));
        await SR3ESurprise._save(combat, Surprise.roll(SR3ESurprise.record(combat), combat.round, { cid, successes, side }));
        return { ok: true };
      });
    CONFIG.queries['sr3e.surprise.set'] = async ({ rid, combatId, rows, _requesterId }) =>
      game.sr3e.SR3EQuery.once(rid, async () => {
        game.sr3e.SR3EQuery.assertActiveGM();
        const combat = game.combats.get(combatId);
        if (!game.users.get(_requesterId)?.isGM) return { ok: false, reason: 'only the GM sets surprise by hand' };
        if (!combat) return { ok: false, reason: 'no such encounter' };
        await SR3ESurprise._save(combat, Surprise.fromRows(combat.round, rows));
        return { ok: true };
      });
  }

  /* ── The tracker and the GM's window ─────────────────────────────────────────────────────────────────── */

  static decorateTracker(combat, el) {
    if (!combat || !el) return;
    const record = SR3ESurprise.record(combat);
    for (const p of record.people) {
      const s = Surprise.status(record, p.cid);
      if (!s.active) continue;
      const row = el.querySelector(`[data-combatant-id="${p.cid}"]`);
      const nameEl = row?.querySelector('.combatant-name, .token-name, h4');
      if (!nameEl || row.querySelector('.sr3e-surprise-tag')) continue;
      const tag = document.createElement('span');
      tag.className = 'sr3e-surprise-tag';
      tag.style.cssText = 'font-size:10px;font-weight:bold;padding:1px 5px;border-radius:3px;margin-left:4px;background:var(--sr-amber-bg);color:var(--sr-amber);';
      tag.textContent = s.complete ? 'Completely surprised' : 'Surprised';
      tag.title = `${Surprise.describe(record, p.cid, c => SR3ESurprise.nameOf(combat, c, { secret: game.user.isGM }))} (${Surprise.PAGE})`;
      nameEl.appendChild(tag);
    }
    if (game.user.isGM && !el.querySelector('.sr3e-surprise-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sr3e-surprise-btn';
      btn.textContent = '⚡ Surprise';
      btn.title = `Who is surprised by whom this Combat Turn (${Surprise.PAGE}) — change or clear it`;
      btn.addEventListener('click', ev => { ev.preventDefault(); SR3ESurprise.openWindow(combat); });
      (el.querySelector('header') ?? el).appendChild(btn);
    }
  }

  static async openWindow(combat) {
    if (!game.user.isGM) return;
    const record = SR3ESurprise.record(combat);
    const all = SR3ESurprise.combatants(combat);
    const option = (v, label, sel) => `<option value="${v}" ${v === sel ? 'selected' : ''}>${label}</option>`;
    const rows = all.map(c => {
      const p = Surprise.person(record, c.id);
      const s = Surprise.status(record, c.id);
      const side = p ? p.side : Surprise.defaultSide(c.token?.disposition, game.sr3e.SR3EQuery.isPlayerCharacter(c.actor));
      const others = all.filter(o => o.id !== c.id).map(o =>
        `<label style="display:inline-flex;gap:3px;margin-right:8px"><input type="checkbox" class="sr-su-by" value="${o.id}" ${s.by.includes(o.id) ? 'checked' : ''}/>${esc(o.name)}</label>`).join('');
      return `<fieldset class="sr-su-row" data-cid="${c.id}" style="margin-bottom:6px">
        <legend>${esc(c.name)}</legend>
        <label>Side <select class="sr-su-side">${option('A', 'A', side)}${option('B', 'B', side)}${option('', 'neither', side)}</select></label>
        <label style="margin-left:8px">Successes <input type="number" class="sr-su-hits" min="0" value="${p?.successes ?? ''}" style="width:50px"/></label>
        <label style="margin-left:8px"><input type="checkbox" class="sr-su-done" ${p?.done ? 'checked' : ''}/> action passed</label>
        <div style="font-size:11px;margin-top:4px">Surprised by: ${others || '—'}</div>
        <label style="font-size:11px"><input type="checkbox" class="sr-su-hand" ${Array.isArray(p?.by) ? 'checked' : ''}/> set by hand</label>
        <label style="font-size:11px;margin-left:8px"><input type="checkbox" class="sr-su-complete" ${s.complete ? 'checked' : ''}/> completely surprised</label>
      </fieldset>`;
    }).join('');

    const read = root => [...root.querySelectorAll('.sr-su-row')].map(r => ({
      cid: r.dataset.cid,
      side: r.querySelector('.sr-su-side').value,
      successes: r.querySelector('.sr-su-hits').value,
      done: r.querySelector('.sr-su-done').checked,
      hand: r.querySelector('.sr-su-hand').checked,
      complete: r.querySelector('.sr-su-complete').checked,
      by: [...r.querySelectorAll('.sr-su-by:checked')].map(b => b.value),
    }));

    // Ticking a name by hand marks the row; a row not set by hand follows the successes and sides as they are typed.
    const wireWindow = (_event, dialog) => {
      const root = dialog.element;
      root.addEventListener('change', ev => {
        const row = ev.target.closest('.sr-su-row');
        if (row && ev.target.matches('.sr-su-by, .sr-su-complete')) row.querySelector('.sr-su-hand').checked = true;
        const rec = Surprise.fromRows(combat.round, read(root).map(r => ({ ...r, done: false })));
        for (const el of root.querySelectorAll('.sr-su-row')) {
          if (el.querySelector('.sr-su-hand').checked) continue;
          const s = Surprise.status(rec, el.dataset.cid);
          el.querySelectorAll('.sr-su-by').forEach(b => { b.checked = s.by.includes(b.value); });
          el.querySelector('.sr-su-complete').checked = s.complete;
        }
      });
    };

    let save = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `⚡ Surprise — Combat Turn ${record.round}` },
      position: { width: 520 },
      content: `<p style="font-size:12px">More successes than an opponent: you can act against them. The same or fewer: you can't (${Surprise.PAGE}).
          Leave Successes empty for anyone who did not test; a name ticked by hand still counts.</p>
        <div style="max-height:55vh;overflow-y:auto">${rows || 'Nobody in this encounter can be surprised.'}</div>`,
      buttons: [
        { label: 'Save', action: 'save', default: true, callback: (_e, _b, d) => { save = read(d.element); } },
        { label: 'Clear surprise', action: 'clear', callback: () => { save = []; } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: wireWindow,
    });
    if (!save) return;
    const res = await game.sr3e.SR3EQuery.asGM('sr3e.surprise.set', { combatId: combat.id, rows: save });
    if (res && !res.ok) ui.notifications.warn(`Surprise: ${res.reason}.`);
  }

  /** The ref a card carries for the character who tested (TODO 260). */
  static followUp(actor) {
    return { kind: 'surpriseRecord', ctx: { actorId: actorRef(actor) } };
  }
}
