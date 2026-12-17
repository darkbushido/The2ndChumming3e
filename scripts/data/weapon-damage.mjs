/**
 * Damage to a weapon — a called shot at it, a blast, a drop · SR3 p.114, p.119, p.124-125; CC p.86 · TODO 367. **Pure.**
 *
 * ⚠ **The books print no rule for damaging a weapon.** Searched: SR3 (called shots p.114, Barriers p.124-125, Blast
 * against Barriers p.119) and the Cannon Companion (Disarming p.86, Fire p.98). What they do print:
 *  - a called shot may aim at "a specific sub-target on something vehicle-sized or larger" for +4, "the gamemaster
 *    decides if such a vulnerable spot is accessible" (p.114) — a hand-held weapon is smaller, so the GM's call;
 *  - an object is damaged by comparing the attack's Power with its Barrier Rating — twice it against a ranged attack,
 *    a melee attack or a blast — and reading the Barrier Effect Table (p.119, p.124-125);
 *  - a weapon knocked out of a hand by a Disarm "lands on the ground at his feet, but no damage is inflicted" (CC p.86).
 *
 * So the weapon is treated as a small barrier, with the rules above, and the GM clicks to record the result:
 *  - **Barrier Rating** — the Barrier Rating Table's Heavy Material, 6 (p.124), editable; each hit that damages it
 *    lowers it (the Barrier Effect Table). *The maintainer's ruling wanted: the number.*
 *  - **Out of action** at half its rating or less — the regular-door rule (p.125), applied by analogy. The weapon is
 *    marked `needsRepair`, part `frame`, at the barrel's 50% of the gun's cost (TODO 278).
 *  - **Dropped** does nothing by itself (CC p.86): no damage unless the GM names a Power.
 * Nothing is applied: the tool offers, the GM records.
 */
import { Barrier } from './barrier.mjs';

/** The rating a weapon starts with: the Barrier Rating Table's "Heavy Material" (SR3 p.124). */
const DEFAULT_RATING = 6;
/** …and Average Material, 4, for a weapon of wood, leather or plastic (the maintainer, 2026-12-17). */
const NONMETAL_RATING = 4;
/** Categories made of wood, cord or leather: bows and crossbows, slings, clubs, whips and flails. */
const NONMETAL_CATEGORIES = ['Bow', 'LCB', 'MCB', 'HCB', 'SL', 'CLB', 'WHP'];
const NONMETAL_NAME = /\b(bow|crossbow|sling|club|staff|staves|quarterstaff|stick|bat|baton|whip|flail|cudgel|nunchaku|nunchucks|bola|bolas|truncheon)s?\b/i;

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);

