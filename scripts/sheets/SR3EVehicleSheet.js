import { vcrLevel, displayName } from '../data/item-rating.mjs';
import { DroneNetwork } from '../data/drone-network.mjs';
import { CyberCapacity } from '../data/cyber-capacity.mjs';
import { VehicleBudget } from '../data/vehicle-budget.mjs';
import { VehicleMounts } from '../data/vehicle-mounts.mjs';
import { VehicleWeaponRecoil } from '../data/vehicle-weapon-recoil.mjs';
import { VehicleMods, vehicleStat } from '../data/vehicle-mods.mjs';
import { Rigging } from '../data/rigging.mjs';
import { AstralPerception } from '../data/astral-perception.mjs';
import { PrimaryDrone } from '../data/primary-drone.mjs';
import { StallSpeed } from '../data/stall-speed.mjs';
import { ActorRef, actorFrom, actorRef } from '../data/actor-ref.mjs';
import { ConditionMonitor } from '../data/condition-monitor.mjs';
import { VehicleIcons } from '../data/vehicle-icons.mjs';
import { OffRoad } from '../data/off-road.mjs';
import { EdgesFlaws } from '../data/edges-flaws.mjs';   // ⚖ Vehicle Empathy (TODO 434)

/** The stats `vehicle-mods.mjs` changes, as the Mods tab names them. */
const LABELS = { armor: 'Armor', handling: 'Handling', handlingOffRoad: 'Off-road Handling', speed: 'Speed', accel: 'Acceleration',
  sig: 'Signature', load: 'Load', pilot: 'Pilot', autonav: 'Autonav', sensor: 'Sensor', ecm: 'ECM', eccm: 'ECCM' };

export class SR3EVehicleSheet extends foundry.applications.sheets.ActorSheetV2 {

  _activeTab = 'stats';

  static DEFAULT_OPTIONS = {
    classes: ['sr3e', 'sheet', 'actor', 'vehicle'],
    tag: 'form',
    position: { width: 680, height: 680 },
    resizable: true,
    window: { resizable: true },
    form: {
      submitOnChange: true,
      closeOnSubmit: false,
    },
    actions: {
      switchTab:      SR3EVehicleSheet._onSwitchTab,
      damageBox:      SR3EVehicleSheet._onDamageBox,
      applyDamage:    SR3EVehicleSheet._onApplyDamage,
      healDamage:     SR3EVehicleSheet._onHealDamage,
      itemCreate:     SR3EVehicleSheet._onItemCreate,
      itemEdit:       SR3EVehicleSheet._onItemEdit,
      itemDelete:     SR3EVehicleSheet._onItemDelete,
      rollContested:  SR3EVehicleSheet._onRollContested,
      drivingTest:    SR3EVehicleSheet._onDrivingTest,
      crash:          SR3EVehicleSheet._onCrash,
      collision:      SR3EVehicleSheet._onCollision,
      addPassenger:    SR3EVehicleSheet._onAddPassenger,
      removePassenger: SR3EVehicleSheet._onRemovePassenger,
      droneComprehension: SR3EVehicleSheet._onDroneComprehension,
      openPilot:      SR3EVehicleSheet._onOpenPilot,
      rollWeapon:     SR3EVehicleSheet._onRollWeapon,
      rollMelee:      SR3EVehicleSheet._onRollMelee,
      setVcrMode:      SR3EVehicleSheet._onSetVcrMode,
      setRcdMode:      SR3EVehicleSheet._onSetRcdMode,
      setAutoMode:     SR3EVehicleSheet._onSetAutoMode,
      toggleTemplate:  SR3EVehicleSheet._onToggleTemplate,
      deployTemplate:  SR3EVehicleSheet._onDeployTemplate,
      markAsLive:      SR3EVehicleSheet._onMarkAsLive,
      openDesign:      SR3EVehicleSheet._onOpenDesign,   // TODO 287 — the 🛠 Vehicle Designer, this vehicle's design
      // Electronic Warfare
      signalBox:           SR3EVehicleSheet._onSignalBox,
      signalInfil:         SR3EVehicleSheet._onSignalInfil,
      signalDamage:        SR3EVehicleSheet._onSignalDamage,
      recalcFootprint:     SR3EVehicleSheet._onRecalcFootprint,
      mijiAttack:          SR3EVehicleSheet._onMijiAttack,
      infiltrate:          SR3EVehicleSheet._onInfiltrate,
      detectInfiltration:  SR3EVehicleSheet._onDetectInfiltration,
      advanceInfiltration: SR3EVehicleSheet._onAdvanceInfiltration,
      eccmRepair:          SR3EVehicleSheet._onEccmRepair,
      reduceFootprint:     SR3EVehicleSheet._onReduceFootprint,
    }
  };

  get title() { return `${this.actor.name} — Vehicle`; }

  async _renderHTML(_context, _options) {
    const actor = this.actor;
    const sys   = actor.system;
    const html  = this._buildSheet(actor, sys);
    const div   = document.createElement('div');
    div.style.cssText = 'flex:1;min-height:0;display:flex;flex-direction:column;';
    div.innerHTML = html;
    return div;
  }

  _replaceHTML(result, content, _options) {
    content.replaceChildren(result);
  }

  // Called by Foundry after every render (initial open AND re-renders).
  _onRender(context, options) {
    super._onRender?.(context, options);
    if (this._selfUpdateHookId) Hooks.off('updateActor', this._selfUpdateHookId);
    this._selfUpdateHookId = Hooks.on('updateActor', (updated) => {
      if (updated.id === this.actor.id) this.render();
    });
    // A weapon's mount (TODO 234): the picker has no form name, so it writes the weapon itself.
    this.element.querySelectorAll('.sr-mount-pick').forEach(sel => sel.addEventListener('change', event => {
      event.stopPropagation();
      this.actor.items.get(sel.dataset.itemId)?.update({ 'system.mountId': sel.value });
    }));
    // A fixed mount's firing arc (TODO 308): a side-firing mount adds its recoil to Handling and calls a Crash Test.
    this.element.querySelectorAll('.sr-arc-pick').forEach(sel => sel.addEventListener('change', event => {
      event.stopPropagation();
      this.actor.items.get(sel.dataset.itemId)?.update({ 'system.arc': sel.value });
    }));
  }

  /** The firing-arc picker on a FIXED mount's row in the Mods tab (SR3 p.307, R3R p.136) — empty for any other mod. */
  _arcPicker(m) {
    if (VehicleMounts.kindOf(m)?.kind !== 'fixed') return '';
    const cur = String(m.system?.arc ?? '') || 'forward';
    const opts = VehicleWeaponRecoil.ARCS.map(a => `<option value="${a}" ${a === cur ? 'selected' : ''}>${a === 'side' ? 'fires to the side' : a === 'rear' ? 'fires to the rear' : 'fires forward'}</option>`);
    return `<select class="sr-arc-pick" data-item-id="${m.id}" data-tooltip="A side-firing fixed mount adds its recoil to Handling and calls a Crash Test (SR3 p.307, R3R p.136)">${opts.join('')}</select>`;
  }

  /** The Mount picker on a weapon row — the vehicle's mounts (R3R pp.135-141), or none. */
  _mountPicker(actor, w) {
    const mounts = actor.items.filter(i => VehicleMounts.kindOf(i));
    if (!mounts.length && !w.system.mountId) return '';
    const cur = String(w.system.mountId ?? '');
    const opts = [`<option value="" ${cur ? '' : 'selected'}>— no mount —</option>`,
      ...mounts.map(m => `<option value="${m.id}" ${m.id === cur ? 'selected' : ''}>${foundry.utils.escapeHTML(displayName(m))}</option>`)];
    if (cur && !mounts.some(m => m.id === cur)) opts.push(`<option value="${cur}" selected>⚠ a mount no longer here</option>`);
    return `<select class="sr-mount-pick" data-item-id="${w.id}" data-tooltip="The mount this weapon sits on (R3R pp.135-141)">${opts.join('')}</select>`;
  }

