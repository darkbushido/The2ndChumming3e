/**
 * Anchoring and anchor foci · *Magic in the Shadows pp.70-72 (the technique), p.45 (the foci), p.169 (prices)* (TODO 392).
 *
 * An initiate who knows Anchoring bonds an anchor focus and stores ONE spell in it (a second, a detection spell, may ride
 * with it as the trigger). Linking costs a Sorcery Test and Drain; the stored spell goes off later, with the dice noted at
 * linking, and its own Drain is the owner's when it does. Pure: plain data in, plain data out. ⚠ Offer, never apply —
 * the system states the numbers and posts the buttons; nothing is rolled, charged or written without a click.
 *
 * ⚠ KARMA — the book disagrees with itself. The First Bonding table (MitS p.45) lists Expendable Anchoring 2 × Force and
 * Reusable Anchoring 5 × Force; the foci text on the same page (p.45), the technique's own examples (p.71: Force 10
 * reusable = 30 Karma, Force 4 expendable = 4 Karma) and the Magical Gear Table (p.169) all say 1 × Force and 3 × Force.
 * Three places against one: 1 × / 3 × is used, and the table's figures are kept in `TABLE_KARMA` so the question is visible.
 */
const int = n => (Number.isFinite(Number(n)) ? Math.trunc(Number(n)) : 0);
const nat = n => Math.max(0, int(n));
const LEVELS = ['L', 'M', 'S', 'D'];

