/**
 * Movement: the once-a-round declaration, the round's budget and the figures on tests — LIVE-CHECKS.md §184 (TODO 390) and §202 (TODO 429).
 *
 * Player2 owns the runner (Quickness 6: walk 6 m, run 18 m); a second fighter is the GM's. The scene has 1 m squares. Not covered: the
 * ruler's colours while a mouse drags (unit-tested in move-budget; a look in the browser).
 * ⚠ The seats normally skip the movement prompt by themselves (`skipMovementPrompt`); it is off here.
 */
import { test, expect } from './fixtures.mjs';
import { fireAndForget, deleteActors, sweepTestActors, clearChatAll, closeDialogs, skipMovementPrompt } from './foundry.mjs';

const RUNNER = '__TEST Move Runner';
const OTHER = '__TEST Move Other';
const SCENE = '__TEST Move Scene';

const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const PROMPT = /Movement this Combat Turn/;
const press = (page, re, action) => titled(page, re).locator(`button[data-action="${action}"]`).evaluate(b => b.click());

test.describe('movement (TODO 390 / 429)', () => {
  test.describe.configure({ timeout: 240_000 });
  let ids = [], combatId = null, prev = null;

  test.beforeEach(async ({ janitor, player2 }) => {
    for (const p of [janitor.page, player2.page]) await skipMovementPrompt(p, false);
    const page = janitor.page;
    await clearChatAll(page);
    await sweepTestActors(page);
    const r = await page.evaluate(async ({ RUNNER, OTHER, SCENE }) => {
      await game.scenes.getName(SCENE)?.delete();
      const scene = await Scene.create({ name: SCENE, width: 3000, height: 1500, padding: 0, grid: { type: 1, size: 50, distance: 1, units: 'm' }, tokenVision: false });
      const attributes = { body: { base: 4 }, quickness: { base: 6 }, strength: { base: 4 }, charisma: { base: 3 }, intelligence: { base: 4 }, willpower: { base: 4 } };
      const items = [{ name: 'Athletics', type: 'skill', system: { rating: 4, linkedAttribute: 'body', category: 'Active' } }];
      const u = game.users.getName('Player2');
      const a = await Actor.create({ name: RUNNER, type: 'character', ownership: { default: 0, [u.id]: 3 }, system: { attributes } });
      await a.createEmbeddedDocuments('Item', items);
      const b = await Actor.create({ name: OTHER, type: 'npc', system: { attributes } });
      const toks = await scene.createEmbeddedDocuments('Token', [
        (await a.getTokenDocument({ x: 100, y: 200 })).toObject(), (await b.getTokenDocument({ x: 100, y: 800 })).toObject()]);
      const prev = canvas.scene?.id ?? null;
      await scene.view();
      const c = await Combat.create({ active: true });   // no scene: Player2 looks at another one, and their tracker must still show it
      await c.createEmbeddedDocuments('Combatant', [a, b].map((x, i) =>
        ({ actorId: x.id, tokenId: toks.find(t => t.name === x.name).id, sceneId: scene.id, initiative: 25 - i })));
      return { ids: [a.id, b.id], combatId: c.id, prev };
    }, { RUNNER, OTHER, SCENE });
    ({ ids, combatId, prev } = r);
  });

  test.afterEach(async ({ janitor, player2 }) => {
    for (const p of [janitor.page, player2.page]) await skipMovementPrompt(p);
    await closeDialogs(player2.page, janitor.page);
    await janitor.page.evaluate(async ({ combatId, prev, SCENE }) => {
      if (!game.settings.get('The2ndChumming3e', 'moveRuler')) await game.settings.set('The2ndChumming3e', 'moveRuler', true);
      await game.combats.get(combatId)?.delete();
      if (prev) await game.scenes.get(prev)?.view();
      await game.scenes.getName(SCENE)?.delete();
    }, { combatId, prev, SCENE });
    await deleteActors(janitor.page, ids);
    await sweepTestActors(janitor.page);
    await clearChatAll(janitor.page);
  });

  const mode = page => page.evaluate(n => game.actors.getName(n).system.movementMode, RUNNER);
  const start = page => page.evaluate(id => game.combats.get(id).startCombat(), combatId);
  const step = (page, m) => page.evaluate(async ({ m, SCENE, n }) => {
    const t = game.scenes.getName(SCENE).tokens.find(x => x.name === n);
    await t.update({ x: t._source.x + m * 50 });   // not `t.x`, which follows the token while it glides
  }, { m, SCENE, n: RUNNER });
  const next = page => page.evaluate(id => game.combats.get(id).nextTurn(), combatId);
  const acting = page => page.evaluate(id => game.combats.get(id).combatant.name, combatId);

  test('asked once a round, on the right client; skipped is not asked again; a new round asks afresh', async ({ janitor, player2 }) => {
    await start(janitor.page);
    const p2 = titled(player2.page, PROMPT);
    await p2.waitFor({ state: 'visible', timeout: 20_000 });
    await expect(p2).toContainText(/walking up to 6 m .*running up to 18 m/i);
    expect(await titled(janitor.page, PROMPT).count(), 'the player answers for the player\'s character').toBe(0);
    await press(player2.page, PROMPT, 'skip');
    expect(await mode(player2.page)).toBe('');
    await next(janitor.page);
    await titled(janitor.page, PROMPT).waitFor({ state: 'visible', timeout: 20_000 });      // the NPC: the GM
    await press(janitor.page, PROMPT, 'walk');
    await next(janitor.page);                                                                // the runner's second pass
    await expect.poll(() => acting(janitor.page), { timeout: 15_000 }).toBe(RUNNER);
    await player2.page.waitForTimeout(1500);
    expect(await titled(player2.page, PROMPT).count(), 'skipped once, not asked again this Combat Turn').toBe(0);

    // One Move… select on each row the player owns, none on the others, however often the tracker draws.
    await player2.page.evaluate(async () => { await ui.combat.render(true); await ui.combat.render(true); });
    await expect(player2.page.locator('#combat .sr3e-move-declare')).toHaveCount(1);

    await janitor.page.evaluate(id => game.combats.get(id).nextRound(), combatId);
    expect(await janitor.page.evaluate(n => game.actors.getName(n).system.movementMode, OTHER), 'a declaration lasts one Combat Turn').toBe('');
    // Whoever acts first is asked; bring the runner up if the dice put them second.
    if (await acting(janitor.page) !== RUNNER) await next(janitor.page);
    await titled(player2.page, PROMPT).waitFor({ state: 'visible', timeout: 20_000 });
    await press(player2.page, PROMPT, 'run');
    await expect.poll(() => mode(janitor.page)).toBe('run');
  });

  test('the budget is the whole round\'s; running is offered once and never applied', async ({ janitor, player2 }) => {
    const page = janitor.page;   // the mover: an owner whose client shows the scene
    await start(page);
    await titled(player2.page, PROMPT).waitFor({ state: 'visible', timeout: 20_000 });
    await press(player2.page, PROMPT, 'walk');
    await expect.poll(() => mode(page)).toBe('walk');
    const SWITCH = /switch to running/i;
    await step(page, 4);
    await page.waitForTimeout(800);
    expect(await titled(page, SWITCH).count(), '4 m is within the walk').toBe(0);
    await next(page);
    await titled(page, PROMPT).waitFor({ state: 'visible', timeout: 20_000 });
    await press(page, PROMPT, 'skip');
    await next(page);                                                                         // the runner's second pass
    await step(page, 4);                                                                      // 8 m in all
    await titled(page, SWITCH).waitFor({ state: 'visible', timeout: 15_000 });
    await expect(titled(page, SWITCH)).toContainText('8 m');
    await press(page, SWITCH, 'no');
    expect(await mode(page), 'offered, not applied').toBe('walk');
    await step(page, 1);
    await page.waitForTimeout(800);
    expect(await titled(page, SWITCH).count(), 'declined once, no nagging').toBe(0);

    // What the ruler works from: the rates, and the round's distance so far.
    const look = await page.evaluate(({ SCENE, n }) => {
      const t = game.scenes.getName(SCENE).tokens.find(x => x.name === n);
      const tr = game.sr3e.SR3EMoveRuler.tracked(t);
      return { tr, moved: Math.round(t.measureMovementPath(t.movementHistory).distance) };
    }, { SCENE, n: RUNNER });
    expect([look.tr.walk, look.tr.run, look.moved], 'walk, run, moved this round').toEqual([6, 18, 9]);

    await page.evaluate(id => game.combats.get(id).nextRound(), combatId);
    expect(await page.evaluate(({ SCENE, n }) => game.scenes.getName(SCENE).tokens.find(x => x.name === n).movementHistory.length, { SCENE, n: RUNNER }),
      'a new Combat Turn starts at 0 m').toBe(0);
  });

  test('running and walking on a skill, an attribute and a sprint (SR3 p.108)', async ({ player2 }) => {
    const page = player2.page;
    const tn = async (fn, sel) => {
      await fireAndForget(page, fn);
      const box = page.locator(sel).last();
      await box.waitFor({ state: 'visible', timeout: 15_000 });
      const v = await box.inputValue();
      await closeDialogs(page);
      return Number(v);
    };
    const out = {};
    for (const m of ['', 'still', 'walk', 'run']) {
      await page.evaluate(({ n, m }) => game.actors.getName(n).update({ 'system.movementMode': m }), { n: RUNNER, m });
      await page.evaluate(n => game.actors.getName(n).sheet.render({ force: true }), RUNNER);
      const sheet = `const s = game.actors.getName(${JSON.stringify(RUNNER)}).sheet; await new Promise(r => setTimeout(r, 300));`;
      out[m] = [
        await tn(`${sheet} s.element.querySelector('[data-action="rollSkill"]').click();`, '#sr-tn'),
        await tn(`${sheet} s.element.querySelector('[data-action="rollAttr"]').click();`, '#sr-tn'),
      ];
    }
    expect(out).toEqual({ '': [4, 4], still: [4, 4], walk: [5, 5], run: [8, 8] });

    const before = await page.evaluate(n => { const s = game.actors.getName(n).system; return [s.attributes.quickness.value, s.movementMode]; }, RUNNER);
    await page.evaluate(async n => { await game.sr3e.SR3EActor.sprint(game.actors.getName(n)); }, RUNNER);
    await expect.poll(() => page.evaluate(() => game.messages.contents.some(m => /Athletics \(Running\)/.test(m.content) && /Walk \d+ m, run \d+ m a turn/.test(m.content))),
      { timeout: 20_000 }).toBe(true);
    expect(await page.evaluate(n => { const s = game.actors.getName(n).system; return [s.attributes.quickness.value, s.movementMode]; }, RUNNER), 'stated, not applied').toEqual(before);
  });

  test('the Token HUD\'s running man declares it, for a token in the fight only (TODO 429)', async ({ janitor }) => {
    const page = janitor.page;
    await start(page);
    const hud = name => page.evaluate(async ({ SCENE, name }) => {
      const scene = game.scenes.getName(SCENE);
      const tok = canvas.tokens.get(scene.tokens.find(x => x.name === name).id);
      await canvas.tokens.hud.bind(tok);
      for (let i = 0; i < 20 && !canvas.tokens.hud.element?.isConnected; i++) await new Promise(r => setTimeout(r, 100));
      return canvas.tokens.hud.element.querySelectorAll('.sr3e-move-hud').length;
    }, { SCENE, name });
    expect(await hud(RUNNER)).toBe(1);
    await page.locator('#token-hud .sr3e-move-hud').evaluate(b => b.click());
    await titled(page, PROMPT).waitFor({ state: 'visible', timeout: 15_000 });
    await press(page, PROMPT, 'run');
    await expect.poll(() => mode(page)).toBe('run');
    await page.evaluate(async ({ id, n }) => { const c = game.combats.get(id); await c.combatants.find(x => x.name === n).delete(); }, { id: combatId, n: OTHER });
    expect(await hud(OTHER), 'out of the fight: no button').toBe(0);
    await page.evaluate(() => canvas.tokens.hud.close());
  });

  /** Drag a token with the mouse, by metres from where it stood, and keep what Foundry asked our ruler for by the distance it asked about. */
  async function grab(page, name) {
    const at = await page.evaluate(async ({ SCENE, n }) => {
      const t = canvas.tokens.get(game.scenes.getName(SCENE).tokens.find(x => x.name === n).id);
      await canvas.animatePan({ x: t.center.x + 500, y: t.center.y + 100, scale: 0.6, duration: 0 });
      canvas.tokens.activate();
      // What Foundry asks our ruler for while the mouse moves, by the distance it asks about.
      const P = Object.getPrototypeOf(t.ruler), seg = P._getSegmentStyle, lab = P._getWaypointLabelContext, sq = P._getGridHighlightStyle, dot = P._getWaypointStyle;
      window.__ruler = { seg: {}, lab: {}, sq: {}, dot: {} };
      P._getGridHighlightStyle = function (w, o) { const s = sq.call(this, w, o); if (s?.alpha > 0) window.__ruler.sq[Math.round(w.measurement?.distance ?? 0)] = Number(s.color); return s; };
      P._getWaypointStyle = function (w) { const s = dot.call(this, w); if (s?.radius > 0) window.__ruler.dot[Math.round(w.measurement?.distance ?? 0)] = Number(s.color); return s; };
      P._getSegmentStyle = function (w) { const s = seg.call(this, w); window.__ruler.seg[Math.round(w.measurement?.distance ?? 0)] = Number(s?.color); return s; };
      P._getWaypointLabelContext = function (w, st) { const c = lab.call(this, w, st); if (c) window.__ruler.lab[Math.round(w.measurement?.distance ?? 0)] = `${c.cost?.total ?? c.distance?.total} ${c.cost?.units ?? c.units}`; return c; };
      const MIM = foundry.canvas.interaction.MouseInteractionManager, press = MIM.LONG_PRESS_DURATION_MS;
      MIM.LONG_PRESS_DURATION_MS = 60_000;      // a button held still for half a second pings the map and ends the drag
      window.__rulerBack = () => { MIM.LONG_PRESS_DURATION_MS = press; P._getSegmentStyle = seg; P._getWaypointLabelContext = lab; P._getGridHighlightStyle = sq; P._getWaypointStyle = dot; };
      const c = canvas.clientCoordinatesFromCanvas(t.center);
      return { x: c.x, y: c.y, m: 50 * 0.6 };
    }, { SCENE, n: name });
    await page.waitForTimeout(500);
    // Slowly: the software renderer draws a couple of frames a second, and Foundry hovers, grabs and drags a frame at a time.
    await page.mouse.move(at.x - 60, at.y - 60);
    await page.waitForTimeout(800);
    const drag = async (from, to) => {
      const put = async m => { await page.mouse.move(at.x + m * at.m, at.y); await page.waitForTimeout(800); };
      await put(from - 0.1); await put(from);
      await page.mouse.down();
      for (const m of to) { await put(m - 0.1); await put(m); }
      await page.mouse.up();
    };
    const seen = rates => page.evaluate(async r => {
      const { MoveBudget } = await import('/systems/The2ndChumming3e/scripts/data/move-budget.mjs');
      const name = { [MoveBudget.colour(1, r)]: 'green', [MoveBudget.colour(r.walk + 1, r)]: 'yellow', [MoveBudget.colour(r.run + 1, r)]: 'red' };
      const named = o => Object.fromEntries(Object.entries(o).map(([d, c]) => [d, name[c] ?? c]));
      return { seg: named(window.__ruler.seg), sq: named(window.__ruler.sq), dot: named(window.__ruler.dot), lab: window.__ruler.lab };
    }, rates);
    return { drag, seen };
  }

  test('dragged by the mouse: green, yellow, red against the round, and running is taken when offered (TODO 429)', async ({ janitor }) => {
    const page = janitor.page;
    await start(page);
    const { drag, seen } = await grab(page, RUNNER);
    try {
      await drag(0, [1, 2, 4, 10, 25, 10]);
      const got = await seen({ walk: 6, run: 18 });
      expect([got.seg[4], got.seg[10], got.seg[25]], JSON.stringify(got.seg)).toEqual(['green', 'yellow', 'red']);
      console.log('ZRULER', JSON.stringify([got.sq, got.dot]));
      for (const k of ['sq', 'dot']) expect([got[k][4], got[k][10], got[k][25]], `${k} ${JSON.stringify(got[k])}`).toEqual(['green', 'yellow', 'red']);
      expect(got.lab[4]).toMatch(/^4 m \/ walk 6 · run 18/); expect(got.lab[10]).toMatch(/^10 m \/ walk 6 · run 18/);
      // Nothing was declared: past the walk, running is offered, and taken here.
      const SWITCH = /switch to running/i;
      await titled(page, SWITCH).waitFor({ state: 'visible', timeout: 15_000 });
      await press(page, SWITCH, 'yes');
      await expect.poll(() => mode(page)).toBe('run');
      expect(await page.evaluate(({ SCENE, n }) => game.scenes.getName(SCENE).tokens.find(x => x.name === n)._source.x, { SCENE, n: RUNNER }), 'the drop is never refused').toBe(600);
      // The distance is the whole round's: 5 m more makes 15, and a runner is not asked again.
      await drag(10, [12, 15]);
      await expect.poll(() => page.evaluate(({ SCENE, n }) => game.scenes.getName(SCENE).tokens.find(x => x.name === n)._source.x, { SCENE, n: RUNNER })).toBe(850);
      expect(await page.evaluate(() => window.__ruler.lab[15])).toMatch(/^15 m \/ walk 6 · run 18/);
      expect(await titled(page, SWITCH).count(), 'no second offer').toBe(0);
      // The setting off and on again, with tokens on screen: no error, and off means Foundry's plain ruler.
      const more = await page.evaluate(async ({ SCENE, n }) => {
        const t = game.scenes.getName(SCENE).tokens.find(x => x.name === n), ruler = canvas.tokens.get(t.id).ruler;
        const own = () => ruler._getSegmentStyle({ stage: 'planned', previous: {}, actionConfig: { visualize: true }, measurement: { distance: 25 }, userId: game.user.id, action: 'walk' })?.color;
        const on = Number(own());
        try { await game.settings.set('The2ndChumming3e', 'moveRuler', false); return { on, off: Number(own()) }; }
        finally { await game.settings.set('The2ndChumming3e', 'moveRuler', true); }
      }, { SCENE, n: RUNNER });
      expect(more.off, JSON.stringify(more)).not.toBe(more.on);
    } finally { await page.evaluate(() => window.__rulerBack?.()); }
  });

  test('a vehicle\'s ruler: green to its Speed, yellow to 1.5 times, and no question asked (SR3 p.132)', async ({ janitor }) => {
    const page = janitor.page, CAR = '__TEST Move Car';
    ids.push(await page.evaluate(async ({ CAR, SCENE, id }) => {
      const scene = game.scenes.getName(SCENE), a = await Actor.create({ name: CAR, type: 'vehicle', system: { attributes: { speed: { base: 20, value: 20 } } } });
      const [t] = await scene.createEmbeddedDocuments('Token', [(await a.getTokenDocument({ x: 100, y: 500 })).toObject()]);
      await game.combats.get(id).createEmbeddedDocuments('Combatant', [{ actorId: a.id, tokenId: t.id, sceneId: scene.id, initiative: 30 }]);
      return a.id;
    }, { CAR, SCENE, id: combatId }));
    await start(page);
    expect(await acting(page)).toBe(CAR);
    const { drag, seen } = await grab(page, CAR);
    try {
      await drag(0, [2, 10, 25, 35]);
      const got = await seen({ walk: 20, run: 30 });
      expect([got.seg[10], got.seg[25], got.seg[35]], JSON.stringify(got.seg)).toEqual(['green', 'yellow', 'red']);
      expect(got.lab[25]).toMatch(/^25 m \/ Speed 20 · max 30/);
      await page.waitForTimeout(1500);
      expect(await titled(page, PROMPT).count(), 'nothing to declare').toBe(0);
      expect(await titled(page, /switch to running/i).count()).toBe(0);
    } finally { await page.evaluate(() => window.__rulerBack?.()); }
  });

  const SWITCH = /switch to (running|walking)/i;
  const where = page => page.evaluate(({ SCENE, n }) => { const t = game.scenes.getName(SCENE).tokens.find(x => x.name === n); return { x: t._source.x, moved: Math.round(t.measureMovementPath(t.movementHistory).distance * 100) / 100, points: t.movementHistory.length }; }, { SCENE, n: RUNNER });
  /** On to the runner's next activation: the other fighter's prompt, if any, is skipped. */
  const around = async page => { do { await next(page); await page.waitForTimeout(700); if (await titled(page, PROMPT).count()) await press(page, PROMPT, 'skip'); } while (await acting(page) !== RUNNER); };

  test('the round\'s budget runs on through the next activation; a new Combat Turn starts at 0 (TODO 429)', async ({ janitor, player2 }) => {
    const page = janitor.page;
    await start(page);
    await titled(player2.page, PROMPT).waitFor({ state: 'visible', timeout: 20_000 }); await press(player2.page, PROMPT, 'walk');
    await expect.poll(() => mode(page)).toBe('walk');
    await step(page, 4); await expect.poll(async () => (await where(page)).moved).toBe(4);
    const before = await where(page);
    await around(page);
    expect(await where(page), 'the turn change cleared nothing').toEqual(before);
    let g = await grab(page, RUNNER);
    try { await g.drag(0, [2, 4]);   // the token stands at 4 m: these are 6 m and 8 m in all
      const got = await g.seen({ walk: 6, run: 18 }); console.log('PASS2', JSON.stringify(got));
      expect([got.seg[6], got.seg[8]]).toEqual(['green', 'yellow']); expect(got.lab[8]).toMatch(/^8 m \/ walk 6 · run 18/);
    } finally { await page.evaluate(() => window.__rulerBack?.()); }
    await titled(page, SWITCH).waitFor({ state: 'visible', timeout: 15_000 }); await press(page, SWITCH, 'no');

    await page.evaluate(id => game.combats.get(id).nextRound(), combatId);
    expect(await mode(page), 'the declaration is gone').toBe(''); expect(await where(page)).toMatchObject({ moved: 0, points: 0 });
    for (const p of [page, player2.page]) { await p.waitForTimeout(800); if (await titled(p, PROMPT).count()) await press(p, PROMPT, 'skip'); }
    // Nothing declared: 4 m offers Walking, and only once.
    await step(page, 4);
    await titled(page, /switch to walking/i).waitFor({ state: 'visible', timeout: 15_000 }); await press(page, SWITCH, 'yes');
    await expect.poll(() => mode(page)).toBe('walk');
    expect((await where(page)).moved, 'from 0').toBe(4);
    // Declared running: neither 10 m nor 25 m offers anything.
    await page.evaluate(n => game.actors.getName(n).update({ 'system.movementMode': 'run' }), RUNNER);
    for (const m of [6, 15]) { await step(page, m); await page.waitForTimeout(1000); expect(await titled(page, SWITCH).count(), `${m} m more, running`).toBe(0); }
    await expect.poll(async () => (await where(page)).moved, 'the token is still gliding when the last step returns').toBe(25);
  });

  test('skipped, then reloaded: not asked again this Combat Turn, asked afresh the next (TODO 429)', async ({ janitor, player2 }) => {
    const page = janitor.page, p2 = player2.page;
    await start(page);
    await titled(p2, PROMPT).waitFor({ state: 'visible', timeout: 20_000 }); await press(p2, PROMPT, 'skip');
    await expect.poll(() => page.evaluate(({ id, n }) => !!game.combats.get(id).combatants.find(x => x.name === n).getFlag('The2ndChumming3e', 'moveAsked'), { id: combatId, n: RUNNER })).toBe(true);
    await p2.reload({ waitUntil: 'domcontentloaded' }); await p2.waitForFunction(() => globalThis.game?.ready === true, null, { timeout: 90_000 });
    await around(page); await p2.waitForTimeout(2500);
    expect(await titled(p2, PROMPT).count(), 'the second pass').toBe(0);
    await page.evaluate(id => game.combats.get(id).nextRound(), combatId);
    if (await acting(page) !== RUNNER) { await page.waitForTimeout(700); if (await titled(page, PROMPT).count()) await press(page, PROMPT, 'skip'); await next(page); }
    await titled(p2, PROMPT).waitFor({ state: 'visible', timeout: 20_000 }); await press(p2, PROMPT, 'skip');
  });

  test('"Switch to running?" declined, then reloaded: not offered again this Combat Turn, offered afresh the next (TODO 429)', async ({ janitor, player2 }) => {
    const page = janitor.page, p2 = player2.page, SWITCH = /switch to running/i;
    await page.evaluate(n => game.scenes.getName(n).update({ 'ownership.default': 2 }), SCENE);
    const was = await p2.evaluate(() => canvas.scene?.id ?? null);
    const view = async () => { await p2.evaluate(n => game.scenes.getName(n).view(), SCENE); await p2.waitForFunction(n => canvas.ready && canvas.scene?.name === n, SCENE); };
    await view(); await start(page);
    await titled(p2, PROMPT).waitFor({ state: 'visible', timeout: 20_000 }); await press(p2, PROMPT, 'walk'); await expect.poll(() => mode(page)).toBe('walk');
    await step(p2, 8); await titled(p2, SWITCH).waitFor({ state: 'visible', timeout: 15_000 }); await press(p2, SWITCH, 'no'); await p2.waitForTimeout(800);
    await p2.reload({ waitUntil: 'domcontentloaded' }); await p2.waitForFunction(() => globalThis.game?.ready === true && canvas?.ready, null, { timeout: 90_000 }); await skipMovementPrompt(p2, false);
    await view(); await step(p2, 2); await p2.waitForTimeout(2000);
    expect(await titled(p2, SWITCH).count(), 'declined, and the reload does not forget it').toBe(0); expect(await mode(page)).toBe('walk');

    await page.evaluate(id => game.combats.get(id).nextRound(), combatId);
    if (await acting(page) !== RUNNER) { await page.waitForTimeout(700); if (await titled(page, PROMPT).count()) await press(page, PROMPT, 'skip'); await next(page); }
    await titled(p2, PROMPT).waitFor({ state: 'visible', timeout: 20_000 }); await press(p2, PROMPT, 'walk'); await expect.poll(() => mode(page)).toBe('walk');
    await step(p2, 8); await titled(p2, SWITCH).waitFor({ state: 'visible', timeout: 15_000 }); await press(p2, SWITCH, 'no');
    if (was) await p2.evaluate(i => game.scenes.get(i)?.view(), was);
  });

  test('plain before the fight and with the setting off; a scene in feet reads in metres (TODO 429)', async ({ janitor, player2 }) => {
    const page = janitor.page;
    let g = await grab(page, RUNNER);
    try { await g.drag(0, [2, 10]); const got = await g.seen({ walk: 6, run: 18 }); console.log('PLAIN', JSON.stringify(got));
      expect(got.lab[10] ?? '').not.toMatch(/walk/); expect(['green', 'yellow', 'red']).not.toContain(got.seg[10]);
    } finally { await page.evaluate(() => window.__rulerBack?.()); }
    expect(await titled(page, SWITCH).count()).toBe(0);

    // Feet: 5 ft a square; six squares are 30 ft, 9.14 m.
    await page.evaluate(async ({ SCENE, n }) => { const s = game.scenes.getName(SCENE); await s.update({ 'grid.distance': 5, 'grid.units': 'ft' }); const t = s.tokens.find(x => x.name === n); await t.update({ x: 100 }, { animate: false }); await t.clearMovementHistory?.(); }, { SCENE, n: RUNNER });
    await page.waitForFunction(({ SCENE }) => canvas.ready && canvas.scene?.name === SCENE && canvas.grid.units === 'ft', { SCENE }); await page.waitForTimeout(1500);
    await start(page); await titled(player2.page, PROMPT).waitFor({ state: 'visible', timeout: 20_000 }); await press(player2.page, PROMPT, 'run');
    await expect.poll(() => mode(page)).toBe('run');
    g = await grab(page, RUNNER);
    try { await g.drag(0, [1, 3, 6]); const got = await g.seen({ walk: 6, run: 18 }); console.log('FEET', JSON.stringify(got), JSON.stringify(await where(page)));
      expect([got.seg[15], got.seg[30]]).toEqual(['green', 'yellow']); expect(got.lab[30]).toMatch(/^9\.14 m \/ walk 6 · run 18/);
    } finally { await page.evaluate(() => window.__rulerBack?.()); }

    // Off, and that client reloaded: no question, no colours, and core clears the history at each turn again.
    await page.evaluate(async SCENE => { await game.scenes.getName(SCENE).update({ 'grid.distance': 1, 'grid.units': 'm' }); await game.settings.set('The2ndChumming3e', 'moveRuler', false); }, SCENE);
    await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => globalThis.game?.ready === true && canvas?.ready, null, { timeout: 90_000 });
    await page.evaluate(SCENE => game.scenes.getName(SCENE).view(), SCENE); await page.waitForFunction(S => canvas.ready && canvas.scene?.name === S, SCENE);
    await next(page); await next(page); await page.waitForTimeout(1500);
    for (const p of [page, player2.page]) expect(await titled(p, PROMPT).count(), 'no question').toBe(0);
    expect((await where(page)).points, 'core\'s own clear').toBe(0);
    await step(page, 7); await page.waitForTimeout(1000); expect(await titled(page, SWITCH).count(), 'no offer').toBe(0);
    expect(await page.evaluate(({ SCENE, n }) => game.sr3e.SR3EMoveRuler.tracked(game.scenes.getName(SCENE).tokens.find(x => x.name === n)), { SCENE, n: RUNNER })).toBe(null);
  });

  test('the tracker\'s Move… menu declares; a vehicle in the fight has neither menu nor HUD button', async ({ janitor, player2 }) => {
    const page = janitor.page, CAR = '__TEST Move Car';
    ids.push(await page.evaluate(async ({ CAR, SCENE, id }) => { const scene = game.scenes.getName(SCENE), a = await Actor.create({ name: CAR, type: 'vehicle', system: { attributes: { speed: { base: 20, value: 20 } } } });
      const [t] = await scene.createEmbeddedDocuments('Token', [(await a.getTokenDocument({ x: 100, y: 500 })).toObject()]); await game.combats.get(id).createEmbeddedDocuments('Combatant', [{ actorId: a.id, tokenId: t.id, sceneId: scene.id, initiative: 1 }]); return a.id; }, { CAR, SCENE, id: combatId }));
    await start(page); await titled(player2.page, PROMPT).waitFor({ state: 'visible', timeout: 20_000 }); await press(player2.page, PROMPT, 'skip');
    await player2.page.evaluate(async () => { await ui.combat.render(true); const s = document.querySelector('#combat .sr3e-move-declare'); s.value = 'walk'; s.dispatchEvent(new Event('change', { bubbles: true })); });
    await expect.poll(() => mode(page)).toBe('walk');
    await page.evaluate(() => ui.combat.render(true)); await expect(page.locator('#combat .sr3e-move-declare'), 'the two fighters, not the car').toHaveCount(2);
    expect(await page.evaluate(async ({ SCENE, CAR }) => { const t = canvas.tokens.get(game.scenes.getName(SCENE).tokens.find(x => x.name === CAR).id); await canvas.tokens.hud.bind(t); for (let i = 0; i < 20 && !canvas.tokens.hud.element?.isConnected; i++) await new Promise(r => setTimeout(r, 100));
      const n = canvas.tokens.hud.element.querySelectorAll('.sr3e-move-hud').length; await canvas.tokens.hud.close(); return n; }, { SCENE, CAR })).toBe(0);
  });
});
