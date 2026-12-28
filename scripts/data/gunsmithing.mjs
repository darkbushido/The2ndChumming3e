/**
 * Firearm design and customisation — Cannon Companion "Firearm Design and Customization" · TODO 279. Pure — no Foundry.
 *
 * Source pages (printed): CC pp.72-84.
 *   - frames (the base firearm designs) and their DPV                      CC p.75
 *   - design options and what each frame may take                          CC pp.74-78 (frame lists pp.76-77)
 *   - the nuyen markup on a DESIGN (DPV x 5)                               CC p.78
 *   - customisation (bolting a mod on) — price DP x 8, no Street Index     CC p.80
 *   - install test, base times, parts search, FCU limit                    CC pp.79-80
 *   - the modification list                                                CC pp.80-84
 *
 * Only names, figures and short tags are kept here; none of it is rulebook prose.
 *
 * Conventions:
 *   - DP = design points; DPV = a frame's design point value. Design cost in nuyen = total DPV x DESIGN_MARKUP.
 *   - FCU values are SIGNED AS PRINTED: negative = the item consumes that much FCU, positive = it adds FCU capacity.
 *     A "(r)" mod (`r: true`) consumes FCU only when it is permanently built in (`fcuOf`).
 *   - Conceal is the rating change (the book's Concealability), weight is in kg.
 *   - Warn, never refuse: every rule below is reported in `warnings`, nothing is blocked.
 *   - Sport Rifle's option caps are `uncertain` — the page was blurry; recheck against the PDF.
 */

export const DESIGN_MARKUP = 5; // CC p.78
export const CUSTOM_MARKUP = 8; // CC p.80

const MOUNT_NAMES = { B: 'Barrel', T: 'Top', U: 'Under' };
const mk = (key, name, power, damage, modes, conceal, weight, ammo, load, mounts, fcu, dpv) =>
  [key, { key, name, power, damage, modes, conceal, weight, ammo, load, mounts: mounts.split('').map(c => MOUNT_NAMES[c]), fcu, dpv }];

/** The base firearm designs · CC p.75. `conceal` null = "—" (cannot be concealed). Taser damage is Stun. */
export const FRAMES = Object.fromEntries([
  mk('holdOut',        'Hold-Out Pistol',  4, 'L', ['SS'],             8,    0.5,  4, 'c', '',    1,   25),
  mk('lightPistol',    'Light Pistol',     6, 'L', ['SA'],             6,    1.25, 12, 'c', 'BT',  1.5, 90),
  mk('machinePistol',  'Machine Pistol',   6, 'L', ['SA', 'BF'],       6,    3.5,  30, 'c', 'BT',  1,   180),
  mk('heavyPistol',    'Heavy Pistol',     9, 'M', ['SA'],             5,    2.75, 10, 'c', 'BT',  2,   120),
  mk('smg',            'Submachine Gun',   6, 'M', ['SA', 'BF'],       4,    4,    20, 'c', 'BTU', 1.5, 100),
  mk('shotgun',        'Shotgun',          8, 'S', ['SA'],             3,    4.5,  5,  'm', 'BTU', 2.5, 130),
  mk('taser',          'Taser',            10, 'S', ['SA'],            5,    2.5,  3,  'm', 'T',   1,   200),
  mk('sportRifle',     'Sport Rifle',      7, 'S', ['SA'],             2,    4.5,  5,  'm', 'BTU', 2.5, 125),
  mk('assaultRifle',   'Assault Rifle',    8, 'M', ['SA', 'BF', 'FA'], 3,    6,    30, 'c', 'BTU', 3,   225),
  mk('sniperRifle',    'Sniper Rifle',     14, 'S', ['SA'],            null, 6,    6,  'm', 'BTU', 2.5, 800),
  mk('lmg',            'Light Machine Gun', 7, 'S', ['BF', 'FA'],      null, 12,   40, 'c', 'BTU', 4,   425),
  mk('mmg',            'Medium Machine Gun', 9, 'S', ['FA'],           null, 15,   30, 'c', 'BTU', 4,   700),
  mk('hmg',            'Heavy Machine Gun', 10, 'S', ['FA'],           null, 18,   30, 'c', 'BTU', 4,   1000),
  mk('assaultCannon',  'Assault Cannon',   18, 'D', ['SS'],            null, 22,   20, 'c', 'BTU', 4,   1400),
]);
FRAMES.taser.stun = true; // damage "S" is Stun on a taser, not Serious

/** Ammo loadings and their DP · CC p.74. `cap` = the capacity ceiling the loading imposes (CC p.74). */
export const AMMO_LOADINGS = {
  belt:     { name: 'Belt',              dp: 10, conceal: 0 },
  break:    { name: 'Break Action',      dp: -5, conceal: -1, cap: 1 },
  clip:     { name: 'Clip',              dp: 10, conceal: -1, cap: 4 },
  cylinder: { name: 'Cylinder',          dp: 8,  conceal: -1, cap: 4 },
  magazine: { name: 'Internal Magazine', dp: 5,  conceal: 0,  cap: 4 },
};
/** The loading a frame's `load` code stands for (its DP is returned when an Ammo Loading option replaces it). */
const LOAD_OF = { c: 'clip', m: 'magazine' };

/** Firing mode DP and FCU, bought mode by mode · CC pp.74-75. */
export const MODE_DP  = { SS: -5, SA: 5, BF: 100, FA: 120 };
export const MODE_FCU = { SS: 0, SA: 0, BF: -1, FA: -1 };
export const MODE_WEIGHT = { SS: 0, SA: 0, BF: 0.5, FA: 0.5 };
const MODE_ORDER = ['SS', 'SA', 'BF', 'FA'];

/**
 * Design options · CC pp.74-78. Fields: dp / fcu / weight / conceal, each per level when `perLevel`; `max` is the
 * option's own ceiling (a frame's list may be lower). Options with special maths (ammoLoading, firingMode,
 * improvedAmmoCapacity) are resolved in `optionEffect`.
 */
