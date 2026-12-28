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
