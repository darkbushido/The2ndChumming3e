import { IcDamage } from '../data/ic-damage.mjs';
import { actorFrom } from '../data/actor-ref.mjs';
import { PageRefs } from '../data/page-refs.mjs';   // 📖 TODO 438
export class SR3EICSheet extends foundry.applications.sheets.ActorSheetV2 {

  static DEFAULT_OPTIONS = {
    classes: ['sr3e', 'sheet', 'actor', 'ic'],
    tag: 'form',
    position: { width: 440, height: 480 },
    resizable: false,
    form: {
      submitOnChange: true,
      closeOnSubmit: false,
    },
    actions: {
      woundBox:       SR3EICSheet._onWoundBox,
      rollInit:       SR3EICSheet._onRollInit,
      rollAttack:     SR3EICSheet._onRollAttack,
      clearDeploy:    SR3EICSheet._onClearDeploy,
      toggleTemplate: SR3EICSheet._onToggleTemplate,
      deployTemplate: SR3EICSheet._onDeployTemplate,
      markAsLive:     SR3EICSheet._onMarkAsLive,
    },
  };

  // Official IC/Agent types by IC grading — Matrix Defragged p.34, "Available Agents" (TODO 200)
  static IC_AGENTS = {
    White: ['ARis','Authenticator','Crippler','Gemini','Looper','Mr. Medkit','Scrambler','Tracker'],
    Gray:  ['Blaster','Dataworm','Hydra','Killer','Tar Baby'],
    Black: ['Ripper','Sparky'],
  };

  static SEC_TIERS = ['Ivory','Blue','Green','Orange','Red','Black','Ultraviolet'];

  get title() { return `${this.actor.name} — IC`; }

  async _renderHTML(_context, _options) {
    const div = document.createElement('div');
    div.style.cssText = 'flex:1;min-height:0;display:flex;flex-direction:column;';
    div.innerHTML = this._buildSheet(this.actor, this.actor.system);
    return div;
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    PageRefs.apply(this.element, 'ic');
  }

  _replaceHTML(result, content, _options) {
    content.replaceChildren(result);
  }

