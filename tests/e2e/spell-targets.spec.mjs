/**
 * What a spell does to a target that is not simply a person in the open: a ward — TESTING.md §160 (SR3 p.176), someone inside a vehicle —
 * §165 (pp.149-150), a sense learned the long way and a spell with a Threshold — §146 (MitS p.140, SR3 p.183), and Magic Loss — §59, §161 (p.160).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Caster', KEEPER = '__TEST Keeper', FOE = '__TEST Foe', RIDER = '__TEST Fare', RIGGER = '__TEST Rigger', SEDAN = '__TEST Sedan', VAN = '__TEST Van', EMPTY = '__TEST Empty Car';
const PACK = ['Manabolt', 'Powerbolt', 'Flamethrower', 'Fireball', 'Detect Life', 'Mindlink', 'Combat Sense', 'Influence'];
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
  const cast = async (gm, page, spell, whom, { force = 6, level = 'M', faces = [], tn = null, sight = null, willing = null, sense = null } = {}) => {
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
});
