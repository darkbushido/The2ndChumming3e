/**
 * Good Karma and spirits, and the first bonding of a focus · *Magic in the Shadows* (TODO 219).
 * Every figure below is a book example or a printed table row, with its printed page.
 */
import { Watchers, GuardSpirits, Serviteur, AllyKarma, FreeSpiritKarma } from '../scripts/data/spirit-karma.mjs';
import { FirstBonding, FociStack } from '../scripts/data/foci-stack.mjs';
import { Conjuring } from '../scripts/data/conjuring-extras.mjs';
import { Ledger } from '../scripts/data/ledger.mjs';
import { readSource } from './helpers/source.mjs';

export const name = 'spirit-karma';

export async function run(t) {
  /* ── Watchers · MitS p.100 ─────────────────────────────────────────────────── */
  t.eq('5 weeks: 3 units and 2 Karma', Watchers.lifeSpanPayment({ weeks: 5, units: 3 }),
    { weeks: 5, units: 3, karma: 2, nuyen: 3000, surplus: 0 });
  t.eq('5 weeks all in Karma', Watchers.lifeSpanPayment({ weeks: 5 }), { weeks: 5, units: 0, karma: 5, nuyen: 0, surplus: 0 });
  t.eq('units beyond the weeks are not used', Watchers.lifeSpanPayment({ weeks: 2, units: 5 }),
    { weeks: 2, units: 2, karma: 0, nuyen: 2000, surplus: 3 });
  t.is('Force is at most half Magic, rounded up (5 → 3)', Watchers.maxForce(5), 3);
  t.is('…(4 → 2)', Watchers.maxForce(4), 2);
  t.is('as many watchers as Charisma', Watchers.maxCount(4), 4);
  t.is('a watcher can only ever have 1 Karma Point', Watchers.MAX_KARMA_POOL, 1);

  /* ── Guard elementals · MitS p.98 ──────────────────────────────────────────── */
  t.is('binding a guard costs Karma equal to its Force', GuardSpirits.karma(6), 6);
  t.is('a disrupted guard returns in 28 days minus its Force', GuardSpirits.returnDays(4), 24);
  t.is('…never under a day', GuardSpirits.returnDays(40), 1);
  t.is('a year and a day', GuardSpirits.DAYS_GUARDED, 366);
  t.is('a guard no longer counts against the Charisma limit',
    Conjuring.boundCount([{ elemental: true, services: 2 }, { elemental: true, services: 2, guard: true }]), 1);

  /* ── Serviteur · MitS p.104 ────────────────────────────────────────────────── */
  t.is('a serviteur pays a flat 10 Karma', Serviteur.FEE, 10);

  /* ── Allies · MitS pp.110-113 — the book's own examples ────────────────────── */
  t.is('the first form is free, each other is 1', AllyKarma.formsCost(3), 2);
  t.is('an inhabiting ally (no form) costs nothing', AllyKarma.formsCost(0), 0);
  t.is('Force 1 → 4 is 5 × (1 + 2 + 3)', AllyKarma.forceCost(1, 4), 30);
  t.is('Force 1 → 2 costs 5', AllyKarma.forceCost(1, 2), 5);
  t.is('Strength 4 → 7 is 4 + 5 + 6', AllyKarma.attributeCost(4, 7), 15);
  t.is('Body 4 → 6 is 4 + 5', AllyKarma.attributeCost(4, 6), 9);
  t.is('a skill 3 → 4 costs its current rating', AllyKarma.skillRaiseCost(3, 4), 3);
  t.is('initial skills: 1 per active, ½ per knowledge', AllyKarma.initialSkillCost({ active: 3, knowledge: 3 }), 4.5);
  t.is('a tiny ally\'s formula is still TN 2', AllyKarma.design({ force: 2 }).formulaTN, 2);
  t.is('a Force 1 ally\'s ritual is TN 2', AllyKarma.summoningRitual({ force: 1 }).tn, 2);
  t.is('extra spells cost their Force', AllyKarma.spellsCost([4, 3]), 7);
  t.is('Karma Pool is capped at twice the Force', AllyKarma.poolCap(4), 8);
  t.is('Karma Pool beyond the first point is paid out of the summoner\'s Karma Pool', AllyKarma.poolPointsPaid(3), 2);
  const carter = AllyKarma.design({ force: 4, forms: 3, physical: { strength: 7 } });
  t.is('Carter\'s owl: 2 + 30 + 15 = 47 Karma', carter.karma, 47);
  t.is('…complexity 47 ÷ 5 rounds to 9', carter.complexity, 9);
  t.is('…base design time 2 × 9 = 18 days', carter.baseDays, 18);
  t.is('…it costs 1 Magic Point', carter.magicPoint, 1);
  t.eq('…and the lines add up', carter.lines.map(l => l.karma), [2, 30, 15]);
  t.is('a sense link costs 5', AllyKarma.design({ force: 1, senseLink: true }).karma, 5);
  t.is('a Force 1 ally with nothing extra costs nothing', AllyKarma.design({ force: 1 }).karma, 0);
  t.ok('a Karma Pool over twice the Force is warned', AllyKarma.design({ force: 2, karmaPool: 5 }).warnings.length === 1);
  t.is('fractional knowledge points round up when paid', AllyKarma.design({ force: 1, skills: { knowledge: 1 } }).karma, 1);
  t.is('the formula: one success takes the base time', AllyKarma.formulaDays({ complexity: 9, successes: 1 }), 18);
  t.is('…two successes halve it', AllyKarma.formulaDays({ complexity: 9, successes: 2 }), 9);
  t.is('…none takes twice the base time', AllyKarma.formulaDays({ complexity: 9, successes: 0 }), 36);
  t.is('Carter: 8 days left + 4 away × 2 = 16', AllyKarma.formulaDaysAfterAbsence({ total: 18, worked: 10, away: 4 }), 16);
  const ritual = AllyKarma.summoningRitual({ force: 4, successes: 2 });
  t.is('summoning: Force 4 with 2 successes takes 2 days', ritual.days, 2);
  t.eq('…Drain 5L then 6L (Force + cumulative days)', ritual.drainCodes, [5, 6]);
  t.is('…4,000¥ of materials', ritual.materialsNuyen, 4000);
  t.ok('…no successes: the full time, then it fails', AllyKarma.summoningRitual({ force: 4, successes: 0 }).fails);
  const change = AllyKarma.change({ force: 4, attributes: [{ from: 4, to: 6 }] });
  t.is('ritual of change: Body 4 → 6 costs 9', change.karma, 9);
  t.is('…at Conjuring TN 6 (Force 4 + 2 points)', change.tn, 6);
  t.eq('…over 4 days: Drain 5L, 6L, 7L, 8L',
    AllyKarma.summoningRitual({ force: change.days, successes: 1 }).drainCodes, [5, 6, 7, 8]);
  t.is('2 Attribute points and 1 skill point on a Force 4 spirit: TN 7',
    AllyKarma.change({ force: 4, attributes: [{ from: 4, to: 6 }], skills: [{ from: 3, to: 4 }] }).tn, 7);
  const up = AllyKarma.change({ force: 4, forceTo: 6 });
  t.is('raising Force 4 → 6 costs 5 × 4 + 5 × 5', up.karma, 45);
  t.is('…and the TN is the Force raised to', up.tn, 6);
  t.is('a ritual of change adds forms, a sense link and spells',
    AllyKarma.change({ force: 3, forms: 2, senseLink: true, spells: [3] }).karma, 2 + 5 + 3);
  t.is('Karma Pool added in a change is the master\'s own Pool, not Good Karma', AllyKarma.change({ force: 3, poolAdded: 2 }).karma, 0);

  /* ── Free spirits · MitS p.116 ─────────────────────────────────────────────── */
  t.is('a full magician gives 1:1', FreeSpiritKarma.ratioFor(FreeSpiritKarma.donorKind('Full Magician')), 1);
  t.is('an aspected magician gives 2:1', FreeSpiritKarma.ratioFor(FreeSpiritKarma.donorKind('Shamanist')), 2);
  t.is('an adept gives 2:1', FreeSpiritKarma.ratioFor(FreeSpiritKarma.donorKind('Adept')), 2);
  t.is('a mundane gives 3:1', FreeSpiritKarma.ratioFor(FreeSpiritKarma.donorKind('')), 3);
  t.is('the ritual improves 3:1 to 2:1', FreeSpiritKarma.improvedRatio(3, true), 2);
  t.is('…and 2:1 to 1:1, but never past it', FreeSpiritKarma.improvedRatio(1, true), 1);
  t.is('…a failed ritual leaves it alone', FreeSpiritKarma.improvedRatio(3, false), 3);
  t.is('a mundane gives 3 Karma for 9', FreeSpiritKarma.cost(3, 3), 9);
  t.is('…with the magician\'s help, 6', FreeSpiritKarma.cost(3, 2), 6);
  t.is('9 Karma paid at 3:1 gives 3', FreeSpiritKarma.received(9, 3), 3);
  t.is('10 paid at 3:1 still gives 3', FreeSpiritKarma.received(10, 3), 3);
  t.is('the ritual TN is Force + Spirit Energy', FreeSpiritKarma.ritualTN({ force: 5, spiritEnergy: 3 }), 8);
  t.is('…+2 for someone else', FreeSpiritKarma.ritualTN({ force: 5, spiritEnergy: 3, onBehalf: true }), 10);
  t.is('Spirit Energy 1 → 2 costs 2', FreeSpiritKarma.spiritEnergyCost(1), 2);
  t.ok('Spirit Energy cannot pass the Force', !FreeSpiritKarma.canRaiseSpiritEnergy({ force: 3, spiritEnergy: 3 }) && FreeSpiritKarma.canRaiseSpiritEnergy({ force: 4, spiritEnergy: 3 }));
  const f6 = FreeSpiritKarma.raiseForce({ force: 5, spiritEnergy: 3, karma: 18 });
  t.is('the loa spirit: Force 5 → 6 costs 18', f6.cost, 18);
  t.is('…and drops Spirit Energy to 2', f6.spiritEnergyAfter, 2);
  t.ok('…with no shortfall', f6.ok && f6.short === 0);
  const f6b = FreeSpiritKarma.raiseForce({ force: 5, spiritEnergy: 3, karma: 16 });
  t.is('with only 16 it converts 2 Spirit Energy to Karma', f6b.convert, 2);
  t.ok('…and can still do it', f6b.ok);
  t.is('…leaving no Spirit Energy (2 converted, 1 sacrificed)', f6b.spiritEnergyAfter, 0);
  t.ok('with 15 it cannot (3 short, 4 SE needed)', !FreeSpiritKarma.raiseForce({ force: 5, spiritEnergy: 3, karma: 15 }).ok);
  t.is('Karma Pool costs 10 a point', FreeSpiritKarma.poolCost(2), 20);
  t.is('a spell costs its Force', FreeSpiritKarma.spellCost(4), 4);
  t.is('instruction costs at least the Spirit Energy', FreeSpiritKarma.teachingMinimum(3, 'quickening'), 3);
  t.is('…Invoking is double', FreeSpiritKarma.teachingMinimum(3, 'Invoking'), 6);

  /* ── The first bonding · MitS pp.44-45 ─────────────────────────────────────── */
  const rows = { homunculus: 3, specific: 3, sustaining: 3, spirit: 4, centering: 5, category: 5, spelldefense: 5, shielding: 6, power: 7, weapon: 8, expendable: 0 };
  for (const [k, per] of Object.entries(rows)) t.is(`First Bonding table: ${k} is ${per} × Force`, FirstBonding.base(k, 3), per * 3);
  t.is('anchoring foci keep the 1 × / 3 × ruling (expendable)', FirstBonding.base('anchorexp', 4), 4);
  t.is('…reusable', FirstBonding.base('anchorre', 4), 12);
  t.is('an unknown kind has no price', FirstBonding.base('nonsense', 3), null);
  const power3 = { base: 21, force: 3 };
  t.is('no reductions: the table cost', FirstBonding.cost(power3), 21);
  t.is('virgin telesma is −2', FirstBonding.cost({ ...power3, virgin: true }), 19);
  t.is('Eli\'s three materials (units = Force) is −4', FirstBonding.cost({ ...power3, radicalUnits: 3, radicalKinds: 3 }), 17);
  t.is('one material is −1, two −2', [1, 2].map(k => 21 - FirstBonding.cost({ ...power3, radicalUnits: 3, radicalKinds: k })).join(), '1,2');
  t.is('too few units of radicals count for nothing', FirstBonding.cost({ ...power3, radicalUnits: 2, radicalKinds: 3 }), 21);
  t.is('orichalcum is −1 a unit', FirstBonding.cost({ ...power3, orichalcum: 2 }), 19);
  t.is('every 2 successes is −1 (5 successes: −2)', FirstBonding.cost({ ...power3, successes: 5 }), 19);
  t.is('the reductions stack', FirstBonding.cost({ ...power3, virgin: true, radicalUnits: 3, radicalKinds: 3, orichalcum: 1, successes: 4 }), 21 - 2 - 4 - 1 - 2);
  t.is('never below the Force of the focus', FirstBonding.cost({ ...power3, virgin: true, radicalUnits: 3, radicalKinds: 3, orichalcum: 20 }), 3);
  t.is('a free focus stays free', FirstBonding.cost({ base: 0, force: 3, virgin: true }), 0);
  t.eq('the bonded person may pay part, the enchanter the rest', FirstBonding.split(17, 5), { bonder: 5, enchanter: 12 });
  t.eq('…more than the cost is capped', FirstBonding.split(17, 99), { bonder: 17, enchanter: 0 });
  t.is('Eli\'s stacked power 2 / combat spell 3: 7 × 5 = 35',
    FociStack.firstBondingKarma([{ kind: 'power', force: 2 }, { kind: 'category', force: 3 }]), 35);

  /* ── The wiring (source-level: windows and cards cannot run without Foundry) ── */
  const mod   = readSource('scripts/SR3ESpiritKarma.js');
  const sheet = readSource('scripts/sheets/SR3EActorSheet.js');
  const main  = readSource('scripts/sr3e.js');
  const query = readSource('scripts/SR3EQuery.js');
  const calc  = sheet.slice(sheet.indexOf('static async _onSpendKarmaCalculator'));

  for (const [row, call] of [['watcher', 'watcher(actor)'], ['serviteur', 'serviteur(actor)'], ['ally', 'ally(actor)'], ['donate', 'donate(actor)']]) {
    t.ok(`the Spend Karma window offers "${row}"`, new RegExp(`row\\('${row}'`).test(calc));
    t.ok(`…and opens ${call}`, calc.includes(`SR3ESpiritKarma.${call}`));
  }
  t.ok('a guard elemental row per bound elemental, opening guard()', /row\(`guard:\$\{sp\.id\}`/.test(calc) && /SR3ESpiritKarma\.guard\(actor/.test(calc));
  t.ok('a first-bonding row, opening firstBond()', /row\(`fbond:\$\{it\.id\}`/.test(calc) && /SR3ESpiritKarma\.firstBond\(actor/.test(calc));
  t.ok('initiation, a group and quickening open their own windows',
    /row\('launch:initiate'/.test(calc) && /row\('launch:group'/.test(calc) && /row\(`launch:quicken:/.test(calc)
    && /SR3EInitiation\.initiate\(actor\)/.test(calc) && /openQuicken\(actor, parts\[2\]\)/.test(calc));
  t.ok('a magician adept\'s unbuyable Power Point still reads its own warning (unchanged)', /MitS p\.24/.test(calc));

  // Every Good Karma charge in the module goes through `pay`, which records the ↺ reversal.
  t.is('the module charges Karma in exactly one place, with a ledger reversal',
    (mod.match(/'system\.karma': have - karma/g) ?? []).length + (mod.match(/'system\.karma': \(actor\.system\.karma \?\? 0\) - c\.bonder/g) ?? []).length, 2);
  t.is('…and every ledger line carries a ledgerRevert', (mod.match(/ledgerReason:/g) ?? []).length, (mod.match(/ledgerRevert:/g) ?? []).length);
  t.ok('a shortage is warned about, never refused', /charged anyway, GM's call/.test(mod));
  t.ok('a serviteur flag is undone by the ↺', /ledgerRevert[\s\S]{0,40}serviteur/.test(mod) || /\[`flags\.\$\{SYS\}\.serviteur`\]: false/.test(mod));

  // A free spirit's Good Karma is an INTENT verb (two donors at once must both land), GM-only to read and spend.
  t.ok('the spirit-karma verb is registered', query.includes("CONFIG.queries['sr3e.spirit.karma']"));
  const verb = query.slice(query.indexOf("CONFIG.queries['sr3e.spirit.karma']"));
  t.ok('…asks the active GM', /assertActiveGM\(\)/.test(verb.slice(0, 600)));
  t.ok('…adds to the live balance inside the per-document queue', /SR3EQueue\.run\(spirit\.uuid/.test(verb.slice(0, 900)) && /have \+ Math\.max/.test(verb.slice(0, 900)));
  t.ok('the donation goes through the verb, not an absolute write', /asGM\('sr3e\.spirit\.karma'/.test(mod));
  t.ok('the spirit\'s spend button is GM-only and one-shot',
    /sr-spiritkarma-btn[\s\S]{0,260}!game\.user\.isGM\) return _denyBtn[\s\S]{0,260}_claimBtn\(btn, mid, 'spiritkarma', i\)/.test(main));
  t.ok('spending a free spirit\'s Karma is refused to a player', /if \(!game\.user\.isGM\) \{ ui\.notifications\.warn\('Only the GM spends/.test(mod));
  t.ok('a bound guard is recorded on the spirit', /flags\.\$\{SYS\}\.guard`\]: true/.test(mod));
  t.ok('…and the conjurer\'s list reads it', /guard: !!flag\(a, 'guard'\)/.test(readSource('scripts/SR3EConjuring.js')));

  /* ── The ↺ also reverses what a purchase wrote on OTHER actors (TODO 219, the maintainer's ruling) ── */
  const guarded = Ledger.entry({ kind: 'karma', delta: -6, reason: 'Bound a guard', revert: { actor: {},
    others: [{ uuid: 'Actor.abc', name: 'Salamander', update: { flags: { The2ndChumming3e: { guard: false } } } }, { name: 'no uuid', update: { a: 1 } }] } });
  const plan = Ledger.revertPlan(guarded);
  t.eq('the plan lists the other actor, flattened to field paths', plan.others,
    [{ uuid: 'Actor.abc', name: 'Salamander', update: { 'flags.The2ndChumming3e.guard': false } }]);
  t.eq('…and an entry with none has an empty list', Ledger.revertPlan(Ledger.entry({ kind: 'karma', delta: -1, revert: { actor: {} } })).others, []);
  t.ok('a guard purchase records the spirit for undo', /others\.length \? \{ others \}/.test(mod) && /\[`flags\.\$\{SYS\}\.guard`\]: false/.test(mod) && /uuid: spirit\.uuid/.test(mod));
  t.ok('the undo applies it through the GM-routed write, never a direct update',
    /for \(const i of picked\.others\)[\s\S]{0,200}asGM\('sr3e\.actor\.set', \{ uuid: o\.uuid, changes: o\.update \}\)/.test(sheet)
    && !/fromUuidSync\(o\.uuid\)\??\.update/.test(sheet));
}
