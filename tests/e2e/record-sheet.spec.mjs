/**
 * 🖨 Character Record Sheet PDF in a real client · TODO 355 (reworks TODO 302).
 *
 * `tests/record-sheet.test.mjs` proves the mapping and the PDF in node. What only a live client can show:
 * the sheet's header action loads the VENDORED pdf-lib from the system's served path, reads a real actor
 * (prepared data, embedded items, a linked vehicle) and hands the browser a PDF whose form fields hold it.
 *
 * `window.open` is stubbed to capture the blob URL, the bytes are fetched back and read with the same
 * vendored pdf-lib, so the assertions are on the filled PDF itself.
 */
import { writeFileSync } from 'node:fs';
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors } from './foundry.mjs';

const SUBJECT = '__TEST Record Sheet';

test.describe('Character Record Sheet PDF', () => {
  let created = [];

  test.beforeEach(async ({ janitor }) => {
    await sweepTestActors(janitor.page);
    const a = await createTestActor(janitor.page, {
      name: SUBJECT, withToken: false,
      system: {
        metatype: 'elf', gender: 'F', age: '24', karma: 3, totalKarma: 40, karmaPool: 2,
        attributes: { body: { base: 4 }, quickness: { base: 5 }, strength: { base: 3 }, charisma: { base: 2 },
          intelligence: { base: 5 }, willpower: { base: 4 } },
        wounds: { stun: { value: 2 }, physical: { value: 3 } },
      },
      items: [
        { name: 'Pistols', type: 'skill', system: { rating: 5, skillType: 'active', linkedAttribute: 'quickness' } },
        { name: 'Ares Predator', type: 'firearm', system: { damage: '9M', mode: 'SA', category: 'HPist', ammunition: '15(c)' } },
        { name: 'Armor Jacket', type: 'armor', system: { ballistic: 5, impact: 3, worn: true } },
        { name: 'Fixer Joe', type: 'contact', system: { archetype: 'Fixer', level: 2 } },
      ],
    });
    created = [a.id];
    const v = await janitor.page.evaluate(async id => (await Actor.create({ name: '__TEST Record Bike', type: 'vehicle',
      system: { vehicleType: 'bike', driverActorId: id } })).id, a.id);
    created.push(v);
  });

  test.afterEach(async ({ janitor }) => {
    await deleteActors(janitor.page, created);
    created = [];
    await sweepTestActors(janitor.page);
  });

  test('the header action fills the PDF form from the actor', async ({ janitor }) => {
    const gm = janitor.page;
    const res = await gm.evaluate(async n => {
      const actor = game.actors.getName(n);
      const sheet = actor.sheet;
      await sheet.render({ force: true });
      const controls = sheet._getHeaderControls().map(c => c.action);
      let url = null;
      const open = window.open;
      window.open = u => { url = u; return {}; };
      try {
        await sheet.constructor._onRecordSheet.call(sheet);
      } finally { window.open = open; }
      await sheet.close();
      if (!url) return { error: 'no PDF was opened' };
      const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
      const PDFLib = await import(`/systems/${game.system.id}/scripts/lib/pdf-lib/pdf-lib.min.mjs`);
      const doc = await PDFLib.PDFDocument.load(bytes);
      const fields = {};
      for (const f of doc.getForm().getFields()) {
        fields[f.getName()] = f instanceof PDFLib.PDFCheckBox ? f.isChecked() : (f.getText() ?? '');
      }
      return { controls, pages: doc.getPageCount(), head: String.fromCharCode(...bytes.slice(0, 5)), fields };
    }, SUBJECT);

    expect(res.error).toBeUndefined();
    expect(res.controls).toContain('recordSheet');
    expect(res.head).toBe('%PDF-');
    expect(res.pages, 'two pages, like the book sheet').toBe(2);
    const f = res.fields;
    expect(f.name).toBe(SUBJECT);
    expect(f.race).toBe('Elf');
    expect(f['attr.body']).toMatch(/^\d/);
    expect(f['initiative']).toMatch(/\d+ \+ \dD6/);
    expect([f['stun.2'], f['stun.3']]).toEqual([true, false]);
    expect([f['physical.3'], f['physical.4']]).toEqual([true, false]);
    expect(f['karma.pool']).toBe('2');
    expect(f['skill.1.name']).toBe('Pistols');
    expect(f['skill.1.rating']).toBe('5');
    expect(f['weapon.1.name']).toBe('Ares Predator');
    expect(f['weapon.1.damage']).toBe('9M');
    expect(f['weapon.1.short'], 'range bands come from the live SR3E table').toBe('0-5');
    expect(f['armor.1.rating']).toBe('5/3');
    expect(f['contact.1']).toContain('Fixer Joe');
    expect(f['vehicle.type']).toBe('__TEST Record Bike (bike)');
  });

  test('a crowded character: the last rows count the rest, and every field can still be typed in', async ({ janitor }, info) => {
    const gm = janitor.page;
    const res = await gm.evaluate(async n => {
      const actor = game.actors.getName(n);
      const many = (k, f) => Array.from({ length: k }, (_, i) => f(i + 1));
      await actor.createEmbeddedDocuments('Item', [
        ...many(45, i => ({ name: `Skill number ${i}`, type: 'skill', system: { rating: 1 + (i % 6), skillType: 'active', linkedAttribute: 'quickness' } })),
        ...many(20, i => ({ name: `Spare gun ${i}`, type: 'firearm', system: { damage: '9M', mode: 'SA', category: 'HPist', ammunition: '15(c)' } })),
        ...many(60, i => ({ name: `Piece of gear ${i}`, type: 'gear', system: {} })),
        ...many(20, i => ({ name: `Friend ${i}`, type: 'contact', system: { archetype: 'Fixer', level: 1 } })),
      ]);
      let url = null; const open = window.open; window.open = u => { url = u; return {}; };
      try { await actor.sheet.constructor._onRecordSheet.call(actor.sheet); } finally { window.open = open; }
      const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
      const PDFLib = await import(`/systems/${game.system.id}/scripts/lib/pdf-lib/pdf-lib.min.mjs`);
      const all = (await PDFLib.PDFDocument.load(bytes)).getForm().getFields();
      return { bytes: Array.from(bytes), locked: all.filter(f => f.isReadOnly()).map(f => f.getName()), count: all.length,
        more: all.filter(f => f instanceof PDFLib.PDFTextField).map(f => f.getText() ?? '').filter(t => /^\+\d+ more /.test(t)) };
    }, SUBJECT);
    // Kept with the run's results, to look at: `test-results/…/crowded.pdf`.
    writeFileSync(info.outputPath('crowded.pdf'), Buffer.from(res.bytes));
    if (process.env.E2E_KEEP_PDF) writeFileSync(process.env.E2E_KEEP_PDF, Buffer.from(res.bytes));
    expect(res.count).toBeGreaterThan(100);
    expect(res.locked, 'still a form').toEqual([]);
    for (const what of ['skills', 'weapons', 'items', 'contacts']) expect(res.more.join(' | ')).toMatch(new RegExp(`\\+\\d+ more ${what}`));
  });
});
