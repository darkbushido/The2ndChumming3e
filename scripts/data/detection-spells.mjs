/**
 * Detection spells · SR3 pp.182, 191-192 — TODO 230. **Pure — no Foundry.**
 *
 *   Range      "multiply the spell's Force by the caster's Magic Attribute for the distance in meters" (p.191).
 *   Results    the Detection Spell Results table (p.192): 1 general · 2 minor inaccuracies · 3 minor gaps · 4 accurate.
 *   The roll   "the gamemaster, not the player, rolls the dice … secretly"; on a failed test "you learn nothing";
 *              on all ones "the gamemaster lies" (p.182).
 *   Resisting  "Anyone who is not voluntarily being detected … may make a Spell Resistance Test using Willpower" (p.191).
 *
 *   Extended    "To turn any detection spell … into an Extended Sense … version, increase the Drain Level …
 *               by one level" — the range becomes Force × Magic × 10 (MitS p.140; p.56 says area sense only:
 *               the maintainer took p.140, TODO 383).
 *   Line of sight  a touch-range detection spell made to work "within line of sight": Drain Level +1 (MitS p.140).
 *
 * The Target Number table itself (in sight 4 · out of sight 6 · another plane 10 · + Force) is `SpellTarget`.
 */

/** The Detection Spell Results table · SR3 p.192. The last row covers 4 and more. */
export const RESULT_ROWS = [
  { successes: 1, text: 'Only general knowledge, no details.' },
  { successes: 2, text: 'Detailed information, but some minor parts are inaccurate.' },
  { successes: 3, text: 'All details are accurate, but minor parts are obscure or missing.' },
  { successes: 4, text: 'Accurate and detailed information.' },
];

/** A failed test (p.182). */
export const NOTHING = 'You learn nothing.';

export const DetectionSpells = {
  RESULT_ROWS, NOTHING,

  /** Is this a Detection-category spell? */
  is(category) {
    return /^\s*detection\s*$/i.test(String(category ?? ''));
  },

  /**
   * Does this spell take the new-sense cast (a subject, then what is detected) and may the GM roll it in secret?
   * Every Detection spell but Combat Sense, whose successes are Combat Pool dice the player has to know (p.192).
   */
  takesSense(category, name) {
    return DetectionSpells.is(category) && !/^\s*combat sense/i.test(String(name ?? ''));
  },

  /** How far the new sense reaches: Force × Magic metres (p.191), ten times that for Extended Sense. */
  range(force, magic, extended = false) {
    return Math.max(0, Math.trunc(Number(force) || 0)) * Math.max(0, Math.trunc(Number(magic) || 0))
      * (extended ? 10 : 1);
  },

  /** Was this spell learned as Extended Sense? Combat Sense has no sense range to extend. */
  isExtended(spell) {
    return !!spell?.system?.extendedSense && DetectionSpells.takesSense(spell.system.category, spell.name);
  },

  /** Is there a touch to do without? Only a touch-range Detection spell (MitS p.140). */
  takesLOS(category, range) {
    return DetectionSpells.is(category) && /^\s*T/i.test(String(range ?? ''));
  },

  isLOS(spell) {
    return !!spell?.system?.senseLOS && DetectionSpells.takesLOS(spell.system.category, spell.system.range);
  },

  /** The Range it is cast at: the line-of-sight version of "T/D" is "LOS/D", with cover and visibility (p.182). */
  castRange(range, los) {
    return los ? String(range ?? '').replace(/^\s*T/i, 'LOS') : String(range ?? '');
  },

  /**
   * The drain code with its Drain Level raised `steps` levels; past Deadly each is +2 Power (p.191). Reads the
   * detection spells' form, "+1(M)". `null` = a code it cannot read, to be raised by hand.
   */
  drain(drainStr, steps) {
    const code = String(drainStr ?? '').trim();
    if (!steps) return code;
    const m = /^([+-]?\d+)?\s*\(\s*([LMSD])\s*\)$/i.exec(code);
    if (!m) return null;
    const LEVELS = ['L', 'M', 'S', 'D'];
    const raw = LEVELS.indexOf(m[2].toUpperCase()) + steps;
    const power = (parseInt(m[1]) || 0) + Math.max(0, raw - 3) * 2;
    return `${power ? `${power > 0 ? '+' : ''}${power}` : ''}(${LEVELS[Math.min(3, raw)]})`;
  },

  /** An area sense (Range "T/A") looks every way at once, so everything in range is a potential target. */
  isArea(rangeCode) {
    return /\/\s*A\b|\(A\)/i.test(String(rangeCode ?? ''));
  },

  /** `null` = the distance cannot be measured (no canvas, no token). */
  inRange(distance, metres) {
    if (distance === null || distance === undefined || !Number.isFinite(Number(distance))) return null;
    return Number(distance) <= metres;
  },

  /**
   * The rows of a target picker: each candidate with `inRange` and whether it starts ticked. An area sense ticks
   * what is in range; a directional one ticks nothing. Out of range is listed, never ticked, never refused.
   */
  targetRows(candidates, metres, area) {
    const rows = (candidates ?? []).map(c => {
      const inRange = DetectionSpells.inRange(c.distance, metres);
      return { ...c, inRange, ticked: !!area && inRange === true };
    });
    const rank = r => (r.inRange === true ? 0 : r.inRange === null ? 1 : 2);
    return rows.sort((a, b) => rank(a) - rank(b) || (a.distance ?? 0) - (b.distance ?? 0));
  },

  /** What is left after the target's Spell Resistance Test. */
  net(castHits, resistHits) {
    return Math.max(0, (Number(castHits) || 0) - (Number(resistHits) || 0));
  },

  /** The Results table line for a number of successes; none = nothing learned. */
  resultText(successes) {
    const n = Math.trunc(Number(successes) || 0);
    if (n <= 0) return NOTHING;
    return RESULT_ROWS[Math.min(n, RESULT_ROWS.length) - 1].text;
  },

  /**
   * What the GM's Reveal box starts with. On all ones the GM lies (p.182), so it starts EMPTY — anything
   * pre-filled would give the lie away or tell the truth.
   */
  revealText({ successes = 0, glitch = false } = {}) {
    return glitch ? '' : DetectionSpells.resultText(successes);
  },

  /** The one TN the dice roll at: the hardest of the targets', or the spell's own with nothing targeted. */
  rollTN(targetTNs, fallback) {
    const tns = (targetTNs ?? []).filter(n => Number.isFinite(n));
    return Math.max(2, tns.length ? Math.max(...tns) : (Number(fallback) || 2));
  },
};
