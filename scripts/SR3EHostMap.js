/**
 * The visual host map — TODO 307 phase 1 (Matrix Defragged). One ApplicationV2 window per host, drawn as SVG from
 * `HostMap.build` (`scripts/data/host-map.mjs`, pure, tested): the host's nodes and pathways, its IC (deployed on their
 * node, stocked in a list), the logged-on deckers with their user mode, the Overwatch track and the alert state.
 *
 * It SHOWS state and OFFERS the existing buttons — clicking an IC opens its sheet; the GM's ⚔ beside a deployed IC
 * opens that IC's own attack dialog. Nothing here rolls on its own or resolves an outcome (design ethos). Live: it
 * redraws when the host, an IC or a decker on it updates. Opened from the host sheet (🗺 Map) or a GM's chat card.
 */
import { HostMap } from './data/host-map.mjs';
import { actorFrom } from './data/actor-ref.mjs';

const esc = s => foundry.utils.escapeHTML(String(s ?? ''));

export class SR3EHostMap extends foundry.applications.api.ApplicationV2 {
  static DEFAULT_OPTIONS = {
    classes:  ['sr3e', 'sr3e-host-map'],
    tag:      'div',
    window:   { title: 'Host map', resizable: true },
    position: { width: 760, height: 620 },
    actions:  {
      openIC:   SR3EHostMap._onOpenIC,
      attackIC: SR3EHostMap._onAttackIC,
    },
  };

  /** One window per host. */
  static instances = new Map();

  static open(hostId) {
    const host = actorFrom(hostId);
    if (!host) return ui.notifications.warn('That host no longer exists.');
    let app = SR3EHostMap.instances.get(host.id);
    if (!app || app.rendered === false) {
      app = new SR3EHostMap({ id: `sr3e-host-map-${host.id}` });
      app.hostId = host.id;
      SR3EHostMap.instances.set(host.id, app);
    }
    app.render(true);
    return app;
  }

  /** `updateActor` → redraw every open map this actor belongs on (host, IC, deckers on it — or that just left it). */
  static onActorUpdate(actor, changed) {
    for (const app of SR3EHostMap.instances.values()) {
      if (!app.rendered) continue;
      const left = changed?.system && 'activeHostId' in changed.system;
      if (HostMap.watches(app.hostId, actor) || left) app.render();
    }
  }

  get title() { return `🗺 ${actorFrom(this.hostId)?.name ?? 'Host'} — host map`; }

  /** The model: the host, every IC/agent on it or stocked by it, every decker on it. */
  _model() {
    const host = actorFrom(this.hostId);
    if (!host) return null;
    const stockedIds = new Set((host.system.stockedIC ?? []).map(r => r.actorId).filter(Boolean));
    const ic = game.actors.contents.filter(a => game.sr3e.isLiveActor(a) && (a.type === 'ic' || a.type === 'agent')
      && (a.system?.activeHostId === host.id || stockedIds.has(a.id)));
    const users = game.actors.contents.filter(a => game.sr3e.isLiveActor(a) && (a.type === 'character' || a.type === 'npc') && a.system?.activeHostId === host.id);
    return HostMap.build(host, ic, users);
  }

  async _renderHTML() {
    const div = document.createElement('div');
    div.style.cssText = 'flex:1;min-height:0;display:flex;flex-direction:column;overflow:auto;';
    div.innerHTML = this._build(this._model());
    return div;
  }

  _replaceHTML(result, content) { content.replaceChildren(result); }

