/**
 * Which picture an item shows · asked for 2026-09-26: *"I just want to get away from the foundry extra
 * white icons."*
 *
 * - **Firearms** get a silhouette per weapon class (`FIREARM_ICON_OF`, TODO 181); an unknown category keeps the
 *   painted firearms texture. **Ammunition bullets** are tinted by ammunition type (`AMMO_TYPE_COLOR`, TODO 178).
 * - **Armour** gets a garment by name (jacket, vest, coat, suit, helmet, shield … accessories a module).
 * - **Gear, ammunition and medical** get a drawn icon (`styles/icons/`, drawn by
 *   `tools/build-item-icons.mjs`) by category, and ammunition by what it is: loose rounds or a
 *   magazine, for the class of gun it is stated for (SR3 p.279).
 * - **Matrix** programs and cyberdecks, and IC, host and agent actors, get a Matrix icon
 *   (`styles/icons/matrix/<scheme>/`, `tools/build-matrix-icons.mjs`) by name or IC type. Each icon comes
 *   in two schemes, **hostile** (red, octagonal) and **friendly** (cyan, rounded), so a GM marks a
 *   system by picking the file. IC and hosts start hostile; programs, decks and agents friendly.
 * - **Cyberware and bioware** get the implant they are (`implant-icons.mjs`, TODO 185): an eye, an arm, a
 *   datajack… or a muscle, a heart, a liver.
 * - **Drugs** by what they are and how they are taken (`drug-icons.mjs`, TODO 180).
 * - **Spells** a mystic circle: colour by category, glyph by sub-kind, ring by Mana/Physical (`spell-icons.mjs`, TODO 186).
 * - **Drones** an icon by how they move; a vehicle a class-and-seats badge on its sheet (`vehicle-icons.mjs`, TODO 183).
 * - **Every other type** gets its painted texture (`TYPE_ART`) instead of a Foundry core icon.
 *
 * Used by `tools/apply-item-icons.mjs` (the packs), the pack generators, and `sr3e.js` (the type
 * defaults, and the ammunition icon following `gunClass` once a gun states it).
 *
 * ⚠ **Only a stock picture is ever replaced** (`isStockImage`): one a GM or player chose is theirs.
 */
import { AmmoStock } from './ammo-stock.mjs';
import { ModRatings } from './mod-ratings.mjs';
import { VehicleMounts } from './vehicle-mounts.mjs';
import { ImplantIcons } from './implant-icons.mjs';
import { FirearmIcons, FIREARM_ICON_OF } from './firearm-icons.mjs';
import { DrugIcons } from './drug-icons.mjs';
import { SpellIcons } from './spell-icons.mjs';
import { VehicleIcons } from './vehicle-icons.mjs';

const SYS = 'systems/The2ndChumming3e/styles';
export const ICON_DIR = `${SYS}/icons`;
const tex = name => `${SYS}/textures/${name}.webp`;
const icon = name => `${ICON_DIR}/${name}.svg`;

/** The painted picture of each type that has one. Gear, ammunition and medical are drawn instead. */
export const TYPE_ART = {
  firearm: tex('firearmsdefault'), melee: tex('melee-default'), projectile: tex('projectile-weapons-default'),
  thrown: tex('thrown-weapons-default'), armor: tex('armour-default'), drug: tex('drugs-default'),
  skill: tex('skills-default'), spell: tex('spells-default'), cyberware: tex('cyberware-default'),
  bioware: tex('bioware-default'), adeptpower: tex('adept-default'), vehiclemod: tex('vehicles-default'),
  vehicleweapon: tex('vehicle-weapons-default'),
};
/** Retired defaults: stock, so they may be replaced. */
const OLD_ART = ['medical-default', 'programs-default', 'cyberdeck-default', 'agent-default', 'data-host-default'].map(tex);

/* ── Matrix ─────────────────────────────────────────────────────────────────────────────────── */

