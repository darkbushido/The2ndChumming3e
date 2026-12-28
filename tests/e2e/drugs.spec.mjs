/**
 * Drugs in play — TODO 124, LIVE-CHECKS.md §39.
 *
 * Player2 owns the users; Player3 is "a second player" who must not press their buttons; the janitor is the GM.
 * Doses go through the sheet's 💊 and the Substances block's own buttons; rolls through the cards' 🎲, with the
 * dice forced (karma-walks' trick) so a "0 successes" outcome is not left to chance.
 * Unit coverage: tests/drug-rules.test.mjs.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, clearChatAll } from './foundry.mjs';

const USER  = '__TEST Drug User';
const EDGER = '__TEST Drug Edger';
const JAZZ  = '__TEST Drug Jazz';
const PACK  = 'The2ndChumming3e.sr3e-mm-drugs';

const attrs = { attributes: {
  body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 },
  charisma: { base: 3 }, intelligence: { base: 4 }, willpower: { base: 3 } } };

/** Force the faces of every die `_rollWave` rolls on this page (see karma-walks.spec.mjs). */
const forceFaces = (page, faces) => page.evaluate(f => {
  window.__sr3eForced = [...f];
  if (!window.__sr3eRandom) {
    window.__sr3eRandom = Math.random;
    Math.random = function () {
      if (window.__sr3eForced?.length && (new Error().stack ?? '').includes('_rollWave')) {
        return (window.__sr3eForced.shift() - 1) / 6 + 0.01;
      }
      return window.__sr3eRandom.call(Math);
    };
  }
}, faces);
const unforce = page => page.evaluate(() => {
  if (window.__sr3eRandom) { Math.random = window.__sr3eRandom; delete window.__sr3eRandom; }
  delete window.__sr3eForced;
}).catch(() => {});

/** Ids of chat messages, in order. */
const msgIds = page => page.evaluate(() => game.messages.contents.map(m => m.id));
/** Wait for a message newer than `known` whose content contains `text`; returns its id. */
const waitMsg = (page, text, known = []) => page.waitForFunction(({ t, k }) =>
  game.messages.contents.findLast(m => !k.includes(m.id) && m.content.includes(t))?.id ?? null,
{ t: text, k: known }, { timeout: 20_000 }).then(h => h.jsonValue());
/** Click `sel` inside message `id` on this page's chat log. */
const clickIn = async (page, id, sel) => {
  const loc = page.locator(`#chat [data-message-id="${id}"] ${sel}`).last();
  await loc.waitFor({ state: 'attached', timeout: 15_000 });
  const state = await loc.evaluate(el => {
    if (el.disabled) return 'disabled';
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    return 'clicked';
  });
  if (state !== 'clicked') throw new Error(`${sel} in ${id}: ${state}`);
};
/** Press a Substances-block button (`data-op`) on the actor's open sheet. */
const sheetOp = async (page, name, op) => {
  await page.evaluate(n => game.actors.getName(n).sheet.render(true), name);
  const btn = page.locator(`.sr-drug-op[data-op="${op}"]`).first();
  await btn.waitFor({ state: 'attached', timeout: 15_000 });
  await btn.evaluate(el => el.click());
};
const take = async (page, name, drug) => {
  await page.evaluate(n => game.actors.getName(n).sheet.render(true), name);
  const row = page.locator(`[data-item-id] .sr-drug-take`).first();
  await row.waitFor({ state: 'attached', timeout: 15_000 });
  await page.evaluate(({ n, d }) => {
    const a = game.actors.getName(n);
    const id = a.items.getName(d).id;
    a.sheet.element.querySelector(`[data-item-id="${id}"] .sr-drug-take`).click();
  }, { n: name, d: drug });
};
const rec = (page, name, key = null) => page.evaluate(({ n, k }) => {
  const a = game.actors.getName(n);
  const subs = a.system.substances ?? {};
  const s = k ? subs[k] : Object.values(subs).find(Boolean);
  return { s: s ?? null, text: s ? game.sr3e.SR3EDrugs.ratingText(s) : null,
    rea: a.system.attributes.reaction.value, qui: a.system.attributes.quickness.value,
    initDice: a.system.derived.initiativeDice, woundMod: a.system.woundMod ?? 0,
    drugTN: game.sr3e.SR3EActor.drugTN(a), note: game.sr3e.SR3EActor.standingNote?.(a) ?? game.sr3e.SR3EActor.drugNote(a) };
}, { n: name, k: key });
const packItem = (page, name) => page.evaluate(async ({ p, n }) => {
  const pack = game.packs.get(p);
  const idx = await pack.getIndex();
  return (await pack.getDocument(idx.find(e => e.name === n)._id)).toObject();
}, { p: PACK, n: name });

