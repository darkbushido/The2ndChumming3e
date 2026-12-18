/**
 * Orthodox IC that does not fight like killer IC, at the table — SR3 pp.227-231, Matrix pp.104-109 (TODO 404). Rules:
 * `data/orthodox-ic.mjs`. The IC sheet's ⚔ Roll Attack comes here for probe, scramble, crippler, ripper and trace; killer, blaster,
 * sparky and black IC keep the cybercombat attack and this class adds what happens when they CRASH the persona or kill the decker.
 *
 * Cards announce and offer: a tally, an attribute, the MPCP, a trace flag are written only on a click.
 */
import { actorFrom, actorRef } from './data/actor-ref.mjs';
import { OrthodoxIC as IC } from './data/orthodox-ic.mjs';
import { OrthodoxCybercombat as CC } from './data/orthodox-cybercombat.mjs';
import { OrthodoxBlackIC } from './data/orthodox-black-ic.mjs';
import { HackingPool } from './data/hacking-pool.mjs';
import { utilityRating } from './data/orthodox-maneuvers.mjs';

const SYS = 'The2ndChumming3e';
const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
const json = o => JSON.stringify(o).replace(/'/g, '&#39;');
const count = dice => (dice ?? []).filter(d => d.success).length;
const diceHtml = dice => (dice ?? []).map(d => `<span class="chase-die${d.success ? ' chase-die-best' : ''}">${d.total}</span>`).join('');
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
/** The owner writes; anyone else asks the GM (`sr3e.actor.set`). */
const setActor = (actor, changes) => (actor.isOwner ? actor.update(changes)
  : game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: actor.uuid, changes }));

export class SR3EOrthoIC {

  /* ── Setting the scene ─────────────────────────────────────────────────────────────────── */

