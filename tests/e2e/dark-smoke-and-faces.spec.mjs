/**
 * Smoke in the dark and a contact met with no portraits - LIVE-CHECKS.md §105b (SR3 p.112: the worse of the light and the smoke is offered) and
 * *Meet the contact* (no portrait module active). The cloud is laid by the function a smoke grenade's own card calls; the throw is in clouds-and-launchers.
 */
import { test, expect } from './fixtures.mjs';
import { SYSTEM, fireAndForget, selectTarget, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const SCENE = '__TEST Dark Scene', HUMAN = '__TEST Dark Human', TROLL = '__TEST Dark Troll', FOE = '__TEST Dark Foe';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());

test.describe('smoke in the dark; no portraits', () => {
  test.describe.configure({ timeout: 200_000 });
  let gm, ids = [], prev = null, was = null;
  test.beforeEach(async ({ janitor }) => { gm = janitor.page; gm.setDefaultTimeout(15_000); await closeDialogs(gm); await clearChatAll(gm); await sweepTestActors(gm); ids = []; prev = null;
    was = await gm.evaluate(s => game.settings.get(s, 'gmApprovesTN'), SYSTEM); });
  test.afterEach(async () => {
    await closeDialogs(gm);
    await gm.evaluate(async ({ s, was, prev, SCENE }) => { await game.settings.set(s, 'gmApprovesTN', was); if (prev) await game.scenes.get(prev)?.view(); await game.scenes.getName(SCENE)?.delete(); }, { s: SYSTEM, was, prev, SCENE });
    await deleteActors(gm, ids); await sweepTestActors(gm); await clearChatAll(gm);
  });

  test('the worse of the light and the smoke is what the GM\'s window offers (SR3 p.112)', async () => {
    const r = await gm.evaluate(async ({ SCENE, HUMAN, TROLL, FOE, s }) => {
      await game.scenes.getName(SCENE)?.delete(); await game.settings.set(s, 'gmApprovesTN', 'always');
      const scene = await Scene.create({ name: SCENE, width: 3000, height: 1500, padding: 0, grid: { type: 1, size: 100, distance: 1, units: 'm' }, tokenVision: true, environment: { darknessLevel: 1, globalLight: { enabled: false } } });
      const v = n => ({ base: n }), attributes = { body: v(5), quickness: v(6), strength: v(4), charisma: v(3), intelligence: v(5), willpower: v(4) }, out = [];
      for (const [name, metatype, x] of [[HUMAN, 'human', 300], [TROLL, 'troll', 300], [FOE, 'human', 700]]) {
        const a = await Actor.create({ name, type: 'npc', system: { attributes, metatype } });
        await a.createEmbeddedDocuments('Item', [{ name: 'Pistols', type: 'skill', system: { rating: 6, linkedAttribute: 'quickness' } }, { name: 'Test Pistol', type: 'firearm', system: { category: 'HPist', damage: '9M', ammunition: '6(cy)', modes: 'SA', loadedRounds: 6 } }]);
        await a.items.getName('Test Pistol').update({ 'system.ready': true });
        await scene.createEmbeddedDocuments('Token', [(await a.getTokenDocument({ x, y: name === TROLL ? 900 : 500 })).toObject()]); out.push(a.id);
      }
      const prev = canvas.scene?.id; await scene.view(); return { ids: out, prev };
    }, { SCENE, HUMAN, TROLL, FOE, s: SYSTEM });
    ids = r.ids; prev = r.prev; await gm.waitForFunction(n => canvas.ready && canvas.scene?.name === n, SCENE);

    const smoke = kind => gm.evaluate(async kind => { const sc = canvas.scene; await sc.deleteEmbeddedDocuments('Region', sc.regions.map(x => x.id)); await new Promise(z => setTimeout(z, 900));   // a cloud's Region takes its Drawing with it
      if (kind) await game.sr3e.SR3EActor._drawBlastArea({ x: 750, y: 550 }, 1.5, { name: 'Smoke', kind }); }, kind);
    const light = dim => gm.evaluate(async dim => { const sc = canvas.scene; await sc.deleteEmbeddedDocuments('AmbientLight', sc.lights.map(x => x.id)); if (dim) await sc.createEmbeddedDocuments('AmbientLight', [{ x: 750, y: 550, config: { dim: 4, bright: 0 } }]); await new Promise(z => setTimeout(z, 800)); }, dim);
    const offered = async who => {
      await fireAndForget(gm, `await game.actors.get('${who}').items.getName('Test Pistol').rollWeapon();`); await selectTarget(gm, FOE);
      const w = gm.locator('.application.dialog, dialog[open]').filter({ has: gm.locator('.sr-gm-vis-cond') }).last();
      for (let k = 0; k < 40 && !(await w.isVisible()); k++) { const d = gm.locator('.application.dialog, dialog[open]').last(); if (await d.isVisible().catch(() => false) && !(await w.isVisible())) await press(d.locator('footer button').first()).catch(() => {}); await gm.waitForTimeout(400); }
      await w.waitFor(); const out = { cond: await w.locator('.sr-gm-vis-cond').inputValue(), eyes: flat(await w.locator('.sr-gm-vis-type').evaluate(s => s.selectedOptions[0].textContent)), text: flat(await w.innerText()) };
      await closeDialogs(gm); await clearChatAll(gm); return out;
    };
    const [human, troll] = ids, seen = {};
    await smoke(null); await light(false); seen.dark = await offered(human);
    await smoke('smoke'); seen.darkSmoke = await offered(human);
    await light(true); await smoke(null); seen.dim = await offered(human);
    await smoke('smoke'); seen.dimSmoke = await offered(human);
    await smoke(null); seen.trollDim = await offered(troll);
    await smoke('irsmoke'); seen.trollThermal = await offered(troll);
    console.log('ZDARK', JSON.stringify(Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, [v.cond, v.eyes, v.text.match(/(💡|💨)[^💡💨]{0,200}/gu)]]))));
    expect([seen.dark.cond, seen.darkSmoke.cond]).toEqual(['Full Darkness', 'Full Darkness']); expect([seen.dim.cond, seen.dimSmoke.cond]).toEqual(['Partial Light', 'Heavy Smoke/Fog/Rain']);
    expect([seen.trollDim.cond, seen.trollThermal.cond]).toEqual(['Partial Light', 'Thermal Smoke']);
  });

  test('no portrait module active: no faces and it says so, a name still comes, and the NPC keeps the archetype\'s picture', async () => {
    const had = await gm.evaluate(() => game.actors.map(a => a.id));
    const src = await gm.evaluate(async () => {
      // A world with no portrait module is one whose module list offers none: the list reads empty while the index is built.
      const mods = [...game.modules].filter(m => m.active && Object.values(m.flags ?? {}).some(f => f?.portraits)).length;
      game.sr3e.SR3EMeetContact.reload(); game.modules[Symbol.iterator] = function* () {}; try { await game.sr3e.SR3EMeetContact.index(); } finally { delete game.modules[Symbol.iterator]; } const p = game.packs.get('The2ndChumming3e.sr3e-mr-johnsons-contacts'), e = [...p.index].find(x => x.name === 'Street Vendor'); const d = await p.getDocument(e._id); return { uuid: d.uuid, img: d.img, mods }; });
    try {
      await fireAndForget(gm, `await game.sr3e.SR3EMeetContact.open({ archetypeUuid: '${src.uuid}' });`);
      const d = gm.locator('.application.dialog, dialog[open]').filter({ has: gm.locator('.sr3e-meet') }).last(); await d.waitFor(); const said = flat(await d.innerText()); expect(said).toMatch(/No portrait module is active, so the NPC keeps the archetype's picture/); expect(await d.locator('#meet-grid').count()).toBe(0);
      const name = () => d.locator('#meet-name').inputValue(), first = await name(); expect(first.length).toBeGreaterThan(3); const names = new Set([first]); for (let k = 0; k < 4; k++) { await press(d.locator('#meet-name-roll')); names.add(await name()); } expect(names.size).toBeGreaterThan(1);
      await d.locator('#meet-name').fill('__TEST Faceless'); await press(d.locator('footer button, .form-footer button').first());
      await expect.poll(() => gm.evaluate(() => !!game.actors.getName('__TEST Faceless'))).toBe(true);
      const npc = await gm.evaluate(() => { const a = game.actors.getName('__TEST Faceless'); return { img: a.img, tok: a.prototypeToken.texture.src }; }); console.log('ZFACE', src.mods, JSON.stringify([src.img, npc, [...names]])); expect(npc.img).toBe(src.img);
    } finally {
      await gm.evaluate(() => game.sr3e.SR3EMeetContact.reload());
      ids = await gm.evaluate(h => game.actors.filter(a => !h.includes(a.id)).map(a => a.id), had);
    }
  });
});
