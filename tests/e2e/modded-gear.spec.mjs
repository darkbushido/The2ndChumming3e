/**
 * Mods on the real sheets and in the shot they change — TESTING.md §77, §77b-§77e (TODO 276, 277; SR3 pp.110, 277, 280; CC pp.51-54, 79) —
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
      items: [skill('Pistols'), skill('Assault Rifles'), skill('Submachine Guns'), skill('Pistols B/R')] })).id);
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
});
