/**
 * Spell descriptions a player can read at a glance — **pure, no Foundry** (0.9.2).
 *
 * At a game session players read Heal as a one-shot, dropped it early and healed nothing, and found
 * the spells poorly explained overall. Every pack spell now carries a description in five parts:
 * what it does · how it resolves · its duration in plain words · Drain · what THIS system rolls and
 * what the GM applies by hand. The effect lines are paraphrased from the printed entries (book and
 * printed page on each); everything else is built from the spell's own fields, so it never disagrees
 * with the sheet.
 *
 * One builder, two users: `tools/write-spell-descriptions.mjs` writes `packs-src`, and the 0.9.2
 * migration fills the same text into copies already in a world (Foundry embeds items).
 *
 * ⚠ **The migration overwrites only what we shipped** — a blank description, or one of the exact
 * curator notes the old packs carried (`SHIPPED_NOTES`, which the new text keeps as a note). A GM's own
 * text is never touched. Idempotent: once written, the description is neither blank nor a shipped note.
 */

import { SpellDuration } from './sustaining.mjs';
import { SpellTarget } from './spell-target.mjs';
import { SPELL_TEXT } from './spell-text.mjs';

/** Curator notes the old packs shipped as the whole description (TSS/TWL). Kept, as a note, in the new text. */
export const SHIPPED_NOTES = Object.freeze([
  'Target changed to fit with other Indirect Illusions',
  'Target changed to fit with other Direct Illusions',
  'Not sure about Range!',
  'I assume the published range is a typo',
  'not the same as D&D spell of same name',
  'should have been named REPEL??',
]);

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const BOOK = { sr3: 'SR3', mits: 'MitS', tss: 'TSS', twl: 'TWL', sota2: 'SotA2063', sta2: 'SotA2063' };

/** "sr3.196" → "SR3 p.196"; "sta2.033" → "SotA2063 p.33". '' when unreadable. */
export function citation(bookPage) {
  const m = /^([a-z0-9-]+)\.0*(\d+)/i.exec(String(bookPage ?? '').trim());
  return m ? `${BOOK[m[1].toLowerCase()] ?? m[1].toUpperCase()} p.${m[2]}` : '';
}

/** The table key: name and book prefix, so a same-named spell from another book never borrows text. */
export const textKey = (name, bookPage) =>
  `${String(name ?? '').trim()}|${String(bookPage ?? '').split('.')[0].toLowerCase()}`;

/** Words for the Target code — what the Sorcery Test is rolled against. */
export function targetWords(target, type, name = '') {
  const kind = SpellTarget.kind(target, name);
  const mana = String(type) !== 'Physical';
  const b = SpellTarget.base(target);
  switch (kind) {
    case 'attr': return `the target's ${{ W: 'Willpower', B: 'Body', I: 'Intelligence', Q: 'Quickness', S: 'Strength', C: 'Charisma', R: 'Reaction' }[b] ?? b}`;
    case 'force': return 'the Force of the spell or barrier it works against';
    case 'number': return `a flat ${b}`;
    case 'blank': return mana ? "the target's Willpower" : "the target's Body";
    case 'essence': return "10 − the subject's Essence (round up, never under 2)";
    case 'detect': return 'the Detection table: 4 in sight, 6 out of sight, 10 on another plane, + Force behind an astral barrier (SR3 p.192)';
    case 'object': return 'the Object Resistance Table — 3 natural, 5 manufactured, 8 high-tech, 10+ highly processed (SR3 p.182)';
    case 'toxin': return "the toxin's Strength (Power)";
    case 'disease': return "the disease's Power";
    case 'attribute': return "the subject's current rating in the Attribute raised";
    case 'reaction': return "the subject's Reaction";
    case 'stabilize': return '4 + the minutes since the Deadly wound';
    case 'fling': return 'the ranged base TN for the range band (SR3 p.112)';
    default: return `${esc(target)} — see the book; the cast card asks the GM`;
  }
}

