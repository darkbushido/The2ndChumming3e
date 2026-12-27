/** Orthodox IC options · Matrix pp.83-86 · TODO 441. Pure rules, plus the wiring. */
import { OrthodoxICOptions as O } from '../scripts/data/orthodox-ic-options.mjs';
import { readSource as read } from './helpers/source.mjs';

export const name = 'orthodox-ic-options';

export async function run(t) {
  const sys = (orthodoxOptions, extra = {}) => ({ orthodoxOptions, ...extra });

  t.eq('an IC saved before options existed reads as none', O.read({}),
    { armor: false, shield: false, shift: false, expertOffense: 0, expertDefense: 0, cascading: false, trapLinks: [], partySize: 0 });
  t.eq('…and changes nothing', (d => [d.tn, d.armor, d.dice, d.lines])(O.defending({}, { securityValue: 6 })), [0, 0, 6, []]);

  /* ── Armor (p.85, area p.83) ── */
  t.is('armor takes 2 off the Power: the book\'s 6M attack is resisted at 4', 6 - O.armor(O.read(sys({ armor: true }))), 4);
  t.is('…4 against an area utility', O.armor(O.read(sys({ armor: true })), { area: true }), 4);
  t.is('no armor, an area utility takes nothing', O.armor(O.read({}), { area: true }), 0);

  /* ── Shield and shift (pp.83-86) ── */
  const hit = (o, u) => O.toHit(O.read(sys(o)), u).mod;
  t.eq('shield: +2, penetration 0, chaser +4', [{}, { penetration: true }, { chaser: true }].map(u => hit({ shield: true }, u)), [2, 0, 4]);
  t.eq('shift: +2, chaser 0, penetration +4', [{}, { chaser: true }, { penetration: true }].map(u => hit({ shift: true }, u)), [2, 0, 4]);
  t.is('shield and shift together: applied, and warned', hit({ shield: true, shift: true }, {}), 4);
  t.ok('…the warning names them', O.warnings(O.read(sys({ shield: true, shift: true })))[0].startsWith('Shield and shift'));
  t.ok('penetration and chaser on one utility is warned', O.warnings(O.read({}), { penetration: true, chaser: true }).length === 1);
  t.eq('a defeated option still says so', O.toHit(O.read(sys({ shield: true })), { penetration: true }).lines, ['Shield: defeated by penetration']);

  /* ── Expert offense and defense (p.86): expert offense-2 on a red-6 host attacks with 8 and resists with 4 ── */
  const off2 = O.read(sys({ expertOffense: 2 }));
  t.eq('expert offense 2 on Security Value 6', [O.attack(off2, 6).dice, O.resistance(off2, 6).dice], [8, 4]);
  const def3 = O.read(sys({ expertDefense: 3 }));
  t.eq('expert defense 3 on Security Value 6', [O.attack(def3, 6).dice, O.resistance(def3, 6).dice], [3, 9]);
  t.is('never below one die', O.resistance(O.read(sys({ expertOffense: 3 })), 2).dice, 1);
  t.ok('both at once warns', O.warnings(O.read(sys({ expertOffense: 1, expertDefense: 1 })))[0].startsWith('Expert offense and expert defense'));
  t.ok('a rating above 3 warns and is not refused', O.warnings(O.read(sys({ expertOffense: 4 }))).length === 1 && O.attack(O.read(sys({ expertOffense: 4 })), 6).dice === 10);
  t.eq('the decker\'s window gets named lines for each change', O.defending(sys({ armor: true, shield: true, expertDefense: 1 }), { securityValue: 6 }).lines,
    ['Shield +2 TN', 'Armor −2 Power', 'Expert defense +1 die']);
  t.eq('the IC\'s own window: dice and Rating', (f => [f.dice, f.rating, f.tn])(O.attacking(sys({ expertOffense: 1 }, { rating: 5 }), { securityValue: 6 })), [7, 5, 0]);

  /* ── Cascading (pp.85-86): Fastjack against killer-5 on a green-6 host ── */
  t.eq('the Cascading IC Table on original 5', ['Blue', 'Green', 'Orange', 'Red'].map(c => O.cascadeCap(c, 5)), [1, 2, 3, 5]);
  t.eq('…on original 12: the percentage passes the flat number', ['Blue', 'Green', 'Orange', 'Red'].map(c => O.cascadeCap(c, 12)), [1, 3, 6, 12]);
  t.is('…fractions drop', O.cascadeCap('Orange', 9), 4);
  t.is('a code off the table has no printed maximum', O.cascadeCap('Black', 5), null);
  t.eq('a miss raises the dice; a hit resisted raises the Rating; damage raises nothing',
    [O.cascadeTrigger({ attackHits: 0 }), O.cascadeTrigger({ attackHits: 2, neutralised: true }), O.cascadeTrigger({ attackHits: 2 })], ['dice', 'rating', null]);
  const killer = (dice, rating) => sys({ cascading: true }, { rating: 5, orthodoxCascade: { dice, rating } });
  const step = (s, track) => O.cascadeStep(s, { code: 'Green', securityValue: 6, track });
  t.eq('the dice go 6 → 7 → 8 and stop', [step(killer(0, 0), 'dice').to, step(killer(1, 0), 'dice').to, step(killer(2, 0), 'dice').atMax], [1, 2, true]);
  t.eq('the Rating rises by as much as 2, counted apart', [step(killer(2, 0), 'rating').to, step(killer(0, 2), 'rating').atMax], [1, true]);
  t.eq('the example\'s end: killer-7 with 8 attack dice', (f => [f.dice, f.rating])(O.attacking(killer(2, 2), { securityValue: 6 })), [8, 7]);
  t.eq('counters left on an IC that no longer cascades do nothing', O.cascaded(sys({ cascading: false }, { orthodoxCascade: { dice: 3, rating: 3 } })), { dice: 0, rating: 0 });
  t.ok('reactive cascading IC is warned', O.attacking(sys({ cascading: true }, { orthodoxProactive: false }), { securityValue: 6 }).warnings.length === 1);

  t.ok('the IC attack result offers the step', read('scripts/documents/SR3EActor.js').includes('SR3EOrthoIC.cascadeOffer(ctx.icActorId, { attackHits: aHits, neutralised: res.hit && !res.damaged })'));
  t.is('crippler and trace results offer it too', read('scripts/SR3EOrthoIC.js').split('SR3EOrthoIC.cascadeOffer(ctx.icActorId').length - 1, 2);
  t.ok('the step is the GM\'s click', read('scripts/sr3e.js').includes("['sr-orthoic-cascade-btn', () => game.user.isGM,"));

  /* ── Trap (pp.86-87) ── */
  t.eq('the linked IC are read, blanks dropped', O.read(sys({ trapLinks: ['a', '', 'b'] })).trapLinks, ['a', 'b']);
  const flow441 = read('scripts/SR3EOrthoIC.js');
  t.ok('crashing the IC offers the trap, from a hit and from the GM filling its monitor',
    read('scripts/SR3EOrthoCyber.js').includes('SR3EOrthoIC.trapOffer(ic, pl.deckerName)')
    && read('scripts/sheets/SR3EICSheetOrthodox.js').includes('if (cur < 10 && next >= 10) await game.sr3e.SR3EOrthoIC.trapOffer(this.actor);'));
  t.ok('the offer is whispered to the GM and only the GM springs it',
    /static async trapOffer[\s\S]*?SR3EQuery\.whisperGM/.test(flow441) && read('scripts/sr3e.js').includes("['sr-orthoic-trap-btn',    () => game.user.isGM,"));
  t.ok('springing deploys on a click only', /static async springTrap[\s\S]*?'system\.deployed': true/.test(flow441));

  /* ── Party cluster (p.86) ── */
  const three = O.read(sys({ partySize: 3 }));
  t.eq('a cluster of 3 attacks at +2 and is hit at +3', [O.partyAttackTN(three), O.toHit(three).mod], [2, 3]);
  t.is('an area utility defeats the to-hit penalty', O.toHit(three, { area: true }).mod, 0);
  t.eq('one piece is no cluster', [O.partyAttackTN(O.read(sys({ partySize: 1 }))), O.toHit(O.read(sys({ partySize: 1 }))).mod], [0, 0]);
  t.is('…stacking with shield', O.toHit(O.read(sys({ partySize: 2, shield: true }))).mod, 4);
  t.eq('the IC\'s own window carries the +TN as a named line', (f => [f.tn, f.lines])(O.attacking(sys({ partySize: 3 }), { securityValue: 6 })), [2, ['Party cluster of 3 +2 TN']]);
  t.ok('the IC attack window and crippler/trace TNs include it', read('scripts/documents/SR3EActor.js').includes('atkTN + icOpts.tn + modsOf(a).tn')
    && read('scripts/SR3EOrthoIC.js').includes('CC.cmPenalty(ic.system.orthodoxMatrixCM?.value) + party, traced)'));

  /* ── Wiring ── */
  const actor = read('scripts/documents/SR3EActor.js');
  t.ok('the decker\'s attack window adds the option TN', actor.includes('Number(q(\'#occ-tn\').value) + opts.tn'));
  t.ok('…and ticks penetration, chaser and area', ['occ-pen', 'occ-chaser', 'occ-area'].every(id => actor.includes(`id="${id}"`)));
  t.ok('…the IC\'s test takes the armor off the Power and rolls the option dice',
    actor.includes('resistTN({ power: atkPower, armor: icOpts.armor })') && actor.includes('const soakPool  = icOpts.dice;'));
  t.ok('the IC attack window starts from the option dice', actor.includes('value="${icOpts.dice}"'));
  const flows = read('scripts/SR3EOrthoIC.js');
  t.is('crippler and trace start from the option dice too', flows.split('\'IC dice (Security Value)\', figures.dice').length - 1, 2);
  const sheet = read('scripts/sheets/SR3EICSheetOrthodox.js');
  t.ok('the sheet edits each option', ['armor', 'shield', 'shift'].every(k => sheet.includes(`tick('${k}'`)) && sheet.includes('rating(\'expertOffense\''));
  t.ok('the data model declares them', read('scripts/data/ActorDataModels.js').includes('orthodoxOptions: new SchemaField'));
}