  _build(m) {
    if (!m) return '<p style="padding:8px">The host is gone.</p>';
    const gm = game.user.isGM;
    const lines = m.pathways.map(p => `<line x1="${p.from.cx}" y1="${p.from.cy}" x2="${p.to.cx}" y2="${p.to.cy}"
      stroke="${p.blocked ? 'var(--sr-red)' : 'var(--sr-border-hi, #567)'}" stroke-width="2" ${p.blocked ? 'stroke-dasharray="6 4"' : ''}/>`).join('');
    const nodes = m.nodes.map(n => `<g><circle cx="${n.cx}" cy="${n.cy}" r="28" fill="var(--sr-card, #1c2230)" stroke="${esc(m.tierColor)}" stroke-width="2"/>
      <text x="${n.cx}" y="${n.cy + 4}" text-anchor="middle" font-size="12" fill="var(--sr-text, #ddd)">${esc(n.label)}</text></g>`).join('');
    const ics = m.ic.filter(i => i.state === 'deployed' && i.x !== null).map(i => `<g class="sr3e-hm-ic" data-action="openIC" data-actor-id="${i.id}" style="cursor:pointer">
      <title>${esc(i.name)} (Rating ${i.rating}) — click for its sheet</title>
      <rect x="${i.x - 7}" y="${i.y - 7}" width="14" height="14" fill="var(--sr-red, #c33)" transform="rotate(45 ${i.x} ${i.y})"/></g>`).join('');
    const deckers = m.deckers.filter(d => d.x !== null).map(d => `<g><title>${esc(d.name)} — ${esc(d.mode)}</title>
      <circle cx="${d.x}" cy="${d.y}" r="7" fill="var(--sr-accent, #39f)"/></g>`).join('');
    const track = m.track.map(b => `<span title="${b.convergence ? 'Convergence' : `Overwatch ${b.n}`}" style="display:inline-block;width:16px;height:16px;margin-right:2px;
      border:1px solid ${b.convergence ? 'var(--sr-gold)' : 'var(--sr-border)'};background:${b.filled ? (b.n >= 7 ? 'var(--sr-red)' : b.n >= 4 ? 'var(--sr-amber)' : 'var(--sr-green)') : 'transparent'}"></span>`).join('');
    const row = i => `<li>${i.kind === 'ic' ? '◆' : '●'} <a data-action="${i.kind === 'ic' ? 'openIC' : ''}" data-actor-id="${i.id}">${esc(i.name)}</a>
      ${i.kind === 'ic' ? `R${i.rating} · ${i.state}` : esc(i.mode)}
      ${gm && i.kind === 'ic' && i.state === 'deployed' && actorFrom(i.id)?.type === 'ic' ? `<button type="button" class="btn-xs" data-action="attackIC" data-actor-id="${i.id}" title="Open this IC's attack dialog">⚔</button>` : ''}</li>`;
    return `<div class="sr3e-host-map-inner" style="padding:6px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <strong style="color:${esc(m.tierColor)}">${esc(m.name)} · ${esc(m.sysSec)}</strong>
        <span class="host-alert-${m.alert}">${esc(m.alertLabel)}</span>
      </div>
      <div style="margin:4px 0">Overwatch ${m.overwatch}/10 ${track}</div>
      <svg viewBox="0 0 700 460" width="100%" style="max-height:440px;background:var(--sr-bg, #0d1118);border:1px solid var(--sr-border)">${lines}${nodes}${ics}${deckers}</svg>
      <div style="display:flex;gap:16px;margin-top:6px;font-size:12px">
        <div><strong>Deckers</strong><ul style="margin:2px 0;padding-left:16px">${m.deckers.map(row).join('') || '<li>none</li>'}</ul></div>
        <div><strong>IC</strong><ul style="margin:2px 0;padding-left:16px">${m.ic.map(row).join('') || '<li>none</li>'}</ul></div>
      </div>
      ${m.offMap.length ? `<div style="font-size:11px;color:var(--sr-amber)">⚠ Not on a node: ${m.offMap.map(i => esc(i.name)).join(', ')}</div>` : ''}
      <div style="font-size:10px;color:var(--sr-muted)">Shows the host; rolls nothing (TODO 307).</div>
    </div>`;
  }

  static _onOpenIC(_ev, target) {
    actorFrom(target.dataset.actorId)?.sheet?.render(true);
  }

  /** GM only: the IC's own attack dialog — the same one its sheet and turn card open. */
  static async _onAttackIC(_ev, target) {
    if (!game.user.isGM) return;
    const ic = actorFrom(target.dataset.actorId);
    if (ic?.type === 'ic') await ic.rollICAttack();
  }
}
