/**
 * One spell over two unlinked copies of one NPC: each has its own target number, hits and defenders — LIVE-CHECKS.md §142
 * (SR3 pp.182-183, MitS p.79).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, clickNewestChatButton } from './foundry.mjs';

const MAGE = '__TEST Caster', WARDEN = '__TEST Shielder', GOON = '__TEST Goon', A = '__TEST Goon Alpha', B = '__TEST Goon Bravo';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const forceFaces = (page, faces) => page.evaluate(f => {
  window.__faces = [...f];
  if (!window.__random) {
    window.__random = Math.random;
    Math.random = function () {
      return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math);
    };
  }
}, faces);

test.describe('a cast at two copies of one goon', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], gmWas = null, regions = [];

  test.beforeEach(async ({ janitor }) => {
    const gm = janitor.page;
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    gmWas = await gm.evaluate(async s => { const w = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'off'); return w; }, SYSTEM);
    regions = await gm.evaluate(() => game.scenes.active.regions.map(r => r.id));
    const at = (magic, more = {}) => ({ attributes: { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: magic } }, magicType: 'Full Magician', magicTradition: 'Hermetic', ...more });
    const sorcery = { name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } };
    created.push((await createTestActor(gm, { name: MAGE, ownerUserName: 'Player2', x: 2900, y: 1700, system: at(6), items: [sorcery,
      { name: 'Stunball', type: 'spell', system: { category: 'Combat', type: 'Mana', target: 'W', drain: '(DL+1)', range: 'LOS (A)', duration: 'Instant', force: 3 } },
      { name: 'Detect Life', type: 'spell', system: { category: 'Detection', type: 'Mana', target: 'DT', drain: '(F/2)M', range: 'T (A)', duration: 'Sustained', force: 4 } }] })).id);
    created.push((await createTestActor(gm, { name: WARDEN, type: 'npc', x: 2900, y: 1900, system: at(6, { initiateGrade: 2, metamagic: [{ key: 'shielding', grade: 2, via: 'initiation', area: '' }] }), items: [sorcery] })).id);
    const g = (await createTestActor(gm, { name: GOON, type: 'npc', withToken: false, system: { attributes: { body: { base: 3 }, quickness: { base: 3 }, strength: { base: 3 }, charisma: { base: 3 }, intelligence: { base: 3 }, willpower: { base: 3 } } } })).id;
    created.push(g);
    await gm.evaluate(async ({ g, A, B }) => {
      const docs = [];
      for (const [name, x] of [[A, 1700], [B, 1900]]) docs.push((await game.actors.get(g).getTokenDocument({ x, y: 1700, name, actorLink: false })).toObject());
      await game.scenes.active.createEmbeddedDocuments('Token', docs);
    }, { g, A, B });
  });
  test.afterEach(async ({ janitor, player2 }) => {
    for (const p of [janitor.page, player2.page]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; }).catch(() => {});
    await closeDialogs(player2.page, janitor.page);
    await janitor.page.evaluate(async ({ s, w, old }) => {
      await game.settings.set(s, 'gmApprovesTN', w);
      const mine = game.scenes.active.regions.filter(r => !old.includes(r.id)).map(r => r.id);
      if (mine.length) await game.scenes.active.deleteEmbeddedDocuments('Region', mine);
    }, { s: SYSTEM, w: gmWas, old: regions });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  /** The Warden's own Spell Defense window: dice in `field`, and only `subject` ticked in its list. */
  const declare = async (gm, field, dice, list, subject) => {
    await fireAndForget(gm, `const A = game.sr3e.SR3EActor; await game.actors.getName('${WARDEN}').clearSpellDefense(); await A.promptSpellDefenseFor(game.actors.getName('${WARDEN}'));`);
    const d = titled(gm, /Declare Spell Defense/);
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    await d.evaluate((el, { list, subject }) => { for (const c of el.querySelectorAll('.sd-subject, .sh-subject')) c.checked = c.classList.contains(list) && c.closest('label').textContent.includes(subject); }, { list, subject });
    await d.locator(field).fill(String(dice));
    await d.getByRole('button', { name: /commit/i }).click();
    await d.waitFor({ state: 'hidden', timeout: 15_000 });
    await gm.waitForTimeout(800);
  };
  const stunball = async (gm, page, faces) => {
    await clearChatAll(gm);
    await fireAndForget(page, `await game.actors.getName('${MAGE}').items.getName('Stunball').rollSpell();`);
    const d = titled(page, /Cast Stunball/);
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    await d.locator('#spell-force').fill('3');
    await d.getByRole('button', { name: /^next$/i }).click();
    await d.waitFor({ state: 'hidden', timeout: 15_000 });
    const at = await page.evaluate(async () => {
      for (const w of foundry.applications.instances.values()) if (w.constructor.name === 'UserConfig') await w.close();
      const c = { x: 1850, y: 1750 };       // between the two of them
      await canvas.animatePan({ ...c, scale: 0.5, duration: 0 });
      return canvas.clientCoordinatesFromCanvas(c);
    });
    await page.waitForTimeout(500);
    await page.mouse.move(at.x + 5, at.y + 5, { steps: 4 }); await page.mouse.move(at.x, at.y, { steps: 4 });
    await page.mouse.down(); await page.mouse.up();
    await forceFaces(page, faces);
    const pool = titled(page, /Spell Pool/i), willing = titled(page, /willing targets\?/i), log = page.locator(CHAT_LOG);
    for (let i = 0; i < 60 && !(await page.locator(`${CHAT_LOG} .sr-drain-btn, ${CHAT_LOG} .sr-spell-defense-btn`).count()); i++) {
      if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {});
      else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(250);
    }
    return (await log.innerText()).replace(/\s+/g, ' ');
  };
  const resist = gm => gm.evaluate(() => [...document.querySelectorAll('#chat .sr-spell-soak-btn')].map(b => { const p = JSON.parse(b.dataset.payload); return [b.textContent.match(/Goon \w+/)[0], p.attackSuccesses ?? p.casterSuccesses ?? p.spellSuccesses ?? Object.keys(p).join()]; }).sort());

  test('Shielding on one goon raises its target number alone; the hits are its own; Spell Defense on the other blocks only that one', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await declare(gm, '#sh-sor', 2, 'sh-subject', A);
    let said = await stunball(gm, page, [3, 4, 3, 5, 1, 2]);
    expect(said).toContain("Hits against each target's own TN (p.182)");
    expect(said).toContain('__TEST Goon Alpha 1 (TN 5)'); expect(said).toContain('__TEST Goon Bravo 4 (TN 3)');
    expect(await resist(gm)).toEqual([['Goon Alpha', 1], ['Goon Bravo', 4]]);
    said = await stunball(gm, page, [3, 4, 3, 4, 1, 2]);
    expect(said).toContain('Goon Alpha 0 (TN 5)');
    expect((await resist(gm)).map(r => r[0]), 'no button for the one the dice did not reach').toEqual(['Goon Bravo']);

    await declare(gm, '#sd-sor', 1, 'sd-subject', B);
    await stunball(gm, page, [3, 4, 3, 5, 1, 2]);
    await forceFaces(gm, [5]);
    await clickNewestChatButton(gm, '.sr-spell-defense-btn');
    const roll = titled(gm, /— Spell Defense/);
    await roll.waitFor({ state: 'visible', timeout: 15_000 });
    await roll.locator('footer button, .form-footer button').first().click();
    await expect.poll(() => resist(gm), { timeout: 20_000 }).toEqual([['Goon Alpha', 4], ['Goon Bravo', 3]]);
  });

  test('an open Detection cast: a row for each goon, and one row changed leaves the other alone', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await fireAndForget(page, `await game.actors.getName('${MAGE}').items.getName('Detect Life').rollSpell();`);
    const d = titled(page, /Cast Detect Life/);
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    await d.locator('input[type="checkbox"]').first().waitFor();
    await d.getByLabel(/GM rolls secretly/i).uncheck();
    await d.getByRole('button', { name: /^next$/i }).click();
    const who = page.locator('.application.dialog').filter({ has: page.locator('.window-title', { hasText: /Who gets the sense/i }) }).first();
    await who.waitFor({ state: 'visible', timeout: 20_000 });
    await who.locator('footer button, .form-footer button').first().click();
    const what = titled(page, /what is detected/i);
    await what.waitFor({ state: 'visible', timeout: 20_000 });
    await what.evaluate(el => { for (const c of el.querySelectorAll('input[name="detected"]')) c.checked = /Goon (Alpha|Bravo)/.test(c.closest('label').textContent); });
    await what.getByRole('button', { name: /^next$/i }).click();
    const willing = titled(page, /willing targets\?/i), tn = titled(page, /: target number/i), pool = titled(page, /Spell Pool/i), drain = page.locator(`${CHAT_LOG} .sr-drain-btn`);
    await forceFaces(page, [4, 5, 4, 5, 1, 2]);
    let rows = null;
    for (let i = 0; i < 80 && !(await drain.count()); i++) {
      if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {});
      else if (await tn.isVisible()) {
        rows ??= await tn.locator('select[name="row"]').evaluateAll(l => l.map(s => [...s.options].map(o => o.value)));
        await tn.locator('div:has(> strong)', { hasText: 'Goon Bravo' }).locator('select[name="row"]').selectOption('out').catch(() => {});
        await tn.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {});
      } else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(250);
    }
    expect(rows?.length, 'a row a goon').toBe(2);
    const text = await gm.evaluate(() => document.querySelector('#chat').textContent.replace(/\s+/g, ' '));
    const own = name => text.match(new RegExp(`${name} (\\d) \\(TN (\\d+)\\)`))?.slice(1).map(Number);
    expect(own('Goon Alpha')).toEqual([4, 4]);
    expect(own('Goon Bravo')).toEqual([0, 6]);
  });
});
