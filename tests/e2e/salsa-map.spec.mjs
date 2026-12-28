/**
 * Chunky Salsa reads the map — LIVE-CHECKS.md §216 (TODO 204; SR3 p.119, p.124). The spec builds a scene of its own (never activated) with a
 * room of four walls: the east one 2 m from the blast, the other three 3 m. Player2 throws and works the tool; mcp-api rates the walls.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const T = '__TEST T3', A = '__TEST A1', B = '__TEST B2', NS = 'The2ndChumming3e', SCENE = '__TEST Salsa Room';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const attributes = { body: { base: 6 }, quickness: { base: 5 }, strength: { base: 6 }, intelligence: { base: 5 }, willpower: { base: 5 } };
const C = 1000;   // the blast centre, scene px; 100 px = 1 m
const ROOM = { north: [700, 700, 1200, 700], south: [700, 1300, 1200, 1300], west: [700, 700, 700, 1300], east: [1200, 700, 1200, 1300] };
const forceFives = page => page.evaluate(() => { if (window.__random) return; window.__random = Math.random;
  Math.random = function () { return (new Error().stack ?? '').includes('_rollWave') ? 4 / 6 + 0.01 : window.__random.call(Math); }; });
/** Record what the sketch writes, so each disc's damage label can be read. */
const tapSketch = page => page.evaluate(() => { if (window.__fill) return; window.__texts = []; window.__fill = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return window.__fill.call(this, t, ...r); }; });

