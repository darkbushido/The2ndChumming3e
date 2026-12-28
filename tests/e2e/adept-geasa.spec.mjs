/**
 * Geasa on adept powers, a lost Magic point, initiation and the magician adept — LIVE-CHECKS.md §141 (TODO 380).
 * MitS pp.24, 33, 57-60; SR3 p.168. Pressed on the player's own sheet; the undo is the GM's.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ADEPT = '__TEST Geas Adept';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const attributes = { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 5 }, charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const power = (name, powerCost, level = 0, more = {}) => ({ name, type: 'adeptpower', system: { powerCost, hasLevels: level > 0, level: level || 1, ...more } });
const STR = 'Improved Physical Attribute (STR)', REF = 'Improved Reflexes 1', ARM = 'Mystic Armor', BOOST = 'Attribute Boost(QCK)', QUICK = 'Quick Strike';

test.describe('adept geasa', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], combatId = null;

  const make = async (gm, page, items = []) => {
    const a = await createTestActor(gm, { name: ADEPT, ownerUserName: 'Player2', x: 1500, y: 1700, system: { attributes, magicType: 'Adept', karma: 200 },
      items: [power(STR, 0.5, 3, { bonusStr: 1 }), power(REF, 2, 0, { bonusRea: 2, bonusInitDice: 1 }), power(ARM, 0.5, 2), power(BOOST, 0.25, 1), ...items] });
    created.push(a.id);
    await page.evaluate(() => { window.__warns = []; const w = ui.notifications.warn.bind(ui.notifications); ui.notifications.warn = (m, o) => { window.__warns.push(String(m)); return w(m, o); }; });
    await open(page);
    return a;
  };
  const open = page => page.evaluate(async n => { const s = game.actors.getName(n).sheet; s._activeTab = 'magic'; await s.render({ force: true }); }, ADEPT);
  test.beforeEach(async ({ janitor }) => { await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = []; combatId = null; });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await closeDialogs(player2.page, gm);
    if (combatId) await gm.evaluate(id => game.combats.get(id)?.delete(), combatId).catch(() => {});
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  /** A power's row on the sheet: its cells' text. */
  const row = (page, name) => page.evaluate(({ n, name }) => { const a = game.actors.getName(n), id = a.items.getName(name).id;
    const r = a.sheet.element.querySelector(`[data-sr-init="geasPower"][data-item-id="${id}"]`)?.closest('.item-row');
    return r ? [r.querySelector('.item-name').textContent.replace(/\s+/g, ' ').trim(), ...[...r.querySelectorAll('.item-cell')].map(c => c.textContent.trim())] : null; }, { n: ADEPT, name });
  const sheetText = page => page.evaluate(n => game.actors.getName(n).sheet.element.querySelector('.tab[data-tab="magic"]').textContent.replace(/\s+/g, ' '), ADEPT);
  const geasRows = page => page.evaluate(n => [...game.actors.getName(n).sheet.element.querySelectorAll('[data-sr-init="togglePowerGeas"]')].map(i => i.closest('div').textContent.replace(/\s+/g, ' ').trim()), ADEPT);
  const act = (page, sel) => page.evaluate(({ n, sel }) => game.actors.getName(n).sheet.element.querySelector(sel).click(), { n: ADEPT, sel });
  const state = page => page.evaluate(n => { const a = game.actors.getName(n), at = a.system.attributes, d = a.system.derived;
    return { str: at.strength.value, rea: at.reaction.value, magicBase: at.magic.base, magic: at.magic.value, armor: d.mysticArmor }; }, ADEPT);
  /** Put a power under a geas from its ⛓: `pick` a new kind's label or an existing geas's. */
  const chain = async (page, name, pick, note = '') => {
    const id = await page.evaluate(({ n, name }) => game.actors.getName(n).items.getName(name).id, { n: ADEPT, name });
    await act(page, `[data-sr-init="geasPower"][data-item-id="${id}"]`);
    const w = titled(page, /— Geas$/);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    const label = (await w.locator('#pg-pick option').allInnerTexts()).find(t => pick.test(t));
    expect(label, `${pick} is offered`).toBeTruthy();
    await w.locator('#pg-pick').selectOption({ label });
    await w.locator('#pg-note').fill(note);
    await w.getByRole('button', { name: /^apply$/i }).click();
    await expect.poll(() => page.evaluate(({ n, name }) => !!game.actors.getName(n).items.getName(name).system.geasId, { n: ADEPT, name }), { timeout: 15_000 }).toBe(true);
  };
  const broken = async (page, i = 0) => {
    const was = await page.evaluate(({ n, i }) => game.actors.getName(n).system.powerGeasa[i].broken === true, { n: ADEPT, i });
    await page.evaluate(({ n, i }) => game.actors.getName(n).sheet.element.querySelectorAll('[data-sr-init="togglePowerGeas"]')[i].click(), { n: ADEPT, i });
    await expect.poll(() => page.evaluate(({ n, i }) => game.actors.getName(n).system.powerGeasa[i].broken === true, { n: ADEPT, i }), { timeout: 15_000 }).toBe(!was);
  };
  const points = async page => { const m = (await sheetText(page)).match(/Power Points:?\s*([\d.]+)\s*\/\s*([\d.]+)/); return m && [Number(m[1]), Number(m[2])]; };

  test('a voluntary geas costs 75 %; broken, only the powers under it stop (MitS p.33)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const a = await make(gm, page, [power(QUICK, 1)]);
    const whole = await state(page);
    expect(whole).toMatchObject({ str: 8, armor: 2 });
    expect(await points(page)).toEqual([5.75, 6]);
    await chain(page, STR, /New voluntary: .*Time/i, 'night only');
    await expect.poll(async () => (await row(page, STR))?.[3], { timeout: 15_000 }).toBe('1.25');
    expect(await points(page)).toEqual([5.5, 6]);
    expect((await geasRows(page))[0]).toMatch(/night only — Improved Physical Attribute \(STR\)/);

    for (const n of [REF, ARM, BOOST, QUICK]) await chain(page, n, /night only/);
    let rows = await geasRows(page);
    expect(rows).toHaveLength(1);
    for (const n of [STR, REF, ARM, BOOST, QUICK]) expect(rows[0]).toContain(n);
    // Mystic Armor back to its own feet: it must go on working.
    await gm.evaluate(({ n, p }) => game.actors.getName(n).items.getName(p).update({ 'system.geasId': '' }), { n: ADEPT, p: ARM });

    combatId = await gm.evaluate(async ({ id, tokenId }) => { const sc = game.scenes.active, c = await Combat.create({ scene: sc.id, active: true });
      await c.createEmbeddedDocuments('Combatant', [{ actorId: id, tokenId, sceneId: sc.id, initiative: 15 }]); await c.startCombat(); return c.id; }, a);
    const quick = () => gm.evaluate(async () => { await ui.combat.render({ force: true }); await new Promise(r => setTimeout(r, 400)); return !!ui.combat.element.querySelector('[class*="quick-strike"], [class*="quickstrike"]'); });
    expect(await quick(), 'Quick Strike on the tracker').toBe(true);
    await broken(page);
    await expect.poll(() => state(page), { timeout: 15_000 }).toMatchObject({ str: 5, rea: whole.rea - 2, armor: 2 });
    for (const n of [STR, REF]) expect((await row(page, n))[0]).toContain('broken — off');
    expect(await quick()).toBe(false);
    const id = await page.evaluate(({ n, p }) => game.actors.getName(n).items.getName(p).id, { n: ADEPT, p: BOOST });
    await act(page, `[data-action="attributeBoost"][data-item-id="${id}"]`);
    await expect.poll(() => page.evaluate(() => window.__warns.join('|')), { timeout: 10_000 }).toMatch(/its geas is broken, so the power does not function/);
    await fireAndForget(page, `const s = game.actors.getName(${JSON.stringify(ADEPT)}).sheet; await s.constructor._onRollAttr.call(s, { shiftKey: false }, { dataset: { attr: 'body' } });`);
    const r = titled(page, /^\s*Roll Options/);
    await r.waitFor({ state: 'visible', timeout: 15_000 });
    expect(await r.locator('#sr-tn').inputValue(), 'no penalty on other rolls').toBe('4');
    await r.getByRole('button', { name: /cancel/i }).click();
    await broken(page);
    await expect.poll(() => state(page), { timeout: 15_000 }).toMatchObject(whole);
    expect(await quick()).toBe(true);
  });

  test('a lost Magic point: a geas on one point of powers holds it, broken it does not; or the powers go (MitS p.33, SR3 p.168)', async ({ janitor, player2 }) => {
    const page = player2.page;
    await make(janitor.page, page);
    const lose = async fn => {
      await act(page, '[data-sr-init="loseMagicPoint"]');
      const w = titled(page, /Lose a Magic point/);
      await w.waitFor({ state: 'visible', timeout: 15_000 });
      await fn(w);
      await w.getByRole('button', { name: /lose the point/i }).click();
    };
    await lose(async w => {
      await w.locator('label', { hasText: 'Improved Reflexes' }).locator('.geas-power').check();
      await expect(w.locator('#geas-sum')).toHaveText('Chosen: 2 Power Points — the book says 1 point worth');
      await w.locator('label', { hasText: 'Improved Reflexes' }).locator('.geas-power').uncheck();
      await w.locator('label', { hasText: ARM }).locator('.geas-power').check();
      await expect(w.locator('#geas-sum')).toHaveText('Chosen: 1 Power Points');
      await w.locator('#geas-note').fill('the red scarf');
    });
    await expect.poll(() => state(page), { timeout: 15_000 }).toMatchObject({ magicBase: 5, magic: 6, armor: 2 });
    expect(await page.evaluate(n => game.actors.getName(n).system.geasa.length, ADEPT), 'no magician\'s geas').toBe(0);
    const [, total] = await points(page);
    expect((await row(page, ARM))[3], 'no discount').toBe('1');
    await broken(page);
    await expect.poll(() => state(page), { timeout: 15_000 }).toMatchObject({ magicBase: 5, magic: 5, armor: 0 });
    expect((await points(page))[1], 'the powers are still owned').toBe(total);
    await broken(page);
    const powers = () => page.evaluate(n => game.actors.getName(n).items.filter(i => i.type === 'adeptpower').length, ADEPT);
    await lose(async w => { await w.locator('#geas-take').uncheck(); });
    await expect(page.locator(CHAT_LOG)).toContainText('1 Power Point of powers is given up', { timeout: 15_000 });
    await expect.poll(() => state(page), { timeout: 15_000 }).toMatchObject({ magicBase: 4 });
    expect(await powers(), 'nothing removed for the player').toBe(4);
  });

  const initiate = async (page, pick) => {
    await act(page, '[data-sr-init="initiate"]');
    const w = titled(page, /Initiate to grade/);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    const seen = { options: await w.locator('#i-option option').evaluateAll(o => o.map(x => x.value)), techs: await w.locator('#i-tech option').count(), shed: await w.locator('#i-shed option').allInnerTexts() };
    for (const [id, v] of Object.entries(pick)) { if (id === 'i-note') await w.locator(`#${id}`).fill(v); else await w.locator(`#${id}`).selectOption(v); }
    const grade = () => page.evaluate(n => game.actors.getName(n).system.initiateGrade, ADEPT), was = await grade();
    await w.getByRole('button', { name: /^initiate$/i }).click();
    await expect.poll(grade, { timeout: 15_000 }).toBe(was + 1);
    return seen;
  };

  test('initiation: the Geas ordeal, and shedding a lost-point geas, put back by the undo (MitS pp.57-60)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, page);
    await initiate(page, { 'i-ordeal': 'geas', 'i-option': 'technique', 'i-tech': 'later', 'i-note': 'never by day' });
    await expect.poll(async () => (await geasRows(page))[0] ?? '', { timeout: 15_000 }).toMatch(/no power yet.*ordeal — can never be removed/);
    await chain(page, STR, /\(ordeal\)/);
    await expect.poll(async () => (await row(page, STR))?.[0], { timeout: 15_000 }).toContain('⛓');
    expect((await row(page, STR))[3], 'full cost').toBe('1.5');
    await act(page, '[data-sr-init="removePowerGeas"]');
    const ask = titled(page, /Remove geas/);
    await ask.waitFor({ state: 'visible', timeout: 15_000 });
    await ask.locator('footer button, .form-footer button').last().click();
    expect(await geasRows(page)).toHaveLength(1);

    await act(page, '[data-sr-init="loseMagicPoint"]');
    const w = titled(page, /Lose a Magic point/);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    await w.locator('label', { hasText: ARM }).locator('.geas-power').check();
    await w.locator('#geas-note').fill('the red scarf');
    await w.getByRole('button', { name: /lose the point/i }).click();
    await expect.poll(async () => (await geasRows(page)).length, { timeout: 15_000 }).toBe(2);
    const before = await state(page);
    const seen = await initiate(page, { 'i-option': 'geas' });
    expect(seen.shed, 'only the lost-point one can go').toHaveLength(1);
    expect(seen.shed[0]).toContain('red scarf');
    await expect.poll(async () => (await geasRows(page)).length, { timeout: 15_000 }).toBe(1);
    expect((await state(page)).magicBase).toBe(before.magicBase + 1);
    expect(await state(page)).toMatchObject({ armor: 2 });
    expect((await row(page, ARM)).slice(0, 4)).toEqual([ARM, '0.5', '2', '1']);

    await gm.evaluate(async n => { const s = game.actors.getName(n).sheet; await s.render({ force: true }); }, ADEPT);
    await gm.waitForFunction(n => !!game.actors.getName(n).sheet.element?.querySelector('[data-action="undoKarmaSpend"]'), ADEPT, { timeout: 20_000 });
    await gm.evaluate(n => { const b = [...game.actors.getName(n).sheet.element.querySelectorAll('[data-action="undoKarmaSpend"]')]; (b.find(x => /grade 2/.test(x.closest('.item-row, tr, li, div')?.textContent ?? '')) ?? b[0]).click(); }, ADEPT);
    const undo = gm.locator('.application.dialog').filter({ has: gm.locator('.undo-refund') }).first();
    await undo.waitFor({ state: 'visible', timeout: 20_000 });
    await undo.getByRole('button', { name: /Undo/i }).click();
    await expect.poll(async () => (await geasRows(page)).length, { timeout: 15_000 }).toBe(2);
    await expect.poll(async () => (await geasRows(page)).find(r => /red scarf/.test(r)) ?? '', { timeout: 15_000 }).toContain(ARM);
    expect(await state(page)).toMatchObject({ magicBase: before.magicBase, magic: before.magic });
    await closeDialogs(gm);
  });

  test('a magician adept takes a Power Point or a technique, and is asked before buying one (MitS p.24)', async ({ janitor, player2 }) => {
    const page = player2.page;
    await make(janitor.page, page, [power('Magical Power', 1, 1)]);
    const start = await points(page), magic = (await state(page)).magic;
    const plain = await initiate(page, { 'i-option': 'technique', 'i-tech': 'shielding' });
    expect(plain.options).toContain('powerPoint');
    await expect.poll(async () => (await state(page)).magic, { timeout: 15_000 }).toBe(magic + 1);
    await expect.poll(() => points(page), { timeout: 15_000 }).toEqual([start[0], start[1]]);
    expect(await sheetText(page)).toContain('(1 traded)');
    await initiate(page, { 'i-option': 'powerPoint' });
    await expect.poll(async () => (await state(page)).magic, { timeout: 15_000 }).toBe(magic + 2);
    await expect.poll(async () => (await points(page))[1], { timeout: 15_000 }).toBe(start[1] + 1);

    const buy = async () => {
      await fireAndForget(page, `const a = game.actors.getName(${JSON.stringify(ADEPT)}); await a.sheet.constructor._onSpendKarmaCalculator.call(a.sheet);`);
      const calc = page.locator('.application.dialog').filter({ has: page.locator('input[value="pp:buy"]') }).first();
      await calc.waitFor({ state: 'visible', timeout: 20_000 });
      const said = await calc.locator('input[value="pp:buy"]').evaluate(i => (i.closest('tr, label, .item-row') ?? i.parentElement).textContent.replace(/\s+/g, ' '));
      await calc.evaluate(d => { d.querySelector('input[value="pp:buy"]').checked = true; });
      await calc.getByRole('button', { name: /Spend Karma/i }).click();
      return said;
    };
    expect(await buy()).toContain('MitS p.24');
    const ask = titled(page, /Magician adept/);
    await ask.waitFor({ state: 'visible', timeout: 15_000 });
    await ask.locator('button[data-action="no"]').click();
    expect(await page.evaluate(n => game.actors.getName(n).system.powerPointsBought ?? 0, ADEPT)).toBe(0);
    await closeDialogs(page);
    await janitor.page.evaluate(n => game.actors.getName(n).items.getName('Magical Power').delete(), ADEPT);
    await expect.poll(() => page.evaluate(n => !!game.actors.getName(n).items.getName('Magical Power'), ADEPT)).toBe(false);
    expect(await buy(), 'a plain adept').not.toContain('MitS p.24');
    await expect.poll(() => page.evaluate(n => game.actors.getName(n).system.powerPointsBought ?? 0, ADEPT), { timeout: 15_000 }).toBe(1);
  });
});
