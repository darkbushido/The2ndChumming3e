/**
 * 🛡 The web gear designer's Armour tab (TODO 305, LIVE-CHECKS.md §94) — the page on its own, then its link pasted into
 * Foundry's 📥 Import gear design.
 *
 *   · the four chips; Armor Jacket + Insulation 4 → 1,500¥, Conceal 4, 4 kg; Insulation 10 → the CC p.52 cap warning,
 *     still in the cart; Gel Packs → 4,500¥ hardened; the link reloads on step 3 with the same design;
 *   · Player2 imports that link onto their character → the jacket with its mods inside, not worn, the price the page
 *     showed; a link whose claimed cost was edited → the dialog warns and imports the recomputed price.
 *
 * The page is built and served from this checkout (designer-server.mjs), never the published site.
 */
import { test as pageTest, expect } from '@playwright/test';
import { test } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, fireAndForget } from './foundry.mjs';
import { startDesigner, designLink, settled } from './designer-server.mjs';
import { GearDesign } from '../../scripts/data/gear-design.mjs';

const OWNER = '__TEST Armour Importer';
let server;
pageTest.beforeAll(async () => { server = await startDesigner(); });
pageTest.afterAll(() => server?.stop());

/** Armor Jacket with the mods named, built by clicking through the page. Returns the page (left on step 3). */
async function buildJacket(page, mods = []) {
  await page.goto(server.url);
  await page.locator('[data-kind="armor"]').click();
  await settled(page);
  const root = page.locator('#armor-root');
  await root.locator('.vd-asearch-armor').fill('Armor Jacket');
  await root.locator('.vd-asearch-armor').press('Enter');
  await settled(page);
  await root.locator('[data-abase="sr3e-sr3-armor/sr3e-armor-0015"]').click();
  await settled(page);
  for (const [ref, level] of mods) {
    await root.locator(`[data-aadd-mod="${ref}"]`).click();
    await settled(page);
    if (level != null) {
      const i = await root.locator('.vd-cart-item').count() - 1;
      await root.locator(`[data-amod-level="${i}"]`).selectOption(String(level));
      await settled(page);
    }
  }
  await root.locator('[data-astep="3"]').first().click();
  await settled(page);
  return root;
}
const INSULATION = 'sr3e-cc-gear/f5622ba024014e00';
const GEL = 'sr3e-cc-gear/c6a735824804bd54';
const line = (root, label) => root.locator('.vd-price .vd-line', { hasText: label }).locator('b').first();

