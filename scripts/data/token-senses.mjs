/**
 * Token senses — which SR3 ways of seeing a token has, and how each treats walls · TODO 299. Pure — no Foundry.
 *
 * The Foundry side (vision modes, detection modes, the hook that switches them) is `scripts/SR3ESenses.js`.
 * Settled with the maintainer, 2026-11-11 (grilling; notes `vision-modes-grill.md`):
 *
 * - **Low-light** needs SOME light — SR3 p.112 Visibility Table: Full Darkness +8/+8, Minimal Light +4/+2
 *   (normal +6). So dim light reads as bright, colour is kept, and true darkness stays dark.
 * - **Thermographic** ignores light; ordinary walls block it, and so do walls the GM flags as GLASS — a house
 *   rule, opt-in per wall. The book is silent on glass; p.112 only names Thermal Smoke as a block.
 * - **Ultrasound** (M&M p.18) builds its picture from sound: it ignores light, walls block it by their SOUND
 *   setting, and an invisibility spell does not hide a target from it (the target shows as an outline,
 *   +4 to act against it — the GM's to apply). **No book gives it a range**; 50 m is a house default,
 *   editable per token. Like sonar it also SHOWS the room — walls and surfaces out to that range, in the dark —
 *   as its own vision mode (the maintainer, live on the Vision test scene, 2026-11-11).
 * - **Astral** (SR3 pp.172-173): the astral plane is lit by auras, so light does not matter. A PERCEIVING
 *   character is still in their body and keeps ordinary walls. A PROJECTING astral form moves through solid
 *   objects, so only walls flagged as an astral barrier (a ward, with its Force) stop its sight. Astral-only
 *   forms (projecting characters, astral spirits) are seen only by astral sight. Dual-natured critters are
 *   always perceiving.
 * - Sources: metatype, cyberware, bioware (via `detectVision`), adept Improved Sense and WORN gear. Thermographic beats low-light
 *   beats normal as the default; the player may switch among what they have.
 */

import { AdeptGeasa } from './adept-geasa.mjs';

/** Foundry vision-mode ids this system registers (plus core `basic`). */
export const VISION = Object.freeze({
  normal: 'basic',
  lowLight: 'sr3eLowLight',
  thermo: 'sr3eThermographic',
  ultrasound: 'sr3eUltrasoundVision',
  astral: 'sr3eAstral',
});

/** Foundry detection-mode ids this system registers. */
export const DETECTION = Object.freeze({
  thermo: 'sr3eThermographic',
  ultrasound: 'sr3eUltrasound',
  astral: 'sr3eAstralSight',
  thermosense: 'sr3eThermosense',
});

/** House default — M&M p.18 gives ultrasound vision no range (the maintainer, 2026-11-11). Metres. */
export const ULTRASOUND_RANGE = 50;

/** A Thermosense Organ reaches "within 10 meters" (M&M p.75). Metres. */
export const THERMOSENSE_RANGE = 10;

/**
 * "Unlimited" range for a detection mode. Foundry v14 stores the range as a REQUIRED FINITE number
 * (`common/documents/token.mjs:103`) — null and Infinity both fail validation (seen live, 2026-11-11). Scene units.
 */
export const UNLIMITED = 100000;

/** A detection range Foundry will accept: a finite number ≥ 0, else UNLIMITED. */
export function finiteRange(r) {
  const n = Number(r);
  return r !== null && r !== '' && Number.isFinite(n) && n >= 0 ? n : UNLIMITED;
}

/**
 * The pale wash each light-blind sense lays over the map (TODO 325). Foundry tints a vision mode with the token's
 * `sight.color`; a pale colour keeps the map readable (the maintainer, 2026-11-30: thermo "darkens the scene too much").
 */
export const SENSE_TINT = Object.freeze({
  [VISION.thermo]: '#ffe9d8',      // a faint warm cast — the heat shows on the bodies (senseGlow)
  [VISION.ultrasound]: '#d9d9d9',  // grey, never colour (M&M p.18)
  [VISION.astral]: '#d6d6e6',      // grey (SR3 p.173)
});

