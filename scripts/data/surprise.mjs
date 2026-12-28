/**
 * Who is surprised by whom · TODO 440, SR3 p.109. Pure — no Foundry.
 *
 * The book: everyone makes a Reaction Test. A character can act against an opponent only if he rolled MORE successes than that
 * opponent; the same or fewer and he can take no action that affects, hinders or counters him, and cannot spend Combat Pool to
 * defend against him. Other things (dropping prone, readying a weapon) stay open. A character every opponent beat is completely
 * surprised: no actions at all, Free Actions included. The limits apply to the character's current action, or his next one.
 *
 * Readings where the page leaves room, each the one that warns least:
 * - "Completely surprised" needs every opponent to have rolled STRICTLY more (the page says "rolled more"); a tie is not.
 * - Only those who rolled are compared: an opponent with no result surprises nobody and is surprised by nobody.
 * - A surprised character's limits end with that action (`done`), and at the latest with the Combat Turn.
 * - A combatant on no side (neutral) opposes nobody.
 *
 * ⚠ Warn, never refuse. Nothing here blocks or changes a roll; the GM may set the result by hand (`by`).
 *
 * The record lives on the combat: `{ round, people: [{ cid, successes, side, by, complete, done }] }`. `cid` is the COMBATANT id,
 * so an unlinked token is its own character. `by` null = worked out from the successes; an array = set by the GM's hand.
 */
