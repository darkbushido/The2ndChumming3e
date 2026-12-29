/**
 * Implanted weapons get a weapon entry — TODO 151.
 *
 * Reported in play: *"Cyber weapons don't show up in the weapons list, and cannot be used in combat."*
 * A cyberweapon is two things in this system. The `cyberware` item (category `Cyberweapons`) carries the
 * Essence and the cost; the attack lives on a separate `melee` item (category `CYB`) in the melee packs,
 * and cyberguns had no weapon at all. Installing the implant gave the Essence loss and nothing to attack
 * with. This module turns an implant into the weapon item it implies, so the weapons list, the attack
 * picker and the melee flow — which already handle `CYB` melee — pick it up with no special case.
 *
 * The weapon is an ordinary, editable item linked back by `flags.The2ndChumming3e.cyberwareId`.
 * Cyberguns take their firing stats from the table below; the implant's own record has only a damage code.
 *
 * **Built in** (TODO 276): a weapon built into a cyberlimb lives in the limb's `system.installed`, not as an item of
 * its own. `implants` reads them through `CyberCapacity.flatten`, so a spur in an arm is offered and armed like a loose
 * one; its weapon entry is linked by the built-in's id `"<limb id>.<mod id>"`. Taking the limb off (or the spur out of
 * it) leaves that entry an orphan, which `orphans` names.
 *
 * Pure: no Foundry globals.
 */
import { CyberCapacity } from './cyber-capacity.mjs';

export const FLAG = 'cyberwareId';

/**
 * Cyberguns by the weapon code in their name — Man & Machine p.41 (the taser p.43), as vendored in
 * `rawdata/SRCG-SR3-Gear.json`. The book lists two magazines ("12(m)/12(c)"); the internal one (m) is
 * what every cybergun has, the clip needs the External Clip Port, so the weapon is built with (m).
 */
export const CYBERGUNS = {
  HOPist: { mode: 'SS',    ammunition: '2(m)',  concealability: '12', bookPage: 'mm.41' },
  LPist:  { mode: 'SA',    ammunition: '12(m)', concealability: '10', bookPage: 'mm.41' },
  MaPist: { mode: 'SA/BF', ammunition: '12(m)', concealability: '8',  bookPage: 'mm.41' },
  SMG:    { mode: 'SA/BF', ammunition: '12(m)', concealability: '6',  bookPage: 'mm.41' },
  HPist:  { mode: 'SA',    ammunition: '10(m)', concealability: '8',  bookPage: 'mm.41' },
  ShtG:   { mode: 'SA',    ammunition: '10(m)', concealability: '6',  bookPage: 'mm.41' },
  Tasr:   { mode: 'SA',    ammunition: '2(m)',  concealability: '10', bookPage: 'mm.43' },
};

/**
 * The weapons among `Cyberlimb Mods` — the copies built INTO a cyberlimb at no Essence (SR3 p.303 *Built-in
 * Device*: "hand spurs, fingertip compartments and handblades may be added at no Essence Cost"; M&M p.36).
 * That category also holds plating, mounts and gear, so it is read by name (TODO 255).
 */
export const LIMB_WEAPON = /\(CYB\)|^spur\b|^hand, shock\b|climbing claws|^venom sack\b|external clip port/i;

