/**
 * Matrix Defragged v2 — pure rules found wrong by the 0.6.3 rules check (TODO 121).
 *
 * **Hacking Pool · MDF p.11:** *"Intelligence + (MPCP Rating /3 rounded down)"* — the whole Intelligence,
 * plus a third of the MPCP. ⚠ Not SR3 core's ⌊(Intelligence + MPCP) ÷ 3⌋ (SR3 p.207), which the Orthodox
 * ruleset keeps; the Defragged pool used it until 0.6.3, giving INT 4 / MPCP 8 four dice instead of six.
 *
 * **Matrix Condition Monitor · MDF p.12:** the table (a graphic; read from the page image) marks
 * **+1 TN at box 1, +2 at box 3, +3 at box 6, +4 at box 10**. The code had +1/+2/+3 at 3/6/8.
 *
 * Pure: no Foundry globals.
 */

const whole = n => Math.max(0, Math.floor(Number(n) || 0));

export const MdfRules = {
  /** Every icon's Matrix Condition Monitor has ten boxes, IC and agents included (MDF pp.12, 26, 36). */
  ICON_BOXES: 10,

  /** Tortoise ('TRM') adds +2 to every test to run the Matrix or fight in it (MDF pp.10, 15). */
  tortoisePenalty(userMode) {
    return userMode === 'TRM' ? 2 : 0;
  },

  /**
   * Does a node prompt roll Hacking (against the Threshold, with Overwatch) rather than Computer? The shipped
   * Reboot Node prompt has its Overwatch flag off on existing hosts, so it is recognised by name (MDF p.19).
   */
  isHackingPrompt(prompt) {
    if (prompt?.overwatchOnFail) return true;
    return prompt?.name === 'Reboot Node' && /passcodes or hacking/i.test(prompt?.test ?? '');
  },

  /** Successes of an icon's Cybercombat dice against `tn`, sixes rolled again (MDF p.26). */
  iconDefence(dice, tn, d6) {
    const faces = [];
    for (let i = 0; i < dice; i++) {
      let face = d6(), total = face;
      while (face === 6 && total < tn) { face = d6(); total += face; }
      faces.push(total);
    }
    return { faces, hits: faces.filter(f => f >= tn).length };
  },

  /**
   * The Security Tier an IC or agent takes when it is put on a host — its Initiative dice follow the host's (MDF p.36).
   * null when this update moves nothing, sets the tier itself, or the world is Orthodox.
   */
  deployTier(actor, changes, findHost, orthodox = false) {
    const id = changes?.system?.activeHostId;
    if (orthodox || (actor?.type !== 'ic' && actor?.type !== 'agent') || !id) return null;
    if (id === actor.system?.activeHostId || changes.system.hostSecurityTier !== undefined) return null;
    return findHost(id)?.system?.securityTierName || null;
  },

  /** An IC's or agent's cybercombat TN: base 4 plus its own condition monitor (MDF pp.12, 26). */
  iconTN(boxes) {
    return 4 + MdfRules.matrixCMPenalty(boxes);
  },

  /** Hacking Pool: Intelligence + ⌊MPCP ÷ 3⌋ (MDF p.11). */
  hackingPool(intelligence, mpcp) {
    return whole(intelligence) + Math.floor(whole(mpcp) / 3);
  },

  /** TN penalty from filled Matrix Condition Monitor boxes (MDF p.12). */
  matrixCMPenalty(boxes) {
    const b = whole(boxes);
    if (b >= 10) return 4;
    if (b >= 6)  return 3;
    if (b >= 3)  return 2;
    if (b >= 1)  return 1;
    return 0;
  },
};
