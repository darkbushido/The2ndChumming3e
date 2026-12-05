/**
 * What each piece of general gear and armour does — at the table, and in this system · TODO NNN. Pure, no Foundry.
 *
 * The maintainer, 2026-11-24: descriptions on ALL gear, shipped in 0.9.2. Same pattern as the mod and spell descriptions
 * (`mod-descriptions.mjs`, `spell-descriptions.mjs`): one `<div class="sr3e-gear-note">` APPENDED to what is already there,
 * so a curator note or a GM's own text stays above it. Gear carries it in `system.description`; ARMOUR has no description
 * field, so its note goes in `system.notes`.
 *
 * The effect lines are paraphrases (never book wording). The book and printed page come from the item's own `bookPage`, so a
 * duplicate in another pack cites its own book; the effect rule is chosen by NAME (ordered regexes, first match wins), and
 * the numbers (Ballistic, Impact, hardened, Concealability) are built from the item's fields so the text never disagrees
 * with the sheet. Weapon accessories (`modFor: 'weapon'`) are left to `mod-descriptions.mjs`.
 *
 * ⚠ The effect lines are general: written from the rulebooks' rules, not item by item. Spot-check them in the TODO 121 pass.
 */
import { ModRatings } from './mod-ratings.mjs';

export const NOTE_CLASS = 'sr3e-gear-note';
const NOTE_RE = new RegExp(`<div class="${NOTE_CLASS}">[\\s\\S]*?</div>`);
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const BOOK = { sr3: 'SR3', cc: 'CC', mm: 'M&M', mits: 'MitS', mat: 'Matrix', fof: 'FoF', sota2: 'SotA2063', tss: 'TSS', twl: 'TWL' };
/** "sr3.295,fof.56" → "SR3 p.295; FoF p.56". */
export function citation(bookPage) {
  return String(bookPage ?? '').split(',').map(p => {
    const m = /^\s*([a-z0-9-]+)\.0*(\d+)/i.exec(p);
    return m ? `${BOOK[m[1].toLowerCase()] ?? m[1].toUpperCase()} p.${m[2]}` : '';
  }).filter(Boolean).join('; ');
}

/* ── What the system does — shared wording ─────────────────────────────────────────────────────────────────────── */
const G_NONE = 'Automated: price, weight, Availability and Legality are tracked, and carried weight counts toward the Encumbrance readout. By hand: everything it does at the table — the GM applies it.';
const G_CONC = 'Automated: its Concealability is read by the GM\'s 👁 Concealment window (the Perception TN to notice it), plus price, weight, Availability and Legality. By hand: everything it does at the table.';
const G_RATED = 'Automated: price, weight, Availability and Legality; the item\'s Rating is stored. By hand: the Rating\'s effect at the table (the opposed tests it feeds) — the GM applies it.';
const G_CHIP = 'Automated: a chip is gear — price, weight (carried), Availability and Legality; its Rating is stored. By hand: whether the chip is slotted, and what its skill or knowledge lets the character do — the GM applies it.';
const G_MEMORY = 'Automated: its size in Mp is stored as the item\'s Rating; price, weight and Legality are tracked. By hand: what is stored on it.';
const G_STICK = 'Automated: price, weight, Availability and Legality. Nuyen are tracked on the character sheet, not on the stick — a stick is a prop. By hand: the balance, the lock and any forged identity.';
const G_ARMOUR_OPT = 'Automated: installed on armour (🔧 list) it changes the armour\'s Concealability, weight, cost and Availability by its own figures, and a protection against fire, cold, electricity or chemicals is a note for the GM on the soak card. By hand: the protective effect itself.';

const e = (does, sys = G_NONE) => ({ does, sys });
const rated = does => e(does, G_RATED);

