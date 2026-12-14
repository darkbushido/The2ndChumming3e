/**
 * What a resisted spell that deals no damage does · SR3 pp.183, 194-198 — TODO 384. **Pure — no Foundry.**
 *
 *   Net successes   the target's successes come off the caster's; none left = no effect (p.183).
 *   Threshold       "a number of successes required for the spell to function" (the manipulations): control
 *                   manipulations half the target's Willpower, round down (p.196); Ignite and Petrify half Body
 *                   (p.198); Cripple Limb half Body (MitS p.142); Shapechange and Transform half Body plus the
 *                   critter's Body difference (MitS p.148), which only the table knows.
 *
 * The card states the result and the spell's own line on what successes do; nothing is applied.
 */
import { SPELL_TEXT } from './spell-text.mjs';
import { textKey } from './spell-descriptions.mjs';

const BODY_NAMES = /^\s*(ignite|petrify|cripple limb)\b/i;
const CRITTER_NAMES = /^\s*(shapechange|transform)\s*$/i;

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plural = n => (n === 1 ? '' : 'es');

export const SpellResult = {
  /** Combat and Elemental spells stage damage, and so do Clout and Fling (p.197). Nothing else does. */
  isDamaging(category, name) {
    return /^\s*(combat|elemental)\s*$/i.test(String(category ?? ''))
      || /^\s*(clout|fling)\s*$/i.test(String(name ?? ''));
  },

  /**
   * The spell's Threshold against a target, or null when it has none. `attrs` = `{ willpower, body }`; a
   * missing one (a wall, a vehicle) leaves `value` null for the GM to work out.
   */
  threshold(name, category, attrs = {}) {
    const critter = CRITTER_NAMES.test(String(name ?? ''));
    let attr = null;
    if (critter || BODY_NAMES.test(String(name ?? ''))) attr = 'body';
    else if (/^\s*control\s*$/i.test(String(category ?? ''))) attr = 'willpower';
    if (!attr) return null;
    const rating = Number(attrs?.[attr]);
    return {
      value: rating > 0 ? Math.floor(rating / 2) : null,
      label: `half ${attr === 'body' ? 'Body' : 'Willpower'}`,
      plus: critter ? 'the critter’s unaugmented Body difference (MitS p.148)' : '',
    };
  },

  /** `resisted` (nothing left) · `below` (under the Threshold) · `takes`. */
  verdict(net, threshold) {
    if (!(net > 0)) return 'resisted';
    if (threshold?.value !== null && threshold?.value !== undefined && net < threshold.value) return 'below';
    return 'takes';
  },

  /** The spell's own words on its successes, with the printed page, or '' for a spell the table does not hold. */
  detail(name, bookPage) {
    const t = SPELL_TEXT[textKey(name, bookPage)];
    if (!t?.successes) return '';
    return `${esc(t.successes)}${t.page ? ` <em>· ${esc(t.page)}</em>` : ''}`;
  },

  thresholdWords(threshold) {
    if (!threshold) return '';
    const n = threshold.value === null ? 'the GM works it out' : threshold.value;
    return `Threshold ${n} (${threshold.label}${threshold.plus ? `, plus ${threshold.plus}` : ''})`;
  },

  /** The stated result for one target, as card markup. */
  html({ targetName, spellName, bookPage, net, threshold = null }) {
    const verdict = SpellResult.verdict(net, threshold);
    const who = esc(targetName), spell = esc(spellName || 'The spell');
    if (verdict === 'resisted') {
      return `<div class="sr-soak-result sr-soak-blocked">✨ ${who} resists ${spell} — no effect.</div>`;
    }
    if (verdict === 'below') {
      return `<div class="sr-soak-result sr-soak-blocked">✖ ${spell} fails on ${who}: net <strong>${net}</strong> is below the ${SpellResult.thresholdWords(threshold)}.</div>`;
    }
    const detail = SpellResult.detail(spellName, bookPage);
    return `<div class="sr-soak-result">🔮 net <strong>${net}</strong> success${plural(net)}: <strong>${spell}</strong> takes effect on ${who}.</div>`
      + (threshold ? `<div class="sr-roll-meta" style="font-size:11px">${SpellResult.thresholdWords(threshold)}</div>` : '')
      + (detail ? `<div class="sr-roll-meta" style="font-size:11px">${detail}</div>` : '');
  },
};
