/**
 * Drones from a remote-control deck — subscriber lists, deck actions, range, sensors, gear (TODO 231).
 * Pure rules; the sheet panel is `scripts/SR3EDroneNetwork.js`. Every rule below was read in the SR3 core
 * PDF (printed page; PDF page = printed + 2), 2026-12-02.
 *
 * Warn, never refuse: nothing here stops a roll or a link. It counts, looks up and explains.
 *
 * ⚠ Kept apart from the primary-drone rule (TODO 237): which drone is jumped into stays `controlMode`.
 */

const whole = n => Math.max(0, Math.floor(Number(n) || 0));

/* ── Subscriber list and affiliation · SR3 p.156 ──────────────────────────────────────────────────
 * The list holds 2 × the deck's Rating in drones; the deck actively controls (affiliates) as many as its
 * Rating. Affiliate/disaffiliate is a Simple Action; an affiliating drone may not act that Combat Turn;
 * a non-affiliated drone can't be seen through or commanded. */

export const DIFFICULTY = [
  // Difficulty Number Table · SR3 p.92. "Difficult" is 6-7 and "Nearly Impossible" 10+: the TN starts there,
  // the GM edits it.
  { key: 'simple',      label: 'Simple',            tn: 2 },
  { key: 'routine',     label: 'Routine',           tn: 3 },
  { key: 'average',     label: 'Average',           tn: 4 },
  { key: 'challenging', label: 'Challenging',       tn: 5 },
  { key: 'difficult',   label: 'Difficult (6–7)',   tn: 6 },
  { key: 'strenuous',   label: 'Strenuous',         tn: 8 },
  { key: 'extreme',     label: 'Extreme',           tn: 9 },
  { key: 'impossible',  label: 'Nearly Impossible (10+)', tn: 10 },
];

/* The rigger's actions with a deck · SR3 p.156-157. `ledger` is the ACTIONS key it charges. */
export const DECK_ACTIONS = {
  sensors:     { cost: 'free',    label: 'Sensors on/off',            ledger: 'droneFreeAction', page: 'SR3 p.156' },
  ecm:         { cost: 'free',    label: 'ECM/ECCM on/off',           ledger: 'droneFreeAction', page: 'SR3 p.156' },
  arm:         { cost: 'free',    label: 'Arm/disarm a weapon',       ledger: 'droneFreeAction', page: 'SR3 p.156' },
  status:      { cost: 'free',    label: 'Status report',             ledger: 'droneFreeAction', page: 'SR3 p.156' },
  observe:     { cost: 'free',    label: 'Observe',                   ledger: 'droneFreeAction', page: 'SR3 p.156' },
  affiliate:   { cost: 'simple',  label: 'Affiliate/disaffiliate',    ledger: 'droneAffiliate',  page: 'SR3 p.156' },
  detail:      { cost: 'simple',  label: 'Observe in detail',         ledger: 'observeInDetail', page: 'SR3 p.156' },
  jump:        { cost: 'simple',  label: 'Jump in / captain\'s chair', ledger: 'droneJump',      page: 'SR3 p.157' },
  command:     { cost: 'complex', label: 'Issue a command',           ledger: 'droneCommand',    page: 'SR3 p.157' },
  secondary:   { cost: 'complex', label: 'Observe through a secondary drone', ledger: 'droneObserveSecondary', page: 'SR3 p.157' },
};

/* Situational Range Modifiers · SR3 p.137. ECCM is −(rating ÷ 2), read separately. */
export const RANGE_MODS = [
  { key: 'elevation',  label: 'High elevation (line of sight)', mod: +4 },
  { key: 'storm',      label: 'Electrical storm',               mod: -2 },
  { key: 'encryption', label: 'Encryption in use',              mod: -0.5 },
  { key: 'humid',      label: 'Humid air (not with a storm)',   mod: -0.5 },
  { key: 'urban',      label: 'Urban (or within 1 km of a power line)', mod: -1 },
];

/* Flux Range Table · SR3 p.137, metres for Flux 0-9; 10+ is (2 × Flux) + 10 km. */
const FLUX_RANGE_M = [250, 1000, 2000, 4000, 6000, 9000, 12000, 16000, 20000, 25000];

/** A remote-control deck's Flux Rating is 2 (Flux Rating Table, SR3 p.136). */
export const RC_DECK_FLUX = 2;

