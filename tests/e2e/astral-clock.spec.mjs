/**
 * The world clock and the astral — LIVE-CHECKS.md §175 (SR3 pp.173, 186): hours away from the body, a part hour carried, sunrise and sunset for nature spirits, the
 * clock moved from core's own controls. The world's date, sunset, and anything else that comes due are put back or left waiting.
 */
import { test, expect } from './fixtures.mjs';
import { SYSTEM, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Clock Projector', SPIRIT = '__TEST Clock City Spirit', KEPT = '__TEST Clock Kept Spirit', FIRE = '__TEST Clock Fire Elemental';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();

test.describe('the clock and the astral', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [], was = null;
  /** Move the clock without any offer. */
  const quiet = (gm, to) => gm.evaluate(async t => { const { SR3ECalendar } = await import('/systems/The2ndChumming3e/scripts/SR3ECalendar.js'); SR3ECalendar.moving = true; try { await game.time.advance(t - game.time.worldTime); } finally { SR3ECalendar.moving = false; } }, to);
  const at = (gm, iso) => gm.evaluate(async i => { const { Calendar } = await import('/systems/The2ndChumming3e/scripts/data/calendar.mjs'); return Calendar.fromDate(i); }, iso);
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page; gm.setDefaultTimeout(20_000); await closeDialogs(gm, player2.page); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    was = await gm.evaluate(s => ({ time: game.time.worldTime, rise: game.settings.get(s, 'sunriseHour'), set: game.settings.get(s, 'sunsetHour') }), SYSTEM);
    await gm.evaluate(async s => { await game.settings.set(s, 'sunriseHour', 6); await game.settings.set(s, 'sunsetHour', 18); }, SYSTEM); await quiet(gm, await at(gm, '2061-01-10T05:00'));
  });
  test.afterEach(async ({ janitor }) => {
    const gm = janitor.page; await closeDialogs(gm); await quiet(gm, was.time);
    await gm.evaluate(async ({ s, w }) => { await game.settings.set(s, 'sunriseHour', w.rise); await game.settings.set(s, 'sunsetHour', w.set); }, { s: SYSTEM, w: was });
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const CLOCK = /The clock moved on/, clock = page => titled(page, CLOCK);
  /** Advance by seconds through the 📅 tool ('tool') or core's clock ('core'); the world's own dues are left waiting. */
  const advance = async (gm, seconds, how = 'tool') => { await gm.evaluate(({ s, how }) => { window.__moved = false; const go = async () => { if (how === 'core') return game.time.advance(s); const { SR3ECalendar } = await import('/systems/The2ndChumming3e/scripts/SR3ECalendar.js'); return SR3ECalendar.setTime(game.time.worldTime + s); }; go().then(() => { window.__moved = true; }); }, { s: seconds, how }); for (let i = 0; i < 24; i++) { const due = titled(gm, /Due by /); if (await due.count()) await press(due.locator('button[data-action="cancel"]')); if (await clock(gm).count()) return true; await gm.waitForTimeout(250); if (i > 11 && await gm.evaluate(() => window.__moved) && !(await clock(gm).count())) return false; } return false; };
  const answer = async (gm, a) => { const w = clock(gm); await press(w.locator(`button[data-action="${a}"]`)); await expect(w).toBeHidden(); };
  const state = (gm, id) => gm.evaluate(i => { const a = game.actors.get(i); return [a.system.astralHours, a.system.astralSince !== null, a.system.attributes.essence.value]; }, id);
  /** Untick every spirit that is not this test's: the world's own are never sent away. */
  const onlyMine = (gm, ids) => clock(gm).evaluate((e, ids) => e.querySelectorAll('.sr-clock-spirit').forEach(c => { if (!ids.includes(c.value)) c.checked = false; }), ids);
  const mage = async gm => { const a = await createTestActor(gm, { name: MAGE, ownerUserName: 'Player2', withToken: false, system: { magicType: 'Full Magician', magicTradition: 'Shamanic', attributes: { intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } } } }); created.push(a.id); return a.id; };
  const spirit = async (gm, name, type, more = {}) => { const id = await gm.evaluate(async ([name, type, more]) => { const a = await Actor.create({ name, type: 'npc', flags: { The2ndChumming3e: { isSpirit: true, spiritType: type, spiritCategory: type, force: 3, services: 2, present: true, ...more } } }); const t = await a.getTokenDocument({ x: 1500, y: 1700 }); await game.scenes.active.createEmbeddedDocuments('Token', [t.toObject()]); return a.id; }, [name, type, more]); created.push(id); return id; };

  test('hours away from the body: offered, edited, carried and never counted twice (SR3 p.173)', async ({ janitor, player2 }) => {
    const gm = janitor.page; const id = await mage(gm); await player2.page.evaluate(i => game.actors.get(i).update({ 'system.astralMode': 'astral' }), id); await expect.poll(() => state(gm, id)).toEqual([0, true, 6]);
    expect(await advance(gm, 3600)).toBe(true); const row = () => clock(gm).locator('label', { hasText: MAGE }); console.log('OFFER', flat(await clock(gm).innerText())); expect(await row().locator('.sr-clock-add').inputValue()).toBe('1'); expect(await row().locator('.sr-clock-hours').isChecked()).toBe(true); await onlyMine(gm, []); await answer(gm, 'cancel'); expect(await state(gm, id)).toEqual([0, true, 6]);
    // The hour left out is offered again with the next; 90 minutes carry their half hour.
    expect(await advance(gm, 5400)).toBe(true); expect(await row().locator('.sr-clock-add').inputValue()).toBe('2'); await onlyMine(gm, []); await answer(gm, 'ok'); await expect.poll(async () => (await state(gm, id))[0]).toBe(2); expect((await state(gm, id))[2], 'the Essence Attribute is untouched').toBe(6);
    expect(await advance(gm, 1800)).toBe(true); expect(await row().locator('.sr-clock-add').inputValue()).toBe('1'); await row().locator('.sr-clock-add').fill('3'); await answer(gm, 'ok'); await expect.poll(async () => (await state(gm, id))[0]).toBe(5);
    const said = await gm.evaluate(n => game.messages.contents.filter(m => m.content.includes(n)).at(-1).content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), MAGE); console.log('HOURSAID', said); expect(said).toMatch(/5 h away from the body.*Body Essence 1 \/ 6/);
    // Three hours counted by the clock, five on the sheet: nothing until the sixth. An hour typed by hand counts.
    expect(await advance(gm, 7200)).toBe(false); expect(await advance(gm, 3600)).toBe(true); expect(await row().locator('.sr-clock-add').inputValue()).toBe('1'); await answer(gm, 'cancel');
    await gm.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'magic'; await s.render({ force: true }); s.element.querySelector('[data-action="astralHour"][data-delta="1"]').click(); }, id); await expect.poll(async () => (await state(gm, id))[0]).toBe(6); expect(await gm.evaluate(i => game.actors.get(i).sheet.element.textContent.includes('6 h away'), id)).toBe(true); expect(await advance(gm, 1800), 'the hand-typed hour is not offered again').toBe(false);
    // Backwards: nothing. Back in the body: hours and stamp gone, and a new trip counts from its own start.
    expect(await advance(gm, -7200)).toBe(false); await gm.evaluate(i => game.actors.get(i).update({ 'system.astralMode': '' }), id); await expect.poll(() => state(gm, id)).toEqual([0, false, 6]); expect(await advance(gm, 3600)).toBe(false); await gm.evaluate(i => game.actors.get(i).update({ 'system.astralMode': 'astral' }), id); await expect.poll(() => state(gm, id)).toEqual([0, true, 6]);
    // Core's own clock: once, on the GM's client only.
    expect(await advance(gm, 3600, 'core')).toBe(true); expect(await row().locator('.sr-clock-add').inputValue()).toBe('1'); await gm.waitForTimeout(800); expect(await gm.locator('.application.dialog, dialog[open]').filter({ has: gm.locator('.window-title', { hasText: CLOCK }) }).count()).toBe(1); expect(await clock(player2.page).count()).toBe(0); await answer(gm, 'cancel');
  });

  test('sunrise and sunset send nature spirits away, only those left ticked (SR3 p.186)', async ({ janitor }) => {
    const gm = janitor.page; const city = await spirit(gm, SPIRIT, 'nature', { spiritTypeKey: 'city' }), kept = await spirit(gm, KEPT, 'nature', { spiritTypeKey: 'city' }); await spirit(gm, FIRE, 'elemental', { spiritTypeKey: 'fire_elemental' }); const here = i => gm.evaluate(i => !!game.actors.get(i) || game.scenes.active.tokens.some(t => t.actorId === i), i);
    expect(await advance(gm, 7200)).toBe(true); let t = flat(await clock(gm).innerText()); console.log('SUNRISE', t); expect(t).toMatch(/Passed a sunrise \(sunrise 06:00, sunset 18:00\)/); expect(t).toMatch(/Clock City Spirit/); expect(t).not.toMatch(/Clock Fire Elemental/); await onlyMine(gm, [city]); await answer(gm, 'ok'); await expect.poll(() => here(city)).toBe(false); expect(await here(kept)).toBe(true); expect(await gm.evaluate(() => game.messages.contents.at(-1).content)).toMatch(/The nature spirits vanish .*Clock City Spirit/);
    expect(await advance(gm, 7 * 86400)).toBe(true); t = flat(await clock(gm).innerText()); expect(t).toMatch(/7 sunrises and 7 sunsets/); await answer(gm, 'cancel'); expect(await here(kept)).toBe(true); expect(await advance(gm, -86400)).toBe(false);
    await gm.evaluate(s => game.settings.set(s, 'sunsetHour', 17.5), SYSTEM); await quiet(gm, await at(gm, '2061-02-01T17:00')); expect(await advance(gm, 1200)).toBe(false); expect(await advance(gm, 900)).toBe(true); t = flat(await clock(gm).innerText()); console.log('SUNSET', t); expect(t).toMatch(/Passed a sunset \(sunrise 06:00, sunset 17:30\)/); await answer(gm, 'cancel');
    // Nobody projecting and no nature spirit of its own: silence (unless the world has spirits, which are not ours to remove).
    await gm.evaluate(i => game.actors.get(i).delete(), kept); const others = await gm.evaluate(async () => { const { SR3EAstralDomains: D } = await import('/systems/The2ndChumming3e/scripts/SR3EAstralDomains.js'); return D.natureSpirits().length + D.projectors().length; }); console.log('OTHERS', others); if (!others) expect(await advance(gm, 86400)).toBe(false);
  });
});
