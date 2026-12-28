/**
 * What a Nullsheen character spent at creation, and the foci it bought · SR3 pp.60-63. Pure — no Foundry.
 *
 * ⚠ The generator never writes what was spent: `chargenCash` stays the priority's whole sum and `cashSpent` stays 0, so an importer that
 * subtracts the two hands every new character their full starting money on top of their gear (found with the maintainer's own table,
 * 2026-12-24). The spending is added up here from the lists, as the generator's own screen does, with ONE difference:
 *
 *  - **Contacts** · p.61, p.62: the first two Level 1 contacts are free, more cost 5,000¥, Level 2 10,000¥, Level 3 200,000¥. The generator
 *    goes by the row's hidden `Type` instead (a row deleted and added again is charged 5,000¥ even when it is one of the free two) and
 *    charges Level 2 whatever its type. Here the book's two are free, and so is what an Edge gives: a Level 1 for each Extra Contact,
 *    a Level 2 for Friends in High Places.
 *
 * Nothing is refused: the sum left is what the sheet gets, and `lines` says how it was reached. p.63's "keep a tenth, plus 3D6 × 100¥" is
 * said to the GM, not applied.
 */
import { expandCyberwareName } from './cyberware-names.js';
import { GoodKarma } from './karma-uses.mjs';
import { ModRatings } from './mod-ratings.mjs';
import { SpellBookFixes } from './spell-book-fixes.mjs';
import { SpellCategories } from './spell-categories.mjs';
import { parseMods } from '../SR3EMods.js';

const num = v => { const n = Number.parseFloat(String(v ?? '').replace(/,/g, '')); return Number.isFinite(n) ? n : 0; };
const str = v => String(v ?? '');
const list = v => (Array.isArray(v) ? v : []);
const yen = n => `${Math.round(n).toLocaleString('en-US')}¥`;

export const CONTACT_COST = Object.freeze({ 1: 5000, 2: 10000, 3: 200000 });
export const SPELL_POINT_COST = 25000;
/** The generator's nuyen per program size step, by rating (Dashboard.js `ProgramCosts`). */
const PROGRAM_RATE = r => (r <= 3 ? 100 : r <= 6 ? 200 : r <= 9 ? 500 : 1000);

