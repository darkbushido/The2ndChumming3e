/**
 * The tracker's turn order on three screens: every round through, an initiative changed mid-round and a latecomer — LIVE-CHECKS.md §227, §235.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, skipMovementPrompt } from './foundry.mjs';

const NAMES = ['__TEST Track Ann', '__TEST Track Bob', '__TEST Track Cy'];

test.describe('the tracker keeps its place', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [], combatId = null;

  test.beforeEach(async ({ janitor }) => {
    const page = janitor.page;
    await clearChatAll(page); await sweepTestActors(page);
    created = [];
    for (const [i, name] of NAMES.entries()) created.push(await createTestActor(page, { name, type: i === 2 ? 'npc' : 'character', ownerUserName: i === 2 ? undefined : `Player${i + 2}`,
      x: 1500 + i * 100, y: 1700, system: { attributes: { quickness: { base: 5 }, intelligence: { base: 5 } } } }));
    combatId = await page.evaluate(async ({ rows }) => {
      const sceneId = game.scenes.active.id, c = await Combat.create({ scene: sceneId, active: true });
      await c.createEmbeddedDocuments('Combatant', rows.map((r, i) => ({ actorId: r.id, tokenId: r.tokenId, sceneId, initiative: [25, 15, 8][i] })));
      await c.startCombat();
      return c.id;
    }, { rows: created });
  });

  test.afterEach(async ({ janitor, player2, player3 }) => {
    await closeDialogs(player2.page, player3.page, janitor.page);
    await janitor.page.evaluate(async id => { await game.combats.get(id)?.delete(); }, combatId);
    await deleteActors(janitor.page, created.map(c => c.id));
    await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  /** Who should act (the stored queue), and whose row each screen lights. */
  const slot = page => page.evaluate(id => { const c = game.combats.get(id), f = c.flags.The2ndChumming3e, s = f.queue[f.queueIndex]; return `${c.combatants.get(s.id).name.slice(13)}${s.pass}`; }, combatId);
  const lit = page => page.evaluate(id => { const c = game.combats.get(id);
    const rows = [...document.querySelectorAll('#combat .combatant.active, .combat-sidebar .combatant.active')].map(r => c.combatants.get(r.dataset.combatantId)?.name.slice(13));
    return [...new Set([c.combatant?.name.slice(13), ...rows])].join('/'); }, combatId);
  const agree = async pages => {
    const who = await slot(pages[0]);
    for (const p of pages) await expect.poll(() => lit(p), { timeout: 10_000 }).toBe(who.slice(0, -1));
    return who;
  };
  const next = page => page.evaluate(async id => { await game.combats.get(id).nextTurn(); }, combatId);
  const score = (page, name, n) => page.evaluate(async ({ id, name, n }) => { await game.combats.get(id).combatants.find(c => c.name === name).update({ initiative: n }); }, { id: combatId, name, n });

  test('four rounds: every slot once, in order, the same row lit on every screen', async ({ janitor, player2, player3 }) => {
    const pages = [janitor.page, player2.page, player3.page];
    for (let r = 1; r <= 4; r++) {
      const due = await janitor.page.evaluate(id => { const c = game.combats.get(id); return c.flags.The2ndChumming3e.queue.map(s => `${c.combatants.get(s.id).name.slice(13)}${s.pass}`); }, combatId);
      if (r === 1) expect(due).toEqual(['Ann1', 'Bob1', 'Cy1', 'Ann2', 'Bob2', 'Ann3']);
      const acted = [];
      for (let i = 0; i < due.length; i++) { acted.push(await agree(pages)); await next(janitor.page); }
      expect(acted, `round ${r}`).toEqual(due);
      await expect.poll(() => janitor.page.evaluate(id => game.combats.get(id).round, combatId), { timeout: 20_000 }).toBe(r + 1);
      await closeDialogs(...pages);
    }
  });

  test('ten rounds with the movement prompts coming up, Next Turn and Next Round mixed: every screen lights whose action it is', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, pages = [gm, player2.page, player3.page]; let asked = 0;
    const PROMPT = p => p.locator('.application.dialog, dialog[open]').filter({ has: p.locator('.window-title', { hasText: /Movement this Combat Turn/ }) });
    try {
      for (const p of pages) await skipMovementPrompt(p, false);
      const round = () => gm.evaluate(id => game.combats.get(id).round, combatId), acts = [], due = {};
      const queue = () => gm.evaluate(id => { const c = game.combats.get(id); return c.flags.The2ndChumming3e.queue.map(s => `${c.combatants.get(s.id).name.slice(13)}${s.pass}`); }, combatId);
      for (let guard = 0; guard < 70 && await round() <= 10; guard++) {
        const r = await round(), i = await gm.evaluate(id => game.combats.get(id).flags.The2ndChumming3e.queueIndex, combatId);
        await gm.waitForTimeout(350); due[r] ??= await queue();   // rolled afresh each round
        // The row is right while the prompt is up, and after it is answered.
        const who = await agree(pages); let open = 0;
        for (const p of pages) if (await PROMPT(p).count()) { open++; asked++; await PROMPT(p).first().locator('button[data-action="walk"], button[data-action="skip"]').first().evaluate(b => b.click()); }
        if (open) expect(await agree(pages), 'answering moves nothing').toBe(who);
        acts.push(`${r}:${who}`);
        if (r % 3 === 0 && i === 2) await gm.evaluate(id => game.combats.get(id).nextRound(), combatId); else await next(gm);
      }
      console.log('ZTEN', asked, acts.join(' ')); expect(await round()).toBe(11);
      expect(new Set(acts).size, 'no slot twice').toBe(acts.length);
      for (let r = 1; r <= 10; r++) expect(acts.filter(a => a.startsWith(`${r}:`)).map(a => a.split(':')[1]), `round ${r}`).toEqual(r % 3 === 0 ? due[r].slice(0, 3) : due[r]);
      expect(asked, 'the prompts did come up').toBeGreaterThan(10);
    } finally { for (const p of pages) await skipMovementPrompt(p); }
  });

  test('a score raised mid-round, and a latecomer: nobody acts twice and nobody is skipped', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, pages = [gm, player2.page, player3.page];
    await next(gm);
    expect(await agree(pages)).toBe('Bob1');
    await score(gm, NAMES[2], 30);
    await gm.waitForTimeout(1500);
    expect(await agree(pages), 'Bob is still acting').toBe('Bob1');
    // Dee joins and rolls while Bob acts.
    const dee = await createTestActor(gm, { name: '__TEST Track Dee', type: 'npc', x: 1800, y: 1700, system: { attributes: { quickness: { base: 6 }, intelligence: { base: 6 } } } });
    created.push(dee);
    await gm.evaluate(async ({ id, dee }) => {
      const c = game.combats.get(id);
      const [d] = await c.createEmbeddedDocuments('Combatant', [{ actorId: dee.id, tokenId: dee.tokenId, sceneId: game.scenes.active.id }]);
      await c.rollInitiative([d.id]);
    }, { id: combatId, dee });
    await closeDialogs(gm);
    expect(await agree(pages), 'and still').toBe('Bob1');
    const rest = [];
    for (let i = 0; i < 2; i++) { await next(gm); rest.push(await agree(pages)); }
    expect(rest.sort(), 'the two who have not acted this pass').toEqual(['Cy1', 'Dee1']);
    await next(gm);
    expect(await agree(pages), 'then pass 2').toMatch(/2$/);
  });

  test('IC triggered in pass 2 acts in pass 2, and from pass 1 the round after (MDF p.23)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, pages = [gm, player2.page, player3.page], IC = '__TEST Track Ice';
    for (let i = 0; i < 3; i++) await next(gm);
    expect(await agree(pages)).toBe('Ann2');
    const ice = await createTestActor(gm, { name: IC, type: 'npc', x: 1800, y: 1700, system: { attributes: { quickness: { base: 12 }, intelligence: { base: 12 } } } });
    created.push(ice);
    const mark = await gm.evaluate(async ({ id, ice }) => {
      const c = game.combats.get(id);
      const [d] = await c.createEmbeddedDocuments('Combatant', [{ actorId: ice.id, tokenId: ice.tokenId, sceneId: game.scenes.active.id }]);
      await game.sr3e.SR3EActor._rollICInitiativeWith(c, [d], -10);      // the Sheaf card's own figure for one pass gone by
      return c.combatants.get(d.id).initiative;
    }, { id: combatId, ice });
    await gm.waitForTimeout(1500);
    expect(await agree(pages), 'whoever is acting still is').toBe('Ann2');
    const left = () => gm.evaluate(id => { const c = game.combats.get(id), f = c.flags.The2ndChumming3e; return f.queue.slice(f.queueIndex).map(s => `${c.combatants.get(s.id).name.slice(13)}${s.pass}`); }, combatId);
    const ices = (await left()).filter(s => s.startsWith('Ice'));
    expect(ices[0], `Initiative ${mark}`).toBe('Ice2');
    expect(ices.length, 'one action, and one more a full 10').toBe(Math.ceil(mark / 10));
    for (let i = (await left()).length; i > 0; i--) { await agree(pages); await next(gm); }
    await expect.poll(() => gm.evaluate(id => game.combats.get(id).round, combatId), { timeout: 20_000 }).toBe(2);
    expect((await left()).filter(s => s.startsWith('Ice'))[0], 'a round of its own').toBe('Ice1');
  });

  test('begun with no scores, the dice typed in one fighter at a time: the highest goes first', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, pages = [gm, player2.page, player3.page];
    combatId = await gm.evaluate(async ({ old, rows }) => {
      await game.combats.get(old).delete();
      const sceneId = game.scenes.active.id, c = await Combat.create({ scene: sceneId, active: true });
      await c.createEmbeddedDocuments('Combatant', rows.map(r => ({ actorId: r.id, tokenId: r.tokenId, sceneId })));
      await c.startCombat();
      return c.id;
    }, { old: combatId, rows: created });
    for (const [n, v] of [[2, 8], [1, 15], [0, 25]]) { await score(gm, NAMES[n], v); await gm.waitForTimeout(1200); }
    expect(await agree(pages)).toBe('Ann1');
    await next(gm);
    expect(await agree(pages)).toBe('Bob1');
  });
});
