/**
 * Every name-keyed lookup that can touch an implant, run against the documents the packs ship — TODO 130.
 *
 * An implant now reads "Wired Reflexes" with its rating in a field. A lookup by NAME has to find it in every shape a world
 * can hold:
 *
 *   plain     the pack document at a level: "Wired Reflexes", rating 2
 *   bracket   an owned or migrated copy: "Wired Reflexes [2]" (`ModRatings.syncName`, what the create hook writes)
 *   old       the same, never filled: "Wired Reflexes [2]", rating 0
 *
 * The generator's own wording ("Vehicle Ctrl Rig [2]") is used only against `SRCG_BONUSES`: the 0.8.0 migration renames it.
 *
 * ⚠ **The expected results are written out by document name, from the books — never derived from the lookup's own
 * pattern.** Every document NOT listed must come back empty, so a pattern that catches too much fails as surely as one
 * that misses. A listed name that no pack ships is a dead key and fails too.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { readSource } from './helpers/source.mjs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
globalThis.foundry.utils.escapeHTML ??= s => String(s);
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E }, settings: { trackAmmo: false } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');
const { SR3EHealing } = await import('../scripts/SR3EHealing.js');
const { detectVision, guessGearModifiers } = await import('../scripts/SR3ECombatModifiers.js');
const { mundaneSenses } = await import('../scripts/data/token-senses.mjs');
const { InvisibilityRules } = await import('../scripts/data/invisibility.mjs');
const { Concealment } = await import('../scripts/data/concealment.mjs');
const { CyberCapacity, LIMB_ECU, ECU_TABLE } = await import('../scripts/data/cyber-capacity.mjs');
const { CyberWeapons } = await import('../scripts/data/cyber-weapons.mjs');
const { Gyro } = await import('../scripts/data/gyro.mjs');
const { Hands } = await import('../scripts/data/hands.mjs');
const { TwoWeapon } = await import('../scripts/data/two-weapon.mjs');
const { MoveByWire } = await import('../scripts/data/move-by-wire.mjs');
const { NeuroImplants } = await import('../scripts/data/neuro-implants.mjs');
const { OrthodoxAsist } = await import('../scripts/data/orthodox-asist.mjs');
const { Legality } = await import('../scripts/data/legality.mjs');
const { LEGALITY_BY_NAME } = await import('../scripts/data/legality-names.mjs');
const { mismatchedParts } = await import('../scripts/data/street.mjs');
const { ModRatings } = await import('../scripts/data/mod-ratings.mjs');
const { MOD_RATING_TABLE } = await import('../scripts/data/mod-rating-table.mjs');
const { itemRating, vcrLevel } = await import('../scripts/data/item-rating.mjs');
const { expandCyberwareName } = await import('../scripts/data/cyberware-names.js');
const { SR3EMigrations: Migrations } = await import('../scripts/SR3EMigrations.js');
const { SRCG_BONUSES } = await import('../scripts/data/srcg-bonuses.js');
const { BookCorrections092 } = await import('../scripts/data/book-corrections-092.mjs');

export const name = 'implant-name-lookups';

/* ── The shipped documents ────────────────────────────────────────────────────────────────────── */
const ROOT = new URL('../packs-src/', import.meta.url);
const DOCS = readdirSync(ROOT).flatMap(pack => readdirSync(new URL(`${pack}/`, ROOT)).filter(f => f.endsWith('.json'))
  .map(f => ({ ...JSON.parse(readFileSync(new URL(`${pack}/${f}`, ROOT), 'utf8')).doc, pack }))).filter(d => d?.system);
const IMPLANTS = DOCS.filter(d => d.type === 'cyberware' || d.type === 'bioware');

const BONUS = ['bonusBod', 'bonusQui', 'bonusStr', 'bonusCha', 'bonusInt', 'bonusWil', 'bonusRea', 'bonusInitDice'];

