import { vcrLevel as vcrLevelOf } from './data/item-rating.mjs';
import { CyberCapacity } from './data/cyber-capacity.mjs';
import { Rigging } from './data/rigging.mjs';
import { StallSpeed } from './data/stall-speed.mjs';
import { openTestFirstWave, openTestExplode, openTestPending, openTestHighest } from './data/open-test.mjs';
import { actorFrom } from './data/actor-ref.mjs';
import { vehicleStat } from './data/vehicle-mods.mjs';
import { OffRoad } from './data/off-road.mjs';
import { VehicleTypes } from './data/vehicle-types.mjs';
import { ChaseStrip } from './data/chase-strip.mjs';
import { EdgesFlaws } from './data/edges-flaws.mjs';

const VEHICLE_TYPES = [
  { key: 'car',          label: 'Car',                        score:   0 },
  { key: 'sports_car',   label: 'Sports Car',                 score:   3 },
  { key: 'limousine',    label: 'Limousine / Light Truck / Van', score:-3 },
  { key: 'motorcycle',   label: 'Motorcycle / Motorbike',     score:   5 },
  { key: 'heavy_truck',  label: 'Heavy Truck',                score:  -5 },
  { key: 'lav',          label: 'LAV',                        score:  10 },
  { key: 'hovercraft',   label: 'Hovercraft',                 score:   2 },
  { key: 'helicopter',   label: 'Helicopter',                 score:   5 },
  { key: 'lta',          label: 'LTA',                        score: -10 },
  { key: 'large_airplane',label:'Large Airplane',             score:  -5 },
  { key: 'hsct',         label: 'HSCT / Suborbital',          score: -15 },
  { key: 'fighter_jet',  label: 'Fighter Jet',                score:  20 },
];

const TERRAIN_TYPES = [
  { key: 'open',       label: 'Open',       score:   0 },
  { key: 'normal',     label: 'Normal',     score:  -2 },
  { key: 'restricted', label: 'Restricted', score:  -4 },
  { key: 'tight',      label: 'Tight',      score: -10 },
];

// Map vehicle actor vehicleType → default chase type key
const ACTOR_TYPE_DEFAULT = {
  car:        'car',
  motorcycle: 'motorcycle',
  military:   'heavy_truck',
  truck:      'heavy_truck',
  van:        'limousine',
  drone:      'car',
  boat:       'car',
  hovercraft: 'hovercraft',
  ship:       'car',
  submarine:  'car',
  helicopter: 'helicopter',
  fixedwing:  'large_airplane',
  airship:    'lta',
  aircraft:   'helicopter',
  other:      'car',
};

// Map chase vehicle type key → skill name keywords for driver pool lookup
const SKILL_KEYWORDS = {
  car:          ['car', 'automobile'],
  sports_car:   ['car', 'automobile'],
  limousine:    ['car', 'automobile', 'van'],
  motorcycle:   ['motorcycle', 'bike', 'cycle'],
  heavy_truck:  ['truck'],
  lav:          ['walker', 'lav', 'tracks'],
  hovercraft:   ['hovercraft'],
  helicopter:   ['rotor', 'helicopter'],
  lta:          ['lta', 'airship'],
  large_airplane:['fixed-wing', 'aircraft'],
  hsct:         ['suborbital', 'semiballistic'],
  fighter_jet:  ['fixed-wing', 'aircraft', 'vectored'],
};

export class SR3EVehicleChase extends foundry.applications.api.ApplicationV2 {

  static DEFAULT_OPTIONS = {
    id:      'sr3e-vehicle-chase',
    classes: ['sr3e', 'vehicle-chase'],
    tag:     'div',
    window:  { title: 'Vehicle Chase', resizable: true },
    position:{ width: 900, height: 660 },
    resizable: true,
  };

  static instance = null;

  static open() {
    if (!SR3EVehicleChase.instance || SR3EVehicleChase.instance.rendered === false) {
      SR3EVehicleChase.instance = new SR3EVehicleChase();
    }
    SR3EVehicleChase.instance.render(true);
    return SR3EVehicleChase.instance;
  }

  /* ------------------------------------------------------------------ */
  /*  State                                                               */
  /* ------------------------------------------------------------------ */

  _turn         = 1;
  _terrain      = 'normal';
  _participants = [];
  /*
    participant = {
      id:                string,
      vehicleActorId:    string,
      driverActorId:     string,
      passengerActorIds: string[],
      chaseVehicleType:  string,   // key into VEHICLE_TYPES (fixed for chase)
      speed:             number,
      distance:          number,   // 0 = front, negative = behind
      controlAlloc:      number,
      driverPoints:      number|null,
      initiatives:       { [actorId]: number },
    }
  */

  /* ------------------------------------------------------------------ */
  /*  Rendering                                                           */
  /* ------------------------------------------------------------------ */

  async _renderHTML(_ctx, _opts) {
    const div = document.createElement('div');
    div.style.cssText = 'flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden;';
    div.innerHTML = this._build();
    return div;
  }

  _replaceHTML(result, content, _opts) {
    content.replaceChildren(result);
  }

  _onRender(_ctx, _opts) {
    const el = this.element;

    el.querySelector('#chase-terrain')?.addEventListener('change', ev => {
      this._terrain = ev.target.value;
      this._refreshAllScores();
    });

    el.querySelector('#chase-add-vehicle')?.addEventListener('click', () => this._addParticipant());
    el.querySelector('#chase-roll-all-driver')?.addEventListener('click', () => this._rollAllDriverPoints());
    el.querySelector('#chase-roll-all-init')?.addEventListener('click',   () => this._rollAllInitiative());
    el.querySelector('#chase-next-turn')?.addEventListener('click',        () => this._nextTurn());
    el.querySelector('#chase-end')?.addEventListener('click',              () => this._endChase());
    el.querySelector('#chase-action-accel')?.addEventListener('click',    () => this._actionAccelBrake());
    el.querySelector('#chase-action-position')?.addEventListener('click', () => this._actionPositioning());
    el.querySelector('#chase-action-ram')?.addEventListener('click',      () => this._actionRamming());
    el.querySelector('#chase-action-crash')?.addEventListener('click',    () => this._actionCrash());
    el.querySelector('#chase-action-collision')?.addEventListener('click', () => this._actionCollision());
    el.querySelector('#chase-action-hiding')?.addEventListener('click',     () => this._actionHiding());
    el.querySelector('#chase-action-relocate')?.addEventListener('click',  () => this._actionRelocating());

    for (const p of this._participants) {
      this._wireParticipant(p);
    }
  }