/**
 * The sight range, on/off and tint a vision mode needs, and the token's own settings kept so they come back.
 *
 * Played 2026-11-22: going dual-natured turned the whole map BLACK. Astral sight switches scene lighting off (the
 * astral is lit by auras, SR3 p.173), so a token sees only inside its own sight range — and a new token's range is
 * 0 (`common/documents/token.mjs`, `sight.range` initial 0; `sight.enabled` initial "range > 0"). Astral sight
 * now sees as far as normal sight would (range null = unlimited, the field is nullable), grey.
 * TODO 325 (2026-11-30): thermographic had the same black map — heat needs no light, so it too sees unlimited.
 * Sonar reaches its ultrasound range (M&M p.18). Each takes its pale SENSE_TINT. Leaving puts the token's own back.
 *
 * @param {string} visionMode   the mode being applied
 * @param {{range:number|null, enabled:boolean, color?:string|null}} current  the token's sight now
 * @param {{range:number|null, enabled:boolean, color?:string|null}|null} saved  the flag `mundaneSight` (null = nothing kept)
 * @param {number} ultrasoundRange
 * @returns {object} an update: `sight.range`, `sight.enabled`, `sight.color`, `flags.<scope>.mundaneSight` — empty when nothing changes
 */
export function sightRangeUpdate(visionMode, current = {}, saved = null, ultrasoundRange = ULTRASOUND_RANGE) {
  const flag = `flags.${FLAG_SCOPE}.mundaneSight`;
  const want = visionMode === VISION.astral || visionMode === VISION.thermo ? null
    : visionMode === VISION.ultrasound ? ultrasoundRange : undefined;
  if (want !== undefined) {
    const out = { 'sight.range': want, 'sight.enabled': true, 'sight.color': SENSE_TINT[visionMode] };
    if (!saved) out[flag] = { range: current.range ?? null, enabled: !!current.enabled, color: current.color ?? null };
    return out;
  }
  if (!saved) return {};
  return { 'sight.range': saved.range ?? 0, 'sight.enabled': !!saved.enabled, 'sight.color': saved.color ?? null, [flag]: null };
}

/** The system's flag scope on walls and actors. */
export const FLAG_SCOPE = 'The2ndChumming3e';

/** Order of preference among the mundane vision modes: best first. */
const PREFERENCE = ['thermo', 'lowLight', 'ultrasound', 'normal'];

const LOW = /low[\s-]?light/i;
const THERMO = /thermograph|thermo\s*vision/i;
const ULTRA = /ultrasound/i;
const THERMOSENSE = /thermo[\s-]?sense/i;
/** Gear that is worn on the eyes — goggles, glasses, contacts, helmets, visors. Detectors and emitters are not. */
const EYEWEAR = /goggle|glasses|shades|contact|helmet|visor|vision/i;

/**
 * Is this gear something you wear to SEE with — goggles, glasses, a helmet, a sight — that grants low-light,
 * thermographic or ultrasound vision? Ultrasound emitters and detectors are not (they find a field, core p.293).
 */
export function isVisionGear(name = '') {
  const n = String(name);
  if (!(LOW.test(n) || THERMO.test(n) || ULTRA.test(n))) return false;
  if (ULTRA.test(n) && /emi?t+e?r|detector/i.test(n)) return false;
  // A weapon mod (scope, sight, flashlight) aims a gun; it does not change how the token sees the map.
  if (/\(weapon\)|scope|binocular|flash\s*light/i.test(n)) return false;
  return EYEWEAR.test(n) || /sight/i.test(n);
}

/**
 * Is gear worn? The item flag `worn` (the same flag armour uses, TODO 112), never while stored (TODO 113).
 */
export function isWornGear(item) {
  const f = item?.flags?.[FLAG_SCOPE] ?? {};
  return !!f.worn && !f.stored;
}

/**
 * The mundane senses an actor has.
 *
 * @param {object} actor  `{ system, items }` — items are `{ type, name, system }`
 * @param {object} vision the result of `detectVision(actor)` (`SR3ECombatModifiers.js`): racial, cyber, bioware
 * @returns {{ modes: string[], ultrasound: boolean, sources: Record<string, string[]> }}
 *   `modes` are keys of VISION in preference order, always ending with `normal`.
 */
