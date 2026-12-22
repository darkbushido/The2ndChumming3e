/**
 * Contesting control of a spirit · SR3 p.189 "Controlling" (TODO 425). The rules are `data/spirit-control.mjs`; this is the dialog,
 * the opposed roll and the card. ⚠ Offer, never apply: the Drain Resistance Tests are buttons, and control only changes hands when
 * someone clicks the card's button. Nothing is refused — a challenger of the wrong tradition is told so and the roll goes ahead.
 */
import { SpiritControl } from './data/spirit-control.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';

const SYS = 'The2ndChumming3e';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const flag = (actor, key) => actor?.getFlag?.(SYS, key) ?? actor?.flags?.sr3e?.[key];
const attr = (actor, k) => actor?.system?.attributes?.[k]?.value ?? actor?.system?.attributes?.[k]?.base ?? 0;
const conjuring = actor => game.sr3e.SR3ESpiritSummoning._getConjuringRating(actor);

export class SR3EControl {
  /** The contest, started from the challenger's Magic tab. */
  static async open(challenger) {
    if ((challenger.system.attributes?.magic?.base ?? 0) <= 0) { ui.notifications.warn(`${challenger.name} is not Awakened.`); return null; }
    const spirits = game.actors.filter(a => game.sr3e.isLiveActor(a) && flag(a, 'isSpirit') && flag(a, 'insectForm') !== 'flesh');
    if (!spirits.length) { ui.notifications.warn('No spirits to control.'); return null; }
    let spiritId = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${challenger.name} — Control a spirit` },
      content: `<p style="font-size:12px;color:var(--sr-muted)">An Exclusive Complex Action (SR3 p.189). Both magicians roll Conjuring against the spirit's Force; its controller adds Charisma.</p>
        <select id="ctl-spirit" style="width:100%">${spirits.map(s => `<option value="${s.id}">${esc(s.name)} [F${flag(s, 'force') ?? '?'}]</option>`).join('')}</select>`,
      buttons: [
        { label: 'Contest', action: 'go', default: true, callback: (_e, _b, d) => { spiritId = d.element.querySelector('#ctl-spirit')?.value; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    const spirit = spiritId ? actorFrom(spiritId) : null;
    if (!spirit) return null;
    return SR3EControl.contest(challenger, spirit);
  }

  static async contest(challenger, spirit) {
    const S = game.sr3e.SR3ESpiritSummoning;
    const force = Number(flag(spirit, 'force')) || 1;
    const type = flag(spirit, 'spiritCategory') === 'element' ? 'element' : flag(spirit, 'spiritType') === 'elemental' ? 'elemental' : 'nature';
    const controller = actorFrom(flag(spirit, 'conjurerRef') ?? flag(spirit, 'conjurerId'));
    if (!controller) {
      ui.notifications.warn(`${spirit.name} has no controller — it is uncontrolled. An uncontrolled elemental is taken by a banishing-style test (SR3 p.189, TODO 421).`);
      return null;
    }
    if (controller.id === challenger.id) { ui.notifications.warn(`${challenger.name} already controls ${spirit.name}.`); return null; }
    const mayNote = SpiritControl.mayControl(type, challenger.system?.magicTradition, challenger.system, flag(spirit, 'spiritTypeKey') ?? '');
    if (!mayNote.ok) ui.notifications.warn(`${challenger.name}: ${mayNote.why} — rolled anyway.`);

    const test = { kind: 'conjuring', spirit: { typeKey: flag(spirit, 'spiritTypeKey') ?? '', label: S.TYPES?.[flag(spirit, 'spiritTypeKey')]?.label ?? spirit.name } };
    // Spirit foci (or a power focus) add dice on either side (p.189-190). The controller's are asked here only when this user owns them.
    const atkFocus = await game.sr3e.SR3EFoci.promptDice(challenger, { test });
    const defFocus = controller.isOwner ? await game.sr3e.SR3EFoci.promptDice(controller, { test }) : { dice: 0, parts: [] };
    const atkPool = SpiritControl.pool({ conjuring: conjuring(challenger), focusDice: atkFocus.dice });
    const defPool = SpiritControl.pool({ conjuring: conjuring(controller), charisma: attr(controller, 'charisma'), focusDice: defFocus.dice, isController: true });
    const tn = SpiritControl.tn(force);

    const ctx = {
      challengerRef: actorRef(challenger), controllerRef: actorRef(controller), spiritRef: actorRef(spirit),
      force, type, spiritKey: flag(spirit, 'spiritTypeKey') ?? '', spiritLabel: test.spirit.label,
    };
    await game.sr3e.SR3EActor.rollOpposedPair('spirit-control', ctx,
      { actor: challenger, pool: Math.max(1, atkPool), tn, label: `🌀 ${challenger.name} — control ${spirit.name} [F${force}]${atkFocus.parts.length ? ` — ${atkFocus.parts.join(', ')}` : ''}` },
      { actor: controller, pool: Math.max(1, defPool), tn, label: `🌀 ${controller.name} — keeps ${spirit.name} (Conjuring + Charisma)${defFocus.parts.length ? ` — ${defFocus.parts.join(', ')}` : ''}` });
  }

  /** The opposed result: successes each side, the book's outcome, and the buttons it offers (never applied). */
  static async resolved(ctx, atkDice, defDice) {
    const A = game.sr3e.SR3EActor;
    const challenger = actorFrom(ctx.challengerRef), controller = actorFrom(ctx.controllerRef), spirit = actorFrom(ctx.spiritRef);
    const hits = { challenger: A.diceResult(atkDice).successes, controller: A.diceResult(defDice).successes };
    const r = SpiritControl.resolve(hits, ctx.type);
    const names = { challenger: challenger?.name ?? 'The challenger', controller: controller?.name ?? 'the controller', spirit: spirit?.name ?? ctx.spiritLabel };
    const drainBtn = who => {
      if (!who) return '';
      const level = game.sr3e.SR3ESpiritSummoning._conjuringDrainLevel(ctx.force, attr(who, 'charisma'));
      const magic = game.sr3e.SR3EActor.skillMagic ? game.sr3e.SR3EActor.skillMagic(who.system.attributes) : attr(who, 'magic');
      const payload = JSON.stringify({
        actorId: actorRef(who), drainTNOverride: ctx.force, drainLevel: level, drainIsPhysical: ctx.force > magic,
        resistAttr: 'charisma', resistName: 'Charisma', centeringDrain: 0, bonusDice: 0,
        drainNote: 'As if summoning the spirit (SR3 p.189). GM: totem modifiers / spirit foci dice as applicable.',
        spellName: `Control ${names.spirit} [F${ctx.force}]`, spiritKey: ctx.spiritKey, spiritLabel: ctx.spiritLabel,
      }).replace(/'/g, '&#39;');
      return `<div class="sr-soak-action"><button class="sr-drain-btn" data-payload='${payload}'>⚡ ${esc(who.name)}: Resist Drain (${ctx.force}${level})</button></div>`;
    };
    const take = r.kind === 'taken'
      ? `<div class="sr-soak-action"><button type="button" class="sr-control-take-btn" data-payload='${JSON.stringify({
        challengerRef: ctx.challengerRef, controllerRef: ctx.controllerRef, spiritRef: ctx.spiritRef, services: r.services }).replace(/'/g, '&#39;')}'>🌀 Hand ${esc(names.spirit)} to ${esc(names.challenger)} (${r.services} service${r.services === 1 ? '' : 's'})</button></div>`
      : '';
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: challenger }),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🌀 Control of ${esc(names.spirit)} [F${ctx.force}]</div>
        <div class="sr-roll-meta">${esc(names.challenger)}: ${hits.challenger} success${hits.challenger === 1 ? '' : 'es'} · ${esc(names.controller)}: ${hits.controller} (TN ${SpiritControl.tn(ctx.force)})</div>
        <div class="sr-roll-result">${esc(SpiritControl.note(r, names))}</div>
        ${r.challengerDrain ? drainBtn(challenger) : ''}${r.controllerDrain ? drainBtn(controller) : ''}${take}</div>`,
    });
  }

  /** The card's button: the spirit's controller and services change on its flags (GM-routed). */
  static async takeControl({ challengerRef, spiritRef, services }) {
    const challenger = actorFrom(challengerRef), spirit = actorFrom(spiritRef);
    if (!challenger || !spirit) return ui.notifications.warn('Control: the spirit or its new master is gone.');
    await game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: spirit.uuid, changes: {
      [`flags.${SYS}.conjurerId`]: challenger.id, [`flags.${SYS}.conjurerRef`]: actorRef(challenger), [`flags.${SYS}.services`]: services } });
    ui.notifications.info(`${spirit.name} now serves ${challenger.name} (${services} service${services === 1 ? '' : 's'}).`);
  }
}
