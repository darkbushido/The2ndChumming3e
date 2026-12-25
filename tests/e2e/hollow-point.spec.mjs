/** Hollow point rounds, loaded from a clip and fired at an unarmoured and an armoured target · Cannon Companion p.38. Player2 shoots, the GM resists (two browsers). */
import { test, expect } from './fixtures.mjs';
import { fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, CHAT_LOG, SYSTEM } from './foundry.mjs';

const GUN = '__TEST Shooter', BARE = '__TEST Bare', CLAD = '__TEST Clad';
const flat = s => s.replace(/\s+/g, ' ').trim();
const lastDialog = page => page.locator('.application.dialog, dialog[open]').last();
const ok = d => d.locator('button[data-action="confirm"], button[data-action="roll"], button.default, button[autofocus]').last().evaluate(e => e.click());

test.describe('hollow point rounds', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
    const attributes = { body: { base: 4 }, quickness: { base: 5 }, strength: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 4 } };
    const clip = { name: '10-Rnd Clip (Hollow Point)', type: 'ammunition', system: { ammoType: 'hollowPoint', loadMechanism: 'c', countedIn: 'reloads', reloads: 2, roundsPerReload: 10 } };
    for (const o of [
      { name: GUN, ownerUserName: 'Player2', x: 1400, y: 1700, system: { attributes }, items: [clip,
        { name: 'Pistols', type: 'skill', system: { rating: 6, linkedAttribute: 'quickness', category: 'Combat skills' } },
        { name: 'Test Pistol', type: 'firearm', system: { category: 'HPist', damage: '9M', mode: 'SA', ammunition: '10(c)', ready: true } }] },
      { name: BARE, x: 1500, y: 1700, system: { attributes, combatPoolSpent: 20 } },
      { name: CLAD, x: 1500, y: 1800, system: { attributes, combatPoolSpent: 20 }, items: [{ name: 'Test Jacket', type: 'armor', system: { ballistic: 5, impact: 3 } }] }]) created.push((await createTestActor(gm, o)).id);
    await gm.evaluate(n => game.actors.getName(n).items.getName('Test Pistol').update({ 'system.ready': true, 'system.loadedRounds': 0 }), GUN);
    await gm.evaluate(({ n, k }) => game.actors.getName(n).items.getName('Test Jacket').setFlag(k, 'worn', true), { n: CLAD, k: SYSTEM });
    await player2.page.evaluate(() => { window.__random = Math.random; Math.random = function () { return (new Error().stack ?? '').includes('_rollWave') ? 0.9 : window.__random.call(Math); }; });   // every die a 6; the second target is +2
  });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await player2.page.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; }).catch(() => {});
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'always'), SYSTEM);
    await closeDialogs(player2.page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  test('+3 on the unarmoured, Ballistic + Impact on the armoured', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await fireAndForget(page, `await game.actors.getName('${GUN}').items.getName('Test Pistol').reload();`);
    const reload = lastDialog(page); await reload.waitFor(); expect(flat(await reload.innerText())).toMatch(/Hollow Point/);
    await reload.locator('button').filter({ hasText: /reload/i }).last().evaluate(e => e.click());
    await page.waitForFunction(n => { const s = game.actors.getName(n).items.getName('Test Pistol').system; return s.loadedRounds === 10 && s.loadedAmmoType === 'hollowPoint'; }, GUN);

    const shoot = async target => {
      await clearChatAll(gm); await closeDialogs(page, gm);
      await gm.evaluate(n => game.actors.getName(n).update({ 'system.roundsFiredThisPhase': 0, 'system.combatPoolSpent': 0 }), GUN);   // a fresh Combat Phase
      await page.waitForFunction(n => !game.actors.getName(n).system.roundsFiredThisPhase, GUN);
      await fireAndForget(page, `await game.actors.getName('${GUN}').items.getName('Test Pistol').rollWeapon();`); await selectTarget(page, target);
      const shot = page.locator(`${CHAT_LOG} .message`, { hasText: /Test Pistol/ });
      await expect.poll(async () => { if (await shot.count()) return true; const d = lastDialog(page); if (await d.count()) await ok(d).catch(() => {}); return false; }, { timeout: 40_000 }).toBe(true);
      const attack = flat(await shot.last().innerText()), p3 = janitor.page; console.log('ATTACK', attack.slice(0, 300));
      const soak = p3.locator(`${CHAT_LOG} .message`, { hasText: /Incoming:/ });
      await expect.poll(async () => { if (await soak.count()) return true;
        await p3.locator(`${CHAT_LOG} .sr-dodge-declare-btn:not([disabled]), ${CHAT_LOG} .sr-soak-btn:not([disabled])`).last().evaluate(e => e.click(), null, { timeout: 1500 }).catch(() => {}); const d = lastDialog(p3); if (await d.count()) await ok(d).catch(() => {}); return false; }, { timeout: 40_000, intervals: [700] }).toBe(true);
      const card = soak.last();
      const out = { attack, text: flat(await card.innerText()), tn: Number(await card.locator('.sr-soak-tn').inputValue()),
        carried: await card.locator('.sr-soak-roll-btn').evaluate(e => JSON.parse(e.dataset.payload).stagedPower) };
      console.log('SHOT', target, out.attack.slice(0, 120), '|', out.text.slice(0, 260), out.tn, out.carried); return out;
    };
    const bare = await shoot(BARE);
    expect(bare.attack, '9M and the round\'s +1').toMatch(/10M/);
    expect(bare.text).toMatch(/Hollow point, unarmoured target — \+3 Power in all \(10 → 12/); expect(bare).toMatchObject({ tn: 12, carried: 12 });
    const clad = await shoot(CLAD);
    expect(clad.text).toMatch(/Ballistic 5 \+ Impact 3 = 8/); expect(clad).toMatchObject({ tn: 2, carried: 10 });
  });

  test("the compendium's clip dragged onto a sheet and loaded; an owned Regular one is corrected, its own notes kept", async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    const pack = await gm.evaluate(async () => { const d = (await game.packs.get('The2ndChumming3e.sr3e-cc-ammunition').getDocuments()).filter(i => /hollow/i.test(i.name));
      return { n: d.length, wrong: d.filter(i => i.system.ammoType !== 'hollowPoint' || !/hollowPoint\.svg$/.test(i.img)).map(i => i.name), missing: (await Promise.all([...new Set(d.map(i => i.img))].map(async u => ((await fetch('/' + u)).ok ? null : u)))).filter(Boolean) }; });
    console.log('PACK', JSON.stringify(pack)); expect(pack).toEqual({ n: 25, wrong: [], missing: [] });

    // Only the pack's clip on the sheet: dragged on by its player.
    await gm.evaluate(n => { const a = game.actors.getName(n); return a.deleteEmbeddedDocuments('Item', a.items.filter(i => i.type === 'ammunition').map(i => i.id)); }, GUN);
    await page.waitForFunction(n => !game.actors.getName(n).items.some(i => i.type === 'ammunition'), GUN);
    await page.evaluate(async n => { const p = game.packs.get('The2ndChumming3e.sr3e-cc-ammunition'), e = p.index.find(x => x.name === '10-Rnd Clip (Hollow Point)'), a = game.actors.getName(n);
      await a.sheet.render({ force: true }); const dt = new DataTransfer(); dt.setData('text/plain', JSON.stringify({ type: 'Item', uuid: `Compendium.${p.collection}.Item.${e._id}` }));
      a.sheet.element.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); }, GUN);
    await expect.poll(() => page.evaluate(n => game.actors.getName(n).items.filter(i => i.type === 'ammunition').map(i => [i.name, i.system.ammoType]), GUN), { timeout: 15_000 }).toEqual([['10-Rnd Clip (Hollow Point)', 'hollowPoint']]);
    await fireAndForget(page, `await game.actors.getName('${GUN}').items.getName('Test Pistol').reload();`);
    const reload = page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('#reload-select') }).last(); await reload.waitFor();
    console.log('RELOAD', flat(await reload.innerText()).slice(0, 200));
    await reload.locator('button').filter({ hasText: /reload/i }).last().evaluate(e => e.click());
    await page.waitForFunction(n => { const s = game.actors.getName(n).items.getName('Test Pistol').system; return s.loadedRounds === 10 && s.loadedAmmoType === 'hollowPoint'; }, GUN);

    // One owned from before the type existed.
    await gm.evaluate(n => game.actors.getName(n).createEmbeddedDocuments('Item', [{ name: '12-Rnd Clip (Hollow Point)', type: 'ammunition', system: { ammoType: 'regular', loadMechanism: 'c', reloads: 1, roundsPerReload: 12, notes: '<p>From the Stuffer Shack job.</p>' } }]), GUN);
    await gm.evaluate(() => game.sr3e.SR3EMigrations.force());
    await expect.poll(() => page.evaluate(n => { const s = game.actors.getName(n).items.getName('12-Rnd Clip (Hollow Point)').system; return [s.ammoType, s.notes]; }, GUN), { timeout: 15_000 }).toEqual(['hollowPoint', '<p>From the Stuffer Shack job.</p>']);
  });
});
