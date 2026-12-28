/**
 * Projecting while jacked in — LIVE-CHECKS.md §172 (TODO 426; MitS p.31). Player2 owns the magician, decker and rigger; Player3 only looks.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Jacked Mage', VAN = '__TEST Van';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const press = loc => loc.evaluate(e => e.click());
const flat = s => s.replace(/\s+/g, ' ').trim();
const forceFaces = (page, faces) => page.evaluate(f => { window.__faces = [...f, ...Array(40).fill(1)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, faces);

test.describe('projecting while jacked in', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page, player3.page]) { p.setDefaultTimeout(20_000); await p.evaluate(() => { [...foundry.applications.instances.values()].filter(a => a.constructor.name === 'UserConfig').forEach(a => a.close()); canvas.stage.renderable = false; }); }
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [player2.page, player3.page, gm]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; canvas.stage.renderable = true; for (const a of [...foundry.applications.instances.values()]) if (a.document) a.close({ animate: false }); }).catch(() => {});
    await closeDialogs(player2.page, player3.page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  const setup = async (gm, { matrix = '', rigged = false, mode = 'vcr', stun = 0 } = {}) => {
    const skill = (name, rating) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'willpower', category: 'Magical skills' } });
    const m = await createTestActor(gm, { name: MAGE, ownerUserName: 'Player2', x: 1500, y: 1200, system: { magicType: 'Full Magician', magicTradition: 'Hermetic', matrixUserMode: matrix,
      attributes: { body: { base: 4 }, quickness: { base: 4 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 4 }, magic: { base: 6 } }, wounds: { stun: { value: stun } } },
      items: [{ name: 'Datajack', type: 'cyberware', system: {} }, skill('Sorcery', 4), { name: 'Manabolt', type: 'spell', system: { category: 'Combat', type: 'Mana', target: 'W', drain: '(DL+1)', range: 'LOS', duration: 'Instant', force: 4 } }] });
    created.push(m.id);
    if (rigged) created.push((await createTestActor(gm, { name: VAN, type: 'vehicle', ownerUserName: 'Player2', withToken: false, system: { driverActorId: m.id, controlMode: mode } })).id);
    return m.id;
  };
  /** The Magic tab's own astral buttons, from the player's sheet. */
  const astral = async (page, id, mode) => { await page.evaluate(async ({ id, mode }) => { const s = game.actors.get(id).sheet; s._activeTab = 'magic'; await s.render({ force: true }); s.element.querySelector(`[data-action="setAstralMode"][data-mode="${mode}"]`).click(); }, { id, mode }); };
  const mode = (gm, id) => gm.evaluate(i => game.actors.get(i).system.astralMode, id);
  const offers = p => p.locator(`${CHAT_LOG} .message`, { hasText: /projecting while jacked in/i });
  const projected = p => p.locator(`${CHAT_LOG} .message`, { hasText: /astral projection/i });

  const run = async (janitor, player2, player3, faces, stun = 0) => {
    const gm = janitor.page, page = player2.page;
    const id = await setup(gm, { matrix: 'VR-Hot', rigged: true, stun });
    await astral(page, id, 'astral'); await expect.poll(() => mode(gm, id)).toBe('astral');
    const card = offers(page).last(); await card.waitFor({ state: 'attached' });
    const said = flat(await card.innerText()); console.log('OFFER', said);
    expect(said).toContain(`Projecting while jacked into the Matrix and jacked into ${VAN} takes a Willpower (10) Test`);
    expect(said).toContain('loses control of the rigger interface'); expect(said).toContain('No Magic Loss check is called for');
    await page.waitForTimeout(800);
    expect(await offers(page).count(), 'nothing is rolled by itself').toBe(1);
    const btn = p => offers(p).first().locator('.sr-jacked-project-btn');
    await expect(btn(page)).toContainText('Willpower (10) Test'); await expect(btn(page)).toBeEnabled();
    await btn(player3.page).waitFor({ state: 'attached' }); await expect(btn(player3.page), 'not their character').toBeDisabled(); await expect(btn(gm), 'the GM may').toBeEnabled();
    await forceFaces(page, faces); await press(btn(page));
    for (let i = 0; i < 20 && !(await offers(page).filter({ hasText: / vs \d+\./ }).count()); i++) { await page.evaluate(() => [...document.querySelectorAll('#chat .sr-explode-btn')].filter(b => !b.disabled).pop()?.click()); await page.waitForTimeout(500); }
    const res = flat(await offers(page).filter({ hasText: / vs \d+\./ }).last().innerText()); console.log('RESULT', res);
    // A dice card is posted only when a die has to explode; otherwise the result card is all there is.
    const rolled = page.locator(`${CHAT_LOG} .message`, { hasText: /project while jacked in, Willpower/ });
    const roll = await rolled.count() ? flat(await rolled.first().innerText()) : null;
    expect(await page.locator(`${CHAT_LOG} .sr-magicloss-btn`).count(), 'no Magic Loss button').toBe(0);
    return { res, roll };
  };

  test('decker and rigger: the offer, a success loses the interface', async ({ janitor, player2, player3 }) => {
    const { res, roll } = await run(janitor, player2, player3, [6, 1, 1, 1, 5]);   // 6 + 5 = 11 vs 10
    expect(res).toContain('1 success vs 10'); expect(res).toContain('the body stays jacked in and the projection is normal'); expect(res).toContain('The rigger loses control of the vehicle interface');
    expect(roll).toContain('Willpower (10)');
  });

  test('no successes: the attempt fails; the wound modifier is on the TN', async ({ janitor, player2, player3 }) => {
    const { res } = await run(janitor, player2, player3, [1, 2, 3, 4], 3);   // moderate Stun: +2
    expect(res).toContain('0 successes vs 12'); expect(res).toContain('the attempt to project fails'); expect(res).not.toContain('loses control');
  });

  test('when nothing is offered: AR, no VR, a remote rigger, Dual, coming back', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const quiet = async (opts, buttons, why) => {
      const id = await setup(gm, opts); await clearChatAll(gm);
      for (const [m, expected] of buttons) { await astral(page, id, m); await expect.poll(() => mode(gm, id), why).toBe(expected); }
      await page.waitForTimeout(1500);
      expect(await offers(page).count(), why).toBe(0);
      await deleteActors(gm, created); created = [];
    };
    await quiet({ matrix: 'AR' }, [['astral', 'astral']], 'AR');
    await expect(projected(page).last(), 'the projection itself happened').toBeAttached();
    await quiet({ matrix: '' }, [['astral', 'astral']], 'not jacked in');
    await quiet({ matrix: '', rigged: true, mode: 'rcd' }, [['astral', 'astral']], 'a remote deck is not jacked in');
    await quiet({ matrix: 'VR-Hot', rigged: true }, [['dual', 'dual']], 'perceiving');
    // Coming back: go astral first (an offer), then return — no second one.
    const id = await setup(gm, { matrix: 'VR-Cold' }); await clearChatAll(gm);
    await astral(page, id, 'astral'); await expect.poll(() => offers(page).count()).toBe(1);
    await astral(page, id, 'astral'); await expect.poll(() => mode(gm, id)).toBe(''); await page.waitForTimeout(1500);
    expect(await offers(page).count()).toBe(1);
  });

  test('a decker with no vehicle is offered the test, and no interface is mentioned', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const id = await setup(gm, { matrix: 'VR-Hot' });
    await astral(page, id, 'astral');
    const card = offers(page).last(); await card.waitFor({ state: 'attached' });
    expect(flat(await card.innerText())).not.toMatch(/interface|rigger/);
    await forceFaces(page, [6, 1, 1, 1, 6, 5]); await press(card.locator('.sr-jacked-project-btn'));
    for (let i = 0; i < 20 && !(await offers(page).filter({ hasText: / vs 10\./ }).count()); i++) { await page.evaluate(() => [...document.querySelectorAll('#chat .sr-explode-btn')].filter(b => !b.disabled).pop()?.click()); await page.waitForTimeout(500); }
    const res = flat(await offers(page).filter({ hasText: / vs 10\./ }).last().innerText()); console.log('DECKER', res);
    expect(res).toContain('projection is normal'); expect(res).not.toMatch(/interface|rigger/);
  });

  test('a jacked-in rigger casting or assensing is warned, and the roll goes ahead', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const id = await setup(gm, { rigged: true });
    await page.waitForFunction(() => game.actors.getName('__TEST Van'));
    await page.evaluate(() => { window.__warns = []; const w = ui.notifications.warn.bind(ui.notifications); ui.notifications.warn = (m, o) => { window.__warns.push(String(m)); return w(m, o); }; });
    const warned = () => page.evaluate(() => window.__warns.join(' | '));
    await fireAndForget(page, `await game.actors.get('${id}').items.getName('Manabolt').rollSpell();`);
    await titled(page, /Cast Manabolt/i).waitFor();
    expect(await warned()).toContain(`${MAGE} is jacked into ${VAN}: spells cannot be targeted through a vehicle's sensors (MitS p.31) — rolled anyway.`);
    await closeDialogs(page);
    await page.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'magic'; await s.render({ force: true }); s.element.querySelector('[data-action="rollAssensing"]').click(); }, id);
    const d = page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('#sr-tn') }).last(); await d.waitFor();
    expect(await warned()).toContain('astral perception does not work through a rigger interface (MitS p.31) — rolled anyway.');
    await press(d.locator('button[data-action="roll"]'));
    await expect(page.locator(`${CHAT_LOG} .message`, { hasText: /Assensing/ }).last()).toBeAttached();
  });
});
