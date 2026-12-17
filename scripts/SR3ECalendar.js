/**
 * 📅 The world calendar — GM tools · TODO 318 (and the 💴 upkeep it brings due, TODO 190)
 *
 * The clock is core `game.time.worldTime`; `data/calendar.mjs` reads it as a date. The GM moves it with
 * +1 hour / day / week / month or Set date; afterwards everything that came due is OFFERED in one ticked
 * list — 📦 deliver, ⏳ finish a recovery, 💴 charge / ✗ miss an upkeep row. Esc leaves it all waiting.
 */
import { Calendar } from './data/calendar.mjs';
import { Upkeep } from './data/upkeep.mjs';
import { actorFrom } from './data/actor-ref.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const yen = n => `¥${(Number(n) || 0).toLocaleString('en-US')}`;

export class SR3ECalendar {
  static now() { return game.time?.worldTime ?? 0; }
  static today() { return Calendar.format(SR3ECalendar.now()); }
  static toolLabel() { return `📅 ${Calendar.format(SR3ECalendar.now(), { time: true })}`; }

  /** Relabel the GM tools button whenever the clock moves (also when a module or core moves it). */
  static relabel() {
    for (const b of document.querySelectorAll('.sr3e-calendar-btn')) b.textContent = SR3ECalendar.toolLabel();
    game.sr3e?.SR3EOrders?.refresh?.();
  }

