/**
 * 📥 Import gear design — the web designer's vehicle and weapon links pasted into Foundry (TODO 298's live checks).
 *
 *   · Vehicle (R3R): a chassis, a plant and a mod built on the page → the preview names the chassis, its Design Points
 *     and price → Import opens the 🛠 Vehicle Designer on its summary with the same DP → Create, as Player2, gives a
 *     vehicle Player2 owns, carrying the mod.
 *   · Book vehicle + aftermarket mod → the preview names the vehicle, its mod and the recomputed price → Import, as
 *     Player2, copies the vehicle (owned, not a template) with the mod on it.
 *   · Weapon: Ares Predator + an accessory + ammo → the preview shows the gun, its accessory and the ammo → Import onto
 *     Player2's character puts the gun (accessory inside) and one ammo stockpile on the sheet; the GM's world-item import.
 *
 * The page is built and served from this checkout (designer-server.mjs), never the published site.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, fireAndForget } from './foundry.mjs';
import { startDesigner, designLink, settled } from './designer-server.mjs';

const OWNER = '__TEST Design Importer';
const VEHICLE = '__TEST Designed Vehicle';
const BOOK = '__TEST Book Vehicle';
const PREDATOR = 'sr3e-sr3-firearms/sr3e-firearm-0072';

let server;
test.beforeAll(async () => { server = await startDesigner(); });
test.afterAll(() => server?.stop());

/** A fresh page on the designer, in its own context (it is not a Foundry client). */
async function designerPage(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(server.url);
  await settled(page);
  return { ctx, page };
}

/** Paste `link` into 📥 Import gear design on `p`; resolves to the dialog once the preview shows `expectName`. */
async function pasteLink(p, link, expectName) {
  await fireAndForget(p, 'await game.sr3e.SR3EDesignImport.open();');
  const dialog = p.locator('.application.dialog').filter({ has: p.locator('#sr3e-design-text') }).first();
  await dialog.waitFor({ state: 'visible' });
  await dialog.locator('#sr3e-design-text').fill(link);
  await expect(dialog.locator('#sr3e-design-preview strong')).toContainText(expectName, { timeout: 15_000 });
  return dialog;
}

/** Delete the vehicles this spec named (its other actors start __TEST and go with sweepTestActors). */
async function sweepImports(gm) {
  await gm.evaluate(async names => {
    const acts = game.actors.filter(a => names.some(n => a.name.startsWith(n)));
    if (acts.length) await Actor.deleteDocuments(acts.map(a => a.id));
  }, [VEHICLE, BOOK]);
}

