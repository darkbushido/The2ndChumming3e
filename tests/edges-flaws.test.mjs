/**
 * Edges and Flaws · TODO 432 · SRComp pp.15-31 (and Ambidexterity, CC pp.96-97) — the rules, the catalogue and the wiring.
 *
 * ⚠ Fixtures are chosen so the wrong readings differ: a Flaw is bought off for 10 x its POINTS (not 10, not its absolute dearest);
 * Spike Resistance is +1 Willpower per TWO points; Will to Live is per point; Low Pain Tolerance lifts Light to Moderate and caps at
 * Serious; Bad Reputation is +1 per point up to +4; Aptitude is -1 only on its own skill and never while defaulting.
 * Calls go through the exported object so the mutants can bite.
 */
import { readSource } from './helpers/source.mjs';
import { EdgesFlaws } from '../scripts/data/edges-flaws.mjs';
import { EdgesFlawsView } from '../scripts/data/edges-flaws-view.mjs';
import { TwoWeapon } from '../scripts/data/two-weapon.mjs';
import * as Sustaining from '../scripts/data/sustaining.mjs';
import { entries as packEntries, PACKS } from '../tools/build-edges-flaws.mjs';
import { SOURCE_BOOKS } from '../scripts/config.js';

export const name = 'edges-flaws';
const read = rel => readSource(rel);
const row = (key, points, extra = {}) => ({ type: 'edgeflaw', id: key, name: EdgesFlaws.entry(key)?.name ?? key, system: { key, points, ...extra } });
const rows = (...items) => EdgesFlaws.rows(items);

