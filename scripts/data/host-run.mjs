/**
 * The Matrix Defragged host run — the rules that are decisions, not Foundry · TODO 120 (design grilled with the
 * maintainer 2026-11-24). Pure: no Foundry globals, so it is unit-tested and mutated.
 *
 * A run is a flag on the Combat (`flags.The2ndChumming3e.hostRun = { hostId, startedRound }`). On a Matrix icon's turn
 * the active GM posts a run card listing that icon's actions; the GM still advances the tracker, and an action taken
 * twice in a pass or out of turn is WARNED, never refused (design ethos). Defragged only — Orthodox keeps today's flow.
 *
 * Book points (MDF v2):
 * - "All Matrix actions are Complex actions" (p.8) — one per Initiative Pass.
 * - Moving along a pathway: the book gives no prompt, cost or test (p.8). The maintainer's ruling: a Complex action,
 *   no roll, to an ADJACENT node; using a node needs a mark (Access Node, p.16), so an unmarked target is a ⚠ note.
 * - Logon to System (p.15, p.17): Complex, Computer vs System Rating.
 * - Terminate Session (p.17): Complex, Computer vs 4 — Willpower vs 10 if Link-Locked; failure → Dumpshock (p.27).
 * - IC carry no action list in the book; an agent acts with its stat block's utilities and abilities (pp.38-44).
 */

export const FLAG = 'hostRun';

/** Logon to System — MDF p.15, p.17. */
export const LOGON = { label: 'Logon to System', skill: 'computer', page: 'MDF p.17' };
/** Terminate Session — MDF p.17. */
export const LOGOFF = { label: 'Terminate Session', skill: 'computer', tn: 4, lockedAttr: 'willpower', lockedTn: 10, page: 'MDF p.17' };

const str = v => String(v ?? '');