export const DESIGN_OPTIONS = {
  ammoLoading:           { name: 'Ammo Loading' },
  barrelExtension:       { name: 'Barrel Extension',        dp: 15,  fcu: -0.5,  weight: 0.25,  conceal: -2, note: 'ranges +10%' },
  barrelReduction:       { name: 'Barrel Reduction',        dp: 8,   fcu: -0.5,  weight: -0.25, conceal: 2,  note: 'ranges -10%' },
  bullpup:               { name: 'Bullpup',                 dp: 25,  fcu: -0.5,  weight: 0,     conceal: 2,  rc: 1 },
  ceramic:               { name: 'Ceramic Components',      dp: 20,  fcu: -0.25, weight: -0.1,  conceal: 0,  perLevel: true, max: 3, madBonus: 2 },
  easyBreakdown:         { name: 'Easy Breakdown',          dp: 40,  fcu: -1 },
  firingMode:            { name: 'Firing Mode' },
  flechetteOnly:         { name: 'Flechette Only',          dp: 10,  fcu: 0.5 },
  heavyBarrel:           { name: 'Heavy Barrel',            dp: 25,  fcu: -0.25, weight: 0.5,   rc: 1 },
  highVelocity:          { name: 'High-Velocity',           dp: 100, fcu: -1.5,  weight: 1, needsModes: ['BF', 'FA'], noMounts: ['Barrel'] },
  improvedAmmoCapacity:  { name: 'Improved Ammo Capacity',  dpPerRound: 2, fcuPerTwoRounds: -0.25, concealPerFourRounds: -1, internalMax: { magazine: 10, cylinder: 7 } },
  improvedConcealability: { name: 'Improved Concealability', dp: 20, fcu: -0.25, conceal: 1, perLevel: true, max: 2 },
  improvedFcu:           { name: 'Improved FCU',            dp: 10,  fcu: 0.25,  perLevel: true, max: 6 },
  increasedPower:        { name: 'Increased Power',         dp: 80,  fcu: -0.25, weight: 0.25, power: 1, perLevel: true },
  meleeHardening:        { name: 'Melee Hardening',         dp: 15,  fcu: -0.5,  weight: 0.25 },
  metahumanDesign:       { name: 'Metahuman Design',        dp: 20 },
  recoilCompensation:    { name: 'Recoil Compensation',     dp: 70,  fcu: -0.5,  weight: 0.25, perLevel: true, max: 2, hvMax: 1 },
  selectableClip:        { name: 'Selectable Clip',         dp: 35,  fcu: -0.5,  weight: 0.1,   conceal: -1, needsLoad: 'clip' },
  weightDecrease:        { name: 'Weight Decrease',         dp: 5,   weight: -0.25, perLevel: true },
};

const L = (max, only) => ({ ...(max != null ? { max } : {}), ...(only ? { only } : {}) });
const BARRELS = { barrelExtension: L(), barrelReduction: L() };
const COMMON = { meleeHardening: L(), metahumanDesign: L() };

/** What each frame may take, with ceilings and restrictions (`only` = allowed loadings / modes) · CC pp.76-77. */
export const OPTIONS_BY_FRAME = {
  holdOut: { ammoLoading: L(null, ['break']), ceramic: L(), firingMode: L(null, ['SA']), flechetteOnly: L(), improvedAmmoCapacity: L(),
    improvedConcealability: L(), increasedPower: L(1), ...COMMON },
  lightPistol: { ammoLoading: L(null, ['break', 'clip', 'cylinder', 'magazine']), ceramic: L(), firingMode: L(null, ['SS', 'BF', 'SA/BF']),
    flechetteOnly: L(), improvedConcealability: L(), improvedAmmoCapacity: L(), improvedFcu: L(2), increasedPower: L(1), ...COMMON, weightDecrease: L(2) },
  machinePistol: { ceramic: L(), firingMode: L(null, ['FA', 'BF/FA']), flechetteOnly: L(), heavyBarrel: L(), improvedConcealability: L(),
    improvedFcu: L(6), increasedPower: L(1), ...COMMON, recoilCompensation: L(1), selectableClip: L(), weightDecrease: L(2) },
  heavyPistol: { ammoLoading: L(null, ['break', 'magazine', 'cylinder']), ceramic: L(), firingMode: L(null, ['SS', 'BF', 'SA/BF']), flechetteOnly: L(),
    heavyBarrel: L(), improvedAmmoCapacity: L(), improvedConcealability: L(), improvedFcu: L(4), increasedPower: L(1), ...COMMON,
    recoilCompensation: L(1), weightDecrease: L(6) },
  smg: { ceramic: L(1), firingMode: L(null, ['BF', 'FA', 'BF/FA', 'SA/BF/FA']), heavyBarrel: L(), highVelocity: L(), improvedConcealability: L(),
    improvedFcu: L(4), increasedPower: L(1), ...COMMON, recoilCompensation: L(2), selectableClip: L(), weightDecrease: L(8) },
  shotgun: { ammoLoading: L(null, ['break', 'clip']), ...BARRELS, bullpup: L(), ceramic: L(1), firingMode: L(null, ['SS', 'BF', 'SA/BF']),
    heavyBarrel: L(), improvedAmmoCapacity: L(), improvedConcealability: L(1), improvedFcu: L(4), increasedPower: L(2), ...COMMON,
    recoilCompensation: L(1), selectableClip: L(), weightDecrease: L(6) },
  taser: { ceramic: L(), improvedConcealability: L(), increasedPower: L(2), ...COMMON, weightDecrease: L(2) },
  // uncertain: true — the caps on this row were blurry on the page; recheck against the PDF (CC p.77).
  sportRifle: { ammoLoading: L(null, ['clip']), ...BARRELS, bullpup: L(), ceramic: L(1), easyBreakdown: L(), firingMode: L(null, ['SS', 'SA/BF']),
    heavyBarrel: L(), improvedAmmoCapacity: L(), improvedConcealability: L(1), improvedFcu: L(4), increasedPower: L(2), ...COMMON,
    recoilCompensation: L(1), selectableClip: L(), weightDecrease: L(6) },
  assaultRifle: { ...BARRELS, bullpup: L(), ceramic: L(1), easyBreakdown: L(), heavyBarrel: L(), highVelocity: L(), improvedConcealability: L(2),
    improvedFcu: L(1), increasedPower: L(1), ...COMMON, recoilCompensation: L(2), selectableClip: L(), weightDecrease: L(8) },
  sniperRifle: { ammoLoading: L(null, ['clip']), ...BARRELS, ceramic: L(3), easyBreakdown: L(), firingMode: L(null, ['SS']), heavyBarrel: L(),
    improvedAmmoCapacity: L(), improvedFcu: L(4), increasedPower: L(2), metahumanDesign: L(), recoilCompensation: L(1), selectableClip: L(),
    weightDecrease: L(6) },
  lmg: { ammoLoading: L(null, ['belt']), firingMode: L(null, ['SA', 'BF', 'FA', 'SA/BF', 'SA/BF/FA']), heavyBarrel: L(), highVelocity: L(),
    increasedPower: L(1), metahumanDesign: L(), recoilCompensation: L(2), selectableClip: L(), weightDecrease: L(12) },
  mmg: { ammoLoading: L(null, ['belt']), heavyBarrel: L(), highVelocity: L(), increasedPower: L(1), metahumanDesign: L(),
    recoilCompensation: L(2), selectableClip: L(), weightDecrease: L(16) },
  hmg: { ammoLoading: L(null, ['belt']), heavyBarrel: L(), highVelocity: L(), increasedPower: L(1), metahumanDesign: L(),
    recoilCompensation: L(2), selectableClip: L(), weightDecrease: L(16) },
  assaultCannon: { ammoLoading: L(null, ['belt']), heavyBarrel: L(), increasedPower: L(2), metahumanDesign: L(),
    recoilCompensation: L(1), weightDecrease: L(12) },
};

