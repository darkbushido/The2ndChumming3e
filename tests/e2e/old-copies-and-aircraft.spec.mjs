/**
 * Old copies through the 0.7.0 corrections, and aircraft — LIVE-CHECKS.md §53 (SR3 pp.117, 275-279, 309-312), §64 (stall speed, SR3 p.132; R3R, Running Out of Gas),
 * F4 and F7 (a chase's Open Test, a wounded rigger's corner and gun, SR3 pp.40, 125), §12 (a sustained spell on a rigger's corner), §4 (initiative ties, SR3 p.102).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const flat = s => s.replace(/\s+/g, ' ').trim();
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const press = loc => loc.evaluate(e => e.click());
const st = v => ({ base: v, value: v });
const sk = (name, rating, linkedAttribute = 'reaction') => ({ name, type: 'skill', system: { rating, linkedAttribute, category: 'Active' } });
const FIX = '/systems/The2ndChumming3e/scripts/data/pack-corrections-0-7-0.mjs';
const PLANE = '__TEST Cessna', PILOT = '__TEST Pilot', FOE = '__TEST Bandit';

test.describe('old copies and aircraft', () => {
  test.describe.configure({ timeout: 90_000 });
  let created = [], gm, page, id = {};
  test.beforeEach(async ({ janitor, player2 }) => { gm = janitor.page; page = player2.page; for (const p of [gm, page]) p.setDefaultTimeout(8_000); await closeDialogs(page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = []; id = {}; });
  test.afterEach(async () => {
    await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance?.close()).catch(() => {}); await dice(null); await closeDialogs(page, gm);
    if (created.length) await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  /** Every die shows `face`: the system rolls with Math.random, fixed for the length of a wave or of one Open Test. */
  const dice = face => Promise.all([gm, page].map(p => p.evaluate(f => { const proto = game.sr3e.SR3EActor.prototype; globalThis.__trueWave ??= proto._rollWave;
    proto._rollWave = f ? function (...a) { const was = Math.random; Math.random = () => (f - 0.5) / 6; try { return globalThis.__trueWave.apply(this, a); } finally { Math.random = was; } } : globalThis.__trueWave; }, face)));
  const cardLoc = (p, re) => p.locator(`${CHAT_LOG} .message`, { hasText: re }).last();
  const card = async (p, re) => { const c = cardLoc(p, re); await c.waitFor({ state: 'attached' }); return flat(await c.innerText()); };
  const seen = (p, re) => p.locator(`${CHAT_LOG} .message`, { hasText: re }).count();
  const mk = async o => { const a = await createTestActor(gm, { withToken: false, ...o }); created.push(a.id); id[o.name] = a.id; return a.id; };
  const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 3 }, intelligence: { base: 4 }, willpower: { base: 4 }, reaction: { base: 4 } };
  /** A Cessna and a pursuer in the Chase Scene; returns the participants' ids. */
  const chase = async () => {
    await mk({ name: PILOT, ownerUserName: 'Player2', system: { attributes }, items: [sk('Fixed-Wing Aircraft', 6), sk('Gunnery', 5)] });
    await mk({ name: PLANE, type: 'vehicle', ownerUserName: 'Player2', system: { vehicleType: 'fixedwing', driverActorId: id[PILOT], stallSpeed: 135, attributes: { handling: st(4), speed: st(340), accel: st(22), body: st(4), armor: st(0) } } });
    await mk({ name: FOE, type: 'vehicle', system: { vehicleType: 'car', attributes: { handling: st(4), speed: st(120), accel: st(10), body: st(3), armor: st(0) } } });
    return gm.evaluate(async ({ v, d, f }) => { const c = game.sr3e.SR3EVehicleChase.open(); c._participants.length = 0; for (const [a, b] of [[v, d], [f, '']]) { c._addParticipant(); Object.assign(c._participants.at(-1), { vehicleActorId: a, driverActorId: b, chaseVehicleType: b ? 'fighter_jet' : 'car' }); } await c.render({ force: true }); return c._participants.map(p => p.id); }, { v: id[PLANE], d: id[PILOT], f: id[FOE] });
  };

  test('every 0.7.0 correction reaches an old copy, leaves a typed value, and a rerun settles (SR3 pp.117, 275-279, 309-312)', async () => {
    const r = await gm.evaluate(async FIX => {
      const M = await import(FIX), P = foundry.utils, first = v => [].concat(v)[0], key = i => `${i.type}|${i.name}|${JSON.stringify(i.gate ?? {})}`;
      // One old copy per item (its corrections merged), each field at what the old pack shipped.
      const olds = new Map(); for (const c of M.ITEM_CORRECTIONS) { const k = key(c), o = olds.get(k) ?? { type: c.type, name: c.name, gate: c.gate, want: {} }; for (const f of c.fixes) { (o.data ??= {})[f.path] ??= first(f.from); o.want[f.path] = f.to; } for (const [p, v] of Object.entries(c.gate ?? {})) o.data[p] ??= v; olds.set(k, o); }
      const list = [...olds.entries()].map(([k, o]) => ({ ...o, k, doc: P.expandObject({ name: o.name, type: o.type, ...o.data, 'flags.world.oldCopy': k }) })), owner = await Actor.create({ name: '__TEST Old Kit', type: 'character' }), items = await owner.createEmbeddedDocuments('Item', list.map(l => l.doc)), of = k => items.find(i => i.getFlag('world', 'oldCopy') === k);
      const typed = await Actor.create({ name: '__TEST Typed Kit', type: 'character' }); await typed.createEmbeddedDocuments('Item', [{ name: 'Sap', type: 'melee', system: { damage: '(STR+3)M Stun' } }, { name: 'Ranger Arms SM-3', type: 'firearm', system: { recoilMod: 1, bookPage: 'sr3.278' } }, { name: 'Medkit', type: 'medical', system: { rating: '3' } }]);
      const medic = await Actor.create({ name: 'DocWagon Paramedic', type: 'npc' }); await medic.createEmbeddedDocuments('Item', [{ name: 'Medkit', type: 'medical', system: { rating: '3', cost: 200, bookPage: 'sr3.304' } }]);
      const cars = []; for (const c of M.ACTOR_CORRECTIONS) { const d = {}; for (const f of c.fixes) d[f.path] = first(f.from); for (const [p, v] of Object.entries(c.gate ?? {})) d[p] = v; cars.push([c, await Actor.create({ name: c.name, type: 'vehicle', ...P.expandObject(d) })]); }
      const dog = cars.find(([c]) => /Dalmation/.test(c.name))[1], [tok] = await canvas.scene.createEmbeddedDocuments('Token', [await dog.getTokenDocument({ x: 1500, y: 1500 })]);
      const ids = [owner, typed, medic, ...cars.map(c => c[1])].map(a => a.id), said = [], was = console.log; console.log = (...a) => { said.push(a.map(String).join(' ')); return was(...a); };
      let again, third; try { await game.sr3e.SR3EMigrations.force(); said.push('SECOND'); again = await game.sr3e.SR3EMigrations.force(); said.push('THIRD'); third = await game.sr3e.SR3EMigrations.force(); } finally { console.log = was; }
      const bad = []; list.forEach(l => { const it = of(l.k); for (const [p, v] of Object.entries(l.want)) { const now = P.getProperty(it, p); if (now !== undefined && p !== 'system.notes' && String(now ?? '') !== String(v)) bad.push([l.name, p, String(now).slice(0, 300), v]); } });
      for (const [c, a] of cars) { if (c.rename && a.name !== c.rename) bad.push([c.name, a.name]); for (const f of c.fixes) if (String(P.getProperty(a, f.path)) !== String(f.to)) bad.push([c.name, f.path, P.getProperty(a, f.path), f.to]); }
      const plane = cars.find(([c]) => c.name === 'Cessna C750(Cargo)')[1], first2 = [plane.system.attributes.speed.base, plane.system.stallSpeed]; await plane.update({ 'system.attributes.speed.base': 200 }); await game.sr3e.SR3EMigrations.force(); const gmSpeed = [plane.system.attributes.speed.base, plane.system.stallSpeed];
      const out = { n: list.length, cars: cars.length, bad, again, third, first2, gmSpeed, typed: typed.items.map(i => [i.name, i.system.damage ?? '', i.system.recoilMod ?? '', i.system.rating ?? '']), medic: medic.items.map(i => i.name), scene: !!canvas.scene.tokens.get(tok.id)?.actor, dog: dog.name, dogName: canvas.scene.tokens.get(tok.id)?.actor?.name, second: said.slice(said.indexOf('SECOND')).slice(0, 12), log: said.filter(s => /0\.7\.0/.test(s)).slice(0, 3) };
      await canvas.scene.deleteEmbeddedDocuments('Token', [tok.id]); return { ids, out }; }, FIX);
    created.push(...r.ids); console.log('ZOLD', JSON.stringify(r.out)); const o = r.out;
    expect(o.n).toBeGreaterThan(30); expect(o.bad).toEqual([]); expect(o.second.filter(x => /^SR3E \| /.test(x) && !/0\.6\.2: __TEST Old Kit/.test(x)), 'only the axe\'s stock picture follows its new category').toEqual([]); expect(o.third).toBe(0); expect(o.first2).toEqual([340, 135]); expect(o.gmSpeed, 'the GM\'s own Speed stays').toEqual([200, 135]);
    const t = Object.fromEntries(o.typed.map(x => [x[0], x])); expect([t.Sap[1], String(t['Ranger Arms SM-3'][2]), String(t['Medkit [3]'][3])]).toEqual(['(STR+3)M Stun', '1', '3']); expect(o.medic).toEqual(['Medkit [5]']); expect([o.scene, o.dog, o.dogName]).toEqual([true, 'Cyberspace Designs Dalmatian', 'Cyberspace Designs Dalmatian']); expect(o.log.join(' ')).toMatch(/0\.7\.0/);
  });

  test('stall speed: typed on the sheet, the rating is the higher figure, one warning per drop with a Crash Test (SR3 p.132)', async () => {
    const pid = await chase(); const speed = async v => { const e = gm.locator(`#p-${pid[0]}-speed`); await e.fill(String(v)); await e.press('Tab'); await gm.waitForTimeout(400); };
    const over = async () => { await press(gm.locator('#chase-action-accel')); const d = box(gm, /Accelerate \/ Brake/); await d.waitFor(); const r = [await d.locator('#act-exceed').isChecked(), flat(await d.locator('#act-exceed-lbl').innerText())]; await press(d.locator('button[data-action="cancel"]')); await d.waitFor({ state: 'detached' }); return r; };
    await speed(240); const a = await over(); await speed(500); const b = await over(); console.log('ZOVER', JSON.stringify([a, b])); expect([a[0], b[0]]).toEqual([false, true]); expect(a[1]).toMatch(/340 m\/turn/);
    await gm.evaluate(() => ui.notifications.clear()); await speed(120); const c = await card(gm, /below its stall speed/); console.log('ZSTALL', c); expect(c).toMatch(/100 m\/turn \(120 km\/h\).*135 m\/turn/); expect(c).toMatch(/only at 75 m of height or more/); await expect(gm.locator('#notifications')).toContainText(/below its stall speed/);
    await speed(119); await speed(120); expect(await seen(gm, /— below its stall speed/)).toBe(1); await speed(300); await speed(120); expect(await seen(gm, /— below its stall speed/)).toBe(2); await speed(300); await speed(0); expect(await seen(gm, /— below its stall speed/)).toBe(2);
    const n = await gm.evaluate(() => game.messages.size); await press(cardLoc(gm, /— below its stall speed/).locator('.sr-crash-open-btn')); await box(gm, /Crash/).waitFor(); expect(await gm.evaluate(() => game.messages.size), 'nothing is rolled').toBe(n); await closeDialogs(gm);
    const typed = await gm.evaluate(async i => { const a = game.actors.get(i); await a.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 400)); const e = () => a.sheet.element.querySelector('[name="system.stallSpeed"]'), out = []; for (const v of ['77', '']) { e().value = v; e().dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 700)); out.push([a.system.stallSpeed, e().value]); } await a.sheet.close(); return out; }, id[PLANE]); console.log('ZTYPED', JSON.stringify(typed)); expect(typed[0]).toEqual([77, '77']); expect(typed[1][0] || 0).toBe(0);
  });

  test('braking below the stall speed carries the same warning, with one Crash Test button (SR3 pp.132, 142)', async () => {
    await chase(); const brake = async (kmh, succ) => { await clearChatAll(gm); await gm.evaluate(async ({ v, kmh, succ }) => { const { SR3ECollision } = await import('/systems/The2ndChumming3e/scripts/SR3ECollision.js'), a = game.actors.get(v);
        await SR3ECollision.brakingRolled({ tn: 4, cc: { kind: 'barrier', barrierName: 'Wall', vehicleName: a.name, vehicleActorId: v, speed: kmh / 1.2, accel: 22, stallSpeed: a.system.stallSpeed } }, { successes: succ }); }, { v: id[PLANE], kmh, succ }); const t = await card(gm, /Braking —/); return [t, await cardLoc(gm, /Braking —/).locator('.sr-crash-open-btn').count()]; };
    const hard = await brake(300, 6), soft = await brake(180, 1), fine = await brake(300, 1); console.log('ZBRAKE', JSON.stringify([hard, soft, fine])); expect(hard[1]).toBe(1); expect(hard[0]).toMatch(/below its stall speed/); expect(hard[0]).toMatch(/more than Acceleration × 4/); expect(soft[1]).toBe(1); expect(soft[0]).toMatch(/below its stall speed/); expect(fine[1]).toBe(0);
    // The window itself carries the aircraft's stall speed to that card.
    await fireAndForget(gm, `await game.sr3e.SR3ECollision.open({ vehicle: game.actors.get('${id[PLANE]}') });`); const d = box(gm, /💥 Collision/); await d.waitFor(); await d.locator('#cl-kmh').fill('300'); await d.locator('input[name="cl-how"][value="accident"]').check(); await d.locator('input[name="cl-kind"][value="barrier"]').check(); await clearChatAll(gm); await press(d.getByRole('button', { name: /Roll the test/ }));
    const t = box(gm, /Braking Test/); await t.waitFor(); await t.locator('#drv-tn').fill('2'); await dice(5); await press(t.getByRole('button', { name: /^roll$/i })); const c = await card(gm, /Braking —/); console.log('ZREAL', c); expect(c).toMatch(/6 successes against TN 2.*→ 142 km\/h.*below its stall speed/); expect(await cardLoc(gm, /Braking —/).locator('.sr-crash-open-btn').count()).toBe(1);
  });

  test('Driver Points hold for their 💥, which is the roller\'s alone (SR3 p.40)', async () => {
    const pid = await chase(); const pts = () => gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance._participants[0].driverPoints); const before = await pts();
    const all = f => gm.evaluate(f => { window.__r ??= Math.random; Math.random = f ? () => (f - 0.5) / 6 : window.__r; }, f);
    const roll = gm.locator(`#p-${pid[0]}-roll-driver, #p-${pid[0]}-roll-dp`).first(); await all(6); try { if (await roll.count()) await press(roll); else await press(gm.locator('#chase-roll-all-driver')); await gm.waitForTimeout(300); } finally { await all(null); }
    const b = cardLoc(gm, /Open Test — Driver Points/).locator('.sr-chase-open-explode-btn'); await b.waitFor({ state: 'attached' }); expect(await pts()).toBe(before); await expect(cardLoc(page, /Open Test — Driver Points/).locator('.sr-chase-open-explode-btn')).toBeDisabled();
    await all(3); try { await press(b); await gm.waitForTimeout(500); } finally { await all(null); } await expect.poll(pts).toBe(9); expect(await card(gm, /Driver Points: 9/)).toMatch(/wave 1/);
  });

  test('a wounded rigger: +TN on the MIJI corner and on the gun, never fewer dice; a sustained spell adds 2 (SR3 pp.125, 178)', async () => {
    await mk({ name: PILOT, ownerUserName: 'Player2', system: { attributes, ew: { deckRating: 5, protocolModule: 3 } }, items: [sk('Electronics', 5), sk('Gunnery', 5)] }); await mk({ name: '__TEST Other Rigger', system: { attributes, ew: { deckRating: 3, protocolModule: 6 } }, items: [sk('Electronics', 3)] });
    for (const [n, d] of [['__TEST Mine', PILOT], ['__TEST Theirs', '__TEST Other Rigger']]) await mk({ name: n, type: 'vehicle', ownerUserName: 'Player2', withToken: n === '__TEST Mine', x: 1300, y: 1700, system: { vehicleType: 'car', driverActorId: id[d], controlMode: 'vcr', ew: { ecm: 4, eccm: 0, fluxRating: 2, footprint: 0 }, attributes: { handling: st(4), speed: st(120), accel: st(10), body: st(3), armor: st(0) } } });
    await mk({ name: '__TEST Mark', type: 'npc', withToken: true, x: 1700, y: 1700, system: { attributes } });
    const tn = async () => { await clearChatAll(gm); await fireAndForget(page, `await game.sr3e.SR3EMIJI.openAttackDialog(game.actors.get('${id['__TEST Theirs']}'));`); const d = box(page, /MIJI Attack/); await d.waitFor(); await d.locator('#miji-intruder').selectOption({ label: '__TEST Mine' }); await d.locator('#miji-op').selectOption({ label: 'Jamming' }); await expect(d.locator('#miji-channel option')).toHaveCount(3); await press(d.getByRole('button', { name: /continue/i })); const c = page.locator(`${CHAT_LOG} [data-twocorner="miji"]`).last(); await c.waitFor({ state: 'attached' }); return c.evaluate(e => ['int', 'def'].map(s => { const x = e.querySelector(`.sr-miji-${s}-tn`); return Number(x.value || x.placeholder); })); };
    const gun = async () => { await clearChatAll(gm); await gm.evaluate(async i => { const v = game.actors.get(i); if (!v.items.size) { const p = game.packs.find(x => /r3-vehicle-weapons$/.test(x.collection)), e = [...await p.getIndex()].find(x => /^Ares Firelance/.test(x.name)), o = (await p.getDocument(e._id)).toObject(); await v.createEmbeddedDocuments('Item', [{ name: o.name, type: o.type, system: o.system }]); } }, id['__TEST Mine']); await page.waitForFunction(i => game.actors.get(i).items.size > 0, id['__TEST Mine']);
      await fireAndForget(page, `await game.actors.get('${id['__TEST Mine']}').items.contents[0].rollVehicleWeapon();`); await selectTarget(page, '__TEST Mark'); const o = box(page, /Attack Options|Fire Mode/); await o.waitFor(); if (/Fire Mode/.test(await o.locator('.window-title').innerText())) await press(o.getByRole('button', { name: /^fire/i })); const w = box(page, /Attack Options/); await w.waitFor(); await press(w.locator('footer button').first()); const c = await card(page, /Firelance/); return { dice: c.match(/(\d+)d6|(\d+) dice/)?.[0], tn: c.match(/TN:? ?(\d+)/)?.[1], c }; };
    const well = await tn(), shot = await gun(); await gm.evaluate(i => game.actors.get(i).update({ 'system.wounds.stun.value': 3 }), id[PILOT]); await page.waitForFunction(i => game.actors.get(i).system.wounds.stun.value === 3, id[PILOT]); const hurt = await tn(), bad = await gun();
    await gm.evaluate(async i => { const a = game.actors.get(i); await a.update({ 'system.wounds.stun.value': 0 }); await a.sustainSpell({ name: 'Armor', force: 3 }); }, id[PILOT]); await page.waitForFunction(i => game.actors.get(i).system.sustainedSpells.length === 1 && game.actors.get(i).system.wounds.stun.value === 0, id[PILOT]); const spell = await tn();
    console.log('ZMIJI', JSON.stringify({ well, hurt, spell })); console.log('ZGUN', JSON.stringify([shot, bad])); expect(hurt).toEqual([well[0] + 2, well[1]]); expect(spell).toEqual([well[0] + 2, well[1]]); expect(bad.dice).toBe(shot.dice); expect(Number(bad.tn)).toBe(Number(shot.tn) + 2); expect(bad.c).toMatch(/[Ww]ound/);
  });

  test('same score, same Reaction: the unaugmented one acts first with no roll-off; dead level rolls off (SR3 p.102)', async () => {
    const r = await gm.evaluate(async () => { const mk = (name, base, mod) => Actor.create({ name: `__TEST ${name}`, type: 'npc', system: { attributes: { quickness: { base }, intelligence: { base } } }, items: mod ? [{ name: '__TEST Chrome', type: 'cyberware', system: { bonusRea: mod } }] : [] }); const a = await mk('Chromed', 3, 2), b = await mk('Natural', 5, 0), c = await mk('Level', 5, 0), rx = [a, b, c].map(x => x.system.attributes.reaction?.value ?? x.system.derived?.reaction);
      const fight = async list => { const f = await Combat.create({}); await f.createEmbeddedDocuments('Combatant', list.map(x => ({ actorId: x.id }))); await f.updateEmbeddedDocuments('Combatant', f.combatants.map(x => ({ _id: x.id, initiative: 12 }))); const n = game.messages.size; await f._assignTieBreaks(); const out = [f.combatants.contents.sort((x, y) => (x.flags.The2ndChumming3e.tieBreak ?? 0) - (y.flags.The2ndChumming3e.tieBreak ?? 0)).map(x => x.name), game.messages.size - n]; await f.delete(); return out; };
      const one = await fight([a, b]), two = await fight([b, c]); return { ids: [a.id, b.id, c.id], rx, one, two }; }); created.push(...r.ids); console.log('ZTIE', JSON.stringify(r)); expect(new Set(r.rx).size).toBe(1); expect(r.one).toEqual([['__TEST Natural', '__TEST Chromed'], 0]); expect(r.two[1]).toBe(1);
  });
});