/** Every shape of every level of one shipped implant. */
function shapes(doc) {
  const levels = ModRatings.levelsOf(doc);
  const own = Number(doc.system.rating) || 0;
  const at = levels ? Object.keys(levels).map(Number) : [own || (ModRatings.splitName(doc.name)?.rating ?? 0)];
  return at.flatMap(level => {
    const data = levels ? ModRatings.withLevel(doc, level) : doc;
    const make = (shape, nm, rating) => ({ doc: doc.name, level, shape,
      item: { id: 'it', type: doc.type, name: nm, flags: {}, system: { ...data.system, rating } } });
    const bracket = levels ? ModRatings.syncName(doc.name, level, doc.type) : doc.name;
    const out = [make('plain', doc.name, level || data.system.rating)];
    if (bracket !== doc.name) out.push(make('bracket', bracket, level));
    out.push(make('old', bracket, 0));
    return out;
  });
}

/* The generator's own entries (`rawdata/`, vendored): the names a world from before the 0.8.0 rename holds. */
const CATEGORY_OF = { EARS: 'earware', EYES: 'eyeware', HEADWEAR: 'headware' };
const rawEntries = file => Object.entries(JSON.parse(readFileSync(new URL(`../rawdata/${file}`, import.meta.url), 'utf8')))
  .flatMap(([section, list]) => list.map(e => ({ name: e.Name, category: CATEGORY_OF[section] ?? section.toLowerCase() })));
const RAW = [...rawEntries('SRCG-SR3-Cyberware.json').map(e => ({ ...e, type: 'cyberware' })),
  ...rawEntries('SRCG-SR3-Bioware.json').map(e => ({ ...e, type: 'bioware' }))];
function upstream(raw) {
  const full = expandCyberwareName(raw.name);
  const split = ModRatings.splitName(full);
  const pick = nm => {
    const hits = IMPLANTS.filter(d => d.type === raw.type && d.name === nm);
    return hits.find(d => String(d.system.cyberwareCategory ?? d.system.biowareCategory ?? '').toLowerCase() === raw.category) ?? hits[0];
  };
  const doc = pick(full) ?? (split && pick(split.stem));
  if (!doc) return [];
  const level = split?.rating ?? (Number(doc.system.rating) || 0);
  if (split && ModRatings.levelsOf(doc) && !ModRatings.levelsOf(doc)[level]) return [];   // a level no pack offers
  const data = ModRatings.levelsOf(doc) && level ? ModRatings.withLevel(doc, level) : doc;
  return [{ doc: doc.name, level, shape: 'upstream',
    item: { id: 'it', type: doc.type, name: raw.name, flags: {}, system: { ...data.system, rating: 0 } } }];
}
const VARIANTS = IMPLANTS.flatMap(shapes);
/* A world has these renamed by the 0.8.0 migration, so only the old name-keyed migration map is held to them. */
const UPSTREAM = RAW.flatMap(upstream);

/** Derive a character carrying these items — the real `_prepareCharacter`. QUI 4, INT 4. */
function derive(items) {
  const sys = { magicType: '', metatype: 'human', augmentations: {}, attributeBoost: {}, attributes: {}, woundMod: 0,
    wounds: { stun: { value: 0 }, physical: { value: 0 } } };
  const attr = {};
  for (const k of ['body', 'quickness', 'strength', 'charisma', 'intelligence', 'willpower', 'reaction', 'essence', 'magic']) {
    attr[k] = { base: 4, value: 4 };
  }
  attr.magic = { base: 0, value: 0 };
  SR3EActor.prototype._prepareCharacter.call({ items, system: sys }, sys, attr);
  return { d: sys.derived, attr };
}

/* A plain reaction enhancer, so "is not compatible with any other" has another to conflict with. */
const OTHER_ENHANCER = { id: 'other', type: 'cyberware', name: 'Other enhancer', flags: {}, system: { bonusRea: 1 } };

