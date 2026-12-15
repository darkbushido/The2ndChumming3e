/**
 * A spell cast at a vehicle · SR3 p.150 (TODO 238, 386, 406, 407). Pure.
 *
 * Only physical spells affect a vehicle; mana spells do nothing to it. The cast TN is the Object Resistance
 * 8 + Body + half Armor (round down). An elemental manipulation is a Ranged Attack instead — its own base TN 4,
 * no Body or Armor added (the maintainer, 2026-12-14) — and is a normal weapon against the vehicle: Power halved,
 * Damage Level down one, full Armor, and the vehicle's Damage Resistance Test (the maintainer's ruling on p.149).
 * Fling and Clout (ranged attacks, p.197) take the same path (TODO 416); a vehicle's one track takes Clout's Stun as Physical.
 *
 * A combat spell has no Damage Resistance Test: the damage is staged from the successes left after Spell Defense,
 * whose dice serve as that test, and it has no effect when the Armor Rating equals or exceeds its Force.
 * Warned, never refused — the damage is still offered.
 */
import { Rocket } from './rocket.mjs';

const whole = n => Math.max(0, Math.floor(Number(n) || 0));

export const VehicleSpell = {
  /** The Object Resistance a vehicle starts from. */
  OBJECT_RESISTANCE: 8,

  /** 8 + Body + ½ Armor, round down (p.150). */
  castTN({ body, armor } = {}) {
    return VehicleSpell.OBJECT_RESISTANCE + whole(body) + Math.floor(whole(armor) / 2);
  },

  /** Can this spell affect a vehicle at all? Mana spells cannot. */
  affects(spellType) {
    return !/mana/i.test(String(spellType ?? ''));
  },

  /** Does this hit take the damage path? Combat spells only; elemental ones are ranged attacks already. */
  damages({ targetType, isCombatSpell }) {
    return targetType === 'vehicle' && !!isCombatSpell;
  },

  warnings({ spellType, force, armor }) {
    const out = [];
    if (!VehicleSpell.affects(spellType)) out.push('mana spells do not affect vehicles (SR3 p.150)');
    const a = Number(armor) || 0;
    if (a >= (Number(force) || 0)) out.push(`Armor ${a} is at least Force ${force}: no effect (SR3 p.150)`);
    return out;
  },

  /**
   * An elemental spell's code against a vehicle — the blast's vehicle path (`Rocket.targetCode`), so Power is
   * halved and the Level drops one; a Light spell is left with no effect. `toVehicle` is `SR3EItem.vehicleTargetDamage`.
   * @returns {{damage: {power:number, level:string}, noEffect: boolean}}
   */
  elementalHit(damageBase, toVehicle) {
    const { power, level, noEffect } = Rocket.targetCode(damageBase, { isVehicle: true, warhead: '' }, toVehicle);
    // A vehicle has one damage track (p.150): Clout's Stun lands as Physical (the maintainer, 2026-12-15, TODO 416).
    return { damage: { ...damageBase, power, level, isStun: false }, noEffect: !!noEffect };
  },

  /**
   * Does this spell take the elemental path against a vehicle? An elemental manipulation, and Fling and Clout —
   * ranged attacks (p.197) the maintainer put on the same path (TODO 416). A combat spell has its own (`damages`).
   */
  takesWeaponPath({ isElemental, isFling, isClout, targetType }) {
    return targetType === 'vehicle' && !!(isElemental || isFling || isClout);
  },

  /** Impact armour is halved against an elemental spell (p.196) — but a vehicle keeps its full Armor (p.150). */
  halvesImpact(targetType) {
    return targetType !== 'vehicle';
  },

  /**
   * Who is aboard, for an area spell that reaches a vehicle (p.150: "as well as its passengers and cargo").
   * The driver of a drone, or of a vehicle subscribed to a deck, is elsewhere.
   */
  occupants(system) {
    const remote = system?.vehicleType === 'drone' || system?.network?.subscribed === true;
    const refs = [remote ? '' : system?.driverActorId, ...(system?.passengerActorIds ?? [])];
    return [...new Set(refs.map(r => String(r ?? '').trim()).filter(Boolean))];
  },

  /**
   * An area spell's targets (p.150). `caught` are the actors in the area, vehicles included. A mana spell drops the
   * vehicles (and reaches nobody through them); a physical one adds everyone aboard. `refOf` / `find` are
   * `actorRef` / `actorFrom`.
   * @returns {{targets: object[], unaffected: object[], aboard: object[]}}
   */
  areaTargets(caught, { spellType, refOf, find }) {
    const vehicles = caught.filter(a => a.type === 'vehicle');
    if (!VehicleSpell.affects(spellType)) {
      return { targets: caught.filter(a => a.type !== 'vehicle'), unaffected: vehicles, aboard: [] };
    }
    const seen = new Set(caught.map(refOf));
    const aboard = [];
    for (const v of vehicles) {
      for (const ref of VehicleSpell.occupants(v.system)) {
        const a = find(ref);
        if (!a || seen.has(refOf(a))) continue;
        seen.add(refOf(a));
        aboard.push(a);
      }
    }
    return { targets: [...caught, ...aboard], unaffected: [], aboard };
  },

  /** The cast card's lines for an area spell that met a vehicle. */
  areaNotes({ targets = [], unaffected = [], aboard = [] }) {
    const names = list => list.map(a => a.name).join(', ');
    const out = [];
    if (unaffected.length) out.push(`${names(unaffected)}: mana spells do not affect vehicles (SR3 p.150)`);
    if (targets.some(a => a.type === 'vehicle')) {
      out.push(`A vehicle in the area takes the spell, with its passengers and cargo (SR3 p.150)${
        aboard.length ? ` — aboard: ${names(aboard)}` : ''}. Cargo, and any cover the vehicle gives those inside, are the GM's.`);
    }
    return out;
  },
};
