/**
 * Prices by formula, outfits that add up, weight plus Body, and the top-only Rangefinder — LIVE-CHECKS.md §264.
 * The rules are unit-tested (book-formulas, armor-outfits, carried-load, item-mods); this is what only a client shows.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, closeDialogs } from './foundry.mjs';
import { packRef, giveItems, install, installedOf, recordNotes, notes } from './mods.mjs';

const NAME = '__TEST Price Reader', BIKE = '__TEST Price Bike';

test.describe('💴 prices by formula and corrected gear (§264)', () => {
  let created = [];
  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); created = []; });
  test.afterEach(async ({ janitor }) => {
    await janitor.page.evaluate(() => { for (const a of foundry.applications.instances.values()) if (a.document?.name?.startsWith?.('__TEST') || a.document?.parent?.name?.startsWith?.('__TEST')) a.close(); });
    await closeDialogs(janitor.page);
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
  });

  const make = async (gm, system = {}) => { const a = await createTestActor(gm, { name: NAME, ownerUserName: 'Player2', withToken: false, system: { nuyen: 90000, ...system } }); created.push(a.id); return a; };
  const give = async (gm, list) => { const uuids = []; for (const [packs, n] of list) uuids.push((await packRef(gm, packs, n)).uuid); return giveItems(gm, NAME, uuids); };
  const read = (gm, id, ...keys) => gm.evaluate(({ n, id, keys }) => { const s = game.actors.getName(n).items.get(id).system; return keys.map(k => Number(foundry.utils.getProperty(s, k))); }, { n: NAME, id, keys });

  test('the item sheet: Mp typed into Memory (Varies) sets Cost and Essence; Alpha is charged once', async ({ janitor }) => {
    const gm = janitor.page; await make(gm);
    const [id] = await give(gm, [['sr3e-sr3-cyberware', 'Memory (Varies)']]);
    await gm.evaluate(({ n, id }) => game.actors.getName(n).items.get(id).sheet.render(true), { n: NAME, id });
    const box = gm.locator('.book-formula-input');
    const type = v => box.evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, String(v));
    await box.waitFor();
    await type(300);
    await expect.poll(() => read(gm, id, 'cost', 'essenceCost')).toEqual([45000, 1]);
    // Alpha: cost ×2, Essence ×0.8 (SR3 p.296).
    await gm.evaluate(({ n, id }) => { const s = game.actors.getName(n).items.get(id).sheet.element.querySelector('select[name="system.grade"], .grade-select, select[data-field="grade"]'); s.value = [...s.options].find(o => /^alpha/i.test(o.value) || /^alpha/i.test(o.textContent)).value; s.dispatchEvent(new Event('change', { bubbles: true })); }, { n: NAME, id });
    await expect.poll(() => read(gm, id, 'cost', 'essenceCost')).toEqual([90000, 0.8]);
    await type(150);
    await expect.poll(() => read(gm, id, 'cost', 'essenceCost')).toEqual([45000, 0.4]);
  });

  test('Buy gear: a formula box for Builtin Device, a Level for the retinal scanner and the tracker rounds', async ({ janitor }) => {
    const gm = janitor.page; await make(gm);
    await gm.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); for (let i = 0; i < 50 && !a.sheet.element; i++) await new Promise(r => setTimeout(r, 100)); a.sheet.element.querySelector('.wound-actions [data-action="buyGear"]').click(); }, NAME);
    const d = gm.locator('.application.dialog').filter({ has: gm.locator('#sr-buy-route') }).last(); await d.waitFor();
    const pick = async (q, re) => { await d.locator('#sr-buy-search').fill(q); const h = d.locator('.sr-buy-hit', { hasText: re }).first(); await h.waitFor({ state: 'attached', timeout: 40_000 }); await h.evaluate(e => e.click()); };
    const shown = id => d.locator(id).evaluate(e => getComputedStyle(e).display !== 'none');
    const value = id => d.locator(id).inputValue();
    const level = v => d.locator('#sr-buy-level').evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); e.dispatchEvent(new Event('input', { bubbles: true })); }, v);

    await pick('Builtin Device', /Builtin Device/);
    expect(await shown('#sr-buy-formula-row')).toBe(true);
    await d.locator('#sr-buy-formula').evaluate(e => { e.value = '1500'; e.dispatchEvent(new Event('input', { bubbles: true })); });
    expect(await value('#sr-buy-cost')).toBe('6000');

    await pick('Scanner Retinal', /Retinal/);
    expect(await shown('#sr-buy-formula-row')).toBe(false);
    expect(await shown('#sr-buy-level-row')).toBe(true);
    await level('4');
    expect([await value('#sr-buy-cost'), await value('#sr-buy-tn'), await value('#sr-buy-time')]).toEqual(['4000', '6', '72']);

    await pick('Credstick Reader', /Rating 6\+/);
    expect(await d.locator('#sr-buy-avail-note').innerText()).toMatch(/prints Restricted/);

    await pick('Tracker Rnds', /Tracker Rnds \(Standard\)/);
    await level('3');
    expect(await value('#sr-buy-cost')).toBe('900');
  });

  test('a Restricted reader says so in the shop, on its sheet and in the gear list, never 0¥; a single round keeps its half nuyen (Matrix p.169, CC p.39)', async ({ janitor }) => {
    const gm = janitor.page; await make(gm);
    const [reader, round] = await give(gm, [[['sr3e-mat-gear'], 'Credstick Reader Rating 6+'], [['sr3e-cc-ammunition'], 'Stun Rnds (1)']]);
    const seen = await gm.evaluate(async ({ n, reader, round }) => {
      const a = game.actors.getName(n), i = a.items.get(reader);
      await i.sheet.render({ force: true }); await a.sheet.render({ force: true });
      const flat = e => (e?.textContent ?? '').replace(/\s+/g, ' ');
      const out = { sheet: flat(i.sheet.element), row: flat(a.sheet.element.querySelector(`.item-row[data-item-id="${reader}"]`)), round: a.items.get(round).system.cost };
      await i.sheet.close(); await a.sheet.close(); return out;
    }, { n: NAME, reader, round });
    expect(seen.sheet).toContain('Restricted in the book');
    expect(seen.row).toContain('Restricted'); expect(seen.row).not.toContain('0¥');
    expect(seen.round).toBe(2.5);
  });

  test('an entry opened from the compendium is still listed once in the shop', async ({ janitor }) => {
    const r = await janitor.page.evaluate(async () => {
      const p = game.packs.get('The2ndChumming3e.sr3e-cc-melee'), row = [...p.index].find(e => e._id && e.name === 'Katar');
      await p.getDocument(row._id);
      const { SR3EPurchase } = await import('/systems/The2ndChumming3e/scripts/SR3EPurchase.js');
      return (await SR3EPurchase.loadGearIndex()).filter(e => e.name === 'Katar').map(e => e.uuid);
    });
    expect(r).toHaveLength(1); expect(r[0]).toContain('sr3e-cc-melee');
  });

  test('worn: the Dallas pieces add up as one outfit, and heavy security armor weighs 13 + Body', async ({ janitor }) => {
    const gm = janitor.page; await make(gm, { attributes: { body: { base: 6, value: 6 } } });
    const cc = ['sr3e-cc-armor'], sr = ['sr3e-sr3-armor'];
    const [shirt, slacks, vest, jacket, heavy] = await give(gm, [[cc, 'Armante "Dallas" Shirt'], [cc, 'Armante "Dallas" Slacks'], [cc, 'Armante "Dallas" Vest'], [sr, 'Armor Jacket'], [sr, 'Heavy Security Armor']]);
    const wear = ids => gm.evaluate(async ({ n, all, ids }) => {
      const a = game.actors.getName(n);
      await a.updateEmbeddedDocuments('Item', all.map(i => ({ _id: i, 'flags.The2ndChumming3e.worn': ids.includes(i) })));
      const w = game.sr3e.SR3EActor.armorRatings(a).worn; return [w.ballistic, w.impact, w.pieces.length];
    }, { n: NAME, all: [shirt, slacks, vest, jacket, heavy], ids });
    expect((await wear([shirt])).slice(0, 2), 'a lone .75 shirt rounds down').toEqual([0, 0]);
    expect(await wear([shirt, slacks, vest])).toEqual([2, 0, 1]);
    expect(await wear([shirt, slacks, vest, jacket])).toEqual([6, 3, 2]);
    const weigh = () => gm.evaluate(async ({ n, id }) => { const a = game.actors.getName(n); const { ArmorMods } = await import('/systems/The2ndChumming3e/scripts/data/armor-mods.mjs'); return [ArmorMods.weight(a.items.get(id), a.system.attributes.body.value), a.system.attributes.body.value]; }, { n: NAME, id: heavy });
    const [kg, body] = await weigh();
    expect(kg).toBe(13 + body);
  });

  test('a Rangefinder takes the top mount and warns when it is held; a bike gyro is a quarter of the bike', async ({ janitor }) => {
    const gm = janitor.page; await make(gm);
    const [gun] = await give(gm, [[['sr3e-sr3-firearms'], '/^AK-97$/']]);
    await recordNotes(gm);
    await install(gm, NAME, gun, (await packRef(gm, ['sr3e-sr3-gear'], 'Imaging Scope (Low-Light) (Weapon)').catch(() => packRef(gm, ['sr3e-sr3-gear'], '/^Imaging Scope.*low/i'))).uuid);
    await notes(gm);
    await install(gm, NAME, gun, (await packRef(gm, ['sr3e-cc-gear'], '/^Rangefinder/')).uuid);
    const said = (await notes(gm)).map(n => n.msg).join(' | ');
    expect((await installedOf(gm, NAME, gun)).length, 'warned, not refused').toBe(2);
    expect(said).toMatch(/top/i);
    const bike = await createTestActor(gm, { name: BIKE, type: 'vehicle', withToken: false, system: { cost: 12000, vehicleType: 'bike' } }); created.push(bike.id);
    const [g] = await giveItems(gm, BIKE, [(await packRef(gm, ['sr3e-r3-vehicle-mods'], '/^Bike Gyro-Stab/')).uuid]);
    await expect.poll(() => gm.evaluate(({ n, g }) => Number(game.actors.getName(n).items.get(g).system.cost), { n: BIKE, g })).toBe(3000);
  });

  test('the Rangefinder and the standard Quick Draw Holster weigh 1 from the installed pack (CC p.33)', async ({ janitor }) => {
    const gm = janitor.page; await make(gm);
    const ids = await give(gm, [[['sr3e-cc-gear'], '/^Rangefinder/'], [['sr3e-cc-gear'], '/^Quick Draw Holster \\(Stand/']]);
    expect(ids).toHaveLength(2);
    for (const id of ids) expect(await read(gm, id, 'weight')).toEqual([1]);
  });

  test('the added vehicles and the Steel Lynx page are in the installed packs (§263)', async ({ janitor }) => {
    const got = await janitor.page.evaluate(async () => {
      const out = {};
      for (const p of game.packs.filter(p => /vehicle|drone/.test(p.metadata.name) && ['Actor', 'Item'].includes(p.documentName))) {
        for (const e of (await p.getDocuments()).filter(d => /Redball Express|D\.? ?J\.? Locker|Steel Lynx/i.test(d.name))) out[`${p.metadata.name}: ${e.name}`] = String(e.system.bookPage ?? e.system.page ?? e.system.source ?? '');
      }
      return out;
    });
    console.log('VEH', JSON.stringify(got));
    expect(Object.keys(got).join()).toMatch(/Redball Express/); expect(Object.keys(got).join()).toMatch(/Locker/);
    expect(Object.entries(got).filter(([k]) => /r3.*Steel Lynx/.test(k)).map(([, v]) => v).join()).toMatch(/175/);
  });
});
