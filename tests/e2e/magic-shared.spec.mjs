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
});
