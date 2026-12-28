/**
 * Good Karma from Magic in the Shadows — LIVE-CHECKS.md §183 (MitS pp.44-45, 98, 100, 104, 110-116) — and learning a technique by astral
 * quest, §170 (MitS pp.69-70). The player buys from Spend Karma; the GM undoes from the ledger.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST GK Mage', ADEPT = '__TEST GK Adept', MUNDANE = '__TEST GK Mundane', FIRE = '__TEST GK Fire', FREE = '__TEST GK Free';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 5 } };

test.describe('Good Karma from Magic in the Shadows', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2 }) => {
    for (const p of [janitor.page, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, janitor.page); await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = [];
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(player2.page, janitor.page); await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });
  const make = async (gm, name, system, items = [], owner = 'Player2') => { const a = await createTestActor(gm, { name, ownerUserName: owner, withToken: false, system: { attributes, ...system }, items }); created.push(a.id); return a.id; };
  const spirit = async (gm, name, flags, owner = false) => { const id = await gm.evaluate(async ({ name, flags, owner }) => (await Actor.create({ name, type: 'npc', ownership: { default: 0, ...(owner ? { [game.users.getName('Player2').id]: 3 } : {}) }, flags: { The2ndChumming3e: { isSpirit: true, ...flags } } })).id, { name, flags, owner }); created.push(id); return id; };
  const calc = async (page, id) => { await closeDialogs(page); await fireAndForget(page, `const a = game.actors.get('${id}'); await a.sheet.render({ force: true }); await a.sheet.constructor._onSpendKarmaCalculator.call(a.sheet);`); const c = titled(page, /^\s*Spend Karma/); await c.waitFor(); return c; };
  const rows = c => c.evaluate(d => Object.fromEntries([...d.querySelectorAll('input[name="karma-choice"]')].map(i => [i.value, i.closest('label').textContent.replace(/\s+/g, ' ').trim()])));
  /** Spend Karma → the row → its own window. */
  const choose = async (page, id, value, title) => { const c = await calc(page, id); await c.evaluate((d, v) => { d.querySelector(`input[name="karma-choice"][value="${v}"]`).checked = true; }, value); await press(c.locator('button[data-action="spend"]')); if (!title) return null; const w = titled(page, title); await w.waitFor(); return w; };
  const set = (w, v) => w.evaluate((d, v) => { for (const [k, x] of Object.entries(v)) { const c = d.querySelector(`[data-k="${k}"]`); if (c.type === 'checkbox') c.checked = x; else c.value = x; c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); } return d.querySelector('#sk-preview').innerHTML; }, v);
  const go = (w, action = 'ok') => press(w.locator(`button[data-action="${action}"]`));
  const karma = (page, id) => page.evaluate(i => game.actors.get(i).system.karma, id);
  const lastCard = async (page, re) => { const m = page.locator(`${CHAT_LOG} .message`, { hasText: re }).last(); await m.waitFor({ state: 'attached' }); return m; };
  const spy = p => p.evaluate(() => { if (!window.__w) { window.__w = []; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(m); return o.call(this, m, ...r); }; } return window.__w.splice(0).join(' | '); });
  /** The GM's ↺ on the newest line that can be undone: what the window lists, then Undo. */
  const undo = async (gm, id, reason) => { const when = await gm.evaluate(({ id, reason }) => game.sr3e.Ledger.of(game.actors.get(id).system).findLast(e => (e.reason ?? '').includes(reason))?.when, { id, reason }); expect(when, reason).toBeTruthy();
    await fireAndForget(gm, `const a = game.actors.get('${id}'); await a.sheet.render({ force: true }); await a.sheet.constructor._onUndoKarmaSpend.call(a.sheet, null, { dataset: { when: '${when}', kind: 'karma' } });`); const w = titled(gm, /^\s*Undo —/); await w.waitFor(); const t = flat(await w.innerText()); await go(w, 'undo'); await w.waitFor({ state: 'hidden' }); return t; };

  test('the rows, a watcher, a guard elemental, a serviteur, and the ↺ of each (MitS pp.98-104)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const id = await make(gm, MAGE, { magicType: 'Full Magician', magicTradition: 'Hermetic', karma: 100, nuyen: 9000, metamagic: [{ key: 'quickening', area: '', via: 'grade', grade: 1 }], initiateGrade: 1,
      sustainedSpells: [{ id: 'aaa', name: 'Armor', force: 3 }] }, [{ name: 'Power Focus (Rating 3)', type: 'gear', system: { rating: 3 } }]);
    const ad = await make(gm, ADEPT, { magicType: 'Adept', karma: 100 });
    const fire = await spirit(gm, FIRE, { spiritType: 'elemental', spiritTypeKey: 'fire_elemental', force: 4, services: 3, conjurerId: id, conjurerRef: id });
    let r = await rows(await calc(page, id)); const text = Object.values(r).join(' | '); console.log('ROWS', text.slice(-900));
    for (const re of [/Initiate to grade 2…/, /Quicken Armor…/, /Watcher spirit…/, /Bind __TEST GK Fire as a site guard.*Force 4/, /Ally spirit/, /First bonding: Power Focus/, /Become a serviteur/]) expect(text).toMatch(re);
    expect(text).not.toMatch(/Give Good Karma to a free spirit|Join a magical group/);
    expect(Object.values(await rows(await calc(gm, id))).join('|')).toMatch(/Join a magical group… \(GM window\)/);
    const a = Object.keys(await rows(await calc(page, ad))); expect(a.filter(k => /^(watcher|guard|ally)/.test(k))).toEqual([]);

    for (const [v, title] of [['launch:initiate', /Initiate to grade/], ['launch:quicken:aaa', /Quicken Armor/]]) { await choose(page, id, v, title); await closeDialogs(page); }
    await choose(gm, id, 'launch:group', /Magical Groups/).catch(async () => { await gm.locator('.window-title', { hasText: 'Magical Groups' }).first().waitFor(); }); await gm.evaluate(() => { for (const w of [...foundry.applications.instances.values()]) if (/Magical Groups/.test(w.title ?? '')) w.close(); });
    expect(await karma(gm, id), 'cancelled: nothing spent').toBe(100);

    let w = await choose(page, id, 'watcher', /Watcher spirit/); expect(await set(w, { weeks: 5, units: 3 })).toBe('2 Karma + 3 units (3,000¥)'); await go(w); await expect.poll(() => karma(gm, id)).toBe(98);
    expect(flat(await (await lastCard(page, /conjures a watcher/)).textContent())).toMatch(/2 Karma paid and 3 units.*3,000¥/); expect(await gm.evaluate(i => game.actors.get(i).system.nuyen, id)).toBe(9000);
    expect(await undo(gm, id, 'Watcher for 5 weeks')).toMatch(/Refund 2 Good Karma/); await expect.poll(() => karma(gm, id)).toBe(100);

    const bound = () => page.evaluate(i => game.sr3e.SR3EConjuring.boundCount(game.actors.get(i)), id); const tab = () => page.evaluate(i => game.actors.get(i).sheet.element.querySelector('.tab[data-tab="magic"]').textContent.replace(/\s+/g, ' '), id);
    const flags = () => gm.evaluate(i => { const f = game.actors.get(i).flags.The2ndChumming3e; return [!!f.guard, (f.guardUntil - (f.guardSince ?? 0)) / 86400]; }, fire);
    expect(await bound()).toBe(1); expect(await tab()).toMatch(/1 \/ 4 elementals bound/);
    w = await choose(page, id, `guard:${fire}`, /as a guard/); await go(w); await expect.poll(() => karma(gm, id)).toBe(96); await expect.poll(flags).toEqual([true, 366]); await expect.poll(bound).toBe(0); await expect.poll(tab).toMatch(/0 \/ 4 elementals bound/);
    expect(Object.keys(await rows(await calc(page, id)))).not.toContain(`guard:${fire}`);
    const u = await undo(gm, id, 'as a site guard'); console.log('UNDO', u); expect(u).toMatch(/Refund 4 Good Karma/); expect(u).toMatch(/__TEST GK Fire: guard → false/); await expect.poll(() => karma(gm, id)).toBe(100); await expect.poll(async () => (await flags())[0]).toBe(false); await expect.poll(tab).toMatch(/1 \/ 4 elementals bound/);

    w = await choose(page, id, 'serviteur', /serviteur/); await go(w); await expect.poll(() => karma(gm, id)).toBe(90); const sv = () => gm.evaluate(i => !!game.actors.get(i).getFlag('The2ndChumming3e', 'serviteur'), id); await expect.poll(sv).toBe(true);
    await expect.poll(async () => Object.keys(await rows(await calc(page, id))).includes('serviteur')).toBe(false); await undo(gm, id, 'Became a serviteur'); await expect.poll(sv).toBe(false); await expect.poll(() => karma(gm, id)).toBe(100);
  });

  test('an ally\'s design and its ritual of change, a first bonding, and too little Karma (MitS pp.45, 110-112)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const id = await make(gm, MAGE, { magicType: 'Full Magician', karma: 100 }, [{ name: 'Power Focus (Rating 3)', type: 'gear', system: { rating: 3 } }]);
    const focus = await gm.evaluate(i => game.actors.get(i).items.find(x => x.type === 'gear').id, id); const count = await gm.evaluate(() => game.actors.size);
    const ally = async kind => { const k = await choose(page, id, 'ally', /^\s*Ally spirit/); await go(k, kind); const w = titled(page, kind === 'design' ? /Design an ally/ : /Ritual of change/); await w.waitFor(); return w; };
    let w = await ally('design'); let p = await set(w, { force: 4, forms: 3, strength: 7 }); expect(p).toMatch(/^47 Karma · complexity 9 \(formula TN 9, 18 days at one success\)/);
    p = await set(w, { force: 2, forms: 1, strength: 0, pool: 5 }); console.log('AMBER', p); expect(p).toMatch(/--sr-amber.*twice/i);
    await set(w, { force: 4, forms: 3, strength: 7, pool: 1 }); await go(w, 'plan'); await lastCard(page, /Plan only — no Karma charged/); expect(await karma(gm, id)).toBe(100);
    w = await ally('design'); await set(w, { force: 4, forms: 3, strength: 7 }); await go(w, 'pay'); await expect.poll(() => karma(gm, id)).toBe(53); expect(flat(await (await lastCard(page, /designs an ally/)).textContent())).toMatch(/Costs 1 Magic Point for ever/); expect(await gm.evaluate(() => game.actors.size), 'no actor is made').toBe(count);

    w = await ally('change'); p = await set(w, { force: 4, b0: 4, b1: 6 }); expect(p).toMatch(/^9 Karma · Conjuring TN 6 .*· 4 days at one success, 4,000¥/); p = await set(w, { k0: 3, k1: 4 }); expect(p).toMatch(/^12 Karma · Conjuring TN 7 /); await go(w, 'plan'); await lastCard(page, /ritual of change on an ally.*Plan only/); expect(await karma(gm, id)).toBe(53);

    expect((await rows(await calc(page, id)))[`fbond:${focus}`]).toMatch(/21/);
    w = await choose(page, id, `fbond:${focus}`, /First bonding/); p = await set(w, { force: 3, virgin: true, units: 3, kinds: 3, orich: 1, succ: 4 }); expect(p).toMatch(/^Costs 12 \(table 21/); p = await set(w, { pays: 5 }); expect(p).toMatch(/pays 5, the enchanter 7/);
    await go(w); await expect.poll(() => karma(gm, id)).toBe(48); await lastCard(page, /the enchanter pays 7/); const bonded = () => gm.evaluate(([i, f]) => !!game.actors.get(i).items.get(f).getFlag('The2ndChumming3e', 'bonded'), [id, focus]); expect(await bonded()).toBe(true);
    await undo(gm, id, 'First bonding of'); await expect.poll(bonded).toBe(false); await expect.poll(() => karma(gm, id)).toBe(53);
    // A stacked focus bonds every purpose at once.
    await gm.evaluate(([i, f]) => game.actors.get(i).items.get(f).update({ 'system.focusStack': [{ kind: 'spirit', force: 2, bonded: false }] }), [id, focus]);
    w = await choose(page, id, `fbond:${focus}`, /First bonding/); console.log('STACK', await set(w, {})); await go(w); const stack = () => gm.evaluate(([i, f]) => game.actors.get(i).items.get(f).system.focusStack.every(x => x.bonded), [id, focus]); await expect.poll(async () => [await bonded(), await stack()]).toEqual([true, true]); await undo(gm, id, 'First bonding of'); await expect.poll(async () => [await bonded(), await stack()]).toEqual([false, false]);

    // One Karma left: the row still opens, the shortage is said, and it is charged.
    await gm.evaluate(i => game.actors.get(i).update({ 'system.karma': 1 }), id); await expect.poll(() => karma(page, id)).toBe(1); await spy(page);
    w = await choose(page, id, 'watcher', /Watcher/); await set(w, { weeks: 3 }); await go(w); await expect.poll(() => spy(page)).toMatch(/has 1 Good Karma — 3 charged anyway/); await expect.poll(() => karma(gm, id)).toBe(-2);
  });

  test('a gift to a free spirit from two clients at once, and what the spirit buys (MitS p.116)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const id = await make(gm, MAGE, { magicType: 'Full Magician', karma: 100 }), mun = await make(gm, MUNDANE, { magicType: 'Mundane', attributes: { ...attributes, magic: { base: 0 } }, karma: 50 });
    const free = await spirit(gm, FREE, { spiritType: 'elemental', spiritTypeKey: 'fire_elemental', force: 5, spiritEnergy: 3, free: true });
    const held = () => gm.evaluate(i => game.actors.get(i).getFlag('The2ndChumming3e', 'spiritKarma') ?? 0, free);
    let w = await choose(page, id, 'donate', /free spirit/); expect(await set(w, { spirit: free, gift: 3 })).toMatch(/1:1 — you pay 3 Karma/);
    const g = await choose(gm, mun, 'donate', /free spirit/); expect(await set(g, { spirit: free, gift: 3 })).toMatch(/3:1 — you pay 9 Karma/); expect(await set(g, { ritual: true })).toMatch(/2:1 — you pay 6 Karma/); await set(g, { ritual: false });
    await Promise.all([go(w), go(g)]); await expect.poll(held).toBe(6); expect([await karma(gm, id), await karma(gm, mun)]).toEqual([97, 41]);
    const c = await lastCard(page, /gives __TEST GK Free/); expect(flat(await c.textContent())).toMatch(/It now holds [36]\./); expect(await c.locator('.sr-spiritkarma-btn').isDisabled(), 'the GM\'s button').toBe(true);

    const buys = async (state, use) => { await gm.evaluate(({ i, s }) => game.actors.get(i).update(Object.fromEntries(Object.entries(s).map(([k, v]) => [`flags.The2ndChumming3e.${k}`, v]))), { i: free, s: state }); await clearChatAll(gm); await closeDialogs(gm);
      await fireAndForget(gm, `const { SR3ESpiritKarma } = await import('/systems/The2ndChumming3e/scripts/SR3ESpiritKarma.js'); await SR3ESpiritKarma.press({ spiritRef: '${free}' });`); const d = titled(gm, /spends Good Karma/); await d.waitFor();
      const off = await d.evaluate(e => [...e.querySelectorAll('input[name="sk-use"]:disabled')].map(x => x.value)); if (use) { await d.locator(`input[value="${use}"]`).evaluate(e => { e.checked = true; }); await go(d); await lastCard(gm, /__TEST GK Free spends/); }
      return { off, card: use ? flat(await (await lastCard(gm, /__TEST GK Free spends/)).textContent()) : '', now: await gm.evaluate(i => { const a = game.actors.get(i), f = a.flags.The2ndChumming3e; return [f.force, f.spiritEnergy, f.spiritKarma, a.system.karmaPool ?? 0]; }, free) }; };
    let o = await buys({ force: 5, spiritEnergy: 3, spiritKarma: 18 }, 'force'); console.log('FORCE', o.card); expect(o.now.slice(0, 3)).toEqual([6, 2, 0]); expect(o.card).toMatch(/Attributes and powers are the GM's to raise/);
    o = await buys({ force: 5, spiritEnergy: 3, spiritKarma: 16 }, 'force'); console.log('CONVERT', o.card); expect(o.now.slice(0, 3)).toEqual([6, 0, 0]);
    const pool = o.now[3]; o = await buys({ force: 5, spiritEnergy: 3, spiritKarma: 12 }, 'pool'); expect(o.now).toEqual([5, 3, 2, pool + 1]);
    expect((await buys({ force: 5, spiritEnergy: 5, spiritKarma: 12 }, null)).off).toContain('se'); await closeDialogs(gm);
  });

  test('a technique learned by astral quest: nothing rolled, one of three answers, and failures that count (MitS pp.69-70)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const known = n => ['centering', 'shielding', 'quickening'].slice(0, n).map(key => ({ key, area: '', via: 'grade', grade: 1 }));
    const id = await make(gm, MAGE, { magicType: 'Full Magician', magicTradition: 'Hermetic', karma: 20, initiateGrade: 2, metamagic: known(2) });
    const open = async tech => { await closeDialogs(page); await fireAndForget(page, `await game.sr3e.SR3EInitiationTests.open(game.actors.get('${id}'));`.replace('game.sr3e.SR3EInitiationTests', `(await import('/systems/The2ndChumming3e/scripts/SR3EInitiationTests.js')).SR3EInitiationTests`)); const w = titled(page, /Initiation tests/); await w.waitFor(); await w.locator('#it-test').selectOption('learn'); await w.locator('#it-teacher').selectOption('quest'); if (tech) await w.locator('#it-tech').selectOption(tech); return w; };
    const info = async w => flat(await w.locator('#it-info').innerText()); const sys = k => gm.evaluate(({ i, k }) => foundry.utils.deepClone(game.actors.get(i).system[k]), { i: id, k });
    let w = await open(); expect(await info(w)).toMatch(/Quest Rating 2 .*target number 2; the quest takes 2 days/); for (const s of ['#it-rating', '#it-group', '#it-price']) await expect(w.locator(s)).toBeHidden();
    for (const [n, re] of [[3, /Quest Rating 3 .*target number 3; the quest takes 3 days/], [0, /Quest Rating 0 .*target number 2; the quest takes 1 day /]]) { await gm.evaluate(({ i, m }) => game.actors.get(i).update({ 'system.metamagic': m }), { i: id, m: known(n) }); await page.waitForFunction(([i, n]) => game.actors.get(i).system.metamagic.length === n, [id, n]); expect(await info(await open())).toMatch(re); }
    const quest = async (tech, button) => { await clearChatAll(gm); const d = await open(tech); const said = await info(d); await spy(page); await go(d); const c = await lastCard(page, /by astral quest/); const t = flat(await c.textContent()); const b = c.locator('.sr-init-record-btn'); expect(await b.count()).toBe(3); expect(await gm.evaluate(() => game.messages.size), 'only the card: no dice').toBe(1); await press(b.filter({ hasText: button })); return { said, t, warned: await spy(page), b }; };
    let q = await quest('masking', /Quest failed/); console.log('QUEST', q.t); expect(q.t).toMatch(/home metaplane of their totem, a mage to a random hermetic one/); await expect.poll(async () => (await sys('metamagicAttempts')).length).toBe(1);
    await expect.poll(() => q.b.evaluateAll(x => x.filter(e => !e.disabled).length), { message: 'only one can be pressed' }).toBe(0);
    q = await quest('masking', /Quest succeeded/); console.log('AGAIN', q.said, '|', q.warned); expect(q.said).toMatch(/⚠.*grade/); expect(q.warned).toMatch(/grade/); await expect.poll(() => sys('metamagic')).toMatchObject([{ key: 'masking', via: 'quest', grade: 2 }]); expect(await sys('metamagicAttempts')).toEqual([]);
    await expect.poll(() => page.evaluate(async i => { const s = game.actors.get(i).sheet; if (!s.rendered) await s.render({ force: true }); return s.element.querySelector('.sr-initiation').textContent; }, id)).toMatch(/Masking/);
    for (let i = 0; i < 3; i++) { await quest('reflecting', /Quest failed/); await expect.poll(async () => { const a = (await sys('metamagicAttempts'))[0]; return a?.failures ?? a?.count ?? JSON.stringify(a); }).toBe(i + 1); }
    let s = await info(await open('reflecting')); console.log('THIRD', s); expect(s).toMatch(/never/); await quest('cleansing', /all 1s/); await expect.poll(async () => (await sys('metamagicAttempts')).length).toBe(2); s = await info(await open('cleansing')); expect(s).toMatch(/never/);
  });
});