  /** The IC's host and the live deckers on it (everyone live when nobody is logged on). */
  static scene(ic) {
    const host = ic.system.activeHostId ? actorFrom(ic.system.activeHostId) : null;
    if (!host) { ui.notifications.warn('No host linked — open the IC sheet and use Set Host.'); return null; }
    const live = game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a));
    const onHost = live.filter(a => a.system.orthodoxRunState?.currentHostId === host.id);
    const deckers = onHost.length ? onHost : live;
    if (!deckers.length) { ui.notifications.warn('No valid decker targets in world.'); return null; }
    const code = host.system.orthodoxSecurityCode ?? 'Green';
    const sv = host.system.orthodoxSecurityValue ?? 0;
    return { host, deckers, code, sv };
  }

  static deck(actor) { return actor?.system?.orthodoxDeck ?? {}; }

  /** The IC's own monitor modifier, and a trace's −1, on the TN it attacks at (SR3 p.226, Matrix p.105). */
  static icTN(ic, code, decker) {
    const traced = !!decker?.getFlag?.(SYS, 'traced');
    return IC.tracedAttackTN(CC.targetTN(code, 'intruding') + CC.cmPenalty(ic.system.orthodoxMatrixCM?.value), traced);
  }

  /** A DialogV2 with the given body; returns what `read(element)` gave when OK'd, or null. */
  static async ask({ title, content, wire, read, label = 'Roll' }) {
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title },
      content: `<div style="display:flex;flex-direction:column;gap:8px">${content}</div>`,
      render: wire ? (_e, dialog) => wire(dialog.element) : undefined,
      buttons: [
        { label, action: 'ok', default: true, callback: (_e, _b, dlg) => { out = read(dlg.element); } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    return out;
  }

  static deckerSelect(deckers, dataOf) {
    return `<label>Decker: <select id="oic-decker" style="width:100%">${deckers.map(a =>
      `<option value="${a.id}" ${Object.entries(dataOf(a)).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')}>${esc(a.name)}</option>`).join('')}</select></label>`;
  }

  static field(id, label, value, { min = 0, max = 40 } = {}) {
    return `<label>${label}: <input type="number" id="${id}" value="${value}" min="${min}" max="${max}" style="width:54px"></label>`;
  }

  /* ── Dispatch from the IC sheet's ⚔ Roll Attack ────────────────────────────────────────── */

  /** True when this IC type has its own flow here (the caller then stops); false → the killer-style cybercombat attack. */
  static async start(ic) {
    const kind = IC.kind(ic.system.orthodoxIcType);
    if (kind === 'probe') { await SR3EOrthoIC.probe(ic); return true; }
    if (kind === 'scramble') { await SR3EOrthoIC.scramble(ic); return true; }
    if (kind === 'crippler' || kind === 'ripper') { await SR3EOrthoIC.cripple(ic, kind); return true; }
    if (kind === 'trace') { await SR3EOrthoIC.trace(ic); return true; }
    return false;
  }

  /* ── Probe (SR3 p.228) ─────────────────────────────────────────────────────────────────── */

  static async probe(ic) {
    const sc = SR3EOrthoIC.scene(ic);
    if (!sc) return;
    const df = a => IC.detectionFactor(SR3EOrthoIC.deck(a).masking, SR3EOrthoIC.deck(a).sleazeRating);
    const got = await SR3EOrthoIC.ask({
      title: `${ic.name}: Probe Test`,
      content: `<p style="margin:0;font-size:12px">Probe IC is reactive: run this each time the decker makes a System Test. Its Rating against the decker's
          Detection Factor; every success goes on the security tally (${IC.PAGES.probe}).</p>
        ${SR3EOrthoIC.deckerSelect(sc.deckers, a => ({ df: df(a) }))}
        <div style="display:flex;gap:10px">${SR3EOrthoIC.field('oic-dice', 'Dice (Rating)', ic.system.rating ?? 1, { min: 1 })}
          ${SR3EOrthoIC.field('oic-tn', 'TN (Detection Factor)', 2, { min: 2, max: 30 })}</div>`,
      wire: el => {
        const sync = () => { const t = el.querySelector('#oic-decker').selectedOptions[0]; el.querySelector('#oic-tn').value = Math.max(2, parseInt(t.dataset.df) || 0); };
        el.querySelector('#oic-decker').addEventListener('change', sync); sync();
      },
      read: el => ({ deckerId: el.querySelector('#oic-decker').value, dice: parseInt(el.querySelector('#oic-dice').value) || 1,
        tn: parseInt(el.querySelector('#oic-tn').value) || 2 }),
    });
    if (!got) return;
    const decker = actorFrom(got.deckerId);
    if (!decker) return;
    await game.sr3e.SR3EActor.rollThen(ic, Math.max(1, got.dice), Math.max(2, got.tn), {
      label: `🔎 ${ic.name} — Probe Test vs Detection Factor ${got.tn}`,
      followUp: { kind: 'orthoProbe', ctx: { icName: ic.name, deckerActorId: actorRef(decker), deckerName: decker.name } },
    });
  }

  static async onProbe(ctx, res) {
    const decker = actorFrom(ctx.deckerActorId);
    const n = res.successes;
    const traced = !!decker?.getFlag?.(SYS, 'traced');
    const add = IC.tracedTally(n, traced);
    const tally = decker?.system?.orthodoxRunState?.securityTally ?? 0;
    await ChatMessage.create({
      speaker: { alias: 'Matrix' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🔎 Probe — ${esc(ctx.icName)} probes ${esc(ctx.deckerName)}</div>
        <div class="sr-staging-result" style="color:var(--sr-${n ? 'amber' : 'green'})">${n
          ? `⚠ ${plural(n, 'success', 'successes')}: <strong>+${add}</strong> on ${esc(ctx.deckerName)}'s security tally${traced ? ' (1 extra — traced, Matrix p.105)' : ''} (${IC.PAGES.probe}).`
          : `✓ No successes — the probe finds nothing this time.`}</div>
        ${n ? SR3EOrthoIC.applyButton({ action: 'tally', actorId: ctx.deckerActorId, to: tally + add },
          `📈 Raise ${esc(ctx.deckerName)}'s security tally to ${tally + add}`) : ''}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /** The reminder after a System Test: a deployed probe has a test to make (GM only). */
  static async probeReminder(decker, host) {
    const probes = game.actors.filter(a => a.type === 'ic' && game.sr3e.isLiveActor(a) && a.system.deployed && (a.system.activeHostId ?? '') === host.id
      && IC.kind(a.system.orthodoxIcType) === 'probe' && (a.system.orthodoxMatrixCM?.value ?? 0) < 10);
    if (!probes.length) return;
    await ChatMessage.create({
      whisper: ChatMessage.getWhisperRecipients('GM').map(u => u.id),
      content: `<div class="sr-roll-card"><div class="sr-roll-meta">🔎 ${esc(decker.name)} made a System Test and ${esc(host.name)} has probe IC
        deployed (${probes.map(p => esc(p.name)).join(', ')}): open its sheet and ⚔ Roll Attack for the Probe Test (${IC.PAGES.probe}).</div></div>`,
    });
  }

  /* ── Scramble (SR3 p.228) ──────────────────────────────────────────────────────────────── */

  static computer(actor) {
    const sk = actor.items.find(i => i.type === 'skill' && /computer|decking/i.test(i.name));
    return sk?.system?.rating ?? 0;
  }

  static async scramble(ic) {
    const sc = SR3EOrthoIC.scene(ic);
    if (!sc) return;
    const got = await SR3EOrthoIC.ask({
      title: `${ic.name}: Scramble Test`,
      content: `<p style="margin:0;font-size:12px">Scramble IC is reactive: run this when a decker FAILS to decrypt what it guards. Its Rating
          against the decker's Computer skill; a success destroys the data, a failure and the destruct code is suppressed (${IC.PAGES.scramble}).</p>
        ${SR3EOrthoIC.deckerSelect(sc.deckers, a => ({ comp: SR3EOrthoIC.computer(a) }))}
        <div style="display:flex;gap:10px">${SR3EOrthoIC.field('oic-dice', 'Dice (Rating)', ic.system.rating ?? 1, { min: 1 })}
          ${SR3EOrthoIC.field('oic-tn', 'TN (Computer)', 2, { min: 2, max: 30 })}</div>`,
      wire: el => {
        const sync = () => { const t = el.querySelector('#oic-decker').selectedOptions[0]; el.querySelector('#oic-tn').value = Math.max(2, parseInt(t.dataset.comp) || 0); };
        el.querySelector('#oic-decker').addEventListener('change', sync); sync();
      },
      read: el => ({ deckerId: el.querySelector('#oic-decker').value, dice: parseInt(el.querySelector('#oic-dice').value) || 1,
        tn: parseInt(el.querySelector('#oic-tn').value) || 2 }),
    });
    if (!got) return;
    const decker = actorFrom(got.deckerId);
    if (!decker) return;
    await game.sr3e.SR3EActor.rollThen(ic, Math.max(1, got.dice), Math.max(2, got.tn), {
      label: `🔐 ${ic.name} — Scramble Test vs Computer ${got.tn}`,
      followUp: { kind: 'orthoScramble', ctx: { icName: ic.name, deckerName: decker.name } },
    });
  }

  static async onScramble(ctx, res) {
    const boom = IC.scrambleDestroys(res.successes);
    await ChatMessage.create({
      speaker: { alias: 'Matrix' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🔐 Scramble — ${esc(ctx.icName)} vs ${esc(ctx.deckerName)}</div>
        <div class="sr-staging-result" style="color:var(--sr-${boom ? 'red' : 'green'})">${boom
          ? `✗ ${plural(res.successes, 'success', 'successes')}: the destruct code fires and the data it guards is destroyed (${IC.PAGES.scramble}).`
          : `✓ No successes: ${esc(ctx.deckerName)} suppresses the destruct code. The data survives.`}</div>
        <div class="sr-roll-meta" style="font-size:11px">Decrypting scramble IC adds nothing to the security tally; crashing it with an attack program does,
          unless it is suppressed. The GM decides which data it destroys — nothing is deleted for you.</div>
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /* ── Crippler and ripper (SR3 p.227, p.229) ────────────────────────────────────────────── */

  static async cripple(ic, kind) {
    const sc = SR3EOrthoIC.scene(ic);
    if (!sc) return;
    const ripper = kind === 'ripper';
    const preset = ic.system.orthodoxIcAttribute || IC.attributeOf(ic.system.orthodoxIcType) || 'bod';
    const rating = ic.system.rating ?? 1;
    const attrOpts = Object.entries(IC.ATTRIBUTES).map(([k, l]) => `<option value="${k}" ${k === preset ? 'selected' : ''}>${l}</option>`).join('');
    const dataOf = a => { const d = SR3EOrthoIC.deck(a); return { bod: d.bod ?? 0, evasion: d.evasion ?? 0, sensor: d.sensor ?? 0, masking: d.masking ?? 0,
      tn: SR3EOrthoIC.icTN(ic, sc.code, a), pool: a.system.derived?.availableHackingPool ?? 0 }; };
    const got = await SR3EOrthoIC.ask({
      title: `${ic.name}: ${ripper ? 'Ripper' : 'Crippler'} attack`,
      content: `<p style="margin:0;font-size:12px">A Success Contest, no damage: the host's Attack Test (Security Value ${sc.sv}) against the decker's test with the
          attacked attribute at TN ${rating} (the IC's Rating). The decker holding even or better loses nothing; otherwise the attribute drops 1 per 2 net
          successes. Armor and Hardening do not help (${ripper ? IC.PAGES.ripper : IC.PAGES.crippler}).</p>
        ${SR3EOrthoIC.deckerSelect(sc.deckers, dataOf)}
        <label>Attacks: <select id="oic-attr" style="width:100%">${attrOpts}</select></label>
        <div style="display:flex;gap:10px;flex-wrap:wrap">${SR3EOrthoIC.field('oic-adice', 'IC dice (Security Value)', sc.sv, { min: 1 })}
          ${SR3EOrthoIC.field('oic-atn', 'IC TN', 4, { min: 2, max: 30 })}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">${SR3EOrthoIC.field('oic-ddice', 'Decker dice (attribute)', 1, { min: 1 })}
          ${SR3EOrthoIC.field('oic-dtn', 'Decker TN (Rating)', rating, { min: 2, max: 30 })}
          ${SR3EOrthoIC.field('oic-hp', 'Hacking Pool', 0, { min: 0 })}</div>
        <div id="oic-note" style="font-size:11px;color:var(--sr-muted)"></div>`,
      wire: el => {
        const q = s => el.querySelector(s);
        const sync = () => {
          const t = q('#oic-decker').selectedOptions[0], attr = q('#oic-attr').value;
          q('#oic-atn').value = t.dataset.tn;
          q('#oic-ddice').value = Math.max(1, parseInt(t.dataset[attr]) || 0);
          const cap = Math.min(parseInt(t.dataset.pool) || 0, Math.max(1, parseInt(t.dataset[attr]) || 0));
          q('#oic-hp').max = cap; if ((parseInt(q('#oic-hp').value) || 0) > cap) q('#oic-hp').value = cap;
          q('#oic-note').textContent = `${IC.ATTRIBUTES[attr]} ${t.dataset[attr]} — Hacking Pool up to ${cap} (capped at the attribute dice, SR3 p.44).`;
        };
        q('#oic-decker').addEventListener('change', sync); q('#oic-attr').addEventListener('change', sync); sync();
      },
      read: el => {
        const q = s => el.querySelector(s);
        return { deckerId: q('#oic-decker').value, attr: q('#oic-attr').value,
          adice: parseInt(q('#oic-adice').value) || 1, atn: parseInt(q('#oic-atn').value) || 4,
          ddice: parseInt(q('#oic-ddice').value) || 1, dtn: parseInt(q('#oic-dtn').value) || rating,
          hp: parseInt(q('#oic-hp').value) || 0 };
      },
    });
    if (!got) return;
    const decker = actorFrom(got.deckerId);
    if (!decker) return;
    const current = SR3EOrthoIC.deck(decker)[got.attr] ?? 0;
    const cap = HackingPool.cap(got.hp, Math.max(1, current));
    const spent = cap > 0 ? await decker.spendHackingPool(cap) : 0;
    const ctx = { icActorId: actorRef(ic), deckerActorId: actorRef(decker), icName: ic.name, deckerName: decker.name,
      icType: ic.system.orthodoxIcType ?? '', rating, ripper, attr: got.attr, current, code: sc.code };
    await game.sr3e.SR3EActor.rollOpposedPair('ortho-cripple', ctx,
      { actor: ic, pool: Math.max(1, got.adice), tn: Math.max(2, got.atn), label: `🦠 ${ic.name} attacks ${decker.name}'s ${IC.ATTRIBUTES[got.attr]}` },
      { actor: decker, pool: Math.max(1, got.ddice) + spent, tn: Math.max(2, got.dtn), label: `🛡 ${decker.name} tests ${IC.ATTRIBUTES[got.attr]} (${rating})` });
  }

  static async onCripple(ctx, icDice, deckerDice) {
    const a = count(icDice), d = count(deckerDice);
    const r = IC.cripple({ icHits: a, deckerHits: d, current: ctx.current, ripper: ctx.ripper });
    const label = IC.ATTRIBUTES[ctx.attr];
    let body;
    if (!a || r.net === 0) {
      body = `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${esc(ctx.deckerName)}'s ${label} holds (${a} vs ${d}).</div>`;
    } else if (r.net < 2) {
      body = `<div class="sr-staging-result" style="color:var(--sr-green)">✓ 1 net success does no damage: 2 net successes cost 1 point (SR3 p.227).</div>`;
    } else if (!r.loss) {
      body = `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${label} is already at ${r.floor}: a ${ctx.ripper ? 'ripper' : 'crippler'} cannot take it lower
        ${ctx.ripper ? '' : '(SR3 p.227)'}.</div>`;
    } else {
      body = `<div class="sr-staging-result" style="color:var(--sr-red)">✗ ${r.net} net successes: ${esc(ctx.deckerName)}'s <strong>${label}</strong> drops
        ${r.loss} (${ctx.current} → ${r.value}). Neither Armor nor Hardening applies.</div>
        ${SR3EOrthoIC.applyButton({ action: 'attr', actorId: ctx.deckerActorId, attr: ctx.attr, to: r.value },
          `🦠 Lower ${esc(ctx.deckerName)}'s ${label} to ${r.value}`)}`;
    }
    if (r.atZero) {
      body += `<div class="sr-staging-result" style="color:var(--sr-red)">☠ ${label} is at 0: the ripper now tests against the MPCP (SR3 p.229).</div>
        ${SR3EOrthoIC.rollButton({ test: 'mpcp', kind: 'ripper', icActorId: ctx.icActorId, deckerActorId: ctx.deckerActorId },
          `🎲 Ripper Test vs MPCP (GM)`)}`;
    }
    await ChatMessage.create({
      speaker: { alias: 'Cybercombat' },
      content: `<div class="sr-roll-card sr-miji-card"><div class="sr-roll-header">🦠 ${ctx.ripper ? 'Ripper' : 'Crippler'} — ${esc(ctx.icName)} vs ${esc(ctx.deckerName)}'s ${label}</div>
        <div class="sr-miji-result-grid">
          <div><strong>${esc(ctx.icName)}</strong> (attack): ${plural(a, 'hit')}<br>${diceHtml(icDice)}</div>
          <div><strong>${esc(ctx.deckerName)}</strong> (${label} ${ctx.current}): ${plural(d, 'hit')}<br>${diceHtml(deckerDice)}</div></div>
        ${body}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /* ── The MPCP shot: ripper at zero, blaster/sparky on a crash, black IC's parting shot ─── */

  /** What the shot is, from the IC and decker as they stand now. */
  static shotOf(pl) {
    const ic = actorFrom(pl.icActorId), decker = actorFrom(pl.deckerActorId);
    if (!ic || !decker) return null;
    const d = SR3EOrthoIC.deck(decker);
    const down = (decker.system.orthodoxMatrixCM?.value ?? 0) >= 10;
    const rating = pl.kind === 'black' ? IC.blackRating(ic.system.rating ?? 1, down) : (ic.system.rating ?? 1);
    return { ic, decker, rating, mpcp: d.mccp ?? 0, hardening: game.sr3e.SR3EActor.hardeningOf(decker), ...IC.mpcpShot(pl.kind, { rating, mpcp: d.mccp ?? 0, hardening: game.sr3e.SR3EActor.hardeningOf(decker) }) };
  }

  /** The GM's click on a roll button. */
  static async rollShot(pl) {
    const s = SR3EOrthoIC.shotOf(pl);
    if (!s) return void ui.notifications.warn('That IC or decker is gone.');
    const name = pl.kind === 'black' ? 'Black IC parting shot' : `${pl.kind[0].toUpperCase()}${pl.kind.slice(1)} Test`;
    await game.sr3e.SR3EActor.rollThen(s.ic, s.dice, s.tn, {
      label: `💥 ${s.ic.name} — ${name} vs MPCP ${s.mpcp}${s.hardening ? ` + Hardening ${s.hardening}` : ''}${pl.kind === 'sparky' ? ' + 2' : ''} (TN ${s.tn})`,
      followUp: { kind: 'orthoMpcp', ctx: { ...pl, mpcp: s.mpcp, rating: s.rating, hardening: s.hardening, icName: s.ic.name, deckerName: s.decker.name } },
    });
  }

  static async onMpcp(ctx, res) {
    const loss = IC.mpcpLoss(ctx.mpcp, res.successes);
    const page = IC.PAGES[ctx.kind] ?? IC.PAGES.blaster;
    let extra = '';
    if (ctx.kind === 'sparky') {
      const dmg = IC.sparkyDamage({ rating: ctx.rating, successes: res.successes, hardening: ctx.hardening });
      const soakCtx = json({ attackerActorId: ctx.icActorId, targetActorId: ctx.deckerActorId, isMelee: false,
        stagedPower: dmg.power, stagedLevel: dmg.level, isStun: true, rawDamage: `${dmg.power}${dmg.level}`,
        resistAttr: 'body', noArmor: true, noKnockdown: true,
        noArmorNote: `Sparky IC: Hardening already taken off the Power — ${IC.PAGES.sparky}` });
      extra = `<div class="sr-staging-result" style="color:var(--sr-red)">⚡ The jolt also does <strong>${dmg.power}${dmg.level} Stun</strong> to ${esc(ctx.deckerName)}
          (${ctx.rating}M staged up 1 per 2 successes, Hardening off the Power; non-lethal, ${IC.PAGES.sparky}).</div>
        <div class="sr-roll-meta" style="font-size:11px">The book's example resists it with Body. A deck with an ICCM biofeedback filter may roll Body or Willpower and keep the better (Matrix p.109).</div>
        <div class="sr-soak-action"><button class="sr-soak-btn" data-payload='${soakCtx}'>🛡 ${esc(ctx.deckerName)}: Resist the sparky jolt (Body)</button></div>`;
    }
    const lost = res.successes
      ? `<div class="sr-staging-result" style="color:var(--sr-red)">✗ ${plural(res.successes, 'success', 'successes')}: MPCP ${ctx.mpcp} → <strong>${loss.value}</strong>
          (−${loss.loss}). Replacing the MPCP is the only way to restore itXX raised the TN; Armor has no effect.</div>
        ${loss.loss ? SR3EOrthoIC.applyButton({ action: 'mpcp', actorId: ctx.deckerActorId, to: loss.value }, `🖥 Lower ${esc(ctx.deckerName)}'s MPCP to ${loss.value}`) : ''}`
      : `<div class="sr-staging-result" style="color:var(--sr-green)">✓ No successes — the MPCP is unharmed.</div>`;
    const wiped = loss.destroyed && ctx.kind === 'black'
      ? `<div class="sr-staging-result" style="color:var(--sr-red)">☠ The MPCP is destroyed: the IC deletes all data downloaded during the run, in connected storage too, and the MPCP reads 0 (${IC.PAGES.black}).</div>` : '';
    await ChatMessage.create({
      speaker: { alias: 'Cybercombat' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">💥 ${esc(ctx.icName)} shoots ${esc(ctx.deckerName)}'s MPCP — ${plural(res.successes, 'success', 'successes')}</div>
        <div class="sr-roll-meta" style="font-size:11px">${page}</div>
        ${lost}${wiped}${extra}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /**
   * What a crash adds to the card (and, for black IC, replaces). `ctx` is the IC-attack payload (`icType`, ids, names, `attackerIsDecker`).
   * → { html, iconDown } — iconDown: black IC keeps the connection up when its icon falls.
   */
  static crashExtras(ctx) {
    const kind = IC.kind(ctx.icType);
    if (ctx.attackerIsDecker || !ctx.icActorId) return { html: '', iconDown: false };
    const pl = { test: 'mpcp', icActorId: ctx.icActorId, deckerActorId: ctx.deckerActorId };
    if (IC.shootsOnCrash(kind)) {
      const sparky = kind === 'sparky';
      return { iconDown: false, html: `<div class="sr-roll-meta" style="font-size:11px">${esc(ctx.icName)} is ${sparky ? 'sparky' : 'blaster'} IC: crashing the
          ${sparky ? 'persona' : 'icon'} lets it shoot the MPCP${sparky ? ' (MPCP + 2) and jolt the decker' : ''} (${IC.PAGES[kind]}).</div>
        ${SR3EOrthoIC.rollButton({ ...pl, kind }, `🎲 ${sparky ? 'Sparky' : 'Blaster'} Test vs MPCP (GM)`)}` };
    }
    if (kind === 'black') {
      return { iconDown: true, html: `<div class="sr-staging-result" style="color:var(--sr-red)">☠ ${esc(ctx.deckerName)}'s icon is DOWN, but the Matrix connection stays up
          (${IC.PAGES.black}): the IC takes control of the icon bandwidth, its Rating counts +2 (${IC.blackRating(ctx.icRating ?? 0, true)}), and the decker can only try to
          jack out — a Complex Action and Willpower (${IC.blackRating(ctx.icRating ?? 0, true)}) Test, with one more attack first.</div>` };
    }
    return { html: '', iconDown: false };
  }

  /** Black IC's parting shot at the MPCP when the decker dies or is knocked out (SR3 p.230) — offered on every black hit card. */
  static blackPartingShot(ctx) {
    if (ctx.attackerIsDecker || !ctx.icActorId) return '';
    return `<div class="sr-roll-meta" style="font-size:11px">If this kills ${esc(ctx.deckerName)} (or knocks them out, for non-lethal), the connection drops — but not before the IC
      shoots the MPCP as if it were blaster IC at DOUBLE its Rating, and a destroyed MPCP deletes the downloaded data (${IC.PAGES.black}).</div>
      ${SR3EOrthoIC.optButton({ test: 'mpcp', kind: 'black', icActorId: ctx.icActorId, deckerActorId: ctx.deckerActorId }, `☠ Black IC's parting shot at the MPCP (GM)`)}`;
  }

  /* ── Trace (Matrix pp.104-105) ─────────────────────────────────────────────────────────── */

  static async trace(ic) {
    const sc = SR3EOrthoIC.scene(ic);
    if (!sc) return;
    const rating = ic.system.rating ?? 1;
    const dataOf = a => ({ evasion: SR3EOrthoIC.deck(a).evasion ?? 0, tn: SR3EOrthoIC.icTN(ic, sc.code, a),
      carom: utilityRating(a.items, /^\s*carom\b/i), pool: a.system.derived?.availableHackingPool ?? 0 });
    const got = await SR3EOrthoIC.ask({
      title: `${ic.name}: Trace — hunt cycle`,
      content: `<p style="margin:0;font-size:12px">The hunt cycle: the IC "attacks" with the host's Security Value (Attack Test). The intruder tests Evasion against the
          trace's Rating (${rating}); at least 1 net success for the IC and it locks on, begins its location cycle and becomes reactive (${IC.PAGES.trace}).</p>
        ${SR3EOrthoIC.deckerSelect(sc.deckers, dataOf)}
        <div style="display:flex;gap:10px;flex-wrap:wrap">${SR3EOrthoIC.field('oic-adice', 'IC dice (Security Value)', sc.sv, { min: 1 })}
          ${SR3EOrthoIC.field('oic-atn', 'IC TN', 4, { min: 2, max: 30 })}
          ${SR3EOrthoIC.field('oic-redir', '+1 TN per Redirect Datatrail success', 0, { min: 0 })}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">${SR3EOrthoIC.field('oic-ddice', 'Decker dice (Evasion)', 1, { min: 1 })}
          ${SR3EOrthoIC.field('oic-dtn', 'Decker TN (Rating)', rating, { min: 2, max: 30 })}
          ${SR3EOrthoIC.field('oic-hp', 'Hacking Pool', 0, { min: 0 })}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">${SR3EOrthoIC.field('oic-jp', 'Jackpoint Trace Modifier (Matrix p.32)', 0, { min: -10, max: 20 })}
          ${SR3EOrthoIC.field('oic-carom', 'Carom rating', 0, { min: 0 })}</div>
        <div id="oic-note" style="font-size:11px;color:var(--sr-muted)"></div>`,
      wire: el => {
        const q = s => el.querySelector(s);
        const sync = () => {
          const t = q('#oic-decker').selectedOptions[0];
          q('#oic-atn').value = t.dataset.tn; q('#oic-ddice').value = Math.max(1, parseInt(t.dataset.evasion) || 0);
          q('#oic-carom').value = t.dataset.carom;
          const cap = Math.min(parseInt(t.dataset.pool) || 0, Math.max(1, parseInt(t.dataset.evasion) || 0));
          q('#oic-hp').max = cap; if ((parseInt(q('#oic-hp').value) || 0) > cap) q('#oic-hp').value = cap;
          q('#oic-note').textContent = `Hacking Pool up to ${cap} (capped at the Evasion dice, SR3 p.44). The IC's monitor and a recorded trace are already in its TN.`;
        };
        q('#oic-decker').addEventListener('change', sync); sync();
      },
      read: el => {
        const q = s => el.querySelector(s);
        return { deckerId: q('#oic-decker').value, adice: parseInt(q('#oic-adice').value) || 1, atn: parseInt(q('#oic-atn').value) || 4,
          redir: parseInt(q('#oic-redir').value) || 0, ddice: parseInt(q('#oic-ddice').value) || 1, dtn: parseInt(q('#oic-dtn').value) || rating,
          hp: parseInt(q('#oic-hp').value) || 0, jp: parseInt(q('#oic-jp').value) || 0, carom: parseInt(q('#oic-carom').value) || 0 };
      },
    });
    if (!got) return;
    const decker = actorFrom(got.deckerId);
    if (!decker) return;
    const cap = HackingPool.cap(got.hp, Math.max(1, SR3EOrthoIC.deck(decker).evasion ?? 0));
    const spent = cap > 0 ? await decker.spendHackingPool(cap) : 0;
    const ctx = { icActorId: actorRef(ic), deckerActorId: actorRef(decker), icName: ic.name, deckerName: decker.name,
      rating, jp: got.jp, carom: got.carom, hostId: actorRef(sc.host) };
    await game.sr3e.SR3EActor.rollOpposedPair('ortho-trace', ctx,
      { actor: ic, pool: Math.max(1, got.adice), tn: IC.traceHuntTN(got.atn, got.redir), label: `📡 ${ic.name} — trace hunt cycle` },
      { actor: decker, pool: Math.max(1, got.ddice) + spent, tn: Math.max(2, got.dtn), label: `🛡 ${decker.name} evades (Evasion vs ${rating})` });
  }

  static async onTrace(ctx, icDice, deckerDice) {
    const a = count(icDice), d = count(deckerDice);
    const net = IC.traceNet(a, d);
    const turns = IC.locationTurns({ jackpointTrace: ctx.jp, carom: ctx.carom, net });
    const body = net < 1
      ? `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${esc(ctx.deckerName)} evades the trace (${a} vs ${d}). The hunt cycle goes on until the IC hits, is crashed, or the intruder leaves.
          The relocate utility does not work during the hunt; crashing the IC does (${IC.PAGES.trace}).</div>`
      : `<div class="sr-staging-result" style="color:var(--sr-red)">✗ ${plural(net, 'net success', 'net successes')}: the trace locks on. The IC becomes reactive and its location cycle takes
          <strong>${plural(turns, 'full Combat Turn')}</strong> ((10 + jackpoint Trace ${ctx.jp >= 0 ? '+' : ''}${ctx.jp} + Carom ${ctx.carom}) ÷ ${net}). A Relocate-class utility or crashing the IC
          before then stops it (${IC.PAGES.trace}).</div>
        <div class="sr-roll-meta" style="font-size:11px">If it completes: the host logs the jackpoint's serial number and location, physical security is alerted (the GM decides what
          comes), proactive IC attack ${esc(ctx.deckerName)} at <strong>−1 TN</strong>, and every tally increase carries <strong>+1</strong>.</div>
        ${SR3EOrthoIC.applyButton({ action: 'traced', actorId: ctx.deckerActorId, turns, icName: ctx.icName },
          `📡 Record: ${esc(ctx.deckerName)} is traced (−1 TN for proactive IC, +1 per tally increase)`)}`;
    await ChatMessage.create({
      speaker: { alias: 'Cybercombat' },
      content: `<div class="sr-roll-card sr-miji-card"><div class="sr-roll-header">📡 Trace — ${esc(ctx.icName)} vs ${esc(ctx.deckerName)}</div>
        <div class="sr-miji-result-grid">
          <div><strong>${esc(ctx.icName)}</strong> (hunt): ${plural(a, 'hit')}<br>${diceHtml(icDice)}</div>
          <div><strong>${esc(ctx.deckerName)}</strong> (Evasion): ${plural(d, 'hit')}<br>${diceHtml(deckerDice)}</div></div>
        ${body}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /* ── Buttons and what a click writes ───────────────────────────────────────────────────── */

  static applyButton(pl, label) {
    return `<div class="sr-soak-action"><button class="sr-orthoic-apply-btn" data-payload='${json(pl)}'>${label}</button></div>`;
  }
  static rollButton(pl, label) {
    return `<div class="sr-soak-action"><button class="sr-orthoic-roll-btn" data-payload='${json(pl)}'>${label}</button></div>`;
  }
  static optButton(pl, label) {
    return `<div class="sr-soak-action"><button class="sr-orthoic-opt-btn" data-payload='${json(pl)}'>${label}</button></div>`;
  }

  /** The owner's (or GM's) click: record the result. */
  static async apply(pl) {
    const actor = actorFrom(pl.actorId);
    if (!actor) return void ui.notifications.warn('That decker is gone.');
    if (pl.action === 'tally') {
      await setActor(actor, { 'system.orthodoxRunState.securityTally': Math.max(0, pl.to) });
    } else if (pl.action === 'attr') {
      await setActor(actor, { [`system.orthodoxDeck.${pl.attr}`]: Math.max(0, pl.to) });
    } else if (pl.action === 'mpcp') {
      await setActor(actor, { 'system.orthodoxDeck.mccp': Math.max(0, pl.to) });
    } else if (pl.action === 'traced') {
      await setActor(actor, { [`flags.${SYS}.traced`]: { turns: pl.turns, by: pl.icName } });
    }
    ui.notifications.info(`${actor.name}: recorded.`);
  }
}
