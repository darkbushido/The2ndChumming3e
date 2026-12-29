import { CHARGEN_SPEC_GAP } from './skill-rules.mjs';
import { MOD_FOR_CHOICES } from './mod-for.mjs';
import { MeleeReach } from './melee-reach.mjs';
const {
  StringField, NumberField, BooleanField,
  SchemaField, ArrayField, HTMLField, ObjectField,
} = foundry.data.fields;

/* Mods installed INSIDE an item, and what an item changes — TODO 276, read only through ItemMods
 * (scripts/data/item-mods.mjs). `installed`: the mods' full item data, each keeping its `_id` (not documents — they
 * travel with the host). `modifiers`: `[{ target, value }]` from ItemMods.TARGETS. ⚠ Not `mods`: cyberware's `mods`
 * is the upstream bonus string. */
const installedField = () => new ArrayField(new ObjectField());
const modifiersField = () => new ArrayField(new SchemaField({
  target: new StringField({ initial: '' }),
  value:  new NumberField({ initial: 0 }),
  // The value is per point of the item's rating (Fire Resistance: 1 per point, CC p.52).
  perRating: new BooleanField({ initial: false }),
  // It counts only while the item is set up (a bipod's or tripod's RC, SR3 p.280) — ItemMods.deployed.
  whenDeployed: new BooleanField({ initial: false }),
}));

// ── Weapons ───────────────────────────────────────────────────────────────────

export class MeleeData extends foundry.abstract.TypeDataModel {
  static migrateData(source) {
    MeleeReach.clean(source);   // ⚠ this runs on partial changes too — never fill in what is not there
    if (source.weight != null && typeof source.weight !== 'number') {
      source.weight = parseFloat(source.weight) || 0;
    }
    return super.migrateData(source);
  }

  static defineSchema() {
    return {
      category:       new StringField({ initial: '' }),
      concealability: new StringField({ initial: '' }),
      // In hand, drawn, nocked (SR3 p.107, TODO 47). Initial TRUE: everything already on a sheet reads
      // as ready — a world of characters who suddenly cannot fight would be worse than the bug.
      ready:          new BooleanField({ initial: true }),
      // Hands it takes — 0, 1 or 2 (TODO 49). Blank = the category's default (scripts/data/hands.mjs);
      // the shipped packs store it, and a GM sets it for the edges (a one-handed crossbow).
      hands:          new NumberField({ integer: true, nullable: true, initial: null, min: 0, max: 2 }),
      reach:          new NumberField({ integer: true, initial: 0, min: 0 }),
      damage:         new StringField({ initial: '' }),
      // A second Damage Code delivered with the first and resisted on its own — the Shock Glove's "+7S Stun"
      // (SR3 p.275-276). Blank for every other weapon. Read through ExtraDamage (scripts/data/extra-damage.mjs).
      extraDamage:    new StringField({ initial: '' }),
      // A shock weapon — a stun baton, the Shock Glove (SR3 p.124-125): a hit stuns the target for Power − half
      // Impact − the Body/Willpower Test's successes Combat Turns. Read through ShockStun.isShock.
      shock:          new BooleanField({ initial: false }),
      // Charges of a shock weapon (TODO 239, SR3 p.276, M&M p.42) — read through ShockCharges (scripts/data/shock-charges.mjs).
      // `chargeMax` 0 = by name (the Shock Glove 8, the Shock Hand 12); `chargesLeft` null = full; `rechargeAt` = world time, in
      // seconds, when a started recharge is done (0 = none); `rechargeMinutes` 0 = by name (the glove's hour).
      chargeMax:       new NumberField({ integer: true, initial: 0, min: 0 }),
      chargesLeft:     new NumberField({ integer: true, nullable: true, initial: null, min: 0 }),
      rechargeAt:      new NumberField({ initial: 0, min: 0 }),
      rechargeMinutes: new NumberField({ integer: true, initial: 0, min: 0 }),
      weight:         new NumberField({ initial: 0, min: 0 }),
      availability:   new StringField({ initial: '' }),
      legality:       new StringField({ initial: '' }),   // as printed: "Legal", "6P-V", "As Weapon" · SR3 p.273 (2026-10-25)
      cost:           new NumberField({ integer: true, initial: 0, min: 0 }),
      streetIndex:    new StringField({ initial: '' }),
      installed:       installedField(),
      modifiers:       modifiersField(),
      bookPage:       new StringField({ initial: '' }),
      legal:          new BooleanField({ initial: true }),
      notes:          new HTMLField({ initial: '', required: false }),
      // The 0.9.2 weapon description (WeaponDescriptions) — undeclared, Foundry dropped it on every write.
      description: new HTMLField({ initial: '', required: false }),
      isFocus:        new BooleanField({ initial: false }),
      focusActive:    new BooleanField({ initial: false }),
      focusForce:     new NumberField({ integer: true, initial: 0, min: 0 }),   // a weapon focus's Force (SR3 p.191, TODO 427)
    };
  }
}

export class ProjectileData extends foundry.abstract.TypeDataModel {
  static migrateData(source) {
    if (source.weight != null && typeof source.weight !== 'number') {
      source.weight = parseFloat(source.weight) || 0;
    }
    return super.migrateData(source);
  }

  static defineSchema() {
    return {
      category:       new StringField({ initial: '' }),
      concealability: new StringField({ initial: '' }),
      // In hand, drawn, nocked (SR3 p.107, TODO 47). Initial TRUE: everything already on a sheet reads
      // as ready — a world of characters who suddenly cannot fight would be worse than the bug.
      ready:          new BooleanField({ initial: true }),
      // Hands it takes — 0, 1 or 2 (TODO 49). Blank = the category's default (scripts/data/hands.mjs);
      // the shipped packs store it, and a GM sets it for the edges (a one-handed crossbow).
      hands:          new NumberField({ integer: true, nullable: true, initial: null, min: 0, max: 2 }),
      strMin:         new NumberField({ integer: true, initial: 0, min: 0 }),
      damage:         new StringField({ initial: '' }),
      quantity:       new NumberField({ integer: true, initial: 0, min: 0 }),
      // Throwing knives / shuriken in hand, readied in batches (SR3 p.107, TODO 342). Null = not counted.
      readiedCount:   new NumberField({ integer: true, nullable: true, initial: null, min: 0 }),
      // Bows/crossbows nock a single arrow/bolt from the ammo stockpile (capacity 1).
      loadedAmmoType: new StringField({ initial: 'regular' }),
      loadedRounds:   new NumberField({ integer: true, initial: 0, min: 0 }),
      weight:         new NumberField({ initial: 0, min: 0 }),
      availability:   new StringField({ initial: '' }),
      legality:       new StringField({ initial: '' }),   // as printed: "Legal", "6P-V", "As Weapon" · SR3 p.273 (2026-10-25)
      cost:           new NumberField({ integer: true, initial: 0, min: 0 }),
      streetIndex:    new StringField({ initial: '' }),
      legal:          new BooleanField({ initial: true }),
      bookPage:       new StringField({ initial: '' }),
      notes:          new HTMLField({ initial: '', required: false }),
      // The 0.9.2 weapon description (WeaponDescriptions) — undeclared, Foundry dropped it on every write.
      description: new HTMLField({ initial: '', required: false }),
      isAoE:          new BooleanField({ initial: false }),
      // Blast falloff in the book's notation — "-1/m", "-1/.5m" (SR3 p.119, p.283; TODO 150). Blank = -1/m.
      blast:          new StringField({ initial: '' }),
      // An area grenade with no damage — gas, smoke, flash (SR3 p.283; TODO 155): the marked radius in metres
      // and the effect the card states. Read only when the Damage Code is not a usable code.
      areaRadius:     new NumberField({ nullable: true, initial: null, min: 0 }),
      areaEffect:     new StringField({ initial: '' }),
      // Uses the flechette rules (SR3 p.116, p.119; TODO 156). An (f) in the Damage Code says the level
      // increase is already in it, so only the armour rule applies; ticked on a plain code, all of it does.
      flechette:      new BooleanField({ initial: false }),
    };
  }
}

