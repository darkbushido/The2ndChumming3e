/**
 * The Orthodox decker's interface: pure DNI, the reality filter and trodes · Matrix pp.18-21 (TODO 441, the interface part). Pure.
 *
 * ⚠ Orthodox only; Matrix Defragged never calls this. Every effect is a plain tick on the Orthodox Matrix tab
 * (`system.orthodoxDeck.*`), off unless ticked or matched by an item the actor owns, so a decker with nothing ticked rolls
 * exactly as before.
 *
 * - Matrix Initiative is VR-Hot only (the maintainer's ruling, 2026-11-07). The book would also give pure DNI's Intelligence,
 *   the reality filter and trodes to a cold ASIST user (Matrix pp.18-20); the ruling stands.
 * - Pure DNI (p.18): Intelligence is the Matrix Reaction; hot ASIST adds +2 Reaction and +1D6.
 * - Reality filter (p.19-20): +2 Matrix Reaction and +1D6; while on, the effective MPCP is 1 lower. One made for someone else
 *   gives no bonus and +2 to target numbers.
 * - Trodes (p.18): Matrix Reaction halved (round down, minimum 1) and at most 2D6. Read here as halving the Reaction after
 *   every bonus, before any wound penalty.
 * - Response Increase (p.20): +2 and +1D6 a level, cumulative with the two above.
 * - ICCM biofeedback filter (p.21, p.109): −2 on the jack-out Willpower Test; against black IC (lethal or non-lethal) and
 *   sparky IC, a Damage Resistance Test with Body AND one with Willpower, the better one used. No help against what
 *   psychotropic IC does to the mind.
 * - RAS override (p.19): jacked in through ASIST (VR), +8 to physical actions and Perception Tests. With the override left
 *   out or disconnected: +8 Perception and +4 to every other test, in the Matrix and out of it. Damage Resistance is never
 *   modified here. The number is pre-filled and named; the player edits the target number as they like.
 */

const whole = n => Math.max(0, Math.floor(Number(n) || 0));
const VR = new Set(['VR-Cold', 'VR-Hot']);

/** The attributes whose tests (and whose linked skills') are physical actions. */
const PHYSICAL = new Set(['body', 'quickness', 'strength', 'reaction']);

