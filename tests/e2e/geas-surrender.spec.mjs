/**
 * Giving up a geas for good — LIVE-CHECKS.md §155 (TODO 396, MitS pp.30, 33) — adept powers above Magic — §60 (SR3 p.168) —
 * and a magician adept's spirit rows in Spend Karma (§155). Pressed on the player's own sheet.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const PC = '__TEST Oathbreaker';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const attributes = magic => ({ body: { base: 4 }, quickness: { base: 4 }, strength: { base: 4 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: magic } });
const geas = (id, kind, source, more = {}) => ({ id, kind, note: '', broken: false, source, ...more });
const power = (name, powerCost, more = {}) => ({ name, type: 'adeptpower', system: { powerCost, hasLevels: false, level: 1, ...more } });

test.describe('giving up a geas, and powers above Magic', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [];
  const make = async (gm, page, system, items = []) => {
    created.push((await createTestActor(gm, { name: PC, ownerUserName: 'Player2', x: 1500, y: 1700, system: { karma: 200, ...system }, items })).id);
    await page.evaluate(async n => { const s = game.actors.getName(n).sheet; s._activeTab = 'magic'; await s.render({ force: true }); }, PC);
  };
  test.beforeEach(async ({ janitor }) => { await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = []; });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(player2.page, janitor.page);
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });
  const tab = page => page.evaluate(n => game.actors.getName(n).sheet.element.querySelector('.tab[data-tab="magic"]').textContent.replace(/\s+/g, ' '), PC);
  const has = (page, sel) => page.evaluate(({ n, sel }) => game.actors.getName(n).sheet.element.querySelectorAll(sel).length, { n: PC, sel });
  const act = (page, sel) => page.evaluate(({ n, sel }) => game.actors.getName(n).sheet.element.querySelector(sel).click(), { n: PC, sel });
  const sys = (page, path) => page.evaluate(({ n, path }) => foundry.utils.getProperty(game.actors.getName(n).system, path), { n: PC, path });
  /** The window whose title matches: its text; then press `button`. */
  const answer = async (page, title, button) => {
    const w = titled(page, title);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    const said = (await w.innerText()).replace(/\s+/g, ' ');
    await w.getByRole('button', { name: button }).click();
    await w.waitFor({ state: 'hidden', timeout: 15_000 });
    return said;
  };

  test('a magician gives up every lost-Magic geas at once, and is warned ever after (MitS p.33)', async ({ janitor, player2 }) => {
    const page = player2.page;
    await make(janitor.page, page, { magicType: 'Full Magician', magicTradition: 'Hermetic', attributes: attributes(5),
      geasa: [geas('a', 'talisman', 'loss'), geas('b', 'time', 'loss'), geas('c', 'fasting', 'ordeal')] });
    expect([await sys(page, 'attributes.magic.value'), await has(page, '[data-sr-init="giveUpAll"]')], '5 + 3 geasa kept').toEqual([8, 1]);
    await act(page, '[data-sr-init="giveUpAll"]');
    await answer(page, /Give up all geasa/, /^no$/i);
    expect(await sys(page, 'geasa.length'), 'No changes nothing').toBe(3);
    await act(page, '[data-sr-init="giveUpAll"]');
    expect(await answer(page, /Give up all geasa/, /^yes$/i)).toMatch(/2 points — gone.*1 ordeal geas cannot be given up/);
    await expect.poll(async () => [(await sys(page, 'geasa')).map(g => g.id).join(), await sys(page, 'attributes.magic.base'), await sys(page, 'attributes.magic.value')], { timeout: 15_000 }).toEqual(['c', 5, 6]);
    await expect.poll(() => tab(page)).toMatch(/⛔ Gave up a geas.*Talisman.*Time/);
    expect(await has(page, '[data-sr-init="giveUpAll"]'), 'only the ordeal geas is left').toBe(0);
    await expect(page.locator(`${CHAT_LOG} .message`).last()).toContainText('gave up 2 geasa for good');

    await act(page, '[data-sr-init="initiate"]');
    expect(await answer(page, /Geas given up/, /^no$/i)).toContain('may never initiate');
    await page.waitForTimeout(500);
    expect(await titled(page, /Initiate to grade 1/).count(), 'No stops').toBe(0);
    await act(page, '[data-sr-init="initiate"]');
    await answer(page, /Geas given up/, /^yes$/i);
    await titled(page, /Initiate to grade 1/).waitFor({ state: 'visible', timeout: 15_000 });
    await closeDialogs(page);

    for (const [say, base, n] of [[/^no$/i, 5, 1], [/^yes$/i, 4, 2]]) {
      await act(page, '[data-sr-init="loseMagicPoint"]');
      const w = titled(page, /Lose a Magic point/);
      await w.waitFor({ state: 'visible', timeout: 15_000 });
      await expect(w.locator('#geas-take')).toBeChecked();
      await w.getByRole('button', { name: /lose the point/i }).click();
      expect(await answer(page, /Geas given up/, say)).toContain('may never take another geas');
      await expect.poll(async () => [await sys(page, 'attributes.magic.base'), await sys(page, 'geasa.length')], { timeout: 15_000 }).toEqual([base, n]);
    }
  });

  test('an adept gives up one geas: its powers are off for good, the others are untouched (MitS p.33)', async ({ janitor, player2 }) => {
    const page = player2.page;
    await make(janitor.page, page, { magicType: 'Adept', attributes: attributes(6), powerGeasa: [geas('v', 'time', 'voluntary')] },
      [power('Improved Physical Attribute (STR)', 0.5, { bonusStr: 1, hasLevels: true, level: 2 }), power('Combat Sense', 1, { mods: '+1CPL', geasId: 'v' }), power('Killing Hands STR(Deadly)', 4)]);
    const str = () => sys(page, 'attributes.strength.value');
    expect(await str()).toBe(6);
    expect(await has(page, '[data-sr-init="giveUpPowerGeas"]'), 'a voluntary geas can not go').toBe(0);

    await act(page, '[data-sr-init="loseMagicPoint"]');
    const w = titled(page, /Lose a Magic point/);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    await w.locator('label', { hasText: 'Improved Physical' }).locator('.geas-power').check();
    await expect(w.locator('#geas-sum')).toHaveText('Chosen: 1 Power Points');
    await w.locator('#geas-kind').selectOption('talisman');
    await w.getByRole('button', { name: /lose the point/i }).click();
    await expect.poll(async () => [await sys(page, 'attributes.magic.base'), await sys(page, 'powerGeasa.length'), await str()], { timeout: 15_000 }).toEqual([5, 2, 6]);
    await expect.poll(() => has(page, '[data-sr-init="giveUpPowerGeas"]'), 'the lost-Magic one only').toBe(1);
    expect(await tab(page)).toContain('Power Points: 5.75 / 6');

    await act(page, '[data-sr-init="giveUpPowerGeas"]');
    expect(await answer(page, /Give up this geas/, /^yes$/i)).toContain('may no longer use Improved Physical Attribute (STR)');
    await expect.poll(str, { timeout: 15_000 }).toBe(4);
    await expect.poll(() => tab(page)).toMatch(/given up for good/);
    expect(await tab(page), 'the power is off, not overspent').toContain('Power Points: 5.75 / 6');
    expect(await tab(page)).toMatch(/⛔ Gave up a geas/);
    expect(await page.evaluate(n => [...game.actors.getName(n).sheet.element.querySelectorAll('[data-sr-init="togglePowerGeas"]')].map(i => [i.checked, i.disabled]), PC), 'the broken tick is locked on').toEqual([[false, false], [true, true]]);
    expect(await has(page, '[data-sr-init="giveUpPowerGeas"]')).toBe(0);

    // ⛓ a new voluntary geas: warned, and No leaves the power alone.
    const id = await page.evaluate(n => game.actors.getName(n).items.find(i => /^Killing/.test(i.name)).id, PC);
    for (const [say, n] of [[/^no$/i, 2], [/^yes$/i, 3]]) {
      await act(page, `[data-sr-init="geasPower"][data-item-id="${id}"]`);
      const c = titled(page, /— Geas$/);
      await c.waitFor({ state: 'visible', timeout: 15_000 });
      await c.locator('#pg-pick').selectOption({ label: (await c.locator('#pg-pick option').allInnerTexts()).find(t => /New voluntary: Fasting/.test(t)) });
      await c.getByRole('button', { name: /^apply$/i }).click();
      expect(await answer(page, /Geas given up/, say)).toContain('may never take another geas');
      await expect.poll(() => sys(page, 'powerGeasa.length'), { timeout: 15_000 }).toBe(n);
    }
    // ✕ on the voluntary one asks first.
    await act(page, '[data-sr-init="removePowerGeas"][data-geas-id="v"]');
    expect(await answer(page, /Remove geas/, /^no$/i)).toContain('a voluntary geas cannot be removed');
    expect(await sys(page, 'powerGeasa.length')).toBe(3);
    await act(page, '[data-sr-init="removePowerGeas"][data-geas-id="v"]');
    await answer(page, /Remove geas/, /^yes$/i);
    await expect.poll(() => sys(page, 'powerGeasa.length'), { timeout: 15_000 }).toBe(2);
  });

  test('a power above Magic is named, never cut down (SR3 p.168)', async ({ janitor, player2 }) => {
    const page = player2.page;
    const fromPack = names => janitor.page.evaluate(async names => { const p = game.packs.get('The2ndChumming3e.sr3e-sr3-adept-powers'), idx = await p.getIndex(), out = [];
      for (const n of names) { const o = (await p.getDocument(idx.getName(n)._id)).toObject(); out.push({ name: o.name, type: o.type, system: o.system }); } return out; }, names);
    const [ref, sense, boost, mag] = await fromPack(['Imp. Reflexes', 'Combat Sense', 'Attribute Boost(STR)*', 'Imp. Sense: Vision Mag 3']);
    ref.name = 'Imp. Reflexes [3]'; ref.system = { ...ref.system, level: 3, powerCost: 5 }; boost.system.level = 3;
    await make(janitor.page, page, { magicType: 'Adept', attributes: attributes(2) }, [ref, sense, boost, mag]);
    const alert = () => page.evaluate(n => [...game.actors.getName(n).sheet.element.querySelectorAll('.tab[data-tab="magic"] .sr-alert--danger')].map(e => e.textContent.replace(/\s+/g, ' ')).find(x => /Above Magic/.test(x)) ?? '', PC);
    const said = await alert();
    expect(said).toMatch(/Imp\. Reflexes \[3\] \(level 3\)/);
    expect(said).toMatch(/Attribute Boost\(STR\)\* \(level 3\)/);
    expect(said).not.toMatch(/Combat Sense|Vision Mag/);
    expect(await tab(page)).toContain('Power Points: 7 / 2');
    const red = () => page.evaluate(n => { const tab = game.actors.getName(n).sheet.element.querySelector('.tab[data-tab="magic"]');
      const el = [...tab.querySelectorAll('span')].find(e => /^\s*Power Points:/.test(e.textContent));
      return [/--sr-red/.test(el.getAttribute('style')), /Power points exceed Magic/.test(tab.textContent)]; }, PC);
    expect(await red(), '7 of 2 points').toEqual([true, true]);
    await page.evaluate(n => game.actors.getName(n).update({ 'system.attributes.magic.base': 3 }), PC);
    await expect.poll(alert, { timeout: 15_000 }).toBe('');
    expect(await page.evaluate(n => game.actors.getName(n).items.find(i => /^Attribute Boost/.test(i.name)).system.level, PC)).toBe(3);
    await page.evaluate(n => game.actors.getName(n).update({ 'system.attributes.magic.base': 7, 'system.initiateGrade': 1 }), PC);
    await expect.poll(red, { timeout: 15_000 }).toEqual([false, false]);
  });

  test('Spend Karma offers a magician adept the spirits, and a plain adept none (MitS pp.22, 100, 110)', async ({ janitor, player2 }) => {
    const page = player2.page;
    await make(janitor.page, page, { magicType: 'Adept', magicTradition: 'Hermetic', attributes: attributes(6) }, [power('Magical Power(Path:Magician)*', 1, { hasLevels: true, level: 2 })]);
    const rows = async () => {
      await act(page, '[data-action="spendKarmaCalculator"]');
      const w = titled(page, /^Spend Karma — /);
      await w.waitFor({ state: 'visible', timeout: 15_000 });
      const said = await w.evaluate(e => e.textContent);
      await closeDialogs(page);
      return [/Watcher spirit…/.test(said), /Ally spirit/.test(said)];
    };
    expect(await rows()).toEqual([true, true]);
    await page.evaluate(n => game.actors.getName(n).items.find(i => /^Magical Power/.test(i.name)).delete(), PC);
    await page.waitForTimeout(500);
    expect(await rows()).toEqual([false, false]);
  });
});
