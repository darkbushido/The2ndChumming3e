/**
 * More Edges and Flaws at the table — LIVE-CHECKS.md §203, §206, §208, §209 (SRComp pp.16, 19-21, 25, 27-29, 60). Player2 owns the runner; the GM answers.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const PC = '__TEST Lucky', FOE = '__TEST Doorman';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const flat = s => s.replace(/\s+/g, ' ').trim();

test.describe('Edges and Flaws in play', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page; for (const p of [gm, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, gm); await sweepTestActors(gm); await clearChatAll(gm);
    const attributes = { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 4 }, charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 4 } };
    const c = name => ({ name, type: 'contact', system: { level: 1, archetype: 'Fixer', upkeepYear: 2000 } });
    created = [(await createTestActor(gm, { name: PC, ownerUserName: 'Player2', x: 1400, y: 1700, system: { metatype: 'human', karma: 40, totalKarma: 8, karmaPool: 3, attributes },
      items: [c('Only Friend'), { name: 'Pistols', type: 'skill', system: { rating: 5, linkedAttribute: 'quickness', category: 'Combat Skills' } }, { name: 'Athletics', type: 'skill', system: { rating: 4, linkedAttribute: 'body', category: 'Active' } },
        { name: 'Test Pistol', type: 'firearm', system: { category: 'HPist', damage: '9M', mode: 'SA', ammunition: '10(c)', ready: true, loadedRounds: 10 } }] })).id,
      (await createTestActor(gm, { name: FOE, type: 'npc', x: 1600, y: 1700, system: { attributes } })).id];
  });
  test.afterEach(async ({ janitor, player2 }) => { await closeDialogs(player2.page, janitor.page); await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page); });

  const give = (page, key, o = {}) => page.evaluate(async ({ n, k, o }) => { const { EdgesFlaws } = await import('/systems/The2ndChumming3e/scripts/data/edges-flaws.mjs'); await game.sr3e.SR3EEdgesFlaws.add(game.actors.getName(n), EdgesFlaws.entry(k), o); }, { n: PC, k: key, o });
  const tab = async (page, t = 'edges') => { await page.evaluate(async ({ n, t }) => { const s = game.actors.getName(n).sheet; s._activeTab = t; await s.render({ force: true }); }, { n: PC, t }); await page.waitForTimeout(700);
    return page.evaluate(({ n, t }) => game.actors.getName(n).sheet.element.querySelector(`.tab[data-tab="${t}"]`).textContent.replace(/\s+/g, ' '), { n: PC, t }); };
  const act = (page, name, what) => page.evaluate(({ n, name, what }) => { const a = game.actors.getName(n), id = a.items.find(i => i.name.startsWith(name)).id; const b = [...a.sheet.element.querySelectorAll('.tab[data-tab="edges"] button, .tab[data-tab="edges"] a')].find(x => x.textContent.includes(what) && (x.closest(`[data-item-id="${id}"], [data-id="${id}"]`) || x.dataset.itemId === id)); if (!b) throw new Error(`no ${what} on ${name}`); b.click(); }, { n: PC, name, what });
  const read = (page, k) => page.evaluate(({ n, k }) => foundry.utils.getProperty(game.actors.getName(n), k), { n: PC, k });
  const edge = (page, name) => page.evaluate(({ n, name }) => { const i = game.actors.getName(n).items.find(x => x.name.startsWith(name)); return i ? [i.system.points, !!i.system.active, i.system.level ?? 0, i.system.origin] : null; }, { n: PC, name });
  const btn = (page, re) => page.locator(`${CHAT_LOG} .sr-edgeflaw-btn`, { hasText: re }).last();
  const why = page => page.evaluate(n => game.sr3e.Ledger.of(game.actors.getName(n).system).at(-1)?.reason, PC);
  const warned = async (page, fn) => { await page.evaluate(() => { window.__w = []; window.__wo ??= ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(String(m)); return window.__wo.call(this, m, ...r); }; }); await fn(); await page.waitForTimeout(800); return page.evaluate(() => window.__w.join('|')); };

  test('Daredevil: asked, added once by the GM, taken back (SRComp p.29)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await give(gm, 'daredevil'); await expect.poll(() => edge(page, 'Daredevil')).toBeTruthy();
    expect(await tab(page)).toMatch(/Used this session/);
    await act(page, 'Daredevil', 'Use the point'); await btn(gm, /Add 1 Karma Pool/).waitFor(); await btn(page, /Add 1 Karma Pool/).waitFor();
    await expect(btn(page, /Add 1 Karma Pool/)).toBeDisabled(); expect([await read(page, 'system.karmaPool'), (await edge(page, 'Daredevil'))[1]]).toEqual([3, false]);
    await act(page, 'Daredevil', 'Use the point'); await expect.poll(() => gm.locator(`${CHAT_LOG} .sr-edgeflaw-btn`, { hasText: /Add 1 Karma Pool/ }).count()).toBe(2);
    await btn(gm, /Add 1 Karma Pool/).evaluate(e => e.click()); await expect.poll(() => read(page, 'system.karmaPool')).toBe(4);
    await expect.poll(async () => (await edge(page, 'Daredevil'))[1]).toBe(true); expect(await why(page)).toMatch(/^Daredevil: the session's extra Karma Pool point \(SRComp p\.29\)/); await expect(btn(gm, /Add 1 Karma Pool/)).toBeDisabled();
    expect(await tab(page)).not.toMatch(/Use the point/);
    const stale = await warned(gm, () => gm.locator(`${CHAT_LOG} .sr-edgeflaw-btn`, { hasText: /Add 1 Karma Pool/ }).first().evaluate(e => e.click())); expect(stale).toMatch(/already used|used/i); expect(await read(page, 'system.karmaPool')).toBe(4);
    await btn(gm, /Take the point back/).evaluate(e => e.click()); await expect.poll(() => read(page, 'system.karmaPool')).toBe(3); await expect.poll(async () => (await edge(page, 'Daredevil'))[1]).toBe(false); expect(await why(page)).toMatch(/taken back/);
  });

  test('Jack Itch +3 on a skill roll; Water Sprite on Athletics only; a buy-off by the GM, and one he cannot afford (SRComp pp.16, 29)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await give(gm, 'jack-itch'); await expect.poll(() => edge(page, 'Jack Itch')).toBeTruthy(); await tab(page); await act(page, 'Jack Itch', 'Itch');
    let d = titled(page, /^🧠 Jack Itch/); await d.waitFor(); await d.locator('#sr-ji-min').fill('12'); await d.getByRole('button', { name: /set the itch/i }).click();
    await expect.poll(async () => (await edge(page, 'Jack Itch')).slice(1, 3)).toEqual([true, 3]); expect(await tab(page)).toMatch(/Itch \+3/);
    await page.locator(`${CHAT_LOG} .message`, { hasText: /\+3 to every target number/ }).last().waitFor();
    const roll = async (skill) => { await clearChatAll(gm); await fireAndForget(page, `await game.actors.getName('${PC}').rollPool(4, 4, '${skill} test', { skillName: '${skill}' });`); const m = page.locator(`${CHAT_LOG} .message`, { hasText: `${skill} test` }).last(); await m.waitFor(); return flat(await m.innerText()); };
    let t = await roll('Pistols'); console.log('ITCH', t.slice(0, 300)); expect(t).toMatch(/Jack Itch \+3/); expect(t).toMatch(/TN 7/);
    await page.evaluate(n => game.actors.getName(n).items.find(i => i.name.startsWith('Jack Itch')).update({ 'system.active': false }), PC); t = await roll('Pistols'); expect(t).not.toMatch(/Jack Itch/); expect(t).toMatch(/TN 4/);
    await give(gm, 'water-sprite'); await expect.poll(() => edge(page, 'Water Sprite')).toBeTruthy(); t = await roll('Athletics'); console.log('SPRITE', t.slice(0, 300)); expect(t).toMatch(/Water Sprite/); expect(await roll('Pistols')).not.toMatch(/Water Sprite/);

    await give(gm, 'bad-reputation', { points: -3 }); await expect.poll(async () => (await edge(page, 'Bad Reputation'))?.[0]).toBe(-3); await tab(gm);
    await act(gm, 'Bad Reputation', 'Buy off'); d = titled(gm, /^🪙 Bad Reputation/); await d.waitFor(); expect(flat(await d.innerText())).toMatch(/for 30 Good Karma .*\(has 40\)/); await d.locator('button[data-action="yes"]').click();
    await expect.poll(() => edge(page, 'Bad Reputation')).toBe(null); expect([await read(page, 'system.karma'), await why(page)]).toEqual([10, 'Bought off Bad Reputation (SRComp p.16)']);
    await give(gm, 'bad-reputation', { points: -3 }); await expect.poll(() => edge(page, 'Bad Reputation')).toBeTruthy(); await tab(gm); await act(gm, 'Bad Reputation', 'Buy off'); d = titled(gm, /^🪙 Bad Reputation/); await d.waitFor(); expect(flat(await d.innerText())).toMatch(/⚠/);
    await d.locator('button[data-action="yes"]').click(); await expect.poll(() => edge(page, 'Bad Reputation'), 'allowed all the same').toBe(null); console.log('SHORT KARMA', await read(page, 'system.karma'));
  });

  test('the last contact lost: Hung Out to Dry and Bad Reputation, offered (SRComp p.60)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await tab(gm, 'contacts'); const offer = p => p.evaluate(n => game.actors.getName(n).sheet.element.querySelector('.tab[data-tab="contacts"] [data-ef-gain="allContactsLost"]')?.click() ?? null, PC);
    const there = p => p.evaluate(n => !!game.actors.getName(n).sheet.element.querySelector('.tab[data-tab="contacts"] [data-ef-gain="allContactsLost"]'), PC);
    await tab(page, 'contacts'); expect([await there(gm), await there(page)]).toEqual([true, false]);
    await offer(gm); let d = titled(gm, /a Flaw gained/); await d.waitFor(); expect(await d.locator('.sr-ef-gain').count()).toBe(2); await d.getByRole('button', { name: /not now/i }).click(); await gm.waitForTimeout(600); expect(await edge(gm, 'Hung Out')).toBe(null);
    await offer(gm); d = titled(gm, /a Flaw gained/); await d.waitFor(); await d.getByRole('button', { name: /add the flaw/i }).click(); await expect.poll(async () => (await edge(page, 'Hung Out'))?.[3]).toBe('play'); await expect.poll(async () => (await edge(page, 'Bad Reputation'))?.[3]).toBe('play');
    // The Level 1 contact's own card.
    await fireAndForget(gm, `const i = game.actors.getName('${PC}').items.getName('Only Friend'); await i.sheet.render({ force: true }); const { SR3EContactRules } = await import('/systems/The2ndChumming3e/scripts/SR3EContactRules.js'); await SR3EContactRules.dropLevel?.(i);`);
    d = titled(gm, /Drop a Level/); await d.waitFor(); await d.locator('button[data-action="yes"]').click(); await btn(gm, /Offer the Bad Reputation Flaw/).waitFor(); await expect(btn(page, /Offer the Bad Reputation Flaw/)).toBeDisabled();
  });

  test('Sensitive System, Night Vision and cyber-eyes, Blind, Natural Immunity, Natural Hardening (SRComp pp.19-21, 29)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await give(gm, 'sensitive-system'); await expect.poll(() => edge(page, 'Sensitive System')).toBeTruthy();
    await gm.evaluate(n => game.actors.getName(n).createEmbeddedDocuments('Item', [{ name: 'Datajack', type: 'cyberware', system: { essenceCost: 0.5, essence: 0.5, grade: 'standard' } }]), PC);
    await expect.poll(() => gm.evaluate(n => game.actors.getName(n).system.attributes.essence.value, PC)).toBe(5);
    await give(gm, 'natural-hardening'); await expect.poll(() => gm.evaluate(n => game.sr3e.SR3EActor.hardeningOf(game.actors.getName(n)), PC)).toBe(1);

    const eyes = () => gm.evaluate(async n => { const m = await import('/systems/The2ndChumming3e/scripts/SR3ECombatModifiers.js'); const a = game.actors.getName(n); const f = m.detectVision ?? m.attackerVision ?? m.visionFor; return f ? JSON.stringify(f(a)) : Object.keys(m).join(','); }, PC);
    console.log('EYES', (await eyes()).slice(0, 500));
    const window_ = async () => { await fireAndForget(page, `const g = game.actors.getName('${PC}').items.getName('Test Pistol'); await g.rollWeapon();`); await selectTarget(page, FOE);
      const w = titled(gm, /^GM — /), fm = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first();
      for (let i = 0; i < 60 && !(await w.isVisible()); i++) { if (await fm.isVisible()) await fm.locator('footer button').first().click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(300); }
      const t = flat(await w.innerText()); await w.getByRole('button', { name: /cancel attack/i }).click(); await closeDialogs(page, gm); await page.waitForTimeout(500); return (t.match(/👁 .*?(?=GM situational)/) ?? [t])[0]; };
    expect(await window_()).toMatch(/normal vision only/);
    await give(gm, 'night-vision'); await expect.poll(() => edge(page, 'Night Vision')).toBeTruthy(); const night = await window_(); console.log('NIGHT', night); expect(night).toMatch(/Night Vision \(Edge\)/);
    await gm.evaluate(n => game.actors.getName(n).createEmbeddedDocuments('Item', [{ name: 'Cybereyes', type: 'cyberware', system: { essenceCost: 0.2, essence: 0.2, grade: 'standard' } }]), PC); const chrome = await window_(); console.log('CHROME', chrome); expect(chrome).not.toMatch(/Night Vision \(Edge\)/);
    await give(gm, 'blind'); await expect.poll(() => edge(page, 'Blind')).toBeTruthy(); const dark = await window_(); console.log('BLIND', dark); expect(dark).toMatch(/Blind: \+6/);

    await give(gm, 'natural-immunity', { target: 'Kamikaze' }); await expect.poll(() => edge(page, 'Natural Immunity')).toBeTruthy();
    const resist = async substance => { await clearChatAll(gm); await fireAndForget(page, `await game.actors.getName('${PC}')._postSoakCard({ stagedPower: 6, stagedLevel: 'S', isStun: true, rawDamage: '6S Stun', targetActorId: game.actors.getName('${PC}').id, resistKind: 'toxin', substance: '${substance}', noArmor: true, noArmorNote: '${substance}' });`);
      const m = page.locator(`${CHAT_LOG} .message`, { hasText: /Resist Damage/ }).last(); await m.waitFor(); return flat(await m.innerText()); };
    const k = await resist('Kamikaze'); console.log('IMMUNE', k.slice(0, 400)); expect(k).toMatch(/Natural Immunity/); expect(await resist('Jazz')).not.toMatch(/Natural Immunity/);
  });
});
