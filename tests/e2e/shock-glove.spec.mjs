/**
 * ⚡ Shock Glove charges (TODO 239, SR3 p.276) — LIVE-CHECKS.md §198.
 *
 * Player2 wins an exchange with the compendium's own glove: the card offers a charge, only its owner may spend it. Emptied, the
 * next hit delivers no shock and only the GM can deliver it anyway. The recharge follows the world clock.
 */
import { test, expect } from './fixtures.mjs';
import { fireAndForget, answerDialog, answerDialogIfPresent, selectTarget, arrangeActor, setCardField, clickCardButton, CHAT_LOG, clearChatAll, closeDialogs } from './foundry.mjs';
import { ATTACKER, DEFENDER, createFighters, removeFighters } from './melee-actors.mjs';

test.describe('shock glove charges', () => {
  let fighters = [], clockWas = 0;
  test.beforeEach(async ({ janitor }) => {
    await clearChatAll(janitor.page);
    fighters = await createFighters(janitor.page);
    clockWas = await janitor.page.evaluate(async n => {
      const a = game.actors.getName(n);
      const [g] = await a.createEmbeddedDocuments('Item', [(await game.packs.get('The2ndChumming3e.sr3e-sr3-melee').getDocument('sr3e-melee-0109')
        ?? (await game.packs.get('The2ndChumming3e.sr3e-sr3-melee').getDocuments()).find(i => i.name === 'Shock Glove')).toObject()]);
      await g.update({ 'system.ready': true });
      return game.time.worldTime;
    }, ATTACKER);
  });
  test.afterEach(async ({ player2, player3, janitor }) => {
    await closeDialogs(player2.page, player3.page, janitor.page);
    await janitor.page.evaluate(async c => { if (c !== game.time.worldTime) await game.time.advance(c - game.time.worldTime); }, clockWas);
    await closeDialogs(janitor.page);
    await removeFighters(janitor.page, fighters);
    await clearChatAll(janitor.page);
  });

  const line = page => page.evaluate(async n => {
    const { ShockCharges } = await import('/systems/The2ndChumming3e/scripts/data/shock-charges.mjs');
    return ShockCharges.state(game.actors.getName(n).items.find(i => i.name === 'Shock Glove'), game.time.worldTime).line;
  }, ATTACKER);

  /** One exchange the attacker all but cannot lose (8 dice at TN 2 against 4 at TN 6 — a higher TN lets a six explode and holds the card open). Returns the result card's id. */
  async function win(player2, player3, janitor) {
    const had = await player2.page.evaluate(() => game.messages.contents.map(m => m.id));
    await fireAndForget(player2.page, `const a = game.actors.getName(${JSON.stringify(ATTACKER)});
      await game.sr3e.SR3EItem.rollMeleeAttack(a, a.items.find(i => i.name === 'Shock Glove'));`);
    await selectTarget(player2.page, DEFENDER);
    await answerDialog(player2.page, /Called Shot/i, /confirm/i);
    const g = janitor.page.locator('.application.dialog, dialog[open]').filter({ has: janitor.page.locator('.window-title', { hasText: /^GM — / }) }).first();
    await g.waitFor({ timeout: 30_000 });
    await g.evaluate(el => { el.querySelector('#gmm-atk-tn').value = 2; el.querySelector('#gmm-def-tn').value = 6; });
    await g.getByRole('button', { name: /set target numbers/i }).click();
    const id = await player2.page.waitForFunction(h => game.messages.contents.find(m => !h.includes(m.id) && m.content.includes('data-twocorner="melee"'))?.id ?? null, had, { timeout: 30_000 }).then(h => h.jsonValue());
    const card = `${CHAT_LOG} .message[data-message-id="${id}"] [data-twocorner="melee"]`;
    await player2.page.locator(card).waitFor({ state: 'attached' });
    await player3.page.locator(card).waitFor({ state: 'attached' });
    await setCardField(player2.page, card, 'sr-melee-atk-pool', 4);
    await clickCardButton(player2.page, card, '.sr-corner-submit-btn[data-role="attacker"]');
    await setCardField(player3.page, card, 'sr-melee-def-pool', 0);
    await clickCardButton(player3.page, card, '.sr-corner-submit-btn[data-role="defender"]');
    return player2.page.waitForFunction(({ h, c }) => game.messages.contents.find(m => !h.includes(m.id) && m.id !== c
      && /discharge|out of charge|recharging/.test(m.content))?.id ?? null, { h: had, c: id }, { timeout: 20_000 }).then(h => h.jsonValue()).catch(async () => {
      throw new Error(`No result card with a charge line. The chat says:\n${(await player2.page.evaluate(h => game.messages.contents.filter(m => !h.includes(m.id))
        .map(m => m.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 500)), had)).join('\n')}`);
    });
  }
  const btn = (page, id, cls) => page.evaluate(({ i, c }) => {
    const b = document.querySelector(`#chat .message[data-message-id="${i}"] ${c}`);
    return b ? (b.disabled ? 'disabled' : 'enabled') : 'none';
  }, { i: id, c: cls });
  const text = (page, id) => page.evaluate(i => game.messages.get(i).content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), id);
  const press = (page, id, cls) => page.evaluate(({ i, c }) => document.querySelector(`#chat .message[data-message-id="${i}"] ${c}`).click(), { i: id, c: cls });

  test('a hit offers a charge; an empty glove shocks only on the GM\'s word; an hour refills it', async ({ player2, player3, janitor }) => {
    test.setTimeout(420_000);
    const p2 = player2.page, p3 = player3.page, gm = janitor.page;

    await arrangeActor(p3, DEFENDER, { equipMelee: 'Katana', requireSkills: ['Edged Weapons'] });
    const hit = await win(player2, player3, janitor);
    const t = await text(p2, hit);
    expect(t).toMatch(/8 of 8 discharges left/);
    expect(t).toMatch(/Resist the Shock \(7S/);
    expect(await btn(p2, hit, '.sr-shock-charge-btn')).toBe('enabled');
    expect(await btn(p3, hit, '.sr-shock-charge-btn'), 'not somebody else\'s glove').toBe('disabled');
    expect(await line(gm), 'nothing is spent until the click').toMatch(/^8 of 8/);
    await press(p2, hit, '.sr-shock-charge-btn');
    await expect.poll(() => line(gm), { timeout: 15_000 }).toMatch(/^7 of 8/);
    expect(await btn(p2, hit, '.sr-shock-charge-btn')).toBe('disabled');

    // Empty.
    await p2.evaluate(n => game.actors.getName(n).items.find(i => i.name === 'Shock Glove').update({ 'system.chargesLeft': 0 }), ATTACKER);
    await expect.poll(() => line(gm)).toMatch(/out of charge/);
    const dud = await win(player2, player3, janitor);
    const d = await text(p2, dud);
    expect(d).toMatch(/no shock; the GM decides/);
    expect(d).not.toMatch(/Resist the Shock/);
    expect(await btn(p2, dud, '.sr-shock-charge-btn')).toBe('none');
    expect(await btn(p2, dud, '.sr-shock-override-btn')).toBe('disabled');
    expect(await btn(gm, dud, '.sr-shock-override-btn')).toBe('enabled');
    await press(gm, dud, '.sr-shock-override-btn');
    await expect.poll(() => gm.evaluate(() => /shock delivered anyway/.test(game.messages.contents.at(-1).content)
      && /Resist the Shock/.test(game.messages.contents.at(-1).content)), { timeout: 15_000 }).toBe(true);

    // Recharge from the sheet: an hour on the world clock, no click at the end of it.
    await p2.evaluate(n => { game.actors.getName(n).items.find(i => i.name === 'Shock Glove').sheet.render({ force: true }); }, ATTACKER);
    await p2.locator('[data-action="shockRecharge"]').first().click({ timeout: 20_000 });
    await expect.poll(() => line(gm), { timeout: 15_000 }).toMatch(/recharging — 1 hour to go/);
    await gm.evaluate(() => { game.time.advance(3600); });
    await answerDialogIfPresent([gm], /Due by/, /leave them waiting/i);
    await expect.poll(() => line(p2), { timeout: 15_000 }).toMatch(/^8 of 8/);
    // Refill now: full whatever the clock says.
    await p2.evaluate(n => game.actors.getName(n).items.find(i => i.name === 'Shock Glove').update({ 'system.chargesLeft': 0 }), ATTACKER);
    await p2.locator('[data-action="shockRefill"]').first().click();
    await expect.poll(() => line(gm), { timeout: 15_000 }).toMatch(/^8 of 8/);
  });
});