/* A smart gun, so a smartlink has something to link to. */
const SMARTGUN = { id: 'gun', type: 'firearm', name: 'Smart pistol', system: { category: 'HPist', accessories: 'Smartgun', installed: [] } };

const table = names => Object.fromEntries(names.map(n => [n, () => true]));
const byLevel = (names, fn) => Object.fromEntries(names.map(n => [n, fn]));

const SMARTLINKS = ['Smartlink', 'Smartlink (Cyberlimb)', 'Smartlink (Internal)', 'Smartlink II', 'Smartlink II (Cyberlimb)',
  'Smartlink II (Internal)',
  // M&M p.32: the ballistics processor is one of the four parts of a system. The system reads any one part as a link.
  'Smartlink Processor', 'Smartlink Processor II'];
const PSS = ['Personal Smartlink Safety', 'Personal Smartlink Safety(SmrtLnk) 1'];   // M&M p.32: an accessory, not a link

/* ── Each lookup: what it returns for an item, and which shipped documents should give what ───────── */
const LOOKUPS = [
  { name: 'vehicle control rig (CyberCapacity.findVcr, vcrLevel) · SR3 p.301',
    run: i => vcrLevel(CyberCapacity.findVcr([i])),
    expect: byLevel(['Vehicle Control Rig'], l => l), empty: 0 },

  { name: 'Quickness that does not feed Reaction · M&M p.60, SR3 p.303',
    run: i => derive([i]).d.attributeSources.reaction.some(x => x.kind === 'note' && /not counted|does not|excluded|M&M p\.60/i.test(x.note)),
    expect: table(['Muscle Replacement', 'Move-by-Wire']), empty: false },

  { name: 'move-by-wire skill dice · M&M p.60',
    run: i => { const s = derive([i]).d.skillBonusDice; return `${s.Athletics ?? 0}/${s.Stealth ?? 0}`; },
    expect: byLevel(['Move-by-Wire'], l => `${l}/${l}`), empty: '0/0' },

  { name: 'no other Reaction enhancement · M&M p.60',
    run: i => !!derive([i, OTHER_ENHANCER]).d.reactionExclusiveConflict,
    expect: table(['Move-by-Wire']), empty: false },

  { name: 'Reaction that stops at rigging and decking · M&M p.66',
    run: i => { const { d, attr } = derive([i]); return attr.reaction.value - (d.reactionNoRigDeck ?? attr.reaction.value); },
    expect: byLevel(['Enhanced Articulation'], () => 1), empty: 0 },

  { name: 'triggered ware and its level · M&M p.63, p.71',
    run: i => { const a = derive([i]).d.triggeredAugmentations?.[0]; return a ? `${a.kind}:${a.level}` : ''; },
    expect: { 'Adrenal Pump [1](trig)': () => 'duration:1', 'Adrenal Pump [2](trig)': () => 'duration:2', 'Pain Editor': () => 'toggle:1' },
    empty: '' },

  { name: 'toxin dice · M&M p.66 (Nephritic Screen)',
    run: i => derive([i]).d.situationalBonuses.filter(b => b.situation === 'toxin').length,
    expect: byLevel(['Nephritic Screen'], () => 1), empty: 0 },

  { name: 'damage compensators · M&M p.71',
    run: i => SR3EActor.damageCompensatorLevel([i]),
    expect: byLevel(['Damage Compensators'], l => l), empty: 0 },

  { name: 'dermal armor · SR3 p.116, M&M p.28',
    run: i => SR3EActor.dermalArmorSources({ system: { metatype: 'human' }, items: [i] }).length > 0,
    expect: table(['Dermal Plating', 'Dermal Sheath', 'Dermal Sheath Ruthenium']), empty: false },

  { name: 'dermal armor rating on the healing card · SR3 p.129',
    run: i => SR3EHealing.dermalArmorRating({ system: { metatype: 'human' }, items: [i] }),
    expect: byLevel(['Dermal Plating', 'Dermal Sheath', 'Dermal Sheath Ruthenium'], l => l), empty: 0 },

  { name: 'move-by-wire system (Stress, TLE-x) · M&M p.60',
    run: i => MoveByWire.isSystem(i),
    expect: table(['Move-by-Wire']), empty: false },

  { name: 'low-light eyes · SR3 p.299',
    run: i => detectVision({ system: { metatype: 'human' }, items: [i] }).cyber.concat(
      detectVision({ system: { metatype: 'human' }, items: [i] }).natural).some(v => v.column === 'lowLight'),
    expect: table(['Eyes, Low-Light', "Cat's Eyes"]), empty: false },

  { name: 'thermographic eyes · SR3 p.299',
    run: i => detectVision({ system: { metatype: 'human' }, items: [i] }).cyber.some(v => v.column === 'thermo'),
    expect: table(['Eyes, Thermographic']), empty: false },

  { name: 'replaced eyes lose racial vision · SR3 p.299 (ears replace nothing you see with)',
    run: i => !!detectVision({ system: { metatype: 'elf' }, items: [i] }).replacedBy,
    expect: table(['Eyes, Cyber Replacement', 'Cybereyes Zeiss', "Cat's Eyes"]), empty: false },

  { name: 'technological sight through plain Invisibility · SR3 p.195',
    run: i => InvisibilityRules.techSight({ replacedBy: detectVision({ system: {}, items: [i] }).replacedBy }).all,
    expect: table(['Eyes, Cyber Replacement', 'Cybereyes Zeiss']), empty: false },

  { name: 'ultrasound and thermosense senses · M&M p.18, p.75',
    run: i => { const s = mundaneSenses({ system: {}, items: [i] }, {}); return `${s.ultrasound}/${s.thermosense}`; },
    expect: { 'Eyes, Ultrasound': () => 'true/false', 'Eyes, Ultrasound (w/HFq)': () => 'true/false', 'Thermosense Organ': () => 'false/true' },
    empty: 'false/false' },

  { name: 'smartlink with a smartgun · SR3 p.301, M&M p.32',
    run: i => guessGearModifiers({ items: [i] }, SMARTGUN).smartlink,
    expect: table(SMARTLINKS), empty: false },

  { name: 'smartlink parts of different grades · M&M p.45',
    run: i => !!mismatchedParts([i, { id: 'x', type: 'cyberware', name: 'Smartlink', flags: {}, system: { grade: 'Alpha' } }]),
    expect: table([...SMARTLINKS.filter(n => !/\((Cyberlimb|Internal)\)/.test(n)), ...PSS]), empty: false },

  { name: 'what a search sees · SR3 p.299, p.301, M&M p.21',
    run: i => Concealment.classifyImplant(i)?.state ?? '',
    expect: {
      ...byLevel(['Obvious Cyberarm', 'Obvious Cyberleg', 'Pair Obvious Cyberarms', 'Pair Obvious Cyberlegs', 'Obvious Cybertorso',
        'Obvious Cyberskull', 'Obvious Cyber Foot', 'Obvious Cyber Hand', 'Obvious Cyber Forearm', 'Obvious Cyber Foreleg',
        'Kid Stealth Leg', 'Pair Kid Stealth Legs', 'Ears Cyber Replacement'], () => 'obvious'),
      ...byLevel(['Synthetic Cyberarm', 'Synthetic Cyberleg', 'Pair Synthetic Cyberarms', 'Pair Synthetic Cyberlegs',
        'Synthetic Cybertorso', 'Synthetic Cyberskull', 'Synthetic Cyber Foot', 'Synthetic Cyber Hand',
        'Synthetic Cyber Forearm', 'Synthetic Cyber Foreleg', 'Induction Datajack'], () => 'disguised'),
      ...byLevel(['Eyes, Cyber Replacement', 'Eyes, Cosmetic', 'Eyes, Protective Covers, mirrored 1'], () => 'judge'),
      // A datajack is judged only as headware.
      'Datajack': () => 'judge',
    }, empty: '' },

  { name: "a limb's equipment capacity · M&M p.37",
    run: i => CyberCapacity.limbEcu(i),
    expect: Object.fromEntries(Object.entries({
      'Obvious Cyberarm': 10, 'Synthetic Cyberarm': 5, 'Obvious Cyberleg': 20, 'Synthetic Cyberleg': 10,
      'Pair Obvious Cyberarms': 20, 'Pair Synthetic Cyberarms': 10, 'Pair Obvious Cyberlegs': 40, 'Pair Synthetic Cyberlegs': 20,
      'Obvious Cybertorso': 7, 'Synthetic Cybertorso': 3, 'Obvious Cyberskull': 2, 'Synthetic Cyberskull': 1,
      'Obvious Cyber Hand': 2, 'Synthetic Cyber Hand': 1, 'Obvious Cyber Foot': 2, 'Synthetic Cyber Foot': 1,
      'Obvious Cyber Forearm': 4, 'Synthetic Cyber Forearm': 2, 'Obvious Cyber Foreleg': 8, 'Synthetic Cyber Foreleg': 4,
      'Kid Stealth Leg': 10, 'Pair Kid Stealth Legs': 20,
    }).map(([k, v]) => [k, () => v])), empty: null },

  { name: 'rated built-ins use their rating for ECU · M&M p.36',
    run: i => (/hydraulic jack|strength|ablative|armor|integrity/i.test(expandCyberwareName(i.name)) ? CyberCapacity.ecuOf({ ...i, system: { ...i.system, ecu: null } }) : null),
    expect: {
      'Hydraulic Jack': l => 4 + 0.5 * l, 'Hydraulic Jack (Cyberlimb)': l => 4 + 0.5 * l,
      'Armor: Ablative (Cyberlimb)': l => l, 'Armor: Ballistic (Cyberlimb)': l => 0.5 * l, 'Armor: Impact (Cyberlimb)': l => 0.5 * l,
      'Integrity enhancement': () => 1,
      'Strength Enhancement': l => Math.max(0, l - 3),
      ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(n => [`Strength Enhancement [${n}] (Pair)`, () => Math.max(0, n - 3)])),
      ...Object.fromEntries([4, 5, 6].map(n => [`Strength Enhancement [${n}]  w/Torso`, () => Math.max(0, n - 3)])),
    }, empty: null },

  { name: 'cyberarm gyromount · M&M p.35',
    run: i => Gyro.isCyberarm(i),
    expect: table(['Cyberarm Gyromount (Cyberlimb)']), empty: false },

  { name: 'matched and off-hand implant blades · SR3 p.121-122',
    run: i => { const w = CyberWeapons.weaponData(i); if (!w) return ''; return `${Hands.isImplantBlade(w)}/${TwoWeapon.isSecondaryListed(w)}/${TwoWeapon.offHandSkillName(w, 'x')}`; },
    onlyWeapons: true,
    blades: ['Hand Blade,(CYB)', 'Hand Blade,retract(CYB)', 'Hand Razors(CYB)', 'Hand Razor, Retractable(CYB)', '+Improved Razors(CYB)',
      'Spur(CYB)', 'Spur, Retractable(CYB)', 'Hand Blade,(CYB) (Cyberlimb)', 'Hand Blade,retract(CYB) (Cyberlimb)',
      'Hand Razors(CYB) (Cyberlimb)', 'Hand Razor, Retractable(CYB) (Cyberlimb)', 'Improved Razors(CYB) (Cyberlimb)',
      'Spur (Cyberlimb)', 'Spur, Retractable (Cyberlimb)'] },

  { name: 'a datajack owner plugs in, not trodes · Matrix p.18',
    run: i => OrthodoxAsist.flags({}, ['Trodes', i.name]).trodes === false,
    expect: table(['Datajack', 'Induction Datajack', 'Eye, Datajack', 'ASIST (Datajack Modification)']), empty: false },
];

