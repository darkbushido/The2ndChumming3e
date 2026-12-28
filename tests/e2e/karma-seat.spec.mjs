/**
 * Karma from Player2's seat, and a forced migration on a burned Pool — TODO 328 (#267's step 3), LIVE-CHECKS.md §71.
 *
 *   · Player2's own character, Bio → Resources: "Karma Pool L / S" is read-only and UNNAMED (so the sheet's submit
 *     never carries it), and → Attributes switches tabs.
 *   · An NPC Player2 owns shows the Pool too, without Good or Total Karma.
 *   · `SR3EMigrations.force()` on a character whose Pool was burned (a negative "pool" ledger line) leaves the Pool
 *     where it is; any line the migration writes reads "Migration 0.x.y: …", never "By hand".
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors } from './foundry.mjs';

const PC  = '__TEST Seat Runner';
const NPC = '__TEST Seat NPC';

/** Open `name`'s sheet on `page`, switch to Bio, return the summary box's state. */
const summary = (page, name) => page.evaluate(async n => {
  const a = game.actors.getName(n);
  await a.sheet.render(true);
  for (let i = 0; i < 50 && !a.sheet.element?.querySelector('.sr-karma-pool-summary'); i++) await new Promise(r => setTimeout(r, 100));
  const el = a.sheet.element;
  const box = el.querySelector('.sr-karma-pool-summary input');
  return box ? { value: box.value, readOnly: box.readOnly, disabled: box.disabled, name: box.getAttribute('name'),
    // A player sees Good and Total Karma read-only and UNNAMED (TODO 218), so find them by label.
    goodKarma: [...el.querySelectorAll('label.inline-field')].some(l => l.textContent.trim().startsWith('Good Karma')),
    totalKarma: [...el.querySelectorAll('label.inline-field')].some(l => l.textContent.trim().startsWith('Total Karma')) } : null;
}, name);

test.describe('Karma from Player2\'s seat; a forced migration keeps a burned Pool (TODO 328, §71)', () => {
  let created = [];
  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); created = []; });
  test.afterEach(async ({ janitor, player2 }) => {
    await player2.page.evaluate(() => { for (const w of foundry.applications.instances.values()) if (w.document?.name?.startsWith('__TEST')) w.close(); }).catch(() => {});
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
  });

  test('Bio → Resources: Karma Pool L / S read-only and unnamed for a player; → Attributes switches tabs', async ({ janitor, player2 }) => {
    const p2 = player2.page;
    const pc = await createTestActor(janitor.page, { name: PC, ownerUserName: 'Player2', withToken: false,
      system: { karmaPool: 3, karmaPoolSpent: 1, karma: 5, totalKarma: 20 } });
    const npc = await createTestActor(janitor.page, { name: NPC, type: 'npc', ownerUserName: 'Player2', withToken: false,
      system: { karmaPool: 2, karmaPoolSpent: 0 } });
    created.push(pc.id, npc.id);

    const s = await summary(p2, PC);
    expect(s, 'the summary box is there').not.toBeNull();
    expect(s.value).toBe('2 / 3');
    expect([s.readOnly, s.disabled, s.name], 'read-only and unnamed').toEqual([true, true, null]);
    expect([s.goodKarma, s.totalKarma], 'a character shows Good and Total Karma').toEqual([true, true]);

    // A player typing into it changes nothing (it never reaches the submit).
    await p2.evaluate(n => { const el = game.actors.getName(n).sheet.element.querySelector('.sr-karma-pool-summary input');
      el.value = '9 / 9'; el.dispatchEvent(new Event('change', { bubbles: true })); }, PC);
    await p2.waitForTimeout(800);
    expect(await janitor.page.evaluate(n => { const a = game.actors.getName(n); return [a.system.karmaPool, a.system.karmaPoolSpent]; }, PC)).toEqual([3, 1]);

    // → Attributes switches tabs.
    const tab = await p2.evaluate(async n => {
      const sh = game.actors.getName(n).sheet;
      sh.element.querySelector('.sr-karma-pool-summary')?.parentElement?.querySelector('[data-action="switchTab"][data-tab="attributes"]')?.click();
      await new Promise(r => setTimeout(r, 400));
      return sh.tabGroups?.primary ?? sh.element.querySelector('.tab.active[data-tab]')?.dataset.tab;
    }, PC);
    expect(tab).toBe('attributes');

    const n = await summary(p2, NPC);
    expect(n?.value, 'an NPC shows its Pool').toBe('2 / 2');
    expect([n.goodKarma, n.totalKarma], 'without Good or Total Karma').toEqual([false, false]);
  });

  test('SR3EMigrations.force() leaves a burned Pool alone; its own ledger lines say "Migration …"', async ({ janitor }) => {
    const gm = janitor.page;
    // A human at 34 career karma whose Pool of 4 burned 3 sits at 1 — the case force() once "corrected" to 2.
    const pc = await createTestActor(gm, { name: PC, ownerUserName: 'Player2', withToken: false,
      system: { metatype: 'human', karmaPool: 4, karmaPoolSpent: 0, totalKarma: 34, karma: 0 } });
    created.push(pc.id);
    await gm.evaluate(async n => game.actors.getName(n).burnKarmaPool(3, 'e2e burn'), PC);
    const before = await gm.evaluate(n => { const a = game.actors.getName(n);
      return { pool: a.system.karmaPool, lines: a.system.ledger.length,
        burned: a.system.ledger.some(e => e.kind === 'pool' && e.delta < 0) }; }, PC);
    expect(before.pool).toBe(1);
    expect(before.burned, 'a negative Karma Pool ledger line').toBe(true);

    await gm.evaluate(() => game.sr3e.SR3EMigrations.force());
    const after = await gm.evaluate(([n, from]) => { const a = game.actors.getName(n);
      return { pool: a.system.karmaPool, added: a.system.ledger.slice(from).map(e => e.reason ?? '') }; }, [PC, before.lines]);
    expect(after.pool, 'the burned Pool stays where it is').toBe(1);
    for (const r of after.added) expect(r, 'a migration line names its migration').toMatch(/^Migration \d+\.\d+\.\d+: /);
  });
});
