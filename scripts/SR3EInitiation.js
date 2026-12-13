/**
 * Initiation, geasa and metamagic on the Magic tab · MitS pp.30-34, 57-79 (TODO 228). The rules are
 * `scripts/data/initiation.mjs` and `scripts/data/geasa.mjs`; this is the sheet block and the dialogs.
 * ⚠ Offer, never apply: the dialog adds the Karma up and writes only what the player confirms; nothing rolls here.
 */
import { Initiation } from './data/initiation.mjs';
import { Geasa } from './data/geasa.mjs';
import { AdeptGeasa } from './data/adept-geasa.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PHYS = ['body', 'quickness', 'strength'];

export const SR3EInitiation = {
  /** Adept, magician adept or magician — decides which techniques may be learned (MitS pp.24, 69). */
  kind(actor) {
    const type = actor.system.magicType ?? '';
    if (AdeptGeasa.isMagicianAdept(type, actor.items)) return 'magicianAdept';
    return type === 'Adept' ? 'adept' : 'magician';
  },

  /** An adept's geasa on powers (MitS p.33): one row each, the powers it covers, and the broken tick. */
  powerGeasaHtml(actor) {
    const geasa = AdeptGeasa.list(actor.system.powerGeasa);
    const powers = [...actor.items].filter(i => i.type === 'adeptpower');
    const source = { voluntary: 'voluntary, 75 % cost', loss: 'for lost Magic', ordeal: 'ordeal — can never be removed' };
    return geasa.map(g => {
      const under = powers.filter(p => p.system.geasId === g.id).map(p => p.name);
      return `
      <div style="display:flex;gap:6px;align-items:center;font-size:12px;padding:2px 0">
        <label style="display:flex;gap:4px;align-items:center" title="Tick when this geas is broken: the powers under it stop working (MitS p.33). No TN penalty.">
          <input type="checkbox" data-sr-init="togglePowerGeas" data-geas-id="${esc(g.id)}" ${g.broken ? 'checked' : ''}/> broken
        </label>
        <strong>${esc(Geasa.label(g.kind))}</strong>
        <span style="color:var(--sr-muted);flex:1">${esc(g.note)} — ${under.length ? esc(under.join(', ')) : 'no power yet (⛓ on a power)'} <em>(${source[g.source] ?? esc(g.source)})</em></span>
        <a data-sr-init="removePowerGeas" data-geas-id="${esc(g.id)}" title="Remove this geas">✕</a>
      </div>`;
    }).join('');
  },

  /** The Magic-tab block: grade, geasa, techniques, and the buttons. */
  html(actor) {
    const sys = actor.system;
    const geasa = Geasa.list(sys.geasa);
    const known = Array.isArray(sys.metamagic) ? sys.metamagic : [];
    const log = Array.isArray(sys.initiationLog) ? sys.initiationLog : [];
    const wil = sys.attributes?.willpower?.base ?? 0;
    const magic = sys.attributes?.magic?.base ?? 0;
    const broken = Geasa.anyBroken(geasa);
    const geasRows = geasa.map(g => `
      <div style="display:flex;gap:6px;align-items:center;font-size:12px;padding:2px 0">
        <label style="display:flex;gap:4px;align-items:center" title="Tick when a geas is broken: Magic drops by one per geas and every Magical Skill Test takes +1 TN per geas (MitS p.33).">
          <input type="checkbox" data-sr-init="toggleGeasBroken" data-geas-id="${esc(g.id)}" ${g.broken ? 'checked' : ''}/> broken
        </label>
        <strong>${esc(Geasa.label(g.kind))}</strong>
        <span style="color:var(--sr-muted);flex:1">${esc(g.note)}${g.source === 'ordeal' ? ' (ordeal — can never be removed)' : ''}</span>
        <a data-sr-init="removeGeas" data-geas-id="${esc(g.id)}" title="Remove this geas (the book sheds one only at initiation — MitS p.58)">✕</a>
      </div>`).join('');
    const techRows = known.map((t, i) => `
      <span style="display:inline-flex;gap:4px;align-items:center;padding:1px 6px;border:1px solid var(--sr-border);border-radius:var(--r);font-size:12px"
            title="${esc(Initiation.technique(t.key)?.label ?? t.key)} — MitS p.${Initiation.technique(t.key)?.page ?? '?'}${t.grade ? `, grade ${t.grade}` : ''}">
        ${esc(Initiation.technique(t.key)?.label ?? t.key)}<a data-sr-init="removeTechnique" data-index="${i}" title="Remove">✕</a>
      </span>`).join(' ');
    const next = (sys.initiateGrade ?? 0) + 1;
    const isAdept = (sys.magicType ?? '') === 'Adept';
    const powerRows = isAdept ? SR3EInitiation.powerGeasaHtml(actor) : '';
    const held = AdeptGeasa.held(sys);
    return `
      <div class="sr-initiation" style="margin-bottom:12px;padding:8px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r)">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
          <div style="font-size:11px;color:var(--sr-muted);text-transform:uppercase;letter-spacing:0.05em;flex:1">Initiation · Geasa · Metamagic <span title="Magic in the Shadows pp.30-34, 57-79">(MitS)</span></div>
          <button type="button" data-sr-init="initiate" title="Initiate to grade ${next}: Good Karma ${Initiation.cost(next)} alone, ${Initiation.cost(next, { ordeal: true })} with an ordeal, ${Initiation.cost(next, { group: true })} in a group, ${Initiation.cost(next, { group: true, ordeal: true })} in a group with an ordeal (MitS p.58)">✦ Initiate to grade ${next}…</button>
          <button type="button" data-sr-init="loseMagicPoint" title="Lose a point of Magic, and take a geas to keep working as if you still had it (MitS p.31, p.33)">⬇ Lose a Magic point…</button>
        </div>
        <div style="font-size:12px;margin-bottom:4px">Geasa ${held} / ${wil} (unaugmented Willpower)
          ${broken ? `<span class="sr-alert sr-alert--danger" style="padding:0 6px">⚠ broken: Magic −${Geasa.magicLostToBreak(geasa, magic)}, Magical Skill Tests +${Geasa.skillTN(geasa)} TN</span>` : ''}
          ${(sys.attributes?.magic?.base ?? 0) > 0 && geasa.length ? `<span style="color:var(--sr-muted)"> — kept geasa add ${Geasa.magicBonus(geasa, magic)} to Magic</span>` : ''}</div>
        ${geasRows}${powerRows}${geasRows || powerRows ? '' : '<div style="font-size:12px;color:var(--sr-dim)">No geasa.</div>'}
        <div style="font-size:12px;margin-top:6px">Metamagic: ${techRows || '<span style="color:var(--sr-dim)">none learned</span>'}</div>
        ${(sys.signatureFailures ?? 0) ? `<div style="font-size:12px;color:var(--sr-muted)">Astral signature attempts failed: ${sys.signatureFailures} (next TN +${sys.signatureFailures})</div>` : ''}
        ${log.length ? `<details style="font-size:12px;margin-top:4px"><summary>Initiation record (${log.length})</summary>${log.map(l =>
          `<div>Grade ${l.grade}: ${esc(Initiation.option(l.option)?.label ?? l.option)}${l.ordeal ? `, ${esc(Initiation.ordeal(l.ordeal)?.label ?? l.ordeal)}` : ''}${l.group ? ', group' : ''} — ${l.cost} Karma${l.note ? ` — ${esc(l.note)}` : ''}</div>`).join('')}</details>` : ''}
      </div>`;
  },

  /** Wire the block's controls (sheet `_onRender`). */
  wire(sheet, root) {
    const actor = sheet.actor;
    const on = (sel, fn) => root.querySelectorAll(sel).forEach(el => el.addEventListener('click', ev => { ev.preventDefault(); fn(el); }));
    on('[data-sr-init="initiate"]', () => SR3EInitiation.initiate(actor));
    on('[data-sr-init="loseMagicPoint"]', () => SR3EInitiation.losePoint(actor));
    on('[data-sr-init="removeGeas"]', el => SR3EInitiation.removeGeas(actor, el.dataset.geasId));
    on('[data-sr-init="removeTechnique"]', el => SR3EInitiation.removeTechnique(actor, Number(el.dataset.index)));
    on('[data-sr-init="geasPower"]', el => SR3EInitiation.geasPower(actor, el.dataset.itemId));
    on('[data-sr-init="removePowerGeas"]', el => SR3EInitiation.removePowerGeas(actor, el.dataset.geasId));
    root.querySelectorAll('input[data-sr-init="togglePowerGeas"]').forEach(el =>
      el.addEventListener('change', () => SR3EInitiation.togglePowerBroken(actor, el.dataset.geasId, el.checked)));
    root.querySelectorAll('input[data-sr-init="toggleGeasBroken"]').forEach(el =>
      el.addEventListener('change', () => SR3EInitiation.toggleBroken(actor, el.dataset.geasId, el.checked)));
  },

  async toggleBroken(actor, id, broken) {
    const geasa = Geasa.list(actor.system.geasa).map(g => ({ ...g, broken: g.id === id ? !!broken : g.broken }));
    await actor.update({ 'system.geasa': geasa }, { ledgerReason: undefined });
  },

  async removeGeas(actor, id) {
    const geasa = Geasa.list(actor.system.geasa).filter(g => g.id !== id);
    await actor.update({ 'system.geasa': geasa });
  },

  async togglePowerBroken(actor, id, broken) {
    const list = AdeptGeasa.list(actor.system.powerGeasa).map(g => ({ ...g, broken: g.id === id ? !!broken : g.broken }));
    await actor.update({ 'system.powerGeasa': list });
  },

  /** Remove a power geas and take it off its powers. The book never removes a voluntary or ordeal one — asked first. */
  async removePowerGeas(actor, id) {
    const g = AdeptGeasa.find(actor.system.powerGeasa, id);
    if (!g) return;
    if (g.source !== 'loss' && !await foundry.applications.api.DialogV2.confirm({
      window: { title: 'Remove geas' },
      content: `<p>MitS p.${g.source === 'ordeal' ? '60: an ordeal geas can never be removed' : '33: a voluntary geas cannot be removed'}. Remove it anyway (a correction, or the GM's call)?</p>`,
    })) return;
    const under = [...actor.items].filter(i => i.type === 'adeptpower' && i.system.geasId === id);
    if (under.length) await actor.updateEmbeddedDocuments('Item', under.map(p => ({ _id: p.id, 'system.geasId': '' })));
    await actor.update({ 'system.powerGeasa': AdeptGeasa.list(actor.system.powerGeasa).filter(x => x.id !== id) });
  },

  /** ⛓ on a power: put it under one geas — an existing one, or a new voluntary one (MitS p.33). */
  async geasPower(actor, itemId) {
    const item = actor.items.get(itemId);
    if (!item) return;
    const sys = actor.system;
    const geasa = AdeptGeasa.list(sys.powerGeasa);
    const current = AdeptGeasa.find(geasa, item.system.geasId);
    const total = AdeptGeasa.baseCost(item.system);
    const room = AdeptGeasa.room(sys, sys.attributes?.willpower?.base ?? 0);
    let r = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${item.name} — Geas` },
      content: `<p style="font-size:12px">One geas per power; one geas may cover several powers. A voluntary geas costs 75 %
          (${total} → ${AdeptGeasa.geasedCost(total)} Power Points); one for lost Magic or an ordeal gives no discount (MitS pp.33, 60).</p>
        ${current && current.source !== 'loss' ? `<p class="sr-alert sr-alert--warn">This power is under a ${current.source} geas, which the book never removes.</p>` : ''}
        <select id="pg-pick" style="width:100%">
          <option value="">No geas</option>
          ${geasa.map(g => `<option value="${esc(g.id)}" ${g.id === current?.id ? 'selected' : ''}>${esc(Geasa.label(g.kind))} ${esc(g.note)} (${g.source})</option>`).join('')}
          ${AdeptGeasa.kinds().map(k => `<option value="new:${k.key}">New voluntary: ${k.label}</option>`).join('')}
        </select>
        <input id="pg-note" placeholder="Details of a new geas (the hours, the item, the place…)" style="width:100%;margin-top:4px"/>
        ${room ? '' : '<p class="sr-alert sr-alert--warn">Geasa are already at unaugmented Willpower (MitS p.33) — a new one goes over.</p>'}
        <div style="font-size:11px;color:var(--sr-muted);margin-top:4px">The GM may disallow a geas that doesn't limit the power enough.</div>`,
      buttons: [
        { label: 'Apply', action: 'ok', default: true, callback: (_e, _b, d) => {
          r = { pick: d.element.querySelector('#pg-pick')?.value ?? '', note: d.element.querySelector('#pg-note')?.value ?? '' };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!r) return;
    let list = geasa;
    let id = r.pick;
    if (r.pick.startsWith('new:')) {
      const g = AdeptGeasa.make(r.pick.slice(4), r.note, 'voluntary');
      list = [...list, g];
      id = g.id;
    }
    await item.update({ 'system.geasId': id });
    // A voluntary geas left with no power is nothing at all; lost-point and ordeal ones stay.
    const used = new Set([...actor.items].filter(i => i.type === 'adeptpower').map(i => i.system.geasId));
    list = list.filter(g => g.source !== 'voluntary' || used.has(g.id));
    await actor.update({ 'system.powerGeasa': list });
  },

  /** An adept's lost point: 1 Power Point of powers may be geased to keep them (MitS p.33, SR3 p.168). */
  async loseAdeptPoint(actor) {
    const sys = actor.system;
    const base = sys.attributes?.magic?.base ?? 0;
    const geasa = AdeptGeasa.list(sys.powerGeasa);
    const room = base - 1 > 0 && AdeptGeasa.room(sys, sys.attributes?.willpower?.base ?? 0);
    const free = [...actor.items].filter(i => i.type === 'adeptpower' && !AdeptGeasa.find(geasa, i.system.geasId));
    const mage = SR3EInitiation.kind(actor) === 'magicianAdept';
    let r = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Lose a Magic point` },
      content: `<p style="font-size:12px">Magic ${base} → ${base - 1}. The adept gives up 1 Power Point of powers (SR3 p.168),
          unless the GM puts a geas on 1 point worth of them (MitS p.33). The geas is chosen now or never.</p>
        ${mage ? '<p class="sr-alert sr-alert--warn">Magician adept: losses come off Magical Power before any other power (MitS p.22).</p>' : ''}
        <label style="display:block;margin:6px 0"><input type="checkbox" id="geas-take" ${room ? 'checked' : 'disabled'}/> Geas powers for this point${room ? '' : ' (not possible: at the Willpower limit, or Magic would reach 0)'}</label>
        <div style="max-height:160px;overflow:auto">${free.map(p => `
          <label style="display:block;font-size:12px"><input type="checkbox" class="geas-power" value="${p.id}" data-cost="${AdeptGeasa.baseCost(p.system)}"/>
            ${esc(p.name)} (${AdeptGeasa.baseCost(p.system)} PP)</label>`).join('') || '<em>No power without a geas.</em>'}</div>
        <div id="geas-sum" style="font-size:12px;margin:4px 0"></div>
        <select id="geas-kind" style="width:100%">${AdeptGeasa.kinds().map(g => `<option value="${g.key}">${g.label}</option>`).join('')}</select>
        <input id="geas-note" placeholder="Details (the domain, the item, the condition…)" style="width:100%;margin-top:4px"/>`,
      buttons: [
        { label: 'Lose the point', action: 'ok', default: true, callback: (_e, _b, d) => {
          const el = d.element;
          r = { take: !!el.querySelector('#geas-take')?.checked, kind: el.querySelector('#geas-kind')?.value,
                note: el.querySelector('#geas-note')?.value ?? '',
                ids: [...el.querySelectorAll('.geas-power:checked')].map(x => x.value) };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_e, d) => {
        const el = d.element;
        const upd = () => {
          const sum = [...el.querySelectorAll('.geas-power:checked')].reduce((n, x) => n + Number(x.dataset.cost), 0);
          el.querySelector('#geas-sum').textContent = `Chosen: ${sum} Power Points${sum === 1 ? '' : ' — the book says 1 point worth'}`;
        };
        el.querySelectorAll('.geas-power').forEach(x => x.addEventListener('change', upd)); upd();
      },
    });
    if (!r) return;
    let note = `Magic ${base} → ${base - 1}`;
    const update = { 'system.attributes.magic.base': base - 1 };
    if (r.take && room) {
      const g = AdeptGeasa.make(r.kind, r.note, 'loss');
      update['system.powerGeasa'] = [...geasa, g];
      if (r.ids.length) await actor.updateEmbeddedDocuments('Item', r.ids.map(id => ({ _id: id, 'system.geasId': g.id })));
      note += `, took a ${Geasa.label(r.kind)} geas on ${r.ids.map(id => actor.items.get(id)?.name).filter(Boolean).join(', ') || 'no power yet'}`;
    } else {
      note += ', and 1 Power Point of powers is given up (remove them from the sheet)';
    }
    await actor.update(update);
    ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<p>${esc(actor.name)}: ${esc(note)} (MitS p.33).</p>` });
  },

  async removeTechnique(actor, i) {
    const known = [...(actor.system.metamagic ?? [])];
    known.splice(i, 1);
    await actor.update({ 'system.metamagic': known });
  },

  /** A point of Magic is lost: the base drops one, and a geas may be taken for it (MitS p.31-33). */
  async losePoint(actor) {
    const sys = actor.system;
    const base = sys.attributes?.magic?.base ?? 0;
    if (base <= 0) { ui.notifications.warn(`${actor.name} has no Magic to lose.`); return; }
    if ((sys.magicType ?? '') === 'Adept') return SR3EInitiation.loseAdeptPoint(actor);
    const wil = sys.attributes?.willpower?.base ?? 0;
    const geasa = Geasa.list(sys.geasa);
    const room = Geasa.canTake(geasa, wil, base);
    let result = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Lose a Magic point` },
      content: `<p style="font-size:12px">Magic ${base} → ${base - 1}. A geas lets ${esc(actor.name)} work as if the point were still there — chosen now or never for this point (MitS p.31, p.33). Geasa held ${geasa.length} of ${wil}.</p>
        <label style="display:block;margin:6px 0"><input type="checkbox" id="geas-take" ${room ? 'checked' : 'disabled'}/> Take a geas for this point${room ? '' : ' (not possible: at the Willpower limit, or Magic would reach 0)'}</label>
        <select id="geas-kind" style="width:100%">${Geasa.STANDARD.map(g => `<option value="${g.key}">${g.label}</option>`).join('')}</select>
        <input id="geas-note" placeholder="Details (the domain, the item, the condition…)" style="width:100%;margin-top:4px"/>
        <div id="geas-hint" style="font-size:11px;color:var(--sr-muted);margin-top:4px"></div>`,
      buttons: [
        { label: 'Lose the point', action: 'ok', default: true, callback: (_e, _b, d) => {
          const el = d.element;
          result = { take: !!el.querySelector('#geas-take')?.checked, kind: el.querySelector('#geas-kind')?.value, note: el.querySelector('#geas-note')?.value ?? '' };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_e, d) => {
        const sel = d.element.querySelector('#geas-kind'); const hint = d.element.querySelector('#geas-hint');
        const upd = () => { hint.textContent = Geasa.STANDARD.find(g => g.key === sel.value)?.hint ?? ''; };
        sel.addEventListener('change', upd); upd();
      },
    });
    if (!result) return;
    const update = { 'system.attributes.magic.base': base - 1 };
    let note = `Magic ${base} → ${base - 1}`;
    if (result.take && room && (base - 1) > 0) {
      update['system.geasa'] = [...geasa, Geasa.make(result.kind, result.note, 'loss')];
      note += `, took a ${Geasa.label(result.kind)} geas`;
    }
    await actor.update(update, { ledgerReason: undefined });
    ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<p>${esc(actor.name)}: ${esc(note)} (MitS p.33).</p>` });
  },

  /** The initiation dialog: one grade, its Karma, an ordeal, and one of the three options (MitS p.58). */
  async initiate(actor) {
    const sys = actor.system;
    if (!game.sr3e.SR3EActor.hasGoodKarma(actor)) { ui.notifications.warn(`${actor.name} carries no Good Karma (NPCs don't).`); return; }
    const base = sys.attributes?.magic?.base ?? 0;
    if (!Initiation.canInitiate(base)) { ui.notifications.warn(`${actor.name} isn't Awakened — only magicians, aspected magicians and adepts initiate (MitS p.57).`); return; }
    const kind = SR3EInitiation.kind(actor);
    const adept = kind === 'adept' || kind === 'magicianAdept';
    const grade = sys.initiateGrade ?? 0;
    const geasa = Geasa.list(sys.geasa);
    const known = sys.metamagic ?? [];
    const techniques = Initiation.available(known, kind);
    // Magician geasa, plus an adept's lost-point geasa on powers (voluntary and ordeal ones never come off).
    const shedable = [...geasa.filter(g => g.source !== 'ordeal'),
      ...(adept ? AdeptGeasa.list(sys.powerGeasa).filter(g => g.source === 'loss') : [])];
    const failures = sys.signatureFailures ?? 0;
    const opt = (v, l, dis = false) => `<option value="${v}" ${dis ? 'disabled' : ''}>${l}</option>`;
    let r = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Initiate to grade ${grade + 1}` },
      content: `<div style="display:grid;grid-template-columns:auto 1fr;gap:6px 10px;align-items:center;font-size:12px">
        <label>Initiating</label><select id="i-group">${opt(0, 'Alone (× 3)')}${opt(1, 'In a magical group (× 2)')}</select>
        <label>Ordeal</label><select id="i-ordeal">${opt('', 'None')}${Initiation.ORDEALS.map(o => opt(o.key, o.label)).join('')}</select>
        <label>Option</label><select id="i-option">${Initiation.optionsFor(kind).map(o => opt(o.key, o.label, (o.key === 'technique' && !techniques.length) || (o.key === 'geas' && !shedable.length))).join('')}</select>
        <label id="l-tech">Technique</label><select id="i-tech">${techniques.map(t => opt(t.key, `${t.label} (MitS p.${t.page})`)).join('')}</select>
        <label id="l-shed">Geas to shed</label><select id="i-shed">${shedable.map(g => opt(g.id, `${Geasa.label(g.kind)} ${esc(g.note)}`)).join('')}</select>
        <label id="l-sig">Signature test</label><select id="i-sig">${opt('', `Not rolled — TN ${Initiation.signatureTN(grade + 1, failures)}, 2+ successes, Karma dice only`)}${opt('ok', 'Altered (2+ successes)')}${opt('fail', 'Failed (+1 TN next time)')}</select>
        <label id="l-asc">Asceticism: lose 1</label><select id="i-asc">${PHYS.map(a => opt(a, a)).join('')}</select>
        <label id="l-gk">Ordeal geas</label><select id="i-gk">${Geasa.STANDARD.filter(g => adept ? !g.shamanOnly : !g.adeptOnly).map(g => opt(g.key, g.label)).join('')}</select>
        <label>Note</label><input id="i-note" placeholder="Group name, the deed…"/>
      </div>
      <div id="i-hint" style="font-size:11px;color:var(--sr-muted);margin:8px 0"></div>
      <div id="i-cost" style="font-size:13px;font-weight:600"></div>
      ${kind === 'magicianAdept' ? '<div style="font-size:11px;color:var(--sr-muted);margin-top:4px">A magician adept takes a Power Point OR a technique (any one), not both (MitS p.24). Magic rises either way.</div>' : ''}
      <div style="font-size:11px;color:var(--sr-muted);margin-top:6px">The GM decides when a character can initiate (MitS p.58). Learning a technique needs its own test and time (pp.69-70) — played at the table; this records the result.</div>`,
      buttons: [
        { label: 'Initiate', action: 'ok', default: true, callback: (_e, _b, d) => {
          const el = d.element; const g = id => el.querySelector(id)?.value;
          r = { group: g('#i-group') === '1', ordeal: g('#i-ordeal'), option: g('#i-option'), tech: g('#i-tech'), shed: g('#i-shed'),
                sig: g('#i-sig'), asc: g('#i-asc'), gk: g('#i-gk'), note: g('#i-note') };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_e, d) => {
        const el = d.element; const q = id => el.querySelector(id);
        const show = (id, on) => { const row = q(id); if (row) row.style.display = on ? '' : 'none'; const lab = q(id.replace('#i-', '#l-').replace('tech', 'tech')); };
        const refresh = () => {
          const opt = q('#i-option').value, ord = q('#i-ordeal').value, grp = q('#i-group').value === '1';
          const vis = (sel, labSel, on) => { [q(sel), q(labSel)].forEach(x => { if (x) x.style.display = on ? '' : 'none'; }); };
          vis('#i-tech', '#l-tech', opt === 'technique'); vis('#i-shed', '#l-shed', opt === 'geas'); vis('#i-sig', '#l-sig', opt === 'signature');
          vis('#i-asc', '#l-asc', ord === 'asceticism'); vis('#i-gk', '#l-gk', ord === 'geas' && opt !== 'geas');
          q('#i-hint').textContent = ord ? (Initiation.ordeal(ord)?.hint ?? '') : '';
          const p = Initiation.plan({ grade, magicBase: base, karma: sys.karma ?? 0, option: opt, group: grp, ordeal: !!ord, ordealKey: ord });
          q('#i-cost').innerHTML = `Cost ${p.cost} Good Karma (have ${p.karma} → ${p.afterKarma})${p.short ? ' <span style="color:var(--sr-red)">⚠ not enough Karma — allowed, you are warned</span>' : ''}`;
        };
        el.querySelectorAll('select').forEach(s => s.addEventListener('change', refresh)); refresh();
      },
    });
    if (!r) return;
    await SR3EInitiation.apply(actor, r);
  },

  /** Write one confirmed initiation. Everything touched is put back by the ledger's ↺. */
  async apply(actor, r) {
    const sys = actor.system;
    const base = sys.attributes?.magic?.base ?? 0;
    const grade = sys.initiateGrade ?? 0;
    const ordeal = !!r.ordeal;
    const plan = Initiation.plan({ grade, magicBase: base, karma: sys.karma ?? 0, option: r.option, group: r.group, ordeal, ordealKey: r.ordeal });
    const wil = sys.attributes?.willpower?.base ?? 0;
    let geasa = Geasa.list(sys.geasa);
    const was = {
      'system.karma': sys.karma ?? 0, 'system.initiateGrade': grade, 'system.attributes.magic.base': base,
      'system.geasa': geasa, 'system.metamagic': sys.metamagic ?? [], 'system.initiationLog': sys.initiationLog ?? [],
      'system.signatureFailures': sys.signatureFailures ?? 0,
      'system.powerGeasa': sys.powerGeasa ?? [], 'system.powerPointsForgone': sys.powerPointsForgone ?? 0,
    };
    const kind = SR3EInitiation.kind(actor);
    const adept = kind === 'adept' || kind === 'magicianAdept';
    const update = { 'system.karma': plan.afterKarma, 'system.initiateGrade': plan.grade, 'system.attributes.magic.base': plan.magic };
    const notes = [];
    if (plan.short) notes.push('Karma short — GM\'s call');
    if (r.option === 'technique' && r.tech) {
      update['system.metamagic'] = [...(sys.metamagic ?? []), { key: r.tech, grade: plan.grade, via: 'initiation' }];
      notes.push(`learned ${Initiation.technique(r.tech)?.label}`);
    }
    const forgone = Initiation.powerPointsForgone(kind, r.option);
    if (forgone) {
      update['system.powerPointsForgone'] = (sys.powerPointsForgone ?? 0) + forgone;
      notes.push('no Power Point (magician adept)');
    }
    if (r.option === 'powerPoint') notes.push('extra Power Point');
    if (r.option === 'signature') {
      if (r.sig === 'fail') { update['system.signatureFailures'] = (sys.signatureFailures ?? 0) + 1; notes.push('signature attempt failed'); }
      else if (r.sig === 'ok') notes.push('signature altered');
      else notes.push('signature test still to roll');
    }
    if (r.option === 'geas' && r.shed) {
      const out = Geasa.shed(geasa, r.shed);
      if (out) { geasa = out; update['system.geasa'] = out; notes.push('shed a geas'); }
      const onPowers = AdeptGeasa.shed(sys.powerGeasa, r.shed);
      if (onPowers) {
        // The powers keep the dead id (a missing record is no geas), so the ledger's ↺ puts it all back.
        update['system.powerGeasa'] = onPowers; notes.push('shed a geas');
      }
    }
    if (r.ordeal === 'asceticism' && PHYS.includes(r.asc)) {
      const cur = sys.attributes?.[r.asc]?.base ?? 1;
      if (cur > 1) {
        update[`system.attributes.${r.asc}.base`] = cur - 1; was[`system.attributes.${r.asc}.base`] = cur;
        notes.push(`asceticism: ${r.asc} ${cur} → ${cur - 1} (and its racial limit −1 — adjust by hand)`);
      } else ui.notifications.warn(`${r.asc} is already 1 — asceticism needs another Attribute (MitS p.60).`);
    }
    if (plan.geasOrdeal) {
      const e = Geasa.make(r.gk, r.note, 'ordeal');
      if (!AdeptGeasa.room(sys, wil)) ui.notifications.warn(`${actor.name} already holds geasa up to unaugmented Willpower (MitS p.33).`);
      // An adept's ordeal geas goes on the new Power Point, so on powers (MitS p.60); no discount.
      if (adept) {
        update['system.powerGeasa'] = [...(update['system.powerGeasa'] ?? AdeptGeasa.list(sys.powerGeasa)), e];
        notes.push(`ordeal geas: ${Geasa.label(r.gk)} — put it on the powers bought with the new Power Point (⛓)`);
      } else {
        geasa = [...geasa, e]; update['system.geasa'] = geasa; notes.push(`ordeal geas: ${Geasa.label(r.gk)}`);
      }
    }
    update['system.initiationLog'] = [...(sys.initiationLog ?? []), {
      grade: plan.grade, option: r.option, ordeal: r.ordeal ?? '', group: !!r.group, cost: plan.cost, note: [r.note, ...notes].filter(Boolean).join('; '),
    }];
    await actor.update(update, { ledgerReason: `Initiated to grade ${plan.grade} (MitS p.58)`, ledgerRevert: { actor: was } });
    ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }),
      content: `<p><strong>${esc(actor.name)}</strong> initiates to <strong>grade ${plan.grade}</strong> — ${plan.cost} Good Karma${notes.length ? ` (${esc(notes.join('; '))})` : ''}. Magic ${base} → ${plan.magic}.</p>` });
  },
};
