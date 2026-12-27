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
 *   locks on. The location cycle takes (10 + jackpoint Trace Modifier + Camo) ÷ net successes turns, rounded down. A traced
 *   intruder takes −1 on every proactive IC's attack TN and +1 on every tally increase.
 *
 * - **Data bomb** (reactive, Matrix p.103) and **Pavlov** (p.104): not set off by the tally but by any icon that ACCESSES the file or device
 *   (a successful System Test), or attacks the IC. (Rating)D damage (Pavlov (Rating)M), resisted with Bod, Armor off the Power. A data bomb
 *   crashes (Rating on the tally unless suppressed); Pavlov stays armed and needs MORE than half its Rating in System Test successes.
 * - **Scout** (proactive probe, p.104): a probe until an alert or an attack, then it fights and makes probing Attack Tests whose successes
 *   add dice (up to its Rating) to the Security Value of the next proactive IC's attack.
 * - **Cerebropathic** (p.107): non-lethal black IC whose last shot at an unconscious decker is at the brain — double Rating vs the higher of
 *   Willpower and Intelligence, 1 Stress Point per success (none on a cold ASIST, half with an ICCM filter), placed on the 1D6 table.
 * - **Psychotropic** (pp.108-109): non-lethal black IC; each hit is a Willpower Test (Rating + Damage Level, −2 cold) or the victim carries a
 *   conditioning (cyberphobia, Judas syndrome, frenzy, positive conditioning), with the book's detection and cure rules.
 *
 * Nothing here changes an actor: the cards announce and offer.
 */

export const PAGES = {
  probe: 'SR3 p.228', scramble: 'SR3 p.228', crippler: 'SR3 pp.227-228', ripper: 'SR3 p.229', blaster: 'SR3 p.228',
  sparky: 'SR3 p.229', black: 'SR3 p.230', trace: 'Matrix pp.104-105',
  // TODO 430 — the Matrix book's new IC (Matrix pp.103-109)
  databomb: 'Matrix p.103', pavlov: 'Matrix p.104', scout: 'Matrix p.104', cerebropathic: 'Matrix p.107', psychotropic: 'Matrix pp.108-109',
};

/** Damage Levels in order, and the Condition Monitor boxes each fills (SR3 p.226). Local copies keep this module free of imports. */
const LEVELS = ['L', 'M', 'S', 'D'];
const BOXES = { L: 1, M: 3, S: 6, D: 10 };
/** Psychotropic IC's Willpower Test TN rises with the Damage Level the character took (Matrix p.108). */
const LEVEL_TN = { L: 1, M: 2, S: 3, D: 4 };

/**
 * The four psychotropic effects the book names (Matrix p.108-109) and the Edge/Flaw each most resembles — OFFERED to the GM, never
 * applied. Frenzy has no good match in the Companion, so Impulsive and Compulsive are offered; the GM may add any other.
 */
