/**
 * The web gear designer (TODO 298), built and served locally for the e2e specs — never the published GitHub Pages site.
 *
 * `startDesigner()` runs `tools/build-designer.mjs` (so the page is THIS checkout's) and then `tools/serve-designer.mjs`
 * on its own port; `stop()` kills the server. The page needs no Foundry: a spec can drive it on its own and hand the
 * link it builds (the page keeps it in `location.hash`, `#d=…`) to a Foundry client's 📥 Import gear design.
 */
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export async function startDesigner(port = Number(process.env.DESIGNER_PORT) || 5179) {
  execFileSync(process.execPath, [join(REPO, 'tools', 'build-designer.mjs')], { cwd: REPO, stdio: 'pipe' });
  const proc = spawn(process.execPath, [join(REPO, 'tools', 'serve-designer.mjs')], { cwd: REPO, env: { ...process.env, PORT: String(port) }, stdio: 'pipe' });
  const url = `http://localhost:${port}/`;
  const deadline = Date.now() + 15_000;
  for (;;) {
    try { if ((await fetch(url)).ok) break; } catch { /* not up yet */ }
    if (Date.now() > deadline) { proc.kill(); throw new Error(`The designer server did not start on ${url}.`); }
    await new Promise(r => setTimeout(r, 200));
  }
  return { url, stop: () => proc.kill() };
}

/** The design link the page is showing — what 🔗 Copy link copies. Waits until the page has written one. */
export async function designLink(page) {
  await page.waitForFunction(() => /#d=[A-Za-z0-9_-]+/.test(location.hash));
  return page.url();
}

/** Wait for the page to settle after a click (it re-renders asynchronously, then rewrites the hash). */
export async function settled(page) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(150);
}
