/**
 * Drones from a deck — scripts/data/drone-network.mjs, TODO 231. Every figure read in the SR3 core PDF.
 *   Subscriber list 2 × deck, control = deck, affiliate Simple, no acting the turn it joins — SR3 p.156
 *   Flux Range Table, Situational Range Modifiers, round down to the nearest half — SR3 p.137
 *   RC deck Flux 2 — p.136 · Passive = Pilot, Active = Sensor — p.136 · Difficulty Number Table — p.92
 *   Remote Control ECCM prices — p.306
 */
import { readFileSync } from 'node:fs';
import { DroneNetwork, DECK_ACTIONS, DIFFICULTY, RC_DECK_FLUX } from '../scripts/data/drone-network.mjs';
import { ACTIONS } from '../scripts/data/action-economy.mjs';
import { MOD_RATING_TABLE } from '../scripts/data/mod-rating-table.mjs';

export const name = 'drone-network';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  // p.156: Josie's Rating 4 deck lists 8 and controls 4.
  t.is('deck 4 lists 8 (2 × rating)', DroneNetwork.subscriberCap(4), 8);
  t.is('deck 4 controls 4', DroneNetwork.controlCap(4), 4);
  t.is('Josie: 6 listed, 4 affiliated → no warning', DroneNetwork.networkWarnings({ deckRating: 4, subscribed: 6, affiliated: 4 }).length, 0);
  t.is('9 listed on deck 4 warns', DroneNetwork.networkWarnings({ deckRating: 4, subscribed: 9, affiliated: 4 }).length, 1);
  t.is('5 affiliated on deck 4 warns', DroneNetwork.networkWarnings({ deckRating: 4, subscribed: 8, affiliated: 5 }).length, 1);
  t.is('no deck, drones listed → warns', DroneNetwork.networkWarnings({ deckRating: 0, subscribed: 1 }).length, 1);

  t.is('unaffiliated drone from a deck is flagged', !!DroneNetwork.actWarning({ fromDeck: true, affiliated: false }), true);
  t.is('affiliated this turn is flagged', /this Combat Turn/.test(DroneNetwork.actWarning({ fromDeck: true, affiliated: true, affiliatedAt: 'c|2', now: 'c|2' })), true);
  t.is('affiliated last turn acts freely', DroneNetwork.actWarning({ fromDeck: true, affiliated: true, affiliatedAt: 'c|1', now: 'c|2' }), '');
  t.is('outside combat no "this turn"', DroneNetwork.actWarning({ fromDeck: true, affiliated: true, affiliatedAt: '', now: '' }), '');
  t.is('autonomous drone is never flagged', DroneNetwork.actWarning({ fromDeck: false }), '');

  // p.137: the Flux Range Table.
  t.is('RC deck Flux is 2 (p.136)', RC_DECK_FLUX, 2);
  t.is('Flux 0 → 250 m', DroneNetwork.rangeMeters(0), 250);
  t.is('Flux 2 → 2 km', DroneNetwork.rangeMeters(2), 2000);
  t.is('Flux 5 → 9 km', DroneNetwork.rangeMeters(5), 9000);
  t.is('Flux 9 → 25 km', DroneNetwork.rangeMeters(9), 25000);
  t.is('Flux 10 → (2×10)+10 = 30 km', DroneNetwork.rangeMeters(10), 30000);
  t.is('Flux 12 → 34 km', DroneNetwork.rangeMeters(12), 34000);
  t.is('Flux 6.5 reads the 6 row, 12 km', DroneNetwork.rangeMeters(6.5), 12000);
  // p.137-138 example: Josie, Flux 6, roof +4, encryption −0.5, ECCM 3 −1.5 → 8 → 20 km.
  const josie = DroneNetwork.effectiveFlux(6, { elevation: true, encryption: true }, 3);
  t.is('Josie\'s effective Flux 8 (p.137-138)', josie, 8);
  t.is('…20 km', DroneNetwork.rangeMeters(josie), 20000);
  t.is('rounds DOWN to the nearest half: 2 − 0.5 − 0.5 (ECCM 1) = 1', DroneNetwork.effectiveFlux(2, { encryption: true }, 1), 1);
  t.is('2 − 0.5 (encryption) = 1.5, kept as a half', DroneNetwork.effectiveFlux(2, { encryption: true }), 1.5);
  t.is('ECCM 3 alone on 2: 0.5', DroneNetwork.effectiveFlux(2, {}, 3), 0.5);
  t.is('never below 0', DroneNetwork.effectiveFlux(2, { storm: true, urban: true }), 0);
  t.is('humid air is not used with a storm (p.137 key)', DroneNetwork.effectiveFlux(5, { storm: true, humid: true }), 3);
  t.is('urban −1', DroneNetwork.effectiveFlux(2, { urban: true }), 1);

  // p.92
  t.is('Difficulty Number Table has 8 rows', DIFFICULTY.length, 8);
  t.is('Simple 2', DroneNetwork.difficultyTN('simple'), 2);
  t.is('Challenging 5', DroneNetwork.difficultyTN('challenging'), 5);
  t.is('Strenuous 8', DroneNetwork.difficultyTN('strenuous'), 8);
  t.is('Nearly Impossible starts at 10', DroneNetwork.difficultyTN('impossible'), 10);
  t.is('unknown → Average 4', DroneNetwork.difficultyTN('x'), 4);

  // p.136
  t.is('Passive Sensor Test rolls Pilot', DroneNetwork.sensorDice('passive', { pilot: 2, sensor: 4 }), 2);
  t.is('Active Sensor Test rolls Sensor', DroneNetwork.sensorDice('active', { pilot: 2, sensor: 4 }), 4);

  // p.306
  t.is('drones are adapted by default', DroneNetwork.isAdapted({ vehicleType: 'drone' }), true);
  t.is('a car is not', DroneNetwork.isAdapted({ vehicleType: 'car' }), false);
  t.is('the GM\'s tick wins', DroneNetwork.isAdapted({ vehicleType: 'car', riggerAdapted: true }), true);
  t.is('ECCM 2: 15,000¥', DroneNetwork.eccmGear(2).cost, 15000);
  t.is('ECCM 4: 60,000¥, 6P-V', `${DroneNetwork.eccmGear(4).cost} ${DroneNetwork.eccmGear(4).legality}`, '60000 6P-V');
  t.is('ECCM 7: 245,000¥', DroneNetwork.eccmGear(7).cost, 245000);
  t.is('ECCM 10: 500,000¥', DroneNetwork.eccmGear(10).cost, 500000);
  t.is('ECCM 11: none', DroneNetwork.eccmGear(11), null);
  const tbl = MOD_RATING_TABLE['gear|Remote Control ECCM'] ?? {};
  for (let r = 1; r <= 10; r++)
    t.is(`the pack's ECCM ${r} costs what p.306 prints`, tbl[r]?.cost, DroneNetwork.eccmGear(r).cost);

  // p.156-157 action costs, and every one reaches a real ledger action of the same cost.
  t.is('affiliate is Simple', DECK_ACTIONS.affiliate.cost, 'simple');
  t.is('command is Complex', DECK_ACTIONS.command.cost, 'complex');
  t.is('status report is Free', DECK_ACTIONS.status.cost, 'free');
  t.is('jump in is Simple', DECK_ACTIONS.jump.cost, 'simple');
  for (const [k, a] of Object.entries(DECK_ACTIONS))
    t.is(`${k} charges a ledger action of cost ${a.cost}`, ACTIONS[a.ledger]?.cost, a.cost);

  // Source-level: the panel is on the sheet, the weapon roll warns, the dialogs wire through render.
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('the Vehicles tab draws the network panel', sheet.includes('SR3EDroneNetwork.panel(actor)'));
  t.ok('the sheet registers droneNet', /droneNet:\s+SR3EDroneNetwork\.onAction/.test(sheet));
  t.ok('vehicle weapons warn off-network', read('scripts/documents/SR3EItem.js').includes('SR3EDroneNetwork?.warnIfOffNetwork(actor, this)'));
  const net = read('scripts/SR3EDroneNetwork.js');
  t.ok('no global renderDialogV2 hook', !net.includes("Hooks.on('renderDialogV2'"));
  t.ok('dialogs wire through render', (net.match(/render: \(_event, dialog\)/g) ?? []).length >= 2);
  t.ok('the vehicle sheet has the Rigger Adapted tick', read('scripts/sheets/SR3EVehicleSheet.js').includes('name="system.riggerAdapted"'));
}
