/**
 * Knockdown "driven back" — the ↩ Move card button and the Token HUD's Step 1 m (TODO 313, SR3 p.124).
 * Walks LIVE-CHECKS.md → *Knockdown push-back*: who may press it, the dialog's choices, and that a move writes
 * x/y while the token's rotation never changes. Unit coverage: tests/token-nudge.test.mjs.
 *
 * The result card is posted with `SR3EActor._postKnockdownResult` directly — the Knockdown Test's dice are
 * covered by melee specs; this is about what the card offers once the outcome is "driven back".
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors } from './foundry.mjs';

const TARGET   = '__TEST Pushback Target';
const ATTACKER = '__TEST Pushback Attacker';

const tokenState = (page, id) => page.evaluate(t => {
  const d = game.scenes.active.tokens.get(t); return d ? { x: d.x, y: d.y, rotation: d.rotation } : null;
}, id);

/** Post a knockdown result card naming TARGET; returns its message id. */
const postResult = (gm, out) => gm.evaluate(async ({ t, a, out }) => {
  const target = game.actors.getName(t), attacker = game.actors.getName(a);
  await game.sr3e.SR3EActor._postKnockdownResult(target, out, { attackerRef: attacker.id });
  return game.messages.contents.at(-1).id;
}, { t: TARGET, a: ATTACKER, out });

/** Click by DOM — a chat log or HUD that re-renders defeats Playwright's actionability wait. */
const domClick = (page, sel) => page.evaluate(q => { const b = [...document.querySelectorAll(q)].at(-1); if (!b) throw new Error(`no ${q}`); b.click(); }, sel);

const nudgeDialog = page => page.locator('.application.dialog').filter({ has: page.locator('#nudge-dir') }).first();