/** Per-choice figures builder for the mods below. */
const C = (dp, weight, fcu) => ({ dp, ...(weight != null ? { weight } : {}), ...(fcu != null ? { fcu } : {}) });
const W = 'Weapon B/R', E = 'Electronics';
const M = (name, skills, tn, hours, mount, tools, weight, fcu, dp, extra = {}) =>
  ({ name, skills, tn, baseHours: hours, mount, tools, weight, fcu, dp, ...extra });

/**
 * Modifications (customisation) · CC pp.80-84. `mount`: none | barrel | under | 'top|under' (whichever is free).
 * `r: true` = "(r)": its FCU counts only when permanently built in. `choices` override dp / weight / fcu per choice.
 */
export const MODIFICATIONS = {
  customFinish:      M('Custom Finish',            [W],    4, 24, 'none', 'kit|shop', 0, 0, 20),
  embossing:         M('Embossing/Engraving',      [W],    4, 12, 'none', 'kit', 0, 0, 20),
  gasVent:           M('Gas Vent',                 [W],    5, 24, 'barrel', 'shop', 0.5, -0.5, 0, { choices: { II: C(90, 0.5, -0.5), III: C(140, 0.75, -0.75), IV: C(200, 0.75, -1) } }),
  safeTarget:        M('Safe Target System',       [E, W], 5, 18, 'none', 'shop', 1, -0.25, 40),
  secondaryWeapon:   M('Secondary Weapon',         [W],    8, 48, 'none', 'shop', 0.5, -0.75, 450),
  smartgunInternal:  M('Smartgun (Internal)',      [E, W], 5, 24, 'none', 'shop', 0.5, -0.5, 0, { dpFromFrame: { standard: 1, sl2: 1.5 }, choices: { standard: {}, sl2: {} } }),
  voiceActivation:   M('Voice Activation',         [E],    6, 24, 'none', 'shop', 0.1, -0.25, 50),
  biometricSafety:   M('Biometric Safety',         [W],    6, 24, 'none', 'shop', 0.1, -0.25, 450),
  bipod:             M('Bipod',                    [W],    3, 8,  'under', 'kit', 2, 0, 80, { rc: 2, pod: true, notFrames: ['smg'] }),
  extendedClip:      M('Extended Clip',            [W],    3, 8,  'none', 'shop', 0, 0, 0, { dpPerRound: 2, maxRounds: 50 }),
  foregrip:          M('Foregrip',                 [W],    3, 36, 'under', 'kit', 0.5, 0, 50, { rc: 1 }),
  fullAuto:          M('Full-Auto',                [W],    9, 72, 'none', 'kit', 0, -1, 120, { r: true, notInDesign: true }),
  imagingSystems:    M('Imaging Systems',          [E],    4, 24, 'top|under', 'kit', 0.25, -0.25, 0, { r: true,
    choices: { flashlight: C(25), gunCam: C(400), lowLight: C(300), mag1: C(100), mag2: C(160), mag3: C(240), thermo: C(300) } }),
  laserSight:        M('Laser Sight',              [E],    4, 24, 'top|under', 'kit', 0.25, -0.25, 0, { r: true, choices: { low: C(100), high: C(280) } }),
  laserTargetDesignator: M('Laser Target Designator', [E], 4, 48, 'top|under', 'kit', 0.5, -0.25, 740, { r: true }),
  personalizedGrip:  M('Personalized Grip',        [W],    5, 24, 'none', 'kit', 0, 0, 25),
  rangeFinder:       M('Range Finder',             [E],    4, 24, 'top|under', 'kit', 0.1, -0.25, 30, { r: true }),
  removeSafety:      M('Remove Safety',            [W],    5, 18, 'none', 'kit', 0, 0, 30),
  removeTrigger:     M('Remove Trigger',           [E],    5, 24, 'none', 'shop', 0, -0.5, 50, { r: true }),
  // Weight +1 is AS PRINTED (CC p.83, checked against the rendered page, TODO 360) — the book says +1 though cutting a barrel
  // down plainly lightens a gun; kept as printed, the GM edits it. Power -1, Concealability +2; a kit adds +1 to every TN.
  sawedOff:          M('Sawed-Off Shotgun Barrel', [W],    3, 2,  'barrel', 'kit|shop', 1, 0, 8, { onlyFrames: ['shotgun'], notInDesign: true, power: -1, conceal: 2, kitTnPenalty: 1 }),
  shockHipPads:      M('Shock/Hip Pads',           [W],    3, 2,  'none', 'kit', 2.5, 0, 40, { rc: 1, choices: { shock: C(40, 2.5), hip: C(40, 2) } }),
  silencer:          M('Silencer',                 [W],    4, 24, 'barrel', 'kit', 0.2, -0.25, 100, { r: true }),
  smartgunExternal:  M('Smartgun (External)',      [E],    4, 2,  'top|under', 'kit', 1, -0.25, 0, { r: true, choices: { standard: C(120, 1), sl2: C(160, 0.75) } }),
  soundSuppressor:   M('Sound Suppressor',         [W],    4, 24, 'barrel', 'kit', 0.5, -0.25, 150, { r: true }),
  stocks:            M('Stocks',                   [W],    4, 36, 'none', 'kit', 0.5, 0, 40, { rc: 1, notFrames: ['sportRifle', 'assaultRifle', 'sniperRifle', 'shotgun'] }),
  tripod:            M('Tripod',                   [W],    3, 12, 'under', 'kit', 8, 0, 120, { rc: 6, pod: true, onlyFrames: ['lmg', 'mmg', 'hmg', 'assaultCannon'] }),
  ultrasoundSight:   M('Ultrasound Sight',         [E],    4, 24, 'top|under', 'kit', 0.25, -0.25, 260, { r: true }),
  underbarrelWeapon: M('Underbarrel Weapon',       [W],    4, 24, 'under', 'kit', 0, -0.25, 0, { r: true,
    choices: { bayonet: C(10, 0.75), grapple: C(100, 2), gl: C(360, 2), flamer: C(240, 0) } }),
  underbarrelWeight: M('Underbarrel Weight',       [W],    4, 24, 'under', 'kit', 1, -0.25, 25, { r: true }),
};

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const r2 = v => Math.round(v * 100) / 100;
const modeList = s => MODE_ORDER.filter(m => String(s ?? '').split('/').includes(m));
const modeKey = s => modeList(s).join('/');
const asKey = m => (typeof m === 'string' ? m : m?.key);
const modOf = m => MODIFICATIONS[asKey(m)] ?? (m && typeof m === 'object' ? m : null);
const choiceOf = (def, choice) => def?.choices ? (def.choices[choice] ?? def.choices[Object.keys(def.choices)[0]]) : null;
const sum = (rows, f) => rows.reduce((s, r) => s + f(r), 0);