test.describe('the web designer\'s links imported into Foundry (TODO 298)', () => {
  let created = [];
  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); await sweepImports(janitor.page); created = []; });
  test.afterEach(async ({ janitor }) => { await deleteActors(janitor.page, created); await sweepImports(janitor.page); await sweepTestActors(janitor.page); });

  test('a vehicle link: preview → the Vehicle Designer on its summary, same DP → Create gives Player2 an owned vehicle with its mod', async ({ player2, browser }) => {
    const { ctx, page } = await designerPage(browser);
    await page.locator('[data-kind="vehicle"]').click();
    await settled(page);
    const root = page.locator('#vehicle-root');
    await root.locator('[data-chassis]').first().click();
    await settled(page);
    if (await root.locator('[data-plant]').count()) { await root.locator('[data-plant]').first().click(); await settled(page); }
    await root.locator('[data-step="4"]').first().click();
    await settled(page);
    await root.locator('[data-add-mod]').first().click();
    await settled(page);
    const modName = (await root.locator('.vd-cart-name').first().innerText()).trim();   // the cart is on step 4 only
    await root.locator('.vd-name').fill(VEHICLE);
    await root.locator('.vd-name').press('Tab');
    await settled(page);
    await root.locator('[data-step="5"]').first().click();
    await settled(page);
    const chip = l => root.locator('.vd-chip', { hasText: l }).locator('b').first();
    const dp = await chip('Design Pts').innerText();
    const cost = await chip('Cost').innerText();
    const chassis = await chip('Chassis').innerText();
    const link = await designLink(page);
    await ctx.close();

    const p2 = player2.page;
    const dialog = await pasteLink(p2, link, VEHICLE);
    const preview = await dialog.locator('#sr3e-design-preview').innerText();
    expect(preview).toContain(chassis);
    expect(preview).toContain(`${dp} Design Points`);
    expect(preview).toContain(`${cost} recomputed`);
    await expect(dialog.locator('.sr3e-design-target-row')).toBeHidden();
    await dialog.getByRole('button', { name: /^Import$/ }).click();

    const designer = p2.locator('.application', { has: p2.locator('.window-title', { hasText: 'Vehicle Designer' }) }).last();
    await designer.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(designer.locator('.vd-step.active')).toContainText(/Price/);
    await expect(designer.locator('.vd-chip', { hasText: 'Design Pts' }).locator('b').first()).toHaveText(dp);
    await designer.locator('.vd-save').click();

    const made = await p2.waitForFunction(n => {
      const a = game.actors.find(x => x.type === 'vehicle' && x.name === n);
      return a && a.items.size ? { id: a.id, owner: a.isOwner, template: !!a.getFlag('The2ndChumming3e', 'isTemplate'), items: a.items.map(i => i.name) } : null;
    }, VEHICLE, { timeout: 20_000 }).then(h => h.jsonValue());
    expect(made.owner).toBe(true);
    expect(made.template).toBe(false);
    expect(made.items.some(n => n.includes(modName.replace(/\s*\(.*$/, '')))).toBe(true);
    await p2.evaluate(() => Object.values(ui.windows).concat([...foundry.applications.instances.values()])
      .filter(w => /Vehicle Designer|Vehicle$/.test(w.title ?? '')).forEach(w => w.close?.()));
  });

  test('a book vehicle with a mod: preview names it → Import copies it, owned, not a template, mod on it', async ({ player2, browser }) => {
    const { ctx, page } = await designerPage(browser);
    await page.locator('[data-kind="vehicle"]').click();
    await settled(page);
    await page.locator('[data-mode="book"]').click();
    await settled(page);
    const root = page.locator('#book-root');
    const pick = root.locator('[data-bbase]').first();
    await pick.click();
    await settled(page);
    const add = root.locator('[data-badd]').first();
    await add.click();
    await settled(page);
    await root.locator('.vd-name').fill(BOOK);
    await root.locator('.vd-name').press('Tab');
    await settled(page);
    const cost = await root.locator('.vd-chip', { hasText: 'Cost' }).locator('b').first().innerText();
    const link = await designLink(page);
    await ctx.close();

    const p2 = player2.page;
    const dialog = await pasteLink(p2, link, BOOK);
    const preview = await dialog.locator('#sr3e-design-preview').innerText();
    expect(preview).toMatch(/Mods: \S/);
    expect(preview).toContain(`${cost} recomputed`);
    await dialog.getByRole('button', { name: /^Import$/ }).click();

    const made = await p2.waitForFunction(n => {
      const a = game.actors.find(x => x.type === 'vehicle' && x.name === n);
      return a && a.items.size ? { owner: a.isOwner, template: !!a.getFlag('The2ndChumming3e', 'isTemplate'), mods: a.items.filter(i => i.getFlag('The2ndChumming3e', 'designImport')).length } : null;
    }, BOOK, { timeout: 20_000 }).then(h => h.jsonValue());
    expect(made.owner).toBe(true);
    expect(made.template).toBe(false);
    expect(made.mods).toBe(1);
    await p2.evaluate(n => game.actors.find(x => x.name === n)?.sheet?.close(), BOOK);
  });

  /** Ares Predator + its first accessory + its first ammo, built on the page. */
  async function buildPredator(browser) {
    const { ctx, page } = await designerPage(browser);
    const root = page.locator('#weapon-root');
    await root.locator(`[data-wbase="${PREDATOR}"]`).click();
    await settled(page);
    const mod = root.locator('[data-wadd-mod]').first();
    await mod.click();
    await settled(page);
    await root.locator('[data-wstep="3"]').first().click();
    await settled(page);
    await root.locator('[data-wadd-ammo]').first().click();
    await settled(page);
    await root.locator('[data-wstep="4"]').first().click();
    await settled(page);
    const cost = await root.locator('.vd-chip', { hasText: 'Cost' }).locator('b').first().innerText();
    const link = await designLink(page);
    await ctx.close();
    return { link, cost };
  }

  test('a weapon link onto Player2\'s character: the gun with its accessory inside, and one ammo stockpile', async ({ player2, janitor, browser }) => {
    const owner = await createTestActor(janitor.page, { name: OWNER, ownerUserName: 'Player2', withToken: false });
    created.push(owner.id);
    const { link, cost } = await buildPredator(browser);

    const p2 = player2.page;
    const dialog = await pasteLink(p2, link, 'Ares Predator');
    const preview = await dialog.locator('#sr3e-design-preview').innerText();
    expect(preview).toContain(`${cost} recomputed`);
    expect(preview).toMatch(/Installed: \S/);
    expect(preview).toMatch(/Ammo: .+×\d+/);
    await dialog.locator('#sr3e-design-target').selectOption(owner.id);
    await dialog.getByRole('button', { name: /^Import$/ }).click();

    const got = await p2.waitForFunction(id => {
      const a = game.actors.get(id);
      const imp = a?.items.filter(i => i.getFlag('The2ndChumming3e', 'designImport')) ?? [];
      const gun = imp.find(i => i.type === 'firearm');
      return gun ? { installed: (gun.system.installed ?? []).length, others: imp.filter(i => i !== gun).map(i => i.type) } : null;
    }, owner.id, { timeout: 20_000 }).then(h => h.jsonValue());
    expect(got.installed).toBeGreaterThan(0);
    expect(got.others).toHaveLength(1);   // one ammo stockpile
  });

  test('the GM imports the same weapon as a world item', async ({ janitor, browser }) => {
    const { link } = await buildPredator(browser);
    const gm = janitor.page;
    const before = await gm.evaluate(() => game.items.filter(i => i.getFlag('The2ndChumming3e', 'designImport')).map(i => i.id));
    const dialog = await pasteLink(gm, link, 'Ares Predator');
    await dialog.locator('#sr3e-design-target').selectOption('');
    await dialog.getByRole('button', { name: /^Import$/ }).click();
    const made = await gm.waitForFunction(prev => {
      const now = game.items.filter(i => i.getFlag('The2ndChumming3e', 'designImport') && !prev.includes(i.id));
      return now.some(i => i.type === 'firearm') ? now.map(i => ({ id: i.id, type: i.type, installed: (i.system.installed ?? []).length })) : null;
    }, before, { timeout: 20_000 }).then(h => h.jsonValue());
    expect(made.find(i => i.type === 'firearm').installed).toBeGreaterThan(0);
    await gm.evaluate(ids => Item.deleteDocuments(ids), made.map(i => i.id));
  });
  test('a book vehicle\'s mod-changed stats on the imported vehicle match the page\'s', async ({ player2, browser }) => {
    const { ctx, page } = await designerPage(browser);
    await page.locator('[data-kind="vehicle"]').click();
    await settled(page);
    await page.locator('[data-mode="book"]').click();
    await settled(page);
    const root = page.locator('#book-root');
    await root.locator('[data-bbase]').first().click();
    await settled(page);
    // Vehicle Armor changes the Armor stat (R3R): the page marks it vd-changed, "Book x → y".
    await root.locator('.vd-msearch').fill('Vehicle Armor');
    await root.locator('.vd-msearch').press('Enter');
    await settled(page);
    await root.locator('[data-badd="sr3e-r3-vehicle-mods/sr3e-vehiclemod-0044"]').click();
    await settled(page);
    const changed = await root.locator('.vd-chip.vd-changed').evaluateAll(cs => cs.map(c => [c.querySelector('span').textContent.trim(), c.querySelector('b').textContent.trim()]));
    expect(changed.length, 'Vehicle Armor changes a stat on the page').toBeGreaterThan(0);
    await root.locator('.vd-name').fill(BOOK);
    await root.locator('.vd-name').press('Tab');
    await settled(page);
    const link = await designLink(page);
    await ctx.close();

    const p2 = player2.page;
    const dialog = await pasteLink(p2, link, BOOK);
    await dialog.getByRole('button', { name: /^Import$/ }).click();
    const LABELS = { Handling: 'handling', Speed: 'speed', Accel: 'accel', Body: 'body', Armor: 'armor', Sig: 'sig', Autonav: 'autonav',
      Pilot: 'pilot', Sensor: 'sensor', Cargo: 'cargo', Load: 'load' };
    const sheet = await p2.waitForFunction(({ n, keys }) => {
      const a = game.actors.find(x => x.type === 'vehicle' && x.name === n);
      const st = a?.items.size ? a.system.derived?.vehicleMods?.stats : null;
      return st ? Object.fromEntries(keys.map(k => [k, st[k] ? String(st[k].value) : null])) : null;
    }, { n: BOOK, keys: changed.map(([l]) => LABELS[l]) }, { timeout: 20_000 }).then(h => h.jsonValue());
    for (const [label, value] of changed) expect(sheet[LABELS[label]], label).toBe(value);
    // …and the sheet shows it: "What the mods change" lists "<Stat> own → value".
    await p2.evaluate(n => game.actors.find(x => x.name === n).sheet.render(true), BOOK);
    const vs = p2.locator('.application.sheet', { hasText: 'What the mods change' }).last();
    await expect(vs).toBeVisible({ timeout: 15_000 });
    for (const [label, value] of changed) await expect(vs.locator('.sr-vehicle-modfx')).toContainText(`${label} `, { timeout: 5_000 }).then(async () => expect(await vs.locator('.sr-vehicle-modfx').innerText()).toContain(`→ ${value}`));
    await p2.evaluate(n => game.actors.find(x => x.name === n)?.sheet?.close(), BOOK);
  });

  test('✎ on an imported gun\'s accessory opens that accessory\'s sheet', async ({ player2, janitor, browser }) => {
    const owner = await createTestActor(janitor.page, { name: OWNER, ownerUserName: 'Player2', withToken: false });
    created.push(owner.id);
    const { link } = await buildPredator(browser);
    const p2 = player2.page;
    const dialog = await pasteLink(p2, link, 'Ares Predator');
    await dialog.locator('#sr3e-design-target').selectOption(owner.id);
    await dialog.getByRole('button', { name: /^Import$/ }).click();
    const gun = await p2.waitForFunction(id => {
      const g = game.actors.get(id)?.items.find(i => i.type === 'firearm' && i.getFlag('The2ndChumming3e', 'designImport'));
      return g ? { id: g.id, mod: g.system.installed?.[0]?.name } : null;
    }, owner.id, { timeout: 20_000 }).then(h => h.jsonValue());
    await p2.evaluate(({ a, i }) => game.actors.get(a).items.get(i).sheet.render(true), { a: owner.id, i: gun.id });
    const gunSheet = p2.locator('.application.sheet', { has: p2.locator('.sr-mod-open') }).last();
    await gunSheet.locator('.sr-mod-open').first().click();
    const modSheet = p2.locator('.application.sheet .window-title', { hasText: gun.mod });
    await expect(modSheet.first()).toBeVisible({ timeout: 15_000 });
    await p2.evaluate(() => [...foundry.applications.instances.values()].filter(w => w.options?.classes?.includes('sheet')).forEach(w => w.close()));
  });

  test('a player who owns no character sees the warning, and nothing is created', async ({ player3, janitor, browser }) => {
    const gm = janitor.page;
    // Player3 may own characters in the test world: take that ownership away for the test, and put it back after.
    const p3id = await gm.evaluate(() => game.users.getName('Player3').id);
    const saved = await gm.evaluate(async uid => {
      const owned = game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && a.ownership[uid] === 3);
      const out = owned.map(a => [a.id, 3]);
      for (const a of owned) await a.update({ [`ownership.${uid}`]: 0 });
      return out;
    }, p3id);
    try {
      const { link } = await buildPredator(browser);
      const p3 = player3.page;
      await p3.waitForFunction(() => !game.actors.some(a => a.isOwner && (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)), null, { timeout: 15_000 });
      const before = await p3.evaluate(() => game.items.size);
      const dialog = await pasteLink(p3, link, 'Ares Predator');
      await dialog.getByRole('button', { name: /^Import$/ }).click();
      await expect(p3.locator('#notifications .notification', { hasText: 'You own no character to import onto.' }).first()).toBeVisible({ timeout: 10_000 });
      expect(await p3.evaluate(() => game.items.size)).toBe(before);
    } finally {
      await gm.evaluate(async ({ uid, list }) => { for (const [id, lvl] of list) await game.actors.get(id)?.update({ [`ownership.${uid}`]: lvl }); }, { uid: p3id, list: saved });
    }
  });
});
