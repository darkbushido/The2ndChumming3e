/**
 * Every mod says what it is a mod FOR; the armour options are one document each — TODO 266, in a live world
 * (its own "🧪 Test in Foundry" list, steps 1-9).
 *
 * Read from this world's installed compendiums and the rule modules Foundry serves: the pack entries, their Level lists and
 * prices (`ModRatings.options` / `ratingChange` — the sheet's dropdown and its pick), `system.modFor`, and the renames the
 * 0.8.0 migration applies to owned copies (`ModRatings.migrateDelta`, `NameFixes.fixedName`) on a real embedded item.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors } from './foundry.mjs';
import { SYS } from './mods.mjs';

const ACTOR = '__TEST Mod For';

/** Every pack entry of these packs whose name matches. */
const named = (page, packs, re) => page.evaluate(async ({ packs, src }) => {
  const re = new RegExp(src);
  const out = [];
  for (const p of packs) {
    const pack = game.packs.get(`The2ndChumming3e.${p}`);
    for (const e of (await pack?.getIndex()) ?? []) if (re.test(e.name)) out.push({ pack: p, name: e.name, uuid: e.uuid });
  }
  return out;
}, { packs, src: re.source });

/** A pack entry's Level dropdown, modFor and cost — what its sheet shows. */
const levels = (page, uuid) => page.evaluate(async ({ SYS, uuid }) => {
  const { ModRatings } = await import(`${SYS}mod-ratings.mjs`);
  const d = await fromUuid(uuid);
  const opts = ModRatings.options(d) ?? [];
  return { name: d.name, modFor: d.system.modFor, cost: d.system.cost, rating: d.system.rating ?? null,
    levels: opts.map(o => o.value), costAt: Object.fromEntries(opts.map(o => [o.value, ModRatings.withLevel(d.toObject(), o.value).system.cost])) };
}, { SYS, uuid });

