/**
 * Belted ammunition's Availability · SR3 p.281 footnote "Belted ammo: add rounds/100 to Availability" (0.9.2 rules check).
 * The pack belts carry it, and the migration corrects an owned generated belt still at the loose rounds' figure.
 */
import { readFileSync } from 'node:fs';
import { BeltAvailability, BELTS, beltAvailability, beltRounds, looseName } from '../scripts/data/belt-availability.mjs';

export const name = 'belt-availability';

const doc = (pack, file) => JSON.parse(readFileSync(new URL(`../packs-src/${pack}/${file}`, import.meta.url), 'utf8')).doc;

export async function run(t) {
  t.eq('the footnote adds rounds/100: 16/2wks, 100 rounds → 17/2wks', BeltAvailability.beltAvailability('16/2wks', 100), '17/2wks');
  t.eq('5/3days, 100 rounds → 6/3days (the core table prints 6/3 days)', BeltAvailability.beltAvailability('5/3days', 100), '6/3days');
  t.eq('a base with no leading number is kept', beltAvailability('GM', 100), 'GM');
  t.eq('the rounds come from the name', [beltRounds('Assault Cannon Belt (100)'), beltRounds('Assault Cannon Rnds')], [100, 0]);
  t.eq('the loose rounds a belt points at', looseName('AV Assault Cannon Belt (100)'), 'AV Assault Cannon Rnds');

  // The packs: each belt is its loose rounds' Availability plus rounds/100, flagged.
  const packs = { 'Assault Cannon Belt (100)': ['sr3e-sr3-ammunition', 'assault-cannon-belt-100.751954c8013ba940.json', 'assault-cannon-rnds.c36f10efaef99df9.json'],
    'AV Assault Cannon Belt (100)': ['sr3e-cc-ammunition', 'av-assault-cannon-belt-100.ca8abeedb459cecd.json', 'av-assault-cannon-rnds.74efb1a6c13a2c66.json'] };
  for (const [n, [pack, belt, loose]] of Object.entries(packs)) {
    const b = doc(pack, belt), l = doc(pack, loose);
    t.eq(`${n}: the table's loose-rounds base is what the pack's loose rounds hold`, BELTS[n], l.system.availability);
    t.eq(`${n}: the pack belt is the base plus rounds/100`, b.system.availability, BeltAvailability.beltAvailability(l.system.availability, beltRounds(n)));
    t.ok(`${n}: the pack belt carries the beltAvail flag`, b.flags?.The2ndChumming3e?.beltAvail === true);
  }

  // The migration.
  const owned = av => ({ name: 'AV Assault Cannon Belt (100)', type: 'ammunition', flags: { The2ndChumming3e: { generatedBy: 'build-default-gear' } }, system: { availability: av } });
  const fix = BeltAvailability.fixItem(owned('16/2wks'));
  t.eq('an owned AV belt at the shipped 16/2wks goes to 17/2wks and is flagged', fix, { 'system.availability': '17/2wks', 'flags.The2ndChumming3e.beltAvail': true });
  const flagged = owned('16/2wks'); flagged.flags.The2ndChumming3e.beltAvail = true;
  t.eq('a flagged belt is left alone (idempotent)', BeltAvailability.fixItem(flagged), null);
  t.eq('a GM-edited Availability is left alone', BeltAvailability.fixItem(owned('20/1wk')), null);
  t.eq('a hand-made belt (no generator flag) is left alone', BeltAvailability.fixItem({ ...owned('16/2wks'), flags: {} }), null);
  t.eq('the core belt already printed the footnote: left alone', BeltAvailability.fixItem({ ...owned('6/3days'), name: 'Assault Cannon Belt (100)' }), null);
  t.eq('a different type is left alone', BeltAvailability.fixItem({ ...owned('16/2wks'), type: 'gear' }), null);

  const mig = readFileSync(new URL('../scripts/SR3EMigrations.js', import.meta.url), 'utf8');
  t.ok('the 0.10.0 migration runs BeltAvailability.fixItem', /version: '0\.10\.0'[\s\S]{0,900}fixItem: item => BeltAvailability\.fixItem\(item\)/.test(mig));
}
