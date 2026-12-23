/**
 * Does a combatant update change the tracker's row order? Pure — no Foundry.
 *
 * Core (14.365, client/documents/combatant.mjs `_preUpdateOperation`) stamps EVERY combatant update with `combatTurn`, the row of whoever
 * is acting when it is SENT, and every client and the server set `turn` from it when it ARRIVES. A flag saved just as the turn moved on
 * therefore put the tracker back on the wrong fighter, while the round's queue was right: the next spell or shot was charged to nobody
 * (found by the simulated play of 2026-12-23; 2 rounds in 40). Only a re-sort needs the stamp, so only a re-sort keeps it.
 * The keys are those `SR3ECombat._sortCombatants` sorts by.
 */
const NS = 'The2ndChumming3e';
const has = (o, k) => !!o && typeof o === 'object' && Object.hasOwn(o, k);

export const CombatantOrder = {
  /** One update, nested or with flattened keys. */
  changes(update) {
    if (has(update, 'initiative')) return true;
    if (has(update?.flags?.[NS], 'tieBreak')) return true;
    return Object.keys(update ?? {}).some(k => k.startsWith('flags.')
      && (k === `flags.${NS}.tieBreak` || (k === `flags.${NS}` && has(update[k], 'tieBreak'))));
  },

  /** Should the operation lose core's stamp? `given` = a `combatTurn` the caller set on purpose, which always stays. */
  dropsStamp(updates, given) {
    return given === undefined && !(updates ?? []).some(u => CombatantOrder.changes(u));
  },
};
