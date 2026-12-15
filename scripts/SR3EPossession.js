/**
 * Possessing in play · MitS pp.76-77 (TODO 393). The rules are `scripts/data/possessing.mjs`. ⚠ Offer, never apply: the system
 * states who can be possessed, the attributes in the saddle and the hours left, and posts the buttons — taking the body, ending
 * it and putting the held Stun on the host are each a click, and every warning leaves the GM's call alone.
 *
 * The astral combat itself is played with the ordinary astral combat card (Stun only); this records its outcome.
 */
import { Possessing } from './data/possessing.mjs';
import { actorRef, actorFrom } from './data/actor-ref.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const json = o => JSON.stringify(o).replace(/'/g, '&#39;');
const card = (actor, header, body) => ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }),
  content: `<div class="sr-roll-card"><div class="sr-roll-header">${header}</div>${body}</div>`, style: CONST.CHAT_MESSAGE_STYLES.ROLL });
const attr = (actor, k) => actor?.system?.attributes?.[k]?.value ?? actor?.system?.attributes?.[k]?.base ?? 0;
const grade = actor => Math.max(0, actor?.system?.initiateGrade ?? 0);
const check = (id, label, on = false) => `<label style="display:flex;gap:6px;margin:3px 0"><input type="checkbox" id="${id}" ${on ? 'checked' : ''} style="appearance:auto;-webkit-appearance:checkbox"/> ${label}</label>`;

