/**
 * 💻 Deck designer (TODO 322) and 📀 programming calculator (TODO 323) — Matrix Defragged. Rules: `data/deck-design.mjs`.
 *
 * The maintainer's rulings (2026-11-24):
 *  - Defragged first; the deck designer is a configurator (MDF p.13 limits, p.33 prices) — warn, never refuse.
 *  - The price is SHOWN; the card offers the GM ✅ Charge & create (one `actor.update` with a `ledgerReason`, then the
 *    item) or 🎁 Create free. Nothing is written until the GM clicks.
 *  - The calculator does utilities and agents, ROLLS through `rollThen` (💥 explosions are clicks) and posts a card whose
 *    📀 Create program is the GM's.
 *  - Opened from the Matrix tab (prefilled from the decker), the Actors directory header and the "SR3E Deck Designer" macro.
 */
import { DeckDesign, ProgramDesign, UTILITIES, AGENT_SKILLS, MAINFRAME_MOD } from './data/deck-design.mjs';
import { actorRef, actorFrom } from './data/actor-ref.mjs';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const yen = n => `¥${Number(n || 0).toLocaleString('en-US')}`;
const payloadAttr = o => JSON.stringify(o).replace(/'/g, '&#39;');
const num = (el, sel, d = 0) => { const v = parseInt(el.querySelector(sel)?.value, 10); return Number.isFinite(v) ? v : d; };

/** Live, owned characters and NPCs — the "for whom" list (TODO 260: token actors by ref). */
function owners(actor) {
  const list = game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a) && (a.isOwner || game.user.isGM));
  return list.map(a => `<option value="${esc(actorRef(a))}"${actor && actorRef(actor) === actorRef(a) ? ' selected' : ''}>${esc(a.name)}</option>`).join('');
}

/** The decker's Programming rating (MDF p.11: defaults to Computer) and equipped deck's MPCP. */
export function deckerFigures(actor) {
  if (!actor) return { skill: null, mpcp: null };
  const skill = actor.items.find(i => i.type === 'skill' && /^programming$/i.test(i.name))
    ?? actor.items.find(i => i.type === 'skill' && /^computer$/i.test(i.name));
  const deck = actor.items.get(actor.system?.equippedCyberdeck ?? '');
  return { skill: skill ? (skill.system?.rating ?? 0) : null, skillName: skill?.name ?? '', mpcp: deck ? (deck.system?.attributes?.mpcp?.value ?? null) : null };
}

