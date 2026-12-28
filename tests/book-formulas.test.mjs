/**
 * Prices by formula (0.10.0; the maintainer, 2026-12-27: "Work it out for me"): the box that turns an Mp or another item's
 * price into the cost, the Rating-priced gear as Levels, armour that weighs "13 + Body", and the bike gyro's 25%.
 * Each figure is the book's own formula worked by hand.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { BookFormulas, FORMULAS } from '../scripts/data/book-formulas.mjs';
import { ModRatings } from '../scripts/data/mod-ratings.mjs';
import { ArmorMods } from '../scripts/data/armor-mods.mjs';
import { CarriedLoad } from '../scripts/data/carried-load.mjs';
import { VehicleMods } from '../scripts/data/vehicle-mods.mjs';

export const name = 'book-formulas';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

export async function run(t) {
  const it = (type, n, system = {}) => ({ name: n, type, system });
  const price = (i, n) => BookFormulas.fields(i, n)?.cost;

  t.is('Skillwires [3] with 27 Mp: 3 × 27 × 500 (SR3 p.302)', price(it('cyberware', 'Skillwires [3] MP->', { rating: 3 }), 27), 40500);
  t.eq('300 Mp of headware memory: 45,000¥ and Essence 1 (SR3 p.298)', BookFormulas.fields(it('cyberware', 'Memory (Varies)'), 300), { cost: 45000, essenceCost: 1 });
  t.is('a 1,500¥ device built in: 6,000¥ (SR3 p.303)', price(it('cyberware', 'Builtin Device'), 1500), 6000);
  t.is('a repair unit for a 55,000¥ implant: 5,500¥ (M&M p.92)', price(it('cyberware', 'Nano Cyberware Repair Unit-> 1'), 55000), 5500);
  t.is('a gland for a 50¥ dose: 35,000¥ (M&M p.65)', price(it('bioware', 'Chemical Gland template'), 50), 35000);
  t.is('100 Mp off line: 550¥ (Matrix p.169)', price(it('gear', 'Off-Line Storage (per Mp)'), 100), 550);
  t.is('a mine with a 30¥ grenade: 300¥ (CC p.42)', price(it('ammunition', 'Anti-Personnel Mine'), 30), 300);
  t.is('gel packs for a 900¥ jacket: 3,600¥ more, five times in all (CC p.53)', price(it('gear', 'Gel Packs (See Rules) (Armor)'), 900), 3600);

  t.is('an ordinary item has no formula', BookFormulas.of(it('gear', 'Medkit')), null);
  t.is('…nor another type of the same name', BookFormulas.of(it('gear', 'Builtin Device')), null);
  t.eq('nothing typed, or not a number, prices nothing', ['', null, 'x', -1].map(v => BookFormulas.fields(it('cyberware', 'Builtin Device'), v)), [null, null, null, null]);

  // The number is read back from the price, so nothing extra is stored.
  t.is('the box reads its number back from the price', BookFormulas.inputOf(it('cyberware', 'Memory (Varies)', { cost: 45000 })), 300);
  t.is('…from the ungraded price of a graded implant', BookFormulas.inputOf(it('cyberware', 'Memory (Varies)', { cost: 90000, costBase: 45000 })), 300);
  t.is('…blank when nothing was entered', BookFormulas.inputOf(it('cyberware', 'Memory (Varies)', { cost: 0 })), null);
  t.is('…blank for a gland still at its flat price', BookFormulas.inputOf(it('bioware', 'Chemical Gland template', { cost: 30000 })), null);
  const data = it('cyberware', 'Memory (Varies)', { cost: 0, essenceCost: 0, location: 'Head' });
  t.eq('bought: price and Essence are on the new item, the rest kept', BookFormulas.apply(data, 150).system, { cost: 22500, essenceCost: 0.5, location: 'Head' });
  t.is('…and the pack data is not touched', data.system.cost, 0);

  // Every formula names something that ships, and ships at the price for "nothing entered yet".
  const docs = readdirSync(new URL('../packs-src/', import.meta.url)).filter(p => p.startsWith('sr3e-'))
    .flatMap(p => readdirSync(new URL(`../packs-src/${p}/`, import.meta.url)).filter(f => f.endsWith('.json')).map(f => JSON.parse(read(`packs-src/${p}/${f}`)).doc));
  t.eq('every formula names a shipped item, at its base price', FORMULAS.filter(f => {
    const hits = docs.filter(d => BookFormulas.of(d) === f);
    return !hits.length || hits.some(d => d.system.cost !== f.base);
  }).map(f => f.id), []);

  // ── Priced by Rating: Levels. ──
  const level = (n, l) => ModRatings.levelsOf(docs.find(d => d.name === n))?.[l];
  t.eq('a Rating 4 fingerprint scanner: 800¥, 4/72 hrs (Matrix p.169)', level('Scanner — Finger/Thumbprint (per Rating)', 4), { availability: '4/72 hrs', cost: 800 });
  t.eq('…palmprint: 1,200¥, 5/72 hrs', level('Scanner — Palmprint (per Rating)', 4), { availability: '5/72 hrs', cost: 1200 });
  t.eq('…retinal: 4,000¥, 6/72 hrs', level('Scanner — Retinal (per Rating)', 4), { availability: '6/72 hrs', cost: 4000 });
  t.is('…simlink locator: 25,000 + 4 × 5,000', level('Signal Locator — Simlink (per Rating)', 4)?.cost, 45000);
  t.eq('a Rating 3 tracker round: 900¥ (CC p.38)', level('Tracker Rnds (Standard)', 3), { availability: '3/1wk', cost: 900 });
  t.eq('no Rating-priced item is left at 0', docs.filter(d => /\(per Rating\)|^Safe Target System|^Tracker Rnds/.test(d.name) && !(d.system.cost > 0 && d.system.rating === 1)).map(d => d.name), []);

  // ── "13 + Body" kg. ──
  const heavy = docs.find(d => d.name === 'Heavy Security Armor');
  t.is('Heavy Security Armor on Body 6: 19 kg (SR3 p.284)', ArmorMods.weight(heavy, 6), 19);
  t.is('…and that is what the load counts', CarriedLoad.total([heavy], 6), 19);
  t.is('an ordinary jacket does not gain the Body', ArmorMods.weight({ system: { weight: 1.5 } }, 6), 1.5);
  t.eq('the six "+ Body" suits (SR3 p.284, CC p.51)', docs.filter(d => d.system?.weightPlusBody).map(d => `${d.name} ${d.system.weight}`).sort(),
    ['Heavy Military Armor 16', 'Heavy Security Armor 13', 'Light Military Armor 12', 'Light Security Armor 9', 'Medium Military Armor 14', 'Medium Security Armor 11']);

  t.is('bike gyro-stabilization: a quarter of the bike\'s price (R3R p.129)',
    VehicleMods.price({ name: 'Bike Gyro-Stabilization Gear (Vehicle)', type: 'vehiclemod', system: {} }, { type: 'vehicle', system: { vehicleType: 'motorcycle', cost: 12000 } }), 3000);

  // ── The wiring (sheets cannot be imported without Foundry). ──
  const sheet = read('scripts/sheets/SR3EItemSheet.js'), buy = read('scripts/SR3EPurchase.js'), actor = read('scripts/sheets/SR3EActorSheet.js');
  t.is('the item sheet shows the box on ammunition, implants and gear', (sheet.match(/\$\{this\._formulaField\(\)\}/g) ?? []).length, 3);
  t.ok('…wired', /\.book-formula-input'\)\s*\?\.addEventListener\('change', ev => SR3EItemSheet\._onFormulaChange/.test(sheet));
  t.ok('…and it never submits itself', !/class="book-formula-input"[^>]*name=/.test(sheet));
  t.ok('Buy gear: the number rides on the line and is applied to the item', /formula: formulaIn\(el\), gunClass/.test(buy) && /if \(line\.formula\) data = BookFormulas\.apply\(data, line\.formula\)/.test(buy));
  t.ok('the actor sheet weighs armour on the wearer', /CarriedLoad\.total\(carried, actor\.system\?\.attributes\?\.body\?\.value/.test(actor));
  t.ok('…and the field is declared', /weightPlusBody:\s*new BooleanField/.test(read('scripts/data/ItemDataModels.js')));
}
