/**
 * The Matrix Defragged host run — the Foundry side · TODO 120. Rules live in `scripts/data/host-run.mjs` (pure, tested).
 *
 * The GM starts a run from the host sheet (▶ Start host run): the host's deckers and deployed IC join the current
 * combat, and a `hostRun` flag marks it. On each Matrix icon's turn the active GM posts a run card — to the decker's
 * owners and the GM, or to the GM for IC — listing that icon's actions. A click starts the EXISTING flow (node prompt,
 * Hacking action, cybercombat, the IC's attack); Move and the log on/off tests are the run's own. Nothing resolves on
 * its own: every result is a card someone clicks (offer, never apply), and acting twice in a pass or out of turn warns.
 * Defragged only — the Orthodox ruleset keeps today's flow.
 */
import { HostRun } from './data/host-run.mjs';
import { WeaponSkill } from './data/weapon-skill.mjs';
import { IcDamage } from './data/ic-damage.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';

const SYS = 'The2ndChumming3e';
const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
const pay = o => JSON.stringify(o).replace(/'/g, '&#39;');
const gmIds = () => game.users.filter(u => u.isGM).map(u => u.id);
/** The owner writes; anyone else asks the GM (`sr3e.actor.set`). */
const setActor = (actor, changes) => (actor.isOwner ? actor.update(changes)
  : game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: actor.uuid, changes }));
const isDefragged = () => { try { return game.settings.get(SYS, 'matrixRuleset') !== 'orthodox'; } catch { return true; } };

export class SR3EHostRun {
  /** The run on the current combat, or null. */
  static current(combat = game.combat) {
    return combat ? HostRun.of(combat.flags?.[SYS]) : null;
  }

  /* ── Start / end (GM, from the host sheet) ─────────────────────────────────────────────────── */

  /** ▶ Start host run: the host's icons join the current combat (one is created if none), the flag is set. */
  static async start(host) {
    if (!game.user.isGM || !host) return;
    if (!isDefragged()) { ui.notifications.warn('The host run is Matrix Defragged only; Orthodox keeps its own flow.'); return; }
    let combat = game.combat;
    if (!combat) combat = await Combat.create({ scene: canvas.scene?.id ?? null, active: true });
    const already = new Set(combat.combatants.contents.map(c => c.actor?.uuid ?? c.actorId));
    const toAdd = [];
    // World actors, plus unlinked token actors (an IC copy on the map is its own actor — TODO 260).
    const icons = [...game.actors.contents, ...(canvas.tokens?.placeables ?? []).map(t => t.actor).filter(a => a?.isToken)]
      .filter((a, i, all) => a && all.indexOf(a) === i)
      .filter(a => game.sr3e.isLiveActor(a) && ['decker', 'ic'].includes(HostRun.roleOf(a, host.id)));
    for (const a of icons) {
      if (already.has(a.uuid) || already.has(a.id)) continue;
      const tok = (canvas.tokens?.placeables ?? []).find(t => t.actor === a || t.actor?.id === a.id);
      const actorId = a.id;   // the Combatant document's own field (an unlinked token's actor shares its base id)
      toAdd.push(tok ? { tokenId: tok.id, actorId, sceneId: canvas.scene?.id } : { actorId });
    }
    let created = [];
    if (toAdd.length) created = await combat.createEmbeddedDocuments('Combatant', toAdd);
    await combat.update({ flags: { [SYS]: HostRun.startFlags(host.id, combat.round) } });
    if (created.length) await combat.rollInitiative(created.map(c => c.id));
    await combat.rebuildQueue?.();
    await ChatMessage.create({
      content: `<div class="sr-roll-card"><div class="sr-roll-header">💻 Host run — ${esc(host.name)}</div>
        <div class="sr-roll-meta">${created.length ? `${created.map(c => esc(c.name)).join(', ')} joined the combat. ` : ''}Each Matrix icon gets its
        actions on its own turn; all Matrix actions are Complex (MDF p.8). The GM advances the tracker.</div></div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
    if (game.combat?.combatant) await SR3EHostRun.postTurnCard(game.combat);
    if (host.sheet?.rendered) host.sheet.render();   // the header's ▶/■ reads the Combat, which the host's own updates don't redraw
  }

  /** ■ End run: clears the flag only. Nobody leaves the combat, nobody logs off. */
  static async end(host) {
    const combat = game.combat;
    if (!game.user.isGM || !combat) return;
    await combat.update({ [`flags.${SYS}.-=${HostRun.FLAG}`]: null });
    await ChatMessage.create({
      content: `<div class="sr-roll-card"><div class="sr-roll-result">💻 Host run on ${esc(host?.name ?? 'the host')} ended.</div></div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER, whisper: gmIds(),
    });
    if (host?.sheet?.rendered) host.sheet.render();   // back to ▶ Start host run
  }