export const PSYCHO_EFFECTS = Object.freeze({
  cyberphobia: { label: 'Cyberphobia', flaws: ['phobia'], target: 'the Matrix, VR, simsense, cyberterminals and decking' },
  judas: { label: 'Judas syndrome', flaws: ['compulsive'], target: 'betraying himself and his colleagues' },
  frenzy: { label: 'Frenzy', flaws: ['impulsive', 'compulsive'], target: 'rage' },
  positive: { label: 'Positive conditioning', flaws: ['compulsive'], target: 'loyalty to the company that deployed the IC' },
});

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
    // The Matrix book's new IC (TODO 430). Cerebropathic and psychotropic are black IC variants: name them before "black".
    if (t.includes('cerebropathic')) return 'cerebropathic';
    if (t.includes('psychotropic')) return 'psychotropic';
    if (/data[\s-]*bomb/.test(t)) return 'databomb';
    if (t.includes('pavlov')) return 'pavlov';
    if (t.includes('scout')) return 'scout';
    if (t.includes('black')) return 'black';
    if (/\btar\b/.test(t)) return 'tar';
    if (/(^|[^a-z])rip(per)?($|[^a-z])/.test(t)) return 'ripper';
    if (/crippl|marker/.test(t)) return 'crippler';
    for (const k of ['probe', 'scramble', 'killer', 'blaster', 'sparky', 'trace']) if (t.includes(k)) return k;
    return null;
  },

  /** Reactive types act on a trigger rather than on their own turn (SR3 pp.227-229). */
  isReactive(kind) { return ['probe', 'scramble', 'tar', 'databomb', 'pavlov'].includes(kind); },

  /** Black IC and its two Matrix-book variants all act on the decker as non-lethal black IC does (Matrix pp.107-108). */
  isBlack(kind) { return ['black', 'cerebropathic', 'psychotropic'].includes(kind); },

  /** The attribute a crippler or ripper TYPE names on its own ("Marker" → masking), else '' — the GM picks. */
  attributeOf(type) {
    const t = String(type ?? '');
    for (const [re, attr] of VARIANTS) if (re.test(t)) return attr;
    return '';
  },

  /** Does the type do its own thing instead of (or beside) a killer-style attack? */
  specialAttack(kind) { return ['probe', 'scramble', 'crippler', 'ripper', 'trace', 'databomb', 'pavlov', 'scout'].includes(kind); },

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

  /** The Camo utility's program name (Matrix p.70). "Carom" was a bad OCR reading of it; an item made with that name still counts. */
  CAMO: /^\s*ca(mo|rom)\b/i,

  /** Full Combat Turns for the location cycle: (10 + jackpoint Trace Modifier + Camo) ÷ net, rounded down, at least 1. */
  locationTurns({ jackpointTrace = 0, camo = 0, net }) {
    const n = whole(net);
    if (n < 1) return null;
    const top = Math.max(0, 10 + (Number(jackpointTrace) || 0) + whole(camo));
    return Math.max(1, Math.floor(top / n));
  },

  /** A traced intruder: proactive IC attacks at −1 TN, and every tally increase carries 1 extra (Matrix p.105). */
  tracedAttackTN(baseTN, traced) { return tn(whole(baseTN) - (traced ? 1 : 0)); },
  tracedTally(increase, traced) { const n = whole(increase); return n > 0 && traced ? n + 1 : n; },

  /* ── Data bomb and Pavlov (Matrix pp.103-104) ──────────────────────────────────────────── */

  /**
   * Does the bomb go off? Attacking it in cybercombat sets it off at once, whether or not the attack hits. Otherwise it goes off only
   * when the System Test to access the file or device SUCCEEDS; Pavlov IC also needs more successes than half its Rating (rounded
   * down) or the operation simply fails. `defused`: the right passcode or a successful Disarm Data Bomb — it does nothing.
   */
  bombExplodes({ kind, systemHits = 0, attacked = false, defused = false, rating = 0 }) {
    if (defused) return false;
    if (attacked) return true;
    const hits = whole(systemHits);
    if (hits < 1) return false;
    return kind === 'pavlov' ? IC_.pavlovAccess(hits, rating) : true;
  },

  /** Pavlov IC's threshold: half its Rating, rounded down (Matrix p.104). */
  pavlovThreshold(rating) { return Math.floor(whole(rating) / 2); },

  /** The System Test to access a Pavlov-guarded icon must EXCEED the threshold or the operation fails. */
  pavlovAccess(successes, rating) { return whole(successes) > Math.floor(whole(rating) / 2); },

  /** A data bomb does (Rating)D, Pavlov IC only (Rating)M; Armor takes off the Power as usual (Matrix p.103-104). */
  bombDamage({ kind, rating }) { return { power: Math.max(1, whole(rating)), level: kind === 'pavlov' ? 'M' : 'D' }; },

  /** The icon's Damage Resistance Test TN: the Power less the Armor utility, never below 2 (SR3 p.226). */
  bombResistTN({ rating, armor = 0 }) { return tn(whole(rating) - whole(armor)); },

  /**
   * The damage after the icon resists: the level steps down 1 per 2 successes on the Bod test; past Light nothing is left.
   * → { level, boxes, damaged } (level null when it all washes out). Armor and Hardening are already in the TN / Power.
   */
  bombStaged({ kind, successes }) {
    const base = LEVELS.indexOf(kind === 'pavlov' ? 'M' : 'D');
    const i = base - Math.floor(whole(successes) / 2);
    return i < 0 ? { level: null, boxes: 0, damaged: false } : { level: LEVELS[i], boxes: BOXES[LEVELS[i]], damaged: true };
  },

  /**
   * What the blast adds to the security tally. A data bomb CRASHES when it explodes, so its Rating goes on the tally unless the decker
   * suppresses it; a Pavlov stays armed and adds nothing; defusing is not crashing, so nothing either (Matrix pp.103-104).
   * A traced intruder carries one extra point (Matrix p.105).
   */
  bombTally({ kind, rating, suppressed = false, traced = false }) {
    if (kind !== 'databomb' || suppressed) return 0;
    return IC_.tracedTally(whole(rating), traced);
  },

  /* ── Scout (Matrix p.104) ──────────────────────────────────────────────────────────────── */

  /**
   * A probing Attack Test's successes add dice to the Security Value of the next proactive IC's attack against the intruder. Further
   * probing adds cumulatively, up to the scout's Rating. → the new bonus.
   */
  scoutBonus(current, successes, rating) { return Math.min(whole(rating), whole(current) + whole(successes)); },

  /** The Security Value dice for the next attack on a probed intruder. */
  scoutAttackDice(securityValue, bonus) { return whole(securityValue) + whole(bonus); },

  /* ── Cerebropathic black IC (Matrix p.107) ─────────────────────────────────────────────── */

  /** The last shot at the brain: DOUBLE the Rating in dice against the higher of Willpower and Intelligence. */
  brainTest({ rating, willpower, intelligence }) {
    return { dice: Math.max(1, whole(rating) * 2), tn: tn(Math.max(whole(willpower), whole(intelligence))) };
  },

  /**
   * Stress Points from the shot, 1 per success; a cold ASIST is immune; an ICCM filter halves the successes (1 per 2, rounded down).
   * → { points, immune, halved }
   */
  brainStress({ successes, cold = false, iccm = false }) {
    if (cold) return { points: 0, immune: true, halved: false };
    const n = whole(successes);
    return { points: iccm ? Math.floor(n / 2) : n, immune: false, halved: !!iccm };
  },

  /** The Cerebropathic Effects Table, 1D6: 1-3 Intelligence, 4 Willpower, 5-6 an implant (Matrix p.107). */
  brainStressTarget(d6) {
    const d = Math.min(6, Math.max(1, whole(d6)));
    return d <= 3 ? 'intelligence' : d === 4 ? 'willpower' : 'implant';
  },

  /* ── Psychotropic black IC (Matrix pp.108-109) ─────────────────────────────────────────── */

  /**
   * The Willpower Test after each hit: TN = the IC's Rating + 1 Light / 2 Moderate / 3 Serious / 4 Deadly, −2 on a cold ASIST (never
   * below 2). A success (even one) and nothing is implanted; a failure and the effect is.
   */
  psychoTN({ rating, level, cold = false }) {
    return tn(whole(rating) + (LEVEL_TN[level] ?? 0) - (cold ? 2 : 0));
  },

  /** A victim who FAILS the test carries the effect; one success is enough to shrug it off. */
  psychoImplanted(successes) { return whole(successes) < 1; },

  /**
   * Scorched (SRComp p.29, TODO 435): a character with this Flaw does not get the Willpower Test to ignore psychotropic conditioning — so the
   * test is not offered, and the effect is implanted whatever dice a GM rolls anyway. Never refused: the GM can still roll it.
   */
  psychoTestOffered({ scorched = false } = {}) { return !scorched; },
  psychoImplantedFor({ successes, scorched = false } = {}) { return !!scorched || IC_.psychoImplanted(successes); },

  /** The effect's later Willpower tests all use the IC's Rating as the TN: Judas, positive conditioning, the monthly shrug-off. */
  psychoEffectTN(rating) { return tn(rating); },

  /** Cyberphobia adds the IC's Rating to the TN of every test that touches computers, simsense or the Matrix (Matrix p.108). */
  phobiaPenalty(rating) { return whole(rating); },

  /** Positive conditioning: acting against the company needs a Willpower (Rating) Test, then +2 on every such action. */
  conditioningPenalty() { return 2; },

  /** Frenzy: tranq patches equal to the Rating (or a Control Emotions spell of at least that Force) calm it for 24 hours. */
  frenzyCalm(rating) { return { patches: whole(rating), spellForce: whole(rating), hours: 24 }; },

  /**
   * Detecting and curing it (Matrix p.109). Detection: a Biotech (medical shop) or Psychology Test against the victim's Willpower,
   * taking the Rating in hours (a PAB's rating comes off the TN); a Mind Probe with 5+ successes finds it. Cure: Willpower (Rating)
   * each month on its own; psychotherapy or a PAB takes Rating × 2 hours.
   */
  psychoCare({ rating, willpower = 0, pab = 0, scorched = false }) {
    const r = whole(rating);
    // A Scorched character has no Willpower Test to ignore the conditioning (SRComp p.29): the monthly shrug-off is not his, only therapy or a PAB.
    return { detectTN: tn(whole(willpower) - whole(pab)), detectHours: r, monthlyTN: scorched ? null : tn(r), therapyHours: r * 2, mindProbeSuccesses: 5 };
  },
};

/** The object itself, for the methods that call one another (so a mutant on one reaches the other). */
const IC_ = OrthodoxIC;
