/**
 * Cancel means cancel — every window of every common flow, one after another (LIVE-CHECKS.md §238). Until 2026-12-24 Cancel in Select Target
 * attacked the first person listed, and no play had ever pressed it. For each flow: cancel the first window, then the second, and so on; after
 * each, no actor may have changed, nothing may be in chat, on the map or on the turn order, and no window may be left open. ✕ and Cancel alternate.
 */
import { test, expect } from './fixtures.mjs';
import { fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const HERO = '__TEST Hero', FOE = '__TEST Foe', SPIRIT = '__TEST Spirit', SPIRIT2 = '__TEST Other Spirit';
const H = `game.actors.getName('${HERO}')`;
const item = n => `await ${H}.items.getName('${n}')`;

test.describe('Cancel means cancel', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [], regions = [], fights = [];
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    regions = await gm.evaluate(() => canvas.scene.regions.map(r => r.id));
    const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 5 }, charisma: { base: 5 }, intelligence: { base: 6 }, willpower: { base: 6 }, magic: { base: 6 } };
    const skill = (name, rating, linkedAttribute) => ({ name, type: 'skill', system: { rating, linkedAttribute } });
    const spell = (name, system) => ({ name, type: 'spell', system: { type: 'Mana', target: 'W', drain: '(DL+1)', range: 'LOS', duration: 'Instant', force: 6, category: 'Combat', ...system } });
    const gun = name => ({ name, type: 'firearm', system: { category: 'HPist', damage: '9M', mode: 'SA', loadedRounds: 40, ammoMax: 40, concealability: 5, ready: true } });
    const knife = name => ({ name, type: 'melee', system: { damage: '(STR)L', reach: 0, category: 'EDG', ready: true } });
    const gear = [skill('Pistols', 6, 'quickness'), skill('Edged Weapons', 5, 'strength'), skill('Throwing Weapons', 5, 'strength'), skill('Sorcery', 6, 'willpower'), skill('Conjuring', 6, 'willpower'), skill('Aura Reading', 3, 'intelligence'),
      gun('Test Pistol'), knife('Test Knife'), { ...knife('Test Club'), system: { ...knife('x').system, category: 'CLB', damage: '(STR+1)M Stun' } }, { ...gun('Test Rifle'), system: { ...gun('x').system, category: 'SRifle', damage: '7S' } },
      { name: 'Test Grenade', type: 'thrown', system: { category: 'Gren', isAoE: true, damage: '10S', blast: '-1/m', quantity: 9, ready: true } }, { name: 'Test Shuriken', type: 'thrown', system: { category: 'Shu', damage: '(STR)L', quantity: 9, ready: true } },
      spell('Test Bolt'), spell('Test Ball', { type: 'Physical', target: 'B', range: 'LOS (A)' }), spell('Test Buff', { category: 'Health', target: '4', duration: 'Sustained', drain: '(F/2)M' }), spell('Test Sense', { category: 'Detection', target: '4', duration: 'Sustained', range: 'T (A)', drain: '(F/2)M' })];
    const make = async o => { const a = await createTestActor(gm, o); created.push(a.id); return a; };
    await make({ name: HERO, ownerUserName: 'Player2', x: 1400, y: 1700, system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic', astralMode: 'dual' }, items: gear });
    await make({ name: FOE, type: 'npc', x: 1500, y: 1700, system: { attributes, astralMode: 'dual' }, items: [skill('Edged Weapons', 4, 'strength'), knife('Foe Knife')] });
    for (const [name, x] of [[SPIRIT, 1600], [SPIRIT2, 1700]]) {
      const s = await make({ name, type: 'npc', x, y: 1700, system: { attributes, astralMode: 'dual' } });
      await gm.evaluate(id => game.actors.get(id).update({ 'flags.The2ndChumming3e': { isSpirit: true, force: 4, spiritTypeKey: 'fire_elemental' } }), s.id);
    }
    // The mouse has its own plays: here the blast lands on the foe.
    await player2.page.evaluate(foe => { const I = game.sr3e.SR3EItem; window.__place ??= I._placeBlastTemplate;
      I._placeBlastTemplate = async (_a, radius) => ({ center: { ...game.scenes.active.tokens.find(t => t.name === foe).object.center }, radius }); }, FOE);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    await player2.page.evaluate(() => { if (window.__place) game.sr3e.SR3EItem._placeBlastTemplate = window.__place; delete window.__place; }).catch(() => {});
    await closeDialogs(player2.page, player3.page, gm);
    await gm.evaluate(async o => { await canvas.scene.deleteEmbeddedDocuments('Region', canvas.scene.regions.filter(r => !o.includes(r.id)).map(r => r.id)); }, regions);
    await gm.evaluate(async ids => { for (const id of ids) await game.combats.get(id)?.delete(); }, fights); fights = [];
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  /** Everything a cancelled flow must leave alone. */
  const state = gm => gm.evaluate(() => { const strip = o => JSON.parse(JSON.stringify(o, (k, v) => (k === '_stats' ? undefined : v)));
    const s = canvas.scene; return { actors: Object.fromEntries(game.actors.filter(a => a.name.startsWith('__TEST')).map(a => [a.name, strip(a.toObject())])),
      tokens: s.tokens.filter(t => t.name.startsWith('__TEST')).map(t => [t.name, t.x, t.y, strip(t.delta?.toObject?.() ?? {})]), chat: game.messages.size, map: [s.regions.size, s.drawings.size, s.tiles.size, s.lights.size], fights: game.combats.size }; });
  /** Answer (or cancel) the newest unanswered dialog on this client. Returns its title, or null. */
  const answer = (page, how, foe) => page.evaluate(({ how, foe }) => {
    const d = [...foundry.applications.instances.values()].filter(a => a instanceof foundry.applications.api.DialogV2 && a.rendered && a.element?.isConnected && !a.__walked && !/Declare Response/.test(a.title)).at(-1);   // the foe's answer comes after the throw is made: nothing left to cancel
    if (!d) return null;
    d.__walked = true; const el = d.element, title = d.title;
    if (how === 'close') { d.close(); return title; }
    if (how === 'cancel') { const b = el.querySelector('footer button[data-action="cancel"], .form-footer button[data-action="cancel"]'); if (b) b.click(); else d.close(); return title; }
    const row = [...el.querySelectorAll('.sr-target-row')].find(r => r.textContent.includes(foe))?.querySelector('input[type="radio"]'); if (row) row.checked = true;
    (el.querySelector('footer button[autofocus], .form-footer button[autofocus]') ?? el.querySelector('footer button, .form-footer button')).click(); return title;
  }, { how, foe });

  /** Cancel window 1, then 2, … until the flow runs to its end without meeting the one to cancel. Returns the windows met. */
  const walk = async (seats, flow, foe = FOE) => {
    const [gm, page] = seats; let met = [];
    for (let at = 1; at < 12; at++) {
      await closeDialogs(page, gm); await clearChatAll(gm); const before = await state(gm); const marks = () => page.evaluate(() => game.sr3e._blastMarkers?.size ?? 0), marked = await marks();
      await page.evaluate(() => { window.__over = false; });
      await fireAndForget(page, `try { ${flow} } finally { window.__over = true; }`);
      const seen = []; let cancelled = false;
      for (let i = 0; i < 150; i++) {
        const how = seen.length + 1 < at ? 'go' : at % 2 ? 'cancel' : 'close';
        if (!cancelled) for (const p of [page, gm]) { const t = await answer(p, how, foe); if (t) { seen.push(t); cancelled = how !== 'go'; break; } }
        if (await page.evaluate(() => window.__over)) break;
        await page.waitForTimeout(80);
      }
      expect(await page.evaluate(() => window.__over), `${flow}: ended after ${seen.join(' → ')}`).toBe(true);
      if (!cancelled) { met = seen; break; }
      await page.waitForTimeout(500);
      const where = `${at % 2 ? 'Cancel' : '✕'} in window ${at}: ${seen.join(' → ')}`;
      expect(await state(gm), where).toEqual(before);
      expect(await marks(), `${where}: no area circle left`).toBe(marked);
      for (const p of [page, gm]) expect(await p.evaluate(() => [...foundry.applications.instances.values()].filter(a => a instanceof foundry.applications.api.DialogV2 && a.rendered).map(a => a.title)), `${where}: nothing left open`).toEqual([]);
    }
    expect(met.length, `${flow} met a window`).toBeGreaterThan(0);
    return met;
  };
  const flows = {
    'a shot, with the skill and without': [`${item('Test Pistol')}.rollWeapon();`, `${item('Test Rifle')}.rollWeapon();`],
    'a melee attack, with the skill and without': [`${item('Test Knife')}.rollMelee();`, `${item('Test Club')}.rollMelee();`],
    'a grenade and a shuriken': [`${item('Test Grenade')}.rollWeapon();`, `${item('Test Shuriken')}.rollWeapon();`],
    'a bolt and an area spell': [`${item('Test Bolt')}.rollSpell();`, `${item('Test Ball')}.rollSpell();`],
    'a buff and a sense': [`${item('Test Buff')}.rollSpell();`, `${item('Test Sense')}.rollSpell();`],
    'astral combat, dispelling and banishing': [`await ${H}.rollAstralCombat();`, `await ${H}.rollDispel();`, `await ${H}.rollBanish();`],
    'summoning, a ward and a contested roll': [`await game.sr3e.SR3ESpiritSummoning.openSummonDialog(${H}, 'fire_elemental');`, `await game.sr3e.SR3EWard.openCastDialog(${H});`, `await game.sr3e.SR3EActor.openContestedDialog(${H});`],
  };
  // The later windows: Control, Stress, contacts, a Matrix run. `GM:` runs the flow on the GM's client.
  const mod = (file, call) => `await (await import('/systems/The2ndChumming3e/scripts/${file}.js')).${file}.${call};`;
  const CONTACT = `${H}.items.getName('Test Contact')`, HOST = `game.actors.getName('__TEST Host')`;
  Object.assign(flows, {
    'control, stress and wound effects': [mod('SR3EControl', `open(${H})`), `GM:await game.sr3e.SR3EStress.open(${H});`, `GM:await game.sr3e.SR3EStress.openWoundEffects(${H});`],
    'contacts: upkeep, dropping, raising, meeting, legwork': [mod('SR3EContactRules', `payUpkeep(${CONTACT})`), `GM:${mod('SR3EContactRules', `dropLevel(${CONTACT})`)}`, `GM:${mod('SR3EContactRules', `raise(${CONTACT})`)}`,
      `GM:const p = game.packs.find(p => /johnson|little-black/i.test(p.collection) && p.documentName === 'Actor'); const e = (await p.getIndex()).contents[0]; ${mod('SR3EMeetContact', `open({ archetypeUuid: e.uuid, contact: ${CONTACT} })`)}`,
      `GM:${mod('SR3ELegwork', 'open()')}`],
    'a Matrix run: log on by default, data search, its fee, and the host': [mod('SR3EHostRun', `rollTest(${H}, ${HOST}, 'logoff')`), mod('SR3EDataSearch', `open(${H})`),
      mod('SR3EDataSearch', `pay({ actorId: ${H}.id, type: 'matrix', area: 'general', times: [{ time: 2, spent: 0 }] })`),
      ...['openShutdownDialog', 'openPaydata', 'openSheaf', 'openSurprise'].map(f => `GM:${mod('SR3EOrthoHost', `${f}(${HOST})`)}`)],
  });
  for (const [name, list] of Object.entries(flows)) {
    test(name, async ({ janitor, player2 }) => {
      if (/banishing/.test(name)) {   // Banish offers the spirits in the turn order
        const id = await janitor.page.evaluate(async names => { const c = await Combat.create({ scene: canvas.scene.id, active: true });
          await c.createEmbeddedDocuments('Combatant', canvas.scene.tokens.filter(t => names.includes(t.name)).map(t => ({ tokenId: t.id, sceneId: canvas.scene.id, actorId: t.actorId }))); return c.id; }, [HERO, SPIRIT, SPIRIT2]);
        fights.push(id);
        await player2.page.waitForFunction(id => game.combat?.id === id && game.combat.combatants.size === 3, id, { timeout: 15_000 });
      }
      if (/stress|contacts|Matrix/.test(name)) {
        await janitor.page.evaluate(async n => { const a = game.actors.getName(n); await a.update({ 'system.nuyen': 5000, 'system.karma': 40, 'system.wounds.physical.value': 7 });
          await a.createEmbeddedDocuments('Item', [{ name: 'Test Contact', type: 'contact', system: { level: 2, archetype: 'Fixer' } }, { name: 'Test Datajack', type: 'cyberware', system: { essence: 0.2 } }]); }, HERO);
        const h = await createTestActor(janitor.page, { name: '__TEST Host', type: 'host', withToken: false, system: { systemRating: 6, orthodoxSecurityCode: 'Orange', orthodoxSecurityValue: 8 } }); created.push(h.id);
        await player2.page.waitForFunction(n => !!game.actors.getName(n)?.items.getName('Test Contact'), HERO, { timeout: 15_000 });
        await janitor.page.evaluate(n => game.actors.getName(n).update({ 'ownership.default': 1 }), '__TEST Host');
        await player2.page.waitForFunction(n => game.actors.getName(n)?.permission >= 1, '__TEST Host', { timeout: 15_000 });
      }
      for (const f of list) {
        const byGM = f.startsWith('GM:'), flow = f.replace(/^GM:/, '');
        console.log(`ZW ${f.slice(0, 150)}: ${(await walk([janitor.page, byGM ? janitor.page : player2.page], flow)).join(' → ')}`);
      }
    });
  }
});
