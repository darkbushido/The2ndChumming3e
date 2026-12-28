/**
 * Smoke, gas and flash grenades at the table — LIVE-CHECKS.md §49 (SR3 pp.112, 249-250, 283); a launcher too close and APDS against a
 * vehicle — §55, §56 (SR3 pp.111, 116); one grenade bought from the shop — §237.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, clickNewestChatButton, closeDialogs } from './foundry.mjs';

const ATK = '__TEST Smoker', IN = '__TEST Inside', BACK = '__TEST Behind', CAR = '__TEST Drone';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const flat = s => s.replace(/\s+/g, ' ').trim();
const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 6 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 4 } };
const skill = (name, rating = 20) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'quickness' } });
const pack = (page, name) => page.evaluate(async n => { for (const p of game.packs.filter(x => x.metadata.type === 'Item' && /sr3e-sr3/.test(x.collection))) {
  const e = (await p.getIndex()).find(i => i.name === n); if (e) { const o = (await p.getDocument(e._id)).toObject(); return { name: o.name, type: o.type, system: o.system }; } } return null; }, name);

test.describe('clouds, launchers and one grenade', () => {
  test.describe.configure({ timeout: 300_000 });
  const own = ['always', true, 1];   // the test world's own settings: gmApprovesTN, trackAmmo, metres a square
  let created = [], combatId = null, old = null;
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page]) p.setDefaultTimeout(20_000);
    await clearChatAll(gm); await sweepTestActors(gm); created = []; combatId = null;
    old = await gm.evaluate(() => { const s = game.scenes.active, ids = c => c.map(x => x.id); return { Region: ids(s.regions), Drawing: ids(s.drawings), Wall: ids(s.walls) }; });
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    await closeDialogs(player2.page, player3.page, gm);
    if (combatId) await gm.evaluate(id => game.combats.get(id)?.delete(), combatId).catch(() => {});
    await gm.evaluate(async ({ old, s, own }) => { const sc = game.scenes.active;
      for (const [k, ids] of Object.entries(old)) { if (k === 'Drawing') await new Promise(r => setTimeout(r, 800));   // a cloud's Region takes its Drawing with it
        const c = { Region: sc.regions, Drawing: sc.drawings, Wall: sc.walls }[k]; const gone = c.filter(d => !ids.includes(d.id)).map(d => d.id); if (gone.length) await sc.deleteEmbeddedDocuments(k, gone); }
      await game.settings.set(s, 'gmApprovesTN', own[0]); await game.settings.set(s, 'trackAmmo', own[1]); await sc.update({ 'grid.distance': own[2] }); }, { old, s: SYSTEM, own });
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const make = async (gm, spec) => { const a = await createTestActor(gm, { system: { attributes }, y: 1700, ...spec }); created.push(a.id); return a; };
  const metres = async (gm, page, d) => { await gm.evaluate(d => game.scenes.active.update({ 'grid.distance': d }), d); for (const p of [gm, page]) await expect.poll(() => p.evaluate(() => canvas.ready && canvas.scene.grid.distance), { timeout: 20_000 }).toBe(d); await page.waitForTimeout(500); };
  const fight = async (gm, rows) => { combatId = await gm.evaluate(async rows => { const s = game.scenes.active, c = await Combat.create({ scene: s.id, active: true });
    await c.createEmbeddedDocuments('Combatant', rows.map(([id, tokenId, initiative]) => ({ actorId: id, tokenId, sceneId: s.id, initiative }))); await c.startCombat(); return c.id; }, rows); };
  /** The clouds on the map: the Region's name and the pattern Drawing beneath it. */
  const clouds = page => page.evaluate(old => { const s = game.scenes.active; return { regions: s.regions.filter(r => !old.Region.includes(r.id)).map(r => r.name), looks: s.drawings.filter(d => !old.Drawing.includes(d.id)).map(d => d.texture.split('/').pop()) }; }, old);
  const chat = async page => flat(await page.locator(CHAT_LOG).evaluate(e => e.textContent));

  /** The player throws a grenade by hand at a token, from the sheet's item to the roll. */
  const toss = async (page, name, at) => {
    await page.evaluate(async id => { for (const w of foundry.applications.instances.values()) if (w.constructor.name === 'UserConfig') await w.close();
      const c = canvas.tokens.get(id).center; await canvas.animatePan({ x: c.x, y: c.y, scale: 0.6, duration: 0 }); }, at);
    await fireAndForget(page, `await game.actors.getName('${ATK}').items.getName(${JSON.stringify(name)}).rollWeapon();`);
    await page.waitForTimeout(1500);
    const p = await page.evaluate(id => { const c = canvas.tokens.get(id).center; return canvas.clientCoordinatesFromCanvas({ x: c.x, y: c.y }); }, at);
    const d = titled(page, /AoE Weapon Roll Options/i);
    for (let i = 0; i < 5 && !(await d.isVisible()); i++) {
      await page.evaluate(() => { for (const w of document.querySelectorAll('.application.dialog')) if (/Movement this Combat Turn/.test(w.querySelector('.window-title')?.textContent ?? '')) w.querySelector('button[data-action="skip"]')?.click(); });
      await page.mouse.move(p.x + 5, p.y + 5, { steps: 4 }); await page.mouse.move(p.x, p.y, { steps: 4 }); await page.mouse.down(); await page.mouse.up();
      await page.waitForTimeout(1500);
    }
    await d.waitFor({ state: 'visible' });
    await d.locator('#sr-tn').fill('4');
    if (await d.locator('#sr-impact').count()) await d.locator('#sr-impact').check();
    await d.getByRole('button', { name: /roll to throw/i }).click();
    const pool = titled(page, /Combat Pool/i), done = page.locator(`${CHAT_LOG} .sr-staging-result`, { hasText: 'In the area' });
    for (let i = 0; i < 100 && !(await done.count()); i++) { if (await pool.isVisible()) await pool.locator('footer button, .form-footer button').first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(250); }
    return flat(await done.last().innerText());
  };
  /** A cloud laid by the GM where it lands on a known point, two squares' worth of the throw skipped. */
  const lay = async (gm, by, at, name, inside = false) => {
    await clearChatAll(gm);
    const effect = await gm.evaluate(async n => { const { AreaEffect } = await import('/systems/The2ndChumming3e/scripts/data/area-effect.mjs'); const i = game.actors.getName('__TEST Smoker').items.getName(n); return { name: i.name, ...AreaEffect.of(i.system, null) }; }, name);
    await fireAndForget(gm, `const c = canvas.tokens.get(${JSON.stringify(at)}).center, o = canvas.tokens.get(${JSON.stringify(by.tokenId)}).center;
      await game.actors.get(${JSON.stringify(by.id)}).rollPool(40, 4, '__TEST cloud', { skipWoundMod: true, skipSustainMod: true, isWeaponRoll: true, isAoE: true, aoeImpact: true,
        aoeCenter: { x: c.x, y: c.y }, aoeRadius: ${effect.radius ?? 10}, aoeThrowerCenter: { x: ${inside} ? c.x - 20 : o.x, y: ${inside} ? c.y : o.y }, rawDamage: 'Special', damageBase: null, aoeEffect: ${JSON.stringify(effect)} });`);
    const done = gm.locator(`${CHAT_LOG} .sr-staging-result`, { hasText: 'In the area' }).last();
    await done.waitFor({ timeout: 30_000 });
    await gm.waitForTimeout(1500);
    return flat(await done.innerText());
  };

  test('smoke: thrown by a player, seen by all, in the GM\'s window, shifted by the wind and gone in two rounds (SR3 pp.112, 283)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, SMOKE = 'Smoke Grenade';
    const g = await pack(gm, SMOKE), gun = await pack(gm, 'Ares Predator');
    const a = await make(gm, { name: ATK, ownerUserName: 'Player2', x: 1300, items: [skill('Throwing Weapons'), skill('Pistols', 6), { ...g, system: { ...g.system, quantity: 3, ready: true } }, { ...gun, system: { ...gun.system, ready: true, loadedRounds: 10, loadedAmmoType: 'regular' } }] });
    const m = await make(gm, { name: IN, type: 'npc', x: 1700 });
    await metres(gm, page, 4);
    await fight(gm, [[a.id, a.tokenId, 15], [m.id, m.tokenId, 9]]);
    const said = await toss(page, SMOKE, m.tokenId);
    expect(said).toMatch(new RegExp(`In the area:.*${IN}`));
    for (const p of [gm, page, player3.page]) await expect.poll(() => clouds(p), { timeout: 15_000 }).toEqual({ regions: [expect.stringMatching(/^Smoke Grenade \(2 Combat Turns/)], looks: ['smoke.svg'] });
    await expect(gm.locator(`${CHAT_LOG} .sr-wind-btn`)).toHaveCount(2);
    await expect(page.locator(`${CHAT_LOG} .sr-wind-btn`)).toHaveCount(0);

    // The GM's window: the row is offered and already in the TN.
    const window = async () => { await fireAndForget(page, `await game.actors.getName('${ATK}').items.getName('Ares Predator').rollWeapon();`); await selectTarget(page, IN);
      const f = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first(); await f.waitFor(); await f.locator('footer button').first().click();
      const w = titled(gm, /^GM — /); await w.waitFor({ timeout: 30_000 });
      const out = { cond: await w.locator('.sr-gm-vis-cond').first().inputValue(), tn: Number(await w.locator('#sr-gm-tn').inputValue()), hint: flat((await w.locator('.sr-gm-smoke-hint').allInnerTexts()).join(' ')) };
      if (out.cond) { await w.locator('.sr-gm-vis-cond').first().selectOption(''); out.cleared = Number(await w.locator('#sr-gm-tn').inputValue()); }
      await closeDialogs(gm, page); await page.waitForTimeout(800); return out; };
    const inSmoke = await window();
    expect(inSmoke.cond).toBe('Heavy Smoke/Fog/Rain');
    expect(inSmoke.hint).toMatch(new RegExp(`${IN} stands in smoke`));
    expect(inSmoke.tn - inSmoke.cleared, 'the TN already had it').toBeGreaterThan(0);

    const wind = async i => gm.evaluate(i => { const b = [...document.querySelectorAll('#chat .sr-wind-btn')]; b[i].click(); }, i);
    await wind(0);
    await expect.poll(async () => (await clouds(gm)).regions[0], { timeout: 10_000 }).toMatch(/1 Combat Turn left/);
    await expect(gm.locator(CHAT_LOG)).toContainText(/Wind: Smoke Grenade now lasts 1 more Combat Turn/);
    await wind(1);
    await expect.poll(async () => (await clouds(gm)).regions[0], { timeout: 10_000 }).toMatch(/2 Combat Turns left/);
    for (let r = 0; r < 2; r++) { expect((await clouds(gm)).regions, `after ${r} rounds`).toHaveLength(1); await gm.evaluate(id => game.combats.get(id).update({ round: game.combats.get(id).round + 1 }), combatId); await gm.waitForTimeout(1500); }
    await expect.poll(() => clouds(gm), { timeout: 15_000 }).toEqual({ regions: [], looks: [] });
    const after = await window();
    expect([after.cond, after.hint]).toEqual(['', '']);
  });

  test('gas: a wall and a closed door stop it, an open door does not; each one inside resists 6S Stun without armour (SR3 pp.249-250, 283)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page, GAS = 'Gas Grenade (Neuro-Stun VIII)';
    const items = []; for (const n of [GAS, 'Smoke (IR) Grenade', 'Smoke Grenade']) items.push(await pack(gm, n));
    const a = await make(gm, { name: ATK, x: 1300, items });
    const m = await make(gm, { name: IN, ownerUserName: 'Player2', x: 1700, items: [{ name: 'Lined Coat', type: 'armor', system: { ballistic: 4, impact: 2 } }] });
    await make(gm, { name: BACK, type: 'npc', x: 1900 });
    await gm.evaluate(n => game.actors.getName(n).items.getName('Lined Coat').setFlag('The2ndChumming3e', 'worn', true), IN);
    await metres(gm, page, 4);
    const [door] = await gm.evaluate(async id => { const c = canvas.tokens.get(id).center, r = 90, q = [[-r, -r, r, -r], [r, r, -r, r], [-r, r, -r, -r], [r, -r, r, r]];
      return (await game.scenes.active.createEmbeddedDocuments('Wall', q.map((w, i) => ({ c: [c.x + w[0], c.y + w[1], c.x + w[2], c.y + w[3]], door: i === 3 ? 1 : 0, ds: 0 })))).filter(w => w.door).map(w => w.id); }, m.tokenId);
    let said = await lay(gm, a, m.tokenId, GAS, true);
    expect(said).toContain('The cloud stops at the walls');
    expect(said).toMatch(new RegExp(`In the area: ${IN} \\(\\d+m\\) Nothing`));
    const btn = page.locator(`${CHAT_LOG} .sr-gas-resist-btn`);
    await expect(btn).toHaveCount(1);
    expect(await btn.innerText()).toContain('Resist Neuro-Stun VIII (6S Stun)');
    const card = flat(await page.locator(`${CHAT_LOG} .message`, { hasText: 'Resist Neuro-Stun' }).last().innerText());
    expect(card).toMatch(/6S Stun \(SR3 p\.250\)/); expect(card).toMatch(/end of the following Combat Turn/); expect(card).toMatch(/\+2 to all target numbers/); expect(card).toMatch(/another Body Test at \+4/); expect(card).not.toMatch(/labelled Neuro-Stun/);
    await clickNewestChatButton(page, '.sr-gas-resist-btn');
    const roll = page.locator(`${CHAT_LOG} .sr-soak-roll-btn`).last();
    await roll.waitFor();
    const p = await roll.evaluate(b => JSON.parse(b.dataset.payload));
    const soak = flat(await page.locator(`${CHAT_LOG} .message`, { hasText: 'armour does not apply' }).last().innerText());
    expect(soak).toMatch(/6S Stun|Stun/); expect(soak).toMatch(/armour does not apply/);
    expect([p.stagedPower, p.stagedLevel, p.isStun], 'it knocks out, it does not kill').toEqual([6, 'S', true]);

    await gm.evaluate(id => game.scenes.active.updateEmbeddedDocuments('Wall', [{ _id: id, ds: 1 }]), door);
    await gm.waitForTimeout(600);
    said = await lay(gm, a, m.tokenId, GAS, true);
    expect(said, 'through the open door').toMatch(new RegExp(`In the area:.*${BACK}`));
    await expect(gm.locator(`${CHAT_LOG} .sr-gas-resist-btn`)).toHaveCount(2);
    await expect(page.locator(`${CHAT_LOG} .sr-gas-resist-btn:not([disabled])`), 'only one\'s own').toHaveCount(1);

    // 🧹, and a Region deleted by hand takes its texture with it.
    expect((await clouds(gm)).looks).toEqual(['gas.svg', 'gas.svg']);
    await clickNewestChatButton(gm, '.sr-clear-blast-btn');
    await expect.poll(() => clouds(gm), { timeout: 10_000 }).toMatchObject({ regions: { length: 1 }, looks: ['gas.svg'] });
    await gm.evaluate(old => { const s = game.scenes.active; return s.deleteEmbeddedDocuments('Region', s.regions.filter(r => !old.includes(r.id)).map(r => r.id)); }, old.Region);
    await expect.poll(() => clouds(gm), { timeout: 10_000 }).toEqual({ regions: [], looks: [] });

    // Infra-red smoke is its own row, and worse for thermographic eyes.
    await lay(gm, a, m.tokenId, 'Smoke (IR) Grenade', true);
    expect((await clouds(gm)).looks).toEqual(['irsmoke.svg']);
    const offer = () => gm.evaluate(async ([a, b]) => { const o = await game.sr3e.SR3EActor.smokeOffer(game.actors.getName(a), [game.actors.getName(b)]); return o && [o.condition, o.note]; }, [ATK, IN]);
    expect(await offer()).toEqual(['Thermal Smoke', expect.stringContaining('infra-red')]);
  });

  test('a flash-pak: the GM says who was facing it; flare compensation halves it (SR3 p.283)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const a = await make(gm, { name: ATK, x: 1300, items: [await pack(gm, 'Flash-Pak')] });
    const m = await make(gm, { name: IN, ownerUserName: 'Player2', x: 1700, items: [{ name: 'Flare Compensation', type: 'cyberware', system: {} }] });
    await make(gm, { name: BACK, type: 'npc', x: 1900 });
    await lay(gm, a, m.tokenId, 'Flash-Pak');
    await expect(page.locator(`${CHAT_LOG} .sr-flash-btn`)).toBeDisabled();
    const ask = async names => { await gm.evaluate(() => [...document.querySelectorAll('#chat .sr-flash-btn')].pop().click()); const w = titled(gm, /who was facing it/); await w.waitFor();
      const rows = await w.locator('.sr-flash-face').evaluateAll(l => l.map(i => [i.closest('div').innerText.replace(/\s+/g, ' ').trim(), i.closest('div').querySelector('.sr-flash-flare').checked]));
      for (const n of names) await w.locator('label', { hasText: n }).locator('.sr-flash-face').check();
      await w.getByRole('button', { name: names.length ? /post cards/i : /cancel/i }).click(); await w.waitFor({ state: 'hidden' }); return rows; };
    const rows = await ask([]);
    expect(rows[0], 'nearest first').toEqual([expect.stringContaining(IN), true]);
    expect(rows.find(r => r[0].includes(BACK))[1]).toBe(false);
    await expect(gm.locator(`${CHAT_LOG} .sr-flash-btn`).last(), 'cancelled: asked again').toBeEnabled();
    await ask([IN, BACK]);
    await expect(gm.locator(CHAT_LOG)).toContainText(`${BACK} — was facing the Flash-Pak`);
    const said = await chat(gm);
    expect(said).toMatch(new RegExp(`${IN} — was facing the Flash-Pak \\+2 to target numbers.*?\\+4 in all`));
    expect(said).toMatch(new RegExp(`${BACK} — was facing the Flash-Pak \\+4 to target numbers.*?\\+6 in all`));
  });

  test('APDS halves a person\'s Ballistic, not a drone\'s Armor (SR3 p.116)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page, gun = await pack(gm, 'Ares Predator');
    await make(gm, { name: ATK, ownerUserName: 'Player2', x: 1300, items: [skill('Pistols'), { ...gun, system: { ...gun.system, ready: true, loadedRounds: 10, loadedAmmoType: 'apds' } }] });
    await make(gm, { name: CAR, type: 'vehicle', x: 1500, system: { attributes: { body: { base: 2, value: 2 }, armor: { base: 6, value: 6 } } } });
    await make(gm, { name: IN, type: 'npc', x: 1700, items: [{ name: 'Lined Coat', type: 'armor', system: { ballistic: 6, impact: 2 } }] });
    await gm.evaluate(async ({ n, s }) => { await game.actors.getName(n).items.getName('Lined Coat').setFlag('The2ndChumming3e', 'worn', true); await game.settings.set(s, 'gmApprovesTN', 'off'); }, { n: IN, s: SYSTEM });
    const shoot = async who => {
      await clearChatAll(gm);
      await fireAndForget(page, `await game.actors.getName('${ATK}').items.getName('Ares Predator').rollWeapon();`); await selectTarget(page, who);
      const f = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first(); await f.waitFor(); await f.locator('footer button').first().click();
      const o = titled(page, /^Weapon Roll Options$/i); await o.waitFor(); await o.locator('#sr-tn').evaluate(e => { e.value = 2; }); await o.getByRole('button', { name: /confirm|roll/i }).first().click();
      for (let i = 0; i < 60 && !(await gm.locator(`${CHAT_LOG} .sr-soak-roll-btn`).count()); i++) {
        await gm.evaluate(() => { for (const sel of ['.sr-soak-btn', '.sr-dodge-declare-btn']) { const b = [...document.querySelectorAll(`#chat ${sel}`)].filter(b => !b.disabled).pop(); if (b) { b.click(); break; } }
          for (const w of document.querySelectorAll('.application.dialog')) (w.querySelector('button[data-action="none"], button[data-action="skip"], button[data-action="cancel"]') ?? w.querySelector('footer button'))?.click(); });
        await gm.waitForTimeout(700);
      }
      return chat(gm);
    };
    const drone = await shoot(CAR);
    expect(drone).toMatch(/APDS is not anti-vehicular: treated as normal ammunition/); expect(drone).toMatch(/Armor 6 stands/);
    const man = await shoot(IN);
    expect(man).toMatch(/APDS/); expect(man).not.toMatch(/anti-vehicular/); expect(man).toMatch(/Ballistic \(3\)|halved[^.]*3/i);
  });

  test('one grenade from the shop is one grenade; three are three (SR3 p.283)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, { name: ATK, ownerUserName: 'Player2', x: 1300, system: { attributes, nuyen: 5000 } });
    const held = () => page.evaluate(n => game.actors.getName(n).items.filter(i => i.name === 'Offensive HE Grenade').map(i => i.system.quantity), ATK);
    const buy = async qty => {
      await page.evaluate(async n => { const s = game.actors.getName(n).sheet; await s.render({ force: true }); await new Promise(r => setTimeout(r, 600)); s.element.querySelector('.wound-actions [data-action="buyGear"]').click(); }, ATK);
      const d = page.locator('.application.dialog').filter({ has: page.locator('#sr-buy-route') }).last(); await d.waitFor();
      await d.locator('#sr-buy-search').fill('offensive he grenade');
      await d.locator('.sr-buy-hit', { hasText: /^\s*Offensive HE Grenade/ }).first().click();
      await d.evaluate((el, q) => { for (const [id, v] of [['#sr-buy-qty', q], ['#sr-buy-legality', 'Legal']]) { const f = el.querySelector(id); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); } }, qty);
      await expect(d.locator('button[data-action="ok"]')).toContainText(/Buy at the store/);
      await clearChatAll(gm);
      await d.locator('button[data-action="ok"]').click();
      await page.locator(`${CHAT_LOG} .sr-buy-pay-btn:not([disabled])`).last().waitFor();
      await clickNewestChatButton(page, '.sr-buy-pay-btn');
      await titled(page, /Pay for/).locator('button[data-action="yes"]').click();
    };
    await buy(1);
    await expect.poll(held, { timeout: 20_000 }).toEqual([1]);
    await buy(3);
    await expect.poll(async () => (await held()).sort(), { timeout: 20_000 }).toEqual([1, 3]);
  });
});
