/**
 * The two fighters the melee specs play: an unarmed attacker (Player2) and a Katana defender (Player3), built
 * for each test so no world actor is needed. Both have the skill their weapon calls for, so no defaulting prompt
 * appears and the dialog sequence is fixed.
 */
import { createTestActor, sweepTestActors, deleteActors } from './foundry.mjs';

export const ATTACKER = '__TEST Melee Attacker';   // Player2
export const DEFENDER = '__TEST Melee Defender';   // Player3

const attrs = {
  attributes: {
    body: { base: 5 }, quickness: { base: 4 }, strength: { base: 4 },
    charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 5 },
  },
};

const skill = (name, linkedAttribute) => ({ name, type: 'skill', system: { rating: 4, linkedAttribute } });

/** Sweep, then create both with adjacent tokens. Returns their ids for `deleteActors`. */
export async function createFighters(gmPage) {
  await sweepTestActors(gmPage);
  const atk = await createTestActor(gmPage, { name: ATTACKER, ownerUserName: 'Player2', system: attrs,
    items: [skill('Unarmed Combat', 'strength')], x: 1500, y: 2700 });
  const def = await createTestActor(gmPage, { name: DEFENDER, ownerUserName: 'Player3', system: attrs,
    items: [skill('Edged Weapons', 'strength'),
      { name: 'Katana', type: 'melee', system: { damage: '(STR+3)M', category: 'EDG', reach: 1, ready: true } }],
    x: 1600, y: 2700 });
  return [atk.id, def.id];
}

export async function removeFighters(gmPage, ids) {
  await deleteActors(gmPage, ids);
  await sweepTestActors(gmPage);
}
