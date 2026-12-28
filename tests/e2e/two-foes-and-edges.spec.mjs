/**
 * One fighter, two opponents in a Combat Phase — LIVE-CHECKS.md §40 (SR3 p.122) — and Edges and Flaws where they are read: every
 * compendium entry's own sheet, the disease and toxin dice on Body (§203, §206; SRComp pp.20-21). Two browsers.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ONE = '__TEST Brawler', A = '__TEST Foe A', B = '__TEST Foe B';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const flat = s => s.replace(/\s+/g, ' ').trim();
const attributes = { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 5 }, charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 5 } };

test.describe('two opponents, and the Edges', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [], combatId = null;
  test.beforeEach(async ({ janitor, player2 }) => { for (const p of [janitor.page, player2.page]) p.setDefaultTimeout(20_000); await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = []; combatId = null; });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await closeDialogs(player2.page, gm);
    if (combatId) await gm.evaluate(id => game.combats.get(id)?.delete(), combatId).catch(() => {});
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  test('punch one, then the other: +2 for the second, none for the first again, fresh next phase (SR3 p.122)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page, list = [];
    for (const [i, o] of [{ name: ONE, ownerUserName: 'Player2' }, { name: A }, { name: B }].entries())
      { const a = await createTestActor(gm, { x: 1500 + (i === 1 ? 100 : 0), y: 1700 + (i === 2 ? 100 : 0), system: { attributes }, items: [{ name: 'Unarmed Combat', type: 'skill', system: { rating: 6, linkedAttribute: 'strength', category: 'Combat skills' } }], ...o }); created.push(a.id); list.push(a); }
    combatId = await gm.evaluate(async l => { const sc = game.scenes.active, c = await Combat.create({ scene: sc.id, active: true });
      await c.createEmbeddedDocuments('Combatant', l.map((x, i) => ({ actorId: x.id, tokenId: x.tokenId, sceneId: sc.id, initiative: 25 - i * 5 }))); await c.startCombat(); return c.id; }, list);
    await page.waitForFunction(id => game.combat?.id === id && game.combat.started, combatId);
    const titles = p => p.locator('.application.dialog, dialog[open]').evaluateAll(l => l.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 160)));
    const punch = async whom => {
      await clearChatAll(gm); await closeDialogs(page, gm);
      await fireAndForget(page, `const a = game.actors.getName('${ONE}'); await game.sr3e.SR3EItem.rollMeleeAttack(a, game.sr3e.SR3EItem._unarmedWeapon(a));`);
      await selectTarget(page, whom);
      const d = titled(page, /Called Shot/i), w = titled(gm, /^GM — .* vs /);
      await expect(async () => { if (await d.isVisible()) await d.getByRole('button', { name: /confirm/i }).click(); expect(await w.isVisible(), JSON.stringify([await titles(page), await titles(gm)])).toBe(true); }).toPass({ timeout: 30_000, intervals: [500] });
      const out = { multi: Number(await w.locator('#gmm-multi').inputValue()), tn: Number(await w.locator('#gmm-atk-tn').inputValue()) };
      await w.locator('button').filter({ hasText: /set|confirm|roll/i }).last().click();
      await page.waitForFunction(({ n, t }) => { const id = canvas.scene?.tokens.find(x => x.name === t || x.actor?.name === t)?.id; return JSON.stringify(game.actors.getName(n).system.targetsThisPhase).includes(id ?? '-'); }, { n: ONE, t: whom });
      return out;
    };
    const first = await punch(A), second = await punch(B), again = await punch(A);
    console.log('PUNCH', JSON.stringify([first, second, again]));
    expect(first.multi).toBe(0); expect(second).toEqual({ multi: 1, tn: first.tn + 2 }); expect(again).toEqual(first);
    // Its next phase is a new one.
    await closeDialogs(page, gm);
    await gm.evaluate(async ({ id, n }) => { const c = game.combats.get(id); for (let i = 0; i < 6; i++) { await c.nextTurn(); if (c.combatant?.name === n) break; } }, { id: combatId, n: ONE });
    await page.waitForFunction(({ id, n }) => game.combats.get(id).combatant?.name === n, { id: combatId, n: ONE });
    expect((await punch(B)).multi, 'a new Combat Phase').toBe(0);
  });

  test("every Edge and Flaw opens its sheet and says what it does; the disease and toxin dice on Body (SRComp pp.20-21)", async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    const all = await gm.evaluate(async () => { const out = [];
      for (const p of ['sr3e-comp-edges-flaws', 'sr3e-cc-edges-flaws']) for (const d of await game.packs.get(`The2ndChumming3e.${p}`).getDocuments()) {
        try { const i = new Item.implementation({ ...d.toObject(), _id: foundry.utils.randomID() }), s = i.sheet; await s.render({ force: true });
          out.push([d.name, (s.element.textContent.match(/(⚙ The system applies|📝 Sheet only: [^.]+)/) ?? [''])[0], d.system.points, /SRComp p|CC p/.test(d.system.description ?? '')]); await s.close({ animate: false }); } catch (e) { out.push([d.name, `ERROR ${e.message}`]); } }
      return out; });
    const mine = all.filter(x => /Exceptional Attribute|Vehicle Empathy|Sense of Direction|Spirit Affinity|Simsense Vertigo|Bio-Rejection|Jack Itch|Astral Impression|High Places|Extra Contact/i.test(x[0]));
    console.log('EDGES', all.length, JSON.stringify(mine));
    expect(all.length).toBe(104); expect(all.filter(x => !x[1] || /ERROR/.test(x[1]) || !x[2] || !x[3]).map(x => x.join(' | '))).toEqual([]);

    created.push((await createTestActor(gm, { name: ONE, ownerUserName: 'Player2', x: 1500, y: 1700, system: { attributes } })).id);
    await page.waitForFunction(n => game.actors.getName(n), ONE);
    const give = async re => { await gm.evaluate(async ({ n, re }) => { const a = game.actors.getName(n); await a.deleteEmbeddedDocuments('Item', a.items.filter(i => i.type === 'edgeflaw').map(i => i.id));
      const d = (await game.packs.get('The2ndChumming3e.sr3e-comp-edges-flaws').getDocuments()).find(x => new RegExp(re, 'i').test(x.name)); await a.createEmbeddedDocuments('Item', [d.toObject()]); }, { n: ONE, re }); await page.waitForFunction(({ n, re }) => game.actors.getName(n).items.some(i => new RegExp(re, 'i').test(i.name)), { n: ONE, re }); };
    /** Roll Body from the sheet; the box's words, the pool before and after ticking it, the card's label. */
    const body = async () => {
      await closeDialogs(page); await clearChatAll(gm);
      await fireAndForget(page, `const s = game.actors.getName('${ONE}').sheet; await s.constructor._onRollAttr.call(s, { shiftKey: false }, { dataset: { attr: 'body' } });`);
      const d = titled(page, /^\s*Roll Options/); await d.waitFor();
      const box = d.locator('#sr-toxin'), pool = d.locator('#sr-pool'), before = Number(await pool.inputValue()), said = flat(await d.locator('#sr-toxin-row').innerText()), ticked = await box.isChecked();
      await box.check(); const after = Number(await pool.inputValue());
      await d.locator('button').filter({ hasText: /roll|confirm/i }).last().click();
      const card = page.locator(`${CHAT_LOG} .message`, { hasText: /resisting disease or toxin/ }).last(); await card.waitFor();
      return { said, ticked, before, after, card: flat(await card.innerText()).slice(0, 120) };
    };
    await give('^Resistance to Pathogens'); const good = await body(); console.log('PATHOGENS', JSON.stringify(good));
    expect(good.said).toMatch(/Pathogens.*disease only/i); expect([good.ticked, good.before, good.after]).toEqual([false, 5, 6]); expect(good.card).toMatch(/\(\+1\)/);
    await give('^Weak Immune System'); const bad = await body(); console.log('WEAK', JSON.stringify(bad));
    expect(bad.said).toMatch(/Weak Immune System/); expect([bad.ticked, bad.before, bad.after]).toEqual([false, 5, 4]); expect(bad.card).toMatch(/\((−|-)1\)/);

    // Resistance to Toxins on a drug's own resistance card.
    await give('^Resistance to Toxins'); await clearChatAll(gm);
    await fireAndForget(page, `const { SR3EDrugs } = await import('/systems/The2ndChumming3e/scripts/SR3EDrugs.js'); const a = game.actors.getName('${ONE}'); await SR3EDrugs.act(null, { act: 'resist', ownerId: a.id, key: '', damage: '6S Stun', what: 'Jazz' });`);
    const soak = page.locator(`${CHAT_LOG} .message`, { hasText: /Incoming:/ }).last(); await soak.waitFor(); const t = flat(await soak.innerText()); console.log('TOXIN', t.slice(0, 400));
    expect(t).toMatch(/Resistance to Toxins \+1/); expect(await soak.locator('.sr-soak-body').inputValue()).toBe('6');

    // Spike Resistance on a dump shock, resisted with Willpower.
    await give('^Spike Resistance'); await clearChatAll(gm);
    await fireAndForget(page, `const a = game.actors.getName('${ONE}'); await a._postSoakCard({ stagedPower: 6, stagedLevel: 'S', isStun: true, rawDamage: '6S Stun', targetActorId: a.id, resistAttr: 'willpower', noArmor: true, noArmorNote: 'Dump shock — no armour applies' });`);
    await expect.poll(async () => flat(await soak.innerText()), { timeout: 15_000 }).toMatch(/Dump shock.*Spike Resistance \+\d Willpower \(SRComp p\.25\)/);
    console.log('SPIKE', flat(await soak.innerText()).slice(0, 260));
  });
});