export class ThrownData extends foundry.abstract.TypeDataModel {
  static migrateData(source) {
    if (source.weight != null && typeof source.weight !== 'number') {
      source.weight = parseFloat(source.weight) || 0;
    }
    return super.migrateData(source);
  }

  static defineSchema() {
    return {
      category:       new StringField({ initial: '' }),
      concealability: new StringField({ initial: '' }),
      // In hand, drawn, nocked (SR3 p.107, TODO 47). Initial TRUE: everything already on a sheet reads
      // as ready — a world of characters who suddenly cannot fight would be worse than the bug.
      ready:          new BooleanField({ initial: true }),
      // Hands it takes — 0, 1 or 2 (TODO 49). Blank = the category's default (scripts/data/hands.mjs);
      // the shipped packs store it, and a GM sets it for the edges (a one-handed crossbow).
      hands:          new NumberField({ integer: true, nullable: true, initial: null, min: 0, max: 2 }),
      strMin:         new NumberField({ integer: true, initial: 0, min: 0 }),
      damage:         new StringField({ initial: '' }),
      quantity:       new NumberField({ integer: true, initial: 0, min: 0 }),
      // Throwing knives / shuriken in hand, readied in batches (SR3 p.107, TODO 342). Null = not counted.
      readiedCount:   new NumberField({ integer: true, nullable: true, initial: null, min: 0 }),
      weight:         new NumberField({ initial: 0, min: 0 }),
      availability:   new StringField({ initial: '' }),
      legality:       new StringField({ initial: '' }),   // as printed: "Legal", "6P-V", "As Weapon" · SR3 p.273 (2026-10-25)
      cost:           new NumberField({ integer: true, initial: 0, min: 0 }),
      streetIndex:    new StringField({ initial: '' }),
      legal:          new BooleanField({ initial: true }),
      bookPage:       new StringField({ initial: '' }),
      notes:          new HTMLField({ initial: '', required: false }),
      isAoE:          new BooleanField({ initial: false }),
      blast:          new StringField({ initial: '' }),   // as on ProjectileData (TODO 150)
      // An area grenade with no damage — gas, smoke, flash (SR3 p.283; TODO 155): the marked radius in metres
      // and the effect the card states. Read only when the Damage Code is not a usable code.
      areaRadius:     new NumberField({ nullable: true, initial: null, min: 0 }),
      areaEffect:     new StringField({ initial: '' }),
      // Uses the flechette rules (SR3 p.116, p.119; TODO 156). An (f) in the Damage Code says the level
      // increase is already in it, so only the armour rule applies; ticked on a plain code, all of it does.
      flechette:      new BooleanField({ initial: false }),
    };
  }
}

export class FirearmData extends foundry.abstract.TypeDataModel {
  static migrateData(source) {
    if (source.weight != null && typeof source.weight !== 'number') {
      source.weight = parseFloat(source.weight) || 0;
    }
    return super.migrateData(source);
  }

  static defineSchema() {
    return {
      category:        new StringField({ initial: '' }),
      concealability:  new StringField({ initial: '' }),
      // In hand, drawn, nocked (SR3 p.107, TODO 47). Initial TRUE: everything already on a sheet reads
      // as ready — a world of characters who suddenly cannot fight would be worse than the bug.
      ready:          new BooleanField({ initial: true }),
      // Hands it takes — 0, 1 or 2 (TODO 49). Blank = the category's default (scripts/data/hands.mjs);
      // the shipped packs store it, and a GM sets it for the edges (a one-handed crossbow).
      hands:          new NumberField({ integer: true, nullable: true, initial: null, min: 0, max: 2 }),
      ammunition:      new StringField({ initial: '' }),
      equippedAmmoId:  new StringField({ initial: '' }),
      mode:            new StringField({ initial: '' }),
      damage:          new StringField({ initial: '' }),
      recoilMod:       new NumberField({ integer: true, initial: 0, min: 0 }),
      // The gun's base FCU — Firearm Construction Units, its internal space (CC p.74, TODO 360). Null = read the category's frame
      // (Gunsmithing.gunFcu); a stock gun's FCU is not printed, so the GM can type it.
      fcu:             new NumberField({ nullable: true, initial: null, min: 0 }),
      // The RC printed in PARENTHESES — the total with every integral accessory (stock, tripod) in use, SR3 p.276.
      // Null = the row prints none. Replaces recoilMod when ticked in the fire dialog (scripts/data/integral-rc.mjs).
      recoilModIntegral: new NumberField({ integer: true, nullable: true, initial: null, min: 0 }),
      // On a vehicle: the id of the `vehiclemod` mount it sits on — '' when not mounted (TODO 234, R3R pp.135-141).
      mountId:           new StringField({ initial: '', blank: true }),
      // The shooter's last answer to "integral accessories in use" for this gun.
      integralInUse:   new BooleanField({ initial: false }),
      rangeOverride:   new StringField({ initial: '' }),  // "S/M/L/E" metres, e.g. "5/15/30/50"
      loadedAmmoType:  new StringField({ initial: 'regular' }),
      loadedRounds:    new NumberField({ integer: true, initial: 0, min: 0 }),
      weight:          new NumberField({ initial: 0, min: 0 }),
      availability:    new StringField({ initial: '' }),
      legality:        new StringField({ initial: '' }),   // as printed: "Legal", "6P-V", "As Weapon" · SR3 p.273 (2026-10-25)
      cost:            new NumberField({ integer: true, initial: 0, min: 0 }),
      streetIndex:     new StringField({ initial: '' }),
      accessories:     new StringField({ initial: '' }),
      // Built-in smartgun system / laser sight (TODO 18). Null = not recorded, and the free-text
      // `accessories` is read instead (WeaponAccessories.flag); the shipped packs store true/false.
      smartgun:        new BooleanField({ nullable: true, initial: null }),
      laserSight:      new BooleanField({ nullable: true, initial: null }),
      // TODO 373: launcher safety off (Electronics B/R (6), SR3 p.118) — a mini-grenade then detonates under 5 m.
      miniSafetyOff:   new BooleanField({ initial: false }),
      // Shotgun choke, 2-10 (SR3 p.117, TODO 57) — set in the fire dialog and remembered. Blank = 5.
      choke:           new NumberField({ integer: true, nullable: true, initial: null, min: 2, max: 10 }),
      // Uses the flechette rules (SR3 p.116, p.119; TODO 156). An (f) in the Damage Code says the level
      // increase is already in it, so only the armour rule applies; ticked on a plain code, all of it does.
      flechette:       new BooleanField({ initial: false }),
      // Follows the shotgun rules (choke, spread, shotgun ammunition, double BF recoil) though its category says
      // otherwise — the Remington Roomsweeper: "heavy-pistol ranges, but shotgun rules" (SR3 p.277). A ShtG always
      // does, without this. Read through Shotgun.usesRules.
      shotgunRules:    new BooleanField({ initial: false }),
      // A shock weapon (SR3 p.124-125) — the Defiance Super Shock and the other tasers. A category Tasr always is
      // (ShockStun.isShock), so the tick is for a taser-like weapon filed elsewhere.
      shock:           new BooleanField({ initial: false }),
      installed:       installedField(),
      modifiers:       modifiersField(),
      bookPage:        new StringField({ initial: '' }),
      notes:           new HTMLField({ initial: '', required: false }),
      // The 0.9.2 weapon description (WeaponDescriptions) — undeclared, Foundry dropped it on every write.
      description: new HTMLField({ initial: '', required: false }),
      isAoE:           new BooleanField({ initial: false }),
    };
  }
}

