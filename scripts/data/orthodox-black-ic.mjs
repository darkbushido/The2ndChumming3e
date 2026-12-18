/**
 * Orthodox (SR3 core) Black IC — SR3 p.230 · TODO 128's remainder, built with the host run (TODO 120). Pure.
 *
 * - Black IC "fights like killer IC": its attack and damage code are the IC table's ((Rating) Moderate on Blue/Green,
 *   Serious on Orange/Red), staged up per 2 net successes — the existing Orthodox IC attack does that.
 * - **Every hit means TWO Resistance Tests**: the decker's own (Body for lethal; Willpower for non-lethal, which deals
 *   Mental/Stun damage), and the icon's (Bod, as against killer IC — the existing Matrix CM assign). **Hardening
 *   reduces the Power** of both; the **Hacking Pool may not be used** for the decker's test (Karma Pool may).
 * - After its first successful attack, jacking out is a **Complex Action and a Willpower (Black IC Rating) Test**, and the
 *   IC gets one more attack before the connection drops. With the icon down, the IC's Rating counts **+2**.
 * - Lethal overflow follows Physical damage; non-lethal can overflow into Physical; unconscious from non-lethal → the
 *   connection breaks. The GM reads those from the card — nothing here applies damage.
 */

export const BLACK_TYPES = ['Black IC (Lethal)', 'Black IC (Non-lethal)'];
export const PAGE = 'SR3 p.230';

const whole = n => Math.max(0, Math.floor(Number(n) || 0));

export const OrthodoxBlackIC = {
  BLACK_TYPES, PAGE,

  /** Is this Orthodox IC type black IC? → 'lethal' | 'nonlethal' | null */
  kind(type) {
    const t = String(type ?? '').toLowerCase();
    // Cerebropathic and psychotropic IC are variants of NON-lethal black IC (Matrix pp.107-108) — TODO 430.
    if (/cerebropathic|psychotropic/.test(t)) return 'nonlethal';
    if (!t.includes('black')) return null;
    return /non[\s-]?lethal/.test(t) ? 'nonlethal' : 'lethal';
  },

  /**
   * The decker's own Resistance Test after a black IC hit. `staged` = { power, level } from the attack.
   * → { resistAttr, isStun, power, level, noHackingPool: true }
   */
  deckerResist(kind, staged, hardening = 0) {
    const lethal = kind !== 'nonlethal';
    return {
      resistAttr: lethal ? 'body' : 'willpower',
      isStun: !lethal,
      power: Math.max(0, whole(staged?.power) - whole(hardening)),
      level: staged?.level ?? 'M',
      noHackingPool: true,
    };
  },

  /** The jack-out test once black IC has hit: Willpower against the IC's Rating (+2 while the icon is down). */
  jackOutTN(rating, iconDown = false) {
    return Math.max(2, whole(rating) + (iconDown ? 2 : 0));
  },
};
