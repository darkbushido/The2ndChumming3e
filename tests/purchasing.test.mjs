/**
 * Buying gear — Availability, Street Index and the deal · SR3 pp.272-273 (TODO 82).
 *
 * ⚠ **Cheshire's monofilament whip (p.272-273) is the fixture, start to finish.** The book works
 * the whole flow on one item — the target number bought down, the days and Street Index that costs,
 * the base time, the successes dividing it, the asking price and the haggle — and every one of
 * those steps has a plausible wrong reading that her numbers rule out. A change that still lands on
 * 38 days, 19 days, 12,600¥ and 10,080¥ is almost certainly right.
 */
import { Purchasing, REDUCTION, NEGOTIATION_STEP } from '../scripts/data/purchasing.mjs';
import { ModRatings } from '../scripts/data/mod-ratings.mjs';
import { readFileSync } from 'node:fs';

export const name = 'purchasing';

export async function run(t) {
  const P = Purchasing;

  /* ── The Availability code is TWO numbers · p.272 ─────────────────────────── */
  const whip = P.parseAvailability('24/14 days');
  t.eq('"24/14 days" is TN 24 and a base time of 14 days', [whip.tn, whip.time, whip.unit], [24, 14, 'day']);
  t.eq('hours are kept as hours', (a => [a.tn, a.time, a.unit])(P.parseAvailability('2/36 hrs')), [2, 36, 'hour']);
  t.ok('"Always" needs no test at all', P.parseAvailability('Always').always);
  t.ok('…and is not confused with a missing code', !P.parseAvailability('').always && P.parseAvailability('').unknown);
  t.ok('an unparseable code says so rather than reading as 0/0', P.parseAvailability('see GM').unknown);

  /* ── Buying the target number down · p.272 ────────────────────────────────── */
  // "She decides to wait long enough to cut the Availability Target Number in half, to 12. That
  //  means she'll be waiting 24 extra days (2 x 12 = 24) … the base time for acquiring it is now
  //  38 days (24 + 14 = 38) and the Street Index is up to 4.2 (12 x .1 = 1.2, 1.2 + 3 = 4.2)."
  const cut = P.reduceAvailability(whip, 3, 12);
  t.is('TN 24 bought down by 12 is 12', cut.tn, 12);
  t.is('…costing 24 extra days (2 per point)', cut.extraDays, 24);
  t.is('…and taking the Street Index from 3 to 4.2', cut.streetIndex, 4.2);
  // ⚠ The days are added to the BASE TIME, which the successes then divide. Reducing the final
  //   time instead, or charging the 2 days once, both give a different answer than the book's 19.
  t.is('…so the base time becomes 38 days, not 14', cut.baseTime, 38);
  t.eq('no reduction changes nothing', (r => [r.tn, r.baseTime, r.streetIndex])(P.reduceAvailability(whip, 3, 0)), [24, 14, 3]);
  t.is('…and the TN cannot be bought below 0', P.reduceAvailability(whip, 3, 99).tn, 0);
  t.eq('the cost per point is the book\'s', [REDUCTION.daysPerPoint, REDUCTION.streetIndexPerPoint], [2, 0.1]);

  /* ── Successes divide the time · p.272 ────────────────────────────────────── */
  // "he'll have it in 19 days (38 days ÷ 2 successes)"
  const got = P.acquisitionTime(cut.baseTime, 2);
  t.is('2 successes on a 38-day base is 19 days', got.time, 19);
  t.ok('…and that is a find', got.found);
  // ⚠ "Halfway through this period, face-to-face negotiations … take place" — the price is settled
  //   at the halfway mark, not on delivery, which is the hook the whole scene hangs on.
  t.is('…with the meet at the halfway mark, day 9.5', got.halfway, 9.5);
  const none = P.acquisitionTime(38, 0);
  t.ok('no successes is no source, not an infinite wait', !none.found && none.time === null);

  /* ── The asking price · p.273 ─────────────────────────────────────────────── */
  // "The base cost of a monofilament whip is 3,000¥ … a revised Street Index of 4.2. That makes
  //  the cost a whopping 12,600¥."
  t.is('3,000¥ at Street Index 4.2 is 12,600¥', P.askingPrice(3000, 4.2).total, 12600);
  t.is('…at the ordinary index 3 it would be 9,000¥', P.askingPrice(3000, 3).total, 9000);
  t.is('a missing index is 1, not 0 — never free', P.askingPrice(3000, 0).total, 3000);
  // Racial modifications · p.272: "up the price 10 percent … For troll-modified gear, 25 percent."
  t.is('dwarf-modified gear is +10%', P.askingPrice(1000, 1, { metatype: 'Dwarf' }).total, 1100);
  t.is('troll-modified is +25%', P.askingPrice(1000, 1, { metatype: 'troll' }).total, 1250);
  t.is('a human pays the list price', P.askingPrice(1000, 1, { metatype: 'Human' }).total, 1000);

  /* ── The haggle · p.273 ───────────────────────────────────────────────────── */
  // "Cheshire rolls 4 more successes than Tony. She charms the mobster down 20 percent for a final
  //  price of 10,080¥."
  const deal = P.negotiate(12600, 6, 2);
  t.eq('4 net successes to the buyer is 20% off', [deal.net, deal.percent], [4, 0.2]);
  t.is('…12,600¥ becomes 10,080¥', deal.price, 10080);
  t.ok('…and it went the buyer\'s way', deal.toBuyer);
  // The book's other worked figure: "if the player rolls 4 successes and the contact only 2 …
  //  knock the price down by 10 percent."
  t.is('2 net is 10% off', P.negotiate(1000, 4, 2).price, 900);
  // ⚠ Signed: "If the player loses, the gamemaster can either raise the price or demand the extra
  //   percentage up front" — losing COSTS, it is not merely a failure to save.
  const lost = P.negotiate(1000, 1, 4);
  t.eq('losing by 3 puts the price UP 15%', [lost.net, lost.price, lost.toBuyer], [-3, 1150, false]);
  t.eq('said without a sign, and a tie as a tie', [4, -2, 0].map(P.netText), ['net 4 to the buyer', 'net 2 to the source', 'a tie']);
  t.is('a tie moves nothing', P.negotiate(1000, 2, 2).price, 1000);
  t.is('the step is 5% (p.273)', NEGOTIATION_STEP, 0.05);
  // ⚠ The resolver gets each side's DICE ARRAY from postOpposedResult; reading `.successes` off it made every
  //   haggle "0 vs 0" (found live, 2026-10-26).
  const dice = n => [...Array(n).fill({ success: true }), { success: false }, { success: false, isOne: true }];
  t.is('a dice array counts its successes', P.hits(dice(4)), 4);
  t.is('…an empty array is 0', P.hits([]), 0);
  t.is('a { successes } result still reads', P.hits({ successes: 3 }), 3);
  t.is('…and nothing is 0', P.hits(undefined), 0);
  const flowSrc = (await import('node:fs')).readFileSync(new URL('../scripts/SR3EPurchase.js', import.meta.url), 'utf8');
  const onNeg = flowSrc.slice(flowSrc.indexOf('async onNegotiated('), flowSrc.indexOf('async onNegotiated(') + 1500);
  t.ok('onNegotiated counts both sides through Purchasing.hits',
    /Purchasing\.hits\(atk\)/.test(onNeg) && /Purchasing\.hits\(def\)/.test(onNeg));
  t.ok('…and never reads .successes off a side', !/(atk|def)\?\.successes/.test(onNeg));

  /* ── Which contact · p.272 ────────────────────────────────────────────────── */
  // "Talismongers, for example, are an ideal contact for magical items, but not very good at
  //  acquiring weapons."
  t.is('a talismonger is poor for a gun', P.affinity('Talismonger', 'firearm').rating, 'poor');
  t.is('…and good for a focus', P.affinity('Talismonger', 'focus').rating, 'good');
  t.is('a fixer is the usual middleman', P.affinity('Fixer', 'gear').rating, 'good');
  t.is('a street doc for \'ware', P.affinity('Street Doc', 'cyberware').rating, 'good');
  // ⚠ A HINT, never a gate — an archetype the table has never heard of is not refused.
  t.is('an unknown archetype has no opinion', P.affinity('Talislegger', 'firearm').rating, 'unknown');
  t.is('…and neither does a blank one', P.affinity('', 'gear').rating, 'unknown');

  /* ── The card's buttons, from the message's acted ledger (reported 2026-10-25) ── */
  const R = P.CARD_ROLES;
  t.eq('an untouched card has both buttons live', P.cardButtons({}), { negotiate: null, pay: null });
  t.eq('…and so does one with no ledger at all', P.cardButtons(undefined), { negotiate: null, pay: null });
  const haggled = P.cardButtons({ [R.negotiate]: { label: 'haggled' } });
  t.ok('a haggle spends 🤝', !!haggled.negotiate);
  t.ok('…and RETIRES 💴, whose price the haggle replaced', !!haggled.pay);
  const paid = P.cardButtons({ [R.pay]: { label: 'paid' } });
  t.ok('a payment spends 💴', !!paid.pay);
  t.ok('…and 🤝 — nothing left to haggle over', !!paid.negotiate);
  t.ok('the roles are distinct', R.negotiate !== R.pay);

  // Source-level: the chat buttons read and write that ledger, and a cancel hands the button back.
  const { readFileSync } = await import('node:fs');
  const hook = readFileSync(new URL('../scripts/sr3e.js', import.meta.url), 'utf8');
  const at = hook.indexOf("html.querySelectorAll('.sr-buy-negotiate-btn')");
  const buy = hook.slice(at - 900, at + 2400);
  t.ok('the buy buttons read the card\'s acted ledger', /Purchasing\.cardButtons\(_actedOn\(message\)\)/.test(buy));
  t.ok('🤝 claims its role on the message', /negotiate\(pl, \{ claim: buyClaim\(Purchasing\.CARD_ROLES\.negotiate/.test(buy));
  t.ok('💴 claims its role on the message', /pay\(pl, \{ claim: buyClaim\(Purchasing\.CARD_ROLES\.pay/.test(buy));
  t.ok('a cancelled 🤝 or 💴 is handed back', (buy.match(/_usedButtons\.delete\(`\$\{mid\}\|buy(neg|pay)\|\$\{i\}`\)/g) ?? []).length === 2);
  const flow = readFileSync(new URL('../scripts/SR3EPurchase.js', import.meta.url), 'utf8');
  const payFn = flow.slice(flow.indexOf('async pay(payload'), flow.indexOf('async pay(payload') + 2500);
  t.ok('💴 claims AFTER the confirm and BEFORE the nuyen is written',
    payFn.indexOf('if (!ok) return false') < payFn.indexOf('await claim()')
    && payFn.indexOf('await claim()') < payFn.indexOf('await actor.update('));
  const negFn = flow.slice(flow.indexOf('async negotiate(payload'), flow.indexOf('async negotiate(payload') + 4000);
  t.ok('🤝 claims after its dialog and before the roll',
    negFn.indexOf('if (!opts) return false') < negFn.indexOf('await claim()')
    && negFn.indexOf('await claim()') < negFn.indexOf("rollOpposedPair('purchase'"));

  /* ── Forged credsticks · SR3 p.239 (played 2026-11-22: rating 4 asked ¥1,000) ── */
  const stick = { type: 'gear', name: 'Forged Credstick', system: { category: 'Credstick', rating: 1, cost: 1000 } };
  const lvl = r => { const x = ModRatings.withLevel(stick, r).system; const a = P.parseAvailability(x.availability); return { cost: x.cost, availability: `${a.tn}/${a.time} ${a.unit}` }; };
  t.eq('Forged Credstick [1] — 1 x 1 x 1,000¥, 1/24 hours', [lvl(1).cost, lvl(1).availability], [1000, '1/24 hour']);
  t.eq('Forged Credstick [4] — Rating x Rating x 1,000¥ = 16,000¥, 4/24 hours', [lvl(4).cost, lvl(4).availability], [16000, '4/24 hour']);
  t.eq('Forged Credstick [6] — Rating x 5,000¥, Rating/72 hours', [lvl(6).cost, lvl(6).availability], [30000, '6/72 hour']);
  t.eq('Forged Credstick [10] — Rating x 10,000¥, Rating/14 days', [lvl(10).cost, lvl(10).availability], [100000, '10/14 day']);
  t.eq('Forged Credstick [13] — Rating x 50,000¥, Rating/30 days', [lvl(13).cost, lvl(13).availability], [650000, '13/30 day']);
  const adv = P.advanceDue([{ name: 'Forged Credstick [4]', cost: 16000, quantity: 1, index: 1 }, { name: 'Medkit', cost: 200, quantity: 1, index: 1 }]);
  t.eq('half a forged credstick is paid in advance; other gear is not', [adv.due, adv.items.map(i => i.name)], [8000, ['Forged Credstick']]);
  t.is('two sticks at Street Index 1.2 — half of 2 x 16,000 x 1.2', P.advanceDue([{ name: 'Forged Credstick', cost: 16000, quantity: 2 }], () => 1.2).due, 19200);
  t.is('nothing forged, nothing up front', P.advanceDue([{ name: 'Medkit', cost: 200, quantity: 1 }]).due, 0);
  const card = readFileSync(new URL('../scripts/SR3EPurchase.js', import.meta.url), 'utf8');
  t.ok('the source-found card shows the up-front share', card.includes('Purchasing.advanceDue(lines, siOf)') && card.includes('paid up front'));

  /* ── "Restricted" for a price (credstick readers 6+, SR3 p.287, Matrix p.169) ── */
  t.is('Restricted with no price', P.restricted({ availability: 'Restricted', cost: 0 }), true);
  t.is('a price the GM set is a price', P.restricted({ availability: 'Restricted', cost: 9000 }), false);
  t.is('free gear is not restricted', P.restricted({ availability: 'Always', cost: 0 }), false);
  t.eq('the price as text', [P.priceText({ availability: 'Restricted', cost: 0 }), P.priceText({ availability: '4/48hrs', cost: 1500 }), P.priceText({ cost: 2.5 }), P.priceText({})],
    ['Restricted', '1,500¥', '2.5¥', '0¥']);
  t.is('ten single rounds at 2.5¥ cost the box\'s 25¥', P.storePrice(2.5 * 10).total, 25);

  /* ── Display ──────────────────────────────────────────────────────────────── */
  t.is('19 days reads plainly', P.formatTime(19, 'day'), '19 days');
  t.is('…and a half day is kept', P.formatTime(9.5, 'day'), '9.5 days');
  t.is('one is singular', P.formatTime(1, 'day'), '1 day');
  t.is('no time at all is an em dash', P.formatTime(null), '—');
}
