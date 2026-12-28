/** Orthodox Black IC · SR3 p.230 · TODO 128. Pure rule, plus the sheet and card wiring. */
import { readFileSync } from 'node:fs';
import { OrthodoxBlackIC, BLACK_TYPES } from '../scripts/data/orthodox-black-ic.mjs';

export const name = 'orthodox-black-ic';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  t.eq('two types: lethal and non-lethal', BLACK_TYPES.map(x => OrthodoxBlackIC.kind(x)), ['lethal', 'nonlethal']);
  t.eq('Killer is not black IC', OrthodoxBlackIC.kind('Killer'), null);
  t.eq('"non lethal" spelled with a space still reads non-lethal', OrthodoxBlackIC.kind('Black IC (non lethal)'), 'nonlethal');

  const hit = { power: 10, level: 'D' };
  t.eq('lethal: Body, Physical, Hardening off the Power (Cybersushi, p.230: 10D − Hardening 1 = 9D)',
    OrthodoxBlackIC.deckerResist('lethal', hit, 1), { resistAttr: 'body', isStun: false, power: 9, level: 'D', noHackingPool: true });
  t.eq('non-lethal: Willpower, Stun (Mental)', [OrthodoxBlackIC.deckerResist('nonlethal', hit, 0).resistAttr,
    OrthodoxBlackIC.deckerResist('nonlethal', hit, 0).isStun], ['willpower', true]);
  t.eq('Hardening never takes the Power below 0', OrthodoxBlackIC.deckerResist('lethal', { power: 2, level: 'M' }, 5).power, 0);
  t.ok('the Hacking Pool may not be used', OrthodoxBlackIC.deckerResist('lethal', hit, 0).noHackingPool);
  t.eq('jack out: Willpower vs the Rating', OrthodoxBlackIC.jackOutTN(10), 10);
  t.eq('…+2 with the icon down (Cybersushi: 10 → 12)', OrthodoxBlackIC.jackOutTN(10, true), 12);

  const sheet = read('scripts/sheets/SR3EICSheetOrthodox.js');
  t.ok('the Orthodox IC sheet offers both black types', sheet.includes("'Black IC (Lethal)', 'Black IC (Non-lethal)'"));
  const actor = read('scripts/documents/SR3EActor.js');
  t.ok('the IC attack carries its type and rating', /icType:\s+sys\.orthodoxIcType/.test(actor) && /icRating:\s+rating/.test(actor));
  t.ok('a hit adds the black IC resistance card before the icon assign', actor.includes('SR3EActor._orthoBlackICHtml(ctx, { power: ctx.atkPower, level: OrthodoxCybercombat.stagedUp('));
  t.ok('the black IC soak reads Hardening from the Orthodox deck', /_orthoBlackICHtml\(ctx, staged\)[\s\S]{0,1000}(?:orthodoxDeck\?\.hardening|hardeningOf\()/.test(actor));
}
