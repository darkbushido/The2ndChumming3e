/**
 * A blast against a vehicle, a blast past a fallen wall, and the sling — LIVE-CHECKS.md §151, §152 (TODO 363, 364, 411, 412).
 * CC p.13, SR3 pp.119, 149-150. Blasts go in at the roll (`rollPool`) with a known centre; the sling is fired from its item.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, clickNewestChatButton, closeDialogs } from './foundry.mjs';

const THROWER = '__TEST Slinger', CAR = '__TEST Blast Car', TROLL = '__TEST Blast Troll';
const DIALOG = '.application.dialog, dialog[open]';
const titled = (page, re) => page.locator(DIALOG).filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const attributes = { body: { base: 6 }, quickness: { base: 5 }, strength: { base: 5 }, charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 5 } };

test.describe('blasts at vehicles, fallen walls and slings', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], regions = [], walls = [], track = null;
  const make = async (gm, spec) => { const a = await createTestActor(gm, { system: { attributes }, ...spec }); created.push(a.id); return a; };

  test.beforeEach(async ({ janitor }) => {
    await clearChatAll(janitor.page); await sweepTestActors(janitor.page);
    created = []; walls = []; track = null;
    regions = await janitor.page.evaluate(() => game.scenes.active.regions.map(r => r.id));
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    await closeDialogs(player2.page, player3.page, gm);
    if (track !== null) await gm.evaluate(({ s, v }) => game.settings.set(s, 'trackAmmo', v), { s: SYSTEM, v: track });
    await gm.evaluate(async ({ old, walls }) => { const s = game.scenes.active;
      if (walls.length) await s.deleteEmbeddedDocuments('Wall', walls);
      await s.deleteEmbeddedDocuments('Region', s.regions.filter(r => !old.includes(r.id)).map(r => r.id)); }, { old: regions, walls });
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  /** A car and a troll side by side, and a blast two metres to their left. */
  const stage = async gm => {
    const t = await make(gm, { name: THROWER, x: 1500, y: 2300 });
    const car = await make(gm, { name: CAR, type: 'vehicle', x: 1900, y: 2300, system: { attributes: { body: { base: 4, value: 4 }, armor: { base: 1, value: 1 } } } });
    const troll = await make(gm, { name: TROLL, type: 'npc', x: 1900, y: 2400 });
    return { t, car, troll };
  };
  const blast = async (gm, { t, car }, code, extra = {}) => {
    await clearChatAll(gm);
    await expect(gm.locator(`${CHAT_LOG} .chat-message`)).toHaveCount(0, { timeout: 15_000 });
    const [, power, level] = code.match(/(\d+)(\w)/);
    await fireAndForget(gm, `const c = canvas.tokens.get(${JSON.stringify(car.tokenId)}).center, o = canvas.tokens.get(${JSON.stringify(t.tokenId)}).center, px = canvas.dimensions.size / canvas.dimensions.distance;
      await game.actors.get(${JSON.stringify(t.id)}).rollPool(30, 4, '__TEST blast', { skipWoundMod: true, skipSustainMod: true, isWeaponRoll: true, isAoE: true, aoeImpact: true, aoeBlast: '-1/m',
        aoeCenter: { x: c.x - 2 * px, y: c.y }, aoeRadius: 10, aoeThrowerCenter: { x: o.x, y: o.y }, rawDamage: ${JSON.stringify(code)},
        damageBase: { power: ${power}, level: ${JSON.stringify(level)}, isStun: false }, ...${JSON.stringify(extra)} });`);
    await gm.locator(`${CHAT_LOG} .chat-message`).filter({ hasText: '__TEST blast' }).filter({ has: gm.locator('.sr-staging-result') }).last().waitFor({ timeout: 25_000 });
    return (await gm.locator(CHAT_LOG).innerText()).replace(/\s+/g, ' ');
  };
  /** What each resist button carries: name → [Power, unstaged Level]. The NPCs share one GM button. */
  const offers = gm => gm.evaluate(() => {
    const name = ref => (game.actors.get(ref) ?? fromUuidSync(ref))?.name, read = sel => [...document.querySelectorAll(`#chat ${sel}`)].map(b => JSON.parse(b.dataset.payload));
    return Object.fromEntries([...read('.sr-soak-btn').map(p => [name(p.targetActorId), [p.stagedPower, p.net?.baseLevel]]),
      ...read('.sr-blast-npc-btn').flatMap(p => p.targets.map(t => [name(t.actorId), [t.power, t.baseLevel]]))]);
  });

  test('a car in the blast takes half the Power and a Level less; the troll the full code (SR3 pp.149-150)', async ({ janitor }) => {
    const gm = janitor.page, s = await stage(gm);
    for (const extra of [{}, { aoeLauncher: true, aoeSafetyOff: true }]) {
      const said = await blast(gm, s, '10S', extra);
      const d = n => Number(said.match(new RegExp(`${n}: \\d+[LMSD] \\((\\d+)m\\)`))?.[1]);
      expect(d(CAR), said).toBeLessThan(9);
      expect(await offers(gm)).toMatchObject({ [CAR]: [Math.floor((10 - d(CAR)) / 2), 'M'], [TROLL]: [10 - d(TROLL), 'S'] });
    }
    const power = (await offers(gm))[CAR][0];
    await gm.evaluate(id => [...document.querySelectorAll('#chat .sr-soak-btn')].filter(b => !b.disabled && JSON.parse(b.dataset.payload).targetActorId === id).pop().click(), s.car.id);
    const roll = gm.locator(`${CHAT_LOG} .sr-soak-roll-btn`);
    for (let i = 0; i < 20 && !(await roll.count()); i++) await gm.waitForTimeout(400);
    const card = (await gm.locator(`${CHAT_LOG} .chat-message`).last().innerText()).replace(/\s+/g, ' ');
    expect(card).toContain(`TN (Power ${power} − Armour)`); expect(card).toContain('Impact (1)');
  });

  test('a Light blast does nothing to a car, and says so (SR3 p.149)', async ({ janitor }) => {
    const gm = janitor.page, s = await stage(gm);
    await gm.evaluate(id => game.scenes.active.tokens.get(id).delete(), s.troll.tokenId);
    const said = await blast(gm, s, '10L');
    expect(said).toContain(`${CAR}: no effect — Light damage cannot affect a vehicle`);
    expect(said).not.toContain('No one caught');
    expect((await offers(gm))[CAR]).toBeUndefined();
  });

  test('past a fallen wall: the rating comes off, then a vehicle halves; HE and anti-vehicle warheads (SR3 pp.119-120, 149-150)', async ({ janitor }) => {
    const gm = janitor.page, s = await stage(gm);
    walls = await gm.evaluate(async id => { const c = canvas.tokens.get(id).center, x = c.x - canvas.dimensions.size / canvas.dimensions.distance;
      return (await game.scenes.active.createEmbeddedDocuments('Wall', [{ c: [x, c.y - 900, x, c.y + 900] }])).map(w => w.id); }, s.car.tokenId);
    await gm.waitForTimeout(500);
    for (const [warhead, met] of [['', 4], ['he', 4], ['av', 2], ['ap', 8]]) {
      const said = await blast(gm, s, '12S', { aoeWarhead: warhead });
      expect(said).toMatch(/Behind a wall — not caught unless it falls/);
      expect(said).toContain('a vehicle halves what gets past the wall');
      const p = n => Number(said.match(new RegExp(`${n} \\(Power (\\d+)`))?.[1]);
      const [c, h] = [p(CAR), p(TROLL)];
      expect(Object.keys(await offers(gm)), 'neither resists yet').not.toEqual(expect.arrayContaining([expect.stringMatching(/Blast (Car|Troll)/)]));
      await clickNewestChatButton(gm, '.sr-blast-wall-btn');
      const w = titled(gm, /The wall fell/);
      await w.waitFor({ state: 'visible', timeout: 15_000 });
      await w.locator('#sr-wall-br').fill('4');
      await w.getByRole('button', { name: /blast them/i }).click();
      await expect(gm.locator(CHAT_LOG)).toContainText('The blast continues', { timeout: 15_000 });
      const line = (await gm.locator(CHAT_LOG).innerText()).replace(/\s+/g, ' ');
      const av = warhead === 'av';
      const carCode = av ? [c - met, 'S'] : [Math.floor((c - met) / 2), 'M'];
      expect(line).toContain(`${CAR}: Power ${av ? `${c} − ${met}` : `(${c} − ${met}) ÷ 2`} = ${carCode.join('')}`);
      expect(line).toContain(`${TROLL}: Power ${h} − ${met} = ${h - met}S`);
      expect(await offers(gm)).toMatchObject({ [CAR]: carCode, [TROLL]: [h - met, 'S'] });
    }
  });

  test('a sling is a projectile weapon that is kept; a shuriken is thrown and counts down (CC p.13)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const t = await make(gm, { name: THROWER, ownerUserName: 'Player2', x: 1500, y: 2300, items: [
      { name: 'Projectile Weapons', type: 'skill', system: { rating: 6, linkedAttribute: 'strength' } },
      { name: 'Throwing Weapons', type: 'skill', system: { rating: 3, linkedAttribute: 'strength' } }] });
    await make(gm, { name: TROLL, type: 'npc', x: 1600, y: 2300 });
    track = await gm.evaluate(s => game.settings.get(s, 'trackAmmo'), SYSTEM);
    await gm.evaluate(async ({ s, id }) => {
      await game.settings.set(s, 'trackAmmo', true);
      const find = async re => { for (const p of game.packs.filter(p => p.documentName === 'Item')) { const i = p.index.find(e => re.test(e.name) && ['projectile', 'thrown'].includes(e.type)); if (i) return p.getDocument(i._id); } throw new Error(`no ${re}`); };
      const a = game.actors.get(id), made = await a.createEmbeddedDocuments('Item', [(await find(/^Sling Shot/)).toObject(), (await find(/^Shuriken/)).toObject()]);
      await a.updateEmbeddedDocuments('Item', made.map(i => ({ _id: i.id, name: /^Sling/.test(i.name) ? 'Sling Shot' : 'Shuriken', 'system.ready': true, 'system.quantity': 5 })));
    }, { s: SYSTEM, id: t.id });
    const qty = n => page.evaluate(({ a, n }) => game.actors.getName(a).items.getName(n)?.system.quantity ?? null, { a: THROWER, n });
    const rows = await page.evaluate(async n => { const s = game.actors.getName(n).sheet; s._activeTab = 'combat'; await s.render({ force: true });
      return Object.fromEntries(['Sling Shot', 'Shuriken'].map(w => { const r = [...s.element.querySelectorAll('.item-row')].find(e => e.dataset.itemId === s.actor.items.getName(w).id);
        let h = r?.previousElementSibling; while (h && !/^H\d/.test(h.tagName)) h = h.previousElementSibling; return [w, [h?.textContent.trim() ?? '', r?.innerText.replace(/\s+/g, ' ') ?? '']]; })); }, THROWER);
    expect(rows['Sling Shot'][0]).toMatch(/Bows/i); expect(rows['Sling Shot'][1]).not.toContain('×');
    expect(rows.Shuriken[1]).toContain('×5');

    const shoot = async item => {
      await clearChatAll(gm);
      await fireAndForget(page, `await game.actors.getName(${JSON.stringify(THROWER)}).items.getName(${JSON.stringify(item)}).rollWeapon();`);
      await selectTarget(page, TROLL);
      const w = titled(gm, /^GM — /), o = titled(page, /^\s*Weapon Roll Options/i);
      let asked = '';
      for (let i = 0; i < 80 && !(await o.isVisible()); i++) {
        if (await w.isVisible()) { asked = (await w.innerText().catch(() => asked)).replace(/\s+/g, ' '); await w.locator('#sr-gm-tn').fill('4', { timeout: 2000 }).catch(() => {}); await w.getByRole('button', { name: /set target number/i }).click({ timeout: 3000 }).catch(() => {}); }
        await page.waitForTimeout(250);
      }
      await o.waitFor({ state: 'visible', timeout: 5000 });
      const seen = `${asked} | ${(await o.innerText()).replace(/\s+/g, ' ')}`;
      await o.getByRole('button', { name: /confirm|roll/i }).first().click();
      const decl = titled(gm, /Declare Response/i);
      await decl.waitFor({ state: 'visible', timeout: 25_000 });
      await decl.locator('input[name="dodge-choice"][value="none"]').check();
      await decl.getByRole('button', { name: /^confirm$/i }).click();
      await expect(gm.locator(CHAT_LOG)).toContainText(/success/i, { timeout: 20_000 });
      return { seen, card: (await gm.locator(CHAT_LOG).innerText()).replace(/\s+/g, ' ') };
    };
    for (let n = 0; n < 2; n++) {
      const r = await shoot('Sling Shot');
      expect(r.card).toContain('Projectile Weapons'); expect(r.card).not.toContain('Throwing Weapons');
      expect(await qty('Sling Shot')).toBe(5);
    }
    const s = await shoot('Shuriken');
    expect(s.card).toContain('Throwing Weapons');
    await expect.poll(() => qty('Shuriken'), { timeout: 10_000 }).toBe(4);
  });
});
