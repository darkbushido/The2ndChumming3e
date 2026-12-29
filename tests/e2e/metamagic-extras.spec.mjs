/**
 * The metamagic techniques at the table — LIVE-CHECKS.md §178 (MitS pp.72-79, 83, 89, 106-107, 133-134): centering, quickening (a tattoo too),
 * invoking, masking, cleansing, divining, sacrificing and shielding, from the player's own seat. Reflecting is in magic.spec.mjs.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST MM Mage', ADEPT = '__TEST MM Adept', PLAIN = '__TEST MM Plain Adept', FOE = '__TEST MM Foe';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating, category = '', linkedAttribute = 'willpower') => ({ name, type: 'skill', system: { rating, category, linkedAttribute } });
const tech = (...keys) => keys.map(k => { const [key, area = ''] = k.split(':'); return { key, area, via: 'grade', grade: 1 }; });
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 6 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const forceFaces = (page, faces, rest = 1) => page.evaluate(({ f, rest }) => { window.__faces = [...f, ...Array(80).fill(rest)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, { f: faces, rest });

test.describe('metamagic at the table', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [], combat = null, gmWas = null;
  test.beforeEach(async ({ janitor, player2 }) => {
    for (const p of [janitor.page, player2.page]) p.setDefaultTimeout(20_000);
    await closeDialogs(player2.page, janitor.page); await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = []; combat = null;
    gmWas = await janitor.page.evaluate(async s => { const w = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'off'); return w; }, SYSTEM);
  });
  test.afterEach(async ({ janitor, player2 }) => {
    for (const p of [janitor.page, player2.page]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; }).catch(() => {});
    await closeDialogs(player2.page, janitor.page);
    await janitor.page.evaluate(async ({ s, w, c }) => { await game.settings.set(s, 'gmApprovesTN', w); await game.combats.get(c)?.delete(); }, { s: SYSTEM, w: gmWas, c: combat });
    await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });
  const make = async (gm, o) => { const a = await createTestActor(gm, { ownerUserName: 'Player2', x: 1500, y: 1700, ...o, system: { attributes, ...o.system } }); created.push(a.id); return a.id; };
  const chat = page => page.locator(CHAT_LOG).evaluate(e => e.textContent.replace(/\s+/g, ' '));
  const card = async (page, re) => { const m = page.locator(`${CHAT_LOG} .message`, { hasText: re }).last(); await m.waitFor({ state: 'attached' }); return flat(await m.evaluate(e => e.textContent)); };
  const button = async (page, sel) => { const b = page.locator(`${CHAT_LOG} ${sel}`).last(); await b.waitFor({ state: 'attached' }); await press(b); };
  const init = async (page, id, key, title) => { await closeDialogs(page); await page.evaluate(async ({ id, key }) => { const s = game.actors.get(id).sheet; s._activeTab = 'magic'; await s.render({ force: true }); s.element.querySelector(`[data-sr-init="${key}"]`).click(); }, { id, key }); const w = titled(page, title); await w.waitFor(); return w; };
  const go = (w, a = 'go') => press(w.locator(`button[data-action="${a}"]`));
  const spy = p => p.evaluate(() => { if (!window.__w) { window.__w = []; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(m); return o.call(this, m, ...r); }; } return window.__w.splice(0).join(' | '); });

  test('an adept: a lapsed Boost centered against, and an Open Test (MitS p.74)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const items = [sk('Centering', 5), sk('Pistols', 4, 'Combat Skills', 'quickness'), sk('Athletics', 6, 'Physical Skills', 'body'), sk('Etiquette', 3, 'Social Skills', 'charisma')];
    const ad = await make(gm, { name: ADEPT, system: { magicType: 'Adept', initiateGrade: 1, metamagic: tech('centering', 'centering:ranged') }, items });
    const plain = await make(gm, { name: PLAIN, x: 1600, system: { magicType: 'Adept' }, items: [sk('Athletics', 6, 'Physical Skills', 'body')] });
    combat = await gm.evaluate(async ids => { const c = await Combat.create({ scene: game.scenes.active.id }); await c.createEmbeddedDocuments('Combatant', ids.map((a, i) => { const t = game.scenes.active.tokens.find(x => x.actorId === a); return { actorId: a, tokenId: t.id, sceneId: game.scenes.active.id, initiative: 9 - i }; })); await c.activate(); await c.startCombat(); return c.id; }, [ad, plain]);
    await gm.waitForTimeout(1500);
    await gm.evaluate(async ids => { for (const i of ids) await game.actors.get(i).update({ 'system.attributeBoost.body': { level: 2, turns: 1 } }); }, [ad, plain]);
    await clearChatAll(gm); await gm.evaluate(async c => { await game.combats.get(c).nextRound(); }, combat);
    await button(page, '.sr-center-power-btn').catch(async e => { console.log('LAPSE', await chat(gm)); throw e; }); const text = await chat(gm); console.log('LAPSE', text); expect(text).toMatch(/__TEST MM Adept may center against this Drain first/); expect(text).toMatch(/Center against the Drain \(Centering 5, TN \d+\).*Resist it without centering/);
    const plainCard = await card(gm, /__TEST MM Plain Adept.*(Resist Drain|Drain Resist)|Drain.*__TEST MM Plain Adept/); console.log('PLAIN', plainCard.slice(0, 200)); expect(await gm.locator(`${CHAT_LOG} .sr-center-power-btn`).count(), 'only the one who knows Centering').toBe(1);
    const w = titled(page, /Centering/); await w.waitFor(); const tn = Number(text.match(/Centering 5, TN (\d+)/)[1]); expect(flat(await w.innerText())).toMatch(new RegExp(`TN ${tn}\\b`)); await forceFaces(page, [5, 5, 5, 5, 1]); await go(w); const d = await card(page, /🧘 Centering: \d+ success/); console.log('BOOSTDRAIN', d); expect(d).toMatch(/Centering: 4 successes — every 2 add 1/);

    await clearChatAll(gm); const o = await init(page, ad, 'opentest', /Open Test/); const t = flat(await o.innerText()); console.log('OPEN', t); expect(t).toMatch(/half his Centering dice, rounded up/); expect(t).toMatch(/\+3 dice/); expect(t).toMatch(/Pistols.*Athletics|Athletics.*Pistols/); expect(t).not.toMatch(/Etiquette/);
    await o.locator('#sr-ot-skill').selectOption({ label: 'Pistols (4)' }); await expect(o.locator('#sr-ot-pool')).toHaveValue('4'); await go(o); const r = await card(page, /Open Test \(Pistols/); console.log('OPENCARD', r); expect(r).toMatch(/4 skill dice \+ 3 from Centering \(half of 5, rounded up\) = 7:/); const nums = r.match(/= 7: ([\d, ]+)/)[1].split(',').map(Number); expect(nums).toHaveLength(7); expect(r).toContain(`Result: ${Math.max(...nums)}`);
  });

  const magician = gm => make(gm, { name: MAGE, system: { magicType: 'Full Magician', magicTradition: 'Hermetic', karma: 60, initiateGrade: 4, metamagic: tech('centering', 'quickening', 'invoking', 'masking', 'sacrificing', 'tattoo', 'cleansing', 'divining') },
    items: [sk('Sorcery', 6), sk('Conjuring', 6), sk('Centering', 5), sk('Enchanting', 5), sk('Tattooing', 4), sk('Divining', 4), sk('Aura Reading', 4, '', 'intelligence'),
      { name: 'Armor', type: 'spell', system: { category: 'Manipulation', type: 'Physical', target: '4', drain: '(F/2)M', range: 'LOS', duration: 'Sustained', force: 6 } }, { name: 'Manabolt', type: 'spell', system: { category: 'Combat', type: 'Mana', target: 'W', drain: '(DL+1)', range: 'LOS', duration: 'Instant', force: 9 } }] });
  /** Cast Armor on oneself, centering for `use`; every other window takes its default. Returns the Centering window's words. */
  const cast = async (page, id, use, force = 4) => { await clearChatAll(page).catch(() => {}); await closeDialogs(page); await fireAndForget(page, `await game.actors.get('${id}').items.getName('Armor').rollSpell();`); const c = titled(page, /Cast Armor/); await c.waitFor(); await c.locator('#spell-force').fill(String(force)); await press(c.getByRole('button', { name: /^next$/i })); await selectTarget(page, MAGE);
    const cen = titled(page, /— Centering/), willing = titled(page, /willing targets\?/i), pool = titled(page, /Spell Pool/i); for (let i = 0; i < 80 && !(await cen.isVisible()); i++) { if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 2000 }).catch(() => {}); else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(250); }
    await cen.waitFor(); const said = flat(await cen.innerText()); await cen.locator(`input[value="${use}"]`).evaluate(e => { e.checked = true; }); await forceFaces(page, [5, 5, 5, 5, 1], 5); await go(cen); return said; };

  test('centering a cast three ways; quickened as a tattoo, its second Drain, and an astral barrier (MitS pp.73, 77-78, 83)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const id = await magician(gm);
    let s = await cast(page, id, 'success'); console.log('CENTER', s); expect(s).toMatch(/one benefit per Combat Phase/); await card(page, /4 Centering successes ?\+2 successes, if the test rolls any/).catch(async e => { console.log('CHAT', await chat(page)); throw e; });
    await clearChatAll(gm); await gm.evaluate(i => game.actors.get(i).update({ 'system.wounds.stun.value': 3 }), id); await page.waitForFunction(i => game.actors.get(i).system.wounds.stun.value === 3, id);
    s = await cast(page, id, 'penalty'); console.log('PENALTY', s); await expect.poll(() => chat(page)).toMatch(/centered −\d/); console.log('PENALTYCHAT', (await chat(page)).slice(0, 500));
    await gm.evaluate(i => game.actors.get(i).update({ 'system.wounds.stun.value': 0 }), id); await page.waitForFunction(i => game.actors.get(i).system.wounds.stun.value === 0, id); await clearChatAll(gm);
    await cast(page, id, 'drain'); await card(page, /4 Centering successes ?\+2 on Drain resistance/); await button(page, '.sr-sustain-btn'); const held = () => page.evaluate(i => game.actors.get(i).system.sustainedSpells.map(e => [e.name, e.force, e.castCentering, e.quickened, e.quickenedTattoo]), id); await expect.poll(held).toEqual([['Armor', 4, 4, 0, false]]);
    await button(page, '.sr-drain-btn'); expect(await card(page, /🧘 Centering: 4 successes/)).toBeTruthy();

    await page.evaluate(async i => { const x = game.actors.get(i).sheet; x._activeTab = 'magic'; await x.render({ force: true }); x.element.querySelector('[data-action="sustainQuicken"]').click(); }, id);
    const q = titled(page, /Quicken Armor/); await q.waitFor(); const said = flat(await q.innerText()); console.log('QUICKEN', said); expect(said).toMatch(/Sorcery 6 \+ grade 4/); expect(said).toMatch(/Karma to pay \(4-8; you have 60\)/); expect(said).toMatch(/4 Centering successes from the cast go to the second Drain test/); expect(await q.locator('#sr-q-cast').inputValue()).toBe('6'); expect(await q.locator('#sr-q-dice').inputValue()).toBe('10');
    await q.locator('#sr-q-karma').fill('5'); await q.locator('#sr-q-cast').fill('4'); await q.locator('#sr-q-tattoo').evaluate(e => { e.checked = true; }); await clearChatAll(gm); await forceFaces(page, [5, 5]); await go(q); expect(await card(page, /Sustain it for/)).toMatch(/Sustain it for 5 Combat Turns \(2 successes\)/);
    await button(page, '.sr-quicken-pay-btn'); await expect.poll(held).toEqual([['Armor', 4, 4, 5, true]]); expect(await gm.evaluate(i => game.actors.get(i).system.karma, id)).toBe(55); const paid = await card(page, /is quickened/); console.log('PAID', paid); expect(paid).toMatch(/5 Karma paid — dispel Force 10 \(a tattoo/); await button(page, '.sr-drain-btn'); console.log('DRAIN2', await card(page, /🧘 Centering: 4 successes/));
    const row = () => page.evaluate(i => game.actors.get(i).sheet.element.querySelector('.tab[data-tab="magic"]').textContent.replace(/\s+/g, ' '), id); await expect.poll(row).toMatch(/✦ 5K ?🖋/);

    for (const [mine, bar, re] of [[[5, 5, 5, 1, 1], [5, 1, 1, 1], /passes through/], [[5, 1, 1, 1, 1], [5, 1, 1, 1], /destroyed \(a tie goes to the barrier\)/]]) { await clearChatAll(gm); await page.evaluate(i => game.actors.get(i).sheet.element.querySelector('[data-action="quickenBarrier"]').click(), id); const b = titled(page, /at an astral barrier/); await b.waitFor(); await b.locator('#sr-qb-force').fill('4'); await forceFaces(page, [...mine, ...bar]); await go(b);
      const r = page.locator(`${CHAT_LOG} .message`, { hasText: /at a Force 4 barrier/ }); for (let i = 0; i < 20 && !(await r.count()); i++) { for (const x of await page.locator(`${CHAT_LOG} .sr-corner-submit-btn:not([disabled])`).all()) await press(x).catch(() => {}); await page.waitForTimeout(500); } console.log('BARRIER', (await chat(page)).slice(-500)); expect(await card(page, /at a Force 4 barrier/)).toMatch(re); }
  });

  test('great forms, tattoo inks, a sacrifice, a masking ward, cleansing and divining (MitS pp.74-78, 89, 106-107, 133-134)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const id = await magician(gm); await make(gm, { name: FOE, type: 'npc', ownerUserName: null, x: 1700, system: { magicType: 'Full Magician', initiateGrade: 1 } });
    // Summoning offers the great form; the points, the bonus and the perks.
    await fireAndForget(page, `await game.sr3e.SR3ESpiritSummoning.openSummonDialog(game.actors.get('${id}'), 'fire_elemental');`); let w = titled(page, /Summon Spirit/i); await w.waitFor(); await w.locator('#sr3e-spirit-force').fill('4'); await forceFaces(page, [5, 5, 5], 1); await press(w.getByRole('button', { name: /^summon$/i }));
    const inv = page.locator(`${CHAT_LOG} .sr-invoke-btn`).last(); for (let i = 0; i < 60 && !(await inv.count()); i++) { const cen = titled(page, /— Centering/); if (await cen.isVisible()) await go(cen, 'no').catch(() => {}); await page.waitForTimeout(300); } await inv.waitFor({ state: 'attached' }); await press(inv);
    w = titled(page, /great form bonus/); await w.waitFor(); expect(flat(await w.innerText())).toMatch(/2 points \(grade 4 ÷ 2\).*Armor \+1 and Body \+1 cost 1 each, Reach \+1 costs 2/); await w.locator('#sr-gf-reach').fill('1'); await forceFaces(page, [5, 5]); await go(w); let t = await card(page, /The great form answers/); console.log('GREAT', t); expect(t).toMatch(/Reach \+1/); expect(t).toMatch(/uses its powers on 4 targets at once/); expect(t).toMatch(/radius 4 m/); expect(t).toMatch(/second Drain \(Force 4\)/);
    const none = await page.evaluate(i => ['watcher', 'ally', 'ancestor'].map(k => game.sr3e.SR3EMetamagic.invokeButton(game.actors.get(i), { spiritTypeKey: k, spiritLabel: k, force: 2 })), id); for (const n of none) { expect(n).toMatch(/No great form/); expect(n).not.toMatch(/<button/); }

    // The inks and the tattoo.
    await clearChatAll(gm); w = await init(page, id, 'tattoo', /Tattoo quickening/); await w.locator('#sr-tt-force').fill('6'); t = flat(await w.locator('#sr-tt-note').innerText()); console.log('INKS', t); expect(t).toMatch(/3 units of herbal.*TN 3, base 10 days/); expect(t).toMatch(/3,600 cm²/); expect(t).toMatch(/36 days/); await forceFaces(page, [5, 5]); await go(w); expect(await card(page, /inks for a Force 6 spell/)).toMatch(/Inks ready in 5 days \(10 ÷ 2\)/);
    for (const [faces, rest, re] of [[[5, 5, 5], 1, /12 days of work \(36 ÷ 3/], [[2, 2], 2, /72 days of work/], [[], 1, /All 1s: the tattoo is ruined/]]) { await clearChatAll(gm); w = await init(page, id, 'tattoo', /Tattoo quickening/); await w.locator('#sr-tt-force').fill('6'); await w.locator('#sr-tt-step').selectOption('draw'); await expect(w.locator('#sr-tt-dice')).toHaveValue('4'); await forceFaces(page, faces, rest); await go(w); expect(await card(page, /the tattoo for a Force 6 spell/)).toMatch(re); }

    // A donor's blood: Force 9, four boxes, then the death too.
    w = await init(page, id, 'sacrifice', /Sacrificing/); await w.locator('#sr-sc-spell').selectOption({ label: 'Armor' }); await expect(w.locator('#sr-sc-level-row')).toBeHidden(); await w.locator('#sr-sc-spell').selectOption({ label: 'Manabolt' }); await expect(w.locator('#sr-sc-level-row')).toBeVisible();
    for (const [kill, eff, phys] of [[false, 5, /Stun/], [true, 2, /Stun/]]) { await clearChatAll(gm); w = await init(page, id, 'sacrifice', /Sacrificing/); await w.locator('#sr-sc-spell').selectOption({ label: 'Manabolt' }); await w.locator('#sr-sc-force').fill('9'); await w.locator('#sr-sc-boxes').fill('4'); if (kill) await w.locator('#sr-sc-kill').evaluate(e => { e.checked = true; }); await go(w); t = await card(page, /sacrifices for Manabolt/); console.log('BLOOD', t); expect(t).toMatch(new RegExp(`Resist Drain as Force ${eff}`)); await button(page, '.sr-sacrifice-btn'); t = await card(page, /Resist Drain\s+Drain:/); console.log('BLOODDRAIN', t); expect(t).toMatch(phys); expect(t, 'Moderate chosen, one level up').toMatch(/Drain: S Stun/); }

    // Masks: a ward's, a person's with more Force on him than his grade hides, and the way in from Assensing.
    await clearChatAll(gm); const see = async (o, faces) => { await clearChatAll(gm); w = await init(page, id, 'pierce', /See through masking/); for (const [k, v] of Object.entries(o)) await (typeof v === 'object' ? w.locator(k).selectOption({ label: v.label }) : w.locator(k).fill(v)); await forceFaces(page, faces); await go(w); };
    await gm.evaluate(async n => { const a = game.actors.getName(n); await a.update({ 'system.sustainedSpells': [{ id: 's1', name: 'Armor', force: 4 }], 'system.metamagic': [{ key: 'masking', area: '', via: 'grade', grade: 1 }] }); }, FOE);
    await gm.evaluate(i => game.actors.get(i).update({ 'system.initiateGrade': 1 }), id); await page.waitForFunction(i => game.actors.get(i).system.initiateGrade === 1, id);
    await see({ '#sr-m-ward': '5', '#sr-m-wgrade': '4' }, [5, 5, 4, 4]); t = await card(page, /and the masking ward \(Force 5\)/); console.log('WARD', t); expect(t).toMatch(/2 successes; 3 needed/); expect(t).toMatch(/stays hidden/); await see({ '#sr-m-ward': '5', '#sr-m-wgrade': '4' }, [5, 5, 5]); expect(await card(page, /and the masking ward \(Force 5\)/)).toMatch(/3 successes; 3 needed.*is seen/);
    await see({ '#sr-m-viewer': { label: `${MAGE} (grade 1)` }, '#sr-m-target': { label: `${FOE} (grade 1)` } }, []); t = await card(page, /MM Mage vs __TEST MM Foe/); console.log('MASK', t); expect(t).toMatch(/Force 4 of foci and spells; a grade 1 mask hides 1\. They show on the astral unless a deliberate masking test/);
    await clearChatAll(gm); await fireAndForget(page, `await game.sr3e.SR3EActor._postAssensingResult(3, 4, '${MAGE}', { actorId: '${id}' });`); await button(page, '.sr-pierce-btn'); w = titled(page, /See through masking/); await w.waitFor(); await expect(w.locator('#sr-m-viewer'), 'the one who assensed').toHaveValue(id); await closeDialogs(page);

    // Cleansing a count of 1; divining goes to the GM alone.
    await clearChatAll(gm); w = await init(page, id, 'cleanse', /Cleansing/); await forceFaces(page, [5, 5, 5, 5, 5, 5]); await go(w); t = await card(page, /Background count 1 →/); console.log('CLEANSE', t); expect(t).toMatch(/Background count 1 → 0/); expect(t).toMatch(/Resist Drain/); await button(page, '.sr-drain-btn'); await page.locator(`${CHAT_LOG} .sr-drain-tn`).last().waitFor({ state: 'attached' });
    await clearChatAll(gm); w = await init(page, id, 'divine', /Divining/); await go(w); t = await card(gm, /divines \(TN/); console.log('DIVINE', t); expect(t).toMatch(/4 dice:/); await page.waitForTimeout(600); expect(await chat(page), 'the GM\'s alone').not.toMatch(/divines \(TN/);
  });

  test('Sacrificing: Physical Drain above Magic, and what learning it warns of (MitS pp.133-134)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page, id = await magician(gm);
    let w = await init(page, id, 'sacrifice', /Sacrificing/); await w.locator('#sr-sc-spell').selectOption({ label: 'Manabolt' }); await w.locator('#sr-sc-force').fill('9'); await w.locator('#sr-sc-boxes').fill('2'); await go(w);
    expect(await card(page, /sacrifices for Manabolt/)).toMatch(/Resist Drain as Force 7/); await button(page, '.sr-sacrifice-btn');
    const d = await card(page, /Resist Drain\s+Drain:/); console.log('ZPHYS', d); expect(d, 'Force 7 is above Magic 6').toMatch(/Drain: S Phys/i);

    await page.evaluate(i => game.actors.get(i).update({ 'system.metamagic': game.actors.get(i).system.metamagic.filter(m => !/sacrific/i.test(JSON.stringify(m))) }), id);
    const NEVER = /a self-initiate can never learn Sacrificing/, GROUP = /cannot be learned without a group that knows it/;
    for (const [teacher, group, yes, no] of [['spirit', false, NEVER, GROUP], ['quest', false, NEVER, GROUP], ['teacher', false, GROUP, NEVER], ['teacher', true, null, /Sacrificing/]]) {
      w = await init(page, id, 'tests', /./); await w.locator('#it-test').selectOption('learn'); await w.locator('#it-tech').selectOption('sacrificing');
      const opts = await w.locator('#it-teacher option').evaluateAll(o => o.map(x => x.value)); await w.locator('#it-teacher').selectOption(opts.includes(teacher) ? teacher : opts.find(o => !['spirit', 'quest'].includes(o)));
      await w.locator('#it-group').evaluate((e, v) => { e.checked = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, group);
      await spy(page); await clearChatAll(gm); await go(w, 'ok'); await page.locator(`${CHAT_LOG} .message`).first().waitFor({ state: 'attached' }); const said = await spy(page); console.log('ZLEARN', teacher, group, said);
      if (yes) expect(said).toMatch(yes); expect(said).not.toMatch(no);
    }
  });

  test('shielding: declared for a friend, a spell at them is harder (MitS p.79)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const id = await make(gm, { name: MAGE, system: { magicType: 'Full Magician', initiateGrade: 2, metamagic: tech('shielding') }, items: [sk('Sorcery', 6)] });
    const foe = await make(gm, { name: FOE, type: 'npc', ownerUserName: null, x: 1700, items: [sk('Sorcery', 6), { name: 'Manabolt', type: 'spell', system: { category: 'Combat', type: 'Mana', target: 'W', drain: '(DL+1)', range: 'LOS', duration: 'Instant', force: 4 } }] });
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'always'), SYSTEM); await spy(page);
    await fireAndForget(page, `await game.sr3e.SR3EActor.promptSpellDefenseFor(game.actors.get('${id}'));`); const d = titled(page, /Declare Spell Defense/i); await d.waitFor(); expect(flat(await d.innerText())).toMatch(/Shielding up to 2 subjects in line of sight/); await d.locator('#sh-sor').fill('4'); await d.locator('.sr-target-row', { hasText: MAGE }).locator('.sh-subject').evaluate(e => { e.checked = true; }); await press(d.getByRole('button', { name: /^commit$/i }));
    await expect.poll(() => gm.evaluate(i => game.actors.get(i).system.shieldingDice, id)).toBe(4); const plus = await gm.evaluate(i => game.sr3e.SR3EActor.shieldingOn(i).tn, id); console.log('SHIELD', plus); expect(plus).toBeGreaterThan(0);
    await fireAndForget(gm, `await game.actors.get('${foe}').items.getName('Manabolt').rollSpell();`); const c = titled(gm, /Cast Manabolt/); await c.waitFor(); await press(c.getByRole('button', { name: /^next$/i })); await selectTarget(gm, MAGE);
    const tn = titled(gm, /^GM — /), pool = titled(gm, /Spell Pool/i), willing = titled(gm, /willing targets\?/i); for (let i = 0; i < 60 && !(await tn.isVisible()); i++) { if (await willing.isVisible()) await willing.getByRole('button', { name: /^cast$/i }).click({ timeout: 2000 }).catch(() => {}); else if (await pool.isVisible()) await pool.getByRole('button', { name: /confirm/i }).click({ timeout: 2000 }).catch(() => {}); await gm.waitForTimeout(250); }
    const said = flat(await tn.innerText()); console.log('TNWINDOW', said.slice(0, 500)); expect(said).toMatch(new RegExp(`shielding \\+${plus} is already in it`)); expect(await tn.locator('#sr-gm-tn').inputValue(), 'Willpower 5 and the shield').toBe(String(5 + plus));
  });
});
