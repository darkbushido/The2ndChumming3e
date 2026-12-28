/**
 * Astral projection and nature-spirit domains, the Foundry side · SR3 pp.172-174, 184, 186. TODO 371.
 * The rules are pure: `data/astral-projection.mjs` and `data/spirit-domains.mjs`.
 */
import { actorFrom, actorRef } from './data/actor-ref.mjs';
import { AstralProjection } from './data/astral-projection.mjs';
import { DayNight } from './data/day-night.mjs';
import { Calendar } from './data/calendar.mjs';
import { SpiritDomains } from './data/spirit-domains.mjs';
import { RiggerProjection } from './data/rigger-projection.mjs';
import { VehicleSpell } from './data/vehicle-spell.mjs';

const SYS = 'The2ndChumming3e';

/** A spirit flag, legacy `flags.sr3e` namespace included (see `SR3ESpiritSummoning._spiritFlag`). */
const flag = (actor, key) => actor?.getFlag?.(SYS, key) ?? actor?.flags?.sr3e?.[key];

const say = (actor, title, body) => ChatMessage.create({
  speaker: ChatMessage.getSpeaker({ actor }),
  content: `<div class="sr-roll-card"><div class="sr-roll-header">${title}</div><div class="sr-roll-result">${body}</div></div>`,
});

const essenceOf = (actor) => actor.system.attributes?.essence?.value ?? actor.system.attributes?.essence?.base ?? 6;

export class SR3EAstralDomains {

  static register() {
    // What was there before the write — only the changing client knows both sides.
    Hooks.on('preUpdateActor', (actor, changes, options) => {
      const sys = changes.system;
      if (!sys || flag(actor, 'isSpirit')) return;
      if ('astralMode' in sys) {
        const from = actor.system.astralMode ?? '';
        const change = AstralProjection.transition(from, sys.astralMode);
        if (change) {
          options.sr3eProjection = { change, hours: actor.system.astralHours ?? 0 };
          sys.astralHours = 0;
          // The clock the hours are counted from (TODO 387): stamped on leaving, cleared on return.
          sys.astralSince = change === 'leave' ? (game.time?.worldTime ?? 0) : null;
          // Going astral while jacked in (MitS p.31, TODO 426): a Willpower (10) Test is OFFERED on the card — never rolled for them.
          const sit = RiggerProjection.situation({ from, to: sys.astralMode, matrixUserMode: actor.system.matrixUserMode,
            riggedVehicles: SR3EAstralDomains.jackedVehicles(actor) });
          if (sit) options.sr3eJacked = sit;
        }
      }
      if ('domain' in sys && (sys.domain ?? '') !== (actor.system.domain ?? '')) {
        options.sr3eDomainFrom = actor.system.domain ?? '';
      }
    });

    Hooks.on('updateActor', async (actor, _changes, options, userId) => {
      if (userId !== game.user.id) return;
      if (options.sr3eProjection) await SR3EAstralDomains._projectionCard(actor, options.sr3eProjection);
      if (options.sr3eJacked) await SR3EAstralDomains._jackedCard(actor, options.sr3eJacked);
      if (options.sr3eDomainFrom !== undefined) await SR3EAstralDomains._domainCard(actor, options.sr3eDomainFrom);
    });
  }

  static async _projectionCard(actor, { change, hours }) {
    game.sr3e.SR3EActionLedger?.charge(actor, 'astralProjection', change === 'leave' ? 'Project' : 'Return');
    const a = actor.system.attributes ?? {};
    const body = change === 'leave'
      ? AstralProjection.leaveText({
        essence: essenceOf(actor),
        intelligence: a.intelligence?.value ?? a.intelligence?.base ?? 0,
        magic: game.sr3e.SR3EActor.magicAttribute(a),
      })
      : AstralProjection.returnText({ essence: essenceOf(actor), hours });
    await say(actor, `🌌 ${actor.name} — astral projection`, body);
  }

  /** The vehicles this actor is jacked into with a VCR (MitS p.31). */
  static jackedVehicles(actor) {
    const refs = [actor.id, actorRef(actor)];
    return game.actors.filter(v => v.type === 'vehicle' && game.sr3e.isLiveActor(v) && VehicleSpell.isJackedRigger(v.system, refs)).map(v => v.name);
  }

  /** MitS p.31 (TODO 652): warn — never refuse — a spell or astral perception from the driver's seat. */
  static warnInterface(actor, what) {
    const msg = RiggerProjection.interfaceWarning(SR3EAstralDomains.jackedVehicles(actor), what);
    if (msg) ui.notifications.warn(`${actor.name} is ${msg} — rolled anyway.`);
  }

