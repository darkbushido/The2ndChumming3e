/**
 * Sustained spells in a fight — LIVE-CHECKS.md §12 (SR3 p.178), an invisible target against each kind of eyes — §179 (SR3 pp.111, 123, 195, 282) —
 * and a healing spell cast on an ally — §54, §145 (SR3 pp.178, 193).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, clickNewestChatButton } from './foundry.mjs';

const ATK = '__TEST Seeker', DEF = '__TEST Ghost';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const pack = (page, name) => page.evaluate(async n => { for (const p of game.packs.filter(x => x.metadata.type === 'Item' && /spells/.test(x.collection))) {
  const e = (await p.getIndex()).find(i => i.name === n && i.type === 'spell'); if (e) { const o = (await p.getDocument(e._id)).toObject(); return { name: o.name, type: o.type, system: o.system }; } } return null; }, name);

test.describe('spells in fights', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], gmWas = null;
  test.beforeEach(async ({ janitor }) => {
    const gm = janitor.page;
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    gmWas = await gm.evaluate(async s => { const w = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'always'); return w; }, SYSTEM);
    const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 5 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 2 }, magic: { base: 6 }, essence: { base: 6 } };
    const skill = (name, linkedAttribute, rating = 5) => ({ name, type: 'skill', system: { rating, linkedAttribute } });
    created.push((await createTestActor(gm, { name: ATK, ownerUserName: 'Player2', system: { attributes, metatype: 'Troll', magicType: 'Full Magician' }, x: 1500, y: 2300, items: [
      skill('Rifles', 'quickness'), skill('Unarmed Combat', 'strength'), skill('Sorcery', 'willpower', 12),
      { name: 'Test Rifle', type: 'firearm', system: { damage: '7S', category: 'SptR', mode: 'SA', ammunition: '15(c)', loadedAmmoType: 'regular', loadedRounds: 15, ready: true } },
      await pack(gm, 'Heal'), await pack(gm, 'Manabolt')] })).id);
    created.push((await createTestActor(gm, { name: DEF, ownerUserName: 'Player3', system: { attributes, magicType: 'Full Magician' }, x: 1600, y: 2300, items: [skill('Unarmed Combat', 'strength'), skill('Sorcery', 'willpower')] })).id);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    await closeDialogs(player2.page, player3.page, janitor.page);
    await janitor.page.evaluate(({ s, w }) => game.settings.set(s, 'gmApprovesTN', w), { s: SYSTEM, w: gmWas });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  /** The named spells, and nothing else, held by an actor on themself; waits for the token's statuses. */
  const hold = async (gm, who, names) => {
    await gm.evaluate(async ({ who, names }) => { const a = game.actors.getName(who); await a.update({ 'system.sustainedSpells': [] }); for (const n of names) await a.sustainSpell({ name: n, force: 4 }); }, { who, names });
    const want = [names.some(n => /invisib/i.test(n)), names.some(n => /improved/i.test(n))];
    await expect.poll(() => gm.evaluate(w => { const s = game.actors.getName(w).statuses; return [s.has('invisible'), s.has('sr3e-improved-invisible')]; }, who), { timeout: 15_000 }).toEqual(want);
  };
  /** Fire up to the GM's window; what its Blind fire row says, and how far the TN drops when it is unticked. */
  const blind = async (gm, page) => {
    await clearChatAll(gm);
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(ATK)}).items.getName('Test Rifle').rollWeapon();`);
    await selectTarget(page, DEF);
    const fm = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first(), w = titled(gm, /^GM — /);
    await expect(async () => { if (await fm.isVisible()) await fm.locator('footer button').first().click(); expect(await w.isVisible()).toBe(true); }).toPass({ timeout: 30_000, intervals: [500] });
    const box = w.locator('.sr-gm-mod[data-key="blindFire"]'), tn = async () => Number(await w.locator('#sr-gm-tn').inputValue());
    const ticked = await box.isChecked(), was = await tn();
    const note = (await w.locator('.sr-gm-modrow').filter({ has: gm.locator('.sr-gm-mod[data-key="blindFire"]') }).first().innerText()).replace(/\s+/g, ' ');
    await box.setChecked(!ticked);
    const by = Math.abs(await tn() - was);
    await closeDialogs(gm, page);
    return { ticked, by, note };
  };
  const item = (gm, doc) => gm.evaluate(async ({ n, doc }) => { const [i] = await game.actors.getName(n).createEmbeddedDocuments('Item', [doc]); return i.id; }, { n: ATK, doc });

  test('a shot at an invisible target: living eyes, cybereyes, ultrasound and astral sight (SR3 pp.111, 195, 282)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    expect(await blind(gm, page), 'nobody invisible').toMatchObject({ ticked: false, by: 8 });
    await hold(gm, DEF, ['Invisibility']);
    const troll = await blind(gm, page);
    expect(troll, 'a troll\'s own eyes').toMatchObject({ ticked: true, by: 8 });
    expect(troll.note).toContain('invisible');
    expect(troll.note).toContain(DEF);
    const eyes = await item(gm, { name: 'Cybereyes', type: 'cyberware', system: { essenceCost: 0.2 } });
    expect(await blind(gm, page), 'cybereyes see through the mana spell').toMatchObject({ ticked: false });
    await hold(gm, DEF, ['Improved Invisibility']);
    expect(await blind(gm, page), 'not through Improved').toMatchObject({ ticked: true, by: 8 });
    await gm.evaluate(({ n, id }) => game.actors.getName(n).items.get(id).delete(), { n: ATK, id: eyes });
    const us = await item(gm, { name: 'Eyes, Ultrasound', type: 'cyberware', system: { essenceCost: 0.5 } });
    expect(await blind(gm, page), 'ultrasound halves it').toMatchObject({ ticked: true, by: 4 });
    await gm.evaluate(async ({ n, id }) => { const a = game.actors.getName(n); await a.items.get(id).delete(); await a.update({ 'system.astralMode': 'dual' }); }, { n: ATK, id: us });
    expect(await blind(gm, page), 'the aura shows').toMatchObject({ ticked: false });
  });

  /** A blow up to the GM's window: each fighter's blind figure and TN. */
  const fight = async (gm, client, who, whom) => {
    await clearChatAll(gm);
    await fireAndForget(client, `const a = game.actors.getName(${JSON.stringify(who)}); await game.sr3e.SR3EItem.rollMeleeAttack(a, game.sr3e.SR3EItem._unarmedWeapon(a));`);
    await selectTarget(client, whom);
    const d = titled(client, /Called Shot/i), w = titled(gm, /^GM — .* vs /);
    await expect(async () => { if (await d.isVisible()) await d.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {}); expect(await w.isVisible()).toBe(true); }).toPass({ timeout: 30_000, intervals: [500] });
    const v = async s => Number(await w.locator(s).inputValue());
    const out = { atk: await v('#gmm-blind-atk'), def: await v('#gmm-blind-def'), atkTN: await v('#gmm-atk-tn'), defTN: await v('#gmm-def-tn'), text: (await w.innerText()).replace(/\s+/g, ' ') };
    await w.locator('#gmm-blind-atk').fill('1');
    out.moved = await v('#gmm-atk-tn') - out.atkTN;
    await closeDialogs(gm, client);
    return out;
  };

  test('melee: half Blind Fire for whoever cannot see the other, and +2 a sustained spell on each side (SR3 pp.123, 178)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const plain = await fight(gm, page, ATK, DEF);
    expect([plain.atk, plain.def]).toEqual([0, 0]);
    await hold(gm, DEF, ['Invisibility']);
    const a = await fight(gm, page, ATK, DEF);
    expect([a.atk, a.def, a.moved], 'the troll cannot see them; typing 1 for 4 drops it by 3').toEqual([4, 0, -3]);
    expect([a.atkTN - plain.atkTN, a.defTN - plain.defTN], 'Blind Fire on the one, sustaining on the other').toEqual([4, 2]);
    expect(a.text).toMatch(/sustaining.*\+2/i);
    const b = await fight(gm, gm, DEF, ATK);
    expect([b.atk, b.def], 'the other way round').toEqual([0, 4]);
  });

  /** Cast a spell at the other one, answering what is asked with its default; `see` collects windows by title. */
  const cast = async (gm, page, spell, force) => {
    await clearChatAll(gm);
    const said = {};
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(ATK)}).items.getName(${JSON.stringify(spell)}).rollSpell();`);
    const d = titled(page, new RegExp(`Cast ${spell}`));
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    await d.locator('#spell-force').fill(String(force));
    await d.getByRole('button', { name: /^next$/i }).click();
    await selectTarget(page, DEF);
    const willing = titled(page, /willing targets\?/i), tn = titled(page, /: target number/), pool = titled(page, /Spell Pool/i), w = titled(gm, /^GM — /), drain = page.locator(`${CHAT_LOG} .sr-drain-btn`);
    for (let i = 0; i < 100 && !(await drain.count()); i++) {
      if (await willing.isVisible()) { const c = willing.locator('input[type="checkbox"]').first(); if (spell === 'Heal') await c.check(); await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {}); }
      else if (await tn.isVisible()) { said.tn = (await tn.innerText()).replace(/\s+/g, ' '); await tn.getByRole('button', { name: /^cast$/i }).click({ timeout: 3000 }).catch(() => {}); }
      else if (await w.isVisible()) { said.blind ??= await w.evaluate(e => e.querySelector('.sr-gm-mod[data-key="blindFire"]')?.checked ?? null).catch(() => null); await w.getByRole('button', { name: /set target number/i }).click({ timeout: 3000 }).catch(() => {}); }
      else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(250);
    }
    expect(await drain.count(), `${spell} was cast`).toBeGreaterThan(0);
    said.card = (await page.locator(`${CHAT_LOG} .message`).filter({ has: page.locator('.sr-drain-btn') }).last().evaluate(e => e.textContent)).replace(/\s+/g, ' ');
    return said;
  };

  test('the other senses: an Ultrasound Sight, Thermosense, both Silences; blows by ear, cybereye and aura; a spell pre-ticks nothing (SR3 pp.123, 195, 282; M&M pp.18, 75)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const drop = id => gm.evaluate(async ({ n, id }) => { await game.actors.getName(n).items.get(id).delete(); }, { n: ATK, id }), mode = m => gm.evaluate(async ({ n, m }) => { await game.actors.getName(n).update({ 'system.astralMode': m }); }, { n: ATK, m }), sight = t => gm.evaluate(async ({ n, t }) => { await game.actors.getName(n).items.getName('Test Rifle').update({ 'system.accessories': t }); }, { n: ATK, t }), figures = async () => { const f = await fight(gm, page, ATK, DEF); return [f.atk, f.def]; };
    await hold(gm, DEF, ['Improved Invisibility']); await sight('Ultrasound Sight'); expect(await blind(gm, page), 'the gun hears').toMatchObject({ ticked: true, by: 4 }); await sight('');
    const heat = await item(gm, { name: 'Thermosense Organs', type: 'bioware', system: {} }); expect(await blind(gm, page), 'heat alone').toMatchObject({ ticked: true, by: 8 }); await drop(heat);
    const us = await item(gm, { name: 'Eyes, Ultrasound', type: 'cyberware', system: { essenceCost: 0.5 } }); expect(await figures(), 'by ear: a quarter').toEqual([2, 0]);
    await hold(gm, DEF, ['Improved Invisibility', 'Silence']); expect(await blind(gm, page), 'silenced: no echo').toMatchObject({ ticked: true, by: 8 }); await drop(us);
    const gog = await gm.evaluate(async ({ n, s }) => { const [i] = await game.actors.getName(n).createEmbeddedDocuments('Item', [{ name: 'Ultrasound Goggles', type: 'gear', flags: { [s]: { worn: true } } }]); return i.id; }, { n: ATK, s: SYSTEM }); await hold(gm, DEF, ['Improved Invisibility', 'Mana Silence']); await expect.poll(() => gm.evaluate(n => game.actors.getName(n).statuses.has('sr3e-silenced-physical'), DEF)).toBe(false); expect(await blind(gm, page), 'a mana Silence does not fool goggles').toMatchObject({ ticked: true, by: 4 }); await drop(gog);
    await hold(gm, DEF, ['Invisibility']); const eyes = await item(gm, { name: 'Cybereyes', type: 'cyberware', system: { essenceCost: 0.2 } }); expect(await figures(), 'cybereyes see a mana illusion').toEqual([0, 0]); await drop(eyes); await mode('dual'); expect(await figures(), 'the aura shows').toEqual([0, 0]); await mode('');
    const said = await cast(gm, page, 'Manabolt', 3); console.log('SPELLROW', JSON.stringify(said.blind)); expect(said.blind ?? false, 'no pre-tick for a spell').toBe(false);
  });

  test('a target sustaining a spell resists at Force + 2, added at the roll, and dodges at + 2 (SR3 p.178)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page;
    const resist = async () => {
      await cast(gm, page, 'Manabolt', 3);
      await clickNewestChatButton(player3.page, '.sr-spell-soak-btn');
      const f = player3.page.locator(`${CHAT_LOG} .sr-soak-tn`).last();
      await f.waitFor({ state: 'visible', timeout: 20_000 });
      const note = /added when you roll/.test(await player3.page.locator(`${CHAT_LOG} .sr-soak-card`).last().innerText());
      await clickNewestChatButton(player3.page, '.sr-spell-resist-roll-btn');
      const card = player3.page.locator(`${CHAT_LOG} .message`).filter({ hasText: /resists Manabolt/ }).last();
      await card.waitFor({ state: 'visible', timeout: 20_000 });
      return [Number(await f.inputValue()), note, Number((await card.evaluate(e => e.textContent)).match(/vs TN (\d+)/)[1])];
    };
    expect(await resist()).toEqual([3, false, 3]);
    await hold(gm, DEF, ['Armor']);
    expect(await resist(), 'Force 3; +2 at the roll').toEqual([3, true, 5]);
    expect(await player3.page.evaluate(n => { const A = game.sr3e.SR3EActor; return A.dodgeTN({ sustain: A.sustainingTN(game.actors.getName(n)) }); }, DEF), 'a dodge: 4 + 2').toBe(6);
  });

  test('Heal on an ally: TN 10 − Essence, successes set aside for time, and no Resist button (SR3 pp.178, 193)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.wounds.physical.value': 3 }), DEF);
    const said = await cast(gm, page, 'Heal', 4);
    expect(said.tn).toContain('10 − Essence 6 (p.193) → TN 4');
    expect(said.card).toMatch(/TN 4/);
    const aside = page.locator(`${CHAT_LOG} .sr-setaside-btn`);
    expect(await aside.count()).toBeGreaterThan(0);
    expect(await page.locator(`${CHAT_LOG} .sr-spell-soak-btn`).count()).toBe(0);
    const total = Number((await aside.last().innerText()).match(/0–(\d+)/)[1]);
    await clickNewestChatButton(page, '.sr-setaside-btn');
    const w = titled(page, /Heal — successes on time/);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    await w.getByRole('button', { name: /cancel/i }).click();
    await expect.poll(() => aside.last().isEnabled(), { timeout: 10_000, message: 'Cancel leaves the button' }).toBe(true);
    await clickNewestChatButton(page, '.sr-setaside-btn');
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    await w.locator('#sa-n').fill('1');
    const time = (await w.locator('#sa-turns').innerText()).trim();
    await w.getByRole('button', { name: /confirm/i }).click();
    const card = page.locator(`${CHAT_LOG} .message`).filter({ hasText: '1 set aside' }).last();
    await card.waitFor({ state: 'visible', timeout: 15_000 });
    const text = (await card.evaluate(e => e.textContent)).replace(/\s+/g, ' ');
    expect(text).toContain(`permanent after ${time}`);
    expect(text).toContain(`${total - 1} success${total === 2 ? '' : 'es'} for the effect`);
    expect(text, 'a willing patient: no Resistance Test').not.toMatch(/Resist Spell/);
  });
});
