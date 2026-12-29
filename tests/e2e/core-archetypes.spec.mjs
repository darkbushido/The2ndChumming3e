/**
 * The core rulebook's sample characters — TODO 274, TESTING §75 (SR3 pp.65-80, record sheets pp.326-329).
 *
 * Each sample is imported from Reference → Sample Characters into the world, read, and deleted. The
 * numbers are the book's (the TESTING list); the one known divergence (Street Samurai Strength 8, the book
 * prints 7) is asserted as it IS, so a change either way is noticed. No screenshot: the stats are the point.
 */
import { test, expect } from './fixtures.mjs';
import { deleteActors, createTestActor, fireAndForget, selectTarget, clearChatAll } from './foundry.mjs';

const PACK = 'The2ndChumming3e.sr3e-sr3-archetypes';
/** The sixteen the core rulebook prints (SR3 pp.65-80), as named in tools/data/core-archetypes.mjs. */
const BOOK = ['The Adept', 'Combat Decker', 'Combat Mage', 'Covert Ops Specialist', 'Drone Rigger', 'The Face',
  'The Investigator', 'The Mercenary', 'Sprawl Ganger', 'Street Mage', 'Street Samurai', 'Street Shaman', 'The Tech-Wiz',
  'Tribal Shaman', 'Vehicle Rigger', 'Weapons Specialist'];

