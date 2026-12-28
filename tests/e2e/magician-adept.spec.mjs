/**
 * A magician adept: Magical Power is the Magic of Sorcery and Conjuring — LIVE-CHECKS.md §155 (TODO 397, MitS pp.22, 24) —
 * and Focused Concentration's sustaining limit (§206, SRComp p.28).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, clickNewestChatButton, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const PC = '__TEST Runecarver';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const power = (name, powerCost, level = 0) => ({ name, type: 'adeptpower', system: { powerCost, hasLevels: level > 0, level: level || 1 } });

test.describe('magician adept', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], gmWas = null;
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    gmWas = await gm.evaluate(async s => { const w = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'off'); return w; }, SYSTEM);
    created.push((await createTestActor(gm, { name: PC, ownerUserName: 'Player2', x: 1500, y: 1700,
      system: { magicType: 'Adept', attributes: { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 4 }, magic: { base: 6 } } },
      items: [power('Magical Power(Path:Magician)*', 1, 2), power('Mystic Armor*', 0.5, 2), { name: 'Sorcery', type: 'skill', system: { rating: 3, linkedAttribute: 'willpower' } },
        { name: 'Armor', type: 'spell', system: { category: 'Transformation', type: 'Physical', target: '6', drain: '+1(M)', range: 'LOS', duration: 'Sustained', force: 3 } }] })).id);
    await page.evaluate(async n => {
      window.__warns = []; const w = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__warns.push(String(m)); return w.call(this, m, ...r); };
      const s = game.actors.getName(n).sheet; s._activeTab = 'magic'; await s.render({ force: true });
    }, PC);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(player2.page, janitor.page);
    await janitor.page.evaluate(({ s, w }) => game.settings.set(s, 'gmApprovesTN', w), { s: SYSTEM, w: gmWas });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  const tab = page => page.evaluate(n => game.actors.getName(n).sheet.element.querySelector('.tab[data-tab="magic"]').textContent.replace(/\s+/g, ' '), PC);
  const now = page => page.evaluate(n => { const a = game.actors.getName(n), m = a.system.attributes.magic;
    return { magic: m.value, skills: m.skillValue ?? null, pool: a.system.derived.spellPool, level: a.items.find(i => /^Magical Power/.test(i.name))?.system.level ?? 0 }; }, PC);
  const act = (page, sel) => page.evaluate(({ n, sel }) => game.actors.getName(n).sheet.element.querySelector(sel).click(), { n: PC, sel });
  /** Cast Armor at Force 3 on themself from the sheet's own Cast button; returns the text of the Drain card its button posts. */
  const cast = async (page, gm) => {
    await clearChatAll(gm);
    await act(page, '.tab[data-tab="magic"] [data-action="rollSpell"]');
    const d = titled(page, /Cast Armor/);
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    await d.locator('#spell-force').fill('3');
    await d.getByRole('button', { name: /^next$/i }).click();
    await selectTarget(page, PC);
    const willing = titled(page, /willing targets\?/i), pool = titled(page, /Spell Pool/i), drain = page.locator(`${CHAT_LOG} .message`).filter({ has: page.locator('.sr-drain-btn') });
    for (let i = 0; i < 80 && !(await drain.count()); i++) {
      if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {});
      else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(250);
    }
    await closeDialogs(page);
    await clickNewestChatButton(page, '.sr-drain-btn');
    const card = page.locator(`${CHAT_LOG} .message`).filter({ has: page.locator('.sr-drain-spell-pool, .sr-drain-roll-btn') }).last();
    await card.waitFor({ state: 'visible', timeout: 20_000 });
    return (await card.evaluate(e => e.textContent)).replace(/\s+/g, ' ');
  };

  test('the skills run on Magical Power, not on the adept\'s Magic; a power focus adds to them', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    expect(await tab(page)).toContain('Magic for Sorcery and Conjuring: 2 = Magical Power 2');
    expect(await now(page), '(5 + 4 + 2) ÷ 3').toEqual({ magic: 6, skills: 2, pool: 3, level: 2 });
    expect(await cast(page, gm), 'Force 3 over Magic 2').toMatch(/Force \(3\) > Magic \(2\) — Drain is Physical/);

    await page.evaluate(n => { const e = game.actors.getName(n).sheet.element.querySelector('[data-sr-init="powerFocusMagic"]'); e.value = 2; e.dispatchEvent(new Event('change', { bubbles: true })); }, PC);
    await expect.poll(() => tab(page), { timeout: 15_000 }).toContain('Magic for Sorcery and Conjuring: 4 = Magical Power 2 + power focus 2');
    expect(await now(page)).toMatchObject({ magic: 6, skills: 4, pool: 4 });
    expect(await cast(page, gm), 'Force 3 under Magic 4').not.toMatch(/Drain is Physical/);
  });

  test('the Magic tab has the spells, foci and Conjuring; a tradition may be picked; 6 Spell Points a level', async ({ player2 }) => {
    const page = player2.page;
    const t = await tab(page);
    for (const x of ['Adept Powers', 'Spell Pool: 3 / 3', 'Sustained Spells', 'Foci', 'Conjuring', 'Spell Points: 3 / 12']) expect(t, x).toContain(x);
    await page.evaluate(n => { const e = game.actors.getName(n).sheet.element.querySelector('#sr-magic-tradition'); e.value = 'Hermetic'; e.dispatchEvent(new Event('change', { bubbles: true })); }, PC);
    await expect.poll(() => page.evaluate(n => { const s = game.actors.getName(n).system; return [s.magicTradition, s.magicType]; }, PC), { timeout: 15_000 }).toEqual(['Hermetic', 'Adept']);
    await page.evaluate(n => game.actors.getName(n).items.find(i => /^Magical Power/.test(i.name)).delete(), PC);
    await page.evaluate(n => game.actors.getName(n).items.getName('Armor').delete(), PC);
    await expect.poll(() => tab(page), { timeout: 15_000 }).not.toContain('Sustained Spells');
  });

  test('a broken geas on Magical Power bars the Magical Skills, and says so without refusing', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const id = await page.evaluate(n => game.actors.getName(n).items.find(i => /^Magical Power/.test(i.name)).id, PC);
    await act(page, `[data-sr-init="geasPower"][data-item-id="${id}"]`);
    const w = titled(page, /— Geas$/);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    await w.locator('#pg-pick').selectOption({ label: (await w.locator('#pg-pick option').allInnerTexts()).find(t => /New voluntary/.test(t)) });
    await w.getByRole('button', { name: /^apply$/i }).click();
    await expect.poll(() => page.evaluate(n => game.actors.getName(n).system.powerGeasa.length, PC), { timeout: 15_000 }).toBe(1);
    await expect.poll(() => page.evaluate(n => !!game.actors.getName(n).sheet.element.querySelector('[data-sr-init="togglePowerGeas"]'), PC)).toBe(true);
    await act(page, '[data-sr-init="togglePowerGeas"]');
    await expect.poll(async () => (await now(page)).skills, { timeout: 15_000 }).toBe(0);
    await expect.poll(() => tab(page), { timeout: 15_000 }).toContain('no Magical Skill may be used (MitS p.24)');
    await cast(page, gm);
    expect((await page.evaluate(() => window.__warns)).join(' '), 'warned; it still rolled').toContain('no Magical Skill may be used');
  });

  test('lost Magic comes off Magical Power first; at 0 the skills are gone for good', async ({ player2 }) => {
    const page = player2.page;
    const lose = async () => {
      await act(page, '[data-sr-init="loseMagicPoint"]');
      const w = titled(page, /Lose a Magic point/);
      await w.waitFor({ state: 'visible', timeout: 15_000 });
      const said = (await w.innerText()).replace(/\s+/g, ' ');
      await w.locator('#geas-take').uncheck();
      await w.getByRole('button', { name: /lose the point/i }).click();
      await w.waitFor({ state: 'hidden', timeout: 15_000 });
      return said;
    };
    expect(await lose()).toContain('Take the point off Magical Power (level 2 → 1)');
    await expect.poll(() => now(page), { timeout: 15_000 }).toMatchObject({ magic: 5, skills: 1, level: 1 });
    expect(await lose()).toContain('lost for good');
    await expect.poll(() => now(page), { timeout: 15_000 }).toMatchObject({ magic: 4, skills: 0, level: 0 });
    await expect.poll(() => tab(page), { timeout: 15_000 }).toContain('the Magical Skills are gone for good (MitS p.22)');
    await page.evaluate(async ({ n, it }) => { window.__warns.length = 0; await game.actors.getName(n).createEmbeddedDocuments('Item', [it]); }, { n: PC, it: power('Magical Power(Path:Magician)*', 1, 1) });
    await expect.poll(() => page.evaluate(() => window.__warns.join(' ')), { timeout: 15_000 }).toMatch(/never be regained/);
    expect((await now(page)).level, 'added all the same').toBe(1);
  });

  test('Focused Concentration: Intelligence + 1 spells, and the warning only past that', async ({ player2 }) => {
    const page = player2.page;
    const hold = n => page.evaluate(async ({ n, k }) => { window.__warns.length = 0;
      const a = game.actors.getName(n); await a.update({ 'system.sustainedSpells': [] });
      const at = []; for (let i = 1; i <= k; i++) { const b = window.__warns.length; await a.sustainSpell({ name: `Spell ${i}`, force: 1 }); if (window.__warns.length > b) at.push(i); }
      return at[0] ?? null; }, { n: PC, k: n });
    expect(await hold(4), 'Sorcery 3').toBe(4);
    await page.evaluate(async n => {
      const { EdgesFlaws } = await import('/systems/The2ndChumming3e/scripts/data/edges-flaws.mjs');
      await game.sr3e.SR3EEdgesFlaws.add(game.actors.getName(n), EdgesFlaws.entry('focused-concentration'), {});
    }, PC);
    expect(await hold(7), 'Intelligence 5 + 1').toBe(7);
    await expect.poll(() => tab(page), { timeout: 15_000 }).toContain('7 / 6 (Intelligence + 1)');
    expect(await tab(page)).toContain('more spells than Intelligence + 1 (Focused Concentration, SRComp p.28)');
  });
});
