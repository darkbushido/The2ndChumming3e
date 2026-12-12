/**
 * Helpers for the visual live checks (TODOs 178, 182, 257, 274, 299, 302, 304).
 *
 * Data first: every spec asserts what it can read (icon paths, token sizes, vision modes, stats), and
 * screenshots only where the look is the point. A screenshot here must be DETERMINISTIC:
 *   · a fixed viewport (joinAs opens 1400 × 900),
 *   · animations and caret off (`SHOT`),
 *   · anything that carries a date or a random id masked or kept out of frame.
 * Baselines live beside each spec in `<spec>.mjs-snapshots/`; the maintainer approves each image once.
 */
import { SYSTEM } from './foundry.mjs';

/** Options for every `toHaveScreenshot` in these specs. */
export const SHOT = { animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0.01 };

/** Import a pure module from the served system inside the page; returns nothing, binds it to `window.__sr3eMod[name]`. */
export async function loadModule(page, rel, name) {
  await page.evaluate(async ({ rel, name, sys }) => {
    window.__sr3eMod ??= {};
    window.__sr3eMod[name] = await import(`/systems/${sys}/${rel}`);
  }, { rel, name, sys: SYSTEM });
}

/**
 * Lay icons out in a fixed overlay so they can be screenshot without the canvas behind them.
 * `items` is [{ label, img }]. Returns the overlay's selector.
 */
export async function iconBoard(page, items, id = 'sr3e-icon-board') {
  await page.evaluate(({ items, id }) => {
    document.getElementById(id)?.remove();
    const el = document.createElement('div');
    el.id = id;
    el.style.cssText = 'position:fixed;left:0;top:0;z-index:100000;background:#1b1d24;padding:12px;'
      + 'display:grid;grid-template-columns:repeat(6,150px);gap:8px;font:12px sans-serif;color:#ddd;';
    el.innerHTML = items.map(i => `<figure style="margin:0;text-align:center">
      <img src="${i.img}" style="width:96px;height:96px;object-fit:contain;background:#2a2d36;border-radius:6px"/>
      <figcaption style="height:30px;overflow:hidden">${i.label}</figcaption></figure>`).join('');
    document.body.append(el);
  }, { items, id });
  // Every <img> decoded, or the shot catches a half-loaded board.
  await page.waitForFunction(id => [...document.querySelectorAll(`#${id} img`)]
    .every(i => i.complete && i.naturalWidth > 0), id, { timeout: 20_000 });
  return `#${id}`;
}

export async function removeBoard(page, id = 'sr3e-icon-board') {
  await page.evaluate(id => document.getElementById(id)?.remove(), id);
}

/** Every document of a pack, as plain objects. */
export async function packDocs(page, packName, type = null) {
  return page.evaluate(async ({ id, type }) => {
    const pack = game.packs.get(id);
    if (!pack) return null;
    const docs = await pack.getDocuments();
    return docs.filter(d => !type || d.type === type).map(d => ({
      name: d.name, type: d.type, img: d.img, system: d.system.toObject?.() ?? d.system,
      token: d.prototypeToken ? { src: d.prototypeToken.texture.src, w: d.prototypeToken.width, h: d.prototypeToken.height } : null,
    }));
  }, { id: `${SYSTEM}.${packName}`, type });
}

/** Close every application window on this client (sheets, dialogs, configs). */
export async function closeAllWindows(page) {
  await page.evaluate(async () => {
    for (const app of [...foundry.applications.instances.values()]) {
      if (app.element?.classList?.contains('application') && app.options?.window && app.rendered
        && !app.element.closest('#ui-left, #ui-right, #ui-top, #ui-bottom')) {
        await app.close().catch(() => {});
      }
    }
  });
}

/**
 * Hide Foundry's interface so a canvas shot shows only the board: the sidebar and controls (#interface), the
 * GAME PAUSED banner (#pause) and the notification strip (#notifications — headless Chromium always gets the
 * "no hardware acceleration" warning).
 */
export async function hideInterface(page, hidden = true) {
  await page.evaluate(h => {
    for (const id of ['interface', 'pause', 'notifications']) {
      const el = document.getElementById(id);
      if (el) el.style.visibility = h ? 'hidden' : '';
    }
  }, hidden);
}

/**
 * Launch options for specs that screenshot the WebGL board: a real GPU path (ANGLE on D3D11), so Foundry's
 * vision shaders (sonar, astral) render as in a player's browser instead of SwiftShader's approximation.
 */
export const GPU = { launchOptions: { args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] } };