export class AmmunitionData extends foundry.abstract.TypeDataModel {
  static migrateData(source) {
    if (source.weight != null && typeof source.weight !== 'number') {
      source.weight = parseFloat(source.weight) || 0;
    }
    return super.migrateData(source);
  }

  static defineSchema() {
    return {
      // The item's level — "Tracker AOD" at 3, not "Tracker AOD Rating [3]" (TODO 261). null = no level.
      rating:         new NumberField({ integer: true, nullable: true, initial: null, min: 0 }),
      concealability: new StringField({ initial: '' }),
      damage:         new StringField({ initial: '' }),
      ammoType:       new StringField({ initial: 'regular' }),
      loadMechanism:  new StringField({ initial: 'c' }),
      rounds:         new NumberField({ integer: true, initial: 0, min: 0 }),  // stockpile total owned
      // TODO 114 — a stock of pre-filled clips / speed-loaders / cylinders is counted in RELOADS,
      // not rounds: `reloads` of them, each holding `roundsPerReload` (0 = fills the gun).
      // Rules in scripts/data/ammo-stock.mjs.
      countedIn:      new StringField({ initial: 'rounds', choices: ['rounds', 'reloads'] }),
      /* The class of gun this ammunition was made for · SR3 p.279 — a Weapon Range Table category
       * (`LPist`, `AsRf`, `ShtG`…). '' = not stated yet: fits any gun, and the first gun to load from it
       * states it (`SR3EItem.reload`). TODO 173. Read through AmmoStock.classFits. */
      gunClass:       new StringField({ initial: '' }),
      /* The weapon MODEL a spare clip or drum was made for · SR3 p.281 (TODO 203). '' = not assigned yet:
       * fits any gun of its mechanism until one loads it. Read through AmmoStock.weaponFits. */
      forWeapon:      new StringField({ initial: '' }),
      // A mini-grenade for a launcher (SR3 p.283, TODO 163): Damage and Blast are "by grenade", so the
      // round carries its grenade's — `damage` holds the Damage Code, `blast` the falloff (blank = -1/m),
      // `flechette` the AP rules (p.119), and a gas / smoke round its area (TODO 155). Other ammunition
      // leaves them blank. Read by `SR3EItem#_loadedGrenade`.
      blast:          new StringField({ initial: '' }),
      flechette:      new BooleanField({ initial: false }),
      // A missile's Intelligence (SR3 p.120, p.281); null = an unguided rocket, or not a missile (TODO 233).
      intelligence:   new NumberField({ integer: true, nullable: true, initial: null, min: 0 }),
      // TODO 365 — the named rounds of the Cannon Companion's and SOTA 2064's launchers (CC p.28, SotA2064 p.34).
      // `specialFor`: the launcher(s) this round alone fits (blank = a generic round); `scatterBonus`: metres added to
      // the 2D6 scatter; `targetMod`: added to the attack's TN (the Vogeljager against the ground); `designator`:
      // a missile that must be directed by a laser, microwave or radar designator.
      specialFor:     new StringField({ initial: '' }),
      scatterBonus:   new NumberField({ integer: true, initial: 0, min: 0 }),
      targetMod:      new NumberField({ integer: true, initial: 0 }),
      designator:     new BooleanField({ initial: false }),
      areaRadius:     new NumberField({ nullable: true, initial: null, min: 0 }),
      areaEffect:     new StringField({ initial: '' }),
      reloads:        new NumberField({ integer: true, initial: 0, min: 0 }),
      roundsPerReload: new NumberField({ integer: true, initial: 0, min: 0 }),
      weight:         new NumberField({ initial: 0, min: 0 }),
      availability:   new StringField({ initial: '' }),
      legality:       new StringField({ initial: '' }),   // as printed: "Legal", "6P-V", "As Weapon" · SR3 p.273 (2026-10-25)
      cost:           new NumberField({ initial: 0, min: 0 }),   // not whole: a single round of a 25¥ box of ten is 2.5¥ (CC pp.38-39)
      streetIndex:    new StringField({ initial: '' }),
      bookPage:       new StringField({ initial: '' }),
      notes:          new HTMLField({ initial: '', required: false }),
      // The 0.9.2 weapon description (WeaponDescriptions) — undeclared, Foundry dropped it on every write.
      description: new HTMLField({ initial: '', required: false }),
    };
  }
}

// ── Armor ─────────────────────────────────────────────────────────────────────

export class ArmorData extends foundry.abstract.TypeDataModel {
  static migrateData(source) {
    if (source.weight != null && typeof source.weight !== 'number') {
      source.weight = parseFloat(source.weight) || 0;
    }
    return super.migrateData(source);
  }

  static defineSchema() {
    return {
      concealability: new StringField({ initial: '' }),
      // The armour OPTIONS (Signal Locator, Tracking Signal…) carry a level — null = none (TODO 266).
      rating:         new NumberField({ integer: true, nullable: true, initial: null, min: 0 }),
      // What this mod is a mod FOR — '' (not a mod) | 'armor' | 'weapon' | 'cyberlimb' | 'vehicle' (TODO 266). The truth the
      // name tag mirrors ("Chemical Seal (Armor)"); TODO 263's attach logic warns on it. Read it with ?? ''.
      modFor:         new StringField({ initial: '', blank: true, choices: MOD_FOR_CHOICES }),
      // Fractions are the book's: an outfit's pieces print .25/.5/.75 and add up (CC pp.45-49, `ArmorOutfits`).
      ballistic:      new NumberField({ initial: 0, min: 0 }),
      impact:         new NumberField({ initial: 0, min: 0 }),
      // The line of clothes it is a piece of; '' = read from the shipped name (`ArmorOutfits.lineOf`).
      outfit:         new StringField({ initial: '' }),
      // Hardened armour (CC p.51 — the Cannon Companion's military armour): deflects an attack whose Power before any
      // burst bonus does not exceed its rating. Gel packs make any armour hardened too (ArmorMods.hardened, TODO 276).
      hardened:       new BooleanField({ initial: false }),
      weight:         new NumberField({ initial: 0, min: 0 }),
      // The printed weight is "13 + Body" (security armour SR3 p.284, military armour CC p.51): `weight` holds the 13.
      weightPlusBody: new BooleanField({ initial: false }),
      availability:   new StringField({ initial: '' }),
      legality:       new StringField({ initial: '' }),   // as printed: "Legal", "6P-V", "As Weapon" · SR3 p.273 (2026-10-25)
      cost:           new NumberField({ integer: true, initial: 0, min: 0 }),
      streetIndex:    new StringField({ initial: '' }),
      installed:      installedField(),
      modifiers:      modifiersField(),
      bookPage:       new StringField({ initial: '' }),
      notes:          new HTMLField({ initial: '', required: false }),
    };
  }
}

// ── Gear / Skills / Qualities ─────────────────────────────────────────────────

export class GearData extends foundry.abstract.TypeDataModel {
  static migrateData(source) {
    if (source.weight != null && typeof source.weight !== 'number') {
      source.weight = parseFloat(source.weight) || 0;
    }
    return super.migrateData(source);
  }

