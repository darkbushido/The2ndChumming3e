/**
 * What a cast asks before it is rolled, from the player's client: the GM's cover window — LIVE-CHECKS.md §41 (SR3 pp.182-183), limited spells —
 * §44 (pp.180-181), willing subjects — §48 (pp.178, 183) — and target numbers read from the spell's Target code — §54 (pp.182, 192-197).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Caster', PAL = '__TEST Pal', FOE = '__TEST Foe', CAR = '__TEST Wagon';
const SPELLS = ['Manabolt', 'Flamethrower', 'Increase Reflexes +1', 'Invisibility', 'Decrease Attribute (B)', 'Detect Life', 'Analyze Device', 'Detox', 'Cure Disease', 'Stabilize', 'Increased Attribute (S)', 'Increased Reaction', 'Fling', 'Powerbolt', 'Treat'];
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const flat = s => s.replace(/\s+/g, ' ').trim();

test.describe('what a cast asks', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [], gmWas = null;
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    player2.page.setDefaultTimeout(20_000); gm.setDefaultTimeout(20_000);
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    gmWas = await gm.evaluate(s => game.settings.get(s, 'gmApprovesTN'), SYSTEM);
    const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 7 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 2 }, magic: { base: 6 } };
    const spells = await gm.evaluate(async want => { const out = []; for (const p of game.packs.filter(x => x.metadata.type === 'Item' && /sr3-spells/.test(x.collection))) for (const d of await p.getDocuments()) {
      const o = d.toObject(); if (want.includes(o.name) || /^Incr.*Reflexes.*1/.test(o.name)) out.push({ name: /Reflexes/.test(o.name) ? 'Increase Reflexes +1' : o.name, type: 'spell', system: o.system }); } return out; }, SPELLS);
    created.push((await createTestActor(gm, { name: MAGE, ownerUserName: 'Player2', x: 1300, y: 1700, system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic', karma: 40 },
      items: [{ name: 'Sorcery', type: 'skill', system: { rating: 14, linkedAttribute: 'willpower' } }, { name: 'Throwing Knife', type: 'thrown', system: { damage: '(STR)L', category: 'TK' } }, ...spells] })).id);
    created.push((await createTestActor(gm, { name: PAL, ownerUserName: 'Player3', x: 1700, y: 1700, system: { attributes } })).id);
    created.push((await createTestActor(gm, { name: FOE, type: 'npc', x: 1900, y: 1700, system: { attributes } })).id);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    await closeDialogs(player2.page, player3.page, janitor.page);
    await janitor.page.evaluate(({ s, w }) => game.settings.set(s, 'gmApprovesTN', w), { s: SYSTEM, w: gmWas });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });
  const approve = (gm, v) => gm.evaluate(({ s, v }) => game.settings.set(s, 'gmApprovesTN', v), { s: SYSTEM, v });

  /**
   * Cast from `page`. `on.willing/tn/gm/pool(window)` act on a window before its default button; returning 'cancel' presses Cancel, which ends
   * the cast. Returns what each window said, its order, the card, and what the target can press.
   */
  const cast = async (gm, page, spell, whom, { force = 4, on = {}, who = MAGE, sense = false } = {}) => {
    await clearChatAll(gm);
    const out = { order: [], text: {}, cancelled: false };
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(who)}).items.getName(${JSON.stringify(spell)}).rollSpell();`);
    const d = titled(page, /— Cast /);
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    out.text.cast = flat(await d.innerText());
    await d.locator('#spell-force').fill(String(force));
    if (sense) await d.locator('#spell-gmroll').uncheck();
    await d.getByRole('button', { name: /^next$/i }).click();
    if (sense) {      // the subject (the caster), then what is detected
      const give = titled(page, /Who gets the sense/i), what = titled(page, /what is detected/i);
      await give.waitFor({ state: 'visible' }); await give.locator('footer button, .form-footer button').first().click();
      await what.waitFor({ state: 'visible' });
      await what.evaluate((el, n) => { for (const c of el.querySelectorAll('input[name="detected"]')) c.checked = c.closest('label').textContent.includes(n); }, whom);
      await what.getByRole('button', { name: /^next$/i }).click();
    } else await selectTarget(page, whom);
    const drain = page.locator(`${CHAT_LOG} .sr-drain-btn`);
    const steps = [['willing', titled(page, /willing targets\?/i), /^cast$/i], ['tn', titled(page, /: target number/), /^cast$/i], ['gm', titled(gm, /^GM — /), /set target number/i], ['pool', titled(page, /Spell Pool/i), /confirm/i]];
    let quiet = 0;
    for (let i = 0; i < 120 && !(await drain.count()); i++) {
      let seen = false;
      for (const [k, w, ok] of steps) {
        if (out.order.includes(k) || !(await w.isVisible())) continue;
        seen = true; out.order.push(k); out.text[k] = flat(await w.innerText());
        const say = await on[k]?.(w);
        if (say === 'cancel') { await w.getByRole('button', { name: /cancel/i }).last().click(); out.cancelled = true; }
        else await w.getByRole('button', { name: ok }).click();
        break;
      }
      if (out.cancelled) { quiet = seen ? 0 : quiet + 1; if (quiet > 6) break; }
      if (!seen && !out.cancelled) await page.evaluate(() => document.querySelector('#chat .sr-explode-btn:not([disabled])')?.click());   // a 6 explodes at TN 7+
      await page.waitForTimeout(200);
    }
    const n = await drain.count();
    out.card = n ? flat(await page.locator(`${CHAT_LOG} .message`).filter({ has: page.locator('.sr-drain-btn') }).last().evaluate(e => e.textContent)) : '';
    out.tn = Number(out.card.match(/TN (\d+)/)?.[1]);
    out.resist = await gm.locator(`${CHAT_LOG} .sr-spell-soak-btn`).count();
    out.spent = await page.evaluate(n => game.actors.getName(n).system.derived?.spellPoolSpent ?? game.actors.getName(n).system.spellPoolSpent ?? 0, who);
    if (!out.cancelled) expect(n, `${spell} was cast`).toBeGreaterThan(0);
    return out;
  };

  test('the GM\'s window for every spell at a distance, and for none by touch (SR3 pp.182-183)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await approve(gm, 'player');
    const groups = async w => ({ n: await w.locator('.sr-gm-mod').count(), smart: await w.locator('.sr-gm-mod[data-key="smartlink"]').count(), cover: await w.locator('.sr-gm-mod[data-key="partialCover"]').count(), atk: await w.locator('.sr-gm-mod[data-key="atkRunning"]').count(), blind: await w.locator('.sr-gm-mod[data-key="blindFire"]').count() });
    let g, base, raised;
    const cover = async w => { g = await groups(w); base = Number(await w.locator('#sr-gm-tn').inputValue()); await w.locator('.sr-gm-mod[data-key="partialCover"]').check(); raised = Number(await w.locator('#sr-gm-tn').inputValue()); };
    let r = await cast(gm, page, 'Flamethrower', FOE, { on: { gm: cover } });
    expect(g).toMatchObject({ smart: 0, cover: 1, atk: 1, blind: 1 });
    expect([base, raised]).toEqual([4, 8]);
    expect(r.order.indexOf('gm'), 'before the Spell Pool').toBeLessThan(r.order.indexOf('pool'));
    expect(r.text.gm).toMatch(/Flamethrower.*regardless of range/);
    expect(r.tn).toBe(8);
    expect(r.card).toMatch(/GM \+4 cover\/visibility/);

    r = await cast(gm, page, 'Flamethrower', FOE, { on: { gm: () => 'cancel' } });
    expect([r.card, r.order.includes('pool'), r.spent]).toEqual(['', false, 0]);

    r = await cast(gm, page, 'Manabolt', FOE, { on: { gm: cover } });
    expect(r.text.gm).toMatch(/the caster must see the target/);
    expect([g.cover, base, raised, r.tn]).toEqual([1, 2, 6, 6]);

    r = await cast(gm, page, 'Treat', PAL);
    expect(r.order, 'a touch').not.toContain('gm');
    // The GM's own caster: nobody to ask, unless the setting says always.
    await gm.evaluate(async ({ n, foe }) => { const s = game.actors.getName(n), f = game.actors.getName(foe); await f.update({ 'system.attributes.magic.base': 6, 'system.magicType': 'Full Magician' }); await f.createEmbeddedDocuments('Item', s.items.filter(i => ['Manabolt', 'Sorcery'].includes(i.name)).map(i => i.toObject())); }, { n: MAGE, foe: FOE });
    created.push((await createTestActor(gm, { name: '__TEST Extra', type: 'npc', x: 1800, y: 2300 })).id);
    expect((await cast(gm, gm, 'Manabolt', '__TEST Extra', { who: FOE })).order).not.toContain('gm');
    await approve(gm, 'always');
    expect((await cast(gm, gm, 'Manabolt', '__TEST Extra', { who: FOE })).order).toContain('gm');
  });

  test('willing subjects: who is ticked, and what the card offers (SR3 pp.178, 183)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await approve(gm, 'off');
    const box = w => w.locator('input[name="willing"]').first();
    let was;
    const see = async w => { was = await box(w).isChecked(); };
    let r = await cast(gm, page, 'Increase Reflexes +1', MAGE, { on: { willing: see } });
    expect([was, r.resist]).toEqual([true, 0]);
    expect(r.text.willing).toContain('(the caster)');
    expect(r.card).toMatch(/is willing — no Spell Resistance Test \(p\.183\)\. All \d+ success|is willing, but the casting had no successes/);
    r = await cast(gm, page, 'Increase Reflexes +1', PAL, { on: { willing: see } });
    expect([was, r.resist], 'another player\'s character').toEqual([true, 0]);
    r = await cast(gm, page, 'Invisibility', FOE, { on: { willing: see, tn: w => w.locator('[name="adjust"]').fill('-10') } });
    expect([was, r.resist], 'an enemy').toEqual([false, 1]);
    r = await cast(gm, page, 'Invisibility', FOE, { on: { willing: async w => { await box(w).check(); } } });
    expect(r.resist, 'ticked by hand').toBe(0);
    r = await cast(gm, page, 'Invisibility', MAGE, { on: { willing: async w => { await box(w).uncheck(); } } });
    expect(r.resist, 'unwilling to be touched by their own').toBe(1);
  });

  test('willing or not: a Combat spell, an elemental one, a cancel, no successes and a touch (SR3 pp.178, 183)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await approve(gm, 'off');
    const box = w => w.locator('input[name="willing"]').first();
    let was, r;
    const see = async w => { was = await box(w).isChecked(); };
    r = await cast(gm, page, 'Manabolt', PAL, { on: { willing: see } });
    expect([was, r.resist], 'a Combat spell is meant to hurt').toEqual([false, 1]);
    expect(r.text.willing).toContain('A Combat spell is meant to hurt');
    expect((await cast(gm, page, 'Manabolt', PAL, { on: { willing: async w => { await box(w).check(); } } })).resist).toBe(0);
    r = await cast(gm, page, 'Flamethrower', PAL);
    expect(r.order, 'never for an elemental spell').not.toContain('willing');
    r = await cast(gm, page, 'Invisibility', PAL, { on: { willing: () => 'cancel' } });
    expect([r.card, r.order, r.spent]).toEqual(['', ['willing'], 0]);
    // No successes: said, and the Drain is still owed.
    r = await cast(gm, page, 'Treat', PAL, { on: { tn: w => w.locator('[name="adjust"]').fill('60') } });
    expect(r.card).toMatch(/0 successes vs TN \d+.*spell fails/);
    // A permanent spell asks for successes set aside first (p.178), so a sustained touch spell shows the line at once.
    r = await cast(gm, page, 'Increase Reflexes +1', PAL);
    expect(r.card).toMatch(/No Unarmed Combat Test is needed to touch a willing subject/);
  });

  test('target numbers read from the Target code (SR3 pp.182, 192-197)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await approve(gm, 'off');
    let r = await cast(gm, page, 'Treat', PAL, { on: { tn: w => w.locator('[name="adjust"]').fill('2') } });
    expect(r.text.tn).toContain('10 − Essence 6 (p.193) → TN 4');
    expect(r.tn).toBe(6); expect(r.card).toContain('GM +2');
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.attributes.essence.value': 5.5 }), PAL);
    r = await cast(gm, page, 'Treat', PAL);
    expect(r.tn, '10 − 5.5, rounded up').toBe(5);

    r = await cast(gm, page, 'Decrease Attribute (B)', FOE);
    expect(r.tn).toBe(4);
    await gm.locator(`${CHAT_LOG} .sr-spell-soak-btn`).last().evaluate(b => b.click());
    await expect(gm.locator(`${CHAT_LOG} .sr-soak-card`).last(), 'resisted with the Attribute it lowers').toContainText(/Body/, { timeout: 15_000 });

    let picked;
    r = await cast(gm, page, 'Detect Life', PAL, { force: 5, sense: true, on: { tn: async w => { picked = await w.locator('[name="row"]').inputValue(); await w.locator('[name="barrier"]').check(); } } });
    expect([picked, r.tn], 'in sight, behind an astral barrier: 4 + Force 5').toEqual(['sight', 9]);
    r = await cast(gm, page, 'Detect Life', PAL, { force: 5, sense: true, on: { tn: w => w.locator('[name="row"]').selectOption({ index: 2 }).then(() => null) } });
    expect(r.tn, 'on a different plane').toBe(10);

    let rows;
    r = await cast(gm, page, 'Analyze Device', PAL, { force: 2, sense: true, on: { tn: async w => { rows = flat(await w.locator('[name="row"]').innerText()); await w.locator('[name="row"]').selectOption({ index: 3 }); await w.locator('[name="familiar"]').check(); } } });
    expect(rows).toMatch(/— 3.*— 5.*— 8.*— 10/);
    expect(r.tn, '10, −2 for familiarity').toBe(8);
    expect(r.card).toMatch(/Force/);

  });

  test('a toxin, a disease, the minutes, an Attribute and a code nobody can read (SR3 pp.182, 193-194)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await approve(gm, 'off');
    let r = await cast(gm, page, 'Detox', PAL);
    expect(r.tn).toBe(2); expect(r.card).toMatch(/not entered/);
    r = await cast(gm, page, 'Detox', PAL, { on: { tn: w => w.locator('[name="strength"]').fill('6') } });
    expect(r.tn).toBe(6);
    r = await cast(gm, page, 'Cure Disease', PAL, { on: { tn: w => w.locator('[name="strength"]').fill('5') } });
    expect(r.tn).toBe(5);
    r = await cast(gm, page, 'Stabilize', PAL, { on: { tn: w => w.locator('[name="minutes"]').fill('3') } });
    expect(r.tn).toBe(7);
    r = await cast(gm, page, 'Increased Attribute (S)', MAGE);
    expect(r.tn, 'their Strength').toBe(7);
    r = await cast(gm, page, 'Increased Reaction', MAGE);
    expect(r.tn, 'their Reaction').toBe(6);
    await gm.evaluate(n => game.actors.getName(n).items.getName('Treat').update({ 'system.target': 'ZZ' }), MAGE);
    r = await cast(gm, page, 'Treat', PAL);
    expect(r.tn).toBe(2); expect(r.card).toMatch(/⚠|check/i);
  });

  test('Fling is a ranged attack; a spell at a vehicle asks what it is made of (SR3 pp.150, 197)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await approve(gm, 'player');
    let bands;
    let r = await cast(gm, page, 'Fling', FOE, { force: 6, on: { tn: async w => { bands = [flat(await w.locator('[name="band"]').innerText()), await w.locator('[name="band"]').inputValue()]; const i = w.locator('[name="flingItem"]'); await i.selectOption({ index: 1 }); bands.push(flat(await w.locator('[name="band"]').innerText()), flat(await i.locator('option:checked').innerText()), await w.locator('[name="flingCode"]').isDisabled()); } } });
    expect(bands[0]).toMatch(/— 4.*— 5.*— 6.*— 9/);
    expect(bands[2]).toMatch(/— 4 \(to \d+ m\)/);
    expect(bands[3]).toMatch(/Throwing Knife — 6L/);
    expect(bands[4]).toBe(true);
    expect(r.order).toEqual(['tn', 'gm', 'pool']);
    expect(r.tn).toBe(4);
    const dodge = gm.locator(`${CHAT_LOG} .sr-dodge-declare-btn`).last();
    if (!/Successes: 0/.test(r.card)) {
      await expect(dodge, 'dodged like a thrown weapon').toBeVisible();
      expect([r.resist, /"useImpact":true/.test(await dodge.evaluate(b => b.dataset.payload))]).toEqual([0, true]);
    }
    created.push((await createTestActor(gm, { name: CAR, type: 'vehicle', x: 1900, y: 2300, system: { attributes: { body: { base: 3, value: 3 }, armor: { base: 2, value: 2 } } } })).id);
    await approve(gm, 'off');
    r = await cast(gm, page, 'Powerbolt', CAR, { on: { tn: w => w.locator('[name="adjust"]').fill('-10') } });
    expect(r.text.tn).toMatch(/Object Resistance 8 \+ Body 3 \+ ½ Armor 1 .*TN 12/);
    expect(r.resist, 'not living').toBe(0);
  });

  test('a limited spell: off the cost or off the Drain, and the undo (SR3 pp.180-181)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await approve(gm, 'off');
    const spell = () => page.evaluate(n => { const a = game.actors.getName(n), s = a.items.getName('Manabolt').system; return [a.system.karma, s.force ?? null, s.limitFetish ?? '', s.limitExclusive ?? '']; }, MAGE);
    const learn = async (fetish, exclusive) => {
      await fireAndForget(page, `const a = game.actors.getName(${JSON.stringify(MAGE)}); const { SR3ESpellLearning } = await import('/systems/The2ndChumming3e/scripts/SR3ESpellLearning.js'); await SR3ESpellLearning.open(a, a.items.getName('Manabolt'));`);
      const w = titled(page, /Learn a spell — Manabolt/);
      await w.waitFor({ state: 'visible' });
      expect(await w.locator('#sp-exclusive option').allInnerTexts()).toEqual(['None', 'Taken off the Karma cost to learn', 'Taken off the Force for Drain']);
      await w.locator('#sp-force').fill('8'); await w.locator('#sp-fetish').selectOption(fetish); await w.locator('#sp-exclusive').selectOption(exclusive);
      await w.getByRole('button', { name: /^learn$/i }).click();
      await w.waitFor({ state: 'hidden' });
      await page.waitForTimeout(800);
    };
    await page.evaluate(() => { window.__w = []; const f = ui.notifications.warn.bind(ui.notifications); ui.notifications.warn = (m, o) => { window.__w.push(String(m)); return f(m, o); }; });
    const [k0, f0] = await spell();
    await learn('', 'learning');
    expect(await spell()).toEqual([k0 - 6, 8, '', 'learning']);
    const ledger = () => page.evaluate(n => JSON.stringify(game.actors.getName(n).system.ledger ?? game.actors.getName(n).flags), MAGE);
    expect(await ledger()).toMatch(/Learned Manabolt at Force 8 \(limit: exclusive −2 \(learning\)\)/);
    let r = await cast(gm, page, 'Manabolt', FOE, { force: 8 });
    const drain = () => page.locator(`${CHAT_LOG} .sr-drain-btn`).last().evaluate(b => JSON.parse(b.dataset.payload));
    const full = await drain();
    expect(r.card).not.toMatch(/drains as Force/);
    await learn('learning', 'drain');
    expect(await spell()).toEqual([k0 - 6 - 7, 8, 'learning', 'drain']);
    await page.evaluate(() => { window.__w.length = 0; });
    r = await cast(gm, page, 'Manabolt', FOE, { force: 8 });
    expect(r.card).toMatch(/Limit −2: drains as Force 6 \(cast at 8\)/);
    const cut = await drain();
    test.info().annotations.push({ type: 'drain', description: JSON.stringify([full, cut]) });
    expect([full.drainIsPhysical ?? full.isPhysical, cut.drainIsPhysical ?? cut.isPhysical]).toEqual([true, false]);
    expect(await page.evaluate(() => window.__w.join('|'))).toMatch(/the fetish must be touching the caster.*Exclusive Action/);
    // The GM's ↺ on the latest line puts the Force and both limits back as they were before it.
    await gm.evaluate(async n => { const st = game.actors.getName(n).sheet; st._activeTab = 'karma'; await st.render({ force: true }); }, MAGE);
    await gm.waitForFunction(n => game.actors.getName(n).sheet.element?.querySelectorAll('[data-action="undoKarmaSpend"]').length >= 2, MAGE);
    await gm.evaluate(n => { const b = [...game.actors.getName(n).sheet.element.querySelectorAll('[data-action="undoKarmaSpend"]')].sort((x, y) => y.dataset.when - x.dataset.when); b[0].click(); }, MAGE);
    const undo = titled(gm, /^Undo — Learned Manabolt/);
    await undo.waitFor({ state: 'visible' });
    await undo.getByRole('button', { name: /undo/i }).click();
    await expect.poll(spell).toEqual([k0 - 6, 8, '', 'learning']);
    await gm.evaluate(n => game.actors.getName(n).sheet.close(), MAGE);
    expect(f0 ?? null).toBeNull();
  });
});
