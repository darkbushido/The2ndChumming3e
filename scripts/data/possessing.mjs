/**
 * Possessing · *Magic in the Shadows pp.76-77* (TODO 393).
 *
 * A projecting initiate who beats an astrally active target in astral combat, dealing only Stun, takes the body for up to
 * grade hours. Pure: plain data in, plain data out. ⚠ Offer, never apply: the system states who may be possessed, the
 * attributes in the saddle, the hours left and the Stun held back — the GM or the player clicks every outcome.
 */
const int = n => (Number.isFinite(Number(n)) ? Math.trunc(Number(n)) : 0);
const nat = n => Math.max(0, int(n));

export const Possessing = {
  PAGE: 'MitS pp.76-77',
  HOUR: 3600,

  /** Hours the initiate can stay: equal to the grade (p.77). */
  hours: grade => nat(grade),

  /**
   * May this target be possessed? Returns the reasons it may NOT be (empty = fine); they are warnings, never refusals.
   * Facts: `projecting` the possessor is projecting; `astrallyActive` the target is (dual-natured, perceiving, astral — a
   * mundane or non-sentient animal is not); `hasBody` / `materialized` (a spirit, or a body made by Materialization);
   * `targetProjecting` the target's mind is out (its body is no longer dual: only possessable after beating it in astral
   * combat with the body in line of sight); `sameLocation` the astral form is at the body; `unconscious` an unconscious dual
   * being cannot resist; `willing`; `sentient`.
   */
  problems({ projecting = true, astrallyActive = true, hasBody = true, materialized = false, targetProjecting = false,
             sameLocation = true, sentient = true, willing = false } = {}) {
    const out = [];
    if (!projecting) out.push('the possessor must be astrally projecting (p.76)');
    if (!astrallyActive) out.push('only astrally active beings (dual-natured critters included) can be possessed (p.76)');
    if (!hasBody) out.push('a being with no physical body cannot be possessed (p.76)');
    if (materialized) out.push('a body made by Materialization (a spirit) cannot be possessed (p.76)');
    if (!sameLocation) out.push('the possessor must be at the body\'s location, with its astral form (p.76)');
    if (willing && !sentient) out.push('a non-sentient being is never a willing host (p.76)');
    if (targetProjecting) out.push('a projecting magician\'s body is not dual-natured: possess it only by beating him in astral combat with the body in line of sight, at once (pp.76-77)');
    return out;
  },

  /** Does the host get to resist? An unconscious dual being cannot; a willing one does not need to (p.76). */
  contested: ({ willing = false, unconscious = false } = {}) => !willing && !unconscious,

  /** The astral combat is fought dealing Stun only; the Stun is HELD and lands when the possessor leaves (p.76). */
  combatDamageIsStunOnly: true,

  /**
   * In the saddle (p.77): the host's Physical Attributes (Body, Quickness, Strength), the possessor's own Mental ones
   * (Intelligence, Willpower, Charisma). Reaction is derived from Quickness and Intelligence ((Q + I) ÷ 2, round down —
   * SR3 p.45), so it follows the two bodies; Magic and the skills are the possessor's — no host skills, spells or memories.
   */
  attributes(host = {}, possessor = {}) {
    const q = int(host.quickness), i = int(possessor.intelligence);
    return {
      body: int(host.body), quickness: q, strength: int(host.strength),
      intelligence: i, willpower: int(possessor.willpower), charisma: int(possessor.charisma),
      reaction: Math.floor((q + i) / 2), magic: int(possessor.magic),
    };
  },

  /** +2 on every target number for an unwilling or unconscious host — its subconscious resistance (p.77). */
  tnModifier: ({ willing = false } = {}) => (willing ? 0 : 2),

  /** Drain taken while possessing is PHYSICAL damage to the possessor's astral form, not the host's body (p.77). */
  drainIsPhysical: true,

  /** Damage to the body goes to the host; mana-based magic used on the possessed body affects the possessor (p.77). */
  damageGoesTo: 'host',
  manaMagicAffects: 'possessor',

  /** Seconds the possession has run, hours left, and whether the time is up (p.77: staying longer disrupts the possessor). */
  clock({ startedAt = 0, now = 0, hours = 0 } = {}) {
    const used = Math.max(0, int(now) - int(startedAt));
    const left = Math.max(0, nat(hours) * Possessing.HOUR - used);
    return { usedHours: Math.floor(used / Possessing.HOUR), leftHours: Math.ceil(left / Possessing.HOUR), leftSeconds: left, expired: left <= 0 };
  },

  /** A masking possessor can hide the host's astral form: treat the host as a focus of Force = its Essence (p.77). */
  maskForce: hostEssence => Math.max(0, Math.ceil(Number(hostEssence) || 0)),

  /**
   * Leaving (willingly or not): the host takes the Stun held from the astral combat at once. A WILLING host also resists
   * Drain — Power = the possessor's Magic + grade, Level Deadly, Stun, resisted with Willpower (p.77). Cumulative with
   * damage the body took meanwhile. The host remembers nothing.
   */
  departure({ stunHeld = 0, willing = false, magic = 0, grade = 0 } = {}) {
    return {
      stunHeld: nat(stunHeld),
      hostDrain: willing ? { tn: Math.max(2, nat(magic) + nat(grade)), level: 'D', stun: true } : null,
      remembers: false,
    };
  },

  /** Ways out: the host knocked out or killed disrupts the possessor (p.176); banishing (an Opposed Magic Test) or astral combat. */
  DISMOUNTS: Object.freeze(['host killed or knocked out (disrupts)', 'banished (an Opposed Magic Test)', 'driven out in astral combat', 'time up (grade in hours)']),

  /** Riggers and deckers possessed are dumped from the vehicle or icon at once (p.76). */
  dumpsRiggerOrDecker: true,
};
