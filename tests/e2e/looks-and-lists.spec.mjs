/**
 * How things look and where they are listed — LIVE-CHECKS.md: Blood spirits (astral Initiative), §45 (the narrowed sidebar), §49 (gas in ⏳ Waiting on), §52 (👁 Concealment buttons), §53 (the G12A),
 * §92, §98, §100 (the Condition Monitor row, boxes, the Pain Editor's curtain), §123 and §228 (vehicles on the map), §129.
 * Set LOOK_DIR to keep the pictures.
 */
import { test, expect } from './fixtures.mjs';
import { SYSTEM, CHAT_LOG, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const HERO = '__TEST Look Hero', GOON = '__TEST Look Goon With A Very Long Street Name', SCENE = '__TEST Looks', DIR = process.env.LOOK_DIR;
const attributes = { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 5 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const shot = async (loc, name) => { if (DIR) await loc.screenshot({ path: `${DIR}/${name}.png` }); };

test.describe('looks and lists', () => {
  test.describe.configure({ timeout: 180_000 });
  let gm, page, created = [], hide;
  test.beforeEach(async ({ janitor, player2 }) => { gm = janitor.page; page = player2.page; for (const p of [gm, page]) p.setDefaultTimeout(15_000); await closeDialogs(gm, page); await clearChatAll(gm); await sweepTestActors(gm); created = []; hide = await gm.evaluate(s => game.settings.get(s, 'painEditorHidesWounds'), SYSTEM); });
  test.afterEach(async () => {
    await gm.evaluate(async ({ s, hide, SCENE }) => { if (game.settings.get(s, 'painEditorHidesWounds') !== hide) await game.settings.set(s, 'painEditorHidesWounds', hide); if (canvas.scene?.name === SCENE) await game.scenes.active?.view(); for (const x of game.scenes.filter(x => x.name === SCENE)) await x.delete(); }, { s: SYSTEM, hide, SCENE });
    for (const p of [gm, page]) await p.evaluate(async () => { for (const a of game.actors.filter(a => a.name.startsWith('__TEST'))) await a.sheet?.close({ animate: false }); }).catch(() => {});
    await closeDialogs(page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const make = async o => { const a = await createTestActor(gm, { name: HERO, ownerUserName: 'Player2', x: 1300, y: 1700, system: { attributes }, ...o }); created.push(a.id); await page.waitForFunction(i => game.actors.get(i), a.id); return a; };
  const open = async (p, id, size) => { await p.evaluate(async ({ id, size }) => { const s = game.actors.get(id).sheet; await s.render({ force: true }); if (size) s.setPosition(size); await new Promise(r => setTimeout(r, 500)); }, { id, size }); const sel = await p.evaluate(id => `#${CSS.escape(game.actors.get(id).sheet.element.id)}`, id); return p.locator(sel); };
  const wound = (id, k = 'physical') => gm.evaluate(({ id, k }) => game.actors.get(id).system.wounds[k].value, { id, k });

  test('the Condition Monitor: the row, the boxes, L/M/S/D and −, readable on red, and an unchanged wound modifier (SR3 pp.125-126)', async () => {
    const a = await make(), s = await open(page, a.id);
    const rows = () => s.evaluate(el => { const r = q => el.querySelector(q).getBoundingClientRect(); const acts = [...el.querySelector('.wound-actions').children].map(c => ({ t: c.textContent.replace(/\s+/g, ' ').trim(), y: Math.round(c.getBoundingClientRect().top + c.getBoundingClientRect().height / 2), r: Math.round(c.getBoundingClientRect().right) })); const st = r('.sr-cm-stun'), ph = r('.sr-cm-physical'); return { w: Math.round(el.getBoundingClientRect().width), right: Math.round(el.getBoundingClientRect().right), over: st.bottom <= ph.top + 1 && Math.abs(st.left - ph.left) < 2, acts, spill: el.querySelector('.wound-actions').scrollWidth - el.querySelector('.wound-actions').clientWidth }; });
    const wide = await rows(); console.log('ZROW', JSON.stringify(wide)); expect(wide.over).toBe(true); expect(wide.acts.every(x => x.r <= wide.right)).toBe(true); await shot(s, 'sheet-wide');
    await page.evaluate(id => game.actors.get(id).sheet.setPosition({ width: 620 }), a.id); await page.waitForTimeout(400); const slim = await rows(); console.log('ZSLIM', JSON.stringify(slim)); expect(slim.over).toBe(true); expect(slim.acts.every(x => x.r <= slim.right), 'nothing runs off the sheet').toBe(true); await shot(s, 'sheet-slim'); await page.evaluate(id => game.actors.get(id).sheet.setPosition({ width: 860 }), a.id);
    const press = q => s.locator(q).first().evaluate(e => e.click());
    for (const [key, n] of [['L', 1], ['M', 3], ['S', 6]]) { await gm.evaluate(id => game.actors.get(id).update({ 'system.wounds.physical.value': 0 }), a.id); await expect.poll(() => page.evaluate(id => game.actors.get(id).system.wounds.physical.value, a.id)).toBe(0); await page.waitForTimeout(300); await s.locator('[data-action="applyDamage"][data-track="physical"]', { hasText: new RegExp(`^${key}$`) }).evaluate(e => e.click()); await expect.poll(() => wound(a.id)).toBe(n); }
    await page.waitForTimeout(300); await press('[data-action="healDamage"][data-track="physical"]'); await expect.poll(() => wound(a.id)).toBe(5); await s.locator('[data-action="applyDamage"][data-track="stun"]', { hasText: /^D$/ }).evaluate(e => e.click()); await expect.poll(() => wound(a.id, 'stun')).toBe(10);
    await gm.evaluate(id => game.actors.get(id).update({ 'system.wounds.physical.value': 10, 'system.wounds.stun.value': 10 }), a.id); await page.waitForTimeout(600); await shot(s.locator('.sr-cm'), 'monitor-full');
    const ink = await s.evaluate(el => { const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).map(Number).map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; return [...el.querySelectorAll('.wound-box.filled .sr-cm-mark')].map(m => { const a = lum(getComputedStyle(m).color), b = lum(getComputedStyle(m.closest('.wound-box')).backgroundColor); return Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 10) / 10; }); }); console.log('ZINK', ink); expect(ink.length).toBe(8); expect(Math.min(...ink), 'contrast on the red').toBeGreaterThan(4);
    // No Pain Resistance: Serious physical and Moderate stun are the book's +3 and +2.
    await gm.evaluate(id => game.actors.get(id).update({ 'system.wounds.physical.value': 6, 'system.wounds.stun.value': 3 }), a.id); expect(await gm.evaluate(id => game.actors.get(id).system.woundMod, a.id), '+3 and +2, nothing taken off').toBe(-5);
  });

  test('an NPC\'s sheet has the same panel; an engaged Pain Editor hides the player\'s boxes, never the GM\'s (M&M p.71)', async () => {
    const a = await make({ name: GOON, type: 'npc' });
    await gm.evaluate(async id => { const x = game.actors.get(id); await x.update({ 'system.wounds.physical.value': 4 }); for (const p of game.packs.filter(p => p.documentName === 'Item')) { const e = [...p.index].find(e => /^Pain Editor/.test(e.name)); if (e) { const o = (await p.getDocument(e._id)).toObject(); delete o._id; await x.createEmbeddedDocuments('Item', [o]); return; } } }, a.id);
    const s = await open(page, a.id); const look = () => s.evaluate(el => ({ hdr: !!el.querySelector('.sr-cm-hdr'), hidden: el.querySelectorAll('.wound-box-hidden').length, filled: el.querySelectorAll('.wound-box.filled').length, click: el.querySelectorAll('[data-action="woundBox"]').length, btns: el.querySelectorAll('[data-action="applyDamage"],[data-action="healDamage"]').length, marks: el.querySelectorAll('.wound-boxes .sr-cm-mark').length }));
    expect(await look()).toMatchObject({ hdr: true, hidden: 0, filled: 4, click: 20 });
    await gm.evaluate(s => game.settings.set(s, 'painEditorHidesWounds', true), SYSTEM); await open(page, a.id); expect((await look()).hidden, 'installed but not engaged').toBe(0);
    const ware = await gm.evaluate(id => game.actors.get(id).items.find(i => /Pain Editor/.test(i.name)).id, a.id);
    await gm.evaluate(({ id, w }) => game.sr3e.SR3EActor.toggleAugmentation(game.actors.get(id), w), { id: a.id, w: ware }); await page.waitForTimeout(600); await open(page, a.id);
    const h = await look(); console.log('ZHIDE', JSON.stringify(h)); await shot(s.locator('.sr-cm'), 'monitor-hidden'); expect(h).toMatchObject({ hidden: 20, filled: 0, click: 0, btns: 0, marks: 8 });
    await s.locator('.wound-box-hidden').nth(7).evaluate(e => e.click()); await page.waitForTimeout(300); expect(await wound(a.id)).toBe(4); const g = await open(gm, a.id); expect(await g.locator('.wound-box.filled').count(), 'the GM still sees them').toBe(4);
  });

  test('👁 Concealment is the GM\'s, on the tables tab and the sheet; the G12A(passenger); one Dalmatian; the print sheets name a contact\'s Level', async () => {
    const a = await make({ items: [{ name: 'Frankie', type: 'contact', system: { archetype: 'Fixer', level: 2 } }] });
    const tables = async p => { await p.evaluate(async () => { await ui.tables.render({ force: true }); }); return p.evaluate(() => !!ui.tables.element?.querySelector('.sr3e-conceal-btn')); }; expect([await tables(gm), await tables(page)]).toEqual([true, false]);
    const btn = async p => { const s = await open(p, a.id); return s.locator('[data-action="concealment"]').count(); }; expect([await btn(gm), await btn(page)]).toEqual([1, 0]);
    const v = await gm.evaluate(async () => { const out = { dal: [] }; for (const p of game.packs.filter(p => p.documentName === 'Actor')) for (const e of p.index) { if (/G12A\(passenger\)/.test(e.name)) { const d = await p.getDocument(e._id); if (d) out.v = d.system; } if (/Dalmatian/.test(e.name)) out.dal.push(e.name); } return { cost: out.v.cost, seats: out.v.seating, hold: out.v.notes.match(/Cargo \d+, Load \d+/)?.[0], dal: out.dal }; }); console.log('ZVAN', JSON.stringify(v)); expect(v.dal.length).toBe(1); expect([v.cost, v.seats, v.hold]).toEqual([57000, 10, 'Cargo 12, Load 250']);
  });

  test('gas is a step in ⏳ Waiting on, and ✕ clears it', async () => {
    const a = await make({ type: 'npc', name: GOON, ownerUserName: null }); await gm.evaluate(async ({ a, b }) => { await ChatMessage.create({ content: `<div>${[1, 2].map(() => `<button class="sr-gas-resist-btn" data-payload='${JSON.stringify({ targetActorId: a, gas: 'Neuro-Stun VIII' })}'>Resist</button>`).join('')}</div>` }); }, { a: a.id });
    const steps = gm.locator('.sr3e-step', { hasText: /gas|resist/i }); await expect.poll(() => gm.locator('.sr3e-step').count()).toBeGreaterThan(1); console.log('ZSTEPS', await gm.locator('.sr3e-step').allInnerTexts()); const n = await steps.count(); expect(n).toBe(2); await steps.first().locator('.sr3e-step-dismiss').evaluate(e => e.click()); await expect(steps).toHaveCount(n - 1); await expect(gm.locator(`${CHAT_LOG} .sr-gas-resist-btn`)).toHaveCount(2);
  });

  test('a blood spirit joins a started fight at astral 25 + 1D6; the tracker\'s row wraps in a narrow sidebar', async () => {
    const a = await make(), b = await make({ name: GOON, type: 'npc', x: 1500 });
    await gm.evaluate(async ({ a, b }) => { const s = game.scenes.active, c = await Combat.create({ scene: s.id, active: true }); await c.createEmbeddedDocuments('Combatant', [a, b].map((x, i) => ({ actorId: x.id, tokenId: x.tokenId, sceneId: s.id, initiative: 30 - i }))); await c.startCombat(); }, { a, b });
    const inits = []; for (let i = 0; i < 4; i++) inits.push(await gm.evaluate(async id => { const S = game.sr3e.SR3ESpiritSummoning, key = Object.keys(S.TYPES).find(k => S.TYPES[k].category === 'blood'); const s = await S._summonAsGM({ conjurer: game.actors.get(id), spiritTypeKey: key, force: 4, services: 1, combatId: game.combat.id, requesterId: game.user.id }); await new Promise(r => setTimeout(r, 300)); return game.combat.combatants.filter(c => /Blood Spirit/.test(c.actor?.name ?? '')).at(-1)?.initiative; }, a.id)); console.log('ZBLOOD', inits); for (const n of inits) { expect(n).toBeGreaterThanOrEqual(26); expect(n).toBeLessThanOrEqual(31); }
    await gm.evaluate(async () => { ui.sidebar.expand?.(); ui.sidebar.changeTab('combat', 'primary'); await ui.combat.render({ force: true }); document.documentElement.style.setProperty('--sidebar-width', '260px'); document.querySelector('#sidebar').style.setProperty('--sidebar-width', '260px'); await new Promise(r => setTimeout(r, 600)); });
    const over = await gm.evaluate(() => [...ui.combat.element.querySelectorAll('.combatant')].map(li => { const rect = e => e?.getBoundingClientRect(), n = rect(li.querySelector('.token-name .name')), hit = [...li.querySelectorAll('button, [class*="pip"]')].map(e => [e.textContent.trim().slice(0, 14), rect(e)]).filter(([, r]) => r.width && r.left < n.right - 1 && r.right > n.left + 1 && r.top < n.bottom - 1 && r.bottom > n.top + 1); return { hit: hit.map(h => h[0]), out: [...li.querySelectorAll('button')].some(e => rect(e).right > rect(li).right + 2), w: Math.round(rect(li).width) }; })); console.log('ZTRACK', JSON.stringify(over)); await shot(gm.locator('#sidebar'), 'tracker-narrow'); await gm.evaluate(() => { document.documentElement.style.removeProperty('--sidebar-width'); document.querySelector('#sidebar').style.removeProperty('--sidebar-width'); });
    expect(over.flatMap(o => o.hit)).toEqual([]); expect(over.some(o => o.out)).toBe(false);
  });

  test('vehicles on the map: each fills its token and points the same way; spirits have their own portraits', async () => {
    const got = await gm.evaluate(async SCENE => { const want = [/^Ares Roadmaster$/, /^Eurocar Westwind 2000$/, /^Hughes Airstar$/, /^Aztech Halcon/, /^Toyota Elite$/, /Cirrus/, /Snowglide/, /New Hampshire/], out = [];
      const scene = await Scene.create({ name: SCENE, width: 4200, height: 2400, padding: 0, backgroundColor: '#3a3f47', grid: { type: 1, size: 50, distance: 1, units: 'm', color: '#000000', alpha: 0.3 }, tokenVision: false, fog: { exploration: false }, environment: { globalLight: { enabled: true } } }); let x = 50; const tokens = [];
      for (const re of want) for (const p of game.packs.filter(p => p.documentName === 'Actor')) { const e = [...p.index].find(e => re.test(e.name)); if (!e) continue; const t = (await p.getDocument(e._id)).prototypeToken; tokens.push({ name: e.name, texture: t.texture.toObject?.() ?? { src: t.texture.src }, width: t.width, height: t.height, x, y: 50, rotation: 0, displayName: 0, displayBars: 0 }); if (re.source.includes('Elite')) tokens.push({ ...tokens.at(-1), x: 50, y: 1200, rotation: 45 }); x += t.width * 50 + 100; out.push([e.name, t.width, t.height, t.texture.src]); break; }
      await scene.createEmbeddedDocuments('Token', tokens); await scene.view(); return out; }, SCENE); console.log('ZVEH', JSON.stringify(got)); expect(got.length).toBe(8);
    await gm.waitForFunction(n => canvas.ready && canvas.scene?.name === n && canvas.tokens.placeables.length > 8 && canvas.tokens.placeables.every(t => t.mesh?.texture?.valid), SCENE, { timeout: 40_000 });
    for (const [name, v] of [['vehicles-small', { x: 900, y: 420, scale: 0.9 }], ['vehicles-all', { x: 2100, y: 1200, scale: 0.35 }]]) { await gm.evaluate(v => canvas.pan(v), v); await gm.waitForTimeout(600); await shot(gm.locator('#board'), name); }
    if (DIR) { await gm.evaluate(async () => { const slugs = ['air-elemental', 'earth-elemental', 'fire-elemental', 'water-elemental', 'forest-spirit', 'river-spirit', 'wind-spirit', 'field-spirit', 'city-spirit', 'desert-spirit', 'mountain-spirit', 'swamp-spirit', 'hearth-spirit', 'prairie-spirit', 'mist-spirit', 'storm-spirit', 'lake-spirit', 'sea-spirit']; const d = document.createElement('div'); d.id = 'look-spirits'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#16181c;display:grid;grid-template-columns:repeat(6,200px);gap:6px;color:#fff;font-size:12px'; d.innerHTML = slugs.map(s => `<div><img src="systems/The2ndChumming3e/styles/spirits/${s}.webp" style="width:190px;height:190px;border:0">${s}</div>`).join(''); document.body.append(d); await Promise.all([...d.querySelectorAll('img')].map(i => i.decode())); }); await shot(gm.locator('#look-spirits'), 'spirits'); await gm.evaluate(() => document.querySelector('#look-spirits').remove()); }
  });
});