export function mundaneSenses(actor, vision = {}) {
  const sources = { lowLight: [], thermo: [], ultrasound: [], thermosense: [], ultrasoundEssence: [] };
  for (const n of vision.natural ?? []) sources[n.column]?.push(n.source ?? `racial (${vision.metatype})`);
  for (const c of vision.cyber ?? []) sources[c.column]?.push(c.source);

  // A power shut off by its broken geas grants no sense (MitS p.33).
  for (const i of AdeptGeasa.liveItems(actor?.items, actor?.system?.powerGeasa)) {
    const name = String(i?.name ?? '');
    if (i?.flags?.The2ndChumming3e?.stored === true) continue;   // in Storage: not in the body, not worn
    if ((i?.type === 'cyberware' || i?.type === 'bioware') && ULTRA.test(name)) {
      sources.ultrasound.push(name);
      sources.ultrasoundEssence.push(name);   // bought with Essence — a mana Silence fools it (M&M p.18)
    }
    // Adept Improved Sense (Imp. Sense: Low-Light Vision / Thermo Vision) — natural to the adept.
    if (i?.type === 'adeptpower' && /sense/i.test(name)) {
      if (LOW.test(name)) sources.lowLight.push(name);
      if (THERMO.test(name)) sources.thermo.push(name);
    }
    // A Thermosense Organ is a heat sense, not vision (M&M p.75) — it never changes the vision mode.
    if (i?.type === 'bioware' && THERMOSENSE.test(name)) sources.thermosense.push(name);
    if (i?.type !== 'gear' || !TokenSenses.isWornGear(i) || !TokenSenses.isVisionGear(name)) continue;   // via the object: mutants reach it
    if (LOW.test(name)) sources.lowLight.push(name);
    if (THERMO.test(name)) sources.thermo.push(name);
    if (ULTRA.test(name)) sources.ultrasound.push(name);
  }
  const modes = PREFERENCE.filter(k => k === 'normal' || sources[k]?.length);
  return { modes, ultrasound: sources.ultrasound.length > 0, thermosense: sources.thermosense.length > 0,
    ultrasoundEssence: sources.ultrasoundEssence.length > 0, ultrasoundTech: sources.ultrasound.length > sources.ultrasoundEssence.length, sources };
}

/**
 * The actor's astral state for sight: '' (none), 'perceive' or 'project'.
 * `astralMode` 'dual' = perceiving; 'astral' = projecting. A dual-natured critter always perceives (SR3 p.173).
 */
export function astralState(astralMode, dualNatured = false) {
  if (astralMode === 'astral') return 'project';
  if (astralMode === 'dual' || dualNatured) return 'perceive';
  return '';
}

/**
 * The vision mode a token should use.
 * @param {string[]} modes    from `mundaneSenses` (keys of VISION)
 * @param {string} astral     from `astralState`
 * @param {string} [chosen]   a mode key the player picked, honoured while they still have it
 */
export function visionModeFor(modes, astral, chosen = '') {
  if (astral) return VISION.astral;
  if (chosen && modes.includes(chosen)) return VISION[chosen];
  return VISION[modes[0] ?? 'normal'];
}

/**
 * The SR3 detection modes a token should carry: `{ id, enabled, range }` (range in scene units, null =
 * unlimited — written as UNLIMITED). Core modes (lightPerception, basicSight) are left to Foundry.
 */
export function detectionModesFor({ modes = [], ultrasound = false, astral = '', ultrasoundRange = ULTRASOUND_RANGE, ultrasoundSet = false, thermosense = false } = {}) {
  const out = [];
  if (thermosense) out.push({ id: DETECTION.thermosense, enabled: true, range: THERMOSENSE_RANGE });
  if (modes.includes('thermo')) out.push({ id: DETECTION.thermo, enabled: true, range: UNLIMITED });
  // `ultrasoundSet`: the HUD's range field was used — its value then wins over the token's (TODO 347, TESTING §93).
  if (ultrasound) out.push({ id: DETECTION.ultrasound, enabled: true, range: ultrasoundRange, ...(ultrasoundSet ? { force: true } : {}) });
  if (astral) out.push({ id: DETECTION.astral, enabled: true, range: UNLIMITED });
  return out;
}

