/**
 * Orthodox (SR3 core + Matrix) IC that does NOT fight like killer IC — SR3 pp.227-231, Matrix pp.104-109 · TODO 404. Pure.
 *
 * Killer, blaster, sparky and black IC attack in cybercombat as killer IC does (`orthodox-cybercombat.mjs`); this module is the
 * rest of what the book gives each type:
 *
 * - **Probe** (reactive, p.228): a Probe Test — its Rating against the decker's Detection Factor — every time the decker makes a
 *   System Test; the successes go on the security tally.
 * - **Scramble** (reactive, p.228): when a decker fails to decrypt it, a Scramble Test — its Rating against the decker's Computer
 *   skill. A success destroys the data it guards; a failure and the destruct code is suppressed.
 * - **Crippler** (proactive white, p.227) and **Ripper** (gray, p.229): no damage. A Success Contest — the host's Attack Test
 *   against the decker's test with the attacked icon attribute against a TN of the IC's Rating. Equal or more successes for
 *   the decker and nothing happens; otherwise the attribute drops 1 per 2 NET successes. Neither Armor nor Hardening helps.
 *   A crippler cannot take an attribute below 1; a ripper that takes one to ZERO also makes a Ripper Test on the MPCP.
 *   Acid hits Bod, binder Evasion, jammer Sensor, marker Masking.
 * - **Blaster** (p.228) crashing the icon, **Ripper** (above), **Sparky** (p.229) crashing the persona: a test — the IC's
 *   Rating against the deck's MPCP (Sparky: MPCP + 2); Hardening raises the TN, Armor does nothing; the MPCP drops 1 per 2
 *   successes. Sparky also does (Rating)M damage to the decker, staged up per 2 successes, Hardening off the Power.
 * - **Black IC** (p.230) when the decker dies or is knocked out: a parting shot at the MPCP "as if blaster IC, with double its
 *   rating"; a destroyed MPCP deletes the downloaded data. With the icon down its Rating counts +2.
 * - **Trace** (Matrix p.104): a hunt-cycle Attack Test; the intruder tests Evasion against the IC's Rating and a net success
 *   locks on. The location cycle takes (10 + jackpoint Trace Modifier + Carom) ÷ net successes turns, rounded down. A traced
 *   intruder takes −1 on every proactive IC's attack TN and +1 on every tally increase.
 *
 * Nothing here changes an actor: the cards announce and offer.
 */

export const PAGES = {
  probe: 'SR3 p.228', scramble: 'SR3 p.228', crippler: 'SR3 pp.227-228', ripper: 'SR3 p.229', blaster: 'SR3 p.228',
  sparky: 'SR3 p.229', black: 'SR3 p.230', trace: 'Matrix pp.104-105',
};

/** The icon attributes a crippler or ripper can strike (SR3 p.227). */
export const ATTRIBUTES = { bod: 'Bod', evasion: 'Evasion', sensor: 'Sensor', masking: 'Masking' };
/** What each named variant attacks (SR3 p.227, p.229). */
const VARIANTS = [
  [/\bacid\b|\bbod[\s-]*strip|sizzler|peeler/i, 'bod'],
  [/\bbind(er)?\b|gluefoot|mummy|flypaper/i, 'evasion'],
  [/\bjam(mer)?\b|blinder|gouger|\bstick\b/i, 'sensor'],
  [/\bmark(er)?\b|screamer|\bpaint\b|\btag\b/i, 'masking'],
];

const whole = n => Math.max(0, Math.floor(Number(n) || 0));
const tn = n => Math.max(2, whole(n));

