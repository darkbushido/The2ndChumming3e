/**
 * Gyro-stabilisation — which gyro a shooter has, and what a vehicle's gyros do to it · TODO 368. Pure: no Foundry.
 *
 * Shadowrun, Third Edition (printed pages; PDF page = printed + 2):
 *   - **SR3 p.113** — "the total recoil and movement modifiers are reduced by -1 for every point of gyro-stabilization the
 *     system provides"; it counters only recoil and movement, and is cumulative with recoil compensation.
 *   - **SR3 p.280** — the harness: neutralises recoil and movement modifiers up to its rating (standard 5, deluxe 6), +1
 *     impact and ballistic armour, +4 to the wearer's melee target numbers, half the Combat Pool. (The prices are the table on p.282.)
 *   - **Cannon Companion p.34** — the Max-Gyro, rating 7.
 *   - **Man & Machine pp.36-37** — the Cyberarm Gyromount: "works like a standard gyromount and provides 3 points of recoil
 *     reduction"; any weapon up to and including a light machine gun; only in a full cyberarm or an articulated arm; Concealability
 *     −1 unactivated, −6 activated. It is built into the arm, so the harness's costs (melee TN, Combat Pool, armour) do not come with it.
 *   - **R3 p.142** — vehicle gyroscopic stabilisers, for weapons in fixed mounts and turrets: every point reduces the combined recoil and
 *     movement modifiers (the movement half only for a vehicle that moves on mechanical legs); when the total active rating is
 *     greater than the vehicle's Body it takes +1 Handling for every point over; not compatible with gunnery recoil adjusters;
 *     most levels Body x 2. R3 p.129's Motorbike Gyro-Stabilization Gear is a different thing — it only lets a bike balance.
 *
 * ⚠ The maintainer's ruling (2026-09-15, SR3EActor.gyroOnRecoil): a gyro gives its FULL rating to recoil AND to movement. The
 * cyberarm follows it ("works like a standard gyromount"), although M&M words only the recoil half.
 *
 * Warn, never refuse; offer, never apply. Two gyros are not summed (a weapon is held by one mount); the higher counts, and it says so.
 */
import { VehicleWeaponRecoil } from './vehicle-weapon-recoil.mjs';

export const PAGES = {
  rule: 'SR3 p.113', harness: 'SR3 p.280', table: 'SR3 p.282', maxGyro: 'CC p.34',
  cyberarm: 'M&M pp.36-37', vehicle: 'R3 p.142', adjuster: 'R3 p.137', bike: 'R3 p.129',
};

/** The Cyberarm Gyromount's printed rating — "3 points of recoil reduction" (M&M p.36). */
export const CYBERARM_RATING = 3;
/** A harness with no stored rating is the standard one (SR3 p.280). */
export const STANDARD_HARNESS = 5;

/** Weapon categories larger than a light machine gun (M&M p.36: "up to and including a light machine gun"). */
const HEAVIER_THAN_LMG = ['MMG', 'HMG', 'MinG', 'ACan', 'MisLn'];

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const norm = v => String(v ?? '').trim();

