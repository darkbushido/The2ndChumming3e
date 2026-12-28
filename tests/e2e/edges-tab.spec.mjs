/**
 * The ⚖ Edges/Flaws tab, and the Edges that touch a soak, a healing test, the attribute limits and Perception — LIVE-CHECKS.md §203, §206
 * (TODO 432, 434; SRComp pp.16-21) — and the 🍀 Karma award table — §194 (TODO 232, SR3 p.244). Pressed on the real sheet.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const PC = '__TEST Edgy Runner';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const flat = s => s.replace(/\s+/g, ' ').trim();

test.describe('the Edges tab and the Karma table', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [];
  test.beforeEach(async ({ janitor }) => {
    await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
    created = [(await createTestActor(janitor.page, { name: PC, ownerUserName: 'Player2', withToken: false,
      system: { metatype: 'human', karma: 40, totalKarma: 8, karmaPool: 1, attributes: { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 4 },
        charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 5 } } } })).id];
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(janitor.page, player2.page);
    await deleteActors(janitor.page, created); await clearChatAll(janitor.page);
  });

  const open = (page, tab) => page.evaluate(async ({ n, tab }) => { const s = game.actors.getName(n).sheet; s._activeTab = tab; await s.render({ force: true }); }, { n: PC, tab });
  const tab = (page, sel = '') => page.evaluate(({ n, sel }) => { const t = game.actors.getName(n).sheet.element.querySelector('.tab[data-tab="edges"]');
    return ((sel ? t.querySelector(sel) : t)?.textContent ?? '').replace(/\s+/g, ' ').trim(); }, { n: PC, sel });
  const act = (page, sel) => page.evaluate(({ n, sel }) => game.actors.getName(n).sheet.element.querySelector(sel).click(), { n: PC, sel });
  const read = (page, path) => page.evaluate(({ n, p }) => foundry.utils.getProperty(game.actors.getName(n).system, p), { n: PC, p: path });
  const give = (page, key, opts = {}) => page.evaluate(async ({ n, k, o }) => { const { EdgesFlaws } = await import('/systems/The2ndChumming3e/scripts/data/edges-flaws.mjs');
    await game.sr3e.SR3EEdgesFlaws.add(game.actors.getName(n), EdgesFlaws.entry(k), o); }, { n: PC, k: key, o: opts });
  /** "+ Add an Edge or Flaw…": filter, pick, a value, gained in play. */
  const pick = async (page, name, { points = null, play = false } = {}) => {
    await act(page, '[data-ef-act="add"]');
    const d = titled(page, /Add an Edge or Flaw/);
    await d.waitFor({ state: 'visible', timeout: 15_000 });
    await d.locator('#sr-ef-filter').fill(name);
    const row = d.locator('.sr-ef-pick:not([hidden])').filter({ has: page.locator('strong').getByText(name, { exact: true }) });
    await row.locator('input[type=radio]').check();
    if (points !== null) await row.locator('select').selectOption(String(points));
    if (play) await d.locator('#sr-ef-play').check();
    await d.getByRole('button', { name: /^add$/i }).click();
    await d.waitFor({ state: 'hidden', timeout: 15_000 });
    await expect.poll(() => tab(page), { timeout: 15_000 }).toContain(name);
  };

  test('drag one on, add the rest, and the balance keeps count (SRComp p.16)', async ({ janitor, player2 }) => {
    const page = player2.page;
    await open(page, 'edges');
    const said = await page.evaluate(async n => {
      const packs = game.packs.filter(p => p.documentName === 'Item'); let uuid = null, count = 0;
      for (const p of packs) { const idx = await p.getIndex(); const mine = idx.filter(i => i.type === 'edgeflaw'); if (p.collection.includes('companion') || mine.length > 50) count = Math.max(count, mine.length);
        uuid ??= mine.find(i => i.name === 'Toughness')?.uuid ?? null; }
      const dt = new DataTransfer(); dt.setData('text/plain', JSON.stringify({ type: 'Item', uuid }));
      game.actors.getName(n).sheet.element.querySelector('.sr-ef-drop').dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
      return { uuid, count };
    }, PC);
    expect(said.uuid, 'the Companion pack has Toughness').toBeTruthy();
    expect(said.count).toBe(103);
    await expect.poll(() => tab(page, '.sr-ef-balance strong'), { timeout: 15_000 }).toBe('Edges +3 (1) · Flaws 0 (0) · net +3');
    expect(await page.evaluate(n => game.actors.getName(n).items.filter(i => i.name === 'Toughness').length, PC), 'once').toBe(1);
    await pick(page, 'Bad Reputation', { points: -3 });
    await expect.poll(() => tab(page, '.sr-ef-balance strong'), { timeout: 15_000 }).toBe('Edges +3 (1) · Flaws -3 (1) · net 0');
    expect(await tab(page, '.sr-ef-warnings')).not.toMatch(/zero/i);
    await pick(page, 'Quick Healer');
    await expect.poll(() => tab(page, '.sr-ef-warnings'), { timeout: 15_000 }).toMatch(/zero/i);
    await page.evaluate(n => { const e = game.actors.getName(n).sheet.element.querySelector('[data-ef-mode]'); e.value = 'build'; e.dispatchEvent(new Event('change', { bubbles: true })); }, PC);
    await expect.poll(() => read(janitor.page, 'edgeFlawMode'), { timeout: 15_000 }).toBe('build');
    await expect.poll(() => tab(page, '.sr-ef-balance strong')).toContain('Build Points spent: 2');
    expect(await tab(page, '.sr-ef-warnings')).not.toMatch(/zero/i);

    // Gained in play: on the sheet, out of the balance. A custom one says it does nothing by itself.
    await pick(page, 'Infirm', { points: -2, play: true });
    await expect.poll(() => tab(page)).toContain('gained in play');
    expect(await tab(page, '.sr-ef-balance strong')).toContain('Edges +5 (2) · Flaws -3 (1) · net +2');
    await act(page, '[data-ef-act="addCustom"]');
    const c = titled(page, /Custom Edge or Flaw/);
    await c.waitFor({ state: 'visible', timeout: 15_000 });
    await c.locator('#sr-efc-name').fill('Owes the Yaks');
    await c.locator('#sr-efc-pts').fill('-2');
    await c.getByRole('button', { name: /^add$/i }).click();
    await expect.poll(() => tab(page), { timeout: 15_000 }).toMatch(/Owes the Yaks.*✎ custom/);
    await expect.poll(() => tab(page, '.sr-ef-balance strong')).toContain('Flaws -5 (2) · net 0');
  });

  test('Toughness soaks, Quick Healer heals, and the limits move (SRComp pp.17, 20, 21)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await give(gm, 'toughness'); await give(gm, 'quick-healer');
    const card = async (re, fn) => { await clearChatAll(gm); await page.evaluate(fn, PC);
      return flat(await page.waitForFunction(s => { const m = game.messages.contents.findLast(x => new RegExp(s).test(x.content)); return m ? m.content.replace(/<[^>]+>/g, ' ') : null; }, re, { timeout: 20_000 }).then(h => h.jsonValue())); };
    const soak = await card('Toughness', n => { const a = game.actors.getName(n);
      a._postSoakCard({ targetActorId: a.id, attackerName: 'A Goon', weaponName: 'Pistol', rawDamage: '9M', stagedPower: 9, stagedLevel: 'M', isStun: false, isMelee: false, net: { baseLevel: 'M', successes: 0 } }); });
    expect(soak).toContain('Toughness +1 Body die (SRComp p.21)');
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.wounds.physical.value': 3 }), PC);
    await expect.poll(() => read(page, 'wounds.physical.value')).toBe(3);
    const heal = async () => { await clearChatAll(gm);
      await page.evaluate(n => { game.sr3e.SR3EHealing.setup(game.actors.getName(n), 'stage'); }, PC);
      const f = titled(page, /Heal one stage/); await f.waitFor({ state: 'visible', timeout: 15_000 });
      await f.locator('footer button').first().click();
      return flat(await page.waitForFunction(() => { const m = game.messages.contents.findLast(x => x.content.includes('sr-heal-roll-btn')); return m ? m.content.replace(/<[^>]+>/g, ' ') : null; }, null, { timeout: 20_000 }).then(h => h.jsonValue())); };
    const quick = await heal();
    expect(quick).toContain('Quick Healer −2 (SRComp p.21)');
    await page.evaluate(n => game.actors.getName(n).items.find(i => i.name === 'Quick Healer').delete(), PC);
    const slow = await heal(), tn = s => Number(s.match(/vs TN (\d+)/)?.[1]);
    expect(tn(slow) - tn(quick)).toBe(2);
    expect(slow).not.toContain('Quick Healer');

    await give(gm, 'exceptional-attribute', { target: 'body' }); await give(gm, 'infirm', { points: -2 });
    await open(page, 'edges');
    await expect.poll(() => tab(page), { timeout: 15_000 }).toMatch(/Body: limit 7, maximum 9/);
    expect(await tab(page)).toMatch(/Quickness: limit 6, maximum 7/);
    expect(await page.evaluate(n => { const A = game.sr3e.SR3EActor, a = game.actors.getName(n); return [A.racialLimitOf(a, 'body'), A.racialLimitOf(a, 'quickness')]; }, PC)).toEqual([7, 6]);
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.attributes.strength.base': 7, 'system.attributes.body.base': 7 }), PC);
    await expect.poll(() => read(page, 'attributes.strength.base')).toBe(7);
    await open(page, 'bio');
    await act(page, '[data-action="spendKarmaCalculator"]');
    const k = titled(page, /^Spend Karma — /);
    await k.waitFor({ state: 'visible', timeout: 15_000 });
    const said = flat(await k.innerText());
    expect(said, 'Infirm: 9 less 2').toMatch(/7 → 8 past max 7/);
    expect(said, 'Body: limit 6 + 1').toMatch(/7 → 8 above limit 7 — 3×/);
  });

  test('what the eyes and ears add to a Perception Test (SRComp pp.19-20)', async ({ janitor, player2 }) => {
    const page = player2.page;
    for (const k of ['blind', 'deaf', 'color-blind', 'night-blindness']) await give(janitor.page, k);
    await open(page, 'attributes');
    await act(page, '[data-action="openPerception"]');
    const d = titled(page, /Perception Test/);
    await d.waitFor({ state: 'visible', timeout: 15_000 });
    const boxes = () => d.locator('#pc-ef label').evaluateAll(l => l.map(e => [e.textContent.replace(/\s+/g, ' ').trim().replace(/^⚖ /, '').replace(/ SRComp.*| \(SRC.*/, ''), e.querySelector('input').checked]));
    const tn = async () => Number(await d.locator('#pc-tn').inputValue());
    const sight = await boxes();
    expect(sight.map(b => b[1]), JSON.stringify(sight)).toEqual([true, false]);
    expect(await tn(), '4 + 6').toBe(10);
    await d.locator('.pc-ef[data-key="color-blind"]').check();
    expect(await tn()).toBe(14);
    await d.locator('#pc-cond').selectOption({ label: (await d.locator('#pc-cond option').allInnerTexts()).find(t => /minimal light/i.test(t)) });
    expect((await boxes()).length, 'Night Blindness joins in the dark').toBe(3);
    await d.locator('#pc-sense').selectOption('sound');
    const sound = await boxes();
    expect(sound.length).toBe(1);
    expect(sound[0][0]).toMatch(/^Deaf \+4/);
    expect(await tn()).toBe(8);
  });

  test('the Karma award table suggests; the GM\'s number stands (SR3 p.244)', async ({ janitor }) => {
    const gm = janitor.page;
    await open(gm, 'bio');
    await act(gm, '[data-action="awardKarma"]');
    const d = titled(gm, /^Award Karma/);
    await d.waitFor({ state: 'visible', timeout: 15_000 });
    const n = async () => Number(await d.locator('#karma-amount').inputValue());
    expect(await d.locator('.ka-team').evaluateAll(l => l.map(e => e.value))).toEqual(['0', '0', '0']);
    for (const id of ['survival', 'success', 'danger']) await d.locator(`.ka-team[data-id="${id}"]`).fill('1');
    await d.locator('.ka-pick[data-id="roleplaying"]').selectOption('2');
    await d.locator('.ka-pick[data-id="guts"]').selectOption('1');
    expect(await n(), '3 for the team, 2 + 1').toBe(6);
    await d.locator('#karma-amount').fill('11');
    await expect(d.locator('#karma-award-warn')).toContainText(/amazing/i);
    await d.locator('#karma-amount').fill('13');
    await expect(d.locator('#karma-award-warn')).toContainText(/highly unlikely/i);
    await d.locator('.ka-pick[data-id="smarts"]').selectOption('1');
    expect(await n(), 'a box changed: suggested again').toBe(7);
    await d.locator('#karma-amount').fill('3');
    await d.getByRole('button', { name: /^award$/i }).click();
    await expect.poll(async () => [await read(gm, 'totalKarma'), await read(gm, 'karma'), await read(gm, 'karmaPool')], { timeout: 15_000 }).toEqual([11, 42, 2]);
  });
});