/* ── General gear: ordered by name; first match wins ──────────────────────────────────────────────────────────── */
export const GEAR_RULES = [
  [/credstick/i, e('A certified-credit stick that stores nuyen against a SIN: the higher the grade (standard, silver, gold, platinum, ebony) the larger the balance it is rated for and the harder it is to fake. A forged stick works until someone checks it.', G_STICK)],
  [/sin credstick checker/i, rated('Checks a stick or SIN: a Rating-against-Rating test tells whether it is genuine. A higher Rating catches better forgeries.')],
  [/skillsoft jukebox/i, e('A rack that holds several skillsofts at once; the number is its capacity in Mp. Each chip must be slotted before the wearer can use it.', G_CHIP)],
  [/virt instr/i, e('A virtual instructor program on a chip: it teaches a skill (its Rating) with its own Instruction rating, adding dice to the Learning Test (SR3 p.95, p.245). Size is the two ratings added together on the Program Size Table, multiplier 3 (p.223); price Mp x 100¥, Availability the ratings total/72 hrs (p.296). A chip for an illegal or restricted skill doubles the Street Index and is Availability 10 or more — set those by hand.', 'Automated: the Level picks the skill rating and brings its Mp, price and Availability (Instruction = the Level, at most 4 — TODO 310). By hand: the Street Index and Availability, and the Learning Test dice — the GM applies them.')],
  [/activesoft|datasoft|knowsoft|linguasoft/i, e('A skillsoft chip, read through a chipjack: a rating-N chip gives the wearer the skill at rating N (active, knowledge or language) while it is slotted. A general chip costs more than a specialised one.', G_CHIP)],
  [/autonav chip/i, e('A navigation chip for a datajack or vehicle interface; it gives the wearer or the vehicle map and bearing data.', G_CHIP)],
  [/btl|dreamdeck|simdeck|sim dec|simrig|sandman/i, e('Simsense gear. A BTL ("better than life") chip is a recording that drives a user into addiction; a simdeck plays or records simsense, and a rig records it.')],
  [/optical memory chip/i, e('Optical storage: its size in Mp is its Rating.', G_MEMORY)],
  [/computermemory|pocket secretary|pocket computer|table top pc|wrist computer|data display|heads-up display|data - head|computer printer|telecom|cell phone|wrist phone|pager|earplug/i, e('Everyday electronics and communication gear: it stores or shows data, or places calls on the public grid. Ratings for computers and memory are in Mp.')],
  [/(act|dir-x) rec|recording|music -|video |baseline|full-x/i, e('A simsense or entertainment recording, or its player. Quality (cheap, average, current hit, high-quality) is flavour and price; it has no game rule beyond Availability.')],
  [/maglock|passkey/i, rated('A magnetic lock: the type sets its Rating (I = 1 up to IV = 10, with biometric versions of III and IV). A Rating-N lock is opened by an electronics test against that Rating or by a passkey of at least that Rating; biometric versions also need a matching print.')],
  [/keypad sequencer/i, rated('Cracks keypad locks: a Rating-N sequencer works through a code of that strength, and a lock of higher Rating stands against it.')],
  [/jackstopper|skilltwitcher|squealer|panicbutton|containment manacles|restraints/i, e('Security and restraint gear: restraints and manacles bind a captive (breaking them is a Strength or Escape-type test the GM sets); a squealer, jackstopper or PANICBUTTON hook-up is an alarm or lock-out that signals or traps an intruder.', G_CONC)],
  [/chem sniffer|gas detection|cyberware scanner|magnetic anomaly|ultrasound detector|bug scanner|id scanner|dataline scanner|\bscanner\b|signal locator|tracking signal|voice identifier/i, rated('A detector or locator. The Rating is rolled against the thing it looks for (a chemical, a metal mass, a cyberware signature, a bug, a print): more successes give a clearer reading, and a better-hidden target needs a higher Rating.')],
  [/jammer|headjammer|white noise|eccm|\becm\b/i, rated('Electronic countermeasures: a jammer or white-noise unit fouls radio or audio nearby; ECCM is the counter that cuts through it. The two are opposed by Rating.')],
  [/laser microphone|shotgun microphone|subvocal|micro-recorder|micro-camcorder|cybercam|portacam|dataline tap|vidlink|data encryption|broadcast (de|en)cryption|comp\.soft\.(de|en)crypt|data codebreaker/i, rated('Surveillance and communications gear: microphones and recorders pick up and store sound or video; encryption sets the Rating of the code on a message, and decryption or a codebreaker is rolled against that Rating to read it.')],
  [/transceiver|signal amp|signal repeater|remote control deck|external simlink|tridlink|ultrasound emtr/i, rated('Radio, link or sensor gear. The Rating is its range, power or signal strength; it joins the user to a device or extends a signal, and is opposed by the Rating of any jamming.')],
  [/voice mask/i, rated('Alters the voice to mimic another. A Rating-N mask is rolled against the listener\'s Perception; the voice must also be right (a recording of the target helps).')],
  [/chemsuit/i, rated('A sealed suit rated against chemical and biological agents: its Rating is the dice added to resist, or the Power it reduces. It is sealed against gas for as long as its air lasts.')],
  [/grapple gun|grapple line|rappelling|rope|stealth line|survival kit|ration bars|pressure reg|binoculars|flashlight|goggles|wire cutters|spare clip|breathing regulator|dry suit|wet suit|fins|face mask|full face|enclosed helmet|scuba|dual tank|compensator|artificial gill|liquid breathing|parachute|jim suit|monowire|nav-dat|gps/i, e('Field and survival equipment, used in the ordinary way: climbing and falling, breathing under water or in bad air, vision in poor light, navigation or cutting. The printed entry gives any numbers (Strength rating, depth, duration, Power).')],
  [/facility|shop|kit|toolkit/i, e('Tools for a Build/Repair skill. A kit lets a character work on the job, a shop works faster with a smaller target-number penalty, and a facility is the full setup. Each step up cuts the penalty and the time.')],
  [/commercial explosive|plastic compound|timer|radio detonator/i, e('Explosives and their triggers: the Power of a charge is its rating, and its demolition effect depends on how it is placed. A timer or radio detonator sets it off on a delay or on command.', G_CONC)],
  [/hermetic library|shaman lodge|elemental conjuring|biofiber/i, e('Magical equipment: a library, lodge or conjuring materials give the Force or Rating of support for conjuring, sorcery or enchanting. The rating limits the spirit Force or spell it can help with.', G_RATED)],
];

