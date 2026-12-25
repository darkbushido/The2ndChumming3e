/**
 * Heal drains at the patient's wound level, a poison's level is asked for, Aptitude counts on a spell, and an empty gun is no second gun.
 * Found 2026-12-24 playing real characters. SR3 pp.112, 178, 193-194; SRComp p.18. Player2 acts, the janitor is GM.
 */
import { test, expect } from './fixtures.mjs';
import { fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, clickCardButton, CHAT_LOG, SYSTEM } from './foundry.mjs';

const MAGE = '__TEST Medic', HURT = '__TEST Patient';
const flat = s => s.replace(/\s+/g, ' ').trim();
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const ok = d => d.locator('button[data-action="confirm"], button[data-action="cast"]').last().evaluate(e => e.click());

test.describe('healing spells and the gun in the other hand', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
    const attributes = { body: { base: 4 }, quickness: { base: 5 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 6 }, magic: { base: 6 } };
    const spell = (name, drain, target) => ({ name, type: 'spell', system: { category: 'Health', type: 'M', target, duration: 'Permanent', range: 'T', drain, force: 4 } });
    const gun = (name, loadedRounds) => ({ name, type: 'firearm', system: { category: 'HPist', damage: '9M', fireModes: 'SA', mode: 'SA', ammunition: '10(c)', loadedRounds, ready: true } });
    for (const o of [
      { name: MAGE, ownerUserName: 'Player2', x: 1500, y: 1700, system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic' }, items: [
        { name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower', category: 'Magical skills' } }, { name: 'Pistols', type: 'skill', system: { rating: 4, linkedAttribute: 'quickness', category: 'Combat skills' } },
        { name: 'Aptitude', type: 'edgeflaw', system: { key: 'aptitude', points: 4, target: 'Sorcery' } }, spell('Heal', '(DL)', '10-Essence'), spell('Antidote', '(TOX DL)', '4'), spell('Treat', '-1(DL)', '10-Essence'), spell('Nutrition', '+1(M)', '4'),
        { name: 'Conjuring', type: 'skill', system: { rating: 5, linkedAttribute: 'willpower', category: 'Magical skills' } }, gun('Test Gun A', 10), gun('Test Gun B', 0)] },
      { name: HURT, x: 1600, y: 1700, system: { attributes } }]) created.push((await createTestActor(gm, o)).id);
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.wounds.physical.value': 3 }), HURT);
    await gm.evaluate(async n => { const a = game.actors.getName(n); await a.updateEmbeddedDocuments('Item', a.items.filter(i => i.type === 'firearm').map(i => ({ _id: i.id, 'system.ready': true, 'system.loadedRounds': i.name.endsWith('A') ? 10 : 0 }))); }, MAGE);
    await player2.page.waitForFunction(n => game.actors.getName(n)?.system.wounds.physical.value === 3, HURT);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'always'), SYSTEM);
    await closeDialogs(player2.page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  /** Cast, answering every window; `level` picks the Drain Level. Returns what that picker offered and the Drain card's words. */
  const cast = async (page, name, level) => {
    await fireAndForget(page, `await game.actors.getName('${MAGE}').items.getName('${name}').rollSpell();`);
    const first = box(page, new RegExp(`Cast ${name}`)); await first.waitFor();
    const pick = first.locator('#spell-drain-level'), offered = await pick.locator('option').evaluateAll(o => o.map(e => e.value));
    if (level) await pick.selectOption(level);
    await ok(first); await selectTarget(page, HURT);
    const casting = page.locator(`${CHAT_LOG} .message`, { hasText: new RegExp(`${name} \\[F4\\]`) }).last();
    await expect.poll(async () => { if (await casting.count()) return true;
      const d = page.locator('.application.dialog, dialog[open]').last(); if (await d.count()) await ok(d).catch(() => {}); return false; }, { timeout: 30_000 }).toBe(true);
    const text = flat(await casting.innerText());
    await clickCardButton(page, '.message', '.sr-drain-btn');
    const drain = page.locator(`${CHAT_LOG} .message`, { hasText: `Resist Drain Drain:` }).last(), later = page.locator(`${CHAT_LOG} .message`, { hasText: `Resist Drain` }).last();
    await expect.poll(async () => flat(await later.innerText())).toMatch(/Drain: [LMSD] Stun/);
    return { offered, text, drain: flat(await (await drain.count() ? drain : later).innerText()) };
  };

  test('Heal on a Moderate wound drains M; Antidote asks; an empty gun is not offered', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    const heal = await cast(page, 'Heal'); console.log('HEAL', heal.offered, heal.text.slice(0, 160), '|', heal.drain.slice(0, 120));
    expect(heal.offered, 'the wound by default, any level by hand').toEqual(['', 'L', 'M', 'S', 'D']);
    expect(heal.text).toMatch(/Aptitude −1/); expect(heal.drain).toMatch(/Drain: M Stun/);
    if (/Set aside successes/.test(heal.text)) expect(heal.text).toMatch(/Permanent after 10 Combat Turns sustained \(M Drain\)/);
    await clearChatAll(gm);
    const own = await cast(page, 'Heal', 'D'); expect(own.drain, 'chosen by hand').toMatch(/Drain: D Stun/);
    await clearChatAll(gm);
    const anti = await cast(page, 'Antidote', 'S'); expect(anti.offered, 'nothing on the sheet says it').toEqual(['L', 'M', 'S', 'D']); expect(anti.drain).toMatch(/Drain: S Stun/);

    await closeDialogs(page); await clearChatAll(gm);
    const mode = async () => { await fireAndForget(page, `await game.actors.getName('${MAGE}').items.getName('Test Gun A').rollWeapon();`); await selectTarget(page, HURT);
      const d = box(page, /Fire Mode/); await d.waitFor(); const n = await d.locator('#sr-pair').count(); await closeDialogs(page); return n; };
    expect(await mode(), 'the other gun is empty').toBe(0);
    await gm.evaluate(n => game.actors.getName(n).items.getName('Test Gun B').update({ 'system.loadedRounds': 10 }), MAGE);
    await page.waitForFunction(n => game.actors.getName(n).items.getName('Test Gun B').system.loadedRounds === 10, MAGE);
    expect(await mode(), 'loaded: Fire both').toBe(1);
  });

  test('Treat takes half the time, "+1(M)" is Moderate; the Edges follow Conjuring and Incompetence', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await page.evaluate(() => { window.__random = Math.random; Math.random = function () { return (new Error().stack ?? '').includes('_rollWave') ? 0.9 : window.__random.call(Math); }; });   // sixes: every spell takes effect
    try {
      const edge = (key, name, target) => gm.evaluate(async ({ n, key, name, target }) => { const i = game.actors.getName(n).items.find(x => x.type === 'edgeflaw'); await i.update({ name, 'system.key': key, 'system.target': target }); }, { n: MAGE, key, name, target });
      await gm.evaluate(n => game.actors.getName(n).update({ 'system.wounds.physical.value': 1 }), HURT);
      await page.waitForFunction(n => game.actors.getName(n).system.wounds.physical.value === 1, HURT);
      await edge('incompetence', 'Incompetence', 'Sorcery'); await page.waitForFunction(n => game.actors.getName(n).items.getName('Incompetence'), MAGE);
      const treat = await cast(page, 'Treat'); console.log('TREAT', treat.text.slice(0, 900), '|', treat.drain.slice(0, 130));
      expect(treat.text).toMatch(/Incompetence \+1/); expect(treat.drain).toMatch(/Drain: L Stun/);
      expect(treat.text).toMatch(/Permanent after 2 Combat Turns sustained \(L Drain, half the time for Treat/);
      await clearChatAll(gm);
      const food = await cast(page, 'Nutrition'); expect(food.offered, 'its own level, nothing to ask').toEqual([]);
      expect(food.text).toMatch(/Permanent after 10 Combat Turns sustained \(M Drain\)/); expect(food.drain).toMatch(/Drain: M Stun/);

      await closeDialogs(page); await clearChatAll(gm);
      await edge('aptitude', 'Aptitude', 'Conjuring'); await page.waitForFunction(n => game.actors.getName(n).items.getName('Aptitude'), MAGE);
      await fireAndForget(page, `await game.sr3e.SR3ESpiritSummoning.openSummonDialog(game.actors.getName('${MAGE}'), 'fire_elemental');`);
      const card = page.locator(`${CHAT_LOG} .message`, { hasText: /Conjure .*Fire Elemental/ }).last();
      await expect.poll(async () => { if (await card.count()) return true; const d = page.locator('.application.dialog, dialog[open]').last(); if (await d.count()) await ok(d).catch(() => {}); return false; }, { timeout: 30_000 }).toBe(true);
      const conj = flat(await card.innerText()); console.log('CONJURE', conj.slice(0, 240)); expect(conj).toMatch(/Aptitude −1/);

      // …and on a banishing.
      await closeDialogs(page, gm); await clearChatAll(gm);
      const [combatId, spirit] = await gm.evaluate(async n => { const sc = game.scenes.active, c = await Combat.create({ scene: sc.id, active: true }), t = sc.tokens.find(x => x.actor?.name === n);
        await c.createEmbeddedDocuments('Combatant', [{ actorId: t.actorId, tokenId: t.id, sceneId: sc.id, initiative: 20 }]); await c.startCombat();
        const s = await game.sr3e.SR3EQuery.asGM('sr3e.spirit.summon', { conjurerRef: null, spiritTypeKey: 'earth_elemental', force: 4, services: 1, flesh: null, insectSkill: '', combatId: c.id }); return [c.id, s.id]; }, MAGE);
      created.push(spirit);
      try {
        await page.waitForFunction(({ c, s }) => game.combat?.id === c && game.combat.combatants.some(x => x.actorId === s), { c: combatId, s: spirit });
        await fireAndForget(page, `await game.actors.getName('${MAGE}').rollBanish();`);
        const d = box(page, /Banish /i); await d.waitFor(); await d.getByRole('button', { name: /roll banish/i }).evaluate(e => e.click());
        const out = page.locator(`${CHAT_LOG} .message`, { hasText: /Banish .*dice vs TN/s }).last();
        await out.waitFor(); const said = flat(await out.innerText()); console.log('BANISH', said.slice(0, 240));
        expect(said).toMatch(/Aptitude −1/); expect(said, 'Force 4, less 1').toMatch(/dice vs TN 3/);
      } finally { await gm.evaluate(id => game.combats.get(id)?.delete(), combatId); }
    } finally { await page.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; }).catch(() => {}); }
  });
});
