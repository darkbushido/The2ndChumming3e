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
 *
 * TODO 365 — the Cannon Companion and SOTA 2064 launchers that name their own projectile (CC p.28, SotA2064 p.34):
 * a round with `specialFor` fits only those launchers, a launcher on `SPECIALIZED` takes only such rounds
 * (a generic one — the IWS, the Lasher, the Spike — takes the core six), `scatterBonus` is the "+2" of 2D6 + 2,
 * `targetMod` the Vogeljager's +4 against the ground, and `designator` a Ballista Mk III that must be directed.
 */
import { AmmoStock } from './ammo-stock.mjs';
import { Blast } from './blast.mjs';

/** A launcher's name, for comparing — no case or stray spaces. */
const key = name => String(name ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

export const Rocket = {
  LAUNCHER_CLASS: 'MisLn',
  /** CC p.28: specialized launchers "are compatible only with a specific rocket or missile type" — by shipped name. */
  SPECIALIZED: ['Arbelast II MAW', 'Ballista Mis. Launcher', 'Great Dragon ATGM', 'M79B1 LAW', 'Vogeljager Man Portable', 'Briefcase Rocket'],
  /** CC p.28, p.27: a single-shot disposable launcher — "useless except as an unwieldly club" once fired. */
  DISPOSABLE: ['M79B1 LAW', 'Spike', 'Briefcase Rocket'],
  /** SotA2064 p.34: the Briefcase Rocket's ranges are "half normal". */
  RANGE_SCALE: { 'briefcase rocket': 0.5 },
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

  /** A vehicle's Signature — its `sig` attribute, with its mods; it was read from a field no vehicle has, so always 0 (found live 2026-12-25). */
  signatureOf(vehicleSystem) {
    const sig = vehicleSystem?.attributes?.sig;
    return Math.max(0, Number(sig?.value ?? sig?.base) || 0);
  },

  /** A missile fired at a vehicle rolls against its Signature, whatever the range; +2 in a city (p.120). */
  vehicleTN(signature, urban = false) {
    return Math.max(2, (Number(signature) || 0) + (urban ? 2 : 0));
  },

  /** The minimum range for this launcher, metres: the table's 20, halved with every other range for the Briefcase Rocket (SotA2064 p.34 "all ranges to half" — the maintainer, 2026-12-16). */
  minRange(launcherName = '') {
    return Math.floor(Rocket.MIN_RANGE * (Rocket.RANGE_SCALE[key(launcherName)] ?? 1));
  },

  tooClose(metres, launcherName = '') {
    return metres != null && Number.isFinite(Number(metres)) && Number(metres) < Rocket.minRange(launcherName);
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

  isSpecialized(launcherName) {
    return Rocket.SPECIALIZED.some(n => key(n) === key(launcherName));
  },

  /** The launchers a round names (`specialFor`: one or several names split by , ; or |). */
  roundLaunchers(ammoSystem) {
    return String(ammoSystem?.specialFor ?? '').split(/[,;|]/).map(n => n.trim()).filter(Boolean);
  },

  /**
   * Does this round go into the launcher called `launcherName`? · CC p.28. A round that names launchers fits those
   * alone; one that names none fits a generic launcher, never a specialized one. No launcher name: nothing to refuse.
   */
  fitsLauncher(ammoSystem, launcherName) {
    if (!key(launcherName)) return true;
    const named = Rocket.roundLaunchers(ammoSystem);
    if (named.length) return named.some(n => key(n) === key(launcherName));
    return !Rocket.isSpecialized(launcherName);
  },

  /** A one-shot launcher: by name, or by the "One use ONLY" printed in its accessories (CC p.27-28). */
  disposable(launcherName, system = null) {
    return Rocket.DISPOSABLE.some(n => key(n) === key(launcherName))
      || /\bone[ -]use\b/i.test(String(system?.accessories ?? ''));
  },

  /** Multiply a launcher's range bands (Briefcase Rocket: half, SotA2064 p.34). */
  rangeBands(bands, launcherName) {
    const f = Rocket.RANGE_SCALE[key(launcherName)] ?? 1;
    return bands.map(b => Math.floor(b * f));
  },

  /** Metres added to the 2D6 scatter — the "2D6 + 2" of the Arbelast II and the LAW (CC p.28). */
  scatterBonus(ammoSystem) {
    return Math.max(0, Math.floor(Number(ammoSystem?.scatterBonus) || 0));
  },

  /** The scatter before any success or Intelligence comes off: the dice, plus the round's bonus. */
  scatterDistance(rolls, bonus = 0) {
    return rolls.reduce((a, b) => a + b, 0) + Math.max(0, Number(bonus) || 0);
  },

  /** A round's own target-number modifier (the Vogeljager at a ground target: +4, CC p.28). */
  targetMod(ammoSystem) {
    return Math.floor(Number(ammoSystem?.targetMod) || 0);
  },

  /**
   * The launch exhaust behind the tube · CC p.28: *"Unless otherwise noted"* a launcher makes a blast zone 1 m wide
   * and 12 m long, 12M reduced by 1 per metre; the M79B1 LAW's is 1 m by 10 m, 10M — and the Briefcase Rocket is the LAW's
   * statistics (SotA2064 p.34).
   */
  exhaust(launcherName) {
    const law = key(launcherName) === 'm79b1 law' || key(launcherName) === 'briefcase rocket';
    return law ? { width: 1, length: 10, power: 10, level: 'M' } : { width: 1, length: 12, power: 12, level: 'M' };
  },

  /**
   * What the attack card says about the launcher and the round — the GM's to apply, nothing is enforced.
   * `launcher` is `{ name, system }`, `round` the loaded round's `system`.
   */
  fireNotes({ name, system = null } = {}, round = null) {
    const out = [];
    const x = Rocket.exhaust(name);
    out.push(`Launch exhaust (CC p.28): anyone in the ${x.width} m by ${x.length} m zone behind the launcher takes ${x.power}${x.level}, −1 Power per metre from it.`);
    if (round?.designator) out.push('This missile must be directed by a laser, microwave or radar designator (CC p.28).');
    if (Rocket.disposable(name, system)) out.push('A disposable launcher: spent once fired, useless except as a club (CC p.28).');
    return out;
  },
};
