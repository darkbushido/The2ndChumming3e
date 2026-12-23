import { CombatantOrder } from '../data/combatant-order.mjs';

/** A combatant whose updates do not move the turn unless they re-sort the tracker. Why: `data/combatant-order.mjs`. */
export class SR3ECombatant extends Combatant {
  /** @override */
  static async _preUpdateOperation(documents, operation, user) {
    const given = operation.combatTurn;
    const result = await super._preUpdateOperation(documents, operation, user);
    if (CombatantOrder.dropsStamp(operation.updates, given)) delete operation.combatTurn;
    return result;
  }
}
