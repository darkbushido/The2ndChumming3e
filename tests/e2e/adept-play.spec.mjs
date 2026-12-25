/**
 * An adept in ordinary play — what each Attribute chip and hover says (§ Attribute hover explanations, TODO 100; §47 TODO 213),
 * Improved Reflexes dropped from the pack (§72), and Quick Strike in the tracker (§40, TODO 78 — MitS p.151). Two browsers.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ADEPT = '__TEST Adept', FAST = '__TEST Fast', FASTER = '__TEST Faster';
const attributes = { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 4 }, charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };

test.describe('an adept in play', () => {
  test.describe.configure({ timeout: 280_000 });
  let created = [], combatId = null;
  test.beforeEach(async ({ janitor }) => { await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = []; combatId = null; });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await closeDialogs(player2.page, gm);
    if (combatId) await gm.evaluate(id => game.combats.get(id)?.delete(), combatId).catch(() => {});
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  /** Drag a pack entry onto the actor's open sheet, as a player would. */
  const drop = (page, pack, re) => page.evaluate(async ({ n, pack, re }) => {
    const p = game.packs.get(`The2ndChumming3e.${pack}`), entry = [...p.index].find(e => new RegExp(re).test(e.name)), a = game.actors.getName(n);
    if (!entry) return `no entry ${re}`;
    await a.sheet.render({ force: true });
    const before = new Set(a.items.map(i => i.id)), dt = new DataTransfer();
    dt.setData('text/plain', JSON.stringify({ type: 'Item', uuid: p.getUuid?.(entry._id) ?? `Compendium.${p.collection}.Item.${entry._id}` }));
    a.sheet.element.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
    for (let i = 0; i < 50; i++) { await new Promise(r => setTimeout(r, 200)); const it = a.items.find(x => !before.has(x.id)); if (it) return it.name; }
    return 'nothing arrived';
  }, { n: ADEPT, pack, re });

  test('the Attribute chips name their powers; Improved Reflexes from the pack; Combat Sense in the pool', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    created.push((await createTestActor(gm, { name: ADEPT, ownerUserName: 'Player2', x: 1500, y: 1700, system: { attributes, magicType: 'Adept' } })).id);
    await page.waitForFunction(n => game.actors.getName(n), ADEPT);
    const names = [];
    for (const re of ['^Imp\\. Physical Attr\\. ?\\(STR\\)', '^Imp\\. Reflexes', '^Combat Sense', '^Killing Hands.*Serious']) names.push(await drop(page, 'sr3e-sr3-adept-powers', re));
    console.log('DROPPED', JSON.stringify(names));
    expect(names[1]).toBe('Imp. Reflexes [1]');
    expect(names[3], 'no level on Killing Hands').toMatch(/^Killing Hands STR ?\(Serious\)$/);

    await page.evaluate(async ({ n, names }) => { const a = game.actors.getName(n), it = x => a.items.getName(x);
      await it(names[0]).update({ 'system.level': 3 }); await it(names[2]).update({ 'system.level': 3 });
      await a.update({ 'system.attributeBoost.quickness': { level: 2, turns: 4 } }); }, { n: ADEPT, names });
    const view = () => page.evaluate(async n => { const a = game.actors.getName(n), s = a.sheet; s._activeTab = 'attributes'; await s.render({ force: true });
      const tab = s.element.querySelector('.tab[data-tab="attributes"]'), chip = (k, c) => tab.querySelector(`[name="system.attributes.${k}.base"]`)?.closest('.attr-block')?.querySelector(c);
      const t = e => (e ? [e.textContent.trim(), e.title] : null);
      return { str: t(chip('strength', '.attr-adept')), qui: t(chip('quickness', '.attr-live')), titles: [...tab.querySelectorAll('[title]')].map(e => e.title).join('\n~\n'), rea: a.system.attributes.reaction.value, dice: a.system.derived.initiativeDice }; }, ADEPT);
    await expect.poll(async () => (await view()).str?.[0], { timeout: 15_000 }).toBe('3');
    let v = await view(); console.log('CHIPS', JSON.stringify([v.str, v.qui, v.rea, v.dice]));
    expect(v.str[1]).toMatch(/\+3 .*Imp\. Physical Attr\.\(STR\)\* 3$/);
    expect(v.qui[0]).toBe('2'); expect(v.qui[1]).toMatch(/Attribute Boost — 4 Combat Turns left/);
    expect(v.titles).toMatch(/Combat Sense \+3 \(SR3 p\.169\)/);
    const one = { rea: v.rea, dice: v.dice };

    // Wired Reflexes [1] beside it: only one of the two counts, and the hover says which was dropped.
    console.log('WIRED', await drop(page, 'sr3e-sr3-cyberware', '^Wired Reflexes'));
    await expect.poll(async () => (await view()).titles, { timeout: 15_000 }).toMatch(/not applied \(SR3 p\.169\)|SR3 p\.169/);
    v = await view(); console.log('BOTH', v.rea, v.dice, (v.titles.match(/^—.*$/gm) ?? []).join(' | '));
    expect(v.titles).toMatch(/—\s+(Wired Reflexes|Imp\. Reflexes)[^\n]*not applied/);
    expect({ rea: v.rea, dice: v.dice }, 'they do not add up').toEqual(one);

    // Level 3 picked on the power's own sheet: its cost and bonuses follow, and a Magic 2 adept is told.
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.attributes.magic.base': 2 }), ADEPT);
    await page.evaluate(async ({ n, r }) => { const i = game.actors.getName(n).items.getName(r); await i.sheet.render({ force: true });
      const sel = i.sheet.element.querySelector('.mod-rating-select'); sel.value = '3'; sel.dispatchEvent(new Event('change', { bubbles: true })); }, { n: ADEPT, r: names[1] });
    const reflex = () => page.evaluate(n => { const i = game.actors.getName(n).items.find(x => /^Imp\. Reflexes/.test(x.name)); return [i.name, i.system.powerCost, i.system.bonusRea, i.system.bonusInitDice]; }, ADEPT);
    await expect.poll(reflex, { timeout: 15_000 }).toEqual(['Imp. Reflexes [3]', 5, 6, 3]);
    const magic = await page.evaluate(async n => { const s = game.actors.getName(n).sheet; s._activeTab = 'magic'; await s.render({ force: true }); return s.element.querySelector('.tab[data-tab="magic"]').textContent.replace(/\s+/g, ' '); }, ADEPT);
    console.log('WARN', magic.match(/.{0,60}above.{0,160}/i)?.[0]);
    expect(magic).toMatch(/Imp\. Reflexes \[3\]/);
    v = await view(); expect([v.rea, v.dice], 'Reaction 5 + 6, 1 + 3 dice').toEqual([one.rea + 4, one.dice + 2]);
  });

  test('Quick Strike: first in the pass, once a Combat Turn, asked when wounded, only its owner sees it (MitS p.151)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    const QUICK = { name: 'Quick Strike', type: 'adeptpower', system: { powerCost: 3, level: 1 } };
    const list = [];
    for (const [i, s] of [{ name: ADEPT, ownerUserName: 'Player2', items: [QUICK] }, { name: FAST, items: [QUICK] }, { name: FASTER }].entries())
      { const a = await createTestActor(gm, { x: 1500 + i * 200, y: 1700, system: { attributes, magicType: 'Adept' }, ...s }); created.push(a.id); list.push(a); }
    combatId = await gm.evaluate(async l => { const sc = game.scenes.active, c = await Combat.create({ scene: sc.id, active: true });
      await c.createEmbeddedDocuments('Combatant', l.map((x, i) => ({ actorId: x.id, tokenId: x.tokenId, sceneId: sc.id, initiative: [15, 20, 25][i] }))); await c.startCombat(); return c.id; }, list);
    /** Who acts, each row's ⚡ as this client sees it (null: no button), the adept's initiative. */
    const look = p => p.evaluate(async ({ id, names }) => { const c = game.combats.get(id); if (!c?.started) return null;
      await ui.combat.render({ force: true }); await new Promise(r => setTimeout(r, 400));
      const bolt = n => { const cb = c.combatants.find(x => x.name === n), b = ui.combat.element.querySelector(`[data-combatant-id="${cb.id}"] .sr3e-quick-strike`); return b ? (b.disabled ? 'off' : 'on') : null; };
      const q = c.flags.The2ndChumming3e?.queue ?? [], at = c.flags.The2ndChumming3e?.queueIndex ?? 0;
      return { acts: c.combatant?.name, pass: q[at]?.pass, round: c.round, bolts: names.map(bolt), init: c.combatants.find(x => x.name === names[0]).initiative }; }, { id: combatId, names: [ADEPT, FAST, FASTER] });
    const press = () => page.evaluate(({ id, n }) => ui.combat.element.querySelector(`[data-combatant-id="${game.combats.get(id).combatants.find(x => x.name === n).id}"] .sr3e-quick-strike`).click(), { id: combatId, n: ADEPT });
    const next = async () => { await gm.evaluate(id => game.combats.get(id).nextTurn(), combatId); return look(gm); };

    await expect.poll(async () => (await look(page))?.acts, { timeout: 20_000 }).toBe(FASTER);
    const start = await look(page); console.log('START', JSON.stringify(start), 'GM', JSON.stringify((await look(gm)).bolts));
    expect(start.bolts, 'the player sees only their own').toEqual(['on', null, null]);
    expect((await look(gm)).bolts).toEqual(['on', 'on', null]);

    await press();
    await expect.poll(async () => (await look(page)).acts, { timeout: 15_000 }).toBe(ADEPT);
    const struck = await look(page); expect(struck.init).toBe(start.init); expect(struck.bolts[0]).toBe('off');
    await expect.poll(() => page.evaluate(() => game.messages.contents.at(-1)?.content.replace(/<[^>]+>|\s+/g, ' ')), { timeout: 10_000 }).toMatch(/Quick Strike — __TEST Adept.*Initiative Pass 1/);

    const order = []; let s = struck;
    for (let i = 0; i < 12 && s.round === struck.round; i++) { s = await next(); if (s.round === struck.round) { order.push(`${s.pass}:${s.acts}`); expect(s.bolts[0], 'spent for the round').toBe('off'); } }
    console.log('ORDER', order.join(', '));
    expect(order.filter(x => x.startsWith('1:'))).toEqual([`1:${FASTER}`, `1:${FAST}`]);

    // A new Combat Turn, and a Light wound: it asks first.
    await gm.evaluate(async ({ id, n }) => { const c = game.combats.get(id); await game.actors.getName(n).update({ 'system.wounds.physical.value': 1 });
      for (const [k, v] of [[n, 15], ['__TEST Fast', 20], ['__TEST Faster', 25]]) await c.setInitiative(c.combatants.find(x => x.name === k).id, v);
      await c.rebuildQueue?.({ resetIndex: true }); }, { id: combatId, n: ADEPT });
    await expect.poll(async () => (await look(page)).bolts[0], { timeout: 15_000 }).toBe('on');
    console.log('ROUND2', JSON.stringify(await look(page)));
    const before = (await look(page)).acts;
    await press();
    const ask = page.locator('.application.dialog, dialog[open]').filter({ hasText: /injury modifier/ }).last();
    await ask.waitFor({ timeout: 15_000 });
    expect((await look(page)).acts, 'nothing until answered').toBe(before);
    await ask.getByRole('button', { name: /yes/i }).click();
    await expect.poll(async () => (await look(page)).acts, { timeout: 15_000 }).toBe(ADEPT);

    // Pain Resistance [1] cancels a Light wound: no question (SR3 p.170).
    await gm.evaluate(async ({ id, n }) => { const c = game.combats.get(id), a = game.actors.getName(n), was = c.round; await a.createEmbeddedDocuments('Item', [{ name: 'Pain Resistance', type: 'adeptpower', system: { powerCost: 0.5, hasLevels: true, level: 1 } }]);
      for (let i = 0; i < 12 && c.round === was; i++) await c.nextTurn();
      for (const [k, v] of [[n, 15], ['__TEST Fast', 20], ['__TEST Faster', 25]]) await c.setInitiative(c.combatants.find(x => x.name === k).id, v);
      await c.rebuildQueue?.({ resetIndex: true }); }, { id: combatId, n: ADEPT });
    await expect.poll(async () => { const l = await look(page); return [l.bolts[0], l.acts]; }, { timeout: 15_000 }).toEqual(['on', FASTER]);
    expect(await page.evaluate(n => { const s = game.actors.getName(n).system; return [s.wounds.physical.value, s.woundMod || 0]; }, ADEPT)).toEqual([1, 0]);
    await press();
    await expect.poll(async () => (await look(page)).acts, { timeout: 15_000 }).toBe(ADEPT);
    expect(await ask.count(), 'not asked').toBe(0);
  });
});
