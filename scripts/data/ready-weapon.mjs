/**
 * Ready Weapon and Quick Draw · SR3 p.107 (TODO 47). Pure: no Foundry.
 *
 * > "A character may ready a weapon by spending a Simple Action … Readying entails drawing a firearm
 * > from a holster, drawing a throwing or melee weapon from a sheath, picking up any kind of weapon,
 * > nocking an arrow … A weapon must be ready before it can be used."
 * > "A character may attempt to quick-draw a pistol or pistol-sized weapon (Concealability 4 or
 * > greater) and immediately fire it by expending a Quick Draw action … a Reaction (4) Test. Only 1
 * > success is necessary … If the pistol is not held in a proper holster, add a +2 target modifier …
 * > If the test fails, he cannot fire the gun this Combat Phase. Only weapons that can be fired with
 * > a Simple Action can be quick-drawn. Two weapons may be quick-drawn … an additional +2 … to each."
 *
 * ⚠ **Not ready is a legal state to attack from, at a price** — Quick Draw is the book's own answer
 * to "I haven't drawn it". So firing an unready weapon WARNS and offers Ready or Quick Draw; it never
 * refuses (minimal guardrails — the same call TODO 44 made for melee range).
 * ⚠ **Everything already on a sheet reads as ready** (the field's initial is true): a world full of
 * characters who suddenly cannot fight would be a worse bug than the one being fixed.
 * ⚠ **A weapon that ARRIVES on a character arrives put away** (TODO 135/136) — bought, dragged in,
 * imported or made on the sheet. The initial true made every new character start with every gun,
 * blade and grenade in hand. `putAwayOnCreate` decides; the `preCreateItem` hook in sr3e.js applies it.
 */

/** The item types that can be readied. */
export const READY_TYPES = ['firearm', 'melee', 'projectile', 'thrown'];
/** Categories that are part of the body — never holstered, always ready (unarmed, cyber-melee). */
export const ALWAYS_READY_CATEGORIES = ['UNA', 'CYB'];