/** Drain in words: "+1(DL+1)" → TN and level. */
export function drainWords(drain, { chosen = true } = {}) {
  const d = String(drain ?? '').trim();
  if (!d) return 'Not recorded — the GM sets it.';
  const m = /^([+-]\s*\d+)?\s*\(?\s*([^()]*?)\s*\)?$/.exec(d.replace(/−/g, '-'));
  const mod = m?.[1] ? Number(m[1].replace(/\s/g, '')) : 0;
  const inner = (m?.[2] ?? d).trim();
  const tn = `⌊Force ÷ 2⌋${mod ? ` ${mod > 0 ? '+' : '−'} ${Math.abs(mod)}` : ''}`;
  let level;
  const dl = /^(DL|Damage Level)\s*([+-]\s*\d+)?$/i.exec(inner);
  const LEVEL = { L: 'Light', M: 'Moderate', S: 'Serious', D: 'Deadly' };
  if (dl) {
    const n = dl[2] ? Number(dl[2].replace(/\s/g, '')) : 0;
    level = !chosen ? `the level of the wound, toxin or disease it works on${n ? `, ${n > 0 ? '+' : '−'}${Math.abs(n)}` : ''}` : `the Damage Level you choose at the cast${n ? `, ${n > 0 ? 'raised' : 'lowered'} ${Math.abs(n)} step${Math.abs(n) > 1 ? 's' : ''}` : ''}`;
  } else if (LEVEL[inner.toUpperCase()]) level = LEVEL[inner.toUpperCase()];
  else level = `${esc(inner)} (read at the cast)`;
  return `Code ${esc(d)}: resist with Willpower against TN ${tn}; the Drain is ${level}. `
    + 'It is Stun — Physical instead if the Force is above your Magic. +2 TN per other spell you are sustaining, +2 more on a Rule of One (SR3 pp.180-183).';
}

const RANGE = r => {
  const s = String(r ?? '').toUpperCase();
  const area = /\(A\)/.test(s) ? ' — an area: radius Magic metres, widened or narrowed by withheld Sorcery dice, and it hits everyone inside, the caster too (SR3 p.181)' : '';
  if (/^T/.test(s)) return 'Touch — you must touch the subject (an unwilling one takes an Unarmed Combat Test first, SR3 p.178)';
  if (/^P/.test(s)) return 'Personal — you only';
  if (/^L(?!OS)/.test(s)) return `Limited — a target you touch or the caster${area}`;
  return `Line of sight — anyone you can see${area}`;
};

/** How the spell resolves at the table, by category. Plain HTML fragment. */
export function resolutionWords(sys, name) {
  const cat = String(sys?.category ?? '');
  const type = String(sys?.type ?? 'Mana');
  const tn = targetWords(sys?.target, type, name);
  const roll = `Roll Sorcery (+ Spell Pool, no more pool dice than Sorcery dice) against ${tn}.`;
  const mana = type !== 'Physical';
  const what = mana ? 'Mana — affects living and magical beings only, never objects or machines' : 'Physical — affects the physical world, objects and sensors too';
  const lines = [`<strong>${esc(type)} spell</strong> — ${what.replace(/^(Mana|Physical) — /, '')}. <strong>Range</strong>: ${RANGE(sys?.range)}.`];
  if (cat === 'Combat') {
    lines.push(`${roll} Pick the Damage Level as you cast. The target resists with ${mana ? 'Willpower' : 'Body'} against TN = Force — no armour, no Combat Pool. Each 2 net successes stage the damage up one level; 0 net, no effect (SR3 p.191).`);
  } else if (cat === 'Elemental') {
    lines.push(`Treated as a ranged attack: ${roll} Pick the Damage Level as you cast. The target may dodge with Combat Pool, then soaks with Body against Power = Force, with Impact armour at half. Secondary effects (fire, fumes, shorts) are the GM's (SR3 p.196).`);
  } else if (cat === 'Detection') {
    lines.push(`${roll} The subject (who can be you) carries the sense, reaching Force × Magic metres. Successes: 1 general impression, 2 detail with errors, 3 accurate but incomplete, 4+ full detail. Someone who does not want to be found resists with Willpower (SR3 p.192).`);
  } else if (cat === 'Health') {
    lines.push(`${roll} Health spells are cast on a willing patient by touch; the successes count against Force as the entry says (SR3 p.193).`);
  } else if (cat === 'Illusion') {
    lines.push(`${roll} Each viewer resists (Willpower for a mana illusion, Intelligence for a physical one); equal or more successes than yours and they see through it. Illusions cannot do lasting harm (SR3 p.195).`);
  } else if (cat === 'Control') {
    lines.push(`${roll} The target resists with Willpower; you need more net successes than half its Willpower (round down) or it shrugs it off (SR3 p.196).`);
  } else {
    lines.push(`${roll} A living, unwilling target may resist; an object uses the Object Resistance Table, and the Force must be at least half that rating (SR3 p.182). Some entries set a threshold (SR3 p.196).`);
  }
  return lines.join(' ');
}

