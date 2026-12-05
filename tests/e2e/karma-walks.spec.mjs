/**
 * The rest of the Karma audit's live walk — TODO 220's "Still to walk" and TODO 212's "Learned <new skill>" undo.
 *
 *   · A held roll at TN 7 whose re-rolled failure comes up 6: the 💥 card first, then back to a 🍀 card (dice forced).
 *   · A held grenade: no blast marker while held, ONE when ✔ Done resolves it; the ⏳ panel lists the hold until then.
 *   · Spend Karma: "Learned <new skill>" through the real Browse Skills dialog, then the GM's ↺ removes the skill item;
 *     a gear "Power Focus (Rating 2)" is offered at 10 and not again once bonded; a specialisation over twice its base
 *     shows the amber "over N".
 *
 * karma.spec.mjs walks the rest (re-roll ×2, extra dice, Power Point undo). Unit coverage: tests/karma-uses.test.mjs.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, fireAndForget, clickNewestChatButton } from './foundry.mjs';

const ROLLER  = '__TEST KW Roller';
const THROWER = '__TEST KW Thrower';
const BUYER   = '__TEST KW Buyer';
const MAGE    = '__TEST KW Mage';
const SYS = 'The2ndChumming3e';

/**
 * Force the dice: while `_rollWave` is on the stack, Math.random returns the queued values (face = ⌊r×6⌋+1),
 * everything else (ids, scatter) stays random. `faces` is a list of die faces 1-6.
 */
const forceFaces = (page, faces) => page.evaluate(f => {
  window.__sr3eForced = [...f];
  if (!window.__sr3eRandom) {
    window.__sr3eRandom = Math.random;
    Math.random = function () {
      if (window.__sr3eForced?.length && (new Error().stack ?? '').includes('_rollWave')) {
        return (window.__sr3eForced.shift() - 1) / 6 + 0.01;
      }
      return window.__sr3eRandom.call(Math);
    };
  }
}, faces);
const unforce = page => page.evaluate(() => {
  if (window.__sr3eRandom) { Math.random = window.__sr3eRandom; delete window.__sr3eRandom; }
  delete window.__sr3eForced;
}).catch(() => {});

/** The newest message whose content includes `text` and which is newer than `afterId`. */
const newestMsg = (page, text, afterId = null, flag = null) => page.waitForFunction(({ t, prev, f, sys }) => {
  const msgs = game.messages.contents;
  const from = prev ? msgs.findIndex(m => m.id === prev) + 1 : 0;
  const m = msgs.slice(from).findLast(x => x.content.includes(t) && (!f || x.getFlag(sys, f)));
  return m ? m.id : null;
}, { t: text, prev: afterId, f: flag, sys: SYS }, { timeout: 20_000 }).then(h => h.jsonValue());

/** Open the Spend Karma calculator on `name` from `page` and return its dialog locator. */
async function openCalculator(page, name) {
  await fireAndForget(page, `const a = game.actors.getName(${JSON.stringify(name)}); await a.sheet.render(true); await a.sheet.constructor._onSpendKarmaCalculator.call(a.sheet);`);
  const calc = page.locator('.application.dialog').filter({ has: page.locator('input[name="karma-choice"]') }).last();
  await calc.waitFor({ state: 'visible', timeout: 20_000 });
  return calc;
}
const rowText = (calc, value) => calc.evaluate((d, v) => d.querySelector(`input[name="karma-choice"][value="${v}"]`)?.closest('label')?.textContent.replace(/\s+/g, ' ').trim() ?? null, value);

