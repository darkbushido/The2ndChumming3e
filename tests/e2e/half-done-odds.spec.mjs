/**
 * The missing halves of checks other specs started — LIVE-CHECKS.md: the Spell Pool limit on Dispelling (SR3 p.180), Daredevil's two warnings (SRComp p.29), what a Nullsheen
 * export leaves out, a gun over its FCU (CC p.80), integral mods after a reload, a vehicle gun cancelled mid-turn (SR3 p.153), an Interception that hurts (SR3 p.108),
 * and a Permanent spell split after Spell Defense (SR3 pp.178, 183).
 */
import { readFileSync } from 'node:fs';
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';
import { packRef, giveItems, install, itemNames, recordNotes, notes } from './mods.mjs';

const HERO = '__TEST Half Hero', FOE = '__TEST Half Foe', GUNS = ['sr3e-sr3-firearms', 'sr3e-cc-firearms'], GEAR = ['sr3e-sr3-gear', 'sr3e-cc-gear'];
const flat = s => s.replace(/\s+/g, ' ').trim(), press = loc => loc.evaluate(e => e.click());
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const skill = (name, rating, linkedAttribute = 'willpower') => ({ name, type: 'skill', system: { rating, linkedAttribute, category: 'Active' } });
const attributes = { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 5 }, charisma: { base: 6 }, intelligence: { base: 6 }, willpower: { base: 6 }, magic: { base: 6 }, essence: { base: 6 } };

