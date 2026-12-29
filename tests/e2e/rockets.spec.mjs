/**
 * 🚀 Rockets, missiles and the named launchers — LIVE-CHECKS.md §127, §181, §182 (SR3 pp.111, 116, 120, 149; CC pp.27-28; SotA2064 p.34): what each launcher buys
 * and loads, its ranges, a missile's dice and a vehicle's Signature, blast circles and falloff, who resists what, scatter, exhaust, and a spent launcher.
 * The blast point is given to the client (placing it by hand is played in `sling-launcher.spec.mjs`); scatter and success dice are forced where it matters.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ME = '__TEST Rocket Man', VAN = '__TEST Rocket Van', FOE = '__TEST Rocket Foe';
const CORE = ['Anti-Personnel Missile', 'Anti-Personnel Rocket', 'Anti-Vehicle Missile', 'Anti-Vehicle Rocket', 'High-Explosive Missile', 'High-Explosive Rocket'];
const BALLISTA = ['Ballista Mk I Rocket', 'Ballista Mk II Missile', 'Ballista Mk III Missile'], VOGEL = ['Vogeljager Missile (anti-air)', 'Vogeljager Missile (ground target)'], LAW = ['M79B1 LAW Rocket'];
const FITS = { 'IWS Multi-Launcher': CORE, Spike: CORE, 'Aztechnology Lasher': CORE, 'Arbelast II MAW': ['Arbelast II MAW Rocket'], 'Ballista Mis. Launcher': BALLISTA, 'M79B1 LAW': LAW, 'Briefcase Rocket': LAW, 'Great Dragon ATGM': ['Great Dragon ATGM Missile'], 'Vogeljager Man Portable': VOGEL };
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
/** Success dice from `faces` (then 1s) and the scatter's direction and distance dice from `scatter`. */
const force = (page, faces, scatter) => page.evaluate(({ f, s }) => { window.__faces = [...f, ...Array(60).fill(1)]; window.__scatter = [...s]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { const k = new Error().stack ?? ''; if (window.__faces?.length && k.includes('_rollWave')) return (window.__faces.shift() - 1) / 6 + 0.01; if (window.__scatter?.length && k.includes('_postWaveCard')) return (window.__scatter.shift() - 1) / 6 + 0.01; return window.__random.call(Math); }; } }, { f: faces, s: scatter });

