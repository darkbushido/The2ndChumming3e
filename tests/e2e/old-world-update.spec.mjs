/**
 * The 0.10.0 update on an old world, through the real load path (LIVE-CHECKS.md §§206, 207, 213, 220). The GM's client runs every migration
 * newer than the world's stored version as it loads, so old-style data plus a reload IS the update; the stored version set to 0.10.0 is the
 * world afterwards. The world's own stored version is put back.
 *   · the old Ambidexterity field becomes the Edge, once, on a character and an NPC; wired implants get the neurological tag;
 *   · Magic Type "Full" becomes "Full Magician", and the console says so;
 *   · once the world is stamped 0.10.0, a tag a GM cleared stays cleared.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, clearChatAll } from './foundry.mjs';

const NS = 'The2ndChumming3e', KEY = 'systemMigrationVersion', PC = '__TEST Old Hand', NPC = '__TEST Old Goon', ADEPT = '__TEST Old Adept';
const WIRED = ['Datajack', 'Wired Reflexes', 'Smartlink', 'Commlink', 'Hand Blade'];

test.describe('An old world loads 0.10.0', () => {
  test.describe.configure({ timeout: 180_000 });
  let created = [], stamp = null;
  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); created = []; stamp = await janitor.page.evaluate(([n, k]) => game.settings.get(n, k), [NS, KEY]); });
  test.afterEach(async ({ janitor }) => {
    await janitor.page.evaluate(([n, k, v]) => game.settings.set(n, k, v), [NS, KEY, stamp]);
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  test('Ambidexterity, the neurological tag and "Full", then a second load at 0.10.0', async ({ janitor }) => {
    const gm = janitor.page, logs = []; gm.on('console', m => logs.push(m.text()));
    test.skip(!(await gm.evaluate(() => game.users.activeGM?.isSelf)), 'another GM is the active one');
    for (const [name, type, system] of [[PC, 'character', { magicType: 'Full', attributes: { magic: { base: 6 } } }], [NPC, 'npc', {}], [ADEPT, 'character', { magicType: 'Adept' }]])
      created.push((await createTestActor(gm, { name, type, system, withToken: false })).id);
    await gm.evaluate(async ({ names, wired }) => {
      for (const n of names.slice(0, 2)) await game.actors.getName(n).update({ 'system.ambidexterity': 4 });
      const a = game.actors.getName(names[0]);
      const out = [];
      for (const w of [...wired, 'Dermal Plating']) {
        let src = null;
        for (const p of game.packs.filter(p => /cyberware/.test(p.collection))) { const e = (await p.getIndex()).find(e => e.name === w || e.name.startsWith(`${w} `) || (w === 'Hand Blade' && /hand blade/i.test(e.name))); if (e) { src = (await p.getDocument(e._id)).toObject(); break; } }
        if (!src) throw new Error(`no pack entry for ${w}`);
        out.push({ ...src, _id: undefined, system: { ...src.system, neurological: false } });
      }
      await a.createEmbeddedDocuments('Item', out, { sr3eDataFix: true });
      await a.updateEmbeddedDocuments('Item', a.items.filter(i => i.system.neurological).map(i => ({ _id: i.id, 'system.neurological': false })));
    }, { names: [PC, NPC], wired: WIRED });
    const read = () => gm.evaluate(names => names.map(n => { const a = game.actors.getName(n); return {
      edges: a.items.filter(i => i.type === 'edgeflaw' && /Ambidexterity/.test(i.name)).map(i => [i.name, i.system.points]), points: a.system.derived?.edgeFlaw?.ambidexterity ?? null, old: a.system.legacyAmbidexterity ?? 0,
      magic: a.system.magicType, wired: Object.fromEntries(a.items.filter(i => i.type === 'cyberware').map(i => [i.name, !!i.system.neurological])) }; }), [PC, NPC, ADEPT]);
    const load = async v => { await gm.evaluate(([n, k, v]) => game.settings.set(n, k, v), [NS, KEY, v]); logs.length = 0; await gm.reload();
      await gm.waitForFunction(() => globalThis.game?.ready === true, null, { timeout: 90_000 });
      await gm.waitForTimeout(1000); if (v !== '0.10.0') await expect.poll(() => logs.some(l => /SR3E \| SR3E: (migrated|already up to date)/.test(l)), { timeout: 60_000 }).toBe(true); };
    const before = await read(); console.log('ZOLD', JSON.stringify(before));
    expect(before.map(b => b.edges.length)).toEqual([0, 0, 0]); expect(Object.values(before[0].wired).some(Boolean)).toBe(false);

    await load('0.9.1');
    const after = await read(); console.log('ZNEW', JSON.stringify(after)); console.log('ZLOG', JSON.stringify(logs.filter(l => /Old |Full/.test(l)).slice(0, 8)));
    for (const i of [0, 1]) { expect(after[i].edges).toHaveLength(1); expect(after[i].edges[0][1]).toBe(4); expect(after[i].points).toBe(4); expect(after[i].old).toBe(0); }
    expect([after[0].magic, after[2].magic]).toEqual(['Full Magician', 'Adept']);
    for (const [n, on] of Object.entries(after[0].wired)) expect(on, n).toBe(!/^Dermal/.test(n));
    expect(logs.some(l => l.includes(`0.10.0: ${PC} — actor`)), 'the console names the character').toBe(true);

    // The GM clears one and ticks the plating; the world is now 0.10.0.
    await gm.evaluate(n => { const a = game.actors.getName(n), id = r => a.items.find(i => r.test(i.name)).id; return a.updateEmbeddedDocuments('Item', [{ _id: id(/^Datajack/), 'system.neurological': false }, { _id: id(/^Dermal/), 'system.neurological': true }]); }, PC);
    await load('0.10.0');
    const last = await read(), get = re => Object.entries(last[0].wired).find(([n]) => re.test(n))[1];
    expect([get(/^Datajack/), get(/^Dermal/)]).toEqual([false, true]); expect([last[0].edges.length, last[1].edges.length]).toEqual([1, 1]);
    expect(logs.some(l => /Migrating world/.test(l)), 'nothing runs twice').toBe(false);
  });
});
