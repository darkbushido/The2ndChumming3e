/**
 * 🍀 Karma Pool at the table (TODO 232, SR3 pp.246, 248) and ⚖ Edges and Flaws in play (TODO 432, SRComp pp.16-29) — LIVE-CHECKS.md §194, §203.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, answerDialog, fireAndForget } from './foundry.mjs';

const PC = '__TEST Karma Runner';

test.describe('karma pool and edges in play', () => {
  let created = [];
  test.beforeEach(async ({ janitor }) => {
    await sweepTestActors(janitor.page);
    await clearChatAll(janitor.page);
    const a = await createTestActor(janitor.page, { name: PC, ownerUserName: 'Player2', withToken: false,
      system: { karma: 40, karmaPool: 10, attributes: { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 4 },
        charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 5 } } } });
    created = [a.id];
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(janitor.page, player2.page);
    await deleteActors(janitor.page, created);
    await clearChatAll(janitor.page);
  });

  const read = (page, path) => page.evaluate(({ n, p }) => foundry.utils.getProperty(game.actors.getName(n), p), { n: PC, p: path });
  const newest = async (page, needle, had) => {
    const id = await page.waitForFunction(({ s, h }) => game.messages.contents.findLast(m => !h.includes(m.id) && m.content.includes(s))?.id ?? null, { s: needle, h: had }, { timeout: 20_000 }).then(h => h.jsonValue());
    await page.locator(`#chat .message[data-message-id="${id}"]`).waitFor({ state: 'attached' });
    return id;
  };
  const ids = page => page.evaluate(() => game.messages.contents.map(m => m.id));
  const addEdge = (page, key, opts = {}) => page.evaluate(async ({ n, k, o }) => {
    const { EdgesFlaws } = await import('/systems/The2ndChumming3e/scripts/data/edges-flaws.mjs');
    await game.sr3e.SR3EEdgesFlaws.add(game.actors.getName(n), EdgesFlaws.entry(k), o);
  }, { n: PC, k: key, o: opts });

  test('Open Test re-rolls cost 1, 3, 6; a committed pool holds the refresh', async ({ player2, player3, janitor }) => {
    test.slow();
    const p2 = player2.page, gm = janitor.page;
    let had = await ids(p2);
    await fireAndForget(p2, `const { SR3EOpenTest } = await import('/systems/The2ndChumming3e/scripts/SR3EOpenTest.js');
      await SR3EOpenTest.open(game.actors.getName(${JSON.stringify(PC)}));`);
    const d = p2.locator('.application.dialog').filter({ has: p2.locator('#sr-ot-dice') }).first();
    await d.locator('#sr-ot-label').fill('Hold breath');
    await d.locator('#sr-ot-dice').fill('5');
    await d.getByRole('button', { name: /^roll/i }).click();
    let spent = 0;
    for (const [k, cost] of [[1, 1], [2, 3], [3, 6]]) {
      const id = await newest(p2, 'sr-opentest-reroll-btn', had);
      const sel = `#chat .message[data-message-id="${id}"]`;
      await player3.page.locator(`${sel} .sr-opentest-reroll-btn`).waitFor({ state: 'attached' });
      expect(await player3.page.evaluate(s => document.querySelector(`${s} .sr-opentest-reroll-btn`).disabled, sel), 'not another player\'s Karma').toBe(true);
      expect(await p2.evaluate(i => game.messages.get(i).content.replace(/<[^>]+>/g, ' '), id)).toMatch(/Hold breath[\s\S]*5 dice: /);
      had = await ids(p2);
      await p2.evaluate(({ s, n }) => { document.querySelector(`${s} .sr-ot-k`).value = n; document.querySelector(`${s} .sr-opentest-reroll-btn`).click(); }, { s: sel, n: k });
      spent += cost;
      await expect.poll(() => read(gm, 'system.karmaPoolSpent'), { timeout: 15_000 }).toBe(spent);
    }

    // The GM's refresh, then an extended action that holds the next one.
    await gm.evaluate(n => game.actors.getName(n).refreshKarmaPool(), PC);
    await expect.poll(() => read(gm, 'system.karmaPoolSpent')).toBe(0);
    await p2.evaluate(n => { game.actors.getName(n).sheet.render({ force: true }); }, PC);
    await p2.locator('[data-action="commitKarmaPool"]').first().waitFor({ state: 'attached', timeout: 20_000 });
    await p2.evaluate(() => document.querySelector('[data-action="commitKarmaPool"]').click());
    const e = p2.locator('.application.dialog').filter({ has: p2.locator('#sr-ext-points') }).first();
    await e.locator('#sr-ext-label').fill('Spell research');
    await e.locator('#sr-ext-points').fill('4');
    await e.getByRole('button', { name: /commit/i }).click();
    await expect.poll(() => read(gm, 'system.karmaPoolSpent'), { timeout: 15_000 }).toBe(4);
    await gm.evaluate(n => { game.actors.getName(n).refreshKarmaPool(); }, PC);
    await answerDialog(gm, /Karma Pool held/, /^no/i);
    expect(await read(gm, 'system.karmaPoolSpent'), 'held').toBe(4);
    await p2.locator('[data-action="completeKarmaCommitment"]').first().waitFor({ state: 'attached' });
    await p2.evaluate(() => document.querySelector('[data-action="completeKarmaCommitment"]').click());
    await expect.poll(() => gm.evaluate(n => game.actors.getName(n).system.karmaPoolCommitments.length, PC), { timeout: 15_000 }).toBe(0);
    await gm.evaluate(n => game.actors.getName(n).refreshKarmaPool(), PC);
    await expect.poll(() => read(gm, 'system.karmaPoolSpent'), { timeout: 15_000 }).toBe(0);
  });

  test('the wired Edges and Flaws change the sheet, and a Flaw is bought off through the GM', async ({ player2, janitor }) => {
    test.slow();
    const p2 = player2.page, gm = janitor.page;
    // Low Pain Tolerance: one Light box counts as Moderate. High Pain Tolerance 4: two boxes are ignored.
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.wounds.physical.value': 1 }), PC);
    expect(await read(gm, 'system.woundMod')).toBe(-1);
    const pool = await read(gm, 'system.derived.combatPool');
    await addEdge(p2, 'low-pain-tolerance');
    await expect.poll(() => read(gm, 'system.woundMod'), { timeout: 15_000 }).toBe(-2);
    await gm.evaluate(async n => { const a = game.actors.getName(n); await a.items.find(i => i.type === 'edgeflaw').delete(); }, PC);
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.wounds.physical.value': 2 }), PC);
    expect(await read(gm, 'system.woundMod')).toBe(-1);
    await addEdge(p2, 'high-pain-tolerance', { points: 4 });
    await expect.poll(() => read(gm, 'system.woundMod'), { timeout: 15_000 }).toBe(0);

    // Paraplegic: half the Combat Pool, rounded down.
    await addEdge(p2, 'paraplegic');
    await expect.poll(() => read(gm, 'system.derived.combatPool'), { timeout: 15_000 }).toBe(Math.floor(pool / 2));

    // Will to Live 2: dead only past Body + 2 overflow.
    await addEdge(p2, 'will-to-live', { points: 2 });
    const dead = o => gm.evaluate(async ({ n, v }) => { const a = game.actors.getName(n);
      await a.update({ 'system.wounds.physical.value': 10, 'system.wounds.overflow.value': v });
      return game.sr3e.SR3EActor.deadFromOverflow(v, game.sr3e.EdgesFlaws.deathThreshold(5, a.system.derived.edgeFlaw)); }, { n: PC, v: o });
    expect(await dead(7), 'Body 5 + 2').toBe(false);
    expect(await dead(8)).toBe(true);
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.wounds.physical.value': 0, 'system.wounds.overflow.value': 0 }), PC);

    // Cursed Karma: a spent point rolls its die on a card.
    await addEdge(p2, 'cursed-karma');
    let had = await ids(p2);
    await p2.evaluate(n => game.actors.getName(n).spendKarmaPool(2, 'test'), PC);
    const curse = await newest(p2, 'Cursed Karma', had);
    expect(await p2.evaluate(i => game.messages.get(i).content, curse)).toMatch(/[1-6], [1-6] — /);

    // Buy off Paraplegic: the player asks, the GM approves, 30 Good Karma.
    had = await ids(p2);
    await p2.evaluate(n => game.sr3e.SR3EEdgesFlaws.buyOff(game.actors.getName(n).items.find(i => i.name === 'Paraplegic')), PC);
    const ask = await newest(gm, 'asks to buy off', had);
    const sel = `#chat .message[data-message-id="${ask}"] .sr-edgeflaw-btn`;
    await p2.locator(sel).waitFor({ state: 'attached' });
    expect(await p2.evaluate(s => document.querySelector(s).disabled, sel), 'the GM approves').toBe(true);
    expect(await read(gm, 'system.karma')).toBe(40);
    await gm.evaluate(s => document.querySelector(s).click(), sel);
    await expect.poll(() => read(gm, 'system.karma'), { timeout: 15_000 }).toBe(10);
    await expect.poll(() => gm.evaluate(n => !!game.actors.getName(n).items.find(i => i.name === 'Paraplegic'), PC)).toBe(false);
    expect(await read(gm, 'system.derived.combatPool')).toBe(pool);
  });
});
