import { actorFrom, actorRef } from '../data/actor-ref.mjs';
import { OrthodoxTarIC } from '../data/orthodox-tar-ic.mjs';
import { OrthodoxIC } from '../data/orthodox-ic.mjs';   // TODO 404 — what each type does
import { OrthodoxCybercombat } from '../data/orthodox-cybercombat.mjs';   // TODO 403 — the IC icon's monitor
import { PageRefs } from '../data/page-refs.mjs';   // 📖 TODO 438
import { OrthodoxICOptions } from '../data/orthodox-ic-options.mjs';   // TODO 441 — Matrix pp.83-86
// SR3E IC Sheet — Orthodox SR3 matrix rules (SR3 Core p.212–223)
// Registered in place of SR3EICSheet when game setting matrixRuleset === 'orthodox'.
//
// Orthodox IC has one mechanical stat: Rating.
// Attack pool and damage resistance both use the HOST's Security Value.
// Initiative = IC Rating + Nd6, where N is set by the host's security code.

const SEC_COLORS = {
  Blue:   '#3377cc',
  Green:  '#00aa44',
  Orange: '#dd6600',
  Red:    '#cc2222',
  Black:  '#111111',
};

// SR3 Core p.223 — IC Initiative Table
const INIT_DICE = { Blue: 1, Green: 2, Orange: 3, Red: 4 };

// SR3 Core p.223 — IC Damage Table
const DAMAGE_LEVEL = { Blue: 'Moderate', Green: 'Moderate', Orange: 'Serious', Red: 'Serious' };

// SR3 Core p.223 — Cybercombat Target Numbers (TN for IC to hit an intruder)
const TN_VS_INTRUDER = { Blue: 6, Green: 5, Orange: 4, Red: 3 };

const ORTH_IC_TYPES = [
  'Probe', 'Trace', 'Blaster', 'Crippler', 'Tar Baby', 'Tar Pit',
  'Scramble', 'Killer', 'Ripper', 'Marker', 'Sparky',
  // The Matrix book's new IC (Matrix pp.103-109, TODO 430)
  'Data Bomb', 'Pavlov', 'Scout', 'Cerebropathic Black IC', 'Psychotropic Black IC',
  // SR3 p.230 — the decker resists a hit twice, Hardening off the Power (data/orthodox-black-ic.mjs, TODO 128).
  'Black IC (Lethal)', 'Black IC (Non-lethal)',
];

// ─────────────────────────────────────────────────────────────────────────────

export class SR3EICSheetOrthodox extends foundry.applications.sheets.ActorSheetV2 {

  static DEFAULT_OPTIONS = {
    classes: ['sr3e', 'sheet', 'actor', 'ic', 'ic-orthodox'],
    tag: 'form',
    position: { width: 420, height: 460 },
    resizable: false,
    form: {
      submitOnChange: true,
      closeOnSubmit:  false,
    },
    actions: {
      rollInit:        SR3EICSheetOrthodox._onRollInit,
      rollAttack:      SR3EICSheetOrthodox._onRollAttack,
      rollManeuver:    SR3EICSheetOrthodox._onRollManeuver,
      toggleICMatrixCM: SR3EICSheetOrthodox._onToggleMatrixCM,
      linkTrapIC:      SR3EICSheetOrthodox._onLinkTrapIC,
      unlinkTrapIC:    SR3EICSheetOrthodox._onUnlinkTrapIC,
      openHost:        SR3EICSheetOrthodox._onOpenHost,
      clearHost:       SR3EICSheetOrthodox._onClearHost,
      setHost:         SR3EICSheetOrthodox._onSetHost,
      toggleProactive: SR3EICSheetOrthodox._onToggleProactive,
      toggleTemplate:  SR3EICSheetOrthodox._onToggleTemplate,
      deployTemplate:  SR3EICSheetOrthodox._onDeployTemplate,
      markAsLive:      SR3EICSheetOrthodox._onMarkAsLive,
    },
  };

  get title() { return `${this.actor.name} — IC`; }

  async _renderHTML(_context, _options) {
    const div = document.createElement('div');
    div.style.cssText = 'flex:1;min-height:0;display:flex;flex-direction:column;';
    div.innerHTML = this._buildSheet(this.actor, this.actor.system);
    return div;
  }

