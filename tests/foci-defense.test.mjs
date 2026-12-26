/**
 * TODO 419 — foci in Spell Defense, Dispelling, banishing and controlling; the MitS foci (spell defense, shielding,
 * centering — pp.44-45); focus addiction (MitS pp.45-46). The rules are pure (`Foci`); the roll sites are source-level.
 */
import { readFileSync } from 'node:fs';
import { Foci } from '../scripts/data/foci.mjs';
import { GoodKarma } from '../scripts/data/karma-uses.mjs';
import { MagicLoss } from '../scripts/data/magic-loss.mjs';

export const name = 'foci-defense';
const src = f => readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');
const item = (nm, system = {}) => ({ id: nm, name: nm, type: 'gear', system });
const live = (nm, kind, force, target = '', extra = {}) =>
  Foci.read(item(nm, { focusKind: kind, focusForce: force, focusFor: target, focusActive: true, ...extra }), { bonded: true });
const dice = (foci, test) => Foci.eligible(foci, test).usable.reduce((n, f) => n + f.dice, 0);

export async function run(t) {
  /* ── Spell Defense · SR3 p.190: a category focus or a power focus; never a specific spell focus ── */
  const spell = { name: 'Fireball', category: 'Combat' };
  const cat = live('Combat Cat', 'category', 3, 'Combat'), pow = live('Pow', 'power', 2), spec = live('Spec', 'specific', 4, 'Fireball');
  t.is('a category focus adds its Force to Spell Defense against its category', dice([cat], { kind: 'defense', spell }), 3);
  t.is('…but not against another category', dice([cat], { kind: 'defense', spell: { name: 'Heal', category: 'Health' } }), 0);
  t.is('a power focus adds its Force to Spell Defense', dice([pow], { kind: 'defense', spell }), 2);
  t.is('a specific spell focus cannot be used for Spell Defense (p.190)', dice([spec], { kind: 'defense', spell }), 0);
  t.is('category and power stack', dice([cat, pow], { kind: 'defense', spell }), 5);

  /* ── Dispelling: category only, not power (p.190) ── */
  t.is('a category focus adds to Dispelling a spell of its category', dice([cat], { kind: 'dispel', spell: { name: '', category: 'Combat' } }), 3);
  t.is('a power focus does NOT add to Dispelling', dice([pow], { kind: 'dispel', spell: { name: '', category: 'Combat' } }), 0);
  t.is('a specific spell focus cannot Dispel (p.190)', dice([spec], { kind: 'dispel', spell: { name: 'Fireball', category: 'Combat' } }), 0);
  t.is('a dispel with no category stated matches no category focus', dice([cat], { kind: 'dispel', spell: { name: '', category: '' } }), 0);

  /* ── Banishing and controlling are Conjuring Tests (p.190): the spirit focus of that type, or a power focus ── */
  const sp = live('Spirit', 'spirit', 4, 'water elemental');
  t.is('a spirit focus adds to a banish of its type', dice([sp], { kind: 'conjuring', spirit: { typeKey: 'water', label: 'Water Elemental' } }), 4);
  t.is('…not to another type', dice([sp], { kind: 'conjuring', spirit: { typeKey: 'fire', label: 'Fire Elemental' } }), 0);
  t.is('a power focus adds to any banish', dice([pow], { kind: 'conjuring', spirit: { typeKey: 'fire', label: 'Fire Elemental' } }), 2);

  /* ── The MitS foci (pp.44-45) ── */
  const sd = live('Spell Defense Focus', 'spelldefense', 4), sh = live('Shield', 'shielding', 3), ce = live('Drum', 'centering', 5);
  t.is('a spell defense focus gives its Force', dice([sd], { kind: 'defense', spell }), 4);
  t.is('…never more than the Spell Pool', dice([sd], { kind: 'defense', spell, cap: 2 }), 2);
  t.is('…and works against any spell', dice([sd], { kind: 'defense', spell: { name: 'Heal', category: 'Health' } }), 4);
  t.is('a spell defense focus is no help to Sorcery', dice([sd], { kind: 'sorcery', spell }), 0);
  t.is('a shielding focus feeds shielding only', dice([sh], { kind: 'shielding' }) + dice([sh], { kind: 'defense', spell }), 3);
  t.is('…capped at the Spell Pool', dice([sh], { kind: 'shielding', cap: 1 }), 1);
  t.is('a centering focus gives its Force, capped at the Centering skill', dice([ce], { kind: 'centering', cap: 3 }), 3);
  t.is('…uncapped when the skill is higher', dice([ce], { kind: 'centering', cap: 8 }), 5);
  const idle = Foci.read(item('Drum', { focusKind: 'centering', focusForce: 5 }), { bonded: true });
  t.is('a centering focus must be active', dice([idle], { kind: 'centering', cap: 8 }), 0);
  t.is('a spent spell defense focus has fewer dice', dice([live('S', 'spelldefense', 4, '', { focusSpent: 3 })], { kind: 'defense', spell }), 1);

  /* ── Names read as foci, and bond at the MitS cost (p.45) ── */
  t.is('"Spell Defense Focus" is its own kind, not a specific spell focus', Foci.kindOf(item('Spell Defense Focus (Rating 3)')), 'spelldefense');
  t.is('"Shielding Focus"', Foci.kindOf(item('Shielding Focus 2')), 'shielding');
  t.is('"Centering Focus"', Foci.kindOf(item('Centering Focus 2')), 'centering');
  t.is('spell defense bonds at 3 × Force', GoodKarma.bondingCost('spelldefense', 4), 12);
  t.is('shielding bonds at 4 × Force', GoodKarma.bondingCost('shielding', 4), 16);
  t.is('centering bonds at 3 × Force', GoodKarma.bondingCost('centering', 4), 12);
  t.is('MitS p.169: a spell defense focus is Force x 75,000', Foci.price('spelldefense', 3)?.nuyen, 225000);
  t.is('…a shielding focus Force x 95,000', Foci.price('shielding', 2)?.nuyen, 190000);
  t.is('…a centering focus Force x 75,000, 5/48 hrs', Foci.price('centering', 2)?.nuyen + ' ' + Foci.price('centering', 2)?.avail, '150000 5/48 hrs');

  /* ── Focus addiction · MitS p.45-46: Gus (Magic 6) ── */
  const gus = [live('S1', 'sustaining', 4), live('S2', 'sustaining', 4), live('Spirit', 'spirit', 2, 'water elemental')];
  const calm = Foci.addiction(gus, 6);
  t.ok('10 active Force is within twice Magic 6 (12): no test', !calm.over && calm.total === 10 && calm.limit === 12);
  const wild = Foci.addiction([...gus, live('Pow', 'power', 4), live('Fireball', 'specific', 3, 'Fireball')], 6);
  t.ok('17 Force is over 12', wild.over && wild.total === 17);
  t.is('the TN is half the total Force, rounded down (17 → 8)', wild.tn, 8);
  t.ok('exactly twice Magic is NOT over ("greater than twice", MitS p.45)', !Foci.addiction([live('A', 'power', 6), live('B', 'sustaining', 6)], 6).over);
  t.ok('an inactive focus is not counted', Foci.addiction([...gus, Foci.read(item('X', { focusKind: 'power', focusForce: 9 }), { bonded: true })], 6).total === 10);
  t.ok('a failed Magic Test (no success) calls for the Magic Loss check', Foci.addictionFailed(0) && !Foci.addictionFailed(1));
  t.ok('the Magic Loss card names the rule', MagicLoss.trigger('foci')?.page === 'MitS pp.45-46');

  /* ── Wiring — the roll sites ask for the dice; nothing is added unseen ── */
  const actor = src('documents/SR3EActor.js'), meta = src('SR3EMetamagic.js'), foci = src('SR3EFoci.js'), sheet = src('sheets/SR3EActorSheet.js');
  t.ok('the Spell Defense roll asks for focus dice', /kind: 'defense'[\s\S]{0,200}spellPoolTotal/.test(actor));
  t.ok('Dispel asks for category-focus dice', /kind: 'dispel'/.test(actor));
  t.ok('Banish asks for spirit/power-focus dice as a Conjuring Test', /isBanishingRoll|kind: 'conjuring',\s*\n?\s*spirit: \{ typeKey: spiritKey/.test(actor) && /spiritKey/.test(actor));
  t.ok('shielding declares a shielding focus\'s dice', /kind: 'shielding'/.test(actor));
  t.ok('Centering pre-fills the box from the centering focus', /kind: 'centering', cap: skill/.test(meta));
  t.ok('the Foci block offers the addiction Magic Test', /data-action="focusAddiction"/.test(foci) && /focusAddiction/.test(sheet));
  t.ok('addiction never rolls the Magic Loss check itself', !/new Roll\('2d6'\)/.test(foci));
}
