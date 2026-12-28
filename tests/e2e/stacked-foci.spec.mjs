/**
 * Stacked foci, a weapon focus, and the controlling contest — LIVE-CHECKS.md §171 (TODO 425; MitS pp.44-45; SR3 pp.176, 189-191).
 * Player2 owns the mage with the stacked focus, Player3 the second mage, mcp-api is GM.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, clickNewestChatButton } from './foundry.mjs';

const MAGE = '__TEST Stack Mage', RIVAL = '__TEST Stack Rival', SPIRIT = '__TEST Stack Elemental', FOE = '__TEST Stack Foe';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const press = loc => loc.evaluate(e => e.click());
const flat = s => s.replace(/\s+/g, ' ').trim();
const forceFaces = (page, faces) => page.evaluate(f => { window.__faces = [...f, ...Array(60).fill(1)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, faces);
const used = page => page.evaluate(() => 60 + window.__given - window.__faces.length);
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 5 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const skill = (name, rating) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'willpower', category: 'Magical skills' } });
const stacked = (over = {}, bonded2 = true) => ({ name: 'Stacked Focus', type: 'gear',
  system: { focusKind: 'spirit', focusForce: 4, focusFor: 'water elemental', focusActive: true, focusStack: [{ kind: 'spelldefense', force: 3, bonded: bonded2 }], ...over },
  flags: { [SYSTEM]: { bonded: true } } });

test.describe('stacked foci and the controlling contest', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [], was = null;

  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page, player3.page]) { p.setDefaultTimeout(20_000); await p.evaluate(() => { [...foundry.applications.instances.values()].filter(a => a.constructor.name === 'UserConfig').forEach(a => a.close()); canvas.stage.renderable = false; }); }
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    was = await gm.evaluate(async s => { const v = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'off'); return v; }, SYSTEM);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [player2.page, player3.page, gm]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; canvas.stage.renderable = true; }).catch(() => {});
    await closeDialogs(player2.page, player3.page, gm);
    for (const p of [player2.page, player3.page, gm]) await p.evaluate(() => { for (const a of [...foundry.applications.instances.values()]) if (a.document) a.close({ animate: false }); }).catch(() => {});
    await gm.evaluate(async ({ s, v }) => { await game.settings.set(s, 'gmApprovesTN', v); for (const c of game.combats.filter(c => c.combatants.every(x => (x.actor?.name ?? '__TEST').startsWith('__TEST')))) await c.delete(); }, { s: SYSTEM, v: was });
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  const make = async (gm, o) => { const a = await createTestActor(gm, { ownerUserName: 'Player2', x: 1500, y: 1700, ...o }); created.push(a.id); return a; };
  const mage = (gm, items = [stacked()], system = {}) => make(gm, { name: MAGE, system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic', ...system },
    items: [skill('Sorcery', 6), skill('Conjuring', 6), ...items] });
  const item = (gm, id, name = 'Stacked Focus') => gm.evaluate(({ id, name }) => { const s = game.actors.get(id).items.getName(name).system; return { spent: s.focusSpent, active: s.focusActive, stack: s.focusStack.map(p => ({ kind: p.kind, force: p.force, spent: p.spent, bonded: p.bonded })) }; }, { id, name });
  const tab = (page, id) => page.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'magic'; await s.render({ force: true }); }, id);
  const onSheet = (page, id, sel) => page.evaluate(async ({ id, sel }) => { const s = game.actors.get(id).sheet; s._activeTab = 'magic'; await s.render({ force: true }); const e = s.element.querySelector(sel); if (!e) throw new Error(`no ${sel}`); e.click(); }, { id, sel });
  /** The Foci block: one string per row, and the header. */
  const block = (page, id) => page.evaluate(i => { const el = game.actors.get(i).sheet.element; const rows = [...el.querySelectorAll('.item-row')].filter(r => r.querySelector('[data-action="focusActive"]')).map(r => r.innerText.replace(/\s+/g, ' ').trim());
    const hdr = [...el.querySelectorAll('h3')].find(h => h.textContent.trim() === 'Foci')?.parentElement.innerText.replace(/\s+/g, ' ').trim(); return { rows, hdr }; }, id);
  const focusOffers = async (page, add = {}) => {
    const w = titled(page, /Focus dice/i); await w.waitFor();
    const offers = await w.locator('label').evaluateAll(ls => ls.map(l => [l.querySelector('span').innerText.replace(/\s+/g, ' ').trim(), Number(l.querySelector('input').max)]));
    for (const [n, d] of Object.entries(add)) await w.locator('label', { hasText: n }).locator('input').fill(String(d));
    await press(w.getByRole('button', { name: /add to the roll/i })); await w.waitFor({ state: 'detached' }); return offers;
  };

  test('the item sheet: Stacked purposes, the book figures, and they follow the Force (MitS pp.44-45)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const m = await mage(gm, [{ name: 'Stacked Focus', type: 'gear' }]);
    const sheet = () => page.locator('.application.sheet').filter({ hasText: 'Stacked purposes' }).last();
    await page.evaluate(async i => { await game.actors.get(i).items.getName('Stacked Focus').sheet.render(true); }, m.id);
    const app = () => page.locator('.application.sheet').filter({ has: page.locator('select[name="system.focusKind"]') }).last();
    await app().waitFor({ state: 'attached' });
    const sys = () => gm.evaluate(i => { const s = game.actors.get(i).items.getName('Stacked Focus').system; return [s.focusKind, s.focusForce, s.focusFor]; }, m.id);
    const set = async (sel, v) => app().locator(sel).first().evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, String(v));
    await set('select[name="system.focusKind"]', 'spirit'); await expect.poll(async () => (await sys())[0]).toBe('spirit');
    await set('input[name="system.focusForce"]', 4); await expect.poll(async () => (await sys())[1]).toBe(4);
    await set('input[name="system.focusFor"]', 'water elemental'); await expect.poll(async () => (await sys())[2]).toBe('water elemental');
    await expect(sheet()).toContainText('One purpose.');
    await press(app().locator('.sr-fstack-add')); await app().locator('.sr-fstack-kind').waitFor({ state: 'attached' });
    await set('.sr-fstack-kind', 'spelldefense'); await expect.poll(async () => (await item(gm, m.id)).stack[0]?.kind).toBe('spelldefense');
    await set('.sr-fstack-force', 3); await expect.poll(async () => (await item(gm, m.id)).stack[0]?.force).toBe(3);
    const grey = () => app().locator('.sr-mod-marking').filter({ hasText: /Stacked \(|One purpose/ }).innerText().then(flat);
    await expect.poll(grey).toContain('formula TN 7');
    const g = await grey(); console.log('GREY', g);
    expect(g).toContain('Enchanting Test TN 12'); expect(g).toContain('first bonding 35 Karma'); expect(g).toMatch(/re-bonding .*8 \+ .*9 = 17/);
    await set('.sr-fstack-force', 5); await expect.poll(grey).toContain('formula TN 9');   // 4+5; 6+3+4 = 13; 5 x 9 = 45; 8 + 15
    const g5 = await grey(); console.log('GREY5', g5); expect(g5).toContain('Enchanting Test TN 13'); expect(g5).toContain('first bonding 45 Karma'); expect(g5).toMatch(/= 23/);
    await press(app().locator('.sr-fstack-remove')); await expect.poll(async () => (await item(gm, m.id)).stack.length).toBe(0); await expect.poll(grey).toContain('One purpose.');
  });

  test('the Foci block: two rows, each bonded on its own, one Active and one focus counted', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const m = await mage(gm, [{ ...stacked({ focusActive: false }, false), flags: {} }]);
    await tab(page, m.id);
    let b = await block(page, m.id); console.log('ROWS', JSON.stringify(b)); expect(b.rows).toHaveLength(2); expect(b.rows[1]).toContain('▸ stacked purpose 2'); expect(b.rows[0]).not.toContain('stacked purpose 2');
    const tick = (action, i) => page.evaluate(({ id, action, i }) => game.actors.get(id).sheet.element.querySelectorAll(`[data-action="${action}"]`)[i].click(), { id: m.id, action, i });
    await tick('focusBond', 0);
    await expect.poll(async () => (await block(page, m.id)).rows.map(r => /not bonded|not bonded yet|completely bonded/.test(r))).toEqual([true, true]);
    b = await block(page, m.id); console.log('ONE', JSON.stringify(b));
    expect(b.rows[0]).toContain('a function of this stacked focus is not bonded yet — it works only when completely bonded');
    expect(b.rows[1]).toContain('not bonded');
    await tick('focusBond', 1);
    await expect.poll(async () => (await block(page, m.id)).rows.map(r => /not bonded/.test(r))).toEqual([false, false]);
    await tick('focusActive', 0);
    await expect.poll(async () => (await item(gm, m.id)).active).toBe(true);
    await expect.poll(async () => (await block(page, m.id)).rows).toEqual([expect.stringContaining('4/4 dice'), expect.stringContaining('3/3 dice')]);
    b = await block(page, m.id); console.log('ACTIVE', JSON.stringify(b)); expect(b.hdr).toContain('1 / 5 active');
    expect(await page.evaluate(i => [...game.actors.get(i).sheet.element.querySelectorAll('[data-action="focusActive"]')].map(x => x.checked), m.id)).toEqual([true, true]);
  });

  test('each purpose offers its own dice, is spent on its own and comes back next Combat Turn; one spell target', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const m = await mage(gm, [stacked()], { astralMode: 'dual' });
    const foe = await make(gm, { name: FOE, type: 'npc', ownerUserName: null, x: 1700, y: 1700, system: { attributes }, items: [skill('Sorcery', 8),
      { name: 'Manabolt', type: 'spell', system: { category: 'Combat', type: 'Mana', target: 'W', drain: '(DL+1)', range: 'LOS', duration: 'Instant' } }] });

    // The target list: the stacked item once, with its own name.
    await fireAndForget(gm, `await game.actors.get('${foe.id}').items.getName('Manabolt').rollSpell();`);
    const cast = titled(gm, /Cast Manabolt/i); await cast.waitFor(); await cast.locator('#spell-force').fill('4'); await press(cast.getByRole('button', { name: /^next$/i }));
    const list = titled(gm, /Select Target/i); await list.waitFor();
    const rows = (await list.locator('.sr-target-row').allInnerTexts()).map(flat); console.log('TARGETS', JSON.stringify(rows));
    expect(rows.filter(r => r.includes('Stacked Focus'))).toHaveLength(1);
    await closeDialogs(gm);

    // Spell Defense: the spell defense purpose (3), not the spirit purpose.
    await fireAndForget(page, `await game.sr3e.SR3EActor.promptSpellDefenseFor(game.actors.get('${m.id}'));`);
    const declare = titled(page, /Declare Spell Defense/i); await declare.waitFor(); await declare.locator('#sd-sor').fill('2');
    await declare.locator('.sr-target-row', { hasText: MAGE }).locator('.sd-subject').first().check();
    await press(declare.getByRole('button', { name: /^commit$/i }));
    await expect.poll(() => gm.evaluate(i => game.actors.get(i).system.spellDefensePool, m.id)).toBeGreaterThan(0);
    await fireAndForget(gm, `await game.actors.get('${foe.id}').items.getName('Manabolt').rollSpell();`);
    const c2 = titled(gm, /Cast Manabolt/i); await c2.waitFor(); await forceFaces(gm, Array(8).fill(5));   // the cast must score, or there is no defense card
     await c2.locator('#spell-force').fill('4'); await press(c2.getByRole('button', { name: /^next$/i }));
    await selectTarget(gm, MAGE);
    const sd = page.locator(`${CHAT_LOG} .sr-spell-defense-btn`), willing = titled(gm, /willing targets\?/i), pool = titled(gm, /Spell Pool/i);
    for (let i = 0; i < 80 && !(await sd.count()); i++) {
      if (await willing.isVisible()) await press(willing.getByRole('button', { name: /^cast$/i })).catch(() => {});
      else if (await pool.isVisible()) await press(pool.getByRole('button', { name: /confirm/i })).catch(() => {});
      else await gm.evaluate(() => [...document.querySelectorAll('#chat .sr-explode-btn')].filter(b => !b.disabled).pop()?.click());
      await gm.waitForTimeout(250);
    }
    await clickNewestChatButton(page, '.sr-spell-defense-btn');
    const dice = titled(page, /— Spell Defense$/i); await dice.waitFor(); await dice.locator('#sd-dice').fill('2'); await press(dice.getByRole('button', { name: /^roll$/i }));
    const def = await focusOffers(page, { 'Stacked Focus': 2 }); console.log('DEF', JSON.stringify(def));
    expect(def).toHaveLength(1); expect(def[0][0]).toMatch(/Spell Defense/i); expect(def[0][1]).toBe(3);
    await expect.poll(() => item(gm, m.id)).toMatchObject({ spent: 0, stack: [{ spent: 2 }] });
    await tab(page, m.id); let b = await block(page, m.id); expect(b.rows).toEqual([expect.stringContaining('4/4 dice'), expect.stringContaining('1/3 dice')]);

    // Banishing a water elemental: the spirit purpose (4).
    const sp = await make(gm, { name: SPIRIT, type: 'npc', ownerUserName: null, x: 1700, y: 1800, system: { attributes: { willpower: { base: 4 } } } });
    await gm.evaluate(async ({ id }) => { for (const t of canvas.scene.tokens.filter(t => t.actorId === id)) await t.actor.update({ 'flags.The2ndChumming3e': { isSpirit: true, spiritType: 'elemental', spiritTypeKey: 'water_elemental', force: 4 } }); }, sp);
    const combat = await gm.evaluate(async ids => { const c = await Combat.create({ scene: canvas.scene.id, active: true }); await c.createEmbeddedDocuments('Combatant', canvas.scene.tokens.filter(t => ids.includes(t.actorId)).map(t => ({ actorId: t.actorId, tokenId: t.id, sceneId: canvas.scene.id, initiative: 9 }))); await c.startCombat(); return c.id; }, [m.id, sp.id]);
    // Starting a fight refreshes spent dice; spend the defense purpose again so the next turn has something to give back.
    await gm.evaluate(i => { const it = game.actors.get(i).items.getName('Stacked Focus'); const s = foundry.utils.deepClone(it.system.focusStack); s[0].spent = 2; return it.update({ 'system.focusStack': s }); }, m.id);
    await page.waitForFunction(c => game.combat?.id === c, combat);
    await onSheet(page, m.id, '[data-action="banishSpirit"]');
    const d = titled(page, /— Banish __TEST/); await d.waitFor(); await d.locator('#ban-conj').fill('1'); await press(d.getByRole('button', { name: /roll banish/i }));
    const ban = await focusOffers(page, { 'Stacked Focus': 3 }); console.log('BAN', JSON.stringify(ban));
    expect(ban).toHaveLength(1); expect(ban[0][0]).toMatch(/Spirit Focus/i); expect(ban[0][1]).toBe(4);
    await expect.poll(() => item(gm, m.id)).toMatchObject({ spent: 3, stack: [{ spent: 2 }] });

    await fireAndForget(gm, `await game.combats.get('${combat}').nextRound();`);
    await expect.poll(() => item(gm, m.id)).toMatchObject({ spent: 0, stack: [{ spent: 0 }] });
  });

  test('Control a Spirit: the contest, the warning, the focus prompts and the four results (SR3 p.189)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, p3 = player3.page;
    // Player2 challenges, a shaman with a water spirit focus; Player3 controls.
    const ch = await mage(gm, [{ name: 'Water Charm', type: 'gear', system: { focusKind: 'spirit', focusForce: 2, focusFor: 'water elemental', focusActive: true }, flags: { [SYSTEM]: { bonded: true } } }], { magicTradition: 'Shamanic' });
    const ct = await make(gm, { name: RIVAL, ownerUserName: 'Player3', x: 1600, system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic' },
      items: [skill('Conjuring', 4)] });
    const sp = await make(gm, { name: SPIRIT, type: 'npc', ownerUserName: null, x: 1700, y: 1800, system: { attributes: { willpower: { base: 4 } } } });
    const reset = () => gm.evaluate(async ({ id, ct, sys }) => { await game.actors.get(id).update({ [`flags.${sys}`]: { isSpirit: true, spiritType: 'elemental', spiritTypeKey: 'water_elemental', spiritCategory: 'elemental', force: 4, services: 3, conjurerId: ct, conjurerRef: ct } }); }, { id: sp.id, ct: ct.id, sys: SYSTEM });
    await reset();
    await page.waitForFunction(i => game.actors.get(i)?.flags?.The2ndChumming3e?.isSpirit, sp.id);
    await page.evaluate(() => { window.__warns = []; const w = ui.notifications.warn.bind(ui.notifications); ui.notifications.warn = (m, o) => { window.__warns.push(String(m)); return w(m, o); }; });
    const flags = () => gm.evaluate(({ id }) => { const f = game.actors.get(id).flags.The2ndChumming3e; return [f.conjurerId, f.services]; }, sp);

    /** One contest from the challenger's Magic tab. The challenger rolls 6 + 2 focus dice, the controller 4 + Charisma 5. */
    const contest = async faces => {
      await clearChatAll(gm); await gm.evaluate(i => game.actors.get(i).items.getName('Water Charm')?.update({ 'system.focusSpent': 0 }), ch.id);
      await forceFaces(page, faces); await page.evaluate(n => { window.__given = n; }, faces.length);
      await onSheet(page, ch.id, '[data-action="controlSpirit"]');
      const d = titled(page, /Control a spirit/); await d.waitFor(); await d.locator('#ctl-spirit').selectOption(sp.id); const said = flat(await d.innerText());
      await press(d.getByRole('button', { name: /^contest$/i }));
      const offers = await focusOffers(page, { 'Water Charm': 2 });
      await page.locator(`${CHAT_LOG} .sr-roll-header`, { hasText: /Control of/ }).last().waitFor({ state: 'attached' });
      return { said, offers, dice: await used(page), text: flat(await page.locator(`${CHAT_LOG} .message`, { hasText: /Control of/ }).last().innerText()) };
    };
    const last = p => p.locator(`${CHAT_LOG} .message`, { hasText: /Control of/ }).last();
    const drains = p => last(p).locator('.sr-drain-btn'), take = p => last(p).locator('.sr-control-take-btn');
    const fill = (a, b) => [...Array(8).fill(1).map((x, i) => i < a ? 5 : 1), ...Array(9).fill(1).map((x, i) => i < b ? 5 : 1)];

    // Controller ahead.
    let r = await contest(fill(1, 3)); console.log('HELD', r.text, JSON.stringify(r.offers), r.dice);
    expect(await page.evaluate(() => window.__warns.join(' | '))).toMatch(/only a mage can try to control an elemental.*rolled anyway/);
    expect(r.offers).toEqual([[expect.stringContaining('Water Charm'), 2]]);
    expect(r.dice, 'challenger 6 + 2, controller 4 + Charisma 5').toBe(17);
    expect(r.text).toMatch(/keeps control of __TEST Stack Elemental\. __TEST Stack Mage makes a Drain Resistance Test/);
    expect(r.text).toContain('(TN 4)');
    await expect(drains(page)).toHaveCount(1); await expect(drains(page)).toContainText(`${MAGE}: Resist Drain (4M)`); await expect(take(page)).toHaveCount(0);
    expect(await flags()).toEqual([ct.id, 3]);

    // Challenger ahead: two Drain buttons and the hand-over; nothing moves until it is clicked.
    r = await contest(fill(4, 2)); console.log('TAKEN', r.text);
    expect(r.text).toContain('takes control of __TEST Stack Elemental — 2 services');
    await expect(drains(page)).toHaveCount(2); await expect(take(page)).toContainText(`Hand ${SPIRIT} to ${MAGE} (2 services)`);
    await expect(take(p3), 'the old master may click it too').toBeEnabled();
    expect(await flags(), 'nothing yet').toEqual([ct.id, 3]);
    await press(take(page)); await expect.poll(flags).toEqual([ch.id, 2]);

    // Neither side rolls a success.
    await reset(); await page.waitForFunction(({ i, c }) => game.actors.get(i).flags.The2ndChumming3e.conjurerId === c, { i: sp.id, c: ct.id });
    r = await contest(fill(0, 0)); console.log('NEITHER', r.text);
    expect(r.text).toMatch(/Neither side rolled a success: both check for Drain, and __TEST Stack Elemental becomes uncontrolled/);
    await expect(drains(page)).toHaveCount(2); await expect(take(page)).toHaveCount(0); expect(await flags()).toEqual([ct.id, 3]);

    // A tie.
    r = await contest(fill(2, 2)); console.log('TIE', r.text);
    expect(r.text).toContain('A tie: the book is silent'); await expect(drains(page)).toHaveCount(0); await expect(take(page)).toHaveCount(0); expect(await flags()).toEqual([ct.id, 3]);
  });

  test('the controller owns their own focus prompt, and only the two magicians\' owners may hand the spirit over', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, p3 = player3.page;
    const focus = name => ({ name, type: 'gear', system: { focusKind: 'spirit', focusForce: 2, focusFor: 'water elemental', focusActive: true }, flags: { [SYSTEM]: { bonded: true } } });
    const ch = await mage(gm, [focus('Water Charm')]);
    const ct = await make(gm, { name: RIVAL, x: 1600, system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic' }, items: [skill('Conjuring', 4), focus('Deep Charm')] });
    const sp = await make(gm, { name: SPIRIT, type: 'npc', ownerUserName: null, x: 1700, y: 1800, system: { attributes: { willpower: { base: 4 } } } });
    await gm.evaluate(async ({ id, ct, sys }) => { await game.actors.get(id).update({ [`flags.${sys}`]: { isSpirit: true, spiritType: 'elemental', spiritTypeKey: 'water_elemental', force: 4, services: 3, conjurerId: ct, conjurerRef: ct } }); }, { id: sp.id, ct: ct.id, sys: SYSTEM });
    await page.waitForFunction(i => game.actors.get(i)?.flags?.The2ndChumming3e?.isSpirit, sp.id);
    await forceFaces(page, [5, 5, 5, 1, 1, 1, 1, 1, 5]);
    await onSheet(page, ch.id, '[data-action="controlSpirit"]');
    const d = titled(page, /Control a spirit/); await d.waitFor(); await d.locator('#ctl-spirit').selectOption(sp.id); await press(d.getByRole('button', { name: /^contest$/i }));
    // Challenger's window, then the controller's (both Player2's).
    const titles = [];
    for (const who of [MAGE, RIVAL]) { const w = titled(page, new RegExp(`Focus dice — ${who}`)); await w.waitFor(); titles.push(flat(await w.locator('.window-title').innerText())); await press(w.getByRole('button', { name: /^none$/i })); await w.waitFor({ state: 'detached' }); }
    console.log('PROMPTS', JSON.stringify(titles)); expect(titles[0]).toContain(MAGE); expect(titles[1]).toContain(RIVAL);
    const btn = p => p.locator(`${CHAT_LOG} .sr-control-take-btn`).last();
    await btn(page).waitFor({ state: 'attached' }); await btn(p3).waitFor({ state: 'attached' }); await btn(gm).waitFor({ state: 'attached' });
    await expect(btn(p3), 'Player3 owns neither').toBeDisabled(); await expect(btn(page)).toBeEnabled(); await expect(btn(gm), 'the GM').toBeEnabled();
  });

  test('a weapon focus: its Force on the item sheet, +3 skill dice only while active and not defaulting; the ward window (SR3 pp.176, 191)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page;
    const sword = name => ({ name, type: 'melee', system: { damage: '(STR+3)M', category: 'EDG', isFocus: true, ready: true }, flags: { [SYSTEM]: { bonded: true } } });
    const m = await mage(gm, [{ name: 'Edged Weapons', type: 'skill', system: { rating: 4, linkedAttribute: 'strength' } }, sword('Focus Blade')]);
    const other = await make(gm, { name: RIVAL, ownerUserName: 'Player3', x: 1600, system: { attributes, magicType: 'Full Magician' }, items: [{ name: 'Unarmed Combat', type: 'skill', system: { rating: 2, linkedAttribute: 'strength' } }, sword('Plain Blade')] });
    await page.evaluate(async i => { await game.actors.get(i).items.getName('Focus Blade').sheet.render(true); }, m.id);
    const app = page.locator('.application.sheet').filter({ has: page.locator('input[name="system.focusForce"]') }).last();
    await app.waitFor({ state: 'attached' });
    expect(flat(await app.innerText())).toMatch(/weapon focus force/i);
    await app.locator('input[name="system.focusForce"]').evaluate(e => { e.value = '3'; e.dispatchEvent(new Event('change', { bubbles: true })); });
    await expect.poll(() => gm.evaluate(i => game.actors.get(i).items.getName('Focus Blade').system.focusForce, m.id)).toBe(3);
    await page.evaluate(() => [...foundry.applications.instances.values()].filter(a => a.document?.documentName === 'Item').forEach(a => a.close()));

    const dice = async () => {
      await clearChatAll(gm);
      await fireAndForget(page, `const a = game.actors.get('${m.id}'); await a.items.getName('Focus Blade').rollMelee();`);
      await selectTarget(page, RIVAL);
      const corner = page.locator(`${CHAT_LOG} [data-twocorner="melee"] [data-corner-role="attacker"]`).last();
      for (let i = 0; i < 80 && !(await corner.count()); i++) {
        for (const w of [titled(page, /Called Shot/i), titled(page, /Defaulting/)]) if (await w.isVisible()) await press(w.locator('[data-action="confirm"]')).catch(() => {});
        await page.waitForTimeout(250);
      }
      return flat(await corner.innerText());
    };
    const active = v => gm.evaluate(({ i, v }) => game.actors.get(i).items.getName('Focus Blade').update({ 'system.focusActive': v }), { i: m.id, v }).then(() => page.waitForFunction(({ i, v }) => game.actors.get(i).items.getName('Focus Blade').system.focusActive === v, { i: m.id, v }));
    await active(false); const off = await dice(); console.log('OFF', off);
    await active(true); const on = await dice(); console.log('ON', on);
    const info = () => page.evaluate(i => { const a = game.actors.get(i), w = a.items.getName('Focus Blade'); const x = game.sr3e.SR3EItem._buildMeleePoolInfo(a, w); return [x.skillDice, x.focusDice, x.isDefault]; }, m.id);
    expect(await info()).toEqual([7, 3, false]); expect(on).toContain('= 7 skill dice'); expect(off).toContain('= 4 skill dice');
    await gm.evaluate(i => game.actors.get(i).items.getName('Edged Weapons').delete(), m.id);
    await page.waitForFunction(i => !game.actors.get(i).items.getName('Edged Weapons'), m.id);
    const dflt = await info(); console.log('DEFAULT', JSON.stringify(dflt)); expect(dflt).toEqual([3, 0, true]);   // Strength 3 alone

    // The ward window defaults to it: blank = the active weapon focus.
    const ward = await gm.evaluate(async who => (await game.sr3e.SR3EQuery.asGM('sr3e.ward.place', { casterRef: who, sceneId: canvas.scene.id, center: { x: 1750, y: 1750 }, force: 4, wardType: 'standard', isPermanent: false, weeks: 2, areaRadius: 3 })).id, other.id);
    created.push(ward);
    await gm.evaluate(id => { game.sr3e.SR3EWard.openAttackDialog(game.actors.get(id)); }, ward);
    const w = titled(gm, /^Attack /); await w.waitFor();
    console.log('WARDBOX', await w.locator('#wa-focus-force').getAttribute('placeholder'), await w.locator('#wa-focus-force').inputValue());
    await w.locator('#wa-attacker').selectOption({ label: MAGE }); await forceFaces(gm, []); await gm.evaluate(() => { window.__given = 0; });
    await press(w.getByRole('button', { name: /declare/i }));
    await gm.waitForFunction(() => game.messages.contents.some(m => /no pools but Karma may be used/.test(m.content)));
    // No roll cards at TN 4 without an explosion, so the dice are counted: Charisma 5 + 1 (Force 3) against the ward's 4.
    expect(await gm.evaluate(() => 60 - window.__faces.length)).toBe(10);
  });

  test('Spend Karma bonds the stacked purpose for 3 x 3, and the ledger undoes it (MitS p.45)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    // Named so the Focus Bonding Table knows it: the last test here has a focus whose name matches no row.
    const m = await mage(gm, [{ ...stacked({}, false), name: 'Stacked Spirit Focus' }]);
    await gm.evaluate(i => game.actors.get(i).update({ 'system.karma': 20 }), m.id);
    await page.waitForFunction(i => game.actors.get(i).system.karma === 20, m.id);
    await onSheet(page, m.id, '[data-action="focusAdd"]'); await closeDialogs(page);   // the Magic tab is up
    await page.evaluate(async i => { const a = game.actors.get(i); window.__calc = a.sheet.constructor._onSpendKarmaCalculator.call(a.sheet); }, m.id).catch(() => {});
    const k = titled(page, /^Spend Karma — /); await k.waitFor();
    const radio = k.locator('input[value$=":fn1"]'); await expect(radio).toHaveCount(1);
    const row = flat(await radio.evaluate(e => e.closest('label').innerText)); console.log('ROW', row);
    expect(row).toContain('Bond Stacked Spirit Focus — Spell Defense Focus'); expect(row).toContain('stacked purpose, Force 3'); expect(await radio.getAttribute('data-cost')).toBe('9');
    await radio.evaluate(e => { e.checked = true; }); await press(k.getByRole('button', { name: /^spend karma$/i }));
    const st = () => gm.evaluate(i => [game.actors.get(i).system.karma, game.actors.get(i).items.getName('Stacked Spirit Focus').system.focusStack[0].bonded], m.id);
    await expect.poll(st).toEqual([11, true]);
    await tab(page, m.id); expect((await block(page, m.id)).rows.map(r => /not bonded/.test(r))).toEqual([false, false]);
    await gm.evaluate(async i => { const a = game.actors.get(i); const s = a.sheet; await s.render({ force: true }); }, m.id);
    const when = await gm.evaluate(i => game.actors.get(i).system.ledger.at(-1).when, m.id);
    await gm.evaluate(async ({ i, when }) => { const a = game.actors.get(i); a.sheet.constructor._onUndoKarmaSpend.call(a.sheet, null, { dataset: { when: String(when), kind: 'karma' } }); }, { i: m.id, when });
    const u = titled(gm, /^Undo — /); await u.waitFor(); await press(u.getByRole('button', { name: /undo/i }));
    await expect.poll(st).toEqual([20, false]);
  });

  test('Spend Karma offers the stacked purpose of an item whose name matches no row of the bonding table (MitS p.45)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const m = await mage(gm, [stacked({}, false)]);
    await gm.evaluate(i => game.actors.get(i).update({ 'system.karma': 20 }), m.id);
    await page.waitForFunction(i => game.actors.get(i).system.karma === 20, m.id);
    await page.evaluate(async i => { const a = game.actors.get(i); window.__calc = a.sheet.constructor._onSpendKarmaCalculator.call(a.sheet); }, m.id).catch(() => {});
    const k = titled(page, /^Spend Karma — /); await k.waitFor();
    await expect(k.locator('input[value$=":fn1"]')).toHaveCount(1);
  });
});