export const Surprise = {
  PAGE: 'SR3 p.109',

  /** The Combat Turn a test counts for: before Begin Encounter (round 0) it is the first one. */
  turnOf(round) {
    return Math.max(1, Math.trunc(Number(round)) || 0);
  },

  /** The record if it is for this Combat Turn, else an empty one — last turn's surprise is over. */
  current(record, round) {
    const turn = Surprise.turnOf(round);
    return record?.round === turn && Array.isArray(record.people) ? record : { round: turn, people: [] };
  },

  /** The side a token starts on: friendly against hostile; neutral and secret tokens on none. No token: by who owns the character. */
  defaultSide(disposition, isPlayerCharacter = false) {
    if (disposition === 1) return 'A';
    if (disposition === -1) return 'B';
    if (disposition === 0 || disposition === -2) return '';
    return isPlayerCharacter ? 'A' : 'B';
  },

  /** A test result. A new roll replaces the old one and everything that hung on it (hand edit, "action passed"). */
  roll(record, round, { cid, successes, side = '' }) {
    const rec = Surprise.current(record, round);
    const prev = rec.people.find(p => p.cid === cid);
    const entry = { cid, successes: Math.max(0, Math.trunc(Number(successes)) || 0), side: prev ? prev.side : side, by: null, complete: false, done: false };
    return { round: rec.round, people: prev ? rec.people.map(p => (p.cid === cid ? entry : p)) : [...rec.people, entry] };
  },

  person(record, cid) {
    return record?.people?.find(p => p.cid === cid) ?? null;
  },

  /** Those who rolled on another side. */
  opponents(record, cid) {
    const me = Surprise.person(record, cid);
    if (!me?.side) return [];
    return record.people.filter(p => p.cid !== cid && p.side && p.side !== me.side && Number.isFinite(p.successes));
  },

  /** What the successes say, before any hand edit: who surprised `cid`, and whether completely. */
  computed(record, cid) {
    const me = Surprise.person(record, cid);
    if (!me || !Number.isFinite(me.successes)) return { by: [], complete: false };
    const opp = Surprise.opponents(record, cid);
    return {
      by: opp.filter(o => o.successes >= me.successes).map(o => o.cid),
      complete: opp.length > 0 && opp.every(o => o.successes > me.successes),
    };
  },

  /** `{ by, complete, done, active }` — `active`: some limit still applies. */
  status(record, cid) {
    const me = Surprise.person(record, cid);
    const raw = !me ? { by: [], complete: false } : Array.isArray(me.by) ? { by: me.by, complete: !!me.complete } : Surprise.computed(record, cid);
    const done = !!me?.done;
    return { by: raw.by, complete: raw.complete, done, active: !done && (raw.complete || raw.by.length > 0) };
  },

  /** May `actorCid` act against `targetCid` (null: no one in particular)? Null = nothing to warn about. */
  blocksAction(record, actorCid, targetCid = null) {
    const s = Surprise.status(record, actorCid);
    if (!s.active) return null;
    if (s.complete) return { complete: true };
    return targetCid && s.by.includes(targetCid) ? { complete: false } : null;
  },

  /** May `defenderCid` spend Combat Pool against `attackerCid`? Only against someone who surprised him (SR3 p.109). */
  blocksDefence(record, defenderCid, attackerCid) {
    const s = Surprise.status(record, defenderCid);
    return s.active && attackerCid && s.by.includes(attackerCid) ? { complete: s.complete } : null;
  },

  /** The character's action is over: his limits end. Returns the new record, or null when there is nothing to change. */
  actionOver(record, round, cid) {
    const rec = Surprise.current(record, round);
    if (!Surprise.status(rec, cid).active) return null;
    return { round: rec.round, people: rec.people.map(p => (p.cid === cid ? { ...p, done: true } : p)) };
  },

  /**
   * The GM's window: one row per combatant → the record. A row ticked "by hand" keeps its own list, limited to the rows shown,
   * and stays even with no successes: an ambush the GM ruled on without a test. Any other row with no successes is left out.
   */
  fromRows(round, rows) {
    const tested = r => r.successes !== '' && r.successes !== null && r.successes !== undefined && Number.isFinite(Number(r.successes));
    const kept = (rows ?? []).filter(r => tested(r) || (r.hand && (r.complete || r.by?.length)));
    const ids = new Set((rows ?? []).map(r => r.cid));
    return {
      round: Surprise.turnOf(round),
      people: kept.map(r => {
        const by = r.hand ? (r.by ?? []).filter(c => ids.has(c) && c !== r.cid) : null;
        return { cid: r.cid, successes: tested(r) ? Math.max(0, Math.trunc(Number(r.successes))) : null, side: r.side ?? '', by, complete: !!r.hand && !!r.complete, done: !!r.done };
      }),
    };
  },

  /**
   * The combatant an actor is. An unlinked token's actor shares its sidebar actor's id (TODO 260), so it is matched by token;
   * a sidebar or linked actor never takes an unlinked token's row. `rows` are `{ cid, actorId, tokenId, linked }`.
   */
  combatantFor(rows, { id, tokenId = null, isToken = false } = {}) {
    if (isToken) return rows.find(r => r.tokenId && r.tokenId === tokenId)?.cid ?? null;
    return rows.find(r => r.actorId === id && r.linked !== false)?.cid ?? null;
  },

  /** The attacker's warning. */
  actionText(name, targetName, found) {
    if (!found) return null;
    return found.complete
      ? `${name} is completely surprised: no actions at all this time, Free Actions included (${Surprise.PAGE}).`
      : `${name} was surprised by ${targetName}: no action that affects, hinders or counters them (${Surprise.PAGE}).`;
  },

  /** The defender's warning. */
  defenceText(name, attackerName, found) {
    if (!found) return null;
    return `${name} was surprised by ${attackerName}: no Combat Pool to defend against them, and no reacting to them (${Surprise.PAGE}).`;
  },

  /** One line per person for the card and the tracker tooltip. `nameOf(cid)` may return null for someone not to be named. */
  describe(record, cid, nameOf) {
    const s = Surprise.status(record, cid);
    if (!s.complete && !s.by.length) return 'not surprised';
    const names = s.by.map(c => nameOf(c) ?? 'someone unseen');
    const text = s.complete ? 'completely surprised' : `surprised by ${[...new Set(names)].join(', ')}`;
    return s.done ? `${text} — their action has passed` : text;
  },
};