  static defineSchema() {
    return {
      quantity:    new NumberField({ integer: true, initial: 1, min: 0 }),
      // The book's table the item comes from ("Surveillance and Security", "Chips", …) and its
      // Concealability — both columns the generator carries; the default-books gear packs fill them.
      category:       new StringField({ initial: '' }),
      concealability: new StringField({ initial: '' }),
      // What a device takes built into a cyberlimb: ECU (M&M p.37). Null = not on the book's table, so the limb's sheet asks.
      ecu:            new NumberField({ nullable: true, initial: null, min: 0 }),
      // ⚠ **Gear had NO rating field until 0.5.2**, so a Medkit [6] carried its rating only in
      // its name, and a TypeDataModel DROPS undeclared keys — the importer's Rating could not
      // have survived even if it had been written. Read it through `itemRating()`
      // (`scripts/data/item-rating.mjs`), which falls back to the name while this is 0.
      rating:       new NumberField({ integer: true, nullable: true, initial: null, min: 0 }),   // null = no rating (TODO 118)
      // What this mod is a mod FOR — '' (not a mod) | 'armor' | 'weapon' | 'cyberlimb' | 'vehicle' (TODO 266). The truth the
      // name tag mirrors ("Chemical Seal (Armor)"); TODO 263's attach logic warns on it. Read it with ?? ''.
      modFor:       new StringField({ initial: '', blank: true, choices: MOD_FOR_CHOICES }),
      // Where a weapon mod goes — 'Top' | 'Under' | 'Barrel' | 'Internal', or two joined with '/' ("Top/Under"); '' reads the
      // description's "Mount:" line instead (`ItemMods.mountsOf`, which read this key before any model declared it — TODO 259,
      // mods ruling Q22). Free text on purpose: a houserule mount is the GM's call.
      mount:        new StringField({ initial: '', blank: true }),
      // A Virtual Instructor chip's Instruction rating (TODO 352, SR3 p.95); null = the level, at most 4 (`VirtualInstructor.instructionOf`).
      // A FOCUS (TODO 369, SR3 pp.189-191; read only through Foci, scripts/data/foci.mjs). Kind '' = read it from the name
      // ("Power Focus (Rating 2)"). Force 0 = read the rating or the name. For = the spell, category or spirit type it serves
      // (or the spell a sustaining focus holds). Active = the Simple Action's result; Spent = dice used since the turn began.
      focusKind:    new StringField({ initial: '', blank: true, choices: ['', 'expendable', 'specific', 'category', 'spirit', 'power', 'sustaining', 'spelldefense', 'shielding', 'centering', 'anchorexp', 'anchorre'] }),
      focusForce:   new NumberField({ integer: true, initial: 0, min: 0 }),
      focusFor:     new StringField({ initial: '', blank: true }),
      focusActive:  new BooleanField({ initial: false }),
      focusSpent:   new NumberField({ integer: true, initial: 0, min: 0 }),
      // A spell that hit a focus (SR3 p.176, TODO 423): the Force it took, the Combat Turn it was hit, and a Deadly hit's destruction.
      focusForceLoss: new NumberField({ integer: true, initial: 0, min: 0 }),
      focusHurtAt:  new NumberField({ integer: true, initial: 0 }),
      focusDestroyed: new BooleanField({ initial: false }),
      // Stacked foci (TODO 425, MitS pp.44-45): the item's other purposes, beside its own focusKind/focusForce/focusFor. Each carries
      // its own Force, what it serves, the dice it has spent this turn and its own bond; read through `Foci.readAll`.
      focusStack: new ArrayField(new SchemaField({
        kind:   new StringField({ initial: 'spirit', blank: false, choices: ['expendable', 'specific', 'category', 'spirit', 'power', 'sustaining', 'spelldefense', 'shielding', 'centering'] }),
        force:  new NumberField({ integer: true, initial: 1, min: 0 }),
        for:    new StringField({ initial: '', blank: true }),
        spent:  new NumberField({ integer: true, initial: 0, min: 0 }),
        bonded: new BooleanField({ initial: false }),
      })),
      // An ANCHOR focus's stored spell (MitS pp.70-72, TODO 392; rules in data/anchoring.mjs): `{ spellName, spellId, force, dice,
      // drainStr, spellType, spellTarget, category, duration, trigger, detection:{name,force,dice,drainStr}, linkedAt, active }`.
      // Empty = nothing linked. `anchorOwnerRef` is the bonder (the one who owes the Drain when it goes off).
      anchor:       new ObjectField({ initial: () => ({}) }),
      anchorOwnerRef: new StringField({ initial: '', blank: true }),
      instruction:  new NumberField({ integer: true, nullable: true, initial: null, min: 0 }),
      cost:         new NumberField({ integer: true, initial: 0, min: 0 }),
      weight:       new NumberField({ initial: 0, min: 0 }),
      availability: new StringField({ initial: '' }),
      legality:     new StringField({ initial: '' }),   // as printed: "Legal", "6P-V", "As Weapon" · SR3 p.273 (2026-10-25)
      streetIndex:  new StringField({ initial: '' }),
      modifiers:    modifiersField(),
      bookPage:     new StringField({ initial: '' }),   // TODO 117 — every shipped document needs one
      description:  new HTMLField({ initial: '', required: false }),
    };
  }
}

export class SkillData extends foundry.abstract.TypeDataModel {
  static migrateData(source) {
    if (typeof source.specialisation === 'string' && source.specialisation !== '' && !Array.isArray(source.specialisations)) {
      source.specialisations = [{ name: source.specialisation, level: CHARGEN_SPEC_GAP }];
    }
    return super.migrateData(source);
  }

  static defineSchema() {
    return {
      bookPage:     new StringField({ initial: '' }),   // TODO 117 — every shipped document carries a book and page
      rating:          new NumberField({ integer: true, initial: 1, min: 0 }),
      force:           new NumberField({ integer: true, initial: 0, min: 0 }),
      category:        new StringField({ initial: '' }),
      skillType:       new StringField({ initial: 'active' }),   // 'active' | 'knowledge' | 'language'
      skillName:       new StringField({ initial: '' }),
      linkedAttribute: new StringField({ initial: 'quickness' }),
      specialisation:  new StringField({ initial: '' }),
      specialisations: new ArrayField(new SchemaField({
        name:  new StringField({ initial: '' }),
        // BONUS over the base skill. ⚠ NO max: p.245 puts no ceiling on a specialisation (it was
        // max 2, so a third improvement failed validation). min 0 = the base has caught up
        // (`specsAfterRatingChange`).
        level: new NumberField({ integer: true, initial: 1, min: 0 }),
      }), { initial: () => [] }),
      description:     new HTMLField({ initial: '', required: false }),
    };
  }
}

/**
 * An Edge or a Flaw · TODO 432, SRComp pp.15-31. One type with a sign: `points` > 0 is an Edge, < 0 a Flaw. What it DOES is looked
 * up from `key` in `scripts/data/edges-flaws-catalog.mjs` (a custom one has no key and is sheet-only). Every field stays editable.
 */
export class EdgeFlawData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      bookPage:    new StringField({ initial: '' }),
      key:         new StringField({ initial: '' }),               // the catalogue entry; '' = a custom Edge or Flaw
      category:    new StringField({ initial: 'misc' }),           // attribute|skill|physical|mental|social|magical|matrix|misc
      points:      new NumberField({ integer: true, initial: 0 }), // signed: Edge +, Flaw −
      options:     new ArrayField(new NumberField({ integer: true }), { initial: () => [] }),   // the values the book allows (shown, never enforced)
      origin:      new StringField({ initial: 'creation' }),       // 'creation' (counts toward the balance) | 'play'
      active:      new BooleanField({ initial: false }),           // a situational one: the symptoms, the home turf, the trigger
      level:       new NumberField({ integer: true, initial: 0, min: 0 }),   // Jack Itch: the itch (+N to every target number) the 🧠 Itch dialog last worked out (TODO 435)
      target:      new StringField({ initial: '' }),               // the skill, Attribute or substance it is aimed at
      condition:   new StringField({ initial: '' }),               // Allergy/Phobia: uncommon | common
      severity:    new StringField({ initial: '' }),               // Allergy/Phobia: mild | moderate | severe
      gmApproved:  new BooleanField({ initial: false }),           // the GM has approved it (SRComp p.16)
      gainedFor:   new StringField({ initial: '' }),               // why, when it was gained in play
      description: new HTMLField({ initial: '', required: false }),
    };
  }
}

