/**
 * What someone carries and who notices — the GM's 👁 Concealment view (LIVE-CHECKS.md §52), the sheet's badge and 👁 Scan (§99),
 * a missile launcher fired too close (§55), and a crash passenger whose seat-belt question is cancelled (§237).
 * SR3 pp.45, 111, 147, 231-232, 236-237.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const WHO = '__TEST Carrier', LOOK = '__TEST Looker', BARE = '__TEST Unarmed', OPEN = '__TEST Drawn';
const flat = s => s.replace(/\s+/g, ' ').trim();
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const pack = (page, name) => page.evaluate(async n => { for (const p of game.packs.filter(x => x.metadata.type === 'Item' && /sr3e-(sr3|cc)/.test(x.collection))) {
  const e = (await p.getIndex()).find(i => i.name === n); if (e) { const o = (await p.getDocument(e._id)).toObject(); return { name: o.name, type: o.type, system: o.system }; } } throw new Error(`no ${n}`); }, name);
const forceFaces = (page, faces) => page.evaluate(f => { window.__faces = [...f]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, faces);
const ring = page => page.evaluate(async () => { const { SR3EVisibleThreat: V } = await import('/systems/The2ndChumming3e/scripts/SR3EVisibleThreat.js'); return V._gfx && !V._gfx.destroyed ? V._gfx.geometry.graphicsData.length : 0; });
const items = (page, name) => page.evaluate(n => JSON.stringify(game.actors.getName(n).items.map(i => i.toObject().system)), name);

test.describe('carried and seen', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    for (const p of [janitor.page, player2.page, player3.page]) p.setDefaultTimeout(20_000);
    await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = [];
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    for (const p of [janitor.page, player2.page]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; }).catch(() => {});
    await closeDialogs(player2.page, player3.page, janitor.page);
    await janitor.page.evaluate(() => canvas.scene.update({ 'grid.distance': 1 }));
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });
  const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 4 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 3 } };
  const make = async (gm, o) => { const a = await createTestActor(gm, { system: { attributes }, y: 1700, ...o }); created.push(a.id); return a; };
  const put = async (gm, name, x, items, o = {}) => make(gm, { name, x, items: await Promise.all(items.map(async ([n, ready]) => { const i = await pack(gm, n); if ('ready' in i.system || ready) i.system.ready = !!ready; return i; })), ...o });

  test('👁 Concealment lists what shows, posts it, and rolls the test against one item (SR3 pp.231-237)', async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await put(gm, WHO, 1500, [['Ares Predator', true], ['Survival Knife'], ['Streetline Special'], ['Lined Coat'], ['Secure Jacket'], ['Obvious Cyberarm'], ['Synthetic Cyberarm'], ['Eyes, Cyber Replacement'], ['Wired Reflexes [1]']].slice(0, 8), { ownerUserName: 'Player2' });
    await make(gm, { name: LOOK, type: 'npc', x: 1700 });
    await gm.evaluate(async n => { const a = game.actors.getName(n); for (const [i, w] of [['Lined Coat', true], ['Secure Jacket', false]]) await a.items.getName(i).setFlag('The2ndChumming3e', 'worn', w);
      await a.createEmbeddedDocuments('Item', [{ name: 'Wired Reflexes [1]', type: 'cyberware', system: { cyberwareCategory: 'Bodyware' } }, { name: 'Fists', type: 'melee', system: { category: 'UNA' } }, { name: 'Hidden Katana', type: 'melee', system: { category: 'EDG', concealability: '3' } }]);
      await a.items.getName('Hidden Katana').setFlag('The2ndChumming3e', 'stored', true); }, WHO);
    const before = await items(gm, WHO);
    expect(await player2.page.locator('.sr3e-conceal-btn').count(), 'the GM\'s tool').toBe(0);
    await fireAndForget(gm, `game.sr3e.SR3EConcealment.open(game.actors.getName('${WHO}'));`);
    const d = titled(gm, /Concealment/); await d.waitFor();
    const rows = async () => (await d.locator('.cn-row').evaluateAll(l => l.map(r => [r.children[1].childNodes[0].textContent.trim().replace(/^\S+\s/, ''), r.querySelector('.cn-num').value, r.querySelector('.cn-num').disabled])));
    const got = await rows();
    expect(got).toEqual([['Ares Predator', expect.any(String), true], ['Obvious Cyberarm', '', true], ['Survival Knife', '6', false], ['Lined Coat', '8', false], ['Streetline Special', '8', false], ['Synthetic Cyberarm', '8', false], ['Eyes, Cyber Replacement', '', false]]);
    await expect(d.locator('.cn-row').nth(5)).toContainText(/clothing over it adds 3/);
    await d.locator('#cn-actor').selectOption({ label: LOOK });
    await expect(d.locator('#cn-rows')).toContainText('Nothing visible');
    await d.locator('#cn-actor').selectOption({ label: WHO });
    const row = n => d.locator('.cn-row').filter({ hasText: n });
    await row('Lined Coat').locator('.cn-show').uncheck();
    await row('Survival Knife').locator('.cn-num').fill('7');
    await d.getByRole('button', { name: /Post to chat/ }).click();
    const card = gm.locator(`${CHAT_LOG} .message`, { hasText: `What ${WHO} is carrying` }).last(); await card.waitFor();
    const said = flat(await card.innerText());
    expect(said).toMatch(/Survival Knife Concealability 7/); expect(said).not.toMatch(/Lined Coat/); expect(said).toMatch(/the lower it is, the easier to spot/);
    const btn = p => p.locator(`${CHAT_LOG} .sr-conceal-test-btn`).first();
    await btn(player2.page).waitFor({ state: 'attached' });
    await expect(btn(player2.page)).toBeDisabled(); await expect(btn(gm)).toBeEnabled();

    const ask = async () => { await btn(gm).evaluate(e => e.click()); const t = titled(gm, /Perception — Survival Knife/); await t.waitFor(); await t.locator('#cn-observer').selectOption({ label: LOOK }); return t; };
    let t = await ask();
    await expect(t.locator('#cn-dice')).toHaveValue('6');
    expect(await t.locator('input[name="cn-mode"]').count(), 'noticing and a search, no half rating').toBe(2);
    await expect(t.locator('#cn-out')).toContainText('Target number 7');
    await expect(t.locator('#cn-search')).toBeHidden();
    await t.locator('input[name="cn-mode"][value="search-full"]').check();
    await expect(t.locator('#cn-search')).toBeVisible();
    await expect(t.locator('#cn-out')).toContainText('Target number 7');
    await t.locator('#cn-prof').selectOption('amateur');
    await expect(t.locator('#cn-out')).toContainText('Target number 9');
    await t.locator('#cn-prof').selectOption('trained'); await t.locator('#cn-time').selectOption('strip-ish'); await t.locator('#cn-searcher').selectOption('control');
    await expect(t.locator('#cn-out')).toContainText('Target number 2 ');
    await t.locator('#cn-time').selectOption('strip');
    await expect(t.locator('#cn-out')).toContainText('no test');
    await t.getByRole('button', { name: /Roll/ }).click();
    await expect(gm.locator(CHAT_LOG)).toContainText('finds the weapon without a test');
    // One success: "something is there". The number is dropped to 4 so no die explodes.
    for (const [faces, hits, line] of [[[4, 1, 2, 3, 2, 3], 1, /1 success against TN 4 — .*something is there/i], [[4, 5, 6, 4, 5, 1], 5, /5 successes against TN 4 — .*no specifics/i]]) {
      t = await ask(); await t.locator('#cn-c').fill('4');
      await forceFaces(gm, faces); await t.getByRole('button', { name: /Roll/ }).click();
      await expect(gm.locator(`${CHAT_LOG} .message`, { hasText: 'Perception Success Table' }).last(), `${hits}`).toContainText(line);
    }
    expect(await items(gm, WHO), 'nothing written').toBe(before);
  });

  test('the badge and 👁 Scan: one roll, each token against its own number, rings for the observer only (SR3 p.231)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, { name: LOOK, ownerUserName: 'Player2', x: 1300 });
    await put(gm, WHO, 1500, [['Katana'], ['Survival Knife'], ['Lined Coat']], { type: 'npc' });
    await put(gm, OPEN, 1700, [['Streetline Special', true]], { type: 'npc' });
    await make(gm, { name: BARE, type: 'npc', x: 1900 });
    await gm.evaluate(n => game.actors.getName(n).update({ 'ownership.default': 2 }), BARE);
    const badge = async (p, n) => { await p.evaluate(n => game.actors.getName(n).sheet.render({ force: true }), n); await p.waitForTimeout(700); return p.evaluate(n => game.actors.getName(n).sheet.element.querySelector('.sr3e-threat-badge')?.textContent.replace(/\s+/g, ' ').trim() ?? null, n); };
    expect(await badge(gm, WHO)).toMatch(/Katana — Concealability 3/);
    expect(await badge(gm, OPEN)).toMatch(/Streetline Special — drawn, plain sight/);
    expect(await badge(gm, BARE)).toMatch(/No weapon carried/);
    await gm.evaluate(n => game.actors.getName(n).items.getName('Katana').setFlag('The2ndChumming3e', 'stored', true), WHO);
    expect(await badge(gm, WHO)).toMatch(/Survival Knife — Concealability 6/);
    await gm.evaluate(n => game.actors.getName(n).items.getName('Katana').setFlag('The2ndChumming3e', 'stored', false), WHO);
    await gm.evaluate(n => { for (const x of n) game.actors.getName(x).sheet.close(); }, [WHO, OPEN, BARE]);
    expect(await badge(page, BARE), 'an observer sees none').toBe(null);
    await page.evaluate(n => game.actors.getName(n).sheet.close(), BARE);
    expect(await badge(page, LOOK)).toMatch(/No weapon carried/);
    const before = await items(gm, WHO);
    const scan = async (faces, mod) => {
      await page.evaluate(n => game.actors.getName(n).sheet.element.querySelector('[data-action="scanThreats"]').click(), LOOK);
      const d = titled(page, /Scan for threats/); await d.waitFor();
      await expect(d.locator('#vt-dice')).toHaveValue('6'); expect(await d.innerText()).toMatch(/\d+ tokens on the scene/);
      await d.locator('#vt-mod').fill(String(mod)); await forceFaces(page, faces); await d.getByRole('button', { name: /Roll/ }).click();
      const c = page.locator(`${CHAT_LOG} .message`, { hasText: 'Ringed tokens read as armed' }).last(); await c.waitFor(); await page.waitForTimeout(800); return flat(await c.innerText());
    };
    let said = await scan([3, 3, 1, 1, 2, 2], 0);
    expect(said).toMatch(/__TEST Carrier — 2 successes against TN 3: Katana/);
    expect(said).toMatch(/__TEST Drawn — Streetline Special is in plain sight/);
    expect(said).not.toMatch(/Unarmed/);
    expect([await ring(page) >= 2, await ring(gm) >= 2, await ring(player3.page)], 'its player, the GM, nobody else').toEqual([true, true, 0]);
    expect(await player3.page.locator(CHAT_LOG).innerText()).not.toMatch(/scans for threats[\s\S]*Ringed/);
    await page.locator(`${CHAT_LOG} .sr-threat-clear-btn`).last().evaluate(e => e.click());
    expect([await ring(page), await ring(gm) >= 2], 'cleared here only').toEqual([0, true]);
    await clearChatAll(gm);
    said = await scan([3, 3, 1, 1, 2, 2], 1);
    expect(said, 'at +1 the katana is missed').not.toMatch(/Carrier/); expect(said).toMatch(/Drawn/);
    expect(await items(gm, WHO), 'nothing written').toBe(before);
  });

  test('a missile launcher at 12 m warns and still fires; at 25 m says nothing (SR3 p.111)', async ({ janitor }) => {
    const gm = janitor.page, L = 'Arbelast II MAW';
    const gun = await pack(gm, L), round = await pack(gm, 'Arbelast II MAW Rocket');
    const m = await make(gm, { name: WHO, x: 1300, items: [{ ...gun, system: { ...gun.system, ready: true } }, round, { name: 'Launch Weapons', type: 'skill', system: { rating: 6, linkedAttribute: 'intelligence' } }] });
    await gm.evaluate(async ({ n, L }) => { const a = game.actors.getName(n); await a.items.getName(L).update({ 'system.loadedRounds': 1, 'system.loadedAmmoType': 'regular', 'system.equippedAmmoId': a.items.getName('Arbelast II MAW Rocket').id }); }, { n: WHO, L });
    const marks = () => gm.evaluate(() => canvas.scene.regions.size + canvas.scene.drawings.size);
    const had = await marks();
    for (const [per, warned] of [[4, true], [10, false]]) {   // three squares away: 12 m, then 30 m
      await gm.evaluate(d => canvas.scene.update({ 'grid.distance': d }), per); await gm.waitForTimeout(1500);
      await gm.evaluate(async id => { const c = canvas.tokens.get(id).center; await canvas.animatePan({ x: c.x + 100, y: c.y, scale: 0.8, duration: 1 }); }, m.tokenId);
      await fireAndForget(gm, `await game.actors.getName('${WHO}').items.getName('${L}').rollWeapon();`);
      const d = titled(gm, /AoE Weapon Roll Options/i);
      for (let i = 0; i < 6 && !(await d.isVisible()); i++) {
        await gm.waitForTimeout(1200);
        const at = await gm.evaluate(id => { const c = canvas.tokens.get(id).center; const p = canvas.clientCoordinatesFromCanvas({ x: c.x + 3 * canvas.dimensions.size, y: c.y }); return { x: p.x, y: p.y }; }, m.tokenId);
        await gm.mouse.move(at.x + 5, at.y + 5, { steps: 4 }); await gm.mouse.move(at.x, at.y, { steps: 4 }); await gm.mouse.down(); await gm.mouse.up(); await gm.waitForTimeout(800);
      }
      await d.waitFor();
      const text = flat(await d.innerText());
      if (warned) expect(text).toMatch(/Under 20 m, a missile launcher's minimum range/); else expect(text).not.toMatch(/minimum range/);
      expect(await d.getByRole('button', { name: /roll/i }).first().isEnabled(), 'warned, never refused').toBe(true);
      await closeDialogs(gm); await gm.waitForTimeout(600);
    }
    expect(await marks(), 'a cancelled shot leaves no marker').toBe(had);
  });

  test('a grenade launcher at 3 m says a mini-grenade will not arm, and may still fire; at 30 m it does not (SR3 p.118)', async ({ janitor }) => {
    const gm = janitor.page, L = 'ArmTech MGL-6', gun = await pack(gm, L);
    const m = await make(gm, { name: WHO, x: 1300, items: [{ ...gun, system: { ...gun.system, ready: true, loadedRounds: 6, loadedAmmoType: 'regular' } }, { name: 'Launch Weapons', type: 'skill', system: { rating: 6, linkedAttribute: 'intelligence' } }] });
    for (const [per, warned] of [[1, true], [10, false]]) {   // three squares away
      await gm.evaluate(d => canvas.scene.update({ 'grid.distance': d }), per); await gm.waitForTimeout(1500);
      await gm.evaluate(async id => { const c = canvas.tokens.get(id).center; await canvas.animatePan({ x: c.x + 100, y: c.y, scale: 0.8, duration: 1 }); }, m.tokenId);
      await fireAndForget(gm, `await game.actors.getName('${WHO}').items.getName('${L}').rollWeapon();`);
      const d = titled(gm, /AoE Weapon Roll Options|Grenade.*Options/i);
      for (let i = 0; i < 6 && !(await d.isVisible()); i++) {
        await gm.waitForTimeout(1200);
        const at = await gm.evaluate(id => { const c = canvas.tokens.get(id).center; const p = canvas.clientCoordinatesFromCanvas({ x: c.x + 3 * canvas.dimensions.size, y: c.y }); return { x: p.x, y: p.y }; }, m.tokenId);
        await gm.mouse.move(at.x + 5, at.y + 5, { steps: 4 }); await gm.mouse.move(at.x, at.y, { steps: 4 }); await gm.mouse.down(); await gm.mouse.up(); await gm.waitForTimeout(800);
      }
      await d.waitFor(); const text = flat(await d.innerText());
      if (warned) expect(text).toMatch(/Under 5 m: a mini-grenade does not arm/); else expect(text).not.toMatch(/does not arm/);
      expect(await d.getByRole('button', { name: /roll/i }).first().isEnabled(), 'warned, never refused').toBe(true);
      await closeDialogs(gm); await gm.waitForTimeout(600);
    }
  });

  test('a crash passenger may cancel the seat-belt question and answer it later, once (SR3 p.147)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const a = await make(gm, { name: WHO, ownerUserName: 'Player2', x: 1500 });
    await gm.evaluate(async id => { const p = JSON.stringify({ passengerActorId: id, passengerName: 'x', power: 6, level: 'M', body: 5 });
      await ChatMessage.create({ content: `<div class="sr-roll-card"><div class="sr-soak-action"><button class="sr-ram-passenger-resist-btn" data-payload='${p}'>Resist</button></div></div>` }); }, a.id);
    const b = page.locator(`${CHAT_LOG} .sr-ram-passenger-resist-btn`).last(); await b.waitFor({ state: 'attached' });
    const owed = () => page.evaluate(async () => { const { SR3EOpenSteps: O } = await import('/systems/The2ndChumming3e/scripts/SR3EOpenSteps.js'); return O.openSteps().filter(r => r.step.cls === 'sr-ram-passenger-resist-btn').length; });
    expect(await owed()).toBe(1);
    await b.evaluate(e => e.click());
    const d = titled(page, /Resist Collision Damage/); await d.waitFor(); await closeDialogs(page); await page.waitForTimeout(1500);
    await expect(b).toBeEnabled(); expect(await owed(), 'still owed').toBe(1);
    await b.evaluate(e => e.click()); await d.waitFor();
    await expect(d.locator('#cp-out')).toContainText('6M'); await d.locator('#cp-belt').check(); await expect(d.locator('#cp-out')).toContainText('6L');
    await d.getByRole('button', { name: /Resist/ }).click();
    await expect(b).toBeDisabled(); await expect.poll(owed).toBe(0);
    await expect(gm.locator(`${CHAT_LOG} .sr-ram-passenger-resist-btn`).last(), 'the GM\'s copy too').toBeDisabled();
    expect(await page.evaluate(() => game.messages.contents.filter(m => /Successes/.test(m.content)).length), 'one roll').toBe(1);
  });
});
