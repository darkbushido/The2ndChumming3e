/**
 * Magical groups at the GM's seat — LIVE-CHECKS.md §174 (MitS pp.64-66): finding one, rolling one at random, its resources, dues and patron, joining with the
 * ledger's undo, and the calendar's monthly dues. The world's own groups, clock and due orders are put back or left waiting.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const SEEKER = '__TEST Group Seeker', PLAIN = '__TEST Group Mundane', PATRON = 'Ares Test Division', GROUP = '__TEST Circle';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating, category = '', linkedAttribute = 'willpower') => ({ name, type: 'skill', system: { rating, category, linkedAttribute } });
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 6 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };

test.describe('magical groups', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [], was = null;
  test.beforeEach(async ({ janitor }) => {
    const gm = janitor.page; gm.setDefaultTimeout(20_000); await closeDialogs(gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    was = await gm.evaluate(s => ({ time: game.time.worldTime, groups: game.settings.get(s, 'magicGroups') ?? [] }), SYSTEM);
  });
  test.afterEach(async ({ janitor }) => {
    const gm = janitor.page; await closeDialogs(gm);
    await gm.evaluate(async ({ s, was }) => { game.sr3e.SR3EMagicGroups.instance?.close(); await game.settings.set(s, 'magicGroups', was.groups); await game.time.advance(was.time - game.time.worldTime); }, { s: SYSTEM, was });
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });
  const card = async (page, re) => { const m = page.locator(`${CHAT_LOG} .message`, { hasText: re }).last(); await m.waitFor({ state: 'attached' }); return flat(await m.evaluate(e => e.textContent)); };
  const go = (w, a = 'ok') => press(w.locator(`button[data-action="${a}"]`));
  const change = (w, sel, v) => w.locator(sel).evaluate((e, v) => { if (typeof v === 'boolean') e.checked = v; else e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const groups = gm => gm.evaluate(s => game.settings.get(s, 'magicGroups'), SYSTEM);
  const act = (gm, name) => press(gm.locator(`#sr3e-magic-groups [data-act="${name}"]`).first());
  const onCard = (gm, name, a) => press(gm.locator('#sr3e-magic-groups [data-group]', { hasText: name }).locator(`[data-act="${a}"]`));
  const words = async (gm, name) => flat(await gm.locator('#sr3e-magic-groups [data-group]', { hasText: name }).innerText());

  test('finding, making, joining and paying a group (MitS pp.64-66)', async ({ janitor }) => {
    const gm = janitor.page; const make = async o => { const a = await createTestActor(gm, { ownerUserName: 'Player2', withToken: false, ...o }); created.push(a.id); return a.id; };
    const seeker = await make({ name: SEEKER, system: { attributes: { ...attributes, magic: { base: 5 } }, magicType: 'Full Magician', karma: 10, nuyen: 20000, wounds: { stun: { value: 6 } } }, items: [sk('Etiquette', 4, 'Social Skills', 'charisma'), sk('Sorcery', 5, 'Magical Skills')] });
    const plain = await make({ name: PLAIN, system: { attributes: { ...attributes, magic: { base: 0 } } }, items: [sk('Etiquette', 3, 'Social Skills', 'charisma')] });
    await gm.evaluate(async s => { await game.settings.set(s, 'magicGroups', []); game.sr3e.SR3EMagicGroups.open(); }, SYSTEM); await gm.locator('#sr3e-magic-groups').waitFor();

    const find = async () => { await act(gm, 'find'); const w = titled(gm, /Find a magical group/); await w.waitFor(); await change(w, '#f-who', seeker); return w; };
    let w = await find(); const said = async () => flat(await w.locator('#f-info').innerText()); console.log('FIND', await said()); expect(await w.locator('#f-dice').inputValue()).toBe('4'); expect(await said()).toMatch(/4 dice vs TN 7 \(12 − Magic 5/); await change(w, '#f-contacts', '2'); expect(await said()).toMatch(/TN 5/); await change(w, '#f-contacts', '9'); expect(await said()).toMatch(/TN 2\b/); await change(w, '#f-contacts', '2');
    await press(w.locator('#f-roll')); const rolled = await card(gm, /Etiquette \(Magical\)/); console.log('ROLLED', rolled); expect(rolled, 'six boxes of Stun change nothing').toMatch(/4 dice vs TN 5/); await change(w, '#f-who', plain); console.log('MUNDANE', await said()); expect(await said()).toMatch(/3 dice vs TN 10/); await change(w, '#f-contacts', '0'); expect(await said()).toMatch(/TN 12.*no Magic modifier/);
    const before = await gm.evaluate(() => game.messages.size); await go(w, 'cancel'); await expect(w).toBeHidden(); expect(await gm.evaluate(() => game.messages.size)).toBe(before);
    for (const [n, known, re] of [[4, false, /after 15 days/], [7, false, /after 9 days/], [0, false, /60 days wasted/], [3, true, /after 10 days.*base 30/]]) { w = await find(); await change(w, '#f-succ', String(n)); if (known) await change(w, '#f-known', true); await clearChatAll(gm); await go(w); const c = await card(gm, /looking for a magical group/); console.log('POST', n, c); expect(c).toMatch(re); } expect(await groups(gm)).toEqual([]);

    // Random: Cancel makes nothing, Save makes one, and the type's own stricture is always there.
    for (const [type, always, save] of [['dedicated', 'belief', false], ['conspiratorial', 'oath', true]]) { await act(gm, 'random'); w = titled(gm, /Random magical group/); await w.waitFor(); await change(w, '#r-type', type); await go(w); w = titled(gm, /New magical group/); await w.waitFor(); expect(await w.locator(`.g-str[value="${always}"]`).isChecked()).toBe(true);
      const got = [await w.locator('#g-others').inputValue(), await w.locator('#g-level').inputValue(), await w.locator('#g-patron').isChecked(), await w.locator('#g-notes').inputValue()]; console.log('RANDOM', type, JSON.stringify(got)); expect(+got[0]).toBeGreaterThan(1); expect(got[1]).not.toBe(''); expect(got[3]).toMatch(/Rolled \(MitS p\.66\): size .*restrictions: .*resources /); expect(got[2]).toBe(/patron D6 \d \(yes\)/.test(got[3])); await go(w, save ? 'ok' : 'cancel'); await expect(w).toBeHidden(); await expect.poll(async () => (await groups(gm)).length).toBe(save ? 1 : 0); }

    // Resources, dues and a patron.
    await act(gm, 'new'); w = titled(gm, /New magical group/); await w.waitFor(); await change(w, '#g-name', GROUP); await change(w, '#g-level', 'high'); await change(w, '#g-others', '10'); await go(w); await expect.poll(() => words(gm, GROUP).catch(() => '')).toMatch(/High resources · library\/lodge 1D6\+6 · materials −25% · dues 1,000¥/);
    const edit = async set => { await onCard(gm, GROUP, 'edit'); const e = titled(gm, /Edit — __TEST Circle/); await e.waitFor(); for (const [sel, v] of set) await change(e, sel, v); await go(e); await expect(e).toBeHidden(); };
    await edit([['#g-dues', '250']]); await expect.poll(() => words(gm, GROUP)).toMatch(/dues 250¥ \(set by hand\)/); await edit([['#g-dues', '0'], ['#g-patron', true], ['#g-ppays', true], ['#g-pname', PATRON], ['#g-pserv', 'one ritual a month']]); await expect.poll(() => words(gm, GROUP)).toMatch(/dues 0¥.*🏛 Patron: Ares Test Division \(picks up the resources\) — owed: one ritual a month/); console.log('CARD', await words(gm, GROUP));

    // Joining: with the patron no longer paying, the month's share at the door, three Karma, and both back with one ↺.
    await edit([['#g-ppays', false]]); await onCard(gm, GROUP, 'join'); w = titled(gm, /Join __TEST Circle/); await w.waitFor(); await change(w, '#j-who', seeker); console.log('JOIN', flat(await w.innerText()).slice(0, 400)); expect(flat(await w.innerText())).toMatch(/First month's dues \(1,?000¥\)/); await go(w, 'admit'); await card(gm, /joins __TEST Circle/);
    const purse = () => gm.evaluate(i => { const s = game.actors.get(i).system; return [s.karma, s.nuyen]; }, seeker); await expect.poll(purse).toEqual([7, 19000]); let g = (await groups(gm)).find(x => x.name === GROUP); const start = await gm.evaluate(() => game.time.worldTime); console.log('DUES', start, g.duesDueAt); expect(g.duesDueAt - start).toBeGreaterThan(27 * 86400); expect(g.duesDueAt - start).toBeLessThan(32 * 86400);
    await gm.evaluate(i => game.actors.get(i).update({ 'system.nuyen': 19500 }), seeker); await gm.evaluate(async i => { const x = game.actors.get(i).sheet; x._activeTab = 'ledger'; await x.render({ force: true }); }, seeker); await expect.poll(() => gm.evaluate(i => { const b = game.actors.get(i).sheet.element.querySelectorAll('[data-action="undoKarmaSpend"]'); b[0]?.click(); return new Set([...b].map(x => x.dataset.kind)).size; }, seeker)).toBe(1); w = titled(gm, /Undo — Joining/); await w.waitFor(); console.log('UNDO', flat(await w.innerText())); await go(w, 'undo'); await expect.poll(purse, { message: 'the 500¥ earned since stays' }).toEqual([10, 20500]); await gm.evaluate(i => game.actors.get(i).update({ 'system.nuyen': 20000 }), seeker);
    const tab = await gm.evaluate(async i => { const x = game.actors.get(i).sheet; x._activeTab = 'magic'; await x.render({ force: true }); return x.element.querySelector('.tab[data-tab="magic"]').textContent.replace(/\s+/g, ' '); }, seeker); const at = tab.indexOf(GROUP); console.log('TAB', tab.slice(at, at + 200)); expect(tab.slice(at, at + 300)).toMatch(/dues \d+¥.*High.*🏛/);

    // The calendar: only this group's row is answered; anything of the world's own stays waiting.
    const share = Math.ceil(10000 / 11); const due = async (months, tick) => { const t = Object.assign(titled(gm, /Due by /)); await gm.evaluate(n => { let x = game.time.worldTime; for (let i = 0; i < n; i++) x += 31 * 86400; game.sr3e.SR3ECalendar.setTime(x).catch(e => console.error(e)); }, months); await t.waitFor(); const text = flat(await t.innerText()); await t.evaluate((e, tick) => e.querySelectorAll('.sr-due-pick').forEach(c => { c.checked = tick && c.dataset.kind === 'groupdues'; }), tick); await go(t); await expect(t).toBeHidden(); await gm.waitForTimeout(800); await closeDialogs(gm); return text.slice(text.indexOf('🔮')); };
    let row = await due(1, false); console.log('ROW', row); expect(row).toMatch(/🔮 __TEST Circle — dues ¥910 × 1 month each/); expect(row).toMatch(/__TEST Group Seeker/); expect((await purse())[1], 'unticked: waiting').toBe(20000); expect((await groups(gm)).find(x => x.name === GROUP).duesDueAt).toBe(g.duesDueAt);
    row = await due(2, true); console.log('ROW3', row); expect(row).toMatch(/× 3 months each/); await expect.poll(async () => (await purse())[1]).toBe(20000 - 3 * share); const next = (await groups(gm)).find(x => x.name === GROUP).duesDueAt; expect(next).toBeGreaterThan(await gm.evaluate(() => game.time.worldTime) - 86400); await edit([['#g-duesat', '']]); expect((await groups(gm)).find(x => x.name === GROUP).duesDueAt).toBeNull();
  });
});