export const MATRIX_DIR = `${ICON_DIR}/matrix`;
export const MATRIX_SCHEMES = ['hostile', 'friendly'];
/** Every Matrix icon `tools/build-matrix-icons.mjs` draws (the test holds the two lists together). */
export const MATRIX_ICONS = new Set([
  'persona-decker', 'persona-security-decker', 'persona-agent', 'cyberdeck', 'paydata',
  'host', 'grid', 'node-san', 'node-spu', 'node-datastore', 'node-slave', 'node-cpu', 'node-io',
  'ic-aris', 'ic-authenticator', 'ic-looper', 'ic-mr-medkit', 'ic-scrambler', 'ic-blaster', 'ic-crippler',
  'ic-dataworm', 'ic-gemini', 'ic-hydra', 'ic-sparky', 'ic-tar-baby', 'ic-tracker', 'ic-killer', 'ic-ripper',
  'ic-alert', 'ic-barrier', 'ic-databomb', 'ic-encryption', 'ic-system-sweep',
  'program', 'program-analyze', 'program-armor', 'program-attack', 'program-baby-monitor',
  'program-biofeedback-filtering', 'program-browse', 'program-decrypt', 'program-encrypt', 'program-evasion',
  'program-exploit', 'program-jackpot', 'program-jamboree', 'program-kill-switch', 'program-lock-on',
  'program-medic', 'program-mirrors', 'program-read-write', 'program-redirect', 'program-saboteur',
  'program-shield', 'program-signal-booster', 'program-sleaze', 'program-slow', 'program-smoke-screen',
  'program-snoop', 'program-suppression', 'program-passcode', 'program-dewormer', 'program-nexus', 'program-shadownet',
]);
/** Orthodox SR3 utilities (pp.220-222) with no icon of their own → the MDF utility that does the same job. */
const PROGRAM_ALIASES = {
  'black-hammer': 'attack', killjoy: 'attack', cloak: 'sleaze', deception: 'sleaze', spoof: 'sleaze',
  relocate: 'redirect', track: 'lock-on', scanner: 'analyze', commlink: 'signal-booster',
};
export const matrixIcon = (name, scheme) => `${MATRIX_DIR}/${scheme}/${name}.svg`;
/** "Alert (Passive)", "Attack (Deadly)" → "alert", "attack". */
const slug = s => String(s ?? '').replace(/\(.*?\)/g, '').toLowerCase().normalize('NFKD')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function programIcon(name) {
  const s = slug(name);
  const key = `program-${PROGRAM_ALIASES[s] ?? s}`;
  return MATRIX_ICONS.has(key) ? key : 'program';
}

/**
 * The Matrix icon for an IC, host or agent ACTOR, else null. IC by its name first (the passive IC
 * carry another type — "Alert (Passive)" is a Scrambler), then its `icType`.
 * @param {{type: string, name?: string, system?: object}} actor
 */
export function actorIcon(actor) {
  const { type, name = '', system: sys = {} } = actor ?? {};
  if (type === 'host') return matrixIcon('host', 'hostile');
  if (type === 'agent') return matrixIcon('persona-agent', 'friendly');
  if (type !== 'ic') return null;
  const key = [slug(name), slug(sys.icType)].map(s => `ic-${s}`).find(k => MATRIX_ICONS.has(k)) ?? 'ic-scrambler';
  return matrixIcon(key, 'hostile');
}

/** The Matrix icon to switch this actor to, or null to leave it (the actor twin of `restockImage`). */
export function restockActorImage(actor) {
  // A drone: its movement icon (TODO 183) — its own stock rule, since its drawn chassis art counts as stock.
  if (actor?.type === 'vehicle') return VehicleIcons.fixActor(actor)?.img ?? null;
  if (!isStockImage(actor?.img)) return null;
  const want = actorIcon(actor);
  return want && want !== actor.img ? want : null;
}

