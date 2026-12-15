/**
 * Foci · SR3 pp.189-191 (TODO 369, part 1). The rules are `data/foci.mjs`; this is the sheet block, the dice prompt and
 * the refresh. ⚠ Offer, never apply: a focus's dice are asked for at the roll, never added by themselves, and nothing is
 * refused — a focus that is idle, over the Intelligence limit or the wrong spell is said so and left alone.
 */
import { Foci } from './data/foci.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const FLAG = 'The2ndChumming3e';

export const SR3EFoci = {
  /** Every focus the actor carries, read for the rules, with its item. */
  list(actor) {
    const out = [];
    for (const it of actor?.items ?? []) {
      const rating = it.type === 'melee' ? null : game.sr3e.ItemRating?.itemRating(it) ?? null;
      const bonded = it.type === 'melee' ? !!it.system.focusActive : !!it.getFlag(FLAG, 'bonded');
      const f = Foci.read(it, { bonded, rating });
      if (f) out.push({ ...f, item: it });
    }
    return out;
  },

  intelligence(actor) {
    const a = actor.system?.attributes?.intelligence;
    return a?.value ?? a?.base ?? 0;
  },

  /** The Force a working power focus adds to Magic (Drain Stun/Physical, spirit ceiling only). */
  powerMagic(actor) {
    // A magician adept's focus is already inside `skillValue` (TODO 418) — adding it again would count it twice.
    if (actor.system?.attributes?.magic?.skillValue != null) return 0;
    return Foci.powerMagic(SR3EFoci.list(actor));
  },

  /** What kind of Drain test a drain payload is, for the focus prompt. */
  drainTest(payload = {}) {
    if (payload.spiritKey) return { kind: 'drain', spirit: { typeKey: payload.spiritKey, label: payload.spiritLabel ?? '' } };
    return { kind: 'drain', spell: { name: payload.spellName ?? '', category: payload.spellCategory ?? '' } };
  },

  /**
   * Ask which working foci add dice to this test. Returns `{ dice, parts }` (0 when nothing applies or the player skipped).
   * The dice are SPENT on the items (`system.focusSpent`) — an owner may update their own item, so no GM hop.
   * `test` = `{ kind, spell?, spirit? }`; pass `{ test }`.
   */
  async promptDice(actor, { test }) {
    const { usable, idle } = Foci.eligible(SR3EFoci.list(actor), test);
    if (idle.length) ui.notifications.info(`${actor.name}: ${idle.map(f => `${f.name} ${f.why}`).join('; ')}.`);
    if (!usable.length) return { dice: 0, parts: [] };
    const rows = usable.map(f => `<label style="display:flex;gap:8px;align-items:center;justify-content:space-between">
        <span>${esc(f.name)} <span style="color:var(--sr-muted)">${esc(Foci.describe(f))} — ${f.dice} left</span></span>
        <input type="number" class="sr-focus-dice" data-id="${f.id}" value="0" min="0" max="${f.dice}" style="width:55px"/></label>`).join('');
    const expendable = usable.some(f => f.kind === 'expendable');
    let wanted = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Focus dice — ${actor.name}` },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:4px 0;font-size:12px">
        <div style="color:var(--sr-muted)">Foci add dice once; they are lost until the next Combat Turn (p.190).${expendable ? ' An expendable focus is used up.' : ''}</div>
        ${rows}</div>`,
      buttons: [
        { label: 'Add to the roll', action: 'go', default: true, callback: (_e, _b, d) => {
            wanted = {};
            d.element.querySelectorAll('.sr-focus-dice').forEach(i => { wanted[i.dataset.id] = parseInt(i.value) || 0; });
          } },
        { label: 'None', action: 'none' },
      ],
    });
    if (!wanted) return { dice: 0, parts: [] };
    const { alloc, total } = Foci.clamp(usable, wanted);
    for (const f of usable) {
      const n = alloc[f.id];
      if (!n) continue;
      const it = actor.items.get(f.id);
      // An expendable focus uses its whole Force on one test (p.190): once spent it is gone.
      const spend = f.kind === 'expendable' ? f.dice : n;
      await it?.update({ 'system.focusSpent': (it.system.focusSpent ?? 0) + spend });
    }
    return { dice: total, parts: usable.filter(f => alloc[f.id]).map(f => `${f.name} +${alloc[f.id]}`) };
  },

  /** Start of a Combat Turn: spent dice come back (not an expendable focus's). */
  async refreshFoci(actor) {
    const ids = Foci.toRefresh(SR3EFoci.list(actor));
    for (const id of ids) await actor.items.get(id)?.update({ 'system.focusSpent': 0 });
  },

  /** The Magic-tab block: every focus, its Force, bonded and active ticks, and dice left. */
  blockHtml(actor) {
    const foci = SR3EFoci.list(actor).filter(f => f.kind !== 'weapon');
    const limit = Foci.activeLimit(SR3EFoci.intelligence(actor));
    const over = Foci.overLimit(foci, SR3EFoci.intelligence(actor));
    const power = Foci.powerMagic(foci);
    const rows = foci.length ? foci.map(f => {
      const why = Foci.idleReason(f);
      return `<div class="item-row" data-item-id="${f.id}">
        <span class="item-name">🔮 ${esc(f.name)} <span class="sr-bd-note">${esc(Foci.describe(f))}${Foci.working(f) && f.kind !== 'power' && f.kind !== 'sustaining' ? ` · ${Foci.available(f)}/${f.force} dice` : ''}${why ? ` · <span style="color:var(--sr-amber)">${esc(why)}</span>` : ''}</span></span>
        <label class="item-cell" title="Bonded to its owner with Karma (p.189). The Spend Karma window sets it; tick by hand to correct.">
          <input type="checkbox" data-action="focusBond" data-item-id="${f.id}" ${f.bonded ? 'checked' : ''}/> bonded</label>
        <label class="item-cell" title="Activated: a Simple Action (p.190)">
          <input type="checkbox" data-action="focusActive" data-item-id="${f.id}" ${f.active ? 'checked' : ''}/> active</label>
        <span class="item-cell"><i class="fas fa-edit rollable" data-action="itemEdit" data-item-id="${f.id}" title="Edit"></i></span>
      </div>`;
    }).join('') : '<p class="empty-list">No foci.</p>';
    return `<div style="display:flex;align-items:center;gap:16px;margin:1rem 0 6px">
        <h3 class="section-hdr" style="margin:0">Foci</h3>
        <span style="font-size:12px;color:${over ? 'var(--sr-amber)' : 'var(--sr-muted)'}">${Foci.activeCount(foci)} / ${limit} active (Intelligence)${power ? ` · power focus +${power} Magic for Drain and the spirit ceiling` : ''}</span>
      </div>
      ${over ? '<div class="sr-alert sr-alert--danger" style="margin-bottom:6px">⚠ More foci active than Intelligence (SR3 p.190) — the GM’s call.</div>' : ''}
      ${rows}
      <button type="button" class="btn-add" data-action="focusAdd">+ Add a focus</button>`;
  },

  /** + Add a focus: the kind, Force and what it serves; the price is shown from the book, never charged. */
  async add(actor) {
    const kinds = Object.entries(Foci.KINDS).filter(([k]) => k !== 'weapon');
    let made = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Add a focus — ${actor.name}` },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:4px 0;font-size:12px">
        <label>Kind <select id="fc-kind">${kinds.map(([k, d]) => `<option value="${k}">${d.label}</option>`).join('')}</select></label>
        <label>Force <input type="number" id="fc-force" value="1" min="1" style="width:60px"/></label>
        <label>Serves <input type="text" id="fc-for" placeholder="spell, category or spirit type — blank for a power focus"/></label>
        <div id="fc-note" style="color:var(--sr-muted)"></div></div>`,
      render: (_e, d) => {
        const el = d.element, upd = () => {
          const k = el.querySelector('#fc-kind').value, f = parseInt(el.querySelector('#fc-force').value) || 1, p = Foci.price(k, f);
          el.querySelector('#fc-note').textContent = `${Foci.KINDS[k].note} Book price ${p.nuyen.toLocaleString('en-US')}¥, ${p.avail}, Legality ${p.legality}; bonding ${Foci.bondingCost(k, f)} Karma. Nothing is charged here.`;
        };
        el.querySelector('#fc-kind').addEventListener('change', upd);
        el.querySelector('#fc-force').addEventListener('input', upd);
        upd();
      },
      buttons: [
        { label: 'Add', action: 'go', default: true, callback: (_e, _b, d) => {
            const el = d.element;
            made = { kind: el.querySelector('#fc-kind').value, force: Math.max(1, parseInt(el.querySelector('#fc-force').value) || 1), forWhat: el.querySelector('#fc-for').value.trim() };
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!made) return;
    const p = Foci.price(made.kind, made.force);
    const name = `${Foci.KINDS[made.kind].label}${made.forWhat ? ` (${made.forWhat})` : ''} — Force ${made.force}`;
    await actor.createEmbeddedDocuments('Item', [{ name, type: 'gear', system: {
      category: 'Magical Equipment', focusKind: made.kind, focusForce: made.force, focusFor: made.forWhat,
      cost: p.nuyen, availability: p.avail, legality: p.legality, streetIndex: String(p.index), bookPage: 'SR3 p.305' } }]);
  },

  /** Ticks on the block. Bonded is the flag the Karma window sets; a weapon focus keeps its own tick. */
  async setBonded(actor, id, on) {
    await actor.items.get(id)?.setFlag(FLAG, 'bonded', !!on);
  },
  async setActive(actor, id, on) {
    const it = actor.items.get(id);
    if (!it) return;
    await it.update({ 'system.focusActive': !!on });
    const f = SR3EFoci.list(actor).find(x => x.id === id);
    if (on && f && !f.bonded) ui.notifications.warn(`${f.name} is not bonded — it adds nothing until it is (SR3 p.189).`);
    if (on && Foci.overLimit(SR3EFoci.list(actor), SR3EFoci.intelligence(actor))) ui.notifications.warn(`${actor.name}: more foci active than Intelligence (p.190).`);
  },

  /** A sustained spell about to be marked focus-held: does an active sustaining focus actually hold it? Said, never refused. */
  warnSustain(actor, { name, force }) {
    const r = Foci.sustainCheck(SR3EFoci.list(actor), { name, force });
    if (!r.ok) ui.notifications.warn(`${actor.name}: held by a sustaining focus? ${r.reasons.join('; ')} — marked anyway (SR3 p.190).`);
    return r;
  },
};
