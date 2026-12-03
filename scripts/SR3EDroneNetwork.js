/**
 * Drones from a deck — the rigger's network panel (TODO 231). Rules: `data/drone-network.mjs`.
 *
 * Drawn on the rigger's Vehicles tab under the vehicle rows; one sheet action, `droneNet`, dispatches on
 * `data-op`. Warn, never refuse: over-cap lists, out-of-range drones and unaffiliated rolls get a ⚠.
 * Deck actions charge the action ledger (only in the rigger's own phase — SR3EActionLedger.charge).
 *
 * ⚠ The VCR/RCD/Auto mode buttons (and which drone is primary) stay with the sheet and TODO 237.
 */
import { DroneNetwork, DECK_ACTIONS, DIFFICULTY, RANGE_MODS, RC_DECK_FLUX } from './data/drone-network.mjs';
import { actorFrom } from './data/actor-ref.mjs';

const esc = s => foundry.utils.escapeHTML(String(s ?? ''));

export class SR3EDroneNetwork {
  /** "combatId|round" for the active combat, '' outside one. */
  static turnKey() {
    const c = game.combat;
    return c?.started ? `${c.id}|${c.round}` : '';
  }

  /** Drones run from a deck by this rigger: linked vehicles in RCD or VCR. */
  static drones(rigger) {
    return game.actors?.filter(a => a.type === 'vehicle' && a.system?.driverActorId === rigger.id
      && ['rcd', 'vcr'].includes(a.system?.controlMode)) ?? [];
  }

  /** The ECCM rating in use: the panel's field, else an owned Remote Control ECCM item's rating. */
  static eccmRating(rigger) {
    const set = rigger.system?.ew?.range?.eccm ?? 0;
    if (set) return set;
    const item = rigger.items?.find(i => /remote[- ]control eccm/i.test(i.name));
    return item ? (item.system?.rating ?? 0) : 0;
  }

  static flux(rigger) {
    const ew = rigger.system?.ew ?? {};
    const base = (ew.fluxRating ?? 0) || RC_DECK_FLUX;
    return DroneNetwork.effectiveFlux(base, ew.range ?? {}, SR3EDroneNetwork.eccmRating(rigger));
  }

  /** Canvas distance in metres between the rigger's and the drone's tokens on this scene, or null. */
  static distance(rigger, drone) {
    const a = rigger.getActiveTokens?.()[0];
    const b = drone.getActiveTokens?.()[0];
    if (!a || !b || !canvas?.grid) return null;
    try { return Math.round(canvas.grid.measurePath([a.center, b.center]).distance); } catch { return null; }
  }

  /** Warn (notification only) when a drone acts off the network — called by its weapon / sensor / command rolls. */
  static warnIfOffNetwork(drone, weapon = null) {
    const sys = drone?.system ?? {};
    const fromDeck = !!sys.driverActorId && ['rcd', 'vcr'].includes(sys.controlMode);
    const msgs = [];
    const w = DroneNetwork.actWarning({ fromDeck, affiliated: sys.network?.affiliated,
      affiliatedAt: sys.network?.affiliatedAt, now: SR3EDroneNetwork.turnKey() });
    if (w) msgs.push(`${drone.name}: ${w}`);
    if (fromDeck && weapon && sys.network?.armedWeaponId && sys.network.armedWeaponId !== weapon.id)
      msgs.push(`${drone.name}: ${weapon.name} is not the armed weapon system — one armed at a time (SR3 p.156)`);
    if (fromDeck && sys.driverActorId) {
      const rigger = actorFrom(sys.driverActorId);
      if (rigger && !DroneNetwork.isAdapted(sys)) msgs.push(`${drone.name}: not adapted for rigger control (SR3 p.306)`);
    }
    msgs.forEach(m => ui.notifications.warn(`⚠ ${m}`));
    return msgs;
  }