/** The generator's gear categories (`tools/build-default-gear.mjs` CATEGORY_TYPE) → icon. */
export const GEAR_ICONS = {
  'Firearms Accessories': 'gear-scope',
  'Surveillance and Security': 'gear-camera',
  'Stuff With Ratings': 'gear-scanner',
  'SOTA Gear': 'gear-scanner',
  'Chips': 'gear-chip',
  'Credstick': 'gear-credstick',
  'Lifestyle Extras': 'gear-commlink',
  'Miscellaneous Components': 'gear-cable',
  'S+S Vision Enhancers': 'gear-goggles',
  'Explosives': 'gear-explosive',
  'Magical Equipment': 'gear-focus',
  'Ritual Sorcery Materials': 'gear-ritual',
  'Ammunition': 'ammo-mag',   // "Spare Clip" — an empty magazine, filed as gear
};

/** Gun class (`AmmoStock.GUN_CLASSES` keys) → the round it takes. Missing → the generic box or magazine. */
export const ROUND_OF_CLASS = {
  HOPist: 'pistol', LPist: 'pistol', HPist: 'pistol', SMG: 'smg', ShtG: 'shotgun',
  SptR: 'rifle', Snip: 'rifle', AsRf: 'rifle', LMG: 'rifle', MMG: 'rifle', HMG: 'rifle', MinG: 'rifle', ACan: 'rifle',
};

/**
 * A pre-filled clip is named by its size only ("15-Rnd Clip (Gel)") and no shipped one states a class, so
 * its art comes from the size — **only where every gun in the shipped firearm tables that takes that size is
 * one kind** (`tests/item-icons.test.mjs` re-derives this from `packs-src`). The rest stay generic until a
 * gun states its class on load; a guess would sometimes be wrong (a 16-round clip fits light AND heavy pistols).
 * ⚠ Display only. It is NOT `gunClass`, which is a rules field: ammunition with a class loads only into guns
 * of that class (SR3 p.279, TODO 173), and these kinds are far coarser than the classes.
 */
export const CLIP_ROUND_BY_SIZE = { 4: 'pistol', 11: 'pistol', 16: 'pistol', 18: 'pistol', 25: 'pistol', 14: 'rifle', 38: 'rifle', 42: 'rifle', 28: 'smg', 60: 'smg' };
const clipRound = name => CLIP_ROUND_BY_SIZE[/^(\d+)-Rnd Clip/i.exec(String(name ?? ''))?.[1]] ?? null;

/**
 * The colour of a bullet's TIP by ammunition type (TODO 178, 331) — regular keeps the plain drawing.
 * Only bullets are tinted: an arrow, a mini-grenade or a mine is what it is, whatever its type.
 */
export const AMMO_TYPE_COLOR = {
  explosive: '#ff4d4d', exExplosive: '#ff4dd2', gel: '#6ec6ff', apds: '#f2f2f2',
  flechette: '#ffe14d', tracer: '#5dff7a', antiVehicle: '#b58bff', shot: '#b5793d',
  hollowPoint: '#ff9f1a',
};
/** The bullet icons that come in a colour per type. */
export const BULLET_ICONS = [
  'ammo-rounds', 'ammo-rounds-pistol', 'ammo-rounds-smg', 'ammo-rounds-rifle', 'ammo-rounds-shotgun',
  'ammo-mag', 'ammo-mag-pistol', 'ammo-mag-smg', 'ammo-mag-rifle', 'ammo-mag-shotgun',
];
/** The file name of `base` for this ammunition type: `ammo-mag-pistol` → `ammo-mag-pistol-gel`. */
export const ammoVariant = (base, type) => (AMMO_TYPE_COLOR[type] && BULLET_ICONS.includes(base) ? `${base}-${type}` : base);

export { FIREARM_ICON_OF } from './firearm-icons.mjs';