  _replaceHTML(result, content, _options) {
    content.replaceChildren(result);
  }

  _onRender(_context, _options) {
    PageRefs.apply(this.element, 'ic-orthodox');
    // TODO: wire drag-drop from actor directory to set host link
  }

  // ── Sheet build ─────────────────────────────────────────────────────────────

  _buildSheet(actor, sys) {
    const isTemplate  = actor.getFlag('The2ndChumming3e', 'isTemplate');
    const appearsInUI = game.sr3e?.isLiveActor(actor) ?? !isTemplate;

    return `
      <div class="sr3e-inner">
        ${this._buildHeader(actor, sys)}
        <div style="padding:12px;display:flex;flex-direction:column;gap:14px;overflow-y:auto;flex:1;">
          ${this._buildCoreStats(actor, sys)}
          ${this._buildTarTarget(sys)}
          ${this._buildAttribute(sys)}
          ${this._buildTypeNote(sys)}
          ${this._buildOptions(sys)}
          ${this._buildHostSection(sys)}
          ${this._buildMonitor(sys)}
          ${this._buildDerivedPanel(sys)}
          ${this._buildRollButtons(sys)}
          ${this._buildTemplateControls(actor, isTemplate, appearsInUI)}
        </div>
      </div>`;
  }

  _buildHeader(actor, sys) {
    const icType   = sys.orthodoxIcType ?? 'Probe';
    const typeOpts = ORTH_IC_TYPES.map(t =>
      `<option value="${t}" ${t === icType ? 'selected' : ''}>${t}</option>`).join('');

    const proactive = sys.orthodoxProactive ?? true;

    return `
      <header style="display:flex;align-items:center;gap:10px;padding:8px 12px;
                     border-bottom:1px solid var(--sr-border);background:var(--sr-surface);">
        <img src="${actor.img}"
          style="width:44px;height:44px;object-fit:cover;border-radius:4px;border:1px solid var(--sr-border);">
        <div style="flex:1;min-width:0;">
          <input type="text" name="name" value="${foundry.utils.escapeHTML(actor.name ?? "")}"
            style="font-size:15px;font-weight:bold;background:none;border:none;color:var(--sr-text);width:100%;padding:0;">
          <div style="display:flex;align-items:center;gap:8px;margin-top:5px;">
            <select name="system.orthodoxIcType"
              style="font-size:12px;background:var(--sr-surface);border:1px solid var(--sr-border);
                     color:var(--sr-text);padding:2px 4px;border-radius:3px;">${typeOpts}</select>
            <button type="button" data-action="toggleProactive"
              style="padding:2px 8px;font-size:11px;border-radius:3px;cursor:pointer;
                border:1px solid var(--sr-border);
                background:${proactive ? 'var(--sr-accent)' : 'var(--sr-surface)'};
                color:${proactive ? '#fff' : 'var(--sr-muted)'};">
              ${proactive ? 'Proactive' : 'Reactive'}
            </button>
          </div>
        </div>
      </header>`;
  }

  _buildCoreStats(_actor, sys) {
    const rating = sys.rating ?? 1;
    return `
      <section style="display:flex;align-items:center;gap:16px;">
        <div style="text-align:center;">
          <div style="font-size:11px;color:var(--sr-muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:3px;">Rating</div>
          <input type="number" name="system.rating" value="${rating}" min="1" max="12"
            style="width:60px;text-align:center;font-size:26px;font-weight:bold;
                   background:var(--sr-surface);border:1px solid var(--sr-border);
                   color:var(--sr-text);border-radius:4px;padding:4px;">
        </div>
        <div style="flex:1;font-size:11px;color:var(--sr-dim);line-height:1.5;">
          Rating = damage Power · sets TN for decker tests · used in IC-specific rolls.<br>
          Attack pool &amp; soak come from the linked host's Security Value.
        </div>
      </section>`;
  }

  /** Tar IC is set to one type of utility by the GM (SR3 p.228). */
  _buildTarTarget(sys) {
    if (!OrthodoxTarIC.kind(sys.orthodoxIcType)) return '';
    const cur = sys.orthodoxTarTarget ?? '';
    const opts = ['', ...OrthodoxTarIC.TARGET_TYPES]
      .map(v => `<option value="${v}" ${v === cur ? 'selected' : ''}>${v || '— not set —'}</option>`).join('');
    return `
      <label style="font-size:12px;display:flex;align-items:center;gap:6px;">
        Targets utility type:
        <select name="system.orthodoxTarTarget">${opts}</select>
        <span style="color:var(--sr-muted)">⚔ Roll Attack runs the Opposed Test (SR3 p.228).</span>
      </label>`;
  }