export const CyberWeapons = {
  /** Is this item an implanted weapon (whether or not a damage code can be read off it)? */
  isCyberweapon(item) {
    if (item?.type !== 'cyberware') return false;
    const cat = item?.system?.cyberwareCategory;
    // A weapon built into a cyberlimb is still a weapon — it was left with no attack before TODO 255.
    return cat === 'Cyberweapons' || (cat === 'Cyberlimb Mods' && LIMB_WEAPON.test(String(item.name ?? '')));
  },

  /** Installed, not in storage — a stored implant is carried, not fitted, so it is no weapon. */
  installed(item) {
    return !item?.flags?.The2ndChumming3e?.stored;
  },

  /**
   * The damage code in an implant's description: "(STR+1)L, -1 Reach" → "(STR+1)L",
   * "10S Stun, 12 uses" → "10S Stun". Null when there is none ("Holds 2 Doses", "As Dart").
   */
  damage(text) {
    const m = /(\(\s*str\s*[-+]?\s*\d*\s*\)|\b\d+)\s*([LMSD])\b(\s+stun)?/i.exec(String(text ?? ''));
    if (!m) return null;
    const power = m[1].replace(/\s+/g, '').replace(/str/i, 'STR');
    return `${power}${m[2].toUpperCase()}${m[3] ? ' Stun' : ''}`;
  },

  /**
   * Reach from "…, -1 Reach". ⚠ The melee model's reach has `min: 0` (reach is a bonus to the wielder),
   * so a negative reach is stored as 0.
   */
  reach(text) {
    const m = /([-+]?\d+)\s*reach/i.exec(String(text ?? ''));
    return m ? Math.max(0, parseInt(m[1], 10)) : 0;
  },

  /** The cybergun code in a name: "CyGun Heavy(HPist)(CYB)" → "HPist". Null for a melee implant. */
  gunCode(name) {
    for (const [, code] of String(name ?? '').matchAll(/\(([A-Za-z]+)\)/g)) {
      if (Object.prototype.hasOwnProperty.call(CYBERGUNS, code)) return code;
    }
    return null;
  },

  /** The implant's name without its "(CYB)" tag, gun code or stray count: "Horn Implants, Retractable". */
  weaponName(name) {
    return String(name ?? '')
      .replace(/\((?:CYB|[A-Za-z]+Pist|SMG|ShtG|Tasr)\)/g, '')
      .replace(/\s+\d+\s*$/, '')
      .replace(/,\s*$/, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  },

  /**
   * The weapon item an implant implies, ready for `createEmbeddedDocuments`, or null when the implant
   * is not a weapon or has no damage code to attack with (a venom sack, a clip port).
   *
   * @param {{ id?: string, _id?: string, name: string, type: string, system: object }} cyberware
   * @returns {object|null}
   */
  weaponData(cyberware) {
    if (!CyberWeapons.isCyberweapon(cyberware)) return null;
    const sys    = cyberware.system ?? {};
    const damage = CyberWeapons.damage(sys.description);
    if (!damage) return null;
    const name  = CyberWeapons.weaponName(cyberware.name) || cyberware.name;
    const flags = { The2ndChumming3e: { [FLAG]: cyberware.id ?? cyberware._id ?? null } };
    // The printed price sits on the weapon too (the maintainer, 2026-12-29); nothing is charged for arming it.
    const price = { cost: Number(sys.cost) || 0, availability: String(sys.availability ?? ''), streetIndex: String(sys.streetIndex || 1) };
    const gun   = CyberWeapons.gunCode(cyberware.name);
    if (gun) {
      const g = CYBERGUNS[gun];
      return { name, type: 'firearm', flags, system: {
        category: gun, damage, mode: g.mode, ammunition: g.ammunition, concealability: g.concealability,
        hands: 0, ready: true, bookPage: sys.bookPage || g.bookPage, ...price,
      } };
    }
    return { name, type: 'melee', flags, system: {
      category: 'CYB', skill: 'Unarmed Combat', attribute: 'strength', damage,
      reach: CyberWeapons.reach(sys.description), hands: 0, ready: true, bookPage: sys.bookPage ?? '', ...price,
    } };
  },

  /** Is `weapon` the weapon entry for `cyberware` — linked by flag, or (for an older copy) by name? */
  isWeaponFor(weapon, cyberware) {
    if (weapon?.type !== 'melee' && weapon?.type !== 'firearm') return false;
    const linked = weapon.flags?.The2ndChumming3e?.[FLAG];
    const id     = cyberware.id ?? cyberware._id;
    if (linked) return linked === id;
    const want = CyberWeapons.weaponName(cyberware.name).toLowerCase();
    return !!want && CyberWeapons.weaponName(weapon.name).toLowerCase() === want;
  },

  /**
   * Implants on an actor that could be a weapon but have no weapon entry — the ones installed before
   * this fix, or while no GM was connected. The weapons tab offers to add each.
   *
   * @param {object[]} items  the actor's items
   * @returns {object[]} the cyberware items
   */
  missing(items = []) {
    const list    = [...items];
    const weapons = list.filter(i => i.type === 'melee' || i.type === 'firearm');
    return CyberWeapons.implants(list).filter(i => CyberWeapons.installed(i) && CyberWeapons.weaponData(i)
      && !weapons.some(w => CyberWeapons.isWeaponFor(w, i)));
  },

  /**
   * Every implant on the actor, the ones built into a limb too (`CyberCapacity.flatten`; a built-in's id is
   * `"<limb id>.<mod id>"`). A built-in in a stored limb reads as stored (`flatten` marks it) — carried, not fitted.
   */
  implants(items = []) {
    return [...CyberCapacity.flatten(items)].filter(i => i?.type === 'cyberware');
  },

  /** Is this implant `host`, or built into it (at any depth)? */
  ofHost(implant, hostId) {
    const id = String(implant?.id ?? implant?._id ?? '');
    return !!hostId && (id === hostId || id.startsWith(`${hostId}.`));
  },

  /** The implants on `host` (itself and its built-ins) that have no weapon entry yet — what to arm after it changes. */
  missingFor(hostId, items = []) {
    return CyberWeapons.missing(items).filter(i => CyberWeapons.ofHost(i, hostId));
  },

  /**
   * Weapon entries made for `host` or something built into it whose implant is gone — the limb deleted, or the spur
   * taken out of it. Linked by flag only, never by name (a GM's own weapon is never touched).
   */
  orphans(hostId, items = []) {
    const list = [...items];
    // Stored implants still exist — putting a limb in Storage does not make its spur's entry an orphan.
    const live = new Set([...CyberCapacity.flatten(list)].map(i => String(i.id ?? i._id)));
    return list.filter(i => (i.type === 'melee' || i.type === 'firearm')
      && CyberWeapons.ofHost({ id: i.flags?.The2ndChumming3e?.[FLAG] }, hostId)
      && !live.has(String(i.flags.The2ndChumming3e[FLAG])));
  },

  /** The weapon entries created for an implant (linked by flag only — never delete by name). */
  linkedTo(cyberwareId, items = []) {
    return [...items].filter(i => (i.type === 'melee' || i.type === 'firearm')
      && cyberwareId && i.flags?.The2ndChumming3e?.[FLAG] === cyberwareId);
  },
};