/** Armour by what it is, from its name. First match wins; the "+" accessories are modules. */
const ARMOR_KINDS = [
  [/helmet|hardhat/i, 'armor-helmet'], [/shield/i, 'armor-shield'], [/glove|guards?\b/i, 'armor-gloves'],
  [/goggle|vision|vis\. mag|heads up/i, 'gear-goggles'], [/^\+|chain|melters|liners|olfactory/i, 'armor-accessory'],
  [/dress|gown|shawl|cultural/i, 'armor-dress'], [/slacks|pants/i, 'armor-pants'], [/coat\b/i, 'armor-coat'],
  [/vest/i, 'armor-vest'], [/tux/i, 'armor-jacket'],
  [/\bsuit\b|coverall|jumpsuit|bodysuit|fatigues/i, 'armor-suit'],
  [/shirt|sweater|clothing/i, 'armor-shirt'], [/jacket|\bjack\b|blazer|\bj\./i, 'armor-jacket'],
  [/armou?r|winter/i, 'armor-plate'],
];
const armorIcon = name => ARMOR_KINDS.find(([re]) => re.test(name))?.[1] ?? 'armor-jacket';

/** Melee `category` (CLAUDE.md, *Weapon category codes*) → its icon (TODO 182). */
export const MELEE_ICON_OF = {
  EDG: 'melee-edged', CLB: 'melee-club', POL: 'melee-pole', WHP: 'melee-whip', CYB: 'melee-cyber', UNA: 'melee-unarmed',
};
/** A melee weapon with no known category ("other") is read from its name; first match wins. */
const MELEE_BY_NAME = [
  [/chainsaw/i, 'melee-chainsaw'], [/razor|hand blade|spur|claw|fangs?|horn/i, 'melee-cyber'],
  [/staff|pole|spear|halberd|glaive|naginata/i, 'melee-pole'], [/pipe|bat\b|club|baton|mace|hammer|stick/i, 'melee-club'],
  [/whip|chain|flail|morning star/i, 'melee-whip'], [/glove|knuckle|fist/i, 'melee-unarmed'],
];
const meleeIcon = (name, category) => MELEE_ICON_OF[category] ?? MELEE_BY_NAME.find(([re]) => re.test(name))?.[1] ?? 'melee-edged';

/** Projectile `category` → its icon. Every crossbow is one icon; grenades and knives are thrown. */
export const PROJECTILE_ICON_OF = {
  Bow: 'projectile-bow', LCB: 'projectile-crossbow', MCB: 'projectile-crossbow', HCB: 'projectile-crossbow',
  SL: 'projectile-sling', TK: 'thrown-knife', GR: 'thrown-grenade', Ctrp: 'thrown-caltrops',
};
/** A projectile or thrown weapon the category does not settle (a shuriken is filed under "SH"), by name. */
const THROWN_BY_NAME = [
  [/shuriken/i, 'thrown-shuriken'], [/caltrop/i, 'thrown-caltrops'], [/\bnet\b/i, 'thrown-net'],
  [/grenade|flash-pak|smoke/i, 'thrown-grenade'], [/knife|knives|knifes|dagger/i, 'thrown-knife'],
  [/crossbow/i, 'projectile-crossbow'], [/sling/i, 'projectile-sling'], [/\bbow\b/i, 'projectile-bow'],
];
const thrownIcon = (name, category) => PROJECTILE_ICON_OF[category] ?? THROWN_BY_NAME.find(([re]) => re.test(name))?.[1] ?? null;

