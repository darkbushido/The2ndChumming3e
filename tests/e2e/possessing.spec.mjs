/**
 * Possessing another's body — LIVE-CHECKS.md §177 (MitS pp.76-77): the attempt and its warnings, the ride's numbers, the hours by the world clock, and leaving, from
 * the initiate's own seat with the host's owner at another.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ME = '__TEST Rider', HOST = '__TEST Host Brawler', PAL = '__TEST Host Friend', GHOST = '__TEST Host Spirit';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();

test('possessing: warnings, the ride, three hours by the clock, and what the host is left with (MitS pp.76-77)', async ({ janitor, player2, player3 }) => {
  test.setTimeout(260_000); const gm = janitor.page, page = player2.page, p3 = player3.page; for (const p of [gm, page, p3]) p.setDefaultTimeout(20_000); const created = [];
  const quiet = to => gm.evaluate(async t => { const { SR3ECalendar } = await import('/systems/The2ndChumming3e/scripts/SR3ECalendar.js'); SR3ECalendar.moving = true; try { await game.time.advance(t - game.time.worldTime); } finally { SR3ECalendar.moving = false; } }, to);
  await closeDialogs(gm, page, p3); await clearChatAll(gm); await sweepTestActors(gm); const was = await gm.evaluate(() => game.time.worldTime);
  try {
    const make = async (name, owner, x, base, more = {}, type = 'npc') => { const a = await createTestActor(gm, { name, type, ownerUserName: owner, x, y: 1700, system: { attributes: Object.fromEntries(Object.entries(base).map(([k, v]) => [k, { base: v }])), ...more } }); created.push(a.id); return a.id; };
    const me = await make(ME, 'Player2', 1500, { body: 3, quickness: 4, strength: 2, charisma: 5, intelligence: 6, willpower: 6, magic: 6 }, { magicType: 'Full Magician', magicTradition: 'Hermetic', initiateGrade: 3, metamagic: [{ key: 'possessing', via: 'grade' }], astralMode: 'astral' }, 'character');
    const host = await make(HOST, 'Player3', 1600, { body: 6, quickness: 5, strength: 7, charisma: 2, intelligence: 2, willpower: 3 }, {}, 'character'); await make(PAL, 'Player3', 1700, { body: 4, quickness: 3, strength: 3, charisma: 3, intelligence: 3, willpower: 4 }, {}, 'character'); await make(GHOST, undefined, 1800, { body: 4, quickness: 4, strength: 4, charisma: 4, intelligence: 4, willpower: 4 });
    const card = async (p, re) => { const m = p.locator(`${CHAT_LOG} .message`, { hasText: re }).last(); await m.waitFor({ state: 'attached' }); return flat(await m.evaluate(e => e.textContent)); };
    const button = async (p, sel) => { const b = p.locator(`${CHAT_LOG} ${sel}`).last(); await b.waitFor({ state: 'attached' }); expect(await b.isDisabled(), sel).toBe(false); await press(b); };
    const block = () => page.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'magic'; await s.render({ force: true }); return s.element.textContent.replace(/\s+/g, ' ').match(/🫥 Possessing .{0,120}/)?.[0] ?? ''; }, me); const sheetPress = key => page.evaluate(({ i, key }) => game.actors.get(i).sheet.element.querySelector(`[data-sr-init="${key}"]`).click(), { i: me, key });
    const attempt = async (who, ticks = {}) => { await clearChatAll(gm); await block(); await sheetPress('possess'); const w = titled(page, /Rider — Possess/); await w.waitFor(); await w.locator('#ps-host').selectOption({ label: who }); for (const [id, on] of Object.entries(ticks)) await w.locator(`#ps-${id}`).setChecked(on); await press(w.locator('button[data-action="go"]')); return card(page, new RegExp(`tries to possess ${who}`)); };
    const wounds = () => gm.evaluate(i => game.actors.get(i).system.wounds.stun.value, host);

    let c = await attempt(HOST); console.log('ATTEMPT', c); expect(c).toMatch(/astral combat, Stun damage only/); expect(c).not.toMatch(/⚠/);
    c = await attempt(GHOST, { mat: true }); expect(c).toMatch(/⚠ a body made by Materialization .*cannot be possessed/); expect(c).toMatch(/Said, not refused/); c = await attempt(HOST, { proj: false }); expect(c).toMatch(/must be astrally projecting/); c = await attempt(HOST, { uncon: true }); console.log('OUT', c); expect(c).toMatch(/No contest: an unconscious dual being cannot resist/);

    // Won with 4 Stun dealt: the numbers, nothing on the host yet, and the hours on the sheet.
    await attempt(HOST); await page.locator(`${CHAT_LOG} .sr-possess-stun`).last().evaluate(e => { e.value = '4'; }); await expect(p3.locator(`${CHAT_LOG} .sr-possess-take-btn`).last()).toBeDisabled(); await button(page, '.sr-possess-take-btn'); c = await card(page, /rides __TEST Host Brawler/); console.log('RIDE', c); expect(c).toMatch(/Body 6, Quickness 5, Strength 7 .*Intelligence 6, Willpower 6, Charisma 5/); expect(c).toMatch(/Reaction 5/); expect(c).toMatch(/\+2 to every target number/); expect(c).toMatch(/3 hours/); expect(c).toMatch(/Drain is Physical/); expect(c).toMatch(/4 Stun is held/); expect(await wounds()).toBe(0); await expect.poll(block).toMatch(/Host Brawler — 3 hours left of 3/);
    // The clock: two hours, then the third, then a minute more. One card, however often it moves.
    const tick = async s => { await gm.evaluate(s => { window.__moved = false; import('/systems/The2ndChumming3e/scripts/SR3ECalendar.js').then(({ SR3ECalendar }) => SR3ECalendar.setTime(game.time.worldTime + s)).then(() => { window.__moved = true; }); }, s); await expect(async () => { for (const re of [/Due by /, /The clock moved on/]) { const w = titled(gm, re); if (await w.count()) await press(w.locator('button[data-action="cancel"]')); } expect(await gm.evaluate(() => window.__moved)).toBe(true); }).toPass({ timeout: 30_000 }); }; const late = () => gm.locator(`${CHAT_LOG} .message`, { hasText: /is out of time/ }).count();
    await tick(7200); expect(await late()).toBe(0); expect(await block()).toMatch(/1 hour left of 3/); await tick(3600); await expect.poll(late).toBe(1); await tick(60); await gm.waitForTimeout(800); expect(await late(), 'said once').toBe(1); expect(await block()).toMatch(/time is up/);

    // Leaving: the Stun is the host's owner's to put on, never the rider's; an unwilling host owes no Drain.
    await button(page, '.sr-possess-end-btn'); c = await card(page, /leaves __TEST Host Brawler/); console.log('LEAVE', c); expect(c).not.toMatch(/Resist Drain/); await expect(page.locator(`${CHAT_LOG} .sr-possess-stun-btn`).last()).toBeDisabled(); expect(await wounds()).toBe(0); await button(p3, '.sr-possess-stun-btn'); await expect.poll(wounds).toBe(4); expect(await block()).toBe('');
    // A second ride of the same host, 8 Stun on top of 4: the track fills and the overflow is said.
    await attempt(HOST); await page.locator(`${CHAT_LOG} .sr-possess-stun`).last().evaluate(e => { e.value = '8'; }); await button(page, '.sr-possess-take-btn'); await card(page, /rides __TEST Host/); await block(); await sheetPress('endPossession'); await card(page, /leaves __TEST Host/); await p3.evaluate(() => { window.__warns = []; const w = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__warns.push(m); return w.call(this, m, ...r); }; }); await button(p3, '.sr-possess-stun-btn'); await expect.poll(wounds).toBe(10); expect(await p3.evaluate(() => window.__warns.join())).toMatch(/Stun overflows the track/);

    // A willing friend: no +2, and Drain 9D Stun when the rider goes.
    c = await attempt(PAL, { willing: true }); expect(c).toMatch(/No contest: a willing host/); await button(page, '.sr-possess-take-btn'); c = await card(page, /rides __TEST Host Friend/); expect(c).not.toMatch(/\+2 to every/); await button(page, '.sr-possess-end-btn'); c = await card(page, /leaves __TEST Host Friend/); console.log('WILLING', c); expect(c).toMatch(/Resist Drain \(9D Stun\)/); await expect(page.locator(`${CHAT_LOG} .sr-drain-btn`).last()).toBeDisabled(); await button(p3, '.sr-drain-btn'); c = await card(p3, /Host Friend — Resist Drain/); console.log('DRAIN', c); expect(c).toMatch(/TN 9/); expect(c).toMatch(/D Stun/); expect(c).toMatch(/Willpower 4/);
  } finally {
    await closeDialogs(gm, page, p3); await quiet(was); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  }
});
