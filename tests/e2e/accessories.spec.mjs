/**
 * Accessory TN modifiers, the gyro and the second gun — LIVE-CHECKS.md §40, TODO 18 and TODO 49's GM-window row.
 *
 * The GM's TN window is opened on the janitor (an Assistant GM) directly with a real attacker and weapon —
 * the same `_promptGMAttackWindow` the `sr3e.attack.negotiate` relay calls — so each pre-tick is read off
 * the rendered checkboxes. Compendium weapons and the Gyro Mount come from the shipped packs, so the
 * assertion is on what the packs STORE, not on a fixture built to pass.
 */
import { test, expect } from './fixtures.mjs';
import { fireAndForget, createTestActor, deleteActors, sweepTestActors } from './foundry.mjs';

const GUNNER = '__TEST Gear Gunner';
const SYS = 'The2ndChumming3e';

const dlg = (page, titleRe) => page.locator('.application.dialog, dialog[open]')
  .filter({ has: page.locator('.window-title', { hasText: titleRe }) }).first();

/** Copy pack entries onto the gunner. `ready` true unless stated. */
async function addFromPack(page, entries) {
  return page.evaluate(async ({ n, entries, sys }) => {
    const a = game.actors.getName(n);
    const data = [];
    for (const e of entries) {
      const doc = await game.packs.get(`${sys}.${e.pack}`).getDocument(e.id);
      const o = doc.toObject(); delete o._id;
      if (e.name) o.name = e.name;
      data.push(o);
    }
    const made = await a.createEmbeddedDocuments('Item', data);
    const fix = made.filter(i => ['firearm', 'melee'].includes(i.type)).map(i => ({ _id: i.id, 'system.ready': true }));
    if (fix.length) await a.updateEmbeddedDocuments('Item', fix);
    // `createEmbeddedDocuments` does not promise its input order, and callers destructure by position.
    const left = [...made], ordered = data.map(d => left.splice(left.findIndex(i => i.name === d.name), 1)[0]);
    return ordered.map(i => ({ id: i.id, name: i.name, smartgun: i.system.smartgun ?? null, laserSight: i.system.laserSight ?? null }));
  }, { n: GUNNER, entries, sys: SYS });
}

/** Open the GM's TN window for `weaponName`; return the dialog locator. */
async function gmWindow(page, weaponName, extra = '{}') {
  await fireAndForget(page, `
    const a = game.actors.getName(${JSON.stringify(GUNNER)});
    const w = a.items.getName(${JSON.stringify(weaponName)});
    const R = game.sr3e.SR3EActor;
    const g = R.gyroRating(a);
    await game.sr3e.SR3EItem._promptGMAttackWindow({ attacker: a, weapon: w, attackerName: a.name,
      targetName: 'Nobody', weaponName: w.name, baseTN: 4, gyroRating: g, gyroLeft: g, gyroUsed: 0, ...${extra} });
  `);
  const d = dlg(page, /^GM — /);
  await d.waitFor({ state: 'visible', timeout: 20_000 });
  return d;
}
const ticked = (d, key) => d.locator(`.sr-gm-mod[data-key="${key}"]`).isChecked();
/** Cancel, and wait for it to go: the next window has the same title, and the closing one would be read instead. */
const close = async d => { await d.getByRole('button', { name: /cancel/i }).click(); await d.waitFor({ state: 'detached' }); };