/** Vehicle weapon `weaponType` → its icon: a mounted gun, a cannon, a missile, a launcher, a laser or an arm. */
export const VEHICLE_WEAPON_ICON_OF = {
  LMG: 'vehicle-weapon-gun', MMG: 'vehicle-weapon-gun', HMG: 'vehicle-weapon-gun',
  Autocannon: 'vehicle-weapon-cannon', Railgun: 'vehicle-weapon-cannon', Shotgun: 'vehicle-weapon-cannon',
  'Light Naval Gun': 'vehicle-weapon-cannon', 'Medium Naval Gun': 'vehicle-weapon-cannon',
  Missile: 'vehicle-weapon-missile',
  'Lure Launcher': 'vehicle-weapon-launcher', 'Piranha Launcher': 'vehicle-weapon-launcher',
  'Hydrostatic Pulse Bafflers': 'vehicle-weapon-launcher', Ship: 'vehicle-weapon-launcher',
  LASER: 'vehicle-weapon-laser', 'Mechanical Tentacle': 'vehicle-weapon-arm',
};
const VEHICLE_WEAPON_BY_NAME = [
  [/laser/i, 'vehicle-weapon-laser'], [/missile|rocket|torpedo/i, 'vehicle-weapon-missile'], [/launcher|harpoon/i, 'vehicle-weapon-launcher'],
  [/cannon|railgun|naval|gun\b/i, 'vehicle-weapon-cannon'],
];
const vehicleWeaponIcon = (name, weaponType) => VEHICLE_WEAPON_ICON_OF[weaponType] ?? VEHICLE_WEAPON_BY_NAME.find(([re]) => re.test(name))?.[1] ?? null;

/**
 * Mount badges · TODO 332 (the maintainer, 2026-12-04). A firearm or vehicle weapon LINKED to a mount on its vehicle
 * (`system.mountId`, TODO 234) shows its kind icon with a corner badge and the mount in the caption:
 * `vehicle-weapon-cannon--turret.svg`. Four badges by `VehicleMounts.kindOf(...).kind` — fixed (external/internal
 * hardpoint or firmpoint, R3R p.136), pintle (p.138), ring (p.139), turret (any size, p.140). The mount is DERIVED from the
 * link, never stored: compendium and unlinked weapons keep the plain icon.
 */
export const MOUNT_KINDS = ['fixed', 'pintle', 'ring', 'turret'];
export const mountedVariant = (base, mount) => (MOUNT_KINDS.includes(mount) ? `${base}--${mount}` : base);
/** The mount kind of the weapon's linked mount on its parent actor, else null. */
export function mountKindOf(item) {
  if (item?.type !== 'firearm' && item?.type !== 'vehicleweapon') return null;
  if (!String(item?.system?.mountId ?? '').trim()) return null;
  return VehicleMounts.mountOf(item?.parent?.items ?? [], item)?.kind ?? null;
}
/** The icon names that can carry a badge: every firearm class and vehicle-weapon kind. */
export const mountableIcons = () => [...new Set([...Object.values(FIREARM_ICON_OF), ...Object.values(VEHICLE_WEAPON_ICON_OF),
  ...VEHICLE_WEAPON_BY_NAME.map(([, n]) => n)])];

/** Ammunition that is not a bullet, by what it is. First match wins. */
function specialAmmo(name, sys, gunClass) {
  const mech = String(sys?.loadMechanism ?? '').toLowerCase();
  if (mech === 'arrow') return 'ammo-arrows';
  if (mech === 'bolt') return 'ammo-bolts';
  if (mech === 'm' || gunClass === 'GrLn') return 'ammo-minigrenade';
  if (mech === 'belt' || /\bbelt\b/i.test(name)) return 'ammo-belt';
  if (gunClass === 'Tasr' || /\bdarts?\b/i.test(name)) return 'ammo-dart';
  if (gunClass === 'MisLn' || /\b(rocket|missile)s?\b/i.test(name)) return 'ammo-rocket';
  if (/\bmortar\b/i.test(name)) return 'ammo-mortar';
  if (/\bmines?\b/i.test(name)) return 'ammo-mine';
  return null;
}

/**
 * The drawn icon for a gear, ammunition or medical item, else null (the type has none).
 * @param {{type: string, name?: string, system?: object}} item
 */
