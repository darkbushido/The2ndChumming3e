/** Orthodox IC options · Matrix pp.83-86 · TODO 441. Pure rules, plus the wiring. */
import { OrthodoxICOptions as O } from '../scripts/data/orthodox-ic-options.mjs';
import { readSource as read } from './helpers/source.mjs';

export const name = 'orthodox-ic-options';

export async function run(t) {
  const sys = (orthodoxOptions, extra = {}) => ({ orthodoxOptions, ...extra });

  t.eq('an IC saved before options existed reads as none', O.read({}),
    { armor: false, shield: false, shift: false, expertOffense: 0, expertDefense: 0 });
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
