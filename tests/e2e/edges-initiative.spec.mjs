/**
 * ⚖ Edges and Flaws on Initiative and at the wheel — LIVE-CHECKS.md §206, §214, §221 (SRComp pp.22, 25, 32).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ANN = '__TEST Dizzy', BOB = '__TEST Freezer', CAR = '__TEST Runabout';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const text = (page, re) => page.locator(`${CHAT_LOG} .message`).filter({ hasText: re }).last().evaluate(e => e.textContent.replace(/\s+/g, ' '));

test.describe('edges on initiative', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], combatId = null;
  test.beforeEach(async ({ janitor }) => {
    const gm = janitor.page;
    await clearChatAll(gm); await sweepTestActors(gm); created = []; combatId = null;
    const attributes = { quickness: { base: 5 }, intelligence: { base: 5 }, body: { base: 4 } };
    created.push(await createTestActor(gm, { name: ANN, ownerUserName: 'Player2', x: 1500, y: 1700, system: { attributes }, items: [{ name: 'Car', type: 'skill', system: { rating: 4, linkedAttribute: 'reaction' } }] }));
    created.push(await createTestActor(gm, { name: BOB, ownerUserName: 'Player3', x: 1600, y: 1700, system: { attributes },
      items: [{ name: 'Wired Reflexes [2]', type: 'cyberware', system: { essenceCost: 3, bonusInitDice: 2, bonusRea: 4 } }] }));
  });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance?.close()).catch(() => {});
    await closeDialogs(gm, player2.page);
    if (combatId) await gm.evaluate(id => game.combats.get(id)?.delete(), combatId);
    await deleteActors(gm, created.map(c => c.id)); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const edge = (page, name, key) => page.evaluate(async ({ n, k }) => {
    const { EdgesFlaws } = await import('/systems/The2ndChumming3e/scripts/data/edges-flaws.mjs');
    await game.sr3e.SR3EEdgesFlaws.add(game.actors.getName(n), EdgesFlaws.entry(k), {});
  }, { n: name, k: key });
  const active = (page, on) => page.evaluate(({ n, on }) => game.actors.getName(n).items.find(i => i.type === 'edgeflaw').update({ 'system.active': on }), { n: ANN, on });

  test('Simsense Vertigo: -1 only while Active, on the roll, the typed roll and in a chase', async ({ janitor }) => {
    const gm = janitor.page;
    await edge(gm, ANN, 'simsense-vertigo');
    const roll = async () => { await clearChatAll(gm); const s = await gm.evaluate(n => game.actors.getName(n).rollInitiative(), ANN); return { s, card: await text(gm, /Initiative/) }; };
    let r = await roll();
    expect(r.s).toBeGreaterThanOrEqual(6); expect(r.card).not.toMatch(/Vertigo/);
    await active(gm, true);
    r = await roll();
    expect(r.card).toMatch(/Simsense Vertigo -1 \(SRComp p\.25\) → 4 base/);
    expect(r.s).toBeGreaterThanOrEqual(5); expect(r.s).toBeLessThanOrEqual(10);
    await gm.evaluate(n => { window.__p = game.actors.getName(n).rollInitiative({ physicalDice: true }); }, ANN);
    const d = titled(gm, /Initiative — __TEST Dizzy/);
    await expect(d).toContainText('4 base + 1d6', { timeout: 15_000 });
    await d.locator('#init-score').fill('9');
    await d.getByRole('button', { name: /confirm/i }).click();
    expect(await gm.evaluate(() => window.__p)).toBe(9);

    // The chase: a driver with it, a passenger without.
    const st = v => ({ base: v, value: v });
    const car = await createTestActor(gm, { name: CAR, type: 'vehicle', withToken: false, system: { vehicleType: 'car', driverActorId: created[0].id,
      attributes: { handling: st(3), handlingOffRoad: st(5), speed: st(100), accel: st(8), body: st(3), armor: st(0) } } });
    created.push(car);
    const chase = async () => { await clearChatAll(gm); await gm.evaluate(async ({ v, d, p }) => {
      const c = game.sr3e.SR3EVehicleChase.open(); c._participants.length = 0; c._addParticipant();
      Object.assign(c._participants[0], { vehicleActorId: v, driverActorId: d, passengerActorIds: [p] });
      await c._rollInitiative(c._participants[0].id);
    }, { v: car.id, d: created[0].id, p: created[1].id });
    return gm.evaluate(() => [...document.querySelectorAll('#chat .chase-init-row')].map(e => e.textContent.replace(/\s+/g, ' ').trim())); };
    let rows = await chase();
    expect(rows[0]).toMatch(/Dizzy \(Driver\) -1 Simsense Vertigo -1 \(SRComp p\.25\)/);
    expect(rows[1]).not.toMatch(/Vertigo/);
    await active(gm, false);
    rows = await chase();
    expect(rows.join()).not.toMatch(/Vertigo/);
  });

  test('Combat Paralysis: the minimum is offered on the first roll of a fight only', async ({ janitor }) => {
    const gm = janitor.page;
    await edge(gm, BOB, 'combat-paralysis');
    const begin = async answer => {
      combatId = await gm.evaluate(async c => { const cb = await Combat.create({ scene: game.scenes.active.id, active: true });
        await cb.createEmbeddedDocuments('Combatant', [{ actorId: c.id, tokenId: c.tokenId, sceneId: game.scenes.active.id }]); return cb.id; }, created[1]);
      await clearChatAll(gm);
      await gm.evaluate(id => { const c = game.combats.get(id); window.__p = c.rollInitiative([c.combatants.contents[0].id]); }, combatId);
      const d = titled(gm, /Combat Paralysis/);
      await d.waitFor({ state: 'visible', timeout: 15_000 });
      await d.getByRole('button', { name: answer }).click();
      await gm.evaluate(async () => { await window.__p; });
      return gm.evaluate(id => game.combats.get(id).combatants.contents[0].initiative, combatId);
    };
    expect(await begin(/^yes/i), '9 + three 1s').toBe(12);
    expect(await text(gm, /Initiative/)).toMatch(/Combat Paralysis: the minimum/);
    // The next roll in the same fight does not ask.
    await gm.evaluate(id => { const c = game.combats.get(id); window.__p = c.rollInitiative([c.combatants.contents[0].id]).then(() => 'done'); }, combatId);
    expect(await gm.evaluate(() => Promise.race([window.__p, new Promise(r => { setTimeout(() => r('still asking'), 6000); })]))).toBe('done');
    await gm.evaluate(id => game.combats.get(id).delete(), combatId);
    const s = await begin(/^no/i);
    expect(s).toBeGreaterThanOrEqual(12); expect(s).toBeLessThanOrEqual(27);
    expect(await text(gm, /Initiative/)).not.toMatch(/the minimum the dice allow/);
  });

  test('Vehicle Empathy: one off the Handling for its driver', async ({ janitor }) => {
    const gm = janitor.page, st = v => ({ base: v, value: v });
    const car = await createTestActor(gm, { name: CAR, type: 'vehicle', withToken: false, system: { vehicleType: 'car', driverActorId: created[0].id,
      attributes: { handling: st(4), handlingOffRoad: st(5), speed: st(100), accel: st(8), body: st(3), armor: st(0) } } });
    created.push(car);
    const tn = async () => {
      await gm.evaluate(async n => { const s = game.actors.getName(n).sheet; await s.render({ force: true }); s.element.querySelector('[data-action="drivingTest"]').click(); }, CAR);
      const d = titled(gm, /^\s*Driving Test — /);
      await d.waitFor({ state: 'visible', timeout: 15_000 });
      const v = [await d.locator('#drv-tn').inputValue(), /Vehicle Empathy/.test(await d.innerText())];
      await closeDialogs(gm);
      return v;
    };
    expect(await tn()).toEqual(['4', false]);
    await edge(gm, ANN, 'vehicle-empathy');
    expect(await tn()).toEqual(['3', true]);
  });
});
