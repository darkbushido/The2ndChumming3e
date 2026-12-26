/**
 * Foci as items · *SR3 pp.189-191 (the Foci section), p.305 (prices); MitS pp.34-37 (a focus adds its dice once
 * over a ritual)* (TODO 369, part 1).
 *
 * A focus is a gear item. What kind it is comes from `system.focusKind` when set, else from its name (the Focus
 * Bonding Table's names, `GoodKarma.focusType`) — so a focus bought as plain gear still counts. Its Force is
 * `system.focusForce`, else the item's rating, else a number in its name. What it is FOR (a spell, a category,
 * a spirit type, the spell it sustains) is `system.focusFor`, free text. Bonded is the item flag the Karma
 * dialog already sets; **active** is `system.focusActive`; **spent** is the dice used since the turn began.
 *
 * TODO 419: Spell Defense / Dispelling / banishing-and-controlling dice, the MitS foci (spell defense, shielding,
 * centering — pp.44-45), and the focus addiction rule (MitS p.45-46). TODO 423: Force damage on a focus a spell hit
 * (SR3 p.176) — kept on the item, offered, never applied.
 *
 * ⚠ Nothing here is refused. A focus that is not bonded, not active, over the INT limit or for another spell
 * simply adds no dice and says why — the GM can override any number.
 *
 * Pure: plain data in, plain data out.
 */
import { GoodKarma } from './karma-uses.mjs';

const int = v => Math.trunc(Number(v) || 0);
const norm = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * The five kinds the book names and the expendable form, each with the tests it can add dice to.
 * `tests` ⊂ sorcery · drain · conjuring · defense (Spell Defense) · dispel. Dice are lost until the next
 * Combat Turn (spell foci, p.190) and refresh like a pool; an expendable focus never comes back.
 */
export const FOCUS_KINDS = {
  expendable: { label: 'Expendable Spell Focus', tests: ['sorcery', 'drain'],                      by: 'category', refreshes: false,
                note: 'One category; its Force goes to the Sorcery Test OR the Drain Test, not both, and it is used up (p.190).' },
  specific:   { label: 'Specific Spell Focus',   tests: ['sorcery', 'drain'],                      by: 'spell',    refreshes: true,
                note: 'One spell; its Force splits between that spell’s Sorcery and Drain Tests. Not Spell Defense or Dispelling (p.190).' },
  category:   { label: 'Spell Category Focus',   tests: ['sorcery', 'drain', 'defense', 'dispel'], by: 'category', refreshes: true,
                note: 'One category; Sorcery, Drain, Spell Defense and Dispelling against a spell of that category (p.190).' },
  spirit:     { label: 'Spirit Focus',           tests: ['conjuring', 'drain'],                    by: 'spirit',   refreshes: true,
                note: 'One type of spirit; Conjuring (summon, control, banish) and the Drain of it (p.190).' },
  power:      { label: 'Power Focus',            tests: ['sorcery', 'conjuring', 'drain', 'defense'], by: null,    refreshes: true,
                note: 'Its Force also adds to Magic for Drain Stun/Physical and the spirit Force ceiling (p.190).' },
  sustaining: { label: 'Sustaining Focus',       tests: [],                                        by: 'spell',    refreshes: true,
                note: 'Holds ONE named spell of its Force or lower with no TN cost (p.190).' },
  weapon:     { label: 'Weapon Focus',           tests: [],                                        by: null,       refreshes: true,
                note: 'A weapon; see the melee item (p.190).' },
  // MitS pp.44-45 (TODO 419). Each adds dice equal to its Force; the rest are bound by the caller's own cap.
  spelldefense: { label: 'Spell Defense Focus',  tests: ['defense'],                               by: null,       refreshes: true,
                note: 'Extra Spell Defense dice equal to its Force, never more than your Spell Pool (MitS p.45).' },
  shielding:  { label: 'Shielding Focus',        tests: ['shielding'],                             by: null,       refreshes: true,
                note: 'As a Spell Defense focus, but the dice are for shielding (MitS p.45).' },
  // MitS pp.45, 70-72 (TODO 392): an anchor focus stores a spell (`system.anchor`); it adds no dice to any test.
  anchorexp:  { label: 'Expendable Anchoring Focus', tests: [],                                    by: null,       refreshes: true,
                note: 'Stores one spell (and a detection-spell trigger) for an initiate who knows Anchoring; used up when turned off (MitS pp.45, 70-72).' },
  anchorre:   { label: 'Reusable Anchoring Focus',   tests: [],                                    by: null,       refreshes: true,
                note: 'Stores one spell (and a detection-spell trigger); the spell must be linked again after every use (MitS pp.45, 70-73).' },
  centering:  { label: 'Centering Focus',        tests: ['centering'],                             by: null,       refreshes: true,
                note: 'Extra Centering dice equal to its Force, never more than your Centering skill; it must be active (MitS p.44).' },
};

