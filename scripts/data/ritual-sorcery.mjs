/**
 * Ritual sorcery · *MitS pp.34-38, Magical Gear Table p.169* (TODO 369, part 2).
 *
 * A team pools its Sorcery into a Ritual Pool and casts one spell, hour by hour: Linking Test (when the target
 * cannot be seen), Sending Test, Sorcery Test, Spell Resistance, Drain for every member. Rules only — the guided
 * flow and its cards are `SR3ERitual.js`. ⚠ Offer, never apply: every figure here is shown, none is enforced.
 *
 * Pure: plain data in, plain data out.
 */
import { SpellPoolCap } from './spell-pool-cap.mjs';
import { PermanentSpell } from './permanent-spell.mjs';
import { Conjuring } from './conjuring-extras.mjs';
import { SpellResult } from './spell-result.mjs';
import { Centering } from './metamagic.mjs';

const int = v => Math.trunc(Number(v) || 0);
const nat = v => Math.max(0, int(v));

/** Sending Target Number Table (MitS p.37). */
export const SENDING_BASE = { place: 6, person: 6, object: 8, astral: 8 };
export const SENDING_LABELS = { place: 'A place', person: 'A person', object: 'An object', astral: 'An astral form' };
/** …and its modifiers: a target moving faster than normal movement (plane, car, train) +2; an area spell −1. */
export const SENDING_MODS = { fast: 2, area: -1 };

/** Linking Test Table (MitS p.37): how closely the team can place the target. */
export const LINK_BASE = { county: 5, province: 7, continent: 9, unknown: 11 };
export const LINK_LABELS = {
  county: 'City or county known', province: 'State, province or country known',
  continent: 'Continent known', unknown: 'Location unknown',
};
/** Linking modifiers: astrally active −2; within an astral barrier + the barrier's Force; hidden by a concealment power + the critter's Essence. */
export const LINK_ASTRAL_ACTIVE = -2;

/** Ritual Sorcery Materials (MitS p.169): nuyen per Force by category; every shipped category maps to one of the five. */
export const MATERIALS_PER_FORCE = { combat: 1000, detection: 100, health: 500, illusion: 100, manipulation: 1000 };
const MANIPULATION_KINDS = ['control', 'elemental', 'telekinetic', 'transformation'];

