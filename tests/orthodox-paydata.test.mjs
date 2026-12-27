/** Random paydata · Matrix sourcebook p.50 (Worm Table p.116) · TODO 441. */
import { OrthodoxPaydata as PD, PAYDATA, FILE_DEFENSES, BASE_VALUE } from '../scripts/data/orthodox-paydata.mjs';
import { readSource as read } from './helpers/source.mjs';

export const name = 'orthodox-paydata';

const faces = (...list) => { let i = 0; return () => (list[Math.min(i++, list.length - 1)] - 1) / 6; };

export async function run(t) {
  const range = code => [PD.rollPoints(code, faces(1)), PD.rollPoints(code, faces(6))];
  t.eq('Blue holds 1D6−1 points', range('Blue'), [0, 5]);
  t.eq('Green holds 2D6−2', range('Green'), [0, 10]);
  t.eq('Orange holds 2D6', range('Orange'), [2, 12]);
  t.eq('Red holds 2D6+2', range('Red'), [4, 14]);
  t.eq('Mp per point: 2D6 × 20 / 15 / 10 / 5', ['Blue', 'Green', 'Orange', 'Red'].map(c => PD.rollSize(c, faces(3, 3))), [120, 90, 60, 30]);
  t.eq('the book example: a 2D6 of 6 on Green is 90 Mp, of 12 is 180 Mp', [PD.rollSize('Green', faces(3, 3)), PD.rollSize('Green', faces(6, 6))], [90, 180]);
  t.eq('the table has the four codes', Object.keys(PAYDATA), ['Blue', 'Green', 'Orange', 'Red']);
  t.eq('Black reads the Red row, an unknown code Green', [PD.tableCode('Black'), PD.tableCode('Plaid')], ['Red', 'Green']);

  const row = code => [1, 2, 3, 4, 5, 6].map(f => PD.rollDefense(code, faces(f, 1)).kind);
  t.eq('Blue file defences', row('Blue'), ['none', 'none', 'none', 'scramble', 'scramble', 'scramble']);
  t.eq('Green file defences', row('Green'), ['none', 'none', 'scramble', 'scramble', 'bomb', 'bomb']);
  t.eq('Orange file defences', row('Orange'), ['none', 'scramble', 'scramble', 'bomb', 'bomb', 'worm']);
  t.eq('Red file defences (never unprotected)', row('Red'), ['scramble', 'scramble', 'bomb', 'bomb', 'worm', 'worm']);
  t.ok('every row has six faces', Object.values(FILE_DEFENSES).every(r => r.length === 6));
  t.eq('only the Blue 4 is marked as a gap in print', [PD.rollDefense('Blue', faces(4)).gap, PD.rollDefense('Blue', faces(5)).gap], [true, false]);
  t.eq('data bomb on 1-4, Pavlov on 5-6', [PD.rollDefense('Red', faces(3, 4)).kind, PD.rollDefense('Red', faces(3, 5)).kind], ['bomb', 'pavlov']);
  t.eq('the Worm Table bands', [2, 3, 4, 5, 6, 8, 9, 10, 11, 12].map(n => PD.wormName(n)),
    ['Crashworm', 'Crashworm', 'Deathworm', 'Deathworm', 'Dataworm', 'Dataworm', 'Tapeworm', 'Tapeworm', 'Ringworm', 'Ringworm']);

  const gen = PD.generate('Orange', faces(3));
  t.eq('a generated host: one file per point, each with size and defence', [gen.code, gen.files.length, gen.files[0].mp, gen.files[0].defense.kind], ['Orange', 6, 60, 'scramble']);

  t.eq('a point is 5,000¥', BASE_VALUE, 5000);
  t.eq('one point lost per unsold day', PD.unsold(5, 2), { points: 3, value: 15000 });
  t.eq('never below nothing', PD.unsold(2, 9), { points: 0, value: 0 });

  const fx = read('scripts/SR3EOrthoHost.js');
  t.ok('the window wires itself through render', /render: \(_event, dialog\) => SR3EOrthoHost\.wirePaydata/.test(fx));
  t.ok('the list is kept in a flag on the host', /setFlag\(SYSTEM, 'paydata', pay\)/.test(fx));
  t.ok('the host sheet opens it', /openPaydata:\s+SR3EHostSheetOrthodox\._onOpenPaydata/.test(read('scripts/sheets/SR3EHostSheetOrthodox.js')));
}