/** SR3 p.305: availability, nuyen per Force, Street Index. A weapon focus is [(Reach+1) × 100,000¥] + Force × 90,000¥. */
export const FOCUS_PRICES = {
  expendable: { perForce: 1500,   avail: '3/26 hrs', index: 1 },
  specific:   { perForce: 45000,  avail: '4/48 hrs', index: 2 },
  category:   { perForce: 75000,  avail: '5/48 hrs', index: 2 },
  spirit:     { perForce: 60000,  avail: '4/48 hrs', index: 2 },
  power:      { perForce: 105000, avail: '6/72 hrs', index: 2 },
  sustaining: { perForce: 15000,  avail: '2/48 hrs', index: 2 },
  weapon:     { perForce: 90000,  avail: '8/72 hrs', index: 2, base: 100000 },
  // Anchors: p.169 (Force × 3,000¥ expendable, × 30,000¥ reusable). A BONDED anchor costs more — Anchoring.bondedPrice.
  anchorexp:  { perForce: 3000,   avail: '4/48 hrs', index: 2 },
  anchorre:   { perForce: 30000,  avail: '5/48 hrs', index: 2 },
  // MitS p.169, the Magical Gear Table.
  spelldefense: { perForce: 75000, avail: '5/48 hrs', index: 2 },
  shielding:    { perForce: 95000, avail: '6/72 hrs', index: 2 },
  centering:    { perForce: 75000, avail: '5/48 hrs', index: 2 },
};

const SUBTYPES_OF_MANIPULATION = ['control', 'elemental', 'telekinetic', 'transformation'];

