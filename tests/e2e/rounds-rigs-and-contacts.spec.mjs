/**
 * Leftovers of LIVE-CHECKS.md §§201, 203, 220, 221, 226, 227, 229: the action pips after a new round, the light a scene gives the GM's window, a lapsed
 * only contact, a raise cancelled, a book's pack hidden, the "Full" Magic Type, a Wu Fa's Spell Points and gifts, Simsense Vertigo and the Control Pool behind the wheel.
 */
import { readFileSync } from 'node:fs';
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, selectTarget } from './foundry.mjs';

const HERO = '__TEST Round Hero', FOE = '__TEST Round Foe', CAR = '__TEST Round Car', SCENE = '__TEST Round Scene';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const skill = (name, rating, linkedAttribute = 'quickness') => ({ name, type: 'skill', system: { rating, linkedAttribute, category: '' } });
const st = n => ({ base: n, value: n });
const attributes = { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 4 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const pistol = { name: 'Test Pistol', type: 'firearm', system: { damage: '9M', category: 'HPist', mode: 'SA', ammunition: '15(c)', loadedAmmoType: 'regular', loadedRounds: 15, ready: true } };

test.describe('rounds, rigs and contacts', () => {
  test.describe.configure({ timeout: 240_000 });
  let gm, page, created = [], combatId = null, was, scene0 = null;
  test.beforeEach(async ({ janitor, player2 }) => {
    gm = janitor.page; page = player2.page; for (const p of [gm, page]) p.setDefaultTimeout(15_000);
    await closeDialogs(page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = []; combatId = null; scene0 = null;
    was = await gm.evaluate(s => ({ gmApprovesTN: game.settings.get(s, 'gmApprovesTN'), allowedBooks: foundry.utils.deepClone(game.settings.get(s, 'allowedBooks')) }), SYSTEM);
  });
  test.afterEach(async () => {
    await closeDialogs(page, gm);
    await gm.evaluate(async ({ s, was, c, scene0, name }) => { for (const [k, v] of Object.entries(was)) if (JSON.stringify(game.settings.get(s, k)) !== JSON.stringify(v)) await game.settings.set(s, k, v); await game.combats.get(c)?.delete();
      await game.sr3e.SR3EVehicleChase.instance?.close(); if (scene0) await game.scenes.get(scene0)?.view(); await game.scenes.getName(name)?.delete(); }, { s: SYSTEM, was, c: combatId, scene0, name: SCENE });
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const make = async o => { const a = await createTestActor(gm, { ownerUserName: null, system: { attributes }, ...o }); created.push(a.id); return a.id; };
  const last = (p, re) => p.locator(`${CHAT_LOG} .message`, { hasText: re }).last();
  const drive = async (p, re) => { const d = p.locator('.application.dialog'), c = last(p, re); await expect.poll(async () => { if (await c.count()) return true; if (await d.count()) await press(d.last().locator('footer button').first()).catch(() => {}); return false; }, { intervals: [500], timeout: 30_000 }).toBe(true); return c; };

  test('a shot and a spell straight after a new round fill the pips on every screen (SR3 p.105)', async () => {
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
    const bolt = await gm.evaluate(async () => { for (const p of game.packs.filter(x => /spells$/.test(x.collection))) { const e = [...await p.getIndex()].find(i => i.name === 'Manabolt'); if (e) { const o = (await p.getDocument(e._id)).toObject(); return { name: o.name, type: o.type, system: o.system }; } } return null; });
    const hero = await make({ name: HERO, ownerUserName: 'Player2', x: 1300, y: 1500, system: { attributes, magicType: 'Full Magician' }, items: [skill('Pistols', 6), skill('Sorcery', 6, 'willpower'), bolt, pistol] }), foe = await make({ name: FOE, x: 1500, y: 1500 });
    combatId = await gm.evaluate(async ids => { const sc = canvas.scene, c = await Combat.create({ scene: sc.id, active: true }); await c.createEmbeddedDocuments('Combatant', ids.map((i, n) => ({ actorId: i, tokenId: sc.tokens.find(t => t.actorId === i).id, sceneId: sc.id, initiative: 9 - n * 5 }))); await c.startCombat(); return c.id; }, [hero, foe]);
    await page.waitForFunction(id => game.combat?.id === id && game.combat.started, combatId);
    const pips = p => p.evaluate(() => [...document.querySelectorAll('#combat .combatant.active .sr3e-pip.on')].map(e => e.className.replace(/sr3e-pip|\bon\b/g, '').trim()).join());
    const newRound = async () => { await gm.evaluate(() => game.combat.nextRound()); await gm.evaluate(async i => { const at = game.combat.turns.findIndex(t => t.actorId === i); if (game.combat.turn !== at) await game.combat.update({ turn: at }); }, hero); await expect.poll(() => page.evaluate(() => game.combat.combatant?.name)).toBe(HERO); };
    await newRound(); expect(await pips(gm)).toBe('');
    await fireAndForget(page, `await game.actors.get('${hero}').items.getName('Test Pistol').rollWeapon();`); await selectTarget(page, FOE); await drive(page, /Test Pistol/);
    for (const p of [gm, page]) await expect.poll(() => pips(p)).toBe('simple'); await closeDialogs(page);
    await newRound(); for (const p of [gm, page]) await expect.poll(() => pips(p), 'a new round starts empty').toBe('');
    await fireAndForget(page, `await game.actors.get('${hero}').items.getName('Manabolt').rollSpell();`); const d = box(page, /— Cast /); await d.waitFor(); await d.locator('#spell-force').fill('3'); await press(d.getByRole('button', { name: /^next$/i })); await selectTarget(page, FOE); await drive(page, /Manabolt/);
    for (const p of [gm, page]) await expect.poll(() => pips(p)).toBe('complex');
  });

  test('the light on the target: nothing offered with token vision off, Full Darkness with it on and no light (SR3 p.112)', async () => {
    scene0 = await gm.evaluate(() => canvas.scene.id); await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'always'), SYSTEM);
    const ids = [await make({ name: HERO, withToken: false, items: [skill('Pistols', 6), pistol] }), await make({ name: FOE, withToken: false })];
    await gm.evaluate(async ({ ids, name }) => { const sc = await Scene.create({ name, width: 1500, height: 1000, padding: 0, grid: { type: 1, size: 50, distance: 1, units: 'm' }, tokenVision: false }); await sc.createEmbeddedDocuments('Token', await Promise.all(ids.map(async (i, n) => (await game.actors.get(i).getTokenDocument({ x: 300 + n * 200, y: 400 })).toObject()))); await sc.view(); }, { ids, name: SCENE });
    const offered = async () => { await gm.waitForFunction(n => canvas.ready && canvas.scene.name === n, SCENE); await fireAndForget(gm, `await game.actors.get('${ids[0]}').items.getName('Test Pistol').rollWeapon();`); await selectTarget(gm, FOE);
      const w = box(gm, /^GM — /); await expect.poll(async () => { if (await w.count()) return true; const d = gm.locator('.application.dialog'); if (await d.count()) await press(d.last().locator('footer button').first()).catch(() => {}); return false; }, { intervals: [500], timeout: 30_000 }).toBe(true);
      const v = await w.locator('select').evaluateAll(l => l.filter(s => [...s.options].some(o => o.value === 'Full Darkness')).map(s => s.value)); await closeDialogs(gm); await closeDialogs(gm); return v; };
    expect(await offered()).toEqual(['']);
    await gm.evaluate(async n => { await game.scenes.getName(n).update({ tokenVision: true, 'environment.globalLight.enabled': false }); }, SCENE); await gm.waitForTimeout(1500);
    expect(await offered()).toEqual(['Full Darkness']);
  });

  test('the only contact lapses: Hung Out to Dry is named and nothing applied; a raise and a drop refused; a book\'s pack hidden (SRComp p.60)', async () => {
    const id = await make({ name: HERO, ownerUserName: 'Player2', system: { attributes, karma: 20, nuyen: 5000 }, items: [{ name: 'Only Ann', type: 'contact', system: { level: 1, archetype: 'Bartender', charisma: 3, intelligence: 3 } }] });
    await gm.evaluate(async i => { const c = game.actors.get(i).items.getName('Only Ann'); await c.sheet.render({ force: true }); }, id);
    await gm.evaluate(async i => { const c = game.actors.get(i).items.getName('Only Ann'); const y = c.system.upkeepYear || new Date(game.time.worldTime * 1000).getUTCFullYear(); await c.update({ 'system.upkeepYear': y - 1 }); }, id);
    const tab = p => p.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'contacts'; await s.render({ force: true }); await new Promise(r => setTimeout(r, 400)); return s.element.textContent.replace(/\s+/g, ' '); }, id);
    for (const p of [gm, page]) { const t = await tab(p); console.log('ZLOST', t.match(/Upkeep \d{4}.{0,420}/)?.[0]); expect(t).toMatch(/Only Ann lapsed/); expect(t).toMatch(/Hung Out to Dry and Bad Reputation/); expect(t).toMatch(/every enemy rises by 1/); }
    const state = () => gm.evaluate(i => { const a = game.actors.get(i); return [a.system.karma, a.items.getName('Only Ann').system.level, a.items.filter(x => x.type === 'edgeflaw').length]; }, id); expect(await state()).toEqual([20, 1, 0]);
    const n = await gm.locator(`${CHAT_LOG} .message`).count(); await gm.evaluate(async i => { const c = game.actors.get(i).items.getName('Only Ann'); await c.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 300)); c.sheet.element.querySelector('[data-action="contactRaise"]').click(); }, id);
    const d = box(gm, /Ann/); await d.waitFor(); await press(d.getByRole('button', { name: /no|cancel/i }).first()); await d.waitFor({ state: 'detached' }); expect(await state()).toEqual([20, 1, 0]); expect(await gm.locator(`${CHAT_LOG} .message`).count()).toBe(n);
    // Its pack leaves the sidebar with the book, and comes back with it.
    const shown = () => gm.evaluate(async () => { const p = game.packs.find(x => /edges-flaws|companion/.test(x.collection) && x.metadata?.flags?.The2ndChumming3e?.sourceBook !== 'cc') ; await ui.compendium.render({ force: true }); await new Promise(r => setTimeout(r, 700)); const li = ui.compendium.element.querySelector(`[data-pack="${p.collection}"]`); return [p.collection, !!li && getComputedStyle(li).display !== 'none']; });
    const before = await shown(); console.log('ZPACK', before); expect(before[1]).toBe(true); await gm.evaluate(s => game.settings.set(s, 'allowedBooks', { ...game.settings.get(s, 'allowedBooks'), comp: false }), SYSTEM); await expect.poll(async () => (await shown())[1]).toBe(false);
    await gm.evaluate(s => game.settings.set(s, 'allowedBooks', { ...game.settings.get(s, 'allowedBooks'), comp: true }), SYSTEM); await expect.poll(async () => (await shown())[1]).toBe(true);
  });

  test('"Full" becomes "Full Magician" on an actor and an unlinked token, others untouched, once (TODO 303)', async () => {
    const r = await gm.evaluate(async () => { const mk = (n, magicType, type = 'character') => Actor.create({ name: `__TEST ${n}`, type, system: { magicType, attributes: { willpower: { base: 5 }, intelligence: { base: 5 }, magic: { base: 6 } } } });
      const full = await mk('Old Full', 'Full'), adept = await mk('Adept', 'Adept'), el = await mk('Elem', 'Elementalist'), none = await mk('None', ''), npc = await mk('Old Token', 'Adept', 'npc');
      const [tok] = await canvas.scene.createEmbeddedDocuments('Token', [{ ...(await npc.getTokenDocument({ x: 1700, y: 1500 })).toObject(), actorLink: false }]); await tok.actor.update({ 'system.magicType': 'Full' });
      const before = [full.system.magicType, tok.actor.system.magicType]; const n = await game.sr3e.SR3EMigrations.force(), now = [full, adept, el, none].map(a => a.system.magicType).concat(tok.actor.system.magicType); const again = await game.sr3e.SR3EMigrations.force();
      await full.sheet.render({ force: true }); full.sheet._activeTab = 'magic'; await full.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 500)); const shown = [...full.sheet.element.querySelectorAll('select')].find(s => /magicType/.test(s.name))?.value; await full.sheet.close({ animate: false });
      return { ids: [full, adept, el, none, npc].map(a => a.id), before, n, now, again, shown, pool: full.system.derived?.spellPool }; });
    created.push(...r.ids); console.log('ZFULL', JSON.stringify(r)); expect(r.before).toEqual(['Full', 'Full']); expect(r.now).toEqual(['Full Magician', 'Adept', 'Elementalist', '', 'Full Magician']); expect(r.again).toBe(0); expect(r.shown).toBe('Full Magician'); expect(r.pool).toBeGreaterThan(0);
  });

  test('a Wu Fa: 35 Spell Points on import, 2:1 for a gift to a free spirit (MitS pp.19, 116; SR3 p.55)', async () => {
    const fx = f => JSON.parse(readFileSync(new URL(`../fixtures/${f}`, import.meta.url), 'utf8'));
    const json = { ...fx('nullsheen-full-export.json'), ...fx('creation-legal.json'), name: '', street_name: '__TEST Wu Fa', raceBonuses: {}, magicalChoice: 'Aspected Magician', magical: true, magicalTradition: { name: 'WuFa', stem: 'Fire' }, attributes: { ...fx('creation-legal.json').attributes, Magic: 6 } };
    await gm.waitForFunction(() => /CreationCheck/.test(game.macros.getName('Import Nullsheen 3e Character json')?.command ?? ''), null, { timeout: 60_000 }); await fireAndForget(gm, 'await game.macros.getName(\'Import Nullsheen 3e Character json\').execute();');
    const area = gm.locator('#sr3json'); await area.fill(JSON.stringify(json)); await press(gm.locator('.application.dialog').filter({ has: area }).getByRole('button', { name: /^import/i })); const c = last(gm, /Creation check/); await c.waitFor({ state: 'attached', timeout: 60_000 });
    const said = flat(await c.evaluate(e => e.textContent)); console.log('ZWUFA', said.slice(0, 1500)); expect(said).toMatch(/Spell Points \d+\/35/);
    const w = await gm.evaluate(async () => { const a = game.actors.getName('__TEST Wu Fa'); await a.update({ 'system.karma': 10 }); return [a.id, a.system.magicType, a.system.magicStem]; }); created.push(w[0]); expect(w.slice(1)).toEqual(['Wu Fa', 'Fire']);
    const sp = await make({ name: FOE, type: 'npc', withToken: false }); await gm.evaluate(({ i, s }) => game.actors.get(i).update({ [`flags.${s}`]: { isSpirit: true, free: true, force: 4, spiritEnergy: 2, spiritTypeKey: 'city_spirit' } }), { i: sp, s: SYSTEM });
    await fireAndForget(gm, `await game.sr3e.SR3ESpiritKarma.donate(game.actors.get('${w[0]}'));`); const d = box(gm, /Give Good Karma/); await d.waitFor(); await d.locator('[data-k="spirit"]').selectOption(sp); await d.locator('[data-k="gift"]').fill('3'); await d.locator('[data-k="gift"]').dispatchEvent('input');
    await expect(d).toContainText(/Ratio 2:1 — you pay 6 Karma/); await press(d.locator('button[data-action="ok"]')); await expect.poll(() => gm.evaluate(({ a, s, k }) => [game.actors.get(a).system.karma, game.actors.get(s).getFlag(k, 'spiritKarma')], { a: w[0], s: sp, k: SYSTEM })).toEqual([4, 3]);
  });

  test('Simsense Vertigo jumped in, by remote and in a chase; the Control Pool caps at the Bike skill (SRComp p.25; SR3 pp.44, 134)', async () => {
    const hero = await make({ name: HERO, ownerUserName: 'Player2', items: [skill('Bike', 3, 'reaction'), { name: 'Vehicle Control Rig [2]', type: 'cyberware', system: { rating: 2, essenceCost: 3 } }] });
    const car = await make({ name: CAR, type: 'vehicle', ownerUserName: 'Player2', withToken: false, system: { vehicleType: 'motorcycle', driverActorId: hero, controlMode: 'vcr', attributes: { handling: st(3), handlingOffRoad: st(5), speed: st(120), accel: st(10), body: st(2), armor: st(0), sig: st(2), pilot: st(1) } } });
    const jump = await page.evaluate(async ({ hero, car }) => { const { EdgesFlaws } = await import('/systems/The2ndChumming3e/scripts/data/edges-flaws.mjs'); const a = game.actors.get(hero), v = game.actors.get(car); await game.sr3e.SR3EEdgesFlaws.add(a, EdgesFlaws.entry('simsense-vertigo'), {}); const f = a.items.find(i => i.type === 'edgeflaw'), out = {};
      for (const on of [false, true]) { await f.update({ 'system.active': on }); for (const m of ['vcr', 'rcd']) { await v.update({ 'system.controlMode': m }); await v.rollInitiative(); await new Promise(r => setTimeout(r, 300)); const d = document.createElement('div'); d.innerHTML = game.messages.contents.at(-1).content; out[`${m} ${on}`] = d.querySelector('.sr-roll-meta').textContent.replace(/\s+/g, ' ').trim(); } }
      return out; }, { hero, car });
    console.log('ZVERT', JSON.stringify(jump)); const base = t => Number(t.match(/= (\d+) base/)[1]);
    for (const m of ['vcr', 'rcd']) { expect(jump[`${m} false`]).not.toMatch(/Vertigo/); expect(jump[`${m} true`]).toMatch(/-1 Simsense Vertigo -1 \(SRComp p\.25\)/); expect(base(jump[`${m} true`])).toBe(base(jump[`${m} false`]) - 1); }
    await gm.evaluate(async ({ hero, car }) => { await game.actors.get(car).update({ 'system.controlMode': 'vcr' }); const c = game.sr3e.SR3EVehicleChase.open(); c._participants.length = 0; c._addParticipant(); Object.assign(c._participants[0], { vehicleActorId: car, driverActorId: hero, passengerActorIds: [] }); await c._rollInitiative(c._participants[0].id); }, { hero, car });
    const row = gm.locator('#chat .chase-init-row').first(); await row.waitFor({ state: 'attached' }); const t = flat(await row.evaluate(e => e.textContent)); console.log('ZCHASE', t); expect(t).toMatch(/Vertigo -1 \(SRComp p\.25\)/); await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance?.close());
    await fireAndForget(page, `const { SR3EVehicleSheet } = await import('/systems/The2ndChumming3e/scripts/sheets/SR3EVehicleSheet.js'); await SR3EVehicleSheet.runDrivingTest(game.actors.getName('${CAR}'));`); const d = box(page, /Driving Test/); await d.waitFor(); const said = flat(await d.innerText()), pool = () => d.locator('#drv-pool').inputValue(); console.log('ZDRIVE', said.slice(0, 700)); expect(said).toMatch(/Bike 3/); expect(said).toMatch(/up to 3 on this test when rigging/);
    const plain = Number(await pool()); await d.locator('#drv-rigger').selectOption('-2'); await expect.poll(async () => Number(await pool())).toBe(6); expect(plain).toBeLessThan(6);
  });

  test('a Shadowland search says how long it takes; a summoning with no GM connected says so (SRComp p.66)', async () => {
    const id = await make({ name: HERO, ownerUserName: 'Player2', x: 1300, y: 1500, system: { attributes, magicType: 'Full Magician' }, items: [{ ...skill('Etiquette', 6, 'charisma'), system: { rating: 6, linkedAttribute: 'charisma', category: '', specialisations: [{ name: 'Matrix', level: 2 }] } }] });
    await fireAndForget(gm, `const { SR3ELegwork } = await import('/systems/The2ndChumming3e/scripts/SR3ELegwork.js'); await SR3ELegwork.open();`); const d = box(gm, /Legwork/); await d.waitFor(); await d.locator('#lw-actor').selectOption({ label: HERO }); await d.locator('input[name="lw-mode"][value="matrix"]').check();
    await d.locator('#lw-comp').evaluate(e => { e.open = true; }); await d.locator('#lw-shadow').check(); await press(d.locator('footer button, .form-footer button').first());
    const c = last(gm, /Shadowland: -2 TN/); await expect.poll(async () => { await gm.evaluate(() => document.querySelector('#chat .sr-explode-btn:not([disabled])')?.click()); return c.count(); }).toBeGreaterThan(0); const t = flat(await c.evaluate(e => e.textContent)); console.log('ZDAYS', t.slice(0, 700)); expect(t).toMatch(/3D6 days by line command, 1D6 days by tortoise or 2D6 hours by cyberdeck \(SRComp p\.66\)/);
    // The player's client is told there is no GM; nothing appears.
    const r = await page.evaluate(async i => { const said = [], u = game.users, was = {}; for (const k of ['info', 'warn', 'error']) { was[k] = ui.notifications[k]; ui.notifications[k] = m => { said.push(String(m)); }; }
      Object.defineProperty(u, 'activeGM', { configurable: true, get: () => null }); const n = game.actors.size; try { await game.sr3e.SR3ESpiritSummoning.confirmSummoning({ conjurerActorId: i, spiritTypeKey: 'city_spirit', force: 4, services: 1 }); } catch (e) { said.push(`THROWN ${e}`); } finally { delete u.activeGM; Object.assign(ui.notifications, was); } return { said, grew: game.actors.size - n, back: !!game.users.activeGM }; }, id);
    console.log('ZNOGM', JSON.stringify(r)); expect(r.said.join(' ')).toMatch(/is a GM connected/i); expect(r.grew).toBe(0); expect(r.back).toBe(true);
  });
});
