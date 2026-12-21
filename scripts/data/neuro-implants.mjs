/**
 * Which implants are wired into the nervous system · TODO 430's follow-up (the maintainer's ruling of 2026-12-18). Pure — no Foundry.
 *
 * Cerebropathic IC's Effects Table sends some of its Stress to "a randomly determined cyberware or bioware implant that is connected to
 * the character's neurological system" (Matrix p.107). An implant carries `system.neurological` (a checkbox on its sheet, GM-editable);
 * the IC picks among the ticked ones and, when a character has none, warns and falls back to every implant.
 *
 * The book's own guides for the flag: "Most cyberware is either connected directly to the brain or wired into the nervous system"
 * (M&M p.8), but "most devices installed in a cyberlimb do not have a direct neural connection to the brain" unless they are fitted
 * with a direct neural interface (M&M pp.38, 41); and cultured bioware is "known collectively as neural bioware… usually attached to the
 * brain or neural pathways" (M&M p.71). `classify` is that judgement by category and name, used to set the flag in `packs-src` and by the
 * 0.10.0 migration for copies a world already owns. (Communications implants and cyberweapons are tagged too — the maintainer, 2026-12-20.) ⚠ It only ever SETS the flag: a GM who ticked a box by hand is never undone, and
 * one who unticked it keeps a clear box only until the next release's migration, which this deliberately does not repeat.
 */

const lower = v => String(v ?? '').toLowerCase();

/** Categories whose implants are wired to the brain or nerves by the book. */
const NEURAL_CATEGORIES = new Set(['headware', 'eyeware', 'earware', 'senseware', 'matrixware', 'rigger',
  // The maintainer's ruling of 2026-12-20, reading M&M p.8 ("most cyberware" is wired to the nerves) wide: communications implants (commlinks, radios,
  // transducers, voice modulators) and cyberweapons (hand blades, spurs, razors, cyberguns) are tagged too. A cyberlimb's built-in weapon or comm
  // unit is a Cyberlimb Mod and stays clear (M&M pp.38, 41).
  'communications', 'cyberweapons']);

/** Within these, the exceptions: nothing in them is wired (a bomb in the skull, a cosmetic eye, a tooth). */
const NOT_WIRED = /cosmetic|protective cover|cranial bomb|tooth compartment|compartment|bone lac|dermal|filter:|autoinject|air tank|tracheal|lockpick|scanner|fingerprint|body plating/i;

/** Bodyware that IS wired: reflexes, skill and gun links, the neural hardware (M&M pp.8, 13-20). */
const WIRED_BODYWARE = /reflex|move-by-wire|skillwire|smartlink|range finder|reaction enhancer|muscle replacement|balance (tail|augmentor)|jolt-alert|^eye display|\bSPU\b/i;

/** A whole cyberlimb, or the Strength / Quickness enhancements in one, is nerve-controlled; a peg leg or a mod is not. */
const WIRED_LIMB = /cyber\s?(arm|leg|foot|forearm|foreleg|hand|skull|torso)|strength enhancement|quickness|hook hand|kid stealth|smartlink/i;

export const NeuroImplants = {
  PAGES: 'Matrix p.107; M&M p.8, p.38',

  /** Is this implant, by the book's category and name, wired into the nervous system? Takes an item or `{ type, name, system }`. */
  classify(item) {
    const type = item?.type;
    const sys = item?.system ?? {};
    const name = String(item?.name ?? '');
    if (type === 'bioware') return lower(sys.biowareCategory ?? sys.category) === 'cultured' || /cerebral booster|synaptic accelerator/i.test(name);
    if (type !== 'cyberware') return false;
    const cat = lower(sys.cyberwareCategory);
    if (NOT_WIRED.test(name)) return false;
    if (cat === 'cyberlimb mods') return /direct neural interface/i.test(name);
    if (cat === 'cyberlimbs') return WIRED_LIMB.test(name);
    if (cat === 'bodyware') return WIRED_BODYWARE.test(name);
    if (NEURAL_CATEGORIES.has(cat)) return true;
    return /neural|cybereyes/i.test(name);
  },

  /** Is the box ticked? Reads with `?? false` — an implant made before the field existed has none. */
  isNeurological: item => item?.system?.neurological === true,

  /**
   * The implants cerebropathic IC may pick among. → `{ items, fellBack }`: the ticked ones, or — when none is ticked — every
   * implant with `fellBack: true`, so the card can warn that the choice was among all of them.
   */
  pool(implants) {
    const all = [...(implants ?? [])].filter(i => i && (i.type === 'cyberware' || i.type === 'bioware'));
    const wired = all.filter(NeuroImplants.isNeurological);
    return wired.length ? { items: wired, fellBack: false } : { items: all, fellBack: all.length > 0 };
  },

  /** Migration delta for one item: `{ 'system.neurological': true }` when the book says it is wired and the box is clear, else null. Idempotent. */
  fixItem(item) {
    if (!item || (item.type !== 'cyberware' && item.type !== 'bioware')) return null;
    if (NeuroImplants.isNeurological(item)) return null;
    return NeuroImplants.classify(item) ? { 'system.neurological': true } : null;
  },
};
