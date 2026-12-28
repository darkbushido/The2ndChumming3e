/**
 * Initiation tests from the player's seat — LIVE-CHECKS.md §144 (MitS pp.58-61, 69-70): the window's rows and numbers, the meditation ordeal with an
 * explosion in the middle, the astral signature, a teacher, a free spirit, a failure, Karma dice and who may press the buttons.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Ordeal Mage';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating, category = '', linkedAttribute = 'willpower') => ({ name, type: 'skill', system: { rating, category, linkedAttribute } });
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 6 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const forceFaces = (page, faces, rest = 1) => page.evaluate(({ f, rest }) => { window.__faces = [...f, ...Array(80).fill(rest)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, { f: faces, rest });

test.describe('initiation tests', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [], combat = null, gmWas = null;
  test.beforeEach(async ({ janitor, player2 }) => {
    for (const p of [janitor.page, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, janitor.page); await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = []; combat = null;
    gmWas = await janitor.page.evaluate(async s => { const w = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'off'); return w; }, SYSTEM);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    for (const p of [janitor.page, player2.page]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; }).catch(() => {});
    await closeDialogs(player2.page, janitor.page);
    await janitor.page.evaluate(async ({ s, w, c }) => { await game.settings.set(s, 'gmApprovesTN', w); await game.combats.get(c)?.delete(); }, { s: SYSTEM, w: gmWas, c: combat });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });
  const make = async (gm, o) => { const a = await createTestActor(gm, { ownerUserName: 'Player2', x: 1500, y: 1700, ...o, system: { attributes, ...o.system } }); created.push(a.id); return a.id; };
  const chat = page => page.locator(CHAT_LOG).evaluate(e => e.textContent.replace(/\s+/g, ' '));
  const card = async (page, re) => { const m = page.locator(`${CHAT_LOG} .message`, { hasText: re }).last(); await m.waitFor({ state: 'attached' }); return flat(await m.evaluate(e => e.textContent)); };
  const button = async (page, sel) => { const b = page.locator(`${CHAT_LOG} ${sel}`).last(); await b.waitFor({ state: 'attached' }); await press(b); };
  const init = async (page, id, key, title) => { await closeDialogs(page); await page.evaluate(async ({ id, key }) => { const s = game.actors.get(id).sheet; s._activeTab = 'magic'; await s.render({ force: true }); s.element.querySelector(`[data-sr-init="${key}"]`).click(); }, { id, key }); const w = titled(page, title); await w.waitFor(); return w; };
  const go = (w, a = 'go') => press(w.locator(`button[data-action="${a}"]`));
  const spy = p => p.evaluate(() => { if (!window.__w) { window.__w = []; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(m); return o.call(this, m, ...r); }; } return window.__w.splice(0).join(' | '); });
  const mage = (gm, more = {}) => make(gm, { name: MAGE, withToken: false, system: { magicType: 'Full Magician', magicTradition: 'Hermetic', karma: 40, nuyen: 100000, initiateGrade: 1, karmaPool: 6, upkeep: [{ id: 'l1', kind: 'lifestyle', level: 'Street', name: 'Street', cost: 0 }], ...more }, items: [sk('Sorcery', 6)] });
  const sys = (page, id, k) => page.evaluate(([i, k]) => foundry.utils.getProperty(game.actors.get(i).system, k), [id, k]);
  const pick = (w, sel, v) => w.locator(sel).evaluate((e, v) => { if (e.type === 'checkbox') e.checked = v; else e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const shown = w => w.evaluate(e => [...e.querySelectorAll('label.it-row')].filter(x => x.style.display !== 'none').map(x => x.textContent.trim()));
  const open = async (page, id, test) => { const w = await init(page, id, 'tests', /Initiation tests/); await pick(w, '#it-test', test); return w; };
  const info = async w => flat(await w.locator('#it-info').innerText());

  test('the window, the meditation ordeal, the quest and the signature (MitS pp.58-61)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page; const id = await mage(gm);
    let w = await open(page, id, 'meditation');
    console.log('POORBOX', await w.locator('#it-poor').isChecked()); const rows = {}; for (const t of ['meditation', 'prep', 'signature', 'learn', 'thesis']) { await pick(w, '#it-test', t); rows[t] = await shown(w); console.log('ROWS', t, JSON.stringify(rows[t]), await info(w)); }
    expect(rows).toEqual({ meditation: ['Grade sought', 'Lifestyle'], prep: ['Grade sought'], signature: ['Grade sought'], learn: ['Technique', 'Teacher', 'Teacher’s grade'], thesis: ['Skill', 'Lodge / library rating', 'Aid Study dice'] });
    await pick(w, '#it-test', 'meditation'); expect(await w.locator('#it-poor').isChecked(), 'the Street lifestyle ticks it').toBe(true);
    const withPenalty = [...(await info(w)).matchAll(/vs TN (\d+)/g)].map(m => +m[1]); await pick(w, '#it-wild', true); const without = [...(await info(w)).matchAll(/vs TN (\d+)/g)].map(m => +m[1]); console.log('TNS', withPenalty, without);
    expect(withPenalty).toHaveLength(3); expect(without).toEqual(withPenalty.map(n => n - 2)); await pick(w, '#it-wild', false); await pick(w, '#it-mod', '2'); expect(await info(w)).toMatch(/Strength: 6 dice vs TN 7/);

    // Three tests; every die of the first a 6 when its TN is 7 or more, so the second waits for the 💥 click.
    await clearChatAll(gm); await forceFaces(page, [6, 1, 1, 1], 5); await go(w, 'ok'); const boom = page.locator(`${CHAT_LOG} button`, { hasText: '💥' }); const done = page.locator(`${CHAT_LOG} .message`, { hasText: /Meditation ordeal, grade/ });
    let clicks = 0; for (let i = 0; i < 60 && !(await done.count()); i++) { for (const b of await boom.all()) { if (await b.isEnabled()) { if (!clicks) expect(await done.count(), 'the card waits for the click').toBe(0); await forceFaces(page, [6, 6, 6, 6, 6, 6], 5); await press(b); clicks++; console.log('BOOM', clicks, (await chat(page)).slice(0, 160)); } } await page.waitForTimeout(500); }
    expect(clicks, 'at least one 💥').toBeGreaterThan(0); const med = await card(page, /Meditation ordeal, grade/); console.log('MEDCARD', med); expect(med).toMatch(/grade 2/); expect(med).toMatch(/days? of meditation|the meditative cycle starts over/);

    await clearChatAll(gm); w = await open(page, id, 'prep'); const ptn = +(await info(w)).match(/TN (\d+)/)[1]; await forceFaces(page, ptn > 6 ? [1, 1, 1, 1, 1] : [5, 5, 5, 1, 1]); await go(w, 'ok'); let c = await card(page, /Preparing for the astral quest, grade/); console.log('PREP', ptn, c); expect(c).toMatch(/3 successes: 4 days|the book gives no preparation time/);

    await clearChatAll(gm); w = await open(page, id, 'signature'); const sig = await info(w); console.log('SIG', sig); await forceFaces(page, [1, 1, 1, 1, 1, 2]); await go(w, 'ok'); c = await card(page, /Astral signature, grade/); console.log('SIGCARD', c); expect(c).toMatch(/0 successes, 2 needed/);
    // Another player sees the button dead; the owner's click counts once, and it stays dead after a reload.
    const rec = p => p.locator(`${CHAT_LOG} .sr-init-record-btn`).last(); await rec(player3.page).waitFor({ state: 'attached' }); expect(await rec(player3.page).isDisabled()).toBe(true);
    await button(page, '.sr-init-record-btn'); await expect.poll(() => sys(gm, id, 'signatureFailures')).toBe(1); await expect.poll(() => rec(gm).isDisabled(), { message: 'spent on the GM\'s client' }).toBe(true);
    await page.reload(); await page.waitForFunction(() => globalThis.game?.ready, null, { timeout: 60_000 }); await rec(page).waitFor({ state: 'attached' }); await expect.poll(() => rec(page).isDisabled()).toBe(true);
    w = await open(page, id, 'signature'); expect(+(await info(w)).match(/TN (\d+)/)[1]).toBe(+sig.match(/TN (\d+)/)[1] + 1); await closeDialogs(page);
  });

  test('a teacher, a failure, a free spirit, Karma dice, and a grade with the technique still to learn (MitS pp.58, 69-70)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const id = await mage(gm); await spy(page);
    let w = await open(page, id, 'learn'); await pick(w, '#it-tech', 'centering'); await pick(w, '#it-rating', '3'); const t = await info(w); console.log('LEARN', t); const tn = +t.match(/TN (\d+)/)[1]; console.log('TEACHTN', tn);
    if (tn > 6) await pick(w, '#it-mod', String(5 - tn)); await pick(w, '#it-karma', '2'); const pool0 = await gm.evaluate(i => JSON.stringify([game.actors.get(i).system.karmaPool, game.actors.get(i).system.karmaPoolSpent]), id);
    await forceFaces(page, [5, 5, 1, 1, 1, 1, 1, 1]); await go(w, 'ok'); let c = await card(page, /Learning Centering from/); console.log('LEARNCARD', c); const s = +c.match(/(\d+) successes?: learned in/)[1], d = +c.match(/learned in (\d+) days?/)[1]; expect([s, d]).toEqual([2, 7]); expect(c).toMatch(/21,000¥/);
    console.log('KPOOL', pool0, await gm.evaluate(i => JSON.stringify([game.actors.get(i).system.karmaPool, game.actors.get(i).system.karmaPoolSpent]), id), (await chat(page)).slice(0, 700));
    await button(page, '.sr-init-record-btn'); await expect.poll(() => gm.evaluate(i => game.actors.get(i).system.metamagic.map(x => [x.key, x.via]), id)).toEqual([['centering', 'teacher']]);
    await button(page, '.sr-init-pay-btn'); await expect.poll(() => sys(gm, id, 'nuyen')).toBe(79000);
    // The GM takes the fee back from its ledger line, on today's balance.
    await gm.evaluate(i => game.actors.get(i).update({ 'system.nuyen': 80000 }), id); await gm.evaluate(async i => { const x = game.actors.get(i).sheet; x._activeTab = 'ledger'; await x.render({ force: true }); }, id); const undo = () => gm.evaluate(i => { const b = game.actors.get(i).sheet.element.querySelector('[data-action="undoKarmaSpend"][data-kind="nuyen"]'); b?.click(); return !!b; }, id); await expect.poll(undo).toBe(true);
    const uw = titled(gm, /Undo — Metamagic instruction/); await uw.waitFor(); console.log('UNDO', flat(await uw.innerText())); expect(flat(await uw.innerText())).toMatch(/Refund 21,000¥/); await go(uw, 'undo'); await expect.poll(() => sys(gm, id, 'nuyen')).toBe(101000); await expect.poll(undo, { message: 'undone once' }).toBe(false);

    await clearChatAll(gm); w = await open(page, id, 'learn'); await pick(w, '#it-tech', 'masking'); await pick(w, '#it-rating', '2'); await forceFaces(page, [1, 1, 1, 1, 1, 2]); await go(w, 'ok'); c = await card(page, /Learning Masking from/); console.log('FAILCARD', c); expect(c).toMatch(/No successes: not learned/);
    await button(page, '.sr-init-record-btn'); await expect.poll(() => gm.evaluate(i => game.actors.get(i).system.metamagicAttempts?.length, id)).toBe(1); w = await open(page, id, 'learn'); await pick(w, '#it-tech', 'masking'); const again = await info(w); console.log('AGAIN', again); expect(again).toMatch(/⚠.*Allowed, you are warned/);

    await pick(w, '#it-teacher', 'spirit'); await pick(w, '#it-tech', 'centering').catch(() => {}); await pick(w, '#it-tech', 'shielding'); await pick(w, '#it-rating', '5'); expect(flat(await w.locator('#it-rating-label').textContent())).toBe('Spirit Energy'); const price = +(await w.locator('#it-price').inputValue());
    await pick(w, '#it-tech', 'invoking'); const dbl = +(await w.locator('#it-price').inputValue()); console.log('PRICE', price, dbl); expect(price).toBeGreaterThan(0); expect(dbl).toBe(price * 2); await pick(w, '#it-tech', 'shielding');
    const stn = +(await info(w)).match(/TN (\d+)/)[1]; if (stn > 6) await pick(w, '#it-mod', String(5 - stn)); await clearChatAll(gm); await forceFaces(page, [5, 1, 1, 1, 1, 1]); await go(w, 'ok'); c = await card(page, /from a free spirit/); console.log('SPIRIT', stn, c); expect(c).toMatch(/learned in 14 days/);
    await button(page, '.sr-init-pay-btn'); await expect.poll(() => sys(gm, id, 'karma')).toBe(40 - price);

    // A grade with "Not yet": Magic and the grade rise, no technique comes with it.
    const before = await gm.evaluate(i => { const s = game.actors.get(i).system; return [s.initiateGrade, s.attributes.magic.value, s.metamagic.length]; }, id); await gm.evaluate(i => game.actors.get(i).update({ 'system.karma': 60 }), id); await page.waitForFunction(i => game.actors.get(i).system.karma === 60, id);
    await closeDialogs(page); const key = await page.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'magic'; await s.render({ force: true }); return [...s.element.querySelectorAll('[data-sr-init]')].map(b => `${b.dataset.srInit}:${b.textContent.trim().slice(0, 30)}`); }, id); console.log('KEYS', key.join(' | '));
    w = await init(page, id, 'initiate', /[Ii]nitiat/); await pick(w, '#i-option', 'technique'); await pick(w, '#i-tech', 'later'); console.log('GRADE', flat(await w.innerText()).slice(0, 500)); await go(w, await w.evaluate(e => e.querySelector('footer button[data-action]').dataset.action));
    await expect.poll(() => gm.evaluate(i => { const s = game.actors.get(i).system; return [s.initiateGrade, s.attributes.magic.value, s.metamagic.length]; }, id)).toEqual([before[0] + 1, before[1] + 1, before[2]]); console.log('SAID', await spy(page));
  });
});
