/**
 * What an updated world does to things already in it — LIVE-CHECKS.md "Meet the contact", "Blood spirits", §§97, 98, 117-121, 149, 152, 195, 198, 232, 251: each old copy is put
 * back to what an earlier version shipped, the whole migration runs, the figure or picture is right, a value typed or a picture chosen by hand stays, and a second run writes nothing.
 */
import { test, expect } from './fixtures.mjs';
import { fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const flat = s => s.replace(/\s+/g, ' ').trim();
const MINE = 'worlds/test-shadowrun/my-own.png';

test.describe('old copies refreshed', () => {
  test.describe.configure({ timeout: 240_000 });
  let gm, page, created = [];
  test.beforeEach(async ({ janitor, player2 }) => { gm = janitor.page; page = player2.page; for (const p of [gm, page]) p.setDefaultTimeout(15_000); await closeDialogs(page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = []; });
  test.afterEach(async () => { await closeDialogs(page, gm); await gm.evaluate(async ids => { for (const i of ids) await game.actors.get(i)?.sheet?.close({ animate: false }); }, created); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm); });

  test('pictures: an implant, a carbine, a drug, a spell, a drone and a spirit leave the old picture; a chosen one stays', async () => {
    const r = await gm.evaluate(async MINE => {
      const I = await import('/systems/The2ndChumming3e/scripts/data/item-icons.mjs'), stock = t => I.TYPE_ART?.[t] ?? 'icons/svg/item-bag.svg', bag = { cyberware: stock('cyberware'), bioware: stock('bioware'), firearm: stock('firearm'), drug: stock('drug'), spell: stock('spell') };
      const a = await Actor.create({ name: '__TEST Old Pictures', type: 'character' });
      const kinds = [['Obvious Cyberarm', 'cyberware', { cyberwareCategory: 'Cyberlimbs' }], ['Muscle Toner', 'bioware', { biowareCategory: 'Standard' }], ['Old Carbine', 'firearm', { category: 'Carb' }], ['Kamikaze', 'drug', {}], ['Manabolt', 'spell', { category: 'Combat', type: 'Mana' }]];
      await a.createEmbeddedDocuments('Item', kinds.flatMap(([name, type, system]) => [{ name, type, system }, { name: `Mine ${name}`, type, system }]));
      await a.updateEmbeddedDocuments('Item', a.items.map(i => ({ _id: i.id, img: i.name.startsWith('Mine') ? MINE : bag[i.type] })));
      const pack = game.packs.find(p => /r3-vehicles|sr3-vehicles|drones/.test(p.collection) && [...p.index].some(e => /drone/i.test(e.name))), o = (await pack.getDocument([...pack.index].find(e => /drone/i.test(e.name))._id)).toObject(); delete o._id; delete o._stats;
      const [d1, d2] = [await Actor.create({ ...o, name: '__TEST Drone Old' }), await Actor.create({ ...o, name: '__TEST Drone Mine' })]; const right = d1.img; await d1.update({ img: 'icons/svg/mystery-man.svg' }); await d2.update({ img: MINE });
      const S = game.sr3e.SR3ESpiritSummoning, me = await Actor.create({ name: '__TEST Conj', type: 'character' }), s1 = await S._createSpiritActor(me, S.TYPES.fire_elemental, 4, 1), s2 = await S._createSpiritActor(me, S.TYPES.city_spirit, 4, 1);
      const neon = I.spiritCategoryIcon('elemental'), was = [s1.img, s1.prototypeToken.texture.src]; await s1.update({ img: neon, 'prototypeToken.texture.src': neon }); await s2.update({ img: MINE });
      const before = Object.fromEntries(a.items.map(i => [i.name, i.img])); await game.sr3e.SR3EMigrations.force(); const again = await game.sr3e.SR3EMigrations.force(), note = a.items.getName('Kamikaze').system.notes; const list = Object.fromEntries(a.items.map(i => [i.name, i.img]));
      const ok = {}; for (const [n, p] of Object.entries(list)) if (!n.startsWith('Mine')) ok[n] = (await fetch(`/${p}`)).ok;
      return { ids: [a, d1, d2, me, s1, s2].map(x => x.id), before, list, ok, again, note, drone: [d1.img, right, d2.img], neon, was, spiritArt: I.spiritIcon('elemental', 'fire_elemental'), spirit: [s1.img, s1.prototypeToken.texture.src, s2.img] }; }, MINE);
    created.push(...r.ids); console.log('ZPICS', r.again, r.note.slice(0, 200), JSON.stringify(r.drone)); expect(r.again, 'the second run').toBe(0); expect(r.note, 'a drug has only Notes: its help text used to go to a field that does not exist').toMatch(/What it does/);
    for (const [n, stem] of [['Obvious Cyberarm', 'cyber-arm'], ['Muscle Toner', 'bio-muscle'], ['Old Carbine', 'carbine'], ['Kamikaze', 'drug-'], ['Manabolt', 'spell-combat-mana']]) { expect(r.list[n], n).toContain(stem); expect(r.list[n]).not.toBe(r.before[n]); expect(r.ok[n], `${n}: the file is served`).toBe(true); expect(r.list[`Mine ${n}`]).toBe(MINE); }
    expect(r.drone[0]).toMatch(/drone-/); expect(r.drone[0]).toBe(r.drone[1]); expect(r.drone[2]).toBe(MINE); expect(r.neon).not.toBe(r.was[0]); expect(r.spiritArt).toMatch(/fire-elemental/); expect(r.spirit).toEqual([r.spiritArt, r.spiritArt, MINE]);
  });

  test('figures: contacts\' grades and Level, a Reach, a sling, a glove, a deck, a spell, a blind token — on actors and an unlinked token', async () => {
    const r = await gm.evaluate(async () => {
      const cp = game.packs.get('The2ndChumming3e.sr3e-mr-johnsons-contacts'), load = async (n, name) => { const e = [...cp.index].find(x => x.name === n), o = (await cp.getDocument(e._id)).toObject(); delete o._id; o._stats = { compendiumSource: `Compendium.${cp.collection}.Actor.${e._id}` }; return Actor.create({ ...o, name }); };
      const old = async (a, hand) => { const w = a.items.getName('Wired Reflexes [2]'), s = a.items.getName('Smartlink II'); await w.update({ system: { grade: 'Standard', essenceCost: 3, essenceCostBase: 0, cost: 165000, costBase: 0 } }); await s.update({ system: { grade: 'Standard', essenceCost: 0.5, essenceCostBase: 0, cost: hand ? 9999 : 3500, costBase: 0 } }); };
      const grade = a => ['Wired Reflexes [2]', 'Smartlink II'].map(n => { const s = a.items.getName(n).system; return [s.grade, s.essenceCost, s.cost]; });
      const merc = await load('Mercenary', '__TEST Merc'), m2 = await load('Mercenary', '__TEST Merc Token'); const ships = grade(merc); await old(merc, true); const [tok] = await canvas.scene.createEmbeddedDocuments('Token', [{ ...(await m2.getTokenDocument({ x: 1700, y: 1500 })).toObject(), actorLink: false }]); await old(tok.actor, false);
      const pc = await Actor.create({ name: '__TEST Old Kit', type: 'character' }); await pc.createEmbeddedDocuments('Item', [
        { name: 'Staff', type: 'melee', system: { category: 'POL', reach: 0 } }, { name: 'Sword', type: 'melee', system: { category: 'EDG', reach: 0 } }, { name: 'Katana', type: 'melee', system: { category: 'EDG', reach: 3 } },
        { name: 'Shock Glove', type: 'melee', system: { description: 'A glove. By hand: counting discharges.' } }, { name: 'Shock Gloves', type: 'melee', system: { description: 'The GM wrote this.' } },
        { name: 'Old Fixer', type: 'contact', system: { level: 1, loyalty: 5, connection: 2 } }, { name: 'New Fixer', type: 'contact', system: { level: 2 } }]);
      const find = async (re, name) => { for (const p of game.packs.filter(x => re.test(x.collection))) { const e = [...p.index].find(i => i.name === name); if (e) { const o = (await p.getDocument(e._id)).toObject(); delete o._id; return o; } } throw new Error(name); };
      const sl = game.packs.find(p => [...p.index].some(e => /^Sling Shot/.test(e.name))), so = (await sl.getDocument([...sl.index].find(e => /^Sling Shot/.test(e.name))._id)).toObject(); delete so._id; so.system.description = so.system.description.replace('(Projectile Weapons)', '(Throwing Weapons)') + '<p>Mine too.</p>';
      const deck = await find(/mdf-cyberdecks/, 'Sony CTY-360'), hands = await find(/mm-cyberware/, 'Flex Hands'), night = await find(/mits-spells/, 'Nightvision'), want = { deck: [deck.system.attributes.firewall.base, deck.system.attributes.response.base, deck.system.description], hands: [hands.system.cost, hands.system.description], night: [night.system.target, night.system.drain, night.system.description] };
      const od = foundry.utils.deepClone(deck); Object.assign(od.system.attributes.firewall, { base: 1, value: 1 }); Object.assign(od.system.attributes.response, { base: 0, value: 0 });
      const { describeSpell } = await import('/systems/The2ndChumming3e/scripts/data/spell-descriptions.mjs'), on = { ...night, system: { ...night.system, target: '6(R)', drain: '+1(M)' } }; on.system.description = describeSpell(on);
      await pc.createEmbeddedDocuments('Item', [so, od, { ...hands, system: { ...hands.system, cost: 0 } }, on]);
      await pc.items.getName('Staff').update({ 'system.reach': 0 }); await pc.items.getName('Sword').update({ 'system.reach': 0 });
      await pc.update({ 'prototypeToken.sight.enabled': false }); const [mine] = await canvas.scene.createEmbeddedDocuments('Token', [(await pc.getTokenDocument({ x: 1500, y: 1500 })).toObject()]); const car = await Actor.create({ name: '__TEST Old Car', type: 'vehicle', prototypeToken: { sight: { enabled: false } } }); await car.update({ 'prototypeToken.sight.enabled': false });
      const oldNight = pc.items.getName('Nightvision').system.description, pre = [pc.prototypeToken.sight.enabled, mine.sight.enabled, pc.items.getName('Staff').system.reach, grade(tok.actor)];
      const n = await game.sr3e.SR3EMigrations.force(), again = await game.sr3e.SR3EMigrations.force(), it = x => pc.items.getName(x).system, text = s => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      const sling = pc.items.find(i => /^Sling Shot/.test(i.name)).system.description, c = it('Old Fixer');
      pc.sheet._activeTab = 'contacts'; await pc.sheet.render({ force: true }); await new Promise(z => setTimeout(z, 500)); const cells = [...pc.sheet.element.querySelectorAll('.item-cell[title]')].filter(e => /Level|dice|Opposed/i.test(e.title)).map(e => [[...e.querySelectorAll('span')].filter(x => /gold/.test(x.getAttribute('style'))).length, e.title]), sheetText = pc.sheet.element.textContent;
      return { oldNight, ids: [merc, m2, pc, car].map(a => a.id), ships, pre, n, again, world: grade(merc), token: grade(tok.actor), reach: ['Staff', 'Sword', 'Katana'].map(x => it(x).reach), glove: [it('Shock Glove').description, it('Shock Gloves').description], contact: [c.level, c.loyalty, c.connection, it('New Fixer').level], cells, columns: /Loyalty|Connection/.test(sheetText), sling: text(sling),
        want, deck: [it('Sony CTY-360').attributes.firewall.base, it('Sony CTY-360').attributes.response.base, it('Sony CTY-360').description], hands: [it('Flex Hands').cost, it('Flex Hands').description], night: [it('Nightvision').target, it('Nightvision').drain, it('Nightvision').description], sight: [pc.prototypeToken.sight.enabled, canvas.scene.tokens.get(mine.id).sight.enabled, car.prototypeToken.sight.enabled] }; });
    created.push(...r.ids); console.log('ZFIG', JSON.stringify(r).slice(0, 5000)); expect(r.again, 'the second run').toBe(0);
    expect(r.pre.slice(0, 3)).toEqual([false, false, 0]); expect(r.token, 'the unlinked token').toEqual([['Alpha', 2.4, 330000], ['Alpha', 0.4, 7000]]); expect(r.token).toEqual(r.ships); expect(r.world, 'a price typed by hand').toEqual([['Alpha', 2.4, 330000], ['Standard', 0.5, 9999]]);
    expect(r.reach).toEqual([2, 1, 3]); expect(r.glove[0]).not.toMatch(/By hand/); expect(r.glove[0]).toMatch(/^A glove\. Charges:/); expect(r.glove[1]).toBe('The GM wrote this.');
    expect(r.contact).toEqual([3, 0, 0, 2]); expect(r.columns).toBe(false); expect(r.cells.map(c => c[0]).sort(), 'dots lit').toEqual([2, 3]); expect(r.cells.find(c => c[0] === 3)[1]).toMatch(/\+2 Etiquette dice.*Opposed Willpower \(6\)/); expect(r.sling).toMatch(/Roll it from the sheet \(Projectile Weapons\)/); expect(r.sling).toMatch(/Mine too\./);
    expect(r.deck).toEqual(r.want.deck); expect(r.hands[0]).toBe(r.want.hands[0]); expect(r.oldNight).toContain('+1(M)'); expect(r.night.slice(0, 2)).toEqual(['6(V)', '+1(L)']); expect(r.night[2], 'its text quotes the new Drain').toContain('+1(L)'); expect(r.night[2]).not.toContain('+1(M)'); expect(r.sight).toEqual([true, false, false]);
  });

  test('the Summon window: the six terrain spirits, and Blood Spirits with the ritual, the caps and a warning for a player without Sacrificing (MitS p.134)', async () => {
    const a = await createTestActor(gm, { name: '__TEST Blood Mage', ownerUserName: 'Player2', x: 1300, y: 1500, system: { magicType: 'Full Magician', attributes: { willpower: { base: 5 }, charisma: { base: 5 }, magic: { base: 6 } } }, items: [{ name: 'Conjuring', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } }] }); created.push(a.id);
    const open = async p => { await fireAndForget(p, `await game.sr3e.SR3ESpiritSummoning.openSummonDialog(game.actors.get('${a.id}'));`); const d = p.locator('.application.dialog').filter({ has: p.locator('#sr3e-spirit-type') }).last(); await d.waitFor(); return d; };
    let d = await open(page); const groups = await d.locator('#sr3e-spirit-type optgroup').evaluateAll(l => l.map(g => [g.label, [...g.children].map(o => o.textContent.trim())])); console.log('ZLIST', JSON.stringify(groups)); const all = groups.flatMap(g => g[1]).join('|'); for (const s of ['Sea', 'Hearth', 'Prairie', 'Mist', 'Storm', 'Lake']) expect(all).toMatch(new RegExp(`(^|\\|)${s} Spirit`)); expect(groups.find(g => /Blood/.test(g[0]))[1].length).toBeGreaterThan(0);
    const blood = async d => { const v = await d.locator('#sr3e-spirit-type optgroup[label*="Blood"] option').first().getAttribute('value'); await d.locator('#sr3e-spirit-type').selectOption(v); const f = d.locator('input[id*="force"]').first(); await f.fill('4'); await d.page().waitForTimeout(300); return { cost: flat(await d.locator('#sr3e-blood-cost').innerText()), warn: await d.locator('#sr3e-blood-warn').isVisible(), go: await d.locator('footer button, .form-footer button').first().isEnabled() }; };
    const first = await blood(d); console.log('ZBLOOD', JSON.stringify(first)); expect(first.cost).toMatch(/4 hours/); expect(first.cost).toMatch(/sacrifice/i); expect(first.cost).toMatch(/Force/); expect(first.cost).toMatch(/MitS p\.134/); expect([first.warn, first.go]).toEqual([true, true]); await closeDialogs(page);
    await gm.evaluate(i => game.actors.get(i).createEmbeddedDocuments('Item', [{ name: 'Metamagic: Sacrificing', type: 'gear' }]), a.id); await page.waitForFunction(i => game.actors.get(i).items.getName('Metamagic: Sacrificing'), a.id); d = await open(page); expect((await blood(d)).warn).toBe(false); await closeDialogs(page);
    await gm.evaluate(i => game.actors.get(i).items.getName('Metamagic: Sacrificing').delete(), a.id); d = await open(gm); expect((await blood(d)).warn, 'the GM is not warned').toBe(false); await closeDialogs(gm);
  });
});
