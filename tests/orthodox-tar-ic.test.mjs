/** Orthodox Tar Baby and Tar Pit IC · SR3 p.228-230 · TODO 372. Pure rules, plus the sheet and card wiring. */
import { readFileSync } from 'node:fs';
import { OrthodoxTarIC } from '../scripts/data/orthodox-tar-ic.mjs';

export const name = 'orthodox-tar-ic';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  t.eq('two kinds of tar IC', ['Tar Baby', 'Tar Pit'].map(x => OrthodoxTarIC.kind(x)), ['baby', 'pit']);
  t.eq('Killer is not tar IC', OrthodoxTarIC.kind('Killer'), null);

  // p.228, the book's example: Analyze-6 meets Tar Baby-8 — Tar Baby (6) Test, Analyze (8) Test.
  t.eq('each rolls its own rating against the other', OrthodoxTarIC.opposed(8, 6), { icDice: 8, icTN: 6, utilDice: 6, utilTN: 8 });
  t.eq('the TN never drops below 2', OrthodoxTarIC.opposed(1, 1).icTN, 2);
  t.is('more successes: the IC wins', OrthodoxTarIC.icWins(3, 2), true);
  t.is('a tie is not a win for the IC', OrthodoxTarIC.icWins(2, 2), false);
  t.is('no successes either side: not a win', OrthodoxTarIC.icWins(0, 0), false);

  t.eq('Tar Pit Test: IC rating dice vs MPCP + Hardening (p.229-230)', OrthodoxTarIC.pitTest(6, 8, 2), { dice: 6, tn: 10 });
  t.eq('…no Hardening', OrthodoxTarIC.pitTest(5, 7, 0), { dice: 5, tn: 7 });
  t.is('no successes: only a tar baby', OrthodoxTarIC.pitCorrupts(0), false);
  t.is('one success corrupts every copy', OrthodoxTarIC.pitCorrupts(1), true);

  t.ok('armor and sleaze are passive (p.228)', OrthodoxTarIC.isPassive('Armor') && OrthodoxTarIC.isPassive('Sleaze'));
  t.ok('Attack is not passive', !OrthodoxTarIC.isPassive('Attack (Serious)'));
  t.is('a passive program is flagged whatever the target', OrthodoxTarIC.mismatch({ name: 'Armor', category: 'defense' }, 'defensive'), 'passive: tar IC ignores it');
  t.is('the wrong type is flagged', OrthodoxTarIC.mismatch({ name: 'Analyze', category: 'utility' }, 'offensive'), 'not offensive');
  t.is('the right type is not', OrthodoxTarIC.mismatch({ name: 'Analyze', category: 'utility' }, 'operational'), '');
  t.is('no target set: nothing flagged', OrthodoxTarIC.mismatch({ name: 'Analyze', category: 'utility' }, ''), '');

  const deck = [{ id: 'a', name: 'Analyze' }, { id: 'b', name: 'Browse' }, { id: 'c', name: 'analyze ' }];
  t.eq('a crash takes the one copy', OrthodoxTarIC.affected(deck, 'a', 'crashed'), ['a']);
  t.eq('corruption takes every copy on the deck', OrthodoxTarIC.affected(deck, 'a', 'corrupted'), ['a', 'c']);
  t.eq('a program that is gone marks nothing', OrthodoxTarIC.affected(deck, 'z', 'corrupted'), []);

  const icSheet = read('scripts/sheets/SR3EICSheetOrthodox.js');
  t.ok('the Orthodox IC sheet offers both tar types', /'Tar Baby', 'Tar Pit'/.test(icSheet));
  t.ok('…and the target type field', icSheet.includes('name="system.orthodoxTarTarget"') && icSheet.includes('${this._buildTarTarget(sys)}'));
  t.ok('both new fields are in the data models',
    /orthodoxTarTarget:\s*new StringField/.test(read('scripts/data/ActorDataModels.js'))
    && /tarState:\s*new StringField/.test(read('scripts/data/ItemDataModels.js')));
  const actor = read('scripts/documents/SR3EActor.js');
  t.ok('a tar IC\'s attack does no damage: it goes to the Opposed Test',
    /async rollOrthodoxICAttack\(\) \{[\s\S]{0,300}OrthodoxTarIC\.kind\(sys\.orthodoxIcType\)\) return game\.sr3e\.SR3ETarIC\.start\(this\)/.test(actor));
  const flow = read('scripts/SR3ETarIC.js');
  t.ok('both programs\' explosions are waited for', flow.includes("rollOpposedPair('ortho-tar'"));
  t.ok('…and the Tar Pit Test\'s', /rollThen\(ic, ctx\.dice, ctx\.tn,[\s\S]{0,120}kind: 'tarPit'/.test(flow));
  t.ok('the secret Sensor Test is whispered to the GM', /SR3EQuery\.whisperGM\(\{\s*content: `[^`]*Secret Sensor Test/.test(flow));
  const main = read('scripts/sr3e.js');
  t.ok('the GM alone rolls the Tar Pit Test and undeploys', (main.match(/'sr-tar-(pit|spent)-btn',\s*\(\) => game\.user\.isGM/g) ?? []).length === 2);
  t.ok('the decker\'s owner may mark the program', /'sr-tar-mark-btn',\s*pl => _mine\(pl\)/.test(main));
  t.ok('the pit test is a step the ⏳ panel sees', read('scripts/data/open-steps.mjs').includes("'sr-tar-pit-btn'"));
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('a marked program can be reloaded from the sheet',
    sheet.includes('data-action="reloadProgram"') && /reloadProgram:\s+SR3EActorSheet\._onReloadProgram/.test(sheet));
}
