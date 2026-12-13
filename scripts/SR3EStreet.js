/**
 * ⚖ The street — officer checks and fines, ID checks, permits, fencing, cyberware removal · TODO 374.
 *
 * Rules: `scripts/data/street.mjs` (SR3 pp.237-239, 273-274; M&M pp.45, 147). This file is the dialogs, rolls and
 * cards. ⚠ **Offer, never apply**: nothing is charged, sold or removed without a click, and a fine is only stated.
 */
import { Legality } from './data/legality.mjs';
import { Purchasing } from './data/purchasing.mjs';
import { Orders } from './data/orders.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';
import {
  Fines, OFFENCES, Identity, PERMIT_VERIFY_RATING, PERMIT_TYPES, Permits, Fencing, FENCE_MODS,
  Removal,
} from './data/street.mjs';
import { Stress } from './data/stress.mjs';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const yen = n => `¥${(Number(n) || 0).toLocaleString('en-US')}`;
const json = o => JSON.stringify(o).replace(/'/g, '&#39;');
const FIELD = 'display:flex;flex-direction:column;gap:3px;color:var(--sr-muted);font-size:12px;';
const card = (header, body) => `<div class="sr-roll-card"><div class="sr-roll-header">${header}</div>${body}</div>`;
const gmIds = () => game.users.filter(u => u.isGM).map(u => u.id);

export class SR3EStreet {

  /** The sheet's ⚖ Street button. */
  static async menu(actor) {
    let pick = null;
    const btn = (action, label) => ({ label, action, callback: () => { pick = action; } });
    await foundry.applications.api.DialogV2.wait({
      window: { title: `⚖ Street — ${actor.name}` },
      content: `<p style="font-size:12px;color:var(--sr-muted)">Getting caught, papers and loot (SR3 pp.237-239, 273-274).</p>`,
      buttons: [
        ...(game.user.isGM ? [btn('officer', '👮 Officer check')] : []),
        btn('verify', '🪪 Verify ID'), btn('permit', '📄 Apply for a permit'), btn('fence', '💰 Fence loot'),
      ],
    });
    if (pick === 'officer') return SR3EStreet.officer(actor);
    if (pick === 'verify') return SR3EStreet.verify(actor);
    if (pick === 'permit') return SR3EStreet.permit(actor);
    if (pick === 'fence') return SR3EStreet.fence(actor);
  }

  static skillDice(actor, re) {
    return Math.max(0, ...(actor?.items ?? []).filter(i => i.type === 'skill' && re.test(i.name))
      .map(i => Number(i.system?.rating) || 0));
  }

  static intelligence(actor) {
    return Number(actor?.system?.attributes?.intelligence?.value ?? actor?.system?.attributes?.intelligence?.base) || 3;
  }

  /** The actor's items that carry a restricted code. */
  static restricted(actor) {
    return [...(actor?.items ?? [])].filter(i => Legality.classify(Legality.of(i)).status === 'restricted');
  }

  /* ------------------------------------------------------------------ */
  /*  👮 The officer check · SR3 p.273-274                                */
  /* ------------------------------------------------------------------ */

  static async officer(actor) {
    if (!game.user.isGM) { ui.notifications.warn('The officer check is a GM tool.'); return; }
    const officers = game.sr3e.sceneFirst(game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)));
    const items = SR3EStreet.restricted(actor);
    const opts = items.map(i => `<option value="${i.id}">${esc(i.name)} (${esc(Legality.of(i))})</option>`).join('');

    const wireDialog = (_app, html) => {
      const el = html?.querySelector ? html : null;
      if (!el) return;
      const q = s => el.querySelector(s);
      const fill = () => {
        const i = actor.items.get(q('#st-item').value);
        q('#st-code').value = i ? Legality.of(i) : '';
        q('#st-conceal').value = String(i?.system?.concealability ?? '').match(/-?\d+/)?.[0] ?? '';
        read();
      };
      const readOfficer = () => {
        const a = actorFrom(q('#st-officer').value);
        q('#st-dice').value = SR3EStreet.skillDice(a, /security|police procedure/i) || 3;
        q('#st-int').value = SR3EStreet.intelligence(a);
      };
      const read = () => {
        const code = q('#st-code').value;
        const lvl = Fines.level(code);
        if (lvl !== null && !q('#st-level').dataset.typed) q('#st-level').value = lvl;
        const cat = Fines.category(code);
        const f = Fines.lookup(cat, q('#st-offence').value);
        const name = actor.items.get(q('#st-item').value)?.name ?? '';
        const need = q('#st-offence').value === 'transport' ? 'transport' : 'possess';
        const held = name && Permits.find(actor.system?.permits, name, need);
        q('#st-perc').style.display = q('#st-hidden').checked ? '' : 'none';
        q('#st-out').textContent = `TN ${Fines.officerTN(q('#st-level').value, q('#st-area').value)}`
          + (cat ? ` · category ${cat}${f ? `: ${f.text}` : ': no figure for this offence'}` : ' · no fine category in this code')
          + (held ? ` · a permit to ${held.type} is on record` : '');
      };
      q('#st-item').addEventListener('change', fill);
      q('#st-officer').addEventListener('change', readOfficer);
      q('#st-level').addEventListener('input', () => { q('#st-level').dataset.typed = '1'; });
      el.querySelectorAll('input, select').forEach(n => { n.addEventListener('input', read); n.addEventListener('change', read); });
      readOfficer();
      fill();
    };

    let choice = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `👮 Officer check — ${actor.name}` },
      position: { width: 480 },
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      content: `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 10px">
          <label style="${FIELD};grid-column:1/-1">The item
            <select id="st-item">${opts}<option value="">Something else (type its code)</option></select></label>
          <label style="${FIELD}">Legality code <input type="text" id="st-code" placeholder="6P-E"/></label>
          <label style="${FIELD}">Offence <select id="st-offence">${OFFENCES.map(o => `<option value="${o.key}">${o.label}</option>`).join('')}</select></label>
          <label style="${FIELD}">Restriction level <input type="number" id="st-level" min="0" value="4"/></label>
          <label style="${FIELD}" title="Low enforcement up to +3, high down to −3, TN never under 2 (p.273)">Area (−3 … +3)
            <input type="number" id="st-area" min="-3" max="3" value="0"/></label>
          <label style="${FIELD};grid-column:1/-1">Officer <select id="st-officer">${officers.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></label>
          <label style="${FIELD}">Security / Police Procedures dice <input type="number" id="st-dice" min="1" max="30" value="3"/></label>
          <label style="font-size:12px;align-self:end"><input type="checkbox" id="st-hidden"/> The item is concealed (Perception first)</label>
          <div id="st-perc" style="display:none;grid-column:1/-1;grid-template-columns:1fr 1fr;gap:6px">
            <label style="${FIELD}">Perception dice (Intelligence) <input type="number" id="st-int" min="1" max="30" value="3"/></label>
            <label style="${FIELD}">Concealability <input type="number" id="st-conceal" min="0" max="30"/></label>
          </div>
        </div>
        <div id="st-out" style="font-size:12px;color:var(--sr-gold);margin-top:8px"></div>`,
      buttons: [
        { label: '🎲 Roll', action: 'roll', default: true, callback: (_e, _b, d) => {
          const q = s => d.element.querySelector(s);
          const item = actor.items.get(q('#st-item').value);
          choice = {
            officerId: q('#st-officer').value, targetId: actorRef(actor), item: item?.name ?? 'the item',
            code: q('#st-code').value.trim(), offence: q('#st-offence').value,
            tn: Fines.officerTN(q('#st-level').value, q('#st-area').value),
            dice: parseInt(q('#st-dice').value) || 1, hidden: q('#st-hidden').checked,
            perception: parseInt(q('#st-int').value) || 1,
            conceal: parseInt(q('#st-conceal').value),
          };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!choice) return;
    const officer = actorFrom(choice.officerId);
    if (!officer) { ui.notifications.warn('Pick an officer.'); return; }
    if (choice.hidden) {
      if (!Number.isFinite(choice.conceal)) { ui.notifications.warn('Enter the Concealability, or untick concealed.'); return; }
      return game.sr3e.SR3EActor.rollThen(officer, choice.perception, Math.max(2, choice.conceal),
        { label: `👁 ${officer.name} looks for ${choice.item}`, followUp: { kind: 'streetNotice', ctx: choice } });
    }
    return SR3EStreet._officerRoll(choice);
  }

  static _officerRoll(ctx) {
    const officer = actorFrom(ctx.officerId);
    if (!officer) return;
    return game.sr3e.SR3EActor.rollThen(officer, ctx.dice, ctx.tn,
      { label: `👮 ${officer.name} — is ${ctx.item} restricted?`, followUp: { kind: 'streetOfficer', ctx } });
  }

  /** FOLLOW_UPS.streetNotice — the Perception Test before the legality roll. */
  static async noticed(ctx, res) {
    if (res?.successes > 0) return SR3EStreet._officerRoll(ctx);
    return ChatMessage.create({ speaker: { alias: 'GM' }, whisper: gmIds(),
      content: card('👮 Officer check', `<div class="sr-staging-result">${esc(ctx.item)} goes unnoticed — no legality roll.</div>`) });
  }

  /** FOLLOW_UPS.streetOfficer — the verdict, with the fine the table prints. */
  static async officerRolled(ctx, res) {
    const target = actorFrom(ctx.targetId);
    const out = Fines.outcome(res?.successes ?? 0);
    const cat = Fines.category(ctx.code);
    const rows = cat ? OFFENCES.map(o => {
      const f = Fines.lookup(cat, o.key);
      const here = o.key === ctx.offence ? 'font-weight:bold' : 'color:var(--sr-muted)';
      return f ? `<div style="display:flex;justify-content:space-between;font-size:12px;${here}"><span>${o.label}</span><span>${esc(f.text)}</span></div>` : '';
    }).join('') : '';
    const need = ctx.offence === 'transport' ? 'transport' : 'possess';
    const held = Permits.find(target?.system?.permits, ctx.item, need);
    return ChatMessage.create({
      speaker: { alias: 'GM' }, whisper: gmIds(),
      content: card(`👮 ${esc(target?.name ?? '')} — ${esc(ctx.item)}`, `
        <div class="sr-roll-meta">${res?.successes ?? 0} success(es) against TN ${ctx.tn} — <strong>${esc(out.text)}</strong></div>
        ${held ? `<div class="sr-roll-meta" style="color:var(--sr-green)">A permit to ${esc(held.type)} is on record.</div>` : ''}
        ${cat ? `<div class="sr-roll-meta">Local Fines, category ${cat} (SR3 p.274) — nothing is deducted:</div>${rows}`
              : '<div class="sr-roll-meta">No fine category in this code — the GM decides.</div>'}`),
    });
  }

  /* ------------------------------------------------------------------ */
  /*  🪪 Fake ID verification · SR3 p.239                                 */
  /* ------------------------------------------------------------------ */

  static async verify(actor) {
    const ids = Identity.fakeIds([...actor.items]);
    let choice = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `🪪 Verify ID — ${actor.name}` },
      content: `
        <p style="font-size:11px;color:var(--sr-muted)">An Opposed Test of the stick's rating against the system's rating (SR3 p.239).
          A forged stick is bought as a "Forged Credstick" (🛒 Buy gear), half paid in advance.</p>
        <label style="${FIELD}">Forged stick rating
          <input type="number" id="st-rating" min="1" max="30" value="${ids[0]?.rating ?? 4}" list="st-ids"/></label>
        <datalist id="st-ids">${ids.map(i => `<option value="${i.rating}">${esc(i.name)}</option>`).join('')}</datalist>
        <label style="${FIELD};margin-top:6px">Verification system rating
          <input type="number" id="st-sys" min="1" max="30" value="4"/></label>`,
      buttons: [
        { label: '🎲 Check', action: 'ok', default: true, callback: (_e, _b, d) => {
          choice = { actorId: actorRef(actor), rating: parseInt(d.element.querySelector('#st-rating').value) || 1,
            system: parseInt(d.element.querySelector('#st-sys').value) || 1 };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (choice) return SR3EStreet._verifyRoll(choice);
  }

  static _verifyRoll(ctx) {
    const actor = actorFrom(ctx.actorId);
    if (!actor) return;
    return game.sr3e.SR3EActor.rollThen(actor, ctx.rating, Math.max(2, ctx.system),
      { label: `🪪 Forged ID (rating ${ctx.rating})`, followUp: { kind: 'streetVerifyStick', ctx } });
  }

  /** FOLLOW_UPS.streetVerifyStick — then the system rolls. */
  static async stickRolled(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    if (!actor) return;
    const next = { ...ctx, stickHits: res?.successes ?? 0 };
    return game.sr3e.SR3EActor.rollThen(actor, ctx.system, Math.max(2, ctx.rating),
      { label: `🖥 Verification system (rating ${ctx.system})`, followUp: { kind: 'streetVerifySystem', ctx: next } });
  }

  /** FOLLOW_UPS.streetVerifySystem — the verdict; a permit application carries on when the stick passes. */
  static async systemRolled(ctx, res) {
    const v = Identity.verify(ctx.stickHits, res?.successes ?? 0);
    const actor = actorFrom(ctx.actorId);
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }),
      content: card(`🪪 ID check — ${esc(actor?.name ?? '')}`,
        `<div class="sr-roll-meta">Stick ${ctx.stickHits} vs system ${res?.successes ?? 0} — <strong>${esc(v.text)}</strong> (SR3 p.239)</div>
         ${ctx.permit && v.key !== 'accepted' ? '<div class="sr-roll-meta" style="color:var(--sr-amber)">The permit application stops here. If the GM lets the bearer pass the questions, apply again without the ID check.</div>' : ''}`) });
    if (ctx.permit && v.key === 'accepted') return SR3EStreet._etiquetteRoll(ctx.permit);
  }

  /* ------------------------------------------------------------------ */
  /*  📄 Permits · SR3 pp.273-274                                         */
  /* ------------------------------------------------------------------ */

  static async permit(actor) {
    const items = SR3EStreet.restricted(actor);
    const sin = actor.system?.sin ?? '';
    const fakes = Identity.fakeIds([...actor.items]);
    const etq = game.sr3e.SR3EPurchase.etiquetteDice(actor);

    const wireDialog = (_app, html) => {
      const el = html?.querySelector ? html : null;
      if (!el) return;
      const q = s => el.querySelector(s);
      const fill = () => {
        const i = actor.items.get(q('#pm-item').value);
        if (i) {
          const a = Purchasing.parseAvailability(i.system?.availability);
          q('#pm-name').value = i.name; q('#pm-code').value = Legality.of(i);
          q('#pm-tn').value = a.tn || ''; q('#pm-time').value = a.time || 1; q('#pm-unit').value = a.unit || 'day';
          q('#pm-cost').value = Number(i.system?.cost) || 0;
        }
        read();
      };
      const read = () => {
        const e = Permits.eligibility(q('#pm-code').value, sin);
        q('#pm-warn').innerHTML = e.warnings.map(w => `<div>⚠ ${esc(w)}</div>`).join('');
        q('#pm-out').textContent = `Etiquette TN ${Permits.testTN(q('#pm-tn').value)} · fee ${yen(Permits.price(q('#pm-cost').value, q('#pm-type').value))}`;
      };
      q('#pm-item').addEventListener('change', fill);
      el.querySelectorAll('input, select').forEach(n => { n.addEventListener('input', read); n.addEventListener('change', read); });
      fill();
    };

    let choice = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `📄 Permit — ${actor.name}` },
      position: { width: 460 },
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      content: `
        <p style="font-size:11px;color:var(--sr-muted)">A permit needs a valid SIN. Etiquette against Availability + 2; the base time
          ÷ successes; 5% of the price to possess, 10% to possess and transport. Holding one is −2 Availability on the street (SR3 pp.273-274).</p>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 10px">
          <label style="${FIELD};grid-column:1/-1">From the sheet
            <select id="pm-item">${items.map(i => `<option value="${i.id}">${esc(i.name)} (${esc(Legality.of(i))})</option>`).join('')}<option value="">Something not owned yet</option></select></label>
          <label style="${FIELD};grid-column:1/-1">Item <input type="text" id="pm-name"/></label>
          <label style="${FIELD}">Legality <input type="text" id="pm-code" placeholder="6P-E"/></label>
          <label style="${FIELD}">Availability TN <input type="number" id="pm-tn" min="0"/></label>
          <label style="${FIELD}">Cost ¥ <input type="number" id="pm-cost" min="0" value="0"/></label>
          <label style="${FIELD}">Base time <input type="number" id="pm-time" min="0" step="0.5" value="1"/></label>
          <label style="${FIELD}">Unit <select id="pm-unit">${['hour', 'day', 'week', 'month'].map(u => `<option value="${u}">${u}s</option>`).join('')}</select></label>
          <label style="${FIELD}">Permit to <select id="pm-type">${PERMIT_TYPES.map(t => `<option value="${t.key}">${t.label} (${t.share * 100}%)</option>`).join('')}</select></label>
          <label style="${FIELD}">Etiquette dice <input type="number" id="pm-dice" min="1" max="50" value="${etq || 1}"/></label>
          ${sin !== 'real' ? `<label style="font-size:12px;grid-column:span 2;align-self:end"><input type="checkbox" id="pm-fake"${fakes.length ? ' checked' : ''}/>
            Apply with a forged ID (must beat Rating ${PERMIT_VERIFY_RATING})</label>
          <label style="${FIELD}">Forged stick rating <input type="number" id="pm-rating" min="1" value="${fakes[0]?.rating ?? 4}"/></label>` : ''}
        </div>
        <div id="pm-warn" style="font-size:11px;color:var(--sr-amber);margin-top:6px"></div>
        <div id="pm-out" style="font-size:12px;color:var(--sr-gold)"></div>`,
      buttons: [
        { label: '🎲 Apply', action: 'ok', default: true, callback: (_e, _b, d) => {
          const q = s => d.element.querySelector(s);
          const num = s => Number(q(s)?.value) || 0;
          choice = {
            actorId: actorRef(actor), name: q('#pm-name').value.trim(), code: q('#pm-code').value.trim(),
            tn: Permits.testTN(num('#pm-tn')), price: Permits.price(num('#pm-cost'), q('#pm-type').value),
            type: q('#pm-type').value, time: num('#pm-time'), unit: q('#pm-unit').value, dice: num('#pm-dice') || 1,
            fake: q('#pm-fake')?.checked ?? false, rating: num('#pm-rating'),
          };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!choice) return;
    if (!choice.name) { ui.notifications.warn('Name the item the permit is for.'); return; }
    const { fake, rating, ...permit } = choice;
    if (fake) return SR3EStreet._verifyRoll({ actorId: permit.actorId, rating: rating || 1, system: PERMIT_VERIFY_RATING, permit });
    return SR3EStreet._etiquetteRoll(permit);
  }

  static _etiquetteRoll(ctx) {
    const actor = actorFrom(ctx.actorId);
    if (!actor) return;
    return game.sr3e.SR3EActor.rollThen(actor, ctx.dice, ctx.tn,
      { label: `📄 Etiquette — permit for ${ctx.name}`, followUp: { kind: 'streetPermit', ctx } });
  }

  /** FOLLOW_UPS.streetPermit — the time, the fee, and the card that records it. */
  static async permitRolled(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    if (!actor) return;
    const s = res?.successes ?? 0;
    const time = Permits.time(ctx.time, s);
    const speaker = ChatMessage.getSpeaker({ actor });
    if (time === null) {
      return ChatMessage.create({ speaker, content: card(`📄 No permit — ${esc(ctx.name)}`,
        `<div class="sr-roll-meta">No successes: the application goes nowhere (SR3 p.274).</div>`) });
    }
    const waits = Orders.waits(game.sr3e.SR3EOrders.mode());
    const payload = { buyerId: actorRef(actor), name: `Permit: ${ctx.name}`, price: ctx.price,
      permit: { name: ctx.name, type: ctx.type }, baseTime: ctx.time, successes: s, unit: ctx.unit, order: waits };
    return ChatMessage.create({ speaker, content: card(`📄 Permit — ${esc(ctx.name)}`, `
      <div class="sr-roll-meta">${s} success(es): a permit to <strong>${esc(ctx.type)}</strong> takes
        <strong>${Purchasing.formatTime(time, ctx.unit)}</strong> and costs <strong>${yen(ctx.price)}</strong> (SR3 p.274).</div>
      <div class="sr-soak-action"><button class="sr-permit-pay-btn" data-payload='${json(payload)}'>
        ${waits ? '📝 Apply (paid on delivery)' : `💳 Pay ${yen(ctx.price)} &amp; record the permit`}</button></div>
      <div class="sr-roll-meta" style="color:var(--sr-muted);font-size:11px">${Orders.modeLabel(game.sr3e.SR3EOrders.mode())}</div>`) });
  }

  /** Charge the fee and write the permit — the card's button, or the GM's 📦 Deliver. */
  static async record(actor, payload) {
    const have = Number(actor.system?.nuyen) || 0;
    const { short, after } = Orders.settle(payload.price, have);
    await actor.update({
      'system.nuyen': after,
      'system.permits': Permits.add(actor.system?.permits, payload.permit.name, payload.permit.type),
    }, { ledgerReason: `Permit: ${payload.permit.name}` });
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }),
      content: card(`📄 Permit granted — ${esc(payload.permit.name)}`,
        `<div class="sr-roll-meta">A permit to ${esc(payload.permit.type)}; ${yen(payload.price)} paid${short ? ' (they could not cover it — nuyen stops at 0)' : ''}.</div>`) });
  }

  /** The card button. @returns {Promise<boolean>} false = nothing happened, hand the button back */
  static async payPermit(payload, { claim = async () => true } = {}) {
    const actor = actorFrom(payload?.buyerId);
    if (!actor) return false;
    if (payload.order) return game.sr3e.SR3EOrders.placeOrder(payload, { claim });
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: `Permit — ${payload.permit.name}` },
      content: `<p>${esc(actor.name)} pays ${yen(payload.price)} of ${yen(actor.system?.nuyen)} for the permit.</p>`,
    });
    if (!ok) return false;
    if (!(await claim())) { ui.notifications.warn('This permit was already paid for.'); return false; }
    await SR3EStreet.record(actor, payload);
    return true;
  }

  /* ------------------------------------------------------------------ */
  /*  💰 Fencing · SR3 pp.237-238                                         */
  /* ------------------------------------------------------------------ */

  /** What can be sold: goods with a price, salvaged chrome included (stored or not). */
  static loot(actor) {
    const types = game.sr3e.SR3EPurchase.BUYABLE;
    return [...(actor.items ?? [])].filter(i => types.includes(i.type) && Number(i.system?.cost) > 0);
  }

  static async fence(actor) {
    const loot = SR3EStreet.loot(actor);
    if (!loot.length) { ui.notifications.warn(`${actor.name} carries nothing with a price to sell.`); return; }
    const mine = SR3EStreet.skillDice(actor, /^etiquette/i);
    const worth = i => Fencing.value([{ cost: i.system?.cost, quantity: i.system?.quantity }]);

    const wireDialog = (_app, html) => {
      const el = html?.querySelector ? html : null;
      if (!el) return;
      const q = s => el.querySelector(s);
      const read = () => {
        const ids = [...el.querySelectorAll('.fn-item:checked')].map(c => c.value);
        const value = ids.reduce((a, id) => a + worth(actor.items.get(id)), 0);
        const keys = [...el.querySelectorAll('.fn-mod:checked')].map(c => c.value);
        const team = q('#fn-team').value.split(/[,\s]+/).filter(Boolean).map(Number);
        q('#fn-out').textContent = `Loot lists at ${yen(value)} · Etiquette (Street) ${Fencing.teamDice(team)} dice vs TN ${Fencing.targetNumber(keys)}`;
      };
      el.querySelectorAll('input').forEach(n => { n.addEventListener('input', read); n.addEventListener('change', read); });
      read();
    };

    let choice = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `💰 Fence loot — ${actor.name}` },
      position: { width: 480 },
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      content: `
        <div style="max-height:180px;overflow:auto;border:1px solid var(--sr-border);padding:4px">
          ${loot.map(i => `<label style="display:block;font-size:12px"><input type="checkbox" class="fn-item" value="${i.id}"/>
            ${esc(i.name)}${Number(i.system?.quantity) > 1 ? ` ×${i.system.quantity}` : ''} — ${yen(worth(i))}</label>`).join('')}
        </div>
        <div style="margin:6px 0">
          ${FENCE_MODS.map(m => `<label style="display:block;font-size:12px"><input type="checkbox" class="fn-mod" value="${m.key}"/>
            ${esc(m.label)} (${m.mod > 0 ? '+' : ''}${m.mod})</label>`).join('')}
        </div>
        <label style="${FIELD}" title="A team rolls the average plus one die each; everyone must attend the meet (p.237)">Etiquette (Street) of everyone taking part
          <input type="text" id="fn-team" value="${mine}"/></label>
        <div id="fn-out" style="font-size:12px;color:var(--sr-gold);margin-top:6px"></div>`,
      buttons: [
        { label: '🎲 Find a fence', action: 'ok', default: true, callback: (_e, _b, d) => {
          const all = s => [...d.element.querySelectorAll(s)];
          const ids = all('.fn-item:checked').map(c => c.value);
          const keys = all('.fn-mod:checked').map(c => c.value);
          const team = d.element.querySelector('#fn-team').value.split(/[,\s]+/).filter(Boolean).map(Number);
          choice = { actorId: actorRef(actor), ids, value: ids.reduce((a, id) => a + worth(actor.items.get(id)), 0),
            tn: Fencing.targetNumber(keys), dice: Fencing.teamDice(team) };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!choice) return;
    if (!choice.ids.length) { ui.notifications.warn('Tick what to sell.'); return; }
    return game.sr3e.SR3EActor.rollThen(actor, Math.max(1, choice.dice), choice.tn,
      { label: '💰 Etiquette (Street) — finding a fence', followUp: { kind: 'streetFence', ctx: choice } });
  }

  /** FOLLOW_UPS.streetFence — the successes, to be split on the next card. */
  static async fenceRolled(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    if (!actor) return;
    const s = res?.successes ?? 0;
    const speaker = ChatMessage.getSpeaker({ actor });
    if (!s) {
      return ChatMessage.create({ speaker, content: card('💰 No fence',
        `<div class="sr-roll-meta">No successes: nobody will meet (SR3 p.237).</div>`) });
    }
    return ChatMessage.create({ speaker, content: card('💰 A fence will meet', `
      <div class="sr-roll-meta">${s} success(es). Spend them on time (10 days, one off each, at least 1) and on the fence's bankroll (2D6 × 100,000¥ per success).</div>
      <div class="sr-soak-action"><button class="sr-fence-meet-btn" data-payload='${json({ ...ctx, successes: s })}'>🤝 Split and meet the fence</button></div>`) });
  }

  /** 🤝 — split the successes, roll the bankroll, then the opposed Negotiation at +2. */
  static async meet(payload, { claim = async () => true } = {}) {
    const actor = actorFrom(payload?.actorId);
    if (!actor) return false;
    const mine = game.sr3e.SR3EPurchase.negotiationDice(actor);
    const int = SR3EStreet.intelligence(actor);
    let opts = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Meet the fence (SR3 p.238)' },
      content: `
        <label style="${FIELD}">Successes spent hurrying the search (of ${payload.successes})
          <input type="number" id="fn-time" min="0" max="${Math.min(9, payload.successes)}" value="0"/></label>
        <p style="font-size:11px;color:var(--sr-muted)">Both sides are suspicious: +2 to each target number.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
          <label style="${FIELD}">Your Negotiation dice <input type="number" id="fn-dice" value="${mine}" min="0"/></label>
          <label style="${FIELD}">vs their Intelligence <input type="number" id="fn-int" value="4" min="1"/></label>
          <label style="${FIELD}">Fence's Negotiation dice <input type="number" id="fn-them" value="4" min="0"/></label>
          <label style="${FIELD}">vs your Intelligence <input type="number" id="fn-myint" value="${int}" min="1"/></label>
        </div>`,
      buttons: [
        { label: 'Meet', action: 'ok', default: true, callback: (_e, _b, d) => {
          const n = id => Number(d.element.querySelector(id)?.value) || 0;
          opts = { onTime: n('#fn-time'), dice: n('#fn-dice'), int: n('#fn-int'), them: n('#fn-them'), myInt: n('#fn-myint') };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!opts) return false;
    if (!(await claim())) { ui.notifications.warn('This meet has already happened.'); return false; }

    const split = Fencing.split(payload.successes, opts.onTime);
    let bankroll = null;
    if (split.bank > 0) {
      const roll = await new Roll('2d6').evaluate();
      bankroll = Fencing.bankroll(roll.total, split.bank);
    } else bankroll = 0;

    await game.sr3e.SR3EActor.rollOpposedPair('fence', { ...payload, ...split, bankroll },
      { actor, pool: Math.max(1, opts.dice), tn: opts.int + 2, name: actor.name, label: '💰 Negotiating with the fence' },
      { actor, pool: Math.max(1, opts.them), tn: opts.myInt + 2, name: 'The fence', label: '💰 The fence negotiates' });
    return true;
  }

  /** OPPOSED_RESULTS.fence — the price, and the card that sells. */
  static async fenceSettled(ctx, atkDice, defDice) {
    const actor = actorFrom(ctx.actorId);
    if (!actor) return;
    const net = Purchasing.hits(atkDice) - Purchasing.hits(defDice);
    // ⚠ No success spent on the bankroll means the fence brought nothing to the table.
    const o = Fencing.offer(ctx.value, net, ctx.bankroll);
    const sale = { actorId: actorRef(actor), ids: ctx.ids, price: o.price, days: ctx.days };
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: card('💰 The fence’s offer', `
      <div class="sr-roll-meta">Found in <strong>${ctx.days} day${ctx.days === 1 ? '' : 's'}</strong>. Each day spent, the GM rolls the days so far in dice against TN 6 — any success and the owners know.</div>
      <div class="sr-roll-meta">Negotiation net ${net}: <strong>${o.percent}%</strong> of ${yen(ctx.value)} = ${yen(o.full)}</div>
      <div class="sr-roll-meta">Bankroll brought: ${yen(ctx.bankroll)}${o.short ? ` — <span style="color:var(--sr-amber)">only ${yen(o.price)} of it is in hand</span>` : ''}</div>
      <div class="sr-soak-action">
        <button class="sr-fence-owners-btn" data-payload='${json({ days: ctx.days, actorId: sale.actorId })}'>🎲 Owners’ checks (GM)</button>
        <button class="sr-fence-sell-btn" data-payload='${json(sale)}'>💰 Sell for ${yen(o.price)}</button>
      </div>`) });
  }

  /** 🎲 The daily checks · p.237 — dice equal to the days so far against TN 6. GM only. */
  static async ownersCheck({ days }) {
    let found = 0;
    for (let d = 1; d <= days && !found; d++) {
      const roll = await new Roll(`${d}d6`).evaluate();
      if (roll.dice[0].results.some(r => r.result >= 6)) found = d;
    }
    return ChatMessage.create({ whisper: gmIds(), content: card('💰 The former owners',
      `<div class="sr-roll-meta">${found ? `They find out on day ${found}.` : `Nothing in ${days} day(s).`} (SR3 p.237)</div>`) });
  }

  /** 💰 Sell — remove the loot and pay. @returns {Promise<boolean>} */
  static async sell(payload, { claim = async () => true } = {}) {
    const actor = actorFrom(payload?.actorId);
    if (!actor) return false;
    const items = (payload.ids ?? []).map(id => actor.items.get(id)).filter(Boolean);
    if (!items.length) { ui.notifications.warn('The loot is gone from the sheet.'); return false; }
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: 'Sell the loot' },
      content: `<p>${esc(actor.name)} hands over ${items.map(i => esc(i.name)).join(', ')} for <strong>${yen(payload.price)}</strong>.</p>`,
    });
    if (!ok) return false;
    if (!(await claim())) { ui.notifications.warn('Already sold.'); return false; }
    await actor.update({ 'system.nuyen': (Number(actor.system?.nuyen) || 0) + (Number(payload.price) || 0) }, { ledgerReason: 'Fenced loot' });
    await actor.deleteEmbeddedDocuments('Item', items.map(i => i.id));
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }),
      content: card('💰 Sold', `<div class="sr-roll-meta">${esc(items.map(i => i.name).join(', '))} — ${yen(payload.price)}.</div>`) });
    return true;
  }

  /* ------------------------------------------------------------------ */
  /*  🔧 Removing cyberware · M&M p.147                                   */
  /* ------------------------------------------------------------------ */

  static async remove(actor, itemId) {
    const item = actor.items.get(itemId);
    if (!item || item.type !== 'cyberware') return;
    let choice = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `🔧 Remove ${item.name}` },
      content: `
        <p style="font-size:12px">The pulled implant takes 1D6 ÷ 2 permanent Stress. Lost Essence is not restored (${Removal.PAGE}).</p>
        <label style="display:block;font-size:12px"><input type="radio" name="rm-res" value="success" checked/>
          The surgery works — the implant comes out into the stash, to sell or refit</label>
        <label style="display:block;font-size:12px"><input type="radio" name="rm-res" value="failure"/>
          The surgery fails — it stays in, takes the Stress and makes a Stress Test</label>`,
      buttons: [
        { label: '🎲 Roll', action: 'ok', default: true, callback: (_e, _b, d) => { choice = d.element.querySelector('input[name="rm-res"]:checked')?.value; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!choice) return;
    // ⚠ A plain 1D6: the Rule of Six does not apply to this roll (M&M p.124).
    const roll = await new Roll('1d6').evaluate();
    const points = Stress.pointsFromDie(roll.total);
    if (choice === 'failure') {
      return game.sr3e.SR3EStress.apply(actor, `item:${item.id}`, points,
        { dieNote: `Removal failed: 1D6 rolled ${roll.total} → ${points} Stress; the implant stays in (${Removal.PAGE}).` });
    }
    const stress = (Number(item.system?.stress) || 0) + points;
    await actor.createEmbeddedDocuments('Item', [Removal.salvage(item.toObject(), stress)]);
    await item.delete();
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }),
      content: card(`🔧 ${esc(item.name)} removed`,
        `<div class="sr-roll-meta">1D6 rolled ${roll.total} → +${points} Stress (${stress} in all). Kept in the stash as salvage; Essence is not restored (${Removal.PAGE}).</div>`) });
  }
}
