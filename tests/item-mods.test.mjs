/**
 * Mods installed inside an item — `scripts/data/item-mods.mjs` · TODO 276.
 *
 * mod ──► host ──► actor: a host's effective value is its own modifiers plus its installed mods'; a host passes the
 * `toActor` targets up only when it should (installed cyberware, worn armour, carried gear — never a weapon, never
 * anything in Storage). Warn, never refuse: a mod for something else, or a mount already taken (SR3 p.280).
 */
import { ItemMods, TARGETS, MAX_DEPTH } from '../scripts/data/item-mods.mjs';
import { WeaponAccessories } from '../scripts/data/weapon-accessories.mjs';
import { IntegralRC } from '../scripts/data/integral-rc.mjs';
import { MOD_EFFECTS } from '../scripts/data/mod-effects.mjs';
import { readFileSync } from 'node:fs';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export const name = 'item-mods';

const mod = (name, modifiers = [], extra = {}) => ({ _id: `id-${name}`, name, type: 'gear', system: { modifiers, ...extra } });
const gun = (installed = [], modifiers = []) => ({ name: 'Ares Predator', type: 'firearm', system: { installed, modifiers } });

export async function run(t) {
  /* ── The vocabulary ─────────────────────────────────────────────────────────── */
  t.ok('every target says how it combines', Object.values(TARGETS).every(x => ['add', 'max', 'any'].includes(x.combine)));
  t.ok('…and where the book says so', Object.values(TARGETS).every(x => /p\.\d+/.test(x.page)));
  t.ok('vision climbs to the actor; a gun\'s RC does not', TARGETS.thermo.toActor && !TARGETS.rc.toActor);

  /* ── Effective values on the host ───────────────────────────────────────────── */
  const vent = mod('Gas Vent II', [{ target: 'rc', value: 2 }]);
  const pads = mod('Shock Pads', [{ target: 'rc', value: 1 }]);
  t.is('a gun with nothing installed has no RC from mods', ItemMods.value(gun(), 'rc'), 0);
  t.is('Gas Vent II: RC 2', ItemMods.value(gun([vent]), 'rc'), 2);
  t.is('RC adds: vent 2 + shock pads 1 = 3', ItemMods.value(gun([vent, pads]), 'rc'), 3);
  t.is('the host\'s own modifier counts too (built in)', ItemMods.value(gun([vent], [{ target: 'rc', value: 1 }]), 'rc'), 3);
  t.eq('the parts name each source; null is the item itself',
    ItemMods.effective(gun([vent], [{ target: 'rc', value: 1 }])).rc.parts, [{ source: null, value: 1 }, { source: 'Gas Vent II', value: 2 }]);
  t.is('describe(): one line for the tooltip', ItemMods.describe('rc', ItemMods.effective(gun([vent, pads])).rc), 'RC 3: Gas Vent II +2, Shock Pads +1');
  t.is('an on/off feature: a smartgun installed', ItemMods.value(gun([mod('Smartgun, external', [{ target: 'smartgun', value: 1 }])]), 'smartgun'), 1);
  t.is('…two of them are still one smartgun', ItemMods.value(gun([mod('A', [{ target: 'smartgun', value: 1 }]), mod('B', [{ target: 'smartgun', value: 1 }])]), 'smartgun'), 1);
  t.is('…a 0 does not switch it on', ItemMods.value(gun([mod('A', [{ target: 'smartgun', value: 0 }])]), 'smartgun'), 0);
  t.is('a target outside the vocabulary combines to 0', ItemMods.combine('nope', [5]), 0);
  t.eq('unknown targets are dropped, never guessed', ItemMods.modifiersOf(mod('X', [{ target: 'bogus', value: 9 }, { target: 'rc', value: '2' }])), [{ target: 'rc', value: 2 }]);
  t.eq('no system.installed / modifiers at all (a copy from before the fields): empty, not a throw', [ItemMods.installed({}), ItemMods.effective({ system: {} })], [[], {}]);

  // Nesting: a turret holding a gun holding a scope; capped so a cycle can never loop.
  const deep = { name: 'L0', system: { modifiers: [{ target: 'rc', value: 1 }], installed: [] } };
  let cur = deep;
  for (let i = 1; i <= MAX_DEPTH + 2; i++) { const next = { name: `L${i}`, system: { modifiers: [{ target: 'rc', value: 1 }], installed: [] } }; cur.system.installed.push(next); cur = next; }
  t.is(`nesting counts ${MAX_DEPTH} levels below the host and stops`, ItemMods.value(deep, 'rc'), MAX_DEPTH + 1);

  /* ── The readers: smartgun / laser sight (WeaponAccessories.flag) ───────────── */
  const smart = mod('Smartgun, external', [{ target: 'smartgun', value: 1 }]);
  t.ok('an installed external smartgun makes the gun smart', WeaponAccessories.flag(gun([smart]), 'smartgun'));
  t.ok('…even when the gun\'s own field says false (the mod was added later)', WeaponAccessories.flag({ ...gun([smart]), system: { installed: [smart], smartgun: false } }, 'smartgun'));
  t.ok('…but not a laser sight', !WeaponAccessories.flag({ ...gun([smart]), system: { installed: [smart], laserSight: false } }, 'laserSight'));
  t.ok('no mod: the stored field still answers', WeaponAccessories.flag({ system: { smartgun: true } }, 'smartgun') && !WeaponAccessories.flag({ system: { smartgun: false, accessories: 'Smartlink' } }, 'smartgun'));
  t.ok('no mod, no field: the text still answers', WeaponAccessories.flag({ system: { smartgun: null, accessories: 'Laser Sight' } }, 'laserSight'));

  /* ── What reaches the actor ─────────────────────────────────────────────────── */
  const eyes = { name: 'Cybereyes', type: 'cyberware', system: { installed: [mod('Thermographic Vision', [{ target: 'thermo', value: 1 }])] } };
  const totals = ItemMods.actorTotals([eyes]);
  t.is('a cybereye with thermographic installed gives the actor thermo', totals.thermo?.value, 1);
  t.eq('…and says where it came from', totals.thermo?.parts, [{ source: 'Cybereyes', via: 'Thermographic Vision', value: 1 }]);
  t.ok('a stand-alone implant with its own modifier works the same', ItemMods.actorTotals([{ name: 'Low-Light', type: 'cyberware', system: { modifiers: [{ target: 'lowLight', value: 1 }] } }]).lowLight?.value === 1);
  t.ok('stored cyberware gives nothing', !ItemMods.actorTotals([{ ...eyes, flags: { The2ndChumming3e: { stored: true } } }]).thermo);
  const goggles = { name: 'Helmet', type: 'armor', system: { worn: false, installed: [mod('Thermo Vision (Armor)', [{ target: 'thermo', value: 1 }])] } };
  t.ok('armour passes nothing while not worn…', !ItemMods.actorTotals([goggles]).thermo);
  t.ok('…and passes it while worn (the worn FLAG — there is no system.worn)', ItemMods.actorTotals([{ ...goggles, flags: { The2ndChumming3e: { worn: true } } }]).thermo?.value === 1);
  t.ok('…not for a system.worn that nothing writes (seen live 2026-10-27: a worn helmet passed nothing)', !ItemMods.actorTotals([{ ...goggles, system: { ...goggles.system, worn: true } }]).thermo);
  t.ok('…and the legacy equippedArmor id counts as worn', ItemMods.actorTotals([{ ...goggles, id: 'h1', parent: { system: { equippedArmor: 'h1' } } }]).thermo?.value === 1);
  t.ok('a weapon never passes anything up — not even a vision target', !ItemMods.actorTotals([gun([mod('Thermal scope', [{ target: 'thermo', value: 1 }])])]).thermo);
  t.ok('a gun\'s RC never reaches the actor', !ItemMods.actorTotals([{ name: 'X', type: 'cyberware', system: { modifiers: [{ target: 'rc', value: 2 }] } }]).rc);

  /* ── Installing ─────────────────────────────────────────────────────────────── */
  let n = 0;
  const newId = () => `new${++n}`;
  const fromPack = { _id: 'abc', name: 'Gas Vent II (Weapon)', type: 'gear', _stats: { compendiumSource: 'x' }, folder: 'f', sort: 5, ownership: {}, system: { rating: 2 }, flags: { The2ndChumming3e: { stored: true } } };
  const one = ItemMods.install([], fromPack, newId);
  t.eq('install keeps the data, drops the scaffolding', Object.keys(one[0]).sort(), ['_id', 'flags', 'name', 'system', 'type']);
  t.is('…keeps its id when free', one[0]._id, 'abc');
  t.ok('…clears the Storage flag (a mod in a gun is not in the stash)', one[0].flags.The2ndChumming3e.stored === undefined);
  t.ok('…never mutates what it was given', fromPack._stats && fromPack.flags.The2ndChumming3e.stored === true);
  const two = ItemMods.install(one, fromPack, newId);
  t.eq('the same item twice gets a fresh id', two.map(m => m._id), ['abc', 'new1']);
  const out = ItemMods.uninstall(two, 'abc');
  t.eq('uninstall returns the rest and the mod', [out.installed.map(m => m._id), out.mod?.name], [['new1'], 'Gas Vent II (Weapon)']);
  t.is('uninstalling an id that is not there returns null', ItemMods.uninstall(two, 'zzz').mod, null);
  const edited = ItemMods.replace(two, 'new1', { _id: 'other', name: 'Gas Vent III', system: { rating: 3 } });
  t.eq('replace swaps the data and keeps the id', [edited[1]._id, edited[1].name, edited[0].name], ['new1', 'Gas Vent III', 'Gas Vent II (Weapon)']);

  /* ── Warnings — never a refusal ─────────────────────────────────────────────── */
  const scope = mod('Ultrasound Top Sight', [], { description: '<p><strong>Mount:</strong> Top</p>', modFor: 'weapon' });
  const laser = mod('Laser Sight', [], { description: '<p><strong>Mount:</strong> Top/Under</p>', modFor: 'weapon' });
  const sil   = mod('Silencer', [], { description: '<p><strong>Mount:</strong> Barrel</p>', modFor: 'weapon' });
  t.eq('mountsOf reads the description', [ItemMods.mountsOf(scope), ItemMods.mountsOf(laser), ItemMods.mountsOf(mod('Bipod', [], { description: 'Mount:</strong> Tripod' }))], [['Top'], ['Top', 'Under'], []]);
  // The maintainer, 2026-12-27: an imaging scope goes on top only (SR3 p.280), replacing ruling Q3 for scopes.
  t.eq('an imaging scope is top only, whatever the text says (SR3 p.280)', ['Imaging Scope', 'Imaging Scope, Low-Light (Weapon)', 'Imaging Scope (Weapon) [2]'].map(n => ItemMods.mountsOf(mod(n, [], { description: 'Mount:</strong> Top/Under' }))), [['Top'], ['Top'], ['Top']]);
  t.eq('the Rangefinder is top only (CC p.33), a copy still holding the old "Top/Under" too', [{ description: 'Mount:</strong> Top/Under' }, { mount: 'Top/Under' }].map(s => ItemMods.mountsOf(mod('Rangefinder (Weapon)', [], s))), [['Top'], ['Top']]);
  t.eq('…a mount the GM typed on it wins', ItemMods.mountsOf(mod('Rangefinder (Weapon)', [], { mount: 'Under' })), ['Under']);
  t.eq('…a mount field still wins', ItemMods.mountsOf(mod('Imaging Scope', [], { mount: 'Top' })), ['Top']);
  t.eq('…a mount field wins over the text', ItemMods.mountsOf(mod('X', [], { mount: 'Barrel', description: 'Mount:</strong> Top' })), ['Barrel']);
  t.eq('an either-or laser goes under when the scope is on top', ItemMods.mountsInUse([laser, scope]), { Top: 'Ultrasound Top Sight', Under: 'Laser Sight' });
  t.eq('assignMounts goes by id — two of the same scope: the second holds no mount',
    ItemMods.assignMounts([scope, { ...scope, _id: 'x2' }]).map(m => [m.id, m.mount]), [['id-Ultrasound Top Sight', 'Top'], ['x2', '']]);
  t.eq('…and says which mount it wants and what holds it (not "no mount")',
    ItemMods.assignMounts([scope, { ...scope, _id: 'x2' }, mod('Bipod', [], {})]).map(m => [m.wants, m.heldBy]), [['', ''], ['Top', 'Ultrasound Top Sight'], ['', '']]);
  t.eq('a free mount: no warning', ItemMods.warnings(gun([scope]), sil), []);
  t.eq('the top mount taken', ItemMods.warnings(gun([scope]), mod('Scope 2', [], { description: 'Mount:</strong> Top' })),
    ['The top mount already holds Ultrasound Top Sight (SR3 p.280: one accessory per mount).']);
  t.eq('a Top/Under laser fits under a scope — no warning', ItemMods.warnings(gun([scope]), laser), []);
  t.is('…but not when both are taken', ItemMods.warnings(gun([scope, laser]), laser).length, 1);
  const chemseal = mod('Chemical Seal (Armor)', [], { modFor: 'armor' });
  t.eq('an armour mod in a gun is warned about', ItemMods.warnings(gun(), chemseal), ['Chemical Seal (Armor) is a mod for armour, not a weapon.']);
  t.eq('an untagged mod (a cybereye option) warns about nothing', ItemMods.warnings({ type: 'cyberware', name: 'Cybereyes', system: {} }, mod('Thermographic Vision')), []);
  t.eq('a cyberlimb mod in a cyberlimb is right', ItemMods.warnings({ type: 'cyberware', name: 'Cyberarm', system: { cyberwareCategory: 'Cyberlimbs' } }, mod('Gyromount', [], { modFor: 'cyberlimb' })), []);
  t.ok('an item that takes no mods says so', ItemMods.warnings({ type: 'spell', name: 'Fireball' }, vent).some(w => /does not take mods/.test(w)));

  /* ── Source-level: the Foundry side (sheets cannot be imported without Foundry) ── */
  const models = read('scripts/data/ItemDataModels.js');
  // The class body: from its `export class` line to the next one.
  const body = cls => { const i = models.indexOf(`export class ${cls} `); return models.slice(i, models.indexOf('\nexport class', i + 1)); };
  const declares = (cls, field) => new RegExp(`\\b${field}:\\s+${field}Field\\(\\)`).test(body(cls));
  for (const cls of ['MeleeData', 'FirearmData', 'ArmorData', 'CyberwareData']) t.ok(`${cls} holds mods (installed) and has changes (modifiers)`, declares(cls, 'installed') && declares(cls, 'modifiers'));
  for (const cls of ['GearData', 'BiowareData', 'VehicleModData']) t.ok(`${cls} has changes (modifiers)`, declares(cls, 'modifiers'));
  t.ok('…and HOST_TYPES matches the types that declare installed', ItemMods.HOST_TYPES.join() === 'firearm,melee,armor,cyberware');
  t.ok('cyberware keeps its upstream `mods` string — the list is not called mods', /mods:\s+new StringField/.test(models) && !/\bmods:\s+installedField/.test(models));

  const glue = read('scripts/SR3EItemMods.js');
  t.ok('a mod opened from its host is a temporary item whose update writes into the host',
    /tmp\.update = async[\s\S]{0,800}host\.update\(\{ 'system\.installed': ItemMods\.replace/.test(glue));
  // Seen live 2026-10-27 (§77): a Level pick on an installed Gas Vent set level 2 but kept level 1's 250¥ — the form's own
  // submit followed with the price still on screen and was applied blindly.
  t.ok('…and applies only what differs from the SAVED mod (a Level pick\'s price is not undone by the form\'s stale submit)',
    /const saved0 = ItemMods\.installed\(host\)\.find\(m => m\._id === modId\) \?\? data;\s*const diff = foundry\.utils\.diffObject\(saved0, foundry\.utils\.expandObject\(changes\)\);\s*if \(foundry\.utils\.isEmpty\(diff\)\) return tmp;\s*tmp\.updateSource\(diff\);/.test(glue));
  t.ok('…and it knows its host (the sheet reads _sr3eHost)', /tmp\._sr3eHost = host/.test(glue));
  t.ok('install moves a mod from the host\'s own actor, never deletes another actor\'s item',
    /source\.parent === host\.parent && source\.id !== host\.id\) await source\.delete\(\{ sr3eModMove: true \}\)/.test(glue));
  // Seen live 2026-10-27 (§77g): a smartlink moved from the inventory into a cyberarm was recorded as an Essence hole.
  t.ok('an implant moved into a host, or ⏏ out of one, is marked sr3eModMove',
    /await source\.delete\(\{ sr3eModMove: true \}\)/.test(glue) && /createEmbeddedDocuments\('Item', \[data\], \{ sr3eModMove: true \}\)/.test(glue));
  t.ok('…and the Essence hooks skip it (neither a hole nor a ratchet)',
    /Hooks\.on\('createItem', \(item, options\) => \{ if \(!options\?\.sr3eModMove && !options\?\.sr3eDataFix\) _ratchetEssenceOnInstall\(item\); \}\);/.test(read('scripts/sr3e.js'))
    && /Hooks\.on\('deleteItem', \(item, options\) => \{ if \(!options\?\.sr3eModMove && !options\?\.sr3eDataFix\) _recordEssenceHoleOnRemoval\(item\); \}\);/.test(read('scripts/sr3e.js')));
  t.ok('install warns, never refuses: warnings go to notifications and the install goes ahead',
    /for \(const w of \[\.\.\.ItemMods\.warnings\(host, source\), \.\.\.ArmorMods\.installWarnings\(host, source\.toObject\(\)\),\s*\.\.\.CyberCapacity\.installWarnings\(host, source\.toObject\(\), graded\),\s*\.\.\.\(host\.type === 'firearm' \? WeaponAccessories\.installWarnings\(host, source\.toObject\(\)\) : \[\]\),\s*\.\.\.\(host\.type === 'firearm' \? Gunsmithing\.installWarnings\(host\.toObject\(\), source\.toObject\(\)\) : \[\]\)\]\) ui\.notifications\.warn\(w\);\s*const data = source\.toObject\(\);[\s\S]{0,1600}?const installed = ItemMods\.install\(ItemMods\.installed\(host\), data, newId\)/.test(glue));

  const sheet = read('scripts/sheets/SR3EItemSheet.js');
  t.ok('the item sheet sends a temporary mod\'s form to its own update, not core\'s submit',
    /_processSubmitData\(event, form, submitData, options\) \{\s*if \(this\.document\._sr3eHost\) return this\.document\.update\(submitData\);/.test(sheet));
  t.ok('…and is editable by whoever owns the host', /get isEditable\(\) \{\s*const host = this\.document\._sr3eHost;\s*return host \? host\.isOwner/.test(sheet));
  t.ok('the Installed mods and Changes sections are on the sheet', /\$\{this\._modsSection\(\)\}/.test(sheet) && /\$\{this\._modifiersSection\(\)\}/.test(sheet));
  t.ok('…wired before the isEditable bail-out, so ✎ works on a read-only sheet', /_onRender\(_context, _options\) \{\s*(?:PageRefs\.apply[^\n]*\s*)?this\._wireMods\(this\.element\);\s*if \(!this\.isEditable\) return;/.test(sheet));

  const actorSheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('a mod dropped on a host\'s row is installed — only a mod, so a gun dragged over a gun still sorts',
    /ItemMods\.isHost\(host\)\s*&& \(ModFor\.of\(document\) \|\| ItemMods\.modifiersOf\(document\)\.length\)\) \{\s*return SR3EItemMods\.install\(host, document\);/.test(actorSheet));
  t.is('the 🔧 chip is on firearm, melee (×2), armour and cyberware rows', (actorSheet.match(/SR3EActorSheet\.modsChip\(/g) ?? []).length, 5);
  t.ok('the Changes editor keeps perRating when it rebuilds a row (a level-scaled mod must not lose it on any edit)',
    /const list = \(\) => \(item\.system\.modifiers \?\? \[\]\)\.map\(m => \(\{ target: m\.target, value: Number\(m\.value\) \|\| 0, perRating: m\.perRating === true, whenDeployed: m\.whenDeployed === true \}\)\)/.test(sheet));
  t.ok('…and offers a per-level tick', /class="sr-modifier-per"/.test(sheet));

  /* ── The one refusal: a stock on a rifle (2026-10-27) or a shotgun (2026-11-07) ─ */
  const stock = { name: 'Stock (Rigid (Weapon)', type: 'gear', system: { rating: 1 } };
  const rifle = cat => ({ name: `a ${cat}`, type: 'firearm', system: { category: cat } });
  for (const cat of ['AsRf', 'SptR', 'Snip', 'Carb', 'LCarb']) t.ok(`a stock on a ${cat} is refused`, /has its own stock/.test(ItemMods.blocked(rifle(cat), stock) ?? ''));
  t.is('…a stock on an SMG is fine', ItemMods.blocked(rifle('SMG'), stock), null);
  t.is('…on a heavy pistol too', ItemMods.blocked(rifle('HPist'), stock), null);
  t.ok('…a shotgun is refused too (ruled 2026-11-07; CC p.83 "Rifles and shotguns may not have this modification")', /Rifles and shotguns may not have this modification/.test(ItemMods.blocked(rifle('ShtG'), stock) ?? ''));
  t.is('…a gas vent on a rifle is fine', ItemMods.blocked(rifle('AsRf'), { name: 'Gas Vent (Weapon) [2]', type: 'gear', system: {} }), null);
  t.ok('install checks it before anything is written', /const blocked = ItemMods\.blocked\(host, source\);\s*if \(blocked\) \{ ui\.notifications\.error\(blocked\); return false; \}[\s\S]*?await host\.update/.test(glue));
  const actorSrc = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('the 🔧 chip uses Foundry\'s data-tooltip — a plain title showed only a "?" (reported live)', /class="sr-mod-count" data-tooltip="/.test(actorSrc) && !/class="sr-mod-count" title=/.test(actorSrc));
  t.ok('…listing mount, name and changes, then the totals', /static modsTooltip\(item[\s\S]{0,500}r\.mount[\s\S]{0,200}r\.changes[\s\S]{0,300}ItemMods\.describe/.test(actorSrc));

  /* ── Pods: a bipod or tripod is the GM's call per shot (SR3 p.280; the maintainer, 2026-10-27) ── */
  const bipod = { _id: 'bp', name: 'Bipod (Weapon)', type: 'gear', system: { rating: 2, modifiers: MOD_EFFECTS['gear|Bipod'] } };
  const tripod = { _id: 'tp', name: 'Tripod (Weapon)', type: 'gear', system: { rating: 6, modifiers: MOD_EFFECTS['gear|Tripod'] } };
  const lmg = (...m) => ({ name: 'Ultimax', type: 'firearm', system: { recoilMod: 0, installed: m } });
  t.is('a pod never counts in the gun\'s own RC — the GM decides per shot', ItemMods.value(lmg(bipod, tripod), 'rc'), 0);
  t.eq('pods() lists them with their RC (Bipod 2, Tripod 6, SR3 p.282)', ItemMods.pods(lmg(bipod, tripod)), [{ id: 'bp', name: 'Bipod (Weapon)', rc: 2 }, { id: 'tp', name: 'Tripod (Weapon)', rc: 6 }]);
  t.ok('deployable: the bipod yes, a gas vent no', ItemMods.deployable(bipod) && !ItemMods.deployable({ system: { rating: 2, modifiers: MOD_EFFECTS['gear|Gas Vent'] } }));
  t.is('the fire dialog\'s figure leaves the pod out: a gas vent 2 + a bipod = 2',
    IntegralRC.totalComp({ recoilMod: 0, installed: [{ name: 'Gas Vent (Weapon)', system: { rating: 2, modifiers: MOD_EFFECTS['gear|Gas Vent'] } }, bipod] }, false), 2);
  const item = read('scripts/documents/SR3EItem.js');
  t.ok('the fire dialog no longer offers a deploy tick', !/class="sr-deploy"/.test(item));
  t.ok('the attack hands the pods and the shot\'s recoil to the GM window', /pods:\s+\[\.\.\.ItemMods\.pods\(this\), \.\.\.IntegralRC\.podEntry\(this\.system\)\],\s*recoil:\s+recoilCtx,/.test(item));
  t.ok('the GM window offers each pod as "set up — shooter stationary" and takes its saving off the TN',
    /class="sr-gm-pod" data-rc=/.test(item) && /set up — shooter stationary/.test(item) && /clampTN\(baseTN \+ sumModifiers\(state\) - gyroOff - podOff\)/.test(item));
  t.ok('the gun\'s sheet says it is the GM\'s call (no tick)', !/class="sr-mod-deployed"/.test(sheet) && /GM: when set up/.test(sheet));
  t.ok('the Changes editor keeps whenDeployed and offers it', /whenDeployed: m\.whenDeployed === true/.test(sheet) && /class="sr-modifier-dep"/.test(sheet));
}
