/**
 * Orthodox IC that does not fight like killer IC, at the table — SR3 pp.227-231, Matrix pp.104-109 (TODO 404). Rules:
 * `data/orthodox-ic.mjs`. The IC sheet's ⚔ Roll Attack comes here for probe, scramble, crippler, ripper and trace; killer, blaster,
 * sparky and black IC keep the cybercombat attack and this class adds what happens when they CRASH the persona or kill the decker.
 *
 * Cards announce and offer: a tally, an attribute, the MPCP, a trace flag are written only on a click.
 */
import { actorFrom, actorRef } from './data/actor-ref.mjs';
import { WeaponSkill } from './data/weapon-skill.mjs';
import { OrthodoxIC as IC, PSYCHO_EFFECTS } from './data/orthodox-ic.mjs';
import { OrthodoxCybercombat as CC } from './data/orthodox-cybercombat.mjs';
import { OrthodoxBlackIC } from './data/orthodox-black-ic.mjs';
import { OrthodoxICOptions } from './data/orthodox-ic-options.mjs';
import { NeuroImplants } from './data/neuro-implants.mjs';
import { HackingPool } from './data/hacking-pool.mjs';
import { OrthodoxAsist } from './data/orthodox-asist.mjs';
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
/** An implant on the actor the button's owner (or the GM) is allowed to write. */
const setItem = (item, changes) => item.update(changes);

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
    const party = OrthodoxICOptions.partyAttackTN(OrthodoxICOptions.read(ic.system));   // party cluster (Matrix p.86)
    return IC.tracedAttackTN(CC.targetTN(code, 'intruding') + CC.cmPenalty(ic.system.orthodoxMatrixCM?.value) + party, traced);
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

  /** IC options on the IC's own Attack Test (Matrix pp.85-86): `{ dice, rating, tn, lines, warnings }`. */
  static attacking(ic, sv) { return OrthodoxICOptions.attacking(ic.system, { securityValue: sv }); }

  static optionLines(figures) {
    const lines = [...figures.lines, ...figures.warnings];
    return lines.length ? `<div style="font-size:11px;color:var(--sr-amber)">${lines.map(esc).join('<br>')}</div>` : '';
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
    if (kind === 'databomb' || kind === 'pavlov') { await SR3EOrthoIC.bomb(ic, kind); return true; }
    if (kind === 'scout') return SR3EOrthoIC.scout(ic);   // false → it fights as killer IC (cybercombat)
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
    await game.sr3e.SR3EQuery.whisperGM({
      content: `<div class="sr-roll-card"><div class="sr-roll-meta">🔎 ${esc(decker.name)} made a System Test and ${esc(host.name)} has probe IC
        deployed (${probes.map(p => esc(p.name)).join(', ')}): open its sheet and ⚔ Roll Attack for the Probe Test (${IC.PAGES.probe}).</div></div>`,
    });
  }

  /* ── Scramble (SR3 p.228) ──────────────────────────────────────────────────────────────── */

  static computer(actor) {
    const sk = WeaponSkill.computer(actor.items);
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
    const figures = SR3EOrthoIC.attacking(ic, sc.sv);
    const rating = figures.rating;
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
        <div style="display:flex;gap:10px;flex-wrap:wrap">${SR3EOrthoIC.field('oic-adice', 'IC dice (Security Value)', figures.dice, { min: 1 })}
          ${SR3EOrthoIC.field('oic-atn', 'IC TN', 4, { min: 2, max: 30 })}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">${SR3EOrthoIC.field('oic-ddice', 'Decker dice (attribute)', 1, { min: 1 })}
          ${SR3EOrthoIC.field('oic-dtn', 'Decker TN (Rating)', rating, { min: 2, max: 30 })}
          ${SR3EOrthoIC.field('oic-hp', 'Hacking Pool', 0, { min: 0 })}</div>
        ${SR3EOrthoIC.optionLines(figures)}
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
    body += SR3EOrthoIC.cascadeOffer(ctx.icActorId, { attackHits: a, neutralised: !r.loss });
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
      const soak = { attackerActorId: ctx.icActorId, targetActorId: ctx.deckerActorId, isMelee: false,
        stagedPower: dmg.power, stagedLevel: dmg.level, isStun: true, rawDamage: `${dmg.power}${dmg.level}`,
        resistAttr: 'body', noArmor: true, noKnockdown: true,
        noArmorNote: `Sparky IC: Hardening already taken off the Power — ${IC.PAGES.sparky}` };
      const soakCtx = json(soak);
      extra = `<div class="sr-staging-result" style="color:var(--sr-red)">⚡ The jolt also does <strong>${dmg.power}${dmg.level} Stun</strong> to ${esc(ctx.deckerName)}
          (${ctx.rating}M staged up 1 per 2 successes, Hardening off the Power; non-lethal, ${IC.PAGES.sparky}).</div>
        <div class="sr-roll-meta" style="font-size:11px">The book's example resists it with Body. A deck with an ICCM biofeedback filter may roll Body or Willpower and keep the better (Matrix p.109).</div>
        <div class="sr-soak-action"><button class="sr-soak-btn" data-payload='${soakCtx}'>🛡 ${esc(ctx.deckerName)}: Resist the sparky jolt (Body)</button></div>
        ${OrthodoxAsist.flagsOf(actorFrom(ctx.deckerActorId)).iccm ? `<div class="sr-soak-action"><button class="sr-soak-btn" data-payload='${json({ ...soak, resistAttr: 'willpower' })}'>🛡 ${esc(ctx.deckerName)}: Resist the sparky jolt (Willpower, ICCM: use the better)</button></div>` : ''}`;
    }
    const lost = res.successes
      ? `<div class="sr-staging-result" style="color:var(--sr-red)">✗ ${plural(res.successes, 'success', 'successes')}: MPCP ${ctx.mpcp} → <strong>${loss.value}</strong>
          (−${loss.loss}). Replacing the MPCP is the only way to restore it.${ctx.hardening ? ' Hardening raised the TN;' : ''} Armor has no effect.</div>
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
    if (IC.isBlack(kind)) {
      return { iconDown: true, html: `<div class="sr-staging-result" style="color:var(--sr-red)">☠ ${esc(ctx.deckerName)}'s icon is DOWN, but the Matrix connection stays up
          (${IC.PAGES.black}): the IC takes control of the icon bandwidth, its Rating counts +2 (${IC.blackRating(ctx.icRating ?? 0, true)}), and the decker can only try to
          jack out — a Complex Action and Willpower (${IC.blackRating(ctx.icRating ?? 0, true)}) Test, with one more attack first.</div>` };
    }
    return { html: '', iconDown: false };
  }

  /** Black IC's parting shot at the MPCP when the decker dies or is knocked out (SR3 p.230) — offered on every black hit card. */
  static blackPartingShot(ctx) {
    if (ctx.attackerIsDecker || !ctx.icActorId) return '';
    // Cerebropathic IC's last shot is at the brain, not the MPCP (Matrix p.107).
    if (IC.kind(ctx.icType) === 'cerebropathic') {
      return `<div class="sr-roll-meta" style="font-size:11px">If this knocks ${esc(ctx.deckerName)} unconscious, the IC takes one last shot at the brain instead of the deck:
        double its Rating against the higher of Willpower and Intelligence, 1 Stress Point per success (${IC.PAGES.cerebropathic}).</div>
        ${SR3EOrthoIC.condButton({ test: 'brain', icActorId: ctx.icActorId, deckerActorId: ctx.deckerActorId, icName: ctx.icName, deckerName: ctx.deckerName,
          rating: ctx.icRating ?? 1 }, `🧠 Cerebropathic last shot at ${esc(ctx.deckerName)}'s brain (GM)`)}`;
    }
    return `<div class="sr-roll-meta" style="font-size:11px">If this kills ${esc(ctx.deckerName)} (or knocks them out, for non-lethal), the connection drops — but not before the IC
      shoots the MPCP as if it were blaster IC at DOUBLE its Rating, and a destroyed MPCP deletes the downloaded data (${IC.PAGES.black}).</div>
      ${SR3EOrthoIC.optButton({ test: 'mpcp', kind: 'black', icActorId: ctx.icActorId, deckerActorId: ctx.deckerActorId }, `☠ Black IC's parting shot at the MPCP (GM)`)}`;
  }

  /* ── Trace (Matrix pp.104-105) ─────────────────────────────────────────────────────────── */

  static async trace(ic) {
    const sc = SR3EOrthoIC.scene(ic);
    if (!sc) return;
    const figures = SR3EOrthoIC.attacking(ic, sc.sv);
    const rating = figures.rating;
    const dataOf = a => ({ evasion: SR3EOrthoIC.deck(a).evasion ?? 0, tn: SR3EOrthoIC.icTN(ic, sc.code, a),
      camo: utilityRating(a.items, IC.CAMO), pool: a.system.derived?.availableHackingPool ?? 0 });
    const got = await SR3EOrthoIC.ask({
      title: `${ic.name}: Trace — hunt cycle`,
      content: `<p style="margin:0;font-size:12px">The hunt cycle: the IC "attacks" with the host's Security Value (Attack Test). The intruder tests Evasion against the
          trace's Rating (${rating}); at least 1 net success for the IC and it locks on, begins its location cycle and becomes reactive (${IC.PAGES.trace}).</p>
        ${SR3EOrthoIC.deckerSelect(sc.deckers, dataOf)}
        <div style="display:flex;gap:10px;flex-wrap:wrap">${SR3EOrthoIC.field('oic-adice', 'IC dice (Security Value)', figures.dice, { min: 1 })}
          ${SR3EOrthoIC.field('oic-atn', 'IC TN', 4, { min: 2, max: 30 })}
          ${SR3EOrthoIC.field('oic-redir', '+1 TN per Redirect Datatrail success', 0, { min: 0 })}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">${SR3EOrthoIC.field('oic-ddice', 'Decker dice (Evasion)', 1, { min: 1 })}
          ${SR3EOrthoIC.field('oic-dtn', 'Decker TN (Rating)', rating, { min: 2, max: 30 })}
          ${SR3EOrthoIC.field('oic-hp', 'Hacking Pool', 0, { min: 0 })}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">${SR3EOrthoIC.field('oic-jp', 'Jackpoint Trace Modifier (Matrix p.32)', 0, { min: -10, max: 20 })}
          ${SR3EOrthoIC.field('oic-camo', 'Camo rating', 0, { min: 0 })}</div>
        ${SR3EOrthoIC.optionLines(figures)}
        <div id="oic-note" style="font-size:11px;color:var(--sr-muted)"></div>`,
      wire: el => {
        const q = s => el.querySelector(s);
        const sync = () => {
          const t = q('#oic-decker').selectedOptions[0];
          q('#oic-atn').value = t.dataset.tn; q('#oic-ddice').value = Math.max(1, parseInt(t.dataset.evasion) || 0);
          q('#oic-camo').value = t.dataset.camo;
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
          hp: parseInt(q('#oic-hp').value) || 0, jp: parseInt(q('#oic-jp').value) || 0, camo: parseInt(q('#oic-camo').value) || 0 };
      },
    });
    if (!got) return;
    const decker = actorFrom(got.deckerId);
    if (!decker) return;
    const cap = HackingPool.cap(got.hp, Math.max(1, SR3EOrthoIC.deck(decker).evasion ?? 0));
    const spent = cap > 0 ? await decker.spendHackingPool(cap) : 0;
    const ctx = { icActorId: actorRef(ic), deckerActorId: actorRef(decker), icName: ic.name, deckerName: decker.name,
      rating, jp: got.jp, camo: got.camo, hostId: actorRef(sc.host) };
    await game.sr3e.SR3EActor.rollOpposedPair('ortho-trace', ctx,
      { actor: ic, pool: Math.max(1, got.adice), tn: IC.traceHuntTN(got.atn, got.redir), label: `📡 ${ic.name} — trace hunt cycle` },
      { actor: decker, pool: Math.max(1, got.ddice) + spent, tn: Math.max(2, got.dtn), label: `🛡 ${decker.name} evades (Evasion vs ${rating})` });
  }

  static async onTrace(ctx, icDice, deckerDice) {
    const a = count(icDice), d = count(deckerDice);
    const net = IC.traceNet(a, d);
    const turns = IC.locationTurns({ jackpointTrace: ctx.jp, camo: ctx.camo, net });
    const body = net < 1
      ? `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${esc(ctx.deckerName)} evades the trace (${a} vs ${d}). The hunt cycle goes on until the IC hits, is crashed, or the intruder leaves.
          The relocate utility does not work during the hunt; crashing the IC does (${IC.PAGES.trace}).</div>`
      : `<div class="sr-staging-result" style="color:var(--sr-red)">✗ ${plural(net, 'net success', 'net successes')}: the trace locks on. The IC becomes reactive and its location cycle takes
          <strong>${plural(turns, 'full Combat Turn')}</strong> ((10 + jackpoint Trace ${ctx.jp >= 0 ? '+' : ''}${ctx.jp} + Camo ${ctx.camo}) ÷ ${net}). A Relocate-class utility or crashing the IC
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
        ${body}${SR3EOrthoIC.cascadeOffer(ctx.icActorId, { attackHits: a, neutralised: net < 1 })}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /* ── Data bomb and Pavlov (Matrix pp.103-104) ──────────────────────────────────────────── */

  static async bomb(ic, kind) {
    const sc = SR3EOrthoIC.scene(ic);
    if (!sc) return;
    const rating = ic.system.rating ?? 1;
    const pav = kind === 'pavlov';
    const got = await SR3EOrthoIC.ask({
      title: `${ic.name}: ${pav ? 'Pavlov IC' : 'Data bomb'}`,
      label: 'Post',
      content: `<p style="margin:0;font-size:12px">${pav ? 'Pavlov IC is a data bomb that stays armed' : 'A data bomb is reactive IC on a file or remote device'}: it goes off when an icon
          ACCESSES what it guards (a successful System Test) or attacks it in cybercombat, never on the tally. ${pav
            ? `It does (${rating})M and needs MORE than ${IC.pavlovThreshold(rating)} System Test successes or the access fails.`
            : `It does (${rating})D and crashes.`} (${IC.PAGES[kind]})</p>
        ${SR3EOrthoIC.deckerSelect(sc.deckers, a => ({ armor: CC.armorProgram(a.items)?.rating ?? 0 }))}
        <label>What happened: <select id="oic-trig" style="width:100%">
          <option value="access">The decker accessed the file or device (System Test)</option>
          <option value="attacked">The decker attacked the bomb in cybercombat</option>
          <option value="defused">The decker defused it (passcode or Disarm Data Bomb)</option></select></label>
        ${SR3EOrthoIC.field('oic-sys', 'System Test successes', 1, { min: 0 })}`,
      read: el => ({ deckerId: el.querySelector('#oic-decker').value, trig: el.querySelector('#oic-trig').value,
        sys: parseInt(el.querySelector('#oic-sys').value) || 0 }),
    });
    if (!got) return;
    const decker = actorFrom(got.deckerId);
    if (!decker) return;
    const ex = IC.bombExplodes({ kind, systemHits: got.sys, attacked: got.trig === 'attacked', defused: got.trig === 'defused', rating });
    let body;
    if (!ex) {
      const why = got.trig === 'defused' ? `${decker.name} defused it: the character may access the file or device once; it is not defused for anyone else, and defusing is not a crash, so no tally (${IC.PAGES.databomb}).`
        : got.sys < 1 ? `The System Test failed, so the ${pav ? 'Pavlov IC' : 'bomb'} stays quiet (${IC.PAGES.databomb}).`
        : `${plural(got.sys, 'success', 'successes')} does not exceed Pavlov's threshold of ${IC.pavlovThreshold(rating)}: the operation fails and nothing explodes (${IC.PAGES.pavlov}).`;
      body = `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${esc(why)}</div>`;
    } else {
      const dmg = IC.bombDamage({ kind, rating });
      const armorProg = CC.armorProgram(decker.items);
      const armor = armorProg?.rating ?? 0;
      const traced = !!decker.getFlag?.(SYS, 'traced');
      const add = IC.bombTally({ kind, rating, traced });
      const tally = decker.system?.orthodoxRunState?.securityTally ?? 0;
      const pl = { test: 'bomb', icActorId: actorRef(ic), deckerActorId: actorRef(decker), hostActorId: actorRef(sc.host), icName: ic.name, icType: ic.system.orthodoxIcType ?? '',
        icRating: rating, deckerName: decker.name, kind, power: dmg.power, level: dmg.level, armor, armorProgramId: armorProg?.id ?? '',
        tn: IC.bombResistTN({ rating, armor }) };
      body = `<div class="sr-staging-result" style="color:var(--sr-red)">💥 ${got.trig === 'attacked' ? 'Attacked in cybercombat, it explodes at once' : 'It explodes in the decker\'s face'}:
          <strong>${dmg.power}${dmg.level}</strong> to ${esc(decker.name)}'s icon, automatically (no Attack Test). Armor ${armor} takes the Power to ${Math.max(0, dmg.power - armor)}
          (${IC.PAGES[kind]}).</div>
        ${SR3EOrthoIC.condButton(pl, `🛡 ${esc(decker.name)}: Resist the blast — Bod vs TN ${pl.tn}`)}
        ${add ? `<div class="sr-roll-meta" style="font-size:11px">${pav ? '' : `The explosion crashes the bomb: its Rating${traced ? ' (+1, traced)' : ''} goes on the tally unless the decker suppresses it (a Detection Factor point or a Hacking Pool die).`}</div>
          ${SR3EOrthoIC.applyButton({ action: 'tally', actorId: pl.deckerActorId, to: tally + add }, `📈 Raise ${esc(decker.name)}'s security tally to ${tally + add}`)}`
          : `<div class="sr-roll-meta" style="font-size:11px">${pav ? 'Pavlov IC does not crash: it stays armed and adds nothing to the tally; the next access sets it off again.' : ''}</div>`}`;
    }
    await ChatMessage.create({
      speaker: { alias: 'Matrix' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">💣 ${pav ? 'Pavlov IC' : 'Data bomb'} — ${esc(ic.name)} and ${esc(decker.name)}</div>${body}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /** The decker's click: the icon's Damage Resistance Test (Bod), Armor off the Power. */
  static async rollBomb(pl) {
    const decker = actorFrom(pl.deckerActorId);
    if (!decker) return void ui.notifications.warn('That decker is gone.');
    const bod = Math.max(1, SR3EOrthoIC.deck(decker).bod ?? 0);
    await game.sr3e.SR3EActor.rollThen(decker, bod, pl.tn, {
      label: `🛡 ${decker.name} resists the ${pl.kind === 'pavlov' ? 'Pavlov IC' : 'data bomb'} (Bod ${bod} vs TN ${pl.tn})`,
      followUp: { kind: 'orthoBomb', ctx: pl },
    });
  }

  static async onBomb(ctx, res) {
    const st = IC.bombStaged({ kind: ctx.kind, successes: res.successes });
    let body;
    if (!st.damaged) {
      body = `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${plural(res.successes, 'success', 'successes')} stage it all away: ${esc(ctx.deckerName)}'s icon takes no damage.</div>`;
    } else {
      const code = `${ctx.power}${st.level}`;
      const assign = { deckerActorId: ctx.deckerActorId, deckerName: ctx.deckerName, hostActorId: ctx.hostActorId, dmgCode: code, boxes: st.boxes,
        icActorId: ctx.icActorId, icName: ctx.icName, icType: ctx.icType, icRating: ctx.icRating, attackerIsDecker: false };
      const armor = ctx.armorProgramId && ctx.armor > 0 ? { deckerActorId: ctx.deckerActorId, programId: ctx.armorProgramId } : null;
      body = `<div class="sr-staging-result" style="color:var(--sr-red)">✗ ${plural(res.successes, 'success', 'successes')}: <strong>${code}</strong> gets through (${st.boxes} ${st.boxes === 1 ? 'box' : 'boxes'}).</div>
        ${game.sr3e.SR3EOrthoCyber.overloadButton({ ...ctx, blackIC: false }, st.level)}
        <div class="sr-soak-action"><button class="sr-icia-assign-btn" data-payload='${json(assign)}'>💻 Assign ${st.boxes} ${st.boxes === 1 ? 'box' : 'boxes'} to ${esc(ctx.deckerName)}'s Matrix CM</button></div>
        ${armor ? `<div class="sr-soak-action"><button class="sr-armor-degrade-btn" data-payload='${json(armor)}'>🛡 Lower ${esc(ctx.deckerName)}'s Armor utility by 1 (SR3 p.222)</button></div>` : ''}`;
    }
    await ChatMessage.create({
      speaker: { alias: 'Cybercombat' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🛡 ${esc(ctx.deckerName)} resists ${esc(ctx.icName)} — ${plural(res.successes, 'success', 'successes')}</div>${body}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /* ── Scout (Matrix p.104) ──────────────────────────────────────────────────────────────── */

  /** → false when the GM chooses to fight (the IC then attacks as killer IC); true when this flow handled it. */
  static async scout(ic) {
    const sc = SR3EOrthoIC.scene(ic);
    if (!sc) return true;
    const rating = ic.system.rating ?? 1;
    const dataOf = a => ({ df: IC.detectionFactor(SR3EOrthoIC.deck(a).masking, SR3EOrthoIC.deck(a).sleazeRating), tn: SR3EOrthoIC.icTN(ic, sc.code, a) });
    const got = await SR3EOrthoIC.ask({
      title: `${ic.name}: Scout IC`,
      content: `<p style="margin:0;font-size:12px">Scout IC is a proactive probe (${IC.PAGES.scout}). Until an alert or an attack it acts as reactive probe IC (Rating vs Detection Factor
          after a System Test, successes on the tally). Once attacked, or in a passive or active alert, it fights in cybercombat AND makes probing Attack Tests: no damage, but each
          success adds 1 die to the Security Value of the next proactive IC's attack on the intruder, up to its Rating (${rating}).</p>
        <label>Mode: <select id="oic-mode" style="width:100%"><option value="probe">Reactive: Probe Test</option>
          <option value="probing">Proactive: probing Attack Test</option><option value="fight">Proactive: fight in cybercombat (standard attack)</option></select></label>
        ${SR3EOrthoIC.deckerSelect(sc.deckers, dataOf)}
        <div style="display:flex;gap:10px">${SR3EOrthoIC.field('oic-dice', 'Dice', rating, { min: 1 })}${SR3EOrthoIC.field('oic-tn', 'TN', 2, { min: 2, max: 30 })}</div>`,
      wire: el => {
        const q = s => el.querySelector(s);
        const sync = () => {
          const t = q('#oic-decker').selectedOptions[0], m = q('#oic-mode').value;
          q('#oic-dice').value = m === 'probe' ? rating : SR3EOrthoIC.attacking(ic, sc.sv).dice;
          q('#oic-tn').value = Math.max(2, parseInt(m === 'probe' ? t.dataset.df : t.dataset.tn) || 0);
        };
        q('#oic-decker').addEventListener('change', sync); q('#oic-mode').addEventListener('change', sync); sync();
      },
      read: el => ({ mode: el.querySelector('#oic-mode').value, deckerId: el.querySelector('#oic-decker').value,
        dice: parseInt(el.querySelector('#oic-dice').value) || 1, tn: parseInt(el.querySelector('#oic-tn').value) || 2 }),
    });
    if (!got) return true;
    if (got.mode === 'fight') return false;
    const decker = actorFrom(got.deckerId);
    if (!decker) return true;
    if (got.mode === 'probe') {
      await game.sr3e.SR3EActor.rollThen(ic, Math.max(1, got.dice), Math.max(2, got.tn), {
        label: `🔎 ${ic.name} — scout acts as probe IC vs Detection Factor ${got.tn}`,
        followUp: { kind: 'orthoProbe', ctx: { icName: ic.name, deckerActorId: actorRef(decker), deckerName: decker.name } },
      });
      return true;
    }
    await game.sr3e.SR3EActor.rollThen(ic, Math.max(1, got.dice), Math.max(2, got.tn), {
      label: `🔭 ${ic.name} — scout's probing Attack Test on ${decker.name} (TN ${got.tn})`,
      followUp: { kind: 'orthoScout', ctx: { icName: ic.name, deckerActorId: actorRef(decker), deckerName: decker.name, rating, sv: sc.sv,
        current: decker.getFlag?.(SYS, 'scoutDice')?.dice ?? 0 } },
    });
    return true;
  }

  static async onScout(ctx, res) {
    const bonus = IC.scoutBonus(ctx.current, res.successes, ctx.rating);
    const next = IC.scoutAttackDice(ctx.sv, bonus);
    await ChatMessage.create({
      speaker: { alias: 'Matrix' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🔭 Scout — ${esc(ctx.icName)} probes ${esc(ctx.deckerName)}</div>
        <div class="sr-staging-result" style="color:var(--sr-${res.successes ? 'amber' : 'green'})">${res.successes
          ? `⚠ ${plural(res.successes, 'success', 'successes')}: no damage, but the next proactive IC attack on ${esc(ctx.deckerName)} rolls <strong>${plural(bonus, 'extra die', 'extra dice')}</strong>
              (Security Value ${ctx.sv} → ${next}); probing adds up, never past the scout's Rating ${ctx.rating} (${IC.PAGES.scout}).`
          : '✓ No successes — the probe finds nothing to exploit.'}</div>
        ${res.successes && bonus !== ctx.current ? SR3EOrthoIC.applyButton({ action: 'scout', actorId: ctx.deckerActorId, dice: bonus, icName: ctx.icName },
          `🔭 Record +${bonus} Security Value dice on ${esc(ctx.deckerName)} (pre-fills the next IC attack)`) : ''}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /* ── Cerebropathic and psychotropic black IC (Matrix pp.107-109) ───────────────────────── */

  /** What a hit by a black-IC variant adds to the card: psychotropic's Willpower Test. `staged`: { level } (the attack's level). */
  static variantHtml(ctx, staged) {
    if (IC.kind(ctx.icType) !== 'psychotropic' || ctx.attackerIsDecker || !ctx.icActorId) return '';
    const pl = { test: 'will', icActorId: ctx.icActorId, deckerActorId: ctx.deckerActorId, icName: ctx.icName, deckerName: ctx.deckerName,
      rating: ctx.icRating ?? 1, level: staged?.level ?? 'M' };
    // Scorched (SRComp p.29, TODO 435): no Willpower Test to ignore the conditioning. Said, and the Flaw offered; the GM may still roll it.
    if (!IC.psychoTestOffered({ scorched: SR3EOrthoIC.isScorched(actorFrom(ctx.deckerActorId)) })) {
      return `<div class="sr-roll-meta" style="font-size:11px;color:var(--sr-amber)">⚠ ${esc(ctx.deckerName)} is <strong>Scorched</strong>: no Willpower Test to ignore psychotropic IC (SRComp p.29), so ${esc(ctx.icName)}
          implants its effect (${IC.PAGES.psychotropic}). The GM picks the variant; the Willpower Test is offered below only as the GM's call.</div>
        ${SR3EOrthoIC.condButton({ test: 'flaw', deckerActorId: ctx.deckerActorId, deckerName: ctx.deckerName, rating: pl.rating, icName: ctx.icName },
          `⚖ Offer the matching Edge or Flaw for ${esc(ctx.deckerName)} (GM)`)}
        ${SR3EOrthoIC.condButton({ ...pl, test: 'willGM' }, `🧠 Roll the Willpower Test anyway (GM)`)}`;
    }
    return `<div class="sr-roll-meta" style="font-size:11px">Psychotropic IC: each time ${esc(ctx.deckerName)} takes damage from it they test Willpower against its Rating plus the
        Damage Level suffered (+1 Light, +2 Moderate, +3 Serious, +4 Deadly), −2 on a cold ASIST. Success: nothing. Failure: a conditioning is implanted — the character
        will not know (${IC.PAGES.psychotropic}).</div>
      ${SR3EOrthoIC.condButton(pl, `🧠 ${esc(ctx.deckerName)}: Willpower Test vs psychotropic IC`)}`;
  }

  static async conditioning(pl) {
    if (pl.test === 'bomb') return SR3EOrthoIC.rollBomb(pl);
    if (pl.test === 'will' || pl.test === 'willGM') return SR3EOrthoIC.rollWill(pl);
    if (pl.test === 'brain') return SR3EOrthoIC.rollBrain(pl);
    if (pl.test === 'flaw') return SR3EOrthoIC.offerFlaw(pl);
    return false;
  }

  /** Does the character carry the Scorched Flaw (SRComp p.29)? Guarded: the Edges module may not be on `game.sr3e` in a bare test. */
  static isScorched(actor) {
    const EF = game.sr3e?.EdgesFlaws;
    return !!EF?.scorched(EF.rows(actor?.items)).has;
  }

  static async rollWill(pl) {
    const decker = actorFrom(pl.deckerActorId);
    if (!decker) return void ui.notifications.warn('That decker is gone.');
    const will = decker.system.attributes?.willpower?.value ?? 1;
    const levels = { L: 'Light', M: 'Moderate', S: 'Serious', D: 'Deadly' };
    const got = await SR3EOrthoIC.ask({
      title: `${decker.name}: Willpower vs psychotropic IC`,
      content: `<p style="margin:0;font-size:12px">Willpower against the IC's Rating (${pl.rating}) plus the Damage Level actually suffered, −2 on a cold ASIST (${IC.PAGES.psychotropic}).</p>
        <label>Damage Level taken: <select id="oic-lvl">${Object.entries(levels).map(([k, v]) => `<option value="${k}" ${k === pl.level ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label><input type="checkbox" id="oic-cold" ${decker.system.matrixUserMode === 'VR-Cold' ? 'checked' : ''}> Cold ASIST</label>`,
      read: el => ({ level: el.querySelector('#oic-lvl').value, cold: el.querySelector('#oic-cold').checked }),
    });
    if (!got) return false;
    const tnv = IC.psychoTN({ rating: pl.rating, level: got.level, cold: got.cold });
    await game.sr3e.SR3EActor.rollThen(decker, Math.max(1, will), tnv, {
      label: `🧠 ${decker.name} — Willpower vs psychotropic IC (TN ${tnv})`,
      followUp: { kind: 'orthoPsycho', ctx: { ...pl, level: got.level, tn: tnv } },
    });
  }

  static async onPsycho(ctx, res) {
    const decker = actorFrom(ctx.deckerActorId);
    const scorched = SR3EOrthoIC.isScorched(decker);
    const implanted = IC.psychoImplantedFor({ successes: res.successes, scorched });
    const care = IC.psychoCare({ rating: ctx.rating, willpower: decker?.system?.attributes?.willpower?.value ?? 0, scorched });
    const body = implanted
      ? `<div class="sr-staging-result" style="color:var(--sr-red)">✗ ${scorched ? `Scorched (SRComp p.29): the test does not count — ` : 'No successes: '}${esc(ctx.icName)} implants its effect in ${esc(ctx.deckerName)}'s mind, and they are not aware of it —
          they rationalise it until someone points it out (${IC.PAGES.psychotropic}). The GM picks the variant:</div>
        <ul style="margin:2px 0 4px 16px;font-size:11px;padding:0">
          <li><strong>Cyberphobia:</strong> a Willpower (${ctx.rating}) Test before jacking in, and +${IC.phobiaPenalty(ctx.rating)} on the TN of every test touching computers, simsense or the Matrix.</li>
          <li><strong>Judas syndrome:</strong> a secret Willpower (${ctx.rating}) Test whenever a chance to betray themselves or others comes up; fail and they do it.</li>
          <li><strong>Frenzy:</strong> maniacal rage until killed or knocked out. Calmed for 24 hours by ${IC.frenzyCalm(ctx.rating).patches} tranq patches or a Control Emotions spell of Force ${IC.frenzyCalm(ctx.rating).spellForce}+.</li>
          <li><strong>Positive conditioning:</strong> to act against the company needs Willpower (${ctx.rating}); pass and it is +${IC.conditioningPenalty()} on every such action, fail and they cannot.</li></ul>
        <div class="sr-roll-meta" style="font-size:11px">Detect: Biotech (medical shop) or Psychology vs Willpower (TN ${care.detectTN}), ${plural(care.detectHours, 'hour')}; a Mind Probe with ${care.mindProbeSuccesses}+ successes finds it.
          Cure: ${care.monthlyTN === null ? 'no monthly Willpower shrug-off (Scorched)' : `Willpower (${care.monthlyTN}) each month`}, or psychotherapy / a PAB session of ${care.therapyHours} hours (${IC.PAGES.psychotropic}).</div>
        ${SR3EOrthoIC.condButton({ test: 'flaw', deckerActorId: ctx.deckerActorId, deckerName: ctx.deckerName, rating: ctx.rating, icName: ctx.icName },
          `⚖ Offer the matching Edge or Flaw for ${esc(ctx.deckerName)} (GM)`)}`
      : `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${plural(res.successes, 'success', 'successes')} against TN ${ctx.tn}: ${esc(ctx.deckerName)} shrugs it off — no psychological effect.</div>`;
    await ChatMessage.create({
      speaker: { alias: 'Matrix' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🧠 Psychotropic IC — ${esc(ctx.deckerName)}'s Willpower Test</div>${body}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /** The GM is offered the Edge or Flaw the conditioning most resembles; nothing is added until Add. */
  static async offerFlaw(pl) {
    if (!game.user.isGM) return false;
    const actor = actorFrom(pl.deckerActorId);
    const EF = game.sr3e.EdgesFlaws;
    if (!actor || !EF) { ui.notifications.warn('That character, or the Edges and Flaws, are not available.'); return false; }
    const effects = Object.entries(PSYCHO_EFFECTS);
    const fl = k => EF.entry(k);
    const got = await SR3EOrthoIC.ask({
      title: `⚖ ${actor.name}: conditioning`,
      label: 'Add',
      content: `<p style="margin:0;font-size:12px">Psychotropic conditioning has no Edge or Flaw of its own. Pick the effect and the closest Flaw; it is added as taken in play (it does not count toward the creation balance), and you can edit it afterwards.</p>
        <label>Effect: <select id="oic-eff" style="width:100%">${effects.map(([k, e]) => `<option value="${k}">${e.label}</option>`).join('')}</select></label>
        <label>Flaw: <select id="oic-flaw" style="width:100%"></select></label>
        <label>Points: <select id="oic-pts"></select></label>`,
      wire: el => {
        const q = s => el.querySelector(s);
        const fillFlaws = () => {
          const e = PSYCHO_EFFECTS[q('#oic-eff').value];
          q('#oic-flaw').innerHTML = e.flaws.map(k => fl(k)).filter(Boolean).map(f => `<option value="${f.key}">${esc(f.name)}</option>`).join('');
          fillPts();
        };
        const fillPts = () => {
          const f = fl(q('#oic-flaw').value);
          q('#oic-pts').innerHTML = (f?.options ?? []).map(o => `<option value="${o}">${o}</option>`).join('');
        };
        q('#oic-eff').addEventListener('change', fillFlaws); q('#oic-flaw').addEventListener('change', fillPts); fillFlaws();
      },
      read: el => ({ eff: el.querySelector('#oic-eff').value, flaw: el.querySelector('#oic-flaw').value, pts: parseInt(el.querySelector('#oic-pts').value) }),
    });
    if (!got) return false;
    const entry = fl(got.flaw);
    if (!entry) return false;
    const e = PSYCHO_EFFECTS[got.eff];
    await game.sr3e.SR3EEdgesFlaws.add(actor, entry, { points: Number.isFinite(got.pts) ? got.pts : entry.options[0], origin: 'play', gmApproved: true,
      target: e.target, gainedFor: `${e.label} from ${pl.icName} (psychotropic IC ${pl.rating}, ${IC.PAGES.psychotropic})` });
    ui.notifications.info(`${actor.name}: ${entry.name} added.`);
  }

  static async rollBrain(pl) {
    const decker = actorFrom(pl.deckerActorId), ic = actorFrom(pl.icActorId);
    if (!decker || !ic) return void ui.notifications.warn('That IC or decker is gone.');
    const a = decker.system.attributes ?? {};
    const t = IC.brainTest({ rating: pl.rating, willpower: a.willpower?.value, intelligence: a.intelligence?.value });
    const got = await SR3EOrthoIC.ask({
      title: `${ic.name}: the last shot at ${decker.name}'s brain`,
      content: `<p style="margin:0;font-size:12px">Double the IC's Rating against the higher of Willpower and Intelligence. Each success is 1 Stress Point; a cold ASIST is immune, an ICCM filter halves it
          (${IC.PAGES.cerebropathic}).</p>
        <div style="display:flex;gap:10px">${SR3EOrthoIC.field('oic-dice', 'Dice (2 × Rating)', t.dice, { min: 1, max: 80 })}${SR3EOrthoIC.field('oic-tn', 'TN', t.tn, { min: 2, max: 30 })}</div>
        <label><input type="checkbox" id="oic-cold" ${decker.system.matrixUserMode === 'VR-Cold' ? 'checked' : ''}> Cold ASIST (immune)</label>
        <label><input type="checkbox" id="oic-iccm" ${OrthodoxAsist.flagsOf(decker).iccm ? 'checked' : ''}> ICCM biofeedback filter (half)</label>`,
      read: el => ({ dice: parseInt(el.querySelector('#oic-dice').value) || 1, tn: parseInt(el.querySelector('#oic-tn').value) || 2,
        cold: el.querySelector('#oic-cold').checked, iccm: el.querySelector('#oic-iccm').checked }),
    });
    if (!got) return false;
    await game.sr3e.SR3EActor.rollThen(ic, Math.max(1, got.dice), Math.max(2, got.tn), {
      label: `🧠 ${ic.name} — cerebropathic shot at ${decker.name}'s brain (TN ${got.tn})`,
      followUp: { kind: 'orthoBrain', ctx: { icName: ic.name, deckerActorId: pl.deckerActorId, deckerName: decker.name, cold: got.cold, iccm: got.iccm } },
    });
  }

  static async onBrain(ctx, res) {
    const st = IC.brainStress({ successes: res.successes, cold: ctx.cold, iccm: ctx.iccm });
    const decker = actorFrom(ctx.deckerActorId);
    let body;
    if (st.immune) {
      body = `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${esc(ctx.deckerName)} runs a cold ASIST: immune to the Stress of cerebropathic IC (${IC.PAGES.cerebropathic}).</div>`;
    } else if (!st.points) {
      body = `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${ctx.iccm && res.successes ? 'The ICCM filter turns the hit aside' : 'No successes'}: no Stress Points.</div>`;
    } else {
      const roll = await new Roll(`${st.points}d6`).evaluate();
      const dice = roll.dice[0].results.map(r => r.result);
      const where = { intelligence: 0, willpower: 0, implant: 0 };
      for (const d of dice) where[IC.brainStressTarget(d)]++;
      const { items: pool, fellBack } = NeuroImplants.pool(decker?.items);
      const hits = {};
      for (let k = 0; k < where.implant && pool.length; k++) {
        const it = pool[Math.floor(CONFIG.Dice.randomUniform() * pool.length)];
        hits[it.id] = (hits[it.id] ?? 0) + 1;
      }
      const names = Object.entries(hits).map(([id, n]) => `${esc(decker.items.get(id).name)} +${n}`).join(', ');
      const btns = [];
      for (const attr of ['intelligence', 'willpower']) if (where[attr]) btns.push(SR3EOrthoIC.applyButton({ action: 'attrStress', actorId: ctx.deckerActorId, attr, add: where[attr] },
        `🧠 ${esc(ctx.deckerName)}: +${where[attr]} Stress on ${attr[0].toUpperCase()}${attr.slice(1)}`));
      if (names) btns.push(SR3EOrthoIC.applyButton({ action: 'implantStress', actorId: ctx.deckerActorId, items: hits }, `🦾 Add the implant Stress: ${names}`));
      body = `<div class="sr-staging-result" style="color:var(--sr-red)">✗ <strong>${plural(st.points, 'Stress Point')}</strong>${st.halved ? ' (ICCM filter: 1 per 2 successes)' : ''}. The Cerebropathic Effects Table (1D6: ${dice.join(', ')}):
          Intelligence ${where.intelligence}, Willpower ${where.willpower}, an implant ${where.implant} (${IC.PAGES.cerebropathic}).</div>
        <div class="sr-roll-meta" style="font-size:11px">${where.implant ? (!pool.length
          ? `⚠ ${esc(ctx.deckerName)} has no cyberware or bioware to take the implant ${where.implant === 1 ? 'point' : 'points'}: the GM decides where ${where.implant === 1 ? 'it goes' : 'they go'}.`
          : fellBack
          ? `⚠ ${esc(ctx.deckerName)} has no implant ticked as wired into the nervous system (an item's "Wired into the nervous system" box), so this offer picked among all ${pool.length} at random — change it on the item if it is not one.`
          : `An implant point goes to a cyberware or bioware implant wired into the nervous system (${NeuroImplants.PAGES}); this offer picked among the ${pool.length} ticked as such, at random.`) + ' ' : ''}The effects of Stress are on M&amp;M p.124.</div>
        ${btns.join('')}`;
    }
    await ChatMessage.create({
      speaker: { alias: 'Matrix' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🧠 Cerebropathic IC — ${esc(ctx.icName)} vs ${esc(ctx.deckerName)}</div>${body}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /* ── Cascading IC (Matrix pp.85-86, TODO 441) ──────────────────────────────────────────── */

  /** The IC's host figures for a cascade step, or null when this IC does not cascade. */
  static cascadeState(ic, track) {
    if (!ic?.system?.orthodoxOptions?.cascading) return null;
    const host = ic.system.activeHostId ? actorFrom(ic.system.activeHostId) : null;
    const code = host?.system?.orthodoxSecurityCode ?? 'Green';
    return { code, ...OrthodoxICOptions.cascadeStep(ic.system, { code, securityValue: host?.system?.orthodoxSecurityValue ?? 0, track }) };
  }

  /** What a result card says and offers after a miss or a hit that did nothing; '' otherwise. */
  static cascadeOffer(icActorId, result) {
    const track = OrthodoxICOptions.cascadeTrigger(result);
    if (!track) return '';
    const ic = actorFrom(icActorId);
    const s = SR3EOrthoIC.cascadeState(ic, track);
    if (!s) return '';
    const what = track === 'dice' ? `the Security Value dice for its attacks (${s.original})` : `its Rating (${s.original})`;
    const why = track === 'dice' ? 'it missed' : 'its hit was resisted or neutralised (black IC: only if the decker shrugs off their own test too)';
    const head = `<div class="sr-roll-meta" style="font-size:11px">Cascading IC (Matrix p.85): ${why}, so ${what} goes up by 1 for later attacks.`;
    if (s.atMax) return `${head} Already at the maximum +${s.cap} for a ${esc(s.code)} host (p.86).</div>`;
    return `${head} ${s.cap === null ? `No maximum is printed for a ${esc(s.code)} host: the GM rules.` : `Maximum +${s.cap} on a ${esc(s.code)} host (p.86).`}</div>
      <div class="sr-soak-action"><button class="sr-orthoic-cascade-btn" data-payload='${json({ icActorId, track })}'>📈 ${esc(ic.name)}: ${track === 'dice' ? 'attack dice' : 'Rating'}
        +${s.from} → +${s.to}</button></div>`;
  }

  /** The GM's click: one step, figured from the IC as it stands now. */
  static async cascade(pl) {
    const ic = actorFrom(pl.icActorId);
    const s = SR3EOrthoIC.cascadeState(ic, pl.track);
    if (!s) return void ui.notifications.warn('That IC is gone, or no longer cascading.');
    if (s.atMax) return void ui.notifications.warn(`${ic.name} is already at its maximum increase (Matrix p.86).`);
    await setActor(ic, { [`system.orthodoxCascade.${pl.track}`]: s.to });
    ui.notifications.info(`${ic.name}: cascading ${pl.track === 'dice' ? 'attack dice' : 'Rating'} +${s.to}.`);
  }

  /* ── Trap IC (Matrix pp.86-87, TODO 441) ───────────────────────────────────────────────── */

  /** The linked IC that still exist. */
  static trapLinked(ic) {
    return OrthodoxICOptions.read(ic?.system).trapLinks.map(ref => actorFrom(ref)).filter(Boolean);
  }

  /** The IC was just crashed: whisper the GM the offer to spring its trap. Nothing happens for IC with no links. */
  static async trapOffer(ic, deckerName = '') {
    const linked = SR3EOrthoIC.trapLinked(ic);
    if (!linked.length) return;
    await game.sr3e.SR3EQuery.whisperGM({
      content: `<div class="sr-roll-card"><div class="sr-roll-header" style="color:var(--sr-red)">🪤 Trap — ${esc(ic.name)} was destroyed</div>
        <div class="sr-roll-meta">Trap IC destroyed in cybercombat triggers ${linked.map(a => esc(a.name)).join(', ')}, which at once ${linked.length === 1 ? 'pursues' : 'pursue'}
          ${deckerName ? esc(deckerName) : 'the icon that destroyed it'} (Matrix pp.86-87). If it was only neutralised, not destroyed, nothing triggers.</div>
        <div class="sr-soak-action"><button class="sr-orthoic-trap-btn" data-payload='${json({ icActorId: actorRef(ic) })}'>🪤 Spring the trap: deploy ${linked.map(a => esc(a.name)).join(', ')}</button></div>
      </div>`,
    });
  }

  /** The GM's click: deploy the linked IC on the trap's host. */
  static async springTrap(pl) {
    const ic = actorFrom(pl.icActorId);
    if (!ic) return void ui.notifications.warn('That IC is gone.');
    const linked = SR3EOrthoIC.trapLinked(ic);
    for (const a of linked) {
      await setActor(a, { 'system.deployed': true, ...(a.system.activeHostId ? {} : { 'system.activeHostId': ic.system.activeHostId ?? '' }) });
    }
    ui.notifications.info(`${linked.map(a => a.name).join(', ') || 'No linked IC'}: deployed.`);
  }

  /* ── Buttons and what a click writes ───────────────────────────────────────────────────── */

  static applyButton(pl, label) {
    return `<div class="sr-soak-action"><button class="sr-orthoic-apply-btn" data-payload='${json(pl)}'>${label}</button></div>`;
  }
  static rollButton(pl, label) {
    return `<div class="sr-soak-action"><button class="sr-orthoic-roll-btn" data-payload='${json(pl)}'>${label}</button></div>`;
  }
  /** Data bomb resist, psychotropic Willpower Test, cerebropathic shot, conditioning Flaw offer (`pl.test` says which; the gate is in `sr3e.js`). */
  static condButton(pl, label) {
    return `<div class="sr-soak-action"><button class="sr-orthoic-cond-btn" data-payload='${json(pl)}'>${label}</button></div>`;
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
    } else if (pl.action === 'scout') {
      await setActor(actor, { [`flags.${SYS}.scoutDice`]: { dice: pl.dice, by: pl.icName } });
    } else if (pl.action === 'attrStress') {
      await setActor(actor, { [`system.attributeStress.${pl.attr}`]: (actor.system.attributeStress?.[pl.attr] ?? 0) + Math.max(0, pl.add) });
    } else if (pl.action === 'implantStress') {
      for (const [id, n] of Object.entries(pl.items ?? {})) {
        const it = actor.items.get(id);
        if (it) await setItem(it, { 'system.stress': (it.system.stress ?? 0) + n });
      }
    } else if (pl.action === 'traced') {
      await setActor(actor, { [`flags.${SYS}.traced`]: { turns: pl.turns, by: pl.icName } });
    }
    ui.notifications.info(`${actor.name}: recorded.`);
  }
}
