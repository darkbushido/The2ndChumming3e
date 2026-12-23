/**
 * The walk/run ruler — TODO 429 (SR3 p.108, p.132). Foundry side; the arithmetic is `data/move-budget.mjs`.
 *
 * The maintainer's model: movement is declared ONCE per Combat Turn (`system.movementMode`, cleared by
 * `SR3ECombat._endOfTurnReset`) and the distance is a budget for the WHOLE round, shared across the token's activations.
 * Foundry clears every token's movement history at the start of each combatant's turn
 * (`Combat#_clearMovementHistoryOnStartTurn`); `SR3ECombat` overrides that so the history is the round's budget, and
 * clears it with the rest of the Combat Turn upkeep.
 *
 * What this file does, always as an OFFER and never a block:
 *  1. colours the drag ruler (the v14 `TokenRuler`) green / yellow / red against the round's rates;
 *  2. offers to switch a walker who moved past the walking rate to running (never automatic);
 *  3. prompts, skippably, for a declaration at a token's first activation of the turn;
 *  4. a Walk / Run / Stationary control on the combat tracker row and the Token HUD.
 * A GM world setting (`moveRuler`) turns all of it off.
 */
import { MoveBudget } from './data/move-budget.mjs';
import { Movement } from './data/movement.mjs';
import { vehicleStat } from './data/vehicle-mods.mjs';

const SYS = 'The2ndChumming3e';
const SETTING = 'moveRuler';

const FLAG = 'moveAsked';
/** Claims made this session while the flag write is in flight — so two quick events cannot both ask. */
const _inFlight = new Set();

/**
 * Has this combatant already been asked `key` this Combat Turn? Claims it if not. The memory is the combatant flag
 * `moveAsked` ({ round, keys }), so a reload does not ask again; `_endOfTurnReset` clears it. A combatant's owner may
 * write it (core's own rule for a combatant), which is who is asked. If the write is refused it still holds for this session.
 */
async function _claim(combatant, key) {
  const combat = combatant?.parent;
  if (!combat) return false;
  const round = combat.round;
  const mem = `${combatant.id}|${round}|${key}`;
  if (_inFlight.has(mem)) return false;
  const flag = combatant.getFlag(SYS, FLAG);
  if (MoveBudget.asked(flag, round, key)) return false;
  _inFlight.add(mem);
  try { await combatant.setFlag(SYS, FLAG, MoveBudget.mark(flag, round, key)); }
  catch (err) { console.warn('SR3E | could not record the movement prompt on the combatant', err); }
  return true;
}

/** Scene distance units -> metres. A scene in feet, yards or km is converted; unknown text counts one unit as a metre. */
const sceneUnits = () => globalThis.canvas?.scene?.grid?.units ?? globalThis.canvas?.grid?.units ?? '';
const toMetres = d => MoveBudget.toMetres(d, sceneUnits());

export class SR3EMoveRuler {
  static get enabled() {
    try { return game.settings.get(SYS, SETTING) !== false; } catch { return false; }
  }

  /** Rates for an actor's whole Combat Turn, or null when it has none to colour against. */
  static ratesFor(actor) {
    if (!actor) return null;
    const sys = actor.system ?? {};
    if (actor.type === 'vehicle') {
      const speed = vehicleStat(actor, 'speed') ?? sys.attributes?.speed?.value ?? 0;
      return MoveBudget.rates({ vehicle: true, speed });
    }
    if (actor.type !== 'character' && actor.type !== 'npc') return null;
    return MoveBudget.rates({
      quickness: sys.attributes?.quickness?.value ?? sys.attributes?.quickness?.base ?? 0,
      metatype: sys.metatype ?? sys.race,
    });
  }

  /** The rates for a token that is in a STARTED combat with the feature on; null otherwise. */
  static tracked(tokenDoc) {
    if (!SR3EMoveRuler.enabled) return null;
    const combat = tokenDoc?.combatant?.parent;
    if (!combat?.started) return null;
    return SR3EMoveRuler.ratesFor(tokenDoc.actor);
  }

  /* ── Declaring ─────────────────────────────────────────────────────────── */

