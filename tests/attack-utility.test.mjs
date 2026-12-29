/**
 * Attack utilities · MDF pp.29-30: only they do damage, at the Damage Level they were bought at. Overload L x2, M x3,
 * S x4, D x5; Biofeedback Nosebleed L x5, Blackout M x10, Killjoy S x15, Black Hammer D x20.
 */
import { readFileSync, readdirSync } from 'node:fs';
const { AttackUtility } = await import('../scripts/data/attack-utility.mjs');

export const name = 'attack-utility';

export async function run(t) {
  const prog = (nm, multiplier = 0, rating = 6, extra = {}) =>
    ({ id: nm, type: 'program', name: nm, system: { rating, multiplier, currentRating: 0, ...extra } });
  const code = p => { const r = AttackUtility.read(p); return r && `${r.level}${r.biofeedback ? ' bio' : ''}${r.stated ? '' : ' ?'}`; };

  t.eq('Overload multipliers x2 to x5 are L, M, S, D', [2, 3, 4, 5].map(m => code(prog('Attack', m))), ['L', 'M', 'S', 'D']);
  t.eq('the named Biofeedback utilities', ['Nosebleed', 'Blackout', 'Killjoy', 'Black Hammer'].map(n => code(prog(n))), ['L bio', 'M bio', 'S bio', 'D bio']);
  t.eq('x5 is Deadly Overload or Nosebleed: the name decides', [code(prog('Attack', 5)), code(prog('Attack: Nosebleed', 5))], ['D', 'L bio']);
  t.eq('x10, x15, x20 on an Attack item are Biofeedback', [10, 15, 20].map(m => code(prog('Attack', m))), ['M bio', 'S bio', 'D bio']);
  t.eq('a level in the name wins: Severe is Serious', [code(prog('Attack (Severe)', 2)), code(prog('Attack-6M')), code(prog('Deadly Attack'))], ['S', 'M', 'D']);
  t.eq('the eight in the compendium read as their own level (MDF p.30)', readdirSync(new URL('../packs-src/sr3e-mdf-programs/', import.meta.url)).filter(f => f.startsWith('attack-'))
    .map(f => JSON.parse(readFileSync(new URL(`../packs-src/sr3e-mdf-programs/${f}`, import.meta.url), 'utf8')).doc)
    .map(d => `${d.system.multiplier} ${code({ ...d, id: d._id })}`).sort((x, y) => parseInt(x) - parseInt(y) || (x < y ? -1 : 1)), ['2 L', '3 M', '4 S', '5 D', '5 L bio', '10 M bio', '15 S bio', '20 D bio']);
  t.is('an unlevelled Attack item (multiplier 0, as shipped before 0.10.0) states no level: Light assumed, to be asked', code(prog('Attack', 0)), 'L ?');
  t.eq('Browse, Decrypt, Exploit, Slow and Armor do no damage', ['Browse', 'Decrypt', 'Exploit', 'Slow', 'Armor'].map(n => AttackUtility.read(prog(n, 4, 6, { category: 'Offensive' }))), [null, null, null, null, null]);

  const items = [prog('Browse', 1, 9, { category: 'Offensive' }), prog('Attack', 3, 4), prog('Attack', 4, 6, { currentRating: 2 })];
  t.is('the best utility is picked by current rating, and Browse is never it', AttackUtility.best(items)?.level, 'M');
  t.is('no Attack utility: nothing (the caller keeps (MPCP)L)', AttackUtility.best([items[0], prog('Attack', 2, 0)]), null);
  t.is('a degraded program hits at its current rating', AttackUtility.best([prog('Attack', 2, 6, { currentRating: 3 })])?.rating, 3);
  t.ok('the dialog row asks, defaults to Light and says why',
    /value="L" selected/.test(AttackUtility.levelSelectHtml('x', 'Attack')) && /states no level/.test(AttackUtility.levelSelectHtml('x', 'Attack')));

  const src = readFileSync(new URL('../scripts/documents/SR3EActor.js', import.meta.url), 'utf8');
  t.ok('no site picks a weapon by its category any more', !/\/(exploit\|)?attack\|offensive/.test(src));
  t.is('agent and decker corners both use AttackUtility.best', (src.match(/AttackUtility\.best\(/g) ?? []).length, 2);
  t.ok('the program roll attacks only with an Attack utility', /const utility\s+= AttackUtility\.read\(item\);\s+const isOffensive = !!utility;/.test(src));
  t.is('all three dialogs ask for an unstated level', (src.match(/AttackUtility\.levelSelectHtml\(/g) ?? []).length, 3);
  t.ok('a Biofeedback utility takes the Biofeedback path, attacking or defending', /atkWins \? ctx\.atkBiofeedback : ctx\.defBiofeedback/.test(src));
  const sheet = readFileSync(new URL('../scripts/sheets/SR3EActorSheet.js', import.meta.url), 'utf8');
  t.eq('an attack starts at TN 4, another program at 6 (MDF p.26)', [AttackUtility.baseTN(AttackUtility.read(prog('Attack', 4))), AttackUtility.baseTN(null)], [4, 6]);
  t.ok('a host Alert does not raise an attack (MDF p.25: Hacking tests only)', /const firstAlertPenalty = !utility && /.test(src) && /AttackUtility\.baseTN\(utility\) \+/.test(src));
  t.ok('a slot-loaded program keeps its multiplier when rolled', /category: u\.category \?\? '', multiplier: u\.multiplier/.test(sheet));
}
