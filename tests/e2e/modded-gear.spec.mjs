/**
 * Mods on the real sheets and in the shot they change — LIVE-CHECKS.md §77, §77b-§77e (TODO 276, 277; SR3 pp.110, 277, 280; CC pp.51-54, 79) —
 * and a vehicle's hardened armour against a single shot, a burst and full auto — §63 (SR3 pp.132, 149).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, answerDialogIfPresent } from './foundry.mjs';
import { packRef, giveItems, installedOf, itemNames, recordNotes, notes } from './mods.mjs';

const ATK = '__TEST Tinkerer', DEF = '__TEST Mark';
const GUNS = ['sr3e-sr3-firearms', 'sr3e-cc-firearms'], GEAR = ['sr3e-sr3-gear', 'sr3e-cc-gear'], ARMOR = ['sr3e-sr3-armor', 'sr3e-cc-armor'];
const flat = s => s.replace(/\s+/g, ' ').trim();
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();

test.describe('modded gear', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [], was = null;
  const attributes = { body: { base: 5 }, quickness: { base: 3 }, strength: { base: 5 }, charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 5 } };
  const skill = name => ({ name, type: 'skill', system: { rating: 6, linkedAttribute: 'quickness' } });
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    player2.page.setDefaultTimeout(20_000);
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    was = await gm.evaluate(async s => { const w = [game.settings.get(s, 'gmApprovesTN'), game.settings.get(s, 'trackAmmo')];
      await game.settings.set(s, 'gmApprovesTN', 'off'); await game.settings.set(s, 'trackAmmo', false); return w; }, SYSTEM);
    created.push((await createTestActor(gm, { name: ATK, ownerUserName: 'Player2', system: { attributes }, x: 500, y: 500,
      items: [skill('Pistols'), skill('Assault Rifles'), skill('Submachine Guns'), skill('Heavy Weapons'), skill('Pistols B/R')] })).id);
    await recordNotes(player2.page);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    await closeDialogs(player2.page, janitor.page);
    await janitor.page.evaluate(async ({ s, w }) => { const sc = game.scenes.active; if (sc.grid.distance !== 1) await sc.update({ 'grid.distance': 1 });
      await game.settings.set(s, 'gmApprovesTN', w[0]); await game.settings.set(s, 'trackAmmo', w[1]); }, { s: SYSTEM, w: was });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  const give = async (page, packs, name, who = ATK, sys = {}) => { const [id] = await giveItems(page, who, [(await packRef(page, packs, name)).uuid]);
    await page.evaluate(({ n, id, sys }) => game.actors.getName(n).items.get(id).update({ ...(game.actors.getName(n).items.get(id).type === 'firearm' ? { 'system.ready': true, 'system.loadedAmmoType': 'regular' } : {}), ...sys }), { n: who, id, sys }); return id; };
  /** An item's open sheet: its element, found by the application's id. */
  const sheet = async (page, id, who = ATK) => { const dom = await page.evaluate(async ({ n, id }) => { const s = game.actors.getName(n).items.get(id).sheet; await s.render({ force: true }); return s.element.id; }, { n: who, id }); return page.locator(`#${CSS_escape(dom)}`); };
  const CSS_escape = s => s.replace(/[^\w-]/g, c => `\\${c}`);
  /** What a drag leaves on the sheet's Installed mods. */
  const drop = async (page, sh, uuid) => { await sh.locator('.sr-mods-drop').evaluate((z, uuid) => { const dt = new DataTransfer(); dt.setData('text/plain', JSON.stringify({ type: 'Item', uuid }));
    z.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); }, uuid); };
  const dropPack = async (page, sh, packs, name) => { const n = await sh.locator('.sr-mod-row').count(); await drop(page, sh, (await packRef(page, packs, name)).uuid); await expect(sh.locator('.sr-mod-row')).toHaveCount(n + 1, { timeout: 15_000 }); };
  const row = (sh, name) => sh.locator('.sr-mod-row').filter({ hasText: name });
  /** ✎ a mod and pick its Level on its own sheet, then close it. */
  const level = async (page, sh, name, n, after = null) => {
    await row(sh, name).locator('.sr-mod-open').last().click();
    const m = page.locator('.application').filter({ has: page.locator('.sr-mod-host') }).last();
    await m.waitFor({ state: 'visible', timeout: 15_000 });
    const lv = m.locator('.mod-rating-select, [name="system.rating"]');
    if (await lv.evaluate(e => e.tagName) === 'SELECT') await lv.selectOption(String(n)); else { await lv.fill(String(n)); await lv.press('Tab'); }
    await page.waitForTimeout(800);
    const out = after ? await after(m) : null;
    await m.locator('[data-action="close"]').first().click();
    await m.waitFor({ state: 'detached', timeout: 15_000 });
    return out;
  };
  const warned = async page => (await notes(page)).filter(n => n.kind !== 'info').map(n => n.msg).join('\n');
  const mark = async (gm, items = [], extra = {}) => { const m = await createTestActor(gm, { name: DEF, type: 'npc', system: { attributes: { ...attributes, quickness: { base: 3 } } }, items, x: 600, y: 500, ...extra }); created.push(m.id); return m; };
  /** Fire at the mark: through the mode window to the roll options. */
  const aim = async (page, gun, mode = null) => {
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(ATK)}).items.get(${JSON.stringify(gun)}).rollWeapon();`);
    await selectTarget(page, DEF);
    const d = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first(), o = titled(page, /Weapon Roll Options/i);
    await expect(async () => {
      if (await d.isVisible()) { if (mode) await d.locator(`input[name="sr-fire-mode"][value="${mode}"]`).check(); await d.locator('footer button').first().click(); }
      expect(await o.isVisible()).toBe(true);
    }).toPass({ timeout: 30_000, intervals: [700] });
    return o;
  };

  test('a gun on its sheet: a vent and its Level, move not copy, the full mount, a stock refused, the fire window (SR3 pp.277, 280)', async ({ janitor, player2 }) => {
    const page = player2.page;
    await mark(janitor.page);
    const gun = await give(page, GUNS, 'Ares Predator'), sh = await sheet(page, gun);
    await expect(sh.locator('.sr-mods')).toContainText('Nothing installed.');
    await dropPack(page, sh, GEAR, 'Gas Vent (Weapon)');
    await expect(row(sh, 'Gas Vent').locator('.sr-mod-mount')).toHaveText('Barrel');
    expect(await itemNames(page, ATK)).not.toContain('Gas Vent (Weapon)');
    const vent = await level(page, sh, 'Gas Vent', 3, async m => [flat(await m.locator('.sr-mod-host').innerText()), await m.locator('[name="system.cost"]').inputValue(), await m.locator('[name="system.weight"]').inputValue(), await m.locator('[name="system.concealability"]').inputValue()]);
    expect(vent).toEqual([expect.stringContaining('Installed in Ares Predator'), '700', '0.75', '(-2)']);
    await expect(sh.locator('.sr-mod-chip', { hasText: 'RC 3' })).toBeVisible({ timeout: 15_000 });
    await expect(row(sh, 'Gas Vent')).toContainText('RC');

    await notes(page);
    await dropPack(page, sh, GEAR, 'Silencer (Weapon)');
    expect(await warned(page)).toMatch(/barrel mount already holds Gas Vent/i);
    await expect(row(sh, 'Silencer').locator('.sr-mod-mount')).toHaveText('⚠ Barrel');
    await row(sh, 'Silencer').locator('.sr-mod-out').click();
    await expect.poll(() => itemNames(page, ATK), { timeout: 15_000 }).toContain('Silencer (Weapon)');
    await expect(row(sh, 'Silencer')).toHaveCount(0);

    // From the inventory onto the gun's row on the Combat tab: it moves, and the row counts two.
    const loose = await give(page, GEAR, 'Smartlink level I (Weapon)');
    await page.evaluate(async ({ n, gun, loose }) => { const a = game.actors.getName(n); a.sheet._activeTab = 'weapons'; await a.sheet.render({ force: true });
      const r = a.sheet.element.querySelector(`.tab[data-tab="weapons"] [data-item-id="${gun}"]`), dt = new DataTransfer(); dt.setData('text/plain', JSON.stringify(a.items.get(loose).toDragData()));
      r.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); }, { n: ATK, gun, loose });
    await expect.poll(() => itemNames(page, ATK), { timeout: 15_000 }).not.toContain('Smartlink level I (Weapon)');
    expect((await installedOf(page, ATK, gun)).map(m => m.name)).toEqual(['Gas Vent (Weapon)', 'Smartlink level I (Weapon)']);
    const chip = await page.waitForFunction(({ n, gun }) => { const c = game.actors.getName(n).sheet.element.querySelector(`.tab[data-tab="weapons"] [data-item-id="${gun}"] .sr-mod-count`); return c?.textContent === '🔧2' ? c.dataset.tooltip : null; }, { n: ATK, gun }, { timeout: 15_000 }).then(h => h.jsonValue());
    expect(flat(chip.replace(/<[^>]+>/g, ' '))).toMatch(/Installed mods.*Barrel · Gas Vent \(Weapon\).*RC \+3/);

    // The fire window counts the vent; what is typed over it is the gun's own figure less the vent's.
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(ATK)}).items.get(${JSON.stringify(gun)}).rollWeapon();`);
    await selectTarget(page, DEF);
    const d = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first();
    await d.waitFor({ state: 'visible', timeout: 20_000 });
    await expect(d.locator('#sr-weapon-comp')).toHaveValue('3');
    await d.locator('#sr-weapon-comp').fill('4');
    await d.locator('footer button').first().click();
    await titled(page, /Weapon Roll Options/i).waitFor({ state: 'visible', timeout: 20_000 });
    await closeDialogs(page);
    expect(await page.evaluate(({ n, gun }) => game.actors.getName(n).items.get(gun).system.recoilMod, { n: ATK, gun }), 'the vent is never baked in').toBe(1);

    // A stock: a rifle has its own; an SMG takes one. The refused one stays in the inventory.
    const ak = await give(page, GUNS, 'AK-97'), uzi = await give(page, GUNS, 'Uzi III'), stock = await give(page, GEAR, 'Stock (Rigid (Weapon)');
    const uuid = await page.evaluate(({ n, id }) => game.actors.getName(n).items.get(id).uuid, { n: ATK, id: stock });
    await notes(page);
    await drop(page, await sheet(page, ak), uuid);
    await expect.poll(async () => (await page.evaluate(() => window.__sr3eNotes.filter(n => n.kind === 'error').map(n => n.msg).join())), { timeout: 15_000 }).toMatch(/a rifle has its own stock \(SR3 p\.277\)/);
    expect(await itemNames(page, ATK)).toContainEqual(expect.stringContaining('Stock (Rigid (Weapon)'));
    expect(await installedOf(page, ATK, ak)).toEqual([]);
    await drop(page, await sheet(page, uzi), uuid);
    await expect.poll(() => itemNames(page, ATK), { timeout: 15_000 }).not.toContainEqual(expect.stringContaining('Stock (Rigid (Weapon)'));

    // A gun over a gun only sorts.
    await page.evaluate(({ n, gun, ak }) => { const a = game.actors.getName(n), r = a.sheet.element.querySelector(`.tab[data-tab="weapons"] [data-item-id="${gun}"]`), dt = new DataTransfer(); dt.setData('text/plain', JSON.stringify(a.items.get(ak).toDragData()));
      r.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); }, { n: ATK, gun, ak });
    await page.waitForTimeout(1500);
    expect([(await itemNames(page, ATK, 'firearm')).length, (await installedOf(page, ATK, gun)).length]).toEqual([3, 2]);
  });

  test('a gunsmith takes a vent off: the vent goes, or the barrel with it, and the repair (CC p.79)', async ({ janitor, player2 }) => {
    const page = player2.page;
    const work = async (dice, tn) => {
      const gun = await give(page, GUNS, 'Ares Predator'), sh = await sheet(page, gun);
      await dropPack(page, sh, GEAR, 'Gas Vent (Weapon)');
      await row(sh, 'Gas Vent').locator('.sr-mod-out').click();
      const d = titled(page, /^Take Gas Vent \(Weapon\) off Ares Predator/);
      await d.waitFor({ state: 'visible', timeout: 15_000 });
      const v = k => d.locator(`#gs-${k}`).inputValue();
      const seen = [await v('dice'), await v('tn'), await v('hours'), await v('rate')];
      expect(flat(await d.innerText())).toMatch(/success destroys the vent; failure destroys the barrel, and the vent with it/);
      await d.locator('#gs-level').selectOption('2'); expect(await v('rate')).toBe('50');
      await d.locator('#gs-dice').fill(String(dice)); await d.locator('#gs-tn').fill(String(tn));
      await clearChatAll(janitor.page);
      await d.getByRole('button', { name: /roll/i }).click();
      const card = await page.waitForFunction(() => { const m = game.messages.contents.findLast(x => /success(es)? against TN/.test(x.content)); return m ? m.content.replace(/<[^>]+>/g, ' ') : null; }, null, { timeout: 25_000 }).then(h => h.jsonValue());
      await expect(row(sh, 'Gas Vent')).toHaveCount(0, { timeout: 15_000 });
      expect(await itemNames(page, ATK), 'never back in the inventory').not.toContain('Gas Vent (Weapon)');
      return { gun, sh, seen, card: flat(card) };
    };
    const ok = await work(12, 2);
    expect(ok.seen, 'their own Pistols B/R; a player character charges nothing').toEqual(['6', '5', '24', '0']);
    const s = Number(ok.card.match(/(\d+) success/)[1]);
    expect(ok.card).toMatch(/is off Ares Predator — destroyed in the work/);
    expect(Number(ok.card.match(/Time ([\d.]+) h/)[1])).toBeCloseTo(24 / s, 1);
    await closeDialogs(page);

    // One die at TN 6 fails five times in six: again until it does.
    let bad = await work(1, 6);
    for (let i = 0; i < 5 && /destroyed in the work/.test(bad.card); i++) { await closeDialogs(page); bad = await work(1, 6); }
    expect(bad.card).toMatch(/The barrel of Ares Predator is destroyed , and Gas Vent \(Weapon\) with it/);
    await page.evaluate(async n => { const a = game.actors.getName(n); a.sheet._activeTab = 'weapons'; await a.sheet.render({ force: true }); }, ATK);
    expect(await page.evaluate(({ n, g }) => game.actors.getName(n).sheet.element.querySelector(`.tab[data-tab="weapons"] [data-item-id="${g}"]`).textContent, { n: ATK, g: bad.gun })).toContain('needs repair');
    await bad.sh.locator('.sr-mod-repaired').evaluate(e => e.click());   // the actor's sheet lies over it
    const r = titled(page, /— repaired$/);
    await r.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(r.locator('#rp-cost'), 'half of 450¥').toHaveValue('225');
    await r.getByRole('button', { name: /repaired/i }).click();
    await expect(bad.sh.locator('.sr-mod-repaired')).toHaveCount(0, { timeout: 15_000 });
    await page.waitForFunction(() => /repaired for .*225/.test(game.messages.contents.at(-1)?.content ?? ''), null, { timeout: 15_000 });
  });

  test('a modded jacket: its figures, the caps, gel packs, worn, and the shots it stops (CC pp.51-54)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    const coat = await give(page, ARMOR, 'Armor Jacket'), sh = await sheet(page, coat), sum = sh.locator('.sr-mods-summary', { hasText: 'With mods:' });
    await dropPack(page, sh, GEAR, 'Fire Resistance (Armor)');
    await level(page, sh, 'Fire Resistance', 3);
    await expect(sum).toContainText('With mods: 5B / 3I · Conceal 6 · 2 kg · 1,200¥ · Avail 4/48hrs · SI 1 · mod points 3 / 8', { timeout: 15_000 });
    await dropPack(page, sh, GEAR, 'Insulation (Armor)');
    await level(page, sh, 'Insulation', 3);
    await expect(sum).toContainText(/Conceal 5 · 3\.5 kg .*Avail 5\/60hrs .*mod points 6 \/ 8/, { timeout: 15_000 });
    await level(page, sh, 'Fire Resistance', 6);
    await expect(sh).toContainText('one mod may be at most 5', { timeout: 15_000 });
    await expect(sh).toContainText('at most 8');
    await level(page, sh, 'Fire Resistance', 3);
    await dropPack(page, sh, GEAR, 'Gel Packs (See Rules) (Armor)');
    await expect(sum).toContainText(/hardened · Conceal 2 .*mod points 6 \/ 8/, { timeout: 15_000 });
    await notes(page);
    await dropPack(page, sh, GEAR, 'Gel Packs (See Rules) (Armor)');
    expect(await warned(page), 'a second set').toMatch(/gel/i);
    await row(sh, 'Gel Packs').last().locator('.sr-mod-out').click();
    await expect(row(sh, 'Gel Packs')).toHaveCount(1, { timeout: 15_000 });
    for (const [host, mod, re] of [['Secure Jacket', 'Fire Resistance (Armor)', /takes? no modifications/i], ['Security Helmet', 'Fire Resistance (Armor)', /helmet/i], ['Form-fitting Shirt', 'Gel Packs (See Rules) (Armor)', /./]]) {
      const s2 = await sheet(page, await give(page, ARMOR, host)); await notes(page); await dropPack(page, s2, GEAR, mod); expect(await warned(page), host).toMatch(re);
    }

    // Worn, on the Combat tab.
    const wear = (id, on = true) => page.evaluate(({ n, id, on }) => game.actors.getName(n).items.get(id).setFlag('The2ndChumming3e', 'worn', on), { n: ATK, id, on });
    const worn = () => page.evaluate(async n => { const a = game.actors.getName(n); a.sheet._activeTab = 'armor'; await a.sheet.render({ force: true }); return a.sheet.element.querySelector('.tab[data-tab="armor"]').textContent.replace(/\s+/g, ' '); }, ATK);
    await wear(coat);
    expect(await worn()).toMatch(/Currently Worn \(hardened — CC p\.51\).*Protects: .*Fire res\. −3 · Insulation −3/);
    const second = await give(page, ARMOR, 'Lined Coat'); await wear(second);
    expect(await worn()).toContain('nothing layers with it');
    await wear(second, false);

    // Shot at: the unaugmented Power against the hardened 5.
    const soak = async p => { await clearChatAll(gm); await page.evaluate(({ n, p }) => { const a = game.actors.getName(n); a._postSoakCard({ targetActorId: a.id, attackerName: 'A Goon', weaponName: 'Gun', isStun: false, isMelee: false, stagedLevel: 'M', net: { baseLevel: 'M', successes: 0 }, ...p }); }, { n: ATK, p });
      return flat(await page.waitForFunction(() => { const m = game.messages.contents.findLast(x => /sr-soak-roll-btn/.test(x.content)); return m ? m.content.replace(/<[^>]+>/g, ' ') : null; }, null, { timeout: 15_000 }).then(h => h.jsonValue())); };
    const b = await page.evaluate(async ({ n, id }) => (await import('/systems/The2ndChumming3e/scripts/data/armor-mods.mjs')).ArmorMods.ratings(game.actors.getName(n).items.get(id)).ballistic, { n: ATK, id: coat });
    const burst = await soak({ rawDamage: '5M', stagedPower: 8, hardenedPower: 5 });
    expect(burst).toContain(`Deflected (hardened): Power 5 (without any burst/full-auto bonus) does not exceed the hardened armour's ${b}`);
    expect(burst).toMatch(/Armor Jacket: Power −3 vs fire — if this attack is that kind/);
    expect(await soak({ rawDamage: '6M', stagedPower: 6, hardenedPower: 6 }), 'Power 6 gets through').not.toContain('Deflected');
    await wear(coat, false);
    await wear(await give(page, ARMOR, 'Heavy Military Armor'));
    expect(await soak({ rawDamage: '9M', stagedPower: 9, hardenedPower: 9 })).toContain('Deflected (hardened): Power 9');
  });

  test('magnification: the best device alone, never below Short (SR3 p.110)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await mark(gm);
    const place = async (y, dist) => { await gm.evaluate(async ({ s, m, y, dist }) => { const sc = game.scenes.active, t = n => sc.tokens.find(x => x.name === n);
      await sc.update({ 'grid.distance': dist }); await sc.updateEmbeddedDocuments('Token', [{ _id: t(s).id, x: 500, y: 500 }, { _id: t(m).id, x: 500, y }], { animate: false, teleport: true }); }, { s: ATK, m: DEF, y, dist }); };
    const metres = () => page.evaluate(([s, m]) => { const c = n => canvas.tokens.placeables.find(t => t.name === n); return Math.round(game.sr3e.SR3EItem._measureDistance(c(s), c(m))); }, [ATK, DEF]);
    await place(1100, 5);
    await expect.poll(metres, { timeout: 30_000 }).toBe(30);   // Long for a heavy pistol: 21-40 m
    const gun = await give(page, GUNS, 'Ares Predator');
    const range = async () => { const o = await aim(page, gun); const r = [await o.locator('#sr-range option:checked').innerText(), flat(await o.innerText()).match(/🔭 .*?SR3 p\.110/)?.[0] ?? '']; await closeDialogs(page); return r; };
    expect(await range()).toEqual([expect.stringMatching(/^Long \(TN 6\)/), '']);
    const sh = await sheet(page, gun);
    await dropPack(page, sh, GEAR, 'Imaging Scope (Weapon)');
    await level(page, sh, 'Imaging Scope', 2);
    let r = await range();
    expect(r[0]).toMatch(/^Short \(TN 4\)/);
    expect(r[1]).toMatch(/Imaging Scope.*magnification 2: Long → Short/);
    // A helmet's 3 beats it and does not add; it counts only while worn.
    const helmet = await give(page, ARMOR, 'Security Helmet'), hs = await sheet(page, helmet);
    await dropPack(page, hs, ARMOR, 'Electronic Magnification (Armor)');
    await place(1100, 9);   // 54 m: Extreme, 41-60
    await expect.poll(metres, { timeout: 30_000 }).toBe(54);
    r = await range();
    expect(r).toEqual([expect.stringMatching(/^Medium/), expect.stringMatching(/magnification 2: Extreme → Medium/)]);
    await page.evaluate(({ n, id }) => game.actors.getName(n).items.get(id).setFlag('The2ndChumming3e', 'worn', true), { n: ATK, id: helmet });
    r = await range();
    expect(r).toEqual([expect.stringMatching(/^Short/), expect.stringMatching(/Security Helmet.*magnification 3: Extreme → Short/)]);
    await place(1100, 11);   // 66 m: past Extreme
    await expect.poll(metres, { timeout: 30_000 }).toBe(66);
    expect((await range())[1]).toBe('');
    expect(await warned(page)).toContain('extreme range');
  });

  test('a vehicle\'s armour: a burst does not help a Power that cannot get through (SR3 pp.132, 149)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    const car = await createTestActor(gm, { name: DEF, type: 'vehicle', system: { attributes: { body: { base: 4, value: 4 }, armor: { base: 3, value: 3 } } }, x: 600, y: 500 });
    created.push(car.id);
    const gun = await page.evaluate(async n => { const a = game.actors.getName(n), [w] = await a.createEmbeddedDocuments('Item', [{ name: '__TEST SMG', type: 'firearm', system: { damage: '6M', category: 'SMG', mode: 'SA/BF/FA', ammunition: '40(c)', loadedAmmoType: 'regular', loadedRounds: 40 } }]);
      await w.update({ 'system.ready': true }); return w.id; }, ATK);
    const shoot = async (mode, code = null) => {
      await clearChatAll(gm);
      const o = await aim(page, gun, mode);
      if (code) await o.locator('#sr-damage').fill(code);
      await o.locator('#sr-tn').fill('2');
      await o.getByRole('button', { name: /confirm|roll/i }).first().click();
      await gm.waitForFunction(() => game.messages.contents.some(m => /sr-soak-btn|sr-dodge-declare-btn|sr-soak-roll-btn/.test(m.content)), null, { timeout: 25_000 });
      const d = titled(gm, /Declare Response/i);
      if (await d.waitFor({ state: 'visible', timeout: 4000 }).then(() => true, () => false)) await d.getByRole('button', { name: /^confirm$/i }).click();
      if (!await gm.evaluate(() => game.messages.contents.some(m => /sr-soak-roll-btn/.test(m.content)))) { const b = gm.locator(`${CHAT_LOG} .sr-soak-btn`).last(); await b.waitFor({ state: 'attached', timeout: 20_000 }); await b.evaluate(e => e.click()); }
      const text = flat(await gm.waitForFunction(() => { const m = game.messages.contents.findLast(x => /sr-soak-roll-btn/.test(x.content)); return m ? m.content.replace(/<[^>]+>/g, ' ') : null; }, null, { timeout: 20_000 }).then(h => h.jsonValue()));
      await closeDialogs(page, gm);
      return [Number(text.match(/Incoming: (\d+)/)?.[1]), text.match(/Power (\d+) \(without any burst\/full-auto bonus\) does not exceed armour (\d+)/)?.slice(1) ?? null];
    };
    expect((await shoot('SA'))[1], '6 halves to 3').toEqual(['3', '3']);
    const burst = await shoot('BF');
    expect(burst[0], '9 halves to 4').toBeGreaterThanOrEqual(4);
    expect(burst[1], 'still the unaugmented 3').toEqual(['3', '3']);
    expect((await shoot('FA'))[1]).toEqual(['3', '3']);
    expect((await shoot('SA', '8M'))[1], '8 halves to 4 and gets through').toBeNull();
  });

  /** Fire up to the GM's window (gmApprovesTN on), in `mode`. */
  const gmWindow = async (page, gm, gun, mode = null) => {
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(ATK)}).items.get(${JSON.stringify(gun)}).rollWeapon();`);
    await selectTarget(page, DEF);
    const d = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first(), w = titled(gm, /^GM — /);
    let said = null;
    await expect(async () => {
      if (await d.isVisible()) { if (mode) await d.locator(`input[name="sr-fire-mode"][value="${mode}"]`).check(); if (mode === 'FA') { await d.locator('#fa-rounds').fill('10'); } said = [await d.locator('#sr-weapon-comp').inputValue(), flat(await d.innerText())]; await d.locator('footer button').first().click(); }
      expect(await w.isVisible()).toBe(true);
    }).toPass({ timeout: 30_000, intervals: [700] });
    return { w, said, tn: async () => Number(await w.locator('#sr-gm-tn').inputValue()) };
  };
  const approve = (gm, v) => gm.evaluate(({ s, v }) => game.settings.set(s, 'gmApprovesTN', v), { s: SYSTEM, v });

  test('a bipod and a tripod are the GM\'s call for each shot (SR3 pp.276, 280)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await mark(gm); await approve(gm, 'always');
    const gun = await give(page, GUNS, 'Ultimax MMG', ATK, { 'system.loadedRounds': 100 }), sh = await sheet(page, gun);
    await dropPack(page, sh, GEAR, 'Bipod (Weapon)'); await dropPack(page, sh, GEAR, 'Tripod (Weapon)');
    await expect(row(sh, 'Bipod').locator('.sr-mod-changes')).toHaveText(/RC \+2 \(set up\)/);
    await expect(row(sh, 'Bipod').locator('.sr-mod-deploy')).toHaveText(/GM: when set up/);
    await expect(sh.locator('.sr-mod-chip', { hasText: /^RC/ })).toHaveCount(0);
    let g = await gmWindow(page, gm, gun, 'FA');
    expect(g.said[0], 'the pods are left out').toBe('0');
    expect(g.said[1]).toMatch(/Bipod \(Weapon\).*Tripod \(Weapon\).* — the GM decides whether it is set up/);
    const pods = g.w.locator('.sr-gm-pod');
    expect(await pods.evaluateAll(l => l.map(e => [e.dataset.rc, e.checked]))).toEqual([['2', false], ['6', false], ['6', false]]);   // the two fitted, then the bracketed RC
    expect(flat(await g.w.innerText())).toMatch(/Bipod \(Weapon\) set up — shooter stationary \(RC 2.*Tripod \(Weapon\) set up — shooter stationary \(RC 6.*prone or seated/);
    const bare = await g.tn();
    await pods.nth(1).check();
    expect(bare - await g.tn(), 'a heavy weapon doubles its recoil, so 6 points save 12').toBe(12);
    await expect(g.w.locator('#sr-gm-pod-note')).toContainText('−12 recoil');
    await pods.nth(1).uncheck();
    expect(await g.tn()).toBe(bare);
    await pods.nth(0).check();
    expect(bare - await g.tn()).toBe(4);
    await closeDialogs(gm, page);
    g = await gmWindow(page, gm, gun, 'FA');
    expect(await g.w.locator('.sr-gm-pod').evaluateAll(l => l.map(e => e.checked)), 'nothing remembered').toEqual([false, false, false]);
    await closeDialogs(gm, page);
  });

  test('the rest of the walk: the change editor, knockdown in gel, the bracketed RC, sizes and built-in prices, an NPC gunsmith and an explosion (TODO 366)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await mark(gm); await approve(gm, 'always');
    // + Add a change on the installed vent, and the bipod's "when deployed" tick, which an edit keeps.
    const gun = await give(page, GUNS, 'Ares Predator'), sh = await sheet(page, gun);
    await dropPack(page, sh, GEAR, 'Gas Vent (Weapon)');
    await row(sh, 'Gas Vent').locator('.sr-mod-open').last().click();
    let m = page.locator('.application').filter({ has: page.locator('.sr-mod-host') }).last(); await m.waitFor();
    await expect(m.locator('.sr-mod-host')).toContainText('Installed in Ares Predator'); const n = await m.locator('.sr-modifier-row').count();
    await m.locator('.sr-modifier-add').click(); await expect(m.locator('.sr-modifier-row')).toHaveCount(n + 1);
    await m.locator('.sr-modifier-value').last().fill('2'); await m.locator('.sr-modifier-value').last().press('Tab');
    const chip = sh.locator('.sr-mod-chip', { hasText: /^RC/ }); await expect(chip).toHaveText(/3/); expect(await chip.getAttribute('data-tooltip')).toMatch(/Gas Vent/);
    await m.locator('[data-action="close"]').first().click(); await m.waitFor({ state: 'detached' });
    const pod = await give(page, GEAR, 'Bipod (Weapon)'), ps = await sheet(page, pod); await expect(ps.locator('.sr-modifier-dep')).toBeChecked();
    await ps.locator('.sr-modifier-value').first().fill('3'); await ps.locator('.sr-modifier-value').first().press('Tab');
    await expect.poll(() => page.evaluate(({ n, id }) => { const x = game.actors.getName(n).items.get(id).system.modifiers[0]; return [x.value, x.whenDeployed]; }, { n: ATK, id: pod })).toEqual([3, true]); await closeDialogs(page);

    // The RPK's own tripod is one row, a fitted one another; a single shot saves nothing by it.
    const rpk = await give(page, GUNS, '/^RPK/', ATK, { 'system.loadedRounds': 100 });
    let g = await gmWindow(page, gm, rpk, 'FA'); expect(await g.w.locator('.sr-gm-pod').evaluateAll(l => l.map(e => e.dataset.rc))).toEqual(['6']); expect(flat(await g.w.innerText())).toMatch(/the bracketed figure; SR3 p\.276/); await closeDialogs(gm, page);
    const single = await give(page, GUNS, 'Ranger Arms SM-3', ATK, { 'system.loadedRounds': 6 }); await dropPack(page, await sheet(page, single), GEAR, 'Tripod (Weapon)');
    g = await gmWindow(page, gm, single); const tn = await g.tn(); await g.w.locator('.sr-gm-pod').first().check(); expect(await g.tn(), 'no recoil to save').toBe(tn); await closeDialogs(gm, page);

    // Gel armour in the Knockdown dialog; a helmet with it is not layering.
    const coat = await give(page, ARMOR, 'Armor Jacket'); await dropPack(page, await sheet(page, coat), GEAR, 'Gel Packs (See Rules) (Armor)'); const hat = await give(page, ARMOR, 'Security Helmet');
    await page.evaluate(async ({ n, ids }) => { for (const id of ids) await game.actors.getName(n).items.get(id).setFlag('The2ndChumming3e', 'worn', true); }, { n: ATK, ids: [coat, hat] });
    expect(await page.evaluate(async n => { const a = game.actors.getName(n); a.sheet._activeTab = 'armor'; await a.sheet.render({ force: true }); return a.sheet.element.querySelector('.tab[data-tab="armor"]').textContent; }, ATK)).not.toContain('nothing layers with it');
    await fireAndForget(page, `const b = document.createElement('button'), a = game.actors.getName('${ATK}'); b.dataset.payload = JSON.stringify({ targetActorId: a.id, power: 6, level: 'M' }); await game.sr3e.SR3EActor.handleKnockdown(b);`);
    const kd = titled(page, /Knockdown/i); await kd.waitFor(); await expect(kd).toContainText('Includes gel-packed armour +2 (CC p.54)'); await closeDialogs(page);

    // A pocket secretary in the arm: no size on file until one is typed, then its built-in price, and +50% with a neural link.
    const arm = await give(page, ['sr3e-sr3-cyberware'], 'Obvious Cyberarm'), as = await sheet(page, arm); await dropPack(page, as, ['sr3e-sr3-gear', 'sr3e-cc-gear', 'sr3e-mm-gear'], '/secretar/i');
    const price = async () => Number((await as.locator('.sr-mods-summary', { hasText: 'Built in:' }).innerText()).match(/([\d,]+)¥/)[1].replace(/,/g, ''));
    const base = await page.evaluate(({ n, id }) => game.actors.getName(n).items.get(id).system.installed[0].system.cost, { n: ATK, id: arm }); expect([base, base * 4]).toContain(await price()); const before = await price();
    if (await as.getByText('ECU not known').count()) { await row(as, /secretar/i).locator('.sr-mod-open').last().click(); m = page.locator('.application').filter({ has: page.locator('.sr-mod-host') }).last(); await m.waitFor(); await m.locator('[name="system.ecu"]').fill('1'); await m.locator('[name="system.ecu"]').press('Tab'); await expect(as.getByText('ECU not known')).toHaveCount(0); await expect(as).toContainText('Holds 1 / 10 ECU'); await m.locator('[data-action="close"]').first().click(); console.log('SIZED'); }
    await dropPack(page, as, ['sr3e-sr3-cyberware', 'sr3e-mm-cyberware'], '/Direct Neural/i'); await expect.poll(price).toBe(before * 1.5); await closeDialogs(page);

    // An NPC gunsmith charges 100¥ an hour, 25¥ at Level 3; a 6 at TN 7 waits for its 💥, which is the GM's to click.
    const smith = await createTestActor(gm, { name: '__TEST Gunsmith', type: 'npc', system: { attributes }, items: [skill('Pistols B/R')], x: 700, y: 500 }); created.push(smith.id);
    await page.waitForFunction(n => canvas.tokens.placeables.some(t => t.name === n), '__TEST Gunsmith');
    await gm.evaluate(async ({ n, id }) => { const h = game.actors.getName(n).items.get(id); game.sr3e.SR3EItemMods.uninstall(h, h.system.installed.find(x => /Gas Vent/.test(x.name))._id); return true; }, { n: ATK, id: gun });
    const d = titled(gm, /^Take Gas Vent \(Weapon\)/); await d.waitFor(); const who = await d.locator('#gs-smith option', { hasText: '__TEST Gunsmith (NPC)' }).getAttribute('value'); await d.locator('#gs-smith').selectOption(who);
    expect([await d.locator('#gs-dice').inputValue(), await d.locator('#gs-rate').inputValue()]).toEqual(['6', '100']); await d.locator('#gs-level').selectOption('3'); await expect(d.locator('#gs-rate')).toHaveValue('25');
    await d.locator('#gs-dice').fill('40'); await d.locator('#gs-tn').fill('7'); await clearChatAll(gm); await d.getByRole('button', { name: /roll/i }).click();
    const boom = gm.locator(`${CHAT_LOG} .sr-explode-btn`); await boom.last().waitFor({ state: 'attached' }); expect(await itemNames(page, ATK)).not.toContain('Gas Vent (Weapon)'); expect((await installedOf(page, ATK, gun)).length, 'nothing settled before the last wave').toBe(1);
    expect(await page.locator(`${CHAT_LOG} .sr-explode-btn`).last().isDisabled(), 'not the player\'s').toBe(true);
    for (let i = 0; i < 8 && (await installedOf(page, ATK, gun)).length; i++) { const b = boom.last(); if (await b.isEnabled()) await b.evaluate(e => e.click()); await gm.waitForTimeout(900); }
    await expect.poll(async () => (await installedOf(page, ATK, gun)).length).toBe(0); await expect(gm.locator(`${CHAT_LOG} .message`, { hasText: /destroyed in the work|is destroyed/ }).last()).toBeAttached();
  });

  test('the last small steps: pool loss in gel, the broken gun, removing a vent, a range picked by hand, electronic eyes, limb sizes, the contacts\' guns (TODO 366)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page; await mark(gm);
    const pool = () => page.evaluate(n => game.actors.getName(n).system.derived.combatPool, ATK), wear = (id, on) => page.evaluate(({ n, id, on }) => game.actors.getName(n).items.get(id).setFlag('The2ndChumming3e', 'worn', on), { n: ATK, id, on });
    const coat = await give(page, ARMOR, 'Armor Jacket'), cs = await sheet(page, coat), bare = await pool(); await wear(coat, true); await expect.poll(pool, 'Ballistic 5 over Quickness 3').toBe(bare - 1);
    await dropPack(page, cs, GEAR, 'Gel Packs (See Rules) (Armor)'); await expect.poll(pool, '7/4 with gel').toBe(bare - 2); await wear(coat, false);
    await notes(page); await dropPack(page, cs, ARMOR, 'Signal Locator (Armor)'); expect(await warned(page)).toContain('SR3 p.284'); const hat = await sheet(page, await give(page, ARMOR, 'Security Helmet')); await dropPack(page, hat, ARMOR, 'Signal Locator (Armor)'); expect(await warned(page)).toBe('');

    // 🗑 a vent only corrects the record. A gun whose barrel is gone warns and still fires. The range stays the shooter's to change.
    const gun = await give(page, GUNS, 'Ares Predator'), sh = await sheet(page, gun); await dropPack(page, sh, GEAR, 'Gas Vent (Weapon)'); await row(sh, 'Gas Vent').locator('.sr-mod-remove').evaluate(e => e.click());
    const gone = titled(page, /^Remove mod/); await gone.waitFor(); await expect(gone).toContainText('This only corrects the record'); await gone.getByRole('button', { name: /yes|confirm/i }).click(); await expect(row(sh, 'Gas Vent')).toHaveCount(0);
    await page.evaluate(async ({ n, id }) => { const i = game.actors.getName(n).items.get(id), { ModRemoval } = await import('/systems/The2ndChumming3e/scripts/data/mod-removal.mjs'); const before = ModRemoval.needsRepair(i); if (before) throw new Error('already'); await i.setFlag('The2ndChumming3e', 'needsRepair', { reason: 'Barrel destroyed' }); if (!ModRemoval.needsRepair(i)) throw new Error('flag'); }, { n: ATK, id: gun });
    await notes(page); let o = await aim(page, gun); expect(await warned(page)).toContain('it needs repair'); await o.locator('#sr-range').selectOption({ label: await o.locator('#sr-range option', { hasText: 'Long (TN 6)' }).innerText() }); await expect(o.locator('#sr-range option:checked')).toHaveText(/TN 6/); await closeDialogs(page);

    const eyes = await give(page, ['sr3e-sr3-cyberware'], 'Eyes, Vision Magnification, Electronic', ATK, { 'system.rating': 2 });
    const CY = ['sr3e-sr3-cyberware', 'sr3e-mm-cyberware'], syn = await sheet(page, await give(page, CY, 'Synthetic Cyberarm')), two = await sheet(page, await give(page, CY, '/^Pair.*Obvious Cyberarms/')); await expect(syn).toContainText('Holds 0 / 5 ECU'); await expect(two).toContainText('Holds 0 / 20 ECU');
    const more = await page.evaluate(async ({ n, gun, eyes }) => { const { Magnification } = await import('/systems/The2ndChumming3e/scripts/data/magnification.mjs'), { WeaponAccessories } = await import('/systems/The2ndChumming3e/scripts/data/weapon-accessories.mjs'), { ItemMods } = await import('/systems/The2ndChumming3e/scripts/data/item-mods.mjs'); const a = game.actors.getName(n), out = {};
      out.eyes = [a.items.get(eyes).name, Magnification.best(a.items.get(gun), [...a.items]).rating];
      const find = async (re, name) => { for (const p of game.packs.filter(x => re.test(x.collection))) { const e = (await p.getIndex()).find(i => i.name === name); if (e) return p.getDocument(e._id); } throw new Error(name); };
      const grip = (await find(/cc-gear/, 'Fore Grip (Weapon)').catch(() => find(/gear/, 'Fore Grip (Weapon)'))).toObject(); out.grip = []; for (const g of ['Ranger Arms SM-3', 'AK-97']) { const h = await find(/firearms/, g); out.grip.push([...ItemMods.warnings(h, grip), ...WeaponAccessories.installWarnings(h, grip)].join()); }
      out.guns = {}; const c = game.packs.find(x => /johnsons-contacts/.test(x.collection)); for (const d of await c.getDocuments()) for (const i of d.items) if (/^(FN HAR|Ranger Arms SM-3|Ultimax MMG)/.test(i.name)) (out.guns[i.name] ??= []).push([i.system.recoilMod, i.system.recoilModIntegral]); return out; }, { n: ATK, gun, eyes });
    console.log('SMALL', JSON.stringify(more)); expect(more.eyes[1]).toBe(2); expect(more.grip[0]).toMatch(/CC p\.34/); expect(more.grip[1]).toBe(''); expect(Object.keys(more.guns).length).toBe(3);
    for (const [k, l] of Object.entries(more.guns)) for (const [rc, br] of l) { if (/Ultimax/.test(k)) expect(br, k).toBe(6); else expect(rc, k).toBe(2); }
  });

  test('a smartlink or a laser sight, never both (SR3 p.281)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page;
    await mark(gm); await approve(gm, 'always');
    const gun = await give(page, GUNS, 'Ares Predator II'), sh = await sheet(page, gun);
    await dropPack(page, sh, GEAR, 'Laser Sight (Weapon)');
    expect(await warned(page)).toMatch(/can't be used together \(SR3 p\.281\).*only the smartlink's −2 counts/);
    const ticks = async w => Object.fromEntries(await w.locator('.sr-gm-mod').evaluateAll(l => l.filter(e => ['smartlink', 'laserSight'].includes(e.dataset.key)).map(e => [e.dataset.key, e.checked])));
    // Nothing to link to the gun: the laser is what counts.
    let g = await gmWindow(page, gm, gun);
    expect(await ticks(g.w)).toEqual({ smartlink: false, laserSight: true });
    const laser = await g.tn();
    await closeDialogs(gm, page);
    await give(page, ['sr3e-sr3-cyberware'], 'Smartlink');
    g = await gmWindow(page, gm, gun);
    expect(await ticks(g.w)).toEqual({ smartlink: true, laserSight: false });
    expect(laser - await g.tn()).toBe(1);
    await g.w.locator('.sr-gm-mod[data-key="laserSight"]').check();
    expect([await ticks(g.w), await g.tn()]).toEqual([{ smartlink: false, laserSight: true }, laser]);
    await g.w.locator('.sr-gm-mod[data-key="smartlink"]').check();
    expect([await ticks(g.w), await g.tn()]).toEqual([{ smartlink: true, laserSight: false }, laser - 1]);
    await closeDialogs(gm, page);
  });

  test('a cyberarm holds what is built into it, and what is built in still works (M&M pp.36-37, SR3 p.299)', async ({ player2 }) => {
    const page = player2.page, CY = ['sr3e-sr3-cyberware', 'sr3e-mm-cyberware'];
    const body = () => page.evaluate(n => { const a = game.actors.getName(n); return [Math.round((a.system.attributes.essence?.value ?? a.system.derived?.essence ?? a.system.essence) * 100) / 100, a.system.essenceHole ?? 0, a.system.attributes.strength.value]; }, ATK);
    const arm = await give(page, CY, 'Obvious Cyberarm'), sh = await sheet(page, arm), holds = sh.locator('.sr-mods-summary', { hasText: /^Holds/ });
    await expect(holds).toHaveText('Holds 0 / 10 ECU');
    await expect(sh.locator('[name="system.capacity"]')).toHaveAttribute('placeholder', '10');
    const move = async (id, h = sh) => { const n = await h.locator('.sr-mod-row').count(); await drop(page, h, await page.evaluate(({ n, id }) => game.actors.getName(n).items.get(id).uuid, { n: ATK, id })); await expect(h.locator('.sr-mod-row')).toHaveCount(n + 1, { timeout: 15_000 }); };
    const link = await give(page, CY, 'Smartlink (Internal)');
    await page.waitForTimeout(800);
    const loose = await body();
    await notes(page);
    await move(link);
    await expect(holds).toHaveText('Holds 0.5 / 10 ECU');
    await page.waitForTimeout(1000);
    expect(await body(), 'Essence and the hole as they were with it loose').toEqual(loose);
    expect((await page.evaluate(() => window.__sr3eNotes.map(n => n.msg).join('\n')))).not.toMatch(/Essence hole/);
    await row(sh, 'Smartlink').locator('.sr-mod-out').click();
    await expect.poll(() => itemNames(page, ATK), { timeout: 15_000 }).toContain('Smartlink (Internal)');
    await page.waitForTimeout(1000);
    expect(await body()).toEqual(loose);

    // The arm's grade is its room; what is built in need not match it (M&M p.45).
    for (const [grade, room] of [['Alpha', 9], ['Beta', 8], ['Delta', 7.5]]) { await page.evaluate(({ n, id, grade }) => game.actors.getName(n).items.get(id).update({ 'system.grade': grade }), { n: ATK, id: arm, grade }); await expect(holds).toContainText(`Holds 0 / ${room} ECU`, { timeout: 15_000 }); }
    await notes(page);
    await dropPack(page, sh, CY, 'Smartlink (Cyberlimb)');
    expect(await warned(page)).toBe('');
    await expect(holds, 'its printed size').toContainText('Holds 0.5 / 7.5 ECU');
    await page.evaluate(({ n, id }) => game.actors.getName(n).items.get(id).update({ 'system.grade': 'Standard' }), { n: ATK, id: arm });

    // Too much for a hand; a thing with no size on file until one is typed.
    const hs = await sheet(page, await give(page, CY, '/^(Obvious )?Cyber ?Hand/i'));
    await notes(page);
    await dropPack(page, hs, CY, '/^Foot, Anchor.*Cyberlimb/i');
    expect(await warned(page)).toMatch(/hold|capacity|ECU/i);
    await expect(hs).toContainText('Over capacity (M&M p.37)');
    await dropPack(page, hs, GEAR, '/^Flashlight/i');
    await expect(hs).toContainText('ECU not known for');

    // A cybergun built in: its printed size, and a weapon to fire on the Combat tab. (M&M p.36)
    await dropPack(page, sh, CY, 'CyGun Heavy(HPist)(CYB) (Cyberlimb)');
    await expect(holds).toHaveText('Holds 3 / 10 ECU');
    const guns = () => page.evaluate(n => game.actors.getName(n).items.filter(i => i.type === 'firearm').map(i => [i.system.category, i.system.ammunition]), ATK);
    await expect.poll(guns, { timeout: 20_000 }).toEqual([['HPist', '10(m)']]);

    // Eyes: two options fill .4 of the free .5; loose they cost .4 Essence, inside nothing.
    const eyes = await give(page, CY, 'Eyes, Cyber Replacement'), es = await sheet(page, eyes);
    await page.waitForTimeout(500);
    const before = (await body())[0];
    await dropPack(page, es, CY, 'Eyes, Low-Light'); await dropPack(page, es, CY, 'Eyes, Thermographic');
    await expect(es.locator('.sr-mods-summary', { hasText: /^Holds/ })).toHaveText('Holds 0.4 / 0.5 Essence free');
    expect((await body())[0]).toBe(before);
    await dropPack(page, es, CY, 'Eyes, Low-Light');
    await expect(es.locator('.sr-mods-summary', { hasText: /^Holds/ })).toContainText('0.1 Essence over, charged to the character');
    await expect.poll(async () => Math.round((before - (await body())[0]) * 100) / 100, { timeout: 15_000 }).toBe(0.1);
  });

  test('printed accessories: integral, never counted twice; the marks on the sheet (SR3 pp.276-280, CC pp.116-118)', async ({ janitor, player2 }) => {
    const page = player2.page;
    await mark(janitor.page);
    const rc = name => page.evaluate(async n => { for (const p of ['sr3e-cc-firearms', 'sr3e-sr3-firearms']) { const k = game.packs.get(`The2ndChumming3e.${p}`), e = (await k.getIndex()).find(i => i.name === n); if (e) { const d = await k.getDocument(e._id); return [d.system.recoilMod, d.system.recoilModIntegral, d.system.installed.map(m => m.name)]; } } return null; }, name);
    expect(await rc('Colt Cobra TZ-110')).toEqual([2, 3, ['Gas Vent (Weapon)', 'Folding Stock']]);
    expect(await rc('Sandler TMP')).toEqual([0, 1, expect.anything()]);
    expect((await rc('Ares Thunderer'))[0]).toBe(3);
    expect(await rc('Panther Assault Cannon')).toBeNull();
    expect((await rc('Panther Assault Cannon [Bipod]')).slice(1)).toEqual([2, ['Bipod (Weapon)']]);
    expect((await rc('Panther Assault Cannon [Shoulder Strap Hip-Brace]')).slice(1)).toEqual([1, ['Hip Pad Bracing System (Weapon)']]);
    expect((await rc('Colt M22A2'))[2]).toEqual(['Gas Vent (Weapon)']);
    expect((await rc('Ballista Mis. Launcher'))[2]).toEqual([]);

    const cru = await give(page, GUNS, 'Ares Crusader', ATK, { 'system.loadedRounds': 40 }), cs = await sheet(page, cru);
    await expect(row(cs, 'Gas Vent').locator('.sr-mod-integral')).toBeVisible();
    await expect(row(cs, 'Gas Vent').locator('.sr-mod-changes')).toHaveText('(RC +2)');
    await expect(cs.locator('.sr-mod-chip', { hasText: /^RC/ })).toHaveCount(0);
    await fireAndForget(page, `await game.actors.getName(${JSON.stringify(ATK)}).items.get(${JSON.stringify(cru)}).rollWeapon();`);
    await selectTarget(page, DEF);
    const d = page.locator('.application.dialog').filter({ has: page.locator('input[name="sr-fire-mode"]') }).first();
    await d.waitFor({ state: 'visible' });
    await expect(d.locator('#sr-weapon-comp'), 'the printed figure once').toHaveValue('2');
    await closeDialogs(page);

    const sm3 = await sheet(page, await give(page, GUNS, 'Ranger Arms SM-3'));
    expect(await sm3.locator('.sr-mod-mount').allTextContents()).toEqual(['Barrel', 'Barrel']);
    await notes(page);
    await dropPack(page, sm3, GEAR, 'Sound Suppresser (Weapon)');
    expect(await warned(page)).toMatch(/barrel mount already holds Gas Vent/i);
    await notes(page);
    await dropPack(page, sm3, GEAR, 'Fore Grip (Weapon)');
    expect(await warned(page)).toMatch(/CC p\.34/);

    const tz = await sheet(page, await give(page, GUNS, 'Colt Cobra TZ-115'));
    await notes(page);
    await row(tz, 'Laser Sight').locator('.sr-mod-out').click();
    await expect.poll(() => itemNames(page, ATK), { timeout: 15_000 }).toContain('Laser Sight (Weapon)');
    expect(await warned(page)).toMatch(/laser-sight flag still includes it/);

    // Marks: a limb's mod, a weapon mod's mount.
    await give(page, GEAR, 'Silencer (Weapon)');
    await give(page, ['sr3e-mm-cyberware'], 'Smartlink II (Cyberlimb)'); await give(page, ['sr3e-mm-cyberware'], 'Smartlink II');
    const rows = tab => page.evaluate(async ({ n, tab }) => { const a = game.actors.getName(n); a.sheet._activeTab = tab; await a.sheet.render({ force: true }); return [...a.sheet.element.querySelectorAll(`.tab[data-tab="${tab}"] .item-row`)].map(r => r.textContent.replace(/\s+/g, ' ').trim()); }, { n: ATK, tab });
    const cyber = (await rows('cyber')).filter(r => /Smartlink II/.test(r));
    expect(cyber.length).toBe(2);
    expect(cyber.filter(r => r.includes('🦾')).length, cyber.join(' | ')).toBe(1);
    const gear = await rows('gear');
    expect(gear.find(r => /Laser Sight/.test(r))).toContain('Top/Under');
    expect(gear.find(r => /Silencer/.test(r))).toContain('Barrel');
  });

  test('what is built into a cyberarm works as if it were loose (SR3 p.303, M&M pp.36, 126)', async ({ janitor, player2 }) => {
    const page = player2.page, gm = janitor.page, CY = ['sr3e-sr3-cyberware', 'sr3e-mm-cyberware'];
    const blades = () => page.evaluate(n => game.actors.getName(n).items.filter(i => i.type === 'melee').map(i => `${i.name}|${i.system.category}`), ATK);
    const arm = await give(page, CY, 'Obvious Cyberarm'), sh = await sheet(page, arm);
    const str = () => page.evaluate(n => game.actors.getName(n).system.attributes.strength.value, ATK);
    const weak = await str();
    await dropPack(page, sh, CY, 'Strength Enhancement'); await expect.poll(str, { timeout: 15_000 }).toBe(weak + 1);
    await dropPack(page, sh, CY, 'Spur (Cyberlimb)');
    await expect.poll(blades, { timeout: 20_000 }).toEqual([expect.stringMatching(/^Spur.*\|CYB$/)]);
    const combatTab = () => page.evaluate(async n => { const a = game.actors.getName(n); a.sheet._activeTab = 'weapons'; await a.sheet.render({ force: true }); return a.sheet.element.querySelector('.tab[data-tab="weapons"]').textContent.replace(/\s+/g, ' '); }, ATK);
    expect(await combatTab()).not.toMatch(/built into Obvious Cyberarm/);
    // Its entry deleted by hand: offered back, by the arm's name, and one click arms it.
    await page.evaluate(n => game.actors.getName(n).items.find(i => i.type === 'melee').delete(), ATK);
    await expect.poll(combatTab, { timeout: 15_000 }).toMatch(/built into Obvious Cyberarm/);
    await page.evaluate(n => [...game.actors.getName(n).sheet.element.querySelectorAll('.tab[data-tab="weapons"] .item-row')].find(r => /built into Obvious Cyberarm/.test(r.textContent)).querySelector('button, [data-action]').click(), ATK);
    await expect.poll(async () => (await blades()).length, { timeout: 15_000 }).toBe(1);
    // Out of the arm and back.
    await page.evaluate(n => game.actors.getName(n).sheet.close(), ATK);
    await row(sh, 'Spur').locator('.sr-mod-out').click();
    await expect.poll(() => itemNames(page, ATK), { timeout: 15_000 }).toContain('Spur (Cyberlimb)');
    await page.waitForTimeout(1500);
    expect((await blades()).length, 'the loose one has its own, and only that').toBe(1);
    await drop(page, sh, await page.evaluate(n => game.actors.getName(n).items.find(i => i.type === 'cyberware' && /^Spur/.test(i.name)).uuid, ATK));
    await expect(row(sh, 'Spur')).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(1500);
    expect((await blades()).length).toBe(1);

    // Stress: named by its place, and kept on the built-in alone.
    await dropPack(page, sh, CY, 'Smartlink (Internal)');
    await gm.waitForTimeout(500);
    await fireAndForget(gm, `await game.sr3e.SR3EStress.open(game.actors.getName(${JSON.stringify(ATK)}));`);
    const st = titled(gm, /Apply Stress/);
    await st.waitFor({ state: 'visible', timeout: 15_000 });
    const opt = st.locator('#sr-stress-target option', { hasText: 'Smartlink (Internal) (in Obvious Cyberarm)' });
    await st.locator('#sr-stress-target').selectOption(await opt.getAttribute('value'));
    await st.locator('#sr-stress-source').selectOption('fixed'); await st.locator('#sr-stress-points').fill('2');
    await st.getByRole('button', { name: /^apply$/i }).click();
    const stress = () => page.evaluate(({ n, id }) => { const i = game.actors.getName(n).items.get(id); return [i.system.stress ?? 0, i.system.installed.find(m => /^Smartlink/.test(m.name)).system.stress]; }, { n: ATK, id: arm });
    await expect.poll(stress, { timeout: 15_000 }).toEqual([0, 2]);
    await expect(gm.locator(CHAT_LOG)).toContainText('Smartlink (Internal) (in Obvious Cyberarm)');

    // The Concealment view, and the rig in a skull.
    const hand = await give(page, CY, '/^Obvious Cyber ?Hand/i'); await dropPack(page, await sheet(page, hand), CY, 'Datajack');
    const seen = () => gm.evaluate(n => game.sr3e.SR3EConcealment.rowsFor(game.actors.getName(n)).map(r => `${r.name}|${r.note ?? ''}`).join('\n'), ATK);
    await expect.poll(seen, { timeout: 15_000 }).toMatch(/Datajack \(in Obvious.*\)\|.*Built into/);
    const store = (id, on) => page.evaluate(({ n, id, on }) => game.actors.getName(n).items.get(id).setFlag('The2ndChumming3e', 'stored', on), { n: ATK, id, on });
    await store(hand, true);
    await expect.poll(seen, { timeout: 15_000 }).not.toMatch(/Datajack/);
    const skull = await give(page, CY, 'Obvious Cyberskull'); await dropPack(page, await sheet(page, skull), CY, 'Vehicle Control Rig');
    expect(await page.evaluate(async n => (await import('/systems/The2ndChumming3e/scripts/data/cyber-capacity.mjs')).CyberCapacity.findVcr(game.actors.getName(n).items)?.hostName, ATK)).toBe('Obvious Cyberskull');

    // Stored, the spur keeps its entry; the arm gone, it goes. The hole is the arm's own cost.
    await store(arm, true); await page.waitForTimeout(1000);
    expect((await blades()).length).toBe(1);
    const hole = () => page.evaluate(n => game.actors.getName(n).system.essenceHole ?? 0, ATK), was = await hole();
    await page.evaluate(({ n, id }) => game.actors.getName(n).items.get(id).delete(), { n: ATK, id: arm });
    await expect.poll(async () => (await blades()).length, { timeout: 15_000 }).toBe(0);
    await expect.poll(async () => Math.round((await hole() - was) * 100) / 100, { timeout: 15_000 }).toBe(1);
  });
});
