/**
 * The street — fines, SINs, permits, fencing, scanners, removal, grades · SR3 pp.237-239, 273-274; M&M pp.45, 147
 * (TODO 374). The rules are pure (`scripts/data/street.mjs`); the dialogs and cards are checked at source level.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Fines, FINES, Identity, Permits, Fencing, Scanners, Removal, gradeNote, mismatchedParts, PERMIT_VERIFY_RATING,
} from '../scripts/data/street.mjs';

export const name = 'street';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(ROOT, p), 'utf8');

export async function run(t) {
  /* ── Fines · p.274 ── */
  t.is('"8P-V" is category V', Fines.category('8P-V'), 'V');
  t.is('"(8-Force)P-T" is category T', Fines.category('(8-Force)P-T'), 'T');
  t.is('"Legal" has no category', Fines.category('Legal'), '');
  t.is('the restriction level is the number', Fines.level('6P-E'), 6);
  t.is('a formula level is left to the GM', Fines.level('(8-Force)P-T'), null);
  t.is('pistol possession is 500¥', Fines.lookup('E', 'possession').fine, 500);
  t.is('pistol use is 10,000¥ / 1 yr', Fines.lookup('E', 'use').text, '10,000¥ / 1 yr');
  t.is('rifle use is 18 months', Fines.lookup('F', 'use').text, '8,000¥ / 18 mths');
  t.is('military weapon intent is 20 years', Fines.lookup('K', 'intent').jail, 240);
  t.is('categories L-Z print only possession', Fines.lookup('V', 'transport'), null);
  t.is('class C controlled is federal', Fines.lookup('Z').fine, null);
  t.is('every letter the codes use has a row', Object.keys(FINES).join(''), 'ABCDEFGHJKLMNQRSTUVWXYZ');
  t.is('low enforcement adds up to 3', Fines.officerTN(6, 9), 9);
  t.is('high enforcement subtracts', Fines.officerTN(6, -3), 3);
  t.is('…never under 2', Fines.officerTN(4, -3), 2);
  t.is('one success: aware, no arrest', Fines.outcome(1).key, 'aware');
  t.is('two successes: presses', Fines.outcome(2).key, 'presses');
  t.is('none: nothing', Fines.outcome(0).key, 'nothing');

  /* ── SIN and fake ID · p.239 ── */
  t.is('a forged stick reads its level from the name', Identity.fakeRating({ name: 'Forged Credstick [4]', system: { rating: 1 } }), 4);
  t.is('an honest credstick is no fake', Identity.fakeRating({ name: 'Gold Credstick', system: { rating: 4 } }), 0);
  t.eq('the best fake first, stored ones left out', Identity.fakeIds([
    { id: 'a', name: 'Forged Credstick [2]' }, { id: 'b', name: 'Forged Credstick [6]' },
    { id: 'c', name: 'Forged Credstick [9]', flags: { The2ndChumming3e: { stored: true } } },
  ]).map(i => i.id), ['b', 'a']);
  t.is('more successes accepts', Identity.verify(3, 2).key, 'accepted');
  t.is('fewer rejects', Identity.verify(1, 2).key, 'rejected');
  t.is('a tie is interrogated', Identity.verify(2, 2).key, 'interrogate');
  t.is('a permit needs to beat Rating 6', PERMIT_VERIFY_RATING, 6);

  /* ── Permits · pp.273-274 ── */
  t.is('Availability 4 needs Etiquette (6)', Permits.testTN(4), 6);
  t.is('5% to possess', Permits.price(1000, 'possess'), 50);
  t.is('10% to possess and transport', Permits.price(1000, 'transport'), 100);
  t.is('base time ÷ successes', Permits.time(14, 2), 7);
  t.is('no successes, no permit', Permits.time(14, 0), null);
  t.ok('a P code can be permitted', Permits.eligibility('6P-E', 'real').available);
  t.is('…with no warnings', Permits.eligibility('6P-E', 'real').warnings.length, 0);
  t.ok('no P, no permit', !Permits.eligibility('5-B', 'real').available);
  t.ok('the SINless are warned', Permits.eligibility('6P-E', 'sinless').warnings.some(w => /SINless/.test(w)));
  t.ok('criminals are warned', Permits.eligibility('6P-E', 'criminal').warnings.some(w => /criminal/.test(w)));
  t.is('a permit is −2 Availability', Permits.streetTN(6, true), 4);
  t.is('…floored at 2', Permits.streetTN(3, true), 2);
  t.is('…and nothing without one', Permits.streetTN(6, false), 6);
  const held = Permits.add([], 'Ares Predator', 'transport');
  t.ok('a transport permit covers possession', !!Permits.find(held, 'ares predator', 'possess'));
  t.ok('…matched without the level', !!Permits.find(held, 'Ares Predator [3]'));
  t.ok('a possess permit does not cover transport', !Permits.find(Permits.add([], 'Ares Predator'), 'Ares Predator', 'transport'));
  t.is('re-applying never downgrades', Permits.add(held, 'Ares Predator', 'possess')[0].type, 'transport');
  t.is('one row per item', Permits.add(held, 'Ares Predator', 'transport').length, 1);

  /* ── Fencing · pp.237-238 ── */
  t.is('base TN 4', Fencing.targetNumber([]), 4);
  t.is('hot loot, police after you', Fencing.targetNumber(['hot', 'police']), 8);
  t.is('regular contact and standard gear, never under 2', Fencing.targetNumber(['contact', 'standard']), 2);
  t.is('alone, their own skill', Fencing.teamDice([4]), 4);
  t.is('a team: the average plus one each', Fencing.teamDice([4, 3, 2]), 6);
  t.eq('successes split between time and bankroll', Fencing.split(5, 3), { time: 3, bank: 2, days: 7 });
  t.eq('never under 1 day', Fencing.split(12, 12), { time: 9, bank: 3, days: 1 });
  t.is('2D6 × 100,000 × successes', Fencing.bankroll(7, 2), 1400000);
  t.is('30% base', Fencing.percent(0), 30);
  t.is('5% per net success', Fencing.percent(3), 45);
  t.is('never above 50%', Fencing.percent(9), 50);
  t.is('never under 10%', Fencing.percent(-9), 10);
  t.eq('the guide’s HK227s: 7,500¥ won by 3 is 3,375¥', Fencing.offer(7500, 3).price, 3375);
  t.eq('the bankroll caps the offer', Fencing.offer(10000, 0, 1000), { percent: 30, full: 3000, price: 1000, short: true });
  t.is('no bankroll success, nothing in hand', Fencing.offer(10000, 0, 0).price, 0);

  /* ── Scanners · p.237 ── */
  t.is('typical cyberware TN 3', Scanners.cyberTN('Standard').tn, 3);
  t.is('alphaware TN 6', Scanners.cyberTN('Used Alpha').tn, 6);
  t.ok('beta is not printed', !Scanners.cyberTN('Beta').printed);
  t.is('a MAD rolls against the Concealability', Scanners.weaponTN(5), 5);
  const dice = faces => { let i = 0; return () => faces[i++ % faces.length]; };
  t.is('each die meeting the TN is a success', Scanners.roll(3, 4, dice([4, 3, 5])), 2);
  t.is('a 6 rolls again for a TN above 6', Scanners.roll(1, 8, dice([6, 2])), 1);
  t.is('…and stops short when the sum is too low', Scanners.roll(1, 8, dice([6, 1])), 0);
  const tg = Scanners.targets('mad', [{ kind: 'weapon', name: 'A', conceal: 5 }, { kind: 'armor', name: 'B', conceal: 4 }], []);
  t.eq('a MAD looks at weapons only', tg.map(x => x.name), ['A']);
  const cy = Scanners.targets('cyber', [], [{ type: 'cyberware', name: 'C', system: { grade: 'Alpha' } },
    { type: 'bioware', name: 'D', system: {} }]);
  t.eq('a cyberscanner reads implants by grade', cy.map(x => [x.name, x.tn]), [['C', 6]]);

  /* ── Removal and grades · M&M pp.45, 147 ── */
  const salv = Removal.salvage({ name: 'Smartlink', system: { cost: 2500, grade: 'Alpha', legalCode: '4P-N' } }, 2);
  t.is('salvage is gear in the stash', salv.type, 'gear');
  t.ok('…stored', salv.flags.The2ndChumming3e.stored);
  t.eq('…with its Stress, grade, price and code', [salv.flags.The2ndChumming3e.salvaged.stress, salv.flags.The2ndChumming3e.salvaged.grade,
    salv.system.cost, salv.system.legality], [2, 'Alpha', 2500, '4P-N']);
  t.ok('betaware is noted', /not available to starting/.test(gradeNote('Beta')));
  t.ok('…used delta too', /Deltaware/.test(gradeNote('Used Delta')));
  t.is('alpha needs no note', gradeNote('Alpha'), '');
  const part = (n, g) => ({ type: 'cyberware', name: n, system: { grade: g } });
  t.ok('smartlink parts of two grades are warned', /same grade/.test(mismatchedParts([part('Smartlink', 'Alpha'), part('Smartlink Processor', 'Standard')])));
  t.is('…the same grade is not', mismatchedParts([part('Smartlink', 'Alpha'), part('Smartlink Processor', 'Used Alpha')]), '');
  t.is('…nor a part built for a limb', mismatchedParts([part('Smartlink', 'Alpha'), part('Smartlink (Internal)', 'Standard')]), '');

  /* ── The wiring · source level ── */
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  const entry = read('scripts/sr3e.js');
  const flow  = read('scripts/SR3EStreet.js');
  t.ok('the sheet has ⚖ Street, 🔧 Remove and the permit list', /data-action="street"/.test(sheet) && /data-action="cyberRemove"/.test(sheet) && /permitsHtml\(actor\)/.test(sheet));
  t.ok('the SIN is a sheet field', /name="system\.sin"/.test(sheet));
  t.ok('the officer check is the GM’s', /async officer\(actor\) \{\s*if \(!game\.user\.isGM\)/.test(flow));
  t.ok('nothing is fined: the officer card writes no actor', !/officerRolled[\s\S]*?actor\.update[\s\S]*?Fake ID verification/.test(flow));
  for (const [cls, gate] of [['sr-permit-pay-btn', '_mineId\\(pl\\.buyerId\\)'], ['sr-fence-meet-btn', '_isDeciderId\\(pl\\.actorId\\)'],
    ['sr-fence-sell-btn', '_mineId\\(pl\\.actorId\\)'], ['sr-fence-owners-btn', 'game\\.user\\.isGM']]) {
    t.ok(`${cls} is permission-gated`, new RegExp(`'\\.${cls}'[\\s\\S]{0,500}${gate}`).test(entry));
  }
  t.ok('Buy gear takes the permit’s −2', /Permits\.streetTN\(/.test(read('scripts/SR3EPurchase.js')));
  t.ok('an in-session permit waits as an order and is recorded on delivery',
    /if \(order\.permit\) await game\.sr3e\.SR3EStreet\.record\(buyer, order\)/.test(read('scripts/SR3EOrders.js')));
  t.ok('the Concealment tool sweeps with scanners', /Scanners\.targets\(/.test(read('scripts/SR3EConcealment.js')));
  t.ok('the grade dropdown notes beta and delta', /gradeNote\(grade\)/.test(read('scripts/sheets/SR3EItemSheet.js')));
}
