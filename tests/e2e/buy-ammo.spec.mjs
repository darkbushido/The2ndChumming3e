/**
 * 🛒 Buy ammo from the gun — TODO 271, LIVE-CHECKS.md §73. Player2 owns a runner with an Ares Predator (15(c), heavy
 * pistol), an Ares Antioch grenade launcher, a Standard Bow, a knife and ¥5,000; everything is done from Player2's seat.
 *
 * The list is `AmmoShop.fits` (unit-tested in tests/ammo-shop.test.mjs); this is what only a client shows: the button,
 * the dialog's list, the bought box stamped with the gun's class, and ↻ Reload offering it.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, fireAndForget, clickNewestChatButton } from './foundry.mjs';

const RUNNER = '__TEST Ammo Runner';

/** Pack items by name, as plain data for createTestActor. */
const packItems = (gm, wanted) => gm.evaluate(async list => {
  const out = [];
  for (const [pack, name] of list) {
    const p = game.packs.get(`The2ndChumming3e.${pack}`);
    const e = (await p.getIndex()).find(x => x.name === name);
    if (!e) throw new Error(`${name} not in ${pack}`);
    const d = (await p.getDocument(e._id)).toObject();
    delete d._id; out.push(d);
  }
  return out;
}, wanted);

/** Render an owned item's sheet on `page` and say whether it has 🛒 Buy ammo. */
const hasBuyAmmo = (page, itemName) => page.evaluate(async ([n, i]) => {
  const it = game.actors.getName(n).items.getName(i);
  await it.sheet.render(true);
  for (let k = 0; k < 50 && !it.sheet.element; k++) await new Promise(r => setTimeout(r, 100));
  return !!it.sheet.element.querySelector('[data-action="buyAmmo"]');
}, [RUNNER, itemName]);

/** Open 🛒 Buy ammo for `itemName` by clicking the sheet button; return the dialog and its listed hits. */
async function openBuyAmmo(page, itemName) {
  await page.evaluate(([n, i]) => game.actors.getName(n).items.getName(i).sheet.element.querySelector('[data-action="buyAmmo"]').click(), [RUNNER, itemName]);
  const dlg = page.locator('.application.dialog').filter({ has: page.locator('#sr-buy-hits') }).last();
  await dlg.waitFor({ state: 'visible', timeout: 20_000 });
  await page.waitForFunction(() => document.querySelectorAll('.application.dialog #sr-buy-hits .sr-buy-hit, .application.dialog #sr-buy-hits em').length > 0, null, { timeout: 30_000 });
  const hits = await dlg.evaluate(d => [...d.querySelectorAll('.sr-buy-hit')].map(b => b.textContent.replace(/\s+/g, ' ').trim()));
  return { dlg, hits, names: hits.map(h => h.split(' · ')[0].trim()) };
}

