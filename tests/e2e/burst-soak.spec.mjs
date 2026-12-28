/** A three-round burst dodged and soaked by a target who is sustaining a spell · SR3 pp.113, 115, 178 (LIVE-CHECKS.md §12). Player2 shoots, the GM resists (two browsers). */
import { test, expect } from './fixtures.mjs';
import { fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, CHAT_LOG, SYSTEM } from './foundry.mjs';

const GUN = '__TEST Shooter', MAGE = '__TEST Mage';
const flat = s => s.replace(/\s+/g, ' ').trim();
const lastDialog = page => page.locator('.application.dialog, dialog[open]').last();
const ok = d => d.locator('button[data-action="confirm"], button[data-action="roll"], button.default, button[autofocus]').last().evaluate(e => e.click());

test.describe('a burst against a sustaining mage', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
    const attributes = { body: { base: 4 }, quickness: { base: 5 }, strength: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 4 }, magic: { base: 6 } };
    for (const o of [
      { name: GUN, ownerUserName: 'Player2', x: 1400, y: 1700, system: { attributes }, items: [
        { name: 'Submachine Guns', type: 'skill', system: { rating: 6, linkedAttribute: 'quickness', category: 'Combat skills' } },
        { name: 'Test SMG', type: 'firearm', system: { category: 'SMG', damage: '6M', mode: 'BF', ammunition: '30(c)' } }] },
      { name: MAGE, x: 1500, y: 1700, system: { attributes, magicType: 'Full Magician' }, items: [{ name: 'Test Jacket', type: 'armor', system: { ballistic: 5, impact: 3 } }] }]) created.push((await createTestActor(gm, o)).id);
    await gm.evaluate(n => game.actors.getName(n).items.getName('Test SMG').update({ 'system.ready': true, 'system.loadedRounds': 30, 'system.loadedAmmoType': 'regular' }), GUN);
    await gm.evaluate(({ n, k }) => game.actors.getName(n).items.getName('Test Jacket').setFlag(k, 'worn', true), { n: MAGE, k: SYSTEM });
    await player2.page.evaluate(() => { window.__random = Math.random; Math.random = function () { return (new Error().stack ?? '').includes('_rollWave') ? 0.9 : window.__random.call(Math); }; });   // every die a 6
  });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await player2.page.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; }).catch(() => {});
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'always'), SYSTEM);
    await closeDialogs(player2.page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  test('9S after the burst; the dodge is 2 harder while sustaining, the soak is not (SR3 p.178)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    const burst = async () => {
      await clearChatAll(gm); await closeDialogs(page, gm);
      await gm.evaluate(n => game.actors.getName(n).update({ 'system.roundsFiredThisPhase': 0, 'system.combatPoolSpent': 0 }), GUN);
      await page.waitForFunction(n => !game.actors.getName(n).system.roundsFiredThisPhase, GUN);
      await fireAndForget(page, `await game.actors.getName('${GUN}').items.getName('Test SMG').rollWeapon();`); await selectTarget(page, MAGE);
      const shot = page.locator(`${CHAT_LOG} .message`, { hasText: /Test SMG/ });
      await expect.poll(async () => { if (await shot.count()) return true; const d = lastDialog(page); if (await d.count()) await ok(d).catch(() => {}); return false; }, { timeout: 40_000 }).toBe(true);
      const attack = flat(await shot.last().innerText()); console.log('ATTACK', attack.slice(0, 260));
      const answer = gm.locator('.application.dialog, dialog[open]').filter({ has: gm.locator('.window-title', { hasText: /Declare Response/ }) }).last();
      await expect.poll(async () => { if (await answer.count()) return true;   // TN 7 with the recoil: each 6 is rolled on
        const more = page.locator(`${CHAT_LOG} .sr-explode-btn:not([disabled])`).last(); if (await more.count()) await more.evaluate(e => e.click()).catch(() => {}); return false; }, { timeout: 30_000 }).toBe(true);
      const dodge = flat(await answer.innerText()).match(/Dodge target number: (\d+)(.{0,120})/);
      await answer.getByRole('button', { name: /^confirm$/i }).evaluate(e => e.click());   // "No dodge" is the default
      const card = gm.locator(`${CHAT_LOG} .message`, { hasText: /Incoming:/ }).last(), go = gm.locator(`${CHAT_LOG} .sr-soak-btn:not([disabled])`).last();
      await expect.poll(async () => { if (await card.count()) return true; if (await go.count()) await go.evaluate(e => e.click()).catch(() => {}); return false; }, { timeout: 30_000 }).toBe(true);
      const out = { attack, dodge: Number(dodge?.[1]), parts: dodge?.[2] ?? '', text: flat(await card.innerText()), tn: Number(await card.locator('.sr-soak-tn').inputValue()) };
      await card.locator('.sr-soak-roll-btn').evaluate(e => e.click());
      const rolled = gm.locator(`${CHAT_LOG} .message`, { hasText: /dice vs TN/ }).last();
      await expect.poll(async () => flat(await rolled.innerText()), { timeout: 20_000 }).toMatch(/__TEST Mage.*(Resist|Soak)/i);
      out.roll = flat(await rolled.innerText()); console.log('BURST', JSON.stringify({ ...out, attack: '', text: out.text.slice(0, 260), roll: out.roll.slice(0, 260) })); return out;
    };
    const plain = await burst();
    expect(plain.text).toMatch(/Incoming: 9D Physical/);   // 9S, staged up by the hits
    expect(plain.tn, '9 less Ballistic 5').toBe(4); expect(plain.roll).toMatch(/dice vs TN 4/);
    await gm.evaluate(n => game.actors.getName(n).sustainSpell({ name: 'Armor', force: 4 }), MAGE);
    const held = await burst();
    expect(held.dodge - plain.dodge, 'the dodge').toBe(2); expect(held.parts).toMatch(/sustain/i);
    expect(held.tn, 'the soak').toBe(plain.tn); expect(held.roll, 'as rolled').toMatch(/dice vs TN 4/);
  });
});
