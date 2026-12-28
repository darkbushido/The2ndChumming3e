/**
 * Who was already shot at this Combat Phase, walking a smartgun's fire, and the GM's 🎲 Wound effects (LIVE-CHECKS.md §40).
 * SR3 pp.111, 116; Man & Machine pp.126-129.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ATK = '__TEST Shooter', A = '__TEST Mark A', B = '__TEST Mark B', G = 'Ares Alpha';
const flat = s => s.replace(/\s+/g, ' ').trim();
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();

test.describe('phase targets and wound effects', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], combatId = null;
  test.beforeEach(async ({ janitor, player2 }) => {
    for (const p of [janitor.page, player2.page]) p.setDefaultTimeout(20_000);
    await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = []; combatId = null;
    await janitor.page.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await gm.evaluate(() => { if (window.__uniform) CONFIG.Dice.randomUniform = window.__uniform; delete window.__uniform; }).catch(() => {});
    await closeDialogs(player2.page, gm);
    if (combatId) await gm.evaluate(id => game.combats.get(id)?.delete(), combatId);
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'always'), SYSTEM);
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 6 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 5 } };
  const make = async (gm, o) => { const r = await createTestActor(gm, { system: { attributes }, y: 1700, ...o }); created.push(r.id); return r; };

  test('the second target of a phase is offered as the second, and the fire walks the measured metres (SR3 pp.111, 116)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const gun = await gm.evaluate(async n => { for (const p of game.packs.filter(x => /firearms/.test(x.collection))) { const e = (await p.getIndex()).find(i => i.name.startsWith(n)); if (e) { const o = (await p.getDocument(e._id)).toObject(); return { name: n, type: o.type, system: o.system }; } } return null; }, G);
    expect(gun?.system.mode).toMatch(/SA.*FA/);
    const s = await make(gm, { name: ATK, ownerUserName: 'Player2', x: 1400, items: [{ ...gun, system: { ...gun.system, ready: true, loadedRounds: 40, loadedAmmoType: 'regular' } }, { name: 'Assault Rifles', type: 'skill', system: { rating: 6, linkedAttribute: 'quickness' } }] });
    const a = await make(gm, { name: A, type: 'npc', x: 1600 }), b = await make(gm, { name: B, type: 'npc', x: 1800 });
    combatId = await gm.evaluate(async l => { const scene = game.scenes.active, c = await Combat.create({ scene: scene.id, active: true });
      await c.createEmbeddedDocuments('Combatant', l.map((x, i) => ({ actorId: x.id, tokenId: x.tokenId, sceneId: scene.id, initiative: 15 - i * 3 }))); await c.startCombat(); return c.id; }, [s, a, b]);
    const open = async who => {
      await fireAndForget(page, `await game.actors.getName('${ATK}').items.getName('${G}').rollWeapon();`);
      await selectTarget(page, who);
      const d = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first(); await d.waitFor(); return d;
    };
    const ordinal = d => d.locator('#sr-target-num').inputValue();
    let d = await open(A);
    expect(await ordinal(d)).toBe('1'); expect(await d.innerText()).not.toMatch(/Already shot at/);
    await d.locator('input[name="sr-fire-mode"][value="SA"]').check(); await d.locator('footer button').first().click();
    const o = titled(page, /Weapon Roll Options/i); await o.waitFor(); await o.getByRole('button', { name: /confirm|roll/i }).first().click();
    const say = titled(gm, /Declare Response/i); await say.waitFor(); await say.locator('input[name="dodge-choice"][value="none"]').check(); await say.getByRole('button', { name: /^confirm$/i }).click();
    await expect.poll(() => page.evaluate(n => game.actors.getName(n).system.targetsThisPhase?.targets?.length ?? JSON.stringify(game.actors.getName(n).system.targetsThisPhase), ATK)).toBeTruthy();
    await page.waitForTimeout(1500);

    d = await open(B);
    expect(await ordinal(d)).toBe('2'); expect(flat(await d.innerText())).toMatch(/Already shot at this phase: 1 target /);
    await d.locator('input[name="sr-fire-mode"][value="FA"]').check();
    await expect(d.locator('#fa-metres'), 'A to B').toHaveValue('2');
    await expect(d.locator('#fa-smartgun')).toBeChecked();
    const preview = async () => Number((await d.locator('.sr-recoil-preview[data-mode="FA"]').innerText()).replace(/[^\d]/g, ''));
    const walked = await preview();
    await d.locator('#fa-metres').fill('0'); expect(await preview(), 'a smartgun wastes nothing').toBe(walked);
    await d.locator('#fa-metres').fill('2'); await d.locator('#fa-smartgun').uncheck(); expect(await preview(), 'two rounds wasted').toBe(walked + 2);
    await closeDialogs(page); await page.waitForTimeout(500);
    d = await open(A); expect(await ordinal(d), 'the same target again').toBe('1');
    await closeDialogs(page);
    await gm.evaluate(async id => { const c = game.combats.get(id); await c.nextTurn(); await c.nextTurn(); await c.nextTurn(); }, combatId); await page.waitForTimeout(1500);
    d = await open(B); expect(await ordinal(d), 'a new phase').toBe('1'); expect(await d.innerText()).not.toMatch(/Already shot at/);
  });

  test('🎲 Wound effects: the margin, the slot and its implant, electricity, and nothing for a body without chrome (M&M pp.126-129)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const ware = (name, essence) => ({ name, type: 'cyberware', system: { essenceCost: essence, essence, cyberwareCategory: 'Bodyware', grade: 'standard' } });
    const c = await make(gm, { name: ATK, ownerUserName: 'Player2', x: 1400, items: [ware('__Reflexes', 1), ware('__Plating', 0.5)] });
    await make(gm, { name: A, type: 'npc', x: 1600 });
    const costs = await gm.evaluate(id => game.actors.get(id).items.filter(i => i.type === 'cyberware').map(i => [i.name, game.sr3e.SR3EActor.baseEssenceCost(i)]).sort(), c.id);
    expect(costs).toEqual([['__Plating', 0.5], ['__Reflexes', 1]]);
    const shows = async p => { await p.evaluate(id => game.actors.get(id).sheet.render({ force: true }), c.id); await p.waitForTimeout(900); const n = await p.evaluate(id => game.actors.get(id).sheet.element.querySelectorAll('[data-action="woundEffects"]').length, c.id); await p.evaluate(id => game.actors.get(id).sheet.close(), c.id); return n; };
    expect([await shows(gm), await shows(page)], 'the GM\'s button').toEqual([1, 0]);
    const force = faces => gm.evaluate(f => { window.__q = [...f]; window.__uniform ??= CONFIG.Dice.randomUniform; CONFIG.Dice.randomUniform = () => window.__q.length ? 1 - (window.__q.shift() - 0.5) / 6 : window.__uniform(); }, faces);
    const roll = async (name, { boxes = 6, high = 3, electrical = false, faces }) => {
      await clearChatAll(gm);
      await fireAndForget(gm, `const { SR3EStress } = await import('/systems/The2ndChumming3e/scripts/SR3EStress.js'); await SR3EStress.openWoundEffects(game.actors.getName('${name}'));`);
      const d = titled(gm, /Wound effects/); await d.waitFor(); await d.locator('#sr-we-boxes').fill(String(boxes)); await d.locator('#sr-we-high').fill(String(high)); if (electrical) await d.locator('#sr-we-electrical').check();
      await force(faces); await d.getByRole('button', { name: /^Roll$/ }).click();
      const m = gm.locator(`${CHAT_LOG} .message`, { hasText: 'Wound effects' }).last(); await m.waitFor(); return flat(await m.innerText());
    };
    const slotFirst = await gm.evaluate(async id => { const { SR3EStress } = await import('/systems/The2ndChumming3e/scripts/SR3EStress.js'); return SR3EStress.assignments(game.actors.get(id)).cyberware.slots.map(s => [s.filled, ...s.entries.map(e => e.name)]); }, c.id);
    const full = slotFirst.findIndex(s => s[0] === 1) + 1, half = slotFirst.findIndex(s => s[0] === 0.5) + 1;
    expect([full > 0, half > 0]).toEqual([true, true]);
    // Electrical: straight to the cybersystem — slot die, then the spread die, three times.
    const said = await roll(ATK, { electrical: true, faces: [full, 1, half, 6, 6, 6] });
    expect(said).toMatch(/3 wound effects \(6 boxes − highest die 3\)/);
    expect(said.match(/Cybersystem damage \(electrical\)/g)).toHaveLength(3);
    expect(said).toMatch(new RegExp(`slot ${full}: `)); expect(said).toMatch(/50% chance of a hit/); expect(said).toMatch(/slot 6: empty.*ignore this wound effect/);
    expect(said.match(/damages another implant too/g), 'only on a 1-2').toHaveLength(1);
    const btns = gm.locator(`${CHAT_LOG} .sr-stress-apply-btn`);
    const names = await btns.allInnerTexts(); expect(names.length).toBeGreaterThanOrEqual(2);
    await btns.first().evaluate(e => e.click());
    const s = titled(gm, /Apply Stress/); await s.waitFor();
    expect(await s.locator('#sr-stress-target option:checked').innerText()).toContain(names[0].replace(/.*— /, '').trim());
    await closeDialogs(gm);
    // The table: every face, on a body without implants — nothing but injuries and ignored lines.
    const bare = await roll(A, { boxes: 7, high: 1, faces: [1, 2, 3, 4, 5, 6] });
    expect(bare).toMatch(/6 wound effects/); expect(bare).not.toMatch(/slot \d/);
    expect(bare.match(/the character has none, so this effect is ignored/g).length + bare.match(/Organic physical injury/g).length).toBe(6);
    expect(await roll(ATK, { boxes: 3, high: 5, faces: [] })).toMatch(/no wound effects/);
    expect(await gm.evaluate(id => game.actors.get(id).items.map(i => i.system.stress ?? 0).reduce((a, b) => a + (Number(b) || 0), 0), c.id), 'nothing applied').toBe(0);
  });
});