export async function run(t) {
  /* ── The catalogue ───────────────────────────────────────────────────────────── */
  const C = EdgesFlaws.CATALOG;
  t.ok('the catalogue is every Edge and Flaw of the Companion (about a hundred)', C.length >= 100 && new Set(C.map(e => e.key)).size === C.length);
  t.ok('every entry has a page, a category, options and a paraphrase', C.every(e => e.page > 0 && EdgesFlaws.CATEGORIES[e.category] && e.options.length && e.options.every(Number.isInteger) && e.summary.length > 10));
  t.ok('every entry is wired or says why it is sheet-only', C.every(e => (e.wired === 'wired' && e.effects?.length) || (e.wired !== 'wired' && String(e.why).length > 3)));
  t.ok('the eight categories of the book exist', ['attribute', 'skill', 'physical', 'mental', 'social', 'magical', 'matrix', 'misc'].every(c => EdgesFlaws.CATEGORIES[c]));
  t.ok('more than twenty are wired into a hook', C.filter(e => e.wired === 'wired').length >= 20);
  t.eq('Allergy: Uncommon + Moderate is -3, Common + Severe is -5', [EdgesFlaws.conditionValue('uncommon', 'moderate'), EdgesFlaws.conditionValue('common', 'severe')], [-3, -5]);
  t.is('an unknown allergy pair is null', EdgesFlaws.conditionValue('rare', 'mild'), null);
  t.eq('a magician pays -2 for Sensitive System, a mundane -3', [EdgesFlaws.priceFor(EdgesFlaws.entry('sensitive-system'), { awakened: true }), EdgesFlaws.priceFor(EdgesFlaws.entry('sensitive-system'), {})], [-2, -3]);
  t.is('the book page form is the shipped one', EdgesFlaws.bookPageOf(EdgesFlaws.entry('ambidexterity')), 'cc.96');
  t.is('the Companion is a default book with its page', [SOURCE_BOOKS.comp.enabled, SOURCE_BOOKS.cc.enabled].every(Boolean), true);

  /* ── The pack mirrors the catalogue ─────────────────────────────────────────── */
  const comp = packEntries('comp'), cc = packEntries('cc');
  t.eq('the packs hold every entry once', [comp.size, cc.size, comp.size + cc.size], [C.filter(e => e.book === 'comp').length, C.filter(e => e.book === 'cc').length, C.length]);
  const sample = [...comp.values()].find(d => d.system.key === 'toughness');
  t.eq('a pack item carries its key, points, page and a description', [sample.type, sample.system.points, sample.system.bookPage, /SRComp p\.21/.test(sample.system.description)], ['edgeflaw', 3, 'comp.21', true]);
  t.eq('the pack names', [PACKS.comp, PACKS.cc], ['sr3e-comp-edges-flaws', 'sr3e-cc-edges-flaws']);
  const sys = JSON.parse(read('system.json'));
  t.ok('system.json declares both packs for the edgeflaw type, with their book', ['sr3e-comp-edges-flaws', 'sr3e-cc-edges-flaws'].every(n => {
    const p = sys.packs.find(x => x.name === n);
    return p && p.type === 'Item' && p.flags.The2ndChumming3e.itemTypes.join() === 'edgeflaw' && p.flags.The2ndChumming3e.book === (n.includes('comp') ? 'comp' : 'cc');
  }));
  t.ok('system.json declares the item type', !!sys.documentTypes.Item.edgeflaw);

  /* ── Rows and the balance · p.16 ─────────────────────────────────────────────── */
  const set = rows(row('toughness', 3), row('uncouth', -3), row('quick-healer', 2, { origin: 'play' }));
  t.eq('rows read the key, the entry and the origin', [set.length, set[0].entry?.name, set[2].origin], [3, 'Toughness', 'play']);
  const b = EdgesFlaws.balance(set);
  t.eq('only creation Edges and Flaws count toward the balance', [b.edges, b.flaws, b.net, b.warnings.length], [3, -3, 0, 0]);
  t.ok('an unbalanced priority character is warned, not refused', EdgesFlaws.balance(rows(row('toughness', 3))).warnings.some(w => /add up to zero/.test(w)));
  t.is('six Edges is over the five allowed', EdgesFlaws.balance(rows(...Array.from({ length: 6 }, (_, i) => row('toughness', 1, { }) && { type: 'edgeflaw', id: `e${i}`, name: 'x', system: { key: `k${i}`, points: 1 } }))).warnings.some(w => /6 Edges/.test(w)), true);
  const build = EdgesFlaws.balance(rows(row('toughness', 3), row('aptitude', 4), row('quick-healer', 2)), { mode: 'build' });
  t.eq('Build Points: +9 spent is over the six the book recommends', [build.buildPoints, build.warnings.length], [-9, 1]);
  t.eq('Build Points: Flaws gained are positive points', EdgesFlaws.balance(rows(row('uncouth', -3)), { mode: 'build' }).buildPoints, 3);

  /* ── Checks: warnings only ───────────────────────────────────────────────────── */
  t.ok('an Awakened-only Edge on a mundane is warned', EdgesFlaws.checks(rows(row('focused-concentration', 2)), { awakened: false }).some(w => /Awakened/.test(w)));
  t.ok('…and not on a magician', !EdgesFlaws.checks(rows(row('focused-concentration', 2)), { awakened: true }).some(w => /Awakened/.test(w)));
  t.ok('a value off the book menu is warned', EdgesFlaws.checks(rows(row('toughness', 5)), {}).some(w => /book allows/.test(w)));
  t.ok('a Flaw entered as an Edge is warned', EdgesFlaws.checks(rows(row('uncouth', 3)), {}).some(w => /Flaw in the book/.test(w)));
  t.ok('two entries over six points are warned', EdgesFlaws.checks(rows(row('toughness', 7)), {}).some(w => /more than 6/.test(w)));
  t.ok('a college education with Illiterate is a conflict', EdgesFlaws.checks(rows(row('college-education', 1), row('illiterate', -1)), {}).some(w => /education Edge cannot/.test(w)));
  t.ok('Aptitude twice for one skill is warned', EdgesFlaws.checks(rows(row('aptitude', 4, { target: 'Pistols' }), row('aptitude', 4, { target: 'pistols' })), {}).some(w => /only once/.test(w)));
  t.ok('Aptitude with no skill named asks for one', EdgesFlaws.checks(rows(row('aptitude', 4)), {}).some(w => /name the skill/.test(w)));

  /* ── Buying off · p.16 ───────────────────────────────────────────────────────── */
  t.eq('a -3 Flaw costs 30 Good Karma, a -1 costs 10', [EdgesFlaws.buyOffCost(-3), EdgesFlaws.buyOffCost(-1)], [30, 10]);
  t.is('an Edge cannot be bought off', EdgesFlaws.buyOffCost(3), null);
  const bo = EdgesFlaws.buyOff({ points: -4, karma: 25 });
  t.eq('short on Karma is a warning, never a refusal', [bo.ok, bo.cost, bo.short, /more than the 25/.test(bo.warnings[0])], [true, 40, true, true]);
  t.eq('with the Karma it is not short', [EdgesFlaws.buyOff({ points: -4, karma: 40 }).short, EdgesFlaws.buyOff({ points: 2 }).ok], [false, false]);

  /* ── Target numbers ──────────────────────────────────────────────────────────── */
  const apt = rows(row('aptitude', 4, { target: 'Pistols' }));
  t.is('Aptitude: -1 on its own skill', EdgesFlaws.tnMod(apt, { skill: 'Pistols' }).value, -1);
  t.is('…and not on another', EdgesFlaws.tnMod(apt, { skill: 'Rifles' }).value, 0);
  t.is('…and never while defaulting', EdgesFlaws.tnMod(apt, { skill: 'Pistols', defaulting: true }).value, 0);
  t.is('Incompetence: +1', EdgesFlaws.tnMod(rows(row('incompetence', -4, { target: 'Pistols' })), { skill: 'Pistols' }).value, 1);
  t.is('Bad Reputation is +1 per point', EdgesFlaws.tnMod(rows(row('bad-reputation', -3)), { social: true }).value, 3);
  t.is('…up to +4', EdgesFlaws.tnMod(rows(row('bad-reputation', -6)), { social: true }).value, 4);
  t.is('…and only on Social tests', EdgesFlaws.tnMod(rows(row('bad-reputation', -3)), { skill: 'Pistols', category: 'Combat Skills' }).value, 0);
  t.is('Perceptive: -1 on a Perception Test only', [EdgesFlaws.tnMod(rows(row('perceptive', 3)), { perception: true }).value, EdgesFlaws.tnMod(rows(row('perceptive', 3)), { skill: 'Pistols' }).value].join(), '-1,0');
  t.is('a situational Edge (Adrenaline Surge, +1 in combat) counts only while Active', [EdgesFlaws.tnMod(rows(row('adrenaline-surge', 2)), { combat: true }).value, EdgesFlaws.tnMod(rows(row('adrenaline-surge', 2, { active: true })), { combat: true }).value].join(), '0,1');
  t.eq('Allergy: Mild is +1 to every test while symptomatic; a Moderate allergy changes no target number', [EdgesFlaws.tnMod(rows(row('allergy', -2, { active: true, severity: 'mild', condition: 'uncommon' })), { skill: 'x' }).value, EdgesFlaws.tnMod(rows(row('allergy', -3, { active: true, severity: 'moderate', condition: 'uncommon' })), { skill: 'x' }).value, EdgesFlaws.tnMod(rows(row('allergy', -2, { severity: 'mild' })), { skill: 'x' }).value], [1, 0, 0]);
  t.is('the note names each part', EdgesFlaws.tnNote(EdgesFlaws.tnMod(rows(row('aptitude', 4, { target: 'Pistols' }), row('uncouth', -3)), { skill: 'Pistols', social: true })), 'Aptitude −1, Uncouth +2');
  t.is('nothing to say is empty', EdgesFlaws.tnNote(EdgesFlaws.tnMod([], {})), '');

  /* ── The summary: what the hooks read ────────────────────────────────────────── */
  const s = EdgesFlaws.summarize(rows(row('toughness', 3), row('resistance-to-toxins', 1), row('will-to-live', 3), row('high-pain-tolerance', 4),
    row('low-pain-tolerance', -4), row('paraplegic', -3), row('quick-healer', 2), row('sensitive-system', -3), row('spike-resistance', 4),
    row('focused-concentration', 2), row('magic-resistance', 2), row('natural-hardening', 4), row('cursed-karma', -2), row('infirm', -2),
    row('exceptional-attribute', 2, { target: 'Body' }), row('bonus-attribute-point', 2, { target: 'Charisma' })));
  t.eq('soak dice: Toughness 1, toxins 1', [s.soakDice, s.toxinDice], [1, 1]);
  t.is('Will to Live is one box per point', s.overflow, 3);
  t.is('High Pain Tolerance ignores one box per two points', s.painBoxes, 2);
  t.eq('Low Pain Tolerance, Paraplegic, Quick Healer, Hardening', [s.woundLevel, s.halveCombatPool, s.healingTN, s.hardening], [1, true, -2, 1]);
  t.eq('Sensitive System doubles; Spike Resistance 4 is +2 Willpower', [s.essenceMultiplier, s.willpowerResist], [2, 2]);
  t.eq('Focused Concentration is -1 per spell; Magic Resistance 2 dice', [s.sustainTN, s.spellResistDice], [-1, 2]);
  t.is('Cursed Karma is flagged', s.cursedKarma, true);
  t.eq('Infirm 2 takes 2 off the Physical maximum', s.attributeMax, 2);
  t.eq('Sensitive Neural Structure -4 is -2 Willpower', EdgesFlaws.summarize(rows(row('sensitive-neural-structure', -4))).willpowerResist, -2);
  t.eq('Willpower with Spike Resistance 4 on 3 is 5, with SNS -4 on 2 never below 1', [EdgesFlaws.willpowerWith(3, s), EdgesFlaws.willpowerWith(2, { willpowerResist: -2 })], [5, 1]);
  t.eq('Low Pain Tolerance: Light becomes Moderate, Serious stays capped at Serious', [EdgesFlaws.bumpWoundMod(1, s), EdgesFlaws.bumpWoundMod(3, s), EdgesFlaws.bumpWoundMod(0, s), EdgesFlaws.bumpWoundMod(1, { woundLevel: 0 })], [2, 3, 0, 1]);
  t.eq('Quick Healer: TN 5 → 3, never below 2', [EdgesFlaws.healingTarget(5, s), EdgesFlaws.healingTarget(3, s)], [3, 2]);
  t.is('Will to Live pushes the death threshold from Body 6 to 9', EdgesFlaws.deathThreshold(6, s), 9);
  t.eq('Sensitive System doubles an Essence cost; none leaves it', [EdgesFlaws.essenceLoss(0.5, s), EdgesFlaws.essenceLoss(0.5, { essenceMultiplier: 1 })], [1, 0.5]);
  t.eq('Paraplegic halves 7 to 3; a gyro already halved it once', [EdgesFlaws.combatPoolWith(7, s), EdgesFlaws.combatPoolWith(7, s, true), EdgesFlaws.combatPoolWith(7, {})], [3, 7, 7]);
  t.eq('sustaining costs +1 each with Focused Concentration, +2 without', [EdgesFlaws.sustainPerSpell(s), EdgesFlaws.sustainPerSpell({})], [1, 2]);
  t.eq('Sustaining itself takes the per-spell figure', [Sustaining.sustainingTN([{}, {}], 1), Sustaining.sustainingTN([{}, {}])], [2, 4]);
  t.is('Magic Resistance dice', EdgesFlaws.spellResistDice(s), 2);
  t.eq('Cursed Karma: a 1 turns on him', [EdgesFlaws.cursedKarmaOutcome([3, 1, 1]).ones, EdgesFlaws.cursedKarmaOutcome([2, 6]).ones], [2, 0]);

  /* ── Attribute limits · pp.17, 20 ────────────────────────────────────────────── */
  t.eq('Exceptional Body: human limit 6 → 7, maximum 11 (7 × 1.5 rounded)', [EdgesFlaws.attributeLimits('body', 6, s).limit, EdgesFlaws.attributeLimits('body', 6, { attributeLimits: ['body'] }).max], [7, 11]);
  t.is('Infirm lowers the Physical maximum', EdgesFlaws.attributeLimits('strength', 6, { attributeMax: 4 }).max, 5);
  t.is('…and the limit with it when the maximum falls below', EdgesFlaws.attributeLimits('strength', 6, { attributeMax: 6 }).limit, 3);
  t.is('Infirm leaves Charisma alone', EdgesFlaws.attributeLimits('charisma', 6, { attributeMax: 4 }).max, 9);
  t.is('Bonus Attribute Point lifts the creation ceiling by one', EdgesFlaws.attributeLimits('charisma', 6, s).creationCeiling, 7);

  /* ── Ambidexterity is the Edge alone (CC p.96; the sheet field was migrated into it in 0.10.0, TODO 434) ──────── */
  t.eq('the Edge counts, the old field does not', [TwoWeapon.ambidexterity({ ambidexterity: 2, derived: { edgeFlaw: { ambidexterity: 6 } } }), TwoWeapon.ambidexterity({ ambidexterity: 4 }), TwoWeapon.ambidexterity({ derived: { edgeFlaw: { ambidexterity: 99 } } })], [6, 0, 8]);
  t.is('the summary caps it at 8', EdgesFlaws.summarize(rows(row('ambidexterity', 8), row('ambidexterity', 8))).ambidexterity, 8);

  /* ── Gains in play ───────────────────────────────────────────────────────────── */
  t.eq('losing every contact offers Hung Out to Dry and Bad Reputation', EdgesFlaws.GAINED.allContactsLost.keys, ['hung-out-to-dry', 'bad-reputation']);
  t.ok('both keys are in the catalogue as Flaws', ['hung-out-to-dry', 'bad-reputation'].every(k => EdgesFlaws.entry(k)?.options.every(o => o < 0)));
  const sg = EdgesFlaws.suggestMentalFlaws(5);
  t.eq('a Queen lost for 5 points is paid out of Mental Flaws', [sg.keys.reduce((n, k) => n + Math.abs(k.points), 0), sg.left], [5, 0]);
  t.ok('the choices are all Mental Flaws', EdgesFlaws.mentalFlawChoices().every(c => EdgesFlaws.entry(c.key).category === 'mental'));

  /* ── The view ────────────────────────────────────────────────────────────────── */
  const html = EdgesFlawsView.tabHtml({ rows: set, balance: b, checks: ['one warning'], mode: 'priority', gm: true, editable: true, limits: [] });
  t.ok('the tab is its own tab with a drop zone and the add buttons', /data-tab="edges"/.test(html) && /sr-ef-drop/.test(html) && /data-ef-act="add"/.test(html));
  t.ok('warnings are shown as warnings', /⚠ one warning/.test(html));
  t.ok('a Flaw row offers the Karma buy-off, an Edge row does not', /data-ef-act="buyOff"/.test(html) && !/Toughness[\s\S]{0,400}data-ef-act="buyOff"[\s\S]{0,40}Toughness/.test(html));
  t.ok('a read-only viewer gets no add buttons', !/data-ef-act="add"/.test(EdgesFlawsView.tabHtml({ rows: set, balance: b, checks: [], editable: false })));

  /* ── Source-level: the hooks are really wired ────────────────────────────────── */
  const actor = read('scripts/documents/SR3EActor.js'), item = read('scripts/documents/SR3EItem.js'), sr3e = read('scripts/sr3e.js');
  t.ok('rollPool adds the Edge/Flaw target number and says it on the card', /game\.sr3e\?\.SR3EEdgesFlaws\?\.tnFor\(this, o\)/.test(actor) && /Math\.max\(2, tn \+ signalMod \+ sustainMod \+ geasMod \+ edgeMod\)/.test(actor));
  t.ok('rollSkill passes the skill, category and defaulting to the roll', /skillName: this\.name, skillCategory: this\.system\.category/.test(item) && /defaulting: isDefaulting/.test(item));
  t.ok('Perception rolls are flagged', /perceptionTest: true/.test(read('scripts/SR3EPerception.js')));
  t.ok('derived data carries the summary', /edgeFlaw,\s+\/\/ ⚖ TODO 432/.test(actor) && /EdgesFlaws\.summarize\(EdgesFlaws\.rows\(this\.items\)\)/.test(actor));
  t.ok('High Pain Tolerance joins the pain-resistance offset', /Math\.max\(painResistance, drugs\.painResistance, damageCompensators, edgeFlaw\.painBoxes\)/.test(actor));
  t.ok('Low Pain Tolerance bumps each track', /bumpWoundMod\(m, edgeFlaw\)/.test(actor));
  t.ok('the Combat Pool is halved for a Paraplegic', /gyro: gyroWorn \|\| paraHalf/.test(actor));
  t.ok('Toughness, toxins and Willpower go into the soak pool', /if \(efs && resistAttr === 'body' && efs\.soakDice\)/.test(actor) && /efs\.toxinDice/.test(actor) && /willpowerWith\(baseResist, efs\)/.test(actor));
  t.ok('…and a test no armour resists (a drug, a dump shock) still says which Edge moved the dice', /adeptArmorNotes\.splice\(0, Infinity, \.\.\.efNotes\)/.test(actor) && !/adeptArmorNotes\.length = 0/.test(actor));
  t.ok('a drug resist card says it is a toxin', /resistKind: 'toxin'/.test(read('scripts/SR3EDrugs.js')));
  t.ok('Will to Live reaches both death checks', /deathThreshold\(body, sys\.derived\?\.edgeFlaw\)/.test(read('scripts/sheets/SR3EActorSheet.js')) && /deathThreshold\(body, actor\.system\.derived\?\.edgeFlaw\)/.test(sr3e));
  t.ok('Quick Healer is applied to both Healing Tests', (read('scripts/SR3EHealing.js').match(/H\.quickHealer\(patient/g) ?? []).length === 2);
  t.ok('Natural Hardening stacks with the deck\'s own', /orthodoxDeck\?\.hardening \?\? 0\) \+ \(decker\?\.system\?\.derived\?\.edgeFlaw\?\.hardening \?\? 0\)/.test(actor));
  t.ok('the two-weapon Ambidexterity reads only the Edge', /derived\?\.edgeFlaw\?\.ambidexterity/.test(read('scripts/data/two-weapon.mjs')) && /Math\.min\(AMBIDEXTERITY_MAX, edge\)/.test(read('scripts/data/two-weapon.mjs')) && !/sys\?\.ambidexterity\b/.test(read('scripts/data/two-weapon.mjs')));
  t.ok('Magic Resistance adds to the spell-resist pool', /EdgesFlaws\.spellResistDice\(this\.system\.derived\?\.edgeFlaw\)/.test(actor));
  t.ok('Natural Hardening is added wherever Hardening is read', (actor.match(/SR3EActor\.hardeningOf\(/g) ?? []).length >= 2 && /hardeningOf\(decker\)/.test(read('scripts/SR3EOrthoIC.js')));
  t.ok('Cursed Karma rolls when Karma Pool is spent', /edgeFlaw\?\.cursedKarma\) await game\.sr3e\.SR3EEdgesFlaws\.cursedKarma/.test(actor));
  t.ok('Exceptional Attribute and Infirm reach every racial-limit read', (actor.match(/SR3EActor\.racialLimitOf\(actor, attribute\)/g) ?? []).length === 2 && /racialLimitOf\(this\.actor, a\.key\)/.test(read('scripts/sheets/SR3EActorSheet.js')));
  t.ok('Spend Karma reads the maximum Infirm lowers', /const max {3}= game\.sr3e\.SR3EActor\.attributeMaximumOf\(this\.actor, a\.key\)/.test(read('scripts/sheets/SR3EActorSheet.js')));
  t.ok('Sensitive System doubles the Essence an install records, only as a recorded value', /EdgesFlaws\.essenceLoss\(cost,/.test(sr3e));

  /* ── Source-level: chat buttons, ledger, sheet, offers ───────────────────────── */
  const ef = read('scripts/SR3EEdgesFlaws.js');
  t.ok('the Edge/Flaw chat button is GM-only and registered with the one-shot guard', /'\.sr-edgeflaw-btn', 'edgeflaw', 'The GM decides about Edges and Flaws\.'/.test(sr3e));
  t.ok('a buy-off takes the Karma through the Ledger and removes the Flaw', /'system\.karma': have - a\.cost/.test(ef) && /ledgerReason: `Bought off/.test(ef) && /await item\.delete\(\)/.test(ef));
  t.ok('a player\'s buy-off is a request, not a spend', /if \(game\.user\.isGM\) return SR3EEdgesFlaws\.approveBuyOff/.test(ef) && /asks to buy off/.test(ef));
  t.ok('a Flaw gained in play is offered in a dialog and added only on Confirm', /DialogV2\.wait/.test(ef) && /Not now/.test(ef) && /origin: 'play'/.test(ef));
  t.ok('dialogs wire through the render option, never a hook', /render: \(_event, dialog\)/.test(ef) && !/renderDialogV2/.test(ef));
  t.ok('names travel as actorRef', /actorId: actorRef\(actor\)/.test(ef) && /actorFrom\(pl\.actorId\)/.test(ef));
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('the actor sheet has the tab, builds it and wires it', /\['edges',\s+'⚖ Edges\/Flaws'\]/.test(sheet) && /SR3EEdgesFlaws\.tabHtml\(actor/.test(sheet) && /SR3EEdgesFlaws\?\.wire\?\.\(this\.element, this\.document\)/.test(sheet));
  t.ok('the item sheet has an Edge/Flaw page', /case 'edgeflaw':/.test(read('scripts/sheets/SR3EItemSheet.js')));
  t.ok('the contacts rules offer the Flaws instead of only warning', /gainButton\(\{ actorId: actorRef\(item\.actor\), reason: 'contactLost'/.test(read('scripts/SR3EContactRules.js')) && /data-ef-gain="allContactsLost"/.test(read('scripts/SR3EContactRules.js')));
  t.ok('the Queen falling offers the Mental Flaws', /reason: 'queenLost', points: lost\.mentalFlawPoints/.test(read('scripts/SR3EInsectHive.js')));
  t.ok('the data models declare the type and the build mode', /class EdgeFlawData/.test(read('scripts/data/ItemDataModels.js')) && /edgeFlawMode/.test(read('scripts/data/ActorDataModels.js')) && /dataModels\.edgeflaw\s+= EdgeFlawData/.test(sr3e));
  t.ok('the pure modules never touch Foundry', !/\bgame\.|\bui\.|foundry\./.test(read('scripts/data/edges-flaws.mjs') + read('scripts/data/edges-flaws-catalog.mjs') + read('scripts/data/edges-flaws-view.mjs')));
}