test.describe('the missing halves', () => {
  test.describe.configure({ timeout: 120_000 });
  let created = [], gm, page, other, combatId = null, was;
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    gm = janitor.page; page = player2.page; other = player3.page; combatId = null; created = [];
    for (const p of [gm, page, other]) p.setDefaultTimeout(15_000);
    await closeDialogs(page, other, gm); await clearChatAll(gm); await sweepTestActors(gm); was = await gm.evaluate(s => game.settings.get(s, 'gmApprovesTN'), SYSTEM);
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
  });
  test.afterEach(async () => {
    await dice(null); await closeDialogs(page, other, gm); await gm.evaluate(async ({ c, s, w }) => { await game.combats.get(c)?.delete(); await game.settings.set(s, 'gmApprovesTN', w); }, { c: combatId, s: SYSTEM, w: was });
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const dice = face => Promise.all([gm, page, other].map(p => p.evaluate(f => { const proto = game.sr3e.SR3EActor.prototype; globalThis.__trueWave ??= proto._rollWave;
    proto._rollWave = f ? function (...a) { const r = Math.random; Math.random = () => (f - 0.5) / 6; try { return globalThis.__trueWave.apply(this, a); } finally { Math.random = r; } } : globalThis.__trueWave; }, face)));
  const make = async spec => { const a = await createTestActor(gm, { y: 1700, ...spec, system: { attributes, ...(spec.system ?? {}) } }); created.push(a.id); await page.waitForFunction(i => !!game.actors.get(i), a.id); return a; };
  const msg = (p, re) => p.locator(`${CHAT_LOG} .message`, { hasText: re }).last();
  const fight = async rows => { combatId = await gm.evaluate(async rows => { const s = game.scenes.active, c = await Combat.create({ scene: s.id, active: true });
    await c.createEmbeddedDocuments('Combatant', rows.map(([a, initiative]) => ({ actorId: a.id, tokenId: a.tokenId, sceneId: s.id, initiative }))); await c.startCombat(); return c.id; }, rows); await page.waitForFunction(i => game.combats.get(i)?.combatant, combatId); };
  const log = () => gm.evaluate(i => game.sr3e.SR3EActionLedger.ledgerOf(game.combats.get(i).combatant).log.map(e => e.action), combatId);
  const said = async p => (await notes(p)).map(n => `${n.kind}: ${n.msg}`).join('\n');

  test('Dispelling takes no more Spell Pool dice than the Sorcery dice (SR3 p.180)', async () => {
    const a = await make({ name: HERO, ownerUserName: 'Player2', x: 1500, system: { magicType: 'Full Magician' }, items: [skill('Sorcery', 2)] });
    await fireAndForget(page, `await game.actors.get('${a.id}').rollDispel();`); let d = box(page, /Dispel Spell/); await d.waitFor(); await press(d.locator('button[data-action="confirm"]'));
    d = box(page, /Spell Pool \(Dispel\)/); await d.waitFor(); const f = d.locator('#dispel-spell-dice'); expect(await f.getAttribute('max')).toBe('2'); await f.fill('5'); await press(d.locator('button[data-action="confirm"]'));
    await expect.poll(() => gm.evaluate(i => game.actors.get(i).system.spellPoolSpent, a.id)).toBe(2); const c = msg(page, /Dispel \[F4\]/); await c.waitFor({ state: 'attached' }); console.log('ZDISPEL', flat(await c.innerText()).slice(0, 300)); expect(flat(await c.innerText())).toMatch(/\b4 ?(dice|d6)/i);
  });

  test('taking Daredevil back warns on a cleared box and on an empty Pool (SRComp p.29)', async () => {
    const a = await make({ name: HERO, ownerUserName: 'Player2', x: 1500, system: { karmaPool: 2 } }); await gm.evaluate(async i => { const { EdgesFlaws } = await import('/systems/The2ndChumming3e/scripts/data/edges-flaws.mjs'); await game.sr3e.SR3EEdgesFlaws.add(game.actors.get(i), EdgesFlaws.entry('daredevil'), {}); }, a.id);
    const edge = 'game.actors.get(i).items.find(x => /^Daredevil/.test(x.name))', pool = () => gm.evaluate(i => game.actors.get(i).system.karmaPool, a.id); await recordNotes(gm);
    const grant = async () => { await clearChatAll(gm); await page.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'edges'; await s.render({ force: true }); }, a.id); await page.waitForTimeout(700); await page.evaluate(i => [...game.actors.get(i).sheet.element.querySelectorAll('.tab[data-tab="edges"] button, .tab[data-tab="edges"] a')].find(b => /Use the point/.test(b.textContent)).click(), a.id);
      const add = gm.locator(`${CHAT_LOG} .sr-edgeflaw-btn`, { hasText: /Add 1 Karma Pool/ }).last(); await add.waitFor({ state: 'attached' }); await press(add); const back = gm.locator(`${CHAT_LOG} .sr-edgeflaw-btn`, { hasText: /Take the point back/ }).last(); await back.waitFor({ state: 'attached' }); return back; };
    let back = await grant(); expect(await pool()).toBe(3); await gm.evaluate(`(async i => { await ${edge}.update({ 'system.active': false }, { sr3eDaredevil: true }); })('${a.id}')`); await press(back); await expect.poll(() => said(gm)).toMatch(/not marked used, so there is nothing to take back/); expect(await pool()).toBe(3);
    back = await grant(); await gm.evaluate(i => game.actors.get(i).update({ 'system.karmaPool': 0 }), a.id); await press(back); await expect.poll(() => said(gm)).toMatch(/Karma Pool is already empty/); expect([await pool(), await gm.evaluate(`(i => ${edge}.system.active)('${a.id}')`)]).toEqual([0, true]);
  });

  test('a Nullsheen export names what it leaves out, and skips a vehicle the player cannot see or does not drive', async () => {
    const a = await make({ name: HERO, ownerUserName: 'Player2', x: 1500, items: [{ name: 'Test Deck', type: 'cyberdeck', system: {} }] }), f = await make({ name: FOE, type: 'npc', x: 1600 });
    const car = (name, driver, own) => gm.evaluate(async ({ name, driver, own }) => (await Actor.create({ name, type: 'vehicle', ownership: { default: own }, system: { vehicleType: 'car', driverActorId: driver }, items: [{ name: `Gun of ${name}`, type: 'vehicleweapon', system: {} }] })).id, { name, driver, own });
    created.push(await car('__TEST Seen Car', a.id, 2), await car('__TEST Hidden Car', a.id, 0), await car('__TEST Their Car', f.id, 2)); await page.waitForFunction(i => !!game.actors.get(i), created.at(-1)); await recordNotes(page);
    const [file] = await Promise.all([page.waitForEvent('download'), page.evaluate(i => { const s = game.actors.get(i).sheet, h = s.options.actions.exportNullsheen; return (h.handler ?? h).call(s); }, a.id)]); const json = JSON.parse(readFileSync(await file.path(), 'utf8'));
    expect(json.vehicles.map(v => v.name ?? v.Name)).toEqual(['__TEST Seen Car']); const n = await said(page); console.log('ZEXPORT', n); expect(n).toMatch(/warn: Not exported — Nullsheen has no place for: .*Test Deck \(cyberdeck\)/); expect(n).toMatch(/__TEST Seen Car: Gun of __TEST Seen Car/); expect(n).not.toMatch(/Hidden|Their/);
  });

  test('over its FCU the 🔧 tooltip says so; an integral mod taken out stays out after a reload (CC p.80)', async () => {
    const a = await make({ name: HERO, ownerUserName: 'Player2', x: 1500, items: [skill('Submachine Guns', 6, 'quickness')] }); await recordNotes(page);
    const [smg] = await giveItems(page, HERO, [(await packRef(page, GUNS, 'Uzi III')).uuid]); const tip = async id => { await page.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'combat'; await s.render({ force: true }); }, a.id); await page.waitForTimeout(600); return page.evaluate(({ i, id }) => [...game.actors.get(i).sheet.element.querySelectorAll('.sr-mod-count')].find(c => c.closest(`[data-item-id="${id}"]`) || c.parentElement.querySelector(`[data-item-id="${id}"]`))?.dataset.tooltip ?? null, { i: a.id, id }); };
    const vent = async n => { const [v] = await giveItems(page, HERO, [(await packRef(page, GEAR, 'Gas Vent (Weapon)')).uuid]); await page.evaluate(({ i, v, n }) => game.actors.get(i).items.get(v).update({ 'system.rating': n }), { i: a.id, v, n }); await install(page, HERO, smg, `Actor.${a.id}.Item.${v}`); };
    await vent(3); await page.waitForTimeout(800); const one = await tip(smg); await vent(4); await page.waitForTimeout(800); const two = await tip(smg); console.log('ZFCU', one, '||', two); expect(one).toMatch(/FCU [\d.]+ used · [\d.]+ left of 1\.5(?! ⚠)/); expect(two).toMatch(/FCU [\d.]+ used · .* of 1\.5 ⚠ over/);
    for (const [gun, mod, how, warning] of [['Colt Cobra TZ-115', 'Laser Sight (Weapon)', '.sr-mod-out', /laser-sight flag still includes it/], ['Colt Cobra TZ-110', 'Gas Vent (Weapon)', '.sr-mod-remove', /RC still includes it/]]) {
      const [id] = await giveItems(page, HERO, [(await packRef(page, GUNS, gun)).uuid]), has = () => page.evaluate(({ i, id, mod }) => game.actors.get(i).items.get(id).system.installed.some(m => m.name === mod), { i: a.id, id, mod }); expect(await has()).toBe(true); await recordNotes(page);
      const dom = await page.evaluate(async ({ i, id }) => { const s = game.actors.get(i).items.get(id).sheet; await s.render({ force: true }); return s.element.id; }, { i: a.id, id }); await press(page.locator(`[id="${dom}"] .sr-mod-row`).filter({ hasText: mod }).locator(how)); if (how === '.sr-mod-remove') { const sure = box(page, /Remove mod/); await sure.waitFor(); await press(sure.locator('button[data-action="yes"]')); }
      await expect.poll(has).toBe(false); await page.waitForTimeout(500); expect(await said(page)).toMatch(warning); if (how === '.sr-mod-out') { await expect.poll(() => itemNames(page, HERO)).toContain(mod); expect(await page.evaluate(({ i, mod }) => game.actors.get(i).items.getName(mod).flags.The2ndChumming3e ?? {}, { i: a.id, mod }), 'no longer integral').not.toHaveProperty('integral'); }
    }
    await page.reload(); await page.waitForFunction(() => window.game?.ready === true, null, { timeout: 60_000 }); expect(await page.evaluate(i => game.actors.get(i).items.filter(x => /TZ-11/.test(x.name)).flatMap(x => x.system.installed.map(m => m.name)).filter(m => /Gas Vent|Laser/.test(m)), a.id)).toEqual([]);
  });

  test('a vehicle\'s gun cancelled at the recoil window charges no action; fired, it does (SR3 p.153)', async () => {
    const a = await make({ name: HERO, ownerUserName: 'Player2', x: 1500, items: [skill('Gunnery', 5, 'intelligence')] }), f = await make({ name: FOE, type: 'npc', x: 1700 });
    const gun = await gm.evaluate(async () => { for (const p of game.packs.filter(x => /vehicle-weapons$/.test(x.collection))) { const e = (await p.getIndex()).find(i => i.name.startsWith('Ares Vengeance Minigun')); if (e) { const o = (await p.getDocument(e._id)).toObject(); return { name: 'Test Minigun', type: o.type, system: o.system }; } } });
    const st = v => ({ base: v, value: v }), car = await createTestActor(gm, { name: '__TEST Half Car', type: 'vehicle', ownerUserName: 'Player2', x: 1300, y: 1700, items: [gun], system: { vehicleType: 'car', driverActorId: a.id, attributes: { handling: st(3), speed: st(100), accel: st(10), body: st(4), armor: st(0), sig: st(4), pilot: st(0), autonav: st(0), sensor: st(0) } } }); created.push(car.id);
    await fight([[a, 20], [f, 5]]); const pull = async () => { await fireAndForget(page, `await game.actors.get('${car.id}').items.getName('Test Minigun').rollVehicleWeapon();`); await selectTarget(page, FOE); const m = box(page, /Fire Mode & Recoil/); await m.waitFor(); return m; };
    let m = await pull(); await press(m.locator('footer button[data-action="cancel"], .form-footer button[data-action="cancel"]')); await page.waitForTimeout(1200); expect(await log()).toEqual([]); expect(await gm.evaluate(i => game.actors.get(i).system.roundsFiredThisPhase ?? 0, car.id)).toBe(0);
    m = await pull(); await press(m.locator('footer button, .form-footer button').first()); const o = box(page, /Attack Options/); await o.waitFor(); await press(o.locator('footer button, .form-footer button').first()); const pool = box(page, /Pool/); for (let i = 0; i < 40 && !(await log()).length; i++) { if (await pool.isVisible()) await press(pool.locator('footer button, .form-footer button').first()).catch(() => {}); await page.waitForTimeout(250); } const l = await log(); console.log('ZLEDGER', l); expect(l.length).toBeGreaterThan(0);
  });

  test('an Interception that hurts leaves the runner where they are, and says the move stops (SR3 p.108)', async () => {
    const a = await make({ name: HERO, ownerUserName: 'Player2', x: 1500, items: [skill('Edged Weapons', 10, 'strength'), { name: 'Knife', type: 'melee', system: { damage: '(STR+2)M', category: 'EDG', reach: 0 } }] }), f = await make({ name: FOE, ownerUserName: 'Player3', x: 1600, items: [skill('Unarmed Combat', 1, 'strength')] });
    await gm.evaluate(i => game.actors.get(i).items.getName('Knife').update({ 'system.ready': true }), a.id); await fight([[f, 20], [a, 5]]); const at = () => gm.evaluate(t => { const k = game.scenes.active.tokens.get(t); return [k.x, k.y]; }, f.tokenId), start = await at();
    await fireAndForget(page, `const a = game.actors.get('${a.id}'); await a.sheet.options.actions.interceptPasser.call({ actor: a }, null, {});`); await selectTarget(page, FOE); const d = box(page, /Interception — Full Defense/); await d.waitFor(); await press(d.locator('button[data-action="no"]'));
    const c = page.locator(`${CHAT_LOG} [data-twocorner="melee"]`).last(); await c.waitFor({ state: 'attached' }); expect(flat(await c.innerText())).toMatch(/Damage taken stops the move/); await dice(5); await press(page.locator(`${CHAT_LOG} .sr-corner-submit-btn[data-role="attacker"]`).last()); await page.waitForTimeout(500); await press(other.locator(`${CHAT_LOG} .sr-corner-submit-btn[data-role="defender"]`).last());
    const soak = other.locator(`${CHAT_LOG} .sr-soak-btn, ${CHAT_LOG} .sr-melee-soak-btn`).last(); await soak.waitFor({ state: 'attached' }); console.log('ZHIT', flat(await other.locator(`${CHAT_LOG} .message`).last().innerText()).slice(0, 400)); await gm.evaluate(i => game.actors.get(i).update({ 'system.wounds.physical.value': 6 }), f.id); await other.waitForTimeout(800); expect(await at(), 'the token stays').toEqual(start);
    await gm.evaluate(t => game.scenes.active.tokens.get(t).update({ x: 1900 }, { animate: false }), f.tokenId); expect((await at())[0], 'and the GM still moves it').toBe(1900);
  });

  test('a Permanent spell with a Spell Defense mage: the split comes after the defence (SR3 pp.178, 183)', async () => {
    const heal = await gm.evaluate(async () => { for (const p of game.packs.filter(x => x.metadata.type === 'Item' && /spells/.test(x.collection))) for (const e of await p.getIndex({ fields: ['system.duration'] })) if (e.type === 'spell' && /^P/i.test(e.system?.duration ?? '') && !/heal|treat|antidote|detox|cure/i.test(e.name) && /shape|mana|petrify|fashion|makeover|alter memory|mutate/i.test(e.name)) { const o = (await p.getDocument(e._id)).toObject(); return { name: o.name, type: o.type, system: o.system }; } return null; }); console.log('ZSPELL', heal?.name, heal?.system.duration);
    const a = await make({ name: HERO, ownerUserName: 'Player2', x: 1500, system: { magicType: 'Full Magician' } }), f = await make({ name: FOE, ownerUserName: 'Player3', x: 1600, system: { magicType: 'Full Magician', spellDefensePool: 2 }, items: [skill('Sorcery', 4)] });
    await gm.evaluate(i => game.actors.get(i).update({ 'system.spellDefensePool': 2, 'system.spellDefenseSubjects': [i] }), f.id); await dice(5);
    const sc = { attackerActorId: a.id, targetActorIds: [f.id], spellName: heal.name, duration: heal.system.duration, castSuccesses: 4, hitsByTarget: { [f.id]: 4 }, rawDamage: '', noDamage: true, resistAttr: 'willpower', drainForce: 4 }; await page.evaluate(sc => game.sr3e.SR3EActor.postSpellDefenseCard({ currentSuccesses: 4, sc, force: 4 }), sc);
    const aside = page.locator(`${CHAT_LOG} .sr-setaside-btn`), guard = other.locator(`${CHAT_LOG} .sr-spell-defense-btn`).last(); await guard.waitFor({ state: 'attached' }); await page.waitForTimeout(500); expect(await aside.count(), 'not before the defence').toBe(0); await press(guard); const use = box(other, /Spell Defense/); await use.waitFor(); await press(use.locator('button[data-action="roll"]')); await aside.last().waitFor({ state: 'attached' }); const t = await aside.last().innerText(); console.log('ZASIDE', t); expect(t).toMatch(/0–2/);
    await press(aside.last()); const w = box(page, /successes on time/); await w.waitFor(); await w.locator('#sa-n').fill('1'); await press(w.getByRole('button', { name: /confirm/i })); const c = msg(page, /1 set aside/); await c.waitFor({ state: 'attached' }); console.log('ZSPLIT', flat(await c.innerText())); expect(flat(await c.innerText())).toMatch(/1 success for the effect/);
  });
});
