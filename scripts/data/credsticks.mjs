/**
 * Credstick grades and what a stick can pay · SR3 p.239 (TODO 391). Pure: no Foundry.
 *
 * The Credstick Table gives each registered stick a transaction ceiling: standard 5,000¥, silver 20,000¥, gold 200,000¥,
 * platinum 1,000,000¥, ebony unlimited. A certified stick is not registered and is worth the amount encoded on it, so it
 * has no ceiling of its own; a forged stick is a rated identity, not a grade.
 *
 * ⚠ **Warn, never refuse.** The system keeps one nuyen figure (`system.nuyen`) and sticks are props. This module only
 * names the best stick a character carries and whether a payment is above what that stick can pay; the purchase flow
 * shows it and the deal goes ahead if the GM and player say so.
 */

export const PAGE = 'SR3 p.239';

/** Highest transaction a stick can pay, in rising order. `null` = unlimited. */
export const GRADES = Object.freeze([
  Object.freeze({ key: 'standard', label: 'Standard', limit: 5000,    id: 'Passcode' }),
  Object.freeze({ key: 'silver',   label: 'Silver',   limit: 20000,   id: 'Fingerprint' }),
  Object.freeze({ key: 'gold',     label: 'Gold',     limit: 200000,  id: 'Voiceprint' }),
  Object.freeze({ key: 'platinum', label: 'Platinum', limit: 1000000, id: 'Retinal scan' }),
  Object.freeze({ key: 'ebony',    label: 'Ebony',    limit: null,    id: 'Cellular scan' }),
]);

const BY_KEY = Object.fromEntries(GRADES.map(g => [g.key, g]));
const NAME = /^\s*(standard|silver|gold|platinum|ebony)\s+cred\s?stick\b/i;
const fmt = n => `¥${Math.round(Number(n) || 0).toLocaleString('en-US')}`;

export const Credsticks = {
  PAGE, GRADES,

  /** The grade a gear item's name carries, or null (certified, forged, readers and checkers have none). */
  gradeOf(name) {
    const m = NAME.exec(String(name ?? ''));
    return m ? BY_KEY[m[1].toLowerCase()] : null;
  },

  /**
   * The best registered stick among `items` (anything with `name`, `type`, and optionally the `stored` flag).
   * Gear in storage is not on the character, so it does not count. A carried Certified Credstick is not graded and
   * is returned apart, as `certified`.
   * @returns {{grade: object|null, certified: boolean, count: number}}
   */
  best(items = []) {
    let grade = null, certified = false, count = 0;
    for (const it of items ?? []) {
      if (it?.type && it.type !== 'gear') continue;
      if (it?.getFlag?.('The2ndChumming3e', 'stored') === true || it?.flags?.The2ndChumming3e?.stored === true) continue;   // the stash is not on the character (TODO 113)
      const name = it?.name ?? '';
      if (/^\s*cert\.?(ified)?\s+cred\s?stick/i.test(name)) { certified = true; count++; continue; }
      const g = Credsticks.gradeOf(name);
      if (!g) continue;
      count++;
      if (!grade || Credsticks.rank(g) > Credsticks.rank(grade)) grade = g;
    }
    return { grade, certified, count };
  },

  rank(grade) {
    return GRADES.findIndex(g => g.key === grade?.key);
  },

  /** The lowest grade whose ceiling covers `amount`. */
  gradeFor(amount) {
    const a = Math.max(0, Math.round(Number(amount) || 0));
    return GRADES.find(g => g.limit == null || a <= g.limit) ?? GRADES[GRADES.length - 1];
  },

  /**
   * The line for a payment of `amount` by a character carrying `items`, or '' when nothing needs saying.
   * Silent when no registered stick is carried (cash, a bank, a certified stick: the book gives none a ceiling) and when
   * the best stick covers it, or a certified stick is carried (it is worth what was encoded on it).
   */
  warning(amount, items) {
    const a = Math.max(0, Math.round(Number(amount) || 0));
    const { grade, certified } = Credsticks.best(items);
    if (!grade || grade.limit == null || a <= grade.limit || certified) return '';
    const need = Credsticks.gradeFor(a);
    return `The best credstick carried is ${grade.label.toLowerCase()} (up to ${fmt(grade.limit)} a transaction, ${PAGE}); ${fmt(a)} needs ${/^[aeiou]/i.test(need.label) ? 'an' : 'a'} ${need.label.toLowerCase()} stick`
      + `${need.limit == null ? '' : ` (up to ${fmt(need.limit)})`}. The deal can still go ahead if the GM allows it, or be split into smaller payments.`;
  },
};
