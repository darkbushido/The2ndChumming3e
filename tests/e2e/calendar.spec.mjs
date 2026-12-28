/**
 * 📅 The world calendar (TODO 318) and 💴 upkeep (TODO 190) — LIVE-CHECKS.md §115.
 *
 *  · A new character carrying "DocWagon Gold" gets a yearly Upkeep row, paid until today + 1 year.
 *  · A stamped 📦 order counts its days left in the Orders window.
 *  · Moving the clock a year on OFFERS what came due; Confirm charges through the 📒 Ledger.
 * The world clock is put back afterwards.
 */
import { test, expect } from './fixtures.mjs';
import { deleteActors, sweepTestActors, answerDialog } from './foundry.mjs';

const PC = '__TEST Calendar Runner';

test.describe('📅 calendar and 💴 upkeep', () => {
  let created = [];
  let clockWas = 0;

  test.beforeEach(async ({ janitor }) => {
    await sweepTestActors(janitor.page);
    clockWas = await janitor.page.evaluate(() => game.time.worldTime);
    // ⚠ Created WITH its items in one call, as an archetype drag does — `createTestActor` embeds items
    // afterwards, which the createActor hook never sees (found in the live run, 2026-12-04).
    const id = await janitor.page.evaluate(async n => (await Actor.create({ name: n, type: 'character',
      ownership: { [game.users.getName('Player2').id]: 3 }, system: { nuyen: 30000 },
      items: [{ name: 'DocWagon Gold', type: 'gear', system: {} }] })).id, PC);
    created = [id];
  });

  test.afterEach(async ({ janitor }) => {
    await janitor.page.evaluate(async ({ was, name }) => {
      await game.time.advance(was - game.time.worldTime);
      const s = game.sr3e.SR3EOrders.state();
      await game.settings.set('The2ndChumming3e', 'pendingWaits', { ...s, orders: s.orders.filter(o => o.id !== '__test-cal') });
      const ids = game.messages.contents.filter(m => m.content.includes(name)).map(m => m.id);
      if (ids.length) await ChatMessage.deleteDocuments(ids);
    }, { was: clockWas, name: PC }).catch(() => {});
    await deleteActors(janitor.page, created);
    created = [];
    await sweepTestActors(janitor.page);
  });

  test('DocWagon is tracked, counted down, and offered when due', async ({ janitor }) => {
    const gm = janitor.page;

    // ── a new character tracks its DocWagon gear (ruled 2026-12-04) ──
    await expect.poll(() => gm.evaluate(n => game.actors.getName(n).system.upkeep.length, PC),
      { message: 'the DocWagon Gold row was added on creation' }).toBe(1);
    const row = await gm.evaluate(n => game.actors.getName(n).system.upkeep[0], PC);
    expect(row.kind).toBe('docwagon');
    expect(row.cost).toBe(25000);
    expect(row.period).toBe('year');
    const yearOn = await gm.evaluate(() => game.sr3e.SR3ECalendar.now());
    expect(row.paidUntil).toBeGreaterThan(yearOn + 364 * 86400);

    // ── a stamped order counts its days ──
    await gm.evaluate(async () => {
      const now = game.time.worldTime;
      const s = game.sr3e.SR3EOrders.state();
      await game.settings.set('The2ndChumming3e', 'pendingWaits', { ...s, orders: [...s.orders,
        { id: '__test-cal', buyerId: 'x', buyerName: 'Test', name: 'Test widget', price: 10, startedAt: now, dueAt: now + 3 * 86400 }] });
    });
    const html = await gm.evaluate(() => game.sr3e.SR3EOrders.html(game.sr3e.SR3EOrders.state(), 'session', true));
    expect(html).toContain('3 days left');

    // ── a year passes: the due list is OFFERED; Confirm renews through the Ledger ──
    const moved = gm.evaluate(() => game.sr3e.SR3ECalendar.setTime(game.sr3e.SR3ECalendar.now() + 366 * 86400));
    // Untick everything that is not ours — the test world may hold real waits and other characters' upkeep.
    await gm.locator('.sr-due-pick').first().waitFor({ timeout: 20_000 });
    await gm.evaluate(id => {
      for (const c of document.querySelectorAll('.sr-due-pick')) c.checked = c.dataset.actor === id;
    }, created[0]);
    await answerDialog(gm, /Due by/, /confirm/i);
    await moved;
    const after = await gm.evaluate(n => {
      const a = game.actors.getName(n);
      return { nuyen: a.system.nuyen, paidUntil: a.system.upkeep[0].paidUntil, reason: a.system.ledger.at(-1)?.reason ?? '' };
    }, PC);
    expect(after.nuyen).toBe(5000);
    expect(after.paidUntil).toBeGreaterThan(row.paidUntil);
    expect(after.reason).toContain('Upkeep: DocWagon Gold');
  });
});
