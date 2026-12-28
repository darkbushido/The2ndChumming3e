/**
 * Between runs — the 📒 Ledger tab and the GM's ✕ (LIVE-CHECKS.md §46), a Combat Pool typed under a gyro (§50), Attribute maximums and
 * specialisations in Spend Karma (§58), undoing an award and correcting the Karma Pool (§150), and contacts with a Level (§195).
 * SR3 pp.84, 244-246, 253-256, 282.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ONE = '__TEST Saver';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const flat = s => s.replace(/\s+/g, ' ').trim();

test.describe('between runs', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    player2.page.setDefaultTimeout(20_000); gm.setDefaultTimeout(20_000);
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(player2.page, janitor.page);
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });
  const make = async (gm, system = {}, items = []) => { created.push((await createTestActor(gm, { name: ONE, ownerUserName: 'Player2', x: 1300, y: 1700, items,
    system: { attributes: { body: { base: 5 }, quickness: { base: 4 }, strength: { base: 4 }, charisma: { base: 3 }, intelligence: { base: 4 }, willpower: { base: 2 } }, metatype: 'human', ...system } })).id); };
  const sys = (page, ...keys) => page.evaluate(({ n, keys }) => keys.map(k => foundry.utils.getProperty(game.actors.getName(n).system, k) ?? null), { n: ONE, keys });
  const sheet = async (page, tab) => {
    await page.evaluate(async ({ n, tab }) => { const st = game.actors.getName(n).sheet; st._activeTab = tab; await st.render({ force: true }); }, { n: ONE, tab });
    await page.waitForFunction(n => !!game.actors.getName(n).sheet.element?.querySelector('.tab'), ONE);
  };
  const click = (page, sel) => page.evaluate(({ n, sel }) => game.actors.getName(n).sheet.element.querySelector(sel).click(), { n: ONE, sel });
  const watch = page => page.evaluate(() => { window.__w = []; const f = ui.notifications.warn.bind(ui.notifications); ui.notifications.warn = (m, o) => { window.__w.push(String(m)); return f(m, o); }; });
  const said = page => page.evaluate(() => window.__w.join('|'));

  test('the Ledger tab: every entry, eight on Bio, and the GM\'s ✕ (TODO 153)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, { nuyen: 100, karma: 4 });
    for (let i = 1; i <= 10; i++) await gm.evaluate(({ n, v }) => game.actors.getName(n).update({ 'system.nuyen': v }), { n: ONE, v: 100 + i * 10 });
    const rows = (p, tab) => p.evaluate(({ n, tab }) => { const t = game.actors.getName(n).sheet.element.querySelector(`.tab[data-tab="${tab}"]`); return { rows: [...t.querySelectorAll('.sr-ledger-row')].map(r => r.innerText.replace(/\s+/g, ' ').trim()), x: t.querySelectorAll('[data-action="deleteLedgerEntry"]').length, more: t.textContent.match(/… and (\d+) older/)?.[1] ?? null }; }, { n: ONE, tab });
    await sheet(page, 'bio');
    const bio = await rows(page, 'bio');
    expect(bio.rows.length).toBe(8);
    const total = await page.evaluate(n => game.sr3e.Ledger.of(game.actors.getName(n).system).length, ONE);
    expect(bio.more).toBe(String(total - 8)); expect(total).toBeGreaterThanOrEqual(10);
    await click(page, '.tab[data-tab="bio"] a[data-tab="ledger"]');
    await page.waitForFunction(n => game.actors.getName(n).sheet.element.querySelector('.tab[data-tab="ledger"]').classList.contains('active'), ONE);
    let all = await rows(page, 'ledger');
    expect([all.rows.length, all.x]).toEqual([total, 0]);
    expect(all.rows[0]).toMatch(/\+¥10 ¥190 → ¥200 By hand/);
    expect(await page.evaluate(n => [...game.actors.getName(n).sheet.element.querySelectorAll('nav [data-tab], [data-action="switchTab"][data-tab]')].filter(a => !a.closest('.tab')).at(-1).dataset.tab, ONE), 'the last tab').toBe('ledger');

    await sheet(gm, 'ledger');
    all = await rows(gm, 'ledger');
    expect(all.x).toBe(total);
    const press = async yes => { await click(gm, '.tab[data-tab="ledger"] [data-action="deleteLedgerEntry"]'); const d = gm.locator('.application.dialog, dialog[open]').last(); await d.waitFor({ state: 'visible' }); const t = flat(await d.innerText()); await d.getByRole('button', { name: yes ? /yes|remove|confirm/i : /no|cancel/i }).last().click(); await d.waitFor({ state: 'hidden' }); return t; };
    const asked = await press(false);
    expect(asked).toMatch(/By hand/); expect(asked).toMatch(/not changed|stay/i);
    expect((await rows(gm, 'ledger')).rows.length).toBe(total);
    await press(true);
    await expect.poll(async () => (await rows(gm, 'ledger')).rows.length).toBe(total - 1);
    expect(await sys(gm, 'nuyen', 'karma')).toEqual([200, 4]);
    // A row drawn before another client's write: held on the old markup, then clicked.
    await watch(gm);
    await gm.evaluate(n => { const b = game.actors.getName(n).sheet.element.querySelector('.tab[data-tab="ledger"] [data-action="deleteLedgerEntry"]'); window.__stale = { idx: b.dataset.idx, entry: b.dataset.entry }; }, ONE);
    await page.evaluate(n => game.actors.getName(n).update({ 'system.nuyen': 999 }), ONE);
    await expect.poll(() => sys(gm, 'nuyen')).toEqual([999]);
    const before = await gm.evaluate(n => game.sr3e.Ledger.of(game.actors.getName(n).system).length, ONE);
    await gm.waitForTimeout(500);
    await gm.evaluate(n => { const b = game.actors.getName(n).sheet.element.querySelector('.tab[data-tab="ledger"] [data-action="deleteLedgerEntry"]'); b.dataset.idx = String(Number(window.__stale.idx) + 1); b.dataset.entry = window.__stale.entry; b.click(); }, ONE);
    await expect.poll(() => said(gm)).toMatch(/ledger changed since the sheet was drawn/);
    expect(await gm.evaluate(n => game.sr3e.Ledger.of(game.actors.getName(n).system).length, ONE)).toBe(before);
  });

  test('a Combat Pool total typed under a gyro reads back exactly (SR3 p.282)', async ({ janitor }) => {
    const gm = janitor.page;
    await make(gm, { karma: 0, karmaPool: 1 }, [{ name: 'Gyro Mount', type: 'gear', system: {} }]);
    const read = async () => { await gm.waitForTimeout(500); await sheet(gm, 'attributes'); return gm.evaluate(n => { const b = [...game.actors.getName(n).sheet.element.querySelectorAll('.derived-block')].find(x => /^Combat Pool/.test(x.querySelector('.derived-label')?.textContent ?? '')); return { total: Number(b.querySelector('.pool-total-input').value), tip: b.title, note: b.querySelector('.pool-note')?.textContent ?? '' }; }, ONE); };
    const type = (field, v) => gm.evaluate(({ n, field, v }) => { const i = game.actors.getName(n).sheet.element.querySelector(`[data-mod-field="${field}"]`); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); }, { n: ONE, field, v });
    let p = await read();
    expect(p.total).toBe(2); expect(p.note).toMatch(/halved by gyro/);
    await type('system.combatPoolMod', '4'); p = await read();
    expect(p.total).toBe(4); expect(p.tip).toMatch(/Manual modifier \+3/);
    for (const v of [2, 0]) { await type('system.combatPoolMod', String(v)); expect((await read()).total).toBe(v); }
    await gm.evaluate(async n => { const a = game.actors.getName(n); await a.items.getName('Gyro Mount').setFlag('The2ndChumming3e', 'stored', true); await a.update({ 'system.combatPoolMod': 0 }); }, ONE);
    expect((await read()).total).toBe(5);
    await type('system.combatPoolMod', '4');
    expect((await read()).total).toBe(4); expect(await sys(gm, 'combatPoolMod')).toEqual([-1]);
    await type('system.karmaPool', '3');
    await expect.poll(() => sys(gm, 'karmaPool')).toEqual([3]);
  });

  test('Spend Karma: the Attribute maximum, a base raise and its specialisation, and three improvements (SR3 pp.84, 244-245)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, { karma: 200, totalKarma: 200, metatype: 'troll', attributes: { body: { base: 16 }, quickness: { base: 4 }, strength: { base: 4 }, charisma: { base: 3 }, intelligence: { base: 4 }, willpower: { base: 2 } } },
      [{ name: 'Pistols', type: 'skill', system: { rating: 3, linkedAttribute: 'quickness', category: 'Combat Skills', specialisations: [{ name: 'Ares Predator', level: 2 }] } }]);
    const open = async () => { await fireAndForget(page, `const a = game.actors.getName('${ONE}'); await a.sheet.constructor._onSpendKarmaCalculator.call(a.sheet);`); const d = titled(page, /^Spend Karma — /); await d.waitFor({ state: 'visible' }); return d; };
    const line = (d, v) => d.locator(`label:has(input[value="${v}"])`).innerText().then(flat);
    const skill = () => page.evaluate(n => { const s = game.actors.getName(n).items.getName('Pistols'); return [s.id, s.system.rating, s.system.specialisations.map(x => x.level), game.actors.getName(n).system.karma]; }, ONE);
    let d = await open();
    expect(await line(d, 'attr:body')).toMatch(/16 → 17 above limit 11 — 3×/);
    await d.getByRole('button', { name: /cancel/i }).click(); await d.waitFor({ state: 'detached' });      // the closing window is still found while it fades
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.attributes.body.base': 17 }), ONE); await page.waitForFunction(n => game.actors.getName(n).system.attributes.body.base === 17, ONE);
    d = await open();
    expect(await line(d, 'attr:body')).toMatch(/17 → 18 past max 17/);
    const [id] = await skill();
    const buy = async v => { d = await open(); const l = await line(d, v), k = (await skill())[3]; await d.locator(`input[value="${v}"]`).check(); await d.getByRole('button', { name: /^spend karma$/i }).click(); await d.waitFor({ state: 'hidden' }); await expect.poll(async () => (await skill())[3]).toBeLessThan(k); return { l, cost: k - (await skill())[3], now: (await skill()).slice(1, 3) }; };
    await d.getByRole('button', { name: /cancel/i }).click(); await d.waitFor({ state: 'hidden' });
    expect((await buy(`skill:${id}:rating`)).now, 'still 5 dice').toEqual([4, [1]]);
    expect((await buy(`skill:${id}:rating`)).now).toEqual([5, [0]]);
    expect((await buy(`skill:${id}:rating`)).now).toEqual([6, [0]]);
    // The GM's ↺, newest first: rating and specialisation come back together.
    const undo = async want => { await gm.waitForTimeout(500); await sheet(gm, 'ledger');
      await gm.evaluate(n => { const b = [...game.actors.getName(n).sheet.element.querySelectorAll('.tab[data-tab="ledger"] [data-action="undoKarmaSpend"]')].sort((x, y) => y.dataset.when - x.dataset.when); b[0].click(); }, ONE);
      const u = titled(gm, /^Undo — /); await u.waitFor({ state: 'visible' }); await u.getByRole('button', { name: /undo/i }).click(); await u.waitFor({ state: 'hidden' }); await expect.poll(async () => (await skill()).slice(1, 3)).toEqual(want); };
    await undo([5, [0]]); await undo([4, [1]]); await undo([3, [2]]);
    expect((await skill())[3]).toBe(200);
    // Three improvements in a row: 6, 7 and 8 dice on a base of 3 — the last two past twice the base, warned and bought.
    const costs = [];
    for (const want of [3, 4, 5]) { const b = await buy(`skill:${id}:improvespec:0`); expect(b.now).toEqual([3, [want]]); costs.push([b.cost, /over 6/.test(b.l)]); }
    expect(costs.map(c => c[1])).toEqual([false, true, true]);
    expect(costs[0][0]).toBeLessThan(costs[1][0]); expect(costs[1][0]).toBeLessThan(costs[2][0]);
    // The Rating typed on the item sheet: the specialisation keeps its 8 dice.
    await page.evaluate(async ({ n, id }) => { const s = game.actors.getName(n).items.get(id).sheet; await s.render({ force: true }); }, { n: ONE, id });
    await page.waitForFunction(({ n, id }) => !!game.actors.getName(n).items.get(id).sheet.element?.querySelector('[name="system.rating"]'), { n: ONE, id });
    await page.evaluate(({ n, id }) => { const i = game.actors.getName(n).items.get(id).sheet.element.querySelector('[name="system.rating"]'); i.value = '5'; i.dispatchEvent(new Event('change', { bubbles: true })); }, { n: ONE, id });
    await expect.poll(async () => (await skill()).slice(1, 3)).toEqual([5, [3]]);
    await page.evaluate(({ n, id }) => game.actors.getName(n).items.get(id).sheet.close(), { n: ONE, id });
  });

  test('undoing the first of two awards, and a Karma Pool larger than Total Karma gives (SR3 pp.244, 246)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, { karma: 0, totalKarma: 0, karmaPool: 1 });
    const award = async n => { await fireAndForget(gm, `const a = game.actors.getName('${ONE}'); await a.sheet.constructor._onAwardKarma.call(a.sheet);`); const d = titled(gm, /^Award Karma — /); await d.waitFor({ state: 'visible' }); await d.locator('#karma-amount').fill(String(n)); await d.getByRole('button', { name: /^award$/i }).click(); await d.waitFor({ state: 'hidden' }); await gm.waitForTimeout(700); };
    const now = () => sys(gm, 'karma', 'totalKarma', 'karmaPool');
    await award(5); expect(await now()).toEqual([5, 5, 1]);
    await award(5); expect(await now()).toEqual([9, 10, 2]);
    await sheet(gm, 'ledger');
    await gm.evaluate(n => { const b = [...game.actors.getName(n).sheet.element.querySelectorAll('.tab[data-tab="ledger"] [data-action="undoKarmaSpend"][data-kind="total"]')].sort((x, y) => x.dataset.when - y.dataset.when); b[0].click(); }, ONE);
    const u = titled(gm, /^Undo award — /); await u.waitFor({ state: 'visible' });
    const text = flat(await u.innerText());
    expect(text).toMatch(/Good Karma .4 \(9 → 5\) \(not this award's own split/); expect(text).toMatch(/Karma Pool .1 \(2 → 1\) \(not this award's own split/);
    await u.getByRole('button', { name: /undo/i }).click();
    await expect.poll(now).toEqual([5, 5, 1]);
    await award(5); expect(await now()).toEqual([9, 10, 2]);

    await gm.evaluate(n => game.actors.getName(n).update({ 'system.totalKarma': 34, 'system.karmaPool': 9 }), ONE);
    const notice = async p => { await p.waitForTimeout(500); await sheet(p, 'bio'); return p.evaluate(n => game.actors.getName(n).sheet.element.querySelector('.sr-karma-pool-excess')?.textContent.replace(/\s+/g, ' ').trim() ?? '', ONE); };
    expect(await notice(gm)).toMatch(/Karma Pool 9 is more than the 4 a Total Karma of 34 gives/);
    expect(await notice(page)).toBe('');
    const fix = async re => { await click(gm, '[data-action="correctKarmaPool"]'); const d = titled(gm, /^Correct Karma Pool/); await d.waitFor({ state: 'visible' }); await d.getByRole('button', { name: re }).click(); await d.waitFor({ state: 'hidden' }); };
    await fix(/cancel/i); expect(await sys(gm, 'karmaPool')).toEqual([9]);
    await fix(/set it/i); await expect.poll(() => sys(gm, 'karmaPool', 'karma', 'totalKarma')).toEqual([4, 9, 34]);
    expect(await notice(gm)).toBe('');
    expect(await gm.evaluate(n => game.sr3e.Ledger.of(game.actors.getName(n).system).filter(e => /Karma Pool corrected to Total Karma/.test(game.sr3e.Ledger.why(e))).length, ONE)).toBe(1);
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.karmaPool': 2 }), ONE);
    expect(await notice(gm)).toBe('');
  });

  test('contacts: the dots, the sheet, and Legwork starting from the Level (SR3 pp.253-256)', async ({ janitor }) => {
    const gm = janitor.page;
    await make(gm, {}, [{ name: 'Etiquette', type: 'skill', system: { rating: 4, linkedAttribute: 'charisma' } },
      { name: 'Ann One', type: 'contact', system: { level: 1, archetype: 'Fixer', charisma: 4, intelligence: 5, etiquette: 6 } }, { name: 'Bo Two', type: 'contact', system: { level: 2, archetype: 'Bartender' } }, { name: 'Cy Three', type: 'contact', system: { level: 3 } }]);
    const tab = await gm.evaluate(async n => { const st = game.actors.getName(n).sheet; await st.render({ force: true }); const id = [...st.element.querySelectorAll('.tab')].find(t => /Ann One/.test(t.textContent)).dataset.tab; const t = st.element.querySelector(`.tab[data-tab="${id}"]`);
      const row = m => { const r = [...t.querySelectorAll('.item-row')].find(x => x.textContent.includes(m)), c = [...r.querySelectorAll('.item-cell')].find(x => x.title); return [[...c.querySelectorAll('span')].filter(s => /gold/.test(s.getAttribute('style'))).length, c.title]; };
      return { rows: ['Ann One', 'Bo Two', 'Cy Three'].map(row), text: t.textContent }; }, ONE);
    expect(tab.rows.map(r => r[0])).toEqual([1, 2, 3]);
    for (const [, tip] of tab.rows) expect(tip).toMatch(/Intelligence|Willpower/);
    expect(tab.text).not.toMatch(/Loyalty|Connection/);

    const itemSheet = async name => { await gm.evaluate(async ({ n, name }) => { await game.actors.getName(n).items.getName(name).sheet.render({ force: true }); }, { n: ONE, name }); await gm.waitForTimeout(700);
      return gm.evaluate(({ n, name }) => { const e = game.actors.getName(n).items.getName(name).sheet.element, q = k => e.querySelector(`[name="system.${k}"]`)?.value ?? null; return { stats: ['level', 'charisma', 'intelligence', 'etiquette'].map(q), max: e.querySelector('[name="system.level"]')?.max ?? '', warned: /never start at Level 3/.test(e.textContent) }; }, { n: ONE, name }); };
    expect(await itemSheet('Ann One')).toMatchObject({ stats: ['1', '4', '5', '6'], warned: false });
    expect(await itemSheet('Bo Two')).toMatchObject({ warned: false });
    expect(await itemSheet('Cy Three')).toMatchObject({ warned: true });
    await gm.evaluate(n => { for (const i of game.actors.getName(n).items) i.sheet?.close?.(); return game.actors.getName(n).sheet.close(); }, ONE);
    const four = await gm.evaluate(async n => { const c = game.actors.getName(n).items.getName('Ann One'); try { await c.update({ 'system.level': 4 }); } catch { /* refused */ } return c.system.level; }, ONE);
    expect(four).toBeLessThanOrEqual(3);
    await gm.evaluate(n => game.actors.getName(n).items.getName('Ann One').update({ 'system.level': 1 }), ONE);

    await fireAndForget(gm, `const { SR3ELegwork } = await import('/systems/The2ndChumming3e/scripts/SR3ELegwork.js'); await SR3ELegwork.open();`);
    const d = titled(gm, /Legwork/); await d.waitFor({ state: 'visible' });
    await d.locator('#lw-actor').selectOption({ label: ONE });
    const pick = async name => { const v = await d.locator('#lw-contact option').evaluateAll((l, name) => l.find(o => o.textContent.includes(name)).value, name); await d.locator('#lw-contact').selectOption(v); await gm.waitForTimeout(500); };
    await pick('Bo Two');
    await expect(d.locator('#lw-level')).toHaveValue('2'); await expect(d.locator('#lw-dice')).toHaveValue('5');
    await d.locator('#lw-level').selectOption('3'); await expect(d.locator('#lw-dice')).toHaveValue('6');
    await pick('Ann One');
    await expect(d.locator('#lw-level')).toHaveValue('1'); await expect(d.locator('#lw-dice')).toHaveValue('4');
    await expect(d.locator('#lw-cha')).toHaveValue('4'); await expect(d.locator('#lw-int')).toHaveValue('5');
    await expect(d.locator('#lw-stats-note')).toHaveText('The stats typed on the contact.');
    await d.locator('input[name="lw-mode"][value="ear"]').check().catch(async () => { await d.locator('input[name="lw-mode"]').nth(1).check(); });
    await expect(d.locator('#lw-dice'), 'the contact\'s own Etiquette').toHaveValue('6');
    await d.locator('input[name="lw-mode"]').first().check();
    await pick('Bo Two');
    await d.locator('footer button, .form-footer button').first().click();
    await expect.poll(async () => { await gm.evaluate(() => document.querySelector('#chat .sr-explode-btn:not([disabled])')?.click()); return flat(await gm.locator(CHAT_LOG).innerText()); }).toMatch(/Level 2.*Willpower \(5\)/);
  });
});