test.describe('Chunky Salsa reads the map', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [], sceneId = null, activeId = null;

  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page, player3.page]) { p.setDefaultTimeout(20_000); await p.evaluate(() => { [...foundry.applications.instances.values()].filter(a => a.constructor.name === 'UserConfig').forEach(a => a.close()); canvas.stage.renderable = false; }); }
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    activeId = await gm.evaluate(() => game.scenes.active.id);
    sceneId = await gm.evaluate(async n => { for (const s of game.scenes.filter(s => s.name === n)) await s.delete();
      const s = await Scene.create({ name: n, width: 2000, height: 2000, padding: 0, grid: { type: 1, size: 100, distance: 1, units: 'm' }, navigation: true, ownership: { default: 2 }, tokenVision: false }); return s.id; }, SCENE);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [player2.page, gm, player3.page]) {
      await p.evaluate(async id => { if (window.__random) Math.random = window.__random; delete window.__random; if (window.__fill) CanvasRenderingContext2D.prototype.fillText = window.__fill; delete window.__fill;
        canvas.stage.renderable = true; canvas.tokens?.activate(); if (canvas.scene?.id !== id) await game.scenes.get(id).view(); }, activeId).catch(() => {});
    }
    await closeDialogs(player2.page, player3.page, gm);
    await gm.evaluate(async n => { for (const s of game.scenes.filter(s => s.name === n)) await s.delete(); }, SCENE);
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  const view = async page => { await page.waitForFunction(id => game.scenes.get(id), sceneId); await page.evaluate(async id => { await game.scenes.get(id).view(); }, sceneId); await page.waitForFunction(id => canvas.ready && canvas.scene?.id === id, sceneId); };
  /** An actor with a token on the room's scene, centred `dx, dy` metres from the blast. */
  const place = async (gm, name, dx, dy, o = {}) => {
    const a = await createTestActor(gm, { name, type: 'npc', ownerUserName: null, withToken: false, system: { attributes }, ...o }); created.push(a.id);
    a.tokenId = await gm.evaluate(async ({ id, sid, x, y }) => { const d = await game.actors.get(id).getTokenDocument({ x, y, width: 1, height: 1 }); const [t] = await game.scenes.get(sid).createEmbeddedDocuments('Token', [d.toObject()]); return t.id; }, { id: a.id, sid: sceneId, x: C + dx * 100 - 50, y: C + dy * 100 - 50 });
    return a;
  };
  const addWalls = (gm, docs) => gm.evaluate(async ({ sid, docs }) => (await game.scenes.get(sid).createEmbeddedDocuments('Wall', docs)).map(w => w.id), { sid: sceneId, docs });
  const clearWalls = gm => gm.evaluate(async sid => { const s = game.scenes.get(sid); await s.deleteEmbeddedDocuments('Wall', s.walls.map(w => w.id)); }, sceneId);
  const flags = br => ({ [NS]: { barrierRating: br, barrierMaterial: 'Average Material / Ballistic Glass' } });
  const room = (gm, br = { north: 4, south: 4, west: 4, east: 4 }) => addWalls(gm, Object.entries(ROOM).map(([k, c]) => ({ c, ...(br[k] != null ? { flags: flags(br[k]) } : {}) })));
  const thrower = gm => place(gm, T, 0, 2, { type: 'character', ownerUserName: 'Player2', items: [
    { name: 'Throwing Weapons', type: 'skill', system: { rating: 20, linkedAttribute: 'strength' } },
    { name: 'Test Grenade', type: 'thrown', system: { damage: '10S', isAoE: true, quantity: 5, blast: '-1/m', ready: true } }] });
  const people = async gm => { const t = await thrower(gm); const a = await place(gm, A, 1, 0), b = await place(gm, B, -2, 0); return { t, a, b }; };

  /** The blast from the roll on, confined: the thrower's client resolves it and opens the tool. */
  const bang = async (page, t, { code = '10S', blast = '-1/m', chunky = true } = {}) => {
    const [, power, level] = code.match(/(\d+)(\w)/);
    await forceFives(page); await tapSketch(page);
    await fireAndForget(page, `await game.actors.get('${t.id}').rollPool(30, 4, '__TEST blast', { skipWoundMod: true, skipSustainMod: true, isWeaponRoll: true, isAoE: true, aoeImpact: true, aoeChunky: ${chunky}, aoeBlast: '${blast}', aoeCenter: { x: ${C}, y: ${C} }, aoeRadius: 15, aoeThrowerCenter: { x: ${C}, y: ${C + 200} }, rawDamage: '${code}', damageBase: { power: ${power}, level: '${level}', isStun: false } });`);
    if (!chunky) return null;
    const d = titled(page, /Chunky Salsa/); await d.waitFor(); await d.locator('#cs-canvas-container canvas').waitFor(); return d;
  };
  const rows = d => d.locator('#cs-walls [data-i]').evaluateAll(els => els.map(e => ({ t: e.textContent.replace(/\s+/g, ' ').trim(), br: e.querySelector('.cs-wall-br').value, holds: e.querySelector('.cs-wall-holds').selectedOptions[0].textContent.trim() })));
  /** Walls in the tool are sorted nearest first: the east one (2 m) is row 0. */
  const setBr = (d, i, v) => d.locator('#cs-walls [data-i]').nth(i).locator('.cs-wall-br').evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, String(v));
  const setHolds = (d, i, v) => d.locator('#cs-walls [data-i]').nth(i).locator('.cs-wall-holds').evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const setPower = (d, v) => d.locator('#cs-power').evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));
  /** The damage written under each disc in the last draw. */
  const totals = page => page.evaluate(names => Object.fromEntries(names.map(n => { const i = window.__texts.lastIndexOf(n); return [n, i < 0 ? null : window.__texts[i + 1]]; })), [T, A, B]);
  /** A mouse event on the sketch at metres (x, y) from the blast. */
  const mouse = (d, type, x, y, button = 0) => d.locator('#cs-canvas-container canvas').evaluate((c, o) => { const r = c.getBoundingClientRect(); c.dispatchEvent(new MouseEvent(o.type, { bubbles: true, cancelable: true, button: o.button, clientX: r.left + 210 + o.x * 25, clientY: r.top + 210 + o.y * 25 })); }, { type, x, y, button });
  const drag = async (d, from, to) => { await mouse(d, 'mousedown', ...from); await mouse(d, 'mousemove', ...to); await mouse(d, 'mouseup', ...to); };
  /** Red and blue pixels along the east wall, away from its handles: a fallen wall is drawn red and dashed. */
  const wallPixels = d => d.locator('#cs-canvas-container canvas').evaluate(c => { const px = c.getContext('2d').getImageData(210 + 2 * 25, 210 - 62, 1, 45).data; let red = 0, blue = 0; for (let i = 0; i < px.length; i += 4) { const [r, g, b] = [px[i], px[i + 1], px[i + 2]]; if (r > 150 && g < 110 && b < 110) red++; if (b > 150 && r > 90 && r < 180) blue++; } return { red, blue }; });
  const cancel = async d => { await press(d.getByRole('button', { name: /^cancel$/i })); await d.waitFor({ state: 'detached' }); };
  const post = async d => { await press(d.getByRole('button', { name: /post to chat/i })); await d.waitFor({ state: 'detached' }); };
  const grenadeCard = async page => { const m = page.locator(`${CHAT_LOG} .message`, { hasText: /grenade/ }).filter({ has: page.locator('.sr-staging-result') }).last(); await m.waitFor({ state: 'attached' }); return flat(await m.evaluate(e => e.textContent)); };

  test('a real confined throw into a room rated with the Wall Barriers tool: seeded from the map, posted with its waves', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const { t } = await people(gm);
    const ids = await room(gm, {});
    await view(gm); await view(page);
    await gm.evaluate(async ids => { canvas.walls.activate(); canvas.walls.releaseAll(); for (let i = 0; i < 40 && !ids.every(id => canvas.walls.get(id)); i++) await new Promise(r => setTimeout(r, 100)); ids.forEach(id => canvas.walls.get(id).control({ releaseOthers: false })); document.querySelector('button.sr3e-wallbarrier-btn').click(); }, ids);
    const w = titled(gm, /Wall Barriers/); await w.waitFor(); await w.locator('#wb-mat').selectOption('Average Material / Ballistic Glass'); expect(await w.locator('#wb-br').inputValue()).toBe('4'); await press(w.locator('button[data-action="walls"]'));
    await expect.poll(() => gm.evaluate(sid => game.scenes.get(sid).walls.map(w => game.sr3e.SR3EWallBarrier.rating(w).rating), sceneId)).toEqual([4, 4, 4, 4]);

    await page.evaluate(async () => { canvas.stage.renderable = true; canvas.tokens.activate(); await canvas.animatePan({ x: 1000, y: 1100, scale: 0.6, duration: 0 }); });
    await forceFives(page); await tapSketch(page);
    await fireAndForget(page, `await game.actors.get('${t.id}').items.getName('Test Grenade').rollWeapon();`);
    await page.waitForTimeout(1500);
    const at = await page.evaluate(c => canvas.clientCoordinatesFromCanvas({ x: c, y: c }), C);
    const opts = titled(page, /AoE Weapon Roll Options/i);
    for (let i = 0; i < 4 && !(await opts.isVisible()); i++) { await page.mouse.move(at.x + 5, at.y + 5, { steps: 4 }); await page.mouse.move(at.x, at.y, { steps: 4 }); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(1500); }
    await opts.waitFor(); await opts.locator('#salsa-toggle').check(); await opts.locator('#sr-impact').check(); await opts.locator('#sr-tn').fill('4');
    await press(opts.getByRole('button', { name: /roll to throw/i }));
    const d = titled(page, /Chunky Salsa/), pool = titled(page, /Combat Pool/i);
    for (let i = 0; i < 80 && !(await d.isVisible()); i++) { if (await pool.isVisible()) await pool.locator('footer button, .form-footer button').first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(250); }
    await d.waitFor(); await d.locator('#cs-canvas-container canvas').waitFor();
    const said = flat(await d.innerText()); console.log('TOOL', said);
    const list = await rows(d); console.log('ROWS', JSON.stringify(list)); console.log('DISCS', JSON.stringify(await totals(page)));
    expect(said).toMatch(/Seeded from the scene .* blast at where the grenade landed, targets at their tokens, 4 walls within the blast's 10\.0 m reach/);
    expect(await d.locator('#cs-power').inputValue()).toBe('10');
    expect(list).toHaveLength(4);
    for (const [i, dist, pw] of [[0, '2.5', 8], [1, '2.5', 8], [2, '2.5', 8], [3, '3.5', 7]]) { expect(list[i].t).toContain(`🧱 Wall ${i + 1} · ${dist} m · Power there ${pw}`); expect([list[i].br, list[i].holds]).toEqual(['4', 'holds — reflects']); }
    // The throw comes to rest at its grid square's centre, (950, 950). Each target is at its token's offset from there, not on a ring:
    // the totals are ChunkySalsa's for targets at (0.5, 2.5), (1.5, 0.5) and (-1.5, 0.5) m in this room.
    const got = await totals(page);
    expect(got).toEqual({ [T]: '20S', [A]: '23S', [B]: '23S' });
    await post(d);
    const card = await grenadeCard(page); console.log('CARD', card);
    for (const n of [T, A, B]) expect(card).toMatch(new RegExp(`${n}[^_]*?\\(\\d+( \\+ \\d+){4}: 5 waves, p\\.119\\)`));
  });

  test('ratings, verdicts, the GM\'s own call, dragging, deleting and drawing walls, and the Power (SR3 pp.119, 124)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const { t } = await people(gm); await room(gm, { north: 4, south: 4, west: null, east: 4 }); await view(page);
    let d = await bang(page, t);
    let list = await rows(d); console.log('ROWS', JSON.stringify(list));
    expect(list.map(r => r.br)).toContain('');
    const unrated = list.findIndex(r => r.br === ''); expect(list[unrated].t).toContain('⚠ unrated, assumed to hold'); expect(list[unrated].holds).toBe('holds — reflects');
    expect(await totals(page)).toEqual({ [T]: '22S', [A]: '25S', [B]: '22S' });
    let px = await wallPixels(d); console.log('PX', JSON.stringify(px)); expect(px.red).toBe(0); expect(px.blue).toBeGreaterThan(20);

    // 2 m off, Power 8 there, BR 4 holds; BR 2 falls, red and dashed, and the totals lose its rebound.
    expect(list[0].t).toContain('2.0 m · Power there 8');
    await setBr(d, 0, 2);
    list = await rows(d); expect(list[0].holds).toBe('falls — no rebound'); expect(list[0].t).toContain('falls (breach)');
    px = await wallPixels(d); console.log('PXF', JSON.stringify(px)); expect(px.red).toBeGreaterThan(8); expect(px.red, 'dashed: gaps').toBeLessThan(40);
    expect(await totals(page)).toEqual({ [T]: '18S', [A]: '18S', [B]: '18S' });

    // The GM's flip sticks through a later BR edit.
    await setHolds(d, 0, '1'); list = await rows(d); expect(list[0].t).toContain('your call'); expect(list[0].holds).toBe('holds — reflects');
    await setBr(d, 0, 1); list = await rows(d); expect(list[0].holds, 'kept').toBe('holds — reflects'); expect(list[0].t).toContain('your call');
    await cancel(d);

    // A fresh tool: drag a target beyond the fallen wall, drag an end, delete, draw, raise the Power.
    await clearWalls(gm); await room(gm); d = await bang(page, t);
    await setBr(d, 0, 2);
    await drag(d, [-2, 0], [4, 0]);
    expect((await totals(page))[B], 'direct only, 6 less the rating 2').toBe('4S');
    await setBr(d, 0, 4);
    await drag(d, [4, 0], [-2, 0]); expect((await totals(page))[B]).toBe('22S');
    const before = (await rows(d)).map(r => r.t);
    await drag(d, [2, -3], [4, -3]);   // the east wall's upper end (an end shared with the north wall: whichever is found first moves)
    const after = (await rows(d)).map(r => r.t); console.log('DRAGGED', JSON.stringify(after), JSON.stringify(await totals(page))); expect(after).not.toEqual(before);
    expect(await totals(page)).not.toEqual({ [T]: '22S', [A]: '25S', [B]: '22S' });
    await mouse(d, 'mousedown', -3, 0, 2);   // right-click the west wall
    await expect.poll(async () => (await rows(d)).length).toBe(3);
    await mouse(d, 'mousedown', -5, 4); await mouse(d, 'mouseup', -5, 4); await mouse(d, 'mousemove', -5, 6); await mouse(d, 'mousedown', -5, 6); await mouse(d, 'mouseup', -5, 6);
    list = await rows(d); console.log('DRAWN', JSON.stringify(list)); expect(list).toHaveLength(4);
    const drawn = list.at(-1); expect(drawn.br).toBe(''); expect(drawn.t).toContain('✏'); expect(drawn.t).toContain('⚠ unrated, assumed to hold');
    await cancel(d);

    await clearWalls(gm); await room(gm); d = await bang(page, t);
    expect((await rows(d))[0].holds).toBe('holds — reflects');
    await setPower(d, 12); list = await rows(d); console.log('P12', JSON.stringify(list)); expect(list[0].t).toContain('Power there 10'); expect(list[0].holds, '10 against 2 x 4').toBe('falls — no rebound');
    await cancel(d);
  });

  test('a fallen target outside: the posted card gives it the direct wave less the wall', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const { t } = await people(gm); await room(gm); await view(page);
    const d = await bang(page, t);
    await setBr(d, 0, 2); await drag(d, [-2, 0], [4, 0]); await post(d);
    const card = await grenadeCard(page); console.log('CARD', card);
    // The direct wave only (6 at 4 m, less the rating 2): no bracket of waves after it.
    expect(card).toMatch(new RegExp(`${B}: 4D \\(staged up by 30 hits, p\\.119\\)(?! \\()`));
    expect(card).toMatch(new RegExp(`${A}[^_]*?\\(9 \\+ 3 \\+ 3 \\+ 3: 4 waves, p\\.119\\)`));
  });

  test('which walls are offered: open doors, non-blocking walls, a hole, a fallen door, none, a defensive grenade, the sidebar tool', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const { t } = await people(gm); await view(gm); await view(page);
    await addWalls(gm, [{ c: ROOM.north, flags: flags(4) }, { c: ROOM.south, door: 1, ds: 1 }, { c: ROOM.west, move: 0 }, { c: ROOM.east, door: 1, ds: 0, flags: flags(4) }]);
    let d = await bang(page, t); let list = await rows(d); console.log('DOORS', JSON.stringify(list)); expect(list.map(r => r.t.match(/· ([\d.]+) m/)[1])).toEqual(['2.0', '3.0']); await cancel(d);

    // No walls at all.
    await clearWalls(gm); d = await bang(page, t);
    await expect(d.locator('#cs-walls')).toContainText('No walls'); expect(await d.locator('.cs-actor-toggle:checked').count()).toBe(3); await cancel(d);

    // A defensive grenade (-1 per half metre) offers only the walls within its shorter reach.
    await clearWalls(gm); await room(gm); await addWalls(gm, [{ c: [400, 1600, 1600, 1600], flags: flags(4) }]);   // 6 m off
    d = await bang(page, t); list = await rows(d); expect(list).toHaveLength(5); await cancel(d);
    d = await bang(page, t, { blast: '-1/.5m' }); list = await rows(d); console.log('DEFENSIVE', JSON.stringify(list)); expect(list).toHaveLength(4); expect(flat(await d.innerText())).toContain("5.0 m reach"); await cancel(d);

    // The sidebar tool: the blank sketch with its ring and no wall rows.
    await gm.evaluate(() => document.querySelector('button.sr3e-salsa-btn').click());
    d = titled(gm, /Chunky Salsa/); await d.waitFor(); await d.locator('#cs-canvas-container canvas').waitFor();
    await expect(d.locator('#cs-walls')).toContainText('No walls'); expect(await d.locator('#cs-walls [data-i]').count()).toBe(0);
    expect(flat(await d.innerText())).not.toContain('Seeded from the scene'); expect(await d.locator('.cs-actor-toggle').count()).toBe(3); expect(await d.locator('.cs-actor-toggle:checked').count()).toBe(0); await cancel(d);

    // A wall the 🧱 flow broke shows as two pieces with the lowered rating; a door that fell is gone.
    await clearWalls(gm);
    const hider = await place(gm, '__TEST Hider', 3, 0);
    const broke = async (wall, code) => {
      await clearChatAll(gm); await clearWalls(gm); await addWalls(gm, [wall]);
      await gm.waitForTimeout(500); await forceFives(gm);
      await bang(gm, t, { code, chunky: false });
      const b = gm.locator(`${CHAT_LOG} .sr-blast-wall-btn`).last(); await b.waitFor({ state: 'attached' }); await press(b);
      const w = titled(gm, /The wall fell/); await w.waitFor(); await press(w.locator('button[data-action="go"]'));
      const apply = gm.locator(`${CHAT_LOG} .sr-wall-apply-btn`).last(); await apply.waitFor({ state: 'attached' }); await press(apply);
      await expect.poll(() => gm.evaluate(sid => game.scenes.get(sid).walls.size, sceneId)).toBe(2);
    };
    await broke({ c: [1200, 400, 1200, 1600], flags: flags(4) }, '12S');
    d = await bang(page, t); list = await rows(d); console.log('HOLE', JSON.stringify(list)); expect(list.map(r => r.br)).toEqual(['3', '3']); await cancel(d);
    await broke({ c: [1200, 400, 1200, 1600], door: 1, flags: { [NS]: { barrierRating: 4, barrierDoor: 'regular' } } }, '14S');
    d = await bang(page, t); await expect(d.locator('#cs-walls')).toContainText('No walls'); await cancel(d);
    expect(hider).toBeTruthy();
  });
});
