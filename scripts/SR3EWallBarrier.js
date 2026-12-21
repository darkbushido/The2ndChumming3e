import { WallBarrier, NS, FLAGS, SCENE_DEFAULT } from './data/wall-barrier.mjs';
import { Barrier } from './data/barrier.mjs';

/**
 * 🧱 Barrier Ratings on map walls, and the holes a blast opens · SR3 p.116, p.119, p.124-125 (TODO 209).
 * Rules, and what the books do not say, are in `scripts/data/wall-barrier.mjs`.
 *
 * - **A rating per wall**, in the wall's flags (`flags.The2ndChumming3e.barrierRating` / `barrierMaterial` / `barrierDoor`),
 *   edited in Foundry's own wall config (`renderWallConfig`), in bulk by the 🧱 Wall Barriers tool, with a scene default
 *   for walls nobody set.
 * - **Read, don't ask.** A blast that is stopped by a wall reads that wall's rating into the 🧱 "wall fell" dialog (still editable);
 *   the Barrier Damage tool reads the selected wall.
 * - ⚠ **Offer, never apply.** The card offers what the Barrier Effect Table says; the GM's click on the button writes the wall:
 *   the rating drops, and a ½-metre hole per increment is made by SPLITTING the segment around the impact point (not by
 *   deleting or disabling it whole). Every piece records the original so ↩ Restore the wall puts it back.
 * - Wall writes are GM-only; the buttons are GM-only.
 */

const esc = s => foundry.utils.escapeHTML(String(s ?? ''));

export class SR3EWallBarrier {

  static register() {
    Hooks.on('renderWallConfig', (app, html) => SR3EWallBarrier._injectConfig(app, html));
  }

  /** The scene's default for walls nobody set: `{ rating, material }` or null. */
  static sceneDefault(scene = canvas?.scene) {
    return scene?.getFlag?.(NS, SCENE_DEFAULT) ?? null;
  }

  /** A wall document's rating, else the scene's default. */
  static rating(wallDoc) {
    return WallBarrier.read(wallDoc?.flags?.[NS], SR3EWallBarrier.sceneDefault(wallDoc?.parent));
  }

  /** The middle of a wall — where a hole goes when the GM picked the wall rather than a hit point. */
  static centreOf(wallDoc) {
    const [x0, y0, x1, y1] = wallDoc?.c ?? [0, 0, 0, 0];
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
  }

  static pxPerMetre(scene = canvas?.scene) {
    const g = scene?.grid;
    return g?.size && g?.distance ? g.size / g.distance : 1;
  }

  /* ------------------------------------------------------------------ */
  /*  The wall config sheet                                              */
  /* ------------------------------------------------------------------ */

  static _injectConfig(app, html) {
    const el = html?.querySelector ? html : (html?.[0] ?? app?.element);
    const doc = app?.document;
    if (!el || !doc || el.querySelector('.sr3e-wall-barrier')) return;
    const f = doc.flags?.[NS] ?? {};
    const mats = game.sr3e.SR3E.barrierRatings;
    const name = k => `flags.${NS}.${k}`;
    const box = document.createElement('fieldset');
    box.className = 'sr3e-wall-barrier';
    box.innerHTML = `
      <legend>🧱 Barrier Rating (SR3 p.124)</legend>
      <div class="form-group"><label>Material</label>
        <div class="form-fields"><select name="${name(FLAGS.material)}">
          <option value="">— none / use the scene default —</option>
          ${mats.map(m => `<option value="${esc(m.name)}"${f[FLAGS.material] === m.name ? ' selected' : ''}>${esc(m.name)} (${m.br})</option>`).join('')}
        </select></div></div>
      <div class="form-group"><label>Barrier Rating</label>
        <div class="form-fields"><input type="number" min="0" step="1" name="${name(FLAGS.rating)}" value="${f[FLAGS.rating] ?? ''}"/></div>
        <p class="hint">Blank takes the scene default. Picking a material fills it in; type over it for a damaged wall.</p></div>
      <div class="form-group"><label>Door kind</label>
        <div class="form-fields"><select name="${name(FLAGS.door)}">
          ${Object.entries(Barrier.DOORS).map(([k, d]) => `<option value="${k}"${(f[FLAGS.door] ?? '') === k ? ' selected' : ''}>${esc(d.label)}</option>`).join('')}
        </select></div>
        <p class="hint">A regular door breaks open at half its rating, a security door at 0 (SR3 p.125); a security door's rating is twice the material's (p.124).</p></div>`;
    const sel = box.querySelector('select');
    const inp = box.querySelector('input[type="number"]');
    sel.addEventListener('change', () => {
      const m = mats.find(x => x.name === sel.value);
      if (m) inp.value = Barrier.doorRating(m.br, box.querySelectorAll('select')[1]?.value ?? '');
    });
    box.querySelectorAll('select')[1]?.addEventListener('change', () => {
      const m = mats.find(x => x.name === sel.value);
      if (m) inp.value = Barrier.doorRating(m.br, box.querySelectorAll('select')[1].value);
    });
    const footer = el.querySelector('footer.form-footer, footer');
    if (footer) footer.before(box); else (el.querySelector('form') ?? el).append(box);
    app.setPosition?.({ height: 'auto' });
  }

