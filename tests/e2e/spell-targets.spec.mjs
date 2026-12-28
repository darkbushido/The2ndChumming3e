/**
 * What a spell does to a target that is not simply a person in the open: a ward — LIVE-CHECKS.md §160 (SR3 p.176), someone inside a vehicle —
 * §165 (pp.149-150), a sense learned the long way and a spell with a Threshold — §146 (MitS p.140, SR3 p.183), and Magic Loss — §59, §161 (p.160).
 */
import { readFileSync } from 'node:fs';
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Caster', KEEPER = '__TEST Keeper', FOE = '__TEST Foe', RIDER = '__TEST Fare', RIGGER = '__TEST Rigger', SEDAN = '__TEST Sedan', VAN = '__TEST Van', EMPTY = '__TEST Empty Car';
const PACK = ['Manabolt', 'Powerbolt', 'Flamethrower', 'Fireball', 'Detect Life', 'Mindlink', 'Combat Sense', 'Influence', 'Stunbolt', 'Armor', 'Clairvoyance', 'Fling', 'Clout'];
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 6 }, magic: { base: 6 } };
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
/** The next pool roll on this client shows these faces, then 2s: nothing explodes and nothing is left to chance. */
const forceFaces = (page, faces) => page.evaluate(f => { window.__faces = [...f, ...Array(40).fill(2)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, faces);
const hits = (n, face = 5) => Array(n).fill(face);
const last = (page, sel) => page.locator(`${CHAT_LOG} ${sel}`).last();

test.describe('what a spell is cast at', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [], regions = [];
  const make = async (gm, o) => { const a = await createTestActor(gm, { system: { attributes }, ...o }); created.push(a.id); return a; };
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page, player3.page]) p.setDefaultTimeout(20_000);
    await clearChatAll(gm); await sweepTestActors(gm); created = [];
    regions = await gm.evaluate(() => canvas.scene.regions.map(r => r.id));
    const spells = await gm.evaluate(async want => { const out = []; for (const p of game.packs.filter(x => x.metadata.type === 'Item' && /sr3-spells/.test(x.collection))) for (const d of await p.getDocuments()) {
      const o = d.toObject(); if (want.includes(o.name) && !out.some(s => s.name === o.name)) out.push({ name: o.name, type: 'spell', system: o.system }); } return out; }, PACK);
    expect(spells.map(s => s.name).sort()).toEqual([...PACK].sort());
    await make(gm, { name: MAGE, ownerUserName: 'Player2', x: 1300, y: 1700, system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic' }, items: [{ name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } }, ...spells] });
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    for (const p of [janitor.page, player2.page, player3.page]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; if (window.__uniform) CONFIG.Dice.randomUniform = window.__uniform; delete window.__uniform; }).catch(() => {});
    await closeDialogs(player2.page, player3.page, janitor.page);
    await janitor.page.evaluate(async o => { await canvas.scene.deleteEmbeddedDocuments('Region', canvas.scene.regions.filter(r => !o.includes(r.id)).map(r => r.id)); }, regions);
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  /**
   * Player2's mage casts, showing `faces`. `whom` is a name, or `{ x, y }` for an area. `tn` is what the GM sets. Returns each window's words, the
   * TN the GM's window opened on, the warnings, and the cast card's text.
   */
  const cast = async (gm, page, spell, whom, { force = 6, level = 'M', faces = [], tn = null, sight = null, willing = null, sense = null, fling = null } = {}) => {
    await clearChatAll(gm);
    await page.evaluate(() => { window.__w = []; if (!window.__warned) { window.__warned = true; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w?.push(m); return o.call(this, m, ...r); }; } });
    const out = { order: [], text: {}, gmTN: null };
    await fireAndForget(page, `await game.actors.getName('${MAGE}').items.getName(${JSON.stringify(spell)}).rollSpell();`);
    const d = titled(page, /— Cast /); await d.waitFor();
    await d.locator('#spell-force').fill(String(force));
    if (await d.locator('#spell-damage').isVisible()) await d.locator('#spell-damage').selectOption(level);
    out.text.cast = flat(await d.innerText());
    if (sense) await d.locator('#spell-gmroll').setChecked(sense === 'secret');
    await press(d.getByRole('button', { name: /^next$/i }));
    if (whom?.x) {
      await d.waitFor({ state: 'hidden' });
      const at = await page.evaluate(async c => { for (const w of foundry.applications.instances.values()) if (w.constructor.name === 'UserConfig') await w.close();
        await canvas.animatePan({ ...c, scale: 0.5, duration: 0 }); return canvas.clientCoordinatesFromCanvas(c); }, whom);
      await page.waitForTimeout(500); await page.mouse.move(at.x + 5, at.y + 5, { steps: 4 }); await page.mouse.move(at.x, at.y, { steps: 4 }); await page.mouse.down(); await page.mouse.up();
    } else if (sense) {
      const give = titled(page, /Who gets the sense/i), what = titled(page, /what is detected/i);
      await give.waitFor(); await press(give.locator('footer button, .form-footer button').first());
      if (sense === 'open') { await what.waitFor(); out.text.detected = flat(await what.innerText()); await press(what.getByRole('button', { name: /^next$/i })); }
    } else await selectTarget(page, whom);
    await forceFaces(page, faces);
    const drain = page.locator(`${CHAT_LOG} .sr-drain-btn`);
    const steps = [['sight', titled(page, / inside /), null], ['willing', titled(page, /willing targets\?/i), /^cast$/i], ['tn', titled(page, /: target number/), /^cast$/i], ['gm', titled(gm, /^GM — /), /set target number/i],
      ['secret', titled(gm, /^Secret: /), /roll secretly/i], ['pool', titled(page, /Spell Pool/i), /confirm/i]];
    for (let i = 0; i < 120 && !(await drain.count()); i++) {
      for (const [k, w, ok] of steps) {
        if (out.order.includes(k) || !(await w.isVisible())) continue;
        out.order.push(k); out.text[k] = flat(await w.innerText());
        if (k === 'sight') { await press(w.getByRole('button', { name: sight })); if (/cancel/i.test(String(sight))) { await page.waitForTimeout(1500); out.card = ''; out.cards = await gm.evaluate(() => game.messages.size); return out; } break; }
        if (k === 'willing' && willing !== null) await w.locator('input[name="willing"]').first().setChecked(willing);
        if (k === 'tn' && fling) await w.locator('[name="flingCode"]').fill(fling);
        if (k === 'gm') { out.gmTN = Number(await w.locator('#sr-gm-tn').inputValue()); if (tn) await w.locator('#sr-gm-tn').fill(String(tn)); }
        await press(w.getByRole('button', { name: ok })); break;
      }
      await page.waitForTimeout(200);
    }
    expect(await drain.count(), `${spell} was cast (${out.order})`).toBeGreaterThan(0);
    out.card = flat(await gm.locator(CHAT_LOG).evaluate(e => e.textContent));
    out.warned = (await page.evaluate(() => window.__w)).join(' | ');
    return out;
  };

  test('a ward resists a mana spell with its Force; its owner rolls it, its maker defends it from anywhere (SR3 p.176)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, p3 = player3.page;
    const keeper = await make(gm, { name: KEEPER, ownerUserName: 'Player3', x: 100, y: 100, items: [{ name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } }] });
    const ward = await gm.evaluate(async id => { const w = await game.sr3e.SR3EQuery.asGM('sr3e.ward.place', { casterRef: id, sceneId: game.scenes.active.id, center: { x: 1700, y: 1700 }, force: 5, wardType: 'standard', isPermanent: false, weeks: 2, areaRadius: 2 }); return { id: w.id, name: game.actors.get(w.id).name }; }, keeper.id);
    created.push(ward.id);
    const force = () => gm.evaluate(id => { const w = game.actors.get(id); return w ? [w.system.force, w.system.damage] : 'gone'; }, ward.id);
    const heal = () => gm.evaluate(id => game.actors.get(id).update({ 'system.damage': 0 }), ward.id);
    const resist = async faces => { const b = last(p3, '.sr3e-ward-resist-btn'); await b.waitFor({ state: 'attached' }); await expect(last(page, '.sr3e-ward-resist-btn')).toBeDisabled(); await expect(b).toBeEnabled();
      const said = flat(await b.innerText()); await forceFaces(p3, faces); await press(b); const c = gm.locator(`${CHAT_LOG} .message`, { hasText: `${ward.name} Resists` }).last(); await c.waitFor(); return { said, card: flat(await c.innerText()) }; };

    // 6S at a Force 5 ward: one soak hit stages nothing.
    let r = await cast(gm, page, 'Manabolt', ward.name, { level: 'M', faces: hits(2), tn: 4 });
    expect(await gm.locator(`${CHAT_LOG} .sr-spell-soak-btn`).count(), 'no Attribute to resist with').toBe(0);
    let w = await resist([]);
    expect(w.said).toMatch(/Resists with Force 5 \(SR3 p\.176\)/); expect(w.card).toMatch(/TN 6\b/); expect(w.card).toMatch(/5 dice|5d/i); expect(w.card).toMatch(/6S/); expect(w.card).toMatch(/Force −1 .*recovers in one Combat Turn/);
    expect(await force(), 'offered, not applied').toEqual([5, 0]);
    await press(last(gm, '.sr-assign-damage-btn')); await expect.poll(force).toEqual([4, 1]);
    await heal(); expect(await force(), 'cleared by hand').toEqual([5, 0]);

    r = await cast(gm, page, 'Manabolt', ward.name, { level: 'M', faces: hits(1), tn: 4 });
    // TN 6: a 6 meets it and is done. Four hits take Moderate to nothing.
    w = await resist(hits(4, 6)); expect(w.card).toMatch(/holds — no damage gets through/); expect(await gm.locator(`${CHAT_LOG} .sr-assign-damage-btn`).count()).toBe(0);

    r = await cast(gm, page, 'Manabolt', ward.name, { level: 'D', faces: hits(1), tn: 4 });
    w = await resist([]); expect(w.card).toMatch(/takes Deadly damage — destroyed/);
    await press(last(gm, '.sr-assign-damage-btn')); await expect.poll(async () => { const f = await force(); return f === 'gone' ? 0 : f[0]; }).toBe(0);
    await expect(gm.locator(CHAT_LOG)).toContainText(/destroyed.*destroyed/is);
    await heal();

    // The maker, right across the map, covers it: the prompt gives no range warning, and their dice come off before the ward rolls.
    await fireAndForget(p3, `await game.sr3e.SR3EActor.promptSpellDefenseFor(game.actors.getName('${KEEPER}'));`);
    const decl = titled(p3, /Declare Spell Defense/i); await decl.waitFor(); await decl.locator('#sd-sor').fill('4');
    const row = decl.locator('.sr-target-row', { hasText: ward.name }).first(); expect(await row.innerText()).not.toContain('⚠'); await row.locator('.sd-subject').check(); await press(decl.getByRole('button', { name: /^commit$/i }));
    await expect.poll(() => gm.evaluate(id => game.actors.get(id).system.spellDefensePool, keeper.id)).toBe(4);
    r = await cast(gm, page, 'Manabolt', ward.name, { level: 'M', faces: hits(4), tn: 4 });
    const sd = last(p3, '.sr-spell-defense-btn'); await sd.waitFor({ state: 'attached' }); expect(await gm.locator(`${CHAT_LOG} .sr3e-ward-resist-btn`).count(), 'defence first').toBe(0);
    await press(sd); const dice = titled(p3, /Spell Defense/i); await dice.waitFor(); await dice.locator('#sd-dice').fill('4'); await forceFaces(p3, hits(2, 6)); await press(dice.getByRole('button', { name: /^roll$/i }));
    await expect(gm.locator(CHAT_LOG)).toContainText(/2 defense hits\s*— caster successes 4 → 2/);
    w = await resist([]); expect(w.card, 'two hits left: Moderate to Serious').toMatch(/6S/);

    // A physical spell is not the ward's Force test.
    r = await cast(gm, page, 'Powerbolt', ward.name, { level: 'M', faces: hits(2), tn: 4 });
    expect(await gm.locator(`${CHAT_LOG} .sr3e-ward-resist-btn`).count()).toBe(0);
  });

  test('someone inside a vehicle: the caster says what they see; an area spell states the cover (SR3 pp.149-150)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const st = v => ({ base: v, value: v });
    const rider = await make(gm, { name: RIDER, type: 'npc', x: 1300, y: 2100 });
    const rigger = await make(gm, { name: RIGGER, type: 'npc', x: 1500, y: 2100, items: [{ name: 'Vehicle Control Rig', type: 'cyberware', system: { rating: 2 } }] });
    const foe = await make(gm, { name: FOE, type: 'npc', x: 1700, y: 2100 });
    await gm.evaluate(async id => { const r = game.actors.get(id); await r.update({ 'system.activeVCRItemId': r.items.find(i => i.type === 'cyberware').id }); }, rigger.id);
    const car = (name, x, system) => make(gm, { name, type: 'vehicle', x, y: 1700, system: { vehicleType: 'car', attributes: { body: st(3), armor: st(2) }, ...system } });
    await car(SEDAN, 1800, { passengerActorIds: [rider.id] }); await car(VAN, 1900, { driverActorId: rigger.id, controlMode: 'vcr', attributes: { body: st(4), armor: st(0) } }); await car(EMPTY, 2000, {});
    await car('__TEST Drone', 1400, { vehicleType: 'drone', driverActorId: foe.id });

    let r = await cast(gm, page, 'Powerbolt', RIDER, { sight: /A clear line/ });
    expect(r.text.sight).toContain(SEDAN); const clear = r.gmTN; expect(r.warned).not.toMatch(/line of sight/);
    r = await cast(gm, page, 'Powerbolt', RIDER, { sight: /A limited one/ });
    expect(r.gmTN, '+4 Partial Cover').toBe(clear + 4); expect(r.card).toMatch(/partial cover through the windows \+4/i);
    r = await cast(gm, page, 'Powerbolt', RIDER, { sight: /^No — / });
    expect(r.warned).toMatch(/will not work without a direct line of sight \(SR3 p\.150\)/); expect(r.gmTN).toBe(clear);
    r = await cast(gm, page, 'Powerbolt', RIDER, { sight: /^Cancel$/ }); expect(r.cards).toBe(0);
    r = await cast(gm, page, 'Manabolt', RIGGER, { sight: /^No — / }); expect(r.warned).toMatch(/a mana spell has no effect on a jacked-in rigger the caster cannot see/);
    r = await cast(gm, page, 'Manabolt', RIGGER, { sight: /A clear line/ }); expect(r.warned).not.toMatch(/jacked-in/);
    r = await cast(gm, page, 'Flamethrower', RIDER); expect(r.order, 'an elemental manipulation').not.toContain('sight');
    r = await cast(gm, page, 'Powerbolt', FOE); expect(r.order, 'a drone\'s controller is not aboard it').not.toContain('sight');

    r = await cast(gm, page, 'Fireball', { x: 1950, y: 1750 }, { faces: hits(2) });
    const names = r.card.match(/→ (.*?) \d+ dice vs/)[1].split(', '); expect(names.length, 'nobody twice').toBe(new Set(names).size); expect(names).toEqual(expect.arrayContaining([RIDER, RIGGER, SEDAN, VAN, EMPTY]));
    for (const t of [r.text.gm, r.card]) {
      expect(t).toMatch(/Aboard __TEST Sedan \(Body 3, Armor 2\): .*the higher of the two — 3 — comes off the Power.*half their Combat Pool.*GM's call — nothing is applied/);
      expect(t).toMatch(/Aboard __TEST Van.*\+3 to Damage Resistance TNs and cannot dodge/); expect(t).not.toMatch(/Aboard __TEST Empty/);
    }
  });

  test('Fling and Clout: at a vehicle Power is halved and the Level drops; a person takes them whole; a jumped-in rigger dodges first (SR3 pp.149-150, 197)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page, st = v => ({ base: v, value: v });
    const foe = await make(gm, { name: FOE, type: 'npc', x: 1700, y: 1700, items: [{ name: 'Vest', type: 'armor', system: { ballistic: 4, impact: 2 } }], system: { attributes, combatPoolSpent: 30 } });
    await gm.evaluate(({ id }) => game.actors.get(id).items.getName('Vest').setFlag('The2ndChumming3e', 'worn', true), { id: foe.id });
    const rigger = await make(gm, { name: RIGGER, type: 'npc', withToken: false, items: [{ name: 'Vehicle Control Rig', type: 'cyberware', system: { rating: 2 } }, { name: 'Car', type: 'skill', system: { rating: 4, linkedAttribute: 'reaction' } }] });
    await gm.evaluate(async id => { const r = game.actors.get(id); await r.update({ 'system.activeVCRItemId': r.items.find(i => i.type === 'cyberware').id }); }, rigger.id);
    const car = (name, y, armor, o = {}) => make(gm, { name, type: 'vehicle', x: 1800, y, system: { vehicleType: 'car', attributes: { handling: st(3), body: st(3), armor: st(armor) }, ...o } });
    const light = await car(SEDAN, 1500, 2); await car(VAN, 1700, 8); await car('__TEST Rigged', 1900, 2, { driverActorId: rigger.id, controlMode: 'vcr' });
    const soak = async () => { for (let i = 0; i < 40; i++) { const c = gm.locator(`${CHAT_LOG} .message`, { hasText: /Incoming:/ }).last(); if (await c.count()) return { c, text: flat(await c.innerText()), tn: Number(await c.locator('.sr-soak-tn').inputValue()) };
      await gm.locator(`${CHAT_LOG} .sr-soak-btn:not([disabled]), ${CHAT_LOG} .sr-dodge-declare-btn:not([disabled])`).last().evaluate(e => e.click(), null, { timeout: 1000 }).catch(() => {});
      const d = gm.locator('.application.dialog, dialog[open]').last(); if (await d.count()) await d.locator('button[data-action="confirm"], button[data-action="roll"], button.default, button[autofocus]').last().evaluate(e => e.click(), null, { timeout: 1000 }).catch(() => {}); await gm.waitForTimeout(400); } throw new Error('no soak card'); };
    const take = async s => { await forceFaces(gm, Array(20).fill(1)); await press(s.c.locator('.sr-soak-roll-btn')); const b = last(gm, '.sr-assign-damage-btn'); await b.waitFor({ state: 'attached' }); const said = flat(await b.innerText()), card = flat(await gm.locator(`${CHAT_LOG} .message`).last().innerText()); await press(b); return `${said} ${card}`; };

    let r = await cast(gm, page, 'Fling', SEDAN, { fling: '10S', faces: hits(2), tn: 4 }); console.log('FLING', r.card.slice(-500)); expect(r.card).toMatch(/Vehicle: Power halved, Level down one/); expect(r.card).not.toMatch(/Dodge or take it/);
    let s = await soak(); console.log('SOAK', s.text.slice(0, 600)); expect(s.text).toMatch(/5S/); expect(s.tn, 'Power 5, all of Armor 2').toBe(3); await expect(s.c.locator('.sr-soak-pool, input[type="number"]').first()).toHaveValue('3');
    await take(s); await expect.poll(() => gm.evaluate(id => game.actors.get(id).system.damage.value, light.id)).toBe(6);
    r = await cast(gm, page, 'Fling', VAN, { fling: '10S', faces: hits(2), tn: 4 }); expect(r.card).toMatch(/Power 5 does not exceed Armor 8: no effect/); s = await soak(); expect(s.text).toMatch(/hardened armour deflects it/);
    r = await cast(gm, page, 'Fling', SEDAN, { fling: '10L', faces: hits(1), tn: 4 }); expect(r.card).toMatch(/no effect — a Light spell drops below Light/); expect(await gm.locator(`${CHAT_LOG} .sr-soak-btn, ${CHAT_LOG} .sr-dodge-declare-btn`).count()).toBe(0);
    await gm.evaluate(id => game.actors.get(id).update({ 'system.damage.value': 0 }), light.id);
    r = await cast(gm, page, 'Clout', SEDAN, { force: 6, level: 'S', faces: hits(1), tn: 4 }); console.log('CLOUT', r.card.slice(-400)); expect(r.card).toMatch(/Vehicle: Power halved, Level down one/); s = await soak(); expect(s.text).toMatch(/3M/);
    const said = await take(s); console.log('CLOUTDMG', said.slice(0, 500)); expect(said).toMatch(/Physical/); expect(said).not.toMatch(/Stun/); await expect.poll(() => gm.evaluate(id => game.actors.get(id).system.damage.value, light.id)).toBe(3);
    r = await cast(gm, page, 'Fling', '__TEST Rigged', { fling: '10S', faces: hits(1), tn: 4 }); expect(r.card).toMatch(/Dodge or take it/); s = await soak(); expect(s.text).toMatch(/5M/);

    r = await cast(gm, page, 'Clout', FOE, { force: 6, level: 'M', faces: hits(1), tn: 4 }); expect(r.card).not.toMatch(/halved/); s = await soak(); console.log('MAN', s.text.slice(0, 400)); expect(s.tn, 'Impact 2 off Force 6').toBe(4); await take(s);
    await expect.poll(() => gm.evaluate(id => { const w = canvas.tokens.placeables.find(t => t.document.actorId === id).actor.system.wounds; return [w.stun.value, w.physical.value]; }, foe.id)).toEqual([3, 0]);
    r = await cast(gm, page, 'Fling', FOE, { fling: '10M', faces: hits(1), tn: 4 }); s = await soak(); expect(s.text).toMatch(/10M/); expect(s.tn).toBeGreaterThanOrEqual(8);
  });

  test('a Fireball brought in by the Nullsheen importer is cast like the compendium\'s: a dodge, then a soak (SR3 p.183; LIVE-CHECKS.md §236)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, { name: FOE, type: 'npc', x: 1950, y: 1750 });
    const base = JSON.parse(readFileSync(new URL('../fixtures/nullsheen-full-export.json', import.meta.url), 'utf8')), had = await gm.evaluate(() => game.actors.map(a => a.id));
    await fireAndForget(gm, 'await game.macros.getName(\'Import Nullsheen 3e Character json\').execute();');
    const box = gm.locator('#sr3json'); await box.fill(JSON.stringify({ ...base, street_name: '__TEST Imported Mage', name: '', gear: [], cyberware: [], bioware: [], weapons: [], contacts: [], vehicles: [], magical: true, magicalChoice: 'Full Magician',
      spells: [{ Name: 'Fireball', Class: 'E', Type: 'P', Target: '4(RC)', Range: 'LOS(A)', Duration: 'I', Drain: '+1(DL)', BookPage: 'sr3.197', Rating: 5 }] }));
    await gm.locator('.application.dialog').filter({ has: box }).getByRole('button', { name: /^import/i }).click();
    await expect.poll(() => gm.evaluate(h => game.actors.some(a => !h.includes(a.id) && a.items.getName('Fireball')), had), { timeout: 60_000 }).toBe(true);
    created.push(...await gm.evaluate(async ({ h, n }) => { const mine = game.actors.filter(a => !h.includes(a.id)), o = mine.find(a => a.items.getName('Fireball')).items.getName('Fireball').toObject(), m = game.actors.getName(n);
      await m.items.getName('Fireball').delete(); await m.createEmbeddedDocuments('Item', [o]); return mine.map(a => a.id); }, { h: had, n: MAGE }));
    await page.waitForFunction(n => game.actors.getName(n).items.getName('Fireball')?.system.bookPage?.includes('197') ?? true, MAGE);
    const r = await cast(gm, page, 'Fireball', { x: 1950, y: 1750 }, { faces: hits(3) });
    const buttons = () => gm.evaluate(s => [...document.querySelectorAll(`${s} .message button`)].map(b => `${b.className}: ${b.textContent.trim().replace(/\s+/g, ' ')}`), CHAT_LOG);
    console.log('IMPORTED', r.card.slice(0, 700)); console.log('BUTTONS', JSON.stringify(await buttons()));
    expect(r.card).toContain(FOE); expect((await buttons()).some(b => new RegExp(`${FOE}|dodge|declare`, 'i').test(b)), 'the target may dodge').toBe(true);
  });

  test('Extended Sense and line of sight: the range, the Drain, the GM\'s window (MitS p.140)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, { name: FOE, type: 'npc', x: 1700, y: 1700 });
    const ticks = await gm.evaluate(async m => { const out = {}; for (const n of ['Detect Life', 'Manabolt', 'Mindlink', 'Combat Sense']) { const i = game.actors.getName(m).items.getName(n); await i.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 400));
      out[n] = ['extendedSense', 'senseLOS'].map(k => !!i.sheet.element.querySelector(`input[name="system.${k}"]`)); await i.sheet.close(); } return out; }, MAGE);
    expect(ticks).toEqual({ 'Detect Life': [true, true], Manabolt: [false, false], Mindlink: [true, false], 'Combat Sense': [false, true] });
    const plain = await cast(gm, page, 'Detect Life', null, { force: 4, sense: 'open' });
    expect(plain.text.detected).toMatch(/\b24 m/); expect(plain.order, 'touched').not.toContain('gm');
    await gm.evaluate(m => game.actors.getName(m).items.getName('Detect Life').update({ 'system.extendedSense': true, 'system.senseLOS': true }), MAGE);
    let r = await cast(gm, page, 'Detect Life', null, { force: 4, sense: 'open' });
    expect(r.text.cast).toMatch(/× 10/); expect(r.text.detected).toMatch(/240 m/); expect(r.order).toContain('gm');
    expect(r.card, 'said on a failed cast too').toMatch(/spell fails.*Extended Sense \+ line of sight: Drain Level \+2, \(S\)/);
    await press(last(page, '.sr-drain-btn'));
    await expect(gm.locator(CHAT_LOG)).toContainText(/Drain: S Stun\s*\(formula: \(S\), F=4/); await closeDialogs(page);
    r = await cast(gm, page, 'Detect Life', null, { force: 4, sense: 'secret' });
    expect(r.text.secret).toMatch(/240 m/); await expect(page.locator(CHAT_LOG)).toContainText(/Drain Level \+2/);

  });

  test('Influence needs its Threshold: half the target\'s Willpower, resisted or not (SR3 pp.178, 183)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await make(gm, { name: FOE, type: 'npc', x: 1700, y: 1700 });
    // A permanent spell: the caster first says how many successes go on time; none here.
    const noneOnTime = async () => { const a = last(page, '.sr-setaside-btn'); await a.waitFor({ state: 'attached' }); await press(a); const w = titled(page, /successes on time/); await w.waitFor(); await w.locator('#sa-n').fill('0'); await press(w.getByRole('button', { name: /confirm/i }));
      const c = gm.locator(`${CHAT_LOG} .message`, { hasText: /0 set aside/ }).last(); await c.waitFor(); return flat(await c.innerText()); };
    const resisted = async mine => {
      await cast(gm, page, 'Influence', FOE, { force: 4, faces: hits(4), tn: 4, willing: false }); await noneOnTime();
      const b = last(gm, '.sr-spell-soak-btn'); await b.waitFor({ state: 'attached' }); await press(b);
      const roll = last(gm, '.sr-spell-resist-roll-btn'); await roll.waitFor({ state: 'attached' }); await forceFaces(gm, hits(mine)); await press(roll);
      const c = gm.locator(`${CHAT_LOG} .message`, { hasText: /resists Influence/ }).last(); await c.waitFor(); return flat(await c.innerText());
    };
    let t = await resisted(1);
    expect(t).toMatch(/net 3 successes: Influence takes effect.*SR3 p\.196/); expect(t).toMatch(/Threshold 3 \(half Willpower\)/); expect(await gm.locator(`${CHAT_LOG} .sr-assign-damage-btn`).count(), 'no wound').toBe(0);
    t = await resisted(2); expect(t).toMatch(/fails on .*net 2 is below the Threshold 3/);
    t = await resisted(4); expect(t).toMatch(/no effect/);
    await cast(gm, page, 'Influence', FOE, { force: 4, faces: hits(4), tn: 4, willing: true });
    expect(await noneOnTime()).toMatch(/Threshold 3 \(half Willpower\)/); expect(await gm.locator(`${CHAT_LOG} .sr-spell-soak-btn`).count()).toBe(0);
  });

  test('a Magic Loss check is offered, rolled once by the player, and a 2 always loses (SR3 p.160)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, p3 = player3.page;
    const magic = v => gm.evaluate(({ m, v }) => game.actors.getName(m).update({ 'system.attributes.magic.base': v }), { m: MAGE, v });
    const base = () => gm.evaluate(m => game.actors.getName(m).system.attributes.magic.base, MAGE);
    const two = (a, b) => page.evaluate(f => { window.__uniform ??= CONFIG.Dice.randomUniform; const q = [...f]; CONFIG.Dice.randomUniform = () => q.length ? 1 - (q.shift() - 0.5) / 6 : window.__uniform(); }, [a, b]);
    const rolls = () => gm.evaluate(() => game.messages.contents.filter(m => /Magic loss check/.test(m.flavor)).map(m => m.flavor));
    const offer = async key => {
      await clearChatAll(gm);
      await fireAndForget(page, `await game.sr3e.SR3EInitiation.offerMagicLossCheck(game.actors.getName('${MAGE}'));`);
      const d = titled(page, /Magic Loss check/); await d.waitFor(); await d.locator('#ml-key').selectOption(key); await press(d.getByRole('button', { name: /post the card/i })); await last(page, '.sr-magicloss-btn').waitFor({ state: 'attached' });
    };
    for (const [key, words] of [['stimulants', /drug abuse/], ['stimpatch', /stimpatch overuse/], ['totem', /straying from the totem/], ['disruption', /disrupted in astral combat/]]) {
      await offer(key); await expect(last(gm, '.sr-magicloss-btn')).toContainText(words); expect(await rolls(), 'nothing rolled').toEqual([]);
    }
    await expect(last(p3, '.sr-magicloss-btn')).toBeDisabled(); await expect(last(page, '.sr-magicloss-btn')).toBeEnabled();
    // Magic 6 against a 7: kept. Pressed twice, rolled once.
    await two(3, 4); await last(page, '.sr-magicloss-btn').evaluate(e => { e.click(); e.click(); });
    await expect.poll(rolls).toHaveLength(1); expect((await rolls())[0]).toMatch(/2D6 7 vs Magic 6/); expect((await rolls())[0]).not.toMatch(/a point is lost/); expect(await base()).toBe(6);
    // Magic 1: a 3 is safe, a 2 is not.
    await magic(1); await offer('totem'); await two(1, 2); await press(last(page, '.sr-magicloss-btn')); await expect.poll(rolls).toHaveLength(1); expect((await rolls())[0]).toMatch(/2D6 3 vs Magic 1/); expect((await rolls())[0]).not.toMatch(/a point is lost/);
    await magic(3); await offer('totem'); await two(1, 1); await press(last(page, '.sr-magicloss-btn'));
    const lose = titled(page, /Lose a Magic point/); await lose.waitFor(); expect((await rolls())[0]).toMatch(/2D6 2 vs Magic 3.*a point is lost/); expect(await base(), 'not until they say so').toBe(3);
    await lose.locator('#geas-take').uncheck(); await press(lose.getByRole('button', { name: /lose the point/i })); await expect.poll(base).toBe(2);
    await magic(1); await offer('totem'); await two(1, 1); await press(last(page, '.sr-magicloss-btn')); await lose.waitFor(); expect((await rolls())[0]).toMatch(/2D6 2 vs Magic 1.*a point is lost/); await closeDialogs(page);
    // No Magic, no check.
    await magic(0); await page.evaluate(() => { window.__w = []; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(m); return o.call(this, m, ...r); }; });
    await fireAndForget(page, `await game.sr3e.SR3EInitiation.offerMagicLossCheck(game.actors.getName('${MAGE}'));`); await expect.poll(() => page.evaluate(() => window.__w.join())).toMatch(/no Magic to lose/); expect(await titled(page, /Magic Loss check/).count()).toBe(0);
    // A banishing lost down to nothing offers it too.
    await magic(2); const spirit = await make(gm, { name: FOE, type: 'npc', x: 1700, y: 1700 }); await clearChatAll(gm);
    await gm.evaluate(async ({ m, s }) => { const A = game.sr3e.SR3EActor; await ChatMessage.create({ content: await A._banishOutcomeHtml({ banisherActorId: game.actors.getName(m).id, spiritActorId: s, spiritForce: 4, effectiveMagic: 2, banisherHits: 0 }, { successes: 2 }) }); }, { m: MAGE, s: spirit.id });
    await expect(last(page, '.sr-magicloss-btn')).toContainText(/disrupted in astral combat \(SR3 p\.176\)/); await expect(last(page, '.sr-magicloss-btn')).toBeEnabled(); await expect(last(p3, '.sr-magicloss-btn')).toBeDisabled();
  });

  test('a mana spell at a bonded focus: listed, resisted with its Force, and the loss written by hand (SR3 p.176)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, p3 = player3.page;
    const focus = (name, focusKind, focusForce, bonded = true) => ({ name, type: 'gear', system: { focusKind, focusForce, focusActive: true }, flags: { The2ndChumming3e: { bonded } } });
    const keeper = await make(gm, { name: KEEPER, ownerUserName: 'Player3', x: 1700, y: 1700, items: [{ name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } },
      focus('Power Rod', 'power', 4), focus('Loose Rod', 'power', 2, false)] });
    const rod = () => gm.evaluate(id => { const s = game.actors.get(id).items.getName('Power Rod').system; return [s.focusForceLoss, s.focusDestroyed, s.focusActive]; }, keeper.id);
    const list = async spell => { await fireAndForget(page, `await game.actors.getName('${MAGE}').items.getName('${spell}').rollSpell();`); const d = titled(page, /— Cast /); await d.waitFor(); await press(d.getByRole('button', { name: /^next$/i }));
      const t = titled(page, /Select Target/i); await t.waitFor(); const s = flat(await t.innerText()); await closeDialogs(page); return s; };
    const named = await list('Manabolt'); expect(named).toMatch(/Foci \(astral objects.*Power Rod Force 4 — __TEST Keeper/); expect(named).not.toContain('Loose Rod');
    expect(await list('Powerbolt'), 'a physical spell').not.toContain('Power Rod');
    const hit = async (level, faces) => { const r = await cast(gm, page, 'Manabolt', 'Power Rod', { level, faces: hits(1), tn: 4 }); const b = last(p3, '.sr3e-focus-resist-btn'); await expect(gm.locator(CHAT_LOG), `resist offered (${r.order}): ${r.card}`).toContainText('Resists with Force');
      await expect(last(page, '.sr3e-focus-resist-btn')).toBeDisabled(); await expect(b).toContainText(/Resists with Force \d \(SR3 p\.176\)/); await forceFaces(p3, faces); await press(b);
      const c = gm.locator(`${CHAT_LOG} .message`, { hasText: /Power Rod resists Manabolt/ }).last(); await c.waitFor(); return { r, card: flat(await c.innerText()) }; };
    // Cancel means cancel, in both windows: nobody is cast at and nothing is posted.
    await clearChatAll(gm);
    for (const upTo of ['target', 'pool']) {
      await fireAndForget(page, `await game.actors.getName('${MAGE}').items.getName('Manabolt').rollSpell();`); const d = titled(page, /— Cast /); await d.waitFor(); await press(d.getByRole('button', { name: /^next$/i }));
      const t = titled(page, /Select Target/i); await t.waitFor();
      if (upTo === 'target') { await press(t.getByRole('button', { name: /^cancel$/i })); await page.waitForTimeout(1500); expect(await titled(page, /willing targets|Spell Pool/i).count(), 'nobody is cast at').toBe(0); continue; }
      await selectTarget(page, KEEPER); const w = titled(page, /willing targets/i), g = titled(gm, /^GM — /), p = titled(page, /Spell Pool/i);
      await w.waitFor(); await press(w.getByRole('button', { name: /^cast$/i })); await g.waitFor(); await press(g.getByRole('button', { name: /set target number/i })); await p.waitFor(); await press(p.getByRole('button', { name: /^cancel$/i })); await page.waitForTimeout(1500);
    }
    expect(await gm.evaluate(() => game.messages.contents.filter(m => /sr-drain-btn/.test(m.content)).length)).toBe(0);

    let h = await hit('M', []);
    expect(h.r.order, 'an object: its table').toContain('tn'); expect(h.r.text.tn).toMatch(/3.*5.*8.*10/); expect(h.card).toMatch(/4 dice vs TN 6/); expect(h.card).toMatch(/Force −1 .*recovers in one Combat Turn/);
    expect(await rod(), 'nothing written yet').toEqual([0, false, true]);
    await expect(last(page, '.sr3e-focus-strike-btn')).toBeDisabled(); await press(last(p3, '.sr3e-focus-strike-btn')); await expect.poll(rod).toEqual([1, false, true]);
    const block = () => gm.evaluate(id => game.sr3e.SR3EFoci.blockHtml(game.actors.get(id)), keeper.id); expect(await block()).toMatch(/Force 3\/4 \(hit by a spell/);
    h = await hit('S', hits(1, 6)); expect(h.card).toMatch(/3 dice vs TN 6/); await press(last(p3, '.sr3e-focus-strike-btn')); await expect.poll(rod, 'they add').toEqual([2, false, true]);
    // A new fight's first turn gives it back.
    const fight = await gm.evaluate(async id => { const c = await Combat.create({ active: true }), t = game.scenes.active.tokens.find(x => x.actorId === id); await c.createEmbeddedDocuments('Combatant', [{ tokenId: t.id, actorId: id, sceneId: game.scenes.active.id, initiative: 9 }]); await c.startCombat(); return c.id; }, keeper.id);
    try {
      const turn = () => gm.evaluate(async id => { await game.combats.get(id).nextRound(); }, fight);
      await turn(); await expect.poll(rod, 'back').toEqual([0, false, true]);
      h = await hit('L', []); await press(last(p3, '.sr3e-focus-strike-btn')); await expect.poll(rod).toEqual([1, false, true]); await turn(); await expect.poll(rod, 'a turn untouched').toEqual([0, false, true]);
    } finally { await gm.evaluate(id => game.combats.get(id)?.delete(), fight); }
    h = await hit('L', hits(4, 6)); expect(h.card).toMatch(/holds — no damage gets through/); expect(await gm.locator(`${CHAT_LOG} .sr3e-focus-strike-btn`).count()).toBe(0);
    h = await hit('D', []); await expect(last(p3, '.sr3e-focus-strike-btn')).toContainText(/Destroy Power Rod's enchantment/); await press(last(p3, '.sr3e-focus-strike-btn')); await expect.poll(async () => (await rod()).slice(1)).toEqual([true, false]);
    expect(await block()).toMatch(/enchantment was destroyed/); expect(await list('Manabolt')).not.toContain('Power Rod');
  });

  test('Deadly Stun to an astral form, and a stimpatch day: a Magic Loss check is offered (SR3 p.176, MitS p.31)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, p3 = player3.page;
    const keeper = await make(gm, { name: KEEPER, ownerUserName: 'Player3', x: 1700, y: 1700, system: { attributes, astralMode: 'astral' } });
    const mode = m => gm.evaluate(({ id, m }) => game.actors.get(id).update({ 'system.astralMode': m }), { id: keeper.id, m });
    const soak = async (stagedLevel, isStun) => { await clearChatAll(gm); await gm.evaluate(({ id, p }) => game.sr3e.SR3EActor.postAstralSoakCard(id, p), { id: keeper.id, p: { stagedPower: 8, stagedLevel, isStun, winnerCha: 8 } });
      const b = last(p3, '.sr-astral-soak-roll-btn'); await b.waitFor({ state: 'attached' }); await forceFaces(p3, []); await press(b); await last(p3, '.sr-assign-damage-btn').waitFor({ state: 'attached' }); return p3.locator(`${CHAT_LOG} .sr-magicloss-btn`).count(); };
    expect(await soak('D', true)).toBe(1); await expect(gm.locator(CHAT_LOG)).toContainText(/astral form takes Deadly Stun and is disrupted.*check for Magic Loss \(SR3 p\.176\)/);
    await expect(last(p3, '.sr-magicloss-btn')).toBeEnabled(); await expect(last(page, '.sr-magicloss-btn')).toBeDisabled(); expect(await gm.evaluate(() => game.messages.contents.filter(m => /Magic loss check/.test(m.flavor)).length), 'not rolled for them').toBe(0);
    expect(await soak('S', true), 'Serious').toBe(0); expect(await soak('D', false), 'Physical').toBe(0);
    await mode('dual'); expect(await soak('D', true), 'only perceiving').toBe(0);
    const bolt = async () => { await cast(gm, page, 'Stunbolt', KEEPER, { level: 'D', faces: hits(1), tn: 4 }); await press(last(p3, '.sr-spell-soak-btn')); const b = last(p3, '.sr-spell-resist-roll-btn'); await b.waitFor({ state: 'attached' }); await forceFaces(p3, []); await press(b); await last(p3, '.sr-assign-damage-btn').waitFor({ state: 'attached' }); return p3.locator(`${CHAT_LOG} .sr-magicloss-btn`).count(); };
    await mode('astral'); expect(await bolt(), 'a mana spell').toBe(1);
    await gm.evaluate(id => game.actors.get(id).update({ 'system.attributes.magic.base': 0 }), keeper.id); expect(await bolt(), 'no Magic to lose').toBe(0);

    const day = async (text, faces) => { await clearChatAll(gm); await fireAndForget(page, `await game.sr3e.SR3EInitiation.stimpatchDay(game.actors.getName('${MAGE}'));`); const d = titled(page, /Stimpatch day/); await d.waitFor(); await d.locator('#sp-ratings').fill(text); await forceFaces(page, faces); await press(d.getByRole('button', { name: /Roll the Magic Test/ }));
      const c = page.locator(`${CHAT_LOG} .message`, { hasText: /stimpatch day, Magic Test vs/ }).last(); await c.waitFor(); return flat(await c.innerText()); };
    expect(await day('4, 6', [])).toMatch(/2 stimpatches, total rating 10: 0 successes \(TN 10\).*Magic Loss check — stimpatch overuse \(MitS p\.31\)/);
    expect(await day('2 2', hits(1))).toMatch(/1 success \(TN 4\)\. The body shrugs it off — no check/);
    await page.evaluate(() => { window.__w = []; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(m); return o.call(this, m, ...r); }; });
    expect(await day('5', [])).toMatch(/total rating 5/); expect(await page.evaluate(() => window.__w.join())).toMatch(/one stimpatch in a day calls for no test/);
  });

  test('sustaining: what offers it, damage asks to keep it, and one too many is only a warning (SR3 pp.178, 180-181)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, p3 = player3.page;
    await make(gm, { name: FOE, type: 'npc', x: 1700, y: 1700 });
    await cast(gm, page, 'Manabolt', FOE, { faces: hits(1), tn: 4 }); expect(await gm.locator(`${CHAT_LOG} .sr-sustain-btn`).count(), 'Instant').toBe(0);
    await gm.evaluate(m => { const a = game.actors.getName(m); return a.items.find(i => i.type === 'skill' && i.name === 'Sorcery').update({ 'system.rating': 1 }); }, MAGE);
    for (const n of [1, 2]) {
      await cast(gm, page, 'Armor', MAGE, { force: 4, faces: hits(1), tn: 2 }); const b = last(page, '.sr-sustain-btn'); await expect(b).toBeEnabled(); await expect(last(p3, '.sr-sustain-btn'), 'not another player\'s').toBeDisabled();
      await press(b); await expect.poll(() => gm.evaluate(m => game.actors.getName(m).system.sustainedSpells.length, MAGE)).toBe(n);
      const over = /sustaining more spells than/.test((await page.evaluate(() => window.__w)).join()); expect(over, `${n} with Sorcery 1`).toBe(n > 1);
    }
    await clearChatAll(gm); await gm.evaluate(m => game.actors.getName(m).update({ 'system.wounds.stun.value': 2 }), MAGE);
    const keep = last(page, '.sr-sustain-check-btn'); await keep.waitFor({ state: 'attached' }); await expect(keep).toBeEnabled(); await expect(last(p3, '.sr-sustain-check-btn')).toBeDisabled(); expect(await page.locator(`${CHAT_LOG} .sr-sustain-check-btn`).count(), 'one a spell').toBe(2);
    await press(keep); await expect(gm.locator(CHAT_LOG)).toContainText(/keeps Armor sustained — Sorcery vs Force 4/); expect(await gm.evaluate(m => game.actors.getName(m).system.sustainedSpells.length, MAGE), 'nothing drops by itself').toBe(2);
    await gm.evaluate(async m => { const a = game.actors.getName(m); await a.update({ 'system.sustainedSpells': [], 'system.wounds.stun.value': 0 }); await a.items.find(i => i.name === 'Sorcery').update({ 'system.rating': 6 }); }, MAGE);

    // A limited spell at Force 8, Magic 6: off the Drain it drains as Force 6 and still hits as 8; off the cost it drains as 8.
    const limited = async side => { await gm.evaluate(({ m, side }) => game.actors.getName(m).items.getName('Manabolt').update({ 'system.limitExclusive': side }), { m: MAGE, side }); await cast(gm, page, 'Manabolt', FOE, { force: 8, faces: hits(1), tn: 4 });
      await press(last(gm, '.sr-spell-soak-btn')); const r = last(gm, '.sr-spell-resist-roll-btn'); await r.waitFor({ state: 'attached' }); const resist = Number(await last(gm, '.sr-soak-tn').inputValue());
      await press(last(page, '.sr-drain-btn')); const t = last(page, '.sr-drain-tn'); await t.waitFor({ state: 'attached' }); return { resist, tn: Number(await t.inputValue()), card: flat(await page.locator(`${CHAT_LOG} .message`, { has: page.locator('.sr-drain-tn') }).last().innerText()) }; };
    let l = await limited('drain'); expect([l.resist, l.tn]).toEqual([8, 3]); expect(l.card).toMatch(/Stun \(formula: \(DL\), F=6/);
    l = await limited('cost'); expect([l.resist, l.tn]).toEqual([8, 4]); expect(l.card).toMatch(/Physical \(formula: \(DL\), F=8/);
  });

  test('a buff over an area ticks each friend; a detection spell rolled openly ends in what is sensed (SR3 pp.182-183, 191)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const PAL = '__TEST Pal', FRIEND = '__TEST Friendly', LURK = '__TEST Lurker';
    await make(gm, { name: PAL, ownerUserName: 'Player3', x: 1400, y: 1700 });
    const friend = await make(gm, { name: FRIEND, type: 'npc', x: 1500, y: 1700 }), foe = await make(gm, { name: FOE, type: 'npc', x: 1600, y: 1700 }), lurk = await make(gm, { name: LURK, type: 'npc', x: 1700, y: 1700 });
    await gm.evaluate(async ({ m, f, e, l }) => { const T = game.scenes.active.tokens; await T.get(f).update({ disposition: 1 }); await T.get(e).update({ disposition: -1 }); await T.get(l).update({ disposition: -1, hidden: true });
      await game.actors.getName(m).createEmbeddedDocuments('Item', [{ name: 'Mass Calm', type: 'spell', system: { category: 'Illusion', type: 'Mana', target: '4', range: 'LOS (A)', drain: '(F/2)M', duration: 'Sustained', force: 6 } }]); }, { m: MAGE, f: friend.tokenId, e: foe.tokenId, l: lurk.tokenId });
    // What the willing window has ticked, read as it opens.
    await page.evaluate(() => { window.__ticks = null; window.__watch ??= setInterval(() => { const b = [...document.querySelectorAll('input[name="willing"]')]; if (b.length) window.__ticks = Object.fromEntries(b.map(e => [e.closest('label').textContent.replace(/\s+/g, ' ').trim(), e.checked])); }, 60); });
    try {
      let r = await cast(gm, page, 'Mass Calm', { x: 1450, y: 1750 }, { faces: hits(2), tn: 4 });
      const ticks = await page.evaluate(() => window.__ticks), of = n => Object.entries(ticks).find(([k]) => k.startsWith(n))?.[1];
      expect([of(MAGE), of(PAL), of(FRIEND), of(FOE)]).toEqual([true, true, true, false]);
      const asked = await gm.locator(`${CHAT_LOG} .sr-spell-soak-btn`).allInnerTexts(); expect(asked.some(t => t.includes(FOE))).toBe(true); expect(asked.some(t => t.includes(MAGE) || t.includes(PAL) || t.includes(FRIEND)), 'no friend resists').toBe(false);

      r = await cast(gm, page, 'Detect Life', null, { force: 4, sense: 'open', faces: hits(3) });
      expect(r.text.detected).toContain(FOE); expect(r.text.detected, 'a hidden token is not named').not.toContain(LURK); expect(r.card).toMatch(/reaches 24 m/); expect(r.card).toMatch(/🔎 __TEST Friendly/);
      const b = gm.locator(`${CHAT_LOG} .sr-spell-soak-btn`, { hasText: FOE }).last(); await b.waitFor({ state: 'attached' }); await press(b); const roll = last(gm, '.sr-spell-resist-roll-btn'); await roll.waitFor({ state: 'attached' }); await forceFaces(gm, hits(1)); await press(roll);
      const c = gm.locator(`${CHAT_LOG} .message`, { hasText: /resists Detect Life/ }).last(); await c.waitFor(); expect(flat(await c.innerText())).toMatch(/🔎 __TEST Foe \(2 successes\)/); expect(await gm.locator(`${CHAT_LOG} .sr-assign-damage-btn`).count(), 'no wound').toBe(0);

      r = await cast(gm, page, 'Clairvoyance', null, { force: 4, sense: 'secret' });
      await expect(gm.locator(CHAT_LOG)).toContainText(/vs TN \d+/); expect(await gm.locator(`${CHAT_LOG} .sr-detect-reveal-btn`).count()).toBeGreaterThan(0);
      const rev = last(gm, '.sr-detect-reveal-btn'), w = titled(gm, /^Reveal/); await press(rev); await w.waitFor(); await press(w.getByRole('button', { name: /cancel/i })); await expect(rev, 'Cancel leaves it').toBeEnabled();
      await press(rev); await w.waitFor(); await w.locator('[name="words"]').fill('A locked room.'); await press(w.getByRole('button', { name: /^post$/i })); await expect(page.locator(CHAT_LOG)).toContainText('A locked room.'); await expect(rev, 'spent').toBeDisabled();
      await fireAndForget(page, `await game.actors.getName('${MAGE}').items.getName('Combat Sense').rollSpell();`); const d = titled(page, /— Cast /); await d.waitFor(); expect(await d.locator('#spell-gmroll').isVisible().catch(() => false), 'Combat Sense is never secret').toBe(false); await closeDialogs(page);
    } finally { await page.evaluate(() => { clearInterval(window.__watch); delete window.__watch; }); }
  });
});
