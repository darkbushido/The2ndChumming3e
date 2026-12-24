/**
 * The magician adept's Magical Power · *Magic in the Shadows pp.22, 24* (TODO 397). Pure — no Foundry.
 *
 * A magician adept buys at least one level of **Magical Power** (1 Power Point a level). Its LEVEL is the character's
 * effective Magic Attribute for the Magical Skills — Sorcery and Conjuring (p.22) — and nothing else: Spell Pool,
 * Drain's Physical test, the Force a spirit may be summoned at, banishing and spell defence all read it, while the
 * adept powers keep reading the adept's own Magic.
 *
 *  - **Magic loss** (p.22): "subtract the lost points from Magical Power before any other power". At level 0 the
 *    character permanently loses the Magical Skills; they may still initiate and buy powers, but can never regain
 *    Magical Power and are a standard adept from then on.
 *  - **A broken geas on Magical Power** (p.24) leaves the adept "incapable of using any Magical Skill" while it is
 *    broken — effective Magic for the skills is 0, and so is the focus's help.
 *  - **A power focus** (p.24) adds its Magic Attribute Points to this effective Magic only — never to the adept
 *    powers, and it gives no Power Points. Bonded foci are tracked by hand on the sheet (`powerFocusMagic`).
 *
 * ⚠ Offered, never enforced: the sheet warns that a Magical Skill is barred; it does not stop a roll.
 */
const int = n => (Number.isFinite(Number(n)) ? Math.trunc(Number(n)) : 0);
const pos = n => Math.max(0, int(n));

export const MagicalPower = {
  PAGE: 'MitS pp.22, 24',

  /** Is this item the Magical Power adept power? ("Magical Power(Path:Magician)*" in the pack.) */
  isPower(item) {
    return item?.type === 'adeptpower' && /^magical\s*power/i.test(String(item?.name ?? '').trim());
  },

  /** The Magical Power item among an actor's items, or null. */
  find(items) { return [...(items ?? [])].find(i => MagicalPower.isPower(i)) ?? null; },

  /**
   * Does the Magic tab show the Sorcery and Conjuring blocks? Every magician, and a magician adept, who follows the standard rules for
   * both (p.22). An adept without Magical Power sees them only while a spell or conjuring entry is on the sheet, so nothing owned is hidden.
   */
  showsSkills(magicType, items) {
    return magicType !== 'Adept' || [...(items ?? [])].some(i => MagicalPower.isPower(i) || i?.type === 'spell' || i?.type === 'summoning');
  },

  /** Its level: a levelled power's `level` (at least 1 as bought). */
  level(item) {
    if (!item) return 0;
    const s = item.system ?? {};
    return s.hasLevels === false ? 1 : pos(s.level);
  },

  /**
   * Effective Magic for Sorcery and Conjuring.
   * @param {{ level?:number, off?:boolean, lost?:boolean, focus?:number }} p
   *   `off` — Magical Power's own geas is broken; `lost` — the Magical Skills are gone for good.
   */
  skillMagic({ level = 0, off = false, lost = false, focus = 0 } = {}) {
    if (lost || off) return 0;
    return pos(level) + pos(focus);
  },

  /** Are the Magical Skills barred, and why? '' when they are not. */
  barredWhy({ off = false, lost = false } = {}) {
    if (lost) return 'Magical Power was lost to Magic loss: the Magical Skills are gone for good (MitS p.22).';
    if (off) return 'The geas on Magical Power is broken: no Magical Skill may be used (MitS p.24).';
    return '';
  },

  /**
   * Magic loss comes off Magical Power before any other power (p.22).
   * @returns {{ level:number, taken:number, spill:number, lost:boolean }}
   *   `taken` came off Magical Power, `spill` is left for the other powers, `lost` — it reached 0.
   */
  loss(level, points = 1) {
    const have = pos(level), want = pos(points);
    const taken = Math.min(have, want);
    return { level: have - taken, taken, spill: want - taken, lost: have > 0 && have - taken === 0 };
  },

  /** The sheet's line: what the skills run on, and any bar on them. */
  note({ level = 0, off = false, lost = false, focus = 0 } = {}) {
    const bar = MagicalPower.barredWhy({ off, lost });
    if (bar) return bar;
    const f = pos(focus);
    return `Magic for Sorcery and Conjuring: ${MagicalPower.skillMagic({ level, focus })} = Magical Power ${pos(level)}${f ? ` + power focus ${f}` : ''} (MitS pp.22, 24)`;
  },

  /** Buying it again after it was lost: the book says it can never be regained (p.22). '' when fine. */
  regainWarning(lost) {
    return lost ? 'MitS p.22: after Magic loss took Magical Power to 0 it can never be regained. Add it anyway (the GM\'s call)?' : '';
  },
};