export function itemIcon(item) {
  const { type, name = '', system: sys = {} } = item ?? {};
  if (type === 'gear') return icon(GEAR_ICONS[sys.category] ?? 'gear-case');
  // An armour OPTION is named without its old leading "+" and ends in "(Armor)" now (TODO 266) — the "+" was how the rules above knew it,
  // and the tag's own word "Armor" would read as armour plate. So it is judged by its plain name, with the "+" put back.
  if (type === 'armor') return icon(armorIcon(sys.modFor === 'armor' ? `+${ModRatings.baseName(name)}` : name));
  if (type === 'medical') {
    if (/\bpatch\b/i.test(name)) return icon('medical-patch');
    if (/\b(hospital|clinic|docwagon)\b/i.test(name)) return icon('medical-clinic');
    return icon('medical-medkit');
  }
  if (type === 'program') return matrixIcon(programIcon(name), 'friendly');
  if (type === 'cyberdeck') return matrixIcon('cyberdeck', 'friendly');
  if (type === 'ammunition') {
    const gunClass = AmmoStock.gunClass(sys.gunClass);
    const special = specialAmmo(name, sys, gunClass);
    if (special) return icon(special);
    const form = AmmoStock.unit(sys) === 'reloads' ? 'mag' : 'rounds';
    const round = ROUND_OF_CLASS[gunClass] ?? (form === 'mag' ? clipRound(name) : null);
    return icon(ammoVariant(round ? `ammo-${form}-${round}` : `ammo-${form}`, sys.ammoType));
  }
  if (type === 'firearm') { const kind = FirearmIcons.iconOf(item); return kind ? icon(mountedVariant(kind, mountKindOf(item))) : null; }
  if (type === 'melee') return icon(meleeIcon(name, sys.category));
  if (type === 'projectile' || type === 'thrown') { const kind = thrownIcon(name, sys.category); return kind ? icon(kind) : null; }
  if (type === 'cyberware' || type === 'bioware') return icon(ImplantIcons.iconOf(item));
  if (type === 'drug') return icon(DrugIcons.iconOf(item));
  if (type === 'spell') return icon(SpellIcons.iconOf(item));
  if (type === 'vehicleweapon') { const kind = vehicleWeaponIcon(name, sys.weaponType); return kind ? icon(mountedVariant(kind, mountKindOf(item))) : null; }
  return null;
}

/** The picture an item of this type should show when it has no picture of its own. */
export const defaultImage = item => itemIcon(item) ?? TYPE_ART[item?.type] ?? null;

/**
 * Is this picture one the system put there — blank, a Foundry core icon, a type texture or one of
 * the drawn gear icons — and so free to replace? Anything else was chosen by someone.
 */
export function isStockImage(img) {
  const s = String(img ?? '').trim();
  if (!s) return true;
  if (s.startsWith('icons/svg/')) return true;
  // ⚠ A Matrix icon is never stock: which glyph and which scheme (hostile / friendly) is the GM's call,
  // and a re-run of the pack tool must not flip a marked system back.
  if (s.startsWith(`${MATRIX_DIR}/`)) return false;
  if (s.startsWith(`${ICON_DIR}/`)) return true;
  return Object.values(TYPE_ART).includes(s) || OLD_ART.includes(s);
}

/**
 * The picture to switch this item to, or null to leave it: a stock picture that is not (or no longer)
 * the one its type, category and gun class call for. Ammunition that a gun states a class for
 * (`reload` stamps `gunClass`) moves from the generic box or magazine to that round's icon this way.
 */
export function restockImage(item) {
  if (!item?.type || !isStockImage(item.img)) return null;
  const want = defaultImage(item);
  return want && want !== item.img ? want : null;
}

/**
 * The picture changes a vehicle's weapons need after a mount link changed (TODO 332): `[{ _id, img }]` for each firearm or
 * vehicle weapon whose STOCK picture is not the one its mount calls for. A chosen picture is never touched (`restockImage`).
 * Items must carry `parent` (embedded documents do) so the mount resolves.
 */
export function mountIconUpdates(items) {
  const out = [];
  for (const item of items ?? []) {
    if (item?.type !== 'firearm' && item?.type !== 'vehicleweapon') continue;
    const img = restockImage(item);
    if (img) out.push({ _id: item.id ?? item._id, img });
  }
  return out;
}

