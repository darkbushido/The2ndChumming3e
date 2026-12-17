/**
 * The Karma award table · TODO 232 · *SR3 p.242, p.244*
 *
 * Pure rules — no Foundry. The book names what Karma is awarded FOR and gives numbers only for the
 * individual awards. Settled reading (checked against the printed pages):
 *  - TEAM Karma (p.242, p.244): each SURVIVING member gets Karma for staying alive, for succeeding at the
 *    mission and for the degree of danger. ⚠ The book prints NO amounts for these three — so they are
 *    the GM's numbers, never defaulted from invented ones.
 *  - INDIVIDUAL Karma (p.244): good roleplaying 1 (excellent 2); guts 1 (particularly heroic 2); smarts "at least
 *    1"; motivation 1; right place / right time 1; surprise 1; humour and drama 1.
 *  - An amazing run can earn one character up to 10 or 12; more than 12 for one adventure is "highly unlikely" —
 *    a warning, never a ceiling.
 * The total is a SUGGESTION the GM edits; nothing here applies anything.
 */

const int = v => { const n = Math.trunc(Number(v)); return Number.isFinite(n) ? n : 0; };

export const KarmaAward = {
  /** The three team criteria. Amounts are the GM's (the book gives none). */
  TEAM: Object.freeze([
    { id: 'survival', label: 'Survival', hint: 'staying alive' },
    { id: 'success',  label: 'Success',  hint: 'succeeding at the mission' },
    { id: 'danger',   label: 'Danger',   hint: 'the degree of danger in the mission' },
  ]),

  /**
   * The individual table. `values` are the book's amounts, lowest first; `open` means "at least" (the
   * GM may give more). One tick-box per value would double count, so a row takes ONE of its values.
   */
  INDIVIDUAL: Object.freeze([
    { id: 'roleplaying', label: 'Good roleplaying', values: [1, 2], names: ['mostly stayed in character', 'excellent'] },
    { id: 'guts',        label: 'Guts',             values: [1, 2], names: ['brave / effective fighting', 'particularly heroic'] },
    { id: 'smarts',      label: 'Smarts',           values: [1],    open: true, names: ['clever plan, clue or scam, knowing when to run'] },
    { id: 'motivation',  label: 'Motivation',       values: [1],    names: ['drove the storyline'] },
    { id: 'place',       label: 'Right place / right time', values: [1], names: ['the vital skill, not known in advance'] },
    { id: 'surprise',    label: 'Surprise',         values: [1],    names: ['a strategy that foiled the GM'] },
    { id: 'humour',      label: 'Humour and drama', values: [1],    names: ['in character'] },
  ]),

  /** An amazing run, "up to 10 or 12" (p.244); past this is "highly unlikely". */
  AMAZING: 10,
  CEILING: 12,

  /** The book's value for a row's pick (0 = none, 1 = first value, 2 = second). Unknown rows / picks are 0. */
  rowValue(rowId, pick) {
    const row = KarmaAward.INDIVIDUAL.find(r => r.id === rowId);
    const p = int(pick);
    return row && p >= 1 && p <= row.values.length ? row.values[p - 1] : 0;
  },

  /** Team Karma each surviving member gets: the GM's three numbers added (never negative). */
  team(amounts = {}) {
    return KarmaAward.TEAM.reduce((s, c) => s + Math.max(0, int(amounts?.[c.id])), 0);
  },

  /**
   * One character's individual Karma: `picks` is { rowId: pick }, `extra` is the GM's own addition
   * (smarts "at least 1", or anything the table does not cover). Never negative.
   */
  individual(picks = {}, extra = 0) {
    const sum = KarmaAward.INDIVIDUAL.reduce((s, r) => s + KarmaAward.rowValue(r.id, picks?.[r.id]), 0);
    return sum + Math.max(0, int(extra));
  },

  /** The suggested total for one character. `survived` false = no team share (only survivors get it, p.244). */
  total({ team = {}, picks = {}, extra = 0, survived = true } = {}) {
    return (survived ? KarmaAward.team(team) : 0) + KarmaAward.individual(picks, extra);
  },

  /** Words for a total — warned, never refused. */
  warnings(total) {
    const t = int(total);
    if (t > KarmaAward.CEILING) return [`${t} Karma is more than the 12 the book calls "highly unlikely" for one adventure (SR3 p.244).`];
    if (t > KarmaAward.AMAZING) return [`${t} Karma is an amazing run — the book's top end is 10 or 12 (SR3 p.244).`];
    return [];
  },

  /** The line the card prints for one character's pick. */
  describe(picks = {}) {
    return KarmaAward.INDIVIDUAL.filter(r => KarmaAward.rowValue(r.id, picks?.[r.id]) > 0)
      .map(r => `${r.label} ${KarmaAward.rowValue(r.id, picks[r.id])}`);
  },
};
