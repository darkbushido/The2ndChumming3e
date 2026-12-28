/**
 * Buying through a contact, haggling and paying (LIVE-CHECKS.md §40, TODO 82), and the karma / nuyen ledger (TODO 79) · SR3 pp.272-273.
 * Player2 is the buyer; the GM awards, and holds a card for somebody else's runner.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ONE = '__TEST Shopper', TWO = '__TEST Stranger';
const flat = s => s.replace(/\s+/g, ' ').trim();
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();

test.describe('buying and the ledger', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], mode = null;
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    mode = await gm.evaluate(async s => { const m = game.settings.get(s, 'timeMode'); await game.settings.set(s, 'timeMode', 'downtime'); return m; }, SYSTEM);
    const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 4 } };
    const contact = (name, archetype) => ({ name, type: 'contact', system: { archetype, connection: 2 } });
    created.push((await createTestActor(gm, { name: ONE, ownerUserName: 'Player2', x: 1300, y: 1700, system: { attributes, nuyen: 20000, karma: 20, totalKarma: 20, karmaPool: 1, metatype: 'human' },
      items: [contact('Tess', 'Talismonger'), contact('Frankie', 'Fixer'), { name: 'Pistols', type: 'skill', system: { rating: 3, linkedAttribute: 'quickness', category: 'Combat Skills' } }] })).id);
    created.push((await createTestActor(gm, { name: TWO, x: 1500, y: 1700, system: { attributes, nuyen: 20000 } })).id);
    // Every die the same face: five, or six when a test asks for it.
    await player2.page.evaluate(() => { window.__face = 0.7; window.__random = Math.random; Math.random = function () { return (new Error().stack ?? '').includes('_rollWave') ? window.__face : window.__random.call(Math); }; });
  });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await player2.page.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; }).catch(() => {});
    await gm.evaluate(({ s, m }) => game.settings.set(s, 'timeMode', m), { s: SYSTEM, m: mode });
    await closeDialogs(player2.page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  const sheet = async (page, tab = 'bio', n = ONE) => { await page.evaluate(async ({ n, tab }) => { const s = game.actors.getName(n).sheet; s._activeTab = tab; await s.render({ force: true }); }, { n, tab });
    await page.waitForFunction(n => !!game.actors.getName(n).sheet.element?.querySelector('[data-action="buyGear"]'), n); };
  const buy = async page => { await sheet(page); await page.evaluate(n => game.actors.getName(n).sheet.element.querySelector('[data-action="buyGear"]').click(), ONE);
    const d = page.locator('.application.dialog').filter({ has: page.locator('#sr-buy-route') }).last(); await d.waitFor(); return d; };
  const fill = (d, o) => d.evaluate((el, o) => { for (const [id, v] of Object.entries(o)) { const f = el.querySelector(`#sr-buy-${id}`); f.value = v; for (const t of ['input', 'change']) f.dispatchEvent(new Event(t, { bubbles: true })); } }, o);
  const card = (page, re) => page.locator(`${CHAT_LOG} .message`, { hasText: re }).last();
  const press = (page, re, sel) => card(page, re).locator(sel).evaluate(e => e.click());
  const face = (page, f) => page.evaluate(f => { window.__face = f; }, f);
  const ledger = (page, n = ONE) => page.evaluate(n => game.sr3e.Ledger.of(game.actors.getName(n).system).map(e => ({ kind: e.kind, from: e.from, to: e.to, reason: e.reason, by: e.by })), n);
  const newest = async page => (await ledger(page)).at(-1);

  test('the monofilament whip: the wait, 19 days, no source, haggled down and up, and paid (SR3 pp.272-273)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    let d = await buy(page);
    expect(await d.locator('#sr-buy-name').inputValue()).toBe('');
    expect(await d.locator('#sr-buy-name, #sr-buy-tn, #sr-buy-cost, #sr-buy-index').evaluateAll(l => l.filter(x => x.disabled || x.readOnly).length), 'editable').toBe(0);

    // A found firearm: whose contact is it?
    await d.locator('#sr-buy-search').fill('Ares Predator'); const hit = d.locator('.sr-buy-hit', { hasText: /Ares Predator/ }).first(); await hit.waitFor(); await hit.evaluate(e => e.click());
    expect(await d.locator('#sr-buy-name').inputValue()).toMatch(/Ares Predator/);
    const aff = async who => { await d.evaluate((el, who) => { const s = el.querySelector('#sr-buy-contact'); s.value = [...s.options].find(o => o.text.includes(who)).value; s.dispatchEvent(new Event('change', { bubbles: true })); }, who);
      return d.locator('#sr-buy-affinity').evaluate(e => [e.textContent, e.style.color]); };
    const poor = await aff('Tess'); expect(poor[0]).toMatch(/A Talismonger is a poor source for this/); expect(poor[1]).toContain('amber');
    await expect(d.locator('button[data-action="ok"]')).toBeEnabled();
    expect((await aff('Frankie'))[0]).toMatch(/^✓/);
    await d.locator('button[data-action="cancel"]').click(); await d.waitFor({ state: 'hidden' });

    const whip = async (dice, f) => { d = await buy(page); await fill(d, { name: 'Monofilament Whip', legality: '3P-V', tn: 24, time: 14, unit: 'day', cost: 3000, index: 3, reduce: 12, dice });
      expect(flat(await d.locator('#sr-buy-preview').textContent())).toBe('TN 12 · base time 38 days · Street Index 4.2 · asking ¥12,600');
      await clearChatAll(gm); await face(page, f); await d.locator('button[data-action="ok"]').click(); };
    await whip(2, 0.7);
    await card(page, /No source/).waitFor(); expect(flat(await card(page, /No source/).innerText())).toMatch(/The search is not over.*Try again with the wait set higher/);

    // Two sixes, and two more: 12 and 12.
    const source = async () => { await whip(2, 0.9); const found = card(page, /Source found/);
      await expect.poll(async () => { if (await found.count()) return true; await page.locator(`${CHAT_LOG} .sr-explode-btn:not([disabled])`).last().evaluate(e => e.click(), null, { timeout: 1500 }).catch(() => {}); return false; }, { timeout: 40_000 }).toBe(true);
      return flat(await found.innerText()); };
    const said = await source(); console.log('SOURCE', said.slice(0, 400));
    expect(said).toMatch(/2 successes · delivery in 19 days \(38 days ÷ 2\)/); expect(said).toMatch(/halfway, at 9\.5 days/); expect(said).toMatch(/Asking ¥12,600/);

    const haggle = async (mine, them, want) => { await face(page, 0.7); await press(page, /Source found/, '.sr-buy-negotiate-btn'); const n = titled(page, /^Negotiate/); await n.waitFor();
      for (const [id, v] of Object.entries({ dice: mine[0], tn: mine[1], them: them[0], theirtn: them[1] })) await n.locator(`#sr-neg-${id}`).fill(String(v));
      await n.locator('button[data-action="ok"]').click(); const c = card(page, want); await c.waitFor({ timeout: 40_000 }); return flat(await c.innerText()); };
    // The buyer loses by 2 — and may walk away.
    expect(await haggle([1, 12], [2, 2], /10% more/)).toMatch(/0 vs 2 — net 2 to the source.*¥12,600 → ¥13,860/);
    expect(await page.evaluate(n => game.actors.getName(n).system.nuyen, ONE)).toBe(20000);
    await source();
    expect(await haggle([4, 4], [1, 12], /20% off/)).toMatch(/4 vs 0 — net 4 to the buyer.*¥12,600 → ¥10,080/);
    await expect(card(page, /Source found/).locator('.sr-buy-pay-btn'), 'the asking price is no longer the price').toBeDisabled();

    await press(page, /20% off/, '.sr-buy-pay-btn');
    let ask = titled(page, /^Pay for/); await ask.waitFor(); expect(flat(await ask.innerText())).toMatch(/Deduct ¥10,080 from .* ¥20,000/);
    await ask.locator('button[data-action="no"]').click(); await ask.waitFor({ state: 'hidden' });
    expect(await page.evaluate(n => game.actors.getName(n).system.nuyen, ONE), 'asked first').toBe(20000);
    await press(page, /20% off/, '.sr-buy-pay-btn'); ask = titled(page, /^Pay for/); await ask.waitFor(); await ask.locator('button[data-action="yes"]').click();
    await expect.poll(() => page.evaluate(n => game.actors.getName(n).system.nuyen, ONE)).toBe(9920);
    expect(await newest(page)).toMatchObject({ kind: 'nuyen', from: 20000, to: 9920, reason: 'Bought Monofilament Whip' });

    // An item off the list arrives on the sheet.
    await clearChatAll(gm); d = await buy(page);
    await d.locator('#sr-buy-search').fill('Ares Predator'); await d.locator('.sr-buy-hit', { hasText: /Ares Predator/ }).first().evaluate(e => e.click());
    const gun = await d.locator('#sr-buy-name').inputValue(); await fill(d, { tn: 4, dice: 2, legality: '5P-N' }); await face(page, 0.7); await d.locator('button[data-action="ok"]').click();
    await card(page, /Source found/).waitFor(); await press(page, /Source found/, '.sr-buy-pay-btn'); ask = titled(page, /^Pay for/); await ask.waitFor(); await ask.locator('button[data-action="yes"]').click();
    await expect.poll(() => page.evaluate(({ n, gun }) => game.actors.getName(n).items.filter(i => i.name === gun).length, { n: ONE, gun })).toBe(1);
    expect((await newest(page)).reason).toBe(`Bought ${gun}`);

    // A card for somebody else's runner: not this player's to press.
    await clearChatAll(gm);
    await fireAndForget(gm, `const a = game.actors.getName('${TWO}'); await game.sr3e.SR3EPurchase.onSourced({ buyerId: a.id, name: 'Medkit', unit: 'day', baseTime: 2, reducedBy: 0, lines: [{ name: 'Medkit', cost: 200, index: 1, quantity: 1, tn: 4, time: 2, unit: 'day' }] }, { successes: 1 });`);
    await card(page, /Source found/).waitFor();
    for (const b of ['.sr-buy-negotiate-btn', '.sr-buy-pay-btn']) { await expect(card(page, /Source found/).locator(b)).toBeDisabled(); await expect(card(gm, /Source found/).locator(b)).toBeEnabled(); }
  });

  test('the ledger: rewards, a skill, a typed total, nothing for nothing, a medical bill, and no rewriting by a player (TODO 79)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await gm.evaluate(() => document.querySelector('.sr3e-reward-btn').click()); const d = titled(gm, /^Session Rewards$/); await d.waitFor();
    await d.locator('.ka-team').first().fill('2'); await d.locator(`[data-actor-id="${created[0]}"]`).check(); await d.getByRole('button', { name: /^award$/i }).click();
    await expect.poll(async () => (await ledger(page)).some(e => e.reason === 'Session rewards')).toBe(true);
    await sheet(page); const rows = () => page.evaluate(n => [...game.actors.getName(n).sheet.element.querySelectorAll('.tab[data-tab="bio"] .sr-ledger-row')].map(r => r.innerText.replace(/\s+/g, ' ').trim()), ONE);
    expect((await rows()).join('|')).toMatch(/\+\d.*Session rewards/);

    await fireAndForget(page, `const a = game.actors.getName('${ONE}'); await a.sheet.constructor._onSpendKarmaCalculator.call(a.sheet);`);
    const k = titled(page, /^Spend Karma — /); await k.waitFor(); const id = await page.evaluate(n => game.actors.getName(n).items.getName('Pistols').id, ONE);
    await k.locator(`input[value="skill:${id}:rating"]`).check(); await k.getByRole('button', { name: /^spend karma$/i }).click();
    await expect.poll(async () => (await ledger(page)).find(e => e.reason === 'Pistols → 4')?.kind).toBe('karma');
    const spent = (await ledger(page)).find(e => e.reason === 'Pistols → 4'); expect(spent.to).toBeLessThan(spent.from);

    // A total typed in the box.
    await page.waitForTimeout(500); await sheet(page);
    const type = v => page.evaluate(({ n, v }) => { const f = game.actors.getName(n).sheet.element.querySelector('[name="system.nuyen"]'); f.value = v; f.dispatchEvent(new Event('change', { bubbles: true })); }, { n: ONE, v });
    await type('12345'); await expect.poll(() => page.evaluate(n => game.actors.getName(n).system.nuyen, ONE)).toBe(12345);
    expect(await newest(page)).toMatchObject({ from: 20000, to: 12345, reason: '' });
    await page.waitForTimeout(500); await sheet(page); console.log('ROWS', JSON.stringify(await rows())); expect((await rows()).find(r => /Nuyen −¥7,655/.test(r))).toMatch(/By hand/);
    const count = (await ledger(page)).length;
    await page.evaluate(n => game.actors.getName(n).sheet.submit(), ONE); await type('12345'); await page.waitForTimeout(1500);
    expect((await ledger(page)).length, 'nothing changed, nothing written').toBe(count);

    await fireAndForget(page, `const a = game.actors.getName('${ONE}'); await game.sr3e.SR3EHealing.act(document.createElement('button'), { act: 'charge', ownerId: a.id, patientId: a.id, amount: 400, what: 'Hospital, 2 days' });`);
    const c = titled(page, /^Charge /); await c.waitFor(); await c.locator('button[data-action="yes"]').click();
    await expect.poll(async () => (await newest(page)).reason).toBe('Medical: Hospital, 2 days');

    const wipe = p => p.evaluate(async n => { const said = []; const w = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { said.push(String(m)); return w.call(this, m, ...r); };
      try { await game.actors.getName(n).update({ 'system.ledger': [] }); } finally { ui.notifications.warn = w; } return [game.sr3e.Ledger.of(game.actors.getName(n).system).length, said.join('|')]; }, ONE);
    const refused = await wipe(page); console.log('WIPE', JSON.stringify(refused)); expect(refused[0]).toBe(count + 1); expect(refused[1]).toMatch(/SR3E: /);
    expect((await wipe(gm))[0]).toBe(0);
  });
});
