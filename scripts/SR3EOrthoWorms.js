import { OrthodoxWorms as W, TYPES, PAGE } from './data/orthodox-worms.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';
import { WeaponSkill } from './data/weapon-skill.mjs';

/**
 * 🪱 Worms, Orthodox ruleset only · Matrix pp.92-94 (TODO 441). Rules in `scripts/data/orthodox-worms.mjs`.
 *
 * The window opens from the Orthodox Matrix tab. A decker plants, checks and removes; the GM also tries a worm on a deck,
 * runs what a recorded worm does, and forgets records. A worm's own tests are the GM's and their cards are whispered
 * (worms are stealthy). Records are flags: `orthoWorms` on the decker `{id, type, rating, drain, lost, target}` and on a
 * host `{id, subsystem, type, rating}`. ⚠ Offer, never apply: every record is a click (gated and one-shot in `sr3e.js`).
 */
const SYS = 'The2ndChumming3e';
const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
const json = o => JSON.stringify(o).replace(/'/g, '&#39;');
const num = v => { const n = parseInt(v); return Number.isFinite(n) ? n : 0; };
const SUBSYSTEMS = { access: 'Access', control: 'Control', index: 'Index', files: 'Files', slave: 'Slave' };
const FIELD = 'display:flex;flex-direction:column;gap:3px;color:var(--sr-muted);font-size:12px;';
const orthodox = () => { try { return game.settings.get(SYS, 'matrixRuleset') === 'orthodox'; } catch { return false; } };
const button = (cls, payload, label) => `<div class="sr-soak-action"><button class="${cls}" data-payload='${json(payload)}'>${label}</button></div>`;
const meta = t => `<div class="sr-roll-meta" style="font-size:11px">${t}</div>`;
const card = (head, lines) => ({ speaker: { alias: 'Matrix' }, style: CONST.CHAT_MESSAGE_STYLES.OTHER,
  content: `<div class="sr-roll-card sr-worm-card"><div class="sr-roll-header">🪱 ${head}</div>${lines.filter(Boolean).join('\n')}</div>` });
/** `gm`: the GMs only (a worm's own tests). `private`: the GMs and whoever rolled. */
const post = (head, lines, { gm = false, private: own = false } = {}) => {
  if (gm) return game.sr3e.SR3EQuery.whisperGM(card(head, lines));
  const whisper = own ? { whisper: [...new Set([...game.users.filter(u => u.isGM).map(u => u.id), game.user.id])] } : {};
  return ChatMessage.create({ ...card(head, lines), ...whisper });
};
const named = w => `${TYPES[w.type]?.label ?? 'Worm'} ${w.rating}`;

export class SR3EOrthoWorms {
  static programs(actor) {
    return (actor?.items ?? []).filter(i => i.type === 'program')
      .map(i => ({ id: i.id, name: i.name, rating: i.system?.rating ?? 0, crashed: !!i.system?.tarState, crashguard: 0 }));
  }

  static rating(actor, re) {
    return SR3EOrthoWorms.programs(actor).filter(p => re.test(p.name) && !p.crashed).reduce((n, p) => Math.max(n, p.rating), 0);
  }

  static computer(actor) {
    const s = WeaponSkill.computer(actor?.items);
    return s?.system?.rating ?? 0;
  }

  /* ── The window ─────────────────────────────────────────────────────────────── */

  static async open(actor, pre = {}) {
    if (!actor) return;
    if (!orthodox()) return void ui.notifications.warn('Worms are the Orthodox Matrix rules.');
    if (!actor.isOwner && !game.user.isGM) ui.notifications.warn(`You do not own ${actor.name}.`);
    const gm = game.user.isGM;
    const deck = actor.system.orthodoxDeck ?? {};
    const host = actorFrom(actor.system.orthodoxRunState?.currentHostId ?? '');
    // ⚠ A player is never shown what is recorded: many users never notice an infection (Matrix p.92).
    const mine = gm ? W.of(actor) : [], theirs = gm ? W.of(host) : [];
    const programs = SR3EOrthoWorms.programs(actor);
    const modes = [
      ['plant', 'Plant a worm'], ['check', 'Check for worms'], ['remove', 'Remove worms'],
      ...(gm ? [['infect', 'A worm tries this deck (GM)'], ['act', 'A worm does its work (GM)'], ['forget', 'Forget a record (GM)']] : []),
    ];
    const start = modes.some(m => m[0] === pre.mode) ? pre.mode : 'plant';
    const opts = (list, sel) => list.map(([v, l]) => `<option value="${v}"${v === sel ? ' selected' : ''}>${esc(l)}</option>`).join('');
    const types = Object.entries(TYPES).map(([k, t]) => [k, `${t.label} (size ×${t.multiplier})`]);
    const records = [...mine.map(w => [`deck:${w.id}`, `${named(w)} on the deck`]),
      ...theirs.map(w => [`host:${w.id}`, `${named(w)} in ${host.name}'s ${SUBSYSTEMS[w.subsystem] ?? w.subsystem}`])];
    const n = (id, label, value, title = '', show = '') =>
      `<label class="ow-f" data-show="${show}" style="${FIELD}" title="${esc(title)}">${label}<input id="${id}" type="number" value="${value}"/></label>`;
    const sel = (id, label, options, show) => `<label class="ow-f" data-show="${show}" style="${FIELD}">${label}<select id="${id}">${options}</select></label>`;

    const content = `<div style="max-height:65vh;overflow-y:auto">
      <p style="margin:0 0 6px;font-size:12px">${PAGE}. Worms trouble cyberterminals only.</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;align-items:end">
        ${sel('ow-mode', 'What happens', opts(modes, start), modes.map(m => m[0]).join(' '))}
        ${sel('ow-worm', 'Recorded worm', opts([['', '— not recorded: set below —'], ...records], pre.worm ?? ''), 'remove infect act forget')}
        ${sel('ow-type', 'Kind', opts(types, pre.type ?? 'crashworm'), 'plant infect act')}
        ${n('ow-rating', 'Worm rating', pre.rating ?? 4, '', 'plant remove infect act')}
        ${sel('ow-into', 'Where', opts([['program', 'A program or file'], ['subsystem', 'A host subsystem (System Test)']], 'program'), 'plant')}
        ${sel('ow-from', 'What is being cleaned', opts([['mpcp', 'The MPCP'], ['program', 'A program or file'], ['subsystem', 'A host subsystem (Disinfect)']], 'mpcp'), 'remove')}
        ${sel('ow-sub', 'Subsystem', opts(Object.entries(SUBSYSTEMS), 'access'), 'plant remove')}
        ${n('ow-target', 'Its rating (0: a file with no rating)', 0, 'Successes needed to infest it (Matrix p.92)', 'plant remove')}
        ${n('ow-disinfect', 'Disinfect utility rating', 0, 'Lowers the TN (Matrix p.92)', 'remove')}
        ${n('ow-mpcp', 'MPCP', deck.mccp ?? 0, '', 'infect act')}
        ${n('ow-hard', 'Hardening', deck.hardening ?? 0, 'The successes must exceed it (Matrix p.92)', 'infect')}
        ${sel('ow-prog', 'Utility being started', opts(programs.map(p => [p.id, `${p.name} ${p.rating}`]), ''), 'act')}
        ${n('ow-guard', 'Its crashguard rating', 0, 'Added to the worm\'s TN (Matrix p.93)', 'act')}
        ${n('ow-icon', 'Icon rating', 1, 'The icon chip\'s rating', 'act')}
        ${n('ow-dice', 'Dice', 1, '', 'plant check remove infect act')}
        ${n('ow-tn', 'Target Number', 4, '', 'plant check remove infect act')}
      </div>
      <div id="ow-out" style="font-size:12px;color:var(--sr-gold);margin-top:8px"></div>
      <label style="display:flex;gap:6px;font-size:12px;margin-top:6px"><input id="ow-private" type="checkbox" checked/> Result card to the GM and me only</label>
    </div>`;

    let got = null;
    const wireDialog = (app, html) => {
      const el = html?.querySelector ? html : null;
      if (!el) return;
      const q = s => el.querySelector(s);
      const own = () => game.sr3e.SR3EActor.woundTN(actor) + game.sr3e.SR3EActor.standingTN(actor);
      const show = (id, on) => { q(id).closest('.ow-f').style.display = on ? '' : 'none'; };
      const sync = () => {
        const mode = q('#ow-mode').value;
        el.querySelectorAll('.ow-f').forEach(f => { f.style.display = f.dataset.show.split(' ').includes(mode) ? '' : 'none'; });
        const type = q('#ow-type').value, rating = num(q('#ow-rating').value);
        const into = q('#ow-into').value, from = q('#ow-from').value;
        const toSub = (mode === 'plant' && into === 'subsystem') || (mode === 'remove' && from === 'subsystem');
        if (mode === 'plant' || mode === 'remove') {
          show('#ow-sub', toSub);
          show('#ow-target', mode === 'plant' ? into === 'program' : from === 'program');
          show('#ow-disinfect', mode === 'remove' && from !== 'subsystem');
          show('#ow-dice', !toSub);
          show('#ow-tn', !toSub);
        }
        const acts = { crashworm: ['#ow-prog', '#ow-guard'], ringworm: ['#ow-icon'], spawnworm: ['#ow-mpcp'], tapeworm: ['#ow-mpcp'] };
        if (mode === 'act') for (const id of ['#ow-prog', '#ow-guard', '#ow-icon', '#ow-mpcp']) show(id, (acts[type] ?? []).includes(id));
        if (mode === 'act') { show('#ow-dice', type !== 'deathworm'); show('#ow-tn', type !== 'deathworm'); }
        let dice = q('#ow-dice').value, tn = q('#ow-tn').value, note = '';
        if (mode === 'plant') {
          const i = W.infest(rating, num(q('#ow-target').value));
          dice = SR3EOrthoWorms.computer(actor); tn = i.tn + own();
          note = toSub ? 'An Infect operation: the System Test opens next, with the worm as the utility (Matrix p.99).'
            : `Computer Test, TN 10 − ${rating}; ${i.needed} success${i.needed === 1 ? '' : 'es'} infest it (Matrix p.92). It grows by ${W.size(type, rating)} Mp.`;
        } else if (mode === 'check') {
          dice = SR3EOrthoWorms.computer(actor); tn = W.VERIFY_TN + own();
          note = 'Offline: Computer (Programming), TN 4, shows the program and its size (Matrix p.94). In the Matrix use Analyze Icon or Analyze Subsystem instead — a worm on a subsystem gets its try then (p.92).';
        } else if (mode === 'remove') {
          const programRating = from === 'mpcp' ? num(deck.mccp) : num(q('#ow-target').value);
          dice = SR3EOrthoWorms.computer(actor);
          tn = W.removeTN({ programRating, wormRating: rating, disinfect: num(q('#ow-disinfect').value) }) + own();
          note = toSub ? 'Disinfect: the System Test opens next, with Purge as the utility (Matrix p.98).'
            : `Computer Test, TN rating ${programRating} + worm ${rating} − disinfect (Matrix p.92).`;
        } else if (mode === 'infect') {
          const i = W.infection({ rating, mpcp: num(q('#ow-mpcp').value), hardening: num(q('#ow-hard').value) });
          dice = i.dice; tn = i.tn;
          note = `Worm Rating against the MPCP; ${i.needed} success${i.needed === 1 ? '' : 'es'} infect (Matrix p.92).`;
        } else if (mode === 'act') {
          const prog = programs.find(p => p.id === q('#ow-prog').value);
          const test = W.effectTest(type, { rating, utilRating: prog?.rating, crashguard: num(q('#ow-guard').value),
            mpcp: num(q('#ow-mpcp').value), iconRating: num(q('#ow-icon').value), sensor: num(deck.sensor) });
          if (test) { dice = test.dice; tn = test.tn; }
          note = `${TYPES[type].does} (${TYPES[type].page})${type === 'dataworm' ? ' Dice and TN are the user\'s Sensor Test.' : ''}`;
        } else note = 'Removes the record only.';
        for (const [id, v] of [['#ow-dice', dice], ['#ow-tn', tn]]) if (!q(id).dataset.typed) q(id).value = v;
        q('#ow-out').textContent = note;
      };
      const picked = () => {
        const [where, id] = q('#ow-worm').value.split(':');
        const w = (where === 'deck' ? mine : theirs).find(x => x.id === id);
        if (w) { q('#ow-type').value = w.type; q('#ow-rating').value = w.rating; }
      };
      el.querySelectorAll('select, input').forEach(node => node.addEventListener('input', e => {
        if (e.target.id === 'ow-dice' || e.target.id === 'ow-tn') e.target.dataset.typed = '1';
        else { delete q('#ow-dice').dataset.typed; delete q('#ow-tn').dataset.typed; }
        if (e.target.id === 'ow-worm') picked();
        if (e.target.id === 'ow-into' && e.target.value === 'program') q('#ow-target').value = 0;
        sync();
      }));
      q('#ow-from').addEventListener('change', () => {
        q('#ow-disinfect').value = SR3EOrthoWorms.rating(actor, /disinfect/i);
        sync();
      });
      el.querySelectorAll('input[type="number"]').forEach(x => x.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); }));
      q('#ow-disinfect').value = SR3EOrthoWorms.rating(actor, /disinfect/i);
      picked();
      sync();
    };

    await foundry.applications.api.DialogV2.wait({
      window: { title: `🪱 Worms — ${actor.name}` },
      position: { width: 520 },
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      content,
      buttons: [
        { label: 'Go', action: 'go', default: true, callback: (_e, _b, d) => {
          const q = s => d.element.querySelector(s);
          got = { mode: q('#ow-mode').value, worm: q('#ow-worm').value, type: q('#ow-type').value, rating: num(q('#ow-rating').value),
            into: q('#ow-into').value, from: q('#ow-from').value, subsystem: q('#ow-sub').value, target: num(q('#ow-target').value),
            hardening: num(q('#ow-hard').value), programId: q('#ow-prog').value, dice: num(q('#ow-dice').value),
            tn: num(q('#ow-tn').value), private: q('#ow-private').checked };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (got) await SR3EOrthoWorms.run(actor, got);
  }

  /** What the window asked for. */
  static async run(actor, c) {
    const ref = actorRef(actor);
    const [where, id] = String(c.worm ?? '').split(':');
    const worm = { type: c.type, rating: c.rating };
    if (c.mode === 'plant' && c.into === 'subsystem') {
      return actor.rollOrthodoxSystemTest({ opName: `Infect (${named(worm)})`, subsystem: c.subsystem, util: c.rating, worm });
    }
    if (c.mode === 'remove' && c.from === 'subsystem') {
      return actor.rollOrthodoxSystemTest({ opName: 'Disinfect', subsystem: c.subsystem,
        util: SR3EOrthoWorms.rating(actor, /purge/i), worm: { disinfect: true } });
    }
    if (c.mode === 'forget') {
      if (!game.user.isGM || !id) return void ui.notifications.warn('Pick a recorded worm.');
      return SR3EOrthoWorms.drop(where === 'host' ? actorFrom(actor.system.orthodoxRunState?.currentHostId ?? '') : actor, w => w.id === id);
    }
    if (c.mode === 'act' && c.type === 'deathworm') {
      return post(`Deathworm ${c.rating} — ${esc(actor.name)}`,
        [`<div class="sr-staging-result">Every persona test is at +${W.deathwormTN([worm])} TN.</div>`,
          meta('Attack and Damage Resistance Tests included; the dialogs add it once the worm is recorded on the deck (Matrix p.93).')], { gm: true });
    }
    if (c.dice < 1) return void ui.notifications.warn('Enter the dice to roll.');
    const ctx = { deckerActorId: ref, name: actor.name, mode: c.mode, type: c.type, rating: c.rating, tn: Math.max(2, c.tn),
      private: c.private, target: c.target, from: c.from, wormId: where === 'deck' ? id : '', programId: c.programId,
      needed: c.mode === 'infect' ? W.infection({ hardening: c.hardening }).needed : W.infest(c.rating, c.target).needed };
    if (c.mode === 'act' && c.type === 'dataworm') {
      const d6 = (await new Roll('1d6').evaluate()).total;
      if (!W.reports(d6)) {
        return post(`Dataworm ${c.rating} — ${esc(actor.name)} logs on`,
          [`<div class="sr-staging-result">1D6: ${d6} — nothing is sent this logon.</div>`, meta('It reports on a 1 (Matrix p.93).')], { gm: true });
      }
    }
    // A label that gives nothing away: a 6 at TN 7+ posts a 💥 card everyone sees.
    const hidden = c.mode === 'infect' || c.mode === 'act';
    await game.sr3e.SR3EActor.rollThen(actor, c.dice, ctx.tn, {
      label: hidden ? '🎲 GM test' : `🪱 ${actor.name} — worms (TN ${ctx.tn})`, followUp: { kind: 'orthoWorm', ctx },
    });
  }

  /** FOLLOW_UPS.orthoWorm — after the last 💥. */
  static async rolled(ctx, res) {
    const s = res?.successes ?? 0;
    const roll = `<div class="sr-roll-meta">${s} success${s === 1 ? '' : 'es'} vs TN ${ctx.tn}</div>`;
    const result = (text, ok) => `<div class="sr-staging-result" style="color:var(--sr-${ok ? 'green' : 'red'})">${text}</div>`;
    const worm = `${TYPES[ctx.type]?.label ?? 'Worm'} ${ctx.rating}`;
    const gmOnly = { gm: true }, mine = { private: ctx.private };
    const who = esc(ctx.name);
    if (ctx.mode === 'plant') {
      const ok = s >= ctx.needed;
      return post(`${who} infests a program with a ${worm}`, [roll,
        result(ok ? `Infested: it grows by ${W.size(ctx.type, ctx.rating)} Mp.` : `Not infested (${ctx.needed} needed).`, ok),
        ok && meta('Whoever runs or reads it gives the worm its try at their MPCP (Matrix p.92).')], mine);
    }
    if (ctx.mode === 'check') {
      return post(`${who} checks for worms`, [roll,
        result(s > 0 ? 'The program and its true size are verified.' : 'Nothing learned.', s > 0),
        meta('A size over the program\'s own is a worm; the GM says what is there (Matrix pp.92, 94).')], mine);
    }
    if (ctx.mode === 'remove') {
      // A player cannot pick the record, so the GM gets the click for whatever is recorded.
      const left = s > 0 && ctx.from === 'mpcp' && !ctx.wormId ? W.of(actorFrom(ctx.deckerActorId)) : [];
      if (left.length) {
        await post(`${who} cleaned the deck's MPCP`, left.map(w =>
          button('sr-worm-clear-btn', { deckerActorId: ctx.deckerActorId, wormId: w.id }, `🪱 Take the ${named(w)} off the deck's record (GM)`)), gmOnly);
      }
      return post(`${who} cleans out worms`, [roll, result(s > 0 ? 'The worms are removed.' : 'The worms stay.', s > 0),
        s > 0 && ctx.from === 'mpcp' && ctx.wormId && button('sr-worm-clear-btn', { deckerActorId: ctx.deckerActorId, wormId: ctx.wormId }, '🪱 Take the worm off the deck\'s record')], mine);
    }
    if (ctx.mode === 'infect') {
      const ok = s >= ctx.needed;
      return post(`${worm} tries ${who}'s MPCP`, [roll,
        result(ok ? 'Infected: the worm sets about its work.' : `It does not get in (${ctx.needed} needed).`, ok),
        ok && meta(`${TYPES[ctx.type].does} (${TYPES[ctx.type].page}) A linked cyberterminal is tried too.`),
        ok && button('sr-worm-record-btn', { deckerActorId: ctx.deckerActorId, type: ctx.type, rating: ctx.rating }, '🪱 Record it on the deck (GM)')], gmOnly);
    }
    const ok = s > 0;
    const head = `${worm} at work — ${who}`;
    const prog = SR3EOrthoWorms.programs(actorFrom(ctx.deckerActorId)).find(p => p.id === ctx.programId);
    if (ctx.type === 'crashworm') {
      return post(head, [roll, result(ok ? `${esc(prog?.name ?? 'The utility')} glitches.` : 'The utility starts cleanly.', !ok),
        ok && button('sr-worm-glitch-btn', { deckerActorId: ctx.deckerActorId, programId: ctx.programId }, '🎲 Roll the Glitch Table (GM)')], gmOnly);
    }
    if (ctx.type === 'spawnworm') {
      return post(head, [roll, result(ok ? `It takes ${s} rating a Combat Turn from the highest-rated running program.` : 'No program suffers.', !ok),
        ok && meta('Persona programs are safe; a crashguard rating counts against the program when picking (Matrix pp.93-94).'),
        ok && button('sr-worm-drain-btn', { deckerActorId: ctx.deckerActorId, wormId: ctx.wormId, rating: ctx.rating, drain: s }, '🪱 Drain a program now (GM)')], gmOnly);
    }
    if (ctx.type === 'ringworm') {
      return post(head, [roll, result(ok ? `The persona's icon is altered; ${s} success${s === 1 ? '' : 'es'} set how far.` : 'The icon is unchanged.', !ok)], gmOnly);
    }
    if (ctx.type === 'tapeworm') {
      return post(head, [roll, result(ok ? 'The downloaded file is corrupted beyond recovery.' : 'The file survives.', !ok)], gmOnly);
    }
    const icon = W.reportIcon(ctx.rating);
    return post(head, [meta('1D6: 1 — it sends a report.'), roll,
      result(ok ? 'The user notices the report and may fight it.' : 'The report is sent without being seen.', ok),
      ok && meta(`The report is an illegitimate icon: Initiative ${icon.initiative}, Evasion ${icon.evasion}, no attacks; it only maneuvers to get away, and escapes if it has evaded at the end of any Combat Turn (Matrix p.93).`)], gmOnly);
  }

  /* ── The System Test (Infect and Disinfect, and anyone testing an infested subsystem) ── */

  static async afterSystemTest(ctx, won) {
    const host = actorFrom(ctx.hostActorId);
    if (!host) return;
    const sub = SUBSYSTEMS[ctx.subsystem] ?? ctx.subsystem;
    const infested = W.of(host).filter(w => w.subsystem === ctx.subsystem);
    const lines = [];
    if (won && ctx.worm?.type) {
      lines.push(`<div class="sr-roll-meta">${named(ctx.worm)} seeded in ${esc(host.name)}'s ${sub} subsystem.</div>`,
        button('sr-worm-host-btn', { hostId: ctx.hostActorId, subsystem: ctx.subsystem, type: ctx.worm.type, rating: ctx.worm.rating }, '🪱 Record it on the host (GM)'));
    }
    if (won && ctx.worm?.disinfect) {
      lines.push(`<div class="sr-roll-meta">${sub} is disinfected (Matrix p.98).</div>`,
        infested.length ? button('sr-worm-host-btn', { hostId: ctx.hostActorId, subsystem: ctx.subsystem, clear: true }, '🪱 Take its worms off the host (GM)') : '');
    }
    for (const w of infested) {
      lines.push(`<div class="sr-roll-meta">${sub} holds a ${named(w)}: a System Test there risks infection (Matrix pp.92, 99).</div>`,
        button('sr-worm-infect-btn', { deckerActorId: ctx.deckerActorId, type: w.type, rating: w.rating }, `🪱 ${named(w)} tries ${esc(ctx.deckerName)}'s deck (GM)`));
    }
    if (lines.length) await post(`Worms — ${esc(host.name)}`, lines, { gm: true });
  }

  /* ── The clicks (gated and one-shot in sr3e.js) ─────────────────────────────── */

  static async save(doc, list) { await doc.setFlag(SYS, 'orthoWorms', list); }

  static async drop(doc, match) {
    if (doc) await SR3EOrthoWorms.save(doc, W.of(doc).filter(w => !match(w)));
  }

  static async record(pl) {
    const decker = actorFrom(pl.deckerActorId);
    if (!decker) return void ui.notifications.warn('That decker is gone.');
    await SR3EOrthoWorms.save(decker, [...W.of(decker), { id: foundry.utils.randomID(), type: pl.type, rating: num(pl.rating) }]);
    ui.notifications.info(`${TYPES[pl.type]?.label} recorded on ${decker.name}'s deck.`);
  }

  static async clear(pl) {
    await SR3EOrthoWorms.drop(actorFrom(pl.deckerActorId), w => w.id === pl.wormId);
  }

  static async onHost(pl) {
    const host = actorFrom(pl.hostId);
    if (!host) return void ui.notifications.warn('That host is gone.');
    if (pl.clear) return SR3EOrthoWorms.drop(host, w => w.subsystem === pl.subsystem);
    await SR3EOrthoWorms.save(host, [...W.of(host), { id: foundry.utils.randomID(), subsystem: pl.subsystem, type: pl.type, rating: num(pl.rating) }]);
  }

  static tryDeck(pl) {
    return SR3EOrthoWorms.open(actorFrom(pl.deckerActorId), { mode: 'infect', type: pl.type, rating: num(pl.rating) });
  }

  static async glitch(pl) {
    const decker = actorFrom(pl.deckerActorId);
    const prog = decker?.items.get(pl.programId);
    const total = (await new Roll('1d6x + 1d6x').evaluate()).total;
    const g = W.glitch(total);
    const apply = g.crash ? `🪱 Mark ${esc(prog?.name ?? 'the program')} crashed`
      : g.boxes ? `🪱 Mark ${g.boxes} box${g.boxes === 1 ? '' : 'es'} on the persona` : '';
    await post(`Glitch Table — ${esc(prog?.name ?? 'utility')}`, [
      `<div class="sr-staging-result">2D6 ${g.total}: ${g.label}. ${g.text}</div>`, meta('Matrix p.82.'),
      apply && button('sr-worm-glitch-apply-btn', { deckerActorId: pl.deckerActorId, programId: pl.programId, crash: g.crash, boxes: g.boxes }, apply)], { gm: true });
  }

  static async applyGlitch(pl) {
    const decker = actorFrom(pl.deckerActorId);
    if (!decker) return;
    if (pl.crash) await decker.items.get(pl.programId)?.update({ 'system.tarState': 'crashed' });
    else if (pl.boxes) {
      const cur = decker.system.orthodoxMatrixCM?.value ?? 0;
      await decker.update({ 'system.orthodoxMatrixCM.value': Math.min(10, cur + num(pl.boxes)) });
    }
  }

  /** One Combat Turn of a spawnworm: the program and the points are pre-filled and editable. */
  static async drain(pl) {
    const decker = actorFrom(pl.deckerActorId);
    if (!decker) return false;
    const worms = W.of(decker);
    const worm = worms.find(w => w.id === pl.wormId) ?? worms.find(w => w.type === 'spawnworm') ?? null;
    const programs = SR3EOrthoWorms.programs(decker);
    const lost = W.lostBy(worms);
    const next = W.spawnTarget(programs, { lost, target: worm?.target ?? '' });
    if (!next) { ui.notifications.info(`No running program is left on ${decker.name}'s deck.`); return false; }
    let got = null;
    const wireDialog = (app, html) => {
      html?.querySelector('#ow-drain')?.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
    };
    await foundry.applications.api.DialogV2.wait({
      window: { title: `🪱 Spawnworm — ${decker.name}` },
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      content: `<label style="${FIELD}">Program (highest-rated; keep it until it crashes; mind crashguard)
          <select id="ow-p">${programs.filter(p => !p.crashed && W.drained(p, lost) > 0).map(p =>
            `<option value="${p.id}"${p.id === next.id ? ' selected' : ''}>${esc(p.name)} ${W.drained(p, lost)}</option>`).join('')}</select></label>
        <label style="${FIELD}">Rating points this Combat Turn <input id="ow-drain" type="number" min="1" value="${worm?.drain ?? pl.drain}"/></label>
        ${worm ? '' : '<p style="font-size:11px">This worm is not recorded on the deck: record it first, or the points are not remembered.</p>'}`,
      buttons: [
        { label: '🪱 Drain', action: 'go', default: true, callback: (_e, _b, d) => {
          got = { id: d.element.querySelector('#ow-p').value, drain: num(d.element.querySelector('#ow-drain').value) };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!got || got.drain < 1) return false;
    const prog = programs.find(p => p.id === got.id);
    const step = W.spawnDrain(prog, got.drain, lost);
    if (worm) {
      // This worm's own share: what it had taken, plus what this turn took.
      const taken = (worm.lost?.[prog.id] ?? 0) + (step.before - step.after);
      await SR3EOrthoWorms.save(decker, worms.map(w => (w.id === worm.id
        ? { ...w, drain: got.drain, target: step.crashed ? '' : prog.id, lost: { ...(w.lost ?? {}), [prog.id]: taken } } : w)));
    }
    if (step.crashed) await decker.items.get(prog.id)?.update({ 'system.tarState': 'crashed' });
    await post(`Spawnworm — ${esc(decker.name)}`, [
      `<div class="sr-staging-result">${esc(prog.name)}: rating ${step.before} → ${step.after}${step.crashed ? ' — it crashes' : ''}.</div>`,
      meta('Again at the end of each Combat Turn (Matrix p.93). The lowered figure is not put into dialogs for you.'),
      button('sr-worm-drain-btn', { deckerActorId: pl.deckerActorId, wormId: worm?.id ?? '', rating: pl.rating, drain: got.drain }, '🪱 Next Combat Turn (GM)')], { gm: true });
    return true;
  }
}
