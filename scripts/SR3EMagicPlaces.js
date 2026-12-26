/**
 * 🗺 Magic places on the canvas · SR3 pp.166-167, p.172, p.186 (TODO 311). A hermetic circle or shamanic lodge is a Tile (a
 * mundane tile, an astral one, or both); summoning and ritual windows read the tile the conjurer's token stands in. Rules are
 * `data/magic-places.mjs`; the art is `styles/magic-places/*.svg` (`data/magic-circle-art.mjs`).
 *
 * ⚠ Offer, never apply: a summoning or a new circle OFFERS a tile and the dialog's Skip is as good as Place; a circle that is
 * too small, for another element or another totem is said, never refused. The GM can place, hide, show or delete a tile by hand
 * (the 🗺 list). A player may not create a Tile, so placing goes through `sr3e.tile.place` on the GM's client.
 */
import { ElementSpirits } from './data/element-spirits.mjs';
import * as P from './data/magic-places.mjs';
import * as MA from './data/magic-circle-art.mjs';
import { Conjuring } from './data/conjuring-extras.mjs';
import { actorRef, actorFrom, ActorRef } from './data/actor-ref.mjs';
import { AstralBarrier as AB } from './data/astral-barrier.mjs';

const { MATERIALS, ELEMENTS, KINDS } = P;

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const FLAG = 'The2ndChumming3e';
const BLOCK_SETTING = 'astralBarrierBlock';

