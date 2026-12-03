/**
 * The web gear designer's 💻 Deck and 📀 Program tabs · TODO 322 / 323. Pure markup and DOM wiring — no Foundry — copied
 * to the page's `lib/` by tools/build-designer.mjs. Every figure is `data/deck-design.mjs`'s, the same as the Foundry
 * window's; the link carries only the choices (`GearDesign.normaliseDeck` / `normaliseProgram`).
 */
import { DeckDesign, ProgramDesign, UTILITIES, AGENT_SKILLS, MAINFRAME_MOD } from './deck-design.mjs';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const yen = n => `¥${Number(n || 0).toLocaleString('en-US')}`;
const GRID = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px 12px;margin:8px 0';
const warn = ws => ws.map(w => `<div class="vd-warn" style="color:var(--sr-amber)">⚠ ${esc(w)}</div>`).join('');

export const DeckDesignerView = {
  /** `state`: `{ design: { name, deck }, finish: () => html }`. */
  deckHtml(state) {
    const d = state.design.deck;
    const e = DeckDesign.evaluate(d);
    const num = (id, label, v, extra = '') => `<label class="vd-field" style="display:flex;flex-direction:column;gap:2px;font-size:12px">${label} <input type="number" data-k="${id}" value="${v}" ${extra}/></label>`;
    return `<div class="dd-web" style="display:block;padding:12px 16px"><h3 style="margin:0 0 8px">💻 Cyberdeck — Matrix Defragged (MDF p.13, p.33)</h3>
      <div style="${GRID}"><label class="vd-field" style="display:flex;flex-direction:column;gap:2px;font-size:12px">Name <input type="text" class="dd-name" value="${esc(state.design.name)}"/></label>
      ${num('mpcp', 'MPCP', d.mpcp, 'min="1"')}${num('firewall', `Firewall (≤ ${DeckDesign.maxFirewall(e.mpcp)})`, d.firewall, 'min="0"')}
      ${num('response', `Response (≤ ${DeckDesign.maxResponse(e.mpcp)})`, d.response, 'min="0" max="3"')}
      ${num('memory', `Memory Mp (base ${DeckDesign.baseMemory(e.mpcp)}, ≤ ${DeckDesign.baseMemory(e.mpcp) * 2})`, d.memory, 'min="0" step="100"')}
      ${num('extraMemoryCost', 'Extra memory ¥ (the GM sets it)', d.extraMemoryCost, 'min="0"')}</div>
      <table class="vd-table" style="margin:8px 0;min-width:320px">${e.parts.map(p => `<tr><td>${esc(p.part)}</td><td>${p.mp ? `${p.mp} Mp` : ''}</td><td>${yen(p.cost)}</td></tr>`).join('')}
        <tr><th>Total</th><td></td><th>${yen(e.cost)}</th></tr></table>
      <p class="vd-note">Slots ${e.utilitySlots} · Personas ${e.personaStorage} · Transfer ${e.dataTransferRate} Mp/turn · Response +${e.reactionBonus} Reaction, +${e.initiativeDice}d6 (VR-Hot) · Street Index ${e.streetIndex}</p>
      ${warn(e.warnings)}
      <div class="vd-finish">${state.finish()}</div></div>`;
  },

  programHtml(state) {
    const p = state.design.program;
    const u = UTILITIES.find(x => x.name === p.utility) ?? UTILITIES[0];
    const ev = ProgramDesign.evaluate({ ...p, multiplier: u.multiplier, utilities: p.utilities.map(n => UTILITIES.find(x => x.name === n)).filter(Boolean) });
    const isAgent = p.kind === 'agent';
    return `<div class="dd-web" style="display:block;padding:12px 16px"><h3 style="margin:0 0 8px">📀 Program — Matrix Defragged (MDF p.33, p.37)</h3>
      <div style="${GRID}"><label class="vd-field" style="display:flex;flex-direction:column;gap:2px;font-size:12px">Kind <select data-k="kind"><option value="utility"${isAgent ? '' : ' selected'}>Utility</option><option value="agent"${isAgent ? ' selected' : ''}>Agent</option></select></label>
      ${isAgent ? '' : `<label class="vd-field" style="display:flex;flex-direction:column;gap:2px;font-size:12px">Utility <select data-k="utility">${UTILITIES.map(x => `<option${x.name === p.utility ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>`}
      <label class="vd-field" style="display:flex;flex-direction:column;gap:2px;font-size:12px">Rating <input type="number" data-k="rating" value="${p.rating}" min="1"/></label></div>
      ${isAgent ? `<fieldset style="margin:8px 0"><legend>Add-ons</legend>${AGENT_SKILLS.map(s => `<label><input type="checkbox" data-skill="${esc(s)}"${p.skills.includes(s) ? ' checked' : ''}/> ${esc(s)} +1</label>`).join(' ')}
          <br>${UTILITIES.filter(x => x.name !== 'Passcode').map(x => `<label><input type="checkbox" data-util="${esc(x.name)}"${p.utilities.includes(x.name) ? ' checked' : ''}/> ${esc(x.name)} +${x.multiplier}</label>`).join(' ')}</fieldset>`
        : `<fieldset style="margin:8px 0"><legend>Modifiers — borrowed from the Matrix sourcebook, pp.78-79</legend>
          <label class="vd-field" style="display:flex;flex-direction:column;gap:2px;font-size:12px">Plan successes <input type="number" data-k="planSuccesses" value="${p.planSuccesses}" min="0"/></label>
          <label><input type="checkbox" data-b="noPlan"${p.noPlan ? ' checked' : ''}/> No plan (+2)</label>
          <label><input type="checkbox" data-b="doubleMemory"${p.doubleMemory ? ' checked' : ''}/> Twice the memory (−2)</label>
          <label class="vd-field" style="display:flex;flex-direction:column;gap:2px;font-size:12px">Mainframe <select data-k="mainframe">${Object.keys(MAINFRAME_MOD).map(k => `<option value="${k}"${k === p.mainframe ? ' selected' : ''}>${k}</option>`).join('')}</select></label></fieldset>`}
      <p><strong>${ev.sizeMp} Mp</strong> (${ev.rating}² × ${ev.multiplier}) · ${yen(ev.cost)} · Availability ${esc(ev.availability)} · Street Index ${ev.streetIndex}</p>
      <p>Programming vs <strong>TN ${ev.tn}</strong> · base <strong>${ev.baseDays} days</strong> ÷ successes — ${[1, 2, 3, 4, 5, 6].map(s => `${s}: ${ProgramDesign.days(ev.baseDays, s)} d`).join(' · ')}</p>
      ${warn(ev.warnings)}
      <div class="vd-finish">${state.finish()}</div></div>`;
  },

  /** Wire the inputs: each change writes the choice into `state.design` and calls `render()`. */
  wire(el, state, { render }) {
    const target = state.design.kind === 'deck' ? state.design.deck : state.design.program;
    el.querySelector('.dd-name')?.addEventListener('change', e => { state.design.name = e.target.value; render(); });
    el.querySelectorAll('[data-k]').forEach(i => i.addEventListener('change', () => {
      const k = i.dataset.k;
      target[k] = i.type === 'number' ? (parseInt(i.value, 10) || 0) : i.value;
      if (k === 'mpcp') target.memory = DeckDesign.baseMemory(Math.max(1, target.mpcp));
      render();
    }));
    el.querySelectorAll('[data-b]').forEach(i => i.addEventListener('change', () => { target[i.dataset.b] = i.checked; render(); }));
    const toggle = (attr, list) => el.querySelectorAll(`[data-${attr}]`).forEach(i => i.addEventListener('change', () => {
      const v = i.dataset[attr];
      target[list] = i.checked ? [...new Set([...target[list], v])] : target[list].filter(x => x !== v);
      render();
    }));
    toggle('skill', 'skills');
    toggle('util', 'utilities');
  },
};
