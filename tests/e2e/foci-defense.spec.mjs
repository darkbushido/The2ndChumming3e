/**
 * Foci in Spell Defense, shielding, Dispelling, banishing and Centering; focus addiction; the secret cast — LIVE-CHECKS.md §162, §156
 * (TODO 419, 369). SR3 p.190, MitS pp.44-46. Every focus is already bonded and active here: adding and bonding are in `foci.spec.mjs`.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, clickNewestChatButton, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Foci Mage', FOE = '__TEST Foci Foe', WET = '__TEST Elemental';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const skill = (name, rating) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'willpower' } });
const focus = (name, focusKind, focusForce, focusFor = '', bonded = true) =>
  ({ name, type: 'gear', system: { focusKind, focusForce, focusFor, focusActive: true }, flags: { The2ndChumming3e: { bonded } } });

test.describe('foci beyond the cast', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], combatId = null, was = null;

  test.beforeEach(async ({ janitor }) => {
    const gm = janitor.page;
    await clearChatAll(gm); await sweepTestActors(gm);
    created = []; combatId = null;
    was = await gm.evaluate(async sys => { const v = game.settings.get(sys, 'gmApprovesTN'); await game.settings.set(sys, 'gmApprovesTN', 'off'); return v; }, SYSTEM);
    // Spell Pool: (Intelligence 5 + Willpower 5 + Magic 6) / 3 = 5. Bonded and active Force: 3+2+4+3+9+2+3 = 26.
    created.push((await createTestActor(gm, { name: MAGE, ownerUserName: 'Player2', x: 1500, y: 1700,
      system: { attributes, initiateGrade: 2, metamagic: [{ key: 'shielding' }, { key: 'centering' }], astralMode: 'dual' },
      items: [skill('Sorcery', 6), skill('Conjuring', 6), skill('Centering (Chant)', 2),
        { name: 'Detect Enemies', type: 'spell', system: { category: 'Detection', type: 'Mana', target: '4', drain: '(F/2)M', range: 'Touch', duration: 'Sustained' } },
        focus('Battle Ring', 'category', 3, 'Combat'), focus('Power Rod', 'power', 2), focus('Fire Wand', 'specific', 4, 'Fireball'),
        focus('Water Charm', 'spirit', 3, 'water elemental'), focus('Guard Torc', 'spelldefense', 9), focus('Shield Stone', 'shielding', 2),
        focus('Chant Beads', 'centering', 3), focus('Loose Ring', 'category', 2, 'Combat', false)] })).id);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    await closeDialogs(player2.page, player3.page, gm);
    await gm.evaluate(({ s, v }) => game.settings.set(s, 'gmApprovesTN', v), { s: SYSTEM, v: was });
    if (combatId) await gm.evaluate(id => game.combats.get(id)?.delete(), combatId).catch(() => {});
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  const spent = page => page.evaluate(n => Object.fromEntries(game.actors.getName(n).items.filter(i => i.system.focusSpent > 0).map(i => [i.name, i.system.focusSpent])), MAGE);
  const refresh = gm => gm.evaluate(async n => { const a = game.actors.getName(n); await a.updateEmbeddedDocuments('Item', a.items.filter(i => i.system.focusSpent > 0).map(i => ({ _id: i.id, 'system.focusSpent': 0 }))); }, MAGE);
  /** The Focus dice window: what it offers, `{ name: dice left }`; `add` = dice by name. */
  const focusWindow = async (page, add = {}) => {
    const w = titled(page, /Focus dice/i);
    await w.waitFor({ state: 'visible', timeout: 20_000 });
    const offers = await w.locator('label').evaluateAll(ls => Object.fromEntries(ls.map(l => [l.querySelector('span').firstChild.textContent.trim(), Number(l.querySelector('input').max)])));
    for (const [n, d] of Object.entries(add)) await w.locator('label', { hasText: n }).locator('input').fill(String(d));
    await w.getByRole('button', { name: /add to the roll/i }).click();
    await expect(w).toBeHidden({ timeout: 10_000 });
    return offers;
  };
  const onSheet = (page, action) => page.evaluate(async ({ n, action }) => { const s = game.actors.getName(n).sheet; s._activeTab = 'magic'; await s.render({ force: true });
    s.element.querySelector(`[data-action="${action}"]`).click(); }, { n: MAGE, action });

  test('Spell Defense offers the category, power and spell defense foci; shielding its own (SR3 p.190, MitS p.45)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    created.push((await createTestActor(gm, { name: FOE, type: 'npc', x: 1700, y: 1700, system: { attributes }, items: [skill('Sorcery', 24),
      { name: 'Manabolt', type: 'spell', system: { category: 'Combat', type: 'Mana', target: 'W', drain: '(DL+1)', range: 'LOS', duration: 'Instant' } }] })).id);
    await fireAndForget(page, `await game.sr3e.SR3EActor.promptSpellDefenseFor(game.actors.getName(${JSON.stringify(MAGE)}));`);
    const declare = titled(page, /Declare Spell Defense/i);
    await declare.waitFor({ state: 'visible', timeout: 20_000 });
    await declare.locator('#sd-sor').fill('3'); await declare.locator('#sh-sor').fill('1');
    await declare.locator('.sr-target-row', { hasText: MAGE }).locator('.sd-subject').first().check();
    await declare.getByRole('button', { name: /^commit$/i }).click();
    expect(await focusWindow(page, { 'Shield Stone': 2 }), 'only the shielding focus').toEqual({ 'Shield Stone': 2 });
    await expect.poll(() => gm.evaluate(n => game.actors.getName(n).system.shieldingDice, MAGE), { timeout: 15_000 }).toBe(3);

    await fireAndForget(gm, `await game.actors.getName(${JSON.stringify(FOE)}).items.getName('Manabolt').rollSpell();`);
    const cast = titled(gm, /Cast Manabolt/i);
    await cast.waitFor({ state: 'visible', timeout: 20_000 });
    await cast.locator('#spell-force').fill('4');
    await cast.getByRole('button', { name: /^next$/i }).click();
    await selectTarget(gm, MAGE);
    const sd = page.locator(`${CHAT_LOG} .sr-spell-defense-btn`), willing = titled(gm, /willing targets\?/i), pool = titled(gm, /Spell Pool/i);
    for (let i = 0; i < 80 && !(await sd.count()); i++) {
      if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {});
      else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
      await gm.waitForTimeout(250);
    }
    await clickNewestChatButton(page, '.sr-spell-defense-btn');
    const dice = titled(page, /— Spell Defense$/i);
    await dice.waitFor({ state: 'visible', timeout: 15_000 });
    await dice.locator('#sd-dice').fill('3');
    await dice.getByRole('button', { name: /^roll$/i }).click();
    expect(await focusWindow(page, { 'Battle Ring': 2, 'Guard Torc': 5 }), 'the Force 9 torc stops at the Spell Pool').toEqual({ 'Battle Ring': 3, 'Power Rod': 2, 'Guard Torc': 5 });
    await expect(page.locator(CHAT_LOG)).toContainText(/Battle Ring \+2, Guard Torc \+5|Guard Torc \+5, Battle Ring \+2/, { timeout: 20_000 });
    expect(await spent(page)).toEqual({ 'Shield Stone': 2, 'Battle Ring': 2, 'Guard Torc': 5 });
  });

  test('Dispelling: the category focus for its own category, nothing when it is not stated (SR3 p.190)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const dispel = async cat => {
      await clearChatAll(gm);
      await expect(page.locator(`${CHAT_LOG} .chat-message`)).toHaveCount(0, { timeout: 15_000 });
      await onSheet(page, 'dispelSpell');
      const d = titled(page, /— Dispel Spell/);
      await d.waitFor({ state: 'visible', timeout: 15_000 });
      await d.locator('#dispel-drain').fill('(F/2)S'); await d.locator('#dispel-cat').selectOption(cat);
      await d.getByRole('button', { name: /roll dispel/i }).click();
      const p = titled(page, /Spell Pool \(Dispel\)/);
      await p.waitFor({ state: 'visible', timeout: 15_000 });
      await p.getByRole('button', { name: /confirm/i }).click();
    };
    await dispel('Combat');
    expect(await focusWindow(page, { 'Battle Ring': 3 })).toEqual({ 'Battle Ring': 3 });
    await expect(page.locator(CHAT_LOG)).toContainText('Battle Ring +3', { timeout: 20_000 });
    await refresh(gm);
    await dispel('');
    await expect(page.locator(CHAT_LOG)).toContainText(/Dispel \[F4\]/, { timeout: 20_000 });
    expect(await titled(page, /Focus dice/i).count()).toBe(0);
  });

  test('banishing: the spirit focus for its own kind, the power focus for any (SR3 p.190)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const wet = await createTestActor(gm, { name: WET, type: 'npc', x: 1700, y: 1800 });
    created.push(wet.id);
    combatId = await gm.evaluate(async ({ ids }) => { const c = await Combat.create({ scene: game.scenes.active.id, active: true });
      await c.createEmbeddedDocuments('Combatant', game.scenes.active.tokens.filter(t => ids.includes(t.actorId)).map(t => ({ actorId: t.actorId, tokenId: t.id, sceneId: game.scenes.active.id, initiative: 9 })));
      return c.id; }, { ids: created });
    for (const [key, want] of [['water_elemental', { 'Power Rod': 2, 'Water Charm': 3 }], ['fire_elemental', { 'Power Rod': 2 }]]) {
      await gm.evaluate(async ({ id, key }) => { for (const t of game.scenes.active.tokens.filter(t => t.actorId === id)) await t.actor.update({ 'flags.The2ndChumming3e': { isSpirit: true, spiritTypeKey: key, force: 4 } }); }, { id: wet.id, key });
      await page.waitForFunction(({ c, key }) => game.combat?.id === c && game.combat.combatants.some(x => x.actor?.getFlag('The2ndChumming3e', 'spiritTypeKey') === key), { c: combatId, key }, { timeout: 15_000 });
      await onSheet(page, 'banishSpirit');
      const d = titled(page, /— Banish __TEST/);
      await d.waitFor({ state: 'visible', timeout: 15_000 });
      await d.locator('#ban-conj').fill('1');
      await d.getByRole('button', { name: /roll banish/i }).click();
      expect(await focusWindow(page), key).toEqual(want);
    }
  });

  test('Centering is filled in, capped at the skill; too many foci call for a Magic Test (MitS pp.44-45)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await fireAndForget(page, `await game.sr3e.SR3EMetamagic.promptCentering(game.actors.getName(${JSON.stringify(MAGE)}), { uses: ['success'], testTN: 4 });`);
    const c = titled(page, /— Centering/);
    await c.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(c).toContainText('Chant Beads');
    expect(await c.locator('#sr-cen-focus').inputValue(), 'Force 3, Centering 2').toBe('2');
    await c.locator('#sr-cen-focus').fill('1');
    await c.getByRole('button', { name: /don.t center/i }).click();

    await onSheet(page, 'focusAddiction');
    await expect(page.locator(CHAT_LOG)).toContainText('Foci Force 26 is more than twice Magic (12)', { timeout: 20_000 });
    await expect(page.locator(CHAT_LOG)).toContainText('against TN 13');
    await expect(page.locator(`${CHAT_LOG} .sr-magicloss-btn`).last()).toContainText('Magic Loss check — focus addiction');
    await gm.evaluate(async n => { const a = game.actors.getName(n); await a.updateEmbeddedDocuments('Item', a.items.filter(i => ['Guard Torc', 'Fire Wand', 'Battle Ring'].includes(i.name)).map(i => ({ _id: i.id, 'system.focusActive': false }))); }, MAGE);
    await expect.poll(() => page.evaluate(n => !!game.actors.getName(n).sheet.element.querySelector('[data-action="focusAddiction"]'), MAGE), { timeout: 15_000 }).toBe(false);   // 10 against 12
  });

  test('the MitS foci: what + Add a focus says, and one read from its name (MitS pp.44-45)', async ({ player2 }) => {
    const page = player2.page;
    await onSheet(page, 'focusAdd');
    const w = titled(page, /Add a focus/);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    await w.locator('#fc-force').fill('2');
    for (const [k, karma, cost] of [['spelldefense', 6, '150,000'], ['shielding', 8, '190,000'], ['centering', 6, '150,000']]) {
      await w.locator('#fc-kind').selectOption(k);
      const note = await w.locator('#fc-note').innerText();
      expect(note).toContain(`Book price ${cost}¥`); expect(note).toContain(`bonding ${karma} Karma`);
    }
    await w.getByRole('button', { name: /cancel/i }).click();
    const read = await page.evaluate(async n => { const a = game.actors.getName(n); await a.createEmbeddedDocuments('Item', [{ name: 'Shielding Focus 2', type: 'gear' }]);
      const f = game.sr3e.SR3EFoci.list(a).find(x => x.name === 'Shielding Focus 2'); return f && [f.kind, f.force]; }, MAGE);
    expect(read).toEqual(['shielding', 2]);
  });

  test('a secret cast, rolled by the GM, asks for no focus dice (TODO 369)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(async n => { const a = game.actors.getName(n); await a.createEmbeddedDocuments('Item', [{ name: 'Seeing Glass', type: 'gear', system: { focusKind: 'category', focusForce: 3, focusFor: 'Detection', focusActive: true }, flags: { The2ndChumming3e: { bonded: true } } }]); }, MAGE);
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(MAGE)}).items.getName('Detect Enemies').rollSpell();`);
    const d = titled(page, /Cast Detect Enemies/);
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    await d.locator('#spell-force').fill('4');
    expect(await d.locator('#spell-gmroll').isChecked(), 'secret by default').toBe(true);
    await d.getByRole('button', { name: /^next$/i }).click();
    const secret = titled(gm, /Secret: __TEST Foci Mage casts Detect Enemies/);
    let asked = 0;
    for (let i = 0; i < 80 && !(await secret.isVisible()); i++) {
      asked += await titled(page, /Focus dice/i).count();
      const pool = titled(page, /Spell Pool/i), t = page.locator('.application.dialog').filter({ hasText: /takes the sense|the sense|subject/i }).first();
      if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
      else if (await t.isVisible()) await t.locator('footer button, .form-footer button').first().click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(250);
    }
    await expect(secret).toBeVisible();
    expect(asked, 'no focus window').toBe(0);
    await secret.getByRole('button', { name: /cancel/i }).click();
  });
});