// ── Cyberware / Bioware ───────────────────────────────────────────────────────

export class CyberwareData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      /* ⚠ **The upstream (Shadowrun Character Generator) name, when `name` was expanded to the
       * book's wording** — TODO 87. `SRCG_BONUSES` is keyed by the upstream name and is
       * GENERATED from upstream data, so renaming the display name without keeping this would
       * silently stop 151 bonus entries from matching on the next regeneration. Blank means the
       * name was never abbreviated and `name` is already the join key.
       * Read it through `SR3EActor.srcgKey(item)`, never directly. */
      srcgName:     new StringField({ initial: '' }),
      essenceCost:       new NumberField({ initial: 0.5, min: 0 }),
      // Fitted into an Essence hole left by removed cyberware — M&M p.150's Essence Slot surgery
      // option, +2 Threshold (TODO 53). ⚠ Opt-in, and read only when the implant is installed.
      essenceSlot:       new BooleanField({ initial: false }),
      // Wear and damage · M&M pp.124-131 (TODO 109). New implants start at 0; used cyberware starts
      // with 1D6÷2 permanent. The Stress Test's TN is this total; scripts/data/stress.mjs.
      stress:            new NumberField({ integer: true, initial: 0, min: 0 }),
      // Cyberlimb Integrity Enhancement (M&M p.39) lowers a Stress Test's TN by its rating.
      integrity:         new NumberField({ integer: true, initial: 0, min: 0 }),
      grade:             new StringField({ initial: 'Standard' }),
      // ⚠ **Nullable: null means NO rating, and the name is not consulted** (TODO 122, the
      // maintainer: "a column where nil means no rating"). A legacy 0 still falls through to the
      // name — see scripts/data/item-rating.mjs for the three rows and why the 0 has to stay
      // readable. Every bracketed cyberware entry in the shipped packs already stores its rating.
      rating:            new NumberField({ integer: true, nullable: true, initial: null, min: 0 }),
      // What this mod is a mod FOR — '' (not a mod) | 'armor' | 'weapon' | 'cyberlimb' | 'vehicle' (TODO 266). The truth the
      // name tag mirrors ("Chemical Seal (Armor)"); TODO 263's attach logic warns on it. Read it with ?? ''.
      modFor:            new StringField({ initial: '', blank: true, choices: MOD_FOR_CHOICES }),
      cost:              new NumberField({ integer: true, initial: 0, min: 0 }),
      availability:      new StringField({ initial: '' }),
      streetIndex:       new NumberField({ initial: 0, min: 0 }),
      legalCode:         new StringField({ initial: '' }),
      mods:              new StringField({ initial: '' }),
      // What it HOLDS: a cyberlimb's ECU (M&M p.37), an eye / ear replacement's free Essence of mods (.5, SR3 p.299). 0 = a
      // limb's printed ECU (CyberCapacity.limbEcu). Read through CyberCapacity, never directly (TODO 276).
      capacity:          new NumberField({ initial: 0, min: 0 }),
      // What it TAKES built into a cyberlimb: ECU (M&M p.36). Null = the table's figure (CyberCapacity.ecuOf).
      ecu:               new NumberField({ nullable: true, initial: null, min: 0 }),
      cyberwareCategory: new StringField({ initial: '' }),
      // Wired into the nervous system — what cerebropathic IC's implant Stress may reach (Matrix p.107; TODO 430 follow-up).
      // Set from the book by category and name (`scripts/data/neuro-implants.mjs`); the GM ticks it on the item sheet. Read `?? false`.
      neurological:     new BooleanField({ initial: false }),
      isReplacement:     new BooleanField({ initial: false }),
      installed:         installedField(),
      modifiers:         modifiersField(),
      bookPage:          new StringField({ initial: '' }),
      description:       new HTMLField({ initial: '', required: false }),
      // ⚠ NO `min: 0` — these may legitimately be NEGATIVE. Three SR3 entries carry a
      // penalty in their `Mods`: BIODYNE "Enable" Cyberlimbs (-1RCT) and Grade Subdermal
      // Armor [8]/[9] (+3BOD,-1RCT). With a floor of zero the schema silently recorded 0 and
      // the item looked as though it had no Reaction penalty at all — a value dropped with no
      // error anywhere, which is the failure mode this project keeps finding.
      //
      // ⚠ AdeptPowerData deliberately KEEPS its floor, `bonusMag` included: nothing in the
      // data produces a negative adept bonus, and negative Magic feeds Spell Pool and the
      // Essence-derived Magic calculation in ways not worth opening speculatively.
      bonusBod:          new NumberField({ integer: true, initial: 0 }),
      bonusQui:          new NumberField({ integer: true, initial: 0 }),
      bonusStr:          new NumberField({ integer: true, initial: 0 }),
      bonusCha:          new NumberField({ integer: true, initial: 0 }),
      bonusInt:          new NumberField({ integer: true, initial: 0 }),
      bonusWil:          new NumberField({ integer: true, initial: 0 }),
      bonusRea:          new NumberField({ integer: true, initial: 0 }),
      bonusInitDice:     new NumberField({ integer: true, initial: 0 }),
      /* Armour the implant itself provides — Bone Lacing, Dermal Sheath (SR3 p.300, M&M p.27-28).
       * ⚠ **NULLABLE, and null carries meaning** (the `essence.lost` pattern): `null` = take it
       * from the upstream `mods` string (`+1IMP`, `+1BAL`), which every shipped item already
       * carries — so no pack rewrite and no migration were needed. A number, **including 0**,
       * is the GM's and wins outright. Read through `SR3EActor.implantArmor`, never directly.
       * TODO 75. */
      bonusImpact:       new NumberField({ integer: true, nullable: true, initial: null }),
      bonusBallistic:    new NumberField({ integer: true, nullable: true, initial: null }),
      // Dice added to one named skill, e.g. Tailored Pheromones on Negotiation. Feeds the
      // same derived skillBonusDice map as adept Improved Ability, so every roll path and
      // the sheet's bonus column pick it up with no further wiring. The name must match the
      // skill Item's name exactly — the map is keyed by name.
      improvedSkillName: new StringField({ initial: '' }),
      // Comma-separated skill CATEGORIES, e.g. "Combat skills, Physical skills". One item can
      // cover several - Enhanced Articulation (M&M p.66) covers five. Unlike
      // `improvedSkillName`, which is applied automatically at every roll path, a category
      // bonus is OPT-IN per roll and surfaces as a checkbox on the Roll Skill dialog. See
      // SR3EActor.skillCategoryBonus for why the two are deliberately kept apart.
      improvedSkillCategory: new StringField({ initial: '' }),
      improvedSkillDice: new NumberField({ integer: true, initial: 0, min: 0 }),
      essenceCostBase:   new NumberField({ initial: 0, min: 0 }),
      costBase:          new NumberField({ integer: true, initial: 0, min: 0 }),
      availabilityBase:  new StringField({ initial: '' }),
    };
  }
}

