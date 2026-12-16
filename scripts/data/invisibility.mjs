/**
 * Invisibility on the token · SR3 p.195.
 *
 * Any sustained Invisibility or Improved Invisibility puts Foundry's core `invisible` status on the actor it
 * covers, and the status comes off when the last such spell drops. That is ALL the system does — the book's
 * consequences (Blind Fire for an attacker who can't see the subject, the success test against the spell)
 * stay with the GM.
 *
 * - **Invisibility** fools living viewers only (normal and astral-less sight, but cameras and other technology
 *   see the subject).
 * - **Improved Invisibility** also fools technological sensors. Both are the same status on the token; the
 *   kind is reported (`invisibilityKind`) so a card or tooltip can say which one is up.
 *
 * WHO: a sustained entry's `target` is the cast card's target names joined with ", " (SR3EItem). Blank, "—"
 * or "self" means the caster. Matching is by name — the sustained list stores names, not ids.
 * Pure — no Foundry.
 */

const IMPROVED = /^\s*improved\s+invisibility\b/i;
const PLAIN    = /^\s*invisibility\b/i;
const SELF     = new Set(['', '—', '-', 'self']);

/** 'improved' | 'plain' | null — from a spell's name. */
function invisibilityKind(spellName) {
  const n = String(spellName ?? '');
  if (IMPROVED.test(n)) return 'improved';
  if (PLAIN.test(n)) return 'plain';
  return null;
}

/** The names a sustained entry covers (the caster when it names no one). */
function coveredNames(entry, casterName) {
  const raw = String(entry?.target ?? '').trim();
  if (SELF.has(raw.toLowerCase())) return [casterName];
  return raw.split(',').map(s => s.trim()).filter(Boolean)
    .map(s => (s.toLowerCase() === 'self' ? casterName : s));
}

/**
 * The strongest invisibility on `actorName`, from every sustainer's list — 'improved', 'plain' or null.
 * @param {string} actorName
 * @param {{ name: string, sustainedSpells: object[] }[]} sustainers
 */
function invisibilityOn(actorName, sustainers) {
  const want = String(actorName ?? '').trim().toLowerCase();
  if (!want) return null;
  let best = null;
  for (const s of sustainers ?? []) {
    for (const e of s?.sustainedSpells ?? []) {
      const kind = InvisibilityRules.invisibilityKind(e?.name);
      if (!kind) continue;
      if (!InvisibilityRules.coveredNames(e, s.name).some(n => n.toLowerCase() === want)) continue;
      if (kind === 'improved') return 'improved';
      best = 'plain';
    }
  }
  return best;
}

/** Every name an actor's invisibility spells cover — the actors whose status must be re-checked. */
function namesTouched(entries, casterName) {
  return (entries ?? []).filter(e => InvisibilityRules.invisibilityKind(e?.name))
    .flatMap(e => InvisibilityRules.coveredNames(e, casterName));
}

/* ── Who sees through it · SR3 p.195 ─────────────────────────────────────────────────────────────────
 * > Mana-based illusions "are ineffective against technological viewing systems like cameras" (p.195);
 * > Improved Invisibility "affects technological sensors as well" (p.195).
 * The maintainer's ruling (2026-11-18): drones/vehicles, cameras, CYBEREYES and technological thermographic
 * vision (cyber implants, worn goggles) are technological viewers — they see through PLAIN Invisibility, never
 * Improved. Natural thermo (trolls, dwarfs) and an adept's Improved Sense are living eyes and are fooled.
 * A GM-set `invisible` alone is PLAIN; the GM ticks Improved Invisibility too to fool sensors (2026-11-18). */

const CYBEREYES = /\bcyber\s*eyes?\b|cyber\s*replacement/i;

/**
 * How a viewer's sight is technological.
 * @param {{ actorType?: string, camera?: boolean, replacedBy?: string|null, cyberThermo?: boolean, gearThermo?: boolean }} f
 * @returns {{ all: boolean, thermo: boolean }} `all` — every sight mode is a sensor; `thermo` — its thermographic is.
 */
