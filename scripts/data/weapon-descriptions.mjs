/**
 * What each weapon, projectile, round and vehicle weapon is and does — at the table, and in this system · TODO NNN. Pure.
 *
 * The maintainer, 2026-11-24: descriptions on ALL gear, shipped in 0.9.2. Same shape as `mod-descriptions.mjs` and
 * `spell-descriptions.mjs`: one `<div class="sr3e-weapon-note">` in the item's own description, two parts —
 * **At the table** (a paraphrase of the book, with its printed page) and **In this system** (what the sheet and the
 * dialogs roll or track, and what stays the GM's).
 *
 * Most of the text is BUILT from the item's own fields (damage, modes, ammunition, Reach, smartgun flag …) so it can never
 * disagree with the sheet; `EFFECTS` adds a per-item line where the book says something specific. A type-wide line stands in
 * where one would add nothing (most ammunition, generic guns).
 *
 * ⚠ **Fills only** — a blank description. A GM's own text is never touched (`fixItem`), and only an item the pack table
 * knows (its `bookPage` names a source book) is filled, so a homebrew weapon stays as the GM left it.
 */
import { WEAPON_EFFECTS, AMMO_FAMILIES } from './weapon-effects.mjs';

import { CYBER_MELEE, CYBER_MELEE_NOTE, RANGER_NOTE } from './book-corrections-092.mjs';

export const NOTE_CLASS = 'sr3e-weapon-note';
export const TYPES = Object.freeze(['firearm', 'melee', 'projectile', 'ammunition', 'vehicleweapon']);
const BOOKS = { sr3: 'SR3', cc: 'CC', tss: 'TSS', sta2: 'SotA2063', sota2: 'SotA2063', mm: 'M&M', r3: 'R3R', twl: 'TWL' };

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plain = s => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();

/** "cc.26" → "CC p.26"; "sr3.281,fof.51" → "SR3 p.281". '' when unreadable. */
export function citation(bookPage) {
  const m = /^([a-z0-9&-]+)\.0*(\d+)/i.exec(String(bookPage ?? '').trim());
  return m ? `${BOOKS[m[1].toLowerCase()] ?? m[1].toUpperCase()} p.${m[2]}` : '';
}
const known = sys => /^(sr3|cc|tss|sta2|sota2|mm|r3|twl)\./i.test(String(sys?.bookPage ?? '').trim());

/* ── Firearms ──────────────────────────────────────────────────────────────────────────────────────────────────── */
const MODE = { SS: 'single-shot', SA: 'semi-automatic', BF: 'burst fire', FA: 'full-auto' };
const modesIn = m => [...new Set(String(m ?? '').match(/SS|SA|BF|FA/g) ?? [])];
/** "SA/BF/FA" → "semi-automatic, burst fire, full-auto". */
export function modeWords(mode) {
  const ms = modesIn(mode);
  return ms.length ? ms.map(x => MODE[x]).join(', ') : '';
}

const GUN_KIND = {
  HOPist: 'A hold-out pistol: tiny, easy to hide, low Power.',
  LPist: 'A light pistol: concealable, light Power.',
  MaPist: 'A machine pistol: a light-pistol frame that can fire bursts.',
  HPist: 'A heavy pistol: hard-hitting, harder to hide.',
  SMG: 'A submachine gun: a burst-fire weapon for close quarters.',
  AsRf: 'An assault rifle: the standard burst/full-auto military and corporate long arm.',
  SptR: 'A sporting rifle: a long-range semi-automatic hunting weapon.',
  Snip: 'A sniper rifle: a long-range, high-Power semi-automatic.',
  ShtG: 'A shotgun: shot loads that spread and lose Power with range (choke).',
  LMG: 'A light machine gun: sustained burst and full-auto fire.',
  MMG: 'A medium machine gun: belt-fed sustained fire.',
  HMG: 'A heavy machine gun: belt-fed sustained fire at heavy Power.',
  ACan: 'An assault cannon: a heavy single-shot weapon that does Deadly damage.',
  GrLn: 'A grenade launcher: fires a grenade, which scatters and blasts an area.',
  MisLn: 'A missile launcher: fires a missile that blasts an area.',
  Tasr: 'A taser: a Stun weapon; a hit also stuns the target for a number of Combat Turns.',
  Las: 'A laser weapon: energy damage, no recoil.',
  Flthr: 'A flamethrower: a stream of burning fuel.',
  BG: 'A blowgun: a quiet dart weapon.',
};
const WALK = 'Automated: damage staging, the Rule of Six, and the damage announcement; damage is never applied for you — the GM clicks the wound boxes.';

