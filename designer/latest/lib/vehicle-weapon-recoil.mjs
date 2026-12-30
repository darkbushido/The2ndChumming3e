/**
 * Recoil for VEHICLE weapons, and the side-firing fixed mount · TODO 282, TODO 308. Pure: no Foundry.
 *
 * Shadowrun, Third Edition (printed pages; PDF page = printed + 2):
 *   - **p.151** (Vehicle Combat, gunnery): ordinary ranged-combat rules apply to vehicle weapons, and "vehicle weapon-mounts
 *     provide recoil compensation in addition to any compensation provided by accessories fitted to a weapon". Weapons on
 *     fixed mounts and turrets "reduce recoil by half (rounded down) before applying" that compensation, which cancels the
 *     double-uncompensated-recoil of heavy weapons (SR3 p.111).
 *   - **p.153** (Manual Gunnery Modifiers Table and key): semi-auto +1 for the second shot of a phase, burst +3 per burst,
 *     full-auto +1 per round, heavy weapons 2 x uncompensated recoil.
 *   - **p.307**: "Side-firing fixed mounts add their recoil to the vehicle's Handling Rating when fired; the driver must also
 *     make a Crash Test." The water cannon "suffers no recoil penalty" (and fires 10 shots an action).
 *
 * Rigger 3 Revised (printed pages):
 *   - **p.88** the vehicle laser: "laser weapons do not generate recoil".
 *   - **p.136** Fixed mounts: side-facing mounts "tend to interfere with a vehicle's handling. (Add the weapon's recoil to the
 *     vehicle's normal Handling rating when a side-facing mount is fired. The driver must make a Driving Test against the
 *     increased Handling rating or crash. Double the recoil modifiers for hovercraft; triple them for watercraft.)"
 *   - **p.137** Gunnery recoil adjusters: each level negates 1 point of recoil, fixed mounts and turrets only, and they are
 *     not compatible with vehicle gyro-stabilisation.
 *   - **p.142** Vehicle gyroscopic stabilisers: weapons in fixed mounts and turrets; every point reduces the combined recoil
 *     and movement modifiers; a total gyro rating above Body gives +1 Handling per point over.
 *
 * The weapon's own mount (halving, pintle RC 2, ring RC 6) is `vehicle-mounts.mjs`; this module adds what a VEHICLE weapon
 * fires with. Warn, never refuse; offer, never apply.
 */

export const PAGES = {
  mount: 'SR3 p.151', table: 'SR3 p.153', side: 'SR3 p.307, R3R p.136', laser: 'R3R p.88', water: 'SR3 p.307',
  adjuster: 'R3R p.137', gyro: 'R3R p.142',
};

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const norm = v => String(v ?? '').trim().toLowerCase();

/** Weapon types that are heavy weapons (SR3 p.111): machine guns and assault cannons — and so autocannon and larger guns. */
const HEAVY = /\b(lmg|mmg|hmg|ming|minigun|machine gun|autocannon|assault cannon|cannon|naval gun)\b/i;

