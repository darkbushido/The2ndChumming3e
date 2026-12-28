/**
 * A materialized spirit's own attack — LIVE-CHECKS.md §242 (SR3 pp.264-267): Reaction dice, Combat Pool, the printed Damage Code and Reach, on both
 * corners of the card; an air elemental has powers only. The spirits are made as the summoning makes them; the summoning roll is not played.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, selectTarget, answerDialog, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAN = '__TEST Spirit Foe';
const flat = s => s.replace(/\s+/g, ' ').trim();

test.describe("a spirit's own attack", () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [];
  test.beforeEach(async ({ janitor }) => { janitor.page.setDefaultTimeout(20_000); await closeDialogs(janitor.page); await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = []; });
  test.afterEach(async ({ janitor }) => { await closeDialogs(janitor.page); await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page); });

  /** The actor the summoning would make, with a token on the scene. */
  const spirit = async (gm, key, force, x) => {
    const r = await gm.evaluate(async ({ key, force, x }) => {
      const S = game.sr3e.SR3ESpiritSummoning, types = (await import('/systems/The2ndChumming3e/scripts/documents/SR3ESpiritSummoning.js')).SPIRIT_TYPES;
      const a = await S._createSpiritActor(null, types[key], force, 2);
      await a.update({ name: `__TEST ${types[key].label}` });
      const t = await a.getTokenDocument({ x, y: 1200, name: a.name }); await game.scenes.active.createEmbeddedDocuments('Token', [t.toObject()]);
      await a.sheet.render({ force: true });
      return { id: a.id, name: a.name, reaction: a.system.attributes.reaction.value, pool: a.system.derived.combatPool ?? null };
    }, { key, force, x });
    created.push(r.id); return r;
  };
  const row = (gm, id) => gm.evaluate(i => game.actors.get(i).sheet.element.querySelector('[data-action="rollUnarmed"]').closest('.item-row').textContent.replace(/\s+/g, ' ').trim(), id);
  const exchange = async (gm, start, target) => {
    await clearChatAll(gm); await start(); await selectTarget(gm, target);
    await answerDialog(gm, /Called Shot/i, /confirm/i);
    const w = gm.locator('.application.dialog, dialog[open]').filter({ has: gm.locator('.window-title', { hasText: /^GM — / }) }).first();
    await w.waitFor(); const text = flat(await w.evaluate(e => e.textContent));
    expect(await gm.locator('.window-title', { hasText: /Defaulting/ }).count(), 'nobody is asked to default').toBe(0);
    await w.locator('.form-footer button').filter({ hasNotText: /cancel/i }).first().click();
    const c = gm.locator(`${CHAT_LOG} .message`).filter({ has: gm.locator('.sr-corner-submit-btn') }).last(); await c.waitFor({ state: 'attached' });
    return { gm: text, card: flat(await c.evaluate(e => `${e.textContent} INPUTS ${[...e.querySelectorAll('input')].map(i => i.value).join(' , ')}`)) };
  };

  test('attacks and defends with Reaction and its printed Damage Code; air has powers only', async ({ janitor }) => {
    const gm = janitor.page;
    created.push((await createTestActor(gm, { name: MAN, type: 'npc', x: 1000, y: 1200, items: [{ name: 'Unarmed Combat', type: 'skill', system: { rating: 4, category: 'Combat skills', linkedAttribute: 'strength' } }] })).id);
    const earth = await spirit(gm, 'earth_elemental', 4, 1100);
    console.log('EARTH', JSON.stringify(earth), await row(gm, earth.id));
    expect(earth.reaction).toBe(2); expect(await row(gm, earth.id)).toMatch(/Natural attack.*8S.*Reach 1/);

    let r = await exchange(gm, () => gm.evaluate(i => { game.actors.get(i).sheet.element.querySelector('[data-action="rollUnarmed"]').click(); }, earth.id), MAN);
    console.log('ATTACK', r.card); console.log('GMWINDOW', r.gm);
    expect(r.card).toMatch(/Reaction \(spirit/); expect(r.card).toMatch(/8S/); expect(r.card).not.toMatch(/8S Stun/);
    await closeDialogs(gm);

    r = await exchange(gm, () => fireAndForget(gm, `const I = game.sr3e.SR3EItem, a = game.actors.getName(${JSON.stringify(MAN)}); await I.rollMeleeAttack(a, I._unarmedWeapon(a));`), earth.name);
    console.log('DEFEND', r.card); expect(r.card).toMatch(/Reaction \(spirit/); expect(r.card).toMatch(/8S/);
    await closeDialogs(gm);

    const air = await spirit(gm, 'air_elemental', 4, 900); const line = await row(gm, air.id); console.log('AIRROW', line); expect(line).toMatch(/powers only/);
    await gm.evaluate(() => { window.__w = []; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...x) { window.__w.push(m); return o.call(this, m, ...x); }; });
    await gm.evaluate(i => { game.actors.get(i).sheet.element.querySelector('[data-action="rollUnarmed"]').click(); }, air.id);
    await expect.poll(() => gm.evaluate(() => window.__w.join(' | '))).toMatch(/only powers/);
    await gm.locator('.window-title', { hasText: /Select Target/i }).first().waitFor();
  });
});
