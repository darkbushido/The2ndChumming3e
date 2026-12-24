/**
 * The five Manipulation subtypes by spell name · SR3 pp.196-199, MitS pp.144-148. Pure — no Foundry.
 *
 * The Nullsheen generator has one Class letter per spell, and the importer turned Fireball (E) into a Combat spell, Armor (Z) into
 * "Other" (a category we do not have) and Levitate (T) into plain Manipulation — so an elemental spell rolled without its dodge and soak,
 * and a category focus, totem or elemental aid never matched. `tests/spell-categories.test.mjs` holds this list to the packs.
 */
const NAMES = {
  Control: ['Alter Memory', 'Calm Animal', 'Calm Pack', 'Compel Truth', 'Control Actions', 'Control Animal', 'Control Emotion', 'Control Pack',
    'Control Thoughts', 'Influence', 'Mob Mind', 'Mob Mood'],
  Elemental: ['Acid Stream', 'Ball Lightning', 'Breeze', 'Cake Ammunition', 'Fireball', 'Flamethrower', 'Ice Bolt', 'Laser', 'Lightning Bolt',
    'Nova', 'Smoke Cloud', 'Splash', 'Steam', 'Thunderbolt', 'Thunderclap', 'Toxic Wave', 'Waterbolt'],
  Telekinetic: ['Animate', 'Bind', 'Catfall', 'Clout', 'Deflect', 'Fling', 'Gecko Crawl', 'Levitate', 'Lock', 'Magic Fingers', 'Mana Bind',
    'Mana Net', 'Net', 'Poltergeist', 'Redirect', 'Shape Earth', 'Shape Water', 'Use(Skill)->'],
  Transformation: ['Alter Pressure', 'Alter Temperature', 'Armor', 'Astral Armor', 'Astral Barrier', 'Cat Leap', 'Clean(Element)->', 'Control Fire',
    'Create Food', 'Fashion', 'Firewall', 'Fix', 'Flame Aura', 'Freeze Water', 'Glue', 'Glue Strip', 'Ice Sheet', 'Ignite', 'Light',
    'Limited Armor', 'Limited Physical Barrier', 'Makeover', 'Mana Static', 'Mist', 'Natural Armor', 'Personal Thermostat', 'Petrify',
    'Physical Barrier', 'Radiation Barrier', 'Radiation Shield', 'Reinforce', 'Shadow', 'Shape Snow/Ice', 'Shapechange', 'Spell Shield',
    'Spell Wall', 'Spirit Barrier', 'Sterilize', 'Transform', 'Wind'],
  Manipulation: ['Berserker Rage', 'Catnip', 'Clean Item', 'Dry Item', 'Earth Barrier', 'Emotion Paint', 'Flavor', 'Glue Stick', 'Inertial Barrier',
    'Ritual Cleansing', 'Soak Item', 'Zip'],
};
const norm = s => String(s ?? '').toLowerCase().replace(/\s*\(f\d+\)\s*$/, '').replace(/barrior/, 'barrier').replace(/[^a-z0-9]+/g, '');
const BY_NAME = new Map(Object.entries(NAMES).flatMap(([cat, names]) => names.map(n => [norm(n), cat])));

/** The generator's Class letter → our category, for a spell the list does not name. */
export const SPELL_CLASS_TO_CATEGORY = Object.freeze({
  C: 'Combat', D: 'Detection', H: 'Health', I: 'Illusion', N: 'Illusion', E: 'Elemental', M: 'Control', T: 'Telekinetic', Z: 'Transformation',
});

export const SpellCategories = {
  NAMES,
  /** The Manipulation subtype a spell's name says, or '' (not one of them, or not known). */
  byName(name) { return BY_NAME.get(norm(name)) ?? ''; },

  /** The category of an exported spell. The letter decides Combat … Illusion; the name decides among the Manipulations. */
  fromExport(code, name) {
    const byLetter = SPELL_CLASS_TO_CATEGORY[String(code ?? '').trim()] ?? '';
    if (['Combat', 'Detection', 'Health', 'Illusion'].includes(byLetter)) return byLetter;
    return SpellCategories.byName(name) || byLetter || String(code ?? '').trim() || 'Combat';
  },

  /** What an older import left on an owned spell → the right category, or '' to leave it. Only the three it could have written wrongly. */
  repair(name, category) {
    const want = SpellCategories.byName(name);
    if (!want || want === category) return '';
    const wrong = category === 'Other' || category === 'Manipulation' || (category === 'Combat' && want === 'Elemental');
    return wrong ? want : '';
  },
};
