/**
 * 🪃 The Sling Launcher — LIVE-CHECKS.md §186 (CC p.13, SR3 p.119): the payload and anchors window, a grenade thrown and spent, a plain object, the aerodynamic
 * range row, two anchors' +1 and third scatter die, and an exploding roll that keeps it. The blast point is clicked on the map.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ME = '__TEST Sling Drawer', FOE = '__TEST Sling Mark';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
// Dice outside the wave (the scatter) come up 4 to 6, so three of them always beat the one success and the card shows its sum.
const forceFaces = (page, faces, rest = 1) => page.evaluate(({ f, rest }) => { window.__faces = [...f, ...Array(60).fill(rest)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 
        : 0.6 + 0.4 * window.__random.call(Math); }; } }, { f: faces, rest });

test('the Sling Launcher: payload, range, anchors, scatter and an exploding roll (CC p.13, SR3 p.119)', async ({ janitor, player2 }) => {
  test.setTimeout(280_000); const gm = janitor.page, page = player2.page; for (const p of [gm, page]) p.setDefaultTimeout(20_000); const created = [];
  await closeDialogs(gm, page); await clearChatAll(gm); await sweepTestActors(gm); const old = await gm.evaluate(async s => { const was = game.settings.get(s, 'trackAmmo'); await game.settings.set(s, 'trackAmmo', true); return { was, regions: game.scenes.active.regions.map(r => r.id) }; }, SYSTEM);
  try {
    const items = await gm.evaluate(async () => { const out = []; for (const re of [/^Sling Launcher/, /^Sling Shot/]) for (const p of game.packs.filter(p => p.documentName === 'Item')) { const e = p.index.find(i => re.test(i.name) && i.type === 'projectile'); if (e) { out.push((await p.getDocument(e._id)).toObject()); break; } } return out.map(({ name, type, system }) => ({ name, type, system: { ...system, ready: true } })); }); expect(items).toHaveLength(2);
    const me = await createTestActor(gm, { name: ME, ownerUserName: 'Player2', x: 300, y: 1200, system: { attributes: { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 4 }, intelligence: { base: 4 }, willpower: { base: 4 } } }, items: [{ name: 'Projectile Weapons', type: 'skill', system: { rating: 6, linkedAttribute: 'strength' } }, ...items, { name: '__TEST Frag', type: 'thrown', system: { damage: '10S', blast: '-1/m', isAoE: true, quantity: 3 } }] }); created.push(me.id); created.push((await createTestActor(gm, { name: FOE, type: 'npc', x: 900, y: 1200 })).id);
    await page.waitForFunction(i => game.actors.get(i)?.items.size >= 4, me.id);
    await page.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.constructor.name === 'UserConfig') await a.close({ animate: false }); });   // core opens it over the map for a user with no character
    /** Fire it: set the payload window, click the map `metres` away, read the options window, roll. */
    const fire = async (setup, metres, faces, tn = null) => {
      await clearChatAll(gm); await fireAndForget(page, `await game.actors.get(${JSON.stringify(me.id)}).items.find(i => /^Sling Launcher/.test(i.name)).rollWeapon();`); let w = titled(page, /payload and anchors/); await w.waitFor(); await setup(w); const note = flat(await w.innerText()); await press(w.locator('button[data-action="ok"]')); await expect(w).toBeHidden();
      const pt = await page.evaluate(async ({ n, metres }) => { const c = canvas.scene.tokens.find(t => t.name === n).object.center, m = canvas.dimensions.size / canvas.dimensions.distance, to = { x: c.x + metres * m, y: c.y }; await canvas.animatePan({ x: to.x, y: to.y, duration: 0 }); await new Promise(r => setTimeout(r, 300)); return canvas.clientCoordinatesFromCanvas(to); }, { n: ME, metres }); await page.mouse.move(pt.x - 5, pt.y); await page.waitForTimeout(150); await page.mouse.move(pt.x, pt.y); await page.waitForTimeout(150); await page.mouse.down(); await page.mouse.up();
      w = titled(page, /AoE Weapon Roll Options/); await w.waitFor(); const opts = { types: await w.locator('#sr-grenade-type option').allInnerTexts(), note: await w.locator('#sr-range-note').innerText(), tn: +(await w.locator('#sr-tn').inputValue()), dmg: await w.locator('#sr-damage').inputValue(), text: flat(await w.innerText()) }; await w.locator('#sr-impact').check(); if (tn) await w.locator('#sr-tn').fill(String(tn)); await forceFaces(page, faces); await press(w.locator('button[data-action="roll"]')); const cp = titled(page, /— Combat Pool/); await cp.waitFor(); await cp.locator('input[type=number]').first().fill('0'); await press(cp.locator('.form-footer button, footer button').first());
      const done = page.locator(`${CHAT_LOG} .message`, { hasText: /Scattered|Direct hit|did not/ }).last(); const boom = page.locator(`${CHAT_LOG} button`, { hasText: '💥' }); if (tn >= 7) { await boom.last().waitFor({ state: 'attached' }); await press(boom.last()); } await done.waitFor({ state: 'attached' }); return { note, opts, card: flat(await done.evaluate(e => e.textContent)) };
    };
    const plain = async () => {}; const qty = () => gm.evaluate(i => game.actors.get(i).items.getName('__TEST Frag').system.quantity, me.id);

    // The grenade: its code fills and locks, one is spent, the blast is shown.
    let r = await fire(async w => { const code = w.locator('#sr-sling-damage'); await w.locator('#sr-sling-payload').selectOption({ index: 1 }); expect(await code.inputValue()).toBe('10S'); expect(await code.evaluate(e => e.readOnly)).toBe(true); }, 6, [5, 1, 1, 1, 1, 1]); console.log('GRENADE', JSON.stringify(r.opts), r.card); expect(r.card).toMatch(/10S/); expect(r.card).toMatch(/Projectile Weapons/); expect(r.opts.dmg).toBe('10S'); await expect.poll(qty).toBe(2); expect(r.card).toMatch(/\[\d\+\d\]=|Direct hit \(scatter/); expect(r.opts.types).toHaveLength(1); expect(r.opts.types[0]).toMatch(/Aerodynamic/i);
    // Strength 4: 12, 20, 80, 120 metres, each with the grenade row's TN.
    const bands = await page.evaluate(() => { const S = game.sr3e.SR3E; return { mult: S.grenadeTypes.aerodynamic.rangeMult, tn: S.grenadeRangeTN }; }); expect(bands.mult.map(x => x * 4)).toEqual([12, 20, 80, 120]); expect(r.opts.note).toMatch(/Short \(6m\) → TN 4/);
    r = await fire(plain, 16, [5, 1]); console.log('OBJECT', JSON.stringify(r.opts), r.card); expect(r.opts.note).toMatch(/Medium \(16m\)/); expect(r.card).toMatch(/The object lands here/); expect(r.card).toMatch(/Scattered|Direct hit/); expect(await page.locator(`${CHAT_LOG} .sr-soak-btn, ${CHAT_LOG} .sr-blast-npc-btn`).count()).toBe(0); expect(await qty()).toBe(2);
    r = await fire(async w => { await w.locator('#sr-sling-damage').fill('6M'); }, 6, [5, 1]); expect(r.card).toMatch(/6M/); expect(r.opts.dmg).toBe('6M');
    // Two anchors, one weak: Strength 2 sets the range (6 m Short), +1 TN, three dice.
    r = await fire(async w => { await w.locator('#sr-sling-anchored').check(); const s = w.locator('.sr-sling-anchor-str'); await s.nth(0).fill('2'); await s.nth(1).fill('6'); await expect(w.locator('#sr-sling-note')).toContainText('(2)'); }, 6, [5, 1]); console.log('ANCHORS', r.note, JSON.stringify(r.opts), r.card); expect(r.note).toMatch(/lowest Strength of the three \(2\)/); expect(r.note).toMatch(/The drawer \(Strength 4\) is under the Strength Minimum 5/); expect(r.note).toMatch(/The anchor 1 \(Strength 2\)/); expect(r.note).not.toMatch(/anchor 2 \(/); expect(r.opts.note).toMatch(/Short \(6m\) → TN 5/); expect(r.card).toMatch(/\[\d\+\d\+\d\]=/); expect(r.card).toMatch(/two anchors: \+1 TN, \+1 scatter die/i);
    r = await fire(async w => { await w.locator('#sr-sling-anchored').check(); }, 6, [6, 1, 1, 1, 1, 1, 2], 7); console.log('BOOM', r.card); expect(r.card).toMatch(/\[\d\+\d\+\d\]=/);
  } finally {
    for (const p of [gm, page]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; }).catch(() => {});
    await closeDialogs(gm, page); await gm.evaluate(async ({ s, o }) => { await game.settings.set(s, 'trackAmmo', o.was); const sc = game.scenes.active; await sc.deleteEmbeddedDocuments('Region', sc.regions.filter(r => !o.regions.includes(r.id)).map(r => r.id)); }, { s: SYSTEM, o: old }); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  }
});
