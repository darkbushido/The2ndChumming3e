/**
 * Belted ammunition's Availability · SR3 p.281.
 *
 * The Ammunition table is "Per 10 Shots", and its second footnote reads "Belted ammo: add rounds/100 to Availability". The
 * maintainer ruled (0.9.2 rules check) that it applies to every generated "… Belt (N)" row: the 100-round assault-cannon
 * belt is the loose rounds' 5 plus 1 = 6 (the core table prints exactly that), the AV belt of Cannon Companion p.40 is the
 * loose rounds' 16 plus 1 = 17. Upstream repeated the loose-round figure on the CC belt, so 0.9.1 and earlier shipped it
 * without the footnote. Pure — the gear builder (`tools/build-default-gear.mjs`) and the 0.9.2 world migration share it.
 */
const GENERATOR = 'build-default-gear';
const BELT = /^(.+) Belt \((\d+)\)$/;

/**
 * The belts the generator ships and the Availability of their LOOSE rounds (the footnote's base), as the 0.9.1 packs held
 * it. `tests/book-corrections-092.test.mjs` checks each against the pack's loose-round document.
 */
export const BELTS = {
  'Assault Cannon Belt (100)': '5/3days',
  'AV Assault Cannon Belt (100)': '16/2wks',
};

/** The rounds in a belt row's name ("Assault Cannon Belt (100)" → 100), or 0. */
export const beltRounds = name => Number(BELT.exec(String(name ?? ''))?.[2] ?? 0);

/** The loose rounds' row a belt's name points at ("Assault Cannon Belt (100)" → "Assault Cannon Rnds"), or null. */
export const looseName = name => { const m = BELT.exec(String(name ?? '')); return m ? `${m[1]} Rnds` : null; };

/** The footnote: the leading rating of `base` ("16/2wks") plus rounds/100 → "17/2wks". A base with no leading number is kept. */
export function beltAvailability(base, rounds) {
  const m = /^(\d+(?:\.\d+)?)(.*)$/.exec(String(base ?? '').trim());
  if (!m) return String(base ?? '');
  return `${Number((Number(m[1]) + Number(rounds) / 100).toFixed(2))}${m[2]}`;
}

/**
 * World migration: correct an owned copy of a generated belt.
 * ⚠ **This OVERWRITES, and argues for it:** only an item the gear builder made (its `generatedBy` flag), one of the belts in
 * `BELTS`, WITHOUT the `beltAvail` flag, whose Availability is still EXACTLY the loose rounds' figure the 0.9.1 pack shipped
 * — which no one chose; a GM's own figure is left. The 0.9.2 builder stamps the flag on every corrected pack belt, and the
 * update stamps it too (idempotent). The core belt already printed the footnote's result, so it is not touched.
 * Returns an update object, or null.
 */
export function fixItem(item) {
  if (item?.type !== 'ammunition') return null;
  if (item.flags?.The2ndChumming3e?.generatedBy !== GENERATOR) return null;
  const base = BELTS[String(item.name ?? '')];
  if (!base) return null;
  if (item.flags?.The2ndChumming3e?.beltAvail) return null;
  if (String(item.system?.availability ?? '') !== base) return null;
  const to = beltAvailability(base, beltRounds(item.name));
  if (to === base) return null;
  return { 'system.availability': to, 'flags.The2ndChumming3e.beltAvail': true };
}

export const BeltAvailability = { BELTS, beltRounds, looseName, beltAvailability, fixItem };
