/**
 * A Wu Fa and the spirits of the elements — LIVE-CHECKS.md §§220, 223, 161 (MitS pp.18-19, 105-106; M&M p.109): the Magic tab, the cast and the
 * Summon window's warnings, a sylph from the window to the sunrise, contesting it, the generator round trip, and a drug user's Magic Loss card.
 */
import { readFileSync } from 'node:fs';
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const WUFA = '__TEST Wu Fa', HERM = '__TEST Element Hermetic', SHAM = '__TEST Element Shaman';
const base = JSON.parse(readFileSync(new URL('../fixtures/nullsheen-full-export.json', import.meta.url), 'utf8'));
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating, category = '', linkedAttribute = 'willpower') => ({ name, type: 'skill', system: { rating, category, linkedAttribute } });
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 6 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const forceFaces = (page, faces, rest = 1) => page.evaluate(({ f, rest }) => { window.__faces = [...f, ...Array(80).fill(rest)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, { f: faces, rest });

test.describe('Wu Fa and spirits of the elements', () => {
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
  const go = (w, a = 'go') => press(w.locator(`button[data-action="${a}"]`));
  const spy = p => p.evaluate(() => { if (!window.__w) { window.__w = []; const o = ui.notifications.warn; ui.notifications.warn = function (m, ...r) { window.__w.push(m); return o.call(this, m, ...r); }; } return window.__w.splice(0).join(' | '); });
  const spell = (name, category) => ({ name, type: 'spell', system: { category, type: 'Mana', target: '4', drain: '(F/2)M', range: 'LOS', duration: 'Instant' } });
  const magician = (gm, name, magicType, magicTradition, more = {}) => make(gm, { name, system: { magicType, magicTradition, karma: 20, ...more }, items: [sk('Sorcery', 5), sk('Conjuring', 6), { name: 'A spirit', type: 'summoning', system: { spiritType: 'fire_elemental' } }, spell('Shape Air', 'Manipulation'), spell('Manabolt', 'Combat')] });
  const tab = async (page, id) => { await page.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'magic'; await s.render({ force: true }); }, id); };
  const el = (page, id, sel) => page.evaluate(([i, sel]) => { const e = game.actors.get(i).sheet.element.querySelector(sel); return e ? { display: e.style.display, text: e.textContent.replace(/\s+/g, ' ') } : null; }, [id, sel]);
  const set = (page, id, sel, v) => page.evaluate(([i, sel, v]) => { const e = game.actors.get(i).sheet.element.querySelector(sel); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, sel, v]);
  const magicText = (page, id) => page.evaluate(i => game.actors.get(i).sheet.element.querySelector('.tab[data-tab="magic"]').textContent.replace(/\s+/g, ' '), id);
  const summon = async (page, id, type) => { await closeDialogs(page); await tab(page, id); await page.evaluate(i => game.actors.get(i).sheet.element.querySelector('[data-action="summonSpirit"]').click(), id); const w = titled(page, /Summon Spirit/); await w.waitFor(); if (type) await w.locator('#sr3e-spirit-type').evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, type); return w; };
  const seen = w => w.evaluate(e => Object.fromEntries(['wufa-warn', 'element-note', 'element-warn', 'prep', 'ritual-row'].map(k => { const x = e.querySelector(`#sr3e-${k}`); return [k, x.style.display === 'none' ? '' : x.textContent.replace(/\s+/g, ' ').trim()]; })));

  test('the Magic tab, the cast, the Summon window, and a sylph until sunrise (MitS pp.19, 105-106)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page;
    const wu = await magician(gm, WUFA, 'Full Magician', 'Hermetic'), herm = await magician(gm, HERM, 'Full Magician', 'Hermetic'), sham = await magician(gm, SHAM, 'Full Magician', 'Shamanic'); await spy(page);
    await tab(page, wu); expect((await el(page, wu, '.sr-magic-stem-wrap')).display).toBe('none'); expect(await el(page, wu, '[name="system.magicTraditionName"]')).toBeTruthy();
    await set(page, wu, '#sr-magic-type', 'Wu Fa'); await expect.poll(() => gm.evaluate(i => game.actors.get(i).system.magicType, wu)).toBe('Wu Fa'); await expect.poll(async () => (await el(page, wu, '.sr-magic-stem-wrap')).display).toBe('flex'); console.log('STEMS', (await el(page, wu, '#sr-magic-stem')).text);
    const noStem = async () => { await fireAndForget(page, `await game.actors.get('${wu}').items.getName('Shape Air').rollSpell();`); await titled(page, /Cast Shape Air/).waitFor(); const said = await spy(page); await closeDialogs(page); return said; };
    expect(await noStem()).toMatch(/set the Stem on the Magic tab/);
    await set(page, wu, '#sr-magic-stem', 'Metal'); await expect.poll(() => gm.evaluate(i => game.actors.get(i).system.magicStem, wu)).toBe('Metal'); await expect.poll(() => magicText(page, wu)).toMatch(/Metal Wu Fa.*manipulation spells.*sylphs/);
    expect(await noStem(), 'its own category').not.toMatch(/wu fa/i);
    await fireAndForget(page, `await game.actors.get('${wu}').items.getName('Manabolt').rollSpell();`); await titled(page, /Cast Manabolt/).waitFor(); const wrong = await spy(page); console.log('WRONG', wrong); expect(wrong).toMatch(/Metal wu fa can only cast manipulation spells \(MitS p\.19\)/);

    let w = await summon(page, wu); expect(await w.locator('#sr3e-spirit-type').inputValue(), 'their own stem first').toBe('sylph'); let v = await seen(w); console.log('SYLPH', JSON.stringify(v)); expect(v['wufa-warn']).toBe(''); expect(v['element-warn']).toBe(''); expect(v['element-note']).toMatch(/no materials or circle/); expect(v.prep + v['ritual-row']).toBe('');
    w = await summon(page, wu, 'fire_elemental'); v = await seen(w); console.log('ELEMENTAL', JSON.stringify(v)); expect(v['wufa-warn']).toMatch(/conjures only sylphs/);
    w = await summon(page, herm, 'undine'); v = await seen(w); console.log('HERMETIC', JSON.stringify(v)); expect(v['wufa-warn']).toBe(''); expect(v['element-warn']).not.toBe(''); expect(await w.locator('#sr3e-drain-preview').innerText()).toMatch(/Drain: \w+ (Stun|Physical)/);
    w = await summon(page, sham, 'undine'); v = await seen(w); console.log('SHAMAN', JSON.stringify(v)); expect(v['element-warn']).toMatch(/learn/i); await closeDialogs(page); await tab(page, sham); const dom = await el(page, sham, '[name="system.domain"]'); console.log('DOMAINS', dom.text); for (const d of ['Wood', 'Flames', 'Ground', 'Winds', 'Waves']) expect(dom.text).toContain(d);

    // On the Wu Fa's turn: one Complex Action, then the spirit itself.
    combat = await gm.evaluate(async a => { const c = await Combat.create({ scene: game.scenes.active.id }); const t = game.scenes.active.tokens.find(x => x.actorId === a); await c.createEmbeddedDocuments('Combatant', [{ actorId: a, tokenId: t.id, sceneId: game.scenes.active.id, initiative: 20 }]); await c.activate(); await c.startCombat(); return c.id; }, wu); await gm.waitForTimeout(1500);
    const ledger = () => gm.evaluate(c => JSON.stringify(game.combats.get(c).combatants.contents[0].flags?.The2ndChumming3e ?? {}), combat); console.log('BEFORE', await ledger());
    await clearChatAll(gm); w = await summon(page, wu, 'sylph'); await w.locator('#sr3e-spirit-force').fill('4'); await forceFaces(page, [5, 5, 5, 1, 1, 1]); await go(w, 'confirm');
    await button(page, '.sr-summon-confirm-btn'); await expect.poll(() => gm.evaluate(() => game.actors.find(a => /^Sylph F4/.test(a.name))?.id ?? ''), { timeout: 20_000 }).not.toBe(''); const sid = await gm.evaluate(() => game.actors.find(a => /^Sylph F4/.test(a.name)).id); created.push(sid); console.log('AFTER', await ledger());
    const s = await gm.evaluate(i => { const a = game.actors.get(i), v = k => a.system.attributes[k].value ?? a.system.attributes[k].base; return { b: v('body'), q: v('quickness'), s: v('strength'), r: v('reaction'), img: a.img, own: a.testUserPermission(game.users.getName('Player2'), 'OWNER'), text: JSON.stringify([a.system, a.flags]) }; }, sid); console.log('SPIRIT', JSON.stringify([s.b, s.q, s.s, s.r, s.img])); expect([s.b, s.q, s.s, s.r]).toEqual([2, 7, 1, 6]); expect(s.own).toBe(true); expect(s.text).toMatch(/Psychokinesis/); expect(s.text).toMatch(/Vulnerability \(Earth\)/);
    const said = await card(page, /40 ?m/); console.log('SUMMONCARD', said); expect(said).toMatch(/winds/i); await tab(page, wu); await expect.poll(() => magicText(page, wu)).toMatch(/Sylph F4/); const btns = await page.evaluate(([a, i]) => [...game.actors.get(a).sheet.element.querySelectorAll(`[data-spirit-id="${i}"]`)].map(b => b.textContent.trim()), [wu, sid]); console.log('ROW', btns.join('|')); expect(btns.join('|')).toMatch(/Services/);
    await page.evaluate(([a, i]) => game.actors.get(a).sheet.element.querySelector(`[data-action="spiritServices"][data-spirit-id="${i}"]`).click(), [wu, sid]); const sv = titled(page, /a service \(|Services|Spirit/i); await sv.waitFor(); console.log('SERVICES', flat(await sv.innerText()).slice(0, 500)); await closeDialogs(page);

    // A hermetic mage contests it: said, and still rolled.
    await clearChatAll(gm); await spy(page); await fireAndForget(page, `await game.sr3e.SR3EControl.contest(game.actors.get('${herm}'), game.actors.get('${sid}'));`); await expect.poll(() => chat(page), { timeout: 20_000 }).toMatch(/Control of Sylph F4/); const c = await spy(page); console.log('CONTROL', c); expect(c).toMatch(/only a magician who can summon spirits of the elements.*rolled anyway/);
    await closeDialogs(page, gm); await fireAndForget(gm, 'await (await import("/systems/The2ndChumming3e/scripts/SR3EAstralDomains.js")).SR3EAstralDomains.openSunrise();'); const sun = titled(gm, /Sunrise \/ Sunset/); await sun.waitFor(); expect(await sun.innerText()).toMatch(/Sylph F4/);
    await sun.evaluate((e, i) => e.querySelectorAll('input[type=checkbox]').forEach(x => { x.checked = x.value === i; }), sid); await go(sun, 'confirm'); await expect.poll(() => gm.evaluate(i => !!game.actors.get(i), sid)).toBe(false); expect(await card(gm, /nature spirits vanish/)).toMatch(/Sylph F4/);
  });

  test('out to the generator and back; other traditions; a drug user at Body 1 (MitS p.19, SR3 p.160, M&M p.109)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const wu = await magician(gm, WUFA, 'Wu Fa', 'Hermetic', { magicStem: 'Wood' });
    await gm.evaluate(() => { window.__notes = []; if (!window.__spied) { window.__spied = true; for (const k of ['info', 'warn', 'error']) { const o = ui.notifications[k]; ui.notifications[k] = function (m, ...r) { window.__notes.push(`${k}: ${m}`); return o.call(this, m, ...r); }; } } });
    await gm.waitForFunction(() => game.macros.getName('Import Nullsheen 3e Character json')?.command.includes('_augment'), null, { timeout: 60_000 });
    const out = i => gm.evaluate(async i => { const { NullsheenExport } = await import('/systems/The2ndChumming3e/scripts/data/nullsheen-export.mjs'); return NullsheenExport.build(game.actors.get(i), { table: game.sr3e.SR3E.racialModifiers, vehicles: [] }).json; }, i);
    const bring = async json => { const had = await gm.evaluate(() => { window.__notes.length = 0; return game.actors.map(a => a.id); }); await fireAndForget(gm, 'await game.macros.getName(\'Import Nullsheen 3e Character json\').execute();'); const box = gm.locator('#sr3json'); await box.fill(JSON.stringify(json)); await gm.locator('.application.dialog').filter({ has: box }).getByRole('button', { name: /^import/i }).click();
      await gm.waitForFunction(() => window.__notes.some(n => /Imported "/.test(n)) || window.__notes.some(n => /^error/.test(n)), null, { timeout: 30_000 }); await gm.waitForTimeout(1500); console.log('NOTES', (await gm.evaluate(() => window.__notes)).join(' | ')); const id = await gm.evaluate(h => game.actors.find(a => !h.includes(a.id)).id, had); created.push(id); await closeDialogs(gm);
      return { id, notes: (await gm.evaluate(() => window.__notes.slice())).join(' | '), m: await gm.evaluate(i => { const s = game.actors.get(i).system; return [s.magicType, s.magicTradition, s.magicTraditionName, s.magicStem]; }, id) }; };
    const json = await out(wu); console.log('EXPORT', json.magicalChoice, JSON.stringify(json.magicalTradition)); expect(json.magicalChoice).toBe('Aspected'); expect(json.magicalTradition).toMatchObject({ name: 'WuFa', stem: 'Wood' });
    let back = await bring({ ...json, street_name: '__TEST Imported Wu Fa', name: '' }); console.log('BACK', JSON.stringify(back)); expect(back.m).toEqual(['Wu Fa', 'Hermetic', '', 'Wood']); expect(back.notes).not.toMatch(/no stem/);
    back = await bring({ ...json, street_name: '__TEST Imported Stemless', name: '', magicalTradition: { name: 'WuFa' } }); console.log('STEMLESS', back.notes); expect(back.notes.match(/no stem in the file/g) ?? []).toHaveLength(1);
    for (const [t, base2] of [['Aztec Magic', 'Shamanic'], ['Islamic Magic', 'Hermetic'], ['Witchcraft', '']]) { const r = await bring({ ...base, street_name: `__TEST Imported ${t}`, name: '', cyberware: [], bioware: [], gear: [], weapons: [], log: [], edges: [], flaws: [], contacts: [], powers: [], foci: [], spells: [], magical: true, adept: false, magicalChoice: 'Full Magician', magicalTradition: { name: t }, magicalTotem: false, attributes: { ...base.attributes, Magic: 6 } });
      console.log('TRADITION', t, JSON.stringify(r.m)); expect(r.m).toEqual(['Full Magician', base2, t, '']); expect((await out(r.id)).magicalTradition.name).toBe(t); if (base2 === 'Shamanic') { await gm.evaluate(i => game.actors.get(i).update({ 'system.magicTradition': 'Hermetic' }), r.id); expect((await out(r.id)).magicalTradition.name).toBe('Mage'); } }

    // A month of addiction at Body 1: Magic is at risk for the Awakened alone.
    const a1 = { ...attributes, body: { base: 1 } }; const user = await make(gm, { name: '__TEST Awakened User', withToken: false, system: { attributes: a1, magicType: 'Full Magician' } }), plain = await make(gm, { name: '__TEST Mundane User', withToken: false, system: { attributes: { ...a1, magic: { base: 0 } } } });
    for (const [id, n] of [[user, 'Awakened User'], [plain, 'Mundane User']]) { await clearChatAll(gm); await forceFaces(page, [1, 1, 1]); await page.evaluate(async i => { const { SR3EDrugs } = await import('/systems/The2ndChumming3e/scripts/SR3EDrugs.js'); await SR3EDrugs.postTest(game.actors.get(i), 'jazz', { kind: 'monthly', attr: 'body', tn: 5, type: 'P' }); }, id); await button(page, '.sr-drug-roll-btn');
      const c = await card(page, /Body is already 1/); console.log('MONTH', n, c); if (id === user) expect(c).toMatch(/drug abuse/i); else expect(c).not.toMatch(/drug abuse/i); }
  });
});
