/**
 * ⏳ Healing takes time (TODO 196, SR3 pp.126-127) — LIVE-CHECKS.md §193.
 *
 * A player rests off Stun, records the result, records it again (warned), the GM moves the clock with Foundry's OWN
 * time control, and the due list lands the box. Then ✔ Apply now, and a recovery whose patient was hurt meanwhile.
 * The clock and the pending waits are put back afterwards.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, answerDialog } from './foundry.mjs';

const PC = '__TEST Resting Runner';

test.describe('healing over time', () => {
  let created = [], clockWas = 0, waitsWas = null;

  test.beforeEach(async ({ janitor }) => {
    await sweepTestActors(janitor.page);
    await clearChatAll(janitor.page);
    ({ clockWas, waitsWas } = await janitor.page.evaluate(() => ({ clockWas: game.time.worldTime, waitsWas: game.sr3e.SR3EOrders.state() })));
    const a = await createTestActor(janitor.page, { name: PC, ownerUserName: 'Player2', withToken: false,
      system: { attributes: { body: { base: 5 }, willpower: { base: 4 } }, wounds: { stun: { value: 4 } } } });
    created = [a.id];
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(janitor.page, player2.page);
    await janitor.page.evaluate(async ({ c, w }) => {
      if (c !== game.time.worldTime) await game.time.advance(c - game.time.worldTime);
      await game.settings.set('The2ndChumming3e', 'pendingWaits', w);
    }, { c: clockWas, w: waitsWas });
    await deleteActors(janitor.page, created);
    await clearChatAll(janitor.page);
  });

  const stun = page => page.evaluate(n => game.actors.getName(n).system.wounds.stun.value, PC);
  const mine = page => page.evaluate(n => game.sr3e.SR3EOrders.state().recoveries.filter(r => r.patientName === n), PC);

  /** Rest: post the card, the GM makes it certain (12 dice, TN 2), the player rolls. Returns the result card's id and its buttons. */
  async function rest(p2, gm) {
    const had = await p2.evaluate(() => game.messages.contents.map(m => m.id));
    await p2.evaluate(n => { game.sr3e.SR3EHealing.setup(game.actors.getName(n), 'stun'); }, PC);
    const cardId = await p2.waitForFunction(h => game.messages.contents.find(m => !h.includes(m.id) && m.content.includes('sr-heal-roll-btn'))?.id ?? null, had)
      .then(h => h.jsonValue());
    await gm.evaluate(id => game.messages.get(id).setFlag('The2ndChumming3e', 'healRoll', { pool: 12, tn: 2 }), cardId);
    await p2.waitForFunction(id => game.messages.get(id).getFlag('The2ndChumming3e', 'healRoll')?.pool === 12, cardId);
    const press = `#chat .message[data-message-id="${cardId}"] .sr-heal-roll-btn`;
    await p2.locator(press).waitFor({ state: 'attached' });
    await p2.evaluate(s => document.querySelector(s).click(), press);
    const id = await p2.waitForFunction(({ h, c }) => game.messages.contents.find(m => !h.includes(m.id) && m.id !== c
      && /returns after/.test(m.content) && m.content.includes('sr-heal-act-btn'))?.id ?? null, { h: had, c: cardId }, { timeout: 20_000 }).then(h => h.jsonValue());
    await p2.locator(`#chat .message[data-message-id="${id}"] .sr-heal-act-btn`).first().waitFor({ state: 'attached' });
    return id;
  }
  const labels = (page, id) => page.evaluate(i => [...document.querySelectorAll(`#chat .message[data-message-id="${i}"] .sr-heal-act-btn`)].map(b => b.textContent.trim()), id);
  const click = (page, id, re) => page.evaluate(({ i, s }) => {
    [...document.querySelectorAll(`#chat .message[data-message-id="${i}"] .sr-heal-act-btn`)].find(b => new RegExp(s).test(b.textContent)).click();
  }, { i: id, s: re });

  test('📅 +1 day brings a stage of healing due: left waiting it keeps, confirmed the wound goes down a level (SR3 p.127)', async ({ janitor }) => {
    const gm = janitor.page, wound = () => gm.evaluate(n => game.actors.getName(n).system.wounds.physical.value, PC);
    await gm.evaluate(async n => { const a = game.actors.getName(n); await a.update({ 'system.wounds.physical.value': 6 }); await game.sr3e.SR3EOrders.startRecovery(a, { kind: 'lower', label: 'Serious heals to Moderate', time: '20 hours' }); }, PC);
    const tomorrow = async answer => { await gm.evaluate(() => { game.sr3e.SR3ECalendar?.open?.() ?? document.querySelector('.sr3e-calendar-btn').click(); });
      await answerDialog(gm, /World date/, /\+1 day/); const p = gm.locator('.sr-due-pick').first(); await p.waitFor();
      const ticked = await gm.evaluate(() => [...document.querySelectorAll('.sr-due-pick')].map(c => [c.checked, c.closest('label').textContent.trim()])); expect(ticked).toContainEqual([true, `⏳ ${PC}: Serious heals to Moderate`]);
      await gm.evaluate(n => { for (const c of document.querySelectorAll('.sr-due-pick')) c.checked = c.closest('label').textContent.includes(n); }, PC); await answerDialog(gm, /Due by/, answer); };
    await tomorrow(/leave them waiting/i); expect(await wound()).toBe(6); expect(await mine(gm)).toHaveLength(1);
    await tomorrow(/^confirm/i); await expect.poll(wound).toBe(3); expect(await mine(gm)).toHaveLength(0);
  });

  test('a recorded rest lands when Foundry\'s own clock moves', async ({ player2, janitor }) => {
    test.slow();
    const p2 = player2.page, gm = janitor.page;
    const session = await gm.evaluate(() => game.sr3e.SR3EOrders.waits());

    const first = await rest(p2, gm);
    const l = await labels(p2, first);
    expect(l.filter(t => /^(⏳ Record — lands in|✔ Apply now)/.test(t)), 'both are offered').toHaveLength(2);
    expect(l[0], 'the mode decides which is first').toMatch(session ? /^⏳ Record/ : /^✔ Apply now/);
    expect(await stun(p2), 'nothing is clicked for you').toBe(4);

    await click(p2, first, '^⏳ Record');
    await expect.poll(async () => (await mine(gm)).length, { timeout: 20_000 }).toBe(1);
    expect(await stun(gm), 'recording heals nothing yet').toBe(4);
    const [rec] = await mine(gm);
    expect(rec.dueAt, 'it has a landing time').toBeGreaterThan(await gm.evaluate(() => game.time.worldTime));
    expect(await gm.evaluate(() => game.sr3e.SR3EOrders.html(game.sr3e.SR3EOrders.state(), 'session', true))).toContain(PC);
    // The patient's own sheet says so.
    await p2.evaluate(n => { game.actors.getName(n).sheet.render({ force: true }); }, PC);
    await expect(p2.locator('.sr-recovering').first()).toContainText('lands', { timeout: 15_000 });
    await p2.evaluate(n => game.actors.getName(n).sheet.close(), PC);

    // The same step twice: warned, recorded anyway.
    const second = await rest(p2, gm);
    await p2.evaluate(() => { window.__w = []; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(m); return o.call(this, m, ...r); }; });
    await click(p2, second, '^⏳ Record');
    await expect.poll(async () => (await mine(gm)).length, { timeout: 20_000 }).toBe(2);
    expect((await p2.evaluate(() => window.__w)).join(' ')).toMatch(/already has 1 recovery waiting/);
    const dup = (await mine(gm)).find(r => r.id !== rec.id);
    await gm.evaluate(id => game.sr3e.SR3EOrders.dropRecovery(id), dup.id);

    // Foundry's own time control: the due list opens. Leave it: nothing. Move again: Confirm lands it.
    const tickMine = async () => {
      await gm.locator('.sr-due-pick').first().waitFor({ timeout: 20_000 });
      return gm.evaluate(id => { for (const c of document.querySelectorAll('.sr-due-pick')) c.checked = c.dataset.id === id;
        return document.querySelectorAll(`.sr-due-pick[data-id="${id}"]`).length; }, rec.id);
    };
    await gm.evaluate(() => { game.time.advance(3700); });
    expect(await tickMine(), 'the rest is on the due list').toBe(1);
    await answerDialog(gm, /Due by/, /leave them waiting/i);
    expect(await stun(gm)).toBe(4);
    expect(await mine(gm), 'left waiting').toHaveLength(1);

    // Hurt again meanwhile: the GM is warned that the wounds moved, and may still apply.
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.wounds.stun.value': 6 }), PC);
    await gm.evaluate(() => { game.time.advance(60); });
    expect(await tickMine()).toBe(1);
    await answerDialog(gm, /Due by/, /^confirm/i);
    const warn = gm.locator('.application.dialog, dialog[open]').filter({ hasText: 'Wounds changed since it started' }).first();
    await warn.waitFor({ timeout: 20_000 });
    await warn.getByRole('button', { name: /^yes/i }).click();
    await expect.poll(() => stun(gm), { timeout: 20_000 }).toBe(5);
    expect(await mine(gm)).toHaveLength(0);

    // ✔ Apply now: at once, nothing left waiting.
    const third = await rest(p2, gm);
    await click(p2, third, '^✔ Apply now');
    await expect.poll(() => stun(gm), { timeout: 20_000 }).toBe(4);
    expect(await mine(gm)).toHaveLength(0);
  });
});