export const Gyro = {
  PAGES, CYBERARM_RATING, STANDARD_HARNESS,

  /** The Cyberarm Gyromount, by name (the pack's is "Cyberarm Gyromount (Cyberlimb)"). */
  isCyberarm(item) {
    return item?.type === 'cyberware' && /cyberarm\s*gyro-?\s*mount/i.test(norm(item?.name));
  },

  /** A gyromount's rating: the one it stores, else the printed 3. */
  cyberarmRating(item) {
    return num(item?.system?.rating) > 0 ? num(item.system.rating) : CYBERARM_RATING;
  },

  /** A harness's rating: the one it stores (deluxe 6, Max-Gyro 7), else a standard 5. `rated` is the caller's `itemRating`. */
  harnessRating(item, rated = num(item?.system?.rating)) {
    return Math.max(0, num(rated) || STANDARD_HARNESS);
  },

  /** Is this weapon bigger than the cyberarm can hold (anything above a light machine gun)? */
  tooHeavyForCyberarm(weapon) {
    return HEAVIER_THAN_LMG.includes(norm(weapon?.system?.category));
  },

  /**
   * The gyro a shooter fires with, and why.
   * @param {{ harness?: object|null, harnessRating?: number, cyberarms?: object[], weapon?: object|null }} p
   *   `harness` the worn harness item (or null); `cyberarms` the gyromounts that reach the actor — installed, not in Storage; each may
   *   carry `builtIn`/`hostName` (a flattened implant). `weapon` the firearm being fired (null: no size check).
   * @returns {{ rating: number, source: 'harness'|'cyberarm'|null, name: string, sources: object[], warnings: string[] }}
   */
  pick({ harness = null, harnessRating = 0, cyberarms = [], weapon = null } = {}) {
    const sources = [];
    const warnings = [];
    if (harness) sources.push({ kind: 'harness', name: harness.name ?? 'Gyro harness', rating: Math.max(0, num(harnessRating) || STANDARD_HARNESS) });
    for (const c of cyberarms ?? []) {
      const name = c?.name ?? 'Cyberarm Gyromount';
      if (!c?.builtIn) {
        warnings.push(`${name} works only while it is installed in a cyberarm — not counted (${PAGES.cyberarm}).`);
        continue;
      }
      if (weapon && Gyro.tooHeavyForCyberarm(weapon)) {
        warnings.push(`${name} holds a weapon up to a light machine gun — not counted for the ${weapon.name ?? 'weapon'} (${PAGES.cyberarm}).`);
        continue;
      }
      if (c.hostName && !/arm/i.test(norm(c.hostName))) {
        warnings.push(`${name} is built into ${c.hostName}; it is made for a full cyberarm or an articulated arm — counted as installed (${PAGES.cyberarm}).`);
      }
      sources.push({ kind: 'cyberarm', name, rating: Gyro.cyberarmRating(c) });
    }
    const best = sources.reduce((b, s) => (!b || s.rating > b.rating ? s : b), null);
    if (sources.length > 1) {
      warnings.push(`${sources.map(s => `${s.name} ${s.rating}`).join(' and ')}: a weapon is held by one mount, so the higher counts (${best.rating}) — not added together.`);
    }
    return { rating: best?.rating ?? 0, source: best?.kind ?? null, name: best?.name ?? '', sources, warnings };
  },

  /* ── Vehicle gyro-stabilisation · R3 p.142 ─────────────────────────────────────────── */

  /** The gyro-stabilisation fitted to a vehicle (not the bike's balancing gear) — the same reader the recoil figure uses. */
  vehicleRating(items) {
    return VehicleWeaponRecoil.gyroRating(items);
  },

  /** +1 Handling for every point of total gyro rating above the vehicle's Body (R3 p.142). Never below 0. */
  handlingPenalty(total, body) {
    return Math.max(0, num(total) - Math.max(0, num(body)));
  },

  /** The most levels a vehicle may carry — Body x 2 (R3 p.142). 0 when the Body is not known. */
  maxLevel(body) {
    return Math.max(0, num(body)) * 2;
  },

  /**
   * Everything the vehicle's gyros do: `{ rating, penalty, penaltyNote, max, over, warnings, notes }`. `adjuster` is the vehicle's Gunnery Recoil
   * Adjuster level. Stated and applied to Handling by `VehicleMods`; the recoil half is read at the weapon.
   */
  vehicle({ rating = 0, body = 0, adjuster = 0 } = {}) {
    const r = num(rating);
    const penalty = Gyro.handlingPenalty(r, body);
    const max = Gyro.maxLevel(body);
    const warnings = [];
    const notes = [];
    if (r > 0) {
      if (max > 0 && r > max) warnings.push(`Gyro-stabilization ${r} — the most is Body x 2 = ${max} (${PAGES.vehicle}).`);
      if (num(adjuster) > 0) warnings.push(`Vehicle gyro-stabilization is not compatible with a gunnery recoil adjuster (${PAGES.vehicle}, ${PAGES.adjuster}).`);
      notes.push(`Gyro-stabilization works only for weapons in fixed mounts and turrets, and takes ${r} off recoil; a vehicle that moves on mechanical legs gets it off movement modifiers too (${PAGES.vehicle}).`);
    }
    const penaltyNote = penalty > 0 ? `Gyro-stabilization ${r} is ${penalty} over the vehicle's Body ${num(body)}: +${penalty} Handling (${PAGES.vehicle}).` : '';
    return { rating: r, penalty, max, over: max > 0 && r > max, warnings, notes, penaltyNote };
  },
};
