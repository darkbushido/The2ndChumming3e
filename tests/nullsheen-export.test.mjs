/**
 * Export a character to Nullsheen JSON · TODO 303 — the inverse of the importer, proved by a round trip.
 *
 * The REAL importer macro is run against a real generator export (the troll, TODO 93) and against a fuller
 * one (`nullsheen-full-export.json`: spells, powers, bioware, melee, grenades, a bow, drugs, contacts, Edges and
 * Flaws), the result is handed to `NullsheenExport.build`, and the export is run through the importer AGAIN.
 * Import → export → import must come back unchanged; the fields that cannot are listed at the bottom.
 */
import { readFileSync } from 'node:fs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');
const { AmmoStock } = await import('../scripts/data/ammo-stock.mjs');
const { TYPES: VEHICLE_TYPE_ROWS } = await import('../scripts/data/vehicle-types.mjs');
const { NullsheenEdges } = await import('../scripts/data/nullsheen-edges.mjs');
const { NullsheenExport } = await import('../scripts/data/nullsheen-export.mjs');
const { NullsheenMagic, NullsheenVehicles, NullsheenLog } = await import('../scripts/data/nullsheen-map.mjs');
globalThis.game.sr3e = { ...(globalThis.game.sr3e ?? {}), SR3E, SR3EActor, AmmoStock, NullsheenEdges, NullsheenMagic, NullsheenVehicles, NullsheenLog };
globalThis.game.user = { isGM: true };

export const name = 'nullsheen-export';

async function runImport(exportJson) {
  const text = JSON.stringify(exportJson);
  globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
  let created = null; const embedded = []; const vehicles = [];
  globalThis.Actor = { create: async data => {
    if (data.type !== 'character') { vehicles.push(data); return { id: 'veh' }; }
    created = data;
    return { id: 'A1', name: data.name, items: [],
      createEmbeddedDocuments: async (_t, docs) => { embedded.push(...docs); return docs.map((d, i) => ({ ...d, id: `i${i}` })); },
      update: async () => {}, sheet: { render: () => {} } };
  } };
  globalThis.foundry.applications = { api: { DialogV2: { wait: async opts => {
    opts.buttons.find(b => b.action === 'import').callback(null, null, { element: { querySelector: () => ({ value: text }) } });
  } } } };
  const src = readFileSync(new URL('../scripts/macros/import-sr3-character.js', import.meta.url), 'utf8');
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  await new AsyncFunction(src)();
  return { created, embedded, vehicles };
}

/** What a created character would look like to the exporter: `{ name, system, items }`. */
const asActor = r => ({ name: r.created.name, system: r.created.system, items: r.embedded });

const sortItems = items => [...items].map(i => ({ name: i.name, type: i.type, system: i.system }))
  .sort((a, b) => (a.type + a.name).localeCompare(b.type + b.name));

/** The keys of every original row that the export no longer carries, as `array.Key`. */
function lostKeys(original, exported) {
  const lost = new Set();
  for (const arr of ['skills', 'gear', 'weapons', 'cyberware', 'bioware', 'spells', 'powers', 'contacts', 'edges', 'flaws']) {
    for (const row of original[arr] ?? []) {
      const key = row.Name ?? row.name;
      const match = (exported[arr] ?? []).find(r => (r.Name ?? r.name) === key)
        ?? (exported[arr] ?? []).find(r => (r.Name ?? r.name)?.replace(/ ×\d+$/, '') === key);
      for (const k of Object.keys(row)) if (!match || !(k in match)) lost.add(`${arr}.${k}`);
    }
  }
  return [...lost].sort();
}

