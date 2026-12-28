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

  /* ==== Extended Sense and line of sight (MitS p.140, TODO 383) ==== */
  t.is('Extended Sense is ten times the range', D.range(5, 6, true), 300);
  const learned = (extendedSense, senseLOS, name = 'Detect Life', range = 'T/A') =>
    ({ name, system: { category: 'Detection', range, extendedSense, senseLOS } });
  t.ok('learned extended', D.isExtended(learned(true, false)));
  t.ok('not learned', !D.isExtended(learned(false, true)));
  t.ok('Combat Sense has no range to extend', !D.isExtended(learned(true, false, 'Combat Sense', 'T')));
  t.ok('any detection spell, not only area sense', D.isExtended(learned(true, false, 'Mindprobe', 'T/D')));
  t.ok('touch range can drop the touch', D.isLOS(learned(false, true)));
  t.ok('Combat Sense can too', D.isLOS(learned(false, true, 'Combat Sense', 'T')));
  t.ok('Mindlink already reaches by sight', !D.isLOS(learned(false, true, 'Mindlink', 'LOS/D')));
  t.ok('not a detection spell', !D.takesLOS('Health', 'T'));
  t.is('T/D cast as LOS/D', D.castRange('T/D', true), 'LOS/D');
  t.is('unchanged without it', D.castRange('T/D', false), 'T/D');
  t.is('(L) +1', D.drain('(L)', 1), '(M)');
  t.is('+1(M) +2', D.drain('+1(M)', 2), '+1(D)');
  t.is('-1(L) +1', D.drain('-1(L)', 1), '-1(M)');
  t.is('past Deadly is +2 Power a level (p.191)', D.drain('(S)', 2), '+2(D)');
  t.is('-1(D) +1', D.drain('-1(D)', 1), '+1(D)');
  t.is('no steps: as printed', D.drain('+1(DL+1)', 0), '+1(DL+1)');
  t.is('a code it cannot read is left to the table', D.drain('(F/2)S', 1), null);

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
  // One of several spells (p.181), cast in secret: found on the live pass of TODO 385, 2026-12-28.
  t.ok('a secret cast builds its Drain as an open one does', /postCasterCard[\s\S]{0,400}_spellDrainPayload\(sc, \{ castGlitch: !!glitch \}\)/.test(det));
  const secret = item.slice(item.indexOf("asGM('sr3e.spell.detect'"), item.indexOf("asGM('sr3e.spell.detect'") + 1200);
  t.ok('a secret cast counts as cast, so the other spells go on', /multi\.group\.charged = true; multi\.cast = true;/.test(secret));
  t.ok('several spells charge one action, a secret one among them', /if \(!multi\?\.group\.charged\) game\.sr3e\.SR3EActionLedger/.test(secret));
  t.ok('Reveal is GM-gated', /sr-detect-reveal-btn[\s\S]{0,200}isGM/.test(main));
  t.ok('a resisted detection spell reads the table, not damage', /if \(rc\.detection\) \{[\s\S]{0,200}_detectionLine/.test(actor));
  t.ok('the cast sends the extended range to the GM', /extended: senseExtended/.test(item));
  t.ok('the GM client uses it', /range\(force, A\.magicAttribute\(caster\.system\.attributes\), !!spell\.extended\)/.test(det));
  t.ok('the raised drain code is what the Drain uses', /const drainStr   = raisedDrain \?\? this\.system\.drain/.test(item));
  t.ok('a line-of-sight cast opens the cover window', /spellTakesGMWindow\(castRange\)/.test(item));
  t.ok('the spell has both fields', /extendedSense: new BooleanField[\s\S]{0,80}senseLOS:      new BooleanField/.test(read('scripts/data/ItemDataModels.js')));
  const sheet = read('scripts/sheets/SR3EItemSheet.js');
  t.ok('and the sheet offers both', /'extendedSense'/.test(sheet) && /'senseLOS'/.test(sheet));
  t.ok('a willing detected target gets the table too', /resolvesUnresisted\(sc, targetId\)\) \{\s*if \(sc\.isDetection\)/.test(actor));
  t.ok('a sense with nothing ticked says the table it read, not "Force N"', /if \(openSense\)\s+tnSource = openSense\.source;/.test(item));
}
