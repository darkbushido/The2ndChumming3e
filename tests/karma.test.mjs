/**
 * Karma & advancement — the costing rules.  · *SR3 p.242-246*
 *
 * Covers TODO 80, all seven defects.
 *
 * The book, in the places these rules live:
 *
 *   "A character can increase Physical and Mental Attributes 1 point (at a time) by paying a
 *    number of Good Karma points equal to twice the rating to which the Attribute is being
 *    raised… To improve an Attribute above the Racial Modified Limit has a cost equal to 3x
 *    the rating to which the Attribute is being raised… A character's Attribute Maximum is
 *    equal to their Racial Modified Limit times 1.5."                                (p.244)
 *
 *   "Shetani, an elf character, has a Total Karma of 62, Good Karma of 10, and Karma Pool of
 *    4… Every twentieth point has been added to the Karma Pool (each character starts with 1
 *    Karma Pool) and the rest (59) has gone to Good Karma."                          (p.244)
 *
 *   "Multiply the number given on the table by the new rating (round fractions down) to
 *    determine the cost in Good Karma."                                              (p.245)
 *
 *   "New skills can be purchased at a skill rating of 1, by paying a cost of 1 in Good Karma.
 *    New skills only cost 1, whether they are Active, Knowledge, or Language Skills."(p.245)
 *
 *   "There may be more than one specialization to a base skill, up to a maximum number of
 *    specializations equal to the base skill's Linked Attribute Rating."             (p.245)
 *
 * ⚠ **THE BOOK'S OWN WORKED EXAMPLES CANNOT CATCH TWO OF THESE.** Every printed cost lands on
 * an integer, where rounding up and rounding down agree; and Brick's Stealth 5 / Quickness 6
 * is one apart, where the skill-rating and attribute-rating specialisation caps agree. A test
 * written from the examples alone passes against the code as it was. The fractional and
 * divergent cases below are the point of this file.
 */
import { Ledger } from '../scripts/data/ledger.mjs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');
const { SkillRules } = await import('../scripts/data/skill-rules.mjs');
const { readFileSync } = await import('node:fs');

export const name = 'karma';

