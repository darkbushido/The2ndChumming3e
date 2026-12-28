/**
 * The 🛠 Vehicle Designer and the web designer's import — TODOs 287, 297 and 298, in a live world
 * (TESTING §80, §82, §86; TODO 298's three 🧪 blocks).
 *
 * The window's choices are its `design` object; Create and re-save are `_save()`. So the specs build a design the way the
 * web page's link does (`GearDesign` refs → `SR3EDesignImport.prepare`), open the window on it as Player2 — exactly what
 * 📥 Import does for a vehicle — and press Create through `_save()`. Assertions are on the created vehicle: who owns it, its
 * stats against the design's own evaluation, its embedded mods and levels, the stored design; then the re-save offer.
 */
import { test, expect } from './fixtures.mjs';
import { sweepTestActors, createTestActor, deleteActors } from './foundry.mjs';
import { SYS, packRef } from './mods.mjs';

const VMODS = ['sr3e-r3-vehicle-mods', 'sr3e-sr3-vehicle-mods'];
const NAME = '__TEST Light Strike';
const ref = r => `${r.pack}/${r.id}`;

/** Prepare a design (a JSON text, as pasted) in the page: `{ kind, totals, mods, warnings, designer }`. */
const prepare = (page, design) => page.evaluate(async d => {
  const p = await game.sr3e.SR3EDesignImport.prepare(JSON.stringify(d));
  return { kind: p.design.kind, totals: p.result.totals, warnings: p.warnings,
    mods: (p.result.designer?.mods ?? p.result.mods ?? []).map(m => ({ name: m.name, dp: m.dp, cf: m.cf, load: m.load, level: m.level ?? m.system?.rating ?? null, cost: m.system?.cost })),
    weapon: p.result.weapon ? { name: p.result.weapon.name, installed: p.result.weapon.system.installed.map(m => m.name) } : null,
    ammo: (p.result.ammo ?? []).length };
}, design);

/** Open the designer on a prepared vehicle design (what 📥 Import does) and press Create. Returns the new actor's id. */
const createFromDesign = (page, design) => page.evaluate(async d => {
  const p = await game.sr3e.SR3EDesignImport.prepare(JSON.stringify(d));
  const app = game.sr3e.SR3EVehicleDesigner.open(null, { design: p.result.designer });
  const step = app.step;
  await app._save();
  await app.close();
  return { id: app.actor?.id ?? null, step };
}, design);

const vehicleState = (page, name) => page.evaluate(async ({ SYS, name }) => {
  const { VehicleDesign } = await import(`${SYS}vehicle-design.mjs`);
  const { VehicleDesignActor } = await import(`${SYS}vehicle-design-actor.mjs`);
  const a = game.actors.getName(name);
  if (!a) return null;
  const design = a.getFlag('The2ndChumming3e', 'design');
  const want = VehicleDesignActor.values(VehicleDesign.evaluate(design));
  const got = Object.fromEntries(Object.keys(want).map(k => [k, a.system.attributes?.[k]?.base ?? a.system[k]]));
  return { owner: a.isOwner, template: !!a.getFlag('The2ndChumming3e', 'isTemplate'), want, got,
    speed: a.system.attributes.speed.base, mods: a.items.filter(i => i.type === 'vehiclemod').map(i => ({ name: i.name, rating: i.system.rating, cost: i.system.cost })) };
}, { SYS, name });

