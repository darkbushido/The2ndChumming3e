/**
 * Initiative ties · SR3 p.102. Pure.
 *
 * The book's order: highest Initiative Score in the first pass, then adjusted Reaction, then unaugmented Reaction, then 1D6
 * (re-rolled while still tied). The dice are the caller's: a sort comparator must not be random.
 *
 * ⚠ The first step needs nothing here. Ties are only looked for among combatants with the same `initiative`, which is the
 * first-pass Score (every later pass is that less 10), so they are already level on it.
 */
const num = v => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));

export const InitiativeTies = {
  /** floor((natural Quickness + natural Intelligence) / 2): the attributes' `base`, before ware, powers, boosts and drugs. */
  unaugmented(actor) {
    const a = actor?.system?.attributes;
    const q = num(a?.quickness?.base), i = num(a?.intelligence?.base);
    // No natural attributes to read (IC, a bare statblock): the Reaction it has is all there is.
    if (!q && !i) return num(a?.reaction?.value) ?? 0;
    return Math.max(1, Math.floor(((q ?? 0) + (i ?? 0)) / 2));
  },

  /**
   * Order tied combatants by adjusted then unaugmented Reaction, both highest first.
   * @returns {Array<Array>} runs in acting order; a run of more than one is still tied and rolls off.
   */
  runs(members) {
    const keyed = members.map(c => ({ c, rea: num(c.actor?.system?.attributes?.reaction?.value) ?? 0, nat: InitiativeTies.unaugmented(c.actor) }));
    keyed.sort((a, b) => (b.rea - a.rea) || (b.nat - a.nat));
    const out = [];
    keyed.forEach((k, i) => {
      const prev = keyed[i - 1];
      if (prev && prev.rea === k.rea && prev.nat === k.nat) out[out.length - 1].push(k.c);
      else out.push([k.c]);
    });
    return out;
  },
};
