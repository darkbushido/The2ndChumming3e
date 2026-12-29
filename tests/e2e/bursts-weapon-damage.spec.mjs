/**
 * Bursts: recoil, integral recoil compensation and a nearly empty clip — LIVE-CHECKS.md §67, §77 (SR3 pp.110, 115, 276) — and damage to a
 * weapon, from the GM's tool and from a called shot at it — §187 (SR3 pp.114, 119).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ATK = '__TEST Gunner', DEF = '__TEST Gangster';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const pack = (page, name) => page.evaluate(async n => { for (const p of game.packs.filter(x => x.metadata.type === 'Item')) {
  const e = (await p.getIndex()).find(i => i.name === n && i.type === 'firearm'); if (e) { const o = (await p.getDocument(e._id)).toObject(); return { name: o.name, type: o.type, system: o.system }; } } return null; }, name);
const flat = s => s.replace(/\s+/g, ' ');

test.describe('bursts and broken guns', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [], was = null;
  const make = async (gm, guns) => {
    const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 5 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 3 } };
    const skill = name => ({ name, type: 'skill', system: { rating: 6, linkedAttribute: 'quickness' } });
    created.push((await createTestActor(gm, { name: ATK, ownerUserName: 'Player2', system: { attributes }, x: 1500, y: 2300,
      items: [skill('Submachine Guns'), skill('Heavy Weapons'), skill('Pistols'), ...guns.map(g => ({ ...g, system: { ...g.system, ready: true, loadedAmmoType: 'regular', loadedRounds: g.rounds ?? 28 } }))] })).id);
    created.push((await createTestActor(gm, { name: DEF, type: 'npc', system: { attributes }, x: 1600, y: 2300, items: [skill('Pistols'), await pack(gm, 'Ares Predator')] })).id);
  };
  test.beforeEach(async ({ janitor }) => {
    const gm = janitor.page;
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    was = await gm.evaluate(async s => { const w = [game.settings.get(s, 'gmApprovesTN'), game.settings.get(s, 'trackAmmo')];
      await game.settings.set(s, 'gmApprovesTN', 'always'); await game.settings.set(s, 'trackAmmo', true); return w; }, SYSTEM);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(player2.page, janitor.page);
    await janitor.page.evaluate(async ({ s, w }) => { await game.settings.set(s, 'gmApprovesTN', w[0]); await game.settings.set(s, 'trackAmmo', w[1]); }, { s: SYSTEM, w: was });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  /** The Fire Mode window of a gun, with the first and only other token picked. */
  const open = async (page, gun) => {
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(ATK)}).items.getName(${JSON.stringify(gun)}).rollWeapon();`);
    await selectTarget(page, DEF);
    const d = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first();
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    return d;
  };
  const recoil = (d, mode) => d.locator(`.sr-recoil-preview[data-mode="${mode}"]`).first().innerText();
  /** Fire in `mode`; the GM's TN before and after the integral tick, and the number set; then the roll card's text. */
  const fire = async (gm, page, d, mode, { tick = false, tn = null, called = '' } = {}) => {
    await d.locator(`input[name="sr-fire-mode"][value="${mode}"]`).check();
    await d.locator('footer button').first().click();
    const w = titled(gm, /^GM — /);
    await w.waitFor({ state: 'visible', timeout: 30_000 });
    const box = w.locator('#sr-gm-tn'), out = { before: Number(await box.inputValue()) };
    if (tick) { await w.locator('.sr-gm-pod').first().check(); out.after = Number(await box.inputValue()); out.note = flat(await w.locator('#sr-gm-pod-note').innerText()); }
    if (tn) await box.fill(String(tn));
    await w.getByRole('button', { name: /set target number/i }).click();
    const o = titled(page, /Weapon Roll Options/i);
    await o.waitFor({ state: 'visible', timeout: 30_000 });
    if (called) { await o.locator('#sr-called').selectOption('subtarget'); await o.locator('#sr-subtarget').fill(called); if (tn) await o.locator('#sr-tn').evaluate((e, v) => { e.value = v; }, tn); }
    await o.getByRole('button', { name: /confirm|roll/i }).first().click();
    const card = page.locator(`${CHAT_LOG} .message`).filter({ hasText: /Successes:|hits? incoming/ }).last();
    // A 6 against TN 7 or more waits for its 💥 click.
    await expect.poll(async () => { if (await card.count()) return true; await page.locator(`${CHAT_LOG} .sr-explode-btn:not([disabled])`).last().evaluate(e => e.click(), null, { timeout: 500 }).catch(() => {}); return false; }, { timeout: 60_000 }).toBe(true);
    await page.waitForTimeout(1500);
    out.text = flat(await page.locator(`${CHAT_LOG}`).evaluate(e => e.textContent));
    await closeDialogs(gm, page);
    return out;
  };
  const gun = (page, name) => page.evaluate(({ n, name }) => { const a = game.actors.getName(n); return [a.items.getName(name).system.loadedRounds, a.system.roundsFiredThisPhase]; }, { n: ATK, name });

  test('an SMG: two bursts of recoil, the stock in the GM\'s window, and a clip with two rounds left (SR3 pp.110, 115, 276)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page, HK = 'Heckler & Koch HK227';
    await make(gm, [await pack(gm, HK)]);
    let d = await open(page, HK);
    expect([await d.locator('#sr-weapon-comp').inputValue(), await recoil(d, 'SA'), await recoil(d, 'BF')], 'a Gas Vent II; 3 rounds').toEqual(['2', '+0', '+1']);
    expect(flat(await d.innerText())).toMatch(/RC 2 → 3.*the GM decides/);
    const first = await fire(gm, page, d, 'BF', { tick: true });
    expect(first.before - first.after, 'the stock folded out saves the last point').toBe(1);
    expect(first.note).toContain('−1 recoil (+1 uncompensated before it)');
    expect(first.text, '7M: +3 Power and one level').toMatch(/10S/);
    await expect.poll(() => gun(page, HK), { timeout: 15_000 }).toEqual([25, 3]);

    d = await open(page, HK);
    expect([await d.locator('#sr-rounds-fired').innerText(), await recoil(d, 'SA'), await recoil(d, 'BF')], '3 fired, 3 more, less 2').toEqual(['3', '+1', '+4']);
    await d.locator('#sr-reset-recoil').click();
    await expect.poll(() => recoil(d, 'BF')).toBe('+1');
    await closeDialogs(page);

    await gm.evaluate(({ n, g }) => game.actors.getName(n).items.getName(g).update({ 'system.loadedRounds': 2 }), { n: ATK, g: HK });
    await expect.poll(async () => (await gun(page, HK))[0]).toBe(2);
    await clearChatAll(gm);
    d = await open(page, HK);
    const short = await fire(gm, page, d, 'BF');
    expect(short.text, 'two rounds: +2 Power, no level').toMatch(/9M/);
    expect(short.text).not.toMatch(/10S/);
    await expect.poll(() => gun(page, HK), { timeout: 15_000 }).toEqual([0, 2]);
    expect(first.before - short.before, 'and +2 recoil, all compensated').toBe(1);
  });

  test('a medium machine gun: 10 rounds is +20, +8 with its tripod (SR3 p.115)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, [{ ...(await pack(gm, 'Ultimax MMG')), rounds: 40 }]);
    const d = await open(page, 'Ultimax MMG');
    await d.locator('#fa-rounds').fill('10');
    await expect.poll(() => recoil(d, 'FA')).toBe('+20');
    const r = await fire(gm, page, d, 'FA', { tick: true });
    expect(r.before - r.after).toBe(12);
    expect(r.note).toContain('−12 recoil (+20 uncompensated');
  });

  test('the GM hurts a pistol, twice, and it is repaired (SR3 pp.119, 125)', async ({ janitor }) => {
    const gm = janitor.page, id = () => created[1];
    await make(gm, []);
    const tool = async (power, cause = null) => {
      await fireAndForget(gm, `await game.sr3e.SR3EWeaponDamage.open({});`);
      const w = titled(gm, /Weapon Damage/);
      await w.waitFor({ state: 'visible', timeout: 15_000 });
      await w.locator('#wd-actor').selectOption({ label: DEF });
      if (cause) await w.locator('#wd-cause').selectOption(cause);
      await w.locator('#wd-power').fill(String(power));
      return w;
    };
    const says = async w => flat(await w.locator('#wd-preview').innerText());
    let w = await tool(5);
    expect(await w.locator('#wd-base').inputValue()).toBe('6');
    expect(await says(w)).toMatch(/no effect/i);
    await w.locator('#wd-power').fill('24');
    expect(await says(w)).toMatch(/out of action/i);
    await w.locator('#wd-power').fill('6');
    expect(await says(w)).toMatch(/6 → 5/);
    await w.getByRole('button', { name: /record/i }).click();
    const sheet = () => gm.evaluate(async i => { const a = game.actors.get(i), g = a.items.getName('Ares Predator'); a.sheet._activeTab = 'weapons'; await a.sheet.render({ force: true }); await g.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 400));
      return [a.sheet.element.querySelector(`[data-item-id="${g.id}"] .sr-mod-repair`)?.textContent.trim() ?? '', g.sheet.element.querySelector('.sr-mod-warn')?.textContent.replace(/\s+/g, ' ').trim() ?? '', !!g.getFlag('The2ndChumming3e', 'needsRepair')]; }, id());
    await expect.poll(async () => (await sheet())[0], { timeout: 15_000 }).toMatch(/5\/6/);
    expect((await sheet())[1]).toMatch(/repair it to restore the rating/);
    w = await tool(6);
    expect(await says(w), 'from what is left').toMatch(/5 → 4/);
    await w.getByRole('button', { name: /record/i }).click();
    await expect.poll(async () => (await sheet())[0], { timeout: 15_000 }).toMatch(/4\/6/);
    w = await tool(8);
    expect(await says(w), 'half of 6').toMatch(/4 → 3/);
    const dead = await says(w);
    await w.getByRole('button', { name: /record/i }).click();
    expect(dead).toMatch(/out of action/i);
    await expect.poll(sheet, { timeout: 15_000 }).toEqual([expect.stringMatching(/needs repair/), expect.stringMatching(/needs repair/), true]);
    await gm.evaluate(i => game.actors.get(i).items.getName('Ares Predator').sheet.element.querySelector('.sr-mod-repaired').click(), id());
    const rp = titled(gm, /Ares Predator — repaired/);
    await rp.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(rp.locator('#rp-cost'), 'half of 450¥').toHaveValue('225');
    await rp.getByRole('button', { name: /repaired/i }).click();
    await expect.poll(sheet, { timeout: 15_000 }).toEqual(['', '', false]);
    w = await tool(6);
    expect(await says(w)).toMatch(/6 → 5/);
    await w.locator('#wd-cause').selectOption(await w.locator('#wd-cause option').evaluateAll(o => o.find(x => /drop/i.test(x.textContent)).value));
    await w.locator('#wd-power').fill('0');
    expect(await says(w)).toMatch(/no damage/i);
  });

  test('a called shot at their gun offers the GM its damage, and nobody else (SR3 p.114)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page, HK = 'Heckler & Koch HK227';
    await make(gm, [await pack(gm, HK)]);
    const shot = async what => {
      await clearChatAll(gm);
      await fire(gm, page, await open(page, HK), 'SA', { tn: 2, called: what });
      return page.locator(`${CHAT_LOG} .sr-weapon-damage-btn`);
    };
    const btn = await shot('their gun');
    await expect(btn.last()).toBeDisabled();
    const mine = gm.locator(`${CHAT_LOG} .sr-weapon-damage-btn`).last();
    await expect(mine).toBeEnabled();
    await mine.evaluate(e => e.click());
    const w = titled(gm, /Weapon Damage/);
    await w.waitFor({ state: 'visible', timeout: 15_000 });
    expect([flat(await w.locator('#wd-actor').innerText()), await w.locator('#wd-power').inputValue(), flat(await w.locator('#wd-weapon').innerText())]).toEqual([expect.stringContaining(DEF), '7', 'Ares Predator']);
    await w.getByRole('button', { name: /cancel/i }).click();
    await expect(mine, 'Cancel hands it back').toBeEnabled({ timeout: 10_000 });
    await shot('tires');
    // Its own card: a card deleted while it was being drawn can stay in a player's log (seen in a full run, 2026-12-29).
    const card = page.locator(`${CHAT_LOG} .message`).filter({ hasText: /Called Shot: tires/ }).last();
    await card.waitFor({ state: 'attached' });
    await expect(card.locator('.sr-weapon-damage-btn')).toHaveCount(0);
  });
});
