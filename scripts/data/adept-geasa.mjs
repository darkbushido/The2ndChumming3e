/**
 * Geasa on adept powers · *Magic in the Shadows p.33* ("Adepts and Geasa"), magician adepts p.24. Pure — no Foundry.
 *
 * An adept's geas sits on POWERS, not on the character: each power carries at most one (`system.geasId`), one geas
 * may cover several powers, and the records live on the actor (`system.powerGeasa`). Three sources:
 *
 *  - **voluntary** — taken when a power is bought: the power costs 75 % (total of all levels, rounded up to the next
 *    0.25, never under 0.25). It offsets no Magic and can never be removed.
 *  - **loss** — the GM applies it to 1 point worth of powers on Magic loss. While kept it offsets the lost point.
 *    Can be shed at initiation (p.57).
 *  - **ordeal** — on the new Power Point of an initiation (p.60). Offsets like `loss`, gives no discount, never removed.
 *
 * Breaking one shuts off only the powers under it (no TN penalty, unlike a magician's geas — `geasa.mjs`); a broken
 * loss/ordeal geas also stops offsetting its Magic point. ⚠ Offered, never enforced: the player ticks "broken".
 */
import { Geasa } from './geasa.mjs';

const num = n => (Number.isFinite(Number(n)) ? Number(n) : 0);
const quarterUp = n => Math.ceil(n * 4 - 1e-9) / 4;

export const AdeptGeasa = {
  PAGE: 'MitS p.33',

  /** The kinds an adept may take: every standard geas but the full shaman's (p.32). */
  kinds() { return Geasa.STANDARD.filter(g => !g.shamanOnly); },

  list(geasa) { return Geasa.list(geasa); },

  find(geasa, id) { return id ? (AdeptGeasa.list(geasa).find(g => g.id === id) ?? null) : null; },

  /** A new record. `source`: 'voluntary' | 'loss' | 'ordeal'. */
  make(kind, note = '', source = 'voluntary') { return Geasa.make(kind, note, source); },

  /** A power's Power Points with no geas: cost, times the level of a levelled power. */
  baseCost(system = {}) {
    const level = system.hasLevels ? (num(system.level) || 1) : 1;
    return Math.round(num(system.powerCost) * level * 100) / 100;
  },

  /** 75 % of the total, rounded up to the next quarter, at least 0.25 (p.33). A free power stays free. */
  geasedCost(total) {
    const t = num(total);
    if (t <= 0) return 0;
    return Math.max(0.25, quarterUp(t * 0.75));
  },

  /** What a power costs: discounted only under a VOLUNTARY geas. */
  powerCost(system = {}, geasa = []) {
    const total = AdeptGeasa.baseCost(system);
    return AdeptGeasa.find(geasa, system.geasId)?.source === 'voluntary' ? AdeptGeasa.geasedCost(total) : total;
  },

  /** Is a geas out of force — ticked broken, or given up for good (MitS p.33, TODO 396)? */
  isBroken(g) { return !!g?.broken || !!g?.givenUp; },

  /** Is this power shut off by its broken (or surrendered) geas? */
  powerOff(system = {}, geasa = []) {
    return AdeptGeasa.isBroken(AdeptGeasa.find(geasa, system?.geasId));
  },

  /** The items with every shut-off adept power taken out; everything else passes. */
  liveItems(items, geasa = []) {
    return [...(items ?? [])].filter(i => i?.type !== 'adeptpower' || !AdeptGeasa.powerOff(i.system, geasa));
  },

  /** Does this record stand in for a lost (or ordeal) Magic point? */
  offsets(g) { return g?.source === 'loss' || g?.source === 'ordeal'; },

  /** Magic the KEPT loss/ordeal geasa put back: one each. None for the mundane. */
  magicBonus(geasa, magicBase) {
    if (num(magicBase) <= 0) return 0;
    return AdeptGeasa.list(geasa).filter(g => AdeptGeasa.offsets(g) && !AdeptGeasa.isBroken(g)).length;
  },

  /**
   * Added to the Power Point budget: the points whose geas is broken. The powers are still owned (they are only off),
   * so breaking a geas must not read as overspending.
   */
  brokenPoints(geasa, magicBase) {
    if (num(magicBase) <= 0) return 0;
    return AdeptGeasa.list(geasa).filter(g => AdeptGeasa.offsets(g) && AdeptGeasa.isBroken(g)).length;
  },

  /** Geasa held, every distinct one (the maintainer's ruling: voluntary ones count toward Willpower too). */
  held(sys = {}) { return Geasa.count(sys.geasa) + AdeptGeasa.list(sys.powerGeasa).length; },

  /** Room for another? Unaugmented Willpower (p.33). Callers warn or disable; a full roster is never trimmed. */
  room(sys = {}, willpowerBase = 0) { return AdeptGeasa.held(sys) < Geasa.max(willpowerBase); },

  /** Shed at initiation: only a loss geas. Returns the new list, or null. */
  shed(geasa, id) {
    const g = AdeptGeasa.find(geasa, id);
    if (g?.source !== 'loss' || g.givenUp) return null;
    return AdeptGeasa.list(geasa).filter(x => x.id !== id);
  },

  /** A magician adept is an adept with the Magical Power power (MitS p.22). */
  isMagicianAdept(magicType, items) {
    return magicType === 'Adept'
      && [...(items ?? [])].some(i => i?.type === 'adeptpower' && /^magical\s*power/i.test(String(i?.name ?? '').trim()));
  },

  /** Power Points available: Magic, plus bought, plus broken points, less those a magician adept traded away. */
  powerPoints({ magic = 0, bought = 0, forgone = 0, broken = 0 } = {}) {
    return Math.max(0, num(magic) + num(bought) + num(broken) - num(forgone));
  },
};
