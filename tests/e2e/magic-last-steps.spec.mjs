/**
 * The last steps of the magic live passes no other spec reaches — LIVE-CHECKS.md §§134, 148, 154, 156, 158: a token beyond a sense's range,
 * what the player hears when the GM cancels, Clairvoyance and Combat Sense, wards and Spell Defense, an area spell with no scene, a focus
 * bonded from Spend Karma and its own sheet, and a spell held by a bound elemental.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const LEAD = '__TEST Last Mage', MATE = '__TEST Last Mate', OTHER = '__TEST Last Rival', NEAR = '__TEST Last Near', FAR = '__TEST Last Far';
const flat = s => s.replace(/\s+/g, ' ').trim();
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const sorcery = { name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } };
const spell = (name, category, more = {}) => ({ name, type: 'spell', system: { category, type: 'Mana', target: '4', drain: '(F/2)M', range: 'LOS', duration: 'Sustained', force: 4, ...more } });

test.describe('magic: the last live steps', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [], gmWas = null;
  const make = async (gm, o) => { const a = await createTestActor(gm, { system: { attributes }, ...o }); created.push(a.id); return a; };
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page, player3.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    gmWas = await gm.evaluate(async s => { const w = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'off'); return w; }, SYSTEM);
    await player2.page.evaluate(() => { window.__said = []; for (const k of ['info', 'warn']) { const was = ui.notifications[k].bind(ui.notifications); ui.notifications[k] = (m, o) => { window.__said.push(String(m)); return was(m, o); }; } });
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    await player2.page.evaluate(async () => { await game.scenes.active.view(); }).catch(() => {});
    await closeDialogs(player2.page, player3.page, gm);
    await gm.evaluate(({ s, w }) => game.settings.set(s, 'gmApprovesTN', w), { s: SYSTEM, w: gmWas });
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const roll = (page, name) => fireAndForget(page, `await game.actors.getName('${LEAD}').items.getName('${name}').rollSpell();`);
  /** Answer the ordinary windows until `done` says stop. */
  const through = async (page, done) => {
    for (let i = 0; i < 80 && !(await done()); i++) {
      for (const [re, btn] of [[/Who gets the sense/i, /confirm/i], [/Spell Pool/i, /confirm/i], [/willing targets\?/i, /^cast$/i], [/: target number/i, /^cast$/i]]) {
        const w = titled(page, re); if (await w.isVisible()) await w.getByRole('button', { name: btn }).click({ timeout: 2000 }).catch(() => {});
      }
      await page.waitForTimeout(250);
    }
  };

  test('senses: a token beyond range, a cancel the player hears of, Clairvoyance at TN 6, Combat Sense as before (§134)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, { name: LEAD, ownerUserName: 'Player2', x: 1300, y: 1700, items: [sorcery, spell('Detect Life', 'Detection', { range: 'T (A)' }), spell('Clairvoyance', 'Detection', { target: '6', range: 'T' }), spell('Combat Sense', 'Detection', { target: '6', range: 'T' })] });
    await make(gm, { name: NEAR, type: 'npc', x: 1500, y: 1700 }); await make(gm, { name: FAR, type: 'npc', x: 5300, y: 1700 });
    const secret = titled(gm, /^Secret: /);
    const cast = async name => { await clearChatAll(gm); await roll(page, name); const d = titled(page, new RegExp(`Cast ${name}`)); await d.waitFor(); const box = await d.locator('#spell-gmroll').count(); await d.getByRole('button', { name: /^next$/i }).click(); return box; };
    await cast('Detect Life'); await through(page, () => secret.isVisible());
    const rows = await secret.locator('input[name="detected"]').evaluateAll(l => l.map(e => [e.parentElement.textContent.replace(/\s+/g, ' ').trim(), e.checked]));
    const of = n => rows.find(r => r[0].startsWith(n)); console.log('ROWS', JSON.stringify([of(NEAR), of(FAR)].map(r => [r[0].slice(0, 70), r[1]])));
    expect(of(NEAR)[1], 'in range').toBe(true); expect(of(FAR)[1], 'beyond').toBe(false); expect(of(FAR)[0]).toMatch(/40 m — ⚠ beyond 24 m/);
    await secret.getByRole('button', { name: /cancel the cast/i }).click();
    await expect.poll(() => page.evaluate(() => window.__said.join('|'))).toMatch(/the GM did not roll — nothing was spent/);

    await cast('Clairvoyance'); await through(page, () => secret.isVisible());
    for (const b of await secret.locator('input[name="detected"]').all()) await b.setChecked(false);
    await secret.getByRole('button', { name: /roll secretly/i }).click(); await page.locator(`${CHAT_LOG} .sr-drain-btn`).last().waitFor();
    const log = flat(await gm.locator(CHAT_LOG).innerText()); console.log('CLAIR', log.slice(0, 500)); expect(log.match(/success(es)? vs TN \d+/g), 'one line').toHaveLength(1); expect(log).toMatch(/success(es)? vs TN 6/);
    await closeDialogs(page, gm);
    expect(await cast('Combat Sense'), 'no secret-roll box').toBe(0);
  });

  test('a secret sense among several spells pays the +2 Drain, and the other spell is still cast (SR3 p.181, TODO 385)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, { name: LEAD, ownerUserName: 'Player2', x: 1300, y: 1700, items: [sorcery, spell('Detect Life', 'Detection', { range: 'T (A)' }), spell('Clairvoyance', 'Detection', { target: '6', range: 'T' })] });
    await fireAndForget(page, `await game.sr3e.SR3EItem.castSeveral(game.actors.getName('${LEAD}'));`);
    const w = titled(page, /Cast several spells/); await w.waitFor();
    for (const [i, n] of ['Detect Life', 'Clairvoyance'].entries()) { await w.locator('.mc-spell').nth(i).selectOption({ label: n }); await w.locator('.mc-dice').nth(i).fill('3'); }
    await w.getByRole('button', { name: /^cast$/i }).click();
    for (const [i, n] of ['Detect Life', 'Clairvoyance'].entries()) {
      const d = titled(page, new RegExp(`Cast ${n}`)); await d.waitFor(); await d.getByRole('button', { name: /^next$/i }).click();
      const secret = titled(gm, new RegExp(`^Secret: .*${n}`)); await through(page, () => secret.isVisible()); await secret.getByRole('button', { name: /roll secretly/i }).click();
      await expect(page.locator(`${CHAT_LOG} .sr-drain-btn`)).toHaveCount(i + 1);
    }
    expect(await page.locator(`${CHAT_LOG} .sr-drain-btn`).evaluateAll(l => l.map(b => { const p = JSON.parse(b.dataset.payload); return [p.spellName, p.multiDrain]; }))).toEqual([['Detect Life', 2], ['Clairvoyance', 2]]);
  });

  test('Spell Defense: both inside a ward, the ward itself, and the ⚠ on the block button (§148)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const lead = await make(gm, { name: LEAD, ownerUserName: 'Player2', x: 1300, y: 1700, items: [sorcery] }), other = await make(gm, { name: OTHER, type: 'npc', x: 1300, y: 2300 });
    const mate = await make(gm, { name: MATE, ownerUserName: 'Player3', x: 2100, y: 1700 });
    const ward = async (who, x = 1750) => { const id = await gm.evaluate(async ({ who, x }) => (await game.sr3e.SR3EQuery.asGM('sr3e.ward.place', { casterRef: who, sceneId: game.scenes.active.id, center: { x, y: 1750 }, force: 4, wardType: 'standard', isPermanent: false, weeks: 2, areaRadius: 3 })).id, { who, x }); created.push(id); return id; };
    const says = (mage, subject) => page.evaluate(({ m, s }) => { const A = game.sr3e.SR3EActor; return A._spellDefenseProblems(game.actors.get(m), game.actors.get(s)); }, { m: mage, s: subject });
    const at = (t, x) => gm.evaluate(({ t, x }) => game.scenes.active.tokens.get(t).update({ x }, { animate: false, teleport: true }), { t, x });
    const between = await ward(other.id); await page.waitForFunction(i => !!game.actors.get(i), between); await page.waitForTimeout(800);
    const button = () => gm.evaluate(({ m, s }) => { const a = game.actors.get(m); return game.sr3e.SR3EActor._spellDefenseWarnings(a, [s]); }, { m: lead.id, s: mate.id });
    await gm.evaluate(({ m, s }) => game.actors.get(m).update({ 'system.spellDefenseSubjects': [s] }), { m: lead.id, s: mate.id });
    expect(await button(), 'the block button').toEqual([`${MATE}: through a barrier`]);
    await at(lead.tokenId, 1600); await at(mate.tokenId, 1800); await page.waitForTimeout(800);
    expect(await says(lead.id, mate.id), 'both inside').toEqual([]); expect(await button()).toEqual([]);
    // The mage's own ward as the subject, the rival's in between: no word. The rival, about the same ward behind another of the mage's: a barrier.
    const move = (t, x, y) => gm.evaluate(({ t, x, y }) => game.scenes.active.tokens.get(t).update({ x, y }, { animate: false, teleport: true }), { t, x, y });
    await move(lead.tokenId, 700, 1700); const own = await ward(lead.id, 3500); await ward(lead.id, 2600); await page.waitForFunction(i => !!game.actors.get(i), own); await page.waitForTimeout(800);
    const mine = await says(lead.id, own); await move(other.tokenId, 700, 1700); await page.waitForTimeout(800);
    const theirs = await says(other.id, own); console.log('WARDS', JSON.stringify({ mine, theirs })); expect(mine, 'their own ward').toEqual([]); expect(theirs, 'somebody else\'s').toEqual(['through a barrier']);
  });

  test('an area spell with no scene in view: vehicles are in the list, a car brings its crew, a drone does not bring its driver (§154)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page, CAR = '__TEST Last Car', DRONE = '__TEST Last Drone', DRIVER = '__TEST Last Driver', RIDER = '__TEST Last Rider', PILOT = '__TEST Last Pilot';
    await make(gm, { name: LEAD, ownerUserName: 'Player2', withToken: false, items: [{ ...sorcery, system: { ...sorcery.system, rating: 20 } }, spell('Powerball', 'Combat', { type: 'Physical', target: 'B', range: 'LOS (A)', drain: '(DL+1)', duration: 'Instant', force: 6 })] });
    const people = {}; for (const n of [DRIVER, RIDER, PILOT]) people[n] = (await make(gm, { name: n, type: 'npc', withToken: false })).id;
    const vehicle = { attributes: { body: { base: 3, value: 3 }, armor: { base: 2, value: 2 } } };
    for (const [n, more] of [[CAR, { vehicleType: 'car', driverActorId: people[DRIVER], passengerActorIds: [people[RIDER]] }], [DRONE, { vehicleType: 'drone', driverActorId: people[PILOT] }]]) {
      const v = await make(gm, { name: n, type: 'vehicle', x: 1900, y: 1700, system: vehicle });
      await gm.evaluate(({ id, more }) => game.actors.get(id).update(Object.fromEntries(Object.entries(more).map(([k, x]) => [`system.${k}`, x]))), { id: v.id, more });
    }
    await page.evaluate(async () => { const v = game.scenes.viewed; if (v?.unview) await v.unview(); else await canvas.draw(null); });
    expect(await page.evaluate(() => canvas.ready), 'no scene').toBe(false);
    await roll(page, 'Powerball'); const d = titled(page, /Cast Powerball/); await d.waitFor(); await d.getByRole('button', { name: /^next$/i }).click();
    const pick = titled(page, /Select Target/); await pick.waitFor(); const list = flat(await pick.innerText()); console.log('LIST', list.slice(0, 600));
    for (const n of [CAR, DRONE]) { expect(list).toContain(n); await pick.locator('.sr-target-row', { hasText: n }).locator('input').check(); }
    await pick.getByRole('button', { name: /^cast$/i }).click();
    await through(page, async () => { await page.evaluate(() => { for (const b of document.querySelectorAll('#chat button')) if (!b.disabled && /Roll explosions/.test(b.textContent)) b.click(); }); return page.locator(`${CHAT_LOG} .sr-drain-btn`).count(); });
    const said = flat(await page.locator(CHAT_LOG).innerText()); console.log('AREA', said.slice(0, 900));
    expect(said).toMatch(new RegExp(`aboard: ${DRIVER}, ${RIDER}`)); expect(said).not.toContain(PILOT);
  });

  test('a focus bonded from Spend Karma, and its own sheet (§156)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const m = await make(gm, { name: LEAD, ownerUserName: 'Player2', withToken: false, system: { attributes, magicType: 'Full Magician', karma: 10 }, items: [sorcery, spell('Fireball', 'Combat'),
      { name: 'Fireball Focus', type: 'gear', system: { focusKind: 'specific', focusForce: 3, focusFor: 'Fireball' } }] });
    await fireAndForget(page, `const a = game.actors.get('${m.id}'); await a.sheet.constructor._onSpendKarmaCalculator.call(a.sheet);`);
    const w = page.locator('.application.dialog').filter({ has: page.locator('input[value^="focus:"]') }).first(); await w.waitFor();
    const line = await w.evaluate(e => { const i = e.querySelector('input[value^="focus:"]'); i.checked = true; return i.closest('label, tr, div').textContent.replace(/\s+/g, ' '); }); console.log('BOND', line); expect(line).toMatch(/Bond Fireball Focus/);
    await w.getByRole('button', { name: /Spend Karma/i }).click();
    const now = () => gm.evaluate(i => { const a = game.actors.get(i), f = a.items.getName('Fireball Focus'); return [a.system.karma, !!f.getFlag('The2ndChumming3e', 'bonded')]; }, m.id);
    await expect.poll(now).toEqual([7, true]);
    await page.evaluate(async i => { const f = game.actors.get(i).items.getName('Fireball Focus'); await f.update({ 'system.focusActive': true }); await f.sheet.render({ force: true }); const s = game.actors.get(i).sheet; s._activeTab = 'magic'; await s.render({ force: true }); }, m.id);
    const got = await page.evaluate(i => { const a = game.actors.get(i), e = a.items.getName('Fireball Focus').sheet.element; return { names: [...e.querySelectorAll('[name^="system.focus"]')].map(x => `${x.name}=${x.type === 'checkbox' ? x.checked : x.value}`), sheet: a.sheet.element.textContent.replace(/\s+/g, ' ') }; }, m.id);
    console.log('FOCUS', got.names.join(' ')); expect(got.names.join(' ')).toMatch(/focusKind=specific/); expect(got.names.join(' ')).toMatch(/focusForce=3/); expect(got.names.join(' ')).toMatch(/focusFor=Fireball/); expect(got.names.join(' ')).toMatch(/focusActive=true/); expect(got.sheet).toMatch(/3\/3 dice/);
    await page.evaluate(i => game.actors.get(i).items.getName('Fireball Focus').sheet.close(), m.id);
  });

  test('a spell held by a bound elemental: days, a Force a day (SR3 p.187, §158)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const m = await make(gm, { name: LEAD, ownerUserName: 'Player2', withToken: false, items: [sorcery, spell('Flame', 'Manipulation')] });
    const id = await gm.evaluate(async i => { await game.actors.get(i).update({ 'system.sustainedSpells': [{ id: 'aaaaaaaaaaaaaaaa', name: 'Flame', force: 4 }] });
      return (await Actor.create({ name: '__TEST Fire Elemental', type: 'npc', ownership: { default: 0, [game.users.getName('Player2').id]: 3 }, flags: { The2ndChumming3e: { isSpirit: true, spiritType: 'elemental', spiritTypeKey: 'fire_elemental', force: 4, services: 3, present: true, conjurerId: i, conjurerRef: i } } })).id; }, m.id);
    created.push(id); await page.waitForFunction(i => !!game.actors.get(i), id);
    await page.evaluate(async ({ i, id }) => { const s = game.actors.get(i).sheet; s._activeTab = 'magic'; await s.render({ force: true }); s.element.querySelector(`[data-action="spiritServices"][data-spirit-id="${id}"]`).click(); }, { i: m.id, id });
    const w = titled(page, /a service \(/); await w.waitFor(); await w.locator('#sv-key').selectOption('sustaining'); await w.locator('#sv-mode').selectOption('bound'); await w.getByRole('button', { name: /use the service/i }).click();
    const c = page.locator(`${CHAT_LOG} .message`, { hasText: /held by/ }).last(); await c.waitFor(); const said = flat(await c.innerText()); console.log('BOUND', said); expect(said).toMatch(/bound for 4 days; each day or part of one takes 1 Force/);
    await expect.poll(() => gm.evaluate(i => game.actors.get(i).getFlag('The2ndChumming3e', 'boundForce0'), id)).toBe(4);
  });
});
