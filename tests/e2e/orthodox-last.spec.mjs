/**
 * The last of the Orthodox Matrix checks — LIVE-CHECKS.md §§189, 192, 203, 205-209, 247, 249: tied and won maneuvers, a trace's extra tally, Cracker and Choker, cerebropathic IC's
 * implants, Scorched, and the decker's interface. Needs `E2E_ORTHODOX=1`. `dice(n)` fixes every die to n.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, orthodoxWorld } from './foundry.mjs';

const flat = s => s.replace(/\s+/g, ' ').trim();
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const press = loc => loc.evaluate(e => e.click());
const skill = (name, rating) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'intelligence', category: 'Active' } });
const prog = (name, category, rating, multiplier = 3) => ({ name, type: 'program', system: { category, rating, multiplier } });

test.describe('Orthodox Matrix, the last', () => {
  test.describe.configure({ timeout: 90_000 });
  orthodoxWorld(test);
  let created = [], host = null, id = null, id2 = null, pages = [], gm, page, other;

  test.beforeEach(async ({ janitor, player2, player3 }) => {
    gm = janitor.page; page = player2.page; other = player3.page; pages = [gm, page, other];
    test.skip(await gm.evaluate(s => game.settings.get(s, 'matrixRuleset'), SYSTEM) !== 'orthodox', 'run with E2E_ORTHODOX=1');
    for (const p of pages) p.setDefaultTimeout(8_000);
    await closeDialogs(page, other, gm); await clearChatAll(gm); await sweepTestActors(gm);
    host = await gm.evaluate(async () => (await Actor.create({ name: '__TEST Last Arena', type: 'host', ownership: { default: 1 }, system: {
      orthodoxSecurityCode: 'Green', orthodoxSecurityValue: 6, orthodoxSubsystems: { access: 5, control: 5, index: 4, files: 6, slave: 3 } } })).id);
    const decker = (name, owner, x, items) => createTestActor(gm, { name, ownerUserName: owner, x, y: 1500, items: [skill('Computer', 6), skill('Hacking', 5), ...items],
      system: { attributes: { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 4 }, charisma: { base: 4 }, intelligence: { base: 6 }, willpower: { base: 4 }, reaction: { base: 5 } },
        matrixUserMode: 'VR-Hot', orthodoxDeck: { mccp: 9, bod: 5, evasion: 4, masking: 5, sensor: 4, hardening: 0, responseIncrease: 1 }, orthodoxRunState: { currentHostId: host, alertLevel: 'none' } } });
    id = (await decker('__TEST Last Red', 'Player2', 1500, [prog('Attack (Serious)', 'attack', 6, 4), prog('Armor', 'defense', 3), prog('Black Hammer', 'attack', 6, 20), prog('Killjoy', 'attack', 5, 10), prog('Slow', 'attack', 4, 4), prog('Analyze', 'utility', 3), prog('Camo', 'defense', 2)])).id;
    id2 = (await decker('__TEST Last Blue', 'Player3', 1700, [prog('Armor', 'defense', 2)])).id;
    created = [host, id, id2];
    for (const p of [page, other]) await p.waitForFunction(([a, b]) => !!game.actors.get(a) && !!game.actors.get(b), [id, id2]);
  });
  test.afterEach(async () => {
    await dice(null); await table(null); await closeDialogs(page, other, gm);
    if (created.length) await deleteActors(gm, created); created = []; await sweepTestActors(gm); await clearChatAll(gm);
  });

  /** The system rolls with Math.random (`_rollWave`), so it is fixed for the length of a wave and nothing else in Foundry sees it. */
  const dice = face => Promise.all(pages.map(p => p.evaluate(f => {
    const proto = game.sr3e.SR3EActor.prototype; globalThis.__trueWave ??= proto._rollWave;
    proto._rollWave = f ? function (...a) { const was = Math.random; Math.random = () => (f - 0.5) / 6; try { return globalThis.__trueWave.apply(this, a); } finally { Math.random = was; } } : globalThis.__trueWave;
  }, face)));
  const cardLoc = (p, re) => p.locator(`${CHAT_LOG} .message`, { hasText: re }).last();
  const card = async (p, re) => { const c = cardLoc(p, re); await c.waitFor({ state: 'attached' }); return flat(await c.innerText()); };
  const seen = (p, re) => p.locator(`${CHAT_LOG} .message`, { hasText: re }).count();
  const get = (e, i = id) => gm.evaluate(`(() => { const a = game.actors.get('${i}'); return ${e}; })()`);
  const set = (u, i = id) => gm.evaluate(({ i, u }) => game.actors.get(i).update(u), { i, u });
  const cm = n => set({ 'system.orthodoxMatrixCM.value': n });
  const ic = async (name, type = 'Killer', system = {}) => { const i = await gm.evaluate(async ({ name, type, system, host }) => (await Actor.create({ name: `__TEST ${name}`, type: 'ic', system: { rating: 6, orthodoxIcType: type, orthodoxProactive: true, activeHostId: host, deployed: true, ...system } })).id, { name, type, system, host }); created.push(i); for (const p of [page, other]) await p.waitForFunction(x => !!game.actors.get(x), i); return i; };
  const corner = (p, role) => p.locator(`${CHAT_LOG} [data-twocorner] .sr-corner-submit-btn[data-role="${role}"]`).last();
  const fresh = () => clearChatAll(gm);
  /** Opens the window `fn` posts on `p`, reads it, fills `fields`, and confirms (or cancels). */
  const open = async (p, js, re) => { await fireAndForget(p, `await ${js};`); const d = box(p, re); await d.waitFor(); return d; };
  const go = async (d, ok = 'ok') => { await press(d.locator(`button[data-action="${ok}"]`)); await d.waitFor({ state: 'detached' }); };
  const act = (i, m) => `game.actors.get('${i}').${m}()`;
  /** An IC attack on Player2's decker, both corners submitted; `atk` = the attack dice the GM types, `armor` the decker's. */
  const attacked = async (i, { atk, armor, hp } = {}) => {
    await fresh(); const w = await open(gm, act(i, 'rollOrthodoxICAttack'), /Attack Decker/); await w.locator('#icia-target').selectOption(id); if (atk) await w.locator('#icia-atk-dice').fill(String(atk)); await go(w);
    const c = page.locator(`${CHAT_LOG} [data-twocorner="icia"]`).last(); await c.waitFor({ state: 'attached' }); const face = { text: flat(await c.innerText()), tn: await c.locator('.sr-icia-def-tn').getAttribute('placeholder'), dice: await c.locator('.sr-icia-def-dice').inputValue(), hp: await c.locator('.sr-icia-def-hp').getAttribute('max') };
    if (armor !== undefined) await c.locator('.sr-icia-def-armor').evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, String(armor));
    if (hp) await c.locator('.sr-icia-def-hp').evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, String(hp));
    await press(corner(page, 'defender')); await page.waitForTimeout(400); await press(corner(gm, 'attacker'));
    return { ...face, out: await card(gm, /IC Attack Result/) };
  };

  const flaw = async (key, target = '') => { await gm.evaluate(async ({ i, key, target }) => { const { EdgesFlaws } = await import('/systems/The2ndChumming3e/scripts/data/edges-flaws.mjs'); await game.sr3e.SR3EEdgesFlaws.add(game.actors.get(i), EdgesFlaws.entry(key), { target }); }, { i: id, key, target }); await page.waitForFunction(({ i, key }) => game.sr3e.SR3EEdgesFlaws.rows(game.actors.get(i)).some(r => r.key === key), { i: id, key }); };
  const unflaw = () => gm.evaluate(async i => { const a = game.actors.get(i); await a.deleteEmbeddedDocuments('Item', a.items.filter(x => x.type === 'edgeflaw').map(x => x.id)); }, id);
  /** Foundry's own dice: a `Roll` die shows `face`. */
  const table = face => gm.evaluate(f => { globalThis.__trueUniform ??= CONFIG.Dice.randomUniform; CONFIG.Dice.randomUniform = f ? () => 1 - (f - 0.5) / 6 : globalThis.__trueUniform; }, face);
  const systemTest = async (sub, op = 'Test') => { await fresh(); const d = await open(page, act(id, 'rollOrthodoxSystemTest'), /System Test/); await d.locator('#ost-sub').selectOption(sub); await d.locator('#ost-op').fill(op); await go(d); const c = page.locator(`${CHAT_LOG} [data-twocorner="ost"]`).last(); await c.waitFor({ state: 'attached' }); const n = Number(await c.locator('.sr-ost-decker-dice').inputValue()), text = flat(await c.innerText()); await press(corner(page, 'decker')); await page.waitForTimeout(400); await press(corner(gm, 'host')); return { n, text }; };

  test('a tied Evade fails; the winner of a Position Attack spends it; a crash feeds black IC; a trace costs one more, until Log Off or On (SR3 pp.224-230, Matrix p.105)', async () => {
    const k = await ic('Killer'); await dice(5); const man = async (kind, mine, theirs) => { await fresh(); const d = await open(page, `game.sr3e.SR3EOrthoCyber.maneuver(game.actors.get('${id}'))`, /Combat Maneuver/); await d.locator('#mv-kind').selectOption(kind); await d.locator('#mv-opp').selectOption(k); for (const [f, v] of [['dice', mine], ['odice', theirs], ['tn', 5], ['otn', 5]]) await d.locator(`#mv-${f}`).fill(String(v)); await go(d); };
    const kinds = await (async () => { const d = await open(page, `game.sr3e.SR3EOrthoCyber.maneuver(game.actors.get('${id}'))`, /Combat Maneuver/); const o = await d.locator('#mv-kind option').evaluateAll(l => l.map(x => x.value)); await go(d, 'cancel'); return o; })();
    await man(kinds.find(x => /evade/.test(x)), 2, 2); expect(await card(page, /Evade Detection — /)).toMatch(/The maneuver fails/); expect(await cardLoc(page, /Evade Detection — /).locator('.sr-maneuver-btn').count()).toBe(0);
    const tn = async post => { const w = await open(page, act(id, 'rollOrthodoxCybercombat'), /Cybercombat Attack/); await w.locator('#occ-target').selectOption(k); const v = Number(await w.locator('#occ-tn').inputValue()); await go(w, post ? 'ok' : 'cancel'); return v; }; const base = await tn(); await man('position', 2, 1); expect(await card(page, /Position Attack — /)).toMatch(/wins by 1.*−1 TN.*\+1 Power/); await press(cardLoc(page, /Position Attack — /).locator('.sr-maneuver-btn').first()); await expect.poll(() => tn()).toBe(base - 1); expect(await tn(true)).toBe(base - 1); await expect.poll(() => tn(), 'spent').toBe(base);
    const bk = await ic('Black', 'Black IC (Lethal)'); await cm(9); await attacked(bk); await press(cardLoc(page, /IC Attack Result/).locator('.sr-icia-assign-btn')); await card(gm, /Icon Down/); await expect.poll(() => get('a.system.orthodoxMatrixCM.value')).toBe(10); const w = await open(gm, act(bk, 'rollOrthodoxICAttack'), /Attack Decker/); await w.locator('#icia-target').selectOption(id); expect(await w.locator('#icia-pwr').inputValue()).toBe('8'); expect(await w.locator('#icia-note').innerText()).toMatch(/icon down: Rating \+2/); await go(w); expect(flat(await page.locator(`${CHAT_LOG} [data-twocorner="icia"]`).last().innerText())).toMatch(/8[MSD]/);
    await cm(0); const trace = () => set({ [`flags.${SYSTEM}.traced`]: { turns: 2 } }), flag = () => get(`!!a.getFlag('${SYSTEM}', 'traced')`); await set({ 'system.orthodoxRunState.securityTally': 0 }); await trace(); await page.waitForFunction(({ i, s }) => game.actors.get(i).getFlag(s, 'traced'), { i: id, s: SYSTEM }); await systemTest('access'); await expect.poll(() => get('a.system.orthodoxRunState.securityTally'), 'six hits and one more').toBe(7); expect(await card(page, /traced: 1 extra/)).toMatch(/Security Tally \+7/);
    await page.evaluate(i => { const s = game.actors.get(i).sheet; s._activeTab = 'matrix'; return s.render({ force: true }); }, id); const sh = page.locator('.application.sheet.actor:not(.ic)').last(); await press(sh.locator('[data-action="clearOrthoHost"]')); await expect.poll(flag).toBe(false); await trace(); await press(sh.locator('[data-action="setOrthoHost"]')); const d = box(page, /Log On To Host/); await d.waitFor(); await d.locator('#ortho-host-sel').selectOption(host); await go(d); await expect.poll(flag).toBe(false);
  });

  test('Cracker and Choker: a die on their own subsystem alone, and on a hacking action; Natural Hardening takes 1 off black IC (SRComp pp.28-29)', async () => {
    await dice(5); const base = (await systemTest('access')).n; await flaw('cracker', 'Access'); const up = await systemTest('access'), side = await systemTest('control'); console.log('ZCRACK', JSON.stringify([base, up, side])); expect([up.n - base, side.n - base]).toEqual([1, 0]); expect(up.text).toMatch(/Cracker.{0,14}\+1 die/); expect(side.text).not.toMatch(/Cracker/);
    const hack = async name => { await fresh(); const d = await open(page, act(id, 'rollHackingAction'), /Hacking Action/); await d.locator('#ha-name').fill(name); await go(d, 'confirm'); return card(page, new RegExp(`Last Red: ${name}`)); }; const h = await hack('Access'), other_ = await hack('Decrypt'); console.log('ZHACK', h.slice(0, 200), '|', other_.slice(0, 200)); const n = s => Number(s.match(/(\d+) dice/)[1]); expect(n(h) - n(other_)).toBe(1); expect(h).toMatch(/Cracker.{0,14}\+1 die/);
    await unflaw(); await page.waitForFunction(i => !game.actors.get(i).items.some(x => x.type === 'edgeflaw'), id); await flaw('choker', 'Control'); expect([(await systemTest('control')).n - base, (await systemTest('access')).n - base]).toEqual([-1, 0]);
    const bk = await ic('Black', 'Black IC (Lethal)'), power = async () => Number((await attacked(bk)).out.match(/Lethal black IC: (\d+)[LMSD]/)[1]); await set({ 'system.orthodoxDeck.hardening': 1 }); const soft = await power(); await flaw('natural-hardening'); await cm(0); expect(await power()).toBe(soft - 1);
  });

  test('cerebropathic IC picks a ticked implant, warns when none is ticked, and leaves it to the GM with none at all (Matrix p.107)', async () => {
    const cer = await ic('Cerebro', 'Cerebropathic Black IC', { rating: 5 }); await gm.evaluate(i => game.actors.get(i).createEmbeddedDocuments('Item', [['Dermal Plating', 'Bodyware', false], ['Datajack', 'Matrixware', true], ['Wired Reflexes', 'Bodyware', true]].map(([name, cyberwareCategory, neurological]) => ({ name, type: 'cyberware', system: { cyberwareCategory, neurological } }))), id); await gm.waitForTimeout(400);
    await gm.evaluate(i => { const a = game.actors.get(i); return a.updateEmbeddedDocuments('Item', a.items.filter(x => x.type === 'cyberware').map(x => ({ _id: x.id, 'system.neurological': x.name !== 'Dermal Plating' }))); }, id);
    const shot = async () => { await dice(5); await cm(0); await attacked(cer, { atk: 5 }); await press(cardLoc(gm, /IC Attack Result/).locator('.sr-orthoic-cond-btn').last()); const d = box(gm, /last shot at/); await d.waitFor(); await d.locator('#oic-tn').fill('5'); await d.locator('#oic-dice').fill('2'); await table(5); await go(d); const c = await card(gm, /🧠 Cerebropathic IC — /), b = await cardLoc(gm, /🧠 Cerebropathic IC — /).locator('button').allInnerTexts(); await table(null); return [c, b.map(flat)]; };
    const [t, b] = await shot(); console.log('ZTICKED', t, b); expect(t).toMatch(/an implant 2/); expect(t).toMatch(/picked among the 2 ticked as such/); expect(b.join()).toMatch(/implant Stress: (Datajack|Wired Reflexes) \+2/); expect(b.join()).not.toMatch(/Dermal/);
    await gm.evaluate(i => { const a = game.actors.get(i); return a.updateEmbeddedDocuments('Item', a.items.filter(x => x.type === 'cyberware').map(x => ({ _id: x.id, 'system.neurological': false }))); }, id); const [none] = await shot(); expect(none).toMatch(/⚠ .*has no implant ticked as wired into the nervous system.*picked among all 3/);
    await gm.evaluate(i => { const a = game.actors.get(i); return a.deleteEmbeddedDocuments('Item', a.items.filter(x => x.type === 'cyberware').map(x => x.id)); }, id); const [bare, no] = await shot(); console.log('ZBARE', bare, no); expect(no.join()).not.toMatch(/implant/); expect(bare).toMatch(/no cyberware or bioware to take the implant points: the GM decides/);
  });

  test('a Scorched decker gets no Willpower Test against psychotropic IC (SRComp p.29, Matrix pp.107-109)', async () => {
    const psy = await ic('Psycho', 'Psychotropic Black IC', { rating: 5 }); await dice(5); const free = await attacked(psy, { atk: 5 }); expect(free.out).toMatch(/Willpower Test vs psychotropic IC/); expect(free.out).not.toMatch(/Scorched/);
    await flaw('scorched'); await cm(0); const s = await attacked(psy, { atk: 5 }); console.log('ZSCORCH', s.out.slice(-600)); expect(s.out).toMatch(/is Scorched: no Willpower Test/); expect(s.out).toMatch(/⚖ Offer the matching Edge or Flaw/); expect(s.out).toMatch(/🧠 Roll the Willpower Test anyway \(GM\)/); expect(s.out).not.toMatch(/Red: Willpower Test/);
    const anyway = p => cardLoc(p, /IC Attack Result/).locator('.sr-orthoic-cond-btn', { hasText: /anyway/ }); await expect(anyway(page)).toBeDisabled(); await press(anyway(gm)); const d = box(gm, /Willpower vs psychotropic/); await d.waitFor(); await d.locator('#oic-lvl').selectOption('L'); await d.locator('#oic-cold').check(); await go(d); const r = await card(gm, /🧠 Psychotropic IC — /); console.log('ZANYWAY', r); expect(r).toMatch(/Scorched \(SRComp p\.29\): the test does not count.*implants its effect/); expect(r).toMatch(/no monthly Willpower shrug-off/);
  });

  test('the interface: each effect a line on the Initiative card, ticks that stay, the attribute window, and who hears a search (Matrix pp.18-20, 129-131)', async () => {
    const tab = async p => { await p.evaluate(i => { const s = game.actors.get(i).sheet; s._activeTab = 'matrix'; return s.render({ force: true }); }, id); await p.waitForTimeout(500); return p.locator('.application.sheet.actor:not(.ic)').last(); }, tick = async key => { await press((await tab(page)).locator(`[data-action="toggleAsist"][data-key="${key}"]`)); await page.waitForTimeout(700); };
    const init = async () => { await fresh(); await fireAndForget(gm, `await game.actors.get('${id}').rollInitiative({});`); return card(gm, /Orthodox Matrix Init/); };
    await tick('pureDNI'); await tick('realityFilter'); const both = await init(); console.log('ZLINES', both); expect(both).toMatch(/Pure DNI: Intelligence 6 as Matrix Reaction \(Matrix p\.18\).*Response Increase 1: \+2, \+1D6.*Pure DNI on hot ASIST: \+2, \+1D6.*Reality filter: \+2, \+1D6/);
    await page.evaluate(i => game.actors.get(i).sheet.close(), id); await page.waitForTimeout(500); let sh = await tab(page); await expect(sh.locator('[data-key="pureDNI"]')).toBeChecked(); await expect(sh.locator('[data-key="realityFilter"]')).toBeChecked(); await tick('pureDNI'); await tick('realityFilter'); await tick('trodes'); expect(await init()).toMatch(/Trodes: Reaction halved to 3, at most 2D6/); await tick('trodes');
    await gm.evaluate(i => game.actors.get(i).createEmbeddedDocuments('Item', [{ name: 'ICCM Biofeedback Filter', type: 'gear', system: {} }, { name: 'Trodes', type: 'gear', system: {} }]), id); await page.waitForTimeout(500); sh = await tab(page); const ticks = () => page.evaluate(i => Object.fromEntries([...game.actors.get(i).sheet.element.querySelectorAll('[data-action="toggleAsist"]')].map(b => [b.dataset.key, b.checked])), id); const pre = await ticks(); console.log('ZPRE', JSON.stringify(pre)); const on = ['iccm', 'trodes'].filter(x => pre[x]); expect(on.length).toBeGreaterThan(0); for (const x of on) await tick(x); await page.evaluate(i => game.actors.get(i).sheet.close(), id); await page.waitForTimeout(400); await tab(page); const now = await ticks(); for (const x of on) expect(now[x], x).toBe(false);
    await page.evaluate(i => { const s = game.actors.get(i).sheet; s._activeTab = 'attributes'; return s.render({ force: true }); }, id); await page.evaluate(i => game.actors.get(i).sheet.element.querySelector('[data-action="rollAttr"][data-attr="quickness"]').click(), id); const d = page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('#sr-attr') }).last(); await d.waitFor(); const read = () => d.locator('#sr-tn').inputValue(); expect(await read()).toBe('12'); expect(flat(await d.innerText())).toMatch(/RAS override \+8/); await d.locator('#sr-attr').selectOption('intelligence'); expect(await read()).toBe('4'); await d.locator('#sr-attr').selectOption('quickness'); expect(await read()).toBe('12'); await closeDialogs(page);
    const search = async () => { await fresh(); const w = await open(page, `game.sr3e.SR3EDataSearch.open(game.actors.get('${id}'))`, /Data search/); await w.locator('input[name="ds-area"][value="specific"]').check(); await w.locator('#ds-low').check(); await w.locator('#ds-dice').fill('4'); await go(w, 'roll'); return card(gm, /searches for data/); }; await dice(5); await search(); const b = cardLoc(gm, /searches for data/).locator('.sr-wrongparty-btn'); expect(await b.innerText()).toMatch(/1D6 vs TN 10/); await dice(6); await press(b); const boom = gm.locator(`${CHAT_LOG} .sr-explode-btn`).last(); await boom.waitFor({ state: 'attached' }); await dice(5); await press(boom); const wp = await card(gm, /👂 Wrong Party — /); console.log('ZWP', wp); expect(wp).toMatch(/1 success on 1D6 vs TN 10/); expect(await seen(page, /👂 Wrong Party — /)).toBe(0);
  });

  test('Browse Cyberdecks and Browse Programs: the box narrows, a row fills the sheet; a throw while jacked in shows the RAS override (SR3 p.223)', async () => {
    const tab = async () => { await page.evaluate(i => { const s = game.actors.get(i).sheet; s._activeTab = 'matrix'; return s.render({ force: true }); }, id); await page.waitForTimeout(500); };
    const browse = async (action, title, filter, q) => { await tab(); await page.evaluate(({ i, action }) => { game.actors.get(i).sheet.element.querySelector(`[data-action="${action}"]`).click(); }, { i: id, action }); const d = box(page, title); await d.waitFor();
      const shown = () => d.locator('.sk-row').evaluateAll(l => l.filter(x => x.style.display !== 'none').map(x => x.querySelector('span').textContent.trim())), all = await shown(); await d.locator(filter).fill(q || all[2].split(' ')[0]); const few = await shown();
      await d.locator(filter).press('Enter'); await page.waitForTimeout(300); expect(await d.isVisible(), 'Enter in the box does not close it').toBe(true);
      await d.locator('.sk-row').filter({ hasText: few[0] }).first().evaluate(e => e.click()); await press(d.locator('footer button').first()); await d.waitFor({ state: 'detached' }); return { all: all.length, few }; };
    const deck = await browse('addOrthodoxCyberdeck', /Browse Orthodox SR3 Cyberdecks/, '#odm-deck-filter', ''); await page.waitForTimeout(700); const mccp = await get('a.system.orthodoxDeck.mccp'); console.log('ZDECK', JSON.stringify(deck), mccp);
    expect(deck.few.length).toBeGreaterThan(0); expect(deck.few.length).toBeLessThan(deck.all); expect(mccp).toBeGreaterThan(0);
    const n = await get("a.items.filter(x => x.type === 'program').length"), prg = await browse('addOrthodoxProgram', /Browse Orthodox SR3 Programs/, '#odm-prog-filter', 'decrypt'); console.log('ZPROG', JSON.stringify(prg));
    expect(prg.few.length).toBeGreaterThan(0); expect(prg.few.length).toBeLessThan(prg.all); await expect.poll(() => get("a.items.filter(x => x.type === 'program').length")).toBe(n + 1); await page.evaluate(i => game.actors.get(i).sheet.close(), id);

    await gm.evaluate(async i => { const a = game.actors.get(i); await a.createEmbeddedDocuments('Item', [{ name: 'Throwing Weapons', type: 'skill', system: { rating: 5, linkedAttribute: 'strength' } }, { name: 'Test Knife', type: 'thrown', system: { damage: '(STR)L', quantity: 3, category: 'TK' } }]); await a.items.getName('Test Knife').update({ 'system.ready': true }); }, id);
    await page.waitForFunction(i => game.actors.get(i).items.getName('Test Knife')?.system.ready, id); await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'off'), SYSTEM);
    const read = async () => { await fresh(); await fireAndForget(page, `await game.actors.get('${id}').items.getName('Test Knife').rollWeapon();`); await selectTarget(page, '__TEST Last Blue'); const d = page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('#sr-tn') }).last(); await d.waitFor(); const out = [Number(await d.locator('#sr-tn').inputValue()), flat(await d.innerText())]; await closeDialogs(page); return out; };
    const vr = await read(); await set({ 'system.matrixUserMode': 'AR' }); await page.waitForTimeout(600); const ar = await read(); console.log('ZKNIFE', vr[0], ar[0], vr[1].slice(0, 700));
    expect(vr[1]).toMatch(/RAS override \+8/); expect(ar[1]).not.toMatch(/RAS override/); expect(vr[0] - ar[0]).toBe(8);
  });
});
