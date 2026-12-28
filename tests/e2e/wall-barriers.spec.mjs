/**
 * 🧱 Barrier Ratings on map walls — LIVE-CHECKS.md §196 (SR3 pp.116, 119, 124-125): the wall's own fields, the bulk tool, a blast that breaches a wall and the
 * hole put back, short walls, wall ends and doors, and the Barrier Damage tool reading the selected wall.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const THROWER = '__TEST Wall Thrower', BEHIND = '__TEST Wall Hider', NS = 'The2ndChumming3e';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const attributes = { body: { base: 6 }, quickness: { base: 5 }, strength: { base: 5 }, intelligence: { base: 5 }, willpower: { base: 5 } };

test.describe('barrier ratings on the map', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], before = null;
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page; for (const p of [gm, player2.page]) p.setDefaultTimeout(20_000); await closeDialogs(gm, player2.page); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    before = await gm.evaluate(ns => { const s = game.scenes.active; return { walls: s.walls.map(w => w.id), regions: s.regions.map(r => r.id), def: s.getFlag(ns, 'wallBarrierDefault') ?? null }; }, NS);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page; await closeDialogs(gm, player2.page);
    await gm.evaluate(async ({ b, ns }) => { const s = game.scenes.active; canvas.walls.releaseAll(); await s.deleteEmbeddedDocuments('Wall', s.walls.filter(w => !b.walls.includes(w.id)).map(w => w.id)); await s.deleteEmbeddedDocuments('Region', s.regions.filter(r => !b.regions.includes(r.id)).map(r => r.id)); if (b.def) await s.setFlag(ns, 'wallBarrierDefault', b.def); else await s.unsetFlag(ns, 'wallBarrierDefault'); canvas.tokens.activate(); }, { b: before, ns: NS });
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const card = async (page, re) => { const m = page.locator(`${CHAT_LOG} .message`, { hasText: re }).last(); await m.waitFor({ state: 'attached' }); return flat(await m.evaluate(e => e.textContent)); };
  const tool = async (gm, cls) => { await gm.evaluate(c => document.querySelector(`button.${c}`).click(), cls); };
  const pick = (gm, ids) => gm.evaluate(async ids => { canvas.walls.activate(); canvas.walls.releaseAll(); for (let i = 0; i < 40 && !ids.every(id => canvas.walls.get(id)); i++) await new Promise(r => setTimeout(r, 100)); ids.forEach(id => canvas.walls.get(id).control({ releaseOthers: false })); }, ids);
  const add = (gm, docs) => gm.evaluate(async d => (await game.scenes.active.createEmbeddedDocuments('Wall', d)).map(w => w.id), docs);
  const read = (gm, id) => gm.evaluate(i => { const r = game.sr3e.SR3EWallBarrier.rating(game.scenes.active.walls.get(i)); return [r.rating, r.material, r.door, r.source]; }, id);

  test('the wall config, the bulk tool, the scene default (SR3 p.124)', async ({ janitor }) => {
    const gm = janitor.page; const [a, b, c, d] = await add(gm, [0, 1, 2, 3].map(i => ({ c: [1500 + 100 * i, 1500, 1500 + 100 * i, 1600] })));
    const config = id => gm.evaluate(async id => { const w = game.scenes.active.walls.get(id); await w.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 400)); }, id); const box = gm.locator('fieldset.sr3e-wall-barrier');
    await config(a); await box.waitFor(); await box.locator('select').first().selectOption('Average Material / Ballistic Glass'); expect(await box.locator('input[type=number]').inputValue()).toBe('4'); await box.locator('select').nth(1).selectOption('security'); expect(await box.locator('input[type=number]').inputValue(), 'a security door is twice the material').toBe('8'); await box.locator('select').nth(1).selectOption(''); await box.locator('input[type=number]').fill('3');
    await gm.evaluate(id => game.scenes.active.walls.get(id).sheet.element.querySelector('button[type=submit]').click(), a); await expect.poll(() => read(gm, a)).toEqual([3, 'Average Material / Ballistic Glass', '', 'wall']); await gm.evaluate(id => game.scenes.active.walls.get(id).sheet.close(), a); await config(a); await box.waitFor(); expect([await box.locator('select').first().inputValue(), await box.locator('input[type=number]').inputValue()]).toEqual(['Average Material / Ballistic Glass', '3']); await gm.evaluate(id => game.scenes.active.walls.get(id).sheet.close(), a);

    await pick(gm, [a, b, c]); await tool(gm, 'sr3e-wallbarrier-btn'); let w = titled(gm, /Wall Barriers/); await w.waitFor(); console.log('TOOL', flat(await w.innerText())); expect(await w.innerText()).toMatch(/3\s+walls selected/); await w.locator('#wb-mat').selectOption('Heavy Material'); expect(await w.locator('#wb-br').inputValue()).toBe('6'); await press(w.locator('button[data-action="walls"]')); for (const id of [a, b, c]) await expect.poll(() => read(gm, id)).toEqual([6, 'Heavy Material', '', 'wall']); 
    await tool(gm, 'sr3e-wallbarrier-btn'); w = titled(gm, /Wall Barriers/); await w.waitFor(); await w.locator('#wb-mat').selectOption({ index: 1 }); await press(w.locator('button[data-action="scene"]')); await expect.poll(async () => (await read(gm, d))[0]).toBe(3); expect((await read(gm, d))[3]).toBe('scene'); expect((await read(gm, a))[0]).toBe(6);
    await pick(gm, [a]); await tool(gm, 'sr3e-wallbarrier-btn'); w = titled(gm, /Wall Barriers/); await w.waitFor(); await press(w.locator('button[data-action="clear"]')); await expect.poll(async () => (await read(gm, a))[3], { message: 'cleared: back to the scene default' }).toBe('scene'); expect((await read(gm, b))[0]).toBe(6);
  });

  /** A thrower, someone 4 m off, a wall a metre short of them, and a blast a metre short of the wall. `wall(x, y, m)` → its document. */
  const bang = async (gm, wall, code, type = null) => {
    if (!created.length) { for (const [name, x] of [[THROWER, 1500], [BEHIND, 1900]]) created.push((await createTestActor(gm, { name, type: 'npc', x, y: 1200, system: { attributes } })).id); }
    await clearChatAll(gm); const [, power, level] = code.match(/(\d+)(\w)/);
    const at = await gm.evaluate(async n => { const t = canvas.scene.tokens.find(t => t.name === n), m = canvas.dimensions.size / canvas.dimensions.distance, g = canvas.dimensions.size; for (let i = 0; i < 50 && Math.abs(t.object.center.y - (t.y + t.height * g / 2)) > 1; i++) await new Promise(r => setTimeout(r, 100)); return { x: t.x + t.width * g / 2 - m, y: t.y + t.height * g / 2, m }; }, BEHIND); const [id] = await add(gm, [wall(at.x, at.y, at.m)]); await gm.waitForTimeout(500);
    await fireAndForget(gm, `const px = ${at.m}, o = canvas.scene.tokens.find(t => t.name === ${JSON.stringify(THROWER)}).object.center; await game.actors.get(${JSON.stringify(created[0])}).rollPool(30, 4, '__TEST blast', { skipWoundMod: true, skipSustainMod: true, isWeaponRoll: true, isAoE: true, aoeImpact: true, aoeBlast: '-1/m', aoeCenter: { x: ${at.x} - px, y: ${at.y} }, aoeRadius: 15, aoeThrowerCenter: { x: o.x, y: o.y }, rawDamage: '${code}', damageBase: { power: ${power}, level: '${level}', isStun: false } });`);
    const b = gm.locator(`${CHAT_LOG} .sr-blast-wall-btn`).last(); await b.waitFor({ state: 'attached' }); await press(b); const w = titled(gm, /The wall fell/); await w.waitFor(); const asked = flat(await w.innerText()), br = await w.locator('#sr-wall-br').inputValue(); if (type) await w.locator('#sr-wall-br').fill(type); await press(w.locator('button[data-action="go"]')); return { id, at, asked, br, said: await card(gm, /The blast continues/) };
  };
  const blocked = (gm, at, dy) => gm.evaluate(({ at, dy }) => !!game.sr3e.SR3EActor._wallBetween({ x: at.x - at.m, y: at.y + dy }, { x: at.x + at.m, y: at.y + dy }), { at, dy });
  const mine = gm => gm.evaluate(({ old, ns }) => game.scenes.active.walls.filter(w => !old.includes(w.id)).map(w => ({ c: w.c, move: w.move, ds: w.ds, br: w.getFlag(ns, 'barrierRating') })), { old: before.walls, ns: NS });
  const apply = async gm => { const b = gm.locator(`${CHAT_LOG} .sr-wall-apply-btn`).last(); await b.waitFor({ state: 'attached' }); await press(b); return card(gm, /The wall is (breached|damaged)/); };
  const wipe = gm => gm.evaluate(async old => { const s = game.scenes.active; await s.deleteEmbeddedDocuments('Wall', s.walls.filter(w => !old.includes(w.id)).map(w => w.id)); }, before.walls);
  const flags = (rating, door = '') => ({ [NS]: { barrierRating: rating, barrierMaterial: door ? '' : 'Average Material / Ballistic Glass', barrierDoor: door } });

  test('a blast opens a hole in the wall and it is put back; ends, short walls and doors (SR3 pp.119, 124-125)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const long = (x, y) => [x, y - 600, x, y + 600];
    // Power 12 at the blast, 11 at the wall, rating 4 counted as 8: over it by 3, one half-rating step. Half a metre, and the rating is 3.
    let r = await bang(gm, (x, y) => ({ c: long(x, y), flags: flags(4) }), '12S'); console.log('FELL', r.br, r.asked.slice(0, 160), '|', r.said); expect(r.br).toBe('4'); expect(r.asked).toMatch(/The map wall carries a Barrier Rating of 4 \(Average Material/); expect(r.said).toMatch(/a ½-metre hole is opened and the rating drops 4 → 3/); await expect(page.locator(`${CHAT_LOG} .sr-wall-apply-btn`).last()).toBeDisabled(); expect(await blocked(gm, r.at, 0)).toBe(true);
    await apply(gm); let ws = await mine(gm); console.log('SPLIT', JSON.stringify(ws)); expect(ws).toHaveLength(2); expect(ws.every(x => x.br === 3)).toBe(true); expect(await blocked(gm, r.at, 0), 'through the hole').toBe(false); expect(await blocked(gm, r.at, 0.4 * r.at.m)).toBe(true); const ys = ws.flatMap(x => [x.c[1], x.c[3]]).sort((a, b) => a - b); expect(ys[2] - ys[1]).toBeCloseTo(r.at.m / 2, 0); expect((ys[1] + ys[2]) / 2).toBeCloseTo(r.at.y, 0);
    await press(gm.locator(`${CHAT_LOG} .sr-wall-apply-btn`).last()); await gm.waitForTimeout(600); expect(await mine(gm), 'one press only').toHaveLength(2); await expect(page.locator(`${CHAT_LOG} .sr-wall-restore-btn`).last()).toBeDisabled(); await press(gm.locator(`${CHAT_LOG} .sr-wall-restore-btn`).last()); await expect.poll(() => mine(gm)).toEqual([{ c: long(r.at.x, r.at.y), move: 20, ds: 0, br: 4 }]); await wipe(gm);

    // Unrated, then too strong for the blast.
    r = await bang(gm, (x, y) => ({ c: long(x, y) }), '12S'); expect(r.asked).toMatch(/has no Barrier Rating yet/); expect(r.br).toBe('2'); await wipe(gm); r = await bang(gm, (x, y) => ({ c: long(x, y), flags: flags(4) }), '12S', '12'); expect(r.said).toMatch(/The wall holds/); expect(await gm.locator(`${CHAT_LOG} .sr-wall-apply-btn`).count()).toBe(0); await wipe(gm);
    // The wall ends 10 cm past the hit: one stub. A wall shorter than the hole: opened whole, and still put back.
    r = await bang(gm, (x, y, m) => ({ c: [x, y - 0.1 * m, x, y + 600], flags: flags(4) }), '12S'); await apply(gm); ws = await mine(gm); console.log('STUB', JSON.stringify(ws)); expect(ws).toHaveLength(1); expect(ws[0].c[1]).toBeCloseTo(r.at.y + 0.4 * r.at.m, 0); expect(ws[0].c[3]).toBeCloseTo(r.at.y + 600, 0); await wipe(gm);
    r = await bang(gm, (x, y, m) => ({ c: [x, y - 0.2 * m, x, y + 0.2 * m], flags: flags(4) }), '12S'); await apply(gm); expect(await blocked(gm, r.at, 0)).toBe(false); expect((await mine(gm))[0].move).toBe(0); await press(gm.locator(`${CHAT_LOG} .sr-wall-restore-btn`).last()); await expect.poll(() => blocked(gm, r.at, 0)).toBe(true); expect((await mine(gm))[0].br).toBe(4); await wipe(gm);
    // A regular door at half its rating breaks open; a security door loses a point and stays shut.
    r = await bang(gm, (x, y) => ({ c: long(x, y), door: 1, flags: flags(4, 'regular') }), '14S'); console.log('DOOR', r.said); expect(r.said).toMatch(/The door breaks open/); await apply(gm); ws = await mine(gm); expect(ws.every(x => x.ds === 1 && x.br === 2)).toBe(true); await wipe(gm);
    r = await bang(gm, (x, y) => ({ c: long(x, y), door: 1, flags: flags(8, 'security') }), '14S'); expect(r.said).toMatch(/the wall is damaged: rating 8 → 7/); expect(r.said).not.toMatch(/breaks open/); expect(await apply(gm)).toMatch(/Barrier Rating 8 → 7/); expect(await mine(gm)).toMatchObject([{ ds: 0, br: 7 }]);
  });

  test('the Barrier Damage tool reads the selected wall; ammunition against it; a charge offers the hole (SR3 pp.116, 119, 124)', async ({ janitor }) => {
    const gm = janitor.page; created.push((await createTestActor(gm, { name: THROWER, type: 'npc', x: 1500, y: 1200, system: { attributes } })).id); const mat = await gm.evaluate(() => game.sr3e.SR3E.barrierRatings.find(m => m.br === 8).name); const [id, door] = await add(gm, [{ c: [1700, 1000, 1700, 1600], flags: { [NS]: { barrierRating: 8, barrierMaterial: mat } } }, { c: [1900, 1000, 1900, 1600], door: 1, flags: { [NS]: { barrierRating: 3, barrierBase: 4, barrierDoor: 'regular' } } }]);
    const calc = async (ids, fill) => { await clearChatAll(gm); await pick(gm, ids); await tool(gm, 'sr3e-barrier-btn'); const w = titled(gm, /Barrier Damage/); await w.waitFor(); const seen = flat(await w.innerText()); await fill(w); await press(w.locator('button[data-action="confirm"]')); return seen; };
    const shoot = async (ammo, more = {}) => { const seen = await calc([id], async w => { expect(await w.locator('#br-current').inputValue()).toBe('8'); expect(await w.locator('#br-material option:checked').innerText()).toContain(mat); await w.locator('input[name="br-attack"][value="ranged"]').check(); await w.locator('#br-ammo').selectOption(ammo); await w.locator('#br-power').fill(String(more.power ?? 10)); await w.locator('#br-armor').fill('3'); if (more.clear) await w.locator('#br-transparent').check(); }); expect(seen).toMatch(/Using the selected wall: rating 8/); const c = await card(gm, /Barrier Damage — /); console.log('SHOT', ammo, c); return c; };
    let c = await shoot('apds'); expect(c).toMatch(/APDS halves the Barrier Rating \(8 → 4/); expect(c).toMatch(/Power reaching them.*3\b/); expect(c).toMatch(/\+8 Blind Fire/); c = await shoot('flechette', { clear: true }); expect(c).toMatch(/8 → 16/); expect(c).toMatch(/no Blind Fire/); expect(c).toMatch(/stop.*cold/i); c = await shoot('explosive', { power: 12 }); expect(c).toMatch(/twice the Barrier Rating \(16\)/); expect(c).toMatch(/half its rating \(4\)/);
    // A door already knocked down a point keeps its undamaged rating: one more and it opens.
    let seen = await calc([door], async w => { expect([await w.locator('#br-door').inputValue(), await w.locator('#br-current').inputValue(), await w.locator('#br-original').inputValue()]).toEqual(['regular', '3', '4']); await w.locator('#br-power').fill('5'); }); expect(seen).toMatch(/rating 3/); c = await card(gm, /Barrier Damage — /); console.log('DOORCARD', c); expect(c).toMatch(/3 → 2/); expect(c).toMatch(/The door breaks open/); await press(gm.locator(`${CHAT_LOG} .sr-wall-apply-btn`).last()); await expect.poll(() => gm.evaluate(i => game.scenes.active.walls.get(i).ds, door)).toBe(1);
    await calc([id], async w => { await w.locator('input[name="br-attack"][value="demolitions"]').check(); await w.locator('#br-demo-pool').fill('8'); await w.locator('#br-demo-power').fill('14'); await w.locator('#br-demo-actor').selectOption({ label: THROWER }); }); c = await card(gm, /Demolitions: \d+ success/); console.log('CHARGE', c); await press(gm.locator(`${CHAT_LOG} .sr-wall-apply-btn`).last()); c = await card(gm, /The wall is breached/); console.log('BREACHED', c);
  });
});
