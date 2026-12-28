/**
 * What 0.10.0 adds at the table, seen in a live world — LIVE-CHECKS.md §§243, 244, 258, 259, 260, 262.
 * Surprise (SR3 p.109), typed dice, the import's creation check, blasts on Impact (p.119), astral damage (p.176), patches and first aid (pp.82, 129, 305).
 */
import { readFileSync } from 'node:fs';
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, selectTarget } from './foundry.mjs';

const HERO = '__TEST Quick Hero', PAL = '__TEST Slow Pal', GOON = '__TEST Goon', THUG = '__TEST Thug';
const flat = s => s.replace(/\s+/g, ' ').trim();
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const press = loc => loc.evaluate(e => e.click());
const attributes = { body: { base: 4 }, quickness: { base: 5 }, strength: { base: 4 }, charisma: { base: 6 }, intelligence: { base: 5 }, willpower: { base: 5 } };
const skill = (name, rating, more = {}) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'intelligence', category: 'Active', ...more } });
/** The next `_rollWave` dice, in order; ones after that. */
const faces = (page, f) => page.evaluate(f => { window.__faces = [...f, ...Array(60).fill(1)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, f);

test.describe('new in 0.10.0', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [], combatId = null;
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page, player3.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = []; combatId = null;
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page, player3.page]) await p.evaluate(async s => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces;
      if (game.settings.get(s, 'physicalDice')) await game.settings.set(s, 'physicalDice', false); }, SYSTEM).catch(() => {});
    await closeDialogs(player2.page, player3.page, gm);
    if (combatId) await gm.evaluate(id => game.combats.get(id)?.delete(), combatId);
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const make = async (gm, o) => { const a = await createTestActor(gm, { ownerUserName: null, system: { attributes }, ...o }); created.push(a.id); return a; };
  const lastCard = (page, re) => page.locator(`${CHAT_LOG} .message`, { hasText: re }).last();

  test('surprise is remembered, tagged, warned about and cleared (SR3 p.109)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    await make(gm, { name: HERO, ownerUserName: 'Player2', x: 1500, y: 1500 });
    await make(gm, { name: PAL, ownerUserName: 'Player3', x: 1600, y: 1500 });
    await make(gm, { name: GOON, type: 'npc', x: 1700, y: 1500 });
    await make(gm, { name: THUG, type: 'npc', x: 1800, y: 1500 });
    combatId = await gm.evaluate(async names => { const sc = game.scenes.active, c = await Combat.create({ scene: sc.id, active: true });
      const toks = names.map(n => sc.tokens.find(t => t.actor?.name === n));
      for (const t of toks) await t.update({ disposition: t.actor.type === 'npc' ? -1 : 1 });
      await c.createEmbeddedDocuments('Combatant', toks.map((t, i) => ({ actorId: t.actorId, tokenId: t.id, sceneId: sc.id, initiative: 20 - i })));
      await c.startCombat(); return c.id; }, [HERO, PAL, GOON, THUG]);
    for (const p of [player2.page, player3.page]) await p.waitForFunction(id => game.combat?.id === id && game.combat.combatants.size === 4, combatId);
    const surprise = async (page, name, dice) => {
      await faces(page, dice);
      await fireAndForget(page, `const c = game.combat.combatants.find(x => x.name === '${name}'); await game.sr3e.SR3EEdgesFlaws.surpriseTest(c.actor);`);
      const d = box(page, /Surprise Test/); await d.waitFor(); expect(await d.locator('#sr-su-tn').inputValue()).toBe('4'); await press(d.locator('button[data-action="roll"]'));
      await gm.waitForFunction(n => { const c = game.combat.combatants.find(x => x.name === n); return (game.combat.getFlag('The2ndChumming3e', 'surprise')?.people ?? []).some(p => p.cid === c.id); }, name);
    };
    await surprise(player2.page, HERO, [5, 5, 5]);
    await surprise(player3.page, PAL, [5]);
    await surprise(gm, GOON, [5, 5]);
    await surprise(gm, THUG, [5, 5]);
    const card = lastCard(gm, /Surprise — Combat Turn/); await expect.poll(async () => flat(await card.innerText())).toMatch(/__TEST Thug/);
    const said = flat(await card.innerText()); console.log('SURPRISE', said);
    expect(await gm.locator(`${CHAT_LOG} .sr-surprise-card`).count(), 'one card, rewritten').toBe(1);
    const tags = page => page.evaluate(() => { const o = {}; ui.combat.element.querySelectorAll('[data-combatant-id]').forEach(r => { o[game.combat.combatants.get(r.dataset.combatantId).name] = r.querySelector('.sr3e-surprise-tag')?.textContent ?? ''; }); return o; });
    const want = { [HERO]: '', [PAL]: 'Completely surprised', [GOON]: 'Surprised', [THUG]: 'Surprised' };
    await expect.poll(() => tags(gm)).toEqual(want); await expect.poll(() => tags(player2.page)).toEqual(want);
    expect(await gm.evaluate(() => !!ui.combat.element.querySelector('.sr3e-surprise-btn'))).toBe(true);
    expect(await player2.page.evaluate(() => !!ui.combat.element.querySelector('.sr3e-surprise-btn'))).toBe(false);

    const note = (a, b, fn = 'actionNote') => gm.evaluate(({ a, b, fn }) => { const f = n => game.combat.combatants.find(x => x.name === n).actor; return game.sr3e.SR3ESurprise[fn](f(a), f(b)); }, { a, b, fn });
    console.log('NOTES', await note(PAL, GOON), '|', await note(GOON, HERO), '|', await note(GOON, HERO, 'defenceNote'));
    expect(await note(HERO, GOON)).toBeNull(); expect(await note(GOON, PAL)).toBeNull(); expect(await note(GOON, HERO)).toBeTruthy(); expect(await note(PAL, HERO)).toBeTruthy();
    // The surprised one's soak card says it too.
    await gm.evaluate(async ({ g, h }) => { const f = n => game.combat.combatants.find(x => x.name === n).actor; const goon = f(g), hero = f(h);
      await goon._postSoakCard({ targetActorId: goon.uuid, attackerActorId: hero.id, stagedPower: 9, stagedLevel: 'M', isStun: false, rawDamage: '9M' }); }, { g: GOON, h: HERO });
    await expect(lastCard(gm, /Goon — Resist Damage/).locator('.sr-surprise-warn')).toBeAttached();

    // A surprised character's turn ends: his limits end. A new round clears the rest.
    await gm.evaluate(async n => { const i = game.combat.turns.findIndex(t => t.name === n); await game.combat.update({ turn: i }); await game.combat.nextTurn(); }, GOON);
    await expect.poll(async () => (await tags(gm))[GOON]).toBe('');
    // The GM's window clears it by hand.
    await gm.evaluate(() => { game.sr3e.SR3ESurprise.openWindow(game.combat); }); const w = box(gm, /Surprise — Combat Turn/); await w.waitFor(); await press(w.locator('button[data-action="clear"]'));
    await expect.poll(() => tags(player2.page)).toEqual({ [HERO]: '', [PAL]: '', [GOON]: '', [THUG]: '' });
  });

  test('typed dice are one player\'s choice; Shift swaps; Cancel posts nothing', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page;
    const a = await make(gm, { name: HERO, ownerUserName: 'Player2', x: 1500, y: 1500 });
    await page.evaluate(s => game.settings.set(s, 'physicalDice', true), SYSTEM);
    expect(await player3.page.evaluate(s => game.settings.get(s, 'physicalDice'), SYSTEM)).toBe(false);
    const roll = p => fireAndForget(p, `await game.actors.get('${a.id}').rollPool(6, 4, '__TEST typed');`);
    const count = () => gm.locator(`${CHAT_LOG} .message`, { hasText: '__TEST typed' }).count();
    await roll(page); let d = box(page, /Physical Dice/); await d.waitFor(); await press(d.locator('button[data-action="cancel"]')); await d.waitFor({ state: 'detached' });
    await page.waitForTimeout(800); expect(await count(), 'cancelled').toBe(0);
    await roll(page); d = box(page, /Physical Dice/); await d.waitFor(); await d.locator('#phys-successes').fill('3'); await press(d.locator('button[data-action="confirm"]'));
    await expect.poll(count).toBe(1); const said = flat(await lastCard(gm, '__TEST typed').innerText()); console.log('TYPED', said.slice(0, 200)); expect(said).toMatch(/3/);
    await roll(gm); await expect.poll(count, 'the GM rolls as before').toBe(2);
    // The sheet's own skill button, Shift held: this one rolls.
    await page.evaluate(async id => { const s = game.actors.get(id).sheet; await s.render({ force: true }); }, a.id);
    const die = page.locator('[data-action="rollAttr"]').first(); await die.waitFor({ state: 'attached' });
    const before = await gm.locator(`${CHAT_LOG} .message`).count();
    await die.evaluate(e => e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: true })));
    await expect.poll(async () => { const w = page.locator('.application.dialog, dialog[open]').last(); if (await w.count()) { expect(await w.innerText()).not.toMatch(/Physical Dice/); await press(w.locator('footer button').first()).catch(() => {}); } return gm.locator(`${CHAT_LOG} .message`).count(); }, { timeout: 20_000 }).toBeGreaterThan(before);
    await page.evaluate(id => game.actors.get(id).sheet.close(), a.id);
  });

  test('a blast is resisted on Impact armour, a shot on Ballistic (SR3 p.119)', async ({ janitor }) => {
    const gm = janitor.page;
    const a = await make(gm, { name: GOON, type: 'npc', x: 1700, y: 1500, items: [{ name: 'Test Jacket', type: 'armor', system: { ballistic: 5, impact: 3 } }] });
    await gm.evaluate(({ id, s }) => game.actors.get(id).items.getName('Test Jacket').setFlag(s, 'worn', true), { id: a.id, s: SYSTEM });
    const soak = async more => { await clearChatAll(gm); await gm.evaluate(async ({ id, more }) => { const x = game.actors.get(id); await x._postSoakCard({ targetActorId: id, stagedPower: 10, stagedLevel: 'S', isStun: false, rawDamage: '10S', ...more }); }, { id: a.id, more });
      const c = lastCard(gm, /Goon — Resist Damage/); await c.waitFor({ state: 'attached' });
      return { armour: await c.locator('.sr-soak-armor-type').inputValue(), tn: await c.locator('.sr-soak-tn').inputValue(), opts: flat(await c.locator('.sr-soak-armor-type').innerText()) }; };
    const blast = await soak({ areaBlast: true }), shot = await soak({}); console.log('SOAK', JSON.stringify({ blast, shot }));
    expect([blast.armour, blast.tn]).toEqual(['impact', '7']); expect([shot.armour, shot.tn]).toEqual(['ballistic', '5']);
  });

  test('a weapon focus on the astral: Charisma projecting, Strength perceiving (SR3 p.176)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const mage = { attributes: { ...attributes, magic: { base: 6 } }, astralMode: 'astral' };
    const id = (await make(gm, { name: HERO, ownerUserName: 'Player2', x: 1500, y: 1500, system: mage, items: [skill('Sorcery', 6, { linkedAttribute: 'willpower', category: 'Magical skills' }), skill('Edged Weapons', 4, { linkedAttribute: 'strength', category: 'Combat skills' }),
      { name: 'Test Focus Sword', type: 'melee', system: { damage: '(STR+3)M', category: 'EDG', reach: 1, ready: true, isFocus: true, focusForce: 2, focusActive: true }, flags: { [SYSTEM]: { bonded: true } } }] })).id;
    await make(gm, { name: PAL, x: 1600, y: 1500, system: mage, items: [skill('Sorcery', 4, { linkedAttribute: 'willpower', category: 'Magical skills' })] });
    const card = async () => { await fireAndForget(page, `await game.actors.get('${id}').rollAstralCombat();`); await selectTarget(page, PAL);
      const c = page.locator(`${CHAT_LOG} .message`).filter({ has: page.locator('[data-twocorner="astral"]') }).last();
      await expect.poll(async () => { if (await c.count()) return true; const d = page.locator('.application.dialog, dialog[open]').last(); if (await d.count()) await press(d.locator('footer button').first()).catch(() => {}); return false; }, { timeout: 30_000 }).toBe(true);
      return `${flat(await c.innerText())} DAMAGE ${(await c.locator('input').evaluateAll(l => l.map(i => i.value))).join(' ')}`; };
    const out = await card(); console.log('ASTRAL', out.slice(-120)); expect(out).toMatch(/9M/);
    await closeDialogs(page); await clearChatAll(gm); await gm.evaluate(i => game.actors.get(i).update({ 'system.astralMode': 'dual' }), id);
    await page.waitForFunction(i => game.actors.get(i).system.astralMode === 'dual', id);
    const dual = await card(); console.log('DUAL', dual.slice(-120)); expect(dual).toMatch(/7M/);
  });

  test('first aid counts the specialization; a patch meets a blood filter (SR3 pp.82, 129, 305)', async ({ janitor }) => {
    const gm = janitor.page;
    const medic = (await make(gm, { name: HERO, x: 1500, y: 1500, items: [skill('Biotech', 4, { specialisations: [{ name: 'First Aid', level: 2 }] })] })).id;
    const hurt = (await make(gm, { name: PAL, x: 1600, y: 1500, items: [{ name: 'Filter: Blood', type: 'cyberware', system: { rating: 2 } }] })).id;
    const got = await gm.evaluate(async ({ m, h }) => { const H = game.sr3e.SR3EHealing, a = game.actors.get(m), b = game.actors.get(h);
      return { spec: H.firstAidSkill(a), filter: H.bloodFilterRating?.(b), skill: a.items.find(i => i.type === 'skill').system }; }, { m: medic, h: hurt });
    console.log('HEAL', JSON.stringify(got).slice(0, 700));
    expect(got.filter).toBe(2);
    await gm.evaluate(id => game.actors.get(id).update({ 'system.wounds.physical.value': 3 }), hurt);
    await fireAndForget(gm, `await game.sr3e.SR3EHealing.setup(game.actors.get('${hurt}'), 'firstaid');`);
    const d = box(gm, /First aid/); await d.waitFor(); await d.locator('[data-f="medicId"]').selectOption(medic); await press(d.locator('footer button').first());
    const c = lastCard(gm, /First aid — /); await c.waitFor({ state: 'attached' }); const said = flat(await c.innerText()); console.log('AID', said.slice(0, 400));
    expect(said).toMatch(/First Aid specialisation 6/);
  });

  test('the import says what is over the creation limits, to the importer and GMs only (TODO 437)', async ({ janitor, player2 }) => {
    const gm = janitor.page;
    const base = JSON.parse(readFileSync(new URL('../fixtures/nullsheen-full-export.json', import.meta.url), 'utf8'));
    const json = { ...base, street_name: '__TEST Checked <b>', name: '', cgmethod: 'priorities', plevel: 2, race: 'Human', karma: 0, karmaPool: 1, karmaPoolBurned: 0, karmaSpent: 0, log: [], edges: [], flaws: [], cyberware: [], bioware: [], powers: [], spells: [], foci: [], vehicles: [],
      magical: false, adept: false, magicalChoice: 'None', magicalTradition: false, priorities: { Race: 'E', Magic: 'D', Attributes: 'B', Skills: 'B', Resources: 'C' },
      attributes: { Body: 6, Quickness: 6, Strength: 6, Charisma: 6, Intelligence: 6, Willpower: 6, Magic: 0 }, contacts: [], gear: [], weapons: [], chargenCash: 90000, cashSpent: 0, cash: 0 };
    await gm.waitForFunction(() => /creationCheck|CreationCheck/.test(game.macros.getName('Import Nullsheen 3e Character json')?.command ?? ''), null, { timeout: 60_000 });
    await fireAndForget(gm, 'await game.macros.getName(\'Import Nullsheen 3e Character json\').execute();');
    const area = gm.locator('#sr3json'); await area.fill(JSON.stringify(json));
    await press(gm.locator('.application.dialog').filter({ has: area }).getByRole('button', { name: /^import/i }));
    const c = lastCard(gm, /Creation check/); await c.waitFor({ state: 'attached', timeout: 60_000 }); const said = flat(await c.innerText()); console.log('CHECK', said.slice(0, 1200));
    expect(said).toMatch(/Over the limit/i); expect(said).toMatch(/Attribute Points: 36 spent, 27/); expect(said).toContain('Checked <b>');
    expect(await gm.evaluate(() => game.messages.contents.find(m => /Creation check/.test(m.content)).whisper.length)).toBeGreaterThan(0);
    expect(await player2.page.locator(`${CHAT_LOG} .message:visible`, { hasText: /Creation check/ }).count()).toBe(0);
  });
});