test.describe('🛒 Buy ammo from the gun (TODO 271)', () => {
  let created = [];

  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); created = []; });
  test.afterEach(async ({ janitor, player2 }) => {
    await player2.page.evaluate(() => { for (const app of foundry.applications.instances.values()) if (app.constructor.name === 'DialogV2' || app.document?.parent?.name?.startsWith?.('__TEST')) app.close(); }).catch(() => {});
    await janitor.page.evaluate(async n => {
      const ids = game.messages.contents.filter(m => m.content.includes(n) || m.speaker?.alias === n).map(m => m.id);
      if (ids.length) await ChatMessage.deleteDocuments(ids);
    }, RUNNER).catch(() => {});
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
  });

  test('the Predator lists only what it loads; a bought box is stamped HPist and offered on reload', async ({ janitor, player2 }) => {
    const gm = janitor.page, p2 = player2.page;
    const items = await packItems(gm, [['sr3e-sr3-firearms', 'Ares Predator'], ['sr3e-sr3-firearms', 'Ares Antioch'],
      ['sr3e-sr3-projectiles', 'Standard Bow']]);
    items.push({ name: 'Knife', type: 'melee', system: { damage: '(STR)L', reach: 0, category: 'EDG' } });
    const runner = await createTestActor(gm, { name: RUNNER, ownerUserName: 'Player2', withToken: false, system: { nuyen: 5000 }, items });
    created.push(runner.id);

    // The button: on the guns and the bow, not on the knife; not on an unowned compendium gun.
    expect(await hasBuyAmmo(p2, 'Ares Predator'), 'the Predator has 🛒 Buy ammo').toBe(true);
    expect(await hasBuyAmmo(p2, 'Knife'), 'a melee weapon does not').toBe(false);
    const packGun = await gm.evaluate(async () => {
      const p = game.packs.get('The2ndChumming3e.sr3e-sr3-firearms');
      const e = (await p.getIndex()).find(x => x.name === 'Ares Predator');
      const it = await p.getDocument(e._id); await it.sheet.render(true);
      for (let k = 0; k < 50 && !it.sheet.element; k++) await new Promise(r => setTimeout(r, 100));
      const has = !!it.sheet.element.querySelector('[data-action="buyAmmo"]'); await it.sheet.close(); return has;
    });
    expect(packGun, 'an unowned compendium gun does not').toBe(false);

    // The Predator's list.
    const { dlg, names } = await openBuyAmmo(p2, 'Ares Predator');
    const head = await dlg.evaluate(d => ({ title: d.querySelector('.window-title')?.textContent ?? '', line: d.querySelector('#sr-buy-forgun')?.textContent.replace(/\s+/g, ' ').trim() ?? '' }));
    expect(head.title).toContain('ammunition for Ares Predator');
    expect(head.line).toMatch(/Ammunition for Ares Predator — 15-round \(c\), HPist class/);
    expect(names.length, 'the list fills at once').toBeGreaterThan(0);
    expect(names.some(n => /15-Rnd/i.test(n)), '15-round clips').toBe(true);
    for (const bad of [/10-Rnd/i, /arrow/i, /mini-?grenade/i, /assault cannon/i, /dart/i]) {
      expect(names.filter(n => bad.test(n)), `nothing matching ${bad}`).toEqual([]);
    }
    await dlg.locator('#sr-buy-search').fill('gel');
    await p2.waitForFunction(() => [...document.querySelectorAll('.application.dialog .sr-buy-hit')].every(b => /gel/i.test(b.textContent)), null, { timeout: 20_000 });
    const gel = await dlg.evaluate(d => [...d.querySelectorAll('.sr-buy-hit')].map(b => b.textContent.split('·')[0].trim()));
    expect(gel.length, 'typing "gel" narrows to gel rounds').toBeGreaterThan(0);

    // Buy the first gel hit at the store and pay.
    await dlg.evaluate(d => d.querySelector('.sr-buy-hit').click());
    await dlg.evaluate(d => { const r = d.querySelector('input[name="sr-buy-how"][value="store"]'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); });
    const boughtName = await dlg.evaluate(d => d.querySelector('#sr-buy-name').value);
    const lastMsg = await p2.evaluate(() => game.messages.contents.at(-1)?.id ?? null);
    const how = await dlg.evaluate(d => ({ how: d.querySelector('input[name="sr-buy-how"]:checked')?.value, btn: d.querySelector('button[data-action="ok"]')?.textContent.trim() }));
    expect(how, 'the store is chosen').toEqual({ how: 'store', btn: 'Buy at the store' });
    await dlg.locator('button[data-action="ok"]').click();
    const card = await p2.waitForFunction(prev => {
      const msgs = game.messages.contents; const i = prev ? msgs.findIndex(m => m.id === prev) : -1;
      return msgs.slice(i + 1).find(m => m.content.includes('sr-buy-pay-btn'))?.id ?? null;
    }, lastMsg, { timeout: 20_000 }).then(h => h.jsonValue());
    await p2.waitForFunction(id => !!document.querySelector(`#chat [data-message-id="${id}"] .sr-buy-pay-btn:not([disabled])`), card, { timeout: 20_000 });
    const ammoBefore = await p2.evaluate(n => game.actors.getName(n).items.filter(i => i.type === 'ammunition').map(i => i.id), RUNNER);
    await clickNewestChatButton(p2, '.sr-buy-pay-btn');
    const confirm = p2.locator('.application.dialog').filter({ has: p2.locator('.window-title', { hasText: 'Pay for' }) }).last();
    await confirm.waitFor({ state: 'visible', timeout: 20_000 });
    await confirm.locator('button[data-action="yes"]').click();
    const box = await p2.waitForFunction(([n, before]) => {
      const it = game.actors.getName(n).items.find(i => i.type === 'ammunition' && !before.includes(i.id));
      return it ? { id: it.id, name: it.name, cls: it.system.gunClass } : null;
    }, [RUNNER, ammoBefore], { timeout: 20_000 }).then(h => h.jsonValue());
    expect(box.name.toLowerCase()).toContain(boughtName.split(' [')[0].toLowerCase().slice(0, 6));
    expect(box.cls, 'stamped with the gun\'s class').toBe('HPist');

    // ↻ Reload offers it.
    await p2.evaluate(async n => { const g = game.actors.getName(n).items.getName('Ares Predator'); await g.update({ 'system.loadedRounds': 0 }); }, RUNNER);
    await fireAndForget(p2, `await game.actors.getName(${JSON.stringify(RUNNER)}).items.getName('Ares Predator').reload();`);
    const rel = p2.locator('.application.dialog').filter({ has: p2.locator('#reload-select') }).last();
    await rel.waitFor({ state: 'visible', timeout: 20_000 });
    const offered = await rel.evaluate(d => [...d.querySelectorAll('#reload-select option')].map(o => o.value));
    expect(offered, 'the bought box is offered').toContain(box.id);
    await rel.getByRole('button', { name: /Cancel/i }).click();
  });

  test('the grenade launcher lists only mini-grenades, the bow only arrows', async ({ janitor, player2 }) => {
    const gm = janitor.page, p2 = player2.page;
    const items = await packItems(gm, [['sr3e-sr3-firearms', 'Ares Antioch'], ['sr3e-sr3-projectiles', 'Standard Bow']]);
    const runner = await createTestActor(gm, { name: RUNNER, ownerUserName: 'Player2', withToken: false, system: { nuyen: 5000 }, items });
    created.push(runner.id);

    expect(await hasBuyAmmo(p2, 'Ares Antioch')).toBe(true);
    const gl = await openBuyAmmo(p2, 'Ares Antioch');
    expect(gl.names.length).toBeGreaterThan(0);
    expect(gl.names.filter(n => !/grenade/i.test(n)), 'only mini-grenades').toEqual([]);
    await gl.dlg.getByRole('button', { name: /Cancel/i }).click();

    expect(await hasBuyAmmo(p2, 'Standard Bow')).toBe(true);
    const bow = await openBuyAmmo(p2, 'Standard Bow');
    expect(bow.names.length).toBeGreaterThan(0);
    expect(bow.names.filter(n => !/arrow/i.test(n)), 'only arrows').toEqual([]);
    await bow.dlg.getByRole('button', { name: /Cancel/i }).click();
  });
});
