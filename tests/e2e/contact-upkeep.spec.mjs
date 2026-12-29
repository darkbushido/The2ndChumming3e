/** Keeping contacts · Shadowrun Companion pp.60-64 (LIVE-CHECKS.md §201): upkeep, a year let slip, raising with the GM's approval, a Friend of a Friend and the Wrong Party Test. Two browsers. */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ONE = '__TEST Runner';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const flat = s => s.replace(/\s+/g, ' ').trim();

test.describe('keeping contacts', () => {
  test.describe.configure({ timeout: 280_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page; for (const p of [gm, player2.page]) p.setDefaultTimeout(20_000);
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    created.push((await createTestActor(gm, { name: ONE, ownerUserName: 'Player2', x: 1300, y: 1700, system: { attributes: { body: { base: 5 }, charisma: { base: 3 }, intelligence: { base: 4 }, willpower: { base: 4 } }, nuyen: 5000, karma: 6 },
      items: [{ name: 'Etiquette', type: 'skill', system: { rating: 6, linkedAttribute: 'charisma' } }, { name: 'Bo Two', type: 'contact', system: { level: 2, archetype: 'Fixer', charisma: 4, intelligence: 5 } },
        { name: 'Ann One', type: 'contact', system: { level: 1, archetype: 'Bartender' } }] })).id);
    await player2.page.waitForFunction(n => game.actors.getName(n)?.items.getName('Ann One'), ONE);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    await player2.page.evaluate(() => { if (window.__random) Math.random = window.__random; }).catch(() => {}); await gm.evaluate(() => { if (window.__random) Math.random = window.__random; }).catch(() => {});
    for (const p of [player2.page, gm]) await p.evaluate(n => { for (const i of game.actors.getName(n)?.items ?? []) i.sheet?.close?.(); }, ONE).catch(() => {});
    await closeDialogs(player2.page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  /** The contact's own sheet, rendered fresh: the upkeep block's words. */
  const block = (page, name) => page.evaluate(async ({ n, name }) => { const i = game.actors.getName(n).items.getName(name); await i.sheet.render({ force: true }); return i.sheet.element.querySelector('.sr-contact-companion').innerText.replace(/\s+/g, ' '); }, { n: ONE, name });
  const press = (page, name, act) => page.evaluate(({ n, name, act }) => game.actors.getName(n).items.getName(name).sheet.element.querySelector(`[data-action="${act}"]`).click(), { n: ONE, name, act });
  const state = page => page.evaluate(n => { const a = game.actors.getName(n); return { nuyen: a.system.nuyen, karma: a.system.karma, bo: a.items.getName('Bo Two').system.level, ann: a.items.getName('Ann One').system.level, why: game.sr3e.Ledger.of(a.system).map(e => e.reason ?? e.why ?? '').join('|') }; }, ONE);

  test('upkeep, a favour, the override, a year let slip, a Level dropped; a raise asked for and approved (SRComp p.60)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    expect(await block(page, 'Bo Two')).toMatch(/Upkeep \d{4}: 0¥ of 3,000¥ \(Level 2 table.*3,000¥ to go.*two Friends of a Friend at each Level/i);
    const pay = async (amt, note, take) => { await press(page, 'Bo Two', 'contactPayUpkeep'); const d = titled(page, /upkeep/); await d.waitFor(); await d.locator('#cu-amt').fill(String(amt)); await d.locator('#cu-note').fill(note); await d.locator('#cu-take').setChecked(take); await d.getByRole('button', { name: /record/i }).click(); };
    await pay(1200, 'dinner', true);
    await expect.poll(async () => (await state(page)).nuyen, { timeout: 15_000 }).toBe(3800);
    await expect.poll(() => block(page, 'Bo Two')).toMatch(/1,200¥ of 3,000¥.*1,800¥ to go/);
    expect((await state(page)).why).toMatch(/Contact upkeep: Bo Two/);
    await pay(300, 'a tip-off', false);
    await expect.poll(() => block(page, 'Bo Two')).toMatch(/1,500¥ of 3,000¥.*300¥ · a tip-off.*1,200¥ · dinner/);
    expect((await state(page)).nuyen, 'a favour costs nothing').toBe(3800);
    await page.evaluate(n => { const e = game.actors.getName(n).items.getName('Bo Two').sheet.element.querySelector('[name="system.upkeepCost"]'); e.value = '1500'; e.dispatchEvent(new Event('change', { bubbles: true })); }, ONE);
    await expect.poll(() => block(page, 'Bo Two')).toMatch(/of 1,500¥ \(the GM's figure\).*paid/);
    await gm.evaluate(n => game.actors.getName(n).items.getName('Bo Two').update({ 'system.upkeepCost': 0 }), ONE);

    // The same half-paid year, now last year.
    await gm.evaluate(async n => { const i = game.actors.getName(n).items.getName('Bo Two'); await i.update({ 'system.upkeepYear': i.system.upkeepYear - 1 }); }, ONE);
    await expect.poll(() => block(gm, 'Bo Two'), { timeout: 15_000 }).toMatch(/⚠/);
    const late = await block(gm, 'Bo Two'); console.log('LAPSED', late.slice(0, 420)); expect(late).toMatch(/may/i); expect((await state(gm)).bo, 'nothing by itself').toBe(2);
    expect(await page.evaluate(n => !!game.actors.getName(n).items.getName('Bo Two').sheet.element.querySelector('[data-action="contactDrop"]'), ONE), 'the GM\'s button').toBe(false);
    await press(gm, 'Bo Two', 'contactDrop'); let d = titled(gm, /Drop a Level/); await d.waitFor(); await d.getByRole('button', { name: /yes/i }).click();
    await expect.poll(async () => (await state(page)).bo).toBe(1);
    await block(gm, 'Bo Two'); await press(gm, 'Bo Two', 'contactDrop'); d = titled(gm, /Drop a Level/); await d.waitFor();
    expect(await d.locator('li').count(), 'the three options').toBe(3); await d.getByRole('button', { name: /no/i }).click();
    expect((await state(page)).bo).toBe(1);

    // The player asks; only the GM can approve.
    expect(await block(page, 'Ann One')).toMatch(/Raise to Level 2 \(4 Karma\)/);
    await press(page, 'Ann One', 'contactRaise');
    const btn = p => p.locator(`${CHAT_LOG} .sr-contact-raise-btn`).last();
    await btn(gm).waitFor(); await btn(page).waitFor(); await expect(btn(page)).toBeDisabled();
    expect(await state(page)).toMatchObject({ karma: 6, ann: 1 });
    await btn(gm).evaluate(e => e.click());
    await expect.poll(async () => { const s = await state(page); return [s.karma, s.ann]; }, { timeout: 15_000 }).toEqual([2, 2]);
    expect((await state(page)).why).toMatch(/Raised Ann One to Level 2/);

    // 2 → 3 is 6 Karma: 2 is too little, so the GM is warned and may allow it.
    await expect.poll(() => block(page, 'Ann One')).toMatch(/Raise to Level 3 \(6 Karma\)/);
    await press(page, 'Ann One', 'contactRaise'); await expect.poll(() => gm.locator(`${CHAT_LOG} .sr-contact-raise-btn`).count()).toBe(2);
    await btn(gm).evaluate(e => e.click()); d = titled(gm, /Ann One/); await d.waitFor(); const w = flat(await d.innerText()); console.log('SHORT', w.slice(0, 300)); expect(w).toMatch(/⚠/);
    await d.getByRole('button', { name: /no/i }).click(); expect((await state(page)).ann).toBe(2);
    await block(gm, 'Ann One'); await press(gm, 'Ann One', 'contactRaise'); d = titled(gm, /Ann One/); await d.waitFor(); await d.getByRole('button', { name: /yes/i }).click();
    await expect.poll(async () => (await state(page)).ann, { timeout: 15_000 }).toBe(3);
    expect(await block(page, 'Ann One')).not.toMatch(/Raise to Level/);
  });

  test('Enemies: added by Rating, warned over their points, kept through a reload, and a player keeps their own (SRComp pp.68-72)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const open = p => p.evaluate(async n => { const s = game.actors.getName(n).sheet; s._activeTab = 'contacts'; await s.render({ force: true }); }, ONE);
    const box = p => p.locator('.sr3e .sr-enemies, .sr-enemies').last(), foes = p => p.evaluate(n => game.actors.getName(n).system.enemies.map(e => [e.name, e.rating, e.power, e.motivation, e.knowledge]), ONE);
    const set = async (p, key, v) => { const i = box(p).locator(`[data-en="${key}"]`).first(); await i.evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, String(v)); await p.waitForTimeout(700); };
    await open(page); await box(page).waitFor();
    const opt = box(page).locator('.sr-enemy-add option', { hasText: /Rating 1 — 4/ }); expect(await opt.count()).toBe(1);
    await box(page).locator('.sr-enemy-add').selectOption('1'); await expect.poll(() => foes(gm)).toEqual([['', 1, 0, 0, 0]]);
    await set(page, 'name', 'The Vory'); await set(page, 'motivation', 3); await set(page, 'knowledge', 1);
    await expect.poll(() => foes(gm)).toEqual([['The Vory', 1, 0, 3, 1]]); expect(await box(page).innerText()).not.toContain('⚠');
    await set(page, 'motivation', 6); await expect.poll(() => foes(gm)).toEqual([['The Vory', 1, 0, 6, 1]]); const t = flat(await box(page).innerText()); console.log('ENEMY', t.slice(0, 500)); expect(t).toMatch(/⚠[^⚠]*4/);
    await page.reload(); await page.waitForFunction(() => globalThis.game?.ready && canvas?.ready, null, { timeout: 90_000 }); expect(await foes(page)).toEqual([['The Vory', 1, 0, 6, 1]]);
    await open(page); await box(page).locator('[data-en-act="delete"]').evaluate(e => e.click()); await expect.poll(() => foes(gm)).toEqual([]);
  });

  test('the book unticked takes upkeep, Enemies and Friends of a Friend away; ticked again they return', async ({ janitor }) => {
    const gm = janitor.page, was = await gm.evaluate(() => foundry.utils.deepClone(game.settings.get('The2ndChumming3e', 'allowedBooks')));
    const code = 'comp'; expect(was[code] ?? true, 'a world that saved its list before the book existed still has it on').toBe(true);
    const seen = () => gm.evaluate(async n => { const a = game.actors.getName(n), s = a.sheet, i = a.items.getName('Bo Two'); s._activeTab = 'contacts'; await s.render({ force: true }); await i.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 500));
      const { SR3ELegwork } = await import('/systems/The2ndChumming3e/scripts/SR3ELegwork.js'); SR3ELegwork.open(); await new Promise(r => setTimeout(r, 1200));
      const out = [!!i.sheet.element.querySelector('.sr-contact-companion')?.textContent.trim(), !!s.element.querySelector('.sr-enemies'), !!document.querySelector('#lw-comp')];
      for (const d of [...foundry.applications.instances.values()].filter(x => x.element?.querySelector?.('#lw-actor'))) await d.close(); await i.sheet.close(); return out; }, ONE);
    try { expect(await seen()).toEqual([true, true, true]);
      await gm.evaluate(c => game.settings.set('The2ndChumming3e', 'allowedBooks', { ...game.settings.get('The2ndChumming3e', 'allowedBooks'), [c]: false }), code); expect(await seen()).toEqual([false, false, false]);
    } finally { await gm.evaluate(w => game.settings.set('The2ndChumming3e', 'allowedBooks', w), was); }
    expect(await seen()).toEqual([true, true, true]);
  });

  test('the Configure Source Books window\'s own tick: off hides the book\'s packs in the sidebar and the upkeep; on brings both back', async ({ janitor }) => {
    const gm = janitor.page, was = await gm.evaluate(() => foundry.utils.deepClone(game.settings.get('The2ndChumming3e', 'allowedBooks')));
    const tick = async (code, on) => {
      await gm.evaluate(() => new (game.settings.menus.get('The2ndChumming3e.allowedBooksMenu').type)().render({ force: true }));
      const w = gm.locator('#sr3e-source-books'), box = w.locator(`input[data-book="${code}"]`); await box.waitFor();
      const row = flat(await box.evaluate(e => (e.closest('label') ?? e.parentElement).innerText)), had = await box.isChecked();
      await box.evaluate((e, v) => { if (e.checked !== v) e.click(); }, on); await w.locator('[data-action="save"]').evaluate(e => e.click()); await w.waitFor({ state: 'detached' }).catch(() => gm.evaluate(() => foundry.applications.instances.get('sr3e-source-books')?.close()));
      return { row, had };
    };
    // What the sidebar shows of a book's packs, and what one contact and the Contacts tab show.
    const seen = book => gm.evaluate(async ({ n, book }) => { await ui.compendium.render({ force: true }); await new Promise(r => setTimeout(r, 600));
      const mine = game.packs.filter(p => p.metadata.flags?.The2ndChumming3e?.book === book && game.sr3e.SR3ESourceBooks.rulesetAllows(p)).map(p => p.collection);
      const shown = mine.filter(c => { const li = ui.compendium.element.querySelector(`[data-pack="${c}"]`); return li && !li.hidden && li.style.display !== 'none'; });
      const a = game.actors.getName(n), s = a.sheet, i = a.items.getName('Bo Two'); s._activeTab = 'contacts'; await s.render({ force: true }); await i.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 400));
      const out = { packs: mine.length, shown: shown.length, upkeep: !!i.sheet.element.querySelector('.sr-contact-companion')?.textContent.trim(), enemies: !!s.element.querySelector('.sr-enemies') }; await i.sheet.close(); return out; }, { n: ONE, book });
    try {
      const cc = await seen('cc'); expect(cc.packs).toBeGreaterThan(0); expect(cc.shown).toBe(cc.packs);
      const t = await tick('cc', false); console.log('ZBOOK', JSON.stringify([cc, t])); expect(t.row).toMatch(/Cannon Companion/i);
      expect((await seen('cc')).shown, 'hidden in the sidebar').toBe(0); await tick('cc', true); expect((await seen('cc')).shown).toBe(cc.packs);
      const c = await tick('comp', false); expect(c.row).toMatch(/Shadowrun Companion/i); expect(c.had, 'ticked to begin with').toBe(true);
      const off = await seen('comp'); console.log('ZCOMP', JSON.stringify(off)); expect(off).toMatchObject({ shown: 0, upkeep: false, enemies: false });
      await tick('comp', true); expect(await seen('comp')).toMatchObject({ upkeep: true, enemies: true });
    } finally { await gm.evaluate(w => game.settings.set('The2ndChumming3e', 'allowedBooks', w), was); }
  });

  test('the world clock past New Year with the year half-paid: the sheet and the Contacts tab both say it, nothing drops by itself (SRComp p.60)', async ({ janitor }) => {
    const gm = janitor.page, t0 = await gm.evaluate(() => game.time.worldTime);
    const tab = () => gm.evaluate(async n => { const s = game.actors.getName(n).sheet; s._activeTab = 'contacts'; await s.render({ force: true }); return s.element.innerText.replace(/\s+/g, ' ').match(/Upkeep \d{4}: .{0,160}/)?.[0] ?? ''; }, ONE);
    await gm.evaluate(async ({ n, t }) => { const i = game.actors.getName(n).items.getName('Bo Two'); await i.update({ 'system.upkeepYear': (await import('/systems/The2ndChumming3e/scripts/data/companion-contacts.mjs')).ContactUpkeep.status(i.system, t).year, 'system.upkeepPaid': 1500 }); }, { n: ONE, t: t0 });
    expect(await block(gm, 'Bo Two')).not.toMatch(/⚠/); expect(await tab()).not.toMatch(/Bo Two lapsed/);
    try {
      await gm.evaluate(() => game.time.advance(86400 * 400)); await expect.poll(() => gm.evaluate(() => game.time.worldTime)).toBe(t0 + 86400 * 400);
      const b = await block(gm, 'Bo Two'), c = await tab(); console.log('ZCLOCK', b.slice(0, 260), '//', c);
      expect(b).toMatch(/⚠.*may/i); expect(c).toMatch(/⚠ Bo Two lapsed/); expect((await state(gm)).bo, 'nothing by itself').toBe(2);
    } finally { await closeDialogs(gm); await gm.evaluate(t => game.time.advance(t - game.time.worldTime), t0); }
    expect(await gm.evaluate(() => game.time.worldTime)).toBe(t0);
  });

  test('Legwork: specialisations, a fixer\'s two, the ear to the ground, Shadowland, abroad and spilled beans (SR3 pp.253-256; SRComp pp.62-68)', async ({ janitor }) => {
    const gm = janitor.page;
    await gm.evaluate(n => game.actors.getName(n).items.getName('Etiquette').update({ 'system.specialisations': [{ name: 'Matrix', level: 1 }, { name: 'Street', level: 2 }, { name: 'Corporate', level: 1 }] }), ONE);
    const sheet = name => gm.evaluate(async ({ n, name }) => { const i = game.actors.getName(n).items.getName(name); await i.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 400)); const t = i.sheet.element.textContent.replace(/\s+/g, ' '); await i.sheet.close(); return t; }, { n: ONE, name });
    expect(await sheet('Bo Two')).toMatch(/two Friends of a Friend/i); expect(await sheet('Ann One')).not.toMatch(/two Friends of a Friend/i);
    await fireAndForget(gm, `const { SR3ELegwork } = await import('/systems/The2ndChumming3e/scripts/SR3ELegwork.js'); await SR3ELegwork.open();`);
    const d = titled(gm, /Legwork/); await d.waitFor(); await d.locator('#lw-actor').selectOption({ label: ONE });
    const v = await d.locator('#lw-contact option').evaluateAll(l => l.find(o => o.textContent.includes('Bo Two')).value); await d.locator('#lw-contact').selectOption(v);
    const out = async () => flat(await d.innerText()), mode = async m => { await d.locator(`input[name="lw-mode"]`).nth(m).check(); await gm.waitForTimeout(500); }, dice = () => d.locator('#lw-dice').inputValue(), spec = () => d.locator('#lw-spec').inputValue();
    expect([await spec(), await dice()]).toEqual(['Street', '9']);   // 6 + 2 + Level 2
    await d.locator('#lw-spec').selectOption('Corporate'); expect(await dice()).toBe('8'); await d.locator('#lw-dice').fill('4'); await d.locator('#lw-mod').fill('1'); expect(await dice()).toBe('4'); await d.locator('#lw-mod').fill('0');
    await d.locator('#lw-spec').selectOption('Street'); expect(await dice()).toBe('9');
    await d.locator('#lw-comp').evaluate(e => { e.open = true; });
    await d.locator('#lw-fofn').selectOption('1'); await d.locator('#lw-fof1').selectOption('3'); await d.locator('#lw-intl').check();
    const smug = d.locator('.lw-intl-key'), rows = await d.locator('#lw-intl-box label').allInnerTexts(); console.log('ABROAD', rows.join(' | '));
    await smug.nth(rows.findIndex(r => /Class C/.test(r))).check(); await d.locator('#lw-intl-fee').fill('2'); await gm.waitForTimeout(400); const abroad = await out(); console.log('OUT', abroad.slice(-900)); expect(abroad).toMatch(/\+5 TN/);   // FOF Level 3 +2, Class C +5, fee −2
    await d.locator('#lw-intl').uncheck(); await d.locator('#lw-fofn').selectOption('0');
    await mode(2); expect(await spec()).toBe('Matrix'); await d.locator('#lw-shadow').check(); await gm.waitForTimeout(400); const net = await out(); console.log('SHADOW', net.slice(-500)); expect(net).toMatch(/-2|−2/);
    await mode(1); await gm.waitForTimeout(400); const ear = await out(); console.log('EAR', ear.slice(-500)); expect(ear).toMatch(/TN 3/);
    await mode(0); await d.locator('#lw-beans-on').check(); await d.locator('.lw-beans-key[value="harmful"]').check(); await d.locator('footer button, .form-footer button').first().click();
    const card = gm.locator(`${CHAT_LOG} .message`, { has: gm.locator('.sr-wrongparty-btn') }).last();
    await expect.poll(async () => { await gm.evaluate(() => document.querySelector('#chat .sr-explode-btn:not([disabled])')?.click()); return card.count(); }, { timeout: 30_000 }).toBeGreaterThan(0);
    const c = flat(await card.innerText()); console.log('BEANS', c.slice(0, 1000)); expect(c).toMatch(/[-−]1/); expect(c).toMatch(/harmful/i);
  });

  test('a Friend of a Friend: +6 at Level 1, three dice at TN 4 for the Wrong Party, and it adds up (SRComp pp.62-63)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(() => { window.__random = Math.random; Math.random = function () { return (new Error().stack ?? '').includes('_rollWave') ? 0.7 : window.__random.call(Math); }; });   // fives
    await gm.evaluate(n => game.actors.getName(n).items.getName('Bo Two').update({ 'system.archetype': 'Bartender' }), ONE);
    await fireAndForget(gm, `const { SR3ELegwork } = await import('/systems/The2ndChumming3e/scripts/SR3ELegwork.js'); await SR3ELegwork.open();`);
    const d = titled(gm, /Legwork/); await d.waitFor();
    await d.locator('#lw-actor').selectOption({ label: ONE });
    const v = await d.locator('#lw-contact option').evaluateAll(l => l.find(o => o.textContent.includes('Bo Two')).value); await d.locator('#lw-contact').selectOption(v);
    await d.locator('#lw-comp').evaluate(e => { e.open = true; });
    await d.locator('#lw-fofn').selectOption('1'); await d.locator('#lw-fof1').selectOption('1');
    const readout = async () => flat(await d.innerText());
    await expect.poll(readout).toMatch(/\+6 TN/); console.log('FOF1', (await readout()).match(/.{0,80}\+6 TN.{0,200}/)?.[0]);
    expect(await readout()).toMatch(/3D6 vs TN 4/i);
    await d.locator('#lw-fof1').selectOption('3');
    await expect.poll(readout).toMatch(/\+2 TN/); expect(await readout()).toMatch(/3D6 vs TN 6/i);
    await d.locator('#lw-fof1').selectOption('1');
    await d.getByRole('button', { name: /roll/i }).first().click();
    const wp = p => p.locator(`${CHAT_LOG} .sr-wrongparty-btn`);
    await expect.poll(async () => { await gm.evaluate(() => document.querySelector('#chat .sr-explode-btn:not([disabled])')?.click()); return wp(gm).count(); }, { timeout: 30_000 }).toBeGreaterThan(0);
    const card = flat(await gm.locator(`${CHAT_LOG} .message`, { has: gm.locator('.sr-wrongparty-btn') }).last().innerText()); console.log('CARD', card.slice(0, 900));
    expect(card).toMatch(/1 Friend of a Friend \(Levels 1\): TN \+6/); expect(card).toMatch(/×3/); expect(card).toMatch(/Wrong Party Test — 3D6 vs TN 4/);
    if (await wp(page).count()) await expect(wp(page).last()).toBeDisabled();
    const totals = [];
    for (const want of [3, 6]) { await wp(gm).last().evaluate(e => { e.click(); e.click(); });
      const c = gm.locator(`${CHAT_LOG} .message`, { hasText: new RegExp(`${want} in all on this line`) }).last(); await c.waitFor(); totals.push(flat(await c.innerText()).slice(0, 260)); }
    console.log('WRONG', JSON.stringify(totals));
    expect(totals[0]).toMatch(/3 successes on 3D6 vs TN 4.*1-4:/); expect(totals[1]).toMatch(/5-8:/);
    expect(await gm.locator(`${CHAT_LOG} .message`, { hasText: /in all on this line/ }).count(), 'a double click rolls once').toBe(2);
    expect(await page.locator(`${CHAT_LOG} .message`, { hasText: /in all on this line/ }).count(), 'whispered to the GM').toBe(0);
  });
});
