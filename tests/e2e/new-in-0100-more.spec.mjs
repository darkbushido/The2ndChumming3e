/**
 * More of 0.10.0 in a live world — LIVE-CHECKS.md §§244, 250, 251, 252, 259, 261, 262: what a cancelled typed roll gives back, the patches, the
 * Spell Pool cap, flechette blasts, Matrix Defragged's icons, and the packs' corrected figures.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, selectTarget } from './foundry.mjs';

const HERO = '__TEST Typed Hero', PAL = '__TEST Patched Pal', HOST = '__TEST Red Host';
const flat = s => s.replace(/\s+/g, ' ').trim();
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const press = loc => loc.evaluate(e => e.click());
const attributes = { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 4 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 } };
const skill = (name, rating, more = {}) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'intelligence', category: 'Active', ...more } });

test.describe('more of 0.10.0', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [], was = null;
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page, player3.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    was = await gm.evaluate(s => ({ gmApprovesTN: game.settings.get(s, 'gmApprovesTN'), matrixRuleset: game.settings.get(s, 'matrixRuleset') }), SYSTEM);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    await player2.page.evaluate(s => game.settings.set(s, 'physicalDice', false), SYSTEM).catch(() => {});
    if (was) await gm.evaluate(async ({ s, was }) => { for (const [k, v] of Object.entries(was)) if (game.settings.get(s, k) !== v) await game.settings.set(s, k, v); }, { s: SYSTEM, was });
    await closeDialogs(player2.page, player3.page, gm); await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const make = async (gm, o) => { const a = await createTestActor(gm, { ownerUserName: null, system: { attributes }, ...o }); created.push(a.id); return a.id; };
  const card = async (page, re) => { const c = page.locator(`${CHAT_LOG} .message`, { hasText: re }).last(); await c.waitFor({ state: 'attached' }); return flat(await c.innerText()); };

  test('typed dice: a cancelled shot gives the Combat Pool back once; a cancelled soak leaves its button', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
    const id = await make(gm, { name: HERO, ownerUserName: 'Player2', x: 1500, y: 1500, items: [skill('Pistols', 6, { linkedAttribute: 'quickness' }),
      { name: 'Test Pistol', type: 'firearm', system: { damage: '9M', category: 'HPist', mode: 'SS', ammunition: '15(c)', loadedAmmoType: 'regular', loadedRounds: 15, ready: true } }] });
    await make(gm, { name: PAL, type: 'npc', x: 1600, y: 1500 });
    await page.evaluate(s => game.settings.set(s, 'physicalDice', true), SYSTEM);
    const spent = () => gm.evaluate(i => game.actors.get(i).system.combatPoolSpent ?? null, id), before = await spent();
    await fireAndForget(page, `await game.actors.get('${id}').items.getName('Test Pistol').rollWeapon();`); await selectTarget(page, PAL);
    const typed = box(page, /Physical Dice/), seen = [];
    let asked = 0;
    await expect.poll(async () => { if (await typed.count()) return true; const d = page.locator('.application.dialog, dialog[open]').last();
      if (await d.count()) { seen.push(flat(await d.locator('.window-title').innerText().catch(() => ''))); const f = d.locator('input[id*="pool" i], input[id*="cp" i]').first(); if (await f.count()) { await f.evaluate(e => { e.value = 3; for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); }).catch(() => {}); asked = 3; }
        await press(d.locator('button[data-action="confirm"], button[data-action="roll"], footer button').first()).catch(() => {}); } return false; }, { timeout: 40_000, intervals: [500] }).toBe(true);
    console.log('SHOT', JSON.stringify(seen), 'pool before', before, 'while asked', await spent(), 'asked', asked);
    expect(asked, 'a Combat Pool field was filled').toBe(3);
    const cards = await gm.locator(`${CHAT_LOG} .message`).count();
    await press(typed.locator('button[data-action="cancel"]')); await typed.waitFor({ state: 'detached' }); await page.waitForTimeout(1500);
    expect(await spent(), 'handed back, once').toBe(before); expect(await gm.locator(`${CHAT_LOG} .message`).count(), 'nothing posted').toBe(cards);

    await gm.evaluate(i => game.actors.get(i)._postSoakCard({ targetActorId: i, stagedPower: 9, stagedLevel: 'M', isStun: false, rawDamage: '9M' }), id);
    const btn = page.locator(`${CHAT_LOG} .sr-soak-card button`).last(); await btn.waitFor({ state: 'attached' });
    for (let i = 0; i < 2; i++) { await expect(btn).toBeEnabled(); await press(btn); await typed.waitFor(); await press(typed.locator(`button[data-action="${i ? 'confirm' : 'cancel'}"]`)); await typed.waitFor({ state: 'detached' }); await page.waitForTimeout(800); }
    expect(await card(gm, /successes entered/)).toBeTruthy();
  });

  test('patches meet implants, and Heal\'s Spell Pool stops at the Sorcery dice (SR3 pp.129, 181, 305)', async ({ janitor }) => {
    const gm = janitor.page;
    const hurt = await make(gm, { name: PAL, x: 1600, y: 1500, items: [{ name: 'Filter: Blood', type: 'cyberware', system: { rating: 2 } }, { name: 'Antidote Patch [5]', type: 'gear', system: { quantity: 1 } }] });
    const mage = await make(gm, { name: HERO, x: 1500, y: 1500, system: { attributes: { ...attributes, magic: { base: 6 } }, magicType: 'Full Magician' }, items: [skill('Sorcery', 3, { linkedAttribute: 'willpower', category: 'Magical skills', specialisations: [{ name: 'Spellcasting', level: 2 }] })] });
    const step = async (s, fill) => { await clearChatAll(gm); await fireAndForget(gm, `await game.sr3e.SR3EHealing.setup(game.actors.get('${hurt}'), '${s}');`); const d = box(gm, s === 'magic' ? /Magical healing/ : /Stabilize/); await d.waitFor(); const said = flat(await d.innerText()); await fill(d); await press(d.locator('footer button').first()); return said; };
    await gm.evaluate(i => game.actors.get(i).update({ 'system.wounds.physical.value': 10 }), hurt);
    const said = await step('stabilize', d => d.locator('[data-f="how"]').selectOption('trauma')); const trauma = await card(gm, /Trauma patch — /); console.log('TRAUMA', said.slice(0, 700), '|', trauma);
    expect(said).toMatch(/no dice — a blood filter stops it/); expect(trauma).toMatch(/Natural Body 5 vs TN 6 \(4 \+ blood filter 2\)/);
    await gm.evaluate(i => game.actors.get(i).items.find(x => x.name.startsWith('Filter: Blood')).delete(), hurt);
    await step('stabilize', d => d.locator('[data-f="how"]').selectOption('trauma')); const plain = await card(gm, /Trauma patch — /); console.log('PLAIN', plain); expect(plain).toMatch(/Natural Body 5 \+ antidote patch 5 vs TN 4/);
    await gm.evaluate(i => game.actors.get(i).update({ 'system.wounds.physical.value': 3 }), hurt);
    await step('magic', async d => { await d.locator('[data-f="casterId"]').selectOption(mage); await d.locator('[data-f="spellPool"]').fill('9'); }); const heal = await card(gm, /Heal \(Force/); console.log('HEAL', heal.slice(0, 300));
    expect(heal).toMatch(/Sorcery 3 \(Spellcasting 5\) \+ 5 Spell Pool \(capped at the Sorcery dice/);
  });

  test('a flechette blast meets the better of Ballistic and twice Impact (SR3 pp.116, 119)', async ({ janitor }) => {
    const gm = janitor.page, id = await make(gm, { name: PAL, x: 1600, y: 1500, items: [{ name: 'Test Jacket', type: 'armor', system: { ballistic: 5, impact: 3 } }] });
    const tn = await gm.evaluate(async ({ id, s }) => { const a = game.actors.get(id); await a.items.getName('Test Jacket').setFlag(s, 'worn', true); await a._postSoakCard({ targetActorId: id, stagedPower: 10, stagedLevel: 'S', isStun: false, rawDamage: '10S(f)', areaBlast: true, ammoType: 'flechette' }); }, { id, s: SYSTEM }).then(async () => { await card(gm, /Resist Damage/); return gm.locator(`${CHAT_LOG} .sr-soak-tn`).last().inputValue(); });
    expect(tn, 'Power 10 − 6').toBe('4');
  });

  test('Matrix Defragged icons: ten boxes, their own damage, the host\'s tier, Tortoise and alerts (MDF pp.10-36)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(s => game.settings.set(s, 'matrixRuleset', 'defragged'), SYSTEM); await page.waitForFunction(s => game.settings.get(s, 'matrixRuleset') === 'defragged', SYSTEM);
    const out = await gm.evaluate(async names => { const host = await Actor.create({ name: names.HOST, type: 'host', system: { systemRating: 5, securityTierName: 'Red', securityTierThreshold: 4 } });
      const mk = (name, type, system) => Actor.create({ name: `__TEST ${name}`, type, system }); const A = game.sr3e.SR3EActor;
      const small = await mk('Killer 2', 'ic', { rating: 2, icType: 'Killer', damage: '' }), big = await mk('Killer 8', 'ic', { rating: 8, icType: 'Killer', damage: '' });
      const own = await mk('Agent Own', 'agent', { rating: 4, utilities: [{ name: 'Attack: Deadly (Overload)' }] }), bare = await mk('Agent Bare', 'agent', { rating: 4, utilities: [] });
      await small.update({ 'system.activeHostId': host.id, 'system.deployed': true, 'system.woundValue': 3 }); await bare.update({ 'system.activeHostId': host.id });
      const p = async a => { const x = await A._buildCCParticipant(a); return [a.system.derived.woundMax, x.tn, x.damageCode, x.firewall]; };
      const r = { ids: [host, small, big, own, bare].map(a => a.id), host: host.id, small: await p(small), big: await p(big), own: await p(own), bare: await p(bare), tier: [small.system.hostSecurityTier, bare.system.hostSecurityTier, big.system.hostSecurityTier] };
      await small.update({ 'system.hostSecurityTier': 'Blue' }); r.hand = small.system.hostSecurityTier; return r; }, { HOST });
    created.push(...out.ids); console.log('ICONS', JSON.stringify(out));
    expect(out.small).toEqual([10, 6, '2S', 4]); expect(out.big.slice(0, 3)).toEqual([10, 4, '8S']); expect(out.own[2]).toBe('4D'); expect(out.bare[2]).toBe('4L'); expect(out.bare[3]).toBe(4);
    expect(out.tier).toEqual(['Red', 'Red', 'Green']); expect(out.hand).toBe('Blue');

    const id = await make(gm, { name: HERO, ownerUserName: 'Player2', x: 1500, y: 1500, system: { attributes, matrixUserMode: 'TRM', activeHostId: out.host }, items: [skill('Computer', 4), skill('Hacking', 6), { name: 'Test Deck', type: 'cyberdeck', system: { attributes: { mpcp: { base: 6 }, firewall: { base: 2 } } } }] });
    await gm.evaluate(async ({ id, host }) => { const a = game.actors.get(id); await a.update({ 'system.equippedCyberdeck': a.items.getName('Test Deck').id }); await game.actors.get(host).update({ 'system.alertCount': 1, ownership: { default: 1 } }); }, { id, host: out.host });
    await page.waitForFunction(({ id, h }) => game.actors.get(id)?.system.equippedCyberdeck && game.actors.get(h)?.system.alertCount === 1, { id, h: out.host });
    const prompt = async (p, re) => { await fireAndForget(page, `await game.actors.get('${id}').rollNodePrompt(${JSON.stringify(p)}, null);`); const d = box(page, re); await d.waitFor(); const r = { said: flat(await d.innerText()), tn: await d.locator('#np-tn').inputValue() }; await press(d.locator('button[data-action="cancel"]')); await d.waitFor({ state: 'detached' }); return r; };
    const look = await prompt({ name: 'Access Datafile', test: 'Computer vs System Rating' }, /Access Datafile/), hack = await prompt({ name: 'Reboot Node', test: 'Passcodes or Hacking vs Sys/Sec' }, /Reboot Node/); console.log('PROMPTS', JSON.stringify([look, hack]));
    expect(look.said).toMatch(/Tortoise \+2/); expect(look.said).toMatch(/Computer: 4/); expect(look.tn, 'System 5 + Tortoise 2, no alert').toBe('7');
    expect(hack.said).toMatch(/Hacking: 6/); expect(hack.said).toMatch(/Threshold: 4/); expect(hack.tn, '…and the alert +2').toBe('9');
  });

  test('the installed packs read the printed figures (LBB pp.40-54, MDF p.35, MitS, CC)', async ({ janitor }) => {
    const got = await janitor.page.evaluate(async () => { const all = async (id, ...names) => { const p = game.packs.get(`The2ndChumming3e.${id}`), out = {}; for (const n of names) { const e = [...p.index].find(x => x.name === n); if (!e) { out[n] = null; continue; } const d = await p.getDocument(e._id); out[n] = Object.fromEntries(Object.entries(d.system.attributes).map(([k, v]) => [k, v.value ?? v.base])); out[n].skills = d.items.filter(i => i.type === 'skill').map(i => `${i.name} ${i.system.rating}`).join(', ').slice(0, 260); } return out; };
      const find = async name => { for (const p of game.packs.filter(p => p.metadata.type === 'Item')) { const e = [...p.index].find(x => x.name.startsWith(name)); if (e) return (await p.getDocument(e._id)).system; } return null; };
      const c = await all('sr3e-mr-johnsons-contacts', 'Freedom Fighter', 'Mercenary', 'Triad Member', 'Ghoul', 'Street Vendor');
      const deck = await find('Sony CTY-360'), night = await find('Nightvision'), cord = await find('Power Cord'), pack = game.packs.get('The2ndChumming3e.sr3e-mr-johnsons-contacts');
      return { c, deck: deck && [deck.attributes.firewall.base, deck.attributes.response.base], night: night && [night.target, night.drain], cord: cord?.cost, folder: (f => f && [...pack.index].filter(e => e.folder === f.id).length)(pack.folders.find(f => /Matrix Contacts/i.test(f.name))) }; });
    console.log('PACKS', JSON.stringify(got));
    expect([got.c['Freedom Fighter'].quickness, got.c['Freedom Fighter'].strength]).toEqual([5, 7]); expect([got.c.Mercenary.body, got.c.Mercenary.quickness, got.c.Mercenary.strength]).toEqual([7, 6, 7]);
    expect([got.c['Triad Member'].quickness, got.c['Triad Member'].reaction]).toEqual([7, 9]); expect(got.c['Street Vendor'].skills).toMatch(/Pistols 2/);
    expect(got.deck).toEqual([0, 1]); expect(got.night).toEqual(['6(V)', '+1(L)']); expect(Number(got.cord)).toBe(150); expect(got.folder).toBe(8);
  });
});
