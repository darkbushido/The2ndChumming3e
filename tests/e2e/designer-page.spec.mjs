/**
 * 🛠 The web gear designer on its own page — LIVE-CHECKS.md §§96, 197, 199. No Foundry client: the page is built and served from this
 * checkout. A gun from a frame (CC p.78's Thunderer), the underbarrel launcher's hint, the vehicle gyro's price, load and points.
 */
import { test, expect } from '@playwright/test';
import { startDesigner, designLink, settled } from './designer-server.mjs';

let server;
test.beforeAll(async () => { server = await startDesigner(); });
test.afterAll(() => server?.stop());

const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const open = async (page, url = server.url) => { await page.goto(url); await settled(page); };

test('a gun from a frame: the Thunderer\'s points, price, FCU and recoil, and the link brings it back (CC pp.74-78)', async ({ page, context }) => {
  await open(page);
  const root = page.locator('#weapon-root');
  await root.locator('[data-wframe-start]').click(); await settled(page);
  await root.locator('[data-wf-frame]').selectOption('shotgun'); await settled(page);
  const tick = async (kind, id) => { await root.locator(`[data-wf-${kind}="${id}"]`).check(); await settled(page); };
  const pick = async (id, v) => { await root.locator(`[data-wf-choice="${id}"]`).selectOption(v); await settled(page); };
  const level = async (id, v) => { const i = root.locator(`[data-wf-level="${id}"]`); await i.fill(String(v)); await i.press('Tab'); await settled(page); };
  const chips = async r => Object.fromEntries(await r.locator('.vd-chip').evaluateAll(l => l.map(c => [c.querySelector('span')?.textContent.trim(), c.querySelector('b')?.textContent.trim()])));

  await tick('opt', 'ammoLoading'); await pick('ammoLoading', 'clip');
  await tick('opt', 'firingMode'); await pick('firingMode', 'SA/BF');
  await tick('opt', 'heavyBarrel'); await tick('opt', 'increasedPower'); await level('increasedPower', 2);
  await tick('opt', 'selectableClip'); await tick('opt', 'metahumanDesign');
  let c = await chips(root); console.log('ZHALF', JSON.stringify(c));
  expect([c['Design Points'], c['FCU left']]).toEqual(['475', '0.25 of 2.5']);

  await tick('opt', 'improvedAmmoCapacity'); await level('improvedAmmoCapacity', 10);
  await tick('mod', 'foregrip'); await tick('mod', 'shockHipPads');
  c = await chips(root); console.log('ZFULL', JSON.stringify(c));
  expect([c['Design Points'], c['Price (DPV × 5)'], c.RC]).toEqual(['585', '2,925¥', '3']);

  const link = await designLink(page), second = await context.newPage();
  await open(second, link);
  expect(await chips(second.locator('#weapon-root')), 'a fresh tab shows the same gun').toEqual(c);
  await second.close();

  await tick('mod', 'fullAuto');
  const warn = flat(await root.innerText()); console.log('ZWARN', warn.match(/⚠[^⚠]{0,160}/g));
  expect(warn).toMatch(/Full-Auto[^⚠]*(cannot|made after|not .*design)/i);
});