export class BiowareData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      /* ⚠ **The upstream (Shadowrun Character Generator) name, when `name` was expanded to the
       * book's wording** — TODO 87. `SRCG_BONUSES` is keyed by the upstream name and is
       * GENERATED from upstream data, so renaming the display name without keeping this would
       * silently stop 151 bonus entries from matching on the next regeneration. Blank means the
       * name was never abbreviated and `name` is already the join key.
       * Read it through `SR3EActor.srcgKey(item)`, never directly. */
      srcgName:     new StringField({ initial: '' }),
      bioIndex:         new NumberField({ initial: 0.25, min: 0 }),
      // Wear and damage · M&M pp.124-131 (TODO 109). Bioware starts with 1 permanent Stress Point.
      stress:           new NumberField({ integer: true, initial: 1, min: 0 }),
      grade:            new StringField({ initial: 'Standard' }),
      rating:           new NumberField({ integer: true, nullable: true, initial: null, min: 0 }),   // null = no rating (TODO 122)
      cost:             new NumberField({ integer: true, initial: 0, min: 0 }),
      availability:     new StringField({ initial: '' }),
      legality:         new StringField({ initial: '' }),   // as printed: "Legal", "6P-V", "As Weapon" · SR3 p.273 (2026-10-25)
      streetIndex:      new NumberField({ initial: 0, min: 0 }),
      mods:             new StringField({ initial: '' }),
      biowareCategory:  new StringField({ initial: '' }),
      // Wired into the nervous system — what cerebropathic IC's implant Stress may reach (Matrix p.107; TODO 430 follow-up).
      // Set from the book by category and name (`scripts/data/neuro-implants.mjs`); the GM ticks it on the item sheet. Read `?? false`.
      neurological:     new BooleanField({ initial: false }),
      modifiers:         modifiersField(),
      bookPage:         new StringField({ initial: '' }),
      description:      new HTMLField({ initial: '', required: false }),
      bonusBod:         new NumberField({ integer: true, initial: 0 }),
      bonusQui:         new NumberField({ integer: true, initial: 0 }),
      bonusStr:         new NumberField({ integer: true, initial: 0 }),
      bonusCha:         new NumberField({ integer: true, initial: 0 }),
      bonusInt:         new NumberField({ integer: true, initial: 0 }),
      bonusWil:         new NumberField({ integer: true, initial: 0 }),
      bonusRea:         new NumberField({ integer: true, initial: 0 }),
      bonusInitDice:    new NumberField({ integer: true, initial: 0 }),
      // Orthoskin's armour (M&M p.68). Nullable, null = from `mods` — see CyberwareData.
      bonusImpact:      new NumberField({ integer: true, nullable: true, initial: null }),
      bonusBallistic:   new NumberField({ integer: true, nullable: true, initial: null }),
      // See CyberwareData — same skill-dice channel (Enhanced Articulation, Tailored
      // Pheromones and friends all have this shape).
      improvedSkillName: new StringField({ initial: '' }),
      // Comma-separated skill CATEGORIES, e.g. "Combat skills, Physical skills". One item can
      // cover several - Enhanced Articulation (M&M p.66) covers five. Unlike
      // `improvedSkillName`, which is applied automatically at every roll path, a category
      // bonus is OPT-IN per roll and surfaces as a checkbox on the Roll Skill dialog. See
      // SR3EActor.skillCategoryBonus for why the two are deliberately kept apart.
      improvedSkillCategory: new StringField({ initial: '' }),
      improvedSkillDice: new NumberField({ integer: true, initial: 0, min: 0 }),
      bioIndexBase:     new NumberField({ initial: 0, min: 0 }),
      costBase:         new NumberField({ integer: true, initial: 0, min: 0 }),
      availabilityBase: new StringField({ initial: '' }),
    };
  }
}

// ── Magic ─────────────────────────────────────────────────────────────────────

export class SpellData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      /* The Force this spell was LEARNED at · SR3 p.178: "Spellcasters learn spells at a specific
       * Force. They can cast the spell at a lower Force, if desired, but can never cast the spell
       * at a higher Force than they have learned."
       * ⚠ **Nullable, and null means NOT RECORDED — not zero.** Every shipped spell predates this
       *   field, so a null must leave the Force uncapped rather than pinning every existing spell
       *   to 0 and making it uncastable. A number caps the cast dialog. */
      force:       new NumberField({ integer: true, nullable: true, initial: null, min: 1 }),
      category:    new StringField({ initial: 'Combat' }),
      type:        new StringField({ initial: 'Physical' }),
      range:       new StringField({ initial: 'LOS' }),
      damage:      new StringField({ initial: '' }),
      /* The track a damaging spell hits · SR3 p.191 — '' (from the name: stun spells Stun, else
       * Physical), 'Physical' or 'Stun'. NOT `type`: Mana/Physical is what the spell can affect.
       * Read only through SR3EItem.spellDealsStun (TODO 169).
       * ⚠ NO `choices`: Foundry rejects a blank string on a field with choices ("may not be a blank
       *   string"), so the blank default made EVERY spell fail validation — no spell could be created,
       *   and existing ones would not load. Caught by the e2e suite. spellDealsStun reads anything
       *   else as "from the name". */
      damageTrack: new StringField({ initial: '' }),
      duration:    new StringField({ initial: 'Instant' }),
      drain:       new StringField({ initial: '' }),
      /* Limited spells · SR3 p.180-181 (TODO 223). A fetish (−1) or exclusive (−2) limit is taken off
       * EITHER the Force for Drain OR the Karma cost to learn, "the player chooses which when the spell is
       * learned". Each records where it was taken: '' (no such limit), 'drain' or 'learning'. Read only
       * through SpellLimits (scripts/data/spell-limits.mjs). No `choices` — a blank string on a field
       * with choices fails validation (see damageTrack above). */
      limitFetish:    new StringField({ initial: '' }),
      limitExclusive: new StringField({ initial: '' }),
      /* A detection spell learned as Extended Sense (×10 range) and/or to reach a subject in line of sight
       * instead of by touch — Drain Level +1 each (MitS p.140, TODO 383). Read through DetectionSpells. */
      extendedSense: new BooleanField({ initial: false }),
      senseLOS:      new BooleanField({ initial: false }),
      target:      new StringField({ initial: '' }),
      bookPage:    new StringField({ initial: '' }),
      description: new HTMLField({ initial: '', required: false }),
    };
  }
}

export class VehicleWeaponData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      // The item's level — "Lure Launcher AM-56" at 3, not "Lure Launcher AM-56 [3]" (TODO 261). null = no level.
      rating:       new NumberField({ integer: true, nullable: true, initial: null, min: 0 }),
      weaponType:   new StringField({ initial: '' }),
      // The id of the `vehiclemod` mount it sits on — '' when not mounted (TODO 234, R3R pp.135-141).
      mountId:      new StringField({ initial: '', blank: true }),
      mode:         new StringField({ initial: '' }),
      damage:       new StringField({ initial: '' }),
      ammunition:   new StringField({ initial: '' }),
      weight:       new NumberField({ initial: 0, min: 0 }),
      cost:         new NumberField({ integer: true, initial: 0, min: 0 }),
      availability: new StringField({ initial: '' }),
      streetIndex:  new StringField({ initial: '' }),
      bookPage:     new StringField({ initial: '' }),
      notes:        new HTMLField({ initial: '', required: false }),
      // The 0.9.2 weapon description (WeaponDescriptions) — undeclared, Foundry dropped it on every write.
      description: new HTMLField({ initial: '', required: false }),
    };
  }
}