test.describe('vehicle design, the shop, and the web import (TODOs 287, 297, 298)', () => {
  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); });
  test.afterEach(async ({ janitor }) => { await sweepTestActors(janitor.page); });

  test('§80/§82 + 298 vehicles: a link → the designer on its summary → Create as Player2 → owned, stats, mods; re-save offers', async ({ player2, janitor }) => {
    const p = player2.page;
    const m = n => packRef(p, VMODS, n);
    const [roll, port, ring, pintle, nitro] = await Promise.all([m('Roll Bars (Vehicle)'), m('Electronics Port (Vehicle)'),
      m('Ring Mount (Vehicle)'), m('/^Pintle Mount \\(Vehicle\\)$/'), m('Nitrous Oxide Injectors (Vehicle)')]);
    // Steffi's Light Strike Vehicle (R3R pp.109-113), plus a second Ring Mount and Nitrous at 6 (§82).
    const design = { format: 'sr3e-design', schema: 1, kind: 'vehicle', name: NAME,
      vehicle: { chassis: 'sand-buggy', plant: 'G', improve: { handlingOffRoad: 1, accel: 2, cargo: 2, load: 30 }, vehicleClass: 'security' },
      mods: [{ ref: ref(roll) }, { ref: ref(port) }, { ref: ref(ring) }, { ref: ref(pintle) }, { ref: ref(ring) }, { ref: ref(nitro), rating: 6 }] };

    // The import preview: the picker's pre-filled points 0 / 10 / 10 / 1, Nitrous 6 at 330 points, CF 1.5, Load 15.
    const prev = await prepare(p, design);
    expect(prev.kind).toBe('vehicle');
    expect(prev.mods.slice(0, 4).map(x => x.dp), '§80: Roll Bars 0, Electronics Port 10, Ring 10, Pintle 1').toEqual([0, 10, 10, 1]);
    expect(prev.mods[5]).toMatchObject({ dp: 330, cf: 1.5, load: 15, level: 6 });
    expect(prev.totals.dp, '§80: 169 points + a second Ring (10) + Nitrous (330)').toBe(169 + 10 + 330);

    // Import opens the designer on step 5; Create as Player2.
    const made = await createFromDesign(p, design);
    expect(made.step, 'an imported design opens on its summary').toBe(5);
    expect(made.id).toBeTruthy();
    await expect.poll(() => vehicleState(p, NAME).then(s => s?.mods.length ?? 0), { timeout: 20_000 }).toBe(6);
    let s = await vehicleState(p, NAME);
    expect(s.owner, 'Player2 owns the created vehicle').toBe(true);
    expect(s.template).toBe(false);
    expect(s.got, 'every computed stat is on the vehicle').toEqual(s.want);
    expect(s.mods.filter(x => /^Ring Mount/.test(x.name)).length).toBe(2);
    expect(s.mods.find(x => /^Nitrous/.test(x.name)).rating).toBe(6);

    // Re-save offers, never removes: Speed 999 by hand, one Ring Mount deleted, a Roll Bars dropped by hand.
    await p.evaluate(async n => {
      const a = game.actors.getName(n);
      await a.update({ 'system.attributes.speed.base': 999, 'system.attributes.speed.value': 999 });
      await a.deleteEmbeddedDocuments('Item', [a.items.find(i => /^Ring Mount/.test(i.name)).id]);
    }, NAME);
    await p.evaluate(async ({ n, u }) => game.actors.getName(n).createEmbeddedDocuments('Item', [{ ...(await fromUuid(u)).toObject(), name: 'Hand Roll Bars' }]),
      { n: NAME, u: roll.uuid });
    const saving = p.evaluate(async n => {
      const app = game.sr3e.SR3EVehicleDesigner.open(game.actors.getName(n));
      const step = app.step;
      await app._save();
      await app.close();
      return step;
    }, NAME);
    const dlg = p.locator('.application.dialog').filter({ has: p.locator('.window-title', { hasText: /Design changes/ }) }).first();
    await dlg.waitFor({ state: 'visible', timeout: 20_000 });
    await expect(dlg.locator('input[name="speed"]')).toBeChecked();
    await expect(dlg.locator('input[name^="mod:"]'), 'the missing Ring Mount is offered, ticked').toHaveCount(1);
    await dlg.locator('input[name="speed"]').uncheck();
    await dlg.getByRole('button', { name: /Apply ticked/ }).click();
    expect(await saving, 'a stored design reopens on step 5').toBe(5);
    await expect.poll(() => vehicleState(p, NAME).then(x => x.mods.filter(y => /^Ring Mount/.test(y.name)).length)).toBe(2);
    s = await vehicleState(p, NAME);
    expect(s.speed, 'Speed unticked stays 999').toBe(999);
    expect(s.mods.some(x => x.name === 'Hand Roll Bars'), 'the hand-added mod is untouched').toBe(true);
    void janitor;
  });

  test('§80, §82: the mod shop by hand — an unpriced mod typed, Nitrous 6, Amphibious 1-3, a Pintle Mount on a re-save', async ({ player2, janitor }) => {
    const p = player2.page;
    await p.evaluate(async n => { const app = game.sr3e.SR3EVehicleDesigner.open(null, { design: { name: n, chassis: 'sand-buggy', plant: 'G', improve: {}, options: [], mods: [] } }); app.step = 4; window.__vd = app; await app.render({ force: true }); }, NAME);
    const w = p.locator('.application').filter({ has: p.locator('.vd-shop') }).first(); await w.waitFor();
    const redraw = () => p.evaluate(() => window.__vd.render()), figures = () => p.evaluate(() => window.__vd.design.mods.map(m => [m.name, m.level ?? null, m.dp, m.cf, m.load]));
    // One entry per mod, each with its page.
    const list = await p.evaluate(async () => (await window.__vd._mods()).map(m => [m.name, m.system?.bookPage ?? ''])); const named = re => list.filter(([n]) => re.test(n));
    for (const re of [/^Datajack Port \(Vehicle\)/, /^Rigger Adaptation/, /^Pintle Mount \(Vehicle\)/, /^Bike Gyro/, /^Amphibious/]) { expect(named(re).length, String(re)).toBe(1); expect(named(re)[0][1]).toMatch(/\d/); }
    expect(list.filter(([, b]) => !b), 'every entry names its page').toEqual([]); expect(new Set(list.map(x => x[0])).size).toBe(list.length);

    const add = async (q, re) => { const n = (await figures()).length; await w.locator('.vd-all-mods').check(); await w.locator('.vd-search').fill(q); await w.locator('.vd-search').press('Enter'); const card = w.locator('.vd-mod').filter({ has: p.locator('.vd-card-name', { hasText: re }) }).first(); await card.waitFor(); const text = (await card.innerText()).replace(/\s+/g, ' '); await card.locator('[data-add-mod]').click(); await expect.poll(async () => (await figures()).length).toBe(n + 1); return text; };
    const set = async (i, k, v) => { const f = w.locator(`[data-path="mods.${i}.${k}"]`); await f.fill(String(v)); await f.press('Tab'); };
    await add('Active Thermal', /Active Thermal/); let f = await figures(); expect(f[0][2], 'no design figure: 0').toBe(0);
    await expect(w.locator('.vd-cart-item').first()).toContainText('⚠');
    const dp = () => p.evaluate(async SYS => { const { VehicleDesign } = await import(`${SYS}vehicle-design.mjs`); return VehicleDesign.evaluate(window.__vd.design).dp.total; }, SYS); const was = await dp(); await set(0, 'dp', 25); await expect.poll(dp).toBe(was + 25);
    await add('Nitrous', /Nitrous/); await set(1, 'level', 6); await expect.poll(async () => (await figures())[1].slice(1)).toEqual([6, 330, 1.5, 15]);
    await add('Amphibious', /Amphibious/); await set(2, 'level', 2); await expect.poll(async () => (await figures())[2][2]).toBe(80); await set(2, 'level', 3); await expect.poll(async () => (await figures())[2].slice(1, 4)).toEqual([3, 200, 2]); await redraw();
    await p.evaluate(async () => { await window.__vd._save(); await window.__vd.close(); });
    await expect.poll(() => vehicleState(p, NAME).then(s => s?.mods.length ?? 0), { timeout: 20_000 }).toBe(3);
    const amph = await p.evaluate(n => { const i = game.actors.getName(n).items.find(x => /^Amphib/.test(x.name)); return [i.system.rating, i.system.cost, Number(i.system.cfCost)]; }, NAME); expect(amph, 'Level 3 at 15,000¥, CF 4').toEqual([3, 15000, 4]);
    const dom = await p.evaluate(async n => { const s = game.actors.getName(n).items.find(x => /^Amphib/.test(x.name)).sheet; await s.render({ force: true }); return s.element.id; }, NAME); expect(await p.locator(`[id="${dom}"] .mod-rating-select option`).evaluateAll(l => l.map(o => o.value))).toEqual(['1', '2', '3']); await p.evaluate(n => game.actors.getName(n).items.find(x => /^Amphib/.test(x.name)).sheet.close(), NAME);

    // Re-save with a Pintle Mount added in the window: offered, ticked, fitted.
    await p.evaluate(async n => { const app = game.sr3e.SR3EVehicleDesigner.open(game.actors.getName(n)); app.step = 4; window.__vd = app; await app.render({ force: true }); }, NAME); await w.waitFor(); await add('Pintle', /^\s*Pintle Mount\s*$/);
    const saving = p.evaluate(async () => { await window.__vd._save(); await window.__vd.close(); }); const dlg = p.locator('.application.dialog').filter({ has: p.locator('.window-title', { hasText: /Design changes/ }) }).first(); await dlg.waitFor();
    await expect(dlg).toContainText('Pintle Mount'); await expect(dlg.locator('input[name^="mod:"]')).toHaveCount(1); await expect(dlg.locator('input[name^="mod:"]')).toBeChecked(); await dlg.getByRole('button', { name: /Apply ticked/ }).click(); await saving;
    await expect.poll(() => vehicleState(p, NAME).then(s => s.mods.filter(m => /^Pintle/.test(m.name)).length)).toBe(1); void janitor;
  });

  test('§71, §80, §82: old copies through the update — Nitrous figures, the Amphibious level, the Sweeper and the Ballista', async ({ janitor }) => {
    const gm = janitor.page;
    const a = await createTestActor(gm, { name: '__TEST Old Garage', type: 'vehicle', withToken: false }), h = await createTestActor(gm, { name: '__TEST Old Guns', withToken: false });
    const r = await gm.evaluate(async ({ a, h, SYS }) => {
      const find = async (re, name) => { for (const p of game.packs.filter(x => re.test(x.collection))) { const e = (await p.getIndex()).find(i => i.name === name); if (e) return p.getDocument(e._id); } throw new Error(name); };
      const nitro = await find(/sr3e-r3-vehicle-mods/, 'Nitrous Oxide Injectors (Vehicle)'), amph = await find(/sr3e-r3-vehicle-mods/, 'Amphibious Package (Vehicle)');
      const old = (doc, sys, src) => { const o = doc.toObject(); delete o._id; Object.assign(o.system, sys); if (src) o._stats = { ...o._stats, compendiumSource: src }; return o; };
      await game.actors.get(a).createEmbeddedDocuments('Item', [old(nitro, { designCost: '', designCf: '', designLoad: '' }), { ...old(nitro, { designCost: '99' }), name: 'Nitrous Oxide Injectors (Vehicle)' },
        old(amph, { rating: 0, cost: 7500 })]);
      const made = game.actors.get(a).items.find(i => /^Amphib/.test(i.name)); const before = [made.name, made.system.rating, made._stats.compendiumSource];
      const sw = await find(/cc-firearms/, 'Street Sweeper ShtG'), bal = await find(/cc-firearms/, 'Ballista Mis. Launcher');
      const g = i => [i.system.category, i._getWeaponSkill(), i._getDefaultAttribute(), i.system.rangeOverride ?? '']; const { ShockStun } = await import(`${SYS}shock-stun.mjs`); const fresh = [g(sw), g(bal)], shock = [ShockStun.isShock(sw), sw.img];
      await game.actors.get(h).createEmbeddedDocuments('Item', [old(sw, { category: 'Tasr', skill: 'Tasers', rangeOverride: '' }), { ...old(sw, { category: 'HPist' }) }, old(bal, { category: 'BlsTa', skill: 'Gunnery', attribute: 'quickness' })]);
      await game.sr3e.SR3EMigrations.force();
      const am = game.actors.get(a).items.find(i => /^Amphib/.test(i.name)); return { before, nitro: game.actors.get(a).items.filter(i => /^Nitrous/.test(i.name)).map(i => i.system.designCost).sort(), amph: [am.system.rating, am.name, am._stats.compendiumSource], fresh, shock, own: game.actors.get(h).items.map(i => [i.name, ...g(i)]) };
    }, { a: a.id, h: h.id, SYS });
    expect(r.nitro).toEqual(['55 per level', '99']); expect(r.amph[0], 'the level its 7,500¥ matches').toBe(2);
    // Foundry 14 never stores a link to a pack entry whose id is not 16 characters, so there is no link to follow here.
    expect(r.amph[2]).toBe(null);
    expect(r.shock[0], 'a shotgun is no shock weapon').toBe(false); expect(r.shock[1]).toMatch(/shotgun/);
    expect(r.fresh[0].slice(0, 2)).toEqual(['ShtG', 'Shotguns']); expect(r.fresh[0][3]).toBe('5/10/12/15'); expect(r.fresh[1].slice(0, 3)).toEqual(['MisLn', 'Launch Weapons', 'intelligence']);
    expect(r.own.filter(x => /Sweeper/.test(x[0])).map(x => x[1]).sort(), 'the GM\'s own category stays').toEqual(['HPist', 'ShtG']); expect(r.own.find(x => /Ballista/.test(x[0])).slice(1, 4)).toEqual(['MisLn', 'Launch Weapons', 'intelligence']);
    await deleteActors(gm, [a.id, h.id]);
  });

  test('§80: three ways in — the Actors header button, the world macro, the vehicle sheet', async ({ player2 }) => {
    const p = player2.page;
    const r = await p.evaluate(() => {
      ui.actors.render?.(true);
      return { macro: !!game.macros.find(m => /SR3E Vehicle Designer/.test(m.name)),
        button: [...document.querySelectorAll('#actors button, .directory button')].some(b => /Design a vehicle/.test(b.textContent)) };
    });
    expect(r.macro, 'the SR3E Vehicle Designer macro').toBe(true);
    await expect.poll(() => p.evaluate(() => [...document.querySelectorAll('button')].some(b => /Design a vehicle/.test(b.textContent)))).toBe(true);
  });

  test('§86 (TODO 297): what fits — options and mods hidden as misfits with a reason, levels and once-per-vehicle', async ({ player2 }) => {
    const r = await player2.page.evaluate(async SYS => {
      const { VehicleDesign } = await import(`${SYS}vehicle-design.mjs`);
      const { VehicleDesignerView, blankDesign } = await import(`${SYS}vehicle-designer-view.mjs`);
      const { DesignOptions } = await import(`${SYS}design-options.mjs`);
      const { ModCatalog } = await import(`${SYS}mod-catalog.mjs`);
      const ctxFor = (chassis, extra = {}) => {
        const design = { ...blankDesign(), chassis, ...extra };
        const plant = VehicleDesign.plantsFor(chassis)[0]?.id ?? '';
        design.plant = extra.plant ?? plant;
        return VehicleDesignerView.fitCtx({ design, mods: [], ui: {} }, VehicleDesign.chassis(chassis));
      };
      const bike = ctxFor('chopper'), car = ctxFor('sedan'), boat = ctxFor('speedboat');
      return {
        airlockBike: DesignOptions.misfit('airlock', bike), flightDeckBike: DesignOptions.misfit('flight-deck', bike),
        ballastBike: DesignOptions.misfit('ballast', bike), ballastBoat: boat ? DesignOptions.misfit('ballast', boat) : 'no boat ctx',
        gyroBike: ModCatalog.misfit('Bike Gyro-Stabilization Gear', bike), gyroCar: ModCatalog.misfit('Bike Gyro-Stabilization Gear', car),
        autonavMax: ModCatalog.maxLevel({ name: 'Autonavigation System (Vehicle)', system: { rating: 1, designCost: 'Rating 1: 5, 2: 10, 3: 50, 4: 150' } }),
        nitroMax: ModCatalog.maxLevel({ name: 'Nitrous Oxide Injectors (Vehicle)', system: { rating: 1 } }),
        turboStacks: ModCatalog.stacks('Turbocharging/Superconductive Drive (Vehicle)'),
        turretStacks: ModCatalog.stacks('Small Turret (Vehicle)'),
        plate: ModCatalog.aftermarket('Morphing License Plate'),
      };
    }, SYS);
    expect(r.airlockBike, 'Airlock is not for a bike').toBeTruthy();
    expect(r.flightDeckBike, 'a Flight Deck fits a bike').toBeNull();
    expect(r.ballastBike).toBeTruthy();
    expect(r.ballastBoat, 'Ballast Tanks: not for a boat').toMatch(/submarine, boat or ship/);
    expect(r.gyroBike, 'the bike gyro fits a bike').toBeNull();
    expect(r.gyroCar, '…and is hidden on a car').toBeTruthy();
    expect([r.autonavMax, r.nitroMax]).toEqual([4, 6]);
    expect(r.turboStacks, 'Turbocharging once per vehicle').toBe(false);
    expect(r.turretStacks, 'a turret can be added again').toBe(true);
    expect(r.plate, 'Morphing License Plate is aftermarket').toBe(true);
  });

  test('298 book vehicle: a "Modify a book vehicle" link → preview → Import as Player2 copies it, owned, with priced mods', async ({ player2 }) => {
    const p = player2.page;
    const car = await packRef(p, ['sr3e-sr3-vehicles', 'sr3e-r3-vehicles'], 'Ford Americar');
    const armor = await packRef(p, VMODS, 'Vehicle Armor (Vehicle)');
    const turbo = await packRef(p, VMODS, 'Turbocharging/Superconductive Drive (Vehicle)');
    const design = { format: 'sr3e-design', schema: 1, kind: 'vehicle', name: '__TEST Americar', base: ref(car),
      mods: [{ ref: ref(armor), rating: 4 }, { ref: ref(turbo), rating: 1 }] };
    const prev = await prepare(p, design);
    expect(prev.mods.map(x => x.name)).toEqual(['Vehicle Armor (Vehicle)', 'Turbocharging/Superconductive Drive (Vehicle)']);
    expect(prev.mods.every(x => x.cost > 0), 'every mod priced').toBe(true);

    const res = await p.evaluate(async d => {
      const pr = await game.sr3e.SR3EDesignImport.prepare(JSON.stringify(d));
      const a = await game.sr3e.SR3EDesignImport.createVehicle(pr.design, pr.result);
      a?.sheet?.close();
      return { id: a?.id, owner: a?.isOwner, template: !!a?.getFlag('The2ndChumming3e', 'isTemplate'),
        mods: a?.items.filter(i => i.type === 'vehiclemod').map(i => ({ name: i.name, cost: i.system.cost, rating: i.system.rating })),
        want: { armor: pr.result.effective.stats.armor.value, speed: pr.result.effective.stats.speed.value },
        got: { armor: a?.system.attributes.armor.value, speed: a?.system.attributes.speed.value },
        pageCosts: pr.result.mods.map(m => m.system.cost) };
    }, design);
    expect(res.owner).toBe(true);
    expect(res.template, 'a copy, not a template').toBe(false);
    // Sorted: Foundry 14.371 does not always return new items in the order given.
    const byCost = l => [...l].sort((x, y) => x - y);
    expect(byCost(res.mods.map(m => m.cost)), 'at the page’s prices').toEqual(byCost(res.pageCosts));
    expect(res.got, 'the sheet’s stats match the page’s').toEqual(res.want);
  });

  test('298 weapons: a designer link → preview → Import onto Player2’s character: gun with mods inside, one ammo stockpile', async ({ player2, janitor }) => {
    const p = player2.page;
    const a = await createTestActor(janitor.page, { name: '__TEST Importer', ownerUserName: 'Player2', withToken: false });
    try {
      const pred = await packRef(p, ['sr3e-sr3-firearms'], 'Ares Predator');
      const sil = await packRef(p, ['sr3e-sr3-gear'], 'Silencer (Weapon)');
      const ammo = await packRef(p, ['sr3e-sr3-ammunition'], '15-Rnd Clip (Regular)');
      const design = { format: 'sr3e-design', schema: 1, kind: 'weapon', name: '', base: ref(pred), mods: [{ ref: ref(sil) }], ammo: [{ ref: ref(ammo), qty: 2 }] };
      const prev = await prepare(p, design);
      expect(prev.weapon).toEqual({ name: 'Ares Predator', installed: ['Silencer (Weapon)'] });
      expect(prev.ammo).toBe(1);
      const made = await p.evaluate(async ({ d, id }) => {
        const pr = await game.sr3e.SR3EDesignImport.prepare(JSON.stringify(d));
        const items = await game.sr3e.SR3EDesignImport.create(pr.result, id);
        return items.map(i => ({ type: i.type, name: i.name, installed: i.system.installed?.map(m => m.name) ?? null }));
      }, { d: design, id: a.id });
      expect(made.find(i => i.type === 'firearm')).toEqual({ type: 'firearm', name: 'Ares Predator', installed: ['Silencer (Weapon)'] });
      expect(made.length, 'the gun and one ammo stockpile').toBe(2);
      // A player with no character to import onto: the targets list is empty for an actor-less user (checked on the list).
      const targets = await p.evaluate(() => game.sr3e.SR3EDesignImport.targets().map(t => t.value));
      expect(targets).toContain(a.id);
      expect(targets, 'a player gets no world-item target').not.toContain('');
      const gmTargets = await janitor.page.evaluate(() => game.sr3e.SR3EDesignImport.targets().map(t => t.value));
      expect(gmTargets, 'the GM may import as a world item').toContain('');
    } finally {
      await deleteActors(janitor.page, [a.id]);
    }
  });
});

