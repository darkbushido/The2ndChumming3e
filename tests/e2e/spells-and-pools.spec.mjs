/**
 * What was left of the spell and pool checks — LIVE-CHECKS.md §41 (the GM's window: smoke, areas, touch, personal; SR3 pp.182-183), §48 (a vehicle is
 * not living, p.183), §54 (Detect, Analyze Device, Attributes, Fling; pp.192-197), §46, §47, §50, §58 and §61 (the sheet's boxes, a skill with Karma,
 * a specialisation when defaulting, astral damage; pp.84-85, 176, 246, 282-285).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Adder', FOE = '__TEST Addee', CAR = '__TEST Heap', GHOST = '__TEST Ghost';
const PACK = ['Fireball', 'Manaball', 'Manabolt', 'Flamethrower', 'Cat Leap', 'Detect Life', 'Analyze Device', 'Fling', 'Powerbolt', 'Invisibility'];
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const attributes = { body: { base: 5 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 5 }, intelligence: { base: 4 }, willpower: { base: 4 }, magic: { base: 6 } };

test.describe('spells and pools', () => {
  test.describe.configure({ timeout: 150_000 });
  let created = [], regions = [], gm, page, was;
  const make = async o => { const a = await createTestActor(gm, { system: { attributes }, ...o }); created.push(a.id); return a.id; };
  const dice = face => Promise.all([gm, page].map(p => p.evaluate(f => { const A = game.sr3e.SR3EActor.prototype; globalThis.__trueWave ??= A._rollWave; A._rollWave = f ? function (...a) { const r = Math.random; Math.random = () => (f - 0.5) / 6; try { return globalThis.__trueWave.apply(this, a); } finally { Math.random = r; } } : globalThis.__trueWave; }, face)));
  test.beforeEach(async ({ janitor, player2 }) => {
    gm = janitor.page; page = player2.page; for (const p of [gm, page]) p.setDefaultTimeout(12_000);
    await closeDialogs(page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    regions = await gm.evaluate(() => canvas.scene.regions.map(r => r.id)); was = await gm.evaluate(s => game.settings.get(s, 'gmApprovesTN'), SYSTEM);
    const spells = await gm.evaluate(async want => { const out = []; for (const p of game.packs.filter(x => /spells$/.test(x.collection))) for (const d of await p.getDocuments()) { const o = d.toObject(); if ((want.includes(o.name) || /^Incr.*(Reflexes|Cyber Attribute \(S\))/.test(o.name)) && !out.some(s => s.name === o.name)) out.push({ name: o.name, type: 'spell', system: o.system }); } return out; }, PACK);
    const flame = spells.find(s => s.name === 'Flamethrower');
    await make({ name: MAGE, ownerUserName: 'Player2', x: 1300, y: 1700, system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic', karmaPool: 3, totalKarma: 60, nuyen: 100, initiateGrade: 2 },
      items: [{ name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower', category: 'Magical skills' } }, { name: 'Stealth', type: 'skill', system: { rating: 4, linkedAttribute: 'quickness' } }, ...spells, { ...flame, name: 'Burning Hand', system: { ...flame.system, range: 'T' } }] });
    await make({ name: FOE, type: 'npc', x: 1700, y: 1700 });
  });
  test.afterEach(async () => {
    await dice(null); await closeDialogs(page, gm);
    await gm.evaluate(async ({ o, s, w }) => { await canvas.scene.deleteEmbeddedDocuments('Region', canvas.scene.regions.filter(r => !o.includes(r.id)).map(r => r.id)); await game.settings.set(s, 'gmApprovesTN', w); }, { o: regions, s: SYSTEM, w: was });
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const approve = v => gm.evaluate(({ s, v }) => game.settings.set(s, 'gmApprovesTN', v), { s: SYSTEM, v });
  /** Cast to the Drain button. `on.willing/tn/gm(window)` act on a window; returning 'cancel' cancels it. `null` target: none is asked. */
  const cast = async (spell, whom, { force = 6, on = {}, sense = false } = {}) => {
    await clearChatAll(gm); const out = { order: [], text: {}, card: '' };
    await fireAndForget(page, `await game.actors.getName('${MAGE}').items.getName(${JSON.stringify(spell)}).rollSpell();`);
    const d = titled(page, /— Cast /); await d.waitFor(); await d.locator('#spell-force').fill(String(force)); if (sense) await d.locator('#spell-gmroll').uncheck(); await press(d.getByRole('button', { name: /^next$/i })); await d.waitFor({ state: 'hidden' });
    if (whom?.x) { const at = await page.evaluate(async c => { for (const w of foundry.applications.instances.values()) if (['UserConfig', 'SR3EActorSheet'].includes(w.constructor.name)) await w.close(); await canvas.animatePan({ ...c, scale: 0.5, duration: 0 }); return canvas.clientCoordinatesFromCanvas(c); }, whom); await page.waitForTimeout(500); await page.mouse.move(at.x + 5, at.y + 5, { steps: 4 }); await page.mouse.move(at.x, at.y, { steps: 4 }); await page.mouse.down(); await page.mouse.up(); }
    else if (sense) { const give = titled(page, /Who gets the sense/i), what = titled(page, /what is detected/i); await give.waitFor(); await press(give.locator('footer button, .form-footer button').first()); await what.waitFor(); out.text.detected = flat(await what.innerText()); await what.evaluate((el, n) => { for (const c of el.querySelectorAll('input[name="detected"]')) c.checked = c.closest('label').textContent.includes(n); }, whom); await press(what.getByRole('button', { name: /^next$/i })); }
    else if (whom) await selectTarget(page, whom);
    const drain = page.locator(`${CHAT_LOG} .sr-drain-btn`);
    const steps = [['willing', titled(page, /willing targets\?/i), /^cast$/i], ['tn', titled(page, /: target number/), /^cast$/i], ['gm', titled(gm, /^GM — /), /set target number/i], ['pool', titled(page, /Spell Pool/i), /confirm/i]];
    for (let i = 0; i < 90 && !(await drain.count()); i++) {
      for (const [k, w, ok] of steps) { if (out.order.includes(k) || !(await w.isVisible())) continue; out.order.push(k); out.text[k] = flat(await w.innerText()); if (await on[k]?.(w) === 'cancel') { await press(w.getByRole('button', { name: /cancel/i }).last()); await page.waitForTimeout(1500); return out; } await press(w.getByRole('button', { name: ok })); break; }
      await page.evaluate(() => document.querySelector('#chat .sr-explode-btn:not([disabled])')?.click()); await page.waitForTimeout(150);
    }
    expect(await drain.count(), `${spell} was cast (${out.order})`).toBeGreaterThan(0);
    out.card = flat(await gm.locator(CHAT_LOG).evaluate(e => e.textContent)); out.tn = Number(out.card.match(/TN (\d+)/)?.[1]); return out;
  };

  test('the GM\'s window: smoke, an area\'s groups and its marker, and none for touch or personal (SR3 pp.182-183)', async () => {
    await approve('player'); await dice(5); const look = async w => ({ keys: await w.locator('.sr-gm-mod').evaluateAll(l => l.map(e => e.dataset.key)), selects: await w.locator('select').evaluateAll(l => l.map(e => [e.id || e.className, [...e.options].map(o => o.textContent.trim()).join('/').slice(0, 400)])), text: flat(await w.innerText()) });
    let g, tn; let r = await cast('Manabolt', FOE, { on: { gm: async w => { g = await look(w); await w.locator('.sr-gm-mod[data-key="partialCover"]').check(); const s = w.locator('select').filter({ hasText: /Thermal Smoke/i }).first(); await s.selectOption(await s.locator('option').filter({ hasText: /Thermal Smoke/i }).first().getAttribute('value')); tn = Number(await w.locator('#sr-gm-tn').inputValue()); } } });
    console.log('ZSMOKE', tn, r.tn, JSON.stringify(g.selects).slice(0, 700), r.card.slice(0, 300)); expect(tn).toBeGreaterThan(4 + 4); expect(r.tn).toBe(tn); expect(r.card).toMatch(new RegExp(`GM \\+${tn - 4} cover/visibility`));
    const count = () => gm.evaluate(() => canvas.scene.regions.size), before = await count(); let during, a, b;
    r = await cast('Fireball', { x: 1700, y: 1700 }, { on: { gm: async w => { a = await look(w); during = await count(); return 'cancel'; } } }); console.log('ZFIRE', before, during, await count(), a.text.slice(0, 500)); expect(during).toBe(before + 1); await expect.poll(count, { message: 'the marker is gone' }).toBe(before); expect(r.card).toBe('');
    r = await cast('Manaball', { x: 1700, y: 1700 }, { on: { gm: async w => { b = await look(w); return 'cancel'; } } }); console.log('ZMANA', b.text.slice(0, 700)); expect(a.keys).not.toContain('tgtRunning'); expect(b.keys.length).toBeGreaterThan(a.keys.length); expect(b.text).toMatch(/completely hidden/i); expect(a.keys).toContain('atkRunning');
    expect((await cast('Burning Hand', FOE)).order, 'a touch-range elemental spell').not.toContain('gm'); expect((await cast('Cat Leap', MAGE)).order, 'a personal spell').not.toContain('gm');
  });

  test('a vehicle is not living; Detect out of sight; a Force too low; Attributes and Reflexes; another object flung (SR3 pp.183, 192-197)', async () => {
    await approve('off'); await dice(5); await make({ name: CAR, type: 'vehicle', x: 1900, y: 2300, system: { attributes: { body: { base: 3, value: 3 }, armor: { base: 2, value: 2 } } } });
    let r = await cast('Powerbolt', CAR, { on: { tn: w => w.locator('[name="adjust"]').fill('-10') } }); console.log('ZCAR', r.card.slice(0, 500)); expect(r.card).toMatch(/no Resistance Test, SR3 p\.150/); r = await cast('Invisibility', CAR); console.log('ZINV', r.order.join(), r.card.slice(0, 500)); expect(r.card).toMatch(/not living/); expect(await gm.locator(`${CHAT_LOG} .sr-spell-soak-btn`).count()).toBe(0);
    let row = null; await make({ name: '__TEST Away', type: 'npc', withToken: false }); r = await cast('Detect Life', '__TEST Away', { sense: true, }); console.log('ZDET', row, r.tn, r.order.join(), r.text.detected, r.card.slice(0, 500)); expect(r.text.detected, 'only what is on the scene is listed').not.toMatch(/__TEST Away/); expect(r.tn).toBe(6); expect(r.card).toMatch(/Detection table \(p\.192\): out of sight 6/);
    await page.evaluate(() => ui.notifications.clear()); r = await cast('Analyze Device', FOE, { force: 2, sense: true, on: { tn: async w => { await w.locator('[name="row"]').selectOption({ index: 3 }); await page.waitForTimeout(200); row = flat(await w.innerText()); } } }); console.log('ZANA', row, '|', r.card.slice(0, 500)); expect(`${row} ${r.card}`).toMatch(/Force must be at least 5 \(half, rounded down\)/); expect(`${row} ${r.card}`).toMatch(/⚠ this Force is too low to affect it/);
    const inc = await page.evaluate(n => game.actors.getName(n).items.filter(i => i.type === 'spell' && /^Incr/.test(i.name)).map(i => [i.name, i.system.target]), MAGE); console.log('ZINC', JSON.stringify(inc)); const rea = await page.evaluate(n => game.actors.getName(n).system.attributes.reaction.value, MAGE);
    for (const re of [/Reflexes/, /Cyber Attribute \(S\)/]) { const s = inc.find(i => re.test(i[0])); if (!s) continue; r = await cast(s[0], MAGE); console.log('ZATT', s[0], r.tn, rea, r.order.join(), r.card.slice(0, 220)); expect(r.tn, s[0]).toBe(/Reflexes/.test(s[0]) ? rea : 3); expect(r.order.join(), 'only the adjustment').toMatch(/tn/); }
    r = await cast('Fling', FOE, { on: { tn: async w => { await w.locator('[name="flingItem"]').selectOption({ index: 0 }); await w.locator('[name="flingCode"]').fill('6M'); } } }); console.log('ZFLING', r.card.slice(0, 500)); expect(r.card).toMatch(/6M/);
    await gm.evaluate(async ({ n, s }) => { const [i] = await game.actors.getName(n).createEmbeddedDocuments('Item', [{ name: 'Vest', type: 'armor', system: { ballistic: 5, impact: 2 } }]); await i.setFlag(s, 'worn', true); }, { n: FOE, s: SYSTEM });
    await press(gm.locator(`${CHAT_LOG} .sr-dodge-declare-btn`).last()); const d = titled(gm, /Declare Response|Dodge/i); await d.waitFor(); console.log('ZDODGE', flat(await d.innerText()).slice(0, 300)); await press(d.getByRole('button', { name: /^confirm$/i }));
    await gm.waitForFunction(() => game.messages.contents.some(m => /sr-soak-roll-btn|sr-soak-btn/.test(m.content))); if (!await gm.evaluate(() => game.messages.contents.some(m => /sr-soak-roll-btn/.test(m.content)))) await press(gm.locator(`${CHAT_LOG} .sr-soak-btn`).last());
    const soak = gm.locator(`${CHAT_LOG} .message:has(.sr-soak-roll-btn)`).last(); await soak.waitFor({ state: 'attached' }); const t = flat(await soak.evaluate(e => e.textContent)), on = await soak.locator('select').evaluateAll(l => l.map(e => e.options[e.selectedIndex].text)); console.log('ZSOAK', t, JSON.stringify(on)); expect(t).toMatch(/Impact \(2\)/); expect(on.join()).toMatch(/Impact/);
  });

  const sys = (...k) => gm.evaluate(({ n, k }) => k.map(x => foundry.utils.getProperty(game.actors.getName(n).system, x) ?? null), { n: MAGE, k });
  const sheet = async (p, tab) => { await p.waitForTimeout(400); await p.evaluate(async ({ n, tab }) => { const s = game.actors.getName(n).sheet; s._activeTab = tab; await s.render({ force: true }); }, { n: MAGE, tab }); await p.waitForFunction(n => !!game.actors.getName(n).sheet.element?.querySelector('.tab'), MAGE); };
  const pool = async name => { await sheet(gm, 'attributes'); return gm.evaluate(({ n, name }) => { const b = [...game.actors.getName(n).sheet.element.querySelectorAll('.derived-block')].find(x => (x.querySelector('.derived-label')?.textContent ?? '').trim().startsWith(name)); return { nums: [...b.querySelectorAll('input')].map(i => Number(i.value)), note: b.querySelector('.pool-note')?.textContent.trim() ?? '', tip: b.title }; }, { n: MAGE, name }); };
  const type = (name, i, v) => gm.evaluate(({ n, name, i, v }) => { const b = [...game.actors.getName(n).sheet.element.querySelectorAll('.derived-block')].find(x => (x.querySelector('.derived-label')?.textContent ?? '').trim().startsWith(name)); const e = b.querySelectorAll('input')[i]; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, { n: MAGE, name, i, v: String(v) });

  test('typing in the pool boxes; armour and a gyro together; By hand on Bio (SR3 pp.44, 282, 285; MitS p.58)', async () => {
    const sp = await pool('Spell Pool'); await type('Spell Pool', 1, sp.nums[1] + 3); await expect.poll(async () => (await pool('Spell Pool')).nums).toEqual([sp.nums[1] + 3, sp.nums[1] + 3]);
    expect((await pool('Initiate Astral Pool')).nums).toEqual([2, 2]); await type('Initiate Astral Pool', 0, 1); await expect.poll(async () => (await pool('Initiate Astral Pool')).nums).toEqual([1, 2]); expect(await sys('initiatePoolSpent')).toEqual([1]);
    await type('Initiate Astral Pool', 1, 5); await expect.poll(async () => (await pool('Initiate Astral Pool')).nums).toEqual([4, 5]); expect(await sys('initiatePoolMod')).toEqual([3]);
    await gm.evaluate(async ({ n, s }) => { const l = await game.actors.getName(n).createEmbeddedDocuments('Item', [{ name: 'Test Plate', type: 'armor', system: { ballistic: 7, impact: 3 } }, { name: 'Gyro Mount', type: 'gear', system: {} }]); await l.find(i => i.type === 'armor').setFlag(s, 'worn', true); }, { n: MAGE, s: SYSTEM });
    const p = await pool('Combat Pool'); console.log('ZBOTH', JSON.stringify(p)); expect(p.note).toMatch(/^4 halved by gyro/); expect(p.tip).toMatch(/Armour .\d[\s\S]*÷ 2⌋/); expect(p.nums[1]).toBeLessThan(3);
    await sheet(gm, 'bio'); await gm.evaluate(n => game.actors.getName(n).update({ 'system.nuyen': 140 }), MAGE); await sheet(gm, 'bio'); const row = await gm.evaluate(n => game.actors.getName(n).sheet.element.querySelector('.tab[data-tab="bio"] .sr-ledger-row').innerText.replace(/\s+/g, ' '), MAGE); console.log('ZBIO', row); expect(row).toMatch(/¥40.*By hand/);
  });

  test('a skill rolled with a Karma die; a specialisation offered when defaulting keeps its dice (SR3 pp.84-85, 246)', async () => {
    const roll = async () => { await sheet(page, 'skills'); await page.evaluate(n => { const a = game.actors.getName(n); a.sheet.element.querySelector(`[data-action="rollSkill"][data-item-id="${a.items.getName('Stealth').id}"]`).click(); }, MAGE); const d = page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('#sr-tn') }).last(); await d.waitFor(); return d; };
    await dice(5); const d = await roll(); await d.locator('#sr-karma-dice').evaluate(e => { e.closest('details')?.setAttribute('open', ''); e.value = '1'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }); await press(d.locator('button[data-action="roll"]')); const m = page.locator(`${CHAT_LOG} .message`, { hasText: /Stealth/ }).last(); await m.waitFor({ state: 'attached' }); const t = flat(await m.evaluate(e => e.textContent)); console.log('ZKARMA', t.slice(0, 300)); expect(t).toMatch(/\b5 dice/);
    const k = await pool('Karma Pool'); console.log('ZKP', JSON.stringify(k.nums)); expect(k.nums).toEqual([2, 3]);
    const tier = await gm.evaluate(async n => { const a = game.actors.getName(n); await a.createEmbeddedDocuments('Item', [{ name: 'Pistols', type: 'skill', system: { rating: 4, linkedAttribute: 'quickness', specialisations: [{ name: 'Ares Predator', level: 1 }] } }]); const p = game.sr3e.SR3EItem.promptDefaultChoice(a, { linkedAttr: 'quickness', _local: true }); void p; await new Promise(r => setTimeout(r, 700)); const o = [...document.querySelectorAll('#def-spec option')].map(e => [e.textContent.trim(), e.dataset.dice]); return o; }, MAGE); console.log('ZSPEC', JSON.stringify(tier)); expect(tier.find(x => /Ares Predator/.test(x[0]))[1]).toBe('5');
  });

  test('astral damage: a spirit\'s Force, a weapon focus dual and projecting, and more dice than are left (SR3 pp.174, 176)', async () => {
    await make({ name: GHOST, type: 'npc', x: 1500, y: 1700, system: { attributes, magicType: 'Full Magician', astralMode: 'dual' }, items: [{ name: 'Sorcery', type: 'skill', system: { rating: 5, linkedAttribute: 'willpower' } }] });
    await gm.evaluate(async ({ g, s, m }) => { await game.actors.getName(g).update({ [`flags.${s}.isSpirit`]: true, [`flags.${s}.force`]: 4 }); const a = game.actors.getName(m); await a.update({ 'system.astralMode': 'dual' }); await a.createEmbeddedDocuments('Item', [{ name: 'Edged Weapons', type: 'skill', system: { rating: 5, linkedAttribute: 'strength' } }, { name: 'Bright Sword', type: 'melee', system: { damage: '(STR+3)M', category: 'EDG', isFocus: true, focusKind: 'weapon', focusForce: 2, focusActive: true, ready: true }, flags: { [s]: { bonded: true } } }]); }, { g: GHOST, s: SYSTEM, m: MAGE });
    const swing = async (p, who, whom) => { await clearChatAll(gm); await fireAndForget(p, `await game.actors.getName('${who}').rollAstralCombat();`); await selectTarget(p, whom); const c = p.locator(`${CHAT_LOG} [data-twocorner="astral"]`).last(); await c.waitFor({ state: 'attached' }); return { c, code: await c.locator('.sr-astral-atk-damage').inputValue(), text: flat(await c.evaluate(e => e.textContent)) }; };
    const ghost = await swing(gm, GHOST, MAGE); console.log('ZGHOST', ghost.code, ghost.text.slice(0, 300)); expect(ghost.code).toBe('4M');
    await page.waitForFunction(n => game.actors.getName(n).items.getName('Bright Sword') && game.actors.getName(n).system.astralMode === 'dual', MAGE);
    const dual = await swing(page, MAGE, GHOST); console.log('ZDUAL', dual.code, dual.text.slice(0, 400)); expect(dual.code, 'Strength 3 + 3').toBe('6M');
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.astralMode': 'astral' }), MAGE); await page.waitForFunction(n => game.actors.getName(n).system.astralMode === 'astral', MAGE); const proj = await swing(page, MAGE, GHOST); console.log('ZPROJ', proj.code); expect(proj.code, 'Charisma 5 + 3').toBe('8M');
    const left = await page.evaluate(n => { const s = game.actors.getName(n).system.derived; return s.availableAstralPool; }, MAGE); await page.evaluate(() => ui.notifications.clear()); await proj.c.locator('.sr-astral-atk-pool').evaluate((e, v) => { e.removeAttribute('max'); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, String(left + 3)); await press(proj.c.locator('.sr-corner-submit-btn[data-role="attacker"]'));
    await expect(gm.locator(`${CHAT_LOG} [data-twocorner="astral"]`).last().locator('xpath=ancestor-or-self::*').locator('.sr-acted-strip').first()).toBeAttached(); await dice(3); await press(gm.locator(`${CHAT_LOG} .sr-corner-resolve-btn`).last()); await expect.poll(() => sys('astralPoolSpent')).toEqual([left]); const n = flat((await Promise.all([gm, page].map(p => p.locator('#notifications').innerText()))).join(' ')); console.log('ZOVER', left, n); expect(n).toMatch(/only|available|left/i);
  });
});