/** Registry patterns that catch no shipped document, and why they stay. */
const DEAD_PATTERNS = {
  [String(/^\s*dermal\s+armou?r\b/i)]: 'a GM\'s or an old populate macro\'s "Dermal Armor"; no pack ships one',
};
/** SRCG_BONUSES entries no pack ships: the generator's gear from books this system does not carry (the map is generated). */
const NOT_SHIPPED = /^(Ares React System|BIODYNE|Body Enhance|Body Plating Total|Cyber Endo Skeletal|DS Coloration|Encephalon \[[34]\]|Grafted Muscle|Grd\. Subdermal Armor|Hydraulic Ram|Kerenzikov|Muscle & Bone Lacing Adv|Pair.*Sem\.natCov|Physio\.Tailor|Raineer Reflex|Speedware)/;
/** ECU rows (M&M p.36-37) no shipped implant matches: devices the book lists that the packs hold elsewhere or not at all. */
const DEAD_ECU = [/custom\s*cyberdeck/i, /independent\s*cybereyes?.*pair|pair.*independent/i, /independent\s*cybereye/i,
  /laser\s*sight/i, /silencer/i, /sound\s*suppress/i, /cyberhand\s*safety|hand\s*safety/i, /upper\s*arm/i, /upper\s*leg|thigh/i].map(String);