test.describe('the Karma audit, the rest of the live walk (TODO 220, 212)', () => {
  let created = [];

  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); created = []; });

  test.afterEach(async ({ janitor, player2 }) => {
    await unforce(player2.page);
    await unforce(janitor.page);
    await janitor.page.evaluate(async names => {
      const ids = game.messages.contents.filter(m => names.some(n => m.content.includes(n))
        || names.some(n => m.speaker?.alias === n)).map(m => m.id);
      if (ids.length) await ChatMessage.deleteDocuments(ids);
      const scene = game.scenes.active;
      const before = window.__kwRegionsBefore;
      const regions = before ? scene?.regions?.filter(r => !before.includes(r.id)) ?? [] : [];
      delete window.__kwRegionsBefore;
      if (regions.length) await scene.deleteEmbeddedDocuments('Region', regions.map(r => r.id));
      for (const app of foundry.applications.instances.values()) if (app.constructor.name === 'DialogV2') app.close();
    }, [ROLLER, THROWER, BUYER, MAGE]).catch(() => {});
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
  });

  test('a re-rolled 6 at TN 7 goes through 💥 and comes back to the 🍀 card', async ({ player2, janitor }) => {
    const roller = await createTestActor(janitor.page, { name: ROLLER, ownerUserName: 'Player2', withToken: false,
      system: { karmaPool: 5, karmaPoolSpent: 0 } });
    created.push(roller.id);
    const p2 = player2.page;

    // Two dice at TN 7: both fail (2, 3) → held.
    await forceFaces(p2, [2, 3]);
    await fireAndForget(p2, `await game.actors.getName(${JSON.stringify(ROLLER)}).rollPool(2, 7, ${JSON.stringify(`${ROLLER} tn7`)}, { karmaHold: true, skipWoundMod: true, skipSustainMod: true });`);
    const h1 = await newestMsg(p2, `${ROLLER} tn7`, null, 'karmaHold');

    // Re-roll the two failures: a 6 (explodes at TN 7) and a 1.
    await forceFaces(p2, [6, 1]);
    await clickNewestChatButton(p2, '.sr-karma-btn[data-karma="reroll"]');
    await expect.poll(() => janitor.page.evaluate(n => game.actors.getName(n).system.karmaPoolSpent, ROLLER),
      { message: 'the first re-roll costs 1' }).toBe(1);
    const wave = await p2.waitForFunction(prev => {
      const msgs = game.messages.contents; const i = msgs.findIndex(m => m.id === prev);
      return msgs.slice(i + 1).find(m => m.content.includes('sr-explode-btn'))?.id ?? null;
    }, h1, { timeout: 20_000 }).then(h => h.jsonValue());
    const noHoldYet = await p2.evaluate(id => !game.messages.get(id).getFlag('The2ndChumming3e', 'karmaHold'), wave);
    expect(noHoldYet, 'the 💥 wave card comes first, not a hold').toBe(true);

    // The explosion: 6 + 5 = 11 ≥ 7 → one success, then the roll is held again.
    await forceFaces(p2, [5]);
    await clickNewestChatButton(p2, '.sr-explode-btn');
    const h2 = await newestMsg(p2, `${ROLLER} tn7`, wave, 'karmaHold');
    const held = await p2.evaluate(id => {
      const s = game.messages.get(id).getFlag('The2ndChumming3e', 'karmaHold');
      return { rerolls: s.karmaRerolls, dice: s.dice.map(d => ({ faces: d.faces, success: d.success })) };
    }, h2);
    expect(held.rerolls, 'back on a 🍀 card that counts the re-roll').toBe(1);
    expect(held.dice[0], 'the re-rolled 6 exploded to 11, a success').toEqual({ faces: [6, 5], success: true });
    expect(held.dice[1].success).toBe(false);

    await clickNewestChatButton(p2, '.sr-karma-done-btn');
    const result = await p2.waitForFunction(prev => {
      const msgs = game.messages.contents; const i = msgs.findIndex(m => m.id === prev);
      const m = msgs.slice(i + 1).find(x => x.content.includes('tn7') && !x.getFlag('The2ndChumming3e', 'karmaHold'));
      return m ? m.content.match(/<strong>(\d+)<\/strong>\s*success/)?.[1] ?? 'posted' : null;
    }, h2, { timeout: 20_000 }).then(h => h.jsonValue());
    expect(result, '✔ Done resolves with the exploded success').toBe('1');
  });

  test('a held grenade draws ONE blast marker, on ✔ Done; the ⏳ panel lists it until then', async ({ janitor }) => {
    const gm = janitor.page;
    const thrower = await createTestActor(gm, { name: THROWER, withToken: false, system: { karmaPool: 3, karmaPoolSpent: 0 } });
    created.push(thrower.id);
    const before = await gm.evaluate(() => {
      const s = game.scenes.active; if (!s) return null;
      window.__kwRegionsBefore = s.regions.map(r => r.id);
      return s.regions.size;
    });
    test.skip(before === null, 'no active scene to draw a blast on');

    await forceFaces(gm, [2, 3, 4]);   // TN 4 → hits, no explosion
    await fireAndForget(gm, `const s = game.scenes.active; const c = { x: s.dimensions.sceneX + 400, y: s.dimensions.sceneY + 400 };
      await game.actors.getName(${JSON.stringify(THROWER)}).rollPool(3, 4, ${JSON.stringify(`${THROWER} grenade`)}, {
        karmaHold: true, skipWoundMod: true, skipSustainMod: true, isWeaponRoll: true, isAoE: true,
        aoeCenter: c, aoeRadius: 10, aoeThrowerCenter: { x: c.x - 300, y: c.y }, rawDamage: '10S',
        damageBase: { power: 10, level: 'S', isStun: false } });`);
    const hold = await newestMsg(gm, `${THROWER} grenade`, null, 'karmaHold');

    const panel = () => gm.evaluate(id => game.sr3e.SR3EOpenSteps.openSteps()
      .some(r => r.message.id === id && r.step.key.includes('sr-karma-done-btn')), hold);
    await expect.poll(panel, { message: 'the ⏳ panel lists the held roll' }).toBe(true);
    expect(await gm.evaluate(() => game.scenes.active.regions.size), 'no marker while held').toBe(before);

    await clickNewestChatButton(gm, '.sr-karma-done-btn');
    await expect.poll(() => gm.evaluate(() => game.scenes.active.regions.filter(r => !window.__kwRegionsBefore.includes(r.id)).length),
      { message: 'exactly one blast marker', timeout: 20_000 }).toBe(1);
    // Give a duplicate a chance to appear before declaring it single.
    await gm.waitForTimeout(1500);
    expect(await gm.evaluate(() => game.scenes.active.regions.filter(r => !window.__kwRegionsBefore.includes(r.id)).length)).toBe(1);
    await expect.poll(panel, { message: 'the ⏳ row goes once decided' }).toBe(false);
  });

  test('"Learned <new skill>" through the calculator, and the GM\'s ↺ removes the skill (TODO 212)', async ({ janitor }) => {
    const gm = janitor.page;
    const buyer = await createTestActor(gm, { name: BUYER, withToken: false, system: { karma: 10 } });
    created.push(buyer.id);
    const SKILL = 'Etiquette';
    expect(await gm.evaluate(([n, s]) => game.actors.getName(n).items.some(i => i.name === s), [BUYER, SKILL])).toBe(false);

    const calc = await openCalculator(gm, BUYER);
    await calc.evaluate(d => { d.querySelector('input[value="learn:new"]').checked = true; });
    await calc.getByRole('button', { name: /Spend Karma/i }).click();

    const browse = gm.locator('.application.dialog').filter({ has: gm.locator('#sk-filter') }).last();
    await browse.waitFor({ state: 'visible', timeout: 20_000 });
    await browse.locator('#sk-filter').fill(SKILL.toLowerCase());
    await browse.evaluate((d, s) => [...d.querySelectorAll('.sk-row')].find(r => r.querySelector('span:nth-child(2)')?.textContent.trim() === s).click(), SKILL);
    await browse.getByRole('button', { name: /Add to Character/i }).click();

    await expect.poll(() => gm.evaluate(([n, s]) => game.actors.getName(n).items.find(i => i.name === s)?.system.rating ?? null, [BUYER, SKILL]),
      { message: 'the new skill at rating 1' }).toBe(1);
    const spent = await gm.evaluate(n => { const a = game.actors.getName(n);
      return { karma: a.system.karma, line: a.system.ledger.filter(e => e.kind === 'karma').at(-1) }; }, BUYER);
    expect(spent.karma, 'a new skill costs 1 (SR3 p.245)').toBe(9);
    expect(spent.line.reason).toBe(`Learned ${SKILL}`);

    // ↺ from the ledger line.
    await gm.waitForFunction(n => !!game.actors.getName(n).sheet.element?.querySelector('[data-action="undoKarmaSpend"]'), BUYER, { timeout: 20_000 });
    await gm.evaluate(n => [...game.actors.getName(n).sheet.element.querySelectorAll('[data-action="undoKarmaSpend"]')].at(-1).click(), BUYER);
    const undo = gm.locator('.application.dialog').filter({ has: gm.locator('.undo-refund') }).last();
    await undo.waitFor({ state: 'visible', timeout: 20_000 });
    const rows = await undo.evaluate(d => [...d.querySelectorAll('label')].map(l => ({ t: l.textContent.replace(/\s+/g, ' ').trim(), box: !!l.querySelector('input[type="checkbox"]') })));
    expect(rows[0].t, 'the refund first').toBe('Refund 1 Good Karma');
    expect(rows.some(r => r.t.includes(SKILL)), 'a row names the skill to remove').toBe(true);
    expect(rows.every(r => r.box), 'every row untickable').toBe(true);
    await undo.getByRole('button', { name: /Undo/i }).click();

    await expect.poll(() => gm.evaluate(([n, s]) => game.actors.getName(n).items.some(i => i.name === s), [BUYER, SKILL]),
      { message: 'the skill item is removed' }).toBe(false);
    const after = await gm.evaluate(n => { const a = game.actors.getName(n);
      return { karma: a.system.karma, lines: a.system.ledger.filter(e => e.kind === 'karma').map(e => ({ why: e.reason, undone: !!e.reverted })) }; }, BUYER);
    expect(after.karma, 'the Karma is back').toBe(10);
    expect(after.lines.at(-2)).toMatchObject({ why: `Learned ${SKILL}`, undone: true });
    expect(after.lines.at(-1).why).toMatch(/^↺ Undid: /);
  });

  test('a gear Power Focus (Rating 2) bonds at 10; an over-ceiling specialisation is amber', async ({ janitor }) => {
    const gm = janitor.page;
    const mage = await createTestActor(gm, { name: MAGE, withToken: false,
      system: { karma: 30, magicType: 'Full Magician', attributes: { magic: { base: 6 }, intelligence: { base: 6 } } },
      items: [
        { name: 'Power Focus (Rating 2)', type: 'gear', system: { rating: 2 } },
        { name: 'Biotech', type: 'skill', system: { rating: 1, category: 'Technical Skills', linkedAttribute: 'intelligence',
          specialisations: [{ name: 'First Aid', level: 2 }] } },
      ] });
    created.push(mage.id);
    const ids = await gm.evaluate(n => { const a = game.actors.getName(n);
      const f = a.items.find(i => i.name.startsWith('Power Focus')); return { focus: f?.id, focusName: f?.name, skill: a.items.find(i => i.type === 'skill' && i.name === 'Biotech')?.id, names: a.items.map(i => i.name) }; }, MAGE);
    expect(ids.focus, `items: ${ids.names}`).toBeTruthy();

    let calc = await openCalculator(gm, MAGE);
    const focusRow = await rowText(calc, `focus:${ids.focus}`);
    expect(focusRow, 'offered at Force 2').toContain('Force 2');
    expect(await calc.evaluate((d, v) => d.querySelector(`input[value="${v}"]`).dataset.cost, `focus:${ids.focus}`), 'power focus: 5 × Force (SR3 p.190)').toBe('10');

    // Base 1, specialisation at +2 (3 dice) → raising it to 4 is over the ceiling of 3 (SR3 p.84).
    const specRow = await calc.evaluate((d, v) => {
      const span = [...d.querySelector(`input[value="${v}"]`).closest('label').querySelectorAll('span')].find(s => /^over \d/.test(s.textContent.trim()));
      return span ? { text: span.textContent.trim(), amber: span.getAttribute('style')?.includes('--sr-amber') } : null;
    }, `skill:${ids.skill}:improvespec:0`);
    expect(specRow, 'the amber "over N"').toEqual({ text: 'over 3', amber: true });

    await calc.evaluate((d, v) => { d.querySelector(`input[value="${v}"]`).checked = true; }, `focus:${ids.focus}`);
    await calc.getByRole('button', { name: /Spend Karma/i }).click();
    await expect.poll(() => gm.evaluate(n => game.actors.getName(n).system.karma, MAGE), { message: 'bonding costs 10' }).toBe(20);
    expect(await gm.evaluate(([n, id]) => game.actors.getName(n).items.get(id).getFlag('The2ndChumming3e', 'bonded'), [MAGE, ids.focus])).toBe(true);

    calc = await openCalculator(gm, MAGE);
    expect(await rowText(calc, `focus:${ids.focus}`), 'a bonded focus is not offered again').toBeNull();
    await calc.getByRole('button', { name: /Cancel/i }).click();
  });
});