export class VehicleModData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      // The mod's level — "Anti-Theft System" at 10, not "Anti-Theft System [10]" (TODO 261). null = no level.
      rating:           new NumberField({ integer: true, nullable: true, initial: null, min: 0 }),
      // What this mod is a mod FOR — '' (not a mod) | 'armor' | 'weapon' | 'cyberlimb' | 'vehicle' (TODO 266). The truth the
      // name tag mirrors ("Chemical Seal (Armor)"); TODO 263's attach logic warns on it. Read it with ?? ''.
      modFor:           new StringField({ initial: '', blank: true, choices: MOD_FOR_CHOICES }),
      // A FIXED weapon mount's firing arc — '' (read as forward) | 'forward' | 'rear' | 'side'. A side-firing fixed mount adds its
      // recoil to Handling and calls a Crash Test (SR3 p.307, R3R p.136; TODO 308). Read with ?? ''.
      arc:              new StringField({ initial: '', blank: true, choices: ['', 'forward', 'rear', 'side'] }),
      cost:             new NumberField({ integer: true, initial: 0, min: 0 }),
      availability:     new StringField({ initial: '' }),
      legality:         new StringField({ initial: '' }),   // as printed: "Legal", "6P-V", "As Weapon" · SR3 p.273 (2026-10-25)
      streetIndex:      new StringField({ initial: '' }),
      installEquipment: new StringField({ initial: '' }),
      installTime:      new StringField({ initial: '' }),
      cfCost:           new StringField({ initial: '0' }),
      load:             new StringField({ initial: '' }),
      // The DESIGN figures — fitted by the manufacturer at design time (R3R p.112, pp.126-155 "Design Specifications"):
      // Design Points as printed ("55 per level", "Chassis x 0.25"), and design CF / Load where they differ. TODO 287;
      // read by the vehicle designer through DesignCosts.points (scripts/data/design-costs.mjs). Blank = the GM types it.
      designCost:       new StringField({ initial: '', blank: true }),
      designCf:         new StringField({ initial: '', blank: true }),
      designLoad:       new StringField({ initial: '', blank: true }),
      modifiers:        modifiersField(),
      // Drive-by-wire's one-time +10%, split as the player chooses among Acceleration, Speed and Load — percentages
      // (R3R p.129; the maintainer, 2026-10-27: "editable split on the mod"). Read by vehicle-mods.mjs; unused on other mods.
      dbwSplit: new SchemaField({
        accel: new NumberField({ integer: true, initial: 0, min: 0 }),
        speed: new NumberField({ integer: true, initial: 0, min: 0 }),
        load:  new NumberField({ integer: true, initial: 0, min: 0 }),
      }),
      bookPage:         new StringField({ initial: '' }),
      description:      new HTMLField({ initial: '', required: false }),
    };
  }
}

export class AdeptPowerData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      powerCost:        new NumberField({ initial: 0.5, min: 0 }),
      hasLevels:        new BooleanField({ initial: false }),
      level:            new NumberField({ integer: true, initial: 1, min: 1 }),
      // The geas on this power (MitS p.33, TODO 380): an id in the actor's `system.powerGeasa`, '' for none.
      geasId:           new StringField({ initial: '' }),
      improvedSkillName: new StringField({ initial: '' }),
      // As on cyber/bioware - comma-separated skill CATEGORIES, opt-in per roll.
      improvedSkillCategory: new StringField({ initial: '' }),
      // The upstream SRCG `Mods` string, e.g. "+2RCT,+1INI". Declared for the same reason
      // CyberwareData and BiowareData declare it: provenance for the derived bonus fields.
      // ⚠ It was MISSING here until 2026-08-29, and a TypeDataModel drops keys it does not
      // declare — so the 14 adept powers that ship with a `mods` string silently lost it at
      // load, and patching the packs alone could never have worked (TODO 59).
      mods:             new StringField({ initial: '' }),
      bookPage:         new StringField({ initial: '' }),
      description:      new HTMLField({ initial: '', required: false }),
      bonusBod:         new NumberField({ integer: true, initial: 0, min: 0 }),
      bonusQui:      new NumberField({ integer: true, initial: 0, min: 0 }),
      bonusStr:      new NumberField({ integer: true, initial: 0, min: 0 }),
      bonusCha:      new NumberField({ integer: true, initial: 0, min: 0 }),
      bonusInt:      new NumberField({ integer: true, initial: 0, min: 0 }),
      bonusWil:      new NumberField({ integer: true, initial: 0, min: 0 }),
      bonusMag:      new NumberField({ integer: true, initial: 0, min: 0 }),
      bonusRea:      new NumberField({ integer: true, initial: 0, min: 0 }),
      bonusInitDice: new NumberField({ integer: true, initial: 0, min: 0 }),
    };
  }
}

export class SummoningData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      bookPage:     new StringField({ initial: '' }),   // TODO 117 — every shipped document carries a book and page
      spiritType: new StringField({ initial: 'earth_elemental' }),
      notes:      new HTMLField({ initial: '', required: false }),
    };
  }
}

// ── Matrix ────────────────────────────────────────────────────────────────────

export class ComplexFormData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      bookPage:     new StringField({ initial: '' }),   // TODO 117 — every shipped document carries a book and page
      rating:      new NumberField({ integer: true, initial: 1, min: 0 }),
      duration:    new StringField({ initial: '' }),
      fade:        new StringField({ initial: '' }),
      description: new HTMLField({ initial: '', required: false }),
    };
  }
}

export class ProgramData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      bookPage:     new StringField({ initial: '' }),   // TODO 117 — every shipped document carries a book and page
      name:             new StringField({ initial: '' }),
      type:             new StringField({ initial: '' }),
      category:         new StringField({ initial: '' }),
      rating:           new NumberField({ integer: true, initial: 0, min: 0 }),
      currentRating:    new NumberField({ integer: true, initial: 0, min: 0 }),
      sizeMp:           new NumberField({ integer: true, initial: 0, min: 0 }),
      multiplier:       new NumberField({ integer: true, initial: 0 }),
      degradable:       new BooleanField({ initial: false }),
      // '' | 'crashed' | 'corrupted' — what tar IC did to it (SR3 p.228-230, TODO 372); Reload clears it.
      tarState:         new StringField({ initial: '' }),
      description:      new HTMLField({ initial: '', required: false }),
      associatedPrompt: new StringField({ initial: '' }),
      effect:           new HTMLField({ initial: '', required: false }),
    };
  }
}