/** What the system rolls and what it leaves to the GM, by category. */
export function automationWords(sys, name) {
  const cat = String(sys?.category ?? '');
  const kind = SpellDuration.durationKind(sys?.duration);
  const base = 'The Cast button asks the Force (capped at the learned Force), the targets and the Spell Pool, rolls Sorcery with wound and sustaining modifiers, and posts the Drain with a Resist Drain button.'
    + (/^\s*[TP]/i.test(String(sys?.range ?? '')) ? '' : ' The GM confirms cover and visibility in the TN window.');
  let effect;
  if (cat === 'Combat') effect = 'Each target gets a Resist Spell button; the card stages the damage and offers Assign Damage — the GM still ticks the boxes. Nothing is applied by itself.';
  else if (cat === 'Elemental' || /^(clout|fling)$/i.test(String(name).trim())) effect = 'Each target gets the gunshot dodge and soak cards (Impact armour halved for elemental spells); the GM ticks the damage and rules on the secondary effects.';
  else effect = 'Successes are counted per target and anyone unwilling gets a Resist Spell button. <strong>The effect itself is not applied</strong>: the player or GM sets the bonus, modifier, barrier or healed boxes by hand on the sheet.';
  const hold = kind === 'sustained' || kind === 'permanent'
    ? ' Click 🔒 Sustain on the cast card to hold it (never automatic); the +2 TN then applies to the caster\'s tests. Taking damage offers a test to keep it. ✕ on the Magic tab drops it.'
    + (kind === 'permanent' ? ' The system does not count the hold time — watch the turns and drop it when they are up.' : '')
    : '';
  return `${base} ${effect}${hold}`;
}

/**
 * The full description HTML for a spell. `item` is `{ name, system }`. The effect comes from
 * `SPELL_TEXT` (by name and book); a spell with no entry still gets every built part.
 */
export function describeSpell(item, { note = '' } = {}) {
  const sys = item?.system ?? {};
  const name = String(item?.name ?? '');
  const t = SPELL_TEXT[textKey(name, sys.bookPage)] ?? null;
  const cite = t?.page || citation(sys.bookPage);
  const parts = [];
  const effect = t?.effect
    ? `${esc(t.effect)}${t.successes ? ` ${esc(t.successes)}` : ''}${t.resist ? ` Resistance: ${esc(t.resist)}.` : ''}`
    : 'The book\'s entry has the details; the stats above are as printed.';
  parts.push(`<p><strong>What it does.</strong> ${effect}${cite ? ` <em>· ${esc(cite)}</em>` : ''}</p>`);
  parts.push(`<p><strong>How it resolves.</strong> ${resolutionWords(sys, name)}</p>`);
  const dur = SpellDuration.durationExplain(sys.duration, { drain: sys.drain, name });
  if (dur) parts.push(`<p><strong>Duration.</strong> ${esc(dur)}</p>`);
  const chosen = ['Combat', 'Elemental'].includes(String(sys.category)) || /^\s*clout\s*$/i.test(name);
  parts.push(`<p><strong>Drain.</strong> ${drainWords(sys.drain, { chosen })}</p>`);
  parts.push(`<p><strong>In this system.</strong> ${automationWords(sys, name)}</p>`);
  if (t?.gm) parts.push(`<p><strong>GM note.</strong> ${esc(t.gm)}</p>`);
  if (note) parts.push(`<p><em>Curator's note: ${esc(note)}</em></p>`);
  return parts.join('\n');
}

/** Is this description one we shipped (so the migration may replace it)? */
export function isShippedDescription(desc) {
  const d = String(desc ?? '').trim();
  return d === '' || SHIPPED_NOTES.includes(d);
}

/**
 * Migration delta for one spell item, or null. Only a spell, only with a shipped (blank or curator-note)
 * description, only one the pack table knows by name and book — so a GM's homebrew spell stays blank.
 */
export function fixItem(item) {
  if (item?.type !== 'spell') return null;
  const desc = item?.system?.description;
  if (!isShippedDescription(desc)) return null;
  if (!SPELL_TEXT[textKey(item.name, item.system?.bookPage)]) return null;
  const note = String(desc ?? '').trim();
  return { 'system.description': describeSpell(item, { note }) };
}

export const SpellDescriptions = { SHIPPED_NOTES, citation, textKey, targetWords, drainWords, resolutionWords,
  automationWords, describeSpell, isShippedDescription, fixItem };
