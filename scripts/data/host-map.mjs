/**
 * The visual host map — the drawable model · TODO 307 phase 1 (Defragged). Pure: no Foundry globals.
 *
 * Host + its IC + the deckers on it → one plain object the window draws as SVG. It SHOWS state and the window offers
 * the existing buttons; nothing here (or there) resolves anything (design ethos: offer, never apply). Not a minigame
 * (TODO 120 ruling 2: any minigame is cosmetic only).
 */

/** Node box sizes by icon shape — the host sheet's own (`_nodeCentre`), so both draw the same map. */
export const SHAPE_W = { rectangle: 80, hexagon: 60, square: 60, circle: 60, doubleHexagon: 72, triangle: 70 };
export const SHAPE_H = { rectangle: 50, hexagon: 60, square: 60, circle: 60, doubleHexagon: 72, triangle: 65 };

export const ALERT = ['Passive', 'Active Alert', 'Full Alert'];

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

export const HostMap = {
  SHAPE_W, SHAPE_H, ALERT,

  /** A node's centre on the map. */
  centre(node) {
    const w = SHAPE_W[node?.iconShape] ?? 60, h = SHAPE_H[node?.iconShape] ?? 60;
    return { cx: num(node?.x) + w / 2, cy: num(node?.y) + h / 2 };
  },

  /** The 10-box Overwatch track: each box 'filled' | 'empty', box 10 the Convergence box (MDF p.23-24). */
  track(current) {
    const c = Math.max(0, Math.min(10, Math.floor(num(current))));
    return Array.from({ length: 10 }, (_, i) => ({ n: i + 1, filled: i < c, convergence: i === 9 }));
  },

  /**
   * Build the model.
   * @param {object} host   host actor data: { id, name, system }
   * @param {object[]} ic   IC/agent actors on or stocked by the host: { id, name, type, system }
   * @param {object[]} users  decker actors with `activeHostId` = the host: { id, name, system }
   */
  build(host, ic = [], users = []) {
    const s = host?.system ?? {};
    const nodes = (s.nodes ?? []).map(n => ({ id: n.id, label: n.abbreviation || n.name || '?', shape: n.iconShape ?? 'circle',
      ...HostMap.centre(n) }));
    const at = new Map(nodes.map(n => [n.id, n]));
    const pathways = (s.pathways ?? []).filter(p => at.has(p.fromId) && at.has(p.toId))
      .map(p => ({ from: at.get(p.fromId), to: at.get(p.toId), blocked: !!p.blocked }));
    const stocked = new Set((s.stockedIC ?? []).map(r => r.actorId).filter(Boolean));
    const icons = ic.map(a => {
      const deployed = a.type === 'agent' || (a.system?.deployed === true && a.system?.activeHostId === host.id);
      return { id: a.id, name: a.name, kind: 'ic', rating: num(a.system?.rating, 1), state: deployed ? 'deployed' : 'stocked',
        nodeId: deployed ? (a.system?.currentMatrixNode || '') : '', stocked: stocked.has(a.id) };
    });
    const deckers = users.map(a => ({ id: a.id, name: a.name, kind: 'decker', mode: a.system?.matrixUserMode || '—',
      nodeId: a.system?.currentMatrixNode || '' }));
    // Spread several icons on one node so none hides another.
    const onNode = {};
    for (const icon of [...icons.filter(i => i.state === 'deployed'), ...deckers]) {
      const n = at.get(icon.nodeId);
      if (!n) { icon.x = null; icon.y = null; continue; }
      const k = (onNode[n.id] = (onNode[n.id] ?? -1) + 1);
      icon.x = n.cx + 34 + 16 * k;
      icon.y = n.cy - 18 + (icon.kind === 'decker' ? 30 : 0);
    }
    const alert = Math.max(0, Math.min(2, Math.floor(num(s.alertCount))));
    return {
      hostId: host?.id, name: host?.name ?? 'Host',
      sysSec: `${num(s.systemRating, 6)}/${s.securityTierName ?? 'Green'}(${num(s.securityTierThreshold, 2)})`,
      tierColor: s.securityTierColor ?? '#00AA00',
      overwatch: num(s.overwatchCurrent), track: HostMap.track(s.overwatchCurrent),
      alert, alertLabel: ALERT[alert],
      nodes, pathways,
      ic: icons, deckers,
      offMap: [...icons, ...deckers].filter(i => (i.state ?? 'deployed') === 'deployed' && i.x === null),
    };
  },

  /** Which actor updates should redraw this host's map: the host, its IC, its deckers. */
  watches(hostId, actor) {
    if (!actor) return false;
    if (actor.id === hostId) return true;
    return actor.system?.activeHostId === hostId || actor.type === 'ic' || actor.type === 'agent';
  },
};
