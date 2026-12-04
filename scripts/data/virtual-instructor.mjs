/**
 * Virtual Instructor chips — size, price and Availability by the book's formula · TODO 310.
 *
 * SR3 p.95 (Instruction): a virtual instructor program has a rating in the skill it teaches AND a rating in Instruction;
 * "add together the ratings of these two skills and consult the Program Size Table (p.223)", multiplier 3. Programs for
 * illegal or restricted skills "typically have twice the Street Index and an Availability of 10 or higher".
 * SR3 p.223 (Program Size Table): size in Mp = rating² × multiplier.
 * SR3 p.296 (Skillsofts and Chips): Virtual Instructor Chip — Mp × 100¥, Availability "Ratings Total/72 hrs", Street Index 1.
 *
 * Upstream (SRCG) sized each rating on its own and added the two (Gen. 3·L² + 3·I², Spec 2·L² + 3·I²): a Lev 7 / Inst 4
 * chip at 195 Mp, where the book's sum of the ratings gives 11² × 3 = 363 Mp.
 *
 * The pack's level is the SKILL rating; the Instruction rating rides with it as upstream named the rows ("Inst4Lev7":
 * Instruction = the level, at most 4 — `instructionFor`). Both chips (Gen. and Spec) take multiplier 3, as p.95 prints.
 *
 * Pure — no Foundry.
 */

/** SR3 p.95: virtual instructors have a multiplier of 3. */
export const VI_MULTIPLIER = 3;
/** SR3 p.296: Mp × 100¥. */
export const VI_PRICE_PER_MP = 100;
/** Upstream's Instruction rating for a chip of a given skill level ("Inst4Lev7"): the level, capped at 4. */
export const VI_INSTRUCTION_CAP = 4;

/** A rating as a whole number ≥ 0. */
const r = n => Math.max(0, Math.trunc(Number(n) || 0));

/** The two shipped chips (`sr3e-sr3-gear`) and their upstream skill multiplier (Gen. 3, Spec 2). */
export const VI_CHIPS = { 'Virt Instr Gen.': 3, 'Virt Instr Spec': 2 };

/**
 * The chip's plain name. ⚠ An OWNED copy is named for its level ("Virt Instr Gen. [7]" — `ModRatings.syncName`, the
 * preCreateItem hook), so an exact match missed every real chip (live check 2026-12-04: the 0.10.0 migration touched 0).
 */
export const plainName = name => String(name ?? '').replace(/\s*\[\d+\]\s*$/, '');

/** What 0.9.x shipped for a chip at `level`: upstream's Mp (skill and Instruction sized apart, then added). */
export function shippedMp(name, level) {
  const m = VI_CHIPS[VirtualInstructor.plainName(name)];
  if (!m) return null;
  const L = r(level), I = Math.min(L, VI_INSTRUCTION_CAP);
  return m * L ** 2 + 3 * I ** 2;
}

const MEMORY = /(<strong>Memory:<\/strong>\s*)(\d+)(<\/p>)/;

/**
 * The 0.10.0 world migration for an owned copy (TODO 310). ⚠ **OVERWRITES**, and argues for it: the copy's `cost` is
 * rewritten ONLY while it still equals what this system shipped for its level (upstream's Mp × 100), and the
 * description's "Memory: N" only while N is the shipped Mp — a GM's own price or text is left. Availability and Street
 * Index did not change (upstream already had the ratings total). A second run finds the new figures and does nothing.
 * @returns {object|null} an update, or null
 */
export function fixItem(item) {
  if (item?.type !== 'gear') return null;
  const name = VirtualInstructor.plainName(item.name);
  if (!(name in VI_CHIPS)) return null;
  const level = r(item.system?.rating) || 1;
  const old = shippedMp(name, level);
  const now = VirtualInstructor.forLevel(level);
  const up = {};
  if (Number(item.system?.cost) === old * VI_PRICE_PER_MP && old * VI_PRICE_PER_MP !== now.cost) up['system.cost'] = now.cost;
  const desc = String(item.system?.description ?? '');
  const m = MEMORY.exec(desc);
  if (m && Number(m[2]) === old && old !== now.mp) up['system.description'] = desc.replace(MEMORY, `$1${now.mp}$3`);
  return Object.keys(up).length ? up : null;
}

/** Is this one of the Virtual Instructor chips? */
export const isChip = item => item?.type === 'gear' && VirtualInstructor.plainName(item?.name) in VI_CHIPS;

/**
 * The chip's Instruction rating (TODO 352): `system.instruction` when set, else what its level was priced at
 * (`instructionFor` — so a chip from before the field keeps its price).
 */
export const instructionOf = item => {
  const v = item?.system?.instruction;
  return v === null || v === undefined || v === '' ? Math.min(r(item?.system?.rating) || 1, VI_INSTRUCTION_CAP) : r(v);
};

/**
 * The update that prices a chip at skill `rating` and Instruction `instruction` (TODO 352): rating, instruction, cost,
 * Availability and the description's "Memory: N". Street Index is left (a restricted skill's is set by hand, p.95).
 */
export function change(item, { rating = item?.system?.rating, instruction = instructionOf(item) } = {}) {
  const v = VirtualInstructor.price({ skill: r(rating) || 1, instruction });
  const up = { 'system.rating': r(rating) || 1, 'system.instruction': r(instruction), 'system.cost': v.cost, 'system.availability': v.availability };
  const desc = String(item?.system?.description ?? '');
  if (MEMORY.test(desc)) up['system.description'] = desc.replace(MEMORY, `$1${v.mp}$3`);
  return up;
}

/** A plain copy of a chip's data with `change` applied — 🛒 Buy gear's delivery. Pure: `data` is not touched. */
export function withInstruction(data, instruction) {
  const out = { ...data, system: { ...(data?.system ?? {}) } };
  for (const [k, v] of Object.entries(change(data, { instruction }))) out.system[k.slice('system.'.length)] = v;
  return out;
}

export const VirtualInstructor = {
  /** The Instruction rating a pack level carries (upstream's "Inst<I>Lev<L>" rows). */
  instructionFor(level) { return Math.min(r(level), VI_INSTRUCTION_CAP); },

  /** SR3 p.223: Program Size = rating² × multiplier. */
  programSize(rating, multiplier = VI_MULTIPLIER) { return r(rating) ** 2 * r(multiplier); },

  /**
   * Everything the book prices from the two ratings.
   * @param {{ skill: number, instruction: number, restricted?: boolean }} p
   * @returns {{ total: number, mp: number, cost: number, availability: string, streetIndex: string }}
   */
  price({ skill, instruction, restricted = false }) {
    const total = r(skill) + r(instruction);
    const mp = VirtualInstructor.programSize(total);
    const avail = restricted ? Math.max(10, total) : total;
    return {
      total, mp,
      cost: mp * VI_PRICE_PER_MP,
      availability: `${avail}/72hrs`,
      streetIndex: restricted ? '2' : '1',
    };
  },

  /** The pack row for a chip at skill `level` (Instruction by `instructionFor`). */
  forLevel(level) {
    return VirtualInstructor.price({ skill: level, instruction: VirtualInstructor.instructionFor(level) });
  },

  shippedMp,
  fixItem,
  isChip,
  plainName,
  instructionOf,
  change,
  withInstruction,
};