export const Gunsmithing = {
  FRAMES, DESIGN_OPTIONS, OPTIONS_BY_FRAME, MODIFICATIONS, DESIGN_MARKUP, CUSTOM_MARKUP,

  /** A frame by key, or null. */
  frame(key) {
    return FRAMES[key] ?? null;
  },

  /**
   * May this frame take this option at this level (and, for Ammo Loading / Firing Mode, this choice)?
   * `{ ok, warn }` — warn is a string or null; ok is just `!warn` (never a refusal).
   */
  optionAllowed(frameKey, optionKey, level = 1, choice = null) {
    const frame = FRAMES[frameKey];
    const opt = DESIGN_OPTIONS[optionKey];
    if (!frame) return { ok: false, warn: `Unknown frame "${frameKey}".` };
    if (!opt) return { ok: false, warn: `Unknown design option "${optionKey}".` };
    const entry = OPTIONS_BY_FRAME[frameKey]?.[optionKey];
    let warn = null;
    if (!entry) warn = `${opt.name} is not on the ${frame.name}'s option list (CC pp.76-77).`;
    else {
      const max = entry.max ?? opt.max;
      if (max != null && num(level) > max) warn = `${opt.name} level ${level} is over the ${frame.name}'s maximum of ${max}.`;
      else if (entry.only && choice != null) {
        const c = optionKey === 'firingMode' ? modeKey(choice) : choice;
        if (!entry.only.includes(c)) warn = `${opt.name} "${choice}" is not allowed on the ${frame.name} (allowed: ${entry.only.join(', ')}).`;
      }
    }
    return { ok: !warn, warn };
  },

  /** Firing-mode DP for a frame going to `modes`: each mode bought individually, so cost(new) − cost(frame's own). */
  firingModeDp(frameKey, modes) {
    const cost = list => sum(list, m => MODE_DP[m] ?? 0);
    return cost(modeList(modes)) - cost(FRAMES[frameKey]?.modes ?? []);
  },

  /** Firing-mode FCU / weight deltas, same shape (a dropped mode gives its FCU and weight back). */
  firingModeFcu(frameKey, modes) {
    const f = list => sum(list, m => MODE_FCU[m] ?? 0);
    return f(modeList(modes)) - f(FRAMES[frameKey]?.modes ?? []);
  },
  firingModeWeight(frameKey, modes) {
    const f = list => sum(list, m => MODE_WEIGHT[m] ?? 0);
    return f(modeList(modes)) - f(FRAMES[frameKey]?.modes ?? []);
  },

  /** One design option's effect: `{ dp, fcu, weight, conceal, power }` (fcu signed as printed). */
  optionEffect(frameKey, item) {
    const frame = FRAMES[frameKey];
    const opt = DESIGN_OPTIONS[item?.key];
    const out = { dp: 0, fcu: 0, weight: 0, conceal: 0, power: 0 };
    if (!frame || !opt) return out;
    const lvl = Math.max(1, Math.trunc(num(item.level ?? 1)));
    if (item.key === 'ammoLoading') {
      const to = AMMO_LOADINGS[item.choice];
      if (!to) return out;
      const was = AMMO_LOADINGS[LOAD_OF[frame.load]];
      out.dp = to.dp - (was?.dp ?? 0); // the original load's DP is returned
      if (item.choice !== LOAD_OF[frame.load]) out.conceal = to.conceal;
      return out;
    }
    if (item.key === 'firingMode') {
      const modes = item.choice ?? frame.modes.join('/');
      out.dp = Gunsmithing.firingModeDp(frameKey, modes);
      out.fcu = Gunsmithing.firingModeFcu(frameKey, modes);
      out.weight = Gunsmithing.firingModeWeight(frameKey, modes);
      return out;
    }
    if (item.key === 'improvedAmmoCapacity') {
      out.dp = opt.dpPerRound * lvl;
      out.fcu = opt.fcuPerTwoRounds * Math.floor(lvl / 2);
      out.conceal = opt.concealPerFourRounds * Math.floor(lvl / 4);
      return out;
    }
    const k = opt.perLevel ? lvl : 1;
    out.dp = num(opt.dp) * k;
    out.fcu = num(opt.fcu) * k;
    out.weight = num(opt.weight) * k;
    out.conceal = num(opt.conceal) * k;
    out.power = num(opt.power) * k;
    return out;
  },

  /**
   * FCU a modification consumes (signed as printed: negative = consumes). A "(r)" mod counts only when it is
   * permanently built in (CC pp.80-84); otherwise 0.
   */
  fcuOf(mod, { permanent = false } = {}) {
    const def = modOf(mod);
    if (!def) return 0;
    const ch = choiceOf(def, mod?.choice);
    const fcu = num(ch?.fcu ?? def.fcu);
    return def.r && !permanent ? 0 : fcu;
  },

  /** A mod's DP: its own figure, the choice's, the per-round price, or a multiple of the frame's DPV (internal smartgun). */
  dpOf(mod, { choice, rounds, frame } = {}) {
    const def = modOf(mod);
    if (!def) return 0;
    const ch = choiceOf(def, choice ?? mod?.choice);
    if (def.dpFromFrame) return Math.round(num(FRAMES[frame]?.dpv ?? frame?.dpv) * (def.dpFromFrame[choice ?? mod?.choice] ?? def.dpFromFrame.standard));
    if (def.dpPerRound) return def.dpPerRound * Math.max(0, Math.trunc(num(rounds ?? mod?.rounds)));
    return num(ch?.dp ?? def.dp);
  },

  /** Customisation price: DP x 8 nuyen, no Street Index · CC p.80. */
  customPrice(mod, choice, ctx = {}) {
    return Gunsmithing.dpOf(mod, { ...ctx, choice }) * CUSTOM_MARKUP;
  },

  /**
   * More FCU used than the base has: the modification cannot be made (CC p.80) — a warning here, never a refusal. ⚠ Using
   * exactly ALL of it is allowed: the book's own worked example (CC p.78) "used up all 2.5 of his FCU" on the Thunderer and
   * goes on to add a foregrip and shock pads. (TODO 360 — until then this warned at "equal to the base".) The page's "equal
   * to (or higher than, in some cases)" is about adding something that NEEDS FCU when none is left, which is `used > base`.
   */
  fcuOverrun(base, used) {
    return r2(used) > r2(base);
  },

  /** Hours the install takes: base ÷ successes, to a tenth (CC p.79); the base when it failed. */
  installHours(baseHours, successes) {
    const s = Math.max(0, Math.trunc(num(successes)));
    return s > 0 ? Math.round((num(baseHours) / s) * 10) / 10 : num(baseHours);
  },

  /** Parts search for a mod: install TN (−1 with a shop) and hours (halved, round up, with a shop) · CC pp.79-80. */
  partsSearch(mod, { shop = false } = {}) {
    const def = modOf(mod);
    if (!def) return null;
    return { tn: num(def.tn) - (shop ? 1 : 0), hours: shop ? Math.ceil(num(def.baseHours) / 2) : num(def.baseHours) };
  },

  /**
   * Price and stat a design. `design = { frame, options: [{key, level?, choice?}], mods: [{key, choice?, rounds?, permanent?}] }`.
   * A design's mods are built in, so `permanent` defaults to true; pass `permanent: false` for a bolt-on.
   * Returns `{ dpv, nuyen, fcu: {base, used, left}, weight, conceal, power, warnings[] }`.
   */
  designCost(design) {
    const frameKey = design?.frame;
    const frame = FRAMES[frameKey];
    const warnings = [];
    if (!frame) return { dpv: 0, nuyen: 0, fcu: { base: 0, used: 0, left: 0 }, weight: 0, conceal: null, power: 0, rc: 0, warnings: [`Unknown frame "${frameKey}".`] };
    const options = design.options ?? [];
    const mods = design.mods ?? [];
    const keys = new Set(options.map(o => o.key));
    const modKeys = new Set(mods.map(asKey));

    let dp = frame.dpv, weight = frame.weight, power = frame.power, rc = 0;
    let conceal = frame.conceal;
    let gain = frame.fcu, used = 0;
    const take = f => { if (f > 0) gain += f; else used -= f; };

    for (const o of options) {
      const lvl = o.level ?? 1;
      const ok = Gunsmithing.optionAllowed(frameKey, o.key, o.key === 'improvedAmmoCapacity' ? 1 : lvl, o.choice);
      if (ok.warn) warnings.push(ok.warn);
      const e = Gunsmithing.optionEffect(frameKey, o);
      dp += e.dp; weight += e.weight; power += e.power; rc += o.key === 'recoilCompensation' ? Math.max(1, Math.trunc(num(lvl))) : num(DESIGN_OPTIONS[o.key]?.rc);   // 1 point per level, CC p.77
      if (conceal != null) conceal += e.conceal;
      take(e.fcu);
      const opt = DESIGN_OPTIONS[o.key];
      if (o.key === 'recoilCompensation' && keys.has('highVelocity') && lvl > opt.hvMax)
        warnings.push(`Recoil Compensation is limited to ${opt.hvMax} on a High-Velocity gun.`);
      if (o.key === 'improvedAmmoCapacity') {
        const loading = options.find(x => x.key === 'ammoLoading')?.choice ?? LOAD_OF[frame.load];
        const cap = opt.internalMax[loading];
        if (cap != null && lvl > cap) warnings.push(`Improved Ammo Capacity ${lvl} rounds is over the ${AMMO_LOADINGS[loading].name} maximum of ${cap}.`);
      }
      if (o.key === 'selectableClip') {
        const loading = options.find(x => x.key === 'ammoLoading')?.choice ?? LOAD_OF[frame.load];
        if (loading !== opt.needsLoad) warnings.push('Selectable Clip needs a clip load.');
      }
      if (o.key === 'highVelocity') {
        const modes = modeList(options.find(x => x.key === 'firingMode')?.choice ?? frame.modes.join('/'));
        if (!opt.needsModes.every(m => modes.includes(m))) warnings.push('High-Velocity needs both burst-fire and full-auto modes.');
      }
    }

    // Option incompatibilities
    if (keys.has('bullpup') && keys.has('improvedConcealability')) warnings.push('Bullpup cannot be combined with Improved Concealability.');
    if (keys.has('ceramic') && modKeys.has('customFinish')) warnings.push('Ceramic Components cannot be combined with a Custom Finish.');

    // Modifications and mounts
    const free = new Set(frame.mounts);
    const flex = [];
    const claim = (mount, name) => {
      if (!frame.mounts.includes(mount)) warnings.push(`The ${frame.name} has no ${mount.toLowerCase()} mount for the ${name}.`);
      else if (!free.has(mount)) warnings.push(`Two items on the ${mount.toLowerCase()} mount (${name}).`);
      free.delete(mount);
    };
    for (const m of mods) {
      const def = modOf(m);
      if (!def) { warnings.push(`Unknown modification "${asKey(m)}".`); continue; }
      const permanent = m.permanent ?? true;
      dp += Gunsmithing.dpOf(m, { frame: frameKey });
      take(Gunsmithing.fcuOf(m, { permanent }));
      weight += num(choiceOf(def, m.choice)?.weight ?? def.weight);
      if (!def.pod) rc += num(def.rc);   // a bipod or tripod counts only when set up — the GM's TN window
      if (def.notInDesign) warnings.push(`${def.name} cannot be built into a design — it is made after (CC p.78).`);
      if (def.onlyFrames && !def.onlyFrames.includes(frameKey)) warnings.push(`${def.name} is not for the ${frame.name} (CC pp.80-84).`);
      if (def.notFrames?.includes(frameKey)) warnings.push(`${def.name} cannot go on the ${frame.name}.`);
      if (def.maxRounds && num(m.rounds) > def.maxRounds) warnings.push(`${def.name} is over its ${def.maxRounds}-round maximum.`);
      if (def.mount === 'barrel') claim('Barrel', def.name);
      else if (def.mount === 'under') claim('Under', def.name);
      else if (def.mount === 'top|under') flex.push(def);
    }
    for (const def of flex) {
      const mount = ['Top', 'Under'].find(x => free.has(x) && frame.mounts.includes(x));
      if (mount) free.delete(mount);
      else warnings.push(`No free top or under mount for the ${def.name}.`);
    }
    if (keys.has('highVelocity') && mods.some(m => modOf(m)?.mount === 'barrel')) warnings.push('A High-Velocity gun has no barrel mount.');
    const has = k => modKeys.has(k);
    const smartlink = has('smartgunInternal') || has('smartgunExternal');
    if (smartlink && (has('imagingSystems') || has('laserSight'))) warnings.push('Imaging systems and laser sights cannot go with a smartlink.');
    if (has('rangeFinder') && has('imagingSystems')) warnings.push('A range finder cannot go with an imaging system.');

    // FCU: used must stay BELOW base (CC p.80)
    if (Gunsmithing.fcuOverrun(gain, used)) warnings.push(`FCU used (${r2(used)}) is over the base FCU (${r2(gain)}): the modification cannot be made (CC p.80).`);

    dp = Math.round(dp);
    return {
      dpv: dp,
      nuyen: dp * DESIGN_MARKUP,
      fcu: { base: r2(gain), used: r2(used), left: r2(gain - used) },
      weight: r2(weight),
      conceal,
      power,
      rc,
      warnings,
    };
  },

  /* ── A stock gun and its FCU · TODO 360 ───────────────────────────────────────────────────────────────── */

  /** The frame a firearm category stands for (CC p.75) — null when no frame is its twin (a medium pistol, a carbine). */
  frameOfCategory(category) {
    return FRAME_OF_CATEGORY[String(category ?? '')] ?? null;
  },

  /**
   * A mod by its item name ("Silencer (Weapon)", "Gas Vent III", "Laser Sight") as `{ key, choice }`, or null. Names are the
   * book's (CC pp.80-84, SR3 p.280); a level or choice is read from the name's roman numeral / words. A name the table does
   * not know is simply not counted — the GM's FCU is their own to edit.
   */
  modOfName(name) {
    const n = String(name ?? '').replace(/\s*\[\d+\]\s*$/, '').replace(/\s*\((?:Weapon|Armor|Cyberlimb|Vehicle)\)\s*$/i, '').trim().toLowerCase();
    if (!n) return null;
    for (const [re, key, pick] of NAME_RULES) {
      const m = re.exec(n);
      if (m) return { key, ...(pick ? { choice: pick(m, n) } : {}) };
    }
    const hit = Object.entries(MODIFICATIONS).find(([, d]) => d.name.toLowerCase() === n);
    return hit ? { key: hit[0] } : null;
  },

  /**
   * `modOfName` for a mod's data. A gas vent whose name carries no level has it in its Rating — the shipped one is
   * "Gas Vent (Weapon)", Rating 2-4 — and the level sets its FCU, price and parts (CC p.81).
   */
  modOf(mod) {
    const ref = Gunsmithing.modOfName(mod?.name);
    const level = { 2: 'II', 3: 'III', 4: 'IV' }[Number(mod?.system?.rating)];
    return ref?.key === 'gasVent' && level && !/gas vent\s*(?:iv|iii|ii|[2-4])\b/i.test(mod.name) ? { ...ref, choice: level } : ref;
  },

  /**
   * The gun's FCU bookkeeping: `{ base, used, left, rows, source, unknown }`. `base` is the gun's own `system.fcu` when set,
   * else its category's frame (CC p.75) — null when neither (the sheet then asks for it). Each installed mod is read by name
   * (`modOfName`) or by `flags.The2ndChumming3e.gunsmith`; a "(r)" mod counts only when `flags…gunsmith.permanent` (built in
   * rather than bolted on, CC pp.80-84). An integral mod is the gun as printed (already in its figures) and is skipped.
   */
  gunFcu(gun) {
    const own = Number(gun?.system?.fcu);
    const frame = FRAMES[Gunsmithing.frameOfCategory(gun?.system?.category)];
    const base = Number.isFinite(own) && own > 0 ? own : (frame?.fcu ?? null);
    const rows = [], unknown = [];
    let used = 0;
    for (const m of gun?.system?.installed ?? []) {
      if (m?.flags?.The2ndChumming3e?.integral === true) continue;
      const tag = m?.flags?.The2ndChumming3e?.gunsmith;
      const ref = tag?.key ? { key: tag.key, choice: tag.choice } : Gunsmithing.modOf(m);
      if (!ref) { unknown.push(m?.name ?? '?'); continue; }
      const fcu = Gunsmithing.fcuOf(ref, { permanent: tag?.permanent === true });
      used -= Math.min(0, fcu);
      rows.push({ id: m?._id ?? null, name: m?.name ?? '?', fcu });
    }
    used = r2(used);
    return { base, used, left: base === null ? null : r2(base - used), rows, unknown, source: Number.isFinite(own) && own > 0 ? 'gun' : frame ? `the ${frame.name} frame` : '' };
  },

  /** Warnings for installing `mod` (item data) into `gun` — FCU left, the frame's mounts and lists; never a refusal. */
  installWarnings(gun, mod) {
    const ref = mod?.flags?.The2ndChumming3e?.gunsmith?.key ? mod.flags.The2ndChumming3e.gunsmith : Gunsmithing.modOf(mod);
    if (!ref) return [];
    const def = MODIFICATIONS[ref.key];
    const out = [];
    const f = Gunsmithing.gunFcu(gun);
    const cost = -Math.min(0, Gunsmithing.fcuOf(ref, { permanent: ref.permanent === true }));
    if (f.base !== null && cost > 0 && Gunsmithing.fcuOverrun(f.base, f.used + cost)) {
      out.push(`${def.name} needs ${r2(cost)} FCU; ${gun?.name ?? 'the gun'} has ${r2(f.left)} left of ${r2(f.base)} (CC p.80: there must be enough FCU, or something comes off).`);
    }
    const frameKey = Gunsmithing.frameOfCategory(gun?.system?.category);
    if (frameKey && def.onlyFrames && !def.onlyFrames.includes(frameKey)) out.push(`${def.name} is not for the ${FRAMES[frameKey].name} (CC pp.80-84).`);
    if (frameKey && def.notFrames?.includes(frameKey)) out.push(`${def.name} cannot go on the ${FRAMES[frameKey].name} (CC pp.80-84).`);
    if (def.kitTnPenalty) out.push(`${def.name}: if a kit was used instead of a shop, +${def.kitTnPenalty} to every target number with the gun (CC p.83).`);
    return out;
  },

  /**
   * What putting `mod` into a stock gun costs when the item has NO price of its own — the unlisted modification: DP × 8, no
   * Street Index (CC p.80; a listed accessory uses its own price, CC p.79). Null when the mod is priced or unknown.
   * `{ nuyen, dp, def, ref }`.
   */
  unlistedPrice(gun, mod) {
    if (num(mod?.system?.cost) > 0) return null;
    const ref = mod?.flags?.The2ndChumming3e?.gunsmith?.key ? mod.flags.The2ndChumming3e.gunsmith : Gunsmithing.modOf(mod);
    if (!ref) return null;
    const frameKey = Gunsmithing.frameOfCategory(gun?.system?.category) ?? 'smg';
    const dp = Gunsmithing.dpOf(ref, { choice: ref.choice, frame: frameKey, rounds: ref.rounds });
    return { nuyen: dp * CUSTOM_MARKUP, dp, def: MODIFICATIONS[ref.key], ref };
  },

  /**
   * The install test for a mod: `{ skills, tn, baseHours, shop }` from the table (CC p.79). `shop` is the parts-search side.
   * The B/R skill: "(Weapon) B/R" resolves to the gun's own (`ModRemoval.skillFor`, the caller passes it as `weaponSkill`);
   * two skills listed means two tests (CC p.80) — both are returned.
   */
  installTest(mod, weaponSkill = '') {
    const ref = mod?.flags?.The2ndChumming3e?.gunsmith?.key ? mod.flags.The2ndChumming3e.gunsmith : Gunsmithing.modOf(mod);
    const def = ref && MODIFICATIONS[ref.key];
    if (!def) return null;
    return { key: ref.key, name: def.name, skills: def.skills.map(k => (k === 'Weapon B/R' ? (weaponSkill || 'Weapon B/R') : `${k} B/R`.replace(' B/R B/R', ' B/R'))),
      tn: def.tn, baseHours: def.baseHours, tools: def.tools };
  },

  /**
   * The design as the item a gun is made of: `{ system, installed[], name }` plain data (no Foundry). Options are built into
   * the figures (power, mode, concealability, weight, RC, ammo); each design modification becomes an installed entry flagged
   * `integral` (shown, never counted — the figures already include it) and `gunsmith` (its key, for FCU). Price is DPV × 5
   * (CC p.78); Availability and Street Index are the GM's (CC p.78), so they are left blank.
   */
  buildItem(design, { newId } = {}) {
    const r = Gunsmithing.designCost(design);
    const frame = FRAMES[design?.frame];
    if (!frame) return { item: null, ...r };
    const modeOpt = (design.options ?? []).find(o => o.key === 'firingMode');
    const loadOpt = (design.options ?? []).find(o => o.key === 'ammoLoading');
    const modes = modeOpt?.choice ? modeList(modeOpt.choice) : frame.modes;
    const load = loadOpt?.choice ?? LOAD_OF[frame.load];
    const loadCode = { belt: 'belt', break: 'b', clip: 'c', cylinder: 'cy', magazine: 'm' }[load] ?? 'c';
    const extra = num((design.options ?? []).find(o => o.key === 'improvedAmmoCapacity')?.level);
    const cap = load === 'break' ? 1 : (frame.ammo === 0 ? 0 : (loadOpt && load !== LOAD_OF[frame.load] && load !== 'belt' ? 4 : frame.ammo)) + extra;
    const mods = design.mods ?? [];
    const has = k => mods.some(m => asKey(m) === k);
    const installed = mods.map((m, i) => {
      const def = modOf(m);
      const ch = choiceOf(def, m.choice);
      const mount = { barrel: 'Barrel', under: 'Under', 'top|under': 'Top/Under' }[def?.mount] ?? '';
      return { _id: newId ? newId() : `gs${i}`, name: `${def?.name ?? asKey(m)}${ch && m.choice ? ` (${m.choice})` : ''} (Weapon)`, type: 'gear', img: 'icons/svg/item-bag.svg',
        system: { modFor: 'weapon', mount, weight: num(ch?.weight ?? def?.weight), cost: Gunsmithing.dpOf(m, { frame: design.frame }) * DESIGN_MARKUP, rating: null, bookPage: 'cc.80', modifiers: [] },
        flags: { The2ndChumming3e: { integral: true, gunsmith: { key: asKey(m), ...(m.choice ? { choice: m.choice } : {}), ...(m.rounds ? { rounds: m.rounds } : {}), permanent: m.permanent ?? true } } } };
    });
    const item = {
      name: design.name || `Custom ${frame.name}`, type: 'firearm', img: 'icons/svg/item-bag.svg',
      system: { category: Object.entries(FRAME_OF_CATEGORY).find(([, k]) => k === design.frame)?.[0] ?? '',
        damage: `${r.power}${frame.stun ? 'S' : frame.damage}`, mode: modes.join('/'), concealability: r.conceal == null ? '' : String(r.conceal),
        ammunition: `${cap}(${loadCode})`, weight: r.weight, cost: r.nuyen, availability: '', streetIndex: '', legality: '',
        recoilMod: r.rc, smartgun: has('smartgunInternal') || has('smartgunExternal'), laserSight: has('laserSight'),
        fcu: r.fcu.base, installed, bookPage: 'cc.78',
        notes: `Designed from the ${frame.name} frame: ${r.dpv} DPV × ${DESIGN_MARKUP} (CC p.78). Availability and Street Index are the GM's.` },
    };
    return { item, ...r };
  },
};

