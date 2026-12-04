/**
 * 💴 Upkeep on the character sheet — lifestyles and DocWagon · TODO 190
 *
 * Rules in `data/upkeep.mjs`; dates on the world calendar (`SR3ECalendar`, TODO 318). The section sits on the
 * Gear tab. Owner and GM edit every field (ruled 2026-12-04). 💴 Charge goes through the 📒 Ledger (a nuyen
 * write with a `ledgerReason`); short of cash is warned, never refused. ✗ Missed rolls SR3 p.240 and OFFERS the
 * downgrade. Gear that is Upkeep but untracked is offered as a row ("track it?").
 */
import { Upkeep, LIFESTYLES, DOCWAGON } from './data/upkeep.mjs';
import { Calendar } from './data/calendar.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const yen = n => `¥${(Number(n) || 0).toLocaleString('en-US')}`;
const now = () => game.time?.worldTime ?? 0;

export class SR3EUpkeep {
  static rows(actor) { return (actor.system?.upkeep ?? []).map(r => ({ ...r })); }
  static async _write(actor, rows) { await actor.update({ 'system.upkeep': rows }); }

  /** Rows for the gear this actor carries that nothing tracks yet. */
  static untracked(actor) {
    return Upkeep.untracked(actor.items.filter(i => i.type === 'gear').map(i => i.name), SR3EUpkeep.rows(actor));
  }

  /** New characters and NullSheen imports: track carried DocWagon / lifestyle gear, paid until now + 1 period. */
  static async trackCarried(actor) {
    const add = SR3EUpkeep.untracked(actor);
    if (!add.length) return 0;
    await SR3EUpkeep._write(actor, [...SR3EUpkeep.rows(actor),
      ...add.map(p => Upkeep.make({ ...p, id: foundry.utils.randomID(), now: now() }))]);
    return add.length;
  }

  /** 💴 Charge / Renew one row through the Ledger. */
  static async charge(actor, id, { ask = true } = {}) {
    const rows = SR3EUpkeep.rows(actor);
    const i = rows.findIndex(r => r.id === id);
    if (i < 0) return false;
    const row = rows[i];
    const c = Upkeep.charge(row, actor.system?.nuyen);
    if (ask || c.short) {
      const ok = await foundry.applications.api.DialogV2.confirm({
        window: { title: `💴 ${row.name}` },
        content: `<p>${esc(actor.name)} pays <strong>${yen(c.price)}</strong> of ${yen(actor.system?.nuyen)} for ${esc(row.name)} — paid until
          ${esc(Calendar.format(Upkeep.pay(row).paidUntil))}.</p>
          ${c.short ? '<p style="color:var(--sr-amber)">⚠ They cannot cover it — nuyen stops at 0. Charge anyway?</p>' : ''}`,
      });
      if (!ok) return false;
    }
    rows[i] = Upkeep.pay(row);
    await actor.update({ 'system.nuyen': c.after, 'system.upkeep': rows }, { ledgerReason: `Upkeep: ${row.name} (${row.period === 'year' ? 'a year' : 'a month'})` });
    await ChatMessage.create({ content: `<div class="sr-roll-card"><div class="sr-roll-result">💴 ${esc(actor.name)} paid ${yen(c.price)} — ${esc(row.name)},
      paid until ${esc(Calendar.format(rows[i].paidUntil))}.</div></div>` });
    return true;
  }

  /** ✗ Missed lifestyle payment — roll 1D6 (SR3 p.240); a failed roll OFFERS the downgrade. */
  static async miss(actor, id) {
    const rows = SR3EUpkeep.rows(actor);
    const i = rows.findIndex(r => r.id === id);
    if (i < 0) return false;
    const row = rows[i];
    const roll = await new Roll('1d6').evaluate();
    const r = Upkeep.miss(row, roll.total);
    rows[i] = r.row;
    await SR3EUpkeep._write(actor, rows);
    await roll.toMessage({ flavor: `<div class="sr-roll-card"><div class="sr-roll-result">✗ ${esc(actor.name)} missed ${esc(row.name)} —
      ${r.months} month${r.months === 1 ? '' : 's'} running (SR3 p.240). ${r.absorbed
        ? `Rolled ${roll.total} &gt; ${r.months}: their credit absorbs it.`
        : `Rolled ${roll.total} ≤ ${r.months}: evicted down to <strong>${esc(r.downgrade?.name ?? row.name)}</strong> and owes somebody ${yen(r.owes)}.`}</div></div>` });
    if (!r.absorbed && r.downgrade && r.downgrade.level !== row.level) {
      const ok = await foundry.applications.api.DialogV2.confirm({
        window: { title: `${actor.name} — downgrade?` },
        content: `<p>Move ${esc(actor.name)} from ${esc(row.name)} to <strong>${esc(r.downgrade.name)}</strong> (${yen(r.downgrade.cost)} a month)?</p>
          <p style="font-size:11px">They also owe ${yen(r.owes)} (one month of the former lifestyle) — the system does not charge it.</p>`,
      });
      if (ok) {
        const now2 = SR3EUpkeep.rows(actor);
        const j = now2.findIndex(x => x.id === id);
        if (j >= 0) { now2[j] = Upkeep.applyDowngrade(now2[j], r.downgrade); await SR3EUpkeep._write(actor, now2); }
      }
    }
    return true;
  }

  /* ── the sheet ────────────────────────────────────────────────────────────────────── */

