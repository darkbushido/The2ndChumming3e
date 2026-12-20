/**
 * The Edges & Flaws tab's markup · TODO 432. Pure — no Foundry — so the markup is unit-tested.
 * Class names are the sheet's own (`section-hdr`, `list-header`, `item-row`, `btn-sm`, `btn-add`); the wiring is `SR3EEdgesFlaws.wire`.
 * Inputs here carry NO `name`, so the actor sheet's submit never sees them: each writes its own item.
 */
import { EdgesFlaws, EDUCATION } from './edges-flaws.mjs';
import { CATEGORIES } from './edges-flaws-catalog.mjs';

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sign = n => (n > 0 ? `+${n}` : `${n}`);

export const EdgesFlawsView = {
  /** One Edge or Flaw, as a row. `row` from `EdgesFlaws.rows`; `gm`: may approve; `editable`: may change. */
  rowHtml(row, { gm = false, editable = true } = {}) {
    const e = row.entry;
    const dis = editable ? '' : ' disabled';
    const book = e ? `${e.book === 'cc' ? 'CC' : 'SRComp'} p.${e.page}` : 'custom';
    const how = !e ? '<span title="A custom Edge or Flaw has no automatic effect" style="color:var(--sr-dim)">✎ custom</span>'
      : e.wired === 'wired'
        ? '<span title="The system applies this where it has the hook" style="color:var(--sr-green)">⚙ wired</span>'
        : `<span title="${esc(e.why)}" style="color:var(--sr-dim)">📝 sheet only</span>`;
    const target = e?.target
      ? `<input type="text" class="sr-ef-input" data-ef-field="target" value="${esc(row.target)}" placeholder="${e.target === 'attribute' ? 'body, strength…' : e.target === 'skill' ? 'skill' : 'what'}" style="width:96px"${dis}/>` : '';
    const sev = e?.hasSeverity
      ? `<select class="sr-ef-input" data-ef-field="condition"${dis}>${['', 'uncommon', 'common'].map(v => `<option value="${v}"${row.condition === v ? ' selected' : ''}>${v || 'condition…'}</option>`).join('')}</select>
         <select class="sr-ef-input" data-ef-field="severity"${dis}>${['', 'mild', 'moderate', 'severe'].map(v => `<option value="${v}"${row.severity === v ? ' selected' : ''}>${v || 'severity…'}</option>`).join('')}</select>` : '';
    const suggest = e?.hasSeverity ? EdgesFlaws.conditionValue(row.condition, row.severity) : null;
    const suggestNote = suggest !== null && suggest !== row.points
      ? `<span style="font-size:10px;color:var(--sr-amber)" title="The book's value for this condition and severity">⚠ book value ${suggest}</span>` : '';
    const active = e?.situational
      ? `<label title="${e.activeLabel ? 'Ticked when this session\'s point is spent; clear it for the next session' : 'The effect counts only while this is ticked: the symptoms, the home turf, the trigger'}" style="font-size:11px"><input type="checkbox" class="sr-ef-input" data-ef-field="active"${row.active ? ' checked' : ''}${dis}/> ${esc(e.activeLabel ?? 'Active')}</label>` : '';
    const daredevil = e?.effects?.some(d => d.k === 'daredevil') && !row.active
      ? `<button type="button" class="btn-sm" data-ef-act="daredevil" title="Spend the extra Karma Pool point for a heroic risk: once a session, never burned (SRComp p.29)">🎲 Use the point</button>` : '';
    const itch = e?.effects?.some(d => d.fromLevel)
      ? `<button type="button" class="btn-sm" data-ef-act="jackItch" title="Work out the itch from the minutes jacked in (SRComp p.29)">🧠 Itch${row.level ? ` +${row.level}` : ''}</button>` : '';
    const approve = `<label title="The GM approves every Edge and Flaw (SRComp p.16)" style="font-size:11px"><input type="checkbox" class="sr-ef-input" data-ef-field="gmApproved"${row.approved ? ' checked' : ''}${gm && editable ? '' : ' disabled'}/> ✔ GM</label>`;
    const buyOff = row.points < 0
      ? `<button type="button" class="btn-sm" data-ef-act="buyOff" title="Eliminate this Flaw: ${EdgesFlaws.buyOffCost(row.points)} Good Karma and what the GM requires (SRComp p.16)">🪙 Buy off (${EdgesFlaws.buyOffCost(row.points)})</button>` : '';
    return `<div class="item-row sr-ef-row" data-item-id="${esc(row.id)}" data-key="${esc(row.key)}" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:3px 0;border-bottom:1px solid var(--sr-border)">
      <span class="item-name" style="flex:1 1 150px;min-width:130px"><strong>${esc(row.name)}</strong>
        <span style="font-size:10px;color:var(--sr-muted)"> ${esc(CATEGORIES[row.category] ?? row.category)} · ${esc(book)}${row.origin === 'play' ? ' · gained in play' : ''}</span></span>
      <input type="number" class="sr-ef-input" data-ef-field="points" value="${row.points}" step="1" style="width:46px" title="Point value (signed: Edge +, Flaw −)"${dis}/>
      ${target}${sev}${suggestNote}${active}${approve}
      <span style="font-size:10px">${how}</span>
      ${editable ? `${daredevil}${itch}${buyOff}<button type="button" class="btn-sm" data-ef-act="open" title="Open the entry">✎</button>
      <button type="button" class="btn-sm" data-ef-act="delete" title="Remove it (nothing refunded)">🗑</button>` : ''}
    </div>`;
  },

  /** A section of rows (Edges or Flaws), ordered by the book's category. */
  sectionHtml(title, rows, opts) {
    const order = Object.keys(CATEGORIES);
    const sorted = [...rows].sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category) || a.name.localeCompare(b.name));
    return `<h4 style="margin:8px 0 2px">${esc(title)}</h4>
      ${sorted.length ? sorted.map(r => EdgesFlawsView.rowHtml(r, opts)).join('') : `<p class="empty-list">None.</p>`}`;
  },

  /** The attribute lines Edges and Infirm change (limit, maximum) — only those that differ from the racial table. */
  limitsHtml(limits) {
    const lines = (limits ?? []).filter(l => l.notes?.length);
    if (!lines.length) return '';
    return `<div style="font-size:11px;color:var(--sr-muted);margin:4px 0">${lines.map(l =>
      `<div><strong>${esc(l.label)}</strong>: limit ${l.limit}, maximum ${l.max}${l.creationCeiling > l.limit ? `, ${l.creationCeiling} at creation` : ''} — ${esc(l.notes.join('; '))}</div>`).join('')}</div>`;
  },

  /**
   * The whole tab. `data`: `{ rows, balance, checks, mode, gm, editable, limits, notes }`.
   * `rows` from `EdgesFlaws.rows`, `balance` from `EdgesFlaws.balance`, `checks` from `EdgesFlaws.checks`.
   */
  tabHtml(data) {
    const { rows = [], balance, checks = [], mode = 'priority', gm = false, editable = true, limits = [], active = false } = data;
    const opts = { gm, editable };
    const warn = [...(balance?.warnings ?? []), ...checks];
    const edu = rows.filter(r => EDUCATION.includes(r.key)).length;
    return `<div class="tab ${active ? 'active' : ''}" data-tab="edges" style="overflow-y:auto">
      <h3 class="section-hdr">⚖ Edges &amp; Flaws</h3>
      <div class="sr-ef-balance" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
        <strong>${esc(EdgesFlaws.balanceLine(balance))}</strong>
        <label style="font-size:11px" title="How the character was built (SRComp p.16): the standard priority system needs Edges and Flaws to sum to zero; Build Points may gain or spend up to 6">Built with
          <select class="sr-ef-input" data-ef-mode${editable ? '' : ' disabled'}>
            <option value="priority"${mode === 'priority' ? ' selected' : ''}>Priority system</option>
            <option value="build"${mode === 'build' ? ' selected' : ''}>Build Points</option>
          </select></label>
        ${edu > 1 ? `<span style="font-size:11px;color:var(--sr-muted)">${edu} education entries</span>` : ''}
      </div>
      ${warn.length ? `<div class="sr-ef-warnings" style="font-size:11px;color:var(--sr-amber);margin:4px 0">${warn.map(w => `<div>⚠ ${esc(w)}</div>`).join('')}</div>` : ''}
      ${EdgesFlawsView.limitsHtml(limits)}
      ${EdgesFlawsView.sectionHtml('Edges', rows.filter(r => r.points > 0), opts)}
      ${EdgesFlawsView.sectionHtml('Flaws', rows.filter(r => r.points <= 0), opts)}
      ${editable ? `<div class="sr-ef-drop" style="margin-top:8px;padding:6px;border:1px dashed var(--sr-border-hi);border-radius:var(--r);text-align:center;font-size:11px;color:var(--sr-muted)"
           title="Drag an Edge or Flaw from the Shadowrun Companion compendium here">
        <button type="button" class="btn-add" data-ef-act="add" title="Choose from every Edge and Flaw in the default books">+ Add an Edge or Flaw…</button>
        <button type="button" class="btn-add" data-ef-act="addCustom" title="Design your own (SRComp p.16): a name and a value; no automatic effect">+ Custom…</button>
        <div>…or drop one here from the compendium (it counts as taken at character creation; use Add and tick "gained in play" for one gained later).</div></div>` : ''}
      <details style="margin-top:8px;font-size:11px;color:var(--sr-muted)"><summary>Rules (SRComp pp.15-16) and the other books</summary>
        <ul>
          <li>Edges are positive, Flaws negative. With the priority system a character's Edges and Flaws add up to zero, at most five Edges and five Flaws (ten in all). With Build Points the GM may allow up to 6 to be gained or spent.</li>
          <li>The GM has the final say and approves every one. Bonuses cannot raise an Attribute or skill past the usual limits except where noted; target numbers never fall below 2. Edges and Flaws cannot be combined where the book says so.</li>
          <li>Added in play, they should come from roleplaying, and never through a bonus to skills or Attributes just because a Flaw was taken.</li>
          <li>Eliminating a Flaw takes Good Karma equal to 10 × its points, whatever roleplaying the GM sets, and sometimes money or surgery.</li>
          ${(EdgesFlaws.OTHER_BOOK_RULES ?? []).map(t => `<li>${esc(t)}</li>`).join('')}
        </ul></details>
    </div>`;
  },
};
