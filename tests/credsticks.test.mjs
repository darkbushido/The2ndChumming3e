/**
 * Credstick grades limit what a stick can pay · SR3 p.239, the Credstick Table (TODO 391, the remainder of TODO 374).
 * Standard 5,000¥, silver 20,000¥, gold 200,000¥, platinum 1,000,000¥, ebony unlimited. A warning in the purchase flow,
 * never a refusal.
 */
import { Credsticks, GRADES } from '../scripts/data/credsticks.mjs';
import { readSource } from './helpers/source.mjs';

export const name = 'credsticks';

const gear = (n, extra = {}) => ({ name: n, type: 'gear', system: { ...extra } });

export async function run(t) {
  t.is('five grades', GRADES.length, 5);
  t.is('standard 5,000', GRADES[0].limit, 5000);
  t.is('silver 20,000', GRADES[1].limit, 20000);
  t.is('gold 200,000', GRADES[2].limit, 200000);
  t.is('platinum 1,000,000', GRADES[3].limit, 1000000);
  t.is('ebony is unlimited', GRADES[4].limit, null);

  t.is('names are read', Credsticks.gradeOf('Gold Credstick')?.key, 'gold');
  t.is('…case-blind', Credsticks.gradeOf('silver credstick')?.key, 'silver');
  t.is('a forged stick has no grade', Credsticks.gradeOf('Forged Credstick'), null);
  t.is('a certified stick has no grade', Credsticks.gradeOf('Cert. Credstick'), null);
  t.is('a reader is not a stick', Credsticks.gradeOf('Credstick Reader'), null);
  t.is('a checker is not a stick', Credsticks.gradeOf('SIN CredStick Checker'), null);

  t.is('the best of several', Credsticks.best([gear('Standard Credstick'), gear('Gold Credstick'), gear('Silver Credstick')]).grade.key, 'gold');
  t.is('stored sticks are not carried', Credsticks.best([{ ...gear('Platinum Credstick'), flags: { The2ndChumming3e: { stored: true } } }, gear('Standard Credstick')]).grade.key, 'standard');
  t.is('a real item\'s flag is read too', Credsticks.best([{ ...gear('Platinum Credstick'), getFlag: (_s, k) => k === 'stored' }, gear('Standard Credstick')]).grade.key, 'standard');
  t.is('no sticks, no grade', Credsticks.best([gear('Medkit')]).grade, null);
  t.ok('a certified stick is noticed', Credsticks.best([gear('Cert. Credstick')]).certified === true);
  t.is('a non-gear item of that name is ignored', Credsticks.best([{ name: 'Gold Credstick', type: 'skill' }]).grade, null);

  t.is('which grade covers 5,000: standard', Credsticks.gradeFor(5000).key, 'standard');
  t.is('5,001: silver', Credsticks.gradeFor(5001).key, 'silver');
  t.is('20,000 still silver', Credsticks.gradeFor(20000).key, 'silver');
  t.is('20,001 needs gold', Credsticks.gradeFor(20001).key, 'gold');
  t.is('200,000 still gold', Credsticks.gradeFor(200000).key, 'gold');
  t.is('200,001: platinum', Credsticks.gradeFor(200001).key, 'platinum');
  t.is('over a million: ebony', Credsticks.gradeFor(1000001).key, 'ebony');

  const std = [gear('Standard Credstick')];
  t.is('exactly the limit is fine', Credsticks.warning(5000, std), '');
  t.ok('one nuyen over warns', /standard.*¥5,000.*¥5,001 needs a silver/.test(Credsticks.warning(5001, std)));
  t.ok('…and says it is allowed', /still go ahead/.test(Credsticks.warning(5001, std)));
  t.is('a gold stick covers 150,000', Credsticks.warning(150000, [gear('Gold Credstick')]), '');
  t.ok('…but not 250,000', /needs a platinum/.test(Credsticks.warning(250000, [gear('Gold Credstick')])));
  t.ok('over a million asks for ebony, with no ceiling named', /needs an ebony stick\./.test(Credsticks.warning(2000000, [gear('Platinum Credstick')])));
  t.is('an ebony stick pays anything', Credsticks.warning(50000000, [gear('Ebony Credstick')]), '');
  t.is('no stick carried: no warning', Credsticks.warning(900000, [gear('Medkit')]), '');
  t.is('a certified stick carried: no warning', Credsticks.warning(90000, [gear('Standard Credstick'), gear('Cert. Credstick')]), '');
  t.is('a richer stick wins over a poorer', Credsticks.warning(15000, [gear('Standard Credstick'), gear('Silver Credstick')]), '');

  const buy = readSource('scripts/SR3EPurchase.js');
  t.ok('the pay dialog shows the warning', /\$\{stickWarn \? `<p style="color:var\(--sr-amber\)">💳 \$\{stickWarn\}<\/p>` : ''\}/.test(buy));
  t.ok('the pay dialog computes it from the buyer\'s items', /const stickWarn = Credsticks\.warning\(price, actor\.items/.test(buy));
  t.ok('the delivery card carries it too', /sr-credstick-warn/.test(buy));
  t.ok('the dialog is still a plain confirm: nothing refuses', !/stickWarn[^;\n]*return false/.test(buy));
}