  static presetOptions() {
    const o = (kind, list) => list.map(p => `<option value="${kind}|${esc(p.level)}">${esc(Upkeep.preset(kind, p.level).name)} — ${yen(p.cost)}/${kind === 'docwagon' ? 'year' : 'month'}</option>`).join('');
    return `<option value="">+ Add…</option><optgroup label="Lifestyle (SR3 p.239-240)">${o('lifestyle', LIFESTYLES)}</optgroup>
      <optgroup label="DocWagon (SR3 p.303)">${o('docwagon', DOCWAGON)}</optgroup><option value="other|">Other (rent, safehouse…)</option>`;
  }

  /** The Upkeep section. Inputs carry no `name` — the sheet's form submit must not see them; `wire` writes them. */
  static sheetHtml(actor) {
    if (actor?.type !== 'character') return '';
    const t = now();
    const editable = actor.isOwner;
    const dis = editable ? '' : 'disabled';
    const rows = SR3EUpkeep.rows(actor).map(r => {
      const st = Upkeep.status(r, t);
      return `<div class="sr-upkeep-row" data-id="${esc(r.id)}" style="display:grid;grid-template-columns:1fr 90px 70px 120px auto;gap:4px;align-items:center">
        <input type="text" data-uk="name" value="${esc(r.name)}" ${dis}/>
        <input type="number" data-uk="cost" value="${Number(r.cost) || 0}" min="0" ${dis} title="Cost per period"/>
        <select data-uk="period" ${dis}><option value="month" ${r.period === 'month' ? 'selected' : ''}>month</option><option value="year" ${r.period === 'year' ? 'selected' : ''}>year</option></select>
        <input type="date" data-uk="paidUntil" value="${Calendar.isoInput(r.paidUntil).slice(0, 10)}" ${dis} title="Paid until"/>
        <span>${game.user.isGM ? `<button type="button" class="btn-sm" data-uk-act="charge">💴</button>` : ''}${editable ? `<button type="button" class="btn-sm" data-uk-act="delete">✕</button>` : ''}</span>
        <div class="sr-upkeep-status" style="grid-column:1/-1;font-size:11px;color:${st.expired ? 'var(--sr-red)' : st.due ? 'var(--sr-amber)' : 'var(--sr-muted)'}">${st.expired ? '⛔ ' : ''}${esc(st.label)}</div>
      </div>`;
    }).join('');
    const offer = editable ? SR3EUpkeep.untracked(actor).map(p => `<div class="sr-upkeep-offer" style="font-size:12px">
      You carry ${esc(p.from)} — <button type="button" class="btn-sm" data-uk-act="track" data-kind="${p.kind}" data-level="${esc(p.level)}">track it?</button></div>`).join('') : '';
    return `<div class="sr-upkeep" style="margin:6px 0">
      <h3 class="section-hdr">💴 Upkeep <span style="font-size:10px;color:var(--sr-dim)">today ${esc(Calendar.format(t))}</span></h3>
      ${rows || '<p style="color:var(--sr-muted);font-size:12px">No lifestyle or DocWagon tracked.</p>'}
      ${offer}
      ${editable ? `<select class="sr-upkeep-add">${SR3EUpkeep.presetOptions()}</select>` : ''}
    </div>`;
  }

  /** Delegated listeners on the sheet's element; called from the sheet's `_onRender`. */
  static wire(root, actor) {
    const box = root.querySelector('.sr-upkeep');
    if (!box || box.dataset.wired) return;
    box.dataset.wired = '1';
    const stop = ev => { ev.stopPropagation(); };   // keep the sheet's submitOnChange off these inputs
    box.addEventListener('change', async ev => {
      stop(ev);
      const el = ev.target;
      if (el.classList.contains('sr-upkeep-add')) {
        const [kind, level] = el.value.split('|');
        if (!kind) return;
        const p = Upkeep.preset(kind, level) ?? { kind, name: 'Upkeep', cost: 0 };
        await SR3EUpkeep._write(actor, [...SR3EUpkeep.rows(actor), Upkeep.make({ ...p, id: foundry.utils.randomID(), now: now() })]);
        return;
      }
      const id = el.closest('.sr-upkeep-row')?.dataset.id, key = el.dataset.uk;
      if (!id || !key) return;
      const rows = SR3EUpkeep.rows(actor);
      const r = rows.find(x => x.id === id);
      if (!r) return;
      if (key === 'cost') r.cost = Math.max(0, Math.round(Number(el.value) || 0));
      else if (key === 'paidUntil') { const v = Calendar.fromDate(el.value); if (Number.isFinite(v)) r.paidUntil = v; }
      else r[key] = el.value;
      await SR3EUpkeep._write(actor, rows);
    });
    box.addEventListener('input', stop);
    box.addEventListener('click', async ev => {
      const b = ev.target.closest('[data-uk-act]');
      if (!b) return;
      ev.preventDefault(); ev.stopPropagation();
      const act = b.dataset.ukAct;
      const id = b.closest('.sr-upkeep-row')?.dataset.id;
      if (act === 'charge') return SR3EUpkeep.charge(actor, id);
      if (act === 'delete') return SR3EUpkeep._write(actor, SR3EUpkeep.rows(actor).filter(r => r.id !== id));
      if (act === 'track') {
        const p = Upkeep.preset(b.dataset.kind, b.dataset.level);
        if (p) await SR3EUpkeep._write(actor, [...SR3EUpkeep.rows(actor), Upkeep.make({ ...p, id: foundry.utils.randomID(), now: now() })]);
      }
    });
  }
}