  /** A crippler or ripper attacks one icon attribute (SR3 p.227, p.229). Acid / binder / jammer / marker in the name picks it. */
  _buildAttribute(sys) {
    const kind = OrthodoxIC.kind(sys.orthodoxIcType);
    if (kind !== 'crippler' && kind !== 'ripper') return '';
    const named = OrthodoxIC.attributeOf(sys.orthodoxIcType);
    const cur = sys.orthodoxIcAttribute || named;
    const opts = [['', named ? `— from its type (${OrthodoxIC.ATTRIBUTES[named]}) —` : '— choose when attacking —'],
      ...Object.entries(OrthodoxIC.ATTRIBUTES)]
      .map(([v, l]) => `<option value="${v}" ${v === (sys.orthodoxIcAttribute ?? '') ? 'selected' : ''}>${l}</option>`).join('');
    return `
      <label style="font-size:12px;display:flex;align-items:center;gap:6px;">
        Attacks the icon's:
        <select name="system.orthodoxIcAttribute">${opts}</select>
        <span style="color:var(--sr-muted)">acid Bod · binder Evasion · jammer Sensor · marker Masking${cur ? ` — now ${OrthodoxIC.ATTRIBUTES[cur]}` : ''}</span>
      </label>`;
  }

  /** One line on what ⚔ Roll Attack does for this type — most are not killer IC. */
  _buildTypeNote(sys) {
    const kind = OrthodoxIC.kind(sys.orthodoxIcType);
    const note = {
      probe: 'Reactive. ⚔ runs the Probe Test (Rating vs the decker\'s Detection Factor) — after each System Test; successes go on the tally (SR3 p.228).',
      scramble: 'Reactive. ⚔ runs the Scramble Test (Rating vs the decker\'s Computer) when a decrypt fails; a success destroys the data (SR3 p.228).',
      crippler: 'No damage. ⚔ runs a Success Contest against one icon attribute: −1 per 2 net successes, never below 1; Armor and Hardening do not help (SR3 p.227).',
      ripper: 'No damage. As a crippler, but an attribute at 0 also gets a Ripper Test against the MPCP (SR3 p.229).',
      trace: 'Hunt cycle: ⚔ attacks the intruder; 1 net success starts a location cycle and the IC turns reactive (Matrix p.104).',
      blaster: 'Attacks as killer IC. When it crashes the icon it also tests against the MPCP (SR3 p.228).',
      sparky: 'Attacks as killer IC. When it crashes the persona it tests against the MPCP + 2 and jolts the decker (SR3 p.229).',
      databomb: 'Reactive. ⚔ posts what happens when an icon accesses the file or device: (Rating)D damage with no Attack Test, resisted with Bod; it crashes, so its Rating goes on the tally unless suppressed (Matrix p.103).',
      pavlov: 'Reactive. As a data bomb but (Rating)M, it stays armed, and the System Test to access needs MORE than half its Rating in successes (Matrix p.104).',
      scout: 'Proactive probe. ⚔ runs a Probe Test, a probing Attack Test (its successes add Security Value dice, up to its Rating, to the next IC attack on the intruder) or a normal attack (Matrix p.104).',
      cerebropathic: 'Attacks as non-lethal black IC. Knocking the decker out earns a last shot at the brain: double Rating vs Willpower or Intelligence, 1 Stress Point per success (Matrix p.107).',
      psychotropic: 'Attacks as non-lethal black IC. Each hit also needs a Willpower Test or a conditioning is implanted: cyberphobia, Judas, frenzy, positive conditioning (Matrix pp.108-109).',
      black: 'Attacks as killer IC and the decker also resists on their own track; the icon going down does not cut the connection (SR3 p.230).',
    }[kind];
    return note ? `<div style="font-size:11px;color:var(--sr-muted);line-height:1.4;">${note}</div>` : '';
  }