  _buildSheet(actor, sys) {
    const derived      = sys.derived ?? {};
    const woundMax     = derived.woundMax ?? (sys.rating ?? 1) * 2;
    const woundVal     = sys.woundValue ?? 0;
    const grading      = sys.grading ?? 'White';
    const tier         = sys.hostSecurityTier ?? 'Green';
    const initDice     = derived.initiativeDice ?? 2;
    const initiative   = derived.initiative ?? sys.rating ?? 1;
    const systemRating = sys.systemRating ?? 6;
    const deployed     = sys.deployed ?? false;
    const activeHostId = sys.activeHostId ?? '';
    const activeHost   = activeHostId ? actorFrom(activeHostId) : null;
    const isTemplate   = actor.getFlag('The2ndChumming3e', 'isTemplate');
    const appearsInUI  = game.sr3e.isLiveActor(actor);

    const agentsForGrading = SR3EICSheet.IC_AGENTS[grading] ?? SR3EICSheet.IC_AGENTS.White;
    const currentType = sys.icType ?? agentsForGrading[0];
    const typeOpts = agentsForGrading.map(t =>
      `<option value="${t}" ${currentType === t ? 'selected' : ''}>${t}</option>`
    ).join('');

    const gradingOpts = ['White','Gray','Black'].map(g =>
      `<option value="${g}" ${grading === g ? 'selected' : ''}>${g}</option>`
    ).join('');

    const tierOpts = SR3EICSheet.SEC_TIERS.map(t =>
      `<option value="${t}" ${tier === t ? 'selected' : ''}>${t}</option>`
    ).join('');

    const woundBoxes = Array.from({ length: woundMax }, (_, i) => {
      const filled = i < woundVal ? 'filled' : '';
      return `<div class="ic-wound-box ${filled}" data-action="woundBox" data-index="${i}"></div>`;
    }).join('');

    const initFormula = initDice > 0
      ? `${initiative} + ${initDice}d6`
      : `${initiative} (no dice)`;

    const gradingColor = { White: 'var(--sr-text)', Gray: 'var(--sr-amber)', Black: 'var(--sr-red)' };
    const gradingStyle = `color:${gradingColor[grading] ?? 'var(--sr-text)'}`;

    const damageCode = sys.damage && sys.damage.trim() ? sys.damage.trim()
      : (IcDamage.forType(sys.icType, sys.rating ?? 1)?.damage ?? `${sys.rating ?? 1}L`);   // MDF p.36, pp.40-44

    return `
      <div class="sr3e-inner ic-sheet">
        <header class="ic-header">
          <img class="actor-portrait" src="${actor.img}" alt="${actor.name}" width="56" height="56">
          <div class="ic-name-block">
            <input class="actor-name" type="text" name="name" value="${foundry.utils.escapeHTML(actor.name ?? "")}" placeholder="IC Name"/>
            <div class="ic-subtitle">Intrusion Countermeasure
              <span class="ic-grading-badge" style="${gradingStyle}">[${grading}]</span>
            </div>
            <div class="sr3e-template-controls">
              ${isTemplate === true
                ? `<span class="sr3e-template-badge">TEMPLATE</span>
                   <button type="button" class="sr3e-template-btn" data-action="deployTemplate" title="Create a working copy with the template flag removed">Deploy Copy</button>
                   <button type="button" class="sr3e-template-btn sr3e-template-btn-remove" data-action="toggleTemplate" title="Remove template flag">Remove Flag</button>`
                : !appearsInUI
                  ? `<button type="button" class="sr3e-template-btn sr3e-live-btn" data-action="markAsLive" title="Mark as live IC — will appear in combat dialogs">Mark as Live</button>`
                  : `<button type="button" class="sr3e-template-btn sr3e-template-mark" data-action="toggleTemplate" title="Mark as template — hides from combat targeting dialogs">Mark as Template</button>`
              }
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px">
            <button type="button" class="ic-init-btn" data-action="rollInit" title="Roll Initiative (${initFormula})">
              ⚡ Init
            </button>
            <button type="button" class="ic-attack-btn" data-action="rollAttack"
                    title="Cybercombat attack (${sys.rating ?? 1}d vs MPCP, damage ${damageCode})">
              ⚔ Attack
            </button>
          </div>
        </header>

        <div class="ic-body">
          <div class="ic-fields">
            <label class="ic-field-row">
              <span>Grading</span>
              <select name="system.grading">${gradingOpts}</select>
            </label>
            <label class="ic-field-row">
              <span>Type</span>
              <select name="system.icType">${typeOpts}</select>
            </label>
            <label class="ic-field-row">
              <span>Rating</span>
              <input type="number" name="system.rating" value="${sys.rating ?? 1}" min="1" max="12"/>
            </label>
            <label class="ic-field-row">
              <span>System Rating</span>
              <input type="number" name="system.systemRating" value="${systemRating}" min="1" max="12"
                     title="Host's System Rating — TN for attacks, pool for soaking matrix damage"/>
            </label>
            <label class="ic-field-row">
              <span>Memory (Mp)</span>
              <input type="number" name="system.memoryRequired" value="${sys.memoryRequired ?? 0}" min="0"/>
            </label>
            <label class="ic-field-row">
              <span>Damage Code</span>
              <input type="text" name="system.damage" value="${sys.damage ?? ''}" placeholder="e.g. 6L (Overload)" title="The Attack utility — Overload, on the target's Matrix Condition Monitor (MDF p.26)"/>
            </label>
            <label class="ic-field-row">
              <span>Biofeedback</span>
              <input type="text" name="system.biofeedbackDamage" value="${sys.biofeedbackDamage ?? ''}" placeholder="none" title="A second attack that hits the user's own track, Stun or Physical by user mode (MDF p.26) — Ripper's Nosebleed, Sparky's Killjoy"/>
            </label>
            <label class="ic-field-row">
              <span>Host Tier</span>
              <select name="system.hostSecurityTier">${tierOpts}</select>
            </label>
            <div class="ic-field-row ic-derived-row">
              <span>Initiative</span>
              <span class="ic-derived-val">${initFormula}</span>
            </div>
          </div>

          <div class="ic-wound-section">
            <div class="ic-wound-label">Matrix Damage (${woundVal} / ${woundMax})</div>
            <div class="ic-wound-track">${woundBoxes}</div>
          </div>

          <div class="ic-field-row ic-derived-row" style="margin-top:6px">
            <span>Status</span>
            <span>
              ${deployed
                ? `<span style="color:var(--sr-red);font-weight:600">⚔ Deployed</span>${activeHost ? ` — ${activeHost.name}` : ''}
                   <button type="button" class="btn-xs" data-action="clearDeploy"
                           style="margin-left:6px;color:var(--sr-muted)" title="Clear deployment flag">✕ Clear</button>`
                : `<span style="color:var(--sr-muted)">Stocked</span>${activeHost ? ` — ${activeHost.name}` : ''}`
              }
            </span>
          </div>

          <div class="ic-notes-section">
            <label class="ic-notes-label">Notes</label>
            <div class="prosemirror-content" data-edit="system.notes">
              ${sys.notes ?? ''}
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ------------------------------------------------------------------ */
  /*  Action handlers                                                     */
  /* ------------------------------------------------------------------ */

  static async _onWoundBox(_event, target) {
    const actor    = this.actor;
    const idx      = parseInt(target.dataset.index);
    const sys      = actor.system;
    const derived  = sys.derived ?? {};
    const woundMax = derived.woundMax ?? (sys.rating ?? 1) * 2;
    const current  = sys.woundValue ?? 0;

    const newVal = idx < current ? idx : Math.min(idx + 1, woundMax);
    await actor.update({ 'system.woundValue': newVal });
  }

  static async _onRollInit(_event, _target) {
    await this.actor.rollInitiative();
  }

  static async _onRollAttack(_event, _target) {
    await this.actor.rollICAttack();
  }

  static async _onClearDeploy(_event, _target) {
    await this.actor.update({ 'system.deployed': false, 'system.activeHostId': '' });
  }

  static async _onToggleTemplate(_ev, _target) {
    const current = !!this.actor.getFlag('The2ndChumming3e', 'isTemplate');
    await this.actor.setFlag('The2ndChumming3e', 'isTemplate', !current);
  }

  static async _onMarkAsLive(_ev, _target) {
    await this.actor.setFlag('The2ndChumming3e', 'isTemplate', false);
  }

  static async _onDeployTemplate(_ev, _target) {
    const data = this.actor.toObject();
    delete data._id;
    delete data._stats;
    data.name = `${data.name} (copy)`;
    foundry.utils.setProperty(data, 'flags.The2ndChumming3e.isTemplate', false);
    const newActor = await Actor.create(data);
    newActor.sheet.render(true);
  }
}
