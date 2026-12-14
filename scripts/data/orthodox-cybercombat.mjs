/**
 * Orthodox (SR3 core) cybercombat against icons — SR3 pp.221-227 · TODO 388. Pure.
 *
 * - **Attack Test:** the offensive utility's Rating (plus Hacking Pool) against the Cybercombat Target Numbers
 *   Table, read by the TARGET's status (Intruding or Legitimate) and the host's Security Code (p.224, p.226).
 *   IC rolls the host's Security Value.
 * - **There is no evasion test.** The icon that is hit makes a **Damage Resistance Test**: a persona its Bod, IC the
 *   host's Security Value, against the Power (p.226). The **Armor** utility lowers the Power (p.222, p.226) and
 *   **Hardening** does so against black IC only (p.206).
 * - **Staging:** compare the two totals; every 2 net successes move the Damage Level one step, up for the attacker,
 *   down for the target (p.226). Deadly is the top; below Light the icon takes nothing.
 * - Power is the program's Rating. An Attack utility's level is the one it was written with (L/M/S/D, p.221);
 *   IC's comes from the IC Damage Table by Security Code (p.224).
 * - Armor loses 1 Rating Point each time the icon takes damage (p.222).
 *
 * The maintainer's ruling (2026-12-14): Hacking Pool may be added to a persona's Bod test, capped at Bod (p.44,
 * p.207 bar it only from the Body/Willpower tests against gray or black IC damaging the decker).
 *
 * Matrix Defragged has its own cybercombat and uses none of this.
 */

export const LEVELS = ['L', 'M', 'S', 'D'];
export const BOXES = { L: 1, M: 3, S: 6, D: 10 };

/** Cybercombat Target Numbers Table (SR3 p.224): the TN to hit an icon of each status. */
export const TARGET_NUMBERS = {
  intruding:  { Blue: 6, Green: 5, Orange: 4, Red: 3 },
  legitimate: { Blue: 3, Green: 4, Orange: 5, Red: 6 },
};

/** IC Damage Table (SR3 p.224). */
export const IC_DAMAGE_LEVEL = { Blue: 'Moderate', Green: 'Moderate', Orange: 'Serious', Red: 'Serious' };

const whole = n => Math.max(0, Math.floor(Number(n) || 0));
const stagedIndex = (level, steps) => Math.min(LEVELS.length - 1, Math.max(0, LEVELS.indexOf(level)) + steps);

export const OrthodoxCybercombat = {
  LEVELS, BOXES, TARGET_NUMBERS, IC_DAMAGE_LEVEL,

  /** A code off the table (Black) reads 4: the GM edits it. */
  targetTN(code, status) {
    return TARGET_NUMBERS[status]?.[code] ?? 4;
  },

  icLevel(code) {
    return (IC_DAMAGE_LEVEL[code] ?? 'Moderate')[0];
  },

  /** "Attack (Serious)", "Attack-S" → 'S'; null when the name says nothing. */
  utilityLevel(name) {
    const m = /^\s*attack\s*[-( ]\s*(l|m|s|d)(?:ight|oderate|edium|erious|eadly)?\b/i.exec(String(name ?? ''));
    return m ? m[1].toUpperCase() : null;
  },

  /** The loaded Attack utilities that can be fired: `{ id, name, rating, level }`, best first. */
  attackPrograms(items) {
    return [...(items ?? [])]
      .filter(i => i.type === 'program' && /^\s*attack\b/i.test(i.name ?? '') && !i.system?.tarState && whole(i.system?.rating) > 0)
      .map(i => ({ id: i.id, name: i.name, rating: whole(i.system.rating), level: OrthodoxCybercombat.utilityLevel(i.name) ?? 'M' }))
      .sort((a, b) => b.rating - a.rating);
  },

  /** The best working Armor utility loaded, `{ id, rating }`, or null. */
  armorProgram(items) {
    const found = [...(items ?? [])]
      .filter(i => i.type === 'program' && /^\s*armou?r\b/i.test(i.name ?? '') && !i.system?.tarState && whole(i.system?.rating) > 0)
      .map(i => ({ id: i.id, rating: whole(i.system.rating) }))
      .sort((a, b) => b.rating - a.rating);
    return found[0] ?? null;
  },

  /** The Damage Resistance Test's TN. `hardening` is passed for black IC only (p.206). Never below 2. */
  resistTN({ power, armor = 0, hardening = 0 }) {
    return Math.max(2, whole(power) - whole(armor) - whole(hardening));
  },

  /** The Damage Level the attack's successes alone reach — black IC's test on the decker starts here (p.230). */
  stagedUp(level, atkHits) {
    return LEVELS[stagedIndex(level, Math.floor(whole(atkHits) / 2))];
  },

  /**
   * What the icon takes. An attack with no successes misses; a tie leaves the base level standing.
   * → { hit, damaged, level, stages, boxes } — `stages` is signed (+ up, − down).
   */
  resolve({ atkHits, resHits, level }) {
    if (!whole(atkHits)) return { hit: false, damaged: false, level: null, stages: 0, boxes: 0 };
    const net = whole(atkHits) - whole(resHits);
    const stages = Math.sign(net) * Math.floor(Math.abs(net) / 2) || 0;
    const damaged = Math.max(0, LEVELS.indexOf(level)) + stages >= 0;
    const out = damaged ? LEVELS[stagedIndex(level, stages)] : null;
    return { hit: true, damaged, level: out, stages, boxes: out ? BOXES[out] : 0 };
  },

  /** Armor after a hit that got through. */
  degradedArmor(rating) {
    return Math.max(0, whole(rating) - 1);
  },
};