test.describe('drugs — addiction, tolerance, withdrawal (TODO 124, §39)', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [];

  test.beforeEach(async ({ janitor }) => { await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = []; });
  test.afterEach(async ({ janitor, player2 }) => {
    await unforce(player2.page);
    await janitor.page.evaluate(() => { for (const w of foundry.applications.instances.values()) if (w.document?.name?.startsWith('__TEST')) w.close(); }).catch(() => {});
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
    await clearChatAll(janitor.page);
  });

  test('the M&M drug pack: one of each, no CS or Neurostun, Kamikaze 5P, CS/Tear Gas one Combat Turn', async ({ janitor }) => {
    const idx = await janitor.page.evaluate(async p => (await game.packs.get(p).getIndex()).map(e => e.name), PACK);
    for (const n of ['Jazz', 'Kamikaze', 'Psyche', 'Long Haul', 'ACTH', 'Anabolic Steroids']) {
      expect(idx.filter(x => x === n), `exactly one ${n}`).toHaveLength(1);
    }
    expect(idx).not.toContain('CS');
    expect(idx).not.toContain('Neurostun');
    expect((await packItem(janitor.page, 'Kamikaze')).system.addiction).toBe('5P');
    expect((await packItem(janitor.page, 'CS/Tear Gas')).system.speed).toBe('1 Combat Turn');
  });

  test('Cram: dose, addiction, crash, forced withdrawal, kicking, relapse; a second player is refused', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, p2 = player2.page, p3 = player3.page;
    const cram = await packItem(gm, 'Cram');
    const u = await createTestActor(gm, { name: USER, ownerUserName: 'Player2', withToken: false, system: attrs, items: [cram] });
    created.push(u.id);
    const before = await rec(gm, USER);

    // ── 💊 → a dose card and a Willpower (4) roll card with the UNAUGMENTED dice ──
    let known = await msgIds(p2);
    await take(p2, USER, 'Cram');
    const dose = await waitMsg(p2, 'takes Cram', known);
    const doseText = await p2.evaluate(id => game.messages.get(id).content, dose);
    expect(doseText).toContain('Dose 1');
    expect(doseText).toMatch(/\+1 Reaction, \+1 Initiative D6/);
    expect(doseText).toMatch(/12 − Body|12 - Body|Body/);
    const wil = await waitMsg(p2, 'Willpower (4)', known);
    expect(await p2.evaluate(id => game.messages.get(id).content, wil)).toContain('Unaugmented Willpower (3)');
    let r = await rec(gm, USER);
    expect(r.rea, 'Reaction +1 while it runs').toBe(before.rea + 1);
    expect(r.initDice, 'Initiative dice +1').toBe(before.initDice + 1);
    // The live chip on the Attributes tab names Cram.
    await p2.evaluate(n => game.actors.getName(n).sheet.render(true), USER);
    await expect.poll(() => p2.evaluate(() => [...document.querySelectorAll('.attr-live, [title]')]
      .some(e => /Cram/.test(e.getAttribute('title') ?? '')))).toBe(true);

    // GM may edit Dice/TN on the roll card; a player may not; a second player cannot roll it.
    expect(await gm.locator(`#chat [data-message-id="${wil}"] .sr-drug-tn`).evaluate(e => e.readOnly)).toBe(false);
    expect(await p2.locator(`#chat [data-message-id="${wil}"] .sr-drug-tn`).evaluate(e => e.readOnly)).toBe(true);
    await expect(p3.locator(`#chat [data-message-id="${wil}"] .sr-drug-roll-btn`)).toBeDisabled();

    // ── Roll it: 0 successes → ✔ Mark addicted → 5M• ──
    known = await msgIds(p2);
    await forceFaces(p2, [1, 2, 3]);
    await clickIn(p2, wil, '.sr-drug-roll-btn');
    const hooked = await waitMsg(p2, 'is hooked on Cram', known);
    await expect(p3.locator(`#chat [data-message-id="${hooked}"] .sr-drug-act-btn`), 'Player3 may not mark Player2\'s character').toBeDisabled();
    await clickIn(p2, hooked, '.sr-drug-act-btn');
    await expect.poll(async () => (await rec(gm, USER)).text).toBe('5M•');
    await p2.evaluate(n => game.actors.getName(n).sheet.render(true), USER);
    await expect.poll(() => p2.evaluate(() => document.querySelector('.sr-drug-hooked')?.textContent ?? '')).toContain('addicted');

    // ── ⏳ Wears off → crash card, Body (2) tolerance card; chip gone; Moderate Stun mods; ✔ Crash over ──
    known = await msgIds(p2);
    await sheetOp(p2, USER, 'wearOff');
    const crash = await waitMsg(p2, 'Cram wears off', known);
    expect(await p2.evaluate(id => game.messages.get(id).content, crash)).toMatch(/Moderate Stun/);
    await waitMsg(p2, 'Body (2)', known);
    r = await rec(gm, USER);
    expect(r.rea, 'the Reaction bonus is gone').toBe(before.rea);
    expect(r.woundMod, 'Moderate Stun modifiers while crashing, track empty').toBe(-2);
    await sheetOp(p2, USER, 'crashOver');
    await expect.poll(async () => (await rec(gm, USER)).woundMod).toBe(0);

    // ── ⛓ No fix → forced withdrawal +3, Drugs +3 on every TN, Moderate Stun; ⏭ a day lowers by 1 ──
    await sheetOp(p2, USER, 'forced');
    await expect.poll(async () => (await rec(gm, USER)).s?.withdrawal).toBe('forced');
    r = await rec(gm, USER);
    expect(r.drugTN).toBe(3);
    expect(r.note).toContain('Drugs +3');
    expect(r.woundMod, 'Moderate Stun with an empty track').toBe(-2);
    await sheetOp(p2, USER, 'day');
    // Forced withdrawal drops a point a day; back at the base rating the addiction ends (DrugRules.passDay).
    await expect.poll(async () => (await rec(gm, USER)).text).toBe('4M');
  });

  test('Cram: 🎲 Kick it → ✔ Begin withdrawal; a dose during withdrawal is a Relapse', async ({ janitor, player2 }) => {
    const gm = janitor.page, p2 = player2.page;
    const cram = await packItem(gm, 'Cram');
    const u = await createTestActor(gm, { name: USER, ownerUserName: 'Player2', withToken: false, system: attrs, items: [cram] });
    created.push(u.id);
    let known = await msgIds(p2);
    await take(p2, USER, 'Cram');
    const wil = await waitMsg(p2, 'Willpower (4)', known);
    await forceFaces(p2, [1, 1, 1]);
    await clickIn(p2, wil, '.sr-drug-roll-btn');
    const hooked = await waitMsg(p2, 'is hooked on Cram', known);
    await clickIn(p2, hooked, '.sr-drug-act-btn');
    await expect.poll(async () => (await rec(gm, USER)).text).toBe('5M•');
    await sheetOp(p2, USER, 'wearOff');
    await sheetOp(p2, USER, 'crashOver');

    // Kick it: Willpower vs current + 1 = 6.
    known = await msgIds(p2);
    await sheetOp(p2, USER, 'kick');
    const kick = await waitMsg(p2, 'Willpower (6)', known);
    await forceFaces(p2, [6, 1, 1]);   // a 6 meets TN 6 (no 💥 below TN 7) — one success
    await clickIn(p2, kick, '.sr-drug-roll-btn');
    const kicked = await waitMsg(p2, 'kicks Cram', known);
    expect(await p2.evaluate(id => game.messages.get(id).content, kicked)).toContain('Begin withdrawal');
    await clickIn(p2, kicked, '.sr-drug-act-btn');
    await expect.poll(async () => (await rec(gm, USER)).s?.withdrawal).toBe('withdrawal');
    expect((await rec(gm, USER)).drugTN).toBe(2);

    known = await msgIds(p2);
    await take(p2, USER, 'Cram');
    const relapse = await waitMsg(p2, 'takes Cram', known);
    expect(await p2.evaluate(id => game.messages.get(id).content, relapse)).toContain('Relapse');
    await expect.poll(async () => (await rec(gm, USER)).text).toBe('6M•');
  });

  test('Cram ×5: the fifth dose reaches the Edge and asks for Willpower (5)', async ({ janitor, player2 }) => {
    const gm = janitor.page, p2 = player2.page;
    const cram = await packItem(gm, 'Cram');
    const u = await createTestActor(gm, { name: EDGER, ownerUserName: 'Player2', withToken: false, system: attrs, items: [cram] });
    created.push(u.id);
    let known;
    for (let i = 1; i <= 5; i++) {
      known = await msgIds(p2);
      await take(p2, EDGER, 'Cram');
      await waitMsg(p2, `Dose ${i}`, known);
    }
    const fifth = await waitMsg(p2, 'Dose 5', known);
    expect(await p2.evaluate(id => game.messages.get(id).content, fifth)).toContain('Edge reached');
    await waitMsg(p2, 'Willpower (5)', known);
  });

  test('Jazz: Quickness +2 (Reaction with it); wearing off offers 🩸 Resist 8L Stun, armour does not apply', async ({ janitor, player2 }) => {
    const gm = janitor.page, p2 = player2.page;
    const jazz = await packItem(gm, 'Jazz');
    const u = await createTestActor(gm, { name: JAZZ, ownerUserName: 'Player2', withToken: false, system: attrs, items: [jazz] });
    created.push(u.id);
    const before = await rec(gm, JAZZ);
    await take(p2, JAZZ, 'Jazz');
    await expect.poll(async () => (await rec(gm, JAZZ)).qui).toBe(before.qui + 2);
    expect((await rec(gm, JAZZ)).rea, 'Reaction follows Quickness').toBe(before.rea + 1);
    const known = await msgIds(p2);
    await sheetOp(p2, JAZZ, 'wearOff');
    const off = await waitMsg(p2, 'Jazz wears off', known);
    await expect(p2.locator(`#chat [data-message-id="${off}"] .sr-drug-act-btn`)).toContainText('Resist 8L Stun');
    await clickIn(p2, off, '.sr-drug-act-btn');
    await waitMsg(p2, 'armour does not apply', known);
  });
});