export const VehicleWeaponRecoil = {
  PAGES,

  /** The fire modes a weapon lists, in book order: "SS/FA" -> ['SS','FA']. */
  modes(weapon) {
    const s = String(weapon?.system?.mode ?? '').toUpperCase();
    return ['SS', 'SA', 'BF', 'FA'].filter(m => new RegExp(`\\b${m}\\b`).test(s));
  },

  /**
   * What recoil does to this weapon: `{ recoils, heavy, modes, why }`. A laser (R3R p.88) and the water cannon (SR3 p.307)
   * have none; a weapon that only fires single shots has none to accumulate (SS adds nothing).
   */
  profile(weapon) {
    const type = norm(weapon?.system?.weaponType);
    const name = norm(weapon?.name);
    const modes = VehicleWeaponRecoil.modes(weapon);
    if (type === 'laser' || /\blaser\b/.test(name)) return { recoils: false, heavy: false, modes, why: `lasers do not generate recoil (${PAGES.laser})` };
    if (/water cannon/.test(type) || /water cannon/.test(name)) return { recoils: false, heavy: false, modes, why: `the water cannon suffers no recoil penalty (${PAGES.water})` };
    if (/tentacle/.test(type) || /tentacle/.test(name)) return { recoils: false, heavy: false, modes, why: 'a manipulator, not a gun' };
    const heavy = HEAVY.test(type) || HEAVY.test(name);
    const burst = modes.some(m => m !== 'SS');
    return { recoils: burst, heavy, modes, why: burst ? '' : 'single shots only — nothing to accumulate' };
  },

  /** A Gunnery Recoil Adjuster's level on the vehicle (R3R p.137): the mods' ratings added; one with no rating is level 1. */
  adjusterRating(items) {
    return [...(items ?? [])].filter(i => i?.type === 'vehiclemod' && /gunnery recoil adjuster/i.test(String(i.name ?? '')))
      .reduce((s, i) => s + (num(i.system?.rating) || 1), 0);
  },

  /** The vehicle gyro-stabilisation fitted (R3R p.142) — not the bike's own balancing gear. */
  gyroRating(items) {
    return [...(items ?? [])].filter(i => i?.type === 'vehiclemod' && /gyro.?stabili[sz]/i.test(String(i.name ?? '')) && !/bike|cycle/i.test(String(i.name ?? '')))
      .reduce((s, i) => s + num(i.system?.rating), 0);
  },

  /**
   * The recoil compensation a vehicle weapon fires with, itemised.
   * `mount` is `VehicleMounts.recoilFor(...)` ({ halve, rc }) or null. The adjuster and the gyro count only on a fixed mount
   * or turret (R3R pp.137, 142) — those are the mounts that halve. Both at once is warned (R3R p.137), counted as typed.
   * @returns {{ rc: number, parts: object[], warnings: string[] }}
   */
  compensation({ mount = null, adjuster = 0, gyro = 0, vehicleRc = 0 } = {}) {
    const parts = [];
    const warnings = [];
    const on = !!mount?.halve;
    if (num(mount?.rc) > 0) parts.push({ label: 'mount', amount: num(mount.rc), page: 'R3R pp.138-139' });
    if (num(vehicleRc) > 0) parts.push({ label: 'the vehicle', amount: num(vehicleRc), page: PAGES.mount });
    const adj = on ? Math.max(0, num(adjuster)) : 0;
    const gy = on ? Math.max(0, num(gyro)) : 0;
    if (adj) parts.push({ label: 'recoil adjuster', amount: adj, page: PAGES.adjuster });
    if (gy) parts.push({ label: 'gyro-stabilisation', amount: gy, page: PAGES.gyro });
    if (!on && (num(adjuster) > 0 || num(gyro) > 0)) warnings.push(`A recoil adjuster or gyro works only on a fixed mount or turret — not counted here (${PAGES.adjuster}, ${PAGES.gyro}).`);
    if (adj && gy) warnings.push(`A recoil adjuster is not compatible with gyro-stabilisation (${PAGES.adjuster}) — both are counted as entered.`);
    return { rc: parts.reduce((s, p) => s + p.amount, 0), parts, warnings };
  },

  /**
   * The TN penalty for one shot — the same figure `SR3EItem.recoilTN` gives a firearm (tests cross-check them). Compensation
   * comes off AFTER halving and BEFORE the heavy double (SR3 p.153). `halve` is the fixed mount / turret.
   */
  recoilTN({ mode, roundsBefore = 0, roundsThisShot = 0, comp = 0, heavy = false, halve = false } = {}) {
    const own = mode === 'BF' ? 3 : mode === 'FA' ? Math.max(0, num(roundsThisShot)) : 0;
    const raw = num(roundsBefore) + own;
    const mult = heavy && !halve ? 2 : 1;
    return Math.max(0, (halve ? Math.floor(raw / 2) : raw) - num(comp)) * mult;
  },

  /** Rounds this shot adds to the phase counter: SA 1, BF 3, FA the rounds fired, SS none. */
  roundsFor(mode, faRounds = 0) {
    return mode === 'SA' ? 1 : mode === 'BF' ? 3 : mode === 'FA' ? Math.max(0, num(faRounds)) : 0;
  },

  /* ── Side-firing fixed mounts · TODO 308 ───────────────────────────────────── */

  ARCS: ['forward', 'rear', 'side'],

  /** Is this mount a side-firing FIXED mount? (Turrets, pintles and rings swing; only a fixed mount has an arc, SR3 p.307.) */
  isSideFiring(mount) {
    return mount?.kind === 'fixed' && norm(mount?.mod?.system?.arc ?? mount?.arc) === 'side';
  },

  /** Recoil on Handling is doubled for hovercraft and tripled for watercraft (R3R p.136). */
  handlingFactor(vehicleType) {
    const t = norm(vehicleType);
    return t === 'hovercraft' ? 2 : ['boat', 'ship', 'submarine', 'watercraft'].includes(t) ? 3 : 1;
  },

  /**
   * What firing a side-facing fixed mount does: the recoil added to Handling (never below 0), the Handling the driver
   * tests against, and the card's line. Null when the mount does not fire sideways. Stated only — nothing is applied.
   */
  sideFire({ mount, recoil = 0, handling = 0, vehicleType = 'car' } = {}) {
    if (!VehicleWeaponRecoil.isSideFiring(mount)) return null;
    const factor = VehicleWeaponRecoil.handlingFactor(vehicleType);
    const added = Math.max(0, num(recoil)) * factor;
    const against = num(handling) + added;
    const mult = factor > 1 ? ` (recoil x${factor} for a ${factor === 2 ? 'hovercraft' : 'watercraft'}, ${PAGES.side.split(', ')[1]})` : '';
    return {
      added, against, factor,
      note: `${mount.mod?.name ?? 'A side-firing fixed mount'} fired: the weapon's recoil ${num(recoil)}${mult} adds ${added} to Handling ${num(handling)} — `
        + `the driver makes a Driving Test against ${against}, and a failure is a crash (${PAGES.side}).`,
    };
  },
};
