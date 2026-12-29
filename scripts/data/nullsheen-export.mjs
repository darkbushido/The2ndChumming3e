/**
 * An actor → a Nullsheen character JSON · TODO 303. Pure — no Foundry.
 *
 * The inverse of the importer (`scripts/macros/import-sr3-character.js`). Nullsheen publishes no schema, so
 * every mapping here is the importer's own read inverted, and `tests/nullsheen-export.test.mjs` proves it by
 * running a real export through the importer, this exporter and the importer again.
 *
 * What is carried is what Nullsheen has a home for: attributes (as the allocation plus the racial part, SR3 p.56),
 * skills, gear, weapons, armour, ammunition, drugs, cyberware, bioware, spells, adept powers, contacts, Edges and
 * Flaws, nuyen and Karma totals, the Magic Type (every one the system has) and — rulings of 2026-12-21 — the actor's linked
 * vehicles and drones and its Total Karma / nuyen ledger as the generator's `log`. Foundry-only state (wounds, Good Karma and Pool
 * ledger lines, edited mods, flags, pools in use, a vehicle's own gear and damage) is deliberately left out.
 *
 * ⚠ Warn, never refuse: an item type with no Nullsheen home is listed in `skipped`, not an error.
 *
 * `actor` is anything shaped like one — `{ name, system, items: [{ name, type, system }] }` — so the unit tests
 * need no Foundry.
 */
import { VehicleTypes } from './vehicle-types.mjs';
import { CYBER_MELEE } from './book-corrections-092.mjs';
import { ALIASES } from './nullsheen-edges.mjs';
import { NullsheenMagic, NullsheenVehicles, NullsheenLog } from './nullsheen-map.mjs';

/** Our attribute key → Nullsheen's three-letter code (the importer's `ATTR_MAP`, inverted). */
export const ATTR_CODES = Object.freeze({
  quickness: 'QCK', strength: 'STR', charisma: 'CHA', intelligence: 'INT',
  willpower: 'WIL', body: 'BOD', reaction: 'REA',
});

/** The generator's knowledge-skill prefixes, keyed by our category (the importer's `KNOWLEDGE_PREFIX`, inverted). */
export const KNOWLEDGE_PREFIXES = Object.freeze({
  '6th World knowledge': 'SW', 'Academic skills': 'AC', 'Area knowledge': 'AK',
  'Background knowledge': 'BK', 'Interests': 'IN', 'Program design': 'PD',
  'Street knowledge': 'ST', 'Survival knowledge': 'SV', 'System familiarity': 'SF',
});

/** Our spell category → the Class code the importer reads (one canonical code each). */
export const SPELL_CLASS_CODES = Object.freeze({
  Combat: 'C', Detection: 'D', Health: 'H', Illusion: 'I', Elemental: 'E', Control: 'M', Telekinetic: 'T', Transformation: 'Z', Other: 'Z',
  Manipulation: 'M',   // the importer goes by the spell's name first (SpellCategories), so ours come back as Manipulation
});
export const SPELL_TYPE_CODES = Object.freeze({ Physical: 'P', Mana: 'M' });
export const SPELL_DURATION_CODES = Object.freeze({ Instant: 'I', Sustained: 'S', Permanent: 'P', Limited: 'L', Task: 'T' });

/** The attribute keys the racial table speaks, and Nullsheen's names for them. */
const ATTR_NAMES = Object.freeze({
  body: 'Body', quickness: 'Quickness', strength: 'Strength',
  charisma: 'Charisma', willpower: 'Willpower', intelligence: 'Intelligence',
});

/** SR3 p.56, for use where the world's config is not loaded (mirrors `SR3EActor._RACIAL_MODS_FALLBACK`). */
const RACIAL_FALLBACK = Object.freeze({
  human: { body: 0, quickness: 0,  strength: 0, charisma: 0,  intelligence: 0,  willpower: 0 },
  dwarf: { body: 1, quickness: 0,  strength: 2, charisma: 0,  intelligence: 0,  willpower: 1 },
  elf:   { body: 0, quickness: 1,  strength: 0, charisma: 2,  intelligence: 0,  willpower: 0 },
  ork:   { body: 3, quickness: 0,  strength: 2, charisma: -1, intelligence: -1, willpower: 0 },
  troll: { body: 5, quickness: -1, strength: 4, charisma: -2, intelligence: -2, willpower: 0 },
});

const ALIAS_OUT = Object.freeze(Object.fromEntries(Object.entries(ALIASES).map(([nsId, key]) => [key, nsId])));

