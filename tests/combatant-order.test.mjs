/**
 * A combatant's flag must not carry whose turn it is — found by the simulated play of 2026-12-23. Core stamps every combatant update with the
 * acting row and applies it on arrival, so a flag written as the turn moved on put the tracker back on the wrong fighter.
 */
import { readFileSync } from 'node:fs';
import { CombatantOrder } from '../scripts/data/combatant-order.mjs';

export const name = 'combatant-order';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const flag = o => ({ _id: 'c', flags: { The2ndChumming3e: o } });

export async function run(t) {
  const c = u => CombatantOrder.changes(u);
  t.eq('initiative and the tie-break rank re-sort the rows, nested or flattened', [c({ _id: 'c', initiative: 9 }), c({ initiative: null }), c(flag({ tieBreak: 0 })),
    c({ 'flags.The2ndChumming3e.tieBreak': 1 }), c({ 'flags.The2ndChumming3e': { tieBreak: 1 } })], [true, true, true, true, true]);
  t.eq('the movement memory, the display echo, the ledger, a defeat and another module do not', [c(flag({ moveAsked: { round: 2 } })), c(flag({ currentInitiative: 9, passNumber: 1 })),
    c({ 'flags.The2ndChumming3e.ledger': {} }), c({ defeated: true }), c({ flags: { other: { tieBreak: 1 } } }), c(undefined)], [false, false, false, false, false, false]);
  t.is('a plain flag loses the stamp', CombatantOrder.dropsStamp([flag({ moveAsked: {} })], undefined), true);
  t.is('…one re-sorting update in the batch keeps it', CombatantOrder.dropsStamp([flag({ moveAsked: {} }), { initiative: 4 }], undefined), false);
  t.is('…and so does a turn the caller set on purpose', CombatantOrder.dropsStamp([flag({ moveAsked: {} })], 0), false);

  // The document, on a stand-in for core's: core sets the stamp, ours takes it off again.
  const core = globalThis.Combatant;
  globalThis.Combatant = class { static async _preUpdateOperation(_d, op) { op.combatTurn ??= 1; op.turnEvents = false; } };
  try {
    const { SR3ECombatant } = await import('../scripts/documents/SR3ECombatant.js');
    const op = async (updates, extra = {}) => { const o = { updates, ...extra }; await SR3ECombatant._preUpdateOperation([], o, {}); return o.combatTurn; };
    t.eq('the operation sent: none for a flag, core\'s for a roll, the caller\'s own as given', [await op([flag({ moveAsked: {} })]), await op([{ initiative: 9 }]), await op([flag({})], { combatTurn: 0 })], [undefined, 1, 0]);
  } finally { globalThis.Combatant = core; }

  t.ok('Foundry uses it', /CONFIG\.Combatant\.documentClass = SR3ECombatant;/.test(read('scripts/sr3e.js')));
  const sort = read('scripts/documents/SR3ECombat.js').match(/_sortCombatants\(a, b\) \{[\s\S]*?\n  \}/)[0];
  t.eq('the keys are the ones the rows are sorted by (a new sort key belongs in CombatantOrder too)', [...new Set([...sort.matchAll(/a\.(?:flags\?\.The2ndChumming3e\?\.)?(\w+)/g)].map(m => m[1]))], ['initiative', 'tieBreak', 'id']);
}
