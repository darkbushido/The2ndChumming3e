/**
 * The Magic Loss check · SR3 p.160. Pure — no Foundry.
 *
 * > "When a check for Magic Loss is required, roll 2D6. If the total is less than or equal to your Magic
 * > Attribute, it drops by one point. Otherwise, there is no effect. A roll of 2 always indicates the loss of
 * > a Magic point."
 *
 * ⚠ The "roll of 2" clause is what makes the check bite at Magic 1 (and Magic 0 would never be checked): a
 * plain "≤ Magic" test would let a 2 slip past a Magic-1 character. Every Magic Loss check in the system goes
 * through here: the healing flow's, and every 🎲 button below (TODO 236).
 */

/**
 * What calls for the check (SR3 p.160 lists them; each carries its own page). The system never rolls it for the
 * player: a card offers the button, and the player (or the GM) clicks it.
 */
const TRIGGERS = {
  disruption: { label: 'disrupted in astral combat', page: 'SR3 p.176',
    note: 'Deadly stun damage to an astral form, or a Magic Attribute reduced to zero in astral combat, disrupts it — "must immediately check for Magic Loss".' },
  stimulants: { label: 'drug abuse', page: 'SR3 p.160; M&M p.109',
    note: 'Abusing the body with stimulants or other drugs (SR3 p.160); a month of an addiction with Body already at 1 (M&M p.109).' },
  stimpatch:  { label: 'stimpatch overuse', page: 'MitS p.30',
    note: 'More than one stimpatch in 24 hours: at the end of it, a Magic Test against the total of their ratings — no successes, a Magic Loss check.' },
  foci:       { label: 'focus addiction', page: 'MitS pp.45-46',
    note: 'An optional rule: a Combat Turn using more than twice Magic in foci Force calls for a Magic Test (TN half the Force); failing it is a check.' },
  totem:      { label: 'straying from the totem\'s path', page: 'SR3 p.160, p.163',
    note: 'A shaman who ignores the totem\'s warnings and keeps straying loses a point of Magic — the gamemaster\'s call when it is time (SR3 p.163).' },
};

export const MagicLoss = {
  TRIGGERS,

  /** Does this 2D6 total cost a point of Magic? */
  lost(roll, magic) {
    const r = Number(roll) || 0;
    if (r === 2) return true;                 // p.160: "A roll of 2 always indicates the loss of a Magic point."
    return r <= (Number(magic) || 0);         // p.160: "less than or equal to your Magic Attribute"
  },

  /** The trigger's entry, or null for one the book does not name. */
  trigger(key) { return TRIGGERS[key] ?? null; },

  /** Does an Awakened character with this Magic Attribute ever need the check? Magic 0 has nothing to lose. */
  checkable(magicBase) { return (Number(magicBase) || 0) > 0; },

  /** Stimpatch day (MitS p.30): the Magic Test against the total of the ratings; no successes means the check. */
  stimpatchNeedsCheck(successes) { return !((Number(successes) || 0) >= 1); },

  /** The button a card offers (its class is wired in `sr3e.js`); `ref` is an `actorRef`. */
  buttonHtml(key, ref, esc = s => s) {
    const t = TRIGGERS[key];
    if (!t) return '';
    const payload = JSON.stringify({ actorId: ref, reason: key }).replace(/'/g, '&#39;');
    return `<button type="button" class="sr-magicloss-btn" data-payload='${payload}'>🎲 Magic Loss check — ${esc(t.label)} (${esc(t.page)})</button>`;
  },
};