function techSight(f = {}) {
  const all = f.actorType === 'vehicle' || !!f.camera || CYBEREYES.test(String(f.replacedBy ?? ''));
  return { all, thermo: all || !!f.cyberThermo || !!f.gearThermo };
}

/** The system status marking Improved Invisibility — it rides alongside core `invisible`, which does the hiding. */
export const IMPROVED_INVISIBLE = 'sr3e-improved-invisible';

/**
 * Which invisibility a token carries, from its statuses — the token is what the GM sees and can tick by hand.
 * Core `invisible` alone is PLAIN (a camera sees through it); with the Improved status it is IMPROVED.
 */
function kindOnToken(statuses) {
  const has = id => (statuses instanceof Set ? statuses.has(id) : [...(statuses ?? [])].includes(id));
  if (!has('invisible')) return null;
  return has(IMPROVED_INVISIBLE) ? 'improved' : 'plain';
}

/** Does a viewer whose sight in this mode is (or is not) technological see through invisibility of `kind`? */
function seesThrough(kind, techViewer) {
  return kind === 'plain' && !!techViewer;
}

/* ── Every sense against both spells · TODO 357 ──────────────────────────────────────────────────────────
 * Checked against the PDFs, 2026-12-16 (printed pages; core PDF page = printed + 2):
 * - SR3 p.195, Invisibility: "invisible to normal vision"; the subject stays "tangible and detectable by the other
 *   senses" and "their aura is still visible to astral perception"; Invisibility "affects the minds of viewers",
 *   Improved Invisibility "affects technological sensors as well". Also p.195: a mana illusion is "ineffective against
 *   technological viewing systems like cameras"; a physical one fools them.
 * - SR3 p.111, Blind Fire +8, and an invisible target "also" takes it. p.195: only if the attacker "is unable to see or
 *   otherwise sense" the target.
 * - M&M p.18, ultrasound vision: it "builds images from sound", so a sight illusion does not touch it — an invisible
 *   target shows "as an outline and faintly textured image", cannot be targeted with magic, and +4 on other actions
 *   against someone seen only that way. SR3 p.282's Ultrasound Sight halves lighting AND invisibility modifiers.
 * - M&M p.79 (and p.75): a Thermosense Organ is "not vision-based" — "a character cloaked by Invisibility will be just as
 *   detectable"; attacking an invisible character with only that sense is +8 Blind Fire.
 * 'living' = natural eyes, low-light, natural thermographic, an adept's Improved Sense — fooled by both spells.
 * 'tech' = cameras, drones, cybereyes and technological thermographic — fooled by Improved only (the maintainer's
 * ruling, 2026-11-18). The GM can always override any of it; nothing here refuses. */

/** The senses and which spell kinds each one sees through. */
export const SENSE_SEES = Object.freeze({
  living:      Object.freeze({ plain: false, improved: false }),
  tech:        Object.freeze({ plain: true,  improved: false }),
  ultrasound:  Object.freeze({ plain: true,  improved: true  }),   // M&M p.18
  astral:      Object.freeze({ plain: true,  improved: true  }),   // SR3 p.195 — the aura
  thermosense: Object.freeze({ plain: true,  improved: true  }),   // M&M p.79 — not vision
});

/** Blind Fire against what cannot be sensed (SR3 p.111), and what ultrasound halves it to (SR3 p.282, round up). */
export const BLIND_FIRE = 8;
export const BLIND_FIRE_ULTRASOUND = Math.ceil(BLIND_FIRE / 2);