export const NullsheenChargen = {
  /** What the contacts cost by the book, given the Edges: `{ cost, free, paid }`. */
  contacts(contacts, edges = []) {
    const has = id => list(edges).filter(e => str(e?.id) === id || str(e?.name).toLowerCase() === id.replace(/-/g, ' ')).length;
    const free = { 1: 2 + has('extra-contact'), 2: has('friends-in-high-places') ? 1 : 0, 3: 0 };
    let cost = 0, given = 0, paid = 0;
    for (const c of list(contacts)) {
      const level = Math.min(3, Math.max(1, Math.trunc(num(c?.Level ?? c?.level)) || 1));
      if (free[level] > 0) { free[level]--; given++; } else { cost += CONTACT_COST[level]; paid++; }
    }
    return { cost, free: given, paid };
  },

  /** Everything bought at creation: `{ gear, contacts, spellPoints, total, contactInfo }`. */
  spent(cj) {
    const sum = (rows, f = r => num(r?.Cost)) => list(rows).reduce((s, r) => s + f(r), 0);
    const each = r => num(r?.Cost ?? r?.cost) * Math.max(1, num(r?.Amount) || 1);
    const ride = v => num(v?.$Cost ?? v?.Cost) + sum(v?.options, o => num(o?.$Cost));
    const deck = d => num(d?.Cost) + sum(d?.ProgramsInStorage, p => num(p?.Rating) ** 2 * num(p?.Multiplyer) * PROGRAM_RATE(num(p?.Rating)));
    const gear = sum(cj?.gear, each) + sum(cj?.weapons, each) + sum(cj?.cyberware) + sum(cj?.bioware) + sum(cj?.foci)
      + sum(cj?.decks, deck) + sum(cj?.vehicles, ride) + sum(cj?.drones, ride)
      + sum(cj?.customVehicles, v => num(v?.estimatedCost)) + sum(cj?.customWeapons, w => num(w?.estimatedCost ?? w?.finalCost))
      + sum(cj?.customDecks, d => num(d?.estimatedCost));
    const contactInfo = NullsheenChargen.contacts(cj?.contacts, cj?.edges);
    const spellPoints = Math.max(0, num(cj?.purchasedSpellPoints)) * SPELL_POINT_COST;
    return { gear, contacts: contactInfo.cost, spellPoints, total: gear + contactInfo.cost + spellPoints, contactInfo };
  },

  /**
   * The nuyen the sheet starts with: `{ nuyen, counted, over, note }`. A file that DOES say what was spent (`cashSpent`), or one this system
   * exported (`purseIsNet`: its `chargenCash` is what is in the purse now), is taken at its word. `over` is what was spent past the budget.
   */
  purse(cj) {
    const budget = num(cj?.chargenCash), cash = num(cj?.cash);
    if (num(cj?.cashSpent) > 0 || cj?.purseIsNet) {
      return { nuyen: Math.trunc(Math.max(0, budget - num(cj?.cashSpent)) + cash), counted: false, over: 0, note: '' };
    }
    const s = NullsheenChargen.spent(cj);
    const left = budget - s.total;
    const parts = [`gear ${yen(s.gear)}`];
    if (s.contacts) parts.push(`contacts ${yen(s.contacts)}`);
    if (s.spellPoints) parts.push(`Spell Points ${yen(s.spellPoints)}`);
    const sum = `spent ${yen(s.total)} of ${yen(budget)} (${parts.join(', ')})`;
    return {
      nuyen: Math.trunc(Math.max(0, left) + cash), counted: true, over: Math.max(0, -left),
      note: left < 0 ? `⚠ ${sum} — ${yen(-left)} over the starting money (SR3 p.60).`
        : `${sum}; ${yen(left)} unspent is on the sheet. By the book a new character keeps a tenth (${yen(Math.floor(left / 10))}) plus 3D6 × 100¥ (SR3 p.63) — the GM sets it.`,
    };
  },

  /** The kind of a generator focus by its name. "Anchoring Focus, Expendable" puts the word the other way round from ours. */
  focusKind(name) {
    const n = str(name);
    if (/anchor/i.test(n)) return /expendable/i.test(n) ? 'anchorexp' : 'anchorre';
    if (/sustaining/i.test(n)) return 'sustaining';   // sold as "Sustaining Spell Focus", which the bonding table's /spell focus/ row reads as a Specific one
    const key = GoodKarma.focusType({ type: 'gear', name: n })?.key ?? '';
    return key === 'weapon' ? '' : key;   // a weapon focus is a weapon's own tick, not a kind of gear
  },

  /** The generator's own spellings of two skills → ours, so a weapon finds its skill and the skill its category. */
  skillName(name) {
    const n = str(name).trim();
    return n === 'Unarmed Combat-SR3' ? 'Unarmed Combat' : n === 'Pole Arms:Staffs' ? 'Pole Arms' : n;
  },

  /**
   * A skill's base rating from the points bought · SR3 p.57: specializing puts the specialization 1 above the points and takes 1
   * off the base, so buying 2 gives 1 (3). The generator exports the POINTS and never lowers the base; the gap of 2 is the sheet's
   * (`CHARGEN_SPEC_GAP`). Lowered on import by the maintainer's ruling, 2026-12-28.
   *
   * ⚠ Not for our own export (`purseIsNet`): its rating is already the sheet's, and every trip out and back would take another 1.
   * ⚠ Bought at 1 stays 1: no base starts at 0. `CreationCheck` says so.
   */
  baseRating(cj, bought, specialization) {
    const n = Math.trunc(num(bought));
    return !str(specialization).trim() || cj?.purseIsNet || n <= 1 ? n : n - 1;
  },

  /**
   * An implant's or adept power's own effect: the export's `Mods` string ("+4RCT,+2INI") as the item's bonus fields, and the level its name
   * carries ("Imp. Reflexes Level 2") in the level field. ⚠ The importer kept only the string, which nothing reads for these — so imported
   * Wired Reflexes, Muscle Replacement or Improved Reflexes gave no Reaction, Strength or Initiative at all (found 2026-12-24).
   *
   * ⚠ The generator shortens 177 implant names ("Vehicle Ctrl Rig [2]", "H.Razor, Retract"). Every rule that knows an implant by name looks
   * for the book's wording, so the name is expanded here as the 0.5.x migration did, with the original kept in `srcgName` (TODO 130).
   */
  augment(doc) {
    const out = { ...doc, system: { ...doc.system, ...parseMods(doc?.system?.mods).bonuses } };
    if (['cyberware', 'bioware'].includes(doc?.type)) {
      const full = NullsheenChargen.fullName(doc);
      if (full) { out.system.srcgName = doc.name; out.name = full; }
    }
    for (const [path, v] of Object.entries(ModRatings.renameDelta(out) ?? {})) {
      if (path === 'name') out.name = v; else out.system[path.slice('system.'.length)] = v;
    }
    return out;
  },

  /** The book's name for an implant still carrying the generator's short one, else ''. */
  fullName(item) {
    if (!['cyberware', 'bioware'].includes(item?.type) || item.system?.srcgName) return '';
    const full = expandCyberwareName(item.name);
    return full === str(item.name) ? '' : full;
  },

  /** A spell item from the export, with our category and the packs' corrections (`SpellBookFixes`: Clout is Stun, Ram is Touch …). */
  spell(doc, code) {
    const out = { ...doc, system: { ...doc.system, category: SpellCategories.fromExport(code, doc.name) } };
    const fix = SpellBookFixes.fixItem(out);
    if (fix) SpellBookFixes.apply(out, fix);
    return out;
  },

  /**
   * The same two faults on a character imported BEFORE this (world migration): bonuses filled only when the item has a `mods` string that
   * gives some and every one of its bonus fields is still 0, an implant's short name written out, and a spell category only where the old import could have put it.
   */
  repairItem(item) {
    const s = item?.system ?? {};
    if (item?.type === 'spell') { const category = SpellCategories.repair(item.name, s.category); return category ? { 'system.category': category } : null; }
    if (!['cyberware', 'bioware', 'adeptpower'].includes(item?.type)) return null;
    const full = NullsheenChargen.fullName(item);
    const named = full ? { name: full, 'system.srcgName': item.name } : null;
    const { bonuses } = parseMods(s.mods);
    const fields = ['bonusBod', 'bonusQui', 'bonusStr', 'bonusCha', 'bonusInt', 'bonusWil', 'bonusRea', 'bonusInitDice', 'bonusReaNotRigDeck'];
    if (!Object.keys(bonuses).length || fields.some(f => num(s[f]) !== 0)) return named;
    return { ...named, ...Object.fromEntries(Object.entries(bonuses).map(([f, v]) => [`system.${f}`, v])) };
  },

  /** `foci` rows → gear items with their Force, what they are for, and the bond (`flag` = the system's flag scope). */
  foci(cj, flag) {
    return list(cj?.foci).map(f => ({
      name: str(f?.Name ?? f?.name) || 'Focus', type: 'gear',
      system: {
        quantity: 1, rating: Math.trunc(num(f?.Force ?? f?.Rating)), cost: Math.trunc(num(f?.Cost)),
        availability: str(f?.Availability), streetIndex: str(f?.['Street Index']), bookPage: str(f?.BookPage),
        focusKind: NullsheenChargen.focusKind(f?.Name ?? f?.name),
        focusForce: Math.trunc(num(f?.Force ?? f?.Rating)),
        focusFor: str(f?.SustainedSpell || f?.Extra).trim(),
      },
      ...(str(f?.Bound).toLowerCase() === 'yes' ? { flags: { [flag]: { bonded: true } } } : {}),
    }));
  },
};
