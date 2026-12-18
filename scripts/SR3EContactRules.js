import { ContactUpkeep, ContactRaise, WrongParty, Enemies, FriendsOfAFriend, ENEMY_TABLE, ENEMY_MEANING } from './data/companion-contacts.mjs';
import { ContactLevels } from './data/contacts.mjs';
import { Calendar } from './data/calendar.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';

/**
 * 🤝 The Shadowrun Companion's contact rules in play · SRComp pp.59-72 (TODO 431). Rules: `data/companion-contacts.mjs`.
 *
 * - **Upkeep** (p.60): the contact sheet shows the year's cost by Level and what was spent; 💴 Pay records a payment (and
 *   takes the nuyen through the Ledger when the owner ticks it). A lapsed year is a WARNING; the GM drops a Level with
 *   ⬇ — nothing drops by itself.
 * - **Raising** (p.60): ⬆ costs Karma equal to twice the new Level through the Ledger, **with the GM's approval**. A GM
 *   confirms in a dialog; a player posts a request card whose ✅ is the GM's button.
 * - **Wrong Party Test** (pp.63-64): a GM button on the Legwork card rolls one die per person at TN 6 (plus the FOF
 *   modifiers); successes accumulate across one line of inquiry and the card names the consequence tier.
 * - **Enemies** (pp.68-72): a list on the Contacts tab with Rating and Power / Motivation / Knowledge.
 * ⚠ Warn, never refuse; offer, never apply — every figure is the GM's to overwrite.
 */