test('an underbarrel grenade launcher: hidden with its reason below an assault rifle, listed on one (house rule, SR3 p.277)', async ({ page }) => {
  // No pack ships one, so the catalogue gets a made-up row.
  const REF = 'test/launcher', NAME = 'Underbarrel Grenade Launcher (Weapon)';
  await page.route('**/catalogue.json', async route => {
    const res = await route.fetch(), cat = await res.json();
    const bipod = Object.values(cat.items).find(i => i.name === 'Bipod (Weapon)');
    cat.items[REF] = { ...structuredClone(bipod), _id: 'test0launcher000', name: NAME, system: { ...bipod.system, modifiers: [], cost: 1000 } };
    await route.fulfill({ response: res, json: cat });
  });
  await open(page);
  const cat = await page.evaluate(async () => { const c = await (await fetch('catalogue.json')).json(); const first = k => Object.entries(c.items).find(([, i]) => i.kind === 'firearm' && i.system.category === k && !(i.system.installed ?? []).some(m => /under/i.test(m.system?.mount ?? '')) && !/grip|under|launcher|bayonet/i.test(i.system.accessories ?? ''))?.[0]; return Object.fromEntries(['SMG', 'ShtG', 'HPist', 'SptR', 'AsRf', 'LMG'].map(k => [k, first(k)])); });
  const root = page.locator('#weapon-root'), card = root.locator('.vd-mod', { hasText: 'Underbarrel Grenade Launcher' });
  for (const [cls, ref] of Object.entries(cat)) {
    await open(page, `${server.url}?${cls}`);
    await page.evaluate(() => localStorage.clear()); await open(page, `${server.url}?${cls}`);
    await root.locator('[data-wstep="1"]').first().click(); await settled(page);
    for (const chip of await root.locator('.vd-type').all()) { if (await root.locator(`[data-wbase="${ref}"]`).count()) break; if (await chip.getAttribute('data-wframe-start')) continue; await chip.click(); await settled(page); }
    await root.locator(`[data-wbase="${ref}"]`).click(); await settled(page);
    await root.locator('[data-wstep="2"]').first().click(); await settled(page);
    const find = async () => { const q = root.locator('.vd-wsearch'); await q.fill('Underbarrel Grenade'); await q.press('Enter'); await settled(page); };
    await find();
    if (['AsRf', 'LMG'].includes(cls)) {
      await expect(card, `${cls}: listed`).toHaveCount(1); expect(await card.locator('.vd-amber').count(), `${cls}: no reason`).toBe(0);
      continue;
    }
    await expect(card, `${cls}: hidden`).toHaveCount(0);
    await root.locator('.vd-wall-mods').check(); await settled(page); await find();
    await expect(card).toHaveCount(1); await expect(card).toHaveClass(/vd-misfit/);
    expect(flat(await card.innerText()), cls).toMatch(cls === 'HPist' ? /is a pistol — one barrel and one top mount, no underbarrel/ : /smaller than an assault rifle — no underbarrel grenade launcher/);
    if (cls === 'SMG') { await card.locator('[data-wadd-mod]').click(); await settled(page); await expect(root.locator('.vd-cart-name', { hasText: 'Underbarrel Grenade Launcher' })).toHaveCount(1); }
  }
});

test('vehicle gyro-stabilization: 1,000¥, 15 Design Points a level, load = rating + 24 kg (R3 p.142)', async ({ page }) => {
  await open(page);
  await page.locator('[data-kind="vehicle"]').click(); await settled(page);
  const root = page.locator('#vehicle-root');
  await root.locator('[data-chassis]').first().click(); await settled(page);
  if (await root.locator('[data-plant]').count()) { await root.locator('[data-plant]').first().click(); await settled(page); }
  await root.locator('[data-step="4"]').first().click(); await settled(page);
  const q = root.locator('.vd-search, .vd-msearch').first(); await q.fill('Vehicle Gyro'); await q.press('Enter'); await settled(page);
  if (!await root.locator('.vd-mod', { hasText: 'Gyro-Stabilization' }).count()) { await root.locator('.vd-all-mods').check(); await settled(page); }
  await root.locator('.vd-mod', { hasText: 'Vehicle Gyro-Stabilization' }).locator('[data-add-mod]').click(); await settled(page);
  const cart = root.locator('.vd-cart-item'), lv = cart.locator('input[data-path$=".level"]'), pts = cart.locator('input[data-path$=".dp"]');
  const chip = l => root.locator('.vd-chip', { hasText: l }).locator('b').first().innerText();
  expect([await pts.inputValue(), flat(await cart.innerText()).includes('25 kg')]).toEqual(['15', true]);
  const before = Number(await chip('Design Pts'));
  await lv.fill('4'); await lv.press('Tab'); await settled(page);
  expect([await pts.inputValue(), flat(await cart.innerText()).includes('28 kg'), Number(await chip('Design Pts')) - before], 'rating 4').toEqual(['60', true, 45]);

  // On a book vehicle the mod is bought: 1,000¥ a level.
  await open(page); await page.evaluate(() => localStorage.clear()); await open(page, `${server.url}?book`);
  await page.locator('[data-kind="vehicle"]').click(); await settled(page);
  await page.locator('[data-mode="book"]').click(); await settled(page);
  const book = page.locator('#book-root'), price = async () => Number((await book.locator('.vd-chip', { hasText: 'Cost' }).locator('b').first().innerText()).replace(/[^\d]/g, ''));
  await book.locator('[data-bbase]').first().click(); await settled(page);
  const list = await price();
  await book.locator('.vd-msearch').fill('Vehicle Gyro'); await book.locator('.vd-msearch').press('Enter'); await settled(page);
  await book.locator('[data-badd]').first().click(); await settled(page);
  expect(flat(await book.innerText())).toMatch(/Vehicle Gyro-Stabilization/);
  expect(await price() - list).toBe(1000);
  await book.locator('[data-blevel="0"]').selectOption('4'); await settled(page); expect(await price() - list, 'rating 4').toBe(4000);
});

