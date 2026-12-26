/**
 * Orthodox worms — *Matrix pp.92-94* (TODO 441), with the Infect and Disinfect operations (pp.98-99) and the Glitch Table
 * (p.82). Pure — no Foundry. Paraphrase only; the PDF is the authority (PDF page = printed + 1). Orthodox ruleset only.
 *
 *  - p.92: worms are virus programs that trouble cyberterminals only; they are left in a file, a program or a host
 *    subsystem. Seeding a subsystem is an Infect operation. Infesting a program is a Computer Test, TN 10 − worm rating,
 *    needing successes equal to the program's rating; a file with no rating needs 1.
 *  - p.92: a deck that accesses an infested file, program or subsystem (reading it, running it, any operation on it) is
 *    tried: Worm Rating dice against its MPCP; 1 success infects, but with Hardening the successes must exceed it.
 *    A worm adds its size to what it infests, and sizes as any program does.
 *  - p.92: worms on a subsystem are found by Analyze Subsystem (which gives the worm its try), in a file or program by
 *    Analyze Icon, offline by checking the software (p.94: Computer (Programming) Test, TN 4). A subsystem is cleaned with
 *    Disinfect (p.98: a System Test on that subsystem with the Purge utility, Complex). A program, file or MPCP is cleaned
 *    with a Computer Test, TN program rating + worm rating − disinfect utility rating.
 *  - pp.93-94: the six kinds, each with its size multiplier.
 *
 * **Readings chosen where the page is open:**
 *  1. p.92 says three varieties are common, then six are described: all six are offered.
 *  2. A spawnworm's "net successes" are the successes of its MPCP test (nothing rolls against it); editable.
 *  3. Points a spawnworm drains past a program's last one are lost, not carried to the next program.
 *  4. Several deathworms do not stack: the highest rating counts.
 *  5. The dataworm report's Initiative is its rating + 3D6.
 * **Left out:** writing worms and their two options (optimization, selective), which need the programming rules.
 */
export const PAGE = 'Matrix pp.92-94';

export const TYPES = Object.freeze({
  crashworm:  { label: 'Crashworm',  multiplier: 2, page: 'Matrix p.93', does: 'Each time a utility is started: Worm Rating Test against the utility\'s rating (+ its crashguard). Success: the utility glitches — roll the Glitch Table.' },
  dataworm:   { label: 'Dataworm',   multiplier: 3, page: 'Matrix p.93', does: 'Logs everything the persona does. At each grid logon, 1D6: on a 1 it tries to send a report; the user\'s Sensor Test (4 + rating) may notice it.' },
  deathworm:  { label: 'Deathworm',  multiplier: 2, page: 'Matrix p.93', does: 'Every test the persona makes, attack and resistance included, is at + half the worm\'s rating (round down).' },
  spawnworm:  { label: 'Spawnworm',  multiplier: 2, page: 'Matrix p.93-94', does: 'Worm Rating (MPCP) Test: the highest-rated running program loses 1 rating per success, and again each Combat Turn until it crashes; then the next. Persona programs are safe.' },
  ringworm:   { label: 'Ringworm',   multiplier: 2, page: 'Matrix p.94', does: 'A prank: Worm Rating (Icon Rating) Test; success changes the persona icon\'s look, more successes more so.' },
  tapeworm:   { label: 'Tapeworm',   multiplier: 2, page: 'Matrix p.94', does: 'After each completed download: Worm Rating (MPCP) Test. Success corrupts the file beyond recovery.' },
});

const int = v => Math.trunc(Number(v) || 0);
const atLeast2 = n => Math.max(2, n);

/** The Glitch Table · Matrix p.82: 2D6, the Rule of Six on both dice. */
const GLITCHES = [
  { max: 2,        key: 'minor',    label: 'Minor glitch',              text: 'It runs, at 1 less rating (minimum 1).' },
  { max: 4,        key: 'major',    label: 'Major glitch',              text: 'It runs at half rating (round down, minimum 1).' },
  { max: 6,        key: 'gpf',      label: 'General protection fault',  text: 'It crashes and must be loaded again before use.', crash: true },
  { max: 8,        key: 'runtime',  label: 'Run-time error',            text: 'It crashes and cannot be loaded again until the deck is rebooted (as if tar pit IC had crashed it).', crash: true },
  { max: 10,       key: 'resource', label: 'Resource allocation error', text: 'It crashes and cannot be loaded again, but keeps its active memory until the deck is rebooted.', crash: true },
  { max: Infinity, key: 'system',   label: 'System crash',              text: 'A fatal operation: half the result (round down) in boxes on the persona\'s Condition Monitor.', boxes: true },
];

