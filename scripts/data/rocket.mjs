/**
 * Rockets and missiles · SR3 p.111, p.120, p.149, p.280-281 · TODO 233. **Pure.**
 *
 * Both fire from the same launcher (class `MisLn`) and are resolved like a grenade launcher (p.120), with
 * their own scatter: **2D6 m, less 1 m per success**, and for a missile less 1 m per point of Intelligence.
 * A missile's Intelligence is also extra dice on the Success Test while its targeting circuits are used.
 *
 * Each warhead is an `ammunition` item of that class: `damage` 16D, its own `blast`, `flechette` for
 * anti-personnel (the flechette rules, p.120), `ammoType: 'antiVehicle'` for anti-vehicle, and
 * `intelligence` for a missile (blank = an unguided rocket).
 */
import { AmmoStock } from './ammo-stock.mjs';
import { Blast } from './blast.mjs';

export const Rocket = {
  LAUNCHER_CLASS: 'MisLn',
  /** The Weapon Range Table's minimum range for a missile launcher, in metres (p.111). */
  MIN_RANGE: 20,

  isLauncher(system) {
    return AmmoStock.gunClass(system?.category) === Rocket.LAUNCHER_CLASS;
  },

  /** Only a round stated for the launcher class goes in one. */
  isRocket(ammoSystem) {
    return String(ammoSystem?.gunClass ?? '').trim() === Rocket.LAUNCHER_CLASS;
  },

  /** A missile's Intelligence — 0 for an unguided rocket, or no round. */
  intelligence(ammoSystem) {
    return Math.max(0, Math.floor(Number(ammoSystem?.intelligence) || 0));
  },

  /** 'av' | 'ap' | 'he' for a loaded rocket or missile, '' for no round. */
  warhead(ammoSystem) {
    if (!ammoSystem) return '';
    if (ammoSystem.ammoType === 'antiVehicle') return 'av';
    return ammoSystem.flechette === true ? 'ap' : 'he';
  },

  /** Metres the scatter roll is reduced by: per success, plus a missile's Intelligence (p.120). */
  scatterReduction(successes, perSuccess, intelligence = 0) {
    return Math.max(0, Number(successes) || 0) * perSuccess + Math.max(0, Number(intelligence) || 0);
  },

  /** A missile fired at a vehicle rolls against its Signature, whatever the range; +2 in a city (p.120). */
  vehicleTN(signature, urban = false) {
    return Math.max(2, (Number(signature) || 0) + (urban ? 2 : 0));
  },

  tooClose(metres) {
    return metres != null && Number.isFinite(Number(metres)) && Number(metres) < Rocket.MIN_RANGE;
  },

  /** The Barrier Rating this warhead meets: AV halves it, round down (p.120); AP doubles it (flechette, p.116). */
  barrierRating(rating, warhead) {
    const br = Math.max(0, Number(rating) || 0);
    if (warhead === 'av') return Math.floor(br / 2);
    if (warhead === 'ap') return br * 2;
    return br;
  },

  /**
   * One target's code in ANY blast — grenade, mini-grenade or rocket (TODO 364). A vehicle: anti-vehicle
   * keeps Power and Level (and its soak halves the armour); anything else is halved and drops a Level
   * (SR3 p.149-150) — `toVehicle` is that rule (`SR3EItem.vehicleTargetDamage`). A grenade has no
   * warhead (`''`). A person caught by an AV blast resists it as an ordinary explosion: its armour
   * piercing is a vehicle rule.
   * @returns {{power:number, level:string, ammoType:string|null, noEffect?:boolean}}
   */
  targetCode({ power, level }, { isVehicle, warhead, ammoType = null }, toVehicle) {
    if (!isVehicle) return { power, level, ammoType };
    if (warhead === 'av' || ammoType === 'antiVehicle') return { power, level, ammoType: 'antiVehicle' };
    const vd = toVehicle({ power, level }, { av: false });
    return { power: vd.damage.power, level: vd.damage.level, ammoType, noEffect: vd.noEffect };
  },

  /**
   * One target behind a wall that fell (SR3 p.119). ⚠ **The wall first, then the vehicle** — the maintainer,
   * 2026-12-14 (TODO 412): a vehicle resists (Power − Barrier Rating) ÷ 2, for grenades and rockets alike.
   * `power` and `level` are the blast's at that distance, BEFORE any vehicle reduction. `met` is the rating
   * this warhead meets.
   * @returns {{power:number, level:string, ammoType:string|null, noEffect?:boolean, met:number}}
   */
  behindWall({ power, level }, rating, target, toVehicle) {
    const met = Rocket.barrierRating(rating, target.warhead);
    return { met, ...Rocket.targetCode({ power: Blast.pastBarrier(power, met), level }, target, toVehicle) };
  },

  /** What the attack card says about this warhead — the GM's to apply. */
  notes(warhead, successes) {
    const out = ['Arrives on Combat Phase 1 of the last Initiative Pass of this Combat Turn (p.120).'];
    if (warhead === 'av' && !(successes > 0)) out.push('⚠ No successes: anti-vehicle projectiles do not explode if they miss (p.280) — the GM\'s call.');
    return out;
  },
};
