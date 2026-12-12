/**
 * Orthodox (SR3 core) Tar Baby and Tar Pit IC — SR3 p.228, p.229-230 · TODO 372. Pure.
 *
 * - Both are REACTIVE: they act when the decker uses a utility of the type they were set to (operational,
 *   offensive, defensive or special). They do not attack completely passive utilities such as armor and sleaze.
 * - **Opposed Test** between the two ratings: the IC's Rating in dice against the utility's Rating, and the
 *   utility's Rating in dice against the IC's Rating. No damage, no pool, no Security Tally.
 * - **Tar Baby wins:** IC and utility both crash; Swap Memory loads a fresh copy.
 *   **Utility wins:** it is safe, and the GM makes a secret Sensor Test to see if the decker notices (p.209).
 *   A tie is not a win for the IC.
 * - **Tar Pit** works the same, but when it trashes a utility it makes a **Tar Pit Test** against the deck's
 *   MPCP, Hardening raising the TN. No successes: it was only a tar baby. Any success: every copy on the deck
 *   is corrupted until the decker jacks out and reloads it from outside the deck.
 * - The book names no dice for the Tar Pit Test; the maintainer ruled the **IC's Rating** (2026-12-12).
 *
 * Nothing here changes an actor: the cards announce and offer.
 */

export const TAR_TYPES = ['Tar Baby', 'Tar Pit'];
export const TARGET_TYPES = ['operational', 'offensive', 'defensive', 'special'];

/** A program item's category → the book's utility type. `special` has no category of its own. */
const CATEGORY_TYPE = { utility: 'operational', comms: 'operational', attack: 'offensive', defense: 'defensive' };

const whole = n => Math.max(0, Math.floor(Number(n) || 0));

export const OrthodoxTarIC = {
  TAR_TYPES, TARGET_TYPES,

  /** Is this Orthodox IC type tar IC? → 'baby' | 'pit' | null */
  kind(type) {
    const t = String(type ?? '').toLowerCase().replace(/[^a-z]/g, '');
    return t === 'tarbaby' ? 'baby' : t === 'tarpit' ? 'pit' : null;
  },

  /** Armor and sleaze are completely passive: tar IC does not attack them (p.228). */
  isPassive(name) {
    return /^\s*(armou?r|sleaze)\b/i.test(String(name ?? ''));
  },

  utilityType(category) {
    return CATEGORY_TYPE[String(category ?? '').toLowerCase()] ?? '';
  },

  /**
   * Why the IC would not go for this utility, or '' — a warning for the dialog, never a refusal.
   * `target` is the type the IC was set to ('' = not set).
   */
  mismatch(program, target) {
    if (OrthodoxTarIC.isPassive(program?.name)) return 'passive: tar IC ignores it';
    const type = OrthodoxTarIC.utilityType(program?.category);
    return target && type && type !== target ? `not ${target}` : '';
  },

  /** The two sides of the Opposed Test: each rolls its own Rating against the other's (TN 2 at least). */
  opposed(icRating, utilityRating) {
    const ic = Math.max(1, whole(icRating)), util = Math.max(1, whole(utilityRating));
    return { icDice: ic, icTN: Math.max(2, util), utilDice: util, utilTN: Math.max(2, ic) };
  },

  /** The IC has to WIN: a tie leaves the utility standing. */
  icWins(icHits, utilityHits) {
    return whole(icHits) > whole(utilityHits);
  },

  /** The Tar Pit Test: the IC's Rating in dice against MPCP, Hardening added to the TN (p.229-230). */
  pitTest(icRating, mpcp, hardening) {
    return { dice: Math.max(1, whole(icRating)), tn: Math.max(2, whole(mpcp) + whole(hardening)) };
  },

  /** One success corrupts every copy; none leaves it a tar baby. */
  pitCorrupts(successes) {
    return whole(successes) >= 1;
  },

  /** The ids to mark: a crash takes this copy, corruption every copy of the same program on the deck. */
  affected(programs, programId, state) {
    const hit = (programs ?? []).find(p => p.id === programId);
    if (!hit) return [];
    if (state !== 'corrupted') return [hit.id];
    const name = String(hit.name ?? '').trim().toLowerCase();
    return programs.filter(p => String(p.name ?? '').trim().toLowerCase() === name).map(p => p.id);
  },
};
