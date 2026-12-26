/**
 * Edges and Flaws on a character · TODO 432, SRComp pp.15-31 (and Ambidexterity, CC p.96).
 *
 * The rules are `scripts/data/edges-flaws.mjs`; the markup is `edges-flaws-view.mjs`; this file is the Foundry side: the sheet's
 * tab and its wiring, adding from the catalogue or a dropped compendium entry, buying a Flaw off with Good Karma through the
 * Ledger, and the offers play makes (Hung Out to Dry, Bad Reputation, the insect Queen's Mental Flaws).
 *
 * ⚠ Warn, never refuse; offer, never apply. A Flaw the book hands out in play is OFFERED to the GM in a dialog and added only on
 * Confirm; a player's buy-off is a request card the GM answers; every value stays editable on the item.
 */
import { EdgesFlaws } from './data/edges-flaws.mjs';
import { EdgesFlawsView } from './data/edges-flaws-view.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';

const NS = 'The2ndChumming3e';
const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
const payloadAttr = o => JSON.stringify(o).replace(/'/g, '&#39;');
const say = (actor, html) => ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), style: CONST.CHAT_MESSAGE_STYLES.OTHER,
  content: `<div class="sr-roll-card">${html}</div>` });

export class SR3EEdgesFlaws {
  /* ── What the rest of the system reads ─────────────────────────────────────────────────────────────────── */

  /** The facts the book's price variants and restrictions turn on. */
  static facts(actor) {
    const sys = actor?.system ?? {};
    const magic = sys.attributes?.magic?.base ?? sys.attributes?.magic?.value ?? 0;
    return {
      awakened: !!sys.magicType && magic > 0,
      rigger: !!sys.derived?.vcrActive,
      decker: [...(actor?.items ?? [])].some(i => i.type === 'cyberdeck'),
      metatype: sys.metatype ?? '',
    };
  }

  static rows(actor) { return EdgesFlaws.rows(actor?.items); }

  /** The summary `prepareDerivedData` stores on `system.derived.edgeFlaw`, computed fresh when asked cold. */
  static summary(actor) {
    return actor?.system?.derived?.edgeFlaw ?? EdgesFlaws.summarize(SR3EEdgesFlaws.rows(actor));
  }

  /** A roll's context, from the options `rollSkill` and the other flows pass to `rollPool`. */
  static contextOf(options = {}) {
    return {
      skill: EdgesFlaws.skillOf(options), category: options.skillCategory ?? '', skillType: options.skillType ?? '',
      defaulting: !!options.defaulting, perception: !!options.perceptionTest || !!options.isAssensingRoll,
      combat: !!options.isWeaponRoll || !!options.isMelee || !!options.combatTest, social: !!options.socialTest, computer: !!options.computerTest,
    };
  }

  /** The target-number change for one roll, and its note — called from `rollPool`. */
  static tnFor(actor, options = {}) {
    const rows = SR3EEdgesFlaws.rows(actor);
    if (!rows.length) return { value: 0, note: '' };
    const ctx = SR3EEdgesFlaws.contextOf(options);
    const mod = EdgesFlaws.tnMod(rows, ctx);
    // A line with no number (Water Sprite on a swimming roll, TODO 434) rides the same label.
    return { value: mod.value, note: [EdgesFlaws.tnNote(mod), ...EdgesFlaws.rollNotes(rows, ctx)].filter(Boolean).join('; ') };
  }

  /** Dice from Codeslinger / Cracker / Codeblock / Choker on a System Test or hacking action (SRComp p.28, TODO 434). `{ dice, note }`. */
  static matrixFor(actor, ctx = {}) {
    const m = EdgesFlaws.matrixDice(SR3EEdgesFlaws.rows(actor), ctx);
    return { dice: m.dice, note: EdgesFlaws.matrixNote(m) };
  }

