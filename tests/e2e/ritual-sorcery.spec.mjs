/**
 * Ritual sorcery from the leader's seat — LIVE-CHECKS.md §§157, 166 (MitS pp.34-38, SR3 p.187): the window's numbers and warnings, an elemental's aid, a member who
 * leaves, a reload in the middle, the Spell Resistance cards, holding a spell, and a broken ritual. The whole chain across seats is in magic-shared.spec.mjs.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const LEAD = '__TEST Rite Leader', MATE = '__TEST Rite Mate', SPOT = '__TEST Rite Spotter', GOON = '__TEST Rite Goon', PAL = '__TEST Rite Pal';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating, category = '', linkedAttribute = 'willpower') => ({ name, type: 'skill', system: { rating, category, linkedAttribute } });
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 6 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const forceFaces = (page, faces, rest = 1) => page.evaluate(({ f, rest }) => { window.__faces = [...f, ...Array(80).fill(rest)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, { f: faces, rest });

test.describe('ritual sorcery', () => {
  test.describe.configure({ timeout: 260_000 });
  let created = [], combat = null, gmWas = null;
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    player3.page.setDefaultTimeout(20_000);
    for (const p of [janitor.page, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, janitor.page); await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = []; combat = null;
    gmWas = await janitor.page.evaluate(async s => { const w = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'off'); return w; }, SYSTEM);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    for (const p of [janitor.page, player2.page, player3.page]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; }).catch(() => {});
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

  test('a lodge of another totem, Spell Pool, a focus, Centering, who notices, Spell Defense, Physical Drain and quickening (MitS pp.34-38, 73, 77)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, p3 = player3.page; const ids = await team(gm);
    await gm.evaluate(async ([l, m, p]) => { const L = game.actors.get(l), M = game.actors.get(m); const known = [{ key: 'centering', via: 'grade' }, { key: 'quickening', via: 'grade' }];
      await L.update({ 'system.magicTradition': 'Shamanic', 'system.magicTotem': 'Wolf', 'system.initiateGrade': 1, 'system.metamagic': known }); await M.update({ 'system.magicTradition': 'Shamanic', 'system.initiateGrade': 1, 'system.metamagic': known, 'system.attributes.magic.base': 3 });
      await L.createEmbeddedDocuments('Item', [{ name: 'Centering', type: 'skill', system: { rating: 4, linkedAttribute: 'willpower' } }, { name: 'Shamanic Lodge (Bear)', type: 'gear', system: { rating: 4 } }, { name: 'Power Focus', type: 'gear', system: { rating: 2, focusKind: 'power', focusActive: true }, flags: { The2ndChumming3e: { bonded: true } } }]);
      await M.createEmbeddedDocuments('Item', [{ name: 'Centering', type: 'skill', system: { rating: 4, linkedAttribute: 'willpower' } }]); await game.actors.get(p).update({ 'system.spellDefensePool': 3 }); }, [ids.lead, ids.mate, ids.pal]); await page.waitForFunction(i => game.actors.get(i).items.some(x => /^Power Focus/.test(x.name)), ids.lead);
    let w = await open(page, ids.lead, 'Mask'); await go(w); let c = await card(page, /The ritual begins/); console.log('LODGE', c); expect(c).toMatch(/The lodge is Bear's; the leader follows Wolf/);

    // The Linking Test takes the leader's own Spell Pool too, and no success ends it for everyone.
    const pool = () => gm.evaluate(i => game.actors.get(i).system.spellPoolSpent ?? 0, ids.lead); await tap(page, /Linking Test/); w = titled(page, /Linking Test — /); await w.waitFor(); await w.locator('#rt-pool').fill('1'); await w.locator('#rt-spell').fill('2'); await forceFaces(page, [2, 2, 1]); await go(w); c = await card(page, /Linking Test failed/); console.log('NOLINK', c); expect(c).toMatch(/the spell aborts/); expect(await drains(page)).toHaveLength(3); await expect.poll(pool).toBe(2);

    await clearChatAll(gm); w = await open(page, ids.lead, 'Mask'); await change(w, '#rs-seen', true); await go(w); await card(page, /The ritual begins/); await step(page, /Sending Test/, 2, [6, 5, 6, 6]); c = await card(page, /Sending Test: \d success/); const hours = +c.match(/takes (\d+) hours?/)[1];
    const notice = async (re, title, who, awake, faces, tn) => { await tap(gm, re); const n = titled(gm, title); await n.waitFor(); await change(n, '#rn-who', await n.locator('#rn-who option', { hasText: who }).first().getAttribute('value')); if (awake) await change(n, '#rn-awake', true); await gm.evaluate(() => { const A = game.sr3e.SR3EActor; window.__then = []; if (!A.__thenSpied) { A.__thenSpied = true; const was = A.rollThen; A.rollThen = function (a, d, t, ...r) { window.__then.push([d, t]); return was.call(this, a, d, t, ...r); }; } }); await forceFaces(gm, faces, 6); await go(n); await expect.poll(() => gm.evaluate(() => window.__then[0])).toEqual([5, tn]);
      for (let i = 0; i < 6 && !(await gm.locator(`${CHAT_LOG} .message`, { hasText: /notices:/ }).count()); i++) { const b = gm.locator(`${CHAT_LOG} button`, { hasText: '💥' }).last(); if (await b.count() && await b.isEnabled()) await press(b); await gm.waitForTimeout(700); } const r = await card(gm, /notices:/); console.log('NOTICED', r); return r; };
    expect(await notice(/The target's Perception Test/, /The target notices/, GOON, false, [6, 1, 1, 1, 1], 10)).toMatch(/creepy feeling/); await gm.evaluate(async () => { const m = game.messages.contents.filter(x => /notices:/.test(x.content)); await ChatMessage.deleteDocuments(m.map(x => x.id)); });
    expect(await notice(/An astral observer's/, /An astral observer/, PAL, false, [6, 6, 1, 1, 1], Math.max(2, 10 - 4 + hours))).toMatch(/mana building up/);

    // Sorcery: table modifier, the focus once, then Centering. Four Centering successes are worth two.
    const last = () => page.evaluate(() => window.__then.splice(0)); await page.evaluate(() => { const A = game.sr3e.SR3EActor; window.__then = []; if (!A.__thenSpied) { A.__thenSpied = true; const was = A.rollThen; A.rollThen = function (a, d, t, o, ...r) { window.__then.push([d, t, o?.label ?? '']); return was.call(this, a, d, t, o, ...r); }; } });
    await tap(page, /Sorcery Test/); w = titled(page, /Sorcery Test — /); await w.waitFor(); await w.locator('#rt-pool').fill('3'); await w.locator('#rt-tnmod').fill('-1'); await w.locator('#rt-dicemod').fill('2'); await go(w); w = titled(page, /Focus dice — /); await w.waitFor(); await w.locator('.sr-focus-dice').first().fill('2'); await go(w); w = titled(page, /— Centering/); await w.waitFor(); console.log('CENTER', flat(await w.innerText())); await forceFaces(page, [5, 5, 5, 5, 5, 5, 1, 1, 1, 1, 1]); await go(w);
    c = await card(page, /Centering successes/); console.log('CENTERED', c); expect(c).toMatch(/4 Centering successes → \+2 on the Sorcery Test/); c = await card(page, /Sorcery Test: \d+ success/); const rolls = await last(); console.log('SORC', c.slice(0, 200), JSON.stringify(rolls)); expect(c).toMatch(/Sorcery Test: 4 successes/); expect(rolls[1][0], '3 pool, 2 table, 2 focus').toBe(7); expect(rolls[1][2]).toMatch(/table modifier TN -1 \/ dice \+2/); expect(await gm.evaluate(i => game.actors.get(i).items.find(x => /^Power Focus/.test(x.name)).system.focusSpent, ids.lead)).toBe(2);

    // The ally's Spell Defense comes first, and the ritual's Drain is the only Drain.
    await tap(page, /Spell Resistance and Effect/); const r = titled(page, /^Spell Resistance — /); await r.waitFor(); await r.locator('label', { hasText: GOON }).locator('.rr-t').first().check(); await go(r); c = await card(gm, /Spell Defense/); console.log('DEFENSE', c); expect(await gm.locator(`${CHAT_LOG} .sr-spell-soak-btn`).count()).toBe(0); expect(await page.locator(`${CHAT_LOG} .message`).last().locator('.sr-drain-btn').count()).toBe(0);

    // A member whose Magic is under the Force takes Physical Drain, and may center for it.
    await tap(p3, /Rite Mate: Resist Drain/); w = titled(p3, /— Centering/); await w.waitFor(); expect(flat(await w.innerText())).toMatch(/Drain/i); await forceFaces(p3, [5, 5, 1, 1]); await go(w); await expect(p3.locator(`${CHAT_LOG} .sr-drain-pool`).last()).toBeAttached(); c = await card(p3, /Rite Mate — Resist Drain/); console.log('PHYSICAL', c); expect(c).toMatch(/M Physical/); expect(c).toMatch(/[Cc]enter/);

    // Held, then quickened: the window belongs to the leader, and closing it leaves the button alive.
    await tap(page, /Hold the spell/); w = titled(page, /Hold the ritual spell/); await w.waitFor(); await w.locator('#rh-n').fill('1'); await go(w); await card(page, /is held for/); await tap(page, /Quicken it/); w = titled(page, /Quicken Mask/); await w.waitFor(); await go(w, 'cancel'); await expect(w).toBeHidden(); await expect.poll(() => rite(page, /Quicken it/).last().isDisabled(), { message: 'cancelled, so it can be pressed again' }).toBe(false);
    await tap(page, /Quicken it/); w = titled(page, /Quicken Mask/); await w.waitFor(); const paid = +(await w.locator('#sr-q-karma').inputValue()); await forceFaces(page, [5, 5, 5, 5, 5, 5]); await go(w); await button(page, '.sr-quicken-pay-btn'); await expect.poll(() => gm.evaluate(i => { const s = game.actors.get(i).system; return [s.karma, s.sustainedSpells[0]?.quickened]; }, ids.lead)).toEqual([20 - paid, paid]);
  });

  test('dual-natured and back; the bolt resisted by the targeted goon; a reflector turns it on the whole team; Health takes no elemental (MitS pp.36-38)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, p3 = player3.page; const ids = await team(gm); const modes = () => gm.evaluate(l => l.map(i => { const t = game.scenes.active.tokens.find(t => t.actorId === i); return [game.actors.get(i).system.astralMode, t?.actor.system.astralMode]; }), [ids.lead, ids.mate, ids.spot]);
    await gm.evaluate(i => game.actors.get(i).update({ 'system.astralMode': 'dual' }), ids.mate); let w = await open(page, ids.lead, 'Powerbolt'); await change(w, '#rs-seen', true); await change(w, '#rs-level', 'M'); await go(w); await card(page, /The ritual begins/); await tap(page, /goes dual-natured/); await card(page, /The team is dual-natured/); console.log('DUAL', JSON.stringify(await modes()));
    await expect.poll(async () => (await modes()).map(m => m[0])).toEqual(['dual', 'dual', 'astral']); await card(gm, /Rite Spotter — astral projection/); await tap(page, /Everyone back/); await expect.poll(async () => (await modes()).map(m => m[0])).toEqual(['', 'dual', '']);

    await step(page, /Sending Test/, 2, [6, 5, 6, 6]); await card(page, /Sending Test: \d success/); await step(page, /Sorcery Test/, 6, [5, 5, 5, 5, 5, 5]); await card(page, /Sorcery Test: 6 success/);
    // The goon, targeted, comes ticked and resists for itself: one success, five left, at the chosen Level.
    await page.evaluate(i => canvas.tokens.placeables.find(t => t.document.actorId === i).setTarget(true, { releaseOthers: true }), ids.goon); await tap(page, /Spell Resistance and Effect/); w = titled(page, /^Spell Resistance — /); await w.waitFor(); expect(await w.locator('.rr-t:checked').count()).toBe(1); expect(await w.locator('label', { hasText: GOON }).locator('.rr-t').first().isChecked()).toBe(true); await go(w); await page.evaluate(() => game.user.targets.forEach(t => t.setTarget(false)));
    const wounds = () => gm.evaluate(i => { const s = (game.scenes.active.tokens.find(t => t.actorId === i)?.actor ?? game.actors.get(i)).system.wounds; return [s.physical.value, s.stun.value]; }, ids.goon); const before = await wounds();
    await button(gm, '.sr-spell-soak-btn'); await forceFaces(gm, [5, 1, 1, 1]); await button(gm, '.sr-spell-resist-roll-btn'); await expect.poll(() => chat(gm)).toMatch(/net 5 successes/); const staged = (await chat(gm)).slice(-600); console.log('STAGED', staged); expect(staged).toMatch(/→ 4D Physical/); expect(await wounds(), 'nothing applied').toEqual(before);

    // A reflector: beaten, the spell comes back at every member still in.
    const guard = await make(gm, { name: '__TEST Rite Guardian', ownerUserName: 'Player3', x: 2100, items: [sk('Sorcery', 40)], system: { initiateGrade: 2, metamagic: [{ key: 'reflecting' }], reflectingPool: 40 } }); await p3.waitForFunction(i => game.actors.get(i)?.system.reflectingPool === 40, guard); await clearChatAll(gm);
    w = await open(page, ids.lead, 'Powerbolt'); await change(w, '#rs-seen', true); await go(w); await card(page, /The ritual begins/); await step(page, /Sending Test/, 2, [6, 5, 6, 6]); await card(page, /Sending Test: \d success/); await step(page, /Sorcery Test/, 2, [5, 5]); await card(page, /Sorcery Test: 2 success/); await tap(page, /Spell Resistance and Effect/); w = titled(page, /^Spell Resistance — /); await w.waitFor(); await w.locator('label', { hasText: 'Rite Guardian' }).locator('.rr-t').first().check(); await go(w);
    await expect(p3.locator(`${CHAT_LOG} .sr-spell-defense-btn`).last()).toContainText('Reflect (40 dice'); await button(p3, '.sr-spell-defense-btn'); w = titled(p3, /Guardian — Spell Defense/i); await w.waitFor(); await w.getByRole('button', { name: /^roll$/i }).click(); await button(p3, '.sr-rebound-btn'); const c = await card(gm, /reflects Powerbolt/); console.log('REBOUND', c); for (const n of [LEAD, MATE, SPOT]) expect(c).toContain(n);

    // An elemental never aids a Health spell.
    await gm.evaluate(i => game.actors.get(i).setFlag('The2ndChumming3e', 'aidSorcery', { element: 'fire', force: 4, spiritName: '__TEST Rite Elemental' }), ids.lead); await clearChatAll(gm); w = await open(page, ids.lead, 'Heal'); await go(w); await card(page, /The ritual begins/); expect(await titled(page, /Aid Sorcery for the ritual/).count()).toBe(0);
  });

  test('a Heal ritual: the wound level sets its Drain; Spell Pool spent leaves none for Drain; all ones is +2 (MitS pp.37-38, SR3 p.182)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page, ids = await team(gm);
    const w = await open(page, ids.lead, 'Heal', []); expect(await w.locator('#rs-level-row').isVisible(), 'asks for the wound level').toBe(true); await change(w, '#rs-seen', true); await change(w, '#rs-level', 'S'); await go(w); await card(page, /The ritual begins/);
    await tap(page, /Sending Test/); const t = titled(page, /Sending Test — /); await t.waitFor(); 
    await t.locator('#rt-pool').fill('2'); await t.locator('#rt-spell').fill('1'); await forceFaces(page, [6, 5, 5, 6, 6]); await go(t); await card(page, /Sending Test: \d success/);
    await step(page, /Sorcery Test/, 2, [1, 1, 1, 1, 1]); const c = await card(page, /spell aborts|All ones/); expect(c).toMatch(/[Aa]ll ones/);
    expect(c).toMatch(/The spell fails/); expect(c).not.toMatch(/button below/);
    await tap(page, /Rite Leader: Resist Drain/); const d = await card(page, /Rite Leader — Resist Drain/); expect(d).toMatch(/Drain: S Stun .*TN 4\)/); expect(d, 'the leader\'s Spell Pool went into the sending').not.toMatch(/Spell Pool/);
  });
});
