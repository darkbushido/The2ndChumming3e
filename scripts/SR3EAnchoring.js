/**
 * Anchoring in play · MitS pp.70-72, 45, 169 (TODO 392). The arithmetic is `scripts/data/anchoring.mjs`; this is the dialogs,
 * the rolls and the cards. ⚠ Offer, never apply: every roll, every Drain and every write to the focus is a click, and nothing
 * is refused — an anchor holding too much Force, a spell the caster does not know, an unbonded focus, are said and left alone.
 *
 * The stored spell lives on the focus item (`system.anchor`). Linking: cast (dice only noted), Linking Test (Sorcery + Spell
 * Pool, TN = Force, +2 on the one retry), Linking Drain. Triggering: the anchor "casts" with the dice noted at linking, and the
 * OWNER resists the stored spell's Drain then (the ordinary spell result card offers it, with the owner as caster).
 */
import { Anchoring } from './data/anchoring.mjs';
import { Foci } from './data/foci.mjs';
import { actorRef, actorFrom } from './data/actor-ref.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (el, sel, dflt = 0) => { const v = parseInt(el?.querySelector?.(sel)?.value, 10); return Number.isFinite(v) ? v : dflt; };
const field = (id, label, value, extra = '') => `<label style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:3px 0">
  <span>${label}</span><input type="number" id="${id}" value="${value}" ${extra} style="width:60px"/></label>`;
const card = (actor, header, body) => ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }),
  content: `<div class="sr-roll-card"><div class="sr-roll-header">${header}</div>${body}</div>`, style: CONST.CHAT_MESSAGE_STYLES.ROLL });
