import { Legwork, ASK, EAR, MATRIX, BASE_TN, MODES, PAGE } from './data/legwork.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';
import { ContactLevels, ContactStats } from './data/contacts.mjs';
import { LegworkCompanion, FriendsOfAFriend, INTERNATIONAL_ROWS, CONTEST_ROWS, FOF_TABLE, SHADOWLAND } from './data/companion-contacts.mjs';
import { payloadAttr } from './SR3EContactRules.js';
import { MatrixContacts, PAGE as MATRIX_PAGE } from './data/matrix-contacts.mjs';

/**
 * 🔎 Legwork — asking a contact, keeping an ear to the ground, searching the Matrix · SR3 pp.253-256 (TODO 268).
 *
 * A GM tool on the Rollable Tables tab. The GM picks the runner and one of their contacts, the mode, the Etiquette
 * specialisation, the TN (4, or the chosen success table's) and the contact's Level; the test rolls through
 * `SR3EActor.rollThen`, so a 6 at TN 7+ is a 💥 click and the result waits for it. The card shows the successes,
 * every success-table row they reach (cumulative, p.253) and the fee (p.254). The rules are in
 * `scripts/data/legwork.mjs`, with the book's wording.
 *
 * ⚠ **The contact Level is stored on the contact** (`system.level`, TODO 269); the dialog starts on it and the GM can
 *   change it for the one test.
 * ⚠ **The contact's Charisma, Intelligence and Etiquette come from its linked NPC or archetype** (`npcUuid`, then
 *   `archetypeUuid`), else the contact's own fields (`ContactStats.resolve`); the GM can still type over them.
 * ⚠ **Offer, never apply**: the fee is shown, never charged — the GM adjusts it and Negotiation sets the price.
 * ⚠ The follow-up can run on a player's client (they click the 💥 on their runner's card), so the success
 *   table is read there by uuid; a player who cannot see the table gets a pointer to it instead of its rows.
 */

const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
const num = v => { const n = parseInt(v); return Number.isFinite(n) ? n : null; };

export class SR3ELegwork {