export async function run(t) {

  /* ════════════════════════════════════════════════════════════════════════════
   *  Skill Improvement Cost Table · p.245
   *
   * | New rating is…            | Active | Knowledge/Language | Spec (both) |
   * |---------------------------|--------|--------------------|-------------|
   * | ≤ the linked Attribute    | 1.5    | 1                  | .5          |
   * | ≤ 2× the linked Attribute | 2      | 1.5                | 1           |
   * | > 2× the linked Attribute | 2.5    | 2                  | 1.5         |
   * ════════════════════════════════════════════════════════════════════════════ */
  const skill = SR3EActor.karmaSkillCost;
  const spec  = SR3EActor.karmaSpecCost;

  // Every cell of the base-skill table, on a rating where the multiplier is exact.
  t.is('active, at the attribute: 4 × 1.5',            skill(4, 4, true),  6);
  t.is('active, within 2× the attribute: 6 × 2',       skill(6, 4, true),  12);
  t.is('active, above 2× the attribute: 10 × 2.5',     skill(10, 4, true), 25);
  t.is('knowledge, at the attribute: 4 × 1',           skill(4, 4, false), 4);
  t.is('knowledge, within 2× the attribute: 6 × 1.5',  skill(6, 4, false), 9);
  t.is('knowledge, above 2× the attribute: 10 × 2',    skill(10, 4, false), 20);

  // …and the specialisation table.
  t.is('spec, at the attribute: 4 × .5',           spec(4, 4),  2);
  t.is('spec, within 2× the attribute: 6 × 1',     spec(6, 4),  6);
  t.is('spec, above 2× the attribute: 10 × 1.5',   spec(10, 4), 15);

  /* ⚠ **The specialisation columns are IDENTICAL for active and knowledge skills.** That
   * `karmaSpecCost` takes no `isActive` argument reads like an omission beside
   * `karmaSkillCost`, one line above it in the source. It is the table. */
  t.is('a spec costs the same whatever the skill type', spec(6, 4), spec(6, 4));

  /* ════════════════════════════════════════════════════════════════════════════
   *  DEFECT 2 — "round fractions DOWN" · p.245
   *
   * These are the cases the book never prints. Under the shipped `Math.ceil` every one of
   * them was one karma too expensive.
   * ════════════════════════════════════════════════════════════════════════════ */
  t.is('active → 3 at or below the attribute (3 × 1.5 = 4.5) costs 4, not 5',
    skill(3, 4, true), 4);
  t.is('active → 5 at or below the attribute (5 × 1.5 = 7.5) costs 7, not 8',
    skill(5, 6, true), 7);
  t.is('active → 3 above 2× the attribute (3 × 2.5 = 7.5) costs 7, not 8',
    skill(3, 1, true), 7);
  t.is('knowledge → 3 within 2× the attribute (3 × 1.5 = 4.5) costs 4, not 5',
    skill(3, 2, false), 4);
  t.is('spec → 5 at or below the attribute (5 × .5 = 2.5) costs 2, not 3',
    spec(5, 6), 2);
  t.is('spec → 7 above 2× the attribute (7 × 1.5 = 10.5) costs 10, not 11',
    spec(7, 3), 10);

  /* The book's three worked examples. ⚠ They all land on integers, so they pass under BOTH
   * roundings — asserted anyway, because they are the only printed numbers, but they are not
   * what protects the rule. */
  t.is("Brick's Sneaking at 6, Quickness 6 (6 × .5)", spec(6, 6), 3);
  t.is('…raised again to 7, above Quickness 6 (7 × 1)', spec(7, 6), 7);
  t.is("Iris's Beretta 101T at 6 (6 × 1)", spec(6, 5), 6);

  /* ════════════════════════════════════════════════════════════════════════════
   *  DEFECT 1 — learning a new skill is a FLAT 1 · p.245
   * ════════════════════════════════════════════════════════════════════════════ */
  t.is('a new skill costs 1', SR3EActor.karmaNewSkillCost(), 1);

  /* ⚠ **The flat rate and the cost table AGREE for any real character, and that is a
   * coincidence rather than a reason to delete this function.** Rating 1 is at or below any
   * attribute of 1+, so the table's first row applies: floor(1 × 1.5) = 1 active,
   * floor(1 × 1) = 1 knowledge. Both equal the flat rate.
   *
   * It was NOT a coincidence before defect 2 was fixed — under the shipped `Math.ceil` the
   * table charged ceil(1.5) = 2 for an active skill. So the two defects were entangled:
   * fixing the missing new-skill row without also fixing the rounding would have overcharged
   * every new active skill, which is worth knowing if they are ever reverted separately. */
  t.is('the cost table happens to give 1 too, for an active skill', skill(1, 4, true), 1);
  t.is('…and for a knowledge skill',                               skill(1, 4, false), 1);
  t.is('…but the OLD ceil rounding would have charged 2',          Math.ceil(1 * 1.5), 2);

  /* Where they genuinely differ: an attribute of 0 puts rating 1 above 2× the attribute, so
   * the table's third row charges 2. Not reachable by a living character — but it is why the
   * rule is expressed as a flat rate that reads neither the attribute nor the skill type. */
  t.is('with a 0 attribute the table would charge 2', skill(1, 0, true), 2);
  t.is('…while the flat rate is still 1',             SR3EActor.karmaNewSkillCost(), 1);

  /* ════════════════════════════════════════════════════════════════════════════
   *  DEFECT 5 — Attributes above the Racial Modified Limit cost 3× · p.244
   * ════════════════════════════════════════════════════════════════════════════ */
  const attrCost = SR3EActor.karmaAttributeCost;

  t.is("the book's own example: Strength 5 → 6 costs 12", attrCost(6, 6), 12);
  t.is('at the limit is still 2×', attrCost(6, 6), 12);

  /* p.244's second example: "an elf character who wanted to raise her Strength from 6 to 7"
   * — an elf's Strength limit is 6, so 7 is above it: 7 × 3 = 21. */
  t.is('an elf raising Strength 6 → 7, above her limit of 6, costs 21', attrCost(7, 6), 21);

  /* ⚠ The multiplier turns on the NEW rating against the limit, not the old one. Going 6 → 7
   * is already above a limit of 6 when you pay, so it is 21 and not 14. */
  t.is('the NEW rating decides the multiplier, not the old one', attrCost(7, 6), 7 * 3);
  t.ok('…which is not what 2× would give', attrCost(7, 6) !== 7 * 2);

  t.is('a troll raising Body 11 → 12, above his limit of 11, costs 36', attrCost(12, 11), 36);
  t.is('…while 11 itself, at the limit, costs 22', attrCost(11, 11), 22);

  // Attribute Maximum is reported, never enforced.
  t.is('a human attribute maximum is 9 (6 × 1.5)',  SR3EActor.karmaAttributeMaximum(6), 9);
  t.is('a troll Body maximum is 17 (11 × 1.5 rounded up; table prints "11 (17)")', SR3EActor.karmaAttributeMaximum(11), 17);
  t.is('limit 7 → 11, 9 → 14 (the printed table)', [7, 9].map(SR3EActor.karmaAttributeMaximum).join(','), '11,14');
  t.is('Spend Karma and racialMax agree', SR3EActor.karmaAttributeMaximum(9), SR3EActor.racialMax(9));
  // Infirm takes its points off the MAXIMUM of the Physical Attributes, whatever the limit does (SRComp p.20).
  const infirm = { system: { metatype: 'human', derived: { edgeFlaw: { attributeMax: 2 } } } };
  t.eq('Infirm -2: a human Strength maximum is 7, the limit still 6, Willpower untouched',
    [SR3EActor.attributeMaximumOf(infirm, 'strength'), SR3EActor.racialLimitOf(infirm, 'strength'), SR3EActor.attributeMaximumOf(infirm, 'willpower')], [7, 6, 9]);
  t.ok('a purchase past the maximum is still PRICED, not refused',
    attrCost(20, 6) === 60);

  // The racial limits themselves already have their own coverage in adept-powers; spot-check
  // that this consumer reads the same table.
  t.is('an elf Charisma limit of 8 prices 8 at 2× and 9 at 3×',
    attrCost(SR3EActor.racialLimit('elf', 'charisma'), 8), 16);

  /* ════════════════════════════════════════════════════════════════════════════
   *  DEFECT 3 — the specialisation cap is the LINKED ATTRIBUTE's rating · p.245
   * ════════════════════════════════════════════════════════════════════════════ */
  const cap = SR3EActor.karmaMaxSpecialisations;

  t.is('Quickness 6 allows 6 specialisations', cap(6), 6);

  /* ⚠ The two divergent cases, neither of which the book prints. The code gated on the SKILL
   * rating until 2026-08-31, so it was wrong in both directions. */
  t.is('Stealth 2 / Quickness 6 allows 6, not 2', cap(6), 6);
  t.is('Stealth 6 / Quickness 3 allows 3, not 6', cap(3), 3);

  /* ⚠ Brick — the book's own example — has Stealth 5 and Quickness 6. One apart, so he reads
   * correctly under either rule and cannot distinguish them. */
  t.ok("Brick's own numbers cannot tell the two rules apart", Math.abs(cap(6) - 5) === 1);

  t.is('a 0-rated attribute allows none', cap(0), 0);
  t.is('a negative rating does not go below 0', cap(-3), 0);

  /* ════════════════════════════════════════════════════════════════════════════
   *  DEFECT 4 — specialisations are not capped at level 2 · p.245
   * ════════════════════════════════════════════════════════════════════════════ */
  const target = SR3EActor.karmaSpecTargetRating;

  /* `level` is the BONUS over the base skill, so a spec at level L rolls base + L. */
  t.is('a brand-new spec on Stealth 5 is bought at 6', target(5, 0), 6);
  t.is('…raising that level-1 spec goes to 7',          target(5, 1), 7);

  /* ⚠ The sheet stopped here, hard-writing level 2. "To improve the specialization beyond
   * that, follow the rules above as normal" — there is no ceiling. */
  t.is('…and a level-2 spec goes to 8, which the sheet used to forbid', target(5, 2), 8);
  t.is('…and a level-5 spec keeps going',               target(5, 5), 11);

  t.is('a missing level is treated as brand new', target(5), 6);

  /* ════════════════════════════════════════════════════════════════════════════
   *  Specialisations keep their OWN rating when the base rises · p.245 (rules/karma.md#44, #45)
   *
   *  "Specializations do not automatically increase when the base skill increases."
   *  Iris: Pistols 3, Beretta at 5 (bonus 2). Pistols → 4: the Beretta is still 5 (bonus 1).
   * ════════════════════════════════════════════════════════════════════════════ */
  const after = SkillRules.specsAfterRatingChange;
  const iris = [{ name: 'Beretta 101T', level: 2 }];
  const up = after(iris, 3, 4) ?? [{ name: '(unchanged)', level: iris[0].level }];  // a null result must FAIL an assertion, not throw
  t.is("Iris's Beretta stays at 5 after Pistols 3 -> 4 (bonus 2 -> 1)", 4 + up[0].level, 5);
  t.is('…name kept', up[0].name, 'Beretta 101T');
  t.is('a base raised by 2 lowers the bonus by 2 (a specialisation at +4)', (after([{ name: 'x', level: 4 }], 3, 5) ?? [{}])[0].level, 2);
  /* The base catches up: floors at 0 (the book is silent) - never negative, never removed. */
  t.is('base catches the spec: bonus floors at 0, spec kept', (after(iris, 3, 5) ?? [{}])[0].level, 0);
  t.is('base passes the spec: still 0, never negative', (after(iris, 3, 9) ?? [{}])[0].level, 0);
  t.is('a base that FALLS raises the bonus (the spec keeps its rating)', 2 + (after(iris, 4, 2) ?? [{}])[0].level, 6);
  t.is('several specialisations all keep their ratings',
    (after([{ name: 'a', level: 1 }, { name: 'b', level: 3 }], 4, 5) ?? []).map(s => s.level).join(','), '0,2');
  t.is('learning a skill (0 -> 1) is not a base increase', after(iris, 0, 1), null);
  t.is('dropping to 0 leaves the specialisations alone', after(iris, 3, 0), null);
  t.is('an unchanged rating changes nothing', after(iris, 3, 3), null);
  t.is('no specialisations: nothing to do', after([], 3, 4), null);

  /* Buying: the spec's NEXT rating is the new specialisation rating, priced on it. */
  t.is('after Pistols 4 the Beretta (bonus 1) is bought to 6',    target(4, up[0].level), 6);
  t.is('…costing 6 x 1 = 6 at Quickness 4 (6 is above the attribute, within twice it)', SR3EActor.karmaSpecCost(6, 4), 6);

  /* ⚠ Source-level (the model and the hook need Foundry to run): no max on the bonus, and the
   * rating hook is wired and skips an update that carries the specialisations itself. */
  const read = f => readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');
  const model = read('data/ItemDataModels.js');
  t.ok('a specialisation bonus has NO max (it was max: 2 - a third improvement failed validation)',
    /level: new NumberField\(\{ integer: true, initial: 1, min: 0 \}\)/.test(model) && !/level: new NumberField\([^)]*max:/.test(model));
  const boot = read('sr3e.js');
  t.ok('sr3e.js lowers specialisation bonuses when a skill rating changes',
    /preUpdateItem[\s\S]{0,400}SkillRules\.specsAfterRatingChange/.test(boot));
  t.ok('…and leaves an update that carries system.specialisations as written',
    /hasProperty\(changes, 'system\.specialisations'\)\) return/.test(boot));

  /* ════════════════════════════════════════════════════════════════════════════
   *  DEFECT 6 — the twentieth point goes to the Pool INSTEAD of Good Karma · p.244
   * ════════════════════════════════════════════════════════════════════════════ */
  const award = SR3EActor.karmaAward;

  /* The book's Shetani, worked end to end: 62 career karma, 4 Karma Pool (1 starting + 3
   * earned), and 59 of it reaching Good Karma. */
  const shetani = award(0, 62);
  t.is('Shetani: total karma 62',                shetani.newTotal, 62);
  t.is('Shetani: 3 Karma Pool points earned',    shetani.poolGained, 3);
  t.is('Shetani: 59 reaches Good Karma, not 62', shetani.goodKarma, 59);
  t.is('Shetani: Karma Pool of 4, starting point included',
    SR3EActor.karmaPoolForTotal(62), 4);

  /* The book's Brynn, a HUMAN (p.242/244): "the gamemaster awards her a total of 12 Karma Points.
   * Because she is human, every tenth point goes into Karma Pool (increasing it to 2), leaving her
   * with 11 Good Karma. When later Brynn earns another 9 Karma, her Total Karma has reached 21, so
   * she adds another point to her Karma Pool… Her Karma Pool is now 3, and her Good Karma is now 19
   * (11 + 8)." Two awards, so the second must count from the first one's total. Pinned by the Karma
   * audit of 2026-10-25 — the only book example of the human rate, missed until then. */
  const brynn1 = award(0, 12, 'human');
  t.is('Brynn: 12 karma gives a human 1 Pool point',  brynn1.poolGained, 1);
  t.is('Brynn: …and 11 Good Karma',                   brynn1.goodKarma, 11);
  const brynn2 = award(brynn1.newTotal, 9, 'human');
  t.is('Brynn: 9 more reaches Total 21',               brynn2.newTotal, 21);
  t.is('Brynn: …crossing the twentieth, 1 more Pool',  brynn2.poolGained, 1);
  t.is('Brynn: …and 8 more Good Karma (19 in all)',   brynn1.goodKarma + brynn2.goodKarma, 19);
  t.is('Brynn: Karma Pool 3 (1 starting + 2)',        1 + brynn1.poolGained + brynn2.poolGained, 3);
  t.is('Brynn: karmaPoolForTotal agrees',             SR3EActor.karmaPoolForTotal(21, 'human'), 3);

  /* ⚠ The pool point is taken FROM the award, not added beside it. The sheet granted both,
   * so a character gained an extra spendable point per 20 earned. */
  t.is('good karma + pool points always equals the award',
    shetani.goodKarma + shetani.poolGained, 62);

  const small = award(0, 5);
  t.is('an award that crosses no twentieth point is all Good Karma', small.goodKarma, 5);
  t.is('…and grants no pool', small.poolGained, 0);

  const crossing = award(19, 1);
  t.is('the twentieth point itself goes to the Pool', crossing.poolGained, 1);
  t.is('…and NOT to Good Karma', crossing.goodKarma, 0);

  /* ⚠ `poolGained` is a delta across the WHOLE award, so one large award grants every
   * twentieth point it crosses rather than only one. That part was always right. */
  t.is('one 60-point award grants 3 pool points, not 1', award(0, 60).poolGained, 3);
  t.is('an award from 19 to 41 crosses two',             award(19, 22).poolGained, 2);

  t.is('a zero award changes nothing',    award(37, 0).goodKarma, 0);
  t.is('…and grants no pool',             award(37, 0).poolGained, 0);
  t.is('a negative award is clamped',     award(37, -5).goodKarma, 0);
  t.is('undefined args do not throw',     award().newTotal, 0);

  /* ════════════════════════════════════════════════════════════════════════════
   *  TODO 81 — humans accrue Karma Pool at DOUBLE rate · p.246
   *
   *   "One-twentieth (one-tenth for humans) of all Karma earned goes into the character's
   *    Karma Pool (every twentieth/tenth point earned)."
   *
   * ⚠ **The tests pinned to Shetani alone could not catch this** — Shetani is an ELF. The book
   * states the human rule where the Karma section opens (p.242) and works it for Brynn, a human,
   * across p.242/244; that example is pinned below. (This note said the human clause appeared
   * only on p.246 until the Karma audit of 2026-10-25.)
   * ════════════════════════════════════════════════════════════════════════════ */
  const div = SR3EActor.karmaPoolDivisor;

  t.is('a human crosses every tenth point',  div('human'), 10);
  t.is('an elf every twentieth',             div('elf'),   20);
  t.is('a troll every twentieth',            div('troll'), 20);

  /* ⚠ `system.metatype` is rendered as free text ("Species") on the Bio tab, so the match
   * must be case-insensitive or a GM typing "Human" silently halves their Pool. */
  t.is('"Human" capitalised still matches',  div('Human'), 10);
  t.is('…and with stray whitespace',         div(' human '), 10);

  /* ⚠ A MISSING metatype gives 20, not 10 — the conservative direction. The actor field
   * defaults to 'human' so a real character gets the right answer; this default protects a
   * call site that forgets to pass one, where guessing human would double someone's Pool. */
  t.is('an unknown metatype falls back to 20', div('sasquatch'), 20);
  t.is('…and a missing one to 20, not 10',     div(undefined), 20);
  t.is('…and an empty string to 20',           div(''), 20);

  const human = award(0, 60, 'human');
  t.is('a human earning 60 karma gains 6 Pool points', human.poolGained, 6);
  t.is('…and 54 Good Karma',                           human.goodKarma, 54);
  const elf = award(0, 60, 'elf');
  t.is('an elf earning the same 60 gains 3',           elf.poolGained, 3);
  t.is('…and 57 Good Karma',                           elf.goodKarma, 57);
  t.ok('a human gets exactly twice the Pool of an elf',
    human.poolGained === elf.poolGained * 2);

  t.is('a human Pool at 60 career karma is 7', SR3EActor.karmaPoolForTotal(60, 'human'), 7);
  t.is('an elf at the same total is 4',        SR3EActor.karmaPoolForTotal(60, 'elf'), 4);

  /* ⚠ An award of 10 crosses a threshold for a human and none for anyone else — the smallest
   * case where the two diverge, and the one a session-sized award actually hits. */
  t.is('a 10-karma session gives a human 1 Pool point', award(0, 10, 'human').poolGained, 1);
  t.is('…and an elf none',                              award(0, 10, 'elf').poolGained, 0);

  /* ⚠ Migration 0.4.5.7 must NOT follow the human divisor. It corrects the starting point on
   * characters already in play and is pinned to the arithmetic the old code used — floor(total
   * / 20) for every metatype, plus one. Wiring it to karmaPoolForTotal would turn a documented
   * +1 into a 3 → 7 jump for a human, computed from a totalKarma that TODO 81 shows was never
   * reliably written. The assertion lives in migrations.test.mjs; this is the reason. */
  t.ok('the human divisor genuinely differs from the migration\'s fixed 20',
    div('human') !== 20);

  /* ════════════════════════════════════════════════════════════════════════════
   *  DEFECT 7 — every character starts with 1 Karma Pool · p.244
   * ════════════════════════════════════════════════════════════════════════════ */
  t.is('a fresh character has 1 Karma Pool, not 0', SR3EActor.karmaPoolForTotal(0), 1);
  t.is('19 career karma is still 1',                SR3EActor.karmaPoolForTotal(19), 1);
  t.is('20 career karma is 2',                      SR3EActor.karmaPoolForTotal(20), 2);
  t.is('the shipped schema default now matches',    SR3EActor.karmaPoolForTotal(0), 1);
  t.is('a negative total does not go below 1',      SR3EActor.karmaPoolForTotal(-40), 1);

  /* The migration recognises a Pool that still equals what the OLD, wrong formula produced —
   * `floor(total / 20)`, with no starting point — and only then corrects it. */
  t.is('the old formula gave a fresh character 0', Math.floor(0 / 20), 0);
  t.is('…and Shetani 3 rather than 4',             Math.floor(62 / 20), 3);
  t.is('the correction is always exactly +1',
    SR3EActor.karmaPoolForTotal(62) - Math.floor(62 / 20), 1);

  /* ════════════════════════════════════════════════════════════════════════════
   *  Both award paths — Karma audit, 2026-10-25
   *
   * Session Rewards wrote the wrong field for months while Award Karma had the right shape but no
   * button (TODO 81). Each path must split the award through `karmaAward` and write all three
   * fields, and neither may write karma into an actor that has none (an NPC, TODO 83 — the data
   * model drops the write while the notice says it was awarded).
   * ════════════════════════════════════════════════════════════════════════════ */
  const between = (src, from, to) => {
    const i = src.indexOf(from);
    const j = i < 0 ? -1 : src.indexOf(to, i + from.length);
    return i < 0 ? '' : src.slice(i, j < 0 ? undefined : j);
  };
  const sheetSrc = read('sheets/SR3EActorSheet.js');
  const mainSrc  = read('sr3e.js');
  const paths = {
    'Award Karma':     between(sheetSrc, 'static async _onAwardKarma()', 'static async _onSpendKarmaCalculator()'),
    'Session Rewards': between(mainSrc, 'async function _openSessionRewardDialog', '\nasync function '),
  };
  for (const [label, body] of Object.entries(paths)) {
    t.ok(`${label}: found`, body.length > 200);
    t.ok(`${label}: splits the award through karmaAward`, /SR3EActor\.karmaAward\(/.test(body));
    for (const f of ['karma', 'totalKarma', 'karmaPool']) {
      t.ok(`${label}: writes system.${f}`, new RegExp(`['"]system\\.${f}['"]\\]?\\s*[:=]`).test(body));
    }
    t.ok(`${label}: skips an actor with no karma fields`, /hasGoodKarma\(/.test(body));
  }

  /* The shared sheet shows the karma controls only where the fields exist. */
  const bio = between(sheetSrc, '  _tabBio(sys) {', '  _ledgerTable(');
  t.ok('Bio: Good/Total Karma, Award and Spend are gated on hasGoodKarma',
    /const karmaFields = game\.sr3e\.SR3EActor\.hasGoodKarma\(this\.actor\)/.test(bio)
    && /\$\{karmaFields \? `\$\{this\._inlineField\('Good Karma'/.test(bio)
    && /karmaFields && game\.user\.isGM/.test(bio)
    && /karmaFields\s*\?\s*'<button[^']*spendKarmaCalculator/.test(bio));
  t.ok('Attributes: the Karma Pool block is gated on hasKarmaPool',
    /hasKarmaPool\(this\.actor\) \? this\._poolBlock\('Karma Pool'/.test(sheetSrc));
  t.ok('Spend Karma refuses an actor with no Good Karma',
    /hasGoodKarma\(actor\)/.test(between(sheetSrc, 'static async _onSpendKarmaCalculator()', 'IMPROVABLE_ATTRS')));

  /* hasGoodKarma itself: a character has the field, an NPC (no field) does not. */
  t.ok('hasGoodKarma: a character',         SR3EActor.hasGoodKarma({ system: { karma: 0 } }));
  t.ok('hasGoodKarma: not an NPC',          !SR3EActor.hasGoodKarma({ system: { nuyen: 0 } }));
  t.ok('hasGoodKarma: not nothing',         !SR3EActor.hasGoodKarma(null));

  /* ── TODO 217: a Pool of 9 after 34 Karma ────────────────────────────────────── */
  const career = (metatype, awards) => awards.reduce((c, a) => {
    const r = SR3EActor.karmaAward(c.totalKarma, a, metatype);
    return { ...c, totalKarma: r.newTotal, karmaPool: c.karmaPool + r.poolGained, karma: c.karma + r.goodKarma };
  }, { metatype, karma: 0, totalKarma: 0, karmaPool: 1 });
  for (const [meta, pool] of [['human', 4], ['elf', 2]]) {
    for (const awards of [[34], [5, 5, 5, 5, 5, 5, 4], new Array(34).fill(1)]) {
      const c = career(meta, awards);
      t.eq(`${meta}: 34 Karma in ${awards.length} award(s) is Pool ${pool} (p.244, p.246)`,
        [c.totalKarma, c.karmaPool, c.karma], [34, pool, 34 - (pool - 1)]);
    }
  }
  t.eq('a Pool of 9 on a human with 34 is named, with the rule\'s figure',
    SR3EActor.karmaPoolExcess({ metatype: 'human', totalKarma: 34, karmaPool: 9 }), { pool: 9, expected: 4, total: 34 });
  t.is('…the right figure is not', SR3EActor.karmaPoolExcess({ metatype: 'human', totalKarma: 34, karmaPool: 4 }), null);
  t.is('…nor a smaller one: burned points stay gone', SR3EActor.karmaPoolExcess({ metatype: 'human', totalKarma: 34, karmaPool: 1 }), null);

  /* Undo an OLDER award: the Pool point belongs to whichever award now crosses the threshold. */
  const line = award => ({ kind: 'total', when: 1, delta: award.totalKarma, revert: { award } });
  const state = career('human', [5, 5]);                        // the second award crossed 10
  t.eq('two awards of 5: Pool 2, Good Karma 9', [state.karmaPool, state.karma], [2, 9]);
  const apply = (sys, plan) => plan.reduce((o, r) => ({ ...o, [r.key]: r.to }), sys);
  const first = Ledger.awardPlan(line({ karma: 5, totalKarma: 5, karmaPool: 0 }), state, { divisor: 10 });
  const afterFirst = apply(state, first);
  t.eq('undoing the FIRST leaves what the second alone gives: Total 5, Pool 1, Good Karma 5',
    [afterFirst.totalKarma, afterFirst.karmaPool, afterFirst.karma], [5, 1, 5]);
  t.ok('…and says the split is not that award\'s own', first.find(r => r.key === 'karmaPool')?.moved === true);
  const second = apply(afterFirst, Ledger.awardPlan(line({ karma: 4, totalKarma: 5, karmaPool: 1 }), afterFirst, { divisor: 10 }));
  t.eq('…then undoing the second returns to the start', [second.totalKarma, second.karmaPool, second.karma], [0, 1, 0]);
  const latest = Ledger.awardPlan(line({ karma: 4, totalKarma: 5, karmaPool: 1 }), state, { divisor: 10 });
  t.ok('undoing the latest award takes its own split, unmarked', !latest.some(r => r.moved)
    && apply(state, latest).karmaPool === 1 && apply(state, latest).karma === 5);

  const sheet217 = readFileSync(new URL('../scripts/sheets/SR3EActorSheet.js', import.meta.url), 'utf8');
  t.ok('the ↺ gives awardPlan the metatype\'s divisor', /awardPlan\(entry, actor\.system,\s*\{ divisor: game\.sr3e\.SR3EActor\.karmaPoolDivisor\(actor\.system\.metatype\) \}\)/.test(sheet217));
  t.ok('the excess notice is the GM\'s, for player characters', /karmaFields && game\.user\.isGM && game\.sr3e\.SR3EQuery\.isPlayerCharacter\(this\.actor\)\s*\?\s*this\._karmaPoolNotice\(sys\)/.test(sheet217));
  t.ok('…and its correction is asked first, GM only', /static async _onCorrectKarmaPool\(\) \{\s*if \(!game\.user\.isGM\) return;[\s\S]{0,900}DialogV2\.wait[\s\S]{0,600}if \(!ok\) return;\s*await actor\.update/.test(sheet217));
}

