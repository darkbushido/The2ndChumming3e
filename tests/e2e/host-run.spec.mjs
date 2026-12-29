/**
 * The Defragged host — LIVE-CHECKS.md §101 (IC damage, MDF pp.26, 40-44), §102 (the host run, pp.8, 15-17, 23-24), §104 (the map) and "the ten-row sheaf, Dumpshock on a
 * crash" (pp.23-27). Player2 is a VR-Hot decker; the GM runs the host, its IC and a second decker in AR.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const HOT = '__TEST Hot Decker', AR = '__TEST Glasses Decker', HOST = '__TEST Host';
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).first();
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const last = (page, sel) => page.locator(`${CHAT_LOG} ${sel}`).last();
const forceFaces = (page, faces) => page.evaluate(f => { window.__faces = [...f, ...Array(60).fill(1)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, faces);

test.describe('the Defragged host', () => {
  test.describe.configure({ timeout: 420_000 });
  let had = [], id = {};
  test.beforeEach(async ({ janitor, player2 }) => {
    const gm = janitor.page; for (const p of [gm, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, gm); await clearChatAll(gm); await sweepTestActors(gm); id = {};
    expect(await gm.evaluate(() => game.settings.get('The2ndChumming3e', 'matrixRuleset'))).toBe('defragged');
    had = await gm.evaluate(() => game.actors.map(a => a.id));
    id = await gm.evaluate(async ({ HOST }) => { const { SR3EMatrixGenerator } = await import('/systems/The2ndChumming3e/scripts/SR3EMatrixGenerator.js');
      const { host } = await SR3EMatrixGenerator.create({ orthodox: false, name: HOST, systemRating: 7, securityTierName: 'Green', securityTierColor: '#4a4', securityTierThreshold: 2, mainframeSupport: false, memoryTotal: 2000, icCount: 0 });
      const out = { host: host.id }, pack = game.packs.get('The2ndChumming3e.sr3e-mdf-ic'), ix = [...await pack.getIndex()];
      for (const n of ['Sparky', 'Blaster', 'Looper']) { const o = (await pack.getDocument(ix.find(i => i.name === n)._id)).toObject(); delete o._id; delete o._stats; o.name = `__TEST ${n}`; Object.assign(o.system, { icType: n, systemRating: 7, activeHostId: n === 'Looper' ? '' : host.id, deployed: false }); const a = await Actor.create(o); await a.unsetFlag('The2ndChumming3e', 'isTemplate'); out[n] = a.id; }
      return out; }, { HOST });
    const attributes = { body: { base: 3 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 3 }, intelligence: { base: 5 }, willpower: { base: 4 } };
    const sk = (n, r) => ({ name: n, type: 'skill', system: { rating: r, linkedAttribute: 'intelligence' } });
    const deck = { name: 'Test Deck', type: 'cyberdeck', system: { attributes: { mpcp: { base: 6 }, firewall: { base: 2 }, response: { base: 1 } } } };
    for (const [n, k, mode, owner] of [[HOT, 'hot', 'VR-Hot', 'Player2'], [AR, 'ar', 'AR', null]]) id[k] = (await createTestActor(gm, { name: n, ownerUserName: owner, withToken: false, system: { attributes, matrixUserMode: mode }, items: [sk('Computer', 5), sk('Cybercombat', 5), sk('Hacking', 5), deck] })).id;
    await gm.evaluate(async i => { const h = game.actors.get(i.host); for (const k of ['hot', 'ar']) { const a = game.actors.get(i[k]), node = h.system.nodes[0]; await a.update({ 'system.equippedCyberdeck': a.items.find(x => x.type === 'cyberdeck').id, 'system.activeHostId': h.id, 'system.currentMatrixNode': node.id }); }
      await h.update({ 'system.activeUsers': ['hot', 'ar'].map(k => ({ actorId: i[k], name: game.actors.get(i[k]).name, iconType: 'icon', currentNodeId: h.system.nodes[0].id, hidden: false, linkLocked: false, marks: [], marksFalsified: false })) }); }, id);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; for (const w of [...foundry.applications.instances.values()]) if (/HostMap|HostSheet|ICSheet/.test(w.constructor.name)) w.close(); }).catch(() => {});
    await closeDialogs(player2.page, gm);
    await gm.evaluate(async i => { for (const c of [...game.combats]) if (c.combatants.some(x => Object.values(i).includes(x.actorId))) await c.delete(); }, id);
    await deleteActors(gm, await gm.evaluate(h => game.actors.filter(a => !h.includes(a.id)).map(a => a.id), had)); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const deploy = (gm, k, node = 0) => gm.evaluate(async ({ i, k, node }) => { const h = game.actors.get(i.host); await game.actors.get(i[k]).update({ 'system.deployed': true, 'system.activeHostId': h.id, 'system.currentMatrixNode': h.system.nodes[node].id }); }, { i: id, k, node });
  const chat = page => page.locator(CHAT_LOG).evaluate(e => e.textContent.replace(/\s+/g, ' '));

  test('a full Condition Monitor is a crash: Dumpshock by user mode, once; the tenth Overwatch box is Convergence (MDF pp.23-27)', async ({ janitor, player2 }) => {
    const gm = janitor.page;
    const cm = (k, v) => gm.evaluate(({ a, v }) => game.actors.get(a).items.find(x => x.type === 'cyberdeck').update({ 'system.damage.matrixConditionMonitor.current': v }), { a: id[k], v });
    const mode = m => gm.evaluate(({ a, m }) => game.actors.get(a).update({ 'system.matrixUserMode': m }), { a: id.hot, m });
    const crash = async () => { await cm('hot', 9); await clearChatAll(gm); await cm('hot', 10); const c = last(gm, '.message:has-text("Persona crashed")'); await c.waitFor({ state: 'attached' }); return flat(await c.evaluate(e => e.textContent)); };
    let t = await crash(); console.log('CRASH', t); expect(t).toMatch(/7S Physical/); expect(t).toMatch(/Resist Dumpshock \(Willpower\)/); expect(t).toMatch(/\+2 to all target numbers for the next 10 minutes/);
    await cm('hot', 10); await gm.waitForTimeout(800); expect(await gm.evaluate(() => game.messages.size), 'full already: nothing new').toBe(1);
    expect(await gm.evaluate(a => { const w = game.actors.get(a).system.wounds; return [w.stun.value, w.physical.value]; }, id.hot), 'offered, not applied').toEqual([0, 0]);
    await press(last(player2.page, '.sr-soak-btn')); const s = player2.page.locator(`${CHAT_LOG} .message`, { hasText: /Incoming:/ }).last(); await s.waitFor(); console.log('DSOAK', flat(await s.innerText())); expect(flat(await s.innerText())).toMatch(/7S Physical/); expect(Number(await s.locator('.sr-soak-tn').inputValue())).toBe(7);
    await mode('VR-Cold'); expect(await crash()).toMatch(/7S Stun/);
    for (const m of ['TRM', 'AR']) { await mode(m); t = await crash(); expect(t, m).toMatch(/immune to Dumpshock/); expect(t).toMatch(/\+2/); expect(await gm.locator(`${CHAT_LOG} .sr-soak-btn`).count()).toBe(0); }
    await mode('VR-Hot'); await gm.evaluate(a => game.actors.get(a).update({ 'system.activeHostId': '' }), id.hot); t = await crash(); expect(t).toMatch(/6S Physical/); expect(t).toMatch(/No host is linked, so Power is read as 6/);
    await gm.evaluate(i => game.actors.get(i.hot).update({ 'system.activeHostId': i.host }), id);

    const rows = await gm.evaluate(h => game.actors.get(h).system.triggerSteps.map(s => [s.step, s.label ?? '', !!s.convergence]), id.host); console.log('SHEAF', JSON.stringify(rows)); expect(rows).toHaveLength(10); expect(rows[9][2] || rows[9][0] === 10).toBe(true);
    await gm.evaluate(i => game.actors.get(i.host).update({ 'system.overwatchCurrent': 9 }), id); await clearChatAll(gm);
    await player2.page.evaluate(i => game.sr3e.SR3EActor._incrementOverwatch(i.host, i.hot), id); await expect.poll(() => chat(gm)).toMatch(/Convergence Dumpshock/); await expect.poll(() => chat(gm), { message: 'the sheaf step, from the player\'s own failed roll' }).toMatch(/Security Sheaf — Level 10/); t = await chat(gm); expect(t).toMatch(/Grid Overwatch Division/); expect(t).toMatch(/security team/); expect(t).toMatch(/7S Physical/);
    const seen = await chat(player2.page); expect(seen, 'the list is the GM\'s').not.toMatch(/Grid Overwatch Division receives|Security Sheaf/); expect(seen).toMatch(/Convergence Dumpshock/);
  });

  test('IC attack with their own codes: Blaster Overload, Sparky\'s Killjoy on the user\'s own track (MDF pp.26, 40-44)', async ({ janitor, player2 }) => {
    const gm = janitor.page;
    const stats = await gm.evaluate(async () => { const p = game.packs.get('The2ndChumming3e.sr3e-mdf-ic'), out = {}; for (const d of await p.getDocuments()) if (['Killer', 'Ripper', 'Sparky'].includes(d.name)) out[d.name] = [d.system.damage, d.system.biofeedbackDamage ?? '', (d.system.notes ?? '').replace(/<[^>]+>/g, '').slice(0, 90)]; return out; });
    console.log('PACK', JSON.stringify(stats)); expect([stats.Killer.slice(0, 2), stats.Ripper.slice(0, 2), stats.Sparky.slice(0, 2)]).toEqual([['6S', ''], ['6L', '6L'], ['6L', '6S']]); for (const k of Object.keys(stats)) expect(stats[k][2]).toMatch(/Attack 6/);
    await deploy(gm, 'Blaster'); await deploy(gm, 'Sparky');
    const attack = async (who, kind, target) => { await clearChatAll(gm); await closeDialogs(gm); await fireAndForget(gm, `await game.actors.get('${id[who]}').rollICAttack();`); const d = titled(gm, /: Attack/); await d.waitFor(); const text = flat(await d.innerText());
      await d.locator('#ic-target').selectOption(id[target]); if (kind) await d.locator('#ic-attack-kind').selectOption(kind); const choice = await d.locator('#ic-attack-kind').count(); await press(d.locator('button[data-action="confirm"]'));
      const c = gm.locator(`${CHAT_LOG} [data-twocorner="cybercombat"]`).last(); await c.waitFor(); await forceFaces(gm, Array(6).fill(6)); await press(c.locator('.sr-corner-submit-btn[data-role="attacker"]')); await gm.waitForTimeout(700); await press(gm.locator(`${CHAT_LOG} [data-twocorner="cybercombat"]`).last().locator('.sr-corner-submit-btn[data-role="defender"]'));
      const r = gm.locator(`${CHAT_LOG} .message`, { hasText: /wins!/ }); for (let i = 0; i < 40 && !(await r.count()); i++) { const b = gm.locator(`${CHAT_LOG} .sr-explode-btn:not([disabled])`); if (await b.count()) { await forceFaces(gm, []); await press(b.last()); } await gm.waitForTimeout(400); }
      const out = flat(await r.last().evaluate(e => e.textContent)); console.log('HIT', who, kind, out.slice(0, 420)); return { text, choice, out }; };
    let r = await attack('Blaster', null, 'hot'); expect(r.text).toMatch(/6L Overload/); expect(r.choice).toBe(0); expect(r.out).toMatch(/6L → \d+[LMSD] Overload/); expect(r.out).not.toMatch(/Stun|Physical/);
    r = await attack('Sparky', 'bio', 'hot'); expect(r.text).toMatch(/Attack — 6L Overload.*Attack: Killjoy — 6S Biofeedback/); expect(r.out).toMatch(/Physical Biofeedback/); expect(r.out).toMatch(/Resist Biofeedback \(Willpower\)/);
    await gm.evaluate(a => game.actors.get(a).update({ 'system.matrixUserMode': 'VR-Cold' }), id.hot); r = await attack('Sparky', 'bio', 'hot'); expect(r.out).toMatch(/Stun Biofeedback/);
    r = await attack('Sparky', 'bio', 'ar'); expect(r.out).toMatch(/immune to Biofeedback/); expect(await gm.locator(`${CHAT_LOG} .sr-soak-btn`).count()).toBe(0);
  });

  test('the host run: a card on each icon\'s own turn, moving, leaving, logging on, the IC\'s card, the Sheaf offset (MDF pp.8, 15-17, 23)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; await deploy(gm, 'Sparky');
    await gm.evaluate(h => game.actors.get(h).sheet.render({ force: true }), id.host); const sheet = gm.locator('.application', { has: gm.locator('.host-header') }).first(); await sheet.waitFor();
    await press(gm.locator('[data-action="startHostRun"]').first()); await expect.poll(() => chat(gm)).toMatch(/Host run — __TEST Host/); const joined = await chat(gm); console.log('JOIN', joined.slice(0, 300)); for (const n of [HOT, AR, '__TEST Sparky']) expect(joined).toContain(n);
    await expect(gm.locator('[data-action="endHostRun"]').first()).toBeVisible();
    // Fix the order: the VR-Hot decker, the AR decker, the IC; one pass each.
    const go = await gm.evaluate(async i => { const c = game.combat, by = k => c.combatants.find(x => x.actorId === i[k]); const rolled = ['hot', 'ar', 'Sparky'].map(k => by(k)?.initiative); await c.updateEmbeddedDocuments('Combatant', [['hot', 9], ['ar', 7], ['Sparky', 5]].map(([k, v]) => ({ _id: by(k).id, initiative: v }))); await c.rebuildQueue({ resetIndex: true }); return rolled; }, id); console.log('INIT', JSON.stringify(go)); expect(go.every(Number.isFinite)).toBe(true);
    await clearChatAll(gm); await gm.evaluate(async () => { await game.combat.startCombat(); });
    const card = (p, n) => p.locator(`${CHAT_LOG} .sr-hostrun-card`, { hasText: n }).last(); const btn = (p, n, re) => card(p, n).locator('.sr-hostrun-btn', { hasText: re }).first();
    await gm.waitForTimeout(1500); console.log('TURN', (await gm.evaluate(() => [game.combat.combatant?.name, game.combat.round])).join());
    await card(page, HOT).waitFor(); let t = flat(await card(page, HOT).innerText()); console.log('CARD', t); expect(t).toMatch(/Hacking Pool: 7 \/ 7 · VR-Hot/); expect(t).toMatch(/Hacking action.*Cybercombat.*Move to.*Terminate Session/); expect(await btn(page, HOT, /Hacking action/).getAttribute('title')).toMatch(/Hacking vs System Rating/);
    const warns = p => p.evaluate(() => { if (!window.__w) { window.__w = []; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(m); return o.call(this, m, ...r); }; } return window.__w.splice(0).join(' | '); }); await warns(page); await warns(gm);

    await press(btn(page, HOT, /Cybercombat/)); await titled(page, /Cybercombat/i).waitFor(); await closeDialogs(page);
    await press(btn(page, HOT, /Hacking action/)); await page.locator('.application.dialog, dialog[open]').last().waitFor(); console.log('HACK', flat(await page.locator('.application.dialog, dialog[open]').last().innerText()).slice(0, 250)); await closeDialogs(page);
    const node = () => gm.evaluate(a => game.actors.get(a).system.currentMatrixNode, id.hot), was = await node(); const mv = btn(page, HOT, /Move to/); expect(await mv.getAttribute('title')).toMatch(/no mark on this node/); await press(mv); await expect.poll(node).not.toBe(was); expect(await chat(page)).toMatch(/moves to .*⚠ no mark on this node/);
    await warns(page); await press(btn(page, HOT, /Cybercombat/)); await expect.poll(() => warns(page)).toMatch(/already took its Matrix action/); await titled(page, /Cybercombat/i).waitFor(); await closeDialogs(page);

    // The AR decker's turn: the VR-Hot player's card is theirs alone, and out of turn.
    await gm.evaluate(() => game.combat.nextTurn()); await card(gm, AR).waitFor(); expect(await card(page, AR).count(), 'whispered: not Player2\'s').toBe(0);
    await press(btn(page, HOT, /Terminate Session/)).catch(() => {}); await expect.poll(() => warns(page)).toMatch(/not this icon's turn/); await page.waitForTimeout(800);
    // A failed log off offers Dumpshock; a good one, Leave.
    const after = async (p, n, faces, re, k) => { await clearChatAll(gm); await fireAndForget(p, `const { SR3EHostRun } = await import('/systems/The2ndChumming3e/scripts/SR3EHostRun.js'); await SR3EHostRun.rollTest(game.actors.get('${id[n]}'), game.actors.get('${id.host}'), '${k}');`.replace('await SR3EHostRun', 'window.__go = 1; await SR3EHostRun')); const b = last(p, '.sr-hostrun-after-btn'); await b.waitFor({ state: 'attached' }); expect(flat(await b.innerText())).toMatch(re); return b; };
    await forceFaces(page, []); let b = await after(page, 'hot', [], /Dumpshock/, 'logoff'); await press(b); await expect.poll(() => chat(page)).toMatch(/Terminate Session failed/); expect(await chat(page)).toMatch(/7S Physical/);
    await gm.evaluate(a => game.actors.get(a).update({ 'system.linkLocked': true }), id.hot); await page.waitForFunction(a => game.actors.get(a).system.linkLocked, id.hot); await forceFaces(page, []); await after(page, 'hot', [], /Dumpshock/, 'logoff'); expect(await chat(page)).toMatch(/vs TN 10/); await gm.evaluate(a => game.actors.get(a).update({ 'system.linkLocked': false }), id.hot); await page.waitForFunction(a => !game.actors.get(a).system.linkLocked, id.hot);
    await forceFaces(page, [5, 5, 5, 5, 5]); b = await after(page, 'hot', [], /Leave/, 'logoff'); await press(b); const on = () => gm.evaluate(i => [game.actors.get(i.hot).system.activeHostId, game.actors.get(i.host).system.activeUsers.map(u => u.actorId).includes(i.hot)], id); await expect.poll(on).toEqual(['', false]);

    // The IC's turn: the GM's card only, Killjoy opens on Killjoy.
    await clearChatAll(gm); await gm.evaluate(() => game.combat.nextTurn()); const ic = card(gm, 'Sparky'); await ic.waitFor(); t = flat(await ic.innerText()); console.log('IC', t); expect(t).toMatch(/Attack.*Attack: Killjoy/); expect(await page.locator(`${CHAT_LOG} .sr-hostrun-card`).count()).toBe(0); expect(await gm.evaluate(() => game.messages.size), 'one card, not the plain one too').toBe(1);
    await press(btn(gm, 'Sparky', /Killjoy/)); const d = titled(gm, /: Attack/); await d.waitFor(); await expect(d.locator('#ic-attack-kind')).toHaveValue('bio'); await closeDialogs(gm);

    // Nowhere in the Matrix: next round the card offers only a logon.
    await clearChatAll(gm); await gm.evaluate(async i => { await game.combat.nextTurn(); const c = game.combat, x = c.combatants.find(y => y.actorId === i.hot); await c.updateEmbeddedDocuments('Combatant', c.combatants.map(y => ({ _id: y.id, initiative: y.id === x.id ? 30 : 5 }))); await c.rebuildQueue({ resetIndex: true }); }, id);
    await gm.evaluate(async () => { const { SR3EHostRun } = await import('/systems/The2ndChumming3e/scripts/SR3EHostRun.js'); await SR3EHostRun.postTurnCard(game.combat); }); await card(page, HOT).waitFor(); t = flat(await card(page, HOT).innerText()); console.log('OUTSIDE', t); expect(await card(page, HOT).locator('.sr-hostrun-btn').count()).toBe(1); expect(t).toMatch(/Logon to System/);
    await forceFaces(page, []); await press(btn(page, HOT, /Logon/)); await expect.poll(() => chat(page)).toMatch(/may try again on a later action/);
    await forceFaces(page, [6, 6, 6, 6, 6, 3, 3, 3, 3, 3]); await fireAndForget(page, `const { SR3EHostRun } = await import('/systems/The2ndChumming3e/scripts/SR3EHostRun.js'); await SR3EHostRun.rollTest(game.actors.get('${id.hot}'), game.actors.get('${id.host}'), 'logon');`);
    b = last(page, '.sr-hostrun-after-btn'); for (let i = 0; i < 30 && !(await b.count()); i++) { const x = page.locator(`${CHAT_LOG} .sr-explode-btn:not([disabled])`); if (await x.count()) await press(x.last()); await page.waitForTimeout(400); } expect(flat(await b.innerText())).toMatch(/Enter/); await press(b); await expect.poll(on).toEqual([id.host, true]);

    // The Sheaf: what a phase past costs the IC's Initiative, editable; then the IC joins with it.
    await gm.evaluate(async i => { const h = game.actors.get(i.host), s = foundry.utils.deepClone(h.system.triggerSteps); s[0].ic = [{ actorId: i.Looper, name: '__TEST Looper' }]; await h.update({ 'system.triggerSteps': s, 'system.overwatchCurrent': 0 }); }, id); await clearChatAll(gm);
    await gm.evaluate(i => game.sr3e.SR3EActor._incrementOverwatch(i.host, i.hot), id); const off = last(gm, '.sheaf-ic-offset'); await off.waitFor({ state: 'attached' });
    // One decision across its three buttons: one row in ⏳, and none once it is made.
    const steps = () => gm.evaluate(() => { const l = [...document.querySelectorAll('.sr3e-open-steps')].map(p => [...p.querySelectorAll('li')].filter(x => /Security Sheaf/.test(x.textContent)).length); return Math.max(0, ...l); });
    await gm.evaluate(() => ui.combat.render({ force: true })); await expect.poll(steps, { timeout: 15_000 }).toBe(1);
    expect(await off.inputValue()).toMatch(/^-?\d+$/); console.log('OFFSET', await off.inputValue()); await off.evaluate(e => { e.value = '-5'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
    await press(last(gm, '.sheaf-activate-btn[data-choice="public"]')); await expect.poll(() => gm.evaluate(i => Number.isFinite(game.combat.combatants.find(c => c.actorId === i.Looper)?.initiative), id), { timeout: 20_000 }).toBe(true); const said = Number((await chat(gm)).match(/Looper 6 base.*?Score: (\d+)/)[1]); expect(await gm.evaluate(i => game.combat.combatants.find(c => c.actorId === i.Looper).initiative, id), 'the typed offset, off the roll').toBe(Math.max(1, said - 5));
    await expect.poll(steps, { timeout: 15_000 }).toBe(0);

    await clearChatAll(gm); const n = await gm.evaluate(() => game.combat.combatants.size); await press(gm.locator('[data-action="endHostRun"]').first()); await expect(gm.locator('[data-action="startHostRun"]').first()).toBeVisible(); await gm.evaluate(() => game.combat.nextTurn()); await gm.waitForTimeout(1500); expect(await gm.locator(`${CHAT_LOG} .sr-hostrun-card`).count()).toBe(0); expect(await gm.evaluate(() => game.combat.combatants.size)).toBe(n); expect(await on()).toEqual([id.host, true]);
  });

  test('the run card\'s other buttons: a node\'s prompt, a blocked pathway, Looper\'s ability, an IC that joins a phase late (MDF pp.8, 23, 43)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; await deploy(gm, 'Looper');
    const nodes = await gm.evaluate(async i => { const h = game.actors.get(i.host), s = h.system, here = s.nodes[0].id, p = foundry.utils.deepClone(s.pathways), one = p.find(x => x.fromId === here || x.toId === here); one.blocked = true; await h.update({ 'system.pathways': p });
      const a = s.nodes.find(n => (n.prompts ?? []).length); await game.actors.get(i.hot).update({ 'system.currentMatrixNode': here }); return { here, to: one.fromId === here ? one.toId : one.fromId, prompt: a?.id ?? null, prompts: s.nodes[0].prompts?.length ?? 0 }; }, id); console.log('NODES', JSON.stringify(nodes));
    const start = async (order, pass = 1) => gm.evaluate(async ({ i, order }) => { const { SR3EHostRun } = await import('/systems/The2ndChumming3e/scripts/SR3EHostRun.js'); await SR3EHostRun.start(game.actors.get(i.host)); const c = game.combat; await c.updateEmbeddedDocuments('Combatant', order.map(([k, v]) => ({ _id: c.combatants.find(x => x.actorId === i[k]).id, initiative: v }))); await c.rebuildQueue({ resetIndex: true }); await c.startCombat(); }, { i: id, order, pass });
    await start([['hot', 25], ['Looper', 14], ['ar', 7]]);
    const card = (p, n) => p.locator(`${CHAT_LOG} .sr-hostrun-card`, { hasText: n }).last(), btn = (p, n, re) => card(p, n).locator('.sr-hostrun-btn', { hasText: re }).first();
    await card(page, HOT).waitFor(); const blocked = card(page, HOT).locator('.sr-hostrun-btn[title*="blocked"]'); expect(await blocked.count()).toBe(1); console.log('BLOCKED', flat(await blocked.innerText()), await blocked.getAttribute('title')); expect(await blocked.innerText()).toMatch(/⚠/);
    await press(blocked); const at = () => gm.evaluate(i => game.actors.get(i.hot).system.currentMatrixNode, id); await expect.poll(at).toBe(nodes.to); expect(await chat(page)).toMatch(/⚠ the pathway is blocked/);
    // A prompt of the node the decker stands on.
    await gm.evaluate(({ i, n }) => game.actors.get(i.hot).update({ 'system.currentMatrixNode': n }), { i: id, n: nodes.prompt }); await clearChatAll(gm); await expect(card(page, HOT)).toHaveCount(0); await gm.evaluate(async () => { const { SR3EHostRun } = await import('/systems/The2ndChumming3e/scripts/SR3EHostRun.js'); SR3EHostRun._lastKey = null; await SR3EHostRun.postTurnCard(game.combat); });
    await card(page, HOT).waitFor(); console.log('CARD', flat(await card(page, HOT).innerText())); await press(btn(page, HOT, /▶/)); await page.locator('.application.dialog, dialog[open]').last().waitFor(); console.log('PROMPT', flat(await page.locator('.application.dialog, dialog[open]').last().innerText()).slice(0, 300)); await closeDialogs(page);
    // A trigger on a second pass: ten off for each phase gone, and the panel's one GM step.
    await gm.evaluate(async i => { const h = game.actors.get(i.host), s = foundry.utils.deepClone(h.system.triggerSteps); await game.actors.get(i.Blaster).update({ 'system.deployed': false }); s[0].ic = [{ actorId: i.Blaster, name: '__TEST Blaster' }]; await h.update({ 'system.triggerSteps': s, 'system.overwatchCurrent': 0 }); }, id);
    await clearChatAll(gm); await gm.evaluate(() => game.combat.nextTurn()); const ic = card(gm, 'Looper'); await ic.waitFor(); const t = flat(await ic.innerText()); console.log('LOOPER', t); expect(t).toMatch(/✦ Instance/);
    await press(btn(gm, 'Looper', /Instance/)); await expect.poll(() => chat(gm)).toMatch(/Looper: Instance.*Hacking vs Sys\/Sec.*MDF p\.43/); expect(await chat(page)).not.toMatch(/Looper: Instance/);
    for (let i = 0; i < 6 && await gm.evaluate(() => (game.combat.getFlag('The2ndChumming3e', 'queue') ?? game.combat.flags.The2ndChumming3e?.queue ?? [])[game.combat.flags.The2ndChumming3e?.queueIndex ?? 0]?.pass ?? 1) < 2; i++) await gm.evaluate(() => game.combat.nextTurn());
    await clearChatAll(gm); await gm.evaluate(i => game.sr3e.SR3EActor._incrementOverwatch(i.host, i.hot), id); const off = last(gm, '.sheaf-ic-offset'); await off.waitFor({ state: 'attached' }); expect(await off.inputValue(), 'one pass gone').toBe('-10');
  });

  test('the host map: nodes, IC, deckers and Overwatch, live; the player\'s copy has no ⚔ (MDF pp.23-24)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; await deploy(gm, 'Sparky'); await deploy(gm, 'Blaster');
    await gm.evaluate(async i => { const h = game.actors.get(i.host), p = foundry.utils.deepClone(h.system.pathways); p[0].blocked = true; await h.update({ 'system.pathways': p }); await game.actors.get(i.Looper).update({ 'system.deployed': true, 'system.activeHostId': i.host, 'system.currentMatrixNode': '' }); await h.sheet.render({ force: true }); }, id);
    const open = gm.locator('[data-action="openHostMap"]').first(); await open.waitFor(); await press(open); const map = gm.locator('.sr3e-host-map-inner'); await map.waitFor(); await press(open); await gm.waitForTimeout(500); expect(await map.count(), 'one window').toBe(1);
    const nodes = await gm.evaluate(h => game.actors.get(h).system.nodes.length, id.host); expect(await map.locator('svg circle[r="28"]').count()).toBe(nodes); expect(await map.locator('line[stroke-dasharray]').count()).toBe(1); let t = flat(await map.innerText()); console.log('MAP', t); expect(t).toMatch(/__TEST Host · 7\/2|__TEST Host · /); expect(t).toMatch(/Overwatch 0\/10/); expect(t).toMatch(/Not on a node: __TEST Looper/);
    const xy = await map.locator('svg rect').evaluateAll(r => r.map(e => `${e.getAttribute('x')},${e.getAttribute('y')}`)); expect(xy).toHaveLength(2); expect(new Set(xy).size, 'two on one node').toBe(2); expect(await map.locator('svg circle[r="7"]').count()).toBe(2);
    const msgs = await gm.evaluate(() => game.messages.size); const dot = () => map.locator('svg g', { hasText: HOT }).locator('circle').getAttribute('cx').then(async x => `${x},${await map.locator('svg g', { hasText: HOT }).locator('circle').getAttribute('cy')}`), at = await dot();
    await gm.evaluate(i => game.actors.get(i.hot).update({ 'system.currentMatrixNode': game.actors.get(i.host).system.nodes[2].id }), id); await expect.poll(dot).not.toBe(at);
    await gm.evaluate(i => game.actors.get(i.host).update({ 'system.overwatchCurrent': 4 }), id); await expect.poll(() => map.innerText()).toMatch(/Overwatch 4\/10/); await deploy(gm, 'Looper', 3); await expect.poll(() => map.locator('svg rect').count()).toBe(3);
    await gm.evaluate(i => game.actors.get(i.ar).update({ 'system.activeHostId': '' }), id); await expect.poll(() => map.locator('svg circle[r="7"]').count()).toBe(1);
    await press(map.locator('[data-action="attackIC"]').first()); await titled(gm, /: Attack/).waitFor(); await closeDialogs(gm); await map.locator('li a[data-action="openIC"]').first().evaluate(e => e.click()); await gm.waitForFunction(i => ['Sparky', 'Blaster', 'Looper'].some(k => game.actors.get(i[k]).sheet?.rendered), id); expect(await gm.evaluate(() => game.messages.size), 'the map posts nothing').toBe(msgs);
    await press(gm.locator('[data-action="showHostMap"]').first()); const b = last(page, '.sr-hostmap-open-btn'); await b.waitFor({ state: 'attached' }); await press(b); const pm = page.locator('.sr3e-host-map-inner'); await pm.waitFor(); expect(await pm.locator('svg circle[r="28"]').count()).toBe(nodes); expect(await pm.locator('[data-action="attackIC"]').count()).toBe(0);
  });
});
