/**
 * Stacked foci · *MitS pp.44-45* (TODO 425). Pure — no Foundry.
 *
 * One item can have several purposes — "a spirit 4 / spell defense 3 focus". The book's rules for it:
 *  - the **formula's** target number is the SUM of the Force ratings, its base time the COMBINED base times;
 *  - the **Enchanting Test's** target number is the highest applicable base target number, plus HALF the base target number
 *    of each other function, plus the AVERAGE of the Force ratings (rounded down);
 *  - the **first bonding** costs the highest base cost × the TOTAL Force; **re-bonding** costs each function its own
 *    standard cost, paid separately — and the focus cannot be used until it is completely bonded.
 *
 * Worked example in the book (power 2 / combat spell 3): formula TN 5, 90 days, Enchanting TN 8 + 3 + 2 = 13, first bonding
 * 7 × 5 = 35 Karma, re-bonding 5 × 2 + 3 × 3 = 19.
 *
 * The book does not say how "half" rounds when several other functions are stacked; here the other functions' base target
 * numbers are added and the sum halved, rounding down — the GM can type any number over it. A part is `{ kind, force }`.
 */
import { GoodKarma } from './karma-uses.mjs';

const int = v => Math.trunc(Number(v) || 0);

/** The Enchanting Table (MitS p.43): the base target number by kind of focus. (A kind the table lacks has none.) */
export const ENCHANT_TN = {
  expendable: 3, specific: 4, sustaining: 4, spelldefense: 6, shielding: 6, category: 6, spirit: 6, centering: 6, weapon: 6, power: 8,
};

/** The Focus Design Table (MitS p.43): the base time in days. */
export const DESIGN_DAYS = {
  expendable: 10, specific: 10, sustaining: 10, centering: 20, spelldefense: 20, shielding: 30, category: 30, spirit: 30, power: 60, weapon: 60,
};

/** The First Bonding Cost Table (MitS p.45): Karma per Force. An expendable spell focus costs nothing to bond (MitS p.44). */
export const FIRST_BOND = {
  expendable: 0, specific: 3, sustaining: 3, spirit: 4, centering: 5, category: 5, spelldefense: 5, shielding: 6, power: 7, weapon: 8,
};

export const FociStack = {
  ENCHANT_TN, DESIGN_DAYS, FIRST_BOND,

  /** The parts the table knows, with a Force above 0. */
  parts(list) {
    return (Array.isArray(list) ? list : [])
      .map(p => ({ kind: String(p?.kind ?? ''), force: Math.max(0, int(p?.force)) }))
      .filter(p => ENCHANT_TN[p.kind] != null && p.force > 0);
  },

  totalForce: list => FociStack.parts(list).reduce((s, p) => s + p.force, 0),

  /** The formula's target number: the sum of the Force ratings (MitS p.44). */
  formulaTN: list => FociStack.totalForce(list),

  /** Base time: the combined base times of the focus types (MitS p.44). */
  designDays: list => FociStack.parts(list).reduce((s, p) => s + DESIGN_DAYS[p.kind], 0),

  /**
   * The Enchanting Test's base target number (MitS p.45): the highest base TN + half the other functions' base TNs
   * (their sum halved, rounded down) + the average Force (rounded down). Material-basis and radical modifiers are the
   * enchanter's, added on top.
   */
  enchantTN(list) {
    const ps = FociStack.parts(list);
    if (!ps.length) return 0;
    const tns = ps.map(p => ENCHANT_TN[p.kind]);
    const top = Math.max(...tns);
    const rest = tns.reduce((s, n) => s + n, 0) - top;
    return top + Math.floor(rest / 2) + Math.floor(FociStack.totalForce(ps) / ps.length);
  },

  /** First bonding: the highest per-Force cost × the total Force (MitS p.45). */
  firstBondingKarma(list) {
    const ps = FociStack.parts(list);
    if (!ps.length) return 0;
    return Math.max(...ps.map(p => FIRST_BOND[p.kind])) * FociStack.totalForce(ps);
  },

  /** Re-bonding: each function at its own standard cost (SR3 p.190 / MitS p.45), paid separately. `[{ kind, force, karma }]`. */
  rebondKarma(list) {
    return FociStack.parts(list).map(p => ({ ...p, karma: GoodKarma.bondingCost(p.kind, p.force) ?? 0 }));
  },

  /** Is every function bonded? "The focus cannot be used until it is completely bonded." */
  fullyBonded: flags => (flags ?? []).length > 0 && (flags ?? []).every(Boolean),

  /** The book's summary of a stack, for the item sheet and the focus block. */
  summary(list) {
    const ps = FociStack.parts(list);
    return {
      parts: ps, count: ps.length, total: FociStack.totalForce(ps), formulaTN: FociStack.formulaTN(ps), days: FociStack.designDays(ps),
      enchantTN: FociStack.enchantTN(ps), firstBond: FociStack.firstBondingKarma(ps),
      rebond: FociStack.rebondKarma(ps),
    };
  },
};
