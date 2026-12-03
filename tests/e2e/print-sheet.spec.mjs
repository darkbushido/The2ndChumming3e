/**
 * 🖨 Print sheet — TODO 302, TESTING §88, from Player2's seat.
 *
 * Data: the header control is there for an owner and not for an observer; the printed page reads the
 * augmented attributes as "value (base)", fills wound boxes to the damage, shows Karma totals only (no
 * ledger, notes or biography) and a stat block for the linked vehicle with its weapon; a blocked popup
 * downloads the .html instead.
 * Look: the printed page itself (the footer's date masked).
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors } from './foundry.mjs';
import { SHOT } from './visual.mjs';

const PC = '__TEST Print PC';
const NPC = '__TEST Print NPC';
const CAR = '__TEST Print Car';

test.describe('🖨 print a character sheet (TODO 302)', () => {
  let ids = [];

  test.beforeAll(async ({ janitor }) => {
    const page = janitor.page;
    await sweepTestActors(page);
    const pc = await createTestActor(page, {
      name: PC, ownerUserName: 'Player2', withToken: false,
      system: {
        metatype: 'human', karma: 7, totalKarma: 42, nuyen: 1234,
        attributes: { body: { base: 4 }, quickness: { base: 5 }, strength: { base: 3 }, charisma: { base: 2 },
          intelligence: { base: 5 }, willpower: { base: 4 }, magic: { base: 0 } },
        wounds: { stun: { value: 2 }, physical: { value: 3 } },
        biography: 'SECRET-BIO', notes: 'SECRET-NOTES',
        ledger: [{ date: 0, delta: 5, reason: 'SECRET-LEDGER' }],
      },
      items: [
        { name: 'Pistols', type: 'skill', system: { skillName: 'Pistols', category: 'Combat skills', rating: 5, linkedAttribute: 'quickness', specialisation: 'Ares Predator' } },
        { name: 'Ares Predator', type: 'firearm', system: { damage: '9M', category: 'HPist', mode: 'SA', ammunition: '15(c)' } },
        { name: 'Armor Jacket', type: 'armor', system: { ballistic: 5, impact: 3, worn: true } },
        { name: 'Wired Reflexes', type: 'cyberware', system: { rating: 1, essenceCost: 2 } },
        { name: 'Fixer Sam', type: 'contact', system: {} },
      ],
    });
    // Muscle Replacement 1 from the core cyberware pack — the shipped item, so its +1 STR/+1 QCK apply as in play.
    await page.evaluate(async n => {
      const pack = game.packs.get('The2ndChumming3e.sr3e-sr3-cyberware');
      const e = (await pack.getIndex()).find(x => x.name.startsWith('Muscle Replacement'));
      const doc = (await pack.getDocument(e._id)).toObject();
      await game.actors.getName(n).createEmbeddedDocuments('Item', [doc]);
    }, PC);
    const npc = await createTestActor(page, { name: NPC, type: 'npc', withToken: false });
    const car = await page.evaluate(async ({ CAR, pcId, owner }) => {
      const u = game.users.getName(owner);
      const v = await Actor.create({ name: CAR, type: 'vehicle', ownership: { default: 0, [u.id]: 3 },
        system: { driverActorId: pcId } });
      await v.createEmbeddedDocuments('Item', [{ name: 'Ingram Valiant', type: 'vehicleweapon', system: { damage: '6S', weaponType: 'LMG' } }]);
      return v.id;
    }, { CAR, pcId: pc.id, owner: 'Player2' });
    // The NPC is visible to the player as an observer, never owned.
    await page.evaluate(async ({ NPC, owner }) => {
      const u = game.users.getName(owner);
      await game.actors.getName(NPC).update({ ownership: { default: 0, [u.id]: 2 } });
    }, { NPC, owner: 'Player2' });
    ids = [pc.id, npc.id, car];
  });

  test.afterAll(async ({ janitor, player2 }) => {
    await player2.page.evaluate(async () => {
      for (const a of game.actors) if (a.name.startsWith('__TEST Print')) await a.sheet?.close();
    }).catch(() => {});
    await deleteActors(janitor.page, ids);
  });

  test('the header control: owner yes, observer no, GM everyone', async ({ player2, janitor }) => {
    const labels = (page, n) => page.evaluate(n => game.actors.getName(n).sheet._getHeaderControls().map(c => c.label), n);
    expect(await labels(player2.page, PC)).toContain('Print sheet');
    expect(await labels(player2.page, NPC)).not.toContain('Print sheet');
    expect(await labels(janitor.page, NPC)).toContain('Print sheet');
  });

  test('the print window: contents and look', async ({ player2 }) => {
    const page = player2.page;
    const [popup] = await Promise.all([
      page.context().waitForEvent('page'),
      page.evaluate(n => {
        const s = game.actors.getName(n).sheet;
        s.options.actions.printSheet.call(s);
      }, PC),
    ]);
    // The page calls window.print() on load; headless Chromium treats it as a no-op.
    await popup.waitForLoadState('load');
    await popup.setViewportSize({ width: 900, height: 1200 });
    const text = await popup.locator('body').innerText();
    expect(text).not.toMatch(/SECRET-(BIO|NOTES|LEDGER)/);
    expect(text.toUpperCase()).toContain(CAR.toUpperCase());  // headings print in capitals
    expect(text).toContain('Ingram Valiant');
    expect(text).toContain('Ares Predator');
    expect(text).toContain('Fixer Sam');
    // Augmented reads "value (base)": Muscle Replacement 1 lifts Strength 3 to 4.
    expect(text).toMatch(/Strength\s*4 \(3\)/);
    expect(text).toMatch(/Quickness\s*6 \(5\)/);
    // Wound boxes filled to the damage.
    const filled = await popup.evaluate(() => [...document.querySelectorAll('.track')]
      .map(t => t.querySelectorAll('.box.on').length));
    expect(filled).toEqual([2, 3]);
    await expect(popup).toHaveScreenshot('print-sheet.png', { ...SHOT, fullPage: true, mask: [popup.locator('footer')] });
    await popup.close();
  });

  test('popup blocked: the .html downloads and a notice says so', async ({ player2 }) => {
    const page = player2.page;
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.evaluate(n => {
        const open = window.open;
        window.open = () => null;
        try {
          const s = game.actors.getName(n).sheet;
          s.options.actions.printSheet.call(s);
        } finally { window.open = open; }
      }, PC),
    ]);
    expect(download.suggestedFilename()).toBe('__TEST_Print_PC-sheet.html');
    await expect(page.locator('#notifications')).toContainText('print window was blocked');
  });
});
