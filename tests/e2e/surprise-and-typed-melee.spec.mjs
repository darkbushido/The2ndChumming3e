/**
 * What §§243-245 still lacked — LIVE-CHECKS.md: surprise on the melee card, in the dodge window, from a vehicle's gun and a spell, and the GM
 * window's sides and "action passed" (SR3 p.109); a two-corner melee roll with typed dice cancelled (TODO 439); the rest of the page tooltips (TODO 438).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, selectTarget, arrangeActor } from './foundry.mjs';
import { ATTACKER, DEFENDER, createFighters } from './melee-actors.mjs';

const HERO = '__TEST Ambusher', PAL = '__TEST Caught', VAN = '__TEST Ambush Van';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const skill = (name, rating, linkedAttribute = 'quickness', more = {}) => ({ name, type: 'skill', system: { rating, linkedAttribute, category: '', ...more } });
const attributes = { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 4 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };

test.describe('surprise and cancelled melee', () => {
  test.describe.configure({ timeout: 240_000 });
  let gm, page, p3, created = [], combatId = null, was;
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    gm = janitor.page; page = player2.page; p3 = player3.page; for (const p of [gm, page, p3]) p.setDefaultTimeout(15_000);
    await closeDialogs(page, p3, gm); await clearChatAll(gm); await sweepTestActors(gm); created = []; combatId = null;
    was = await gm.evaluate(async s => { const o = { gmApprovesTN: game.settings.get(s, 'gmApprovesTN'), matrixRuleset: game.settings.get(s, 'matrixRuleset') }; await game.settings.set(s, 'gmApprovesTN', 'off'); return o; }, SYSTEM);
  });
  test.afterEach(async () => {
    for (const p of [gm, page, p3]) await p.evaluate(s => game.settings.set(s, 'physicalDice', false), SYSTEM).catch(() => {});
    await closeDialogs(page, p3, gm);
    await gm.evaluate(async ({ s, was, c, ids }) => { for (const [k, v] of Object.entries(was)) if (game.settings.get(s, k) !== v) await game.settings.set(s, k, v); await game.combats.get(c)?.delete(); for (const i of ids) await game.actors.get(i)?.sheet?.close({ animate: false }); }, { s: SYSTEM, was, c: combatId, ids: created });
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const make = async o => { const a = await createTestActor(gm, { ownerUserName: null, system: { attributes }, ...o }); created.push(a.id); return a.id; };
  const last = (p, re) => p.locator(`${CHAT_LOG} .message`, { hasText: re }).last();
  /** A started fight between two linked tokens; `hits` = [a, b] successes, sides A and B. */
  const fight = async (a, b, hits) => {
    combatId = await gm.evaluate(async ({ a, b, hits }) => { const sc = canvas.scene, toks = [a, b].map(i => sc.tokens.find(t => t.actorId === i)); await toks[0].update({ disposition: 1 }); await toks[1].update({ disposition: -1 });
      const c = await Combat.create({ scene: sc.id, active: true }); await c.createEmbeddedDocuments('Combatant', toks.map((t, i) => ({ actorId: t.actorId, tokenId: t.id, sceneId: sc.id, initiative: 20 - i }))); await c.startCombat();
      for (const [i, id] of [a, b].entries()) await game.sr3e.SR3ESurprise.rolled({ actorId: id }, { successes: hits[i] }); return c.id; }, { a, b, hits });
    for (const p of [page, p3]) await p.waitForFunction(id => game.combat?.id === id && game.combat.combatants.size === 2 && (game.combat.getFlag('The2ndChumming3e', 'surprise')?.people ?? []).length === 2, combatId);
  };
  const spent = () => gm.evaluate(l => l.map(n => game.actors.getName(n).system.combatPoolSpent ?? 0), [ATTACKER, DEFENDER]);
  /** Player2 opens a fist fight against the Katana; returns the card's locator maker. */
  const brawl = async () => {
    await arrangeActor(p3, DEFENDER, { equipMelee: 'Katana', requireSkills: ['Edged Weapons'] });
    await fireAndForget(page, `const I = game.sr3e.SR3EItem, a = game.actors.getName('${ATTACKER}'); await I.rollMeleeAttack(a, I._unarmedWeapon(a));`); await selectTarget(page, DEFENDER);
    const card = p => p.locator(`${CHAT_LOG} .sr-melee-card`).last();
    await expect.poll(async () => { if (await card(page).count()) return true; const d = page.locator('.application.dialog'); if (await d.count()) await press(d.last().locator('footer button').first()).catch(() => {}); return false; }, { intervals: [500], timeout: 40_000 }).toBe(true).catch(async e => { for (const p of [page, p3, gm]) console.log('ZSTUCK', await p.locator('.application.dialog').allInnerTexts(), await p.evaluate(() => [...document.querySelectorAll('#notifications li')].map(x => x.textContent))); throw e; });
    for (const p of [p3, gm]) await card(p).waitFor({ state: 'attached' }); return card;
  };

  test('a surprised attacker on the melee card; the tracker names who surprised him; sides and "action passed" by hand (SR3 p.109)', async () => {
    created = await createFighters(gm); await fight(created[0], created[1], [4, 4]);
    // A third, whom he beats: otherwise the tracker says "completely surprised" and names nobody.
    const slow = await make({ name: PAL, x: 1800, y: 2700 }); await gm.evaluate(async i => { const t = canvas.scene.tokens.find(x => x.actorId === i); await t.update({ disposition: -1 }); await game.combat.createEmbeddedDocuments('Combatant', [{ actorId: i, tokenId: t.id, sceneId: canvas.scene.id, initiative: 5 }]); await game.sr3e.SR3ESurprise.rolled({ actorId: i }, { successes: 0 }); }, slow);
    const tag = p => p.evaluate(() => Object.fromEntries([...ui.combat.element.querySelectorAll('[data-combatant-id]')].map(r => { const t = r.querySelector('.sr3e-surprise-tag'); return [game.combat.combatants.get(r.dataset.combatantId).name, t ? `${t.textContent}: ${t.title}` : '']; })));
    await expect.poll(async () => (await tag(page))[ATTACKER]).toMatch(new RegExp(`urprised: .*surprised by ${DEFENDER}.*SR3 p\\.109`)); console.log('ZTAG', JSON.stringify(await tag(page)));
    const card = await brawl(), said = await card(gm).locator('.sr-surprise-warn').allInnerTexts(); console.log('ZMELEE', JSON.stringify(said)); expect(said, 'a tie surprises both').toHaveLength(2); expect(said[0]).toMatch(/Attacker was surprised by __TEST Melee Defender: no action/); expect(said[1]).toMatch(/Defender was surprised by __TEST Melee Attacker: no Combat Pool/); expect(said.join(' ')).toMatch(/SR3 p\.109/); await expect(card(page).locator('.sr-corner-submit-btn').first()).toBeEnabled();
    // Sides: put them on the same one and nobody is surprised; back, and "action passed" ends it.
    const edit = async fn => { await gm.evaluate(() => { game.sr3e.SR3ESurprise.openWindow(game.combat); }); const w = box(gm, /Surprise — Combat Turn/); await w.waitFor(); await fn(w.locator('.sr-su-row').filter({ has: gm.locator('legend', { hasText: ATTACKER }) })); await press(w.locator('button[data-action="save"]')); await w.waitFor({ state: 'detached' }); };
    const sayCard = async () => flat(await last(gm, /Surprise — Combat Turn/).evaluate(e => e.textContent));
    await edit(r => r.locator('.sr-su-side').selectOption('B')); await expect.poll(async () => (await tag(page))[ATTACKER]).toBe(''); expect(await sayCard()).not.toMatch(/surprised by __TEST Melee Defender/);
    await edit(r => r.locator('.sr-su-side').selectOption('A')); await expect.poll(async () => (await tag(page))[ATTACKER]).not.toBe(''); expect(await sayCard()).toMatch(/surprised by __TEST Melee Defender/);
    await edit(r => r.locator('.sr-su-done').check()); await expect.poll(async () => (await tag(page))[ATTACKER]).toBe(''); console.log('ZDONE', await sayCard());
  });

  test('the surpriser shoots, drives past shooting, and casts: the dodge window and the resistance cards say no Combat Pool (SR3 p.109)', async () => {
    const st = n => ({ base: n, value: n });
    const flame = await gm.evaluate(async () => { for (const p of game.packs.filter(x => /spells$/.test(x.collection))) { const e = [...await p.getIndex()].find(i => i.name === 'Flamethrower'); if (e) { const o = (await p.getDocument(e._id)).toObject(); return { name: o.name, type: o.type, system: o.system }; } } return null; }); expect(flame).toBeTruthy();
    const hero = await make({ name: HERO, ownerUserName: 'Player2', x: 1300, y: 1500, system: { attributes, magicType: 'Full Magician' }, items: [skill('Pistols', 6), skill('Gunnery', 6), skill('Sorcery', 6, 'willpower'), flame,
      { name: 'Test Pistol', type: 'firearm', system: { damage: '9M', category: 'HPist', mode: 'SS', ammunition: '15(c)', loadedAmmoType: 'regular', loadedRounds: 15, ready: true } }] });
    const pal = await make({ name: PAL, ownerUserName: 'Player3', x: 1500, y: 1500 });
    const van = await make({ name: VAN, type: 'vehicle', ownerUserName: 'Player2', x: 1300, y: 1700, system: { vehicleType: 'car', driverActorId: hero, attributes: { handling: st(3), speed: st(120), accel: st(10), body: st(4), armor: st(0), sig: st(4), pilot: st(3) } },
      items: [{ name: 'Van Gun', type: 'vehicleweapon', system: { damage: '7S', mode: 'SA', ammunition: '100(belt)', loadedRounds: 100, ready: true } }] });
    await fight(hero, pal, [5, 1]);
    /** Attack; the dodge window's text on Player3's screen, then the resistance card's. */
    const attack = async (start, label) => {
      await page.evaluate(() => { globalThis.__trueWave ??= game.sr3e.SR3EActor.prototype._rollWave; const w = globalThis.__trueWave; game.sr3e.SR3EActor.prototype._rollWave = function (...a) { const r = Math.random; Math.random = () => 0.75; try { return w.apply(this, a); } finally { Math.random = r; } }; });
      await fireAndForget(page, start); await selectTarget(page, PAL); const dodge = box(p3, /Declare Response/); const titles = [];
      await expect.poll(async () => { if (await dodge.count()) return true; const d = page.locator('.application.dialog'); if (await d.count()) { titles.push(flat(await d.last().locator('.window-title').innerText().catch(() => ''))); await press(d.last().locator('footer button').first()).catch(() => {}); }
        await page.evaluate(() => document.querySelector('#chat .sr-dodge-btn:not([disabled]), #chat .sr-spell-resist-btn:not([disabled])')?.click()).catch(() => {}); return false; }, { intervals: [600], timeout: 40_000 }).toBe(true).catch(async e => { console.log('ZSTUCK', label, titles.join(' > '), flat(await page.locator(CHAT_LOG).evaluate(x => x.textContent)).slice(-600)); throw e; });
      const said = flat(await dodge.innerText()); console.log('ZDODGE', label, titles.join(' > '), '|', said.slice(0, 500)); expect(said, label).toMatch(/was surprised by __TEST Ambusher: no Combat Pool/); await press(dodge.locator('footer button').first());
      const soak = last(p3, /Caught — Resist Damage/); await soak.waitFor({ state: 'attached' }); await expect(soak.locator('.sr-surprise-warn'), `${label}: the resistance card`).toContainText(/surprised by __TEST Ambusher/);
      await closeDialogs(page, p3); await clearChatAll(gm); await page.waitForTimeout(500);
    };
    await attack(`await game.actors.get('${hero}').items.getName('Test Pistol').rollWeapon();`, 'pistol');
    await attack(`await game.actors.get('${van}').items.getName('Van Gun').rollVehicleWeapon();`, 'van');
    await fireAndForget(page, `await game.actors.get('${hero}').items.getName('Flamethrower').rollSpell();`); const d = box(page, /— Cast /); await d.waitFor(); await d.locator('#spell-force').fill('4'); await press(d.getByRole('button', { name: /^next$/i }));
    await attack('void 0;', 'spell');
  });

  test('typed dice on a melee card: Cancel at either window hands both sides\' Combat Pool back once, and the GM\'s Resolve now rolls it (TODO 439)', async () => {
    created = await createFighters(gm); const card = await brawl(); expect(await spent()).toEqual([0, 0]);
    const submit = async (p, role, n, shiftKey) => { const c = card(p).locator(`[data-corner-role="${role}"]`), f = c.locator(`.sr-melee-${role === 'attacker' ? 'atk' : 'def'}-pool`); await f.evaluate((e, n) => { e.value = n; for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); }, n);
      await card(p).locator(`.sr-corner-submit-btn[data-role="${role}"]`).evaluate((e, shiftKey) => e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey })), shiftKey); };
    await submit(page, 'attacker', 2, false); await expect(card(p3).locator('.sr-corner-submit-btn[data-role="attacker"]')).toBeDisabled();
    const count = await gm.locator(`${CHAT_LOG} .message`).count();
    await submit(p3, 'defender', 3, true); const phys = p => box(p, /Physical Dice/); await phys(p3).waitFor(); expect(flat(await phys(p3).innerText())).toMatch(/attacks/); await expect.poll(spent, 'the attacker\'s, spent from the defender\'s screen through the GM').toEqual([2, 3]);
    await press(phys(p3).locator('button[data-action="cancel"]')); await expect.poll(spent, 'both handed back').toEqual([0, 0]); await p3.waitForTimeout(1200); expect(await spent()).toEqual([0, 0]); expect(await gm.locator(`${CHAT_LOG} .message`).count()).toBe(count);
    const now = card(gm).locator('.sr-corner-resolve-btn'); await expect(now).toBeEnabled(); await now.evaluate(e => e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: true })));
    await phys(gm).waitFor(); await phys(gm).locator('#phys-successes').fill('1'); await press(phys(gm).locator('button[data-action="confirm"]')); await expect(phys(gm).locator('.window-title')).toContainText(/defends/); await expect.poll(spent).toEqual([2, 3]);
    await press(phys(gm).locator('button[data-action="cancel"]')); await expect.poll(spent, 'cancelled at the second window').toEqual([0, 0]); expect(await gm.locator(`${CHAT_LOG} .message`).count()).toBe(count);
    await expect(now).toBeEnabled(); await press(now); await expect.poll(() => gm.locator(`${CHAT_LOG} .message`).count()).toBeGreaterThan(count); await expect.poll(spent).toEqual([2, 3]);
  });

  test('the headings, Reset All Pools, Heal, Perception, Surprise, Dumpshock in each ruleset, a vehicle\'s gun and an Orthodox IC each cite one page (TODO 438)', async () => {
    const st = n => ({ base: n, value: n });
    const id = await make({ name: HERO, ownerUserName: 'Player2', x: 1300, y: 1500, system: { attributes, magicType: 'Adept', matrixUserMode: 'VR-Hot' }, items: [skill('Sorcery', 4, 'willpower'), skill('Conjuring', 4, 'willpower'), { name: 'Test Power', type: 'adeptpower', system: {} }, { name: 'Test Deck', type: 'cyberdeck', system: {} }, { name: 'Test Pistol', type: 'firearm', system: { damage: '9M', category: 'HPist', mode: 'SS', ready: true } }] });
    const van = await make({ name: VAN, type: 'vehicle', withToken: false, system: { vehicleType: 'car', attributes: { handling: st(3), body: st(4) } }, items: [{ name: 'Van Gun', type: 'vehicleweapon', system: { damage: '7S', mode: 'SA' } }] });
    const ic = await gm.evaluate(async () => (await Actor.create({ name: '__TEST Page IC', type: 'ic' })).id); created.push(ic);
    const read = (i, tabs = [null]) => gm.evaluate(async ({ i, tabs }) => { const a = game.actors.get(i), out = {}; for (const t of tabs) { if (t) a.sheet._activeTab = t; await a.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 500));
      for (const el of a.sheet.element.querySelectorAll('[data-action], .section-hdr')) { const k = el.dataset.action ?? `# ${el.textContent.replace(/^[^\p{L}]+/u, '').trim().slice(0, 22)}`; (out[k] ??= []).push([el.dataset.tooltip, el.getAttribute('title')].filter(Boolean)); } } return out; }, { i, tabs });
    const tabs = await gm.evaluate(async i => { const s = game.actors.get(i).sheet; await s.render({ force: true }); await new Promise(r => setTimeout(r, 500)); return [...s.element.querySelectorAll('[data-tab]')].map(e => e.dataset.tab).filter((t, n, l) => t && l.indexOf(t) === n); }, id); console.log('ZTABS', tabs.join());
    const mage = await make({ name: PAL, withToken: false, system: { attributes, magicType: 'Full Magician' }, items: [skill('Sorcery', 4, 'willpower'), skill('Conjuring', 4, 'willpower')] });
    const cites = t => (t.match(/\bpp?\.\s?\d/g) ?? []).length, got = { ...await read(mage, tabs), ...await read(id, tabs) }; console.log('ZHEAD', JSON.stringify(Object.fromEntries(Object.entries(got).filter(([k]) => /^#|heal|percep|surpr|resetAll|dumpsh/i.test(k)).map(([k, v]) => [k, v[0]]))).slice(0, 4000));
    for (const [h, re] of [['Adept Powers', /SR3 pp\.168-170/], ['Sorcery', /SR3 pp\.178-184/], ['Conjuring', /SR3 pp\.184-189/], ['Firearms', /SR3 pp\.114-117/], ['Derived Pools', /SR3 pp\.43-44/]]) { const f = Object.entries(got).filter(([k]) => k.startsWith(`# ${h}`)); expect(f.length, h).toBeGreaterThan(0); expect(f[0][1][0].join(' '), h).toMatch(re); }
    const find = re => Object.entries(got).filter(([k]) => re.test(k)).flatMap(([, v]) => v); const reset = find(/^resetAllPools$/); expect(reset.length).toBeGreaterThan(0); for (const b of reset) expect(b, 'one tooltip, not two').toHaveLength(1);
    for (const re of [/heal/i, /percep/i, /surprise/i]) { const l = find(re).filter(b => b.length); expect(l.length, String(re)).toBeGreaterThan(0); for (const b of l) expect(b.filter(cites), `${re}: ${b.join(' | ')}`).toHaveLength(1); }
    const dump = async mode => { await gm.evaluate(({ s, m }) => game.settings.set(s, 'matrixRuleset', m), { s: SYSTEM, m: mode }); const g = await read(id, tabs); return (g.rollDumpshock ?? []).map(b => b.join(' ')).filter(t => !/Rigger dump/.test(t)); };
    const mdf = await dump('defragged'); console.log('ZMDF', mdf); expect(mdf.length).toBeGreaterThan(0); expect(mdf[0]).toMatch(/Matrix Defragged p\.27|MDF p\.27/); const orth = await dump('orthodox'); console.log('ZORTH', orth); expect(orth.length).toBeGreaterThan(0); expect(orth[0]).toMatch(/SR3 p\.227/); expect(cites(orth[0])).toBe(1);
    // The world picks the IC sheet when it loads, so the Orthodox one is opened by its class.
    const icTip = await gm.evaluate(async i => { const { SR3EICSheetOrthodox: C } = await import('/systems/The2ndChumming3e/scripts/sheets/SR3EICSheetOrthodox.js'), sh = new C({ document: game.actors.get(i) }); await sh.render({ force: true }); await new Promise(r => setTimeout(r, 500)); const t = [...sh.element.querySelectorAll('[data-action="rollInit"]')].map(e => [e.dataset.tooltip, e.getAttribute('title')].filter(Boolean)); await sh.close({ animate: false }); return t; }, ic); console.log('ZIC', JSON.stringify(icTip)); expect(icTip[0].join(' ')).toMatch(/SR3 p\.223/);
    const v = await read(van); console.log('ZVAN', JSON.stringify(v).slice(0, 2500)); expect(Object.entries(v).filter(([k]) => /weapon/i.test(k)).flatMap(([, l]) => l).map(b => b.join(' ')).join(' ')).toMatch(/SR3 pp\.151-153/);
  });
});
