/**
 * A shock weapon stuns — LIVE-CHECKS.md §68 (SR3 pp.124-125): the Stun Baton in melee, the test, the mark, the count, the +2 while it lasts,
 * and a Super Shock fired at someone already stunned — and a called shot at a weapon in melee, §187 (SR3 p.114).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs,
  answerDialogIfPresent, clickNewestChatButton, setCardField, clickCardButton } from './foundry.mjs';

const ATK = '__TEST Baton Guard', DEF = '__TEST Trespasser';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const skill = (name, rating, linkedAttribute = 'strength') => ({ name, type: 'skill', system: { rating, linkedAttribute } });
const flat = s => s.replace(/\s+/g, ' ');

test.describe('shock weapons', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [], combatId = null, was = null;
  test.beforeEach(async ({ janitor }) => {
    const gm = janitor.page;
    await clearChatAll(gm); await sweepTestActors(gm);
    was = await gm.evaluate(async s => { const w = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'always'); return w; }, SYSTEM);
    const packed = await gm.evaluate(async () => { const out = [];
      for (const [p, n] of [['sr3e-sr3-melee', 'Stun Baton'], ['sr3e-sr3-melee', 'Club'], ['sr3e-sr3-firearms', 'Defiance Super Shock']]) {
        const o = (await game.packs.get(`The2ndChumming3e.${p}`).getDocuments()).find(i => i.name === n).toObject(); out.push({ name: o.name, type: o.type, system: { ...o.system, ready: true } }); }
      Object.assign(out[2].system, { loadedAmmoType: 'regular', loadedRounds: 4 });
      return out; });
    const base = (body, willpower) => ({ body: { base: body }, quickness: { base: 5 }, strength: { base: 4 }, charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: willpower } });
    const a = await createTestActor(gm, { name: ATK, ownerUserName: 'Player2', system: { attributes: base(5, 5) }, x: 1500, y: 2700, items: [skill('Clubs', 5), skill('Pistols', 6, 'quickness'), ...packed] });
    // Body 2, Willpower 1: the greater rolls 2 dice, so at least 2 of the 4 Combat Turns are left.
    const d = await createTestActor(gm, { name: DEF, ownerUserName: 'Player3', system: { attributes: base(2, 1) }, x: 1600, y: 2700,
      items: [skill('Edged Weapons', 3), { name: 'Katana', type: 'melee', system: { damage: '(STR+3)M', category: 'EDG', reach: 0, ready: true } },
        { name: '__TEST Jacket', type: 'armor', system: { ballistic: 5, impact: 4 } }] });
    await gm.evaluate(async id => { const a = game.actors.get(id); await a.update({ 'system.equippedMelee': a.items.getName('Katana').id }); await a.items.getName('__TEST Jacket').setFlag('The2ndChumming3e', 'worn', true); }, d.id);
    created = [a.id, d.id];
    combatId = await gm.evaluate(async ({ a, d }) => { const sceneId = game.scenes.active.id, c = await Combat.create({ scene: sceneId, active: true });
      await c.createEmbeddedDocuments('Combatant', [{ actorId: a.id, tokenId: a.tokenId, sceneId, initiative: 15 }, { actorId: d.id, tokenId: d.tokenId, sceneId, initiative: 9 }]);
      await c.startCombat(); return c.id; }, { a, d });
  });
  test.afterEach(async ({ player2, player3, janitor }) => {
    await closeDialogs(player2.page, player3.page, janitor.page);
    await janitor.page.evaluate(async ({ s, w, id }) => { await game.combats.get(id)?.delete(); await game.settings.set(s, 'gmApprovesTN', w); }, { s: SYSTEM, w: was, id: combatId });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  /** One exchange the attacker all but cannot lose (TN 2 against 6). `called`: the sub-target. Returns the result card's id. */
  const win = async (p2, p3, gm, weapon, called = '', { atk = 4, def = 0, atkTn = 2, defTn = 6 } = {}) => {
    const had = await p2.evaluate(() => game.messages.contents.map(m => m.id));
    await fireAndForget(p2, `const a = game.actors.getName(${JSON.stringify(ATK)}); await game.sr3e.SR3EItem.rollMeleeAttack(a, a.items.getName(${JSON.stringify(weapon)}));`);
    await selectTarget(p2, DEF);
    const c = titled(p2, /Called Shot/i);
    await c.waitFor({ state: 'visible', timeout: 20_000 });
    if (called) { await c.locator('#sr-called-cs').selectOption('subtarget'); await c.locator('#sr-subtarget-cs').fill(called); }
    await c.getByRole('button', { name: /confirm/i }).click();
    const g = titled(gm, /^GM — /);
    await g.waitFor({ timeout: 30_000 });
    await g.evaluate((el, [a, d]) => { el.querySelector('#gmm-atk-tn').value = a; el.querySelector('#gmm-def-tn').value = d; }, [atkTn, defTn]);
    await g.getByRole('button', { name: /set target numbers/i }).click();
    const id = await p2.waitForFunction(h => game.messages.contents.find(m => !h.includes(m.id) && m.content.includes('data-twocorner="melee"'))?.id ?? null, had, { timeout: 30_000 }).then(h => h.jsonValue());
    const card = `${CHAT_LOG} .message[data-message-id="${id}"] [data-twocorner="melee"]`;
    for (const p of [p2, p3]) await p.locator(card).waitFor({ state: 'attached' });
    await p2.evaluate(({ s, v }) => { const i = document.querySelector(`${s} .sr-melee-atk-tn`); if (i) i.value = v; }, { s: card, v: atkTn });   // a called shot's +4 would let sixes explode
    await setCardField(p2, card, 'sr-melee-atk-pool', atk);
    await clickCardButton(p2, card, '.sr-corner-submit-btn[data-role="attacker"]');
    await setCardField(p3, card, 'sr-melee-def-pool', def);
    await clickCardButton(p3, card, '.sr-corner-submit-btn[data-role="defender"]');
    return p2.waitForFunction(({ h, c }) => game.messages.contents.find(m => !h.includes(m.id) && m.id !== c && /sr-soak-btn/.test(m.content))?.id ?? null, { h: had, c: id }, { timeout: 25_000 }).then(h => h.jsonValue());
  };
  const last = (page, cls) => page.locator(`${CHAT_LOG} ${cls}`).last();
  const words = async (page, re) => flat(await page.waitForFunction(s => { const m = game.messages.contents.findLast(x => new RegExp(s).test(x.content)); return m ? m.content.replace(/<[^>]+>/g, ' ') : null; }, re, { timeout: 25_000 }).then(h => h.jsonValue()));
  const turns = page => page.evaluate(n => { const a = game.actors.getName(n); return [a.getFlag('The2ndChumming3e', 'stunTurns') ?? 0, a.statuses.has('sr3e-stunned')]; }, DEF);
  /** The defender's Resist Damage card: opens it and returns its text, the TN and the armour picked. */
  const soak = async (p3, open = true) => {
    if (open) await clickNewestChatButton(p3, '.sr-soak-btn');
    const card = p3.locator(`${CHAT_LOG} .message`).filter({ has: p3.locator('.sr-soak-roll-btn') }).last();
    await card.waitFor({ state: 'visible', timeout: 25_000 });
    return { text: flat(await card.innerText()), tn: Number(await card.locator('.sr-soak-tn').inputValue()), armor: await card.locator('.sr-soak-armor-type').inputValue() };
  };

  test('a baton stuns: the test, the mark, +2 to everything, and the count (SR3 pp.124-125)', async ({ player2, player3, janitor }) => {
    const p2 = player2.page, p3 = player3.page, gm = janitor.page;
    await win(p2, p3, gm, 'Stun Baton');
    const first = await soak(p3);
    expect(first.armor).toBe('impact');
    expect(first.text).toMatch(/hit also stuns for Power 6 − ½ Impact \(2\).*the greater: Body 2/);
    expect(first.text).not.toContain('+ 2 stunned');
    await expect(last(p2, '.sr-shock-stun-btn'), 'the target rolls it').toBeDisabled();
    await clickNewestChatButton(p3, '.sr-shock-stun-btn');
    const out = await words(p3, 'Shock stun');
    const [, n, s] = out.match(/Stunned for (\d) Combat Turns?\s*: Power 6 − ½ Impact 2 − (\d) success/).map(Number);
    expect(n).toBe(4 - s);
    expect(await turns(gm), 'nothing is applied by the roll').toEqual([0, false]);
    await last(p2, '.sr-shock-stun-mark-btn').waitFor({ state: 'attached' });
    await expect(last(p2, '.sr-shock-stun-mark-btn')).toBeDisabled();
    await clickNewestChatButton(p3, '.sr-shock-stun-mark-btn');
    await expect.poll(() => turns(gm), { timeout: 15_000 }).toEqual([n, true]);

    // +2 on a plain skill roll, and on the soak of the next hit.
    await fireAndForget(p3, `await game.actors.getName(${JSON.stringify(DEF)}).rollPool(3, 4, 'Etiquette try', {});`);
    expect(await words(p3, 'Etiquette try')).toMatch(new RegExp(`TN 6.*Stunned \\+2 \\(${n} Combat Turns?\\)|Stunned \\+2 \\(${n} Combat Turns?\\).*TN 6`));
    await win(p2, p3, gm, 'Club');
    const club = await soak(p3);
    expect(club.text).toMatch(/Power \d+ − Armour \+ 2 stunned/);
    expect(club.tn, 'full Impact 4, and 2 more').toBe(Number(club.text.match(/Power (\d+) − Armour/)[1]) - 4 + 2);
    expect(club.text, 'a club does not stun').not.toContain('Shock weapon');

    // The count: one a Combat Turn, then gone, with a line.
    for (let left = n - 1; left >= 0; left--) {
      await gm.evaluate(id => game.combats.get(id).nextRound(), combatId);
      await answerDialogIfPresent([gm], /initiative|new combat turn/i, /close|ok|no|skip|cancel/i, 1500);
      await expect.poll(() => turns(gm), { timeout: 20_000 }).toEqual([left, left > 0]);
    }
    await words(gm, 'is no longer stunned');
    // By hand: ticked on it counts for +2 with no number; ticked off it stops.
    await gm.evaluate(n => game.actors.getName(n).toggleStatusEffect('sr3e-stunned', { active: true }), DEF);
    await expect.poll(() => gm.evaluate(n => game.sr3e.SR3EActor.stunnedTN(game.actors.getName(n)), DEF)).toBe(2);
    await gm.evaluate(n => game.actors.getName(n).markStunned(3), DEF);
    await gm.evaluate(n => game.actors.getName(n).toggleStatusEffect('sr3e-stunned', { active: false }), DEF);
    await expect.poll(() => turns(gm), { timeout: 15_000 }).toEqual([0, false]);

    // Four successes and more: Willpower 24 is the greater now. Not stunned, and nothing to mark.
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.attributes.willpower.base': 24 }), DEF);
    await win(p2, p3, gm, 'Stun Baton');
    expect((await soak(p3)).text).toMatch(/the greater: Willpower 24\) at TN 4/);
    const marks = await gm.evaluate(() => game.messages.contents.filter(m => /sr-shock-stun-mark-btn/.test(m.content)).length);
    await clickNewestChatButton(p3, '.sr-shock-stun-btn');
    expect(await words(p3, 'Not stunned')).toMatch(/= 0 Combat Turns/);
    expect(await gm.evaluate(() => game.messages.contents.filter(m => /sr-shock-stun-mark-btn/.test(m.content)).length)).toBe(marks);
    // The end of the combat ends a stun.
    await gm.evaluate(n => game.actors.getName(n).markStunned(3), DEF);
    await expect.poll(() => turns(gm)).toEqual([3, true]);
    // End Combat asks first: No leaves the stun and the fight, Yes ends both.
    const endIt = async button => { await gm.evaluate(id => { game.combats.get(id).endCombat(); }, combatId);
      const d = titled(gm, /End Combat/); await d.waitFor({ state: 'visible', timeout: 15_000 }); await d.getByRole('button', { name: button }).click(); await d.waitFor({ state: 'detached', timeout: 15_000 }); };
    await endIt(/^no$/i);
    await gm.waitForTimeout(1500);
    expect(await turns(gm), 'No changes nothing').toEqual([3, true]);
    expect(await gm.evaluate(id => !!game.combats.get(id), combatId)).toBe(true);
    await endIt(/^yes$/i);
    await expect.poll(() => turns(gm), { timeout: 15_000 }).toEqual([0, false]);
    await expect.poll(() => gm.evaluate(id => !!game.combats.get(id), combatId)).toBe(false);
  });

  test('a Super Shock at someone already stunned: the Dodge Test is +2, Impact at half, Power 10 (SR3 pp.124-125)', async ({ player2, player3, janitor }) => {
    const p2 = player2.page, p3 = player3.page, gm = janitor.page;
    await gm.evaluate(n => game.actors.getName(n).markStunned(3), DEF);
    await fireAndForget(p2, `await game.actors.getName(${JSON.stringify(ATK)}).items.getName('Defiance Super Shock').rollWeapon();`);
    await selectTarget(p2, DEF);
    // It fires semi-automatic (SR3 p.277), so the fire mode is asked.
    const fm = p2.locator('.application.dialog').filter({ has: p2.locator('input[name="sr-fire-mode"]') }).first();
    await fm.waitFor({ state: 'visible', timeout: 30_000 });
    expect(await fm.locator('input[name="sr-fire-mode"]').evaluateAll(r => r.map(x => x.value))).toEqual(['SA']);
    await fm.locator('footer button').first().click();
    const g = titled(gm, /^GM — /);
    await g.waitFor({ timeout: 30_000 });
    await g.locator('#sr-gm-tn').fill('2');
    await g.getByRole('button', { name: /set target number/i }).click();
    const o = titled(p2, /Weapon Roll Options/i);
    await o.waitFor({ state: 'visible', timeout: 30_000 });
    await o.getByRole('button', { name: /confirm|roll/i }).first().click();
    const d = titled(p3, /Declare Response/i);
    await d.waitFor({ state: 'visible', timeout: 30_000 });
    expect(flat(await d.innerText())).toMatch(/\+2 stunned/);
    await d.locator('#dodge-dice').fill('0');
    await d.getByRole('button', { name: /^confirm$/i }).click();
    const s = await soak(p3, false);   // no dice on the dodge: straight to the soak card
    expect(s.armor).toBe('impact');
    expect(s.text).toMatch(/hit also stuns for Power 10 − ½ Impact \(2\)/);
    expect(s.tn, '10 less 2, and 2 for the stun').toBe(10);
  });

  test('a called shot at their blade in melee offers the GM its damage (SR3 p.114)', async ({ player2, player3, janitor }) => {
    const p2 = player2.page, p3 = player3.page, gm = janitor.page;
    await win(p2, p3, gm, 'Club', 'their sword');
    await expect(last(p2, '.sr-weapon-damage-btn')).toBeDisabled();
    await expect(last(p3, '.sr-soak-btn'), 'the soak stays').toBeEnabled();
    await expect(last(gm, '.sr-weapon-damage-btn')).toBeEnabled();
    await last(gm, '.sr-weapon-damage-btn').evaluate(e => e.click());
    const w = titled(gm, /Weapon Damage/);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    expect([await w.locator('#wd-cause').inputValue(), flat(await w.locator('#wd-weapon').innerText())]).toEqual(['meleeShot', 'Katana']);
    expect(await w.locator('#wd-base').inputValue(), 'a sword is metal').toBe('6');
    await w.getByRole('button', { name: /cancel/i }).click();
    await win(p2, p3, gm, 'Club', 'tires');
    const id = await gm.evaluate(() => game.messages.contents.findLast(m => /sr-soak-btn/.test(m.content)).content.includes('sr-weapon-damage-btn'));
    expect(id).toBe(false);
  });

  test('the glove\'s own shock card, a glove on the charger, the Shock Hand and a baton given a capacity (SR3 pp.124, 276; M&M p.42)', async ({ player2, player3, janitor }) => {
    const p2 = player2.page, p3 = player3.page, gm = janitor.page;
    await gm.evaluate(async n => { const a = game.actors.getName(n), out = [];
      for (const [p, w] of [['sr3e-sr3-melee', 'Shock Glove'], ['sr3e-mm-melee', 'Shock Hand']]) { const o = (await game.packs.get(`The2ndChumming3e.${p}`).getDocuments()).find(i => i.name === w).toObject(); out.push({ name: o.name, type: o.type, system: { ...o.system, ready: true } }); }
      await a.createEmbeddedDocuments('Item', [...out, { name: 'Unarmed Combat', type: 'skill', system: { rating: 5, linkedAttribute: 'strength' } }, { name: 'Cyber Implant Combat', type: 'skill', system: { rating: 5, linkedAttribute: 'strength' } }]); }, ATK);
    const set = (w, u) => p2.evaluate(({ n, w, u }) => game.actors.getName(n).items.getName(w).update(u), { n: ATK, w, u });
    const line = w => gm.evaluate(async ({ n, w }) => (await import('/systems/The2ndChumming3e/scripts/data/shock-charges.mjs')).ShockCharges.state(game.actors.getName(n).items.getName(w), game.time.worldTime)?.line ?? '', { n: ATK, w });
    const said = id => gm.evaluate(i => game.messages.get(i).content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), id);

    // The sheets: what is ticked, and the glove's second code.
    const sheet = w => p2.evaluate(async ({ n, w }) => { const i = game.actors.getName(n).items.getName(w); await i.sheet.render({ force: true }); const v = k => i.sheet.element.querySelector(`[name="system.${k}"]`);
      const out = [v('shock')?.checked ?? null, v('damage')?.value ?? '', v('extraDamage')?.value ?? null]; await i.sheet.close(); return out; }, { n: ATK, w });
    expect(await sheet('Shock Glove')).toEqual([true, '(STR-1)M Stun', '7S Stun']);
    expect((await sheet('Stun Baton'))[0]).toBe(true);
    expect((await sheet('Defiance Super Shock'))[0]).toBe(true);
    const club = await sheet('Club');
    expect([club[0], club[2]]).toEqual([false, '']);

    // The glove: the fist does not stun, the shock does, at its printed 7.
    const id = await win(p2, p3, gm, 'Shock Glove');
    const soaks = p3.locator(`${CHAT_LOG} .message[data-message-id="${id}"] .sr-soak-btn`);
    await expect(soaks).toHaveCount(2);
    await soaks.nth(0).evaluate(e => e.click());
    expect((await soak(p3, false)).text, 'the fist').not.toContain('Resist the stun');
    await soaks.nth(1).evaluate(e => e.click());
    await words(p3, 'hit also stuns for Power 7');
    const shock = await soak(p3, false);
    expect(shock.text).toMatch(/stuns for Power 7 − ½ Impact \(2\)/);
    expect(shock.tn, 'the staged Power less half of Impact 4').toBe(Number(shock.text.match(/Power (\d+) − Armour/)[1]) - 2);

    // On the charger it delivers nothing; Refill now fills it whatever the clock says.
    await set('Shock Glove', { 'system.chargesLeft': 0 });
    await p2.evaluate(n => { game.actors.getName(n).items.getName('Shock Glove').sheet.render({ force: true }); }, ATK);
    await p2.locator('[data-action="shockRecharge"]').first().click({ timeout: 20_000 });
    await expect.poll(() => line('Shock Glove'), { timeout: 15_000 }).toMatch(/recharging — 1 hour to go/);
    await p2.evaluate(n => game.actors.getName(n).items.getName('Shock Glove').sheet.close(), ATK);
    const dud = await said(await win(p2, p3, gm, 'Shock Glove'));
    expect(dud).toMatch(/no shock; the GM decides/);
    expect(dud).not.toContain('Resist the Shock');
    await p2.evaluate(n => { game.actors.getName(n).items.getName('Shock Glove').sheet.render({ force: true }); }, ATK);
    await p2.locator('[data-action="shockRefill"]').first().click({ timeout: 20_000 });
    await expect.poll(() => line('Shock Glove'), { timeout: 15_000 }).toMatch(/^8 of 8/);
    await p2.evaluate(n => game.actors.getName(n).items.getName('Shock Glove').sheet.close(), ATK);

    // The Shock Hand: its own code is the shock; empty, the hit still posts with a warning.
    const hand = await win(p2, p3, gm, 'Shock Hand');
    expect(await said(hand)).toMatch(/12 of 12 uses left/);
    await p2.locator(`${CHAT_LOG} .message[data-message-id="${hand}"] .sr-shock-charge-btn`).evaluate(e => e.click());
    await expect.poll(() => line('Shock Hand'), { timeout: 15_000 }).toMatch(/^11 of 12/);
    await p3.locator(`${CHAT_LOG} .message[data-message-id="${hand}"] .sr-soak-btn`).evaluate(e => e.click());
    await words(p3, 'hit also stuns for Power 8');
    await set('Shock Hand', { 'system.chargesLeft': 0 });
    const flatHand = await win(p2, p3, gm, 'Shock Hand');
    expect(await said(flatHand)).toMatch(/8S Stun.*out of charge/);
    await expect(p2.locator(`${CHAT_LOG} .message[data-message-id="${flatHand}"] .sr-shock-charge-btn`)).toHaveCount(0);
    await p2.evaluate(n => { game.actors.getName(n).items.getName('Shock Hand').sheet.render({ force: true }); }, ATK);
    await p2.locator('[data-action="shockRecharge"]').first().click({ timeout: 20_000 });
    await expect.poll(() => line('Shock Hand'), { timeout: 15_000 }).toMatch(/^12 of 12/);

    // A baton counts nothing until a capacity is typed.
    expect(await line('Stun Baton')).toBe('');
    await set('Stun Baton', { 'system.chargeMax': 3 });
    expect(await line('Stun Baton')).toMatch(/^3 of 3/);
  });

  test('the glove: both codes stage, the fist meets full Impact, and a defender who wins with one shocks the attacker (SR3 pp.124, 275)', async ({ player2, player3, janitor }) => {
    const p2 = player2.page, p3 = player3.page, gm = janitor.page, all = [p2, p3, gm];
    const dice = f => Promise.all(all.map(p => p.evaluate(f => { const A = game.sr3e.SR3EActor.prototype; globalThis.__trueWave ??= A._rollWave; A._rollWave = f ? function (...a) { const was = Math.random; Math.random = () => (f - 0.5) / 6; try { return globalThis.__trueWave.apply(this, a); } finally { Math.random = was; } } : globalThis.__trueWave; }, f)));
    await gm.evaluate(async ({ a, d }) => { const o = (await game.packs.get('The2ndChumming3e.sr3e-sr3-melee').getDocuments()).find(i => i.name === 'Shock Glove').toObject();
      for (const n of [a, d]) { const who = game.actors.getName(n); const [g] = await who.createEmbeddedDocuments('Item', [{ name: o.name, type: o.type, system: { ...o.system } }, { name: 'Unarmed Combat', type: 'skill', system: { rating: 5, linkedAttribute: 'strength' } }]); await g.update({ 'system.ready': true }); await who.update({ 'system.attributes.strength.base': 10 }); } }, { a: ATK, d: DEF });
    await p2.waitForFunction(({ a, d }) => [a, d].every(n => game.actors.getName(n).system.attributes.strength.value === 10), { a: ATK, d: DEF });
    const text = id => gm.evaluate(i => game.messages.get(i).content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), id);
    try {
      await dice(5);
      // The pool box is Combat Pool on top of the skill (Unarmed 5, Edged 3). Two net hits, 7 against 5: 9M to 9S, 7S to 7D.
      let id = await win(p2, p3, gm, 'Shock Glove', '', { atk: 2, def: 2, defTn: 2 }); const two = await text(id); console.log('ZTWO', two); expect(two).toMatch(/9S/); expect(two).toMatch(/7D/);
      const soaks = p3.locator(`${CHAT_LOG} .message[data-message-id="${id}"] .sr-soak-btn`); await expect(soaks).toHaveCount(2); await soaks.nth(0).evaluate(e => e.click()); const fist = await soak(p3, false); console.log('ZFIST', fist.tn, fist.text); expect(fist.armor).toBe('impact'); expect(fist.tn, 'Power 9 less Impact 4').toBe(5);
      // Level on successes: the attacker hits, both codes at base.
      await clearChatAll(gm); id = await win(p2, p3, gm, 'Shock Glove', '', { atk: 1, def: 3, defTn: 2 }); const tie = await text(id); console.log('ZTIED', tie); expect(tie).toMatch(/net 0|tie/i); expect(tie).toMatch(/9M/); expect(tie).toMatch(/7S/);
      // The defender wins: with the katana its own code only, with a glove the shock as well, both on the attacker.
      await clearChatAll(gm); id = await win(p2, p3, gm, 'Club', '', { atk: 0, atkTn: 6, def: 0, defTn: 2 }); const blade = await text(id); console.log('ZBLADE', blade); expect(await p2.locator(`${CHAT_LOG} .message[data-message-id="${id}"] .sr-soak-btn`).count()).toBe(1);
      await gm.evaluate(n => { const d = game.actors.getName(n); return d.update({ 'system.equippedMelee': d.items.getName('Shock Glove').id }); }, DEF); await p2.waitForFunction(n => { const d = game.actors.getName(n); return d.system.equippedMelee === d.items.getName('Shock Glove').id; }, DEF);
      await clearChatAll(gm); id = await win(p2, p3, gm, 'Club', '', { atk: 0, atkTn: 6, def: 0, defTn: 2 }); const back = await text(id); console.log('ZBACK', back); const mine = p2.locator(`${CHAT_LOG} .message[data-message-id="${id}"] .sr-soak-btn`); await expect(mine).toHaveCount(2); await expect(mine.nth(1)).toBeEnabled(); await expect(p3.locator(`${CHAT_LOG} .message[data-message-id="${id}"] .sr-soak-btn`).nth(1)).toBeDisabled(); expect(await gm.evaluate(ns => ns.flatMap(n => ['physical', 'stun'].map(k => game.actors.getName(n).system.wounds[k].value)), [ATK, DEF]), 'nothing is applied').toEqual([0, 0, 0, 0]); expect(back).toMatch(/Extra 7S Stun \(Shock Glove\)/);
    } finally { await dice(null); }
  });
});
