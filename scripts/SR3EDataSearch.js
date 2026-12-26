import { DataSearch, TYPES, DATABASES, SPECIFIC, GENERAL, PAGE } from './data/data-search.mjs';
import { Legwork } from './data/legwork.mjs';
import { Funds } from './data/funds.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';
import { SR3EContactRules } from './SR3EContactRules.js';

/**
 * 🔎 Data search — the Matrix book's Search Test · Matrix pp.129-131 (TODO 441). Opened from the sheet's Matrix tab,
 * in both rulesets. Rules and the readings chosen: `scripts/data/data-search.mjs`.
 *
 * The test rolls through `SR3EActor.rollThen` (a 6 at TN 7+ is a 💥 click). The card shows the base time, every
 * way of spending the extra successes and what each would cost, 💴 to pay the fees (the searcher's owner or the
 * GM; general Matrix only) and the GM's 👂 Wrong Party Test (the Shadowrun Companion one, with this book's dice).
 *
 * ⚠ **Offer, never apply**: nothing leaves the character until someone clicks 💴 and confirms.
 */

const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
const num = v => { const n = parseInt(v); return Number.isFinite(n) ? n : null; };
const yen = n => `${Number(n).toLocaleString('en-US')}¥`;
const signed = n => (n > 0 ? `+${n}` : `${n}`);

export class SR3EDataSearch {

  static skill(actor, name) {
    const re = new RegExp(`^${name}$`, 'i');
    const s = (actor?.items ?? []).find(i => i.type === 'skill' && re.test(String(i.name ?? '').trim()));
    return s ? { rating: s.system?.rating ?? 0, specialisations: s.system?.specialisations ?? [] } : null;
  }