/**
 * The `detectionModes` UPDATE for a token (Foundry v14 keys them by id — `common/documents/token.mjs:101`).
 * Ours that apply are enabled; ours that no longer apply are DISABLED rather than deleted, keeping the range the
 * GM typed on the token. Core and other modules' modes are not touched. A mode marked `force` (the ultrasound range the
 * HUD field set, TODO 347) writes its own range over the token's — before, the field saved and the token never changed.
 *
 * @param {Record<string, {enabled:boolean, range:number|null}>} existing  the token's current detectionModes
 * @param {Array<{id:string, enabled:boolean, range:number|null}>} ours     from `detectionModesFor`
 */
export function detectionUpdate(existing = {}, ours = []) {
  const out = {};
  const want = new Map(ours.map(m => [m.id, m]));
  for (const id of Object.values(DETECTION)) {
    const prior = existing?.[id];
    if (want.has(id)) {
      const w = want.get(id);
      out[id] = { enabled: true, range: TokenSenses.finiteRange(w.force ? w.range : (prior?.range ?? w.range)) };
    }
    else if (prior) out[id] = { enabled: false, range: TokenSenses.finiteRange(prior.range) };
  }
  return out;
}

/**
 * The 👁 dialog's Dual Natured tick and the sheet's Dual Natured button are ONE switch: `system.astralMode` 'dual'
 * (the maintainer, live 2026-11-11 — ticking one did not move the other). The older `dualNatured` flag still reads
 * as ticked, and is cleared the first time the tick is saved.
 */
export function dualTicked(astralMode = '', flag = false) {
  return astralMode === 'dual' || !!flag;
}

/** The actor update for saving the tick. Unticking leaves a projecting form alone; it only ends perceiving. */
export function dualTickUpdate(astralMode = '', ticked = false, flag = false) {
  const upd = {};
  if (ticked && astralMode !== 'dual' && astralMode !== 'astral') upd['system.astralMode'] = 'dual';
  if (!ticked && astralMode === 'dual') upd['system.astralMode'] = 'physical';
  if (flag) upd[`flags.${FLAG_SCOPE}.dualNatured`] = false;
  return upd;
}

/**
 * The Token HUD's Dual-Natured STATUS is the same switch too (the maintainer, live 2026-11-11): setting it from the
 * HUD must move the sheet. Returns the `system.astralMode` to write, or null for no change. Projecting is left alone.
 */
export function astralModeFromStatus(astralMode = '', on = false) {
  if (on && astralMode !== 'dual' && astralMode !== 'astral') return 'dual';
  if (!on && astralMode === 'dual') return 'physical';
  return null;
}

/**
 * A magical TILE (a focus on a table, an enchanted door, a ritual circle) — the tile flag `aura` (the maintainer,
 * 2026-11-11): '' ordinary · 'aura' seen by everyone, glows in astral sight · 'astral' seen ONLY in astral sight,
 * glowing. The GM always sees both kinds, glowing, so they can be placed and found.
 * @returns {{ show: boolean, glow: boolean }}
 */
export function tileAura(aura = '', { isGM = false, astralViewer = false } = {}) {
  if (aura !== 'aura' && aura !== 'astral') return { show: true, glow: false };
  const sees = isGM || astralViewer;
  return { show: aura === 'aura' || sees, glow: sees };
}

/**
 * Who may perceive or project astrally (the maintainer, 2026-11-18: "physical adepts with the astral perception and
 * mages should get dual natured. not everyone else"). Returns 'projection' (perceive + project), 'perception', or ''.
 *
 * - Magic 0 → nothing.
 * - An Adept perceives ONLY with the Astral Perception adept power (SR3 p.169), and never projects.
 * - Any other magic type: its `astral` capability from `SR3E.magicTypes` (full magician projects; aspected perceive).
 * - Awakened with no magic type set: projection — what the sheet has always allowed (no type, no restriction).
 *
 * @param {{ magic?: number, magicType?: string, typeCap?: string, items?: Array<{type:string,name:string}> }} a
 */
