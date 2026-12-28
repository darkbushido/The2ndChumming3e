/**
 * Outfit components · *Cannon Companion pp.45-46* (0.10.0).
 *
 * The designer lines marked (c) in the clothing tables print FRACTIONS (a Ballistic .75 shirt). Such pieces are worn as
 * an outfit: the values of every piece worn together are added and fractions rounded down. The layering rules
 * (SR3 p.285) do not count between the pieces of one outfit; they do when the outfit, or part of it, is worn with other
 * armour. Pieces marked with an asterisk may not be worn together.
 *
 * So `combine` makes the worn pieces of one line into ONE piece, and `SR3EActor.layeredArmor` layers that with the rest.
 * A single piece worn alone is rounded down the same way — a total is always a whole number.
 *
 * The line is `system.outfit` where it is filled (a GM's own line of clothes), else read from the shipped names.
 * Pure — no Foundry.
 */

/** The lines printed with a (c): [line, its names, the pieces with an asterisk] · CC pp.46, 49. */
export const LINES = [
  { line: 'Armante "Dallas"',          re: /^Armant[eé]\s+"Dallas"/i,            exclusive: /jacket/i },
  { line: 'V-Island "Actioneer"',      re: /^V-Island\s+"Actioneer"/i,           exclusive: /jacket|long coat/i },
  { line: 'V-Island "Sleeping Tiger"', re: /^V-Island\s+"Sleeping Tiger"/i,      exclusive: null },
  { line: 'Zoé "Futura"',              re: /^Zo[eé]\s+"Futura"/i,                exclusive: /blazer|sweater/i },
];

const n = v => Math.max(0, Number(v) || 0);
// Sums of quarters and halves are exact in binary; the guard is for a houserule's tenths (.1 + .2).
const down = v => Math.floor(v + 1e-9);
const KEYS = ['ballistic', 'impact', 'poolBallistic', 'poolImpact'];

export const ArmorOutfits = {
  PAGE: 'CC pp.45-46',

  /** The outfit line an armour item belongs to, or ''. */
  lineOf(item) {
    return String(item?.system?.outfit ?? '').trim() || (LINES.find(l => l.re.test(String(item?.name ?? '')))?.line ?? '');
  },

  /**
   * The pieces with each outfit made one: `[{ name, ballistic, impact, …, accessory, outfit }]` in, the same shape out, every
   * rating a whole number. A piece with no `outfit` stays itself. `parts` on a combined piece lists what it is made of.
   */
  combine(pieces) {
    const out = [], byLine = new Map();
    for (const p of pieces ?? []) {
      const line = p.accessory ? '' : String(p.outfit ?? '');
      if (!line) { out.push({ ...p, parts: [p.name], sums: null }); continue; }
      let g = byLine.get(line);
      if (!g) { g = { ...p, parts: [], sums: {} }; byLine.set(line, g); out.push(g); }
      g.parts.push(p.name);
      for (const k of KEYS) if (p[k] !== undefined) g.sums[k] = (g.sums[k] ?? 0) + n(p[k]);
    }
    return out.map(({ sums, ...p }) => ({
      ...p,
      ...(p.parts.length > 1 ? { name: `${p.outfit} outfit (${p.parts.length} pieces)` } : {}),
      ...Object.fromEntries(KEYS.filter(k => p[k] !== undefined).map(k => [k, down(sums ? sums[k] : n(p[k]))])),
    }));
  },

  /** Warnings for the worn items: two asterisked pieces of one line at once. Said, never refused. */
  warnings(worn) {
    return LINES.filter(l => l.exclusive).flatMap(l => {
      const both = (worn ?? []).filter(i => ArmorOutfits.lineOf(i) === l.line && l.exclusive.test(String(i?.name ?? '')));
      return both.length > 1 ? [`${both.map(i => i.name).join(' and ')} cannot be worn together (CC p.46: the pieces marked *).`] : [];
    });
  },
};
