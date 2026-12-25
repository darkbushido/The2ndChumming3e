/**
 * Sustained spells · *SR3 p.178, p.180, p.183*
 *
 * > "Characters sustaining spells have a +2 target modifier per sustained spell applied to all
 * > tests, including Drain Resistance Tests (but not normal Damage Resistance Tests). You can
 * > simultaneously sustain a number of spells equal to your Sorcery rating."  — p.178
 *
 * ⚠ **ONE modifier, stated three times.** p.180 (*"Each spell sustained at the moment adds +2 to
 * the Power of the Drain"*) and p.183 (*"an additional target modifier of +2 per spell being
 * sustained"* on the Sorcery Test) are the same +2 as p.178's "all tests" — the Drain's Power IS
 * the Drain Resistance TN. Applying p.178 and p.180 both would charge +4 per spell on Drain.
 *
 * ⚠ **Not Damage Resistance.** The soak card (Body vs Power − armour) never takes it.
 *
 * ⚠ **The Sorcery limit is SHOWN, never enforced** — minimal guardrails; a GM with a reason wins.
 *
 * An entry is `{ id, name, force, spellItemId, target, focus }` (ActorDataModels). `focus` = held
 * by a sustaining focus or a spirit, not by the character's concentration, so it costs nothing.
 * `quickened` = the Karma paid to quicken it (MitS p.77, TODO 379): permanent, so it costs nothing either.
 * Pure: every function takes plain data and returns new data.
 */

export const SUSTAIN_TN_PER_SPELL = 2;

/** The spells the character is actually concentrating on (a focus holds the rest). */
export const concentrating = entries => (entries ?? []).filter(e => !e?.focus && !(e?.quickened > 0));

/** The TN modifier for sustaining — +2 per spell the character concentrates on. */
export function sustainingTN(entries, perSpell = SUSTAIN_TN_PER_SPELL) {
  return perSpell * concentrating(entries).length;   // `perSpell`: +1 with Focused Concentration (SRComp p.28, TODO 432)
}

/** Sustained and Permanent spells are held; Instant ones are over when cast (p.178). */
export function isSustainable(duration) {
  return /^\s*(sustained|permanent|s|p)\s*$/i.test(String(duration ?? ''));
}

/** Over the Sorcery limit? Counts what the character holds by concentration. */
export function overLimit(entries, sorcery) {
  return concentrating(entries).length > Math.max(0, Number(sorcery) || 0);
}

/** A new entry, appended. `id` is supplied by the caller (Foundry's randomID in play). */
export function addSustained(entries, { name = '', force = 1, spellItemId = '', target = '', focus = false, castCentering = 0, spiritHeld = '' } = {}, id) {
  if (!id) throw new Error('SR3E | addSustained needs an id');
  return [...(entries ?? []), {
    id, name: String(name), force: Math.max(0, Number(force) | 0),
    spellItemId: String(spellItemId ?? ''), target: String(target ?? ''), focus: !!focus,
    // the Centering-against-Drain successes rolled at the cast, kept for quickening's second Drain test (MitS p.78, TODO 394)
    castCentering: Math.max(0, Number(castCentering) | 0),
    // what holds it, when the character does not: a ritual's leftover dice and their hours (MitS p.38), an elemental (SR3 p.187)
    spiritHeld: String(spiritHeld ?? ''),
  }];
}

export const dropSustained = (entries, id) => (entries ?? []).filter(e => e.id !== id);

export const setSustainedFocus = (entries, id, focus) =>
  (entries ?? []).map(e => (e.id === id ? { ...e, focus: !!focus } : e));

/**
 * Did this update ADD damage? `before` is the actor's `system.wounds` before the update, `change`
 * the update's `system.wounds` diff. Healing, or an update that does not touch a track, is false —
 * p.178's test is owed for "damage", not for any change to the boxes.
 */
export function woundsRose(before, change) {
  const rose = k => {
    const next = change?.[k]?.value;
    return next !== undefined && Number(next) > (Number(before?.[k]?.value) || 0);
  };
  return rose('stun') || rose('physical') || rose('overflow');
}

/** A short line for a TN breakdown, or '' when there is nothing to say. */
export function sustainingNote(entries, perSpell = SUSTAIN_TN_PER_SPELL) {
  const n = concentrating(entries).length;
  return n ? `Sustaining ${n} spell${n !== 1 ? 's' : ''} +${sustainingTN(entries, perSpell)}${perSpell !== SUSTAIN_TN_PER_SPELL ? ' (Focused Concentration)' : ''}` : '';
}

