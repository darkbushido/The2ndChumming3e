/**
 * Metatype Shift and Generic NPCs, the rest of LIVE-CHECKS.md §74 — TODO 272, 273.
 * (npcs.spec.mjs walks Meet the contact's shift, Make Generic, the untouched sidebar actor and a troll-only mix.)
 *
 *   · Caps and floor: human archetypes made trolls — nothing above round(limit × 1.5) (SR3 p.245), nothing below 1
 *     (the Human Ghoul's Charisma 1 − 2).
 *   · Traits follow the metatype: a troll token's Body +1 (dermal armour, derived), Reach 1, thermographic vision;
 *     switched to human by hand, all three go.
 *   · Each token is a person: 15 tokens with the Seattle mix are not all one race; without a portrait module each keeps
 *     the prototype's art.
 *
 * The token hook runs on the ACTIVE GM — these tests skip unless the janitor is it (see npcs.spec.mjs).
 */
import { test, expect } from './fixtures.mjs';
import { deleteActors, sweepTestActors } from './foundry.mjs';

const PACK = 'The2ndChumming3e.sr3e-mr-johnsons-contacts';
const MERC  = 'b6lYBmECTs8jtKHL';   // Mercenary, human, B6 Q6 S7 C4 I5 W4
const GHOUL = 'ZAYOZptSrv7kUZ1e';   // Ghoul (Human Ghoul), Charisma 1
const ATTRS = ['body', 'quickness', 'strength', 'charisma', 'intelligence', 'willpower'];

/** Make a generic NPC from a pack archetype with `mix`, drop `n` unlinked tokens, return actor id and token ids. */
const generic = (page, { id, name, mix, n }) => page.evaluate(async ({ pack, id, name, mix, n }) => {
  const r = await game.sr3e.SR3EQuery.asGM('sr3e.actor.create', { source: `${pack}|${id}`, name });
  const a = await fromUuid(r.uuid);
  await a.update({ 'flags.The2ndChumming3e.genericNpc': { mix }, 'flags.The2ndChumming3e.isTemplate': false,
    prototypeToken: { actorLink: false, name } });
  const data = [];
  for (let k = 0; k < n; k++) data.push((await a.getTokenDocument({ x: 900 + (k % 8) * 100, y: 1700 + Math.floor(k / 8) * 100 })).toObject());
  const made = await game.scenes.active.createEmbeddedDocuments('Token', data);
  return { id: a.id, toks: made.map(t => t.id), protoImg: a.prototypeToken.texture.src };
}, { pack: PACK, id, name, mix, n });

const traits = (page, tokId) => page.evaluate(async t => {
  const a = game.scenes.active.tokens.get(t).actor;
  const CM = await import('/systems/The2ndChumming3e/scripts/SR3ECombatModifiers.js');
  const v = CM.detectVision(a);
  return { meta: a.system.metatype, bodyBase: a.system.attributes.body.base, bodyValue: a.system.attributes.body.value,
    reach: game.sr3e.SR3EActor.meleeReach(null, a).natural, vision: CM.visionReminder(a.name, v) };
}, tokId);

