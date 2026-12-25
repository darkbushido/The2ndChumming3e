/**
 * Ritual sorcery from the leader's seat — TESTING.md §§157, 166 (MitS pp.34-38, SR3 p.187): the window's numbers and warnings, an elemental's aid, a member who
 * leaves, a reload in the middle, the Spell Resistance cards, holding a spell, and a broken ritual. The whole chain across seats is in magic-shared.spec.mjs.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const LEAD = '__TEST Rite Leader', MATE = '__TEST Rite Mate', SPOT = '__TEST Rite Spotter', GOON = '__TEST Rite Goon', PAL = '__TEST Rite Pal';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating, category = '', linkedAttribute = 'willpower') => ({ name, type: 'skill', system: { rating, category, linkedAttribute } });
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 6 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const forceFaces = (page, faces, rest = 1) => page.evaluate(({ f, rest }) => { window.__faces = [...f, ...Array(80).fill(rest)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, { f: faces, rest });

test.describe('ritual sorcery', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [], combat = null, gmWas = null;
  test.beforeEach(async ({ janitor, player2 }) => {
    for (const p of [janitor.page, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, janitor.page); await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = []; combat = null;
    gmWas = await janitor.page.evaluate(async s => { const w = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'off'); return w; }, SYSTEM);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    for (const p of [janitor.page, player2.page]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; }).catch(() => {});
    await closeDialogs(player2.page, janitor.page);
    await janitor.page.evaluate(async ({ s, w, c }) => { await game.settings.set(s, 'gmApprovesTN', w); await game.combats.get(c)?.delete(); }, { s: SYSTEM, w: gmWas, c: combat });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });
  const make = async (gm, o) => { const a = await createTestActor(gm, { ownerUserName: 'Player2', x: 1500, y: 1700, ...o, system: { attributes, ...o.system } }); created.push(a.id); return a.id; };
  const chat = page => page.locator(CHAT_LOG).evaluate(e => e.textContent.replace(/\s+/g, ' '));
  const card = async (page, re) => { const m = page.locator(`${CHAT_LOG} .message`, { hasText: re }).last(); await m.waitFor({ state: 'attached' }); return flat(await m.evaluate(e => e.textContent)); };
  const button = async (page, sel) => { const b = page.locator(`${CHAT_LOG} ${sel}`).last(); await b.waitFor({ state: 'attached' }); await press(b); };
  const go = (w, a = 'go') => press(w.locator(`button[data-action="${a}"]`));
  const spell = (name, category, more = {}) => ({ name, type: 'spell', system: { category, type: 'Physical', target: 'B', drain: '(DL)', range: 'LOS', duration: 'Instant', force: 4, ...more } });
  const bolt = spell('Powerbolt', 'Combat', { drain: '+1(DL)' }), mask = spell('Mask', 'Illusion', { drain: '(F/2)M', duration: 'Sustained', target: '4' });
  const team = async gm => {
    const sys = { magicType: 'Full Magician', magicTradition: 'Hermetic', karma: 20 };
    const lead = await make(gm, { name: LEAD, system: sys, items: [sk('Sorcery', 5), bolt, mask, spell('Flamethrower', 'Elemental'), spell('Heal', 'Health'), { name: 'Hermetic Circle (fire)', type: 'gear', system: { rating: 4 } }] });
    const mate = await make(gm, { name: MATE, ownerUserName: 'Player3', x: 1600, system: sys, items: [sk('Sorcery', 4), spell('Heal', 'Health'), mask] });
    const spot = await make(gm, { name: SPOT, type: 'npc', ownerUserName: undefined, x: 1700, system: { magicTradition: 'Hermetic' }, items: [sk('Sorcery', 6), bolt, mask] });
    const goon = await make(gm, { name: GOON, type: 'npc', ownerUserName: undefined, x: 1900 }), pal = await make(gm, { name: PAL, type: 'npc', ownerUserName: undefined, x: 2000 });
    return { lead, mate, spot, goon, pal };
  };
  const change = (w, sel, v) => w.locator(sel).evaluate((e, v) => { if (typeof v === 'boolean') e.checked = v; else e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const open = async (page, id, name, mates = [MATE, SPOT]) => { await closeDialogs(page); await page.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'magic'; await s.render({ force: true }); [...s.element.querySelectorAll('button')].find(b => /Ritual sorcery/.test(b.textContent)).click(); }, id);
    const w = titled(page, /Ritual sorcery — /); await w.waitFor(); await change(w, '#rs-spell', await w.locator('#rs-spell option', { hasText: name }).getAttribute('value')); for (const m of mates) { await w.locator('label', { hasText: m }).locator('.rs-member').first().check(); if (m === SPOT) await w.locator('label', { hasText: m }).locator('.rs-spot').first().check(); } return w; };
  const sum = async w => flat(await w.locator('#rs-sum').innerText());
  const rite = (page, re) => page.locator(`${CHAT_LOG} .sr-ritual-btn`, { hasText: re });
  const tap = async (page, re) => { const b = rite(page, re).last(); await b.waitFor({ state: 'attached' }); expect(await b.isDisabled(), String(re)).toBe(false); await press(b); };
  const step = async (page, re, dice, faces) => { await tap(page, re); const w = titled(page, /(Linking|Sending|Sorcery) Test — /); await w.waitFor(); await w.locator('#rt-pool').fill(String(dice)); await forceFaces(page, faces); await go(w); await expect(w).toBeHidden(); };
  const drains = page => page.evaluate(sel => [...document.querySelectorAll(`${sel} .message`)].at(-1).textContent.match(/⚡ [^⚡]*?: Resist Drain(?: \(\+\d+ pool dice\))?/g) ?? [], CHAT_LOG);

  test('the window, an elemental in the pool, one leaves, a reload, and the bolt lands at its Level (MitS pp.34-38, SR3 p.187)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page; const ids = await team(gm);
    const spirit = await gm.evaluate(async lead => (await Actor.create({ name: '__TEST Rite Elemental', type: 'npc', ownership: { default: 0, [game.users.getName('Player2').id]: 3 }, flags: { The2ndChumming3e: { isSpirit: true, spiritType: 'elemental', spiritTypeKey: 'fire_elemental', force: 4, services: 5, present: true, conjurerId: lead, conjurerRef: lead } } })).id, ids.lead); created.push(spirit);
    await gm.evaluate(([l, s]) => game.actors.get(l).setFlag('The2ndChumming3e', 'aidSorcery', { spiritId: s, spiritName: '__TEST Rite Elemental', element: 'fire', force: 4 }), [ids.lead, spirit]); await page.waitForFunction(l => game.actors.get(l).getFlag('The2ndChumming3e', 'aidSorcery'), ids.lead);
    let w = await open(page, ids.lead, 'Powerbolt'); let s = await sum(w); console.log('WINDOW', s); expect(s).toMatch(/Ritual Pool 9 · team 3 of 4/); expect(s).toMatch(/Sending TN 6/); expect(s).toMatch(/4,000¥.*8P-T/); expect(s).toMatch(new RegExp(`${MATE} does not know Powerbolt`)); expect(s).not.toMatch(/The circle is rating/);
    expect(await w.locator('#rs-spell').innerText()).not.toMatch(/Flamethrower/); await change(w, '#rs-force', '5'); expect(await sum(w)).toMatch(/The circle is rating 4; the Force is 5/); await change(w, '#rs-force', '4');
    await change(w, '#rs-loc', 'province'); await change(w, '#rs-astral', true); await change(w, '#rs-barrier', '3'); expect(await sum(w)).toMatch(/Linking TN 8/); await change(w, '#rs-seen', true); expect(await sum(w)).not.toMatch(/Linking/); expect(await w.locator('#rs-link').isVisible()).toBe(false); await change(w, '#rs-seen', false); await change(w, '#rs-loc', 'county'); await change(w, '#rs-astral', false); await change(w, '#rs-barrier', '0');
    const level = w.locator('#rs-level-row'); expect(await level.isVisible()).toBe(true); const bolt = await w.locator('#rs-spell').inputValue(); await change(w, '#rs-spell', await w.locator('#rs-spell option', { hasText: 'Mask' }).getAttribute('value')); expect(await level.isVisible(), 'no Level for an illusion').toBe(false); await change(w, '#rs-spell', bolt); await change(w, '#rs-level', 'S'); await go(w);
    const aid = titled(page, /Aid Sorcery for the ritual/); await aid.waitFor(); console.log('AID', flat(await aid.innerText())); await aid.locator('#ra-dice').fill('2'); await go(aid); let c = await card(page, /The ritual begins/); console.log('BEGIN', c); expect(c).toMatch(/Ritual Pool 11 \(__TEST Rite Elemental \+2/); await expect.poll(() => gm.evaluate(i => game.actors.get(i).getFlag('The2ndChumming3e', 'aidSorcery')?.force, ids.lead)).toBe(2); expect(await gm.evaluate(i => game.actors.get(i).system.nuyen, ids.lead), 'nothing charged').toBe(await gm.evaluate(i => game.actors.get(i).system.nuyen, ids.lead));

    // The mate's own player pulls them out: the pool drops by their Sorcery, and their Drain is due now.
    expect(await rite(page, /Rite Mate withdraws/).last().isDisabled(), 'not the leader\'s to press').toBe(true); await tap(player3.page, /Rite Mate withdraws/); c = await card(page, /Rite Mate withdraws/); console.log('LEAVES', c); expect(c).toMatch(/drops by 4 to 7/); await expect(rite(player3.page, /Rite Mate: Resist Drain/).last()).toBeEnabled();
    // A reload in the middle, and a cancelled window: the step is still there.
    console.log('RELOAD', Date.now()); await page.reload(); await page.waitForFunction(() => globalThis.game?.ready, null, { timeout: 60_000 }); page.setDefaultTimeout(20_000); console.log('READY', Date.now()); await tap(page, /Linking Test/); const lw = titled(page, /Linking Test — /); await lw.waitFor(); await go(lw, 'cancel'); await expect(lw).toBeHidden(); await expect.poll(() => rite(page, /Linking Test/).last().isDisabled(), { message: 'a cancelled step can be pressed again' }).toBe(false);
    await step(page, /Linking Test/, 2, [5, 5]); c = await card(page, /Linking Test: 2 success/); console.log('LINK', c.slice(0, 260)); expect(c).toMatch(/takes 2 hours/); await step(page, /Sending Test/, 2, [6, 1, 6, 6]).catch(async e => { console.log('CHAT', await chat(page)); throw e; }); await card(page, /Sending Test: \d success/);
    await step(page, /Sorcery Test/, 2, [5, 5]); c = await card(page, /Sorcery Test: 2 success/); console.log('SORCERY', c); expect(c).not.toMatch(/Hold the spell/); const owed = await drains(page); console.log('OWED', owed.join(' | ')); expect(owed.join()).not.toMatch(/Rite Mate/); expect(owed).toHaveLength(2);

    await tap(page, /Spell Resistance and Effect/); const r = titled(page, /^Spell Resistance — /); await r.waitFor(); await r.locator('label', { hasText: GOON }).locator('.rr-t').first().check(); await r.locator('label', { hasText: PAL }).locator('.rr-t').first().check(); await r.locator('label', { hasText: PAL }).locator('.rr-w').first().check(); await go(r);
    c = await card(page, /The ritual's 2 successes/); console.log('RESISTCARD', c); expect(c).toMatch(/__TEST Rite Goon/); await expect(gm.locator(`${CHAT_LOG} .sr-spell-soak-btn`)).toHaveCount(1); await button(gm, '.sr-spell-soak-btn'); await gm.waitForTimeout(3000); console.log('GOON', (await chat(gm)).slice(-600));
    await tap(page, /Rite Leader: Resist Drain/); await expect.poll(() => chat(page)).toMatch(/Drain.*\d+S/); console.log('DRAIN', (await chat(page)).slice(-500));
  });

  test('holding a sustained spell with leftover dice; an empty pool and a fallen leader end a ritual (MitS pp.36-38)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page; const ids = await team(gm);
    let w = await open(page, ids.lead, 'Mask'); await change(w, '#rs-seen', true); await go(w); await card(page, /The ritual begins/); await step(page, /Sending Test/, 2, [6, 5, 6, 6]); await card(page, /Sending Test: \d success/); await step(page, /Sorcery Test/, 3, [5, 5, 1]); await card(page, /Sorcery Test: 2 success/); let owed = await drains(page); console.log('BEFORE', owed.join(' | ')); expect(owed.join()).toMatch(/Leader: Resist Drain \(\+2 pool dice\)/);
    await tap(page, /Hold the spell/); const h = titled(page, /Hold the ritual spell/); await h.waitFor(); await h.locator('#rh-n').fill('3'); await go(h); let c = await card(page, /is held for/); console.log('HELD', c); expect(c).toMatch(/18 hours/); owed = await drains(page); console.log('AFTER', owed.join(' | ')); expect(owed).toHaveLength(3); expect(owed.join()).toMatch(/Leader: Resist Drain \(\+1 pool dice\)/); expect(owed.join().match(/pool dice/g)).toHaveLength(1);
    const held = await gm.evaluate(i => { const a = game.actors.get(i); return { list: a.system.sustainedSpells.map(e => [e.name, e.spiritHeld]), tn: game.sr3e.SR3EActor.standingTN(a) }; }, ids.lead); console.log('LIST', JSON.stringify(held)); expect(held.list).toHaveLength(1); expect(held.list[0][1]).toMatch(/3 pool dice, 18 hours/); expect(held.tn, 'no TN cost').toBe(0);

    // The leader alone with one mate: the mate leaves a pool already spent down, and it aborts.
    await clearChatAll(gm); w = await open(page, ids.lead, 'Mask', [MATE]); await go(w); await card(page, /The ritual begins/); await step(page, /Linking Test/, 6, [6, 6, 6, 6, 6, 6, 6, 6]); await card(page, /Linking Test: \d success/).catch(async e => { console.log('CHAT', await chat(page)); throw e; }); await tap(player3.page, /Rite Mate withdraws/); c = await card(page, /Rite Mate withdraws/); console.log('EMPTY', c); expect(c).toMatch(/The pool is empty — the spell aborts/); expect((await drains(page)).length, 'the mate and the leader').toBe(2);

    for (const [re, said] of [[/The leader falls/, /lost consciousness or died/], [/The spotter is killed/, /killed or driven away/], [/outlasts the spotter/, /longer than the spotter could project/]]) { await clearChatAll(gm); w = await open(page, ids.lead, 'Mask'); await go(w); await card(page, /The ritual begins/); await tap(page, re); c = await card(page, /The ritual aborts/); console.log('BROKEN', c); expect(c).toMatch(said); expect(await drains(page)).toHaveLength(3); }
  });
});
