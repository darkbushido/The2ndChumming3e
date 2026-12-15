/**
 * 🕯 Ritual sorcery · MitS pp.34-38 (TODO 369, part 2): the guided flow. Rules are `data/ritual-sorcery.mjs`; this is the
 * window, the rolls and the cards.
 *
 * The leader's client runs it. The state (team, Ritual Pool, step) rides in each card's button payload, so no record is
 * kept and a reload loses nothing. Every roll is `rollThen`, so explosions are 💥 clicks and the next card waits.
 * ⚠ Offer, never apply: a test posts a card; Drain is a button per member; withdrawing and losing dice are buttons.
 */
import { RitualSorcery as R, SENDING_LABELS, LINK_LABELS } from './data/ritual-sorcery.mjs';
import { actorRef, actorFrom } from './data/actor-ref.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const int = v => parseInt(v, 10) || 0;
const attr = (a, k) => a.system.attributes?.[k]?.value ?? a.system.attributes?.[k]?.base ?? 0;
const json = o => JSON.stringify(o).replace(/'/g, '&#39;');

export const SR3ERitual = {
  /** An actor's Sorcery rating and whether Ritual Sorcery is a specialisation of it. */
  sorceryOf(actor) {
    const sk = actor.items.find(i => i.type === 'skill' && /^sorcery$/i.test(i.name));
    const spec = (sk?.system?.specialisations ?? []).some(s => /ritual/i.test(s.name ?? ''));
    return { rating: game.sr3e.SR3EActor.sorceryRating(actor), spec };
  },

  /** The learned Force of the named spell on this actor; null when they do not know it. */
  knownForce(actor, name) {
    const sp = actor.items.find(i => i.type === 'spell' && i.name.toLowerCase() === String(name).toLowerCase());
    return sp ? (Number.isInteger(sp.system.force) ? sp.system.force : 99) : null;   // a spell with no recorded Force is not capped
  },

  /** A shamanic lodge (shaman) or hermetic circle (mage) on the sheet, and its rating (p.34). */
  placeOf(actor) {
    const rating = it => game.sr3e.ItemRating?.itemRating(it) ?? 0;
    const shaman = /sham/i.test(String(actor.system.magicTradition ?? ''));
    const hits = actor.items.filter(i => (shaman ? /lodge/i : /circle/i).test(i.name));
    if (!hits.length) return null;
    const best = hits.reduce((a, b) => (rating(b) > rating(a) ? b : a));
    return { kind: shaman ? 'lodge' : 'circle', rating: rating(best) };
  },

  /** The spell-pool dice an actor has left (the sheet's formula — the derived cache can be stale). */
  spellPoolLeft(actor) {
    const base = game.sr3e.SR3EActor.spellPoolFor(actor.system.attributes ?? {}) ?? 0;
    return Math.max(0, base + (actor.system.spellPoolMod ?? 0) - (actor.system.spellPoolSpent ?? 0));
  },

  /* ── The window ──────────────────────────────────────────────────────────── */

  async open(leader) {
    const spells = leader.items.filter(i => i.type === 'spell' && R.allowed(i.system.category))
      .sort((a, b) => a.name.localeCompare(b.name));
    if (!spells.length) { ui.notifications.warn(`${leader.name} knows no spell that can be cast as ritual sorcery.`); return; }
    const others = game.sr3e.sceneFirst(game.actors.filter(a => (a.type === 'character' || a.type === 'npc')
      && game.sr3e.isLiveActor(a) && a.id !== leader.id && SR3ERitual.sorceryOf(a).rating > 0));
    const rows = others.map(a => `<label style="display:flex;gap:6px;align-items:center">
        <input type="checkbox" class="rs-member" data-ref="${actorRef(a)}"/>
        <span style="flex:1">${esc(a.name)} <span style="color:var(--sr-muted)">Sorcery ${SR3ERitual.sorceryOf(a).rating}</span></span>
        <label title="The spotter adds no dice; one only (p.37)"><input type="radio" name="rs-spotter" class="rs-spot" data-ref="${actorRef(a)}"/> spotter</label></label>`).join('');
    const opts = spells.map(s => `<option value="${s.id}">${esc(s.name)} (${esc(s.system.category || '—')}, F${s.system.force ?? '?'})</option>`).join('');
    let go = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Ritual sorcery — ${leader.name} leads` },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:4px 0;font-size:12px;max-height:520px;overflow-y:auto">
        <label>Spell <select id="rs-spell">${opts}</select></label>
        <label>Force <input type="number" id="rs-force" min="1" style="width:60px"/></label>
        <div style="font-weight:600">Team (the leader is in it)</div>${rows || '<em>No other Sorcery-capable actors.</em>'}
        <div style="font-weight:600;margin-top:4px">Target</div>
        <label>It is <select id="rs-target">${Object.entries(SENDING_LABELS).map(([k, v]) => `<option value="${k}" ${k === 'person' ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label><input type="checkbox" id="rs-fast"/> moving faster than normal movement (+2, p.37)</label>
        <label><input type="checkbox" id="rs-area"/> an area spell (−1)</label>
        <label><input type="checkbox" id="rs-seen"/> the leader can see the target (or the spotter can) — no Linking Test</label>
        <div id="rs-link" style="display:flex;flex-direction:column;gap:4px">
          <label>Where is it? <select id="rs-loc">${Object.entries(LINK_LABELS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
          <label><input type="checkbox" id="rs-astral"/> the target is astrally active (−2)</label>
          <label>Behind an astral barrier, Force <input type="number" id="rs-barrier" min="0" value="0" style="width:50px"/></label>
          <label>Hidden by a concealment power, the critter's Essence <input type="number" id="rs-conceal" min="0" value="0" style="width:50px"/></label>
        </div>
        <label>Sorcery Test target number <input type="number" id="rs-tn" min="2" value="4" style="width:55px"/>
          <span style="color:var(--sr-muted)"> the spell's Target Attribute on the target (p.182)</span></label>
        <div id="rs-sum" style="border-top:1px solid var(--sr-border);padding-top:4px;color:var(--sr-muted)"></div></div>`,
      render: (_e, d) => {
        const el = d.element, $ = s => el.querySelector(s);
        const refresh = () => {
          const sp = leader.items.get($('#rs-spell').value);
          if (document.activeElement !== $('#rs-force') && !$('#rs-force').dataset.touched) $('#rs-force').value = Number.isInteger(sp?.system.force) ? sp.system.force : 1;
          const force = Math.max(1, int($('#rs-force').value));
          const team = SR3ERitual.teamFrom(leader, el, sp?.name);
          const place = SR3ERitual.placeOf(leader);
          const seen = $('#rs-seen').checked;
          $('#rs-link').style.display = seen ? 'none' : 'flex';
          const warn = R.warnings({ spell: { name: sp?.name, category: sp?.system.category }, force, members: team.members, place,
            sameTradition: new Set(team.members.map(m => m.tradition).filter(Boolean)).size <= 1 });
          const mats = R.materials(sp?.system.category, force);
          const link = seen ? null : R.linkTN({ location: $('#rs-loc').value, astralActive: $('#rs-astral').checked, barrier: int($('#rs-barrier').value), concealment: int($('#rs-conceal').value) });
          const send = R.sendingTN({ target: $('#rs-target').value, fast: $('#rs-fast').checked, area: $('#rs-area').checked });
          $('#rs-sum').innerHTML = `Ritual Pool <b>${R.pool(team.members)}</b> · team ${team.members.length} of ${R.maxTeam(team.members)}${link ? ` · Linking TN <b>${link}</b>` : ''} · Sending TN <b>${send}</b>
            ${mats ? `<br>Materials ${mats.nuyen.toLocaleString('en-US')}¥ (${mats.avail}${mats.legality !== 'Legal' ? `, Legality ${mats.legality}` : ''}), used up whatever happens (p.34).` : ''}
            ${warn.map(w => `<br><span style="color:var(--sr-amber)">⚠ ${esc(w)}</span>`).join('')}`;
        };
        el.addEventListener('input', e => { if (e.target.id === 'rs-force') e.target.dataset.touched = '1'; refresh(); });
        el.addEventListener('change', refresh);
        refresh();
      },
      buttons: [
        { label: 'Begin the ritual', action: 'go', default: true, callback: (_e, _b, d) => {
            const el = d.element, $ = s => el.querySelector(s);
            const sp = leader.items.get($('#rs-spell').value);
            go = { sp, force: Math.max(1, int($('#rs-force').value)), team: SR3ERitual.teamFrom(leader, el, sp?.name),
              seen: $('#rs-seen').checked, tn: Math.max(2, int($('#rs-tn').value)),
              linkTN: R.linkTN({ location: $('#rs-loc').value, astralActive: $('#rs-astral').checked, barrier: int($('#rs-barrier').value), concealment: int($('#rs-conceal').value) }),
              sendTN: R.sendingTN({ target: $('#rs-target').value, fast: $('#rs-fast').checked, area: $('#rs-area').checked }) };
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!go?.sp) return;
    const members = go.team.members;
    const ctx = {
      leader: actorRef(leader), spell: { id: go.sp.id, name: go.sp.name, category: go.sp.system.category ?? '', drain: go.sp.system.drain ?? '', force: go.force },
      team: members, pool: R.pool(members), linkNeeded: !go.seen, linkTN: go.linkTN, sendTN: go.sendTN, tn: go.tn,
      done: [], focusUsed: false,
    };
    const warn = R.warnings({ spell: { name: go.sp.name, category: go.sp.system.category }, force: go.force, members, place: SR3ERitual.placeOf(leader),
      sameTradition: new Set(members.map(m => m.tradition).filter(Boolean)).size <= 1 });
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: leader }), content: SR3ERitual.card(ctx, 'The ritual begins',
      `${esc(leader.name)} leads ${members.length > 1 ? `a team of ${members.length}` : 'alone'}: <b>${esc(go.sp.name)}</b> at Force ${go.force}. Ritual Pool <b>${ctx.pool}</b> — it does not refresh (p.36).
       <br>The team drops any sustained spells, Spell Defense and shielding; the spotter projects. Everyone is dual-natured for the duration (p.36).
       ${warn.map(w => `<br><span style="color:var(--sr-amber)">⚠ ${esc(w)}</span>`).join('')}`) });
  },

  /** The team ticked in the window → `{ members }` with the leader first. */
  teamFrom(leader, el, spellName) {
    const mk = (a, spotter = false) => {
      const so = SR3ERitual.sorceryOf(a);
      return { ref: actorRef(a), name: a.name, sorcery: so.rating, spec: so.spec, spotter, tradition: a.system.magicTradition ?? '',
        knowsForce: SR3ERitual.knownForce(a, spellName) };
    };
    const members = [mk(leader)];
    el.querySelectorAll('.rs-member:checked').forEach(c => {
      const a = actorFrom(c.dataset.ref);
      if (a) members.push(mk(a, !!el.querySelector(`.rs-spot[data-ref="${c.dataset.ref}"]`)?.checked));
    });
    return { members };
  },

  /* ── Cards ───────────────────────────────────────────────────────────────── */

  /** The card: a title, the body, and the buttons the ritual offers next. */
  card(ctx, title, body, extraButtons = '') {
    const btn = (action, text, who, more = {}) =>
      `<button type="button" class="sr-ritual-btn" data-payload='${json({ action, ctx, who, ...more })}'>${text}</button>`;
    const next = ctx.aborted || ctx.finished ? '' : (() => {
      const stepsLeft = (ctx.linkNeeded ? ['link'] : []).concat(['send', 'sorcery']).filter(s => !ctx.done.includes(s));
      const label = { link: '🔗 Linking Test', send: '📡 Sending Test', sorcery: '✦ Sorcery Test' }[stepsLeft[0]];
      return label ? btn('step', label, ctx.leader, { step: stepsLeft[0] }) : '';
    })();
    const withdraws = ctx.aborted || ctx.finished ? '' : ctx.team.filter(m => m.ref !== ctx.leader && !m.out && !m.spotter && m.sorcery > 0)
      .map(m => btn('withdraw', `${esc(m.name)} withdraws or falls (−${R.memberDice(m)} dice)`, m.ref, { member: m.ref })).join('');
    return `<div class="sr-roll-card">
      <div class="sr-roll-header">🕯 Ritual sorcery — ${esc(ctx.spell.name)} [F${ctx.spell.force}]: ${esc(title)}</div>
      <div class="sr-roll-meta">${body}</div>
      <div class="sr-soak-action" style="display:flex;flex-direction:column;gap:4px">${next}${extraButtons}${withdraws ? `<details><summary style="font-size:11px;color:var(--sr-muted)">Someone leaves the team…</summary>${withdraws}</details>` : ''}</div>
    </div>`;
  },

  /** A step button: the leader picks the dice, then the roll goes through `rollThen`. */
  async step(pl) {
    const ctx = pl.ctx, leader = actorFrom(ctx.leader);
    if (!leader) return;
    const tn = { link: ctx.linkTN, send: ctx.sendTN, sorcery: ctx.tn }[pl.step];
    const wound = game.sr3e.SR3EActor.woundTN(leader);
    const spellLeft = SR3ERitual.spellPoolLeft(leader);
    const foci = game.sr3e.SR3EFoci.list(leader);
    let alloc = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${{ link: 'Linking', send: 'Sending', sorcery: 'Sorcery' }[pl.step]} Test — ${leader.name}` },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:4px 0;font-size:12px">
        <div>Target number <b>${Math.max(2, tn + wound)}</b>${wound ? ` (${tn} + the leader's injury ${wound})` : ''}. Only the leader's modifiers count (p.36).</div>
        <label>Dice from the Ritual Pool (${ctx.pool} left) <input type="number" id="rt-pool" value="${ctx.pool}" min="0" max="${ctx.pool}" style="width:60px"/></label>
        ${spellLeft ? `<label>The leader's Spell Pool (${spellLeft}) <input type="number" id="rt-spell" value="0" min="0" max="${spellLeft}" style="width:60px"/></label>` : ''}
        ${foci.some(f => f.kind === 'power' || f.kind === 'specific' || f.kind === 'category' || f.kind === 'expendable') && pl.step === 'sorcery' ? '<div style="color:var(--sr-muted)">Foci: a focus adds its dice only once over the whole ritual (p.36) — you are asked next.</div>' : ''}</div>`,
      buttons: [
        { label: 'Roll', action: 'go', default: true, callback: (_e, _b, d) => {
            alloc = { pool: Math.min(ctx.pool, Math.max(0, int(d.element.querySelector('#rt-pool')?.value))), spell: Math.max(0, int(d.element.querySelector('#rt-spell')?.value)) };
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!alloc) return;
    const spell = alloc.spell > 0 ? await leader.spendSpellPool(alloc.spell) : 0;
    let focus = { dice: 0, parts: [] };
    if (pl.step === 'sorcery' && !ctx.focusUsed) {
      focus = await game.sr3e.SR3EFoci.promptDice(leader, { test: { kind: 'sorcery', spell: { name: ctx.spell.name, category: ctx.spell.category } } });
    }
    const dice = alloc.pool + spell + focus.dice;
    if (dice < 1) { ui.notifications.warn('No dice to roll.'); return; }
    const next = { ...ctx, pool: ctx.pool - alloc.pool, focusUsed: ctx.focusUsed || focus.dice > 0 };
    const label = `🕯 ${leader.name} — ${{ link: 'Linking', send: 'Sending', sorcery: 'Sorcery' }[pl.step]} Test (TN ${Math.max(2, tn + wound)}, ${dice} dice${focus.dice ? `, ${focus.parts.join(', ')}` : ''})`;
    await game.sr3e.SR3EActor.rollThen(leader, dice, Math.max(2, tn + wound), {
      label, followUp: { kind: 'ritualStep', ctx: { ...next, rolling: pl.step, dice } },
    });
  },

  /** `rollThen` follow-up: the step's result card, with the next button. */
  async rolled(ctx, res) {
    const leader = actorFrom(ctx.leader);
    if (!leader) return;
    const s = res?.successes ?? 0;
    const step = ctx.rolling;
    const clean = { ...ctx, rolling: undefined, dice: undefined, done: [...ctx.done, step] };
    const F = ctx.spell.force;
    const allOnes = game.sr3e.SR3EActor.isRuleOfOne(res?.ones ?? 0, res?.dice?.length ?? 0);
    let title, body, extra = '';
    if (step === 'link' || step === 'send') {
      const h = R.hours(F, s);
      const what = step === 'link' ? 'Forming the link' : 'The sending';
      if (h === null) {
        clean.aborted = true;
        title = `${step === 'link' ? 'Linking' : 'Sending'} Test failed`;
        body = `No successes: <b>the spell aborts</b> and every member resists Drain (p.37).${allOnes ? ' All ones — a glitch.' : ''}`;
        extra = SR3ERitual.drainButtons(clean);
      } else {
        title = `${step === 'link' ? 'Linking' : 'Sending'} Test: ${s} success${s === 1 ? '' : 'es'}`;
        body = `${what} takes <b>${h} hour${h === 1 ? '' : 's'}</b> (Force ${F} ÷ ${s}). ${step === 'send'
          ? `The target makes a Perception Test at TN ${R.noticeTN(false)} (${R.noticeTN(true)} if Awakened) to feel the sending; an astral observer's TN is ${R.observerTN(F, h)} (10 − Force + the hours left). Identifying one team member by astral signature takes ${R.signatureSuccesses(ctx.team.length)} Assensing successes (pp.36-37).`
          : 'The link needs a tissue sample, a bonded focus or an integral piece of the target (p.37).'}`;
      }
    } else {
      clean.finished = true;
      const leaderMagic = attr(leader, 'magic');
      title = `Sorcery Test: ${s} success${s === 1 ? '' : 'es'}`;
      body = `${allOnes ? '<b>All ones — a glitch</b>; Drain is +2 harder (p.182).<br>' : ''}Make the standard <b>Spell Resistance Test</b> if the spell needs one; allies may give Spell Defense if they learned of the sending in time (p.38). The <b>net successes</b> set the effect.
        <br>An area spell's base radius is the leader's Magic, <b>${R.radius(leaderMagic)} m</b>, widened or narrowed by dice from the pool; it reaches only what the leader or spotter can see (p.38). A Detection spell reaches the target; with the target gaining the benefit its range is Force × Magic = ${R.detectionRange(F, leaderMagic)} m (p.38).
        <br>Leftover Ritual Pool dice: <b>${clean.pool}</b> — they go to the members' Drain Tests, or to sustaining: each die holds a Sustained spell for ${leaderMagic} hour${leaderMagic === 1 ? '' : 's'} (p.38).`;
      extra = SR3ERitual.drainButtons(clean);
    }
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: leader }), content: SR3ERitual.card(clean, title, body, extra) });
  },

  /** One 🌀 Resist Drain button per member who has not yet: each resists as if they cast it (p.38). */
  drainButtons(ctx) {
    const shares = R.drainShares(ctx.pool, ctx.team.length);
    return ctx.team.map((m, i) => `<button type="button" class="sr-ritual-btn" data-payload='${json({ action: 'drain', ctx, who: m.ref, member: m.ref, share: shares[i] })}'>⚡ ${esc(m.name)}: Resist Drain${shares[i] ? ` (+${shares[i]} pool dice)` : ''}</button>`).join('');
  },

  /** Someone leaves: the pool loses their Sorcery; an empty pool aborts and everyone resists Drain (pp.36-37). */
  async withdraw(pl) {
    const ctx = pl.ctx, leader = actorFrom(ctx.leader);
    const m = ctx.team.find(x => x.ref === pl.member);
    if (!m || !leader) return;
    const out = R.lose(ctx.pool, m);
    const next = { ...ctx, pool: out.pool, team: ctx.team.map(x => (x.ref === m.ref ? { ...x, out: true } : x)), aborted: out.aborted };
    const body = `${esc(m.name)} leaves the ritual: the Ritual Pool drops by ${R.memberDice(m)} to <b>${out.pool}</b>.
      ${out.aborted ? '<br><b>The pool is empty — the spell aborts</b> and every member resists Drain (p.37).' : ''}
      <br>${esc(m.name)} resists Drain now, without Ritual Pool or their own Sorcery dice, but with their Spell Pool and totem (p.37).`;
    const own = `<button type="button" class="sr-ritual-btn" data-payload='${json({ action: 'drain', ctx: next, who: m.ref, member: m.ref, share: 0, noSorcery: true })}'>⚡ ${esc(m.name)}: Resist Drain</button>`;
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: leader }), content: SR3ERitual.card(next, `${m.name} withdraws`, body, own + (out.aborted ? SR3ERitual.drainButtons({ ...next, team: next.team.filter(x => !x.out) }) : '')) });
  },

  /** ⚡ A member's Drain, as if they cast the spell (p.38) — the ordinary Drain card with the pool share added. */
  async drain(pl) {
    const actor = actorFrom(pl.member);
    if (!actor) return;
    const ctx = pl.ctx, force = ctx.spell.force;
    const physical = game.sr3e.SR3EActor.drainIsPhysical(force, actor.system.attributes, { astral: false, focusMagic: game.sr3e.SR3EFoci.powerMagic(actor) });
    await actor._postDrainCard({
      drainStr: ctx.spell.drain, force, sorceryRating: SR3ERitual.sorceryOf(actor).rating, drainIsPhysical: physical,
      spellName: ctx.spell.name, spellCategory: ctx.spell.category,
      bonusDice: Math.max(0, int(pl.share)), spellPoolForDrain: SR3ERitual.spellPoolLeft(actor), sustainTN: 0,
      drainNote: `Ritual drain: unused foci and the Ritual Pool share (${int(pl.share)} dice) may help; totem and Path modifiers apply (MitS p.38). ${pl.noSorcery ? 'Left the ritual — no Ritual Pool or own Sorcery dice (p.37).' : ''}`,
    });
  },
};
