/**
 * Conjuring extras · *SR3 pp.166-167 (lodge, library, circle), pp.184-188 (elementals and their services), p.305; MitS p.169
 * (materials)* (TODO 369, part 3). Elemental services, the Conjuring library, the circle, the lodge and the materials.
 * ⚠ Warn, never refuse: a missing library or circle is said, never a block. Pure — plain data in, plain data out.
 */
import { Foci } from './foci.mjs';

const int = v => Math.trunc(Number(v) || 0);
const nat = v => Math.max(0, int(v));
const norm = s => String(s ?? '').toLowerCase().trim();

/** The five services; each costs one of the elemental's services to start, and it performs one at a time (p.187). */
export const SERVICES = {
  aidSorcery: { label: 'Aid Sorcery',     note: 'Dice for Sorcery Tests of one category, like an auxiliary Spell Pool; each die costs 1 Force (p.187).' },
  aidStudy:   { label: 'Aid Study',       note: 'Its Force in dice to a learning attempt, for a spell of its category; once per spirit per spell (p.187).' },
  sustaining: { label: 'Spell Sustaining', note: 'Holds a spell of its category: a Combat Turn per Force, or bound for Force days losing 1 Force a day (p.187).' },
  physical:   { label: 'Physical Service', note: 'It materialises and uses its powers: burn a door, move a weight, fight (p.187).' },
  remote:     { label: 'Remote Service',  note: 'It leaves your radius on one task and is free of its bond afterwards; other services are forfeited (p.187).' },
};

/** Which spell category each element aids (p.187). No elemental aids Health. */
export const ELEMENT_AID = { fire: 'Combat', air: 'Detection', water: 'Illusion', earth: 'Manipulation' };

/** What each elemental arises from (p.186-187). */
export const ELEMENT_SOURCE = {
  fire: 'a bonfire, fireplace or large brazier (mind alarms and sprinklers)',
  water: 'a large pool or tub of water, or a circle beside a body of water',
  air: 'great quantities of burning incense (mind smoke detectors)',
  earth: 'a man-sized heap of earth, clay or rock, or a circle on open ground',
};