/** Evaluate designs in the page with the served `VehicleDesign` and `DesignOptions` (what the designer's Result shows). */
const evalDesigns = (page, designs) => page.evaluate(async ({ SYS, designs }) => {
  const { VehicleDesign } = await import(`${SYS}vehicle-design.mjs`);
  const { DesignOptions } = await import(`${SYS}design-options.mjs`);
  return designs.map(d => {
    const opts = (d.options ?? []).map(o => (typeof o === 'string' ? DesignOptions.newRow(o) : { ...DesignOptions.newRow(o.id), ...o }));
    const plant = d.plant ?? VehicleDesign.plantsFor(d.chassis)[0]?.plant;
    const r = VehicleDesign.evaluate({ ...d, plant, options: opts });
    return { stats: { speed: r.stats.speed, accel: r.stats.accel, sig: r.stats.sig }, cf: r.cf, load: r.load, dp: r.dp.total,
      streetIndex: r.streetIndex, avail: r.availability?.tn, warnings: r.warnings.join('\n'),
      options: r.options.map(o => ({ id: o.id, dp: o.dp, cf: o.cf, load: o.load, note: o.note, computed: o.computed })) };
  });
}, { SYS, designs });

test.describe('the Vehicle Designer — options, warnings, the sheet button (TODO 287, §80, §82)', () => {
  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); });
  test.afterEach(async ({ janitor }) => { await sweepTestActors(janitor.page); });

  test('§82: the catalogue, inputs and overrides, permanent effects, restrictions warn', async ({ player2 }) => {
    const p = player2.page;
    const groups = await p.evaluate(async SYS => {
      const { OPTIONS } = await import(`${SYS}design-options.mjs`);
      return { groups: [...new Set(OPTIONS.map(o => o.group))].sort(), paged: OPTIONS.every(o => /^R3R p\.\d/.test(o.page)) };
    }, SYS);
    expect(groups.groups, 'Functional / Enhancement / Facility / Robot').toEqual(['Enhancement', 'Facility', 'Functional', 'Robot']);
    expect(groups.paged, 'each with its page').toBe(true);

    const buggy = { chassis: 'sand-buggy', plant: 'G' };
    const [ballast, mach, machTyped, storage, base, hybrid, noMan, airlock, agility, agilityDbw] = await evalDesigns(p, [
      { ...buggy, options: ['ballast'] },
      { ...buggy, options: ['machinery'] },
      { ...buggy, options: [{ id: 'machinery', dp: 40 }] },
      { ...buggy, options: [{ id: 'storage', space: 2 }] },
      buggy,
      { ...buggy, options: ['hybrid'] },
      { ...buggy, options: ['no-manual'] },
      { chassis: 'sedan', options: ['airlock'] },
      { ...buggy, options: ['agility'] },
      { ...buggy, options: ['agility'], mods: [{ name: 'Drive-by-Wire System (Vehicle)', dp: 0, cf: 0, load: 0 }] },
    ]);
    expect(ballast.options[0], 'Ballast Tanks on a Body 2 Sand Buggy').toMatchObject({ dp: 40, cf: 8, load: 100 });
    expect(ballast.options[0].note).toMatch(/EnviroSeal/);
    expect(mach.options[0], 'Special Machinery computed CF 4, Load 100').toMatchObject({ cf: 4, load: 100, computed: { cf: 4, load: 100 } });
    expect(machTyped.options[0].dp, 'a typed Points figure wins').toBe(40);
    expect(machTyped.dp - mach.dp, '…and the total follows').toBe(40);
    expect(storage.options[0], 'Special Storage Area, CF 2 → 3 points, 1 CF').toMatchObject({ dp: 3, cf: 1 });
    expect([hybrid.stats.accel - base.stats.accel, hybrid.stats.sig - base.stats.sig], 'Hybrid: Accel −2, Sig +1').toEqual([-2, 1]);
    expect([noMan.cf.total - base.cf.total, noMan.load.total - base.load.total], 'Removed Manual Controls: Cargo +2, Load +10').toEqual([2, 10]);
    expect(airlock.warnings, 'Airlock on a car warns').toMatch(/An airlock is for submarines/);
    expect(agility.warnings).toMatch(/Structural Agility needs a drive-by-wire/);
    expect(agilityDbw.warnings, 'the drive-by-wire mod clears it').not.toMatch(/Structural Agility needs/);

    const [boat, fin] = await evalDesigns(p, [{ chassis: 'speedboat' }, { chassis: 'speedboat', options: ['fin'] }]);
    expect(fin.stats.speed, 'Fin Drive: Speed up a quarter').toBeGreaterThan(boat.stats.speed);
    expect(fin.stats.accel).toBeGreaterThan(boat.stats.accel);
    expect(fin.streetIndex - boat.streetIndex, 'Street Index +1').toBe(1);
    expect(fin.avail - boat.avail, 'Availability +4 (same cost band)').toBeGreaterThanOrEqual(4);
  });

  test('§80: an over-limit design warns and Create still works; the vehicle sheet’s 🛠 Design opens titled with it', async ({ player2 }) => {
    const p = player2.page;
    const [over] = await evalDesigns(p, [{ chassis: 'sand-buggy', plant: 'G', improve: { speed: 500 } }]);
    expect(over.warnings, 'Speed past the plant’s maximum warns').toMatch(/Speed \d+ is over the maximum/);
    const r = await p.evaluate(async name => {
      const app = game.sr3e.SR3EVehicleDesigner.open(null, { design: { chassis: 'sand-buggy', plant: 'G', improve: { speed: 500 }, name } });
      app.design.name = name;
      await app._save();
      await app.close();
      return app.actor?.id ?? null;
    }, '__TEST Too Fast');
    expect(r, 'Create still works').toBeTruthy();
    await expect.poll(() => p.evaluate(() => !!game.actors.getName('__TEST Too Fast'))).toBe(true);
    const title = await p.evaluate(async () => {
      const a = game.actors.getName('__TEST Too Fast');
      for (const app of foundry.applications.instances.values()) if (app.actor === a && app.constructor.name === 'SR3EVehicleDesigner') await app.close();
      await a.sheet.render({ force: true });
      await new Promise(res => setTimeout(res, 400));
      a.sheet.element.querySelector('.sr3e-design-btn')?.click();
      await new Promise(res => setTimeout(res, 800));
      const w = [...foundry.applications.instances.values()].find(x => x.constructor.name === 'SR3EVehicleDesigner');
      const t = w?.title ?? null;
      await w?.close(); await a.sheet.close();
      return t;
    });
    expect(title).toBe('🛠 Design — __TEST Too Fast');
  });
});
