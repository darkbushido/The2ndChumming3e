/**
 * Anchoring foci from the owner's sheet — LIVE-CHECKS.md §176 (MitS pp.45, 70-73, 169): bonding, linking a spell and its Drain, a failed link, firing it with the noted
 * dice, turning it off (which must empty it), and an anchor beaten or killed in astral combat.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Anchor Mage', NOVICE = '__TEST Anchor Novice';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating, category = '', linkedAttribute = 'willpower') => ({ name, type: 'skill', system: { rating, category, linkedAttribute } });
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 6 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const forceFaces = (page, faces, rest = 1) => page.evaluate(({ f, rest }) => { window.__faces = [...f, ...Array(80).fill(rest)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, { f: faces, rest });

test.describe('anchoring foci', () => {
  test.describe.configure({ timeout: 200_000 });
  let created = [], combat = null, gmWas = null;
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    player3.page.setDefaultTimeout(20_000);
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
  const change = (w, sel, v) => w.locator(sel).evaluate((e, v) => { if (typeof v === 'boolean') e.checked = v; else e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const spy = p => p.evaluate(() => { if (!window.__w) { window.__w = []; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(m); return o.call(this, m, ...r); }; } return window.__w.splice(0).join(' | '); });
  const RE = 'Reusable Anchoring Focus [10]', EX = 'Expendable Anchoring Focus [4]';
  const spells = [spell('Armor', 'Manipulation', { force: 5, duration: 'Sustained', drain: '+2(M)', target: '6' }), spell('Detect Enemies', 'Detection', { type: 'Mana', force: 5, duration: 'Sustained', drain: '+1(M)', target: '4' }), spell('Fireball', 'Elemental', { force: 4, drain: '+3(+1DL)' })];
  const mage = (gm, more = {}, bonded = true) => make(gm, { name: MAGE, ...more, system: { magicType: 'Full Magician', magicTradition: 'Hermetic', karma: 60, initiateGrade: 1, metamagic: [{ key: 'anchoring', via: 'grade' }], ...more.system },
    items: [sk('Sorcery', 6), ...spells, ...[[RE, 10, 'anchorre'], [EX, 4, 'anchorexp']].map(([name, rating, focusKind]) => ({ name, type: 'gear', system: { rating, focusKind }, flags: { The2ndChumming3e: { bonded } } }))] });
  const magic = (page, id) => page.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'magic'; await s.render({ force: true }); }, id);
  const row = (page, id, name) => page.evaluate(([i, n]) => { const a = game.actors.get(i), it = a.items.getName(n), b = a.sheet.element.querySelector(`[data-action="anchorLink"][data-item-id="${it.id}"]`); const d = b?.closest('.sr-bd-note') ?? [...a.sheet.element.querySelectorAll('.sr-bd-note')].find(x => x.querySelector(`[data-item-id="${it.id}"]`)); return d ? d.textContent.replace(/\s+/g, ' ').trim() : null; }, [id, name]);
  const act = async (page, id, name, a) => { await closeDialogs(page); await magic(page, id); await page.evaluate(([i, n, a]) => { const x = game.actors.get(i); x.sheet.element.querySelector(`[data-action="${a}"][data-item-id="${x.items.getName(n).id}"]`).click(); }, [id, name, a]); };
  const anchor = (gm, id, name) => gm.evaluate(([i, n]) => { const s = game.actors.get(i).items.getName(n).system; return { spell: s.anchor?.spellName ?? '', dice: s.anchor?.dice ?? null, dead: s.focusDestroyed }; }, [id, name]);
  /** Open Link, fill it, roll with these faces. */
  const link = async (page, id, name, spellName, set, faces) => { await act(page, id, name, 'anchorLink'); const w = titled(page, /Link a spell to/); await w.waitFor(); await change(w, '#an-spell', await w.locator('#an-spell option', { hasText: spellName }).getAttribute('value')); for (const [k, v] of set) await change(w, k, v); const note = flat(await w.innerText()); await forceFaces(page, faces); await go(w); await expect(w).toBeHidden(); return note; };
  const detId = (page, id) => page.evaluate(i => game.actors.get(i).items.getName('Detect Enemies').id, id);
  const stored = (gm, id, name, spellName, more = {}) => gm.evaluate(async ([i, n, sn, more]) => { const a = game.actors.get(i), s = a.items.getName(sn); await a.items.getName(n).update({ 'system.anchor': { spellName: sn, spellId: s.id, force: s.system.force, dice: 7, detection: null, trigger: '', drainStr: s.system.drain, spellType: s.system.type, spellTarget: s.system.target, category: s.system.category, duration: s.system.duration, triggered: false, ...more }, 'system.focusActive': true }); }, [id, name, spellName, more]);

  test('bonding, linking, the retry and the anchor destroyed (MitS pp.45, 70-72)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page; const id = await mage(gm, {}, false); await spy(page); await magic(page, id);
    await page.evaluate(() => { const A = game.sr3e.SR3EActor; window.__then = []; if (!A.__thenSpied) { A.__thenSpied = true; const was = A.rollThen; A.rollThen = function (a, d, tn, ...r) { window.__then.push([d, tn]); return was.call(this, a, d, tn, ...r); }; } });
    const r0 = await row(page, id, RE); console.log('ROWEMPTY', r0); expect(r0).toMatch(/empty — no spell linked/); expect(r0).toMatch(/Link a spell…/); expect(r0).not.toMatch(/Trigger|Turn off/);
    // Bonding through the sheet's own Spend Karma: 3 a point for the reusable, 1 for the expendable.
    const bond = async name => { await closeDialogs(page); await fireAndForget(page, `const a = game.actors.get('${id}'); await a.sheet.constructor._onSpendKarmaCalculator.call(a.sheet);`); const w = page.locator('.application.dialog').filter({ has: page.locator('input[value^="focus:"]') }).first(); await w.waitFor(); const said = await w.evaluate((e, n) => { const i = [...e.querySelectorAll('input[value^="focus:"]')].find(x => x.closest('label, tr, div').textContent.includes(n)); i.checked = true; return i.closest('label, tr, div').textContent.replace(/\s+/g, ' '); }, name); console.log('BOND', said); await w.getByRole('button', { name: /Spend Karma/i }).click(); };
    const karma = () => gm.evaluate(i => game.actors.get(i).system.karma, id); await bond(RE); await expect.poll(karma).toBe(30); await bond(EX); await expect.poll(karma).toBe(26); await expect.poll(() => page.evaluate(i => game.actors.get(i).items.filter(x => x.getFlag('The2ndChumming3e', 'bonded')).length, id)).toBe(2);

    // Armor alone: 2 Sorcery and 3 Spell Pool against TN 5.
    const pool = () => gm.evaluate(i => game.actors.get(i).system.derived.availableSpellPool, id); const p0 = await pool(); console.log('SPOOL', p0); let note = await link(page, id, RE, 'Armor', [['#an-cast', '7'], ['#an-castpool', '1'], ['#an-lsorc', '2'], ['#an-lpool', '3']], [5, 5, 1, 1, 1]); console.log('LINKWIN', note); expect(note).toMatch(/Holds 5 of 10 Force/);
    let c = await card(page, /Armor linked/); console.log('LINKED', c); expect(c).toMatch(/2 successes: Armor \[F5\] is stored with 7 dice/); expect(c).toMatch(/Linking Drain 5M/); await expect.poll(pool).toBe(p0 - 4); expect(await page.evaluate(() => window.__then.shift()), 'only the dice kept back, at the Force').toEqual([5, 5]); await magic(page, id); await expect.poll(() => row(page, id, RE)).toMatch(/Armor \[F5\], 7 dice.*active — dual-natured/);
    expect(await player3.page.locator(`${CHAT_LOG} .sr-drain-btn`).last().isDisabled(), 'not another player\'s').toBe(true); await button(page, '.sr-drain-btn'); await expect(page.locator(`${CHAT_LOG} .sr-drain-pool`).last()).toBeAttached(); c = await card(page, /Resist Drain/); console.log('LDRAIN', c); expect(c).toMatch(/M Stun|M \(?Stun|5M/);

    // With a detection spell too heavy for it: said, not refused; its own code, + 5 Power and two Levels.
    await gm.evaluate(i => game.actors.get(i).update({ 'system.spellPoolSpent': 0 }), id); await clearChatAll(gm); await spy(page); note = await link(page, id, RE, 'Armor', [['#an-det', await detId(page, id)], ['#an-detforce', '6'], ['#an-detdice', '4'], ['#an-lsorc', '3']], [5, 1, 1]); expect(note).toMatch(/Holds 11 of 10 Force — over/); c = await card(page, /Armor linked/); const said = await spy(page); console.log('DETECT', c, '//', said); expect(said).toMatch(/is 11 — the GM's call/); const [, tn, lvl] = c.match(/Linking Drain (\d+)([LMSD])/); const own = await page.evaluate(() => game.sr3e.SR3EItem.parseDrainFormula('+1(M)', 6, null)); expect([+tn, lvl]).toEqual([own.tn + 5, 'D']);

    // Fail, try again at +2, fail: both Drains, and the expendable one stays empty. Then all 1s.
    await clearChatAll(gm); const retry = async (faces, a = 'go') => { const w = titled(page, /Linking Test failed — try again/); await w.waitFor(); const t = flat(await w.innerText()); await change(w, '#an-rs', '2'); await forceFaces(page, faces); await go(w, a); await expect(w).toBeHidden(); return t; };
    await link(page, id, EX, 'Fireball', [['#an-lsorc', '2']], [2, 1]); let t = await retry([2, 1]); console.log('RETRY', t); expect(t).toMatch(/TN 6 \(\+2\)/); c = await card(page, /Fireball — not linked/); console.log('FAILED', c); expect(c).toMatch(/both Drains are owed now/); expect(c).toMatch(/Resist the spell's Drain \(Fireball\)/); expect(c).toMatch(/Resist Linking Drain \(2M\)/); expect((await anchor(gm, id, EX)).spell).toBe('');
    await clearChatAll(gm); await link(page, id, EX, 'Fireball', [['#an-lsorc', '2']], [2, 1]); await retry([], 'no'); c = await card(page, /Fireball — not linked/); console.log('GAVEUP', c); expect(c, 'giving up counts as failing twice').toMatch(/Resist the spell's Drain/);
    await clearChatAll(gm); await link(page, id, EX, 'Fireball', [['#an-lsorc', '3']], [1, 1, 1]); c = await card(page, /the anchor is destroyed/); console.log('ONES', c); await expect.poll(async () => (await anchor(gm, id, EX)).dead).toBe(true); await magic(page, id); const gone = await row(page, id, EX); console.log('ROWDEAD', gone); expect(gone ?? '').not.toMatch(/Link a spell/);

    const nov = await make(gm, { name: NOVICE, withToken: false, system: { magicType: 'Full Magician' }, items: [sk('Sorcery', 4), spells[0], { name: RE, type: 'gear', system: { rating: 10, focusKind: 'anchorre' } }] }); await clearChatAll(gm); await spy(page); await link(page, nov, RE, 'Armor', [['#an-lsorc', '2']], [5, 1]); await card(page, /Armor linked/); const w = await spy(page); console.log('NOVICE', w); expect(w).toMatch(/is not bonded/); expect(w).toMatch(/does not know Anchoring/);
  });

  test('firing it with the noted dice, turning it off, and astral defeat (MitS pp.71-73)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page; const id = await mage(gm, { system: { wounds: { stun: { value: 3 } } } }); await stored(gm, id, RE, 'Armor'); await stored(gm, id, EX, 'Fireball'); await page.waitForFunction(([i, n]) => game.actors.get(i).items.getName(n).system.anchor?.spellName, [id, EX]);
    const trigger = async name => { await act(page, id, name, 'anchorTrigger'); const w = titled(page, / — trigger/); await w.waitFor(); const t = flat(await w.innerText()); expect(await w.locator('.an-t:checked').count(), 'the owner is ticked').toBe(1); await page.evaluate(() => { const A = game.sr3e.SR3EActor.prototype; if (!window.__pools) { window.__pools = []; const was = A.rollPool; A.rollPool = function (p, tn, ...r) { window.__pools.push([p, tn]); return was.call(this, p, tn, ...r); }; } window.__pools.length = 0; }); await forceFaces(page, [6, 6, 6, 1, 1, 1, 1]); await go(w); await expect(w).toBeHidden(); await expect.poll(() => page.evaluate(() => window.__pools.length)).toBeGreaterThan(0); return [t, await page.evaluate(() => window.__pools[0])]; };
    const [t, rolled] = await trigger(RE); console.log('TRIGGER', t, rolled); expect(rolled, 'the noted dice, the printed TN, no wound modifier').toEqual([7, 6]); await card(page, /goes off/); await expect.poll(() => page.locator(`${CHAT_LOG} .message`).count()).toBeGreaterThan(1); const log = await chat(page); console.log('FIRED', log.slice(0, 1500));
    await expect(page.locator(`${CHAT_LOG} .sr-drain-btn`, { hasText: MAGE }).last()).toBeAttached(); expect(await player3.page.locator(`${CHAT_LOG} .sr-sustain-btn`).last().isDisabled()).toBe(true); await button(page, '.sr-sustain-btn'); const sw = titled(page, /[Ss]ustain/); await page.waitForTimeout(1500); if (await sw.count()) { console.log('SUSTAIN', flat(await sw.innerText())); await go(sw, await sw.evaluate(e => e.querySelector('footer button[data-action]').dataset.action)); }
    await expect.poll(() => gm.evaluate(i => game.actors.get(i).system.sustainedSpells.map(e => [e.name, e.focus]), id)).toEqual([['Armor', true]]); expect(await gm.evaluate(i => game.sr3e.SR3EActor.sustainTN?.(game.actors.get(i)) ?? 0, id)).toBe(0);

    // Off: the reusable one is EMPTY and must be linked again; no Drain is owed, it went off. The expendable never did, and is used up.
    await clearChatAll(gm); await act(page, id, RE, 'anchorOff'); let c = await card(page, /turned off/); console.log('OFF', c); expect(c).toMatch(/linked again/); expect(c).not.toMatch(/Resist/); await expect.poll(async () => (await anchor(gm, id, RE)).spell, { message: 'emptied' }).toBe(''); await magic(page, id); expect(await row(page, id, RE)).toMatch(/empty — no spell linked/);
    await act(page, id, EX, 'anchorOff'); c = await card(page, /used up/); console.log('USEDUP', c); expect(c).toMatch(/never triggered.*Resist Fireball Drain/); await expect.poll(() => anchor(gm, id, EX)).toMatchObject({ spell: '', dead: true });

    const beat = async (name, spellName, how, more = {}) => { await clearChatAll(gm); await stored(gm, id, name, spellName, more); await page.waitForFunction(([i, n, s]) => game.actors.get(i).items.getName(n).system.anchor?.spellName === s, [id, name, spellName]); await act(page, id, name, 'anchorDefeated'); const w = titled(page, /Anchor in astral combat/); await w.waitFor(); await go(w, how); const c = await card(page, /in astral combat/); console.log('BEATEN', c); return c; };
    c = await beat(RE, 'Armor', 'd', { triggered: true }); expect(c).toMatch(/is lost/); expect(c).not.toMatch(/Resist/); await expect.poll(async () => (await anchor(gm, id, RE)).spell).toBe('');
    c = await beat(RE, 'Armor', 'd'); expect(c).toMatch(/is lost.*never triggered.*Resist Armor Drain/); await expect.poll(async () => (await anchor(gm, id, RE)).spell).toBe('');
    c = await beat(RE, 'Fireball', 'd'); expect(c).toMatch(/goes off now/); expect((await anchor(gm, id, RE)).spell).toBe('Fireball'); c = await beat(RE, 'Fireball', 'k'); expect(c).toMatch(/killed.*Resist Fireball Drain/); await expect.poll(() => anchor(gm, id, RE)).toMatchObject({ spell: '', dead: true });
  });
});
