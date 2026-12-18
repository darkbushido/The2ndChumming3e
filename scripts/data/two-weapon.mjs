/**
 * Cannon Companion two-weapon rules · CC pp.94-96 (TODO 375). Pure — no Foundry.
 *
 * ⚠ **The whole chapter is Optional** (CC p.94), so every caller gates on the `cc` book
 * (`SR3ESourceBooks.optionalRuleAllowed('cc')`), as Charging Attack does.
 *
 * Where the book is silent or ambiguous, the maintainer ruled (2026-12-13):
 *  - Ambidexterity's reductions ALTERNATE between the two guns (first, second, first, second);
 *  - two full-auto guns are ONE Complex Action (`Hands.pairAction`);
 *  - two-weapon melee OR the p.121 matched-blade Power, never both;
 *  - without an Off-Hand skill, half Quickness replaces the off-hand half only;
 *  - only the ATTACKER gets the off-hand dice;
 *  - two guns withdraw ALL image magnification.
 */

/** The Ambidexterity Edge comes in 2, 4, 6 and 8 points (CC p.96). Stored on the actor, the GM's to type. */
export const AMBIDEXTERITY_MAX = 8;

/* The Two-Weapon Melee Table (CC p.96), matched by name — no weapon carries the column as data.
 * "Any weapon listed under primary or secondary may be used as a primary weapon." */
const PRIMARY_ONLY = [
  /\bflail\b/i, /\bkatana\b/i, /laser\s+cres\w*\s+axe/i, /\bmace\b/i, /macauitl/i, /monosword/i,
  /morning\s*star/i, /stun\s*baton/i, /\bsword\b/i,
];
const SECONDARY = [
  /\bclub\b/i, /hand\s?blades?|hand\s?razors?|\bspurs?\b|^razors?\b/i, /extend\w*\s+baton/i, /fine\s?blade/i,
  /snap\s+blades?/i, /\bkatar\b/i, /knife/i, /\bkris\b/i, /nunchaku/i, /rattan/i, /\bsai\b/i, /\bsap\b/i,
  /shock\s+glove/i, /tomahawk/i, /\bwhip\b/i,
];

const half = n => Math.floor(Math.max(0, Number(n) || 0) / 2);