export const OrthodoxAsist = {
  /** Is this mode an ASIST one (virtual reality)? Tortoise and AR have no simsense interface to tune. */
  inVR(mode) {
    return VR.has(String(mode ?? ''));
  },

  /**
   * The ticks, each a plain yes or no. A tick never saved (`null`) follows what the actor owns: `itemNames` is the names of
   * the actor's items. A saved tick always wins, so the player can turn a pre-tick off.
   */
  flags(system, itemNames = []) {
    const d = system?.orthodoxDeck ?? {};
    const has = re => (itemNames ?? []).some(n => re.test(String(n ?? '')));
    return {
      pureDNI:        d.pureDNI === true,
      realityFilter:  d.realityFilter ?? has(/reality filter/i),
      filterBorrowed: d.filterBorrowed === true,
      // A "Trode Jack" is a connector, not the net; a datajack owner is taken to plug in that way.
      trodes:         d.trodes ?? (has(/\btrodes?\b(?!\s*jack)/i) && !has(/datajack/i)),
      iccm:           d.iccm ?? has(/iccm/i),
      noRas:          d.noRas === true,
    };
  },

  flagsOf(actor) {
    return OrthodoxAsist.flags(actor?.system, Array.from(actor?.items ?? [], i => i.name));
  },

  /**
   * VR-Hot Matrix Initiative before wound modifiers. `reaction` is the natural Reaction (wired reflexes excluded, SR3 p.223).
   * → { reaction, dice, lines } where each line names one effect.
   */
  initiative({ reaction = 0, intelligence = 0, response = 0, flags = {} } = {}) {
    const resp = whole(response);
    const lines = [flags.pureDNI
      ? `Pure DNI: Intelligence ${whole(intelligence)} as Matrix Reaction (Matrix p.18)`
      : `Reaction ${whole(reaction)}`];
    let value = flags.pureDNI ? whole(intelligence) : whole(reaction);
    let dice = 1;
    if (resp) {
      value += 2 * resp; dice += resp;
      lines.push(`Response Increase ${resp}: +${2 * resp}, +${resp}D6`);
    }
    if (flags.pureDNI) {
      value += 2; dice += 1;
      lines.push('Pure DNI on hot ASIST: +2, +1D6 (Matrix p.18)');
    }
    if (flags.realityFilter) {
      if (flags.filterBorrowed) lines.push('Reality filter made for someone else: no bonus, +2 TN (Matrix p.20)');
      else {
        value += 2; dice += 1;
        lines.push('Reality filter: +2, +1D6 (Matrix p.20)');
      }
    }
    if (flags.trodes) {
      value = Math.max(1, Math.floor(value / 2));
      dice = Math.min(dice, 2);
      lines.push(`Trodes: Reaction halved to ${value}, at most 2D6 (Matrix p.18)`);
    }
    return { reaction: value, dice, lines };
  },

  /** The MPCP while a reality filter runs (p.20): one lower. `null` (no deck) stays null. */
  effectiveMpcp(mpcp, filterOn) {
    if (mpcp === null || mpcp === undefined) return mpcp;
    return filterOn ? Math.max(0, Number(mpcp) - 1) : mpcp;
  },

  /** The attributes a black IC or sparky hit is resisted with: the usual one, or both with an ICCM filter (p.21, p.109). */
  resistAttrs(usual, iccm) {
    return iccm ? ['body', 'willpower'] : [usual];
  },

  /**
   * The jack-out test after a black IC hit: Willpower against the IC's Rating (+2 with the icon down, SR3 p.230), −2 with
   * an ICCM filter (p.21). `extra` is the decker's wounds and standing modifiers. → { tn, lines }
   */
  jackOutTN({ rating = 0, iconDown = false, iccm = false, extra = 0 } = {}) {
    const lines = [`IC Rating ${whole(rating)}`];
    let tn = whole(rating);
    if (iconDown) { tn += 2; lines.push('Icon down +2 (SR3 p.230)'); }
    if (iccm) { tn -= 2; lines.push('ICCM filter −2 (Matrix p.21)'); }
    return { tn: Math.max(2, tn + (Number(extra) || 0)), lines };
  },

  /** Which kind of test an attribute (or a skill's linked attribute) makes. */
  kindOf(attribute) {
    return PHYSICAL.has(String(attribute ?? '').toLowerCase()) ? 'physical' : 'mental';
  },

  /**
   * What the RAS override (or its absence) adds · Matrix p.19. `kind` is 'physical', 'perception' or 'mental' (anything
   * else). Only an Orthodox decker in VR. → { mod, note }
   */
  ras({ ruleset, mode, noRas = false, kind = 'physical' } = {}) {
    if (ruleset !== 'orthodox' || !OrthodoxAsist.inVR(mode)) return { mod: 0, note: '' };
    const mod = kind === 'perception' ? 8 : noRas ? 4 : kind === 'physical' ? 8 : 0;
    if (!mod) return { mod: 0, note: '' };
    return { mod, note: noRas ? `No RAS override +${mod} (Matrix p.19)` : `RAS override +${mod} (Matrix p.19)` };
  },

  /** What the interface adds to a test in the Matrix. → { mod, note } */
  matrixTN(flags, mode) {
    const parts = [];
    let mod = 0;
    if (OrthodoxAsist.inVR(mode) && flags?.realityFilter && flags?.filterBorrowed) {
      mod += 2;
      parts.push('Borrowed reality filter +2 (Matrix p.20)');
    }
    if (OrthodoxAsist.inVR(mode) && flags?.noRas) {
      mod += 4;
      parts.push('No RAS override +4 (Matrix p.19)');
    }
    return { mod, note: parts.join(', ') };
  },
};