const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
const yen = n => `${(Number(n) || 0).toLocaleString('en-US')}¥`;
const now = () => game.time?.worldTime ?? 0;
export const payloadAttr = o => JSON.stringify(o).replace(/'/g, '&#39;');

export class SR3EContactRules {

  /* ── Upkeep and levels, on the contact's own sheet ─────────────────────────────────────────────────────── */

  /** The 🤝 Companion section of a contact's sheet. Buttons are sheet actions; nothing here has a `name`. */
  static itemHtml(item) {
    const s = item.system ?? {};
    const st = ContactUpkeep.status(s, now());
    const level = ContactLevels.clamp(s.level);
    const raise = ContactRaise.assess({ level, karma: item.actor?.system?.karma ?? 0 });
    const fof = FriendsOfAFriend.perLevel(s.archetype) === 2
      ? 'Knows two Friends of a Friend at each Level (a fixer or Mr. Johnson, SRComp p.62).'
      : 'Knows a Level 1, a Level 2 and a Level 3 Friend of a Friend (SRComp p.62).';
    const lines = [
      `<div><strong>Upkeep ${st.year}:</strong> ${yen(st.spent)} of ${yen(st.due)}${s.upkeepCost > 0 ? ' (the GM\'s figure)' : ` (Level ${level} table, SRComp p.60)`}
        — ${st.paid ? '<span style="color:var(--sr-green)">paid</span>' : `<span style="color:var(--sr-amber)">${yen(st.remaining)} to go</span>`}</div>`,
      ...st.warnings.map(w => `<div style="color:var(--sr-amber)">⚠ ${esc(w)}</div>`),
      level === 1 && st.lapsedYears > 0
        ? `<div style="color:var(--sr-amber)">A Level 1 contact that is not kept up is lost: ${ContactUpkeep.LOST_OPTIONS.map(esc).join(' · ')}</div>` : '',
      `<div style="color:var(--sr-muted)">${esc(fof)}</div>`,
    ].join('');
    const own = item.isOwner;
    const buttons = [
      own ? `<button type="button" class="btn-sm" data-action="contactPayUpkeep" title="Record a payment toward this year's upkeep — drinks, a favour, a credstick (SRComp p.60)">💴 Pay upkeep…</button>` : '',
      own && raise.ok ? `<button type="button" class="btn-sm" data-action="contactRaise" title="${esc(`Level ${raise.from} → ${raise.to} for ${raise.cost} Karma; the GM approves (SRComp p.60)`)}">⬆ Raise to Level ${raise.to} (${raise.cost} Karma)</button>` : '',
      game.user.isGM ? `<button type="button" class="btn-sm" data-action="contactDrop" title="The GM's call: drop this contact a Level for neglect (SRComp p.60)">⬇ Drop a Level</button>` : '',
    ].join(' ');
    const log = (Array.isArray(s.upkeepLog) ? s.upkeepLog : []).slice(-5).reverse()
      .map(e => `<div>${esc(Calendar.format(e.when))} — ${yen(e.amount)}${e.note ? ` · ${esc(e.note)}` : ''}</div>`).join('');
    return `<div class="sr-contact-companion" style="margin:6px 0;font-size:12px">
      <h3 class="section-hdr">🤝 Upkeep &amp; levels <span style="font-size:10px;color:var(--sr-dim)">Shadowrun Companion</span></h3>
      <div class="form-grid">
        <label class="form-field"><span class="field-label">Yearly upkeep override (¥, 0 = table)</span>
          <input type="number" name="system.upkeepCost" value="${Number(s.upkeepCost) || 0}" min="0" step="100"/></label>
      </div>
      ${lines}${buttons ? `<div style="margin-top:4px">${buttons}</div>` : ''}
      ${log ? `<div style="margin-top:4px;font-size:11px;color:var(--sr-muted)">${log}</div>` : ''}
    </div>`;
  }

  /** 💴 Record a payment toward this year's upkeep; optionally take the nuyen from the runner (through the Ledger). */
  static async payUpkeep(item) {
    const actor = item.actor;
    const st = ContactUpkeep.status(item.system, now());
    let r = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `💴 ${item.name} — upkeep` },
      content: `<p style="font-size:12px">Level ${st.level} upkeep is <strong>${yen(st.due)}</strong> a year (SRComp p.60); ${yen(st.spent)} spent in ${st.year}.
          Drinks, dinners, favours and a credstick all count — the GM values the favours.</p>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px">Value paid (¥)
          <input id="cu-amt" type="number" min="0" step="50" value="${st.remaining}"/></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px;margin-top:4px">What (optional)
          <input id="cu-note" type="text" placeholder="dinner, a loan, a tip-off…"/></label>
        ${actor ? `<label style="display:flex;gap:6px;align-items:center;font-size:12px;margin-top:6px"><input id="cu-take" type="checkbox" checked/>
          Take it from ${esc(actor.name)}'s nuyen (${yen(actor.system?.nuyen)}) — untick for a favour</label>` : ''}`,
      buttons: [
        { label: 'Record', action: 'ok', default: true, callback: (_e, _b, d) => {
          const q = x => d.element.querySelector(x);
          r = { amount: Math.max(0, Math.round(Number(q('#cu-amt')?.value) || 0)), note: q('#cu-note')?.value ?? '', take: !!q('#cu-take')?.checked };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!r || !r.amount) return false;
    if (actor && r.take) {
      const have = actor.system?.nuyen ?? 0;
      if (have < r.amount) ui.notifications.warn(`${actor.name} has only ${yen(have)} — nuyen stops at 0; the GM's call.`);
      await actor.update({ 'system.nuyen': Math.max(0, have - r.amount) }, { ledgerReason: `Contact upkeep: ${item.name}` });
    }
    await item.update(ContactUpkeep.pay(item.system, r.amount, now(), r.note));
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      content: `<div class="sr-roll-card"><div class="sr-roll-result">🤝 ${esc(actor?.name ?? 'A runner')} keeps up <strong>${esc(item.name)}</strong> — ${yen(r.amount)}${r.note ? ` (${esc(r.note)})` : ''}.</div></div>` });
    return true;
  }

  /** ⬇ The GM drops a contact a Level — offered by a dialog, applied only on confirm (SRComp p.60). */
  static async dropLevel(item) {
    if (!game.user.isGM) { ui.notifications.warn('Only the GM drops a contact a Level.'); return false; }
    const d = ContactUpkeep.drop(item.system.level);
    const body = d.lost
      ? `<p><strong>${esc(item.name)}</strong> is Level 1 — it is <em>lost</em>, not dropped. Pick any or all (SRComp p.60):</p>
         <ul style="font-size:12px">${ContactUpkeep.LOST_OPTIONS.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
         <p style="font-size:11px;color:var(--sr-muted)">${esc(ContactUpkeep.ALL_LOST)} Nothing here applies any of it; Confirm only marks the note.</p>`
      : `<p>Drop <strong>${esc(item.name)}</strong> from Level ${item.system.level} to Level ${d.level}? The runner can win it back with the Karma rule (SRComp p.60).</p>`;
    const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: '⬇ Drop a Level' }, content: body });
    if (!ok) return false;
    if (!d.lost) await item.update({ 'system.level': d.level });
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: item.actor }), style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      content: `<div class="sr-roll-card"><div class="sr-roll-result">⬇ ${esc(item.name)} ${d.lost ? 'is lost to neglect' : `drops to Level ${d.level}`} (SRComp p.60).</div>
        ${d.lost && item.actor ? game.sr3e.SR3EEdgesFlaws.gainButton({ actorId: actorRef(item.actor), reason: 'contactLost', why: `${item.name} was lost to neglect (SRComp p.60)` }, '⚖ Offer the Bad Reputation Flaw (GM)') : ''}</div>` });
    return true;
  }

  /* ── Raising a contact · p.60 ────────────────────────────────────────────────────────────────────────── */

  /** ⬆ A GM approves in a dialog; a player posts a request card the GM's button answers. */
  static async raise(item) {
    const actor = item.actor;
    if (!actor) { ui.notifications.warn('Only a contact a character holds can be raised.'); return false; }
    const a = ContactRaise.assess({ level: item.system.level, karma: actor.system?.karma ?? 0 });
    if (!a.ok) { ui.notifications.info(a.warnings[0]); return false; }
    const pl = { actorId: actorRef(actor), itemId: item.id, to: a.to, cost: a.cost };
    if (game.user.isGM) return SR3EContactRules.approveRaise(pl, { confirm: true });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }), style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      content: `<div class="sr-roll-card"><div class="sr-roll-header">⬆ ${esc(actor.name)} asks to raise ${esc(item.name)}</div>
        <div class="sr-roll-result">Level ${a.from} → ${a.to} for <strong>${a.cost} Karma</strong> (SRComp p.60) — ${esc(actor.name)} has ${actor.system?.karma ?? 0}.</div>
        ${a.warnings.map(w => `<div class="sr-roll-meta" style="color:var(--sr-amber)">⚠ ${esc(w)}</div>`).join('')}
        <button class="sr-contact-raise-btn" data-payload='${payloadAttr(pl)}'>✅ Approve and spend the Karma (GM)</button>
        <div class="sr-roll-meta" style="font-size:11px">The GM approves every raise; nothing is spent until this is pressed.</div></div>`,
    });
    ui.notifications.info('The GM has been asked to approve.');
    return true;
  }

  /** The GM's approval: Karma through the Ledger, then the Level. `confirm` asks first (a GM raising from the sheet). */
  static async approveRaise(pl, { confirm = false } = {}) {
    const actor = actorFrom(pl.actorId);
    const item = actor?.items?.get(pl.itemId);
    if (!actor || !item) { ui.notifications.warn('That contact is gone.'); return false; }
    const a = ContactRaise.assess({ level: item.system.level, karma: actor.system?.karma ?? 0 });
    if (!a.ok) { ui.notifications.info(a.warnings[0]); return false; }
    if (a.to !== Number(pl.to)) { ui.notifications.warn(`${item.name} is already Level ${item.system.level} — the request is out of date.`); return false; }
    if (confirm || a.short) {
      const ok = await foundry.applications.api.DialogV2.confirm({
        window: { title: `⬆ ${item.name}` },
        content: `<p>Raise <strong>${esc(item.name)}</strong> to Level ${a.to} for <strong>${a.cost} Karma</strong> from ${esc(actor.name)} (has ${actor.system?.karma ?? 0})?</p>
          ${a.warnings.map(w => `<p style="color:var(--sr-amber);font-size:12px">⚠ ${esc(w)}</p>`).join('')}` });
      if (!ok) return false;
    }
    const have = actor.system?.karma ?? 0;
    await actor.update({ 'system.karma': have - a.cost },
      { ledgerReason: `Raised ${item.name} to Level ${a.to} (SRComp p.60)`, ledgerRevert: { actor: { 'system.karma': have } } });
    await item.update({ 'system.level': a.to });
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      content: `<div class="sr-roll-card"><div class="sr-roll-result">⬆ ${esc(item.name)} is now Level ${a.to} — ${a.cost} Karma spent by ${esc(actor.name)} (SRComp p.60).</div></div>` });
    return true;
  }

  /* ── The Wrong Party Test · pp.63-64 ─────────────────────────────────────────────────────────────────── */

  /** The button for the Legwork card: a GM rolls one die per person involved. */
  static wrongPartyButton(pl) {
    return `<button class="sr-wrongparty-btn" data-payload='${payloadAttr(pl)}'>👂 Wrong Party Test — ${pl.dice}D6 vs TN ${pl.tn}</button>`;
  }

  /** The GM's click: roll the test (the runner's sheet is the dice carrier; no wound or sustaining modifiers apply). */
  static async rollWrongParty(pl) {
    const runner = actorFrom(pl.actorId) ?? game.actors?.find(a => a.type === 'character' && game.sr3e.isLiveActor(a));
    if (!runner) { ui.notifications.warn('No character to carry the dice.'); return false; }
    const dice = WrongParty.dice(pl.dice);
    const tn = WrongParty.targetNumber({ base: pl.tn });
    await game.sr3e.SR3EActor.rollThen(runner, dice, tn, {
      label: `👂 Wrong Party Test — ${pl.label ?? 'an inquiry'}`,
      followUp: { kind: 'wrongParty', ctx: { ...pl, dice, tn } },
    });
    return true;
  }

  /** `rollThen` follow-up: successes accumulate across the line of inquiry; name the consequence tier. */
  static async wrongPartyRolled(ctx, res) {
    const s = res?.successes ?? 0;
    const total = Math.max(0, Number(ctx.prior) || 0) + s;
    const row = WrongParty.consequence(total);
    const next = { ...ctx, prior: total };
    const gm = game.users.filter(u => u.isGM).map(u => u.id);
    await ChatMessage.create({
      speaker: { alias: 'The street' }, whisper: gm, style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      content: `<div class="sr-roll-card"><div class="sr-roll-header">👂 Wrong Party — ${esc(ctx.label ?? 'an inquiry')}</div>
        <div class="sr-roll-result"><strong>${s}</strong> success${s === 1 ? '' : 'es'} on ${ctx.dice}D6 vs TN ${ctx.tn}
          — <strong>${total}</strong> in all on this line of inquiry (SRComp p.63).</div>
        ${row ? `<div class="sr-roll-meta"><strong>${row.low}${row.high ? `-${row.high}` : '+'}:</strong> ${esc(row.summary)}</div>
          <div class="sr-roll-meta" style="font-size:11px">What it means for this campaign is the GM's call (SRComp p.63).</div>`
          : '<div class="sr-roll-meta">Nobody notices.</div>'}
        ${SR3EContactRules.wrongPartyButton({ ...next, dice: next.dice })}
        <div class="sr-roll-meta" style="font-size:11px">Roll again for the next meeting in this line of inquiry; the successes carry over.</div></div>`,
    });
  }

  /* ── Enemies · pp.68-72 ──────────────────────────────────────────────────────────────────────────────── */

  static enemies(actor) { return (actor.system?.enemies ?? []).map(e => ({ ...e })); }
  static async _writeEnemies(actor, list) { await actor.update({ 'system.enemies': list }); }

  static ratingOptions(sel = null) {
    return ENEMY_TABLE.map(r => `<option value="${r.rating}"${sel === r.rating ? ' selected' : ''}>Rating ${r.rating} — ${r.points} pts</option>`).join('');
  }

  /** The Enemies section for the Contacts tab (characters only). Inputs carry no `name`; `wire` writes them. */
  static enemiesHtml(actor) {
    if (actor?.type !== 'character') return '';
    const editable = actor.isOwner;
    const dis = editable ? '' : 'disabled';
    const rows = SR3EContactRules.enemies(actor).map(e => {
      const c = Enemies.check(e);
      const n = (k, v) => `<input type="number" data-en="${k}" value="${Number(v) || 0}" min="0" max="6" ${dis} style="width:46px"/>`;
      return `<div class="sr-enemy-row" data-id="${esc(e.id)}" style="display:grid;grid-template-columns:1fr 130px;gap:4px;align-items:center;margin-bottom:6px">
        <input type="text" data-en="name" value="${esc(e.name)}" placeholder="Who or what is after you" ${dis}/>
        <select data-en="rating" ${dis}>${SR3EContactRules.ratingOptions(Number(e.rating))}</select>
        <div style="grid-column:1/-1;font-size:12px">Power ${n('power', e.power)} Motivation ${n('motivation', e.motivation)} Knowledge ${n('knowledge', e.knowledge)}
          ${editable ? '<button type="button" class="btn-sm" data-en-act="delete" title="Remove this enemy">✕</button>' : ''}</div>
        <input type="text" data-en="notes" value="${esc(e.notes)}" placeholder="Why — the story hook" ${dis} style="grid-column:1/-1"/>
        ${c.warnings.length ? `<div style="grid-column:1/-1;font-size:11px;color:var(--sr-amber)">${c.warnings.map(w => `⚠ ${esc(w)}`).join('<br>')}</div>` : ''}
        <div style="grid-column:1/-1;font-size:11px;color:var(--sr-muted)">${esc(ENEMY_MEANING[Math.min(6, Math.max(0, Number(e.rating) || 0))])}</div>
      </div>`;
    }).join('');
    return `<div class="sr-enemies" style="margin:10px 0">
      <h3 class="section-hdr">👤 Enemies <span style="font-size:10px;color:var(--sr-dim)">Shadowrun Companion pp.68-72</span></h3>
      ${rows || '<p style="color:var(--sr-muted);font-size:12px">No enemies. The GM makes them from the runner\'s Resources (the Enemy Rating Table, p.69) and may change any number in play.</p>'}
      ${editable ? `<select class="sr-enemy-add"><option value="">+ Add an enemy…</option>${ENEMY_TABLE.map(r => `<option value="${r.rating}">Rating ${r.rating} — ${r.points} Characteristic Points (Resources ${r.priority ? `Priority ${r.priority} / ` : ''}${yen(r.resources)})</option>`).join('')}</select>` : ''}
      <div style="font-size:11px;color:var(--sr-muted);margin-top:3px">Power, Motivation and Knowledge run 0-6; their total is the Rating's Characteristic Points (SRComp p.69). A lost contact can raise every enemy's Priority by 1 (p.60).</div>
    </div>`;
  }

  /** Upkeep headline for the Contacts tab: how many contacts are paid this year, and any lapsed. */
  static upkeepSummaryHtml(actor) {
    const contacts = actor.items.filter(i => i.type === 'contact');
    if (!contacts.length) return '';
    const sts = contacts.map(c => ({ c, st: ContactUpkeep.status(c.system, now()) }));
    const lapsed = sts.filter(x => x.st.lapsedYears > 0);
    const owed = sts.reduce((n, x) => n + x.st.remaining, 0);
    const lost = lapsed.length === contacts.length && contacts.length > 0;
    return `<div style="font-size:11px;color:var(--sr-muted);margin:4px 0">Upkeep ${sts[0].st.year}: ${yen(owed)} still to spend across ${contacts.length} contact${contacts.length === 1 ? '' : 's'}.
      ${lapsed.map(x => `<span style="color:var(--sr-amber)">⚠ ${esc(x.c.name)} lapsed</span>`).join(' · ')}
      ${lost ? `<div style="color:var(--sr-amber)">⚠ ${esc(ContactUpkeep.ALL_LOST)}
        ${game.user.isGM ? `<button type="button" data-ef-gain="allContactsLost" style="margin-left:6px">⚖ Offer Hung Out to Dry and Bad Reputation…</button>` : ''}</div>` : ''}</div>`;
  }

  /** Delegated listeners for the enemies list; called from the actor sheet's `_onRender`. */
  static wire(root, actor) {
    const box = root?.querySelector?.('.sr-enemies');
    if (!box || box.dataset.wired) return;
    box.dataset.wired = '1';
    const stop = ev => ev.stopPropagation();   // keep the sheet's submitOnChange off these inputs
    box.addEventListener('input', stop);
    box.addEventListener('change', async ev => {
      stop(ev);
      const el = ev.target;
      if (el.classList.contains('sr-enemy-add')) {
        const rating = Number(el.value);
        if (el.value === '' || !Number.isFinite(rating)) return;
        await SR3EContactRules._writeEnemies(actor, [...SR3EContactRules.enemies(actor),
          { id: foundry.utils.randomID(), name: '', rating, power: 0, motivation: 0, knowledge: 0, notes: '' }]);
        return;
      }
      const id = el.closest('.sr-enemy-row')?.dataset.id, key = el.dataset.en;
      if (!id || !key) return;
      const list = SR3EContactRules.enemies(actor);
      const e = list.find(x => x.id === id);
      if (!e) return;
      e[key] = (key === 'name' || key === 'notes') ? el.value : Math.min(6, Math.max(0, Math.round(Number(el.value) || 0)));
      await SR3EContactRules._writeEnemies(actor, list);
    });
    box.addEventListener('click', async ev => {
      const b = ev.target.closest('[data-en-act]');
      if (!b) return;
      ev.preventDefault(); ev.stopPropagation();
      const id = b.closest('.sr-enemy-row')?.dataset.id;
      if (b.dataset.enAct === 'delete') await SR3EContactRules._writeEnemies(actor, SR3EContactRules.enemies(actor).filter(e => e.id !== id));
    });
  }
}
