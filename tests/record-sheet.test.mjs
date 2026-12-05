/**
 * 🖨 Character Record Sheet PDF · TODO 302 rework (TODO 355).
 *
 * The field mapping (`scripts/data/record-sheet.mjs`) is tested behaviourally; the PDF builder is run for
 * real against the vendored pdf-lib and its form fields read back. The sheet's header control is a
 * SOURCE-LEVEL check; TESTING.md §88 and tests/e2e/record-sheet.spec.mjs cover the live client.
 *
 * Suites call through `RecordSheet.*` so the mutants in tests/mutants.mjs can reach them.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as PDFLib from '../scripts/lib/pdf-lib/pdf-lib.min.mjs';
import { RecordSheet, ROWS } from '../scripts/data/record-sheet.mjs';
import { build, readFields } from '../scripts/data/record-sheet-pdf.mjs';

export const name = 'record-sheet';
const read = rel => readFileSync(fileURLToPath(new URL(`../${rel}`, import.meta.url)), 'utf8');
const item = (type, name, system = {}) => ({ type, name, system });

const actor = {
  name: 'Kat <Razor>', type: 'character',
  system: {
    metatype: 'elf', gender: 'F', age: '24', height: '1.8 m',
    attributes: {
      body: { value: 4, base: 3 }, quickness: { value: 6, base: 6 }, strength: { value: 3, base: 3 },
      charisma: { value: 5, base: 5 }, intelligence: { value: 5, base: 5 }, willpower: { value: 4, base: 4 },
      essence: { value: 4.35 }, magic: { value: 3, base: 6 }, reaction: { value: 7, base: 5 },
    },
    derived: { initiative: 7, initiativeDice: 2, combatPool: 7, spellPool: 4 },
    wounds: { stun: { value: 2, max: 10 }, physical: { value: 4, max: 10 }, overflow: { value: 0 } },
    karma: 3, totalKarma: 40, karmaPool: 2, nuyen: 1500, streetCred: 2, magicTradition: 'Hermetic',
    notes: 'SECRET-NOTES',
  },
  items: [
    item('skill', 'Pistols', { rating: 5, skillType: 'active', specialisations: [{ name: 'Ares Predator', level: 2 }] }),
    item('skill', 'Elven', { rating: 4, skillType: 'language' }),
    item('skill', 'Corp Politics', { rating: 3, skillType: 'knowledge' }),
    item('skill', 'Athletics', { rating: 2, skillType: 'active' }),
    item('firearm', 'Ares Predator', { damage: '9M', mode: 'SA', ammunition: '15(c)', category: 'HPist', concealability: '5', recoilMod: 1 }),
    item('firearm', 'Odd Gun', { damage: '6L', category: 'HPist', rangeOverride: '2/4/6/8' }),
    item('melee', 'Katana', { damage: '(STR+3)M', reach: 1, category: 'Edg', concealability: '3' }),
    item('armor', 'Armor Jacket', { ballistic: 5, impact: 3, worn: true }),
    item('cyberware', 'Wired Reflexes', { rating: 1, essenceCost: 2, grade: 'Alpha' }),
    item('bioware', 'Muscle Toner', { rating: 1, bioIndex: 0.4 }),
    item('gear', 'Medkit', { rating: 3, quantity: 1 }),
    item('spell', 'Manabolt', { force: 5, drain: '(F/2)S' }),
    item('adeptpower', 'Improved Reflexes', { hasLevels: true, level: 2, powerCost: 1.5 }),
    item('contact', 'Fixer Joe', { archetype: 'Fixer', loyalty: 2, connection: 3 }),
  ],
};
const vehicle = {
  name: 'Roto-drone', type: 'vehicle',
  system: { vehicleType: 'drone', damage: { value: 3 }, attributes: { handling: { value: 4 }, handlingOffRoad: { value: 5 },
    speed: { value: 120 }, body: { value: 2 }, armor: { value: 0 }, sig: { value: 6 }, autonav: { value: 2 } } },
  items: [item('vehicleweapon', 'Ingram Smartgun', { damage: '7M' }), item('vehiclemod', 'Smart link')],
};
const RANGES = { HPist: [5, 20, 40, 60] };

export async function run(t) {
  /* ── helpers ── */
  t.eq('fit: short lists untouched', RecordSheet.fit([1, 2], 3, k => `+${k}`), [1, 2]);
  t.eq('fit: overflow becomes a "+N more" row', RecordSheet.fit([1, 2, 3, 4, 5], 3, k => `+${k}`), [1, 2, '+3']);
  t.eq('bands from the range table', RecordSheet.bands('HPist', RANGES), ['0-5', '6-20', '21-40', '41-60']);
  t.eq('a weapon\'s own bands win', RecordSheet.bands('HPist', RANGES, '2/4/6/8'), ['0-2', '3-4', '5-6', '7-8']);
  t.eq('unknown category: blank', RecordSheet.bands('Nope', RANGES), ['', '', '', '']);

  /* ── field values ── */
  const f = RecordSheet.fields(actor, [vehicle], { ranges: RANGES });
  const names = RecordSheet.fieldNames();
  t.is('field names are unique', new Set(names).size, names.length);
  t.eq('every value has a field, every field a value', Object.keys(f).sort(), [...names].sort());

  t.is('name (not escaped: a PDF is not HTML)', f.name, 'Kat <Razor>');
  t.is('race', f.race, 'Elf');
  t.is('description from height', f.description, 'Height 1.8 m');
  t.is('notes left blank (settled 2026-11-17)', f.notes, '');
  t.ok('no notes text anywhere', !Object.values(f).includes('SECRET-NOTES'));
  t.is('augmented Body', f['attr.body'], '4 (3)');
  t.is('Essence', f['attr.essence'], '4.35');
  t.is('Magic', f['attr.magic'], '3 (6)');
  t.is('Reaction', f.reaction, '7 (5)');
  t.is('Initiative', f.initiative, '7 + 2D6');

  t.eq('Stun: 2 boxes', [1, 2, 3].map(i => f[`stun.${i}`]), [true, true, false]);
  t.eq('Physical: 4 boxes', [4, 5].map(i => f[`physical.${i}`]), [true, false]);
  t.is('no overflow: blank', f.overflow, '');
  t.is('Karma Pool', f['karma.pool'], '2');
  t.is('Good Karma with the total', f['karma.good'], '3 (total 40)');

  t.eq('active skills first, then knowledge, then language',
    [1, 2, 3, 4].map(i => f[`skill.${i}.name`]), ['Athletics', 'Pistols (Ares Predator 7)', 'Corp Politics [K]', 'Elven [L]']);
  t.is('skill rating', f['skill.2.rating'], '5');
  t.is('Combat Pool', f['pool.combat'], '7');
  t.eq('Spell Pool in the first named pool', [f['pool.1.name'], f['pool.1.value']], ['Spell', '4']);
  t.is('unused pool row blank', f['pool.2.name'], '');

  t.eq('armour', [f['armor.1.type'], f['armor.1.rating']], ['Armor Jacket (worn)', '5/3']);
  t.is('bioware shows Bio Index', f['cyber.1.type'], 'Muscle Toner [0.4 BI]');
  t.is('cyberware grade and Essence', f['cyber.2.type'], 'Wired Reflexes (Alpha) [2 Ess]');
  t.eq('spell', [f['spell.1.name'], f['spell.1.force'], f['spell.1.drain']], ['Manabolt', '5', '(F/2)S']);
  t.eq('adept power after spells', [f['spell.2.name'], f['spell.2.force']], ['Improved Reflexes (adept, 3 PP)', '2']);

  t.is('weapons sorted', f['weapon.1.name'], 'Ares Predator');
  t.eq('firearm columns', ['type', 'conceal', 'mode', 'ammo', 'short', 'medium', 'long', 'extreme', 'damage', 'mods']
    .map(k => f[`weapon.1.${k}`]), ['HPist', '5', 'SA', '15(c)', '0-5', '6-20', '21-40', '41-60', '9M', 'RC 1']);
  t.eq('melee: reach, no range', [f['weapon.2.reach'], f['weapon.2.short']], ['1', '']);
  t.is('range override', f['weapon.3.short'], '0-2');

  t.is('gear', f['equipment.1'], 'Medkit R3 ×1');
  t.is('contact', f['contact.1'], 'Fixer Joe — Fixer (Loyalty 2, Connection 3)');
  t.eq('character notes', [1, 2, 3].map(i => f[`charnote.${i}`]), ['Tradition: Hermetic', 'Nuyen: 1500¥', 'Street Cred: 2']);

  t.is('vehicle type', f['vehicle.type'], 'Roto-drone (drone)');
  t.is('handling on/off-road', f['vehicle.handling'], '4/5');
  t.eq('signature / autopilot', [f['vehicle.signature'], f['vehicle.autopilot']], ['6', '2']);
  t.eq('vehicle damage boxes', [3, 4].map(i => f[`vehicle.damage.${i}`]), [true, false]);
  t.is('vehicle notes: weapons and mods', f['vehicle.notes'], 'Ingram Smartgun 7M; Smart link');

  /* ── overflow ── */
  const many = { name: 'X', system: {}, items: Array.from({ length: 40 }, (_, i) => item('skill', `S${String(i).padStart(2, '0')}`, { rating: 1 })) };
  const fm = RecordSheet.fields(many, []);
  t.is('last skill row counts the rest', fm[`skill.${ROWS.skill}.name`], `+${40 - ROWS.skill + 1} more skills`);
  const two = RecordSheet.fields({ name: 'Y', system: {}, items: [] }, [vehicle, { ...vehicle, name: 'Bike' }]);
  t.ok('a second vehicle is counted', two['vehicle.notes'].endsWith('+1 more vehicles'));

  const empty = RecordSheet.fields({ name: 'Joe', type: 'npc', system: {}, items: [] });
  t.is('mundane: no Magic', empty['attr.magic'], '');
  t.is('no vehicle: blank', empty['vehicle.type'], '');
  t.ok('no vehicle: no damage', !empty['vehicle.damage.1']);

  /* ── the PDF itself ── */
  const bytes = await build(PDFLib, f);
  t.ok('a PDF', new TextDecoder().decode(bytes.slice(0, 5)) === '%PDF-');
  const doc = await PDFLib.PDFDocument.load(bytes);
  t.is('two pages, like the book', doc.getPageCount(), 2);
  const back = await readFields(PDFLib, bytes);
  t.is('every field in the PDF', Object.keys(back).length, names.length);
  const wrong = names.filter(n => (typeof f[n] === 'boolean' ? back[n] !== f[n] : (back[n] ?? '') !== f[n]));
  t.eq('every field reads back what was filled', wrong, []);

  /* ── no book-derived files ── */
  t.ok('no page image or book PDF is loaded', !/\.(png|jpe?g|webp)['"]|FAN25000/.test(read('scripts/data/record-sheet.mjs') + read('scripts/data/record-sheet-pdf.mjs')));

  /* ── source level: the sheet ── */
  const src = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('header control', /_getHeaderControls\(\)[^]*?action: 'recordSheet'/.test(src));
  t.ok('action wired', /recordSheet:\s+SR3EActorSheet\._onRecordSheet/.test(src));
  t.ok('owners only', /_onRecordSheet\(\)[^]*?if \(!actor\.isOwner\) return/.test(src));
  t.ok('vendored pdf-lib loaded on demand', /_onRecordSheet\(\)[^]*?import\([^)]*pdf-lib\.min\.mjs/.test(src));
  t.ok('weapon ranges passed in', /_onRecordSheet\(\)[^]*?weaponRanges/.test(src));
  t.ok('vehicles filtered by what this user can see', /_onRecordSheet\(\)[^]*?testUserPermission\(game\.user, 'OBSERVER'\)/.test(src));
  t.ok('offered as a download', /_onRecordSheet\(\)[^]*?saveDataToFile|_onRecordSheet\(\)[^]*?\.download\s*=/.test(src));
}
