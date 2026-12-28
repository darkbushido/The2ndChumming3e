/**
 * Matrix Defragged — LIVE-CHECKS.md §18 (packs, sheaf, Dumpshock), §19 (Attack utilities), §76 (Hacking Pool), §§101, 102, 261 and F7: what the packs show,
 * the ten-row sheaf and its migration, the level an Attack utility was bought at, wounds on a corner, stocked IC and a Red host's Initiative.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const flat = s => s.replace(/\s+/g, ' ').trim();
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const press = loc => loc.evaluate(e => e.click());
const skill = (name, rating) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'intelligence' } });
const prog = (name, rating, multiplier = 0, category = 'Offensive') => ({ name, type: 'program', system: { category, rating, multiplier } });

test.describe('Matrix Defragged', () => {
  test.describe.configure({ timeout: 60_000 });
  let created = [], gm, page, host, ic, id;
  test.beforeEach(async ({ janitor, player2 }) => {
    gm = janitor.page; page = player2.page; for (const p of [gm, page]) p.setDefaultTimeout(8_000);
    expect(await gm.evaluate(s => game.settings.get(s, 'matrixRuleset'), SYSTEM)).toBe('defragged');
    await closeDialogs(page, gm); await clearChatAll(gm); await sweepTestActors(gm);
    [host, ic] = await gm.evaluate(async () => { const h = await Actor.create({ name: '__TEST Mdf Host', type: 'host', ownership: { default: 1 }, system: { systemRating: 5, securityTierName: 'Red', securityTierThreshold: 4 } });
      const i = await Actor.create({ name: '__TEST Mdf Killer', type: 'ic', ownership: { default: 1 }, system: { rating: 5, icType: 'Killer', damage: '', deployed: false } }); await i.update({ 'system.activeHostId': h.id, 'system.deployed': true }); return [h.id, i.id]; });
    id = (await createTestActor(gm, { name: '__TEST Mdf Decker', ownerUserName: 'Player2', x: 1500, y: 1500, items: [skill('Computer', 4), skill('Hacking', 5), skill('Cybercombat', 5), { name: 'Test Deck', type: 'cyberdeck', system: { attributes: { mpcp: { base: 6 }, firewall: { base: 2 }, response: { base: 1 } } } }],
      system: { attributes: { body: { base: 3 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 4 } }, matrixUserMode: 'VR-Hot', activeHostId: host } })).id;
    created = [host, ic, id];
    await gm.evaluate(i => { const a = game.actors.get(i); return a.update({ 'system.equippedCyberdeck': a.items.getName('Test Deck').id }); }, id);
    await page.waitForFunction(([i, h, c]) => game.actors.get(i)?.system.equippedCyberdeck && game.actors.get(h) && game.actors.get(c), [id, host, ic]);
  });
  test.afterEach(async () => { await dice(null); await closeDialogs(page, gm); if (created.length) await deleteActors(gm, created); created = []; await sweepTestActors(gm); await clearChatAll(gm); });

  /** The system rolls with Math.random: fixed for the length of a wave, on both clients. */
  const dice = face => Promise.all([gm, page].map(p => p.evaluate(f => { const proto = game.sr3e.SR3EActor.prototype; globalThis.__trueWave ??= proto._rollWave;
    proto._rollWave = f ? function (...a) { const was = Math.random; Math.random = () => (f - 0.5) / 6; try { return globalThis.__trueWave.apply(this, a); } finally { Math.random = was; } } : globalThis.__trueWave; }, face)));
  const cardLoc = (p, re) => p.locator(`${CHAT_LOG} .message`, { hasText: re }).last();
  const card = async (p, re) => { const c = cardLoc(p, re); await c.waitFor({ state: 'attached' }); return flat(await c.innerText()); };
  const get = (e, i = id) => gm.evaluate(`(() => { const a = game.actors.get('${i}'); return ${e}; })()`);
  const set = async (u, i = id) => { await gm.evaluate(({ i, u }) => game.actors.get(i).update(u), { i, u }); };
  const add = async (...items) => { await gm.evaluate(({ i, items }) => game.actors.get(i).createEmbeddedDocuments('Item', items), { i: id, items }); await page.waitForFunction(({ i, n }) => game.actors.get(i).items.getName(n), { i: id, n: items.at(-1).name }); };
  const drop = async name => { await gm.evaluate(({ i, name }) => game.actors.get(i).items.getName(name).delete(), { i: id, name }); await page.waitForFunction(({ i, name }) => !game.actors.get(i).items.getName(name), { i: id, name }); };
  const open = async (p, js, re) => { await fireAndForget(p, `await ${js};`); const d = box(p, re); await d.waitFor(); return d; };
  const go = async (d, action = 'confirm') => { await press(d.locator(`button[data-action="${action}"]`)); await d.waitFor({ state: 'detached' }); };
  const duel = p => p.locator(`${CHAT_LOG} [data-twocorner="cybercombat"]`).last();
  const corner = (p, role) => p.locator(`${CHAT_LOG} [data-twocorner="cybercombat"] .sr-corner-submit-btn[data-role="${role}"]`).last();
  /** Player2's ⚔ on `target`; reads the window, picks `level`, and returns the card. */
  const attack = async (target, level) => { await clearChatAll(gm); const d = await open(page, `game.actors.get('${id}').rollCybercombat()`, /Cybercombat/); const said = flat(await d.innerText()), sel = d.locator('#cc-level'), asked = await sel.count() ? await sel.inputValue() : null;
    await d.locator('#cc-target').selectOption(target); if (level) await sel.selectOption(level); await go(d); const c = duel(page); await c.waitFor({ state: 'attached' });
    return { said, asked, dmg: await c.locator('.sr-cc-atk-dmg').inputValue(), tn: await c.locator('.sr-cc-atk-tn').inputValue(), def: await c.locator('.sr-cc-def-tn').inputValue(), defDmg: await c.locator('.sr-cc-def-dmg').inputValue() }; };

  test('only the Defragged decks and programs show; the stat blocks on the IC sheets (MDF pp.40-44)', async () => {
    const packs = await gm.evaluate(async s => { await ui.compendium.render({ force: true }); const seen = n => { const li = [...ui.compendium.element.querySelectorAll('[data-pack]')].find(e => e.dataset.pack === `${s}.${n}`); return !!li && getComputedStyle(li).display !== 'none' && !li.hidden; };
      return ['sr3e-mdf-cyberdecks', 'sr3e-mdf-programs', 'sr3e-sr3-odm-cyberdecks', 'sr3e-sr3-odm-programs'].map(n => [n, !!game.packs.get(`${s}.${n}`), seen(n)]); }, SYSTEM);
    console.log('ZPACKS', JSON.stringify(packs)); expect(packs.map(p => [p[1], p[2]])).toEqual([[true, true], [true, true], [true, false], [true, false]]);
    const sheets = await gm.evaluate(async s => { const pack = game.packs.get(`${s}.sr3e-mdf-ic`), ix = [...await pack.getIndex()], out = {}; for (const n of ['Killer', 'Ripper', 'Sparky']) { const a = await pack.getDocument(ix.find(i => i.name === n)._id); await a.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 300)); const q = k => a.sheet.element.querySelector(`[name="system.${k}"]`)?.value; out[n] = [q('damage'), q('biofeedbackDamage'), (q('notes') ?? a.system.notes ?? '').split('\n')[0]]; await a.sheet.close(); } return out; }, SYSTEM);
    console.log('ZSHEETS', JSON.stringify(sheets)); expect(sheets.Killer.slice(0, 2)).toEqual(['6S', '']); expect(sheets.Ripper.slice(0, 2)).toEqual(['6L', '6L']); expect(sheets.Sparky.slice(0, 2)).toEqual(['6L', '6S']); for (const n of ['Killer', 'Ripper', 'Sparky']) expect(sheets[n][2]).toMatch(/MDF p\.4\d/);
  });

  test('the ten-row sheaf; old hosts and old IC through the update, a second run writing nothing (MDF pp.23-24, 40-44)', async () => {
    await gm.evaluate(async h => { const a = game.actors.get(h); await a.update({ 'system.triggerSteps': [] }); await a.sheet.render({ force: true }); }, host); const s = gm.locator('.application.sheet.host').last(); await s.waitFor(); await press(s.locator('[data-tab="sheaf"], [data-tab="security"]').first());
    await press(s.locator('[data-action="initSheaf"]')); await expect(s.locator('.trigger-step')).toHaveCount(10); const last = s.locator('.trigger-step').last(); await expect(last).toHaveClass(/convergence/); expect(flat(await last.locator('.ts-num').textContent())).toBe('C'); const text = await last.locator('.ts-desc').inputValue(); expect(text).toMatch(/Dumpshock.*Overwatch Division.*security team/);
    const edge = await last.evaluate(e => getComputedStyle(e).borderLeftColor + ' ' + getComputedStyle(e).borderTopColor), plain = await s.locator('.trigger-step').first().evaluate(e => getComputedStyle(e).borderLeftColor + ' ' + getComputedStyle(e).borderTopColor); console.log('ZEDGE', edge, '|', plain); expect(edge).not.toBe(plain); await gm.evaluate(h => game.actors.get(h).sheet.close(), host);
    const r = await gm.evaluate(async () => { const step = n => ({ step: n, label: `TS ${n}`, description: '', ic: [], triggered: false, hidden: false }), nine = Array.from({ length: 9 }, (_, i) => step(i + 1));
      const mk = (name, type, system) => Actor.create({ name: `__TEST ${name}`, type, system }), a = await mk('Nine', 'host', { triggerSteps: nine }), b = await mk('Untouched', 'host', { triggerSteps: [...nine, step(10)] }), c = await mk('Typed', 'host', { triggerSteps: [...nine, { ...step(10), description: 'Mine' }] });
      const old = await mk('Old Blaster', 'ic', { rating: 6, icType: 'Blaster', damage: '6S Stun' }), mine = await mk('My Blaster', 'ic', { rating: 6, icType: 'Blaster', damage: '7S' });
      await game.sr3e.SR3EMigrations.force(); const again = await game.sr3e.SR3EMigrations.force(), tenth = h => [h.system.triggerSteps.length, h.system.triggerSteps[9]?.convergence === true, h.system.triggerSteps[9]?.description]; return { ids: [a, b, c, old, mine].map(x => x.id), a: tenth(a), b: tenth(b), c: tenth(c), old: old.system.damage, mine: mine.system.damage, again }; });
    created.push(...r.ids); console.log('ZMIG', JSON.stringify(r)); expect(r.a).toEqual([10, true, text]); expect(r.b).toEqual([10, true, text]); expect(r.c).toEqual([10, false, 'Mine']); expect([r.old, r.mine, r.again]).toEqual(['6L', '7S', 0]);
  });

  test('the level an Attack utility was bought at is asked, and kept; no other program does damage; Black Hammer hits the user (MDF pp.26-30)', async () => {
    await add(prog('Browse', 6, 0, 'Operational'), prog('Decrypt', 6, 0, 'Operational')); const none = await attack(ic); expect([none.asked, none.dmg]).toEqual([null, '6L']);
    await clearChatAll(gm); let d = await open(page, `(a => a.rollProgram(a.items.getName('Browse')))(game.actors.get('${id}'))`, /Roll Program/); expect(await d.locator('#prog-target').count()).toBe(0); await dice(5); await d.locator('#prog-tn').fill('5'); await go(d); expect(await card(page, /Browse/)).toMatch(/successes — apply program effect/); await dice(null);
    await add(prog('Attack', 6)); const asked = await attack(ic, 'S'); console.log('ZASK', JSON.stringify(asked)); expect([asked.asked, asked.dmg]).toEqual(['L', '6S']); expect(asked.said).toMatch(/states no level/);
    // The same program from a deck's slot keeps the multiplier it was bought with.
    await drop('Attack'); await add(prog('Attack', 6, 3)); expect((await attack(ic)).dmg).toBe('6M');
    // From the sheet, with an Alert up: base 4 and the deck's own damage, never the Alert (MDF pp.25-26).
    await set({ 'system.alertCount': 1 }, host); await page.waitForFunction(h => game.actors.get(h).system.alertCount === 1, host); d = await open(page, `(a => a.rollProgram(a.items.getName('Attack')))(game.actors.get('${id}'))`, /Roll Program/); expect(await d.locator('#prog-tn').inputValue()).toBe('4'); expect(flat(await d.innerText())).not.toMatch(/Host alert/); await go(d, 'cancel');
    const deckBoxes = async n => { await gm.evaluate(({ i, n }) => game.actors.get(i).items.getName('Test Deck').update({ 'system.damage.matrixConditionMonitor.current': n }), { i: id, n }); await page.waitForFunction(({ i, n }) => game.actors.get(i).items.getName('Test Deck').system.damage.matrixConditionMonitor.current === n, { i: id, n }); };
    await deckBoxes(3); d = await open(page, `(a => a.rollProgram(a.items.getName('Attack')))(game.actors.get('${id}'))`, /Roll Program/); expect(await d.locator('#prog-tn').inputValue(), 'three boxes on the deck: +2').toBe('6'); await go(d, 'cancel'); await deckBoxes(0);
    await drop('Attack'); await add(prog('Black Hammer', 6, 20));
    const foe = (await createTestActor(gm, { name: '__TEST Mdf Rival', ownerUserName: null, withToken: false, items: [skill('Cybercombat', 3)], system: { attributes: { willpower: { base: 4 }, body: { base: 4 }, intelligence: { base: 4 } }, matrixUserMode: 'VR-Hot', activeHostId: host } })).id; created.push(foe); await page.waitForFunction(i => game.actors.get(i), foe);
    const said = {}; for (const [k, target, mode] of [['hot', foe, 'VR-Hot'], ['cold', foe, 'VR-Cold'], ['ar', foe, 'AR'], ['ic', ic, '']]) { await set({ 'system.matrixUserMode': mode }, foe); await page.waitForFunction(([i, m]) => game.actors.get(i).system.matrixUserMode === m, [foe, mode]); if (mode === '') await set({ 'system.matrixUserMode': 'VR-Hot' }, foe);
      expect((await attack(target)).dmg).toBe('6D'); await duel(gm).locator('.sr-cc-def-tn').evaluate(e => { e.value = '6'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await dice(5); await press(corner(page, 'attacker')); await gm.waitForTimeout(400); await press(corner(gm, 'defender')); said[k] = await card(gm, /Biofeedback/); await dice(null); }
    console.log('ZBIO', JSON.stringify(said)); expect(said.hot).toMatch(/Physical.*Resist Biofeedback \(Willpower\)/); expect(said.cold).toMatch(/Stun.*Resist Biofeedback \(Willpower\)/); expect(said.ar).toMatch(/immune to Biofeedback/); expect(said.ar).not.toMatch(/Resist Biofeedback/); expect(said.ic).toMatch(/has no user/); expect(said.ic).not.toMatch(/Stun|Physical/);
  });

  test('an agent borrows its operator\'s Attack utility; a slot program keeps its multiplier; a wound raises the attacker\'s TN alone (MDF pp.29-37, SR3 p.125)', async () => {
    await add(prog('Attack', 6)); const agent = await gm.evaluate(async ({ id, host }) => (await Actor.create({ name: '__TEST Mdf Agent', type: 'agent', ownership: { default: 3 }, system: { rating: 4, operatorActorId: id, activeHostId: host, utilities: [] } })).id, { id, host }); created.push(agent);
    const d = await open(gm, `game.actors.get('${agent}').rollICAttack()`, /Attack/); expect(await d.locator('#ic-level').inputValue()).toBe('L'); await d.locator('#ic-level').selectOption('M'); await d.locator('#ic-target').selectOption(ic); await go(d); await duel(gm).waitFor({ state: 'attached' }); expect(await duel(gm).locator('.sr-cc-atk-dmg').inputValue()).toBe('6M');
    // The slot is rolled through the sheet's own dice icon.
    await drop('Attack'); await gm.evaluate(({ i, slot }) => { const k = game.actors.get(i).items.getName('Test Deck'); return k.update({ 'system.utilitySlotsArray': [slot] }); }, { i: id, slot: { slot: 1, burned: false, utility: { name: 'Attack', type: '', category: 'Offensive', rating: 6, currentRating: 5, multiplier: 3, sizeMp: 0, degradable: true } } });
    await page.waitForFunction(i => game.actors.get(i).items.getName('Test Deck').system.utilitySlotsArray.length === 1, id); await fireAndForget(page, `const a = game.actors.get('${id}'), k = a.items.getName('Test Deck'); await a.sheet.options.actions.rollSlotProgram.call({ actor: a }, {}, { dataset: { deckId: k.id, slot: '1' } });`);
    const w = box(page, /Roll Program/); await w.waitFor(); expect(flat(await w.innerText())).toMatch(/Attack utility: 5M Overload/); expect(await w.locator('#prog-level').count()).toBe(0); await go(w, 'cancel');
    await set({ 'system.wounds.stun.value': 3 }); await page.waitForFunction(i => game.actors.get(i).system.wounds.stun.value === 3, id); const hurt = await attack(ic); console.log('ZHURT', JSON.stringify(hurt)); expect([hurt.tn, hurt.def]).toEqual(['6', '4']);
  });

  test('a Red host\'s IC: its tier, four Initiative dice, its sixes roll on; what is stocked is counted; a Tortoise is immune to Dumpshock (MDF pp.10-27)', async () => {
    const r = await gm.evaluate(i => { const a = game.actors.get(i); return [a.system.hostSecurityTier, a.system.derived.initiativeDice]; }, ic); expect(r).toEqual(['Red', 4]);
    await gm.evaluate(i => game.actors.get(i).sheet.render({ force: true }), ic); const s = gm.locator('.application.sheet.ic').last(); await s.waitFor(); expect(flat(await s.innerText())).toMatch(/\+ 4d6/); await gm.evaluate(i => game.actors.get(i).sheet.close(), ic);
    const faces = await gm.evaluate(async () => { const { MdfRules } = await import('/systems/The2ndChumming3e/scripts/data/mdf-rules.mjs'); const q = [5, 5, 3, 0, 1]; return MdfRules.iconDefence(2, 8, () => q.shift() + 1); }); expect(faces).toEqual({ faces: [12, 4], hits: 1 });
    await set({ 'system.grading': 'Gray', 'system.memoryRequired': 120 }, ic); await gm.evaluate(({ h, i }) => game.actors.get(h).update({ 'system.mainframeSupport': true, 'system.stockedIC': [{ actorId: i, name: 'Sparky', icType: 'Sparky', rating: 5 }] }), { h: host, i: ic }); await gm.evaluate(h => game.actors.get(h).sheet.render({ force: true }), host); const hs = gm.locator('.application.sheet.host').last(); await hs.waitFor();
    const mem = async () => flat(await hs.evaluate(e => e.textContent)).match(/Stocked IC: .{0,260}/)?.[0]; const on = await mem(); await set({ 'system.mainframeSupport': false }, host); await gm.waitForTimeout(500); const off = await mem(); console.log('ZMEM', on, '||', off); expect(on).toMatch(/Stocked IC: 1, \d+ Mp of \d+ Mp \(Mainframe Support: no limit\)/); expect(off).toMatch(/Stocked IC: 1, \d+ Mp of \d+ Mp/); expect(off).toMatch(/120 Mp of .*⚠ Sparky: Gray\/Black IC need Mainframe Support/); expect(off).not.toMatch(/no limit/); await gm.evaluate(h => game.actors.get(h).sheet.close(), host);
    await set({ 'system.matrixUserMode': 'TRM' }); await page.waitForFunction(i => game.actors.get(i).system.matrixUserMode === 'TRM', id); const d = await open(page, `game.actors.get('${id}').rollDumpshock()`, /Dumpshock/); expect(flat(await d.innerText())).toMatch(/Mode: TRM → damage type: none, immune/); await press(d.locator('footer button').first()); const c = await card(page, /[Dd]ump ?shock/); console.log('ZDUMPCARD', c); expect(c).toMatch(/immune/i); expect(c).not.toMatch(/Resist Dump/);
  });

  test('the Hacking Pool is Intelligence + MPCP ÷ 3, and an actor-held Orthodox deck gives none (MDF p.11)', async () => {
    const r = await gm.evaluate(async s => { let doc; for (const p of game.packs.filter(x => x.documentName === 'Actor' && x.metadata.packageName === s)) { const e = [...p.index].find(i => i.name === 'Combat Decker'); if (e) { doc = game.actors.fromCompendium(await p.getDocument(e._id)); break; } } const a = await Actor.create({ ...doc, name: '__TEST Combat Decker' }); await a.unsetFlag(s, 'isTemplate');
      const bare = await Actor.create({ name: '__TEST Bare Decker', type: 'character', system: { attributes: { intelligence: { base: 5 } }, orthodoxDeck: { mccp: 6 } } }); await a.sheet.render({ force: true }); await new Promise(x => setTimeout(x, 500)); const el = [...a.sheet.element.querySelectorAll('[title]')].filter(e => /floor\(MPCP|MDF p\.11/.test(e.title)).map(e => [e.title, [...e.querySelectorAll('input')].map(x => x.value).join('/')]); await a.sheet.close();
      return { ids: [a.id, bare.id], pool: a.system.derived.hackingPool, bare: bare.system.derived.hackingPool, el }; }, SYSTEM); created.push(...r.ids); console.log('ZPOOL', JSON.stringify(r)); expect(r.pool).toBe(7); expect(r.bare).toBeNull(); expect(r.el.some(([t, x]) => /MDF p\.11/.test(t) && /7/.test(x))).toBe(true);
  });
});
