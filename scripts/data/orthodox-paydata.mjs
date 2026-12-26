/**
 * Random paydata — Matrix sourcebook p.50 · TODO 441. Pure: no Foundry.
 *
 * Paraphrase of the page: a host's Security Code sets how many Paydata Points its files hold and how large each point's
 * file is; 1D6 on the file-defence table says what guards it. A point's base street price is 5,000¥ and it is fenced like
 * other stolen goods (SR3 p.237). The decker loses 1 point for each day their stock stays unsold, least valuable first;
 * that does not apply to files the gamemaster invented for the adventure.
 *
 * ⚠ The printed Blue row has no result for a die of 4 (no defence 1-3, scramble 5-6). Read here as scramble IC, so the
 * row runs on like the other three; `gap: true` marks it so the window can say so.
 * The page gives no rating for the defences: that is the gamemaster's.
 */

export const BASE_VALUE = 5000;

/** Points: `dice`D6 + `mod`. Size: 2D6 × `size` Mp per point. */
export const PAYDATA = {
  Blue:   { dice: 1, mod: -1, size: 20 },
  Green:  { dice: 2, mod: -2, size: 15 },
  Orange: { dice: 2, mod:  0, size: 10 },
  Red:    { dice: 2, mod:  2, size:  5 },
};

/** The defence for each face of the die, 1-6. */
export const FILE_DEFENSES = {
  Blue:   ['none', 'none', 'none', 'scramble', 'scramble', 'scramble'],
  Green:  ['none', 'none', 'scramble', 'scramble', 'bomb', 'bomb'],
  Orange: ['none', 'scramble', 'scramble', 'bomb', 'bomb', 'worm'],
  Red:    ['scramble', 'scramble', 'bomb', 'bomb', 'worm', 'worm'],
};

/** Worm Table, 2D6 — Matrix p.116 (also the Nasty Surprises table's worm). */
export const WORMS = [
  [3, 'Crashworm'], [5, 'Deathworm'], [8, 'Dataworm'], [10, 'Tapeworm'], [12, 'Ringworm'],
];

const d6 = rng => 1 + Math.floor(rng() * 6);
export const roll2d6 = rng => d6(rng) + d6(rng);

/** The table's code for a host: a code the table does not list (Black, a typo) reads as Red or Green. */
export const tableCode = code => (PAYDATA[code] ? code : code === 'Black' ? 'Red' : 'Green');

export function rollPoints(code, rng = Math.random) {
  const row = PAYDATA[OrthodoxPaydata.tableCode(code)];
  let sum = 0;
  for (let i = 0; i < row.dice; i++) sum += d6(rng);
  return Math.max(0, sum + row.mod);
}

export function rollSize(code, rng = Math.random) {
  return roll2d6(rng) * PAYDATA[OrthodoxPaydata.tableCode(code)].size;
}

export function wormName(total) {
  return (WORMS.find(([top]) => total <= top) ?? WORMS[WORMS.length - 1])[1];
}

/** `{ kind, text, die, gap }` — data bomb or Pavlov on a second 1D6, the worm on the Worm Table. */
export function rollDefense(code, rng = Math.random) {
  const c = OrthodoxPaydata.tableCode(code);
  const die = d6(rng);
  const kind = FILE_DEFENSES[c][die - 1];
  const gap = c === 'Blue' && die === 4;
  if (kind === 'none') return { kind, die, gap, text: 'No defence' };
  if (kind === 'scramble') return { kind, die, gap, text: 'Scramble IC' };
  if (kind === 'bomb') {
    const pav = d6(rng) >= 5;
    return { kind: pav ? 'pavlov' : 'bomb', die, gap, text: pav ? 'Pavlov data bomb IC' : 'Data bomb IC' };
  }
  return { kind, die, gap, text: wormName(roll2d6(rng)) };
}

export function generate(code, rng = Math.random) {
  const c = OrthodoxPaydata.tableCode(code);
  const files = Array.from({ length: OrthodoxPaydata.rollPoints(c, rng) }, () => ({
    mp: OrthodoxPaydata.rollSize(c, rng), defense: OrthodoxPaydata.rollDefense(c, rng),
  }));
  return { code: c, files };
}

/** Points still worth selling after `days` unsold, and their base street price. */
export function unsold(points, days) {
  const left = Math.max(0, Math.floor(Number(points) || 0) - Math.max(0, Math.floor(Number(days) || 0)));
  return { points: left, value: left * BASE_VALUE };
}

/** Exported as one object so the mutant harness can reinstate known-wrong rules (tests/mutants.mjs). */
export const OrthodoxPaydata = { tableCode, rollPoints, rollSize, rollDefense, generate, unsold, wormName };