export const OrthodoxIC = {
  PAGES, ATTRIBUTES,

  /**
   * What an Orthodox IC type does → 'probe' | 'scramble' | 'crippler' | 'ripper' | 'killer' | 'blaster' | 'sparky' | 'black'
   * | 'trace' | 'tar' | null. "Marker" is the marker crippler. Anything the book does not name reads null (the GM edits).
   */
  kind(type) {
    const t = String(type ?? '').toLowerCase();
    if (!t.trim()) return null;
    if (t.includes('black')) return 'black';
    if (/\btar\b/.test(t)) return 'tar';
    if (/(^|[^a-z])rip(per)?($|[^a-z])/.test(t)) return 'ripper';
    if (/crippl|marker/.test(t)) return 'crippler';
    for (const k of ['probe', 'scramble', 'killer', 'blaster', 'sparky', 'trace']) if (t.includes(k)) return k;
    return null;
  },

  /** Reactive types act on a trigger rather than on their own turn (SR3 pp.227-229). */
  isReactive(kind) { return ['probe', 'scramble', 'tar'].includes(kind); },

  /** The attribute a crippler or ripper TYPE names on its own ("Marker" → masking), else '' — the GM picks. */
  attributeOf(type) {
    const t = String(type ?? '');
    for (const [re, attr] of VARIANTS) if (re.test(t)) return attr;
    return '';
  },

  /** Does the type do its own thing instead of (or beside) a killer-style attack? */
  specialAttack(kind) { return ['probe', 'scramble', 'crippler', 'ripper', 'trace'].includes(kind); },

  /* ── Probe (p.228) ─────────────────────────────────────────────────────────────────────── */

  /** Detection Factor = ⌈(Masking + Sleaze) ÷ 2⌉; with no Sleaze, half Masking rounded up (SR3 p.207). */
  detectionFactor(masking, sleaze = 0) {
    const m = whole(masking), s = whole(sleaze);
    return s > 0 ? Math.ceil((m + s) / 2) : Math.ceil(m / 2);
  },

  /** The Probe Test: the IC's Rating in dice against the decker's Detection Factor. */
  probeTest(rating, detection) {
    return { dice: Math.max(1, whole(rating)), tn: tn(detection) };
  },

  /** Probe successes go straight onto the tally → the new tally. */
  tallyAfter(tally, successes) { return whole(tally) + whole(successes); },

  /* ── Scramble (p.228) ──────────────────────────────────────────────────────────────────── */

  /** The Scramble Test: its Rating against the decker's Computer skill. */
  scrambleTest(rating, computer) {
    return { dice: Math.max(1, whole(rating)), tn: tn(computer) };
  },

  /** One success destroys the data; none and the destruct code is suppressed. */
  scrambleDestroys(successes) { return whole(successes) >= 1; },

  /* ── Crippler and ripper (p.227, p.229) ────────────────────────────────────────────────── */

  /** The IC's side: the host's Security Value, at the decker's Cybercombat TN (Intruding column + the IC's own monitor). */
  crippleAttack(securityValue, atkTN) {
    return { dice: Math.max(1, whole(securityValue)), tn: tn(atkTN) };
  },

  /** The decker's side: the attacked attribute in dice against a TN equal to the IC's Rating. */
  crippleResist(attributeValue, icRating) {
    return { dice: Math.max(1, whole(attributeValue)), tn: tn(icRating) };
  },

  /**
   * The Success Contest. The decker holding even (or more) leaves the attribute alone; otherwise it falls 1 per 2 NET successes.
   * A crippler stops at 1; a ripper may take it to 0. → { net, loss, value, floor, atZero }
   */
  cripple({ icHits, deckerHits, current, ripper = false }) {
    const net = Math.max(0, whole(icHits) - whole(deckerHits));
    const floor = ripper ? 0 : 1;
    const have = whole(current);
    const loss = Math.min(Math.floor(net / 2), Math.max(0, have - floor));
    const value = have - loss;
    return { net, loss, value, floor, atZero: ripper && value === 0 && have > 0 };
  },

  /* ── The MPCP shots: blaster, ripper, sparky, black IC (p.228-230) ────────────────────── */

  /**
   * The test against the deck. Blaster, ripper: Rating against MPCP; Sparky: MPCP + 2; black IC: "as if blaster IC, with double its
   * rating". Hardening raises the TN, Armor has no effect.
   */
  mpcpShot(kind, { rating, mpcp, hardening = 0 }) {
    const plus = kind === 'sparky' ? 2 : 0;
    const dice = kind === 'black' ? whole(rating) * 2 : whole(rating);
    return { dice: Math.max(1, dice), tn: tn(whole(mpcp) + plus + whole(hardening)) };
  },

  /** 1 point of MPCP per 2 successes; never below 0 → { loss, value, destroyed } */
  mpcpLoss(mpcp, successes) {
    const have = whole(mpcp);
    const loss = Math.min(have, Math.floor(whole(successes) / 2));
    return { loss, value: have - loss, destroyed: have > 0 && have - loss === 0 };
  },

  /** Which IC shoots the MPCP when it dumps / crashes a persona, and when. */
  shootsOnCrash(kind) { return kind === 'blaster' || kind === 'sparky'; },

  /** Sparky's damage to the decker: (Rating)M, staged up 1 per 2 successes on the Sparky Test, Hardening off the Power (p.229). */
  sparkyDamage({ rating, successes, hardening = 0 }) {
    const LEVELS = ['L', 'M', 'S', 'D'];
    const level = LEVELS[Math.min(3, 1 + Math.floor(whole(successes) / 2))];
    return { power: Math.max(1, whole(rating) - whole(hardening)), level, isStun: true };
  },

  /* ── Black IC (p.230, Matrix p.109) ────────────────────────────────────────────────────── */

  /** With the icon down the IC's Rating counts +2 (p.230). */
  blackRating(rating, iconDown) { return whole(rating) + (iconDown ? 2 : 0); },

  /** Lethal black IC only kills a user running a HOT ASIST; on a cold one it acts as non-lethal (Matrix p.109). */
  effectiveBlack(kind, userMode) {
    return kind === 'lethal' && userMode === 'VR-Cold' ? 'nonlethal' : kind;
  },

  /* ── Trace (Matrix p.104) ──────────────────────────────────────────────────────────────── */

  /** The hunt-cycle Attack Test's TN: each successful Redirect Datatrail the target made adds 1. */
  traceHuntTN(baseTN, redirects) { return tn(whole(baseTN) + whole(redirects)); },

  /** The intruder's Evasion Test against the trace's Rating. */
  traceEvade(evasion, rating) { return { dice: Math.max(1, whole(evasion)), tn: tn(rating) }; },

  /** The trace locks on with at least 1 net success. */
  traceNet(icHits, evadeHits) { return Math.max(0, whole(icHits) - whole(evadeHits)); },

  /** Full Combat Turns for the location cycle: (10 + jackpoint Trace Modifier + Carom) ÷ net, rounded down, at least 1. */
  locationTurns({ jackpointTrace = 0, carom = 0, net }) {
    const n = whole(net);
    if (n < 1) return null;
    const top = Math.max(0, 10 + (Number(jackpointTrace) || 0) + whole(carom));
    return Math.max(1, Math.floor(top / n));
  },

  /** A traced intruder: proactive IC attacks at −1 TN, and every tally increase carries 1 extra (Matrix p.105). */
  tracedAttackTN(baseTN, traced) { return tn(whole(baseTN) - (traced ? 1 : 0)); },
  tracedTally(increase, traced) { const n = whole(increase); return n > 0 && traced ? n + 1 : n; },
};