/** Every icon file `itemIcon` can name, for the test that they are all drawn. */
/** A summoned spirit's picture by `spiritCategory` (`SPIRIT_TYPES` in SR3ESpiritSummoning); anything else gets the plain spirit. */
export const SPIRIT_ICON_OF = { elemental: 'spirit-elemental', nature: 'spirit-nature', element: 'spirit-element', insect: 'spirit-insect', blood: 'spirit-blood' };
export const SPIRIT_FALLBACK = 'spirit';
/** Spirit types (the `SPIRIT_TYPES` key, dashes) with a drawn portrait in `styles/spirits/<slug>.webp`; tests/spirit-art.test.mjs keeps it equal to the folder. */
export const SPIRIT_PICTURES = new Set([
  'air-elemental',
  'city-spirit',
  'desert-spirit',
  'earth-elemental',
  'field-spirit',
  'fire-elemental',
  'forest-spirit',
  'hearth-spirit',
  'lake-spirit',
  'mist-spirit',
  'mountain-spirit',
  'prairie-spirit',
  'river-spirit',
  'sea-spirit',
  'storm-spirit',
  'swamp-spirit',
  'water-elemental',
  'wind-spirit',
]);
export const SPIRIT_PICTURE_DIR = `${SYS}/spirits`;
export const spiritSlug = typeKey => String(typeKey ?? '').replace(/_/g, '-');
/** The neon SVG for a category — what a spirit with no portrait gets, and what the migration recognises as ours. */
export const spiritCategoryIcon = category => icon(SPIRIT_ICON_OF[category] ?? SPIRIT_FALLBACK);
/** A summoned spirit's picture: its type's portrait when drawn, else the category's neon icon. */
export const spiritIcon = (category, typeKey) => {
  const s = spiritSlug(typeKey);
  return SPIRIT_PICTURES.has(s) ? `${SPIRIT_PICTURE_DIR}/${s}.webp` : spiritCategoryIcon(category);
};

export function allIconNames() {
  const names = new Set(['gear-case', 'medical-patch', 'medical-clinic', 'medical-medkit', 'ammo-arrows', 'ammo-bolts',
    'ammo-minigrenade', 'ammo-belt', 'ammo-dart', 'ammo-rocket', 'ammo-mortar', 'ammo-mine', 'ammo-mag', 'ammo-rounds', 'gear-goggles',
    ...ARMOR_KINDS.map(([, n]) => n), 'armor-jacket',
    ...Object.values(GEAR_ICONS), ...Object.values(SPIRIT_ICON_OF), SPIRIT_FALLBACK]);
  for (const r of new Set([...Object.values(ROUND_OF_CLASS), ...Object.values(CLIP_ROUND_BY_SIZE)])) { names.add(`ammo-mag-${r}`); names.add(`ammo-rounds-${r}`); }
  for (const n of Object.values(FIREARM_ICON_OF)) names.add(n);
  for (const n of [...Object.values(MELEE_ICON_OF), ...MELEE_BY_NAME.map(([, n]) => n), 'melee-edged',
    ...Object.values(PROJECTILE_ICON_OF), ...THROWN_BY_NAME.map(([, n]) => n),
    ...Object.values(VEHICLE_WEAPON_ICON_OF), ...VEHICLE_WEAPON_BY_NAME.map(([, n]) => n)]) names.add(n);
  for (const base of BULLET_ICONS) for (const type of Object.keys(AMMO_TYPE_COLOR)) names.add(ammoVariant(base, type));
  for (const base of mountableIcons()) for (const m of MOUNT_KINDS) names.add(mountedVariant(base, m));
  for (const n of [...ImplantIcons.allNames(), ...DrugIcons.allNames(), ...SpellIcons.allNames(), ...VehicleIcons.allNames()]) names.add(n);
  return [...names];
}
