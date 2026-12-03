/**
 * A prepacked clip's Concealability · SR3 p.281.
 *
 * The Ammunition table is "Per 10 Shots", and its footnote reads "-1 Concealability per extra 10 rounds of ammo". The
 * maintainer ruled (0.9.2 rules check) that it applies to every generated "N-Rnd Clip (Type)" row: a 20-round clip of an
 * 8 is 7, a 35-round one 6. Upstream repeats the per-10 figure on every clip, so 0.9.1 and earlier shipped it uncorrected.
 * Pure — the gear builder (`tools/build-default-gear.mjs`) and the 0.9.2 world migration share it.
 */
const GENERATOR = 'build-default-gear';
const CLIP = /^(\d+)\s*-?\s*rnd\s+clip\s*\(/i;

/** How many points the footnote takes off a clip of `rounds`. */
export const penalty = rounds => Math.floor(Math.max(0, Number(rounds) - 10) / 10);

/** The clip's Concealability from the table's per-10 figure. A blank or non-numeric cell is kept as it is. */
export function clipConceal(per10, rounds) {
  const s = String(per10 ?? '').trim();
  if (!/^-?\d+$/.test(s)) return String(per10 ?? '');
  return String(Number(s) - penalty(rounds));
}

/**
 * World migration: correct an owned copy of a generated clip.
 * ⚠ **This OVERWRITES, and argues for it:** only an item the gear builder made (its `generatedBy` flag), named
 * "N-Rnd Clip (…)" with 20 or more rounds, holding a numeric figure, and WITHOUT the `clipConceal` flag. The 0.9.2 builder
 * stamps that flag on every corrected pack clip, so a copy dragged from a 0.9.2 pack is never corrected twice, and the
 * update stamps it too (idempotent). A GM who retyped an old copy's figure loses it — the accepted cost; a non-numeric one
 * is left. Returns an update object, or null.
 */
export function fixItem(item) {
  if (item?.type !== 'ammunition') return null;
  if (item.flags?.The2ndChumming3e?.generatedBy !== GENERATOR) return null;
  const n = CLIP.exec(String(item.name ?? ''))?.[1];
  if (!n || penalty(n) < 1) return null;
  const cur = String(item.system?.concealability ?? '').trim();
  if (!/^-?\d+$/.test(cur)) return null;
  if (item.flags?.The2ndChumming3e?.clipConceal) return null;
  return { 'system.concealability': clipConceal(cur, n), 'flags.The2ndChumming3e.clipConceal': true };
}

export const ClipConceal = { penalty, clipConceal, fixItem };