  /** MitS p.31 (TODO 426): the Willpower (10) Test, as a button; the rigger's lost interface is announced with the result. */
  static async _jackedCard(actor, sit) {
    const payload = JSON.stringify({ actorId: actorRef(actor), sit }).replace(/'/g, '&#39;');
    await say(actor, `🔌 ${actor.name} — projecting while jacked in`,
      `${RiggerProjection.offerText(sit)}<div class="sr-soak-action"><button type="button" class="sr-jacked-project-btn" data-payload='${payload}'>🎲 Willpower (${RiggerProjection.TN}) Test</button></div>`);
  }

  /** The button: the player's own roll, with their wound modifiers; the result follows as a card. */
  static async rollJackedProjection({ actorId, sit }) {
    const actor = actorFrom(actorId);
    if (!actor) return;
    const A = game.sr3e.SR3EActor;
    const will = actor.system.attributes?.willpower?.value ?? actor.system.attributes?.willpower?.base ?? 1;
    const tn = RiggerProjection.TN + A.woundTN(actor);
    await A.rollThen(actor, will, tn, { label: `🔌 ${actor.name} — project while jacked in, Willpower (${tn})`,
      followUp: { kind: 'riggerProjection', ctx: { actorId: actorRef(actor), sit, tn } } });
  }

  static async projectionRolled(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    if (!actor) return;
    const n = res?.successes ?? 0;
    await say(actor, `🔌 ${actor.name} — projecting while jacked in`, `${n} success${n === 1 ? '' : 'es'} vs ${ctx.tn}. ${RiggerProjection.resultText(ctx.sit, n)}`);
  }

  /** ±1 hour away from the body. Says so on a card; death is announced, never applied. */
  static async stepHour(actor, delta) {
    const before = actor.system.astralHours ?? 0;
    const hours = AstralProjection.stepHours(before, delta);
    if (hours === before) return;
    await SR3EAstralDomains.setHours(actor, hours);
  }

  static async setHours(actor, hours) {
    await actor.update({ 'system.astralHours': hours });
    const essence = essenceOf(actor);
    const dead = AstralProjection.isDead(essence, hours);
    await say(actor, `🌌 ${actor.name} — ${hours} h away from the body`,
      AstralProjection.hourText(essence, hours)
      + (dead ? '<br><b style="color:var(--sr-red)">⚠ The body is at 0 Essence — it dies (SR3 p.173). The GM decides.</b>' : ''));
  }

  /** Sunrise and sunset as the GM set them (world settings; default 06:00 and 18:00). */
  static dayTimes() {
    return DayNight.hours(game.settings.get(SYS, 'sunriseHour'), game.settings.get(SYS, 'sunsetHour'));
  }

  /** Everyone projecting now: live characters and NPCs in astral mode (never spirits). */
  static projectors() {
    return game.actors.filter(a => ['character', 'npc'].includes(a.type) && game.sr3e.isLiveActor(a)
      && a.system.astralMode === 'astral' && !flag(a, 'isSpirit'));
  }

  /** The nature spirits a sunrise or sunset sends away. */
  static natureSpirits() {
    return game.actors.filter(a => game.sr3e.isLiveActor(a) && flag(a, 'isSpirit')
      && SpiritDomains.vanishesAtSunrise(flag(a, 'spiritCategory') ?? flag(a, 'spiritType')));
  }

  /**
   * The world clock moved forward (TODO 387): OFFER the hours projectors have been away and, if a sunrise or sunset
   * was passed, the 🌅 list. Nothing is applied without the GM's Confirm; Leave keeps everything as it was.
   */
  static async offerClock(before, after) {
    if (!game.user.isGM || !(after > before)) return;
    const times = SR3EAstralDomains.dayTimes();
    const adds = SR3EAstralDomains.projectors().map(actor => ({
      actor, add: AstralProjection.hoursToAdd({ hours: actor.system.astralHours, since: actor.system.astralSince, now: after, advance: after - before }),
    })).filter(r => r.add > 0);
    const cross = DayNight.crossings(before, after, times);
    const spirits = cross.any ? SR3EAstralDomains.natureSpirits() : [];
    if (!adds.length && !spirits.length) return;
    const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const rows = adds.map(({ actor, add }) => `<label style="display:flex;gap:6px;align-items:center">
        <input type="checkbox" class="sr-clock-hours" data-id="${actor.id}" checked/> 🌌 ${esc(actor.name)} +
        <input type="number" class="sr-clock-add" data-id="${actor.id}" value="${add}" min="0" style="width:56px"/> h
        <span style="color:var(--sr-muted)">(away ${actor.system.astralHours ?? 0} h → body Essence ${AstralProjection.bodyEssence(essenceOf(actor), (actor.system.astralHours ?? 0) + add)})</span></label>`).join('');
    const sun = spirits.map(a => `<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" class="sr-clock-spirit" value="${a.id}" checked/> 🌅 ${esc(a.name)}</label>`).join('');
    let pick = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: '🌌 The clock moved on' },
      content: `<p style="font-size:12px">${esc(Calendar.format(before, { time: true }))} → ${esc(Calendar.format(after, { time: true }))}.</p>
        ${rows ? `<p style="font-size:12px;margin:6px 0 2px">The body loses 1 Essence at the end of every hour away (SR3 p.173). Hours to add — edit or untick:</p>${rows}` : ''}
        ${sun ? `<p style="font-size:12px;margin:6px 0 2px">Passed ${esc(DayNight.crossingText(cross))} (sunrise ${DayNight.clock(times.sunrise)}, sunset ${DayNight.clock(times.sunset)}). Nature spirits vanish at sunrise and sunset, services unused are lost (SR3 p.186):</p>${sun}` : ''}`,
      buttons: [
        { label: 'Confirm', action: 'ok', default: true, callback: (_e, _b, d) => {
          const el = d.element;
          pick = {
            hours: [...el.querySelectorAll('.sr-clock-hours:checked')].map(c => ({
              id: c.dataset.id, add: Math.max(0, Math.floor(Number(el.querySelector(`.sr-clock-add[data-id="${c.dataset.id}"]`)?.value) || 0)) })),
            spirits: [...el.querySelectorAll('.sr-clock-spirit:checked')].map(c => c.value),
          };
        } },
        { label: 'Leave as it is', action: 'cancel' },
      ],
    });
    if (!pick) return;
    for (const { id, add } of pick.hours) {
      const actor = actorFrom(id);
      if (actor && add > 0) await SR3EAstralDomains.setHours(actor, (actor.system.astralHours ?? 0) + add);
    }
    if (pick.spirits.length) await SR3EAstralDomains.departSpirits(pick.spirits.map(i => actorFrom(i)).filter(Boolean));
  }

  /** The nature (and other) spirits this conjurer holds, as `{ actor, typeKey, services }`. */
  static heldBy(conjurer) {
    const ref = actorRef(conjurer);
    return game.actors
      .filter(a => flag(a, 'isSpirit') && game.sr3e.isLiveActor(a)
        && (flag(a, 'conjurerRef') ? flag(a, 'conjurerRef') === ref : flag(a, 'conjurerId') === conjurer.id))
      .map(a => ({ actor: a, typeKey: flag(a, 'spiritTypeKey'), services: flag(a, 'services') ?? 0 }));
  }

  static async _domainCard(actor, from) {
    const to = actor.system.domain ?? '';
    const lapsed = SpiritDomains.stranded(SR3EAstralDomains.heldBy(actor), from, to);
    if (!lapsed.length) return;
    const payload = JSON.stringify({ actorId: actorRef(actor), spiritIds: lapsed.map(s => s.actor.id) }).replace(/'/g, '&#39;');
    await say(actor, `🌿 ${actor.name} — ${from || 'no domain'} → ${to || 'no domain'}`,
      `Leaving a spirit's domain cancels its remaining services (SR3 p.184):<br>`
      + lapsed.map(s => `• <b>${s.actor.name}</b> — ${s.services}`).join('<br>')
      + '<br>A service already asked for is still carried out, until it is done or the next sunrise or sunset.'
      + `<br><button type="button" class="sr-domain-cancel-btn" data-payload='${payload}'>Cancel remaining services</button>`);
  }

  /** The card's button: services to 0, the spirit stays to finish what it was asked (the maintainer, TODO 371). */
  static async cancelServices({ spiritIds = [] }) {
    for (const id of spiritIds) {
      const spirit = actorFrom(id);
      if (!spirit) continue;
      await game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: spirit.uuid, changes: { [`flags.${SYS}.services`]: 0 } });
    }
    ui.notifications.info('Remaining services cancelled.');
  }

  /** 🌅 GM tool: every nature spirit departs at sunrise and sunset (SR3 p.186). Untick to keep one. */
  static async openSunrise() {
    const spirits = SR3EAstralDomains.natureSpirits();
    if (!spirits.length) return void ui.notifications.info('No nature spirits to send away.');
    const rows = spirits.map(a =>
      `<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" value="${a.id}" checked/> ${a.name}</label>`).join('');
    let ids = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Sunrise / Sunset' },
      content: `<p>Nature spirits vanish at sunrise and sunset; unused services are lost (SR3 p.186).</p>${rows}`,
      buttons: [
        {
          label: 'They depart', action: 'confirm', default: true,
          callback: (_e, _b, dialog) => { ids = [...dialog.element.querySelectorAll('input[type="checkbox"]:checked')].map(i => i.value); },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!ids?.length) return;
    await SR3EAstralDomains.departSpirits(spirits.filter(a => ids.includes(a.id)));
  }

  /** Remove these nature spirits (tokens and actors) and announce it. */
  static async departSpirits(list) {
    const names = [];
    // The dismissal takes the tokens and combat rows too. Deleting the tokens here first raced it: Foundry was clearing the same
    // combat rows, the dismissal failed on the missing row and the spirit stayed while the card said it left.
    for (const spirit of list) {
      if (await game.sr3e.SR3ESpiritSummoning.dismissSpirit(spirit)) names.push(spirit.name);
    }
    if (!names.length) return;
    await ChatMessage.create({
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🌅 Sunrise / Sunset</div>`
        + `<div class="sr-roll-result">The nature spirits vanish (SR3 p.186): ${names.join(', ')}.</div></div>`,
    });
  }
}
