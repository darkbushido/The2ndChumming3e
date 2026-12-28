/**
 * The vehicle types — one list for every reader. **Pure — no Foundry.**
 *
 * The compendium's vehicles carry eleven types (motorcycle, helicopter, fixedwing, military …); the vehicle sheet offered nine of its own
 * (bike, aircraft …) until 2026-12-22. A select with no option for the stored value shows its first one, and the sheet submits on every
 * change, so any edit on a book motorcycle or helicopter saved it as a CAR; and the driving-skill table had no row for them.
 * ⚠ A select built from this list must use `options(current)`, which always includes the stored value.
 */
const str = v => String(v ?? '').trim();

/** `[type, label]`: the pack's types first, then the ones only the sheet, the designer and the Nullsheen importer use. */
export const TYPES = Object.freeze([
  ['car', 'Car'], ['motorcycle', 'Motorcycle'], ['truck', 'Truck'], ['van', 'Van'], ['military', 'Military'], ['drone', 'Drone'],
  ['boat', 'Boat'], ['ship', 'Ship'], ['submarine', 'Submarine'], ['hovercraft', 'Hovercraft'], ['helicopter', 'Helicopter'],
  ['fixedwing', 'Fixed-wing'], ['airship', 'Airship'], ['aircraft', 'Aircraft (other)'], ['other', 'Other'],
]);

/** Older names for the same type. */
export const ALIASES = Object.freeze({ bike: 'motorcycle' });

/** The Vehicle Skills that drive each type, matched as whole words against a skill's name (SR3 pp.88-89: Car is any motor vehicle with four or more wheels). */
const SKILLS = Object.freeze({
  car:        ['car', 'automobile'],
  van:        ['car', 'automobile', 'van'],
  motorcycle: ['motorcycle', 'bike', 'cycle'],
  truck:      ['truck', 'car'],
  military:   ['truck', 'car', 'tracks', 'walker', 'lav', 'vector thrust', 'vectored thrust'],
  drone:      ['rpv', 'remotely piloted', 'drone'],
  boat:       ['boat', 'motorboat', 'sailboat', 'watercraft'],
  ship:       ['ship', 'watercraft'],
  submarine:  ['submarine', 'watercraft'],
  hovercraft: ['hovercraft'],
  helicopter: ['rotor', 'rotorcraft', 'helicopter', 'vector thrust', 'vectored thrust'],
  fixedwing:  ['fixed-wing', 'fixed wing', 'winged', 'semiballistic', 'vector thrust', 'vectored thrust'],
  airship:    ['lta', 'airship', 'lighter-than-air'],
  aircraft:   ['aircraft', 'rotorcraft', 'fixed-wing', 'fixed wing', 'vector thrust', 'vectored thrust'],
  other:      [],
});

/** The books a page field names, without the page numbers: a corrected page is still the same entry ("r3.188" → "r3"). */
const books = page => str(page).replace(/\.\d+/g, '');

export const VehicleTypes = {
  /** The current name for a stored type; blank is a car (the data model's default). */
  norm(type) { const t = str(type).toLowerCase(); return ALIASES[t] ?? (t || 'car'); },

  /** `[value, label, selected]` for a select. A type not on the list is kept as its own option, never swapped for the first. */
  options(current) {
    const now = VehicleTypes.norm(current);
    const rows = TYPES.some(([v]) => v === now) ? TYPES : [...TYPES, [now, now[0].toUpperCase() + now.slice(1)]];
    return rows.map(([v, l]) => [v, l, v === now]);
  },

  /**
   * The type to put back on a vehicle the sheet wrongly saved as a car, or '' (the 0.10.0 migration; the maintainer, 2026-12-22).
   * `entries` = `[{ uuid, name, bookPage, type }]` from the vehicle packs. Its own entry (`compendiumSource`) decides when there is one.
   * ⚠ Most copies have none: the vehicle packs' hand-kept ids give Foundry no uuid (see `legality.mjs`), so the entries of its exact name
   * AND book page decide, if they all agree. A renamed copy without a source cannot be told and stays. Only a 'car' is ever touched.
   */
  restoredType(actor, entries) {
    if (actor?.type !== 'vehicle' || str(actor.system?.vehicleType) !== 'car') return '';
    const source = str(actor._stats?.compendiumSource);
    const page = str(actor.system?.bookPage);
    const own = source ? entries.filter(e => e.uuid === source) : [];
    const from = own.length ? own : page ? entries.filter(e => e.name === actor.name && books(e.bookPage) === books(page)) : [];
    const types = [...new Set(from.map(e => str(e.type)))];
    return types.length === 1 && types[0] !== 'car' ? types[0] : '';
  },

  /** Does the skill named `skillName` drive this type? Whole words only, and never a Build/Repair skill: "Car", not "Card Games" or "Car B/R". */
  drives(type, skillName) {
    const name = str(skillName).toLowerCase();
    if (/\bb\/r\b|build\/repair/.test(name)) return false;
    return (SKILLS[VehicleTypes.norm(type)] ?? []).some(k => new RegExp(`(^|[^a-z])${k}s?($|[^a-z])`).test(name));
  },
};
