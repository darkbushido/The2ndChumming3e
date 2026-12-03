/**
 * The core rulebook's sample characters — TODO 274, TESTING §75 (SR3 pp.65-80, record sheets pp.326-329).
 *
 * Each sample is imported from Reference → Sample Characters into the world, read, and deleted. The
 * numbers are the book's (the TESTING list); the one known divergence (Street Samurai Strength 8, the book
 * prints 7) is asserted as it IS, so a change either way is noticed. No screenshot: the stats are the point.
 */
import { test, expect } from './fixtures.mjs';
import { deleteActors } from './foundry.mjs';

const PACK = 'The2ndChumming3e.sr3e-sr3-archetypes';

/** Import `name` from the pack as a fresh world actor and read what §75 checks. */
async function sample(page, name) {
  return page.evaluate(async ({ PACK, name }) => {
    const pack = game.packs.get(PACK);
    const entry = pack.index.find(e => e.name === name);
    if (!entry) return { error: `${name} not in ${PACK}` };
    const a = await game.actors.importFromCompendium(pack, entry._id, { name: `__TEST ${name}` });
    const s = a.system;
    const at = k => ({ base: s.attributes[k]?.base, value: s.attributes[k]?.value });
    const skill = n => a.items.find(i => i.type === 'skill' && (i.system.skillName ?? i.name) === n)?.system;
    return {
      id: a.id,
      body: at('body'), quickness: at('quickness'), strength: at('strength'), intelligence: at('intelligence'),
      willpower: at('willpower'), magic: at('magic'), reaction: s.attributes.reaction?.value,
      essence: Math.round((s.attributes.essence?.value ?? 0) * 100) / 100,
      initiative: s.derived?.initiative, initDice: s.derived?.initiativeDice,
      combatPool: s.derived?.combatPool, spellPool: s.derived?.spellPool,
      astralCombatPool: s.derived?.astralCombatPool, hackingPool: s.derived?.hackingPool,
      karmaPool: s.karmaPool,
      adeptPowers: a.items.filter(i => i.type === 'adeptpower').map(i => ({ name: i.name, level: i.system.level })),
      spells: a.items.filter(i => i.type === 'spell').map(i => i.name),
      unarmed: skill('Unarmed Combat')?.rating, clubs: skill('Clubs'),
      firearms: a.items.filter(i => i.type === 'firearm').map(i => ({ name: i.name, rounds: i.system.loadedRounds, cap: i.system.ammunition })),
      ammo: a.items.filter(i => i.type === 'ammunition').map(i => i.name),
      sight: a.prototypeToken.sight.enabled, ring: a.prototypeToken.ring?.enabled,
      bookPage: s.bookPage, notes: String(s.notes ?? ''), totem: s.magic?.totem ?? s.totem ?? '', tradition: s.magic?.tradition ?? s.tradition ?? '',
      ruleset: game.settings.get('The2ndChumming3e', 'matrixRuleset'),
    };
  }, { PACK, name });
}