  /* ── The turn card ─────────────────────────────────────────────────────────────────────────── */

  static _lastKey = '';

  /** The active GM, on a turn change: the current combatant's run card, if it is a Matrix icon in the run. */
  static async postTurnCard(combat) {
    if (!game.users?.activeGM?.isSelf) return;
    const run = SR3EHostRun.current(combat);
    const actor = combat?.combatant?.actor;
    if (!run || !actor) return;
    const host = actorFrom(run.hostId);
    if (!host) return;
    const role = HostRun.roleOf(actor, host.id);
    if (!role) return;
    const f = combat.flags?.[SYS] ?? {};
    const key = HostRun.turnKey(combat.id, combat.round, f.queueIndex ?? combat.turn, combat.combatant.id);
    if (key === SR3EHostRun._lastKey) return;
    SR3EHostRun._lastKey = key;
    const pass = f.queue?.[f.queueIndex ?? 0]?.pass ?? 1;
    const actions = SR3EHostRun.actionsFor(actor, host, role);
    const btn = a => `<button class="sr-hostrun-btn" data-payload='${pay({ actorId: actorRef(actor), hostId: host.id, key: a.key, combatId: combat.id })}'
      title="${esc(a.hint ?? '')}">${esc(a.label)}</button>`;
    const pool = role === 'ic' ? '' : `<div class="sr-roll-meta">Hacking Pool: <strong>${actor.system?.derived?.availableHackingPool ?? 0}</strong>
      / ${actor.system?.derived?.hackingPool ?? 0} · ${esc(actor.system?.matrixUserMode || '—')}</div>`;
    const node = SR3EHostRun.nodeOf(actor, host);
    const whisper = role === 'ic' ? gmIds()
      : [...new Set([...gmIds(), ...game.users.filter(u => !u.isGM && actor.testUserPermission(u, 'OWNER')).map(u => u.id)])];
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card sr-hostrun-card">
        <div class="sr-roll-header" style="color:var(--sr-accent)">💻 ${esc(actor.name)} — ${esc(host.name)}, Initiative Pass ${pass}</div>
        <div class="sr-roll-meta">${node ? `At <strong>${esc(node.abbreviation || node.name)}</strong>. ` : ''}One Matrix action this pass (Complex, MDF p.8).</div>
        ${pool}
        <div class="sr-hostrun-actions" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${actions.map(btn).join('')}</div>
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      whisper,
    });
  }

  /** The icon's current node on the host, or null. */
  static nodeOf(actor, host) {
    const id = actor.system?.currentMatrixNode ?? '';
    return (host.system?.nodes ?? []).find(n => n.id === id) ?? null;
  }

  /** The action list for an icon (pure rules, with the host's map and the IC's stat block). */
  static actionsFor(actor, host, role) {
    const sys = host.system ?? {};
    const moves = HostRun.moveOptions({ nodes: sys.nodes, pathways: sys.pathways, nodeId: actor.system?.currentMatrixNode,
      marks: actor.system?.matrixMarks ?? [] });
    if (role === 'ic') {
      const k = IcDamage.keyOf(actor.system?.icType) ?? IcDamage.keyOf(actor.name);
      const book = k ? IcDamage.BOOK[k] : null;
      return HostRun.icActions({ book: actor.system?.biofeedbackDamage || !book?.bio ? book : { ...book, bio: null },
        moves: HostRun.adjacent(sys.nodes, sys.pathways, actor.system?.currentMatrixNode) });
    }
    return HostRun.deckerActions({ loggedOn: role === 'decker', node: SR3EHostRun.nodeOf(actor, host), moves });
  }

  /* ── A click on the run card ───────────────────────────────────────────────────────────────── */

  static async act(btn) {
    const p = JSON.parse(btn.dataset.payload ?? '{}');
    const actor = actorFrom(p.actorId);
    const host = actorFrom(p.hostId);
    if (!actor || !host) return;
    const combat = game.combats.get(p.combatId) ?? game.combat;
    // Warn, never refuse (MDF p.8: one Complex Matrix action per pass; the ledger warns on a second).
    const onTurn = combat?.combatant?.actor === actor || combat?.combatant?.actor?.id === actor.id;
    // Matrix actions already charged to this icon this pass (the action ledger), so a second button warns before it opens.
    const cbt = onTurn ? combat.combatant : null;
    const actedThisPass = cbt ? (game.sr3e.SR3EActionLedger?.ledgerOf(cbt)?.log ?? []).filter(e => e.action === 'matrixAction').length : 0;
    for (const w of HostRun.actionWarnings({ onTurn, actedThisPass })) ui.notifications.warn(`${actor.name}: ${w}.`);

    const [kind, arg] = String(p.key).split(':');
    if (kind === 'prompt') {
      const node = SR3EHostRun.nodeOf(actor, host);
      const prompt = node?.prompts?.[Number(arg)];
      if (prompt) return actor.rollNodePrompt(prompt, node.id);
      return ui.notifications.warn('That prompt is no longer on this node.');
    }
    if (kind === 'hack') return actor.rollHackingAction();
    if (kind === 'cybercombat') return actor.rollCybercombat();
    if (kind === 'attack' || kind === 'attack-bio') return actor.rollICAttack({ bio: kind === 'attack-bio' });
    if (kind === 'move') return SR3EHostRun.move(actor, host, arg);
    if (kind === 'ability') return SR3EHostRun.postAbility(actor, Number(arg));
    if (kind === 'logon' || kind === 'logoff') return SR3EHostRun.rollTest(actor, host, kind);
  }

  /** Move to an adjacent node: a Complex action, no roll (maintainer ruling; the book gives none, MDF p.8). */
  static async move(actor, host, nodeId) {
    const node = (host.system?.nodes ?? []).find(n => n.id === nodeId);
    if (!node) return ui.notifications.warn('That node is no longer on the host.');
    const opt = HostRun.moveOptions({ nodes: host.system.nodes, pathways: host.system.pathways,
      nodeId: actor.system?.currentMatrixNode, marks: actor.system?.matrixMarks ?? [] }).find(m => m.id === nodeId);
    game.sr3e.SR3EActionLedger?.begin(actor);
    game.sr3e.SR3EActionLedger?.charge(actor, 'matrixAction', `Move to ${node.abbreviation || node.name}`);
    await setActor(actor, { 'system.currentMatrixNode': nodeId });
    const warn = actor.type === 'ic' ? (opt?.warn ?? []).filter(w => /blocked/.test(w)) : (opt?.warn ?? []);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">➜ ${esc(actor.name)} moves to ${esc(node.abbreviation || node.name)}</div>
        ${warn.map(w => `<div class="sr-roll-meta" style="color:var(--sr-amber)">⚠ ${esc(w)}</div>`).join('')}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /** An IC's special ability: its name and test, posted for the GM — what it does is the GM's call. */
  static async postAbility(actor, i) {
    const k = IcDamage.keyOf(actor.system?.icType) ?? IcDamage.keyOf(actor.name);
    const ab = k ? IcDamage.BOOK[k].abilities?.[i] : null;
    if (!ab) return;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">✦ ${esc(actor.name)}: ${esc(ab[0])}</div>
        <div class="sr-roll-meta">${esc(ab[1])} — MDF p.${IcDamage.BOOK[k].page}. The GM resolves it.</div></div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER, whisper: gmIds(),
    });
  }

  /** Logon to System / Terminate Session — rolled here, the outcome offered by `testRolled`. */
  static async rollTest(actor, host, which) {
    // Link-Locked is ticked on the decker's Matrix tab OR the host sheet's 🔒 beside them in Active Users — either counts.
    const userRow = (host.system?.activeUsers ?? []).find(u => u.actorId === actor.id || u.actorId === actor.uuid);
    const test = which === 'logon' ? HostRun.logOnTest(host.system?.systemRating)
      : HostRun.logOffTest(!!(actor.system?.linkLocked || userRow?.linkLocked));
    let pool;
    if (test.kind === 'attribute') {
      const a = actor.system.attributes?.[test.key];
      pool = a?.value ?? a?.base ?? 1;
    } else {
      const skill = WeaponSkill.computer(actor.items);
      if (skill) pool = (skill.system.rating ?? 0) + game.sr3e.SR3EItem._skillBonusDice(actor, skill);
      else {
        const def = await game.sr3e.SR3EItem.promptDefaultChoice(actor, { linkedAttr: 'intelligence',
          title: `Defaulting — ${actor.name}`, message: `${actor.name} has no <strong>Computer</strong> skill — choose how to default:` });
        if (!def) return false;
        pool = def.pool;
        test.tn += def.tnMod ?? 0;
      }
    }
    test.tn += actor._matrixTortoisePenalty?.() ?? 0;   // MDF pp.10, 15
    game.sr3e.SR3EActionLedger?.begin(actor);
    game.sr3e.SR3EActionLedger?.charge(actor, 'matrixAction', test.label);
    await game.sr3e.SR3EActor.rollThen(actor, Math.max(1, pool), test.tn, {
      label: `${actor.name}: ${test.label} (${test.page})`,
      followUp: { kind: 'hostRunTest', ctx: { actorId: actorRef(actor), hostId: host.id, which, tn: test.tn, label: test.label } },
    });
  }

  /** `rollThen` follow-up: the result, and what it offers — Enter / Leave / Dumpshock — for someone to click. */
  static async testRolled(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    const host = actorFrom(ctx.hostId);
    const outcome = HostRun.afterTest(ctx.which, res.successes);
    const offer = {
      enter:     `🔌 Enter ${esc(host?.name ?? 'the host')}`,
      leave:     `⏏ Leave ${esc(host?.name ?? 'the host')}`,
      dumpshock: '⚡ Dumpshock (MDF p.27)',
      retry:     null,
    }[outcome];
    await ChatMessage.create({
      speaker: actor ? ChatMessage.getSpeaker({ actor }) : undefined,
      content: `<div class="sr-roll-card"><div class="sr-roll-header">💻 ${esc(actor?.name ?? 'Decker')}: ${esc(ctx.label)}</div>
        <div class="sr-roll-result">${res.successes} success${res.successes === 1 ? '' : 'es'} vs TN ${ctx.tn}
          (${(res.dice ?? []).map(d => d.total).join(', ')})</div>
        ${offer ? `<div class="sr-soak-action"><button class="sr-hostrun-after-btn"
          data-payload='${pay({ actorId: ctx.actorId, hostId: ctx.hostId, outcome })}'>${offer}</button></div>`
          : '<div class="sr-roll-meta">Failed — the decker may try again on a later action.</div>'}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /** The offered outcome, clicked: enter or leave the host, or post the Dumpshock card. */
  static async after(btn) {
    const p = JSON.parse(btn.dataset.payload ?? '{}');
    const actor = actorFrom(p.actorId);
    const host = actorFrom(p.hostId);
    if (!actor || !host) return;
    if (p.outcome === 'dumpshock') {
      return actor._postDefraggedDumpshock(host.system?.systemRating ?? 6,
        { why: `Terminate Session failed on ${host.name} (MDF p.17, p.27).` });
    }
    const set = setActor;
    if (p.outcome === 'enter') {
      // Logon connects the user to an I/O (or RTG) node (MDF p.15).
      const io = (host.system?.nodes ?? []).find(n => /i\/o|rtg/i.test(n.abbreviation ?? n.type ?? ''));
      await set(actor, { 'system.activeHostId': host.id, 'system.currentMatrixNode': io?.id ?? '' });
      const users = host.system.activeUsers ?? [];
      if (!users.some(u => u.actorId === actorRef(actor) || u.actorId === actor.id)) {
        await set(host, { 'system.activeUsers': [...users, { actorId: actorRef(actor), name: actor.name, iconType: 'icon',
          currentNodeId: io?.id ?? null, hidden: false, linkLocked: false, marks: [], marksFalsified: false }] });
      }
    } else if (p.outcome === 'leave') {
      await set(actor, { 'system.activeHostId': '', 'system.currentMatrixNode': '', 'system.matrixMarks': [] });
      await set(host, { 'system.activeUsers': (host.system.activeUsers ?? [])
        .filter(u => u.actorId !== actorRef(actor) && u.actorId !== actor.id) });
    }
  }
}
