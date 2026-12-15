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
  stimpatch:  { label: 'stimpatch overuse', page: 'MitS p.31',
    note: 'More than one stimpatch in 24 hours: at the end of it, a Magic Test against the total of their ratings — no successes, a Magic Loss check.' },
  foci:       { label: 'focus addiction', page: 'MitS pp.45-46',
    note: 'An optional rule: a Combat Turn using more than twice Magic in foci Force calls for a Magic Test (TN half the Force); failing it is a check.' },
  quest:      { label: 'disrupted on an astral quest', page: 'MitS p.93',
    note: 'Knocked unconscious by Stun damage, or taking Deadly Physical damage, while questing: the astral form is disrupted and returns to the body, the quest fails, and the check is made "according to the standard rules".' },
  totem:      { label: 'straying from the totem\'s path', page: 'SR3 p.160, p.163',
    note: 'A shaman who ignores the totem\'s warnings and keeps straying loses a point of Magic — the gamemaster\'s call when it is time (SR3 p.163).' },
};

const plain = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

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

  /** Stimpatch day (MitS p.31): the Magic Test against the total of the ratings; no successes means the check. */
  stimpatchNeedsCheck(successes) { return !((Number(successes) || 0) >= 1); },

  /**
   * A stimpatch day's Magic Test (MitS p.31, TODO 424): the book tracks the total of the ratings "whenever an Awakened
   * character uses more than one stimpatch in a 24-hour period", and the Magic Test's target number is that total
   * (never under 2, SR3 p.112). One patch, or none, calls for no test — said, never refused.
   * @param {Array<number|string>} ratings  the rating of each stimpatch used in the 24 hours
   * @returns {{count: number, total: number, tn: number, required: boolean}}
   */
  stimpatchDay(ratings) {
    const list = (Array.isArray(ratings) ? ratings : []).map(r => Math.max(0, Math.floor(Number(r) || 0))).filter(r => r > 0);
    const total = list.reduce((a, b) => a + b, 0);
    return { count: list.length, total, tn: Math.max(2, total), required: list.length > 1 };
  },

  /** A comma- or space-separated list of ratings ("4, 6 3") as the dialog types it. */
  parseRatings(text) {
    return String(text ?? '').split(/[\s,;+]+/).map(x => Number(x)).filter(n => Number.isFinite(n) && n > 0);
  },

  /**
   * An astral form that takes Deadly Stun is disrupted (SR3 p.176): it must immediately check for Magic Loss.
   * Only a form on the astral plane — a projector. A dual being keeps its body, and a spirit has no Magic.
   */
  disrupts({ astral, isStun, level } = {}) {
    return !!astral && !!isStun && String(level ?? '').toUpperCase() === 'D';
  },

  /**
   * An astral quest's damage (MitS p.93): Stun that knocks the questor unconscious, or Deadly Physical, disrupts the
   * astral form and fails the quest, with the check made "according to the standard rules".
   */
  questDisrupts({ isStun, level, unconscious } = {}) {
    return isStun ? !!unconscious : String(level ?? '').toUpperCase() === 'D';
  },

  /**
   * The disruption line and button for a damage card (offered, never rolled): '' unless the damage disrupts and the
   * actor has Magic to lose. `ref` is an `actorRef`.
   */
  disruptionOffer({ astral, isStun, level, magicBase, ref, name = '' } = {}, esc = plain) {
    if (!MagicLoss.disrupts({ astral, isStun, level }) || !MagicLoss.checkable(magicBase)) return '';
    return `<div class="sr-soak-action"><div style="font-size:11px;color:var(--sr-amber)">⚠ ${esc(name)}'s astral form takes Deadly Stun and is disrupted: it returns to the body, unconscious, and must immediately check for Magic Loss (SR3 p.176).</div>${MagicLoss.buttonHtml('disruption', ref, esc)}</div>`;
  },

  /** The button a card offers (its class is wired in `sr3e.js`); `ref` is an `actorRef`. */
  buttonHtml(key, ref, esc = s => s) {
    const t = TRIGGERS[key];
    if (!t) return '';
    const payload = JSON.stringify({ actorId: ref, reason: key }).replace(/'/g, '&#39;');
    return `<button type="button" class="sr-magicloss-btn" data-payload='${payload}'>🎲 Magic Loss check — ${esc(t.label)} (${esc(t.page)})</button>`;
  },
};