export class CyberdeckData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      bookPage:     new StringField({ initial: '' }),   // TODO 117 — every shipped document carries a book and page
      era:           new StringField({ initial: '' }),
      cost:          new NumberField({ integer: true, initial: 0, min: 0 }),
      streetIndex:   new NumberField({ initial: 0, min: 0 }),
      availability:  new StringField({ initial: '' }),
      legalityCode:  new StringField({ initial: '4P-S' }),
      weight:        new NumberField({ initial: 0, min: 0 }),
      notes:         new HTMLField({ initial: '', required: false }),
      damage: new SchemaField({
        matrixConditionMonitor: new SchemaField({
          boxes:          new NumberField({ integer: true, initial: 10, min: 1 }),
          current:        new NumberField({ integer: true, initial: 0, min: 0 }),
          woundPenalties: new ArrayField(new NumberField({ integer: true }), { initial: () => [0, 1, 2, 3, 4, 5] }),
        }),
        burnedSlots: new ArrayField(new ObjectField()),
      }),
      attributes: new SchemaField({
        mpcp: new SchemaField({
          value:      new NumberField({ integer: true, initial: 0 }),
          base:       new NumberField({ integer: true, initial: 0 }),
          multiplier: new NumberField({ integer: true, initial: 8 }),
          costPerMp:  new NumberField({ integer: true, initial: 300 }),
        }),
        firewall: new SchemaField({
          value:      new NumberField({ integer: true, initial: 0 }),
          base:       new NumberField({ integer: true, initial: 0 }),
          multiplier: new NumberField({ integer: true, initial: 8 }),
          costPerMp:  new NumberField({ integer: true, initial: 200 }),
        }),
        response: new SchemaField({
          value:          new NumberField({ integer: true, initial: 0 }),
          base:           new NumberField({ integer: true, initial: 0 }),
          maxLevel:       new NumberField({ integer: true, initial: 0 }),
          initiativeDice: new NumberField({ integer: true, initial: 0 }),
          reactionBonus:  new NumberField({ integer: true, initial: 0 }),
        }),
        memory: new SchemaField({
          total: new NumberField({ integer: true, initial: 0 }),
          used:  new NumberField({ integer: true, initial: 0 }),
          unit:  new StringField({ initial: 'Mp' }),
        }),
        utilitySlots: new SchemaField({
          total:     new NumberField({ integer: true, initial: 0 }),
          available: new NumberField({ integer: true, initial: 0 }),
        }),
        dataTransferRate: new SchemaField({
          value: new NumberField({ integer: true, initial: 0 }),
          unit:  new StringField({ initial: 'Mp per Combat Turn' }),
        }),
        fluxRating: new SchemaField({
          value:    new NumberField({ integer: true, initial: 1 }),
          wireless: new BooleanField({ initial: false }),
        }),
      }),
      derivedStats: new SchemaField({
        matrixInitiative: new SchemaField({
          base:             new NumberField({ integer: true, initial: 0 }),
          dice:             new StringField({ initial: '0d6' }),
          userModeRequired: new StringField({ initial: 'VR-Hot' }),
        }),
        hackingPoolBonus:  new NumberField({ integer: true, initial: 0 }),
        personaStorage:    new NumberField({ integer: true, initial: 0 }),
        iconPhysicalStats: new SchemaField({
          strength:  new NumberField({ integer: true, initial: 0 }),
          quickness: new NumberField({ integer: true, initial: 0 }),
        }),
      }),
      modules:           new ArrayField(new ObjectField()),
      utilitySlotsArray: new ArrayField(new ObjectField()),
      storedUtilities:   new ArrayField(new ObjectField()),
    };
  }
}

// ── Contact ───────────────────────────────────────────────────────────────────

export class ContactData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      bookPage:     new StringField({ initial: '' }),   // TODO 117 — every shipped document carries a book and page
      /* The contact's LEVEL, 1-3 · SR3 p.255-256 (TODO 269). Level 2 gives +1 Etiquette die, Level 3 +2. */
      level:      new NumberField({ integer: true, initial: 1, min: 1, max: 3 }),
      /* ⚠ RETIRED — Loyalty and Connection were never SR3 fields. Declared only so the 0.10.0 migration can read them
       * (a TypeDataModel drops undeclared keys); 0 = already migrated. Nothing else reads them. */
      loyalty:    new NumberField({ integer: true, initial: 0, min: 0, max: 6 }),
      connection: new NumberField({ integer: true, initial: 0, min: 0, max: 6 }),
      /* A bare contact's own stats, for the legwork fee (Cha × Int × 50) and its ear-to-the-ground Etiquette test ·
       * SR3 p.254. 0 = not set. A contact linked to an NPC or archetype reads those instead. */
      charisma:     new NumberField({ integer: true, initial: 0, min: 0, max: 20 }),
      intelligence: new NumberField({ integer: true, initial: 0, min: 0, max: 20 }),
      etiquette:    new NumberField({ integer: true, initial: 0, min: 0, max: 20 }),
      archetype:  new StringField({ initial: '' }),
      /* The statted archetype this contact is built on · TODO 83.
       *
       * ⚠ **A UUID into the COMPENDIUM, not a world actor id.** `sr3e-mr-johnsons-contacts`
       * ships 62 fully-statted archetypes and nothing linked to them; `archetype` above is
       * free text a GM types. This records which one, so a GM can open the stat block from
       * the contact — and so a future gear-buying flow (TODO 82) has something to read.
       *
       * ⚠ **The free-text `archetype` is KEPT and stays authoritative for display.** A contact
       * may legitimately be an archetype the book does not have, and a link that quietly
       * renamed the row would fight the GM. Linking fills `archetype` only when it is blank. */
      archetypeUuid: new StringField({ initial: '' }),
      /* The NPC the GM made from it with Meet the contact · TODO 262 — a world actor uuid, '' until then.
       * The contact's own name and picture show the result to its player; this lets the GM open the NPC. */
      npcUuid:    new StringField({ initial: '' }),
      /* Upkeep record · SRComp p.60 (TODO 431). `upkeepCost` 0 = the table's yearly figure for the Level; a GM who values a
       * favour or a friendship can type the year's cost. `upkeepYear` is the game year `upkeepSpent` counts (0 = never
       * tracked); `upkeepLog` is every payment: { when, year, amount, note }. Warn only — the GM decides any drop. */
      upkeepCost:  new NumberField({ integer: true, initial: 0, min: 0 }),
      upkeepYear:  new NumberField({ integer: true, initial: 0, min: 0 }),
      upkeepSpent: new NumberField({ integer: true, initial: 0, min: 0 }),
      upkeepLog:   new ArrayField(new ObjectField(), { initial: () => [] }),
      notes:      new HTMLField({ initial: '', required: false }),
    };
  }
}

// ── Drugs / Toxins / Chemical Compounds ─────────────────────────────────────────

export class DrugData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      category:     new StringField({ initial: '' }),  // Pharmaceutical Compounds / Depressants / Designer Drugs / Hallucinogens / Magical Compounds / Narcotics / Stimulants
      addiction:    new StringField({ initial: '' }),   // e.g. "2M", "4M+3P", "5M/5P" (M=Mental, P=Physical)
      tolerance:    new StringField({ initial: '' }),
      // ⚠ LEGACY: the upstream table's name for the Edge column. The packs now use `edge`, but a
      // world item copied earlier keeps its Edge here — `DrugRules.drugEdge` reads both (TODO 124).
      effect:       new StringField({ initial: '' }),
      edge:         new StringField({ initial: '' }),   // "pre/post", e.g. "5/50" — M&M p.108
      fixFactor:    new StringField({ initial: '' }),   // longest an addict goes between doses, e.g. "2 days"
      damage:       new StringField({ initial: '' }),   // Power + Level, e.g. "6S Stun" — resisted with Body (M&M p.106)
      legality:     new StringField({ initial: '' }),
      speed:        new StringField({ initial: '' }),   // onset time, e.g. "Instant", "10 min", "1D6 hrs"
      vector:       new StringField({ initial: '' }),   // delivery method, e.g. "Inhalation", "Ingestion, Injection"
      availability: new StringField({ initial: '' }),
      cost:         new NumberField({ integer: true, initial: 0, min: 0 }),
      streetIndex:  new StringField({ initial: '' }),
      bookPage:     new StringField({ initial: '' }),
      notes:        new HTMLField({ initial: '', required: false }),
    };
  }
}

// ── Medical Equipment / Clinics / Hospitals ─────────────────────────────────────

export class MedicalData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      category:     new StringField({ initial: '' }),  // e.g. "Medical Equipment — General", "Medical Clinics — Alpha Grade", "Hospitals — Delta Grade"
      rating:       new StringField({ initial: '' }),   // some Biotech entries use signed modifiers ("-1", "+2") rather than a plain rating number
      availability: new StringField({ initial: '' }),
      legality:     new StringField({ initial: '' }),   // as printed: "Legal", "6P-V", "As Weapon" · SR3 p.273 (2026-10-25)
      weight:       new StringField({ initial: '' }),
      cost:         new NumberField({ integer: true, initial: 0, min: 0 }),
      streetIndex:  new StringField({ initial: '' }),
      bookPage:     new StringField({ initial: '' }),
      notes:        new HTMLField({ initial: '', required: false }),
    };
  }
}