  static knowledgeSkills(actor) {
    return (actor?.items ?? [])
      .filter(i => i.type === 'skill' && (i.system?.skillType === 'knowledge' || /knowledge/i.test(i.system?.category ?? '')))
      .map(i => ({ name: i.name, rating: i.system?.rating ?? 0 }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  static attr(actor, key) {
    const a = actor?.system?.attributes?.[key];
    return a ? (a.value ?? a.base ?? 0) : 0;
  }

  /** What the window starts with, from the sheet. Every tick can be changed. */
  static defaults(actor, orthodox) {
    const sys  = actor?.system ?? {};
    const deck = sys.orthodoxDeck ?? {};
    const mode = sys.matrixUserMode ?? '';
    const computer  = SR3EDataSearch.skill(actor, 'computer');
    const etiquette = SR3EDataSearch.skill(actor, 'etiquette');
    const specs = (computer?.specialisations ?? []).map(s => s.name);
    return {
      computer, specs,
      spec: specs.find(n => /^search operations$/i.test(n)) ?? '',
      etiquette5: Legwork.etiquetteDice(etiquette, 'Matrix').dice >= 5,
      coldAsist: mode === 'VR-Cold',
      terminal: mode === 'TRM',
      tortoise: orthodox && mode === 'TRM',
      lowResponse: orthodox && !!(deck.deckModel || deck.mccp) && (deck.responseIncrease ?? 0) <= 1,
    };
  }

  /* ------------------------------------------------------------------ */
  /*  The window                                                          */
  /* ------------------------------------------------------------------ */

  static async open(actor) {
    if (!actor) return;
    if (!actor.isOwner && !game.user.isGM) { ui.notifications.warn(`You do not own ${actor.name}.`); return; }
    const orthodox = game.settings.get('The2ndChumming3e', 'matrixRuleset') === 'orthodox';
    const d = SR3EDataSearch.defaults(actor, orthodox);
    const knowledge = SR3EDataSearch.knowledgeSkills(actor);
    const max = DataSearch.maxSearches(SR3EDataSearch.attr(actor, 'intelligence'));
    const wounds = Math.max(0, -(Number(actor.system?.woundMod) || 0));
    const standing = game.sr3e?.SR3EActor?.standingTN?.(actor) ?? 0;
    const FIELD = 'display:flex;flex-direction:column;gap:3px;color:var(--sr-muted);font-size:12px;';
    const CHECK = 'display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;';
    const box = (id, label, on = false, title = '') =>
      `<label style="${CHECK}" title="${esc(title)}"><input id="${id}" type="checkbox"${on ? ' checked' : ''}/> ${label}</label>`;

    const read = el => {
      const q = s => el.querySelector(s);
      return {
        subject: q('#ds-subject').value.trim(),
        type: el.querySelector('input[name="ds-type"]:checked')?.value ?? 'simple',
        area: el.querySelector('input[name="ds-area"]:checked')?.value ?? GENERAL,
        database: q('#ds-db').value, dbMod: num(q('#ds-dbmod').value) ?? 0,
        browse: q('#ds-browse').checked, contact: q('#ds-contact').checked, etiquette: q('#ds-etiquette').checked,
        grids: num(q('#ds-grids').value) ?? 1,
        haven: q('#ds-haven').checked,
        knowledge: num(q('#ds-knowledge').value) ?? 0,
        lowProfile: q('#ds-low').checked, searches: num(q('#ds-searches').value) ?? 1,
        terminal: q('#ds-terminal').checked, coldAsist: q('#ds-cold').checked, fastInit: q('#ds-init').checked,
        lowResponse: q('#ds-ri').checked, tortoise: q('#ds-tortoise').checked,
        frameHelp: num(q('#ds-frame').value) ?? 0, other: num(q('#ds-mod').value) ?? 0,
        spec: q('#ds-spec').value, dice: num(q('#ds-dice').value), private: q('#ds-private').checked,
        wounds, standing,
      };
    };

    const wireDialog = (app, html) => {
      const el = html?.querySelector ? html : null;
      if (!el) return;
      const q = s => el.querySelector(s);
      const recompute = () => {
        const specific = el.querySelector('input[name="ds-area"]:checked')?.value === SPECIFIC;
        q('#ds-specific').style.display = specific ? '' : 'none';
        q('#ds-general').style.display = specific ? 'none' : '';
        if (!q('#ds-dice').dataset.typed) {
          q('#ds-dice').value = d.computer ? Legwork.etiquetteDice(d.computer, q('#ds-spec').value).dice : '';
        }
        const c = read(el);
        const { tn, parts } = DataSearch.targetNumber(c);
        const mult = DataSearch.timeMultiplier(c);
        const perHour = c.area === SPECIFIC ? 0 : DataSearch.type(c.type).perHour;
        const notes = parts.map(p => `${signed(p.mod)} ${p.label}`);
        notes.push(c.area === SPECIFIC ? 'fees: covered by the contact, or the database sets its own' : `fees ${yen(perHour)} an hour`);
        const warn = [];
        if (c.searches > max) warn.push(`more searches than half Intelligence (${max})`);
        if (!d.computer) warn.push('no Computer skill on the sheet — enter the dice (defaulting is by hand)');
        q('#ds-out').innerHTML = `<strong>${c.dice ?? '—'}</strong> dice vs <strong>TN ${tn}</strong> ·
          base time ${esc(DataSearch.baseTimeText(c.type, mult))}
          <div style="font-size:11px;color:var(--sr-muted)">${esc(notes.join(' · '))}</div>
          ${warn.length ? `<div style="font-size:11px;color:var(--sr-amber)">⚠ ${esc(warn.join(' · '))}</div>` : ''}`;
      };
      q('#ds-db').addEventListener('change', () => { q('#ds-dbmod').value = DataSearch.databaseMod(q('#ds-db').value); recompute(); });
      q('#ds-dice').addEventListener('input', () => { q('#ds-dice').dataset.typed = '1'; recompute(); });
      q('#ds-spec').addEventListener('change', () => { delete q('#ds-dice').dataset.typed; recompute(); });
      el.querySelectorAll('input, select').forEach(n => {
        if (n.id === 'ds-db' || n.id === 'ds-dice' || n.id === 'ds-spec') return;
        n.addEventListener('input', recompute);
        n.addEventListener('change', recompute);
      });
      el.querySelectorAll('input[type="number"], input[type="text"]').forEach(n =>
        n.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); }));
      recompute();
    };

    let choice = null;
    await foundry.applications.api.DialogV2.wait({
      window:   { title: `🔎 Data search — ${actor.name}` },
      position: { width: 560 },
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      content: `
        <div style="max-height:65vh;overflow-y:auto;overflow-x:hidden">
        <div style="font-size:12px;margin-bottom:6px">A Computer (Search Operations) Test <em>(${PAGE})</em>. No Hacking Pool.
          Looking through one host you are inside is a Locate File operation instead.</div>
        <label style="${FIELD}">Looking for (shown on the card)
          <input id="ds-subject" type="text"/></label>
        <div style="margin-top:6px">
          ${Object.entries(TYPES).map(([k, t]) => `
            <label style="${CHECK}"><input type="radio" name="ds-type" value="${k}"${k === 'standard' ? ' checked' : ''}/>
              <strong>${t.label}</strong> TN ${t.tn}, ${esc(DataSearch.baseTimeText(k))}, ${yen(t.perHour)}/h
              <span style="color:var(--sr-muted)">— ${esc(t.finds)}</span></label>`).join('')}
        </div>
        <div style="display:flex;gap:16px;margin-top:8px">
          <label style="${CHECK}"><input type="radio" name="ds-area" value="${GENERAL}" checked/> The general Matrix</label>
          <label style="${CHECK}"><input type="radio" name="ds-area" value="${SPECIFIC}"/> One database or archive</label>
        </div>
        <div id="ds-general" style="margin-top:4px">
          ${box('ds-contact', 'Has a fitting database or data haven contact (−2)')}
          ${box('ds-etiquette', 'Etiquette (Matrix) 5 or higher (−1)', d.etiquette5)}
          ${box('ds-haven', 'Through a data haven (Wrong Party +2D6)', false, 'Matrix p.129: an underground data haven contact means more people hear of the search.')}
          <label style="${FIELD}">Grids the search covers (one: +0; more: +1 per grid)
            <input id="ds-grids" type="number" min="1" max="20" value="1"/></label>
        </div>
        <div id="ds-specific" style="margin-top:4px;display:none">
          <div style="display:grid;grid-template-columns:2fr 1fr;gap:6px 10px;align-items:end">
            <label style="${FIELD}">Database (the book's samples)
              <select id="ds-db"><option value="">— other: set the modifier —</option>
                ${DATABASES.map(b => `<option value="${b.key}">${esc(b.name)} (${signed(b.mod)})</option>`).join('')}</select></label>
            <label style="${FIELD}">Search modifier
              <input id="ds-dbmod" type="number" step="1" value="0"/></label>
          </div>
          ${box('ds-browse', 'Browse utility of rating 6 or higher (−1)')}
          <div style="font-size:10px;color:var(--sr-muted)">A database that is not public, with no contact for it, needs another way in.</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;align-items:end;margin-top:8px">
          <label style="${FIELD}">Fitting Knowledge skill (3-5: −1, 6+: −2)
            <select id="ds-knowledge"><option value="0">— none —</option>
              ${knowledge.map(k => `<option value="${k.rating}">${esc(k.name)} ${k.rating}</option>`).join('')}</select></label>
          <label style="${FIELD}">Searches running at once (max ${max})
            <input id="ds-searches" type="number" min="1" max="20" value="1"/></label>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:3px 10px;margin-top:6px">
          ${box('ds-low', 'Low profile (+2; harder to notice)')}
          ${box('ds-terminal', 'Terminal mode (+2, time ×2)', d.terminal)}
          ${box('ds-cold', 'Cold ASIST (+1)', d.coldAsist)}
          ${box('ds-init', 'Matrix Initiative +4D6 or higher (−1)')}
          ${box('ds-ri', 'Response Increase 1 or less (time ×2)', d.lowResponse)}
          ${box('ds-tortoise', 'Tortoise (time ×3)', d.tortoise, 'The largest time multiplier applies; they do not stack.')}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;align-items:end;margin-top:8px">
          <label style="${FIELD}" title="Dumb frame 1, smart frame 2, agent 3; 1 more for its browse 6+, 1 more for a smart frame or agent with core rating 6+. One search at a time.">Frame or agent help (TN reduction)
            <input id="ds-frame" type="number" min="0" max="10" value="0"/></label>
          <label style="${FIELD}" title="The information itself: a nobody, a famous person, planted or removed data. Wounds are added for you.">Other TN modifiers
            <input id="ds-mod" type="number" step="1" value="0"/></label>
          <label style="${FIELD}">Skill
            <select id="ds-spec"><option value="">Computer (base${d.computer ? ` ${d.computer.rating}` : ' — none'})</option>
              ${d.specs.map(s => `<option value="${esc(s)}"${s === d.spec ? ' selected' : ''}>Computer (${esc(s)})</option>`).join('')}</select></label>
          <label style="${FIELD}">Dice
            <input id="ds-dice" type="number" min="0" max="40"/></label>
        </div>
        ${box('ds-private', 'Result card to the GM and me only')}
        </div>
        <div id="ds-out" style="font-size:12px;color:var(--sr-gold);margin-top:8px"></div>`,
      buttons: [
        { label: '🎲 Search', action: 'roll', default: true, callback: (_e, _b, dlg) => { choice = read(dlg.element); } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (choice) await SR3EDataSearch.roll(actor, choice);
  }

  /** Roll the test the window set up. */
  static async roll(actor, choice) {
    if (choice.dice == null || choice.dice < 1) { ui.notifications.warn('Enter the dice to roll.'); return; }
    const { tn, parts } = DataSearch.targetNumber(choice);
    const ctx = {
      actorId: actorRef(actor), name: actor.name, subject: choice.subject, type: choice.type, area: choice.area,
      database: choice.area === SPECIFIC ? (DATABASES.find(b => b.key === choice.database)?.name ?? '') : '',
      dice: choice.dice, spec: choice.spec, tn, parts, lowProfile: !!choice.lowProfile,
      haven: choice.area === GENERAL && !!choice.haven,
      multiplier: DataSearch.timeMultiplier(choice), searches: choice.searches,
      maxSearches: DataSearch.maxSearches(SR3EDataSearch.attr(actor, 'intelligence')), private: !!choice.private,
    };
    await game.sr3e.SR3EActor.rollThen(actor, choice.dice, tn, {
      label: `🔎 Data search — ${actor.name}`, followUp: { kind: 'dataSearch', ctx },
    });
  }

  /* ------------------------------------------------------------------ */
  /*  The result — FOLLOW_UPS.dataSearch, after the last 💥               */
  /* ------------------------------------------------------------------ */

  static async rolled(ctx, res) {
    const s = res?.successes ?? 0;
    const t = DataSearch.type(ctx.type);
    const rolled = (await new Roll(`${t.dice}d6`).evaluate()).total;
    const time = DataSearch.baseTime(ctx.type, rolled, ctx.multiplier);
    const faces = (res?.dice ?? []).filter(d => !d.typed).map(x => x.total).join(', ');
    const skill = ctx.spec ? `Computer (${esc(ctx.spec)})` : 'Computer';
    const where = ctx.area === SPECIFIC ? esc(ctx.database || 'one database or archive') : 'the general Matrix';
    const lines = [];
    lines.push(`<div class="sr-roll-meta">${t.label} search of ${where}${ctx.subject ? ` for <strong>${esc(ctx.subject)}</strong>` : ''}</div>`);
    lines.push(`<div class="sr-staging-result"><strong>${s}</strong> success${s === 1 ? '' : 'es'} — ${skill}, ${ctx.dice} dice vs TN ${ctx.tn}
      ${faces ? `<span style="color:var(--sr-muted);font-size:11px">[${esc(faces)}]</span>` : ''}</div>`);
    if (ctx.parts?.length) lines.push(`<div class="sr-roll-meta" style="font-size:11px">TN ${t.tn}: ${esc(ctx.parts.map(p => `${signed(p.mod)} ${p.label}`).join(' · '))}</div>`);
    if (res?.dice?.length && res.ones === res.dice.length) lines.push('<div class="sr-roll-meta" style="color:var(--sr-red)">Every die a 1 (Rule of One).</div>');
    lines.push(`<div class="sr-roll-meta">Base time ${esc(DataSearch.baseTimeText(ctx.type, ctx.multiplier))} = <strong>${esc(DataSearch.timeText(time, t.unit))}</strong>.</div>`);

    const splits = s > 0 ? DataSearch.splits(s, time) : [{ spent: 0, time, level: 0 }];
    lines.push(splits.map(sp => {
      const fee = DataSearch.cost(ctx.type, ctx.area, sp.time);
      const head = sp.spent ? `${sp.spent} extra successes on time` : 'All successes on information';
      return `<div style="border-top:1px solid var(--sr-border);padding:3px 0;font-size:12px">
        <strong>${head}:</strong> ${esc(DataSearch.timeText(sp.time, t.unit))}${ctx.area === SPECIFIC ? '' : `, fees ${yen(fee)}`}
        <div style="color:var(--sr-muted)">${sp.level} — ${esc(DataSearch.resultText(sp.level))}</div></div>`;
    }).join(''));
    if (DataSearch.extraSuccesses(s) === 1) lines.push('<div class="sr-roll-meta" style="font-size:11px">One extra success: dividing the time by 1 saves nothing (p.130).</div>');
    if (ctx.area === SPECIFIC) lines.push('<div class="sr-roll-meta" style="font-size:11px">No hourly fees: the contact covers it, or the database has its own rate (p.130).</div>');
    if (ctx.searches > 1) lines.push(`<div class="sr-roll-meta" style="font-size:11px">One of ${ctx.searches} searches at once (half Intelligence: ${ctx.maxSearches}).</div>`);

    const buttons = [];
    if (splits.some(sp => DataSearch.cost(ctx.type, ctx.area, sp.time) > 0)) {
      const pay = esc(JSON.stringify({ actorId: ctx.actorId, type: ctx.type, area: ctx.area,
        subject: ctx.subject, times: splits.map(sp => ({ spent: sp.spent, time: sp.time })) }));
      buttons.push(`<button class="sr-search-pay-btn" data-payload='${pay}'>💴 Pay the search fees</button>`);
    }
    buttons.push(SR3EContactRules.wrongPartyButton({ actorId: ctx.actorId, prior: 0,
      dice: DataSearch.wrongPartyDice(ctx.area, ctx.haven), tn: DataSearch.wrongPartyTN(ctx.lowProfile),
      label: `${ctx.name}'s data search${ctx.subject ? `: ${ctx.subject}` : ''}` }));

    await ChatMessage.create({
      speaker: { alias: ctx.name },
      content: `<div class="sr-roll-card sr-datasearch-card">
        <div class="sr-roll-header">🔎 ${esc(ctx.name)} searches for data</div>
        ${lines.join('\n')}
        ${buttons.join('\n')}
      </div>`,
      ...(ctx.private ? { whisper: [...new Set([...game.users.filter(u => u.isGM).map(u => u.id), game.user.id])] } : {}),
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /* ------------------------------------------------------------------ */
  /*  💴 (gated and guarded in sr3e.js)                                    */
  /* ------------------------------------------------------------------ */

  /**
   * 💴 — the only place nuyen leaves the character. `claim` records the payment on the card after the confirm
   * and before the write, so a cancel leaves the card payable and a second client cannot pay it again.
   * @returns {Promise<boolean>} false when nothing was paid
   */
  static async pay(payload, { claim = async () => true } = {}) {
    const actor = actorFrom(payload?.actorId);
    if (!actor) return false;
    const t = DataSearch.type(payload.type);
    const have = Number(actor.system?.nuyen) || 0;
    const times = payload.times ?? [];
    const fee = i => DataSearch.cost(payload.type, payload.area, times[i]?.time ?? 0);
    let choice = null;
    const wireDialog = (app, html) => {
      const el = html?.querySelector ? html : null;
      if (!el) return;
      el.querySelector('#ds-split')?.addEventListener('change', e => { el.querySelector('#ds-amount').value = fee(Number(e.target.value)); });
      el.querySelector('#ds-amount')?.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
    };
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Search fees — ${actor.name}` },
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      content: `<label>How long the search took
          <select id="ds-split">${times.map((x, i) => `<option value="${i}">${esc(DataSearch.timeText(x.time, t.unit))}${x.spent ? ` (${x.spent} successes on time)` : ''}</option>`).join('')}</select></label>
        <label>Nuyen (the GM may charge less for public databases, more for private ones)
          <input id="ds-amount" type="number" min="0" step="1" value="${fee(0)}"/></label>
        <p style="font-size:12px">${esc(actor.name)} has ${yen(have)}.</p>`,
      buttons: [
        { label: '💴 Pay', action: 'pay', default: true, callback: (_e, _b, d) => { choice = Funds.parseAmount(d.element.querySelector('#ds-amount').value); } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (choice == null || choice <= 0) return false;
    if (!(await claim())) { ui.notifications.warn('These search fees have already been paid.'); return false; }
    const change = Funds.change(Number(actor.system?.nuyen) || 0, choice, 'subtract');
    await actor.update({ 'system.nuyen': change.to },
      { ledgerReason: `Data search fees${payload.subject ? `: ${payload.subject}` : ''}` });
    if (change.short) ui.notifications.warn(`${actor.name} is ${yen(change.shortBy)} short; the balance stops at 0.`);
    return true;
  }

}