export const SR3EMagicPlaces = {
  /** Every circle and lodge tile on a scene, as places. */
  scenePlaces(scene = globalThis.canvas?.scene) {
    return (scene?.tiles?.contents ?? []).map(P.placeOfTile).filter(Boolean);
  },

  /** The centre of the actor's token on this scene, or null (no canvas, no token). */
  tokenPoint(actor) {
    const toks = globalThis.canvas?.tokens?.placeables ?? [];
    const t = toks.find(x => x.actor === actor) ?? toks.find(x => x.actor?.id === actor?.id && !x.actor?.isToken);
    return t ? { x: t.center?.x ?? t.x + t.w / 2, y: t.center?.y ?? t.y + t.h / 2, tokenId: t.id } : null;
  },

  /** The places the actor's token stands in (the mundane tile of each). */
  standingIn(actor) {
    const pt = SR3EMagicPlaces.tokenPoint(actor);
    return pt ? P.standingIn(SR3EMagicPlaces.scenePlaces(), pt) : [];
  },

  /** Drawn places as `{ name, rating }` rows beside the sheet's own gear, for `Conjuring.preparation`. */
  ownedFor(actor) { return SR3EMagicPlaces.standingIn(actor).map(P.asOwned); },

  /** The best place of a kind the actor stands in (a ritual or learning reads it when the sheet holds no lodge or circle item). */
  placeFor(actor, kind) {
    const p = P.best(SR3EMagicPlaces.standingIn(actor), kind);
    return p ? { kind: p.kind, rating: p.rating, forWhat: p.totem || p.forWhat || p.element || '' } : null;
  },

  /** Names of the other tokens inside a place (the book's circle shelters whoever the maker lets through). */
  insideNames(place, exceptActor) {
    const pts = (globalThis.canvas?.tokens?.placeables ?? []).filter(t => t.actor && t.actor !== exceptActor)
      .map(t => ({ name: t.name, x: t.center?.x ?? t.x, y: t.center?.y ?? t.y }));
    return P.occupants(place, pts).map(p => p.name);
  },

  /** One line for a dialog: where the conjurer stands, who else is in it, and what the book says about it. */
  standingHtml(actor, need = {}) {
    const here = SR3EMagicPlaces.standingIn(actor);
    if (!here.length) return '';
    return here.map(p => {
      const others = SR3EMagicPlaces.insideNames(p, actor);
      const warn = P.warnings(p, need);
      return `🗺 Standing in a ${esc(P.describe(p))}${others.length ? `; also inside: ${others.map(esc).join(', ')}` : ''}.`
        + `<br><span style="color:var(--sr-muted)">${p.kind === 'lodge' ? P.LODGE_NOTE : P.CIRCLE_NOTE}</span>`
        + warn.map(w => `<br><span style="color:var(--sr-amber,#c90)">⚠ ${esc(w)}</span>`).join('');
    }).join('<br>');
  },

  /**
   * Offer to draw a place at the actor's token. `opts` = `{ kind, element, rating, totem, forWhat, permanent, force, spiritTypeKey }`.
   * Returns the tiles' ids, or null when skipped. Never required.
   */
  async offer(actor, opts = {}) {
    if (!globalThis.canvas?.ready || !canvas.scene) { ui.notifications.info('No scene is open to draw it on.'); return null; }
    const kind = opts.kind || P.kindForTradition(actor.system?.magicTradition);
    const element = opts.element ?? Conjuring.elementOf(opts.spiritTypeKey) ?? '';
    const rating = Math.max(1, parseInt(opts.rating ?? opts.force) || 1);
    const pt = SR3EMagicPlaces.tokenPoint(actor);
    let made = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Draw the ${KINDS[kind].toLowerCase()} — ${actor.name}` },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:4px 0;font-size:12px">
        <div style="color:var(--sr-muted)">Drops a tile on the scene${pt ? ` at ${esc(actor.name)}'s token` : ' at the middle of the view (no token of theirs is on this scene)'}. A tile left behind is what a later Assensing finds; a circle or lodge keeps its owner's astral signature for good (SR3 p.172).</div>
        <label>Rating <input type="number" id="mp-rating" value="${rating}" min="1" style="width:60px"/></label>
        <label id="mp-elrow" style="${kind === 'circle' ? '' : 'display:none'}">For <select id="mp-element"><option value="">any ritual (meander)</option>${ELEMENTS.map(e => `<option value="${e}" ${e === element ? 'selected' : ''}>${e}</option>`).join('')}</select></label>
        <label id="mp-totrow" style="${kind === 'lodge' ? '' : 'display:none'}">Totem <input type="text" id="mp-totem" value="${esc(opts.totem ?? '')}" placeholder="the lodge's totem"/></label>
        <label>Material <select id="mp-material">${Object.entries(MATERIALS).map(([k, v]) => `<option value="${k}" ${k === P.defaultMaterial(opts.permanent) ? 'selected' : ''}>${v.label}</option>`).join('')}</select></label>
        <label>Size, metres <input type="number" id="mp-size" value="" min="0" step="0.5" style="width:70px" placeholder="auto"/> <span style="color:var(--sr-muted)" id="mp-auto"></span></label>
        <label>Show as <select id="mp-plane"><option value="mundane">mundane (what everyone sees)</option><option value="astral">astral (the glow an Assensing finds)</option><option value="both" selected>both, the astral one over the mundane</option></select></label>
        <div id="mp-note" style="color:var(--sr-muted)"></div></div>`,
      render: (_e, d) => {
        const el = d.element, $ = s => el.querySelector(s);
        const upd = () => {
          const r = Math.max(1, parseInt($('#mp-rating').value) || 1);
          $('#mp-auto').textContent = `at least ${P.sizeMeters({ kind, rating: r })} m (${kind === 'lodge' ? 'a lodge is 3 × 3 m or more' : 'as wide as its rating'})`;
          const e = kind === 'circle' ? $('#mp-element').value : '';
          const w = P.warnings({ kind, rating: r, element: e, metres: P.sizeMeters({ kind, rating: r, size: parseFloat($('#mp-size').value) }) },
            { force: opts.force ?? r, element: opts.element ?? e, totem: opts.totem });
          $('#mp-note').innerHTML = `Drawn as the ${esc(MA.ART[P.designFor({ kind, element: e })]?.label ?? 'circle')}. ${w.map(x => `<br><span style="color:var(--sr-amber,#c90)">⚠ ${esc(x)}</span>`).join('')}`;
        };
        el.addEventListener('input', upd); el.addEventListener('change', upd); upd();
      },
      buttons: [
        { label: 'Place it', action: 'go', default: true, callback: (_e, _b, d) => {
            const $ = s => d.element.querySelector(s);
            made = { rating: Math.max(1, parseInt($('#mp-rating').value) || 1), element: kind === 'circle' ? $('#mp-element').value : '', totem: $('#mp-totem').value.trim(),
              material: $('#mp-material').value, size: parseFloat($('#mp-size').value) || 0, plane: $('#mp-plane').value };
          } },
        { label: 'Skip', action: 'skip' },
      ],
    });
    if (!made) return null;
    const planes = made.plane === 'both' ? ['mundane', 'astral'] : [made.plane];
    const center = pt ?? { x: canvas.dimensions.sceneRect.x + canvas.dimensions.sceneRect.width / 2, y: canvas.dimensions.sceneRect.y + canvas.dimensions.sceneRect.height / 2 };
    const place = { kind, rating: made.rating, element: made.element, totem: made.totem, forWhat: opts.forWhat ?? '', material: made.material,
      permanent: !!opts.permanent, size: made.size, makerRef: actorRef(actor) };
    const tiles = planes.map(pl => P.tileData(place, pl, { center, gridSize: canvas.dimensions.size, gridDistance: canvas.dimensions.distance, worldTime: game.time.worldTime }));
    const res = await game.sr3e.SR3EQuery.asGM('sr3e.tile.place', { sceneId: canvas.scene.id, actorRef: actorRef(actor), tiles });
    ui.notifications.info(`${KINDS[kind]} drawn on the scene.`);
    return res?.ids ?? [];
  },

  /** The card button after a summoning (`sr-conj-btn`, action `markSite`). */
  async markSite(pl) {
    const actor = actorFrom(pl.who);
    if (actor) await SR3EMagicPlaces.offer(actor, { kind: pl.kind, element: pl.element, rating: pl.rating, force: pl.force, spiritTypeKey: pl.spiritTypeKey });
  },

  /** After a summoning: say where it happened and offer the tile — unless the conjurer already stands in a circle of the right kind. */
  async offerAfterSummon(conjurer, { spiritTypeKey, force, category }) {
    if (!globalThis.canvas?.ready || !canvas.scene) return;
    // Wujen work from circles, not lodges (MitS p.18).
    const kind = category === 'elemental' || ElementSpirits.wuxing(conjurer.system) ? 'circle' : P.kindForTradition(conjurer.system?.magicTradition);
    const element = Conjuring.elementOf(spiritTypeKey) ?? '';
    const here = SR3EMagicPlaces.standingIn(conjurer).filter(p => p.kind === kind && (!element || !p.element || p.element === element));
    if (here.length) return;   // the site is already marked
    await game.sr3e.SR3EConjuring.say(conjurer, 'Mark the site?',
      `A summoning leaves an astral signature a later Assensing can find (SR3 p.172). Draw ${kind === 'lodge' ? 'the lodge' : `the ${element ? `${element} ` : ''}circle`} on the scene — offered, never required.`,
      game.sr3e.SR3EConjuring.btn('markSite', '🗺 Draw it on the scene', actorRef(conjurer), { kind, element, rating: force, force, spiritTypeKey }));
  },

  /* ── TODO 433: circles and lodges as astral barriers ──────────────────────────────────────────────────────────────── */

  /** Hooks and the world setting. Called once from `sr3e.js`. */
  register() {
    game.settings.register(FLAG, BLOCK_SETTING, {
      name: 'Astral barriers stop a player\'s astral token',
      hint: 'A circle or lodge is an astral barrier (SR3 p.166-167, p.174; MitS p.83). By default an astral or dual-natured token that crosses one only gets a warning and an offered Charisma Test to press through; it is never stopped. Turn this on to refuse a PLAYER\'s move across an intact barrier (the GM can always move the token, and a mundane token is never affected).',
      scope: 'world', config: true, type: Boolean, default: false,
    });
    const all = () => SR3EMagicPlaces.refreshAll();
    Hooks.on('refreshTile', tile => SR3EMagicPlaces.refreshTile(tile));
    Hooks.on('canvasReady', all);
    Hooks.on('controlToken', all);
    Hooks.on('sightRefresh', all);
    Hooks.on('updateActor', (_a, changes) => { if (foundry.utils.hasProperty(changes, 'system.astralMode') || foundry.utils.hasProperty(changes, `flags.${FLAG}.dualNatured`)) all(); });
    Hooks.on('createActiveEffect', all);
    Hooks.on('deleteActiveEffect', all);
    Hooks.on('preMoveToken', (doc, movement) => SR3EMagicPlaces.onPreMove(doc, movement));
    Hooks.on('moveToken', (doc, movement, operation, user) => { SR3EMagicPlaces.onMoved(doc, movement, user).catch(e => console.warn('SR3E | astral barrier offer failed', e)); });
  },

  /** What a token or actor looks like to the astral rules. */
  astralFacts(actor) {
    return { astralMode: actor?.system?.astralMode ?? '', dualNatured: !!actor?.getFlag?.(FLAG, 'dualNatured'), statuses: [...(actor?.statuses ?? [])] };
  },

  /** Is this viewer looking through an astral token? Any controlled token that is perceiving or projecting. */
  viewerIsAstral() {
    return AB.viewerIsAstral((globalThis.canvas?.tokens?.controlled ?? []).map(t => SR3EMagicPlaces.astralFacts(t.actor)));
  },

  /** `{ show }` for a circle or lodge tile on THIS client, or null for any other tile. Local only — the document is never written. */
  tileVisibility(tile) {
    const place = P.placeOfTile(tile?.document ?? tile);
    if (!place) return null;
    return { show: AB.visibleTo(place, { isGM: !!game.user?.isGM, astralViewer: SR3EMagicPlaces.viewerIsAstral() }) };
  },

  /** Show or hide one place tile's mesh for this client. Idempotent — no DOM or display objects are added. */
  refreshTile(tile) {
    const mesh = tile?.mesh;
    const v = mesh ? SR3EMagicPlaces.tileVisibility(tile) : null;
    if (v) mesh.visible = !!tile.visible && v.show;
  },

  refreshAll() { for (const t of globalThis.canvas?.tiles?.placeables ?? []) SR3EMagicPlaces.refreshTile(t); },

  /** The centre of a token document's footprint at a position. */
  _centre(doc, pos) {
    const size = globalThis.canvas?.grid?.size ?? doc.parent?.grid?.size ?? 100;
    return { x: (pos.x ?? doc.x) + (doc.width ?? 1) * size / 2, y: (pos.y ?? doc.y) + (doc.height ?? 1) * size / 2 };
  },

  /** The barriers this token's move crosses, for this actor — `[]` for a mundane token, a broken circle, or the maker's own. */
  crossedBy(doc, movement) {
    const actor = doc?.actor;
    const facts = SR3EMagicPlaces.astralFacts(actor);
    if (!actor || !AB.isAstralToken(facts)) return [];
    const pts = [movement?.origin, ...(movement?.passed?.waypoints ?? []), movement?.destination].filter(Boolean).map(w => SR3EMagicPlaces._centre(doc, w));
    return AB.barriersCrossed(SR3EMagicPlaces.scenePlaces(doc.parent), pts, { astral: true, ref: actorRef(actor), same: ActorRef.same });
  },

  /** `preMoveToken`: only with the world setting on, only a player's own astral token. The GM is never stopped. */
  onPreMove(doc, movement) {
    if (!game.settings.get(FLAG, BLOCK_SETTING) || game.user.isGM) return;
    const crossed = SR3EMagicPlaces.crossedBy(doc, movement);
    if (!AB.blocks({ setting: true, isGM: false, astral: AB.isAstralToken(SR3EMagicPlaces.astralFacts(doc.actor)), crossed: crossed.length })) return;
    ui.notifications.warn(`${doc.name}: an astral barrier is in the way — ask the GM to move the token (or to turn the astral-barrier blocking off).`);
    return false;
  },

  /** `moveToken`, on the mover's client: warn, and offer the Charisma Test, a pass, or going back. Never refuses. */
  async onMoved(doc, movement, user) {
    if (user?.id !== game.user.id || SR3EMagicPlaces._returning.has(doc.id)) return;
    const crossed = SR3EMagicPlaces.crossedBy(doc, movement);
    if (!crossed.length) return;
    const actor = doc.actor, force = Math.max(...crossed.map(AB.force));
    let choice = 'pass';
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${doc.name} — an astral barrier` },
      content: `<div style="padding:6px 0;font-size:12px"><p>⚠ ${esc(AB.warnText(doc.name, crossed))}</p>
        <p style="color:var(--sr-muted)">Pressing through is a Charisma Test against the barrier's Force (${force}); half the Force in successes (round down) passes unharmed (MitS p.83). The GM can wave the token through, and nothing here moves it for you.</p></div>`,
      render: () => {},
      buttons: [
        { action: 'press', label: `Press through (Charisma vs ${force})`, default: true, callback: () => { choice = 'press'; } },
        { action: 'pass', label: 'Let it pass (the maker allows it)', callback: () => { choice = 'pass'; } },
        { action: 'back', label: 'Go back', callback: () => { choice = 'back'; } },
      ],
      rejectClose: false,
    });
    if (choice === 'back') {
      SR3EMagicPlaces._returning.add(doc.id);
      try { await doc.update({ x: movement.origin.x, y: movement.origin.y }, { animate: false }); } finally { SR3EMagicPlaces._returning.delete(doc.id); }
    } else if (choice === 'press') {
      const cha = actor.system?.attributes?.charisma;
      const pool = Math.max(1, parseInt(cha?.value ?? cha?.base) || 1);
      await game.sr3e.SR3EActor.rollThen(actor, pool, Math.max(2, force), {
        label: `${actor.name}: Charisma — press through the astral barrier (${Math.max(2, force)})`,
        followUp: { kind: 'astralBarrier', ctx: { actorId: actorRef(actor), force } },
      });
    }
  },

  /** Tokens whose "go back" move is in flight, so it does not warn again. */
  _returning: new Set(),

  /** `rollThen` follow-up: say how the Charisma Test came out. Nothing is applied. */
  async _barrierOutcome(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    const outcome = AB.pressThrough(res.successes, ctx.force);
    const projecting = AB.isProjecting(SR3EMagicPlaces.astralFacts(actor));
    await ChatMessage.create({
      speaker: actor ? ChatMessage.getSpeaker({ actor }) : undefined,
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🛡 ${esc(actor?.name ?? 'An astral form')} — pressing through an astral barrier (Force ${ctx.force})</div>
        <div class="sr-staging-result">${res.successes} success${res.successes === 1 ? '' : 'es'} → <strong>${outcome}</strong>. ${esc(AB.outcomeText(outcome, { projecting, barrierForce: ctx.force }))}</div>
        <div class="sr-bd-note">The barrier's maker is aware something passed or tried to (MitS p.83). The GM decides what follows; nothing is applied.</div></div>`,
    });
  },

  /** 🗺 The GM's list of the places on this scene: show or hide each plane, or delete. */
  async manage() {
    if (!game.user.isGM) { ui.notifications.warn('Only the GM manages the places on the scene.'); return; }
    if (!canvas?.scene) return;
    const rows = () => (canvas.scene.tiles.contents).map(t => ({ t, p: P.placeOfTile(t) })).filter(x => x.p);
    const html = () => rows().map(({ t, p }) => `<div class="item-row" data-tile="${t.id}" style="display:flex;gap:6px;align-items:center">
      <span style="flex:1">${esc(P.describe(p))} <span class="sr-bd-note">${p.plane}${t.hidden ? ' · hidden' : ''}${p.broken ? ' · broken' : ''}${p.kind === 'circle' && p.active === false ? ' · not in use (no barrier)' : ''}</span></span>
      <button type="button" class="btn-xs" data-do="hide">${t.hidden ? 'Show' : 'Hide'}</button>
      <button type="button" class="btn-xs" data-do="broken">${p.broken ? 'Mend' : 'Break'}</button>
      ${p.kind === 'circle' ? `<button type="button" class="btn-xs" data-do="active">${p.active === false ? 'In use' : 'Not in use'}</button>` : ''}
      <button type="button" class="btn-xs" data-do="del">Delete</button></div>`).join('') || '<em>No circle or lodge tiles on this scene.</em>';
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Magic places on this scene' },
      content: `<div id="mp-list" style="display:flex;flex-direction:column;gap:4px;font-size:12px">${html()}</div>`,
      render: (_e, d) => {
        const list = d.element.querySelector('#mp-list');
        list.addEventListener('click', async ev => {
          const b = ev.target.closest('button[data-do]'); if (!b) return;
          const t = canvas.scene.tiles.get(b.closest('[data-tile]').dataset.tile); if (!t) return;
          if (b.dataset.do === 'hide') await t.update({ hidden: !t.hidden });
          else if (b.dataset.do === 'broken' || b.dataset.do === 'active') {
            // The pattern is one thing on two planes: its mundane and astral tiles change together.
            const here = P.placeOfTile(t), set = b.dataset.do === 'broken' ? { broken: !here.broken } : { active: here.active === false };
            for (const x of rows().filter(r => P.samePlace(r.p, here))) await x.t.setFlag(FLAG, P.FLAG_KEY, { ...x.t.flags[FLAG][P.FLAG_KEY], ...set });
          }
          else await t.delete();
          list.innerHTML = html();
        });
      },
      buttons: [{ label: 'Close', action: 'close', default: true }],
    });
  },
};
