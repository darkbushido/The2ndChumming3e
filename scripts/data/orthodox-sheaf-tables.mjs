/**
 * Random Security Sheaf Generation and Nasty Surprises — Matrix sourcebook pp.113-116 · TODO 441. Pure: no Foundry.
 *
 * `data/orthodox-sheaf.mjs` is the core book's smaller ladder (SR3 pp.211-212) the host generator uses; this is the
 * Matrix book's tables, for an existing host. The trigger-step gaps are the same in both books, so `stepGap` is shared.
 *
 * Paraphrase of the pages: each step is 1D6 ÷ 2 + the code's modifier after the last. Its event is 1D6 on the Alert
 * Table, plus one for each step already passed at the current alert level; an IC result goes to that IC table, then the
 * IC Rating Table (by Security Value), then the options table (reactive or proactive). A higher alert result raises the
 * alert — on Blue and Green that is the whole step, on Orange and Red an IC comes with it. Shutdown (8+ on active alert)
 * ends the sheaf. A construct's frame core is rated on the same table and takes IC until their ratings reach core × 2.
 *
 * ⚠ IC Rating Table, "4 or lower" column: the scan of Matrix p.116 has lost all but the 5 (row 6-8) and the 6 (row
 * 9-11). The 4 and 7 are read from Virtual Realities 2.0 p.64, which prints the same table — its other three columns
 * match p.116 cell for cell, and so do the two that survive. Flagged for the maintainer to check against a paper copy.
 *
 * Readings where the pages are silent:
 *   · 1D6 ÷ 2 rounds up.
 *   · The step that raises the alert does not count as a step passed at the new level.
 *   · The IC that comes with an Orange or Red alert, a party cluster's extra IC and a construct's IC are rolled on the
 *     current alert column with no bonus; alert, shutdown and (inside a construct or cluster) construct results are rolled again.
 *   · An extra party-cluster IC gets no options roll of its own, nor does the trap inside a "with trap" type.
 *   · "Roll twice" drops a second 12, and an option rolled twice is listed once.
 *   · A Black IC result inside a trap that says "construct" is rolled again.
 * Grids (p.114, alerts only on 10+) and Ultraviolet hosts are not built.
 */
import { OrthodoxSheaf } from './orthodox-sheaf.mjs';
import { roll2d6, wormName } from './orthodox-paydata.mjs';

const d6 = rng => 1 + Math.floor(rng() * 6);
const half = rng => Math.ceil(d6(rng) / 2);
/** `[top of band, value]` rows, lowest first. */
const band = (table, n) => (table.find(([top]) => n <= top) ?? table[table.length - 1])[1];

export const ALERT_TABLE = {
  none:    [[3, 'reactiveWhite'], [5, 'proactiveWhite'], [7, 'reactiveGray'], [99, 'passive']],
  passive: [[3, 'proactiveWhite'], [5, 'reactiveGray'], [7, 'proactiveGray'], [99, 'active']],
  active:  [[3, 'proactiveGray'], [5, 'proactiveWhite'], [7, 'black'], [99, 'shutdown']],
};
const ALERTS = new Set(['passive', 'active', 'shutdown']);

/** Die (1 or 2D6) and result bands per IC table. */
export const IC_TABLES = {
  reactiveWhite:  { dice: 1, rows: [[2, 'Probe'], [5, 'Trace'], [6, 'Tar Baby']] },
  proactiveWhite: { dice: 2, rows: [[5, 'Crippler'], [8, 'Killer'], [11, 'Scout'], [12, 'Construct']] },
  reactiveGray:   { dice: 1, rows: [[2, 'Tar Pit'], [3, 'Trace*'], [4, 'Probe*'], [5, 'Scout*'], [6, 'Construct']] },
  proactiveGray:  { dice: 2, rows: [[5, 'Ripper'], [8, 'Blaster'], [11, 'Sparky'], [12, 'Construct']] },
  black:          { dice: 2, rows: [[4, 'Psychotropic Black IC'], [7, 'Black IC (Lethal)'], [10, 'Black IC (Non-lethal)'], [11, 'Cerebropathic Black IC'], [12, 'Construct']] },
};
const REACTIVE_TABLES = new Set(['reactiveWhite', 'reactiveGray']);

