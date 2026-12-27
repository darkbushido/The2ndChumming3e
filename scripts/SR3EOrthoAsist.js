/**
 * The Orthodox decker's jack-out test once black IC has hit · SR3 p.230, with the ICCM filter's −2 (Matrix p.21). TODO 441.
 * Rules in data/orthodox-asist.mjs. Offers only: nothing logs the decker off, and the IC's last attack is the GM's to roll.
 */
import { actorFrom } from './data/actor-ref.mjs';
import { OrthodoxAsist } from './data/orthodox-asist.mjs';
import { HackingPool } from './data/hacking-pool.mjs';

const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
const json = o => JSON.stringify(o).replace(/'/g, '&#39;');

export class SR3EOrthoAsist {
  /** The RAS override's TN change for this actor and kind of test (Matrix p.19); 0 outside an Orthodox VR run. */
  static ras(actor, kind = 'physical') {
    let ruleset = 'defragged';
    try { ruleset = game.settings.get('The2ndChumming3e', 'matrixRuleset'); } catch { /* not registered yet */ }
    return OrthodoxAsist.ras({ ruleset, mode: actor?.system?.matrixUserMode, noRas: actor?.system?.orthodoxDeck?.noRas === true, kind });
  }

  /** The button a black IC card carries. */
  static jackOutButton(deckerActorId, icRating, deckerName) {
    return `<div class="sr-soak-action"><button class="sr-ortho-jackout-btn" data-payload='${json({ deckerActorId, icRating })}'>⏏ ${esc(deckerName)}: Jack out (Willpower Test)</button></div>`;
  }

  static async jackOut(pl) {
    const decker = actorFrom(pl.deckerActorId);
    if (!decker) return void ui.notifications.warn('That decker is gone.');
    const A = game.sr3e.SR3EActor;
    const will = decker.system.attributes?.willpower?.value ?? 0;
    const down = (decker.system.orthodoxMatrixCM?.value ?? 0) >= 10;
    const iccm = OrthodoxAsist.flagsOf(decker).iccm;
    const own = A.woundTN(decker) + A.standingTN(decker) + SR3EOrthoAsist.ras(decker, 'mental').mod;
    const poolMax = HackingPool.cap(decker.system.derived?.availableHackingPool ?? 0, will);
    const figure = el => OrthodoxAsist.jackOutTN({ rating: parseInt(el.querySelector('#oj-rating').value) || 0,
      iconDown: el.querySelector('#oj-down').checked, iccm: el.querySelector('#oj-iccm').checked, extra: own }).tn;
    let got = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `⏏ Jack out — ${decker.name}` },
      content: `<div style="display:flex;flex-direction:column;gap:6px">
        <p style="margin:0;font-size:12px">A Complex Action. On a success the black IC still gets one more attack before the connection drops (SR3 p.230).</p>
        <label>IC Rating: <input type="number" id="oj-rating" value="${pl.icRating ?? 0}" min="0" max="30" style="width:52px"></label>
        <label><input type="checkbox" id="oj-down"${down ? ' checked' : ''}> Icon is down: IC Rating +2 (SR3 p.230)</label>
        <label><input type="checkbox" id="oj-iccm"${iccm ? ' checked' : ''}> ICCM biofeedback filter: −2 (Matrix p.21)</label>
        <label>Willpower dice: <input type="number" id="oj-dice" value="${will}" min="0" max="30" style="width:52px"></label>
        <label>Hacking Pool (0–${poolMax}): <input type="number" id="oj-hp" value="0" min="0" max="${poolMax}" style="width:52px"></label>
        <label>Target Number${own ? ` (includes +${own} wounds, standing and interface modifiers)` : ''}: <input type="number" id="oj-tn" value="2" min="2" max="40" style="width:52px"></label>
      </div>`,
      render: (_event, dialog) => {
        const el = dialog.element;
        const sync = () => { el.querySelector('#oj-tn').value = figure(el); };
        for (const id of ['#oj-rating', '#oj-down', '#oj-iccm']) el.querySelector(id).addEventListener('input', sync);
        sync();
      },
      buttons: [
        { label: '🎲 Roll', action: 'roll', default: true, callback: (_e, _b, d) => {
          const q = s => d.element.querySelector(s);
          got = { dice: parseInt(q('#oj-dice').value) || 0, tn: Math.max(2, parseInt(q('#oj-tn').value) || 2),
            hp: parseInt(q('#oj-hp').value) || 0, rating: parseInt(q('#oj-rating').value) || 0 };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!got) return;
    game.sr3e.SR3EActionLedger?.begin(decker);
    await game.sr3e.SR3EActionLedger?.charge(decker, 'matrixAction', 'Jack out');
    const hpWant = HackingPool.cap(got.hp, got.dice);
    const hp = hpWant > 0 ? await decker.spendHackingPool(hpWant) : 0;
    await A.rollThen(decker, got.dice + hp, got.tn, {
      label: `⏏ ${decker.name} — jack out (Willpower, TN ${got.tn})`,
      followUp: { kind: 'orthoJackOut', ctx: { deckerActorId: pl.deckerActorId, icRating: got.rating, name: decker.name, tn: got.tn } },
    });
  }

  /** FOLLOW_UPS.orthoJackOut — after the last 💥. */
  static async onJackOut(ctx, res) {
    const ok = (res?.successes ?? 0) > 0;
    await ChatMessage.create({
      speaker: { alias: 'Cybercombat' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">⏏ ${esc(ctx.name)} — jack out</div>
        <div class="sr-staging-result" style="color:var(--sr-${ok ? 'green' : 'red'})">${ok
          ? `✓ ${res.successes} success${res.successes === 1 ? '' : 'es'} against TN ${ctx.tn}: may jack out. The black IC gets one more attack first (SR3 p.230), then Log Off and take dump shock.`
          : `✗ No successes against TN ${ctx.tn}: still connected.`}</div>
        ${ok ? '' : SR3EOrthoAsist.jackOutButton(ctx.deckerActorId, ctx.icRating, ctx.name)}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }
}