export const ReadyWeapon = {
  READY_TYPES,

  /** Is this one of the body's own weapons (unarmed, cyber-melee) — never holstered, never equipped? */
  isBodyWeapon(item) {
    return ALWAYS_READY_CATEGORIES.includes(String(item?.system?.category ?? '').toUpperCase());
  },

  /** Is this weapon in hand? Non-weapons, the body's own weapons and anything unset read as ready. */
  isReady(item) {
    if (!READY_TYPES.includes(item?.type)) return true;
    if (ReadyWeapon.isBodyWeapon(item)) return true;
    return item?.system?.ready !== false;
  },

  /**
   * The weapon an Interception is made with (SR3 p.108): one that is READY. The equipped one if it is in hand, else any
   * held melee weapon — not only the slot that says what defends. Null when nothing is held (body weapons, bare hands).
   */
  interceptWeapon(items, equippedId) {
    const held = (items ?? []).filter(i => i.type === 'melee' && !ReadyWeapon.isBodyWeapon(i) && ReadyWeapon.isReady(i));
    // An equipped cyber-weapon is the player's own choice, and always ready.
    const own = (items ?? []).find(i => i.type === 'melee' && equippedId && i.id === equippedId && ReadyWeapon.isReady(i));
    return own ?? held[0] ?? null;
  },

  /** Concealability as a number — the leading figure of a cell like "5" or "4/6"; 0 if none. */
  concealability(sys) {
    const m = /\d+/.exec(String(sys?.concealability ?? ''));
    return m ? Number(m[0]) : 0;
  },

  /** A pistol or pistol-sized FIREARM, Concealability 4 or greater (p.107). */
  canQuickDraw(item) {
    return item?.type === 'firearm' && ReadyWeapon.concealability(item.system) >= 4;
  },

  /** Only weapons fired with a Simple Action — so never full auto (p.107; FA is Complex, p.108). */
  quickDrawModeOk(mode) { return String(mode ?? '').toUpperCase() !== 'FA'; },

  /** The Reaction Test's TN: 4, +2 not in a proper holster, +2 for each of two drawn together. */
  quickDrawTN({ holstered = true, two = false } = {}) {
    return 4 + (holstered ? 0 : 2) + (two ? 2 : 0);
  },

  /** One success clears the weapon; none and it cannot be fired this Combat Phase. */
  quickDrawCleared(successes) { return (Number(successes) || 0) >= 1; },

  /**
   * Equipping a melee weapon puts it in hand; putting it away takes it off the equipped slot (TODO 49,
   * the maintainer 2026-12-09). `equippedMelee` stays as WHICH held weapon defends, so it needs no new field.
   * Returns the item update (or null when it is already so).
   */
  equipUpdate(item, equipping) {
    if (!equipping || ReadyWeapon.isReady(item)) return null;
    return { 'system.ready': true };
  },

  /** Does putting this weapon away also unequip it? Only the equipped melee weapon is ever unequipped. */
  unequipsOnPutAway(item, equippedId) {
    return !!item && item.type === 'melee' && !!equippedId && item.id === equippedId;
  },

  /** The 0.10.0 migration (TODO 49): the weapon a character is equipped with is in hand. Returns the delta or null. */
  readyEquippedMelee(item, equippedId, parentType) {
    if (!['character', 'npc'].includes(parentType) || !equippedId || item?.id !== equippedId) return null;
    return item?.type === 'melee' && !ReadyWeapon.isReady(item) ? { 'system.ready': true } : null;
  },

  /**
   * Does a weapon being created on this actor start put away? True for a character's or NPC's
   * holsterable weapons; never for the body's own (fists, cyber-melee), a weapon that takes no hand
   * (a cybergun — `hands: 0`, set by cyber-weapons.mjs) or a vehicle's mounts.
   */
  putAwayOnCreate(item, parentType) {
    if (!['character', 'npc'].includes(parentType)) return false;
    if (!READY_TYPES.includes(item?.type)) return false;
    if (item?.system?.hands === 0) return false;
    return !ReadyWeapon.isBodyWeapon(item);
  },

  /** A grenade: the `GR` category the packs give them (as `projectile`), or a thrown/projectile item named one. */
  isGrenade(item) {
    if (!['projectile', 'thrown'].includes(item?.type)) return false;
    return String(item?.system?.category ?? '').toUpperCase() === 'GR' || /grenade/i.test(String(item?.name ?? ''));
  },

  /**
   * The 0.8.0 migration's rule (TODO 254): a grenade on a character or NPC that reads as in hand is put away.
   * Seen in play, 2026-10-23, on an old player character — "grenades shouldn't count as being in hand when they
   * are just carried". Weapons from before Ready Weapon (0.6) carry `ready: true`, the field's initial; new ones
   * arrive put away (`putAwayOnCreate`), so only old sheets hold every grenade at once. Returns the delta or null.
   */
  putAwayCarriedGrenade(item, parentType) {
    if (!['character', 'npc'].includes(parentType)) return null;
    if (!ReadyWeapon.isGrenade(item) || item?.system?.ready === false) return null;
    return { 'system.ready': false };
  },

  /** Throwing weapons ready in batches: half Quickness, rounded down, per Ready Weapon (p.107). */
  thrownPerReady(quickness) { return Math.max(1, Math.floor((Number(quickness) || 0) / 2)); },

  /**
   * The SMALL throwing weapons that ready in batches — the book names throwing knives and shuriken
   * (TODO 342). ⚠ The packs give the Sling Shot the shuriken's `SH` code; it is not one.
   */
  readiesInBatches(item) {
    if (!['thrown', 'projectile'].includes(item?.type)) return false;
    const name = String(item?.name ?? '');
    if (/sling/i.test(name)) return false;
    if (['TK', 'SH'].includes(String(item?.system?.category ?? '').toUpperCase())) return true;
    return /shuriken|throwing[ -]?(kni|star)/i.test(name);
  },

  /**
   * How many of the stack are in hand. `null` = not counted: not a batch weapon, or readied before
   * counting existed (every old sheet), which reads as the whole stack in hand, as it always did.
   */
  inHandCount(item) {
    if (!ReadyWeapon.readiesInBatches(item) || !ReadyWeapon.isReady(item)) return null;
    const n = item?.system?.readiedCount;
    return n === null || n === undefined ? null : Math.max(0, Math.trunc(Number(n) || 0));
  },

  /**
   * The update one Ready Weapon makes. A batch weapon adds half Quickness to what is already in hand,
   * never more than the stack holds (a stack with no quantity recorded is not capped).
   */
  readyUpdate(item, quickness) {
    if (!ReadyWeapon.readiesInBatches(item)) return { 'system.ready': true };
    const have = ReadyWeapon.isReady(item) ? (ReadyWeapon.inHandCount(item) ?? 0) : 0;
    const owned = Math.max(0, Math.trunc(Number(item?.system?.quantity) || 0));
    const next = have + ReadyWeapon.thrownPerReady(quickness);
    return { 'system.ready': true, 'system.readiedCount': owned ? Math.min(owned, next) : next };
  },

  /** After one is thrown: one fewer in hand, and none left means not ready. `null` = nothing to write. */
  throwUpdate(item) {
    const have = ReadyWeapon.inHandCount(item);
    if (have === null) return null;
    const left = Math.max(0, have - 1);
    return left ? { 'system.readiedCount': left } : { 'system.readiedCount': 0, 'system.ready': false };
  },
};