/** A firearm category code → its frame (CC p.75); only the clear twins. */
export const FRAME_OF_CATEGORY = {
  HOPist: 'holdOut', LPist: 'lightPistol', MaPist: 'machinePistol', HPist: 'heavyPistol', VHP: 'heavyPistol', SMG: 'smg', ShtG: 'shotgun',
  Tasr: 'taser', SptR: 'sportRifle', AsRf: 'assaultRifle', Snip: 'sniperRifle', LMG: 'lmg', MMG: 'mmg', HMG: 'hmg', ACan: 'assaultCannon',
};
const ROMAN = { i: 'II', ii: 'II', iii: 'III', iv: 'IV', 2: 'II', 3: 'III', 4: 'IV' };
/** Item name → mod: `[regex on the lower-cased name, key, choice picker]`. */
const NAME_RULES = [
  [/^gas vent\s*(iv|iii|ii|[2-4])?\b/, 'gasVent', m => ROMAN[m[1]] ?? 'II'],
  [/^laser sight/, 'laserSight', (m, n) => (/high/.test(n) ? 'high' : 'low')],
  [/^smartgun.*internal|^smartlink.*internal|^internal smart/, 'smartgunInternal', (m, n) => (/(?:2|ii)\b/.test(n) ? 'sl2' : 'standard')],
  [/^smartgun.*external|^smartlink.*external|^external smart/, 'smartgunExternal', (m, n) => (/(?:2|ii)\b/.test(n) ? 'sl2' : 'standard')],
  [/^sound suppress/, 'soundSuppressor', null],
  [/^silencer/, 'silencer', null],
  [/^bipod/, 'bipod', null], [/^tripod/, 'tripod', null],
  [/^fore\s*grip/, 'foregrip', null],
  [/^shock (?:pads?|\/hip)|^hip pad/, 'shockHipPads', (m, n) => (/hip/.test(n) ? 'hip' : 'shock')],
  [/^range\s*finder/, 'rangeFinder', null],
  [/^ultrasound/, 'ultrasoundSight', null],
  [/^stock/, 'stocks', null],
];
