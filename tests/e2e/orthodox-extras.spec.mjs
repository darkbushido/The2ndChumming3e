/**
 * TODO 441's Orthodox Matrix work in a live Orthodox world — LIVE-CHECKS.md §§246-249 and the worms: host shutdown, trigger steps, paydata,
 * data search, IC options, the decker's interface, black IC with an ICCM filter, worms. Needs `E2E_ORTHODOX=1` (foundry.mjs, orthodoxWorld).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, orthodoxWorld } from './foundry.mjs';

const DECKER = '__TEST Ortho Runner', MOD = "(await import('/systems/The2ndChumming3e/scripts/SR3EOrthoHost.js')).SR3EOrthoHost";
const flat = s => s.replace(/\s+/g, ' ').trim();
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const press = loc => loc.evaluate(e => e.click());
const skill = (name, rating, specialisations = []) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'intelligence', category: 'Active', specialisations } });

test.describe('Orthodox extras', () => {
  test.describe.configure({ timeout: 180_000 });
  orthodoxWorld(test);
  let created = [], host = null, id = null;

  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    test.skip(await gm.evaluate(s => game.settings.get(s, 'matrixRuleset'), SYSTEM) !== 'orthodox', 'run with E2E_ORTHODOX=1');
    for (const p of [gm, player2.page, player3.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm);
    host = await gm.evaluate(async () => (await Actor.create({ name: '__TEST Ortho Vault', type: 'host', ownership: { default: 1 }, system: {
      orthodoxSecurityCode: 'Green', orthodoxSecurityValue: 6, orthodoxSubsystems: { access: 5, control: 5, index: 4, files: 6, slave: 3 },
      triggerSteps: [{ tally: 5, event: 'Passive Alert' }, { tally: 12, event: 'Shutdown' }] } })).id);
    const a = await createTestActor(gm, { name: DECKER, ownerUserName: 'Player2', x: 1500, y: 1500, items: [skill('Computer', 6), skill('Cybercombat', 5), skill('Pistols', 4),
      { name: 'Attack', type: 'program', system: { category: 'attack', rating: 6, multiplier: 3 } }, { name: 'Datajack', type: 'cyberware', system: {} }],
    system: { attributes: { body: { base: 5 }, quickness: { base: 5 }, strength: { base: 4 }, charisma: { base: 4 }, intelligence: { base: 6 }, willpower: { base: 4 }, reaction: { base: 5 } },
      nuyen: 5000, matrixUserMode: 'VR-Hot', orthodoxDeck: { mccp: 6, bod: 5, evasion: 4, masking: 5, sensor: 4, hardening: 2, responseIncrease: 1 }, orthodoxRunState: { currentHostId: host, alertLevel: 'none' } } });
    id = a.id; created = [host, id];
    await player2.page.waitForFunction(i => !!game.actors.get(i), id);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    await closeDialogs(player2.page, player3.page, gm); if (created.length) await deleteActors(gm, created); created = []; await sweepTestActors(gm); await clearChatAll(gm);
  });
  const cardLoc = (page, re) => page.locator(`${CHAT_LOG} .message`, { hasText: re }).last();
  const card = async (page, re) => { const c = cardLoc(page, re); await c.waitFor({ state: 'attached' }); return flat(await c.innerText()); };
  const seen = (page, re) => page.locator(`${CHAT_LOG} .message`, { hasText: re }).count();
  const ic = async (gm, name, system = {}, more = {}) => { const i = await gm.evaluate(async ({ name, system, host }) => (await Actor.create({ name: `__TEST ${name}`, type: 'ic', system: { rating: 5, orthodoxIcType: 'Killer', orthodoxProactive: true, activeHostId: host, deployed: true, ...system } })).id, { name, system: { ...system, ...more }, host }); created.push(i); return i; };

  test('shutdown: the countdown, a decker told, the warning, the dump (Matrix p.112)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(i => game.actors.get(i).update({ 'system.orthodoxDeck.sensor': 20 }), id);
    await fireAndForget(gm, `await ${MOD}.openShutdownDialog(game.actors.get('${host}'));`);
    const d = box(gm, /Shut down/); await d.waitFor(); expect(flat(await d.innerText())).toMatch(/Rolled 3D6 \(Security Value 6 ÷ 2\)/);
    await d.locator('#sd-total').fill('3'); await d.locator('#sd-warn').fill('1'); await press(d.locator('button[data-action="start"]'));
    expect(await card(gm, /shutting down/)).toMatch(/Turns left: 3 of 3/); expect(await seen(page, /shutting down/), 'a player sees nothing').toBe(0);
    expect(await gm.evaluate(`(async () => ${MOD}.shutdownPanel(game.actors.get('${host}')))()`)).toMatch(/<strong>3<\/strong> of 3/);
    const first = cardLoc(gm, /Turns left: 3 of 3/).locator('.sr-shutdown-turn-btn'); await press(first);
    const tests = await card(gm, /Secret Sensor Tests \(GM only\)/); console.log('TESTS', tests); expect(tests).toMatch(/Sensor 20 dice vs \d+/); expect(tests).toMatch(/notices the shutdown/);
    await press(cardLoc(gm, /Secret Sensor Tests \(GM only\)/).locator('.sr-shutdown-tell-btn')); const told = await card(page, /notices something/); console.log('TOLD', told); expect(told).not.toMatch(/\d+ Combat Turn/);
    await gm.evaluate(`(async () => { await ${MOD}.advance({ hostId: '${host}', turn: 0 }); })()`); expect(await gm.evaluate(({ h, s }) => game.actors.get(h).getFlag(s, 'shutdown').elapsed, { h: host, s: SYSTEM }), 'a stale card does nothing').toBe(1);
    await press(cardLoc(gm, /Secret Sensor Tests \(GM only\)/).locator('.sr-shutdown-turn-btn')); expect(await card(page, /shutdown in progress/)).toMatch(/1 Combat Turn remain/);
    await press(cardLoc(gm, /Final warning: every user/).locator('.sr-shutdown-turn-btn')); await card(gm, /has shut down/);
    await press(cardLoc(gm, /has shut down/).locator('.sr-shutdown-dump-btn')); const dump = await card(gm, /[Dd]ump ?shock/); console.log('DUMP', dump.slice(0, 260));
    await expect.poll(() => gm.evaluate(i => game.actors.get(i).system.orthodoxRunState.currentHostId, id)).toBe('');
  });

  test('a tally past a step tells the GM alone; the alert button reaches the next System Test (SR3 pp.210-211)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const tnOf = async () => { await fireAndForget(page, `await game.actors.get('${id}').rollOrthodoxSystemTest();`); const d = box(page, /System Test/); await d.waitFor(); const r = flat(await d.innerText()); await press(d.locator('button[data-action="cancel"]')); await d.waitFor({ state: 'detached' }); return r; };
    await page.evaluate(i => game.actors.get(i).update({ 'system.orthodoxRunState.securityTally': 6 }), id);
    const c = await card(gm, /Trigger step passed/); console.log('STEP', c); expect(c).toMatch(/0 → 6/); expect(c).not.toMatch(/Shutdown/); expect(await seen(page, /Trigger step passed/)).toBe(0);
    await press(cardLoc(gm, /Trigger step passed/).locator('.sr-sheaf-alert-btn')); await page.waitForFunction(i => game.actors.get(i).system.orthodoxRunState.alertLevel === 'passive', id);
    const after = await tnOf(); console.log('ALERT', after); expect(after).toMatch(/Access \(Rating 5 \+2 alert\)/);
    await page.evaluate(i => game.actors.get(i).update({ 'system.orthodoxRunState.securityTally': 2 }), id); await page.waitForTimeout(800); expect(await seen(gm, /Trigger step passed/), 'lowering it is silent').toBe(1);
    await page.evaluate(i => game.actors.get(i).update({ 'system.orthodoxRunState.securityTally': 13 }), id); await expect(cardLoc(gm, /2 → 13/).locator('.sr-sheaf-shutdown-btn')).toBeAttached();
    await press(cardLoc(gm, /2 → 13/).locator('.sr-sheaf-shutdown-btn')); const d = box(gm, /Shut down/); await d.waitFor(); await press(d.locator('button[data-action="cancel"]'));
  });

  test('paydata is kept, a random sheaf ends in Shutdown, a Nasty Surprise goes to the notes (Matrix pp.50, 113-116)', async ({ janitor }) => {
    const gm = janitor.page, get = e => gm.evaluate(`(() => { const h = game.actors.get('${host}'); return ${e}; })()`);
    await fireAndForget(gm, `await ${MOD}.openPaydata(game.actors.get('${host}'));`); let d = box(gm, /: paydata/); await d.waitFor();
    await d.locator('#pd-held').fill('4'); await d.locator('#pd-days').fill('1'); const left = flat(await d.locator('#pd-left').innerText()); console.log('PAY', left); expect(left).toMatch(/3/); expect(left).toMatch(/15,000/);
    await d.locator('#pd-days').press('Enter'); await expect(d).toBeAttached(); await press(d.locator('button[data-action="keep"]')); await expect.poll(() => get(`!!h.getFlag('${SYSTEM}','paydata')`)).toBe(true);
    await fireAndForget(gm, `await ${MOD}.openSheaf(game.actors.get('${host}'));`); d = box(gm, /random security sheaf/); await d.waitFor(); await expect(d.locator('button[data-action="append"]')).toBeAttached();
    await d.locator('.sh-event').first().fill('Probe-4 (edited)'); await press(d.locator('button[data-action="replace"]')); await expect.poll(() => get('h.system.triggerSteps[0].event')).toBe('Probe-4 (edited)'); const last = await get('h.system.triggerSteps.at(-1).event'); console.log('SHEAF', last); expect(last).toMatch(/shutdown/i);
    await fireAndForget(gm, `await ${MOD}.openSurprise(game.actors.get('${host}'));`); d = box(gm, /Nasty Surprise/); await d.waitFor(); await press(d.locator('button[data-action="keep"]')); await expect.poll(() => get('h.system.notes')).toMatch(/Nasty Surprise: /);
  });

  test('data search: the TN follows the ticks, fees are paid once, the GM hears of the wrong party (Matrix pp.129-131)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page;
    await fireAndForget(page, `await game.sr3e.SR3EDataSearch.open(game.actors.get('${id}'));`); const d = box(page, /Data search/); await d.waitFor(); const out = async () => flat(await d.locator('#ds-out').innerText());
    const tn = async () => Number((await out()).match(/TN (\d+)/)[1]); const base = await tn();
    await d.locator('#ds-low').check(); expect(await tn()).toBe(base + 2); await d.locator('#ds-contact').check(); expect(await tn()).toBe(base); await d.locator('#ds-low').uncheck();
    await d.locator('input[name="ds-area"][value]').nth(1).check(); await expect(d.locator('#ds-general')).toBeHidden(); await d.locator('#ds-db').selectOption({ index: 1 }); console.log('DB', await d.locator('#ds-dbmod').inputValue()); await d.locator('input[name="ds-area"]').first().check();
    await d.locator('#ds-searches').fill('5'); expect(await out()).toMatch(/more searches than half Intelligence \(3\)/); await d.locator('#ds-searches').fill('1');
    await d.locator('input[name="ds-type"][value="standard"]').check(); await d.locator('#ds-mod').fill('-1'); await d.locator('#ds-dice').fill('12'); console.log('SEARCH', await out()); await press(d.locator('button[data-action="roll"]'));
    const c = await card(page, /searches for data/); console.log('RESULT', c.slice(0, 600)); expect(c).toMatch(/fees/);
    await expect(cardLoc(player3.page, /searches for data/).locator('.sr-search-pay-btn')).toBeDisabled(); await expect(cardLoc(page, /searches for data/).locator('[class*="wrong"]').first()).toBeDisabled();
    const pay = cardLoc(page, /searches for data/).locator('.sr-search-pay-btn'); const money = () => gm.evaluate(i => game.actors.get(i).system.nuyen, id); const before = await money();
    await press(pay); let w = page.locator('.application.dialog, dialog[open]').last(); await w.waitFor(); await press(w.locator('button[data-action="cancel"], button[data-action="no"]').first()); await w.waitFor({ state: 'detached' }); expect(await money()).toBe(before);
    await expect(pay).toBeEnabled(); await press(pay); w = page.locator('.application.dialog, dialog[open]').last(); await w.waitFor(); await press(w.locator('footer button').first()); await expect.poll(money).toBeLessThan(before);
    await expect(cardLoc(gm, /searches for data/).locator('.sr-search-pay-btn')).toBeDisabled();
  });

  test('IC options: armor, shield, cluster, expert, a trap (Matrix pp.83-87)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const plain = await ic(gm, 'Plain'), armor = await ic(gm, 'Armored', { orthodoxOptions: { armor: true } }), shield = await ic(gm, 'Shielded', { orthodoxOptions: { shield: true } }), party = await ic(gm, 'Party', { orthodoxOptions: { partySize: 3 } });
    const expert = await ic(gm, 'Expert', { orthodoxOptions: { expertOffense: 2 } }), bait = await ic(gm, 'Bait', { deployed: false, activeHostId: '' });
    await page.waitForFunction(i => !!game.actors.get(i), bait);
    await fireAndForget(page, `await game.actors.get('${id}').rollOrthodoxCybercombat();`); const d = box(page, /Cybercombat Attack/); await d.waitFor();
    const tn = async (i, tick) => { await d.locator('#occ-target').selectOption(i); if (tick) await d.locator(tick).check(); const v = Number(await d.locator('#occ-tn').inputValue()), n = await d.locator('#occ-note').innerText(); if (tick) await d.locator(tick).uncheck(); return [v, n]; };
    const p = await tn(plain), s = await tn(shield), sp = await tn(shield, '#occ-pen'), sc = await tn(shield, '#occ-chaser'), c = await tn(party), ca = await tn(party, '#occ-area'); console.log('TNS', JSON.stringify({ p, s, sp, sc, c, ca }));
    expect([s, sp, sc, c, ca].map(x => x[0] - p[0])).toEqual([2, 0, 4, 3, 0]);
    await d.locator('#occ-target').selectOption(armor); await press(d.locator('button[data-action="ok"]')); const a = await card(page, /attacks __TEST Armored/); console.log('ARMOR', a); expect(a).toMatch(/Armor/); expect(await cardLoc(page, /attacks __TEST Armored/).locator('.sr-occ-soak-tn').inputValue()).toBe('4');
    const window_ = async i => { await fireAndForget(gm, `await game.actors.get('${i}').rollOrthodoxICAttack();`); const w = box(gm, /Attack Decker/); await w.waitFor(); await w.locator('#icia-target').selectOption(id); const r = [await w.locator('#icia-atk-dice').inputValue(), Number(await w.locator('#icia-atk-tn').inputValue())]; await press(w.locator('button[data-action="cancel"]')); await w.waitFor({ state: 'detached' }); return r; };
    const wp = await window_(plain), we = await window_(expert), wc = await window_(party); console.log('WINDOWS', JSON.stringify({ wp, we, wc })); expect(wp[0]).toBe('6'); expect(we[0]).toBe('8'); expect(wc[1] - wp[1]).toBe(2);
    await gm.evaluate(async ({ plain, bait }) => { await game.actors.get(plain).update({ 'system.orthodoxOptions.trapLinks': [bait] }); await game.actors.get(plain).sheet.render({ force: true }); }, { plain, bait });
    await press(gm.locator('[data-action="toggleICMatrixCM"][data-box="10"]').first());
    await card(gm, /Trap — /); expect(await seen(page, /Trap — /)).toBe(0); await press(cardLoc(gm, /Trap — /).locator('.sr-orthoic-trap-btn')); await expect.poll(() => gm.evaluate(({ bait, host }) => { const x = game.actors.get(bait); return x.system.deployed && x.system.activeHostId === host; }, { bait, host })).toBe(true);
  });

  test('the decker\'s interface: Initiative, the RAS override, black IC with an ICCM filter (Matrix pp.18-21)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page;
    const init = async deck => { await clearChatAll(gm); await gm.evaluate(({ id, deck }) => game.actors.get(id).update({ 'system.orthodoxDeck': { pureDNI: false, realityFilter: false, trodes: false, iccm: false, noRas: false, ...deck } }), { id, deck });
      await fireAndForget(gm, `await game.actors.get('${id}').rollInitiative({});`); return card(gm, /Orthodox Matrix Init/); };
    const say = { none: await init({}), dni: await init({ pureDNI: true }), both: await init({ pureDNI: true, realityFilter: true }), trodes: await init({ trodes: true }) }; console.log('INIT', JSON.stringify(say));
    expect(say.none).toMatch(/ 7 base \+ 2d6/); expect(say.dni).toMatch(/ 10 base \+ 3d6/); expect(say.both).toMatch(/ 12 base \+ 4d6/); expect(say.trodes).toMatch(/ 3 base \+ 2d6/);
    const ras = await gm.evaluate(async i => { const a = game.actors.get(i), R = game.sr3e.SR3EOrthoAsist, r = k => R.ras(a, k).mod; await a.update({ 'system.orthodoxDeck.trodes': false }); const on = ['physical', 'perception', 'mental'].map(r); await a.update({ 'system.orthodoxDeck.noRas': true }); const off = ['physical', 'perception', 'mental'].map(r); await a.update({ 'system.orthodoxDeck.noRas': false }); return { on, off }; }, id); console.log('RAS', JSON.stringify(ras)); expect(ras.on).toEqual([8, 8, 0]); expect(ras.off[1]).toBe(8);
    await gm.evaluate(i => game.actors.get(i).update({ 'system.orthodoxDeck.iccm': true }), id);
    await gm.evaluate(h => game.actors.get(h).update({ 'system.orthodoxSecurityValue': 20 }), host);
    const black = await ic(gm, 'Black', { orthodoxIcType: 'Lethal Black IC' });
    await fireAndForget(gm, `await game.actors.get('${black}').rollOrthodoxICAttack();`); const w = box(gm, /Attack Decker/); await w.waitFor(); await w.locator('#icia-target').selectOption(id); await press(w.locator('button[data-action="ok"]'));
    const corner = (p, role) => p.locator(`${CHAT_LOG} [data-twocorner] .sr-corner-submit-btn[data-role="${role}"]`).last(); await corner(page, 'defender').waitFor({ state: 'attached' });
    await press(corner(gm, 'attacker')); await page.waitForTimeout(1200); await press(corner(page, 'defender'));
    const hit = await card(page, /black IC:/); console.log('BLACK', hit.slice(0, 700)); expect(hit).toMatch(/Resist the black IC \(Body\)/); expect(hit).toMatch(/Resist the black IC \(Willpower\)/);
    await expect(cardLoc(player3.page, /black IC:/).locator('.sr-ortho-jackout-btn')).toBeDisabled();
    const out = cardLoc(page, /black IC:/).locator('.sr-ortho-jackout-btn'); await expect(out).toBeEnabled(); await press(out); const j = box(page, /Jack out/); await j.waitFor(); const read = () => j.locator('#oj-tn').inputValue();
    await j.locator('#oj-down').uncheck(); expect(await read(), 'Rating 5 − 2').toBe('3'); await j.locator('#oj-down').check(); expect(await read()).toBe('5'); await press(j.locator('button[data-action="roll"]')); console.log('JACK', await card(page, /jack out .*Dice|success.*against TN|No successes against/i));
  });

  test('worms: a player\'s three entries, planting, infection the player never sees, the +2, cleaning (Matrix pp.92-94)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const open = async p => { await fireAndForget(p, `await game.sr3e.SR3EOrthoWorms.open(game.actors.get('${id}'));`); const d = box(p, /Worms/); await d.waitFor(); return d; };
    let d = await open(page); expect(await d.locator('#ow-mode option').count()).toBe(3); await d.locator('#ow-rating').fill('4'); await d.locator('#ow-target').fill('4'); console.log('PLANT', flat(await d.locator('#ow-out').innerText())); expect(await d.locator('#ow-tn').inputValue()).toBe('6'); expect(await d.locator('#ow-out').innerText()).toMatch(/4 successes/);
    await press(d.locator('button[data-action="go"]')); expect(await card(page, /infests a program/)).toMatch(/nfested/);
    d = await open(gm); expect(await d.locator('#ow-mode option').count()).toBe(6); await d.locator('#ow-mode').selectOption('infect'); await d.locator('#ow-type').selectOption('deathworm'); await d.locator('#ow-rating').fill('4'); expect([await d.locator('#ow-dice').inputValue(), await d.locator('#ow-tn').inputValue()]).toEqual(['4', '6']); expect(await d.locator('#ow-out').innerText()).toMatch(/3 successes/);
    await d.locator('#ow-dice').fill('40'); await press(d.locator('button[data-action="go"]')); await card(gm, /Infected: the worm/); expect(await seen(page, /Infected|eathworm/)).toBe(0);
    const tn = async () => { await fireAndForget(page, `await game.actors.get('${id}').rollOrthodoxCybercombat();`); const w = box(page, /Cybercombat Attack/); await w.waitFor(); const v = Number(await w.locator('#occ-tn').inputValue()); await press(w.locator('button[data-action="cancel"]')); await w.waitFor({ state: 'detached' }); return v; };
    await ic(gm, 'Target'); await page.waitForFunction(() => !!game.actors.getName('__TEST Target')); const before = await tn();
    await press(cardLoc(gm, /Infected: the worm/).locator('.sr-worm-record-btn')); await page.waitForFunction(i => game.actors.get(i).getFlag('The2ndChumming3e', 'orthoWorms')?.length === 1, id); expect(await tn()).toBe(before + 2);
    d = await open(page); await d.locator('#ow-mode').selectOption('remove'); await d.locator('#ow-rating').fill('4'); console.log('REMOVE', flat(await d.locator('#ow-out').innerText()), await d.locator('#ow-tn').inputValue()); expect(await d.locator('#ow-tn').inputValue()).toBe('10');
    await d.locator('#ow-tn').fill('2'); await d.locator('#ow-dice').fill('12'); await press(d.locator('button[data-action="go"]')); await card(page, /The worms are removed/); await press(cardLoc(gm, /cleaned the deck's MPCP/).locator('.sr-worm-clear-btn')); await expect.poll(() => gm.evaluate(i => game.actors.get(i).getFlag('The2ndChumming3e', 'orthoWorms').length, id)).toBe(0);
  });

  test('a tortoise is not hurt by dump shock, a crash or lethal black IC; a VR-Hot user is (SR3 p.208)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const mode = m => gm.evaluate(({ id, m }) => game.actors.get(id).update({ 'system.matrixUserMode': m, 'system.orthodoxMatrixCM.value': 0 }), { id, m });
    const shock = async m => { await mode(m); await clearChatAll(gm); await fireAndForget(gm, `await game.actors.get('${id}').rollDumpshock();`);
      const w = box(gm, /Dumpshock/); await w.waitFor(); await press(w.locator('button[data-action="confirm"]')); return card(gm, /Dumpshock —/); };
    expect(await shock('VR-Hot')).toMatch(/6M Stun.*Resist Dumpshock/);
    const safe = await shock('TRM'); expect(safe).toMatch(/cannot be hurt by black IC or dump shock/); expect(safe).not.toMatch(/Resist/);
    await clearChatAll(gm);
    await gm.evaluate(h => game.actors.get(h).update({ 'system.orthodoxSecurityValue': 20 }), host);
    const black = await ic(gm, 'Black', { orthodoxIcType: 'Lethal Black IC' });
    await fireAndForget(gm, `await game.actors.get('${black}').rollOrthodoxICAttack();`); const w = box(gm, /Attack Decker/); await w.waitFor(); await w.locator('#icia-target').selectOption(id); await press(w.locator('button[data-action="ok"]'));
    const corner = (p, role) => p.locator(`${CHAT_LOG} [data-twocorner] .sr-corner-submit-btn[data-role="${role}"]`).last(); await corner(page, 'defender').waitFor({ state: 'attached' });
    await press(corner(gm, 'attacker')); await page.waitForTimeout(1200); await press(corner(page, 'defender'));
    const hit = await card(page, /IC Attack Result/); console.log('TORTOISE', hit.slice(0, 600)); expect(hit).toMatch(/Only the icon takes this hit/); expect(hit).not.toMatch(/Resist the black IC/);
    // Nine boxes already: the hit's own button fills the monitor.
    await gm.evaluate(i => game.actors.get(i).update({ 'system.orthodoxMatrixCM.value': 9 }), id);
    const assign = cardLoc(gm, /IC Attack Result/).locator('button').filter({ hasText: /Matrix CM|box/i }).first(); await press(assign);
    const crash = await card(gm, /icon crashes/); console.log('CRASH', crash); expect(crash).toMatch(/cannot be hurt/); expect(crash).not.toMatch(/Resist Dumpshock|forcibly/);
  });
});
