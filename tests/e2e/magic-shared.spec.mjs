/**
 * Magic that crosses seats: a sense the GM rolls in secret (SR3 pp.182, 191), a ritual whose team belongs to different people
 * (MitS pp.34-38), and an elemental lent to a teammate and handed over (SR3 p.187).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, clickNewestChatButton, closeDialogs } from './foundry.mjs';

const LEAD = '__TEST Ritual Lead', MATE = '__TEST Ritual Mate', SPOT = '__TEST Ritual Spotter', GOON = '__TEST Goon', LURK = '__TEST Lurker';
const DIALOG = '.application.dialog, dialog[open]';
const titled = (page, re) => page.locator(DIALOG).filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const sorcery = rating => ({ name: 'Sorcery', type: 'skill', system: { rating, linkedAttribute: 'willpower' } });
const spell = (name, category, more = {}) => ({ name, type: 'spell', system: { category, type: 'Mana', target: '4', drain: '(F/2)M', range: 'LOS', duration: 'Sustained', ...more } });
const flagOf = (page, n, key) => page.evaluate(({ n, key }) => game.actors.getName(n)?.getFlag('The2ndChumming3e', key) ?? null, { n, key });
const modes = page => page.evaluate(ns => ns.map(n => game.actors.getName(n).system.astralMode), [LEAD, MATE, SPOT]);

test.describe('magic between seats', () => {
  let created = [];
  const make = async (page, spec) => { const a = await createTestActor(page, { system: { attributes }, ...spec }); created.push(a.id); return a; };

  test.beforeEach(async ({ janitor }) => {
    await clearChatAll(janitor.page);
    await sweepTestActors(janitor.page);
    created = [];
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    await closeDialogs(player2.page, player3.page, janitor.page);
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
    await clearChatAll(janitor.page);
  });

  test('a detection spell the GM rolls in secret: the caster sees no dice and no names (SR3 pp.182, 191)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await make(gm, { name: LEAD, ownerUserName: 'Player2', x: 1500, y: 1700, items: [sorcery(6), spell('Detect Life', 'Detection', { range: 'T (A)', force: 4 })] });
    await make(gm, { name: GOON, type: 'npc', x: 1700, y: 1700 });
    const lurk = await make(gm, { name: LURK, type: 'npc', x: 1900, y: 1700 });
    await gm.evaluate(async id => { await game.scenes.active.tokens.get(id).update({ hidden: true }); }, lurk.tokenId);
    const cast = async () => {
      await fireAndForget(page, `await game.actors.getName(${JSON.stringify(LEAD)}).items.getName('Detect Life').rollSpell();`);
      const dlg = titled(page, /Cast Detect Life/i);
      await dlg.waitFor({ state: 'visible', timeout: 20_000 });
      await expect(dlg.locator('#spell-gmroll')).toBeChecked();
      await expect(dlg).toContainText('Force × Magic 6');
      await dlg.getByRole('button', { name: /^next$/i }).click();
      const who = titled(page, /Who gets the sense/i);
      await who.waitFor({ state: 'visible', timeout: 15_000 });
      await expect(who.locator('.sr-target-row').first(), 'the caster first').toContainText(LEAD);
      await who.getByRole('button', { name: /confirm/i }).click();
      const secret = titled(gm, /^Secret: /);
      const pool = titled(page, /Spell Pool/i);
      for (let i = 0; i < 80 && !(await secret.isVisible()); i++) {
        if (await pool.isVisible()) { await pool.locator('input[type="number"]').first().fill('2').catch(() => {}); await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {}); }
        await page.waitForTimeout(250);
      }
      return secret;
    };
    const spent = () => gm.evaluate(n => game.actors.getName(n).system.spellPoolSpent ?? 0, LEAD);

    // Cancelled by the GM: nothing is spent.
    const before = await spent();
    const first = await cast();
    await expect(first).toContainText('24 m');            // Force 4 × Magic 6
    await expect(first).toContainText(GOON);
    await expect(first).toContainText(`${LURK} (hidden)`);
    const lurkIdx = await first.locator('input[name="detected"]').evaluateAll((els, n) => els.findIndex(e => e.parentElement.textContent.includes(n)), LURK);
    expect(await first.locator(`select[name="row"][data-i="${lurkIdx}"]`).inputValue(), 'hidden: out of sight').toBe('out');
    await first.getByRole('button', { name: /cancel the cast/i }).click();
    await page.waitForTimeout(1500);
    expect(await spent(), 'no Spell Pool spent').toBe(before);
    expect(await page.locator(`${CHAT_LOG} .sr-drain-btn`).count(), 'no Drain for a cast that never was').toBe(0);

    const again = await cast();
    for (const [i, box] of (await again.locator('input[name="detected"]').all()).entries()) {
      const mine = await again.locator(`input[name="detected"][data-i="${i}"]`).evaluate((e, ns) => ns.some(n => e.parentElement.textContent.includes(n)), [GOON, LURK]);
      await box.setChecked(mine);
    }
    await again.getByRole('button', { name: /roll secretly/i }).click();
    await page.locator(`${CHAT_LOG} .sr-drain-btn`).last().waitFor({ timeout: 25_000 });
    await gm.locator(`${CHAT_LOG} .sr-detect-reveal-btn`).last().waitFor({ timeout: 15_000 });
    const gmLog = await gm.locator(CHAT_LOG).innerText(), log = await page.locator(CHAT_LOG).innerText();
    expect(gmLog).toMatch(/vs TN \d+, resists \d+/);
    expect(gmLog).toContain(LURK);
    expect(log).toContain('in secret');
    for (const n of [GOON, LURK]) expect(log, `${n} is not named to the player`).not.toContain(n);
    expect(await page.locator(`${CHAT_LOG} .sr-detect-reveal-btn`).count(), 'no reveal button for a player').toBe(0);
    expect(await page.locator(`${CHAT_LOG} .sr-sustain-btn`).count()).toBeGreaterThan(0);

    await clickNewestChatButton(gm, '.sr-detect-reveal-btn');
    const reveal = titled(gm, /^Reveal/);
    await reveal.waitFor({ state: 'visible', timeout: 15_000 });
    await reveal.locator('[name="words"]').fill('Something breathes behind the crates.');
    await reveal.getByRole('button', { name: /^post$/i }).click();
    await expect(page.locator(CHAT_LOG)).toContainText('Something breathes behind the crates.', { timeout: 15_000 });
  });

  test('a ritual led by a player: the team of others goes dual-natured, each pays their own Drain, and everyone comes back (MitS pp.34-38)', async ({ janitor, player2, player3 }) => {
    test.slow();
    const page = player2.page, p3 = player3.page, gm = janitor.page;
    const items = [sorcery(20), spell('Manabolt', 'Combat', { target: 'W', drain: '(DL)', duration: 'Instant', force: 4 })];
    await make(gm, { name: LEAD, ownerUserName: 'Player2', x: 1500, y: 1700, items });
    await make(gm, { name: MATE, ownerUserName: 'Player3', x: 1600, y: 1700, items });
    await make(gm, { name: SPOT, type: 'npc', x: 1700, y: 1700, items });
    await make(gm, { name: GOON, type: 'npc', x: 1900, y: 1700 });
    await fireAndForget(page, `await game.sr3e.SR3ERitual.open(game.actors.getName(${JSON.stringify(LEAD)}));`);
    const dlg = titled(page, /Ritual sorcery — /);
    await dlg.waitFor({ state: 'visible', timeout: 20_000 });
    const row = n => dlg.locator('label', { hasText: n }).filter({ has: page.locator('.rs-member') }).first();
    await row(MATE).locator('.rs-member').check();
    await row(SPOT).locator('.rs-member').check();
    await row(SPOT).locator('.rs-spot').check();
    await dlg.locator('#rs-loc').selectOption('county');
    await dlg.locator('#rs-tn').fill('4');
    await expect(dlg.locator('#rs-sum')).toContainText('Ritual Pool 40');       // the spotter adds none
    await expect(dlg.locator('#rs-sum')).toContainText('team 3');
    await expect(dlg.locator('#rs-sum')).toContainText('Sending TN 6');
    await dlg.getByRole('button', { name: /begin the ritual/i }).click();
    const press = async (pg, re) => {
      const b = pg.locator(`${CHAT_LOG} .sr-ritual-btn`, { hasText: re }).last();
      await b.waitFor({ timeout: 25_000 });
      await b.evaluate(el => { if (el.disabled) throw new Error(`disabled: ${el.title}`); el.click(); });
    };

    await press(page, /team goes dual-natured/i);
    await expect.poll(() => modes(gm), { timeout: 20_000 }).toEqual(['dual', 'dual', 'astral']);

    const step = async (label, dice) => {
      await press(page, label);
      const t = titled(page, /(Linking|Sending|Sorcery) Test — /);
      await t.waitFor({ state: 'visible', timeout: 15_000 });
      await t.locator('#rt-pool').fill(String(dice));
      await t.getByRole('button', { name: /^roll$/i }).click();
      await t.waitFor({ state: 'hidden', timeout: 15_000 });
    };
    await step(/Linking Test/, 12);
    await expect(page.locator(CHAT_LOG)).toContainText(/Linking Test: \d+ success|Linking Test failed/, { timeout: 25_000 });
    await step(/Sending Test/, 16);
    await expect(page.locator(CHAT_LOG)).toContainText(/Sending Test: \d+ success/, { timeout: 25_000 });
    await step(/Sorcery Test/, 8);
    await expect(page.locator(CHAT_LOG)).toContainText(/Leftover Ritual Pool dice: 4/, { timeout: 25_000 });

    // Each member's Drain is their own.
    const drains = pg => pg.locator(`${CHAT_LOG} .sr-ritual-btn`, { hasText: /Resist Drain/ });
    await expect(drains(page).filter({ hasText: MATE }).last(), 'not the leader\'s to roll').toBeDisabled();
    await expect(drains(page).filter({ hasText: LEAD }).last()).toBeEnabled();
    await press(p3, new RegExp(`${MATE}: Resist Drain`));
    await expect(p3.locator(`${CHAT_LOG} .sr-drain-pool`).last()).toBeVisible({ timeout: 20_000 });

    await press(page, /Everyone back to their own state/i);
    await expect.poll(() => modes(gm), { timeout: 20_000 }).toEqual(['', '', '']);
    expect(await flagOf(gm, SPOT, 'ritualPrevMode'), 'nothing left behind').toBeNull();

    // The spell lands through the ordinary cards.
    await press(page, /Spell Resistance and Effect/);
    const hit = titled(page, /^Spell Resistance — /);
    await hit.waitFor({ state: 'visible', timeout: 15_000 });
    await hit.locator('label', { hasText: GOON }).locator('.rr-t').first().check();
    await hit.getByRole('button', { name: /post the resist cards/i }).click();
    await expect(gm.locator(`${CHAT_LOG} .sr-spell-soak-btn`).last()).toBeVisible({ timeout: 20_000 });
  });

  test('an elemental lent to another player\'s mage, spent by them, then handed over (SR3 p.187)', async ({ janitor, player2, player3 }) => {
    const page = player2.page, p3 = player3.page, gm = janitor.page;
    await make(gm, { name: LEAD, ownerUserName: 'Player2', x: 1500, y: 1700, items: [sorcery(6)] });
    await make(gm, { name: MATE, ownerUserName: 'Player3', x: 1600, y: 1700, items: [sorcery(6)] });
    const spirit = await gm.evaluate(async lead => {
      const L = game.actors.getName(lead);
      const s = await Actor.create({ name: '__TEST Fire Elemental', type: 'npc', ownership: { default: 0, [game.users.getName('Player2').id]: 3 },
        flags: { The2ndChumming3e: { isSpirit: true, spiritType: 'elemental', spiritTypeKey: 'fire_elemental', force: 4, services: 5, present: true, conjurerId: L.id, conjurerRef: L.id } } });
      return s.id;
    }, LEAD);
    created.push(spirit);
    const use = pick => page.evaluate(async ({ lead, mate, id, pick }) => {
      const L = game.actors.getName(lead), s = game.sr3e.SR3EConjuring.spirits(L).find(x => x.id === id);
      await game.sr3e.SR3EConjuring.useService(L, s, { ...pick, who: game.actors.getName(mate).id });
    }, { lead: LEAD, mate: MATE, id: spirit, pick });

    await use({ key: 'aidSorcery' });
    await expect.poll(async () => (await flagOf(gm, MATE, 'aidSorcery'))?.force ?? null, { timeout: 15_000 }).toBe(4);

    // The borrower draws it down; the spirit is not theirs, and it vanishes all the same.
    const draw = want => p3.evaluate(async ({ mate, want }) => {
      const m = game.actors.getName(mate);
      return (await game.sr3e.SR3EConjuring.spendAid(m, m.getFlag('The2ndChumming3e', 'aidSorcery'), want)).dice;
    }, { mate: MATE, want });
    expect(await draw(3)).toBe(3);
    await expect.poll(async () => (await flagOf(p3, MATE, 'aidSorcery'))?.force ?? null, { timeout: 15_000 }).toBe(1);
    expect(await draw(3), 'only what is left').toBe(1);
    await expect.poll(() => flagOf(gm, MATE, 'aidSorcery'), { timeout: 15_000 }).toBeNull();
    await expect.poll(() => gm.evaluate(id => game.actors.get(id).getFlag('The2ndChumming3e', 'vanished') ?? false, spirit), { timeout: 15_000 }).toBe(true);

    await use({ key: 'give' });
    await expect.poll(() => p3.evaluate(({ id, mate }) => {
      const s = game.actors.get(id);
      return { mine: !!s?.isOwner, listed: game.sr3e.SR3EConjuring.spirits(game.actors.getName(mate)).some(x => x.id === id) };
    }, { id: spirit, mate: MATE }), { timeout: 15_000 }).toEqual({ mine: true, listed: true });
  });

  test('a Flamethrower on a car: Power halved, one Level down, the car resists with its full Armor; a Light one does nothing (SR3 p.150)', async ({ janitor }) => {
    test.slow();
    const gm = janitor.page;
    await make(gm, { name: GOON, type: 'npc', x: 1700, y: 1700, items: [sorcery(20), spell('Flamethrower', 'Elemental', { type: 'Physical', target: '4(RC)', drain: '+1(DL+1)', duration: 'Instant', force: 8 })] });
    await make(gm, { name: '__TEST Car', type: 'vehicle', x: 1900, y: 1700, system: { attributes: { body: { base: 3, value: 3 }, armor: { base: 2, value: 2 } } } });
    const cast = async (level, done, target = '__TEST Car') => {
      await fireAndForget(gm, `await game.actors.getName(${JSON.stringify(GOON)}).items.getName('Flamethrower').rollSpell();`);
      const dlg = titled(gm, /Cast Flamethrower/i);
      await dlg.waitFor({ state: 'visible', timeout: 20_000 });
      await dlg.locator('#spell-force').fill('8');
      await dlg.locator('#spell-damage').selectOption(level);
      await dlg.getByRole('button', { name: /^next$/i }).click();
      await selectTarget(gm, target);
      const tn = titled(gm, /^GM — |: target number/i), pool = titled(gm, /Spell Pool/i), log = gm.locator(CHAT_LOG);
      let said = '';
      for (let i = 0; i < 100 && !done.test(await log.innerText()); i++) {
        if (await tn.isVisible()) {
          const text = await tn.innerText().catch(() => '');
          said ||= text.replace(/\s+/g, ' ');
          await tn.locator('#sr-gm-tn').fill('2', { timeout: 1000 }).catch(() => {});
          await tn.getByRole('button', { name: /set target number|^cast$/i }).click({ timeout: 3000 }).catch(() => {});
        } else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
        await gm.waitForTimeout(250);
      }
      expect(await log.innerText()).toMatch(done);
      return said;
    };
    expect(await cast('S', /Vehicle: Power halved, Level down one/), 'a ranged attack: TN 4, not the Object Resistance').toMatch(/Base TN 4/);
    const soak = await gm.evaluate(() => JSON.parse([...document.querySelectorAll('#chat .sr-soak-btn')].pop().dataset.payload));
    expect(soak.net).toMatchObject({ basePower: 4, baseLevel: 'M' });
    await clickNewestChatButton(gm, '.sr-soak-btn');
    const tnField = gm.locator(`${CHAT_LOG} .sr-soak-tn`).last();
    await tnField.waitFor({ timeout: 20_000 });
    expect(await tnField.inputValue(), 'Power 4 - Armor 2, not half of it').toBe('2');
    expect(await gm.locator(`${CHAT_LOG} .sr-soak-body`).last().inputValue(), 'its Body in dice').toBe('3');
    await gm.locator(`${CHAT_LOG} .sr-soak-body`).last().fill('1');          // one die cannot stage some twenty hits away
    await clickNewestChatButton(gm, '.sr-soak-roll-btn');
    await gm.locator(`${CHAT_LOG} .sr-assign-damage-btn`, { hasText: '__TEST Car' }).last().waitFor({ timeout: 25_000 });
    await clickNewestChatButton(gm, '.sr-assign-damage-btn');
    await expect.poll(() => gm.evaluate(() => game.actors.getName('__TEST Car').system.damage.value), { timeout: 15_000 }).toBeGreaterThan(0);

    // Armor 8 stops Power 4 altogether (p.149); a person resists the same spell at half Impact, Power whole (p.196).
    await clearChatAll(gm);
    await gm.evaluate(() => game.actors.getName('__TEST Car').update({ 'system.attributes.armor.base': 8, 'system.attributes.armor.value': 8 }));
    await cast('S', /Power 4 does not exceed Armor 8: no effect/);
    await clickNewestChatButton(gm, '.sr-soak-btn');
    await expect(gm.locator(CHAT_LOG)).toContainText('hardened armour deflects it', { timeout: 20_000 });
    await clearChatAll(gm);
    await make(gm, { name: MATE, type: 'npc', x: 1900, y: 1900, items: [{ name: '__TEST Jacket', type: 'armor', system: { ballistic: 5, impact: 5 } }] });
    await gm.evaluate(n => game.actors.getName(n).items.getName('__TEST Jacket').setFlag('The2ndChumming3e', 'worn', true), MATE);   // armour arrives put away
    await cast('S', /Dodge or take it/, MATE);
    const hurt = await gm.evaluate(() => JSON.parse([...document.querySelectorAll('#chat .sr-dodge-declare-btn')].pop().dataset.payload));
    expect(hurt.net).toMatchObject({ basePower: 8, baseLevel: 'S' });
    const ask = titled(gm, /Declare Response/);
    await ask.waitFor({ state: 'visible', timeout: 20_000 });
    await ask.locator('footer button, .form-footer button').first().click();      // no dodge is the default
    await gm.locator(`${CHAT_LOG} .sr-soak-tn`).last().waitFor({ timeout: 25_000 });
    expect(await gm.locator(`${CHAT_LOG} .sr-soak-tn`).last().inputValue(), 'Power 8 - half of Impact 5').toBe('6');

    await clearChatAll(gm);
    await cast('L', /no effect — a Light spell drops below Light/);
    expect(await gm.locator(`${CHAT_LOG} .sr-soak-btn`).count(), 'nothing to resist').toBe(0);
  });

  test('an area spell over a car: a player aims it on the map; a mana one spares the car and its crew, a physical one takes them all (SR3 p.150)', async ({ janitor, player2 }) => {
    test.slow();
    const page = player2.page, gm = janitor.page, CAR = '__TEST Car';
    const px = await gm.evaluate(() => canvas.dimensions.size / canvas.dimensions.distance);
    const far = 1900 - 10 * px;      // the crew's own tokens, outside the 6 m
    const area = type => ({ type, target: type === 'Mana' ? 'W' : 'B', range: 'LOS (A)', drain: '(DL+1)', duration: 'Instant', force: 6 });
    await make(gm, { name: LEAD, ownerUserName: 'Player2', x: far, y: 1500, items: [sorcery(20), spell('Manaball', 'Combat', area('Mana')), spell('Powerball', 'Combat', area('Physical'))] });
    const car = await make(gm, { name: CAR, type: 'vehicle', x: 1900, y: 1700, system: { attributes: { body: { base: 3, value: 3 }, armor: { base: 2, value: 2 } } } });
    await make(gm, { name: GOON, type: 'npc', x: 1900 + px, y: 1700 });
    const driver = await make(gm, { name: MATE, type: 'npc', x: far, y: 1700 }), rider = await make(gm, { name: SPOT, type: 'npc', x: far, y: 1900 });
    await gm.evaluate(async ({ car, d, r }) => { await game.actors.get(car).update({ 'system.vehicleType': 'car', 'system.driverActorId': d, 'system.passengerActorIds': [r] }); }, { car: car.id, d: driver.id, r: rider.id });

    const cast = async name => {
      await clearChatAll(gm);
      await fireAndForget(page, `await game.actors.getName(${JSON.stringify(LEAD)}).items.getName('${name}').rollSpell();`);
      const dlg = titled(page, new RegExp(`Cast ${name}`, 'i'));
      await dlg.waitFor({ state: 'visible', timeout: 20_000 });
      await expect(dlg.locator('#spell-radius-out')).toHaveText('6 m');
      await dlg.getByRole('button', { name: /^next$/i }).click();
      await dlg.waitFor({ state: 'hidden', timeout: 15_000 });
      const at = await page.evaluate(async id => {
        // Foundry opens a player's own configuration window while they have no character: it would take the click.
        for (const w of foundry.applications.instances.values()) if (w.constructor.name === 'UserConfig') await w.close();
        const c = canvas.tokens.get(id).center;
        await canvas.animatePan({ x: c.x, y: c.y, scale: 0.5, duration: 0 });
        return canvas.clientCoordinatesFromCanvas(c);
      }, car.tokenId);
      await page.waitForTimeout(500);
      await page.mouse.move(at.x + 5, at.y + 5, { steps: 4 });
      await page.mouse.move(at.x, at.y, { steps: 4 });
      await page.mouse.down(); await page.mouse.up();
      const tn = titled(gm, /^GM — /), pool = titled(page, /Spell Pool/i), willing = titled(page, /willing targets\?/i), own = titled(page, /: target number/i);
      let said = '';
      const soak = page.locator(`${CHAT_LOG} .sr-spell-soak-btn`);
      for (let i = 0; i < 60 && !(await soak.count()); i++) {
        if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {});
        else if (await tn.isVisible()) {
          await tn.locator('#sr-gm-tn').fill('2', { timeout: 1000 }).catch(() => {});
          await tn.getByRole('button', { name: /set target number/i }).click({ timeout: 3000 }).catch(() => {});
        } else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
        else if (await own.isVisible()) {      // one line a target; the adjustment brings the car's 12 down to a sure hit
          said ||= (await own.innerText().catch(() => '')).replace(/\s+/g, ' ');
          await own.locator('input[type="number"]').fill('-10', { timeout: 1000 }).catch(() => {});
          await own.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {});
        }
        await page.waitForTimeout(250);
      }
      const out = await gm.evaluate(ns => {
        const on = sel => [...document.querySelectorAll(`#chat ${sel}`)].map(b => b.textContent).join('|');
        const soak = on('.sr-spell-soak-btn');
        return { resist: ns.filter(n => soak.includes(n)), car: on('.sr-assign-damage-btn').includes('__TEST Car') };
      }, [GOON, MATE, SPOT]);
      return { ...out, said, log: await gm.locator(CHAT_LOG).innerText(), regions: await gm.evaluate(() => canvas.scene.regions.filter(r => r.getFlag('The2ndChumming3e', 'blastResult')).map(r => r.id)) };
    };
    const old = await gm.evaluate(() => canvas.scene.regions.map(r => r.id));
    try {
      const mana = await cast('Manaball');
      expect([mana.resist, mana.car]).toEqual([[GOON], false]);
      expect(mana.log).toContain(`${CAR}: mana spells do not affect vehicles`);
      expect(mana.regions.filter(r => !old.includes(r)).length, 'the GM sees the player\'s area').toBe(1);
      const power = await cast('Powerball');
      expect([power.resist, power.car]).toEqual([[GOON, MATE, SPOT], true]);
      expect(power.said).toMatch(/Object Resistance 8 \+ Body 3 \+ ½ Armor 1 .*TN 12/);
      expect(power.log).toMatch(new RegExp(`aboard: ${MATE}, ${SPOT}`));
      await clickNewestChatButton(page, '.sr-clear-blast-btn');
      await expect.poll(() => gm.evaluate(o => canvas.scene.regions.filter(r => !o.includes(r.id)).length, old), { timeout: 10_000 }).toBe(1);   // the caster clears their own
    } finally {
      await gm.evaluate(async o => { await canvas.scene.deleteEmbeddedDocuments('Region', canvas.scene.regions.filter(r => !o.includes(r.id)).map(r => r.id)); }, old);
    }
  });

  test('a GM\'s mage loses a banishing on a player\'s client: the Magic is down for the fight (SR3 p.189)', async ({ janitor, player2 }) => {
    const mage = await make(janitor.page, { name: GOON, type: 'npc', x: 1500, y: 1700, system: { attributes: { magic: { base: 6 } } } });
    const spirit = await make(janitor.page, { name: LEAD, ownerUserName: 'Player2', x: 1700, y: 1700 });
    // The hits are given: the write is under test, not the odds. The spirit's player rolls its last dice, so their client reads the result.
    const lose = by => player2.page.evaluate(({ m, s, by }) => game.sr3e.SR3EActor._banishOutcomeHtml(
      { banisherActorId: m, spiritActorId: s, spiritForce: 4, effectiveMagic: 6, banisherHits: 0 }, { successes: by }), { m: mage.id, s: spirit.id, by });
    expect(await player2.page.evaluate(id => game.actors.get(id).isOwner, mage.id)).toBe(false);
    const down = () => janitor.page.evaluate(id => game.actors.get(id).getFlag('The2ndChumming3e', 'tempMagicLoss') ?? 0, mage.id);
    expect(await lose(2)).toMatch(/reduced by 2 for this combat/);
    await expect.poll(down, { timeout: 15_000 }).toBe(2);
    await lose(1);
    await expect.poll(down, { timeout: 15_000 }).toBe(3);
    // A ward's backlash button writes the same loss (SR3 p.174).
    await player2.page.evaluate(m => game.sr3e.SR3EWard.applyBacklash({ attackerRef: m, net: 2, spirit: false }), mage.id);
    await expect.poll(down, { timeout: 15_000 }).toBe(5);
  });

  test('an elemental\'s other services, from its window: sustaining, study, remote, none left; and a library (SR3 pp.167, 187)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await make(gm, { name: LEAD, ownerUserName: 'Player2', x: 1500, y: 1700, items: [sorcery(6), spell('Flame', 'Manipulation'), spell('Ignite', 'Combat', { duration: 'Instant' })] });
    const id = await gm.evaluate(async lead => {
      const L = game.actors.getName(lead);
      await L.update({ 'system.sustainedSpells': [{ id: 'aaaaaaaaaaaaaaaa', name: 'Flame', force: 4 }] });
      return (await Actor.create({ name: '__TEST Fire Elemental', type: 'npc', ownership: { default: 0, [game.users.getName('Player2').id]: 3 },
        flags: { The2ndChumming3e: { isSpirit: true, spiritType: 'elemental', spiritTypeKey: 'fire_elemental', force: 4, services: 3, present: true, conjurerId: L.id, conjurerRef: L.id } } })).id;
    }, LEAD);
    created.push(id);
    await page.evaluate(async n => {
      window.__warns = []; const w = ui.notifications.warn.bind(ui.notifications); ui.notifications.warn = (m, o) => { window.__warns.push(String(m)); return w(m, o); };
      const s = game.actors.getName(n).sheet; s._activeTab = 'magic'; await s.render({ force: true });
    }, LEAD);
    const sheet = () => page.evaluate(n => game.actors.getName(n).sheet.element.textContent.replace(/\s+/g, ' '), LEAD);
    const use = async (key, more = async () => {}) => {
      await clearChatAll(gm);
      await page.evaluate(({ n, id }) => game.actors.getName(n).sheet.element.querySelector(`[data-action="spiritServices"][data-spirit-id="${id}"]`).click(), { n: LEAD, id });
      const w = titled(page, /a service \(/);
      await w.waitFor({ state: 'visible', timeout: 15_000 });
      await w.locator('#sv-key').selectOption(key);
      await more(w);
      await w.getByRole('button', { name: /use the service/i }).click();
      await page.locator(`${CHAT_LOG} .message`).first().waitFor({ timeout: 15_000 });
      return (await page.locator(CHAT_LOG).innerText()).replace(/\s+/g, ' ');
    };
    const services = () => gm.evaluate(id => game.actors.get(id).getFlag('The2ndChumming3e', 'services'), id);

    expect(await use('sustaining', async w => { await w.locator('#sv-mode').selectOption('turns'); })).toMatch(/Flame is held by the spirit: no TN cost.*4 Combat Turns/);
    expect(await gm.evaluate(n => { const e = game.actors.getName(n).system.sustainedSpells[0]; return [e.focus, /Fire Elemental/.test(e.spiritHeld)]; }, LEAD)).toEqual([true, true]);
    await expect.poll(sheet, { timeout: 10_000 }).toMatch(/2 services left/);

    let spells = [];
    expect(await use('aidStudy', async w => { spells = await w.locator('#sv-spell option').allInnerTexts(); })).toMatch(/4 dice for learning Ignite/);
    expect(spells, 'fire aids Combat spells only').toEqual(['Ignite (Combat)']);
    expect(await services()).toBe(1);

    expect(await use('remote')).toMatch(/even its master cannot halt it/);
    expect(await services(), 'the rest are forfeited').toBe(0);
    await expect.poll(sheet, { timeout: 10_000 }).toMatch(/on a Remote Service/);
    expect(await sheet(), 'it still counts').toMatch(/1 \/ 4 elementals bound/);
    await use('physical');
    expect(await page.evaluate(() => window.__warns.join('|'))).toContain('has no services left');
    expect(await gm.evaluate(id => !!game.actors.get(id), id), 'never deleted').toBe(true);

    await page.evaluate(n => game.actors.getName(n).sheet.element.querySelector('[data-action="placeAdd"]').click(), LEAD);
    const w = titled(page, /Add a place/);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    await w.locator('#pl-rating').fill('4');
    await expect(w.locator('#pl-note')).toContainText('16,000¥; rented 400¥ an hour');
    await w.locator('#pl-kind').selectOption('circle');
    await expect(w.locator('#pl-note')).toContainText('4 hours, 4 m across');
    await w.locator('#pl-kind').selectOption('library-conj');
    await w.getByRole('button', { name: /^add$/i }).click();
    await expect.poll(sheet, { timeout: 10_000 }).toMatch(/Hermetic Library \(Conjuring\) \[4\] rating 4/);
    await gm.evaluate(id => game.actors.get(id).delete(), id);
    await expect.poll(() => page.evaluate(n => game.actors.getName(n).sheet.element.querySelectorAll('[data-spirit-id]').length, LEAD), { timeout: 10_000, message: 'its row leaves the open sheet with it' }).toBe(0);
  });

  test('Spell Defense says when a ward stands between, and not for the mage\'s own (MitS p.83, SR3 p.174)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    const lead = await make(gm, { name: LEAD, ownerUserName: 'Player2', x: 1300, y: 1700, items: [sorcery(6)] });
    const other = await make(gm, { name: SPOT, type: 'npc', x: 1300, y: 2300 });
    const mate = await make(gm, { name: MATE, ownerUserName: 'Player3', x: 2100, y: 1700 });
    const ward = who => gm.evaluate(async who => (await game.sr3e.SR3EQuery.asGM('sr3e.ward.place',
      { casterRef: who, sceneId: game.scenes.active.id, center: { x: 1750, y: 1750 }, force: 4, wardType: 'standard', isPermanent: false, weeks: 2, areaRadius: 3 })).id, who);
    const id = await ward(other.id);
    created.push(id);
    const row = async () => {
      await page.waitForTimeout(800);
      await fireAndForget(page, `await game.sr3e.SR3EActor.promptSpellDefenseFor(game.actors.getName(${JSON.stringify(LEAD)}));`);
      const d = titled(page, /Declare Spell Defense/i);
      await d.waitFor({ state: 'visible', timeout: 20_000 });
      const t = await d.locator('.sr-target-row', { hasText: MATE }).first().innerText();
      await closeDialogs(page);
      return t;
    };
    const at = (x, y) => gm.evaluate(({ id, x, y }) => game.scenes.active.tokens.get(id).update({ x, y }, { animate: false, teleport: true }), { id: mate.tokenId, x, y });
    expect(await row(), 'between them').toContain('through a barrier');
    await at(1700, 1700);
    expect(await row(), 'the friend inside').toContain('through a barrier');
    await at(1300, 2000);
    expect(await row(), 'a clear line').not.toContain('⚠');
    await at(2100, 1700);
    await gm.evaluate(id => game.actors.get(id).update({ 'system.damage': 4 }), id);
    expect(await row(), 'broken').not.toContain('⚠');
    await gm.evaluate(async id => { for (const t of game.scenes.active.tokens.filter(t => t.actorId === id)) await t.delete(); await game.actors.get(id).delete(); }, id);
    created.push(await ward(lead.id));
    expect(await row(), 'the mage\'s own').not.toContain('⚠');
  });

  test('an elemental spell at a car with a rigger jumped in: their player dodges, then the car resists; no Control Pool, no dodge (SR3 pp.149-150)', async ({ janitor, player3 }) => {
    test.slow();
    const gm = janitor.page, p3 = player3.page, CAR = '__TEST Car';
    await make(gm, { name: GOON, type: 'npc', x: 1700, y: 1700, items: [sorcery(20), spell('Flamethrower', 'Elemental', { type: 'Physical', target: '4(RC)', drain: '+1(DL+1)', duration: 'Instant', force: 8 })] });
    const rig = await make(gm, { name: MATE, ownerUserName: 'Player3', x: 1300, y: 1700, items: [
      { name: 'Car', type: 'skill', system: { rating: 5, linkedAttribute: 'reaction' } }, { name: 'Vehicle Control Rig', type: 'cyberware', system: { rating: 2 } }] });
    const car = await make(gm, { name: CAR, type: 'vehicle', x: 1900, y: 1700, system: { attributes: { body: { base: 3, value: 3 }, armor: { base: 2, value: 2 } } } });
    await gm.evaluate(async ({ car, rig }) => {
      const r = game.actors.get(rig);
      await r.update({ 'system.activeVCRItemId': r.items.find(i => i.type === 'cyberware').id });
      await game.actors.get(car).update({ 'system.vehicleType': 'car', 'system.driverActorId': rig, 'system.controlMode': 'vcr' });
    }, { car: car.id, rig: rig.id });
    const pool = () => gm.evaluate(id => game.actors.get(id).system.derived.availableControlPool, rig.id);
    const total = await pool();
    expect(total, 'a rig gives a Control Pool').toBeGreaterThan(2);
    const cast = async want => {
      await clearChatAll(gm);
      await fireAndForget(gm, `await game.actors.getName(${JSON.stringify(GOON)}).items.getName('Flamethrower').rollSpell();`);
      const dlg = titled(gm, /Cast Flamethrower/i);
      await dlg.waitFor({ state: 'visible', timeout: 20_000 });
      await dlg.locator('#spell-force').fill('8');
      await dlg.locator('#spell-damage').selectOption('S');
      await dlg.getByRole('button', { name: /^next$/i }).click();
      await selectTarget(gm, CAR);
      const tn = titled(gm, /^GM — |: target number/i), sp = titled(gm, /Spell Pool/i), btn = gm.locator(`${CHAT_LOG} ${want}`);
      for (let i = 0; i < 80 && !(await btn.count()); i++) {
        if (await tn.isVisible()) { await tn.locator('#sr-gm-tn').fill('2', { timeout: 1000 }).catch(() => {}); await tn.getByRole('button', { name: /set target number|^cast$/i }).click({ timeout: 3000 }).catch(() => {}); }
        else if (await sp.isVisible()) await sp.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
        await gm.waitForTimeout(250);
      }
      expect(await btn.count(), want).toBeGreaterThan(0);
    };
    await cast('.sr-dodge-declare-btn');
    expect(await gm.locator(`${CHAT_LOG} .sr-soak-btn`).count(), 'the dodge comes first').toBe(0);
    const w = p3.locator(DIALOG).filter({ hasText: /Control Pool instead/i }).first();
    await w.waitFor({ state: 'visible', timeout: 20_000 });       // it opens by itself for the rigger's player
    expect(await gm.locator(DIALOG).filter({ hasText: /Control Pool instead/i }).count(), 'not on the GM\'s screen').toBe(0);
    await expect(w).toContainText('Handling');
    await w.locator('#rig-dice').fill('2');
    await w.getByRole('button', { name: /^confirm$/i }).click();
    const soak = gm.locator(`${CHAT_LOG} .sr-soak-btn, ${CHAT_LOG} .sr-soak-roll-btn`);
    for (let i = 0; i < 40 && !(await soak.count()); i++) {      // two dice against some twenty hits cannot clear it
      for (const p of [gm, p3]) await p.evaluate(() => [...document.querySelectorAll('#chat .sr-explode-btn')].filter(b => !b.disabled).pop()?.click());
      await gm.waitForTimeout(500);
    }
    expect(await soak.count(), 'then the car resists').toBeGreaterThan(0);
    await expect(gm.locator(CHAT_LOG)).toContainText(`dodges with ${CAR}`);
    await expect.poll(pool, { timeout: 10_000 }).toBe(total - 2);

    await gm.evaluate(async ({ id, n }) => { await game.actors.get(id).update({ 'system.controlPoolSpent': n }); }, { id: rig.id, n: total });
    await cast('.sr-soak-btn');
    expect(await gm.locator(`${CHAT_LOG} .sr-dodge-declare-btn`).count(), 'nothing left to dodge with').toBe(0);
  });

  test('projection: the button, the hours and the return are each one card, and the turn is charged (SR3 pp.172-174)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    const m = await make(gm, { name: LEAD, ownerUserName: 'Player2', x: 1500, y: 1700, system: { attributes, magicType: 'Full Magician', magicTradition: 'Shamanic' } });
    const combatId = await gm.evaluate(async t => {
      const c = await Combat.create({ scene: game.scenes.active.id, active: true });
      await c.createEmbeddedDocuments('Combatant', [{ tokenId: t, sceneId: game.scenes.active.id, actorId: game.scenes.active.tokens.get(t).actorId, initiative: 15 }]);
      await c.startCombat();
      return c.id;
    }, m.tokenId);
    try {
      const complex = () => gm.evaluate(id => game.sr3e.SR3EActionLedger.ledgerOf(game.combats.get(id).combatants.contents[0]).complex ?? 0, combatId);
      const click = sel => page.evaluate(({ n, sel }) => game.actors.getName(n).sheet.element.querySelector(sel).click(), { n: LEAD, sel });
      const last = page.locator(`${CHAT_LOG} .chat-message`).last(), cards = page.locator(`${CHAT_LOG} .chat-message`);
      const away = () => page.evaluate(n => game.actors.getName(n).sheet.element.querySelector('.sr-astral-away span')?.textContent ?? '', LEAD);
      await page.evaluate(async n => { const a = game.actors.getName(n); a.sheet._activeTab = 'magic'; await a.sheet.render({ force: true }); }, LEAD);
      await clearChatAll(gm);
      const before = await complex();
      await click('[data-action="setAstralMode"][data-mode="astral"]');
      await expect(last).toContainText('Exclusive Complex Action', { timeout: 20_000 });
      await expect(last).toContainText('1 Essence at the end of each hour');
      await expect.poll(complex, { timeout: 20_000 }).toBe(before + 1);
      expect(await cards.count(), 'one card').toBe(1);
      const figures = () => page.evaluate(n => { const s = game.actors.getName(n).system; return [s.attributes.essence.value, s.attributes.magic.value]; }, LEAD);
      const was = await figures();
      for (let h = 1; h <= 6; h++) { await click('[data-action="astralHour"][data-delta="1"]'); await expect.poll(away, { timeout: 15_000 }).toContain(`Body Essence ${6 - h} / 6`); }
      await expect(last).toContainText('it dies');
      await click('[data-action="astralHour"][data-delta="-1"]');
      await expect.poll(away, { timeout: 15_000 }).toContain('Body Essence 1 / 6');
      expect(await figures(), 'Essence and Magic themselves are untouched').toEqual(was);
      await click('[data-action="setAstralMode"][data-mode="astral"]');
      await expect(last).toContainText('Returns to the body', { timeout: 20_000 });
      await expect(last).toContainText("5 Essence");
      await expect.poll(() => page.evaluate(n => { const s = game.actors.getName(n).system; return [s.astralMode === 'astral', s.astralHours]; }, LEAD), { timeout: 15_000 }).toEqual([false, 0]);
    } finally { await gm.evaluate(id => game.combats.get(id)?.delete(), combatId); }
  });

  test('domains: the summon window warns, leaving one offers to cancel, and sunrise sends the nature spirits away (SR3 pp.184, 186)', async ({ janitor, player2, player3 }) => {
    const page = player2.page, gm = janitor.page, FOREST = '__TEST Forest Spirit', CITY = '__TEST City Spirit', FIRE = '__TEST Fire Elemental';
    const lead = await make(gm, { name: LEAD, ownerUserName: 'Player2', x: 1500, y: 1700, system: { attributes, magicType: 'Full Magician', magicTradition: 'Shamanic' },
      items: [{ name: 'Conjuring', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } }] });
    const spirits = {};
    for (const [name, cat, key] of [[FOREST, 'nature', 'forest_spirit'], [CITY, 'nature', 'city_spirit'], [FIRE, 'elemental', 'fire_elemental']]) {
      spirits[name] = await make(gm, { name, type: 'npc', x: 1700, y: 1700 });
      await gm.evaluate(async ({ id, L, cat, key }) => { await game.actors.get(id).update({ flags: { The2ndChumming3e: { isSpirit: true, spiritType: cat, spiritCategory: cat, spiritTypeKey: key, force: 3, services: key === 'city_spirit' ? 0 : 3, present: true, conjurerId: L, conjurerRef: L } } }); },
        { id: spirits[name].id, L: lead.id, cat, key });
    }
    await page.evaluate(async n => { const a = game.actors.getName(n); a.sheet._activeTab = 'magic'; await a.sheet.render({ force: true }); }, LEAD);
    const domain = d => page.evaluate(({ n, d }) => { const s = game.actors.getName(n).sheet.element.querySelector('select[name="system.domain"]'); s.value = d; s.dispatchEvent(new Event('change', { bubbles: true })); }, { n: LEAD, d });
    const now = () => gm.evaluate(n => game.actors.getName(n).system.domain, LEAD);
    await domain('Forest');
    await expect.poll(now, { timeout: 15_000 }).toBe('Forest');

    const open = async () => {
      await fireAndForget(page, `await game.sr3e.SR3ESpiritSummoning.openSummonDialog(game.actors.getName(${JSON.stringify(LEAD)}));`);
      const d = titled(page, /Summon Spirit/i);
      await d.waitFor({ state: 'visible', timeout: 20_000 });
      return d;
    };
    let d = await open();
    expect(await d.locator('#sr3e-spirit-type').inputValue(), 'the domain picks the spirit').toBe('forest_spirit');
    await expect(d.locator('#sr3e-domain-warn')).toContainText('one per domain');
    await d.locator('#sr3e-spirit-type').selectOption('hearth_spirit');
    await expect(d.locator('#sr3e-domain-warn')).toContainText("This spirit's domain is Home; you are in Forest");
    await closeDialogs(page);
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.astralMode': 'astral' }), LEAD);
    d = await open();
    await expect(d.locator('#sr3e-domain-warn')).toContainText('not possible while astrally projecting');
    await d.locator('#sr3e-spirit-force').fill('1');
    await d.getByRole('button', { name: /^summon$/i }).click();
    await expect(page.locator(CHAT_LOG), 'warned, never refused').toContainText(/Conjuring|Summon/i, { timeout: 20_000 });
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.astralMode': 'physical' }), LEAD);

    await clearChatAll(gm);
    await domain('Home');
    const card = page.locator(`${CHAT_LOG} .chat-message`).filter({ hasText: /cancels its remaining services/ });
    await card.waitFor({ timeout: 20_000 });
    await expect(card).toContainText(FOREST); await page.waitForTimeout(1500);
    await expect(card, 'one card').toHaveCount(1);
    await expect(card).not.toContainText(CITY); await expect(card).not.toContainText(FIRE);
    await expect(player3.page.locator(`${CHAT_LOG} .sr-domain-cancel-btn`).last(), 'not their shaman').toBeDisabled();
    await clickNewestChatButton(page, '.sr-domain-cancel-btn');
    await expect.poll(() => flagOf(gm, FOREST, 'services'), { timeout: 15_000 }).toBe(0);

    const combatId = await gm.evaluate(async t => {
      const c = await Combat.create({ scene: game.scenes.active.id, active: true });
      await c.createEmbeddedDocuments('Combatant', [{ tokenId: t, sceneId: game.scenes.active.id, actorId: game.scenes.active.tokens.get(t).actorId, initiative: 9 }]);
      return c.id;
    }, spirits[FOREST].tokenId);
    try {
      await clearChatAll(gm);
      await fireAndForget(gm, `await (await import('/systems/The2ndChumming3e/scripts/SR3EAstralDomains.js')).SR3EAstralDomains.openSunrise();`);
      const w = titled(gm, /Sunrise \/ Sunset/);
      await w.waitFor({ state: 'visible', timeout: 20_000 });
      await expect(w).toContainText(FOREST); await expect(w).toContainText(CITY); await expect(w).not.toContainText(FIRE);
      const boxes = w.locator('input[type="checkbox"]');
      for (let i = 0; i < await boxes.count(); i++) expect(await boxes.nth(i).isChecked()).toBe(true);
      await w.locator('label', { hasText: CITY }).locator('input').uncheck();
      await w.getByRole('button', { name: /they depart/i }).click();
      await expect.poll(() => gm.evaluate(({ ids, combatId }) => [ids.map(id => !!game.actors.get(id)), game.scenes.active.tokens.filter(t => t.actorId === ids[0]).length, game.combats.get(combatId)?.combatants.size ?? 0],
        { ids: [FOREST, CITY, FIRE].map(n => spirits[n].id), combatId }), { timeout: 20_000 }).toEqual([[false, true, true], 0, 0]);
      const vanish = page.locator(`${CHAT_LOG} .chat-message`).filter({ hasText: /The nature spirits vanish/ });
      await expect(vanish).toHaveCount(1);
      await expect(vanish).toContainText(FOREST); await expect(vanish).not.toContainText(CITY);
    } finally { await gm.evaluate(id => game.combats.get(id)?.delete(), combatId); }
  });
});
