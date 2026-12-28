/**
 * Cyberware, bioware, drugs and medical gear say what they do at the table and in this system · TODO NNN (the maintainer,
 * 2026-11-24: descriptions on ALL gear, shipping in 0.9.2). Pure — no Foundry. Same pattern as `mod-descriptions.mjs`.
 *
 * One `<div class="sr3e-ware-note">` is APPENDED to the description: the existing text (usually a curator's stat line)
 * stays above it and is never rewritten. `WareDescriptions.withNote` adds it once; `fillDelta` is the 0.9.2 migration's
 * per-item delta (blank or un-noted owned copies only).
 *
 * Three parts, in order:
 *   1. At the table — my paraphrase of what the book says the item does (never its wording). Where the item has no entry of
 *      its own it gets its family's sentence (`FAMILY`), then its category's (`CATEGORY`) — always something true and general.
 *   2. The book and printed page — the item's own `bookPage` (`BookPage.format`), the curator's citation.
 *   3. In this system — GENERATED from the item's fields: Essence / Bio Index, grade, capacity, rating, the `Mods` the system
 *      parses (`parseMods`), triggered ware, Stress, and for a drug its addiction and its `DRUG_EFFECTS` entry.
 */
import { BookPage } from './book-page.mjs';
import { DrugRules } from './drug-rules.mjs';
import { parseMods } from '../SR3EMods.js';

export const NOTE_CLASS = 'sr3e-ware-note';
const NOTE_RE = new RegExp(`<div class="${NOTE_CLASS}">[\\s\\S]*?</div>`);
export const WARE_TYPES = ['cyberware', 'bioware', 'drug', 'medical'];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ── 1. At the table: the category sentence — the floor every item has ──────────────────────────────────────────────── */
const CATEGORY = {
  'cyberware|Bodyware':        'Implanted hardware in the torso or limbs that improves the body — armour, reflexes, filters, muscle or built-in tools. It costs Essence permanently (the grade scales that).',
  'cyberware|Cyberlimbs':      'A replacement limb or a part of one. It takes the place of the natural limb, costs Essence (less for a synthetic grade) and has its own Strength, Quickness and Body; more gear can be built into it up to its capacity.',
  'cyberware|Cyberlimb Mods':  'An add-on built into a cyberlimb. It uses the limb\'s capacity instead of costing Essence, and works only while it is installed in one.',
  'cyberware|Headware':        'Implants in the skull — data links, memory, locks and chip sockets. They cost Essence and are the usual way a body talks to a machine.',
  'cyberware|Communications':  'A built-in radio, phone or relay, so the character needs no handset. It costs Essence and works within the range of its band.',
  'cyberware|Earware':         'An implant that changes or protects hearing — filters, amplification, other frequencies, recording. It costs Essence.',
  'cyberware|Eyeware':         'An implant in or replacing the eye — vision modes, magnification, links, protection. It costs Essence; modes can be combined in one set of eyes up to its capacity.',
  'cyberware|Hands':           'An implant in the hand — a hidden tool or a more flexible grip. It costs Essence.',
  'cyberware|Cyberweapons':    'A weapon built into the body (or into a cyberlimb). It cannot be disarmed and is hard to spot, but costs Essence; its damage is the weapon\'s own code.',
  'cyberware|Rigger':          'The implants that let a rigger or a soldier link to a vehicle, drone or tactical network by direct neural contact. They cost Essence.',
  'cyberware|Matrixware':      'Implants for running the Matrix — a cyberdeck that lives in the skull, or the plugs and processors that feed it. They cost Essence.',
  'cyberware|Senseware':       'An implant that adds a new sense or an instrument — analysers, positioning, scent. It costs Essence.',
  'cyberware|Feet':            'An implant in the foot. It costs Essence.',
  'cyberware|Nanoware':        'Nanites working inside the body to repair, watch or maintain other implants. They cost Essence like any cyberware.',
  'bioware|Standard':          'Grown tissue or an engineered organ grafted into the body. It costs Bio Index rather than full Essence — cheaper on the soul but still counted — and is invisible to a scanner that looks for metal.',
  'bioware|Cultured':          'Bioware grown from the user\'s own cells, so the body does not reject it: better than standard bioware, and costlier, with a lower Bio Index.',
  'bioware|Cosmetic':          'Bioware that changes how the body looks or smells rather than how it performs. It carries a small Bio Index.',
  'bioware|Nanoware':          'Nanites that tend the body\'s own tissue.',
  'bioware|Genetech':          'Gene-therapy changes written into the body\'s own cells — a permanent adjustment to a trait, resistance or healing. It costs Bio Index.',
  'drug|Toxins':               'A poison. It is delivered by contact, injection or ingestion (its Vector); the Body Test against its Power and damage code decides how badly it hurts, after its Speed.',
  'drug|Chemicals':            'An industrial or military chemical used as a weapon — a dose is an attack rolled against Body.',
  'drug|Pharmaceutical Compounds': 'A drug, poison or gas out of a medical or military kit. Its Vector says how it reaches the body; its Speed how soon it acts.',
  'drug|Stimulants':           'A stimulant. It lifts attributes or initiative for a limited time, then the user crashes; most of them are addictive.',
  'drug|Magical Compounds':    'A substance made from magical ingredients. It mainly matters to Awakened users, and its effects are narrated by the GM.',
  'drug|Narcotics':            'A narcotic: it dulls pain and the user\'s reactions for hours.',
  'drug|Depressants':          'A depressant: it slows the body, and the user takes Stun damage on the way down.',
  'drug|Hallucinogens':        'A hallucinogen: it calms the user and slows the reflexes while it lasts.',
  'medical|Biotech':           'Medical equipment or a medical service. It is what a character with the Biotech skill uses to heal, treat or stabilise — or what a rescue contract sends.',
};

