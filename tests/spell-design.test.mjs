/**
 * Spell design and the thesis ordeal · MitS p.47-48, p.61 — TODO 399; totem modifiers on a spell test · SR3 p.180 — TODO 401.
 */
import { readFileSync } from 'node:fs';
const { SpellDesign } = await import('../scripts/data/spell-design.mjs');
const { TotemSpellDice: T } = await import('../scripts/data/totem-spell-dice.mjs');
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

export const name = 'spell-design';

export async function run(t) {
  /* ==== base time (p.48) ==== */
  t.is('base time L/M/S/D = 6/18/36/60 days', ['L', 'M', 'S', 'D'].map(SpellDesign.baseDays).join('/'), '6/18/36/60');
  t.is('an unknown Drain Level has no base time', SpellDesign.baseDays('X'), null);
  t.is('days = base ÷ successes, rounded up (the book\'s Shetani: 60 ÷ 2 = 30)', SpellDesign.days(60, 2), 30);
  t.is('rounds up', SpellDesign.days(30, 4), 8);
  t.is('no successes: no days', SpellDesign.days(30, 0), null);
  t.is('a failed design is abandoned after half the base time', SpellDesign.abandonDays(30), 15);
  t.is('an odd base rounds the abandon time up', SpellDesign.abandonDays(18 + 1), 10);
  t.is('raising a Force halves the base time', SpellDesign.baseTime(60, { upgrading: true }), 30);

  /* ==== the Design Test's target number (p.48) ==== */
  t.is('Shetani: Force 5, +1 Drain target modifier, Magic 6 → TN 5', SpellDesign.tn({ force: 5, drainMod: 1, magic: 6 }), 5);
  t.is('defaulting to Sorcery or Magic Background is +2', SpellDesign.tn({ force: 5, drainMod: 1, magic: 6, defaulting: true }), 7);
  t.is('translating between traditions is +2', SpellDesign.tn({ force: 5, magic: 6, translating: true }), 6);
  t.is('raising a Force is −2', SpellDesign.tn({ force: 5, magic: 3, upgrading: true }), 5);
  t.is('never under 2', SpellDesign.tn({ force: 1, magic: 9 }), 2);

  /* ==== dice: skill, library and lodge, aid, totem (p.48) ==== */
  t.is('the book\'s Shetani: Spell Design 5, library 8 → 6 dice (1 extra per 2 over)', SpellDesign.dice({ skill: 5, place: 8 }), 6);
  t.is('Aid Study adds the elemental\'s Force: 6 + 4 = 10', SpellDesign.dice({ skill: 5, place: 8, aid: 4 }), 10);
  t.is('a library below the skill caps it', SpellDesign.dice({ skill: 6, place: 4 }), 4);
  t.is('no library on the sheet leaves the skill alone', SpellDesign.dice({ skill: 6, place: null }), 6);
  t.is('a totem modifier can be negative', SpellDesign.dice({ skill: 5, place: 5, totem: -1 }), 4);
  t.is('never below 0', SpellDesign.dice({ skill: 1, place: 1, totem: -3 }), 0);
  t.is('Karma Pool dice add', SpellDesign.dice({ skill: 5, place: 5, karma: 2 }), 7);
  t.is('Force limit is the lower of skill and place', `${SpellDesign.forceLimit(6, 4)}/${SpellDesign.forceLimit(3, 8)}`, '4/3');
  t.ok('a design over the limit is warned, not refused', SpellDesign.warnings({ force: 6, skill: 4, place: 8 }).some(w => /Force 6/.test(w)));
  t.ok('no library is warned', SpellDesign.warnings({ force: 3, skill: 4 }).some(w => /No lodge/.test(w)));
  t.ok('a clean design has nothing to warn', SpellDesign.warnings({ force: 4, skill: 6, place: 6 }).length === 0);

  /* ==== the thesis (p.61) ==== */
  t.is('a thesis is Rating 6, 30 days', `${SpellDesign.THESIS.rating}/${SpellDesign.THESIS.baseDays}`, '6/30');
  const skills = [{ name: 'Firearms', rating: 7 }, { name: 'Sorcery', rating: 5 }, { name: 'Conjuring', rating: 6 }, { name: 'Magic Background', rating: 8 }, { name: 'Enchanting', rating: 0 }];
  t.is('the highest ACTIVE MAGICAL skill (not Firearms, not a Knowledge skill)', SpellDesign.highestSkill(skills)?.name, 'Conjuring');
  t.is('no magical skill: null', SpellDesign.highestSkill([{ name: 'Firearms', rating: 7 }]), null);
  t.is('a tie keeps the sheet order', SpellDesign.highestSkill([{ name: 'Sorcery', rating: 6 }, { name: 'Conjuring', rating: 6 }])?.name, 'Sorcery');
  const th = SpellDesign.thesis({ skill: 6, place: 6, magic: 6 });
  t.is('thesis TN = 2 × 6 − Magic, no Drain modifier', th.tn, 6);
  t.is('thesis dice are the skill', th.dice, 6);
  t.is('a thesis at Force 6 needs a skill and place of 6', SpellDesign.thesis({ skill: 4, place: 4, magic: 4 }).warnings.some(w => /Force 6/.test(w)), true);
  t.is('thesis outcome with 3 successes: 10 days', SpellDesign.thesisOutcome(3).days, 10);
  t.is('thesis with no successes is abandoned after 15 days', `${SpellDesign.thesisOutcome(0).written}/${SpellDesign.thesisOutcome(0).abandonDays}`, 'false/15');

  /* ==== totem modifiers read from the book's prose (SR3 p.180) ==== */
  const rat = { advantages: '+2 dice for detection and illusion spells, +2 dice for city spirits', disadvantages: '-1 die for combat spells.' };
  t.is('Rat: +2 on detection', T.forCategory(rat, 'Detection').dice, 2);
  t.is('Rat: +2 on illusion', T.forCategory(rat, 'Illusion').dice, 2);
  t.is('Rat: −1 on combat', T.forCategory(rat, 'Combat').dice, -1);
  t.is('Rat: nothing on health', T.forCategory(rat, 'Health').dice, 0);
  const bull = { advantages: '+2 dice for health spells, +1 die for combat and detection spells', disadvantages: '' };
  t.is('two clauses in one line are both read', `${T.forCategory(bull, 'Health').dice}/${T.forCategory(bull, 'Combat').dice}/${T.forCategory(bull, 'Detection').dice}`, '2/1/1');
  const lover = { advantages: '+2 dice for illusion and control manipulation spells, +2 dice for spirits of the waters', disadvantages: '' };
  t.is('"control manipulation" is the Control subtype only', `${T.forCategory(lover, 'Control').dice}/${T.forCategory(lover, 'Telekinetic').dice}/${T.forCategory(lover, 'Illusion').dice}`, '2/0/2');
  const mouse = { advantages: '+2 dice for manipulation spells', disadvantages: '' };
  t.is('manipulation covers its subtypes', `${T.forCategory(mouse, 'Elemental').dice}/${T.forCategory(mouse, 'Manipulation').dice}`, '2/2');
  const snake = { advantages: '+2 dice for detection spells', disadvantages: '-1 die for all spells cast during combat.' };
  t.is('"during combat" is not a study modifier', T.forCategory(snake, 'Combat').dice, 0);
  const horse = { advantages: '+2 dice for health spells', disadvantages: '-1 die when resisting combat or illusion spells' };
  t.is('resisting is not this test', T.forCategory(horse, 'Combat').dice, 0);
  const gecko = { advantages: "+2 dice for illusion or manipulation spells (shaman's choice)", disadvantages: '-1 die for combat spells.' };
  t.ok('a shaman\'s choice is counted and flagged', T.forCategory(gecko, 'Illusion').dice === 2 && T.forCategory(gecko, 'Illusion').choice);
  t.is('a missing totem gives nothing', T.forCategory(null, 'Combat').dice, 0);

  /* ==== the shipped totems all read ==== */
  const { SR3E } = await import('../scripts/config.js');
  const data = SR3E.magicTotemData;
  t.is('Elk: −2 dice for combat spells', T.forCategory(data.Elk, 'Combat').dice, -2);
  t.is('Thunderbird: +2 for combat, none for illusion', `${T.forCategory(data.Thunderbird, 'Combat').dice}/${T.forCategory(data.Thunderbird, 'Illusion').dice}`, '2/0');
  t.ok('every totem that names spell dice yields a clause', Object.entries(data).every(([, v]) => !/dic?e for [a-z, ]+ spells/i.test(v.advantages ?? '') || T.clauses(v).length > 0));

  /* ==== wiring ==== */
  const ui = read('scripts/SR3EInitiationTests.js');
  t.ok('the thesis is a test in the window', /key: 'thesis'/.test(ui) && /SpellDesign\.thesis\(/.test(ui));
  t.ok('the thesis rolls through rollThen like the other tests', /label: `📜 Thesis/.test(ui));
  t.ok('recording a thesis writes system.thesis only on the button', /'system\.thesis'/.test(ui.slice(ui.indexOf('async record(')))
    && !/'system\.thesis'/.test(ui.slice(0, ui.indexOf('async record('))));
  t.is('the thesis record is on both character and NPC', (read('scripts/data/ActorDataModels.js').match(/thesis: thesisField\(\)/g) ?? []).length, 2);
  const learn = read('scripts/SR3ESpellLearning.js');
  t.ok('Learn offers a totem field and Karma Pool dice', /id="sp-totem"/.test(learn) && /id="sp-karma"/.test(learn));
  t.ok('the Sorcery Test takes the totem and Karma dice', /studyDice\(\{[^}]*totem: ctx\.totem/.test(learn) && /karmaDice: ctx\.karma/.test(learn));
  t.ok('a spirit\'s element is stored with Aid Study', /element: s\.element \?\? '', dice: Conjuring\.aidStudyDice/.test(read('scripts/SR3EConjuring.js')));
}