export const Anchoring = {
  PAGE: 'MitS pp.70-72',

  KINDS: Object.freeze({
    anchorexp: { label: 'Expendable Anchoring Focus', reusable: false, karmaPerForce: 1, nuyenPerForce: 3000,  avail: '4/48 hrs', index: 2 },
    anchorre:  { label: 'Reusable Anchoring Focus',   reusable: true,  karmaPerForce: 3, nuyenPerForce: 30000, avail: '5/48 hrs', index: 2 },
  }),

  /** What the First Bonding table on p.45 prints, kept to show the contradiction (not used). */
  TABLE_KARMA: Object.freeze({ anchorexp: 2, anchorre: 5 }),

  isAnchorKind: kind => kind === 'anchorexp' || kind === 'anchorre',
  isReusable: kind => kind === 'anchorre',

  /** Karma to bond (and to re-bond): Force × 1 expendable, × 3 reusable (pp.45, 71, 169). */
  bondKarma(kind, force) {
    const k = Anchoring.KINDS[kind];
    return k ? k.karmaPerForce * nat(force) : null;
  },

  /**
   * The Force of spells an anchor can hold: the stored spell, plus the detection spell if one is the trigger, may not
   * add up to more than the anchor's Force (pp.70-71). `ok` false → warn, the GM's call.
   */
  capacity(anchorForce, spellForce, detectionForce = 0) {
    const total = nat(spellForce) + nat(detectionForce);
    return { total, max: nat(anchorForce), ok: total <= nat(anchorForce), over: Math.max(0, total - nat(anchorForce)) };
  },

  /** The Linking Test's dice: Sorcery plus only the Spell Pool dice not used for the casting (p.71). */
  linkDice(sorcery, poolLeft) { return nat(sorcery) + nat(poolLeft); },

  /** TN = the Force of the spell; the second try is +2 (p.71). With a detection spell the linked Force is the stored spell's. */
  linkTN(spellForce, attempt = 1) { return Math.max(2, nat(spellForce) + (nat(attempt) > 1 ? 2 : 0)); },

  /**
   * What a Linking Test did (p.71). A first failure must be retried at once with what dice remain; a second failure
   * leaves the spell unlinked and owes the Drain for the spell AND for the Linking Test; all 1s destroys the anchor.
   */
  linkOutcome({ successes = 0, allOnes = false, attempt = 1 } = {}) {
    if (allOnes) return { linked: false, retry: false, destroyed: true, owesSpellDrain: nat(attempt) > 1 };
    if (nat(successes) > 0) return { linked: true, retry: false, destroyed: false, owesSpellDrain: false };
    if (nat(attempt) < 2) return { linked: false, retry: true, destroyed: false, owesSpellDrain: false };
    return { linked: false, retry: false, destroyed: false, owesSpellDrain: true };
  },

  /** A Drain Level raised by `steps` (L→M→S→D, never past D). */
  raiseLevel(level, steps) {
    const i = LEVELS.indexOf(String(level ?? 'M').toUpperCase());
    return LEVELS[Math.min(LEVELS.length - 1, Math.max(0, (i < 0 ? 1 : i) + nat(steps)))];
  },

  /**
   * Linking Drain (p.71), resisted with Willpower and the dice left. With a detection-spell trigger: ITS drain code, plus
   * half the anchor's Force (round down) on the Power and +2 Drain Levels. Without: Power = anchor Force ÷ 2 (round down),
   * Level (M). `detection` = `{ tn, level }` — the detection spell's code already parsed at its Force; null when none.
   */
  linkingDrain({ anchorForce = 0, detection = null } = {}) {
    const half = Math.floor(nat(anchorForce) / 2);
    if (detection && Number.isFinite(Number(detection.tn))) {
      return { tn: Math.max(2, nat(detection.tn) + half), level: Anchoring.raiseLevel(detection.level, 2), withDetection: true };
    }
    return { tn: Math.max(2, half), level: 'M', withDetection: false };
  },

  /** A spell's own Drain is NOT taken at linking; it is the owner's whenever the anchor is triggered (p.71). */
  spellDrainOwedAtLinking: () => false,

  /** …and still the owner's when the anchor is turned off or destroyed before it ever went off (p.71). */
  owesDrainUnused: anchor => Anchoring.isActive(anchor) && !anchor?.triggered,

  /** Dice the anchor "casts" with: the number noted when the spell was cast for linking, never re-rolled for more (p.71). */
  triggerDice(anchor) { return nat(anchor?.dice); },

  /** Who the anchor can aim at: only itself or its holder, unless a detection spell is linked (p.71). */
  targeting(anchor) {
    return anchor?.detection?.name ? 'any target the detection spell detects, in range' : 'itself or the holder of the anchor';
  },

  /** The detection spell's range from the anchor: the standard Force × Magic (p.71), in metres. */
  detectionRange(detectionForce, magic) { return nat(detectionForce) * nat(magic); },

  /** The owner can trigger or stop it as a Simple Action while touching it, whatever the trigger says (p.71). */
  ownerAction: 'Simple Action, in physical contact',

  /**
   * What is left after the anchor goes off (p.71). Instant: goes off once. Sustained: held by the anchor until it is
   * turned off. Permanent: sustained until it becomes permanent, then the anchor deactivates. A reusable anchor must be
   * re-linked after every use; an expendable one is used up when deactivated.
   * @returns {{ keepsSpell:boolean, relink:boolean, burnedOut:boolean }}
   */
  afterUse({ reusable = false, deactivated = true } = {}) {
    if (!deactivated) return { keepsSpell: true, relink: false, burnedOut: false };
    return { keepsSpell: false, relink: !!reusable, burnedOut: !reusable };
  },

  /** An anchor with a linked spell is ACTIVE: dual-natured, and its aura shows the spell(s) (p.71). */
  isActive: anchor => !!anchor?.spellName && !anchor?.destroyed,

  /**
   * An active anchor attacked in astral combat (p.71): defeated → instant linked spells go off, any other is lost;
   * "killed" → the enchantment is gone for good. The spell itself cannot be attacked, only the focus.
   */
  whenDefeated({ duration = 'S', killed = false } = {}) {
    const instant = /^i/i.test(String(duration ?? '').trim());
    return { triggers: instant && !killed, lost: !instant, destroyed: !!killed };
  },

  /** Price, availability, Street Index of an anchor (p.169) — for an UNBONDED one; a bonded one, below. */
  price(kind, force) {
    const k = Anchoring.KINDS[kind];
    if (!k || !(nat(force) > 0)) return null;
    return { nuyen: k.nuyenPerForce * nat(force), avail: k.avail, index: k.index };
  },

  /**
   * To buy a BONDED anchor (p.169 note): 2/48 hrs more Availability, double the Street Index, base cost × 5, plus 1,000¥ ×
   * Force for the linked spells. (⚠ The note says "× Force" only; the Force of the linked spells is taken, and the sum
   * of the stored and detection spell when both ride on it.)
   */
  bondedPrice(kind, force, linkedSpellForce = 0) {
    const base = Anchoring.price(kind, force);
    if (!base) return null;
    const [h, hrs] = base.avail.split('/');
    const extra = parseInt(hrs, 10) + 2;
    return { nuyen: base.nuyen * 5 + 1000 * nat(linkedSpellForce), avail: `${h}/${extra} hrs`, index: base.index * 2 };
  },

  /** The words a card says for a stored spell: what and how many dice. */
  describe(anchor) {
    if (!Anchoring.isActive(anchor)) return 'empty — no spell linked';
    const det = anchor.detection?.name ? ` + ${anchor.detection.name} [F${nat(anchor.detection.force)}] as the trigger` : '';
    return `${anchor.spellName} [F${nat(anchor.force)}], ${nat(anchor.dice)} dice${det}${anchor.trigger ? `; trigger: ${anchor.trigger}` : ''}`;
  },
};
