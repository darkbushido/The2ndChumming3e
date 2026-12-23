/**
 * Little Black Book contacts' compound gear stubs · TODO 326. `scripts/data/johnson-stubs.mjs` (shared by
 * `tools/split-johnson-stubs.mjs` and the 0.10.0 migration), and the shipped pack and generator it corrects.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { JohnsonStubs as J, STUB_FIXES, REPLACEMENTS } from '../scripts/data/johnson-stubs.mjs';
import { CONTACTS_PACK } from '../scripts/data/johnson-gear-fixes.mjs';
import { Initiation } from '../scripts/data/initiation.mjs';
import { NOTES } from '../scripts/data/metamagic.mjs';
import { splitEntries } from '../tools/split-johnson-stubs.mjs';
import { readSourceDir } from '../tools/lib/pack-source.mjs';
import { fileURLToPath } from 'node:url';
import { readSource } from './helpers/source.mjs';

export const name = 'johnson-stubs';
const src = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const dir = p => readSourceDir(fileURLToPath(new URL(`../packs-src/${p}/`, import.meta.url)));

/** A shipped contact from packs-src: `{ doc, items }`. */
function contacts() {
  const out = new Map();
  const d = new URL(`../packs-src/${CONTACTS_PACK}/`, import.meta.url);
  for (const f of readdirSync(d)) {
    if (f.startsWith('_')) continue;
    const { doc, embedded } = JSON.parse(readFileSync(new URL(f, d), 'utf8'));
    out.set(doc.name, { doc, items: Object.values(embedded ?? {}) });
  }
  return out;
}

const gear = (id, name, system = {}, over = {}) => ({ _id: id, name, type: 'gear',
  img: 'systems/The2ndChumming3e/styles/icons/gear-case.svg', effects: [], flags: {},
  system: { quantity: 1, cost: 0, weight: 0, description: '', rating: null, ...system }, ...over });
const ears = (system = {}, over = {}) => ({ _id: 'e', name: 'Ears Cyber Replacement', type: 'cyberware',
  img: 'systems/The2ndChumming3e/styles/textures/cyberware-default.webp', effects: [], flags: {},
  system: { essenceCost: 0.3, cost: 4000, capacity: 0.5, availability: '2/24 hours', bookPage: 'sr3.299', grade: 'Standard',
    rating: null, stress: 0, mods: '', installed: [], modifiers: [], bonusImpact: null, bonusStr: 0,
    description: 'Holds .5 Essence of ear mods free of Essence cost', ...system }, ...over });
const helmeted = (system = {}, over = {}) => ({ _id: 'h', type: 'armor', name: 'Light Security Armor [helmeted 7/6, unhelmeted 6/4]',
  img: 'systems/The2ndChumming3e/styles/icons/armor-helmet.svg', effects: [], flags: {},
  system: { ballistic: 6, impact: 4, cost: 7500, weight: 0, concealability: '-', availability: '12/10days', streetIndex: '2',
    bookPage: 'sr3.284', notes: '', ...system }, ...over });
const suit76 = (system = {}, over = {}) => ({ _id: 's', type: 'armor', name: 'Light Security Armor',
  img: 'systems/The2ndChumming3e/styles/icons/armor-plate.svg', effects: [], flags: {},
  system: { ballistic: 7, impact: 6, cost: 0, weight: 0, concealability: '', availability: '', streetIndex: '', bookPage: '', notes: '', ...system },
  ...over });

