/**
 * Spirits of the elements · Magic in the Shadows pp.105-106 (the maintainer, 2026-12-21). Pure — no Foundry.
 *
 * A type of nature spirit: summoned the same way (SR3 p.186), each with a natural domain, one per domain at a time (p.105).
 * Five types, one per wuxing stem: manitou (wood), salamander (fire), gnome (earth), sylph (metal), undine (water).
 * C, I, W and Magic equal Force, Essence is (F)A, and each prints its own Reaction and physical Initiative; astral Initiative is F + 20.
 * Quickness is printed as "(F + n) x m": the multiplier is the movement multiplier, as for the elementals.
 * The book gives them mainly to followers of the Path of Wuxing (p.17); some bards and shamans learn certain ones (pp.16, 21, 105).
 * ⚠ Warn, never refuse. ⚠ Not elementals: a wujen cannot summon or control those (p.18).
 */

/** `b`/`q`/`s`/`r` are modifiers to Force; `init` is the physical initiative base; `moveX` the movement multiplier. */
const TYPES = {
  manitou: {
    label: 'Manitou', stem: 'Wood', domain: 'Wood', hint: 'thick, healthy trees and plant life', page: 106,
    b: 3, q: 0, s: 1, r: 0, moveX: 2, init: 10, attack: '(STR)S',
    powers: ['Accident', 'Concealment', 'Confusion', 'Engulf ((Force)S Stun: roots and vines)', 'Fear', 'Guard', 'Magical Guard', 'Materialization'],
    weakness: '',
  },
  salamander: {
    label: 'Salamander', stem: 'Fire', domain: 'Flames', hint: 'great natural heat or flame', page: 106,
    b: 1, q: 2, s: -2, r: 1, moveX: 3, init: 10, attack: '(STR)M',
    powers: ['Engulf', 'Flame Aura', 'Immunity (Fire)', 'Innate Spell (Flamethrower)', 'Guard', 'Magical Guard', 'Materialization', 'Psychokinesis'],
    weakness: 'Vulnerability (Water)',
  },
  gnome: {
    label: 'Gnome', stem: 'Earth', domain: 'Ground', hint: 'large amounts of exposed natural earth', page: 105,
    b: 4, q: -2, s: 4, r: -2, moveX: 2, init: 8, attack: '(STR)S, +1 Reach',
    powers: ['Concealment', 'Engulf', 'Fear', 'Guard', 'Magical Guard', 'Materialization'],
    weakness: 'Vulnerability (Air)',
  },
  sylph: {
    label: 'Sylph', stem: 'Metal', domain: 'Winds', hint: 'strong natural wind currents', page: 106,
    b: -2, q: 3, s: -3, r: 2, moveX: 4, init: 12, attack: '(STR)M Stun',
    powers: ['Concealment', 'Confusion', 'Engulf', 'Guard', 'Magical Guard', 'Materialization', 'Movement', 'Psychokinesis'],
    weakness: 'Vulnerability (Earth)',
  },
  undine: {
    label: 'Undine', stem: 'Water', domain: 'Waves', hint: 'a strong natural current of water', page: 106,
    b: 2, q: 0, s: 0, r: -1, moveX: 2, init: 9, attack: '(STR)S Stun',
    powers: ['Accident', 'Concealment', 'Engulf', 'Guard', 'Magical Guard', 'Materialization', 'Movement', 'Search'],
    weakness: 'Vulnerability (Fire)',
  },
};

const str = v => (v == null ? '' : String(v)).trim();

export const ElementSpirits = {
  TYPES,
  CATEGORY: 'element',
  PAGE: 'MitS pp.105-106',

  /** Is this spirit type key one of the five? */
  is(typeKey) { return Object.hasOwn(TYPES, str(typeKey)); },

  /** The type key for a wuxing stem ('Metal' → 'sylph'), or null. */
  typeFor(stem) { return Object.keys(TYPES).find(k => TYPES[k].stem.toLowerCase() === str(stem).toLowerCase()) ?? null; },

  /** The stat line at a Force, the same shape as `NatureSpirits.stats`. */
  stats(typeKey, F) {
    const t = TYPES[typeKey];
    return {
      body: F + t.b, quickness: F + t.q, strength: F + t.s, charisma: F, intelligence: F, willpower: F,
      essence: F, magic: F, reaction: F + t.r,
      initiative: F + 20,                  // astral; + 1D6
      initiativePhysical: F + t.init,      // physical; + 1D6
      moveMultiplier: t.moveX,
    };
  },

  /** The printed attack, its weakness (null when it prints none), and the powers with the weakness listed among them. */
  attack(typeKey) { return TYPES[typeKey].attack; },
  weakness(typeKey) { return TYPES[typeKey].weakness || null; },
  powers(typeKey) {
    const w = ElementSpirits.weakness(typeKey);
    return [...TYPES[typeKey].powers, ...(w ? [`Weakness: ${w}`] : [])];
  },

  /** How far from where it was summoned the domain reaches: Force × 10 m, a guide for the GM (p.105). */
  radius(force) { return Math.max(0, Math.trunc(Number(force) || 0)) * 10; },

  /** A follower of the Path of Wuxing (p.17): a Wu Fa, or a magician whose tradition is named for it. */
  wuxing(sys) { return str(sys?.magicType) === 'Wu Fa' || /wu\s?jen|wuxing/i.test(str(sys?.magicTraditionName)); },

  /**
   * Can this magician (its `system`) summon spirits of the elements at all? Wuxing followers, the Paths that conjure them
   * (p.21), and shamans who learned one — a full magician or a conjurer, never a shamanist or a houngan (pp.16, 19).
   */
  canConjure(sys) {
    if (ElementSpirits.wuxing(sys)) return true;
    const named = str(sys?.magicTraditionName);
    if (/voodoo|voudoun|santer/i.test(named)) return false;
    if (/\bbard\b|\br[ií]gh\b/i.test(named)) return true;
    return str(sys?.magicTradition) === 'Shamanic' && str(sys?.magicType) !== 'Shamanist';
  },

  /**
   * A full wujen or wujen conjurer summons spirits of the elements and spirits of man, and nothing else: no elementals, no spirits
   * of the land, sky or waters (p.18). `category`/`cls` are the SPIRIT_TYPES ones. '' for a Wu Fa (`WuFa.spiritWarning` speaks) or anyone else.
   */
  wujenWarning(sys, category, cls = '') {
    if (!ElementSpirits.wuxing(sys) || str(sys?.magicType) === 'Wu Fa') return '';
    const what = category === 'elemental' ? 'elementals' : category === 'nature' && cls !== 'man' ? 'spirits of the land, sky or waters' : '';
    return what ? `A wujen cannot summon ${what}: only spirits of the elements and spirits of man (MitS p.18). GM's call.` : '';
  },

  /** What the summon dialog says about who is summoning, or ''. */
  summonerWarning(sys) {
    if (ElementSpirits.wuxing(sys) || /\bbard\b|\br[ií]gh\b/i.test(str(sys?.magicTraditionName))) return '';
    if (ElementSpirits.canConjure(sys)) {
      return 'A shaman summons a spirit of the elements only after learning that one type, and gives up spirits of man for it (MitS p.16). GM\'s call.';
    }
    return 'Spirits of the elements are summoned by followers of the Path of Wuxing, and by some bards and shamans (MitS pp.16, 105). GM\'s call.';
  },
};
