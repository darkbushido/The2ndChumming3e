/**
 * The Sling Launcher · CC p.13 · TODO 413. **Pure.**
 *
 * > The launcher's range is the same as that of an aerodynamic grenade (SR3 p.119) and its payload scatters in
 * > the same way. Two characters may serve as anchor points, holding the ends while a third draws. Increase both
 * > the target number and the number of dice used to determine scatter by 1. Each character must meet the
 * > minimum Strength requirement; use the lowest Strength of the three characters for range.   — CC p.13 (paraphrased)
 *
 * It throws anything under a kilogram, grenades to water balloons ("Per object" damage): the payload is
 * the GM's. A grenade the character carries gives its Damage Code and blast; anything else is an object that
 * lands where it lands, and its effect is said, never applied. The skill is Projectile Weapons (TODO 411).
 */
export const SlingLauncher = {
  /** The Grenade Range Table row it uses (SR3 p.119) — and the scatter that goes with it. */
  GRENADE_TYPE: 'aerodynamic',
  /** The payload's weight limit, kilograms (CC p.13). */
  MAX_KG: 1,

  /** Is this item the Sling Launcher? A projectile on the `SL` code, or named for it ("Sling Launcher (for 3 STR)(SL)"). */
  is(item) {
    return item?.type === 'projectile'
      && (item?.system?.category === 'SL' || /\bsling[ -]?launcher\b/i.test(String(item?.name ?? '')));
  },

  /** Two characters holding the ends: +1 to the target number (CC p.13). */
  tnMod(anchored) {
    return anchored ? 1 : 0;
  },

  /** …and +1 scatter die. */
  scatterDice(base, anchored) {
    return Math.max(0, Number(base) || 0) + (anchored ? 1 : 0);
  },

  /** Extra dice only — what the roll carries into the scatter. */
  extraScatterDice(anchored) {
    return anchored ? 1 : 0;
  },

  /**
   * The Strength range is measured from: the lowest of the drawer and, when two characters anchor it, both of
   * them. A blank or zero is not a Strength. Null when none is given.
   */
  strength(drawer, anchors = [], anchored = false) {
    const all = [drawer, ...(anchored ? anchors : [])].map(Number).filter(n => Number.isFinite(n) && n > 0);
    return all.length ? Math.min(...all) : null;
  },

  /** The people below the weapon's Strength Minimum — `[{who:'drawer'|'anchor 1'|…, str}]`. Said, never refused. */
  short(strMin, drawer, anchors = [], anchored = false) {
    const min = Number(strMin) || 0;
    const people = [['drawer', drawer], ...(anchored ? anchors.map((s, i) => [`anchor ${i + 1}`, s]) : [])];
    return people.filter(([, s]) => Number(s) > 0 && Number(s) < min).map(([who, str]) => ({ who, str: Number(str) }));
  },

  /** The one-line summary for the roll dialog and the card. */
  setupNotes({ strMin, drawer, anchors = [], anchored = false }) {
    const out = [];
    const str = SlingLauncher.strength(drawer, anchors, anchored);
    if (anchored) out.push(`Two anchors: +1 target number and +1 scatter die; range uses the lowest Strength of the three (${str}) — CC p.13.`);
    for (const s of SlingLauncher.short(strMin, drawer, anchors, anchored)) {
      out.push(`⚠ The ${s.who} (Strength ${s.str}) is under the Strength Minimum ${strMin} (CC p.13).`);
    }
    return out;
  },
};
