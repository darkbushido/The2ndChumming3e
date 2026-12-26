/**
 * The Hacking Pool follows the world's Matrix ruleset (TODO 275).
 *
 * **Orthodox SR3 · SR3 p.207 (The Hacking Pool):** *"add the decker's Intelligence Rating and her deck's
 * MPCP Rating, divide the total by 3 and round down"* — ⌊(INT + MPCP) ÷ 3⌋.
 *
 * **Matrix Defragged · MDF p.11:** Intelligence + ⌊MPCP ÷ 3⌋ (`MdfRules.hackingPool`).
 *
 * Until TODO 275 the derived pool always used the Defragged formula for an equipped deck item and the core
 * one only for the `orthodoxDeck` fields, so the Combat Decker sample showed 7 dice where the core book
 * gives 4. One value now, chosen by the setting.
 *
 * **Orthodox limits · SR3 p.44 (TODO 372):** no more Hacking Pool dice on a test than *"the base number of
 * skill dice in use"*, and *"Only characters with a cyberdeck can use a Hacking Pool"* — a tortoise user runs
 * a cyberterminal, so has none (the maintainer, 2026-12-12). A cybercombat attack rolls the utility's rating
 * and no skill, so the utility rating is its cap (same ruling). Matrix Defragged has its own pool rules and
 * neither limit is applied there.
 *
 * ⚠ The other p.44 bars hold by construction: no Damage Resistance card offers Hacking Pool (gray and black
 * IC), and no skill roll — Etiquette (Matrix) included — does. `tests/hacking-pool.test.mjs` pins both.
 *
 * Pure: no Foundry globals.
 */
import { MdfRules } from './mdf-rules.mjs';

const whole = n => Math.max(0, Math.floor(Number(n) || 0));

export const HackingPool = {
  /** SR3 core: ⌊(Intelligence + MPCP) ÷ 3⌋ (SR3 p.207). */
  core(intelligence, mpcp) {
    return Math.floor((whole(intelligence) + whole(mpcp)) / 3);
  },

  /** The pool for a ruleset: `'orthodox'` → core; anything else → Matrix Defragged (the default). */
  forRuleset(ruleset, intelligence, mpcp) {
    return ruleset === 'orthodox'
      ? HackingPool.core(intelligence, mpcp)
      : MdfRules.hackingPool(intelligence, mpcp);
  },

  /**
   * Which MPCP feeds the pool. The equipped deck item always wins when it has one. Only an Orthodox
   * decker may fall back to the deck stats kept on the actor (`system.orthodoxDeck.mccp`, 0 = none).
   * Returns null when there is no deck at all (no pool).
   */
  mpcpFor(ruleset, deckMpcp, orthodoxMccp) {
    if (deckMpcp !== null && deckMpcp !== undefined) return deckMpcp;
    if (ruleset === 'orthodox' && whole(orthodoxMccp) > 0) return whole(orthodoxMccp);
    return null;
  },

  /** Why this decker has no pool at all, or '' — an Orthodox tortoise user has no cyberdeck (SR3 p.44); cold ASIST and AR have none (Matrix p.26). No mode saved keeps it. */
  blockedBy(ruleset, userMode) {
    if (ruleset !== 'orthodox') return '';
    const mode = String(userMode ?? '');
    if (/^(trm|tortoise)/i.test(mode)) return 'No Hacking Pool in Tortoise mode: only a cyberdeck user has one (SR3 p.44).';
    if (/^(ar|vr-cold)$/i.test(mode)) return `No Hacking Pool in ${mode}: only a hot ASIST interface gives one (Matrix p.26).`;
    return '';
  },

  /** The most pool dice one Orthodox test may take: the base dice of that test (SR3 p.44). */
  cap(available, baseDice) {
    return Math.min(whole(available), whole(baseDice));
  },

  /** A dialog line for when the cap bites, else ''. */
  capNote(available, baseDice) {
    return whole(available) > whole(baseDice)
      ? `Capped at ${whole(baseDice)}: no more Hacking Pool dice than the base dice of the test (SR3 p.44); ${whole(available)} in the pool.`
      : '';
  },

  /** The full derivation: null without a deck (or in an Orthodox mode without one), else the pool for the ruleset. */
  figure(ruleset, intelligence, deckMpcp, orthodoxMccp, userMode = '') {
    if (HackingPool.blockedBy(ruleset, userMode)) return null;
    const mpcp = HackingPool.mpcpFor(ruleset, deckMpcp, orthodoxMccp);
    return mpcp === null ? null : HackingPool.forRuleset(ruleset, intelligence, mpcp);
  },

  /** The sheet's explanation of the figure. */
  explain(ruleset, intelligence, mpcp) {
    return ruleset === 'orthodox'
      ? `floor((INT ${intelligence} + MPCP ${mpcp}) / 3) (SR3 p.207)`
      : `INT ${intelligence} + floor(MPCP ${mpcp} / 3) (MDF p.11)`;
  },
};