  /** IC options from the Matrix sourcebook (pp.85-86, TODO 441). Every box is the GM's; an illegal pair warns. */
  _buildOptions(sys) {
    const o = OrthodoxICOptions.read(sys);
    const tick = (key, label) => `<label><input type="checkbox" name="system.orthodoxOptions.${key}" ${o[key] ? 'checked' : ''}> ${label}</label>`;
    const rating = (key, label, max = OrthodoxICOptions.MAX_EXPERT) => `<label>${label} <input type="number" name="system.orthodoxOptions.${key}"
      value="${o[key]}" min="0" ${max ? `max="${max}"` : ''} style="width:44px"></label>`;
    const sv = actorFrom(sys.activeHostId ?? '')?.system?.orthodoxSecurityValue;
    const party = OrthodoxICOptions.cluster(o)
      ? `<div style="font-size:11px;color:var(--sr-muted);margin-top:4px">Party cluster (Matrix p.86): the ${o.partySize} pieces are grouped and activated on the
          same trigger step, their Ratings together no more than ${sv ? `${sv * 2} (Security Value × 2)` : 'the Security Value × 2'}; each stays a separate program. It attacks at
          +${OrthodoxICOptions.partyAttackTN(o)} TN; hitting any of them is +${o.partySize} TN (not for area utilities), even after one is crashed.</div>` : '';
    const warns = OrthodoxICOptions.warnings(o).map(w => `<div style="color:var(--sr-amber)">⚠ ${w}</div>`).join('');
    return `
      <section style="padding:8px 10px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:4px;font-size:12px;">
        <div style="font-size:11px;color:var(--sr-muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;">IC Options (Matrix pp.85-86)</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          ${tick('armor', 'Armor')}
          ${tick('shield', 'Shield')}
          ${tick('shift', 'Shift')}
          ${rating('expertOffense', 'Expert offense')}
          ${rating('expertDefense', 'Expert defense')}
          ${tick('cascading', 'Cascading')}
          ${rating('partySize', 'Party cluster of', 0)}
        </div>
        ${o.cascading ? `<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;">Cascaded so far (Matrix p.86):
          <label>Attack dice +<input type="number" name="system.orthodoxCascade.dice" value="${sys.orthodoxCascade?.dice ?? 0}" min="0" style="width:44px"></label>
          <label>Rating +<input type="number" name="system.orthodoxCascade.rating" value="${sys.orthodoxCascade?.rating ?? 0}" min="0" style="width:44px"></label>
        </div>` : ''}
        <div style="margin-top:6px;">Trap (Matrix pp.86-87) — IC it triggers when destroyed:
          ${o.trapLinks.map((ref, i) => `<span style="margin-left:6px">${foundry.utils.escapeHTML(actorFrom(ref)?.name ?? 'missing IC')}
            <button type="button" data-action="unlinkTrapIC" data-index="${i}" title="Unlink" style="display:inline;width:auto;padding:0 4px;background:none;border:none;color:var(--sr-red);cursor:pointer">✕</button></span>`).join('')}
          <button type="button" data-action="linkTrapIC" style="display:inline;width:auto;padding:0 8px;font-size:11px;margin-left:6px">Link IC</button>
        </div>
        ${party}
        ${warns}
        <div style="font-size:11px;color:var(--sr-muted);margin-top:4px">Armor: −2 Power. Shield / Shift: +2 TN to hit. Expert: ±1 die per point on the IC's
          attack and resistance tests.</div>
      </section>`;
  }

  _buildHostSection(sys) {
    const hostId   = sys.activeHostId ?? '';
    const host     = hostId ? actorFrom(hostId) : null;
    const hostName = host?.name ?? '';

    const linkRow = host
      ? `<div style="display:flex;align-items:center;gap:6px;">
           <span style="font-size:13px;color:var(--sr-text);flex:1;">${hostName}</span>
           <button type="button" data-action="openHost" title="Open host sheet"
             style="padding:2px 6px;font-size:11px;background:var(--sr-surface);
                    border:1px solid var(--sr-border);border-radius:3px;cursor:pointer;">✎</button>
           <button type="button" data-action="clearHost" title="Unlink host"
             style="padding:2px 6px;font-size:11px;background:none;border:none;
                    color:var(--sr-red);cursor:pointer;">✕</button>
         </div>`
      : `<div style="display:flex;align-items:center;gap:6px;">
           <span style="font-size:12px;color:var(--sr-dim);font-style:italic;flex:1;">No host linked</span>
           <button type="button" data-action="setHost"
             style="padding:2px 10px;font-size:12px;background:var(--sr-accent);
                    color:#fff;border:none;border-radius:3px;cursor:pointer;">Link Host</button>
         </div>`;

    return `
      <section style="padding:8px 10px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:4px;">
        <div style="font-size:11px;color:var(--sr-muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;">Host</div>
        ${linkRow}
      </section>`;
  }