export function astralAccess({ magic = 0, magicType = '', typeCap = '', items = [] } = {}) {
  if (!((Number(magic) || 0) > 0)) return '';
  if (magicType === 'Adept') {
    return [...items].some(i => i?.type === 'adeptpower' && /astral\s*perception/i.test(i?.name ?? '')) ? 'perception' : '';
  }
  if (!magicType) return 'projection';
  return typeCap === 'projection' || typeCap === 'perception' ? typeCap : '';
}

/**
 * The Token HUD's vision column (the maintainer, 2026-11-18: "look like the status effects ... a side option").
 * Each entry: `{ key, kind: 'mode'|'astral', active, eligible }`. Players see only what the actor may use; the GM
 * also sees what it may not, `eligible: false` (greyed, still clickable — warn, never refuse).
 */
export function paletteEntries({ modes = ['normal'], chosen = '', astralMode = '', access = '', isGM = false } = {}) {
  const inAstral = astralMode === 'dual' || astralMode === 'astral';
  const out = [{ key: 'best', kind: 'mode', active: !inAstral && !chosen, eligible: true }];
  for (const k of modes) out.push({ key: k, kind: 'mode', active: !inAstral && chosen === k, eligible: true });
  const astral = [
    { key: 'dual', eligible: access === 'perception' || access === 'projection' },
    { key: 'astral', eligible: access === 'projection' },
  ];
  for (const a of astral) {
    if (a.eligible || isGM) out.push({ key: a.key, kind: 'astral', active: astralMode === a.key, eligible: a.eligible });
  }
  return out;
}

/**
 * The actor update for a click on a vision-column entry. A mundane mode ends PERCEIVING (back to the physical
 * plane) but never pulls a projecting form back. Clicking the active astral entry turns it off.
 */
export function paletteClick({ key, kind }, astralMode = '') {
  if (kind === 'astral') return { 'system.astralMode': astralMode === key ? 'physical' : key };
  const upd = { [`flags.${FLAG_SCOPE}.vision`]: key === 'best' ? '' : key };
  if (astralMode === 'dual') upd['system.astralMode'] = 'physical';
  return upd;
}

/**
 * Which wall rule shapes a token's SIGHT polygon (what it sees of the map, and the line of sight every sight-based
 * detection then uses): 'project' (astral form — ward walls only), 'thermo' (sight walls + glass),
 * 'ultrasound' (sonar — SOUND walls), or 'sight'.
 */
export function polygonSense(visionModeId, astralMode) {
  if (visionModeId === VISION.astral && astralMode === 'astral') return 'project';
  if (visionModeId === VISION.thermo) return 'thermo';
  if (visionModeId === VISION.ultrasound) return 'ultrasound';
  return 'sight';
}

/**
 * Does this wall stop the given sense? `wall` is `{ sight, sound, flags }` with Foundry's sense-type numbers
 * (0 = none). The flags are read from FLAG_SCOPE.
 *
 * - sight (normal / low-light / perceiving): the wall's SIGHT setting.
 * - thermo: SIGHT, or a GLASS flag (house rule).
 * - ultrasound: the SOUND setting.
 * - project: only a WARD flag (an astral barrier with a Force).
 */
export function wallBlocks(sense, wall = {}) {
  const f = wall.flags?.[FLAG_SCOPE] ?? {};
  switch (sense) {
    case 'thermo': return !!wall.sight || !!f.glass;
    case 'ultrasound': return !!wall.sound;
    case 'project': return wardForce(wall) > 0;
    default: return !!wall.sight;
  }
}

/** A wall's ward Force, 0 when it is not an astral barrier. */
export function wardForce(wall = {}) {
  const n = Math.trunc(Number(wall.flags?.[FLAG_SCOPE]?.ward) || 0);
  return Math.max(0, n);
}

/**
 * Is a token astral-only — seen only by astral sight? A projecting character (`astralMode` 'astral') or anything
 * carrying the `sr3e-astral` status (the GM marks an astral spirit that way). Dual-natured beings are not.
 */