export const CRIPPLER_TARGETS = [[2, 'Bod'], [3, 'Evasion'], [5, 'Masking'], [6, 'Sensor']];
const CRIPPLER_NAMES = { Bod: 'acid', Evasion: 'binder', Masking: 'marker', Sensor: 'jammer' };
const RIPPER_NAMES = { Bod: 'acid-rip', Evasion: 'bind-rip', Masking: 'mark-rip', Sensor: 'jam-rip' };
export const PSYCHOTROPIC = [[2, 'cyberphobia'], [3, 'frenzy'], [4, 'Judas'], [6, 'positive conditioning']];

/** IC Rating Table: 2D6 rows by Security Value column (≤4, 5-7, 8-10, 11+). */
export const RATING_TABLE = [
  [5,  [4, 5, 6, 8]],
  [8,  [5, 7, 8, 10]],
  [11, [6, 9, 10, 11]],
  [12, [7, 10, 12, 12]],
];

export const REACTIVE_OPTIONS = [[4, 'shield'], [5, 'armor'], [7, 'none'], [8, 'trap'], [9, 'armor'], [12, 'shift']];
export const PROACTIVE_OPTIONS = [[3, 'party'], [4, 'expertOffense'], [5, 'shifting'], [6, 'cascading'], [7, 'none'],
  [8, 'armor'], [9, 'shielding'], [10, 'expertDefense'], [11, 'trap'], [12, 'twice']];
export const TRAP_TABLE = [[2, 'bomb'], [5, 'Blaster'], [8, 'Killer'], [11, 'Sparky'], [12, 'black']];

export const NASTY_SURPRISES = [[2, 'Semi-autonomous knowbot'], [3, 'Teleporting SAN'], [4, 'Vanishing SAN'], [5, 'Bouncer host'],
  [6, 'Data bomb'], [7, 'Scramble IC'], [8, 'Security decker(s)'], [9, 'Worm'], [10, 'Chokepoint'], [11, 'Trap door'], [12, 'Virtual host']];

export const ratingColumn = sv => (sv <= 4 ? 0 : sv <= 7 ? 1 : sv <= 10 ? 2 : 3);

export function icRating(securityValue, rng = Math.random) {
  return band(RATING_TABLE, roll2d6(rng))[ratingColumn(Number(securityValue) || 0)];
}

/** The Alert Table result for a die total (1D6 plus the steps passed at this alert level). */
export const alertResult = (level, total) => band(ALERT_TABLE[level] ?? ALERT_TABLE.none, total);

const rollTable = (key, rng) => band(IC_TABLES[key].rows, IC_TABLES[key].dice === 1 ? d6(rng) : roll2d6(rng));

/** An IC name from an IC table, with its crippler/ripper target or psychotropic effect. `*` = a "with trap option" type. */
function nameIC(table, rng) {
  const raw = rollTable(table, rng);
  const withTrap = raw.endsWith('*');
  const type = withTrap ? raw.slice(0, -1) : raw;
  let detail = '';
  if (type === 'Crippler' || type === 'Ripper') {
    const attr = band(CRIPPLER_TARGETS, d6(rng));
    detail = ` (${(type === 'Ripper' ? RIPPER_NAMES : CRIPPLER_NAMES)[attr]})`;
  } else if (type === 'Psychotropic Black IC') {
    detail = ` (${band(PSYCHOTROPIC, d6(rng))})`;
  }
  return { type, name: `${type}${detail}`, withTrap, reactive: REACTIVE_TABLES.has(table), construct: type === 'Construct' };
}