/**
 * Permanent spells — SR3 p.178, *Duration* and the Permanent Spell Base Time table: a Permanent spell must be SUSTAINED
 * for a base time set by its Drain LEVEL — Light 5 turns, Moderate 10, Serious 15, Deadly 20 — before its effect stays.
 * Sorcery successes put on time divide it (and then do not count toward the effect). Stop sooner and the effect is GONE,
 * exactly as a sustained spell's. Heal and Treat are Permanent (SR3 p.193-194), their Drain Level the patient's wound
 * level; Treat needs half the time (round down).
 *
 * Played 2026-11-22: the players read a Heal as a D&D one-shot, dropped it early, and the patient healed nothing — and
 * neither the cast card nor the guides said why. These are the words the cards and the spell sheet use.
 */
export const PERMANENT_BASE_TURNS = Object.freeze({ L: 5, M: 10, S: 15, D: 20 });

/** The Drain Level a drain code names — "(F/2)M", "+1(S)", "(Wound Level)" → 'M', 'S', null. */
export function drainLetter(drain) {
  // A lone letter — "(DL)" (Damage Level, chosen at the cast) is not one.
  const m = /(?<![A-Za-z])([LMSD])\s*\)?\s*$/.exec(String(drain ?? '').trim());
  return m ? m[1] : null;
}

/** Turns a Permanent spell must be held: base by Drain Level ÷ successes put on time (min 1), halved for Treat. Null if the level is unknown. */
export function permanentTurns(level, { successesOnTime = 0, treat = false } = {}) {
  const base = PERMANENT_BASE_TURNS[String(level ?? '').toUpperCase()];
  if (!base) return null;
  const t = Math.max(1, Math.ceil(base / Math.max(1, Number(successesOnTime) || 1)));   // rounded up: the turn it finishes in
  return treat ? Math.max(1, Math.floor(t / 2)) : t;
}

/** 'instant' | 'sustained' | 'permanent' | '' from a duration field ("Instant", "S", "Permanent"…). */
export function durationKind(duration) {
  const d = String(duration ?? '').trim().toLowerCase();
  if (d === 'i' || d.startsWith('instant')) return 'instant';
  if (d === 's' || d.startsWith('sustain')) return 'sustained';
  if (d === 'p' || d.startsWith('perm')) return 'permanent';
  return '';
}

/**
 * The plain-words explanation of a spell's duration, for a player who has never read p.178. `drain` is the drain code
 * (its letter gives a Permanent spell's hold time); `name` spots Heal/Treat. Plain text, '' for an unknown duration.
 */
export function durationExplain(duration, { drain = '', name = '' } = {}) {
  const kind = durationKind(duration);
  const healing = /\b(heal|treat)\b/i.test(String(name));
  if (kind === 'instant') return 'Instant — it happens this action and is over; what it did (damage, a knockdown) stays. Nothing to hold (SR3 p.178).';
  if (kind === 'sustained') return 'Sustained — it lasts only while the caster holds it: 🔒 Sustain it, and every test the caster makes is +2 TN per spell held (up to Sorcery spells at once). Drop it and the effect ends at once (SR3 p.178).';
  if (kind !== 'permanent') return '';
  const lvl = drainLetter(drain);
  const turns = permanentTurns(lvl, { treat: /\btreat\b/i.test(String(name)) });
  const how = turns
    ? `${turns} turns (Drain Level ${lvl})`
    : healing ? 'Light wound 5 turns, Moderate 10, Serious 15, Deadly 20 — the patient\'s wound level' : 'Light 5 turns, Moderate 10, Serious 15, Deadly 20 by Drain Level';
  return `Permanent — NOT a one-shot. 🔒 Sustain it for ${how}${/\btreat\b/i.test(String(name)) && turns ? '' : /\btreat\b/i.test(String(name)) ? ', halved for Treat' : ''}; successes put on time divide that. `
    + `Drop it sooner and the effect vanishes completely${healing ? ' — the patient heals nothing' : ''}. Once the time is up, drop it: the effect stays for good (SR3 p.178${healing ? ', p.194' : ''}).`;
}

/** One object, so callers (and the mutation suite) go through a patchable method. */
export const SpellDuration = { PERMANENT_BASE_TURNS, drainLetter, permanentTurns, durationKind, durationExplain };
