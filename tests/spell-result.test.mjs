/**
 * A resisted spell that deals no damage states its result · SR3 pp.183, 196-198 — TODO 384.
 *
 * > "If the target generated the same number or more successes, the spell does not affect the target." (p.183)
 * > "If, after the Spell Resistance Test, the caster's successes do not equal or exceed the Threshold of the
 * > spell, the spell fails." (manipulations)
 */
import { SpellResult as R } from '../scripts/data/spell-result.mjs';
import { readSource as read } from './helpers/source.mjs';

export const name = 'spell-result';

export async function run(t) {
  /* ==== which spells hurt ==== */
  t.ok('Manabolt', R.isDamaging('Combat', 'Manabolt'));
  t.ok('Fireball', R.isDamaging('Elemental', 'Fireball'));
  t.ok('Clout', R.isDamaging('Telekinetic', 'Clout'));
  t.ok('Fling', R.isDamaging('Telekinetic', 'Fling'));
  for (const [c, n] of [['Control', 'Influence'], ['Illusion', 'Chaos'], ['Health', 'Heal'],
    ['Transformation', 'Petrify'], ['Telekinetic', 'Poltergeist']]) {
    t.ok(`${n} stages no damage`, !R.isDamaging(c, n));
  }

  /* ==== Thresholds ==== */
  const attrs = { willpower: 7, body: 5 };
  t.is('a control manipulation: half Willpower, round down', R.threshold('Influence', 'Control', attrs).value, 3);
  t.is('Petrify: half Body', R.threshold('Petrify', 'Transformation', attrs).value, 2);
  t.is('Ignite', R.threshold('Ignite', 'Transformation', attrs).value, 2);
  t.is('Cripple Limb', R.threshold('Cripple Limb', 'Health', attrs).value, 2);
  t.ok('Transform adds the critter difference', /critter/.test(R.threshold('Transform', 'Transformation', attrs).plus));
  t.is('an illusion has none', R.threshold('Chaos', 'Illusion', attrs), null);
  t.is('Control Fire is a Transformation: none', R.threshold('Control Fire', 'Transformation', attrs), null);
  t.is('no Body to halve: the GM works it out', R.threshold('Ignite', 'Transformation', {}).value, null);

  const three = { value: 3, label: 'half Willpower', plus: '' };
  t.is('nothing left: resisted', R.verdict(0, three), 'resisted');
  t.is('under the Threshold: fails', R.verdict(2, three), 'below');
  t.is('equal to it: takes', R.verdict(3, three), 'takes');
  t.is('no Threshold: one is enough', R.verdict(1, null), 'takes');
  t.is('unknown Threshold: stated, not judged', R.verdict(1, { value: null }), 'takes');

  /* ==== the card ==== */
  const card = R.html({ targetName: '<Bob>', spellName: 'Influence', bookPage: 'sr3.196', net: 3, threshold: three });
  t.ok('says it takes effect', /takes effect/.test(card));
  t.ok('names the Threshold', /Threshold 3/.test(card));
  t.ok('carries the spell’s own line and page', /SR3 p\.196/.test(card));
  t.ok('escapes the name', card.includes('&lt;Bob&gt;'));
  t.ok('never offers damage', !/sr-assign-damage-btn/.test(card));
  t.ok('under the Threshold it fails', /fails on/.test(R.html({ targetName: 'a', spellName: 'Influence', net: 1, threshold: three })));
  t.ok('resisted says no effect', /no effect/.test(R.html({ targetName: 'a', spellName: 'Chaos', net: 0 })));

  /* ==== call sites ==== */
  const item = read('scripts/documents/SR3EItem.js');
  const actor = read('scripts/documents/SR3EActor.js');
  t.ok('the cast flags a spell that stages no damage', /noDamage: +!\(SpellResult\.isDamaging/.test(item));
  t.ok('the resist result states it before the wound button', /\} else if \(rc\.noDamage\) \{[\s\S]{0,300}SpellResult\.html/.test(actor));
  t.ok('the flag and the name reach the roll', /noDamage: +payload\.noDamage,\s*spellName: +payload\.spellName,\s*category: +payload\.category,\s*bookPage: +payload\.bookPage,\s*\},\s*skipWoundMod/.test(actor));
  t.ok('a willing target is checked too', /_unresistedLine\(sc, tActor, attackSuccesses, `🤝/.test(actor));
}