/* ── Silence against ultrasound · M&M p.18 (the maintainer's ruling, 2026-12-16) ──────────────────────────
 * "Indirect illusion spells that affect sound will affect ultrasound vision": a silenced character "does not show up as an
 * ultrasound image". Silence in SR3 (p.196) is a PHYSICAL spell and fools every ultrasound viewer; a MANA Silence fools
 * only ultrasound "purchased with Essence" (cyber or bio). Core prints only the physical Silence; the mana kind is the
 * maintainer's ruling from M&M's remark, and is named "Mana Silence". */
const SILENCE_MANA = /^\s*mana\s+silence\b/i;
const SILENCE_PHYS = /^\s*(physical\s+)?silence\b/i;

/** 'physical' | 'mana' | null — from a spell's name. */
function silenceKind(spellName) {
  const n = String(spellName ?? '');
  if (SILENCE_MANA.test(n)) return 'mana';
  return SILENCE_PHYS.test(n) ? 'physical' : null;
}

/** The silence on `actorName`, from every sustainer's list — 'physical' beats 'mana'. */
function silenceOn(actorName, sustainers) {
  const want = String(actorName ?? '').trim().toLowerCase();
  if (!want) return null;
  let best = null;
  for (const s of sustainers ?? []) {
    for (const e of s?.sustainedSpells ?? []) {
      const kind = InvisibilityRules.silenceKind(e?.name);
      if (!kind) continue;
      if (!InvisibilityRules.coveredNames(e, s.name).some(n => n.toLowerCase() === want)) continue;
      if (kind === 'physical') return 'physical';
      best = 'mana';
    }
  }
  return best;
}

/** The statuses: `sr3e-silenced` marks any Silence; with `sr3e-silenced-physical` it is the physical spell. */
export const SILENCED = 'sr3e-silenced';
export const SILENCED_PHYSICAL = 'sr3e-silenced-physical';

/** Which silence a token carries — 'physical', 'mana' or null (the physical status alone hides nothing). */
function silenceOnToken(statuses) {
  const has = id => (statuses instanceof Set ? statuses.has(id) : [...(statuses ?? [])].includes(id));
  if (!has(SILENCED)) return null;
  return has(SILENCED_PHYSICAL) ? 'physical' : 'mana';
}

/**
 * Does a silenced target show on an ultrasound viewer's map? Physical Silence hides from every ultrasound; mana Silence only
 * from ultrasound bought with Essence (`essence`).
 * @param {'physical'|'mana'|null} silence
 * @param {boolean} essence  the viewer's ultrasound is cyber or bio
 */
function ultrasoundSeesSilenced(silence, essence) {
  if (!silence) return true;
  return silence === 'mana' && !essence;
}

/** Melee applies Blind Fire at half value, rounded down (SR3 p.123): +8 → +4, ultrasound's +4 → +2. */
function meleeBlindFire(tn) {
  return Math.floor((Number(tn) || 0) / 2);
}

/** Does `sense` ('living' | 'tech' | 'ultrasound' | 'astral' | 'thermosense') see a target under a spell of `kind`? */
function senseSees(sense, kind) {
  return !!kind && !!SENSE_SEES[sense]?.[kind];
}

/**
 * What an attacker's senses make of an invisible target — the Blind Fire modifier to OFFER (SR3 p.111, p.195, p.282;
 * M&M p.18, p.75). The GM's window pre-ticks it and may change it.
 * - any sense that sees the target (technological sight vs plain, astral perception) → 0, not blind 
 * - ultrasound (cybereyes or the Ultrasound Sight) → +4, the +8 halved;
 * - thermosense alone, or nothing → +8.
 * @param {'plain'|'improved'|null} kind
 * @param {{ tech?: boolean, astral?: boolean, ultrasound?: boolean, thermosense?: boolean }} viewer
 * @returns {{ tn: number, via: string|null }}
 */