test('the Weapon tab\'s shop: chips with a drawing and a count, cards with their facts, shelves, and a stock on a rifle (LIVE-CHECKS.md §87)', async ({ page }) => {
  await open(page); const root = page.locator('#weapon-root');
  const chips = await root.locator('[data-wtype]').evaluateAll(l => l.map(c => [c.textContent.replace(/\s+/g, ' ').trim(), !!c.querySelector('svg, img')])); console.log('ZCHIPS', JSON.stringify(chips));
  for (const n of ['Pistols', 'SMGs', 'Rifles', 'Shotguns', 'Heavy weapons', 'Launchers', 'Melee', 'Other']) expect(chips.find(c => new RegExp(`${n} \\d+$`).test(c[0]))?.[1], `${n}: a drawing and a count`).toBe(true);
  const total = await page.evaluate(async () => Object.values((await (await fetch('catalogue.json')).json()).items).filter(i => i.kind === 'melee').length); expect(chips.find(c => /Melee/.test(c[0]))[0]).toContain(String(total));
  const cards = () => root.locator('[data-wbase]').evaluateAll(l => l.map(c => ({ art: !!c.querySelector('svg, img'), text: c.textContent.replace(/\s+/g, ' ').trim() })));
  await root.locator('[data-wtype]', { hasText: 'Melee' }).click(); await settled(page); const melee = await cards(); expect(melee.length).toBeGreaterThan(20); expect(melee.filter(c => !/Dmg.*Reach.*Conc/.test(c.text))).toEqual([]);
  await root.locator('[data-wtype]', { hasText: 'Pistols' }).click(); await settled(page); const guns = await cards(); console.log('ZCARD', guns[0].text); expect(guns.filter(c => !c.art || !/[a-z][a-z0-9]*\.\d+/.test(c.text))).toEqual([]); expect(guns.some(c => /Heavy pistol · one hand · smartgun/i.test(c.text))).toBe(true);

  await root.locator('[data-wtype]', { hasText: 'Rifles' }).click(); await settled(page); await root.locator('[data-wbase]', { hasText: 'AK-97' }).or(root.locator('[data-wbase]', { hasText: 'AK-47' })).first().click(); await settled(page);
  const shelves = await root.locator('[data-wshelf]').evaluateAll(l => l.map(c => [c.textContent.replace(/\s+/g, ' ').trim(), !!c.querySelector('svg, img')])); console.log('ZSHELF', JSON.stringify(shelves)); expect(shelves).toHaveLength(4); for (const [i, n] of ['Top', 'Barrel', 'Under', 'No mount'].entries()) expect(shelves[i][0]).toMatch(new RegExp(`${n}.*\\d`, 'i'));
  await root.locator('[data-wshelf]').nth(3).click(); await settled(page); const stock = root.locator('.vd-mod', { hasText: 'Stock (Rigid' }); await expect(stock).toHaveCount(0); expect(flat(await root.innerText())).toMatch(/Show the ones that don't fit \(\d+ hidden\)/);
  await root.locator('.vd-wall-mods').check(); await settled(page); await expect(stock).toHaveClass(/vd-misfit/); expect(flat(await stock.innerText())).toMatch(/own stock/); await stock.locator('[data-wadd-mod]').click(); await settled(page); await expect(root.locator('.vd-cart-name', { hasText: 'Stock (Rigid' })).toHaveCount(1);
  await root.locator('[data-wstep="4"]').first().click(); await settled(page); expect(flat(await root.innerText())).toMatch(/Left out/);
});