export async function run(t) {
  t.ok('the packs were read', IMPLANTS.length > 400);

  /* ── The table ───────────────────────────────────────────────────────────────────────────── */
  const shipped = new Set(IMPLANTS.map(d => d.name));
  for (const l of LOOKUPS) {
    const keys = l.blades ?? Object.keys(l.expect);
    t.eq(`${l.name} — every expected document ships`, keys.filter(k => !shipped.has(k)), []);
    const wrong = [];
    for (const v of VARIANTS) {
      let want;
      if (l.blades) {
        if (!CyberWeapons.weaponData(v.item)) continue;
        want = l.blades.includes(v.doc) ? 'true/true/Off-Hand Cyber-Implant Combat' : 'false/false/Off-Hand x';
      } else {
        const fn = Object.hasOwn(l.expect, v.doc) ? l.expect[v.doc] : null;
        want = fn ? fn(v.level) : l.empty;
        // A datajack in a non-headware category is internal.
        if (v.doc === 'Datajack' && l.name.startsWith('what a search') && v.item.system.cyberwareCategory !== 'Headware') want = '';
      }
      const got = l.run(v.item);
      if (got !== want) wrong.push(`${v.item.name} (${v.shape}, ${v.level}) → ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
    }
    t.eq(l.name, [...new Set(wrong)].slice(0, 8), []);
  }

  /* The two patterns inside exported functions, read from the source so a source mutant reaches them. */
  const pattern = before => {
    const src = readSource('scripts/SR3ECombatModifiers.js');
    const m = src.slice(src.indexOf(before) + before.length).match(/^\/(.+?)\/i?[;)]/);
    return m ? new RegExp(m[1], 'i') : null;
  };
  t.is('source: replacement ears replace no eyes', pattern('const REPLACED_EYES = ')?.test('Ears Cyber Replacement'), false);
  t.is('source: a smartlink safety is not a smartlink', pattern('const hasSmartlink = hasItem(')?.test('personal smartlink safety'), false);

  /* ── No pattern is dead ──────────────────────────────────────────────────────────────────── */
  const names = IMPLANTS.flatMap(d => [d.name, d.system.srcgName].filter(Boolean));
  const registries = [...SR3E.dermalArmorImplants, ...SR3E.quicknessNotForReaction, ...SR3E.reactionExclusive,
    ...SR3E.reactionNotForRigOrDeck, ...SR3E.triggeredAugmentations.map(x => x.match),
    ...SR3E.augmentationEffects.map(x => x.match), ...SR3E.augmentationSkillDice.map(x => x.match)];
  t.eq('every config.js implant pattern matches a shipped implant',
    registries.filter(re => !names.some(n => re.test(n)) && !DEAD_PATTERNS[String(re)]).map(String), []);
  const plain = IMPLANTS.map(d => d.name);
  t.eq('every ECU row matches a shipped implant or is listed',
    [...LIMB_ECU, ...ECU_TABLE].map(r => r[0]).filter(re => !plain.some(n => re.test(n)) && !DEAD_ECU.includes(String(re))).map(String), []);
  t.eq('…and no listed row has come alive',
    [...LIMB_ECU, ...ECU_TABLE].map(r => r[0]).filter(re => DEAD_ECU.includes(String(re)) && plain.some(n => re.test(n))).map(String), []);

  /* ── Weapons read off the implant ────────────────────────────────────────────────────────── */
  // No damage code to attack with: they hold or carry, they do not strike.
  const NO_CODE = /venom sac|clip port|cybersquirt|dartgun|oral dart|^cygun|cybergun/i;
  const unarmed = VARIANTS.filter(v => v.doc.match(/\(CYB\)/) || v.item.system.cyberwareCategory === 'Cyberweapons')
    .filter(v => !CyberWeapons.isCyberweapon(v.item)).map(v => `${v.item.name} (${v.shape})`);
  t.eq('every implanted weapon is one, in every shape', [...new Set(unarmed)], []);
  const noEntry = IMPLANTS.filter(d => CyberWeapons.isCyberweapon(d) && !CyberWeapons.weaponData(d) && !NO_CODE.test(d.name)).map(d => d.name);
  t.eq('…and every one with a damage code gets a weapon entry', noEntry, []);

  /* ── Neurological tag ────────────────────────────────────────────────────────────────────── */
  const neuro = VARIANTS.filter(v => NeuroImplants.classify(v.item) !== (IMPLANTS.find(d => d.name === v.doc && d.type === v.item.type
    && d.system.cyberwareCategory === v.item.system.cyberwareCategory).system.neurological === true))
    .map(v => `${v.item.name} (${v.shape})`);
  t.eq('the neurological classifier agrees with every shipped flag, in every shape', [...new Set(neuro)].slice(0, 8), []);

  /* ── Healing equipment · SR3 pp.304-305 (gear and medical, matched by name) ─────────────── */
  for (const [kind, re] of Object.entries(SR3EHealing.EQUIPMENT)) {
    const found = DOCS.filter(d => ['gear', 'medical'].includes(d.type) && re.test(d.name));
    t.ok(`healing: a shipped ${kind} is found`, found.length > 0);
    for (const d of found) {
      for (const level of Object.keys(ModRatings.levelsOf(d) ?? {}).map(Number)) {
        const item = { id: 'e', type: d.type, name: ModRatings.syncName(d.name, level, d.type), system: { rating: level }, flags: {} };
        const got = SR3EHealing.findEquipment([{ id: 'a', items: [item] }], kind)?.rating;
        if (got !== level) t.is(`healing: ${item.name} reads its rating`, got, level);
      }
    }
  }

  /* ── Legality by name (a copy with no usable compendium source) · SR3 p.273 ──────────────── */
  const bio = VARIANTS.filter(v => v.item.type === 'bioware' && IMPLANTS.find(d => d.name === v.doc && d.type === 'bioware').system.legality);
  const lost = bio.filter(v => Legality.fillDelta({ ...v.item, system: { ...v.item.system, legality: '' } })?.['system.legality']
    !== IMPLANTS.find(d => d.name === v.doc && d.type === 'bioware').system.legality).map(v => `${v.item.name} (${v.shape})`);
  t.eq('every bioware copy finds its Legality Code, whatever its name\'s shape', [...new Set(lost)].slice(0, 8), []);
  const bioNames = new Set(IMPLANTS.filter(d => d.type === 'bioware').map(d => d.name));
  t.eq('every bioware key of the legality name table ships',
    Object.keys(LEGALITY_BY_NAME).filter(k => k.startsWith('bioware|') && !bioNames.has(k.slice(8))), []);

  /* ── Migration tables keyed by name ──────────────────────────────────────────────────────── */
  const rows = [...(BookCorrections092.ROWS ?? [])].filter(r => r.type === 'cyberware' || r.type === 'bioware');
  t.ok('the 0.9.2 corrections have implant rows', rows.length > 5);
  t.eq('every implant row names a shipped implant', rows.filter(r => !shipped.has(r.name)).map(r => r.name), []);

  /* SRCG_BONUSES: read only by the 0.4.5.x migrations, which run before any plain name exists — so the shapes are the old
   * ones. `_patchItemsByName` reads `srcgName`, else the name, through `expandCyberwareName`. */
  const found = new Set();
  const differs = [];
  for (const v of UPSTREAM) {
    const key = expandCyberwareName(v.item.name);
    const hit = SRCG_BONUSES[key];
    if (!hit || hit.type !== v.item.type) continue;
    found.add(key);
    for (const f of BONUS) if ((hit[f] ?? 0) !== (v.item.system[f] ?? 0)) differs.push(`${key} ${f}: map ${hit[f] ?? 0}, pack ${v.item.system[f] ?? 0}`);
  }
  const implantKeys = Object.entries(SRCG_BONUSES).filter(([, b]) => b.type !== 'adeptpower').map(([k]) => k);
  t.eq('every SRCG_BONUSES implant key matches a shipped implant at its level, or is listed',
    implantKeys.filter(k => !found.has(k) && !NOT_SHIPPED.test(k)), []);
  t.eq('…and no listed one has started shipping', [...found].filter(k => NOT_SHIPPED.test(k)), []);
  t.eq('…and agrees with what that document carries at that level', [...new Set(differs)].slice(0, 8), []);

  /* ── Every rating table row for an implant has a document ────────────────────────────────── */
  const reached = new Set(IMPLANTS.map(d => ModRatings.levelsOf(d)).filter(Boolean));
  t.eq('every implant row of the rating table is reached by its document\'s name',
    Object.keys(MOD_RATING_TABLE).filter(k => /^(cyberware|bioware|cyberlimb)\|/.test(k) && !reached.has(MOD_RATING_TABLE[k])), []);

  /* ── The sr3 melee pack's own entry for improved razors (not an implant document) · SR3 p.121 ──── */
  const razors = DOCS.find(d => d.type === 'melee' && /^Razors\(CYB\)/.test(d.name));
  t.ok('…the pack ships it', !!razors);
  t.eq('"Razors(CYB)  1" is an implant blade for both rules',
    [Hands.isImplantBlade(razors), TwoWeapon.isSecondaryListed(razors), TwoWeapon.offHandSkillName(razors, 'x')],
    [true, true, 'Off-Hand Cyber-Implant Combat']);

  /* ── A world already past 0.9.0 gets the codes it missed ──────────────────────────────────── */
  const fix = Migrations._migrations.find(m => /Legality Code .* owned bioware/i.test(m.label))?.fixItem;
  t.ok('the 0.10.0 fill exists', !!fix);
  const lostCopy = { type: 'bioware', name: 'Muscle Augmentation [3]', system: { rating: 3, legality: '' } };
  t.is('…fills a blank code', fix?.(lostCopy)?.['system.legality'], LEGALITY_BY_NAME['bioware|Muscle Augmentation']);
  t.is('…keeps a typed one', fix?.({ ...lostCopy, system: { legality: 'mine' } }) ?? null, null);
  t.ok('itemRating reads a plain pack implant at every level', VARIANTS.filter(v => v.shape === 'plain' && ModRatings.levelsOf(v.item))
    .every(v => itemRating(v.item) === v.level));
}