/* ── Armour options (modFor 'armor') and armour bodies ─────────────────────────────────────────────────────────── */
export const OPTION_RULES = [
  [/gel pack/i, e('A gel-pack layer makes the armour hardened (it deflects an attack of low enough Power) and raises its Combat Pool dice, at the price of cost, weight, Concealability and a tougher Knockdown test.', 'Automated: the armour reads hardened; Concealability is halved, weight is +25%, cost is ×5 the armour\'s own price, and for the Combat Pool only its ratings count 50% higher. +2 to the wearer\'s Knockdown TN. By hand: the deflection itself — the soak card announces it, the GM applies it.')],
  [/chemical seal|chemseal/i, e('Seals the armour against contact chemicals and gas. A sealed suit is not breathable: the wearer needs an air supply.', G_ARMOUR_OPT)],
  [/fire resist/i, e('Reduces the Power of fire attacks on the wearer by its Rating.', G_ARMOUR_OPT)],
  [/insulation/i, e('Reduces the Power of cold damage by its Rating; it also bulks the armour up.', G_ARMOUR_OPT)],
  [/nonconductive/i, e('Reduces the Power of electrical attacks by its Rating.', G_ARMOUR_OPT)],
  [/thermal damp/i, e('Dampens the wearer\'s heat signature: raises the target number of thermographic sight against them by its Rating (a maximum of +8).', G_ARMOUR_OPT)],
  [/respirator/i, e('Filters inhaled air and keeps gas or smoke out of the wearer\'s lungs.', G_ARMOUR_OPT)],
  [/magnification/i, e('Built-in sights that reduce the range modifier the wearer suffers at distance, as a scope would.', G_ARMOUR_OPT)],
  [/heads.?up/i, e('A helmet display for data and imaging; it shows overlays and communications to the wearer.', G_ARMOUR_OPT)],
  [/smart goggles|thermo|low-light|ultrasound/i, e('Vision gear built into the armour (thermographic, low-light or ultrasound): the wearer sees in the dark or through smoke, as the matching goggles would.', G_ARMOUR_OPT)],
  [/signal locator|tracking signal|transceiver/i, e('A locator beacon or radio link built into the armour: other equipment can find the wearer, or the wearer can call out, within its Rating\'s range.', G_ARMOUR_OPT)],
  [/massaging|plastic restraint/i, e('A comfort or utility accessory built into clothing; no combat effect.', G_ARMOUR_OPT)],
];

const optionEntry = name => {
  for (const [re, en] of OPTION_RULES) if (re.test(name)) return en;
  return e('An armour option: fitted to armour, it adds its own effect.', G_ARMOUR_OPT);
};

/** What an armour piece is: a coarse family from its name and numbers. */
export function armourFamily(item) {
  const n = String(item?.name ?? '');
  const s = item?.system ?? {};
  if (s.modFor === 'armor') return 'option';
  if (/shield/i.test(n)) return 'shield';
  if (/helmet|hardhat/i.test(n)) return 'helmet';
  if (/guards/i.test(n)) return 'guard';
  if (/military armor|security armor|heavy armor|light armor|diving/i.test(n)) return 'armor';
  if ((s.ballistic ?? 0) + (s.impact ?? 0) <= 0) return 'clothing';
  return 'body';
}

