/**
 * The Orthodox deck and its sheet in a live Orthodox world — LIVE-CHECKS.md §§18, 76, 102: which packs show, the two pickers, user mode and the notes on the
 * tab, the Hacking Pool as one number, its limits, one dump shock card for a full monitor, a held 💥, the mode migration. Needs `E2E_ORTHODOX=1`.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, orthodoxWorld } from './foundry.mjs';

const flat = s => s.replace(/\s+/g, ' ').trim();
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const press = loc => loc.evaluate(e => e.click());
const type = (loc, v) => loc.evaluate((e, v) => { e.value = v; for (const n of ['input', 'change']) e.dispatchEvent(new Event(n, { bubbles: true })); }, String(v));

test.describe('the Orthodox deck', () => {
  test.describe.configure({ timeout: 60_000 });
  orthodoxWorld(test);
  let created = [], host, id, ic, gm, page;
  test.beforeEach(async ({ janitor, player2 }) => {
    gm = janitor.page; page = player2.page; test.skip(await gm.evaluate(s => game.settings.get(s, 'matrixRuleset'), SYSTEM) !== 'orthodox', 'run with E2E_ORTHODOX=1');
    for (const p of [gm, page]) p.setDefaultTimeout(8_000); await closeDialogs(page, gm); await clearChatAll(gm); await sweepTestActors(gm);
    [host, ic] = await gm.evaluate(async () => { const h = await Actor.create({ name: '__TEST Deck Host', type: 'host', ownership: { default: 1 }, system: { orthodoxSecurityCode: 'Green', orthodoxSecurityValue: 6, orthodoxSubsystems: { access: 5, control: 5, index: 4, files: 6, slave: 3 } } });
      const i = await Actor.create({ name: '__TEST Deck Killer', type: 'ic', ownership: { default: 1 }, system: { rating: 6, orthodoxIcType: 'Killer', orthodoxProactive: true, activeHostId: h.id, deployed: true } }); return [h.id, i.id]; });
    id = (await createTestActor(gm, { name: '__TEST Deck Owner', ownerUserName: 'Player2', x: 1500, y: 1500, items: [{ name: 'Computer', type: 'skill', system: { rating: 2, linkedAttribute: 'intelligence', category: 'Active' } }],
      system: { attributes: { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 4 }, charisma: { base: 4 }, intelligence: { base: 6 }, willpower: { base: 4 }, reaction: { base: 5 } }, matrixUserMode: '', orthodoxDeck: { mccp: 8, bod: 5, evasion: 4, masking: 5, sensor: 4 }, orthodoxRunState: { currentHostId: host, alertLevel: 'none' } } })).id;
    created = [host, ic, id]; await page.waitForFunction(([i, h, c]) => game.actors.get(i) && game.actors.get(h) && game.actors.get(c), [id, host, ic]);
  });
  test.afterEach(async () => { await dice(null); await closeDialogs(page, gm); if (created.length) await deleteActors(gm, created); created = []; await sweepTestActors(gm); await clearChatAll(gm); });

  const dice = face => Promise.all([gm, page].map(p => p.evaluate(f => { const proto = game.sr3e.SR3EActor.prototype; globalThis.__trueWave ??= proto._rollWave;
    proto._rollWave = f ? function (...a) { const was = Math.random; Math.random = () => (f - 0.5) / 6; try { return globalThis.__trueWave.apply(this, a); } finally { Math.random = was; } } : globalThis.__trueWave; }, face)));
  const cardLoc = (p, re) => p.locator(`${CHAT_LOG} .message`, { hasText: re }).last();
  const card = async (p, re) => { const c = cardLoc(p, re); await c.waitFor({ state: 'attached' }); return flat(await c.innerText()); };
  const seen = (p, re) => p.locator(`${CHAT_LOG} .message`, { hasText: re }).count();
  const get = (e, i = id) => gm.evaluate(`(() => { const a = game.actors.get('${i}'); return ${e}; })()`);
  const set = (u, i = id) => gm.evaluate(({ i, u }) => game.actors.get(i).update(u), { i, u });
  const open = async (p, js, re) => { await fireAndForget(p, `await ${js};`); const d = box(p, re); await d.waitFor(); return d; };
  const tab = () => page.locator('.application.sheet.actor:not(.ic):not(.host) .tab[data-tab="matrix"]').last();
  const sheet = async () => { await page.evaluate(i => { const s = game.actors.get(i).sheet; s._activeTab = 'matrix'; return s.render({ force: true }); }, id); await tab().waitFor({ state: 'attached' }); return tab(); };
  const add = async (name, rating, category = 'attack') => { await gm.evaluate(({ i, o }) => game.actors.get(i).createEmbeddedDocuments('Item', [o]), { i: id, o: { name, type: 'program', system: { category, rating, multiplier: 4 } } }); await page.waitForFunction(({ i, name }) => game.actors.get(i).items.getName(name), { i: id, name }); };

  test('the Orthodox packs show and the Defragged ones do not; the two pickers fill the sheet (SR3 pp.207, 220-222, 304)', async () => {
    const r = await gm.evaluate(async s => { await ui.compendium.render({ force: true }); const seen = n => { const li = [...ui.compendium.element.querySelectorAll('[data-pack]')].find(e => e.dataset.pack === `${s}.${n}`); return !!li && getComputedStyle(li).display !== 'none' && !li.hidden; };
      const find = async (n, name) => { const p = game.packs.get(`${s}.${n}`), ix = [...await p.getIndex()], d = await p.getDocument(ix.find(i => i.name === name)._id); await d.sheet.render({ force: true }); await new Promise(x => setTimeout(x, 400)); const v = [...d.sheet.element.querySelectorAll('input, [title], span, a')].map(e => (e.value || e.textContent).replace(/\s+/g, ' ').trim()).filter(v => /SR3 p\./.test(v) && v.length < 80); await d.sheet.close(); return v; };
      return { packs: ['sr3e-sr3-odm-cyberdecks', 'sr3e-sr3-odm-programs', 'sr3e-mdf-cyberdecks', 'sr3e-mdf-programs'].map(seen), fx: await find('sr3e-sr3-odm-cyberdecks', 'Fairlight Excalibur'), track: await find('sr3e-sr3-odm-programs', 'Track') }; }, SYSTEM);
    console.log('ZPACKS', JSON.stringify(r)); expect(r.packs).toEqual([true, true, false, false]); expect(r.fx.join()).toMatch(/SR3 p\.207 · SR3 p\.304/); expect(r.track.join()).toMatch(/SR3 p\.221/);
    const t = await sheet(); await press(t.locator('[data-action="addOrthodoxCyberdeck"]')); let d = box(page, /Browse Orthodox SR3 Cyberdecks/); await d.waitFor(); expect(await d.locator('.sk-row').count()).toBe(8); await press(d.locator('.sk-row', { hasText: 'Fairlight Excalibur' })); await press(d.locator('button[data-action="load"]')); await expect.poll(() => get('a.system.orthodoxDeck.deckModel')).toBe('Fairlight Excalibur');
    expect(await get("['mccp', 'hardening', 'activeMemory', 'storageMemory', 'ioSpeed', 'responseIncrease'].map(k => a.system.orthodoxDeck[k])")).toEqual([12, 6, 3000, 5000, 600, 3]);
    await press(tab().locator('[data-action="addOrthodoxProgram"]')); d = box(page, /Browse Orthodox SR3 Programs/); await d.waitFor(); const rows = (await d.locator('.sk-row').allInnerTexts()).map(flat); console.log('ZPROGS', rows.length, JSON.stringify(rows)); expect(rows.length).toBe(22); expect(rows.filter(x => /^Attack/.test(x)).length).toBe(4); expect(rows.find(x => /^Track/.test(x))).toMatch(/×8/);
    await press(d.locator('.sk-row', { hasText: 'Track' })); await press(d.locator('button[data-action="add"]')); await expect.poll(() => get("a.items.getName('Track')?.system.multiplier")).toBe(8);
  });

  test('a user mode picked on the sheet is kept; no hot ASIST, no pool, and the tab says why; the pool comes back as it was (Matrix p.26, SR3 p.44)', async () => {
    await sheet(); const mode = async (m, re) => { await tab().locator('select[name="system.matrixUserMode"]').selectOption(m); await expect.poll(() => get('a.system.matrixUserMode')).toBe(m); await sheet(); await expect(tab().locator('select[name="system.matrixUserMode"]')).toHaveValue(m); if (re) await expect(tab()).toContainText(re); const v = flat(await tab().locator('.derived-block', { hasText: 'Hacking Pool' }).locator('.derived-value').innerText()); return [v, await get('a.system.derived.hackingPool')]; };
    const hot = await mode('VR-Hot'); await set({ 'system.hackingPoolSpent': 1 }); const cold = await mode('VR-Cold', /only a hot ASIST interface gives one \(Matrix p\.26\)/), ar = await mode('AR', /No Hacking Pool in AR/), trm = await mode('TRM', /No Hacking Pool in Tortoise mode/);
    const d = await open(page, `game.actors.get('${id}').rollOrthodoxSystemTest()`, /System Test/); expect(await d.locator('#ost-hp').getAttribute('max')).toBe('0'); await press(d.locator('button[data-action="cancel"]')); await d.waitFor({ state: 'detached' });
    const back = await mode('VR-Hot'); console.log('ZMODES', JSON.stringify({ hot, cold, ar, trm, back })); expect(hot[1]).toBe(4); expect([cold[1], ar[1], trm[1]]).toEqual([null, null, null]); expect(back[1]).toBe(4); expect(await get('a.system.derived.availableHackingPool'), 'the spent die is still spent').toBe(3);
  });

  test('the pool stops at the base dice and at the utility; a full monitor posts one dump shock card; the host run is Defragged only (SR3 pp.44, 226-227)', async () => {
    await set({ 'system.matrixUserMode': 'VR-Hot' }); await page.waitForFunction(i => game.actors.get(i).system.derived.hackingPool === 4, id); await dice(5);
    let d = await open(page, `game.actors.get('${id}').rollOrthodoxSystemTest()`, /System Test/); expect(flat(await d.innerText())).toMatch(/Hacking Pool \(0–2\):.*Capped at 2/); await type(d.locator('#ost-hp'), 4); await press(d.locator('button[data-action="ok"]')); await expect.poll(() => get('a.system.hackingPoolSpent')).toBe(2); await set({ 'system.hackingPoolSpent': 0 });
    await add('Attack (Serious)', 3); await page.evaluate(() => ui.notifications.clear()); d = await open(page, `game.actors.get('${id}').rollOrthodoxCybercombat()`, /Cybercombat/); await expect(d.locator('#occ-hp')).toHaveAttribute('max', '3'); await type(d.locator('#occ-hp'), 4); await press(d.locator('button[data-action="ok"]')); await expect.poll(() => get('a.system.hackingPoolSpent')).toBe(3); await expect(page.locator('#notifications')).toContainText(/Hacking Pool held to 3/);
    await clearChatAll(gm); await set({ 'system.orthodoxMatrixCM.value': 10 }); const c = await card(gm, /[Dd]ump shock/); console.log('ZDUMP', c); expect(c).toMatch(/6M Stun/); await gm.waitForTimeout(1200); expect(await seen(gm, /[Dd]ump shock/)).toBe(1);
    await set({ 'system.orthodoxMatrixCM.value': 8, 'system.hackingPoolSpent': 0 }); await clearChatAll(gm); d = await open(gm, `game.actors.get('${ic}').rollOrthodoxICAttack()`, /Attack Decker/); await d.locator('#icia-target').selectOption(id); await press(d.locator('button[data-action="ok"]')); const cc = gm.locator(`${CHAT_LOG} [data-twocorner="icia"]`).last(); await cc.waitFor({ state: 'attached' });
    expect(await cc.locator('.sr-icia-def-dice').isEditable() && await page.locator(`${CHAT_LOG} [data-twocorner="icia"] .sr-icia-def-dice`).last().isEditable()).toBe(true); expect(await page.locator(`${CHAT_LOG} [data-twocorner="icia"] .sr-corner-submit-btn[data-role="attacker"]`).last().isDisabled()).toBe(true); expect(await page.locator(`${CHAT_LOG} [data-twocorner="icia"] .sr-icia-def-hp`).last().inputValue()).toBe('0');
    await press(page.locator(`${CHAT_LOG} .sr-corner-submit-btn[data-role="defender"]`).last()); await page.waitForTimeout(400); await press(gm.locator(`${CHAT_LOG} .sr-corner-submit-btn[data-role="attacker"]`).last()); await press(cardLoc(gm, /IC Attack Result/).locator('.sr-icia-assign-btn')); await card(gm, /[Dd]ump shock/); await gm.waitForTimeout(1200); expect(await seen(gm, /Cyberdeck Crashed|⚡ Dumpshock — /)).toBe(1);
    await gm.evaluate(() => ui.notifications.clear()); await fireAndForget(gm, `const { SR3EHostRun } = await import('/systems/The2ndChumming3e/scripts/SR3EHostRun.js'); await SR3EHostRun.start(game.actors.get('${host}'));`); await expect(gm.locator('#notifications')).toContainText(/Matrix Defragged only/); expect(await gm.evaluate(async i => { const s = game.actors.get(i).sheet; await s.render({ force: true }); const n = s.element.querySelectorAll('[data-action="startHostRun"]').length; await s.close(); return n; }, host)).toBe(0);
  });

  test('at TN 7 both sides\' sixes are held, and the result waits for each 💥 (SR3 p.38)', async () => {
    await set({ 'system.matrixUserMode': 'VR-Hot' }); await dice(6); const d = await open(gm, `game.actors.get('${ic}').rollOrthodoxICAttack()`, /Attack Decker/); await d.locator('#icia-target').selectOption(id); await d.locator('#icia-atk-tn').fill('7'); await press(d.locator('button[data-action="ok"]'));
    const c = page.locator(`${CHAT_LOG} [data-twocorner="icia"]`).last(); await c.waitFor({ state: 'attached' }); await type(c.locator('.sr-icia-def-tn'), 8); await press(page.locator(`${CHAT_LOG} .sr-corner-submit-btn[data-role="defender"]`).last()); await page.waitForTimeout(400); await press(gm.locator(`${CHAT_LOG} .sr-corner-submit-btn[data-role="attacker"]`).last());
    const boom = p => p.locator(`${CHAT_LOG} button:enabled`, { hasText: /^\s*💥/ }); await boom(gm).first().waitFor({ state: 'attached' }); await gm.waitForTimeout(800); const n = await boom(gm).count(); console.log('ZBOOM', n, JSON.stringify(await boom(gm).allInnerTexts())); expect(n).toBe(2); expect(await seen(gm, /IC Attack Result/)).toBe(0);
    await press(boom(gm).first()); await gm.waitForTimeout(1200); expect(await seen(gm, /IC Attack Result/), 'one side still to roll').toBe(0); await press(boom(gm).first()); const out = await card(gm, /IC Attack Result/); console.log('ZHELD', out); expect(out).toMatch(/12/);
  });

  test('a tar pit\'s test waits in the ⏳ panel; a corrupted program warns and reloads (SR3 pp.228-230)', async () => {
    await set({ 'system.matrixUserMode': 'VR-Hot' }); await add('Analyze', 3, 'utility'); const pit = await gm.evaluate(async h => (await Actor.create({ name: '__TEST Deck Pit', type: 'ic', system: { rating: 6, orthodoxIcType: 'Tar Pit', orthodoxTarTarget: 'operational', activeHostId: h, deployed: true } })).id, host); created.push(pit); await dice(5);
    const d = await open(gm, `game.actors.get('${pit}').rollOrthodoxICAttack()`, /Tar Pit/); await d.locator('#tar-decker').selectOption(id); await d.locator('#tar-program').selectOption({ index: 0 }); await press(d.locator('button[data-action="ok"]')); const c = cardLoc(gm, /Analyze crashes/); await c.locator('.sr-tar-pit-btn').waitFor({ state: 'attached' });
    expect(await c.innerText()).toMatch(/⏳ Waiting on you: .*[Tt]ar/);
    await gm.evaluate(i => game.actors.get(i).items.getName('Analyze').update({ 'system.tarState': 'corrupted' }), id); await page.waitForFunction(i => game.actors.get(i).items.getName('Analyze').system.tarState === 'corrupted', id); await sheet(); await page.evaluate(() => ui.notifications.clear()); await press(tab().locator('[data-action="reloadProgram"]').first()); await expect(page.locator('#notifications')).toContainText(/wants a jack-out and an outside copy first/); await expect.poll(() => get("a.items.getName('Analyze').system.tarState")).toBe('');
  });

  test('the pool is one number everywhere, with or without a deck item; the mode migration (SR3 p.207)', async () => {
    const r = await gm.evaluate(async ({ s, host }) => { let doc; for (const p of game.packs.filter(x => x.documentName === 'Actor' && x.metadata.packageName === s)) { const e = [...p.index].find(i => i.name === 'Combat Decker'); if (e) { doc = game.actors.fromCompendium(await p.getDocument(e._id)); break; } } const a = await Actor.create({ ...doc, name: '__TEST Sample Decker' }); await a.unsetFlag(s, 'isTemplate'); await a.update({ 'system.matrixUserMode': 'VR-Hot' });
      const mk = (name, mode, h = host) => Actor.create({ name: `__TEST ${name}`, type: 'character', system: { attributes: { intelligence: { base: 5 } }, orthodoxDeck: { mccp: 6 }, matrixUserMode: mode, orthodoxRunState: { currentHostId: h } } }), held = await mk('Held', 'VR-Hot'), blank = await mk('Blank', ''), tortoise = await mk('Tortoise', 'TRM'), off = await mk('Off', '', '');
      await a.sheet.render({ force: true }); await new Promise(x => setTimeout(x, 500)); const el = a.sheet.element, tip = [...el.querySelectorAll('[title]')].filter(e => /SR3 p\.207/.test(e.title)).map(e => [e.title, [...e.querySelectorAll('input')].map(x => x.value).join('/')]), tabNow = [...el.querySelectorAll('.tab[data-tab="matrix"] .derived-block')].find(e => /Hacking Pool/.test(e.textContent))?.querySelector('.derived-value').textContent.trim(); await a.update({ 'system.hackingPoolSpent': 2 }); await new Promise(x => setTimeout(x, 400)); const spent = [...a.sheet.element.querySelectorAll('[title]')].filter(e => /SR3 p\.207/.test(e.title)).map(e => [...e.querySelectorAll('input')].map(x => x.value).join('/')); await a.sheet.close();
      await game.sr3e.SR3EMigrations.force(); const again = await game.sr3e.SR3EMigrations.force(); return { ids: [a, held, blank, tortoise, off].map(x => x.id), pool: a.system.derived.hackingPool, tip, tabNow, spent, held: held.system.derived.hackingPool, modes: [blank, tortoise, off].map(x => x.system.matrixUserMode), again }; }, { s: SYSTEM, host });
    created.push(...r.ids); console.log('ZONE', JSON.stringify(r)); expect([r.pool, r.held]).toEqual([4, 3]); expect(r.tabNow).toMatch(/^4/); expect(r.tip[0]?.[1]).toBe('4/4'); expect(r.spent[0]).toBe('2/4'); expect(r.modes).toEqual(['VR-Hot', 'TRM', '']); expect(r.again).toBe(0);
  });
});
