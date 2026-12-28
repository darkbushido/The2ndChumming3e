/**
 * What every fight touches (LIVE-CHECKS.md: Open combat steps, F4, F7, §40, §100): a melee exchange whose dice explode on both sides, 💥 after a
 * reload and pressed by two people at once, ⏳ Waiting on… on two screens, wounds in contested and Knockdown tests, the Condition Monitor,
 * ⚔ Equip as a Ready Weapon, and physical dice cancelled in melee. Player2 attacks, Player3 defends, the janitor is GM.
 */
import { test, expect } from './fixtures.mjs';
import { fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, clickCardButton, setCardField, CHAT_LOG, SYSTEM } from './foundry.mjs';

const HERO = '__TEST Hero', FOE = '__TEST Foe', VAN = '__TEST Van';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const press = loc => loc.evaluate(e => e.click());
const forceFaces = (page, faces) => page.evaluate(f => { window.__faces = [...f, ...Array(40).fill(2)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, faces);
const state = (page, n) => page.evaluate(n => { const a = game.actors.getName(n); return { cp: a.system.combatPoolSpent ?? 0, phys: a.system.wounds.physical.value, stun: a.system.wounds.stun.value, melee: a.system.equippedMelee }; }, n);

test.describe('everyday combat', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], combatId = null;
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page, player3.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = []; combatId = null;
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
    const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 6 }, charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 5 } };
    const edged = { name: 'Edged Weapons', type: 'skill', system: { rating: 5, linkedAttribute: 'strength' } };
    const blade = (name, ready) => ({ name, type: 'melee', system: { damage: '(STR+3)M', reach: 1, category: 'EDG', ready } });
    const make = async o => { const a = await createTestActor(gm, { system: { attributes }, ...o }); created.push(a.id); return a; };
    await make({ name: HERO, ownerUserName: 'Player2', x: 1400, y: 1700, items: [edged, blade('Test Sword', true), blade('Test Katana', false)] });
    await make({ name: FOE, ownerUserName: 'Player3', x: 1500, y: 1700, items: [edged, blade('Foe Sword', true)] });
    await gm.evaluate(async ([h, f]) => { for (const [n, w] of [[h, 'Test Sword'], [f, 'Foe Sword']]) { const a = game.actors.getName(n), i = a.items.getName(w); await i.update({ 'system.ready': true }); await a.update({ 'system.equippedMelee': i.id }); } await game.actors.getName(h).items.getName('Test Katana').update({ 'system.ready': false }); }, [HERO, FOE]);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [player2.page, player3.page, gm]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; }).catch(() => {});
    await gm.evaluate(async ({ s, c }) => { await game.settings.set(s, 'gmApprovesTN', 'always'); await game.combats.get(c)?.delete(); }, { s: SYSTEM, c: combatId });
    await closeDialogs(player2.page, player3.page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  /** Swing, answer the called shot (`stage` for TN +4), and return the selector of the two-corner card. */
  const swing = async (page, called = '') => {
    await fireAndForget(page, `await game.actors.getName('${HERO}').items.getName('Test Sword').rollMelee();`);
    await selectTarget(page, FOE);
    const cs = titled(page, /Called Shot/i); await cs.waitFor();
    if (called) await cs.locator('#sr-called-cs').selectOption(called);
    await press(cs.getByRole('button', { name: /confirm/i }));
    const card = page.locator(`${CHAT_LOG} .message:has([data-twocorner="melee"])`).last(); await card.waitFor();
    return `${CHAT_LOG} .message[data-message-id="${await card.getAttribute('data-message-id')}"] [data-twocorner="melee"]`;
  };
  const waiting = page => page.evaluate(() => { const p = document.querySelector('.sr3e-open-steps'); return { rows: [...(p?.querySelectorAll('.sr3e-step') ?? [])].map(e => e.textContent.replace(/\s+/g, ' ').trim()), x: p?.querySelectorAll('.sr3e-step-dismiss').length ?? 0, badge: document.querySelector('.sr3e-waiting-badge')?.textContent ?? '', gold: document.querySelectorAll('#chat .sr3e-waiting-on-me').length }; });

  test('melee dice explode on both sides: one result, after the last 💥; then each screen says who is waited on', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, atk = player2.page, def = player3.page;
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.wounds.stun.value': 6 }), FOE);   // Serious: +3, so 6s explode on both sides
    const card = await swing(atk, 'stage');
    for (const p of [atk, def]) await p.locator(card).waitFor();
    await clickCardButton(atk, card, '.sr-corner-submit-btn[data-role="attacker"]');
    await forceFaces(def, [6, 6, 2, 2, 2, 6]);
    await clickCardButton(def, card, '.sr-corner-submit-btn[data-role="defender"]');
    const boom = (page, n) => page.locator(`${CHAT_LOG} .message`, { hasText: n }).locator('.sr-explode-btn').last();
    await boom(atk, HERO).waitFor(); await boom(def, FOE).waitFor();
    const results = () => gm.evaluate(() => game.messages.contents.filter(m => /sr-soak-btn/.test(m.content)).length);
    expect(await results(), 'nothing is decided yet').toBe(0);
    await forceFaces(def, [1]); await press(boom(def, FOE)); await def.waitForTimeout(2000);
    expect(await results(), 'one side still has dice').toBe(0);
    await forceFaces(atk, [5, 5]); await press(boom(atk, HERO));
    await expect.poll(results, { timeout: 15_000 }).toBe(1); await gm.waitForTimeout(1500); expect(await results(), 'once').toBe(1);

    // ⏳ Waiting on… — Player3 owes the soak.
    await expect.poll(async () => (await waiting(def)).rows.length).toBeGreaterThan(0);
    const [w2, w3, wg] = [await waiting(atk), await waiting(def), await waiting(gm)];
    console.log('WAIT', JSON.stringify({ w2, w3, wg }));
    expect(w3.rows.join()).toMatch(/Foe · you/); expect(w3.x).toBe(0); expect(w3.badge).toBe('1'); expect(w3.gold).toBeGreaterThan(0);
    expect(w2.rows.join()).toMatch(/Foe · Player3/); expect(w2.gold).toBe(0); expect(w2.x).toBe(0);
    expect(wg.rows.join()).toMatch(/Foe · Player3/); expect(wg.gold, 'no highlight on the GM\'s screen').toBe(0); expect(wg.x).toBe(1);
    await press(def.locator(`${CHAT_LOG} .sr-soak-btn:not([disabled])`).last());
    const roll = def.locator(`${CHAT_LOG} .sr-soak-roll-btn:not([disabled])`).last(); await roll.waitFor();
    for (const p of [atk, def, gm]) await expect.poll(async () => (await waiting(p)).rows.join(), { message: 'Resist damage is gone, its roll is next' }).toMatch(/Roll the Damage Resistance/);
    expect((await waiting(gm)).rows).toHaveLength(1);
    await forceFaces(def, []); await press(roll);
    for (const p of [atk, def, gm]) await expect.poll(async () => (await waiting(p)).rows.join(), { timeout: 15_000 }).not.toMatch(/Damage Resistance/);

    // F5: what is done stays done.
    await def.reload(); await def.waitForFunction(() => globalThis.game?.ready === true, null, { timeout: 90_000 }); await def.waitForTimeout(1500);
    const after = await def.evaluate(() => ({ soak: [...document.querySelectorAll('#chat .sr-soak-btn, #chat .sr-soak-roll-btn')].map(b => b.disabled), boom: [...document.querySelectorAll('#chat .sr-explode-btn')].map(b => [b.disabled, b.textContent.trim()]), folded: document.querySelectorAll('#chat .sr3e-card-done').length }));
    console.log('F5', JSON.stringify(after));
    expect(after.soak.length).toBeGreaterThan(1); expect(after.soak.every(Boolean)).toBe(true);
    expect(after.boom.length).toBeGreaterThan(1); for (const [off, text] of after.boom) { expect(off).toBe(true); expect(text).toMatch(/Explosions rolled/); }
  });

  test('the owner and the GM press the same 💥 together: one wave', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await forceFaces(page, [6, 6, 2, 2]);
    await page.evaluate(n => game.actors.getName(n).rollPool(4, 8, '__TEST eight', { skipWoundMod: true }), HERO);
    for (const p of [gm, page]) { await p.locator(`${CHAT_LOG} .sr-explode-btn`).last().waitFor(); await forceFaces(p, [1, 1]); }
    const before = await gm.evaluate(() => game.messages.size);
    await Promise.all([gm, page].map(p => press(p.locator(`${CHAT_LOG} .sr-explode-btn`).last())));
    await gm.waitForTimeout(3000);
    expect(await gm.evaluate(() => game.messages.size) - before).toBe(1);
  });

  test('wounds in a contested roll and a Knockdown Test; equipping a sheathed blade; physical dice cancelled', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.wounds.physical.value': 3 }), HERO);
    await fireAndForget(page, `await game.sr3e.SR3EActor.openContestedDialog(game.actors.getName('${HERO}'));`);
    const con = titled(page, /Contested Roll/i); await con.waitFor();
    expect(await con.locator('#atk-tn').inputValue(), '4 + Moderate').toBe('6'); await closeDialogs(page);
    await page.evaluate(n => { const id = game.actors.getName(n).id; return ChatMessage.create({ content: `<div class="sr-roll-card"><button class="sr-knockdown-btn" data-payload='${JSON.stringify({ actorId: id, targetActorId: id, level: 'M', power: 6 })}'>K</button></div>` }); }, HERO);
    await press(page.locator(`${CHAT_LOG} .sr-knockdown-btn`).last());
    const kd = titled(page, /Knockdown Test/i); await kd.waitFor(); const said = (await kd.innerText()).replace(/\s+/g, ' '); console.log('KD', said.slice(0, 300), await kd.locator('#kd-tn').inputValue());
    expect(said).toMatch(/Includes __TEST Hero's wounds \+2/); await closeDialogs(page);
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.wounds.physical.value': 0 }), HERO);

    // ⚔ Equip a sheathed katana: in hand, one Simple Action.
    combatId = await gm.evaluate(async names => { const c = await Combat.create({ scene: canvas.scene.id, active: true });
      await c.createEmbeddedDocuments('Combatant', canvas.scene.tokens.filter(t => names.includes(t.name)).map((t, i) => ({ tokenId: t.id, actorId: t.actorId, sceneId: canvas.scene.id, initiative: t.name === names[0] ? 15 : 9 })));
      await c.startCombat(); await c._applySlot(c.flags.The2ndChumming3e.queue, 0); return c.id; }, [HERO, FOE]);
    await page.waitForFunction(id => game.combat?.id === id && game.combat.started, combatId);
    const equip = () => page.evaluate(async n => { const a = game.actors.getName(n), h = a.sheet.options.actions.equipMelee, i = a.items.getName('Test Katana'), t = document.createElement('a'); t.dataset.itemId = i.id; await (h.handler ?? h).call(a.sheet, new Event('click'), t); return i.id; }, HERO);
    const id = await equip();
    const log = () => gm.evaluate(c => game.sr3e.SR3EActionLedger.ledgerOf(game.combats.get(c).combatant).log.map(e => e.action), combatId);
    await expect.poll(log).toContain('readyWeapon'); expect((await state(page, HERO)).melee).toBe(id);
    expect(await page.evaluate(n => game.actors.getName(n).items.getName('Test Katana').system.ready, HERO)).toBe(true);
    // ✋ Put away again: no longer what they defend with.
    await page.evaluate(async ({ n, i }) => { const a = game.actors.getName(n), h = a.sheet.options.actions.toggleReady, t = document.createElement('a'); t.dataset.itemId = i; await (h.handler ?? h).call(a.sheet, new Event('click'), t); }, { n: HERO, i: id });
    await expect.poll(() => page.evaluate(n => { const a = game.actors.getName(n); return [a.items.getName('Test Katana').system.ready, a.system.equippedMelee === a.items.getName('Test Katana').id]; }, HERO)).toEqual([false, false]);
    await gm.evaluate(({ n }) => { const a = game.actors.getName(n); return a.update({ 'system.equippedMelee': a.items.getName('Test Katana').id }).then(() => a.items.getName('Test Katana').update({ 'system.ready': true })).then(() => true); }, { n: HERO });
    await gm.evaluate(async c => { await game.combats.get(c)?.delete(); }, combatId);

    // Physical dice: the GM resolves with Shift, cancels, and both sides have their Combat Pool dice back; then it rolls.
    await clearChatAll(gm); const card = await swing(page); await gm.locator(card).waitFor(); await player3.page.locator(card).waitFor();
    const field = async (p, cls, v) => { await setCardField(p, card, cls, v); };
    await field(gm, 'sr-melee-atk-pool', 3); await field(gm, 'sr-melee-def-pool', 2);
    const resolve = shift => gm.locator(`${card} .sr-corner-resolve-btn`).evaluate((b, s) => b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: s })), shift);
    await resolve(true); const phys = titled(gm, /Physical Dice/i); await phys.waitFor();
    const paid = [(await state(gm, HERO)).cp, (await state(gm, FOE)).cp]; console.log('PAID', paid); expect(paid[0] + paid[1], 'charged when the window opened').toBeGreaterThan(0);
    await press(phys.getByRole('button', { name: /cancel/i }));
    await expect.poll(async () => [(await state(gm, HERO)).cp, (await state(gm, FOE)).cp]).toEqual([0, 0]);
    await expect(gm.locator(`${card} .sr-corner-resolve-btn`)).toBeEnabled(); const n = await gm.evaluate(() => game.messages.size);
    await resolve(false); await expect.poll(() => gm.evaluate(() => game.messages.size)).toBeGreaterThan(n);
    expect([(await state(gm, HERO)).cp, (await state(gm, FOE)).cp]).toEqual(paid);

    // The same from the players' own buttons: Player3's Submit opens the window, and Player2's dice come back too.
    await gm.evaluate(async ns => { for (const n of ns) await game.actors.getName(n).update({ 'system.combatPoolSpent': 0 }); }, [HERO, FOE]);
    await clearChatAll(gm); const mine = await swing(page), def = player3.page; await def.locator(mine).waitFor(); await gm.locator(mine).waitFor();
    await setCardField(page, mine, 'sr-melee-atk-pool', 3); await clickCardButton(page, mine, '.sr-corner-submit-btn[data-role="attacker"]');
    await expect(def.locator(`${mine} .sr-acted-strip`)).toBeVisible(); await setCardField(def, mine, 'sr-melee-def-pool', 2);
    await def.locator(`${mine} .sr-corner-submit-btn[data-role="defender"]`).evaluate(b => b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: true })));
    const theirs = titled(def, /Physical Dice/i); await theirs.waitFor();
    await expect.poll(async () => [(await state(gm, HERO)).cp, (await state(gm, FOE)).cp]).toEqual([3, 2]);
    await press(theirs.getByRole('button', { name: /cancel/i }));
    await expect.poll(async () => [(await state(gm, HERO)).cp, (await state(gm, FOE)).cp]).toEqual([0, 0]);
    await gm.locator(`${mine} .sr-corner-resolve-btn`).evaluate(b => b.click());
    await expect.poll(async () => [(await state(gm, HERO)).cp, (await state(gm, FOE)).cp], { message: 'the GM rolls what the players submitted' }).toEqual([3, 2]);
  });

  test('the Condition Monitor: levels, marks, clicks, overflow and a vehicle\'s (SR3 pp.125-126)', async ({ janitor }) => {
    const gm = janitor.page;
    created.push((await createTestActor(gm, { name: VAN, type: 'vehicle', withToken: false, system: { vehicleType: 'car', attributes: { body: { base: 3, value: 3 } } } })).id);
    const open = async n => { await gm.evaluate(async n => { await game.actors.getName(n).sheet.render(true); }, n); await gm.waitForTimeout(600); };
    const look = n => gm.evaluate(n => { const e = game.actors.getName(n).sheet.element.querySelector('.sr-cm'); const t = x => x.textContent.replace(/\s+/g, ' ').trim();
      return { levels: [...e.querySelectorAll('.sr-cm-levels:not(.sr-cm-level-btns)')].map(t), rows: [...e.querySelectorAll('.sr-cm-row')].map(r => [t(r.querySelector('.wound-track-label')), ...[...r.querySelectorAll('.wound-box')].map(t)]), filled: [...e.querySelectorAll('.sr-cm-row')].map(r => r.querySelectorAll('.wound-box.filled').length), dead: e.innerText.includes('DEAD') || !!e.querySelector('.sr-cm-dead'), body: e.querySelector('.sr-cm-body') ? t(e.querySelector('.sr-cm-body')) : '' }; }, n);
    const click = (n, sel) => gm.evaluate(async ({ n, sel }) => { game.actors.getName(n).sheet.element.querySelector(sel).click(); await new Promise(r => setTimeout(r, 700)); }, { n, sel });
    await open(HERO); let v = await look(HERO); console.log('CM', JSON.stringify(v));
    expect(v.levels).toHaveLength(2); for (const l of v.levels) expect(l.replace(/\s/g, '')).toMatch(/LightModerateSeriousDeadly/);
    for (const r of v.rows) { expect(r[1]).toMatch(/\+1 TN ?.1 Init/); expect(r[3]).toMatch(/\+2 TN ?.2 Init/); expect(r[6]).toMatch(/\+3 TN ?.3 Init/); }
    expect(v.rows[0][10]).toMatch(/^Unc\.$/); expect(v.rows[1][10]).toMatch(/Unc\. ?Maybe ?Dead/); expect(v.body).toBe('/ Body 5');
    const box = i => `[data-action="woundBox"][data-track="physical"][data-box="${i}"]`;
    await click(HERO, box(4)); expect((await state(gm, HERO)).phys).toBe(4); expect((await look(HERO)).filled).toEqual([0, 4]);
    expect(await gm.evaluate(n => canvas.scene.tokens.getName(n).getBarAttribute('bar1').value, HERO), 'the token\'s bar').toBe(4);
    await click(HERO, box(4)); expect((await state(gm, HERO)).phys).toBe(3);
    for (const [o, dead] of [[5, false], [6, true]]) { await gm.evaluate(async ({ n, o }) => { const i = game.actors.getName(n).sheet.element.querySelector('[name="system.wounds.overflow.value"]'); i.value = o; i.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 800)); }, { n: HERO, o }); expect((await look(HERO)).dead, `overflow ${o} of Body 5`).toBe(dead); }
    await open(VAN); v = await look(VAN); console.log('VAN', JSON.stringify(v)); expect(v.levels.join('').replace(/\s/g, '')).toMatch(/LightModerateSeriousDestroyed/);
    const dmg = () => gm.evaluate(n => game.actors.getName(n).system.damage.value, VAN), L = a => `.sr-cm [data-action="applyDamage"][data-amount="${a}"]`;
    await click(VAN, L(1)); expect(await dmg()).toBe(1); await click(VAN, L(3)); expect(await dmg()).toBe(4); await click(VAN, '.sr-cm [data-action="healDamage"]'); expect(await dmg()).toBe(3);
    await click(VAN, L(10)); expect(await dmg()).toBe(10); expect(await gm.evaluate(n => game.actors.getName(n).sheet.element.innerText, VAN)).toMatch(/DESTROYED/);
    await gm.evaluate(ns => ns.forEach(n => game.actors.getName(n).sheet.close()), [HERO, VAN]);
  });
});
