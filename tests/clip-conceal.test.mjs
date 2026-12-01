/**
 * A prepacked clip's Concealability takes SR3 p.281's footnote — "-1 Concealability per extra 10 rounds of ammo" —
 * the maintainer's ruling in the 0.9.2 rules check. Pure rule, the packs, and the world migration.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { ClipConceal } from '../scripts/data/clip-conceal.mjs';

export const name = 'clip-conceal';

const PACKS = new URL('../packs-src/', import.meta.url);
const AMMO = ['sr3e-sr3-ammunition', 'sr3e-cc-ammunition', 'sr3e-mm-ammunition'];

export async function run(t) {
  const { penalty, clipConceal, fixItem } = ClipConceal;
  t.eq('10 and 19 rounds: no penalty', [penalty(10), penalty(19)], [0, 0]);
  t.eq('20, 35, 60 rounds: -1, -2, -5', [penalty(20), penalty(35), penalty(60)], [1, 2, 5]);
  t.eq('an 8 in a 20-round clip is 7 (SR3 p.281)', clipConceal('8', 20), '7');
  t.eq('a 9 in a 50-round clip is 5', clipConceal('9', 50), '5');
  t.eq('a non-numeric cell is kept', clipConceal('-', 30), '-');

  // The packs: every generated clip of 20+ rounds carries the flag, and its figure sits below the 10-round clip's.
  const docs = AMMO.flatMap(p => readdirSync(new URL(`${p}/`, PACKS)).filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(readFileSync(new URL(`${p}/${f}`, PACKS), 'utf8')).doc));
  const clips = docs.filter(d => d?.flags?.The2ndChumming3e?.generatedBy === 'build-default-gear' && /^\d+-Rnd Clip \(/.test(d.name));
  const big = clips.filter(d => penalty(/^(\d+)/.exec(d.name)[1]) > 0);
  t.ok('the packs carry the corrected clips', big.length >= 150);
  t.eq('every 20+ round clip is flagged corrected', big.filter(d => !d.flags.The2ndChumming3e.clipConceal).map(d => d.name), []);
  const ten = new Map(clips.filter(d => /^10-Rnd/.test(d.name)).map(d => [`${d.system.bookPage}|${d.name.replace(/^\d+/, '')}`, d]));
  const wrong = big.filter(d => {
    const base = ten.get(`${d.system.bookPage}|${d.name.replace(/^\d+/, '')}`);
    return base && /^\d+$/.test(base.system.concealability)
      && d.system.concealability !== clipConceal(base.system.concealability, /^(\d+)/.exec(d.name)[1]);
  }).map(d => `${d.name}: ${d.system.concealability}`);
  t.eq('each clip is the 10-round figure less the footnote', wrong, []);

  // The migration.
  const old = { type: 'ammunition', name: '20-Rnd Clip (APDS)', system: { concealability: '8' },
    flags: { The2ndChumming3e: { generatedBy: 'build-default-gear' } } };
  const d = fixItem(old);
  t.eq('an old owned 20-round clip is corrected and flagged', d, { 'system.concealability': '7', 'flags.The2ndChumming3e.clipConceal': true });
  const after = { ...old, system: { concealability: '7' }, flags: { The2ndChumming3e: { generatedBy: 'build-default-gear', clipConceal: true } } };
  t.eq('a second run changes nothing (idempotent)', fixItem(after), null);
  t.eq('a 10-round clip is left', fixItem({ ...old, name: '10-Rnd Clip (APDS)' }), null);
  t.eq('a GM-made clip (no generator flag) is left', fixItem({ ...old, flags: {} }), null);
  t.eq('a non-numeric figure is left', fixItem({ ...old, system: { concealability: '' } }), null);

  const mig = readFileSync(new URL('../scripts/SR3EMigrations.js', import.meta.url), 'utf8');
  t.ok('the 0.10.0 migration runs ClipConceal.fixItem', /version: '0\.10\.0'[\s\S]{0,900}fixItem: item => ClipConceal\.fixItem\(item\)/.test(mig));
}
