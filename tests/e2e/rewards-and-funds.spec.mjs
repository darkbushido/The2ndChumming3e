/**
 * Session's end and the sheet's money — 🎖 Session Rewards (LIVE-CHECKS.md §194), the GM's Karma boxes, why Combat Pool is lower, ± Funds (§47),
 * the action tracker's pips, the healing list's order and 🔎 Buy gear's search (§45). SR3 pp.105, 242-246, 282, 285.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ALPHA = '__TEST Zed Alpha', BRAVO = '__TEST Yan Bravo', NPC = '__TEST Bystander', GOON = '__TEST Aaron Goon';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const flat = s => s.replace(/\s+/g, ' ').trim();

test.describe('the end of a session, and money', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [player2.page, player3.page, gm]) p.setDefaultTimeout(20_000);
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    const attributes = { body: { base: 5 }, quickness: { base: 4 }, strength: { base: 4 }, charisma: { base: 3 }, intelligence: { base: 4 }, willpower: { base: 2 } };
    const add = async spec => { const a = await createTestActor(gm, spec); created.push(a.id); return a; };
    await add({ name: ALPHA, ownerUserName: 'Player2', x: 1300, y: 1700, system: { attributes, nuyen: 1000, karma: 5, totalKarma: 17, karmaPool: 1, metatype: 'elf' } });
    await add({ name: BRAVO, ownerUserName: 'Player3', x: 1500, y: 1700, system: { attributes, nuyen: 200, karma: 0, totalKarma: 0, karmaPool: 1, metatype: 'human' } });
    await add({ name: NPC, type: 'npc', x: 1700, y: 1700, system: { attributes, nuyen: 90 } });
    await add({ name: GOON, type: 'npc', x: 1900, y: 1700, system: { attributes } });
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    await closeDialogs(player2.page, player3.page, janitor.page);
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });
  const sys = (page, n, ...keys) => page.evaluate(({ n, keys }) => { const s = game.actors.getName(n).system; return keys.map(k => s[k] ?? null); }, { n, keys });
  const sheet = async (page, n, tab) => {
    await page.evaluate(async ({ n, tab }) => { const st = game.actors.getName(n).sheet; st._activeTab = tab; await st.render({ force: true }); }, { n, tab });
    await page.waitForFunction(n => !!game.actors.getName(n).sheet.element?.querySelector('.tab'), n);
  };
  const lastLedger = (page, n, kind) => page.evaluate(({ n, kind }) => { const l = game.sr3e.Ledger.of(game.actors.getName(n).system).filter(e => e.kind === kind); const e = l.sort((a, b) => b.when - a.when)[0]; return e ? `${e.from}→${e.to} ${game.sr3e.Ledger.why(e)} by ${e.by}` : ''; }, { n, kind });

  test('Session Rewards: a team share, individual awards and one who did not survive (SR3 pp.242-246)', async ({ janitor }) => {
    const gm = janitor.page;
    await gm.evaluate(() => document.querySelector('.sr3e-reward-btn').click());
    const d = titled(gm, /^Session Rewards$/);
    await d.waitFor({ state: 'visible' });
    const id = n => gm.evaluate(n => game.actors.getName(n).id, n), a = await id(ALPHA), b = await id(BRAVO);
    expect(await d.locator('[data-actor-id]:checked').count(), 'nobody starts ticked').toBe(0);
    const names = flat(await d.innerText());
    expect(names).toContain(ALPHA); expect(names).not.toContain(NPC); expect(names).not.toContain(GOON);
    const team = d.locator('.ka-team');
    for (let i = 0; i < await team.count(); i++) await team.nth(i).fill('1');
    const share = await team.count();
    await expect(d.locator('#sr-karma-reward')).toHaveValue(String(share));
    await d.locator('#sr-nuyen-reward').fill('500'); await d.locator('#sr-gear-notes').fill('a crate of medkits');
    for (const x of [a, b]) { await d.locator(`[data-actor-id="${x}"]`).check(); await d.locator(`[data-ind-for="${x}"] summary`).click(); }
    const pick = d.locator(`[data-ind-for="${a}"] .ka-pick`).first();
    const best = await pick.locator('option').evaluateAll(l => l.at(-1).value);
    await pick.selectOption(best);
    await d.locator(`[data-ind-for="${a}"] .ka-extra`).fill('1');
    await expect(d.locator(`[data-ind-for="${a}"] .ka-ind-total`)).not.toHaveText('+0');
    const ind = Number(await d.locator(`[data-ind-for="${a}"] .ka-ind-total`).innerText());
    await d.locator(`[data-ind-for="${b}"] .ka-extra`).fill('2');
    await d.locator(`[data-ind-for="${b}"] .ka-dead`).check();
    await d.getByRole('button', { name: /^award$/i }).click();
    await expect(gm.locator(`${CHAT_LOG} .message`).last()).toContainText('Session Rewards');
    const total = share + ind;               // 17 + total crosses the elf's twentieth point
    expect(total).toBeGreaterThanOrEqual(3);
    expect(await sys(gm, ALPHA, 'karma', 'totalKarma', 'karmaPool', 'nuyen')).toEqual([5 + total - 1, 17 + total, 2, 1500]);
    expect(await sys(gm, BRAVO, 'karma', 'totalKarma', 'karmaPool', 'nuyen')).toEqual([2, 2, 1, 700]);
    const card = flat(await gm.locator(`${CHAT_LOG} .message`).last().innerText());
    expect(card).toContain(`${ALPHA} — ${total} Karma`);
    expect(card).toMatch(/Yan Bravo — 2 Karma \(no team share\)/);
    expect(card).toContain('a crate of medkits');
    expect(await lastLedger(gm, ALPHA, 'nuyen')).toContain('Session rewards');
  });

  test('the Karma boxes are the GM\'s; Combat Pool says why it is lower (SR3 pp.244, 282, 285)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const boxes = p => p.evaluate(n => { const el = game.actors.getName(n).sheet.element, off = s => { const i = s.startsWith('[') ? el.querySelector(s) : [...el.querySelectorAll('.inline-field')].find(l => l.textContent.trim().startsWith(s))?.querySelector('input'); return i ? i.disabled || i.readOnly : null; };
      return [off('Good Karma'), off('Total Karma'), off('[data-spent-field="system.karmaPoolSpent"]'), off('[data-mod-field="system.karmaPool"]')]; }, ALPHA);
    await sheet(page, ALPHA, 'attributes');
    expect((await boxes(page)).slice(2)).toEqual([true, true]);
    await sheet(page, ALPHA, 'bio');
    expect((await boxes(page)).slice(0, 2)).toEqual([true, true]);
    await page.evaluate(n => { const i = game.actors.getName(n).sheet.element.querySelector('[name="system.nuyen"]'); i.value = '1234'; i.dispatchEvent(new Event('change', { bubbles: true })); }, ALPHA);
    await expect.poll(() => sys(page, ALPHA, 'nuyen', 'karma', 'totalKarma', 'karmaPool')).toEqual([1234, 5, 17, 1]);
    expect(await lastLedger(page, ALPHA, 'nuyen')).toMatch(/1000→1234/);
    await sheet(gm, ALPHA, 'bio');
    expect((await boxes(gm)).slice(0, 2)).toEqual([false, false]);
    await sheet(gm, ALPHA, 'attributes');
    expect((await boxes(gm)).slice(2)).toEqual([false, false]);
    await gm.evaluate(n => { const i = game.actors.getName(n).sheet.element.querySelector('[data-mod-field="system.karmaPool"]'); i.value = '3'; i.dispatchEvent(new Event('change', { bubbles: true })); }, ALPHA);
    await expect.poll(() => sys(gm, ALPHA, 'karmaPool')).toEqual([3]);

    const pool = async () => { await page.waitForTimeout(700); await sheet(page, ALPHA, 'attributes'); return page.evaluate(n => { const b = [...game.actors.getName(n).sheet.element.querySelectorAll('.derived-block')].find(x => /^Combat Pool/.test(x.querySelector('.derived-label')?.textContent ?? ''));
      return { nums: [...b.querySelectorAll('input')].map(i => Number(i.value)), note: b.querySelector('.pool-note')?.textContent.trim() ?? '', tip: b.title }; }, ALPHA); };
    let p = await pool();
    expect(p).toMatchObject({ nums: [5, 5], note: '' }); expect(p.tip).toMatch(/^Base ⌊\(Quickness \+ Intelligence \+ Willpower\) ÷ 2⌋.*= 5/);
    await gm.evaluate(async n => { const a = game.actors.getName(n); for (const k of game.packs.filter(x => /sr3-gear$/.test(x.collection))) { const d = (await k.getDocuments()).find(x => /^Gyro Mount/.test(x.name)); if (d) { await a.createEmbeddedDocuments('Item', [d.toObject()]); return; } } }, ALPHA);
    p = await pool();
    expect(p).toMatchObject({ nums: [2, 2] }); expect(p.note).toMatch(/^5 halved by gyro · Gyro Mount/); expect(p.tip).toMatch(/⌊5 ÷ 2⌋ = 2 \(SR3 p\.282/);
    await gm.evaluate(n => game.actors.getName(n).items.find(i => /^Gyro/.test(i.name)).setFlag('The2ndChumming3e', 'stored', true), ALPHA);
    const stored = await page.evaluate(n => game.actors.getName(n).items.find(i => /^Gyro/.test(i.name)).getFlag('The2ndChumming3e', 'stored') ?? null, ALPHA);
    p = await pool();
    if (stored) expect(p).toMatchObject({ nums: [5, 5], note: '' }); else throw new Error('the gyro is not in Storage');
    await gm.evaluate(async ({ n, s }) => { const [i] = await game.actors.getName(n).createEmbeddedDocuments('Item', [{ name: 'Test Plate', type: 'armor', system: { ballistic: 9, impact: 3 } }]); await i.setFlag(s, 'worn', true); }, { n: ALPHA, s: SYSTEM });
    p = await pool();
    expect(p.nums[1]).toBeLessThan(5); expect(p.note).toMatch(new RegExp(`^${5 - p.nums[1]} lost to armour`)); expect(p.tip).toMatch(new RegExp(`Armour .${5 - p.nums[1]}`));
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.combatPoolSpent': 1 }), ALPHA);
    expect((await pool()).tip).toMatch(/Spent 1 → \d+ left of \d+/);
  });

  test('± Funds: add, take away, and a gift to another player character (TODO 192)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page;
    const open = async (p, n) => { await sheet(p, n, 'bio'); await p.evaluate(n => game.actors.getName(n).sheet.element.querySelector('[data-action="adjustFunds"]').click(), n); const d = titled(p, /^Funds — /); await d.waitFor({ state: 'visible' }); return d; };
    const move = async (mode, amount, why = '') => { const d = await open(page, ALPHA); await d.locator('#fund-mode').selectOption(mode); await d.locator('#fund-amount').fill(amount); if (why) await d.locator('#fund-why').fill(why);
      const said = flat(await d.locator('#fund-warn').innerText()); await d.getByRole('button', { name: /confirm/i }).click(); await d.waitFor({ state: 'hidden' }); return said; };
    await move('add', '¥250', 'sold a car');
    await expect.poll(() => sys(page, ALPHA, 'nuyen')).toEqual([1250]);
    expect(await lastLedger(page, ALPHA, 'nuyen')).toBe('1000→1250 sold a car by Player2');
    await move('subtract', '400');
    await expect.poll(() => sys(page, ALPHA, 'nuyen')).toEqual([850]);
    expect(await lastLedger(page, ALPHA, 'nuyen')).toMatch(/^1250→850 By hand/);
    expect(await move('subtract', '5000')).toContain('only ¥850 available — it stops at ¥0');
    await expect.poll(() => sys(page, ALPHA, 'nuyen')).toEqual([0]);
    await move('add', '850');
    await expect.poll(() => sys(page, ALPHA, 'nuyen')).toEqual([850]);

    let d = await open(page, ALPHA);
    await d.locator('#fund-mode').selectOption('give');
    const who = await d.locator('#fund-who option').allInnerTexts();
    expect(who).toContain(BRAVO); for (const n of [ALPHA, NPC, GOON]) expect(who).not.toContain(n);
    await d.locator('#fund-who').selectOption({ label: BRAVO });
    const ok = d.getByRole('button', { name: /confirm/i });
    for (const [v, why] of [['900', /more than/i], ['-50', /negative/i], ['0', /./], ['2.5', /whole/i]]) { await d.locator('#fund-amount').fill(v); await expect(d.locator('#fund-warn')).toHaveText(why); await expect(ok, v).toBeDisabled(); }
    await d.locator('#fund-amount').fill('300'); await d.locator('#fund-why').fill('cut of the run');
    await expect(ok).toBeEnabled(); await ok.click();
    await expect.poll(() => sys(player3.page, BRAVO, 'nuyen')).toEqual([500]);
    expect(await sys(page, ALPHA, 'nuyen')).toEqual([550]);
    expect(await lastLedger(gm, ALPHA, 'nuyen')).toMatch(/850→550 Gave to .*Yan Bravo: cut of the run/);
    expect(await lastLedger(gm, BRAVO, 'nuyen')).toMatch(/200→500 Received from .*Zed Alpha: cut of the run by Player2/);
    await expect(player3.page.locator(`${CHAT_LOG} .message`, { hasText: '💴' }).last()).toContainText('300');

    const ask = (p, from, to, amount) => p.evaluate(async ({ from, to, amount }) => { try { await game.sr3e.SR3EQuery.asGM('sr3e.money.give', { payerUuid: game.actors.getName(from).uuid, recipientUuid: game.actors.getName(to).uuid, amount }); return 'moved'; } catch (e) { return e.message; } }, { from, to, amount });
    for (const args of [[page, ALPHA, BRAVO, 9999], [page, ALPHA, BRAVO, -5], [page, ALPHA, NPC, 5]]) expect(await ask(...args)).not.toBe('moved');
    expect(await ask(player3.page, ALPHA, BRAVO, 5)).toMatch(/does not own/);
    expect([await sys(gm, ALPHA, 'nuyen'), await sys(gm, BRAVO, 'nuyen'), await sys(gm, NPC, 'nuyen')]).toEqual([[550], [500], [90]]);
    d = await open(gm, NPC);
    await expect(d.locator('#fund-mode option[value="give"]')).toHaveText(/only player characters can give/);
    expect(await d.locator('#fund-mode option[value="give"]').evaluate(o => o.disabled)).toBe(true);
    await d.getByRole('button', { name: /cancel/i }).click();
    d = await open(gm, ALPHA);
    await d.locator('#fund-mode').selectOption('give'); await d.locator('#fund-who').selectOption({ label: BRAVO }); await d.locator('#fund-amount').fill('550');
    await d.getByRole('button', { name: /confirm/i }).click();
    await expect.poll(async () => [await sys(gm, ALPHA, 'nuyen'), await sys(gm, BRAVO, 'nuyen')]).toEqual([[0], [1050]]);
  });

  test('a gift with no GM connected: it says so, and nobody\'s nuyen moves (TODO 192)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, url = gm.url();
    test.skip(await page.evaluate(() => game.users.filter(u => u.isGM && u.active).length) > 1, 'another GM is connected');
    try {
      await gm.goto('about:blank');
      await page.waitForFunction(() => !game.users.activeGM, null, { timeout: 45_000 });
      await sheet(page, ALPHA, 'bio');
      await page.evaluate(n => game.actors.getName(n).sheet.element.querySelector('[data-action="adjustFunds"]').click(), ALPHA);
      const d = titled(page, /^Funds — /); await d.waitFor({ state: 'visible' });
      await d.locator('#fund-mode').selectOption('give'); await d.locator('#fund-who').selectOption({ label: BRAVO }); await d.locator('#fund-amount').fill('300');
      await page.evaluate(() => { window.__said = []; const e = ui.notifications.error; ui.notifications.error = function (m, ...r) { window.__said.push(String(m)); return e.call(this, m, ...r); }; window.__unsay = () => { ui.notifications.error = e; }; });
      await d.getByRole('button', { name: /confirm/i }).click();
      await expect.poll(() => page.evaluate(() => window.__said.join(' | ')), { timeout: 40_000 }).toMatch(/No GM is connected[^.]*\. Nothing was changed/);
      console.log('ZNOGM', await page.evaluate(() => { window.__unsay(); return window.__said; }));
      await page.waitForTimeout(1500);
      expect([await sys(page, ALPHA, 'nuyen'), await sys(player3.page, BRAVO, 'nuyen')]).toEqual([[1000], [200]]);
    } finally {
      await gm.goto(url); await gm.waitForFunction(() => globalThis.game?.ready === true && canvas?.ready, null, { timeout: 90_000 });
    }
    expect([await sys(gm, ALPHA, 'nuyen'), await sys(gm, BRAVO, 'nuyen')]).toEqual([[1000], [200]]);
  });

  test('the tracker\'s pips and the healing list\'s order (SR3 p.105)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const cid = await gm.evaluate(async ({ a, g }) => { const c = await Combat.create({ scene: canvas.scene.id, active: true }); const rows = [a, g].map((n, i) => { const x = game.actors.getName(n), t = x.getActiveTokens()[0]; return { actorId: x.id, tokenId: t.id, sceneId: canvas.scene.id, initiative: 20 - i }; });
      await c.createEmbeddedDocuments('Combatant', rows); await c.startCombat(); await c.combatants.forEach(() => {}); await c.update({ turn: 0 }); ui.sidebar.changeTab?.('combat', 'primary'); return c.id; }, { a: ALPHA, g: GOON });
    try {
      await page.evaluate(() => ui.sidebar.changeTab?.('combat', 'primary'));
      const pips = p => p.evaluate(() => { const w = document.querySelector('#combat .sr3e-action-tracker'); if (!w) return null; return { text: w.querySelector('.sr3e-pips').textContent.replace(/\s+/g, ' ').trim(), complex: w.querySelectorAll('.sr3e-act-complex-group .sr3e-pip').length, simple: w.querySelectorAll('.sr3e-act-simple-group .sr3e-pip').length,
        on: w.querySelectorAll('.sr3e-act-simple-group .on').length, free: w.querySelectorAll('.sr3e-pips > .sr3e-pip').length, buttons: w.querySelector('.sr3e-act-buttons')?.innerText.replace(/\s+/g, ' ').trim() ?? '' }; });
      const want = { text: 'or + Free', complex: 1, simple: 2, on: 0, free: 1 };
      await expect.poll(() => pips(gm)).toMatchObject(want);
      await expect.poll(() => pips(page)).toMatchObject({ ...want, buttons: '' });
      expect((await pips(gm)).buttons).toMatch(/^Complex or Simple Simple ↺$/i);
      const turn = () => gm.evaluate(id => game.combats.get(id).combatant?.name, cid), first = await turn();
      await gm.evaluate(() => document.querySelector('#combat .sr3e-act-simple1').click());
      await expect.poll(async () => (await pips(page))?.on).toBe(1);
      expect(await turn()).toBe(first);
      await gm.evaluate(() => document.querySelector('#combat .sr3e-act-simple2').click());
      await expect.poll(turn).not.toBe(first);
    } finally { await gm.evaluate(id => game.combats.get(id)?.delete(), cid); }

    // An unlinked NPC has two rows, its sidebar self and the copy on the scene, side by side; the order is read once a name.
    const heal = async (p, close = true) => { await fireAndForget(p, `const { SR3EHealing } = await import('/systems/The2ndChumming3e/scripts/SR3EHealing.js'); await SR3EHealing.openPicker();`); const d = titled(p, /who is hurt/); await d.waitFor({ state: 'visible' });
      const l = (await d.locator('#sr-heal-who option').allInnerTexts()).map(t => t.match(/^\W*(__TEST [A-Z][a-z]+( [A-Z][a-z]+)?)/)?.[1]).filter(Boolean); if (close) { await d.getByRole('button', { name: /cancel/i }).click(); await d.waitFor({ state: 'hidden' }); } return close ? [...new Set(l)] : d; };
    const mood = (n, v) => gm.evaluate(({ n, v }) => { for (const t of canvas.scene.tokens.filter(t => t.name === n)) t.update({ disposition: v }); return new Promise(r => setTimeout(r, 600)); }, { n, v });
    await mood(GOON, -1); await mood(NPC, 0);
    expect(await heal(gm), 'player characters, others, and the hostile last').toEqual([BRAVO, ALPHA, NPC, GOON]);
    await mood(GOON, 0);
    expect(await heal(gm)).toEqual([BRAVO, ALPHA, GOON, NPC]);
    await mood(GOON, -1);
    await gm.evaluate(n => canvas.scene.tokens.find(t => t.name === n).actor.update({ 'system.wounds.stun.value': 2 }), GOON);
    const d = await heal(gm, false);
    await d.locator('#sr-heal-who').selectOption({ index: await d.locator('#sr-heal-who option').evaluateAll((l, n) => l.findIndex(o => o.textContent.includes(n) && o.textContent.includes('token on this scene')), GOON) });
    await d.getByRole('button', { name: /next/i }).click();
    await expect(titled(gm, /Heal/i)).toContainText(GOON);
    const mine = await heal(page);
    expect(mine.slice(0, 1)).toEqual(expect.arrayContaining([expect.stringMatching(/Alpha|Bravo/)]));
  });

  test('Buy gear: search the compendiums, take a hit, drop an item in (TODO 154)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(n => game.actors.getName(n).createEmbeddedDocuments('Item', [{ name: 'Fixer Frankie', type: 'contact', system: { archetype: 'Fixer', connection: 2 } }, { name: 'Etiquette', type: 'skill', system: { rating: 5, linkedAttribute: 'charisma' } }]), ALPHA);
    const books = await gm.evaluate(s => foundry.utils.deepClone(game.settings.get(s, 'allowedBooks')), SYSTEM);
    const allow = cc => gm.evaluate(({ s, b }) => game.settings.set(s, 'allowedBooks', b), { s: SYSTEM, b: { ...books, cc } });
    const open = async () => { await sheet(page, ALPHA, 'bio'); await page.evaluate(n => game.actors.getName(n).sheet.element.querySelector('.wound-actions [data-action="buyGear"]').click(), ALPHA); const d = page.locator('.application.dialog').filter({ has: page.locator('#sr-buy-route') }).last(); await d.waitFor({ state: 'visible' }); return d; };
    const form = d => d.evaluate(el => ['name', 'tn', 'time', 'unit', 'cost', 'index'].map(k => el.querySelector(`#sr-buy-${k}`).value));
    const hits = d => d.locator('.sr-buy-hit').allInnerTexts().then(l => l.map(flat));
    try {
      await allow(false);
      await page.waitForTimeout(800);
      let d = await open();
      const q = d.locator('#sr-buy-search');
      await q.fill('predator');
      await expect.poll(async () => (await hits(d))[0] ?? '').toMatch(/^Ares Predator .*firearm.*sr3\.278/);
      await q.fill('ares viper');
      await expect.poll(async () => (await hits(d)).every(h => /ares/i.test(h) && /viper/i.test(h)) && (await hits(d)).length > 0).toBe(true);
      await q.fill(''); await expect.poll(() => hits(d)).toEqual([]);
      await q.fill('FN-AAL gyrojet');
      await expect(d.locator('#sr-buy-hits')).toContainText('Nothing in the allowed books matches');
      await q.fill('ares predator'); await expect.poll(async () => (await hits(d)).length).toBeGreaterThan(0);
      await q.press('Enter');
      await expect(d).toBeVisible();
      expect(await form(d)).toEqual(['Ares Predator', '3', '24', expect.stringMatching(/h/i), '450', '0.5']);
      const drop = async (d, type, uuid) => { await d.evaluate((el, { type, uuid }) => { const dt = new DataTransfer(); dt.setData('text/plain', JSON.stringify({ type, uuid })); el.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); }, { type, uuid }); await page.waitForTimeout(1200); };
      const uuid = (re, name) => gm.evaluate(async ({ re, name }) => { for (const p of game.packs.filter(p => new RegExp(re).test(p.collection))) { const e = (await p.getIndex()).find(x => x.name === name); if (e) return e.uuid; } return null; }, { re, name });
      await page.evaluate(() => { window.__w = []; const f = ui.notifications.warn.bind(ui.notifications); ui.notifications.warn = (m, o) => { window.__w.push(String(m)); return f(m, o); }; });
      await drop(d, 'Item', await uuid('sr3-gear$', 'Gyro Mount (Weapon)'));
      expect((await form(d)).slice(0, 5)).toEqual(['Gyro Mount (Weapon)', '4', '48', expect.any(String), '2500']);
      await drop(d, 'Actor', await gm.evaluate(n => game.actors.getName(n).uuid, ALPHA));
      expect((await form(d))[0]).toBe('Gyro Mount (Weapon)');
      await drop(d, 'Item', await uuid('sr3-spells$', 'Manabolt'));
      expect((await form(d))[0]).toBe('Manabolt');
      expect(await page.evaluate(() => window.__w.join('|'))).toMatch(/not normally bought here/);
      await drop(d, 'Item', await uuid('cc-firearms$', 'FN-AAL Gyrojet Pistol'));
      expect((await form(d))[0]).toBe('FN-AAL Gyrojet Pistol');
      expect(await page.evaluate(() => window.__w.join('|'))).toMatch(/switched off.*filled in anyway/);
      await d.getByRole('button', { name: /cancel/i }).click();
      await allow(true); await page.waitForTimeout(800);
      d = await open();
      await d.locator('#sr-buy-search').fill('FN-AAL gyrojet');
      await expect.poll(async () => (await hits(d))[0] ?? '').toMatch(/FN-AAL Gyrojet Pistol/);
      await d.locator('.sr-buy-hit').first().click();
      expect((await form(d)).slice(0, 2)).toEqual(['FN-AAL Gyrojet Pistol', '4']);
    } finally { await gm.evaluate(({ s, b }) => game.settings.set(s, 'allowedBooks', b), { s: SYSTEM, b: books }); }
  });
});
