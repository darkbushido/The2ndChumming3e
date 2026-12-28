/**
 * 🗺 Hermetic circles and shamanic lodges on the canvas — LIVE-CHECKS.md §§200 and 204 (SR3 pp.166-167, 172, 174, 186; MitS pp.34, 83).
 * Player2 owns the mage and the shaman, Player3 a mundane, mcp-api is GM. The canvas is read through its documents and meshes, not its pixels.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Circle Mage', SHAMAN = '__TEST Lodge Shaman', OTHER = '__TEST Circle Friend', RIVAL = '__TEST Circle Intruder', MUNDANE = '__TEST Circle Bystander';
const N = 'The2ndChumming3e';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating) => ({ name, type: 'skill', system: { rating, category: 'Magical skills', linkedAttribute: 'willpower' } });
const attrs = (cha, magic = 0) => ({ body: { base: 4 }, quickness: { base: 4 }, strength: { base: 4 }, charisma: { base: cha }, intelligence: { base: 4 }, willpower: { base: 4 }, ...(magic ? { magic: { base: magic } } : {}) });
const forceFaces = (page, faces) => page.evaluate(f => { window.__faces = f; if (window.__random) return; window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; }, faces);

test.describe('circles and lodges on the scene', () => {
  test.describe.configure({ timeout: 480_000 });
  let created = [], before = null;
  const wipe = gm => gm.evaluate(async keep => { for (const s of game.scenes) { const ids = s.tiles.filter(t => t.flags?.The2ndChumming3e?.magicPlace && !keep.includes(t.id)).map(t => t.id); if (ids.length) await s.deleteEmbeddedDocuments('Tile', ids); } }, before.tiles);
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    for (const p of [janitor.page, player2.page, player3.page]) { p.setDefaultTimeout(20_000); await p.evaluate(() => [...foundry.applications.instances.values()].filter(a => a.constructor.name === 'UserConfig')
      // The headless browser draws the map in software, over a second a frame with three clients; nothing here reads its pixels.
      .forEach(a => a.close())); await p.evaluate(() => { canvas.stage.renderable = false; }); }
    await closeDialogs(player2.page, player3.page, janitor.page); await clearChatAll(janitor.page); await janitor.page.evaluate(async () => { for (const s of game.scenes) { const ids = s.tiles.filter(t => { const r = t.flags?.The2ndChumming3e?.magicPlace?.makerRef; return r && (game.actors.get(r)?.name ?? '__TEST').startsWith('__TEST'); }).map(t => t.id); if (ids.length) await s.deleteEmbeddedDocuments('Tile', ids); } });
    await sweepTestActors(janitor.page); created = [];
    before = await janitor.page.evaluate(n => ({ tiles: game.scenes.contents.flatMap(s => s.tiles.filter(t => t.flags?.[n]?.magicPlace).map(t => t.id)), time: game.time.worldTime, block: game.settings.get(n, 'astralBarrierBlock') }), N);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    for (const p of [janitor.page, player2.page, player3.page]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; canvas.stage.renderable = true; }).catch(() => {});
    await closeDialogs(player2.page, player3.page, janitor.page); await wipe(janitor.page);
    await janitor.page.evaluate(async ([n, b]) => { if (game.settings.get(n, 'astralBarrierBlock') !== b.block) await game.settings.set(n, 'astralBarrierBlock', b.block); if (game.time.worldTime !== b.time) await game.time.advance(b.time - game.time.worldTime); }, [N, before]);
    const spirits = await janitor.page.evaluate(ids => game.actors.filter(a => ids.includes(a.flags?.The2ndChumming3e?.conjurerId)).map(a => a.id), created).catch(() => []);
    await deleteActors(janitor.page, [...spirits, ...created]); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  const make = async (gm, o) => { const a = await createTestActor(gm, { ownerUserName: 'Player2', x: 1000, y: 1200, ...o }); created.push(a.id); return a; };
  const mage = (gm, over = {}) => make(gm, { name: MAGE, system: { attributes: attrs(5, 6), magicType: 'Full Magician', magicTradition: 'Hermetic' },
    items: [sk('Conjuring', 6), sk('Sorcery', 6), { name: 'Hermetic Library (Conjuring)', type: 'gear', system: { rating: 6, category: 'Magical Equipment' } }, { name: 'A spirit', type: 'summoning', system: { spiritType: 'fire_elemental' } }], ...over });
  const shaman = (gm, over = {}) => make(gm, { name: SHAMAN, x: 1000, y: 1200, system: { attributes: attrs(5, 6), magicType: 'Full Magician', magicTradition: 'Shamanic', magicTotem: 'Wolf' }, items: [sk('Conjuring', 6), sk('Sorcery', 6), { name: 'Heal', type: 'spell', system: { force: 5, category: 'Health', drain: '(DL)' } }], ...over });
  const tab = (page, id) => page.evaluate(async i => { const s = game.actors.get(i).sheet; if (s.rendered && s._activeTab === 'magic') return; s._activeTab = 'magic'; await s.render({ force: true }); }, id);
  const click = (page, id, action) => page.evaluate(([i, a]) => game.actors.get(i).sheet.element.querySelector(`[data-action="${a}"]`).click(), [id, action]);
  const set = (w, sel, v) => w.locator(sel).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, String(v));
  const tiles = page => page.evaluate(([n, keep]) => canvas.scene.tiles.filter(t => t.flags?.[n]?.magicPlace && !keep.includes(t.id)).map(t => ({ id: t.id, ...t.flags[n].magicPlace, art: t.texture.src.split('/').pop(), tint: String(t._source.texture.tint), w: t.width, cx: t.x + t.width / 2, cy: t.y + t.height / 2, hidden: t.hidden, sort: t.sort })), [N, before.tiles]);
  const drawWindow = async page => { const w = titled(page, /^Draw the/); await w.waitFor(); return w; };
  /** The draw window from the Magic tab, filled in; `go` = place or skip. */
  const draw = async (page, id, fields = {}, go = 'go') => {
    await tab(page, id); await click(page, id, 'placeDraw'); const w = await drawWindow(page); for (const [k, v] of Object.entries(fields)) await set(w, `#mp-${k}`, v);
    const seen = { note: flat(await w.locator('#mp-note').innerText()), auto: await w.locator('#mp-auto').innerText() }, was = (await tiles(page)).length;
    await press(w.locator(`button[data-action="${go}"]`)); await w.waitFor({ state: 'detached' });
    if (go === 'go') await expect.poll(async () => (await tiles(page)).length).toBe(was + (fields.plane && fields.plane !== 'both' ? 1 : 2)); return seen; };
  const place = (page, tokenId, x, y) => page.evaluate(async ([i, x, y]) => { await canvas.scene.tokens.get(i).update({ x, y }, { animate: false }); }, [tokenId, x, y]);
  /** Is each plane of the drawn place on this client's canvas right now? */
  const shows = page => page.evaluate(([n, keep]) => { const o = {}; for (const t of canvas.tiles.placeables) { const f = t.document.flags?.[n]?.magicPlace; if (f && !keep.includes(t.id)) o[f.plane] = !!t.mesh?.visible; } return o; }, [N, before.tiles]);
  const manage = async (gm, id) => { await tab(gm, id); await click(gm, id, 'placesOnScene'); const w = titled(gm, /Magic places on this scene/); await w.waitFor(); return w; };

  test('drawing them: six designs and their sizes (SR3 pp.166-167)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page; const m = await mage(gm); const s = await shaman(gm, { x: 1500 });
    const px = await gm.evaluate(() => canvas.dimensions.size / canvas.dimensions.distance), centre = await page.evaluate(i => { const c = canvas.tokens.get(i).center; return [c.x, c.y]; }, m.tokenId);
    const COLOUR = { chalk: '#f2efe6', brass: '#c8a040', ochre: '#c9772b', stone: '#9aa0a6', marble: '#e9e6ef' };
    for (const [element, material, art] of [['fire', 'brass', 'fire'], ['water', 'chalk', 'water'], ['air', 'ochre', 'air'], ['earth', 'stone', 'earth'], ['', 'marble', 'meander']]) {
      const seen = await draw(page, m.id, { rating: 4, element, material }); const t = (await tiles(gm)).sort((a, b) => a.sort - b.sort); if (art === 'fire') console.log('FIRE', JSON.stringify([seen, t]));
      expect(t.map(x => [x.plane, x.art, x.tint.toLowerCase(), x.w]), element).toEqual([['mundane', `${art}-mundane.svg`, COLOUR[material], 4 * px], ['astral', `${art}-astral.svg`, '#ffffff', 4 * px]]);
      expect([t[0].cx, t[0].cy, t[1].cx, t[0].element, t[0].rating], 'at the token').toEqual([...centre, centre[0], element, 4]); await expect.poll(() => gm.evaluate(i => !!canvas.tiles.get(i)?.texture?.valid, t[0].id)).toBe(true);
      await wipe(gm); await expect.poll(async () => (await tiles(page)).length).toBe(0);
    }
    let seen = await draw(page, s.id, { rating: 6, totem: 'Wolf' }); let t = await tiles(gm); expect(t.map(x => [x.art, x.w, x.totem]).sort()).toEqual([['lodge-astral.svg', 3 * px, 'Wolf'], ['lodge-mundane.svg', 3 * px, 'Wolf']]); expect(seen.auto).toMatch(/at least 3 m/); await wipe(gm); await expect.poll(async () => (await tiles(page)).length).toBe(0);
    await draw(page, s.id, { rating: 2, size: 5, plane: 'mundane' }); expect((await tiles(gm)).map(x => x.w)).toEqual([5 * px]); await wipe(gm); await expect.poll(async () => (await tiles(page)).length).toBe(0);
    seen = await draw(page, m.id, { rating: 6, size: 2, plane: 'astral' }); expect(seen.auto).toMatch(/at least 6 m/); expect((await tiles(gm)).map(x => [x.w, x.plane])).toEqual([[6 * px, 'astral']]); await wipe(gm); await expect.poll(async () => (await tiles(page)).length).toBe(0);
    await draw(page, m.id, { rating: 4 }, 'skip'); await page.waitForTimeout(400); expect(await tiles(gm)).toEqual([]);

  });

  test('a player\'s own only, the gear route, and the GM\'s list of places', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page; const m = await mage(gm); let w;
    // The verb is for the player's own characters only, and only for these tiles.
    const refused = await player3.page.evaluate(async i => { const { id: sceneId } = canvas.scene, { tileData } = await import('/systems/The2ndChumming3e/scripts/data/magic-places.mjs'); const t = tileData({ kind: 'circle', rating: 3 }, 'mundane', { center: { x: 500, y: 500 } });
      try { await game.sr3e.SR3EQuery.asGM('sr3e.tile.place', { sceneId, actorRef: i, tiles: [t] }); return 'made'; } catch (e) { return String(e.message ?? e); } }, m.id); console.log('REFUSED', refused); expect(refused).not.toBe('made'); expect(await tiles(gm)).toEqual([]);

    // + Add a lodge, library or circle: the item, then the same window; Skip leaves just the item.
    await tab(page, m.id); await click(page, m.id, 'placeAdd'); w = titled(page, /^Add a place/); await w.waitFor(); await set(w, '#pl-kind', 'circle'); await set(w, '#pl-for', 'water'); await set(w, '#pl-rating', 5); await press(w.locator('button[data-action="go"]'));
    w = await drawWindow(page); expect([await w.locator('#mp-element').inputValue(), await w.locator('#mp-rating').inputValue()]).toEqual(['water', '5']); await press(w.locator('button[data-action="skip"]')); await page.waitForTimeout(400);
    expect(await gm.evaluate(i => game.actors.get(i).items.filter(x => /Circle/.test(x.name)).map(x => [x.name, x.system.rating]), m.id)).toEqual([['Hermetic Circle (water) [5]', 5]]); expect(await tiles(gm)).toEqual([]);

    // The GM's list.
    await draw(page, m.id, { rating: 4, element: 'fire' }); await tab(page, m.id); expect(await page.evaluate(i => !!game.actors.get(i).sheet.element.querySelector('[data-action="placesOnScene"]'), m.id)).toBe(false);
    w = await manage(gm, m.id); console.log('LIST', flat(await w.innerText())); const row = plane => w.locator('[data-tile]').filter({ hasText: plane }), doing = (plane, what) => press(row(plane).locator(`[data-do="${what}"]`));
    await doing('mundane', 'hide'); await expect.poll(async () => (await shows(page)).mundane ?? false).toBe(false); await expect(row('mundane')).toContainText('hidden'); await doing('mundane', 'hide'); await expect.poll(async () => (await shows(page)).mundane).toBe(true);
    await doing('astral', 'broken'); await expect.poll(async () => (await tiles(page)).map(x => x.broken)).toEqual([true, true]); expect(await page.evaluate(i => game.sr3e.SR3EMagicPlaces.standingHtml(game.actors.get(i), { force: 4 }), m.id)).toMatch(/pattern is broken/);
    await expect(row('astral')).toContainText('broken'); await doing('mundane', 'broken'); await expect.poll(async () => (await tiles(page)).map(x => x.broken)).toEqual([false, false]); expect(await page.evaluate(i => game.sr3e.SR3EMagicPlaces.standingHtml(game.actors.get(i), { force: 4 }), m.id)).not.toMatch(/broken/);
    // A week on, the astral side is still there: a circle always keeps its maker's signature (SR3 p.172).
    await gm.evaluate(() => game.time.advance(7 * 86400)); await page.waitForTimeout(800); expect((await tiles(gm)).length).toBe(2);
    await doing('mundane', 'del'); await expect.poll(async () => (await tiles(page)).map(x => x.plane)).toEqual(['astral']);
  });

  test('summoning and ritual read the tile the conjurer stands in (SR3 p.186, MitS p.34)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page; const m = await mage(gm); await make(gm, { name: OTHER, ownerUserName: 'Player3', x: 1100, y: 1200 });
    const window_ = async (type, f) => { await tab(page, m.id); await click(page, m.id, 'summonSpirit'); const w = titled(page, /Summon Spirit/); await w.waitFor(); await set(w, '#sr3e-spirit-type', type); await set(w, '#sr3e-spirit-force', f); return { w, prep: flat(await w.locator('#sr3e-prep').evaluate(e => e.textContent)), here: await w.locator('#sr3e-place').evaluate(e => (e.style.display === 'none' ? '' : e.textContent.replace(/\s+/g, ' ').trim())) }; };
    let o = await window_('fire_elemental', 4); console.log('NOCIRCLE', o.prep); expect(o.prep).toMatch(/hermetic circle/i); expect(o.here).toBe('');

    // Summon outside any circle: the offer afterwards, for the conjurer's player only, once.
    const finish = async o => { await clearChatAll(gm); await forceFaces(page, Array(6).fill(5)); await press(o.w.locator('button[data-action="confirm"]')); const b = page.locator(`${CHAT_LOG} .sr-summon-confirm-btn`).last(); await b.waitFor({ state: 'attached' }); await press(b); await page.locator(`${CHAT_LOG} .message`, { hasText: /successfully summoned/ }).last().waitFor({ state: 'attached' }); };
    await finish(o); const mark = p => p.locator(`${CHAT_LOG} button`, { hasText: 'Draw it on the scene' }).last(); await mark(page).waitFor({ state: 'attached' }); await mark(player3.page).waitFor({ state: 'attached' }); expect(await mark(player3.page).isDisabled()).toBe(true);
    await press(mark(page)); let w = await drawWindow(page); expect([await w.locator('#mp-element').inputValue(), await w.locator('#mp-rating').inputValue()]).toEqual(['fire', '4']); await press(w.locator('button[data-action="go"]')); await expect.poll(async () => (await tiles(page)).length).toBe(2);
    expect(await mark(page).isDisabled()).toBe(true); await press(mark(page)); await page.waitForTimeout(500); expect(await titled(page, /^Draw the/).count()).toBe(0);

    o = await window_('fire_elemental', 4); console.log('INSIDE', o.here, '|', o.prep); expect(o.prep).not.toMatch(/needs a|no hermetic circle/i); expect(o.here).toMatch(/Standing in a Hermetic circle · rating 4 · fire · 4 m/); expect(o.here).toContain(`also inside: ${OTHER}`); expect(o.here).not.toMatch(/⚠/);
    const inside = o; await set(o.w, '#sr3e-spirit-type', 'water_elemental'); expect(await o.w.locator('#sr3e-place').innerText()).toMatch(/drawn for fire; it cannot call water/); await set(o.w, '#sr3e-spirit-type', 'fire_elemental'); await set(o.w, '#sr3e-spirit-force', 5); expect(await o.w.locator('#sr3e-place').innerText()).toMatch(/rating must be at least the Force/);
    expect(await o.w.locator('button[data-action="confirm"]').isEnabled()).toBe(true); await set(o.w, '#sr3e-spirit-force', 4); await finish(inside); await page.waitForTimeout(1200); expect(await mark(page).count(), 'the site is marked already').toBe(0);
    await place(page, m.tokenId, 300, 1200); await page.waitForTimeout(400); await closeDialogs(page); o = await window_('fire_elemental', 4); expect(o.here).toBe(''); expect(o.prep).toMatch(/hermetic circle/i); await closeDialogs(page); await wipe(gm);

    // A shaman in a drawn lodge.
    const s = await shaman(gm, { x: 1500 }); const ritual = async () => { await closeDialogs(page); await tab(page, s.id); await click(page, s.id, 'ritualSorcery'); const r = titled(page, /^Ritual sorcery/); await r.waitFor(); const t = flat(await r.locator('#rs-sum').innerText()); return t; };
    let t = await ritual(); expect(t).toMatch(/No lodge or circle/); await closeDialogs(page); await draw(page, s.id, { rating: 6, totem: 'Wolf' }); await make(gm, { name: RIVAL, x: 1600, y: 1200 }); t = await ritual(); console.log('LODGE', t); expect(t).not.toMatch(/No lodge or circle|⚠[^⚠]*lodge/); expect(t).toMatch(/Standing in a Shamanic lodge · rating 6 · Wolf/); expect(t).toContain(`also inside: ${RIVAL}`);
    await closeDialogs(page); await wipe(gm); await expect.poll(async () => (await tiles(page)).length).toBe(0); await draw(page, s.id, { rating: 6, totem: 'Raven' }); t = await ritual(); console.log('RAVEN', t); expect(t).toMatch(/Raven's/);
  });

  test('astral barriers: who sees the glow, and what crossing one asks (SR3 p.174, MitS p.83)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, p3 = player3.page; const m = await mage(gm); const rival = await make(gm, { name: RIVAL, x: 400, y: 1200, system: { attributes: attrs(4, 5), magicType: 'Full Magician', magicTradition: 'Hermetic' } }), by = await make(gm, { name: MUNDANE, ownerUserName: 'Player3', x: 1500, y: 1200 });
    await draw(page, m.id, { rating: 4, element: 'fire' }); const control = (p, id, on = true) => p.evaluate(([i, on]) => { if (on) canvas.tokens.get(i).control({ releaseOthers: true }); else canvas.tokens.releaseAll(); }, [id, on]), mode = (id, v) => gm.evaluate(([i, v]) => game.actors.get(i).update({ 'system.astralMode': v }), [id, v]);
    const see = (p, astral, why) => expect.poll(() => shows(p), why).toEqual({ mundane: true, astral });
    await control(page, null, false); await control(p3, by.tokenId); await see(gm, true, 'the GM sees both'); await see(p3, false, 'a mundane sees chalk'); await see(page, false, 'nobody controlled');
    await mode(rival.id, 'dual'); await control(page, rival.tokenId); await see(page, true, 'perceiving'); await see(p3, false, 'still mundane'); await control(page, null, false); await see(page, false, 'released');
    await control(page, rival.tokenId); await see(page, true, 'again'); await mode(rival.id, ''); await see(page, false, 'the mode cleared'); await mode(rival.id, 'astral'); await see(page, true, 'projecting'); expect((await tiles(gm)).map(x => x.hidden)).toEqual([false, false]);
    await mode(rival.id, 'dual'); await expect.poll(() => page.evaluate(i => game.actors.get(i).system.astralMode, rival.id)).toBe('dual');

    const wall = p => titled(p, /an astral barrier/), at = (p, id) => p.evaluate(i => { const t = canvas.scene.tokens.get(i)._source; return [t.x, t.y]; }, id), quiet = async (p, why) => { await p.waitForTimeout(900); expect(await wall(p).count(), why).toBe(0); };
    // In: Go back returns the token, without a second warning; Let it pass leaves it; wholly inside is quiet.
    await place(page, rival.tokenId, 900, 1200); let w = wall(page); await w.waitFor(); const said = flat(await w.innerText()); console.log('WARN', said); expect(said).toMatch(/hermetic circle \(Force 4\)/); await press(w.locator('button[data-action="back"]')); await expect.poll(() => at(page, rival.tokenId)).toEqual([400, 1200]); await quiet(page, 'no second warning');
    await place(page, rival.tokenId, 900, 1200); w = wall(page); await w.waitFor(); await press(w.locator('button[data-action="pass"]')); await w.waitFor({ state: 'detached' }); expect(await at(page, rival.tokenId)).toEqual([900, 1200]); await place(page, rival.tokenId, 1000, 1200); await quiet(page, 'wholly inside');
    // Out again, pressing through: two successes of Force 4 pass, one is forced, none is disrupted.
    const go = async (x, faces) => { await clearChatAll(gm); await place(page, rival.tokenId, x, 1200); const d = wall(page); await d.waitFor(); await forceFaces(page, faces); await press(d.locator('button[data-action="press"]')); const c = page.locator(`${CHAT_LOG} .message`, { hasText: /pressing through an astral barrier/ }).last(); await c.waitFor({ state: 'attached' }); const t = flat(await c.evaluate(e => e.textContent)); console.log('PRESS', t); return t; };
    expect(await go(400, [4, 5, 1, 1])).toMatch(/2 successes → through/); expect(await go(900, [5, 1, 1, 1])).toMatch(/1 success → forced.*drop astral perception, or to project/); expect(await go(400, [1, 2, 3, 3])).toMatch(/0 successes → disrupted/);
    expect(await gm.evaluate(i => [game.actors.get(i).system.astralMode, game.actors.get(i).system.wounds.stun.value], rival.id), 'nothing applied').toEqual(['dual', 0]);

    // Its maker and a mundane cross freely.
    await mode(m.id, 'dual'); await expect.poll(() => page.evaluate(i => game.actors.get(i).system.astralMode, m.id)).toBe('dual'); await place(page, m.tokenId, 1500, 1200); await quiet(page, 'the maker'); expect(await at(page, m.tokenId)).toEqual([1500, 1200]); await place(p3, by.tokenId, 1000, 1200); await quiet(p3, 'a mundane'); expect(await at(p3, by.tokenId)).toEqual([1000, 1200]);
    // Broken, or not in use: no barrier. A lodge is always one.
    w = await manage(gm, m.id); const doing = what => press(w.locator('[data-tile]').filter({ hasText: 'mundane' }).locator(`[data-do="${what}"]`)), state = (k, v) => expect.poll(async () => (await tiles(page)).map(x => x[k])).toEqual([v, v]);
    const cross = async (x, warns, why) => { await place(page, rival.tokenId, x, 1200); if (!warns) return quiet(page, why); const d = wall(page); await d.waitFor(); await press(d.locator('button[data-action="pass"]')); await d.waitFor({ state: 'detached' }); };
    await doing('broken'); await state('broken', true); await cross(1000, false, 'broken'); await doing('broken'); await state('broken', false); await cross(400, true); await doing('active'); await state('active', false); await cross(1000, false, 'not in use'); await doing('active'); await state('active', true); await cross(400, true);

    // The world setting refuses a player's astral token; never the GM's move, never a mundane.
    await gm.evaluate(n => game.settings.set(n, 'astralBarrierBlock', true), N); await expect.poll(() => page.evaluate(n => game.settings.get(n, 'astralBarrierBlock'), N)).toBe(true);
    await page.evaluate(() => { window.__warned = []; const u = ui.notifications, o = u.warn; u.warn = function (m, ...r) { window.__warned.push(String(m)); return o.call(this, m, ...r); }; window.__unwarn = () => { delete u.warn; }; });
    await place(page, rival.tokenId, 1000, 1200); await page.waitForTimeout(600); expect(await at(gm, rival.tokenId)).toEqual([400, 1200]); console.log('BLOCKED', JSON.stringify(await page.evaluate(() => window.__warned))); expect(await page.evaluate(() => { window.__unwarn(); return window.__warned.join(); })).toMatch(/astral barrier is in the way/); expect(await wall(page).count()).toBe(0);
    await place(p3, by.tokenId, 1500, 1200); await expect.poll(() => at(gm, by.tokenId)).toEqual([1500, 1200]); await place(gm, rival.tokenId, 1000, 1200); await expect.poll(() => at(page, rival.tokenId)).toEqual([1000, 1200]); await press(wall(gm).locator('button[data-action="pass"]'));
    await gm.evaluate(n => game.settings.set(n, 'astralBarrierBlock', false), N); await expect.poll(() => page.evaluate(n => game.settings.get(n, 'astralBarrierBlock'), N)).toBe(false); await cross(400, true);

    // A lodge has no "not in use", and stops them too.
    await closeDialogs(gm); await wipe(gm); await expect.poll(async () => (await tiles(page)).length).toBe(0); const s = await shaman(gm); await draw(page, s.id, { rating: 3, totem: 'Wolf' }); w = await manage(gm, m.id); expect(await w.locator('[data-do="active"]').count()).toBe(0); await cross(1000, true);
  });
});