export const Conjuring = {
  SERVICES, ELEMENT_AID,

  /** 'fire_elemental' → 'fire'; '' for anything else. */
  elementOf: typeKey => { const m = /^(fire|water|air|earth)_elemental$/.exec(norm(typeKey)); return m ? m[1] : ''; },

  /** The category an element aids, or null (Health is never aided). */
  aidCategory: element => ELEMENT_AID[norm(element)] ?? null,
  /** Does the element aid a spell of this category? Manipulation covers its subtypes (Control, Telekinetic…). */
  aids: (element, spellCategory) => { const c = ELEMENT_AID[norm(element)]; return !!c && Foci.categoryCovers(c, spellCategory); },

  /**
   * Aid Sorcery: `dice` asked of an elemental with `force` left. Each die reduces its Force by one; at 0 it vanishes
   * (and can be called again at full Force, p.187). Returns what it can give, what remains, and whether it is gone.
   */
  aidSpend(force, dice) {
    const f = nat(force), d = Math.min(nat(dice), f);
    return { dice: d, left: f - d, vanished: f - d <= 0 };
  },

  /**
   * The Force an elemental has NOW: what Aid Sorcery took stays gone — a second service does not refill it. Only vanishing
   * at 0 and being called again brings it back to full (p.187).
   */
  forceNow: (force, spent = 0) => Math.max(0, nat(force) - nat(spent)),

  /** Aid Study: the spirit's Force in dice (p.187). */
  aidStudyDice: force => nat(force),
  /** One spirit, one time, for a given spell (p.187). `used` = the ids that already helped with it. */
  aidStudyAllowed: (used, spiritId) => !(used ?? []).includes(spiritId),

  /** Sustaining a spell: a Combat Turn per point of Force (p.187)… */
  sustainTurns: force => nat(force),
  /** …or bound to it for days equal to its Force, losing a point of Force a day or part of one (p.187). */
  boundDays: force => nat(force),
  boundForceAfter: (force, daysElapsed) => Math.max(0, nat(force) - Math.ceil(Math.max(0, Number(daysElapsed) || 0))),

  /** How many elementals a mage binds at once: Charisma (p.186). Shown, never enforced. */
  bindLimit: charisma => nat(charisma),
  overBound: (bound, charisma) => nat(bound) >= nat(charisma),

  /** A called elemental stays within (Willpower + Charisma + Magic) × 10 metres of its master (p.187). */
  radius: (willpower, charisma, magic) => (nat(willpower) + nat(charisma) + nat(magic)) * 10,

  /** An extra service is used every 24 hours an elemental is present, even while busy (p.186). */
  idleServices: hoursPresent => Math.floor(Math.max(0, Number(hoursPresent) || 0) / 24),

  /** The summoning ritual takes the elemental's Force in hours and is an Exclusive Action (p.186). */
  summonHours: force => nat(force),

  /** Conjuring materials: Force × 1,000¥, Force/24 hrs (elemental); ally and watcher: Force/36 hrs (MitS p.169); used up whatever happens. */
  materials(force, kind = 'elemental') {
    const f = nat(force);
    return { nuyen: f * 1000, avail: `${f}/${kind === 'elemental' ? 24 : 36} hrs`, usedUp: true };
  },

  /** A hermetic library: rating² × 1,000¥; upgrading costs the difference; rented at rating × 100¥ an hour (p.167). */
  libraryCost: rating => nat(rating) ** 2 * 1000,
  libraryUpgrade: (from, to) => Math.max(0, Conjuring.libraryCost(to) - Conjuring.libraryCost(from)),
  libraryRent: rating => nat(rating) * 100,
  /** A hermetic circle: a rating-hour, rating-metre drawing costing rating² ¥; permanent: rating days and rating² × 100¥ (p.167). */
  circle: (rating, permanent = false) => ({
    hours: permanent ? nat(rating) * 24 : nat(rating), diameter: nat(rating),
    nuyen: permanent ? nat(rating) ** 2 * 100 : nat(rating) ** 2,
  }),
  /** A shamanic lodge: 500¥ a Force point; set up in Force days; raising it costs the difference and days (p.166-167). */
  lodge: (rating, from = 0) => ({ nuyen: Math.max(0, nat(rating) - nat(from)) * 500, days: Math.max(0, nat(rating) - nat(from)) }),

  /**
   * What an elemental summoning needs from the sheet, as sentences (p.186): a Conjuring library and a hermetic circle of
   * that element's kind, each rated at least the Force, plus materials. `items` = `{ name, rating }`.
   */
  preparation(items, element, force) {
    const need = nat(force), el = norm(element);
    const rated = (re, also) => Math.max(0, ...(items ?? []).filter(x => re.test(x.name) && (!also || also.test(x.name))).map(x => nat(x.rating)));
    const library = rated(/librar/i, /conjur/i);
    const anyCircle = rated(/circle/i);
    const circle = el ? rated(/circle/i, new RegExp(el, 'i')) : anyCircle;
    const warn = [];
    if (library < need) warn.push(`Needs a Conjuring library of rating ${need}${library ? `; the sheet has ${library}` : '; none on the sheet'} (p.186).`);
    if (circle < need) warn.push(`Needs a hermetic circle${el ? ` for ${el}` : ''} of rating ${need}${circle ? `; the sheet has ${circle}` : anyCircle ? `; the sheet's circles are not for ${el}` : '; none on the sheet'} (p.186).`);
    return { ok: !warn.length, library, circle, warn, materials: Conjuring.materials(need), hours: Conjuring.summonHours(need), source: ELEMENT_SOURCE[el] ?? '' };
  },

  /**
   * A "Binding" tally: how many elementals this conjurer has bound, from the summoned spirits' flags. ⚠ A guard elemental — bound to a
   * site by paying Karma equal to its Force (MitS p.98, TODO 219) — "no longer counts against the mage's Charisma limit".
   */
  boundCount: spirits => (spirits ?? []).filter(s => s.elemental && !s.guard && (s.services > 0 || s.remote)).length,
};