const A_COMMON = 'Automated: the Ballistic and Impact ratings feed the soak card (Body + armour, TN = Power − armour) once the piece is marked worn. Several body pieces layer by the best-plus-half rule (SR3 p.285): the best piece counts in full, the next at half, a third adds nothing; helmets and shields add in full. Armour heavier than Quickness costs Combat Pool dice, and layering raises Quickness TNs. By hand: movement penalties and anything else the book describes.';

export function armourEntry(item) {
  const s = item?.system ?? {};
  const fam = armourFamily(item);
  if (fam === 'option') return optionEntry(item.name);
  const nums = `Ballistic ${s.ballistic ?? 0} / Impact ${s.impact ?? 0}`;
  const hard = s.hardened ? ' It is hardened: an attack whose Power (before any burst bonus) does not exceed its rating is deflected, and it counts at half against APDS and anti-vehicle rounds.' : '';
  const hardSys = s.hardened ? ' The soak card announces "Deflected (hardened)" — nothing is applied.' : '';
  const conc = s.concealability && s.concealability !== '-' ? ` Concealability ${s.concealability}.` : '';
  const text = {
    clothing: `Everyday clothing with no real protection (${nums}) — style or a status item. It can be worn under armour; armour mods on it are held to the low clothing limit.`,
    body: `Body armour: ${nums}.${conc} Ballistic counts against bullets and shrapnel, Impact against blows and falls.`,
    armor: `Heavy protective armour: ${nums}.${conc}${hard}`,
    helmet: `A helmet: ${nums}. It adds to body armour in full and does not count as layering.${hard}`,
    shield: `A shield carried in hand: ${nums}. It adds to worn armour in full while it is held, covering the front only.`,
    guard: `Guards for the limbs: ${nums}. They add to worn armour like a helmet, as an accessory.`,
  }[fam];
  return e(text, A_COMMON + hardSys);
}

/** The entry for an item (with the field it goes in), or null. Weapon accessories are `mod-descriptions.mjs`'s. */
export function entryOf(item) {
  if (item?.type === 'armor') return { ...armourEntry(item), field: 'notes' };
  if (item?.type !== 'gear' || item?.system?.modFor === 'weapon') return null;
  // The Matrix and MitS gear packs ship with their own text; a world item with no book page is a GM's own.
  if (!citation(item.system?.bookPage) || /^\s*(mat|mits)\./i.test(String(item.system?.bookPage))) return null;
  const name = ModRatings.baseName(item.name);
  if (item.system?.modFor === 'armor') return { ...optionEntry(name), field: 'description' };
  for (const [re, en] of GEAR_RULES) if (re.test(name)) return { ...en, field: 'description' };
  return { ...e('Equipment as printed in the entry; its use is ordinary and the GM adjudicates it.'), field: 'description', generic: true };
}

const noteFor = (entry, bookPage) => {
  const cite = citation(bookPage);
  return `<div class="${NOTE_CLASS}"><p><strong>At the table</strong>${cite ? ` (${esc(cite)})` : ''}: ${esc(entry.does)}</p>`
    + `<p><strong>In this system:</strong> ${esc(entry.sys)}</p></div>`;
};

export const GearDescriptions = {
  NOTE_CLASS, citation, entryOf, GEAR_RULES, OPTION_RULES,
  hasNote: t => NOTE_RE.test(String(t ?? '')),

  /** The text with this item's note appended (or the stale one replaced). Unchanged when there is no entry. */
  withNote(item, text) {
    const en = entryOf(item);
    const cur = String(text ?? (en?.field === 'notes' ? item?.system?.notes : item?.system?.description) ?? '');
    if (!en) return cur;
    const note = noteFor(en, item.system?.bookPage);
    return NOTE_RE.test(cur) ? cur.replace(NOTE_RE, note) : (cur ? `${cur}\n${note}` : note);
  },

  /** Migration delta: the field to append to, or null if no entry or a note is already there. Idempotent. */
  fillDelta(item) {
    const en = entryOf(item);
    if (!en) return null;
    const cur = String(item?.system?.[en.field] ?? '');
    if (NOTE_RE.test(cur) || (en.generic && cur.trim())) return null;
    return { [`system.${en.field}`]: GearDescriptions.withNote(item, cur) };
  },
};
