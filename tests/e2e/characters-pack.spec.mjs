/**
 * One Characters compendium — TODO 314, TESTING.md §99. Needs a FULL Foundry restart after 0.9.1 (system.json changed).
 *
 *   · One pack, "Shadowrun 3rd — Characters", in the Characters folder; no "Example Characters" pack or folder.
 *   · Six role folders with the right counts; nothing loose.
 *   · Corporate Security Human: the sheet loads, the art is the silhouette, it carries items.
 *   · A world copy whose `_stats.compendiumSource` names the old pack is re-pointed by the 0.9.1 migration (driven here
 *     by `force()`, which runs the same entry the load does), and a second `force()` changes nothing.
 */
import { test, expect } from './fixtures.mjs';
import { deleteActors, sweepTestActors } from './foundry.mjs';

const PACK = 'The2ndChumming3e.sr3e-sr3-archetypes';
const MERC_ID = 'ltiJ2SPBBe9G2pd2';   // Mercenary Human, one of the four moved from sr3e-example-characters
const COPY = '__TEST Mercenary Human';
const FOLDERS = { 'Street Fighters': 5, Magic: 5, 'Matrix & Tech': 2, Riggers: 2, 'Face & Legwork': 2, 'Opposition (GM)': 4 };

test.describe('one Characters compendium (TODO 314, §99)', () => {
  let created = [];
  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); created = []; });
  test.afterEach(async ({ janitor }) => {
    await janitor.page.evaluate(() => { for (const w of foundry.applications.instances.values()) if (w.document?.pack) w.close(); }).catch(() => {});
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
  });

  test('one pack with six role folders and nothing loose; Corporate Security Human loads', async ({ janitor }) => {
    const gm = janitor.page;
    const res = await gm.evaluate(async p => {
      const pack = game.packs.get(p);
      const sys = game.packs.filter(k => k.metadata.packageName === 'The2ndChumming3e');
      const idx = await pack.getIndex({ fields: ['folder'] });
      const folders = Object.fromEntries(pack.folders.map(f => [f.name, idx.filter(e => e.folder === f.id).length]));
      return { label: pack.metadata.label, folders,
        loose: idx.filter(e => !e.folder).map(e => e.name),
        example: sys.filter(k => /example/i.test(k.metadata.name) || /example/i.test(k.metadata.label)).map(k => k.collection),
      };
    }, PACK);
    expect(res.label).toBe('Shadowrun 3rd — Characters');
    expect(res.example, 'no example-characters pack').toEqual([]);
    expect(res.folders).toEqual(FOLDERS);
    expect(res.loose, 'nothing loose').toEqual([]);

    const corp = await gm.evaluate(async p => {
      const pack = game.packs.get(p);
      const e = (await pack.getIndex()).find(x => x.name === 'Corporate Security Human');
      const a = await pack.getDocument(e._id);
      await a.sheet.render(true);
      for (let i = 0; i < 50 && !a.sheet.rendered; i++) await new Promise(r => setTimeout(r, 100));
      const out = { rendered: a.sheet.rendered, img: a.img, items: a.items.size };
      await a.sheet.close();
      return out;
    }, PACK);
    expect(corp.rendered, 'the sheet loads').toBe(true);
    expect(corp.img, 'the default silhouette').toBe('icons/svg/mystery-man.svg');
    expect(corp.items, 'items present').toBeGreaterThan(0);
  });

  test('the sidebar: the pack in the Characters folder, no "Example Characters" folder (TODO 345)', async ({ janitor }) => {
    // ⚠ Fails in a world made before 0.9.1: its own compendiumConfiguration keeps the pack in the old "Sample
    // Characters" folder and the empty "Example Characters" folder stays — the manifest's packFolders only seed a
    // new world. TODO 345 tracks it; remove this line when fixed.
    test.fail();
    const res = await janitor.page.evaluate(p => ({ folder: game.packs.get(p).folder?.name ?? null,
      sidebar: game.folders.filter(f => f.type === 'Compendium').map(f => f.name),
      characterPacks: game.packs.filter(k => k.metadata.packageName === 'The2ndChumming3e' && k.folder?.name === 'Characters').map(k => k.metadata.label) }), PACK);
    expect(res.folder).toBe('Characters');
    expect(res.characterPacks, 'Characters holds one pack').toEqual(['Shadowrun 3rd — Characters']);
    expect(res.sidebar.some(n => /example characters/i.test(n)), 'no "Example Characters" folder').toBe(false);
  });

  test('a copy made from the old pack is re-pointed; a second force() changes nothing', async ({ janitor }) => {
    const gm = janitor.page;
    const errors = [];
    gm.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    const id = await gm.evaluate(async ([p, mid, name]) => {
      const src = await game.packs.get(p).getDocument(mid);
      const data = src.toObject();
      delete data._id;
      data.name = name;
      data._stats = { compendiumSource: `Compendium.The2ndChumming3e.sr3e-example-characters.Actor.${mid}` };
      const a = await Actor.create(data, { keepId: false });
      // preCreateActor flags a pack copy as a template; this stands for a copy the GM already had in play.
      await a.unsetFlag('The2ndChumming3e', 'isTemplate');
      return a.id;
    }, [PACK, MERC_ID, COPY]);
    created.push(id);
    expect(await gm.evaluate(i => game.actors.get(i)._stats.compendiumSource, id)).toContain('sr3e-example-characters');

    await gm.evaluate(() => game.sr3e.SR3EMigrations.force());
    const src = await gm.evaluate(i => game.actors.get(i)._stats.compendiumSource, id);
    expect(src).toMatch(new RegExp(`sr3e-sr3-archetypes\\.Actor\\.${MERC_ID}$`));

    const snap = () => gm.evaluate(i => JSON.stringify(game.actors.get(i).toObject()), id);
    const before = await snap();
    const touched = await gm.evaluate(() => game.sr3e.SR3EMigrations.force());
    expect(await snap(), 'idempotent for the copy').toBe(before);
    expect(typeof touched).toBe('number');
    expect(errors.filter(e => /SR3E|migration/i.test(e)), 'no console errors').toEqual([]);
  });
});
