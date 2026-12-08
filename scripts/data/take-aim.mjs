/**
 * Take Aim across Combat Phases · SR3 p.107 (TODO 341). Pure: no Foundry.
 *
 * Take Aim is a Simple Action with a ready ranged weapon (firearm, bow, throwing weapon), −1 TN each,
 * cumulative, and it carries over Combat Phases, Initiative Passes and Combat Turns. It is lost on any
 * other kind of action, a Free Action included. The most that may be taken is half the base skill or
 * specialisation with that weapon, rounded down. Aiming over several Combat Phases, spending any dice
 * pool dice loses the benefit.
 *
 * The state is `system.aim = { points, weaponId, phase }` on the character, `phase` being the Combat
 * Phase of the FIRST Take Aim ('' outside combat). ⚠ Always write all three keys: it is an ObjectField,
 * and an update merges, so `{}` would clear nothing.
 * ⚠ Offers and warns, never refuses: the shot dialog's box stays editable.
 */

/** Weapon types that can be aimed. */
export const AIM_TYPES = ['firearm', 'projectile', 'thrown'];

/** The dice pools whose spending breaks an aim held over phases. Karma Pool is not a dice pool. */
export const AIM_POOL_FIELDS = ['combatPoolSpent', 'spellPoolSpent', 'astralPoolSpent', 'initiatePoolSpent', 'hackingPoolSpent'];

const int = v => Math.max(0, Math.trunc(Number(v) || 0));

export const TakeAim = {
  AIM_TYPES,
  AIM_POOL_FIELDS,

  canAim(item) { return AIM_TYPES.includes(item?.type); },

  /** The state with nothing aimed — every key, so a merge really clears. */
  none() { return { points: 0, weaponId: '', phase: '' }; },

  normalize(aim) {
    const points = int(aim?.points);
    if (!points) return TakeAim.none();
    return { points, weaponId: String(aim?.weaponId ?? ''), phase: String(aim?.phase ?? '') };
  },

  /** Half the base skill — or the specialisation's rating, when it applies to this weapon — rounded down. */
  max(baseRating, specRating = null) {
    return Math.floor(Math.max(int(baseRating), int(specRating)) / 2);
  },

  /** Points held on THIS weapon. An aim taken with another weapon is worth nothing here. */
  points(aim, weaponId) {
    const a = TakeAim.normalize(aim);
    return a.weaponId === String(weaponId) ? a.points : 0;
  },

  /**
   * One more Take Aim. Returns `{ aim, added }`; `added` is false at the cap. Aiming another weapon
   * starts again at 1. The first action's phase is kept, which is what says the aim spans phases.
   */
  add(aim, weaponId, phase, max) {
    const a = TakeAim.normalize(aim);
    const same = a.points > 0 && a.weaponId === String(weaponId);
    const have = same ? a.points : 0;
    if (have >= int(max)) return { aim: a, added: false };
    return { aim: { points: have + 1, weaponId: String(weaponId), phase: same ? a.phase : String(phase ?? '') }, added: true };
  },

  /** Has this aim run past the Combat Phase it began in? Unknown outside combat — then it has not. */
  spans(aim, phase) {
    const a = TakeAim.normalize(aim);
    return a.points > 0 && !!a.phase && !!phase && a.phase !== String(phase);
  },

  /** "Any other kind of action, including a Free Action" ends it; Take Aim itself does not. */
  lostOnAction(actionKey) { return actionKey !== 'takeAim'; },

  /** Does this actor update spend pool dice? `before` is the system data, `after` its `system` changes. */
  spendsPool(before, after) {
    return AIM_POOL_FIELDS.some(f => after?.[f] !== undefined && int(after[f]) > int(before?.[f]));
  },

  /** Is a held aim lost to this pool spend? Only one that has run over more than one Combat Phase. */
  lostToPool(aim, phase, before, after) {
    return TakeAim.spans(aim, phase) && TakeAim.spendsPool(before, after);
  },

  /**
   * What a shot gets. `declared` is the dialog's box. Returns `{ declared, bonus, lost, newActions }`:
   * `bonus` comes off the TN, `lost` says Combat Pool broke a multi-phase aim (unless `keep`, the
   * table's waiver), and `newActions` is the Take Aims declared now that were not already held — those
   * are charged with the shot.
   */
  shot({ declared = 0, held = 0, max = 0, spans = false, poolDice = 0, keep = false } = {}) {
    const n = Math.min(int(declared), int(max));
    const lost = !keep && !!spans && n > 0 && int(poolDice) > 0;
    return { declared: n, bonus: lost ? 0 : n, lost, newActions: Math.max(0, n - int(held)) };
  },
};
