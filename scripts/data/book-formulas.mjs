/**
 * Prices and weights the books print as a FORMULA over a number only the buyer knows · 0.10.0.
 *
 * The maintainer, 2026-12-27: *"we need to solve how to handle formula"* → "Work it out for me". Three kinds of formula:
 *   - by the item's own Rating (scanners, tracker rounds): NOT here — each Rating is a row of the level table
 *     (`tools/data/extra-levels.json` → `MOD_RATING_TABLE`), so the Level dropdown prices it like any rated item;
 *   - by the wearer (security and military armour, "13 + Body" kg): NOT here — `system.weightPlusBody`, read by `ArmorMods.weight`;
 *   - by a number typed in — an Mp, the price of another item: HERE. The item sheet and 🛒 Buy gear show one box; the
 *     figure it gives goes into the ordinary, still editable, fields.
 *
 * Nothing is stored for the box: `inputOf` reads the number back from the price, so a price typed by hand and the box
 * cannot disagree. ⚠ `fields` returns the STANDARD grade's figures — the sheet re-applies the grade after it.
 *
 * Pure — no Foundry.
 */

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const r2 = v => Math.round(v * 100) / 100;

/** The Rating a formula multiplies by: the field, else the "[3]" in the name. */
const ratingOf = item => num(item?.system?.rating) || num(/\[(\d+)\]/.exec(String(item?.name ?? ''))?.[1]) || 1;

/**
 * `re` matches the name; `label` names the box; `text` is the book's formula; `base` + `per(item)` × the number is the price.
 * `extra` — other fields the same number sets.
 */
export const FORMULAS = [
  { id: 'skillwires', type: 'cyberware', re: /^Skillwires \[\d+\] MP\s*->/i, page: 'SR3 p.302', label: 'Largest total Mp the wires run',
    text: 'total Mp × highest chip Rating × 500¥', base: 0, per: item => 500 * ratingOf(item) },
  { id: 'memory', type: 'cyberware', re: /^Memory \(Varies\)/i, page: 'SR3 p.298', label: 'Memory (Mp)',
    text: 'Mp × 150¥; Essence Mp ÷ 300', base: 0, per: () => 150, extra: n => ({ essenceCost: r2(n / 300) }) },
  { id: 'builtin', type: 'cyberware', re: /^Builtin Device\b/i, page: 'SR3 p.303', label: "The device's normal price (¥)",
    text: "4 × the device's normal price", base: 0, per: () => 4 },
  { id: 'nanoRepair', type: 'cyberware', re: /^Nano Cyberware Repair Unit\b/i, page: 'M&M p.92', label: 'Price of the implant it repairs (¥)',
    text: "10% of the implant's price", base: 0, per: () => 0.1 },
  { id: 'chemicalGland', type: 'bioware', re: /^Chemical Gland template/i, page: 'M&M p.65', label: 'Price of one dose (¥)',
    text: '30,000¥ + 100 × the price of one dose', base: 30000, per: () => 100 },
  { id: 'offLineStorage', type: 'gear', re: /^Off-Line Storage\b/i, page: 'Matrix p.169', label: 'Storage (Mp)',
    text: '50¥ + 5¥ × Mp', base: 50, per: () => 5 },
  { id: 'mine', type: 'ammunition', re: /^Anti-Personnel Mine\b/i, page: 'CC p.42', label: 'Price of the grenade it holds (¥)',
    text: "10 × the grenade's price", base: 0, per: () => 10 },
  { id: 'gelPacks', type: 'gear', re: /^Gel Packs\b/i, page: 'CC p.53', label: "The armour's own price (¥)",
    text: "the armour's price × 5 in all, so 4 × it for the packs; +25% weight", base: 0, per: () => 4 },
];

export const BookFormulas = {
  /** The formula that prices this item (or this search entry: `{ name, type }`), or null. */
  of(item) {
    const name = String(item?.name ?? '');
    return FORMULAS.find(f => f.type === item?.type && f.re.test(name)) ?? null;
  },

  /** The fields (under `system`) for the number typed, or null when the item has no formula or the number is not one. */
  fields(item, input) {
    const f = BookFormulas.of(item);
    const n = Number(input);
    if (!f || input === '' || input === null || !Number.isFinite(n) || n < 0) return null;
    return { cost: Math.round(f.base + f.per(item) * n), ...(f.extra?.(n) ?? {}) };
  },

  /** The number the item's present price stands for, or null (nothing entered yet, or a price no number gives). */
  inputOf(item) {
    const f = BookFormulas.of(item);
    if (!f) return null;
    const cost = num(item?.system?.costBase) || num(item?.system?.cost);
    const n = r2((cost - f.base) / f.per(item));
    return cost > f.base && n > 0 ? n : null;
  },

  /** A plain copy of an item's data with the number applied. `data` is not touched. */
  apply(data, input) {
    const set = BookFormulas.fields(data, input);
    return set ? { ...data, system: { ...(data?.system ?? {}), ...set } } : data;
  },

  /** "Mp × 150¥; Essence Mp ÷ 300 (SR3 p.298)". */
  line(f) {
    return `${f.text} (${f.page})`;
  },
};