pageTest.describe('the Armour tab on the page (LIVE-CHECKS.md §94)', () => {
  pageTest('the chips show clothing, body armour, helmets and shields', async ({ page }) => {
    await page.goto(server.url);
    await page.locator('[data-kind="armor"]').click();
    await settled(page);
    const chips = page.locator('#armor-root [data-atype]');
    await expect(chips).toHaveCount(4);
    await expect(chips).toHaveText([/Clothing/, /Body armour/, /Helmets/, /Shields/]);
    for (const t of ['clothing', 'body', 'helmet', 'shield']) {
      await page.locator(`#armor-root [data-atype="${t}"]`).click();
      await settled(page);
      expect(await page.locator('#armor-root [data-abase]').count(), `${t} has armour`).toBeGreaterThan(0);
    }
  });

  pageTest('Armor Jacket + Insulation 4: 1,500¥, Conceal 4, 4 kg; level 10 warns and stays in the cart', async ({ page }) => {
    const root = await buildJacket(page, [[INSULATION, 4]]);
    await expect(line(root, 'Total')).toHaveText('1,500¥');
    await expect(line(root, 'Concealability')).toHaveText('4');
    await expect(line(root, 'Weight')).toHaveText('4 kg');
    await root.locator('[data-astep="2"]').first().click();
    await settled(page);
    await root.locator('[data-amod-level="0"]').selectOption('10');
    await settled(page);
    await expect(root.locator('.vd-cart .vd-amber').filter({ hasText: /at most/ }).first()).toBeVisible();
    await expect(root.locator('.vd-cart-item')).toHaveCount(1);
  });

  pageTest('every pictured model\'s card and the pinned bar show its picture, loaded (Armour pictures, TODO 306)', async ({ page }) => {
    await page.goto(server.url); await page.locator('[data-kind="armor"]').click(); await settled(page);
    const seen = new Map();
    for (const t of ['clothing', 'body', 'helmet', 'shield']) {
      await page.locator(`#armor-root [data-atype="${t}"]`).click(); await settled(page);
      const cards = await page.locator('#armor-root [data-abase]').evaluateAll(els => Promise.all(els.map(async e => { const i = e.querySelector('img'); if (i) { i.loading = 'eager'; await i.decode().catch(() => {}); }
        return { text: e.innerText.split('\n')[0].trim(), src: i?.getAttribute('src') ?? '', w: i?.naturalWidth ?? 0 }; })));
      for (const c of cards) seen.set(c.text, c);
    }
    const pictured = [...seen.values()].filter(c => /styles\/armor|armor\/.*\.webp/.test(c.src));
    console.log('ZARM', seen.size, 'cards', pictured.length, 'pictured', JSON.stringify([...seen.values()].filter(c => !c.w).slice(0, 5)));
    expect(pictured.length).toBeGreaterThan(90); expect(pictured.filter(c => !c.w), 'a picture that did not load').toEqual([]);
    const root = await buildJacket(page, []);
    expect(await root.locator('img[src*="armor-jacket.webp"]').evaluateAll(i => i.some(x => x.naturalWidth > 0)), 'the pinned bar').toBe(true);
  });

  pageTest('Gel Packs: 4,500¥, hardened; the link reloads on step 3 with the same design', async ({ page }) => {
    const root = await buildJacket(page, [[GEL]]);
    await expect(line(root, 'Total')).toHaveText('4,500¥');
    await expect(line(root, 'Ballistic / Impact')).toContainText('hardened');
    const link = await designLink(page);
    await page.goto('about:blank');
    await page.goto(link);
    await settled(page);
    await expect(page.locator('#armor-root')).toBeVisible();
    await expect(page.locator('#armor-root .vd-price')).toBeVisible();   // step 3
    await expect(line(page.locator('#armor-root'), 'Total')).toHaveText('4,500¥');
    await expect(line(page.locator('#armor-root'), 'Ballistic / Impact')).toContainText('hardened');
  });
});