test.describe('rockets, missiles and their launchers', () => {
  test.describe.configure({ timeout: 480_000 });
  let created = [], old = null, me = null;
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; for (const p of [gm, page]) p.setDefaultTimeout(20_000); await closeDialogs(gm, page); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    old = await gm.evaluate(async s => { const was = game.settings.get(s, 'trackAmmo'); await game.settings.set(s, 'trackAmmo', false); return { was, distance: game.scenes.active.grid.distance, regions: game.scenes.active.regions.map(r => r.id) }; }, SYSTEM);
    const items = await gm.evaluate(async names => { const out = []; for (const n of names) for (const p of game.packs.filter(p => p.metadata.packageName === 'The2ndChumming3e' && p.documentName === 'Item')) { const e = p.index.find(i => i.name === n && ['firearm', 'ammunition'].includes(i.type)); if (e) { const { name, type, system } = (await p.getDocument(e._id)).toObject(); out.push({ name, type, system: { ...system, ...(type === 'firearm' ? { ready: true } : {}) } }); break; } } return out; }, [...Object.keys(FITS), ...new Set(Object.values(FITS).flat())]);
    expect(items).toHaveLength(9 + 14);
    me = await createTestActor(gm, { name: ME, ownerUserName: 'Player2', x: 300, y: 1200, system: { money: 90000, attributes: { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 5 }, intelligence: { base: 5 }, willpower: { base: 5 } } }, items: [{ name: 'Launch Weapons', type: 'skill', system: { rating: 6, linkedAttribute: 'intelligence' } }, ...items] }); created.push(me.id);
    await page.waitForFunction(i => game.actors.get(i)?.items.size >= 24, me.id);
    await page.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.constructor.name === 'UserConfig') await a.close({ animate: false }); });
  });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await page.evaluate(() => { if (window.__random) Math.random = window.__random; if (window.__place) game.sr3e.SR3EItem._placeBlastTemplate = window.__place; for (const k of ['__random', '__faces', '__scatter', '__place', '__radius']) delete window[k]; for (const a of [...foundry.applications.instances.values()]) if (a.document?.documentName === 'Item') a.close({ animate: false }); }).catch(() => {});
    await closeDialogs(gm, page); await gm.evaluate(async ({ s, o }) => { await game.settings.set(s, 'trackAmmo', o.was); const sc = game.scenes.active; if (sc.grid.distance !== o.distance) await sc.update({ 'grid.distance': o.distance }); await sc.deleteEmbeddedDocuments('Region', sc.regions.filter(r => !o.regions.includes(r.id)).map(r => r.id)); }, { s: SYSTEM, o: old }); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  /** Load `round` in `gun` and fire it at a point `at` metres to the right (or a token's name); `setup` fills the options window; `faces` null = read it and cancel. */
  const fire = async (gm, page, gun, round, { at = 6, setup = null, faces = null, scatter = [1, 1, 1], boom = false } = {}) => {
    await clearChatAll(gm); await page.evaluate(async ({ id, gun, round, at, n }) => { const a = game.actors.get(id), I = game.sr3e.SR3EItem; await a.items.getName(gun).update({ 'system.equippedAmmoId': a.items.getName(round).id, 'system.loadedAmmoType': a.items.getName(round).system.ammoType, 'system.loadedRounds': 1 }); window.__place ??= I._placeBlastTemplate;
      I._placeBlastTemplate = async (_a, radius) => { window.__radius = radius; const g = canvas.dimensions.size, c = t => { const d = canvas.scene.tokens.find(x => x.name === t); return { x: d.x + g / 2, y: d.y + g / 2 }; }; if (typeof at === 'string') return { center: c(at), radius }; const o = c(n); return { center: { x: o.x + at * g / canvas.dimensions.distance, y: o.y }, radius }; }; }, { id: me.id, gun, round, at, n: ME });
    await fireAndForget(page, `await game.actors.get(${JSON.stringify(me.id)}).items.getName(${JSON.stringify(gun)}).rollWeapon();`); const w = titled(page, /AoE Weapon Roll Options/); await w.waitFor(); if (setup) await setup(w);
    const o = { radius: await page.evaluate(() => window.__radius), kinds: await w.locator('#sr-grenade-type option').allInnerTexts(), note: await w.locator('#sr-range-note').innerText(), tn: +(await w.locator('#sr-tn').inputValue()), dmg: await w.locator('#sr-damage').inputValue(), guided: await w.locator('#sr-guidance').count(), vehicles: await w.locator('#sr-missile-vehicle option').allInnerTexts(), text: flat(await w.innerText()) };
    if (!faces) { await press(w.locator('button[data-action="cancel"]')); await expect(w).toBeHidden(); return o; }
    await force(page, faces, scatter); await press(w.locator('button[data-action="roll"]')); const cp = titled(page, /— Combat Pool/); await cp.waitFor(); await cp.locator('input[type=number]').first().fill('0'); await press(cp.locator('.form-footer button, footer button').first());
    if (boom) { const b = page.locator(`${CHAT_LOG} button`, { hasText: '💥' }).last(); await b.waitFor({ state: 'attached' }); await press(b); }
    const m = page.locator(`${CHAT_LOG} .message`, { hasText: /Scattered|Direct hit/ }).last(); await m.waitFor({ state: 'attached' }); o.card = flat(await m.evaluate(e => e.textContent)); await gm.locator(`${CHAT_LOG} .message`, { hasText: /Scattered|Direct hit/ }).last().waitFor({ state: 'attached' }); return o;
  };
  /** What each resist button on the GM's screen carries: name → [Power, Level before staging, ammunition]. */
  const offers = gm => gm.evaluate(() => { const name = ref => (game.actors.get(ref) ?? fromUuidSync(ref))?.name, read = sel => [...document.querySelectorAll(`#chat ${sel}`)].map(b => JSON.parse(b.dataset.payload));
    return Object.fromEntries([...read('.sr-soak-btn').map(p => [name(p.targetActorId), [p.stagedPower, p.net?.baseLevel, p.ammoType]]), ...read('.sr-blast-npc-btn').flatMap(p => p.targets.map(t => [name(t.actorId), [t.power, t.baseLevel, p.ammoType ?? t.ammoType]]))]); });

  test('what each launcher buys, loads and rolls (CC p.28)', async ({ player2 }) => {
    const page = player2.page; const seen = {};
    for (const [gun, rounds] of Object.entries(FITS)) {
      const it = await page.evaluate(async ({ id, gun }) => { const i = game.actors.get(id).items.getName(gun); await i.sheet.render(true); for (let k = 0; k < 50 && !i.sheet.element?.querySelector('[data-action="buyAmmo"]'); k++) await new Promise(r => setTimeout(r, 100)); i.sheet.element.querySelector('[data-action="buyAmmo"]').click(); return [i.system.category, /Launch Weapons/.test(i.system.description)]; }, { id: me.id, gun });
      expect(it, gun).toEqual(['MisLn', true]);
      const d = page.locator('.application.dialog').filter({ has: page.locator('#sr-buy-hits') }).last(); await d.waitFor(); await d.locator('.sr-buy-hit').first().waitFor({ state: 'attached', timeout: 40_000 }); await page.waitForTimeout(300);
      const buys = await d.evaluate(e => [...e.querySelectorAll('.sr-buy-hit')].map(b => b.textContent.replace(/\s+/g, ' ').split(' · ')[0].trim())); await closeDialogs(page); await page.evaluate(({ id, gun }) => game.actors.get(id).items.getName(gun).sheet.close({ animate: false }), { id: me.id, gun });
      await fireAndForget(page, `await game.actors.get(${JSON.stringify(me.id)}).items.getName(${JSON.stringify(gun)}).reload();`); const r = titled(page, /— Reload/); await r.waitFor(); const loads = await r.locator('#reload-select option').evaluateAll(l => l.map(o => game.actors.contents.flatMap(a => [...a.items]).find(i => i.id === o.value)?.name)); await press(r.locator('button[data-action="cancel"]')); await expect(r).toBeHidden();
      seen[gun] = [buys, loads]; expect.soft([...buys].sort(), `${gun} buys`).toEqual([...rounds].sort()); expect.soft([...loads].sort(), `${gun} loads`).toEqual([...rounds].sort());
    }
    console.log('LISTS', JSON.stringify(seen));
    const cc = await page.evaluate(async () => { const p = game.packs.get('The2ndChumming3e.sr3e-cc-ammunition'); return (await p.getDocuments()).filter(d => d.system.gunClass === 'MisLn').map(d => [d.name, d.system.damage, d.system.blast, d.system.weight, d.system.availability, d.system.cost, d.system.legality]); }); console.log('PACK', JSON.stringify(cc)); expect(cc).toHaveLength(8); expect(cc.every(r => r.every(v => v !== '' && v != null))).toBe(true); expect(cc.find(r => /Arbelast/.test(r[0]))).toEqual(['Arbelast II MAW Rocket', '15D', '-1/.5m', expect.anything(), '8/48 hrs', 900, '1-J']);
  });

  test('an AV rocket at a person: the blast is no AV round, so Ballistic 6 stays 6 (SR3 p.120, CC p.36)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page, foe = await createTestActor(gm, { name: FOE, type: 'npc', ownerUserName: 'Player3', x: 1000, y: 1200, system: { attributes: { body: { base: 6 }, willpower: { base: 5 } } }, items: [{ name: 'Test Vest', type: 'armor', system: { ballistic: 6, impact: 4 } }] }); created.push(foe.id); await gm.evaluate(i => game.actors.get(i).items.contents[0].setFlag('The2ndChumming3e', 'worn', true), foe.id); await page.waitForTimeout(800);
    await fire(gm, page, 'IWS Multi-Launcher', CORE[3], { at: FOE, faces: [5, 5, 5, 5, 5, 5] }); console.log('ZBLAST', JSON.stringify(await offers(gm)));
    const batch = gm.locator(`${CHAT_LOG} .sr-blast-npc-btn`).last(); await press(await batch.count() ? batch : gm.locator(`${CHAT_LOG} .sr-soak-btn`).last()); await gm.waitForTimeout(2500); const t = flat(await gm.locator(`${CHAT_LOG} .message`).last().evaluate(e => e.textContent)); console.log('ZSOAK', t); expect(t).toMatch(/Ballistic \(6\)|Ballistic 6/); expect(t).not.toMatch(/CC p\.36/);
  });

  test('the range row, halved for the Briefcase Rocket, and the minimum range (SR3 p.111, SotA2064 p.34)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const near = {}; for (const [gun, round, at] of [['IWS Multi-Launcher', CORE[5], 15], ['IWS Multi-Launcher', CORE[5], 20], ['Briefcase Rocket', LAW[0], 9], ['Briefcase Rocket', LAW[0], 10]]) near[`${gun} ${at}`] = (await fire(gm, page, gun, round, { at })).text.match(/Under \d+ m/)?.[0] ?? '-'; console.log('NEAR', JSON.stringify(near));
    expect(near).toEqual({ 'IWS Multi-Launcher 15': 'Under 20 m', 'IWS Multi-Launcher 20': '-', 'Briefcase Rocket 9': 'Under 10 m', 'Briefcase Rocket 10': '-' });
    await gm.evaluate(() => game.scenes.active.update({ 'grid.distance': 100 })); await page.waitForFunction(() => canvas.ready && canvas.dimensions.distance === 100); await page.waitForTimeout(1500); const far = {};
    for (const [gun, round, at] of [['IWS Multi-Launcher', CORE[5], 100], ['IWS Multi-Launcher', CORE[5], 400], ['IWS Multi-Launcher', CORE[5], 1200], ['IWS Multi-Launcher', CORE[5], 1300], ['Briefcase Rocket', LAW[0], 200], ['Briefcase Rocket', LAW[0], 600], ['Briefcase Rocket', LAW[0], 700]]) { const o = await fire(gm, page, gun, round, { at }); far[`${gun} ${at}`] = `${o.note.match(/Short|Medium|Long|Beyond Extreme|Extreme/)[0]} ${o.tn}`; expect(o.kinds).toHaveLength(1); } console.log('FAR', JSON.stringify(far));
    expect(far).toEqual({ 'IWS Multi-Launcher 100': 'Short 4', 'IWS Multi-Launcher 400': 'Medium 5', 'IWS Multi-Launcher 1200': 'Long 6', 'IWS Multi-Launcher 1300': 'Extreme 9', 'Briefcase Rocket 200': 'Medium 5', 'Briefcase Rocket 600': 'Long 6', 'Briefcase Rocket 700': 'Extreme 9' });
  });

  test('missiles at a vehicle, what a van and a person resist, every named round (SR3 pp.120, 149; CC p.28)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const attributes = { body: { base: 6, value: 6 }, armor: { base: 6, value: 6 }, sig: { base: 3, value: 3 } };
    created.push((await createTestActor(gm, { name: VAN, type: 'vehicle', x: 900, y: 1200, system: { attributes } })).id, (await createTestActor(gm, { name: FOE, type: 'npc', x: 1000, y: 1200, system: { attributes: { body: { base: 6 }, willpower: { base: 5 } } } })).id); await page.waitForTimeout(800);
    const hits = [5, 5, 5, 5, 5, 5];
    // HE missile: +3 dice; the van is offered at its Signature, +2 in a city; the dice can be left out.
    let o = await fire(gm, page, 'IWS Multi-Launcher', CORE[4], { at: VAN, faces: hits, setup: async w => { const v = w.locator('#sr-missile-vehicle'); await v.selectOption({ index: 1 }); expect(await w.locator('#sr-tn').inputValue()).toBe('3'); await w.locator('#sr-missile-urban').check(); expect(await w.locator('#sr-tn').inputValue()).toBe('5'); await w.locator('#sr-missile-urban').uncheck(); } }); console.log('HEM', JSON.stringify(o)); expect(o.vehicles.join()).toContain(`${VAN} (Signature 3)`); expect(o.radius).toBe(16); expect(o.dmg).toBe('16D'); expect(o.card).toMatch(/9 dice vs TN 3|3 missile Intelligence/); expect(o.card).toMatch(/16D missile — 6 hits/); expect(o.card).toMatch(/2m − 9m = 0/); expect(o.card).toMatch(/Combat Phase 1 of the last Initiative Pass/); let r = await offers(gm); console.log('WHO', JSON.stringify(r)); expect(r[VAN].slice(0, 2)).toEqual([8, 'S']); expect(r[FOE].slice(0, 2)).toEqual([15, 'D']);
    o = await fire(gm, page, 'IWS Multi-Launcher', CORE[4], { at: VAN, faces: hits, setup: w => w.locator('#sr-guidance').uncheck() }); expect(o.card).not.toMatch(/missile Intelligence/);
    // A rocket has neither row.
    o = await fire(gm, page, 'IWS Multi-Launcher', CORE[5], { at: VAN, faces: hits, scatter: [1, 6, 6] }); expect([o.guided, o.vehicles.length, o.radius]).toEqual([0, 0, 16]); expect(o.card).toMatch(/16D rocket/); expect(o.card).toMatch(/Scattered 6m overthrown \(long\) \(\[6\+6\]=12m − 6m\)/);
    // Anti-vehicle: 8 a metre, a two-metre circle; the van keeps Power and Level, its armour halved.
    o = await fire(gm, page, 'IWS Multi-Launcher', CORE[3], { at: VAN, faces: hits }); expect(o.radius).toBe(2); r = await offers(gm); console.log('AV', JSON.stringify(r)); expect(r[VAN]).toEqual([16, 'D', 'antiVehicle']); expect(r[FOE].slice(0, 2)).toEqual([8, 'D']);
    await gm.evaluate(() => [...document.querySelectorAll('#chat .sr-soak-btn')].filter(b => !b.disabled).pop().click()); const roll = gm.locator(`${CHAT_LOG} .sr-soak-roll-btn`).last(); await roll.waitFor({ state: 'attached' }); const soak = flat(await gm.locator(`${CHAT_LOG} .message`).last().evaluate(e => e.textContent)); console.log('SOAK', soak); expect(soak).toMatch(/TN \(Power 16 − Armour\)/); expect(soak).toMatch(/\(3\)/);
    o = await fire(gm, page, 'IWS Multi-Launcher', CORE[3], { at: VAN, faces: [2, 2, 2, 2, 2, 2] }); expect(o.card).toMatch(/do not explode if they miss/);
    o = await fire(gm, page, 'IWS Multi-Launcher', CORE[1], { at: VAN, faces: hits }); r = await offers(gm); console.log('AP', JSON.stringify(r)); expect(o.radius).toBe(8); expect(r[FOE]).toEqual([14, 'D', 'flechette']);

    const LONG = /1 m by 12 m zone behind the launcher takes 12M/, SHORT = /1 m by 10 m zone behind the launcher takes 10M/;
    for (const [gun, round, dmg, radius, brains, raw, exhaust, tn] of [['Arbelast II MAW', FITS['Arbelast II MAW'][0], '15D', 8, 0, 4, LONG, 4], ['Ballista Mis. Launcher', BALLISTA[0], '14D', 2, 0, 2, LONG, 4], ['Ballista Mis. Launcher', BALLISTA[1], '14D', 2, 6, 2, LONG, 4], ['Ballista Mis. Launcher', BALLISTA[2], '14D', 2, 5, 2, LONG, 4], ['Great Dragon ATGM', 'Great Dragon ATGM Missile', '20D', 4, 4, 2, LONG, 4], ['Vogeljager Man Portable', VOGEL[0], '14D', 7, 5, 2, LONG, 4], ['Vogeljager Man Portable', VOGEL[1], '8D', 2, 5, 2, LONG, 8], ['Aztechnology Lasher', CORE[5], '16D', 16, 0, 2, LONG, 4]]) {
      o = await fire(gm, page, gun, round, { at: 8, faces: [2, 2, 2, 2, 2, 2], scatter: [2, 1, 1] }); console.log('ROUND', round, o.radius, o.tn, o.note, '|', o.card.replace(/.*?Launch Weapons/, 'Launch Weapons'));
      expect.soft([o.dmg, o.radius, o.tn], round).toEqual([dmg, radius, tn]); expect.soft(o.card, round).toMatch(exhaust); expect.soft(o.card, round).toContain(`${raw}m − ${brains}m`); expect.soft(o.card).toMatch(/Launch Weapons/); expect.soft(o.guided, round).toBe(brains ? 1 : 0); expect.soft(/designator/.test(o.card), round).toBe(round === BALLISTA[2]); expect.soft(/disposable/.test(o.card), round).toBe(false); if (tn === 8) expect.soft(o.text).toMatch(/This round: \+4/);
      expect.soft(await page.evaluate(({ id, gun }) => !!game.actors.get(id).items.getName(gun).getFlag('The2ndChumming3e', 'spent'), { id: me.id, gun }), gun).toBe(false);
    }
  });

  test('launchers that fire once say so, and ask before firing or loading again (CC p.28)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; let o;
    const LONG = /1 m by 12 m zone behind the launcher takes 12M/, SHORT = /1 m by 10 m zone behind the launcher takes 10M/;
    for (const [gun, round, exhaust, raw] of [['M79B1 LAW', LAW[0], SHORT, 4], ['Briefcase Rocket', LAW[0], SHORT, 4], ['Spike', CORE[5], LONG, 2]]) {
      o = await fire(gm, page, gun, round, { at: 8, faces: gun === 'M79B1 LAW' ? [6, 2, 2, 2, 2, 2, 1] : [2, 2, 2, 2, 2, 2], scatter: [2, 1, 1], ...(gun === 'M79B1 LAW' ? { boom: true, setup: w => w.locator('#sr-tn').fill('8') } : {}) }); console.log('SPENT', gun, o.card); expect(o.card).toMatch(exhaust); expect(o.card).toMatch(/A disposable launcher: spent/); expect(o.card).toContain(raw === 4 ? '[1+1] + 2=4m' : '[1+1]=2m'); 
      const spent = () => page.evaluate(({ id, gun }) => !!game.actors.get(id).items.getName(gun).getFlag('The2ndChumming3e', 'spent'), { id: me.id, gun }); expect(await spent()).toBe(true); const ask = titled(page, /is spent/);
      await fireAndForget(page, `await game.actors.get(${JSON.stringify(me.id)}).items.getName(${JSON.stringify(gun)}).rollWeapon();`); await ask.waitFor(); expect(await ask.innerText()).toMatch(/Fire it anyway\?/); await press(ask.locator('button[data-action="no"]')); await expect(ask).toBeHidden(); expect(await titled(page, /AoE Weapon Roll/).count()).toBe(0); expect(await spent()).toBe(true);
      await fireAndForget(page, `await game.actors.get(${JSON.stringify(me.id)}).items.getName(${JSON.stringify(gun)}).reload();`); await ask.waitFor(); expect(await ask.innerText()).toMatch(/Load it anyway\?/); await press(ask.locator('button[data-action="yes"]')); const rl = titled(page, /— Reload/); await rl.waitFor(); await press(rl.locator('button[data-action="reload"]')); await expect.poll(spent).toBe(false);
    }
  });
});
