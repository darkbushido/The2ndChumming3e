/**
 * A mage and their elementals, from the player's own sheet — LIVE-CHECKS.md §158 (SR3 pp.166-167, 186-187): the places, the Summon window's
 * preparation notes, Aid Sorcery at the cast and Aid Study at the learning.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Elementalist';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();

test.describe('elementals', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], gmWas = null;

  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    gmWas = await gm.evaluate(async s => { const w = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'off'); return w; }, SYSTEM);
    const spell = (name, category) => ({ name, type: 'spell', system: { category, type: 'Mana', target: '4', drain: '(F/2)M', range: 'LOS', duration: 'Instant' } });
    const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 2 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
    created.push((await createTestActor(gm, { name: MAGE, ownerUserName: 'Player2', x: 1500, y: 1700,
      system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic', karma: 50 },
      items: [{ name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } }, { name: 'Conjuring', type: 'skill', system: { rating: 5, linkedAttribute: 'willpower' } },
        { name: 'Fire elemental', type: 'summoning', system: { spiritType: 'fire_elemental' } }, spell('Ignite', 'Combat'), spell('Shape Earth', 'Manipulation')] })).id);
    await player2.page.evaluate(async n => {
      window.__warns = []; const w = ui.notifications.warn.bind(ui.notifications); ui.notifications.warn = (m, o) => { window.__warns.push(String(m)); return w(m, o); };
      const s = game.actors.getName(n).sheet; s._activeTab = 'magic'; await s.render({ force: true });
    }, MAGE);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(player2.page, janitor.page);
    await janitor.page.evaluate(({ s, w }) => game.settings.set(s, 'gmApprovesTN', w), { s: SYSTEM, w: gmWas });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  const spirit = async (gm, name, element, more = {}) => {
    const id = await gm.evaluate(async ({ name, element, more, mage }) => (await Actor.create({ name, type: 'npc', ownership: { default: 0, [game.users.getName('Player2').id]: 3 },
      flags: { The2ndChumming3e: { isSpirit: true, spiritType: 'elemental', spiritTypeKey: `${element}_elemental`, force: 4, services: 5, present: true,
        conjurerId: game.actors.getName(mage).id, conjurerRef: game.actors.getName(mage).id, ...more } } })).id, { name, element, more, mage: MAGE });
    created.push(id);
    return id;
  };
  const press = (page, sel) => page.evaluate(({ n, sel }) => game.actors.getName(n).sheet.element.querySelector(sel).click(), { n: MAGE, sel });
  const sheet = page => page.evaluate(n => game.actors.getName(n).sheet.element.textContent.replace(/\s+/g, ' '), MAGE);
  const warns = page => page.evaluate(() => window.__warns.splice(0).join('|'));
  const service = async (page, id, key, pickSpell) => {
    await expect.poll(() => page.evaluate(({ n, id }) => !!game.actors.getName(n).sheet.element.querySelector(`[data-action="spiritServices"][data-spirit-id="${id}"]`), { n: MAGE, id }), { timeout: 15_000 }).toBe(true);
    const before = await page.evaluate(() => game.messages.size);
    await press(page, `[data-action="spiritServices"][data-spirit-id="${id}"]`);
    const w = titled(page, /a service \(/);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    await w.locator('#sv-key').selectOption(key);
    if (pickSpell) await w.locator('#sv-spell').selectOption({ label: pickSpell });
    await w.getByRole('button', { name: /use the service/i }).click();
    await expect.poll(() => page.evaluate(() => game.messages.size), { timeout: 15_000 }).toBeGreaterThan(before);
    return page.evaluate(() => new DOMParser().parseFromString(game.messages.contents.at(-1).content, 'text/html').body.textContent.replace(/\s+/g, ' '));
  };

  test('the places on the sheet, and what the Summon window says of them (SR3 pp.166-167, 186)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const add = async (kind, { forWhat = '', perm = false } = {}) => {
      await press(page, '[data-action="placeAdd"]');
      const w = titled(page, /Add a place/);
      await w.waitFor({ state: 'visible', timeout: 15_000 });
      await w.locator('#pl-kind').selectOption(kind);
      await w.locator('#pl-rating').fill('4');
      if (forWhat) await w.locator('#pl-for').fill(forWhat);
      if (perm) await w.locator('#pl-perm').check();
      const note = await w.locator('#pl-note').innerText();
      await w.getByRole('button', { name: perm ? /cancel/i : /^add$/i }).click();
      await expect(w).toBeHidden({ timeout: 10_000 });
      await page.waitForTimeout(700);
      await closeDialogs(page);       // a circle or lodge is offered for the scene as well
      return note;
    };
    expect(await add('library-conj')).toContain('16,000¥; rented 400¥ an hour');
    expect(await add('circle', { forWhat: 'fire', perm: true })).toMatch(/1,600¥.*96 hours/);
    expect(await add('circle', { forWhat: 'fire' })).toMatch(/16¥.*4 hours, 4 m across/);
    expect(await add('lodge', { forWhat: 'Bear' })).toMatch(/2,000¥.*4 days/);
    await expect.poll(() => page.evaluate(n => game.actors.getName(n).items.filter(i => i.type === 'gear').map(i => i.system.rating), MAGE), { timeout: 10_000 }).toEqual([4, 4, 4]);

    await press(page, '[data-action="summonSpirit"]');
    const d = titled(page, /Summon Spirit/);
    await d.waitFor({ state: 'visible', timeout: 15_000 });
    const prep = d.locator('#sr3e-prep'), type = d.locator('#sr3e-spirit-type'), force = d.locator('#sr3e-spirit-force');
    await type.selectOption('fire_elemental'); await force.fill('4');
    await expect(prep).toContainText('Materials 4,000¥ (4/24 hrs)');
    await expect(prep).toContainText('takes 4 hours; it rises from a bonfire');
    await expect(prep).not.toContainText('⚠');
    await force.fill('5');
    await expect(prep).toContainText('Conjuring library of rating 5; the sheet has 4');
    await expect(prep).toContainText('hermetic circle for fire of rating 5; the sheet has 4');
    await force.fill('4'); await type.selectOption('water_elemental');
    await expect(prep).toContainText("the sheet's circles are not for water");
    await type.selectOption('forest_spirit');
    await expect(prep).toBeHidden();
    await closeDialogs(page);
    await spirit(gm, '__TEST Fire One', 'fire'); await spirit(gm, '__TEST Air Two', 'air');
    await expect.poll(() => sheet(page), { timeout: 10_000 }).toMatch(/2 \/ 2 elementals bound/);
    await press(page, '[data-action="summonSpirit"]');
    await d.waitFor({ state: 'visible', timeout: 15_000 });
    await type.selectOption('fire_elemental');
    await expect(prep).toContainText('2 elementals are bound and Charisma is 2: release one first');
    await expect(d.locator('footer button, .form-footer button').first(), 'never refused').toBeEnabled();
  });

  test('Aid Sorcery: offered at the cast, paid in Force that stays gone until it is called again (SR3 p.187)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const fire = await spirit(gm, '__TEST Fire One', 'fire');
    const now = () => gm.evaluate(({ n, id }) => game.sr3e.SR3EConjuring.spirits(game.actors.getName(n)).find(s => s.id === id), { n: MAGE, id: fire }).then(s => [s.force, s.vanished, s.present]);
    /** Cast on self; give `dice` when an elemental is offered. Returns whether it was, and its most. */
    const cast = async (spell, dice) => {
      await clearChatAll(gm);
      await fireAndForget(page, `await game.actors.getName(${JSON.stringify(MAGE)}).items.getName('${spell}').rollSpell();`);
      const d = titled(page, new RegExp(`Cast ${spell}`));
      await d.waitFor({ state: 'visible', timeout: 20_000 });
      await d.locator('#spell-force').fill('2');
      await d.getByRole('button', { name: /^next$/i }).click();
      await selectTarget(page, MAGE);
      const willing = titled(page, /willing targets\?/i), pool = titled(page, /Spell Pool/i), aid = titled(page, /^\s*Aid Sorcery/), drain = page.locator(`${CHAT_LOG} .sr-drain-btn`);
      let max = null;
      for (let i = 0; i < 80 && !(await drain.count()); i++) {
        if (await aid.isVisible()) {
          max = Number(await aid.locator('#aid-dice').getAttribute('max'));
          await aid.locator('#aid-dice').fill(String(dice));
          await aid.getByRole('button', { name: /add to the roll/i }).click({ timeout: 3000 }).catch(() => {});
        } else if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {});
        else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
        else await page.evaluate(() => document.querySelector('#chat .sr-explode-btn:not([disabled])')?.click());
        await page.waitForTimeout(250);
      }
      expect(await drain.count(), `${spell} was cast`).toBeGreaterThan(0);
      return { max, said: (await page.locator(CHAT_LOG).innerText()).replace(/\s+/g, ' ') };
    };
    expect(await service(page, fire, 'aidSorcery')).toMatch(/up to 4 extra dice on Combat Sorcery Tests/);
    expect((await cast('Shape Earth', 0)).max, 'fire aids Combat spells only').toBeNull();
    const r = await cast('Ignite', 3);
    expect(r.max).toBe(4);
    expect(r.said).toContain('Fire One +3');
    await expect.poll(now, { timeout: 15_000 }).toEqual([1, false, true]);
    await expect.poll(() => sheet(page), { timeout: 10_000 }).toContain('F1 · 4 services left');
    expect(await service(page, fire, 'aidSorcery'), 'a second service does not refill it').toMatch(/up to 1 extra dice/);

    const other = await spirit(gm, '__TEST Fire Two', 'fire');
    await warns(page);
    await service(page, other, 'aidSorcery');
    expect(await warns(page)).toMatch(/already has __TEST Fire One aiding — only one elemental at a time/);
    await service(page, fire, 'aidSorcery');
    expect((await cast('Ignite', 1)).max).toBe(1);
    await expect.poll(now, { timeout: 15_000 }).toEqual([0, true, false]);
    await expect.poll(() => sheet(page), { timeout: 10_000 }).toContain('vanished — call it again');
    await press(page, `[data-action="spiritCall"][data-spirit-id="${fire}"]`);
    await expect.poll(now, { timeout: 15_000, message: 'back at full Force' }).toEqual([4, false, true]);
  });

  test('Aid Study: its Force in the learning roll, once for a spell (SR3 p.187)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const earth = await spirit(gm, '__TEST Earth One', 'earth');
    expect(await service(page, earth, 'aidStudy', 'Shape Earth (Manipulation)')).toMatch(/4 dice for learning Shape Earth/);
    await page.evaluate(() => { const A = game.sr3e.SR3EActor; window.__rolls = []; const was = A.prototype.rollPool; A.prototype.rollPool = function (pool, tn, label, o) { window.__rolls.push([pool, label]); return was.call(this, pool, tn, label, o); }; });
    await fireAndForget(page, `const a = game.actors.getName(${JSON.stringify(MAGE)}); await a.sheet.constructor._onSpendKarmaCalculator.call(a.sheet);`);
    const calc = page.locator('.application.dialog').filter({ has: page.locator('input[value^="spell:"]') }).first();
    await calc.waitFor({ state: 'visible', timeout: 20_000 });
    const id = await page.evaluate(n => game.actors.getName(n).items.getName('Shape Earth').id, MAGE);
    await calc.evaluate((d, id) => { d.querySelector(`input[value="spell:${id}"]`).checked = true; }, id);
    await calc.getByRole('button', { name: /Spend Karma/i }).click();
    const w = titled(page, /Learn a spell — Shape Earth/);
    await w.waitFor({ state: 'visible', timeout: 20_000 });
    expect(await w.locator('#sp-aid').inputValue()).toBe('4');
    await w.getByRole('button', { name: /roll sorcery test/i }).click();
    await expect.poll(() => page.evaluate(() => window.__rolls[0]), { timeout: 15_000 }).toEqual([10, expect.stringContaining('Learn Shape Earth')]);
    await expect.poll(() => page.evaluate(({ n, id }) => game.actors.getName(n).items.get(id).getFlag('The2ndChumming3e', 'aidStudyUsed') ?? [], { n: MAGE, id }), { timeout: 15_000 }).toEqual([earth]);
    await warns(page);
    await service(page, earth, 'aidStudy', 'Shape Earth (Manipulation)');
    expect(await warns(page)).toMatch(/has already helped with Shape Earth: one spirit, one time/);
  });

  /* ── TESTING §167 (SR3 pp.186-187) ── */
  const last = page => page.evaluate(() => new DOMParser().parseFromString(game.messages.contents.at(-1)?.content ?? '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim());
  /** Press a row's button and return the card it posted. */
  const row = async (page, act, id) => {
    await expect.poll(() => page.evaluate(({ n, act, id }) => !!game.actors.getName(n).sheet.element.querySelector(`[data-action="${act}"][data-spirit-id="${id}"]`), { n: MAGE, act, id }), { timeout: 15_000, message: act }).toBe(true);
    const before = await page.evaluate(() => game.messages.size);
    await press(page, `[data-action="${act}"][data-spirit-id="${id}"]`);
    if (act === 'spiritStandBy') return null;
    await expect.poll(() => page.evaluate(() => game.messages.size), { timeout: 15_000 }).toBeGreaterThan(before);
    return last(page);
  };
  const buttons = page => page.evaluate(act => [...document.querySelectorAll('#chat .sr-conj-btn')].filter(b => !act || b).map(b => b.textContent.replace(/\s+/g, ' ').trim()));
  const card = (page, re) => page.locator(`${CHAT_LOG} .sr-conj-btn:not([disabled])`, { hasText: re }).last().evaluate(b => b.click());
  const flags = (gm, id) => gm.evaluate(id => { const f = game.actors.get(id)?.flags.The2ndChumming3e; return f ? { services: f.services, force: f.force, present: f.present, remote: f.remote } : null; }, id);
  const tab = s => s.replace(/\s+/g, ' ');

  test('an interrupted ritual fails and still owes its Drain; one elemental too many (SR3 p.186)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await press(page, '[data-action="summonSpirit"]');
    const d = titled(page, /Summon Spirit/);
    await d.waitFor({ state: 'visible', timeout: 15_000 });
    await d.locator('#sr3e-spirit-type').selectOption('forest_spirit');
    await expect(d.locator('#sr3e-ritual')).toBeHidden();
    await d.locator('#sr3e-spirit-type').selectOption('fire_elemental');
    await d.locator('#sr3e-spirit-force').fill('4');
    await d.locator('#sr3e-ritual').selectOption('interrupted');
    await d.locator('footer button, .form-footer button').first().click();
    await expect.poll(() => last(page), { timeout: 15_000 }).toMatch(/the ritual is interrupted.*4 hours, an Exclusive Action.*it fails automatically — no Conjuring Test, no elemental — and __TEST Elementalist must still resist Drain/);
    await expect(page.locator(`${CHAT_LOG} .sr-drain-btn`).last()).toBeEnabled();
    expect(await gm.evaluate(n => game.sr3e.SR3EConjuring.spirits(game.actors.getName(n)).length, MAGE)).toBe(0);

    // Two are bound at Charisma 2; the third is made, and one of the others is offered its freedom.
    const fire = await spirit(gm, '__TEST Fire One', 'fire'), air = await spirit(gm, '__TEST Air Two', 'air');
    await fireAndForget(page, `const S = game.sr3e.SR3ESpiritSummoning; await S.confirmSummoning({ conjurerActorId: game.actors.getName(${JSON.stringify(MAGE)}).id, spiritTypeKey: 'earth_elemental', force: 3, services: 2 });`);
    await expect.poll(() => gm.evaluate(n => game.sr3e.SR3EConjuring.spirits(game.actors.getName(n)).length, MAGE), { timeout: 20_000 }).toBe(3);
    created.push(await gm.evaluate(({ n, old }) => game.sr3e.SR3EConjuring.spirits(game.actors.getName(n)).find(s => !old.includes(s.id)).id, { n: MAGE, old: [fire, air] }));
    await expect.poll(() => buttons(page), { timeout: 15_000 }).toEqual(expect.arrayContaining(['Release __TEST Fire One (5 services left)', 'Release __TEST Air Two (5 services left)']));
    await closeDialogs(page);   // drawing the circle is offered as well
    await expect.poll(() => sheet(page), { timeout: 15_000 }).toMatch(/3 \/ 2 elementals bound.*Earth.*2 services left · present/);
    await card(page, /Release __TEST Air Two/);
    await expect.poll(() => gm.evaluate(id => !!game.actors.get(id), air), { timeout: 15_000 }).toBe(false);
    expect(await gm.evaluate(id => !!game.actors.get(id), fire)).toBe(true);
  });

  test('stand by, the day it stood present, the call and the radius (SR3 p.187)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const fire = await spirit(gm, '__TEST Fire One', 'fire'), two = await spirit(gm, '__TEST Fire Two', 'fire', { present: false });
    await gm.evaluate(id => game.actors.get(id).setFlag('The2ndChumming3e', 'calledAt', game.time.worldTime - 50 * 3600), fire);
    const standBy = async (hours) => {
      await row(page, 'spiritStandBy', fire);
      const w = titled(page, /on stand-by/);
      await w.waitFor({ state: 'visible', timeout: 15_000 });
      const read = await w.locator('#sb-h').inputValue();
      if (hours != null) await w.locator('#sb-h').fill(String(hours));
      await w.getByRole('button', { name: /^stand by$/i }).click();
      await expect.poll(() => last(page), { timeout: 15_000 }).toMatch(/stands by/);
      return [read, await last(page)];
    };
    const [read, said] = await standBy();
    expect(read, 'the clock since it was called').toBe('50');
    expect(said).toContain('2 extra services used up');
    expect(await flags(gm, fire)).toMatchObject({ services: 5, present: false });
    await card(page, /Use up 2 services \(5 → 3\)/);
    await expect.poll(async () => (await flags(gm, fire)).services, { timeout: 15_000 }).toBe(3);
    await expect.poll(() => sheet(page), { timeout: 10_000 }).toMatch(/Fire One F4 · 3 services left · on stand-by/);

    // In a fight, the call takes the mage's phase.
    const combat = await gm.evaluate(async n => { const c = await Combat.create({ scene: canvas.scene.id }); const a = game.actors.getName(n), t = a.getActiveTokens()[0]; await c.createEmbeddedDocuments('Combatant', [{ actorId: a.id, tokenId: t?.document.id, initiative: 20 }]); await c.activate(); await c.startCombat(); return c.id; }, MAGE);
    try {
      const log = () => gm.evaluate(id => (game.sr3e.SR3EActionLedger.ledgerOf(game.combats.get(id)?.combatant)?.log ?? []).map(l => l.action), combat);
      await page.waitForTimeout(1500);
      const called = await row(page, 'spiritCall', fire);
      expect(called).toMatch(/an Exclusive Complex Action \(SR3 p\.187\).*within 130 m.*24 hours.*Other fire elementals bound to __TEST Elementalist \(__TEST Fire Two\)/);
      await expect.poll(log, { timeout: 20_000 }).toEqual(['callElemental']);
      expect(await flags(gm, fire)).toMatchObject({ present: true, services: 3 });
      await service(page, fire, 'physical').catch(() => null);
      await expect.poll(log, { timeout: 20_000 }).toEqual(['callElemental', 'commandSpirit']);
    } finally { await gm.evaluate(id => game.combats.get(id)?.delete(), combat); }

    // 23 hours: nothing owed.
    expect((await standBy(23))[1]).toContain('no extra service used');
    await row(page, 'spiritCall', fire);

    expect(await row(page, 'spiritRadius', fire)).toMatch(/Its radius is 130 m\. One of them has no token/);
    const tok = await gm.evaluate(async id => { const [t] = await canvas.scene.createEmbeddedDocuments('Token', [{ ...(await game.actors.get(id).getTokenDocument({ x: 2300, y: 1700 })).toObject() }]); return t.id; }, fire);
    const grid = await gm.evaluate(() => canvas.scene.grid.distance);
    try {
      await page.waitForTimeout(1000);
      expect(await row(page, 'spiritRadius', fire)).toMatch(/Inside — nothing to do/);
      await gm.evaluate(() => canvas.scene.update({ 'grid.distance': 50 }));
      await expect.poll(() => page.evaluate(() => canvas.ready && canvas.scene.grid.distance), { timeout: 20_000 }).toBe(50);
      await page.waitForTimeout(1500);
      expect(await row(page, 'spiritRadius', fire)).not.toMatch(/Inside/);
      await card(page, /Cancel __TEST Fire One's remaining services/);
      await expect.poll(async () => (await flags(gm, fire)).services, { timeout: 15_000 }).toBe(0);
    } finally { await gm.evaluate(async ({ g, t }) => { await canvas.scene.update({ 'grid.distance': g }); await canvas.scene.deleteEmbeddedDocuments('Token', [t]).catch(() => {}); }, { g: grid, t: tok }); }
    expect(await gm.evaluate(id => !!game.actors.get(id), two), 'nothing is deleted by itself').toBe(true);
  });

  test('its master falls: the Force (6) Test for what is present (SR3 p.186)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const fire = await spirit(gm, '__TEST Fire One', 'fire'); await spirit(gm, '__TEST Air Two', 'air', { present: false });
    const wound = v => gm.evaluate(({ n, v }) => game.actors.getName(n).update({ 'system.wounds.stun.value': v }), { n: MAGE, v });
    const downs = () => gm.evaluate(() => game.messages.filter(m => /is down — uncontrolled elementals/.test(m.content)).length);
    await wound(10);
    await expect.poll(downs, { timeout: 15_000 }).toBe(1);
    expect(await buttons(gm)).toEqual(['⚠ __TEST Fire One: Force (6) Test']);
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.wounds.physical.value': 1 }), MAGE);
    await gm.waitForTimeout(1500);
    expect(await downs(), 'once a fall').toBe(1);
    await wound(0); await gm.waitForTimeout(1200); await wound(10);
    await expect.poll(downs, { timeout: 15_000 }).toBe(2);

    // What the test says: the roll itself, then each answer.
    await card(gm, /Fire One: Force \(6\) Test/);
    await expect.poll(() => gm.evaluate(() => game.messages.some(m => /Fire One: \d+ success|uncontrolled — Force \(6\) Test/.test(m.content))), { timeout: 15_000 }).toBe(true);
    const outcome = (successes, masterDead = false) => gm.evaluate(async ({ n, fire, successes, masterDead }) => { await game.sr3e.SR3EConjuring.uncontrolledRolled({ spirit: fire, conjurer: game.actors.getName(n).id, masterDead }, { successes }); return new DOMParser().parseFromString(game.messages.contents.at(-1).content, 'text/html').body.textContent.replace(/\s+/g, ' '); }, { n: MAGE, fire, successes, masterDead });
    expect(await outcome(0)).toMatch(/attacks its former master, __TEST Elementalist/);
    expect(await outcome(0, true)).toMatch(/goes on a rampage/);
    expect(await outcome(1)).toMatch(/flees at once.*Remove __TEST Fire One/);
    expect(await gm.evaluate(id => !!game.actors.get(id), fire), 'still there until the button').toBe(true);
    await card(page, /^Remove __TEST Fire One/);
    await expect.poll(() => gm.evaluate(id => !!game.actors.get(id), fire), { timeout: 15_000 }).toBe(false);
  });

  test('a bound elemental\'s days, a Remote Service, and a nature spirit\'s services (SR3 pp.186-187)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const held = () => page.evaluate(n => (game.actors.getName(n).system.sustainedSpells ?? []).map(e => [e.name, !!e.spiritHeld]), MAGE);
    await page.evaluate(n => game.actors.getName(n).update({ 'system.sustainedSpells': [{ id: 'e2esust', name: 'Ignite', force: 3 }] }), MAGE);
    const fire = await spirit(gm, '__TEST Fire One', 'fire');
    await expect.poll(() => sheet(page), { timeout: 10_000 }).toContain('Fire One');
    await press(page, `[data-action="spiritServices"][data-spirit-id="${fire}"]`);
    const w = titled(page, /a service \(/);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    await w.locator('#sv-key').selectOption('sustaining'); await w.locator('#sv-mode').selectOption('bound');
    await w.getByRole('button', { name: /use the service/i }).click();
    await expect.poll(held, { timeout: 15_000 }).toEqual([['Ignite', true]]);
    await gm.evaluate(id => game.actors.get(id).setFlag('The2ndChumming3e', 'boundSince', game.time.worldTime - 1.5 * 86400), fire);
    expect(await row(page, 'spiritBound', fire)).toMatch(/1\.5 days on the world clock: it has lost 2 Force, 2 left/);
    await card(page, /Take its Force to 2/);
    await expect.poll(async () => (await flags(gm, fire)).force, { timeout: 15_000 }).toBe(2);
    await gm.evaluate(id => game.actors.get(id).setFlag('The2ndChumming3e', 'boundSince', game.time.worldTime - 5 * 86400), fire);
    expect(await row(page, 'spiritBound', fire)).toMatch(/consumed; the spell ends/);
    await card(page, /Consume it and end the spell/);
    await expect.poll(held, { timeout: 15_000 }).toEqual([]);
    await expect.poll(() => buttons(page), { timeout: 15_000 }).toContain('Remove __TEST Fire One');
    expect(await gm.evaluate(id => !!game.actors.get(id), fire)).toBe(true);

    const air = await spirit(gm, '__TEST Air Two', 'air');
    expect(await service(page, air, 'remote')).toMatch(/even its master cannot halt it/);
    expect(await flags(gm, air)).toMatchObject({ services: 0, remote: true });
    expect(await row(page, 'spiritRemoteDone', air)).toMatch(/free of its bond and vanishes.*Remove __TEST Air Two/);

    const bear = await spirit(gm, '__TEST Forest', 'fire', { spiritType: 'nature', spiritTypeKey: 'forest_spirit', present: true, services: 4 });
    await expect.poll(() => sheet(page), { timeout: 10_000 }).toContain('__TEST Forest');
    await press(page, `[data-action="spiritServices"][data-spirit-id="${bear}"]`);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    await w.locator('#ns-what').fill('Concealment on the team'); await w.locator('#ns-n').fill('1');
    await w.getByRole('button', { name: /use the service/i }).click();
    await expect.poll(() => last(page), { timeout: 15_000 }).toMatch(/Concealment on the team: 2 services used, 2 left/);
    await gm.evaluate(id => game.actors.get(id).setFlag('The2ndChumming3e', 'calledAt', game.time.worldTime - 50 * 3600), bear);
    await row(page, 'spiritStandBy', bear);
    const sb = titled(page, /on stand-by/);
    await sb.waitFor({ state: 'visible', timeout: 15_000 });
    await sb.getByRole('button', { name: /^stand by$/i }).click();
    await expect.poll(() => last(page), { timeout: 15_000 }).toMatch(/stands by.*no extra service used/);
    expect(tab(await row(page, 'spiritCall', bear))).toMatch(/a Simple Action, not Exclusive \(SR3 p\.186\)/);
  });
});