export const SR3EDeckDesigner = {
  /* ── 💻 Deck designer ─────────────────────────────────────────────────────────────── */
  /** `preset`: choices to start from — a design imported from the web designer (`{ name, mpcp, firewall, response, memory, extraMemoryCost }`). */
  async openDeck(actor = null, preset = {}) {
    let result = null;
    const ps = { name: 'Custom cyberdeck', mpcp: 4, firewall: 2, response: 1, extraMemoryCost: 0, ...preset };
    const content = `<div class="sr3e-deck-designer">
      <p style="font-size:11px;color:var(--sr-muted)">Matrix Defragged: a deck is priced from its parts (MDF p.33) within MDF p.13's limits. Over a limit is a warning — the GM decides.</p>
      <div class="form-group"><label>Name</label><input type="text" id="dd-name" value="${esc(ps.name)}"/></div>
      <div class="form-group"><label>For</label><select id="dd-owner"><option value="">— no one (show the price only) —</option>${owners(actor)}</select></div>
      <div class="form-group"><label>MPCP</label><input type="number" id="dd-mpcp" value="${ps.mpcp}" min="1" max="14"/></div>
      <div class="form-group"><label>Firewall</label><input type="number" id="dd-firewall" value="${ps.firewall}" min="0"/></div>
      <div class="form-group"><label>Response</label><input type="number" id="dd-response" value="${ps.response}" min="0" max="3"/></div>
      <div class="form-group"><label>Memory (Mp)</label><input type="number" id="dd-memory" value="${ps.memory ?? DeckDesign.baseMemory(ps.mpcp)}" min="0" step="100"/></div>
      <div class="form-group"><label>Extra memory price (¥)</label><input type="number" id="dd-extra" value="${ps.extraMemoryCost}" min="0" title="MDF p.13 allows up to twice the base memory but gives no price — the GM sets one."/></div>
      <div class="dd-out"></div>
    </div>`;
    const read = el => ({ name: el.querySelector('#dd-name')?.value?.trim() || 'Custom cyberdeck', owner: el.querySelector('#dd-owner')?.value ?? '',
      mpcp: num(el, '#dd-mpcp', 1), firewall: num(el, '#dd-firewall'), response: num(el, '#dd-response'),
      memory: num(el, '#dd-memory'), extraMemoryCost: num(el, '#dd-extra') });
    const show = el => {
      const e = DeckDesign.evaluate(read(el));
      el.querySelector('.dd-out').innerHTML = SR3EDeckDesigner.deckSummary(e);
    };
    const wireDeckDialog = (_app, el) => {
      const mp = el.querySelector('#dd-mpcp');
      // A changed MPCP moves memory to the new base, unless the GM already typed a figure of their own.
      let lastBase = DeckDesign.baseMemory(num(el, '#dd-mpcp', 1));
      mp?.addEventListener('input', () => {
        const mem = el.querySelector('#dd-memory');
        if (mem && num(el, '#dd-memory') === lastBase) mem.value = DeckDesign.baseMemory(num(el, '#dd-mpcp', 1));
        lastBase = DeckDesign.baseMemory(num(el, '#dd-mpcp', 1));
      });
      el.querySelectorAll('input, select').forEach(i => {
        i.addEventListener('input', () => show(el));
        i.addEventListener('keydown', ev => { if (ev.key === 'Enter') ev.preventDefault(); });
      });
      show(el);
    };
    await foundry.applications.api.DialogV2.wait({
      window: { title: '💻 Deck Designer (Matrix Defragged)' },
      position: { width: 520 },
      content,
      buttons: [
        { label: 'Post to chat', action: 'post', default: true, callback: (_e, _b, dialog) => { result = read(dialog.element); } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_event, dialog) => wireDeckDialog(dialog, dialog.element),
    });
    if (!result) return null;
    return SR3EDeckDesigner.postDeckCard(result);
  },

  deckSummary(e) {
    const rows = e.parts.filter(p => p.cost || p.mp).map(p => `<tr><td>${esc(p.part)}</td><td>${p.mp ? `${p.mp} Mp` : ''}</td><td style="text-align:right">${yen(p.cost)}</td></tr>`).join('');
    return `<table class="sr3e-dd-table" style="width:100%;font-size:12px">${rows}
        <tr><th>Total</th><td></td><th style="text-align:right">${yen(e.cost)}</th></tr></table>
      <div style="font-size:11px">Slots ${e.utilitySlots} · Memory ${e.memory} Mp · Personas ${e.personaStorage} · Transfer ${e.dataTransferRate} Mp/turn ·
        Response +${e.reactionBonus} Reaction, +${e.initiativeDice}d6 (VR-Hot) · Street Index ${e.streetIndex}${e.availability ? ` · Availability ${esc(e.availability)}` : ''} (MDF p.13, p.33)</div>
      ${e.warnings.map(w => `<div style="color:var(--sr-amber);font-size:11px">⚠ ${esc(w)}</div>`).join('')}`;
  },

  async postDeckCard(d) {
    const e = DeckDesign.evaluate(d);
    const owner = d.owner ? actorFrom(d.owner) : null;
    const pl = { actorId: d.owner || null, name: d.name, design: { mpcp: e.mpcp, firewall: e.firewall, response: e.response, memory: e.memory, extraMemoryCost: d.extraMemoryCost ?? 0 } };
    const buttons = owner ? `<div class="sr-soak-action">
        <button class="sr3e-deck-create-btn" data-charge="1" data-payload='${payloadAttr(pl)}'>✅ Charge ${yen(e.cost)} &amp; create</button>
        <button class="sr3e-deck-create-btn" data-charge="0" data-payload='${payloadAttr(pl)}'>🎁 Create free</button></div>
      <div class="sr-roll-meta" style="color:var(--sr-muted);font-size:11px">The GM approves: nothing is charged or created until one is pressed.</div>` : '';
    return ChatMessage.create({
      content: `<div class="sr-roll-card"><div class="sr-roll-header">💻 Deck design — ${esc(d.name)}${owner ? ` for ${esc(owner.name)}` : ''}</div>
        ${SR3EDeckDesigner.deckSummary(e)}${buttons}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  },

  /** ✅ / 🎁 on the card — the GM's (gated in sr3e.js). Recomputes from the design, never trusts a price in the payload. */
  async createDeck(pl, { charge = false } = {}) {
    const actor = actorFrom(pl?.actorId);
    if (!actor) { ui.notifications.warn('Deck designer: that character is gone.'); return false; }
    const e = DeckDesign.evaluate(pl.design ?? {});
    if (charge) {
      const have = Number(actor.system?.nuyen) || 0;
      if (have < e.cost) ui.notifications.warn(`${actor.name} has ${yen(have)} — short of ${yen(e.cost)}; nuyen stops at 0.`);
      await actor.update({ 'system.nuyen': Math.max(0, have - e.cost) }, { ledgerReason: `Built ${pl.name}` });
    }
    await actor.createEmbeddedDocuments('Item', [{ name: pl.name, type: 'cyberdeck',
      img: 'systems/The2ndChumming3e/styles/icons/matrix/friendly/cyberdeck.svg', system: DeckDesign.itemSystem(e) }]);
    ChatMessage.create({ content: `<div class="sr-roll-card">💻 <strong>${esc(pl.name)}</strong> added to ${esc(actor.name)}${charge ? ` — ${yen(e.cost)} charged` : ' (free)'}.</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER });
    return true;
  },

  /* ── 📀 Programming calculator ────────────────────────────────────────────────────── */
  /** `preset`: a program design imported from the web designer (`GearDesign.normaliseProgram`'s shape). */
  async openProgram(actor = null, preset = {}) {
    const fig = deckerFigures(actor);
    const ps = { kind: 'utility', utility: UTILITIES[0].name, rating: 4, skills: [], utilities: [], planSuccesses: 0, noPlan: false, doubleMemory: false, mainframe: 'none', ...preset };
    let result = null;
    const utilOpts = UTILITIES.map((u, i) => `<option value="${i}"${u.name === ps.utility ? ' selected' : ''}>${esc(u.name)} (×${u.multiplier})</option>`).join('');
    const content = `<div class="sr3e-program-calc">
      <div class="form-group"><label>Programmer</label><select id="pc-owner"><option value="">— no one (numbers only) —</option>${owners(actor)}</select></div>
      <div class="form-group"><label>Kind</label><select id="pc-kind"><option value="utility">Utility (MDF p.33)</option><option value="agent"${ps.kind === 'agent' ? ' selected' : ''}>Agent (MDF p.37)</option></select></div>
      <div class="form-group pc-util"><label>Utility</label><select id="pc-util">${utilOpts}</select></div>
      <div class="form-group"><label>Rating</label><input type="number" id="pc-rating" value="${ps.rating}" min="1"/></div>
      <div class="form-group"><label>Programming dice</label><input type="number" id="pc-dice" value="${fig.skill ?? 0}" min="0"
        title="${fig.skillName ? `${esc(fig.skillName)} ${fig.skill}` : 'No Programming or Computer skill found'} — MDF p.11: Programming defaults to Computer. Add a suite's complementary dice here (Matrix p.78)."/></div>
      <fieldset class="pc-util"><legend>Modifiers — borrowed from the Matrix sourcebook, pp.78-79</legend>
        <div class="form-group"><label>Plan successes</label><input type="number" id="pc-plan" value="${ps.planSuccesses}" min="0"/></div>
        <label><input type="checkbox" id="pc-noplan"${ps.noPlan ? ' checked' : ''}/> No program plan (+2)</label>
        <label><input type="checkbox" id="pc-mem"${ps.doubleMemory ? ' checked' : ''}/> Twice the required memory (−2)</label>
        <div class="form-group"><label>Mainframe</label><select id="pc-main">${Object.keys(MAINFRAME_MOD).map(k => `<option value="${k}"${k === ps.mainframe ? ' selected' : ''}>${k === 'none' ? 'none' : `${k} host (${MAINFRAME_MOD[k]})`}</option>`).join('')}</select></div>
      </fieldset>
      <fieldset class="pc-agent" hidden><legend>Agent add-ons (MDF p.37)</legend>
        <div>${AGENT_SKILLS.map(s => `<label style="display:inline-block;width:32%"><input type="checkbox" class="pc-skill" value="${esc(s)}"${ps.skills.includes(s) ? ' checked' : ''}/> ${esc(s)} +1</label>`).join('')}</div>
        <select id="pc-agent-utils" multiple size="5" style="width:100%">${UTILITIES.filter(u => u.name !== 'Passcode').map(u => `<option value="${esc(u.name)}"${ps.utilities.includes(u.name) ? ' selected' : ''}>${esc(u.name)} +${u.multiplier}</option>`).join('')}</select>
      </fieldset>
      <div class="pc-out"></div>
    </div>`;
    const read = el => {
      const kind = el.querySelector('#pc-kind')?.value ?? 'utility';
      const u = UTILITIES[num(el, '#pc-util')] ?? UTILITIES[0];
      const ownerRef = el.querySelector('#pc-owner')?.value ?? '';
      const who = ownerRef ? actorFrom(ownerRef) : null;
      const f = who ? deckerFigures(who) : fig;
      return { kind, ownerRef, utility: u.name, multiplier: u.multiplier, rating: num(el, '#pc-rating', 1), dice: num(el, '#pc-dice'),
        planSuccesses: num(el, '#pc-plan'), noPlan: !!el.querySelector('#pc-noplan')?.checked, doubleMemory: !!el.querySelector('#pc-mem')?.checked,
        mainframe: el.querySelector('#pc-main')?.value ?? 'none',
        skills: [...el.querySelectorAll('.pc-skill:checked')].map(c => c.value),
        utilities: [...(el.querySelector('#pc-agent-utils')?.selectedOptions ?? [])].map(o => UTILITIES.find(x => x.name === o.value)).filter(Boolean),
        skill: f.skill, deckMpcp: f.mpcp };
    };
    const show = el => {
      const p = read(el);
      el.querySelectorAll('.pc-util').forEach(n => { n.hidden = p.kind !== 'utility'; });
      el.querySelectorAll('.pc-agent').forEach(n => { n.hidden = p.kind !== 'agent'; });
      el.querySelector('.pc-out').innerHTML = SR3EDeckDesigner.programSummary(ProgramDesign.evaluate(p), p.dice);
    };
    const wireProgramDialog = (_app, el) => {
      el.querySelectorAll('input, select').forEach(i => {
        i.addEventListener('input', () => show(el));
        i.addEventListener('change', () => show(el));
        i.addEventListener('keydown', ev => { if (ev.key === 'Enter') ev.preventDefault(); });
      });
      el.querySelector('#pc-owner')?.addEventListener('change', () => {
        const who = actorFrom(el.querySelector('#pc-owner').value);
        const f = deckerFigures(who);
        if (f.skill != null) el.querySelector('#pc-dice').value = f.skill;
        show(el);
      });
      show(el);
    };
    await foundry.applications.api.DialogV2.wait({
      window: { title: '📀 Programming Calculator (Matrix Defragged)' },
      position: { width: 560 },
      content,
      buttons: [
        { label: '🎲 Roll Programming', action: 'roll', default: true, callback: (_e, _b, dialog) => { result = { ...read(dialog.element), roll: true }; } },
        { label: 'Post numbers', action: 'post', callback: (_e, _b, dialog) => { result = { ...read(dialog.element), roll: false }; } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_event, dialog) => wireProgramDialog(dialog, dialog.element),
    });
    if (!result) return null;
    const ev = ProgramDesign.evaluate(result);
    const programName = result.kind === 'agent' ? `Agent ${ev.rating}` : `${result.utility} ${ev.rating}`;
    const ctx = { ownerRef: result.ownerRef || null, kind: ev.kind, name: programName, utility: result.utility, rating: ev.rating,
      multiplier: ev.multiplier, sizeMp: ev.sizeMp, tn: ev.tn, baseDays: ev.baseDays };
    const who = result.ownerRef ? actorFrom(result.ownerRef) : null;
    if (!result.roll || !who) {
      if (result.roll) ui.notifications.info('Programming calculator: no programmer picked — posting the numbers only.');
      return SR3EDeckDesigner.postProgramCard(ctx, null, ev);
    }
    if (result.dice < 1) { ui.notifications.warn('Programming calculator: no dice to roll.'); return SR3EDeckDesigner.postProgramCard(ctx, null, ev); }
    return game.sr3e.SR3EActor.rollThen(who, result.dice, ev.tn,
      { label: `📀 Programming — ${programName}`, followUp: { kind: 'programWritten', ctx } });
  },

  programSummary(ev, dice = null) {
    const times = [1, 2, 3, 4, 5, 6].map(s => `${s}: ${ProgramDesign.days(ev.baseDays, s)} d`).join(' · ');
    return `<div style="font-size:12px"><strong>${ev.sizeMp} Mp</strong> (${ev.rating}² × ${ev.multiplier}) · ${yen(ev.cost)}, Availability ${esc(ev.availability)}, Street Index ${ev.streetIndex} (MDF p.33)</div>
      <div style="font-size:12px">Programming${dice != null ? ` ${dice} dice` : ''} vs <strong>TN ${ev.tn}</strong>${ev.mods.length ? ` (rating ${ev.rating}; ${ev.mods.map(m => `${esc(m.label)} ${m.mod > 0 ? '+' : ''}${m.mod}`).join(', ')})` : ''} ·
        base time <strong>${ev.baseDays} days</strong> ÷ successes${ev.kind === 'agent' ? ' (MDF p.37)' : ' (Matrix p.79)'}</div>
      <div style="font-size:11px;color:var(--sr-muted)">Days by successes — ${times}</div>
      ${ev.warnings.map(w => `<div style="color:var(--sr-amber);font-size:11px">⚠ ${esc(w)}</div>`).join('')}`;
  },

  /** `rollThen`'s follow-up (`FOLLOW_UPS.programWritten`) — and the numbers-only card when `res` is null. */
  async programWritten(ctx, res) {
    return SR3EDeckDesigner.postProgramCard(ctx, res, null);
  },

  async postProgramCard(ctx, res, ev = null) {
    const who = ctx.ownerRef ? actorFrom(ctx.ownerRef) : null;
    const s = res?.successes ?? null;
    let outcome = '';
    if (res) {
      const days = ProgramDesign.days(ctx.baseDays, s);
      // The dice themselves (`diceResult`): with nothing to explode `rollThen` posts no wave card, so this card is the roll.
      const faces = (res.dice ?? []).map(d => `<span style="color:${d.success ? 'var(--sr-green)' : d.isOne ? 'var(--sr-red)' : 'var(--sr-muted)'}">${d.total ?? (d.faces ?? []).reduce((x, y) => x + y, 0)}</span>`).join(' ');
      if (faces) outcome += `<div class="sr-roll-meta">🎲 ${faces} vs TN ${ctx.tn}</div>`;
      outcome += days
        ? `<div class="sr-roll-result" style="color:var(--sr-green)">✅ ${s} success${s === 1 ? '' : 'es'} — written in <strong>${days} days</strong> (${ctx.baseDays} ÷ ${s}).</div>`
        : `<div class="sr-roll-result" style="color:var(--sr-red)">❌ No successes — the job fails. The Matrix sourcebook (p.79) has the GM roll 2D6 and divide the base time by it for the days lost; MDF says nothing. The GM decides.</div>`;
    }
    const btn = who && (!res || s >= 1)
      ? `<div class="sr-soak-action"><button class="sr3e-program-create-btn" data-payload='${payloadAttr({ actorId: ctx.ownerRef, ...ctx })}'>📀 Create ${esc(ctx.name)} on ${esc(who.name)}</button></div>
         <div class="sr-roll-meta" style="color:var(--sr-muted);font-size:11px">The GM creates it once the time has passed.</div>` : '';
    const body = ev ? SR3EDeckDesigner.programSummary(ev)
      : `<div style="font-size:12px">${ctx.sizeMp} Mp (${ctx.rating}² × ${ctx.multiplier}) · TN ${ctx.tn} · base ${ctx.baseDays} days</div>`;
    return ChatMessage.create({
      speaker: who ? ChatMessage.getSpeaker({ actor: who }) : undefined,
      content: `<div class="sr-roll-card"><div class="sr-roll-header">📀 Programming — ${esc(ctx.name)}${who ? ` (${esc(who.name)})` : ''}</div>${body}${outcome}${btn}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  },

  /** 📀 Create program — the GM's. The program item in the `sr3e-mdf-programs` shape. */
  async createProgram(pl) {
    const actor = actorFrom(pl?.actorId);
    if (!actor) { ui.notifications.warn('Programming: that character is gone.'); return false; }
    const ev = ProgramDesign.evaluate({ kind: pl.kind, rating: pl.rating, multiplier: pl.multiplier });
    await actor.createEmbeddedDocuments('Item', [{ name: pl.name, type: 'program', system: {
      bookPage: pl.kind === 'agent' ? 'matrix-defragged.37' : 'matrix-defragged.33', name: pl.utility ?? pl.name,
      type: pl.kind === 'agent' ? 'Agent' : 'Program', rating: ev.rating, currentRating: ev.rating,
      sizeMp: pl.kind === 'agent' ? DeckDesign.size(ev.rating, Number(pl.multiplier) || 1) : ev.sizeMp,
      multiplier: Number(pl.multiplier) || ev.multiplier } }]);
    ChatMessage.create({ content: `<div class="sr-roll-card">📀 <strong>${esc(pl.name)}</strong> added to ${esc(actor.name)}.</div>`, style: CONST.CHAT_MESSAGE_STYLES.OTHER });
    return true;
  },
};
