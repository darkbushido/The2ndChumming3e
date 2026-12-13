/**
 * Detection spells · SR3 pp.182, 191-192 — TODO 230.
 *
 * > "multiply the spell's Force by the caster's Magic Attribute for the distance in meters" (p.191) · the Detection
 * > Spell Results table (p.192) · "the gamemaster, not the player, rolls the dice … secretly" · on all ones "the
 * > gamemaster lies" (p.182) · "Spell Resistance Test using Willpower" (p.191).
 */
import { DetectionSpells as D } from '../scripts/data/detection-spells.mjs';
import { SpellTarget } from '../scripts/data/spell-target.mjs';
import { readSource as read } from './helpers/source.mjs';

export const name = 'detection-spells';

export async function run(t) {
  /* ==== range ==== */
  t.is('Force 5 × Magic 6 = 30 m', D.range(5, 6), 30);
  t.is('no Magic, no sense', D.range(5, 0), 0);
  t.ok('T/A looks all ways', D.isArea('T/A'));
  t.ok('T/D is directional', !D.isArea('T/D'));
  t.is('at the edge is in range', D.inRange(30, 30), true);
  t.is('beyond it is not', D.inRange(31, 30), false);
  t.is('unmeasurable is unknown', D.inRange(null, 30), null);

  const rows = D.targetRows([{ name: 'far', distance: 40 }, { name: 'near', distance: 5 }, { name: 'nowhere', distance: null }], 30, true);
  t.is('in range first', rows.map(r => r.name).join(), 'near,nowhere,far');
  t.is('an area sense ticks only what is in range', rows.map(r => r.ticked).join(), 'true,false,false');
  t.ok('out of range is still listed', rows.some(r => r.name === 'far' && r.inRange === false));
  t.ok('a directional sense ticks nothing', D.targetRows([{ distance: 5 }], 30, false).every(r => !r.ticked));

  /* ==== the Results table ==== */
  t.ok('1 success: general', /general knowledge/.test(D.resultText(1)));
  t.ok('2: minor inaccuracies', /inaccurate/.test(D.resultText(2)));
  t.ok('3: minor gaps', /obscure or missing/.test(D.resultText(3)));
  t.ok('4: accurate and detailed', /^Accurate and detailed/.test(D.resultText(4)));
  t.is('7 reads as the last row', D.resultText(7), D.resultText(4));
  t.is('none: nothing learned', D.resultText(0), D.NOTHING);
  t.is('net is cast less resistance', D.net(4, 1), 3);
  t.is('never below zero', D.net(1, 3), 0);

  /* ==== the GM lies on all ones: the Reveal box starts empty ==== */
  t.is('glitch pre-fills nothing', D.revealText({ successes: 3, glitch: true }), '');
  t.is('otherwise the table row', D.revealText({ successes: 2 }), D.resultText(2));

  /* ==== one roll at the hardest TN ==== */
  t.is('hardest target', D.rollTN([4, 10, 6], 6), 10);
  t.is('nothing targeted: the spell own TN', D.rollTN([], 6), 6);

  /* ==== which spells ==== */
  t.ok('Detect Life takes a sense', D.takesSense('Detection', 'Detect Life'));
  t.ok('Combat Sense does not (its dice are the player’s)', !D.takesSense('Detection', 'Combat Sense'));
  t.ok('a combat spell does not', !D.takesSense('Combat', 'Manabolt'));

  /* ==== resisted with Willpower even for a Physical spell ==== */
  const r = SpellTarget.resolve({ token: 'DT', spellName: 'Detect (Object)', spellType: 'Physical', force: 4,
    target: { type: 'character', attributes: { willpower: { value: 5 }, body: { value: 2 } } } });
  t.is('a Physical detection spell is resisted with Willpower', r.resistAttr, 'willpower');

  /* ==== call sites ==== */
  const item = read('scripts/documents/SR3EItem.js');
  const actor = read('scripts/documents/SR3EActor.js');
  const det = read('scripts/SR3EDetection.js');
  const main = read('scripts/sr3e.js');
  const query = read('scripts/SR3EQuery.js');
  t.ok('the cast offers the secret roll, ticked', /id="spell-gmroll" checked/.test(item));
  t.ok('a secret cast goes to the GM', /asGM\('sr3e\.spell\.detect'/.test(item));
  t.ok('a secret cast does not also spend the pool here', /magicDice > 0 && !gmRolls/.test(item));
  t.ok('the query is GM-only', /'sr3e\.spell\.detect'[\s\S]{0,120}assertActiveGM/.test(query));
  t.ok('the GM card is whispered', /whisper: game\.users\.filter\(u => u\.isGM\)/.test(det));
  t.ok('the caster card carries no dice', !/dice/.test(det.slice(det.indexOf('static async postCasterCard'), det.indexOf('static async promptReveal')).replace(/Sorcery Test/g, '')));
  t.ok('Reveal is GM-gated', /sr-detect-reveal-btn[\s\S]{0,200}isGM/.test(main));
  t.ok('a resisted detection spell reads the table, not damage', /if \(rc\.detection\) \{[\s\S]{0,200}_detectionLine/.test(actor));
  t.ok('a willing detected target gets the table too', /resolvesUnresisted\(sc, targetId\)\) \{\s*if \(sc\.isDetection\)/.test(actor));
}
