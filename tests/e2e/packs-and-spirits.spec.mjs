/**
 * What the compendiums hold, hide and hand over, and what a summoned spirit looks like — LIVE-CHECKS.md: Gear ratings in the field,
 * Default-book gear, Pickers honour the source books, §53, §69, §70, §97, §98, Blood spirits.
 */
import { test, expect } from './fixtures.mjs';
import { SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const HERO = '__TEST Pack Hero', PACK = id => `${SYSTEM}.sr3e-${id}`;
const flat = s => s.replace(/\s+/g, ' ').trim();
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const press = loc => loc.evaluate(e => e.click());
const attributes = { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 5 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const skill = (name, rating, more = {}) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'intelligence', category: 'Active', ...more } });

test.describe('compendiums and spirits', () => {
  test.describe.configure({ timeout: 180_000 });
  let created = [], books = null, ammo = null, combatId = null;
  test.beforeEach(async ({ janitor }) => {
    const gm = janitor.page; gm.setDefaultTimeout(20_000); await closeDialogs(gm); await clearChatAll(gm); await sweepTestActors(gm); created = []; combatId = null;
    [books, ammo] = await gm.evaluate(s => [foundry.utils.deepClone(game.settings.get(s, 'allowedBooks')), game.settings.get(s, 'trackAmmo')], SYSTEM);
  });
  test.afterEach(async ({ janitor }) => {
    const gm = janitor.page;
    await gm.evaluate(async ({ s, books, ammo, c }) => { await game.settings.set(s, 'allowedBooks', books); if (game.settings.get(s, 'trackAmmo') !== ammo) await game.settings.set(s, 'trackAmmo', ammo); await game.combats.get(c)?.delete(); }, { s: SYSTEM, books, ammo, c: combatId });
    await closeDialogs(gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const make = async (gm, o = {}) => { const a = await createTestActor(gm, { name: HERO, ownerUserName: null, system: { attributes }, ...o }); created.push(a.id); return a.id; };
  /** Pack entries by name, as `[system, name]`. */
  const read = (gm, want) => gm.evaluate(async want => { const out = {}; for (const [k, [pack, name]] of Object.entries(want)) { const p = game.packs.get(pack), hits = [...p.index].filter(e => e._id && e.name === name); out[k] = await Promise.all(hits.map(async e => (await p.getDocument(e._id)).toObject().system)); } return out; }, want);
  /** Copy a pack entry onto an actor the way a drop does. */
  const drop = (gm, id, pack, name) => gm.evaluate(async ({ id, pack, name }) => { const p = game.packs.get(pack), e = [...p.index].find(x => x.name === name); if (!e) throw new Error(`${pack} has no ${name}`); const a = game.actors.get(id), s = a.sheet; await s.render({ force: true });
    await s._onDropDocument({ target: s.element, preventDefault() {} }, await p.getDocument(e._id)); const i = a.items.contents.at(-1); return [i.id, i.name, i.system.rating ?? null]; }, { id, pack, name });

  test('a gear item\'s Rating: read from its name, typed, blank and kept blank; cyberware is as it was (TODO 118)', async ({ janitor }) => {
    const gm = janitor.page, id = await make(gm, { items: [{ name: 'Medkit', type: 'gear', system: {} }, { name: 'Medkit [6]', type: 'gear', system: {} }, { name: 'Stabilization Unit', type: 'gear', system: {} }, { name: 'Lucky Coin', type: 'gear', system: { rating: 0 } }] });
    const ids = await gm.evaluate(id => Object.fromEntries(game.actors.get(id).items.filter(i => i.type === 'gear').map(i => [i.name, i.id])), id); console.log('ZIDS', JSON.stringify(ids)); const [kit, big, coin] = ['Medkit [3]', 'Medkit [6]', 'Lucky Coin'].map(n => ids[n]);   // a rated item's name follows its level (TODO 261)
    const row = i => gm.evaluate(({ id, i }) => { const a = game.actors.get(id); return a.sheet.element.querySelector(`[data-item-id="${i}"]`)?.textContent.replace(/\s+/g, ' ').trim().slice(0, 80); }, { id, i });
    await gm.evaluate(async id => { const s = game.actors.get(id).sheet; s._activeTab = 'gear'; await s.render({ force: true }); }, id);
    const got = await gm.evaluate(id => Object.fromEntries(game.actors.get(id).items.filter(i => i.type === 'gear').map(i => [i.name, i.system.rating])), id); console.log('ZGEAR', JSON.stringify(got), await row(kit), '|', await row(big));
    expect([got['Medkit [3]'], got['Medkit [6]'], got['Stabilization Unit [2]']].map(Number)).toEqual([3, 6, 2]);
    expect(await row(kit)).toMatch(/Medkit \[3\](?! ?\[)/); expect(await row(big)).toMatch(/Medkit \[6\](?! ?\[)/);
    await gm.evaluate(async id => { await game.actors.get(id).items.find(i => /^Medkit(?! \[6)/.test(i.name)).sheet.render({ force: true }); }, id);
    const field = gm.locator('.application [name="system.rating"]').last(); await expect(field).toHaveValue('3'); await field.fill(''); await field.press('Tab');
    await expect.poll(() => gm.evaluate(id => game.actors.get(id).items.find(i => /^Medkit(?! \[6)/.test(i.name)).system.rating, id), 'blank stays blank').toBe(null);
    await gm.evaluate(id => game.actors.get(id).items.find(i => /^Medkit(?! \[6)/.test(i.name)).sheet.close(), id); await expect.poll(() => row(kit)).not.toMatch(/Medkit \[/);
    await gm.evaluate(async id => { await game.sr3e.SR3EMigrations.force(); }, id); expect(await gm.evaluate(({ id, coin }) => game.actors.get(id).items.get(coin).system.rating, { id, coin }), 'a 0 with no level in the name').toBe(null);
    await gm.evaluate(id => game.actors.get(id).update({ 'system.wounds.physical.value': 10 }), id); await fireAndForget(gm, `await game.sr3e.SR3EHealing.setup(game.actors.get('${id}'), 'stabilize');`);
    const d = box(gm, /Stabilize/); await d.waitFor(); await expect(d.locator('[data-f="how"]')).toHaveValue('unit'); await closeDialogs(gm); await gm.evaluate(id => game.actors.get(id).update({ 'system.wounds.physical.value': 0 }), id);
    const was = await gm.evaluate(id => game.actors.get(id).system.attributes.reaction.value, id), [, name] = await drop(gm, id, PACK('sr3-cyberware'), 'Wired Reflexes [2](step)');
    expect(await gm.evaluate(id => game.actors.get(id).system.attributes.reaction.value, id)).toBeGreaterThan(was); expect(name).toBe('Wired Reflexes [2](step)');
  });

  test('dropped from the compendium: a medkit the healing window finds, a clip, loose rounds and arrows a weapon reloads from (TODO 91)', async ({ janitor }) => {
    const gm = janitor.page; await gm.evaluate(s => game.settings.set(s, 'trackAmmo', true), SYSTEM);
    const id = await make(gm, { items: [skill('Biotech', 5), { name: 'Test Bow', type: 'projectile', system: { category: 'Bow', damage: '5M', loadedRounds: 0, ready: true } }] });
    await drop(gm, id, PACK('sr3-medical'), 'Basic Medkit'); await gm.evaluate(id => game.actors.get(id).update({ 'system.wounds.physical.value': 3 }), id);
    await fireAndForget(gm, `await game.sr3e.SR3EHealing.setup(game.actors.get('${id}'), 'firstaid');`); const d = box(gm, /First aid/); await d.waitFor(); const said = flat(await d.innerText()); console.log('ZAID', said.slice(0, 500)); expect(said).toMatch(/medkit/i); await closeDialogs(gm);
    await drop(gm, id, PACK('sr3-firearms'), 'Ares Predator'); await drop(gm, id, PACK('sr3-ammunition'), '15-Rnd Clip (APDS)'); await drop(gm, id, PACK('sr3-ammunition'), 'Arrows');
    const reload = async n => { await gm.evaluate(({ id, n }) => game.actors.get(id).items.getName(n).update({ 'system.loadedRounds': 0 }), { id, n }); await fireAndForget(gm, `await game.actors.get('${id}').items.getName('${n}').reload();`);
      const w = gm.locator('.application.dialog, dialog[open]').last(); await w.waitFor(); const t = flat(await w.innerText()); await press(w.locator('footer button').first()); await expect.poll(() => gm.evaluate(({ id, n }) => game.actors.get(id).items.getName(n).system.loadedRounds, { id, n })).toBeGreaterThan(0); return [t, await gm.evaluate(({ id, n }) => { const s = game.actors.get(id).items.getName(n).system; return [s.loadedRounds, s.loadedAmmoType]; }, { id, n })]; };
    const gun = await reload('Ares Predator'); console.log('ZGUN', JSON.stringify(gun)); expect(gun[1][0]).toBe(15); expect(String(gun[1][1])).toMatch(/apds/i);
    const bow = await reload('Test Bow'); console.log('ZBOW', JSON.stringify(bow)); expect(bow[1][0]).toBe(1);
  });

  test('a book switched off: its packs leave the sidebar, the shop, the pickers, the vehicle and archetype lists; ticked again they are back (SR3ESourceBooks)', async ({ janitor }) => {
    const gm = janitor.page, id = await make(gm, { items: [{ name: 'Test Vest', type: 'armor', system: {} }, { name: 'Fixer Joe', type: 'contact', system: {} }] });
    const look = code => gm.evaluate(async ({ code, id }) => { await ui.compendium.render({ force: true }); await new Promise(r => setTimeout(r, 400)); const B = game.sr3e.SR3ESourceBooks, mine = game.packs.filter(p => B.bookOf(p) === code).map(p => p.collection);
      const shown = mine.filter(c => { const e = ui.compendium.element.querySelector(`[data-pack="${c}"]`); return e && !e.hidden && getComputedStyle(e).display !== 'none'; });
      return { mine: mine.length, shown: shown.length }; }, { code, id });
    const listed = async (fn, sel) => { await fireAndForget(gm, fn); const w = gm.locator('.application.dialog, dialog[open]').last(); await w.waitFor(); const t = await w.locator(sel).evaluateAll(l => l.map(e => e.getAttribute('value') ?? '')); await closeDialogs(gm); return t; };
    const lists = async code => { const of = l => gm.evaluate(({ l, code }) => l.filter(v => [...game.packs].some(p => game.sr3e.SR3ESourceBooks.bookOf(p) === code && v.includes(`${p.collection}`))).length, { l, code });
      return [await of(await listed(`const a = game.actors.get('${id}'); await a.items.getName('Test Vest').sheet.constructor._onPickFromCompendium.call(a.items.getName('Test Vest').sheet);`, 'input[name="pack-choice"]')),
        await of(await listed(`const a = game.actors.get('${id}'); await a.sheet.render({ force: true }); await a.sheet.options.actions.createLinkVehicle.call(a.sheet, {}, {});`, '#veh-src option'))]; };
    const set = (code, on) => gm.evaluate(({ s, code, on }) => game.settings.set(s, 'allowedBooks', { ...game.settings.get(s, 'allowedBooks'), [code]: on }), { s: SYSTEM, code, on });
    const vehicles = () => gm.evaluate(async () => { const B = game.sr3e.SR3ESourceBooks; return game.packs.filter(p => B.bookOf(p) === 'r3' && p.metadata.type === 'Actor').length; });
    await set('cc', true); const on = await look('cc'), l1 = await lists('cc'); await set('cc', false); await gm.waitForTimeout(500); const off = await look('cc'), l2 = await lists('cc'); await set('cc', true); await gm.waitForTimeout(500); const back = await look('cc');
    console.log('ZBOOK', JSON.stringify({ on, l1, off, l2, back, r3: await vehicles() })); expect(on.shown).toBeGreaterThan(0); expect(off.shown).toBe(0); expect(back).toEqual(on); expect(l1[0]).toBeGreaterThan(0); expect(l2[0]).toBe(0);
    // No switchable book ships a character archetype (the contacts and the core archetypes are always in), so the vehicle list stands for the actor packs.
    await set('r3', true); const v1 = await lists('r3'); await set('r3', false); await gm.waitForTimeout(400); const v2 = await lists('r3'); await set('r3', true); await gm.waitForTimeout(400); const v3 = await lists('r3'); console.log('ZVEHB', JSON.stringify([v1, v2, v3])); expect(v1[1]).toBeGreaterThan(0); expect(v2[1]).toBe(0); expect(v3).toEqual(v1);
  });

  test('the printed figures, as the installed packs hold them (SR3 pp.274-312, CC pp.33-83, M&M pp.32-40)', async ({ janitor }) => {
    const gm = janitor.page, v = PACK('sr3-vehicles'), f = PACK('sr3-firearms'), g = PACK('sr3-gear'), m = PACK('sr3-melee'), cw = PACK('sr3-cyberware'), mw = PACK('mm-cyberware'), cc = PACK('cc-gear');
    const r = await read(gm, { sap: [m, 'Sap'], whip: [m, 'Monofilament Whip'], glove: [m, 'Shock Glove'], axe: [m, 'Combat Axe'], point: [m, 'Combat Axe Thrusting Point'], bows: [PACK('sr3-projectiles'), 'Standard Bow'], xbow: [PACK('sr3-projectiles'), 'Heavy Crossbow'],
      uzi: [f, 'Uzi III'], hk: [f, 'Heckler & Koch HK227'], ingram: [f, 'Ingram Smartgun Mod. 20t'], sm3: [f, 'Ranger Arms SM-3'], har: [f, 'FN HAR'], valiant: [f, 'Ingram Valiant'], wk2: [v, 'Hughes WK-2'], cargo: [v, 'Chrysler-Nissan G12A(cargo)'], seats: [v, 'Chrysler-Nissan G12A(passenger)'],
      surv: [PACK('sr3-drones'), 'Generic Surv. Drone VTOL'], dal: [PACK('sr3-drones'), 'Cyberspace Designs Dalmatian'], cessna: [v, 'Cessna C750(Cargo)'], banshee: [v, 'GMC Banshee'], liner: [PACK('r3-vehicles'), 'Cunard Princess Victoria Liner'], sub: [PACK('r3-vehicles'), 'USS New Hampshire Attack Sub'],
      low: [g, 'Imaging Scope, Low-Light (Weapon)'], therm: [g, 'Imaging Scope, Thermographic (Weapon)'], gyro: [g, 'Gyro Mount (Weapon)'], shades: [g, 'Smart Shades I (Cost 6000¥) (Weapon)'], ultra: [g, 'Ultrasound Shades (Weapon)'], sawn: [cc, 'Sawed-Off Shotgun Barrel (Weapon)'], finder: [cc, 'Rangefinder (Weapon)'], laser: [cc, 'Laser Sight, Low-Power (Weapon)'],
      dni: [cw, 'Direct Neural Interface (Cyberlimb)'], mount: [mw, 'Mount, Tracking (Cyberlimb)'], holster: [mw, 'Cyber Holster (Cyberlimb)'], tip: [cw, 'Fingertip Compartment (Cyberlimb)'], acth: [PACK('mm-drugs'), 'ACTH'], rounds: [PACK('sr3-ammunition'), 'APDS Rnds'], jacket: [PACK('sr3-armor'), 'Armor Jacket'], shades2: [PACK('mm-gear'), 'Smart Shades II (Cost 7000¥) (Weapon)'] });
    const missing = Object.entries(r).filter(([, l]) => !l.length).map(([k]) => k); expect(missing, 'found in its pack').toEqual([]);
    const one = k => r[k][0]; console.log('ZVEH', JSON.stringify([one('cessna').attributes, one('cessna').stallSpeed, one('wk2').cargo, one('sub').attributes]).slice(0, 900), 'ZGYRO', JSON.stringify(r.gyro.map(x => x.rating)));
    expect([one('sap').damage, String(one('whip').reach), one('glove').damage, one('axe').category, one('point').category, one('point').concealability, String(one('point').reach)]).toEqual(['(STR+2)M Stun', '2', '(STR-1)M Stun', 'POL', 'POL', '12', '0']);
    expect(r.bows.map(b => b.damage)).toEqual(expect.arrayContaining(['4M', '5M'])); expect(one('xbow').damage).toBe('6S'); expect([one('uzi').mode, one('hk').mode, one('valiant').mode]).toEqual(['BF', 'SA/BF/FA', 'BF/FA']);
    expect(['hk', 'ingram', 'sm3', 'har', 'valiant'].map(k => Number(one(k).recoilMod)), 'the bracketed Recoil Compensation').toEqual([2, 2, 2, 2, 3]);
    expect([one('surv').cost, one('dal').cost, one('cargo').availability, one('seats').availability, one('seats').cost]).toEqual([8125, 16000, '3/72 hrs', '3/72 hrs', 57000]);
    expect([one('low'), one('therm')].map(x => [x.cost, x.concealability, x.bookPage, /Top/i.test(x.description)])).toEqual([[1500, '(-2)', 'sr3.282', true], [1500, '(-2)', 'sr3.282', true]]); expect(Number(one('gyro').rating), 'one entry, whose Level picks the other').toBe(5); expect(new Set(r.gyro.map(x => x.category))).toEqual(new Set(['Firearms Accessories']));
    expect([one('sawn').cost, /Mount:\s*(<[^>]+>\s*)*Top/i.test(one('finder').description), one('laser').cost, one('laser').bookPage, /Top\/Under/i.test(one('laser').description)]).toEqual([64, true, 800, 'cc.82', true]);
    expect([one('shades').bookPage, /double/i.test(one('shades').description), /not printed/i.test(one('shades2').description)]).toEqual(['sr3.281', true, true]);
    expect([one('dni').cost, one('dni').legalCode, one('mount').cost, one('holster').legalCode, one('tip').essenceCost]).toEqual([4500, '5P-Q', 25000, '5P-N', 0]);
    expect([String(one('acth').tolerance), one('acth').vector]).toEqual(['3', 'Inhalation']); expect([one('rounds').cost, r.jacket.length]).toEqual([70, 1]);
    const st = x => Object.fromEntries(['speed', 'accel', 'sig', 'signature', 'autonav', 'pilot'].map(k => [k, x.attributes?.[k]?.base]).filter(e => e[1] !== undefined)); console.log('ZSTATS', JSON.stringify(['cessna', 'banshee', 'liner', 'sub'].map(k => [k, st(one(k)), one(k).stallSpeed])));
    expect([one('cessna').attributes.speed.base, one('cessna').stallSpeed, one('banshee').attributes.speed.base, one('banshee').stallSpeed, one('liner').stallSpeed ?? 0]).toEqual([340, 135, 1000, 250, 0]); expect(one('sub').attributes.speed.base).toBe(50);
  });

  test('every spirit has its own picture and the printed figures; one from before keeps a chosen picture (SR3 pp.265-267, MitS pp.133-134)', async ({ janitor }) => {
    const gm = janitor.page, id = await make(gm, { items: [skill('Conjuring', 6, { linkedAttribute: 'willpower', category: 'Magical skills' })] });
    const got = await gm.evaluate(async id => { const S = game.sr3e.SR3ESpiritSummoning, T = S.TYPES, me = game.actors.get(id), out = {};
      const c = await Combat.create({ scene: canvas.scene.id }); const keys = Object.keys(T).filter(k => ['elemental', 'nature'].includes(T[k].category)); const note = []; const was = ui.notifications.info; ui.notifications.info = function (m, o) { note.push(String(m)); return was.call(this, m, o); };
      try { for (const k of [...keys, Object.keys(T).find(k => T[k].category === 'blood'), Object.keys(T).find(k => /wasp.*(female|warrior)|wasp_f/i.test(k) || /Wasp Spirit — Female/.test(T[k].label))].filter(Boolean)) { const s = await S._createSpiritActor(me, T[k], 4, 1); await s.setFlag('The2ndChumming3e', 'e2e', true); const a = s.system.attributes, ok = (await fetch(`/${s.img}`)).ok;
          out[k] = { id: s.id, label: T[k].label, cat: T[k].category, img: s.img, token: s.prototypeToken.texture.src, ok, stats: ['body', 'quickness', 'strength', 'charisma', 'intelligence', 'willpower', 'magic'].map(n => a[n]?.value ?? a[n]?.base), r: a.reaction.value, powers: s.getFlag('The2ndChumming3e', 'powers') }; }
        await c.startCombat(); const st = Object.entries(out).find(([, o]) => /Storm/.test(o.label)); await S._addSpiritToCombat(game.actors.get(st[1].id), 4, T[st[0]], null, c); const bl = Object.entries(out).find(([, o]) => o.cat === 'blood'); if (bl) { await S._addSpiritToCombat(game.actors.get(bl[1].id), 4, T[bl[0]], null, c); out[bl[0]].init = c.combatants.find(x => x.actorId === bl[1].id).initiative; } out.note = note.filter(n => /enters combat/.test(n)); return { out, c: c.id }; } finally { ui.notifications.info = was; } }, id);
    combatId = got.c; const o = got.out, note = o.note; delete o.note; created.push(...Object.values(o).map(x => x.id)); const by = re => Object.values(o).find(x => re.test(x.label));
    console.log('ZSPIRITS', JSON.stringify(Object.values(o).map(x => [x.label, x.stats.join(), x.r, x.img.split('/').pop(), x.ok])), 'ZNOTE', JSON.stringify(note));
    const plain = Object.values(o).filter(x => ['elemental', 'nature'].includes(x.cat)); expect(plain.length).toBe(18); expect(plain.filter(x => !x.ok || (x.img !== x.token && !x.img.startsWith('modules/')))   /* a portraits module may paint its own */, 'a picture that loads, on the sheet and the token').toEqual([]); expect(new Set(plain.map(x => x.img)).size, 'its own').toBe(18);
    expect([by(/^Sea/).stats, by(/^Sea/).r]).toEqual([[6, 4, 4, 4, 4, 4, 4], 3]); for (const p of ['Accident', 'Concealment', 'Confusion', 'Engulf', 'Fear', 'Guard', 'Materialization', 'Movement', 'Search']) expect(by(/^Sea/).powers.join()).toContain(p);
    expect([by(/^Prairie/).stats.slice(0, 3), by(/^Prairie/).r]).toEqual([[8, 2, 8], 2]); expect([by(/^Storm/).stats.slice(0, 3), by(/^Storm/).r]).toEqual([[2, 7, 1], 6]); expect(by(/^Storm/).powers.join()).toMatch(/Lightning Bolt/); expect(note[0]).toMatch(/astral Initiative: 2[5-9]|astral Initiative: 30/); expect(note[0]).toMatch(/physical/);
    const b = by(/Blood/); expect([b.stats, b.r]).toEqual([[5, 6, 2, 4, 4, 4, 4], 5]); expect(b.powers.join()).toMatch(/Essence Drain.*Fear.*Guard.*Materialization.*Noxious Breath/); expect(b.init).toBeGreaterThanOrEqual(26); expect(b.init).toBeLessThanOrEqual(31); expect(by(/Wasp/).r).toBe(8);
    const sea = by(/^Sea/).id, river = by(/^River/).id; await gm.evaluate(async ({ sea, river }) => { await game.actors.get(sea).update({ img: 'systems/sr3e/assets/spirits/nature.webp' }); await game.actors.get(river).update({ img: 'icons/svg/mystery-man-black.svg', 'system.attributes.body.base': 1, 'system.attributes.strength.base': 9 }); await game.sr3e.SR3EMigrations.force(); }, { sea, river });
    expect(await gm.evaluate(({ sea, river }) => [sea, river].map(i => game.actors.get(i).img), { sea, river }), 'a broken picture is put right, a chosen one is kept').toEqual([by(/^Sea/).img, 'icons/svg/mystery-man-black.svg']);
    expect(await gm.evaluate(i => ['body', 'strength'].map(k => game.actors.get(i).system.attributes[k].base), river), 'an old spirit\'s stats are left alone').toEqual([1, 9]);
  });
});
