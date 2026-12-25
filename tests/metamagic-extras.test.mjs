/**
 * The metamagic extras of TODO 394 · MitS pp.45, 74, 75-76, 78, 83, 89, 106-107, 133-134. Rules are pure; wiring is source-level.
 */
import { readSource } from './helpers/source.mjs';
const M = await import('../scripts/data/metamagic.mjs');
const { Initiation } = await import('../scripts/data/initiation.mjs');
const { NatureSpirits } = await import('../scripts/data/nature-spirits.mjs');
const { addSustained } = await import('../scripts/data/sustaining.mjs');

export const name = 'metamagic-extras';

export async function run(t) {
  const { Centering: C, Quickening: Q, Masking: K, GreatForm: G, TattooQuickening: T, Sacrificing: S, MaskingWard: W } = M;

  /* An adept's Centering: power Drain and Open Tests (p.74) */
  t.is('an adept who knows centering can center against power Drain', C.adeptCentersDrain([{ key: 'centering', grade: 1 }]), true);
  t.is('one who does not cannot', C.adeptCentersDrain([{ key: 'divining' }]), false);
  t.is('nothing known', C.adeptCentersDrain(undefined), false);
  t.is('Open Test: half the Centering dice rounded up (5 → 3)', C.adeptOpenTestPool(0, 5), 3);
  t.is('Open Test: added to the skill', C.adeptOpenTestPool(6, 4), 8);
  t.is('Open Test: 1 → 1', C.adeptOpenTestPool(0, 1), 1);

  /* Great forms (pp.75, 106-107) */
  t.is('grade 8 → 4 points (the book\'s Jasper)', G.points(8), 4);
  t.is('grade 5 → 2 (round down)', G.points(5), 2);
  t.is('grade 1 → 0', G.points(1), 0);
  t.is('Jasper: +1 Reach (2) and Body +2 (2) = 4 of 4', G.allocate(8, { reach: 1, body: 2 }).spent, 4);
  t.is('…fits', G.allocate(8, { reach: 1, body: 2 }).ok, true);
  t.is('one point too many does not', G.allocate(8, { reach: 1, body: 3 }).ok, false);
  t.is('armor costs 1', G.TABLE.armor.cost, 1);
  t.is('body costs 1', G.TABLE.body.cost, 1);
  t.is('reach costs 2', G.TABLE.reach.cost, 2);
  t.is('the bonus is described', G.describeBonus({ body: 2, reach: 1 }), 'Body +2, Reach +1');
  t.is('watchers have no great form', G.excluded('watcher'), 'watcher');
  t.is('allies have none', G.excluded('ally', 'Ally spirit'), 'ally');
  t.is('ancestor spirits have none', G.excluded('x', 'Ancestor spirit'), 'ancestor');
  t.is('a fire elemental can be invoked', G.excluded('fire', 'Fire elemental'), null);
  t.ok('a great elemental hits Force targets at once', G.perks({ category: 'elemental', force: 6 }).some(x => /6 targets/.test(x)));
  t.ok('an elemental\'s area engulf has a Force-metre radius', G.perks({ category: 'elemental', force: 6 }).some(x => /radius 6 m/.test(x)));
  t.ok('a blood spirit gains engulf', G.perks({ category: 'blood', force: 3 }).some(x => /engulf/.test(x)));
  t.ok('a nature spirit of the sea has the storm power', G.perks({ category: 'nature', force: 4, cls: 'waters' }).some(x => /storm/.test(x)));
  t.ok('a spirit of man has divination', G.perks({ category: 'nature', force: 4, cls: 'man' }).some(x => /divination/.test(x)));
  t.eq('by the real SPIRIT_TYPES classes: every land, sky and water spirit has storm, every spirit of man divination (they were matched on Forest, Home… until 2026-12-22; p.107)',
    Object.entries(NatureSpirits.TYPES).filter(([, s]) => {
      const p = G.perks({ category: 'nature', force: 4, cls: s.cls }).join(' ');
      return /storm power/.test(p) !== (s.cls !== 'man') || /divination/.test(p) !== (s.cls === 'man');
    }).map(([k]) => k), []);
  t.ok('a great ELEMENTAL is not given domain crossing, storm or cleansing: those are the spirits of the elements\' (p.107)', !/domain|storm|cleansing/.test(G.perks({ category: 'elemental', force: 4 }).join(' ')));
  t.ok('a nature spirit of the land has no divination', !G.perks({ category: 'nature', force: 4, cls: 'land' }).some(x => /divination/.test(x)));

  /* Tattoo quickening (p.78) */
  t.is('radicals: 1 per 2 Force, round up (Force 5 → 3)', T.radicals(5), 3);
  t.is('the ink test TN is the units, min 2', T.alchemyTN(1), 2);
  t.is('…Force 8 → 4', T.alchemyTN(8), 4);
  t.is('size: Force² × 100 cm² (Force 4 → 1,600)', T.minArea(4), 1600);
  t.is('base days: Force²', T.baseDays(4), 16);
  t.is('the Tattooing test is TN 4', T.TATTOOING_TN, 4);
  t.is('3 successes divide 16 days (round down)', T.days(4, 3), 5);
  t.is('no success doubles it', T.days(4, 0), 32);
  t.is('all 1s ruin it', T.days(4, 2, true), null);
  t.is('the ink base time is 10 days (÷ successes)', T.days(4, 2, false, T.ALCHEMY_DAYS), 5);
  t.is('dispel Force is twice the Karma', T.dispelForce(5), 10);
  t.is('a quickened spell: Karma = dispel Force', Q.dispelForce(5), 5);
  t.is('a tattoo: twice', Q.dispelForce(5, true), 10);

  /* A quickened spell at an astral barrier (p.83) */
  t.is('more successes: it passes', Q.barrier(3, 2).passes, true);
  t.is('a tie goes to the barrier', Q.barrier(2, 2).passes, false);
  t.is('…and destroys the spell', Q.barrier(2, 2).destroyed, true);
  t.is('the creator knows one passed', Q.barrier(3, 1).creatorKnows, true);
  t.is('the Karma is the spell\'s dice, the barrier\'s Force its TN (min 2)', Q.barrierTN(1), 2);
  t.is('quickening\'s second Drain test takes the cast\'s Centering', Q.secondDrainCentering(4), 4);
  t.is('…never negative', Q.secondDrainCentering(-2), 0);
  t.is('a sustained entry remembers it', addSustained([], { name: 'X', force: 3, castCentering: 4 }, 'a')[0].castCentering, 4);
  t.is('…defaulting to none', addSustained([], { name: 'X' }, 'a')[0].castCentering, 0);

  /* Sacrificing (pp.133-134) */
  t.is('4 boxes: Force 9 drains as Force 5 (the book\'s example)', S.effectiveForce(9, { boxes: 4 }), 5);
  t.is('a death takes half the donor\'s Essence more (round down): 6 → 3', S.reduction({ boxes: 2, killed: true, essence: 6 }), 5);
  t.is('…odd Essence rounds down: 5 → 2', S.reduction({ boxes: 0, killed: true, essence: 5 }), 2);
  t.is('no killing, no extra', S.reduction({ boxes: 2, killed: false, essence: 6 }), 2);
  t.is('never below Force 1', S.effectiveForce(3, { boxes: 9 }), 1);
  t.is('the melee test is TN 2', S.MELEE_TN, 2);
  t.eq('a combat spell\'s Drain needs its Damage Level, others do not', ['(DL+1)', '-1(Damage Level)', '+1(M)', '(F/2)S'].map(c => S.asksLevel(c)), [true, true, false, false]);
  t.ok('a self-initiate can never learn it', S.learnWarnings({ selfInitiate: true }).length === 1);
  t.ok('a group is needed', S.learnWarnings({ group: false }).length === 1);
  t.eq('a group that knows it is fine', S.learnWarnings({ group: true }), []);
  t.ok('only sentient donors', S.donorProblems({ sentient: false }).length === 1);
  t.ok('a spirit only in a living body', S.donorProblems({ spirit: true }).length === 1);
  t.eq('a spirit in a body is fine', S.donorProblems({ spirit: true, inhabitsBody: true }), []);
  t.ok('sacrificing is a learnable technique', Initiation.technique('sacrificing')?.groupOnly === true);
  t.ok('…and tattoo quickening a separate one needing Sorcery', Initiation.technique('tattoo')?.needsSorcery === true);
  t.is('an adept still learns only the three', Initiation.TECHNIQUES.filter(x => Initiation.canLearn(x.key, 'adept')).length, 3);

  /* Masking wards (p.89) and what a mask covers (p.76) */
  t.is('a ward masks effects of its Force or less', W.masks(5, 5), true);
  t.is('…not above', W.masks(5, 6), false);
  t.is('seeing it: the creator grade minus yours', W.needed([4], 1), 3);
  t.is('…at least 1', W.needed([2], 5), 1);
  t.is('several creators: the lowest grade', W.needed([4, 2, 6], 1), 1);
  t.is('the Magic Test TN is the ward\'s Force', W.tn(7), 7);
  t.is('enough successes sees it', W.seen(3, 3), true);
  t.is('one short does not', W.seen(2, 3), false);
  t.is('none never does', W.seen(0, 1), false);
  t.is('a grade 4 mask hides 4 Force of foci and spells', K.coverage({ grade: 4, fociForce: 2, spellForce: 2 }).hidden, true);
  t.is('…5 Force shows', K.coverage({ grade: 4, fociForce: 3, spellForce: 2 }).hidden, false);
  t.is('…and wants a deliberate test at TN = the total Force', K.coverage({ grade: 4, fociForce: 3, spellForce: 2 }).tn, 5);
  t.is('a successful deliberate test hides it', K.coverage({ grade: 4, fociForce: 3, spellForce: 2, deliberateSuccesses: 1 }).hidden, true);
  t.is('a failed one does not', K.coverage({ grade: 4, fociForce: 3, spellForce: 2, deliberateSuccesses: 0 }).hidden, false);

  /* ── Wiring ────────────────────────────────────────────────────────────── */
  const meta = readSource('scripts/SR3EMetamagic.js'), actor = readSource('scripts/documents/SR3EActor.js'), main = readSource('scripts/sr3e.js'), init = readSource('scripts/SR3EInitiation.js');
  t.ok('a lapsed Attribute Boost offers Centering to an adept, on a card', /canCenterPowerDrain\(actor\)[\s\S]{0,400}powerDrainButtons/.test(actor));
  t.ok('…and still posts the Drain for everyone else', /await actor\._postDrainCard\(drain\);/.test(actor));
  t.ok('Centering against it is a follow-up that feeds the Drain card', /centeredPower:\s+\['SR3EMetamagic'/.test(actor) && /centeringDrain: result\.successes/.test(meta));
  t.ok('the Open Test adds half the Centering dice, rolled for nothing', /Centering\.adeptOpenTestPool\(out\.pool, 0\)/.test(meta));
  t.ok('invoking passes the spirit\'s class', /GreatForm\.perks\(\{ category: SPIRIT_TYPES\[ctx\.typeKey\]\?\.category, force: ctx\.force, cls: SPIRIT_TYPES\[ctx\.typeKey\]\?\.spiritClass \}\)/.test(meta));
  t.ok('invoking states the bonus before the test', /GreatForm\.allocate\(grade\(actor\), bonus\)/.test(meta));
  t.ok('a watcher, ally or ancestor spirit is not offered invoking', /GreatForm\.excluded\(conjuring\.spiritTypeKey/.test(meta) && /GreatForm\.excluded\(typeKey, label\)/.test(meta));
  t.ok('quickening takes the cast\'s Centering into its second Drain', /secondDrainCentering\(e\.castCentering\)/.test(meta));
  t.ok('a tattoo doubles the dispel Force', /Quickening\.dispelForce\(karma, tattoo\)/.test(meta));
  t.ok('the sustain offer carries the cast\'s Centering', /castCentering: sc\.centeringDrain/.test(actor));
  t.ok('the barrier is an opposed pair', /rollOpposedPair\('quickbarrier'/.test(meta) && /quickbarrier:\s+\['SR3EMetamagic'/.test(actor));
  t.ok('Sacrificing resists Drain at the effective Force by a button', /sr-sacrifice-btn/.test(meta) && /sr-sacrifice-btn/.test(main) && /Sacrificing\.effectiveForce/.test(meta));
  t.ok('…and at the Damage Level chosen', /asksLevel\(out\.spell\.system\.drain\) \? \{ drainLevel: out\.level \}/.test(meta));
  t.ok('the GM\'s spell window says shielding is in the TN already', /primaryShield \? `shielding \+\$\{primaryShield\} is already in it/.test(readSource('scripts/documents/SR3EItem.js')));
  t.ok('the masking window opens on the one who looks', /\$\{opts\(rows, me\)\}/.test(meta) && /openPierce\(actor\)/.test(init) && /openPierce\(actorFrom\(p\.actorId\)\)/.test(main));
  t.ok('Sacrificing in the learning window is warned about', /learnWarnings/.test(readSource('scripts/SR3EInitiationTests.js')));
  t.ok('the masking ward is a Magic Test follow-up', /maskingWard:\s+\['SR3EMetamagic'/.test(actor) && /MaskingWard\.tn\(out\.ward\)/.test(meta));
  t.ok('masking shows what the mask covers', /Masking\.coverage\(/.test(meta));
  t.ok('an assensing result offers to see through a mask', /sr-pierce-btn/.test(actor) && /sr-pierce-btn/.test(main));
  t.ok('the Magic tab has the new buttons', ['possess', 'sacrifice', 'tattoo'].every(k => new RegExp(`data-sr-init="${k}"|btn\\('[a-z]+', '${k}'`).test(init)));
  t.ok('offer, never apply: the Open Test and Sacrifice write nothing to the actor', !/openOpenTest[\s\S]*?\.update\(/.test(meta.slice(meta.indexOf('openOpenTest'), meta.indexOf('openSacrifice'))));
}
