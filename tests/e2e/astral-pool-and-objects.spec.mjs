/**
 * The initiate's Astral Pool, and attacking a ward or a focus (LIVE-CHECKS.md §61, §173, §238): the sheet, astral Initiative, Assensing, a skill
 * while perceiving, both kinds of Astral Combat pool, physical dice cancelled in astral combat and a contested roll; then the Opposed Test
 * against a ward and a focus, the reductions, the destruction test and the backlash. Player2 attacks, Player3 defends, the janitor is GM.
 * MitS p.58, SR3 pp.174-176.
 */
import { test, expect } from './fixtures.mjs';
import { fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, clickCardButton, setCardField, CHAT_LOG, SYSTEM } from './foundry.mjs';

const HERO = '__TEST Initiate', FOE = '__TEST Grade Zero', GOON = '__TEST Goon';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const press = loc => loc.evaluate(e => e.click());
const flat = s => s.replace(/\s+/g, ' ').trim();
const forceFaces = (page, faces) => page.evaluate(f => { window.__faces = [...f, ...Array(40).fill(1)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, faces);
const pools = (page, n) => page.evaluate(n => { const a = game.actors.getName(n), s = a.system; return { cp: s.combatPoolSpent ?? 0, ap: s.astralPoolSpent ?? 0, ip: s.initiatePoolSpent ?? 0, left: s.derived.availableInitiatePool ?? null }; }, n);
const set = (page, n, changes) => page.evaluate(({ n, changes }) => game.actors.getName(n).update(changes).then(() => true), { n, changes });

test.describe('the initiate\'s pool and astral objects', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], combatId = null;
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page, player3.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = []; combatId = null;
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
    const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 5 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
    const skill = (name, rating, linkedAttribute, category = 'active') => ({ name, type: 'skill', system: { rating, linkedAttribute, category } });
    const items = [skill('Sorcery', 5, 'willpower', 'Magical skills'), skill('Stealth', 4, 'quickness')];
    const system = { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic', astralMode: 'dual' };
    const make = async o => { const a = await createTestActor(gm, o); created.push(a.id); return a; };
    await make({ name: HERO, ownerUserName: 'Player2', x: 1400, y: 1700, system: { ...system, initiateGrade: 2 }, items });
    await make({ name: FOE, ownerUserName: 'Player3', x: 1500, y: 1700, system, items: [...items, { name: 'Test Ring', type: 'gear', system: { focusKind: 'power', focusForce: 3, focusActive: true }, flags: { [SYSTEM]: { bonded: true } } }] });
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [player2.page, player3.page, gm]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; }).catch(() => {});
    await gm.evaluate(async ({ s, c }) => { await game.settings.set(s, 'gmApprovesTN', 'always'); await game.combats.get(c)?.delete(); }, { s: SYSTEM, c: combatId });
    await closeDialogs(player2.page, player3.page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  const cardText = async (page, re) => { const m = page.locator(`${CHAT_LOG} .message`, { hasText: re }).last(); await m.waitFor(); return flat(await m.innerText()); };
  /** Open the sheet and click something on it, as the player does. */
  const onSheet = (page, n, sel) => page.evaluate(async ({ n, sel }) => { const a = game.actors.getName(n); await a.sheet.render(true); await new Promise(r => setTimeout(r, 400)); const e = a.sheet.element.querySelector(sel); if (!e) throw new Error(`no ${sel}`); e.click(); }, { n, sel });

  test('the sheet, astral Initiative, Assensing, a skill, a magical skill and the refresh (MitS p.58)', async ({ janitor, player2, player3 }) => {
    const page = player2.page, gm = janitor.page;
    const block = (p, n) => p.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); await new Promise(r => setTimeout(r, 400)); const i = a.sheet.element.textContent.replace(/\s+/g, ' '); return { init: /Initiate Astral Pool/i.test(i), astral: /Astral Combat Pool/i.test(i), tip: a.sheet.element.innerHTML.includes('Magic in the Shadows p.58') }; }, n);
    expect(await block(page, HERO)).toEqual({ init: true, astral: true, tip: true }); expect(await block(player3.page, FOE)).toMatchObject({ init: false, astral: true });
    expect((await pools(page, HERO)).left).toBe(2);

    for (const [p, n, note, bonus] of [[page, HERO, /INT 5 \+ grade 2 \(Astral Reaction\) \+ 20/, 2], [player3.page, FOE, /INT 5 \+ 20/, 0]]) {
      await set(gm, n, { 'system.astralMode': 'astral' }); await p.waitForFunction(n => game.actors.getName(n).system.astralMode === 'astral', n);
      const score = await p.evaluate(async n => { const r = await game.actors.getName(n).rollInitiative(); return typeof r === 'number' ? r : r?.total ?? null; }, n);
      console.log('INIT', n, score); expect(await cardText(p, note)).toMatch(note);
      if (score !== null) { expect(score).toBeGreaterThanOrEqual(26 + bonus); expect(score).toBeLessThanOrEqual(31 + bonus); }
      await set(gm, n, { 'system.astralMode': 'dual' }); await p.waitForFunction(n => game.actors.getName(n).system.astralMode === 'dual', n);
    }

    const roll = async (p, n, sel, dice) => { await onSheet(p, n, sel); const d = p.locator('.application.dialog, dialog[open]').filter({ has: p.locator('#sr-tn') }).last(); await d.waitFor(); const row = d.locator('#sr-initiate-dice'); const has = await row.count() > 0; if (has && dice) await row.fill(String(dice)); await press(d.locator('button[data-action="roll"]')); await d.waitFor({ state: 'detached' }); return has; };
    expect(await roll(page, HERO, '[data-action="rollAssensing"]', 2)).toBe(true);
    const seen = await cardText(page, /Assensing/); console.log('ASSENS', seen.slice(0, 200)); expect(seen).toMatch(/\+2 Initiate Astral Pool/); await expect.poll(async () => (await pools(page, HERO)).left).toBe(0);
    expect(await roll(player3.page, FOE, '[data-action="rollAssensing"]', 0), 'grade 0 has no such row').toBe(false);

    await onSheet(page, HERO, '[data-action="resetAllPools"]'); await expect.poll(async () => (await pools(page, HERO)).left, { message: '↺ Reset All Pools' }).toBe(2);
    const id = await page.evaluate(n => Object.fromEntries(game.actors.getName(n).items.map(i => [i.name, i.id])), HERO), skill = n => `[data-action="rollSkill"][data-item-id="${id[n]}"]`;
    expect(await roll(page, HERO, skill('Stealth'), 1), 'dual: the row is on a mundane skill').toBe(true); await expect.poll(async () => (await pools(page, HERO)).left).toBe(1);
    expect(await roll(page, HERO, '[data-action="rollAttr"][data-attr="willpower"]', 0)).toBe(true);
    const warned = page.locator('#notifications', { hasText: /can't be used on Magical Skill Tests/ });
    expect(await roll(page, HERO, skill('Sorcery'), 1)).toBe(true); await expect(warned).toBeVisible(); await page.waitForTimeout(800); expect((await pools(page, HERO)).left, 'left unspent').toBe(1);
    await set(gm, HERO, { 'system.astralMode': '' }); await page.waitForFunction(n => !game.actors.getName(n).system.astralMode, HERO);
    expect(await roll(page, HERO, skill('Stealth'), 0), 'physical: no row').toBe(false);

    combatId = await gm.evaluate(async ([a, b]) => { const c = await Combat.create({ scene: canvas.scene.id, active: true }); await c.createEmbeddedDocuments('Combatant', canvas.scene.tokens.filter(t => [a, b].includes(t.name)).map(t => ({ tokenId: t.id, actorId: t.actorId, sceneId: canvas.scene.id, initiative: 12 }))); await c.startCombat(); return c.id; }, [HERO, FOE]);
    await set(gm, HERO, { 'system.initiatePoolSpent': 2 }); await gm.evaluate(c => { game.combats.get(c).nextRound(); }, combatId);
    await expect.poll(async () => (await pools(gm, HERO)).left, { message: 'the next Combat Turn' }).toBe(2);
  });

  test('astral combat: whose pool, the initiate\'s dice, and cancelled physical dice there and in a contested roll', async ({ janitor, player2, player3 }) => {
    const page = player2.page, def = player3.page, gm = janitor.page;
    const swing = async () => { await clearChatAll(gm); await fireAndForget(page, `await game.actors.getName('${HERO}').rollAstralCombat();`); await selectTarget(page, FOE);
      const c = page.locator(`${CHAT_LOG} .message:has([data-twocorner="astral"])`).last(); await c.waitFor(); const sel = `${CHAT_LOG} .message[data-message-id="${await c.getAttribute('data-message-id')}"] [data-twocorner="astral"]`;
      for (const p of [def, gm]) await p.locator(sel).waitFor(); return sel; };
    const corner = (sel, role) => page.locator(`${sel} [data-corner-role="${role}"]`).innerText().then(flat);
    const shift = (loc, s) => loc.evaluate((b, s) => b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: s })), s);
    const both = async () => [await pools(gm, HERO), await pools(gm, FOE)].map(({ cp, ap, ip }) => [cp, ap, ip]);

    let card = await swing(); let a = await corner(card, 'attacker'), d = await corner(card, 'defender'); console.log('DUAL', a, '|', d);
    expect(a).toMatch(/\+ Combat Pool/); expect(d).toMatch(/\+ Combat Pool/); expect(a).toMatch(/Initiate Astral Pool/); expect(d).not.toMatch(/Initiate Astral Pool/);
    expect(await page.locator(`${card} .sr-astral-atk-damage`).inputValue(), '(Strength)M').toBe('3M');
    await setCardField(page, card, 'sr-astral-atk-pool', 2); await clickCardButton(page, card, '.sr-corner-submit-btn[data-role="attacker"]');
    await expect(def.locator(`${card} .sr-acted-strip`)).toBeVisible(); await clickCardButton(def, card, '.sr-corner-submit-btn[data-role="defender"]');
    await expect.poll(both).toEqual([[2, 0, 0], [0, 0, 0]]);

    for (const n of [HERO, FOE]) await set(gm, n, { 'system.astralMode': 'astral', 'system.combatPoolSpent': 0 });
    await page.waitForFunction(ns => ns.every(n => game.actors.getName(n).system.astralMode === 'astral'), [HERO, FOE]);
    card = await swing(); a = await corner(card, 'attacker'); d = await corner(card, 'defender'); console.log('ASTRAL', a, '|', d);
    expect(a).toMatch(/\+ Astral Combat Pool/); expect(d).toMatch(/\+ Astral Combat Pool/); expect(d).not.toMatch(/Initiate/); expect(await page.locator(`${card} .sr-astral-atk-damage`).inputValue(), '(Charisma)M').toBe('5M');
    await setCardField(page, card, 'sr-astral-atk-pool', 2); await setCardField(page, card, 'sr-astral-atk-ipool', 1); await clickCardButton(page, card, '.sr-corner-submit-btn[data-role="attacker"]');
    await expect(def.locator(`${card} .sr-acted-strip`)).toBeVisible(); await setCardField(def, card, 'sr-astral-def-pool', 1);
    await shift(def.locator(`${card} .sr-corner-submit-btn[data-role="defender"]`), true);
    let phys = titled(def, /Physical Dice/i); await phys.waitFor(); await expect.poll(both, { message: 'charged' }).toEqual([[0, 2, 1], [0, 1, 0]]);
    await press(phys.getByRole('button', { name: /cancel/i })); await expect.poll(both, { message: 'and given back, by a player' }).toEqual([[0, 0, 0], [0, 0, 0]]);
    await shift(gm.locator(`${card} .sr-corner-resolve-btn`), false); await expect.poll(both, { message: 'the GM rolls what both submitted' }).toEqual([[0, 2, 1], [0, 1, 0]]);

    // A contested roll: the GM's button, cancelled, then used.
    await clearChatAll(gm); await fireAndForget(page, `await game.sr3e.SR3EActor.openContestedDialog(game.actors.getName('${HERO}'));`);
    const con = titled(page, /Contested Roll/i); await con.waitFor();
    await con.locator('#atk-actor').selectOption({ label: HERO }); await con.locator('#opp-actor').selectOption({ label: FOE }); await press(con.getByRole('button', { name: /continue/i }));
    const sel = `${CHAT_LOG} [data-twocorner="contested"]`; await gm.locator(sel).last().waitFor(); const btn = gm.locator(`${sel} .sr-corner-resolve-btn`).last(), face = await btn.innerText();
    await shift(btn, true); phys = titled(gm, /Physical Dice/i); await phys.waitFor(); await press(phys.getByRole('button', { name: /cancel/i }));
    await expect(btn).toBeEnabled(); expect(await btn.innerText()).toBe(face); const n = await gm.evaluate(() => game.messages.size);
    await shift(btn, false); await expect.poll(() => gm.evaluate(() => game.messages.size)).toBeGreaterThan(n);
  });

  test('attacking a ward and a focus: the Opposed Test, the reductions, the destruction and the backlash (SR3 p.176)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, foe = player3.page;
    const foeId = await gm.evaluate(n => game.actors.getName(n).id, FOE);
    const wardId = await gm.evaluate(async who => (await game.sr3e.SR3EQuery.asGM('sr3e.ward.place', { casterRef: who, sceneId: game.scenes.active.id, center: { x: 1750, y: 1750 }, force: 4, wardType: 'standard', isPermanent: false, weeks: 2, areaRadius: 3 })).id, foeId); created.push(wardId);
    await gm.evaluate(async n => { const a = game.actors.getName(n); await a.createEmbeddedDocuments('Item', [{ name: 'Test Blade', type: 'melee', system: { damage: '(STR+3)M', category: 'EDG', isFocus: true, focusForce: 5, focusActive: true }, flags: { The2ndChumming3e: { bonded: true } } }]); }, HERO);
    const goon = await createTestActor(gm, { name: GOON, type: 'npc', x: 1300, y: 1700, system: { attributes: { charisma: { base: 3 }, magic: { base: 4 }, body: { base: 3 } } } }); created.push(goon.id);
    const force = () => gm.evaluate(id => game.actors.get(id).system.force, wardId);
    /** Declare an attack on this client; the attacker's dice come first, then the object's. */
    const attack = async (who, faces, open = () => gm.evaluate(id => { game.sr3e.SR3EWard.openAttackDialog(game.actors.get(id)); }, wardId)) => {
      await open(); const dlg = titled(gm, /^Attack /); await dlg.waitFor(); const said = flat(await dlg.innerText()); const fields = await dlg.locator('select, input').count();
      await dlg.locator('#wa-attacker').selectOption({ label: who }); await forceFaces(gm, faces); const n = await gm.evaluate(() => game.messages.size);
      await press(dlg.getByRole('button', { name: /declare/i })); await gm.waitForFunction(n => game.messages.contents.slice(n).some(m => /no pools but Karma/.test(m.content)), n);
      return { said, fields, dice: faces.length + 40 - await gm.evaluate(() => window.__faces.length), cards: await gm.evaluate(n => game.messages.contents.slice(n).map(m => { const e = document.createElement('div'); e.innerHTML = m.content; return { t: e.textContent.replace(/\s+/g, ' ').trim(), w: m.whisper.map(u => game.users.get(u)?.name) }; }), n) }; };
    const last = p => p.locator(`${CHAT_LOG} .message`, { hasText: /no pools but Karma/ }).last();

    // The ward wins: the backlash is the attacker's.
    let r = await attack(HERO, [1, 1, 1, 1, 1, 1, 1, 5, 5, 1, 1]); console.log('WARD1', JSON.stringify(r));
    expect(r.fields, 'only the attacker and the weapon focus').toBe(2); const alarm = r.cards.find(c => /attacked!/.test(c.t)); expect(alarm.w).toContain('Player3'); expect(alarm.w).not.toContain('Player2');
    expect(r.dice, 'Charisma 5 + 2 for the Force 5 weapon focus, and the ward\'s Force 4').toBe(11);
    expect(await last(page).innerText()).toMatch(/Magic Attribute is reduced by 2/);
    await expect(foe.locator(`${CHAT_LOG} .sr-object-backlash-btn`).last()).toBeDisabled(); const magic = () => gm.evaluate(n => game.actors.getName(n).system.attributes.magic.value, HERO), before = await magic();
    await press(page.locator(`${CHAT_LOG} .sr-object-backlash-btn`).last()); await expect.poll(magic).toBe(before - 2);
    expect(await gm.evaluate(n => game.actors.getName(n).system.derived.spellPool, HERO), 'the Spell Pool follows: (5 + 5 + 4) / 3').toBe(4);
    await onSheet(page, HERO, '[data-action="regainMagic"]'); await expect.poll(magic, { message: 'an hour later' }).toBe(before - 1);
    await onSheet(page, HERO, '[data-action="regainMagic"]'); await expect.poll(magic).toBe(before);
    expect(await page.evaluate(n => !!game.actors.getName(n).sheet.element.querySelector('[data-action="regainMagic"]'), HERO), 'the button is gone').toBe(false);

    // A tie; then the attacker wins, twice, and destroys it.
    r = await attack(HERO, [5, 1, 1, 1, 1, 1, 1, 5, 1, 1, 1]); expect(r.cards.at(-1).t).toMatch(/A tie/);
    r = await attack(HERO, [5, 5, 5, 1, 1, 1, 1, 5, 1, 1, 1]); expect(r.cards.at(-1).t).toMatch(/wins by 2.*to 2/); expect(await force(), 'nothing is written yet').toBe(4);
    await expect(page.locator(`${CHAT_LOG} .sr-assign-damage-btn`).last(), 'not the attacker\'s to click').toBeDisabled(); await press(last(foe).locator('.sr-assign-damage-btn')); await expect.poll(force).toBe(2);
    r = await attack(HERO, [5, 5, 1, 1, 1, 1, 1, 1, 1]); await press(last(gm).locator('.sr-assign-damage-btn')); await expect.poll(force).toBe(0);
    const kill = last(page).locator('.sr-object-destroy-btn'); expect(await kill.innerText()).toMatch(/Charisma Test vs 8/); await expect(last(foe).locator('.sr-object-destroy-btn')).toBeDisabled();
    await forceFaces(page, [6, 1, 1, 1, 1]); await press(kill); const boom = page.locator(`${CHAT_LOG} .sr-explode-btn:not([disabled])`).last(); await boom.waitFor(); await forceFaces(page, [3]); await press(boom);
    expect(await cardText(page, /is destroyed/)).toMatch(/1 success vs 8/);

    // An unlinked goon: its own token loses the Magic, not the sidebar actor.
    await gm.evaluate(id => game.actors.get(id).update({ 'system.damage': 0 }), wardId);
    r = await attack(GOON, [1, 1, 1, 5, 1, 1, 1]); await press(last(gm).locator('.sr-object-backlash-btn'));
    const loss = () => gm.evaluate(({ id, tok }) => [canvas.scene.tokens.get(tok).actor.getFlag('The2ndChumming3e', 'tempMagicLoss') ?? 0, game.actors.get(id).getFlag('The2ndChumming3e', 'tempMagicLoss') ?? 0], { id: goon.id, tok: goon.tokenId });
    await expect.poll(loss).toEqual([1, 0]);

    // The focus, from its ⚡ on the sheet: Force 3 → 1 → 0, then the enchantment goes.
    const zap = () => onSheet(gm, FOE, '[data-action="focusAttack"]'); const ring = () => gm.evaluate(n => { const s = game.actors.getName(n).items.getName('Test Ring').system; return [s.focusForceLoss ?? 0, !!s.focusDestroyed]; }, FOE);
    r = await attack(HERO, [5, 5, 1, 1, 1, 1, 1, 1, 1, 1], zap); console.log('FOCUS', JSON.stringify(r.cards)); await press(last(foe).locator('.sr3e-focus-strike-btn')); await expect.poll(ring).toEqual([2, false]);
    r = await attack(HERO, [5, 1, 1, 1, 1, 1, 1, 1], zap); await press(last(foe).locator('.sr3e-focus-strike-btn')); await expect.poll(ring).toEqual([3, false]);
    await forceFaces(page, [6, 1, 1, 1, 1]); await press(last(page).locator('.sr-object-destroy-btn')); await expect(await cardText(page, /Test Ring is destroyed/)).toMatch(/vs 6/);
    await press(foe.locator(`${CHAT_LOG} .sr3e-focus-strike-btn`, { hasText: /Destroy/ }).last()); await expect.poll(async () => (await ring())[1]).toBe(true);
  });

  test('an astral tie goes to the attacker at base damage, with a resist button (SR3 p.123, §260)', async ({ janitor, player2, player3 }) => {
    const page = player2.page, def = player3.page, gm = janitor.page;
    for (const n of [HERO, FOE]) await set(gm, n, { 'system.astralMode': 'astral' });
    await page.waitForFunction(ns => ns.every(n => game.actors.getName(n).system.astralMode === 'astral'), [HERO, FOE]);
    await clearChatAll(gm); await fireAndForget(page, `await game.actors.getName('${HERO}').rollAstralCombat();`); await selectTarget(page, FOE);
    const c = page.locator(`${CHAT_LOG} .message:has([data-twocorner="astral"])`).last(); await c.waitFor(); const card = `${CHAT_LOG} .message[data-message-id="${await c.getAttribute('data-message-id')}"] [data-twocorner="astral"]`;
    await def.locator(card).waitFor();
    for (const p of [page, def, gm]) await forceFaces(p, [5, 1, 1, 1, 1, 5, 1, 1, 1, 1]);   // five dice each, one success each, whoever's client rolls
    await clickCardButton(page, card, '.sr-corner-submit-btn[data-role="attacker"]'); await expect(def.locator(`${card} .sr-acted-strip`)).toBeVisible();
    await clickCardButton(def, card, '.sr-corner-submit-btn[data-role="defender"]');
    const resist = def.locator(`${CHAT_LOG} .sr-astral-soak-btn`).last(); await resist.waitFor({ timeout: 20_000 });
    const said = await cardText(page, /Astral Result/); console.log('TIE', said);
    expect(said).toMatch(/1 vs 1/); expect(said).toMatch(new RegExp(`goes to the attacker, ${HERO}`)); expect(said).toMatch(/5M/); await expect(resist).toContainText(FOE); await expect(resist).toBeEnabled();
  });
});
