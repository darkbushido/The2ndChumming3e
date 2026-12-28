/**
 * Buying and building, the leftovers — LIVE-CHECKS.md §45 (a found source paid, medkit supplies, the poor contact), §72, §79, §81, §95 (a dropped vehicle), §197 (the packs' gyro),
 * §199 (a gun designed from a frame brought into Foundry, an internal smartgun, a Carbine's FCU), §213 (archetypes' neurological implants).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';
import { GearDesign } from '../../scripts/data/gear-design.mjs';

const BUYER = '__TEST Odd Buyer';
const flat = s => s.replace(/\s+/g, ' ').trim();
const text = l => l.innerText().then(flat);
const press = loc => loc.evaluate(e => e.click());
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const attributes = { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 5 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 } };

test.describe('buying and building, the leftovers', () => {
  test.describe.configure({ timeout: 180_000 });
  let gm, page, id, created = [], was;
  test.beforeEach(async ({ janitor, player2 }) => {
    gm = janitor.page; page = player2.page; for (const p of [gm, page]) p.setDefaultTimeout(15_000); await closeDialogs(gm, page); await clearChatAll(gm); await sweepTestActors(gm);
    was = await gm.evaluate(async s => { const w = { mode: game.settings.get(s, 'timeMode'), waits: foundry.utils.deepClone(game.settings.get(s, 'pendingWaits')) }; await game.settings.set(s, 'timeMode', 'downtime'); await game.settings.set(s, 'pendingWaits', { orders: [], recoveries: [] }); return w; }, SYSTEM);
    id = (await createTestActor(gm, { name: BUYER, ownerUserName: 'Player2', x: 1300, y: 1700, system: { attributes, nuyen: 100000, metatype: 'human' }, items: [{ name: 'Moonstone', type: 'contact', system: { archetype: 'Talismonger', connection: 1 } }, { name: 'Frankie', type: 'contact', system: { archetype: 'Fixer', connection: 2 } }] })).id; created = [id];
    await page.waitForFunction(i => game.actors.get(i)?.items.size > 1, id);
    for (const p of [gm, page]) await p.evaluate(() => { window.__random = Math.random; Math.random = function () { return (new Error().stack ?? '').includes('_rollWave') ? 0.7 : window.__random.call(Math); }; });
  });
  test.afterEach(async () => {
    await gm.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; }).catch(() => {}); await page.evaluate(async i => { if (window.__random) Math.random = window.__random; delete window.__random; for (const x of game.actors.get(i)?.items ?? []) await x.sheet?.close({ animate: false }); await game.actors.get(i)?.sheet?.close({ animate: false }); }, id).catch(() => {});
    await gm.evaluate(async ({ s, w }) => { await game.settings.set(s, 'timeMode', w.mode); await game.settings.set(s, 'pendingWaits', w.waits); }, { s: SYSTEM, w: was }); await closeDialogs(page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const fromPack = (name, re) => gm.evaluate(async ({ name, re }) => { for (const p of game.packs.filter(x => x.documentName === 'Item' && new RegExp(re).test(x.collection))) { const e = [...p.index].find(i => i.name === name); if (e) { const o = (await p.getDocument(e._id)).toObject(); delete o._id; return o; } } throw new Error(name); }, { name, re });
  const give = async (...items) => { const ids = await gm.evaluate(async ({ id, items }) => { const out = []; for (const o of items) out.push((await game.actors.get(id).createEmbeddedDocuments('Item', [o]))[0].id); return out; }, { id, items }); await page.waitForFunction(({ id, ids }) => ids.every(i => game.actors.get(id).items.get(i)), { id, ids }); return ids; };
  const open = async p => { await fireAndForget(p, `await game.sr3e.SR3EPurchase.open(game.actors.get('${id}'));`); const d = p.locator('.application.dialog, dialog[open]').filter({ has: p.locator('#sr-buy-route') }).last(); await d.waitFor(); return d; };
  const set = (d, o) => d.evaluate((el, o) => { for (const [k, v] of Object.entries(o)) { const f = el.querySelector(`#sr-buy-${k}`); f.value = v; for (const t of ['input', 'change']) f.dispatchEvent(new Event(t, { bubbles: true })); } }, o);
  const pick = async (d, q, name) => { await d.locator('#sr-buy-search').fill(q); const h = d.locator('.sr-buy-hit').filter({ hasText: name }).first(); await h.waitFor(); await press(h); };
  const how = (d, v) => press(d.locator(`input[name="sr-buy-how"][value="${v}"]`));
  const go = d => press(d.locator('button[data-action="ok"]'));
  const last = p => p.locator(`${CHAT_LOG} .message`).filter({ has: p.locator('.sr-buy-pay-btn') }).last();
  const pay = async p => { await press(last(p).locator('.sr-buy-pay-btn')); const w = box(p, /^Pay for/); await w.waitFor(); await press(w.locator('button[data-action="yes"]')); await expect(w).toBeHidden(); };
  const actor = () => gm.evaluate(i => { const a = game.actors.get(i); return { nuyen: a.system.nuyen, items: a.items.filter(x => x.type !== 'contact').map(x => ({ name: x.name, type: x.type, n: x.system.quantity ?? null, rounds: x.system.rounds ?? null })), last: game.sr3e.Ledger.of(a.system).at(-1) ?? null }; }, id);
  const store = async (q, re, qty) => { const d = await open(gm); await pick(d, q, re); await how(d, 'store'); await set(d, { qty }); await go(d); await last(gm).waitFor(); await pay(gm); await expect.poll(async () => (await actor()).items.some(i => re.test(i.name))).toBe(true); await clearChatAll(gm); };

  test('a Legal item through a contact: Etiquette, the haggle, paid; a poor contact warned; stacks and loose rounds; medkit supplies (SR3 pp.272-273, 304)', async () => {
    let d = await open(gm); await pick(d, 'ares predator', /Ares Predator/); await how(d, 'contact'); const moon = await d.locator('#sr-buy-contact option', { hasText: 'Moonstone' }).getAttribute('value'); await set(d, { contact: moon }); const poor = await d.locator('#sr-buy-affinity').evaluate(e => [e.textContent.trim(), e.style.color]); console.log('ZPOOR', JSON.stringify(poor)); expect(poor[0]).toMatch(/⚠ A Talismonger is a poor source/); expect(poor[1]).toMatch(/amber/);
    await pick(d, 'armor jacket', /Armor Jacket/); await how(d, 'store'); expect(await text(d.locator('#sr-buy-route'))).toMatch(/store/i); await how(d, 'contact'); await expect(d.locator('#sr-buy-dice')).toBeVisible();
    const fr = await d.locator('#sr-buy-contact option', { hasText: 'Frankie' }).getAttribute('value'); await set(d, { contact: fr, dice: 6, tn: 4 }); await go(d); await last(gm).waitFor(); const found = await text(last(gm)); console.log('ZFOUND', found); expect(found).toMatch(/Source found/); expect(found).toMatch(/Street Index|asking/i);
    const asked = Number(found.match(/¥([\d,]+)/)[1].replace(/,/g, '')); await press(last(gm).locator('.sr-buy-negotiate-btn')); const n = box(gm, /^Negotiate/); await n.waitFor(); await press(n.locator('button[data-action="ok"]'));
    await expect.poll(() => gm.evaluate(() => game.messages.contents.filter(m => m.content.includes('sr-buy-pay-btn')).length), { timeout: 40_000 }).toBe(2); const deal = await text(last(gm)); console.log('ZDEAL', asked, deal); await pay(gm);
    await expect.poll(async () => (await actor()).nuyen).toBeLessThan(100000); const a = await actor(); console.log('ZPAID', JSON.stringify(a)); expect(a.items.map(i => i.name)).toContain('Armor Jacket'); expect(a.last.reason).toMatch(/Bought Armor Jacket/); expect(deal).toContain((100000 - a.nuyen).toLocaleString('en-US')); await clearChatAll(gm);

    await store('apds rnds', /APDS Rnds/, 3); expect((await actor()).items.filter(i => /APDS/.test(i.name)).map(i => i.rounds), 'one item, 3 × 10 rounds').toEqual([30]);
    await store('shuriken', /Shuriken/, 2); const s = await actor(); console.log('ZSTACK', JSON.stringify(s.items)); const g = s.items.filter(i => /Shuriken/.test(i.name)); expect(g.length).toBe(1); expect(g[0].n).toBe(2);

    // An empty medkit: supplies refill it, and nothing new lands on the sheet.
    const kit = await gm.evaluate(async i => { const p = game.packs.find(x => x.documentName === 'Item' && [...x.index].some(e => /^Medkit(?! Supplies)/.test(e.name))); const e = [...p.index].find(e => /^Medkit(?! Supplies)/.test(e.name)); const o = (await p.getDocument(e._id)).toObject(); delete o._id; const [k] = await game.actors.get(i).createEmbeddedDocuments('Item', [o]); await k.setFlag('The2ndChumming3e', 'suppliesOut', true); return k.id; }, id); const before = (await actor()).items.length;
    d = await open(gm); await press(d.locator('#sr-buy-supplies')); const form = [await d.locator('#sr-buy-name').inputValue(), Number(await d.locator('#sr-buy-cost').inputValue())]; console.log('ZKIT', form); expect(form[0]).toMatch(/Medkit Supplies/i); expect(form[1]).toBeGreaterThan(0); await how(d, 'store'); await go(d); await last(gm).waitFor(); await pay(gm);
    await expect.poll(() => gm.evaluate(({ id, kit }) => !!game.actors.get(id).items.get(kit).getFlag('The2ndChumming3e', 'suppliesOut'), { id, kit })).toBe(false); expect((await actor()).items.length).toBe(before);
  });

  test('in session a haggled price can still be ordered: 📝 at the new price, nothing paid (TODO 288)', async () => {
    await gm.evaluate(s => game.settings.set(s, 'timeMode', 'session'), SYSTEM); const d = await open(page); await pick(d, 'fichetti security 500', /Fichetti Security 500\b(?!a)/); await set(d, { dice: 6, tn: 4 }); await go(d); await last(page).waitFor(); expect(await text(last(page).locator('.sr-buy-pay-btn'))).toMatch(/📝/);
    await press(last(page).locator('.sr-buy-negotiate-btn')); const n = box(page, /^Negotiate/); await n.waitFor(); await press(n.locator('button[data-action="ok"]')); await expect.poll(() => gm.evaluate(() => game.messages.contents.filter(m => m.content.includes('sr-buy-pay-btn')).length), { timeout: 40_000 }).toBe(2);
    const b = await text(last(page).locator('.sr-buy-pay-btn')); console.log('ZORDER', b); expect(b).toMatch(/📝 Place order.*¥[\d,]+/); await press(last(page).locator('.sr-buy-pay-btn')); await expect.poll(() => gm.evaluate(s => game.settings.get(s, 'pendingWaits').orders.length, SYSTEM)).toBe(1); expect((await actor()).nuyen).toBe(100000); expect((await actor()).items).toEqual([]);
  });

  test('a vehicle dropped on 🔧 Buy modded; a levelled computer dragged to the sheet; a smartgun priced from its gun; a Carbine\'s FCU; what the packs ship', async () => {
    const pack = await gm.evaluate(async () => { const all = async (re, t) => { for (const p of game.packs.filter(x => x.documentName === t)) { const e = [...p.index].find(i => re.test(i.name)); if (e) return { doc: await p.getDocument(e._id), uuid: e.uuid }; } }; const { ModRatings: R } = await import('/systems/The2ndChumming3e/scripts/data/mod-ratings.mjs');
      const gyro = (await all(/^Vehicle Gyro-Stabilization/, 'Item')).doc, vi = (await all(/^Virt Instr Spec/, 'Item')).doc, arch = game.packs.get('The2ndChumming3e.sr3e-sr3-archetypes'), people = {};
      for (const e of arch.index) { const a = await arch.getDocument(e._id); const w = a.items.filter(i => i.type === 'cyberware').map(i => [i.name, !!i.system.neurological]); if (w.length) people[a.name] = w; }
      return { gyro: [gyro.pack, Object.keys(R.levelsOf(gyro)).join()], vi: Object.keys(R.levelsOf(vi) ?? {}).join(), people, car: (await all(/^Ford Americar$/, 'Actor')).uuid, pc: (await all(/^Pocket Computer$/, 'Item')).uuid }; });
    console.log('ZPACK', JSON.stringify({ ...pack, people: null })); console.log('ZARCH', JSON.stringify(Object.fromEntries(['Street Samurai', 'The Face', 'Face'].filter(k => pack.people[k]).map(k => [k, pack.people[k]])))); expect(pack.gyro).toEqual(['The2ndChumming3e.sr3e-r3-vehicle-mods', '1,2,3,4,5,6,7,8,9,10,11,12']);
    const wired = Object.values(pack.people).flat().filter(([n]) => /commlink|hand blade|spur|datajack|smartlink|wired ref/i.test(n) && !/\(Cyberlimb\)/.test(n)); console.log('ZWIRED', JSON.stringify(wired)); expect(wired.length).toBeGreaterThan(3); expect(wired.filter(([, t]) => !t)).toEqual([]);

    await fireAndForget(gm, `await game.sr3e.SR3EModdedBuy.open(game.actors.get('${id}'));`); const d = box(gm, /Buy or build a modded item/); await d.waitFor();
    await d.locator('#sr-mb-host').evaluate((el, uuid) => { const dt = new DataTransfer(); dt.setData('text/plain', JSON.stringify({ type: 'Actor', uuid })); el.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); }, pack.car); await expect(d.locator('#sr-mb-host')).toHaveText(/Ford Americar/);
    await d.locator('#sr-mb-mod-q').fill('drive-by-wire'); await press(d.locator('.sr-mb-mod-hit').first()); await d.locator('.sr-mb-level').selectOption('2'); expect(await text(d.locator('#sr-mb-breakdown'))).toMatch(/Total.*¥30,000/); await closeDialogs(gm);

    const drop = uuid => page.evaluate(async ({ id, uuid }) => { const s = game.actors.get(id).sheet; await s.render({ force: true }); await new Promise(r => setTimeout(r, 500)); const dt = new DataTransfer(); dt.setData('text/plain', JSON.stringify({ type: 'Item', uuid })); (s.element.querySelector('.sr3e-inner') ?? s.element).dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); }, { id, uuid });
    await drop(pack.pc); await expect.poll(async () => (await actor()).items.map(i => i.name)).toContain('Pocket Computer [10]');

    const [gun, smart] = await give(await fromPack('Ares Predator', 'sr3-firearms'), await fromPack('Smartgun, internal (Weapon)', 'gear$')); await fireAndForget(page, `const a = game.actors.get('${id}'); await game.sr3e.SR3EItemMods.install(a.items.get('${gun}'), a.items.get('${smart}'));`);
    await expect.poll(() => gm.evaluate(({ id, gun }) => game.actors.get(id).items.get(gun).system.installed?.find(m => /Smartgun/.test(m.name))?.system.cost ?? null, { id, gun })).toBe(450);
    const look = await page.evaluate(async ({ id, gun }) => { const s = game.actors.get(id).sheet; s._activeTab = 'gear'; await s.render({ force: true }); await new Promise(r => setTimeout(r, 500)); return s.element.querySelector(`[data-item-id="${gun}"] .sr-mod-count`)?.dataset.tooltip ?? [...s.element.querySelectorAll('.sr-mod-count')].map(e => e.dataset.tooltip).join(' | '); }, { id, gun }); console.log('ZTIP', look); expect(look).toMatch(/FCU/);
    const [ci] = await give({ name: 'Test Carbine', type: 'firearm', system: { category: 'Carb', damage: '8M', ammunition: '30(c)', mode: 'SA/BF', installed: [{ ...await fromPack('Gas Vent (Weapon)', 'gear$'), _id: 'testvent00000001' }] } }); const t = await page.evaluate(async ({ id, ci }) => { const g = game.actors.get(id).items.get(ci); await g.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 400)); return g.sheet.element.textContent.replace(/\s+/g, ' ').match(/FCU: .{0,120}|FCU \d.{0,60}/)?.[0] ?? ''; }, { id, ci }); console.log('ZCARB', t); expect(t).toMatch(/no frame twin — type its Base FCU/);
  });

  test('the Thunderer, designed from a frame, brought into Foundry: 2,925¥, its mods built in, RC 3 (CC pp.74-78)', async () => {
    const link = `http://x/#d=${await GearDesign.encode(GearDesign.normalise({ format: GearDesign.FORMAT, schema: GearDesign.SCHEMA, kind: 'weapon', name: '__TEST Thunderer', frame: { frame: 'shotgun', options: [{ key: 'ammoLoading', choice: 'clip' }, { key: 'firingMode', choice: 'SA/BF' }, { key: 'heavyBarrel' }, { key: 'increasedPower', level: 2 }, { key: 'selectableClip' }, { key: 'metahumanDesign' }, { key: 'improvedAmmoCapacity', level: 10 }], mods: [{ key: 'foregrip' }, { key: 'shockHipPads' }] } }).design)}`;
    await fireAndForget(page, 'await game.sr3e.SR3EDesignImport.open();'); const d = page.locator('.application.dialog').filter({ has: page.locator('#sr3e-design-text') }).first(); await d.waitFor(); await d.locator('#sr3e-design-text').fill(link); await expect(d.locator('#sr3e-design-preview strong')).toContainText('Thunderer'); const pv = await text(d.locator('#sr3e-design-preview')); console.log('ZPREV', pv); expect(pv).toMatch(/2,925¥/); expect(pv).toMatch(/foregrip/i);
    await d.locator('#sr3e-design-target').selectOption(id); await press(d.getByRole('button', { name: /^Import$/ })); await expect.poll(async () => (await actor()).items.filter(i => i.type === 'firearm').length).toBe(1);
    const g = await gm.evaluate(i => { const g = game.actors.get(i).items.find(x => x.type === 'firearm'); return { name: g.name, cost: g.system.cost, mods: g.system.installed.map(m => [m.name, m.flags?.The2ndChumming3e?.integral ?? false]), rc: [g.system.recoilMod, g.system.recoilModIntegral] }; }, id); console.log('ZGUN', JSON.stringify(g)); expect(g.mods.length).toBeGreaterThan(1); expect(g.mods.every(m => m[1])).toBe(true); expect([g.cost, g.rc[0]]).toEqual([2925, 3]);
  });
});
