/**
 * How visibly armed someone is — the header badge and the Perception scan · TODO 321 (provisional number).
 *
 * **The book** (core rulebook, printed pages): p.45 and p.231 — a weapon's Concealability *is the target number*
 * of the Perception Test to notice it; p.232 — the Perception Success Table (one success: "something is there");
 * p.112 — no target number is below 2. So a LOWER Concealability is MORE visible, and a weapon in hand is not
 * hidden at all (no test: plain sight — `Concealment.rows` state `drawn`).
 *
 * **The rule here** (the maintainer, 2026-11-24): the person's *most visible carried weapon* —
 * a drawn weapon beats any number; otherwise the lowest Concealability; an unrated weapon only when nothing is
 * rated. Armour and implants do not count (a vest is not a threat). One Perception roll by an observer is read
 * against EACH target's own number: a die with final total ≥ that target's number is a success there.
 *
 * ⚠ Information, never an outcome: nothing here changes an item, a roll or a token. A target not marked is NOT
 * confirmed unarmed — the roll just did not notice anything.
 *
 * Pure: no Foundry globals.
 */

import { Concealment } from './concealment.mjs';

export const PAGES = { notice: 'SR3 p.45, p.231', table: 'SR3 p.232', floor: 'SR3 p.112' };

export const VisibleThreat = {
  /**
   * The most visible carried weapon among `Concealment.rows` output.
   * @returns {{ id:string, name:string, state:string, conceal:number|null, auto:boolean, rated:boolean }|null}
   */
  mostVisible(rows = []) {
    const weapons = rows.filter(r => r?.kind === 'weapon');
    if (!weapons.length) return null;
    const byName = (a, b) => String(a.name).localeCompare(String(b.name));
    const pack = (r, auto, rated) => ({ id: r.id, name: r.name, state: r.state, conceal: rated ? r.conceal : null, auto, rated });

    const drawn = weapons.filter(r => r.state === 'drawn').sort(byName);
    if (drawn.length) return pack(drawn[0], true, false);

    const rated = weapons.filter(r => Number.isFinite(r.conceal)).sort((a, b) => a.conceal - b.conceal || byName(a, b));
    if (rated.length) return pack(rated[0], false, true);

    return pack([...weapons].sort(byName)[0], false, false);
  },

  /**
   * The target number of a Perception Test to notice `top`, with the table's modifiers on top (`extra`).
   * `null` when nothing can be tested: a drawn weapon (plain sight) or an unrated one.
   */
  targetNumber(top, extra = 0) {
    if (!top || top.auto || !top.rated) return null;
    return Concealment.targetNumber(top.conceal, 'notice', extra);
  },

  /** The header badge's words. */
  badge(top) {
    if (!top) return { icon: '✋', text: 'No weapon carried', tone: 'none' };
    if (top.auto) return { icon: '🔫', text: `${top.name} — drawn, plain sight`, tone: 'drawn' };
    if (!top.rated) return { icon: '🔫', text: `${top.name} — no Concealability set`, tone: 'unrated' };
    return { icon: '🔫', text: `${top.name} — Concealability ${top.conceal}`, tone: 'hidden' };
  },

  /** Successes of a roll's final dice totals against one target number. */
  successes(totals = [], tn) {
    const t = Math.max(2, Math.trunc(Number(tn)) || 2);
    return totals.filter(x => Number(x) >= t).length;
  },

  /**
   * Read one roll against every target.
   * @param {Array<{id:string, top:object|null}>} targets
   * @param {number[]} totals  the roll's final die totals (explosions summed)
   * @param {number} [extra]   Perception Test modifiers added to each Concealability
   * @returns {Array<{id:string, noticed:boolean, successes:number, tn:number|null, name:string|null}>}
   */
  scan(targets = [], totals = [], extra = 0) {
    return targets.map(({ id, top }) => {
      if (!top) return { id, noticed: false, successes: 0, tn: null, name: null };
      if (top.auto) return { id, noticed: true, successes: totals.length, tn: null, name: top.name };
      const tn = VisibleThreat.targetNumber(top, extra);
      if (tn == null) return { id, noticed: false, successes: 0, tn: null, name: null };
      const s = VisibleThreat.successes(totals, tn);
      return { id, noticed: s >= 1, successes: s, tn, name: s >= 1 ? top.name : null };
    });
  },

  /** The highest target number among the testable targets — the roll is made against it so every die's total is final. */
  rollTn(targets = [], extra = 0) {
    const tns = targets.map(t => VisibleThreat.targetNumber(t.top, extra)).filter(n => n != null);
    return tns.length ? Math.max(...tns) : 4;
  },
};