  _wireParticipant(p) {
    const el  = this.element;
    const pid = p.id;

    // Vehicle actor select → auto-set chase type, full re-render (structure may change)
    el.querySelector(`#p-${pid}-vehicle`)?.addEventListener('change', ev => {
      p.vehicleActorId = ev.target.value;
      const vActor = actorFrom(p.vehicleActorId);
      if (vActor) p.chaseVehicleType = ACTOR_TYPE_DEFAULT[VehicleTypes.norm(vActor.system.vehicleType)] ?? 'car';
      // Start from the vehicle's own passenger list (TODO 74), so the chase and the vehicle
      // sheet stop keeping two unrelated rosters. Only into an empty list — never over names
      // the GM already added here.
      if (vActor && !p.passengerActorIds.length) {
        p.passengerActorIds = (vActor.system.passengerActorIds ?? [])
          .filter(id => id !== p.driverActorId && actorFrom(id));
      }
      p.driverPoints = null;
      this.render();
    });

    // Chase vehicle type (score only) → in-place score update
    el.querySelector(`#p-${pid}-vtype`)?.addEventListener('change', ev => {
      p.chaseVehicleType = ev.target.value;
      this._refreshScores(p);
    });

    // Speed → in-place score update
    el.querySelector(`#p-${pid}-speed`)?.addEventListener('input', ev => {
      p.speed = (parseFloat(ev.target.value) || 0) / 1.2; // store as km/ct
      this._refreshScores(p);
      this._refreshStrip();
    });
    // …and once the GM has finished typing it: an aircraft that has dropped below its stall speed (SR3 p.132).
    el.querySelector(`#p-${pid}-speed`)?.addEventListener('change', () => this._checkStall(p));

    // Off-road (TODO 227) → saved on the vehicle, so the sheet and every dialog agree.
    el.querySelector(`#p-${pid}-offroad`)?.addEventListener('change', async ev => {
      const v = actorFrom(p.vehicleActorId);
      if (!v) return;
      await game.sr3e.SR3EVehicleSheet.saveOffRoad(v, { 'system.offRoad': ev.target.checked });
      this.render();
    });

    // Distance → just store
    el.querySelector(`#p-${pid}-distance`)?.addEventListener('input', ev => {
      p.distance = parseInt(ev.target.value) || 0;
      this._refreshStrip();
    });

    // Quarry → exclusive reference point; others' distances are relative to it (0 itself).
    el.querySelector(`#p-${pid}-quarry`)?.addEventListener('change', ev => {
      if (ev.target.checked) {
        for (const x of this._participants) x.isQuarry = (x.id === pid);
        p.distance = 0;
      } else {
        p.isQuarry = false;
      }
      this.render();
    });

    // Driver select → auto-detect VCR, full re-render
    el.querySelector(`#p-${pid}-driver`)?.addEventListener('change', ev => {
      p.driverActorId = ev.target.value;
      const detected  = this._detectVcr(p.driverActorId);
      p.vcrRating     = detected;
      p.vcrActive     = detected > 0;
      p.controlAlloc  = this._controlPool(p);
      p.driverPoints  = null;
      this.render();
    });

    // VCR rating → update stored value, refresh control pool label in-place
    el.querySelector(`#p-${pid}-vcr-rating`)?.addEventListener('input', ev => {
      p.vcrRating = parseInt(ev.target.value) || 0;
      const newMax = this._controlPool(p);
      const lbl = el.querySelector(`#p-${pid}-ctrl-lbl`);
      const inp = el.querySelector(`#p-${pid}-control`);
      if (lbl) lbl.textContent = `Control Pool (max ${newMax})`;
      if (inp) inp.max = newMax;
    });

    // VCR active toggle → refresh control pool max
    el.querySelector(`#p-${pid}-vcr-active`)?.addEventListener('change', ev => {
      p.vcrActive = ev.target.checked;
      const newMax = this._controlPool(p);
      const lbl = el.querySelector(`#p-${pid}-ctrl-lbl`);
      const inp = el.querySelector(`#p-${pid}-control`);
      if (lbl) lbl.textContent = `Control Pool (max ${newMax})`;
      if (inp) inp.max = newMax;
    });

    // Control allocation → just store (used when roll button is clicked)
    el.querySelector(`#p-${pid}-control`)?.addEventListener('input', ev => {
      p.controlAlloc = parseInt(ev.target.value) || 0;
    });

    // Roll driver points
    el.querySelector(`#p-${pid}-roll-driver`)?.addEventListener('click', () => this._rollDriverPoints(pid));

    // Roll initiative for this vehicle
    el.querySelector(`#p-${pid}-roll-init`)?.addEventListener('click', () => this._rollInitiative(pid));

    // Add passenger via select change
    el.querySelector(`#p-${pid}-add-passenger`)?.addEventListener('change', ev => {
      const aid = ev.target.value;
      if (!aid) return;
      if (!p.passengerActorIds.includes(aid)) p.passengerActorIds.push(aid);
      this.render();
    });

    // Remove individual passenger
    el.querySelectorAll(`[data-remove-passenger][data-pid="${pid}"]`).forEach(btn => {
      btn.addEventListener('click', ev => {
        const aid = ev.currentTarget.dataset.actorId;
        p.passengerActorIds = p.passengerActorIds.filter(id => id !== aid);
        this.render();
      });
    });

    // Remove whole vehicle
    el.querySelector(`#p-${pid}-remove`)?.addEventListener('click', () => {
      this._participants = this._participants.filter(x => x.id !== pid);
      this.render();
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Score helpers — in-place DOM update to avoid focus loss            */
  /* ------------------------------------------------------------------ */

  _scores(p) {
    const terrainScore = TERRAIN_TYPES.find(t => t.key === this._terrain)?.score ?? 0;
    const vehicleScore = VEHICLE_TYPES.find(v => v.key === p.chaseVehicleType)?.score ?? 0;
    const speedScore   = Math.floor(p.speed / 10);
    const maneuver     = typeof p.driverPoints === 'number'
      ? vehicleScore + terrainScore + speedScore + p.driverPoints
      : null;
    return { terrainScore, vehicleScore, speedScore, maneuver };
  }

  _refreshScores(p) {
    const el = this.element;
    const { terrainScore, vehicleScore, speedScore, maneuver } = this._scores(p);
    const fmt = n => (n >= 0 ? '+' : '') + n;
    el.querySelector(`#p-${p.id}-sv`)?.replaceChildren(document.createTextNode(fmt(vehicleScore)));
    el.querySelector(`#p-${p.id}-st`)?.replaceChildren(document.createTextNode(fmt(terrainScore)));
    el.querySelector(`#p-${p.id}-ss`)?.replaceChildren(document.createTextNode(fmt(speedScore)));
    el.querySelector(`#p-${p.id}-sm`)?.replaceChildren(document.createTextNode(maneuver ?? '?'));
    const hint = el.querySelector(`#p-${p.id}-offhint`);
    if (hint) hint.hidden = !OffRoad.hintTerrain(actorFrom(p.vehicleActorId), this._terrain);
  }

  _refreshAllScores() {
    for (const p of this._participants) this._refreshScores(p);
  }

  /* ------------------------------------------------------------------ */
  /*  HTML builders                                                       */
  /* ------------------------------------------------------------------ */

  _build() {
    const terrainOpts = TERRAIN_TYPES.map(t =>
      `<option value="${t.key}" ${this._terrain === t.key ? 'selected' : ''}>${t.label} (${t.score <= 0 ? t.score : '+' + t.score})</option>`
    ).join('');

    return `
      <div class="chase-inner">
        <div class="chase-header">
          <span class="chase-turn-badge">Turn ${this._turn}</span>
          <label class="chase-terrain-label">Terrain
            <select id="chase-terrain">${terrainOpts}</select>
          </label>
          <div style="flex:1"></div>
          <button id="chase-roll-all-driver" type="button" class="btn-sm">Roll All Driver Points</button>
          <button id="chase-roll-all-init"   type="button" class="btn-sm">Roll All Initiative</button>
        </div>
        <div class="chase-strip" id="chase-strip">${this._buildStrip()}</div>
        <div class="chase-participants">
          ${this._participants.map(p => this._buildParticipant(p)).join('')}
          <button id="chase-add-vehicle" type="button" class="btn-add" style="margin-top:8px;">+ Add Vehicle</button>
        </div>
        <div class="chase-actions">
          <span class="chase-actions-label">Actions:</span>
          <button id="chase-action-accel"    type="button" class="btn-sm">Accel / Brake</button>
          <button id="chase-action-position" type="button" class="btn-sm">Positioning</button>
          <button id="chase-action-ram"      type="button" class="btn-sm">Ramming</button>
          <button id="chase-action-crash"    type="button" class="btn-sm">Crash</button>
          <button id="chase-action-collision" type="button" class="btn-sm" title="Hit a person, another vehicle or a barrier — by accident or as a ram (SR3 p.142-148)">💥 Collision</button>
          <button id="chase-action-hiding"    type="button" class="btn-sm">Hiding</button>
          <button id="chase-action-relocate" type="button" class="btn-sm">Relocating</button>
        </div>
        <div class="chase-footer">
          <button id="chase-next-turn" type="button" class="btn-add">Next Turn →</button>
          <button id="chase-end"       type="button" class="btn-sm chase-end-btn">End Chase</button>
        </div>
      </div>`;
  }

  /**
   * 🏁 The range-band strip (TODO 358): display only. One lane per vehicle (token picture, name), the quarry as the reference line, the metres
   * between each pursuer and the quarry, closing/opening, ramming reach (SR3 p.142), damage and who holds the lead. Rules: `data/chase-strip.mjs`.
   */
  _buildStrip() {
    const rows = this._participants.filter(p => p.vehicleActorId).map(p => {
      const v = actorFrom(p.vehicleActorId);
      const info = this._vehicleDamageInfo(p.vehicleActorId);
      return {
        id: p.id, name: v?.name ?? 'Vehicle', img: v?.prototypeToken?.texture?.src || v?.img || '',
        isQuarry: !!p.isQuarry, distance: p.distance, speed: p.speed, accel: v ? vehicleStat(v, 'accel') : 0,
        damage: v?.system?.damage?.value ?? 0, body: v?.system?.attributes?.body?.base ?? 4,
        condition: info.condition, label: info.label,
      };
    });
    if (!rows.length) return '<div class="chase-strip-empty">Add vehicles to see the chase laid out.</div>';
    const L = ChaseStrip.layout(rows);
    const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
    const note = !L.hasQuarry ? 'No quarry set — tick Quarry on one vehicle to lay the others out against it.'
      : L.tiedLead ? 'Side by side at the front — nobody holds the lead.' : '';
    const lanes = L.lanes.map(l => {
      const x = `calc(var(--chase-strip-pad) + ${l.pos} * (100% - 2 * var(--chase-strip-pad)))`;
      const q = L.quarry;
      let gap = '';
      if (L.hasQuarry && !l.isQuarry && q) {
        const lo = Math.min(l.pos, q.pos), w = Math.abs(l.pos - q.pos);
        gap = `<span class="chase-strip-gap chase-strip-gap-${l.band}" style="left:calc(var(--chase-strip-pad) + ${lo} * (100% - 2 * var(--chase-strip-pad)));width:calc(${w} * (100% - 2 * var(--chase-strip-pad)))"></span>`;
      }
      const tr = l.trend ? ` · ${l.trend.kind}${l.trend.rate ? ` ${l.trend.rate} m/turn` : ''}` : '';
      const band = l.band === 'ram' ? ' · in ramming reach' : '';
      const where = ChaseStrip.where(l);
      const dmg = l.condition === 'none' ? '' : ` · ${esc(l.label)}`;
      return `<div class="chase-strip-lane${l.lead ? ' chase-strip-lead' : ''}${l.isQuarry ? ' chase-strip-quarry' : ''} chase-strip-dmg-${l.condition}" data-pid="${esc(l.id)}">
        <div class="chase-strip-name" title="${esc(l.name)}">${l.lead ? '👑 ' : ''}${esc(l.name)}</div>
        <div class="chase-strip-track">${gap}
          <img class="chase-strip-token" src="${esc(l.img)}" alt="${esc(l.name)}" style="left:${x}"/>
        </div>
        <div class="chase-strip-info"><span>${esc(where)}${tr}${band}${dmg}</span>
          <span class="chase-strip-dmgbar" title="Vehicle damage"><i style="width:${Math.round(l.damageFill * 100)}%"></i></span></div>
      </div>`;
    }).join('');
    return `${note ? `<div class="chase-strip-note">${esc(note)}</div>` : ''}${lanes}`;
  }

  /** Redraw just the strip (a typed distance must not re-render the window and steal focus). */
  _refreshStrip() {
    const box = this.element?.querySelector('#chase-strip');
    if (box) box.innerHTML = this._buildStrip();
  }

  _buildParticipant(p) {
    const pid = p.id;
    const { terrainScore, vehicleScore, speedScore, maneuver } = this._scores(p);
    const fmt        = n => (n >= 0 ? '+' : '') + n;
    const dp         = p.driverPoints ?? '—';
    const dmgInfo    = this._vehicleDamageInfo(p.vehicleActorId);
    const dmgDisplay = dmgInfo.condition === 'none' ? '—'
      : `${dmgInfo.label} (+${dmgInfo.tnMod} TN, −${dmgInfo.initPenalty} Init)`;

    const vehicles   = game.actors.filter(a => a.type === 'vehicle' && game.sr3e.isLiveActor(a));
    const characters = game.actors.filter(a => ['character', 'npc'].includes(a.type) && game.sr3e.isLiveActor(a));
    const controlPool = this._controlPool(p);
    const vehicle    = actorFrom(p.vehicleActorId);

    const vehicleOpts = [
      `<option value="">— Select Vehicle —</option>`,
      ...vehicles.map(a => `<option value="${a.id}" ${p.vehicleActorId === a.id ? 'selected' : ''}>${a.name}</option>`),
    ].join('');

    const driverOpts = [
      `<option value="">— None —</option>`,
      ...characters.map(a => `<option value="${a.id}" ${p.driverActorId === a.id ? 'selected' : ''}>${a.name}</option>`),
    ].join('');

    const vtypeOpts = VEHICLE_TYPES.map(vt =>
      `<option value="${vt.key}" ${p.chaseVehicleType === vt.key ? 'selected' : ''}>${vt.label} (${fmt(vt.score)})</option>`
    ).join('');

    const passengerTags = p.passengerActorIds.map(aid => {
      const a = actorFrom(aid);
      return `<span class="chase-passenger-tag">
        ${a?.name ?? '?'}
        <a data-remove-passenger data-pid="${pid}" data-actor-id="${aid}">✕</a>
      </span>`;
    }).join('');

    const availPassengers = characters.filter(a =>
      a.id !== p.driverActorId && !p.passengerActorIds.includes(a.id)
    );
    const passengerAddOpts = [
      `<option value="">+ Add Passenger</option>`,
      ...availPassengers.map(a => `<option value="${a.id}">${a.name}</option>`),
    ].join('');

    const allActorIds = [p.driverActorId, ...p.passengerActorIds].filter(Boolean);
    const initRows = allActorIds.map(aid => {
      const a    = actorFrom(aid);
      const init = p.initiatives[aid];
      const role = aid === p.driverActorId ? 'Driver' : 'Passenger';
      return `<div class="chase-init-row">
        <span>${a?.name ?? '?'} <small class="chase-role">(${role})</small></span>
        <strong>${init ?? '—'}</strong>
      </div>`;
    }).join('');

    return `
      <div class="chase-participant">
        <div class="chase-p-header">
          <select id="p-${pid}-vehicle" class="chase-vehicle-select">${vehicleOpts}</select>
          <button id="p-${pid}-remove" type="button" class="btn-sm chase-remove-btn">Remove</button>
        </div>
        <div class="chase-p-body">

          <div class="chase-p-left">
            <label class="chase-field">Chase Type (fixed)
              <select id="p-${pid}-vtype">${vtypeOpts}</select>
            </label>
            <div class="chase-field-pair">
              <label class="chase-field">Speed (km/h)
                <input id="p-${pid}-speed" type="number" value="${Math.round(p.speed * 1.2)}" min="0"/>
              </label>
              <label class="chase-field" title="Distance to the quarry: positive = behind (pursuing), negative = ahead (blocking).">Distance (m)
                <div style="display:flex;align-items:center;gap:5px">
                  <input id="p-${pid}-distance" type="number" value="${p.distance}"
                         ${p.isQuarry ? 'disabled' : ''} style="${p.isQuarry ? 'opacity:0.4;' : ''}flex:1;min-width:0"/>
                  <label style="display:flex;align-items:center;gap:2px;font-size:10px;white-space:nowrap;cursor:pointer"
                         title="Quarry — the chase reference point. Everyone else's distance is measured relative to it.">
                    <input type="checkbox" id="p-${pid}-quarry" ${p.isQuarry ? 'checked' : ''}/> Quarry
                  </label>
                </div>
              </label>
            </div>
            ${vehicle && OffRoad.applies(vehicle) ? `
            <label class="chase-field" style="flex-direction:row;align-items:center;gap:5px;cursor:pointer"
                   title="SR3 p.130-131: anything unpaved. Off-road Handling ${OffRoad.handling(vehicle, true)}; Speed Rating ${OffRoad.speedRating(vehicle, true)}. Saved on the vehicle.">
              <input type="checkbox" id="p-${pid}-offroad" ${OffRoad.active(vehicle) ? 'checked' : ''}/> Off-road
              <small id="p-${pid}-offhint" style="color:var(--sr-amber)" ${OffRoad.hintTerrain(vehicle, this._terrain) ? '' : 'hidden'}>rough terrain — off-road?</small>
            </label>` : ''}
            <div class="chase-scores">
              <div class="chase-score-row">
                <span>Vehicle</span><strong id="p-${pid}-sv">${fmt(vehicleScore)}</strong>
              </div>
              <div class="chase-score-row">
                <span>Terrain</span><strong id="p-${pid}-st">${fmt(terrainScore)}</strong>
              </div>
              <div class="chase-score-row">
                <span>Speed</span><strong id="p-${pid}-ss">${fmt(speedScore)}</strong>
              </div>
              <div class="chase-score-row">
                <span>Driver Pts</span><strong>${dp}</strong>
              </div>
              <div class="chase-score-row chase-maneuver-row">
                <span>Maneuver</span><strong id="p-${pid}-sm">${maneuver ?? '?'}</strong>
              </div>
              ${dmgInfo.condition !== 'none' ? `
              <div class="chase-score-row" style="color:${dmgInfo.isDisabled || dmgInfo.isDestroyed ? '#c94040' : '#d49030'};">
                <span>Damage</span><strong>${dmgDisplay}</strong>
              </div>` : ''}
            </div>
          </div>

          <div class="chase-p-right">
            <label class="chase-field">Driver
              <select id="p-${pid}-driver">${driverOpts}</select>
            </label>
            ${p.driverActorId ? `
              <div class="chase-field-pair">
                <label class="chase-field">VCR Rating
                  <input id="p-${pid}-vcr-rating" type="number" value="${p.vcrRating}" min="0" max="6"/>
                </label>
                <label class="chase-field chase-vcr-active">
                  <input type="checkbox" id="p-${pid}-vcr-active" ${p.vcrActive ? 'checked' : ''}/>
                  VCR Active
                </label>
              </div>
              <div class="chase-field-pair">
                <label class="chase-field">
                  <span id="p-${pid}-ctrl-lbl">Control Pool (max ${controlPool})</span>
                  <input id="p-${pid}-control" type="number"
                    value="${Math.min(p.controlAlloc, controlPool)}" min="0" max="${controlPool}"/>
                </label>
                <button id="p-${pid}-roll-driver" type="button" class="btn-sm" style="align-self:flex-end;">
                  Roll Driver
                </button>
              </div>
            ` : `<div class="chase-no-driver">No driver assigned</div>`}

            <div class="chase-initiative">
              <div class="chase-init-header">Initiative</div>
              ${initRows || '<div class="chase-no-driver">No actors</div>'}
              ${allActorIds.length ? `
                <button id="p-${pid}-roll-init" type="button" class="btn-sm" style="margin-top:4px;">
                  Roll Initiative
                </button>` : ''}
            </div>

            <div class="chase-passengers">
              ${passengerTags}
              <select id="p-${pid}-add-passenger" class="chase-add-passenger">${passengerAddOpts}</select>
            </div>
          </div>

        </div>
      </div>`;
  }

  /* ------------------------------------------------------------------ */
  /*  State mutations                                                     */
  /* ------------------------------------------------------------------ */

  _addParticipant() {
    this._participants.push({
      id:               foundry.utils.randomID(),
      vehicleActorId:   '',
      driverActorId:    '',
      passengerActorIds:[],
      chaseVehicleType: 'car',
      speed:            0,
      distance:         0,
      isQuarry:         false,
      controlAlloc:     0,
      vcrRating:        0,
      vcrActive:        false,
      driverPoints:     null,
      initiatives:      {},
    });
    this.render();
  }

  // SR3 Vehicle Chase: the Control Pool dice this driver may put into one test — Reaction + 2 × VCR,
  // up to the Vehicle Skill rating (no spec bonus) · SR3 p.44. ⚠ 0 unless rigged: "The cops driving
  // the Lone Star Cruisers are not rigged, so they get no Control Pool dice" (p.141). Until 0.6.1
  // every driver got their skill rating here (TODO 167). 0 with no applicable vehicle skill too
  // (defaulting → no Control Pool).
  _controlPool(p) {
    const driver = actorFrom(p?.driverActorId);
    if (!driver) return 0;
    const vcr = p.vcrActive ? (p.vcrRating ?? 0) : 0;
    if (!vcr) return 0;
    const keywords = SKILL_KEYWORDS[p.chaseVehicleType] ?? [];
    const skill = driver.items.find(i => {
      if (i.type !== 'skill') return false;
      const sName = (i.system.skillName || i.name || '').toLowerCase();
      return keywords.some(kw => sName.includes(kw));
    });
    if (!skill) return 0;
    // Only what the driver has left this Combat Turn (TODO 373). A VCR typed into the chase window by hand, on a
    // driver with no Control Pool of their own, is left as the GM set it.
    const total = Rigging.controlPool(driver.system.attributes?.reaction?.base ?? 0, vcr);
    const left  = (driver.system.derived?.controlPool ?? 0) > 0
      ? Math.min(total, driver.system.derived.availableControlPool ?? 0) : total;
    return Rigging.controlPoolDice(left, skill.system.rating ?? 0);
  }

  _detectVcr(actorId) {
    const actor = actorFrom(actorId);
    if (!actor) return 0;
    const vcr = CyberCapacity.findVcr(actor.items);   // a built-in rig too (TODO 276)
    return vcrLevelOf(vcr);   // the shipped rigs store rating 0 with the level in the name
  }

  _vehicleDamageInfo(vehicleActorId) {
    const none = { condition: 'none', label: 'None', tnMod: 0, initPenalty: 0, speedMod: 1.0, isDisabled: false, isDestroyed: false };
    const vehicle = actorFrom(vehicleActorId);
    if (!vehicle) return none;
    const sys    = vehicle.system;
    const body   = sys.attributes?.body?.base ?? 4;
    const dmgVal = sys.damage?.value ?? 0;
    if (dmgVal >= body * 2) return { condition: 'destroyed', label: '⚠ DESTROYED', tnMod: 3, initPenalty: 3, speedMod: 0.5, isDisabled: true,  isDestroyed: true  };
    if (dmgVal >= body)     return { condition: 'disabled',  label: '⚠ DISABLED',  tnMod: 3, initPenalty: 3, speedMod: 0.5, isDisabled: true,  isDestroyed: false };
    if (dmgVal >= 6)        return { condition: 'serious',   label: 'Serious',      tnMod: 3, initPenalty: 3, speedMod: 0.5, isDisabled: false, isDestroyed: false };
    if (dmgVal >= 3)        return { condition: 'moderate',  label: 'Moderate',     tnMod: 2, initPenalty: 2, speedMod: 0.75, isDisabled: false, isDestroyed: false };
    if (dmgVal >= 1)        return { condition: 'light',     label: 'Light',        tnMod: 1, initPenalty: 1, speedMod: 1.0, isDisabled: false, isDestroyed: false };
    return none;
  }

  /* ------------------------------------------------------------------ */
  /*  Open test roll                                                      */
  /* ------------------------------------------------------------------ */

  /*
   * Driver Points are an Open Test (SR3 p.40): every 6 is rolled again, as often as it comes up.
   * That used to be a silent loop; each wave of 6s is now a 💥 on the card, and the Driver Points
   * land on the chase only after the last one. The chase's state lives in THIS client's window, so
   * the 💥 is gated to the user who rolled (`userId`) — nobody else's click could reach it.
   */

  /** Post one wave of a Driver Points roll; when nothing is left to explode, record the result. */
  async _postDriverPointsWave({ pid, dice, wave = 0, header, rerolls = 0 }) {
    const p       = this._participants.find(x => x.id === pid);
    const driver  = actorFrom(p?.driverActorId);
    const pending = openTestPending(dice);
    const highest = openTestHighest(dice);

    const diceHtml = dice.map(d => {
      const exploded = d.faces.length > 1;
      const isBest   = !pending && d.total === highest;
      return `<span class="chase-die${isBest ? ' chase-die-best' : ''}${exploded ? ' chase-die-exploded' : ''}${d.pending ? ' sr-exploding' : ''}"
                    title="${d.faces.join('+')}">${d.total}</span>`;
    }).join('');

    const payload = JSON.stringify({ pid, dice, wave: wave + 1, header, userId: game.user.id }).replace(/'/g, '&#39;');
    const tail = pending
      ? `<div class="sr-roll-result" style="margin-top:8px;">Highest so far: <strong>${highest}</strong> — the 6s roll again</div>
         <div class="sr-explode-action">
           <button class="sr-chase-open-explode-btn" data-payload='${payload}'>
             💥 Roll explosions (${pending} ${pending === 1 ? 'die' : 'dice'})
           </button>
         </div>`
      : `<div class="sr-roll-result" style="margin-top:8px;">
           Driver Points: <strong style="color:#3a9fd6;font-size:16px;">${highest}</strong>
         </div>
         ${game.sr3e?.SR3EOpenTest?.karmaHtml(driver, { kind: 'chase', pid, label: 'Driver Points', totals: dice.map(d => d.total), rerolls }, dice.length) ?? ''}`;

    await ChatMessage.create({
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header" style="color:#3a9fd6">Open Test — Driver Points${wave ? ` (wave ${wave})` : ''}</div>
          ${header}
          <div class="chase-dice-row">${diceHtml}</div>
          ${tail}
        </div>`,
      speaker: ChatMessage.getSpeaker({ actor: driver }),
    });

    if (pending || !p) return;
    p.driverPoints = highest;
    this._refreshScores(p);
    this.render(); // full re-render to update driver points row
  }

  /** 🍀 A Karma Pool re-roll of the Driver Points (SR3 p.246, TODO 232) — the new result is recorded on this chase. */
  static async postKarmaReroll({ pid, totals, rerolls }) {
    const chase = SR3EVehicleChase.instance;
    if (!chase?.rendered) { ui.notifications.warn('Open the Chase Scene to finish this roll.'); return false; }
    const dice = totals.map(t => ({ faces: [t], total: t, pending: false }));
    await chase._postDriverPointsWave({ pid, dice, rerolls,
      header: `<div style="font-size:11px;color:#7880a0;margin-bottom:6px;">🍀 Karma Pool re-roll ${rerolls}</div>` });
  }

  /** 💥 on a Driver Points card — this client's chase window rolls the next wave. */
  static async handleOpenTestExplode(payload) {
    const chase = SR3EVehicleChase.instance;
    if (!chase?.rendered) { ui.notifications.warn('Open the Chase Scene to finish this roll.'); return false; }
    await chase._postDriverPointsWave({ ...payload, dice: openTestExplode(payload.dice) });
  }

  _driverSkillPool(p) {
    const driver  = actorFrom(p.driverActorId);
    const vehicle = actorFrom(p.vehicleActorId);
    if (!driver) return { pool: 0, label: 'No driver' };

    const keywords = SKILL_KEYWORDS[p.chaseVehicleType] ?? [];
    const skills   = driver.items.filter(i => i.type === 'skill');

    for (const skill of skills) {
      const sName = (skill.system.skillName || skill.name || '').toLowerCase();
      if (keywords.some(kw => sName.includes(kw))) {
        const rating    = skill.system.rating ?? 1;
        const spec      = (skill.system.specialisation || '').toLowerCase();
        const specBonus = (spec && vehicle && vehicle.name.toLowerCase().includes(spec)) ? 2 : 0;
        return {
          pool:  rating + specBonus,
          label: `${skill.system.skillName || skill.name} ${rating}${specBonus ? ' +spec' : ''}`,
        };
      }
    }

    // SR3 Default Table: defaulting to an attribute = full Reaction, no pool dice
    // (in an Open Test the GM raises the threshold rather than the TN).
    const reaction = driver.system.attributes?.reaction?.value
                  ?? driver.system.attributes?.reaction?.base ?? 1;
    return { pool: reaction, label: `Reaction ${reaction} (no vehicle skill — defaulting, no pool)`, defaulting: true };
  }

  async _rollDriverPoints(pid) {
    const p = this._participants.find(x => x.id === pid);
    if (!p?.driverActorId) return;

    const driver  = actorFrom(p.driverActorId);
    const vehicle = actorFrom(p.vehicleActorId);
    let { pool: skillPool, label: skillLabel, defaulting } = this._driverSkillPool(p);

    // SR3 Default Table — let the user choose how to default. This is an Open Test
    // (no TN), so the +2/+3 TN modifiers don't apply; only the dice pool & "no pool"
    // for an attribute default carry over (the GM raises the threshold by hand).
    let poolCap = Infinity;
    if (defaulting) {
      const def = await game.sr3e.SR3EItem.promptDefaultChoice(driver, {
        linkedAttr: 'reaction',
        title:      `Defaulting — ${driver?.name ?? 'Driver'}`,
        message:    `${driver?.name ?? 'Driver'} has no vehicle skill — choose how to default (Open Test: GM sets the threshold):`,
      });
      if (!def) return;   // cancelled
      skillPool  = def.pool;
      skillLabel = def.label;
      poolCap    = def.poolCap;   // 0 for an attribute default — no pool dice at all
    }

    // Read current control allocation directly from the DOM (player may have edited it),
    // then clamp it to what the Default Table allows (SR3 p.85).
    let controlAlloc = Math.min(poolCap, parseInt(
      this.element.querySelector(`#p-${pid}-control`)?.value ?? p.controlAlloc
    ) || 0);
    // Spent from the driver's Control Pool, like every other use of it (p.44) — TODO 373.
    if (controlAlloc > 0 && p.vcrActive && (driver?.system?.derived?.controlPool ?? 0) > 0) {
      const spent = await driver.spendControlPool(controlAlloc);
      if (spent < controlAlloc) ui.notifications.warn(`${driver.name}: only ${spent} of ${controlAlloc} Control Pool dice were left.`);
      controlAlloc = spent;
    }
    const totalPool = skillPool + controlAlloc;

    if (totalPool < 1) {
      ui.notifications.warn(`${driver?.name ?? 'Driver'}: pool is 0.`);
      return;
    }

    p.driverPoints = null;   // not known until the last 💥 is rolled
    p.controlAlloc = controlAlloc;
    const header = `
      <div style="font-size:12px;color:#7880a0;margin:2px 0">
        ${driver?.name ?? '?'} — ${vehicle?.name ?? 'Unknown Vehicle'}
      </div>
      <div style="font-size:11px;color:#7880a0;margin-bottom:6px;">
        ${skillLabel} + ${controlAlloc} control = ${totalPool} dice
      </div>`;
    await this._postDriverPointsWave({ pid, dice: openTestFirstWave(totalPool), header });
    this.render();
  }

  async _rollInitiative(pid) {
    const p = this._participants.find(x => x.id === pid);
    if (!p) return;

    // Drivers first, then passengers
    const ordered    = [p.driverActorId, ...p.passengerActorIds].filter(Boolean);
    const damageInfo = this._vehicleDamageInfo(p.vehicleActorId);
    const lines      = [];

    for (const aid of ordered) {
      const actor = actorFrom(aid);
      if (!actor) continue;
      const isDriver   = aid === p.driverActorId;
      const dmgPenalty = isDriver ? damageInfo.initPenalty : 0;

      // VCR bonus applies to the driver only when VCR is active — and then REPLACES the rest:
      // unaugmented Reaction + 2 per level, 1 + level dice, wired reflexes and magic do NOT apply
      // (SR3 p.301, p.140; TODO 167). Everyone else rolls their ordinary initiative.
      const vcrLevel = (isDriver && p.vcrActive) ? (p.vcrRating ?? 0) : 0;
      const base = vcrLevel
        ? Rigging.vcrReaction(actor.system.attributes?.reaction?.base ?? 0, vcrLevel) + (actor.system.woundMod ?? 0)
        : (actor.system.derived?.initiative ?? 0);
      const dice = vcrLevel
        ? Rigging.vcrInitiativeDice(vcrLevel)
        : (actor.system.derived?.initiativeDice ?? 1);

      // Simsense Vertigo's -1 is part of the Initiative score, here as on the sheet's own roll (SRComp p.25, TODO 436; the maintainer, 2026-12-21).
      const vertigo = EdgesFlaws.initiativeModOf(actor.items);
      const rolls  = Array.from({ length: dice }, () => Math.ceil(Math.random() * 6));
      const total  = base + vertigo.value + rolls.reduce((s, r) => s + r, 0) - dmgPenalty;
      p.initiatives[aid] = total;
      const role = isDriver ? 'Driver' : 'Passenger';
      const vcrNote = vcrLevel
        ? `<small style="color:var(--sr-accent)"> VCR Lv${vcrLevel}: +${2 * vcrLevel} REA, +${vcrLevel}d6</small>`
        : '';
      const vertNote = vertigo.value ? `<small style="color:var(--sr-amber)"> ${vertigo.value} ${vertigo.note}</small>` : '';
      lines.push(`
        <div class="chase-init-row">
          <span>${actor.name} <small class="chase-role">(${role})</small>${vcrNote}${vertNote}</span>
          <strong>${total}</strong>
        </div>`);
    }

    const vehicle = actorFrom(p.vehicleActorId);
    await ChatMessage.create({
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header" style="color:#3a9fd6">
            Initiative — ${vehicle?.name ?? 'Vehicle'}
          </div>
          ${lines.join('')}
        </div>`,
    });

    this.render();
  }

  async _rollAllDriverPoints() {
    for (const p of this._participants) {
      if (p.driverActorId) await this._rollDriverPoints(p.id);
    }
  }

  async _rollAllInitiative() {
    for (const p of this._participants) {
      if ([p.driverActorId, ...p.passengerActorIds].some(Boolean)) {
        await this._rollInitiative(p.id);
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Turn management                                                     */
  /* ------------------------------------------------------------------ */

  async _nextTurn() {
    this._turn++;

    // A chase turn is a Combat Turn: outside a combat nothing else refreshes the drivers' Control Pool.
    if (!game.combat?.started) {
      for (const p of this._participants) await actorFrom(p.driverActorId)?.refreshControlPool?.();
    }

    // End-of-turn distance update: each pursuer closes/opens on the quarry by the speed
    // difference (speeds are metres/turn; +distance = behind, −distance = ahead).
    const quarry = this._participants.find(p => p.isQuarry);
    const distLines = [];
    if (quarry) {
      for (const p of this._participants) {
        if (p.isQuarry || !p.vehicleActorId) continue;
        const veh   = actorFrom(p.vehicleActorId);
        const old   = p.distance;
        const delta = Math.round(p.speed - quarry.speed);     // closing distance this turn
        p.distance  = old - delta;
        const dir   = delta > 0 ? 'closing' : delta < 0 ? 'opening' : 'holding';
        const place = p.distance > 0 ? `${p.distance}m behind`
                    : p.distance < 0 ? `${-p.distance}m ahead`
                    : 'alongside';
        distLines.push(`<div style="font-size:12px;color:#9aa0c0">${veh?.name ?? 'Vehicle'}: ${old}m → <strong>${place}</strong> <span style="color:#7880a0">(${dir})</span></div>`);
      }
    }

    for (const p of this._participants) {
      p.driverPoints = null;
      p.initiatives  = {};
      p.controlAlloc = this._controlPool(p);
    }

    const quarryName = quarry ? (actorFrom(quarry.vehicleActorId)?.name ?? 'Quarry') : null;
    ChatMessage.create({
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header" style="color:#c8a040">🚗 Vehicle Chase — Turn ${this._turn}</div>
          <div style="font-size:12px;color:#7880a0;margin-top:4px;">
            Control pools refreshed. Speeds carried over from Turn ${this._turn - 1}.
          </div>
          ${quarry ? `
            <div style="margin-top:6px;font-size:11px;color:#7880a0">Distances vs quarry (${quarryName}):</div>
            ${distLines.join('') || '<div style="font-size:12px;color:#7880a0">No pursuers.</div>'}
          ` : '<div style="margin-top:6px;font-size:11px;color:#d49030">No quarry set — distances not auto-updated.</div>'}
        </div>`,
    });
    this.render();
  }

  async _endChase() {
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window:  { title: 'End Vehicle Chase?' },
      content: '<p>End the vehicle chase and close this window?</p>',
    });
    if (!confirmed) return;
    SR3EVehicleChase.instance = null;
    this.close();
  }

  /* ------------------------------------------------------------------ */
  /*  Shared action-dialog helpers                                        */
  /* ------------------------------------------------------------------ */

  /**
   * An aircraft slower than its stall speed (SR3 p.132: "the minimum speed it must maintain to keep flying";
   * Rigger 3 Revised, Running Out of Gas: a Crash Test "when the vehicle's speed falls below its Stall Speed
   * Rating"). Warns once per drop and OFFERS the Crash Test (`.sr-crash-open-btn`) — never rolls it. The flag
   * resets when the speed is back at or above the stall speed. No altitude is tracked, so the card says "if airborne".
   */
  async _checkStall(p) {
    const vehicle = actorFrom(p.vehicleActorId);
    const stall   = StallSpeed.of(vehicle?.system);
    if (!StallSpeed.below(p.speed, stall)) { p.stallWarned = false; return; }
    if (p.stallWarned) return;
    p.stallWarned = true;
    const note = StallSpeed.note(vehicle.name, p.speed, stall);
    ui.notifications.warn(`${vehicle.name}: below its stall speed (${stall} m/turn).`);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: vehicle }),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">✈ ${vehicle.name} — below its stall speed</div>
        <div class="sr-staging-result" style="color:var(--sr-amber)">${note}</div>
        <div class="sr-soak-action">
          <button class="sr-crash-open-btn" data-vehicle-id="${vehicle.id}">💥 ${vehicle.name} — Crash Test</button>
        </div>
      </div>`,
    });
  }

  _getParticipantInfo(pid) {
    const p = this._participants.find(x => x.id === pid);
    if (!p) return null;
    const driver  = actorFrom(p.driverActorId);
    const vehicle = actorFrom(p.vehicleActorId);
    const { pool: skillPool, label: skillLabel } = this._driverSkillPool(p);
    const vcrRating  = p.vcrActive ? (p.vcrRating ?? 0) : 0;
    const handling   = vehicle ? OffRoad.handling(vehicle) : 4;
    const autonav    = vehicleStat(vehicle, 'autonav');
    const speedAttr  = OffRoad.speedRating(vehicle);
    const damageInfo = this._vehicleDamageInfo(p.vehicleActorId);
    const maxSpeedKmct = +(speedAttr * damageInfo.speedMod).toFixed(2); // km/ct
    const exceedsSpeed = p.speed > maxSpeedKmct;
    const { maneuver } = this._scores(p);
    return { p, driver, vehicle, skillPool, skillLabel, vcrRating, handling, autonav, speedAttr, maxSpeedKmct, exceedsSpeed, maneuver, damageInfo };
  }

  _maneuverMod(myManeuver, oppManeuver) {
    if (myManeuver === null || oppManeuver === null) return 0;
    const diff = myManeuver - oppManeuver;
    if (diff > 10)   return -4;
    if (diff > 0)    return -2;
    if (diff === 0)  return  0;
    if (diff >= -10) return  2;
    return 4;
  }

  // Format damage condition for action dialog info rows
  _dmgInfoText(dmg) {
    if (!dmg || dmg.condition === 'none') return 'None';
    return `${dmg.label} (+${dmg.tnMod} TN, −${dmg.initPenalty} Init)`;
  }

  // Warn if disabled or destroyed; returns true if action should still proceed
  _warnDamage(info) {
    if (!info) return;
    if (info.damageInfo?.isDestroyed) ui.notifications.warn(`${info.vehicle?.name ?? 'Vehicle'} is DESTROYED.`);
    else if (info.damageInfo?.isDisabled) ui.notifications.warn(`${info.vehicle?.name ?? 'Vehicle'} is DISABLED.`);
  }

  // Build participant selector HTML (participants that have a driver)
  _actorSelectHtml(selectedPid) {
    const opts = this._participants
      .filter(p => p.driverActorId)
      .map(p => {
        const v = actorFrom(p.vehicleActorId);
        const d = actorFrom(p.driverActorId);
        const label = `${v?.name ?? '?'} (${d?.name ?? '?'})`;
        return `<option value="${p.id}" ${p.id === selectedPid ? 'selected' : ''}>${label}</option>`;
      }).join('');
    return `<option value="">— Select —</option>${opts}`;
  }

  // Maneuver comparison dropdown (opponents = all OTHER participants)
  _opponentSelectHtml(actingPid) {
    const opts = this._participants
      .filter(p => p.id !== actingPid)
      .map(p => {
        const v  = actorFrom(p.vehicleActorId);
        const mn = p.driverPoints !== null ? ` [Mnvr: ${this._scores(p).maneuver ?? '?'}]` : ' [not rolled]';
        return `<option value="${p.id}">${v?.name ?? '?'}${mn}</option>`;
      }).join('');
    return `<option value="">— None —</option>${opts}`;
  }

  // Wire live TN preview for an action dialog
  _wireActionPreview(el, getModFn) {
    const update = () => {
      const baseTN = parseInt(el.querySelector('#act-tn')?.value   ?? 4);
      const pool   = parseInt(el.querySelector('#act-pool')?.value ?? 0);
      const mod    = getModFn(el);
      const tnOut  = el.querySelector('#act-tn-out');
      const plOut  = el.querySelector('#act-pool-out');
      if (tnOut) tnOut.textContent = Math.max(2, baseTN + mod);
      if (plOut) plOut.textContent = pool;
    };
    el.querySelectorAll('select, input').forEach(n => {
      n.addEventListener('change', update);
      n.addEventListener('input',  update);
    });
    return update;
  }

  // Collect result from action dialog and kick off roll
  async _fireActionRoll(el, title, note = null) {
    const pid    = el.querySelector('#act-participant')?.value;
    const info   = pid ? this._getParticipantInfo(pid) : null;
    if (!info?.driver) return;
    const pool   = parseInt(el.querySelector('#act-pool')?.value ?? 0);
    const baseTN = parseInt(el.querySelector('#act-tn')?.value   ?? 4);
    const mod    = parseInt(el.querySelector('#act-mod-total')?.value ?? 0);
    const tn     = Math.max(2, baseTN + mod);
    const opts   = note ? { footerNote: note } : {};
    await info.driver.rollPool(pool, tn, `${title} — ${info.vehicle?.name ?? info.driver.name}`, opts);
  }

  /* ------------------------------------------------------------------ */
  /*  1. Accelerate / Brake                                               */
  /* ------------------------------------------------------------------ */

  async _actionAccelBrake() {
    const withDrivers = this._participants.filter(p => p.driverActorId);
    if (!withDrivers.length) { ui.notifications.warn('No vehicles with drivers.'); return; }
    const defaultPid = withDrivers[0].id;

    const buildInfo = (pid) => {
      const i = this._getParticipantInfo(pid);
      if (!i) return '';
      return `
        <div class="act-info" id="act-info-box">
          <div class="act-info-row"><span>Vehicle</span><span id="act-iv">${i.vehicle?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Driver</span><span id="act-id">${i.driver?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Skill</span><span id="act-is">${i.skillLabel}</span></div>
          <div class="act-info-row"><span>Handling (base TN)</span><span id="act-ih">${i.handling}</span></div>
          <div class="act-info-row"><span>Autonav</span><span id="act-ia">${i.autonav}</span></div>
          <div class="act-info-row"><span>VCR</span><span id="act-ivcr">${i.vcrRating || 'None'}</span></div>
          <div class="act-info-row"><span>Damage</span><span id="act-idmg">${this._dmgInfoText(i.damageInfo)}</span></div>
        </div>`;
    };

    const terrainOpts = [
      ['open','-1','Open (−1)'], ['normal','0','Normal (0)'],
      ['restricted','1','Restricted (+1)'], ['tight','3','Tight (+3)'],
    ].map(([k, v, l]) => `<option value="${v}" ${this._terrain === k ? 'selected' : ''}>${l}</option>`).join('');

    const info0 = this._getParticipantInfo(defaultPid);
    this._warnDamage(info0);
    const exceedChecked = info0?.exceedsSpeed ? 'checked' : '';
    let result = null;

    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Accelerate / Brake' },
      content: `
        <label class="act-field act-full" style="margin-bottom:8px;">Acting Vehicle
          <select id="act-participant">${this._actorSelectHtml(defaultPid)}</select>
        </label>
        ${buildInfo(defaultPid)}
        <div class="act-grid">
          <label class="act-field act-full">Maneuver vs Opponent
            <select id="act-opponent">${this._opponentSelectHtml(defaultPid)}</select>
          </label>
          <label class="act-field act-full">Vehicles being fled from
            <input id="act-flee" type="number" value="1" min="1" max="20"
              style="background:#1c2030;color:#dde1f0;border:1px solid #3a9fd6;border-radius:3px;padding:2px 5px;width:100%;box-sizing:border-box;"/>
            <small style="color:#7880a0;font-size:10px;">+1 TN per additional vehicle, no cap (SR3 p.142)</small>
          </label>
          <label class="act-field act-full">Terrain
            <select id="act-terrain">${terrainOpts}</select>
          </label>
          <div class="act-check-row act-full" id="act-exceed-row">
            <input type="checkbox" id="act-exceed" ${exceedChecked}/>
            <label for="act-exceed" id="act-exceed-lbl">Exceeds speed rating (+1 TN) — km/h ÷ 1.2 &gt; <span id="act-maxspd">${info0?.speedAttr ?? 0}</span> km/ct</label>
          </div>
          <div class="act-check-row${info0?.autonav ? '' : ' act-disabled'}" id="act-autonav-row">
            <input type="checkbox" id="act-autonav"/>
            <label for="act-autonav" id="act-autonav-lbl">Autonav active (+${info0?.autonav ?? 0} TN)</label>
          </div>
          <div class="act-check-row${info0?.vcrRating ? '' : ' act-disabled'}" id="act-vcr-row">
            <input type="checkbox" id="act-vcr" ${info0?.vcrRating ? '' : 'disabled'}/>
            <label for="act-vcr" id="act-vcr-lbl">VCR active (−${(info0?.vcrRating ?? 0) * 2} TN)</label>
          </div>
          <label class="act-field">Control Pool Dice
            <input id="act-pool" type="number" value="${info0?.skillPool ?? 0}" min="0" max="30"/>
          </label>
          <label class="act-field">Base TN
            <input id="act-tn" type="number" value="${info0?.handling ?? 4}" min="2" max="30"/>
          </label>
        </div>
        <input type="hidden" id="act-mod-total" value="0"/>
        <div class="act-preview">
          <span>Final TN: <strong id="act-tn-out">${info0?.handling ?? 4}</strong></span>
          <span>Pool: <strong id="act-pool-out">${info0?.skillPool ?? 0}</strong></span>
        </div>`,

      render: (_ev, dialog) => {
        const el = dialog.element;

        const getMod = (el) => {
          const pid     = el.querySelector('#act-participant')?.value;
          const oppPid  = el.querySelector('#act-opponent')?.value;
          const info    = pid ? this._getParticipantInfo(pid) : null;
          const oppInfo = oppPid ? this._getParticipantInfo(oppPid) : null;
          const mnvMod  = this._maneuverMod(info?.maneuver ?? null, oppInfo?.maneuver ?? null);
          // p.142: "+1 per additional vehicle" — no cap (the dropdown stopped at +2 until 0.6.3).
          const flee    = Math.max(0, (parseInt(el.querySelector('#act-flee')?.value) || 1) - 1);
          const terrain = parseInt(el.querySelector('#act-terrain')?.value ?? 0);
          const exceed  = el.querySelector('#act-exceed')?.checked ? 1 : 0;
          const autonav = el.querySelector('#act-autonav')?.checked ? (info?.autonav ?? 0) : 0;
          const vcr     = el.querySelector('#act-vcr')?.checked ? -((info?.vcrRating ?? 0) * 2) : 0;
          const dmg     = info?.damageInfo?.tnMod ?? 0;
          const total   = mnvMod + flee + terrain + exceed + autonav + vcr + dmg;
          const hidden  = el.querySelector('#act-mod-total');
          if (hidden) hidden.value = total;
          return total;
        };

        const refreshParticipant = () => {
          const pid  = el.querySelector('#act-participant')?.value;
          const info = pid ? this._getParticipantInfo(pid) : null;
          if (!info) return;
          this._warnDamage(info);
          el.querySelector('#act-iv')?.replaceChildren(document.createTextNode(info.vehicle?.name ?? '?'));
          el.querySelector('#act-id')?.replaceChildren(document.createTextNode(info.driver?.name  ?? '?'));
          el.querySelector('#act-is')?.replaceChildren(document.createTextNode(info.skillLabel));
          el.querySelector('#act-ih')?.replaceChildren(document.createTextNode(info.handling));
          el.querySelector('#act-ia')?.replaceChildren(document.createTextNode(info.autonav));
          el.querySelector('#act-ivcr')?.replaceChildren(document.createTextNode(info.vcrRating || 'None'));
          el.querySelector('#act-idmg')?.replaceChildren(document.createTextNode(this._dmgInfoText(info.damageInfo)));
          const tnInp  = el.querySelector('#act-tn');
          const plInp  = el.querySelector('#act-pool');
          if (tnInp) tnInp.value = info.handling;
          if (plInp) plInp.value = info.skillPool;
          const exChk  = el.querySelector('#act-exceed');
          if (exChk) exChk.checked = info.exceedsSpeed;
          el.querySelector('#act-maxspd')?.replaceChildren(document.createTextNode(info.speedAttr));
          // Refresh opponent dropdown
          const oppSel = el.querySelector('#act-opponent');
          if (oppSel) oppSel.innerHTML = this._opponentSelectHtml(pid);
          // Autonav row
          const aRow = el.querySelector('#act-autonav-row');
          const aLbl = el.querySelector('#act-autonav-lbl');
          if (aRow) aRow.classList.toggle('act-disabled', !info.autonav);
          if (aLbl) aLbl.textContent = `Autonav active (+${info.autonav} TN)`;
          // VCR row
          const vRow  = el.querySelector('#act-vcr-row');
          const vLbl  = el.querySelector('#act-vcr-lbl');
          const vChk  = el.querySelector('#act-vcr');
          if (vRow) vRow.classList.toggle('act-disabled', !info.vcrRating);
          if (vLbl) vLbl.textContent = `VCR active (−${info.vcrRating * 2} TN)`;
          if (vChk) { vChk.disabled = !info.vcrRating; if (!info.vcrRating) vChk.checked = false; }
          update();
        };

        const update = this._wireActionPreview(el, getMod);
        el.querySelector('#act-participant')?.addEventListener('change', refreshParticipant);
        update();
      },

      buttons: [
        {
          label: 'Roll', action: 'roll', default: true,
          callback: (_e, _b, dialog) => { result = dialog.element; },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (!result) return;
    await this._fireActionRoll(result, 'Accelerate/Brake');
  }

  /* ------------------------------------------------------------------ */
  /*  2. Positioning                                                      */
  /* ------------------------------------------------------------------ */

  async _actionPositioning() {
    const withDrivers = this._participants.filter(p => p.driverActorId);
    if (!withDrivers.length) { ui.notifications.warn('No vehicles with drivers.'); return; }
    const defaultPid = withDrivers[0].id;
    const info0 = this._getParticipantInfo(defaultPid);
    this._warnDamage(info0);

    const terrainOpts = [
      ['open','-1','Open (−1)'], ['normal','0','Normal (0)'],
      ['restricted','1','Restricted (+1)'], ['tight','3','Tight (+3)'],
    ].map(([k, v, l]) => `<option value="${v}" ${this._terrain === k ? 'selected' : ''}>${l}</option>`).join('');

    const exceedChecked = info0?.exceedsSpeed ? 'checked' : '';
    let result = null;

    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Positioning' },
      content: `
        <label class="act-field act-full" style="margin-bottom:8px;">Acting Vehicle
          <select id="act-participant">${this._actorSelectHtml(defaultPid)}</select>
        </label>
        <div class="act-info">
          <div class="act-info-row"><span>Vehicle</span><span id="act-iv">${info0?.vehicle?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Driver</span><span id="act-id">${info0?.driver?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Skill</span><span id="act-is">${info0?.skillLabel ?? ''}</span></div>
          <div class="act-info-row"><span>Handling (base TN)</span><span id="act-ih">${info0?.handling ?? 4}</span></div>
          <div class="act-info-row"><span>Max Speed</span>
            <span id="act-imx">${Math.round((info0?.maxSpeedKmct ?? 0) * 1.2)} km/h (${info0?.speedAttr ?? 0} km/ct)</span></div>
          <div class="act-info-row"><span>Current Speed</span><span id="act-ics">${Math.round((info0?.p.speed ?? 0) * 1.2)} km/h</span></div>
          <div class="act-info-row"><span>Damage</span><span id="act-idmg">${this._dmgInfoText(info0?.damageInfo)}</span></div>
        </div>
        <div class="act-grid">
          <div class="act-check-row act-full" id="act-exceed-row">
            <input type="checkbox" id="act-exceed" ${exceedChecked}/>
            <label for="act-exceed" id="act-exceed-lbl">Exceeds speed rating (+1 TN) — km/h ÷ 1.2 &gt; <span id="act-maxspd">${info0?.speedAttr ?? 0}</span> km/ct</label>
          </div>
          <div class="act-check-row${info0?.autonav ? '' : ' act-disabled'}" id="act-autonav-row">
            <input type="checkbox" id="act-autonav"/>
            <label for="act-autonav" id="act-autonav-lbl">Autonav active (+${info0?.autonav ?? 0} TN)</label>
          </div>
          <label class="act-field act-full">Terrain
            <select id="act-terrain">${terrainOpts}</select>
          </label>
          <div class="act-check-row${info0?.vcrRating ? '' : ' act-disabled'}" id="act-vcr-row">
            <input type="checkbox" id="act-vcr" ${info0?.vcrRating ? '' : 'disabled'}/>
            <label for="act-vcr" id="act-vcr-lbl">VCR active (−${(info0?.vcrRating ?? 0) * 2} TN)</label>
          </div>
          <label class="act-field">Control Pool Dice
            <input id="act-pool" type="number" value="${info0?.skillPool ?? 0}" min="0" max="30"/>
          </label>
          <label class="act-field">Base TN
            <input id="act-tn" type="number" value="${info0?.handling ?? 4}" min="2" max="30"/>
          </label>
        </div>
        <input type="hidden" id="act-mod-total" value="0"/>
        <div class="act-preview">
          <span>Final TN: <strong id="act-tn-out">${info0?.handling ?? 4}</strong></span>
          <span>Pool: <strong id="act-pool-out">${info0?.skillPool ?? 0}</strong></span>
        </div>`,

      render: (_ev, dialog) => {
        const el = dialog.element;

        const getMod = (el) => {
          const pid     = el.querySelector('#act-participant')?.value;
          const info    = pid ? this._getParticipantInfo(pid) : null;
          const exceed  = el.querySelector('#act-exceed')?.checked ? 1 : 0;
          const autonav = el.querySelector('#act-autonav')?.checked ? (info?.autonav ?? 0) : 0;
          const terrain = parseInt(el.querySelector('#act-terrain')?.value ?? 0);
          const vcr     = el.querySelector('#act-vcr')?.checked ? -((info?.vcrRating ?? 0) * 2) : 0;
          const dmg     = info?.damageInfo?.tnMod ?? 0;
          const total   = exceed + autonav + terrain + vcr + dmg;
          const hidden  = el.querySelector('#act-mod-total');
          if (hidden) hidden.value = total;
          return total;
        };

        const refreshParticipant = () => {
          const pid  = el.querySelector('#act-participant')?.value;
          const info = pid ? this._getParticipantInfo(pid) : null;
          if (!info) return;
          this._warnDamage(info);
          el.querySelector('#act-iv')?.replaceChildren(document.createTextNode(info.vehicle?.name ?? '?'));
          el.querySelector('#act-id')?.replaceChildren(document.createTextNode(info.driver?.name  ?? '?'));
          el.querySelector('#act-is')?.replaceChildren(document.createTextNode(info.skillLabel));
          el.querySelector('#act-ih')?.replaceChildren(document.createTextNode(info.handling));
          el.querySelector('#act-imx')?.replaceChildren(document.createTextNode(`${Math.round(info.maxSpeedKmct * 1.2)} km/h (${info.speedAttr} km/ct)`));
          el.querySelector('#act-ics')?.replaceChildren(document.createTextNode(`${Math.round(info.p.speed * 1.2)} km/h`));
          el.querySelector('#act-maxspd')?.replaceChildren(document.createTextNode(info.speedAttr));
          el.querySelector('#act-idmg')?.replaceChildren(document.createTextNode(this._dmgInfoText(info.damageInfo)));
          const tnInp  = el.querySelector('#act-tn');
          const plInp  = el.querySelector('#act-pool');
          if (tnInp) tnInp.value = info.handling;
          if (plInp) plInp.value = info.skillPool;
          const exChk  = el.querySelector('#act-exceed');
          if (exChk) exChk.checked = info.exceedsSpeed;
          const aRow   = el.querySelector('#act-autonav-row');
          const aLbl   = el.querySelector('#act-autonav-lbl');
          if (aRow) aRow.classList.toggle('act-disabled', !info.autonav);
          if (aLbl) aLbl.textContent = `Autonav active (+${info.autonav} TN)`;
          const vRow  = el.querySelector('#act-vcr-row');
          const vLbl  = el.querySelector('#act-vcr-lbl');
          const vChk  = el.querySelector('#act-vcr');
          if (vRow) vRow.classList.toggle('act-disabled', !info.vcrRating);
          if (vLbl) vLbl.textContent = `VCR active (−${info.vcrRating * 2} TN)`;
          if (vChk) { vChk.disabled = !info.vcrRating; if (!info.vcrRating) vChk.checked = false; }
          update();
        };

        const update = this._wireActionPreview(el, getMod);
        el.querySelector('#act-participant')?.addEventListener('change', refreshParticipant);
        update();
      },

      buttons: [
        {
          label: 'Roll', action: 'roll', default: true,
          callback: (_e, _b, dialog) => { result = dialog.element; },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (!result) return;
    await this._fireActionRoll(result, 'Positioning',
      'You can add {successes} to your driver score for the next round.');
  }

  /* ------------------------------------------------------------------ */
  /*  3. Ramming                                                          */
  /* ------------------------------------------------------------------ */

  async _actionRamming() {
    const withDrivers = this._participants.filter(p => p.driverActorId);
    if (!withDrivers.length) { ui.notifications.warn('No vehicles with drivers.'); return; }
    const defaultPid = withDrivers[0].id;
    const info0 = this._getParticipantInfo(defaultPid);
    this._warnDamage(info0);

    const terrainOpts = [
      ['open','-1','Open (−1)'], ['normal','0','Normal (0)'],
      ['restricted','1','Restricted (+1)'], ['tight','2','Tight (+2)'],
    ].map(([k, v, l]) => `<option value="${v}" ${this._terrain === k ? 'selected' : ''}>${l}</option>`).join('');

    const exceedChecked = info0?.exceedsSpeed ? 'checked' : '';

    const atkBody0 = actorFrom(info0?.p?.vehicleActorId)?.system?.attributes?.body?.base ?? 4;
    const atkSoak0 = atkBody0 + this._controlPool(info0?.p ?? {});

    const buildDefInfo = (oppPid) => {
      const oi = oppPid ? this._getParticipantInfo(oppPid) : null;
      if (!oi) return `<div class="act-info" id="act-def-info"><div class="act-info-row"><span>Opponent</span><span>— select above —</span></div></div>`;
      const defBody = actorFrom(oi.p.vehicleActorId)?.system?.attributes?.body?.base ?? 4;
      const defSoak = defBody + this._controlPool(oi.p);
      return `
        <div class="act-info" id="act-def-info">
          <div class="act-info-row"><span>Vehicle</span><span id="act-div">${oi.vehicle?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Driver</span><span id="act-did">${oi.driver?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Current Speed</span><span id="act-dspd">${Math.round(oi.p.speed * 1.2)} km/h</span></div>
          <div class="act-info-row"><span>Max Speed</span><span id="act-dmx">${Math.round(oi.maxSpeedKmct * 1.2)} km/h (${oi.speedAttr} km/ct)</span></div>
          <div class="act-info-row"><span>Handling</span><span id="act-dh">${oi.handling}</span></div>
          <div class="act-info-row"><span>Body</span><span id="act-db">${defBody}</span></div>
          <div class="act-info-row"><span>VCR Rating / Active</span><span id="act-dvcr">${oi.vcrRating || 'None'}${oi.p.vcrActive ? ' ✓' : ''}</span></div>
          <div class="act-info-row"><span>Control Pool</span><span id="act-dcp">${this._controlPool(oi.p)}</span></div>
          <div class="act-info-row"><span>Damage</span><span id="act-ddmg">${this._dmgInfoText(oi.damageInfo)}</span></div>
          <label class="act-info-row" style="cursor:default;">
            <span>Defender Soak Pool</span>
            <input id="act-def-soak" type="number" value="${defSoak}" min="0" max="30" style="width:4em;text-align:right;"/>
          </label>
        </div>`;
    };

    const people = game.sr3e.SR3ECollision.people();   // never templates, the scene's tokens first
    let result = null;

    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Ramming' },
      content: `
        <div class="act-section-label">ATTACKER</div>
        <label class="act-field act-full" style="margin-bottom:8px;">Acting Vehicle
          <select id="act-participant">${this._actorSelectHtml(defaultPid)}</select>
        </label>
        <div class="act-info">
          <div class="act-info-row"><span>Vehicle</span><span id="act-iv">${info0?.vehicle?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Driver</span><span id="act-id">${info0?.driver?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Skill</span><span id="act-is">${info0?.skillLabel ?? ''}</span></div>
          <div class="act-info-row"><span>Handling (base TN)</span><span id="act-ih">${info0?.handling ?? 4}</span></div>
          <div class="act-info-row"><span>Autonav</span><span id="act-ia">${info0?.autonav ?? 0}</span></div>
          <div class="act-info-row"><span>VCR Rating</span><span id="act-ivcr">${info0?.vcrRating || 'None'}</span></div>
          <div class="act-info-row"><span>Current Speed</span><span id="act-ics">${Math.round((info0?.p.speed ?? 0) * 1.2)} km/h</span></div>
          <div class="act-info-row"><span>Max Speed</span>
            <span id="act-imx">${Math.round((info0?.maxSpeedKmct ?? 0) * 1.2)} km/h (${info0?.speedAttr ?? 0} km/ct)</span></div>
          <div class="act-info-row"><span>Damage</span><span id="act-idmg">${this._dmgInfoText(info0?.damageInfo)}</span></div>
          <label class="act-info-row" style="cursor:default;">
            <span>Attacker Soak Pool</span>
            <input id="act-atk-soak" type="number" value="${atkSoak0}" min="0" max="30" style="width:4em;text-align:right;"/>
          </label>
        </div>
        <div class="act-grid">
          <div class="act-check-row act-full" id="act-exceed-row">
            <input type="checkbox" id="act-exceed" ${exceedChecked}/>
            <label for="act-exceed" id="act-exceed-lbl">Attacker exceeds speed rating (+1 TN) — current km/h ÷ 1.2 &gt; <span id="act-maxspd">${info0?.speedAttr ?? 0}</span> km/ct</label>
          </div>
          <div class="act-check-row${info0?.autonav ? '' : ' act-disabled'}" id="act-autonav-row">
            <input type="checkbox" id="act-autonav"/>
            <label for="act-autonav" id="act-autonav-lbl">Attacker autonav active (+${(info0?.autonav ?? 0) + 2} TN)</label>
          </div>
          <div class="act-check-row${info0?.vcrRating ? '' : ' act-disabled'}" id="act-vcr-row">
            <input type="checkbox" id="act-vcr" ${info0?.vcrRating ? '' : 'disabled'}/>
            <label for="act-vcr" id="act-vcr-lbl">Attacker VCR active (−${(info0?.vcrRating ?? 0) * 2} TN)</label>
          </div>
        </div>
        <div class="act-section-label" style="margin-top:8px;">DEFENDER</div>
        <label class="act-field act-full" style="margin-bottom:6px;">Opponent Vehicle
          <select id="act-opponent">${this._opponentSelectHtml(defaultPid)}</select>
        </label>
        <div id="act-def-info-wrap">${buildDefInfo(withDrivers.find(p => p.id !== defaultPid)?.id ?? null)}</div>
        <label class="act-field act-full" style="margin-top:6px;" title="SR3 p.143: a ram may be at a pedestrian. Powers: p.148 (TODO 189)">…or a pedestrian (character / NPC) — overrides the vehicle above
          <select id="act-ped"><option value="">— none —</option>${people.map(a => `<option value="${a.id}">${foundry.utils.escapeHTML(a.name)}</option>`).join('')}</select>
        </label>
        <div class="act-check-row act-full">
          <input type="checkbox" id="act-ped-dodge" checked/>
          <label for="act-ped-dodge">Offer the pedestrian a dodge — <strong>house rule</strong>, not in the book</label>
        </div>
        <div class="act-section-label" style="margin-top:8px;">ROLL</div>
        <div class="act-grid">
          <label class="act-field act-full">Terrain
            <select id="act-terrain">${terrainOpts}</select>
          </label>
          <label class="act-field">Control Pool Dice (roll)
            <input id="act-pool" type="number" value="${info0?.skillPool ?? 0}" min="0" max="30"/>
          </label>
          <label class="act-field">Base TN (opponent Handling)
            <input id="act-tn" type="number" value="${info0?.handling ?? 4}" min="2" max="30"/>
          </label>
        </div>
        <input type="hidden" id="act-mod-total" value="0"/>
        <div class="act-preview">
          <span>Final TN: <strong id="act-tn-out">${info0?.handling ?? 4}</strong></span>
          <span>Pool: <strong id="act-pool-out">${info0?.skillPool ?? 0}</strong></span>
        </div>`,

      render: (_ev, dialog) => {
        const el = dialog.element;

        const getMod = (el) => {
          const pid     = el.querySelector('#act-participant')?.value;
          const oppPid  = el.querySelector('#act-opponent')?.value;
          const info    = pid    ? this._getParticipantInfo(pid)    : null;
          const oppInfo = oppPid ? this._getParticipantInfo(oppPid) : null;
          const mnvMod  = this._maneuverMod(info?.maneuver ?? null, oppInfo?.maneuver ?? null);
          const exceed  = el.querySelector('#act-exceed')?.checked ? 1 : 0;
          const autonav = el.querySelector('#act-autonav')?.checked ? ((info?.autonav ?? 0) + 2) : 0;
          const terrain = parseInt(el.querySelector('#act-terrain')?.value ?? 0);
          const vcr     = el.querySelector('#act-vcr')?.checked ? -((info?.vcrRating ?? 0) * 2) : 0;
          const dmg     = info?.damageInfo?.tnMod ?? 0;
          const total   = mnvMod + exceed + autonav + terrain + vcr + dmg;
          const hidden  = el.querySelector('#act-mod-total');
          if (hidden) hidden.value = total;
          return total;
        };

        const refreshDefender = () => {
          const oppPid = el.querySelector('#act-opponent')?.value;
          const wrap   = el.querySelector('#act-def-info-wrap');
          if (wrap) wrap.innerHTML = buildDefInfo(oppPid || null);
          update();
        };

        const refreshParticipant = () => {
          const pid  = el.querySelector('#act-participant')?.value;
          const info = pid ? this._getParticipantInfo(pid) : null;
          if (!info) return;
          this._warnDamage(info);
          el.querySelector('#act-iv')?.replaceChildren(document.createTextNode(info.vehicle?.name ?? '?'));
          el.querySelector('#act-id')?.replaceChildren(document.createTextNode(info.driver?.name  ?? '?'));
          el.querySelector('#act-is')?.replaceChildren(document.createTextNode(info.skillLabel));
          el.querySelector('#act-ih')?.replaceChildren(document.createTextNode(info.handling));
          el.querySelector('#act-ia')?.replaceChildren(document.createTextNode(info.autonav));
          el.querySelector('#act-ivcr')?.replaceChildren(document.createTextNode(info.vcrRating || 'None'));
          el.querySelector('#act-ics')?.replaceChildren(document.createTextNode(`${Math.round(info.p.speed * 1.2)} km/h`));
          el.querySelector('#act-imx')?.replaceChildren(document.createTextNode(`${Math.round(info.maxSpeedKmct * 1.2)} km/h (${info.speedAttr} km/ct)`));
          el.querySelector('#act-maxspd')?.replaceChildren(document.createTextNode(info.speedAttr));
          el.querySelector('#act-idmg')?.replaceChildren(document.createTextNode(this._dmgInfoText(info.damageInfo)));
          const atkVehicle = actorFrom(info.p.vehicleActorId);
          const atkBody    = atkVehicle?.system?.attributes?.body?.base ?? 4;
          const atkSoakInp = el.querySelector('#act-atk-soak');
          if (atkSoakInp) atkSoakInp.value = atkBody + this._controlPool(info.p);
          const tnInp = el.querySelector('#act-tn');
          const plInp = el.querySelector('#act-pool');
          if (tnInp) tnInp.value = info.handling;
          if (plInp) plInp.value = info.skillPool;
          const exChk = el.querySelector('#act-exceed');
          if (exChk) exChk.checked = info.exceedsSpeed;
          const excLbl = el.querySelector('#act-exceed-lbl');
          if (excLbl) excLbl.innerHTML = `Attacker exceeds speed rating (+1 TN) — current km/h ÷ 1.2 &gt; <span id="act-maxspd">${info.speedAttr}</span> km/ct`;
          const oppSel = el.querySelector('#act-opponent');
          if (oppSel) oppSel.innerHTML = this._opponentSelectHtml(pid);
          const aRow = el.querySelector('#act-autonav-row');
          const aLbl = el.querySelector('#act-autonav-lbl');
          if (aRow) aRow.classList.toggle('act-disabled', !info.autonav);
          if (aLbl) aLbl.textContent = `Attacker autonav active (+${info.autonav + 2} TN)`;
          const vRow = el.querySelector('#act-vcr-row');
          const vLbl = el.querySelector('#act-vcr-lbl');
          const vChk = el.querySelector('#act-vcr');
          if (vRow) vRow.classList.toggle('act-disabled', !info.vcrRating);
          if (vLbl) vLbl.textContent = `Attacker VCR active (−${info.vcrRating * 2} TN)`;
          if (vChk) { vChk.disabled = !info.vcrRating; if (!info.vcrRating) vChk.checked = false; }
          refreshDefender();
        };

        const update = this._wireActionPreview(el, getMod);
        el.querySelector('#act-participant')?.addEventListener('change', refreshParticipant);
        el.querySelector('#act-opponent')?.addEventListener('change', refreshDefender);
        // Initial defender panel
        refreshDefender();
        update();
      },

      buttons: [
        {
          label: 'Roll', action: 'roll', default: true,
          callback: (_e, _b, dialog) => { result = dialog.element; },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (!result) return;

    const atkPid  = result.querySelector('#act-participant')?.value;
    const defPid  = result.querySelector('#act-opponent')?.value;
    const atkInfo = atkPid ? this._getParticipantInfo(atkPid) : null;
    const defInfo = defPid ? this._getParticipantInfo(defPid) : null;
    if (!atkInfo?.driver) return;

    const atkP = atkInfo.p;
    const defP = defInfo?.p ?? null;
    const atkVehicle = actorFrom(atkP.vehicleActorId);
    const defVehicle = defP ? actorFrom(defP.vehicleActorId) : null;

    const atkSoakPool = parseInt(result.querySelector('#act-atk-soak')?.value ?? 0);
    const defSoakPool = parseInt(result.querySelector('#act-def-soak')?.value ?? 0);

    const vehicleRamContext = {
      attackerVehicleActorId:   atkP.vehicleActorId,
      defenderVehicleActorId:   defP?.vehicleActorId ?? null,
      attackerDriverActorId:    atkP.driverActorId,
      defenderDriverActorId:    defP?.driverActorId ?? null,
      attackerVehicleName:      atkVehicle?.name ?? atkInfo.driver.name,
      defenderVehicleName:      defVehicle?.name ?? 'Defender Vehicle',
      attackerSpeed:            atkP.speed ?? 0,
      defenderSpeed:            defP?.speed ?? 0,
      attackerSoakPool:         atkSoakPool,
      // p.143: the rammer's own Power drops by its vehicle's Body × successes.
      attackerBody:             atkVehicle?.system?.attributes?.body?.base ?? 0,
      defenderSoakPool:         defSoakPool,
      attackerPassengerActorIds: atkP.passengerActorIds ?? [],
      defenderPassengerActorIds: defP?.passengerActorIds ?? [],
      attackerPid: atkP.id,
      defenderPid: defP?.id ?? null,
    };

    // A pedestrian target (SR3 p.143 "or a pedestrian"; the collision is p.148) replaces the vehicle one.
    const pedId = result.querySelector('#act-ped')?.value;
    const rammingContext = pedId
      ? { collision: game.sr3e.SR3ECollision.rammerAtPedestrian({
          vehicle: atkVehicle, driverId: atkP.driverActorId, passengerIds: atkP.passengerActorIds ?? [],
          speedMct: atkP.speed ?? 0, soakPool: atkSoakPool, pedestrianId: pedId,
          pedDodge: !!result.querySelector('#act-ped-dodge')?.checked }) }
      : vehicleRamContext;

    const pool   = parseInt(result.querySelector('#act-pool')?.value ?? 0);
    const baseTN = parseInt(result.querySelector('#act-tn')?.value ?? 4);
    const mod    = parseInt(result.querySelector('#act-mod-total')?.value ?? 0);
    const tn     = Math.max(2, baseTN + mod);

    await atkInfo.driver.rollPool(pool, tn, `Ramming — ${vehicleRamContext.attackerVehicleName}`, {
      isRammingRoll: true,
      rammingContext,
    });
  }

  /**
   * 💥 Collision (TODO 189) — the shared tool, seeded with this chase's vehicles and speeds
   * (km/ct × 1.2 = km/h), so a car that hits a pedestrian mid-chase starts from the speed it has.
   */
  _actionCollision() {
    const speeds = {};
    for (const p of this._participants) if (p.vehicleActorId) speeds[p.vehicleActorId] = Math.round((p.speed ?? 0) * 1.2);
    const first = this._participants.find(p => p.vehicleActorId && p.driverActorId) ?? this._participants.find(p => p.vehicleActorId);
    return game.sr3e.SR3ECollision.open({ vehicle: first ? actorFrom(first.vehicleActorId) : null, chaseSpeeds: speeds });
  }

  /* ------------------------------------------------------------------ */
  /*  4. Crash                                                            */
  /* ------------------------------------------------------------------ */

  async _actionCrash() {
    const withDrivers = this._participants.filter(p => p.driverActorId);
    if (!withDrivers.length) { ui.notifications.warn('No vehicles with drivers.'); return; }
    const defaultPid = withDrivers[0].id;
    const info0 = this._getParticipantInfo(defaultPid);
    this._warnDamage(info0);

    const terrainOpts = [
      ['open','-1','Open (−1)'], ['normal','0','Normal (0)'],
      ['restricted','2','Restricted (+2)'], ['tight','4','Tight (+4)'],
    ].map(([k, v, l]) => `<option value="${v}" ${this._terrain === k ? 'selected' : ''}>${l}</option>`).join('');

    const _speedMod = (speedKmct, reaction) => {
      if (speedKmct < reaction * 20) return 0;
      if (speedKmct < reaction * 30) return 1;
      if (speedKmct < reaction * 40) return 2;
      return 4;
    };

    const driverReaction0 = info0?.driver?.system?.attributes?.reaction?.value
                         ?? info0?.driver?.system?.attributes?.reaction?.base ?? 0;
    const speedMod0 = _speedMod(info0?.p.speed ?? 0, driverReaction0);

    const buildSpeedModLabel = (speedKmct, reaction) => {
      const mod = _speedMod(speedKmct, reaction);
      const kmh = Math.round(speedKmct * 1.2);
      return `Speed: ${kmh} km/h → +${mod} TN`;
    };

    let result = null;

    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Crash Test' },
      content: `
        <label class="act-field act-full" style="margin-bottom:8px;">Acting Vehicle
          <select id="act-participant">${this._actorSelectHtml(defaultPid)}</select>
        </label>
        <div class="act-info" id="act-info-box">
          <div class="act-info-row"><span>Vehicle</span><span id="act-iv">${info0?.vehicle?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Driver</span><span id="act-id">${info0?.driver?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Skill</span><span id="act-is">${info0?.skillLabel ?? ''}</span></div>
          <div class="act-info-row"><span>Handling (base TN)</span><span id="act-ih">${info0?.handling ?? 4}</span></div>
          <div class="act-info-row"><span>Current Speed</span><span id="act-ics">${Math.round((info0?.p.speed ?? 0) * 1.2)} km/h</span></div>
          <div class="act-info-row"><span>Vehicle Damage</span><span id="act-idmg">${this._dmgInfoText(info0?.damageInfo)}</span></div>
          <div class="act-info-row" style="color:#d49030;"><span>Speed Modifier</span><span id="act-ispmod">${buildSpeedModLabel(info0?.p.speed ?? 0, driverReaction0)}</span></div>
        </div>
        <div class="act-grid">
          <label class="act-field act-full">Terrain
            <select id="act-terrain">${terrainOpts}</select>
          </label>
          <label class="act-field">Control Pool Dice
            <input id="act-pool" type="number" value="${info0?.skillPool ?? 0}" min="0" max="30"/>
          </label>
          <label class="act-field">Base TN (Handling)
            <input id="act-tn" type="number" value="${info0?.handling ?? 4}" min="2" max="30"/>
          </label>
        </div>
        <input type="hidden" id="act-mod-total" value="0"/>
        <div class="act-preview">
          <span>Final TN: <strong id="act-tn-out">${info0?.handling ?? 4}</strong></span>
          <span>Pool: <strong id="act-pool-out">${info0?.skillPool ?? 0}</strong></span>
        </div>`,

      render: (_ev, dialog) => {
        const el = dialog.element;

        const getMod = (el) => {
          const pid      = el.querySelector('#act-participant')?.value;
          const info     = pid ? this._getParticipantInfo(pid) : null;
          const terrain  = parseInt(el.querySelector('#act-terrain')?.value ?? 0);
          const dmg      = info?.damageInfo?.tnMod ?? 0;
          const reaction = info?.driver?.system?.attributes?.reaction?.value
                        ?? info?.driver?.system?.attributes?.reaction?.base ?? 0;
          const spMod    = _speedMod(info?.p.speed ?? 0, reaction);
          const total    = terrain + dmg + spMod;
          const hidden   = el.querySelector('#act-mod-total');
          if (hidden) hidden.value = total;
          return total;
        };

        const refreshParticipant = () => {
          const pid  = el.querySelector('#act-participant')?.value;
          const info = pid ? this._getParticipantInfo(pid) : null;
          if (!info) return;
          this._warnDamage(info);
          el.querySelector('#act-iv')?.replaceChildren(document.createTextNode(info.vehicle?.name ?? '?'));
          el.querySelector('#act-id')?.replaceChildren(document.createTextNode(info.driver?.name  ?? '?'));
          el.querySelector('#act-is')?.replaceChildren(document.createTextNode(info.skillLabel));
          el.querySelector('#act-ih')?.replaceChildren(document.createTextNode(info.handling));
          el.querySelector('#act-ics')?.replaceChildren(document.createTextNode(`${Math.round(info.p.speed * 1.2)} km/h`));
          el.querySelector('#act-idmg')?.replaceChildren(document.createTextNode(this._dmgInfoText(info.damageInfo)));
          const reaction = info.driver?.system?.attributes?.reaction?.value
                        ?? info.driver?.system?.attributes?.reaction?.base ?? 0;
          el.querySelector('#act-ispmod')?.replaceChildren(document.createTextNode(buildSpeedModLabel(info.p.speed, reaction)));
          const tnInp = el.querySelector('#act-tn');
          const plInp = el.querySelector('#act-pool');
          if (tnInp) tnInp.value = info.handling;
          if (plInp) plInp.value = info.skillPool;
          update();
        };

        const update = this._wireActionPreview(el, getMod);
        el.querySelector('#act-participant')?.addEventListener('change', refreshParticipant);
        update();
      },

      buttons: [
        {
          label: 'Roll', action: 'roll', default: true,
          callback: (_e, _b, dialog) => { result = dialog.element; },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (!result) return;

    const pid    = result.querySelector('#act-participant')?.value;
    const info   = pid ? this._getParticipantInfo(pid) : null;
    if (!info?.driver) return;

    const vehicle     = actorFrom(info.p.vehicleActorId);
    const vehicleBody = vehicle?.system?.attributes?.body?.base ?? 4;

    const crashContext = {
      vehicleActorId:    info.p.vehicleActorId,
      vehicleName:       vehicle?.name ?? info.driver.name,
      driverActorId:     info.p.driverActorId,
      speedKmct:         info.p.speed,
      vehicleBody,
      passengerActorIds: info.p.passengerActorIds ?? [],
    };

    const pool   = parseInt(result.querySelector('#act-pool')?.value ?? 0);
    const baseTN = parseInt(result.querySelector('#act-tn')?.value ?? 4);
    const mod    = parseInt(result.querySelector('#act-mod-total')?.value ?? 0);
    const tn     = Math.max(2, baseTN + mod);

    await info.driver.rollPool(pool, tn, `Crash Test — ${crashContext.vehicleName}`, {
      isCrashRoll: true,
      crashContext,
    });
  }

  /* ------------------------------------------------------------------ */
  /*  5. Hiding                                                           */
  /* ------------------------------------------------------------------ */

  async _actionHiding() {
    const withDrivers = this._participants.filter(p => p.driverActorId);
    if (!withDrivers.length) { ui.notifications.warn('No vehicles with drivers.'); return; }
    const defaultPid = withDrivers[0].id;
    const info0 = this._getParticipantInfo(defaultPid);
    this._warnDamage(info0);

    // Hiding terrain modifiers differ from other actions
    // Hiding Target Modifiers Table, SR3 p.144: Open +4 / Normal +2 / Restricted 0 / Tight −2 (Open was +1 until 0.6.3).
    const terrainMods = { open: 4, normal: 2, restricted: 0, tight: -2 };
    const terrainOpts = [
      ['open',      'Open (+4)'],
      ['normal',    'Normal (+2)'],
      ['restricted','Restricted (0)'],
      ['tight',     'Tight (−2)'],
    ].map(([k, l]) => `<option value="${k}" ${this._terrain === k ? 'selected' : ''}>${l}</option>`).join('');

    const exceedChecked = info0?.exceedsSpeed ? 'checked' : '';
    let result = null;

    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Hiding' },
      content: `
        <label class="act-field act-full" style="margin-bottom:8px;">Acting Vehicle
          <select id="act-participant">${this._actorSelectHtml(defaultPid)}</select>
        </label>
        <div class="act-info">
          <div class="act-info-row"><span>Vehicle</span><span id="act-iv">${info0?.vehicle?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Driver</span><span id="act-id">${info0?.driver?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Skill</span><span id="act-is">${info0?.skillLabel ?? ''}</span></div>
          <div class="act-info-row"><span>Handling (base TN)</span><span id="act-ih">${info0?.handling ?? 4}</span></div>
          <div class="act-info-row"><span>Autonav</span><span id="act-ia">${info0?.autonav ?? 0}</span></div>
          <div class="act-info-row"><span>VCR</span><span id="act-ivcr">${info0?.vcrRating || 'None'}</span></div>
          <div class="act-info-row"><span>Damage</span><span id="act-idmg">${this._dmgInfoText(info0?.damageInfo)}</span></div>
        </div>
        <div class="act-grid">
          <label class="act-field act-full">Hiding from (maneuver comparison)
            <select id="act-opponent">${this._opponentSelectHtml(defaultPid)}</select>
          </label>
          <label class="act-field act-full">Vehicles pursuing
            <input id="act-pursuers" type="number" value="1" min="1" max="20"
              style="background:#1c2030;color:#dde1f0;border:1px solid #3a9fd6;border-radius:3px;padding:2px 5px;width:100%;box-sizing:border-box;"/>
            <small style="color:#7880a0;font-size:10px;">+1 TN per vehicle over 1</small>
          </label>
          <div class="act-check-row act-full" id="act-exceed-row">
            <input type="checkbox" id="act-exceed" ${exceedChecked}/>
            <label for="act-exceed" id="act-exceed-lbl">Exceeds speed rating (+2 TN) — km/h ÷ 1.2 &gt; <span id="act-maxspd">${info0?.speedAttr ?? 0}</span> km/ct</label>
          </div>
          <label class="act-field act-full">Terrain
            <select id="act-terrain">${terrainOpts}</select>
          </label>
          <div class="act-check-row${info0?.autonav ? '' : ' act-disabled'}" id="act-autonav-row">
            <input type="checkbox" id="act-autonav"/>
            <label for="act-autonav" id="act-autonav-lbl">Autonav active (+${info0?.autonav ?? 0} TN)</label>
          </div>
          <div class="act-check-row${info0?.vcrRating ? '' : ' act-disabled'}" id="act-vcr-row">
            <input type="checkbox" id="act-vcr" ${info0?.vcrRating ? '' : 'disabled'}/>
            <label for="act-vcr" id="act-vcr-lbl">VCR active (−${(info0?.vcrRating ?? 0) * 2} TN)</label>
          </div>
          <label class="act-field">Pool Dice
            <input id="act-pool" type="number" value="${info0?.skillPool ?? 0}" min="0" max="30"/>
          </label>
          <label class="act-field">Base TN
            <input id="act-tn" type="number" value="${info0?.handling ?? 4}" min="2" max="30"/>
          </label>
        </div>
        <input type="hidden" id="act-mod-total" value="0"/>
        <div class="act-preview">
          <span>Final TN: <strong id="act-tn-out">${info0?.handling ?? 4}</strong></span>
          <span>Pool: <strong id="act-pool-out">${info0?.skillPool ?? 0}</strong></span>
        </div>`,

      render: (_ev, dialog) => {
        const el = dialog.element;

        const hidingManeuverMod = (myMnvr, oppMnvr) => {
          if (myMnvr === null || oppMnvr === null) return 0;
          const diff = myMnvr - oppMnvr;
          if (diff > 10)   return -4;
          if (diff > 0)    return -2;
          if (diff === 0)  return  0;
          if (diff >= -10) return  3;
          return 6;
        };

        const getMod = (el) => {
          const pid      = el.querySelector('#act-participant')?.value;
          const oppPid   = el.querySelector('#act-opponent')?.value;
          const info     = pid    ? this._getParticipantInfo(pid)    : null;
          const oppInfo  = oppPid ? this._getParticipantInfo(oppPid) : null;
          const mnvMod   = hidingManeuverMod(info?.maneuver ?? null, oppInfo?.maneuver ?? null);
          const pursuers = Math.max(0, (parseInt(el.querySelector('#act-pursuers')?.value) || 1) - 1);
          const exceed   = el.querySelector('#act-exceed')?.checked ? 2 : 0;
          const terrain  = terrainMods[el.querySelector('#act-terrain')?.value] ?? 0;
          const autonav  = el.querySelector('#act-autonav')?.checked ? (info?.autonav ?? 0) : 0;
          const vcr      = el.querySelector('#act-vcr')?.checked ? -((info?.vcrRating ?? 0) * 2) : 0;
          const dmg      = info?.damageInfo?.tnMod ?? 0;
          const total    = mnvMod + pursuers + exceed + terrain + autonav + vcr + dmg;
          const hidden   = el.querySelector('#act-mod-total');
          if (hidden) hidden.value = total;
          return total;
        };

        const refreshParticipant = () => {
          const pid  = el.querySelector('#act-participant')?.value;
          const info = pid ? this._getParticipantInfo(pid) : null;
          if (!info) return;
          this._warnDamage(info);
          el.querySelector('#act-iv')?.replaceChildren(document.createTextNode(info.vehicle?.name ?? '?'));
          el.querySelector('#act-id')?.replaceChildren(document.createTextNode(info.driver?.name  ?? '?'));
          el.querySelector('#act-is')?.replaceChildren(document.createTextNode(info.skillLabel));
          el.querySelector('#act-ih')?.replaceChildren(document.createTextNode(info.handling));
          el.querySelector('#act-ia')?.replaceChildren(document.createTextNode(info.autonav));
          el.querySelector('#act-ivcr')?.replaceChildren(document.createTextNode(info.vcrRating || 'None'));
          el.querySelector('#act-maxspd')?.replaceChildren(document.createTextNode(info.speedAttr));
          el.querySelector('#act-idmg')?.replaceChildren(document.createTextNode(this._dmgInfoText(info.damageInfo)));
          const tnInp = el.querySelector('#act-tn');
          const plInp = el.querySelector('#act-pool');
          if (tnInp) tnInp.value = info.handling;
          if (plInp) plInp.value = info.skillPool;
          const exChk = el.querySelector('#act-exceed');
          if (exChk) exChk.checked = info.exceedsSpeed;
          const oppSel = el.querySelector('#act-opponent');
          if (oppSel) oppSel.innerHTML = this._opponentSelectHtml(pid);
          const aRow = el.querySelector('#act-autonav-row');
          const aLbl = el.querySelector('#act-autonav-lbl');
          if (aRow) aRow.classList.toggle('act-disabled', !info.autonav);
          if (aLbl) aLbl.textContent = `Autonav active (+${info.autonav} TN)`;
          const vRow = el.querySelector('#act-vcr-row');
          const vLbl = el.querySelector('#act-vcr-lbl');
          const vChk = el.querySelector('#act-vcr');
          if (vRow) vRow.classList.toggle('act-disabled', !info.vcrRating);
          if (vLbl) vLbl.textContent = `VCR active (−${info.vcrRating * 2} TN)`;
          if (vChk) { vChk.disabled = !info.vcrRating; if (!info.vcrRating) vChk.checked = false; }
          update();
        };

        const update = this._wireActionPreview(el, getMod);
        el.querySelector('#act-participant')?.addEventListener('change', refreshParticipant);
        el.querySelector('#act-opponent')?.addEventListener('change', () => update());
        update();
      },

      buttons: [
        {
          label: 'Roll', action: 'roll', default: true,
          callback: (_e, _b, dialog) => { result = dialog.element; },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (!result) return;
    await this._fireActionRoll(result, 'Hiding');
  }

  /* ------------------------------------------------------------------ */
  /*  5. Relocating                                                       */
  /* ------------------------------------------------------------------ */

  async _actionRelocating() {
    const withDrivers = this._participants.filter(p => p.driverActorId);
    if (!withDrivers.length) { ui.notifications.warn('No vehicles with drivers.'); return; }
    const defaultPid = withDrivers[0].id;
    const info0      = this._getParticipantInfo(defaultPid);

    // Sensor rating of the acting vehicle
    const sensorOf = (pid) => {
      const p = this._participants.find(x => x.id === pid);
      const v = actorFrom(p?.vehicleActorId);
      return vehicleStat(v, 'sensor');
    };

    // Signature rating of an opponent participant's vehicle
    const sigOf = (pid) => {
      const p = this._participants.find(x => x.id === pid);
      const v = actorFrom(p?.vehicleActorId);
      return v ? vehicleStat(v, 'sig') : 4;
    };

    // Relocating terrain modifiers
    const terrainMods = { open: -3, normal: -1, restricted: 0, tight: 3 };
    const terrainOpts = [
      ['open',       'Open (−3)'],
      ['normal',     'Normal (−1)'],
      ['restricted', 'Restricted (0)'],
      ['tight',      'Tight (+3)'],
    ].map(([k, l]) => `<option value="${k}" ${this._terrain === k ? 'selected' : ''}>${l}</option>`).join('');

    this._warnDamage(info0);
    const defaultOppPid  = this._participants.find(p => p.id !== defaultPid)?.id ?? '';
    const initSensor     = sensorOf(defaultPid);
    const initSig        = sigOf(defaultOppPid);
    const exceedChecked  = info0?.exceedsSpeed ? 'checked' : '';
    let result = null;

    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Relocating' },
      content: `
        <label class="act-field act-full" style="margin-bottom:8px;">Searching Vehicle
          <select id="act-participant">${this._actorSelectHtml(defaultPid)}</select>
        </label>
        <div class="act-info">
          <div class="act-info-row"><span>Vehicle</span><span id="act-iv">${info0?.vehicle?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Driver</span><span id="act-id">${info0?.driver?.name ?? '?'}</span></div>
          <div class="act-info-row"><span>Sensor Rating</span><span id="act-isr">${initSensor}</span></div>
          <div class="act-info-row"><span>Autonav</span><span id="act-ia">${info0?.autonav ?? 0}</span></div>
          <div class="act-info-row"><span>Damage</span><span id="act-idmg">${this._dmgInfoText(info0?.damageInfo)}</span></div>
        </div>
        <label class="act-field act-full" style="margin-bottom:8px;">Target (hidden vehicle)
          <select id="act-opponent">${this._opponentSelectHtml(defaultPid)}</select>
        </label>
        <div class="act-info" id="act-opp-info">
          <div class="act-info-row"><span>Vehicle</span><span id="act-ov">${
            (() => { const p = this._participants.find(x => x.id === defaultOppPid); return actorFrom(p?.vehicleActorId)?.name ?? '—'; })()
          }</span></div>
          <div class="act-info-row"><span>Signature (base TN)</span>
            <span><input id="act-sig" type="number" value="${initSig}" min="1" max="20"
              style="width:50px;background:#1c2030;color:#dde1f0;border:1px solid #3a9fd6;border-radius:3px;padding:2px 4px;"/></span>
          </div>
        </div>
        <div class="act-grid">
          <label class="act-field act-full">Opponent's hiding successes
            <input id="act-hiding-succ" type="number" value="0" min="0" max="30"
              style="background:#1c2030;color:#dde1f0;border:1px solid #3a9fd6;border-radius:3px;padding:2px 5px;width:100%;box-sizing:border-box;"/>
            <small style="color:#7880a0;font-size:10px;">+1 TN per success</small>
          </label>
          <div class="act-check-row act-full" id="act-exceed-row">
            <input type="checkbox" id="act-exceed" ${exceedChecked}/>
            <label for="act-exceed" id="act-exceed-lbl">Exceeds speed rating (+4 TN) — km/h ÷ 1.2 &gt; <span id="act-maxspd">${info0?.speedAttr ?? 0}</span> km/ct</label>
          </div>
          <label class="act-field act-full">Terrain
            <select id="act-terrain">${terrainOpts}</select>
          </label>
          <div class="act-check-row${info0?.autonav ? '' : ' act-disabled'}" id="act-autonav-row">
            <input type="checkbox" id="act-autonav"/>
            <label for="act-autonav" id="act-autonav-lbl">Autonav active (−${info0?.autonav ?? 0} TN)</label>
          </div>
          <label class="act-field">Pool (Sensor Rating)
            <input id="act-pool" type="number" value="${initSensor}" min="0" max="30"/>
          </label>
          <label class="act-field">Base TN (Sig Rating)
            <input id="act-tn" type="number" value="${initSig}" min="1" max="30"/>
          </label>
        </div>
        <input type="hidden" id="act-mod-total" value="0"/>
        <div class="act-preview">
          <span>Final TN: <strong id="act-tn-out">${initSig}</strong></span>
          <span>Pool: <strong id="act-pool-out">${initSensor}</strong></span>
        </div>`,

      render: (_ev, dialog) => {
        const el = dialog.element;

        const getMod = (el) => {
          const pid     = el.querySelector('#act-participant')?.value;
          const oppPid  = el.querySelector('#act-opponent')?.value;
          const info    = pid    ? this._getParticipantInfo(pid)    : null;
          const oppInfo = oppPid ? this._getParticipantInfo(oppPid) : null;
          const mnvMod  = this._maneuverMod(info?.maneuver ?? null, oppInfo?.maneuver ?? null);
          const hiding  = parseInt(el.querySelector('#act-hiding-succ')?.value) || 0;
          const exceed  = el.querySelector('#act-exceed')?.checked ? 4 : 0;
          const terrain = terrainMods[el.querySelector('#act-terrain')?.value] ?? 0;
          const autonav = el.querySelector('#act-autonav')?.checked ? -((info?.autonav ?? 0)) : 0;
          const dmg     = info?.damageInfo?.tnMod ?? 0;
          const total   = mnvMod + hiding + exceed + terrain + autonav + dmg;
          const hidden  = el.querySelector('#act-mod-total');
          if (hidden) hidden.value = total;
          return total;
        };

        // Keep #act-tn in sync with the editable sig input in the opponent info box
        const syncSigInputs = () => {
          const sigVal = el.querySelector('#act-sig')?.value;
          const tnInp  = el.querySelector('#act-tn');
          if (tnInp && sigVal !== undefined) tnInp.value = sigVal;
        };
        el.querySelector('#act-sig')?.addEventListener('input', () => { syncSigInputs(); update(); });
        el.querySelector('#act-tn')?.addEventListener('input',  () => {
          const tnVal = el.querySelector('#act-tn')?.value;
          const sigInp = el.querySelector('#act-sig');
          if (sigInp && tnVal !== undefined) sigInp.value = tnVal;
        });

        const refreshOpponent = () => {
          const oppPid = el.querySelector('#act-opponent')?.value;
          const oppP   = this._participants.find(x => x.id === oppPid);
          const oppV   = actorFrom(oppP?.vehicleActorId);
          const sig    = oppV ? vehicleStat(oppV, 'sig') : 4;
          el.querySelector('#act-ov')?.replaceChildren(document.createTextNode(oppV?.name ?? '—'));
          const sigInp = el.querySelector('#act-sig');
          const tnInp  = el.querySelector('#act-tn');
          if (sigInp) sigInp.value = sig;
          if (tnInp)  tnInp.value  = sig;
          update();
        };

        const refreshParticipant = () => {
          const pid    = el.querySelector('#act-participant')?.value;
          const info   = pid ? this._getParticipantInfo(pid) : null;
          if (!info) return;
          const sensor = vehicleStat(info.vehicle, 'sensor');
          this._warnDamage(info);
          el.querySelector('#act-iv')?.replaceChildren(document.createTextNode(info.vehicle?.name ?? '?'));
          el.querySelector('#act-id')?.replaceChildren(document.createTextNode(info.driver?.name  ?? '?'));
          el.querySelector('#act-isr')?.replaceChildren(document.createTextNode(sensor));
          el.querySelector('#act-ia')?.replaceChildren(document.createTextNode(info.autonav));
          el.querySelector('#act-maxspd')?.replaceChildren(document.createTextNode(info.speedAttr));
          el.querySelector('#act-idmg')?.replaceChildren(document.createTextNode(this._dmgInfoText(info.damageInfo)));
          const plInp = el.querySelector('#act-pool');
          if (plInp) plInp.value = sensor;
          const exChk = el.querySelector('#act-exceed');
          if (exChk) exChk.checked = info.exceedsSpeed;
          const oppSel = el.querySelector('#act-opponent');
          if (oppSel) { oppSel.innerHTML = this._opponentSelectHtml(pid); refreshOpponent(); }
          const aRow = el.querySelector('#act-autonav-row');
          const aLbl = el.querySelector('#act-autonav-lbl');
          if (aRow) aRow.classList.toggle('act-disabled', !info.autonav);
          if (aLbl) aLbl.textContent = `Autonav active (−${info.autonav} TN)`;
          const vRow = el.querySelector('#act-vcr-row');
          if (vRow) vRow.classList.toggle('act-disabled', true); // no VCR for sensor roll
          update();
        };

        const update = this._wireActionPreview(el, getMod);
        el.querySelector('#act-participant')?.addEventListener('change', refreshParticipant);
        el.querySelector('#act-opponent')?.addEventListener('change', refreshOpponent);
        update();
      },

      buttons: [
        {
          label: 'Roll', action: 'roll', default: true,
          callback: (_e, _b, dialog) => { result = dialog.element; },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (!result) return;
    await this._fireActionRoll(result, 'Relocating');
  }
}
