/**
 * What a fighter can declare in melee, played across clients — LIVE-CHECKS.md §143 (two weapons, CC p.96), §184 (movement with no GM window,
 * Interception, Sprint; SR3 p.108), the matched implant blades (SR3 p.121) and a charge (CC p.86).
 *
 * Player2 attacks, Player3 defends, the janitor is the GM. The GM's melee window is off (`gmApprovesTN`), so the target numbers are the
 * flow's own; `movement.spec` and `melee-two-corner.spec` cover the window.
 */
import { test, expect } from './fixtures.mjs';
import {
  CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs,
  newestCardId, setCardField, clickCardButton,
} from './foundry.mjs';

const ATK = '__TEST Option Attacker', DEF = '__TEST Option Defender';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const skill = (name, rating, linkedAttribute = 'strength') => ({ name, type: 'skill', system: { rating, linkedAttribute } });
const blade = (name, category, reach = 0) => ({ name, type: 'melee', system: { damage: '(STR+2)M', category, reach, ready: true } });

test.describe('melee declarations', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [], combatId = null, was = null;

  test.beforeEach(async ({ janitor }) => {
    const page = janitor.page;
    await clearChatAll(page);
    await sweepTestActors(page);
    was = await page.evaluate(async sys => {
      const books = foundry.utils.deepClone(game.settings.get(sys, 'allowedBooks')), gm = game.settings.get(sys, 'gmApprovesTN');
      await game.settings.set(sys, 'allowedBooks', { ...books, cc: true });
      await game.settings.set(sys, 'gmApprovesTN', 'off');
      return { books, gm };
    }, SYSTEM);
    const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 6 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 5 } };
    const a = await createTestActor(page, { name: ATK, ownerUserName: 'Player2', system: { attributes }, x: 1500, y: 2700,
      items: [skill('Edged Weapons', 5), skill('Off-Hand Edged Weapons', 4), skill('Cyber Implant Combat', 5), skill('Unarmed Combat', 4),
        blade('Katana', 'EDG', 1), blade('Knife', 'EDG'), blade('Spur', 'CYB'), blade('Second Spur', 'CYB')] });
    const d = await createTestActor(page, { name: DEF, ownerUserName: 'Player3', system: { attributes }, x: 1600, y: 2700,
      items: [skill('Unarmed Combat', 4)] });
    created = [a.id, d.id];
    combatId = await page.evaluate(async ({ a, d }) => {
      const sceneId = game.scenes.active.id;
      const c = await Combat.create({ scene: sceneId, active: true });
      await c.createEmbeddedDocuments('Combatant', [
        { actorId: a.id, tokenId: a.tokenId, sceneId, initiative: 15 }, { actorId: d.id, tokenId: d.tokenId, sceneId, initiative: 9 }]);
      await c.startCombat();
      return c.id;
    }, { a, d });
  });

  test.afterEach(async ({ janitor, player2, player3 }) => {
    await closeDialogs(player2.page, player3.page, janitor.page);
    await janitor.page.evaluate(async ({ sys, was, id }) => {
      await game.combats.get(id)?.delete();
      await game.settings.set(sys, 'allowedBooks', was.books);
      await game.settings.set(sys, 'gmApprovesTN', was.gm);
    }, { sys: SYSTEM, was, id: combatId });
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
    await clearChatAll(janitor.page);
  });

  const hold = (page, names) => page.evaluate(async ({ n, names }) => {
    const a = game.actors.getName(n);
    await a.updateEmbeddedDocuments('Item', a.items.filter(i => i.type === 'melee').map(i => ({ _id: i.id, 'system.ready': names.includes(i.name) })));
  }, { n: ATK, names });
  const ledger = page => page.evaluate(id => game.sr3e.SR3EActionLedger.ledgerOf(game.combats.get(id).combatant).log.map(e => e.action), combatId);
  const move = (page, n, mode) => page.evaluate(({ n, mode }) => game.actors.getName(n).update({ 'system.movementMode': mode }), { n, mode });
  const press = (page, action) => fireAndForget(page, `const a = game.actors.getName(${JSON.stringify(ATK)}); await a.sheet.options.actions.${action}.call({ actor: a }, null, {});`);

  /** Attack with one weapon up to the declaration dialog. */
  async function declare(page, weapon) {
    await fireAndForget(page, `const a = game.actors.getName(${JSON.stringify(ATK)}); await game.sr3e.SR3EItem.rollMeleeAttack(a, a.items.getName(${JSON.stringify(weapon)}));`);
    await selectTarget(page, DEF);
    const d = titled(page, /Called Shot/i);
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    return d;
  }
  async function card(page) {
    const id = await newestCardId(page, 'melee');
    const sel = `${CHAT_LOG} .message[data-message-id="${id}"] [data-twocorner="melee"]`;
    await page.locator(sel).waitFor({ timeout: 20_000 });
    const read = await page.evaluate(sel => {
      const c = document.querySelector(sel), v = k => Number(c.querySelector(`.${k}`).value);
      const side = role => c.querySelector(`[data-corner-role="${role}"]`);
      return { atkTN: v('sr-melee-atk-tn'), defTN: v('sr-melee-def-tn'), dice: v('sr-melee-atk-skill-dice'), damage: c.querySelector('.sr-melee-atk-damage')?.value ?? side('attacker').innerText,
        poolMax: Number(c.querySelector('.sr-melee-atk-pool').max), text: c.innerText.replace(/\s+/g, ' ') };
    }, sel);
    return { sel, ...read };
  }

  test('two weapons: the Off-Hand skill, and without it half Quickness at +4 (CC p.96)', async ({ player2 }) => {
    const page = player2.page;
    await hold(page, ['Katana', 'Knife']);
    let d = await declare(page, 'Katana');
    expect((await d.locator('#sr-second-cs option').allInnerTexts()).sort()).toEqual(['— one weapon —', 'Knife', 'Spur', 'Second Spur'].sort());   // implants are always out; bare fists are not listed
    await d.locator('#sr-second-cs').selectOption({ label: 'Knife' });
    await d.getByRole('button', { name: /confirm/i }).click();
    let c = await card(page);
    expect(c.text).toContain('Katana + Knife');
    expect(c.text).toContain('half the Off-Hand skill');
    expect([c.atkTN, c.dice, c.poolMax], 'Reach 1 against bare hands; 5 + half of 4; Pool to the primary skill').toEqual([3, 7, 5]);

    await page.evaluate(async n => { const a = game.actors.getName(n); await a.items.getName('Off-Hand Edged Weapons').delete(); }, ATK);
    d = await declare(page, 'Katana');
    await d.locator('#sr-second-cs').selectOption({ label: 'Knife' });
    await d.getByRole('button', { name: /confirm/i }).click();
    await expect.poll(async () => (await card(page)).text, { timeout: 15_000 }).toContain('half Quickness');
    c = await card(page);
    expect([c.dice, c.poolMax], '5 + half of Quickness 6; no Combat Pool').toEqual([8, 0]);
    expect(c.atkTN, '+4, and +2 a further attack this phase where the flow counts one').toBeGreaterThanOrEqual(7);
  });

  test('Ambidexterity 6: half the ordinary skill and no +4; a defender with two blades gets nothing (CC p.96)', async ({ player2, player3, janitor }) => {
    const page = player2.page;
    await hold(page, ['Katana', 'Knife']);
    await janitor.page.evaluate(async ({ atk, def, sys, items }) => {
      const { AmbidexterityMigration: M } = await import(`/systems/${sys}/scripts/data/ambidexterity-migration.mjs`);
      const a = game.actors.getName(atk), d = game.actors.getName(def);
      await a.items.getName('Off-Hand Edged Weapons').delete();
      await a.createEmbeddedDocuments('Item', [M.edgeData(6)]);
      const made = await d.createEmbeddedDocuments('Item', items);
      await d.updateEmbeddedDocuments('Item', made.filter(i => i.type === 'melee').map(i => ({ _id: i.id, 'system.ready': true })));
      await d.update({ 'system.equippedMelee': made.find(i => i.name === 'Sword').id });
    }, { atk: ATK, def: DEF, sys: SYSTEM, items: [skill('Edged Weapons', 5), skill('Off-Hand Edged Weapons', 4), blade('Sword', 'EDG', 1), blade('Dagger Knife', 'EDG')] });
    await expect.poll(() => page.evaluate(n => game.actors.getName(n).system.derived?.edgeFlaw?.ambidexterity, ATK)).toBe(6);
    const d = await declare(page, 'Katana');
    await d.locator('#sr-second-cs').selectOption({ label: 'Knife' });
    await d.getByRole('button', { name: /confirm/i }).click();
    const c = await card(page);
    expect([c.atkTN, c.dice, c.poolMax], 'Reach even; 5 + half of 5; the Pool allowed').toEqual([4, 7, 5]);
    expect(c.text).toContain('Katana + Knife');
    expect(c.text).not.toContain('Sword +');
    expect(await page.evaluate(sel => Number(document.querySelector(sel).querySelector('.sr-melee-def-skill-dice').value), c.sel), 'the defender: Edged Weapons alone').toBe(5);

    // The Weapons tab shows the points, and hides them with the book off.
    const line = () => janitor.page.evaluate(async n => { const s = game.actors.getName(n).sheet; s._activeTab = 'weapons'; await s.render({ force: true }); await new Promise(r => setTimeout(r, 300));
      return s.element.querySelector('.sr-hands-line').textContent.replace(/\s+/g, ' '); }, ATK);
    expect(await line()).toMatch(/Ambidexterity 6/);
    await janitor.page.evaluate(async ({ sys, b }) => game.settings.set(sys, 'allowedBooks', { ...b, cc: false }), { sys: SYSTEM, b: was.books });
    expect(await line()).not.toContain('Ambidexterity');
  });

  test('two spurs: the matched blades, or a second weapon, never both (SR3 p.121)', async ({ player2, janitor }) => {
    const page = player2.page;
    await hold(page, ['Spur', 'Second Spur']);
    const d = await declare(page, 'Spur');
    const pair = d.locator('#sr-bladepair-cs');
    await expect(pair).toBeChecked();
    await expect(d).toContainText('+3 Power');
    await d.locator('#sr-second-cs').selectOption({ label: 'Second Spur' });
    await expect(pair).not.toBeChecked();
    await expect(pair).toBeDisabled();
    await d.locator('#sr-second-cs').selectOption('');
    await expect(pair).toBeChecked();
    await expect(pair).toBeEnabled();
    await d.getByRole('button', { name: /confirm/i }).click();
    expect((await card(page)).damage, '(STR+2)M at Strength 6, +3').toMatch(/11M/);

    // Unticked it is the plain code; a defender with a pair gets the bonus and a note; one spur alone has no row.
    const gm = janitor.page; await clearChatAll(gm);
    await gm.evaluate(async ({ def, items }) => { const f = game.actors.getName(def), made = await f.createEmbeddedDocuments('Item', items); await f.update({ 'system.equippedMelee': made.find(i => i.type === 'melee').id }); }, { def: DEF, items: [skill('Cyber Implant Combat', 5), blade('Left Spur', 'CYB'), blade('Right Spur', 'CYB')] });
    await page.evaluate(() => { window.__info = []; const was = ui.notifications.info.bind(ui.notifications); ui.notifications.info = (m, o) => { window.__info.push(String(m)); return was(m, o); }; });
    const again = await declare(page, 'Spur'); await again.locator('#sr-bladepair-cs').uncheck(); await again.getByRole('button', { name: /confirm/i }).click();
    const plain = await card(page); console.log('PAIRS', plain.damage, '|', plain.text.slice(0, 700)); expect(plain.damage).toMatch(/\b8M/);
    expect(await page.evaluate(() => window.__info.join('|'))).toMatch(new RegExp(`Matched implant blades \\(SR3 p\\.121\\): ${DEF} \\+3 Power`));
    await gm.evaluate(n => game.actors.getName(n).items.getName('Second Spur').delete(), ATK); await page.waitForFunction(n => !game.actors.getName(n).items.getName('Second Spur'), ATK); await clearChatAll(gm);
    await expect((await declare(page, 'Spur')).locator('#sr-bladepair-cs')).toHaveCount(0);
  });

  test('no GM window: each declared mover\'s figure is in the target numbers, with a line saying so (SR3 p.108)', async ({ player2, janitor }) => {
    const page = player2.page;
    await hold(page, ['Knife']);
    await move(janitor.page, ATK, 'run'); await move(janitor.page, DEF, 'walk');
    await expect.poll(() => page.evaluate(n => game.actors.getName(n).system.movementMode, DEF)).toBe('walk');
    await (await declare(page, 'Knife')).getByRole('button', { name: /confirm/i }).click();
    const c = await card(page);
    expect([c.atkTN, c.defTN]).toEqual([8, 5]);
    expect(c.text).toMatch(/🏃.*already in the target numbers/);
    expect(await ledger(page)).toEqual(['meleeAttack']);
  });

  test('Interception from the sheet: free, TN 4, Full Defense offered (SR3 p.108)', async ({ player2, player3 }) => {
    const page = player2.page;
    await hold(page, []);
    await press(page, 'interceptPasser');
    await selectTarget(page, DEF);
    const fd = titled(page, /Interception — Full Defense/i);
    await fd.waitFor({ state: 'visible', timeout: 20_000 });
    await fd.locator('button[data-action="yes"]').click();
    const c = await card(page);
    expect(c.atkTN).toBe(4);
    expect(c.text).toContain('🛑');
    expect(await ledger(page), 'free').toEqual([]);
    await expect.poll(() => player3.page.evaluate(n => game.actors.getName(n).system.fullDefense, DEF), { timeout: 15_000 }).toBe(true);
    expect(c.text, 'nothing in hand').toContain('Unarmed Combat');
  });

  test('Interception with a knife in hand uses the knife (SR3 p.108)', async ({ player2, player3 }) => {
    const page = player2.page;
    await hold(page, ['Knife']);
    await press(page, 'interceptPasser');
    await selectTarget(page, DEF);
    const fd = titled(page, /Interception — Full Defense/i);
    await fd.waitFor({ state: 'visible', timeout: 20_000 });
    await fd.locator('button[data-action="no"]').click();
    const c = await card(page);
    expect(c.atkTN).toBe(4);
    expect(c.text).toContain('Knife');
    expect(await ledger(page), 'free').toEqual([]);
    expect(await player3.page.evaluate(n => game.actors.getName(n).system.fullDefense, DEF), 'No leaves them as they are').toBe(false);
  });

  test('Sprint from the sheet: one Complex Action; untrained is Body at +4 (SR3 p.108)', async ({ player2 }) => {
    const page = player2.page;
    await press(page, 'sprintRun');
    await expect(page.locator(CHAT_LOG)).toContainText('Athletics (Running), TN 8 (defaulting to Body)', { timeout: 20_000 });
    expect(await ledger(page)).toEqual(['useSkill']);
  });

  test('a charge: +1 Power when it lands (CC p.86)', async ({ player2, player3 }) => {
    const page = player2.page;
    await hold(page, ['Knife']);
    const d = await declare(page, 'Knife');
    await d.locator('#sr-charging-cs').check();
    await d.getByRole('button', { name: /confirm/i }).click();
    const { sel } = await card(page);
    await player3.page.locator(sel).waitFor({ timeout: 20_000 });
    await setCardField(page, sel, 'sr-melee-atk-tn', 2);
    await clickCardButton(page, sel, '.sr-corner-submit-btn[data-role="attacker"]');
    await setCardField(player3.page, sel, 'sr-melee-def-tn', 6);
    await clickCardButton(player3.page, sel, '.sr-corner-submit-btn[data-role="defender"]');
    await expect(page.locator(CHAT_LOG)).toContainText(/[Cc]harg[^.]*\+1 Power/, { timeout: 30_000 });
  });

  test('a Katana from the compendium keeps its Reach: dropped, drawn, put away (SR3 p.121)', async ({ player2, janitor }) => {
    const reach = await janitor.page.evaluate(async n => {
      const src = (await game.packs.get('The2ndChumming3e.sr3e-sr3-melee').getDocuments()).find(d => d.name === 'Katana');
      const [k] = await game.actors.getName(n).createEmbeddedDocuments('Item', [src.toObject()]);
      return k.system.reach;
    }, DEF);
    expect(reach, 'dropped on a character').toBe(1);
    await hold(player2.page, ['Katana']);
    await hold(player2.page, ['Knife']);
    expect(await player2.page.evaluate(n => game.actors.getName(n).items.getName('Katana').system.reach, ATK), 'drawn and put away').toBe(1);
  });

  test('a failed charge: hurt, the Knockdown Test is at +2; unhurt, a Quickness (5) Test instead (CC p.86)', async ({ player2, player3, janitor }) => {
    const page = player2.page;
    const charge = async () => {
      await clearChatAll(janitor.page);
      await hold(page, ['Knife']);
      const d = await declare(page, 'Knife');
      await d.locator('#sr-charging-cs').check();
      await d.getByRole('button', { name: /confirm/i }).click();
      const { sel } = await card(page);
      await player3.page.locator(sel).waitFor({ timeout: 20_000 });
      await setCardField(page, sel, 'sr-melee-atk-tn', 30);
      await clickCardButton(page, sel, '.sr-corner-submit-btn[data-role="attacker"]');
      await setCardField(player3.page, sel, 'sr-melee-def-tn', 2);
      await clickCardButton(player3.page, sel, '.sr-corner-submit-btn[data-role="defender"]');
      // A 6 against TN 30 explodes: roll each wave out until the exchange settles.
      const settled = page.locator(CHAT_LOG).getByText('Charge failed');
      for (let i = 0; i < 40 && !(await settled.count()); i++) {
        await page.evaluate(() => [...document.querySelectorAll('#chat .sr-explode-btn')].filter(b => !b.disabled).pop()?.click());
        await page.waitForTimeout(700);
      }
      await expect(page.locator(CHAT_LOG)).toContainText('Charge failed');
    };
    await charge();
    await expect(page.locator(CHAT_LOG)).toContainText('Knockdown Test below is at +2');
    expect(await page.evaluate(() => JSON.parse([...document.querySelectorAll('#chat .sr-soak-btn')].pop().dataset.payload).knockdownTNMod)).toBe(2);
    expect(await page.locator(`${CHAT_LOG} .sr-charge-quickness-btn`).count(), 'never both').toBe(0);

    await janitor.page.evaluate(async n => { await game.actors.getName(n).update({ 'system.fullDefense': true }); }, DEF);
    await charge();
    const quick = page.locator(`${CHAT_LOG} .sr-charge-quickness-btn`).last();
    await expect(quick).toContainText('Quickness (5) Test');
    await expect(player3.page.locator(`${CHAT_LOG} .sr-charge-quickness-btn`).last(), 'the charger\'s own').toBeDisabled();
    await quick.evaluate(b => b.click());
    await expect(page.locator(CHAT_LOG)).toContainText(/falls prone|keeps their feet/, { timeout: 20_000 });
  });

  test('a charge into Full Defense that is not blocked: dodged clean costs the Quickness Test, getting through keeps +1 Power (SR3 p.124, CC p.86)', async ({ player2, player3, janitor }) => {
    const page = player2.page, foe = player3.page;
    /** Neither side hits at TN 30, a tie is no block. The dodge's figures are set on its button, so the dice do not decide. */
    const dodge = async (change, action) => {
      await clearChatAll(janitor.page);
      await janitor.page.evaluate(async n => { await game.actors.getName(n).update({ 'system.fullDefense': true }); }, DEF);
      await hold(page, ['Knife']);
      const d = await declare(page, 'Knife');
      await d.locator('#sr-charging-cs').check();
      await d.getByRole('button', { name: /confirm/i }).click();
      const { sel } = await card(page);
      await foe.locator(sel).waitFor({ timeout: 20_000 });
      await setCardField(page, sel, 'sr-melee-atk-tn', 30);
      await clickCardButton(page, sel, '.sr-corner-submit-btn[data-role="attacker"]');
      await setCardField(foe, sel, 'sr-melee-def-tn', 30);
      await clickCardButton(foe, sel, '.sr-corner-submit-btn[data-role="defender"]');
      const btn = foe.locator(`${CHAT_LOG} .sr-fd-dodge-btn`);
      for (let i = 0; i < 40 && !(await btn.count()); i++) {
        for (const p of [page, foe]) await p.evaluate(() => [...document.querySelectorAll('#chat .sr-explode-btn')].filter(b => !b.disabled).pop()?.click());
        await foe.waitForTimeout(600);
      }
      expect(await btn.evaluate(b => JSON.parse(b.dataset.payload).charging)).toBe(true);
      await btn.evaluate((b, change) => { b.dataset.payload = JSON.stringify({ ...JSON.parse(b.dataset.payload), ...change }); b.click(); }, change);
      const w = titled(foe, /Full Defense Dodge/);
      await w.waitFor({ state: 'visible', timeout: 15_000 });
      if (action === 'go') await w.locator('#fd-dodge').fill('8');
      await w.locator(`button[data-action="${action}"]`).click();
    };
    await dodge({ net: 0, defTN: 2 }, 'go');
    await expect(page.locator(CHAT_LOG)).toContainText('Clean miss', { timeout: 20_000 });
    const quick = page.locator(`${CHAT_LOG} .sr-charge-quickness-btn`);
    await expect(quick).toContainText('Quickness (5) Test');
    await expect(quick).toBeEnabled();
    await expect(foe.locator(`${CHAT_LOG} .sr-charge-quickness-btn`), 'the charger\'s own').toBeDisabled();

    await dodge({ net: 2 }, 'skip');
    await expect(page.locator(CHAT_LOG)).toContainText('charge (+1 Power, CC p.86)', { timeout: 20_000 });
    const soak = await foe.evaluate(() => JSON.parse([...document.querySelectorAll('#chat .sr-soak-btn')].pop().dataset.payload));
    expect([soak.stagedPower, soak.stagedLevel], 'Strength 6 + 2 + 1, M up one').toEqual([9, 'S']);
    expect(await quick.count(), 'it landed').toBe(0);
    expect(await janitor.page.evaluate(n => game.actors.getName(n).system.fullDefense, DEF), 'spent').toBe(false);
  });

  test('the GM\'s melee window: the Movement row is preselected, moves both numbers, and rough ground adds (SR3 p.108)', async ({ player2, janitor }) => {
    const gm = janitor.page;
    await gm.evaluate(sys => game.settings.set(sys, 'gmApprovesTN', 'always'), SYSTEM);   // put back after the test
    await move(gm, ATK, 'run'); await move(gm, DEF, 'walk');
    await hold(player2.page, ['Knife']);
    const d = await declare(player2.page, 'Knife');
    await d.getByRole('button', { name: /confirm/i }).click();
    const w = titled(gm, /^GM — /);
    await w.waitFor({ state: 'visible', timeout: 30_000 });
    const tns = () => w.evaluate(el => ['atk', 'def'].map(k => Number(el.querySelector(`#gmm-${k}-tn`).value)));
    expect([await w.locator('#gmm-move-atk').inputValue(), await w.locator('#gmm-move-def').inputValue()]).toEqual(['run', 'walk']);
    const moving = await tns();
    await w.locator('#gmm-move-rough').check();
    await expect.poll(async () => (await tns()).map((n, i) => n - moving[i]), 'rough: 6 and 2 in all').toEqual([2, 1]);
    await w.locator('#gmm-move-rough').uncheck();
    await w.locator('#gmm-move-atk').selectOption(''); await w.locator('#gmm-move-def').selectOption('');
    await expect.poll(async () => (await tns()).map((n, i) => moving[i] - n), 'running 4, walking 1').toEqual([4, 1]);
    await w.getByRole('button', { name: /cancel exchange/i }).click();
  });

  test('Interception in the dark: the interceptor\'s number takes movement alone, the passer\'s takes the dark (SR3 p.108)', async ({ player2, janitor }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(sys => game.settings.set(sys, 'gmApprovesTN', 'always'), SYSTEM);   // put back after the test
    await hold(page, []);
    await press(page, 'interceptPasser');
    await selectTarget(page, DEF);
    const fd = titled(page, /Interception — Full Defense/i);
    await fd.waitFor({ state: 'visible', timeout: 20_000 });
    await fd.locator('button[data-action="no"]').click();
    const w = titled(gm, /^GM — /);
    await w.waitFor({ state: 'visible', timeout: 30_000 });
    await expect(w).toContainText('takes only Reach, movement and wounds');
    const tns = () => w.evaluate(el => ['atk', 'def'].map(k => Number(el.querySelector(`#gmm-${k}-tn`).value)));
    await w.locator('#gmm-vis-cond').selectOption('');
    const [, light] = await tns();
    await w.locator('#gmm-vis-cond').selectOption('Full Darkness');
    await expect.poll(async () => (await tns())[1], 'the passer fights in the dark').toBeGreaterThan(light);
    expect((await tns())[0]).toBe(4);
    // Friends on either side move the passer's number, never the interceptor's.
    const dark = (await tns())[1]; const [was] = await tns(); expect(was).toBe(4);
    await w.locator('#gmm-friends').fill('3'); await expect.poll(async () => (await tns())[1], 'three friends more against the passer').toBe(dark + 3); expect((await tns())[0], 'not the interceptor\'s').toBe(4);
    await w.locator('#gmm-friends').fill('-3'); await expect.poll(async () => (await tns())[1]).toBeLessThan(dark + 3); expect((await tns())[0]).toBe(4);
    await w.locator('#gmm-friends').fill('0');
    for (const [mode, tn] of [['walk', 5], ['run', 8]]) { await w.locator('#gmm-move-atk').selectOption(mode); await expect.poll(async () => (await tns())[0], mode).toBe(tn); }
    await w.locator('#gmm-move-atk').selectOption('');
    await w.getByRole('button', { name: /set target number/i }).click();
    const c = await card(page);
    expect(c.atkTN).toBe(4);
    expect(c.text, 'nobody else counts against a passer').not.toMatch(/more opponents/i);
    expect(await ledger(page), 'free').toEqual([]);
  });
});