  /** GM tools 📅 — the steps and Set date. */
  static async open() {
    if (!game.user.isGM) return;
    let pick = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: '📅 World date' },
      content: `<p>It is <strong>${esc(Calendar.format(SR3ECalendar.now(), { time: true }))}</strong>.</p>
        <p style="font-size:11px;color:var(--sr-muted)">Moving time on offers what comes due — orders, recoveries, lifestyles and DocWagon. Nothing is applied without your Confirm.</p>
        <label>Set date <input type="datetime-local" class="sr-cal-date" value="${Calendar.isoInput(SR3ECalendar.now())}"/></label>`,
      buttons: [
        ...Calendar.STEPS.map(s => ({ label: s.label, action: s.id, callback: () => { pick = { step: s.id }; } })),
        { label: 'Set date', action: 'set', callback: (_e, _b, dlg) => { pick = { set: dlg.element.querySelector('.sr-cal-date')?.value }; } },
        { label: 'Close', action: 'cancel', default: true },
      ],
    });
    if (!pick) return;
    const now = SR3ECalendar.now();
    const next = pick.step ? Calendar.add(now, pick.step, 1) : Calendar.fromDate(pick.set ?? '');
    if (!Number.isFinite(next)) { ui.notifications.warn('That is not a date.'); return; }
    await SR3ECalendar.setTime(next);
  }

  /** Move the clock and, when time went FORWARD, offer what came due. */
  static async setTime(next) {
    if (!game.user.isGM) return;
    const before = SR3ECalendar.now();
    SR3ECalendar.moving = true;   // the updateWorldTime hook below stays out of a move made here
    try { await game.time.advance(next - before); } finally { SR3ECalendar.moving = false; }
    ui.notifications.info(`📅 ${Calendar.format(next, { time: true })}`);
    if (next > before) {
      await SR3ECalendar.offerDue();
      await game.sr3e?.SR3EAstralDomains?.offerClock?.(before, next);   // 🌌 hours projected, 🌅 sunrise / sunset (TODO 387)
    }
  }

  /** Core time controls or a calendar module moved the clock: the active GM is offered the same astral list. */
  static async onWorldTime(worldTime, delta) {
    if (SR3ECalendar.moving || !(delta > 0) || !game.user.isGM || game.users.activeGM?.id !== game.user.id) return;
    await SR3ECalendar.offerDue();   // TODO 196: time moved from core's controls or a calendar module — recoveries, orders and upkeep that came due are offered too
    await game.sr3e?.SR3EAstralDomains?.offerClock?.(worldTime - delta, worldTime);
  }

  /** Every upkeep row due across the live characters: [{ actor, row }]. */
  static dueUpkeep(now = SR3ECalendar.now()) {
    return game.actors.filter(a => a.type === 'character' && game.sr3e.isLiveActor(a))
      .flatMap(a => Upkeep.due(a.system?.upkeep, now).map(row => ({ actor: a, row })));
  }

  /** The ticked list of what is due. Esc / Leave keeps everything waiting. */
  static async offerDue() {
    const now = SR3ECalendar.now();
    const O = game.sr3e.SR3EOrders;
    const waits = Calendar.dueWaits(O.state(), now);
    const upkeep = SR3ECalendar.dueUpkeep(now);
    const groupDues = game.sr3e?.SR3EMagicGroups?.dueDues?.(now) ?? [];   // 🔮 a magical group's monthly dues (TODO 389)
    if (!waits.orders.length && !waits.recoveries.length && !upkeep.length && !groupDues.length) return;
    const tick = (kind, id, text, extra = '') => `<label style="display:block"><input type="checkbox" class="sr-due-pick"
      data-kind="${kind}" data-id="${esc(id)}" ${extra} checked/> ${text}</label>`;
    const up = ({ actor, row }) => {
      const what = row.kind === 'docwagon' ? ['charge', '💴 Renew'] : ['charge', '💴 Charge'];
      const alt = row.kind === 'lifestyle' ? `<option value="miss">✗ Missed — roll (SR3 p.240)</option>`
        : row.kind === 'docwagon' ? `<option value="lapse">Let it lapse</option>` : '';
      return `<div style="display:flex;gap:6px;align-items:center">
        ${tick('upkeep', row.id, `💴 ${esc(actor.name)}: ${esc(row.name)} — ${yen(row.cost)} (${esc(Upkeep.status(row, now).label)})`, `data-actor="${esc(actor.id)}"`)}
        <select class="sr-due-how" data-id="${esc(row.id)}" data-actor="${esc(actor.id)}"><option value="${what[0]}">${what[1]}</option>${alt}</select></div>`;
    };
    let picked = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `📅 Due by ${Calendar.format(now)}` },
      content: `<p>These came due. Untick any to keep it waiting.</p>
        ${waits.orders.map(o => tick('order', o.id, `📦 ${esc(o.buyerName)}: ${esc(o.name)} — ${yen(o.price)}`)).join('')}
        ${waits.recoveries.map(r => tick('recovery', r.id, `⏳ ${esc(r.patientName)}: ${esc(r.label)}`)).join('')}
        ${upkeep.map(up).join('')}
        ${groupDues.map(r => `<div style="margin-top:4px"><b>🔮 ${esc(r.group.name)}</b> — dues ${yen(r.bill.each)} × ${r.bill.months} month${r.bill.months === 1 ? '' : 's'} each (MitS p.64)</div>${r.actors.map(m => tick('groupdues', r.group.id, `${esc(m.actor.name)} — ${yen(r.bill.total)}`, `data-actor="${esc(m.ref)}"`)).join('')}`).join('')}`,
      buttons: [
        { label: 'Confirm', action: 'ok', default: true, callback: (_e, _b, dlg) => {
          const how = Object.fromEntries([...dlg.element.querySelectorAll('.sr-due-how')].map(s => [`${s.dataset.actor}|${s.dataset.id}`, s.value]));
          picked = [...dlg.element.querySelectorAll('.sr-due-pick:checked')].map(c => ({
            kind: c.dataset.kind, id: c.dataset.id, actor: c.dataset.actor, how: how[`${c.dataset.actor}|${c.dataset.id}`] }));
        } },
        { label: 'Leave them waiting', action: 'cancel' },
      ],
    });
    const billed = {};
    for (const p of picked ?? []) {
      if (p.kind === 'groupdues') { (billed[p.id] ??= []).push(p.actor); continue; }
      if (p.kind === 'order') await O.deliver(p.id, { ask: false });
      else if (p.kind === 'recovery') await O.finishRecovery(p.id, { ask: false });
      else if (p.kind === 'upkeep') {
        const actor = actorFrom(p.actor);
        if (!actor) continue;
        if (p.how === 'miss') await game.sr3e.SR3EUpkeep.miss(actor, p.id);
        else if (p.how === 'charge') await game.sr3e.SR3EUpkeep.charge(actor, p.id, { ask: false });
      }
    }
    for (const [groupId, ids] of Object.entries(billed)) await game.sr3e.SR3EMagicGroups.billDues(groupId, ids, now);
  }
}
