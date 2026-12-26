/**
 * The HOST side of the Orthodox Matrix (Matrix sourcebook) · TODO 441. Rules live in `data/orthodox-shutdown.mjs`;
 * this file is the Foundry side: dialogs, GM-only cards, flags. Nothing here touches Matrix Defragged.
 *
 * Offer, never apply: every turn is ended by a GM click, and a decker is dumped only by the GM's button.
 */
import { OrthodoxShutdown as SD } from './data/orthodox-shutdown.mjs';
import { OrthodoxPaydata as PD, BASE_VALUE } from './data/orthodox-paydata.mjs';
import { OrthodoxCybercombat } from './data/orthodox-cybercombat.mjs';
import { OrthodoxMode } from './data/orthodox-mode.mjs';
import { actorFrom, actorRef, holders } from './data/actor-ref.mjs';

const SYSTEM = 'The2ndChumming3e';
const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
const json = o => JSON.stringify(o).replace(/'/g, '&#39;');
const ruleset = () => { try { return game.settings.get(SYSTEM, 'matrixRuleset'); } catch { return 'defragged'; } };

const card = (title, body, colour = 'var(--sr-red)') => `
  <div class="sr-roll-card">
    <div class="sr-roll-header" style="color:${colour}">${title}</div>
    ${body}
  </div>`;
const button = (cls, pl, label) => `<div class="sr-soak-action"><button type="button" class="${cls}" data-payload='${json(pl)}'>${label}</button></div>`;
const meta = text => `<div class="sr-roll-meta">${text}</div>`;

export class SR3EOrthoHost {

  static state(host) {
    return host?.getFlag?.(SYSTEM, 'shutdown') ?? null;
  }

  /** The characters and NPCs logged on to this host: world actors and the scene's unlinked tokens. */
  static deckersOn(host) {
    const world = game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e?.isLiveActor(a));
    return holders(world, canvas?.scene?.tokens ?? [])
      .filter(a => (a.type === 'character' || a.type === 'npc') && actorFrom(a.system?.orthodoxRunState?.currentHostId) === host);
  }

  static async whisper(content) {
    await game.sr3e.SR3EQuery.whisperGM({ content });
  }

  /** Players who own a decker (and the GMs) — the people "within the system". */
  static async tellUsers(deckers, content) {
    const whisper = game.users.filter(u => u.isGM || deckers.some(d => d.testUserPermission(u, 'OWNER'))).map(u => u.id);
    await ChatMessage.create({ content, whisper });
  }

  // ── Shutdown · Matrix p.112 ──────────────────────────────────────────────────

  static async openShutdownDialog(host) {
    if (!game.user.isGM || !host) return;
    if (SR3EOrthoHost.state(host) && !SR3EOrthoHost.state(host).down) {
      return void ui.notifications.warn(`${host.name} is already shutting down.`);
    }
    const sv = host.system.orthodoxSecurityValue ?? 0;
    if (!sv) ui.notifications.warn('This host has no Security Value set — one die is rolled.');
    const roll = SD.rollTotal(sv);
    const warn = SD.rollWarning();
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Shut down ${host.name}` },
      content: `
        <p style="margin:0 0 6px;font-size:12px">Matrix p.112. Rolled ${roll.dice}D6 (Security Value ${sv} ÷ 2): ${roll.rolls.join(' + ')} = <strong>${roll.total}</strong> Combat Turns;
        the final warning (1D6 ÷ 2) comes with <strong>${warn}</strong> left. Both are yours to change.</p>
        <label style="display:flex;gap:8px;align-items:center;font-size:12px;margin:4px 0">Combat Turns <input type="number" id="sd-total" value="${roll.total}" min="1" style="width:70px"></label>
        <label style="display:flex;gap:8px;align-items:center;font-size:12px;margin:4px 0">Final warning with <input type="number" id="sd-warn" value="${warn}" min="0" style="width:70px"> turns left</label>`,
      buttons: [
        { label: 'Start shutdown', action: 'start', default: true,
          callback: (_e, _b, dialog) => {
            out = { total: dialog.element.querySelector('#sd-total')?.value, warnAt: dialog.element.querySelector('#sd-warn')?.value };
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out) return;
    const state = SD.start(out);
    await host.setFlag(SYSTEM, 'shutdown', state);
    await host.update({ 'system.orthodoxAlertLevel': 'shutdown' });
    await SR3EOrthoHost.statusCard(host, state, state.warned ? 'The final warning is already due.' : 'Sequence started. Secret Sensor Tests at the end of each Combat Turn.');
    if (state.warned) await SR3EOrthoHost.warningCard(host, state);
  }

  static turnButton(host, state) {
    return button('sr-shutdown-turn-btn', { hostId: actorRef(host), turn: state.elapsed }, '⏭ End of a Combat Turn');
  }

  static async statusCard(host, state, note, extra = '') {
    await SR3EOrthoHost.whisper(card(`⏻ ${esc(host.name)} — shutting down`,
      `${meta(`Turns left: <strong>${SD.remaining(state)}</strong> of ${state.total}. Final warning with ${state.warnAt} left.`)}
       ${note ? meta(note) : ''}${extra}
       ${state.down ? '' : SR3EOrthoHost.turnButton(host, state)}`));
  }

  static async warningCard(host, state) {
    const deckers = SR3EOrthoHost.deckersOn(host);
    await SR3EOrthoHost.tellUsers(deckers, card(`⚠ ${esc(host.name)} — shutdown in progress`,
      meta(`A shutdown sequence is running. <strong>${SD.remaining(state)}</strong> Combat Turn${SD.remaining(state) === 1 ? '' : 's'} remain before the host goes down (Matrix p.112).`)));
  }

  /** The GM's click: one Combat Turn has ended. `pl.turn` is the turn the button was drawn for, so a stale card does nothing. */
  static async advance(pl) {
    const host = actorFrom(pl.hostId);
    const before = SR3EOrthoHost.state(host);
    if (!host || !before || before.down) return void ui.notifications.warn('No shutdown is running on that host.');
    if (pl.turn !== before.elapsed) return void ui.notifications.warn('That Combat Turn has already been ended; use the newest card or the host sheet.');
    const step = SD.endTurn(before);
    let state = step.state;
    const deckers = SR3EOrthoHost.deckersOn(host);

    if (step.event === 'tests') {
      const lines = [], found = [];
      for (const decker of deckers) {
        const ref = actorRef(decker);
        if (!SD.unaware(state, [ref]).length) continue;
        const dice = decker.system?.orthodoxDeck?.sensor ?? 0;
        const tn = SD.testTN(step.remaining, OrthodoxCybercombat.cmPenalty(decker.system?.orthodoxMatrixCM?.value ?? 0));
        const res = SD.sensorTest(dice, tn);
        lines.push(meta(`${esc(decker.name)}: Sensor ${dice} dice vs ${tn} → ${res.dice.join(', ') || 'none'} — <strong>${res.successes ? 'notices the shutdown' : 'notices nothing'}</strong>`
          + (dice ? '' : ' (no Sensor rating on the deck)')));
        if (res.successes) {
          found.push(ref);
          lines.push(button('sr-shutdown-tell-btn', { hostId: actorRef(host), actorId: ref }, `📣 Tell ${esc(decker.name)}`));
        }
      }
      state = SD.addAware(state, found);
      await host.setFlag(SYSTEM, 'shutdown', state);
      await SR3EOrthoHost.statusCard(host, state, deckers.length ? 'Secret Sensor Tests (GM only).' : 'No decker is logged on to this host.', lines.join(''));
      return;
    }

    await host.setFlag(SYSTEM, 'shutdown', state);
    if (step.event === 'warning') {
      await SR3EOrthoHost.statusCard(host, state, 'Final warning: every user has been told.');
      await SR3EOrthoHost.warningCard(host, state);
    } else if (step.event === 'down') {
      await SR3EOrthoHost.downCard(host, deckers);
    } else {
      await SR3EOrthoHost.statusCard(host, state, '');
    }
  }

  static async downCard(host, deckers) {
    const ref = actorRef(host);
    const rows = deckers.map(d => button('sr-shutdown-dump-btn', { hostId: ref, actorId: actorRef(d) }, `⚡ Dump ${esc(d.name)} (log off, dump shock)`)).join('');
    await SR3EOrthoHost.whisper(card(`⏻ ${esc(host.name)} has shut down`,
      `${meta('Matrix p.112: everyone still online is dumped and takes dump shock (SR3 p.227). Programs running when the host goes down crash; ongoing and monitored operations end.')}
       ${rows || meta('No decker is logged on to this host.')}`));
  }

  /** The GM's click: this decker is dumped. The card with their resistance roll, then the log off. */
  static async dump(pl) {
    const host = actorFrom(pl.hostId);
    const decker = actorFrom(pl.actorId);
    if (!decker) return void ui.notifications.warn('That decker is gone.');
    await decker._postOrthoDumpshock(host?.system?.orthodoxSecurityCode ?? 'Green', host?.system?.orthodoxSecurityValue ?? 6);
    await decker.update({ ...OrthodoxMode.logOffUpdate(), 'flags.The2ndChumming3e.-=traced': null, 'flags.The2ndChumming3e.-=scoutDice': null });
  }

  /** The GM's click: a decker who passed the Sensor Test is told, without the number of turns. */
  static async tell(pl) {
    const host = actorFrom(pl.hostId);
    const decker = actorFrom(pl.actorId);
    if (!decker) return void ui.notifications.warn('That decker is gone.');
    await SR3EOrthoHost.tellUsers([decker], card(`📡 ${esc(decker.name)} notices something`,
      meta(`${esc(host?.name ?? 'The host')} is in shutdown mode. You do not know when it will go down.`), 'var(--sr-amber)'));
  }

  static async cancelShutdown(host) {
    if (!game.user.isGM || !SR3EOrthoHost.state(host)) return;
    await host.unsetFlag(SYSTEM, 'shutdown');
    ui.notifications.info(`${host.name}: shutdown cleared. Its alert level is unchanged.`);
  }

  /** The block on the Orthodox host sheet. */
  static shutdownPanel(host) {
    const state = SR3EOrthoHost.state(host);
    const btn = (action, label) => `<button type="button" data-action="${action}" style="padding:3px 10px;font-size:12px;cursor:pointer;width:auto">${label}</button>`;
    const body = !state
      ? `<p style="font-size:11px;color:var(--sr-dim);margin:0 0 6px">When a tally reaches the shutdown threshold (Matrix p.112). The GM ends each Combat Turn.</p>${btn('shutdownStart', '⏻ Start shutdown…')}`
      : state.down
        ? `<p style="font-size:12px;color:var(--sr-red);margin:0 0 6px">The host has shut down.</p>${btn('shutdownCancel', 'Clear')}`
        : `<p style="font-size:12px;color:var(--sr-red);margin:0 0 6px">Turns left: <strong>${SD.remaining(state)}</strong> of ${state.total} (warning at ${state.warnAt}${state.warned ? ', given' : ''}).</p>
           <div style="display:flex;gap:6px">${btn('shutdownTurn', '⏭ End of a Combat Turn')}${btn('shutdownCancel', '✕ Cancel shutdown')}</div>`;
    return `<div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--sr-border);">
      <h3 style="font-size:12px;color:var(--sr-accent);margin:0 0 6px;text-transform:uppercase;letter-spacing:.06em;">Host Shutdown</h3>
      ${body}</div>`;
  }

  // ── Random paydata · Matrix p.50 ─────────────────────────────────────────────

  static paydataTable(pay) {
    if (!pay.files.length) return '<p style="font-size:12px">No Paydata Points on this host.</p>';
    const rows = pay.files.map((f, i) => `<tr><td>${i + 1}</td><td>${f.mp} Mp</td><td>${esc(f.defense.text)}${f.defense.gap ? ' *' : ''}</td></tr>`).join('');
    const mp = pay.files.reduce((a, f) => a + f.mp, 0);
    return `<table style="width:100%;font-size:12px;text-align:left"><thead><tr><th>Point</th><th>File</th><th>Defence</th></tr></thead><tbody>${rows}</tbody></table>
      <p style="margin:4px 0;font-size:12px"><strong>${pay.files.length}</strong> Paydata Points, ${mp} Mp; base street price ${(pay.files.length * BASE_VALUE).toLocaleString('en-US')}¥ (fenced as loot, SR3 p.237).</p>
      ${pay.files.some(f => f.defense.gap) ? '<p style="margin:4px 0;font-size:11px">* The printed Blue row has nothing for a 4; read here as scramble IC.</p>' : ''}`;
  }

  /** The GM's window: roll, look, keep on the host, and work out what unsold points are still worth. */
  static async openPaydata(host) {
    if (!game.user.isGM || !host) return;
    const code = host.system.orthodoxSecurityCode ?? 'Green';
    if (PD.tableCode(code) !== code) ui.notifications.warn(`The paydata table has no ${code} row — rolled as ${PD.tableCode(code)}.`);
    let pay = host.getFlag(SYSTEM, 'paydata') ?? PD.generate(code);
    for (;;) {
      let again = false, keep = false;
      await foundry.applications.api.DialogV2.wait({
        window: { title: `${host.name}: paydata` },
        position: { width: 440 },
        content: `<p style="margin:0 0 6px;font-size:11px">Matrix p.50, ${esc(pay.code)} host. The defences' ratings are yours; nothing is added to the host's IC.</p>
          <div style="max-height:320px;overflow-y:auto">${SR3EOrthoHost.paydataTable(pay)}</div>
          <fieldset style="margin-top:6px"><legend style="font-size:12px">A decker's unsold stock</legend>
            <label style="font-size:12px">Points held <input type="number" id="pd-held" value="${pay.files.length}" min="0" style="width:60px"></label>
            <label style="font-size:12px;margin-left:8px">Days unsold <input type="number" id="pd-days" value="0" min="0" style="width:60px"></label>
            <p id="pd-left" style="margin:4px 0 0;font-size:12px"></p>
            <p style="margin:2px 0 0;font-size:11px">1 point lost per day; not for files you invented for the adventure.</p>
          </fieldset>`,
        buttons: [
          { label: 'Keep on this host', action: 'keep', default: true, callback: () => { keep = true; } },
          { label: '🎲 Re-roll', action: 'reroll', callback: () => { again = true; } },
          { label: 'Close', action: 'close' },
        ],
        render: (_event, dialog) => SR3EOrthoHost.wirePaydata(dialog.element),
      });
      if (again) { pay = PD.generate(code); continue; }
      if (keep) await host.setFlag(SYSTEM, 'paydata', pay);
      return;
    }
  }

  static wirePaydata(el) {
    const held = el.querySelector('#pd-held'), days = el.querySelector('#pd-days'), out = el.querySelector('#pd-left');
    const update = () => {
      const left = PD.unsold(held.value, days.value);
      out.textContent = `Still worth selling: ${left.points} points, ${left.value.toLocaleString('en-US')}¥ base.`;
    };
    for (const input of [held, days]) {
      input.addEventListener('input', update);
      input.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
    }
    update();
  }

  static paydataPanel(host) {
    const pay = host.getFlag?.(SYSTEM, 'paydata');
    return `<div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--sr-border);">
      <h3 style="font-size:12px;color:var(--sr-accent);margin:0 0 6px;text-transform:uppercase;letter-spacing:.06em;">Paydata</h3>
      <p style="font-size:11px;color:var(--sr-dim);margin:0 0 6px">${pay ? `${pay.files.length} Paydata Points kept (${esc(pay.code)}).` : 'Random paydata, Matrix p.50.'}</p>
      <button type="button" data-action="openPaydata" style="padding:3px 10px;font-size:12px;cursor:pointer;width:auto">💰 Paydata…</button>
    </div>`;
  }

  /** A new combat round while a host shuts down reminds the GM; the button carries the turn, so two cards cannot count twice. */
  static registerHooks() {
    Hooks.on('updateCombat', async (combat, changes) => {
      if (!('round' in changes) || game.users.activeGM?.id !== game.user.id || ruleset() !== 'orthodox') return;
      if ((changes.round ?? 0) < 2) return;
      for (const host of game.actors.filter(a => a.type === 'host' && game.sr3e?.isLiveActor(a))) {
        const state = SR3EOrthoHost.state(host);
        if (state && !state.down) await SR3EOrthoHost.statusCard(host, state, `Combat round ${combat.round} begins: end the Combat Turn that just finished.`);
      }
    });
  }
}