  /**
   * ⚡ The Surprise Test (SR3 p.109): Reaction dice against TN 4 (-2 for an ambusher who waited), with Lightning Reflexes' Reaction,
   * Combat Paralysis' +2 and Deaf's +4 (SRComp pp.20, 22, 19) and any adept Surprise bonus. Every number is editable; the card says what
   * more successes than an opponent means, and the GM rules the rest.
   */
  static async surpriseTest(actor) {
    if (!actor) return null;
    const rows = SR3EEdgesFlaws.rows(actor);
    const re = actor.system?.attributes?.reaction;
    const reaction = Math.max(re?.value ?? 0, re?.base ?? 0);
    const adept = game.sr3e.SR3EActor.situationalBonus(actor.system?.derived?.situationalBonuses ?? [], 'surprise');
    const base = EdgesFlaws.surpriseTest(rows, { reaction, extraDice: adept.dice, extraTN: adept.tn });
    let pick = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `⚡ Surprise Test — ${actor.name}` },
      content: `<p style="font-size:12px">Reaction dice against Target Number 4 (SR3 p.109); an ambusher who delayed to lie in wait gets −2. More successes than an opponent
          means ${esc(actor.name)} can act against him; the same or fewer, no.</p>
        <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="sr-su-amb"/> Ambusher (delayed actions) −2</label>
        ${base.note || adept.labels.length ? `<p style="font-size:12px;color:var(--sr-gold)">⚖ ${esc([base.note, ...adept.labels].filter(Boolean).join('; '))}</p>` : ''}
        <label>Dice <input type="number" id="sr-su-dice" value="${base.dice}" min="0" max="40" style="width:56px"/></label>
        <label style="margin-left:10px">Target Number <input type="number" id="sr-su-tn" value="${base.tn}" min="2" max="30" style="width:56px"/></label>`,
      buttons: [
        { label: '🎲 Roll', action: 'roll', default: true, callback: (_e, _b, d) => {
          const q = s => d.element.querySelector(s);
          pick = { dice: Math.max(0, parseInt(q('#sr-su-dice').value) || 0), tn: Math.max(2, parseInt(q('#sr-su-tn').value) || 4) };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_event, dialog) => {
        const root = dialog.element;
        root.querySelector('#sr-su-amb')?.addEventListener('change', ev => {
          const t = EdgesFlaws.surpriseTest(rows, { reaction, ambusher: ev.target.checked, extraDice: adept.dice, extraTN: adept.tn });
          root.querySelector('#sr-su-tn').value = t.tn;
        });
      },
    });
    if (!pick) return null;
    return actor.rollPool(pick.dice, pick.tn, `⚡ ${actor.name} — Surprise Test (SR3 p.109)`, {
      skipEdgeFlaw: true,   // the Edges and Flaws are already in the dice and the TN above
      footerNote: '{successes} successes — compare with each opponent: more successes than he rolled, and you can act against him (SR3 p.109).',
      followUp: game.sr3e.SR3ESurprise?.followUp(actor),   // TODO 440 — remembered for the Combat Turn
    });
  }

  /**
   * 🎲 Daredevil (SRComp p.29): the extra Karma Pool point, once a session, only for a heroic risk, never burned. **Use the point** only
   * posts a request card; the GM's ✅ on it adds the point to the Karma Pool (a Ledger line) and ticks "Used this session" (TODO 434's follow-up,
   * the maintainer 2026-12-18). Nothing is written without that click, and its result card carries a GM ↺ that takes the point back.
   */
  static async useDaredevil(item) {
    const actor = item?.actor;
    if (!actor) return false;
    const g = EdgesFlaws.daredevilGrant({ used: !!item.system.active, pool: actor.system?.karmaPool ?? 0 });
    if (!g.ok) { ui.notifications.warn(`${actor.name}: ${g.warnings[0]}`); return false; }
    const pl = { kind: 'daredevil', actorId: actorRef(actor), itemId: item.id };
    await say(actor, `<div class="sr-roll-header">🎲 ${esc(actor.name)} — Daredevil</div>
      <div class="sr-roll-result">Asks for the extra Karma Pool point, for a heroic risk. It is gone for the session and can never be burned (SRComp p.29).</div>
      <button type="button" class="sr-edgeflaw-btn" data-payload='${payloadAttr(pl)}'>✅ Add 1 Karma Pool point and mark it used (GM)</button>
      <div class="sr-roll-meta" style="font-size:11px">The Pool is ${g.from} now. Nothing changes until the GM presses this; the GM decides whether the risk is heroic enough.</div>`);
    ui.notifications.info('The GM has been asked to confirm the point.');
    return true;
  }

  /** The GM's ✅: +1 Karma Pool through the Ledger, the box ticked, and a card with the ↺. Stale clicks re-read the actor. */
  static async grantDaredevil(pl) {
    const actor = actorFrom(pl.actorId);
    const item = actor?.items?.get(pl.itemId);
    if (!actor || !item) { ui.notifications.warn('That Daredevil Edge is gone.'); return false; }
    const g = EdgesFlaws.daredevilGrant({ used: !!item.system.active, pool: actor.system?.karmaPool ?? 0 });
    if (!g.ok) { ui.notifications.warn(`${actor.name}: ${g.warnings[0]}`); return false; }
    await actor.update({ 'system.karmaPool': g.to }, { ledgerReason: 'Daredevil: the session\'s extra Karma Pool point (SRComp p.29)' });
    await item.update({ 'system.active': true });
    await say(actor, `<div class="sr-roll-header">🎲 ${esc(actor.name)} — Daredevil</div>
      <div class="sr-roll-result">+1 Karma Pool point (${g.from} → ${g.to}), for this heroic risk (SRComp p.29). It is marked used for the session and can never be burned.</div>
      <button type="button" class="sr-edgeflaw-btn" data-payload='${payloadAttr({ kind: 'daredevilUndo', actorId: pl.actorId, itemId: pl.itemId })}'>↺ Take the point back (GM)</button>
      <div class="sr-roll-meta" style="font-size:11px">The point is a Ledger line on the 📒. It lasts this session only: at the end of it take it off the Pool (↺ here, if it was never spent) and clear "Used this session".</div>`);
    return true;
  }

  /**
   * The session ends (SRComp p.29, the maintainer 2026-12-20): the GM's Refresh Karma Pools, or a cleared "Used this session" box, takes the
   * session's point off the Pool as a Ledger line. `boxAlreadyClear` is the hand-cleared case (the hook); otherwise the box is cleared here.
   * Never below 0; nothing happens for an Edge never used. Called by whoever performs the GM action, so it needs no GM routing of its own.
   */
  static async endDaredevilSession(actor, { boxAlreadyClear = false, why = 'the session ended' } = {}) {
    const dd = EdgesFlaws.daredevil(SR3EEdgesFlaws.rows(actor));
    if (!dd.has) return false;
    const item = actor.items.find(i => i.id === dd.id) ?? [...actor.items].find(i => EdgesFlaws.daredevil(EdgesFlaws.rows([i])).has);
    const g = EdgesFlaws.daredevilSessionEnd({ has: true, used: boxAlreadyClear || dd.used, pool: actor.system?.karmaPool ?? 0 });
    if (!g.clearBox) return false;
    if (g.ok) await actor.update({ 'system.karmaPool': g.to }, { ledgerReason: `Daredevil's point ends with the session — ${why} (SRComp p.29)` });
    if (item && item.system.active) await item.update({ 'system.active': false }, { sr3eDaredevil: true });
    if (g.ok) await say(actor, `<div class="sr-roll-result">🎲 ${esc(actor.name)}'s Daredevil point ends with the session: Karma Pool ${g.from} → ${g.to}.</div>`);
    return g.ok;
  }

  /** The GM's ↺: the point comes back off the Pool and the box is cleared, as one more Ledger line. */
  static async takeBackDaredevil(pl) {
    const actor = actorFrom(pl.actorId);
    const item = actor?.items?.get(pl.itemId);
    if (!actor || !item) { ui.notifications.warn('That Daredevil Edge is gone.'); return false; }
    const g = EdgesFlaws.daredevilTakeBack({ used: !!item.system.active, pool: actor.system?.karmaPool ?? 0 });
    if (!g.ok) { ui.notifications.warn(`${actor.name}: ${g.warnings[0]}`); return false; }
    await actor.update({ 'system.karmaPool': g.to }, { ledgerReason: 'Daredevil point taken back (SRComp p.29)' });
    await item.update({ 'system.active': false }, { sr3eDaredevil: true });
    await say(actor, `<div class="sr-roll-result">↺ ${esc(actor.name)}'s Daredevil point is taken back: Karma Pool ${g.from} → ${g.to}, "Used this session" cleared.</div>`);
    return true;
  }

  /**
   * 🧠 Jack Itch (SRComp pp.28-29, TODO 435): the GM's clock, worked out. Minutes jacked in → the itch (+1 per Willpower minutes, to every target
   * number); minutes since unjacking fade it (-1 per Willpower ÷ 2). Confirm stores the level on the Edge and ticks it active, so `tnMod` adds it to
   * every test; +8 is a WARNING of the frenzy and jacking out (said on a card, never applied). Nothing is written until Confirm.
   */
  static async jackItch(item) {
    const actor = item?.actor;
    if (!actor) return false;
    const will = Math.max(1, Math.trunc(Number(actor.system?.attributes?.willpower?.value ?? actor.system?.attributes?.willpower?.base ?? 1)) || 1);
    const was = Math.max(0, Math.trunc(Number(item.system.level) || 0));
    let out = null;
    const calc = root => {
      const jacked = Number(root.querySelector('#sr-ji-min')?.value) || 0, since = Number(root.querySelector('#sr-ji-since')?.value) || 0;
      const peak = EdgesFlaws.jackItch({ willpower: will, jacked });
      const level = since > 0 ? EdgesFlaws.jackItchFade({ willpower: will, level: peak.level, minutes: since }) : peak.level;
      return { jacked, since, peak, level };
    };
    await foundry.applications.api.DialogV2.wait({
      window: { title: `🧠 ${item.name} — ${actor.name}` },
      content: `<p style="margin:0;font-size:12px">+1 to every target number once Willpower (${will}) minutes have passed jacked in, +1 more for each further ${will} minutes; at +8 he frenzies and jacks out screaming. After unjacking it fades by 1 every ${will / 2} minutes (SRComp p.29).</p>
        <label style="display:block;margin-top:6px">Minutes jacked in: <input type="number" id="sr-ji-min" value="${was * will}" min="0" step="1" style="width:70px"/></label>
        <label style="display:block">Minutes since unjacking (0 while still jacked in): <input type="number" id="sr-ji-since" value="0" min="0" step="1" style="width:70px"/></label>
        <p id="sr-ji-out" style="font-weight:bold"></p>`,
      buttons: [
        { label: 'Set the itch', action: 'ok', default: true, callback: (_e, _b, d) => { out = calc(d.element); } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_ev, dialog) => {
        const root = dialog.element, show = () => {
          const c = calc(root);
          root.querySelector('#sr-ji-out').innerHTML = `Itch: <strong>+${c.level}</strong> to every target number${c.peak.frenzy && !c.since ? ' <span style="color:var(--sr-red)">⚠ +8: frenzy, and he jacks out screaming</span>' : c.peak.minutesToNext !== null && !c.since ? ` <span style="font-size:11px;color:var(--sr-muted)">(+${c.level + 1} in ${c.peak.minutesToNext} min)</span>` : ''}`;
        };
        root.querySelectorAll('input').forEach(i => i.addEventListener('input', show));
        show();
      },
    });
    if (!out) return false;
    await item.update({ 'system.level': out.level, 'system.active': out.level > 0 });
    await say(actor, `<div class="sr-roll-header">🧠 ${esc(actor.name)} — Jack Itch</div>
      <div class="sr-roll-result">${out.level ? `+${out.level} to every target number` : 'No itch'}${out.since ? ` (fading, ${out.since} min since unjacking)` : ` after ${out.jacked} minutes jacked in`} (SRComp p.29).</div>
      ${out.peak.frenzy && !out.since ? `<div class="sr-roll-meta" style="color:var(--sr-red)">⚠ At +8 the character frenzies and jacks out screaming. The GM decides what that means; nothing is applied.</div>` : ''}`);
    return true;
  }

  /** 🎲 Cursed Karma (SRComp p.29): each Karma Pool point spent rolls 1D6; a 1 turns on him. Said on a card, never applied. */
  static async cursedKarma(actor, points, reason = '') {
    const k = Math.max(0, Math.trunc(Number(points) || 0));
    if (!k) return null;
    const roll = await new Roll(`${k}d6`).evaluate();
    const faces = roll.dice[0]?.results?.map(r => r.result) ?? [];
    const out = EdgesFlaws.cursedKarmaOutcome(faces);
    await say(actor, `<div class="sr-roll-header">🎲 ${esc(actor.name)} — Cursed Karma</div>
      <div class="sr-roll-result" style="color:var(${out.ones ? '--sr-red' : '--sr-green'})">${faces.join(', ')} — ${esc(out.line)}</div>
      <div class="sr-roll-meta">${esc(reason)} (SRComp p.29)</div>`);
    return out;
  }

  /* ── The tab ───────────────────────────────────────────────────────────────────────────────────────────── */

  /** Attribute limit lines for the Edges and Infirm that change them. */
  static limits(actor, summary) {
    const SR3EActor = game.sr3e.SR3EActor;
    const labels = { body: 'Body', quickness: 'Quickness', strength: 'Strength', charisma: 'Charisma', intelligence: 'Intelligence', willpower: 'Willpower' };
    const keys = new Set([...(summary.attributeLimits ?? []), ...(summary.attributePoints ?? []), ...(summary.attributeMax ? ['body', 'quickness', 'strength'] : [])]);
    return [...keys].filter(k => labels[k]).map(k => ({ label: labels[k], ...EdgesFlaws.attributeLimits(k, SR3EActor.racialLimit(actor.system.metatype, k), summary) }));
  }

  /** The tab's HTML — called by the actor sheet. */
  static tabHtml(actor, { active = false } = {}) {
    const rows = SR3EEdgesFlaws.rows(actor);
    const mode = actor.system.edgeFlawMode === 'build' ? 'build' : 'priority';
    const summary = EdgesFlaws.summarize(rows);
    return EdgesFlawsView.tabHtml({
      rows, mode, active, gm: game.user.isGM, editable: actor.isOwner,
      balance: EdgesFlaws.balance(rows, { mode }),
      checks: EdgesFlaws.checks(rows, SR3EEdgesFlaws.facts(actor)),
      limits: SR3EEdgesFlaws.limits(actor, summary),
    });
  }

  /* ── Adding ────────────────────────────────────────────────────────────────────────────────────────────── */

  /** Create an Edge or Flaw on an actor from a catalogue entry. */
  static async add(actor, entry, opts = {}) {
    const data = EdgesFlaws.itemData(entry, { facts: SR3EEdgesFlaws.facts(actor), ...opts });
    const [item] = await actor.createEmbeddedDocuments('Item', [data]);
    return item;
  }

  /** The browse dialog: every entry in the default books, filterable. Resolves once the player picks (or null). */
  static async browse(actor) {
    const facts = SR3EEdgesFlaws.facts(actor);
    const rowHtml = e => {
      const price = EdgesFlaws.priceFor(e, facts);
      const opts = e.options.map(o => `<option value="${o}"${o === price ? ' selected' : ''}>${o > 0 ? '+' : ''}${o}</option>`).join('');
      return `<div class="sr-ef-pick" data-key="${e.key}" data-text="${esc(`${e.name} ${e.category} ${e.summary}`.toLowerCase())}" data-cat="${e.category}"
          style="padding:3px 4px;border-bottom:1px solid var(--sr-border);cursor:pointer">
        <label style="display:flex;gap:6px;align-items:flex-start"><input type="radio" name="sr-ef-pick" value="${e.key}"/>
          <span style="flex:1"><strong>${esc(e.name)}</strong> <span style="font-size:10px;color:var(--sr-muted)">${esc(EdgesFlaws.CATEGORIES[e.category])} · ${e.book === 'cc' ? 'CC' : 'SRComp'} p.${e.page}${e.wired === 'wired' ? ' · ⚙' : ''}</span><br/>
          <span style="font-size:11px;color:var(--sr-muted)">${esc(e.summary)}</span></span>
          <select data-pts="${e.key}" style="width:54px">${opts}</select></label></div>`;
    };
    let result = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: '⚖ Add an Edge or Flaw', resizable: true },
      position: { width: 640 },
      content: `<div style="display:flex;gap:6px;margin-bottom:6px">
          <input type="text" id="sr-ef-filter" placeholder="Filter…" style="flex:1"/>
          <select id="sr-ef-cat"><option value="">All</option>${Object.entries(EdgesFlaws.CATEGORIES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
        <div id="sr-ef-list" style="max-height:340px;overflow-y:auto">${EdgesFlaws.CATALOG.map(rowHtml).join('')}</div>
        <label style="display:block;margin-top:6px;font-size:12px"><input type="checkbox" id="sr-ef-play"/> Gained in play (it does not count toward the character-creation balance, SRComp p.16)</label>
        <label style="display:block;margin-top:2px;font-size:12px"><input type="checkbox" id="sr-ef-approved"${game.user.isGM ? ' checked' : ''}${game.user.isGM ? '' : ' disabled'}/> The GM has approved it</label>`,
      buttons: [
        { label: 'Add', action: 'add', default: true, callback: (_e, _b, dialog) => {
          const root = dialog.element;
          const key = root.querySelector('input[name="sr-ef-pick"]:checked')?.value;
          if (!key) return;
          result = { key, points: parseInt(root.querySelector(`select[data-pts="${key}"]`)?.value),
            origin: root.querySelector('#sr-ef-play')?.checked ? 'play' : 'creation', gmApproved: !!root.querySelector('#sr-ef-approved')?.checked };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_event, dialog) => {
        const root = dialog.element;
        const filter = () => {
          const q = root.querySelector('#sr-ef-filter').value.trim().toLowerCase(), cat = root.querySelector('#sr-ef-cat').value;
          root.querySelectorAll('.sr-ef-pick').forEach(el => { el.hidden = !!((q && !el.dataset.text.includes(q)) || (cat && el.dataset.cat !== cat)); });
        };
        const input = root.querySelector('#sr-ef-filter');
        input.addEventListener('input', filter);
        input.addEventListener('keydown', ev => { if (ev.key === 'Enter') ev.preventDefault(); });   // Enter must not press the default button
        root.querySelector('#sr-ef-cat').addEventListener('change', filter);
        root.querySelectorAll('.sr-ef-pick').forEach(el => el.addEventListener('click', ev => {
          if (ev.target.closest('select')) return;
          const r = el.querySelector('input[type=radio]'); if (r) r.checked = true;
        }));
      },
    });
    return result;
  }

  /** "+ Add an Edge or Flaw…" */
  static async addFromBrowse(actor) {
    const pick = await SR3EEdgesFlaws.browse(actor);
    const entry = pick && EdgesFlaws.entry(pick.key);
    if (!entry) return null;
    return SR3EEdgesFlaws.add(actor, entry, { points: pick.points, origin: pick.origin, gmApproved: pick.gmApproved });
  }

  /** "+ Custom…" — a name and a value, no automatic effect (design your own, SRComp p.16). */
  static async addCustom(actor) {
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Custom Edge or Flaw' },
      content: `<p style="font-size:12px">Design your own (SRComp p.16): no Edge above 6 points, no Flaw below −6; the GM approves it. It has no automatic effect.</p>
        <label>Name <input type="text" id="sr-efc-name" style="width:100%"/></label>
        <label>Points (negative for a Flaw) <input type="number" id="sr-efc-pts" value="1" step="1" style="width:60px"/></label>
        <label style="display:block">What it does <textarea id="sr-efc-text" rows="3" style="width:100%"></textarea></label>`,
      buttons: [
        { label: 'Add', action: 'add', default: true, callback: (_e, _b, d) => {
          const q = s => d.element.querySelector(s);
          const name = q('#sr-efc-name')?.value?.trim();
          if (name) out = { name, points: parseInt(q('#sr-efc-pts')?.value) || 0, text: q('#sr-efc-text')?.value ?? '' };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out) return null;
    const [item] = await actor.createEmbeddedDocuments('Item', [{ name: out.name, type: 'edgeflaw', img: 'icons/svg/aura.svg',
      system: { key: '', category: 'misc', points: out.points, gmApproved: game.user.isGM, description: `<p>${esc(out.text)}</p>` } }]);
    return item;
  }

  /* ── Offers: a Flaw gained in play · SRComp pp.25, 27, 60 · MitS p.130 ───────────────────────────────────── */

  /**
   * The GM is offered the Flaw(s) a reason hands out, and adds them on Confirm. `reason`: a key of `EdgesFlaws.GAINED`.
   * Resolves to the created items (or []). A player never sees this: the GM decides.
   */
  static async offerGain(actor, reason, { why = '' } = {}) {
    if (!game.user.isGM) { ui.notifications.warn('The GM decides about a Flaw gained in play.'); return []; }
    const g = EdgesFlaws.GAINED[reason];
    const entries = (g?.keys ?? []).map(k => EdgesFlaws.entry(k)).filter(Boolean);
    if (!actor || !entries.length) return [];
    const have = new Set(SR3EEdgesFlaws.rows(actor).map(r => r.key));
    const rows = entries.map(e => `<label style="display:block"><input type="checkbox" class="sr-ef-gain" value="${e.key}" checked/> <strong>${esc(e.name)}</strong> (${e.options[0]}, SRComp p.${e.page})${have.has(e.key) ? ' — already has it' : ''}</label>`).join('');
    let chosen = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `⚖ ${actor.name}: a Flaw gained` },
      content: `<p style="font-size:12px">${esc(g.text)}</p>${rows}<p style="font-size:11px;color:var(--sr-muted)">Added as taken in play: it does not count toward the creation balance. You can edit or remove it afterwards.</p>`,
      buttons: [
        { label: 'Add the Flaw', action: 'add', default: true, callback: (_e, _b, d) => { chosen = [...d.element.querySelectorAll('.sr-ef-gain:checked')].map(i => i.value); } },
        { label: 'Not now', action: 'no' },
      ],
    });
    const made = [];
    for (const key of chosen ?? []) {
      const e = EdgesFlaws.entry(key);
      if (e) made.push(await SR3EEdgesFlaws.add(actor, e, { points: e.options[0], origin: 'play', gmApproved: true, gainedFor: why || g.text }));
    }
    if (made.length) await say(actor, `<div class="sr-roll-result">⚖ ${esc(actor.name)} gains ${made.map(m => `<strong>${esc(m.name)}</strong> (${m.system.points})`).join(', ')} — ${esc(why || g.text)}</div>`);
    return made;
  }

  /**
   * An insect Queen is lost: the shaman takes Mental Flaws worth her Spirit Energy (MitS p.130). The GM picks them from the book's
   * Mental Flaws, with a suggestion pre-ticked; the total is shown against the debt as the boxes change.
   */
  static async offerMentalFlaws(actor, points) {
    if (!game.user.isGM) { ui.notifications.warn('The GM decides about a Flaw gained in play.'); return []; }
    const debt = Math.max(0, Math.trunc(Number(points) || 0));
    const sugg = EdgesFlaws.suggestMentalFlaws(debt);
    const pre = new Map(sugg.keys.map(k => [k.key, Math.abs(k.points)]));
    const choices = EdgesFlaws.mentalFlawChoices();
    const rows = choices.map(c => `<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" class="sr-ef-mf" value="${c.key}"${pre.has(c.key) ? ' checked' : ''}/>
        <span style="flex:1">${esc(c.name)}</span>
        <select class="sr-ef-mf-pts" data-for="${c.key}">${c.options.map(o => `<option value="${o}"${Math.abs(o) === (pre.get(c.key) ?? Math.abs(c.points)) ? ' selected' : ''}>${o}</option>`).join('')}</select></label>`).join('');
    let chosen = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `⚖ ${actor.name}: Mental Flaws` },
      content: `<p style="font-size:12px">The Queen is gone: ${esc(actor.name)} takes Mental Flaws worth <strong>${debt}</strong> point${debt === 1 ? '' : 's'} (MitS p.130). Pick them from the book's Mental Flaws.</p>
        <div style="max-height:260px;overflow-y:auto">${rows}</div>
        <p id="sr-ef-total" style="font-size:12px">Chosen: 0 of ${debt}</p>`,
      buttons: [
        { label: 'Add the Flaws', action: 'add', default: true, callback: (_e, _b, d) => {
          chosen = [...d.element.querySelectorAll('.sr-ef-mf:checked')].map(i => ({ key: i.value, points: parseInt(d.element.querySelector(`.sr-ef-mf-pts[data-for="${i.value}"]`)?.value) }));
        } },
        { label: 'Not now', action: 'no' },
      ],
      render: (_event, dialog) => {
        const root = dialog.element;
        const draw = () => {
          const n = [...root.querySelectorAll('.sr-ef-mf:checked')].reduce((t, i) => t + Math.abs(parseInt(root.querySelector(`.sr-ef-mf-pts[data-for="${i.value}"]`)?.value) || 0), 0);
          const el = root.querySelector('#sr-ef-total');
          el.textContent = `Chosen: ${n} of ${debt}${n === debt ? '' : ' — the book says equal in points'}`;
          el.style.color = n === debt ? '' : 'var(--sr-amber)';
        };
        root.querySelectorAll('input, select').forEach(el => el.addEventListener('change', draw));
        draw();
      },
    });
    const made = [];
    for (const c of chosen ?? []) {
      const e = EdgesFlaws.entry(c.key);
      if (e) made.push(await SR3EEdgesFlaws.add(actor, e, { points: c.points, origin: 'play', gmApproved: true, gainedFor: 'Insect Queen lost (MitS p.130)' }));
    }
    if (made.length) await say(actor, `<div class="sr-roll-result">⚖ ${esc(actor.name)} takes ${made.map(m => `<strong>${esc(m.name)}</strong> (${m.system.points})`).join(', ')} — the Queen is lost (MitS p.130).</div>`);
    return made;
  }

  /* ── Buying a Flaw off · SRComp p.16 ─────────────────────────────────────────────────────────────────── */

  /** 🪙 The owner asks (a card the GM answers); the GM does it from the sheet after a confirm. Good Karma goes through the Ledger. */
  static async buyOff(item) {
    const actor = item?.actor;
    if (!actor) return false;
    const a = EdgesFlaws.buyOff({ points: item.system.points, karma: actor.system?.karma ?? 0 });
    if (!a.ok) { ui.notifications.info(a.warnings[0]); return false; }
    const pl = { kind: 'buyOff', actorId: actorRef(actor), itemId: item.id, cost: a.cost };
    if (game.user.isGM) return SR3EEdgesFlaws.approveBuyOff(pl, { confirm: true });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }), style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🪙 ${esc(actor.name)} asks to buy off ${esc(item.name)}</div>
        <div class="sr-roll-result">${a.cost} Good Karma (10 × ${Math.abs(item.system.points)}, SRComp p.16) — ${esc(actor.name)} has ${actor.system?.karma ?? 0}.</div>
        ${a.warnings.map(w => `<div class="sr-roll-meta" style="color:var(--sr-amber)">⚠ ${esc(w)}</div>`).join('')}
        <button type="button" class="sr-edgeflaw-btn" data-payload='${payloadAttr(pl)}'>✅ Approve and spend the Karma (GM)</button>
        <div class="sr-roll-meta" style="font-size:11px">The GM approves every buy-off, and sets what the character must do first; nothing is spent until this is pressed.</div></div>` });
    ui.notifications.info('The GM has been asked to approve.');
    return true;
  }

  /** The GM's approval: Good Karma through the Ledger, then the Flaw is gone. `confirm` asks first. */
  static async approveBuyOff(pl, { confirm = false } = {}) {
    const actor = actorFrom(pl.actorId);
    const item = actor?.items?.get(pl.itemId);
    if (!actor || !item) { ui.notifications.warn('That Flaw is gone.'); return false; }
    const a = EdgesFlaws.buyOff({ points: item.system.points, karma: actor.system?.karma ?? 0 });
    if (!a.ok) { ui.notifications.info(a.warnings[0]); return false; }
    if (confirm || a.short) {
      const ok = await foundry.applications.api.DialogV2.confirm({
        window: { title: `🪙 ${item.name}` },
        content: `<p>Eliminate <strong>${esc(item.name)}</strong> for <strong>${a.cost} Good Karma</strong> from ${esc(actor.name)} (has ${actor.system?.karma ?? 0})?</p>
          ${a.warnings.map(w => `<p style="color:var(--sr-amber);font-size:12px">⚠ ${esc(w)}</p>`).join('')}
          <p style="font-size:11px;color:var(--sr-muted)">The Flaw is removed from the sheet; the Karma is a Ledger line.</p>` });
      if (!ok) return false;
    }
    const have = actor.system?.karma ?? 0;
    await actor.update({ 'system.karma': have - a.cost },
      { ledgerReason: `Bought off ${item.name} (SRComp p.16)`, ledgerRevert: { actor: { 'system.karma': have } } });
    await item.delete();
    await say(actor, `<div class="sr-roll-result">🪙 ${esc(actor.name)} is rid of <strong>${esc(item.name)}</strong> — ${a.cost} Good Karma spent (SRComp p.16).</div>`);
    return true;
  }

  /** A chat button, after the GM-only gate in `sr3e.js`. */
  static async press(p) {
    if (p.kind === 'buyOff') return SR3EEdgesFlaws.approveBuyOff(p);
    if (p.kind === 'daredevil') return SR3EEdgesFlaws.grantDaredevil(p);
    if (p.kind === 'daredevilUndo') return SR3EEdgesFlaws.takeBackDaredevil(p);
    if (p.kind === 'gain') {
      const actor = actorFrom(p.actorId);
      if (!actor) { ui.notifications.warn('The character is gone.'); return false; }
      if (p.reason === 'queenLost') return (await SR3EEdgesFlaws.offerMentalFlaws(actor, p.points)).length > 0;
      return (await SR3EEdgesFlaws.offerGain(actor, p.reason, { why: p.why })).length > 0;
    }
    return false;
  }

  /** The button a card carries to offer a gained Flaw (the GM-only gate is in `sr3e.js`). */
  static gainButton(payload, label) {
    return `<button type="button" class="sr-edgeflaw-btn" data-payload='${payloadAttr({ kind: 'gain', ...payload })}'>${label}</button>`;
  }

  /* ── Wiring · delegated, called from the actor sheet's `_onRender` ──────────────────────────────────────── */

  static wire(root, actor) {
    if (!root) return;
    const stop = ev => ev.stopPropagation();   // keep the sheet's submitOnChange off these inputs
    SR3EEdgesFlaws._wireDrop(root, actor);
    if (root.dataset.efWired) return;          // the delegated listeners live on the sheet's own element: once
    root.dataset.efWired = '1';
    root.addEventListener('change', async ev => {
      const el = ev.target;
      if (el.matches?.('[data-ef-mode]')) { stop(ev); await actor.update({ 'system.edgeFlawMode': el.value }); return; }
      const field = el.dataset?.efField;
      const id = el.closest?.('.sr-ef-row')?.dataset.itemId;
      if (!field || !id) return;
      stop(ev);
      const item = actor.items.get(id);
      if (!item) return;
      const value = el.type === 'checkbox' ? el.checked : el.type === 'number' ? Math.trunc(Number(el.value) || 0) : el.value;
      await item.update({ [`system.${field}`]: value });
    });
    root.addEventListener('input', ev => { if (ev.target.dataset?.efField) stop(ev); });
    root.addEventListener('click', async ev => {
      const gain = ev.target.closest?.('[data-ef-gain]');
      if (gain) { ev.preventDefault(); stop(ev); await SR3EEdgesFlaws.offerGain(actor, gain.dataset.efGain); return; }
      const b = ev.target.closest?.('[data-ef-act]');
      if (!b) return;
      ev.preventDefault(); stop(ev);
      const id = b.closest('.sr-ef-row')?.dataset.itemId;
      const item = id ? actor.items.get(id) : null;
      switch (b.dataset.efAct) {
        case 'add': await SR3EEdgesFlaws.addFromBrowse(actor); break;
        case 'addCustom': await SR3EEdgesFlaws.addCustom(actor); break;
        case 'open': item?.sheet?.render(true); break;
        case 'delete': if (item) await item.delete(); break;
        case 'buyOff': if (item) await SR3EEdgesFlaws.buyOff(item); break;
        case 'daredevil': if (item) await SR3EEdgesFlaws.useDaredevil(item); break;
        case 'jackItch': if (item) await SR3EEdgesFlaws.jackItch(item); break;
        default: break;
      }
    });
  }

  /** The drop zone is re-created on every render, so it is wired on every render. */
  static _wireDrop(root, actor) {
    // A dropped compendium Edge or Flaw: the drop zone, anywhere on the tab. (Core's drop handling would also catch it elsewhere on
    // the sheet; this one says it is taken at character creation, and does not double-create.)
    const zone = root.querySelector?.('.sr-ef-drop');
    if (zone && !zone.dataset.wired) {
      zone.dataset.wired = '1';
      zone.addEventListener('dragover', ev => ev.preventDefault());
      zone.addEventListener('drop', async ev => {
        ev.preventDefault(); ev.stopPropagation();
        let data = null;
        try { data = JSON.parse(ev.dataTransfer.getData('text/plain')); } catch { return; }
        const doc = data?.type === 'Item' ? await fromUuid(data.uuid) : null;
        if (!doc || doc.type !== 'edgeflaw') { ui.notifications.warn('Only an Edge or Flaw can be dropped here.'); return; }
        await actor.createEmbeddedDocuments('Item', [doc.toObject()]);
      });
    }
  }
}
