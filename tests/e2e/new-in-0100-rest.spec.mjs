/**
 * What the first two 0.10.0 specs left — LIVE-CHECKS.md §§243, 244, 250, 251, 258, 261: surprise with unlinked copies, a hidden token and the
 * GM's window; typed initiative; a legal import; old contacts and items through the update; a generated Defragged host's IC.
 */
import { readFileSync } from 'node:fs';
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, selectTarget } from './foundry.mjs';

const HERO = '__TEST Rest Hero', GOON = '__TEST Rest Goon';
const flat = s => s.replace(/\s+/g, ' ').trim();
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const press = loc => loc.evaluate(e => e.click());
const recordNote = page => page.evaluate(() => { window.__notes = []; for (const k of ['info', 'warn', 'error']) { const was = ui.notifications[k]; ui.notifications[k] = function (m, o) { window.__notes.push(String(m)); return was.call(this, m, o); }; } });
const attributes = { body: { base: 4 }, quickness: { base: 5 }, strength: { base: 4 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 } };
const skill = (name, rating, more = {}) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'intelligence', category: 'Active', ...more } });

test.describe('the rest of 0.10.0', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [], combatId = null, was = null;
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page, player3.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = []; combatId = null;
    was = await gm.evaluate(s => ({ gmApprovesTN: game.settings.get(s, 'gmApprovesTN'), matrixRuleset: game.settings.get(s, 'matrixRuleset') }), SYSTEM);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page]) await p.evaluate(s => game.settings.set(s, 'physicalDice', false), SYSTEM).catch(() => {});
    await gm.evaluate(async ({ s, was, c }) => { for (const [k, v] of Object.entries(was ?? {})) if (game.settings.get(s, k) !== v) await game.settings.set(s, k, v); await game.combats.get(c)?.delete(); }, { s: SYSTEM, was, c: combatId });
    await closeDialogs(player2.page, player3.page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const make = async (gm, o) => { const a = await createTestActor(gm, { ownerUserName: null, system: { attributes }, ...o }); created.push(a.id); return a.id; };
  const lastCard = (page, re) => page.locator(`${CHAT_LOG} .message`, { hasText: re }).last();

  test('surprise: unlinked copies apart, a hidden token unnamed, the attack windows, the GM\'s own edits, a new round (SR3 p.109)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
    const hero = await make(gm, { name: HERO, ownerUserName: 'Player2', x: 1500, y: 1500, items: [skill('Pistols', 6, { linkedAttribute: 'quickness' }),
      { name: 'Test Pistol', type: 'firearm', system: { damage: '9M', category: 'HPist', mode: 'SS', ammunition: '15(c)', loadedAmmoType: 'regular', loadedRounds: 15, ready: true } }] });
    const goon = await make(gm, { name: GOON, type: 'npc', x: 1600, y: 1500 });
    const set = await gm.evaluate(async ({ hero, goon }) => { const sc = canvas.scene, one = sc.tokens.find(t => t.actorId === goon); await one.update({ actorLink: false, name: '__TEST Goon A', disposition: -1 });
      const [b, h] = await sc.createEmbeddedDocuments('Token', [['__TEST Goon B', false], ['__TEST Lurker', true]].map(([name, hidden], i) => { const o = one.toObject(); delete o._id; return { ...o, name, hidden, x: 1700 + i * 100, actorLink: false, disposition: -1 }; })).then(l => ['__TEST Goon B', '__TEST Lurker'].map(n => l.find(t => t.name === n)));
      const me = sc.tokens.find(t => t.actorId === hero); await me.update({ disposition: 1 });
      const c = await Combat.create({ scene: sc.id, active: true }); await c.createEmbeddedDocuments('Combatant', [me, one, b, h].map((t, i) => ({ actorId: t.actorId, tokenId: t.id, sceneId: sc.id, hidden: t.hidden, initiative: 24 - i })));
      await c.startCombat(); return { id: c.id, me: me.id, a: one.id, b: b.id, h: h.id }; }, { hero, goon });
    combatId = set.id; await page.waitForFunction(id => game.combat?.id === id && game.combat.combatants.size === 4, combatId);
    const record = (tok, n) => gm.evaluate(async ({ tok, n }) => { const c = game.combat.combatants.find(x => x.tokenId === tok); await game.sr3e.SR3ESurprise.rolled({ actorId: c.actor.isToken ? c.actor.uuid : c.actor.id }, { successes: n }); }, { tok, n });
    const tags = p => p.evaluate(() => Object.fromEntries([...ui.combat.element.querySelectorAll('[data-combatant-id]')].map(r => [game.combat.combatants.get(r.dataset.combatantId).name, r.querySelector('.sr3e-surprise-tag')?.textContent ?? ''])));
    await record(set.me, 3); await record(set.a, 1);
    await expect.poll(async () => { const t = await tags(gm); return [t['__TEST Goon A'], t['__TEST Goon B']]; }, 'only the token that rolled').toEqual([expect.stringMatching(/urprised/), '']);
    await record(set.h, 5);
    const said = flat(await lastCard(page, /Surprise — Combat Turn/).innerText()); expect(said, 'the hidden one is not named').not.toMatch(/Lurker/);

    // The surprised hero shoots at someone he beat: no warning. Then the GM makes A the one who surprised him.
    const shoot = async () => { await fireAndForget(page, `await game.actors.get('${hero}').items.getName('Test Pistol').rollWeapon();`); await selectTarget(page, '__TEST Goon A');
      const d = box(page, /Weapon Roll Options|Called Shot|Roll Options/); await d.waitFor(); const text = flat(await d.innerText()); await closeDialogs(page); return text; };
    const free = await shoot(); expect(free).not.toMatch(/surprised/i);
    await gm.evaluate(() => { game.sr3e.SR3ESurprise.openWindow(game.combat); }); const w = box(gm, /Surprise — Combat Turn/); await w.waitFor();
    const row = n => w.locator('.sr-su-row').filter({ has: gm.locator('legend', { hasText: n }) });
    await row('Goon A').locator('.sr-su-hits').fill('9'); await row('Goon A').locator('.sr-su-hits').press('Tab');
    await expect(row(HERO).locator('.sr-su-by:checked'), 'follows the figures: the lurker and now A').toHaveCount(2);
    await row('Goon B').locator('.sr-su-by').first().check(); await expect(row('Goon B').locator('.sr-su-hand')).toBeChecked();
    await press(w.locator('footer button').first()); await w.waitFor({ state: 'detached' });
    await expect.poll(async () => { const t = await tags(page); return [!!t[HERO], !!t['__TEST Goon B']]; }).toEqual([true, true]);
    const caught = await shoot(); expect(caught).toMatch(/surprised/i);
    // The player's own End Turn passes his action.
    await gm.evaluate(async t => { await game.combat.update({ turn: game.combat.turns.findIndex(x => x.tokenId === t) }); }, set.me);
    await gm.evaluate(() => game.combat.nextTurn()); await expect.poll(async () => (await tags(page))[HERO]).toBe('');
    await gm.evaluate(() => game.combat.nextRound()); await expect.poll(async () => Object.values(await tags(gm)).join(''), 'a new round').toBe('');
  });

  test('typed initiative from the tracker: one window for each of mine, Cancel leaves no score (TODO 439)', async ({ janitor }) => {
    const gm = janitor.page, a = await make(gm, { name: HERO, x: 1500, y: 1500 }), b = await make(gm, { name: GOON, type: 'npc', x: 1600, y: 1500 });
    combatId = await gm.evaluate(async ids => { await game.settings.set('The2ndChumming3e', 'physicalDice', true); const sc = canvas.scene, c = await Combat.create({ scene: sc.id, active: true });
      await c.createEmbeddedDocuments('Combatant', ids.map(i => sc.tokens.find(t => t.actorId === i)).map(t => ({ actorId: t.actorId, tokenId: t.id, sceneId: sc.id }))); return c.id; }, [a, b]);
    await fireAndForget(gm, 'await game.combat.rollInitiative(game.combat.combatants.map(c => c.id));');
    const d = box(gm, /Initiative|Physical/i), titles = [];
    for (const act of ['confirm', 'cancel']) { await d.waitFor(); titles.push(flat(await d.innerText()).slice(0, 160)); if (act === 'confirm') await d.locator('input[type="number"]').first().fill('14'); await press(d.locator(`button[data-action="${act}"]`)); await gm.waitForTimeout(700); }
    await expect(d).toHaveCount(0);
    const scores = await gm.evaluate(() => game.combat.combatants.map(c => c.initiative)); expect(scores.filter(s => s === null || s === undefined)).toHaveLength(1);
  });

  test('a legal export: nothing over a limit, what passed, the money left; the ratings as bought, a specialized one lowered by 1 (SR3 p.57, TODO 437)', async ({ janitor, player2 }) => {
    const gm = janitor.page, fx = f => JSON.parse(readFileSync(new URL(`../fixtures/${f}`, import.meta.url), 'utf8'));
    const json = { ...fx('nullsheen-full-export.json'), ...fx('creation-legal.json'), name: '', street_name: '__TEST Legal', raceBonuses: {} };
    await gm.waitForFunction(() => /_boughtAt/.test(game.macros.getName('Import Nullsheen 3e Character json')?.command ?? ''), null, { timeout: 60_000 });
    const run = async j => { await clearChatAll(gm); await fireAndForget(gm, 'await game.macros.getName(\'Import Nullsheen 3e Character json\').execute();'); const area = gm.locator('#sr3json'); await area.fill(JSON.stringify(j)); await press(gm.locator('.application.dialog').filter({ has: area }).getByRole('button', { name: /^import/i }));
      const c = lastCard(gm, /Creation check/); await c.waitFor({ state: 'attached', timeout: 60_000 }); return flat(await c.innerText()); };
    const said = await run(json);
    expect(said).toMatch(/Nothing over a limit/i); expect(said).toMatch(/Attribute Points 27\/27/); expect(said).toMatch(/¥[^.]*left/);
    expect(await player2.page.locator(`${CHAT_LOG} .message:visible`, { hasText: /Creation check/ }).count()).toBe(0);
    const got = await gm.evaluate(() => { const a = game.actors.getName('__TEST Legal'); const n = x => a.items.find(i => i.type === 'skill' && i.name === x)?.system.rating; return [a.system.attributes.quickness.base, n('Pistols'), n('Submachine Guns')]; }); expect(got).toEqual([6, 6, 6]);
    const own = { ...json, street_name: '__TEST Special', skills: json.skills.map(s => s.name === 'Pistols' ? { ...s, specialization: 'Ares Predator' } : s) };
    const special = await run(own); expect(special).toMatch(/Pistols \(Ares Predator\): bought at 6, imported as 5 \(7\)/); expect(special).toMatch(/Active Skill Points 50\/50/);
    const tab = await gm.evaluate(async () => { const s = game.actors.getName('__TEST Special').sheet; s._activeTab = 'skills'; await s.render({ force: true }); const t = s.element.innerText.replace(/\s+/g, ' '); await s.close(); return t; }); expect(tab).toMatch(/Pistols[^]{0,60}?5 \(7\)/);
    const played = await run({ ...json, street_name: '__TEST Played', karmaSpent: 25 }); expect(played).toMatch(/past creation/i); expect(played).not.toMatch(/Attribute Points/);
  });

  test('old contacts and old items through the update; a GM\'s figure kept; the second run writes nothing (LBB pp.46-54, MDF p.35)', async ({ janitor }) => {
    const gm = janitor.page;
    const r = await gm.evaluate(async () => {
      const pack = game.packs.get('The2ndChumming3e.sr3e-mr-johnsons-contacts'), docOf = async n => pack.getDocument([...pack.index].find(e => e.name === n)._id);
      const load = async (n, name) => { const o = (await docOf(n)).toObject(); const id = o._id; delete o._id; o._stats = { compendiumSource: `Compendium.${pack.collection}.Actor.${id}` }; return Actor.create({ ...o, name }); };
      const ff = await load('Freedom Fighter', 'Freedom Fighter'), sv = await load('Street Vendor', 'Street Vendor'), kept = await load('Street Vendor', 'Street Vendor'), ids = [ff, sv, kept].map(a => a.id);
      const now = [ff.system.attributes.quickness.value, ff.system.attributes.strength.value];
      await ff.update({ 'system.attributes.quickness.base': 5 });
      const pist = a => a.items.find(i => i.type === 'skill' && /^Pistol/.test(i.name));
      await pist(sv).update({ name: 'Pistol' }); await pist(kept).update({ name: 'Pistol', 'system.rating': 4 });
      const find = async (re, name) => { for (const p of game.packs.filter(x => re.test(x.collection))) { const e = [...p.index].find(i => i.name === name); if (e) { const o = (await p.getDocument(e._id)).toObject(); delete o._id; return o; } } throw new Error(name); };
      const owner = await Actor.create({ name: '__TEST Old Owner', type: 'character' }); ids.push(owner.id);
      const deck = await find(/mdf-cyberdecks/, 'Sony CTY-360'), hands = await find(/mm-cyberware/, 'Flex Hands'), night = await find(/mits-spells/, 'Nightvision');
      const oldDeck = resp => { const d = foundry.utils.deepClone(deck); Object.assign(d.system.attributes.firewall, { base: 1, value: 1 }); Object.assign(d.system.attributes.response, { base: resp, value: resp }); return d; };
      await owner.createEmbeddedDocuments('Item', [oldDeck(0), { ...oldDeck(9) }, { ...hands, system: { ...hands.system, cost: 0 } }, { ...night, system: { ...night.system, target: '6(R)', drain: '+1(M)' } }]);
      await game.sr3e.SR3EMigrations.force(); const again = await game.sr3e.SR3EMigrations.force();
      const it = n => owner.items.filter(i => i.name.startsWith(n));
      return { ids, now, again, ff: [ff.system.attributes.quickness.value, ff.system.attributes.strength.value], sv: [pist(sv).name, pist(sv).system.rating], kept: [pist(kept).name, pist(kept).system.rating],
        decks: it('Sony').map(d => [d.system.attributes.firewall.base, d.system.attributes.response.base]).sort((x, y) => x[1] - y[1]), hands: it('Flex')[0].system.cost, night: [it('Nightvision')[0].system.target, it('Nightvision')[0].system.drain] };
    });
    created.push(...r.ids);
    expect(r.now).toEqual([5, 7]); expect(r.ff).toEqual([5, 7]); expect(r.sv).toEqual(['Pistols', 2]); expect(r.kept, 'raised by the GM: the name put right, the rating kept').toEqual(['Pistols', 4]);
    expect(r.decks).toEqual([[0, 1], [0, 9]]); expect(r.hands).toBe(8000); expect(r.night).toEqual(['6(V)', '+1(L)']); expect(r.again).toBe(0);
  });

  test('old contacts on the map: an unlinked token, one with its own copy of the skill, and the Triad Member\'s stray Mystic Armor (LBB pp.52, 54)', async ({ janitor }) => {
    const gm = janitor.page;
    const r = await gm.evaluate(async () => {
      const pack = game.packs.get('The2ndChumming3e.sr3e-mr-johnsons-contacts');
      const load = async n => { const o = (await pack.getDocument([...pack.index].find(e => e.name === n)._id)).toObject(); const id = o._id; delete o._id; o._stats = { compendiumSource: `Compendium.${pack.collection}.Actor.${id}` }; return Actor.create(o); };
      const sv = await load('Street Vendor'), tm = await load('Triad Member'), pist = a => a.items.find(i => i.type === 'skill' && /^Pistol/.test(i.name)), mystic = a => a.items.filter(i => i.type === 'skill' && i.name === 'Mystic Armor').length;
      const clean = mystic(tm);
      await pist(sv).update({ name: 'Pistol' }); await tm.createEmbeddedDocuments('Item', [{ name: 'Mystic Armor', type: 'skill', system: { rating: 3 } }]); const planted = mystic(tm);
      const place = async (a, x) => canvas.scene.createEmbeddedDocuments('Token', [{ ...(await a.getTokenDocument({ x, y: 1500, actorLink: false })).toObject() }]).then(t => t[0]);
      const plain = await place(sv, 1300), own = await place(sv, 1500), raised = await place(sv, 1700), triad = await place(tm, 1900);
      // Its own copy, written on the token: the same old name; and one whose rating the GM raised there.
      await pist(own.actor).update({ img: 'icons/svg/sun.svg' }); await pist(raised.actor).update({ 'system.rating': 5 });
      const held = [own, raised].map(t => t.delta._source.items.length);
      const read = () => [plain, own, raised].map(t => [pist(t.actor).name, pist(t.actor).system.rating]);
      const before = read(); await game.sr3e.SR3EMigrations.force(); const after = read(), again = await game.sr3e.SR3EMigrations.force();
      const out = { ids: [sv.id, tm.id], clean, planted, held, before, after, again, sidebar: [pist(sv).name, pist(sv).system.rating], mystic: [mystic(tm), mystic(triad.actor)] };
      await canvas.scene.deleteEmbeddedDocuments('Token', [plain, own, raised, triad].map(t => t.id)); return out;
    });
    created.push(...r.ids); console.log('ZTOK', JSON.stringify(r));
    expect([r.clean, r.planted]).toEqual([0, 1]); expect(r.held).toEqual([1, 1]); expect(r.before.map(x => x[0])).toEqual(['Pistol', 'Pistol', 'Pistol']);
    expect(r.sidebar).toEqual(['Pistols', 2]); expect(r.after[0]).toEqual(['Pistols', 2]); expect(r.after[1]).toEqual(['Pistols', 2]); expect(r.after[2], 'raised by the GM on the token: the name put right, the rating kept').toEqual(['Pistols', 5]);
    expect(r.mystic).toEqual([0, 0]); expect(r.again, 'a second run writes nothing').toBe(0);
  });

  test('a contact fires with the printed skill: no defaulting window (LBB p.52)', async ({ janitor }) => {
    const gm = janitor.page; await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
    await make(gm, { name: HERO, x: 1500, y: 1500 });
    const id = await gm.evaluate(async () => { const pack = game.packs.get('The2ndChumming3e.sr3e-mr-johnsons-contacts'), o = (await pack.getDocument([...pack.index].find(e => e.name === 'Street Vendor')._id)).toObject(); delete o._id;
      const a = await Actor.create({ ...o, name: '__TEST Vendor' }); await a.unsetFlag('The2ndChumming3e', 'isTemplate'); await a.createEmbeddedDocuments('Item', [{ name: 'Test Pistol', type: 'firearm', system: { damage: '9M', category: 'HPist', mode: 'SS', ammunition: '15(c)', loadedAmmoType: 'regular', loadedRounds: 15, ready: true } }]);
      await a.items.getName('Test Pistol').update({ 'system.ready': true }); await canvas.scene.createEmbeddedDocuments('Token', [(await a.getTokenDocument({ x: 1600, y: 1500 })).toObject()]); return a.id; }); created.push(id);
    await fireAndForget(gm, `await game.actors.get('${id}').items.getName('Test Pistol').rollWeapon();`); await selectTarget(gm, HERO);
    const c = lastCard(gm, /Test Pistol/), seen = [];
    await expect.poll(async () => { if (await c.count()) return true; const d = gm.locator('.application.dialog, dialog[open]').last(); if (await d.count()) { seen.push(flat(await d.locator('.window-title').innerText().catch(() => ''))); await press(d.locator('footer button').first()).catch(() => {}); } return false; }, { timeout: 30_000 }).toBe(true);
    const said = flat(await c.innerText()); expect(seen.join()).not.toMatch(/Default/i); expect(said).toMatch(/Pistols/);
  });

  test('a contact whose old "Pistol" the GM had raised fires with it after the update: no defaulting window', async ({ janitor }) => {
    const gm = janitor.page; await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM); await make(gm, { name: HERO, x: 1500, y: 1500 });
    const v = await createTestActor(gm, { name: '__TEST Old Vendor', type: 'npc', x: 1600, y: 1500, items: [{ name: 'Pistol', type: 'skill', system: { rating: 4, linkedAttribute: 'quickness' } }, { name: 'Test Pistol', type: 'firearm', system: { damage: '9M', category: 'HPist', mode: 'SS', ammunition: '15(c)', loadedAmmoType: 'regular', loadedRounds: 15 } }] }); created.push(v.id);
    await gm.evaluate(async i => { const a = game.actors.get(i); await a.items.getName('Test Pistol').update({ 'system.ready': true });
      await a.update({ name: 'Street Vendor' }); await game.sr3e.SR3EMigrations.force(); await a.update({ name: '__TEST Old Vendor' }); }, v.id);
    await fireAndForget(gm, `await game.actors.get('${v.id}').items.getName('Test Pistol').rollWeapon();`); await selectTarget(gm, HERO); const c = lastCard(gm, /Test Pistol/), seen = [];
    await expect.poll(async () => { if (await c.count()) return true; const d = gm.locator('.application.dialog, dialog[open]').last(); if (await d.count()) { seen.push(flat(await d.innerText().catch(() => '')).slice(0, 160)); await press(d.locator('footer button').first()).catch(() => {}); } return false; }, { timeout: 30_000 }).toBe(true);
    console.log('ZOLDPISTOL', JSON.stringify([...new Set(seen)]), flat(await c.innerText()).slice(0, 300)); expect(seen.join()).not.toMatch(/Default/i); expect(flat(await c.innerText())).toMatch(/Pistols/);
  });

  test('a generated Defragged host at System Rating 4: its IC hit at their own Rating (MDF pp.40-44)', async ({ janitor }) => {
    const gm = janitor.page; await gm.evaluate(s => game.settings.set(s, 'matrixRuleset', 'defragged'), SYSTEM);
    const r = await gm.evaluate(async () => { const { SR3EMatrixGenerator: M } = await import('/systems/The2ndChumming3e/scripts/SR3EMatrixGenerator.js'); const { host } = await M.create({ orthodox: false, name: '__TEST Gen Host', systemRating: 4, securityTierName: 'Orange', securityTierColor: '', securityTierThreshold: 3, mainframeSupport: true, memoryTotal: 4000, icCount: 6 });
      const ic = game.actors.filter(a => a.type === 'ic' && a.system.activeHostId === host.id); return { ids: [host.id, ...ic.map(a => a.id)], ic: ic.map(a => [a.name, a.system.rating, a.system.damage, a.system.biofeedbackDamage]) }; });
    created.push(...r.ids); expect(r.ic.length).toBeGreaterThan(0); for (const [n, rating, d] of r.ic) if (d) expect(d, n).toMatch(new RegExp(`^${rating}[LMSD]$`));
  });

  test('Chunky Salsa from the sidebar: each target resists its own Power on Impact armour; Stress on cosmetic bioware is one die (SR3 p.119, M&M p.126)', async ({ janitor }) => {
    const gm = janitor.page, id = await make(gm, { name: HERO, x: 1500, y: 1500, items: [{ name: 'Test Jacket', type: 'armor', system: { ballistic: 5, impact: 3 } },
      { name: 'Test Clean Skin', type: 'bioware', system: { biowareCategory: 'Cosmetic', grade: 'Basic' } }] });
    const plain = await gm.evaluate(async ({ id, s }) => { const a = game.actors.get(id), i = a.items.getName('Test Clean Skin'); await a.items.getName('Test Jacket').setFlag(s, 'worn', true); const { SR3EStress: T } = await import('/systems/The2ndChumming3e/scripts/SR3EStress.js');
      const roll = async () => { const n = game.messages.size; await T.apply(a, `item:${i.id}`, 2); return game.messages.contents.slice(n).map(m => m.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).join(' | '); };
      const one = await roll(); await i.update({ 'system.grade': 'Cultured' }); return [one, await roll()]; }, { id, s: SYSTEM });
    expect(plain[0]).toMatch(/\b1 di(e|ce)\b|\b1d/i); expect(plain[1]).toMatch(/\b4 dice\b|\b4d/i);

    await clearChatAll(gm); await fireAndForget(gm, 'await game.sr3e.openChunkySalsa();'); const d = box(gm, /Chunky Salsa/); await d.waitFor(); await d.locator('#cs-power').fill('12'); await d.locator('#cs-level').selectOption('M');
    await d.locator(`.cs-actor-toggle[data-id="${id}"]`).check(); await press(d.locator('footer button').first());
    const c = lastCard(gm, /Chunky Salsa|Confined/); await c.waitFor({ state: 'attached' }); const said = flat(await c.innerText());
    await press(c.locator('button', { hasText: /resist/i }).first()); const soak = lastCard(gm, /Rest Hero — Resist Damage/); await soak.waitFor({ state: 'attached' });
    const got = { armour: await soak.locator('.sr-soak-armor-type').inputValue(), tn: Number(await soak.locator('.sr-soak-tn').inputValue()), text: flat(await soak.innerText()).slice(0, 200) };
    expect(got.armour).toBe('impact'); expect(said).toMatch(new RegExp(`\\b${got.tn + 3}M`));
  });

  test('Spell Defense: Spell Pool stops at the Sorcery dice; shielding meets an elemental spell (SR3 p.183, MitS p.79)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page, magic = { ...attributes, charisma: { base: 6 }, intelligence: { base: 6 }, willpower: { base: 6 }, magic: { base: 6 } };
    const id = await make(gm, { name: HERO, ownerUserName: 'Player2', x: 1500, y: 1500, system: { attributes: magic, magicType: 'Full Magician' }, items: [skill('Sorcery', 6, { linkedAttribute: 'willpower' })] });
    await fireAndForget(page, `const a = game.actors.get('${id}'); await a.constructor.promptSpellDefenseFor(a);`); const d = box(page, /Declare Spell Defense/); await d.waitFor();
    await recordNote(page); await d.locator('#sd-sor').fill('2'); await d.locator('#sd-spl').fill('5'); await press(d.locator('footer button').first());
    await expect.poll(() => gm.evaluate(i => game.actors.get(i).system.spellDefensePool, id)).toBe(4); const notes = await page.evaluate(() => window.__notes); expect(notes.join(' ')).toMatch(/Spell Pool/);
    await gm.evaluate(async i => { const a = game.actors.get(i); await a.update({ 'system.shieldingDice': 3, 'system.shieldingSubjects': [i], 'system.initiateGrade': 1 }); await a._postSoakCard({ targetActorId: i, stagedPower: 6, stagedLevel: 'M', isStun: false, rawDamage: '6M', elemental: true }); }, id);
    const c = lastCard(gm, /Rest Hero — Resist Damage/); await c.waitFor({ state: 'attached' }); const said = flat(await c.innerText()); expect(said).toMatch(/Shielding \+3 dice/);
  });

  test('an Attack program that misses leaves Overwatch alone, a Browse adds one; stray IC takes its host\'s Threshold; Computer listed first, Hacking rolled (MDF pp.10-36)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; await gm.evaluate(s => game.settings.set(s, 'matrixRuleset', 'defragged'), SYSTEM); await page.waitForFunction(s => game.settings.get(s, 'matrixRuleset') === 'defragged', SYSTEM);
    const n = await gm.evaluate(async () => { const host = await Actor.create({ name: '__TEST Host', type: 'host', ownership: { default: 1 }, system: { systemRating: 5, securityTierName: 'Red', securityTierThreshold: 4 } });
      const ic = await Actor.create({ name: '__TEST Stray IC', type: 'ic', ownership: { default: 1 }, system: { rating: 5, icType: 'Killer' } }); await ic.update({ 'system.activeHostId': host.id, 'system.deployed': true, 'system.woundValue': 3 });
      return { host: host.id, ic: ic.id, stocked: (host.system.stockedIC ?? []).length, fw: game.sr3e.SR3EActor._getMatrixFirewall(ic.id) }; });
    created.push(n.ic, n.host); expect([n.stocked, n.fw]).toEqual([0, 4]);
    const id = await make(gm, { name: HERO, ownerUserName: 'Player2', x: 1500, y: 1500, system: { attributes, matrixUserMode: 'TRM', activeHostId: n.host }, items: [skill('Computer', 4, { linkedAttribute: 'intelligence' }), skill('Hacking', 6, { linkedAttribute: 'intelligence' }), skill('Cybercombat', 3, { linkedAttribute: 'intelligence' }),
      { name: 'Attack: Serious (Overload)', type: 'program', system: { category: 'Offensive', rating: 6 } }, { name: 'Browse', type: 'program', system: { category: 'Operational', rating: 4 } }] });
    await page.waitForFunction(i => game.actors.get(i)?.items.size === 5, id);
    const lose = p => p.evaluate(() => { const was = Math.random; Math.random = () => 0.2; window.__undo = () => { Math.random = was; }; });
    const run = async name => { await clearChatAll(gm); await fireAndForget(page, `const a = game.actors.get('${id}'); await a.rollProgram(a.items.getName(${JSON.stringify(name)}));`); const d = box(page, /Roll Program/); await d.waitFor(); const said = flat(await d.innerText()), tn = await d.locator('#prog-tn').inputValue();
      if (await d.locator('#prog-target').count()) await d.locator('#prog-target').selectOption(n.ic); await d.locator('#prog-host').selectOption(n.host); await lose(page); await press(d.locator('footer button').first()); const c = lastCard(page, new RegExp(name.split(':')[0])); await c.waitFor({ state: 'attached' }); await page.waitForTimeout(1200); await page.evaluate(() => window.__undo());
      return { said, tn, card: flat(await c.innerText()), ow: await gm.evaluate(h => game.actors.get(h).system.overwatchCurrent, n.host) }; };
    const hit = await run('Attack: Serious (Overload)'); expect(hit.said).toMatch(/Tortoise \+2/); expect(hit.tn).toBe('6'); expect(hit.card).toMatch(/Stray IC defends: 5d6 vs TN 6/); expect(hit.ow).toBe(0);
    const look = await run('Browse'); expect(look.ow).toBe(1);
    await fireAndForget(page, `await game.actors.get('${id}').rollHackingAction();`); const h = box(page, /Hacking Action/); await h.waitFor(); const said = flat(await h.innerText()); expect(said).toMatch(/Hacking: 6/); expect(said).toMatch(/Tortoise \+2/); await closeDialogs(page);
    // No Hacking skill: the default window.
    await gm.evaluate(i => game.actors.get(i).items.getName('Hacking').delete(), id); await page.waitForFunction(i => !game.actors.get(i).items.getName('Hacking'), id); await fireAndForget(page, `await game.actors.get('${id}').rollHackingAction();`); await box(page, /Default/).waitFor();
  });

  test('a Spellcasting specialization adds its dice; an old Security Guard takes the printed figures, a changed one is left (SR3 p.82, LBB p.38)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const id = await make(gm, { name: HERO, ownerUserName: 'Player2', x: 1500, y: 1500, system: { attributes: { ...attributes, magic: { base: 6 } }, magicType: 'Full Magician' },
      items: [skill('Sorcery', 3, { linkedAttribute: 'willpower', category: 'Magical skills', specialisations: [{ name: 'Spellcasting', level: 2 }] }), { name: 'Test Bolt', type: 'spell', system: { category: 'Combat', type: 'Mana', target: 'W', drain: '(DL)', range: 'LOS', duration: 'Instant', force: 4 } }] });
    await fireAndForget(page, `await game.actors.get('${id}').items.getName('Test Bolt').rollSpell();`); const d = box(page, /— Cast /); await d.waitFor(); const said = flat(await d.innerText()); expect(said).toMatch(/3 \(5\) — Spellcasting/); await closeDialogs(page);
    const r = await gm.evaluate(async () => { const pack = game.packs.get('The2ndChumming3e.sr3e-mr-johnsons-contacts'), e = [...pack.index].find(x => x.name === 'Corporate Security Guard'), o = (await pack.getDocument(e._id)).toObject(), src = `Compendium.${pack.collection}.Actor.${o._id}`; delete o._id; o._stats = { compendiumSource: src };
      const now = [o.system.attributes.willpower.base, o.system.attributes.charisma.base], out = []; for (const [w, c] of [[2, 3], [2, 5]]) { const a = await Actor.create({ ...o, name: 'Corporate Security Guard' }); await a.update({ 'system.attributes.willpower.base': w, 'system.attributes.charisma.base': c }); out.push(a); }
      await game.sr3e.SR3EMigrations.force(); return { ids: out.map(a => a.id), now, got: out.map(a => [a.system.attributes.willpower.base, a.system.attributes.charisma.base]) }; });
    created.push(...r.ids); expect(r.now).toEqual([3, 2]); expect(r.got).toEqual([[3, 2], [2, 5]]);
  });

  test('a specialisation bought with Karma gives its dice: the gun, the blade, Sprint, the skill window (SR3 pp.82, 245)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
    const spec = (name, level) => ({ name, level });
    const id = await make(gm, { name: HERO, ownerUserName: 'Player2', x: 1500, y: 1500, items: [skill('Pistols', 6, { linkedAttribute: 'quickness', specialisations: [spec('Test Pistol', 1), spec('Colt', 3)] }), skill('Athletics', 4, { linkedAttribute: 'body', specialisations: [spec('Running', 1)] }),
      skill('Edged Weapons', 5, { linkedAttribute: 'strength', specialisations: [spec('Test Blade', 3)] }), { name: 'Test Blade', type: 'melee', system: { damage: '(STR)M', category: 'EDG', ready: true } },
      { name: 'Test Pistol', type: 'firearm', system: { damage: '9M', category: 'HPist', mode: 'SS', ammunition: '15(c)', loadedAmmoType: 'regular', loadedRounds: 15, ready: true } }] });
    await make(gm, { name: GOON, type: 'npc', x: 1600, y: 1500 }); await page.waitForFunction(i => game.actors.get(i)?.items.size === 5, id);
    expect(await page.evaluate(i => { const a = game.actors.get(i), I = game.sr3e.SR3EItem; return [I._buildMeleePoolInfo(a, a.items.getName('Test Blade')).skillDice, I.maxAim(a, a.items.getName('Test Pistol'))]; }, id), 'the blade 5 + 3; aim half of 7').toEqual([8, 3]);
    await fireAndForget(page, `await game.actors.get('${id}').items.getName('Test Pistol').rollWeapon();`); await selectTarget(page, GOON); const c = lastCard(page, /Test Pistol/);
    await expect.poll(async () => { if (await c.count()) return true; const d = page.locator('.application.dialog, dialog[open]').last(); if (await d.count()) await press(d.locator('footer button').first()).catch(() => {}); return false; }, { timeout: 30_000 }).toBe(true);
    expect(flat(await c.innerText())).toMatch(/Pistols 6 \(7\) — Test Pistol/);

    await closeDialogs(page); await fireAndForget(page, `const a = game.actors.get('${id}'); await a.sheet.constructor._onRollSkill.call({ actor: a }, {}, { dataset: { itemId: a.items.getName('Pistols').id } });`); const d = box(page, /Roll Skill/); await d.waitFor(); const pool = () => d.locator('#sr-pool').inputValue();
    expect([await d.locator('#sr-spec option').allInnerTexts(), await pool()]).toEqual([['No specialisation used', 'Test Pistol (+1 dice)', 'Colt (+3 dice)'], '6']);
    await d.locator('#sr-spec').selectOption({ label: 'Colt (+3 dice)' }); expect(await pool()).toBe('9'); await d.locator('#sr-skill').selectOption({ label: 'Athletics' }).catch(async () => { await d.locator('#sr-skill').selectOption({ index: 0 }); });
    expect([(await d.locator('#sr-spec option').allInnerTexts())[1], await pool()], 'another skill starts without').toEqual(['Running (+1 dice)', '4']);
    await d.locator('#sr-spec').selectOption({ index: 1 }); await clearChatAll(gm); await press(d.locator('footer button').first()); const r = lastCard(page, /Athletics/); await r.waitFor({ state: 'attached' }); const said = flat(await r.innerText()); expect(said).toMatch(/4 \(5\) — Running/); expect(said).toMatch(/5 dice vs/);
    const dice = await page.evaluate(async i => { const A = game.sr3e.SR3EActor, was = A.rollThen; let got = null; A.rollThen = (_a, p) => { got = p; }; await A.sprint(game.actors.get(i)); A.rollThen = was; return got; }, id); expect(dice, 'Athletics 4, Running +1').toBe(5);
  });

  test('…and at the wheel, in a chase, at a ward, for IVIS; a base raised with the specialisation left where it was (SR3 pp.82, 245)', async ({ janitor }) => {
    const gm = janitor.page, id = await make(gm, { name: HERO, x: 1500, y: 1500, items: [skill('Car', 4, { linkedAttribute: 'reaction', specialisations: [{ name: 'Test Wagon', level: 1 }] }), skill('Sorcery', 5, { linkedAttribute: 'willpower', specialisations: [{ name: 'Astral Combat', level: 3 }] }),
      skill('Small Unit Tactics', 3, { specialisations: [{ name: 'Vehicle Tactics', level: 1 }] }), skill('Pistols', 6, { linkedAttribute: 'quickness', specialisations: [{ name: 'Colt', level: 2 }] }), skill('Rifles', 4, { linkedAttribute: 'quickness', specialisation: 'Remington' })] });
    const r = await gm.evaluate(async id => { const a = game.actors.get(id), at = f => import(`/systems/The2ndChumming3e/scripts/${f}`); const v = await Actor.create({ name: '__TEST Wagon', type: 'vehicle', system: { vehicleType: 'car', driverActorId: id } });
      const ward = Object.values(await at('documents/SR3EWard.js')).find(x => x?._astralSkillInfo), miji = Object.values(await at('SR3EMIJI.js')).find(x => x?._smallUnitTactics), chase = Object.values(await at('SR3EVehicleChase.js')).find(x => x?.prototype?._driverSkillPool);
      const dice = [ward._astralSkillInfo(a).skillDice, miji._smallUnitTactics(a).rating, chase.prototype._driverSkillPool.call({}, { driverActorId: id, vehicleActorId: v.id, chaseVehicleType: 'car' }).pool];
      for (const n of ['Pistols', 'Rifles']) { const s = a.items.getName(n); await s.update({ 'system.rating': s.system.rating + 1 }); }
      return { v: v.id, dice, raised: ['Pistols', 'Rifles'].map(n => { const s = a.items.getName(n).system; return [s.rating, s.specialisations.map(x => x.level)]; }) }; }, id); created.push(r.v);
    expect(r.dice, 'Sorcery 5 + 3; Tactics 3 + 1; Car 4 + 1').toEqual([8, 4, 5]); expect(r.raised, 'the specialisation keeps its own rating').toEqual([[7, [1]], [5, [1]]]);
    await fireAndForget(gm, `const v = game.actors.get('${r.v}'); await v.sheet.render({ force: true });`); const b = gm.locator('[data-action="rollDriving"], [data-action="drivingTest"]').first(); await b.waitFor({ state: 'attached' }); await press(b); const d = box(gm, /Driving Test/i); await d.waitFor(); expect(flat(await d.innerText())).toMatch(/Car 4 \+ 1 \(Test Wagon\)/);
  });

  test('…and jumped into a vehicle\'s gun, out of handcuffs; the skill window\'s category tick adds and removes its die (SR3 pp.82, 154; M&M p.66)', async ({ janitor }) => {
    const gm = janitor.page; await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
    const id = await make(gm, { name: HERO, x: 1500, y: 1500, items: [skill('Gunnery', 4, { specialisations: [{ name: 'Ares Vengeance', level: 3 }] }), skill('Athletics', 4, { linkedAttribute: 'body', category: 'Physical Skills', specialisations: [{ name: 'Escape Artist', level: 3 }] }), skill('Car', 4, { linkedAttribute: 'reaction', category: 'Vehicle Skills' }),
      { name: 'Enhanced Articulation', type: 'bioware', system: { improvedSkillCategory: 'Combat skills, Physical skills, Technical skills, Build/Repair skills, Vehicle skills', improvedSkillDice: 1 } }] });
    await make(gm, { name: GOON, type: 'npc', x: 1700, y: 1500 });
    const st = n => ({ base: n }); const v = await make(gm, { name: '__TEST Wagon', type: 'vehicle', x: 1400, y: 1700, system: { vehicleType: 'car', driverActorId: id, controlMode: 'vcr', attributes: { handling: st(3), speed: st(120), body: st(4), pilot: st(6), sensor: st(3) } } });
    await gm.evaluate(async v => { for (const p of game.packs.filter(x => /vehicle-weapons$/.test(x.collection))) { const e = (await p.getIndex()).find(i => i.name.startsWith('Ares Vengeance')); if (e) { const o = (await p.getDocument(e._id)).toObject(); await game.actors.get(v).createEmbeddedDocuments('Item', [{ name: o.name, type: o.type, system: o.system }]); return; } } throw new Error('no gun'); }, v);
    await fireAndForget(gm, `const w = game.actors.get('${v}').items.find(i => i.name.startsWith('Ares Vengeance')); await w.rollVehicleWeapon();`); await selectTarget(gm, GOON); const shot = lastCard(gm, /Ares Vengeance/);
    await expect.poll(async () => { if (await shot.count()) return true; const d = gm.locator('.application.dialog, dialog[open]').last(); if (await d.count()) await press(d.locator('footer button').first()).catch(() => {}); return false; }, { timeout: 30_000 }).toBe(true);
    expect(flat(await shot.innerText())).toMatch(/Gunnery 4 \(7\) — Ares Vengeance/);

    await closeDialogs(gm); await gm.evaluate(() => { const b = document.querySelector('.sr3e-escape-btn, #sr3e-escape-btn'); if (!b) throw new Error('no Escape Artist button'); b.click(); }); let d = box(gm, /Escape Artist/); await d.waitFor(); await d.locator('#ea-actor').selectOption({ label: HERO });
    await expect(d.locator('#ea-preview-pool')).toHaveText('7 (Athletics +3 spec)'); await d.locator('#ea-restraint').selectOption('1'); await press(d.locator('footer button').first()); const out = lastCard(gm, /Escape Artist \(Handcuffs\)/); await out.waitFor({ state: 'attached' }); expect(flat(await out.innerText())).toMatch(/7 dice vs TN 6/);

    await closeDialogs(gm); await fireAndForget(gm, `const a = game.actors.get('${id}'); await a.sheet.constructor._onRollSkill.call({ actor: a }, {}, { dataset: { itemId: a.items.getName('Athletics').id } });`); d = box(gm, /Roll Skill/); await d.waitFor(); const pool = () => d.locator('#sr-pool').inputValue(), cat = d.locator('#sr-cat');
    expect([await cat.isChecked(), await pool()], 'on by itself').toEqual([true, '5']); await cat.evaluate(e => e.click()); expect(await pool()).toBe('4'); await cat.evaluate(e => e.click()); await d.locator('#sr-spec').selectOption({ index: 1 }); expect(await pool(), '4 + 3 + 1').toBe('8');
    await d.locator('#sr-skill').selectOption(await gm.evaluate(i => game.actors.get(i).items.getName('Car').id, id)); expect([await cat.isChecked(), await pool()], 'a Vehicle skill asks first').toEqual([false, '4']);
  });
});
