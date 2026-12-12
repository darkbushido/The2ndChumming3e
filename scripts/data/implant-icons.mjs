/**
 * Which drawn icon a cyberware or bioware item shows · TODO 185: *"show the thing"* — bioware muscle as a
 * cluster of fibres, an organ as that organ; cyberware by where it sits and what it does.
 *
 * The icons are drawn by `tools/build-item-icons.mjs` (`IMPLANT_ICONS`), in the armour and weapon style.
 * `item-icons.mjs` `itemIcon` calls `ImplantIcons.iconOf` — through the class, so `tests/mutants.mjs` can
 * swap it — and the usual stock-only rule (`isStockImage`) guards a picture someone chose.
 *
 * Cyberware is read from `cyberwareCategory` first where the category IS the location (Eyeware, Earware,
 * Communications, Cyberweapons), then from the name, then from the category again as a fallback.
 * Bioware is read from its name first (the organ it is), then `biowareCategory`.
 */

/** Cyberware categories that settle the icon whatever the name says ("Eye, Datajack" is an eye). */
export const CYBER_CATEGORY_FIRST = {
  Eyeware: 'cyber-eye', Earware: 'cyber-ear', Communications: 'cyber-comm', Cyberweapons: 'melee-cyber',
};

/** Cyberware by name. First match wins. */
export const CYBER_BY_NAME = [
  [/data ?jack|chip ?jack|chiplack|knowsoft|induction (datajack|adaptor)|\bports?\b|asist|cybdeck|cyberdeck|router|simrig|control rig|simsense rig/i, 'cyber-datajack'],
  [/\beyes?\b|occular|ocular|optic/i, 'cyber-eye'],
  [/\bears?\b/i, 'cyber-ear'],
  [/reflex|wired|boosted|move-by-wire|reaction enhancer|skillwire|neural|spinal|balance tail/i, 'cyber-spine'],
  [/skull|cranial|encephalon|\bmemory\b|\bspu\b|data (compactor|filter|lock)|tactical|battletac|math/i, 'cyber-skull'],
  [/leg\b|legs\b|\bfoot\b|\bfeet\b|skates|anchor/i, 'cyber-leg'],
  [/arm\b|arms\b|hand|finger|hook|smartlink|cy ?gun|holster|gyromount|claws|razor|\bspur\b/i, 'cyber-arm'],
  [/torso|dermal|bone lac|armou?r:|plating/i, 'cyber-torso'],
];

/** Cyberware category → icon when the name settles nothing. */
export const CYBER_CATEGORY_ICON = {
  Headware: 'cyber-skull', Senseware: 'cyber-skull', Matrixware: 'cyber-datajack', Rigger: 'cyber-datajack',
  Hands: 'cyber-arm', Feet: 'cyber-leg', Cyberlimbs: 'cyber-arm', 'Cyberlimb Mods': 'cyber-arm',
  Bodyware: 'cyber-torso', Nanoware: 'cyber-torso', Various: 'cyber-spine',
};
export const CYBER_FALLBACK = 'cyber-torso';

/** Bioware by the organ it is. First match wins. */
export const BIO_BY_NAME = [
  [/muscle|articulation|strength|quickness|body modified/i, 'bio-muscle'],
  [/cardium|heart|platelet|symbiote|angiotensin|erythropo|blood/i, 'bio-heart'],
  [/trache|lung|extended volume|low oxygen|gill/i, 'bio-lung'],
  [/nephritic|kidney/i, 'bio-kidney'],
  [/toxin|metabolic|metabolism|digestive|dietware|liver|glucagon|pathogenic/i, 'bio-liver'],
  [/gland|adrenal|pheromone|venom|calcitonin|thyroid/i, 'bio-gland'],
  [/cat's eyes|\beyes?\b|nictitating/i, 'bio-eye'],
  [/skin\b|pigment|\bhair\b/i, 'bio-skin'],
  [/cerebral|mnemonic|synaptic|reflex recorder|pain editor|sleep|thermosense|damage compensator|trauma damper|brain/i, 'bio-brain'],
];

/** Bioware category → icon when the name settles nothing. */
export const BIO_CATEGORY_ICON = { Cultured: 'bio-brain', Cosmetic: 'bio-skin', Genetech: 'bio-dna', Nanoware: 'bio-dna' };
export const BIO_FALLBACK = 'bio-gland';

const byName = (rules, name) => rules.find(([re]) => re.test(name))?.[1] ?? null;

export class ImplantIcons {
  /**
   * The icon file stem for a cyberware or bioware item, else null (another type).
   * @param {{type: string, name?: string, system?: object}} item
   */
  static iconOf(item) {
    const { type, name = '', system: sys = {} } = item ?? {};
    if (type === 'cyberware') {
      const cat = sys.cyberwareCategory ?? '';
      return CYBER_CATEGORY_FIRST[cat] ?? byName(CYBER_BY_NAME, name) ?? CYBER_CATEGORY_ICON[cat] ?? CYBER_FALLBACK;
    }
    if (type === 'bioware') {
      return byName(BIO_BY_NAME, name) ?? BIO_CATEGORY_ICON[sys.biowareCategory ?? ''] ?? BIO_FALLBACK;
    }
    return null;
  }

  /**
   * The 0.10.0 pictures migration's rule for an owned copy: a cyberware or bioware item showing a STOCK
   * picture (the old texture, a core icon, a drawn icon) moves to its implant icon; one someone chose stays.
   * `restock` is `item-icons.mjs` `restockImage` (passed in: that module imports this one).
   * @returns {{img: string}|null}
   */
  static fixItem(item, restock) {
    if (item?.type !== 'cyberware' && item?.type !== 'bioware') return null;
    const img = restock(item);
    return img ? { img } : null;
  }

  /** Every stem `iconOf` can return, for the test that each is drawn. */
  static allNames() {
    return [...new Set([
      ...Object.values(CYBER_CATEGORY_FIRST), ...CYBER_BY_NAME.map(([, n]) => n), ...Object.values(CYBER_CATEGORY_ICON), CYBER_FALLBACK,
      ...BIO_BY_NAME.map(([, n]) => n), ...Object.values(BIO_CATEGORY_ICON), BIO_FALLBACK,
    ])];
  }
}