  _buildDerivedPanel(sys) {
    const hostId = sys.activeHostId ?? '';
    const host   = hostId ? actorFrom(hostId) : null;
    const hsys   = host?.system;

    if (!host || !hsys) {
      return `
        <section style="padding:8px 10px;background:var(--sr-surface);border:1px solid var(--sr-border);
                        border-radius:4px;opacity:.5;">
          <div style="font-size:11px;color:var(--sr-muted);margin-bottom:4px;">Derived from Host (link a host to see)</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px;color:var(--sr-dim);">
            <span>Initiative: —</span>
            <span>Attack pool: —</span>
            <span>Damage level: —</span>
            <span>TN vs intruder: —</span>
          </div>
        </section>`;
    }

    const code     = hsys.orthodoxSecurityCode ?? 'Green';
    const secVal   = hsys.orthodoxSecurityValue ?? 0;
    const rating   = sys.rating ?? 1;
    const initDice = INIT_DICE[code] ?? 2;
    const dmgLevel = DAMAGE_LEVEL[code] ?? 'Moderate';
    const tnHit    = TN_VS_INTRUDER[code] ?? 5;
    const codeColor = SEC_COLORS[code] ?? '#00aa44';
    const opts     = OrthodoxICOptions.read(sys);
    const atkDice  = OrthodoxICOptions.attacking(sys, { securityValue: secVal }).dice;
    const soakDice = OrthodoxICOptions.resistance(opts, secVal).dice;

    return `
      <section style="padding:8px 10px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:4px;">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;">
          <div style="font-size:11px;color:var(--sr-muted);text-transform:uppercase;letter-spacing:.06em;">Derived from Host</div>
          <span style="background:${codeColor};color:#fff;padding:1px 7px;border-radius:3px;font-size:11px;font-weight:bold;">${code}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 16px;font-size:12px;">
          <div>
            <div style="color:var(--sr-muted);font-size:10px;text-transform:uppercase;margin-bottom:2px;">Initiative</div>
            <div style="color:var(--sr-text);font-weight:bold;">${rating} + ${initDice}d6</div>
          </div>
          <div>
            <div style="color:var(--sr-muted);font-size:10px;text-transform:uppercase;margin-bottom:2px;">Attack Pool</div>
            <div style="color:var(--sr-text);font-weight:bold;">${atkDice}d6</div>
          </div>
          <div>
            <div style="color:var(--sr-muted);font-size:10px;text-transform:uppercase;margin-bottom:2px;">Damage Level</div>
            <div style="color:var(--sr-text);font-weight:bold;">${rating}${dmgLevel.charAt(0)} <span style="font-weight:normal;color:var(--sr-muted);">(${dmgLevel})</span></div>
          </div>
          <div>
            <div style="color:var(--sr-muted);font-size:10px;text-transform:uppercase;margin-bottom:2px;">TN vs Intruder</div>
            <div style="color:var(--sr-text);font-weight:bold;">${tnHit}</div>
          </div>
        </div>
        <div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--sr-border);
                    font-size:11px;color:var(--sr-muted);">
          Soak: ${soakDice}d6 vs TN = the attack's Power — mid-turn deploy: −10 init per completed pass
        </div>
      </section>`;
  }