/* ── 1b. At the table: family sentences (first match wins; tested against `type|name`) ─────────────────────────────── */
const FAMILY = [
  [/^cyberware\|Skillwires\b/, 'Skillwires let the user run active skill software: skill chips plugged into a chipjack work up to the wires\' rating. The MP figure in the name is the memory it can use at that rating.'],
  [/^cyberware\|(Chipjack|Datajack|Data Lock|Memory)\b/, 'The brain\'s socket for chips and data: a datajack links to computers and decks by cable; a chipjack seats skill and knowsoft chips; memory stores data in the head (rated in megapulses); a data lock is the code that protects it.'],
  [/^cyberware\|(Simrig|SimLink Simrig|Limited Simsense)/, 'A simsense rig records or plays full sensory simsense, and lets its owner feel a recording or a rigged vehicle\'s view.'],
  [/^cyberware\|(Obvious|Synthetic|Pair|Kid)/, 'A whole replacement arm or leg (or part of one). "Obvious" ones are chrome and cheap; "synthetic" ones pass for flesh and cost more Essence-equivalent in nuyen. The limb has its own Strength, Quickness and Body and a capacity for built-in gear.'],
  [/^cyberware\|Fingertip Compartment|^cyberware\|Tooth Compartment|^cyberware\|Hook Hand|^cyberware\|Peg Leg/, 'A small hidden compartment or simple tool built into the body — a place to hide an item, or a crude prosthetic.'],
  [/^cyberware\|(Hand Blade|Hand Razor|Spur|\+Improved Razors)/, 'A weapon that extends from the hand or forearm, or sits fixed in place. It cannot be disarmed and is hard to spot until it is drawn.'],
  [/^cyberware\|Eyes, /, 'Cybereyes or a module in them. Each mode (low-light, thermographic, magnification, flare compensation) gives the user that vision; the visibility modifiers are the GM\'s call from what the eyes can see.'],
  [/^cyberware\|(Smartlink|Smartlink II|Smartlink Processor)/, 'An internal smartgun link: with a smartgun, −2 to Firearms target numbers (a Smartlink-2 does a little more). It works only with a compatible gun.'],
  [/^cyberware\|(CybDeck|--Cranial)/, 'A cyberdeck built into the skull — a cranial deck. It cannot be dropped or stolen, takes a datajack and an ASIST interface, and is rated in the usual Matrix stats.'],
  [/^cyberware\|(Boosted Reflexes|Wired Reflexes|Move-by-Wire|Quickness)/, 'Reflex or speed enhancement: extra Reaction and extra Initiative dice while active. It does not stack with other reflex systems.'],
  [/^cyberware\|(Dermal Plating|Armor|Bone Lace|Orthoskin)/, 'Armour or reinforcement worn inside the body. Its ballistic/impact rating stacks with worn armour in the normal layering, and bone lacing also adds to unarmed damage.'],
  [/^cyberware\|(Filter|Air|Nephritic|Toxin)/, 'A built-in filter that gives resistance against inhaled or ingested toxins and gases.'],
  [/^cyberware\|(Ear )/, 'An ear implant that changes or protects hearing — dampening loud noise, amplifying or shifting frequencies, or recording what is heard.'],
  [/^cyberware\|(Commlink|Radio|Phone)/, 'A radio or telephone link built into the head. It works within the range and bands it lists, without any handset.'],
  [/^cyberware\|(Remote Control|RC |Rigger|Vehicle Control|Protocol|Router|Tactical|BattleTac|Computer w\/)/, 'Part of the rigger\'s remote-control setup: it lets the user control a drone or vehicle, relay its commands, or fuse tactical data into the link.'],
  [/^cyberware\|(Nano|Nanite)/, 'Nanites that live in the body and repair or monitor other implants, or the host.'],
  [/^bioware\|Adrenal Pump/, 'A gland that floods the body with adrenaline on demand: for a few Combat Turns the user is faster, stronger and sharper, then crashes hard. Each level adds more.'],
  [/^bioware\|(Chemical Gland|Cat's|Cerebral|Mnemonic|Pain Editor|Damage Comp|Platelet|Orthoskin|Symbiote|Synthacardium|Tailored|Toxin|Trauma|Suprathyroid)/, 'Engineered tissue that adds a specific function — a gland, a booster, a filter, a damper or a tougher organ. See its book entry for the exact effect.'],
  [/^medical\|(DocWagon)/, 'A DocWagon contract: a rescue team will come, stabilise you and take you to a clinic. The higher tiers send the heavier teams (armed escort, an air rescue, better care), and each costs a yearly fee.'],
  [/^medical\|(Medkit|Basic Medkit)/, 'A first-aid kit. A medic with the Biotech skill uses it for first aid; without a kit the target number rises by 4. The supplies run out on a bad roll and are replaced with Medkit Supplies.'],
  [/^medical\|Stabilization Unit/, 'A portable unit that stabilises a dying patient (a Deadly wound) so he does not bleed out before reaching real care.'],
  [/^medical\|(Antidote|Stimulant|Tranq|Trauma) Patch/, 'A slap patch — a drug applied through the skin by pressing it on. Its effect is on its entry, and it acts the turn it is applied.'],
  [/^medical\|(Bio-Monitor)/, 'A worn sensor that reports the wearer\'s vitals — and, with a DocWagon contract, calls the team when they drop.'],
  [/^medical\|(.*(Clinic|Hospital))/, 'A stay at a medical facility (the service, not an item you carry): the better the facility, the better the Biotech dice and the faster it heals — and the more it costs.'],
];

/* ── 1c. At the table: explicit entries for drugs the book describes (type|name, base name before any "(...)") ─────────── */
const DRUGS = {
  'Arsenic': 'A slow poison that has to be swallowed: a heavy damage code, but it works over hours.',
  'Fugu 5': 'A neurotoxin from puffer-fish: injected or swallowed, it hits at once and hard.',
  'Narcoject': 'A knockout agent delivered by a dart or injection: an unprotected victim is dropped by Stun damage.',
  'Green Ring 3': 'A nerve agent used in military chemical weapons: a dose is rolled against Body for heavy damage.',
  'CS/Tear Gas': 'A riot gas: it blinds and chokes everyone in the cloud, adding to their target numbers while it lasts.',
  'Cyanide': 'A fast, lethal poison.',
  'ACTH': 'An adrenal-pump trigger: inhaled, it sets off an implanted adrenal pump on demand.',
  'Anabolic Steroids': 'A muscle-building course: Strength rises over weeks of use.',
  'Cram': 'A combat stimulant: a point of Reaction and extra Initiative dice for hours, then a long Stun crash.',
  'Jazz': 'A street stimulant: +2 Quickness and an extra Initiative die for a short time; the crash is a Stun wound and −1 Quickness.',
  'Kamikaze': 'A heavy combat drug: big Strength and pain resistance and an extra Initiative die for minutes, then a hard crash. Dangerous to cyberware.',
  'Long Haul': 'A drug to stay awake for days — and sleep like the dead afterwards.',
  'Nitro': 'A rage drug: Strength, Willpower and a huge resistance to pain for minutes; the crash is hard.',
  'Novacoke': 'A sophisticated cocaine: a point of Reaction and Charisma for hours, then a crash of the same length.',
  'Psyche': 'A thinking drug: +1 Intelligence for hours; helps Awakened users focus.',
  'Bliss': 'A narcotic that dulls pain and slows reactions for hours.',
  'Burn': 'A depressant: the user feels it as Stun damage.',
  'Zen': 'A calming hallucinogen: slower reactions, steadier will, for minutes.',
  'Deepweed': 'A magical herb that makes any Awakened user perceive astrally whether they want to or not.',
};

/* ── 1d. Explicit entries for medical gear and services ───────────────────────────────────────────────────────────── */
const MEDICAL = {
  'Basic Medkit': 'A first-aid kit rated 3 in Biotech terms: with it a medic treats a wound; without any kit the target number is +4. Supplies run out on a bad roll.',
  'Medkit Supplies': 'Refills for a medkit that has run out.',
  'Stabilization Unit': 'A portable unit that stabilises a dying patient so he does not bleed out before reaching real care.',
  'Stabilization Unit Deluxe': 'A better portable stabilisation unit.',
  'Trauma Patch': 'A slap patch that holds a dying character at the brink of death for a short time, giving time to reach a medic.',
  'Medkit': 'A medic\'s kit: with it a medic treats a wound; without any kit the target number is +4.',
  'Hospital': 'A hospital stay: full medical care with the best equipment.',
  'Medical Clinic': 'A clinic stay: care for ordinary wounds, a step below a hospital.',
  'Dikote TM (100 cm^2)': 'A diamond film laid on a hard surface: +2 to a Barrier Rating, +1 Ballistic and Impact on armour, +1 Power on a melee, throwing or projectile weapon and one Damage Level more on an edged one. Priced per 100 square centimetres, 1,000¥ at least.',
};

const baseName = n => String(n ?? '').replace(/\s*\(\s*\d+\s*dose[s]?\s*\)/i, '').replace(/\s+\d+$/, '').trim();

/* ── 3. In this system — generated from the item's fields ─────────────────────────────────────────────────────────── */
const ATTR = { bonusBod: 'Body', bonusQui: 'Quickness', bonusStr: 'Strength', bonusCha: 'Charisma', bonusInt: 'Intelligence',
  bonusWil: 'Willpower', bonusRea: 'Reaction', bonusMag: 'Magic', bonusInit: 'Initiative', bonusInitDice: 'Initiative dice' };
const EFFECT_KEY = { bod: 'Body', qui: 'Quickness', str: 'Strength', wil: 'Willpower', rea: 'Reaction', int: 'Intelligence', cha: 'Charisma',
  initDice: 'Initiative dice', painResistance: 'pain resistance', tn: 'target numbers' };
const sign = n => (n > 0 ? `+${n}` : `${n}`);

const modsLine = sys => {
  const { bonuses, flags, unmapped, unparsed } = parseMods(sys?.mods);
  const auto = Object.entries(bonuses).filter(([, v]) => v).map(([k, v]) => `${sign(v)} ${ATTR[k] ?? k}`);
  const out = [];
  if (auto.length) out.push(`it adds ${auto.join(', ')} to the character automatically while installed (the sheet\'s attribute totals show it)`);
  if (unmapped.length) out.push(`${unmapped.map(u => `${u.meaning} ${sign(u.value)}`).join(', ')} is kept on the item but has no field of its own — by hand`);
  if (flags.length) out.push(`flag ${flags.join(', ')} is recorded for the GM`);
  if (unparsed.length) out.push(`"${unparsed.join(', ')}" is not read by the system — by hand`);
  return out;
};

const wareSystem = (item, type) => {
  const s = item?.system ?? {};
  const parts = [];
  const cost = type === 'cyberware' ? s.essenceCost : s.bioIndex;
  if (cost != null && cost !== '') parts.push(`${type === 'cyberware' ? 'Essence' : 'Bio Index'} ${cost}${s.grade ? ` (${s.grade} grade)` : ''} counts against the character the moment it is installed — Essence loss is permanent (M&M p.147)`);
  if (Number(s.capacity)) parts.push(`capacity ${s.capacity}`);
  parts.push(...modsLine(s));
  if (game_triggered(item)) parts.push('it is a triggered augmentation: switch it on from the Cyber tab, and the system applies its bonuses and counts the duration down');
  parts.push(`Stress Points are tracked on the item (M&M pp.124-131); the GM rolls the Stress Test when a wound effect hits it`);
  return `Automated: ${parts.join('; ')}. By hand: anything of its effect that no field carries — the GM applies it.`;
};

/** Mirrors `SR3E.triggeredAugmentations` (`config.js`): Adrenal Pump and Pain Editor, Damage Compensators are passive. */
const game_triggered = item => /^(adrenal pump|pain editor)/i.test(String(item?.name ?? ''));

const drugSystem = item => {
  const s = item?.system ?? {};
  const parts = [];
  if (s.addiction) parts.push(`Addiction ${esc(s.addiction)}${s.tolerance ? `, Tolerance ${esc(s.tolerance)}` : ''}: the 💊 Dose button rolls the addiction and tolerance tests and keeps the record on the Gear tab`);
  else parts.push('the 💊 Dose button posts a dose card and keeps a record on the Gear tab');
  const eff = DrugRules.effectsFor(item?.name);
  if (eff?.effect) {
    const bits = Object.entries(eff.effect).map(([k, v]) => `${sign(v)} ${EFFECT_KEY[k] ?? k}`);
    parts.push(`it applies ${bits.join(', ')} to the character automatically while the dose lasts (${eff.page})`);
  }
  if (eff?.crash) parts.push('and the crash is offered on the dose card when it wears off');
  if (eff?.note) parts.push(`its other effects are noted on the dose card: ${eff.note}`);
  if (!eff?.effect && (s.damage || s.vector)) parts.push(`a dose is rolled as damage ${esc(s.damage || '—')} by ${esc(s.vector || 'its vector')}, the result offered as a button — never applied for you`);
  return `Automated: ${parts.join('; ')}. By hand: any effect the book states in words that no field carries.`;
};

const medicalSystem = item => {
  const n = String(item?.name ?? '');
  const heal = /medkit|stabili[sz]ation|trauma|antidote|stimulant|tranq/i.test(n);
  return `Automated: price, availability and Legality are tracked${heal ? '; the 🩹 Healing flow offers it where the book uses it (SR3 pp.125-129, 304-305) and rolls the medic\'s Biotech test against the First Aid Table — nothing applies until the buttons are clicked' : ''}. By hand: everything else it does at the table — the GM applies it.`;
};

/* ── The note ───────────────────────────────────────────────────────────────────────────────────────────────────────── */
const sensible = sys => String(sys?.cyberwareCategory ?? sys?.biowareCategory ?? sys?.category ?? '');

export const WareDescriptions = {
  NOTE_CLASS,
  CATEGORY, FAMILY, DRUGS, MEDICAL,

  /** True for an item type this module describes. */
  covers: item => WARE_TYPES.includes(item?.type),

  /** The "At the table" sentence: explicit entry, else its family's, else its category's. Null only for an unknown category. */
  effectOf(item) {
    const type = item?.type; const name = baseName(item?.name);
    if (type === 'drug' && DRUGS[name]) return DRUGS[name];
    if (type === 'medical' && MEDICAL[name]) return MEDICAL[name];
    const key = `${type}|${name}`;
    for (const [re, text] of FAMILY) if (re.test(key)) return text;
    return CATEGORY[`${type}|${sensible(item?.system)}`] ?? null;
  },

  /** The system text, from the item's own fields. */
  systemOf(item) {
    if (item?.type === 'drug') return drugSystem(item);
    if (item?.type === 'medical') return medicalSystem(item);
    return wareSystem(item, item?.type);
  },

  noteFor(item) {
    const does = WareDescriptions.effectOf(item);
    if (!does) return '';
    const page = BookPage.format(item?.system?.bookPage);
    return `<div class="${NOTE_CLASS}"><p><strong>What it does:</strong> ${esc(does)}${page ? ` <em>(${esc(page)})</em>` : ''}</p><p><strong>In this system:</strong> ${WareDescriptions.systemOf(item)}</p></div>`;
  },

  hasNote: text => NOTE_RE.test(String(text ?? '')),

  /**
   * The field the note lives in. `MedicalData` and `DrugData` have no `description`, only `notes`, the field their sheets
   * show. A note written to `description` is dropped by the data model, so the migration rewrote it on every run and nobody
   * saw it (medical: the migrations e2e spec, 2026-12-14; drugs: old-copies-refreshed, 2026-12-28). Ware keeps `description`.
   */
  fieldOf: item => (['medical', 'drug'].includes(item?.type) ? 'notes' : 'description'),

  /** The item's text in its note field. */
  textOf: item => item?.system?.[WareDescriptions.fieldOf(item)],

  /** The note field's text with the note appended once (an existing note is replaced in place); the old text is kept. */
  withNote(item, text = WareDescriptions.textOf(item)) {
    const note = WareDescriptions.noteFor(item);
    text = String(text ?? '');
    if (!note) return text;
    return WareDescriptions.hasNote(text) ? text.replace(NOTE_RE, note) : (text ? `${text}\n${note}` : note);
  },

  /** The 0.9.2 migration's delta for an owned copy, or null when it needs none (noted already, or not ours). */
  fillDelta(item) {
    if (!WareDescriptions.covers(item) || WareDescriptions.hasNote(WareDescriptions.textOf(item))) return null;
    const after = WareDescriptions.withNote(item);
    return after === String(WareDescriptions.textOf(item) ?? '') ? null : { [`system.${WareDescriptions.fieldOf(item)}`]: after };
  },
};
