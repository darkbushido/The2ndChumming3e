/**
 * Wu Fa — the aspected magician dedicated to one wuxing stem · Magic in the Shadows p.19 (TODO 303 follow-up). Pure — no Foundry.
 *
 * MitS p.19 ("Wujen aspected magicians"): the five wuxing stems — wood, fire, earth, metal, water — match the five spell
 * categories (wood = detection, fire = combat, earth = health, metal = manipulation, water = illusion). A wu fa "can only cast
 * spells and summon spirits that relate to one stem": a wood wu fa casts detection spells and conjures spirits of wood; a metal wu
 * fa casts manipulation spells and conjures spirits of the wind (sylphs). The book gives those two examples; the other three
 * spirits are the matching spirit of the element named on MitS p.105 (flames, ground, waves). A wu fa may be a conjurer-style or
 * sorcerer-style wujen too, but the book gives no separate rule — the type here covers both.
 * The five spirits themselves are `data/element-spirits.mjs` (MitS pp.105-106).
 *
 * ⚠ Warn, never refuse: every check returns a sentence for the GM, or '' when the cast or summoning is within the stem.
 */

export const TYPE = 'Wu Fa';

/** The five stems in the book's order: the spell category and the spirit of the element each owns. */
export const STEMS = Object.freeze({
  Wood:  { category: 'Detection',    spirit: 'manitous (spirits of wood)',        type: 'manitou' },
  Fire:  { category: 'Combat',       spirit: 'salamanders (spirits of the flames)', type: 'salamander' },
  Earth: { category: 'Health',       spirit: 'gnomes (spirits of the ground)',    type: 'gnome' },
  Metal: { category: 'Manipulation', spirit: 'sylphs (spirits of the winds)',     type: 'sylph' },
  Water: { category: 'Illusion',     spirit: 'undines (spirits of the waves)',    type: 'undine' },
});
export const STEM_NAMES = Object.freeze(Object.keys(STEMS));

const str = v => (v == null ? '' : String(v)).trim();

export const WuFa = {
  TYPE, STEMS, STEM_NAMES,
  PAGE: 'MitS p.19',

  /** A stem's canonical name from any casing ('metal' → 'Metal'); '' when it is not one of the five. */
  stemName(v) { const s = str(v).toLowerCase(); return STEM_NAMES.find(n => n.toLowerCase() === s) ?? ''; },

  /** Is this actor (its `system`) a Wu Fa? */
  is(sys) { return str(sys?.magicType) === TYPE; },

  /** The stem a Wu Fa follows, or ''. */
  stemOf(sys) { return WuFa.is(sys) ? WuFa.stemName(sys?.magicStem) : ''; },

  /**
   * A warning for casting `category` spells, or ''. A Wu Fa with no stem set is told to pick one; any other magician gets ''.
   */
  spellWarning(sys, category) {
    if (!WuFa.is(sys)) return '';
    const stem = WuFa.stemOf(sys);
    if (!stem) return 'A Wu Fa follows one wuxing stem and can only cast that stem\'s spells — set the Stem on the Magic tab (MitS p.19). GM\'s call.';
    const want = STEMS[stem].category;
    if (str(category).toLowerCase() === want.toLowerCase()) return '';
    return `A ${stem} wu fa can only cast ${want.toLowerCase()} spells (MitS p.19); this is ${str(category) ? `a ${str(category).toLowerCase()} spell` : 'a spell with no category'}. GM's call.`;
  },

  /**
   * A warning for conjuring a spirit of `category` and `typeKey` (the `SPIRIT_TYPES` key), or ''. A wu fa conjures only its
   * stem's spirit of the element (MitS p.19); every other spirit warns, another stem's and the elementals included.
   */
  spiritWarning(sys, category, typeKey = '') {
    if (!WuFa.is(sys)) return '';
    const stem = WuFa.stemOf(sys);
    if (!stem) return 'A Wu Fa follows one wuxing stem and conjures only that stem\'s spirits — set the Stem on the Magic tab (MitS p.19). GM\'s call.';
    if (str(category) === 'element' && str(typeKey) === STEMS[stem].type) return '';
    return `A ${stem} wu fa conjures only ${STEMS[stem].spirit} (MitS p.19, p.105); this spirit is not one. GM's call.`;
  },
};
