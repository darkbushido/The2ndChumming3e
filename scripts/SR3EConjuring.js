/**
 * 🌀 Conjuring extras · SR3 pp.166-167, 184-188 (TODO 369, part 3): a conjurer's summoned spirits, the five elemental
 * services, and the lodge, library and circle they work from. Rules are `data/conjuring-extras.mjs`.
 *
 * ⚠ Offer, never apply: a service posts a card and records what it needs (the Aid Sorcery dice on the recipient, the spirit
 * on a sustained spell); a missing library or circle is said, never refused. A service never deletes its spirit — it may
 * still be holding a spell or giving dice. Dismissing is its own button, as it always was.
 */
import { Conjuring } from './data/conjuring-extras.mjs';
import { actorRef, actorFrom } from './data/actor-ref.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const FLAG = 'The2ndChumming3e';
const flag = (a, k) => game.sr3e.SR3ESpiritSummoning._spiritFlag(a, k);

export const SR3EConjuring = {
  /** The spirits this conjurer holds, read for the rules. */
  spirits(conjurer) {
    const ref = actorRef(conjurer);
    return game.actors.filter(a => flag(a, 'isSpirit') && (flag(a, 'conjurerRef') === ref || flag(a, 'conjurerId') === conjurer.id))
      .map(a => ({ actor: a, id: a.id, name: a.name, label: flag(a, 'spiritLabel') ?? a.name, force: flag(a, 'force') ?? 0,
        services: flag(a, 'services') ?? 0, elemental: flag(a, 'spiritType') === 'elemental', remote: !!flag(a, 'remote'),
        element: Conjuring.elementOf(flag(a, 'spiritTypeKey')) }));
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
        <span class="item-name">🌀 ${esc(s.name)} <span class="sr-bd-note">F${s.force} · ${s.remote ? 'on a Remote Service' : `${s.services} service${s.services === 1 ? '' : 's'} left`}</span></span>
        <span class="item-cell"><button type="button" class="btn-xs" data-action="spiritServices" data-spirit-id="${s.id}" title="Use one of its services (SR3 p.187)">Services</button></span>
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
      <button type="button" class="btn-add" data-action="placeAdd" title="A lodge, a Conjuring or Sorcery library, or a hermetic circle — SR3 pp.166-167">+ Add a lodge, library or circle</button>`;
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
  },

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
    if (!s.elemental) ui.notifications.info(`${s.name} is not an elemental: its services are its powers (SR3 p.186). The five elemental services are offered anyway.`);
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

  async useService(conjurer, s, pick) {
    const spirit = s.actor;
    const left = await SR3EConjuring.charge(spirit);
    const say = body => ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: conjurer }),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🌀 ${esc(s.name)} — ${esc(Conjuring.SERVICES[pick.key]?.label ?? 'Handed over')}</div>
        <div class="sr-roll-meta">${body}<br><span style="color:var(--sr-muted)">${left} service${left === 1 ? '' : 's'} left. It does one service at a time (p.187).</span></div></div>` });
    const warnNone = () => ui.notifications.warn(`${s.name} has no services left — recorded anyway (the GM's call).`);
    if (s.services <= 0) warnNone();

    if (pick.key === 'aidSorcery') {
      const to = actorFrom(pick.who) ?? conjurer;
      const cat = Conjuring.aidCategory(s.element);
      if (!cat) ui.notifications.warn(`${s.name} aids no spell category${s.element ? '' : ' (not an elemental)'} — nothing recorded.`);
      const old = to.getFlag(FLAG, 'aidSorcery');
      if (old?.force > 0 && old.spiritId !== s.id) ui.notifications.warn(`${to.name} already has ${old.spiritName} aiding — only one elemental at a time (p.187). Replaced.`);
      if (cat) await to.setFlag(FLAG, 'aidSorcery', { spiritId: s.id, spiritName: s.name, element: s.element, category: cat, force: s.force });
      return say(`${esc(to.name)} may draw up to <b>${s.force}</b> extra dice on ${esc(cat ?? 'no')} Sorcery Tests, each die taking a point of its Force; at 0 it vanishes and can be called again at full Force (p.187). The dice are offered at the next cast; for Spell Defense or Dispelling add them by hand.`);
    }
    if (pick.key === 'aidStudy') {
      const sp = conjurer.items.get(pick.spell);
      if (!sp) return say('No spell chosen.');
      const used = sp.getFlag(FLAG, 'aidStudyUsed') ?? [];
      if (!Conjuring.aidStudyAllowed(used, s.id)) ui.notifications.warn(`${s.name} has already helped with ${sp.name}: one spirit, one time (p.187). Recorded anyway.`);
      await sp.setFlag(FLAG, 'aidStudy', { spiritId: s.id, spiritName: s.name, dice: Conjuring.aidStudyDice(s.force) });
      return say(`<b>${Conjuring.aidStudyDice(s.force)}</b> dice for learning ${esc(sp.name)}: they fill the “Aid Study” box in the Learn a spell window (p.187).`);
    }
    if (pick.key === 'sustaining') {
      const list = conjurer.system.sustainedSpells ?? [];
      const e = list.find(x => x.id === pick.held);
      if (!e) return say('No sustained spell chosen — start one on the Magic tab first, then ask again.');
      const how = pick.mode === 'bound'
        ? `bound for ${Conjuring.boundDays(s.force)} days; each day or part of one takes 1 Force from it for good, and at 0 it is consumed. Releasing it ends the spell, and the spirit is gone for good (p.187)`
        : `${Conjuring.sustainTurns(s.force)} Combat Turns, one per point of Force; take over before it vanishes or the spell goes with it (p.187)`;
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
      await spirit.setFlag(FLAG, 'conjurerRef', actorRef(to));
      await spirit.setFlag(FLAG, 'conjurerId', to.id);
      return say(`It now obeys <b>${esc(to.name)}</b> as its master. A mundane may be master but cannot use elementals to cast spells (p.187).`);
    }
    return say('It materialises and uses its powers to some end (p.187); its form and what it does are the GM’s to run.');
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
    const r = Conjuring.aidSpend(aid.force, want);
    if (r.vanished) {
      await actor.unsetFlag(FLAG, 'aidSorcery');
      ui.notifications.info(`${aid.spiritName} vanishes at Force 0 — call it again with an Exclusive Complex Action to have it back at full Force (p.187).`);
    } else await actor.setFlag(FLAG, 'aidSorcery', { ...aid, force: r.left });
    return { dice: r.dice, parts: [`${aid.spiritName} +${r.dice}`] };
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
