/**
 * Take Aim over several phases, throwing knives by the handful, and Pain Resistance — LIVE-CHECKS.md §125, §129 (TODO 341, 342, 226).
 * SR3 pp.107, 170. Everything is pressed on the player's own sheet and windows.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const SHOOTER = '__TEST Aimer', MARK = '__TEST Aim Mark';
const DIALOG = '.application.dialog, dialog[open]';
const titled = (page, re) => page.locator(DIALOG).filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 6 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 5 }, magic: { base: 6 } };
const AIM = '.sr-aim-take', HAND = '.sr-ready-toggle';

test.describe('aim, knives and pain', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], combatId = null, ids = {};

  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await clearChatAll(gm); await sweepTestActors(gm);
    created = []; combatId = null;
    const s = await createTestActor(gm, { name: SHOOTER, ownerUserName: 'Player2', system: { attributes, magicType: 'Adept' }, x: 1500, y: 2300, items: [
      { name: 'Pistols', type: 'skill', system: { rating: 6, skillRating: 6, linkedAttribute: 'quickness' } },
      { name: 'Throwing Weapons', type: 'skill', system: { rating: 6, skillRating: 6, linkedAttribute: 'strength' } },
      { name: 'Test Pistol', type: 'firearm', system: { damage: '4M', category: 'HPist', mode: 'SA', ammunition: '15(c)', loadedAmmoType: 'regular', loadedRounds: 15 } },
      { name: 'Throwing Knife', type: 'thrown', system: { damage: '(STR)L', category: 'TKn', quantity: 10 } },
      { name: 'Pain Resistance', type: 'adeptpower', system: { hasLevels: true, level: 3, powerCost: 0.5 } }] });
    const m = await createTestActor(gm, { name: MARK, ownerUserName: 'Player3', system: { attributes }, x: 1600, y: 2300 });
    created = [s.id, m.id]; ids = { s, m };
    await player2.page.evaluate(n => { window.__warns = [];
      for (const k of ['warn', 'info']) { const w = ui.notifications[k].bind(ui.notifications); ui.notifications[k] = (msg, o) => { window.__warns.push(String(msg)); return w(msg, o); }; } }, SHOOTER);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    await closeDialogs(player2.page, player3.page, janitor.page);
    if (combatId) await janitor.page.evaluate(id => game.combats.get(id)?.delete(), combatId).catch(() => {});
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
    await clearChatAll(janitor.page);
  });

  const fight = async gm => { combatId = await gm.evaluate(async ({ s, m }) => {
    const scene = game.scenes.active, c = await Combat.create({ scene: scene.id, active: true });
    await game.actors.get(s.id).items.getName('Test Pistol').update({ 'system.ready': true });
    await c.createEmbeddedDocuments('Combatant', [{ actorId: s.id, tokenId: s.tokenId, sceneId: scene.id, initiative: 25 }, { actorId: m.id, tokenId: m.tokenId, sceneId: scene.id, initiative: 9 }]);
    await c.startCombat();
    return c.id;
  }, ids); };
  const actor = (page, key) => page.evaluate(({ n, key }) => foundry.utils.getProperty(game.actors.getName(n), key), { n: SHOOTER, key });
  const points = page => actor(page, 'system.aim.points');
  /** The active fighter's ledger, by action. */
  const log = gm => gm.evaluate(id => game.sr3e.SR3EActionLedger.ledgerOf(game.combats.get(id).combatant).log.map(e => e.action), combatId);
  const press = (page, item, sel, shiftKey = false) => page.evaluate(async ({ n, item, sel, shiftKey }) => {
    const a = game.actors.getName(n); a.sheet._activeTab = 'combat'; await a.sheet.render({ force: true });
    a.sheet.element.querySelector(`${sel}[data-item-id="${a.items.getName(item).id}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey }));
  }, { n: SHOOTER, item, sel, shiftKey });
  const warned = page => page.evaluate(() => window.__warns.splice(0).join('|'));
  /** On to the shooter's next Combat Phase. */
  const theirNext = gm => gm.evaluate(async ({ id, a }) => { const c = game.combats.get(id);
    for (let i = 0; i < 6; i++) { await c.nextTurn(); if (c.combatant?.actorId === a) return true; } return false; }, { id: combatId, a: ids.s.id });

  /** Fire: target, the GM's window at `tn`, up to the shooter's own window. */
  const toWindow = async (page, gm, tn) => {
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName('Test Pistol').rollWeapon();`);
    await selectTarget(page, MARK);
    const w = titled(gm, /^GM — /), o = titled(page, /^\s*Weapon Roll Options/i), fm = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first();
    for (let i = 0; i < 80 && !(await o.isVisible()); i++) {
      if (await fm.isVisible()) await fm.locator('footer button').first().click({ timeout: 3000 }).catch(() => {});
      else if (await w.isVisible()) { await w.locator('#sr-gm-tn').fill(String(tn), { timeout: 2000 }).catch(() => {}); await w.getByRole('button', { name: /set target number/i }).click({ timeout: 3000 }).catch(() => {}); }
      await page.waitForTimeout(250);
    }
    await o.waitFor({ state: 'visible', timeout: 5000 });
    return o;
  };

  test('aim twice, once more next phase, and fire: held, capped, lost to pool dice unless kept (SR3 p.107)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await fight(gm);
    for (const n of [1, 2]) { await press(page, 'Test Pistol', AIM); await expect.poll(() => points(page), { timeout: 15_000 }).toBe(n); }
    await expect.poll(async () => (await log(gm)).filter(a => a === 'takeAim').length, { timeout: 15_000 }).toBe(2);
    expect(await page.evaluate(n => game.actors.getName(n).sheet.element.querySelector('.sr-aim-take.is-aiming + .sr-ready-count')?.textContent, SHOOTER)).toBe('−2');
    expect(await theirNext(gm)).toBe(true);
    expect(await points(page), 'held over the phase').toBe(2);
    await press(page, 'Test Pistol', AIM); await expect.poll(() => points(page), { timeout: 15_000 }).toBe(3);
    await expect.poll(async () => (await log(gm)).filter(a => a === 'takeAim').length, { timeout: 15_000 }).toBe(1);
    await warned(page);
    await press(page, 'Test Pistol', AIM);
    await expect.poll(() => page.evaluate(() => window.__warns.join('|')), { timeout: 10_000 }).toMatch(/cannot aim Test Pistol further — the most is 3/);
    expect([await points(page), (await log(gm)).length]).toEqual([3, 1]);

    const o = await toWindow(page, gm, 8);
    const tn = async () => Number(await o.locator('#sr-tn').inputValue());
    expect(await o.locator('#sr-aim').inputValue()).toBe('3');
    expect(await tn(), '8 less 3').toBe(5);
    await o.locator('#sr-pool').fill('1');
    expect(await tn(), 'pool dice break an aim held over phases').toBe(8);
    await o.locator('#sr-aim-keep').check();
    expect(await tn()).toBe(5);
    await o.getByRole('button', { name: /confirm|roll/i }).first().click();
    await expect.poll(() => points(page), { timeout: 20_000 }).toBe(0);
    await expect.poll(async () => (await log(gm)).filter(a => a === 'fireWeapon').length, { timeout: 20_000 }).toBe(1);
    expect((await log(gm)).filter(a => a === 'takeAim').length, 'nothing charged twice').toBe(1);
  });

  test('aim is lost to pool dice out of phase, to another action, to putting the gun away; typed at the shot it is charged (SR3 p.107)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await fight(gm);
    const aim = async () => { await press(page, 'Test Pistol', AIM); await expect.poll(() => points(page), { timeout: 15_000 }).toBe(1); await warned(page); };
    await aim();
    await gm.evaluate(id => game.combats.get(id).nextTurn(), combatId);
    await page.evaluate(n => game.actors.getName(n).spendCombatPool(0), SHOOTER);
    expect(await points(page), 'a dodge without pool dice').toBe(1);
    await page.evaluate(n => game.actors.getName(n).spendCombatPool(1), SHOOTER);      // what a dodge with one die does
    await expect.poll(() => points(page), { timeout: 15_000 }).toBe(0);
    await expect.poll(() => page.evaluate(() => window.__warns.join('|')), { timeout: 10_000 }).toMatch(/aim lost \(1\) — pool dice spent/);

    expect(await theirNext(gm)).toBe(true);
    await aim();
    await press(page, 'Test Pistol', HAND);
    await expect.poll(() => points(page), { timeout: 15_000 }).toBe(0);
    expect(await warned(page)).toMatch(/aim lost \(1\) — putting a weapon away/);
    await press(page, 'Test Pistol', HAND);
    await expect.poll(async () => (await log(gm)).includes('readyWeapon'), { timeout: 15_000 }).toBe(true);
    await aim();
    await page.evaluate(n => game.sr3e.SR3EActionLedger.charge(game.actors.getName(n), 'useSkill', 'Stealth'), SHOOTER);
    await expect.poll(() => points(page), { timeout: 15_000 }).toBe(0);

    expect(await theirNext(gm)).toBe(true);
    const before = (await log(gm)).length;
    const o = await toWindow(page, gm, 8);
    await o.locator('#sr-aim').fill('2');
    expect(await o.locator('#sr-tn').inputValue()).toBe('6');
    await o.getByRole('button', { name: /confirm|roll/i }).first().click();
    await expect.poll(async () => (await log(gm)).slice(before).sort(), { timeout: 20_000 }).toEqual(['fireWeapon', 'takeAim', 'takeAim']);
  });

  test('throwing knives: a handful at a time, down to none (SR3 p.107)', async ({ janitor, player2 }) => {
    const page = player2.page;
    await janitor.page.evaluate(() => game.settings.set('The2ndChumming3e', 'trackAmmo', true));   // the world's own; knives are counted only with it on
    await fight(janitor.page);
    const knife = () => page.evaluate(n => { const s = game.actors.getName(n).items.getName('Throwing Knife').system; return [s.ready, s.readiedCount, s.quantity]; }, SHOOTER);
    if ((await knife())[0]) await page.evaluate(n => game.actors.getName(n).items.getName('Throwing Knife').update({ 'system.ready': false, 'system.readiedCount': null }), SHOOTER);
    await press(page, 'Throwing Knife', HAND);
    await expect.poll(knife, { timeout: 15_000 }).toEqual([true, 3, 10]);
    await press(page, 'Throwing Knife', HAND, true);
    await expect.poll(knife, { timeout: 15_000 }).toEqual([true, 6, 10]);
    await expect.poll(async () => (await log(janitor.page)).filter(a => a === 'readyWeapon').length, { timeout: 15_000 }).toBe(2);
    for (let i = 5; i >= 0; i--) {
      await page.evaluate(n => game.actors.getName(n).items.getName('Throwing Knife')._consumeThrown(), SHOOTER);   // what each throw spends
      await expect.poll(knife, { timeout: 15_000 }).toEqual([i > 0, i, 4 + i]);
    }
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(SHOOTER)}).items.getName('Throwing Knife').rollWeapon();`);
    await titled(page, /Throwing Knife is not ready/).waitFor({ state: 'visible', timeout: 15_000 });
  });

  test('Pain Resistance is a box on a Body or Willpower roll, and only there (SR3 p.170)', async ({ player2 }) => {
    const page = player2.page;
    await page.evaluate(async n => { const a = game.actors.getName(n); a.sheet._activeTab = 'attributes'; await a.sheet.render({ force: true }); a.sheet.element.querySelector('[data-action="rollAttr"][data-attr="body"]').click(); }, SHOOTER);
    const d = page.locator(DIALOG).filter({ has: page.locator('#sr-pain-row') }).first();
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    const tn = d.locator('#sr-tn'), box = d.locator('#sr-pain');
    await expect(d.locator('#sr-pain-lbl')).toContainText('Resisting pain: −3 TN');
    expect([await box.isChecked(), await tn.inputValue()]).toEqual([false, '4']);
    await tn.fill('9'); await box.check(); expect(await tn.inputValue()).toBe('6');
    await box.uncheck(); expect(await tn.inputValue(), 'a typed TN is kept').toBe('9');
    await tn.fill('4'); await box.check(); expect(await tn.inputValue(), 'never below 2').toBe('2');
    const attr = d.locator('select').filter({ has: page.locator('option[value="quickness"]') }).first();
    await attr.selectOption('quickness');
    expect([await box.isDisabled(), await box.isChecked(), await tn.inputValue()]).toEqual([true, false, '4']);
    await attr.selectOption('willpower');
    await box.check();
    await d.getByRole('button', { name: /roll/i }).first().click();
    await expect(page.locator(CHAT_LOG)).toContainText('resisting pain (Pain Resistance −3 TN)', { timeout: 20_000 });
  });
});
