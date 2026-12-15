/**
 * The Magic Loss check · SR3 p.160: "roll 2D6. If the total is less than or equal to your Magic Attribute, it drops by
 * one point. Otherwise, there is no effect. A roll of 2 always indicates the loss of a Magic point."
 */
import { readFileSync } from 'node:fs';
const { MagicLoss } = await import('../scripts/data/magic-loss.mjs');

export const name = 'magic-loss';

export async function run(t) {
  t.ok('a 2D6 AT Magic loses a point, one above does not', MagicLoss.lost(5, 5) && !MagicLoss.lost(6, 5));
  t.ok('a roll of 2 always loses, even at Magic 1', MagicLoss.lost(2, 1));
  t.ok('…and at Magic 0 (a roll of 2 still loses; nothing else does)', MagicLoss.lost(2, 0) && !MagicLoss.lost(3, 0));
  t.ok('a 3 at Magic 1 is safe', !MagicLoss.lost(3, 1));
  t.ok('a 12 at Magic 6 is safe, at Magic 12 it is not', !MagicLoss.lost(12, 6) && MagicLoss.lost(12, 12));

  const heal = readFileSync(new URL('../scripts/SR3EHealing.js', import.meta.url), 'utf8');
  t.ok('the healing flow routes its Magic Loss check through MagicLoss', /MagicLoss\.lost\(roll, magic\)/.test(heal));
  // Every Magic Loss check goes through the one rule: no other `<= magic` comparison on a 2D6 in the scripts.
  t.ok('the healing flow decides each roll with magicLost', /H\.magicLost\(r, magic\)/.test(heal));

  // ── TODO 236: every trigger offers the check, never rolls it ──
  for (const k of ['disruption', 'stimulants', 'stimpatch', 'totem']) {
    const tr = MagicLoss.trigger(k);
    t.ok(`${k} is a named trigger with a page`, !!tr?.label && /p\.\d+/.test(tr.page));
    t.ok(`${k} offers a button carrying the actor and the reason`, MagicLoss.buttonHtml(k, 'Actor.x').includes('class="sr-magicloss-btn"') && MagicLoss.buttonHtml(k, 'Actor.x').includes(`"reason":"${k}"`));
  }
  t.ok('astral disruption cites SR3 p.176', /p\.176/.test(MagicLoss.trigger('disruption').page));
  t.ok('an unknown trigger offers nothing', MagicLoss.buttonHtml('nope', 'a') === '' && MagicLoss.trigger('nope') === null);
  t.ok('Magic 0 has nothing to check', !MagicLoss.checkable(0) && MagicLoss.checkable(1));
  t.ok('stimpatch day: no successes means the check, one does not', MagicLoss.stimpatchNeedsCheck(0) && !MagicLoss.stimpatchNeedsCheck(1));

  const banish = readFileSync(new URL('../scripts/documents/SR3EActor.js', import.meta.url), 'utf8');
  const sr3e = readFileSync(new URL('../scripts/sr3e.js', import.meta.url), 'utf8');
  const drugs = readFileSync(new URL('../scripts/SR3EDrugs.js', import.meta.url), 'utf8');
  const init = readFileSync(new URL('../scripts/SR3EInitiation.js', import.meta.url), 'utf8');
  t.ok('the banishing card offers the disruption check', /MagicLoss\.buttonHtml\('disruption'/.test(banish));
  t.ok('the drug card offers the drug-abuse check', /MagicLoss\.buttonHtml\('stimulants'/.test(drugs));
  t.ok('the Magic tab can post any trigger\'s card', /offerMagicLossCheck/.test(init) && /magicLossCheck/.test(init));
  t.ok('the button is wired, decided by the player, and decided by MagicLoss.lost', /sr-magicloss-btn/.test(sr3e) && /MagicLoss\.lost\(roll\.total, magic\)/.test(sr3e));
}
