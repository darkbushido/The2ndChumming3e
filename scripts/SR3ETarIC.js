/**
 * Tar Baby and Tar Pit IC at the table — Orthodox SR3 (SR3 p.228-230, TODO 372). Rules:
 * `data/orthodox-tar-ic.mjs`. The IC sheet's ⚔ Attack on a tar IC comes here: these do no damage.
 *
 * Cards announce and offer: the program is marked, and the spent IC undeployed, only on a click.
 */
import { actorFrom, actorRef } from './data/actor-ref.mjs';
import { OrthodoxTarIC } from './data/orthodox-tar-ic.mjs';

const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
const json = o => JSON.stringify(o).replace(/'/g, '&#39;');

export class SR3ETarIC {

  /** The GM names the decker and the utility they just used; the two programs then test against each other. */
  static async start(ic) {
    const sys  = ic.system;
    const host = sys.activeHostId ? actorFrom(sys.activeHostId) : null;
    if (!host) return void ui.notifications.warn('No host linked — open the IC sheet and use Set Host.');

    const live = game.actors.filter(a =>
      (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a));
    const onHost  = live.filter(a => a.system.orthodoxRunState?.currentHostId === host.id);
    const deckers = (onHost.length ? onHost : live)
      .filter(a => a.items.some(i => i.type === 'program'));
    if (!deckers.length) return void ui.notifications.warn('No decker with a loaded program to attack.');

    const target = sys.orthodoxTarTarget ?? '';
    const options = decker => decker.items
      .filter(i => i.type === 'program' && (i.system.rating ?? 0) > 0 && !i.system.tarState)
      .map(p => ({ p, why: OrthodoxTarIC.mismatch({ name: p.name, category: p.system.category }, target) }))
      .sort((a, b) => (a.why ? 1 : 0) - (b.why ? 1 : 0))
      .map(({ p, why }) =>
        `<option value="${p.id}">${esc(p.name)} ${p.system.rating}${why ? ` — ⚠ ${why}` : ''}</option>`)
      .join('');

    let picked = null;
    const wirePicker = (_app, html) => {
      const who = html.querySelector('#tar-decker'), what = html.querySelector('#tar-program');
      const fill = () => {
        const a = deckers.find(d => d.id === who.value);
        what.innerHTML = a ? options(a) : '';
      };
      who.addEventListener('change', fill);
      fill();
    };
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${ic.name}: ${sys.orthodoxIcType}` },
      content: `<div style="display:flex;flex-direction:column;gap:8px">
        <p style="margin:0;font-size:12px">Tar IC is reactive: run this when the decker uses a utility of its type
          (${target || 'type not set on the IC sheet'}).</p>
        <label>Decker:
          <select id="tar-decker" style="width:100%">${deckers.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select>
        </label>
        <label>Utility used:
          <select id="tar-program" style="width:100%"></select>
        </label>
      </div>`,
      render: (_event, dialog) => wirePicker(dialog, dialog.element),
      buttons: [
        {
          label: 'Test', action: 'ok', default: true,
          callback: (_e, _b, dlg) => {
            picked = {
              deckerId:  dlg.element.querySelector('#tar-decker')?.value,
              programId: dlg.element.querySelector('#tar-program')?.value,
            };
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!picked) return;

    const decker  = deckers.find(d => d.id === picked.deckerId);
    const program = decker?.items.get(picked.programId);
    if (!program) return void ui.notifications.warn('That decker has no utility with a rating to attack.');

    const sides = OrthodoxTarIC.opposed(sys.rating, program.system.rating);
    const ctx = {
      icActorId: actorRef(ic), deckerActorId: actorRef(decker),
      icName: ic.name, deckerName: decker.name, icType: sys.orthodoxIcType,
      icRating: sides.icDice, programId: program.id, programName: program.name,
    };
    await game.sr3e.SR3EActor.rollOpposedPair('ortho-tar', ctx,
      { actor: ic, pool: sides.icDice, tn: sides.icTN, label: `🕸 ${ic.name} grabs at ${program.name}` },
      { actor: decker, pool: sides.utilDice, tn: sides.utilTN, label: `💾 ${program.name} holds`, name: program.name });
  }

  /** Both programs have rolled. */
  static async onOpposed(ctx, icDice, utilDice) {
    const count = d => (d ?? []).filter(x => x.success).length;
    const icHits = count(icDice), utilHits = count(utilDice);
    const score = `${esc(ctx.icName)} <strong>${icHits}</strong> · ${esc(ctx.programName)} <strong>${utilHits}</strong>`;

    if (!OrthodoxTarIC.icWins(icHits, utilHits)) {
      await ChatMessage.create({
        content: `<div class="sr-roll-card"><div class="sr-roll-header">🕸 ${esc(ctx.icType)} — ${esc(ctx.programName)} holds</div>
          <div class="sr-roll-meta">${score}</div></div>`,
      });
      // Whether the decker notices is a SECRET test (SR3 p.209), so only the GM is told what to roll.
      const sensor = actorFrom(ctx.deckerActorId)?.system?.orthodoxDeck?.sensor ?? 0;
      await ChatMessage.create({
        whisper: ChatMessage.getWhisperRecipients('GM').map(u => u.id),
        content: `<div class="sr-roll-card"><div class="sr-roll-meta">Secret Sensor Test for ${esc(ctx.deckerName)}
          (Sensor ${sensor}) vs TN ${ctx.icRating}: 1 success — IC triggered; 2 — its type; 3+ — its Rating and
          location (SR3 p.228, p.209).</div></div>`,
      });
      return;
    }

    const pit = OrthodoxTarIC.kind(ctx.icType) === 'pit';
    const deck = actorFrom(ctx.deckerActorId)?.system?.orthodoxDeck ?? {};
    const test = OrthodoxTarIC.pitTest(ctx.icRating, deck.mccp, game.sr3e.SR3EActor.hardeningOf(actorFrom(ctx.deckerActorId)));
    await ChatMessage.create({
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">🕸 ${esc(ctx.icType)} — ${esc(ctx.programName)} crashes</div>
        <div class="sr-roll-meta">${score}</div>
        ${pit
          ? `<div class="sr-staging-result" style="color:var(--sr-red)">The tar pit now tries to corrupt every copy on the deck:
               ${test.dice}d6 vs MPCP + Hardening (${test.tn}).</div>
             <div class="sr-soak-action"><button class="sr-tar-pit-btn"
               data-payload='${json({ ...ctx, ...test })}'>🎲 Tar Pit Test (GM)</button></div>`
          : `<div class="sr-staging-result">${esc(ctx.deckerName)} must load a fresh copy with Swap Memory. No Security Tally.</div>
             ${SR3ETarIC._markButton(ctx, 'crashed')}`}
        ${SR3ETarIC._spentButton(ctx)}
      </div>`,
    });
  }

  /** The GM's click on the Tar Pit Test. */
  static async rollPit(btn) {
    const ctx = JSON.parse(btn.dataset.payload);
    const ic  = actorFrom(ctx.icActorId);
    if (!ic) return void ui.notifications.warn('Tar Pit Test: the IC is gone.');
    await game.sr3e.SR3EActor.rollThen(ic, ctx.dice, ctx.tn,
      { label: `🕸 ${ctx.icName} — Tar Pit Test`, followUp: { kind: 'tarPit', ctx } });
  }

  static async pitTested(ctx, res) {
    const corrupt = OrthodoxTarIC.pitCorrupts(res.successes);
    await ChatMessage.create({
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">🕸 Tar Pit Test — ${res.successes} success${res.successes === 1 ? '' : 'es'}</div>
        <div class="sr-staging-result" style="color:var(--sr-${corrupt ? 'red' : 'green'})">${corrupt
          ? `Every copy of ${esc(ctx.programName)} on the deck is corrupted. ${esc(ctx.deckerName)} cannot get it back
             until they jack out and reload it from outside the deck (SR3 p.229-230).`
          : `The viral code is defeated: ${esc(ctx.programName)} only crashed, and Swap Memory reloads it (SR3 p.229-230).`}</div>
        ${SR3ETarIC._markButton(ctx, corrupt ? 'corrupted' : 'crashed')}
      </div>`,
    });
  }

  static _markButton(ctx, state) {
    const payload = json({ actorId: ctx.deckerActorId, programId: ctx.programId, state });
    return `<div class="sr-soak-action"><button class="sr-tar-mark-btn" data-payload='${payload}'>
      💾 Mark ${esc(ctx.programName)} ${state}</button></div>`;
  }

  static _spentButton(ctx) {
    return `<div class="sr-soak-action"><button class="sr-tar-spent-btn"
      data-payload='${json({ icActorId: ctx.icActorId })}'>🗑 The tar IC crashed too — undeploy it (GM)</button></div>`;
  }

  /** The decker's click: the program shows as crashed or corrupted until they Reload it. */
  static async mark({ actorId, programId, state }) {
    const actor = actorFrom(actorId);
    if (!actor) return;
    const programs = actor.items.filter(i => i.type === 'program');
    const ids = OrthodoxTarIC.affected(programs, programId, state);
    if (!ids.length) return void ui.notifications.warn('That program is no longer on the deck.');
    await actor.updateEmbeddedDocuments('Item', ids.map(_id => ({ _id, 'system.tarState': state })));
  }

  /** A tar IC that wins crashes itself along with the utility (SR3 p.228). */
  static async undeploy({ icActorId }) {
    await actorFrom(icActorId)?.update({ 'system.deployed': false });
  }
}