export async function run(t) {
  const macro = () => src('scripts/macros/populate-mr-johnsons-contacts.js');
  const fix = n => STUB_FIXES.find(c => c.contact === n);
  const world = (n, items, system = {}, over = {}) => ({ name: n, type: 'character', items, system,
    _stats: { compendiumSource: `Compendium.The2ndChumming3e.${CONTACTS_PACK}.Actor.${fix(n).id}` }, ...over });

  /* ── The shipped pack ─────────────────────────────────────────────────────────────────── */
  const pack = contacts();
  for (const f of STUB_FIXES) {
    const c = pack.get(f.contact);
    t.eq(`${f.contact}: table id and page match the pack`, [c?.doc._id, c?.doc.system.notes.includes(`, ${f.page.replace('LBB ', '')}.`)], [f.id, true]);
    t.is(`${f.contact}: a re-run changes nothing`, J.plan(world(f.contact, c.items, c.doc.system)), null);
    if (f.metamagic) {
      t.eq(`${f.contact}: Initiate Grade`, c.doc.system.initiateGrade, f.metamagic.grade);
      t.eq(`${f.contact}: techniques`, c.doc.system.metamagic.map(m => m.key), f.metamagic.techniques.map(x => x.key));
      t.ok(`${f.contact}: every technique is one the sheet names`, c.doc.system.metamagic.every(m => Initiation.technique(m.key) && NOTES[m.key]));
      t.ok(`${f.contact}: no metamagic "gear" left`, !c.items.some(i => /Metamagic/.test(i.name)));
    }
    if (f.note) {
      const it = c.items.find(i => i.name === f.note.name);
      t.ok(`${f.contact}: the category stays gear with a GM note`, it?.type === 'gear' && it.system.description.includes('GM note'));
    }
  }
  t.eq('centering records its skill', pack.get('Hermetic Academic').doc.system.metamagic[0].area, 'special:Incantations');
  t.eq('Psychometry cites SotA2063 p.49', [Initiation.technique('psychometry').book, Initiation.technique('psychometry').page], ['SotA2063', 49]);
  t.ok('…and is not offered to learn', !Initiation.available([], 'magician').some(x => x.key === 'psychometry'));
  const sheet = readSource('scripts/SR3EInitiation.js');
  t.ok('the sheet names the technique’s own book', /\?\.book \?\? 'MitS'\} p\./.test(sheet) && /NOTES\[k\]\.book \?\? 'MitS'/.test(sheet));

  const guard = pack.get('Corporate Security Guard').items.filter(i => i.type === 'armor');
  t.eq('Guard: the suit and its helmet, 6/4 and 1/2 (SR3 p.284)',
    guard.map(i => [i.name, i.system.ballistic, i.system.impact]).sort(),
    [['Light Security Armor', 6, 4], ['Security Helmet', 1, 2]]);
  const pirate = pack.get('Trid Pirate').items;
  t.eq('Trid Pirate: the CMT Avatar is a deck', pirate.find(i => i.name === 'CMT Avatar (with vidlink display)')?.type, 'cyberdeck');
  t.ok('…and the electronics shop is its own item', pirate.some(i => i.name === 'Electronic Shop' && i.type === 'gear'));
  t.ok('Goggles were already one pack item', pack.get('Corporate Security Guard').items.some(i =>
    i.name === 'Goggles (low-light, thermographic)' && i._stats?.compendiumSource?.includes('sr3e-sr3-gear')));
  for (const [n, { pack: p, id }] of Object.entries(REPLACEMENTS)) {
    t.ok(`${n}: the pack entry exists`, !!dir(p).get(`!items!${id}`));
  }
  t.eq('the tool is idempotent on packs-src', splitEntries(dir(CONTACTS_PACK), () => null), 0);

  /* ── The plan on an old world copy ────────────────────────────────────────────────────── */
  const MM = 'Metamagic [Initiate Grade 3]: Divining, Masking, Shielding';
  const antiq = (item = gear('m', MM), system = { initiateGrade: 0, metamagic: [] }, over) =>
    world('Antiquities and Oddities Dealer', [item], system, over);
  const p = J.plan(antiq());
  t.eq('metamagic: the stub goes and the grade is recorded', [p.deletes, p.actorUpdate['system.initiateGrade']], [['m'], 3]);
  t.eq('…as the sheet stores it', p.actorUpdate['system.metamagic'][0], { key: 'divining', grade: 0, via: '', area: '' });
  t.is('a GM’s Initiate Grade is kept, stub and all', J.plan(antiq(undefined, { initiateGrade: 1, metamagic: [] })), null);
  t.is('a GM’s techniques are kept', J.plan(antiq(undefined, { initiateGrade: 0, metamagic: [{ key: 'centering' }] })), null);
  const done = J.plan(antiq(undefined, { initiateGrade: 3, metamagic: [{ key: 'shielding' }, { key: 'divining' }, { key: 'masking' }] }));
  t.eq('already recorded (a half-run): only the stub goes', [done?.actorUpdate, done?.deletes], [null, ['m']]);
  for (const [why, item] of [
    ['a price', gear('m', MM, { cost: 5 })],
    ['a description', gear('m', MM, { description: '<p>Bought from Kel.</p>' })],
    ['a quantity', gear('m', MM, { quantity: 2 })],
    ['a Rating', gear('m', MM, { rating: 2 })],
    ['a picture', gear('m', MM, {}, { img: 'worlds/x/me.png' })],
    ['a stored flag', gear('m', MM, {}, { flags: { The2ndChumming3e: { stored: true } } })],
    ['a new name', gear('m', `${MM}!`)],
    ['a new type', gear('m', MM, {}, { type: 'medical' })],
  ]) t.is(`an edited stub is left alone: ${why}`, J.plan(antiq(item)), null);
  t.ok('an empty paragraph is no edit', !!J.plan(antiq(gear('m', MM, { description: '<p></p>' }))));

  const split = J.plan(world('Corporate Security Guard', [helmeted(), suit76()]));
  t.eq('both old suits go and two pieces come', [split.deletes.sort(), split.adds], [['h', 's'], ['Light Security Armor', 'Security Helmet']]);
  t.ok('the system’s own generated note is no edit', !!J.plan(world('Corporate Security Guard',
    [helmeted({ notes: '<div class="sr3e-gear-note"><p>x</p></div>' }), suit76()])));
  for (const [why, items, system] of [
    ['one suit worn', [helmeted({}, { flags: { The2ndChumming3e: { worn: true } } }), suit76()]],
    ['the other equipped by the old field', [helmeted(), suit76()], { equippedArmor: 's' }],
    ['a changed rating', [helmeted(), suit76({ ballistic: 8 })]],
    ['a changed note', [helmeted({ notes: 'Dented.' }), suit76()]],
    ['one suit deleted', [helmeted()]],
  ]) t.is(`armour is all or nothing: ${why}`, J.plan(world('Corporate Security Guard', items, system)), null);
  t.eq('a helmet already there is not doubled',
    J.plan(world('Corporate Security Guard', [helmeted(), suit76(), { _id: 'x', type: 'armor', name: 'Security Helmet' }])).adds,
    ['Light Security Armor']);

  const cult = 'Cult Regalia (clothes, badges of membership, etc.)';
  const note = J.plan(world('Cult Member', [gear('c', cult)]));
  t.eq('a category gets its note, nothing else', [note.deletes, note.adds, note.updates[0]._id], [[], [], 'c']);
  t.ok('…citing the book page', note.updates[0]['system.description'].includes('Little Black Book p.46'));
  t.is('a GM’s own note is kept', J.plan(world('Cult Member', [gear('c', cult, { description: 'Red robes.' })])), null);

  t.is('gated: copied from elsewhere', J.plan(antiq(undefined, undefined, { _stats: { compendiumSource: 'Compendium.x.y.Actor.z' } })), null);
  t.is('gated: a PC of that name', J.plan(antiq(undefined, undefined, { _stats: {} })), null);
  t.ok('a sourceless NPC of that name', !!J.plan(antiq(undefined, undefined, { _stats: {}, type: 'npc' })));
  t.is('a skill of that name is not gear', J.plan(antiq({ _id: 'm', type: 'skill', name: MM })), null);

  /* ── Trid Pirate: cybereyes and the cyberarm, LBB p.42 ─────────────────────────────────── */
  const printed = ['Commlink [4]', 'Datajack', 'Eyes, Cyber Replacement', 'Eyes, Disp Link', 'Eyes, Image Link',
    'Eyes, Opticam', 'Memory (150 Mps)', 'Obvious Cyberarm', 'Telephone'];
  t.eq('pack: the printed cyberware', pirate.filter(i => i.type === 'cyberware').map(i => i.name).sort(), printed);
  t.eq('pack: Essence stays as recorded', [pack.get('Trid Pirate').doc.system.attributes.essence.lost,
    pack.get('Trid Pirate').doc.system.attributes.essence.value], [3, 3]);
  t.ok('pack: the arm says it carries electronics tools',
    /electronics tools/.test(pirate.find(i => i.name === 'Obvious Cyberarm').system.description));
  const recorded = { attributes: { essence: { base: 6, value: 3, lost: 3 } } };
  const trid = (items, system = recorded) => J.plan(world('Trid Pirate', items, system));
  const swap = trid([ears()]);
  t.eq('an earlier run already split the deck: the ears still swap', [swap?.deletes, swap?.adds, swap?.actorUpdate],
    [['e'], ['Eyes, Cyber Replacement', 'Obvious Cyberarm'], null]);
  t.ok('…with the generated ware note and no grade', !!trid([ears({ grade: '',
    description: 'Holds .5 Essence of ear mods free of Essence cost\n<div class="sr3e-ware-note"><p>x</p></div>' })]));
  t.eq('both splits together on an untouched copy', trid([ears(), gear('d', 'CMT Avatar (with vidlink display, electronics tools)')])?.adds,
    ['CMT Avatar (with vidlink display)', 'Electronic Shop', 'Eyes, Cyber Replacement', 'Obvious Cyberarm']);
  t.is('a re-run after the swap changes nothing',
    trid(['Eyes, Cyber Replacement', 'Obvious Cyberarm'].map((n, i) => ({ _id: `${i}`, name: n, type: 'cyberware' }))), null);
  t.is('no recorded Essence: the implants are left', trid([ears()], { attributes: { essence: { base: 6, value: 3 } } }), null);
  t.eq('a cyberarm the GM fitted is not doubled',
    trid([ears(), { _id: 'a', name: 'Synthetic Cyberarm', type: 'cyberware' }]).adds, ['Eyes, Cyber Replacement']);
  t.eq('…but a gyromount is no arm', trid([ears(), { _id: 'a', name: 'Cyberarm Gyromount (Cyberlimb)', type: 'cyberware' }]).adds.length, 2);
  for (const [why, item] of [
    ['a grade', ears({ grade: 'Alpha' })], ['Stress', ears({ stress: 1 })], ['a mod fitted', ears({ installed: [{}] })],
    ['a modifier', ears({ modifiers: [{}] })], ['a bonus', ears({ bonusStr: 1 })], ['a GM armour figure', ears({ bonusImpact: 0 })],
    ['another cost', ears({ essenceCost: 0.2 })], ['a GM description', ears({ description: 'Scarred.' })],
  ]) t.is(`edited cyberears are left alone: ${why}`, trid([item]), null);

  /* ── Magic Type, tradition and totem: only what the entry says, blank fields only ────────── */
  const magic = n => { const s = pack.get(n).doc.system; return [s.magicType ?? '', s.magicTradition ?? '', s.magicTotem ?? '']; };
  t.eq('Parasecurity Expert: aspected conjurer (p.39)', magic('Parasecurity Expert'), ['Conjurer', '', '']);
  t.eq('Triad Member: somatic adept (p.54)', magic('Triad Member'), ['Adept', 'Somatic', '']);
  t.eq('Paramed Shaman: a Bear shaman, type not said (p.66)', magic('Paramed Shaman'), ['', 'Shamanic', 'Bear']);
  t.eq('Hermetic Academic: hermetic, type not said (p.61)', magic('Hermetic Academic'), ['', 'Hermetic', '']);
  for (const n of ['Antiquities and Oddities Dealer', 'Artificer/Enchanter', 'Lorekeeper', 'Talislegger', 'Wiz Kid Ganger']) {
    t.eq(`${n}: the book says nothing, so blank`, magic(n), ['', '', '']);
  }
  const shaman = sys => J.plan(world('Paramed Shaman', [], sys))?.actorUpdate ?? null;
  t.eq('blank magic fields are filled', shaman({ magicType: '' }), { 'system.magicTradition': 'Shamanic', 'system.magicTotem': 'Bear' });
  t.eq('only the blank one', shaman({ magicTradition: 'Shamanic', magicType: 'Shamanist' }), { 'system.magicTotem': 'Bear' });
  t.is('a GM’s totem leaves them all', shaman({ magicTotem: 'Rat' }), null);
  t.is('a GM’s tradition leaves them all', shaman({ magicTradition: 'Hermetic' }), null);
  t.eq('magic and metamagic in one update', Object.keys(J.plan(world('Hermetic Academic',
    [gear('m', fix('Hermetic Academic').metamagic.stub)], {})).actorUpdate).sort(),
    ['system.initiateGrade', 'system.magicTradition', 'system.metamagic']);
  for (const f of STUB_FIXES.filter(x => x.magic)) {
    const i = macro().indexOf(`baseActor('${f.contact}'`);
    const head = macro().slice(i, macro().indexOf('items: [', i));
    t.ok(`generator: ${f.contact}'s magic fields`, Object.entries(f.magic).every(([k, v]) => head.includes(`${k}: '${v}'`)));
  }
  const pirateMacro = macro().slice(macro().indexOf("baseActor('Trid Pirate'"), macro().indexOf("baseActor('Club Owner'"));
  t.ok('generator: cybereyes and a cyberarm, no cyberear', pirateMacro.includes("cyberware('Cybereyes'")
    && pirateMacro.includes("cyberware('Obvious Cyberarm'") && !/Cyberear/i.test(pirateMacro));

  /* ── The hooks stay out of the correction ────────────────────────────────────────────────── */
  const entry = src('scripts/sr3e.js');
  for (const h of ['createItem', 'deleteItem']) {
    t.ok(`${h}: no Essence bookkeeping for sr3eDataFix`,
      new RegExp(`Hooks\\.on\\('${h}', [^\\n]*!options\\?\\.sr3eDataFix\\) _(ratchet|record)Essence`).test(entry));
  }
  const runner = src('scripts/SR3EMigrations.js');
  t.ok('the runner passes the options to delete and create', runner.includes("deleteEmbeddedDocuments('Item', p.deletes, p.options)")
    && runner.includes("createEmbeddedDocuments('Item', p.creates, p.options)"));

  /* ── The migration hook ───────────────────────────────────────────────────────────────── */
  const writes = [];
  const actor = { ...antiq(), update: async (d, o) => writes.push([d, o]) };
  const r = await J.migrate(actor, async () => ({ items: [] }));
  t.eq('migrate: writes the grade itself, then deletes the stub', [writes[0]?.[0]['system.initiateGrade'], r.deletes], [3, ['m']]);
  t.eq('migrate: marked a data fix', r.options, { sr3eDataFix: true });
  t.ok('…with a ledger reason', /TODO 326/.test(writes[0]?.[1]?.ledgerReason ?? ''));
  const g = world('Corporate Security Guard', [helmeted(), suit76()]);
  const full = await J.migrate(g, async () => ({ items: [
    { _id: 'a', name: 'Light Security Armor', type: 'armor' }, { _id: 'b', name: 'Security Helmet', type: 'armor' }] }));
  t.eq('migrate: copies the corrected pack items, ids dropped', full.creates,
    [{ name: 'Light Security Armor', type: 'armor' }, { name: 'Security Helmet', type: 'armor' }]);
  t.is('migrate: a replacement the pack lacks removes nothing',
    await J.migrate(g, async () => ({ items: [{ _id: 'a', name: 'Light Security Armor' }] })), null);
  t.is('migrate: no pack removes nothing', await J.migrate(g, async () => undefined), null);

  /* ── The generator and the migration list ─────────────────────────────────────────────── */
  for (const f of STUB_FIXES) {
    for (const gone of [f.metamagic?.stub, ...([f.split ?? []].flat().flatMap(x => x.remove).map(w => w.type === 'gear' ? w.name : null) ?? [])].filter(Boolean)) {
      t.ok(`generator: ${f.contact}'s stub is gone`, !macro().includes(`'${gone}'`));
    }
    if (f.metamagic) {
      const i = macro().indexOf(`baseActor('${f.contact}'`);
      const head = macro().slice(i, macro().indexOf('items: [', i));
      t.ok(`generator: ${f.contact} has the grade`, head.includes(`grade: ${f.metamagic.grade}, metamagic:`)
        && f.metamagic.techniques.every(x => head.includes(`['${x.key}'`)));
    }
    if (f.note) t.ok(`generator: ${f.contact}'s category is a GM note`, macro().includes(`gmNote('${f.note.name}'`) && macro().includes(f.note.text));
  }
  const mig = src('scripts/SR3EMigrations.js');
  t.ok('0.10.0 migration uses JohnsonStubs.migrate',
    /version: '0\.10\.0',\s*label: "[^"]*TODO 326\)",[\s\S]{0,1600}?fixActorItems: actor => JohnsonStubs\.migrate\(actor\)/.test(mig));
}