export const Foci = {
  KINDS: FOCUS_KINDS,
  PRICES: FOCUS_PRICES,

  /** The kind a focus item is, or null. `item` = `{ name, type, system }`. */
  kindOf(item) {
    const k = item?.system?.focusKind;
    if (k && FOCUS_KINDS[k]) return k;
    return GoodKarma.focusType(item)?.key ?? null;
  },

  /** A focus's Force: stored, else the item's rating (`rating`), else a number in its name; 0 when unknown. */
  forceOf(item, rating = null) {
    const stored = int(item?.system?.focusForce);
    if (stored > 0) return stored;
    return int(GoodKarma.focusForce(item, rating));
  },

  /**
   * The focus as the rules see it. `bonded` comes from the caller (the item flag, or `focusActive` for a weapon
   * focus, which has always been "bonded and ready" in one tick).
   */
  read(item, { bonded = false, rating = null } = {}) {
    const kind = Foci.kindOf(item);
    if (!kind) return null;
    const force = Foci.forceOf(item, rating);
    return {
      id: item.id ?? '', itemId: item.id ?? '', stack: 0, ownBonded: !!bonded,
      name: item.name ?? '', kind, force,
      target: String(item.system?.focusFor ?? '').trim(),
      bonded: !!bonded,
      active: !!item.system?.focusActive,
      spent: Math.max(0, int(item.system?.focusSpent)),
      loss: Math.max(0, int(item.system?.focusForceLoss)),      // Force a spell took off it (p.176, TODO 423)
      hurtAt: int(item.system?.focusHurtAt),                   // the Combat Turn it was last hit
      destroyed: !!item.system?.focusDestroyed,                // Deadly: the enchantment is gone
      anchor: item.system?.anchor ?? {},                       // an anchoring focus's stored spell (MitS pp.70-72, TODO 392)
    };
  },

  /**
   * Every purpose of an item, as separate foci (TODO 425, MitS pp.44-45): the item's own kind first (id = the item's), then each
   * entry of `system.focusStack` (`{ kind, force, for, spent, bonded }`, id `<item>#<n>`). They share the item's active tick, damage
   * and destruction; each carries its own dice spent and bond. "The focus cannot be used until it is completely bonded", so
   * every facet's `bonded` is true only when ALL are — `ownBonded` keeps the function's own tick.
   */
  readAll(item, { bonded = false, rating = null } = {}) {
    const first = Foci.read(item, { bonded, rating });
    if (!first) return [];
    const extras = (Array.isArray(item?.system?.focusStack) ? item.system.focusStack : [])
      .map((s, i) => ({ s, i }))
      .filter(({ s }) => FOCUS_KINDS[s?.kind] && int(s?.force) > 0)
      .map(({ s, i }) => ({
        ...first, id: `${first.id}#${i + 1}`, stack: i + 1, kind: s.kind, force: int(s.force), target: String(s.for ?? '').trim(),
        spent: Math.max(0, int(s.spent)), ownBonded: !!s.bonded, bonded: false,
      }));
    if (!extras.length) return [first];
    const complete = !!first.bonded && extras.every(e => e.ownBonded);
    return [first, ...extras].map(f => ({ ...f, bonded: complete }));
  },

  /** The Force it has now: its Force less what a spell took off it (p.176). A destroyed focus has none. */
  currentForce: f => (!f || f.destroyed) ? 0 : Math.max(0, int(f.force) - Math.max(0, int(f.loss))),

  /**
   * What a stacked focus resists a spell with (TODO 427, the maintainer 2026-12-15): its HIGHEST Force. The primary facet carries
   * `stackMax` (set by `SR3EFoci.list`); a plain focus has none and resists with its own Force. Less what a spell has taken off it; none once destroyed.
   */
  highestForce: facets => Math.max(0, ...(facets ?? []).map(f => int(f?.force))),
  resistForce: f => (!f || f.destroyed) ? 0 : Math.max(0, int(f.stackMax ?? f.force) - Math.max(0, int(f.loss))),

  /** Dice still available this turn: Force less what was spent; an expendable focus is gone once spent. */
  available(f) {
    return f ? Math.max(0, Foci.currentForce(f) - Math.max(0, int(f.spent))) : 0;
  },

  /** Working = bonded AND active (p.189: bonded before use, activated before it works). */
  working: f => !!f && f.bonded && f.active && !f.destroyed,

  /** Why a focus is not helping, or '' when it is. */
  idleReason(f) {
    if (!f) return '';
    if (f.destroyed) return 'its enchantment was destroyed (p.176)';
    if (!f.bonded && f.ownBonded) return 'a function of this stacked focus is not bonded yet — it works only when completely bonded (MitS p.45)';
    if (!f.bonded) return 'not bonded — bond it with Karma first (p.189)';
    if (!f.active) return 'not active — a Simple Action to activate (p.190)';
    if (!(f.force > 0)) return 'Force unknown — set it on the item';
    return '';
  },

  /** How many foci can be active at once: Intelligence (p.190). Shown, never enforced. */
  activeLimit: intelligence => Math.max(0, int(intelligence)),
  // One item is one focus however many purposes it stacks (TODO 425): count the items, not the facets.
  activeCount: foci => new Set((foci ?? []).filter(f => f?.active && f.kind !== 'weapon').map(f => f.itemId || f.id)).size,
  overLimit: (foci, intelligence) => Foci.activeCount(foci) > Foci.activeLimit(intelligence),

  /** Does a "for" text cover this spell category? Manipulation covers its four subtypes. */
  categoryCovers(target, spellCategory) {
    const t = norm(target), c = norm(spellCategory);
    if (!t || !c) return false;
    if (t.split(' ').includes(c) || t === c) return true;
    return SUBTYPES_OF_MANIPULATION.includes(c) && t.split(' ').includes('manipulation');
  },
  spellMatches(target, spellName) {
    const t = norm(target), s = norm(spellName);
    return !!t && !!s && (t === s || t.includes(s) || s.includes(t));
  },
  /** A spirit focus names a type ("water elemental", "desert spirit"); match on the words either way. */
  spiritMatches(target, spirit = {}) {
    const t = norm(target);
    if (!t) return false;
    const hay = [spirit.typeKey, spirit.label].map(norm).filter(Boolean);
    return hay.some(h => h === t || h.includes(t) || t.includes(h));
  },

  /**
   * The foci that can add dice to `test`, each with its available dice.
   * test = `{ kind: 'sorcery'|'drain'|'conjuring'|'defense'|'dispel'|'shielding'|'centering', spell?: {name, category}, spirit?: {typeKey, label}, cap? }`.
   * Banishing and controlling are Conjuring Tests (p.190): pass `kind: 'conjuring'` with the spirit.
   * Only working foci count; `idle` lists the ones that would apply but are not bonded/active.
   */
  eligible(foci, test = {}) {
    const out = [], idle = [];
    for (const f of foci ?? []) {
      const def = FOCUS_KINDS[f?.kind];
      if (!def || !def.tests.includes(test.kind)) continue;
      let applies;
      if (def.by === 'spell')    applies = Foci.spellMatches(f.target, test.spell?.name);
      else if (def.by === 'category') applies = Foci.categoryCovers(f.target, test.spell?.category);
      else if (def.by === 'spirit')   applies = Foci.spiritMatches(f.target, test.spirit);
      else applies = true;
      if (!applies) continue;
      if (!Foci.working(f)) { idle.push({ ...f, why: Foci.idleReason(f) }); continue; }
      let dice = Foci.available(f);
      // MitS p.44-45: a centering focus never gives more dice than the Centering skill; a spell defense or
      // shielding focus never more than the Spell Pool. The cap comes from the caller (`test.cap`).
      if (['centering', 'spelldefense', 'shielding'].includes(f.kind) && test.cap != null) dice = Math.min(dice, Math.max(0, int(test.cap)));
      if (dice > 0) out.push({ ...f, dice });
    }
    return { usable: out, idle };
  },

  /** An allocation `{ id: dice }` clamped to what each focus has, and an expendable one to a single test. */
  clamp(usable, wanted = {}) {
    const alloc = {};
    let total = 0;
    for (const f of usable ?? []) {
      const n = Math.max(0, Math.min(int(wanted[f.id]), f.dice));
      if (n > 0) { alloc[f.id] = n; total += n; }
    }
    return { alloc, total };
  },

  /**
   * The Magic a power focus adds — for Drain Stun/Physical and the spirit Force ceiling only (p.190); it is NOT
   * added to the Magic Attribute itself here (that is the magician adept's Magical Power, TODO 397). Working only.
   */
  powerMagic: foci => (foci ?? []).filter(f => f?.kind === 'power' && Foci.working(f)).reduce((s, f) => s + int(f.force), 0),

  /** A magician adept's power-focus Magic for Magical Skills (MitS p.24, TODO 418): the typed number is the GM's override; else the bonded, active power foci. */
  powerFocusFor: (typed, foci) => (int(typed) > 0 ? int(typed) : Foci.powerMagic(foci)),

  /** The largest spirit Force that can be summoned: twice Magic (p.188), with a power focus's Force in Magic. */
  maxSpiritForce: (magic, powerMagic = 0) => 2 * (Math.max(0, int(magic)) + Math.max(0, int(powerMagic))),

  /** Drain is Physical when the Force is above Magic — and a power focus's Force counts as Magic (p.190). */
  drainMagic: (magic, powerMagic = 0) => Math.max(0, int(magic)) + Math.max(0, int(powerMagic)),

  /**
   * Could an active sustaining focus hold this spell? It holds the one named spell, of its own Force or lower (p.190).
   * Returns `{ ok, focus, reasons }`; `reasons` explains every failure so the card can say it, never refuse.
   */
  sustainCheck(foci, { name = '', force = 0 } = {}) {
    const all = (foci ?? []).filter(f => f?.kind === 'sustaining');
    if (!all.length) return { ok: false, focus: null, reasons: ['no sustaining focus on the sheet'] };
    const named = all.filter(f => !f.target || Foci.spellMatches(f.target, name));
    if (!named.length) return { ok: false, focus: null, reasons: [`no sustaining focus is set to ${name || 'this spell'}`] };
    const live = named.filter(Foci.working);
    if (!live.length) return { ok: false, focus: named[0], reasons: [`${named[0].name} is ${Foci.idleReason(named[0])}`] };
    const strong = live.find(f => f.force >= int(force));
    if (!strong) return { ok: false, focus: live[0], reasons: [`${live[0].name} is Force ${live[0].force}; the spell is Force ${int(force)} (p.190: its own Force or lower)`] };
    return { ok: true, focus: strong, reasons: [] };
  },

  /**
   * Focus addiction · MitS pp.45-46. *"Each Combat Turn in which a magician uses a total Force in foci greater than
   * twice his Magic Attribute, make a Magic Test against a target number equal to half the total Force of the active
   * foci (round down)."* Failing it is a Magic Loss check. Optional rule — the GM's. `total` counts working foci.
   * @returns {{total:number, limit:number, over:boolean, tn:number}}
   */
  addiction(foci, magic) {
    const total = (foci ?? []).filter(Foci.working).reduce((s, f) => s + Foci.currentForce(f), 0);
    const limit = 2 * Math.max(0, int(magic));
    return { total, limit, over: total > limit, tn: Math.max(2, Math.floor(total / 2)) };
  },

  /** A Magic Test with no success for the focus addiction rule calls for a Magic Loss check (p.160). */
  addictionFailed: successes => !(int(successes) >= 1),

  /**
   * SR3 p.176: damage that gets through to a focus a spell hit. Deadly destroys the enchantment; L, M and S each take
   * ONE Force, which it recovers in a Combat Turn with no further damage. `level` is the staged Level left after the Force test.
   * @returns {{ destroyed:boolean, loss:number, newLoss:number }} — `newLoss` is the total Force then missing (cumulative).
   */
  struck(f, level) {
    if (!f) return { destroyed: false, loss: 0, newLoss: 0 };
    const top = int(f.stackMax ?? f.force);
    if (level === 'D') return { destroyed: true, loss: Foci.resistForce(f), newLoss: top };
    if (level === 'L' || level === 'M' || level === 'S') {
      const loss = Foci.resistForce(f) > 0 ? 1 : 0;
      return { destroyed: false, loss, newLoss: Math.min(top, Math.max(0, int(f.loss)) + loss) };
    }
    return { destroyed: false, loss: 0, newLoss: Math.max(0, int(f.loss)) };
  },

  /**
   * Net successes of an astral-combat attack on a focus (SR3 p.176, TODO 428): the Force is reduced by that many (cumulative, never below 0).
   * @returns {{ loss:number, newLoss:number, zero:boolean }} — `zero`: no Force left, so the attacker's destruction test is due.
   */
  reduced(f, net) {
    const top = int(f?.stackMax ?? f?.force), n = Math.max(0, int(net));
    const newLoss = Math.min(top, Math.max(0, int(f?.loss)) + n);
    return { loss: newLoss - Math.max(0, int(f?.loss)), newLoss, zero: top - newLoss <= 0 };
  },

  /** The foci whose lost Force comes back at the start of this Combat Turn: hit in an EARLIER turn (p.176). */
  toRecover(foci, turn) {
    return (foci ?? []).filter(f => f && f.loss > 0 && !f.destroyed && int(f.hurtAt) !== int(turn)).map(f => f.id);
  },

  /** A row id for the target dialog: `<owner ref>|<item id>`; `parseTarget` is its inverse (null when it is no focus row). */
  targetRef: (ownerRef, itemId) => `focus|${ownerRef}|${itemId}`,
  parseTarget(value) {
    const m = /^focus\|(.+)\|([^|]+)$/.exec(String(value ?? ''));
    return m ? { ownerRef: m[1], itemId: m[2] } : null;
  },

  /** A bonded focus a spell can be cast at (p.176): bonded, with a Force, not already destroyed. Active or not — it is an astral object either way. */
  targetable: f => !!f && !f.stack && f.bonded && !f.destroyed && Foci.resistForce(f) > 0 && f.kind !== 'weapon',

  /**
   * A weapon focus in astral combat against an astral object (SR3 p.176): "add 1 die to Charisma per 2 points of Force Rating of
   * the focus (round down)." Offered at the roll; 0 for a Force of 0 or 1.
   */
  weaponAstralDice: force => Math.floor(Math.max(0, int(force)) / 2),

  /**
   * SR3 p.191: "An active weapon focus adds its Force to its owner's appropriate combat skill when wielded in combat." The dice a
   * melee weapon (`system`: isFocus, focusActive, focusForce) adds to the Attack Test's skill; 0 when it is no focus, not active, or its Force is unknown.
   */
  weaponSkillDice: system => (system?.isFocus && system?.focusActive) ? Math.max(0, int(system.focusForce)) : 0,

  /** Price, availability and Legality for a focus of this kind and Force (SR3 p.305; Force 3+ is illegal). */
  price(kind, force, reach = 0) {
    const p = FOCUS_PRICES[kind];
    const f = Math.max(0, int(force));
    if (!p || !(f > 0)) return null;
    const nuyen = (p.base ? (Math.max(0, int(reach)) + 1) * p.base : 0) + f * p.perForce;
    return { nuyen, avail: p.avail, index: p.index, legality: f >= 3 ? `${8 - f}P-T` : 'Legal' };
  },

  /** Karma to bond: the Focus Bonding Table (p.190), `perForce` × Force. Delegates to the one table. */
  bondingCost(kind, force, reach = 0) { return GoodKarma.bondingCost(kind, force, reach); },

  /** A pooled-dice refresh: which foci to clear at the start of the next Combat Turn (an expendable one never refreshes). */
  toRefresh(foci) {
    return (foci ?? []).filter(f => f && f.spent > 0 && FOCUS_KINDS[f.kind]?.refreshes).map(f => f.id);
  },

  /** One line for the sheet. */
  describe(f) {
    if (!f) return '';
    const def = FOCUS_KINDS[f.kind];
    const label = def?.label ?? 'Focus';
    const what = f.target ? ` (${f.target})` : '';
    return `${label}${what}, Force ${f.force || '?'}`;
  },
};