  /**
   * Ask what this actor is doing this Combat Turn. Resolves the mode ('still' | 'walk' | 'run' | '') or null when skipped.
   * @param {Actor} actor
   * @param {{reason?:string}} opts
   */
  static async declareDialog(actor, { reason = '' } = {}) {
    if (!actor) return null;
    const rates = SR3EMoveRuler.ratesFor(actor);
    const cur = actor.system?.movementMode ?? '';
    let result = null;
    const btn = (action, label, mode) => ({
      action, label, default: cur === mode || (!cur && action === 'walk'),
      callback: () => { result = mode; },
    });
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Movement this Combat Turn` },
      content: `<div style="padding:6px 0;font-size:12px">
        <p>${reason ? `${foundry.utils.escapeHTML(reason)} ` : ''}Declare it once — the distance is for the whole round, shared across every activation, and running's +4 applies to every test (SR3 p.108).</p>
        ${rates ? `<p style="color:var(--sr-muted)">Walking up to <b>${rates.walk} m</b> · running up to <b>${rates.run} m</b> this turn.</p>` : ''}
        <p style="color:var(--sr-muted)">Skip leaves it undeclared; the ruler still shows the distances.</p></div>`,
      buttons: [
        btn('still', 'Stationary', 'still'),
        btn('walk', 'Walking', 'walk'),
        btn('run', 'Running', 'run'),
        ...(cur ? [btn('clear', 'Clear', '')] : []),
        { action: 'skip', label: 'Skip' },
      ],
      rejectClose: false,
    });
    if (result === null) return null;
    if (result !== cur) await actor.update({ 'system.movementMode': result });
    return result;
  }

  /* ── Hooks ─────────────────────────────────────────────────────────────── */

  static register() {
    game.settings.register(SYS, SETTING, {
      name: 'Walk/run movement ruler',
      hint: 'In combat, colour a token\'s drag ruler against its whole-round movement budget — green within its walking rate, yellow within its running rate, red beyond (SR3 p.108; a vehicle\'s Speed, p.132) — offer to switch a walker to running, and ask each combatant how they are moving at their first activation. Never blocks a move. Turn off to get the plain ruler back.',
      scope: 'world', config: true, type: Boolean, default: true,
      // Through the token: `ruler.refresh()` needs the waypoints only the token knows, and throws without them.
      onChange: () => canvas?.tokens?.placeables?.forEach(t => t.renderFlags.set({ refreshRuler: true })),
    });
    CONFIG.Token.rulerClass = SR3ETokenRuler;
  }

  /** `moveToken`: after a move, the round's distance is known — offer to switch what was declared. Never automatic. */
  static async onMoveToken(tokenDoc, movement, _operation, user) {
    if (user?.id !== game.user.id || !SR3EMoveRuler.enabled) return;
    const actor = tokenDoc.actor;
    const rates = SR3EMoveRuler.tracked(tokenDoc);
    if (!actor || !rates || rates.vehicle) return;
    const total = toMetres(MoveBudget.roundDistance(movement));   // scene units -> metres
    const mode = actor.system?.movementMode ?? '';
    const offer = MoveBudget.offer(mode, total, rates);
    if (!offer) return;
    if (!await _claim(tokenDoc.combatant, `offer:${offer.to}`)) return;
    const name = offer.to === 'run' ? 'running' : 'walking';
    let yes = false;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — switch to ${name}?` },
      content: `<div style="padding:6px 0;font-size:12px"><p>${foundry.utils.escapeHTML(actor.name)} has moved <b>${Math.round(total * 10) / 10} m</b> this Combat Turn (walking ${rates.walk} m, running ${rates.run} m) — ${offer.why}.</p>
        <p>Switch the declaration to <b>${name}</b>? ${offer.to === 'run' ? 'Running is +4 on every test this turn (SR3 p.108), in every pass.' : ''}</p>
        <p style="color:var(--sr-muted)">Declined, the move stands as it is — nothing is blocked.</p></div>`,
      buttons: [
        { action: 'yes', label: `Switch to ${name}`, default: true, callback: () => { yes = true; } },
        { action: 'no', label: 'Leave it' },
      ],
      rejectClose: false,
    });
    if (yes) await actor.update({ 'system.movementMode': offer.to });
  }

  /** `updateCombat`: a new activation — ask the one who decides for this token how it is moving, once per Combat Turn. */
  static async onActivation(combat) {
    if (!SR3EMoveRuler.enabled || !combat?.started) return;
    const cbt = combat.combatant;
    const actor = cbt?.actor;
    if (!actor || cbt.defeated) return;
    if (game.sr3e.SR3EQuery.deciderFor(actor) !== game.user.id) return;
    if (!MoveBudget.needsPrompt(actor.system?.movementMode, { vehicle: actor.type !== 'character' && actor.type !== 'npc' })) return;
    if (!await _claim(cbt, 'ask')) return;
    await SR3EMoveRuler.declareDialog(actor, { reason: `${actor.name}'s first activation this Combat Turn.` });
  }

  /** The combat tracker row: a Walk / Run / Stationary select for combatants this user owns. Guarded against double insertion. */
  static decorateTracker(el, combat = game.combat) {
    if (!el || !combat || !SR3EMoveRuler.enabled) return;
    el.querySelectorAll('[data-combatant-id]').forEach(row => {
      if (row.querySelector('.sr3e-move-declare')) return;
      const actor = combat.combatants.get(row.dataset.combatantId)?.actor;
      if (!actor || !actor.isOwner || !['character', 'npc'].includes(actor.type)) return;
      const cur = actor.system?.movementMode ?? '';
      const rates = SR3EMoveRuler.ratesFor(actor);
      const sel = document.createElement('select');
      sel.className = 'sr3e-move-declare';
      sel.style.cssText = 'font-size:10px;height:18px;padding:0 2px;margin-left:4px;max-width:92px;';
      sel.dataset.tooltip = `How ${actor.name} moves this Combat Turn — once for the whole round (walk ${rates?.walk} m / run ${rates?.run} m; SR3 p.108)`;
      sel.innerHTML = Object.entries(Movement.MOVE_MODES)
        .map(([v, l]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${v === '' ? 'Move…' : l}</option>`).join('');
      for (const evt of ['click', 'dblclick', 'pointerdown']) sel.addEventListener(evt, ev => ev.stopPropagation());
      sel.addEventListener('change', async ev => {
        ev.stopPropagation();
        await actor.update({ 'system.movementMode': sel.value });
      });
      const nameEl = row.querySelector('.combatant-name, .token-name, h4');
      (nameEl ?? row).appendChild(sel);
    });
  }

  /** The Token HUD: a 🏃 button that opens the declaration. Guarded against double insertion. */
  static decorateHUD(hud, el) {
    const actor = hud.object?.actor;
    if (!actor || !actor.isOwner || !SR3EMoveRuler.enabled) return;
    if (!['character', 'npc'].includes(actor.type) || !hud.object?.document?.inCombat) return;
    if (el.querySelector('.sr3e-move-hud')) return;
    const cur = actor.system?.movementMode ?? '';
    const btn = document.createElement('div');
    btn.className = `control-icon sr3e-move-hud${cur ? ' active' : ''}`;
    btn.innerHTML = '<i class="fas fa-person-running"></i>';
    btn.dataset.tooltip = `Movement this Combat Turn: ${Movement.MOVE_MODES[cur] ?? cur}`;
    btn.addEventListener('click', ev => {
      ev.preventDefault(); ev.stopPropagation();
      SR3EMoveRuler.declareDialog(actor).then(() => hud.render?.());
    });
    (el.querySelector('.col.left') ?? el.querySelector('.col.right') ?? el).appendChild(btn);
  }
}

/* ── The ruler ─────────────────────────────────────────────────────────────── */

/**
 * The v14 `TokenRuler` with the segments, grid squares and label coloured by the cumulative distance of the round. A
 * waypoint's `measurement.distance` already includes the token's recorded movement history, so the colour is the round's.
 * Anything not tracked (no combat, feature off, no rates) falls straight through to the core ruler.
 */
class SR3ETokenRuler extends foundry.canvas.placeables.tokens.TokenRuler {
  #rates() { return SR3EMoveRuler.tracked(this.token?.document); }

  /** @override */
  _getSegmentStyle(waypoint) {
    const style = super._getSegmentStyle(waypoint);
    const rates = this.#rates();
    if (!rates || !style?.width) return style;
    return { ...style, color: MoveBudget.colour(toMetres(waypoint.measurement?.distance ?? 0), rates) };
  }

  /** @override */
  _getGridHighlightStyle(waypoint, offset) {
    const style = super._getGridHighlightStyle(waypoint, offset);
    const rates = this.#rates();
    if (!rates || !(style?.alpha > 0)) return style;
    return { ...style, color: MoveBudget.colour(toMetres(waypoint.measurement?.distance ?? 0), rates) };
  }

  /** @override */
  _getWaypointStyle(waypoint) {
    const style = super._getWaypointStyle(waypoint);
    const rates = this.#rates();
    if (!rates || !(style?.radius > 0)) return style;
    return { ...style, color: MoveBudget.colour(toMetres(waypoint.measurement?.distance ?? 0), rates) };
  }

  /** @override */
  _getWaypointLabelContext(waypoint, state) {
    const context = super._getWaypointLabelContext(waypoint, state);
    const rates = this.#rates();
    if (!context || !rates) return context;
    const tail = rates.vehicle ? `Speed ${rates.walk} · max ${rates.run}` : `walk ${rates.walk} · run ${rates.run}`;
    // The label speaks metres whatever the scene's units are (the rates are metres), so convert the totals too.
    const fmt = n => (Math.round(n * 100) / 100).toLocaleString(game.i18n.lang);
    const d = toMetres(waypoint.measurement?.distance ?? 0);
    if (context.cost) {
      context.cost.total = fmt(d);
      if (context.cost.delta !== undefined) context.cost.delta = `${toMetres(waypoint.measurement?.backward?.distance ?? 0) >= 0 ? '+' : ''}${fmt(toMetres(waypoint.measurement?.backward?.distance ?? 0))}`;
      context.cost.units = `m / ${tail}`;
    } else {
      context.distance.total = fmt(d);
      context.units = `m / ${tail}`;
    }
    return context;
  }
}