  /* ------------------------------------------------------------------ */
  /*  The bulk tool and the scene default                                */
  /* ------------------------------------------------------------------ */

  static async openTool() {
    if (!game.user.isGM) { ui.notifications.warn('Wall barriers are a GM tool.'); return; }
    const scene = canvas?.scene;
    if (!scene) { ui.notifications.warn('Open a scene first.'); return; }
    const mats = game.sr3e.SR3E.barrierRatings;
    const def = SR3EWallBarrier.sceneDefault(scene);
    const picked = canvas.walls?.controlled?.length ?? 0;
    const holes = SR3EWallBarrier.holeGroups(scene);
    let choice = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: '🧱 Wall Barriers' },
      position: { width: 460 },
      render: (_e, dialog) => {
        const el = dialog.element, q = s => el.querySelector(s);
        q('#wb-mat').addEventListener('change', () => {
          const m = mats.find(x => x.name === q('#wb-mat').value);
          if (m) q('#wb-br').value = Barrier.doorRating(m.br, q('#wb-door').value);
        });
        q('#wb-door').addEventListener('change', () => {
          const m = mats.find(x => x.name === q('#wb-mat').value);
          if (m) q('#wb-br').value = Barrier.doorRating(m.br, q('#wb-door').value);
        });
      },
      content: `
        <div style="font-size:12px;margin-bottom:6px">Pick a material from the Barrier Rating Table (SR3 p.124), then set it on the
          <strong>${picked}</strong> wall${picked === 1 ? '' : 's'} selected on the canvas, or as this scene's default for walls nobody set.</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;align-items:end">
          <label style="grid-column:1/-1">Material
            <select id="wb-mat">${mats.map(m => `<option value="${esc(m.name)}">${esc(m.name)} (${m.br})</option>`).join('')}</select></label>
          <label>Barrier Rating <input id="wb-br" type="number" min="0" value="${mats[0].br}"/></label>
          <label>Door kind <select id="wb-door">${Object.entries(Barrier.DOORS).map(([k, d]) => `<option value="${k}">${esc(d.label)}</option>`).join('')}</select></label>
        </div>
        <div style="font-size:11px;color:var(--sr-muted);margin-top:6px">Scene default now: ${def?.rating != null ? `${esc(def.material || 'custom')} (${def.rating})` : 'none'}.
          Holes opened and not yet restored: ${holes.length}.</div>`,
      buttons: [
        { label: 'Set selected walls', action: 'walls', default: true, callback: (_e, _b, d) => { choice = SR3EWallBarrier._toolChoice(d, 'walls'); } },
        { label: 'Set scene default', action: 'scene', callback: (_e, _b, d) => { choice = SR3EWallBarrier._toolChoice(d, 'scene'); } },
        { label: 'Clear selected', action: 'clear', callback: () => { choice = { action: 'clear' }; } },
        { label: 'Close', action: 'close' },
      ],
    });
    if (!choice) return;
    if (choice.action === 'scene') {
      await scene.setFlag(NS, SCENE_DEFAULT, { rating: choice.rating, material: choice.material });
      ui.notifications.info(`Scene default: ${choice.material} (${choice.rating}).`);
    } else {
      const walls = (canvas.walls?.controlled ?? []).map(w => w.document);
      if (!walls.length) { ui.notifications.warn('Select some walls on the canvas first.'); return; }
      const updates = walls.map(w => choice.action === 'clear'
        ? { _id: w.id, [`flags.${NS}.-=${FLAGS.rating}`]: null, [`flags.${NS}.-=${FLAGS.material}`]: null, [`flags.${NS}.-=${FLAGS.door}`]: null }
        : { _id: w.id, [`flags.${NS}.${FLAGS.rating}`]: choice.rating, [`flags.${NS}.${FLAGS.material}`]: choice.material, [`flags.${NS}.${FLAGS.door}`]: choice.door });
      await scene.updateEmbeddedDocuments('Wall', updates);
      ui.notifications.info(`${choice.action === 'clear' ? 'Cleared' : 'Set'} ${walls.length} wall${walls.length === 1 ? '' : 's'}.`);
    }
  }

  static _toolChoice(d, action) {
    const q = s => d.element.querySelector(s);
    return { action, material: q('#wb-mat').value, rating: Math.max(0, parseInt(q('#wb-br').value) || 0), door: q('#wb-door').value };
  }

  /* ------------------------------------------------------------------ */
  /*  Finding the wall a blast or a shot hit                             */
  /* ------------------------------------------------------------------ */

  /**
   * The wall that stops a straight line from `a` to `b`, with the impact point: `{ sceneId, wallId, impact, rating }` or null.
   * Foundry's own collision test finds the point (`SR3EActor._wallBetween`); the nearest wall segment to it is the wall.
   */
  static hitBetween(a, b) {
    const pt = game.sr3e.SR3EActor?._wallBetween?.(a, b);
    const scene = canvas?.scene;
    if (!pt || !scene) return null;
    const NONE = CONST.WALL_MOVEMENT_TYPES?.NONE ?? 0;
    const walls = [...scene.walls].filter(w => w.move !== NONE && w.ds !== (CONST.WALL_DOOR_STATES?.OPEN ?? 1));
    const near = WallBarrier.nearest(pt, walls.map(w => ({ c: w.c })), scene.grid?.size ?? 100);
    const wall = near ? walls[near.index] : null;
    if (!wall) return { sceneId: scene.id, wallId: null, impact: pt, rating: null };
    return { sceneId: scene.id, wallId: wall.id, impact: pt, rating: SR3EWallBarrier.rating(wall) };
  }

  /**
   * The scene's walls a blast can meet, as plain data for the Chunky Salsa tool (TODO 204): movement-blocking walls that are not
   * an open door — the walls `hitBetween` and `_wallSegments` stop a grenade at — each with its Barrier Rating. A wall the 🧱 flow
   * opened (a door set open, a whole segment made non-blocking) is therefore not offered and cannot reflect.
   * `radiusPx` limits it to walls whose box meets the circle about `centre`.
   * @returns {{id:string, c:number[], rating:number|null, material:string, door:string}[]}
   */
  static blastWalls(centre, radiusPx = Infinity, scene = canvas?.scene) {
    if (!scene || !centre) return [];
    const NONE = CONST.WALL_MOVEMENT_TYPES?.NONE ?? 0;
    const OPEN = CONST.WALL_DOOR_STATES?.OPEN ?? 1;
    const out = [];
    for (const w of scene.walls ?? []) {
      if (w.move === NONE || w.ds === OPEN) continue;
      const [x0, y0, x1, y1] = w.c;
      if (Math.max(x0, x1) < centre.x - radiusPx || Math.min(x0, x1) > centre.x + radiusPx
       || Math.max(y0, y1) < centre.y - radiusPx || Math.min(y0, y1) > centre.y + radiusPx) continue;
      const r = SR3EWallBarrier.rating(w);
      out.push({ id: w.id, c: [x0, y0, x1, y1], rating: r.rating, material: r.material, door: r.door });
    }
    return out;
  }

  /* ------------------------------------------------------------------ */
  /*  The offer card and its two buttons                                 */
  /* ------------------------------------------------------------------ */

  /**
   * The offered plan as a 🧱 button, or '' when the table says nothing happens or the wall is unknown.
   * @param {object} p `{ wall:{sceneId,wallId,impact}, power, attack, ammoType, material, rating }`
   */
  static offerHtml({ wall, power, attack = 'blast', ammoType = '', rating }) {
    if (!wall?.wallId || rating == null) return '';
    const scene = game.scenes?.get(wall.sceneId);
    const doc = scene?.walls?.get(wall.wallId);
    if (!doc) return '';
    const flags = doc.flags?.[NS] ?? {};
    const plan = WallBarrier.plan({ power, rating, door: flags[FLAGS.door] ?? '', attack, ammoType,
      originalRating: flags[FLAGS.base] ?? rating, impact: wall.impact, pxPerMetre: SR3EWallBarrier.pxPerMetre(scene), segment: doc.c });
    if (!plan.changes) return `<div style="font-size:11px;color:var(--sr-muted);margin-top:4px">🧱 The wall holds — the Power is under half its adjusted rating (SR3 p.124).</div>`;
    const what = plan.holes > 0
      ? `a ${plan.holes === 0.5 ? '½-metre' : `${plan.holes}-metre`} hole is opened and the rating drops ${rating} → ${plan.newRating}`
      : `the wall is damaged: rating ${rating} → ${plan.newRating}`;
    const json = JSON.stringify({ sceneId: wall.sceneId, wallId: wall.wallId, impact: wall.impact, power, attack, ammoType, rating }).replace(/'/g, '&#39;');
    return `<div class="sr-soak-action"><div style="font-size:11px;color:var(--sr-amber);margin-bottom:2px">🧱 The Barrier Effect Table (SR3 p.124): ${what}.${plan.ammo.note ? ` ${esc(plan.ammo.note)}.` : ''}${plan.opens ? ' 🚪 The door breaks open.' : ''}</div>
      <button class="sr-wall-apply-btn" data-payload='${json}' title="Writes the map wall; nothing happens until you click">🧱 GM: apply to the wall</button></div>`;
  }

  /** The GM's click: write the plan to the wall. Returns false when nothing was written (cancel hands the button back). */
  static async apply(payload) {
    if (!game.user.isGM) { ui.notifications.warn('Only the GM changes a wall.'); return false; }
    const scene = game.scenes.get(payload.sceneId);
    const doc = scene?.walls?.get(payload.wallId);
    if (!doc) { ui.notifications.warn('That wall is no longer on the scene.'); return false; }
    const flags = foundry.utils.deepClone(doc.flags?.[NS] ?? {});
    const read = WallBarrier.read(flags, SR3EWallBarrier.sceneDefault(scene));
    // The rating the card was worked out on (the GM may have typed over the wall's), else the wall's own.
    const rating = payload.rating ?? read.rating;
    if (rating == null) { ui.notifications.warn('That wall has no Barrier Rating.'); return false; }
    const base = flags[FLAGS.base] ?? rating;
    const plan = WallBarrier.plan({ power: payload.power, rating, door: read.door, attack: payload.attack, ammoType: payload.ammoType,
      originalRating: base, impact: payload.impact, pxPerMetre: SR3EWallBarrier.pxPerMetre(scene), segment: doc.c });
    if (!plan.changes) { ui.notifications.info('The wall holds — nothing to apply.'); return false; }

    const OPEN = CONST.WALL_DOOR_STATES?.OPEN ?? 1;
    const isDoor = (doc.door ?? 0) !== 0;
    const door = plan.opens && isDoor ? { ds: OPEN } : {};
    const baseFlags = { ...flags, [FLAGS.base]: base };
    let summary;
    if (!plan.split) {
      await doc.update({ ...door, [`flags.${NS}.${FLAGS.rating}`]: plan.newRating, [`flags.${NS}.${FLAGS.base}`]: base });
      summary = `Barrier Rating ${rating} → ${plan.newRating}`;
    } else {
      const group = flags[FLAGS.group] ?? foundry.utils.randomID();
      const raw = doc.toObject();
      delete raw._id;
      const original = flags[FLAGS.original] ?? foundry.utils.deepClone(raw);
      if (!flags[FLAGS.original] && original.flags?.[NS]) {
        for (const k of [FLAGS.original, FLAGS.group]) delete original.flags[NS][k];
      }
      const keep = WallBarrier.pieceFlags(baseFlags, plan.newRating, original, group);
      const { pieces, kind } = plan.split;
      if (kind === 'whole') {
        // Shorter than the hole: nothing remains to stand — the wall stops blocking, and still holds the original to restore.
        await doc.update({ move: CONST.WALL_MOVEMENT_TYPES?.NONE ?? 0, sight: 0, light: 0, sound: 0, ...door, flags: { [NS]: keep } });
        summary = `the whole ${plan.split.length.toFixed(0)}-pixel wall is opened`;
      } else {
        const [first, ...rest] = pieces;
        await doc.update({ c: first.map(n => Math.round(n * 100) / 100), ...door, flags: { [NS]: keep } });
        if (rest.length) {
          const extra = foundry.utils.deepClone(raw);
          extra.c = rest[0].map(n => Math.round(n * 100) / 100);
          extra.flags = { ...(extra.flags ?? {}), [NS]: keep };
          Object.assign(extra, door);
          await scene.createEmbeddedDocuments('Wall', [extra]);
        }
        summary = `${plan.holes === 0.5 ? 'a ½-metre hole' : `${plan.holes} metres of hole`} opened; Barrier Rating ${rating} → ${plan.newRating}`;
      }
      const restore = JSON.stringify({ sceneId: scene.id, group }).replace(/'/g, '&#39;');
      await ChatMessage.create({
        speaker: { alias: 'GM' },
        content: `<div class="sr-roll-card"><div class="sr-roll-header">🧱 The wall is breached</div>
          <div class="sr-staging-result" style="font-size:12px">${esc(summary)}${plan.opens ? ' — the door breaks open' : ''}. The wall was split around the impact point, not deleted.</div>
          <div class="sr-soak-action"><button class="sr-wall-restore-btn" data-payload='${restore}' title="Puts the original wall back; the Barrier Rating returns to what it was">↩ GM: restore the wall</button></div></div>`,
        style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      });
      return true;
    }
    await ChatMessage.create({
      speaker: { alias: 'GM' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🧱 The wall is damaged</div>
        <div class="sr-staging-result" style="font-size:12px">${esc(summary)}${plan.opens ? ' — 🚪 the door breaks open' : ''}.</div></div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
    return true;
  }

  /** Groups of wall pieces from holes not yet restored: `[group, ...]`. */
  static holeGroups(scene) {
    return [...new Set([...(scene?.walls ?? [])].map(w => w.flags?.[NS]?.[FLAGS.group]).filter(Boolean))];
  }

  /** ↩ Put a breached wall back. */
  static async restore({ sceneId, group }) {
    if (!game.user.isGM) { ui.notifications.warn('Only the GM changes a wall.'); return false; }
    const scene = game.scenes.get(sceneId);
    const plan = WallBarrier.restore([...(scene?.walls ?? [])].map(w => ({ id: w.id, flags: w.flags?.[NS] })), group);
    if (!plan) { ui.notifications.warn('No record of that wall was found (already restored?).'); return false; }
    await scene.deleteEmbeddedDocuments('Wall', plan.remove);
    await scene.createEmbeddedDocuments('Wall', [plan.create]);
    ui.notifications.info('The wall is back as it was.');
    return true;
  }
}
