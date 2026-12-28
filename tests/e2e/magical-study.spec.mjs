/**
 * Learning a spell and writing a thesis — LIVE-CHECKS.md §§168, 169 (SR3 pp.180, 187, 246; MitS pp.47-48, 61): totem and Aid Study dice, Karma dice, and the thesis
 * ordeal's design test from the window to the Magic tab.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const SHAMAN = '__TEST Study Shaman', MAGE = '__TEST Study Mage';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating, category = '', linkedAttribute = 'willpower') => ({ name, type: 'skill', system: { rating, category, linkedAttribute } });
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 6 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const forceFaces = (page, faces, rest = 1) => page.evaluate(({ f, rest }) => { window.__faces = [...f, ...Array(80).fill(rest)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, { f: faces, rest });

test.describe('studying magic', () => {
  test.describe.configure({ timeout: 200_000 });
  let created = [], combat = null, gmWas = null;
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    player3.page.setDefaultTimeout(20_000);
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
  const go = (w, a = 'go') => press(w.locator(`button[data-action="${a}"]`));
  const spell = (name, category, more = {}) => ({ name, type: 'spell', system: { category, type: 'Physical', target: 'B', drain: '(DL)', range: 'LOS', duration: 'Instant', force: 4, ...more } });
  const change = (w, sel, v) => w.locator(sel).evaluate((e, v) => { if (typeof v === 'boolean') e.checked = v; else e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const spy = p => p.evaluate(() => { if (!window.__w) { window.__w = []; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(m); return o.call(this, m, ...r); }; } return window.__w.splice(0).join(' | '); });
  const known = [spell('Manabolt', 'Combat', { type: 'Mana', target: 'W', force: null }), spell('Detect Life', 'Detection', { type: 'Mana', target: '4', force: null }), spell('Mask', 'Illusion', { target: '4', force: null })];
  const learn = async (page, id, name) => { await closeDialogs(page); await fireAndForget(page, `const a = game.actors.get('${id}'); const { SR3ESpellLearning } = await import('/systems/The2ndChumming3e/scripts/SR3ESpellLearning.js'); await SR3ESpellLearning.open(a, a.items.getName('${name}'));`); const w = titled(page, new RegExp(`Learn a spell — ${name}`)); await w.waitFor(); return w; };
  const spyRolls = page => page.evaluate(() => { const A = game.sr3e.SR3EActor.prototype; window.__pools = []; if (!A.__spied) { A.__spied = true; const was = A.rollPool; A.rollPool = function (p, tn, l, ...r) { window.__pools.push([p, tn]); return was.call(this, p, tn, l, ...r); }; } });
  const pools = page => page.evaluate(() => window.__pools.splice(0));
  const roll = async (page, w, faces) => { await pools(page); await forceFaces(page, faces); await go(w, 'roll'); await expect(w).toBeHidden(); await expect.poll(() => page.evaluate(() => window.__pools.length)).toBe(1); return (await pools(page))[0]; };
  const warns = w => w.locator('#sp-bonus-warn').innerText();

  test('totem dice, Aid Study and Karma dice when learning a spell (SR3 pp.180, 187, 246)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const sham = await make(gm, { name: SHAMAN, withToken: false, system: { magicType: 'Full Magician', magicTradition: 'Shamanic', magicTotem: 'Rat', karma: 30, karmaPool: 6 }, items: [sk('Sorcery', 6), ...known] }); await spyRolls(page);
    let w = await learn(page, sham, 'Detect Life'); expect(await w.locator('#sp-totem').inputValue()).toBe('2'); await change(w, '#sp-aid', '4'); console.log('SHAMAID', await warns(w)); expect(await warns(w)).toMatch(/Aid Study is for a mage/);
    w = await learn(page, sham, 'Manabolt'); expect(await w.locator('#sp-totem').inputValue()).toBe('-1'); expect(flat(await w.innerText())).toMatch(/-1 die for combat spells/); await change(w, '#sp-totem', '0'); expect(await roll(page, w, [5, 5])).toEqual([6, 2]); await card(page, /studies Manabolt/);
    w = await learn(page, sham, 'Manabolt'); expect(await roll(page, w, [1, 1])).toEqual([5, 2]);
    // Two Karma dice cost 1 + 2.
    const spent = () => gm.evaluate(i => { const s = game.actors.get(i).system; return [s.karmaPool, s.karmaPoolSpent]; }, sham); await clearChatAll(gm); w = await learn(page, sham, 'Detect Life'); console.log('KROW', flat(await w.locator('label', { hasText: 'Karma Pool dice' }).innerText())); await change(w, '#sp-karma', '2'); await change(w, '#sp-force', '3'); expect(await roll(page, w, [6, 6, 1, 1])).toEqual([8, 6]); await expect.poll(spent).toEqual([6, 3]); const kc = await chat(page); console.log('KARMACARD', kc.slice(0, 700)); expect(kc).toMatch(/\+2 🍀/);
    let c = await card(page, /studies Detect Life/); console.log('STUDY', c); await button(page, '.sr-learnspell-btn'); await expect.poll(() => gm.evaluate(i => [game.actors.get(i).items.getName('Detect Life').system.force, game.actors.get(i).system.karma], sham)).toEqual([3, 27]);
    await gm.evaluate(i => game.actors.get(i).update({ 'system.karmaPool': 30, 'system.karmaPoolSpent': 0 }), sham); await page.waitForFunction(i => game.actors.get(i).system.karmaPool === 30, sham); await spy(page); w = await learn(page, sham, 'Manabolt'); await change(w, '#sp-karma', '6'); await roll(page, w, [1]); await expect.poll(() => spy(page), 'the warning comes with the spend').toMatch(/[Kk]arma/);

    const mage = await make(gm, { name: MAGE, withToken: false, system: { magicType: 'Full Magician', magicTradition: 'Hermetic', karma: 30 }, items: [sk('Sorcery', 6), { name: 'Sorcery Library (Rating 6)', type: 'gear', system: { rating: 6 } }, ...known] });
    w = await learn(page, mage, 'Mask'); expect(await w.locator('#sp-totem').inputValue()).toBe('0'); expect(flat(await w.innerText())).toMatch(/a mage has none/); await change(w, '#sp-totem', '1'); expect(await warns(w)).toMatch(/Totem modifiers are a shaman/); expect(await roll(page, w, [1])).toEqual([7, 2]);
    await gm.evaluate(i => game.actors.get(i).items.getName('Mask').setFlag('The2ndChumming3e', 'aidStudy', { dice: 4, element: 'fire', spiritId: 'none' }), mage); await page.waitForFunction(i => game.actors.get(i).items.getName('Mask').getFlag('The2ndChumming3e', 'aidStudy'), mage); w = await learn(page, mage, 'Mask'); expect(await w.locator('#sp-aid').inputValue()).toBe('4'); console.log('WRONG', await warns(w)); expect(await warns(w)).toMatch(/A fire elemental does not aid Illusion/); expect(await roll(page, w, [1])).toEqual([10, 2]);
    await gm.evaluate(i => game.actors.get(i).items.getName('Manabolt').setFlag('The2ndChumming3e', 'aidStudy', { dice: 4, element: 'fire', spiritId: 'none' }), mage); await page.waitForFunction(i => game.actors.get(i).items.getName('Manabolt').getFlag('The2ndChumming3e', 'aidStudy'), mage); w = await learn(page, mage, 'Manabolt'); expect(await w.locator('#sp-aid').inputValue()).toBe('4'); expect(await warns(w)).toBe('');
  });

  test('the thesis ordeal: its skill, dice, TN, days and the record (MitS pp.47-48, 61)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page; await spyRolls(page); const id = await make(gm, { name: MAGE, withToken: false, system: { magicType: 'Full Magician', magicTradition: 'Hermetic', karma: 30, initiateGrade: 1 }, items: [sk('Firearms', 8), sk('Conjuring', 4), sk('Sorcery', 6), { name: 'Sorcery Library (Rating 6)', type: 'gear', system: { rating: 6 } }] });
    const open = async i => { await closeDialogs(page); await page.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'magic'; await s.render({ force: true }); s.element.querySelector('[data-sr-init="tests"]').click(); }, i); const w = titled(page, /Initiation tests/); await w.waitFor(); await change(w, '#it-test', 'thesis'); return w; }; const info = async w => flat(await w.locator('#it-info').innerText());
    const shown = w => w.evaluate(e => [...e.querySelectorAll('label.it-row')].filter(x => x.style.display !== 'none').map(x => x.textContent.trim()));
    let w = await open(id); console.log('THESIS', await info(w)); expect(await w.locator('#it-tskill option').allInnerTexts()).toEqual(['Sorcery 6', 'Conjuring 4']); expect(await info(w)).toMatch(/6 dice vs TN 6/); expect(await info(w)).toMatch(/30 days/); expect(await info(w)).not.toMatch(/⚠/); expect((await shown(w)).join()).toMatch(/Aid Study dice/);
    await change(w, '#it-place', '4'); console.log('CAP', await info(w)); expect(await info(w)).toMatch(/4 dice.*caps/); await change(w, '#it-place', ''); console.log('NOLIB', await info(w)); expect(await info(w)).toMatch(/No lodge or Sorcery library on the sheet/); await change(w, '#it-place', '6'); await change(w, '#it-tskill', 'Conjuring'); console.log('CONJ', await info(w)); await change(w, '#it-tskill', 'Sorcery'); await change(w, '#it-tbonus', '2'); await change(w, '#it-mod', '1'); expect(await info(w)).toMatch(/8 dice vs TN 7/); await change(w, '#it-tbonus', '0'); await change(w, '#it-mod', '0');
    // Nothing: 15 days and no button.
    await forceFaces(page, [1, 1, 1, 1, 1, 2]); await go(w, 'ok'); let c = await card(page, /Thesis — Sorcery 6/); console.log('ABANDON', c); expect(c).toMatch(/15 days/); expect(await page.locator(`${CHAT_LOG} .sr-init-record-btn`).count()).toBe(0); expect(await gm.evaluate(i => !!game.actors.get(i).system.thesis?.written, id)).toBe(false);
    // TN 7 with a 6 to click: the card waits for it. Three successes: ten days.
    await clearChatAll(gm); w = await open(id); await change(w, '#it-mod', '1'); await forceFaces(page, [6, 6, 6, 1, 1, 1], 1); await go(w, 'ok'); const boom = page.locator(`${CHAT_LOG} button`, { hasText: '💥' }).last(); await boom.waitFor({ state: 'attached' }); expect(await page.locator(`${CHAT_LOG} .message`, { hasText: /Thesis — Sorcery 6/ }).count(), 'the 💥 first').toBe(0); await forceFaces(page, [3, 3, 3]); await press(boom);
    c = await card(page, /Thesis — Sorcery 6/); console.log('WRITTEN', c); expect(c).toMatch(/3 successes.*10 days.*loses a Magic point/); const rec = p => p.locator(`${CHAT_LOG} .sr-init-record-btn`).last(); await rec(player3.page).waitFor({ state: 'attached' }); expect(await rec(player3.page).isDisabled()).toBe(true); await press(rec(page)); await expect.poll(() => gm.evaluate(i => game.actors.get(i).system.thesis, id)).toMatchObject({ written: true, days: 10, skill: 'Sorcery' }); expect(await rec(page).isDisabled()).toBe(true);
    await page.reload(); await page.waitForFunction(() => globalThis.game?.ready, null, { timeout: 60_000 }); const tab = await page.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'magic'; await s.render({ force: true }); return s.element.textContent.replace(/\s+/g, ' ').match(/Thesis written \([^)]*\)/)?.[0]; }, id); console.log('TAB', tab); expect(tab).toBe('Thesis written (10 days, Sorcery)');
    const sham = await make(gm, { name: SHAMAN, withToken: false, system: { magicType: 'Full Magician', magicTradition: 'Shamanic', magicTotem: 'Rat' }, items: [sk('Sorcery', 5)] }); w = await open(sham); expect((await shown(w)).join()).toMatch(/Totem dice/); await change(w, '#it-place', '5'); await change(w, '#it-tbonus', '-1'); expect(await info(w)).toMatch(/4 dice/);
  });
});
