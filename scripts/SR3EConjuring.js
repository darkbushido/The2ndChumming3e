/**
 * 🌀 Conjuring extras · SR3 pp.166-167, 184-188 (TODO 369, part 3): a conjurer's summoned spirits, the five elemental
 * services, and the lodge, library and circle they work from. Rules are `data/conjuring-extras.mjs`.
 *
 * ⚠ Offer, never apply: a service posts a card and records what it needs (the Aid Sorcery dice on the recipient, the spirit
 * on a sustained spell); a missing library or circle is said, never refused. A service never deletes its spirit — it may
 * still be holding a spell or giving dice. Dismissing is its own button, as it always was.
 */
import { Conjuring } from './data/conjuring-extras.mjs';
import { ConjuringCalls as Calls } from './data/conjuring-calls.mjs';
import { RitualSorcery } from './data/ritual-sorcery.mjs';
import { actorRef, actorFrom } from './data/actor-ref.mjs';
import { GrantedOwnership } from './data/granted-ownership.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const FLAG = 'The2ndChumming3e';
const flag = (a, k) => game.sr3e.SR3ESpiritSummoning._spiritFlag(a, k);

export const SR3EConjuring = {
  /** The spirits this conjurer holds, read for the rules. */
  spirits(conjurer) {
    const ref = actorRef(conjurer);
    return game.actors.filter(a => flag(a, 'isSpirit') && (flag(a, 'conjurerRef') === ref || flag(a, 'conjurerId') === conjurer.id))
      .map(a => ({ actor: a, id: a.id, name: a.name, label: flag(a, 'spiritLabel') ?? a.name, force: Conjuring.forceNow(flag(a, 'force'), flag(a, 'aidSpent')),
        services: flag(a, 'services') ?? 0, elemental: flag(a, 'spiritType') === 'elemental', remote: !!flag(a, 'remote'), guard: !!flag(a, 'guard'),
        element: Conjuring.elementOf(flag(a, 'spiritTypeKey')), present: !!flag(a, 'present'), calledAt: flag(a, 'calledAt') ?? null,
        idleCharged: flag(a, 'idleCharged') ?? 0, vanished: !!flag(a, 'vanished'),
        nature: flag(a, 'spiritType') === 'nature', boundSince: flag(a, 'boundSince') ?? null, boundForce0: flag(a, 'boundForce0') ?? null, boundEntry: flag(a, 'boundEntry') ?? null }));
  },

  /**
   * Must this conjurer's open sheet be drawn again when `spirit` changes? Its row reads the SPIRIT's flags, and Foundry redraws a sheet only
   * for its own actor. Theirs now, or still listed (`shown`, the spirit ids on the sheet): handed over, it has to leave the old master's.
   */
  redraws(conjurer, spirit, shown = []) {
    if (shown.includes(spirit?.id)) return true;
    return !!flag(spirit, 'isSpirit') && (flag(spirit, 'conjurerRef') === actorRef(conjurer) || flag(spirit, 'conjurerId') === conjurer.id);
  },

  /** How many elementals this conjurer has bound (counts toward Charisma, p.186). */
  boundCount(conjurer) { return Conjuring.boundCount(SR3EConjuring.spirits(conjurer)); },

  /** The lodge, library and circle items on a sheet, as `{ name, rating }`. */
  places(actor) {
    return actor.items.filter(i => /lodge|librar|circle/i.test(i.name) && i.type !== 'spell')
      .map(i => ({ id: i.id, name: i.name, rating: game.sr3e.ItemRating?.itemRating(i) ?? 0 }));
  },

  /* ── The Magic-tab block ─────────────────────────────────────────────────── */

  /** The summoned spirits with a Services button each, and the places the conjurer works from. */
  spiritsHtml(actor) {
    const list = SR3EConjuring.spirits(actor);
    const cha = actor.system.attributes?.charisma?.value ?? actor.system.attributes?.charisma?.base ?? 0;
    const bound = Conjuring.boundCount(list);
    const rows = list.map(s => `<div class="item-row" data-spirit-id="${s.id}">
        <span class="item-name">🌀 ${esc(s.name)} <span class="sr-bd-note">F${s.force} · ${s.remote ? 'on a Remote Service' : `${s.services} service${s.services === 1 ? '' : 's'} left`}${s.elemental ? (s.present ? ' · present' : s.vanished ? ' · vanished — call it again' : ' · on stand-by') : ''}</span></span>
        <span class="item-cell">${SR3EConjuring.rowButtons(s)}<button type="button" class="btn-xs" data-action="spiritServices" data-spirit-id="${s.id}" title="Use one of its services (SR3 p.187)">Services</button></span>
      </div>`).join('');
    const places = SR3EConjuring.places(actor);
    const placeRows = places.map(p => `<div class="item-row"><span class="item-name">🏛 ${esc(p.name)} <span class="sr-bd-note">rating ${p.rating || '?'}</span></span>
        <span class="item-cell"><i class="fas fa-edit rollable" data-action="itemEdit" data-item-id="${p.id}" title="Edit"></i></span></div>`).join('');
    return `<div style="display:flex;align-items:center;gap:16px;margin:1rem 0 6px">
        <h3 class="section-hdr" style="margin:0">Spirits and places</h3>
        <span style="font-size:12px;color:var(--sr-muted)">${list.length ? `${bound} / ${Conjuring.bindLimit(cha)} elementals bound (Charisma)` : 'none summoned'}</span>
      </div>
      ${bound > cha ? '<div class="sr-alert sr-alert--danger" style="margin-bottom:6px">⚠ More elementals bound than Charisma (SR3 p.186) — release one first, the GM’s call.</div>' : ''}
      ${rows}${placeRows}
      <button type="button" class="btn-add" data-action="placeAdd" title="A lodge, a Conjuring or Sorcery library, or a hermetic circle — SR3 pp.166-167">+ Add a lodge, library or circle</button>
      <button type="button" class="btn-add" data-action="placeDraw" title="Draw a hermetic circle or shamanic lodge tile at this character's token (mundane, astral or both) — SR3 pp.166-167, p.172">🗺 Draw a circle or lodge on the scene</button>
      ${game.user?.isGM ? '<button type="button" class="btn-add" data-action="placesOnScene" title="Show, hide, break or delete the circle and lodge tiles on this scene">🗺 Places on the scene</button>' : ''}`;
  },

  /** The call / stand-by / uncontrolled / radius / bound / remote buttons a spirit's row offers. */
  rowButtons(s) {
    const b = (act, text, title) => `<button type="button" class="btn-xs" data-action="${act}" data-spirit-id="${s.id}" title="${title}">${text}</button>`;
    const out = [];
    if (s.remote) out.push(b('spiritRemoteDone', 'Task done', 'Its Remote Service is complete: it is free of its bond and vanishes (SR3 p.187)'));
    else if (s.elemental || s.nature) {
      out.push(s.present ? b('spiritStandBy', 'Stand by', 'Send it away until called; the hours it stood present are counted (SR3 p.187)')
        : b('spiritCall', 'Call', s.elemental ? 'Call it: an Exclusive Complex Action (SR3 p.187)' : 'Call it from stand-by: a Simple Action (SR3 p.186)'));
    }
    if (s.elemental) {
      out.push(b('spiritUncontrolled', 'Uncontrolled', 'Its master fell while it was present: the Force (6) Test (SR3 p.186)'));
      if (s.present && !s.remote) out.push(b('spiritRadius', 'Radius', 'How far is it from its master? (SR3 p.187)'));
      if (s.boundSince != null) out.push(b('spiritBound', 'Bound days', 'Count the days it has held its spell: −1 Force a day or part of one (SR3 p.187)'));
    }
    return out.join('');
  },

  /** + Add a place: the book's cost and time are shown, never charged; it becomes a gear item with a rating. */
  async addPlace(actor) {
    let made = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Add a place — ${actor.name}` },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:4px 0;font-size:12px">
        <label>Kind <select id="pl-kind"><option value="library-conj">Hermetic library — Conjuring</option><option value="library-sorc">Hermetic library — Sorcery</option>
          <option value="circle">Hermetic circle</option><option value="lodge">Shamanic lodge</option></select></label>
        <label id="pl-forrow">For <input type="text" id="pl-for" placeholder="the element (fire, water, air, earth) or the totem"/></label>
        <label>Rating <input type="number" id="pl-rating" value="1" min="1" style="width:60px"/></label>
        <label id="pl-permrow"><input type="checkbox" id="pl-perm"/> a permanent circle (tile, stone, inlay)</label>
        <div id="pl-note" style="color:var(--sr-muted)"></div></div>`,
      render: (_e, d) => {
        const el = d.element, $ = s => el.querySelector(s);
        const upd = () => {
          const k = $('#pl-kind').value, r = Math.max(1, parseInt($('#pl-rating').value) || 1);
          $('#pl-permrow').style.display = k === 'circle' ? '' : 'none';
          $('#pl-forrow').style.display = k.startsWith('library') ? 'none' : '';
          let t;
          if (k.startsWith('library')) t = `${Conjuring.libraryCost(r).toLocaleString('en-US')}¥; rented ${Conjuring.libraryRent(r).toLocaleString('en-US')}¥ an hour (p.167)`;
          else if (k === 'circle') { const c = Conjuring.circle(r, $('#pl-perm').checked); t = `${c.nuyen.toLocaleString('en-US')}¥ of chalk or inlay, ${c.hours} hours, ${c.diameter} m across; one circle serves one kind of ritual (p.167)`; }
          else { const c = Conjuring.lodge(r); t = `${c.nuyen.toLocaleString('en-US')}¥ of materials, ${c.days} days to activate; immobile once set (p.166-167)`; }
          $('#pl-note').textContent = `${t}. Nothing is charged here.`;
        };
        el.addEventListener('input', upd); el.addEventListener('change', upd); upd();
      },
      buttons: [
        { label: 'Add', action: 'go', default: true, callback: (_e, _b, d) => {
            const $ = s => d.element.querySelector(s);
            made = { kind: $('#pl-kind').value, rating: Math.max(1, parseInt($('#pl-rating').value) || 1), forWhat: $('#pl-for').value.trim(), perm: $('#pl-perm').checked };
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!made) return;
    const k = made.kind, r = made.rating;
    const name = k === 'library-conj' ? 'Hermetic Library (Conjuring)' : k === 'library-sorc' ? 'Hermetic Library (Sorcery)'
      : k === 'circle' ? `Hermetic Circle${made.forWhat ? ` (${made.forWhat})` : ''}${made.perm ? ' — permanent' : ''}` : `Shamanic Lodge${made.forWhat ? ` (${made.forWhat})` : ''}`;
    const cost = k.startsWith('library') ? Conjuring.libraryCost(r) : k === 'circle' ? Conjuring.circle(r, made.perm).nuyen : Conjuring.lodge(r).nuyen;
    await actor.createEmbeddedDocuments('Item', [{ name, type: 'gear', system: { category: 'Magical Equipment', rating: r, cost, quantity: 1, bookPage: 'SR3 pp.166-167' } }]);
    // A circle or lodge can also be drawn on the scene (TODO 311): offered, Skip is as good.
    if (k === 'circle' || k === 'lodge') await game.sr3e.SR3EMagicPlaces.offer(actor, { kind: k, rating: r, forWhat: made.forWhat, element: Conjuring.elementOf(`${made.forWhat}_elemental`) || (/^(fire|water|air|earth)$/i.test(made.forWhat) ? made.forWhat.toLowerCase() : ''), totem: k === 'lodge' ? made.forWhat : '', permanent: made.perm });
  },

  /** The card button after a summoning: draw the site on the scene (TODO 311). */
  async markSite(pl) { await game.sr3e.SR3EMagicPlaces.markSite(pl); },

  /* ── Services ────────────────────────────────────────────────────────────── */

  /** Spend one service. Never deletes the spirit — it may still be working. Returns the services left. */
  async charge(spirit) {
    const left = Math.max(0, (flag(spirit, 'services') ?? 0) - 1);
    await spirit.setFlag(FLAG, 'services', left);
    return left;
  },

  /** The Services window for one of the conjurer's spirits. */
  async open(conjurer, spiritId) {
    const s = SR3EConjuring.spirits(conjurer).find(x => x.id === spiritId);
    if (!s) return;
    if (!s.elemental) { await SR3EConjuring.natureService(conjurer, s); return; }
    const cat = Conjuring.aidCategory(s.element);
    const spells = conjurer.items.filter(i => i.type === 'spell' && (!cat || Conjuring.aids(s.element, i.system.category)));
    const sustained = (conjurer.system.sustainedSpells ?? []);
    const people = game.sr3e.sceneFirst(game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a) && a.id !== s.id));
    const opt = (v, t, sel = false) => `<option value="${v}" ${sel ? 'selected' : ''}>${esc(t)}</option>`;
    let pick = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${s.name} — a service (${s.services} left)` },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:4px 0;font-size:12px">
        <div style="color:var(--sr-muted)">One at a time; each costs one service (p.187). ${s.element ? `${s.element[0].toUpperCase()}${s.element.slice(1)} aids ${cat} spells.` : ''}</div>
        <label>Service <select id="sv-key">${Object.entries(Conjuring.SERVICES).map(([k, v]) => opt(k, v.label)).join('')}${opt('give', 'Hand over to another master')}</select></label>
        <div id="sv-note" style="color:var(--sr-muted)"></div>
        <label id="sv-who-row">Gives the dice to <select id="sv-who">${opt(actorRef(conjurer), conjurer.name, true)}${people.filter(p => p.id !== conjurer.id).map(p => opt(actorRef(p), p.name)).join('')}</select></label>
        <label id="sv-spell-row">Spell <select id="sv-spell">${spells.map(sp => opt(sp.id, `${sp.name} (${sp.system.category})`)).join('') || opt('', '— no spell of its category —')}</select></label>
        <label id="sv-held-row">Holds <select id="sv-held">${sustained.map(e => opt(e.id, `${e.name} F${e.force}`)).join('') || opt('', '— nothing is sustained —')}</select>
          <select id="sv-mode">${opt('turns', `Combat Turns (${Conjuring.sustainTurns(s.force)})`)}${opt('bound', `Bound ${Conjuring.boundDays(s.force)} days, −1 Force a day`)}</select></label></div>`,
      render: (_e, d) => {
        const el = d.element, $ = x => el.querySelector(x);
        const upd = () => {
          const k = $('#sv-key').value;
          $('#sv-note').textContent = Conjuring.SERVICES[k]?.note ?? 'The new master gives the orders; it costs one service (p.187).';
          $('#sv-who-row').style.display = k === 'aidSorcery' || k === 'give' ? '' : 'none';
          $('#sv-spell-row').style.display = k === 'aidStudy' ? '' : 'none';
          $('#sv-held-row').style.display = k === 'sustaining' ? '' : 'none';
        };
        $('#sv-key').addEventListener('change', upd); upd();
      },
      buttons: [
        { label: 'Use the service', action: 'go', default: true, callback: (_e, _b, d) => {
            const $ = x => d.element.querySelector(x);
            pick = { key: $('#sv-key').value, who: $('#sv-who').value, spell: $('#sv-spell').value, held: $('#sv-held').value, mode: $('#sv-mode').value };
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (pick) await SR3EConjuring.useService(conjurer, s, pick);
  },

  /** A nature spirit's service is one of its powers (SR3 p.186): continual use one service, each changed parameter another, a fight one however many foes. */
  async natureService(conjurer, s) {
    let pick = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${s.name} — a service (${s.services} left)` },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:4px 0;font-size:12px">
        <div style="color:var(--sr-muted)">A nature spirit uses one of its powers as you direct. Continual use of a power is <b>one</b> service; a changed parameter (the same power on more characters) is another; using combative powers for you is one however many foes. In astral form it can use only mana powers on astral forms or on you; to affect the physical it must take physical form (SR3 p.186).</div>
        <label>What it does <input type="text" id="ns-what" placeholder="Concealment on the team, guard the door, …" style="width:100%"/></label>
        <label>Changed parameters (each costs another service) <input type="number" id="ns-n" value="0" min="0" style="width:60px"/></label></div>`,
      buttons: [{ label: 'Use the service', action: 'go', default: true, callback: (_e, _b, d) => { pick = { what: d.element.querySelector('#ns-what').value.trim(), n: parseInt(d.element.querySelector('#ns-n').value) || 0 }; } }, { label: 'Cancel', action: 'cancel' }],
    });
    if (!pick) return;
    const cost = Calls.natureCost(pick.n);
    game.sr3e.SR3EActionLedger?.charge(conjurer, 'commandSpirit', s.name);
    const left = Math.max(0, s.services - cost);
    await s.actor.setFlag(FLAG, 'services', left);
    await SR3EConjuring.say(conjurer, `${esc(s.name)} — a service`, `${esc(pick.what || 'It uses one of its powers')}: <b>${cost}</b> service${cost === 1 ? '' : 's'} used, ${left} left. It vanishes with the sun at sunrise or sunset, and what is left unused is lost (SR3 p.186).`);
  },

  async useService(conjurer, s, pick) {
    game.sr3e.SR3EActionLedger?.charge(conjurer, 'commandSpirit', s.name);   // "the master may then command it as a Simple Action" (p.187)
    const spirit = s.actor;
    const left = await SR3EConjuring.charge(spirit);
    const say = body => ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: conjurer }),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🌀 ${esc(s.name)} — ${esc(Conjuring.SERVICES[pick.key]?.label ?? 'Handed over')}</div>
        <div class="sr-roll-meta">${body}<br><span style="color:var(--sr-muted)">${left} service${left === 1 ? '' : 's'} left. It does one service at a time (p.187).</span></div></div>` });
    const warnNone = () => ui.notifications.warn(`${s.name} has no services left — recorded anyway (the GM's call).`);
    if (s.services <= 0) warnNone();
    if (s.vanished) ui.notifications.warn(`${s.name} has vanished at Force 0 — 📞 Call it again first, to have it back at full Force (p.187).`);

    if (pick.key === 'aidSorcery') {
      const to = actorFrom(pick.who) ?? conjurer;
      const cat = Conjuring.aidCategory(s.element);
      if (!cat) ui.notifications.warn(`${s.name} aids no spell category${s.element ? '' : ' (not an elemental)'} — nothing recorded.`);
      const old = to.getFlag(FLAG, 'aidSorcery');
      if (old?.force > 0 && old.spiritId !== s.id) ui.notifications.warn(`${to.name} already has ${old.spiritName} aiding — only one elemental at a time (p.187). Replaced.`);
      if (cat) await game.sr3e.SR3EQuery.setActor(to, { [`flags.${FLAG}.aidSorcery`]: { spiritId: s.id, spiritName: s.name, element: s.element, category: cat, force: s.force } });   // often a teammate's
      return say(`${esc(to.name)} may draw up to <b>${s.force}</b> extra dice on ${esc(cat ?? 'no')} Sorcery Tests, each die taking a point of its Force; at 0 it vanishes and can be called again at full Force (p.187). The dice are offered at the next cast; for Spell Defense or Dispelling add them by hand.`);
    }
    if (pick.key === 'aidStudy') {
      const sp = conjurer.items.get(pick.spell);
      if (!sp) return say('No spell chosen.');
      const used = sp.getFlag(FLAG, 'aidStudyUsed') ?? [];
      if (!Conjuring.aidStudyAllowed(used, s.id)) ui.notifications.warn(`${s.name} has already helped with ${sp.name}: one spirit, one time (p.187). Recorded anyway.`);
      await sp.setFlag(FLAG, 'aidStudy', { spiritId: s.id, spiritName: s.name, element: s.element ?? '', dice: Conjuring.aidStudyDice(s.force) });
      return say(`<b>${Conjuring.aidStudyDice(s.force)}</b> dice for learning ${esc(sp.name)}: they fill the “Aid Study” box in the Learn a spell window (p.187).`);
    }
    if (pick.key === 'sustaining') {
      const list = conjurer.system.sustainedSpells ?? [];
      const e = list.find(x => x.id === pick.held);
      if (!e) return say('No sustained spell chosen — start one on the Magic tab first, then ask again.');
      const how = pick.mode === 'bound'
        ? `bound for ${Conjuring.boundDays(s.force)} days; each day or part of one takes 1 Force from it for good, and at 0 it is consumed. Releasing it ends the spell, and the spirit is gone for good (p.187)`
        : `${Conjuring.sustainTurns(s.force)} Combat Turns, one per point of Force; take over before it vanishes or the spell goes with it (p.187)`;
      if (pick.mode === 'bound') {
        await spirit.setFlag(FLAG, 'boundSince', game.time.worldTime);
        await spirit.setFlag(FLAG, 'boundForce0', s.force);
        if (flag(spirit, 'aidSpent')) {   // bound, its Force is what it has left, and only falls from there
          await spirit.setFlag(FLAG, 'force', s.force);
          await spirit.unsetFlag(FLAG, 'aidSpent');
        }
        await spirit.setFlag(FLAG, 'boundEntry', e.id);
      }
      await conjurer.update({ 'system.sustainedSpells': list.map(x => (x.id === e.id ? { ...x, focus: true, spiritHeld: `${s.name} — ${how.split(';')[0]}` } : x)) });
      return say(`${esc(e.name)} is held by the spirit: no TN cost to ${esc(conjurer.name)}. ${how}. A spirit killed or banished ends the spell.`);
    }
    if (pick.key === 'remote') {
      await spirit.setFlag(FLAG, 'services', 0);
      await spirit.setFlag(FLAG, 'remote', true);
      return say('It leaves the radius on a single task and pursues it until done or destroyed; <b>even its master cannot halt it</b>. Other services are forfeited; it still counts toward the Charisma limit. When the task is done it is free and vanishes — dismiss it then (p.187).');
    }
    if (pick.key === 'give') {
      const to = actorFrom(pick.who);
      if (!to) return say('No new master chosen.');
      // Through the GM: the new master's player must own the spirit, or every button on it is refused.
      await game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: spirit.uuid, changes: {
        [`flags.${FLAG}.conjurerRef`]: actorRef(to), [`flags.${FLAG}.conjurerId`]: to.id, ownership: GrantedOwnership.of(to) } });
      return say(`It now obeys <b>${esc(to.name)}</b> as its master. A mundane may be master but cannot use elementals to cast spells (p.187).`);
    }
    return say('It materialises and uses its powers to some end (p.187); its form and what it does are the GM’s to run.');
  },

  /* ── Calling, standing by, uncontrolled elementals · SR3 pp.186-187 (TODO 421) ──────────────────────────── */

  /** A card with buttons that carry their payload; permission is the named character's owner or the GM (`sr-conj-btn`). */
  btn(action, text, who, more = {}) {
    return `<button type="button" class="sr-conj-btn" data-payload='${JSON.stringify({ action, who, ...more }).replace(/'/g, '&#39;')}'>${text}</button>`;
  },
  say(conjurer, title, body, buttons = '') {
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: conjurer }),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🌀 ${title}</div><div class="sr-roll-meta">${body}</div>${buttons ? `<div class="sr-soak-action" style="display:flex;flex-direction:column;gap:4px">${buttons}</div>` : ''}</div>` });
  },

  /** 📞 Call a bound spirit: an Exclusive Complex Action for an elemental, a Simple one for a nature spirit placed on stand-by (pp.186-187). */
  async call(conjurer, spiritId) {
    const s = SR3EConjuring.spirits(conjurer).find(x => x.id === spiritId);
    if (!s) return;
    const act = Calls.call(s.elemental ? 'elemental' : 'nature');
    if (s.remote) ui.notifications.warn(`${s.name} is on a Remote Service — even its master cannot call it back (p.187). Recorded anyway.`);
    if (s.services <= 0) ui.notifications.warn(`${s.name} owes no services — it cannot be called (p.187). Recorded anyway, the GM's call.`);
    if (s.present) ui.notifications.info(`${s.name} is already present.`);
    const others = !s.elemental ? [] : SR3EConjuring.spirits(conjurer).filter(x => x.elemental && !x.present && x.id !== s.id && x.services > 0 && x.element === s.element);
    game.sr3e.SR3EActionLedger?.charge(conjurer, act.action, s.name);
    await s.actor.setFlag(FLAG, 'present', true);
    await s.actor.setFlag(FLAG, 'calledAt', game.time.worldTime);
    await s.actor.setFlag(FLAG, 'idleCharged', 0);
    if (s.vanished) await s.actor.unsetFlag(FLAG, 'aidSpent');   // back at full Force
    await s.actor.unsetFlag(FLAG, 'vanished');
    const mag = a => conjurer.system.attributes?.[a]?.value ?? conjurer.system.attributes?.[a]?.base ?? 0;
    const radius = Conjuring.radius(mag('willpower'), mag('charisma'), mag('magic'));
    await SR3EConjuring.say(conjurer, `${esc(s.name)} is called`,
      `${esc(act.label)}: <b>${act.exclusive ? 'an Exclusive Complex Action' : 'a Simple Action, not Exclusive'}</b> (${act.page}). It appears before ${esc(conjurer.name)} in <b>astral form</b>; ${esc(conjurer.name)} commands it as a Simple Action.`
      + (!s.elemental ? '<br>It stays in astral space until told to take physical form; it vanishes at sunrise and sunset (p.186).' : `<br>It stays within <b>${radius} m</b> ((Willpower + Charisma + Magic) × 10) unless sent on a Remote Service or stood by; forced out of it, any services it still owes are cancelled (p.187).`
      + `<br>Every full <b>24 hours</b> it is present, even on another service, one more service is used — the hours are counted from now.`)
      + (others.length ? `<br>Other ${esc(s.element)} elementals bound to ${esc(conjurer.name)} (${others.map(o => esc(o.name)).join(', ')}) may answer the same call (p.187): call each in turn, one action.` : ''));
  },

  /** 💤 Send it on stand-by: the hours it stood present are counted; the extra services are offered, never taken (p.187). */
  async standBy(conjurer, spiritId) {
    const s = SR3EConjuring.spirits(conjurer).find(x => x.id === spiritId);
    if (!s) return;
    const hours = s.calledAt != null ? Calls.hoursBetween(s.calledAt, game.time.worldTime) : 0;
    let typed = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${s.name} on stand-by` },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:4px 0;font-size:12px">
        <div style="color:var(--sr-muted)">The world clock says ${hours.toFixed(1)} hours since it was called. Change it if the table's story differs (the GM's call).</div>
        <label>Hours present <input type="number" id="sb-h" value="${Math.round(hours * 10) / 10}" min="0" step="0.5" style="width:70px"/></label></div>`,
      buttons: [{ label: 'Stand by', action: 'go', default: true, callback: (_e, _b, d) => { typed = Math.max(0, parseFloat(d.element.querySelector('#sb-h').value) || 0); } }, { label: 'Cancel', action: 'cancel' }],
    });
    if (typed == null) return;
    const due = Calls.idleApplies(s.elemental ? 'elemental' : 'nature') ? Calls.idleDue(typed, s.idleCharged) : 0;
    await s.actor.setFlag(FLAG, 'present', false);
    await s.actor.unsetFlag(FLAG, 'calledAt');
    await SR3EConjuring.say(conjurer, `${esc(s.name)} stands by`,
      `It leaves the physical and astral planes until called again — a master need not use all the services at once (p.187). ${typed} hour${typed === 1 ? '' : 's'} present: `
      + (due ? `<b>${due} extra service${due === 1 ? '' : 's'}</b> used up (one per full 24 hours, p.187).` : 'no extra service used.'),
      due ? SR3EConjuring.btn('chargeIdle', `Use up ${due} service${due === 1 ? '' : 's'} (${s.services} → ${Calls.afterIdle(s.services, due)})`, actorRef(conjurer), { spirit: s.id, due }) : '');
  },

  /** The card's button: take the idle services off the spirit — never the spirit itself. */
  async chargeIdle(pl) {
    const sp = actorFrom(pl.spirit);
    if (!sp) return;
    const left = Calls.afterIdle(flag(sp, 'services') ?? 0, pl.due);
    await sp.setFlag(FLAG, 'services', left);
    await sp.setFlag(FLAG, 'idleCharged', (flag(sp, 'idleCharged') ?? 0) + (parseInt(pl.due) || 0));
    ui.notifications.info(`${sp.name}: ${left} service${left === 1 ? '' : 's'} left.`);
  },

  /** ⚠ The master fell while the elemental was present: its Force (6) Test (p.186) — a roll, then a card; nothing is removed by itself. */
  async uncontrolled(conjurer, spiritId, { masterDead = false } = {}) {
    const sp = actorFrom(spiritId) ?? SR3EConjuring.spirits(conjurer).find(x => x.id === spiritId)?.actor;
    if (!sp) return;
    const force = flag(sp, 'force') ?? 1, t = Calls.uncontrolledTest(force);
    await game.sr3e.SR3EActor.rollThen(sp, Math.max(1, t.dice), t.tn, {
      label: `⚠ ${sp.name} uncontrolled — Force (${t.tn}) Test`,
      followUp: { kind: 'conjUncontrolled', ctx: { spirit: sp.id, conjurer: conjurer ? actorRef(conjurer) : null, masterDead } },
    });
  },

  async uncontrolledRolled(ctx, res) {
    const sp = actorFrom(ctx.spirit), master = ctx.conjurer ? actorFrom(ctx.conjurer) : null;
    if (!sp) return;
    const out = Calls.uncontrolledOutcome(res?.successes ?? 0, ctx.masterDead);
    const text = out === 'flees'
      ? 'It recognises the window of opportunity and <b>flees at once</b>, vanishing from the physical and astral planes.'
      : out === 'attacks'
        ? `It <b>attacks its former master</b>${master ? `, ${esc(master.name)}` : ''}, heedless of any defences that may be present.`
        : 'Its master is dead: it <b>goes on a rampage</b>, attacking the nearest living beings, and does not stop until it is killed, banished or controlled by another mage.';
    await SR3EConjuring.say(master ?? sp, `${esc(sp.name)}: ${res?.successes ?? 0} success${(res?.successes ?? 0) === 1 ? '' : 'es'}`, `${text} (SR3 p.186)`,
      out === 'flees' ? SR3EConjuring.btn('dismiss', `Remove ${esc(sp.name)}`, ctx.conjurer ?? actorRef(sp), { spirit: sp.id }) : '');
  },

  /** The "Remove it" button after a flight: the one place a spirit is deleted, by a click. */
  async dismiss(pl) {
    const sp = actorFrom(pl.spirit);
    if (sp) await game.sr3e.SR3ESpiritSummoning.dismissSpirit(sp);
  },

  /**
   * Its master went down (killed or unconscious): every elemental PRESENT at that moment is offered its Force (6) Test.
   * Called by the GM's client from the wound hook; asks once per fall (`masterDownOffered`).
   */
  async masterDown(actor, { dead = false } = {}) {
    const present = SR3EConjuring.spirits(actor).filter(s => Calls.uncontrolled({ present: s.present, masterDown: true }));
    if (!present.length || actor.getFlag(FLAG, 'masterDownOffered')) return;
    await actor.setFlag(FLAG, 'masterDownOffered', true);
    await SR3EConjuring.say(actor, `${esc(actor.name)} is down — uncontrolled elementals`,
      `${esc(actor.name)} ${dead ? 'is dead' : 'is unconscious'} with ${present.map(s => esc(s.name)).join(', ')} present: each becomes uncontrolled and makes a Force (6) Test (SR3 p.186).`,
      present.map(s => SR3EConjuring.btn('uncontrolledTest', `⚠ ${esc(s.name)}: Force (6) Test`, actorRef(actor), { spirit: s.id, masterDead: dead })).join(''));
  },
  async uncontrolledTest(pl) { await SR3EConjuring.uncontrolled(actorFrom(pl.who), pl.spirit, { masterDead: !!pl.masterDead }); },

  /** An interrupted summoning ritual fails by itself; the Drain Resistance Test is still owed, and the materials are the GM's call (p.186). */
  async interrupted(conjurer, { force, spiritLabel, drainPayload }) {
    const r = Calls.ritual({ force, interrupted: true });
    await SR3EConjuring.say(conjurer, `${esc(spiritLabel)} [F${force}] — the ritual is interrupted`,
      `The conjuring ritual (${r.hours} hours, an Exclusive Action) was broken off: <b>it fails automatically</b> — no Conjuring Test, no elemental — and ${esc(conjurer.name)} must still resist Drain (SR3 p.186). Whether the materials are spent is not said; the GM decides.`,
      `<button class="sr-drain-btn" data-payload='${drainPayload}'>⚡ ${esc(conjurer.name)}: Resist Drain</button>`);
  },

  /** 📏 A called elemental stays within its radius of its master; forced out, its remaining services are cancelled (p.187) — measured, offered, never applied. */
  async radius(conjurer, spiritId) {
    const s = SR3EConjuring.spirits(conjurer).find(x => x.id === spiritId);
    if (!s) return;
    const mag = a => conjurer.system.attributes?.[a]?.value ?? conjurer.system.attributes?.[a]?.base ?? 0;
    const r = Conjuring.radius(mag('willpower'), mag('charisma'), mag('magic'));
    const tok = a => a.getActiveTokens?.()[0] ?? null, a = tok(conjurer), b = tok(s.actor);
    if (!a || !b || !canvas?.grid) { await SR3EConjuring.say(conjurer, `${esc(s.name)} — radius`, `Its radius is <b>${r} m</b>. One of them has no token on this scene, so the distance is the GM's to judge (SR3 p.187).`); return; }
    const d = canvas.grid.measurePath([a.center, b.center]).distance;
    const inside = Calls.withinRadius(d, r, { remote: s.remote });
    await SR3EConjuring.say(conjurer, `${esc(s.name)} — radius`, `${Math.round(d)} m from ${esc(conjurer.name)}; its radius is <b>${r} m</b> ((Willpower + Charisma + Magic) × 10). ${inside ? 'Inside — nothing to do.' : 'It is <b>outside</b>: unless this is a Remote Service or it was ordered out, any services it still owes are cancelled, though it must still carry out its last command (SR3 p.187).'}`,
      inside ? '' : SR3EConjuring.btn('cancelServices', `Cancel ${esc(s.name)}'s remaining services (${s.services})`, actorRef(conjurer), { spirit: s.id }));
  },
  async cancelServices(pl) { const sp = actorFrom(pl.spirit); if (sp) await sp.setFlag(FLAG, 'services', 0); },

  /** ⏳ The days a spirit has held its spell: each day or part of one takes a point of Force for good; at 0 it is consumed and the spell ends (p.187). Offered. */
  async boundDays(conjurer, spiritId) {
    const s = SR3EConjuring.spirits(conjurer).find(x => x.id === spiritId);
    if (!s || s.boundSince == null) return;
    const days = Calls.daysBetween(s.boundSince, game.time.worldTime), r = Calls.bound({ force: s.boundForce0 ?? s.force, days });
    await SR3EConjuring.say(conjurer, `${esc(s.name)} — bound to a spell`,
      `${days.toFixed(1)} days on the world clock: it has lost <b>${r.lost}</b> Force, <b>${r.force}</b> left${r.consumed ? ' — <b>consumed</b>; the spell ends' : ''}. The master may release it early to end the spell; it then departs for good and cannot be recalled (SR3 p.187).`,
      SR3EConjuring.btn('applyBound', r.consumed ? `Consume it and end the spell` : `Take its Force to ${r.force}`, actorRef(conjurer), { spirit: s.id, force: r.force, consumed: r.consumed, entry: s.boundEntry }));
  },
  async applyBound(pl) {
    const sp = actorFrom(pl.spirit), master = actorFrom(pl.who);
    if (!sp) return;
    await sp.setFlag(FLAG, 'force', pl.force);
    if (pl.consumed && master) {
      if (pl.entry) await master.dropSustained(pl.entry);
      await sp.setFlag(FLAG, 'services', 0);
      await SR3EConjuring.say(master, `${esc(sp.name)} is consumed`, 'Its Force is 0 and the spell it held ends (SR3 p.187).', SR3EConjuring.btn('dismiss', `Remove ${esc(sp.name)}`, pl.who, { spirit: sp.id }));
    }
  },

  /** A Remote Service is done: the spirit is free of its bond and vanishes (p.187). */
  async remoteDone(conjurer, spiritId) {
    const s = SR3EConjuring.spirits(conjurer).find(x => x.id === spiritId);
    if (!s) return;
    await s.actor.setFlag(FLAG, 'remote', false);
    await s.actor.setFlag(FLAG, 'services', 0);
    await SR3EConjuring.say(conjurer, `${esc(s.name)} — the task is done`, 'It is free of its bond and vanishes; it no longer counts toward the Charisma limit (SR3 p.187).', SR3EConjuring.btn('dismiss', `Remove ${esc(s.name)}`, actorRef(conjurer), { spirit: s.id }));
  },

  /** At the Charisma limit a further elemental needs one released (p.186-187): offered after a summoning, each a click. */
  async releaseOffer(conjurer, newSpiritId) {
    const cha = conjurer.system.attributes?.charisma?.value ?? conjurer.system.attributes?.charisma?.base ?? 0;
    const others = SR3EConjuring.spirits(conjurer).filter(x => x.elemental && x.id !== newSpiritId && (x.services > 0 || x.remote));
    if (!Calls.mustRelease(others.length, cha)) return;
    await SR3EConjuring.say(conjurer, 'Over the Charisma limit',
      `${esc(conjurer.name)} binds ${others.length + 1} elementals and Charisma is ${cha}: one of the others is released from its obligations and simply departs (SR3 pp.186-187). The GM may let it stand.`,
      others.map(o => SR3EConjuring.btn('dismiss', `Release ${esc(o.name)} (${o.services} service${o.services === 1 ? '' : 's'} left)`, actorRef(conjurer), { spirit: o.id })).join(''));
  },

  /* ── Aid Sorcery at the roll ─────────────────────────────────────────────── */

  /** Offered with the Sorcery Test: the dice an elemental aiding this actor can give for this spell category. */
  async promptAid(actor, { category }) {
    const aid = actor.getFlag(FLAG, 'aidSorcery');
    if (!aid || !(aid.force > 0) || !Conjuring.aids(aid.element, category)) return { dice: 0, parts: [] };
    let want = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Aid Sorcery — ${aid.spiritName}` },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:4px 0;font-size:12px">
        <div style="color:var(--sr-muted)">${esc(aid.spiritName)} has Force ${aid.force}; each die costs a point of it and it vanishes at 0 (p.187).</div>
        <label>Dice <input type="number" id="aid-dice" value="0" min="0" max="${aid.force}" style="width:60px"/></label></div>`,
      buttons: [
        { label: 'Add to the roll', action: 'go', default: true, callback: (_e, _b, d) => { want = parseInt(d.element.querySelector('#aid-dice')?.value) || 0; } },
        { label: 'None', action: 'none' },
      ],
    });
    if (!want) return { dice: 0, parts: [] };
    return SR3EConjuring.spendAid(actor, aid, want);
  },

  /** Take `want` dice from the elemental aiding `actor`; at Force 0 it vanishes and is marked so, to be called again (p.187). */
  async spendAid(actor, aid, want) {
    const r = Conjuring.aidSpend(aid.force, want);
    const { setActor } = game.sr3e.SR3EQuery;   // the spirit, and in a ritual the holder, may be another player's
    const sp = actorFrom(aid.spiritId);
    if (sp) await setActor(sp, { [`flags.${FLAG}.aidSpent`]: (flag(sp, 'aidSpent') ?? 0) + r.dice });   // the Force stays gone
    if (r.vanished) {
      await setActor(actor, { [`flags.${FLAG}.aidSorcery`]: null });
      if (sp) await setActor(sp, { [`flags.${FLAG}.vanished`]: true, [`flags.${FLAG}.present`]: false });
      ui.notifications.info(`${aid.spiritName} vanishes at Force 0 — call it again with an Exclusive Complex Action to have it back at full Force (p.187).`);
    } else await setActor(actor, { [`flags.${FLAG}.aidSorcery`]: { ...aid, force: r.left } });
    return { dice: r.dice, parts: [`${aid.spiritName} +${r.dice}`] };
  },

  /**
   * Ritual sorcery: ONE elemental may aid the whole ritual, from any member; its dice join the Ritual Pool (MitS p.36, SR3 p.187).
   * Asked once, at the start. `members` = the team's actors.
   */
  async promptRitualAid(members, category) {
    const holders = [];
    for (const a of members) {
      const aid = a.getFlag(FLAG, 'aidSorcery');
      if (aid) holders.push({ holder: a, aid, spiritId: aid.spiritId, spiritName: aid.spiritName, element: aid.element, force: aid.force });
    }
    const cands = RitualSorcery.aidCandidates(holders, category);
    if (!cands.length) return { dice: 0, parts: [] };
    let pick = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Aid Sorcery for the ritual' },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:4px 0;font-size:12px">
        <div style="color:var(--sr-muted)">One elemental aids the whole ritual, and may belong to any member; its dice join the Ritual Pool, each costing it a point of Force (MitS p.36, SR3 p.187).</div>
        <label>Elemental <select id="ra-who">${cands.map((c, i) => `<option value="${i}">${esc(c.spiritName)} (${esc(c.holder.name)}'s) — Force ${c.force}</option>`).join('')}</select></label>
        <label>Dice <input type="number" id="ra-dice" value="0" min="0" style="width:60px"/></label></div>`,
      buttons: [
        { label: 'Add to the pool', action: 'go', default: true, callback: (_e, _b, d) => {
            pick = { c: cands[parseInt(d.element.querySelector('#ra-who').value) || 0], n: parseInt(d.element.querySelector('#ra-dice').value) || 0 };
          } },
        { label: 'None', action: 'none' },
      ],
    });
    if (!pick || !(pick.n > 0)) return { dice: 0, parts: [] };
    return SR3EConjuring.spendAid(pick.c.holder, pick.c.aid, RitualSorcery.aid(pick.c, pick.n).dice);
  },

  /** Learning a spell used the spirit's Aid Study: it may not help with this spell again (p.187). */
  async consumeAidStudy(actor, spellId) {
    const sp = actor.items.get(spellId);
    const a = sp?.getFlag(FLAG, 'aidStudy');
    if (!a) return;
    await sp.setFlag(FLAG, 'aidStudyUsed', [...(sp.getFlag(FLAG, 'aidStudyUsed') ?? []), a.spiritId]);
    await sp.unsetFlag(FLAG, 'aidStudy');
  },
};
