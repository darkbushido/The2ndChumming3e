/**
 * A player's decker on a host only the GM owns (Matrix Defragged): connecting lists them, a failed hack raises Overwatch, a mark is
 * noted, disconnecting takes them off. Each of these is a write to the HOST from the player's client (TESTING §231).
 */
import { test, expect } from './fixtures.mjs';
import { fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, CHAT_LOG } from './foundry.mjs';

const DECKER = '__TEST Host Decker', HOST = '__TEST Host';

test.describe('a decker on a GM-owned host', () => {
  let created = [];
  test.beforeEach(async ({ janitor }) => {
    await clearChatAll(janitor.page);
    await sweepTestActors(janitor.page);
    const d = await createTestActor(janitor.page, { name: DECKER, ownerUserName: 'Player2', system: { attributes: { intelligence: { base: 5 } } }, withToken: false });
    const h = await createTestActor(janitor.page, { name: HOST, type: 'host', system: {}, withToken: false });
    created = [d.id, h.id];
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(player2.page, janitor.page);
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
    await clearChatAll(janitor.page);
  });

  test('connect, Overwatch, a mark, disconnect', async ({ janitor, player2 }) => {
    const page = player2.page;
    expect(await page.evaluate(n => game.actors.getName(n).isOwner, HOST)).toBe(false);
    const press = () => fireAndForget(page, `const a = game.actors.getName(${JSON.stringify(DECKER)});
      await a.sheet.options.actions.setMatrixMode.call({ actor: a }, null, { dataset: { mode: 'VR-Cold' } });`);
    const host = () => janitor.page.evaluate(n => { const s = game.actors.getName(n).system; return { users: s.activeUsers.map(u => u.name), marks: s.activeUsers.flatMap(u => u.marks), ow: s.overwatchCurrent }; }, HOST);
    await press();
    const dlg = page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: /Enter Matrix/i }) }).first();
    await dlg.waitFor({ state: 'visible', timeout: 20_000 });
    await dlg.locator('#matrix-host').selectOption(created[1]);
    await dlg.getByRole('button', { name: /connect/i }).click();
    await expect.poll(host, { timeout: 15_000 }).toEqual({ users: [DECKER], marks: [], ow: 0 });

    // What a failed and a successful hack do to the host, as the roll's own client does it.
    await page.evaluate(async ({ h, d }) => { await game.sr3e.SR3EActor._incrementOverwatch(h, d); await game.sr3e.SR3EActor._addMatrixMark(d, 'node-1', h); }, { h: created[1], d: created[0] });
    await expect.poll(host, { timeout: 15_000 }).toEqual({ users: [DECKER], marks: ['node-1'], ow: 1 });

    await press();
    await expect.poll(host, { timeout: 15_000 }).toEqual({ users: [], marks: [], ow: 1 });
    await expect(page.locator(CHAT_LOG)).toContainText(/overwatch/i);
  });
});
