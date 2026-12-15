/**
 * TODO 424: noticing when a Magic Loss check is due — Deadly Stun to an astral form (SR3 p.176), a stimpatch day's
 * Magic Test with no successes (MitS p.31), an astral quest's disruption (MitS p.93). The check is a button, never rolled.
 */
import { readFileSync } from 'node:fs';
import { MagicLoss } from '../scripts/data/magic-loss.mjs';

export const name = 'magic-loss-triggers';

const src = f => readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');

export async function run(t) {
  // ── SR3 p.176: Deadly Stun to an astral form disrupts it ──
  t.ok('Deadly Stun to a projector disrupts', MagicLoss.disrupts({ astral: true, isStun: true, level: 'D' }));
  t.ok('Serious Stun does not', !MagicLoss.disrupts({ astral: true, isStun: true, level: 'S' }));
  t.ok('Deadly Physical is not Deadly Stun', !MagicLoss.disrupts({ astral: true, isStun: false, level: 'D' }));
  t.ok('a dual being has no astral form of its own to lose', !MagicLoss.disrupts({ astral: false, isStun: true, level: 'D' }));
  t.ok('the level is read as a letter either case', MagicLoss.disrupts({ astral: true, isStun: true, level: 'd' }));
  t.ok('nothing at all disrupts nothing', !MagicLoss.disrupts());

  const offer = MagicLoss.disruptionOffer({ astral: true, isStun: true, level: 'D', magicBase: 4, ref: 'Actor.a', name: 'Mage <b>' });
  t.ok('the offer carries the disruption button for that actor', offer.includes('class="sr-magicloss-btn"') && offer.includes('"reason":"disruption"') && offer.includes('Actor.a'));
  t.ok('the offer cites p.176 and escapes the name', /p\.176/.test(offer) && offer.includes('Mage &lt;b&gt;'));
  t.ok('no offer when the damage does not disrupt', MagicLoss.disruptionOffer({ astral: true, isStun: true, level: 'S', magicBase: 4, ref: 'a' }) === '');
  t.ok('no offer to a spirit or a burnout with no Magic', MagicLoss.disruptionOffer({ astral: true, isStun: true, level: 'D', magicBase: 0, ref: 'a' }) === '');

  // ── MitS p.31: a stimpatch day ──
  eq(t, 'two patches 4 and 6: total 10, TN 10, a test is called for', MagicLoss.stimpatchDay([4, 6]), { count: 2, total: 10, tn: 10, required: true });
  eq(t, 'one patch calls for no test', MagicLoss.stimpatchDay([5]).required, false);
  eq(t, 'no patches, no test, and the TN never drops under 2', MagicLoss.stimpatchDay([]), { count: 0, total: 0, tn: 2, required: false });
  eq(t, 'junk ratings are dropped', MagicLoss.stimpatchDay(['x', 3, -2, 0, 2.9]).total, 5);
  eq(t, 'the dialog\'s text becomes ratings', MagicLoss.parseRatings('4, 6 3;2+1'), [4, 6, 3, 2, 1]);
  eq(t, 'no text, no ratings', MagicLoss.parseRatings(''), []);
  t.ok('no successes offers the check, one does not', MagicLoss.stimpatchNeedsCheck(0) && !MagicLoss.stimpatchNeedsCheck(1));
  t.ok('stimpatch cites MitS p.31 (the PDF page is 33)', /p\.31/.test(MagicLoss.trigger('stimpatch').page));

  // ── MitS p.93: an astral quest ──
  t.ok('Stun that knocks the questor out disrupts', MagicLoss.questDisrupts({ isStun: true, level: 'M', unconscious: true }));
  t.ok('Stun that leaves them standing does not', !MagicLoss.questDisrupts({ isStun: true, level: 'D', unconscious: false }));
  t.ok('Deadly Physical disrupts', MagicLoss.questDisrupts({ isStun: false, level: 'D' }));
  t.ok('Serious Physical does not', !MagicLoss.questDisrupts({ isStun: false, level: 'S' }));
  const q = MagicLoss.trigger('quest');
  t.ok('the quest is a named trigger citing MitS p.93 with a button', /p\.93/.test(q.page) && MagicLoss.buttonHtml('quest', 'Actor.a').includes('"reason":"quest"'));

  // ── wiring ──
  const actor = src('documents/SR3EActor.js');
  const init = src('SR3EInitiation.js');
  t.ok('the astral soak card tells the result card the target is an astral form', /astral:\s+this\.system\.astralMode === 'astral'/.test(actor));
  t.ok('the soak result card offers the disruption check', /MagicLoss\.disruptionOffer\(\{ astral: sp\.astral, isStun: sp\.isStun, level: finalLevel/.test(actor));
  t.ok('a spell\'s damage to a projector offers it too', /MagicLoss\.disruptionOffer\(\{ astral: tgt\?\.system\?\.astralMode === 'astral'/.test(actor));
  t.ok('the stimpatch Magic Test follows up through the registry', /stimpatchDay:\s+\['SR3EInitiation', 'stimpatchRolled'\]/.test(actor));
  t.ok('the Magic tab has the Stimpatch day button and the quest trigger', /data-sr-init="stimpatchDay"/.test(init) && /'disruption', 'quest'\]/.test(init));
  t.ok('a failed stimpatch Magic Test offers the check and the player rolls it', /MagicLoss\.stimpatchNeedsCheck\(successes\)/.test(init) && /MagicLoss\.buttonHtml\('stimpatch'/.test(init));
}

function eq(t, label, got, want) { t.ok(label, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}`); }
