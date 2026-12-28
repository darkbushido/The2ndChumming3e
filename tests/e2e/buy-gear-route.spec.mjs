/**
 * 🛒 Buy gear, routed by legality — TODO 317, LIVE-CHECKS.md §114. Player2 owns a runner with ¥5,000
 * and one contact; everything the player does is from Player2's seat.
 *
 * The routing is `Legality.route` (unit-tested in tests/legality.test.mjs); this is what only a client shows: the
 * button beside 👁 Perception (and gone from the Bio tab), no store/contact radio for the player (the GM keeps it), and
 * a mixed cart posting TWO purchases — a 🏪 store card and a 🤝 contact's Etiquette Test.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors } from './foundry.mjs';

const RUNNER = '__TEST Gear Runner';

/** Render the runner's sheet on `page` and report where 🛒 Buy gear is. */
const whereIsBuy = (page) => page.evaluate(async n => {
  const a = game.actors.getName(n);
  await a.sheet.render(true);
  for (let k = 0; k < 50 && !a.sheet.element; k++) await new Promise(r => setTimeout(r, 100));
  const el = a.sheet.element;
  return {
    besidePerception: !!el.querySelector('.wound-actions [data-action="openPerception"]')
      && !!el.querySelector('.wound-actions [data-action="buyGear"]'),
    onBio: !!el.querySelector('[data-tab="bio"] [data-action="buyGear"]'),
  };
}, RUNNER);

/** Click 🛒 Buy gear on the sheet and return the dialog. */
async function openBuy(page) {
  await page.evaluate(n => game.actors.getName(n).sheet.element.querySelector('.wound-actions [data-action="buyGear"]').click(), RUNNER);
  const dlg = page.locator('.application.dialog').filter({ has: page.locator('#sr-buy-route') }).last();
  await dlg.waitFor({ state: 'visible', timeout: 20_000 });
  return dlg;
}

/** Fill the form's item line. */
const fillLine = (dlg, { name, cost, legality }) => dlg.evaluate((d, l) => {
  const set = (id, v) => { const f = d.querySelector(id); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); };
  set('#sr-buy-name', l.name); set('#sr-buy-cost', l.cost); set('#sr-buy-legality', l.legality);
}, { name, cost, legality });

test.describe('🛒 Buy gear routes itself (TODO 317)', () => {
  let created = [];

  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); created = []; });
  test.afterEach(async ({ janitor, player2 }) => {
    for (const p of [player2.page, janitor.page]) {
      await p.evaluate(() => { for (const app of foundry.applications.instances.values()) if (app.constructor.name === 'DialogV2' || app.document?.name?.startsWith?.('__TEST')) app.close(); }).catch(() => {});
    }
    await janitor.page.evaluate(async n => {
      const ids = game.messages.contents.filter(m => m.content.includes(n) || m.speaker?.alias === n).map(m => m.id);
      if (ids.length) await ChatMessage.deleteDocuments(ids);
    }, RUNNER).catch(() => {});
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
  });

  test('beside Perception; the player sees no radio; a mixed cart is two purchases', async ({ janitor, player2 }) => {
    const gm = janitor.page, p2 = player2.page;
    const runner = await createTestActor(gm, { name: RUNNER, ownerUserName: 'Player2', withToken: false, system: { nuyen: 5000 },
      items: [{ name: 'Fixer Frankie', type: 'contact', system: { archetype: 'Fixer', connection: 2 } }] });
    created.push(runner.id);

    // The button moved.
    expect(await whereIsBuy(p2)).toEqual({ besidePerception: true, onBio: false });

    // The player sees the routing, never the choice.
    const dlg = await openBuy(p2);
    expect(await dlg.evaluate(d => getComputedStyle(d.querySelector('#sr-buy-how')).display), 'no radio for the player').toBe('none');

    // A legal line alone → the store.
    await fillLine(dlg, { name: 'Medkit', cost: 200, legality: 'Legal' });
    expect(await dlg.locator('#sr-buy-route').textContent()).toMatch(/At the store/);
    expect(await dlg.locator('button[data-action="ok"]').textContent()).toMatch(/Buy at the store/);

    // Into the cart, then a restricted line → split.
    await dlg.locator('#sr-buy-add').click();
    await fillLine(dlg, { name: 'Ares Predator', cost: 450, legality: '5P-N' });
    const route = (await dlg.locator('#sr-buy-route').textContent()).replace(/\s+/g, ' ');
    expect(route).toMatch(/1 at the store/);
    expect(route).toMatch(/1 through a contact/);
    expect(await dlg.locator('button[data-action="ok"]').textContent()).toMatch(/Buy & find a source/);
    expect(await dlg.evaluate(d => getComputedStyle(d.querySelector('#sr-buy-contact')).display), 'the contact fields show').not.toBe('none');

    // Confirm → a 🏪 store card for the Medkit and an Etiquette Test for the Predator.
    const before = await p2.evaluate(() => game.messages.contents.at(-1)?.id ?? null);
    await dlg.locator('button[data-action="ok"]').click();
    const posted = await p2.waitForFunction(prev => {
      const msgs = game.messages.contents; const i = prev ? msgs.findIndex(m => m.id === prev) : -1;
      const after = msgs.slice(i + 1);
      const store = after.find(m => m.content.includes('At the store') && m.content.includes('sr-buy-pay-btn'));
      // the Etiquette Test's outcome card (Source found / no successes) — a 💥 side wave is labelled "sourcing"
      const source = after.find(m => m !== store && /Ares Predator/.test(m.content + (m.flavor ?? '')));
      return store && source ? { store: store.content, source: source.content + (source.flavor ?? '') } : null;
    }, before, { timeout: 30_000 }).then(h => h.jsonValue());
    expect(posted.store).toContain('Medkit');
    expect(posted.store).not.toContain('Predator');
    expect(posted.source).toContain('Ares Predator');

    // The GM keeps the override.
    await whereIsBuy(gm);
    const gmDlg = await openBuy(gm);
    expect(await gmDlg.evaluate(d => getComputedStyle(d.querySelector('#sr-buy-how')).display), 'the GM sees the radio').not.toBe('none');
  });
});
