/** Keeping contacts · Shadowrun Companion pp.60-64 (TESTING.md §201): upkeep, a year let slip, raising with the GM's approval, a Friend of a Friend and the Wrong Party Test. Two browsers. */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ONE = '__TEST Runner';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const flat = s => s.replace(/\s+/g, ' ').trim();

test.describe('keeping contacts', () => {
  test.describe.configure({ timeout: 280_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page; for (const p of [gm, player2.page]) p.setDefaultTimeout(20_000);
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    created.push((await createTestActor(gm, { name: ONE, ownerUserName: 'Player2', x: 1300, y: 1700, system: { attributes: { body: { base: 5 }, charisma: { base: 3 }, intelligence: { base: 4 }, willpower: { base: 4 } }, nuyen: 5000, karma: 6 },
      items: [{ name: 'Etiquette', type: 'skill', system: { rating: 6, linkedAttribute: 'charisma' } }, { name: 'Bo Two', type: 'contact', system: { level: 2, archetype: 'Fixer', charisma: 4, intelligence: 5 } },
        { name: 'Ann One', type: 'contact', system: { level: 1, archetype: 'Bartender' } }] })).id);
    await player2.page.waitForFunction(n => game.actors.getName(n)?.items.getName('Ann One'), ONE);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await player2.page.evaluate(() => { if (window.__random) Math.random = window.__random; }).catch(() => {}); await gm.evaluate(() => { if (window.__random) Math.random = window.__random; }).catch(() => {});
    for (const p of [player2.page, gm]) await p.evaluate(n => { for (const i of game.actors.getName(n)?.items ?? []) i.sheet?.close?.(); }, ONE).catch(() => {});
    await closeDialogs(player2.page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  /** The contact's own sheet, rendered fresh: the upkeep block's words. */
  const block = (page, name) => page.evaluate(async ({ n, name }) => { const i = game.actors.getName(n).items.getName(name); await i.sheet.render({ force: true }); return i.sheet.element.querySelector('.sr-contact-companion').innerText.replace(/\s+/g, ' '); }, { n: ONE, name });
  const press = (page, name, act) => page.evaluate(({ n, name, act }) => game.actors.getName(n).items.getName(name).sheet.element.querySelector(`[data-action="${act}"]`).click(), { n: ONE, name, act });
  const state = page => page.evaluate(n => { const a = game.actors.getName(n); return { nuyen: a.system.nuyen, karma: a.system.karma, bo: a.items.getName('Bo Two').system.level, ann: a.items.getName('Ann One').system.level, why: game.sr3e.Ledger.of(a.system).map(e => e.reason ?? e.why ?? '').join('|') }; }, ONE);

  test('upkeep, a favour, the override, a year let slip, a Level dropped; a raise asked for and approved (SRComp p.60)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    expect(await block(page, 'Bo Two')).toMatch(/Upkeep \d{4}: 0¥ of 3,000¥ \(Level 2 table.*3,000¥ to go.*two Friends of a Friend at each Level/i);
    const pay = async (amt, note, take) => { await press(page, 'Bo Two', 'contactPayUpkeep'); const d = titled(page, /upkeep/); await d.waitFor(); await d.locator('#cu-amt').fill(String(amt)); await d.locator('#cu-note').fill(note); await d.locator('#cu-take').setChecked(take); await d.getByRole('button', { name: /record/i }).click(); };
    await pay(1200, 'dinner', true);
    await expect.poll(async () => (await state(page)).nuyen, { timeout: 15_000 }).toBe(3800);
    await expect.poll(() => block(page, 'Bo Two')).toMatch(/1,200¥ of 3,000¥.*1,800¥ to go/);
    expect((await state(page)).why).toMatch(/Contact upkeep: Bo Two/);
    await pay(300, 'a tip-off', false);
    await expect.poll(() => block(page, 'Bo Two')).toMatch(/1,500¥ of 3,000¥.*300¥ · a tip-off.*1,200¥ · dinner/);
    expect((await state(page)).nuyen, 'a favour costs nothing').toBe(3800);
    await page.evaluate(n => { const e = game.actors.getName(n).items.getName('Bo Two').sheet.element.querySelector('[name="system.upkeepCost"]'); e.value = '1500'; e.dispatchEvent(new Event('change', { bubbles: true })); }, ONE);
    await expect.poll(() => block(page, 'Bo Two')).toMatch(/of 1,500¥ \(the GM's figure\).*paid/);
    await gm.evaluate(n => game.actors.getName(n).items.getName('Bo Two').update({ 'system.upkeepCost': 0 }), ONE);

    // The same half-paid year, now last year.
    await gm.evaluate(async n => { const i = game.actors.getName(n).items.getName('Bo Two'); await i.update({ 'system.upkeepYear': i.system.upkeepYear - 1 }); }, ONE);
    await expect.poll(() => block(gm, 'Bo Two'), { timeout: 15_000 }).toMatch(/⚠/);
    const late = await block(gm, 'Bo Two'); console.log('LAPSED', late.slice(0, 420)); expect(late).toMatch(/may/i); expect((await state(gm)).bo, 'nothing by itself').toBe(2);
    expect(await page.evaluate(n => !!game.actors.getName(n).items.getName('Bo Two').sheet.element.querySelector('[data-action="contactDrop"]'), ONE), 'the GM\'s button').toBe(false);
    await press(gm, 'Bo Two', 'contactDrop'); let d = titled(gm, /Drop a Level/); await d.waitFor(); await d.getByRole('button', { name: /yes/i }).click();
    await expect.poll(async () => (await state(page)).bo).toBe(1);
    await block(gm, 'Bo Two'); await press(gm, 'Bo Two', 'contactDrop'); d = titled(gm, /Drop a Level/); await d.waitFor();
    expect(await d.locator('li').count(), 'the three options').toBe(3); await d.getByRole('button', { name: /no/i }).click();
    expect((await state(page)).bo).toBe(1);

    // The player asks; only the GM can approve.
    expect(await block(page, 'Ann One')).toMatch(/Raise to Level 2 \(4 Karma\)/);
    await press(page, 'Ann One', 'contactRaise');
    const btn = p => p.locator(`${CHAT_LOG} .sr-contact-raise-btn`).last();
    await btn(gm).waitFor(); await btn(page).waitFor(); await expect(btn(page)).toBeDisabled();
    expect(await state(page)).toMatchObject({ karma: 6, ann: 1 });
    await btn(gm).evaluate(e => e.click());
    await expect.poll(async () => { const s = await state(page); return [s.karma, s.ann]; }, { timeout: 15_000 }).toEqual([2, 2]);
    expect((await state(page)).why).toMatch(/Raised Ann One to Level 2/);

    // 2 → 3 is 6 Karma: 2 is too little, so the GM is warned and may allow it.
    await expect.poll(() => block(page, 'Ann One')).toMatch(/Raise to Level 3 \(6 Karma\)/);
    await press(page, 'Ann One', 'contactRaise'); await expect.poll(() => gm.locator(`${CHAT_LOG} .sr-contact-raise-btn`).count()).toBe(2);
    await btn(gm).evaluate(e => e.click()); d = titled(gm, /Ann One/); await d.waitFor(); const w = flat(await d.innerText()); console.log('SHORT', w.slice(0, 300)); expect(w).toMatch(/⚠/);
    await d.getByRole('button', { name: /no/i }).click(); expect((await state(page)).ann).toBe(2);
    await block(gm, 'Ann One'); await press(gm, 'Ann One', 'contactRaise'); d = titled(gm, /Ann One/); await d.waitFor(); await d.getByRole('button', { name: /yes/i }).click();
    await expect.poll(async () => (await state(page)).ann, { timeout: 15_000 }).toBe(3);
    expect(await block(page, 'Ann One')).not.toMatch(/Raise to Level/);
  });

  test('a Friend of a Friend: +6 at Level 1, three dice at TN 4 for the Wrong Party, and it adds up (SRComp pp.62-63)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(() => { window.__random = Math.random; Math.random = function () { return (new Error().stack ?? '').includes('_rollWave') ? 0.7 : window.__random.call(Math); }; });   // fives
    await gm.evaluate(n => game.actors.getName(n).items.getName('Bo Two').update({ 'system.archetype': 'Bartender' }), ONE);
    await fireAndForget(gm, `const { SR3ELegwork } = await import('/systems/The2ndChumming3e/scripts/SR3ELegwork.js'); await SR3ELegwork.open();`);
    const d = titled(gm, /Legwork/); await d.waitFor();
    await d.locator('#lw-actor').selectOption({ label: ONE });
    const v = await d.locator('#lw-contact option').evaluateAll(l => l.find(o => o.textContent.includes('Bo Two')).value); await d.locator('#lw-contact').selectOption(v);
    await d.locator('#lw-comp').evaluate(e => { e.open = true; });
    await d.locator('#lw-fofn').selectOption('1'); await d.locator('#lw-fof1').selectOption('1');
    const readout = async () => flat(await d.innerText());
    await expect.poll(readout).toMatch(/\+6 TN/); console.log('FOF1', (await readout()).match(/.{0,80}\+6 TN.{0,200}/)?.[0]);
    expect(await readout()).toMatch(/3D6 vs TN 4/i);
    await d.locator('#lw-fof1').selectOption('3');
    await expect.poll(readout).toMatch(/\+2 TN/); expect(await readout()).toMatch(/3D6 vs TN 6/i);
    await d.locator('#lw-fof1').selectOption('1');
    await d.getByRole('button', { name: /roll/i }).first().click();
    const wp = p => p.locator(`${CHAT_LOG} .sr-wrongparty-btn`);
    await expect.poll(async () => { await gm.evaluate(() => document.querySelector('#chat .sr-explode-btn:not([disabled])')?.click()); return wp(gm).count(); }, { timeout: 30_000 }).toBeGreaterThan(0);
    const card = flat(await gm.locator(`${CHAT_LOG} .message`, { has: gm.locator('.sr-wrongparty-btn') }).last().innerText()); console.log('CARD', card.slice(0, 900));
    expect(card).toMatch(/1 Friend of a Friend \(Levels 1\): TN \+6/); expect(card).toMatch(/×3/); expect(card).toMatch(/Wrong Party Test — 3D6 vs TN 4/);
    if (await wp(page).count()) await expect(wp(page).last()).toBeDisabled();
    const totals = [];
    for (const want of [3, 6]) { await wp(gm).last().evaluate(e => { e.click(); e.click(); });
      const c = gm.locator(`${CHAT_LOG} .message`, { hasText: new RegExp(`${want} in all on this line`) }).last(); await c.waitFor(); totals.push(flat(await c.innerText()).slice(0, 260)); }
    console.log('WRONG', JSON.stringify(totals));
    expect(totals[0]).toMatch(/3 successes on 3D6 vs TN 4.*1-4:/); expect(totals[1]).toMatch(/5-8:/);
    expect(await gm.locator(`${CHAT_LOG} .message`, { hasText: /in all on this line/ }).count(), 'a double click rolls once').toBe(2);
    expect(await page.locator(`${CHAT_LOG} .message`, { hasText: /in all on this line/ }).count(), 'whispered to the GM').toBe(0);
  });
});
