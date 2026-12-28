/**
 * Grenade timing, going prone, and a rigger dodging gunfire, played at the table — LIVE-CHECKS.md §138 (TODO 373).
 * SR3 pp.106, 118-119, 149, 282. The throw is aimed with the player's own mouse; the launcher and the shot at the car
 * go in at the roll (`rollPool`), where the rules under test begin.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, clickNewestChatButton, setNewestChatField, closeDialogs } from './foundry.mjs';

const THROWER = '__TEST Thrower', MARK = '__TEST Blast Mark', CAR = '__TEST Car', GOON = '__TEST Goon';
const DIALOG = '.application.dialog, dialog[open]';
const titled = (page, re) => page.locator(DIALOG).filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const attributes = { body: { base: 4 }, quickness: { base: 5 }, strength: { base: 5 }, charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 5 } };
const explode = page => page.evaluate(() => [...document.querySelectorAll('#chat .sr-explode-btn')].filter(b => !b.disabled).pop()?.click());

test.describe('grenades, prone and a dodging rigger (TODO 373)', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], combatId = null, regions = [], optional = null;
  const make = async (gm, spec) => { const a = await createTestActor(gm, { system: { attributes }, ...spec }); created.push(a.id); return a; };
  const fight = async (gm, rows) => { combatId = await gm.evaluate(async rows => {
    const scene = game.scenes.active, c = await Combat.create({ scene: scene.id, active: true });
    await c.createEmbeddedDocuments('Combatant', rows.map(([id, tokenId, initiative]) => ({ actorId: id, tokenId, sceneId: scene.id, initiative })));
    await c.startCombat();
    return c.id;
  }, rows); };
  const count = (page, sel) => page.locator(`${CHAT_LOG} ${sel}`).count();

  test.beforeEach(async ({ janitor }) => {
    await clearChatAll(janitor.page);
    await sweepTestActors(janitor.page);
    created = []; combatId = null; optional = null;
    regions = await janitor.page.evaluate(() => game.scenes.active.regions.map(r => r.id));
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    await closeDialogs(player2.page, player3.page, gm);
    if (optional !== null) await gm.evaluate(({ s, v }) => game.settings.set(s, 'optionalGrenadeDamage', v), { s: SYSTEM, v: optional });
    if (combatId) await gm.evaluate(id => game.combats.get(id)?.delete(), combatId).catch(() => {});
    await gm.evaluate(async old => { const s = game.scenes.active;
      await s.deleteEmbeddedDocuments('Region', s.regions.filter(r => !old.includes(r.id)).map(r => r.id)); }, regions);
    await deleteActors(gm, created);
    await sweepTestActors(gm);
    await clearChatAll(gm);
  });

  test('a thrown grenade waits for the GM; set to go off on impact, it does not (SR3 pp.118, 282)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page;
    const t = await make(gm, { name: THROWER, ownerUserName: 'Player2', x: 1500, y: 2300, items: [
      { name: 'Throwing Weapons', type: 'skill', system: { rating: 20, linkedAttribute: 'strength' } },      // 20 dice: scatter is not under test
      { name: 'Test Grenade', type: 'thrown', system: { damage: '10S', isAoE: true, quantity: 5, blast: '-1/m', ready: true } }] });
    const m = await make(gm, { name: MARK, ownerUserName: 'Player3', x: 1900, y: 2300 });
    await gm.evaluate(async id => { const a = game.actors.get(id); await a.items.getName('Test Grenade').update({ 'system.ready': true }); }, t.id);
    await fight(gm, [[t.id, t.tokenId, 15], [m.id, m.tokenId, 9]]);

    const toss = async impact => {
      await clearChatAll(gm);
      await page.evaluate(async id => {
        for (const w of foundry.applications.instances.values()) if (w.constructor.name === 'UserConfig') await w.close();
        const c = canvas.tokens.get(id).center;
        await canvas.animatePan({ x: c.x, y: c.y, scale: 0.6, duration: 0 });
      }, m.tokenId);
      await fireAndForget(page, `await game.actors.getName(${JSON.stringify(THROWER)}).items.getName('Test Grenade').rollWeapon();`);
      await page.waitForTimeout(1500);
      const at = await page.evaluate(id => { const c = canvas.tokens.get(id).center; return canvas.clientCoordinatesFromCanvas({ x: c.x, y: c.y }); }, m.tokenId);
      const d = titled(page, /AoE Weapon Roll Options/i);
      for (let i = 0; i < 4 && !(await d.isVisible()); i++) {      // the movement question may lie over the map: skip it, then click
        await page.evaluate(() => { for (const w of document.querySelectorAll('.application.dialog')) if (/Movement this Combat Turn/.test(w.querySelector('.window-title')?.textContent ?? '')) w.querySelector('button[data-action="skip"]')?.click(); });
        await page.waitForTimeout(1000);
        await page.mouse.move(at.x + 5, at.y + 5, { steps: 4 });
        await page.mouse.move(at.x, at.y, { steps: 4 });
        await page.mouse.down(); await page.mouse.up();
        await page.waitForTimeout(1500);
      }
      await d.waitFor({ state: 'visible', timeout: 20_000 });
      expect(await d.locator('#sr-aim').count(), 'a grenade may be aimed (SR3 p.107)').toBe(1);
      await d.locator('#sr-tn').fill('4');
      if (impact) await d.locator('#sr-impact').check();
      await d.getByRole('button', { name: /roll to throw/i }).click();
      const pool = titled(page, /Combat Pool/i), done = page.locator(`${CHAT_LOG} .sr-detonate-btn, ${CHAT_LOG} .sr-soak-btn`);
      for (let i = 0; i < 80 && !(await done.count()); i++) {
        if (await pool.isVisible()) await pool.locator('footer button, .form-footer button').first().click({ timeout: 3000 }).catch(() => {});
        await page.waitForTimeout(250);
      }
      return (await page.locator(CHAT_LOG).innerText()).replace(/\s+/g, ' ');
    };

    expect(await toss(false)).toMatch(/Detonates (on the thrower.s next Combat Phase|at the end of)/);
    expect(await count(gm, '.sr-soak-btn'), 'nobody resists yet').toBe(0);
    await expect(page.locator(`${CHAT_LOG} .sr-detonate-btn`).last(), 'the GM decides when').toBeDisabled();
    await clickNewestChatButton(gm, '.sr-detonate-btn');
    await player3.page.locator(`${CHAT_LOG} .sr-soak-btn`, { hasText: MARK }).last().waitFor({ timeout: 20_000 });
    await expect(gm.locator(CHAT_LOG)).toContainText('The grenade goes off');
    await expect(player3.page.locator(`${CHAT_LOG} .sr-soak-btn`, { hasText: MARK }).last()).toBeEnabled();

    await toss(true);
    expect(await count(gm, '.sr-detonate-btn'), 'nothing to wait for').toBe(0);
    expect(await count(gm, '.sr-soak-btn')).toBeGreaterThan(0);

    // A blast is resisted on Impact (SR3 p.119): the real throw's own card, in a 5/3 jacket. At the target's own spot the Power is 10.
    await gm.evaluate(async ({ id, s }) => { const [j] = await game.actors.get(id).createEmbeddedDocuments('Item', [{ name: 'Test Jacket', type: 'armor', system: { ballistic: 5, impact: 3 } }]); await j.setFlag(s, 'worn', true); }, { id: m.id, s: SYSTEM });
    const box = player3.page.locator(`${CHAT_LOG} .message`, { has: player3.page.locator('.sr-soak-btn') }).last();
    const said = (await box.innerText()).replace(/\s+/g, ' ');
    await box.locator('.sr-soak-btn', { hasText: MARK }).last().evaluate(e => e.click());
    const tn = player3.page.locator(`${CHAT_LOG} .sr-soak-tn`).last(); await tn.waitFor({ state: 'attached' });
    const card = player3.page.locator(`${CHAT_LOG} .message`, { has: player3.page.locator('.sr-soak-tn') }).last();
    console.log('THROWN', said.slice(0, 500), '##', (await card.innerText()).replace(/\s+/g, ' ').slice(0, 500), 'TN', await tn.inputValue());
    expect(await card.locator('select option:checked').allInnerTexts().then(x => x.join(' '))).toMatch(/Impact/);
    // The (f) grenade: the better of Ballistic 5 and twice Impact 6, whichever row is chosen (SR3 p.116).
    await gm.evaluate(id => game.actors.get(id).items.getName('Test Grenade').update({ 'system.damage': '10S(f)' }), t.id); await toss(true);
    const boxF = player3.page.locator(`${CHAT_LOG} .message`, { has: player3.page.locator('.sr-soak-btn') }).last(); await boxF.locator('.sr-soak-btn', { hasText: MARK }).last().evaluate(e => e.click());
    const tnF = player3.page.locator(`${CHAT_LOG} .sr-soak-tn`).last(); await tnF.waitFor({ state: 'attached' }); const rows = player3.page.locator(`${CHAT_LOG} .sr-soak-armor-type`).last(), seen = [];
    for (const row of ['impact', 'ballistic']) { await rows.selectOption(row); seen.push(Number(await tnF.inputValue())); }
    const power = Number(/Incoming: (\d+)/.exec(await player3.page.locator(`${CHAT_LOG} .message`, { has: player3.page.locator('.sr-soak-tn') }).last().innerText())?.[1]); expect(seen).toEqual([power - 6, power - 6]);
  });

  test('a mini-grenade under five metres does not arm, unless its safety is off; the optional rule rolls half the Power (SR3 pp.118-119)', async ({ janitor }) => {
    const gm = janitor.page;
    const t = await make(gm, { name: THROWER, x: 1500, y: 2300 });
    await make(gm, { name: MARK, type: 'npc', x: 1900, y: 2300 });
    const launch = async (metres, extra = {}) => {
      await clearChatAll(gm);
      await fireAndForget(gm, `const o = canvas.tokens.get(${JSON.stringify(t.tokenId)}).center, px = canvas.dimensions.size / canvas.dimensions.distance;
        await game.actors.get(${JSON.stringify(t.id)}).rollPool(30, 4, '__TEST mini', { skipWoundMod: true, skipSustainMod: true, isWeaponRoll: true, isAoE: true,
          aoeLauncher: true, aoeCenter: { x: o.x + ${metres} * px, y: o.y }, aoeRadius: 10, aoeThrowerCenter: { x: o.x, y: o.y }, rawDamage: '10S',
          damageBase: { power: 10, level: 'S', isStun: false }, ...${JSON.stringify(extra)} });`);
      await gm.locator(`${CHAT_LOG} .chat-message`).filter({ hasText: '__TEST mini' }).filter({ has: gm.locator('.sr-staging-result') }).last().waitFor({ timeout: 25_000 });
      return (await gm.locator(CHAT_LOG).innerText()).replace(/\s+/g, ' ');
    };
    expect(await launch(3)).toMatch(/It did not arm: it landed 3 m from the launcher, under 5 m/);
    await expect(gm.locator(`${CHAT_LOG} .sr-detonate-btn`).last()).toContainText('detonate anyway');
    await clickNewestChatButton(gm, '.sr-detonate-btn');
    await expect(gm.locator(CHAT_LOG), 'the GM may overrule it').toContainText('The grenade goes off', { timeout: 20_000 });
    expect(await launch(3, { aoeSafetyOff: true })).not.toMatch(/did not arm/);
    expect(await count(gm, '.sr-detonate-btn')).toBe(0);
    let said = await launch(6);
    expect(said).not.toMatch(/did not arm/);
    expect(said).not.toMatch(/Optional rule/);

    optional = await gm.evaluate(s => game.settings.get(s, 'optionalGrenadeDamage'), SYSTEM);
    await gm.evaluate(s => game.settings.set(s, 'optionalGrenadeDamage', true), SYSTEM);
    said = await launch(6);
    expect(said).toMatch(/Optional rule \(SR3 p\.119\): 5 dice against 4/);
  });

  test('prone: a Simple Action either way; a wounded one rolls Willpower to get up (SR3 p.106)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const a = await make(gm, { name: THROWER, ownerUserName: 'Player2', x: 1500, y: 2300, system: { attributes: { ...attributes, willpower: { base: 20 } } } });
    await fight(gm, [[a.id, a.tokenId, 15]]);
    const prone = () => gm.evaluate(id => game.actors.get(id).statuses.has('prone'), a.id);
    const simple = () => gm.evaluate(id => game.sr3e.SR3EActionLedger.ledgerOf(game.combats.get(id).combatants.contents[0]).log.filter(e => /prone|stand/i.test(JSON.stringify(e))).length, combatId);
    const press = () => page.evaluate(async n => { const s = game.actors.getName(n).sheet; await s.render({ force: true }); s.element.querySelector('[data-action="changePosition"]').click(); }, THROWER);
    await press();
    await expect.poll(prone, { timeout: 15_000 }).toBe(true);
    await expect.poll(simple, { timeout: 15_000 }).toBe(1);
    await press();
    await expect.poll(prone, { timeout: 15_000 }).toBe(false);
    await expect.poll(simple, { timeout: 15_000 }).toBe(2);
    await press();
    await expect.poll(prone, { timeout: 15_000 }).toBe(true);

    await gm.evaluate(id => game.actors.get(id).update({ 'system.wounds.stun.value': 1 }), a.id);
    await expect.poll(() => page.evaluate(n => game.actors.getName(n).system.wounds.stun.value, THROWER), { timeout: 10_000 }).toBe(1);
    await press();
    const up = page.locator(`${CHAT_LOG} .sr-stand-btn`);
    for (let i = 0; i < 40 && !(await up.count()); i++) { await explode(page); await page.waitForTimeout(400); }
    await expect(page.locator(CHAT_LOG)).toContainText(/success(es)? vs 3/);   // 2, and a Light wound
    expect(await prone(), 'offered, not applied').toBe(true);
    await clickNewestChatButton(page, '.sr-stand-btn');
    await expect.poll(prone, { timeout: 15_000 }).toBe(false);
  });

  test('a shot at a jumped-in rigger\'s car: they dodge at its Handling, soak with what is left, and the pool comes back (SR3 p.149)', async ({ janitor, player3 }) => {
    const gm = janitor.page, p3 = player3.page;
    const g = await make(gm, { name: GOON, type: 'npc', x: 1500, y: 2300 });
    const rig = await make(gm, { name: MARK, ownerUserName: 'Player3', x: 1300, y: 2300, items: [
      { name: 'Car', type: 'skill', system: { rating: 3, linkedAttribute: 'reaction' } }, { name: 'Vehicle Control Rig', type: 'cyberware', system: { rating: 2 } }] });
    const car = await make(gm, { name: CAR, type: 'vehicle', ownerUserName: 'Player3', x: 1900, y: 2300, system: { attributes: { body: { base: 3, value: 3 }, armor: { base: 0, value: 0 } } } });
    await gm.evaluate(async ({ car, rig }) => {
      const r = game.actors.get(rig);
      await r.update({ 'system.activeVCRItemId': r.items.find(i => i.type === 'cyberware').id });
      await game.actors.get(car).update({ 'system.vehicleType': 'car', 'system.driverActorId': rig, 'system.controlMode': 'vcr' });
    }, { car: car.id, rig: rig.id });
    await fight(gm, [[g.id, g.tokenId, 15], [rig.id, rig.tokenId, 9]]);
    const pool = () => gm.evaluate(id => game.actors.get(id).system.derived.availableControlPool, rig.id);
    const total = await pool();
    expect(total).toBeGreaterThan(3);
    await fireAndForget(gm, `await game.actors.get(${JSON.stringify(g.id)}).rollPool(20, 2, '__TEST shot', { skipWoundMod: true, isWeaponRoll: true,
      attackerActorId: ${JSON.stringify(g.id)}, targetActorId: ${JSON.stringify(car.id)}, rawDamage: '9M', damageBase: { power: 9, level: 'M', isStun: false } });`);
    const w = titled(p3, /dodge with __TEST Car/i);
    await w.waitFor({ state: 'visible', timeout: 25_000 });
    expect(await titled(gm, /dodge with __TEST Car/i).count(), 'the rigger is asked, not the GM').toBe(0);
    await expect(w).toContainText('Handling');
    expect(await w.locator('#rig-dice').getAttribute('max'), 'capped at the driving skill').toBe('3');
    await w.locator('#rig-dice').fill('1');
    await w.getByRole('button', { name: /^confirm$/i }).click();
    const ctl = p3.locator(`${CHAT_LOG} .sr-soak-ctl`).last();
    for (let i = 0; i < 60 && !(await ctl.count()); i++) {
      for (const p of [gm, p3]) await explode(p);
      if (await count(gm, '.sr-soak-btn')) await gm.evaluate(() => [...document.querySelectorAll('#chat .sr-soak-btn')].filter(b => !b.disabled).pop()?.click());
      await gm.waitForTimeout(400);
    }
    await expect.poll(pool, { timeout: 10_000 }).toBe(total - 1);
    expect(await ctl.getAttribute('max'), 'the rest, still up to the skill').toBe(String(Math.min(3, total - 1)));
    await setNewestChatField(p3, 'sr-soak-ctl', 2);
    await clickNewestChatButton(p3, '.sr-soak-roll-btn');
    await expect.poll(pool, { timeout: 20_000 }).toBe(total - 3);
    await gm.evaluate(id => game.combats.get(id).nextRound(), combatId);
    await expect.poll(pool, { timeout: 25_000 }).toBe(total);
  });
});