const skillRating = (actor, re) => actor.items.find(i => i.type === 'skill' && re.test(i.name))?.system?.rating ?? 0;
// ⚠ Not a bare `{}`: Foundry merges an object field, so an empty one changes nothing and the spell stayed in the anchor (found live 2026-12-25).
const emptied = () => foundry.data.operators.ForcedReplacement.create({});
const json = o => JSON.stringify(o).replace(/'/g, '&#39;');
const drainBtn = (actor, label, payload) => `<div class="sr-soak-action"><button class="sr-drain-btn" data-payload='${json({ actorId: actorRef(actor), ...payload })}'>⚡ ${esc(actor.name)}: ${label}</button></div>`;

export const SR3EAnchoring = {
  /** The anchor foci an actor carries, read for the rules (with `.item`). */
  list(actor) { return game.sr3e.SR3EFoci.list(actor).filter(f => Anchoring.isAnchorKind(f.kind)); },

  /** Does the character know the technique? Said, never refused (a mundane may USE a prepared anchor — p.70). */
  knows(actor) { return game.sr3e.SR3EMetamagic.knows(actor, 'anchoring'); },

  /** The Foci block's extra line for an anchor row. */
  rowHtml(f) {
    const linked = Anchoring.isActive(f.anchor);
    const btn = (act, text, title) => `<button type="button" data-action="${act}" data-item-id="${f.id}" title="${esc(title)}">${text}</button>`;
    return `<div class="sr-bd-note" style="margin:0 0 4px 22px">⚓ ${esc(Anchoring.describe(f.anchor))}${linked ? ' · <strong>active — dual-natured, can be attacked in astral combat</strong>' : ''}
      ${linked ? btn('anchorTrigger', '⚡ Trigger', 'The anchor casts its stored spell with the dice noted at linking (MitS p.71)') + btn('anchorOff', '⏹ Turn off', 'Deactivate it: an expendable anchor is used up, a reusable one must be linked again (p.71)')
        + btn('anchorDefeated', '⚔ Astral defeat', 'The anchor was beaten or killed in astral combat (p.71)') : ''}
      ${!f.destroyed ? btn('anchorLink', linked ? '🔗 Re-link…' : '🔗 Link a spell…', 'Cast the spell (dice only noted) and make the Linking Test (p.71)') : ''}</div>`;
  },

  /** The spells an actor knows, for the dialog. */
  _spells(actor) { return actor.items.filter(i => i.type === 'spell'); },

  /* ── Linking · p.71 ─────────────────────────────────────────────── */

  async link(actor, itemId) {
    const item = actor.items.get(itemId);
    const f = SR3EAnchoring.list(actor).find(x => x.id === itemId);
    if (!item || !f) return;
    const spells = SR3EAnchoring._spells(actor);
    const sorcery = skillRating(actor, /^sorcery/i);
    const pool = Math.max(0, (actor.system.derived?.availableSpellPool ?? 0));
    const opt = (list, sel = '') => list.map(s => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.name)}</option>`).join('');
    const detects = spells.filter(s => /detection/i.test(s.system?.category ?? ''));
    if (!spells.length) { ui.notifications.warn(`${actor.name} knows no spells to anchor.`); return; }
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Link a spell to ${item.name}` },
      content: `<div style="font-size:12px">
        <p style="margin:0 0 6px">One Exclusive magical activity (MitS p.71). The spell is cast now only to note its dice; its Drain comes when the anchor goes off. Anchor Force ${f.force}. ${f.bonded ? '' : '<span style="color:var(--sr-amber)">⚠ Not bonded yet — bond it with Karma first (pp.45, 71).</span>'}</p>
        <label>Spell <select id="an-spell" style="width:100%">${opt(spells)}</select></label>
        ${field('an-force', 'Its Force', 1, 'min="1"')}
        ${field('an-cast', 'Dice noted for the cast (Sorcery + Spell Pool + foci…)', sorcery, 'min="1"')}
        ${field('an-castpool', '…of which Spell Pool (spent now)', 0, 'min="0"')}
        <label>Detection-spell trigger <select id="an-det" style="width:100%"><option value="">— none (itself or the holder) —</option>${opt(detects)}</select></label>
        ${field('an-detforce', 'Its Force', 1, 'min="1"')}
        ${field('an-detdice', 'Dice noted for the detection spell', 0, 'min="0"')}
        <label>Trigger words or action <input type="text" id="an-trigger" style="width:100%" placeholder="a key word, or touch, or what the detection spell senses"/></label>
        ${field('an-lsorc', `Sorcery left for the Linking Test (of ${sorcery})`, 0, 'min="0"')}
        ${field('an-lpool', `Spell Pool for the Linking Test (${pool} available)`, 0, 'min="0"')}
        <p id="an-note" style="color:var(--sr-muted);margin:4px 0 0"></p></div>`,
      render: (_e, d) => {
        const el = d.element, upd = () => {
          const cap = Anchoring.capacity(f.force, num(el, '#an-force', 1), el.querySelector('#an-det').value ? num(el, '#an-detforce', 0) : 0);
          el.querySelector('#an-note').textContent = `Holds ${cap.total} of ${cap.max} Force${cap.ok ? '' : ' — over the anchor’s Force; your GM’s call'}. Linking Test TN = the spell’s Force, +2 on the retry.`;
        };
        el.querySelectorAll('input,select').forEach(i => i.addEventListener('input', upd));
        const sel = el.querySelector('#an-spell');
        const pre = () => { const s = actor.items.get(sel.value); el.querySelector('#an-force').value = s?.system?.force || 1; upd(); };
        sel.addEventListener('change', pre); pre();
      },
      buttons: [
        { label: 'Roll the Linking Test', action: 'go', default: true, callback: (_e, _b, d) => {
          const el = d.element, det = actor.items.get(el.querySelector('#an-det').value);
          const spell = actor.items.get(el.querySelector('#an-spell').value);
          out = { spell, det, force: Math.max(1, num(el, '#an-force', 1)), cast: Math.max(1, num(el, '#an-cast', 1)), castPool: num(el, '#an-castpool'),
            detForce: det ? Math.max(1, num(el, '#an-detforce', 1)) : 0, detDice: det ? num(el, '#an-detdice') : 0,
            trigger: el.querySelector('#an-trigger')?.value.trim() ?? '', lSorc: num(el, '#an-lsorc'), lPool: num(el, '#an-lpool') };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out?.spell) return;
    const cap = Anchoring.capacity(f.force, out.force, out.detForce);
    if (!cap.ok) ui.notifications.warn(`${item.name} holds Force ${f.force}; ${out.spell.name} [F${out.force}]${out.det ? ` + ${out.det.name} [F${out.detForce}]` : ''} is ${cap.total} — the GM's call (MitS p.70).`);
    if (!f.bonded) ui.notifications.warn(`${item.name} is not bonded — only a bonded anchor can be charged (p.71).`);
    if (!SR3EAnchoring.knows(actor)) ui.notifications.warn(`${actor.name} does not know Anchoring — only an initiate who does can link a spell (p.70).`);
    // Spell Pool is paid for on the grant (never the request): the cast's pool dice, the detection spell's, and the Linking Test's.
    const wantPool = out.castPool + out.lPool;
    const spent = wantPool > 0 ? await actor.spendSpellPool(wantPool) : 0;
    if (spent < wantPool) ui.notifications.warn(`${actor.name} has only ${spent} Spell Pool left — the Linking Test uses what was paid for.`);
    const linkPool = Math.max(0, spent - Math.min(out.castPool, spent));
    const dice = Anchoring.linkDice(out.lSorc, linkPool);
    if (dice < 1) { ui.notifications.warn('No dice left for the Linking Test — keep some Sorcery or Spell Pool back (p.71).'); return; }
    const pending = { itemId, spellId: out.spell.id, spellName: out.spell.name, force: out.force, dice: out.cast, castPool: out.castPool,
      detection: out.det ? { name: out.det.name, id: out.det.id, force: out.detForce, dice: out.detDice, drainStr: out.det.system?.drain ?? '' } : null,
      trigger: out.trigger, drainStr: out.spell.system?.drain ?? '', spellType: out.spell.system?.type ?? '', spellTarget: out.spell.system?.target ?? '',
      category: out.spell.system?.category ?? '', duration: out.spell.system?.duration ?? '' };
    const shift = game.sr3e.SR3EActor.spellTNShift(actor);
    await game.sr3e.SR3EActor.rollThen(actor, dice, Anchoring.linkTN(out.force, 1) + shift, {
      label: `🔗 ${actor.name} — Linking Test, ${out.spell.name} → ${item.name} (TN ${Anchoring.linkTN(out.force, 1) + shift})`,
      followUp: { kind: 'anchorLink', ctx: { actorRef: actorRef(actor), pending, attempt: 1, shift } },
    });
  },

  /** The Linking Test's result (follow-up `anchorLink`). */
  async _linkRolled(ctx, result) {
    const actor = actorFrom(ctx.actorRef);
    if (!actor) return;
    const allOnes = result.dice.length > 0 && result.dice.every(d => d.isOne);
    const o = Anchoring.linkOutcome({ successes: result.successes, allOnes, attempt: ctx.attempt });
    const p = ctx.pending;
    const item = actor.items.get(p.itemId);
    if (o.retry) {
      // A failed Linking Test must be tried again AT ONCE with whatever Sorcery / Spell Pool is left, at +2 (p.71).
      let retry = null;
      await foundry.applications.api.DialogV2.wait({
        window: { title: 'Linking Test failed — try again' },
        content: `<p style="font-size:12px">No success. You must try again at once with the Sorcery and Spell Pool dice you have left, at TN ${Anchoring.linkTN(p.force, 2) + ctx.shift} (+2) — a second failure leaves the spell unlinked and owes both Drains (MitS p.71).</p>
          ${field('an-rs', 'Sorcery dice left', 0, 'min="0"')}${field('an-rp', 'Spell Pool dice left', 0, 'min="0"')}`,
        buttons: [
          { label: 'Try again', action: 'go', default: true, callback: (_e, _b, d) => { retry = { s: num(d.element, '#an-rs'), p: num(d.element, '#an-rp') }; } },
          { label: 'Give up (counts as failing twice)', action: 'no' },
        ],
      });
      if (retry) {
        const spent = retry.p > 0 ? await actor.spendSpellPool(retry.p) : 0;
        const dice = Anchoring.linkDice(retry.s, spent);
        if (dice > 0) {
          return game.sr3e.SR3EActor.rollThen(actor, dice, Anchoring.linkTN(p.force, 2) + ctx.shift, {
            label: `🔗 ${actor.name} — Linking Test, second try (TN ${Anchoring.linkTN(p.force, 2) + ctx.shift})`,
            followUp: { kind: 'anchorLink', ctx: { ...ctx, attempt: 2 } },
          });
        }
      }
      return SR3EAnchoring._linkFailed(actor, { ...ctx, attempt: 2 }, { destroyed: false });   // giving up is the second failure: both Drains
    }
    if (o.destroyed) return SR3EAnchoring._linkFailed(actor, ctx, { destroyed: true, owesSpellDrain: o.owesSpellDrain });
    if (!o.linked) return SR3EAnchoring._linkFailed(actor, ctx, { destroyed: false });
    // Linked: write the stored spell (a click already happened — this is the owner's own roll) and offer the Linking Drain.
    const det = p.detection ? game.sr3e.SR3EItem.parseDrainFormula(p.detection.drainStr, p.detection.force, null) : null;
    const drain = Anchoring.linkingDrain({ anchorForce: Foci.currentForce(SR3EAnchoring.list(actor).find(x => x.id === p.itemId)), detection: det });
    await item?.update({ 'system.anchor': { ...p, linkedAt: Date.now(), triggered: false }, 'system.anchorOwnerRef': actorRef(actor), 'system.focusActive': true });
    await card(actor, `🔗 ${esc(item?.name ?? 'Anchor')} — ${esc(p.spellName)} linked`,
      `<div class="sr-staging-result">${result.successes} success${result.successes === 1 ? '' : 'es'}: <strong>${esc(p.spellName)}</strong> [F${p.force}] is stored with <strong>${p.dice}</strong> dice${p.detection ? `, triggered by ${esc(p.detection.name)} [F${p.detection.force}] (${p.detection.dice} dice)` : ''}${p.trigger ? `; trigger: ${esc(p.trigger)}` : ''}. The anchor is now <strong>active</strong> and dual-natured.</div>
       <div class="sr-roll-meta">Linking Drain ${drain.tn}${drain.level} (${drain.withDetection ? `the detection spell's code, + half the anchor's Force on the Power, +2 Levels` : `half the anchor's Force, Moderate`}). The stored spell's own Drain is not taken now — it comes when the anchor goes off (MitS p.71).</div>
       ${drainBtn(actor, `Resist Linking Drain (${drain.tn}${drain.level})`, { drainStr: '', force: p.force, sorceryRating: 0, spellName: `Linking ${p.spellName}`, drainIsPhysical: SR3EAnchoring._physical(actor, p.force, p.detection?.force),
        drainTNOverride: drain.tn, drainLevel: drain.level })}`);
  },

  /** Drain is Physical when the Force exceeds Magic (SR3 p.181); the spell's own Force is taken for the Linking Drain too — a ruling (the book is silent). */
  _physical(actor, force, detForce = 0) {
    const magic = game.sr3e.SR3EActor.skillMagic(actor.system.attributes ?? {});
    return Math.max(Number(force) || 0, Number(detForce) || 0) > magic;
  },

  async _linkFailed(actor, ctx, { destroyed = false } = {}) {
    const p = ctx.pending;
    const item = actor.items.get(p.itemId);
    const f = SR3EAnchoring.list(actor).find(x => x.id === p.itemId);
    if (destroyed) await item?.update({ 'system.focusDestroyed': true, 'system.focusActive': false, 'system.anchor': emptied() });
    const det = p.detection ? game.sr3e.SR3EItem.parseDrainFormula(p.detection.drainStr, p.detection.force, null) : null;
    const drain = Anchoring.linkingDrain({ anchorForce: f?.force ?? 0, detection: det });
    const spellDrain = `${drainBtn(actor, `Resist the spell's Drain (${esc(p.spellName)})`, { drainStr: p.drainStr, force: p.force, sorceryRating: skillRating(actor, /^sorcery/i), spellName: p.spellName,
      drainIsPhysical: SR3EAnchoring._physical(actor, p.force), spellCategory: p.category })}`;
    const second = ctx.attempt >= 2 || destroyed;
    await card(actor, `🔗 ${esc(p.spellName)} — not linked`,
      `<div class="sr-staging-result">${destroyed ? 'All 1s: the anchor is destroyed (MitS p.71). ' : ''}The spell is <strong>not linked</strong>${second ? ' — both Drains are owed now: the spell\'s and the Linking Test\'s' : ''} (p.71).</div>
       ${second && !destroyed ? spellDrain : ''}
       ${drainBtn(actor, `Resist Linking Drain (${drain.tn}${drain.level})`, { drainStr: '', force: p.force, sorceryRating: 0, spellName: `Linking ${p.spellName}`, drainIsPhysical: SR3EAnchoring._physical(actor, p.force, p.detection?.force),
        drainTNOverride: drain.tn, drainLevel: drain.level })}
       ${destroyed ? spellDrain : ''}`);
  },

  /* ── Triggering · p.71 ─────────────────────────────────────────────── */

  async trigger(actor, itemId) {
    const item = actor.items.get(itemId);
    const f = SR3EAnchoring.list(actor).find(x => x.id === itemId);
    const a = f?.anchor;
    if (!item || !Anchoring.isActive(a)) { ui.notifications.warn('Nothing is linked to that anchor.'); return; }
    const spell = actor.items.get(a.spellId) ?? actor.items.find(i => i.type === 'spell' && i.name === a.spellName);
    const rows = game.sr3e.sceneFirst(game.actors.filter(x => (x.type === 'character' || x.type === 'npc') && game.sr3e.isLiveActor(x)));
    const detect = !!a.detection?.name;
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${item.name} — trigger` },
      content: `<div style="font-size:12px">
        <p style="margin:0 0 6px">${esc(a.spellName)} [F${a.force}], <strong>${a.dice}</strong> dice noted at linking. The anchor is the caster: it can aim at ${esc(Anchoring.targeting(a))}. The owner's Drain for the spell comes after (MitS p.71).</p>
        <div style="max-height:160px;overflow:auto">${rows.map(r => `<label style="display:flex;gap:6px"><input type="checkbox" class="an-t" value="${actorRef(r)}" ${r.id === actor.id ? 'checked' : ''} style="appearance:auto;-webkit-appearance:checkbox"/> ${esc(r.name)}</label>`).join('')}</div>
        <label>Damage Level (a damaging spell) <select id="an-lvl">${['L', 'M', 'S', 'D'].map(l => `<option ${l === 'M' ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        ${detect ? `<p style="color:var(--sr-muted)">The detection spell is rolled by the card for what it senses: ${a.detection.dice} dice (MitS p.71).</p>` : ''}
        </div>`,
      buttons: [
        { label: 'Trigger', action: 'go', default: true, callback: (_e, _b, d) => {
          out = { targets: [...d.element.querySelectorAll('.an-t:checked')].map(i => i.value), level: d.element.querySelector('#an-lvl')?.value ?? 'M' };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out) return;
    const targets = out.targets.map(r => actorFrom(r)).filter(Boolean);
    if (!targets.length) { ui.notifications.warn('Pick a target (the anchor can always aim at itself or its holder).'); return; }
    if (!detect && targets.length > 1) ui.notifications.warn('Without a detection spell the anchor can only target itself or its holder (p.71) — rolled anyway.');
    const Item = game.sr3e.SR3EItem;
    const force = a.force;
    const primary = targets[0];
    const parsed = Item._parseSpellTarget(a.spellTarget, primary, force, a.spellType, { spellName: a.spellName });
    const shield = game.sr3e.SR3EActor.shieldingOn(actorRef(primary));
    const tn = Math.max(2, parsed.tn + shield.tn);
    const isStun = spell ? Item.spellDealsStun(spell) : false;
    const damaging = /^\s*(combat|elemental)/i.test(a.category ?? '');
    const damageBase = { power: force, level: out.level, isStun };
    const drainForce = force;
    const context = {
      attackerActorId: actorRef(actor), targetActorIds: targets.map(t => actorRef(t)), focusTarget: null, willingTargetIds: [],
      touch: /^\s*T/i.test(spell?.system?.range ?? ''), spellId: spell?.id ?? a.spellId, spellName: a.spellName, force,
      spellType: a.spellType, spellTarget: a.spellTarget, isElemental: /^\s*elemental/i.test(a.category ?? ''), areaNotes: [], isFling: false, isClout: false,
      isCombatSpell: /^\s*combat\s*$/i.test(a.category ?? ''), flingNote: '', isAoE: false, aoeRegionId: null, aoeMarkerId: null,
      tnSource: `anchor, ${primary.name}`, targetTNs: Object.fromEntries(targets.map(t => [actorRef(t), Math.max(2, Item._parseSpellTarget(a.spellTarget, t, force, a.spellType, { spellName: a.spellName }).tn)])),
      castTN: tn, rawDamage: `${force}${out.level}`, damageBase, drainStr: a.drainStr ?? '', drainForce, limitDrainNote: '', limitWarnings: [],
      drainLevel: damaging ? out.level : null, sorceryRating: skillRating(actor, /^sorcery/i), drainIsPhysical: SR3EAnchoring._physical(actor, force),
      spellPoolForDrain: Math.max(0, actor.system.derived?.availableSpellPool ?? 0), committedDodgeDice: 0, sustainTN: 0, multiDrain: 0,
      duration: a.duration ?? '', targetNames: targets.map(t => t.name).join(', '), noDamage: !damaging, category: a.category, bookPage: spell?.system?.bookPage, senseNote: '',
      isDetection: false, anchor: { itemId, owner: actorRef(actor) },
    };
    await card(actor, `⚓ ${esc(item.name)} goes off`,
      `<div class="sr-roll-meta">${esc(a.spellName)} [F${a.force}] at ${esc(context.targetNames)}, rolled with the <strong>${a.dice}</strong> dice noted at linking. ${/^\s*[sp]/i.test(a.duration ?? '') ? 'If it is sustained, the anchor holds it: when you mark it sustained, tick “held by a focus” — it costs the owner no TN (p.71).' : ''}</div>`);
    // Instant, or an expendable anchor: it is used up once it goes off — offered at the end (Turn off), never done for you.
    await actor.rollPool(Math.max(1, Anchoring.triggerDice(a)), tn, `⚓ ${item.name}: ${a.spellName} [F${force}] → ${context.targetNames}`, {
      isSpellRoll: true, edgeSkill: '', spellContext: context, rawDamage: context.rawDamage, damageBase, attackerActorId: actorRef(actor),
      targetActorId: actorRef(primary), skipWoundMod: true,
    });
    await item.update({ 'system.anchor.triggered': true });
  },

  /* ── Turning off, astral defeat · p.71 ─────────────────────────── */

  async turnOff(actor, itemId) {
    const item = actor.items.get(itemId);
    const f = SR3EAnchoring.list(actor).find(x => x.id === itemId);
    if (!item || !f) return;
    const a = f.anchor;
    const after = Anchoring.afterUse({ reusable: Anchoring.isReusable(f.kind) });
    await item.update({ 'system.anchor': emptied(), ...(after.burnedOut ? { 'system.focusDestroyed': true, 'system.focusActive': false } : {}) });
    await card(actor, `⏹ ${esc(item.name)} turned off`,
      `<div class="sr-staging-result">${after.burnedOut ? 'An expendable anchor is <strong>used up</strong> once it is deactivated.' : 'A reusable anchor must have its spell <strong>linked again</strong> before it can be triggered (MitS p.71).'}</div>
       ${SR3EAnchoring._drainStillOwed(actor, a)}`);
  },

  /** Deactivated or destroyed before it ever went off: the owner takes the stored spell's Drain all the same (MitS p.71). '' otherwise. */
  _drainStillOwed(actor, a) {
    if (!Anchoring.owesDrainUnused(a)) return '';
    return `<div class="sr-roll-meta">It was never triggered, but the owner still owes the stored spell's Drain (MitS p.71).</div>
       ${drainBtn(actor, `Resist ${esc(a.spellName)} Drain`, { drainStr: a.drainStr, force: a.force, sorceryRating: skillRating(actor, /^sorcery/i), spellName: a.spellName, drainIsPhysical: SR3EAnchoring._physical(actor, a.force), spellCategory: a.category })}`;
  },

  async defeated(actor, itemId) {
    const item = actor.items.get(itemId);
    const f = SR3EAnchoring.list(actor).find(x => x.id === itemId);
    if (!item || !f || !Anchoring.isActive(f.anchor)) return;
    let killed = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Anchor in astral combat' },
      content: '<p style="font-size:12px">An active anchor can be attacked in astral combat; the spell itself cannot (MitS p.71). Was it merely defeated, or killed?</p>',
      buttons: [
        { label: 'Defeated', action: 'd', default: true, callback: () => { killed = false; } },
        { label: 'Killed (enchantment gone for good)', action: 'k', callback: () => { killed = true; } },
        { label: 'Cancel', action: 'x' },
      ],
    });
    if (killed === null) return;
    const r = Anchoring.whenDefeated({ duration: f.anchor.duration, killed });
    if (killed) await item.update({ 'system.focusDestroyed': true, 'system.focusActive': false, 'system.anchor': emptied() });
    await card(actor, `⚔ ${esc(item.name)} in astral combat`,
      `<div class="sr-staging-result">${killed ? 'The anchor is <strong>killed</strong>: it loses its enchantment permanently.' : r.triggers ? `Defeated — the instant spell <strong>${esc(f.anchor.spellName)}</strong> goes off now.` : `Defeated — the linked ${esc(f.anchor.spellName)} is <strong>lost</strong>.`}</div>
       ${r.triggers ? `<div class="sr-roll-meta">Use ⚡ Trigger to roll it (its Drain is the owner's). The anchor stays linked until you turn it off.</div>` : SR3EAnchoring._drainStillOwed(actor, f.anchor)}`);
    if (!killed && r.lost) await item.update({ 'system.anchor': emptied() });
  },
};
