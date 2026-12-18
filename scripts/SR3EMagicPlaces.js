/**
 * 🗺 Magic places on the canvas · SR3 pp.166-167, p.172, p.186 (TODO 311). A hermetic circle or shamanic lodge is a Tile (a
 * mundane tile, an astral one, or both); summoning and ritual windows read the tile the conjurer's token stands in. Rules are
 * `data/magic-places.mjs`; the art is `styles/magic-places/*.svg` (`data/magic-circle-art.mjs`).
 *
 * ⚠ Offer, never apply: a summoning or a new circle OFFERS a tile and the dialog's Skip is as good as Place; a circle that is
 * too small, for another element or another totem is said, never refused. The GM can place, hide, show or delete a tile by hand
 * (the 🗺 list). A player may not create a Tile, so placing goes through `sr3e.tile.place` on the GM's client.
 */
import * as P from './data/magic-places.mjs';
import * as MA from './data/magic-circle-art.mjs';
import { Conjuring } from './data/conjuring-extras.mjs';
import { actorRef, actorFrom } from './data/actor-ref.mjs';

const { MATERIALS, ELEMENTS, KINDS } = P;

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const FLAG = 'The2ndChumming3e';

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
    const design0 = P.designFor({ kind, element });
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
    const place = { kind, design: design0, rating: made.rating, element: made.element, totem: made.totem, forWhat: opts.forWhat ?? '', material: made.material,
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
    const kind = category === 'elemental' ? 'circle' : P.kindForTradition(conjurer.system?.magicTradition);
    const element = Conjuring.elementOf(spiritTypeKey) ?? '';
    const here = SR3EMagicPlaces.standingIn(conjurer).filter(p => p.kind === kind && (!element || !p.element || p.element === element));
    if (here.length) return;   // the site is already marked
    await game.sr3e.SR3EConjuring.say(conjurer, 'Mark the site?',
      `A summoning leaves an astral signature a later Assensing can find (SR3 p.172). Draw ${kind === 'lodge' ? 'the lodge' : `the ${element ? `${element} ` : ''}circle`} on the scene — offered, never required.`,
      game.sr3e.SR3EConjuring.btn('markSite', '🗺 Draw it on the scene', actorRef(conjurer), { kind, element, rating: force, force, spiritTypeKey }));
  },

  /** 🗺 The GM's list of the places on this scene: show or hide each plane, or delete. */
  async manage() {
    if (!game.user.isGM) { ui.notifications.warn('Only the GM manages the places on the scene.'); return; }
    if (!canvas?.scene) return;
    const rows = () => (canvas.scene.tiles.contents).map(t => ({ t, p: P.placeOfTile(t) })).filter(x => x.p);
    const html = () => rows().map(({ t, p }) => `<div class="item-row" data-tile="${t.id}" style="display:flex;gap:6px;align-items:center">
      <span style="flex:1">${esc(P.describe(p))} <span class="sr-bd-note">${p.plane}${t.hidden ? ' · hidden' : ''}${p.broken ? ' · broken' : ''}</span></span>
      <button type="button" class="btn-xs" data-do="hide">${t.hidden ? 'Show' : 'Hide'}</button>
      <button type="button" class="btn-xs" data-do="broken">${p.broken ? 'Mend' : 'Break'}</button>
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
          else if (b.dataset.do === 'broken') await t.setFlag(FLAG, P.FLAG_KEY, { ...t.flags[FLAG][P.FLAG_KEY], broken: !P.placeOfTile(t).broken });
          else await t.delete();
          list.innerHTML = html();
        });
      },
      buttons: [{ label: 'Close', action: 'close', default: true }],
    });
  },
};