export class DroneNetwork {
  static subscriberCap(deckRating) { return 2 * whole(deckRating); }
  static controlCap(deckRating)    { return whole(deckRating); }

  /** Warnings for the network as a whole: `{ deckRating, subscribed, affiliated }` counts. */
  static networkWarnings({ deckRating = 0, subscribed = 0, affiliated = 0 } = {}) {
    const out = [];
    const deck = whole(deckRating);
    if (!deck && (subscribed || affiliated)) out.push('No remote-control deck rating — the deck can hold no drones (SR3 p.156)');
    else {
      if (subscribed > DroneNetwork.subscriberCap(deck)) out.push(`${subscribed} subscribed, over the list's ${DroneNetwork.subscriberCap(deck)} (2 × deck ${deck}, SR3 p.156)`);
      if (affiliated > DroneNetwork.controlCap(deck)) out.push(`${affiliated} affiliated, over the deck's ${deck} (SR3 p.156)`);
    }
    return out;
  }

  /**
   * Why a drone's own test is flagged (SR3 p.156), '' when fine. Only for a drone run from a deck (RCD/VCR
   * with a rigger). `affiliatedAt` / `now` are "combatId|round" keys; outside combat there is no "this turn".
   */
  static actWarning({ fromDeck = false, affiliated = false, affiliatedAt = '', now = '' } = {}) {
    if (!fromDeck) return '';
    if (!affiliated) return 'not affiliated with the rigger\'s deck — it can\'t be seen through or commanded (SR3 p.156)';
    if (now && affiliatedAt && affiliatedAt === now) return 'affiliated this Combat Turn — it may not act until the next (SR3 p.156)';
    return '';
  }

  /** The TN a difficulty starts at (SR3 p.92); unknown → Average 4. Never below 2. */
  static difficultyTN(key) {
    return (DIFFICULTY.find(d => d.key === key) ?? DIFFICULTY[2]).tn;
  }

  /** Modified Flux: base + modifiers − ECCM ÷ 2, rounded DOWN to the nearest half, min 0 (SR3 p.137). */
  static effectiveFlux(base, ticked = {}, eccm = 0) {
    let f = Number(base) || 0;
    for (const m of RANGE_MODS) {
      if (!ticked[m.key]) continue;
      if (m.key === 'humid' && ticked.storm) continue;     // p.137 key: humid air is not used with a storm
      f += m.mod;
    }
    f -= whole(eccm) / 2;
    return Math.max(0, Math.floor(f * 2) / 2);
  }

  /**
   * Range in metres for a (possibly half) Flux. 0-9 read the row at or below it (a half reads the lower
   * row — the table has whole rows only); 10+ is (2 × Flux) + 10 km (SR3 p.137).
   */
  static rangeMeters(flux) {
    const f = Math.max(0, Number(flux) || 0);
    if (f >= 10) return (2 * f + 10) * 1000;
    return FLUX_RANGE_M[Math.floor(f)];
  }

  static formatRange(m) { return m < 1000 ? `${m} m` : `${m / 1000} km`; }

  /** Dice for a drone's sensor test (SR3 p.136): Passive = Pilot Rating (for Intelligence), Active = Sensor. */
  static sensorDice(kind, { pilot = 0, sensor = 0 } = {}) {
    return whole(kind === 'active' ? sensor : pilot);
  }

  /** Is the vehicle adapted for rigger control (SR3 p.306)? Unset: drones are, passenger vehicles aren't. */
  static isAdapted(sys = {}) {
    if (typeof sys.riggerAdapted === 'boolean') return sys.riggerAdapted;
    return sys.vehicleType === 'drone' || /drone/i.test(String(sys.vehicleType ?? ''));
  }

  /** Remote Control ECCM · SR3 p.306: price, weight and street figures by rating. Null outside 1-10. */
  static eccmGear(rating) {
    const r = whole(rating);
    if (r < 1 || r > 10) return null;
    if (r <= 3) return { cost: r * 7500,  weight: 1.5, availability: '4/7 days',   streetIndex: 2, legality: 'Legal' };
    if (r <= 6) return { cost: r * 15000, weight: 2,   availability: '6/14 days',  streetIndex: 3, legality: '6P-V' };
    if (r <= 9) return { cost: r * 35000, weight: 2.5, availability: '12/28 days', streetIndex: 4, legality: '5P-W' };
    return { cost: 500000, weight: 2.5, availability: '18/45 days', streetIndex: 0, legality: '4P-W' };
  }
}