export const SR3EPossession = {
  /** The Magic-tab line: who is being ridden and how long is left. */
  statusHtml(actor) {
    const p = actor.system.possession;
    if (!p?.active) return '';
    const c = Possessing.clock({ startedAt: p.startedAt, now: game.time?.worldTime ?? 0, hours: p.hours });
    return `<div class="sr-alert" style="font-size:12px;margin-top:4px">🫥 Possessing <strong>${esc(p.hostName)}</strong> — ${c.expired ? '<span style="color:var(--sr-red)">time is up: disrupted if you stay (MitS p.77)</span>' : `${c.leftHours} hour${c.leftHours === 1 ? '' : 's'} left of ${p.hours}`}; ${p.stunHeld} Stun held for the host.
      <button type="button" data-sr-init="endPossession">↩ Leave the body</button></div>`;
  },

  /** Begin: pick the host, state the facts, say what is wrong, post the card. */
  async open(actor) {
    if (actor.system.possession?.active) { ui.notifications.warn(`${actor.name} is already possessing ${actor.system.possession.hostName}.`); return; }
    const rows = game.sr3e.sceneFirst(game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && a.id !== actor.id && game.sr3e.isLiveActor(a)));
    if (!rows.length) { ui.notifications.warn('No one to possess.'); return; }
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Possess` },
      content: `<div style="font-size:12px">
        <p style="margin:0 0 6px">Fight the host in astral combat, dealing <strong>only Stun</strong>; win, and the astral form enters the body for up to <strong>${Possessing.hours(grade(actor))} hour${grade(actor) === 1 ? '' : 's'}</strong> (your grade) — MitS p.76.</p>
        <label>Host <select id="ps-host" style="width:100%">${rows.map(a => `<option value="${actorRef(a)}">${esc(a.name)}</option>`).join('')}</select></label>
        ${check('ps-proj', 'I am astrally projecting', ['astral'].includes(actor.system.astralMode))}
        ${check('ps-active', 'The host is astrally active (dual-natured, perceiving or astral)', true)}
        ${check('ps-willing', 'The host is willing')}
        ${check('ps-uncon', 'The host is unconscious')}
        ${check('ps-tproj', 'The host is a magician astrally projecting')}
        ${check('ps-mat', 'The host is a spirit or a Materialization body')}
        ${check('ps-here', 'My astral form is at the body', true)}</div>`,
      buttons: [
        { label: 'Post the attempt', action: 'go', default: true, callback: (_e, _b, d) => {
          const q = id => d.element.querySelector(id)?.checked;
          out = { host: d.element.querySelector('#ps-host').value, projecting: q('#ps-proj'), active: q('#ps-active'), willing: q('#ps-willing'),
            unconscious: q('#ps-uncon'), tproj: q('#ps-tproj'), mat: q('#ps-mat'), here: q('#ps-here') };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out) return;
    const host = actorFrom(out.host);
    if (!host) return;
    const problems = Possessing.problems({ projecting: out.projecting, astrallyActive: out.active, materialized: out.mat, targetProjecting: out.tproj,
      sameLocation: out.here, willing: out.willing, sentient: host.type !== 'vehicle' });
    if (!game.sr3e.SR3EMetamagic.knows(actor, 'possessing')) problems.unshift(`${actor.name} does not know Possessing (p.76)`);
    const contested = Possessing.contested({ willing: out.willing, unconscious: out.unconscious });
    const payload = json({ actorId: actorRef(actor), hostRef: out.host, willing: out.willing, unconscious: out.unconscious });
    await card(actor, `🫥 ${esc(actor.name)} tries to possess ${esc(host.name)}`,
      `<div class="sr-roll-meta">${contested ? 'Fight it out in <strong>astral combat, Stun damage only</strong>' : 'No contest: ' + (out.willing ? 'a willing host' : 'an unconscious dual being cannot resist')} (MitS p.76). The Stun the host takes is <em>not</em> applied until you leave the body.</div>
       ${problems.length ? `<div class="sr-alert" style="font-size:12px">⚠ ${problems.map(esc).join('<br>⚠ ')}<br><em>Said, not refused — the GM's call.</em></div>` : ''}
       <label style="font-size:12px">Stun boxes dealt in the astral combat <input type="number" class="sr-possess-stun" value="0" min="0" style="width:55px"/></label>
       <div class="sr-soak-action"><button class="sr-possess-take-btn" data-payload='${payload}'>🫥 The astral combat is won — take the body</button></div>`);
  },

  /** The button: the combat was won. Record it and state what it means. */
  async take({ actorId, hostRef, willing, unconscious }, btn) {
    const actor = actorFrom(actorId), host = actorFrom(hostRef);
    if (!actor || !host) return;
    const stun = Math.max(0, parseInt(btn?.closest('.sr-roll-card')?.querySelector('.sr-possess-stun')?.value, 10) || 0);
    const hours = Possessing.hours(grade(actor));
    await actor.update({ 'system.possession': { active: true, hostRef, hostName: host.name, willing: !!willing, unconscious: !!unconscious,
      startedAt: Math.trunc(game.time?.worldTime ?? 0), hours, stunHeld: stun, warned: false } });
    const a = Possessing.attributes({ body: attr(host, 'body'), quickness: attr(host, 'quickness'), strength: attr(host, 'strength') },
      { intelligence: attr(actor, 'intelligence'), willpower: attr(actor, 'willpower'), charisma: attr(actor, 'charisma'), magic: attr(actor, 'magic') });
    const tn = Possessing.tnModifier({ willing });
    await card(actor, `🫥 ${esc(actor.name)} rides ${esc(host.name)}`,
      `<div class="sr-staging-result">In control for up to <strong>${hours} hour${hours === 1 ? '' : 's'}</strong>. Use these: Body ${a.body}, Quickness ${a.quickness}, Strength ${a.strength} (the host's); Intelligence ${a.intelligence}, Willpower ${a.willpower}, Charisma ${a.charisma} (yours); Reaction ${a.reaction}; Magic ${a.magic}.</div>
       <div class="sr-roll-meta">${tn ? '<strong>+2 to every target number</strong> — the host\'s subconscious resists. ' : ''}You are a dual being; you can use the host's physical abilities and innate powers (geasa still apply) but none of its skills, spells or memories.
         <strong>Drain is Physical damage to your astral form</strong>, not the body. Damage to the body goes to the host; mana magic used on the body hits <em>you</em>. ${stun} Stun is held for the host. A banished, driven-out, or time-expired possessor is disrupted; so is one whose host is knocked out or killed (MitS p.77).
         If you can mask, treat the host as a focus of Force ${Possessing.maskForce(host.system?.attributes?.essence?.value ?? 0)} (its Essence).</div>
       <div class="sr-soak-action"><button class="sr-possess-end-btn" data-payload='${json({ actorId: actorRef(actor) })}'>↩ Leave the body</button></div>`);
  },

  /** Leave: clear the record, offer the held Stun and, for a willing host, its Drain. */
  async end({ actorId }) {
    const actor = actorFrom(actorId);
    const p = actor?.system?.possession;
    if (!actor || !p?.active) { ui.notifications.warn('Not possessing anyone.'); return; }
    const host = actorFrom(p.hostRef);
    const d = Possessing.departure({ stunHeld: p.stunHeld, willing: p.willing, magic: attr(actor, 'magic'), grade: grade(actor) });
    await actor.update({ 'system.possession': { active: false, hostRef: '', hostName: '', willing: false, unconscious: false, startedAt: 0, hours: 0, stunHeld: 0, warned: false } });
    const stunBtn = d.stunHeld > 0 && host ? `<div class="sr-soak-action"><button class="sr-possess-stun-btn" data-payload='${json({ actorId: actorRef(host), boxes: d.stunHeld })}'>➕ Put ${d.stunHeld} Stun on ${esc(host.name)}</button></div>` : '';
    const drainBtn = d.hostDrain && host ? `<div class="sr-soak-action"><button class="sr-drain-btn" data-payload='${json({ actorId: actorRef(host), drainStr: '', force: d.hostDrain.tn, sorceryRating: 0,
      spellName: `${actor.name}'s possession`, drainIsPhysical: false, drainTNOverride: d.hostDrain.tn, drainLevel: d.hostDrain.level })}'>⚡ ${esc(host.name)}: Resist Drain (${d.hostDrain.tn}D Stun)</button></div>` : '';
    await card(actor, `↩ ${esc(actor.name)} leaves ${esc(p.hostName)}`,
      `<div class="sr-staging-result">The host takes the <strong>${d.stunHeld} Stun</strong> from the astral combat now, on top of whatever the body took meanwhile (MitS p.77).${d.hostDrain ? ` A willing host also resists Drain: Power Magic + grade = <strong>${d.hostDrain.tn}</strong>, Deadly, Stun, with Willpower.` : ''} The host remembers nothing.</div>${stunBtn}${drainBtn}`);
  },

  /** The button: put the held Stun on the host's track (up to the box count; the overflow is the GM's to see). */
  async applyStun({ actorId, boxes }) {
    const host = actorFrom(actorId);
    if (!host) return;
    const w = host.system.wounds?.stun ?? { value: 0, max: 10 };
    const now = Math.min(w.max ?? 10, (w.value ?? 0) + Math.max(0, boxes));
    await host.update({ 'system.wounds.stun.value': now });
    if ((w.value ?? 0) + boxes > (w.max ?? 10)) ui.notifications.warn(`${host.name}: the Stun overflows the track — the rest becomes Physical, the GM's call.`);
  },

  /** The GM's client, when the world clock moves: a possessor whose hours are up is disrupted if they stay — said once. */
  async checkClock() {
    if (!game.users.activeGM?.isSelf) return;
    for (const actor of game.actors.filter(a => game.sr3e.isLiveActor(a) && a.system?.possession?.active && !a.system.possession.warned)) {
      const p = actor.system.possession;
      if (!Possessing.clock({ startedAt: p.startedAt, now: game.time.worldTime, hours: p.hours }).expired) continue;
      await actor.update({ 'system.possession.warned': true });
      await card(actor, `⏱ ${esc(actor.name)}'s possession of ${esc(p.hostName)} is out of time`,
        `<div class="sr-staging-result">${p.hours} hour${p.hours === 1 ? '' : 's'} (the grade) are up: staying longer disrupts the possessor (MitS p.77).</div>
         <div class="sr-soak-action"><button class="sr-possess-end-btn" data-payload='${json({ actorId: actorRef(actor) })}'>↩ Leave the body</button></div>`);
    }
  },
};