  _onClose(options) {
    super._onClose?.(options);
    if (this._selfUpdateHookId) {
      Hooks.off('updateActor', this._selfUpdateHookId);
      this._selfUpdateHookId = null;
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Sheet builder                                                       */
  /* ------------------------------------------------------------------ */

  _buildSheet(actor, sys) {
    return `
      <div class="sr3e-inner">
        ${this._header(actor, sys)}
        ${this._tabs()}
        <div class="sheet-body">
          ${this._tabStats(sys)}
          ${this._tabWeapons(actor)}
          ${this._tabMods(actor)}
          ${this._tabEW(actor, sys)}
          ${this._tabNotes(sys)}
        </div>
      </div>`;
  }

  /** TODO 183: a vehicle's class and seats at a glance — its picture stays the model art (the maintainer, 2026-12-04). */
  _classBadge(actor) {
    const b = VehicleIcons.badge(actor);
    if (!b) return '';
    const pips = b.seats <= 8 ? '●'.repeat(b.seats) : `●×${b.seats}`;
    return `<div class="sr3e-vehicle-badge" title="${b.label}, ${b.seats} seat${b.seats === 1 ? '' : 's'}">
        <img src="${b.icon}" alt="${b.label}"/><span class="sr3e-vehicle-seats">${b.seats ? pips : '—'}</span></div>`;
  }

  _header(actor, sys) {
    const attr        = sys.attributes ?? {};
    const dmgMax      = 10;
    const dmgVal      = sys.damage?.value ?? 0;
    const isTemplate  = actor.getFlag('The2ndChumming3e', 'isTemplate');
    const appearsInUI = game.sr3e.isLiveActor(actor);

    const VEHICLE_TYPES = [
      ['car', 'Car'], ['bike', 'Motorcycle'], ['truck', 'Truck'], ['van', 'Van'],
      ['drone', 'Drone'], ['boat', 'Boat'], ['hovercraft', 'Hovercraft'],
      ['aircraft', 'Aircraft'], ['other', 'Other'],
    ];
    const typeOpts = VEHICLE_TYPES.map(([v, l]) =>
      `<option value="${v}" ${sys.vehicleType === v ? 'selected' : ''}>${l}</option>`
    ).join('');

    const _driverActorId = sys.driverActorId?.trim() ?? '';
    const _pilotActor = _driverActorId ? actorFrom(_driverActorId) : null;
    const _pilotName = _pilotActor?.name ?? '';
    const pilotOpts = [
      `<option value="">No pilot</option>`,
      ...game.actors
        .filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a))
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(a => `<option value="${a.id}"${_driverActorId === a.id ? ' selected' : ''}>${a.name}</option>`),
    ].join('');

    const boxes = Array.from({ length: dmgMax }, (_, i) => {
      const n   = i + 1;
      const cls = n <= dmgVal ? 'wound-box filled' : 'wound-box';
      const end = ConditionMonitor.mark('vehicle', n)?.end;
      return `<div class="${cls}" data-action="damageBox" data-box="${n}">${end ? `<span class="sr-cm-mark sr-cm-end">${end.join('<br>')}</span>` : ''}</div>`;
    }).join('');

    const statusBadge = dmgVal >= dmgMax
      ? `<span class="veh-status-badge veh-status-destroyed">⚠ DESTROYED</span>`
      : '';

    return `
      <header class="sheet-header">
        <div class="portrait-wrap">
          <img class="profile-img" src="${actor.img}" title="${actor.name}" data-edit="img"/>
          ${this._classBadge(actor)}
        </div>
        <div class="header-fields">
          <div class="header-top">
            <input class="actor-name" type="text" name="name" value="${foundry.utils.escapeHTML(actor.name ?? "")}" style="flex:1"/>
            ${isTemplate === true
              ? `<span class="sr3e-template-badge">TEMPLATE</span>
                 <button type="button" class="sr3e-template-btn" data-action="deployTemplate" title="Create a working copy with the template flag removed">Deploy Copy</button>
                 <button type="button" class="sr3e-template-btn sr3e-template-btn-remove" data-action="toggleTemplate" title="Remove template flag — vehicle will appear in linking dialogs">Remove Flag</button>`
              : !appearsInUI
                ? `<button type="button" class="sr3e-template-btn sr3e-live-btn" data-action="markAsLive" title="Mark as live vehicle — will appear in linking dialogs">Mark as Live</button>`
                : `<button type="button" class="sr3e-template-btn sr3e-template-mark" data-action="toggleTemplate" title="Mark as template — hides from pilot linking dialogs">Mark as Template</button>`
            }
            <button type="button" class="sr3e-template-btn sr3e-design-btn" data-action="openDesign" title="Open this vehicle's design (R3R Vehicle Design) — re-saving offers the changed stats">🛠 Design</button>
            <label class="inline-field" style="margin-left:10px;">Type
              <select name="system.vehicleType" style="background:var(--sr-surface);color:var(--sr-text);border:1px solid var(--sr-border);border-radius:var(--r);padding:2px 6px;">
                ${typeOpts}
              </select>
            </label>
          </div>
          <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--sr-muted);margin-top:4px;">
            <span>Pilot:</span>
            <select name="system.driverActorId"
              style="flex:1;background:var(--sr-card);border:1px solid var(--sr-border);border-radius:var(--r);color:var(--sr-text);padding:2px 6px;font-size:12px;">
              ${pilotOpts}
            </select>
            ${_pilotActor
              ? `<a data-action="openPilot" title="Open ${_pilotName}'s sheet"
                    style="color:var(--sr-accent);cursor:pointer;font-size:13px;line-height:1;">
                   <i class="fa fa-external-link"></i>
                 </a>`
              : ''}
          </div>
          ${(() => {
            /* Passengers (TODO 74) — who else is aboard, so a crash can reach them without a
             * Chase Scene. Seating is shown for reference; nothing enforces it. */
            const ids  = sys.passengerActorIds ?? [];
            const esc  = s => foundry.utils.escapeHTML(String(s ?? ''));
            const tags = ids.map(id => {
              const a = actorFrom(id);
              return `<span style="display:inline-flex;align-items:center;gap:3px;padding:0 6px;border:1px solid var(--sr-border);border-radius:var(--r);font-size:11px">
                  ${esc(a?.name ?? '(missing actor)')}
                  <a data-action="removePassenger" data-actor-id="${id}" title="Remove" style="cursor:pointer;color:var(--sr-muted)">✕</a>
                </span>`;
            }).join('');
            const addOpts = game.actors
              .filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)
                && a.id !== _driverActorId && !ids.includes(a.id))
              .sort((a, b) => a.name.localeCompare(b.name))
              .map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('');
            return `
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;color:var(--sr-muted);margin-top:4px;">
            <span>Passengers${sys.seating ? ` (${ids.length + (_driverActorId ? 1 : 0)}/${sys.seating} seats)` : ''}:</span>
            ${tags || '<span style="font-size:11px">none</span>'}
            <select class="veh-add-passenger" style="background:var(--sr-card);border:1px solid var(--sr-border);border-radius:var(--r);color:var(--sr-text);padding:1px 4px;font-size:11px;max-width:140px">
              <option value="">+ add…</option>${addOpts}
            </select>
            <button type="button" data-action="addPassenger" style="padding:0 6px;font-size:11px;width:auto;flex:none">Add</button>
          </div>`;
          })()}
          <div style="display:flex;align-items:center;gap:6px;font-size:12px;margin-top:4px;">
            <span style="color:var(--sr-muted);">Mode:</span>
            ${(() => {
              const hasPilot = sys.driverActorId?.trim();
              const isVcr  = hasPilot && sys.controlMode === 'vcr';
              const isRcd  = hasPilot && sys.controlMode === 'rcd';
              const isAuto = !hasPilot || (!isVcr && !isRcd);
              const btn = (action, label, active, color) =>
                `<button type="button" data-action="${action}"
                   style="padding:2px 10px;font-size:11px;font-weight:bold;border-radius:var(--r);cursor:pointer;
                          border:1px solid ${active ? color : 'var(--sr-border)'};
                          background:${active ? `color-mix(in srgb,${color} 15%,transparent)` : 'transparent'};
                          color:${active ? color : 'var(--sr-muted)'};">${label}</button>`;
              // Which drone is primary (TODO 237, SR3 p.154).
              const prim = hasPilot ? PrimaryDrone.primaryOf(PrimaryDrone.roster(game.actors), sys.driverActorId.trim(), (a, b) => ActorRef.same(a, b)) : null;
              const primTag = isVcr
                ? `<span class="sr-primary-drone" style="color:var(--sr-accent);font-weight:bold;" title="The rigger is jumped in: this is the primary drone (SR3 p.154)">★ Primary</span>`
                : prim ? `<span class="sr-primary-drone" style="color:var(--sr-muted);" title="Only the primary drone fires while the rigger is jumped in (SR3 p.157)">Primary: ${foundry.utils.escapeHTML(prim.name)}</span>` : '';
              return primTag + btn('setVcrMode', 'VCR',  isVcr,  'var(--sr-accent)')
                   + btn('setRcdMode', 'RCD',  isRcd,  'var(--sr-green)')
                   + btn('setAutoMode','Auto', isAuto, 'var(--sr-gold)');
            })()}
          </div>
          <div class="wound-tracks">
            ${/* TODO 324: the record sheet's vehicle Condition Monitor — one strip, Light/Moderate/Serious
                * Damage and Destroyed at boxes 1/3/6/10 (core book, Character Record Sheet p.2). */ ''}
            <div class="sr-cm sr-cm-vehicle">
              <div class="sr-cm-hdr">Condition Monitor</div>
              <div class="sr-cm-levels sr-cm-levels-vehicle"><span></span><div class="sr-cm-level-grid">${ConditionMonitor.levels('vehicle')
                .map(l => `<span style="grid-column:${l.box}">${l.label}</span>`).join('')}</div></div>
              ${/* The L/M/S/D buttons sit over the box each one fills to (maintainer, 2026-12-01). */ ''}
              <div class="sr-cm-levels sr-cm-level-btns"><span></span><div class="sr-cm-level-grid">${ConditionMonitor.levels('vehicle')
                .map(l => `<button type="button" class="damage-btn" style="grid-column:${l.box}" data-action="applyDamage"
                  data-amount="${l.box}" title="${l.label} (${l.key}) — adds ${l.box} box${l.box > 1 ? 'es' : ''}">${l.key}</button>`).join('')}</div></div>
              <div class="wound-track sr-cm-row">
                <span class="wound-track-label">Damage</span>
                <div class="wound-boxes">${boxes}</div>
                <button type="button" class="damage-btn damage-btn-heal" data-action="healDamage" title="Repair 1 box">−</button>
                ${statusBadge}
              </div>
            </div>
          </div>
        </div>
      </header>`;
  }

  _tabs() {
    const tabs = [['stats', 'Stats'], ['weapons', 'Weapons'], ['mods', 'Mods'], ['ew', 'Electronic Warfare'], ['notes', 'Notes']];
    return `<nav class="sheet-tabs">
      ${tabs.map(([id, label]) =>
        `<a class="tab-btn ${this._activeTab === id ? 'active' : ''}"
            data-action="switchTab" data-tab="${id}">${label}</a>`
      ).join('')}
    </nav>`;
  }

  /* ------------------------------------------------------------------ */
  /*  Tab: Stats                                                          */
  /* ------------------------------------------------------------------ */

  _tabStats(sys) {
    const attr = sys.attributes ?? {};

    // What the mods make of a stat (TODO 265): the typed figure stays the input; the effective one sits beside it.
    const changed = sys.derived?.vehicleMods?.stats ?? {};
    const _stat = (key, label) => {
      const a = attr[key] ?? {};
      const m = changed[key];
      const eff = m?.from?.length && m.value !== m.own
        ? `<span class="sr-veh-mod-eff" data-tooltip="${foundry.utils.escapeHTML(m.from.map(f => `${f.name}: ${f.change} (${f.page})`).join('; '))}">→ ${m.value}</span>`
        : '';
      return `
        <div class="attr-block">
          <span class="attr-label">${label}</span>
          <div class="attr-row">
            <input class="attr-input" type="number" name="system.attributes.${key}.base" value="${a.base ?? 0}"/>${eff}
          </div>
        </div>`;
    };

    return `<div class="tab ${this._activeTab === 'stats' ? 'active' : ''}" data-tab="stats" style="overflow-y:auto">
      <div class="attributes-grid veh-stat-grid">
        ${_stat('handling', 'Handling')}
        ${OffRoad.applies(this.actor) ? `${_stat('handlingOffRoad', 'Off-road Handling')}
        <div class="attr-block" title="SR3 p.130-131: off-road is anything unpaved. The off-road Handling applies and the Speed Rating is halved, unless the vehicle has off-road suspension.">
          <span class="attr-label">Off-road</span>
          <div class="attr-row">
            <input type="checkbox" name="system.offRoad" ${sys.offRoad ? 'checked' : ''}/>
            <select name="system.offRoadSpeed" title="Off-road Speed Rating (now ${OffRoad.speedRating(this.actor, true)})">
              <option value=""${!sys.offRoadSpeed ? ' selected' : ''}>Auto (${OffRoad.hasSuspension(this.actor) ? 'full' : 'half'})</option>
              <option value="full"${sys.offRoadSpeed === 'full' ? ' selected' : ''}>Full Speed</option>
              <option value="halved"${sys.offRoadSpeed === 'halved' ? ' selected' : ''}>Half Speed</option>
            </select>
          </div>
        </div>` : ''}
        ${_stat('speed',    'Speed')}
        <div class="attr-block" title="SR3 p.132: a fixed-wing aircraft has two Speed Ratings. The higher is its maximum safe speed (Speed); the lower is its stall speed, the minimum it must keep to stay in the air. 0 = none.">
          <span class="attr-label">Stall Speed</span>
          <div class="attr-row">
            <input class="attr-input" type="number" min="0" name="system.stallSpeed" value="${StallSpeed.of(sys)}"/>
          </div>
        </div>
        <div class="attr-block" title="SR3 p.306: a drone must be adapted for rigger control. Drones usually come adapted; a passenger vehicle needs a remote-control interface (2,500¥ × Body, Pilot 1, Sensor 1+). Unadapted vehicles get a ⚠ when run from a deck, never a refusal.">
          <span class="attr-label">Rigger Adapted</span>
          <div class="attr-row"><input type="checkbox" name="system.riggerAdapted" ${DroneNetwork.isAdapted(sys) ? 'checked' : ''}/></div>
        </div>
        ${_stat('accel',    'Accel')}
        ${_stat('body',     'Body')}
        ${_stat('armor',    'Armor')}
        ${_stat('sig',      'Sig')}
        ${_stat('autonav',  'Autonav')}
        ${_stat('pilot',    'Pilot')}
        ${_stat('sensor',   'Sensor')}
        ${_stat('cargo',    'Cargo')}
        ${_stat('load',     'Load')}
        <div class="attr-block">
          <span class="attr-label">Seating</span>
          <div class="attr-row">
            <input class="attr-input" type="number" name="system.seating" value="${sys.seating ?? 4}"/>
          </div>
        </div>
      </div>
      <div class="veh-info-grid">
        <label class="veh-info-field veh-info-full">Entry Points
          <input type="text" name="system.entryPoints" value="${sys.entryPoints ?? ''}"/>
        </label>
        <label class="veh-info-field">Cost (¥)
          <input type="number" name="system.cost" value="${sys.cost ?? 0}"/>
        </label>
        <label class="veh-info-field">Street Index
          <input type="number" name="system.streetIndex" value="${sys.streetIndex ?? 0}"/>
        </label>
        <label class="veh-info-field">Availability
          <input type="text" name="system.availability" value="${sys.availability ?? ''}"/>
        </label>
      </div>
      <div style="margin-top:8px;padding:4px 0;border-top:1px solid var(--sr-border);display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn-sm" data-action="rollContested"
                style="background:var(--sr-surface);color:var(--sr-text);border:1px solid var(--sr-border)">
          ⚔ Contested Roll
        </button>
        ${sys.driverActorId?.trim()
          ? `<button type="button" class="btn-sm" data-action="drivingTest"
                     style="background:var(--sr-surface);color:var(--sr-text);border:1px solid var(--sr-border)">
               🚗 Driving Test
             </button>`
          : `<button type="button" class="btn-sm" disabled
                     style="background:var(--sr-surface);color:var(--sr-muted);border:1px solid var(--sr-border);opacity:0.5;cursor:not-allowed;">
               No Driver
             </button>`
        }
        <button type="button" class="btn-sm" data-action="droneComprehension"
                style="background:var(--sr-surface);color:var(--sr-text);border:1px solid var(--sr-border)"
                title="Drone Comprehension Test — Pilot vs GM TN (SR3 p.157)">
          📡 Drone Comprehension
        </button>
        <button type="button" class="btn-sm" data-action="crash"
                style="background:var(--sr-surface);color:var(--sr-text);border:1px solid var(--sr-border)"
                title="A crash outside a chase — roll the Crash Test, or post the damage to the vehicle and everyone aboard (SR3 p.145-147)">
          💥 Crash
        </button>
        <button type="button" class="btn-sm" data-action="collision"
                style="background:var(--sr-surface);color:var(--sr-text);border:1px solid var(--sr-border)"
                title="This vehicle hits a person, another vehicle or a barrier — by accident (Braking Test first) or as a ram (SR3 p.142-148)">
          🚗 Collision
        </button>
      </div>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /*  Tab: Weapons                                                        */
  /* ------------------------------------------------------------------ */

  _tabWeapons(actor) {
    const firearms      = actor.items.filter(i => i.type === 'firearm');
    const vehWeapons    = actor.items.filter(i => i.type === 'vehicleweapon')
      .sort((a, b) => a.name.localeCompare(b.name));

    const catFirearms   = firearms.filter(w => (w.system.category ?? '') !== '');
    const uncatFirearms = firearms.filter(w => (w.system.category ?? '') === '');

    const fRows = catFirearms.length
      ? catFirearms.map(w => `
          <div class="item-row" data-item-id="${w.id}">
            <span class="item-name">${w.name}${this._mountPicker(actor, w)}</span>
            <span class="item-cell">${w.system.damage || '—'}</span>
            <span class="item-cell">${w.system.mode || '—'}</span>
            <span class="item-cell">${w.system.concealability ?? '—'}</span>
            <span class="item-cell">${w.system.ammunition || '—'}</span>
            ${this._itemControls(w.id, true)}
          </div>`).join('')
      : '<p class="empty-list">No firearms.</p>';

    const vwRows = vehWeapons.length
      ? vehWeapons.map(w => `
          <div class="item-row" data-item-id="${w.id}">
            <span class="item-name">${w.name}${this._mountPicker(actor, w)}</span>
            <span class="item-cell">${w.system.weaponType || '—'}</span>
            <span class="item-cell">${w.system.damage || '—'}</span>
            <span class="item-cell">${w.system.mode || '—'}</span>
            <span class="item-cell">${w.system.ammunition || '—'}</span>
            ${this._itemControls(w.id, true)}
          </div>`).join('')
      : '<p class="empty-list">No vehicle weapons.</p>';

    return `<div class="tab ${this._activeTab === 'weapons' ? 'active' : ''}" data-tab="weapons" style="overflow-y:auto">
      <h3 class="section-hdr">Firearms</h3>
      <div class="list-header"><span>Name</span><span>Damage</span><span>Mode</span><span>Conceal</span><span>Ammo</span><span></span></div>
      ${fRows}
      ${uncatFirearms.length ? `
        <h3 class="section-hdr" style="margin-top:1rem;color:var(--sr-amber)">Uncategorised Firearms</h3>
        <div class="list-header"><span>Name</span><span>Damage</span><span>Mode</span><span>Conceal</span><span>Ammo</span><span></span></div>
        ${uncatFirearms.map(w => `
          <div class="item-row" data-item-id="${w.id}">
            <span class="item-name">${w.name}${this._mountPicker(actor, w)}</span>
            <span class="item-cell">${w.system.damage || '—'}</span>
            <span class="item-cell">${w.system.mode || '—'}</span>
            <span class="item-cell">${w.system.concealability ?? '—'}</span>
            <span class="item-cell">${w.system.ammunition || '—'}</span>
            ${this._itemControls(w.id, true)}
          </div>`).join('')}
      ` : ''}
      <button type="button" class="btn-add" data-action="itemCreate" data-type="firearm">+ Add Firearm</button>

      <h3 class="section-hdr" style="margin-top:1.2rem">Vehicle Weapons</h3>
      <div class="list-header"><span>Name</span><span>Type</span><span>Damage</span><span>Mode</span><span>Ammo</span><span></span></div>
      ${vwRows}
      <button type="button" class="btn-add" data-action="itemCreate" data-type="vehicleweapon">+ Add Vehicle Weapon</button>
    </div>`;
  }

  _itemControls(itemId, hasRoll) {
    return `<div class="item-controls">
      ${hasRoll ? `<i class="fas fa-dice-d6 rollable" data-action="rollWeapon" data-item-id="${itemId}" title="Roll"></i>` : ''}
      <i class="fas fa-edit" data-action="itemEdit" data-item-id="${itemId}" title="Edit"></i>
      <i class="fas fa-trash" data-action="itemDelete" data-item-id="${itemId}" title="Delete"></i>
    </div>`;
  }

  _meleeControls(itemId) {
    return `<div class="item-controls">
      <i class="fas fa-dice-d6 rollable" data-action="rollMelee" data-item-id="${itemId}" title="Melee attack"></i>
      <i class="fas fa-edit" data-action="itemEdit" data-item-id="${itemId}" title="Edit"></i>
      <i class="fas fa-trash" data-action="itemDelete" data-item-id="${itemId}" title="Delete"></i>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /*  Tab: Mods                                                           */
  /* ------------------------------------------------------------------ */

  _tabMods(actor) {
    const mods = actor.items.filter(i => i.type === 'vehiclemod')
      .sort((a, b) => a.name.localeCompare(b.name));
    // CF and Load against Cargo and Load (TODO 265, R3R p.124) — shown and warned, never refused.
    const budget = VehicleBudget.summary(actor, mods);
    const esc = v => foundry.utils.escapeHTML(String(v ?? ''));
    const fig = (v, unit, raw) => (v == null
      ? `<span style="color:var(--sr-amber)" data-tooltip="Not counted: “${esc(raw)}” — the GM's figure">?</span>`
      : `<span data-tooltip="As printed: ${esc(raw || '—')}">${v}${unit}</span>`);

    const rows = mods.length ? mods.map((m, i) => `
      <div class="item-row" data-item-id="${m.id}">
        <span class="item-name">${displayName(m)}${this._arcPicker(m)}</span>
        <span class="item-cell">${fig(budget.rows[i].cf, '', m.system.cfCost)} / ${fig(budget.rows[i].load, ' kg', m.system.load)}</span>
        <span class="item-cell">${m.system.installEquipment || '—'}</span>
        <span class="item-cell" style="color:var(--sr-muted);font-size:11px">${m.system.installTime || '—'}</span>
        <span class="item-cell">${m.system.cost ? m.system.cost.toLocaleString() + '¥' : '—'}</span>
        <span class="item-cell">
          <a class="item-control" data-action="itemEdit" data-item-id="${m.id}" title="Edit">✎</a>
          <a class="item-control" data-action="itemDelete" data-item-id="${m.id}" title="Delete">✕</a>
        </span>
      </div>`).join('') : '<p class="empty-list">No mods installed.</p>';

    const over = (b) => (b.over > 0 ? ' sr-budget-over' : '');
    const head = `<div class="sr-vehicle-budget">
        <span class="sr-budget${over(budget.cf)}" data-tooltip="Cargo the mods take, against the vehicle's Cargo (${VehicleBudget.PAGE}). Passenger room adds up to ${budget.cf.scrape} CF at +1 Power to crash damage.">CF ${budget.cf.used} / ${budget.cf.of}</span>
        <span class="sr-budget${over(budget.load)}" data-tooltip="Weight the mods add, against the vehicle's Load (${VehicleBudget.PAGE}).">Load ${budget.load.used} / ${budget.load.of} kg</span>
        ${budget.unread.length ? `<span class="sr-budget-unread" data-tooltip="${esc(budget.unread.join(', '))}">${budget.unread.length} not counted</span>` : ''}
      </div>
      ${budget.warnings.map(w => `<p class="sr-budget-warn">⚠ ${esc(w)}</p>`).join('')}
      ${this._mountsSummary(actor, esc)}
      ${this._modsChangeSummary(actor, esc)}`;

    return `<div class="tab ${this._activeTab === 'mods' ? 'active' : ''}" data-tab="mods" style="overflow-y:auto">
      ${head}
      <div class="list-header">
        <span>Mod</span><span>CF / Load</span><span>Equipment</span><span>Install Time</span><span>Cost</span><span></span>
      </div>
      ${rows}
      <button type="button" class="btn-add" data-action="itemCreate" data-type="vehiclemod">+ Add Mod</button>
    </div>`;
  }

  /**
   * The vehicle's weapon mounts (TODO 234): points against Body, each mount's weapons, the Signature the mounts cost — shown,
   * never applied (the maintainer, 2026-10-27) — and the warnings. Nothing when it has no mounts.
   */
  /** What the mods change — the vehicle's own figure, the effective one, and why (TODO 265, `vehicle-mods.mjs`). */
  _modsChangeSummary(actor, esc) {
    const m = actor.system?.derived?.vehicleMods ?? VehicleMods.effective(actor, actor.items);
    const rows = Object.entries(m.stats).filter(([, r]) => r.from.length)
      .map(([stat, r]) => `<li><strong>${esc(LABELS[stat] ?? stat)} ${r.own} → ${r.value}</strong> — ${esc(r.from.map(f => `${f.name}: ${f.change} (${f.page})`).join('; '))}</li>`).join('');
    if (!rows && !m.warnings.length && !m.notes.length) return '';
    return `<div class="sr-vehicle-mounts sr-vehicle-modfx">
        <span class="sr-budget" data-tooltip="The rolls use the figure after the arrow; the Stats tab's figure stays the vehicle's own.">What the mods change</span>
        ${rows ? `<ul class="sr-mount-list">${rows}</ul>` : ''}
        ${m.warnings.map(w => `<p class="sr-budget-warn">⚠ ${esc(w)}</p>`).join('')}
        ${m.notes.map(n => `<p class="sr-mount-note">${esc(n)}</p>`).join('')}
      </div>`;
  }

  _mountsSummary(actor, esc) {
    const m = VehicleMounts.summary(actor, actor.items);
    if (!m.mounts.length) return '';
    const over = m.points.over > 0 ? ' sr-budget-over' : '';
    const rows = m.mounts.map(x => `<li><strong>${esc(x.name)}</strong> — ${x.weapons.length ? esc(x.weapons.join(', ')) : '<em>empty</em>'}`
      + `${x.kind === 'turret' ? ` · Weapon Value ${x.weaponValueUsed} / ${x.weaponValue}` : ''}</li>`).join('');
    return `<div class="sr-vehicle-mounts">
        <span class="sr-budget${over}" data-tooltip="A hardpoint is 2 points, a firmpoint 1; the total may not exceed Body (${VehicleMounts.PAGES.points}).">Mounts ${m.points.used} / ${m.points.of} (Body)</span>
        ${m.signature.reduction || m.signature.notes.length ? `<span class="sr-mount-sig" data-tooltip="Applied to the vehicle's Signature (SR3 p.307) — the conditional parts are reminders only.">Signature −${m.signature.reduction}: ${esc(m.signature.notes.join('; '))}</span>` : ''}
        <ul class="sr-mount-list">${rows}</ul>
        ${m.warnings.map(w => `<p class="sr-budget-warn">⚠ ${esc(w)}</p>`).join('')}
        ${m.notes.map(n => `<p class="sr-mount-note">${esc(n)}</p>`).join('')}
      </div>`;
  }

  /* ------------------------------------------------------------------ */
  /*  Tab: Electronic Warfare                                             */
  /* ------------------------------------------------------------------ */

  // Derived Footprint = round((rigger deck Flux + vehicle Flux + ECM) / 10).
  _ewFootprintDerived(sys) {
    const rigger   = actorFrom(sys.driverActorId?.trim() ?? '');
    const deckFlux = rigger?.system?.ew?.fluxRating ?? 0;
    const vehFlux  = sys.ew?.fluxRating ?? 0;
    const ecm      = vehicleStat(this.actor, 'ecm');
    return Math.round((deckFlux + vehFlux + ecm) / 10);
  }

  _signalTier(value) {
    const tiers = game.sr3e.SR3E.electronicWarfare.degradationTiers;
    const t = tiers.find(t => value >= t.min && value <= t.max);
    if (!t) return '<span class="signal-tier">—</span>';
    if (t.mod === null) return `<span class="signal-tier signal-tier-lost">⚠ ${t.label}</span>`;
    return `<span class="signal-tier">+${t.mod} ${t.label}</span>`;
  }

  _signalChannel(channel, label, value, infiltrated) {
    const locked = !infiltrated;
    const boxes = Array.from({ length: 10 }, (_, i) => {
      const n   = i + 1;
      const cls = n <= value ? 'signal-box filled' : 'signal-box';
      const lost = n === 10 ? ' signal-box-lost' : '';
      return `<div class="${cls}${lost}" data-action="signalBox" data-channel="${channel}" data-box="${n}"
                   title="Box ${n}"></div>`;
    }).join('');
    return `
      <div class="signal-track">
        <span class="signal-label">${label}</span>
        <button type="button" class="sig-btn sig-btn-infil${infiltrated ? ' sig-btn-on' : ''}"
                data-action="signalInfil" data-channel="${channel}"
                title="${infiltrated ? 'Infiltrated — click to clear the breach' : 'Not infiltrated — click to breach this channel and enable jamming'}">Infiltrated</button>
        <div class="signal-boxes${locked ? ' signal-faded' : ''}">${boxes}</div>
        ${this._signalTier(value)}
        <span class="signal-quick${locked ? ' signal-faded' : ''}">
          <button type="button" class="sig-btn" data-action="signalDamage" data-channel="${channel}" data-delta="1" title="+1 degradation">+1</button>
          <button type="button" class="sig-btn sig-btn-heal" data-action="signalDamage" data-channel="${channel}" data-delta="-1" title="−1 degradation">−1</button>
        </span>
      </div>`;
  }

  // Active degradation modifiers — a reference panel listing each degraded channel's TN penalty
  // and exactly which tests it hits (the ones with no roll path are GM-applied from here).
  _degradationReadout(sm, rigger) {
    const cfg      = game.sr3e.SR3E.electronicWarfare;
    const isJacked = rigger ? this.actor.system.controlMode === 'vcr' : false;
    const rows = cfg.channels.map(c => {
      const boxes = sm[c.key] ?? 0;
      if (boxes <= 0) return '';
      const tier = cfg.degradationTiers.find(t => boxes >= t.min && boxes <= t.max);
      if (!tier) return '';
      const head = tier.mod === null
        ? `<span style="color:var(--sr-red);font-weight:600">${c.label}: Channel Lost</span> — ${c.fullEffect}`
        : `<span style="color:var(--sr-amber);font-weight:600">${c.label}: +${tier.mod} ${tier.label}</span> — applies to ${c.appliesTo}`;
      const auto = (c.key === 'simsense' && isJacked && tier.mod !== null)
        ? ` <span style="color:var(--sr-green)">(auto-applied: ${rigger.name} is VCR-jacked)</span>`
        : '';
      return `<div class="ew-deg-row">${head}${auto}</div>`;
    }).filter(Boolean).join('');
    if (!rows) return '';
    return `
      <div class="ew-deg-readout">
        <div class="ew-deg-title">Active Degradation Modifiers</div>
        ${rows}
      </div>`;
  }

  _tabEW(actor, sys) {
    const ew     = sys.ew ?? {};
    const sm     = sys.signalMonitor ?? {};
    const inf    = sys.infiltration ?? {};
    const rigger = actorFrom(sys.driverActorId?.trim() ?? '');
    const rew    = rigger?.system?.ew ?? {};
    const derivedFp = this._ewFootprintDerived(sys);
    const sigBase   = vehicleStat(this.actor, 'sig');
    const footprint = ew.footprint ?? 0;

    const _ewStat = (key, label) => `
      <div class="attr-block">
        <span class="attr-label">${label}</span>
        <div class="attr-row">
          <input class="attr-input" type="number" name="system.ew.${key}" value="${ew[key] ?? 0}" min="0"/>
        </div>
      </div>`;

    const channels = game.sr3e.SR3E.electronicWarfare.channels;
    const intruder = inf.intruderActorId ? actorFrom(inf.intruderActorId) : null;
    const infChannelTag = (k) => inf[k]
      ? `<span class="ew-breach ew-breach-on">breached</span>`
      : `<span class="ew-breach">clear</span>`;

    return `<div class="tab ${this._activeTab === 'ew' ? 'active' : ''}" data-tab="ew" style="overflow-y:auto">

      <h3 class="section-hdr">Electronics</h3>
      <div class="attributes-grid veh-stat-grid">
        ${_ewStat('ecm',        'ECM')}
        ${_ewStat('eccm',       'ECCM')}
        ${_ewStat('fluxRating', 'Flux')}
        ${_ewStat('footprint',  'Footprint')}
      </div>
      <div class="ew-note">
        Derived Footprint <strong>${derivedFp}</strong> = ⌊(deck Flux ${rew.fluxRating ?? 0} + veh Flux ${ew.fluxRating ?? 0} + ECM ${vehicleStat(this.actor, 'ecm')}) ÷ 10⌉.
        <button type="button" class="btn-sm" data-action="recalcFootprint" title="Write derived value into the Footprint field">↻ Recalc</button>
        <br>Targeting this vehicle's Sig: TN = ${sigBase} − ${footprint} (Footprint) = <strong>${Math.max(2, sigBase - footprint)}</strong>.
      </div>
      <div class="ew-note ew-note-muted">
        Controlling rigger: ${rigger ? rigger.name : '<em>none linked</em>'}
        ${rigger ? `— Deck ${rew.deckRating ?? 0}, Flux ${rew.fluxRating ?? 0}, Protocol Module ${rew.protocolModule ?? 0}` : ''}
      </div>

      <h3 class="section-hdr" style="margin-top:1rem">Signal Monitor</h3>
      <div class="signal-monitor">
        ${channels.map(c => this._signalChannel(c.key, c.label, sm[c.key] ?? 0, inf[c.key] ?? false)).join('')}
      </div>
      ${this._degradationReadout(sm, rigger)}

      <h3 class="section-hdr" style="margin-top:1rem">Infiltration</h3>
      <div class="ew-infiltration">
        <div class="ew-inf-row">
          <span>Intruder: <strong>${intruder ? intruder.name : '—'}</strong></span>
          <span>Turns left:
            <input class="ew-inline-num" type="number" name="system.infiltration.turnsRemaining" value="${inf.turnsRemaining ?? 0}" min="0"/>
            <button type="button" class="sig-btn" data-action="advanceInfiltration" title="Advance one combat turn (−1)">−1</button>
          </span>
          <span>Intrusion Factor:
            <input class="ew-inline-num" type="number" name="system.infiltration.intrusionFactor" value="${inf.intrusionFactor ?? 0}" min="0"/>
          </span>
        </div>
        <div class="ew-inf-row">
          ${channels.map(c => `<span class="ew-breach-cell">${c.label}: ${infChannelTag(c.key)}</span>`).join('')}
        </div>
        <div class="ew-btn-row">
          <button type="button" class="btn-sm" data-action="infiltrate">📡 Attempt Infiltration</button>
          <button type="button" class="btn-sm" data-action="detectInfiltration">🔍 Detect Infiltration</button>
        </div>
      </div>

      <h3 class="section-hdr" style="margin-top:1rem">Actions</h3>
      <div class="ew-btn-row">
        <button type="button" class="btn-sm ew-attack-btn" data-action="mijiAttack">⚡ MIJI Attack</button>
        <button type="button" class="btn-sm" data-action="reduceFootprint">📉 Reduce Footprint</button>
      </div>
      <div class="ew-btn-row" style="margin-top:4px">
        ${channels.map(c => `<button type="button" class="btn-sm" data-action="eccmRepair" data-channel="${c.key}">🛡 ECCM: ${c.label}</button>`).join('')}
      </div>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /*  Tab: Notes                                                          */
  /* ------------------------------------------------------------------ */

  _tabNotes(sys) {
    return `<div class="tab ${this._activeTab === 'notes' ? 'active' : ''}" data-tab="notes">
      <textarea name="system.notes"
        style="width:100%;height:300px;background:var(--sr-surface);color:var(--sr-text);border:1px solid var(--sr-border);border-radius:var(--r);padding:8px;resize:vertical;box-sizing:border-box;"
      >${sys.notes ?? ''}</textarea>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /*  Actions                                                             */
  /* ------------------------------------------------------------------ */

  static _onSwitchTab(ev, target) {
    this._activeTab = target.dataset.tab;
    this.render();
  }

  static async _onDamageBox(ev, target) {
    const box    = parseInt(target.dataset.box);
    const cur    = this.actor.system.damage?.value ?? 0;
    const newVal = cur === box ? box - 1 : box;
    await this.actor.update({ 'system.damage.value': newVal });
  }

  static async _onApplyDamage(ev, target) {
    const amount  = parseInt(target.dataset.amount);
    const current = this.actor.system.damage?.value ?? 0;
    const max     = 10;
    await this.actor.update({ 'system.damage.value': Math.min(max, current + amount) });
  }

  static async _onHealDamage(_ev, _target) {
    const current = this.actor.system.damage?.value ?? 0;
    await this.actor.update({ 'system.damage.value': Math.max(0, current - 1) });
  }

  /* ------------------------------------------------------------------ */
  /*  Electronic Warfare actions                                          */
  /* ------------------------------------------------------------------ */

  // Click a Signal-Monitor box: toggle-at-index (same as wound/overwatch tracks).
  // Gated on the channel being infiltrated (boxes are faded/locked otherwise).
  static async _onSignalBox(_ev, target) {
    const ch  = target.dataset.channel;
    if (!(this.actor.system.infiltration?.[ch])) return;   // channel not infiltrated → locked
    const box = parseInt(target.dataset.box);
    const cur = this.actor.system.signalMonitor?.[ch] ?? 0;
    const newVal = cur === box ? box - 1 : box;
    await this.actor.update({ [`system.signalMonitor.${ch}`]: Math.max(0, Math.min(10, newVal)) });
  }

  // Toggle the per-channel infiltration breach (the same flag the infiltration roll sets).
  // Activating a channel unlocks its degradation controls; deactivating keeps the value.
  static async _onSignalInfil(_ev, target) {
    const ch  = target.dataset.channel;
    const cur = this.actor.system.infiltration?.[ch] ?? false;
    await this.actor.update({ [`system.infiltration.${ch}`]: !cur });
  }

  // +1 / −1 a channel's degradation. Only works once the channel is infiltrated.
  static async _onSignalDamage(_ev, target) {
    const ch = target.dataset.channel;
    if (!(this.actor.system.infiltration?.[ch])) return;   // locked until infiltrated
    const delta = parseInt(target.dataset.delta) || 0;
    const cur   = this.actor.system.signalMonitor?.[ch] ?? 0;
    await this.actor.update({ [`system.signalMonitor.${ch}`]: Math.max(0, Math.min(10, cur + delta)) });
  }

  static async _onRecalcFootprint(_ev, _target) {
    const derived = this._ewFootprintDerived(this.actor.system);
    await this.actor.update({ 'system.ew.footprint': derived });
  }

  static async _onAdvanceInfiltration(_ev, _target) {
    const cur = this.actor.system.infiltration?.turnsRemaining ?? 0;
    await this.actor.update({ 'system.infiltration.turnsRemaining': Math.max(0, cur - 1) });
  }

  static async _onMijiAttack(_ev, _target) {
    return game.sr3e.SR3EMIJI?.openAttackDialog(this.actor);
  }

  static async _onInfiltrate(_ev, _target) {
    return game.sr3e.SR3EMIJI?.openInfiltration(this.actor);
  }

  static async _onDetectInfiltration(_ev, _target) {
    return game.sr3e.SR3EMIJI?.detectInfiltration(this.actor);
  }

  static async _onEccmRepair(_ev, target) {
    return game.sr3e.SR3EMIJI?.openECCMRepair(this.actor, target.dataset.channel);
  }

  static async _onReduceFootprint(_ev, _target) {
    return game.sr3e.SR3EMIJI?.reduceFootprint(this.actor);
  }

  static async _onItemCreate(_ev, target) {
    const type = target.dataset.type ?? 'firearm';
    await this.actor.createEmbeddedDocuments('Item', [{ name: `New ${type}`, type }]);
    this.render();
  }

  static async _onItemEdit(_ev, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    item?.sheet.render(true);
  }

  static async _onRollContested(_ev, _target) {
    await game.sr3e.SR3EActor.openContestedDialog(this.actor);
  }

  static async _onOpenPilot(_ev, _target) {
    const id    = this.actor.system.driverActorId?.trim();
    const pilot = id ? actorFrom(id) : null;
    if (pilot) pilot.sheet.render({ force: true });
    else if (id) ui.notifications.warn('Pilot actor not found.');
  }

  static async _onDrivingTest(_ev, _target) {
    return SR3EVehicleSheet.runDrivingTest(this.actor);
  }

  static async _onCrash(_ev, _target) {
    return SR3EVehicleSheet.runCrash(this.actor);
  }

  static async _onCollision(_ev, _target) {
    return game.sr3e.SR3ECollision.open({ vehicle: this.actor });
  }

  /* Passenger roster (TODO 74). The <select> carries no `name`, so the sheet's submit-on-change
   * ignores it; the + button reads it and writes the array itself. */
  static async _onAddPassenger(_ev, _target) {
    const sel = this.element.querySelector('.veh-add-passenger');
    const id  = sel?.value;
    if (!id) return;
    const cur = this.actor.system.passengerActorIds ?? [];
    if (cur.includes(id) || id === this.actor.system.driverActorId) return;
    await this.actor.update({ 'system.passengerActorIds': [...cur, id] });
  }

  static async _onRemovePassenger(_ev, target) {
    const id  = target.dataset.actorId;
    const cur = this.actor.system.passengerActorIds ?? [];
    await this.actor.update({ 'system.passengerActorIds': cur.filter(p => p !== id) });
  }

  static async _onDroneComprehension(_ev, _target) {
    return SR3EVehicleSheet.runDroneComprehension(this.actor);
  }

  /**
   * Drone Comprehension Test (SR3 p.157) — a drone understanding a rigger's command.
   * Simple, fully-editable dialog: Pilot Rating dice vs a GM-set TN (default 4), no pool.
   * Modifiers offered: secondary-drone +2, and the vehicle's Command-channel degradation.
   * Not forced into any flow — just an accessible button (sheet + token HUD).
   */
  static async runDroneComprehension(vehicle) {
    if (!vehicle) return;
    const sys     = vehicle.system ?? {};
    const pilot   = vehicleStat(this.actor, 'pilot');
    const cmdDeg  = game.sr3e.SR3EActor._signalTierMod(sys.signalMonitor?.command ?? 0);

    const wireDialog = (_app, html) => {
      const el = html?.querySelector ? html : html?.[0];
      const out = el.querySelector('#dc-tn-out');
      const recompute = () => {
        const tn  = parseInt(el.querySelector('#dc-tn')?.value) || 4;
        const sec = el.querySelector('#dc-secondary')?.checked ? 2 : 0;
        const deg = parseInt(el.querySelector('#dc-deg')?.value) || 0;
        if (out) out.textContent = Math.max(2, tn + sec + deg);
      };
      el.querySelectorAll('#dc-tn, #dc-secondary, #dc-deg').forEach(n => {
        n.addEventListener('input', recompute);
        n.addEventListener('change', recompute);
      });
      recompute();
    };

    let result = null;
    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      window: { title: `Drone Comprehension — ${vehicle.name}` },
      content: `
        <div style="display:flex;flex-direction:column;gap:8px;padding:4px 0;font-size:12px">
          <div style="color:var(--sr-muted);font-size:11px">Roll the drone's Pilot Rating vs a GM-set TN (Difficulty table, p.92): simple order ≈ 4, complex ≈ 8+. 0 = no comprehension · 1 = literal · 2+ = intelligent leeway. (Applies to RC-bridged drones on Auto.)</div>
          <label>Pilot dice
            <input type="number" id="dc-pool" value="${pilot}" min="1" max="30" style="width:60px;margin-left:6px"/>
          </label>
          <label>Base TN (command complexity)
            <input type="number" id="dc-tn" value="4" min="2" max="30" style="width:60px;margin-left:6px"/>
          </label>
          <label><input type="checkbox" id="dc-secondary"/> Issuing to a secondary drone while jumped into a primary (+2 TN)</label>
          <label>Command-channel degradation (+TN)
            <input type="number" id="dc-deg" value="${cmdDeg}" min="0" max="9" style="width:60px;margin-left:6px"/>
          </label>
          <div style="margin-top:2px">Final TN: <strong id="dc-tn-out">${Math.max(2, 4 + cmdDeg)}</strong></div>
        </div>`,
      buttons: [
        { label: 'Roll', action: 'roll', default: true, callback: (_e, _b, d) => {
            const el  = d.element;
            const pool = Math.max(1, parseInt(el.querySelector('#dc-pool')?.value) || pilot || 1);
            const tn   = parseInt(el.querySelector('#dc-tn')?.value) || 4;
            const sec  = el.querySelector('#dc-secondary')?.checked ? 2 : 0;
            const deg  = parseInt(el.querySelector('#dc-deg')?.value) || 0;
            result = { pool, tn: Math.max(2, tn + sec + deg) };
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!result) return;

    return vehicle.rollPool(result.pool, result.tn, `📡 Drone Comprehension — ${vehicle.name}`, {
      footerNote: '0 successes = no comprehension · 1 = executes literally · 2+ = interprets intelligently',
    });
  }

  /**
   * Prompt for a vehicle (and driver) then run the driving test. Entry point for the
   * Rollable Tables sidebar tool, where there is no vehicle sheet context.
   */
  static async promptVehicleDrivingTest() {
    const vehicles = game.actors
      .filter(a => a.type === 'vehicle' && game.sr3e.isLiveActor(a))
      .sort((a, b) => a.name.localeCompare(b.name));
    if (!vehicles.length) {
      ui.notifications.warn('No vehicles available.');
      return;
    }
    const drivers = game.actors
      .filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a))
      .sort((a, b) => a.name.localeCompare(b.name));

    const vehOpts = vehicles.map(v => `<option value="${v.id}">${v.name}</option>`).join('');
    const drvOpts = ['<option value="">— Use vehicle\'s linked driver —</option>',
      ...drivers.map(d => `<option value="${d.id}">${d.name}</option>`)].join('');

    let result = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Driving Test — Select Vehicle' },
      content: `
        <div style="display:flex;flex-direction:column;gap:8px;padding:4px 0">
          <label style="display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--sr-muted)">Vehicle
            <select id="dt-vehicle" style="width:100%">${vehOpts}</select>
          </label>
          <label style="display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--sr-muted)">Driver
            <select id="dt-driver" style="width:100%">${drvOpts}</select>
          </label>
        </div>`,
      buttons: [
        {
          label: 'Continue',
          action: 'go',
          default: true,
          callback: (_e, _b, dialog) => {
            const el = dialog.element;
            result = {
              vehicleId: el.querySelector('#dt-vehicle')?.value ?? '',
              driverId:  el.querySelector('#dt-driver')?.value ?? '',
            };
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (!result?.vehicleId) return;
    const vehicle = actorFrom(result.vehicleId);
    if (!vehicle) return;
    const driverOverride = result.driverId ? actorFrom(result.driverId) : null;
    return SR3EVehicleSheet.runDrivingTest(vehicle, driverOverride);
  }

  /**
   * A crash, outside a Chase Scene · SR3 p.145-147 · TODO 74.
   *
   * Reported in play: *"they were in a car accident and I need to handle the player damage to
   * everyone in the car plus the damage to the car itself."* The whole damage chain already
   * existed — vehicle soak, then a resist button for the driver and every passenger — but the
   * only way in was a Chase Scene's Crash Test.
   *
   * Two ways out of the dialog:
   * - **🎲 Crash Test** — the driver rolls it. SR3 p.147: *"The Crash Test consists of a Driving
   *   Test against a base target number equal to the vehicle's Handling Rating"*, so it IS
   *   `runDrivingTest`, in crash mode; 0 successes posts the crash.
   * - **💥 Post crash damage** — the accident already happened (a bomb, a wall, ice).
   *
   * ⚠ **No second damage builder.** Both routes end in `SR3EActor._buildCrashDamageHtml`, the
   *   same one the Chase Scene uses. The GM's Power/Level edits ride in as overrides on its ctx.
   * ⚠ **Speed is asked in km/h and converted ÷ 1.2** to metres per Combat Turn, the unit the
   *   Impact Damage Levels Table (p.147) and the Chase Scene use. Passing km/h straight through
   *   would overstate every crash by ~20%.
   */
  static async runCrash(vehicle) {
    const sys      = vehicle.system;
    const driver   = actorFrom(sys.driverActorId?.trim() ?? '') ?? null;
    const aboard   = [
      ...(driver ? [{ id: driver.id, name: driver.name, role: 'Driver' }] : []),
      ...(sys.passengerActorIds ?? []).map(id => actorFrom(id)).filter(Boolean)
        .filter(a => a.id !== driver?.id).map(a => ({ id: a.id, name: a.name, role: 'Passenger' })),
    ];
    const SA   = game.sr3e.SR3EActor;
    const esc  = s => foundry.utils.escapeHTML(String(s ?? ''));
    const FIELD_S = 'display:flex;flex-direction:column;gap:3px;color:var(--sr-muted);font-size:12px;';
    const initKmh = 50;
    const init    = SA.crashDamageFromKmh(initKmh);

    // The people aboard ARE ticked — this list is the vehicle's own roster, not every actor in
    // the world (contrast TODO 96). Untick anyone who got out first.
    const aboardRows = aboard.length
      ? aboard.map(a => `
          <label style="display:flex;align-items:center;gap:6px;margin:2px 0;font-size:12px;cursor:pointer">
            <input type="checkbox" class="cr-aboard" data-id="${a.id}" data-role="${a.role}" checked/>
            ${esc(a.name)} <span style="color:var(--sr-muted)">(${a.role})</span>
          </label>`).join('')
      : `<p style="font-size:11px;color:var(--sr-muted);margin:2px 0">Nobody aboard — set a pilot and
           passengers on the vehicle sheet.</p>`;

    let choice = null;
    await foundry.applications.api.DialogV2.wait({
      window:   { title: `💥 Crash — ${vehicle.name}` },
      position: { width: 420 },
      content: `
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 10px;padding:4px 0;align-items:end">
          <label style="${FIELD_S}" title="Speed at the moment of impact">Speed (km/h)
            <input id="cr-kmh" type="number" value="${initKmh}" min="0" step="1"/>
          </label>
          <label style="${FIELD_S}">Power
            <input id="cr-power" type="number" value="${init.power}" min="1" max="99"/>
          </label>
          <label style="${FIELD_S}">Level
            <select id="cr-level">${['L', 'M', 'S', 'D'].map(l =>
              `<option value="${l}"${l === init.level ? ' selected' : ''}>${l}</option>`).join('')}</select>
          </label>
        </div>
        <div id="cr-note" style="font-size:11px;color:var(--sr-muted);margin:2px 0 8px"></div>
        <div style="font-size:12px;color:var(--sr-muted);margin-bottom:2px">Aboard — each resists the
          same Power at the level the vehicle ends up taking (SR3 p.147):</div>
        ${aboardRows}`,
      render: (_e, dialog) => {
        const el    = dialog.element;
        const kmh   = el.querySelector('#cr-kmh');
        const pw    = el.querySelector('#cr-power');
        const lv    = el.querySelector('#cr-level');
        const note  = el.querySelector('#cr-note');
        // Power and Level follow the speed until the GM edits either — then they are the GM's.
        let edited = false;
        pw.addEventListener('input',  () => { edited = true; });
        lv.addEventListener('change', () => { edited = true; });
        const sync = () => {
          const d   = SA.crashDamageFromKmh(kmh.value);
          if (!edited) { pw.value = d.power; lv.value = d.level; }
          note.textContent = `${Math.round(d.speedKmct)} m per Combat Turn → table gives ${d.power}${d.level} `
            + '(Power = speed ÷ 10, round up; p.147)';
        };
        kmh.addEventListener('input', sync);
        sync();
      },
      buttons: [
        ...(driver ? [{ label: '🎲 Crash Test (driver rolls)', action: 'test',
          callback: (_e, _b, d) => { choice = SR3EVehicleSheet._readCrashDialog(d.element, 'test'); } }] : []),
        { label: '💥 Post crash damage', action: 'post', default: !driver,
          callback: (_e, _b, d) => { choice = SR3EVehicleSheet._readCrashDialog(d.element, 'post'); } },
        // It hit someone, not just something (TODO 189): the Collision tool, at this speed, accident.
        { label: '🧍 Hit a pedestrian…', action: 'ped',
          callback: (_e, _b, d) => { choice = SR3EVehicleSheet._readCrashDialog(d.element, 'ped'); } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!choice) return;
    if (choice.mode === 'ped') {
      return game.sr3e.SR3ECollision.open({ vehicle, kind: 'pedestrian',
        speedKmh: Math.round(choice.speedKmct * 1.2) });
    }

    const driverAboard = choice.aboard.some(a => a.role === 'Driver');
    const crashContext = {
      vehicleActorId:    actorRef(vehicle),
      vehicleName:       vehicle.name,
      driverActorId:     driverAboard ? driver?.id ?? '' : '',
      speedKmct:         choice.speedKmct,
      vehicleBody:       sys.attributes?.body?.base ?? 4,
      passengerActorIds: choice.aboard.filter(a => a.role === 'Passenger').map(a => a.id),
      power:             choice.power,
      level:             choice.level,
    };

    if (choice.mode === 'test') return SR3EVehicleSheet.runDrivingTest(vehicle, null, { crash: crashContext });

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: vehicle }),
      content: `<div class="sr-roll-card">
          <div class="sr-roll-header">💥 Crash — ${esc(vehicle.name)}</div>
          ${SA._buildCrashDamageHtml(crashContext)}
        </div>`,
    });
  }

  /** Read the crash dialog. Pure DOM → plain data, shared by both of its buttons. */
  static _readCrashDialog(el, mode) {
    return {
      mode,
      speedKmct: game.sr3e.SR3EActor.crashDamageFromKmh(el.querySelector('#cr-kmh')?.value).speedKmct,
      power:     Math.max(1, parseInt(el.querySelector('#cr-power')?.value) || 1),
      level:     el.querySelector('#cr-level')?.value || 'L',
      aboard:    [...el.querySelectorAll('.cr-aboard:checked')].map(cb => ({ id: cb.dataset.id, role: cb.dataset.role })),
    };
  }

  /** Save an on/off-road choice on the vehicle (TODO 227), through the GM if the user doesn't own it. */
  static async saveOffRoad(vehicle, changes) {
    if (vehicle.isOwner) return vehicle.update(changes);
    return game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: vehicle.uuid, changes });
  }

  /**
   * Run the driving-test dialog + roll for a vehicle. Driver is the override if given,
   * otherwise the vehicle's linked driverActorId.
   *
   * `crash` — a crash context from `runCrash`: the same test as a **Crash Test** (SR3 p.147),
   * rolled so that 0 successes posts the crash damage. Otherwise a failed Driving Test offers a
   * 💥 button into `runCrash` (TODO 74) — the card used to say "0 → GM Crash Test" and give the
   * GM nothing to click.
   *
   * `collision` — `{ test: 'ram'|'brake', ctx }` from the 💥 Collision tool (TODO 189): the same dialog
   * with the **Ramming Modifiers Table** (SR3 p.143) or the **Accelerating/Braking Target Modifiers Table**
   * (p.141) in place of the Driving Test's. The Maneuver Score rows need both vehicles' scores, so they are one
   * "other modifiers" field for the GM to fill from the Chase Scene.
   */
  static async runDrivingTest(actor, driverOverride = null, { crash = null, collision = null, sideFire = null } = {}) {
    const sys        = actor.system;
    const driver = driverOverride ?? actorFrom(sys.driverActorId?.trim() ?? '');
    /* A drone the rigger isn't jumped into rolls its own Pilot Rating, with no pools: a secondary
     * drone or the captain's chair (RCD), or a drone on its own (SR3 p.154, Rigging.droneTestRoller).
     * A driver picked by hand (the GM tool) drives. */
    const pilotRating = vehicleStat(actor, 'pilot');
    const droneRolls  = !driverOverride
      && Rigging.droneTestRoller(sys.controlMode ?? '', !!driver) === 'pilot'
      && (driver ? sys.controlMode === 'rcd' : pilotRating > 0);
    if (!driver && !droneRolls) {
      ui.notifications.warn('No driver set for this vehicle — select one.');
      return;
    }
    const tester = droneRolls ? actor : driver;

    // Map vehicle type → skill name keywords
    const vType    = sys.vehicleType ?? 'car';
    const keywords = Rigging.VEHICLE_SKILL_KEYWORDS[vType] ?? [];
    const skills   = droneRolls ? [] : driver.items.filter(i => i.type === 'skill');

    let matchedSkill     = null;
    let useSpecialisation = false;

    for (const skill of skills) {
      const sName = (skill.system.skillName || skill.name || '').toLowerCase();
      if (keywords.some(kw => sName.includes(kw))) {
        matchedSkill = skill;
        const spec = (skill.system.specialisation || '').toLowerCase();
        if (spec && actor.name.toLowerCase().includes(spec)) useSpecialisation = true;
        break;
      }
    }

    let skillDice, skillRating, poolLabel;
    const isDefaulting = !matchedSkill;
    let defTnMod = 0;
    if (droneRolls) {
      skillDice   = pilotRating;
      skillRating = 0;   // no Control Pool for a drone rolling for itself
      poolLabel   = `Pilot ${pilotRating}${driver ? ` (RCD — ${driver.name} in the captain's chair)` : ' (drone on its own)'}`;
    } else if (matchedSkill) {
      const rating    = matchedSkill.system.rating ?? 1;
      const specBonus = useSpecialisation ? 2 : 0;
      skillDice   = rating + specBonus;
      skillRating = rating;   // plain Vehicle Skill rating → the cap on Control Pool dice (p.44)
      const specNote = useSpecialisation ? ` + spec (${matchedSkill.system.specialisation})` : '';
      poolLabel = `${matchedSkill.system.skillName || matchedSkill.name} ${rating}${specNote}`;
    } else {
      // SR3 Default Table — let the user choose specialization / skill / attribute.
      const def = await game.sr3e.SR3EItem.promptDefaultChoice(driver, {
        linkedAttr: 'reaction',
        title:      `Defaulting — ${driver.name}`,
        message:    `${driver.name} has no vehicle skill for this test — choose how to default:`,
      });
      if (!def) return;   // cancelled
      skillDice   = def.pool;
      // skillRating caps the jacked-in rigger's Control Pool dice. Defaulting caps pool
      // dice at half the rating defaulted from, and forbids them outright when
      // defaulting to an Attribute (SR3 p.85), so the cap is the ceiling here — not
      // the dice being rolled.
      skillRating = def.poolCap;
      defTnMod    = def.tnMod;
      poolLabel   = `${def.label}`;
    }

    // Vehicle stats
    const autonav  = vehicleStat(actor, 'autonav');
    // Off-road (TODO 227, SR3 p.130-131): the saved choice picks the Handling; the dialog can change it.
    const offAllowed = OffRoad.applies(actor);
    const offNow     = OffRoad.active(actor);
    const keepsNow   = OffRoad.keepsSpeed(actor);
    // A side-firing fixed mount's recoil is ADDED to Handling for this test (SR3 p.307, R3 p.136; TODO 308).
    const sideAdd  = Math.max(0, Number(sideFire?.added) || 0);
    // ⚖ Vehicle Empathy (SRComp p.32, TODO 434): −1 Handling for a driver or rigger in contact with the vehicle.
    const efHandling = EdgesFlaws.handlingMod(EdgesFlaws.rows(tester?.items));
    const handling = OffRoad.handling(actor) + defTnMod + sideAdd + efHandling.value;   // defaulting TN modifier baked in

    /* Vehicle damage raises the target number of every test involving the vehicle
     * (SR3 p.145) — the book's own Crash Test example opens with "Cruiser has taken Serious
     * damage +3". Auto-filled from the damage track and editable, like every other row here.
     */
    const _vLevel = game.sr3e.SR3EActor.vehicleDamageLevel(
      sys.damage?.value ?? 0, sys.derived?.damageMax ?? ((sys.attributes?.body?.base ?? 4) * 2));
    const _vDmg   = game.sr3e.SR3EActor.vehicleDamageModifiers(_vLevel);
    const _vLabel = { L: 'Light', M: 'Moderate', S: 'Serious', D: 'Destroyed' }[_vLevel] ?? 'Undamaged';
    const basePool = skillDice + autonav;

    // Check for VCR cyberware
    const vcrItem   = droneRolls ? null : CyberCapacity.findVcr(driver.items);   // a built-in rig too (TODO 276)
    // ⚠ `vcrLevel()`: the shipped rigs store rating 0 with the level in the name, so a VCR [2]
    // from the compendium used to take −0 off the Driving Test instead of −2.
    const vcrRating = vcrLevel(vcrItem);
    // Control Pool dice a rigger may add (SR3 p.44, p.134, p.147): the pool is Reaction + 2 × VCR,
    // and one test takes at most the skill's dice. It is NOT the skill itself (TODO 167).
    const controlPool = Rigging.controlPool(tester.system?.attributes?.reaction?.base ?? 0, vcrRating);
    // What is left this Combat Turn (TODO 373): dodging, soaking and gunnery spend the same pool.
    const cpLeft      = droneRolls ? 0 : Math.min(controlPool, tester.system?.derived?.availableControlPool ?? 0);
    const cpDice      = Rigging.controlPoolDice(cpLeft, skillRating);
    // A driver perceiving astrally: +2 on a mundane task (SR3 p.172, TODO 373).
    const perceiveTN  = droneRolls ? 0 : AstralPerception.mundaneTN(tester.system);

    // Inline styles — DialogV2 does not reliably apply an injected <style> block.
    const FIELD_S = 'display:flex;flex-direction:column;gap:3px;color:#7880a0;font-size:12px;';
    const FULL_S  = FIELD_S + 'grid-column:1/-1;';
    const INPUT_S = 'background:#1c2030;color:#dde1f0;border:1px solid #3a9fd6;border-radius:3px;padding:2px 5px;width:100%;box-sizing:border-box;';
    const infoRow = (l, v) => `<div style="display:flex;justify-content:space-between;margin:2px 0;color:#7880a0;"><span>${l}</span><span style="color:#dde1f0;font-weight:bold;">${v}</span></div>`;

    const datajackRow = !vcrRating ? `
      <label style="${FIELD_S}">Non-Rigger w/ Datajack
        <select id="drv-datajack" style="${INPUT_S}">
          <option value="0">No (0)</option>
          <option value="-1">Yes (−1 TN)</option>
        </select>
      </label>` : '';

    const riggerRow = vcrRating ? `
      <label style="${FULL_S}">Rigger — VCR Rating ${vcrRating}
        <select id="drv-rigger" style="${INPUT_S}">
          <option value="0">Not using VCR (0)</option>
          <option value="${-vcrRating}">Using VCR (−${vcrRating} TN, SR3 p.134)</option>
        </select>
      </label>` : '';

    /* Crash mode — the Crash Test Modifiers Table (SR3 p.148), NOT the Driving Test's (TODO 106).
     * Its rows: driver wounded (already in every roll's TN via the wound modifier), vehicle
     * damaged (the shared row above), terrain (−1 / 0 / +2 / +4 — NOT the Driving Test's
     * +1 / +3) and the vehicle's speed against the driver's Reaction. There is no VCR row:
     * p.147 lets the rigger add Control Pool dice (up to the Driving Skill) instead. */
    let crashRows = '';
    let crashPool = null;
    if (crash) {
      // A drone's Pilot Rating stands in for "the rigger's Skill or Attribute Ratings" (p.154).
      const reaction = droneRolls ? pilotRating
        : (driver.system?.attributes?.reaction?.value ?? driver.system?.attributes?.reaction?.base ?? 0);
      const speedMct = Number(crash.speedKmct) || 0;
      const spd      = game.sr3e.SR3EActor.crashSpeedModifier(speedMct, reaction);
      crashRows = `
          <label style="${FIELD_S}">Terrain (Crash Test)
            <select id="drv-terrain" style="${INPUT_S}">
              <option value="-1">Open (−1 TN)</option>
              <option value="0" selected>Normal (0)</option>
              <option value="2">Restricted (+2 TN)</option>
              <option value="4">Tight (+4 TN)</option>
            </select>
          </label>
          <label style="${FIELD_S}" title="${Math.round(speedMct)} m per Combat Turn against Reaction ${reaction}">Vehicle speed (SR3 p.148)
            <select id="drv-cspeed" style="${INPUT_S}">
              ${[[0, '< Reaction ×20'], [1, '< Reaction ×30'], [2, '< Reaction ×40'], [4, '≥ Reaction ×40']]
                .map(([v, l]) => `<option value="${v}"${v === spd ? ' selected' : ''}>${l} (+${v} TN)</option>`).join('')}
            </select>
          </label>`;
      // Autonav, plus Control Pool dice up to the Driving Skill for a rigger (p.147).
      crashPool = skillDice + autonav + cpDice;
    }

    /* Collision mode · TODO 189. Ram (p.143): terrain −1/0/+1/+2, exceeding the Speed Rating +1, autonav
     * +(Rating + 2), VCR −(2 × Rating). Braking (p.141): terrain −1/0/+1/+3, +1, autonav +Rating, VCR −(2 × Rating).
     * A vehicle action in combat, so Autonav adds to the TN, not dice (p.134), and a rigger adds Control Pool. */
    let collisionRows = '';
    let collisionPool = null;
    if (collision) {
      const ram     = collision.test === 'ram';
      const speedRt = OffRoad.speedRating(actor);
      const over    = speedRt > 0 && (collision.ctx?.speed ?? 0) > speedRt;
      const vcr2 = vcrRating * 2;   // the Ramming and Braking tables read 2 × VCR (p.141, p.143), not the Driving Test's 1 ×
      collisionRows = `
          <label style="${FIELD_S}">Terrain (${ram ? 'Ramming' : 'Braking'} table)
            <select id="drv-terrain" style="${INPUT_S}">
              <option value="-1">Open (−1 TN)</option>
              <option value="0" selected>Normal (0)</option>
              <option value="1">Restricted (+1 TN)</option>
              <option value="${ram ? 2 : 3}">Tight (+${ram ? 2 : 3} TN)</option>
            </select>
          </label>
          <label style="${FIELD_S}">Vehicle exceeds its Speed Rating (<span id="drv-speedrt">${speedRt}</span>)
            <select id="drv-cexceed" style="${INPUT_S}">
              <option value="0"${over ? '' : ' selected'}>No (0)</option>
              <option value="1"${over ? ' selected' : ''}>Yes (+1 TN)</option>
            </select>
          </label>
          <label style="${FIELD_S}">Autonav active (Rating ${autonav})
            <select id="drv-cautonav" style="${INPUT_S}">
              <option value="0" selected>Off (0)</option>
              <option value="${autonav + (ram ? 2 : 0)}">On (+${autonav + (ram ? 2 : 0)} TN)</option>
            </select>
          </label>
          ${vcrRating ? `<label style="${FIELD_S}">Rigger — VCR Rating ${vcrRating}
            <select id="drv-rigger" style="${INPUT_S}">
              <option value="0">Not using VCR (0)</option>
              <option value="${-vcr2}">Using VCR (−${vcr2} TN)</option>
            </select></label>` : ''}
          <label style="${FULL_S}" title="Maneuver Scores: the vehicle's exceeding the other's −2 / −4, or the other's exceeding it +2 / +4 (SR3 p.${ram ? '143' : '141'}); fleeing several vehicles +1 each">Other modifiers (Maneuver Scores…)
            <input id="drv-cother" type="number" value="0" step="1" style="${INPUT_S}"/>
          </label>`;
      collisionPool = skillDice;
    }

    let result = null;

    await foundry.applications.api.DialogV2.wait({
      window: { title: `${collision ? (collision.test === 'ram' ? 'Ramming Test' : 'Braking Test') : crash ? 'Crash Test' : 'Driving Test'} — ${actor.name}` },
      position: { width: 460 },
      content: `
        <div style="background:#1c2030;border-radius:4px;padding:8px;margin-bottom:10px;font-size:12px;">
          ${infoRow('Driver', droneRolls ? `${actor.name} itself (Pilot ${pilotRating})` : driver.name)}
          ${infoRow('Skill', poolLabel)}
          ${infoRow('Autonav', `${autonav} (added out of combat)`)}
          ${infoRow('Handling (base TN)', `<span id="drv-handling">${handling}</span>`)}
          ${efHandling.value ? infoRow('⚖ Edge', foundry.utils.escapeHTML(efHandling.note)) : ''}
          ${sideAdd ? infoRow('Side-firing mount', `+${sideAdd} recoil on Handling (R3 p.136)`) : ''}
          ${vcrRating ? infoRow('VCR', `Rating ${vcrRating} — Control Pool ${cpLeft} of ${controlPool} left, up to ${cpDice} on this test when rigging`) : ''}
          ${perceiveTN ? infoRow('Perceiving', AstralPerception.note(tester.system)) : ''}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;">
          <label style="${FIELD_S}">Vehicle damage (SR3 p.145)
            <select id="drv-vdamage" style="${INPUT_S}">
              <option value="${_vDmg.tn}" selected>${_vLabel}${_vDmg.tn ? ` (+${_vDmg.tn} TN)` : ' (0)'}</option>
              <option value="0">Undamaged (0)</option>
              <option value="1">Light (+1)</option>
              <option value="2">Moderate (+2)</option>
              <option value="3">Serious (+3)</option>
            </select>
          </label>
          ${offAllowed ? `<label style="${FIELD_S}" title="Off-road is anything unpaved (SR3 p.130)">Road surface
            <select id="drv-offroad" style="${INPUT_S}">
              <option value="0"${offNow ? '' : ' selected'}>On road (Handling ${OffRoad.handling(actor, false)})</option>
              <option value="1"${offNow ? ' selected' : ''}>Off-road (Handling ${OffRoad.handling(actor, true)})</option>
            </select>
          </label>
          <label style="${FIELD_S}" title="SR3 p.131: off-road halves the Speed Rating unless the vehicle has off-road suspension">Off-road suspension
            <span><input type="checkbox" id="drv-keepspeed"${keepsNow ? ' checked' : ''}/> keeps full Speed Rating (${vehicleStat(actor, 'speed')})</span>
          </label>
          <div id="drv-offhint" style="${FULL_S}color:var(--sr-amber);display:none;">Rough terrain: is this off-road?</div>` : ''}
          ${collision ? collisionRows : crash ? crashRows : `<label style="${FIELD_S}">Unfamiliar Vehicle
            <select id="drv-unfamiliar" style="${INPUT_S}">
              <option value="0">No (0)</option>
              <option value="1">Yes (+1 TN)</option>
            </select>
          </label>
          <label style="${FIELD_S}">Stress Level
            <select id="drv-stress" style="${INPUT_S}">
              <option value="-1">Relaxed (−1 TN)</option>
              <option value="0" selected>Normal (0)</option>
              <option value="1">Stressed (+1 TN)</option>
              <option value="2">Tense (+2 TN)</option>
              <option value="3">High (+3 TN)</option>
              <option value="4">Very High (+4 TN)</option>
              <option value="5">Extreme (+5 TN)</option>
            </select>
          </label>
          <label style="${FIELD_S}">Vehicle Size
            <select id="drv-size" style="${INPUT_S}">
              <option value="0">Normal (0)</option>
              <option value="2">Large (+2 TN)</option>
              <option value="3">Very Large (+3 TN)</option>
            </select>
          </label>
          <label style="${FIELD_S}">Weather
            <select id="drv-weather" style="${INPUT_S}">
              <option value="0">Normal (0)</option>
              <option value="2">Bad (+2 TN)</option>
              <option value="4">Terrible (+4 TN)</option>
            </select>
          </label>
          <label style="${FIELD_S}">Terrain
            <select id="drv-terrain" style="${INPUT_S}">
              <option value="-1">Open (−1 TN)</option>
              <option value="0" selected>Normal (0)</option>
              <option value="1">Restricted (+1 TN)</option>
              <option value="3">Tight (+3 TN)</option>
            </select>
          </label>
          <label style="${FIELD_S}">Action During Combat
            <select id="drv-combat" style="${INPUT_S}">
              <option value="0">No (0)</option>
              <option value="2">Yes (+2 TN)</option>
            </select>
          </label>
          ${datajackRow}
          ${riggerRow}`}
          <label style="${FIELD_S}">Base TN
            <input id="drv-tn" type="number" value="${handling}" min="2" max="30" style="${INPUT_S}"/>
          </label>
          <label style="${FULL_S}">Total Pool Dice
            <input id="drv-pool" type="number" value="${collisionPool ?? crashPool ?? basePool}" min="1" max="30" style="${INPUT_S}"/>
          </label>
        </div>
        <div style="margin-top:10px;padding:6px 10px;background:#1c2030;border-radius:4px;display:flex;gap:20px;font-size:12px;color:#7880a0;">
          <span>Final TN: <strong style="color:#dde1f0;" id="drv-tn-out">${handling}</strong></span>
          <span>Pool: <strong style="color:#dde1f0;" id="drv-pool-out">${collisionPool ?? crashPool ?? basePool}</strong></span>
        </div>
      `,
      render: (_ev, dialog) => {
        const el      = dialog.element;
        const poolInp = el.querySelector('#drv-pool');

        const update = () => {
          const baseTN     = parseInt(el.querySelector('#drv-tn')?.value   ?? handling);
          const basePoolEl = parseInt(el.querySelector('#drv-pool')?.value ?? basePool);
          const selIds     = ['#drv-vdamage','#drv-unfamiliar','#drv-stress','#drv-size',
                              '#drv-weather','#drv-terrain','#drv-combat',
                              '#drv-datajack','#drv-rigger','#drv-cspeed','#drv-cexceed','#drv-cautonav','#drv-cother'];
          const mods = selIds.reduce((sum, id) => {
            const node = el.querySelector(id);
            return sum + (node ? parseInt(node.value ?? 0) : 0);
          }, 0);
          const tnOut   = el.querySelector('#drv-tn-out');
          const poolOut = el.querySelector('#drv-pool-out');
          if (tnOut)   tnOut.textContent   = Math.max(2, baseTN + mods + perceiveTN);
          if (poolOut) poolOut.textContent = basePoolEl;
        };

        // SR3 pool: Vehicle Skill + (rigger using VCR → Control Pool dice, up to the skill;
        // else out of combat → Autonav; else nothing). Recomputed when combat/VCR changes.
        const riggerEl = el.querySelector('#drv-rigger');
        const combatEl = el.querySelector('#drv-combat');
        const recomputePool = () => {
          const usingVCR = riggerEl ? (parseInt(riggerEl.value) || 0) !== 0 : false;
          const combatOn = (parseInt(combatEl?.value) || 0) > 0;
          const bonus    = usingVCR ? cpDice : (combatOn || collision ? 0 : autonav);
          if (poolInp) poolInp.value = Math.max(1, skillDice + bonus);
          update();
        };
        // Off-road: swap the base TN and the Speed Rating shown; the hint never ticks anything.
        const offEl  = el.querySelector('#drv-offroad');
        const keepEl = el.querySelector('#drv-keepspeed');
        const terrEl = el.querySelector('#drv-terrain');
        const offUpdate = () => {
          if (!offEl) return;
          const off = offEl.value === '1';
          const rt  = OffRoad.speedRating(actor, off, keepEl.checked);
          el.querySelector('#drv-speedrt')?.replaceChildren(document.createTextNode(rt));
          const exc = el.querySelector('#drv-cexceed');
          if (exc) exc.value = rt > 0 && (collision.ctx?.speed ?? 0) > rt ? '1' : '0';
          update();
        };
        const offHint = () => {
          const hint = el.querySelector('#drv-offhint');
          if (hint) hint.style.display = offEl.value === '0' && Number(terrEl?.value) >= 1 ? '' : 'none';
        };
        offEl?.addEventListener('change', () => {
          const h = OffRoad.handling(actor, offEl.value === '1') + defTnMod + sideAdd + efHandling.value;
          el.querySelector('#drv-tn').value = h;
          el.querySelector('#drv-handling')?.replaceChildren(document.createTextNode(h));
          offUpdate(); offHint();
        });
        keepEl?.addEventListener('change', offUpdate);
        terrEl?.addEventListener('change', offHint);
        offHint();
        update();   // the printed Final TN includes anything pre-applied (perceiving, TODO 373)
        riggerEl?.addEventListener('change', recomputePool);
        combatEl?.addEventListener('change', recomputePool);

        el.querySelectorAll('select, input').forEach(n => {
          n.addEventListener('change', update);
          n.addEventListener('input',  update);
        });
      },
      buttons: [
        {
          label: 'Roll',
          action: 'roll',
          default: true,
          callback: (_e, _b, dialog) => {
            const el     = dialog.element;
            const getInt = id => parseInt(el.querySelector(id)?.value ?? 0);
            const baseTN   = getInt('#drv-tn');
            const totalPool = getInt('#drv-pool');
            const selIds   = ['#drv-vdamage','#drv-unfamiliar','#drv-stress','#drv-size',
                              '#drv-weather','#drv-terrain','#drv-combat',
                              '#drv-datajack','#drv-rigger','#drv-cspeed','#drv-cexceed','#drv-cautonav','#drv-cother'];
            const mods = selIds.reduce((sum, id) => {
              const node = el.querySelector(id);
              return sum + (node ? parseInt(node.value ?? 0) : 0);
            }, 0);
            const offSel = el.querySelector('#drv-offroad');
            result = { pool: totalPool, tn: Math.max(2, baseTN + mods + perceiveTN),
              usingVCR: (parseInt(el.querySelector('#drv-rigger')?.value) || 0) !== 0,
              offRoad: offSel ? OffRoad.changes(actor, offSel.value === '1', el.querySelector('#drv-keepspeed').checked) : {} };
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (!result) return;
    if (Object.keys(result.offRoad ?? {}).length) await SR3EVehicleSheet.saveOffRoad(actor, result.offRoad);
    // Charge the Control Pool dice in the pool (TODO 373): what is over the skill (and, crashing, Autonav).
    const over = result.pool - skillDice - (crash ? autonav : 0);
    const used = droneRolls || !(crash || result.usingVCR) ? 0 : Math.max(0, Math.min(cpDice, over));
    if (used > 0) {
      const spent = await tester.spendControlPool(used);
      if (spent < used) {
        ui.notifications.warn(`${tester.name}: only ${spent} of ${used} Control Pool dice were available.`);
        result.pool -= used - spent;
      }
    }
    if (crash || collision) {
      const ctx = collision?.ctx;
      const ram = collision?.test === 'ram';
      await tester.rollPool(result.pool, result.tn,
        collision ? (ram ? `Ramming — ${actor.name}` : `Braking Test — ${actor.name}`) : `Crash Test — ${actor.name}`,
        collision
          // The Ramming card (`_buildRamDamageHtml`) is built on the wave card, after any 💥 explosions; the
          // Braking Test's outcome is a follow-up that runs once the last 💥 is rolled (TODO 189).
          ? (ram ? { isRammingRoll: true, rammingContext: { collision: ctx } }
                 : { followUp: { kind: 'collisionBraking', ctx: { cc: ctx, tn: result.tn } } })
          : { isCrashRoll: true, crashContext: crash });
      return;
    }
    await tester.rollPool(result.pool, result.tn, `Driving Test — ${actor.name}`, {
      crashOnFailVehicleId: actor.id,
    });
  }

  static async _onItemDelete(_ev, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window: { title: `Delete ${item.name}?` },
      content: `<p>Delete <strong>${item.name}</strong>? This cannot be undone.</p>`,
    });
    if (confirmed) await item.delete();
  }

  static async _onRollWeapon(ev, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    await item.rollWeapon({ physicalDice: ev.shiftKey ?? false });
  }

  static async _onRollMelee(ev, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    await item.rollMelee({ physicalDice: ev.shiftKey ?? false });
  }

  static async _onSetVcrMode(_ev, _target) {
    // One primary drone per rigger (SR3 p.154, TODO 237): the rigger's other VCR vehicles drop to RCD.
    const rigger = this.actor.system.driverActorId?.trim() ?? '';
    const same   = (a, b) => ActorRef.same(a, b);
    for (const id of PrimaryDrone.toDemote(PrimaryDrone.roster(game.actors), rigger, this.actor.id, same)) {
      const v = actorFrom(id);
      if (!v) continue;
      await v.update({ 'system.controlMode': 'rcd' });
      ui.notifications.info(`${v.name} drops to RCD — only one primary drone (SR3 p.154).`);
    }
    await this.actor.update({ 'system.controlMode': 'vcr' });
  }

  static async _onSetRcdMode(_ev, _target) {
    await this.actor.update({ 'system.controlMode': 'rcd' });
  }

  static async _onToggleTemplate(_ev, _target) {
    const current = !!this.actor.getFlag('The2ndChumming3e', 'isTemplate');
    await this.actor.setFlag('The2ndChumming3e', 'isTemplate', !current);
  }

  static async _onMarkAsLive(_ev, _target) {
    await this.actor.setFlag('The2ndChumming3e', 'isTemplate', false);
  }

  /**
   * Copy this template into a live vehicle · TODO 71
   *
   * ⚠ **Relays through the GM.** `Actor.create` needs `ACTOR_CREATE`, which the base Player
   * role does not have, so this threw for anyone but the GM — the same defect as the character
   * sheet's "+ Add Vehicle", found by `tests/gm-writes.test.mjs` rather than from play. The
   * verb also grants the requester ownership, which a bare create does not.
   */
  static async _onDeployTemplate(_ev, _target) {
    let result;
    try {
      result = await game.sr3e.SR3EQuery.asGM('sr3e.actor.create', {
        fromActorId: actorRef(this.actor),
        name:        `${this.actor.name} (copy)`,
      });
    } catch (err) {
      console.error('SR3E | template deploy failed:', err);
      ui.notifications.error('Could not deploy the template — is a GM connected?');
      return;
    }
    const created = result?.uuid ? await fromUuid(result.uuid) : null;
    if (created?.isOwner) created.sheet.render(true);
  }

  /** 🛠 Design — this vehicle's stored design in the Vehicle Designer (TODO 287); re-saving offers the changes. */
  static _onOpenDesign(_ev, _target) {
    game.sr3e.SR3EVehicleDesigner.open(this.actor);
  }

  static async _onSetAutoMode(_ev, _target) {
    await this.actor.update({ 'system.controlMode': '', 'system.driverActorId': '' });
  }
}
