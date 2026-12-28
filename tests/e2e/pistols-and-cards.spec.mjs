/**
 * Machine pistols, a pistol beside its Build/Repair skill, a frame's FCU, boats in a chase, cards that stay open, the visible-threat badge —
 * LIVE-CHECKS.md (Open combat steps, §9, §25, §100, §199, §266). Player2 fires; the GM runs the rest.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const HERO = '__TEST Gunman', FOE = '__TEST Paper Target';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating, more = {}) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'quickness', category: 'Combat skills', ...more } });
const attributes = { body: { base: 5 }, quickness: { base: 4 }, strength: { base: 5 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 } };

test.describe('pistols and cards', () => {
  test.describe.configure({ timeout: 150_000 });
  let gm, page, created = [], was;
  test.beforeEach(async ({ janitor, player2 }) => { gm = janitor.page; page = player2.page; for (const p of [gm, page]) p.setDefaultTimeout(12_000); await closeDialogs(page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    was = await gm.evaluate(s => game.settings.get(s, 'gmApprovesTN'), SYSTEM); await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM); });
  test.afterEach(async () => { await closeDialogs(page, gm); for (const p of [gm, page]) await p.evaluate(async ids => { for (const i of ids) await game.actors.get(i)?.sheet?.close({ animate: false }); }, created).catch(() => {});
    await gm.evaluate(async ({ s, was }) => { await game.settings.set(s, 'gmApprovesTN', was); await game.settings.set(s, 'collapseFinishedCards', true); await game.sr3e.SR3EVehicleChase.instance?.close(); }, { s: SYSTEM, was }).catch(() => {}); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm); });
  const make = async o => { const a = await createTestActor(gm, { name: HERO, ownerUserName: 'Player2', x: 1300, y: 1500, ...o, system: { attributes, ...o.system } }); created.push(a.id); return a.id; };
  const fromPack = (name, re) => gm.evaluate(async ({ name, re }) => { for (const p of game.packs.filter(x => x.documentName === 'Item' && new RegExp(re).test(x.collection))) { const e = [...p.index].find(i => i.name === name); if (e) { const o = (await p.getDocument(e._id)).toObject(); delete o._id; return o; } } throw new Error(name); }, { name, re });
  /** Player2 fires `gun`; the text of the first window that is not the target picker, or of the card. */
  const fire = async (id, gun) => {
    await clearChatAll(gm); await gm.evaluate(({ id, gun }) => game.actors.get(id).items.getName(gun).update({ 'system.ready': true, 'system.loadedRounds': 20 }), { id, gun }); await page.waitForFunction(({ id, gun }) => game.actors.get(id).items.getName(gun)?.system.ready, { id, gun });
    await fireAndForget(page, `await game.actors.get('${id}').items.getName('${gun}').rollWeapon();`);
    const seen = []; for (let n = 0; n < 8; n++) {
      await page.waitForTimeout(700);
      const def = box(page, /^Defaulting/); if (await def.isVisible()) { seen.push('DEFAULTING ' + flat(await def.innerText())); await closeDialogs(page); break; }
      const pick = page.locator('.application.dialog', { hasText: FOE }).last(); if (n < 3 && await pick.isVisible() && !await pick.locator('input[name="sr-fire-mode"]').count()) { await selectTarget(page, FOE).catch(() => {}); continue; }
      const w = page.locator('.application.dialog').last(); if (await w.isVisible()) { seen.push(flat(await w.innerText())); await press(w.locator('footer button, .form-footer button').first()); continue; }
      const c = flat(await page.locator(CHAT_LOG).innerText()); if (/TN/.test(c)) { seen.push('CARD ' + c); break; }
    }
    await closeDialogs(page); return seen;
  };

  test('a machine pistol is fired with Pistols, an SMG is not; never with Pistols B/R; its gas vent is Pistols B/R work (SR3 p.86)', async () => {
    const vent = await fromPack('Gas Vent (Weapon)', 'gear$'), scorpion = await fromPack('Ceska Black Scorpion', 'sr3-firearms'), smg = await fromPack('Uzi III', 'firearms');
    scorpion.system.installed = [...(scorpion.system.installed ?? []), { ...vent, _id: 'testvent00000000' }];
    const id = await make({ items: [sk('Pistols B/R', 6, { category: 'Build/Repair skills' }), sk('Pistols', 5), scorpion, smg] }); await make({ name: FOE, ownerUserName: undefined, x: 1500, y: 1500 });
    const a = await fire(id, 'Ceska Black Scorpion'); console.log('ZSCORP', JSON.stringify(a).slice(0, 1500)); expect(a.join(' ')).not.toMatch(/DEFAULTING/); expect(a.at(-1)).toMatch(/Pistols/); expect(a.at(-1)).not.toMatch(/B\/R|Submachine/);
    const b = await fire(id, 'Uzi III'); console.log('ZUZI', JSON.stringify(b).slice(0, 900)); expect(b.join(' ')).toMatch(/DEFAULTING/); expect(b.join(' '), 'Pistols 5 is only a skill to default to').not.toMatch(/CARD/);
    await gm.evaluate(i => game.actors.get(i).items.getName('Pistols').delete(), id); await page.waitForFunction(i => !game.actors.get(i).items.getName('Pistols'), id);
    const c = await fire(id, 'Ceska Black Scorpion'); console.log('ZBRONLY', JSON.stringify(c).slice(0, 600)); expect(c.join(' ')).toMatch(/DEFAULTING/);
    await fireAndForget(gm, `const m = await import('/systems/The2ndChumming3e/scripts/SR3EItemMods.js'); await m.SR3EItemMods.gunsmith(game.actors.get('${id}').items.getName('Ceska Black Scorpion'), 'testvent00000000');`); const gs = box(gm, /^Take /); await gs.waitFor(); const t = flat(await gs.innerText()); console.log('ZSMITH', t.slice(0, 400)); expect(t).toMatch(/(?<!Submachine Guns )Pistols B\/R/);
  });

  test('a boat and a ship in a chase; a gun\'s FCU line; the badge; a finished card stays open when the setting is off', async () => {
    const boat = await make({ name: '__TEST Boat', type: 'vehicle', system: { vehicleType: 'boat' }, ownerUserName: undefined }), ship = await make({ name: '__TEST Ship', type: 'vehicle', system: { vehicleType: 'ship' }, x: 1700, ownerUserName: undefined });
    await gm.evaluate(async () => { const c = game.sr3e.SR3EVehicleChase.open(); c._participants.length = 0; c._addParticipant(); c._addParticipant(); await c.render({ force: true }); }); await gm.waitForTimeout(500);
    const pids = await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance._participants.map(p => p.id)); const type = i => gm.locator(`#p-${pids[i]}-vtype`);
    for (const [i, v] of [[0, boat], [1, ship]]) { await gm.locator(`#p-${pids[i]}-vehicle`).selectOption(v); await gm.waitForTimeout(400); }
    const label = i => type(i).evaluate(s => s.selectedOptions[0].textContent.trim()); expect([await label(0), await label(1)]).toEqual([expect.stringMatching(/^Small Motorboat \(\+?0\)/), expect.stringMatching(/^Yacht \([-−]10\)/)]);
    const list = (await type(0).locator('option').allInnerTexts()).join('|'); console.log('ZCHASE', list); for (const n of ['Racing Boat', 'Semiballistic', 'Small Airplane', 'Ultra', 'Tracked Vehicle', 'Tractor', 'Train']) expect(list).toMatch(new RegExp(n, 'i')); expect(list).toMatch(/Semiballistic[^|]*[-−]25/i);
    const sm = async () => gm.locator(`#p-${pids[0]}-sm`).innerText(); await gm.evaluate(() => { game.sr3e.SR3EVehicleChase.instance._participants[0].driverPoints = 5; }); await type(0).selectOption({ label: (await type(0).locator('option', { hasText: 'Semiballistic' }).innerText()).trim() }); const s1 = await sm(); await type(0).selectOption({ label: (await type(0).locator('option', { hasText: 'Racing Boat' }).innerText()).trim() }); const s2 = await sm(); console.log('ZSM', s1, s2); expect(s1).not.toBe(s2);
    await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance.close());

    const id = await make({ items: [{ name: 'Test Shotgun', type: 'firearm', system: { category: 'ShtG', damage: '10S', ammunition: '5(m)', mode: 'SA', fcu: 2.5 } }] }); const sheet = await gm.evaluate(async i => { const g = game.actors.get(i).items.getName('Test Shotgun'); await g.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 400)); const e = g.sheet.element, o = [e.querySelector('[name="system.fcu"]')?.value, e.querySelector('.sr3e-inner, .window-content').textContent.replace(/\s+/g, ' ').match(/FCU .{0,60}/g), /over what the gun has/.test(e.textContent)]; await g.sheet.close({ animate: false }); return o; }, id); console.log('ZFCU', JSON.stringify(sheet)); expect(sheet[0]).toBe('2.5'); expect(sheet[2]).toBe(false);
    const badge = await page.evaluate(async i => { const s = game.actors.get(i).sheet; await s.render({ force: true }); await new Promise(r => setTimeout(r, 400)); const b = s.element.querySelector('.sr3e-threat-badge'); const h = s.element.getBoundingClientRect(), r = b?.getBoundingClientRect(); return r && [b.textContent.trim(), r.width > 0, r.top - h.top < 400, r.right <= h.right + 1]; }, id); console.log('ZBADGE', JSON.stringify(badge)); expect(badge?.slice(1)).toEqual([true, true, true]);

    const folded = async on => { await clearChatAll(gm); await gm.evaluate(async ({ s, on, id }) => { await game.settings.set(s, 'collapseFinishedCards', on); const m = await ChatMessage.create({ content: `<div class="sr-roll-card"><div class="sr-roll-header">Test hit</div><button class="sr-soak-btn" data-payload='${JSON.stringify({ targetActorId: id })}'>Resist</button></div>` }); const { SR3EOpenSteps: O } = await import('/systems/The2ndChumming3e/scripts/SR3EOpenSteps.js'); const [st] = O.stepsOf(m); await O.mark(m.id, st.key, 'Damage Resistance');
      for (let n = 0; n < 8; n++) await ChatMessage.create({ content: `later ${n}` }); }, { s: SYSTEM, on, id }); await gm.waitForTimeout(1500); return gm.locator('#chat .sr3e-card-done').count(); };
    expect(await folded(true), 'on: the finished card folds').toBeGreaterThan(0); expect(await folded(false), 'off: it stays open').toBe(0);
  });
});