test.describe('Metatype Shift and Generic NPCs, the rest of §74 (TODO 272, 273)', () => {
  test.describe.configure({ timeout: 180_000 });
  let created = [];

  test.beforeEach(async ({ janitor }) => {
    const gm = janitor.page;
    test.skip(!(await gm.evaluate(() => !!game.scenes.active)), 'no active scene');
    test.skip(!(await gm.evaluate(() => game.users.activeGM?.isSelf)), 'the token hook runs on the ACTIVE GM; this client is not it');
    await sweepTestActors(gm);
    created = [];
  });
  test.afterEach(async ({ janitor }) => {
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
  });

  test('caps and floor: human archetypes made trolls stay within round(limit × 1.5) and at least 1', async ({ janitor }) => {
    const gm = janitor.page;
    for (const [id, name] of [[MERC, '__TEST Shift Merc'], [GHOUL, '__TEST Shift Ghoul']]) {
      const g = await generic(gm, { id, name, mix: { troll: 1 }, n: 1 });
      created.push(g.id);
      const res = await gm.evaluate(([t, keys]) => {
        const a = game.scenes.active.tokens.get(t).actor;
        const lim = game.sr3e.SR3E.racialLimits.troll;
        return keys.map(k => ({ k, v: a.system.attributes[k].base, max: game.sr3e.SR3EActor.racialMax(lim[k] ?? 6) }));
      }, [g.toks[0], ATTRS]);
      for (const { k, v, max } of res) {
        expect(v, `${name} ${k} ≤ ${max}`).toBeLessThanOrEqual(max);
        expect(v, `${name} ${k} ≥ 1`).toBeGreaterThanOrEqual(1);
      }
      if (id === GHOUL) expect(res.find(r => r.k === 'charisma').v, 'Charisma 1 − 2 floors at 1').toBe(1);
      if (id === MERC) expect(res.find(r => r.k === 'body').v, 'Body 6 + 5 (LBB)').toBe(11);
    }
  });

  test('traits follow the metatype: a troll has dermal +1, Reach 1, thermographic; made human, all three go', async ({ janitor }) => {
    const gm = janitor.page;
    const g = await generic(gm, { id: MERC, name: '__TEST Shift Troll', mix: { troll: 1 }, n: 1 });
    created.push(g.id);
    // The Mercenary's cybereyes replace the eyes, racial vision with them (detectVision) — take them out of this token.
    await gm.evaluate(async t => { const a = game.scenes.active.tokens.get(t).actor;
      const ids = a.items.filter(i => i.type === 'cyberware' && /eye|thermo|low[\s-]?light|vision/i.test(i.name)).map(i => i.id);
      if (ids.length) await a.deleteEmbeddedDocuments('Item', ids); }, g.toks[0]);
    const troll = await traits(gm, g.toks[0]);
    expect(troll.meta).toBe('troll');
    expect(troll.reach, 'natural Reach 1').toBe(1);
    expect(troll.vision).toMatch(/thermographic/i);

    await gm.evaluate(t => game.scenes.active.tokens.get(t).actor.update({ 'system.metatype': 'human' }), g.toks[0]);
    await expect.poll(async () => (await traits(gm, g.toks[0])).meta).toBe('human');
    const human = await traits(gm, g.toks[0]);
    // The Mercenary's own ware adds Body too, so compare the two: the troll's hide is exactly +1 (SR3 p.56).
    expect(troll.bodyValue - human.bodyValue, 'dermal armour added 1 to the derived Body').toBe(1);
    expect(human.reach, 'no natural Reach').toBe(0);
    expect(human.vision).toMatch(/normal vision only/);
  });

  test('each token is a person: 15 Seattle-mix tokens are not all one race; no portrait module → prototype art', async ({ janitor }) => {
    const gm = janitor.page;
    const g = await generic(gm, { id: MERC, name: '__TEST Shift Crowd', mix: 'seattle', n: 15 });
    created.push(g.id);
    const res = await gm.evaluate(ids => ({
      metas: ids.map(t => game.scenes.active.tokens.get(t).actor.system.metatype),
      imgs: ids.map(t => game.scenes.active.tokens.get(t).texture.src),
      portraits: game.modules.filter(m => m.active && m.flags?.The2ndChumming3e?.portraits).length,
    }), g.toks);
    expect(new Set(res.metas).size, `metatypes differ: ${res.metas.join(', ')}`).toBeGreaterThan(1);
    const humans = res.metas.filter(m => m === 'human').length;
    expect(humans, 'most are human with the Seattle mix').toBeGreaterThanOrEqual(5);
    if (res.portraits === 0) for (const img of res.imgs) expect(img, 'the prototype art is kept').toBe(g.protoImg);
    const side = await gm.evaluate(i => game.actors.get(i).system.metatype, g.id);
    expect(side, 'the sidebar actor stays the book\'s').toBe('human');
  });
});