  /** The panel HTML for the rigger's Vehicles tab. */
  static panel(rigger) {
    const ew = rigger.system?.ew ?? {};
    const deck = ew.deckRating ?? 0;
    const drones = game.actors?.filter(a => a.type === 'vehicle' && a.system?.driverActorId === rigger.id) ?? [];
    if (!deck && !drones.some(d => ['rcd', 'vcr'].includes(d.system?.controlMode))) return '';
    const subscribed = drones.filter(d => d.system?.network?.subscribed).length;
    const affiliated = drones.filter(d => d.system?.network?.affiliated).length;
    const warns = DroneNetwork.networkWarnings({ deckRating: deck, subscribed, affiliated });
    const flux = SR3EDroneNetwork.flux(rigger);
    const range = DroneNetwork.rangeMeters(flux);
    const eccm = SR3EDroneNetwork.eccmRating(rigger);
    const r = ew.range ?? {};

    const mods = RANGE_MODS.map(m => `
      <label class="sr-dn-mod"><input type="checkbox" name="system.ew.range.${m.key}" ${r[m.key] ? 'checked' : ''}/>
        ${esc(m.label)} (${m.mod > 0 ? '+' : ''}${m.mod})</label>`).join('');

    const rows = drones.map(d => {
      const n = d.system?.network ?? {};
      const dist = SR3EDroneNetwork.distance(rigger, d);
      const out = dist != null && dist > range;
      const flags = [
        !DroneNetwork.isAdapted(d.system) ? '<span class="sr-dn-warn" title="Not adapted for rigger control — SR3 p.306">⚠ not adapted</span>' : '',
        out ? `<span class="sr-dn-warn" title="Beyond the deck's ${DroneNetwork.formatRange(range)} (SR3 p.137)">⚠ out of range</span>` : '',
        n.affiliated && !n.subscribed ? '<span class="sr-dn-warn" title="Affiliated drones come from the subscriber list (SR3 p.156)">⚠ not subscribed</span>' : '',
      ].join(' ');
      const weapons = d.items.filter(i => i.type === 'vehicleweapon');
      const btn = (op, label, title, on = false) =>
        `<button type="button" class="sr-dn-btn${on ? ' sr-dn-on' : ''}" data-action="droneNet" data-op="${op}"
                 data-actor-id="${d.id}" title="${esc(title)}">${label}</button>`;
      const cost = k => `${DECK_ACTIONS[k].label} — ${DECK_ACTIONS[k].cost} action, ${DECK_ACTIONS[k].page}`;
      return `<div class="sr-dn-row">
        <span class="sr-dn-name">${esc(d.name)} ${flags}</span>
        <span class="sr-dn-dist">${dist != null ? `${dist} m` : '—'}</span>
        ${btn('subscribe', n.subscribed ? 'Listed' : 'List', 'On the deck\'s subscriber list (no action) — SR3 p.156', n.subscribed)}
        ${btn('affiliate', n.affiliated ? 'Affiliated' : 'Affiliate', cost('affiliate'), n.affiliated)}
        ${btn('sensors', 'Sens', cost('sensors'), n.sensorsOn ?? true)}
        ${btn('ecm', 'ECM', cost('ecm'), n.ecmOn)}
        ${weapons.length ? `<select class="sr-dn-arm" data-actor-id="${d.id}" title="${esc(cost('arm'))}">
          <option value="">— unarmed —</option>
          ${weapons.map(w => `<option value="${w.id}" ${n.armedWeaponId === w.id ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}
        </select>` : ''}
        ${btn('status', 'Status', cost('status'))}
        ${btn('passive', 'Passive', 'Passive Sensor Test — Pilot Rating for Intelligence, SR3 p.136')}
        ${btn('active', 'Active', 'Active Sensor Test — Sensor Rating vs Signature, SR3 p.136')}
        ${btn('command', 'Command', cost('command'))}
      </div>`;
    }).join('');

    return `<div class="sr-dn-panel">
      <div class="sr-dn-head"><strong>Remote-control network</strong>
        <span>Deck ${deck} · listed ${subscribed}/${DroneNetwork.subscriberCap(deck)} · affiliated ${affiliated}/${DroneNetwork.controlCap(deck)}</span>
        <span title="SR3 p.136-137">Flux ${flux} → ${DroneNetwork.formatRange(range)}</span></div>
      ${warns.map(w => `<div class="sr-dn-warn">⚠ ${esc(w)}</div>`).join('')}
      <div class="sr-dn-mods">${mods}
        <label class="sr-dn-mod">ECCM <input type="number" min="0" style="width:3em" name="system.ew.range.eccm" value="${r.eccm ?? 0}"/>
          ${!r.eccm && eccm ? `(item: ${eccm})` : ''} (−rating÷2)</label></div>
      ${rows}
    </div>`;
  }

  /** Wire the arm-weapon selects (a Free Action) after render. */
  static wire(sheet, root) {
    root.querySelectorAll('.sr-dn-arm').forEach(sel => sel.addEventListener('change', async ev => {
      ev.stopPropagation();
      const d = game.actors.get(sel.dataset.actorId);
      if (!d) return;
      await d.update({ 'system.network.armedWeaponId': sel.value });
      SR3EDroneNetwork.charge(sheet.actor, 'arm', d.name);
    }));
  }

  static charge(rigger, op, what) {
    const a = DECK_ACTIONS[op];
    if (a) game.sr3e.SR3EActionLedger?.charge(rigger, a.ledger, `${a.label}: ${what}`);
  }

  /** The sheet action. `this` is the sheet. */
  static async onAction(event, target) {
    event.preventDefault?.();
    const rigger = this.actor;
    const d = game.actors.get(target.dataset.actorId);
    if (!rigger || !d) return;
    const n = d.system?.network ?? {};
    switch (target.dataset.op) {
      case 'subscribe':
        return d.update({ 'system.network.subscribed': !n.subscribed });
      case 'affiliate':
        await d.update({ 'system.network.affiliated': !n.affiliated,
          'system.network.affiliatedAt': n.affiliated ? '' : SR3EDroneNetwork.turnKey() });
        return SR3EDroneNetwork.charge(rigger, 'affiliate', d.name);
      case 'sensors':
        await d.update({ 'system.network.sensorsOn': !(n.sensorsOn ?? true) });
        return SR3EDroneNetwork.charge(rigger, 'sensors', d.name);
      case 'ecm':
        await d.update({ 'system.network.ecmOn': !n.ecmOn });
        return SR3EDroneNetwork.charge(rigger, 'ecm', d.name);
      case 'status':
        SR3EDroneNetwork.charge(rigger, 'status', d.name);
        return SR3EDroneNetwork.statusReport(d);
      case 'passive':
      case 'active':
        return SR3EDroneNetwork.sensorTest(d, target.dataset.op);
      case 'command':
        return SR3EDroneNetwork.command(rigger, d);
    }
  }

  static async statusReport(d) {
    const sys = d.system ?? {};
    const armed = d.items.get(sys.network?.armedWeaponId ?? '')?.name ?? 'none';
    const content = `<div class="sr3e-card"><strong>📡 Status report — ${esc(d.name)}</strong> <em>(SR3 p.156)</em>
      <div>Damage: ${sys.damage?.value ?? 0} boxes · Speed ${sys.attributes?.speed?.value ?? sys.attributes?.speed?.base ?? 0}</div>
      <div>Sensors ${(sys.network?.sensorsOn ?? true) ? 'on' : 'off'} · ECM/ECCM ${sys.network?.ecmOn ? 'on' : 'off'} · armed: ${esc(armed)}</div>
      <div>Position, heading and current orders: the GM's to tell.</div></div>`;
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: d }), content,
      whisper: game.users.filter(u => u.isGM || d.testUserPermission(u, 'OWNER')).map(u => u.id) });
  }

  /** The difficulty picker + editable TN, shared by the command and sensor dialogs (SR3 p.92). */
  static _tnFields(start = 'average', tn = null) {
    return `<label>Difficulty (SR3 p.92)
        <select id="dn-diff">${DIFFICULTY.map(x => `<option value="${x.key}" ${x.key === start ? 'selected' : ''}>${esc(x.label)} — ${x.tn}</option>`).join('')}</select></label>
      <label>TN <input type="number" id="dn-tn" min="2" value="${tn ?? DroneNetwork.difficultyTN(start)}" style="width:4em"/></label>`;
  }

  static _wireTn(_app, html) {
    const sel = html.querySelector('#dn-diff'); const tn = html.querySelector('#dn-tn');
    sel?.addEventListener('change', () => { tn.value = DroneNetwork.difficultyTN(sel.value); });
  }

  /** Passive (Pilot) / Active (Sensor) Sensor Test for a drone — SR3 p.136. */
  static async sensorTest(d, kind) {
    const attr = d.system?.attributes ?? {};
    const dice = DroneNetwork.sensorDice(kind, { pilot: attr.pilot?.value ?? attr.pilot?.base, sensor: attr.sensor?.value ?? attr.sensor?.base });
    if (!(d.system?.network?.sensorsOn ?? true)) ui.notifications.warn(`⚠ ${d.name}'s sensors are switched off (SR3 p.156)`);
    SR3EDroneNetwork.warnIfOffNetwork(d);
    const what = kind === 'active' ? 'Active Sensor Test — Sensor Rating; TN = target Signature + modifiers'
      : 'Passive Sensor Test — Pilot Rating for Intelligence, as a Perception Test';
    let tn = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${d.name}: ${kind === 'active' ? 'Active' : 'Passive'} Sensor Test` },
      content: `<p>${what} (SR3 p.136). ${dice} dice.</p>${SR3EDroneNetwork._tnFields()}`,
      buttons: [
        { label: 'Roll', action: 'roll', default: true,
          callback: (_e, _b, dialog) => { tn = parseInt(dialog.element.querySelector('#dn-tn')?.value) || 4; } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_event, dialog) => SR3EDroneNetwork._wireTn(dialog, dialog.element),
    });
    if (tn == null) return null;
    return d.rollPool(dice, tn, `${kind === 'active' ? 'Active' : 'Passive'} Sensor Test (SR3 p.136)`);
  }

  /** Issue a Command: a Complex Action; the drone's Comprehension Test is its Pilot Rating vs the GM's TN (SR3 p.157). */
  static async command(rigger, d) {
    const pilot = d.system?.attributes?.pilot?.value ?? d.system?.attributes?.pilot?.base ?? 0;
    SR3EDroneNetwork.warnIfOffNetwork(d);
    const jumpedElsewhere = SR3EDroneNetwork.drones(rigger).some(o => o.id !== d.id && o.system?.controlMode === 'vcr');
    let tn = null; let order = '';
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Command ${d.name}` },
      content: `<p>One sentence. The drone rolls Pilot ${pilot}; one success and it carries the order out (SR3 p.157).
        ${jumpedElsewhere ? '<br>⚠ Jumped into another drone: +2 to this Comprehension Test (SR3 p.154).' : ''}</p>
        <label>Order <input type="text" id="dn-order" style="width:100%"/></label>
        ${SR3EDroneNetwork._tnFields('average', DroneNetwork.difficultyTN('average') + (jumpedElsewhere ? 2 : 0))}`,
      buttons: [
        { label: 'Roll', action: 'roll', default: true, callback: (_e, _b, dialog) => {
          tn = parseInt(dialog.element.querySelector('#dn-tn')?.value) || 4;
          order = dialog.element.querySelector('#dn-order')?.value ?? '';
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_event, dialog) => {
        SR3EDroneNetwork._wireTn(dialog, dialog.element);
        dialog.element.querySelector('#dn-order')?.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
        if (jumpedElsewhere) {
          const sel = dialog.element.querySelector('#dn-diff'); const tnEl = dialog.element.querySelector('#dn-tn');
          sel?.addEventListener('change', () => { tnEl.value = DroneNetwork.difficultyTN(sel.value) + 2; });
        }
      },
    });
    if (tn == null) return null;
    SR3EDroneNetwork.charge(rigger, 'command', d.name);
    return d.rollPool(pilot, tn, `Comprehension Test${order ? `: “${esc(order)}”` : ''} (SR3 p.157)`);
  }
}
