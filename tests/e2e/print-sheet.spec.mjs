/**
 * 🖨 Print sheet — TODO 302, TESTING §88, from Player2's seat.
 *
 * Data: the header control is there for an owner and not for an observer; the printed PDF (TODO 355) reads the
 * augmented attributes with their base, fills wound boxes to the damage, holds no ledger, notes or biography, and
 * shows the linked vehicle with its weapon; a blocked popup downloads the PDF instead.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors } from './foundry.mjs';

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

  /** Run the sheet's print action as this user with the popup stubbed; the PDF's fields, or what was downloaded. */
  const print = (page, blocked) => page.evaluate(async ({ n, blocked }) => {
    const open = window.open, click = HTMLAnchorElement.prototype.click;
    let url = null, download = null;
    window.open = u => { url = u; return blocked ? null : {}; };
    HTMLAnchorElement.prototype.click = function () { if (this.download) download = this.download; else click.call(this); };
    try {
      const s = game.actors.getName(n).sheet;
      await s.options.actions.recordSheet.call(s);
    } finally { window.open = open; HTMLAnchorElement.prototype.click = click; }
    const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
    const PDFLib = await import(`/systems/${game.system.id}/scripts/lib/pdf-lib/pdf-lib.min.mjs`);
    const fields = {};
    for (const f of (await PDFLib.PDFDocument.load(bytes)).getForm().getFields()) {
      fields[f.getName()] = f instanceof PDFLib.PDFCheckBox ? f.isChecked() : (f.getText() ?? '');
    }
    return { download, fields };
  }, { n: PC, blocked });

  // The sheet is a filled PDF since TODO 355; its layout and the other fields are record-sheet.spec.mjs.
  test('the owner\'s printed sheet: augmented values, wounds, their vehicle, and nothing private', async ({ player2 }) => {
    const { fields: f, download } = await print(player2.page, false);
    expect(download, 'opened, not downloaded').toBeNull();
    const all = Object.values(f).join(' ');
    expect(all).not.toMatch(/SECRET-(BIO|NOTES|LEDGER)/);
    expect(f['vehicle.type']).toContain(CAR);
    expect(all).toContain('Ingram Valiant');
    expect(f['weapon.1.name']).toBe('Ares Predator');
    expect(all).toContain('Fixer Sam');
    // Muscle Replacement 1 lifts Strength 3 to 4 and Quickness 5 to 6.
    expect(f['attr.strength']).toMatch(/^4\b.*3/);
    expect(f['attr.quickness']).toMatch(/^6\b.*5/);
    expect([f['stun.2'], f['stun.3'], f['physical.3'], f['physical.4']]).toEqual([true, false, true, false]);
  });

  test('popup blocked: the PDF downloads and a notice says so', async ({ player2 }) => {
    const { download } = await print(player2.page, true);
    expect(download).toBe('__TEST_Print_PC-record-sheet.pdf');
    await expect(player2.page.locator('#notifications')).toContainText('print window was blocked');
  });
});