export function isAstralOnly({ astralMode = '', statuses = [] } = {}) {
  return astralMode === 'astral' || [...statuses].includes('sr3e-astral');
}

/**
 * What an astral viewer reads off an aura without a roll — the first line of the Assensing Table only
 * (SR3 p.172, the maintainer 2026-11-11): 'awakened', 'mundane', or 'none' (no aura: vehicles, drones).
 * Everything else on that table stays an Assensing Test.
 */
export function auraKind({ type = '', magic = 0, dualNatured = false, statuses = [] } = {}) {
  if (type === 'vehicle' || type === 'ic' || type === 'agent' || type === 'host') return 'none';
  if (type === 'ward') return 'awakened';
  if ((Number(magic) || 0) > 0 || dualNatured || [...statuses].includes('sr3e-astral')) return 'awakened';
  return 'mundane';
}

/** The glow colours senseGlow names, RGBA 0-1 (TODO 325). */
export const GLOW_COLORS = Object.freeze({
  heat: [1, 0.35, 0.05, 1],      // a warm body under thermographic sight
  awakened: [1, 0.8, 0.2, 1],    // an Awakened aura (SR3 p.172)
  mundane: [0.7, 0.85, 1, 1],    // a living, mundane aura
  echo: [0.92, 0.92, 0.92, 1],   // a sonar return (M&M p.18)
});

/**
 * Which glow a token wears for a viewer looking through one of the SR3 senses (TODO 325, the maintainer 2026-12-01:
 * "instead of making things brighter … exaggerate the effect"). Drawn by this system, not by Foundry's detection
 * filter, because that filter only shows on a token no other sense sees — and an unlimited-range viewer sees all.
 * The viewer's own token wears nothing.
 *
 * @param {string} viewerMode  the viewer's vision mode id
 * @param {{type?:string, magic?:number, dualNatured?:boolean, statuses?:Iterable<string>, astralMode?:string,
 *          isViewer?:boolean, distance?:number}} target   distance in scene units
 * @param {number} ultrasoundRange
 * @returns {'heat'|'awakened'|'mundane'|'echo'|null}
 */
export function senseGlow(viewerMode, target = {}, ultrasoundRange = ULTRASOUND_RANGE) {
  if (target.isViewer) return null;
  if (viewerMode === VISION.astral) {
    const kind = auraKind(target);
    return kind === 'none' ? null : kind;
  }
  if (viewerMode === VISION.thermo) {
    if (!['character', 'npc'].includes(target.type ?? '')) return null;   // vehicles, drones, IC, wards: no body heat
    return isAstralOnly(target) ? null : 'heat';
  }
  if (viewerMode === VISION.ultrasound) {
    if (isAstralOnly(target)) return null;
    return (Number(target.distance) || 0) <= ultrasoundRange ? 'echo' : null;
  }
  return null;
}

/**
 * The band of one light a point stands in: 2 bright, 1 dim, 0 neither. `dist`, `bright` and `dim` in the same unit. A light with
 * no bright ring is not bright at its own centre, where the distance is 0 (someone carrying a dim-only lamp; found 2026-12-28).
 */
export function lightBand(dist, { bright = 0, dim = 0 } = {}) {
  const d = Number(dist) || 0, b = Number(bright) || 0, m = Number(dim) || 0;
  if (b > 0 && d <= b) return 2;
  return m > 0 && d <= m ? 1 : 0;
}

export const TokenSenses = {
  senseGlow, lightBand, GLOW_COLORS,
  VISION, DETECTION, ULTRASOUND_RANGE, THERMOSENSE_RANGE, FLAG_SCOPE, UNLIMITED, finiteRange, sightRangeUpdate, SENSE_TINT,
  isVisionGear, isWornGear, mundaneSenses, astralState, visionModeFor, detectionModesFor, detectionUpdate,
  polygonSense, wallBlocks, wardForce, isAstralOnly, auraKind, dualTicked, dualTickUpdate, astralModeFromStatus, tileAura, astralAccess, paletteEntries, paletteClick,
};