test.describe('Knockdown push-back (TODO 313)', () => {
  let created = [];
  let target, attacker;

  test.beforeEach(async ({ janitor }) => {
    await sweepTestActors(janitor.page);
    attacker = await createTestActor(janitor.page, { name: ATTACKER, x: 800, y: 1000 });
    target = await createTestActor(janitor.page, { name: TARGET, ownerUserName: 'Player2', x: 1200, y: 1000 });
    created = [attacker.id, target.id];
    // A facing that is not the default, so a turn would show.
    await janitor.page.evaluate(id => game.scenes.active.tokens.get(id).update({ rotation: 45 }), target.tokenId);
  });

  test.afterEach(async ({ janitor }) => {
    await janitor.page.evaluate(async n => {
      const ids = game.messages.contents.filter(m => m.content.includes(n)).map(m => m.id);
      if (ids.length) await ChatMessage.deleteDocuments(ids);
    }, TARGET).catch(() => {});
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
  });

  test('only "driven back" offers ↩ Move; the owner moves it away, unturned', async ({ player2, player3, janitor }) => {
    const gm = janitor.page, p2 = player2.page, p3 = player3.page;

    // ── Full success / no success: no button ──────────────────────────────────────────
    for (const out of [{ knockedDown: true }, {}]) {
      const id = await postResult(gm, out);
      const html = await gm.evaluate(m => game.messages.get(m).content, id);
      expect(html, `no ↩ button for ${JSON.stringify(out)}`).not.toContain('sr-pushback-btn');
    }

    // ── Driven back ───────────────────────────────────────────────────────────────────
    const mid = await postResult(gm, { staggered: true });
    const html = await gm.evaluate(m => game.messages.get(m).content, mid);
    expect(html).toContain('driven back about a metre');
    expect(html).toContain(`↩ Move ${TARGET} back 1 m`);

    const btn = page => page.locator(`#chat .message[data-message-id="${mid}"] .sr-pushback-btn`).last();
    await btn(p3).waitFor({ state: 'attached', timeout: 20_000 });
    expect(await btn(p3).isDisabled(), 'a non-owner cannot move them').toBe(true);
    expect(await btn(p3).evaluate(b => b.dataset.tooltip ?? b.title ?? ''), 'and is told why').toMatch(/owner/i);

    // Cancel → usable again.
    await domClick(p2, `#chat .message[data-message-id="${mid}"] .sr-pushback-btn`);
    let dlg = nudgeDialog(p2);
    await dlg.waitFor({ state: 'visible', timeout: 20_000 });
    const opts = await dlg.locator('#nudge-dir option').evaluateAll(o => o.map(x => x.value));
    expect(opts, 'away first, then eight compass points').toEqual(['away', 'N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);
    expect(await dlg.locator('#nudge-dir').inputValue()).toBe('away');
    expect(await dlg.locator('#nudge-dist').inputValue(), 'one scene unit').toBe('1');
    await dlg.getByRole('button', { name: /Cancel/ }).click();
    await expect.poll(() => btn(p2).isDisabled()).toBe(false);

    // Move.
    const before = await tokenState(gm, target.tokenId);
    await domClick(p2, `#chat .message[data-message-id="${mid}"] .sr-pushback-btn`);
    dlg = nudgeDialog(p2);
    await dlg.waitFor({ state: 'visible', timeout: 20_000 });
    await dlg.getByRole('button', { name: /^Move$/ }).click();
    await expect.poll(() => tokenState(gm, target.tokenId).then(s => s.x)).toBeGreaterThan(before.x);
    const after = await tokenState(gm, target.tokenId);
    const grid = await gm.evaluate(() => game.scenes.active.grid.size);
    expect(after.y, 'straight away from an attacker due west').toBe(before.y);
    expect(after.x - before.x, 'about one square').toBeLessThanOrEqual(grid);
    expect(after.rotation, 'facing is never changed').toBe(before.rotation);
    await expect.poll(() => btn(p2).textContent()).toBe('↩ Moved');
    expect(await btn(p2).isDisabled(), 'spent').toBe(true);
  });

  test('Token HUD Step 1 m: compass only, x/y only', async ({ player2, janitor }) => {
    const gm = janitor.page, p2 = player2.page;
    await p2.waitForFunction(t => !!canvas.tokens?.get(t), target.tokenId, { timeout: 20_000 });
    await p2.evaluate(t => { const tok = canvas.tokens.get(t); tok.control({ releaseOthers: true }); return canvas.hud.token.bind(tok); }, target.tokenId);
    await p2.waitForFunction(() => !!document.querySelector('#token-hud .sr3e-nudge-hud'), null, { timeout: 20_000 });
    await domClick(p2, '#token-hud .sr3e-nudge-hud');
    const dlg = nudgeDialog(p2);
    await dlg.waitFor({ state: 'visible', timeout: 20_000 });
    const opts = await dlg.locator('#nudge-dir option').evaluateAll(o => o.map(x => x.value));
    expect(opts, 'no attacker → no "away"').toEqual(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);
    const before = await tokenState(gm, target.tokenId);
    await dlg.getByRole('button', { name: /^Move$/ }).click();   // North, 1
    await expect.poll(() => tokenState(gm, target.tokenId).then(s => s.y)).toBeLessThan(before.y);
    const after = await tokenState(gm, target.tokenId);
    expect(after.x).toBe(before.x);
    expect(after.rotation, 'facing is never changed').toBe(before.rotation);
    await p2.evaluate(() => canvas.hud.token.close()).catch(() => {});
  });

  test('a wall stops the step: against it nothing moves, by the card and the HUD; a stranger is refused (SR3 p.124)', async ({ player2, player3, janitor }) => {
    const gm = janitor.page, p2 = player2.page, p3 = player3.page, id = target.tokenId;
    for (const p of [p2, p3]) await p.evaluate(() => { window.__w = []; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(m); return o.call(this, m, ...r); }; });
    const said = p => p.evaluate(() => window.__w.splice(0).join(' | '));
    const { x, y } = await tokenState(gm, id), walls = [];
    const wall = async c => { const w = await gm.evaluate(async c => (await game.scenes.active.createEmbeddedDocuments('Wall', [{ c }]))[0].id, c); walls.push(w); for (const p of [p2, p3]) await p.waitForFunction(w => !!game.scenes.active.walls.get(w), w); };
    const clear = () => gm.evaluate(ids => game.scenes.active.deleteEmbeddedDocuments('Wall', ids.filter(i => game.scenes.active.walls.has(i))), walls);
    try {
      await wall([x + 100, y - 200, x + 100, y + 300]); await wall([x - 200, y, x + 300, y]);   // hard against its east and north sides
      const mid = await postResult(gm, { staggered: true }), sel = `#chat .message[data-message-id="${mid}"] .sr-pushback-btn`; await p2.locator(sel).last().waitFor({ state: 'attached' });
      await domClick(p2, sel); await nudgeDialog(p2).waitFor(); await nudgeDialog(p2).getByRole('button', { name: /^Move$/ }).click();
      await expect.poll(() => said(p2)).toMatch(/is against a wall — not moved/); expect(await tokenState(gm, id)).toEqual({ x, y, rotation: 45 });
      await expect(p2.locator(sel).last(), 'not moved: the button is not spent').toBeEnabled();

      await p2.evaluate(t => { const tok = canvas.tokens.get(t); tok.control({ releaseOthers: true }); return canvas.hud.token.bind(tok); }, id); await p2.waitForFunction(() => !!document.querySelector('#token-hud .sr3e-nudge-hud'));
      const step = async (dir, d) => { await domClick(p2, '#token-hud .sr3e-nudge-hud'); await nudgeDialog(p2).waitFor(); await nudgeDialog(p2).locator('#nudge-dir').selectOption(dir); await nudgeDialog(p2).locator('#nudge-dist').fill(String(d)); await nudgeDialog(p2).getByRole('button', { name: /^Move$/ }).click(); };
      await step('N', 1); await expect.poll(() => said(p2)).toMatch(/against a wall — not moved/); expect(await tokenState(gm, id)).toEqual({ x, y, rotation: 45 });
      await wall([x - 200, y + 200, x + 300, y + 200]); await step('S', 3); await expect.poll(() => said(p2)).toMatch(/stops at a wall/); await expect.poll(() => tokenState(gm, id)).toEqual({ x, y: y + 100, rotation: 45 });
      await p2.evaluate(() => canvas.hud.token.close()).catch(() => {});

      // Someone who does not own it: the GM's client refuses to move it for them, wall or no wall.
      const refused = await p3.evaluate(async t => { const { SR3ETokenNudge } = await import('/systems/The2ndChumming3e/scripts/SR3ETokenNudge.js'); return SR3ETokenNudge.move(game.scenes.active.tokens.get(t), { x: 0, y: -1 }, 0.5).then(() => '', e => e.message); }, id);
      expect(refused).toMatch(/requester does not own that token/); expect(await tokenState(gm, id)).toEqual({ x, y: y + 100, rotation: 45 });
    } finally { await clear(); await gm.evaluate(() => ChatMessage.deleteDocuments(game.messages.filter(m => /against a wall/.test(m.content)).map(m => m.id))); }
  });
});
