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
const { NullsheenEdges } = await import('../scripts/data/nullsheen-edges.mjs');
const { NullsheenExport } = await import('../scripts/data/nullsheen-export.mjs');
globalThis.game.sr3e = { ...(globalThis.game.sr3e ?? {}), SR3E, SR3EActor, AmmoStock, NullsheenEdges };
globalThis.game.user = { isGM: true };

export const name = 'nullsheen-export';

async function runImport(exportJson) {
  const text = JSON.stringify(exportJson);
  globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
  let created = null; const embedded = [];
  globalThis.Actor = { create: async data => {
    if (data.type !== 'character') return { id: 'veh' };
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
  return { created, embedded };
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
    t.eq(`${label}: the character comes back the same`, second.created, first.created);
    t.eq(`${label}: every item comes back the same`, sortItems(second.embedded), sortItems(first.embedded));
    t.eq(`${label}: nothing is skipped`, skipped, []);
  }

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
  t.is('Karma: Total Karma rides one addKarma award', fx.log[0]?.Amount, '34');
  t.eq('Karma: Good Karma, pool and nothing spent or burned', [fx.karma, fx.karmaSpent, fx.karmaPool, fx.karmaPoolBurned], [25, 0, 3, 0]);
  t.is('nuyen is `cash` with no chargen cash left', `${fx.chargenCash}/${fx.cashSpent}/${fx.cash}`, `0/0/${fr.created.system.nuyen}`);
  t.eq('magic: a Full magician with a tradition', [fx.magical, fx.adept, fx.magicalTradition], [true, false, 'Hermetic']);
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
  t.ok('header control sits beside Print, owner-gated', /_getHeaderControls\(\)[^]*?isOwner[^]*?action: 'recordSheet'[^]*?action: 'exportNullsheen'/.test(sheet));
  t.ok('action wired', /exportNullsheen:\s+SR3EActorSheet\._onExportNullsheen/.test(sheet));
  t.ok('the handler re-checks ownership and downloads <name>.json',
    /static async _onExportNullsheen\(\)[^]*?isOwner[^]*?NullsheenExport\.build[^]*?NullsheenExport\.fileName/.test(sheet));
}