test.describe('the Armour tab\'s link imported into Foundry (LIVE-CHECKS.md §94)', () => {
  let created = [];
  test.beforeAll(async () => { server ??= await startDesigner(); });
  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); created = []; });
  test.afterEach(async ({ janitor }) => { await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); });

  /** Player2 pastes `link` into 📥 Import gear design onto OWNER; returns the preview's text once it has rendered. */
  async function importLink(p2, link, actorId) {
    await fireAndForget(p2, 'await game.sr3e.SR3EDesignImport.open();');
    const dialog = p2.locator('.application.dialog').filter({ has: p2.locator('#sr3e-design-text') }).first();
    await dialog.waitFor({ state: 'visible' });
    await dialog.locator('#sr3e-design-text').fill(link);
    await expect(dialog.locator('#sr3e-design-preview strong')).toContainText('Armor Jacket', { timeout: 15_000 });
    const preview = await dialog.locator('#sr3e-design-preview').innerText();
    await dialog.locator('#sr3e-design-target').selectOption(actorId);
    await dialog.getByRole('button', { name: /^Import$/ }).click();
    return preview;
  }
  const jacketOn = (p, id) => p.waitForFunction(aid => {
    const it = game.actors.get(aid)?.items.find(i => i.name === 'Armor Jacket');
    return it ? { id: it.id, worn: !!it.system.worn, installed: (it.system.installed ?? []).map(m => m.name) } : null;
  }, id, { timeout: 20_000 }).then(h => h.jsonValue());
  /** The price the jacket's own item sheet shows (its mods summary, ArmorMods.cost). */
  async function sheetPrice(p, actorId, itemId) {
    await p.evaluate(({ a, i }) => game.actors.get(a).items.get(i).sheet.render(true), { a: actorId, i: itemId });
    const sheet = p.locator('.application.sheet', { hasText: 'Armor Jacket' }).last();
    await expect(sheet).toContainText(/mod points/, { timeout: 15_000 });
    const text = await sheet.innerText();
    await p.evaluate(({ a, i }) => game.actors.get(a).items.get(i).sheet.close(), { a: actorId, i: itemId });
    return /([\d,]+)¥/.exec(text.slice(text.indexOf('B /')))?.[0] ?? text;
  }

  test('Player2 imports the jacket: mods inside, not worn, the page\'s price', async ({ player2, janitor, browser }) => {
    const owner = await createTestActor(janitor.page, { name: OWNER, ownerUserName: 'Player2', withToken: false });
    created.push(owner.id);
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const root = await buildJacket(page, [[INSULATION, 4]]);
    const pagePrice = await line(root, 'Total').innerText();
    const link = await designLink(page);
    await ctx.close();

    const preview = await importLink(player2.page, link, owner.id);
    expect(preview).toContain(`${pagePrice} recomputed`);
    expect(preview).toMatch(/Insulation/);
    expect(preview).not.toMatch(/⚠/);
    const got = await jacketOn(player2.page, owner.id);
    expect(got.worn).toBe(false);
    expect(got.installed.join()).toMatch(/Insulation/);
    expect(await sheetPrice(player2.page, owner.id, got.id)).toBe(pagePrice);
  });

  test('a renamed jacket with a mod keeps its model\'s picture, on the item and its own sheet (TODO 306)', async ({ player2, janitor, browser }) => {
    const owner = await createTestActor(janitor.page, { name: OWNER, ownerUserName: 'Player2', withToken: false }); created.push(owner.id);
    const ctx = await browser.newContext(), page = await ctx.newPage();
    await buildJacket(page, [[INSULATION, 4]]); const link = await designLink(page); await ctx.close();
    const payload = /#d=([A-Za-z0-9_-]+)/.exec(link)[1], design = await GearDesign.decode(payload); design.name = 'Lucky Coat';
    const p = player2.page; await fireAndForget(p, 'await game.sr3e.SR3EDesignImport.open();');
    const d = p.locator('.application.dialog').filter({ has: p.locator('#sr3e-design-text') }).first(); await d.waitFor({ state: 'visible' });
    await d.locator('#sr3e-design-text').fill(link.replace(payload, await GearDesign.encode(design))); await expect(d.locator('#sr3e-design-preview strong')).toContainText('Lucky Coat', { timeout: 15_000 });
    await d.locator('#sr3e-design-target').selectOption(owner.id); await d.getByRole('button', { name: /^Import$/ }).click();
    await p.waitForFunction(id => game.actors.get(id)?.items.getName('Lucky Coat'), owner.id, { timeout: 20_000 });
    const PIC = 'systems/The2ndChumming3e/styles/armor/armor-jacket.webp';
    const row = await p.evaluate(async id => { const a = game.actors.get(id), it = a.items.getName('Lucky Coat'); await it.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 800));
      const r = [...it.sheet.element.querySelectorAll('img')].map(i => i.getAttribute('src')); await it.sheet.close(); return { img: it.img, sheet: r, ok: (await fetch('/' + it.img)).ok }; }, owner.id);
    expect(row.img).toBe(PIC); expect(row.ok).toBe(true); expect(row.sheet).toContain(PIC);
  });

  test('an edited claimed cost warns, and the recomputed price is what lands', async ({ player2, janitor, browser }) => {
    const owner = await createTestActor(janitor.page, { name: OWNER, ownerUserName: 'Player2', withToken: false });
    created.push(owner.id);
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await buildJacket(page, [[INSULATION, 4]]);
    const link = await designLink(page);
    await ctx.close();
    // Edit the link's claimed cost, as a hand-edited link would.
    const payload = /#d=([A-Za-z0-9_-]+)/.exec(link)[1];
    const design = await GearDesign.decode(payload);
    design.claimed.cost = 1;
    const forged = link.replace(payload, await GearDesign.encode(design));

    const preview = await importLink(player2.page, forged, owner.id);
    expect(preview).toMatch(/⚠/);
    expect(preview).toContain('1,500¥ recomputed');
    const got = await jacketOn(player2.page, owner.id);
    expect(got.worn).toBe(false);
    expect(await sheetPrice(player2.page, owner.id, got.id)).toBe('1,500¥');
  });
});
