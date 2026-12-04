/**
 * Token senses — TODO 299 (the 12 steps) and TESTING §93 (the 👁 vision column on the Token HUD).
 *
 * Data: on a throwaway scene, each sense source sets the token's `sight.visionMode` and SR3 detection modes —
 * elf low-light, troll thermographic, ultrasound cybereyes (50 m), worn/unworn goggles, Dual/Astral and back,
 * the GM's Dual-Natured tick; the wall config's SR3 fieldset saves Glass and Ward Force; the vision column
 * lists what each character may use (greyed entries for the GM).
 * Not screenshot: the grey sonar and astral views. Headless Chromium renders Foundry's vision shaders black
 * (with and without the ANGLE/D3D11 GPU flags, tried 2026-12-03), so those two looks stay manual steps.
 */
import { test, expect } from './fixtures.mjs';
import { deleteActors } from './foundry.mjs';

const SYS = 'The2ndChumming3e';
const SCENE = '__TEST Senses';
const A = {
  elf:    '__TEST Senses Elf',
  troll:  '__TEST Senses Troll',
  ultra:  '__TEST Senses Ultrasound',
  goggle: '__TEST Senses Goggles',
  mage:   '__TEST Senses Mage',
  adeptP: '__TEST Senses Adept AP',
  adept:  '__TEST Senses Adept',
  drone:  '__TEST Senses Drone',
};

/** The token document state that senses write. */
const tokenOf = (page, name) => page.evaluate(({ n, SCENE }) => {
  const scene = game.scenes.getName(SCENE);
  const a = game.actors.getName(n);
  const t = scene.tokens.find(x => x.actorId === a.id);
  const dm = t.detectionModes ?? {};
  const det = Object.fromEntries(Object.entries(dm).map(([k, v]) => [k, { enabled: v.enabled, range: v.range }]));
  return { visionMode: t.sight.visionMode, range: t.sight.range, det,
    statuses: [...(a.statuses ?? [])], astralMode: a.system.astralMode ?? '' };
}, { n: name, SCENE });

/** Wait until the senses hook has written `mode` to the token. */
const waitMode = (page, name, mode) => page.waitForFunction(({ n, SCENE, mode }) => {
  const a = game.actors.getName(n);
  return game.scenes.getName(SCENE).tokens.find(x => x.actorId === a.id)?.sight.visionMode === mode;
}, { n: name, SCENE, mode }, { timeout: 15_000 });

