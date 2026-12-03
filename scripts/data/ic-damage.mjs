/**
 * IC damage from the stat blocks — MDF pp.40-44, p.26 · TODO 292. Pure: no Foundry globals.
 *
 * Every agent IC's `Attack` utility deals **(Rating)<level> Overload** — Overload goes on the target icon's Matrix
 * Condition Monitor (MDF p.26), so it is neither Stun nor Physical. Two Black IC carry a second, **Biofeedback**
 * attack (Ripper's Nosebleed, Sparky's Killjoy): it hits the user's own track — Stun or Physical by user mode (p.26;
 * the p.27 table: Tortoise and AR immune, VR-Cold Stun, VR-Hot Physical). The book names no resistance roll; the
 * maintainer ruled **Willpower, no armour** (2026-11-30), as for dumpshock (TODO 201). Biofeedback Filtering
 * mitigates it (p.26) — named on the card for the GM, never applied.
 *
 * Before 0.10.0 the `sr3e-mdf-ic` pack carried "6L Stun"-style codes authored from the old gradings (`OLD_DAMAGE`).
 * `fixActor` is the migration: it rewrites `damage` only while it still equals that exact shipped string, so a GM's
 * edit is kept; it fills `biofeedbackDamage` only while empty.
 */

/**
 * Each agent's stat block, as printed: Attack level, other Utilities (all at the IC's Rating), Special Abilities
 * `[name, action · test]`, and `bio` = the Biofeedback attack's level and name, if any.
 */
export const BOOK = {
  'ARis':          { page: 40, level: 'L', utilities: [] },
  'Authenticator': { page: 40, level: 'L', utilities: ['Analyze'], abilities: [['Authenticate', 'Complex · Computer vs System']] },
  'Blaster':       { page: 41, level: 'L', utilities: [], abilities: [['Erosion: MPCP', 'Complex · Hacking vs Sys/Sec']] },
  'Crippler':      { page: 41, level: 'M', utilities: [] },
  'Dataworm':      { page: 41, level: 'L', utilities: ['Exploit'], abilities: [['Infiltration: Report', 'Complex · Hacking vs Sys/Sec']] },
  'Gemini':        { page: 42, level: 'L', utilities: [], abilities: [['Respawn', 'Free · top of next Combat Phase']] },
  'Hydra':         { page: 42, level: 'L', utilities: ['Exploit'], abilities: [['Infiltration: Memory Lock', 'Complex · Hacking vs Sys/Sec']] },
  'Killer':        { page: 42, level: 'S', utilities: ['Armor'] },
  'Looper':        { page: 43, level: 'L', utilities: ['Analyze', 'Smoke Screen'], abilities: [['Instance', 'Complex · Hacking vs Sys/Sec']] },
  'Mr. Medkit':    { page: 43, level: 'L', utilities: ['Medic'] },
  'Ripper':        { page: 43, level: 'L', utilities: [], bio: { level: 'L', name: 'Nosebleed' } },
  'Scrambler':     { page: 44, level: 'L', utilities: ['Encrypt'], abilities: [['Guardian', 'Complex · Computer vs System']] },
  'Sparky':        { page: 44, level: 'L', utilities: ['Analyze', 'Lock-On'], bio: { level: 'S', name: 'Killjoy' } },
  'Tar Baby':      { page: 44, level: 'L', utilities: ['Slow'], abilities: [['Corruption', 'Complex · Hacking vs Sys/Sec']] },
  'Tracker':       { page: 44, level: 'L', utilities: ['Analyze', 'Lock-On'] },
};

/** What the pack shipped before TODO 292 (all at Rating 6). */
export const OLD_DAMAGE = {
  'ARis': '6L Stun', 'Authenticator': '6L Stun', 'Blaster': '6S Stun', 'Crippler': '6M Stun', 'Dataworm': '6S Stun',
  'Gemini': '6M Stun', 'Hydra': '6M Stun', 'Killer': '6S', 'Looper': '6M Stun', 'Mr. Medkit': '6L Stun',
  'Ripper': '6D', 'Scrambler': '6M Stun', 'Sparky': '6S Stun', 'Tar Baby': '6M Stun', 'Tracker': '6L Stun',
};

const rate = r => Math.max(1, Math.floor(Number(r) || 1));

/** Find the book entry for an IC type (case-insensitive; "DataWorm" and "Data Worm" too). */
function keyOf(type) {
  const t = String(type ?? '').replace(/\s+/g, '').toLowerCase();
  return Object.keys(BOOK).find(k => k.replace(/\s+/g, '').toLowerCase() === t) ?? null;
}

export const IcDamage = {
  BOOK, OLD_DAMAGE, keyOf,

  /** The book's codes for an IC of `type` at `rating` → { damage, biofeedbackDamage, page } or null. */
  forType(type, rating) {
    const k = keyOf(type);
    if (!k) return null;
    const b = BOOK[k], r = rate(rating);
    return { damage: `${r}${b.level}`, biofeedbackDamage: b.bio ? `${r}${b.bio.level}` : '', bioName: b.bio?.name ?? '', page: b.page };
  },

  /** The stat block's attacks, utilities and abilities, as one line of text for the notes and the run card. */
  summary(type, rating) {
    const k = keyOf(type);
    if (!k) return '';
    const b = BOOK[k], d = IcDamage.forType(k, rating);
    const parts = [`Attack ${d.damage} Overload`];
    if (b.bio) parts.push(`Attack: ${b.bio.name} ${d.biofeedbackDamage} Biofeedback`);
    const utils = b.utilities.map(u => `${u}-${rate(rating)}`);
    if (utils.length) parts.push(`Utilities ${utils.join(', ')}`);
    const ab = (b.abilities ?? []).map(([n, t]) => `${n} (${t})`);
    if (ab.length) parts.push(`Special ${ab.join('; ')}`);
    return `${parts.join(' · ')} — MDF p.${b.page}`;
  },

  /**
   * Which track Biofeedback lands on for a user mode (MDF p.26-27): 'immune' | 'stun' | 'physical'.
   * Unknown or empty mode → 'stun' (the milder track; the card shows it and the GM can change it).
   */
  biofeedbackTrack(userMode) {
    const m = String(userMode ?? '').toLowerCase();
    if (m === 'vr-hot') return 'physical';
    if (m === 'ar' || m.startsWith('tortoise') || m === 'trm') return 'immune';
    return 'stun';
  },

  /** The migration delta for an IC actor, or null. Rewrites only the exact old pack string; fills an empty bio field. */
  fixActor(actor) {
    if (actor?.type !== 'ic') return null;
    const s = actor.system ?? {};
    const k = keyOf(s.icType) ?? keyOf(actor.name);
    if (!k) return null;
    const book = IcDamage.forType(k, s.rating);
    const delta = {};
    if ((s.damage ?? '').trim() === OLD_DAMAGE[k]) delta['system.damage'] = book.damage;
    if (book.biofeedbackDamage && !(s.biofeedbackDamage ?? '').trim()) delta['system.biofeedbackDamage'] = book.biofeedbackDamage;
    return Object.keys(delta).length ? delta : null;
  },
};
