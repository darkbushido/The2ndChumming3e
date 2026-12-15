/**
 * A mana spell against an astral object — a barrier (a ward) or a focus · SR3 p.176. Pure — no Foundry.
 *
 * > "If an astral object is targeted with a mana spell, either on the astral or physical plane, it resists using
 * > Force for the Damage Resistance Test. The creator of the barrier or the bonder of the focus may add Spell
 * > Defense dice to help defend it, no matter where he is. If the object takes Deadly damage, it is destroyed.
 * > Otherwise, each level of damage (L, M, S) reduces the Force by one, which the object recovers in one Combat
 * > Turn as long as it suffers no further damage."
 *
 * So: the dice are the object's Force (not an attribute it does not have); what is left after the test decides —
 * Deadly destroys it, Light, Moderate and Serious each take 1 Force, and nothing else changes. Offered, never applied.
 */
export const AstralObject = {
  /** Which targets resist with Force: a ward (an astral barrier) — and a focus, once it can be targeted. */
  isObject(targetType) { return targetType === 'ward' || targetType === 'focus'; },

  /** Does this spell, cast at this target, use the p.176 rule? A mana COMBAT spell on an astral object. */
  resistsWithForce({ targetType, spellType, isCombatSpell }) {
    return AstralObject.isObject(targetType) && /mana/i.test(String(spellType ?? '')) && !!isCombatSpell;
  },

  /** The object's dice for the Damage Resistance Test: its Force (at least 1, the system's floor for a roll). */
  dice(force) { return Math.max(1, Math.floor(Number(force) || 0)); },

  /**
   * What the damage that got through does. `level` is the staged Level left after the test (null/'' = none).
   * @returns {{destroyed:boolean, forceLoss:number}} — Deadly destroys (the whole Force), L/M/S take one.
   */
  outcome(level, force) {
    const f = Math.max(0, Math.floor(Number(force) || 0));
    if (level === 'D') return { destroyed: true, forceLoss: f };
    if (level === 'L' || level === 'M' || level === 'S') return { destroyed: false, forceLoss: Math.min(1, f) };
    return { destroyed: false, forceLoss: 0 };
  },

  /** The card line for the outcome. */
  note(level, force, name = 'The object') {
    const o = AstralObject.outcome(level, force);
    if (o.destroyed) return `💀 ${name} takes Deadly damage — destroyed (SR3 p.176). A focus loses its enchantment; a temporary ward is gone.`;
    if (o.forceLoss) return `${name}: Force −1 (SR3 p.176) — it recovers in one Combat Turn with no further damage.`;
    return `${name} holds — no damage gets through (SR3 p.176).`;
  },
};

/**
 * Attacking an astral object in astral combat · *SR3 p.176* (TODO 428). Pure.
 *
 * > "When attacking an astral object in astral combat, the attacker pits her Charisma (or Force) in an Opposed Test against the
 * > object's Force. The net successes of the winner are used to reduce the Magic Attribute (or Force) of the attacker or the
 * > Force of the object. No dice pools other than Karma can be used for this test … foci have a Karma Pool equal to their
 * > bonding Karma Cost per Force Point, plus Force … To destroy the object, the Force must be reduced to zero, and the attacker
 * > must then make a Charisma Test against twice the object's original Force. Only one success is necessary."
 * > "If an assailant uses a weapon focus, add 1 die to his or her Charisma per 2 points of Force Rating of the focus (round down)."
 *
 * Offered, never applied: every reduction and the destruction are buttons.
 */
Object.assign(AstralObject, {
  /** The attacker's dice: a spirit rolls its Force; anyone else Charisma + a weapon focus's 1 die per 2 Force (round down). At least 1. */
  attackDice({ charisma = 0, spiritForce = 0, weaponFocusForce = 0 } = {}) {
    const f = Math.floor(Number(spiritForce) || 0);
    if (f > 0) return f;
    return Math.max(1, Math.floor(Number(charisma) || 0) + Math.floor(Math.max(0, Number(weaponFocusForce) || 0) / 2));
  },

  /** The TNs: the attacker's against the object's Force, the object's against the attacker's rating (the Opposed Test; never under 2). */
  attackTN: objectForce => Math.max(2, Math.floor(Number(objectForce) || 0)),
  objectTN: attackerRating => Math.max(2, Math.floor(Number(attackerRating) || 0)),

  /** The Opposed Test's result: the winner's net successes come off the loser's rating. */
  contest({ attacker = 0, object = 0, force = 0 } = {}) {
    const a = Math.max(0, Math.floor(Number(attacker) || 0)), o = Math.max(0, Math.floor(Number(object) || 0));
    const f = Math.max(0, Math.floor(Number(force) || 0));
    if (a > o) return { winner: 'attacker', net: a - o, forceAfter: Math.max(0, f - (a - o)), zero: f - (a - o) <= 0 };
    if (o > a) return { winner: 'object', net: o - a, forceAfter: f, zero: false };
    return { winner: 'tie', net: 0, forceAfter: f, zero: false };
  },

  /** Once the Force is zero: a Charisma Test against twice the object's ORIGINAL Force; one success destroys it. */
  destroyTN: originalForce => Math.max(2, 2 * Math.floor(Number(originalForce) || 0)),
  destroyed: successes => (Number(successes) || 0) >= 1,

  /** A focus's Karma Pool against an attack: its bonding Karma per Force point, plus its Force (Power Focus 3 → 5 + 3 = 8). Shown, never rolled for. */
  focusKarmaPool: (bondPerForce, force) => Math.max(0, Math.floor(Number(bondPerForce) || 0)) + Math.max(0, Math.floor(Number(force) || 0)),

  reducedNote(net, force, name = 'The object') {
    return `${name}: Force −${net} (SR3 p.176) — cumulative; it recovers when given a Combat Turn to refresh.`;
  },
});