/** Import `name` from the pack as a fresh world actor and read what §75 checks. */
async function sample(page, name) {
  return page.evaluate(async ({ PACK, name }) => {
    const pack = game.packs.get(PACK);
    const entry = pack.index.find(e => e.name === name);
    if (!entry) return { error: `${name} not in ${PACK}` };
    // keepId false: by default Foundry 14 REPLACES a world actor imported from the same entry.
    const a = await game.actors.importFromCompendium(pack, entry._id, { name: `__TEST ${name}` }, { keepId: false });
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
      astralCombatPool: s.derived?.astralPool, hackingPool: s.derived?.availableHackingPool,
      reactionBase: s.attributes.reaction?.base, vcr: s.derived?.vcrRating, controlPool: s.derived?.controlPool,
      karmaPool: s.karmaPool,
      adeptPowers: a.items.filter(i => i.type === 'adeptpower').map(i => ({ name: i.name, level: i.system.level })),
      spells: a.items.filter(i => i.type === 'spell').map(i => i.name),
      spellLimits: Object.fromEntries(a.items.filter(i => i.type === 'spell').map(i => [i.name, i.system.limitExclusive || i.system.limitFetish || ''])),
      unarmed: skill('Unarmed Combat')?.rating, clubs: skill('Clubs'),
      firearms: a.items.filter(i => i.type === 'firearm').map(i => ({ name: i.name, rounds: i.system.loadedRounds, cap: i.system.ammunition })),
      ammo: a.items.filter(i => i.type === 'ammunition').map(i => i.name),
      sight: a.prototypeToken.sight.enabled, ring: a.prototypeToken.ring?.enabled,
      bookPage: s.bookPage, notes: String(s.notes ?? ''), totem: s.magicTotem ?? '', tradition: s.magicTradition ?? '', deckEquipped: !!s.equippedCyberdeck,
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

  // The book's sixteen (SR3 p.64) are all there. The pack may hold more — other sessions have added
  // non-book archetypes — so this checks the sixteen by name rather than the count.
  test("the pack holds the book's sixteen", async ({ janitor }) => {
    const names = await janitor.page.evaluate(async P => [...(await game.packs.get(P).getIndex())].map(e => e.name), PACK);
    expect(BOOK.filter(n => !names.includes(n))).toEqual([]);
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
    const ceska = r.firearms.find(f => /Black Scorpion/.test(f.name));
    expect(ceska.rounds).toBe(35);
    expect(r.ammo.length).toBeGreaterThanOrEqual(2);
  });

  test('Combat Mage', async ({ janitor }) => {
    const r = await read(janitor.page, 'Combat Mage');
    expect([r.body.base, r.body.value, r.spellPool, r.astralCombatPool, r.combatPool, r.essence]).toEqual([6, 7, 5, 7, 7, 6]);
    expect(r.spells).toHaveLength(7);
  });

  // TODO 329 (fixed): the pack shipped the CMT Avatar NOT equipped — §75/§76 say 4 (Orthodox) / 7 (Defragged).
  test('Combat Decker: the CMT Avatar ships equipped, Hacking Pool 4 / 7 by ruleset (TODO 329)', async ({ janitor }) => {
    const r = await read(janitor.page, 'Combat Decker');
    expect(r.deckEquipped).toBe(true);
    expect(r.hackingPool).toBe(/orthodox/i.test(r.ruleset) ? 4 : 7);
  });

  // TODO 330 (fixed): the record sheet marks both (E) = Exclusive (SR3 p.67, checked with pdftotext), but the
  // pack set no limitExclusive (fixed, TODO 330).
  test('Combat Mage: Manaball and Powerball are Exclusive (TODO 330)', async ({ janitor }) => {
    const r = await read(janitor.page, 'Combat Mage');
    const balls = r.spells.filter(s => /Manaball|Powerball/.test(s));
    expect(balls).toHaveLength(2);
    expect(balls.map(b => r.spellLimits[b])).toEqual(['drain', 'drain']);
    expect(Object.values(r.spellLimits).filter(Boolean)).toHaveLength(2);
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
    const rigger = await read(janitor.page, 'Vehicle Rigger');
    expect(rigger.essence).toBe(0.44);
    expect(rigger.firearms.find(f => /Antioch/.test(f.name))?.rounds, 'the launcher of SR3 p.329, loaded').toBe(6);
  });

  // TESTING §75 (TODO 334): rigged Reaction = Reaction + 2 × VCR, which is also the Control Pool (SR3 p.44).
  // The rig ships active (TODO 346): before, `activeVCRItemId` was blank and vcrRating read 0.
  test('Riggers: rigged Reaction and Control Pool 9 / 11, Combat Pool 7 / 8', async ({ janitor }) => {
    for (const [name, want, pool] of [['Drone Rigger', 9, 7], ['Vehicle Rigger', 11, 8]]) {
      const r = await read(janitor.page, name);
      expect(r.vcr, name).toBeGreaterThan(0);
      expect([r.reactionBase + 2 * r.vcr, r.controlPool, r.combatPool], name).toEqual([want, want, pool]);
    }
  });

  // TESTING §75 (TODO 334): a sample's magazine counts down and ↻ Reload takes the spare rounds.
  test('Combat Decker: the Black Scorpion counts down and reloads from the spare rounds', async ({ janitor }) => {
    const page = janitor.page;
    const r = await read(page, 'Combat Decker');
    const before = await page.evaluate(async id => {
      const a = game.actors.get(id);
      const w = a.items.find(i => /Black Scorpion/.test(i.name));
      await w.update({ 'system.loadedRounds': 20 });   // 15 fired
      const stock = a.items.filter(i => i.type === 'ammunition').map(i => ({ id: i.id, n: i.system.rounds ?? 0, type: i.system.ammoType }));
      return { stock, trackAmmo: game.settings.get('The2ndChumming3e', 'trackAmmo') };
    }, r.id);
    expect(before.trackAmmo).toBe(true);
    const done = page.evaluate(id => game.actors.get(id).items.find(i => /Black Scorpion/.test(i.name)).reload(), r.id);
    const dlg = page.locator('.application.dialog:has(.window-title:text-matches("Black Scorpion.*Reload"))').first();
    await dlg.waitFor({ state: 'visible' });
    await dlg.getByRole('button', { name: /^reload$/i }).click();
    await done;
    const after = await page.evaluate(id => {
      const a = game.actors.get(id);
      return { loaded: a.items.find(i => /Black Scorpion/.test(i.name)).system.loadedRounds,
        stock: a.items.filter(i => i.type === 'ammunition').map(i => ({ id: i.id, n: i.system.rounds ?? 0 })) };
    }, r.id);
    expect(after.loaded).toBeGreaterThan(20);
    const total = xs => xs.reduce((s, x) => s + x.n, 0);
    expect(total(after.stock)).toBe(total(before.stock) - (after.loaded - 20));
  });

  // TESTING §75 (TODO 334): the sample in a real fight — its gun is drawn and fired on its Turn and the rounds leave the magazine.
  test('Combat Decker in a combat: the Black Scorpion fires and its magazine counts down', async ({ janitor }) => {
    test.setTimeout(180_000);
    const page = janitor.page, NAME = '__TEST Combat Decker', FOE = '__TEST Sample Foe';
    const r = await read(page, 'Combat Decker');
    const foe = await createTestActor(page, { name: FOE, x: 1700, y: 1700, system: { attributes: { body: { base: 4 }, quickness: { base: 4 }, intelligence: { base: 4 }, willpower: { base: 4 } } } });
    made.push(foe.id);
    const combatId = await page.evaluate(async ({ id, foeId }) => {
      await game.settings.set('The2ndChumming3e', 'gmApprovesTN', 'off');
      const a = game.actors.get(id), proto = (await a.getTokenDocument({ x: 1500, y: 1700 })).toObject();
      const [t] = await canvas.scene.createEmbeddedDocuments('Token', [proto]);
      const f = canvas.scene.tokens.find(x => x.actorId === foeId);
      const c = await Combat.create({ scene: canvas.scene.id });
      await c.createEmbeddedDocuments('Combatant', [{ tokenId: t.id, actorId: id, sceneId: canvas.scene.id, initiative: 20 }, { tokenId: f.id, actorId: foeId, sceneId: canvas.scene.id, initiative: 5 }]);
      await c.activate(); await c.startCombat();
      await a.items.find(i => /Black Scorpion/.test(i.name)).update({ 'system.ready': true });
      return c.id;
    }, { id: r.id, foeId: foe.id });
    try {
      const gun = () => page.evaluate(id => { const w = game.actors.get(id).items.find(i => /Black Scorpion/.test(i.name)); return { rounds: w.system.loadedRounds, mode: w.system.mode, combatant: game.combat?.combatant?.name }; }, r.id);
      const before = await gun(); expect(before.rounds).toBe(35); expect(before.combatant).toMatch(/Combat Decker/);
      await fireAndForget(page, `await game.actors.get('${r.id}').items.find(i => /Black Scorpion/.test(i.name)).rollWeapon();`);
      await selectTarget(page, FOE);
      // Whatever windows follow (fire mode, called shot, roll options): take each default until the attack card is up.
      const card = page.locator('#chat .message, .chat-log .message', { hasText: /Black Scorpion/ }).last();
      for (let i = 0; i < 40 && !(await card.count()); i++) {
        const d = page.locator('.application.dialog').last();
        if (await d.isVisible().catch(() => false)) await d.locator('button[autofocus], button.default, footer button').first().click({ timeout: 3000 }).catch(() => {});
        await page.waitForTimeout(400);
      }
      await expect.poll(async () => (await gun()).rounds).toBeLessThan(35);
      await expect.poll(() => page.evaluate(n => game.messages.contents.some(m => m.content.includes('Black Scorpion') && /success/i.test(m.content)), NAME), 'the attack roll is on a card').toBe(true);
    } finally {
      await page.evaluate(async c => { await game.settings.set('The2ndChumming3e', 'gmApprovesTN', 'always'); await game.combats.get(c)?.delete(); }, combatId);
      await clearChatAll(page);
    }
  });

  // TESTING §75 (TODO 329, 330, 346): a sample imported before the update gets the equipped deck, the active rig and the spell limits; a GM's own choice stays.
  test('old samples through the update: deck, rig and limits filled; the GM\'s choices kept', async ({ janitor }) => {
    const page = janitor.page;
    const r = await page.evaluate(async P => {
      const pack = game.packs.get(P), names = ['Combat Decker', 'The Tech-Wiz', 'Drone Rigger', 'Vehicle Rigger', 'Combat Mage', 'Street Shaman'];
      const LIM = ['limitExclusive', 'limitFetish'], ids = {}, own = {};
      const load = async (name, blank) => {
        const a = await game.actors.importFromCompendium(pack, pack.index.find(e => e.name === name)._id, { name }, { keepId: false });
        await a.unsetFlag('The2ndChumming3e', 'isTemplate');
        const spells = a.items.filter(i => i.type === 'spell' && LIM.some(k => i.system[k]));
        if (blank) { await a.update({ 'system.equippedCyberdeck': '', 'system.activeVCRItemId': '' }); await a.updateEmbeddedDocuments('Item', spells.map(i => ({ _id: i.id, 'system.limitExclusive': '', 'system.limitFetish': '' }))); }
        return a;
      };
      const read = a => ({ deck: a.items.get(a.system.equippedCyberdeck)?.name ?? '', rig: a.items.get(a.system.activeVCRItemId)?.name ?? '', limits: a.items.filter(i => i.type === 'spell').map(i => [i.name, i.system.limitExclusive || i.system.limitFetish || '']).filter(x => x[1]) });
      const made = [], shipped = {}; for (const n of names) { const a = await load(n, false); shipped[n] = read(a); await a.delete(); const b = await load(n, true); ids[n] = b.id; made.push(b.id); own[n] = read(b); }
      // The GM's own choice: another limit side on a second Combat Mage.
      const mage = await load('Combat Mage', false); made.push(mage.id); const ball = mage.items.find(i => /^Manaball/.test(i.name)); await ball.update({ 'system.limitExclusive': 'sorcery' });
      await game.sr3e.SR3EMigrations.force();
      return { made, shipped, blanked: own, after: Object.fromEntries(names.map(n => [n, read(game.actors.get(ids[n]))])), kept: ball.system.limitExclusive };
    }, PACK);
    made.push(...r.made);
    for (const n of Object.keys(r.after)) { expect(r.blanked[n], n).toEqual({ deck: '', rig: '', limits: [] }); expect(r.after[n], n).toEqual(r.shipped[n]); }
    expect([r.after['Combat Decker'].deck, r.after['Drone Rigger'].rig, r.after['Combat Mage'].limits.length]).toEqual([expect.stringMatching(/Avatar/), expect.stringMatching(/Vehicle Control Rig/), 2]);
    expect(r.kept, 'the GM chose the other side').toBe('sorcery');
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
    for (const name of BOOK) {
      const r = await read(janitor.page, name);
      expect([r.karmaPool, r.sight, r.ring], name).toEqual([1, true, true]);
      expect(String(r.bookPage), name).toMatch(/\d/);
      expect(r.notes, name).toMatch(/Priorit/i);
      expect(r.notes, name).toMatch(/Lifestyle/i);
      expect(r.notes, name).toMatch(/Contact/i);
    }
  });
});
