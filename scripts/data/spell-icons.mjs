/**
 * A spell's picture · TODO 186: *"a mystic circle per spell, its colour by category (Combat, Detection, Health,
 * Illusion, Manipulation), with a glyph for the sub-kind if it reads. Uses `spell.category` and `type`."*
 *
 * The colour is the SR3 category (SR3 p.190 ff.: Combat, Detection, Health, Illusion, Manipulation). The glyph is the
 * sub-kind — the packs file Manipulation spells by their sub-kind (Control, Elemental, Telekinetic, Transformation), and
 * each gets its own glyph in Manipulation's colour. The ring is the `type`: **Mana** a broken runic ring, **Physical** a
 * solid double ring. One file per (category, type): `spell-<kind>-<mana|physical>`.
 * Drawn in `tools/build-item-icons.mjs` (`SPELL_ICONS`); `item-icons.mjs` `itemIcon` calls `SpellIcons.iconOf` (mutants).
 */
export const SPELL_KINDS = ['combat', 'detection', 'health', 'illusion', 'manipulation', 'control', 'elemental', 'telekinetic', 'transformation'];
/** The sub-kinds that are Manipulation spells (SR3 p.196 ff.) — they wear Manipulation's colour. */
export const MANIPULATION_SUBKINDS = ['control', 'elemental', 'telekinetic', 'transformation'];
export const SPELL_TYPES = ['mana', 'physical'];

export class SpellIcons {
  /** The icon stem for a spell item, else null (another type). An unknown category is a plain Manipulation circle. */
  static iconOf(item) {
    if (item?.type !== 'spell') return null;
    const cat = String(item.system?.category ?? '').trim().toLowerCase();
    const kind = SPELL_KINDS.includes(cat) ? cat : 'manipulation';
    const type = /^mana/i.test(String(item.system?.type ?? '')) ? 'mana' : 'physical';
    return `spell-${kind}-${type}`;
  }

  /** The 0.10.0 pictures migration's rule: a spell on a STOCK picture moves to its circle; a chosen one stays. */
  static fixItem(item, restock) {
    if (item?.type !== 'spell') return null;
    const img = restock(item);
    return img ? { img } : null;
  }

  static allNames() {
    return SPELL_KINDS.flatMap(k => SPELL_TYPES.map(t => `spell-${k}-${t}`));
  }
}
