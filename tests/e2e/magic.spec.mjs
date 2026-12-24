/**
 * The everyday magic a table uses, played from a player's seat: summon a spirit and resist its Drain, sustain a spell, dispel one, and add
 * focus dice (SR3 pp.178, 184-190). `spellcasting.spec.mjs` covers who may click what; this covers the numbers the player is shown.
 */
import { test, expect } from './fixtures.mjs';
import {
  CHAT_LOG, fireAndForget, answerDialog, selectTarget, createTestActor, deleteActors, sweepTestActors,
  clearChatAll, clickNewestChatButton, closeDialogs,
} from './foundry.mjs';

const MAGE = '__TEST Magic Mage';   // Player2's
const DIALOG = '.application.dialog, dialog[open]';
const titled = (page, re) => page.locator(DIALOG).filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const newestField = (page, cls) => page.locator(`${CHAT_LOG} .${cls}`).last();
const on = (page, fn, arg) => page.evaluate(fn, { n: MAGE, ...arg });

const focus = (name, focusKind, focusForce, focusFor = '') => ({
  name, type: 'gear', system: { focusKind, focusForce, focusFor, focusActive: true }, flags: { The2ndChumming3e: { bonded: true } },
});

test.describe('everyday magic', () => {
  let created = [], combatId = null;

  test.beforeEach(async ({ janitor }) => {
    await clearChatAll(janitor.page);
    await sweepTestActors(janitor.page);
    const m = await createTestActor(janitor.page, {
      name: MAGE, ownerUserName: 'Player2', x: 1500, y: 1700,
      system: { attributes: {
        body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 },
        charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 },
      } },
      items: [
        { name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } },
        { name: 'Conjuring', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } },
        { name: 'Stealth', type: 'skill', system: { rating: 4, linkedAttribute: 'quickness' } },
        { name: 'Armor', type: 'spell', system: { category: 'Manipulation', type: 'Physical', target: '4', drain: '(F/2)M', range: 'LOS', duration: 'Sustained' } },
        focus('Combat Focus', 'category', 3, 'Combat'),
        focus('City Focus', 'spirit', 2, 'City Spirit'),
      ],
    });
    created = [m.id];
  });

  test.afterEach(async ({ janitor, player2, player3 }) => {
    await closeDialogs(player2.page, player3.page, janitor.page);
    if (combatId) await janitor.page.evaluate(async id => { await game.combats.get(id)?.delete(); }, combatId);
    combatId = null;
    await janitor.page.evaluate(async ids => {
      for (const a of game.actors.filter(x => ids.includes(x.getFlag('The2ndChumming3e', 'conjurerId')))) await a.delete();
    }, created);
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
    await clearChatAll(janitor.page);
    created = [];
  });

  test('summoning: the Drain preview, held-back dice, a spirit focus, services, and the Drain card (SR3 pp.187-188)', async ({ janitor, player2, player3 }) => {
    const page = player2.page;
    const before = await janitor.page.evaluate(() => game.actors.map(a => a.id));
    await fireAndForget(page, `await game.sr3e.SR3ESpiritSummoning.openSummonDialog(game.actors.getName(${JSON.stringify(MAGE)}), 'city_spirit');`);
    const dlg = titled(page, /Summon Spirit/i);
    await dlg.waitFor({ state: 'visible', timeout: 20_000 });
    const seen = {};
    for (const f of [2, 4, 6, 7]) {
      await dlg.locator('#sr3e-spirit-force').fill(String(f));
      seen[f] = (await dlg.locator('#sr3e-drain-preview').textContent()).trim();
    }
    // Charisma 4, Magic 6: half or less, Charisma or less, above it, above one and a half times it (and above Magic: Physical).
    expect(seen).toEqual({ 2: 'Drain: Light Stun (TN 2)', 4: 'Drain: Moderate Stun (TN 4)', 6: 'Drain: Serious Stun (TN 6)', 7: 'Drain: Deadly Physical (TN 7)' });

    await dlg.locator('#sr3e-spirit-force').fill('2');
    await dlg.locator('#sr3e-summon-holdback').fill('2');
    await dlg.getByRole('button', { name: /^summon$/i }).click();
    const foci = titled(page, /Focus dice/i);
    await foci.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(foci).toContainText('City Focus');
    await expect(foci).not.toContainText('Combat Focus');
    await foci.locator('.sr-focus-dice').first().fill('2');
    await foci.getByRole('button', { name: /add to the roll/i }).click();

    // 6 Conjuring - 2 held + 2 focus = 6 dice against Force 2.
    const confirm = page.locator(`${CHAT_LOG} .sr-summon-confirm-btn`).last();
    await confirm.waitFor({ state: 'visible', timeout: 20_000 });
    const said = await page.evaluate(() => JSON.parse([...document.querySelectorAll('#chat .sr-summon-confirm-btn')].pop().dataset.payload));
    expect(said.force).toBe(2);
    expect(said.services, 'one service a success, never more than the dice').toBeGreaterThan(0);
    expect(said.services).toBeLessThanOrEqual(6);
    await expect(player3.page.locator(`${CHAT_LOG} .sr-summon-confirm-btn`).last(), 'nobody else confirms it').toBeDisabled();

    await clickNewestChatButton(page, '.sr-summon-confirm-btn');
    const find = () => janitor.page.evaluate(old => {
      const a = game.actors.find(x => !old.includes(x.id));
      return a ? { id: a.id, services: a.getFlag('The2ndChumming3e', 'services'), owner: a.testUserPermission(game.users.getName('Player2'), 'OWNER') } : null;
    }, before);
    await expect.poll(find, { timeout: 20_000 }).not.toBeNull();
    const spirit = await find();
    created.push(spirit.id);
    expect(spirit.services).toBe(said.services);
    expect(spirit.owner, 'the conjurer\'s player runs the spirit').toBe(true);

    // Drain: Charisma 4 + the 2 dice held back, against the Force; no Spell Pool for conjuring (p.43).
    await clickNewestChatButton(page, '.sr-drain-btn');
    await newestField(page, 'sr-drain-pool').waitFor({ timeout: 15_000 });
    expect(await newestField(page, 'sr-drain-pool').inputValue()).toBe('6');
    expect(await newestField(page, 'sr-drain-tn').inputValue()).toBe('2');
    expect(await page.locator(`${CHAT_LOG} .sr-drain-spell-pool`).count(), 'no Spell Pool against conjuring Drain').toBe(0);

    // The player lets it go: only a GM may delete an actor, so this rides to the GM too.
    await page.evaluate(async id => { await game.sr3e.SR3ESpiritSummoning.dismissSpirit(game.actors.get(id)); }, spirit.id);
    await expect.poll(() => janitor.page.evaluate(id => !!game.actors.get(id), spirit.id), { timeout: 15_000 }).toBe(false);
  });

  test('a sustained spell: offered after the cast, +2 on other tests, not on its own Drain, and dropped (SR3 p.178)', async ({ janitor, player2 }) => {
    const page = player2.page;
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(MAGE)}).items.find(i => i.type === 'spell').rollSpell();`);
    await answerDialog(page, /Cast Armor/i, /^next$/i);
    await selectTarget(page, MAGE);
    // Whatever the flow asks next (willing target, the GM's window, the pool) is answered with its own default.
    const willing = titled(page, /willing targets\?/i), gm = titled(janitor.page, /^GM — /), pool = titled(page, /Spell Pool/i);
    const sustain = page.locator(`${CHAT_LOG} .sr-sustain-btn`).last();
    for (let i = 0; i < 80 && !(await sustain.count()); i++) {
      if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click();
      else if (await gm.isVisible()) await gm.getByRole('button', { name: /set target number/i }).click();
      else if (await pool.isVisible()) {
        await pool.locator('input[type="number"]').first().fill('4');
        await pool.getByRole('button', { name: /confirm/i }).click();
      }
      await page.waitForTimeout(250);
    }
    await sustain.waitFor({ state: 'visible', timeout: 10_000 });
    await clickNewestChatButton(page, '.sr-sustain-btn');
    await expect.poll(() => on(page, ({ n }) => game.actors.getName(n).system.sustainedSpells.map(s => s.name)), { timeout: 15_000 }).toEqual(['Armor']);

    // The Drain of the very spell just sustained is not raised by it.
    await clickNewestChatButton(page, '.sr-drain-btn');
    await newestField(page, 'sr-drain-tn').waitFor({ timeout: 15_000 });
    const force = await on(page, ({ n }) => game.actors.getName(n).system.sustainedSpells[0].force);
    expect(await newestField(page, 'sr-drain-tn').inputValue(), `Force ${force}`).toBe(String(Math.max(2, Math.floor(force / 2))));

    const skillTN = async () => {
      await on(page, async ({ n }) => { await game.actors.getName(n).sheet.render({ force: true }); });
      await page.waitForTimeout(400);
      await fireAndForget(page, `
        const s = game.actors.getName(${JSON.stringify(MAGE)});
        const id = s.items.find(i => i.name === 'Stealth').id;
        const row = s.sheet.element.querySelector('[data-item-id="' + id + '"]');
        (row.matches('[data-action="rollSkill"]') ? row : row.querySelector('[data-action="rollSkill"]')).click();`);
      const box = page.locator('#sr-tn').last();
      await box.waitFor({ state: 'visible', timeout: 15_000 });
      const v = Number(await box.inputValue());
      const text = await page.locator(DIALOG).last().innerText();
      await closeDialogs(page);
      return { v, text };
    };
    const held = await skillTN();
    expect(held.text, 'the dialog says why').toMatch(/sustain/i);
    await on(page, async ({ n }) => { const a = game.actors.getName(n); await a.dropSustained(a.system.sustainedSpells[0].id); });
    const free = await skillTN();
    expect(free.v, 'the sheet offers the plain number either way or two less').toBeLessThanOrEqual(held.v);
    expect(free.text).not.toMatch(/sustain/i);
  });

  test('dispelling: the pool, the focus of its category, successes removed and the Drain (SR3 pp.184, 190)', async ({ player2 }) => {
    const page = player2.page;
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(MAGE)}).rollDispel();`);
    const dlg = titled(page, /Dispel Spell/i);
    await dlg.waitFor({ state: 'visible', timeout: 20_000 });
    await dlg.locator('#dispel-force').fill('4');
    await dlg.locator('#dispel-orig').fill('2');
    await dlg.locator('#dispel-drain').fill('(F/2)S');
    await dlg.locator('#dispel-cat').selectOption({ label: 'Combat' });
    await dlg.getByRole('button', { name: /roll dispel/i }).click();
    const pool = titled(page, /Spell Pool \(Dispel\)/i);
    await pool.waitFor({ state: 'visible', timeout: 15_000 });
    await pool.locator('#dispel-spell-dice').fill('2');
    await pool.getByRole('button', { name: /confirm/i }).click();
    const foci = titled(page, /Focus dice/i);
    await foci.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(foci).toContainText('Combat Focus');
    await expect(foci).not.toContainText('City Focus');
    await foci.locator('.sr-focus-dice').first().fill('3');
    await foci.getByRole('button', { name: /add to the roll/i }).click();

    await page.locator(`${CHAT_LOG} .sr-drain-btn`).last().waitFor({ timeout: 20_000 });
    const card = await page.locator(`${CHAT_LOG} .message`).last().innerText();
    expect(card).toMatch(/of 2 successes dispelled/);
    expect(await on(page, ({ n }) => { const a = game.actors.getName(n); return [a.system.spellPoolSpent, a.items.getName('Combat Focus').system.focusSpent]; }),
      'the pool dice and the focus dice are spent').toEqual([2, 3]);
    await clickNewestChatButton(page, '.sr-drain-btn');
    await newestField(page, 'sr-drain-tn').waitFor({ timeout: 15_000 });
    expect(await newestField(page, 'sr-drain-tn').inputValue(), 'half of Force 4').toBe('2');
  });

  test('a player places a ward through the GM, and cannot act for a mage they do not own (SR3 p.174)', async ({ janitor, player2, player3 }) => {
    const ask = (page, force) => page.evaluate(async ({ id, force }) => {
      const scene = game.scenes.active;
      try {
        const r = await game.sr3e.SR3EQuery.asGM('sr3e.ward.place', { casterRef: id, sceneId: scene.id, center: { x: 1500, y: 1700 }, force, wardType: 'standard', isPermanent: false, weeks: 2, areaRadius: 3 });
        return r.id;
      } catch { return 'refused'; }
    }, { id: created[0], force });
    expect(await ask(player3.page, 9)).toBe('refused');
    const id = await ask(player2.page, 4);
    created.push(id);
    const ward = await janitor.page.evaluate(id => {
      const w = game.actors.get(id);
      return [w.type, w.system.maxForce, w.system.weeksRemaining, w.testUserPermission(game.users.getName('Player2'), 'OWNER'), game.scenes.active.tokens.filter(t => t.actorId === id).length];
    }, id);
    expect(ward, 'type, Force, weeks, the player owns it, one token').toEqual(['ward', 4, 2, true, 1]);
  });

  /** A running fight with these actors' tokens in it, on the active scene; its id is kept for the teardown. */
  const fight = async (gm, names) => {
    combatId = await gm.evaluate(async names => {
      const c = await Combat.create({ active: true });
      const rows = names.map((n, i) => { const t = game.scenes.active.tokens.find(x => x.name === n); return { tokenId: t.id, actorId: t.actorId, sceneId: game.scenes.active.id, initiative: 15 - i }; });
      await c.createEmbeddedDocuments('Combatant', rows);
      await c.startCombat();
      return c.id;
    }, names);
  };

  test('a spirit summoned in a running fight joins it, for its player to run', async ({ janitor, player2 }) => {
    await fight(janitor.page, [MAGE]);
    await player2.page.waitForFunction(id => game.combat?.id === id && game.combat.started, combatId, { timeout: 15_000 });
    await fireAndForget(player2.page, `await game.sr3e.SR3ESpiritSummoning.confirmSummoning({ conjurerActorId: ${JSON.stringify(created[0])}, spiritTypeKey: 'city_spirit', force: 4, services: 2 });`);
    const row = () => janitor.page.evaluate(id => {
      const c = game.combats.get(id)?.combatants.find(x => x.actor?.getFlag('The2ndChumming3e', 'isSpirit'));
      return c ? { id: c.actorId, rolled: Number(c.initiative) > 0, runs: c.testUserPermission(game.users.getName('Player2'), 'OWNER') } : null;
    }, combatId);
    await expect.poll(async () => (await row())?.rolled ?? false, { timeout: 20_000 }).toBe(true);
    const r = await row();
    created.push(r.id);
    expect(r.runs).toBe(true);
    await player2.page.evaluate(async id => { await game.sr3e.SR3ESpiritSummoning.dismissSpirit(game.actors.get(id)); }, r.id);
    await expect.poll(row, { timeout: 15_000 }).toBeNull();
  });

  test('a player banishes an enemy spirit they do not own (SR3 p.189)', async ({ janitor, player2 }) => {
    await fight(janitor.page, [MAGE]);
    const spirit = await janitor.page.evaluate(async combatId => (await game.sr3e.SR3EQuery.asGM('sr3e.spirit.summon',
      { conjurerRef: null, spiritTypeKey: 'earth_elemental', force: 2, services: 1, flesh: null, insectSkill: '', combatId })).id, combatId);
    created.push(spirit);
    const page = player2.page;
    await page.waitForFunction(({ c, s }) => game.combat?.id === c && game.combat.combatants.some(x => x.actorId === s), { c: combatId, s: spirit }, { timeout: 15_000 });
    expect(await page.evaluate(id => game.actors.get(id).isOwner, spirit), 'the enemy\'s').toBe(false);
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(MAGE)}).rollBanish();`);
    const dlg = titled(page, /Banish /i);
    await dlg.waitFor({ state: 'visible', timeout: 20_000 });
    await expect(dlg).toContainText('TN = Force (2)');
    await expect(dlg).toContainText('your Magic (6)');
    await dlg.locator('#ban-conj').fill('30');       // enough that two spirit dice cannot win: the write is under test, not the odds
    await dlg.getByRole('button', { name: /roll banish/i }).click();
    await expect.poll(() => janitor.page.evaluate(id => game.actors.get(id).getFlag('The2ndChumming3e', 'force'), spirit), { timeout: 25_000 }).toBe(0);
    await expect(page.locator(CHAT_LOG)).toContainText(/is destroyed/i);
  });

  /** The foe's spell, cast by the GM, until the Counterspelling card is up. `setTN` is typed into the GM's window; returns what the window said. */
  const foeCasts = async (gm, { spell = 'Manabolt', force = 4, target = MAGE, setTN = null } = {}) => {
    let said = '';
    const soon = { timeout: 3000 };   // a window may be closing as it is looked at: then look again
    await fireAndForget(gm, `await game.actors.getName('__TEST Foe').items.getName(${JSON.stringify(spell)}).rollSpell();`);
    const cast = titled(gm, new RegExp(`Cast ${spell}`, 'i'));
    await cast.waitFor({ state: 'visible', timeout: 20_000 });
    await cast.locator('#spell-force').fill(String(force));
    await cast.getByRole('button', { name: /^next$/i }).click();
    await selectTarget(gm, target);
    const sd = gm.locator(`${CHAT_LOG} .sr-spell-defense-btn, ${CHAT_LOG} .sr-assign-damage-btn`);   // or, undefended, the car's damage
    const willing = titled(gm, /willing targets\?/i), tn = titled(gm, /^GM — /), pool = titled(gm, /Spell Pool/i), own = titled(gm, /: target number/i);
    for (let i = 0; i < 80 && !(await sd.count()); i++) {
      if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click(soon).catch(() => {});
      else if (await tn.isVisible()) {
        const text = (await tn.innerText()).replace(/\s+/g, ' ');
        said += text;
        if (setTN) await tn.locator('#sr-gm-tn').fill(String(setTN));
        await tn.getByRole('button', { name: /set target number/i }).click(soon).catch(() => {});
      }
      else if (await own.isVisible()) {   // a vehicle: its own figures, with an adjustment (p.150)
        const text = (await own.innerText()).replace(/\s+/g, ' ');
        said += text;
        if (setTN) await own.locator('input[type="number"]').fill(String(setTN - Number(text.match(/TN (\d+)/)[1])));
        await own.getByRole('button', { name: /^cast$/i }).click(soon).catch(() => {});
      }
      else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click(soon).catch(() => {});
      await gm.waitForTimeout(250);
    }
    return said;
  };

  test('Spell Defense: declared for a friend, offered to the defender alone, spent when rolled (SR3 p.183)', async ({ janitor, player2, player3 }) => {
    const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
    const sorcery = rating => ({ name: 'Sorcery', type: 'skill', system: { rating, linkedAttribute: 'willpower' } });
    const guard = await createTestActor(janitor.page, { name: '__TEST Guardian', ownerUserName: 'Player3', system: { attributes }, x: 1600, y: 1700, items: [sorcery(6)] });
    const foe = await createTestActor(janitor.page, { name: '__TEST Foe', type: 'npc', system: { attributes }, x: 1700, y: 1700, items: [sorcery(24),
      { name: 'Manabolt', type: 'spell', system: { category: 'Combat', type: 'Mana', target: 'W', drain: '(DL+1)', range: 'LOS', duration: 'Instant' } }] });
    created.push(guard.id, foe.id);

    const p3 = player3.page;
    await fireAndForget(p3, `await game.sr3e.SR3EActor.promptSpellDefenseFor(game.actors.getName('__TEST Guardian'));`);
    const declare = titled(p3, /Declare Spell Defense/i);
    await declare.waitFor({ state: 'visible', timeout: 20_000 });
    await declare.locator('#sd-sor').fill('3');
    await declare.locator('#sd-spl').fill('1');
    await declare.locator('.sr-target-row', { hasText: MAGE }).locator('.sd-subject').check();
    await declare.getByRole('button', { name: /^commit$/i }).click();
    const guardian = () => janitor.page.evaluate(() => { const a = game.actors.getName('__TEST Guardian'); return [a.system.spellDefensePool, a.system.spellPoolSpent, a.system.spellDefenseSubjects.length]; });
    await expect.poll(guardian, { timeout: 15_000 }).toEqual([4, 1, 2]);

    const gm = janitor.page;
    await foeCasts(gm);
    const sd = page => page.locator(`${CHAT_LOG} .sr-spell-defense-btn`).last();
    await sd(p3).waitFor({ timeout: 15_000 });
    await expect(sd(p3), 'the defending mage\'s player rolls it').toBeEnabled();
    await expect(sd(player2.page), 'the one protected does not').toBeDisabled();
    await clickNewestChatButton(p3, '.sr-spell-defense-btn');
    const dice = titled(p3, /Guardian — Spell Defense/i);
    await dice.waitFor({ state: 'visible', timeout: 15_000 });
    await dice.locator('#sd-dice').fill('3');
    await dice.getByRole('button', { name: /^roll$/i }).click();
    await expect.poll(guardian, { timeout: 15_000 }).toEqual([1, 1, 2]);
    await expect(gm.locator(CHAT_LOG)).toContainText(/Guardian: \d defense hits?\s*— caster successes \d+ → \d+/, { timeout: 20_000 });
    // One die is left, so it is offered again; the caster's side moves on without it.
    await expect(gm.locator(`${CHAT_LOG} .sr-spell-defense-btn`).last()).toContainText('(1 die vs TN', { timeout: 20_000 });
    await clickNewestChatButton(gm, '.sr-spell-defense-proceed-btn');
    await player2.page.locator(`${CHAT_LOG} .sr-spell-soak-btn`).last().waitFor({ timeout: 25_000 });
    await expect(player2.page.locator(`${CHAT_LOG} .sr-spell-soak-btn`).last(), 'the target resists what is left').toBeEnabled();
  });

  test('Reflecting: the declared dice beat the caster and throw the spell back (MitS p.78)', async ({ janitor, player2, player3 }) => {
    const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
    const sorcery = rating => ({ name: 'Sorcery', type: 'skill', system: { rating, linkedAttribute: 'willpower' } });
    const guard = await createTestActor(janitor.page, { name: '__TEST Guardian', ownerUserName: 'Player3', x: 1600, y: 1700, items: [sorcery(40)],
      system: { attributes, initiateGrade: 2, metamagic: [{ key: 'reflecting' }] } });
    const foe = await createTestActor(janitor.page, { name: '__TEST Foe', type: 'npc', system: { attributes }, x: 1700, y: 1700, items: [sorcery(10),
      { name: 'Manabolt', type: 'spell', system: { category: 'Combat', type: 'Mana', target: 'W', drain: '(DL+1)', range: 'LOS', duration: 'Instant' } }] });
    created.push(guard.id, foe.id);
    await janitor.page.evaluate(async n => { await game.actors.getName(n).update({ 'system.attributes.willpower.base': 2 }); }, MAGE);   // the caster scores, the 40 dice beat it

    const p3 = player3.page, gm = janitor.page;
    await fireAndForget(p3, `await game.sr3e.SR3EActor.promptSpellDefenseFor(game.actors.getName('__TEST Guardian'));`);
    const declare = titled(p3, /Declare Spell Defense/i);
    await declare.waitFor({ state: 'visible', timeout: 20_000 });
    await declare.locator('#rf-sor').fill('40');
    await declare.locator('.sr-target-row', { hasText: MAGE }).locator('.sd-subject').check();
    await declare.getByRole('button', { name: /^commit$/i }).click();
    const pool = () => gm.evaluate(() => game.actors.getName('__TEST Guardian').system.reflectingPool);
    await expect.poll(pool, { timeout: 15_000 }).toBe(40);

    await foeCasts(gm);
    const reflect = p3.locator(`${CHAT_LOG} .sr-spell-defense-btn`).last();
    await expect(reflect).toContainText('Reflect (40 dice');
    await clickNewestChatButton(p3, '.sr-spell-defense-btn');
    const dice = titled(p3, /Guardian — Spell Defense/i);
    await dice.waitFor({ state: 'visible', timeout: 15_000 });
    await dice.getByRole('button', { name: /^roll$/i }).click();
    await expect.poll(pool, { timeout: 15_000 }).toBe(0);
    await expect(p3.locator(CHAT_LOG)).toContainText(/\d+ reflecting hits/, { timeout: 15_000 });
    await p3.locator(`${CHAT_LOG} .sr-rebound-btn`).last().waitFor({ timeout: 15_000 });
    await expect(player2.page.locator(`${CHAT_LOG} .sr-rebound-btn`).last(), 'the reflector alone throws it').toBeDisabled();
    await clickNewestChatButton(p3, '.sr-rebound-btn');
    await expect(gm.locator(`${CHAT_LOG} .sr-roll-header`, { hasText: /reflects Manabolt \[F4\] → __TEST Foe/ }).first()).toBeVisible({ timeout: 20_000 });
  });

  test('banishing an insect spirit: Force doubled for the contest, its real Force saved (MitS p.128)', async ({ janitor, player2 }) => {
    const spirit = await createTestActor(janitor.page, { name: '__TEST Mantis', type: 'npc', x: 1700, y: 1800, system: {} });
    created.push(spirit.id);
    await janitor.page.evaluate(async id => { await game.actors.get(id).update({ 'flags.The2ndChumming3e': { isSpirit: true, spiritType: 'insect', insectForm: 'true', force: 6 } }); }, spirit.id);
    await fight(janitor.page, [MAGE, '__TEST Mantis']);
    const page = player2.page;
    await page.waitForFunction(({ c, s }) => game.combat?.id === c && game.combat.combatants.some(x => x.actor?.name === s), { c: combatId, s: '__TEST Mantis' }, { timeout: 15_000 });
    const dialogSays = async tn => {
      await fireAndForget(page, `await game.actors.getName(${JSON.stringify(MAGE)}).rollBanish();`);
      const dlg = titled(page, /Banish /i);
      await dlg.waitFor({ state: 'visible', timeout: 20_000 });
      await expect(dlg).toContainText(`TN = Force (${tn})`);
      await dlg.getByRole('button', { name: /cancel/i }).click();
      await dlg.waitFor({ state: 'hidden' });
    };
    await dialogSays(12);
    // The hits are given, not rolled: two net at TN 12 is not something a test can wait for.
    const html = await page.evaluate(({ n }) => { const s = game.combat.combatants.find(x => x.actor?.name === '__TEST Mantis').actor;
      return game.sr3e.SR3EActor._banishOutcomeHtml({ banisherActorId: game.actors.getName(n).id, spiritActorId: s.isToken ? s.uuid : s.id, spiritForce: 12, doubled: true, effectiveMagic: 6, banisherHits: 2 }, { successes: 0 }); }, { n: MAGE });
    expect(html).toMatch(/reduced to <strong>5</);
    await dialogSays(10);
  });

  test('Spell Defense on a car: no Resistance Test, the wound is offered (SR3 p.150)', async ({ janitor, player3 }) => {
    test.slow();   // three clients and a full cast
    const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
    const sorcery = rating => ({ name: 'Sorcery', type: 'skill', system: { rating, linkedAttribute: 'willpower' } });
    const guard = await createTestActor(janitor.page, { name: '__TEST Guardian', ownerUserName: 'Player3', system: { attributes }, x: 1600, y: 1700, items: [sorcery(6)] });
    const foe = await createTestActor(janitor.page, { name: '__TEST Foe', type: 'npc', system: { attributes }, x: 1700, y: 1700, items: [sorcery(20),
      { name: 'Powerbolt', type: 'spell', system: { category: 'Combat', type: 'Physical', target: 'B', drain: '(DL+1)', range: 'LOS', duration: 'Instant' } }] });
    const car = await createTestActor(janitor.page, { name: '__TEST Car', type: 'vehicle', x: 1800, y: 1700,
      system: { attributes: { body: { base: 3, value: 3 }, armor: { base: 2, value: 2 } } } });
    created.push(guard.id, foe.id, car.id);
    const p3 = player3.page, gm = janitor.page;
    const wounds = () => gm.evaluate(() => JSON.stringify(game.actors.getName('__TEST Car').toObject().system));
    const before = await wounds();
    await fireAndForget(p3, `await game.sr3e.SR3EActor.promptSpellDefenseFor(game.actors.getName('__TEST Guardian'));`);
    const declare = titled(p3, /Declare Spell Defense/i);
    await declare.waitFor({ state: 'visible', timeout: 20_000 });
    await declare.locator('#sd-sor').fill('2');
    expect(await declare.locator('.sh-subject').evaluateAll(cs => cs.map(c => c.closest('label').innerText).filter(t => /Car/.test(t))), 'Shielding is for people').toEqual([]);
    await declare.locator('.sr-target-row', { hasText: '__TEST Car' }).locator('.sd-subject').check();
    await declare.getByRole('button', { name: /^commit$/i }).click();
    await expect.poll(() => gm.evaluate(() => game.actors.getName('__TEST Guardian').system.spellDefensePool), { timeout: 15_000 }).toBe(2);

    const said = await foeCasts(gm, { spell: 'Powerbolt', force: 6, target: '__TEST Car', setTN: 2 });   // TN 2: a hit is certain, the defense is under test
    expect(said).toMatch(/Object Resistance 8 \+ Body 3 \+ ½ Armor 1/);
    expect(await p3.locator(`${CHAT_LOG} .sr-spell-defense-btn`).last().innerText(), 'nothing stands between').not.toContain('⚠');
    await clickNewestChatButton(p3, '.sr-spell-defense-btn');
    const dice = titled(p3, /Guardian — Spell Defense/i);
    await dice.waitFor({ state: 'visible', timeout: 15_000 });
    await dice.getByRole('button', { name: /^roll$/i }).click();
    const wound = gm.locator(`${CHAT_LOG} .sr-assign-damage-btn`, { hasText: '__TEST Car' }).last();
    await wound.waitFor({ timeout: 25_000 });
    await expect(gm.locator(CHAT_LOG)).toContainText('no Resistance Test, SR3 p.150');
    expect(await gm.locator(`${CHAT_LOG} .sr-spell-soak-btn`).count(), 'nothing to resist').toBe(0);
    expect(await wounds(), 'offered, not applied').toBe(before);
    await clickNewestChatButton(gm, '.sr-assign-damage-btn');
    await expect.poll(wounds, { timeout: 15_000 }).not.toBe(before);
  });

  test('a player casts a ward and places it with the mouse; its boundary goes with it (SR3 p.174)', async ({ janitor, player2 }) => {
    test.slow();
    const page = player2.page, gm = janitor.page;
    const regions = () => gm.evaluate(() => game.scenes.active.regions.size);
    const before = await regions();
    await page.evaluate(async () => { for (const a of foundry.applications.instances.values()) if (a.constructor.name === 'UserConfig') await a.close(); });
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(MAGE)}).sheet.options.actions.castWard.call({ actor: game.actors.getName(${JSON.stringify(MAGE)}) }, null, {});`);
    const w = titled(page, /Cast Ward/);
    await w.waitFor({ state: 'visible', timeout: 20_000 });
    expect(await w.locator('#ward-force').inputValue(), 'at most their Magic').toBe('6');
    await w.locator('#ward-force').fill('2');
    await w.locator('#ward-radius').fill('3');
    await w.getByRole('button', { name: /^cast$/i }).click();
    const place = page.locator(`${CHAT_LOG} .sr3e-place-ward-btn`).last();
    await place.waitFor({ timeout: 20_000 });      // six dice against 2
    const weeks = await place.evaluate(b => JSON.parse(b.dataset.payload).weeks);
    const at = await page.evaluate(async () => {
      await canvas.animatePan({ x: 1850, y: 1750, scale: 0.5, duration: 0 });
      return canvas.clientCoordinatesFromCanvas({ x: 1850, y: 1750 });
    });
    await clickNewestChatButton(page, '.sr3e-place-ward-btn');
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => [...document.querySelectorAll('.notification')].map(n => n.textContent).join('|'))).not.toMatch(/detonate/);
    await page.mouse.move(at.x + 5, at.y + 5, { steps: 4 });
    await page.mouse.move(at.x, at.y, { steps: 4 });
    await page.waitForTimeout(500);
    await page.mouse.down(); await page.mouse.up();
    const ward = () => gm.evaluate(caster => {
      const a = game.actors.find(x => x.type === 'ward' && x.system.creatorActorId === caster);
      const t = a && game.scenes.active.tokens.find(t => t.actorId === a.id);
      return t && a.system.regionId ? { id: a.id, force: a.system.maxForce, weeks: a.system.weeksRemaining, r: a.system.areaRadius, x: t.x, y: t.y,
        mine: a.testUserPermission(game.users.getName('Player2'), 'OWNER'), marked: !!game.scenes.active.regions.get(a.system.regionId) } : null;
    }, created[0]);
    await expect.poll(ward, { timeout: 20_000 }).not.toBeNull();
    const { id, ...is } = await ward();
    created.push(id);
    expect(is).toEqual({ force: 2, weeks, r: 3, x: 1800, y: 1700, mine: true, marked: true });
    await page.locator(`${CHAT_LOG} .sr-drain-btn`).last().waitFor({ timeout: 10_000 });
    await gm.evaluate(id => game.actors.get(id).delete(), id);
    await expect.poll(regions, { timeout: 10_000, message: 'the boundary mark goes with the ward' }).toBe(before);
  });

  test('a weak spell and a mana spell at a car: warned, never refused (SR3 p.150)', async ({ janitor }) => {
    test.slow();
    const gm = janitor.page;
    const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
    const bolt = (name, type) => ({ name, type: 'spell', system: { category: 'Combat', type, target: type === 'Mana' ? 'W' : 'B', drain: '(DL+1)', range: 'LOS', duration: 'Instant' } });
    const foe = await createTestActor(gm, { name: '__TEST Foe', type: 'npc', system: { attributes }, x: 1700, y: 1700,
      items: [{ name: 'Sorcery', type: 'skill', system: { rating: 20, linkedAttribute: 'willpower' } }, bolt('Powerbolt', 'Physical'), bolt('Manabolt', 'Mana')] });
    const car = await createTestActor(gm, { name: '__TEST Car', type: 'vehicle', x: 1800, y: 1700,
      system: { attributes: { body: { base: 3, value: 3 }, armor: { base: 2, value: 2 } } } });
    created.push(foe.id, car.id);
    for (const [spell, force, says, not] of [['Powerbolt', 2, /Armor 2 is at least Force 2: no effect/, /mana spells do not affect/], ['Manabolt', 6, /mana spells do not affect vehicles/, /is at least Force/]]) {
      await clearChatAll(gm);
      await foeCasts(gm, { spell, force, target: '__TEST Car', setTN: 2 });
      await gm.locator(`${CHAT_LOG} .sr-assign-damage-btn`, { hasText: '__TEST Car' }).last().waitFor({ timeout: 20_000 });
      const said = await gm.locator(CHAT_LOG).innerText();
      expect(said, spell).toMatch(says);
      expect(said, spell).not.toMatch(not);
    }
    // An armour mod counts: Armor 2 + 2 is a half of 2, one more on the target number. An adjustment lands on the card.
    await clearChatAll(gm);
    await gm.evaluate(() => game.actors.getName('__TEST Car').createEmbeddedDocuments('Item', [{ name: 'Vehicle Armor (Vehicle)', type: 'vehiclemod', system: { rating: 2 } }]));
    const own = await foeCasts(gm, { spell: 'Powerbolt', force: 6, target: '__TEST Car', setTN: 4 });
    expect(own).toMatch(/Object Resistance 8 \+ Body 3 \+ ½ Armor 2 .*TN 13/);
    expect(await gm.locator(CHAT_LOG).innerText()).toMatch(/vs TN 4\b/);
  });
});
