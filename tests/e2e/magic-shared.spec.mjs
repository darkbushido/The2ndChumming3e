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
    const cast = async (level, done) => {
      await fireAndForget(gm, `await game.actors.getName(${JSON.stringify(GOON)}).items.getName('Flamethrower').rollSpell();`);
      const dlg = titled(gm, /Cast Flamethrower/i);
      await dlg.waitFor({ state: 'visible', timeout: 20_000 });
      await dlg.locator('#spell-force').fill('8');
      await dlg.locator('#spell-damage').selectOption(level);
      await dlg.getByRole('button', { name: /^next$/i }).click();
      await selectTarget(gm, '__TEST Car');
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
});
