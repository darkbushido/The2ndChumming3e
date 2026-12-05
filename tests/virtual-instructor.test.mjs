/**
 * Virtual Instructor chips priced by the formula · TODO 310 (SR3 p.95, p.223, p.296).
 * The rule is pure (`scripts/data/virtual-instructor.mjs`); the packs and level table are checked against it, and the
 * 0.10.0 world migration corrects only an owned copy that still holds the shipped figure.
 */
import { readFileSync } from 'node:fs';
import { VirtualInstructor as V, VI_MULTIPLIER } from '../scripts/data/virtual-instructor.mjs';
import { MOD_RATING_TABLE } from '../scripts/data/mod-rating-table.mjs';
import { ModRatings } from '../scripts/data/mod-ratings.mjs';

export const name = 'virtual-instructor';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  /* ── SR3 p.223 Program Size Table: rating² × multiplier ── */
  t.is('p.95: virtual instructors have multiplier 3', VI_MULTIPLIER, 3);
  t.is('p.223: rating 4, multiplier 3 is 48', V.programSize(4), 48);
  t.is('p.223: rating 11, multiplier 3 is 363', V.programSize(11), 363);
  t.is('p.223: rating 14, multiplier 10 is 1,960', V.programSize(14, 10), 1960);

  /* ── p.95 adds the RATINGS, then sizes; p.296 prices Mp × 100¥, Availability ratings total/72 hrs, SI 1 ── */
  t.eq('skill 7 + Instruction 4: 363 Mp, 36,300¥, 11/72hrs, SI 1', V.price({ skill: 7, instruction: 4 }),
    { total: 11, mp: 363, cost: 36300, availability: '11/72hrs', streetIndex: '1' });
  t.eq('skill 1 + Instruction 1: 12 Mp, 1,200¥', V.price({ skill: 1, instruction: 1 }),
    { total: 2, mp: 12, cost: 1200, availability: '2/72hrs', streetIndex: '1' });
  t.eq('p.95: a restricted skill doubles the Street Index and takes Availability 10+', V.price({ skill: 3, instruction: 2, restricted: true }),
    { total: 5, mp: 75, cost: 7500, availability: '10/72hrs', streetIndex: '2' });
  t.is('…and a total above 10 keeps its own Availability', V.price({ skill: 8, instruction: 4, restricted: true }).availability, '12/72hrs');
  t.is('upstream Instruction: the level, capped at 4', [1, 3, 4, 5, 10].map(V.instructionFor).join(','), '1,3,4,4,4');

  /* ── The level table and the packs follow the module ── */
  for (const chip of ['Virt Instr Gen.', 'Virt Instr Spec']) {
    const rows = MOD_RATING_TABLE[`gear|${chip}`];
    t.ok(`${chip}: the level table has levels 1-10`, rows && Object.keys(rows).length === 10);
    for (let L = 1; L <= 10; L++) {
      const v = V.forLevel(L);
      t.is(`${chip} level ${L}: cost ${v.cost}`, rows?.[L]?.cost, v.cost);
      t.is(`${chip} level ${L}: ${v.availability}`, rows?.[L]?.availability, v.availability);
      t.ok(`${chip} level ${L}: Memory ${v.mp}`, rows?.[L]?.description?.includes(`Memory:</strong> ${v.mp}</p>`));
    }
  }
  for (const f of ['virt-instr-gen.6eb8a46819080ba8.json', 'virt-instr-spec.5f5a3b1fe50cf0a7.json']) {
    const d = JSON.parse(read(`packs-src/sr3e-sr3-gear/${f}`)).doc;
    t.is(`${d.name}: the pack document is level 1`, d.system.rating, 1);
    t.is(`${d.name}: priced 1,200¥ (12 Mp × 100)`, d.system.cost, 1200);
    t.ok(`${d.name}: the note states the formula`, d.system.description.includes('multiplier 3'));
  }

  /* ── The 0.10.0 migration ── */
  t.is('shipped Gen. level 7 was 195 Mp', V.shippedMp('Virt Instr Gen.', 7), 195);
  t.is('shipped Spec level 5 was 98 Mp', V.shippedMp('Virt Instr Spec', 5), 98);
  const copy = (nm, L, cost, mp) => ({ type: 'gear', name: nm, system: { rating: L, cost, description: `<p><strong>Type:</strong> Virt<br><strong>Memory:</strong> ${mp}</p>` } });
  const up = V.fixItem(copy('Virt Instr Gen.', 7, 19500, 195));
  t.is('a shipped Gen. 7 copy is repriced', up?.['system.cost'], 36300);
  t.ok('…and its Memory line says 363', up?.['system.description']?.includes('Memory:</strong> 363</p>'));
  t.is('a shipped Spec 1 copy (500¥) is repriced to 1,200¥', V.fixItem(copy('Virt Instr Spec', 1, 500, 5))?.['system.cost'], 1200);
  t.is('a GM\'s own price is left', V.fixItem(copy('Virt Instr Gen.', 7, 25000, 999)), null);
  t.is('a corrected copy is left (idempotent)', V.fixItem(copy('Virt Instr Gen.', 7, 36300, 363)), null);
  t.is('another chip is not touched', V.fixItem(copy('Activesoft', 1, 600, 6)), null);
  t.is('a non-gear item is not touched', V.fixItem({ ...copy('Virt Instr Gen.', 1, 600, 6), type: 'weapon' }), null);
  t.is('a copy with no rating reads as level 1', V.fixItem({ type: 'gear', name: 'Virt Instr Gen.', system: { cost: 600 } })?.['system.cost'], 1200);

  const mig = read('scripts/SR3EMigrations.js');
  t.ok('the migration is registered for 0.10.0', /version: '0\.10\.0',\s*label: 'Virtual Instructor[^]*?VirtualInstructor\.fixItem/.test(mig));
  t.ok('the builder prices the rows by the module', /Virt Instr[^]*?VirtualInstructor\.forLevel/.test(read('tools/build-default-gear.mjs')));

  /* ── TODO 352: the chip's own Instruction rating ── */
  const chip = (rating, instruction, extra = {}) => ({ type: 'gear', name: 'Virt Instr Gen.',
    system: { rating, instruction, cost: 0, description: '<p><strong>Type:</strong> Virt<br><strong>Memory:</strong> 12</p>', ...extra } });
  t.is('no Instruction set: the level, at most 4 (a chip from before the field keeps its price)', V.instructionOf(chip(7, null)), 4);
  t.is('…and a level-2 chip reads 2', V.instructionOf(chip(2, undefined)), 2);
  t.is('a set Instruction is read', V.instructionOf(chip(7, 6)), 6);
  t.is('Instruction 0 is a real rating, not "unset"', V.instructionOf(chip(7, 0)), 0);
  t.is('isChip: the Spec chip', V.isChip({ type: 'gear', name: 'Virt Instr Spec' }), true);
  t.is('isChip: another chip is not', V.isChip({ type: 'gear', name: 'Activesoft' }), false);
  const u2 = V.change(chip(7, null), { instruction: 6 });
  t.eq('skill 7 + Instruction 6 = 13: 507 Mp, 50,700¥, 13/72hrs',
    [u2['system.rating'], u2['system.instruction'], u2['system.cost'], u2['system.availability']], [7, 6, 50700, '13/72hrs']);
  t.ok('…and the description says Memory 507', u2['system.description'].includes('Memory:</strong> 507</p>'));
  const bought = V.withInstruction({ type: 'gear', name: 'Virt Instr Spec', system: { rating: 3, cost: 10800, description: '' } }, 1);
  t.eq('Buy gear: a level-3 chip at Instruction 1 is 4² x 3 = 48 Mp, 4,800¥', [bought.system.instruction, bought.system.cost, bought.system.availability], [1, 4800, '4/72hrs']);
  t.is('level dropdown on a chip with its own Instruction prices from it', ModRatings.ratingChange(chip(1, 6), 7)['system.cost'], 50700);
  t.ok('…and its description says that size', ModRatings.ratingChange(chip(1, 6), 7)['system.description'].includes('Memory:</strong> 507</p>'));
  t.is('…a chip with no Instruction keeps the table row', ModRatings.ratingChange(chip(1, null), 7)['system.cost'], 36300);

  const model = read('scripts/data/ItemDataModels.js');
  t.ok('GearData declares a nullable `instruction` (null = the old price)', /instruction:\s*new NumberField\(\{[^}]*nullable: true, initial: null/.test(model));
  const sheet = read('scripts/sheets/SR3EItemSheet.js');
  t.ok('the gear sheet shows the Instruction field', /case 'gear':[^]*?_instructionField\(s\)/.test(sheet));
  t.ok('…wired to reprice through VirtualInstructor.change', /vi-instruction-input[^]*?_onInstructionChange/.test(sheet) && /_onInstructionChange[^]*?VirtualInstructor\.change/.test(sheet));
  const buy = read('scripts/SR3EPurchase.js');
  t.ok('Buy gear has an Instruction row for a chip', /id="sr-buy-instr-row"/.test(buy) && /id="sr-buy-instr"/.test(buy));
  t.ok('…each cart line and the result carry the Instruction', (buy.match(/instruction: viInstr\(el\),/g) ?? []).length === 2);
  t.ok('…and delivery prices the chip at it', /line\.instruction != null[^;]*VirtualInstructor\.withInstruction/.test(buy));

  /* ── An owned copy is named for its level (live check 2026-12-04) ── */
  t.is('"Virt Instr Gen. [7]" is the Gen. chip', V.plainName('Virt Instr Gen. [7]'), 'Virt Instr Gen.');
  t.is('isChip: an owned "[7]" copy', V.isChip({ type: 'gear', name: 'Virt Instr Spec [7]' }), true);
  t.is('the migration reprices an owned "Virt Instr Gen. [7]" still at 19,500¥', V.fixItem(copy('Virt Instr Gen. [7]', 7, 19500, 195))?.['system.cost'], 36300);
  t.is('…and an owned "Virt Instr Spec [1]" at 500¥', V.fixItem(copy('Virt Instr Spec [1]', 1, 500, 5))?.['system.cost'], 1200);
}