export async function run(t) {
  const troll = JSON.parse(readFileSync(new URL('./fixtures/troll-export.json', import.meta.url), 'utf8'));
  const full  = JSON.parse(readFileSync(new URL('./fixtures/nullsheen-full-export.json', import.meta.url), 'utf8'));

  /* ── Round trip: import → export → import ─────────────────────────────────────────────────── */
  for (const [label, src] of [['troll', troll], ['Velvet (full)', full]]) {
    const first = await runImport(src);
    const { json, skipped } = NullsheenExport.build(asActor(first));
    const second = await runImport(JSON.parse(JSON.stringify(json)));
    t.eq(`${label}: the ledger comes back the same`, second.created.system.ledger, first.created.system.ledger);
    t.eq(`${label}: the character comes back the same`, second.created, first.created);
    t.eq(`${label}: every item comes back the same`, sortItems(second.embedded), sortItems(first.embedded));
    t.eq(`${label}: nothing is skipped`, skipped, []);
  }

  /* A specialized skill is lowered once, when the generator's file comes in, and never by a trip out of Foundry and back (SR3 p.57). */
  const { NullsheenChargen } = await import('../scripts/data/nullsheen-chargen.mjs');
  globalThis.game.sr3e.NullsheenChargen = NullsheenChargen;
  const sorcery = r => r.embedded.find(i => i.type === 'skill' && i.name === 'Sorcery')?.system.rating;
  const once = await runImport(full), twice = await runImport(JSON.parse(JSON.stringify(NullsheenExport.build(asActor(once)).json)));
  const points = full.skills.find(s => s.name === 'Sorcery').rating;
  t.eq('a specialized skill: 1 below the points bought, and the same after a round trip', [sorcery(once), sorcery(twice)], [points - 1, points - 1]);
  delete globalThis.game.sr3e.NullsheenChargen;

  /* ── The export against the generator's own file ───────────────────────────────────────────── */
  const tr = NullsheenExport.build(asActor(await runImport(troll))).json;
  t.eq('attributes are the ALLOCATION (Body 10 − 5 troll bonus = 5)', tr.attributes, { Body: 5, Quickness: 5, Strength: 4, Charisma: 2, Willpower: 2, Intelligence: 3, Essence: 6, Magic: 0 });
  t.is('the racial part is exported on its own: Body +5', tr.raceBonuses.Body, 5);
  t.is('…Charisma -2', tr.raceBonuses.Charisma, -2);
  t.is('the race reads Troll', tr.race, 'Troll');
  t.eq('skills keep name, rating, attribute and type',
    tr.skills.map(s => [s.name, s.rating, s.attribute, s.type]),
    troll.skills.map(s => [s.name, s.rating, s.attribute, s.type]));
  const cy = tr.cyberware[0];
  t.is('cyberware: graded Essence stays graded (0.88)', cy.EssCost, 0.88);
  t.is('…graded cost 2400', cy.Cost, 2400);
  t.is('…grade written as the generator does (alpha)', cy.Grade, 'alpha');
  t.eq('contacts', tr.contacts.map(c => [c.Name, c.Archtype, c.Level]), troll.contacts.map(c => [c.Name, c.Archtype, c.Level]));
  const clip = tr.gear.find(g => /Explosive/.test(g.Name));
  t.eq('a clip is exported as its reloads (2 clips), not its rounds', [clip.Amount, clip.Type, clip.Weight], [2, 'Ammunition', '1.5']);
  t.eq('a firearm is a Firearms row with its modes and accessories',
    (({ Type, Mode, Ammunition, Accessories }) => [Type, Mode, Ammunition, Accessories])(tr.gear.find(g => /Thunderer/.test(g.Name))),
    ['Firearms', 'SA/BF', '10(c)/10(c)', 'Troll Designed, Heavy Barrel(1RC), Shock Pads(1RC), Foregrip(1RC)']);

  /* ── Full file: each rule ───────────────────────────────────────────────────────────────── */
  const fr = await runImport(full);
  const fx = NullsheenExport.build(asActor(fr)).json;
  t.eq('elf allocation = base − racial (Q 5−1... Quickness 5, Charisma 7−2=5)', [fx.attributes.Quickness, fx.attributes.Charisma, fx.attributes.Magic], [4, 5, 6]);
  t.eq('Karma: the generator\'s log goes back as the same entries', fx.log.map(l => [l.Type, l.Amount]), [['addKarma', '20'], ['addNuyen', '500'], ['addKarma', '14']]);
  t.eq('…and imports as ledger lines that end on the totals', fr.created.system.ledger.map(e => [e.kind, e.delta, e.from, e.to]), [['total', 20, 0, 20], ['nuyen', 500, 3250, 3750], ['total', 14, 20, 34]]);
  t.eq('…the purse is split so the generator\'s own sum (cash) is the log', [fx.chargenCash, fx.cashSpent, fx.cash], [3250, 0, 500]);
  t.eq('Karma: Good Karma, pool and nothing spent or burned', [fx.karma, fx.karmaSpent, fx.karmaPool, fx.karmaPoolBurned], [25, 0, 3, 0]);
  t.is('nuyen: the log\'s earnings are `cash`, the rest of the purse is chargenCash', `${fx.chargenCash}/${fx.cashSpent}/${fx.cash}`, `${fr.created.system.nuyen - 500}/0/500`);
  t.eq('magic: a Full magician — choice, and the tradition as the generator names it', [fx.magical, fx.adept, fx.magicalChoice, fx.magicalTradition], [true, false, 'Full Magician', { name: 'Mage' }]);
  t.is('…imported as the Magic Type the system knows (not "Full")', fr.created.system.magicType, 'Full Magician');
  t.eq('bought Power Points', fx.purchasedPowerPoints, 1);
  const sp = Object.fromEntries(fx.spells.map(s => [s.Name, s]));
  t.eq('a spell: Class / Type / Duration go back to codes, Force to Rating', [sp.Stunbolt.Class, sp.Stunbolt.Type, sp.Stunbolt.Duration, sp.Stunbolt.Rating], ['C', 'M', 'I', 4]);
  t.is('…a spell with no Force carries no Rating', 'Rating' in sp.Heal, false);
  t.eq('…Health is H, Permanent is P', [sp.Heal.Class, sp.Heal.Duration], ['H', 'P']);
  t.eq('…Physical is P, Sustained S, Manipulation M', [sp.Levitate.Type, sp.Levitate.Duration, sp.Levitate.Class], ['P', 'S', 'M']);
  t.eq('a language skill is typed Language', fx.skills.find(s => s.name === 'English').type, 'Language');
  t.is('a knowledge skill keeps its prefix', fx.skills.some(s => s.name === 'AC:Magical Theory'), true);
  t.is('a knowledge skill made in Foundry gets its prefix back',
    NullsheenExport.skill({ name: 'Smuggling', system: { skillType: 'knowledge', category: 'Street knowledge', rating: 2, linkedAttribute: 'intelligence' } }).name, 'ST:Smuggling');
  t.is('a specialisation comes across', fx.skills.find(s => s.name === 'Sorcery').specialization, 'Spell Defense');
  t.eq('bolts: Amount by the count in the name (2 packs of 10)', (g => [g.Amount, g.Type])(fx.gear.find(g => /Bolts/.test(g.Name))), [2, 'Bow and crossbow']);
  t.eq('grenades: quantity back to Amount, name without ×3', (g => [g.Name, g.Amount, g.Weight])(fx.gear.find(g => /Grenade/.test(g.Name))), ['Fragmentation Grenade', 3, '0.5']);
  t.eq('a drug: name without ×2, Edge column back', (g => [g.Name, g.Amount, g.Edge])(fx.gear.find(g => g.Type === 'Drugs')), ['Jazz', 2, '+2 Quickness for 20 min']);
  t.eq('plain gear keeps its rating from the name', fx.gear.find(g => /Medkit/.test(g.Name)).Rating, '6');
  t.eq('a melee weapon goes in `weapons` with Reach', fx.weapons.map(w => [w.Name, w.Reach, w.Type]), [['Katana', 1, 'melee']]);
  t.eq('a gas vent is a gas-vent-N mod', fx.gear.find(g => /Thunderer/.test(g.Name)).weaponMods, [{ id: 'gas-vent-2', label: 'Gas Vent 2', cost: 300 }]);
  t.eq('other mods keep their label and cost (a comma in the cost does not split it)',
    NullsheenExport.weaponMods({ recoilMod: 1, notes: '<p><strong>Mods:</strong> Laser Sight (¥1,000), Gas Vent 1 (¥300)</p>' }),
    [{ id: 'laser-sight', label: 'Laser Sight', cost: 1000 }, { id: 'gas-vent-1', label: 'Gas Vent 1', cost: 300 }]);
  t.eq('…and a vent is added from recoilMod when the note does not name it', NullsheenExport.weaponMods({ recoilMod: 2, notes: '' }), [{ id: 'gas-vent-2', label: 'Gas Vent 2', cost: 0 }]);
  t.eq('a standard-grade implant has no grade', fx.cyberware.find(c => c.Name === 'Smartlink').Grade, '');
  t.eq('cyberware capacity is kept', fx.cyberware.find(c => c.Name === 'Smartlink').Capacity, '0.5');
  t.eq('a power', (p => [p.Name, p.Cost, p.HasLevels, p.Rating])(fx.powers[0]), ['Improved Reflexes', 2.5, true, 1]);
  t.eq('bioware', (b => [b.BioIndex, b.Grade, b.Cost])(fx.bioware[0]), [0.4, 'Standard', 20000]);
  t.eq('Edges: positive points, the catalogue id (aliased back for the one Nullsheen spells differently)',
    fx.edges.map(e => [e.id, e.cost]), [['lightning-reflexes', 4], ['good-looking-knows-it', 1], ['aptitude', 4], ['home-brewed-edge', 2]].map(([i, c]) => [i === 'home-brewed-edge' ? '' : i, c]));
  t.eq('Flaws: negative points, whatever sign Nullsheen wrote', fx.flaws.map(f => f.cost), [-4, -5, -2, -3]);
  t.is('an Aptitude carries its skill as the target', fx.edges.find(e => e.id === 'aptitude').target, 'Pistols');

  /* ── Magic Types, both ways (rulings 2026-12-21) ──────────────────────────────────────────── */
  // MitS p.22: a magician adept is of the shamanic or hermetic tradition, and the generator cannot say which.
  const way = name => NullsheenMagic.fromNullsheen({ magicalChoice: 'Physical Adept', adept: true, magicalTradition: { name } }, 6);
  t.eq("a Magician's Way adept is told to pick the tradition", [way("Magician's Way").magicType, way("Magician's Way").magicTradition, /pick it on the Magic tab/.test(way("Magician's Way").warnings.join())], ['Adept', '', true]);
  t.eq('any other Way is not', way("Warrior's Way").warnings, []);
  const asNs = (sys) => ({ magicType: '', magicTradition: '', magicTotem: '', magicElement: '', magicStem: '', magicTraditionName: '', ...sys });
  const back = (nsJson) => NullsheenMagic.fromNullsheen(nsJson, 4);
  for (const [type, tradition, extra] of [
    ['Full Magician', 'Hermetic', {}], ['Full Magician', 'Shamanic', { magicTotem: 'Bear' }],
    ['Adept', '', {}],
    ['Shamanist', 'Shamanic', { magicTotem: 'Wolf' }], ['Elementalist', 'Hermetic', { magicElement: 'Fire' }],
    ['Sorcerer', 'Hermetic', {}], ['Sorcerer', 'Shamanic', {}], ['Conjurer', 'Hermetic', {}], ['Conjurer', 'Shamanic', {}],
    ['Wu Fa', 'Hermetic', { magicStem: 'Wood' }], ['Wu Fa', 'Shamanic', { magicStem: 'Metal', magicTotem: 'Dragon' }],
    ['Full Magician', 'Shamanic', { magicTraditionName: 'Aztec Magic' }], ['Full Magician', 'Hermetic', { magicTraditionName: 'Qabbalistic Magic' }],
    ['Full Magician', '', { magicTraditionName: 'Psionicist' }], ['Full Magician', '', { magicTraditionName: 'Wujen' }],
    ['Full Magician', '', { magicTraditionName: 'Druid Magic' }],
  ]) {
    const sys = asNs({ magicType: type, magicTradition: tradition, ...extra });
    const ns = NullsheenMagic.toNullsheen(sys);
    const r = back(JSON.parse(JSON.stringify(ns)));
    t.eq(`magic round trip: ${type}${tradition ? ` / ${tradition}` : ''}${extra.magicTotem ? ' + totem' : ''}${extra.magicElement ? ' + element' : ''}${extra.magicStem ? ` + ${extra.magicStem} stem` : ''}${extra.magicTraditionName ? ` + ${extra.magicTraditionName}` : ''}`,
      [r.magicType, r.magicTradition, r.magicTotem, r.magicElement, r.magicStem, r.magicTraditionName],
      [sys.magicType, sys.magicTradition, sys.magicTotem, sys.magicElement, sys.magicStem ?? '', sys.magicTraditionName ?? '']);
  }
  t.eq('Aspected is the generator\'s choice, the type its tradition name', (n => [n.magicalChoice, n.magicalTradition.name, n.magical, n.adept])(NullsheenMagic.toNullsheen(asNs({ magicType: 'Conjurer', magicTradition: 'Hermetic' }))), ['Aspected', 'Conjurer', true, false]);
  t.eq('a Physical Adept: choice, flag', (n => [n.magicalChoice, n.adept, n.magical])(NullsheenMagic.toNullsheen(asNs({ magicType: 'Adept' }))), ['Physical Adept', true, false]);
  t.eq('a mundane exports no magic', NullsheenMagic.toNullsheen(asNs({})).magicalChoice, 'None');
  t.eq('the generator\'s own Physical Adept (magical: true) is an Adept, not a Full Magician', back({ magical: true, magicalChoice: 'Physical Adept', magicalTradition: false }).magicType, 'Adept');
  t.eq('Magic-Mage-Priority names: Human Shamanist / Metahuman Sorcerer / Human Full Magician',
    ['Human Shamanist', 'Metahuman Sorcerer', 'Metahuman Full Magician'].map(c => back({ magical: true, magicalChoice: c, magicalTradition: { name: 'Mage' } }).magicType), ['Shamanist', 'Sorcerer', 'Full Magician']);
  t.eq('Mage is Hermetic, Shaman is Shamanic', [NullsheenMagic.traditionIn('Mage'), NullsheenMagic.traditionIn('Shaman')], ['Hermetic', 'Shamanic']);
  const wu = back({ magical: true, magicalChoice: 'Aspected', magicalTradition: { name: 'WuFa', stem: 'metal' } });
  t.eq('Wu Fa is its own type with its stem (MitS p.19), no warning', [wu.magicType, wu.magicStem, wu.warnings.length], ['Wu Fa', 'Metal', 0]);
  t.eq('…a Wu Fa file with no stem warns once and leaves the stem blank', (r => [r.magicType, r.magicStem, r.warnings.length])(back({ magicalChoice: 'Aspected', magicalTradition: { name: 'WuFa' } })), ['Wu Fa', '', 1]);
  t.eq('…and a Wu Fa exports under the generator\'s own name WuFa, with the stem as an extra key', (n => [n.magicalChoice, n.magicalTradition.name, n.magicalTradition.stem])(NullsheenMagic.toNullsheen(asNs({ magicType: 'Wu Fa', magicStem: 'Fire' }))), ['Aspected', 'WuFa', 'Fire']);

  /* ── The generator's other traditions, each to the base its book gives ────────────────────── */
  t.eq('every tradition the generator lists is in the table (20 of them: Psionicist … Wujen)', Object.keys(NullsheenMagic.TRADITION_BASE).length, 20);
  t.eq('Shamanic by the book: Aboriginal, Aztec, Egyptian, Gypsy, Hawai\'ian, Hindu, Norse, Rastafarian, Shinto, Voodoo',
    ['Aboriginal Magic', 'Aztec Magic', 'Egyptian Magic', 'Gypsy Magic', "Hawai'ian Magic", 'Hindu Magic', 'Norse Magic', 'Rastafarian Magic', 'Shinto Magic', 'Voodoo'].map(n => NullsheenMagic.traditionIn(n)), Array(10).fill('Shamanic'));
  t.eq('Hermetic by the book: Chaos, Christian, Islamic, Qabbalistic, Elemental Mage',
    ['Chaos Magic', 'Christian Magic', 'Islamic Magic', 'Qabbalistic Magic', 'Elemental Mage'].map(n => NullsheenMagic.traditionIn(n)), Array(5).fill('Hermetic'));
  t.eq('the book does not settle Black Magic, Druid Magic, Witchcraft, Wujen or a Psionicist: blank, never guessed',
    ['Black Magic', 'Druid Magic', 'Witchcraft', 'Wujen', 'Psionicist'].map(n => NullsheenMagic.traditionIn(n)), Array(5).fill(''));
  t.eq('a tradition name is matched without regard to case', [NullsheenMagic.traditionIn('aztec magic'), NullsheenMagic.traditionNameOf('AZTEC MAGIC')], ['Shamanic', 'Aztec Magic']);
  const az = back({ magical: true, magicalChoice: 'Full Magician', magicalTradition: { name: 'Aztec Magic' } });
  t.eq('importing Aztec Magic: the Shamanic base and the name kept', [az.magicTradition, az.magicTraditionName, az.warnings.length], ['Shamanic', 'Aztec Magic', 0]);
  const ps = back({ magical: true, magicalChoice: 'Full Magician', magicalTradition: { name: 'Psionicist' } });
  t.eq('importing a Psionicist: no base tradition, the name kept, no warning', [ps.magicTradition, ps.magicTraditionName, ps.warnings.length], ['', 'Psionicist', 0]);
  t.eq('a name the generator never listed is kept, with a warning', (r => [r.magicTradition, r.magicTraditionName, r.warnings.length])(back({ magical: true, magicalChoice: 'Full Magician', magicalTradition: { name: 'Zen Magic' } })), ['', 'Zen Magic', 1]);
  t.eq('Mage / Shaman need no name', [back({ magical: true, magicalChoice: 'Full Magician', magicalTradition: { name: 'Mage' } }).magicTraditionName, back({ magical: true, magicalChoice: 'Full Magician', magicalTradition: { name: 'Shaman' } }).magicTraditionName], ['', '']);
  t.eq('exported, the name goes out as the generator spells it', NullsheenMagic.toNullsheen(asNs({ magicType: 'Full Magician', magicTradition: 'Shamanic', magicTraditionName: 'Aztec Magic' })).magicalTradition, { name: 'Aztec Magic' });
  t.eq('…but a GM who switched the Tradition select away from its book base gets Mage / Shaman', NullsheenMagic.toNullsheen(asNs({ magicType: 'Full Magician', magicTradition: 'Hermetic', magicTraditionName: 'Aztec Magic' })).magicalTradition, { name: 'Mage' });
  t.is('an aspected magician with an unknown tradition is left blank, with a warning', (r => `${r.magicType}|${r.warnings.length}`)(back({ magicalChoice: 'Aspected', magicalTradition: false })), '|1');
  t.is('Magic 0 imports no type', NullsheenMagic.fromNullsheen({ magical: true, magicalChoice: 'Full Magician' }, 0), null);
  t.is('an old export with only the flags still reads (magical → Full Magician, adept → Adept)', `${back({ magical: true }).magicType}/${back({ adept: true }).magicType}`, 'Full Magician/Adept');
  t.is('the old importer\'s "Full" exports as a Full Magician', NullsheenMagic.toNullsheen(asNs({ magicType: 'Full' })).magicalChoice, 'Full Magician');

  /* ── Aspected characters through the REAL importer ─────────────────────────────────────── */
  for (const [type, trad, el, stem] of [['Shamanist', 'Shamanic', '', ''], ['Elementalist', 'Hermetic', 'Water', ''], ['Sorcerer', 'Shamanic', '', ''], ['Conjurer', 'Hermetic', '', ''], ['Wu Fa', 'Hermetic', '', 'Earth']]) {
    const src = { ...JSON.parse(JSON.stringify(full)), adept: false, magical: true, ...NullsheenMagic.toNullsheen(asNs({ magicType: type, magicTradition: trad, magicElement: el, magicStem: stem })) };
    const one = await runImport(src);
    const out = NullsheenExport.build(asActor(one)).json;
    const two = await runImport(JSON.parse(JSON.stringify(out)));
    t.eq(`${type} through the importer and back`, [one.created.system.magicType, one.created.system.magicTradition, one.created.system.magicElement ?? '', one.created.system.magicStem ?? ''], [type, trad, el, stem]);
    t.eq(`${type}: import → export → import is unchanged`, two.created, one.created);
  }
  // A full magician of a named tradition through the real importer (MitS p.24), and the one the books leave open.
  for (const [named, base] of [['Aztec Magic', 'Shamanic'], ['Islamic Magic', 'Hermetic'], ['Psionicist', '']]) {
    const src = { ...JSON.parse(JSON.stringify(full)), adept: false, magical: true, magicalChoice: 'Full Magician', magicalTradition: { name: named } };
    const one = await runImport(src);
    const out = NullsheenExport.build(asActor(one)).json;
    const two = await runImport(JSON.parse(JSON.stringify(out)));
    t.eq(`${named} through the importer`, [one.created.system.magicType, one.created.system.magicTradition, one.created.system.magicTraditionName], ['Full Magician', base, named]);
    t.eq(`${named}: exported under its own name`, out.magicalTradition?.name, named);
    t.eq(`${named}: import → export → import is unchanged`, two.created, one.created);
  }

  /* ── Linked vehicles and drones ──────────────────────────────────────────────────────────── */
  const withVeh = JSON.parse(JSON.stringify(full));
  withVeh.vehicles = [
    { name: 'Dodge Scoot', Category: 'Motorcycles', Handling: '3/4', 'Speed/Accel': '60/3', 'Body/Armor': '2/0', 'Sig/Autonav': '5/0', 'Pilot/Sensor': '-/0', 'Cargo/Load': '1/10', Seating: '1m', $Cost: '5900', Availability: '2/24hrs', 'Street Index': '.50', Notes: 'Gridlink', 'Book.Page': 'sr2.308' },
    { name: 'Sendako Marlin', Category: 'Boats', Handling: '3', 'Speed/Accel': '30/3', 'Body/Armor': '3/0', 'Sig/Autonav': '6/0', 'Pilot/Sensor': '-/1', 'Cargo/Load': '12/150', Seating: '2+1b', $Cost: '18750', Availability: '2/24hrs', 'Street Index': '1', 'Book.Page': 'sr2.309' },
    { name: 'Ford-Canada Bison', Category: 'Off-Road & Utility', Handling: '4/3', 'Speed/Accel': '135/6', 'Body/Armor': '4/4', 'Sig/Autonav': '2/3', 'Pilot/Sensor': '-/1', 'Cargo/Load': '67/1918', Seating: '2+5b', $Cost: '145000', Availability: '8/8days', 'Street Index': '1', 'Book.Page': 'sr2.310' },
  ];
  withVeh.drones = [{ name: 'MCT-Nissan Roto-Drone', Handling: '4', 'Speed/Accel': '70/6', 'Body/Armor': '2/0', 'Sig/Autonav': '4/0', 'Pilot/Sensor': '1/1', 'Cargo/Load': '4/150', Seating: '-', $Cost: '10500', Availability: '2/24hrs', 'Street Index': '1', Notes: 'Rigger Adaptation', 'Book.Page': 'sr2.312' }];
  const v1 = await runImport(withVeh);
  t.eq('the importer reads the Category as the type, and links each to the character', v1.vehicles.map(v => [v.system.vehicleType, v.system.driverActorId]), [['motorcycle', 'A1'], ['boat', 'A1'], ['car', 'A1'], ['drone', 'A1']]);
  const asVeh = d => ({ name: d.name, type: 'vehicle', system: d.system, items: [] });
  const ex = NullsheenExport.build(asActor(v1), { vehicles: v1.vehicles.map(asVeh) });
  t.eq('exported: three vehicles, one drone', [ex.json.vehicles.length, ex.json.drones.length], [3, 1]);
  const v2 = await runImport(JSON.parse(JSON.stringify(ex.json)));
  t.eq('vehicles and the drone come back the same', v2.vehicles, v1.vehicles);
  t.eq('a bike\'s seating ends in m; a drone has no Category', [ex.json.vehicles[0]?.Seating, 'Category' in (ex.json.drones[0] ?? {})], ['1m', false]);
  for (const [type] of VEHICLE_TYPE_ROWS.filter(([v]) => v !== 'drone')) {
    t.is(`vehicle type ${type} survives the Category`, NullsheenVehicles.typeOf({ Category: NullsheenVehicles.categoryOf(type) }, false), type);
  }
  t.is('a vehicle still stored as the old `bike` goes out as a motorcycle', NullsheenVehicles.categoryOf('bike'), 'Motorcycles');
  t.eq('only the vehicles this character drives are exported', NullsheenVehicles.linked([{ id: 'v1', type: 'vehicle', system: { driverActorId: 'A1' } }, { id: 'v2', type: 'vehicle', system: { driverActorId: 'B' } }, { id: 'c', type: 'character', system: { driverActorId: 'A1' } }], { id: 'A1' }).map(a => a.id), ['v1']);
  t.eq('a template vehicle is left out', NullsheenVehicles.linked([{ id: 'v1', type: 'vehicle', system: { driverActorId: 'A1' } }], { id: 'A1' }, () => false), []);
  t.eq('a vehicle\'s own items are listed as not exported', NullsheenExport.build({ name: 'X', system: {}, items: [] }, { vehicles: [{ name: 'Bulldog', system: { vehicleType: 'van' }, items: [{ name: 'Minigun', type: 'firearm' }] }] }).skipped, [{ name: 'Bulldog: Minigun', type: 'firearm' }]);

  /* ── The Karma / nuyen log ───────────────────────────────────────────────────────────────── */
  const led = [
    { when: 1000, kind: 'total', delta: 10, from: 0, to: 10, reason: 'Run 1', by: 'GM' },
    { when: 1500, kind: 'karma', delta: 8, from: 0, to: 8, reason: 'Run 1', by: 'GM' },
    { when: 2000, kind: 'nuyen', delta: 4000, from: 0, to: 4000, reason: 'Pay', by: 'GM' },
    { when: 3000, kind: 'nuyen', delta: -1500, from: 4000, to: 2500, reason: 'Armour', by: 'Ann' },
    { when: 4000, kind: 'total', delta: -2, from: 10, to: 8, reason: 'GM fix', by: 'GM' },
  ];
  const lg = NullsheenLog.fromLedger(led, { totalKarma: 20, nuyen: 3000 });
  t.eq('log: Total Karma and Nuyen lines become addKarma / addNuyen with Date, Amount (a string) and Notes',
    lg.log, [{ Type: 'addKarma', Date: 1000, Amount: '12', Notes: NullsheenLog.CARRIED_OVER }, { Type: 'addKarma', Date: 1000, Amount: '10', Notes: 'Run 1' },
      { Type: 'addNuyen', Date: 2000, Amount: '4000', Notes: 'Pay' }, { Type: 'addNuyen', Date: 3000, Amount: '-1500', Notes: 'Armour' }, { Type: 'addKarma', Date: 4000, Amount: '-2', Notes: 'GM fix' }]);
  t.eq('…Good Karma and Pool lines have no home and are not exported', lg.log.some(l => l.Notes === 'Run 1' && l.Amount === '8'), false);
  t.eq('…a ledger short of Total Karma gets one "carried over" entry so the sum is exact', lg.log.filter(l => l.Type === 'addKarma').reduce((s, l) => s + Number(l.Amount), 0), 20);
  t.eq('…the purse: what the log does not explain is chargenCash', lg.money, { chargenCash: 500, cashSpent: 0, cash: 2500 });
  t.eq('a purse smaller than the log\'s earnings goes out whole as cash', NullsheenLog.fromLedger(led, { totalKarma: 20, nuyen: 100 }).money, { chargenCash: 0, cashSpent: 0, cash: 100 });
  t.eq('no ledger: one addKarma carries the total, nuyen is cash', (r => [r.log.length, r.log[0]?.Amount, r.money])(NullsheenLog.fromLedger([], { totalKarma: 34, nuyen: 900, now: 5 })), [1, '34', { chargenCash: 0, cashSpent: 0, cash: 900 }]);
  const back2 = NullsheenLog.toLedger(lg.log, { total: 20, nuyen: 3000 }, { now: 9 });
  t.eq('importing the log: lines end on the totals, nobody named, Total Karma and Nuyen kinds',
    back2.map(e => [e.kind, e.delta, e.from, e.to, e.by]), [['total', 12, 0, 12, ''], ['total', 10, 12, 22, ''], ['nuyen', 4000, 500, 4500, ''], ['nuyen', -1500, 4500, 3000, ''], ['total', -2, 22, 20, '']]);
  t.eq('a log entry with no Date takes the import time; a zero amount is no line', NullsheenLog.toLedger([{ Type: 'addKarma', Amount: '5' }, { Type: 'addKarma', Amount: '0', Date: 3 }], { total: 5 }, { now: 77 }).map(e => [e.when, e.delta]), [[77, 5]]);
  t.eq('the ledger keeps its newest 500 lines', NullsheenLog.toLedger(Array.from({ length: 502 }, (_, i) => ({ Type: 'addKarma', Amount: '1', Date: i + 1 })), { total: 502 }).length, 500);
  // A character made in Foundry, with a real ledger, survives export → import.
  const mine = { name: 'Ann', system: { metatype: 'human', totalKarma: 20, karma: 12, karmaPool: 3, nuyen: 3000, ledger: led, attributes: { body: { base: 3 }, magic: { base: 0 } } }, items: [] };
  const mj = NullsheenExport.build(mine).json;
  const mi = await runImport(mj);
  t.eq('a Foundry ledger: Total Karma and nuyen survive', [mi.created.system.totalKarma, mi.created.system.nuyen], [20, 3000]);
  t.eq('…and the Total Karma and Nuyen lines come back as ledger lines', (mi.created.system.ledger ?? []).map(e => [e.kind, e.delta]), [['total', 12], ['total', 10], ['nuyen', 4000], ['nuyen', -1500], ['total', -2]]);
  const mj2 = NullsheenExport.build(asActor(mi)).json;
  t.eq('…and exporting that again gives the same log', mj2.log.map(l => [l.Type, l.Date, l.Amount, l.Notes]), mj.log.map(l => [l.Type, l.Date, l.Amount, l.Notes]));

  /* ── Smaller rules ──────────────────────────────────────────────────────────────────────── */
  t.eq('unwrap takes one <p> off, leaves richer HTML', [NullsheenExport.unwrap('<p>hi</p>'), NullsheenExport.unwrap('<p>a</p><p>b</p>'), NullsheenExport.unwrap('')], ['hi', '<p>a</p><p>b</p>', '']);
  t.eq('splitQuantity', [NullsheenExport.splitQuantity('Jazz ×3'), NullsheenExport.splitQuantity('Jazz')], [{ name: 'Jazz', qty: 3 }, { name: 'Jazz', qty: 1 }]);
  t.is('fileName is <name>.json', NullsheenExport.fileName('Velvet'), 'Velvet.json');
  t.is('…without characters a file system refuses', NullsheenExport.fileName('A/B: "C"'), 'A_B_ _C_.json');
  t.is('…and a name for a nameless one', NullsheenExport.fileName('  '), 'character.json');
  t.is('an unknown race exports at the base rating with no bonus', (() => {
    const j = NullsheenExport.build({ name: 'X', system: { metatype: 'hobgoblin', attributes: { body: { base: 4 } } }, items: [] }).json;
    return `${j.race} ${j.attributes.Body} ${j.raceBonuses.Body}`;
  })(), 'Hobgoblin 4 0');
  t.eq('an item with no Nullsheen home is listed, not dropped silently',
    NullsheenExport.build({ name: 'X', system: {}, items: [{ name: 'Deck', type: 'cyberdeck', system: {} }] }).skipped, [{ name: 'Deck', type: 'cyberdeck' }]);
  t.is('an Adept exports `adept`, not `magical`', (j => `${j.adept}/${j.magical}`)(NullsheenExport.magic({ magicType: 'Adept' })), 'true/false');

  /* ── The fields that do NOT survive (documented in TODO 303) ─────────────────────────────── */
  const lostTroll = lostKeys(troll, tr);
  const lostFull = lostKeys(full, fx);
  // The importer never reads these, so they die on the way in: a cyberware `Type`, a gear row's Concealability and Mount.
  t.eq('troll: keys the export no longer carries', lostTroll, ['cyberware.Type', 'gear.Concealability', 'gear.Mount']);
  // `skill` is the Edge's target, written as `target`; the importer reads both.
  t.eq('full: keys the export no longer carries', lostFull, ['cyberware.Type', 'edges.skill', 'gear.Concealability']);

  /* ── Source-level: the sheet control ───────────────────────────────────────────────────── */
  const sheet = readFileSync(new URL('../scripts/sheets/SR3EActorSheet.js', import.meta.url), 'utf8');
  const imp = readFileSync(new URL('../scripts/macros/import-sr3-character.js', import.meta.url), 'utf8');
  const sr3e = readFileSync(new URL('../scripts/sr3e.js', import.meta.url), 'utf8');
  t.ok('the shared Nullsheen rules are registered on game.sr3e by name', /game\.sr3e = \{[^}]*\bNullsheenMagic\b[^}]*\bNullsheenVehicles\b[^}]*\bNullsheenLog\b/.test(sr3e));
  t.ok('the importer reads them guarded with ?.', /game\.sr3e\.NullsheenMagic\?\./.test(imp) && /game\.sr3e\.NullsheenLog\?\./.test(imp) && /game\.sr3e\.NullsheenVehicles\?\./.test(imp));
  t.ok('the importer never writes the non-type "Full"', !/magicType\s*=\s*'Full'/.test(imp));
  t.ok('the sheet passes the linked vehicles the user can see', /NullsheenVehicles\?\.linked\(game\.actors[^]*?OBSERVER[^]*?NullsheenExport\.build\(actor, \{[^}]*vehicles/.test(sheet));
  // The generator prices the implant and leaves its weapon row at 0: a priced row would count the money twice.
  const spurRow = extra => NullsheenExport.meleeRow({ name: 'Spur', type: 'melee', system: { category: 'other', cost: 11500 }, ...extra }).Cost;
  t.eq('an implant\'s weapon exports at 0; a katana at its price', [spurRow({}), spurRow({ name: 'My claws', flags: { The2ndChumming3e: { cyberwareId: 'x' } } }), spurRow({ name: 'Katana' })], ['0', '0', '11500']);
  t.is('a single round keeps its half nuyen', NullsheenExport.ammoRow({ name: 'Stun Rnds (1)', type: 'ammunition', system: { countedIn: 'rounds', cost: 2.5 } }).Cost, '2.5');

  t.ok('header control sits beside Print, owner-gated', /_getHeaderControls\(\)[^]*?isOwner[^]*?action: 'recordSheet'[^]*?action: 'exportNullsheen'/.test(sheet));
  t.ok('action wired', /exportNullsheen:\s+SR3EActorSheet\._onExportNullsheen/.test(sheet));
  t.ok('the handler re-checks ownership and downloads <name>.json',
    /static async _onExportNullsheen\(\)[^]*?isOwner[^]*?NullsheenExport\.build[^]*?NullsheenExport\.fileName/.test(sheet));
}