function blindFireAgainst(kind, viewer = {}) {
  if (!kind) return { tn: 0, via: null };
  if (viewer.tech && InvisibilityRules.senseSees('tech', kind)) return { tn: 0, via: 'tech' };
  if (viewer.astral && InvisibilityRules.senseSees('astral', kind)) return { tn: 0, via: 'astral' };
  if (viewer.ultrasound && InvisibilityRules.senseSees('ultrasound', kind)) return { tn: BLIND_FIRE_ULTRASOUND, via: 'ultrasound' };
  if (viewer.thermosense && InvisibilityRules.senseSees('thermosense', kind)) return { tn: BLIND_FIRE, via: 'thermosense' };
  return { tn: BLIND_FIRE, via: null };
}

/** A line for the GM's window — what the attacker's senses make of the invisible target. '' when it is not invisible. */
function blindFireNote(kind, name, result) {
  if (!kind) return '';
  const who = kind === 'improved' ? 'Improved Invisibility' : 'Invisibility';
  const t = name ? `${name} is under ${who}` : `The target is under ${who}`;
  switch (result?.via) {
    case 'tech':        return `${t}, but technological sight sees through it — no Blind Fire (SR3 p.195).`;
    case 'astral':      return `${t}; the aura shows in astral perception — no Blind Fire (SR3 p.195).`;
    case 'ultrasound':  return `${t}; ultrasound shows an outline — Blind Fire halved to +${BLIND_FIRE_ULTRASOUND} (SR3 p.282, M&M p.18). Magic cannot target it; other actions +4.`;
    case 'thermosense': return `${t}; a Thermosense Organ is not vision — Blind Fire +${BLIND_FIRE} when it is the only sense (M&M p.75).`;
    default:            return `${t} and the attacker cannot see or sense it — Blind Fire +${BLIND_FIRE} (SR3 p.111, p.195).`;
  }
}

/**
 * The viewer facts `blindFireAgainst` reads, from what the token and actor carry.
 * @param {{ techSight?: {all?:boolean, thermo?:boolean}, astralMode?: string, dualNatured?: boolean,
 *           ultrasound?: boolean, weaponUltrasound?: boolean, thermosense?: boolean }} f
 */
function viewerFacts(f = {}) {
  const ts = f.techSight ?? {};
  // Ultrasound counts only when the target's Silence (if any) does not fool it. `ultrasoundEssence` / `ultrasoundTech`: the
  // viewer's cyber/bio ultrasound, and worn goggles or the gun's Ultrasound Sight (neither bought with Essence).
  const sil = f.silence ?? null;
  const us = (!!f.ultrasoundEssence && InvisibilityRules.ultrasoundSeesSilenced(sil, true))
    || (!!(f.ultrasoundTech || f.weaponUltrasound) && InvisibilityRules.ultrasoundSeesSilenced(sil, false))
    || (f.ultrasoundEssence === undefined && f.ultrasoundTech === undefined && !!f.ultrasound && InvisibilityRules.ultrasoundSeesSilenced(sil, true));
  return {
    tech: !!ts.all || !!ts.thermo,
    astral: f.astralMode === 'dual' || f.astralMode === 'astral' || !!f.dualNatured,
    ultrasound: us,
    thermosense: !!f.thermosense,
  };
}

/** Is an Ultrasound Sight fitted to this weapon — installed as a mod or named in its accessories text (SR3 p.282)? */
function weaponHasUltrasoundSight(weapon) {
  const re = /ultrasound\s*(sight|goggles|shades)/i;
  const installed = Array.isArray(weapon?.system?.installed) ? weapon.system.installed : [];
  if (installed.some(m => re.test(String(m?.name ?? '')))) return true;
  return String(weapon?.system?.accessories ?? '').split(/[,;&]/).some(s => re.test(s));
}

// Called through the object so mutants reach the inner calls.
export const InvisibilityRules = { invisibilityKind, coveredNames, invisibilityOn, namesTouched, techSight, seesThrough, kindOnToken,
  senseSees, blindFireAgainst, blindFireNote, viewerFacts, weaponHasUltrasoundSight,
  silenceKind, silenceOn, silenceOnToken, ultrasoundSeesSilenced, meleeBlindFire };
