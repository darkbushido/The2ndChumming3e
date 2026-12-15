/**
 * TODO 417: a spell at someone inside a vehicle (SR3 pp.149-150) — line of sight, Partial Cover, a jacked-in rigger,
 * and the cover an area spell's targets get, stated and never applied.
 */
import { readFileSync } from 'node:fs';
import { VehicleSpell } from '../scripts/data/vehicle-spell.mjs';

export const name = 'spell-in-vehicle';

const src = f => readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');

export async function run(t) {
  const eq = (label, got, want) => t.ok(label, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}`);

  // ── who is aboard ──
  const car = { name: 'Americar', system: { driverActorId: 'drv', passengerActorIds: ['pax'], controlMode: 'manual' } };
  const rig = { name: 'Van', system: { driverActorId: 'rig', passengerActorIds: [], controlMode: 'vcr' } };
  const drone = { name: 'Drone', system: { vehicleType: 'drone', driverActorId: 'rig2', controlMode: 'vcr', passengerActorIds: ['x'] } };
  t.ok('a passenger finds the car', VehicleSpell.vehicleOf([drone, car], ['pax']) === car);
  t.ok('either of two refs will do', VehicleSpell.vehicleOf([car], ['Actor.nope', 'drv']) === car);
  t.ok('nobody aboard, no vehicle', VehicleSpell.vehicleOf([car], ['zzz']) === null && VehicleSpell.vehicleOf([], ['pax']) === null);
  t.ok('a drone\'s rigger is not aboard it', VehicleSpell.vehicleOf([drone], ['rig2']) === null);
  t.ok('a VCR driver is a jacked-in rigger', VehicleSpell.jackedIn(rig.system) && VehicleSpell.isJackedRigger(rig.system, ['rig']));
  t.ok('a driver at the wheel is not jacked in', !VehicleSpell.jackedIn(car.system) && !VehicleSpell.isJackedRigger(car.system, ['drv']));
  t.ok('a passenger is not the jacked-in rigger', !VehicleSpell.isJackedRigger(rig.system, ['pax']));
  t.ok('a drone\'s controller is never aboard, jacked or not', !VehicleSpell.jackedIn(drone.system));

  // ── line of sight (p.150) ──
  t.ok('a spell needs sight', VehicleSpell.needsSight({ isElemental: false }));
  t.ok('an elemental manipulation does not', !VehicleSpell.needsSight({ isElemental: true }));
  eq('a clear sight line changes nothing', VehicleSpell.sightOutcome('clear'), { tnMod: 0, note: '', warn: '' });
  const part = VehicleSpell.sightOutcome('partial', { targetName: 'Pax' });
  t.ok('a limited sight line is +4 Partial Cover', part.tnMod === 4 && /Partial Cover \+4/.test(part.note) && /p\.150/.test(part.note));
  const none = VehicleSpell.sightOutcome('none', { targetName: 'Pax' });
  t.ok('no sight line warns and never refuses (no TN change)', none.tnMod === 0 && /direct line of sight/.test(none.warn));
  const manaRigger = VehicleSpell.sightOutcome('none', { targetName: 'Rig', jacked: true, spellType: 'Mana' });
  t.ok('a mana spell at an unseen jacked-in rigger says it has no effect', /mana spell has no effect on a jacked-in rigger/.test(manaRigger.warn));
  t.ok('a physical spell at an unseen rigger does not claim that', !/mana spell has no effect/.test(VehicleSpell.sightOutcome('none', { jacked: true, spellType: 'Physical' }).warn));
  t.ok('the question names the rigger and the p.150 mana rule only for mana', /jacked in/.test(VehicleSpell.sightQuestion({ targetName: 'R', vehicleName: 'V', jacked: true, spellType: 'Mana' }))
    && /no effect on a jacked-in rigger/.test(VehicleSpell.sightQuestion({ targetName: 'R', vehicleName: 'V', jacked: true, spellType: 'Mana' }))
    && !/no effect on a jacked-in rigger/.test(VehicleSpell.sightQuestion({ targetName: 'R', vehicleName: 'V', jacked: true, spellType: 'Physical' })));

  // ── cover for an area spell's targets (p.149) ──
  eq('cover is the higher of Body and Armor', [VehicleSpell.cover({ body: 3, armor: 2 }), VehicleSpell.cover({ body: 2, armor: 6 })], [3, 6]);
  eq('a bare vehicle gives none', VehicleSpell.cover({}), 0);
  const note = VehicleSpell.coverNote({ name: 'Americar', body: 3, armor: 2 });
  t.ok('the note states the cover, the unchanged Level, the half Combat Pool and p.149', /Body 3, Armor 2/.test(note) && /— 3 —/.test(note) && /Level unchanged/.test(note.replace(/\s+/g, ' ')) && /half their Combat Pool/.test(note) && /p\.149/.test(note));
  t.ok('…and says nothing is applied', /nothing is applied/.test(note));
  t.ok('a rigger adds the +3 and no dodge', /\+3 to Damage Resistance/.test(VehicleSpell.coverNote({ body: 1, armor: 1, jacked: true })) && !/\+3 to Damage/.test(note));

  const guy = { name: 'Guy', type: 'character' };
  const van = { name: 'Americar', type: 'vehicle', system: car.system };
  const area = VehicleSpell.areaTargets([guy, van], { spellType: 'Physical', refOf: a => a.name, find: ref => ({ name: ref, type: 'character' }) });
  const withCover = VehicleSpell.areaNotes(area, { statsOf: () => ({ body: 3, armor: 2 }) });
  t.ok('an area spell that reaches people aboard states the cover', withCover.some(n => /Aboard Americar \(Body 3, Armor 2\)/.test(n)));
  t.ok('without stats the old lines stand', VehicleSpell.areaNotes(area).length === 1);
  const empty = VehicleSpell.areaTargets([{ name: 'Empty', type: 'vehicle', system: {} }], { spellType: 'Physical', refOf: a => a.name, find: () => null });
  t.ok('an empty vehicle states no cover', VehicleSpell.areaNotes(empty, { statsOf: () => ({ body: 3, armor: 2 }) }).every(n => !/Aboard/.test(n)));

  // ── wiring ──
  const item = src('documents/SR3EItem.js');
  t.ok('a single-target cast asks about sight', /_askVehicleSight\(actor, targetActor, \{ spellType, isElemental \}\)/.test(item));
  t.ok('Partial Cover raises the cast TN and every target\'s', /occupantSight\?\.tnMod/.test(item) && /partial cover through the windows/.test(item));
  t.ok('an area spell\'s cover note rides into the GM\'s window and the card, applied to nothing', /areaNotes\.join\(' '\)/.test(item) && /statsOf: v =>/.test(item));
  t.ok('the dialog warns and never refuses', /VehicleSpell\.sightOutcome\(choice/.test(item));
}