  _buildRollButtons(sys) {
    const host   = actorFrom(sys.activeHostId ?? '');
    const noHost = !host;
    const dim    = 'opacity:.4;pointer-events:none;';

    return `
      <div style="display:flex;gap:8px;">
        <button type="button" data-action="rollInit" ${noHost ? 'disabled' : ''}
          style="flex:1;padding:6px;font-size:13px;background:var(--sr-surface);
                 border:1px solid var(--sr-border);border-radius:4px;cursor:pointer;
                 color:var(--sr-text);${noHost ? dim : ''}"
          title="${noHost ? 'Link a host first' : 'Roll initiative'}">
          ⚡ Roll Initiative
        </button>
        <button type="button" data-action="rollAttack" ${noHost ? 'disabled' : ''}
          style="flex:1;padding:6px;font-size:13px;background:var(--sr-accent);
                 color:#fff;border:none;border-radius:4px;cursor:pointer;
                 ${noHost ? dim : ''}"
          title="${noHost ? 'Link a host first' : 'Roll IC attack'}">
          ⚔ Roll Attack
        </button>
        <button type="button" data-action="rollManeuver" ${noHost || !(sys.orthodoxProactive ?? true) ? 'disabled' : ''}
          style="flex:1;padding:6px;font-size:13px;background:var(--sr-surface);
                 border:1px solid var(--sr-border);border-radius:4px;cursor:pointer;
                 color:var(--sr-text);${noHost ? dim : ''}"
          title="${noHost ? 'Link a host first' : 'Combat maneuver (proactive IC): Evade Detection, Parry Attack, Position Attack — SR3 pp.224-225'}">
          🎭 Maneuver
        </button>
      </div>`;
  }

  /** The IC icon's own Condition Monitor (SR3 p.226, TODO 403): damage from a decker's attack is recorded here. */
  _buildMonitor(sys) {
    const cm  = sys.orthodoxMatrixCM?.value ?? 0;
    const pen = OrthodoxCybercombat.cmPenalty(cm);
    const boxes = Array.from({ length: 10 }, (_, i) => {
      const n = i + 1;
      return `<div class="${n <= cm ? 'wound-box filled' : 'wound-box'}${cm >= 10 && n <= cm ? ' wound-box-dead' : ''}"
        data-action="toggleICMatrixCM" data-box="${n}" style="cursor:pointer"></div>`;
    }).join('');
    return `
      <section style="padding:8px 10px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:4px;">
        <div style="font-size:11px;color:var(--sr-muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;">Matrix Condition Monitor</div>
        <div class="wound-track"><div class="wound-boxes">${boxes}</div>
          ${cm >= 10 ? '<span style="color:var(--sr-red);font-size:11px;font-weight:bold;margin-left:8px">💥 CRASHED</span>'
            : pen ? `<span style="color:var(--sr-amber);font-size:11px;margin-left:8px">+${pen} TN to its tests</span>` : ''}</div>
        <div style="font-size:11px;color:var(--sr-muted);margin-top:4px">IC has one damage track; its Damage Resistance Test takes no modifier (SR3 p.226).
          10 boxes crash it. Click a box to fill or clear it.</div>
      </section>`;
  }

  _buildTemplateControls(actor, isTemplate, appearsInUI) {
    if (!game.user.isGM) return '';
    if (appearsInUI) return '';

    return `
      <div style="padding:8px;background:var(--sr-surface);border:1px solid var(--sr-border);
                  border-radius:4px;font-size:11px;color:var(--sr-muted);display:flex;gap:8px;align-items:center;">
        <span style="flex:1;">Compendium template — not visible in dialogs</span>
        <button type="button" data-action="deployTemplate"
          style="padding:2px 8px;font-size:11px;background:var(--sr-accent);color:#fff;
                 border:none;border-radius:3px;cursor:pointer;">Deploy as Live</button>
      </div>`;
  }

  // ── Action handlers ──────────────────────────────────────────────────────────

  static async _onRollInit() {
    const sys    = this.actor.system;
    const host   = actorFrom(sys.activeHostId ?? '');
    if (!host) return void ui.notifications.warn('No host linked — cannot determine initiative formula.');

    const code     = host.system.orthodoxSecurityCode ?? 'Green';
    const initDice = INIT_DICE[code] ?? 2;
    const rating   = sys.rating ?? 1;

    // Roll initiative and post to chat, then update combatant if in tracker
    const flavor = `${this.actor.name} Initiative (${code} host)`;
    let total;
    if (game.sr3e.SR3EActor.physicalMode()) {   // TODO 439 — typed by whoever pressed the button
      total = await game.sr3e.SR3EActor.promptInitiative(this.actor.name, rating, initDice);
      if (total === null) return;
      await ChatMessage.create({ speaker: { actor: this.actor.id }, content: `${flavor}: <strong>${total}</strong> (typed dice)` });
    } else {
      const roll = new Roll(`${rating} + ${initDice}d6`);
      await roll.evaluate();
      total = roll.total;
      await roll.toMessage({ flavor, speaker: { actor: this.actor.id } });
    }

    const combatant = game.combat?.combatants.find(c => c.actorId === this.actor.id);
    if (combatant) await combatant.update({ initiative: total });
  }

