/**
 * A spell focus from the player's own sheet: added, activated, bonded, spent on the cast and the Drain, back next Combat Turn —
 * TESTING.md §156 (SR3 pp.189-191).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, clickNewestChatButton, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Focus Mage';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();

test.describe('spell foci', () => {
  test.describe.configure({ timeout: 300_000 });
  let id = null, gmWas = null, combatId = null;

  test.beforeEach(async ({ janitor }) => {
    await clearChatAll(janitor.page); await sweepTestActors(janitor.page);
    gmWas = await janitor.page.evaluate(async sys => { const was = game.settings.get(sys, 'gmApprovesTN'); await game.settings.set(sys, 'gmApprovesTN', 'off'); return was; }, SYSTEM);
    const spell = (name, category) => ({ name, type: 'spell', system: { category, type: 'Physical', target: '4', drain: '(F/2)M', range: 'LOS', duration: 'Instant' } });
    ({ id } = await createTestActor(janitor.page, { name: MAGE, ownerUserName: 'Player2', x: 1500, y: 1700,
      system: { attributes: { body: { base: 4 }, quickness: { base: 4 }, charisma: { base: 4 }, intelligence: { base: 4 }, willpower: { base: 5 }, magic: { base: 6 } } },
      items: [{ name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } }, spell('Armor', 'Manipulation'), spell('Heal', 'Health')] }));
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(player2.page, janitor.page);
    await janitor.page.evaluate(async ({ sys, was, c }) => { await game.settings.set(sys, 'gmApprovesTN', was); await game.combats.get(c)?.delete(); }, { sys: SYSTEM, was: gmWas, c: combatId });
    await deleteActors(janitor.page, [id]); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  test('added, activated, bonded, split between the cast and its Drain, and back next Combat Turn', async ({ janitor, player2 }) => {
    const page = player2.page;
    const block = () => page.evaluate(n => { const el = game.actors.getName(n).sheet.element, row = [...el.querySelectorAll('.item-row')].filter(r => r.querySelector('[data-action="focusActive"]')).map(r => r.innerText.replace(/\s+/g, ' ')); return { rows: row, text: el.textContent.replace(/\s+/g, ' ') }; }, MAGE);
    const click = (action, i = 0) => page.evaluate(({ n, action, i }) => game.actors.getName(n).sheet.element.querySelectorAll(`[data-action="${action}"]`)[i].click(), { n: MAGE, action, i });
    const warned = () => page.evaluate(() => window.__fociWarns.join(' | '));
    await page.evaluate(async n => {
      window.__fociWarns = []; const w = ui.notifications.warn.bind(ui.notifications); ui.notifications.warn = (m, o) => { window.__fociWarns.push(String(m)); return w(m, o); };
      const s = game.actors.getName(n).sheet; s._activeTab = 'magic'; await s.render({ force: true });
    }, MAGE);
    const add = async (kind, force, serves) => {
      const before = (await block()).rows.length;
      await click('focusAdd');
      const w = titled(page, /Add a focus/);
      await w.waitFor({ state: 'visible', timeout: 15_000 });
      await w.locator('#fc-kind').selectOption(kind); await w.locator('#fc-force').fill(String(force)); await w.locator('#fc-for').fill(serves);
      const note = await w.locator('#fc-note').innerText();
      await w.getByRole('button', { name: /^add$/i }).click();
      await expect.poll(async () => (await block()).rows.length, { timeout: 15_000 }).toBe(before + 1);
      return note;
    };
    /** Cast on the mage themself; `dice` goes in the focus window, null expects none. */
    const cast = async (spell, dice) => {
      await clearChatAll(janitor.page);
      await fireAndForget(page, `await game.actors.getName(${JSON.stringify(MAGE)}).items.getName('${spell}').rollSpell();`);
      const d = titled(page, new RegExp(`Cast ${spell}`));
      await d.waitFor({ state: 'visible', timeout: 20_000 });
      await d.locator('#spell-force').fill('4');
      await d.getByRole('button', { name: /^next$/i }).click();
      await selectTarget(page, MAGE);
      const willing = titled(page, /willing targets\?/i), pool = titled(page, /Spell Pool/i), foci = titled(page, /Focus dice/i), drain = page.locator(`${CHAT_LOG} .sr-drain-btn`);
      let asked = '';
      for (let i = 0; i < 80 && !(await drain.count()); i++) {
        if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {});
        else if (await foci.isVisible()) {
          asked ||= (await foci.innerText()).replace(/\s+/g, ' ');
          await foci.locator('.sr-focus-dice').first().fill(String(dice ?? 0));
          await foci.getByRole('button', { name: /add to the roll/i }).click({ timeout: 3000 }).catch(() => {});
        } else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
        await page.waitForTimeout(250);
      }
      expect(await drain.count(), `${spell} was cast`).toBeGreaterThan(0);
      return asked;
    };
    const spent = () => page.evaluate(n => game.actors.getName(n).items.find(i => i.system.focusKind === 'specific').system.focusSpent, MAGE);

    expect(await add('specific', 3, 'Armor')).toMatch(/135,000¥, 4\/48 hrs, Legality 5P-T; bonding 3 Karma\. Nothing is charged/);
    expect((await block()).text).toContain('0 / 4 active (Intelligence)');
    await click('focusActive');
    await expect.poll(warned).toContain('not bonded');
    expect(await cast('Armor', null), 'an unbonded focus offers nothing').toBe('');
    await click('focusBond');
    await expect.poll(async () => (await block()).rows[0]).toContain('3/3 dice');

    expect(await cast('Armor', 2)).toMatch(/Armor.*3 left/);
    expect(await spent()).toBe(2);
    await expect.poll(async () => (await block()).rows[0]).toContain('1/3 dice');
    await clickNewestChatButton(page, '.sr-drain-btn');
    const pre = page.locator(`${CHAT_LOG} .sr-drain-tn`).last();
    await pre.waitFor({ timeout: 15_000 });
    await page.evaluate(() => { const f = [...document.querySelectorAll('#chat .sr-drain-tn')].pop(), m = f.closest('.message'); [...m.querySelectorAll('button')].filter(b => !b.disabled).pop().click(); });
    const w = titled(page, /Focus dice/i);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(w).toContainText('1 left');
    await w.locator('.sr-focus-dice').first().fill('1');
    await w.getByRole('button', { name: /add to the roll/i }).click();
    await expect.poll(spent, { timeout: 15_000 }).toBe(3);
    expect(await cast('Heal', null), 'a specific focus serves its own spell').toBe('');

    // Back with the next Combat Turn.
    combatId = await janitor.page.evaluate(async id => { const a = game.actors.get(id), t = a.getActiveTokens()[0]?.document ?? game.scenes.active.tokens.find(x => x.actorId === id);
      const c = await Combat.create({ active: true }); await c.createEmbeddedDocuments('Combatant', [{ actorId: id, tokenId: t.id, sceneId: game.scenes.active.id, initiative: 9 }]);
      await a.items.find(i => i.system.focusKind === 'specific').update({ 'system.focusSpent': 0 }); await c.startCombat();
      await a.items.find(i => i.system.focusKind === 'specific').update({ 'system.focusSpent': 3 }); return c.id; }, id);
    await fireAndForget(janitor.page, `await game.combats.get('${combatId}').nextRound();`);
    await expect.poll(spent, { timeout: 20_000 }).toBe(0);
    await closeDialogs(page, janitor.page);

    // Five active against Intelligence 4: said, not refused. A focus that cannot hold the spell: the same.
    await add('power', 2, '');
    for (const n of ['a', 'b', 'c']) await add('category', 1, `Cat ${n}`);
    for (let i = 1; i < 5; i++) { await click('focusActive', i); await expect.poll(() => page.evaluate(n => game.actors.getName(n).items.filter(x => x.system.focusActive).length, MAGE)).toBe(i + 1); }
    await expect.poll(warned).toContain('more foci active than Intelligence');
    expect((await block()).text).toContain('5 / 4 active');
  });
});