/** An IC of the current alert level with no bonus, never an alert; `noConstruct` also rolls constructs again. */
function extraIC(level, rng, noConstruct) {
  for (let i = 0; i < 100; i++) {
    const table = alertResult(level, d6(rng));
    if (ALERTS.has(table)) continue;
    const ic = nameIC(table, rng);
    if (noConstruct && ic.construct) continue;
    return ic;
  }
  return { type: 'Killer', name: 'Killer', withTrap: false, reactive: false, construct: false };   // only a rigged rng gets here
}

/** A trap program from the Trap IC Table, rated. */
export function trapIC(securityValue, rng = Math.random) {
  const kind = band(TRAP_TABLE, roll2d6(rng));
  let name = kind;
  if (kind === 'bomb') name = d6(rng) >= 5 ? 'Pavlov' : 'Data Bomb';
  else if (kind === 'black') {
    let ic = nameIC('black', rng);
    for (let i = 0; i < 100 && ic.construct; i++) ic = nameIC('black', rng);
    name = ic.construct ? 'Black IC (Lethal)' : ic.name;
  }
  return `${name}-${icRating(securityValue, rng)}`;
}

/** The options of one IC (or one whole construct, on the proactive table): `{ notes, traps, party }`. */
export function rollOptions(reactive, securityValue, rng = Math.random) {
  const table = reactive ? REACTIVE_OPTIONS : PROACTIVE_OPTIONS;
  let got = [band(table, roll2d6(rng))];
  if (got[0] === 'twice') got = [band(table, roll2d6(rng)), band(table, roll2d6(rng))].filter(o => o !== 'twice');
  got = [...new Set(got)].filter(o => o !== 'none');
  const notes = [], traps = [];
  let party = false;
  for (const o of got) {
    if (o === 'trap') traps.push(trapIC(securityValue, rng));
    else if (o === 'party') party = true;
    else if (o === 'expertOffense') notes.push(`Expert Offense ${half(rng)}`);
    else if (o === 'expertDefense') notes.push(`Expert Defense ${half(rng)}`);
    else notes.push({ shield: 'Shield', shift: 'Shift', shifting: 'Shifting', cascading: 'Cascading', armor: 'Armor', shielding: 'Shielding' }[o]);
  }
  return { notes, traps, party };
}

/** `Name-rating (options) with trap X` — the text of one IC on a trigger row. */
function icText(name, rating, { notes, traps }) {
  return `${name}-${rating}${notes.length ? ` (${notes.join(', ')})` : ''}${traps.map(x => ` with trap ${x}`).join('')}`;
}

/** A construct: frame core rating, then IC until their ratings reach core × 2, the excess taken off at random. */
export function construct(level, securityValue, rng = Math.random) {
  const core = icRating(securityValue, rng);
  const members = [];
  const sum = () => members.reduce((a, m) => a + m.rating, 0);
  while (members.length < 2 || sum() < core * 2) {
    const ic = extraIC(level, rng, true);
    members.push({ ...ic, rating: icRating(securityValue, rng) });
  }
  while (sum() > core * 2) {
    const big = members.filter(m => m.rating > 1);
    big[Math.floor(rng() * big.length)].rating -= 1;
  }
  for (const m of members) m.trap = m.withTrap ? trapIC(securityValue, rng) : '';
  return { core, members };
}

/** The whole text for one IC result: options, a construct's contents, a party cluster's extra IC. */
function icEvent(table, level, securityValue, rng) {
  const ic = nameIC(table, rng);
  let text, options;
  if (ic.construct) {
    const c = construct(level, securityValue, rng);
    options = rollOptions(false, securityValue, rng);
    const inside = c.members.map(m => `${m.name}-${m.rating}${m.trap ? ` with trap ${m.trap}` : ''}`).join(', ');
    text = `${icText('Construct', c.core, { notes: options.notes, traps: [] })} [${inside}]${options.traps.map(x => ` with trap ${x}`).join('')}`;
  } else {
    const rating = icRating(securityValue, rng);
    options = ic.withTrap ? { notes: [], traps: [trapIC(securityValue, rng)], party: false } : rollOptions(ic.reactive, securityValue, rng);
    text = icText(ic.name, rating, options);
  }
  if (options.party) {
    const extra = extraIC(level, rng, true);
    text += ` + party cluster: ${extra.name}-${icRating(securityValue, rng)}${extra.withTrap ? ` with trap ${trapIC(securityValue, rng)}` : ''}`;
  }
  return text;
}

