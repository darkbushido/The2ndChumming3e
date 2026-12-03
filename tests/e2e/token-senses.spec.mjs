/**
 * Token senses — TODO 299 (the 12 steps) and TESTING §93 (the 👁 vision column on the Token HUD).
 *
 * Data: on a throwaway scene, each sense source sets the token's `sight.visionMode` and SR3 detection modes —
 * elf low-light, troll thermographic, ultrasound cybereyes (50 m), worn/unworn goggles, Dual/Astral and back,
 * the GM's Dual-Natured tick; the wall config's SR3 fieldset saves Glass and Ward Force; the vision column
 * lists what each character may use (greyed entries for the GM).
 * Look: the vision column beside the HUD, and the board through an ultrasound token and a perceiving mage —
 * the grey sonar and astral views are what the maintainer judges.
 */
import { test, expect } from './fixtures.mjs';
import { deleteActors } from './foundry.mjs';
import { SHOT, hideInterface } from './visual.mjs';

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
      const scene = await Scene.create({ name: SCENE, width: 2000, height: 1200, padding: 0, backgroundColor: '#555b66',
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
    await hideInterface(janitor.page, false);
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
    expect(ap.some(e => /dual/i.test(e) && !/grey/.test(e))).toBe(true);
    expect(ap.some(e => /astral/i.test(e) && !/grey/.test(e))).toBe(false);
    const ad = await column(A.adept);
    expect(ad.filter(e => /dual|astral/i.test(e)).every(e => /grey/.test(e))).toBe(true);
    const mage = await column(A.mage);
    expect(mage.filter(e => /dual|astral/i.test(e) && !/grey/.test(e))).toHaveLength(2);
    // Ultrasound: a range field at the foot of the column.
    await column(A.ultra);
    await expect(page.locator('#token-hud .sr3e-vision-palette input[type="number"]')).toHaveCount(1);
    // The look: the troll's column, opened.
    await column(A.troll);
    await page.evaluate(() => canvas.hud.token.element.querySelector('.sr3e-senses-hud')?.click());
    await expect(page.locator('#token-hud')).toHaveScreenshot('vision-column.png', SHOT);
    await page.evaluate(() => canvas.hud.token.close());
  });

  test('the look: the sonar view and the astral view', async ({ janitor }) => {
    const page = janitor.page;
    const see = async (n, shot) => {
      await page.evaluate(async n => {
        const a = game.actors.getName(n);
        canvas.tokens.placeables.find(t => t.document.actorId === a.id).control({ releaseOthers: true });
        canvas.pan({ x: 800, y: 500, scale: 0.6 });
      }, n);
      await page.waitForTimeout(1500);
      await hideInterface(page);
      await expect(page.locator('#board')).toHaveScreenshot(shot, SHOT);
      await hideInterface(page, false);
    };
    await see(A.ultra, 'sonar-view.png');
    await page.evaluate(async n => game.actors.getName(n).update({ 'system.astralMode': 'dual' }), A.mage);
    await waitMode(page, A.mage, 'sr3eAstral');
    await see(A.mage, 'astral-view.png');
    await page.evaluate(async n => game.actors.getName(n).update({ 'system.astralMode': 'physical' }), A.mage);
  });
});
