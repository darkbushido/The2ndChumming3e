/**
 * Giving up a geas for good · *Magic in the Shadows p.33* (TODO 396). Pure — no Foundry.
 *
 * Besides shedding one at initiation, a character may "deliberately choose to no longer obey" a geas that stands in for
 * lost Magic:
 *  - a **magician** gives up ALL of theirs at once; the Magic they offset is gone for good;
 *  - an **adept** gives up ONE at a time, and the powers under it stop working for good;
 *  - a **voluntary** geas (a discount taken on purchase) can never be given up — and, from p.60, neither can an
 *    **ordeal** geas ("cannot be removed").
 * Afterwards the character "may never take another geas or initiate" — it starts them on the road to burnout (p.30).
 *
 * The choice is recorded on the actor: `geasClosed` (the door shut) and `geasaGivenUp` (what was given up, when).
 * ⚠ Offered, never enforced: later initiations and new geasa WARN (`warning`), they are not refused.
 */
export const GeasSurrender = {
  PAGE: 'MitS p.33',

  /** May this record be given up? Only a geas that offsets lost Magic (`source: 'loss'`). */
  canGiveUp(g) { return !!g && (g.source ?? 'loss') === 'loss'; },

  /** Why not, or ''. */
  whyNot(g) {
    if (!g) return 'No such geas.';
    if (g.source === 'voluntary') return 'A voluntary geas can never be given up (MitS p.33).';
    if (g.source === 'ordeal') return 'A geas taken as an ordeal cannot be removed (MitS p.60).';
    return '';
  },

  /** A magician's geasa that go together: every one that CAN be given up. */
  allAtOnce(geasa) { return (Array.isArray(geasa) ? geasa : []).filter(g => GeasSurrender.canGiveUp(g)); },

  /** The record kept for each geas given up. `scope`: 'magician' (all at once) | 'adept' (one power-set). */
  record(g, scope, powers = [], when = '') {
    return {
      id: String(g?.id ?? ''), kind: String(g?.kind ?? 'other'), note: String(g?.note ?? ''),
      scope, powers: powers.map(String), when: String(when ?? ''),
    };
  },

  /** Has the character shut the door? */
  closed(sys = {}) { return !!sys.geasClosed || (Array.isArray(sys.geasaGivenUp) && sys.geasaGivenUp.length > 0); },

  /**
   * The warning for a new geas (`what: 'geas'`) or an initiation (`what: 'initiate'`) after giving one up (p.33);
   * '' while nothing was given up.
   */
  warning(sys = {}, what = 'geas') {
    if (!GeasSurrender.closed(sys)) return '';
    const act = what === 'initiate' ? 'initiate' : 'take another geas';
    return `MitS p.33: a character who gave up a geas may never ${act}. Carry on anyway (the GM's call)?`;
  },
};