test.describe('token senses (TODO 299, TESTING §93)', () => {
  let ids = [];
  let prevScene = null;

  test.beforeAll(async ({ janitor }) => {
    const page = janitor.page;
    prevScene = await page.evaluate(() => canvas.scene?.id ?? null);
    ids = await page.evaluate(async ({ A, SCENE, owner }) => {
      for (const n of Object.values(A)) await game.actors.getName(n)?.delete();
      await game.scenes.getName(SCENE)?.delete();
      const p2 = game.users.getName(owner);
      const mk = (name, system, items = [], type = 'character', own = false) => ({ name, type, system, items,
        ownership: own ? { default: 0, [p2.id]: 3 } : { default: 0 } });
      const made = await Actor.createDocuments([
        mk(A.elf, { metatype: 'elf' }),
        mk(A.troll, { metatype: 'troll' }, [], 'character', true),
        mk(A.ultra, { metatype: 'human' }, [{ name: 'Cybereyes', type: 'cyberware', system: {} },
          { name: 'Ultrasound Vision', type: 'cyberware', system: {} }]),
        mk(A.goggle, { metatype: 'human' }, [{ name: 'Goggles (Thermographic Vision)', type: 'gear', system: {} }]),
        mk(A.mage, { metatype: 'human', attributes: { magic: { base: 6 } } }),
        mk(A.adeptP, { metatype: 'human', attributes: { magic: { base: 6 } }, magicType: 'Adept' },
          [{ name: 'Astral Perception', type: 'adeptpower', system: {} }]),
        mk(A.adept, { metatype: 'human', attributes: { magic: { base: 6 } }, magicType: 'Adept' }),
        mk(A.drone, {}, [], 'vehicle'),
      ]);
      const scene = await Scene.create({ name: SCENE, ownership: { default: 2 }, width: 2000, height: 1200, padding: 0, backgroundColor: '#555b66',
        grid: { type: 1, size: 50, distance: 1, units: 'm' }, tokenVision: true, fog: { exploration: false },
        environment: { darknessLevel: 1, globalLight: { enabled: false } } });
      // A room: four walls, one plain, one flagged Glass, one with sound set (ultrasound stops), one warded.
      await scene.createEmbeddedDocuments('Wall', [
        { c: [900, 100, 900, 1100] },
        { c: [1100, 100, 1100, 1100], flags: { [game.system.id]: { glass: true } } },
        { c: [100, 900, 1900, 900], sound: 20 },
        { c: [1300, 100, 1300, 1100], flags: { [game.system.id]: { ward: 4 } } },
      ]);
      await scene.createEmbeddedDocuments('AmbientLight', [{ x: 400, y: 300, config: { dim: 6, bright: 0 } }]);
      let x = 100;
      const toks = [];
      for (const a of made) {
        const td = await a.getTokenDocument({ x, y: 300, actorLink: a.type !== 'vehicle' });
        toks.push(td.toObject()); x += 100;
      }
      await scene.createEmbeddedDocuments('Token', toks);
      await scene.view();
      return made.map(a => a.id);
    }, { A, SCENE, owner: 'Player2' });
    // Senses are applied on the next actor change — nudge each once.
    await page.evaluate(async A => { for (const n of Object.values(A)) await game.sr3e.SR3ESenses?.apply?.(game.actors.getName(n)); }, A);
  });

  test.afterAll(async ({ janitor }) => {
    await janitor.page.evaluate(async ({ SCENE, prev }) => {
      canvas.hud?.token?.close?.();
      if (prev) await game.scenes.get(prev)?.view();
      await game.scenes.getName(SCENE)?.delete();
    }, { SCENE, prev: prevScene });
    await deleteActors(janitor.page, ids);
  });

  test('metatype, cyberware and worn gear set the vision and detection modes', async ({ janitor }) => {
    const page = janitor.page;
    await waitMode(page, A.elf, 'sr3eLowLight');
    await waitMode(page, A.troll, 'sr3eThermographic');
    expect((await tokenOf(page, A.troll)).det.sr3eThermographic?.enabled).toBe(true);
    const u = await tokenOf(page, A.ultra);
    expect(u.det.sr3eUltrasound).toEqual({ enabled: true, range: 50 });
    // Carried goggles give nothing; worn they do; off again they go back.
    expect((await tokenOf(page, A.goggle)).visionMode).toBe('basic');
    const setWorn = w => page.evaluate(async ({ n, w, SYS }) => {
      const g = game.actors.getName(n).items.find(i => i.type === 'gear');
      await g.setFlag(SYS, 'worn', w);
    }, { n: A.goggle, w, SYS });
    await setWorn(true);
    await waitMode(page, A.goggle, 'sr3eThermographic');
    await setWorn(false);
    await waitMode(page, A.goggle, 'basic');
  });

  test('Dual and Astral switch to astral sight and back; the Dual-Natured tick', async ({ janitor }) => {
    const page = janitor.page;
    const setMode = m => page.evaluate(async ({ n, m }) => game.actors.getName(n).update({ 'system.astralMode': m }), { n: A.mage, m });
    await setMode('dual');
    await waitMode(page, A.mage, 'sr3eAstral');
    expect((await tokenOf(page, A.mage)).det.sr3eAstralSight?.enabled).toBe(true);
    await setMode('astral');
    await waitMode(page, A.mage, 'sr3eAstral');
    await setMode('physical');
    await waitMode(page, A.mage, 'basic');
    expect((await tokenOf(page, A.mage)).det.sr3eAstralSight?.enabled ?? false).toBe(false);
    // Dual-Natured tick on a critter-ish character: the flag, the status, astral sight; then off, cleanly.
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.evaluate(async ({ n, SYS }) => game.actors.getName(n).setFlag(SYS, 'dualNatured', true), { n: A.troll, SYS });
    await waitMode(page, A.troll, 'sr3eAstral');
    await page.evaluate(async ({ n, SYS }) => game.actors.getName(n).setFlag(SYS, 'dualNatured', false), { n: A.troll, SYS });
    await waitMode(page, A.troll, 'sr3eThermographic');
    expect(errors).toEqual([]);
  });

  test('wall config: the SR3 senses fieldset saves Glass and Ward Force', async ({ janitor }) => {
    const page = janitor.page;
    const r = await page.evaluate(async SCENE => {
      const wall = game.scenes.getName(SCENE).walls.contents[0];
      const app = wall.sheet;
      await app.render(true);
      await new Promise(res => setTimeout(res, 400));
      const fs = [...app.element.querySelectorAll('fieldset')].find(f => /SR3/i.test(f.querySelector('legend')?.textContent ?? ''));
      const inputs = fs ? [...fs.querySelectorAll('input')].map(i => i.name) : [];
      await app.close();
      return { has: !!fs, inputs };
    }, SCENE);
    expect(r.has).toBe(true);
    expect(r.inputs.some(n => /glass/i.test(n))).toBe(true);
    expect(r.inputs.some(n => /ward/i.test(n))).toBe(true);
  });

  test('the vision column: entries per character, greyed for the GM', async ({ janitor }) => {
    const page = janitor.page;
    const column = n => page.evaluate(async ({ n, SCENE }) => {
      const a = game.actors.getName(n);
      const tok = canvas.tokens.placeables.find(t => t.document.actorId === a.id);
      tok.control({ releaseOthers: true });
      await canvas.hud.token.bind(tok);
      await new Promise(r => setTimeout(r, 300));
      const pal = canvas.hud.token.element.querySelector('.sr3e-vision-palette');
      return [...(pal?.querySelectorAll('.palette-list-entry') ?? [])]
        .map(e => `${e.dataset.key ?? e.textContent.trim()}${e.classList.contains('sr3e-ineligible') ? '(grey)' : ''}${e.classList.contains('active') ? '*' : ''}`);
    }, { n, SCENE });
    const troll = await column(A.troll);
    expect(troll.join(' ')).toMatch(/best/i);
    expect(troll.join(' ')).toMatch(/thermo/i);
    expect(troll.filter(e => /dual|astral/i.test(e)).every(e => /\(grey\)/.test(e))).toBe(true);
    const ap = await column(A.adeptP);
    expect(ap.some(e => /^dual/i.test(e) && !/grey/.test(e))).toBe(true);
    expect(ap.some(e => /^astral/i.test(e) && !/grey/.test(e))).toBe(false);
    const ad = await column(A.adept);
    expect(ad.filter(e => /dual|astral/i.test(e)).every(e => /grey/.test(e))).toBe(true);
    const mage = await column(A.mage);
    expect(mage.filter(e => /dual|astral/i.test(e) && !/grey/.test(e))).toHaveLength(2);
    // Ultrasound: a range field at the foot of the column.
    await column(A.ultra);
    await expect(page.locator('#token-hud .sr3e-vision-palette input[type="number"]')).toHaveCount(1);
    // The look of the column is NOT screenshot: the palette is laid out by the HUD's CSS only while a human has it
    // open, and an isolated shot caught the HUD's own icons instead. The entries above are the data.
    await page.evaluate(() => canvas.hud.token.close());
  });

  // ── TESTING §93's open boxes (TODO 335) ─────────────────────────────────────────────────────────────────────────
  /** Open the 👁 column for `n`'s token on `page`; returns the entries' labels with (grey)/* marks. */
  const openColumn = (page, n) => page.evaluate(async ({ n }) => {
    const a = game.actors.getName(n);
    const tok = canvas.tokens.placeables.find(t => t.document.actorId === a.id);
    tok.control({ releaseOthers: true });
    await canvas.hud.token.bind(tok);
    await new Promise(r => setTimeout(r, 400));
    const pal = canvas.hud.token.element.querySelector('.sr3e-vision-palette');
    return [...(pal?.querySelectorAll('.palette-list-entry') ?? [])]
      .map(e => `${e.textContent.trim()}${e.classList.contains('sr3e-ineligible') ? '(grey)' : ''}${e.classList.contains('active') ? '*' : ''}`);
  }, { n });
  /** Click the column entry whose label matches `re` (the live node — the HUD re-renders after each click). */
  const clickEntry = (page, re) => page.evaluate(async src => {
    const r = new RegExp(src, 'i');
    const e = [...canvas.hud.token.element.querySelectorAll('.sr3e-vision-palette .palette-list-entry')].find(x => r.test(x.textContent));
    e.click();
    await new Promise(res => setTimeout(res, 800));
  }, re.source);
  const astralOf = (page, n) => page.evaluate(n => game.actors.getName(n).system.astralMode ?? '', n);

  test('Player2 on the mundane troll: Best, Thermographic, Normal — no Dual Natured, no Astral', async ({ player2, janitor }) => {
    const page = player2.page;
    await page.evaluate(async SCENE => game.scenes.getName(SCENE).view(), SCENE);
    await page.waitForFunction(S => canvas.scene?.name === S && canvas.ready, SCENE, { timeout: 15_000 });
    const col = await openColumn(page, A.troll);
    expect(col.join(' ')).toMatch(/best/i);
    expect(col.join(' ')).toMatch(/thermo/i);
    expect(col.join(' ')).toMatch(/normal/i);
    expect(col.filter(e => /dual|astral/i.test(e))).toEqual([]);
    await page.evaluate(() => canvas.hud.token.close());
    await janitor.page.evaluate(async SCENE => game.scenes.getName(SCENE).view(), SCENE);
  });

  test('full magician: Dual Natured perceives and goes back; Thermographic ends perceiving, not projecting', async ({ janitor }) => {
    const page = janitor.page;
    await openColumn(page, A.mage);
    await clickEntry(page, /dual/);
    expect(await astralOf(page, A.mage)).toBe('dual');
    // The sheet's Dual Natured button lights (the same astralMode drives it).
    await clickEntry(page, /dual/);
    expect(await astralOf(page, A.mage)).toBe('physical');
    // Thermographic while perceiving ends perceiving. (The mage has normal eyes: Best stands in for "a sight mode".)
    await clickEntry(page, /dual/);
    await clickEntry(page, /best/);
    expect(await astralOf(page, A.mage)).toBe('physical');
    // …while projecting it does not.
    await clickEntry(page, /projecting/);
    expect(await astralOf(page, A.mage)).toBe('astral');
    await clickEntry(page, /best/);
    expect(await astralOf(page, A.mage)).toBe('astral');
    await page.evaluate(async n => game.actors.getName(n).update({ 'system.astralMode': 'physical' }), A.mage);
    // The troll, as a sense-picker: Thermographic while perceiving ends it.
    await page.evaluate(async n => game.actors.getName(n).update({ 'system.astralMode': 'dual' }), A.troll);
    await openColumn(page, A.troll);
    await clickEntry(page, /thermo/);
    expect(await astralOf(page, A.troll)).toBe('physical');
    await page.evaluate(() => canvas.hud.token.close());
  });

  test('GM on the mundane troll: Dual Natured is greyed with a tooltip; clicking warns and still sets it', async ({ janitor }) => {
    const page = janitor.page;
    await openColumn(page, A.troll);
    const tip = await page.evaluate(() => [...canvas.hud.token.element.querySelectorAll('.sr3e-vision-palette .sr3e-ineligible')]
      .map(e => e.dataset.tooltip ?? ''));
    expect(tip.length).toBe(2);
    expect(tip.every(t => t.length > 0)).toBe(true);
    const warned = page.waitForFunction(() => [...document.querySelectorAll('#notifications .notification')].some(n => /troll/i.test(n.textContent)), null, { timeout: 10_000 });
    await clickEntry(page, /dual/);
    await warned;
    expect(await astralOf(page, A.troll)).toBe('dual');
    await page.evaluate(async n => game.actors.getName(n).update({ 'system.astralMode': 'physical' }), A.troll);
    await page.evaluate(() => canvas.hud.token.close());
  });

  test('the core status palette no longer lists Dual-Natured', async ({ janitor }) => {
    const e = await janitor.page.evaluate(() => CONFIG.statusEffects.find(x => x.id === 'sr3e-dual'));
    expect(e).toBeTruthy();
    expect(e.hud).toBe(false);
  });

  // ⚠ Fails: the flag saves, but `detectionUpdate` keeps the token's prior range over the new one — TODO 347
  // (provisional), held for the fixes round.
  test.fail('ultrasound: changing the range field updates the detection range', async ({ janitor }) => {
    const page = janitor.page;
    await openColumn(page, A.ultra);
    await page.evaluate(async () => {
      const i = canvas.hud.token.element.querySelector('.sr3e-vision-palette .sr3e-us-range input');
      i.value = '30';
      i.dispatchEvent(new Event('change'));
    });
    await page.waitForFunction(({ n, SCENE }) => {
      const a = game.actors.getName(n);
      return game.scenes.getName(SCENE).tokens.find(x => x.actorId === a.id)?.detectionModes?.sr3eUltrasound?.range === 30;
    }, { n: A.ultra, SCENE }, { timeout: 10_000 });
    expect((await tokenOf(page, A.ultra)).det.sr3eUltrasound).toEqual({ enabled: true, range: 30 });
    await page.evaluate(() => canvas.hud.token.close());
  });
});