export const TwoWeapon = {
  /** The actor's Ambidexterity points, 0-8. */
  ambidexterity(sys) {
    // The sheet's field and the Ambidexterity Edge (CC p.96, TODO 432) are the same thing, said twice: the larger counts.
    const field = Math.trunc(Number(sys?.ambidexterity) || 0), edge = Math.trunc(Number(sys?.derived?.edgeFlaw?.ambidexterity) || 0);
    return Math.max(0, Math.min(AMBIDEXTERITY_MAX, Math.max(field, edge)));
  },

  /**
   * One gun's second-firearm Target Number (SR3 p.112's +2) after Ambidexterity: every 2 points remove 1 of the
   * two guns' +2s, alternating. `ordinal` 0 is the first gun fired, 1 the second. CC p.96's example: 6 → +0, +1.
   */
  secondFirearmTN(points, ordinal = 0) {
    const removed = half(Math.min(AMBIDEXTERITY_MAX, Math.max(0, Number(points) || 0)));
    const mine = ordinal ? Math.floor(removed / 2) : Math.ceil(removed / 2);
    return Math.max(0, 2 - mine);
  },

  /** At 6 or 8 points the secondary weapon rolls its ordinary skill — no Off-Hand skill needed (CC p.96). */
  noOffHandSkillNeeded(points) { return (Number(points) || 0) >= 6; },

  /** Two weapons OR the p.121 matched-blade Power, never both (the maintainer, TODO 375). */
  bladePair({ offered = false, ticked = false, secondary = null } = {}) {
    return !secondary && !!offered && !!ticked;
  },

  /** CC p.94: two guns fired together get nothing from imaging systems, so no magnification shifts the range band. */
  withdrawsMagnification({ pair = null, paired = null, cc = false } = {}) {
    return !!cc && !!(pair || paired);
  },

  /** May this weapon be the secondary one? Only the table's Secondary column. */
  isSecondaryListed(item) { return SECONDARY.some(re => re.test(String(item?.name ?? ''))); },

  /** May this weapon be the primary one? Either column. */
  isPrimaryListed(item) {
    return TwoWeapon.isSecondaryListed(item) || PRIMARY_ONLY.some(re => re.test(String(item?.name ?? '')));
  },

  /**
   * The Off-Hand skill for a weapon whose ordinary skill is `baseSkill` (CC p.96, p.105: Clubs, Cyber-Implant
   * Combat, Edged Weapons, Whips). An implant blade filed under another category still uses the Cyber-Implant one.
   */
  offHandSkillName(weapon, baseSkill) {
    if (/hand\s?blades?|hand\s?razors?|\bspurs?\b/i.test(String(weapon?.name ?? ''))) return 'Off-Hand Cyber-Implant Combat';
    const base = String(baseSkill ?? '').replace(/cyber[ -]implant combat/i, 'Cyber-Implant Combat');
    return `Off-Hand ${base}`;
  },

  /** Is this skill one of the Off-Hand skills? They only ever add half their dice — never a weapon's own skill. */
  isOffHandSkill(name) { return /^off[- ]hand\b/i.test(String(name ?? '')); },

  /**
   * The melee weapons that could go in the other hand: held (`isReady`), one-handed, not the body's bare fists.
   * The same item is offered again when it is a stack of two (a pair of spurs). `handsFor` is `Hands.handsFor`.
   * Each entry says whether the table lists it — the dialog warns, never refuses.
   */
  secondaries(items, primary, isReady, handsFor) {
    const body = i => ['UNA', 'CYB'].includes(String(i?.system?.category ?? '').toUpperCase());
    // Bare fists are no "weapon" to declare primary; a two-handed weapon leaves no off hand.
    if (!primary || primary.type !== 'melee' || handsFor(primary) > 1
        || (String(primary.system?.category ?? '').toUpperCase() === 'UNA' && !TwoWeapon.isSecondaryListed(primary))) return [];
    return [...(items ?? [])].filter(i => i.type === 'melee' && isReady(i) && handsFor(i) <= 1
        && !i?.flags?.The2ndChumming3e?.stored
        && (i.id !== primary.id || Math.trunc(Number(i.system?.quantity) || 1) >= 2)
        && (TwoWeapon.isSecondaryListed(i) || !body(i)))
      .map(i => ({ id: i.id, name: i.name, listed: TwoWeapon.isSecondaryListed(i) }));
  },

  /**
   * What the off hand adds to the Attack Test (CC p.96). `offSkill` is the Off-Hand skill's dice (rating, plus a
   * matching specialisation), `normalSkill` the secondary weapon's ordinary skill the same way; null = none.
   *  - Ambidexterity 6+ and the ordinary skill: half of it.
   *  - Else the Off-Hand skill: half of it, and half of its bonus dice.
   *  - Else default: half Quickness, +4 TN, no Combat Pool.
   * @returns {{dice:number, tnMod:number, noPool:boolean, source:'offhand'|'ambidexterity'|'quickness'}}
   */
  offHandDice({ offSkill = null, offBonus = 0, normalSkill = null, normalBonus = 0, points = 0, quickness = 0 } = {}) {
    if (TwoWeapon.noOffHandSkillNeeded(points) && normalSkill > 0) {
      return { dice: half(normalSkill) + half(normalBonus), tnMod: 0, noPool: false, source: 'ambidexterity' };
    }
    if (offSkill > 0) return { dice: half(offSkill) + half(offBonus), tnMod: 0, noPool: false, source: 'offhand' };
    return { dice: half(quickness), tnMod: 4, noPool: true, source: 'quickness' };
  },

  /**
   * The attacker's melee pool with the off hand added. Combat Pool is capped by the PRIMARY skill's rating, and a
   * defaulted off hand allows none. The +4 does not stack on a primary that is already defaulting.
   */
  applyOffHand(info, off) {
    const rating = (Number(info.skillRating) || 0) + (Number(info.specBonus) || 0);
    const cap = info.isDefault ? info.availPool : Math.min(info.availPool, rating);
    return {
      ...info,
      skillDice: info.skillDice + off.dice,
      availPool: off.noPool ? 0 : cap,
      defaultTnMod: Math.max(Number(info.defaultTnMod) || 0, off.tnMod),
    };
  },
};
