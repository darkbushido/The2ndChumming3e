/**
 * Top-down vehicle and drone token art — TODO 257, steps 1–5. Needs the packs installed.
 *
 * Data: every actor of every `sr3e-*-vehicles` / `sr3e-*-drones` pack shows drawn art that the server
 * serves case-exact, its portrait and token texture are the same file, and the token is a whole number of
 * Foundry's ½ squares. The named examples have their real size (sedan 2 × 5 squares on a 1 m grid, bus
 * 2.5 × 12, rotor drone 1 × 1, crawler and micro drone ½ × ½) and the carrier's texture is ≤ 4096 px.
 * Look: the examples dropped on a throwaway 1 m scene, nose down at rotation 0 and one turned 90°.
 * Step 6 (the 0.8.0 migration of owned vehicles) needs a world stamped 0.7.0 and is NOT covered here.
 */
import { test, expect } from './fixtures.mjs';
import { SHOT, packDocs, hideInterface, GPU } from './visual.mjs';

test.use(GPU);

const DIR = 'systems/The2ndChumming3e/styles/textures/vehicles/';
const ICONS = 'systems/The2ndChumming3e/styles/icons/drone-';
const PACKS = ['sr3e-sr3-vehicles', 'sr3e-r3-vehicles', 'sr3e-sota-vehicles', 'sr3e-sota2-vehicles', 'sr3e-tss-vehicles',
  'sr3e-twl-vehicles', 'sr3e-sr3-drones', 'sr3e-r3-drones', 'sr3e-sota2-drones', 'sr3e-ssg-drones', 'sr3e-tss-drones'];
const SCENE = '__TEST Vehicle Art';

/** [name, expected w, expected h] in squares (null = only "drawn and sized"). */
const EXAMPLES = [
  ['Honda-GM 3220', 2, 5], ['Ford-Canada Bison', 2.5, 12], ['BMW Blitzen 2050', null, null],
  ['Ruhr. Leopard III', null, null], ['Generic Surv. Drone VTOL', 1, 1], ['Shiawase Kanmushi Crawler', 0.5, 0.5],
  ['LS Spectator Surv. Drone', 0.5, 0.5], ['Agusta-Clerva Plutocrat', null, null], ['Aztech Tiburon', null, null],
];

async function allVehicles(page) {
  const out = [];
  for (const p of PACKS) {
    const docs = await packDocs(page, p);
    if (docs) out.push(...docs.map(d => ({ ...d, pack: p })));
  }
  return out;
}

test.describe('vehicle and drone token art (TODO 257)', () => {
  // Since 954715d2 a named model has its own picture (`models/<slug>.webp`) and a separate top-down token
  // (`models/<slug>-top.webp`); the rest keep TODO 257's drawn archetype SVG on both. Either way the art is ours,
  // under the vehicles folder, and the token is the top-down one.
  test('every pack vehicle and drone: drawn art, served, top-down token, ½-square size', async ({ janitor }) => {
    const page = janitor.page;
    const all = await allVehicles(page);
    expect(all.length, 'vehicles and drones installed').toBeGreaterThanOrEqual(263);
    // A drone's portrait is a drawn icon since TODO 183; its token keeps the chassis art.
    const droneIcon = d => d.pack.endsWith('-drones') && d.img.startsWith(ICONS);
    const topDown = d => droneIcon(d) || d.token.src === d.img || d.token.src === d.img.replace(/\.webp$/, '-top.webp');
    const bad = all.filter(d => !(d.img.startsWith(DIR) || droneIcon(d)) || !d.token.src.startsWith(DIR) || !topDown(d)
      || (d.token.w * 2) % 1 || (d.token.h * 2) % 1 || d.token.w <= 0 || d.token.h <= 0)
      .map(d => `${d.pack}/${d.name}: img ${d.img}, token ${d.token.src} ${d.token.w}×${d.token.h}`);
    expect(bad).toEqual([]);
    // Every distinct file answers 200 — case-exact paths (step 3).
    const missing = await page.evaluate(async srcs => {
      const res = await Promise.all(srcs.map(async s => [s, (await fetch(s, { method: 'HEAD' })).status]));
      return res.filter(([, st]) => st !== 200).map(([s, st]) => `${s} → ${st}`);
    }, [...new Set(all.flatMap(d => [d.img, d.token.src]))]);
    expect(missing).toEqual([]);
  });

  test('the named examples are their real size, the carrier texture fits 4096 px', async ({ janitor }) => {
    const page = janitor.page;
    const all = await allVehicles(page);
    for (const [name, w, h] of EXAMPLES) {
      const d = all.find(x => x.name === name);
      expect(d, name).toBeTruthy();
      if (w != null) expect([d.token.w, d.token.h], name).toEqual([w, h]);
    }
    const carrier = all.find(x => x.name === 'MF Akihito-Class Supercarrier');
    expect([carrier.token.w, carrier.token.h]).toEqual([75, 330]);
    const px = await page.evaluate(src => new Promise((ok, no) => {
      const i = new Image(); i.onload = () => ok([i.naturalWidth, i.naturalHeight]); i.onerror = no; i.src = src;
    }), carrier.img);
    expect(Math.max(...px)).toBeLessThanOrEqual(4096);
  });

  test('dropped on a 1 m scene: nose down at rotation 0, art turns with the token', async ({ janitor }) => {
    const page = janitor.page;
    const all = await allVehicles(page);
    const pick = EXAMPLES.map(([n]) => all.find(x => x.name === n));
    const prev = await page.evaluate(() => canvas.scene?.id ?? null);
    try {
      await page.evaluate(async ({ SCENE, pick }) => {
        await game.scenes.getName(SCENE)?.delete();
        const scene = await Scene.create({
          name: SCENE, width: 1500, height: 900, padding: 0, backgroundColor: '#3a3f47',
          grid: { type: 1, size: 50, distance: 1, units: 'm', color: '#000000', alpha: 0.25 },
          tokenVision: false, fog: { exploration: false }, environment: { globalLight: { enabled: true } },
        });
        let x = 50;
        const tokens = pick.map((d, i) => {
          const t = { name: d.name, texture: { src: d.token.src }, width: d.token.w, height: d.token.h,
            x, y: 100, rotation: 0, displayName: 0, displayBars: 0, ring: { enabled: false } };
          x += Math.max(d.token.w, 1) * 50 + 50;
          return t;
        });
        // A second sedan, turned 90°: the art turns with it (step 2).
        tokens.push({ ...tokens[0], x: 50, y: 500, rotation: 90 });
        await scene.createEmbeddedDocuments('Token', tokens);
        await scene.view();
      }, { SCENE, pick });
      await page.waitForFunction(n => canvas.ready && canvas.scene?.name === n
        && canvas.tokens.placeables.every(t => t.mesh?.texture?.valid), SCENE, { timeout: 30_000 });
      await page.evaluate(() => canvas.pan({ x: 800, y: 500, scale: 0.55 }));
      await page.waitForTimeout(500);
      await hideInterface(page);
      await expect(page.locator('#board')).toHaveScreenshot('vehicle-tokens.png', SHOT);
    } finally {
      await hideInterface(page, false);
      await page.evaluate(async ({ SCENE, prev }) => {
        if (prev) await game.scenes.get(prev)?.view();
        await game.scenes.getName(SCENE)?.delete();
      }, { SCENE, prev });
    }
  });
});
