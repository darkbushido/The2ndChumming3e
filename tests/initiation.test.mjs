/**
 * Initiation, geasa and metamagic · MitS pp.30-34, 57-79 (TODO 228). Rules are pure; the sheet block and dialog are
 * checked at source level (they can't be imported without Foundry).
 */
import { readFileSync } from 'node:fs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');
const { Initiation } = await import('../scripts/data/initiation.mjs');
const { Geasa } = await import('../scripts/data/geasa.mjs');

export const name = 'initiation';

function character(extra = {}, magic = 5) {
  const a = { body: 3, quickness: 4, intelligence: 5, willpower: 4, charisma: 3, strength: 3, magic };
  const actor = Object.create(SR3EActor.prototype);
  actor.system = {
    attributes: Object.fromEntries(Object.entries(a).map(([k, v]) => [k, { base: v, value: v }])),
    wounds: { physical: { value: 0, max: 10 }, stun: { value: 0, max: 10 } },
    combatPoolSpent: 0, spellPoolSpent: 0, ...extra,
  };
  actor.items = []; actor.type = 'character'; actor.getFlag = () => undefined;
  return actor;
}

export async function run(t) {
  /* ── The Karma cost (MitS p.58 Initiation Cost Table; the guide's worked table) ── */
  const table = { 1: [18, 15, 12, 9], 2: [21, 17, 14, 10], 3: [24, 20, 16, 12], 4: [27, 22, 18, 13], 5: [30, 25, 20, 15], 6: [33, 27, 22, 16] };
  for (const [g, row] of Object.entries(table)) {
    const got = [Initiation.cost(g), Initiation.cost(g, { ordeal: true }), Initiation.cost(g, { group: true }), Initiation.cost(g, { group: true, ordeal: true })];
    t.is(`grade ${g}: alone / ordeal / group / group+ordeal`, got.join('/'), row.join('/'));
  }
  t.is('base cost is 5 + the grade', Initiation.baseCost(3), 8);
  t.is('an ordeal takes 0.5 off the multiplier', Initiation.multiplier({ ordeal: true }), 2.5);
  t.is('Eli, grade 2 with an ordeal: 7 × 2.5 = 17.5 rounds DOWN to 17 (p.58)', Initiation.cost(2, { ordeal: true }), 17);

  /* ── The three options ─────────────────────────────────────────────────────── */
  const p = Initiation.plan({ grade: 0, magicBase: 5, karma: 20, option: 'technique' });
  t.is('technique: grade 1, Magic 6, 18 Karma, 2 left', [p.grade, p.magic, p.cost, p.afterKarma].join('/'), '1/6/18/2');
  t.ok('short of Karma is flagged, not refused', Initiation.plan({ karma: 5 }).short === true);
  t.is('shedding a geas raises the base by 1 (the offset point turns real)', Initiation.plan({ magicBase: 5, option: 'geas' }).magic, 6);
  t.is('…which is no NEW Magic: net 0', Initiation.option('geas').net, 0);
  t.is('a geas ordeal sits on the new point, so the base does not rise', Initiation.plan({ magicBase: 5, option: 'technique', ordealKey: 'geas', ordeal: true }).magic, 5);
  t.ok('…and flags geasOrdeal', Initiation.plan({ ordealKey: 'geas', ordeal: true }).geasOrdeal);
  t.ok('a geas ordeal is meaningless with the shed-a-geas option', !Initiation.plan({ option: 'geas', ordealKey: 'geas', ordeal: true }).geasOrdeal);
  t.ok('only the Awakened initiate', Initiation.canInitiate(1) && !Initiation.canInitiate(0));
  t.is('astral signature TN is 6 + the new grade (Bandi: 6+3 = 9)', Initiation.signatureTN(3), 9);
  t.is('…each earlier failure adds 1', Initiation.signatureTN(3, 2), 11);
  t.ok('two successes alter it, one does not', Initiation.signatureChanged(2) && !Initiation.signatureChanged(1));
  t.ok('an oath is for group members only', !Initiation.ordealsFor({}).some(o => o.key === 'oath') && Initiation.ordealsFor({ group: true }).some(o => o.key === 'oath'));
  t.is('eight ordeals', Initiation.ORDEALS.length, 8);

  /* ── Metamagic learning (pp.69-70) ─────────────────────────────────────────── */
  t.is('twelve techniques', Initiation.TECHNIQUES.length, 12);
  t.is('adepts learn only Centering, Divining, Masking', Initiation.TECHNIQUES.filter(x => Initiation.canLearn(x.key, 'adept')).map(x => x.key).join(), 'centering,divining,masking');
  t.ok('conjurers cannot learn Quickening or Shielding', !Initiation.canLearn('quickening', 'conjurer') && !Initiation.canLearn('shielding', 'conjurer') && Initiation.canLearn('anchoring', 'conjurer'));
  t.ok('a magician learns any', Initiation.TECHNIQUES.every(x => Initiation.canLearn(x.key, 'magician')));
  t.is('a known technique is not offered again', Initiation.available([{ key: 'centering' }], 'adept').map(x => x.key).join(), 'divining,masking');
  t.is('teacher test TN is 8 − teacher grade', Initiation.teachTN(3), 5);
  t.is('14 days ÷ successes, rounded up', [Initiation.teachDays(1), Initiation.teachDays(3), String(Initiation.teachDays(0))].join('/'), '14/5/null');
  t.is('an outside teacher: grade × 1,000¥ a day; a group teaches free', `${Initiation.teachFee(2, 5)}/${Initiation.teachFee(2, 5, { group: true })}`, '10000/0');
  t.is('astral quest rating = techniques known, days equal it, TN at least 2 (MitS p.70)', `${Initiation.questRating(3)}/${Initiation.questDays(3)}/${Initiation.questTN(3)}`, '3/3/3');
  t.is('a first quest: rating 0, TN 2, one day shown', `${Initiation.questRating(0)}/${Initiation.questTN(0)}/${Initiation.questDays(0)}/${Initiation.questTN(1)}`, '0/2/1/2');
  t.ok('a third failure, or all 1s, is final', !Initiation.failure(0).never && !Initiation.failure(1).never && Initiation.failure(2).never && Initiation.failure(0, true).never);

  /* ── Geasa (pp.31-33) ──────────────────────────────────────────────────────── */
  const g1 = Geasa.make('gesture'), g2 = Geasa.make('domain', 'the city');
  const kept = [g1, g2], brk = [{ ...g1, broken: true }, g2];
  t.is('at most unaugmented Willpower geasa', Geasa.max(4), 4);
  t.ok('a geas can be taken with room and Magic left, not at the limit nor at Magic 0',
    Geasa.canTake(kept, 4, 5) && !Geasa.canTake(kept, 2, 5) && !Geasa.canTake([], 4, 0));
  t.is('kept geasa put the lost points back (+1 each)', Geasa.magicBonus(kept, 4), 2);
  t.is('any broken: the whole offset is gone (Rikki: 6 → 4)', Geasa.magicBonus(brk, 4), 0);
  t.is('…losing one point per geas', Geasa.magicLostToBreak(brk, 4), 2);
  t.is('Magic 0: mundane, geasa do nothing', Geasa.magicBonus(kept, 0), 0);
  t.is('broken: +1 TN per geas on Magical Skill Tests (Rikki: +2)', Geasa.skillTN(brk), 2);
  t.is('kept: no TN penalty', Geasa.skillTN(kept), 0);
  t.ok('only Magical Skills take it', Geasa.appliesToCategory('Magical skills') && !Geasa.appliesToCategory('Physical skills'));
  t.ok('an ordeal geas can never be shed; another can', Geasa.shed([Geasa.make('gesture', '', 'ordeal')], 'x') === null
    && Geasa.shed([{ ...g1, source: 'ordeal' }], g1.id) === null && Geasa.shed(kept, g1.id).length === 1);
  t.is('Rikki Ratboy: base 4 (Magic 6 less two), both geasa broken → Magic 4, +2', `${4 + Geasa.magicBonus(brk, 4)}/${Geasa.skillTN(brk)}`, '4/2');

  /* ── The actor: effective Magic and the roll TN ────────────────────────────── */
  const a = character({ geasa: kept }, 4); a.prepareDerivedData();
  t.is('derived Magic = base 4 + 2 kept geasa = 6', a.system.attributes.magic.value, 6);
  const b = character({ geasa: brk }, 4); b.prepareDerivedData();
  t.is('with one broken it falls to the base 4', b.system.attributes.magic.value, 4);
  const c = character({}, 4); c.prepareDerivedData();
  t.is('no geasa: unchanged', c.system.attributes.magic.value, 4);

  /* ── A grade's Magic is on top of what Essence allows (MitS p.58; SR3 p.160) ── */
  const magicOf = (base, essence, initiateGrade) => { const x = character({ initiateGrade }, base); x.system.attributes.essence = { base: essence, value: essence }; x.prepareDerivedData(); return x.system.attributes.magic.value; };
  t.is('Bandi: Magic 8 at grade 2 is 8, not capped at Essence 6', Initiation.magicFromEssence(8, 6, 2), 8);
  t.is('a grade-0 magician is still capped by Essence (4.5 → 4)', Initiation.magicFromEssence(6, 4.5, 0), 4);
  t.is('an initiate loses the point Essence costs, and keeps the grades', Initiation.magicFromEssence(8, 5.8, 2), 7);
  t.is('a grade adds nothing to a Magic typed lower', Initiation.magicFromEssence(5, 6, 2), 5);
  t.is('derived: Magic 7 at grade 1 is 7', magicOf(7, 6, 1), 7);
  t.is('derived: Magic 6 without a grade is 6', magicOf(6, 6, 0), 6);

  /* ── Source-level: the wiring ──────────────────────────────────────────────── */
  const actorSrc = readFileSync(new URL('../scripts/documents/SR3EActor.js', import.meta.url), 'utf8');
  t.ok('rollPool adds the broken-geas TN for spell, conjuring and Magical Skill rolls',
    /Geasa\.skillTN\(this\.system\.geasa\)/.test(actorSrc) && /options\.isSpellRoll \|\| options\.isConjuringRoll \|\| options\.magicalSkill/.test(actorSrc));
  const itemSrc = readFileSync(new URL('../scripts/documents/SR3EItem.js', import.meta.url), 'utf8');
  t.ok('rollSkill flags a Magical Skill', /magicalSkill: Geasa\.appliesToCategory\(this\.system\.category\)/.test(itemSrc));
  const ui = readFileSync(new URL('../scripts/SR3EInitiation.js', import.meta.url), 'utf8');
  t.ok('the initiation dialog wires through the DialogV2 render option, not a global hook', /render: \(_e, d\)/.test(ui) && !/renderDialogV2/.test(ui));
  t.ok('Karma is written with a ledger line and an undo', /ledgerReason: `Initiated to grade/.test(ui) && /ledgerRevert: \{ actor: was \}/.test(ui));
  t.ok('the dialog warns, never refuses, on short Karma', /not enough Karma — allowed/.test(ui));
  const sheet = readFileSync(new URL('../scripts/sheets/SR3EActorSheet.js', import.meta.url), 'utf8');
  t.ok('the Magic tab renders and wires the block', /SR3EInitiation\.html\(actor\)/.test(sheet) && /SR3EInitiation\.wire\(this, this\.element\)/.test(sheet));
  const models = readFileSync(new URL('../scripts/data/ActorDataModels.js', import.meta.url), 'utf8');
  t.is('geasa, metamagic, record and signature failures are on both character and NPC', (models.match(/geasa: geasaField\(\)/g) ?? []).length, 2);
}
