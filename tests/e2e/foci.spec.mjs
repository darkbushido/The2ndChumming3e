/**
 * A spell focus from the player's own sheet: added, activated, bonded, spent on the cast and the Drain, back next Combat Turn —
 * LIVE-CHECKS.md §156 (SR3 pp.189-191).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, clickNewestChatButton, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Focus Mage';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();

test.describe('spell foci', () => {
  test.describe.configure({ timeout: 300_000 });
  let id = null, gmWas = null, combatId = null;

  test.beforeEach(async ({ janitor }) => {
    await clearChatAll(janitor.page); await sweepTestActors(janitor.page);
    gmWas = await janitor.page.evaluate(async sys => { const was = game.settings.get(sys, 'gmApprovesTN'); await game.settings.set(sys, 'gmApprovesTN', 'off'); return was; }, SYSTEM);
    const spell = (name, category) => ({ name, type: 'spell', system: { category, type: 'Physical', target: '4', drain: '(F/2)M', range: 'LOS', duration: 'Instant' } });
    ({ id } = await createTestActor(janitor.page, { name: MAGE, ownerUserName: 'Player2', x: 1500, y: 1700,
      system: { attributes: { body: { base: 4 }, quickness: { base: 4 }, charisma: { base: 4 }, intelligence: { base: 4 }, willpower: { base: 5 }, magic: { base: 6 } } },
      items: [{ name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } }, spell('Armor', 'Manipulation'), spell('Heal', 'Health')] }));
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(player2.page, janitor.page);
    await janitor.page.evaluate(async ({ sys, was, c }) => { await game.settings.set(sys, 'gmApprovesTN', was); await game.combats.get(c)?.delete(); }, { sys: SYSTEM, was: gmWas, c: combatId });
    await deleteActors(janitor.page, [id]); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  test('added, activated, bonded, split between the cast and its Drain, and back next Combat Turn', async ({ janitor, player2 }) => {
    const page = player2.page;
    const block = () => page.evaluate(n => { const el = game.actors.getName(n).sheet.element, row = [...el.querySelectorAll('.item-row')].filter(r => r.querySelector('[data-action="focusActive"]')).map(r => r.innerText.replace(/\s+/g, ' ')); return { rows: row, text: el.textContent.replace(/\s+/g, ' ') }; }, MAGE);
    const click = (action, i = 0) => page.evaluate(({ n, action, i }) => game.actors.getName(n).sheet.element.querySelectorAll(`[data-action="${action}"]`)[i].click(), { n: MAGE, action, i });
    const warned = () => page.evaluate(() => window.__fociWarns.join(' | '));
    await page.evaluate(async n => {
      window.__fociWarns = []; const w = ui.notifications.warn.bind(ui.notifications); ui.notifications.warn = (m, o) => { window.__fociWarns.push(String(m)); return w(m, o); };
      const s = game.actors.getName(n).sheet; s._activeTab = 'magic'; await s.render({ force: true });
    }, MAGE);
    const add = async (kind, force, serves) => {
      const before = (await block()).rows.length;
      await click('focusAdd');
      const w = titled(page, /Add a focus/);
      await w.waitFor({ state: 'visible', timeout: 15_000 });
      await w.locator('#fc-kind').selectOption(kind); await w.locator('#fc-force').fill(String(force)); await w.locator('#fc-for').fill(serves);
      const note = await w.locator('#fc-note').innerText();
      await w.getByRole('button', { name: /^add$/i }).click();
      await expect.poll(async () => (await block()).rows.length, { timeout: 15_000 }).toBe(before + 1);
      return note;
    };
    /** Cast on the mage themself; `dice` goes in the focus window, null expects none. */
    const cast = async (spell, dice) => {
      await clearChatAll(janitor.page);
      await fireAndForget(page, `await game.actors.getName(${JSON.stringify(MAGE)}).items.getName('${spell}').rollSpell();`);
      const d = titled(page, new RegExp(`Cast ${spell}`));
      await d.waitFor({ state: 'visible', timeout: 20_000 });
      await d.locator('#spell-force').fill('4');
      await d.getByRole('button', { name: /^next$/i }).click();
      await selectTarget(page, MAGE);
      const willing = titled(page, /willing targets\?/i), pool = titled(page, /Spell Pool/i), foci = titled(page, /Focus dice/i), drain = page.locator(`${CHAT_LOG} .sr-drain-btn`);
      let asked = '';
      for (let i = 0; i < 80 && !(await drain.count()); i++) {
        if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {});
        else if (await foci.isVisible()) {
          asked ||= (await foci.innerText()).replace(/\s+/g, ' ');
          await foci.locator('.sr-focus-dice').first().fill(String(dice ?? 0));
          await foci.getByRole('button', { name: /add to the roll/i }).click({ timeout: 3000 }).catch(() => {});
        } else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
        await page.waitForTimeout(250);
      }
      expect(await drain.count(), `${spell} was cast`).toBeGreaterThan(0);
      return asked;
    };
    const spent = () => page.evaluate(n => game.actors.getName(n).items.find(i => i.system.focusKind === 'specific').system.focusSpent, MAGE);

    expect(await add('specific', 3, 'Armor')).toMatch(/135,000¥, 4\/48 hrs, Legality 5P-T; bonding 3 Karma\. Nothing is charged/);
    expect((await block()).text).toContain('0 / 4 active (Intelligence)');
    await click('focusActive');
    await expect.poll(warned).toContain('not bonded');
    expect(await cast('Armor', null), 'an unbonded focus offers nothing').toBe('');
    await click('focusBond');
    await expect.poll(async () => (await block()).rows[0]).toContain('3/3 dice');

    expect(await cast('Armor', 2)).toMatch(/Armor.*3 left/);
    expect(await spent()).toBe(2);
    await expect.poll(async () => (await block()).rows[0]).toContain('1/3 dice');
    await clickNewestChatButton(page, '.sr-drain-btn');
    const pre = page.locator(`${CHAT_LOG} .sr-drain-tn`).last();
    await pre.waitFor({ timeout: 15_000 });
    await page.evaluate(() => { const f = [...document.querySelectorAll('#chat .sr-drain-tn')].pop(), m = f.closest('.message'); [...m.querySelectorAll('button')].filter(b => !b.disabled).pop().click(); });
    const w = titled(page, /Focus dice/i);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(w).toContainText('1 left');
    await w.locator('.sr-focus-dice').first().fill('1');
    await w.getByRole('button', { name: /add to the roll/i }).click();
    await expect.poll(spent, { timeout: 15_000 }).toBe(3);
    expect(await cast('Heal', null), 'a specific focus serves its own spell').toBe('');

    // Back with the next Combat Turn.
    combatId = await janitor.page.evaluate(async id => { const a = game.actors.get(id), t = a.getActiveTokens()[0]?.document ?? game.scenes.active.tokens.find(x => x.actorId === id);
      const c = await Combat.create({ active: true }); await c.createEmbeddedDocuments('Combatant', [{ actorId: id, tokenId: t.id, sceneId: game.scenes.active.id, initiative: 9 }]);
      await a.items.find(i => i.system.focusKind === 'specific').update({ 'system.focusSpent': 0 }); await c.startCombat();
      await a.items.find(i => i.system.focusKind === 'specific').update({ 'system.focusSpent': 3 }); return c.id; }, id);
    await fireAndForget(janitor.page, `await game.combats.get('${combatId}').nextRound();`);
    await expect.poll(spent, { timeout: 20_000 }).toBe(0);
    await closeDialogs(page, janitor.page);

    // Five active against Intelligence 4: said, not refused. A focus that cannot hold the spell: the same.
    await add('power', 2, '');
    for (const n of ['a', 'b', 'c']) await add('category', 1, `Cat ${n}`);
    for (let i = 1; i < 5; i++) { await click('focusActive', i); await expect.poll(() => page.evaluate(n => game.actors.getName(n).items.filter(x => x.system.focusActive).length, MAGE)).toBe(i + 1); }
    await expect.poll(warned).toContain('more foci active than Intelligence');
    expect((await block()).text).toContain('5 / 4 active');
  });

  const explode = page => page.evaluate(() => [...document.querySelectorAll('#chat .sr-explode-btn')].filter(b => !b.disabled).pop()?.click());
  /** Foci straight on the sheet, active and bonded; the adding and bonding are played above. */
  const give = (page, list) => page.evaluate(async ({ n, list }) => { await game.actors.getName(n).createEmbeddedDocuments('Item', list.map(([name, focusKind, focusForce, focusFor = '']) =>
    ({ name, type: 'gear', system: { focusKind, focusForce, focusFor, focusActive: true }, flags: { The2ndChumming3e: { bonded: true } } }))); }, { n: MAGE, list });
  /** Cast on the mage; `add` fills the Focus dice window by focus name. Returns what the window and the cast card said. */
  const castWith = async (page, gm, spell, add = {}) => {
    await clearChatAll(gm);
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(MAGE)}).items.getName('${spell}').rollSpell();`);
    const d = titled(page, new RegExp(`Cast ${spell}`));
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    await d.locator('#spell-force').fill('4');
    await d.getByRole('button', { name: /^next$/i }).click();
    await selectTarget(page, MAGE);
    const willing = titled(page, /willing targets\?/i), pool = titled(page, /Spell Pool/i), foci = titled(page, /Focus dice/i), drain = page.locator(`${CHAT_LOG} .sr-drain-btn`);
    let asked = '';
    for (let i = 0; i < 80 && !(await drain.count()); i++) {
      if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {});
      else if (await foci.isVisible()) {
        asked ||= (await foci.innerText()).replace(/\s+/g, ' ');
        for (const [name, n] of Object.entries(add)) await foci.locator('label', { hasText: name }).locator('.sr-focus-dice').fill(String(n));
        await foci.getByRole('button', { name: /add to the roll/i }).click({ timeout: 3000 }).catch(() => {});
      } else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
      else await explode(page);   // a 6 explodes at TN 7 and up, and Drain waits for it
      await page.waitForTimeout(250);
    }
    expect(await drain.count(), `${spell} was cast`).toBeGreaterThan(0);
    return { asked, said: (await page.locator(CHAT_LOG).innerText()).replace(/\s+/g, ' ') };
  };

  test('category, power and expendable foci: each for its own tests, and the expendable gone after one (SR3 p.190)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await give(page, [['Mending', 'category', 2, 'Health'], ['Staff of Power', 'power', 2], ['Chalk', 'expendable', 3, 'Manipulation']]);
    const spent = name => page.evaluate(({ n, name }) => game.actors.getName(n).items.getName(name).system.focusSpent, { n: MAGE, name });
    let r = await castWith(page, gm, 'Heal', { Mending: 1 });
    expect(r.asked).toMatch(/Mending/); expect(r.asked).toMatch(/Staff of Power/); expect(r.asked, 'another category').not.toMatch(/Chalk/);
    expect(await spent('Mending')).toBe(1);
    r = await castWith(page, gm, 'Armor', { Chalk: 1 });
    expect(r.asked).toMatch(/Chalk/); expect(r.asked).not.toMatch(/Mending/); expect(r.asked).toMatch(/An expendable focus is used up/);
    expect(await spent('Chalk'), 'one die used it all').toBe(3);
    await gm.evaluate(id => game.sr3e.SR3EFoci.refreshFoci(game.actors.get(id)), id);
    await expect.poll(() => spent('Mending'), { timeout: 15_000 }).toBe(0);
    expect(await spent('Chalk'), 'it does not come back').toBe(3);
    r = await castWith(page, gm, 'Armor');
    expect(r.asked, 'nor is it offered').not.toMatch(/Chalk/);
  });

  test('a power focus counts as Magic for a summoning, and a spirit focus for its own kind (SR3 pp.188, 190)', async ({ janitor, player2 }) => {
    const page = player2.page;
    await page.evaluate(async n => { await game.actors.getName(n).createEmbeddedDocuments('Item', [{ name: 'Conjuring', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } }]); }, MAGE);
    const look = async forces => {
      await fireAndForget(page, `await game.sr3e.SR3ESpiritSummoning.openSummonDialog(game.actors.getName(${JSON.stringify(MAGE)}), 'city_spirit');`);
      const d = titled(page, /Summon Spirit/i);
      await d.waitFor({ state: 'visible', timeout: 20_000 });
      const out = [];
      for (const f of forces) { await d.locator('#sr3e-spirit-force').fill(String(f)); out.push([(await d.locator('#sr3e-drain-preview').textContent()).includes('Physical'), await d.locator('#sr3e-ceiling-warn').isVisible()]); }
      return { d, out };
    };
    let r = await look([6, 7, 8, 12, 13]);                                          // Magic 6 alone
    expect(r.out, '[Physical, above twice Magic]').toEqual([[false, false], [true, false], [true, false], [true, false], [true, true]]);
    await closeDialogs(page);
    await give(page, [['Staff of Power', 'power', 2], ['City Fetish', 'spirit', 2, 'City Spirit'], ['River Fetish', 'spirit', 2, 'River Spirit']]);
    r = await look([6, 7, 8, 9, 16, 17]);                                           // Magic 6 + 2
    expect(r.out).toEqual([[false, false], [false, false], [false, false], [true, false], [true, false], [true, true]]);
    await r.d.locator('#sr3e-spirit-force').fill('2');
    await r.d.getByRole('button', { name: /^summon$/i }).click();
    const foci = titled(page, /Focus dice/i);
    await foci.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(foci).toContainText('Staff of Power');
    await expect(foci).toContainText('City Fetish');
    await expect(foci, 'another kind of spirit').not.toContainText('River Fetish');
    await foci.getByRole('button', { name: /^none$/i }).click();
    await page.locator(`${CHAT_LOG} .sr-drain-btn`).last().waitFor({ timeout: 20_000 });
  });

  test('a sustaining focus holds its own spell at its Force or less; otherwise it says so and is ticked anyway (SR3 p.190)', async ({ player2 }) => {
    const page = player2.page;
    await give(page, [['Ring', 'sustaining', 4, 'Armor']]);
    await page.evaluate(async n => {
      window.__fociWarns = []; const w = ui.notifications.warn.bind(ui.notifications); ui.notifications.warn = (m, o) => { window.__fociWarns.push(String(m)); return w(m, o); };
      const a = game.actors.getName(n);
      await a.update({ 'system.sustainedSpells': [['a', 'Armor', 4], ['b', 'Armor', 5], ['c', 'Heal', 3]].map(([k, name, force]) => ({ id: k.repeat(16), name, force })) });
      a.sheet._activeTab = 'magic'; await a.sheet.render({ force: true });
    }, MAGE);
    const tn = () => page.evaluate(n => game.sr3e.SR3EActor.sustainingTN(game.actors.getName(n)), MAGE);
    expect(await tn(), 'three held by will').toBe(6);
    const tick = async (k, left) => {
      await page.evaluate(({ n, k }) => { window.__fociWarns = []; game.actors.getName(n).sheet.element.querySelector(`[data-action="sustainFocus"][data-sustain-id="${k.repeat(16)}"]`).click(); }, { n: MAGE, k });
      await expect.poll(tn, { timeout: 10_000 }).toBe(left);
      return page.evaluate(() => window.__fociWarns.join('|'));
    };
    expect(await tick('a', 4), 'its own spell, its own Force').toBe('');
    expect(await tick('b', 2)).toMatch(/Ring is Force 4; the spell is Force 5/);
    expect(await tick('c', 0)).toMatch(/no sustaining focus is set to Heal/);
  });

  test('a caster on the run: +4 once, from the declaration or from the GM\'s window (SR3 p.108)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await page.evaluate(n => game.actors.getName(n).update({ 'system.movementMode': 'run' }), MAGE);
    expect((await castWith(page, gm, 'Armor')).said).toMatch(/vs TN 8.*running \+4 \(p\.108\)/);   // hit or miss
    const goon = await createTestActor(gm, { name: '__TEST Focus Goon', type: 'npc', x: 1700, y: 1700, system: { attributes: { body: { base: 4 }, willpower: { base: 4 } } } });
    await gm.evaluate(sys => game.settings.set(sys, 'gmApprovesTN', 'always'), SYSTEM);   // put back after the test
    await clearChatAll(gm);
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(MAGE)}).items.getName('Armor').rollSpell();`);
    const d = titled(page, /Cast Armor/);
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    await d.locator('#spell-force').fill('4');
    await d.getByRole('button', { name: /^next$/i }).click();
    await selectTarget(page, '__TEST Focus Goon');
    const w = titled(gm, /^GM — /), willing = titled(page, /willing targets\?/i), pool = titled(page, /Spell Pool/i), drain = page.locator(`${CHAT_LOG} .sr-drain-btn`);
    let tn = null, ticked = null;
    for (let i = 0; i < 80 && !(await drain.count()); i++) {
      if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {});
      else if (await w.isVisible() && tn === null) {
        ticked = await w.locator('.sr-gm-mod[data-key="atkRunning"]').isChecked();
        tn = Number(await w.locator('#sr-gm-tn').inputValue());
        await w.getByRole('button', { name: /set target number/i }).click();
      } else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
      else await explode(page);   // a 6 explodes at TN 7 and up, and Drain waits for it
      await page.waitForTimeout(250);
    }
    const said = (await page.locator(CHAT_LOG).innerText()).replace(/\s+/g, ' ');
    await deleteActors(gm, [goon.id]);
    expect(ticked, 'the row is ticked from the declaration').toBe(true);
    expect(said).toContain(`vs TN ${tn}`);
    expect(said, 'not a second +4').not.toMatch(/running \+4 \(p\.108\)/);
  });
});