export const WeaponDamage = {
  DEFAULT_RATING,
  NONMETAL_RATING,

  /**
   * The rating an unhurt weapon starts with: 6 (Heavy Material), or 4 (Average Material) for a non-metal one — by category
   * (bows, crossbows, slings, clubs, whips) or name (staff, bat, baton…). The maintainer, 2026-12-17; editable per weapon.
   */
  defaultFor(item) {
    const cat = String(item?.system?.category ?? '');
    return NONMETAL_CATEGORIES.includes(cat) || NONMETAL_NAME.test(String(item?.name ?? '')) ? NONMETAL_RATING : DEFAULT_RATING;
  },

  /**
   * What can hurt a weapon. `attack` is the `Barrier.ATTACKS` kind its Power is read against (so ×2 for all three that
   * deal damage); `drop` has none — the book says a disarmed weapon takes no damage (CC p.86).
   */
  CAUSES: {
    calledShot: { label: 'Called shot at the weapon (ranged)', attack: 'ranged', page: 'SR3 p.114, p.125' },
    meleeShot:  { label: 'Called shot at the weapon (melee)',  attack: 'melee',  page: 'SR3 p.114, p.125' },
    blast:      { label: 'Caught in a blast',                  attack: 'blast',  page: 'SR3 p.119' },
    dropped:    { label: 'Dropped or knocked away',            attack: 'dropped', page: 'CC p.86' },
  },

  /** The Barrier multiplier for a cause: ×2 for a shot, a blow or a blast; ×1 for a drop. */
  multiplier(cause) {
    const attack = WeaponDamage.CAUSES[cause]?.attack;
    return attack && Barrier.ATTACKS[attack] ? Barrier.multiplier(attack) : 1;
  },

  /** Does a called shot's free-text sub-target name a weapon? ("their gun", "the pistol", "sword") — for the offer. */
  mentionsWeapon(text) {
    return /\b(weapon|gun|firearm|pistol|rifle|smg|shotgun|cannon|launcher|sword|blade|knife|katana|club|bat|axe|staff|bow|crossbow)s?\b/i
      .test(String(text ?? ''));
  },

  /** The damage record on a weapon (`flags.The2ndChumming3e.weaponDamage`), or null. */
  record(item) {
    const r = item?.flags?.The2ndChumming3e?.weaponDamage;
    return r && typeof r === 'object' ? r : null;
  },

  /** `{ base, reduced, current }` — the rating it started with, what has been taken off, and what is left. */
  rating(record) {
    const base = Math.max(1, Math.trunc(num(record?.base) || DEFAULT_RATING));
    const reduced = Math.min(base, Math.max(0, Math.trunc(num(record?.reduced))));
    return { base, reduced, current: base - reduced };
  },

  /**
   * One hit on a weapon. `record` is what it already has (null = unhurt); `base` a rating the GM sets for an unhurt one.
   * → `{ base, before, after, result, brReduction, holes, effectiveBR, outOfAction, nothing }`.
   * `result` is the Barrier Effect Table's row: `no_effect` | `damage` | `breach`. A weapon is out of action once its rating
   * is at half the starting one or less, and stays so; a hit that does nothing never puts one there.
   */
  assess({ power, cause = 'calledShot', record = null, base = null }) {
    const start = WeaponDamage.rating(base != null && !record ? { base } : record);
    const p = Math.max(0, Math.trunc(num(power)));
    const mult = WeaponDamage.multiplier(cause);
    // The table is read at the rating the cause is worth: Barrier.effect multiplies by its own attack kind, so a drop is read at ×1.
    const eff = Barrier.effect(p, start.current, WeaponDamage.CAUSES[cause]?.attack ?? 'dropped');
    const after = Math.max(0, start.current - eff.brReduction);
    const was = record?.outOfAction === true;
    const out = was || (eff.result !== 'no_effect' && after <= start.base / 2);
    return {
      base: start.base, before: start.current, after, result: eff.result, brReduction: eff.brReduction,
      holes: eff.holes, effectiveBR: eff.effectiveBR, multiplier: mult, outOfAction: out, nothing: eff.result === 'no_effect',
    };
  },

  /** The record to store after an assessment, with a log line of the hit. Never mutates the old one. */
  next(record, assessment, { cause, power, when = Date.now() } = {}) {
    const log = [...(Array.isArray(record?.log) ? record.log : []), { cause, power: Math.trunc(num(power)), after: assessment.after, when }];
    return { base: assessment.base, reduced: assessment.base - assessment.after, outOfAction: assessment.outOfAction, log };
  },

  /** The line for the sheet's chip: null when the weapon is unhurt. */
  chipText(record) {
    if (!record) return null;
    const r = WeaponDamage.rating(record);
    if (r.reduced === 0 && !record.outOfAction) return null;
    return record.outOfAction ? `out of action — Barrier Rating ${r.current}/${r.base}` : `damaged — Barrier Rating ${r.current}/${r.base}`;
  },

  /** The one-line statement for the card. */
  describe(a, { weapon = 'the weapon', cause = 'calledShot', power = 0 } = {}) {
    const c = WeaponDamage.CAUSES[cause];
    if (cause === 'dropped' && a.nothing) return `${weapon} dropped: no damage (CC p.86) — a disarmed weapon lands at the owner's feet.`;
    if (a.nothing) return `${weapon}: Power ${power} against Barrier Rating ${a.effectiveBR}${a.multiplier > 1 ? ` (${a.before} ×${a.multiplier})` : ''} — no effect, minor cosmetic damage (SR3 p.124).`;
    const hole = a.holes ? ` — ${a.holes} m of holes opened` : '';
    return `${weapon}: ${c?.label ?? cause}, Power ${power} against ${a.effectiveBR} — Barrier Rating ${a.before} → ${a.after}${hole}${a.outOfAction ? '. ⚠ It is out of action: half its rating or less (SR3 p.125, by analogy).' : '.'}`;
  },
};