const num = (v, d = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
const int = (v, d = 0) => { const n = parseInt(v); return Number.isFinite(n) ? n : d; };
const str = v => (v == null ? '' : String(v));
/** A number as the string Nullsheen writes: 2 → "2", 0.5 → "0.5". */
const txt = v => String(Math.round(num(v) * 1000) / 1000);

export const NullsheenExport = {
  /** The attack entry of an implant: armed from it (its flag), or one of the compendium's cyber-melee weapons. */
  isImplantWeapon(item) {
    return !!item?.flags?.The2ndChumming3e?.cyberwareId || (item?.type === 'melee' && (item.system?.category === 'CYB' || CYBER_MELEE.includes(item.name)));
  },

  ATTR_CODES, KNOWLEDGE_PREFIXES,

  /** The importer wraps notes in one `<p>`; take that wrapper off again. Anything richer is kept as written. */
  unwrap(html) {
    const s = str(html).trim();
    const m = /^<p>([\s\S]*)<\/p>$/.exec(s);
    return m && !m[1].includes('</p>') ? m[1] : s;
  },

  /** `Name ×3` → `{ name: 'Name', qty: 3 }` — the importer appends ` ×N` for a quantity above 1. */
  splitQuantity(name) {
    const m = /^(.*?)\s×(\d+)$/.exec(str(name));
    return m ? { name: m[1], qty: Math.max(1, int(m[2], 1)) } : { name: str(name), qty: 1 };
  },

  /** Metatype as the generator spells a race: `troll` → `Troll`. */
  raceName(metatype) {
    const s = str(metatype).trim() || 'human';
    return s.replace(/\b\w/g, c => c.toUpperCase());
  },

  /** The racial modifiers for a metatype (SR3 p.56), or the human row when it is not in the table. */
  racialMods(metatype, table) {
    const t = table ?? globalThis.game?.sr3e?.SR3E?.racialModifiers ?? RACIAL_FALLBACK;
    return t[str(metatype).trim().toLowerCase()] ?? t.human ?? RACIAL_FALLBACK.human;
  },

  /**
   * Attributes. Our `base` is the FINISHED rating (allocation plus race); Nullsheen wants the allocation and the
   * racial part separately, and the importer adds them back. So `attributes` = base − modifier.
   */
  attributes(system, table) {
    const mods = NullsheenExport.racialMods(system?.metatype, table);
    const attrs = system?.attributes ?? {};
    const allocation = {}, raceBonuses = {};
    for (const [k, label] of Object.entries(ATTR_NAMES)) {
      const m = num(mods[k]);
      allocation[label] = num(attrs[k]?.base, 3) - m;
      raceBonuses[label] = m;
    }
    allocation.Essence = num(attrs.essence?.value, 6);
    allocation.Magic = num(attrs.magic?.base, 0);
    return { attributes: allocation, raceBonuses };
  },

  /**
   * Karma and nuyen. Good Karma comes across as earned-with-nothing-spent, so the importer's own sum returns it. The ledger's Total Karma and
   * Nuyen lines are the generator's `log` (`NullsheenLog.fromLedger`); the purse is split so the generator's own sum (`cash`) matches them.
   */
  money(system, { now } = {}) {
    const total = Math.max(0, int(system?.totalKarma));
    const { log, money } = NullsheenLog.fromLedger(system?.ledger, { totalKarma: total, nuyen: Math.max(0, int(system?.nuyen)), now });
    return {
      ...money,
      purseIsNet: true,   // `chargenCash` here is what is in the purse NOW — the importer must not take the gear off it (NullsheenChargen.purse)
      karma: int(system?.karma), karmaSpent: 0,
      karmaPool: Math.max(0, int(system?.karmaPool, 1)), karmaPoolBurned: 0,
      purchasedPowerPoints: Math.max(0, int(system?.powerPointsBought)),
      log,
    };
  },

  /**
   * The magic block (`NullsheenMagic.toNullsheen`): `magical` for every awakened type but the adept, `adept` for the adept, the
   * generator's `magicalChoice` for the type, the tradition (or aspected type) as an object, and the totem.
   */
  magic(system) { return NullsheenMagic.toNullsheen(system); },

  /** A skill item → the generator's `{ name, rating, attribute, specialization, type, cost }`. */
  skill(item) {
    const s = item?.system ?? {};
    const skillType = str(s.skillType) || 'active';
    let name = str(item?.name || s.skillName);
    if (skillType === 'knowledge' && !/^[A-Z]{2}:/.test(name) && KNOWLEDGE_PREFIXES[s.category]) {
      name = `${KNOWLEDGE_PREFIXES[s.category]}:${name}`;
    }
    return {
      name,
      cost: 0,
      rating: int(s.rating),
      attribute: skillType === 'language' ? 'INT' : (ATTR_CODES[s.linkedAttribute] ?? ''),
      specialization: str(s.specialisation),
      type: skillType === 'language' ? 'Language' : skillType === 'knowledge' ? 'Knowledge' : 'Active',
    };
  },

  /**
   * A firearm's mods, as the generator's `weaponMods`. The importer writes them into the notes as
   * `<strong>Mods:</strong> Label (¥1,000), Label` and turns a `gas-vent-N` id into the recoil bonus, so this reads
   * both back: the labels and costs from the note, the vent from `recoilMod` when the note does not name it.
   */
  weaponMods(system) {
    const mods = [];
    const m = /<strong>Mods:<\/strong>\s*([^<]*)/.exec(str(system?.notes));
    for (const part of m ? m[1].split(/,\s+/) : []) {
      const c = /^(.*?)\s*\(¥([\d,]+)\)\s*$/.exec(part.trim());
      const label = (c ? c[1] : part).trim();
      if (!label) continue;
      const vent = /^gas vent\s+(\d+)$/i.exec(label);
      mods.push({ id: vent ? `gas-vent-${vent[1]}` : label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        label, cost: c ? int(c[2].replace(/,/g, '')) : 0 });
    }
    const n = int(system?.recoilMod);
    if (n > 0 && !mods.some(x => /^gas-vent-\d+$/.test(x.id))) mods.push({ id: `gas-vent-${n}`, label: `Gas Vent ${n}`, cost: 0 });
    return mods;
  },

  /** One gear-array row for a Foundry item, or null when Nullsheen has no home for the item's type. */
  gearRow(item) {
    const s = item?.system ?? {};
    const common = () => ({
      Availability: str(s.availability), Cost: String(int(s.cost)),
      'Street Index': str(s.streetIndex), BookPage: str(s.bookPage),
    });
    switch (item?.type) {
      case 'firearm':
        return { Name: item.name, Concealability: str(s.concealability), Ammunition: str(s.ammunition), Mode: str(s.mode),
          Damage: str(s.damage), Weight: txt(s.weight), ...common(), Accessories: str(s.accessories),
          weaponMods: NullsheenExport.weaponMods(s), Type: 'Firearms', Amount: 1 };
      case 'armor':
        return { Name: item.name, Concealability: str(s.concealability), Ballistic: String(Number(s.ballistic) || 0),   // .75 stays .75: the outfit pieces (CC p.46)
          Impact: String(Number(s.impact) || 0), Weight: txt(s.weight), ...common(), Type: 'Clothing and Armor', Amount: 1 };
      case 'projectile':
        return { Name: item.name, Concealability: str(s.concealability), Damage: str(s.damage), Weight: txt(s.weight),
          ...common(), Type: 'Bow and crossbow', Amount: 1 };
      case 'thrown': {
        const { name } = NullsheenExport.splitQuantity(item.name);
        const qty = Math.max(1, int(s.quantity, 1));
        return { Name: name, Concealability: str(s.concealability), Damage: str(s.damage), Weight: txt(s.weight),
          ...common(), Type: 'Grenades', Amount: qty };
      }
      case 'drug': {
        const { name, qty } = NullsheenExport.splitQuantity(item.name);
        return { Name: name, Addiction: str(s.addiction), Tolerance: str(s.tolerance), Edge: str(s.effect),
          ...common(), Notes: NullsheenExport.unwrap(s.notes), Type: 'Drugs', Amount: qty };
      }
      case 'ammunition': return NullsheenExport.ammoRow(item);
      case 'gear': {
        const { name } = NullsheenExport.splitQuantity(item.name);
        const qty = Math.max(1, int(s.quantity, 1));
        const rating = int(s.rating);
        return { Name: name, Rating: rating > 0 ? String(rating) : '-', Weight: txt(s.weight),
          ...common(), Type: 'Misc', Amount: qty };
      }
      default: return null;
    }
  },

  /**
   * Ammunition. A clip counted in reloads is `Amount` reloads of its named size; a bolt or arrow is a bow-and-crossbow
   * row whose name carries the count; anything else is exported as one row.
   */
  ammoRow(item) {
    const s = item?.system ?? {};
    const base = { Availability: str(s.availability), Cost: String(num(s.cost)), 'Street Index': str(s.streetIndex), BookPage: str(s.bookPage) };
    if (s.countedIn === 'reloads') {
      const reloads = Math.max(1, int(s.reloads, 1));
      return { Name: item.name, Concealability: str(s.concealability), Damage: str(s.damage) || '-',
        Weight: txt(s.weight), ...base, Type: 'Ammunition', Amount: reloads };
    }
    if (s.loadMechanism === 'bolt' || s.loadMechanism === 'arrow') {
      const rounds = Math.max(1, int(s.rounds, 1));
      const lead = /^(\d+)\s/.exec(str(item.name));
      const amount = lead ? Math.max(1, Math.round(rounds / Math.max(1, int(lead[1])))) : rounds;
      return { Name: item.name, Damage: '(ammo)', Weight: txt(Math.round(num(s.weight) * (lead ? Math.max(1, int(lead[1])) : 1) * 1000) / 1000), ...base, Type: 'Bow and crossbow', Amount: amount };
    }
    return { Name: item.name, Concealability: str(s.concealability), Damage: str(s.damage) || '-', Weight: txt(s.weight),
      ...base, Type: 'Ammunition', Amount: 1 };
  },

  /** A melee weapon → a `weapons`-array row (the importer reads `Reach` there). */
  meleeRow(item) {
    const s = item?.system ?? {};
    return { Name: item.name, Type: 'melee', Category: str(s.category), Concealability: str(s.concealability),
      Reach: int(s.reach), Damage: str(s.damage), Weight: txt(s.weight), Availability: str(s.availability),
      // The generator prices the implant and leaves its weapon row at 0; both would count twice in the money check.
      Cost: String(NullsheenExport.isImplantWeapon(item) ? 0 : int(s.cost)), 'Street Index': str(s.streetIndex), BookPage: str(s.bookPage) };
  },

  /** Cyberware: graded Essence and cost, exactly as the generator writes them (the importer records the base). */
  cyberwareRow(item) {
    const s = item?.system ?? {};
    const grade = str(s.grade).trim();
    return {
      Name: item.name, BookPage: str(s.bookPage), Availability: str(s.availability),
      EssCost: num(s.essenceCost), Cost: int(s.cost), Mods: str(s.mods), LegalCode: str(s.legalCode),
      Capacity: num(s.capacity) > 0 ? txt(s.capacity) : '', Category: str(s.cyberwareCategory),
      StreetIndex: txt(s.streetIndex), Notes: NullsheenExport.unwrap(s.description),
      Grade: grade && grade !== 'Standard' ? grade.toLowerCase() : '',
    };
  },

  biowareRow(item) {
    const s = item?.system ?? {};
    return {
      Name: item.name, BioIndex: num(s.bioIndex), Grade: str(s.grade) || 'Standard', Cost: int(s.cost),
      Availability: str(s.availability), StreetIndex: txt(s.streetIndex), Mods: str(s.mods),
      Category: str(s.biowareCategory), BookPage: str(s.bookPage),
    };
  },

  spellRow(item) {
    const s = item?.system ?? {};
    const row = {
      Name: item.name, BookPage: str(s.bookPage),
      Class: SPELL_CLASS_CODES[s.category] ?? str(s.category),
      Type: SPELL_TYPE_CODES[s.type] ?? str(s.type),
      Duration: SPELL_DURATION_CODES[s.duration] ?? str(s.duration),
      Range: str(s.range), Target: str(s.target), Drain: str(s.drain), Notes: NullsheenExport.unwrap(s.description),
    };
    if (s.force != null && int(s.force) >= 1) row.Rating = int(s.force);
    return row;
  },

  powerRow(item) {
    const s = item?.system ?? {};
    return {
      Name: item.name, Cost: num(s.powerCost, 0.5), HasLevels: !!s.hasLevels, Rating: int(s.level, 1),
      Mods: str(s.mods), BookPage: str(s.bookPage), Notes: NullsheenExport.unwrap(s.description),
    };
  },

  contactRow(item) {
    const s = item?.system ?? {};
    return { Name: item.name, Type: 'free', Archtype: str(s.archetype), Level: int(s.level, 1), GeneralInfo: NullsheenExport.unwrap(s.notes) };
  },

  /** An Edge or Flaw item → `{ kind, entry }`. Points are signed; a catalogue key is the id, a custom one has none. */
  edgeFlawRow(item) {
    const s = item?.system ?? {};
    const points = int(s.points);
    const key = str(s.key);
    const entry = { id: ALIAS_OUT[key] ?? key, name: item.name, cost: points };
    const target = str(s.target).trim();
    if (target) entry.target = target;
    if (!key) { const d = NullsheenExport.unwrap(s.description); if (d && d !== 'Imported from Nullsheen.') entry.description = d; }
    return { kind: points < 0 ? 'flaw' : 'edge', entry };
  },

  /**
   * A vehicle or drone actor → the generator's vehicle row, the inverse of the importer's `_vehicleActorData`: the slash pairs
   * (`Handling` = handling/off-road, `Speed/Accel`, `Body/Armor`, `Sig/Autonav`, `Pilot/Sensor`, `Cargo/Load`), Seating (a bike's ends in
   * `m`), cost, Street Index, Availability, Book.Page, Notes, and the `Category` that names the type (a drone has none).
   */
  vehicleRow(actor) {
    const s = actor?.system ?? {};
    const a = s.attributes ?? {};
    const v = k => int(a[k]?.base ?? a[k]?.value);
    const type = str(s.vehicleType) || 'car';
    const seats = Math.max(0, int(s.seating));
    const row = {
      name: str(actor?.name),
      ...(type === 'drone' ? {} : { Category: NullsheenVehicles.categoryOf(type) }),
      Handling: `${v('handling')}/${v('handlingOffRoad')}`,
      'Speed/Accel': `${v('speed')}/${v('accel')}`, 'Body/Armor': `${v('body')}/${v('armor')}`,
      'Sig/Autonav': `${v('sig')}/${v('autonav')}`, 'Pilot/Sensor': `${v('pilot')}/${v('sensor')}`,
      'Cargo/Load': `${v('cargo')}/${v('load')}`,
      Seating: seats ? `${seats}${VehicleTypes.norm(type) === 'motorcycle' ? 'm' : ''}` : '-',
      $Cost: String(int(s.cost)), Availability: str(s.availability), 'Street Index': txt(s.streetIndex), 'Book.Page': str(s.bookPage),
    };
    const notes = NullsheenExport.unwrap(s.notes);
    if (notes) row.Notes = notes;
    return row;
  },

  /** `Troll Hunter` → `Troll_Hunter.json`; characters the file system refuses are replaced. */
  fileName(name) {
    const base = str(name).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').replace(/\s+/g, ' ').trim().replace(/^\.+/, '');
    return `${base || 'character'}.json`;
  },

  /**
   * The whole export. Returns `{ json, skipped }`: `json` is the Nullsheen object; `skipped` lists items of a type
   * Nullsheen has no home for (`[{ name, type }]`), so the sheet can say so.
   */
  build(actor, { table, vehicles = [], now } = {}) {
    const system = actor?.system ?? {};
    const items = [...(actor?.items?.contents ?? actor?.items ?? [])];
    const { attributes, raceBonuses } = NullsheenExport.attributes(system, table);
    const out = {
      edition: 'SR3',
      name: '',
      street_name: str(actor?.name),
      age: str(system.age),
      race: NullsheenExport.raceName(system.metatype),
      description: NullsheenExport.unwrap(system.biography),
      notes: NullsheenExport.unwrap(system.notes),
      attributes, raceBonuses,
      ...NullsheenExport.money(system, { now }),
      ...NullsheenExport.magic(system),
      skills: [], gear: [], weapons: [], cyberware: [], bioware: [], spells: [], powers: [],
      contacts: [], edges: [], flaws: [], vehicles: [], drones: [],
    };
    const skipped = [];
    // Linked vehicles and drones (the sheet passes `NullsheenVehicles.linked(game.actors, actor)`). Their own gear, mods, damage and
    // electronic-warfare state have no home in the generator's vehicle row, so each is listed.
    for (const veh of vehicles) {
      (veh?.system?.vehicleType === 'drone' ? out.drones : out.vehicles).push(NullsheenExport.vehicleRow(veh));
      for (const it of [...(veh?.items?.contents ?? veh?.items ?? [])]) skipped.push({ name: `${veh.name}: ${it.name}`, type: it.type });
    }
    for (const it of items) {
      switch (it.type) {
        case 'skill': out.skills.push(NullsheenExport.skill(it)); break;
        case 'melee': out.weapons.push(NullsheenExport.meleeRow(it)); break;
        case 'cyberware': out.cyberware.push(NullsheenExport.cyberwareRow(it)); break;
        case 'bioware': out.bioware.push(NullsheenExport.biowareRow(it)); break;
        case 'spell': out.spells.push(NullsheenExport.spellRow(it)); break;
        case 'adeptpower': out.powers.push(NullsheenExport.powerRow(it)); break;
        case 'contact': out.contacts.push(NullsheenExport.contactRow(it)); break;
        case 'edgeflaw': { const { kind, entry } = NullsheenExport.edgeFlawRow(it); out[kind === 'edge' ? 'edges' : 'flaws'].push(entry); break; }
        default: {
          const row = NullsheenExport.gearRow(it);
          if (row) out.gear.push(row); else skipped.push({ name: it.name, type: it.type });
        }
      }
    }
    return { json: out, skipped };
  },
};