test.describe('accessory TN modifiers and the gyro (TODO 18) · second gun (TODO 49)', () => {
  test.describe.configure({ timeout: 240_000 });
  let created = [];

  test.beforeEach(async ({ janitor }) => {
    await sweepTestActors(janitor.page);
    const a = await createTestActor(janitor.page, { name: GUNNER, withToken: false, system: {
      attributes: { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 4 },
        charisma: { base: 3 }, intelligence: { base: 6 }, willpower: { base: 6 } } } });
    created = [a.id];
  });

  test.afterEach(async ({ janitor }) => {
    await janitor.page.evaluate(() => document.querySelectorAll('.application.dialog').forEach(d => d.remove()));
    await deleteActors(janitor.page, created);
    created = [];
    await sweepTestActors(janitor.page);
  });

  test('smartlink pairs, laser vs designator, exclusive rows, the second gun', async ({ janitor }) => {
    const page = janitor.page;
    const [pred, ballista] = await addFromPack(page, [
      { pack: 'sr3e-sr3-firearms', id: 'sr3e-firearm-0072' },     // Ares Predator
      { pack: 'sr3e-cc-firearms',  id: 'sr3e-firearm-1201' },     // Ballista (Laser Designator)
    ]);
    // ── The packs store the flags (the Predator is no smartgun in SR3; the Ballista's designator is no laser sight) ──
    expect(pred.smartgun, 'Ares Predator: smartgun stored, not guessed').toBe(false);
    expect(pred.laserSight).toBe(false);
    expect(ballista.laserSight, 'a Laser Designator is not a laser sight').toBe(false);

    // ── The Ballista never pre-ticks a laser sight ──────────────────────────────
    let d = await gmWindow(page, ballista.name);
    expect(await ticked(d, 'laserSight')).toBe(false);
    await close(d);

    // ── A smartgun + Smartlink cyberware → −2 pre-ticked; without the smartgun, nothing ──
    await page.evaluate(async n => {
      const a = game.actors.getName(n);
      await a.createEmbeddedDocuments('Item', [
        { name: 'Smartlink', type: 'cyberware', system: {} },
        { name: 'Smart Pistol', type: 'firearm', system: { damage: '9M', category: 'HPist', mode: 'SA', smartgun: true, ready: true } },
      ]);
      await a.items.getName('Smart Pistol').update({ 'system.ready': true });
    }, GUNNER);
    d = await gmWindow(page, pred.name);
    expect(await ticked(d, 'smartlink'), 'smartlink cyberware alone earns nothing (a pair condition)').toBe(false);
    await close(d);

    // Put the Predator away so the smart pistol is the only gun in hand.
    await page.evaluate(async ({ n, id }) => game.actors.getName(n).items.get(id).update({ 'system.ready': false }), { n: GUNNER, id: pred.id });
    const why = await page.evaluate(n => {
      const a = game.actors.getName(n); const w = a.items.getName('Smart Pistol');
      return JSON.stringify({ smartgun: w.system.smartgun, ready: a.items.filter(i => i.system.ready).map(i => `${i.name}:${i.system.category ?? i.type}`) });
    }, GUNNER);
    d = await gmWindow(page, 'Smart Pistol');
    expect(await ticked(d, 'smartlink'), `smartgun + Smartlink should pre-tick; state ${why}`).toBe(true);
    expect(await ticked(d, 'secondFirearm')).toBe(false);
    // ── Tick Smart goggles: the smartlink unticks and the modifier is −1 (never −3/−4) ──
    await d.locator('.sr-gm-mod[data-key="smartGoggles"]').check();
    expect(await ticked(d, 'smartlink')).toBe(false);
    expect(await ticked(d, 'smartlinkShot')).toBe(false);
    await expect(d.locator('#sr-gm-tn')).toHaveValue('3');
    await d.locator('.sr-gm-mod[data-key="smartlink"]').check();
    expect(await ticked(d, 'smartGoggles')).toBe(false);
    await expect(d.locator('#sr-gm-tn')).toHaveValue('2');
    await close(d);

    // ── Two ready pistols, the second loaded (an empty one does not count) → "Using a second firearm +2" pre-ticked, smartlink/laser withdrawn ──
    await page.evaluate(async ({ n, id }) => game.actors.getName(n).items.get(id).update({ 'system.ready': true, 'system.loadedRounds': 15 }), { n: GUNNER, id: pred.id });
    d = await gmWindow(page, 'Smart Pistol');
    expect(await ticked(d, 'secondFirearm')).toBe(true);
    expect(await ticked(d, 'smartlink'), 'p.112: a second gun negates the smartlink').toBe(false);
    expect(await ticked(d, 'laserSight')).toBe(false);
    await close(d);

    // ── Holster the second → neither row ────────────────────────────────────────
    await page.evaluate(async ({ n, id }) => game.actors.getName(n).items.get(id).update({ 'system.ready': false }), { n: GUNNER, id: pred.id });
    d = await gmWindow(page, 'Smart Pistol');
    expect(await ticked(d, 'secondFirearm')).toBe(false);
    await close(d);

    // ── Two assault rifles → never ticked (p.112 is a class whitelist) ──────────
    await page.evaluate(async n => {
      const a = game.actors.getName(n);
      await a.updateEmbeddedDocuments('Item', a.items.filter(i => i.type === 'firearm').map(i => ({ _id: i.id, 'system.ready': false })));
      const made = await a.createEmbeddedDocuments('Item', ['Rifle 1', 'Rifle 2'].map(name =>
        ({ name, type: 'firearm', system: { damage: '8M', category: 'AsRf', mode: 'SA/BF/FA' } })));
      await a.updateEmbeddedDocuments('Item', made.map(i => ({ _id: i.id, 'system.ready': true })));
    }, GUNNER);
    d = await gmWindow(page, 'Rifle 1');
    expect(await ticked(d, 'secondFirearm')).toBe(false);
    await close(d);
  });

  test('a worn Gyro Mount: half Combat Pool, +1/+1 armour, offsets movement, +4 melee; storage removes it all',
    async ({ janitor }) => {
    const page = janitor.page;
    const base = await page.evaluate(n => {
      const a = game.actors.getName(n);
      return { pool: a.system.derived.combatPool, armor: game.sr3e.SR3EActor.armorRatings(a) };
    }, GUNNER);
    const [gyro] = await addFromPack(page, [{ pack: 'sr3e-sr3-gear', id: '1cd8f276561a6eda' }]);
    await page.evaluate(async n => {
      const a = game.actors.getName(n);
      const [w] = await a.createEmbeddedDocuments('Item', [{ name: 'Gyro Rifle', type: 'firearm',
        system: { damage: '8M', category: 'AsRf', mode: 'SA/BF/FA' } }]);
      await w.update({ 'system.ready': true });
    }, GUNNER);

    const worn = await page.evaluate(n => {
      const a = game.actors.getName(n); const R = game.sr3e.SR3EActor;
      return { pool: a.system.derived.combatPool, before: a.system.derived.combatPoolBeforeGyro,
               rating: R.gyroRating(a), armor: R.armorRatings(a), melee: R.gyroMeleeTN(a), recoil: R.gyroOnRecoil(5, 1) };
    }, GUNNER);
    expect(worn.rating, 'the pack stores rating 5').toBe(5);
    expect(worn.pool).toBe(Math.floor(base.pool / 2));
    expect(worn.before).toBe(base.pool);
    expect(worn.armor.ballistic).toBe(base.armor.ballistic + 1);
    expect(worn.armor.impact).toBe(base.armor.impact + 1);
    expect(worn.melee, 'p.282: +4 to the wearer\'s melee TNs').toBe(4);
    expect(worn.recoil.recoil, 'the second SA shot\'s +1 recoil is taken by the gyro').toBe(0);
    expect(worn.recoil.used).toBe(1);

    // ── GM window: "Gyro 5 — off movement" reads 5; running costs nothing; 2 lets +2 through ──
    const d = await gmWindow(page, 'Gyro Rifle');
    await expect(d).toContainText(/Gyro 5 — off movement/);
    await expect(d.locator('#sr-gm-gyro')).toHaveValue('5');
    await d.locator('.sr-gm-mod[data-key="atkRunning"]').check();
    await expect(d.locator('#sr-gm-tn')).toHaveValue('4');
    await d.locator('#sr-gm-gyro').fill('2');
    await expect(d.locator('#sr-gm-tn')).toHaveValue('6');
    await close(d);

    // ── In storage: all of it goes away ─────────────────────────────────────────
    await page.evaluate(async ({ n, id }) => game.actors.getName(n).items.get(id).setFlag('The2ndChumming3e', 'stored', true),
      { n: GUNNER, id: gyro.id });
    const stored = await page.evaluate(n => {
      const a = game.actors.getName(n); const R = game.sr3e.SR3EActor;
      return { pool: a.system.derived.combatPool, rating: R.gyroRating(a), armor: R.armorRatings(a), melee: R.gyroMeleeTN(a) };
    }, GUNNER);
    expect(stored).toEqual({ pool: base.pool, rating: 0, armor: expect.objectContaining({ ballistic: base.armor.ballistic, impact: base.armor.impact }), melee: 0 });
  });
});