/** The number from "RC(3)" in the accessories line, else null. */
const rcOf = s => { const m = /\bRC\s*\(?\s*(\d+)/i.exec(String(s ?? '')); return m ? +m[1] : null; };

function firearmText(it) {
  const s = it.system ?? {};
  const kind = GUN_KIND[s.category] ?? 'A firearm.';
  const bits = [`Damage ${s.damage || '—'}`, modeWords(s.mode) && `fires ${modeWords(s.mode)}`, s.ammunition && `holds ${s.ammunition}`,
    s.concealability && s.concealability !== '-' && `Concealability ${s.concealability}`].filter(Boolean);
  const rc = rcOf(s.accessories);
  const flags = [s.smartgun && 'a smartgun system (−2 to the target number once linked)', s.laserSight && 'a laser sight (−1)',
    rc != null && `built-in recoil compensation ${rc}`].filter(Boolean);
  const hands = s.hands === 2 ? 'Two hands.' : s.hands === 1 ? 'One hand.' : '';
  const sys = [`Roll it from the sheet: the fire dialog offers the modes above, and the GM's target-number window adds range, recoil and visibility to the base number${s.skill ? ` (${s.skill})` : ''}.`,
    flags.length ? `It carries ${flags.join(' and ')}.` : '',
    s.isAoE ? 'It is an area attack: the blast scatters first, then everyone in the circle defends.' : '',
    'Rounds are counted from the loaded clip when ammunition tracking is on; the loaded round type applies its own rules.', WALK].filter(Boolean).join(' ');
  return { does: `${kind} ${bits.join('; ')}.${hands ? ` ${hands}` : ''}`.trim(), sys };
}

/* ── Melee ─────────────────────────────────────────────────────────────────────────────────────────────────────── */
const MELEE_KIND = {
  CLB: 'A club: blunt, usually Stun damage.', POL: 'A pole arm or staff: long Reach, so it is harder to get inside.',
  EDG: 'An edged weapon: cuts for Physical damage.', WHP: 'A whip or flail: flexible, with reach and awkward to parry.',
  UNA: 'An unarmed-combat aid worn on the hand.', CYB: 'A cyber-implant weapon: part of the body, cannot be dropped or disarmed.',
  other: 'A melee weapon.',
};
function meleeText(it) {
  const s = it.system ?? {};
  const kind = MELEE_KIND[s.category] ?? 'A melee weapon.';
  const reach = s.reach && s.reach !== '-' ? `Reach ${s.reach}` : '';
  const bits = [`Damage ${s.damage || '—'}`, reach, s.concealability && s.concealability !== '-' && `Concealability ${s.concealability}`].filter(Boolean);
  const stun = /stun/i.test(String(s.damage)) ? ' Stun damage: resisted with Impact armour, and the Stun track fills.' : '';
  const sys = [`Roll it from the sheet: the Melee flow opens the GM's melee window (reach differential, called shot, prone) and the defender answers.${s.skill ? ` Skill: ${s.skill}.` : ''}`,
    'The longer-reach fighter chooses to take −N on their own number or give +N to the opponent; a tie goes to the attacker.',
    WALK].join(' ');
  return { does: `${kind} ${bits.join('; ')}.${stun}`, sys };
}

/* ── Projectiles and thrown weapons ────────────────────────────────────────────────────────────────────────────── */
const PROJ_KIND = {
  Bow: 'A bow: its rating is the Strength needed to draw it; the arrow does the damage.', LCB: 'A light crossbow.', MCB: 'A medium crossbow.',
  HCB: 'A heavy crossbow.', SH: 'A sling or shuriken-style thrown or slung weapon.', TK: 'Throwing knives, thrown with Throwing Weapons.',
  GR: 'A thrown grenade: it scatters if it misses, then blasts an area.', Ctrp: 'Caltrops scattered on the ground.',
  SL: 'A sling launcher.', other: 'A projectile or thrown weapon.',
};
function projectileText(it) {
  const s = it.system ?? {};
  const kind = PROJ_KIND[s.category] ?? 'A projectile or thrown weapon.';
  const bits = [`Damage ${s.damage || '—'}`, s.blast && `blast ${s.blast}`, s.concealability && `Concealability ${s.concealability}`].filter(Boolean);
  const sys = [s.isAoE
    ? 'Throw it from the sheet: a miss scatters first, then everyone inside the blast defends and resists; a grenade with no Damage Code (smoke, gas, flash) leaves a Region on the map.'
    : `Roll it from the sheet${s.skill ? ` (${s.skill})` : ''}: the target-number window adds range and visibility.`,
  /^(Bow|LCB|MCB|HCB)$/.test(s.category) ? 'With ammunition tracking on, one arrow or bolt is nocked at a time (↻ Reload) and firing spends it.' : '', WALK].filter(Boolean).join(' ');
  return { does: `${kind} ${bits.join('; ')}.`, sys };
}

/* ── Ammunition ────────────────────────────────────────────────────────────────────────────────────────────────── */
const AMMO_TYPE = {
  regular: ['Standard rounds — the Damage Code printed for the gun already assumes them.', 'No rule change: the weapon\'s own damage applies.', 'SR3 p.116'],
  explosive: ['Explosive rounds raise the attack\'s Power by 1. Fired through a barrier they punch it at double its rating but damage it at half. On a roll of all 1s the round goes off in the gun and wounds the shooter.', 'Automated: the +1 Power is applied when this type is the loaded round; the misfire on all 1s is the GM\'s.', 'SR3 p.116'],
  exExplosive: ['EX Explosive rounds raise the attack\'s Power by 2 and otherwise follow the explosive-round rules, including the misfire on all 1s.', 'Automated: the +2 Power is applied when this type is the loaded round. By hand: the misfire.', 'SR3 p.116'],
  flechette: ['Flechette rounds raise the Damage Level one step against an unarmoured target, but against armour count the higher of double Impact or normal Ballistic. Dermal armour cancels the Level rise. A gun built for them marks its code with (f).', 'Automated: applied from the loaded round type (gold note on the card). A gun marked (f) accepts only flechette.', 'SR3 p.116'],
  flechetteWarhead: ['An anti-personnel charge follows the flechette rules: the Damage Level goes up one step against an unarmoured target, but armour counts the higher of double Impact or normal Ballistic. Dermal armour cancels the Level rise.', 'Automated: the flechette rule is applied when the target resists.', 'SR3 p.120'],
  gel: ['Gel rounds take 2 off the Power, keep the Damage Level, but do Stun instead of Physical, resisted with Impact armour. Knockdown is easier: Body Test against the attack\'s Power.', 'Automated: the −2 Power and Stun are applied when this type is the loaded round.', 'SR3 p.116'],
  apds: ['APDS rounds halve (round down) the armour\'s Ballistic rating — or a barrier\'s rating — and are not anti-vehicle.', 'Automated: halves the target\'s Ballistic on the soak when this type is the loaded round.', 'SR3 p.116'],
  antiVehicle: ['Anti-vehicle rounds are built to hurt vehicles and drones: they skip the halving that ordinary rounds suffer against vehicle armour and bodies. Against people and other non-vehicle targets they use the APDS rules, halving (round down) the armour\'s Ballistic rating.', 'Automated: against a vehicle it bypasses the Power/2 reduction and the soak halves the vehicle\'s armour; against anyone else the soak halves Ballistic armour.', 'SR3 p.116, p.149; CC p.36'],
  hollowPoint: ['', 'Automated: the +1 Power is applied when this type is the loaded round; the +3, and adding Ballistic and Impact together, on the target\'s soak card.', 'CC p.38'],
  tracer: ['Tracer rounds go one in three in a full-auto-only weapon\'s clip. In a burst they raise the Damage Level but add nothing to the Power.', 'Automated: applied to full-auto damage when this type is the loaded round.', 'SR3 p.117'],
};
const MECH = { c: 'clip', m: 'magazine', d: 'drum', cy: 'cylinder', b: 'break', belt: 'belt', bolt: 'bolt', arrow: 'arrow', tube: 'tube' };

function ammoText(it) {
  const s = it.system ?? {};
  const [does, sysLine, page] = AMMO_TYPE[s.flechette && (s.ammoType ?? 'regular') === 'regular' ? 'flechetteWarhead' : s.ammoType] ?? AMMO_TYPE.regular;
  const unmodelled = /does not model|not one of the types/i.test(plain(s.notes));
  const count = s.countedIn === 'reloads'
    ? `${s.roundsPerReload || '?'} rounds per ${MECH[s.loadMechanism] ?? 'load'}`
    : `${s.rounds || '?'} loose round(s)`;
  const gm = unmodelled
    ? 'Its special effect is not a type this system models, so the GM applies it by hand.' : sysLine;
  return {
    does: `${unmodelled || !does ? '' : `${does} `}This pack entry: ${count}.`,
    sys: `${gm} Counted as a stock item: loading a ${MECH[s.loadMechanism] ?? 'load'} swaps it in (a replaced clip\'s remaining rounds are lost); price, weight and Legality are tracked.`,
    page,
  };
}

/* ── Vehicle weapons ───────────────────────────────────────────────────────────────────────────────────────────── */
function vehicleWeaponText(it) {
  const s = it.system ?? {};
  const bits = [`Damage ${s.damage || '—'}`, s.mode && `mode ${s.mode}`, s.ammunition && `${s.ammunition} rounds/charges`, s.weight && `${s.weight} kg`].filter(Boolean);
  return {
    does: `A vehicle-mounted ${String(s.weaponType ?? 'weapon').toLowerCase()}: ${bits.join('; ')}. Damage Codes with a D or (AV) are scaled for vehicles and structures.`,
    sys: 'Fit it to a vehicle on its mount (the weapon links to the mount\'s recoil handling); the gunner or rigger rolls from the vehicle sheet. It keeps its own AV box in the vehicle damage dialog and has no clip/reload — the GM tracks ammunition. ' + WALK,
  };
}

/* ── Assembly ──────────────────────────────────────────────────────────────────────────────────────────────────── */
const BUILDERS = { firearm: firearmText, melee: meleeText, projectile: projectileText, ammunition: ammoText, vehicleweapon: vehicleWeaponText };

/**
 * A paragraph after the note, by `type|name` (0.9.2 rules-check rulings): the cyber-melee weapons are priced on their
 * cyberware item (SR3 p.302), and the Ranger-X Bow's documents are the book row (CC p.13) worked out per STR Min.
 * `noteFor` appends it, so the pack text, the blank-fill migration and the staleness test all agree on it.
 */
export const WEAPON_EXTRA = {
  ...Object.fromEntries(CYBER_MELEE.map(n => [`melee|${n}`, CYBER_MELEE_NOTE])),
  'projectile|Ranger-X Bow': RANGER_NOTE,
};

export const WeaponDescriptions = {
  NOTE_CLASS, TYPES, WEAPON_EFFECTS, AMMO_FAMILIES,

  /** The per-item effect for this item: an exact `type|name`, else (a round) the first family its name matches. */
  effectOf(item) {
    return WEAPON_EFFECTS[`${item?.type}|${item?.name}`]
      ?? (item?.type === 'ammunition' ? AMMO_FAMILIES.find(([re]) => re.test(item.name))?.[1] : null) ?? null;
  },

  key: item => `${item?.type}|${item?.name}`,

  /** `{ book, does, sys }` for the item, or null when it is not one the pack table knows. */
  entryOf(item) {
    if (!TYPES.includes(item?.type) || !known(item?.system)) return null;
    const gen = BUILDERS[item.type](item);
    const eff = WeaponDescriptions.effectOf(item);
    const book = eff?.book ?? gen.page ?? citation(item.system.bookPage);
    const does = eff?.does ? `${eff.does} ${gen.does}` : gen.does;
    const sys = eff?.sys ? `${eff.sys} ${gen.sys}` : gen.sys;
    return { book: book || citation(item.system.bookPage), does, sys, extra: WEAPON_EXTRA[WeaponDescriptions.key(item)] ?? '' };
  },

  noteFor(entry) {
    return `<div class="${NOTE_CLASS}"><p><strong>At the table</strong> (${esc(entry.book)}): ${esc(entry.does)}</p>`
      + `<p><strong>In this system:</strong> ${esc(entry.sys)}</p></div>${entry.extra ?? ''}`;
  },

  hasNote: desc => desc != null && String(desc).includes(`class="${NOTE_CLASS}"`),

  /** The migration's delta: `{ 'system.description': … }` for a known item whose description is BLANK; else null. */
  fixItem(item) {
    const entry = WeaponDescriptions.entryOf(item);
    if (!entry) return null;
    if (plain(item.system?.description) !== '' || WeaponDescriptions.hasNote(item.system?.description)) return null;
    return { 'system.description': WeaponDescriptions.noteFor(entry) };
  },
};