export const OrthodoxWorms = {
  type(key) { return TYPES[key] ?? null; },

  /** The worms recorded on a deck (actor) or a host, as stored in its flags. */
  of(doc) {
    const list = doc?.flags?.The2ndChumming3e?.orthoWorms;
    return Array.isArray(list) ? list : [];
  },

  /** Points every spawnworm on the deck has drained, by program id. */
  lostBy(worms) {
    const out = {};
    for (const w of worms ?? []) for (const [id, n] of Object.entries(w?.lost ?? {})) out[id] = int(out[id]) + int(n);
    return out;
  },

  /** Mp · Matrix p.92: as any program, rating² × multiplier. */
  size(key, rating) {
    const r = Math.max(0, int(rating));
    return r * r * (TYPES[key]?.multiplier ?? 0);
  },

  /** Infesting a program or file · p.92. `targetRating` 0 = a file with no rating. */
  infest(wormRating, targetRating) {
    return { tn: atLeast2(10 - int(wormRating)), needed: Math.max(1, int(targetRating)) };
  },

  /** The worm's try at an MPCP · p.92. */
  infection({ rating, mpcp, hardening = 0 } = {}) {
    return { dice: Math.max(1, int(rating)), tn: atLeast2(int(mpcp)), needed: Math.max(0, int(hardening)) + 1 };
  },

  /** Cleaning a program, file or MPCP · p.92. */
  removeTN({ programRating = 0, wormRating = 0, disinfect = 0 } = {}) {
    return atLeast2(int(programRating) + int(wormRating) - int(disinfect));
  },

  /** Offline check of a program · p.94. */
  VERIFY_TN: 4,

  /** The test each kind makes · pp.93-94; `sensor` is the persona's Sensor for a dataworm. */
  effectTest(key, { rating = 0, utilRating = 0, crashguard = 0, mpcp = 0, iconRating = 1, sensor = 0 } = {}) {
    const dice = Math.max(1, int(rating));
    switch (key) {
      case 'crashworm': return { dice, tn: atLeast2(int(utilRating) + int(crashguard)), who: 'worm' };
      case 'spawnworm':
      case 'tapeworm':  return { dice, tn: atLeast2(int(mpcp)), who: 'worm' };
      case 'ringworm':  return { dice, tn: atLeast2(int(iconRating)), who: 'worm' };
      case 'dataworm':  return { dice: Math.max(1, int(sensor)), tn: atLeast2(4 + int(rating)), who: 'user' };
      default:          return null;   // a deathworm has no test of its own
    }
  },

  /** A dataworm tries to report on a 1 · p.93. */
  reports(d6) { return int(d6) === 1; },

  /** The report as an icon · p.93. */
  reportIcon(rating) {
    return { initiative: `${Math.max(0, int(rating))} + 3D6`, evasion: Math.max(0, int(rating)) };
  },

  /** The deathworm's TN on every persona test · p.93. */
  deathwormTN(worms) {
    const best = (worms ?? []).filter(w => w?.type === 'deathworm').reduce((n, w) => Math.max(n, int(w.rating)), 0);
    return Math.floor(best / 2);
  },

  glitch(total) {
    const t = Math.max(2, int(total));
    const row = GLITCHES.find(g => t <= g.max);
    return { total: t, key: row.key, label: row.label, text: row.text, crash: !!row.crash, boxes: row.boxes ? Math.floor(t / 2) : 0 };
  },

  /** A program's rating under a spawnworm: its own less what has been drained. */
  drained(program, lost) {
    return Math.max(0, int(program?.rating) - int(lost?.[program?.id]));
  },

  /**
   * The program a spawnworm eats next · p.93-94: the one it is on until that crashes, else the highest-rated running one,
   * each counted less its crashguard. `programs`: `[{ id, name, rating, crashed, crashguard }]`.
   */
  spawnTarget(programs, { lost = {}, target = '' } = {}) {
    const live = (programs ?? []).filter(p => !p.crashed && OrthodoxWorms.drained(p, lost) > 0);
    const current = live.find(p => p.id === target);
    if (current) return current;
    const rank = p => OrthodoxWorms.drained(p, lost) - int(p.crashguard);
    return live.reduce((best, p) => (!best || rank(p) > rank(best) ? p : best), null);
  },

  /** One Combat Turn's drain on one program. */
  spawnDrain(program, drain, lost = {}) {
    const before = OrthodoxWorms.drained(program, lost);
    const after = Math.max(0, before - Math.max(0, int(drain)));
    return {
      before, after, crashed: after === 0,
      lost: { ...lost, [program.id]: int(lost[program.id]) + (before - after) },
    };
  },
};