export const RitualSorcery = {
  SENDING_BASE, SENDING_MODS, LINK_BASE, MATERIALS_PER_FORCE,

  /** Elemental manipulation cannot be cast as ritual sorcery (p.34). Every other spell can. */
  allowed: category => !/^\s*elemental\s*$/i.test(String(category ?? '')),

  /** The team is as big as its smallest Sorcery rating (leader included): Sorcery 4 means three others (p.34). */
  maxTeam: members => {
    const ratings = (members ?? []).map(m => nat(m.sorcery));
    return ratings.length ? Math.min(...ratings) : 0;
  },
  overSize: members => (members ?? []).length > RitualSorcery.maxTeam(members),

  /**
   * One member's dice: Sorcery, plus the Ritual Sorcery specialisation's bonus (p.34). `spec` is that bonus
   * in dice; `true` is the chargen gap of 2. The spotter adds none (p.37).
   */
  memberDice: m => (m?.spotter ? 0 : nat(m?.sorcery) + (m?.spec === true ? 2 : nat(m?.spec))),

  /** The Ritual Pool: the members' dice combined at the start; it does not refresh (p.36). */
  pool: members => (members ?? []).reduce((s, m) => s + RitualSorcery.memberDice(m), 0),

  /**
   * A member withdraws, dies or is knocked out: the pool loses that member's Sorcery. If that empties it the spell
   * aborts and every member resists Drain (p.36-37). The leader can never withdraw.
   */
  lose(pool, member) {
    const left = Math.max(0, nat(pool) - RitualSorcery.memberDice(member));
    return { pool: left, aborted: left <= 0 };
  },

  /**
   * Anything the book requires that the sheet does not show, as sentences — warned, never refused. `members` =
   * `{ name, sorcery, knowsForce (the learned Force of the spell, null = does not know it), tradition, spotter }`.
   * `place` = `{ kind: 'lodge'|'circle', rating }` of the leader's.
   */
  warnings({ spell = {}, force = 0, members = [], place = null, sameTradition = true, totem = '' } = {}) {
    const out = [];
    const f = nat(force);
    if (!RitualSorcery.allowed(spell.category)) out.push('Elemental manipulation spells cannot be cast as ritual sorcery (p.34).');
    for (const m of members) {
      if (m.knowsForce == null) out.push(`${m.name} does not know ${spell.name || 'the spell'} (every member must, p.34).`);
      else if (nat(m.knowsForce) < f) out.push(`${m.name} knows it only at Force ${nat(m.knowsForce)}; the ritual is Force ${f} (p.34).`);
    }
    if (!sameTradition) out.push('Members must belong to the same magical tradition — shamans of different totems may mix (p.34).');
    if (RitualSorcery.overSize(members)) out.push(`The team is ${members.length}; its smallest Sorcery allows ${RitualSorcery.maxTeam(members)} (p.34).`);
    if (!place) out.push(`No lodge or circle of rating ${f} on the sheet — a shaman needs a shamanic lodge, a mage a hermetic circle, rating at least the Force (p.34).`);
    else if (nat(place.rating) < f) out.push(`The ${place.kind} is rating ${nat(place.rating)}; the Force is ${f} (p.34).`);
    const lodge = RitualSorcery.lodgeWarning(place?.forWhat, totem, place?.kind);
    if (lodge) out.push(lodge);
    return out;
  },

  /** Ritual materials: nuyen per Force by the spell's category; used up whatever the outcome (p.34). Null = unknown category. */
  materials(category, force) {
    const c = String(category ?? '').trim().toLowerCase();
    const key = MANIPULATION_KINDS.includes(c) ? 'manipulation' : c;
    const per = MATERIALS_PER_FORCE[key];
    if (per === undefined) return null;
    return { nuyen: per * nat(force), perForce: per, avail: '3/24 hrs', legality: key === 'combat' ? '8P-T' : 'Legal' };
  },

  /** Target number of the Linking Test (p.37). `link` = a LINK_BASE key; modifiers as the table. */
  linkTN({ location = 'unknown', astralActive = false, barrier = 0, concealment = 0 } = {}) {
    const base = LINK_BASE[location] ?? LINK_BASE.unknown;
    return Math.max(2, base + (astralActive ? LINK_ASTRAL_ACTIVE : 0) + nat(barrier) + nat(concealment));
  },

  /** Target number of the Sending Test (p.37). */
  sendingTN({ target = 'person', fast = false, area = false } = {}) {
    const base = SENDING_BASE[target] ?? SENDING_BASE.person;
    return Math.max(2, base + (fast ? SENDING_MODS.fast : 0) + (area ? SENDING_MODS.area : 0));
  },

  /**
   * Hours for the link or the sending: the Force in hours ÷ the successes, rounded up. No successes → null: the spell
   * aborts and everyone resists Drain (p.37) — never invent a time.
   */
  hours(force, successes) {
    const s = nat(successes);
    return s > 0 ? Math.max(1, Math.ceil(nat(force) / s)) : null;
  },

  /** What a target must roll to notice the sending: Perception TN 10, or 8 if Awakened (p.37). */
  noticeTN: awakened => (awakened ? 8 : 10),
  /** An astral observer: TN 10 − the spell's Force + the hours left in the sending (p.37). */
  observerTN: (force, hoursLeft) => Math.max(2, 10 - nat(force) + nat(hoursLeft)),
  /** Naming one member from the astral signature: 5 + half the team, rounded up, in Assensing successes (p.36). */
  signatureSuccesses: teamSize => 5 + Math.ceil(nat(teamSize) / 2),

  /** The area spell's base radius is the LEADER's Magic, widened or narrowed by dice from the pool (p.38). */
  radius: leaderMagic => nat(leaderMagic),
  /** A Detection spell's normal range is (Force × Magic) metres, with the leader's Magic (p.38). */
  detectionRange: (force, leaderMagic) => nat(force) * nat(leaderMagic),

  /** Sustaining a ritual spell with leftover pool dice: hours = the leader's Magic × the dice allocated (p.38). */
  sustainHours: (leaderMagic, dice) => nat(leaderMagic) * nat(dice),

  /** A focus adds its dice only once over the whole ritual, not at each stage (p.36). */
  focusOnce: (alreadyUsed, force) => (alreadyUsed ? 0 : nat(force)),

  /* ── TODO 420: the Sorcery Test's own resistance, an elemental's aid, a lost leader, a held spell ──────────────── */

  /**
   * The spell context the ordinary Resist Spell cards read, for the ritual's Sorcery Test (MitS p.38: "Make a standard
   * Spell Resistance Test, if required"). Elemental manipulation cannot be a ritual, so none of the dodge paths apply.
   * `level` is the Damage Level for a Combat spell; Power = Force. A non-damaging spell states its result, never damage.
   */
  /** Spell Pool dice a ritual Sorcery Test may take · SR3 p.182: no more than the Sorcery (Ritual Pool) dice allocated. */
  sorcerySpell: (step, spellWanted, poolDice) => (step === 'sorcery' ? SpellPoolCap.sorceryTest(spellWanted, poolDice) : nat(spellWanted)),

  /** Is the leader barred from the Spell Pool on Drain? · MitS p.38: "except the leader, if she used hers during the ritual". */
  drainSpellPool: (memberRef, ctx, left) => (memberRef === ctx?.leader && ctx?.leaderSpellUsed ? 0 : nat(left)),

  /** Did the Sorcery Test bring the spell off? No successes, or all ones, is a failed spell: nothing to resist or hold (SR3 p.182). */
  sorceryWorks(successes, allOnes = false) { return nat(successes) > 0 && !allOnes; },

  /** Does the leader name a Damage Level for this spell? A Combat spell, or a "DL" Drain Code (SR3 pp.193-194). */
  takesDrainLevel: (drain, category) => /^\s*combat\s*$/i.test(String(category ?? '')) || !!PermanentSpell.drainLevelSource(drain, category),

  resistContext({ leaderRef, targetRefs = [], willingRefs = [], team = [], spell = {}, force = 1, level = 'M', isStun = false } = {}) {
    const f = Math.max(1, nat(force)), lvl = ['L', 'M', 'S', 'D'].includes(level) ? level : 'M';
    const category = spell.category ?? '';
    return {
      attackerActorId: leaderRef, targetActorIds: [...targetRefs], willingTargetIds: [...willingRefs],
      spellId: spell.id, spellName: spell.name ?? 'Spell', force: f, spellType: spell.type ?? '', spellTarget: spell.target ?? '',
      isElemental: false, isFling: false, isClout: false, isCombatSpell: /^\s*combat\s*$/i.test(String(category)),
      isDetection: /^\s*detection\s*$/i.test(String(category)),
      noDamage: !SpellResult.isDamaging(category, spell.name), category, bookPage: spell.bookPage ?? '',
      rawDamage: `${f}${lvl}`, damageBase: { power: f, level: lvl, isStun: !!isStun }, drainStr: spell.drain ?? '', duration: spell.duration ?? '',
      ritual: true, ritualTeam: [...team],   // a reflected ritual spell strikes the whole team (MitS p.36)
    };
  },

  /**
   * The elementals that could aid this ritual: one for the whole ritual, from any member (MitS p.36, SR3 p.187). `holders` =
   * `[{ holder, spiritId, spiritName, element, force }]`; only those aiding the spell's category with Force left.
   */
  aidCandidates: (holders, category) => (holders ?? []).filter(h => nat(h.force) > 0 && Conjuring.aids(h.element, category)),

  /** Its dice go into the Ritual Pool at the start, each costing the elemental a point of Force (SR3 p.187); one elemental only. */
  aid: (candidate, wanted) => {
    if (!candidate) return { dice: 0, left: 0, vanished: false };
    return Conjuring.aidSpend(candidate.force, wanted);
  },

  /** What ends a ritual outright: the leader loses consciousness or dies; the spotter is killed or driven away; the ritual outlasts the spotter's projection (MitS p.36-37). Every member then resists Drain. */
  aborts: event => ['leaderDown', 'spotterLost', 'spotterOutlasted'].includes(event),

  /** Leftover Ritual Pool dice put on holding a Sustained spell: hours = leader's Magic × dice, never more than are left (p.38). */
  hold(leaderMagic, leftover, dice) {
    const d = Math.min(nat(leftover), nat(dice));
    return { dice: d, hours: RitualSorcery.sustainHours(leaderMagic, d), left: nat(leftover) - d };
  },

  /* ── TODO 640: the leader's tweaks, Centering, the noticing, the lodge's totem, the dual-natured team ─────────── */

  /**
   * A totem, patron loa or Path modifier on the leader's test (MitS pp.36-38): the data is the table's, so the leader types it —
   * a target-number change and a dice change, applied once, never read from a totem list.
   */
  adjust: (tn, dice, { tnMod = 0, diceMod = 0 } = {}) => ({ tn: Math.max(2, int(tn) + int(tnMod)), dice: Math.max(0, int(dice) + int(diceMod)) }),

  /** Centering: only the LEADER centers for successes; every member may center to resist Drain (MitS p.36). */
  leaderBonus: (centering, successes) => Centering.successBonus(centering, successes),
  drainBonus: (centering, successes) => Centering.drainBonus(centering, successes),
  centersFor: who => ({ leader: ['success', 'drain'], member: ['drain'] }[who] ?? []),

  /** A shaman's lodge belongs to a totem; the leader's must be that one (MitS p.34, p.38 "not the lodge's"). Blank = nothing to compare. */
  lodgeWarning(lodgeFor, totem, kind = 'lodge') {
    const l = String(lodgeFor ?? '').trim().toLowerCase(), t = String(totem ?? '').trim().toLowerCase();
    if (kind !== 'lodge' || !l || !t) return '';
    return l.includes(t) || t.includes(l) ? '' : `The lodge is ${lodgeFor}'s; the leader follows ${totem} — only the leader's own totem modifiers count, and a lodge serves its own totem's shamans (p.34, p.38).`;
  },

  /** The target of a sending notices on a single success (p.37); a magician or past target knows it for a sending. */
  noticed: successes => nat(successes) >= 1,
  noticeLine: ({ successes, magician = false, pastTarget = false } = {}) => (nat(successes) >= 1
    ? `a "creepy feeling" of imminent danger${magician || pastTarget ? ' — recognised as a sending' : ''}${magician ? '; with astral perception an Assensing Test tells more of the spell and its Force' : ''}`
    : 'nothing'),

  /** The team goes dual-natured; the spotter projects (MitS p.36). Spotters are marked on their member record. */
  dualPlan(members) {
    const live = (members ?? []).filter(m => !m.out);
    return { dual: live.filter(m => !m.spotter).map(m => m.ref), spotter: live.find(m => m.spotter)?.ref ?? null };
  },

  /** Who still owes Drain at the end: everyone but those who left, who resisted theirs on leaving, with no share of the pool (p.37). */
  drainTeam: team => (team ?? []).filter(m => !m.out),

  /** Leftover dice hold a SUSTAINED spell (p.38): an instant or permanent one has nothing to hold. A blank duration is offered. */
  holdable: duration => !/^\s*[ip]/i.test(String(duration ?? '')),

  /** Drain after the Sorcery Test: every member resists as if they cast it; the leader hands out the leftover pool (p.38). */
  drainShares: (leftover, memberCount) => {
    const n = Math.max(1, nat(memberCount)), base = Math.floor(nat(leftover) / n), extra = nat(leftover) % n;
    return Array.from({ length: n }, (_, i) => base + (i < extra ? 1 : 0));
  },
};