export const HostRun = {
  FLAG, LOGON, LOGOFF,

  /** The run on a combat's flags, or null. */
  of(combatFlags) {
    const r = combatFlags?.[FLAG];
    return r && r.hostId ? r : null;
  },

  /** Flags to start a run on `hostId` (merged into the Combat's system flags). */
  startFlags(hostId, round = 0) {
    return { [FLAG]: { hostId: str(hostId), startedRound: Math.max(0, Number(round) || 0) } };
  },

  /**
   * Is this actor part of the run, and as what? → 'decker' | 'outside' | 'ic' | null.
   * 'outside': a character/NPC in the Matrix (a user mode set) but on no host — its card offers Logon to System.
   * A decker: a character or NPC whose `activeHostId` is the run's host — any user mode (the maintainer's ruling:
   * AR / VR-Cold / Tortoise deckers act on their meat-world turn, only the initiative source differs).
   * IC: an `ic` or `agent` actor on that host (`activeHostId`), deployed if it has the field.
   */
  roleOf(actor, hostId) {
    if (!actor || !hostId) return null;
    const s = actor.system ?? {};
    const isUser = actor.type === 'character' || actor.type === 'npc';
    if (isUser && !s.activeHostId && s.matrixUserMode) return 'outside';
    if (str(s.activeHostId) !== str(hostId)) return null;
    if (actor.type === 'character' || actor.type === 'npc') return 'decker';
    if (actor.type === 'ic') return s.deployed === false ? null : 'ic';
    if (actor.type === 'agent') return 'ic';
    return null;
  },

  /** Nodes reachable in one move from `nodeId` along unblocked pathways (either direction). → [{ id, name, blocked }] */
  adjacent(nodes = [], pathways = [], nodeId = '') {
    if (!nodeId) return [];
    const byId = new Map((nodes ?? []).map(n => [n.id, n]));
    const out = [];
    for (const p of pathways ?? []) {
      const other = p.fromId === nodeId ? p.toId : p.toId === nodeId ? p.fromId : null;
      if (!other || !byId.has(other) || out.some(o => o.id === other)) continue;
      const n = byId.get(other);
      out.push({ id: other, name: n.abbreviation || n.name || other, blocked: !!p.blocked });
    }
    return out;
  },

  /**
   * The Move offers for an icon: adjacent nodes, each with its warnings. Blocked pathways are listed with a ⚠ (the
   * GM may still allow it — warn, never refuse); a node the decker holds no mark on carries the Access Node note.
   * → [{ id, name, warn: string[] }]
   */
  moveOptions({ nodes = [], pathways = [], nodeId = '', marks = [] } = {}) {
    const mk = new Set(marks ?? []);
    return HostRun.adjacent(nodes, pathways, nodeId).map(n => {
      const warn = [];
      if (n.blocked) warn.push('the pathway is blocked');
      if (!mk.has(n.id)) warn.push('no mark on this node — using it needs one (Access Node, MDF p.16)');
      return { id: n.id, name: n.name, warn };
    });
  },

  /** The Move button's words: a blocked pathway says so on the button, not only in its tooltip. */
  moveLabel: (name, blocked) => `➜ Move to ${name}${blocked ? ' ⚠ blocked' : ''}`,

  /** The Terminate Session test for a decker: Link-Locked → Willpower vs 10, else Computer vs 4 (MDF p.17). */
  logOffTest(linkLocked) {
    return linkLocked
      ? { kind: 'attribute', key: LOGOFF.lockedAttr, tn: LOGOFF.lockedTn, label: `${LOGOFF.label} (Link-Locked)`, page: LOGOFF.page }
      : { kind: 'skill', key: LOGOFF.skill, tn: LOGOFF.tn, label: LOGOFF.label, page: LOGOFF.page };
  },

  /** The Logon to System test: Computer vs the host's System Rating (MDF p.15, p.17). */
  logOnTest(systemRating) {
    return { kind: 'skill', key: LOGON.skill, tn: Math.max(2, Math.floor(Number(systemRating) || 0)), label: LOGON.label, page: LOGON.page };
  },

  /**
   * After a log on / log off roll: what the card offers. A success offers Enter / Leave (the GM or owner clicks);
   * a failed log off offers the Dumpshock card (p.27). Nothing is applied by the roll itself.
   * → 'enter' | 'leave' | 'dumpshock' | 'retry'
   */
  afterTest(which, successes) {
    const ok = (Number(successes) || 0) >= 1;
    if (which === 'logon') return ok ? 'enter' : 'retry';
    return ok ? 'leave' : 'dumpshock';
  },

  /**
   * The decker's action list for the run card. Every entry is one Complex Matrix action (p.8).
   * `node` = the decker's current node (with `prompts`), `loggedOn` = on this host.
   * → [{ key, label, hint? }]
   */
  deckerActions({ loggedOn = true, node = null, moves = [] } = {}) {
    if (!loggedOn) return [{ key: 'logon', label: `🔌 ${LOGON.label}`, hint: `Computer vs System Rating (${LOGON.page})` }];
    const out = [];
    for (const [i, p] of (node?.prompts ?? []).entries()) {
      out.push({ key: `prompt:${i}`, label: `▶ ${p.name ?? 'Prompt'}`, hint: p.test ?? '' });
    }
    out.push({ key: 'hack', label: '⌨ Hacking action', hint: 'Hacking vs System Rating; Threshold, else Overwatch +1' });
    out.push({ key: 'cybercombat', label: '⚔ Cybercombat', hint: 'Attack an icon (MDF p.26)' });
    for (const m of moves) out.push({ key: `move:${m.id}`, label: HostRun.moveLabel(m.name, m.warn.some(w => /blocked/.test(w))), hint: m.warn.length ? `⚠ ${m.warn.join('; ')}` : 'no test (maintainer ruling)' });
    out.push({ key: 'logoff', label: `⏏ ${LOGOFF.label}`, hint: `Computer vs 4; Willpower vs 10 if Link-Locked (${LOGOFF.page})` });
    return out;
  },

  /**
   * An IC's action list: Attack (Overload, plus a Biofeedback attack if it has one), its stat block's special
   * abilities (posted for the GM, who decides what they do), and Move. `book` = an `IcDamage.BOOK` entry or null.
   */
  icActions({ book = null, bioName = '', moves = [] } = {}) {
    const out = [{ key: 'attack', label: '⚔ Attack', hint: 'cybercombat (MDF p.26)' }];
    if (book?.bio) out.push({ key: 'attack-bio', label: `⚔ Attack: ${bioName || book.bio.name}`, hint: 'Biofeedback (MDF p.26)' });
    for (const [i, [name, how]] of (book?.abilities ?? []).entries()) out.push({ key: `ability:${i}`, label: `✦ ${name}`, hint: how });
    for (const m of moves) out.push({ key: `move:${m.id}`, label: HostRun.moveLabel(m.name, m.blocked), hint: m.blocked ? '⚠ the pathway is blocked' : '' });
    return out;
  },

  /**
   * Warnings for taking an action now (warn, never refuse). `actedThisPass` = Matrix actions this icon already took in
   * this pass; `onTurn` = the tracker's current combatant is this icon.
   */
  actionWarnings({ actedThisPass = 0, onTurn = true } = {}) {
    const w = [];
    if (!onTurn) w.push('not this icon\'s turn in the tracker');
    if ((Number(actedThisPass) || 0) >= 1) w.push('already took its Matrix action this Initiative Pass (all Matrix actions are Complex, MDF p.8)');
    return w;
  },

  /** One card per icon per slot: the key that dedupes a turn the tracker fires twice (turn + queue flag). */
  turnKey(combatId, round, slotIndex, combatantId) {
    return `${combatId}|${round}|${slotIndex}|${combatantId}`;
  },
};