const ALERT_TEXT = { passive: 'Passive Alert', active: 'Active Alert', shutdown: 'Shutdown' };

/** A whole sheaf, from the first trigger step to Shutdown: `[{ tally, event }]`. */
export function generate({ code = 'Green', securityValue = 6, rng = Math.random } = {}) {
  const hard = code === 'Orange' || code === 'Red' || code === 'Black';
  const stepCode = code === 'Black' ? 'Red' : code;
  const rows = [];
  let tally = 0, level = 'none', passed = 0;
  while (rows.length < 40) {
    tally += OrthodoxSheaf.stepGap(stepCode, rng);
    const result = OrthodoxSheafTables.alertResult(level, d6(rng) + passed);
    if (result === 'shutdown') { rows.push({ tally, event: ALERT_TEXT.shutdown }); break; }
    if (ALERTS.has(result)) {
      level = result;
      passed = 0;
      let event = ALERT_TEXT[result];
      if (hard) event += `, ${icEvent(alertResult(level, d6(rng)), level, securityValue, rng)}`;
      rows.push({ tally, event });
      continue;
    }
    rows.push({ tally, event: icEvent(result, level, securityValue, rng) });
    passed++;
  }
  return rows;
}

/** Put generated rows after the ones already there: their tallies count on from the last one. */
export function appendSteps(existing, rows) {
  const last = Math.max(0, ...(existing ?? []).map(s => Number(s.tally) || 0));
  return [...(existing ?? []), ...rows.map(r => ({ ...r, tally: r.tally + last }))];
}

/** One roll on the Nasty Surprises Table — `{ roll, text }` (p.116). */
export function nastySurprise(securityValue, rng = Math.random) {
  const roll = roll2d6(rng);
  let text = band(NASTY_SURPRISES, roll);
  if (text === 'Data bomb') {
    const pav = d6(rng) >= 5;
    text = `${pav ? 'Pavlov data bomb' : 'Data bomb'} guarding a ${d6(rng) >= 5 ? 'slave device' : 'file'}`;
  } else if (text === 'Scramble IC') {
    text = `Scramble IC guarding the ${band([[2, 'Access'], [4, 'Files'], [6, 'Slave']], d6(rng))} subsystem`;
  } else if (text === 'Worm') {
    const worm = wormName(roll2d6(rng));
    text = `${worm}-${d6(rng) + 3}`;
  }
  return { roll, text };
}

// ── Passing a trigger step ───────────────────────────────────────────────────

/** The steps a tally has just passed (above `before`, up to and including `after`), lowest first. */
export function crossedSteps(steps, before, after) {
  return (steps ?? []).filter(s => typeof s?.tally === 'number' && s.tally > before && s.tally <= after)
    .sort((a, b) => a.tally - b.tally);
}

/** What a step's text calls for, so the prompt can offer it. */
export function stepOffers(event) {
  const text = String(event ?? '');
  return {
    shutdown: /shut\s?down/i.test(text),
    alert: /active alert/i.test(text) ? 'active' : /passive alert/i.test(text) ? 'passive' : null,
  };
}

/** Exported as one object so the mutant harness can reinstate known-wrong rules (tests/mutants.mjs). */
export const OrthodoxSheafTables = { icRating, alertResult, trapIC, rollOptions, construct, generate, appendSteps, nastySurprise, crossedSteps, stepOffers };