test.describe('core sample characters (TODO 274)', () => {
  const made = [];
  test.afterAll(async ({ janitor }) => deleteActors(janitor.page, made));

  const read = async (page, name) => {
    const r = await sample(page, name);
    expect(r.error).toBeUndefined();
    made.push(r.id);
    return r;
  };

  test('the pack holds sixteen', async ({ janitor }) => {
    const n = await janitor.page.evaluate(async P => (await game.packs.get(P)?.getIndex())?.size ?? 0, PACK);
    expect(n).toBe(16);
  });

  test('The Adept', async ({ janitor }) => {
    const r = await read(janitor.page, 'The Adept');
    expect([r.body.value, r.quickness.value, r.strength.base, r.strength.value, r.intelligence.value, r.willpower.value])
      .toEqual([5, 6, 6, 7, 6, 4]);
    expect([r.essence, r.magic.value, r.reaction, r.initiative, r.initDice, r.combatPool]).toEqual([6, 6, 8, 8, 2, 8]);
    expect(r.unarmed).toBe(6);
    expect(r.clubs.rating).toBe(5);
    expect(JSON.stringify(r.clubs)).toMatch(/Rattan Sticks/);
    expect(r.adeptPowers).toHaveLength(5);
    expect(r.adeptPowers.find(p => /Pain Resistance/.test(p.name))?.level).toBe(3);
  });

  test('Combat Decker: pools by the world\'s Matrix ruleset, the Black Scorpion loaded 35/35', async ({ janitor }) => {
    const r = await read(janitor.page, 'Combat Decker');
    expect([r.strength.base, r.strength.value, r.reaction, r.essence, r.combatPool]).toEqual([5, 7, 6, 1.54, 7]);
    expect(r.hackingPool).toBe(/orthodox/i.test(r.ruleset) ? 4 : 7);
    const ceska = r.firearms.find(f => /Black Scorpion/.test(f.name));
    expect(ceska.rounds).toBe(35);
    expect(r.ammo.length).toBeGreaterThanOrEqual(2);
  });

  test('Combat Mage', async ({ janitor }) => {
    const r = await read(janitor.page, 'Combat Mage');
    expect([r.body.base, r.body.value, r.spellPool, r.astralCombatPool, r.combatPool, r.essence]).toEqual([6, 7, 5, 7, 7, 6]);
    expect(r.spells).toHaveLength(7);
    expect(r.spells.filter(s => /Manaball|Powerball/.test(s)).every(s => /Exclusive/i.test(s))).toBe(true);
  });

  test('The Mercenary', async ({ janitor }) => {
    const r = await read(janitor.page, 'The Mercenary');
    expect([r.body.base, r.body.value, r.quickness.value, r.strength.base, r.strength.value, r.reaction])
      .toEqual([10, 13, 7, 9, 11, 5]);
    expect([r.initiative, r.initDice, r.essence, r.combatPool]).toEqual([5, 2, 1.02, 7]);
    expect(r.firearms.find(f => /Antioch/.test(f.name))?.rounds).toBeGreaterThan(0);
    expect(r.ammo.some(n => /grenade/i.test(n))).toBe(true);
  });

  test('Street Samurai (Strength 8 here, the book prints 7 — known, TODO 274)', async ({ janitor }) => {
    const r = await read(janitor.page, 'Street Samurai');
    expect([r.body.base, r.body.value, r.reaction, r.initiative, r.initDice, r.essence, r.combatPool])
      .toEqual([4, 6, 11, 11, 3, 0.01, 7]);
    expect([r.strength.base, r.strength.value]).toEqual([5, 8]);
  });

  test('Riggers: Essence', async ({ janitor }) => {
    expect((await read(janitor.page, 'Drone Rigger')).essence).toBe(1.43);
    expect((await read(janitor.page, 'Vehicle Rigger')).essence).toBe(0.44);
  });

  test('Shamans and the Street Mage', async ({ janitor }) => {
    for (const [name, totem] of [['Street Shaman', /Rat/], ['Tribal Shaman', /Raven/], ['Street Mage', null]]) {
      const r = await read(janitor.page, name);
      expect([r.spellPool, r.astralCombatPool, r.magic.value], name).toEqual([5, 8, 6]);
      if (totem) expect(r.totem, name).toMatch(totem);
      else expect(r.tradition, name).toMatch(/Hermetic/);
    }
  });

  test('every character: Karma Pool 1, sight and ring on the token, book page, Notes', async ({ janitor }) => {
    const names = await janitor.page.evaluate(async P => [...(await game.packs.get(P).getIndex())].map(e => e.name), PACK);
    for (const name of names) {
      const r = await read(janitor.page, name);
      expect([r.karmaPool, r.sight, r.ring], name).toEqual([1, true, true]);
      expect(String(r.bookPage), name).toMatch(/\d/);
      expect(r.notes, name).toMatch(/Priorit/i);
      expect(r.notes, name).toMatch(/Lifestyle/i);
      expect(r.notes, name).toMatch(/Contact/i);
    }
  });
});
