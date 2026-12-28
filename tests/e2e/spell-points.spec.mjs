/**
 * 📖 Learning a spell to the charge, and the creation Spell Points panel — LIVE-CHECKS.md §145 (SR3 pp.54-60, 97, 180, 190; TODO 229, 382).
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, fireAndForget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const MAGE = '__TEST Learner', CONJ = '__TEST Conjurer';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const box = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'willpower', category: 'Active' } });
const spell = (name, force) => ({ name, type: 'spell', system: { category: 'Combat', type: 'Mana', target: 'W', drain: '(DL)', range: 'LOS', duration: 'Instant', force } });
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 4 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };

test.describe('learning spells and Spell Points', () => {
  test.describe.configure({ timeout: 90_000 });
  let created = [], gm, page, other;
  test.beforeEach(async ({ janitor, player2, player3 }) => { gm = janitor.page; page = player2.page; other = player3.page; for (const p of [gm, page, other]) p.setDefaultTimeout(8_000); await closeDialogs(page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = []; });
  test.afterEach(async () => { await dice(null); await closeDialogs(page, gm); if (created.length) await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm); });
  const dice = face => Promise.all([gm, page].map(p => p.evaluate(f => { const A = game.sr3e.SR3EActor.prototype; globalThis.__trueWave ??= A._rollWave; A._rollWave = f ? function (...a) { const was = Math.random; Math.random = () => (f - 0.5) / 6; try { return globalThis.__trueWave.apply(this, a); } finally { Math.random = was; } } : globalThis.__trueWave; }, face)));
  const mk = async o => { const a = await createTestActor(gm, { ownerUserName: 'Player2', withToken: false, ...o }); created.push(a.id); return a.id; };
  const card = async re => { const c = page.locator(`${CHAT_LOG} .message`, { hasText: re }).last(); await c.waitFor({ state: 'attached' }); return flat(await c.innerText()); };
  const open = async (id, name) => { await fireAndForget(page, `const a = game.actors.get('${id}'); const { SR3ESpellLearning } = await import('/systems/The2ndChumming3e/scripts/SR3ESpellLearning.js'); await SR3ESpellLearning.open(a, a.items.getName('${name}'));`); const w = box(page, /Learn a spell/); await w.waitFor(); return w; };
  const change = (w, sel, v) => w.locator(sel).evaluate((e, v) => { e.value = v; for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); }, String(v));
  const state = (id, name) => gm.evaluate(({ id, name }) => { const a = game.actors.get(id); return { force: a.items.getName(name).system.force ?? null, karma: a.system.karma, nuyen: a.system.nuyen }; }, { id, name });

  test('Sorcery, then Magic Background, then the card that charges the Karma, and the GM\'s undo (SR3 pp.97, 180)', async () => {
    const id = await mk({ name: MAGE, system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic', karma: 10, nuyen: 5000 }, items: [sk('Sorcery', 5), sk('Magic Background', 4), spell('Manabolt', null), spell('Stunbolt', null)] }); const start = await state(id, 'Manabolt');
    let w = await open(id, 'Manabolt'); expect(await w.locator('#sp-bg').isChecked()).toBe(true); await change(w, '#sp-force', 3); await change(w, '#sp-how', 'formula'); const avail = await w.locator('#sp-avail').innerText(), place = w.locator('#sp-place'); console.log('ZPLACE', avail, '|', await place.innerText()); expect(avail).toMatch(/Availability \S+/); expect(await place.getAttribute('style')).toMatch(/amber/);
    await gm.evaluate(i => game.actors.get(i).createEmbeddedDocuments('Item', [{ name: 'Sorcery Library', type: 'gear', system: { rating: 3 } }]), id); await page.waitForFunction(i => game.actors.get(i).items.some(x => /Library/.test(x.name)), id); await change(w, '#sp-force', 3); expect(await place.getAttribute('style')).toMatch(/muted/);
    // TN 6: a five misses. The attempt wastes days, no Magic Background roll and no button.
    await change(w, '#sp-how', 'teacher'); await dice(5); await press(w.locator('button[data-action="roll"]')); const none = await card(/studies Manabolt/); console.log('ZNONE', none); expect(none).toMatch(/wastes .*days.*teacher still expects payment.*No Karma is spent/); expect(await page.locator(`${CHAT_LOG} .sr-learnspell-btn`).count()).toBe(0); expect(await page.locator(`${CHAT_LOG} .message`, { hasText: /complementary to learning/ }).count()).toBe(0); expect(await state(id, 'Manabolt')).toEqual(start);
    // Sixes at TN 6: five from Sorcery, two more from Magic Background's four.
    await clearChatAll(gm); w = await open(id, 'Manabolt'); await change(w, '#sp-force', 3); await change(w, '#sp-how', 'teacher'); await dice(6); await press(w.locator('button[data-action="roll"]')); const good = await card(/studies Manabolt/); console.log('ZGOOD', good); expect(good).toMatch(/7 successes \(2 from Magic Background\).*day.*not deducted.*charge 3 Karma/); expect(await state(id, 'Manabolt'), 'nothing is charged yet').toEqual(start);
    const btn = p => p.locator(`${CHAT_LOG} .sr-learnspell-btn`).last(); await expect(btn(other)).toBeDisabled();
    await gm.evaluate(i => game.actors.get(i).update({ 'system.karma': 1 }), id); await page.waitForFunction(i => game.actors.get(i).system.karma === 1, id); await press(btn(page)); await expect(page.locator('#notifications')).toContainText(/Not enough karma/); await expect(btn(page), 'still usable').toBeEnabled(); expect((await state(id, 'Manabolt')).force).toBe(start.force);
    await gm.evaluate(i => game.actors.get(i).update({ 'system.karma': 10 }), id); await page.waitForFunction(i => game.actors.get(i).system.karma === 10, id); await press(btn(page)); await expect.poll(() => state(id, 'Manabolt')).toEqual({ force: 3, karma: 7, nuyen: start.nuyen });
    // The ledger line and the GM's ↺.
    await gm.evaluate(i => game.actors.get(i).sheet.render({ force: true }), id); const undo = gm.locator(`[id$="Actor-${id}"] [data-action="undoKarmaSpend"]`).first(); await undo.waitFor({ state: 'attached' }); expect(await undo.evaluate(e => (e.closest('tr, li, .ledger-row') ?? e.parentElement).textContent)).toMatch(/Learned Manabolt at Force 3/); await press(undo); const sure = box(gm, /[Uu]ndo/); await gm.waitForTimeout(700); if (await sure.isVisible()) await press(sure.locator('footer button').first());
    await expect.poll(() => state(id, 'Manabolt')).toEqual({ force: start.force, karma: 10, nuyen: start.nuyen }); await gm.evaluate(i => game.actors.get(i).sheet.close(), id);
  });

  test('above TN 6 the sixes roll again before the result card (SR3 p.180)', async () => {
    const id = await mk({ name: MAGE, system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic', karma: 20 }, items: [sk('Sorcery', 2), spell('Manabolt', null)] });
    const w = await open(id, 'Manabolt'); await change(w, '#sp-force', 4); await dice(6); await press(w.locator('button[data-action="roll"]')); const boom = page.locator(`${CHAT_LOG} button`, { hasText: /💥/ }).last(); await boom.waitFor({ state: 'attached' }); expect(await page.locator(`${CHAT_LOG} .message`, { hasText: /studies Manabolt/ }).count()).toBe(0); await dice(3); await press(boom); const c = await card(/studies Manabolt/); console.log('ZBOOM', c); expect(c).toMatch(/2 successes.*charge 4 Karma/);
  });

  test('Spell Points: spells, a bonded focus, starting spirits, points bought; the warnings; a Conjurer has the panel (SR3 pp.54-60, 190)', async () => {
    const id = await mk({ name: MAGE, type: 'character', system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic' }, items: [spell('Manabolt', 5), { name: 'Power Focus [2]', type: 'gear', system: { rating: 2 } }] }); await gm.evaluate(i => game.actors.get(i).items.find(x => /Focus/.test(x.name)).setFlag('The2ndChumming3e', 'bonded', true), id);
    const show = i => page.evaluate(async i => { const s = game.actors.get(i).sheet; await s.close(); await s.render({ force: true }); }, i); const sheet = i => page.locator(`#${'SR3EActorSheet'}-Actor-${i}, [id$="Actor-${i}"]`).last(); const line = async i => flat(await sheet(i).evaluate(e => { const b = [...e.querySelectorAll('div')].filter(d => /Spell Points:/.test(d.textContent)).at(-1); return `${b?.textContent ?? ''} || ${[...e.querySelectorAll('.sr-alert--warn')].map(x => x.textContent).join(' ')}`; }));
    await show(id); const one = await line(id); console.log('ZSP', one); expect(one).toMatch(/Spell Points: \d+ \/ 25 \(spells 5 · foci [1-9]\d* · spirits 0\)/); const foci = Number(one.match(/foci (\d+)/)[1]);
    const on = (sel, v) => sheet(id).locator(sel).last().evaluate((e, v) => { if (typeof v === 'boolean') e.checked = v; else e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, v); const spirits = () => page.evaluate(i => game.actors.get(i).system.startingSpirits.map(s => [s.force, s.services]), id);
    await on('.sr-sp-focus', false); await expect.poll(() => line(id)).toMatch(/foci 0/); await on('.sr-sp-focus', true); await expect.poll(() => line(id)).toMatch(new RegExp(`foci ${foci} `));
    const add = async (f, s) => { const n = (await spirits()).length; await press(sheet(id).locator('.sr-sp-spirit-add')); await expect.poll(async () => (await spirits()).length).toBe(n + 1); await page.waitForTimeout(300); await on('.sr-sp-spirit[data-key="force"]', String(f)); await expect.poll(async () => (await spirits()).at(-1)[0]).toBe(f); await page.waitForTimeout(300); await on('.sr-sp-spirit[data-key="services"]', String(s)); await expect.poll(async () => (await spirits()).at(-1)[1]).toBe(s); await page.waitForTimeout(300); };
    await add(4, 4); await expect.poll(() => line(id)).toMatch(/spirits 12\)/); await show(id); expect(await spirits()).toEqual([[4, 4]]); expect(await line(id)).toMatch(/spirits 12\)/);
    await on('.sr-sp-spirit[data-key="services"]', '7'); await expect.poll(() => line(id)).toMatch(/more than 6 services/); await page.waitForTimeout(300); await on('.sr-sp-spirit[data-key="force"]', '7'); await expect.poll(() => line(id)).toMatch(/above Force 6/); for (let i = 0; i < 6; i++) await add(1, 1); const many = await line(id); console.log('ZMANY', many); expect(many).toMatch(/No more than 6 spirits/); expect(many).toMatch(/Spent \d+ of 25/);
    await on('[name="system.spellPointsBought"]', '3'); await expect.poll(() => line(id)).toMatch(/\/ 28 .*75,000¥, not deducted/);
    const c = await mk({ name: CONJ, type: 'character', system: { attributes, magicType: 'Conjurer', magicTradition: 'Hermetic' } }); await show(c); const cl = await line(c); console.log('ZCONJ', cl); expect(cl).toMatch(/Spell Points: 0 \/ 35/); await page.evaluate(a => a.forEach(i => game.actors.get(i)?.sheet.close()), [id, c]);
  });
});
