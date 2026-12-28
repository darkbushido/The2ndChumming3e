/** Outfit components · CC pp.45-46, 49: pieces of one line add up and round down; the layering rules count only against other armour. */
import { readFileSync, readdirSync } from 'node:fs';
import { ArmorOutfits, LINES } from '../scripts/data/armor-outfits.mjs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');

export const name = 'armor-outfits';

export async function run(t) {
  const dir = new URL('../packs-src/sr3e-cc-armor/', import.meta.url);
  const docs = readdirSync(dir).map(f => JSON.parse(readFileSync(new URL(f, dir), 'utf8')).doc);
  const piece = n => { const d = docs.find(x => x.name === n); return { name: d.name, ballistic: d.system.ballistic, impact: d.system.impact, outfit: ArmorOutfits.lineOf(d) }; };
  const lay = (...p) => { const r = SR3EActor.layeredArmor(p, 6); return [r.ballistic, r.impact]; };

  t.eq('a Dallas shirt, slacks and vest: .75+.75+.5 = 2 / 0+.25+.25 → 0', lay(piece('Armante "Dallas" Shirt'), piece('Armante "Dallas" Slacks'), piece('Armante "Dallas" Vest')), [2, 0]);
  t.eq('the whole Sleeping Tiger suit: 2 / 4', lay(...['Shirt', 'Jacket', 'Slacks/Skirt', 'Vest'].map(n => piece(`V-Island "Sleeping Tiger" ${n}`))), [2, 4]);
  t.eq('one piece alone rounds down: .75 → 0', lay(piece('Armante "Dallas" Shirt')), [0, 0]);
  // Actioneer 1.5+1+1.5 = 4 / 1+.5+.5 = 2 under a 5/3 jacket: highest + half of the next (SR3 p.285).
  const suit = ['Jacket', 'Slacks', 'Shirt'].map(n => piece(`V-Island "Actioneer" ${n}`));
  t.eq('an outfit under other armour is one layer', lay(...suit, { name: 'Armor Jacket', ballistic: 5, impact: 3 }), [7, 4]);
  t.eq('pieces of two lines are layered, not added', lay({ name: 'a', ballistic: 2, impact: 2, outfit: 'A' }, { name: 'b', ballistic: 2, impact: 2, outfit: 'B' }), [3, 3]);
  t.eq('armour of no line is layered as before', lay({ name: 'a', ballistic: 5, impact: 3 }, { name: 'b', ballistic: 2, impact: 1 }), [6, 3]);
  const merged = ArmorOutfits.combine(suit);
  t.eq('the combined piece says what it is', [merged.length, merged[0].name], [1, 'V-Island "Actioneer" outfit (3 pieces)']);
  t.eq('a gel-packed figure for the Combat Pool adds up too', ArmorOutfits.combine([{ outfit: 'A', ballistic: 1.5, impact: 0, poolBallistic: 2.5, poolImpact: 0 }, { outfit: 'A', ballistic: 1.5, impact: 0, poolBallistic: 1.5, poolImpact: 0 }]).map(p => [p.ballistic, p.poolBallistic]), [[3, 4]]);

  t.is('a line typed on the item wins over the name', ArmorOutfits.lineOf({ name: 'Armante "Dallas" Vest', system: { outfit: 'My suits' } }), 'My suits');
  t.is('other clothing has no line', ArmorOutfits.lineOf({ name: 'Armante "London Fog" Count', system: {} }), '');
  t.eq('every line names shipped pieces', LINES.filter(l => docs.filter(d => l.re.test(d.name)).length < 3).map(l => l.line), []);
  t.eq('no other armour ships a fraction', docs.filter(d => (d.system.ballistic % 1 || d.system.impact % 1) && !ArmorOutfits.lineOf(d)).map(d => d.name), []);

  const worn = (...n) => ArmorOutfits.warnings(n.map(x => docs.find(d => d.name === x)));
  t.is('a jacket and a short jacket: warned (the pieces marked *)', worn('Armante "Dallas" Jacket', 'Armante "Dallas" Short Jacket').length, 1);
  t.is('a jacket and a vest: fine', worn('Armante "Dallas" Jacket', 'Armante "Dallas" Vest').length, 0);

  const src = f => readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');
  t.ok('the model keeps fractions', /ballistic:\s*new NumberField\(\{ initial: 0, min: 0 \}\)/.test(src('data/ItemDataModels.js')));
  const actor = src('documents/SR3EActor.js');
  t.is('every list handed to layeredArmor carries the line', (actor.match(/ArmorMods\.ratings\(i\), outfit: ArmorOutfits\.lineOf\(i\)/g) ?? []).length, (actor.match(/\.\.\.ArmorMods\.ratings\(i\)/g) ?? []).length);
  t.ok('the sheet shows the warning', /ArmorOutfits\.warnings\(wornItems\)/.test(src('sheets/SR3EActorSheet.js')));
}
