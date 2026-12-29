/**
 * Electronic warfare and typed dice - LIVE-CHECKS.md: a sustained spell on cybercombat and the other EW tests (SR3 p.178), infiltration waiting for its last 💥 and
 * its allocation counter, the IVIS split (R3 p.36), typed Spell Defense hits (SR3 p.183), an astral and a cybercombat card cancelled at the typed-dice window,
 * a failed Hacking roll raising a GM-owned host's Overwatch (MDF p.23), the chase strip scrolling, a truck and a tank facing down.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const ONE = '__TEST Odd One', TWO = '__TEST Odd Two', MINE = '__TEST Odd Drone', THEIRS = '__TEST Odd Target';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const st = v => ({ base: v, value: v });
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating, linkedAttribute = 'intelligence', more = {}) => ({ name, type: 'skill', system: { rating, linkedAttribute, category: '', ...more } });
const attributes = { body: { base: 4 }, quickness: { base: 5 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 } };
const awake = { ...attributes, magic: { base: 6 } };
const spell = [{ id: 'e2esust', name: 'Armor', force: 3 }];

test.describe('electronic warfare and typed dice', () => {
  test.describe.configure({ timeout: 150_000 });
  let gm, page, p3, created = [], id = {}, was;
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    gm = janitor.page; page = player2.page; p3 = player3.page; for (const p of [gm, page, p3]) p.setDefaultTimeout(12_000);
    await closeDialogs(page, p3, gm); await clearChatAll(gm); await sweepTestActors(gm); created = []; id = {};
    was = await gm.evaluate(async s => { const w = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'off'); return w; }, SYSTEM);
  });
  test.afterEach(async () => {
    await dice(null); await closeDialogs(page, p3, gm); await gm.evaluate(async ({ s, was }) => { game.sr3e.SR3EVehicleChase.instance?.close(); await game.settings.set(s, 'gmApprovesTN', was); }, { s: SYSTEM, was });
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const dice = face => Promise.all([gm, page, p3].map(p => p.evaluate(f => { const A = game.sr3e.SR3EActor.prototype; globalThis.__trueWave ??= A._rollWave; A._rollWave = f ? function (...a) { const r = Math.random; Math.random = () => (f - 0.5) / 6; try { return globalThis.__trueWave.apply(this, a); } finally { Math.random = r; } } : globalThis.__trueWave; }, face)));
  const mk = async o => { const a = await createTestActor(gm, { withToken: false, ...o }); created.push(a.id); id[o.name] = a.id; return a.id; };
  const last = (p, re) => p.locator(`${CHAT_LOG} .message`, { hasText: re }).last();
  const said = async (p, re) => { const m = last(p, re); await m.waitFor({ state: 'attached' }).catch(async e => { console.log('ZSTUCK', String(re), flat(await p.locator(CHAT_LOG).innerText()), await p.locator('.application.dialog').allInnerTexts(), await p.evaluate(() => [...document.querySelectorAll('#notifications li')].map(x => x.textContent))); throw e; }); return flat(await m.evaluate(e => e.textContent)); };
  const sustain = async (n, on) => { await gm.evaluate(({ i, v }) => game.actors.get(i).update({ 'system.sustainedSpells': v }), { i: id[n], v: on ? spell : [] }); for (const p of [page, p3]) await p.waitForFunction(({ i, k }) => (game.actors.get(i).system.sustainedSpells ?? []).length === k, { i: id[n], k: on ? 1 : 0 }); };
  const riggers = async (proto = 0, deck = 0) => {
    const kit = (protocolModule, deckRating) => ({ attributes, ew: { fluxRating: 4, deckRating, protocolModule } }), items = [sk('Electronics', 5, 'intelligence', { specialisations: [{ name: 'Electronic Warfare', level: 2 }] }), sk('Small Unit Tactics', 5)];
    await mk({ name: ONE, ownerUserName: 'Player2', system: kit(proto, 3), items }); await mk({ name: TWO, ownerUserName: 'Player3', system: kit(0, deck), items });
    for (const [n, d, o] of [[MINE, ONE, 'Player2'], [THEIRS, TWO, 'Player3']]) await mk({ name: n, type: 'vehicle', ownerUserName: o, system: { vehicleType: 'drone', driverActorId: id[d], attributes: { handling: st(4), speed: st(60), accel: st(6), body: st(3), armor: st(0), pilot: st(3), sensor: st(2) } } });
  };
  const infiltrate = async () => { await fireAndForget(page, `await game.sr3e.SR3EMIJI.openInfiltration(game.actors.get('${id[THEIRS]}'));`); const d = box(page, /Infiltration — target/); await d.waitFor(); await d.locator('#inf-intruder').selectOption(id[MINE]); await press(d.getByRole('button', { name: /^roll$/i })); };
  const boom = async p => { const b = p.locator(`${CHAT_LOG} .sr-explode-btn`).last(); await b.waitFor({ state: 'attached' }); await press(b); };

  test('infiltration at TN 7: no window until the last 💥, then its counter; the IVIS split counts too (R3 p.36)', async () => {
    await riggers(0, 1); await dice(6); await infiltrate(); const first = await said(page, /Infiltration/); console.log('ZINF', first); expect(first).toMatch(/vs TN 7/);
    await page.waitForTimeout(1000); expect(await box(page, /successes/).count(), 'still exploding').toBe(0); await dice(5); await boom(page);
    const w = box(page, /Infiltration — \d+ successes/); await w.waitFor(); const n = Number((await w.locator('.window-title').innerText()).match(/— (\d+)/)[1]); expect(n).toBeGreaterThan(3); const out = async () => flat(await w.locator('#inf-preview').innerText());
    expect(await out()).toMatch(new RegExp(`Spent 0 / ${n} — ${n} unspent`)); await w.locator('.inf-ch').first().check(); await w.locator('#inf-time').fill('2'); let t = await out(); console.log('ZCOUNT', t); expect(t).toMatch(/Channels 1 · Time 2 \(→ infiltrate in 5 turn/); expect(t).toMatch(new RegExp(`Spent 3 / ${n} — ${n - 3} unspent`));
    await w.locator('#inf-factor').fill(String(n)); expect(await out()).toMatch(/over-allocated by 3/); await press(w.locator('button[data-action="cancel"]').last()); expect(await gm.evaluate(i => game.actors.get(i).system.infiltration.turnsRemaining ?? 0, id[THEIRS])).toBe(0);
    await fireAndForget(page, `await game.sr3e.SR3EMIJI.openIVIS(game.actors.get('${id[ONE]}'));`); const s = box(page, /IVIS Test/); await s.waitFor(); await press(s.getByRole('button', { name: /^roll$/i })); const v = box(page, /IVIS — 5 successes/); await v.waitFor(); const split = async () => flat(await v.locator('#ivis-alloc-out').innerText());
    expect(await split()).toBe('Spent 5 / 5 — 0 unspent'); await v.locator('#ivis-comp').fill('2'); expect(await split()).toBe('Spent 7 / 5 — over by 2'); await v.locator('#ivis-poolalloc').fill('1'); expect(await split()).toBe('Spent 3 / 5 — 2 unspent'); await press(v.getByRole('button', { name: /confirm/i })); expect(await said(page, /IVIS Pool is shared/)).toMatch(/\+2 dice .* 1 IVIS Pool/);
  });

  test('a rigger sustaining a spell: +2 on infiltration, detection, IVIS, ECCM repair and Footprint (SR3 p.178)', async () => {
    await riggers(0, 0); await gm.evaluate(async ([t, m]) => { await game.actors.get(t).update({ 'system.infiltration.intrusionFactor': 5 }); await game.actors.get(m).update({ 'system.ew.eccm': 3, 'system.signalMonitor.command': 4 }); }, [id[THEIRS], id[MINE]]); await page.waitForFunction(i => game.actors.get(i).system.signalMonitor.command === 4, id[MINE]); await dice(1);
    const tns = async () => { const o = {}; const tn = async (p, re, go) => { await clearChatAll(gm); await go(); const c = await said(p, re); return Number(c.match(/(?:TN|Intrusion Factor) (\d+)/)[1]); };
      o.infiltrate = await tn(page, /vs TN/, infiltrate); o.detect = await tn(p3, /vs Intrusion Factor/, () => fireAndForget(p3, `await game.sr3e.SR3EMIJI.detectInfiltration(game.actors.get('${id[THEIRS]}'));`));
      await fireAndForget(page, `await game.sr3e.SR3EMIJI.openIVIS(game.actors.get('${id[ONE]}'));`); const s = box(page, /IVIS Test/); await s.waitFor(); o.ivis = Number(await s.locator('#ivis-tn-out').innerText()); await closeDialogs(page); await clearChatAll(gm);
      for (const [k, js] of [['eccm', `openECCMRepair(game.actors.get('${id[MINE]}'), 'command')`], ['footprint', `reduceFootprint(game.actors.get('${id[MINE]}'))`]]) { await clearChatAll(gm); await fireAndForget(page, `await game.sr3e.SR3EMIJI.${js};`); const m = page.locator(`${CHAT_LOG} .message`, { hasText: /TN \d/ }).last(), d = page.locator('.application.dialog, dialog[open]').last();
        for (let i = 0; i < 40 && !(await m.count()); i++) { if (await d.isVisible()) await press(d.locator('footer button').first()).catch(() => {}); await page.waitForTimeout(250); } o[k] = Number((await said(page, /TN \d/)).match(/TN (\d+)/)[1]); } return o; };
    const plain = await tns(); await sustain(ONE, true); await sustain(TWO, true); const held = await tns(); console.log('ZEW', JSON.stringify({ plain, held })); for (const k of Object.keys(plain)) expect(held[k], k).toBe(plain[k] + 2);
  });

  test('cybercombat: +2 for a sustained spell on either side, a cancel at the typed-dice window hands the pools back, and a failed hack raises Overwatch (MDF p.23, SR3 p.178)', async () => {
    const h = await mk({ name: '__TEST Odd Host', type: 'host', system: { systemRating: 6 } }), items = [sk('Cybercombat', 5), sk('Hacking', 5), sk('Computer', 5), { name: 'Test Deck', type: 'cyberdeck', system: { attributes: { mpcp: { base: 6 }, firewall: { base: 2 } } } }];
    for (const [n, o] of [[ONE, 'Player2'], [TWO, 'Player3']]) { await mk({ name: n, ownerUserName: o, system: { attributes: awake, matrixUserMode: 'VR-Cold', activeHostId: h }, items }); await gm.evaluate(i => { const a = game.actors.get(i); return a.update({ 'system.equippedCyberdeck': a.items.find(x => x.type === 'cyberdeck').id }); }, id[n]); }
    await page.waitForFunction(i => game.actors.get(i).system.derived?.hackingPool > 0, id[ONE]);
    const open = async () => { await clearChatAll(gm); await fireAndForget(page, `await game.actors.get('${id[ONE]}').rollCybercombat();`); const d = box(page, /Cybercombat/i); await d.waitFor(); await d.locator('#cc-target').selectOption(id[TWO]); await press(d.getByRole('button', { name: /confirm/i })); const c = p => p.locator(`${CHAT_LOG} [data-twocorner="cybercombat"]`).last(); for (const p of [page, p3, gm]) await c(p).waitFor({ state: 'attached' }); return c; };
    const tn = async () => { const c = await open(); return [Number(await c(page).locator('.sr-cc-atk-tn').inputValue()), Number(await c(page).locator('.sr-cc-def-tn').inputValue())]; };
    const plain = await tn(); await sustain(ONE, true); const atk = await tn(); await sustain(ONE, false); await sustain(TWO, true); const def = await tn(); await sustain(TWO, false); console.log('ZCC', JSON.stringify({ plain, atk, def })); expect(atk).toEqual([plain[0] + 2, plain[1]]); expect(def).toEqual([plain[0], plain[1] + 2]);
    const spent = () => gm.evaluate(l => l.map(i => game.actors.get(i).system.hackingPoolSpent ?? 0), [id[ONE], id[TWO]]); await cancelled(await open(), '.sr-cc-atk-pool', '.sr-cc-def-pool', spent);
    // The hack itself, by the roll: the host is the GM's.
    await clearChatAll(gm); const ow = () => gm.evaluate(i => game.actors.get(i).system.overwatchCurrent ?? 0, h); expect(await page.evaluate(i => game.actors.get(i).isOwner, h)).toBe(false); const before = await ow();
    const hack = async face => { await dice(face); await fireAndForget(page, `await game.actors.get('${id[ONE]}').rollHackingAction();`); const d = box(page, /Hacking Action/); await d.waitFor(); await d.locator('#ha-tn').fill('5'); await press(d.getByRole('button', { name: /^roll$/i })); await said(page, /vs TN 5/); }; await hack(2); await expect.poll(ow, 'a missed threshold').toBe(before + 1); await clearChatAll(gm); await hack(5); await page.waitForTimeout(1200); expect(await ow(), 'a success').toBe(before + 1);
  });
  /** Both sides offer two pool dice, the second with Shift: cancel hands them back, posts nothing, and the GM's Resolve now rolls it. */
  const cancelled = async (card, atkPool, defPool, spent) => {
    const at0 = await spent(), up = at0.map(n => n + 2), n = await gm.locator(`${CHAT_LOG} .message`).count(), phys = p => box(p, /Physical Dice/);
    const submit = async (p, role, cls, shiftKey) => { await card(p).locator(cls).evaluate(e => { e.value = 2; for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); }); await card(p).locator(`.sr-corner-submit-btn[data-role="${role}"]`).evaluate((e, shiftKey) => e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey })), shiftKey); };
    await submit(page, 'attacker', atkPool, false); await expect(card(p3).locator('.sr-corner-submit-btn[data-role="attacker"]')).toBeDisabled(); await submit(p3, 'defender', defPool, true); await phys(p3).waitFor(); await expect.poll(spent, 'spent as the window opens').toEqual(up);
    await press(phys(p3).locator('button[data-action="cancel"]')); await expect.poll(spent, 'handed back').toEqual(at0); await p3.waitForTimeout(1000); expect(await spent()).toEqual(at0); expect(await gm.locator(`${CHAT_LOG} .message`).count()).toBe(n);
    const now = card(gm).locator('.sr-corner-resolve-btn'); await expect(now).toBeEnabled(); await press(now); await expect.poll(() => gm.locator(`${CHAT_LOG} .message`).count(), 'Resolve now rolls').toBeGreaterThan(n); await expect.poll(spent).toEqual(up);
  };

  test('an astral card cancelled at the typed-dice window hands both pools back; typed Spell Defense hits come off the caster (SR3 pp.174, 183)', async () => {
    const items = [sk('Sorcery', 5, 'willpower'), sk('Unarmed Combat', 4, 'strength')]; await mk({ name: ONE, ownerUserName: 'Player2', withToken: true, x: 1500, y: 1700, system: { attributes: awake, magicType: 'Full Magician', astralMode: 'astral' }, items }); await mk({ name: TWO, ownerUserName: 'Player3', withToken: true, x: 1600, y: 1700, system: { attributes: awake, magicType: 'Full Magician', astralMode: 'astral' }, items });
    await dice(5); await fireAndForget(page, `await game.actors.get('${id[ONE]}').rollAstralCombat();`); await selectTarget(page, TWO); const card = p => p.locator(`${CHAT_LOG} [data-twocorner="astral"]`).last(); for (const p of [page, p3, gm]) await card(p).waitFor({ state: 'attached' });
    const spent = () => gm.evaluate(l => l.map(i => game.actors.get(i).system.astralPoolSpent ?? 0), [id[ONE], id[TWO]]); await cancelled(card, '.sr-astral-atk-pool', '.sr-astral-def-pool', spent);
    // Spell Defense: four dice declared; the button as the caster's card carries it, rolled with typed hits.
    await clearChatAll(gm); await gm.evaluate(i => game.actors.get(i).update({ 'system.astralMode': '', 'system.spellDefensePool': 4 }), id[TWO]); await p3.waitForFunction(i => game.actors.get(i).system.spellDefensePool === 4, id[TWO]);
    await gm.evaluate(({ one, two }) => game.sr3e.SR3EActor.postSpellDefenseCard({ currentSuccesses: 8, force: 4, sc: { spellName: 'Manabolt', category: 'Combat', type: 'Mana', attackerActorId: one, targetActorIds: [two], castSuccesses: 8, force: 4, rawDamage: '4M', damageBase: { power: 4, level: 'M', isStun: false }, resistAttr: 'willpower' } }), { one: id[ONE], two: id[TWO] });
    const b = p3.locator(`${CHAT_LOG} .sr-spell-defense-btn`).last(); await b.waitFor({ state: 'attached' }); const pool = () => gm.evaluate(i => game.actors.get(i).system.spellDefensePool, id[TWO]);
    const ask = async loc => { await loc.evaluate(e => e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: true }))); const d = box(p3, /— Spell Defense$/); await d.waitFor(); await d.locator('#sd-dice').fill('3'); await press(d.getByRole('button', { name: /^roll$/i })); const w = box(p3, /Physical Dice/); await w.waitFor(); return w; };
    let w = await ask(b); await press(w.locator('button[data-action="cancel"]')); await p3.waitForTimeout(800); expect(await pool(), 'cancelled: nothing spent').toBe(4); w = await ask(b); await w.locator('#phys-successes').fill('3'); await press(w.locator('button[data-action="confirm"]')); await expect.poll(pool).toBe(1); const c = await said(gm, /caster successes/); console.log('ZSD', c); expect(c).toMatch(/3 defense hits\s*— caster successes 8 → 5/); await expect(gm.locator(`${CHAT_LOG} .sr-spell-defense-btn`).last()).toContainText('1 die vs TN');
    await press(gm.locator(`${CHAT_LOG} .sr-spell-defense-proceed-btn`).last()); await gm.waitForTimeout(1200); console.log('ZNEXT', flat(await gm.locator(CHAT_LOG).innerText()).slice(-500));
  });

  test('the chase strip scrolls with many vehicles and only shows; a truck and a tank face down the screen', async () => {
    const vs = []; for (let i = 0; i < 9; i++) vs.push(await mk({ name: `__TEST Odd Car ${i}`, type: 'vehicle', system: { vehicleType: 'car', attributes: { handling: st(4), speed: st(120), accel: st(10), body: st(3), armor: st(0) } } }));
    const n = await gm.evaluate(async vs => { const c = game.sr3e.SR3EVehicleChase.open(); c._participants.length = 0; vs.forEach((v, i) => { c._addParticipant(); Object.assign(c._participants.at(-1), { vehicleActorId: v, distance: i * 40, isQuarry: !i }); }); await c.render({ force: true }); return game.messages.size; }, vs);
    const strip = gm.locator('#chase-strip'); await strip.waitFor(); const r = await strip.evaluate(e => { const m = [e.scrollHeight, e.clientHeight]; e.scrollTop = 9999; const top = e.scrollTop, l = [...e.querySelectorAll('.chase-strip-lane')].at(-1).getBoundingClientRect(), b = e.getBoundingClientRect(); return { m, top, lastSeen: l.bottom <= b.bottom + 1, lanes: e.querySelectorAll('.chase-strip-lane').length, controls: e.querySelectorAll('button, input, select, a').length, before: !!(e.compareDocumentPosition(document.querySelector('.chase-p-right')) & Node.DOCUMENT_POSITION_FOLLOWING) }; });
    console.log('ZSTRIP', JSON.stringify(r)); expect(r.m[0]).toBeGreaterThan(r.m[1]); expect(r.top).toBeGreaterThan(0); expect(r).toMatchObject({ lastSeen: true, lanes: 9, controls: 0, before: true }); const d0 = await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance._participants.map(p => p.distance)); for (const l of await strip.locator('.chase-strip-lane').all()) await press(l); expect(await gm.evaluate(() => [game.messages.size, game.sr3e.SR3EVehicleChase.instance._participants.map(p => p.distance)])).toEqual([n, d0]); await gm.evaluate(() => game.sr3e.SR3EVehicleChase.instance.close());
    const toks = await gm.evaluate(async () => { const out = []; for (const [i, name] of ['Ares Roadmaster', 'LAV-103 Striker Light Tank'].entries()) for (const p of game.packs.filter(p => p.documentName === 'Actor')) { const e = [...await p.getIndex()].find(x => x.name === name); if (!e) continue; const o = (await p.getDocument(e._id)).toObject(); delete o._id; delete o._stats; o.name = `__TEST ${name}`; const a = await Actor.create(o); const [t] = await canvas.scene.createEmbeddedDocuments('Token', [(await a.getTokenDocument({ x: 1500 + i * 1200, y: 1500, rotation: 0 })).toObject()]); out.push({ id: a.id, img: t.texture.src, rot: t.rotation, w: t.width, h: t.height }); break; } await canvas.animatePan({ x: 2300, y: 1900, scale: 0.7, duration: 0 }); return out; });
    created.push(...toks.map(t => t.id)); console.log('ZTOK', JSON.stringify(toks)); expect(toks).toHaveLength(2); for (const t of toks) expect(t.rot).toBe(0); await gm.waitForTimeout(2500); await gm.screenshot({ path: test.info().outputPath('facing.png') }); console.log('ZPIC', test.info().outputPath('facing.png'));
  });
});
