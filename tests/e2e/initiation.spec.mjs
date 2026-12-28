/** Initiation, geasa and metamagic from the player's own Magic tab — LIVE-CHECKS.md §132 (MitS pp.30-34, 57-61). */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Initiate';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();

test.describe('initiation', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], gmWas = null;

  const make = async (gm, page, system = {}, items = []) => {
    created.push((await createTestActor(gm, { name: MAGE, ownerUserName: 'Player2', x: 1500, y: 1700,
      system: { attributes: { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 5 } },
        magicType: 'Full Magician', magicTradition: 'Hermetic', karma: 40, ...system }, items })).id);
    await page.evaluate(async n => { const s = game.actors.getName(n).sheet; s._activeTab = 'magic'; await s.render({ force: true }); }, MAGE);
  };
  test.beforeEach(async ({ janitor }) => {
    await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = [];
    gmWas = await janitor.page.evaluate(async s => { const w = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'off'); return w; }, SYSTEM);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(player2.page, janitor.page);
    await janitor.page.evaluate(({ s, w }) => game.settings.set(s, 'gmApprovesTN', w), { s: SYSTEM, w: gmWas });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  const press = (page, key) => page.evaluate(({ n, key }) => game.actors.getName(n).sheet.element.querySelector(`[data-sr-init="${key}"]`).click(), { n: MAGE, key });
  const block = page => page.evaluate(n => game.actors.getName(n).sheet.element.querySelector('.sr-initiation').textContent.replace(/\s+/g, ' '), MAGE);
  const now = page => page.evaluate(n => { const a = game.actors.getName(n), s = a.system;
    return { karma: s.karma, grade: s.initiateGrade, base: s.attributes.magic.base, magic: s.attributes.magic.value, known: s.metamagic.map(m => m.key), geasa: s.geasa.length }; }, MAGE);
  const open = async page => { await press(page, 'initiate'); const d = titled(page, /Initiate to grade/); await d.waitFor({ state: 'visible', timeout: 15_000 }); return d; };
  const tick = (page, i, on) => page.evaluate(({ n, i, on }) => { const c = game.actors.getName(n).sheet.element.querySelectorAll('[data-sr-init="toggleGeasBroken"]')[i]; if (c.checked !== on) c.click(); }, { n: MAGE, i, on });

  test('one grade: the cost follows ordeal and group, the ledger puts it back, short Karma only warns (MitS pp.58-61)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, page);
    let d = await open(page);
    const cost = d.locator('#i-cost');
    await expect(cost).toHaveText('Cost 18 Good Karma (have 40 → 22)');
    await d.locator('#i-ordeal').selectOption('asceticism');
    await expect(cost).toContainText('Cost 15 ');
    await d.locator('#i-ordeal').selectOption('');
    await d.locator('#i-group').selectOption('other');
    await expect(cost).toContainText('Cost 12 ');
    await d.locator('#i-ordeal').selectOption('asceticism');
    await expect(cost).toContainText('Cost 9 ');
    await d.locator('#i-ordeal').selectOption(''); await d.locator('#i-group').selectOption('');
    await d.locator('#i-option').selectOption('technique'); await d.locator('#i-tech').selectOption('centering');
    await d.getByRole('button', { name: /^initiate$/i }).click();
    await expect.poll(() => now(page), { timeout: 15_000 }).toEqual({ karma: 22, grade: 1, base: 6, magic: 6, known: ['centering'], geasa: 0 });
    await expect.poll(() => block(page), { timeout: 10_000 }).toContain('Centering');
    await expect(page.locator(CHAT_LOG)).toContainText('initiates to grade 1 — 18 Good Karma', { timeout: 15_000 });

    await gm.evaluate(async n => { await game.actors.getName(n).sheet.render({ force: true }); }, MAGE);
    await expect.poll(() => gm.evaluate(n => new Set([...game.actors.getName(n).sheet.element.querySelectorAll('[data-action="undoKarmaSpend"]')].map(b => b.dataset.when)).size, MAGE), { timeout: 15_000, message: 'one line to undo, on both of its ledgers' }).toBe(1);
    await gm.evaluate(n => game.actors.getName(n).sheet.element.querySelector('[data-action="undoKarmaSpend"]').click(), MAGE);
    const u = titled(gm, /^\s*Undo — Initiated to grade 1/);
    await u.waitFor({ state: 'visible', timeout: 15_000 });
    await u.getByRole('button', { name: /undo/i }).click();
    await expect.poll(() => now(page), { timeout: 15_000 }).toEqual({ karma: 40, grade: 0, base: 5, magic: 5, known: [], geasa: 0 });

    await gm.evaluate(n => game.actors.getName(n).update({ 'system.karma': 5 }), MAGE);
    await expect.poll(async () => (await now(page)).karma).toBe(5);
    d = await open(page);
    await expect(d.locator('#i-cost')).toContainText('⚠ not enough Karma — allowed');
    await d.locator('#i-ordeal').selectOption('asceticism');
    await d.locator('#i-asc').selectOption('strength');
    await d.getByRole('button', { name: /^initiate$/i }).click();
    await expect.poll(async () => (await now(page)).grade, { timeout: 15_000, message: 'warned, not refused' }).toBe(1);
    expect(await page.evaluate(n => game.actors.getName(n).system.attributes.strength.base, MAGE), 'Asceticism').toBe(2);
  });

  test('an adept: three techniques to choose from, and a Power Point with the grade (MitS pp.24, 58)', async ({ janitor, player2 }) => {
    const page = player2.page;
    await make(janitor.page, page, { magicType: 'Adept' });
    const points = () => page.evaluate(n => { const t = game.actors.getName(n).sheet.element.textContent.replace(/\s+/g, ' '); return t.match(/Power Points[^0-9]*[\d.]+ ?\/ ?([\d.]+)/)?.[1] ?? t.match(/.{60}Power Points.{60}/)?.[0]; }, MAGE);
    const before = await points();
    const d = await open(page);
    await d.locator('#i-option').selectOption('technique');
    expect(await d.locator('#i-tech option').allInnerTexts()).toEqual([expect.stringMatching(/^Centering/), expect.stringMatching(/^Divining/), expect.stringMatching(/^Masking/), expect.stringMatching(/^Not yet/)]);
    await d.locator('#i-tech').selectOption('masking');
    await d.getByRole('button', { name: /^initiate$/i }).click();
    await expect.poll(async () => (await now(page)).magic, { timeout: 15_000 }).toBe(6);
    await expect.poll(points, { timeout: 10_000 }).toBe(String(Number(before) + 1));
  });

  test('a lost point kept by a geas; broken it costs Magic and +1 TN; one is shed, an ordeal geas never (MitS pp.31, 33, 58, 60)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, page, { attributes: { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } } }, [
      { name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } },
      { name: 'Ignite', type: 'spell', system: { category: 'Combat', type: 'Mana', target: '4', drain: '(F/2)M', range: 'LOS', duration: 'Instant' } }]);
    const lose = async kind => {
      await press(page, 'loseMagicPoint');
      const d = titled(page, /Lose a Magic point/);
      await d.waitFor({ state: 'visible', timeout: 15_000 });
      expect(await d.locator('#geas-take').isChecked()).toBe(true);
      await d.locator('#geas-kind').selectOption(kind);
      await d.getByRole('button', { name: /lose the point/i }).click();
    };
    await lose('gesture');
    await expect.poll(() => now(page), { timeout: 15_000 }).toMatchObject({ base: 5, magic: 6, geasa: 1 });
    await expect.poll(() => block(page), { timeout: 10_000 }).toMatch(/Gesture/);
    await tick(page, 0, true);
    await expect.poll(() => now(page), { timeout: 15_000 }).toMatchObject({ base: 5, magic: 5 });
    await expect.poll(() => block(page), { timeout: 10_000 }).toContain('⚠ broken: Magic −1, Magical Skill Tests +1 TN');

    await clearChatAll(gm);
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(MAGE)}).items.getName('Ignite').rollSpell();`);
    const c = titled(page, /Cast Ignite/);
    await c.waitFor({ state: 'visible', timeout: 20_000 });
    await c.locator('#spell-force').fill('2');
    await c.getByRole('button', { name: /^next$/i }).click();
    await selectTarget(page, MAGE);
    const willing = titled(page, /willing targets\?/i), pool = titled(page, /Spell Pool/i), drain = page.locator(`${CHAT_LOG} .sr-drain-btn`);
    for (let i = 0; i < 80 && !(await drain.count()); i++) {
      if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {});
      else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(250);
    }
    const said = (await page.locator(CHAT_LOG).innerText()).replace(/\s+/g, ' ');
    expect(said).toContain('Broken geas +1');
    expect(said).toContain('vs TN 5');

    await lose('fasting');
    await expect.poll(async () => (await now(page)).geasa, { timeout: 15_000 }).toBe(2);
    const whole = (await now(page)).base + 2;
    await tick(page, 1, true);
    await expect.poll(() => block(page), { timeout: 15_000 }).toContain('Magic −2, Magical Skill Tests +2 TN');
    await tick(page, 0, false); await page.waitForTimeout(800); await tick(page, 1, false);
    await expect.poll(async () => (await now(page)).magic, { timeout: 15_000 }).toBe(whole);

    let d = await open(page);
    await d.locator('#i-option').selectOption('geas');
    await d.getByRole('button', { name: /^initiate$/i }).click();
    await expect.poll(async () => { const s = await now(page); return [s.geasa, s.base, s.magic]; }, { timeout: 15_000, message: 'a geas shed: the point it offset is real again, no new Magic' }).toEqual([1, whole - 1, whole]);
    d = await open(page);
    await d.locator('#i-ordeal').selectOption('geas');
    await d.getByRole('button', { name: /^initiate$/i }).click();
    await expect.poll(() => block(page), { timeout: 15_000 }).toContain('(ordeal — can never be removed)');
  });
});