  static async _onRollAttack() {
    await this.actor.rollOrthodoxICAttack();
  }

  static async _onRollManeuver() {
    await game.sr3e.SR3EOrthoCyber.maneuver(this.actor);
  }

  static async _onToggleMatrixCM(_ev, target) {
    const cur = this.actor.system.orthodoxMatrixCM?.value ?? 0;
    const box = parseInt(target.dataset.box);
    const next = Math.max(0, Math.min(10, cur >= box ? box - 1 : box));
    await this.actor.update({ 'system.orthodoxMatrixCM.value': next });
    if (cur < 10 && next >= 10) await game.sr3e.SR3EOrthoIC.trapOffer(this.actor);   // trap IC (Matrix pp.86-87)
  }

  static async _onLinkTrapIC() {
    const links = OrthodoxICOptions.read(this.actor.system).trapLinks;
    const mine = actorRef(this.actor);
    const others = game.actors.filter(a => a.type === 'ic' && game.sr3e.isLiveActor(a) && actorRef(a) !== mine && !links.includes(actorRef(a)));
    if (!others.length) return void ui.notifications.warn('No other IC to link.');
    let chosen = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${this.actor.name}: link trapped IC` },
      content: `<label>IC it triggers: <select id="oic-trap-sel" style="width:100%">${others.map(a =>
        `<option value="${actorRef(a)}">${foundry.utils.escapeHTML(a.name)}</option>`).join('')}</select></label>`,
      buttons: [
        { label: 'Link', action: 'link', default: true, callback: (_e, _b, dlg) => { chosen = dlg.element.querySelector('#oic-trap-sel')?.value ?? null; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (chosen) await this.actor.update({ 'system.orthodoxOptions.trapLinks': [...links, chosen] });
  }

  static async _onUnlinkTrapIC(_ev, target) {
    const links = OrthodoxICOptions.read(this.actor.system).trapLinks;
    links.splice(Number(target.dataset.index), 1);
    await this.actor.update({ 'system.orthodoxOptions.trapLinks': links });
  }

  static async _onSetHost() {
    const hostActors = game.actors
      .filter(a => a.type === 'host' && game.sr3e.isLiveActor(a));
    if (!hostActors.length) return void ui.notifications.warn('No host actors found in the world.');

    const opts = hostActors.map(a => `<option value="${a.id}">${a.name}</option>`).join('');
    let chosen = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Link IC to Host' },
      content: `
        <div style="padding:4px 0;">
          <label style="font-size:12px;color:var(--sr-muted);">Host actor</label>
          <select id="orth-host-sel"
            style="width:100%;margin-top:4px;background:var(--sr-surface);
                   border:1px solid var(--sr-border);color:var(--sr-text);
                   padding:4px;border-radius:3px;">${opts}</select>
        </div>`,
      buttons: [
        {
          label: 'Link',
          action: 'link',
          default: true,
          callback: (_e, _b, dialog) => {
            chosen = dialog.element.querySelector('#orth-host-sel')?.value ?? null;
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (chosen) await this.actor.update({ 'system.activeHostId': chosen });
  }

  static async _onClearHost() {
    await this.actor.update({ 'system.activeHostId': '' });
  }

  static _onOpenHost() {
    actorFrom(this.actor.system.activeHostId ?? '')?.sheet.render(true);
  }

  static async _onToggleProactive() {
    const current = this.actor.system.orthodoxProactive ?? true;
    await this.actor.update({ 'system.orthodoxProactive': !current });
  }

  static _onToggleTemplate() {
    const current = this.actor.getFlag('The2ndChumming3e', 'isTemplate') ?? false;
    this.actor.setFlag('The2ndChumming3e', 'isTemplate', !current);
  }

  static async _onDeployTemplate() {
    await this.actor.setFlag('The2ndChumming3e', 'isTemplate', false);
    ui.notifications.info(`${this.actor.name} is now a live IC actor.`);
  }

  static async _onMarkAsLive() {
    await this.actor.setFlag('The2ndChumming3e', 'isTemplate', false);
  }
}
