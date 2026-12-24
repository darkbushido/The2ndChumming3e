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
   * `actorRef` / `actorFrom`. A crew list names a goon's sidebar actor; its token in the area is that same goon, caught once.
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
        if (!a || seen.has(refOf(a)) || (a.id && refOf(a) === a.id && caught.some(c => c.id === a.id))) continue;
        seen.add(refOf(a));
        aboard.push(a);
      }
    }
    return { targets: [...caught, ...aboard], unaffected: [], aboard };
  },

  /**
   * The cast card's lines for an area spell that met a vehicle. `statsOf(vehicle)` gives `{ body, armor }` so each
   * vehicle with someone aboard also states the cover it gives them (`coverNote`) — a note, never applied (TODO 417).
   */
  areaNotes({ targets = [], unaffected = [], aboard = [] }, { statsOf = null } = {}) {
    const names = list => list.map(a => a.name).join(', ');
    const out = [];
    if (unaffected.length) out.push(`${names(unaffected)}: mana spells do not affect vehicles (SR3 p.150)`);
    if (targets.some(a => a.type === 'vehicle')) {
      out.push(`A vehicle in the area takes the spell, with its passengers and cargo (SR3 p.150)${
        aboard.length ? ` — aboard: ${names(aboard)}` : ''}. Cargo, and any cover the vehicle gives those inside, are the GM's.`);
      if (statsOf) {
        for (const v of targets.filter(a => a.type === 'vehicle')) {
          const crew = VehicleSpell.occupants(v.system);
          if (!crew.length) continue;
          out.push(VehicleSpell.coverNote({ name: v.name, ...statsOf(v), jacked: VehicleSpell.jackedIn(v.system) }));
        }
      }
    }
    return out;
  },

  // ── Spells against characters inside a vehicle · SR3 pp.149-150 (TODO 417) ──────────────────────────────

  /** A limited sight line through blown-out windows is Partial Cover: +4 to the Sorcery Test (p.150). */
  PARTIAL_COVER: 4,

  /** The vehicle among `vehicles` (each `{ system }`) with one of `refs` (ids or actor refs) aboard, or null. */
  vehicleOf(vehicles, refs) {
    const want = new Set([].concat(refs ?? []).map(r => String(r ?? '').trim()).filter(Boolean));
    return (vehicles ?? []).find(v => VehicleSpell.occupants(v.system).some(o => want.has(o))) ?? null;
  },

  /** A rigger jacked in to the vehicle with a VCR (a drone's or a deck's driver is elsewhere, so not aboard). */
  jackedIn(system) {
    const remote = system?.vehicleType === 'drone' || system?.network?.subscribed === true;
    return !remote && system?.controlMode === 'vcr' && !!String(system?.driverActorId ?? '').trim();
  },

  /** Is the person among `refs` the jacked-in rigger of this vehicle? */
  isJackedRigger(system, refs) {
    const driver = String(system?.driverActorId ?? '').trim();
    return VehicleSpell.jackedIn(system) && [].concat(refs ?? []).some(r => String(r ?? '').trim() === driver);
  },

  /**
   * Does a single-target cast at someone aboard need the caster's say-so on sight? Every spell but an element-based
   * manipulation needs a direct line of sight to its target (p.150).
   */
  needsSight({ isElemental } = {}) { return !isElemental; },

  /** The question put to the caster on a single-target cast at someone inside a vehicle. */
  sightQuestion({ targetName, vehicleName, jacked, spellType } = {}) {
    const mana = !VehicleSpell.affects(spellType);
    return `${targetName} is inside ${vehicleName}${jacked ? ' (a rigger jacked in)' : ''}. A spell needs a direct line of sight to its target `
      + `— merely knowing someone is inside is not enough (SR3 p.150)${jacked && mana ? '; a mana spell has no effect on a jacked-in rigger the caster cannot see (p.150)' : ''}.`;
  },

  /**
   * What the caster's answer does. `choice` is 'clear' (a direct sight line — an open vehicle, or windows blown out of a
   * car, truck or bus), 'partial' (a limited sight line — +4 Partial Cover on the Sorcery Test) or 'none' (the vehicle
   * hides them). 'none' warns and never refuses (the table's call).
   * @returns {{tnMod: number, note: string, warn: string}}
   */
  sightOutcome(choice, { targetName = 'The target', jacked = false, spellType = '' } = {}) {
    if (choice === 'partial') {
      return { tnMod: VehicleSpell.PARTIAL_COVER, warn: '',
        note: `${targetName} is seen through a limited sight line: Partial Cover +${VehicleSpell.PARTIAL_COVER} (SR3 p.150)` };
    }
    if (choice === 'none') {
      const manaRigger = jacked && !VehicleSpell.affects(spellType);
      return { tnMod: 0, note: '',
        warn: `${targetName} is hidden from the caster by the vehicle: the spell will not work without a direct line of sight (SR3 p.150)${
          manaRigger ? ' — and a mana spell has no effect on a jacked-in rigger the caster cannot see' : ''}. Cast anyway at the GM's call.` };
    }
    return { tnMod: 0, note: '', warn: '' };
  },

  /**
   * The cover a vehicle gives those aboard against an attack (p.149): the higher of Body and Armor comes off the Power,
   * the Damage Level is unchanged; nothing gets through when it exceeds the unmodified Power; passengers use half their
   * Combat Pool for Dodge and Damage Resistance; a jacked-in rigger takes +3 to Damage Resistance TNs and cannot Dodge.
   */
  cover({ body, armor } = {}) { return Math.max(whole(body), whole(armor)); },

  /** The note an area spell's card and the GM's window carry: stated, never applied. */
  coverNote({ name = 'The vehicle', body, armor, jacked = false } = {}) {
    const c = VehicleSpell.cover({ body, armor });
    return `Aboard ${name} (Body ${whole(body)}, Armor ${whole(armor)}): against a weapon, the higher of the two — ${c} — comes off the Power, the Level `
      + `unchanged, and no harm gets through when ${c} is greater than the unmodified Power; those inside use half their Combat Pool to dodge or resist${
        jacked ? '; a jacked-in rigger takes +3 to Damage Resistance TNs and cannot dodge' : ''} (SR3 p.149). Whether a spell gets the same is the GM's call — nothing is applied.`;
  },
};
