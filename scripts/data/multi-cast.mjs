/**
 * Several spells in one Complex Action · SR3 p.181 (TODO 370).
 *
 * > "Spellcasters may, however, split their Sorcery and Spell Pool dice among multiple spells and cast them
 * > simultaneously with one Complex Action. The caster receives a +2 target number modifier for each extra spell
 * > to the Drain Resistance Test for all of the spells." … "The maximum number of spells a character can cast in
 * > a single Complex Action is equal to the Sorcery Skill Rating (at least one Sorcery die must be allocated to
 * > each spell cast)."
 *
 * The limits are warned about, never refused. The Spell Pool cap per test is `SpellPoolCap` (p.182).
 */
export const MultiCast = {
  /** The most spells one action may hold — the Sorcery Skill Rating, never less than one. */
  maxSpells(sorceryRating) {
    return Math.max(1, Math.floor(Number(sorceryRating) || 0));
  },

  /** +2 to EVERY spell's Drain Resistance TN for each spell beyond the first. */
  drainModifier(count) {
    return Math.max(0, Math.floor(Number(count) || 0) - 1) * 2;
  },

  /** A spell gets at least one Sorcery die. */
  dice(n) {
    return Math.max(1, Math.floor(Number(n) || 0));
  },

  /** What the plan breaks: `rows` = [{ name, dice, exclusive }], `sorceryDice` includes a specialisation. */
  warnings({ rows = [], sorceryRating = 0, sorceryDice = 0 } = {}) {
    const out = [];
    const max = MultiCast.maxSpells(sorceryRating);
    if (rows.length > max) out.push(`${rows.length} spells — at most ${max} in one action (Sorcery ${sorceryRating}, p.181)`);
    const total = rows.reduce((n, r) => n + MultiCast.dice(r.dice), 0);
    if (total > sorceryDice) out.push(`${total} Sorcery dice allocated — only ${sorceryDice} to split (p.181)`);
    if (rows.length > 1) {
      for (const r of rows.filter(r => r.exclusive)) {
        out.push(`${r.name} is exclusive — casting it is an Exclusive Action (p.160), not combined with other spells`);
      }
    }
    return out;
  },
};
