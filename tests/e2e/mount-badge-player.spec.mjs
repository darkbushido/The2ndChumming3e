/**
 * Mount badges from a player's seat — TODO 332, TESTING §122: Player2 owns the vehicle and links a weapon with the
 * sheet's own Mount dropdown; the active GM's client swaps the picture (`_mountIconsChanged`), and Player2 sees it.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors } from './foundry.mjs';
import { packRef } from './mods.mjs';

const CAR = '__TEST Badge Car';

test.describe('a player links a weapon to a mount (TODO 332, §122)', () => {
  let id = null;
  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); });
  test.afterEach(async ({ janitor, player2 }) => {
    await player2.page.evaluate(n => game.actors.getName(n)?.sheet.close(), CAR).catch(() => {});
    if (id) await deleteActors(janitor.page, [id]);
    id = null;
    await sweepTestActors(janitor.page);
  });

  test('the badge appears, and goes again on unlink', async ({ player2, janitor }) => {
    const p = player2.page;
    ({ id } = await createTestActor(janitor.page, { name: CAR, type: 'vehicle', ownerUserName: 'Player2', withToken: false }));
    const turret = await packRef(janitor.page, ['sr3e-r3-vehicle-mods', 'sr3e-sr3-vehicle-mods'], '/^Small Turret \\(Vehicle\\)$/');
    await expect.poll(() => p.evaluate(n => !!game.actors.getName(n)?.isOwner, CAR)).toBe(true);

    const ids = await p.evaluate(async ({ n, u }) => {
      const mount = (await fromUuid(u)).toObject();
      const car = game.actors.getName(n);
      const [m] = await car.createEmbeddedDocuments('Item', [mount]);
      const [w] = await car.createEmbeddedDocuments('Item', [{ name: 'Autocannon', type: 'vehicleweapon', system: { weaponType: 'cannon' } }]);
      return { mount: m.id, gun: w.id };
    }, { n: CAR, u: turret.uuid });

    const img = () => p.evaluate(({ n, g }) => game.actors.getName(n).items.get(g).img.split('/').pop(), { n: CAR, g: ids.gun });
    const pick = value => p.evaluate(async ({ n, g, value }) => {
      const sheet = game.actors.getName(n).sheet;
      await sheet.render({ force: true });
      for (let i = 0; i < 50 && !sheet.element?.querySelector(`.sr-mount-pick[data-item-id="${g}"]`); i++) await new Promise(r => setTimeout(r, 100));
      const sel = sheet.element.querySelector(`.sr-mount-pick[data-item-id="${g}"]`);
      sel.value = value;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }, { n: CAR, g: ids.gun, value });

    await expect.poll(img, 'a new weapon starts on its plain icon').toBe('vehicle-weapon-cannon.svg');
    await pick(ids.mount);
    await expect.poll(img, 'linked by the player').toBe('vehicle-weapon-cannon--turret.svg');
    await pick('');
    await expect.poll(img, 'unlinked by the player').toBe('vehicle-weapon-cannon.svg');
  });
});