test.describe('every mod says what it is for (TODO 266)', () => {
  test('1, 5, 7, 8, 9: the compendiums — one document each, levels and prices', async ({ janitor: _gm, player2 }) => {
    const p = player2.page;
    const ARMOR = ['sr3e-sr3-armor', 'sr3e-cc-armor'];

    // 1. One Signal Locator, Level 1-10 at 1,000¥ a level; Tracking Signal likewise.
    const loc = await named(p, ARMOR, /^Signal Locator/);
    // One per book that prints it (SR3 and Cannon Companion), not one per level.
    expect(loc.map(x => [x.pack, x.name])).toEqual(ARMOR.map(pk => [pk, 'Signal Locator (Armor)']));
    const l = await levels(p, loc[0].uuid);
    expect(l.levels).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(l.costAt[7]).toBe(7000);
    expect(l.modFor).toBe('armor');
    const trk = await named(p, ARMOR, /^Tracking Signal/);
    expect(trk.length, 'one per armour pack').toBe(2);
    expect((await levels(p, trk[0].uuid)).levels.length).toBe(10);

    // 5. One transceiver (Cannon Companion, 250¥ × level); no SR3 transceiver, no "Low-light Vision", nothing "Mag 3x".
    const tx = await named(p, ARMOR, /Transceiver/);
    expect(tx.map(x => [x.pack, x.name])).toEqual([['sr3e-cc-armor', 'Helmet/Wrist Transceiver (Armor)']]);
    const t = await levels(p, tx[0].uuid);
    expect([t.levels.length, t.costAt[10]]).toEqual([10, 2500]);
    expect(await named(p, ['sr3e-sr3-armor'], /Low-light Vision|Mag 3x|Mag 38/)).toEqual([]);

    // 7. Magnification is a rating: Electronic 900¥, Optical 1,200¥, level 3, in both armour packs.
    for (const [re, cost] of [[/^Electronic Magnification \(Armor\)$/, 900], [/^Optical Magnification \(Armor\)$/, 1200]]) {
      const hits = await named(p, ARMOR, re);
      expect(hits.length, `${re} in both armour packs`).toBe(2);
      for (const h of hits) expect(await levels(p, h.uuid)).toMatchObject({ rating: 3, cost });
    }

    // 8. One Thermo Vision (700¥), no "Therm Vision".
    const th = await named(p, ['sr3e-cc-armor'], /Therm/);
    expect(th.map(x => x.name)).toEqual(['Thermo Vision (Armor)']);
    expect((await levels(p, th[0].uuid)).cost).toBe(700);

    // 9. Extended Clip (Weapon), 16¥, cc.81.
    const clip = await named(p, ['sr3e-cc-gear'], /^Extended Clip/);
    expect(clip.map(x => x.name)).toEqual(['Extended Clip (Weapon)']);
    expect((await levels(p, clip[0].uuid)).cost).toBe(16);
  });

  test('4: a vehicle mod is for a vehicle, a firearms accessory for a weapon, a cyberlimb mod for a cyberlimb', async ({ janitor: _gm, player2 }) => {
    const p = player2.page;
    const one = async (packs, re) => (await levels(p, (await named(p, packs, re))[0].uuid)).modFor;
    expect(await one(['sr3e-r3-vehicle-mods'], /^ECM \(Vehicle\)$/)).toBe('vehicle');
    expect(await one(['sr3e-sr3-gear'], /^Silencer \(Weapon\)$/)).toBe('weapon');
    expect(await one(['sr3e-sr3-cyberware'], /^Spur \(Cyberlimb\)$/)).toBe('cyberlimb');
  });

  test.describe('owned copies', () => {
    let id = null;
    test.beforeEach(async ({ janitor }) => {
      await sweepTestActors(janitor.page);
      id = (await createTestActor(janitor.page, { name: ACTOR, ownerUserName: 'Player2', withToken: false })).id;
    });
    test.afterEach(async ({ janitor }) => { await deleteActors(janitor.page, [id]); await sweepTestActors(janitor.page); });

    test('2: Chemical Seal bought at level 4 reads "[4]" and keeps "(Armor)" when its level changes', async ({ player2 }) => {
      const r = await player2.page.evaluate(async ({ SYS, n }) => {
        const { ModRatings } = await import(`${SYS}mod-ratings.mjs`);
        const pack = game.packs.get('The2ndChumming3e.sr3e-cc-gear');
        const e = (await pack.getIndex()).find(x => x.name === 'Chemical Seal (Armor)');
        const data = ModRatings.withLevel((await pack.getDocument(e._id)).toObject(), 4);
        const [item] = await game.actors.getName(n).createEmbeddedDocuments('Item', [data]);
        const first = item.name;
        await item.update(ModRatings.ratingChange(item, 2));
        return { first, then: game.actors.getName(n).items.get(item.id).name };
      }, { SYS, n: ACTOR });
      expect(r.first).toBe('Chemical Seal (Armor) [4]');
      expect(r.then).toBe('Chemical Seal (Armor) [2]');
    });

    test('3, 6, 7, 8, 9: the 0.8.0 renames of owned copies', async ({ player2 }) => {
      const r = await player2.page.evaluate(async ({ SYS, n }) => {
        const { ModFor } = await import(`${SYS}mod-for.mjs`);
        const olds = [
          { name: '+Signal Locator 7', type: 'armor', system: {} },
          { name: '+Transceiver Rtg. 5', type: 'armor', system: {} },
          { name: 'Elec. Vis. Mag 3', type: 'armor', system: {} },
          { name: 'Optical Vis. Mag 38', type: 'armor', system: {} },
          { name: '+Therm Vision', type: 'armor', system: {} },
          { name: 'Extended Clip ( (Weapon)', type: 'gear', system: {} },
        ];
        // A pre-0.8.0 name can't be created today (the create hooks resync it), so the migration's own call
        // (SR3EMigrations.js → ModFor.migrateDelta) runs on the old source data, and the migrated copy is created
        // as an owned item — proving the result survives the create hooks.
        const out = [];
        for (const old of olds) {
          const data = foundry.utils.expandObject({ ...old, ...(ModFor.migrateDelta(old) ?? {}) });
          data.system = { ...old.system, ...(data.system ?? {}) };
          const [now] = await game.actors.getName(n).createEmbeddedDocuments('Item', [data]);
          out.push({ name: now.name, modFor: now.system.modFor ?? '', rating: now.system.rating ?? null });
        }
        return out;
      }, { SYS, n: ACTOR });
      expect(r[0]).toMatchObject({ name: 'Signal Locator (Armor) [7]', modFor: 'armor', rating: 7 });
      expect(r[1].name).toBe('Helmet/Wrist Transceiver (Armor) [5]');
      expect(r[2].name).toMatch(/^Electronic Magnification \(Armor\)/);
      expect(r[3].name).toMatch(/^Optical Magnification \(Armor\)/);
      expect(r[4].name).toBe('Thermo Vision (Armor)');
      expect(r[5].name).toBe('Extended Clip (Weapon)');
    });
  });
});
