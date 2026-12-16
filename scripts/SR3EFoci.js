/**
 * Foci · SR3 pp.189-191 (TODO 369, part 1). The rules are `data/foci.mjs`; this is the sheet block, the dice prompt and
 * the refresh. ⚠ Offer, never apply: a focus's dice are asked for at the roll, never added by themselves, and nothing is
 * refused — a focus that is idle, over the Intelligence limit or the wrong spell is said so and left alone.
 */
import { Foci } from './data/foci.mjs';
import { Anchoring } from './data/anchoring.mjs';
import { AstralObject } from './data/astral-object.mjs';
import { MagicLoss } from './data/magic-loss.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const FLAG = 'The2ndChumming3e';

export const SR3EFoci = {
  /** Every focus the actor carries, read for the rules, with its item. */
  list(actor) {
    const out = [];
    for (const it of actor?.items ?? []) {
      const rating = it.type === 'melee' ? null : game.sr3e.ItemRating?.itemRating(it) ?? null;
      const bonded = it.type === 'melee' ? !!it.system.focusActive : !!it.getFlag(FLAG, 'bonded');
      // A stacked focus (MitS pp.44-45, TODO 425) is several foci on one item; `Foci.readAll` expands it.
      const facets = Foci.readAll(it, { bonded, rating });
      // A stacked focus resists a spell, and is attacked, with its HIGHEST Force (TODO 427, 651).
      const stackMax = facets.length > 1 ? Foci.highestForce(facets) : undefined;
      for (const f of facets) out.push({ ...f, ...(stackMax !== undefined ? { stackMax } : {}), item: it });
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
    const { usable, idle } = Foci.eligible(SR3EFoci.list(actor), test);   // `test.cap` bounds a centering / spell defense / shielding focus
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
      // An expendable focus uses its whole Force on one test (p.190): once spent it is gone.
      const spend = f.kind === 'expendable' ? f.dice : n;
      await SR3EFoci.setSpent(actor, f, (f.spent ?? 0) + spend);
    }
    return { dice: total, parts: usable.filter(f => alloc[f.id]).map(f => `${f.name} +${alloc[f.id]}`) };
  },

  /** Start of a Combat Turn: spent dice come back (not an expendable focus's) and Force a spell took off a focus in an earlier turn (p.176). */
  async refreshFoci(actor) {
    const all = SR3EFoci.list(actor);
    for (const id of Foci.toRefresh(all)) await SR3EFoci.setSpent(actor, all.find(f => f.id === id), 0);
    for (const id of Foci.toRecover(all, game.combat?.round ?? 0)) await actor.items.get(id)?.update({ 'system.focusForceLoss': 0 });
  },

  /** Write the dice a facet has spent: the item's own, or its entry in `system.focusStack` (TODO 425). */
  async setSpent(actor, f, value) {
    const it = actor.items.get(f?.itemId || f?.id);
    if (!it) return;
    if (!f.stack) return void await it.update({ 'system.focusSpent': value });
    const stack = foundry.utils.deepClone(it.system.focusStack ?? []);
    if (!stack[f.stack - 1]) return;
    stack[f.stack - 1].spent = value;
    await it.update({ 'system.focusStack': stack });
  },

  /** The bonded foci a spell can be cast at (SR3 p.176): `[{ ref, ownerRef, owner, itemId, name, force }]`, for the target dialog. */
  targetRows(actors) {
    const rows = [];
    for (const a of actors ?? []) {
      for (const f of SR3EFoci.list(a).filter(Foci.targetable)) {
        rows.push({ ref: Foci.targetRef(actorRef(a), f.id), ownerRef: actorRef(a), owner: a, itemId: f.id,
          name: f.name, force: Foci.resistForce(f) });
      }
    }
    return rows;
  },

  /** Resolve a `focus|owner|item` ref to `{ owner, item, focus }` (null when either is gone). */
  resolveTarget(value) {
    const t = Foci.parseTarget(value);
    const owner = t && actorFrom(t.ownerRef);
    const item = owner?.items?.get(t.itemId);
    const focus = item ? SR3EFoci.list(owner).find(f => f.id === item.id) : null;
    return focus ? { owner, item, focus } : null;
  },

  /**
   * SR3 p.176 — a spell's damage got through to a focus: Deadly destroys the enchantment, L/M/S take one Force. Written
   * on the item only when the GM or owner clicks the card's button — never by the system on its own.
   */
  async applyStrike(owner, itemId, level) {
    const f = SR3EFoci.list(owner).find(x => x.id === itemId);
    const r = Foci.struck(f, level);
    const it = owner.items.get(itemId);
    if (!it) return r;
    if (r.destroyed) await it.update({ 'system.focusDestroyed': true, 'system.focusActive': false, 'system.focusForceLoss': r.newLoss });
    else if (r.loss) await it.update({ 'system.focusForceLoss': r.newLoss, 'system.focusHurtAt': game.combat?.round ?? 0 });
    return r;
  },

  /** ⚔ An astral-combat attack on this actor's bonded focus (SR3 p.176, TODO 428). */
  async attack(actor, itemId) {
    const focus = SR3EFoci.list(actor).find(f => f.id === itemId);
    if (!focus || !Foci.targetable(focus)) return ui.notifications.warn('That focus cannot be attacked — it must be bonded and not destroyed.');
    return game.sr3e.SR3EWard.attackObject({ kind: 'focus', owner: actor, item: focus.item, focus });
  },

  /** SR3 p.176 (TODO 428): an astral-combat attack's net successes come off the focus's Force — written only when the button is clicked. */
  async applyReduce(owner, itemId, net) {
    const f = SR3EFoci.list(owner).find(x => x.id === itemId);
    const r = Foci.reduced(f, net);
    await owner.items.get(itemId)?.update({ 'system.focusForceLoss': r.newLoss, 'system.focusHurtAt': game.combat?.round ?? 0 });
    return r;
  },

  /**
   * "Resists with Force" on a spell cast at a focus (SR3 p.176): the bonder rolls the focus's Force dice against the spell's Force —
   * no wound or sustaining modifier, those are the bonder's, not the object's. The staged result is offered back as a button.
   */
  async handleResistClick(btn) {
    const p = JSON.parse(btn.dataset.payload);
    const hit = SR3EFoci.resolveTarget(Foci.targetRef(p.focusOwnerRef, p.focusItemId));
    if (!hit) { ui.notifications.warn('Focus: not found — it may have been removed.'); return; }
    btn.disabled = true;
    btn.textContent = '⏳ Resisting…';
    const force = Foci.resistForce(hit.focus);
    await hit.owner.rollPool(AstralObject.dice(force), Math.max(2, Number(p.spellForce) || 2),
      `🔮 ${hit.item.name} resists ${p.spellName ?? 'the spell'} (Force ${force})`, {
        skipWoundMod: true, skipSustainMod: true,
        isWardSoakRoll: true,
        wardSoakContext: { wardActorId: p.focusOwnerRef, stagedPower: p.stagedPower, stagedLevel: p.stagedLevel, astralSpell: true,
          focus: { ownerRef: p.focusOwnerRef, itemId: p.focusItemId, name: hit.item.name, force } },
      });
  },

  /** The card's button: write the Force loss (or the destruction) on the item — by hand, GM or owner (p.176). */
  async handleStrikeClick(btn) {
    const p = JSON.parse(btn.dataset.payload);
    const owner = actorFrom(p.ownerRef);
    if (!owner) return;
    const before = Foci.resistForce(SR3EFoci.list(owner).find(x => x.id === p.itemId));
    if (p.reduce) await SR3EFoci.applyReduce(owner, p.itemId, p.reduce);   // an astral-combat attack's net successes (SR3 p.176, TODO 428)
    else await SR3EFoci.applyStrike(owner, p.itemId, p.level);
    const name = owner.items.get(p.itemId)?.name ?? 'The focus';
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: owner }),
      content: `<div class="sr-roll-card"><div class="sr-roll-meta">${esc(p.reduce ? AstralObject.reducedNote(p.reduce, before, name) : AstralObject.note(p.level, before, name))}</div></div>` });
  },

  /** Focus addiction (MitS pp.45-46): the Magic Test is rolled by the player; a failure offers the Magic Loss check — never rolled for them. */
  async addictionTest(actor) {
    const magic = actor.system?.attributes?.magic?.value ?? actor.system?.attributes?.magic?.base ?? 0;
    const a = Foci.addiction(SR3EFoci.list(actor), magic);
    if (!a.over) { ui.notifications.info(`${actor.name}: foci Force ${a.total} is within twice Magic (${a.limit}) — no test (MitS p.45).`); return; }
    await actor.rollPool(Math.max(1, magic), a.tn, `🔮 ${actor.name} — focus addiction (foci Force ${a.total} > ${a.limit}) Magic Test`, { skipWoundMod: true });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🔮 Focus addiction — ${esc(actor.name)}</div>
        <div class="sr-roll-meta">Foci Force ${a.total} is more than twice Magic (${a.limit}); the Magic Test above is against TN ${a.tn} (MitS p.45). No success → a check for Magic Loss; a talisman geas tied to one of the foci offsets it (MitS p.46).</div>
        ${MagicLoss.buttonHtml('foci', actorRef(actor), esc)}</div>` });
  },

  /** The Magic-tab block: every focus, its Force, bonded and active ticks, and dice left. */
  blockHtml(actor) {
    const foci = SR3EFoci.list(actor).filter(f => f.kind !== 'weapon');
    const limit = Foci.activeLimit(SR3EFoci.intelligence(actor));
    const over = Foci.overLimit(foci, SR3EFoci.intelligence(actor));
    const power = Foci.powerMagic(foci);
    const magicNow = actor.system?.attributes?.magic?.value ?? actor.system?.attributes?.magic?.base ?? 0;
    const addict = Foci.addiction(SR3EFoci.list(actor), magicNow);
    const rows = foci.length ? foci.map(f => {
      const why = Foci.idleReason(f);
      const hurt = f.loss > 0 && !f.destroyed ? ` · Force ${Foci.currentForce(f)}/${f.force} (hit by a spell — back after a Combat Turn, SR3 p.176)` : '';
      return `<div class="item-row" data-item-id="${f.itemId}">
        <span class="item-name">🔮 ${esc(f.name)}${f.stack ? ` <span class="sr-bd-note">▸ stacked purpose ${f.stack + 1}</span>` : ''} <span class="sr-bd-note">${esc(Foci.describe(f))}${hurt}${Foci.working(f) && f.kind !== 'power' && f.kind !== 'sustaining' ? ` · ${Foci.available(f)}/${f.force} dice` : ''}${why ? ` · <span style="color:var(--sr-amber)">${esc(why)}</span>` : ''}</span></span>
        <label class="item-cell" title="Bonded to its owner with Karma (p.189). The Spend Karma window sets it; tick by hand to correct.">
          <input type="checkbox" data-action="focusBond" data-item-id="${f.itemId}" data-stack="${f.stack}" ${f.ownBonded ? 'checked' : ''}/> bonded</label>
        <label class="item-cell" title="Activated: a Simple Action (p.190)">
          <input type="checkbox" data-action="focusActive" data-item-id="${f.itemId}" ${f.active ? 'checked' : ''}/> active</label>
        <span class="item-cell">${Foci.targetable(f) ? `<i class="fas fa-bolt rollable" data-action="focusAttack" data-item-id="${f.itemId}" title="Attack this focus in astral combat (SR3 p.176)"></i> ` : ''}<i class="fas fa-edit rollable" data-action="itemEdit" data-item-id="${f.itemId}" title="Edit"></i></span>
      </div>${Anchoring.isAnchorKind(f.kind) && !f.stack ? game.sr3e.SR3EAnchoring.rowHtml({ ...f, id: f.itemId }) : ''}`;
    }).join('') : '<p class="empty-list">No foci.</p>';
    return `<div style="display:flex;align-items:center;gap:16px;margin:1rem 0 6px">
        <h3 class="section-hdr" style="margin:0">Foci</h3>
        <span style="font-size:12px;color:${over ? 'var(--sr-amber)' : 'var(--sr-muted)'}">${Foci.activeCount(foci)} / ${limit} active (Intelligence)${power ? ` · power focus +${power} Magic for Drain and the spirit ceiling` : ''}</span>
      </div>
      ${over ? '<div class="sr-alert sr-alert--danger" style="margin-bottom:6px">⚠ More foci active than Intelligence (SR3 p.190) — the GM’s call.</div>' : ''}
      ${addict.over ? `<div class="sr-alert" style="margin-bottom:6px">🔮 Focus addiction (optional, MitS p.45): working foci Force ${addict.total} is more than twice Magic (${addict.limit}).
        <button type="button" data-action="focusAddiction">🎲 Magic Test vs TN ${addict.tn}</button></div>` : ''}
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
          el.querySelector('#fc-note').textContent = `${Foci.KINDS[k].note} ${p ? `Book price ${p.nuyen.toLocaleString('en-US')}¥, ${p.avail}, Legality ${p.legality}; ` : 'MitS prints no price; '}bonding ${Foci.bondingCost(k, f)} Karma. Nothing is charged here.`;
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
      ...(p ? { cost: p.nuyen, availability: p.avail, legality: p.legality, streetIndex: String(p.index), bookPage: 'SR3 p.305' } : { bookPage: 'MitS p.45' }) } }]);
  },

  /** Ticks on the block. Bonded is the flag the Karma window sets; a weapon focus keeps its own tick. */
  async setBonded(actor, id, on, stack = 0) {
    const it = actor.items.get(id);
    if (!it) return;
    if (!stack) return void await it.setFlag(FLAG, 'bonded', !!on);
    const list = foundry.utils.deepClone(it.system.focusStack ?? []);   // a stacked function keeps its own bond (MitS p.45)
    if (list[stack - 1]) { list[stack - 1].bonded = !!on; await it.update({ 'system.focusStack': list }); }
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