  /** Runners — never templates, the scene's tokens first. */
  static people() {
    return game.sr3e.sceneFirst(game.actors
      .filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)));
  }

  static contacts(actor) {
    return (actor?.items ?? []).filter(i => i.type === 'contact');
  }

  /** An actor's Etiquette skill as `{ rating, specialisations }`, or null. */
  static etiquette(actor) {
    const s = (actor?.items ?? []).find(i => i.type === 'skill' && /^etiquette$/i.test(String(i.name ?? '').trim()));
    return s ? { rating: s.system?.rating ?? 0, specialisations: s.system?.specialisations ?? [] } : null;
  }

  /** The statted actor behind a contact — its NPC (Meet the contact) first, then its archetype — or null. */
  static async contactActor(contact) {
    for (const uuid of [contact?.system?.npcUuid, contact?.system?.archetypeUuid]) {
      if (!uuid) continue;
      try {
        const a = await fromUuid(uuid);
        if (a?.documentName === 'Actor') return a;
      } catch { /* a dead link — try the next */ }
    }
    return null;
  }

  static attr(actor, key) {
    const a = actor?.system?.attributes?.[key];
    return a ? (a.value ?? a.base ?? null) : null;
  }

  /** The world's RollTables, for the success-table picker. */
  static tables() {
    return [...(game.tables ?? [])].filter(t => t.visible !== false).sort((a, b) => a.name.localeCompare(b.name));
  }

  static tableTN(table) {
    return table ? Legwork.tableTN(table.description, table.getFlag?.('The2ndChumming3e', 'legworkTN')) : null;
  }

  /* ------------------------------------------------------------------ */
  /*  The dialog                                                          */
  /* ------------------------------------------------------------------ */

  static async open() {
    if (!game.user.isGM) { ui.notifications.warn('Legwork is a GM tool.'); return; }
    const people = SR3ELegwork.people();
    if (!people.length) { ui.notifications.warn('There are no characters or NPCs in the world.'); return; }
    const start = people.find(a => SR3ELegwork.contacts(a).length) ?? people[0];
    const tables = SR3ELegwork.tables();
    const FIELD = 'display:flex;flex-direction:column;gap:3px;color:var(--sr-muted);font-size:12px;';
    const stats = new Map();   // contact id → { actor, cha, int, etiquette } (fromUuid is async)

    const wireDialog = (app, html) => {
      const el = html?.querySelector ? html : null;
      if (!el) return;
      const q = s => el.querySelector(s);
      const mode   = () => el.querySelector('input[name="lw-mode"]:checked')?.value ?? ASK;
      const runner = () => actorFrom(q('#lw-actor').value);
      const contact = () => SR3ELegwork.contacts(runner()).find(c => c.id === q('#lw-contact').value) ?? null;
      const show = (sel, on) => { const n = q(sel); if (n) n.style.display = on ? '' : 'none'; };

      const fillSpecs = () => {
        const m = mode();
        const who = m === EAR ? stats.get(contact()?.id)?.etiquette : SR3ELegwork.etiquette(runner());
        const specs = (who?.specialisations ?? []).map(s => s.name);
        const pick = Legwork.defaultSpec(specs, m);
        q('#lw-spec').innerHTML = `<option value="">Etiquette (base${who ? ` ${who.rating}` : ' — none'})</option>`
          + specs.map(s => `<option value="${esc(s)}"${s === pick ? ' selected' : ''}>Etiquette (${esc(s)})</option>`).join('');
      };

      /* 🤝 The Companion's extras (TODO 431) — FOF chain, abroad, Shadowland, Wrong Party people, spilling the beans. */
      const compOn = () => !!q('#lw-comp');
      const compState = () => {
        if (!compOn()) return null;
        const m = mode();
        const n = () => Number(q('#lw-fofn')?.value) || 0;
        const levels = m === ASK ? [1, 2, 3].slice(0, n()).map(i => Number(q(`#lw-fof${i}`)?.value) || 1) : [];
        const checked = sel => [...el.querySelectorAll(sel)].filter(c => c.checked).map(c => c.value);
        const abroad = m === ASK && !!q('#lw-intl')?.checked;
        const c = contact();
        return LegworkCompanion.plan({
          fofLevels: levels, askingAround: m === EAR, runners: 1 + Math.max(0, Number(q('#lw-people')?.value) || 0), hasContact: m !== MATRIX,
          international: abroad, intlKeys: checked('.lw-intl-key'), enemyRatings: [Number(q('#lw-intl-enemies')?.value) || 0],
          extraFeeTenths: Number(q('#lw-intl-fee')?.value) || 0, shadowland: m === MATRIX && !!q('#lw-shadow')?.checked,
          archetype: c?.system?.archetype ?? '',
          contest: q('#lw-beans-on')?.checked ? {
            keys: checked('.lw-beans-key'), level: Number(q('#lw-level')?.value) || 1,
            fofLevelsBelow: Number(q('#lw-beans-fof')?.value) || 0, language: q('#lw-beans-lang')?.value === '' ? null : Number(q('#lw-beans-lang')?.value),
            extraFeeTenths: Number(q('#lw-beans-fee')?.value) || 0,
          } : null,
        });
      };
      const syncComp = () => {
        if (!compOn()) return;
        const m = mode();
        const n = Number(q('#lw-fofn')?.value) || 0;
        for (const i of [1, 2, 3]) show(`#lw-fof${i}-row`, m === ASK && i <= n);
        show('#lw-fofn-row', m === ASK);
        show('#lw-intl-row', m === ASK && n > 0);
        show('#lw-intl-box', m === ASK && n > 0 && !!q('#lw-intl')?.checked);
        show('#lw-shadow-row', m === MATRIX);
        show('#lw-wp-row', m !== MATRIX);
        show('#lw-beans-box', !!q('#lw-beans-on')?.checked);
      };

      /* 🖧 Matrix contacts (TODO 441, Matrix pp.126-129): Etiquette (Matrix), the GM's social modifier, a data haven. */
      const matrixState = comp => {
        const m = mode();
        const on = m === MATRIX || (m === ASK && q('#lw-mx-on').checked);
        show('#lw-mx-on-row', m === ASK);
        show('#lw-mx-box', on);
        if (!on) return null;
        return MatrixContacts.plan({
          haven: q('#lw-mx-haven').checked, social: num(q('#lw-mx-social').value) ?? 0,
          shadowland: m === MATRIX && !!q('#lw-shadow')?.checked, others: num(q('#lw-people')?.value) ?? 0, base: comp?.wrongParty ?? null,
        });
      };

      const recompute = () => {
        syncComp();
        const comp = compState();
        const mx = matrixState(comp);
        if (mx?.wrongParty && !q('#lw-mx-wpdice').dataset.typed) q('#lw-mx-wpdice').value = mx.wrongParty.dice;
        show('#lw-mx-wp-row', !!mx?.wrongParty);
        const m = mode();
        const c = contact();
        const st = stats.get(c?.id);
        show('#lw-contact-row', m !== MATRIX || !!c);
        show('#lw-rushed-row', m === ASK);
        show('#lw-level-row', m === ASK);
        show('#lw-fee-row', m !== MATRIX);
        const who = m === EAR ? st?.etiquette : SR3ELegwork.etiquette(runner());
        const { dice } = Legwork.etiquetteDice(who, q('#lw-spec').value);
        const bonus = Legwork.levelDice(num(q('#lw-level').value), m);
        if (!q('#lw-dice').dataset.typed) q('#lw-dice').value = who || m !== EAR ? dice + bonus : '';
        const wounds = Math.max(0, -(Number(runner()?.system?.woundMod) || 0));
        const tn = Legwork.targetNumber({ base: num(q('#lw-tn').value) ?? BASE_TN, mode: m,
          rushed: q('#lw-rushed').checked, wounds, other: (num(q('#lw-mod').value) ?? 0) + (comp?.tnMod ?? 0) + (mx?.tnMod ?? 0) });
        const d = num(q('#lw-dice').value);
        const parts = [
          m === EAR ? `${esc(c?.name ?? 'The contact')} rolls` : `${esc(runner()?.name ?? '')} rolls`,
          d == null ? '<span style="color:var(--sr-amber)">— enter the dice</span>' : `<strong>${d}</strong> dice`,
          `vs <strong>TN ${tn}</strong>`,
        ];
        const notes = [];
        if (bonus) notes.push(`+${bonus} for a Level ${num(q('#lw-level').value)} contact (SR3 p.256)`);
        if (m === EAR) notes.push('+2 TN: the contact asks around (SR3 p.254)');
        if (m === ASK && q('#lw-rushed').checked) notes.push('+2 TN for rushing the meet — the rush takes its own Etiquette Test first (SR3 p.254)');
        if (m !== EAR && wounds) notes.push(`+${wounds} TN for ${esc(runner()?.name)}'s wounds`);
        if (comp?.chain.count) notes.push(`${comp.tnMod >= 0 ? '+' : ''}${comp.tnMod} TN for ${comp.chain.count} Friend${comp.chain.count === 1 ? '' : 's'} of a Friend (SRComp p.62)`);
        if (mx?.parts.length) notes.push(esc(MatrixContacts.text(mx.parts)));
        if (mx?.wrongParty) notes.push(`Wrong Party Test: ${num(q('#lw-mx-wpdice').value) ?? mx.wrongParty.dice}D6 vs TN ${mx.wrongParty.tn}, +2D6 for the haven (Matrix p.129)`);
        if (comp?.wrongParty && !mx?.wrongParty && m !== MATRIX && q('#lw-wp')?.checked) notes.push(`Wrong Party Test: ${comp.wrongParty.dice}D6 vs TN ${comp.wrongParty.tn} (SRComp p.63)`);
        if (m === MATRIX) notes.push(`no Hacking Pool; at most ${Legwork.maxSearches(SR3ELegwork.attr(runner(), 'intelligence'))} searches at once (SR3 p.254)`);
        if (m === EAR && !st?.etiquette && !q('#lw-dice').dataset.typed) notes.push('<span style="color:var(--sr-amber)">the contact has no stats — enter its Etiquette dice</span>');
        q('#lw-out').innerHTML = `${parts.join(' ')}${notes.length ? `<div style="font-size:11px;color:var(--sr-muted)">${notes.join(' · ')}</div>` : ''}`;
      };

      const loadContact = async () => {
        const c = contact();
        if (c && !stats.has(c.id)) {
          const a = await SR3ELegwork.contactActor(c);
          const own = ContactStats.resolve({ cha: SR3ELegwork.attr(a, 'charisma'), int: SR3ELegwork.attr(a, 'intelligence'), etiquette: SR3ELegwork.etiquette(a) }, c.system);
          stats.set(c.id, { actor: a, ...own });
        }
        const st = stats.get(c?.id);
        q('#lw-cha').value = st?.cha ?? '';
        q('#lw-int').value = st?.int ?? '';
        q('#lw-stats-note').textContent = !c ? '' : st?.actor
          ? `From ${st.actor.name}${st.actor.pack ? ' (archetype)' : ''}.`
          : st?.source === 'own' ? 'The stats typed on the contact.'
          : 'This contact links to no stat block and has no stats — type them in, or leave blank and set the fee by hand.';
        q('#lw-level').value = String(ContactLevels.clamp(c?.system?.level));
        q('#lw-level-note').textContent = c ? ContactLevels.of(c.system?.level).name : '';
        // A pre-tick from the contact's archetype; the GM can change it.
        q('#lw-mx-on').checked = MatrixContacts.isMatrixArchetype(c?.system?.archetype);
        fillSpecs();
        pickMatrixSpec();
        recompute();
      };

      const pickMatrixSpec = () => {
        if (mode() !== ASK || !q('#lw-mx-on').checked) return;
        const opt = [...q('#lw-spec').options].find(o => /^matrix$/i.test(o.value));
        if (opt) q('#lw-spec').value = opt.value;
      };

      const fillContacts = () => {
        const list = SR3ELegwork.contacts(runner());
        q('#lw-contact').innerHTML = list.length
          ? list.map(c => `<option value="${c.id}">${esc(c.name)}${c.system?.archetype ? ` — ${esc(c.system.archetype)}` : ''}</option>`).join('')
          : '<option value="">— no contacts —</option>';
        loadContact();
      };

      q('#lw-actor').addEventListener('change', () => { delete q('#lw-dice').dataset.typed; fillContacts(); });
      q('#lw-contact').addEventListener('change', () => { delete q('#lw-dice').dataset.typed; loadContact(); });
      el.querySelectorAll('input[name="lw-mode"]').forEach(r => r.addEventListener('change', () => {
        delete q('#lw-dice').dataset.typed; fillSpecs(); pickMatrixSpec(); recompute();
      }));
      q('#lw-table').addEventListener('change', () => {
        const tn = SR3ELegwork.tableTN(game.tables.get(q('#lw-table').value));
        q('#lw-tn').value = tn ?? BASE_TN;
        recompute();
      });
      q('#lw-dice').addEventListener('input', () => { q('#lw-dice').dataset.typed = '1'; recompute(); });
      for (const id of ['#lw-spec', '#lw-level']) q(id).addEventListener('change', () => { delete q('#lw-dice').dataset.typed; recompute(); });
      if (compOn()) el.querySelector('#lw-comp').addEventListener('change', recompute);
      if (compOn()) el.querySelector('#lw-comp').addEventListener('input', recompute);
      for (const id of ['#lw-tn', '#lw-mod', '#lw-rushed']) { q(id).addEventListener('input', recompute); q(id).addEventListener('change', recompute); }
      q('#lw-mx-on').addEventListener('change', () => { delete q('#lw-dice').dataset.typed; fillSpecs(); pickMatrixSpec(); recompute(); });
      for (const id of ['#lw-mx-haven', '#lw-mx-social']) { q(id).addEventListener('input', recompute); q(id).addEventListener('change', recompute); }
      q('#lw-mx-wpdice').addEventListener('input', () => { q('#lw-mx-wpdice').dataset.typed = '1'; recompute(); });
      // Enter in a number box must not fire the default button mid-edit.
      el.querySelectorAll('input[type="number"]').forEach(n => n.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); }));
      wireState = compState;
      fillContacts();
    };

    let choice = null;
    let wireState = null;
    await foundry.applications.api.DialogV2.wait({
      window:   { title: '🔎 Legwork' },
      position: { width: 500 },
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      content: `
        <div style="font-size:12px;margin-bottom:6px">An Etiquette Success Test; the successes reveal every row of the success
          table up to that many <em>(${PAGE})</em>.</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;align-items:end">
          <label style="${FIELD}">Runner
            <select id="lw-actor">${SR3ELegwork.people().map(a => `<option value="${actorRef(a)}"${a === start ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>
          <label id="lw-contact-row" style="${FIELD}">Contact
            <select id="lw-contact"></select></label>
        </div>
        <div style="margin:8px 0 2px;font-size:12px;color:var(--sr-muted)">What they do:</div>
        ${Object.entries(MODES).map(([k, m]) => `
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;margin:2px 0">
            <input type="radio" name="lw-mode" value="${k}"${k === ASK ? ' checked' : ''}/> ${esc(m.label)}
            <span style="color:var(--sr-muted)">— ${esc(m.test)} (${esc(m.page)})</span></label>`).join('')}
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 10px;align-items:end;margin-top:6px">
          <label style="${FIELD};grid-column:1/3">Specialisation
            <select id="lw-spec"></select></label>
          <label id="lw-level-row" style="${FIELD}" title="SR3 p.256: Level 2 gives 1 extra die, Level 3 gives 2. Starts on the level stored on the contact; change it for this test if the GM rules otherwise.">Contact Level
            <select id="lw-level"><option value="1">1</option><option value="2">2</option><option value="3">3</option></select>
            <span id="lw-level-note" style="font-size:10px"></span></label>
          <label style="${FIELD};grid-column:1/-1">Success table (optional — a world Rollable Table)
            <select id="lw-table"><option value="">— none: read the adventure's table by hand —</option>
              ${tables.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></label>
          <label style="${FIELD}">Table TN
            <input id="lw-tn" type="number" min="2" max="30" value="${BASE_TN}"/></label>
          <label style="${FIELD}" title="Anything else the GM applies; the runner's wounds are added for you">Other TN modifiers
            <input id="lw-mod" type="number" step="1" value="0"/></label>
          <label style="${FIELD}">Dice
            <input id="lw-dice" type="number" min="0" max="40"/></label>
          <label id="lw-rushed-row" style="display:flex;align-items:center;gap:6px;font-size:12px;grid-column:1/-1;cursor:pointer">
            <input id="lw-rushed" type="checkbox"/> Rushed meeting (+2 TN; the rush is its own Etiquette Test, SR3 p.254)</label>
        </div>
        <div id="lw-fee-row" style="display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;align-items:end;margin-top:6px">
          <label style="${FIELD}">Contact's Charisma
            <input id="lw-cha" type="number" min="0" max="20" placeholder="—"/></label>
          <label style="${FIELD}">Contact's Intelligence
            <input id="lw-int" type="number" min="0" max="20" placeholder="—"/></label>
          <div id="lw-stats-note" style="font-size:10px;color:var(--sr-muted);grid-column:1/-1"></div>
        </div>
        <label id="lw-mx-on-row" style="display:flex;align-items:center;gap:6px;font-size:12px;margin-top:6px;cursor:pointer">
          <input id="lw-mx-on" type="checkbox"/> A Matrix contact: Etiquette (Matrix) (${MATRIX_PAGE})</label>
        <div id="lw-mx-box" style="display:none;margin-top:4px">
          <label style="${FIELD}" title="Matrix p.126: looks, race and demeanour do not count online; reputation, cred, favours and bargains do. The GM's number.">
            Matrix social modifier (reputation, cred, favours, bargains)
            <input id="lw-mx-social" type="number" step="1" value="0"/></label>
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer" title="Matrix pp.128-129: Shadowland and its like, bought as a contact (Level 2; the Nexus may be 3).">
            <input id="lw-mx-haven" type="checkbox"/> Through an underground archive or data haven contact (−2 TN, Wrong Party +2D6)</label>
          <label id="lw-mx-wp-row" style="${FIELD};display:none">Wrong Party dice
            <input id="lw-mx-wpdice" type="number" min="1" max="30"/></label>
          <div style="font-size:10px;color:var(--sr-muted)">A pay or private database is not asked with Etiquette: search it with 🔎 Data search (Matrix p.129).</div>
        </div>
        ${SR3ELegwork.companionHtml(FIELD)}
        <label style="display:flex;align-items:center;gap:6px;font-size:12px;margin-top:6px;cursor:pointer">
          <input id="lw-private" type="checkbox" checked/> Result card to the GM only</label>
        <div id="lw-out" style="font-size:12px;color:var(--sr-gold);margin-top:8px"></div>`,
      buttons: [
        { label: '🎲 Roll', action: 'roll', default: true, callback: (_e, _b, d) => {
          const q = s => d.element.querySelector(s);
          const m = d.element.querySelector('input[name="lw-mode"]:checked')?.value ?? ASK;
          const mxOn = m === MATRIX || (m === ASK && q('#lw-mx-on').checked);
          const shadowland = m === MATRIX && !!q('#lw-shadow')?.checked;
          const comp = wireState?.() ?? null;
          const matrix = mxOn ? MatrixContacts.plan({ haven: q('#lw-mx-haven').checked, social: num(q('#lw-mx-social').value) ?? 0,
            shadowland, others: num(q('#lw-people')?.value) ?? 0, base: comp?.wrongParty ?? null }) : null;
          if (matrix?.wrongParty) matrix.wrongParty.dice = num(q('#lw-mx-wpdice').value) ?? matrix.wrongParty.dice;
          choice = {
            matrix, mode: m, runnerRef: q('#lw-actor').value, contactId: q('#lw-contact').value,
            spec: q('#lw-spec').value, level: num(q('#lw-level').value) ?? 1,
            dice: num(q('#lw-dice').value), baseTN: num(q('#lw-tn').value) ?? BASE_TN, other: num(q('#lw-mod').value) ?? 0,
            rushed: m === ASK && q('#lw-rushed').checked, tableId: q('#lw-table').value,
            cha: num(q('#lw-cha').value), int: num(q('#lw-int').value), private: q('#lw-private').checked,
            comp, offerWrongParty: !!q('#lw-wp')?.checked,
          };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (choice) await SR3ELegwork.roll(choice, stats);
  }

  /** 🤝 The Shadowrun Companion's extras for the dialog (TODO 431) — '' when that book is switched off. */
  static companionHtml(FIELD) {
    if (!(game.sr3e?.SR3ESourceBooks?.optionalRuleAllowed?.('comp') ?? true)) return '';
    const lvl = i => `<label id="lw-fof${i}-row" style="${FIELD};display:none">FOF ${i} Level
      <select id="lw-fof${i}">${[1, 2, 3].map(l => `<option value="${l}">${l} — TN +${FOF_TABLE[l].tn}, ×${FOF_TABLE[l].multiplier ?? '?'}</option>`).join('')}</select></label>`;
    const box = (cls, rows) => Object.entries(rows).map(([k, r]) => `<label style="display:flex;gap:6px;font-size:11px;cursor:pointer">
      <input type="checkbox" class="${cls}" value="${k}"/> ${esc(r.label)} (${r.mod >= 0 ? '+' : ''}${r.mod})</label>`).join('');
    return `<details id="lw-comp" style="margin-top:8px;border-top:1px solid var(--sr-border);padding-top:4px">
      <summary style="cursor:pointer;font-size:12px">🤝 Friends of a Friend, Wrong Party and more <span style="color:var(--sr-dim)">(Shadowrun Companion pp.62-68)</span></summary>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 10px;align-items:end;margin-top:4px">
        <label id="lw-fofn-row" style="${FIELD}">Friends of a Friend reached
          <select id="lw-fofn"><option value="0">none — the contact itself</option><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>
        ${lvl(1)}${lvl(2)}${lvl(3)}
        <label style="${FIELD}" title="Other characters in the meeting add dice to the Wrong Party Test (SRComp p.63)">Other runners in on it
          <input id="lw-people" type="number" min="0" max="20" value="0"/></label>
        <label id="lw-wp-row" style="display:flex;align-items:center;gap:6px;font-size:12px;grid-column:span 2;cursor:pointer">
          <input id="lw-wp" type="checkbox" checked/> Offer a Wrong Party Test on the card (one die per person, TN 6, SRComp p.63)</label>
        <label id="lw-shadow-row" style="display:none;align-items:center;gap:6px;font-size:12px;grid-column:1/-1;cursor:pointer">
          <input id="lw-shadow" type="checkbox"/> The search goes through Shadowland (${SHADOWLAND.matrixTnModifier} TN, SRComp p.66)</label>
        <label id="lw-intl-row" style="display:none;align-items:center;gap:6px;font-size:12px;grid-column:1/-1;cursor:pointer">
          <input id="lw-intl" type="checkbox"/> The FOF is abroad (International Contacts Table, SRComp p.65)</label>
      </div>
      <div id="lw-intl-box" style="display:none;margin:4px 0 4px 10px">
        ${box('lw-intl-key', INTERNATIONAL_ROWS)}
        <div style="display:flex;gap:10px;margin-top:3px;font-size:11px">
          <label>Enemies' Ratings, summed <input id="lw-intl-enemies" type="number" min="0" max="36" value="0" style="width:50px"/></label>
          <label>Extra 10% of the fee paid <input id="lw-intl-fee" type="number" min="0" max="10" value="0" style="width:50px"/></label></div>
      </div>
      <label style="display:flex;align-items:center;gap:6px;font-size:12px;margin-top:4px;cursor:pointer">
        <input id="lw-beans-on" type="checkbox"/> Spilling the Beans: show the contact's contest modifier (SRComp pp.67-68)</label>
      <div id="lw-beans-box" style="display:none;margin:4px 0 4px 10px">
        ${box('lw-beans-key', CONTEST_ROWS)}
        <div style="display:flex;gap:10px;margin-top:3px;font-size:11px">
          <label>FOF Levels between FOF and contact <input id="lw-beans-fof" type="number" min="0" max="2" value="0" style="width:46px"/></label>
          <label>Language Rating <input id="lw-beans-lang" type="number" min="0" max="6" placeholder="—" style="width:46px"/></label>
          <label>Extra 10% paid <input id="lw-beans-fee" type="number" min="0" max="10" value="0" style="width:46px"/></label></div>
      </div>
    </details>`;
  }

  /** The Matrix book's lines for the card, and its Wrong Party button for a data haven search (TODO 441). */
  static matrixLines(ctx) {
    const mx = ctx.matrix;
    if (!mx) return [];
    const out = [];
    if (mx.parts?.length) out.push(`<div class="sr-roll-meta" style="font-size:11px">🖧 ${esc(MatrixContacts.text(mx.parts))}</div>`);
    if (mx.wrongParty) {
      if (ctx.mode !== MATRIX) out.push('<div class="sr-roll-meta" style="font-size:11px">Data haven legwork: base time 2D6 hours, divided by the extra successes (Matrix p.129).</div>');
      const label = `${ctx.runnerName}'s search through a data haven`;
      out.push(`<div style="margin-top:3px"><button class="sr-wrongparty-btn" data-payload='${payloadAttr({ actorId: ctx.runnerRef, dice: mx.wrongParty.dice, tn: mx.wrongParty.tn, prior: 0, label })}'>👂 Wrong Party Test — ${mx.wrongParty.dice}D6 vs TN ${mx.wrongParty.tn}</button>
        <span class="sr-roll-meta" style="font-size:11px">GM only. +2D6 for the data haven (Matrix p.129).</span></div>`);
    }
    return out;
  }

  /** The Companion's lines for the result card, and the Wrong Party button (TODO 431). */
  static companionLines(ctx, successes, fee) {
    const c = ctx.comp;
    if (!c) return [];
    const out = [];
    if (c.chain?.count) {
      const mult = c.chain.gmDecides
        ? `×${c.chain.multiplier} for the Level 1-2 steps; the GM sets the rest (a Level 3 FOF may reduce or waive the fee, and a longer chain may raise it)`
        : `×${c.chain.multiplier}`;
      out.push(`<div class="sr-roll-meta" style="font-size:11px">🤝 ${c.chain.count} Friend${c.chain.count === 1 ? '' : 's'} of a Friend (Levels ${c.chain.levels.join(' → ')}): TN ${c.tnMod >= 0 ? '+' : ''}${c.tnMod}, cost and time ${mult} (SRComp p.62).
        ${fee != null ? ` With the multiplier the fee comes to <strong>${(FriendsOfAFriend.fee(fee, c.chain) ?? fee * c.chain.multiplier).toLocaleString()}¥</strong>${c.chain.gmDecides ? ' (before the GM\'s ruling)' : ''}.` : ''}
        Waiting time: the item's Availability (SR3 p.272) or 2D6 days, times the multiplier; each success or extra 10% of the fee cuts 1 day (SRComp p.63).</div>`);
    }
    if (c.intl?.parts?.length) out.push(`<div class="sr-roll-meta" style="font-size:11px">🌍 International: ${c.intl.parts.map(p => `${esc(p.label)} ${p.mod >= 0 ? '+' : ''}${p.mod}`).join(' · ')}${c.tenths ? ` · −${c.tenths} for the extra fee (minimum TN 2)` : ''} (SRComp p.65).</div>`);
    if (ctx.mode === ASK && successes > 0) {
      const rows = (c.knowledge ?? []).map(r => `${esc(r.label.replace(/ \(.*\)$/, ''))} ${r.tn}`).join(' · ');
      out.push(`<div class="sr-roll-meta" style="font-size:11px">GM — what does the contact know? Roll its Etiquette or Intelligence vs: ${rows}${c.fixer ? ' (−3 already counted: a fixer or Mr. Johnson)' : ''}; its Level changes nothing (SRComp p.67).</div>`);
    }
    if (c.contest) out.push(`<div class="sr-roll-meta" style="font-size:11px">🫗 Spilling the Beans — modifier on the contact's side of the contest: <strong>${c.contest.total >= 0 ? '+' : ''}${c.contest.total}</strong> (${c.contest.parts.map(p => `${esc(p.label)} ${p.mod >= 0 ? '+' : ''}${p.mod}`).join(', ') || 'no modifiers'}); a TN never goes below 2 (SRComp pp.67-68).</div>`);
    if (ctx.mode === MATRIX && c.tnMod) out.push(`<div class="sr-roll-meta" style="font-size:11px">Shadowland: ${SHADOWLAND.matrixTnModifier} TN; searching takes ${SHADOWLAND.searchTime.lineCommand} by line command, ${SHADOWLAND.searchTime.tortoise} by tortoise or ${SHADOWLAND.searchTime.cyberdeck} by cyberdeck (SRComp p.66).</div>`);
    if (ctx.offerWrongParty && ctx.mode !== MATRIX && c.wrongParty && !ctx.matrix?.wrongParty) {
      const label = ctx.mode === EAR ? `${ctx.contactName} asks around for ${ctx.runnerName}` : `${ctx.runnerName} asks ${ctx.contactName}${c.chain?.count ? ` through ${c.chain.count} FOF${c.chain.count === 1 ? '' : 's'}` : ''}`;
      out.push(`<div style="margin-top:3px"><button class="sr-wrongparty-btn" data-payload='${payloadAttr({ actorId: ctx.runnerRef, dice: c.wrongParty.dice, tn: c.wrongParty.tn, prior: 0, label })}'>👂 Wrong Party Test — ${c.wrongParty.dice}D6 vs TN ${c.wrongParty.tn}</button>
        <span class="sr-roll-meta" style="font-size:11px">GM only. ${c.people} people involved${ctx.mode === EAR ? '; asking around is −3 (SRComp p.62)' : ''} (SRComp p.63).</span></div>`);
    }
    return out;
  }

  /** Roll the test the dialog set up. */
  static async roll(choice, stats = new Map()) {
    const runner  = actorFrom(choice.runnerRef);
    const contact = SR3ELegwork.contacts(runner).find(c => c.id === choice.contactId) ?? null;
    if (!runner) return;
    if (choice.mode !== MATRIX && !contact) { ui.notifications.warn(`${runner.name} has no contact to ask.`); return; }
    if (choice.dice == null || choice.dice < 1) { ui.notifications.warn('Enter the dice to roll.'); return; }

    const wounds = Math.max(0, -(Number(runner.system?.woundMod) || 0));
    const tn = Legwork.targetNumber({ base: choice.baseTN, mode: choice.mode, rushed: choice.rushed, wounds, other: choice.other + (choice.comp?.tnMod ?? 0) + (choice.matrix?.tnMod ?? 0) });
    // The contact's own test rolls on its world NPC when it has one; otherwise on the runner's sheet as a dice
    // carrier (rollThen applies no wound or sustaining modifiers, so nothing of the runner's leaks in).
    const npc = choice.mode === EAR ? stats.get(contact?.id)?.actor : null;
    const roller = npc && !npc.pack ? npc : runner;
    const table = choice.tableId ? game.tables.get(choice.tableId) : null;
    const ctx = {
      mode: choice.mode, runnerName: runner.name, contactName: contact?.name ?? '',
      spec: choice.spec, level: choice.level, levelDice: Legwork.levelDice(choice.level, choice.mode),
      dice: choice.dice, tn, baseTN: choice.baseTN, rushed: choice.rushed, wounds: choice.mode === EAR ? 0 : wounds,
      tableUuid: table?.uuid ?? '', tableName: table?.name ?? '',
      cha: choice.cha, int: choice.int, private: !!choice.private,
      maxSearches: Legwork.maxSearches(SR3ELegwork.attr(runner, 'intelligence')),
      comp: choice.comp ?? null, matrix: choice.matrix ?? null, runnerRef: choice.runnerRef, offerWrongParty: !!choice.offerWrongParty,
    };
    const what = choice.mode === EAR ? `${contact.name} asks around for ${runner.name}`
      : choice.mode === MATRIX ? `${runner.name} searches the Matrix` : `${runner.name} asks ${contact.name}`;
    await game.sr3e.SR3EActor.rollThen(roller, choice.dice, tn, {
      label: `🔎 Legwork — ${what}`, followUp: { kind: 'legwork', ctx },
    });
  }

  /* ------------------------------------------------------------------ */
  /*  The result — FOLLOW_UPS.legwork, after the last 💥                  */
  /* ------------------------------------------------------------------ */

  static async rolled(ctx, res) {
    const s = res?.successes ?? 0;
    const lines = [];
    const spec = ctx.spec ? `Etiquette (${esc(ctx.spec)})` : 'Etiquette';
    const head = ctx.mode === EAR ? `${esc(ctx.contactName)} keeps an ear to the ground for ${esc(ctx.runnerName)}`
      : ctx.mode === MATRIX ? `${esc(ctx.runnerName)} searches the Matrix`
      : `${esc(ctx.runnerName)} asks ${esc(ctx.contactName)}`;
    const faces = (res?.dice ?? []).filter(d => !d.typed).map(d => d.total).join(', ');
    lines.push(`<div class="sr-staging-result"><strong>${s}</strong> success${s === 1 ? '' : 'es'} — ${spec}, ${ctx.dice} dice
      ${ctx.levelDice ? ` (incl. +${ctx.levelDice} for a Level ${ctx.level} contact)` : ''} vs TN ${ctx.tn}
      ${faces ? `<span style="color:var(--sr-muted);font-size:11px">[${esc(faces)}]</span>` : ''}</div>`);

    const mods = [];
    if (ctx.mode === EAR) mods.push(`table TN ${ctx.baseTN} +2 for asking around`);
    if (ctx.rushed) mods.push('+2 for the rushed meet (the rush is its own Etiquette Test, SR3 p.254)');
    if (ctx.wounds) mods.push(`+${ctx.wounds} wounds`);
    if (mods.length) lines.push(`<div class="sr-roll-meta" style="font-size:11px">${mods.join(' · ')}</div>`);

    if (ctx.mode === EAR) {
      if (Legwork.reportsBack(s)) {
        const hours = (await new Roll('2d6').evaluate()).total;
        lines.push(`<div class="sr-roll-meta">The contact reports back in <strong>${hours} hours</strong> (2D6), or when the GM decides (SR3 p.254).</div>`);
      } else {
        lines.push('<div class="sr-roll-meta">The contact hears nothing (SR3 p.254).</div>');
      }
    }
    if (ctx.mode === MATRIX) {
      const hours = (await new Roll('2d6').evaluate()).total;
      lines.push(`<div class="sr-roll-meta">Base time <strong>${hours} hours</strong> (2D6); successes can be traded to cut it.
        No Hacking Pool. At most ${ctx.maxSearches} searches at once (half Intelligence, rounded up) (SR3 p.254).</div>`);
    }

    if (ctx.mode !== MATRIX && s > 0) {
      if (ctx.cha != null && ctx.int != null) {
        const f = Legwork.fee(ctx.cha, ctx.int, s);
        lines.push(`<div class="sr-roll-meta">Fee: Charisma ${ctx.cha} × Intelligence ${ctx.int} × 50 = ${f.base.toLocaleString()}¥
          ÷ ${s} = <strong>${f.fee.toLocaleString()}¥</strong>. The GM may adjust it; Negotiation sets the final price (SR3 p.254).</div>`);
      } else {
        lines.push(`<div class="sr-roll-meta">Fee: the contact's Charisma × Intelligence × 50 ÷ ${s} — no stats were given (SR3 p.254).</div>`);
      }
    }

    // The contact's opposed test about the runner — the GM may roll it; offered, never applied · SR3 p.255-256.
    if (ctx.mode === ASK && ctx.level) lines.push(`<div class="sr-roll-meta" style="font-size:11px">${esc(ContactLevels.summary(ctx.level))}.</div>`);

    lines.push(await SR3ELegwork.tiersHtml(ctx, s));
    const baseFee = ctx.mode !== MATRIX && s > 0 && ctx.cha != null && ctx.int != null ? Legwork.fee(ctx.cha, ctx.int, s).fee : null;
    lines.push(...SR3ELegwork.matrixLines(ctx));
    lines.push(...SR3ELegwork.companionLines(ctx, s, baseFee));

    const post = ctx.private ? d => game.sr3e.SR3EQuery.whisperGM(d) : d => ChatMessage.create(d);
    await post({
      speaker: { alias: ctx.mode === EAR ? ctx.contactName || 'GM' : ctx.runnerName },
      content: `<div class="sr-roll-card sr-legwork-card">
        <div class="sr-roll-header">🔎 ${head}</div>
        ${lines.join('\n')}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /** The success-table rows the successes reach, or a pointer to the table. */
  static async tiersHtml(ctx, s) {
    if (!ctx.tableUuid) {
      return s > 0 ? `<div class="sr-roll-meta" style="font-size:11px;color:var(--sr-muted)">No success table chosen — read the adventure's table: every row up to ${s} (SR3 p.253).</div>` : '';
    }
    let table = null;
    try { table = await fromUuid(ctx.tableUuid); } catch { /* deleted, or not visible here */ }
    if (!table?.results) {
      return `<div class="sr-roll-meta" style="font-size:11px">GM: read <em>${esc(ctx.tableName)}</em>, every row up to ${s} (SR3 p.253).</div>`;
    }
    const rows = Legwork.revealed(table.results.contents.map(r => ({ range: r.range, name: r.name, description: r.description })), s);
    if (!rows.length) return `<div class="sr-roll-meta">Nothing from <em>${esc(table.name)}</em>.</div>`;
    const TE = foundry.applications.ux.TextEditor.implementation;
    const body = [];
    for (const r of rows) {
      const text = await TE.enrichHTML(r.text, { relativeTo: table, secrets: !!ctx.private });
      body.push(`<div style="border-top:1px solid var(--sr-border);padding:3px 0;font-size:12px">
        <strong>${esc(r.name || `${r.low}${r.high > r.low ? '+' : ''}`)}</strong> ${text}</div>`);
    }
    return `<div style="margin-top:4px"><div class="sr-roll-meta" style="font-size:11px">From <em>${esc(table.name)}</em> — every row up to ${s} (SR3 p.253):</div>${body.join('')}</div>`;
  }
}
